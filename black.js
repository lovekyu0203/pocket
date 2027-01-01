/* ---------- 黑名單 ----------
 * 自己加的：一般資料打上 black 記號（原因放 why），照片、編輯都沿用，可以移回來
 * 匯入的：Google 地圖共用清單，另外存一份（blackmap） */
let blackMap = [], blackAt = '', blackUrl = '', blackTitle = '';
try { ({list: blackMap = [], at: blackAt = '', url: blackUrl = '', title: blackTitle = ''} = JSON.parse(localStorage.getItem('blackmap')) || {}); } catch {}
const keepBlack = () => { try { localStorage.setItem('blackmap', JSON.stringify({list:blackMap, at:blackAt, url:blackUrl, title:blackTitle})); } catch {} };
async function syncBlack(res) {
  blackUrl = res.blackUrl || ''; blackTitle = res.blackTitle || '';
  if ((res.blackAt || '') !== blackAt) {
    blackMap = res.blackAt ? await api('blackList') : [];
    blackAt = res.blackAt || '';
  }
  keepBlack();
}

/* ----- 表單欄位（確認頁、編輯頁） ----- */
let blackSeq = 0;
function blackFields(s) {
  const n = 'black' + (++blackSeq);
  return `<fieldset class="bfield" data-black><legend>要放哪裡</legend>
    <label class="chk"><input type="radio" name="${n}" value="" ${s.black ? '' : 'checked'}>收藏</label>
    <label class="chk"><input type="radio" name="${n}" value="1" ${s.black ? 'checked' : ''}>🚫 黑名單</label>
    ${s.tab === 'sight' || s.tab === 'hotel' || s.avoid ? `<label class="chk"><input type="radio" name="${n}" value="2" ${s.avoid && !s.black ? 'checked' : ''}>🙅 避開</label>` : ''}
    <label data-why ${s.black || s.avoid ? '' : 'hidden'}>原因（一行一點）<textarea name="why" rows="${Math.max(3, String(s.why || '').split('\n').length + 1)}">${esc(s.why)}</textarea></label></fieldset>`;
}
/* 同一頁有好幾張卡時，單選鈕的 name 要分開才不會互相影響 */
function bindBlackFields(el) {
  el.querySelectorAll('[data-black]').forEach(box => {
    const radios = [...box.querySelectorAll('[type=radio]')];
    box.addEventListener('change', () => box.querySelector('[data-why]').hidden = !radios.some(r => r.value && r.checked));
  });
}
function readBlack(el, s) {
  const box = el.querySelector('[data-black]');
  if (!box) return;
  s.black = box.querySelector('[type=radio][value="1"]').checked;
  s.avoid = !!box.querySelector('[type=radio][value="2"]')?.checked;
  s.why = s.black || s.avoid ? box.querySelector('[name=why]').value.trim() : '';
}

