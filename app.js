'use strict';
const SHOP_TYPES = ['藥妝','百貨','外帶店','家具','雜貨'];
const $ = s => document.querySelector(s);
const view = $('#view');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
let cfg = store.get('cfg', {url:'', pass:''});
let data = store.get('data', []);
let drafts = [];
let state = {page:'home', tab:store.get('tab','food'), country:'', city:'', limited:false, id:'', f:{district:'',area:'',type:'',todo:false}};
const stack = [];

async function api(action, body = {}) {
  if (!cfg.url) throw new Error('請先到 ⚙ 設定後端網址和通行碼');
  // text/plain 可避免 CORS 預檢，Apps Script 不支援預檢
  const r = await fetch(cfg.url, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify({...body, action, pass:cfg.pass})});
  const j = await r.json().catch(() => { throw new Error('後端沒有正確回應，請檢查網址和部署權限'); });
  if (!j.ok) throw new Error(j.error);
  return j.data;
}
let toastTimer;
function toast(msg, ms = 3500) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, ms); }
const fail = e => toast(e.message || String(e), 6000);

async function refresh() { data = await api('list'); store.set('data', data); render(); }

const today = () => new Date().toLocaleDateString('sv-SE');
const expired = s => s.limited && s.endDate && s.endDate < today();
const types = () => [...new Set(data.filter(s => s.tab === 'food').flatMap(s => s.categories))].sort();
const uniq = a => [...new Set(a.filter(Boolean))].sort();

function go(patch) { stack.push(structuredClone(state)); Object.assign(state, patch); render(); scrollTo(0,0); }
function back() { state = stack.pop() || {...state, page:'home'}; render(); }

/* ---------- 照片 ---------- */
const photoDB = 'photos-v1';
async function cached(id) { try { const r = await (await caches.open(photoDB)).match('/p/' + id); return r ? r.text() : null; } catch { return null; } }
async function loadPhotos() {
  const imgs = [...view.querySelectorAll('img[data-photo]')];
  const need = [];
  for (const el of imgs) { const b = await cached(el.dataset.photo); if (b) el.src = 'data:image/jpeg;base64,' + b; else need.push(el); }
  for (let i = 0; i < need.length; i += 12) {
    const part = need.slice(i, i + 12);
    const res = await api('photos', {ids: part.map(e => e.dataset.photo)});
    for (const el of part) {
      const b = res[el.dataset.photo]; if (!b) continue;
      el.src = 'data:image/jpeg;base64,' + b;
      try { await (await caches.open(photoDB)).put('/p/' + el.dataset.photo, new Response(b)); } catch {}
    }
  }
}
const pic = s => s.photoId ? `<img class="pic" alt="" data-photo="${esc(s.photoId)}">` : `<span class="pic">${esc(s.name.slice(0,8))}</span>`;
function loadImage(blob) {
  return new Promise((ok, no) => { const u = URL.createObjectURL(blob), i = new Image(); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => no(new Error('圖片打不開')); i.src = u; });
}
function toJpeg(img, max, box) {
  let [x, y, w, h] = [0, 0, img.naturalWidth, img.naturalHeight];
  if (Array.isArray(box) && box.length === 4) {
    const [y0, x0, y1, x1] = box.map(n => Math.min(1000, Math.max(0, +n || 0)) / 1000);
    if (x1 - x0 > .15 && y1 - y0 > .1) [x, y, w, h] = [x0 * w, y0 * h, (x1 - x0) * w, (y1 - y0) * h];
  }
  const k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', .8).split(',')[1];
}

/* ---------- 畫面 ---------- */
function render() {
  $('#back').hidden = state.page === 'home';
  $('#tabs').hidden = state.page !== 'home';
  $('#add').hidden = !['home','list'].includes(state.page);
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === state.tab));
  $('#title').textContent = {home:'口袋名單', list: state.limited ? '限時活動' : state.city, detail:'店家資料', add:'新增收藏', drafts:'確認資料', settings:'設定'}[state.page];
  ({home, list, detail, add, drafts: draftsPage, settings})[state.page]();
}

