const SHELL = 'shell-v21';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'kai.js', 'mat.js', 'black.js', 'share.html', 'share.js', 'shapes.js', 'cover.js', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (e.request.method === 'POST' && url.searchParams.has('share')) {
    e.respondWith((async () => {
      const form = await e.request.formData();
      const c = await caches.open('shared');
      // 每次分享自成一批排隊，不蓋掉前面還沒處理的
      const id = Date.now();
      let i = 0;
      for (const f of form.getAll('images')) await c.put(id + '.file' + i++, new Response(f, {headers:{'Content-Type':f.type, 'x-name':encodeURIComponent(f.name || '')}}));
      const text = ['title', 'text', 'url'].map(k => form.get(k)).filter(Boolean).join('\n');
      if (text) await c.put(id + '.text', new Response(text));
      return Response.redirect('./?shared=1', 303);
    })());
    return;
  }
  if (e.request.method !== 'GET') return;
  // 先抓網路（更新立即生效），離線時用快取
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && !url.search) { const copy = r.clone(); caches.open(SHELL).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