/* ----- 比對 ----- */
const bName = x => String(x || '').toLowerCase().replace(/臺/g, '台').replace(/[\s\-_.·・()（）'’&＆|｜,，]/g, '');
/* 拿掉分店名：「深夜未歸-新莊店」「OO 忠孝復興店」→ 店家本名 */
const bBrand = x => bName(String(x || '').replace(/[（(][^（()）]*店[)）]/g, '').replace(/\s*[-－–—|｜]\s*[^-－–—|｜]{1,10}店$/, '').replace(/\s+[^\s]{1,8}店$/, ''));
const bAddr = a => addrKey(String(a || '').replace(/^\s*\d{3,7}/, '')).replace(/^(台灣|日本)/, '').replace(/([區鄉鎮市])[^區鄉鎮市路街道段\d]{1,3}[里村](\d+鄰)?/, '$1');
const bCity = a => (bAddr(a).match(/^(.{2,3}?[市縣都道府])/) || [])[1] || '';
/* 0＝不像，1＝可能是同一家，2＝就是這一家 */
function blackLevel(mine, other) {
  let level = 0;
  for (const a of mine.names) for (const b of other.names) {
    const full = bName(a) === bName(b), brand = bBrand(a) === bBrand(b) && bBrand(a).length >= 2;
    const x = bName(a), y = bName(b), part = Math.min(x.length, y.length) >= 4 && (x.includes(y) || y.includes(x));
    if (!full && !brand && !part) continue;
    const same = mine.addrs.some(p => other.addrs.some(q => sameAddr(bAddr(p), bAddr(q))));
    // 同地址、或名稱完全相同又在同一個縣市，才算同一家；其他只提醒
    const sameCity = mine.city && other.city && mine.city === other.city;
    const noAddr = !mine.addrs.length || !other.addrs.length;
    level = Math.max(level, same || (full && sameCity && noAddr) ? 2 : 1);
  }
  return level;
}
const blackKey = s => ({names: [s.name, s.nameLocal].filter(x => bName(x).length >= 2),
  addrs: [s.address, ...(s.branches || []).map(b => b.address)].filter(Boolean),
  city: s.city && s.city !== '待確認' && s.city !== '不限分店' ? String(s.city).replace(/臺/g, '台') : bCity(s.address)});
function blackMatches(s) {
  const mine = blackKey(s);
  if (!mine.names.length) return [];
  const own = data.filter(x => (x.black || x.avoid) && x.id !== s.id).map(x => ({level: blackLevel(mine, blackKey(x)), name:x.name, address:x.address, why:x.why, from: x.black ? '我的黑名單' : '避開清單', id:x.id}));
  const map = blackMap.map(x => ({level: blackLevel(mine, {names:[x.name], addrs:[x.address].filter(Boolean), city:bCity(x.address)}), name:x.name, address:x.address, why:x.note, from:blackTitle || '匯入清單'}));
  return [...own, ...map].filter(x => x.level).sort((a, b) => b.level - a.level).slice(0, 3);
}
/* 這張確認卡牽涉到的店：店家本身，加上商品指定的店 */
const draftShops = d => [d.s, ...(d.goods || []).filter(g => !g.skip && g.storeName).map(g => ({name:g.storeName, address:g.address, city:g.city}))];
const draftHits = d => d.s.black || d.s.avoid ? [] : draftShops(d).flatMap(blackMatches).filter((h, i, l) => l.findIndex(o => o.name === h.name && o.address === h.address) === i).slice(0, 3);
const hitTitle = h => { const l = h.from === '避開清單' ? '避開清單' : '黑名單'; return h.level === 2 ? `這家在${l}裡` : `可能是${l}裡的店`; };
function blackWarn(d) {
  return draftHits(d).map(h => `<div class="bwarn"><b>⚠️ ${hitTitle(h)}</b><div>${esc(h.name)}<small>（${esc(h.from)}）</small></div>${h.address ? `<small>${esc(h.address)}</small>` : ''}<div class="bwhy">${esc(h.why || '未註明原因')}</div></div>`).join('');
}
const hitText = h => `⚠️ ${hitTitle(h)}\n${h.name}（${h.from}）\n${h.address || ''}\n原因：${String(h.why || '未註明').slice(0, 120)}`;
async function blackNotify(d) {
  if (d.saved || d.gone) return;
  if (d.s.avoid) {   // AI 抓到要避開的東西：先勾好，讓使用者決定
    if (state.page === 'drafts') keepForms();
    if (!await ask(`⚠️ 有你要避開的東西\n${d.s.name}\n${d.s.why}`, '放避開清單', '改回收藏')) Object.assign(d.s, {avoid:false, why:''});
    if (state.page === 'drafts') render();
    return;
  }
  const h = draftHits(d)[0];
  if (!h) return;
  const key = h.name + h.address;
  if (await ask(hitText(h), '仍然新增', '放棄新增')) d.blackOk = key;
  else { if (state.page === 'drafts') keepForms(); d.gone = true; if (drafts.every(x => x.gone)) drafts = []; if (state.page === 'drafts') render(); toast('已放棄新增'); }
}
/* 儲存前再比一次（手動新增、或名稱改過） */
async function blackGate(d) {
  const h = draftHits(d)[0];
  if (!h || d.blackOk === h.name + h.address) return true;
  if (!await ask(hitText(h), '仍然新增', '先不要')) return false;
  d.blackOk = h.name + h.address;
  return true;
}
const blackBanner = s => `<div class="bwarn"><b>${s.black ? '🚫 黑名單' : '🙅 避開清單'}</b><div class="bwhy">${esc(s.why || '未註明原因')}</div></div>`;

/* ----- 黑名單頁 ----- */
const blackView = {tab:'bad', cat:'all', from:'all', city:'', q:'', n:50};
const blackEntries = () => [
  ...data.filter(s => blackView.tab === 'bad' ? s.black : s.avoid && !s.black).map(s => ({own:true, id:s.id, cat:s.tab, name:s.name, address:s.address, why:s.why, city:bCity(s.address) || String(s.city || '').replace(/臺/g, '台')})),
  ...(blackView.tab === 'bad' ? blackMap : []).map(x => ({own:false, key:x.key, cat:'food', name:x.name, address:x.address, why:x.note, lat:x.lat, lng:x.lng, city:bCity(x.address)}))];
const mapPin = e => pinLink('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${e.name} ${e.address || ''}`));
function blackItem(e) {
  return `<div class="bitem"><div class="bhead"><b>${esc(e.name)}</b>${mapPin(e)}</div><span class="tag">${TABS[e.cat].label}</span><span class="tag">${e.own ? '我加的' : esc(blackTitle || '匯入清單')}</span>
    ${e.address ? `<small>${esc(e.address)}</small>` : ''}<div class="bwhy">${linkify(e.why || '未註明原因')}</div>
    <div class="row">${e.own ? `<button class="btn" data-bopen="${esc(e.id)}">看內容</button>` : `<button class="btn" data-bhide="${esc(e.key)}">從清單移除</button>`}</div></div>`;
}
function blackRows() {
  const words = blackView.q.split(/[\s　]+/).map(plain).filter(Boolean);
  return blackEntries().filter(e => (blackView.cat === 'all' || e.cat === blackView.cat) && (blackView.from === 'all' || e.own === (blackView.from === 'own'))
    && (!blackView.city || e.city === blackView.city) && words.every(w => plain([e.name, e.address, e.why].join('|')).includes(w)));
}
function blackFill() {
  const rows = blackRows(), box = $('#blist');
  box.innerHTML = `<p class="ksum">${rows.length} 筆</p>` + rows.slice(0, blackView.n).map(blackItem).join('')
    + (rows.length > blackView.n ? '<button class="btn wide" id="bmore">顯示更多</button>' : '');
  $('#bmore')?.addEventListener('click', () => { blackView.n += 100; blackFill(); });
  box.querySelectorAll('[data-bopen]').forEach(b => b.onclick = () => go({page:'detail', id:b.dataset.bopen}));
  box.querySelectorAll('[data-bhide]').forEach(b => b.onclick = () => busy(b, async () => {
    const x = blackMap.find(o => o.key === b.dataset.bhide);
    if (!await ask(`把「${x.name}」從黑名單移除？之後更新清單也不會再加回來。`, '移除', '取消')) return;
    await api('blackHide', {key:x.key});
    blackMap = blackMap.filter(o => o !== x); keepBlack(); blackFill();
  }));
}
function blackPage() {
  const cities = uniq(blackEntries().map(e => e.city).filter(c => /^.{2,3}[市縣都道府]$/.test(c)));
  if (!cities.includes(blackView.city)) blackView.city = '';
  const chips = (key, list) => `<div class="chips bchips">${list.map(([v, l]) => `<button class="chip ${blackView[key] === v ? 'on' : ''}" data-b${key}="${v}">${l}</button>`).join('')}</div>`;
  const bad = blackView.tab === 'bad';
  view.innerHTML = `<div class="btabs">${[['bad','🚫 雷店'], ['avoid','🙅 避開']].map(([v, l]) => `<button data-btab="${v}" class="${blackView.tab === v ? 'on' : ''}">${l}</button>`).join('')}</div>
    <button class="btn" id="badd">＋ 手動新增</button>${bad ? '' : ' <button class="btn" id="ascan">掃一次舊收藏</button><div id="ahits"></div>'}
    ${bad ? `<details class="box bimport" ${blackMap.length ? '' : 'open'}><summary>匯入 Google 地圖清單${blackMap.length ? `（已匯入 ${blackMap.length} 筆）` : ''}</summary>
      <label>清單分享網址<input id="burl" value="${esc(blackUrl)}" placeholder="https://maps.app.goo.gl/…"></label>
      <div class="row"><button class="btn main" id="bgo">${blackMap.length ? '更新清單' : '匯入'}</button>${blackMap.length ? '<button class="btn" id="bclear">移除全部匯入的</button>' : ''}</div></details>` : ''}
    ${chips('cat', bad ? [['all','全部'],['food','美食'],['shop','購物'],['sight','景點'],['hotel','飯店']] : [['all','全部'],['sight','景點'],['hotel','飯店']])}
    ${bad ? chips('from', [['all','全部來源'],['own','我加的'],['map','匯入的']]) : ''}
    <div class="bfind"><select id="bcity" aria-label="縣市">${options(cities, blackView.city, '全部縣市')}</select><input id="bq" type="search" placeholder="店名、地址、原因" value="${esc(blackView.q)}" aria-label="在黑名單裡找"></div>
    <div id="blist"></div>`;
  view.querySelectorAll('[data-bcat],[data-bfrom]').forEach(b => b.onclick = () => {
    if (b.dataset.bcat) blackView.cat = b.dataset.bcat; else blackView.from = b.dataset.bfrom;
    blackView.n = 50; blackPage();
  });
  view.querySelectorAll('[data-btab]').forEach(b => b.onclick = () => { Object.assign(blackView, {tab:b.dataset.btab, cat:'all', from:'all', city:'', n:50}); blackPage(); });
  $('#ascan')?.addEventListener('click', e => busy(e.target, avoidScan));
  $('#bcity').onchange = e => { blackView.city = e.target.value; blackView.n = 50; blackFill(); };
  $('#bq').oninput = e => { blackView.q = e.target.value; blackView.n = 50; blackFill(); };
  $('#badd').onclick = () => {
    const bad = blackView.tab === 'bad';
    const tab = (bad ? ['shop','sight','hotel'] : ['hotel']).includes(blackView.cat) ? blackView.cat : bad ? 'food' : 'sight';
    drafts = [makeDraft({...blank(), tab, black:bad, avoid:!bad, why:''}), ...openDrafts()]; failures = []; go({page:'drafts'});
  };
  if (bad) $('#bgo').onclick = e => busy(e.target, async () => {
    const url = $('#burl').value.trim();
    if (!url) return toast('先貼上清單的分享網址');
    progress('匯入中');
    try { const r = await api('blackImport', {url}); await refresh(); toast(`匯入 ${r.count} 筆`); } finally { progress(''); }
  });
  $('#bclear')?.addEventListener('click', e => busy(e.target, async () => {
    if (!await ask('移除全部匯入的店？你自己加的不受影響。', '移除', '取消')) return;
    await api('blackClear'); await refresh(); toast('已移除');
  }));
  blackFill();
}
/* 一般搜尋也找得到匯入的黑名單 */
function blackSearchHtml(q) {
  const words = String(q).split(/[\s　]+/).map(plain).filter(Boolean);
  const hit = words.length ? blackMap.filter(x => words.every(w => plain(x.name + '|' + x.address).includes(w))).slice(0, 10) : [];
  return hit.map(x => `<button type="button" class="found" data-bfound="${esc(x.name)}"><span class="noimg">🚫</span><span><b><i class="btag">黑名單</i>${esc(x.name)}</b><small>${esc(x.address)}</small></span></button>`).join('');
}
function bindBlackSearch() {
  results.querySelectorAll('[data-bfound]').forEach(b => b.onclick = () => {
    Object.assign(blackView, {tab:'bad', cat:'all', from:'map', city:'', q:b.dataset.bfound, n:50});
    state.q = ''; go({page:'black'});
  });
}

/* ----- 避開清單 ----- */
let avoidCfg = null;
try { avoidCfg = JSON.parse(localStorage.getItem('avoid')); } catch {}
/* 「上網查」景點和飯店時多問一句 */
function avoidAsk(tab) {
  if (tab !== 'sight' && tab !== 'hotel') return '';
  const c = avoidCfg || {both:['神社','戰場遺跡','血天井','墓地','刑場舊址'], hotel:['緊鄰墓地','古戰場或刑場舊址','靈異傳聞']};
  const list = [...c.both, ...(tab === 'hotel' ? c.hotel : [])].map(w => w.replace(/（.*?）/g, ''));
  return `並確認是否有：${list.join('、')}；評價裡有沒有人說覺得不舒服`;
}
/* 補充資料時 AI 抓到要避開的：問要不要移過去（使用者常把上網查到的評價貼回來） */
async function askAvoid(target, found) {
  const hit = found.find(x => x.s.avoid);
  if (!hit || target.black || target.avoid) return;
  if (await ask(`⚠️ 有你要避開的東西\n${target.name}\n${hit.s.why}`, '放避開清單', '保留收藏')) Object.assign(target, {avoid:true, why:hit.s.why});
}
async function avoidScan() {
  progress('AI 分析中：比對舊收藏');
  let res;
  try { res = await api('avoidScan'); } finally { progress(''); }
  const box = $('#ahits');
  if (!box) return;
  const hits = res.hits.filter(h => data.some(x => x.id === h.id));
  box.innerHTML = `<p class="ksum">看了 ${res.checked} 筆景點和飯店，${hits.length ? `${hits.length} 筆可能要避開` : '沒有發現要避開的'}</p>` + hits.map(h => {
    const s = data.find(x => x.id === h.id);
    return `<div class="bwarn" data-hit="${esc(h.id)}"><b>${esc(s.name)}</b><div class="bwhy">${esc(h.why)}</div><div class="row"><button class="btn" data-keep0>保留收藏</button><button class="btn main" data-move>移到避開</button></div></div>`;
  }).join('');
  box.querySelectorAll('[data-hit]').forEach(el => {
    el.querySelector('[data-keep0]').onclick = () => el.remove();
    el.querySelector('[data-move]').onclick = e => busy(e.target, async () => {
      await save({id:el.dataset.hit, avoid:true, why:hits.find(h => h.id === el.dataset.hit).why});
      el.remove(); blackFill();
    });
  });
}
function avoidBox() {
  const c = avoidCfg;
  if (!c) return '';
  const area = (id, label, v) => `<label>${label}<textarea id="${id}" rows="${Math.max(3, v.split('\n').length + 2)}">${esc(v)}</textarea></label>`;
  return `<div class="box form"><b>避開清單的關鍵字</b><p><small>一行一項；AI 分析景點和飯店時會比對</small></p>
    ${area('avBoth', '景點和飯店', c.both.join('\n'))}${area('avHotel', '飯店另外加', c.hotel.join('\n'))}${area('avOk', '例外（不用避開）', c.ok || '')}
    <div class="row"><button class="btn main" id="avSave">儲存關鍵字</button></div></div>`;
}
function bindAvoidBox() {
  $('#avSave')?.addEventListener('click', e => busy(e.target, async () => {
    const lines = id => $('#' + id).value.split('\n').map(x => x.trim()).filter(Boolean);
    avoidCfg = await api('saveAvoid', {both:lines('avBoth'), hotel:lines('avHotel'), ok:$('#avOk').value});
    store.set('avoid', avoidCfg); toast('關鍵字存好了');
  }));
}
