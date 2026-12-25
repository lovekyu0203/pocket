'use strict';
const TABS = {
  food:  {label:'美食', name:'店名', items:'推薦菜', check:'吃過了', verb:'吃', doneText:'已吃', todo:'只看沒吃過', unit:'家', types:[]},
  shop:  {label:'購物', name:'店名', items:'想買清單', check:'買到了', verb:'去', doneText:'已去', todo:'只看沒去過', unit:'家', types:['藥妝','百貨','外帶店','家具','雜貨']},
  sight: {label:'景點', name:'景點名稱', items:'值得一去', check:'去過了', verb:'去', doneText:'已去', todo:'只看沒去過', unit:'處', types:['山景','海景','建築','櫻花','楓葉']},
  hotel: {label:'飯店', name:'飯店名稱', items:'推薦原因', check:'', verb:'住', doneText:'已住', todo:'只看沒住過', unit:'家', types:['星野集團','奢華飯店','洗衣機','廚房','近交通','近商圈','風景','溫泉','餐點']},
  buy:   {label:'待買', name:'品名', items:'原因與備註', check:'', verb:'買', doneText:'已買', todo:'只看沒買過', unit:'樣', types:['臉部保養品','身體保養品','廚房用品','清潔工具','作家作品','日用品','特產','藝術娛樂']}
};
const CARD_CHECK = {food:'吃過了', shop:'去過了', sight:'去過了', hotel:'住過了', buy:'買到了'};
const PALETTE = ['#c8553d','#2e7d8c','#7a8f3c','#8a5a9e','#d18b1f','#3c5a99'];
const $ = s => document.querySelector(s);
const view = $('#view');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
let cfg = store.get('cfg', {url:'', pass:''});
let data = store.get('data', []);
let trips = store.get('trips', []);
let drafts = [];     // 確認頁上的每一筆
let failures = [];   // 沒辨識成功、可重試的
const noFilter = () => ({district:'', area:'', type:'', trip:'', todo:false});
let state = {page:'home', tab:store.get('tab','food'), country:'', city:'', limited:false, id:'', key:'', from:'', f:noFilter()};
if (state.tab !== 'trips' && !TABS[state.tab]) state.tab = 'food';
let doneLast = store.get('doneLast', false);
const stack = [];

async function api(action, body = {}) {
  if (!cfg.url) throw new Error('請先到 ⚙ 設定後端網址和通行碼');
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), action === 'analyze' ? 90000 : 60000);
  let j;
  try {
    // text/plain 可避免 CORS 預檢，Apps Script 不支援預檢
    const r = await fetch(cfg.url, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify({...body, action, pass:cfg.pass}), signal:ctl.signal});
    j = await r.json().catch(() => { throw new Error('後端沒有正確回應，請檢查網址和部署權限'); });
  } catch (e) {
    throw e.name === 'AbortError' ? new Error('等太久沒有回應，請重試') : e;
  } finally { clearTimeout(timer); }
  if (!j.ok) throw new Error(j.error);
  return j.data;
}
let toastTimer;
function toast(msg, ms = 3500) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, ms); }
const fail = e => toast(e.message || String(e), 6000);
// 進度條會一直留著，做完才收掉
const progress = msg => { const p = $('#progress'); p.textContent = msg || ''; p.hidden = !msg; };

async function refresh() {
  const res = await api('list');
  if (Array.isArray(res)) throw new Error('後端還是舊版：請把新的 Code.gs 貼上並部署「新版本」');
  data = res.stores; trips = res.trips;
  store.set('data', data); store.set('trips', trips);
  if (state.page !== 'drafts') render();   // 不蓋掉正在填的內容
}

const today = () => new Date().toLocaleDateString('sv-SE');
const slash = d => String(d || '').replace(/-/g, '/').replace(/\/0/g, '/');
const expired = s => s.limited && s.endDate && s.endDate < today();
const uniq = a => [...new Set(a.filter(Boolean))].sort();
const typesOf = tab => [...new Set([...TABS[tab].types, ...uniq(data.filter(s => s.tab === tab).flatMap(s => s.categories))])];
const limitText = s => {
  if (!s.limited) return '';
  if (expired(s)) return '已結束';
  const from = s.startDate === 'now' ? '即日起' : slash(s.startDate);
  if (from && s.endDate) return `${from}～${slash(s.endDate)}`;
  if (s.endDate) return '到 ' + slash(s.endDate);
  return from ? (s.startDate === 'now' ? from : from + ' 起') : '限時';
};

