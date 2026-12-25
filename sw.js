const SHELL = 'shell-v8';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'shapes.js', 'cover.js', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (e.request.method === 'POST' && url.searchParams.has('share')) {
    e.respondWith((async () => {
      const form = await e.request.formData();
      const c = await caches.open('shared');
      for (const k of await c.keys()) await c.delete(k);
      let i = 0;
      for (const f of form.getAll('images')) await c.put('file' + i++, new Response(f, {headers:{'Content-Type':f.type, 'x-name':encodeURIComponent(f.name || '')}}));
      const text = ['title', 'text', 'url'].map(k => form.get(k)).filter(Boolean).join('\n');
      if (text) await c.put('text', new Response(text));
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