function home() {
  const mine = data.filter(s => s.tab === state.tab);
  if (!mine.length) { view.innerHTML = `<p>還沒有資料。${cfg.url ? '按右下角「＋」新增。' : '先按右上角 ⚙ 完成設定。'}</p>`; return; }
  const lim = mine.filter(s => s.limited);
  let html = lim.length ? `<div class="grid"><button class="tile" data-limited="1">⏳ 限時活動<small>${lim.filter(s => !expired(s)).length} 個進行中</small></button></div>` : '';
  const countries = uniq(mine.map(s => s.country || '其他')).sort((a, b) => (b === '台灣') - (a === '台灣'));
  for (const c of countries) {
    const here = mine.filter(s => (s.country || '其他') === c && !s.limited);
    if (!here.length) continue;
    html += `<h2>${esc(c)}</h2><div class="grid">` + uniq(here.map(s => s.city || '待確認')).map(city =>
      `<button class="tile" data-country="${esc(c)}" data-city="${esc(city)}">${esc(city)}<small>${here.filter(s => (s.city || '待確認') === city).length} 家</small></button>`).join('') + '</div>';
  }
  view.innerHTML = html;
  view.querySelectorAll('[data-city]').forEach(b => b.onclick = () => go({page:'list', limited:false, country:b.dataset.country, city:b.dataset.city, f:{district:'',area:'',type:'',todo:false}}));
  view.querySelector('[data-limited]')?.addEventListener('click', () => go({page:'list', limited:true, f:{district:'',area:'',type:'',todo:false}}));
}

const options = (list, value, first) => (first != null ? `<option value="">${esc(first)}</option>` : '') + list.map(v => `<option ${v === value ? 'selected' : ''}>${esc(v)}</option>`).join('');