/* ---------- 完成日期、旅程、分組 ---------- */
const tripOn = d => trips.find(t => d >= t.start && d <= t.end);
function doneDates(s) {
  if (!s.visited) return [];
  const d = [s.visitedDate, ...s.items.filter(i => i.done).map(i => i.date)].filter(Boolean);
  return d.length ? d : [''];
}
const keyOf = d => !d ? 'none' : tripOn(d) ? 't:' + tripOn(d).id : 'm:' + d.slice(0, 7);
function groupsOf(list) {
  const g = new Map();
  for (const s of list) for (const d of doneDates(s)) {
    const key = keyOf(d);
    if (!g.has(key)) g.set(key, {key, last:'', list:[]});
    const x = g.get(key);
    if (!x.list.includes(s)) x.list.push(s);
    if (d > x.last) x.last = d;
  }
  return [...g.values()].sort((a, b) => b.last.localeCompare(a.last));
}
function groupLabel(key) {
  if (key === 'none') return {title:'日期未填', sub:''};
  if (key.startsWith('m:')) return {title:`${+key.slice(2, 6)}年${+key.slice(7)}月`, sub:''};
  const t = trips.find(x => x.id === key.slice(2));
  return t ? {title:t.name, sub:`${slash(t.start)}～${slash(t.end)}`} : {title:'旅程', sub:''};
}
/* 顏色照「全部方格由舊到新」的順序輪，舊方格的顏色不會因為新增而改變 */
function colorOf(key) {
  const order = k => k.startsWith('t:') ? (trips.find(t => t.id === k.slice(2))?.start || '') : k.slice(2) + '-00';
  const keys = [...new Set([...trips.map(t => 't:' + t.id), ...data.flatMap(s => doneDates(s).map(keyOf))])].sort((a, b) => order(a).localeCompare(order(b)));
  return PALETTE[Math.max(0, keys.indexOf(key)) % PALETTE.length];
}
function blockHtml(key, list) {
  const l = groupLabel(key);
  const cells = [0, 1, 2, 3].map(i => {
    const s = list[i];
    if (!s) return '<span class="cell"></span>';
    return s.photoId ? `<img class="cell" alt="" data-photo="${esc(s.photoId)}">` : '<span class="cell">📷</span>';
  }).join('');
  return `<button class="block" data-key="${esc(key)}"><span class="four" style="border-color:${colorOf(key)}">${cells}</span><b>${esc(l.title)}</b><small>${l.sub ? esc(l.sub) + '<br>' : ''}${list.length} 筆</small></button>`;
}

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
const pic = s => s.photoId ? `<img class="pic" alt="" data-photo="${esc(s.photoId)}">` : '<span class="pic">📷</span>';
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
  $('#title').textContent = {home:'口袋名單', list: state.limited ? '限時活動' : state.city, group: state.page === 'group' ? groupLabel(state.key).title : '', trip:'旅程', detail:'詳細資料', add:'新增收藏', drafts:'確認資料', settings:'設定'}[state.page];
  ({home, list, group, trip: tripPage, detail, add, drafts: draftsPage, settings})[state.page]();
}

const options = (list, value, first) => (first != null ? `<option value="">${esc(first)}</option>` : '') + list.map(v => `<option ${v === value ? 'selected' : ''}>${esc(v)}</option>`).join('');
const byNew = (a, b) => expired(a) - expired(b) || String(b.created).localeCompare(a.created);

function cardHtml(s, showTab) {
  const done = s.visited;
  return `<button class="card ${expired(s) || done ? 'gray' : ''}" data-id="${esc(s.id)}">${pic(s)}${done ? '<span class="stamp">済</span>' : ''}<span class="t"><b>${esc(s.name)}</b>
    ${showTab ? `<span class="tag">${TABS[s.tab].label}</span>` : ''}<span class="tag">${esc(s.district || s.city)}</span>${s.categories.map(c => `<span class="tag hot">${esc(c)}</span>`).join('')}
    ${s.limited ? `<span class="tag">${esc(limitText(s))}</span>` : ''}</span></button>`;
}
const gridHtml = (list, showTab) => `<div class="grid">${list.map(s => cardHtml(s, showTab)).join('')}</div>`;
function bindCards() {
  view.querySelectorAll('[data-id]').forEach(b => b.onclick = () => go({page:'detail', id:b.dataset.id}));
  view.querySelectorAll('.block').forEach(b => b.onclick = () => {
    const key = b.dataset.key;
    if (state.tab === 'trips') go({page:'trip', key});
    else go({page:'group', key, from: state.page});
  });
  const t = $('#doneLast');
  if (t) t.onchange = () => { doneLast = t.checked; store.set('doneLast', doneLast); render(); };
  loadPhotos().catch(fail);
}
const doneToggle = tab => `<label class="chk"><input type="checkbox" id="doneLast" ${doneLast ? 'checked' : ''}>${TABS[tab].verb}過的排後面</label>`;
const doneSection = (tab, list) => {
  const done = list.filter(s => s.visited);
  return done.length ? `<div class="divider">${TABS[tab].verb}過了</div><div class="grid">${groupsOf(done).map(g => blockHtml(g.key, g.list.sort(byNew))).join('')}</div>` : '';
};

