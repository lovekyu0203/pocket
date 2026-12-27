'use strict';
/* 唯讀分享頁：不登入、不存任何東西在對方的手機 */
const view = document.querySelector('#view'), title = document.querySelector('#title'), backBtn = document.querySelector('#back');
const q = new URLSearchParams(location.hash.slice(1)), token = q.get('t') || '', backend = q.get('b') || '';
let list = [], y = 0;
const photos = {};

async function api(action, body = {}) {
  if (!/^https:\/\/script\.google\.com\//.test(backend) || !token) throw new Error('分享連結不完整');
  const r = await fetch(backend, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify({...body, action, token})});
  const j = await r.json().catch(() => { throw new Error('讀不到資料，請稍後再試'); });
  if (!j.ok) throw new Error(j.error);
  return j.data;
}
async function loadPhotos() {
  const imgs = [...view.querySelectorAll('img[data-photo]')];
  const need = imgs.map(i => i.dataset.photo).filter(id => !photos[id]);
  for (let i = 0; i < need.length; i += 6) Object.assign(photos, await api('sharedPhotos', {ids: need.slice(i, i + 6)}));
  imgs.forEach(i => { if (photos[i.dataset.photo]) i.src = 'data:image/jpeg;base64,' + photos[i.dataset.photo]; });
}
const text = t => kaiEsc(t).replace(/\n/g, '<br>');
function home() {
  title.textContent = '界'; backBtn.hidden = true;
  view.innerHTML = kaiPageHtml(list);
  kaiBindMap(view, list, id => { y = scrollY; history.pushState({id}, ''); detail(id); scrollTo(0, 0); });
  view.querySelectorAll('[data-kai]').forEach(b => b.onclick = () => { y = scrollY; history.pushState({id:b.dataset.kai}, ''); detail(b.dataset.kai); });
}
function detail(id) {
  const s = list.find(x => x.id === id);
  if (!s) return home();
  const k = s.kai, stays = kaiStays(s), pics = [...new Set([s.photoId, ...(s.photos || [])].filter(Boolean))];
  const status = {open:'營業中', rest:'休館中（re-open: ' + (kaiWhen(k.reopen) || '未定') + '）', soon:'未開業' + (k.reopen ? '（' + kaiWhen(k.reopen) + '）' : ''), closed:'已閉館'}[k.st];
  title.textContent = s.name; backBtn.hidden = false;
  view.innerHTML = `<div class="box">${kaiHeadHtml(s)}${pics.map(p => `<img class="sharepic" alt="照片" data-photo="${kaiEsc(p)}">`).join('')}
    <h3>${kaiEsc(s.name)}</h3>${s.nameLocal ? `<p>${kaiEsc(s.nameLocal)}</p>` : ''}${kaiLinksHtml(s)}<p>🏨 ${kaiEsc(status)}${s.visited && stays.length ? `<br>🗓 入住期間：${stays.map(x => kaiEsc(kaiRange(x))).join('、')}` : ''}</p>
    ${s.address ? `<p>📍 ${text(s.address)}</p>` : ''}${s.hours ? `<p>🕒 ${text(s.hours)}</p>` : ''}${s.phone ? `<p>📞 ${text(s.phone)}</p>` : ''}${s.price ? `<p>💰 ${text(s.price)}</p>` : ''}
    ${(s.items || []).length ? `<h2>特色</h2>${s.items.map(i => `<p class="line">・${text(i.name)}</p>`).join('')}` : ''}
    ${s.note ? `<p class="note">${text(s.note)}</p>` : ''}
    <div class="row">${s.address ? `<a class="btn main" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.name + ' ' + s.address)}">Google Maps</a>` : ''}
    </div></div>`;
  scrollTo(0, 0);
  loadPhotos().catch(() => {});
  kaiBindHead(view); loadArt().catch(() => {});
}
async function loadArt() {
  const imgs = [...view.querySelectorAll('img[data-art]')];
  const need = imgs.map(i => i.dataset.art).filter(id => !photos[id]);
  if (need.length) Object.assign(photos, await api('sharedArt', {ids: need}));
  imgs.forEach(i => { if (photos[i.dataset.art]) i.src = photos[i.dataset.art]; });
}
backBtn.onclick = () => history.back();
addEventListener('popstate', e => { if (e.state?.id) detail(e.state.id); else { home(); scrollTo(0, y); } });
addEventListener('hashchange', () => location.reload());
(async () => {
  try { list = await api('shared'); home(); } catch (e) { view.innerHTML = `<p>${kaiEsc(e.message)}</p>`; }
})();