function list() {
  const base = data.filter(s => s.tab === state.tab && (state.limited ? s.limited : !s.limited && (s.country || '其他') === state.country && (s.city || '待確認') === state.city));
  const f = state.f;
  const inDistrict = base.filter(s => !f.district || s.district === f.district);
  const shown = inDistrict.filter(s => (!f.area || s.area === f.area) && (!f.type || s.categories.includes(f.type)) && (!f.todo || !s.visited))
    .sort((a, b) => expired(a) - expired(b) || String(b.created).localeCompare(a.created));
  const done = state.tab === 'food' ? '沒吃過' : '沒去過';
  view.innerHTML = `<div class="filters">
    <select data-f="district">${options(uniq(base.map(s => s.district)), f.district, '全部區域')}</select>
    <select data-f="area">${options(uniq(inDistrict.map(s => s.area)), f.area, '全部商圈')}</select>
    <select data-f="type">${options(uniq(inDistrict.flatMap(s => s.categories)), f.type, '全部類型')}</select>
    <label class="chk"><input type="checkbox" data-f="todo" ${f.todo ? 'checked' : ''}>只看${done}</label></div>
    <div class="grid">${shown.map(s => `<button class="card ${expired(s) ? 'gray' : ''}" data-id="${esc(s.id)}">${pic(s)}<div class="t"><b>${s.visited ? '✅ ' : ''}${esc(s.name)}</b>
      <span class="tag">${esc(s.district || s.city)}</span>${s.categories.map(c => `<span class="tag">${esc(c)}</span>`).join('')}
      ${s.limited ? `<span class="tag">${expired(s) ? '已結束' : s.endDate ? '到 ' + esc(s.endDate) : '限時'}</span>` : ''}</div></button>`).join('')}</div>
    ${shown.length ? '' : '<p>沒有符合的店家。</p>'}`;
  view.querySelectorAll('[data-f]').forEach(el => el.onchange = () => {
    state.f[el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value;
    if (el.dataset.f === 'district') state.f.area = state.f.type = '';
    list();
  });
  view.querySelectorAll('[data-id]').forEach(b => b.onclick = () => go({page:'detail', id:b.dataset.id}));
  loadPhotos().catch(fail);
}

const mapsUrl = s => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([s.nameLocal || s.name, s.address || s.district || s.city].filter(x => x && x !== '待確認' && x !== '不限分店').join(' '));

/* 表單：確認頁和編輯頁共用 */
function formHtml(s) {
  const all = s.tab === 'shop' ? SHOP_TYPES : uniq([...types(), ...(s.categories || [])]);
  const inp = (k, label) => `<label>${label}<input name="${k}" value="${esc(s[k])}"></label>`;
  return `<div class="form">
  <label>分頁<select name="tab"><option value="food" ${s.tab !== 'shop' ? 'selected' : ''}>美食</option><option value="shop" ${s.tab === 'shop' ? 'selected' : ''}>逛街</option></select></label>
  ${inp('name','店名')}${inp('nameLocal','日文店名')}${inp('country','國家')}${inp('city','縣市／都道府縣')}${inp('district','區／鄉鎮市')}${inp('area','商圈')}
  <label>地址<input name="address" value="${esc(s.address)}"></label>
  <div class="row"><button type="button" class="btn" data-act="maps">開 Maps</button><button type="button" class="btn" data-act="paste">貼上地址</button></div>
  ${inp('hours','營業時間')}${inp('phone','電話')}
  <label>類型（可複選）</label><div class="cats">${all.map(c => catHtml(c, (s.categories || []).includes(c))).join('')}</div>
  ${s.tab === 'shop' ? '' : '<div class="row"><input name="newType" placeholder="新增類型"><button type="button" class="btn" data-act="addType">加入</button></div>'}
  <label>${s.tab === 'shop' ? '想買清單' : '推薦菜'}（一行一個）<textarea name="items" rows="4">${esc((s.items || []).map(i => i.name).join('\n'))}</textarea></label>
  <label class="chk"><input type="checkbox" name="limited" ${s.limited ? 'checked' : ''}>限時活動</label>
  <label>活動結束日<input type="date" name="endDate" value="${esc(s.endDate)}"></label>
  <label>備註<textarea name="note" rows="2">${esc(s.note)}</textarea></label>
  <label>自選照片<input type="file" name="custom" accept="image/*"></label></div>`;
}
const catHtml = (c, on) => `<label class="chk"><input type="checkbox" name="cat" value="${esc(c)}" ${on ? 'checked' : ''}>${esc(c)}</label>`;

function readForm(el, old) {
  const v = n => el.querySelector(`[name="${n}"]`)?.value.trim() ?? '';
  const s = {};
  for (const k of ['tab','name','nameLocal','country','city','district','area','address','hours','phone','endDate','note']) s[k] = v(k);
  s.categories = [...el.querySelectorAll('[name=cat]:checked')].map(i => i.value);
  s.items = v('items').split('\n').map(x => x.trim()).filter(Boolean).map(name => ({name, done: !!(old.items || []).find(i => i.name === name)?.done}));
  s.limited = el.querySelector('[name=limited]').checked;
  return s;
}
function bindForm(el, model) {
  el.querySelector('[data-act=maps]').onclick = () => open(mapsUrl(readForm(el, model)), '_blank', 'noopener');
  el.querySelector('[data-act=paste]').onclick = async () => {
    try { el.querySelector('[name=address]').value = (await navigator.clipboard.readText()).trim(); } catch { toast('無法讀剪貼簿，請長按欄位貼上'); }
  };
  el.querySelector('[data-act=addType]')?.addEventListener('click', () => {
    const i = el.querySelector('[name=newType]'), c = i.value.trim();
    if (!c) return;
    const found = [...el.querySelectorAll('[name=cat]')].find(x => x.value === c);
    if (found) found.checked = true; else el.querySelector('.cats').insertAdjacentHTML('beforeend', catHtml(c, true));
    i.value = '';
  });
  el.querySelector('[name=tab]').onchange = () => {
    Object.assign(model, readForm(el, model), {categories: []});
    el.querySelector('.form').outerHTML = formHtml(model);
    bindForm(el, model);
  };
}
async function customPhoto(el) { const f = el.querySelector('[name=custom]').files[0]; return f ? toJpeg(await loadImage(f), 700) : null; }

async function save(s, photo) {
  const saved = await api('save', {store: s, photo});
  const i = data.findIndex(x => x.id === saved.id);
  if (i >= 0) data[i] = saved; else data.push(saved);
  store.set('data', data);
  return saved;
}
async function busy(btn, fn) { btn.disabled = true; const t = btn.textContent; btn.textContent = '處理中…'; try { await fn(); } catch (e) { fail(e); } finally { btn.disabled = false; btn.textContent = t; } }

function detail() {
  const s = data.find(x => x.id === state.id);
  if (!s) return back();
  view.innerHTML = `<div class="box">${s.photoId ? pic(s) : ''}<h3>${esc(s.name)}</h3>
    ${s.nameLocal ? `<p>${esc(s.nameLocal)}</p>` : ''}<p>📍 ${esc(s.address || '尚無地址')}<br>🕒 ${esc(s.hours || '尚無營業時間')}${s.phone ? `<br>📞 <a href="tel:${esc(s.phone)}">${esc(s.phone)}</a>` : ''}</p>
    <label class="chk"><input type="checkbox" id="visited" ${s.visited ? 'checked' : ''}>${s.tab === 'shop' ? '去過了' : '吃過了'}</label>
    ${s.items.length ? `<h2>${s.tab === 'shop' ? '想買清單（打勾＝買到了）' : '推薦菜（打勾＝吃過了）'}</h2>` + s.items.map((i, n) => `<label class="chk"><input type="checkbox" data-item="${n}" ${i.done ? 'checked' : ''}>${esc(i.name)}</label>`).join('') : ''}
    <div class="row"><a class="btn main" target="_blank" rel="noopener" href="${esc(mapsUrl(s))}">Google Maps</a>
    ${/^https?:\/\//i.test(s.sourceUrl) ? `<a class="btn" target="_blank" rel="noopener" href="${esc(s.sourceUrl)}">原文</a>` : ''}</div></div>
    <details><summary class="btn">編輯</summary><div id="edit" class="box">${formHtml(s)}<div class="row"><button class="btn main" id="saveBtn">儲存</button></div></div></details>
    <div class="box" style="margin-top:14px"><label class="chk"><input type="checkbox" id="delChk">刪除這筆</label><div class="row"><button class="btn" id="delBtn" disabled>確認刪除</button></div></div>`;
  const el = $('#edit'), model = structuredClone(s);
  bindForm(el, model);
  const quick = async (patch, box) => { box.disabled = true; try { await save({id:s.id, ...patch}); } catch (e) { box.checked = !box.checked; fail(e); } box.disabled = false; };
  $('#visited').onchange = e => quick({visited: e.target.checked}, e.target).then(() => s.visited = e.target.checked);
  view.querySelectorAll('[data-item]').forEach(b => b.onchange = () => {
    const cur = data.find(x => x.id === s.id);
    const items = cur.items.map((i, n) => n === +b.dataset.item ? {...i, done: b.checked} : i);
    quick({items}, b);
  });
  $('#saveBtn').onclick = e => busy(e.target, async () => {
    const cur = data.find(x => x.id === s.id);
    await save({id:s.id, ...readForm(el, cur)}, await customPhoto(el)); detail(); loadPhotos(); toast('已儲存');
  });
  $('#delChk').onchange = e => $('#delBtn').disabled = !e.target.checked;
  $('#delBtn').onclick = e => busy(e.target, async () => {
    await api('remove', {id:s.id}); data = data.filter(x => x.id !== s.id); store.set('data', data); back(); toast('已刪除');
  });
  loadPhotos().catch(fail);
}

/* ---------- 新增 ---------- */
const blank = () => ({tab:state.tab, country:'台灣', city:'待確認', categories:[], items:[]});
function add() {
  view.innerHTML = `<div class="box"><b>截圖（可多選）</b><p><input type="file" id="files" accept="image/*" multiple></p></div>
    <div class="box"><b>網址或貼文文字</b><p><textarea id="text" rows="3" style="width:100%"></textarea></p><button class="btn main" id="go">分析</button></div>
    <button class="btn" id="manual">手動新增</button>`;
  $('#files').onchange = e => analyze([...e.target.files], '');
  $('#go').onclick = () => { const t = $('#text').value.trim(); if (t) analyze([], t); };
  $('#manual').onclick = () => { drafts = [{s: blank()}]; go({page:'drafts'}); };
}

async function analyze(files, text) {
  const jobs = files.length ? files.map(f => ({f})) : [{}];
  drafts = [];
  let errors = 0;
  for (let i = 0; i < jobs.length; i++) {
    toast(`AI 分析中 ${i + 1}/${jobs.length}…`, 120000);
    try {
      const img = jobs[i].f ? await loadImage(jobs[i].f) : null;
      const found = await api('analyze', {image: img && toJpeg(img, 1600), text, types: types()});
      if (!found.length) { errors++; continue; }
      for (const r of found) {
        const s = {...blank(), ...r, categories: (r.categories || []).filter(Boolean),
          items: (r.items || []).filter(Boolean).map(name => ({name: String(name), done:false})), limited: r.limited === true};
        if (s.tab === 'shop') s.categories = s.categories.filter(c => SHOP_TYPES.includes(c)); else s.tab = 'food';
        const photo = img && r.photoBox ? toJpeg(img, 700, r.photoBox) : null;
        delete s.photoBox; delete s.id;
        drafts.push({s, photo});
      }
    } catch (e) { errors++; fail(e); }
  }
  if (!drafts.length) { if (errors) toast('沒有辨識成功，請重試或手動新增', 6000); return; }
  $('#toast').hidden = true;
  if (errors) toast(`有 ${errors} 張沒有辨識成功`, 6000);
  go({page:'drafts'});
}

const norm = x => String(x || '').toLowerCase().replace(/[\s\-_.·・()（）]/g, '');
const dupOf = s => data.find(x => x.tab === s.tab && norm(x.name) === norm(s.name) && (x.city === s.city && (x.district === s.district || !x.district || !s.district)));
function merge(old, s) {
  const out = {id: old.id};
  for (const k of ['nameLocal','area','district','address','hours','phone','sourceUrl','note']) out[k] = old[k] || s[k] || '';
  out.categories = [...new Set([...old.categories, ...s.categories])];
  out.items = [...old.items, ...s.items.filter(i => !old.items.some(o => o.name === i.name))];
  out.limited = old.limited || s.limited; out.endDate = s.endDate || old.endDate;
  return out;
}

function draftsPage() {
  if (!drafts.length) { stack.length = 0; state.page = 'home'; return render(); }
  view.innerHTML = drafts.map((d, n) => `<div class="box" data-n="${n}">${d.photo ? `<img class="thumb" src="data:image/jpeg;base64,${d.photo}" alt="">` : ''}
    ${dupOf(d.s) ? '<p class="warn">已經收藏過同名店家，儲存時會合併。</p>' : ''}${formHtml(d.s)}
    <div class="row"><button class="btn main" data-act="save">儲存</button><button class="btn" data-act="skip">略過</button></div></div>`).join('');
  view.querySelectorAll('.box').forEach(el => {
    const d = drafts[+el.dataset.n];
    bindForm(el, d.s);
    // 只移除這一張卡，保留其他卡片上還沒存的修改
    const drop = () => { d.gone = true; el.remove(); if (drafts.every(x => x.gone)) { drafts = []; draftsPage(); } };
    el.querySelector('[data-act=skip]').onclick = drop;
    el.querySelector('[data-act=save]').onclick = e => busy(e.target, async () => {
      const s = {...d.s, ...readForm(el, d.s)};
      s.city = (s.city || '待確認').replace(/臺/g, '台'); s.country = (s.country || '其他').replace(/臺/g, '台');
      const dup = dupOf(s);
      let photo = await customPhoto(el);
      if (!photo && !(dup && dup.photoId)) photo = d.photo;
      await save(dup ? merge(dup, s) : s, photo);
      toast(dup ? '已合併' : '已儲存'); drop();
    });
  });
}

/* ---------- 設定 ---------- */
function settings() {
  view.innerHTML = `<div class="box form"><label>後端網址<input id="url" value="${esc(cfg.url)}" placeholder="https://script.google.com/macros/s/…/exec"></label>
    <label>通行碼<input id="pass" type="password" value="${esc(cfg.pass)}"></label><div class="row"><button class="btn main" id="ok">儲存並連線</button></div></div>
    <div class="box"><b>管理料理類型</b><p><select id="from">${options(types(), '', '選一個類型')}</select></p>
    <p><input id="to" placeholder="改成（填既有名稱＝合併）"></p><button class="btn" id="ren">套用</button></div>`;
  $('#ok').onclick = e => busy(e.target, async () => {
    const url = $('#url').value.trim();
    if (!/^https:\/\/script\.google\.com\//.test(url)) throw new Error('網址應該以 https://script.google.com/ 開頭');
    cfg = {url, pass: $('#pass').value}; store.set('cfg', cfg);
    await refresh(); toast('連線成功');
  });
  $('#ren').onclick = e => busy(e.target, async () => {
    const from = $('#from').value, to = $('#to').value.trim();
    if (!from || !to) throw new Error('請選類型並填新名稱');
    await api('renameType', {from, to}); await refresh(); toast('已更新');
  });
}

/* ---------- 啟動 ---------- */
$('#back').onclick = back;
$('#gear').onclick = () => state.page !== 'settings' && go({page:'settings'});
$('#add').onclick = () => go({page:'add'});
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => { state.tab = b.dataset.tab; store.set('tab', state.tab); render(); });

async function takeShared() {
  if (!new URLSearchParams(location.search).has('shared')) return;
  history.replaceState(null, '', location.pathname);
  const c = await caches.open('shared');
  const files = [];
  let text = '';
  for (const k of await c.keys()) {
    const r = await c.match(k);
    if (k.url.endsWith('/text')) text = await r.text(); else files.push(await r.blob());
  }
  if (!files.length && !text) return;
  go({page:'add'});
  await analyze(files, files.length ? '' : text);
  if (drafts.length) for (const k of await c.keys()) await c.delete(k);   // 失敗時保留，可重新分享
}

render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
(async () => {
  if (cfg.url) await refresh().catch(fail);
  await takeShared().catch(fail);
})();