function home() {
  if (state.tab === 'trips') return tripsHome();
  const tab = state.tab, T = TABS[tab];
  const mine = data.filter(s => s.tab === tab);
  if (!mine.length) { view.innerHTML = `<p>還沒有資料。${cfg.url ? '按右下角「＋」新增。' : '先按右上角 ⚙ 完成設定。'}</p>`; return; }
  const lim = mine.filter(s => s.limited);
  let html = lim.length ? `<div class="grid"><button class="tile" data-limited="1">⏳ 限時活動<small>${lim.filter(s => !expired(s)).length} 個進行中</small></button></div>` : '';
  const countries = uniq(mine.map(s => s.country || '其他')).sort((a, b) => (b === '台灣') - (a === '台灣'));
  for (const c of countries) {
    const here = mine.filter(s => (s.country || '其他') === c && !s.limited);
    if (!here.length) continue;
    html += `<h2>${esc(c)}</h2><div class="grid">` + uniq(here.map(s => s.city || '待確認')).map(city =>
      `<button class="tile" data-country="${esc(c)}" data-city="${esc(city)}">${esc(city)}<small>${here.filter(s => (s.city || '待確認') === city).length} ${T.unit}</small></button>`).join('') + '</div>';
  }
  if (mine.some(s => s.visited)) html += `<div class="filters" style="margin-top:18px">${doneToggle(tab)}</div>` + (doneLast ? doneSection(tab, mine) : '');
  view.innerHTML = html;
  view.querySelectorAll('[data-city]').forEach(b => b.onclick = () => go({page:'list', limited:false, country:b.dataset.country, city:b.dataset.city, f:noFilter()}));
  view.querySelector('[data-limited]')?.addEventListener('click', () => go({page:'list', limited:true, f:noFilter()}));
  bindCards();
}

/* 某個縣市（或限時活動）裡的全部資料 */
const scope = () => data.filter(s => s.tab === state.tab && (state.limited ? s.limited : !s.limited && (s.country || '其他') === state.country && (s.city || '待確認') === state.city));
function filtered() {
  const f = state.f;
  return scope().filter(s => (!f.district || s.district === f.district) && (!f.area || s.area === f.area) && (!f.type || s.categories.includes(f.type))
    && (!f.todo || !s.visited) && (!f.trip || doneDates(s).some(d => keyOf(d) === 't:' + f.trip))).sort(byNew);
}
function list() {
  const tab = state.tab, T = TABS[tab], base = scope(), f = state.f;
  const inDistrict = base.filter(s => !f.district || s.district === f.district);
  const shown = filtered();
  const split = doneLast && !f.trip;
  const top = split ? shown.filter(s => !s.visited) : shown;
  view.innerHTML = `<div class="filters">
    <select data-f="district">${options(uniq(base.map(s => s.district)), f.district, '全部區域')}</select>
    <select data-f="area">${options(uniq(inDistrict.map(s => s.area)), f.area, '全部商圈')}</select>
    <select data-f="type">${options(uniq(inDistrict.flatMap(s => s.categories)), f.type, '全部類型')}</select>
    ${trips.length ? `<select data-f="trip"><option value="">全部旅程</option>${trips.map(t => `<option value="${esc(t.id)}" ${f.trip === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select>` : ''}
    <label class="chk"><input type="checkbox" data-f="todo" ${f.todo ? 'checked' : ''}>${T.todo}</label>${doneToggle(tab)}</div>
    ${gridHtml(top)}${split ? doneSection(tab, shown) : ''}
    ${shown.length ? '' : '<p>沒有符合的資料。</p>'}`;
  view.querySelectorAll('[data-f]').forEach(el => el.onchange = () => {
    state.f[el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value;
    if (el.dataset.f === 'district') state.f.area = state.f.type = '';
    list();
  });
  bindCards();
}
/* 點進大方格：沿用來源頁面的範圍和篩選 */
function group() {
  const base = state.from === 'list' ? filtered() : data.filter(s => s.tab === state.tab).sort(byNew);
  const mine = base.filter(s => doneDates(s).some(d => keyOf(d) === state.key));
  const sub = groupLabel(state.key).sub;
  view.innerHTML = (sub ? `<h2>${esc(sub)}</h2>` : '') + (mine.length ? gridHtml(mine) : '<p>這裡沒有資料。</p>');
  bindCards();
}

/* ---------- 旅程 ---------- */
const tripItems = id => data.filter(s => doneDates(s).some(d => keyOf(d) === 't:' + id)).sort(byNew);
const tripForm = t => `<div class="form"><label>旅程名稱<input id="tName" value="${esc(t.name)}" placeholder="例：日本東京追櫻花之旅"></label>
  <label>開始日期<input type="date" id="tStart" value="${esc(t.start)}"></label><label>結束日期<input type="date" id="tEnd" value="${esc(t.end)}"></label>
  <div class="row"><button class="btn main" id="tSave">儲存旅程</button></div></div>`;
function bindTripForm(id, done) {
  $('#tSave').onclick = e => busy(e.target, async () => {
    const t = await api('saveTrip', {trip:{id, name:$('#tName').value.trim(), start:$('#tStart').value, end:$('#tEnd').value}});
    trips = [...trips.filter(x => x.id !== t.id), t]; store.set('trips', trips); done(); toast('已儲存');
  });
}
function tripsHome() {
  const list = [...trips].sort((a, b) => b.start.localeCompare(a.start));
  view.innerHTML = `<details><summary class="btn">＋ 新增旅程</summary><div class="box">${tripForm({})}</div></details>
    <div class="grid" style="margin-top:14px">${list.map(t => blockHtml('t:' + t.id, tripItems(t.id))).join('')}</div>
    ${list.length ? '' : '<p>還沒有旅程。新增後，完成日期落在期間內的收藏會自動歸進來。</p>'}`;
  bindTripForm(undefined, render);
  bindCards();
}
function tripPage() {
  const t = trips.find(x => 't:' + x.id === state.key);
  if (!t) return back();
  const mine = tripItems(t.id);
  view.innerHTML = `<h3 class="tripname">${esc(t.name)}</h3><p>${slash(t.start)}～${slash(t.end)}</p>`
    + Object.entries(TABS).map(([k, T]) => { const l = mine.filter(s => s.tab === k); return l.length ? `<h2>${T.label}</h2>${gridHtml(l)}` : ''; }).join('')
    + (mine.length ? '' : '<p>這段期間還沒有完成的項目。</p>')
    + `<details><summary class="btn">修改旅程</summary><div class="box">${tripForm(t)}<label class="chk"><input type="checkbox" id="tDelChk">刪除這個旅程（收藏不會刪）</label><div class="row"><button class="btn" id="tDel" disabled>確認刪除</button></div></div></details>`;
  bindTripForm(t.id, render);
  $('#tDelChk').onchange = e => $('#tDel').disabled = !e.target.checked;
  $('#tDel').onclick = e => busy(e.target, async () => {
    await api('removeTrip', {id:t.id}); trips = trips.filter(x => x.id !== t.id); store.set('trips', trips); back(); toast('已刪除');
  });
  bindCards();
}

const words = list => list.filter(x => x && x !== '待確認' && x !== '不限分店').join(' ');
const mapsUrl = s => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(words([s.nameLocal || s.name, s.address || s.district || s.city]));
const searchUrl = s => 'https://www.google.com/search?q=' + encodeURIComponent(words([s.nameLocal || s.name, s.district || s.city]));

/* 表單：確認頁和編輯頁共用 */
function formHtml(s) {
  const T = TABS[s.tab];
  const all = [...new Set([...typesOf(s.tab), ...(s.categories || [])])];
  const inp = (k, label) => `<label>${label}<input name="${k}" value="${esc(s[k])}"></label>`;
  return `<div class="form">
  <label>分頁<select name="tab">${Object.entries(TABS).map(([k, x]) => `<option value="${k}" ${s.tab === k ? 'selected' : ''}>${x.label}</option>`).join('')}</select></label>
  ${inp('name', T.name)}${inp('nameLocal','日文原名')}${inp('country','國家')}${inp('city','縣市／都道府縣')}${inp('district','區／鄉鎮市')}${inp('area','商圈')}
  ${inp('address','地址')}
  <div class="row"><button type="button" class="btn" data-act="maps">開 Maps</button><button type="button" class="btn" data-act="search">上網查</button><button type="button" class="btn" data-act="paste">貼上地址</button></div>
  ${inp('hours','營業時間')}${inp('restHours','休息時間')}${s.tab === 'sight' ? inp('ticket','門票價格') : ''}${inp('phone','電話')}
  <label>類型（可複選）</label><div class="cats">${all.map(c => catHtml(c, (s.categories || []).includes(c))).join('')}</div>
  <div class="row"><input name="newType" placeholder="新增類型"><button type="button" class="btn" data-act="addType">加入</button></div>
  <label>${T.items}（一行一個；日文原文放在｜後面）<textarea name="items" rows="4">${esc((s.items || []).map(i => i.ja ? `${i.name}｜${i.ja}` : i.name).join('\n'))}</textarea></label>
  <label class="chk"><input type="checkbox" name="limited" ${s.limited ? 'checked' : ''}>限時活動</label>
  <div class="dates" ${s.limited ? '' : 'hidden'}>
    <label class="chk"><input type="checkbox" name="startNow" ${s.startDate === 'now' ? 'checked' : ''}>即日起</label>
    <label ${s.startDate === 'now' ? 'hidden' : ''} data-start>活動開始日<input type="date" name="startDate" value="${esc(s.startDate === 'now' ? '' : s.startDate)}"></label>
    <label>活動結束日<input type="date" name="endDate" value="${esc(s.endDate)}"></label></div>
  <label>備註<textarea name="note" rows="2">${esc(s.note)}</textarea></label>
  <label>自選照片<input type="file" name="custom" accept="image/*"></label></div>`;
}
const catHtml = (c, on) => `<label class="chk"><input type="checkbox" name="cat" value="${esc(c)}" ${on ? 'checked' : ''}>${esc(c)}</label>`;

/* 畫面上沒有的欄位（例如非景點的門票）保留原值 */
function readForm(el, old) {
  const s = {};
  for (const k of ['tab','name','nameLocal','country','city','district','area','address','hours','restHours','ticket','phone','endDate','startDate','note']) {
    const i = el.querySelector(`[name="${k}"]`);
    if (i) s[k] = i.value.trim();
  }
  s.categories = [...el.querySelectorAll('[name=cat]:checked')].map(i => i.value);
  s.items = el.querySelector('[name=items]').value.split('\n').map(x => x.trim()).filter(Boolean).map(line => {
    const [name, ...ja] = line.split(/[｜|]/).map(x => x.trim());
    const was = (old.items || []).find(i => i.name === name);
    return {name, ja: ja.join(' '), done: !!was?.done, date: was?.date || ''};
  });
  s.limited = el.querySelector('[name=limited]').checked;
  if (el.querySelector('[name=startNow]').checked) s.startDate = 'now';
  if (!s.limited) s.startDate = s.endDate = '';
  return s;
}
function bindForm(el, model) {
  const now = () => ({...model, ...readForm(el, model)});
  el.querySelector('[data-act=maps]').onclick = () => open(mapsUrl(now()), '_blank', 'noopener');
  el.querySelector('[data-act=search]').onclick = () => open(searchUrl(now()), '_blank', 'noopener');
  el.querySelector('[data-act=paste]').onclick = async () => {
    try { el.querySelector('[name=address]').value = (await navigator.clipboard.readText()).trim(); } catch { toast('無法讀剪貼簿，請長按欄位貼上'); }
  };
  el.querySelector('[data-act=addType]').onclick = () => {
    const i = el.querySelector('[name=newType]'), c = i.value.trim();
    if (!c) return;
    const found = [...el.querySelectorAll('[name=cat]')].find(x => x.value === c);
    if (found) found.checked = true; else el.querySelector('.cats').insertAdjacentHTML('beforeend', catHtml(c, true));
    i.value = '';
  };
  el.querySelector('[name=limited]').onchange = e => {
    el.querySelector('.dates').hidden = !e.target.checked;
    if (!e.target.checked) { el.querySelectorAll('.dates input[type=date]').forEach(i => i.value = ''); el.querySelector('[name=startNow]').checked = false; el.querySelector('[data-start]').hidden = false; }
  };
  el.querySelector('[name=startNow]').onchange = e => el.querySelector('[data-start]').hidden = e.target.checked;
  el.querySelector('[name=tab]').onchange = () => {
    const from = model.tab;
    Object.assign(model, readForm(el, model), {tab: from});
    // 各分頁的類型不通用；切回原分頁時把原本勾的放回來
    model.byTab = {...model.byTab, [from]: model.categories};
    model.tab = el.querySelector('[name=tab]').value;
    model.categories = model.byTab[model.tab] || [];
    el.querySelector('.form').outerHTML = formHtml(model);
    bindForm(el, model);
  };
}
async function customPhoto(el) { const f = el.querySelector('[name=custom]').files[0]; return f ? toJpeg(await loadImage(f), 700) : null; }

async function save(s, photo) {
  const {byTab, ...clean} = s;
  const saved = await api('save', {store: clean, photo});
  const i = data.findIndex(x => x.id === saved.id);
  if (i >= 0) data[i] = saved; else data.push(saved);
  store.set('data', data);
  return saved;
}
async function remove(id) { await api('remove', {id}); data = data.filter(x => x.id !== id); store.set('data', data); }
async function busy(btn, fn) { btn.disabled = true; const t = btn.textContent; btn.textContent = '處理中…'; try { await fn(); } catch (e) { fail(e); } finally { btn.disabled = false; btn.textContent = t; } }

function detail() {
  const s = data.find(x => x.id === state.id);
  if (!s) return back();
  const T = TABS[s.tab];
  const checkable = !!T.check;
  const items = !s.items.length ? '' : `<h2>${T.items}${checkable ? `（打勾＝${T.check}）` : ''}</h2>` + s.items.map((i, n) => {
    const text = `${esc(i.name)}${i.ja ? `<small>（${esc(i.ja)}）</small>` : ''}`;
    if (!checkable) return `<p class="line">・${text}</p>`;
    return `<div class="itemrow"><label class="chk"><input type="checkbox" data-item="${n}" ${i.done ? 'checked' : ''}><span>${text}</span></label>${i.done ? `<input type="date" data-idate="${n}" value="${esc(i.date)}">` : ''}</div>`;
  }).join('');
  const partners = s.pairId ? data.filter(x => x.pairId === s.pairId) : [];
  view.innerHTML = `<div class="box"><div class="hero">${s.photoId ? pic(s) : ''}${s.visited && s.photoId ? '<span class="stamp">済</span>' : ''}</div>
    <h3>${esc(s.name)}${s.visited ? ` <span class="badge">${T.doneText}${s.visitedDate ? ' ' + slash(s.visitedDate) : ''}</span>` : ''}${expired(s) ? ' <span class="tag">已結束</span>' : ''}</h3>
    ${s.nameLocal ? `<p>${esc(s.nameLocal)}</p>` : ''}${s.limited ? `<p>⏳ ${esc(limitText(s))}</p>` : ''}
    <p>📍 ${esc(s.address || '尚無地址')}<br>🕒 ${esc(s.hours || '尚無營業時間')}${s.restHours ? `<br>💤 休息：${esc(s.restHours)}` : ''}${s.tab === 'sight' && s.ticket ? `<br>🎫 ${esc(s.ticket)}` : ''}${s.phone ? `<br>📞 <a href="tel:${esc(s.phone)}">${esc(s.phone)}</a>` : ''}</p>
    ${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}
    <div class="itemrow"><label class="chk"><input type="checkbox" id="visited" ${s.visited ? 'checked' : ''}>${CARD_CHECK[s.tab]}</label>${s.visited ? `<input type="date" id="vdate" value="${esc(s.visitedDate)}">` : ''}</div>
    ${items}
    <div class="row"><a class="btn main" target="_blank" rel="noopener" href="${esc(mapsUrl(s))}">Google Maps</a><a class="btn" target="_blank" rel="noopener" href="${esc(searchUrl(s))}">上網查</a>
    ${/^https?:\/\//i.test(s.sourceUrl) ? `<a class="btn" target="_blank" rel="noopener" href="${esc(s.sourceUrl)}">原文</a>` : ''}</div></div>
    ${partners.length > 1 ? `<div class="box"><b>同一則貼文存了這些（取消勾選＝刪掉那一筆）</b>${partners.map(p => `<label class="chk"><input type="checkbox" checked data-keep="${esc(p.id)}">保留在${TABS[p.tab].label}：${esc(p.name)}</label>`).join('')}</div>` : ''}
    <details><summary class="btn">編輯</summary><div id="edit" class="box">${formHtml(s)}<div class="row"><button class="btn main" id="saveBtn">確認儲存</button></div></div></details>
    <div class="box" style="margin-top:14px"><label class="chk"><input type="checkbox" id="delChk">刪除這筆</label><div class="row"><button class="btn" id="delBtn" disabled>確認刪除</button></div></div>`;
  const el = $('#edit'), model = structuredClone(s);
  bindForm(el, model);
  const cur = () => data.find(x => x.id === s.id);
  const quick = async (patch, box) => {
    box.disabled = true;
    try { await save({id:s.id, ...patch}); } catch (e) { fail(e); }
    if (state.page === 'detail' && state.id === s.id) detail();
  };
  $('#visited').onchange = e => quick(e.target.checked ? {visited:true, visitedDate:today()} : {visited:false, visitedDate:''}, e.target);
  $('#vdate')?.addEventListener('change', e => quick({visitedDate:e.target.value}, e.target));
  view.querySelectorAll('[data-item]').forEach(b => b.onchange = () => {
    const list = cur().items.map((i, n) => n === +b.dataset.item ? {...i, done:b.checked, date: b.checked ? today() : ''} : i);
    const patch = {items:list};
    // 買到、吃到了，代表這家也去過了
    if (b.checked && !cur().visited) Object.assign(patch, {visited:true, visitedDate:today()});
    quick(patch, b);
  });
  view.querySelectorAll('[data-idate]').forEach(b => b.onchange = () =>
    quick({items: cur().items.map((i, n) => n === +b.dataset.idate ? {...i, date:b.value} : i)}, b));
  view.querySelectorAll('[data-keep]').forEach(b => b.onchange = async () => {
    const p = data.find(x => x.id === b.dataset.keep);
    if (!confirm(`要刪掉${TABS[p.tab].label}的「${p.name}」嗎？`)) { b.checked = true; return; }
    b.disabled = true;
    try { await remove(p.id); toast('已刪除'); if (p.id === s.id) back(); else detail(); } catch (e) { b.disabled = false; b.checked = true; fail(e); }
  });
  $('#saveBtn').onclick = e => busy(e.target, async () => {
    const now = {...model, ...readForm(el, model)};
    // 勾選狀態以最新資料為準
    now.items = now.items.map(i => { const w = cur().items.find(x => x.name === i.name); return w ? {...i, done:w.done, date:w.date || ''} : i; });
    now.visited = cur().visited; now.visitedDate = cur().visitedDate;
    const saved = await save(now, await customPhoto(el));
    state.tab = saved.tab; detail(); loadPhotos(); toast('已儲存');
  });
  $('#delChk').onchange = e => $('#delBtn').disabled = !e.target.checked;
  $('#delBtn').onclick = e => busy(e.target, async () => { await remove(s.id); back(); toast('已刪除'); });
  loadPhotos().catch(fail);
}

/* ---------- 新增 ---------- */
const curTab = () => TABS[state.tab] ? state.tab : 'food';
const blank = () => ({tab:curTab(), country:'台灣', city: curTab() === 'buy' ? '不限分店' : '待確認', categories:[], items:[]});
const failHtml = () => failures.map((f, n) => `<div class="box warnbox">${f.thumb ? `<img class="thumb" src="data:image/jpeg;base64,${f.thumb}" alt="">` : ''}
  <p class="warn">${esc(f.label)} 沒有辨識成功：${esc(f.error)}</p><button class="btn main" data-retry="${n}">重試這一張</button> <button class="btn" data-drop="${n}">不要了</button></div>`).join('');
function bindFailures() {
  view.querySelectorAll('[data-retry]').forEach(b => b.onclick = () => { const [f] = failures.splice(+b.dataset.retry, 1); analyze([f.job], true); });
  view.querySelectorAll('[data-drop]').forEach(b => b.onclick = () => { failures.splice(+b.dataset.drop, 1); render(); });
}
function add() {
  view.innerHTML = failHtml() + `<div class="box"><b>截圖（可多選）</b><p><input type="file" id="files" accept="image/*" multiple></p></div>
    <div class="box"><b>網址或貼文文字</b><p><textarea id="text" rows="3" style="width:100%"></textarea></p><button class="btn main" id="go">分析</button></div>
    <button class="btn" id="manual">手動新增</button>`;
  bindFailures();
  const start = jobs => { drafts = []; failures = []; return analyze(jobs); };
  $('#files').onchange = e => start([...e.target.files].map((file, i) => ({file, label:`第 ${i + 1} 張（${file.name}）`})));
  $('#go').onclick = () => { const t = $('#text').value.trim(); if (t) start([{text:t, label:'貼上的內容'}]); };
  $('#manual').onclick = () => { drafts = [{s: blank(), keep:true}]; failures = []; go({page:'drafts'}); };
}

let analyzing = false;
async function analyze(jobs) {
  if (analyzing) return toast('上一批還在分析中');
  analyzing = true;
  try {
    for (let i = 0; i < jobs.length; i++) {
      const job = jobs[i];
      progress(`AI 分析中 ${i + 1}/${jobs.length}：${job.label}`);
      let img = null;
      try {
        img = job.file ? await loadImage(job.file) : null;
        const found = await api('analyze', {image: img && toJpeg(img, 1600), text: job.text || '', types: Object.fromEntries(Object.keys(TABS).map(k => [k, typesOf(k)]))});
        if (!found.length) throw new Error('AI 沒有找到店家或商品');
        const pairId = found.some(r => r.tab === 'buy') && found.some(r => r.tab === 'shop') ? (crypto.randomUUID?.() || String(Date.now() + Math.random())) : '';
        for (const r of found) {
          const tab = TABS[r.tab] ? r.tab : 'food';
          const s = {...blank(), ...r, tab, limited: r.limited === true,
            categories: (r.categories || []).filter(c => c && (tab === 'food' || typesOf(tab).includes(c))),
            items: (r.items || []).filter(Boolean).map(x => typeof x === 'string' ? {name:x, ja:'', done:false} : {name:String(x.name || x.ja || ''), ja: x.ja && x.ja !== x.name ? String(x.ja) : '', done:false}).filter(x => x.name)};
          if (!s.limited) s.startDate = s.endDate = '';
          if (pairId && (tab === 'shop' || tab === 'buy')) s.pairId = pairId;
          const photo = img && r.photoBox ? toJpeg(img, 700, r.photoBox) : null;
          delete s.photoBox; delete s.id;
          drafts.push({s, photo, keep:true});
        }
      } catch (e) {
        failures.push({job, label:job.label, error:e.message || String(e), thumb: img ? toJpeg(img, 240) : ''});
      }
    }
  } finally { analyzing = false; progress(''); }
  if (state.page === 'drafts') { keepForms(); render(); }
  else if (drafts.length) go({page:'drafts'});
  else render();
}

const norm = x => String(x || '').toLowerCase().replace(/[\s\-_.·・()（）]/g, '');
const dupOf = s => data.find(x => x.tab === s.tab && norm(x.name) === norm(s.name) && (x.city === s.city && (x.district === s.district || !x.district || !s.district)));
function merge(old, s) {
  const out = {id: old.id};
  for (const k of ['nameLocal','area','district','address','hours','restHours','ticket','phone','sourceUrl','note','pairId']) out[k] = old[k] || s[k] || '';
  out.categories = [...new Set([...old.categories, ...s.categories])];
  out.items = [...old.items, ...s.items.filter(i => !old.items.some(o => o.name === i.name))];
  out.limited = old.limited || s.limited; out.endDate = s.endDate || old.endDate; out.startDate = s.startDate || old.startDate || '';
  return out;
}

async function saveDraft(n) {
  const d = drafts[n], el = view.querySelector(`[data-n="${n}"]`);
  const s = {...d.s, ...readForm(el, d.s)};
  s.city = (s.city || '待確認').replace(/臺/g, '台'); s.country = (s.country || '其他').replace(/臺/g, '台');
  const dup = dupOf(s);
  let photo = await customPhoto(el);
  if (!photo && (d.picked || !(dup && dup.photoId))) photo = d.photo;
  d.saved = await save(dup ? merge(dup, s) : s, photo);
  d.merged = !!dup;
  // 其他張表單上還沒存的修改不能被重畫蓋掉，所以只收合這一張
  el.outerHTML = doneRow(d);
}
const doneRow = d => `<div class="box savedrow">✅ 已${d.merged ? '合併' : '儲存'}（${TABS[d.saved.tab].label}）<button class="btn" data-open="${esc(d.saved.id)}">${esc(d.saved.name)}</button></div>`;
function bindDone() {
  view.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { keepForms(); go({page:'detail', id:b.dataset.open}); });
}
/* 離開確認頁前，先把還沒存的輸入記下來 */
function keepForms() {
  view.querySelectorAll('[data-n]').forEach(el => { const d = drafts[+el.dataset.n]; Object.assign(d.s, readForm(el, d.s)); });
}
function finish() {
  if (drafts.length === 1 && drafts[0].saved && !failures.length) {
    const s = drafts[0].saved; drafts = []; stack.length = 0;
    stack.push({...state, page:'home', tab:s.tab});
    state = {...state, page:'detail', tab:s.tab, id:s.id};
    render(); scrollTo(0,0); return true;
  }
  return false;
}

function draftsPage() {
  if (!drafts.length && !failures.length) { stack.length = 0; state.page = 'home'; return render(); }
  const open = drafts.filter(d => !d.saved && !d.gone);
  view.innerHTML = failHtml() + drafts.map((d, n) => d.saved ? doneRow(d) : d.gone ? '' : `<div class="box" data-n="${n}">
    ${d.s.pairId || drafts.length > 1 ? `<label class="chk keep"><input type="checkbox" data-keepd ${d.keep ? 'checked' : ''}>保留（${TABS[d.s.tab].label}：${esc(d.s.name)}）</label>` : ''}
    ${d.photo ? `<img class="thumb" src="data:image/jpeg;base64,${d.photo}" alt="">` : ''}
    ${dupOf(d.s) ? '<p class="warn">已經收藏過同名資料，儲存時會合併。</p>' : ''}${formHtml(d.s)}
    <div class="row"><button class="btn main" data-act="save" ${d.keep ? '' : 'disabled'}>確認儲存</button><button class="btn" data-act="skip">略過</button></div></div>`).join('')
    + (open.length > 1 ? '<button class="btn main wide" id="all">全部儲存</button>' : '')
    + (!open.length && drafts.some(d => d.saved) ? '<p>這次新增的都處理完了，點名稱可以看內容。</p>' : '');
  bindFailures(); bindDone();
  view.querySelectorAll('[data-n]').forEach(el => {
    const n = +el.dataset.n, d = drafts[n];
    bindForm(el, d.s);
    // 選好的照片馬上記下來並顯示，畫面重畫也不會不見
    el.onchange = async e => {
      if (e.target.name !== 'custom' || !e.target.files[0]) return;
      try { d.photo = await customPhoto(el); d.picked = true; keepForms(); render(); } catch (err) { fail(err); }
    };
    el.querySelector('[data-keepd]')?.addEventListener('change', e => { d.keep = e.target.checked; el.querySelector('[data-act=save]').disabled = !d.keep; });
    el.querySelector('[data-act=skip]').onclick = () => { keepForms(); d.gone = true; if (drafts.every(x => x.gone)) drafts = []; render(); };
    el.querySelector('[data-act=save]').onclick = e => busy(e.target, async () => {
      await saveDraft(n);
      if (!finish()) bindDone();
    });
  });
  $('#all')?.addEventListener('click', e => busy(e.target, async () => {
    for (let n = 0; n < drafts.length; n++) {
      const d = drafts[n];
      if (d.saved || d.gone) continue;
      if (!d.keep) { d.gone = true; view.querySelector(`[data-n="${n}"]`).remove(); continue; }
      progress(`儲存中：${d.s.name}`);
      try { await saveDraft(n); } catch (err) { progress(''); bindDone(); throw new Error(`「${d.s.name}」沒有存成功：${err.message}`); }
    }
    progress(''); keepForms(); render(); toast('全部儲存完成');
  }));
}

/* ---------- 設定 ---------- */
function settings() {
  const custom = Object.entries(TABS).flatMap(([tab, T]) => typesOf(tab).filter(c => !T.types.includes(c)).map(c => ({tab, c})));
  view.innerHTML = `<div class="box form"><label>後端網址<input id="url" value="${esc(cfg.url)}" placeholder="https://script.google.com/macros/s/…/exec"></label>
    <label>通行碼<input id="pass" type="password" value="${esc(cfg.pass)}"></label><div class="row"><button class="btn main" id="ok">儲存並連線</button></div></div>
    <div class="box"><b>管理自己新增的類型</b><p><select id="from"><option value="">選一個類型</option>${custom.map((x, n) => `<option value="${n}">${TABS[x.tab].label}：${esc(x.c)}</option>`).join('')}</select></p>
    <p><input id="to" placeholder="改成（填既有名稱＝合併）"></p><button class="btn" id="ren">套用</button></div>`;
  $('#ok').onclick = e => busy(e.target, async () => {
    const url = $('#url').value.trim();
    if (!/^https:\/\/script\.google\.com\//.test(url)) throw new Error('網址應該以 https://script.google.com/ 開頭');
    cfg = {url, pass: $('#pass').value}; store.set('cfg', cfg);
    await refresh(); toast('連線成功');
  });
  $('#ren').onclick = e => busy(e.target, async () => {
    const x = $('#from').value === '' ? null : custom[+$('#from').value], to = $('#to').value.trim();
    if (!x || !to) throw new Error('請選類型並填新名稱');
    await api('renameType', {tab:x.tab, from:x.c, to}); await refresh(); toast('已更新');
  });
}

/* ---------- 啟動 ---------- */
$('#back').onclick = () => { if (state.page === 'drafts') keepForms(); back(); };
$('#gear').onclick = () => { if (state.page === 'settings') return; if (state.page === 'drafts') keepForms(); go({page:'settings'}); };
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
  drafts = []; failures = [];
  await analyze(files.length ? files.map((file, i) => ({file, label:`第 ${i + 1} 張`})) : [{text, label:'分享的內容'}]);
  if (!failures.length) for (const k of await c.keys()) await c.delete(k);   // 失敗時保留，可重新分享
}

render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
(async () => {
  if (cfg.url) await refresh().catch(fail);
  await takeShared().catch(fail);
})();
