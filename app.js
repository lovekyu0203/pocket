'use strict';
const TABS = {
  food:  {label:'美食', name:'店名', items:'推薦菜', check:'吃過了', verb:'吃', doneText:'已吃', todo:'只看沒吃過', unit:'家', types:[]},
  shop:  {label:'購物', name:'店名', items:'想買清單', check:'買到了', verb:'去', doneText:'已去', todo:'只看沒去過', unit:'家', types:['藥妝','百貨','外帶店','家具','雜貨']},
  sight: {label:'景點', name:'景點名稱', items:'值得一去', check:'去過了', verb:'去', doneText:'已去', todo:'只看沒去過', unit:'處', types:['山景','海景','建築','櫻花','楓葉']},
  hotel: {label:'飯店', name:'飯店名稱', items:'推薦原因', check:'', verb:'住', doneText:'已住', todo:'只看沒住過', unit:'家', types:['星野集團','奢華飯店','洗衣機','廚房','近交通','近商圈','風景','溫泉','餐點']},
  buy:   {label:'待買', name:'品名', items:'原因與備註', check:'', verb:'買', doneText:'已買', todo:'只看沒買過', unit:'樣', types:['臉部保養品','身體保養品','廚房用品','清潔工具','作家作品','日用品','特產','藝術娛樂']}
};
const CARD_CHECK = {food:'吃過了', shop:'去過了', sight:'去過了', hotel:'住過了', buy:'買到了'};
// 待買可以用通路代替縣市
const CHANNELS = ['藥妝店','超商','超市','百貨','網購','不限分店','待確認'];
/* 通路方格的圖示（自己畫的剪影） */
const ICONS = {"超商": "<rect x=\"14\" y=\"40\" width=\"58\" height=\"48\" rx=\"3\" /><path d=\"M10 24H76L82 42a9 8 0 0 1-18 0a9 8 0 0 1-18 0a9 8 0 0 1-18 0a9 8 0 0 1-18 0Z\" /><rect x=\"22\" y=\"56\" width=\"20\" height=\"16\" rx=\"2\" fill=\"#fffdf9\"/><rect x=\"50\" y=\"56\" width=\"14\" height=\"32\" rx=\"2\" fill=\"#fffdf9\"/><path d=\"M80 62Q84 57 88 62L98 84Q100 90 93 90H75Q68 90 70 84Z\" /><rect x=\"79\" y=\"78\" width=\"10\" height=\"12\" rx=\"1\" fill=\"#fffdf9\"/>", "超市": "<path d=\"M26 46L44 20\" fill=\"none\" stroke=\"#eec7a0\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M74 46L58 26\" fill=\"none\" stroke=\"#eec7a0\" stroke-width=\"5\" stroke-linecap=\"round\"/><circle cx=\"62\" cy=\"34\" r=\"11\" /><circle cx=\"73\" cy=\"27\" r=\"10\" /><circle cx=\"78\" cy=\"40\" r=\"9\" /><rect x=\"64\" y=\"36\" width=\"8\" height=\"16\" rx=\"2\" /><path d=\"M30 48L24 24Q38 28 40 48Z\" /><rect x=\"8\" y=\"44\" width=\"84\" height=\"10\" rx=\"4\" /><path d=\"M13 56H87L79 90H21Z\" /><rect x=\"29\" y=\"62\" width=\"5\" height=\"21\" rx=\"2\" fill=\"#fffdf9\"/><rect x=\"42\" y=\"62\" width=\"5\" height=\"21\" rx=\"2\" fill=\"#fffdf9\"/><rect x=\"55\" y=\"62\" width=\"5\" height=\"21\" rx=\"2\" fill=\"#fffdf9\"/><rect x=\"68\" y=\"62\" width=\"5\" height=\"21\" rx=\"2\" fill=\"#fffdf9\"/>", "藥妝店": "<rect x=\"20\" y=\"22\" width=\"20\" height=\"10\" rx=\"3\" /><rect x=\"24\" y=\"30\" width=\"12\" height=\"8\" rx=\"1\" /><rect x=\"12\" y=\"36\" width=\"36\" height=\"52\" rx=\"8\" /><path d=\"M27 52h6v7h7v6h-7v7h-6v-7h-7v-6h7Z\" fill=\"#fffdf9\"/><rect x=\"64\" y=\"14\" width=\"16\" height=\"6\" rx=\"2\" /><rect x=\"68\" y=\"18\" width=\"8\" height=\"14\" rx=\"1\" /><rect x=\"78\" y=\"16\" width=\"10\" height=\"5\" rx=\"2\" /><path d=\"M62 32h20q8 8 8 20v32q0 4-4 4H58q-4 0-4-4V52q0-12 8-20Z\" /><rect x=\"61\" y=\"54\" width=\"22\" height=\"18\" rx=\"3\" fill=\"#fffdf9\"/>", "百貨": "<rect x=\"16\" y=\"14\" width=\"46\" height=\"76\" rx=\"3\" /><rect x=\"28\" y=\"6\" width=\"22\" height=\"10\" rx=\"2\" /><rect x=\"23\" y=\"24\" width=\"9\" height=\"10\" rx=\"1\" fill=\"#fffdf9\"/><rect x=\"23\" y=\"40\" width=\"9\" height=\"10\" rx=\"1\" fill=\"#fffdf9\"/><rect x=\"23\" y=\"56\" width=\"9\" height=\"10\" rx=\"1\" fill=\"#fffdf9\"/><rect x=\"35\" y=\"24\" width=\"9\" height=\"10\" rx=\"1\" fill=\"#fffdf9\"/><rect x=\"35\" y=\"40\" width=\"9\" height=\"10\" rx=\"1\" fill=\"#fffdf9\"/><rect x=\"35\" y=\"56\" width=\"9\" height=\"10\" rx=\"1\" fill=\"#fffdf9\"/><rect x=\"47\" y=\"24\" width=\"9\" height=\"10\" rx=\"1\" fill=\"#fffdf9\"/><rect x=\"47\" y=\"40\" width=\"9\" height=\"10\" rx=\"1\" fill=\"#fffdf9\"/><rect x=\"47\" y=\"56\" width=\"9\" height=\"10\" rx=\"1\" fill=\"#fffdf9\"/><rect x=\"32\" y=\"73\" width=\"14\" height=\"17\" rx=\"1\" fill=\"#fffdf9\"/><path d=\"M62 54a10 12 0 0 1 20 0\" fill=\"none\" stroke=\"#eec7a0\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M54 54H90L94 92H50Z\" stroke=\"#fffdf9\" stroke-width=\"3\"/>", "網購": "<path d=\"M10 38L44 24L80 38L45 52Z\" /><path d=\"M10 43L42 56V90L10 76Z\" /><path d=\"M48 56L80 43V76L48 90Z\" /><path d=\"M62 50L94 76L80 77L87 91L79 95L72 81L63 89Z\" stroke=\"#fffdf9\" stroke-width=\"3\"/>", "不限分店": "<g transform=\"translate(22 70) scale(0.82)\"><path d=\"M0 0C-6 -12 -18 -18 -18 -32a18 18 0 1 1 36 0C18 -18 6 -12 0 0Z\" /><circle cx=\"0\" cy=\"-32\" r=\"7\" fill=\"#fffdf9\"/></g><g transform=\"translate(78 66) scale(0.82)\"><path d=\"M0 0C-6 -12 -18 -18 -18 -32a18 18 0 1 1 36 0C18 -18 6 -12 0 0Z\" /><circle cx=\"0\" cy=\"-32\" r=\"7\" fill=\"#fffdf9\"/></g><g transform=\"translate(50 92) scale(1.3)\"><path d=\"M0 0C-6 -12 -18 -18 -18 -32a18 18 0 1 1 36 0C18 -18 6 -12 0 0Z\" /><circle cx=\"0\" cy=\"-32\" r=\"7\" fill=\"#fffdf9\"/></g>", "待確認": "<path d=\"M29 32C29 16 40 8 52 8c14 0 23 9 23 21c0 9-5 14-11 18c-5 4-6 6-6 15H42c0-13 3-18 10-23c5-4 7-6 7-10c0-4-3-7-8-7c-6 0-9 4-9 10Z\" /><circle cx=\"50\" cy=\"82\" r=\"11\" />"};
const cityName = c => String(c || '待確認').trim().replace(/臺/g,'台').replace(/県/g,'縣').replace(/静岡/,'靜岡').replace(/広島/,'廣島').replace(/徳島/,'德島').replace(/鹿児島/,'鹿兒島').replace(/沖縄/,'沖繩');
/* 日本的城市歸到所屬的都道府縣，城市名放到「區」 */
const JP_CITY = {札幌:'北海道',函館:'北海道',小樽:'北海道',旭川:'北海道',富良野:'北海道',仙台:'宮城縣',さいたま:'埼玉縣',橫濱:'神奈川縣',横浜:'神奈川縣',川崎:'神奈川縣',相模原:'神奈川縣',鎌倉:'神奈川縣',箱根:'神奈川縣',名古屋:'愛知縣',京都:'京都府',大阪:'大阪府',堺:'大阪府',神戶:'兵庫縣',神戸:'兵庫縣',濱松:'靜岡縣',浜松:'靜岡縣',北九州:'福岡縣',那霸:'沖繩縣',那覇:'沖繩縣',金澤:'石川縣',金沢:'石川縣',輕井澤:'長野縣',軽井沢:'長野縣',松本:'長野縣',別府:'大分縣',日光:'栃木縣',仙臺:'宮城縣',新潟:'新潟縣',岡山:'岡山縣',廣島:'廣島縣',福岡:'福岡縣',熊本:'熊本縣',奈良:'奈良縣',長崎:'長崎縣',鹿兒島:'鹿兒島縣',靜岡:'靜岡縣',千葉:'千葉縣'};
const COUNTRY_ALIAS = {臺灣:'台灣',南韓:'韓國',中國大陸:'中國',大陸:'中國',美利堅合眾國:'美國',澳大利亞:'澳洲',紐西蘭島:'紐西蘭',意大利:'義大利',馬爾代夫:'馬爾地夫'};
const countryKey = c => COUNTRY_ALIAS[c] || c;
/* 韓國、泰國、中國：城市歸到所屬的市道／府／省 */
const TOWNS = {
  中國:{成都:'四川省',廣州:'廣東省',深圳:'廣東省',珠海:'廣東省',佛山:'廣東省',杭州:'浙江省',寧波:'浙江省',南京:'江蘇省',蘇州:'江蘇省',無錫:'江蘇省',西安:'陝西省',廈門:'福建省',福州:'福建省',青島:'山東省',濟南:'山東省',昆明:'雲南省',大理:'雲南省',麗江:'雲南省',武漢:'湖北省',長沙:'湖南省',張家界:'湖南省',桂林:'廣西',哈爾濱:'黑龍江省',大連:'遼寧省',瀋陽:'遼寧省',三亞:'海南省',貴陽:'貴州省',蘭州:'甘肅省',敦煌:'甘肅省',拉薩:'西藏',鄭州:'河南省',洛陽:'河南省',合肥:'安徽省',黃山:'安徽省',南昌:'江西省',烏魯木齊:'新疆'},
  韓國:{水原:'京畿道',坡州:'京畿道',加平:'京畿道',春川:'江原道',江陵:'江原道',束草:'江原道',全州:'全羅北道',麗水:'全羅南道',慶州:'慶尚北道',安東:'慶尚北道',浦項:'慶尚北道',統營:'慶尚南道',西歸浦:'濟州道'},
  泰國:{芭達雅:'春武里府',華欣:'巴蜀府',蘇美:'素叻府'}
};
const bare = c => c.replace(/(特別市|廣域市|特別自治市|特別自治道|壯族自治區|回族自治區|維吾爾自治區|自治區|省|市|道|府)$/, '');
function fixPlace(s) {
  if (!s.city) return s;
  const country = countryKey(String(s.country || '').replace(/臺/g, '台'));
  if (country && country !== '日本') {
    const c = cityName(s.city), same = country === s.country ? s : {...s, country};
    if (CHANNELS.includes(c)) return same;
    if (country === '香港' || country === '新加坡') return c === country ? same : {...same, city:country, district: s.district || c};
    const shapes = REGION_SHAPES[country];
    if (!shapes) return same;
    const base = bare(c), hit = Object.keys(shapes).find(k => bare(k) === base);
    if (hit) return hit === s.city ? same : {...same, city:hit};
    const up = TOWNS[country]?.[base];
    if (!up) return same;
    const district = String(s.district || '');
    return {...same, city:up, district: district.startsWith(base) ? district : (country === '泰國' ? base : base + '市') + district};
  }
  const c = cityName(s.city), base = c.replace(/市$/, ''), pref = JP_CITY[base];
  // 「京都府」這類本來就是縣名的不在表裡；沒寫「市」又沒標日本的不動
  if (!pref || (s.country !== '日本' && c === base)) return s;
  const district = String(s.district || ''), town = c.endsWith('市') ? c : ['箱根','輕井澤','軽井沢'].includes(base) ? base : base + '市';
  return {...s, city: pref, district: district.startsWith(base) ? district : town + district};
}
/* 台灣的竹北市自成一格，不算在新竹縣裡（原本存的資料不用改） */
const isZhubei = s => {
  if (countryKey(String(s.country || '').replace(/臺/g, '台')) !== '台灣') return false;
  const city = cityName(s.city);
  if (city === '竹北市') return true;
  if (CHANNELS.includes(city)) return false;
  return (['新竹縣','新竹市','新竹','待確認'].includes(city) && /竹北/.test(s.district || '')) || /新竹[縣市]?竹北[市]/.test(s.address || '');
};
const cityOf = s => isZhubei(s) ? '竹北市' : cityName(s.city);
/* 打愛心的分店在別的縣市時，同一筆也會出現在那個縣市（also） */
const citiesOf = s => [...new Set([cityOf(s), ...[].concat(s.also || [])])].filter(Boolean);
const inCity = (s, city) => citiesOf(s).includes(city);
/* 從地址看出是哪個縣市；看不出來就回空字串 */
function addrCity(address, country) {
  const nation = countryKey(String(country || '').replace(/臺/g, '台'));
  let a = String(address || '').replace(/臺/g, '台');
  if (nation === '台灣') {
    if (/竹北市/.test(a)) return '竹北市';
    return a.match(/台北市|新北市|桃園市|台中市|台南市|高雄市|基隆市|新竹市|新竹縣|嘉義市|嘉義縣|苗栗縣|彰化縣|南投縣|雲林縣|屏東縣|宜蘭縣|花蓮縣|台東縣|澎湖縣|金門縣|連江縣/)?.[0] || '';
  }
  if (nation === '日本') {
    const m = a.replace(/日本[、,]?/, '').match(/北海道|東京都|京都府|大阪府|[一-龠]{2,3}[県縣]/);
    if (!m) return '';
    return m[0].replace('県', '縣').replace('沖縄', '沖繩').replace('静岡', '靜岡').replace('広島', '廣島').replace('徳島', '德島').replace('鹿児島', '鹿兒島');
  }
  return Object.keys(REGION_SHAPES[nation] || {}).find(k => a.includes(bare(k))) || '';
}
const CHAINS = {
  超商: {台灣:['7-11','全家','萊爾富','其他'], 日本:['7-11','FamilyMart','Lawson','Seicomart','其他']},
  超市: {台灣:['全聯','LOPIA',"city'super",'其他'], 日本:['LOPIA','其他']}
};
const chainList = (kind, country) => CHAINS[kind]?.[country] || (CHAINS[kind] ? uniq(Object.values(CHAINS[kind]).flat()).filter(x => x !== '其他').concat('其他') : []);
const chainOf = s => !CHAINS[cityOf(s)] ? '' : chainList(cityOf(s), s.country).includes(s.chain) ? s.chain : '其他';
/* 版本號：每次正式更新就加一，畫面左側看得到，用來確認手機有沒有刷新到 */
const APP_VER = '21';
document.body.insertAdjacentHTML('beforeend', `<div id="vertag">v${APP_VER}</div>`);
const picsOf = s => [...new Set([s.photoId, ...(s.photos || [])].filter(Boolean))];
const shopping = tab => tab === 'shop' || tab === 'buy';
const PALETTE = ['#c8553d','#2e7d8c','#7a8f3c','#8a5a9e','#d18b1f','#3c5a99'];
const $ = s => document.querySelector(s);
const view = $('#view');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
let cfg = store.get('cfg', {url:'', pass:''});
let data = store.get('data', []).map(fixPlace);
let trips = store.get('trips', []);
const justMerged = new Set();
let dups = store.get('dups', []), dupAt = '';   // 可能重複的組合
let drafts = [];     // 確認頁上的每一筆
let failures = [];   // 沒辨識成功、可重試的
const noFilter = () => ({district:'', area:'', type:'', month:'', trip:'', fav:false, all:true});
let addFrom = null;    // 按「＋」之前的畫面
let state = {page:'home', tab:'food', country:'', city:'', chain:'', limited:false, id:'', key:'', from:'', f:noFilter()};
let doneLast = store.get('doneLast', false);
const stack = [];

async function api(action, body = {}) {
  if (!cfg.url) throw new Error('請先到右上角扳手設定後端網址和通行碼');
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), action === 'analyze' ? 150000 : action === 'kaiSync' ? 240000 : 60000);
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
const fail = e => { if (e.message !== '') toast(e.message || String(e), 6000); };
// 進度條會一直留著，做完才收掉
const progress = msg => {
  const p = $('#progress'), ing = msg?.match(/^(AI 分析中|整理中|上傳中|儲存中)/)?.[1];
  p.textContent = msg || ''; p.hidden = !msg;
  if (ing) p.innerHTML = `${ing}<span class="dots"><i>.</i><i>.</i><i>.</i></span>${esc(msg.slice(ing.length))}`;
};

async function refresh() {
  const res = await api('list');
  if (!(res.v >= 22)) throw new Error('後端還是舊版：請把新的 Code.gs 貼上並部署「新版本」');
  data = res.stores.map(fixPlace); trips = res.trips;
  store.set('data', data); store.set('trips', trips);
  dups = res.dups || []; dupAt = res.dupAt || ''; store.set('dups', dups);
  typeCfg = res.types || {}; kaiAt = res.kaiAt || ''; noyaAt = res.noyaAt || ''; shareToken = res.share || '';
  store.set('types', typeCfg); store.set('kaiAt', kaiAt); store.set('noyaAt', noyaAt); store.set('share', shareToken);
  await syncBlack(res);
  if (res.avoid) { avoidCfg = res.avoid; store.set('avoid', avoidCfg); }
  if (state.page !== 'drafts') render();   // 不蓋掉正在填的內容
}

const today = () => new Date().toLocaleDateString('sv-SE');
const slash = d => String(d || '').replace(/-/g, '/').replace(/\/0/g, '/');
const expired = s => s.limited && s.endDate && s.endDate < today();
const uniq = a => [...new Set(a.filter(Boolean))].sort();
let typeCfg = store.get('types', {});
const groupList = tab => { const g = typeCfg[tab]?.groups; return g ? [...g.filter(x => x !== '其他'), '其他'] : null; };
const typesOf = tab => [...new Set([...TABS[tab].types.filter(t => !typeCfg[tab]?.hide?.includes(t)), ...(typeCfg[tab]?.add || []), ...(groupList(tab) || []).filter(g => g !== '其他'),
  ...uniq(data.filter(s => s.tab === tab).flatMap(s => s.categories))])];
/* 沒指定大分類的類型（多半是 AI 新給的）用名稱猜 */
const GUESS = [[/拉麵|壽司|丼|日式|日本/, '日式料理'], [/韓/, '韓式料理'], [/台式|台灣/, '台式料理'], [/中式|蒙古|新疆|川菜|粵|湘|上海|北京/, '中式料理'],
  [/泰|越南|印度|印尼|馬來|墨西哥|中東/, '異國料理'], [/義|法式|西式|披薩|漢堡|牛排|美式/, '西式料理'], [/麵包|可頌|貝果|吐司|司康/, '麵包'], [/蛋糕|甜|冰|派|布丁|鬆餅|菓子/, '甜點'],
  [/鍋/, '鍋物'], [/飲|茶|咖啡|酒吧/, '飲料']];
function groupOf(tab, c) {
  const list = groupList(tab);
  if (!list) return null;
  if (c !== '其他' && list.includes(c)) return c;
  const set = typeCfg[tab].of?.[c] || GUESS.find(([re]) => re.test(c))?.[1];
  return list.includes(set) ? set : '其他';
}
const hasType = (s, t) => s.categories.some(c => c === t || (t !== '其他' && groupOf(s.tab, c) === t) || (t === '其他' && groupOf(s.tab, c) === '其他'));
/* 界的飯店沒編輯過的只在界專區，不出現在都道府縣 */
const inPref = s => (!s.kai || s.kai.saved) && !s.black && !s.avoid;   // 黑名單和避開的不出現在一般清單
const brandOf = s => s.kai.brand || 'kai';
const BRAND = {kai:{name:'界', first:'匯入界的清單'}, noya:{name:'虹夕諾雅', first:'匯入虹夕諾雅的清單'}};
const kaiList = (brand = 'kai') => data.filter(s => s.kai && brandOf(s) === brand);
let noyaAt = store.get('noyaAt', '');
let kaiAt = store.get('kaiAt', ''), shareToken = store.get('share', '');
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

const leaveDetail = () => { if (state.page === 'detail') { justMerged.delete(state.id); forgetEditing(); } };
function go(patch) { leaveDetail(); stack.push(structuredClone(state)); Object.assign(state, {edit:false, added:false, sel:null, q:'', seq:null, keys:null}, patch); history.pushState({d: stack.length}, ''); render(); scrollTo(0,0); }
function back() { leaveDetail(); state = stack.pop() || {...state, page:'home'}; state.sel = null; render(); }

/* ---------- 照片 ---------- */
const photoDB = 'photos-v1';
async function cached(id) { try { const r = await (await caches.open(photoDB)).match('/p/' + id); return r ? r.text() : null; } catch { return null; } }
const trimmed = new Map();
/* 截圖帶到的黑邊，顯示時裁掉 */
function trimBlack(src) {
  return new Promise(done => {
    const img = new Image();
    img.onerror = () => done(src);
    img.onload = () => {
      const W = img.naturalWidth, H = img.naturalHeight, k = Math.min(1, 200 / Math.max(W, H));
      const w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k)), c = document.createElement('canvas');
      c.width = w; c.height = h;
      const g = c.getContext('2d', {willReadFrequently:true});
      g.drawImage(img, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data;
      const dark = (x, y) => { const i = (y * w + x) * 4; return Math.max(d[i], d[i+1], d[i+2]) < 28; };
      const rowBlack = y => { let n = 0; for (let x = 0; x < w; x++) n += dark(x, y); return n >= w * .97; };
      let top = 0, bot = h;
      while (top < h && rowBlack(top)) top++;
      while (bot > top && rowBlack(bot - 1)) bot--;
      const colBlack = x => { let n = 0; for (let y = top; y < bot; y++) n += dark(x, y); return n >= (bot - top) * .97; };
      let left = 0, right = w;
      while (left < w && colBlack(left)) left++;
      while (right > left && colBlack(right - 1)) right--;
      // 沒有黑邊，或整張本來就很暗：照原樣
      if ((!top && !left && bot === h && right === w) || right - left < w * .25 || bot - top < h * .15) return done(src);
      // 邊界往內收一格，避免留下細黑線
      const x0 = left ? (left + 1) / k : 0, y0 = top ? (top + 1) / k : 0, x1 = right < w ? (right - 1) / k : W, y1 = bot < h ? (bot - 1) / k : H;
      const o = document.createElement('canvas');
      o.width = Math.round(x1 - x0); o.height = Math.round(y1 - y0);
      o.getContext('2d').drawImage(img, x0, y0, x1 - x0, y1 - y0, 0, 0, o.width, o.height);
      done(o.toDataURL('image/jpeg', .9));
    };
    img.src = src;
  });
}
async function showPhoto(el, b64) {
  const id = el.dataset.photo;
  if (!trimmed.has(id)) trimmed.set(id, await trimBlack('data:image/jpeg;base64,' + b64));
  el.src = trimmed.get(id);
}
async function loadPhotos(root = view) {
  const imgs = [...root.querySelectorAll('img[data-photo]')];
  const need = [];
  for (const el of imgs) { const b = await cached(el.dataset.photo); if (b) await showPhoto(el, b); else need.push(el); }
  for (let i = 0; i < need.length; i += 12) {
    const part = need.slice(i, i + 12);
    const res = await api('photos', {ids: part.map(e => e.dataset.photo)});
    for (const el of part) {
      const b = res[el.dataset.photo]; if (!b) continue;
      await showPhoto(el, b);
      try { await (await caches.open(photoDB)).put('/p/' + el.dataset.photo, new Response(b)); } catch {}
    }
  }
}
/* 官網首圖存在雲端硬碟，看過一次就留在手機 */
async function loadArt() {
  const need = [];
  for (const el of view.querySelectorAll('img[data-art]')) { const u = await cached('art-' + el.dataset.art); if (u) el.src = u; else need.push(el); }
  if (!need.length) return;
  const res = await api('kaiArt', {ids: need.map(e => e.dataset.art)});
  for (const el of need) {
    const u = res[el.dataset.art]; if (!u) continue;
    el.src = u;
    try { await (await caches.open(photoDB)).put('/p/art-' + el.dataset.art, new Response(u)); } catch {}
  }
}
/* 星野的館還沒有自己的照片時，用官網圖當封面 */
function artPic(s) {
  const k = s.kai, art = k?.art?.p, url = k && (k.img || (k.st === 'open' && (k.brand || 'kai') === 'kai' ? `${KAI_SITE}/_gf/ipx/_/_gf/brands/kai/new/hotels/pc/${k.slug}.png` : ''));
  if (!url && !art) return '';
  return `<img class="pic art" alt="" ${url ? `src="${esc(url)}"` : ''} ${art ? `data-art="${esc(art)}"` : ''} onerror="if(!this.dataset.art)this.outerHTML='<span class=pic>📷</span>'">`;
}
const pic = s => s.photoId ? `<img class="pic" alt="" data-photo="${esc(s.photoId)}">` : artPic(s) || '<span class="pic">📷</span>';
function loadImage(blob) {
  return new Promise((ok, no) => { const u = URL.createObjectURL(blob), i = new Image(); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => no(new Error('圖片打不開')); i.src = u; });
}
function toJpeg(img, max, box, region) {
  let [x, y, w, h] = region || [0, 0, img.naturalWidth, img.naturalHeight];
  if (Array.isArray(box) && box.length === 4) {
    const [y0, x0, y1, x1] = box.map(n => Math.min(1000, Math.max(0, +n || 0)) / 1000);
    if (x1 - x0 > .15 && y1 - y0 > .1) [x, y, w, h] = [x + x0 * w, y + y0 * h, (x1 - x0) * w, (y1 - y0) * h];
  }
  const k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', .8).split(',')[1];
}
/* 長截圖整張縮小會看不清楚字：切成幾段，段落之間重疊一點 */
const LONG = 2.6, MAX_PARTS = 24, BATCH = 8;
function slices(img, most) {
  const W = img.naturalWidth, H = img.naturalHeight;
  if (H / W <= LONG || most < 2) return [[0, 0, W, H]];
  const lap = W * .2;
  let h = W * 1.8, n = Math.ceil((H - lap) / (h - lap));
  if (n > most) { n = most; h = (H + lap * (n - 1)) / n; }
  return [...Array(n)].map((_, i) => [0, Math.min(i * (h - lap), H - h), W, h]);
}
/* 一批圖片 → 給 AI 的段落，和每張圖拿來當照片的版本 */
async function prepare(files) {
  const parts = [], covers = [];
  for (let n = 0; n < files.length && parts.length < MAX_PARTS; n++) {
    const img = await loadImage(files[n]);
    const cut = slices(img, MAX_PARTS - parts.length - (files.length - n - 1));
    for (const region of cut) parts.push({img, region, b64: toJpeg(img, cut.length > 1 ? 1800 : 1600, null, region)});
    covers.push(toJpeg(img, 1200, null, cut[0]));   // 長截圖的照片用第一段
  }
  return {parts, covers};
}
const fileNames = files => files.map(f => f.name || '').filter(Boolean).join('、');

/* ---------- 畫面 ---------- */
/* 首頁的分頁列、搜尋欄固定在標題列下面 */
function stickVars() {
  const h = $('header').offsetHeight, t = $('#tabs').offsetHeight;
  const st = document.documentElement.style;
  st.setProperty('--hh', h + 'px'); st.setProperty('--sb', h + t + 'px');
  st.setProperty('--stick', h + t + $('#searchbar').offsetHeight + 'px');
}
function render() {
  $('#back').hidden = state.page === 'home';
  document.body.classList.toggle('athome', state.page === 'home');
  requestAnimationFrame(stickVars);
  $('#tabs').hidden = state.page !== 'home';
  $('#add').hidden = !['home','list'].includes(state.page) || !!state.sel;
  document.body.classList.remove('hasbar', 'hascmp');
  $('#cmpbar')?.remove();
  $('#listbar')?.remove();
  document.body.classList.remove('haslistbar');
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === state.tab));
  if (state.page !== 'detail') { snapshot = null; detailActions = null; }
  $('#title').textContent = {home:'口袋名單', dups:'重複資料', list: state.limited ? state.country + '限時活動' : [state.city, state.chain].filter(Boolean).join('・'), chains: state.city, group: state.page === 'group' ? groupLabel(state.key).title : '', kai: BRAND[state.brand || 'kai'].name, trip:'旅程', detail:'詳細資料', add:'新增收藏', drafts:'確認資料', settings:'設定', black:'避雷清單'}[state.page];
  ({home, chains, list, group, kai: kaiPage, trip: tripPage, detail, add, drafts: draftsPage, settings, dups: dupsPage, black: blackPage})[state.page]();
  if (state.page === 'home') resumeBar();
  showSearch();
}
/* 有沒儲存的資料時，首頁上方放一條回去的按鈕 */
function resumeBar() {
  const n = openDrafts().length;
  if (!n) return;
  view.insertAdjacentHTML('afterbegin', `<button type="button" class="btn wide" id="resume">還有 ${n} 筆沒儲存，點這裡繼續</button>`);
  $('#resume').onclick = () => go({page:'drafts'});
}

const options = (list, value, first) => (first != null ? `<option value="">${esc(first)}</option>` : '') + list.map(v => `<option ${v === value ? 'selected' : ''}>${esc(v)}</option>`).join('');
/* 適合月份：手動勾選，有勾才顯示 */
const monthsOf = s => [...new Set([].concat(s?.months || []).map(Number))].filter(m => m >= 1 && m <= 12).sort((a, b) => a - b);
const monthText = s => monthsOf(s).join('、') + '月';
const monthTag = s => monthsOf(s).length ? `<span class="tag">🗓 ${monthText(s)}</span>` : '';
const monthsHtml = s => `<details class="months" ${monthsOf(s).length ? 'open' : ''}><summary>適合月份</summary><div>${Array.from({length:12}, (_, i) => `<label class="chk"><input type="checkbox" name="month" value="${i + 1}" ${monthsOf(s).includes(i + 1) ? 'checked' : ''}>${i + 1}月</label>`).join('')}</div></details>`;
const byNew = (a, b) => expired(a) - expired(b) || !!b.fav - !!a.fav || String(b.created).localeCompare(a.created);

const STAR_PATH = 'M24 7l5.2 10.8 11.8 1.6-8.6 8.2 2.1 11.7L24 33.7l-10.5 5.6 2.1-11.7-8.6-8.2 11.8-1.6z';
const STAR = `<svg viewBox="0 0 48 48" aria-hidden="true">${[['#d99a00',10],['#ffd43b',6]].map(([c, w]) => `<path d="${STAR_PATH}" fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`).join('')}<ellipse cx="19" cy="21" rx="3.4" ry="2.2" fill="#fff" opacity=".8" transform="rotate(-35 19 21)"/></svg>`;
const favStar = s => s.fav ? `<span class="favstar" aria-label="最愛">${STAR}</span>` : '';
const favRow = s => `<label class="chk favchk"><input type="checkbox" id="fav" ${s.fav ? 'checked' : ''}>最愛 ${STAR}</label>`;
function cardHtml(s, showTab) {
  const done = s.visited, picking = !!state.sel, picked = picking && state.sel.includes(s.id);
  if (picking) return `<div class="cardwrap"><button class="card ${picked ? 'picked' : ''}" data-pick="${esc(s.id)}" aria-pressed="${picked}">${pic(s)}<span class="t"><b>${esc(s.name)}${origName(s) ? ` <small class="orig">${esc(origName(s))}</small>` : ''}</b>
    ${showTab ? `<span class="tag">${TABS[s.tab].label}</span>` : ''}<span class="tag">${esc(chainOf(s) || s.district || s.city)}</span>${done ? `<span class="tag">${TABS[s.tab].doneText}</span>` : ''}
    ${s.limited ? `<span class="tag">${esc(limitText(s))}</span>` : ''}</span><i class="tick">✓</i></button>${favStar(s)}</div>`;
  return `<div class="cardwrap"><button class="card ${expired(s) || done ? 'gray' : ''}" data-id="${esc(s.id)}">${pic(s)}<span class="t"><b>${esc(s.name)}${origName(s) ? ` <small class="orig">${esc(origName(s))}</small>` : ''}</b>
    ${showTab ? `<span class="tag">${TABS[s.tab].label}</span>` : ''}<span class="tag">${esc(chainOf(s) || s.district || s.city)}</span>${s.categories.map(c => `<span class="tag hot">${esc(c)}</span>`).join('')}${monthTag(s)}
    ${s.limited ? `<span class="tag">${esc(limitText(s))}</span>` : ''}</span></button>
    <button class="seal ${done ? 'on' : ''}" data-seal="${esc(s.id)}" aria-pressed="${done}" aria-label="${done ? '取消完成' : '標示完成'}">済</button>${favStar(s)}</div>`;
}
/* 縮圖上直接蓋章／取消 */
function bindSeals() {
  view.querySelectorAll('[data-seal]').forEach(b => b.onclick = async () => {
    const s = data.find(x => x.id === b.dataset.seal);
    if (s.visited && !confirm(`取消「${s.name}」的完成章嗎？完成日期會清掉。`)) return;
    b.disabled = true;
    try {
      await save({id:s.id, visited:!s.visited, visitedDate: s.visited ? '' : today(), ...(s.kai && s.visited ? {stays:[]} : {})});
      const y = scrollY; render(); scrollTo(0, y);
    } catch (e) { b.disabled = false; fail(e); }
  });
}
const gridHtml = (list, showTab) => `<div class="grid">${list.map(s => cardHtml(s, showTab)).join('')}</div>`;
function bindCards() {
  view.querySelectorAll('[data-id]').forEach(b => b.onclick = () => go({page:'detail', id:b.dataset.id, seq:[...b.closest('.grid').querySelectorAll('[data-id]')].map(x => x.dataset.id)}));
  view.querySelectorAll('.block').forEach(b => b.onclick = () => {
    const key = b.dataset.key;
    const keys = [...b.closest('.grid').querySelectorAll('.block')].map(x => x.dataset.key);
    if (state.tab === 'trips') go({page:'trip', key, keys});
    else go({page:'group', key, keys, from: state.page});
  });
  bindSeals();
  loadArt().catch(() => {});
  view.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => {
    const id = b.dataset.pick, on = !state.sel.includes(id);
    state.sel = on ? [...state.sel, id] : state.sel.filter(x => x !== id);
    b.classList.toggle('picked', on); b.setAttribute('aria-pressed', on);
    selBar();
  });
  view.querySelectorAll('[data-select]').forEach(b => b.onclick = () => { state.sel = state.sel ? null : []; const y = scrollY; render(); scrollTo(0, y); });
  if (state.sel) selBar();
  const t = $('#doneLast');
  if (t) t.onchange = () => { doneLast = t.checked; store.set('doneLast', doneLast); render(); };
  loadPhotos().catch(fail);
}
const doneToggle = tab => `<label class="chk"><input type="checkbox" id="doneLast" ${doneLast ? 'checked' : ''}>${TABS[tab].verb}過的排後面</label>`;
const doneSection = (tab, list) => {
  const done = list.filter(s => s.visited);
  return done.length ? `<div class="divider">${TABS[tab].verb}過了</div><div class="grid">${groupsOf(done).map(g => blockHtml(g.key, g.list.sort(byNew))).join('')}</div>` : '';
};

/* 有地區圖就用地區圖；對不到的城市先用國家剪影，不讓方格空白 */
const shapeOf = (country, city) => {
  const k = countryKey(String(country || '').replace(/臺/g, '台'));
  if (city === '待確認' || city === '不限分店') return undefined;
  const towns = REGION_SHAPES[k] || {}, short = city.replace(/市$/, '');
  return towns[city] || towns[short] || SHAPES[city] || COUNTRY_SHAPES[k];
};
/* 台灣的店家、景點、飯店只放招牌名稱 */
const twPlain = s => countryKey(String(s.country || '').replace(/臺/g,'台')) === '台灣' && s.tab !== 'buy' && (!s.nameLocal || norm(s.nameLocal) === norm(s.name));
/* 品牌商標直接讀官網的圖（不放進自己的網站），白色圖用樣式轉黑 */
const BRAND_LOGO = {
  kai: 'https://media.hoshinoresorts.com/image/authenticated/s--IWgT2FvF--/f_svg,q_auto/v1737620117/kai_white_40x60_ksoih7.svg',
  noya: 'https://media.hoshinoresorts.com/image/authenticated/s--8-GPIVAT--/f_svg,q_auto/v1745465344/HOSHINOYA-brand-logo-white-50x60_vrkdc7.svg'};
function home() {
  if (state.tab === 'trips') return tripsHome();
  const tab = state.tab, T = TABS[tab];
  const mine = data.filter(s => s.tab === tab && inPref(s));
  const kai = tab === 'hotel' && cfg.url ? kaiList() : null;
  const noya = kai && kaiList('noya');
  if (!mine.length && !kai) { view.innerHTML = `<p>還沒有資料。${cfg.url ? '按右下角「＋」新增。' : '先按右上角扳手完成設定。'}</p>`; return; }
  const lim = mine.filter(s => s.limited);
  const rank = c => c === '台灣' ? 0 : c === '日本' ? 1 : 2;
  const countries = uniq([...mine.filter(s => !s.limited).map(s => s.country || '其他'), kai ? '日本' : '']).sort((a, b) => rank(a) - rank(b));
  const tile = (name, sub, attrs, shape, cls = '', cc = '') => `<button class="tile ${cls}" ${attrs}>${shape ? `<svg viewBox="0 0 100 100" aria-hidden="true">${shape[0] === '<' ? shape : `<path d="${shape}"/>`}</svg>` : ''}${cc ? `<b class="cc">${cc}</b>` : ''}<span>${esc(name)}</span><small>${[].concat(sub).map(esc).join('<br>')}</small></button>`;
  const limTile = c => {
    const all = lim.filter(s => (s.country || '其他') === c), over = all.filter(expired).length, on = all.length - over;
    return tile(c + '限時', [on ? `進行中 ${on}` : '', over ? `已結束 ${over}` : ''].filter(Boolean), `data-limited="${esc(c)}"`, COUNTRY_SHAPES[countryKey(c)], on ? '' : 'over');
  };
  let html = mine.some(s => s.visited) ? `<div class="filters">${doneToggle(tab)}</div>` : '';
  html += countries.length ? `<div class="chips">${countries.map((c, n) => `<button class="chip" data-jump="${n}">${esc(c)}</button>`).join('')}</div>` : '';
  const limCountries = uniq(lim.map(s => s.country || '其他')).sort((a, b) => rank(a) - rank(b));
  if (lim.length) html += `<div class="tiles">${limCountries.map(limTile).join('')}</div>`;
  const order = c => CHANNELS.indexOf(c);   // 縣市在前（-1），通路和待確認排最後
  const brandTile = (brand, l) => { const k = kaiCount(l); return `<button class="tile brand" data-kaipage="${brand}"><div class="bh"><img class="blogo ${brand}" src="${BRAND_LOGO[brand]}" alt="" onerror="this.remove()"><span>${esc(BRAND[brand].name)}</span></div><small>${l.length ? `已住 ${k.done}／${k.total}` : '點我開始'}</small></button>`; };
  const brandRow = () => `<div class="brandrow">${brandTile('kai', kai)}${brandTile('noya', noya)}</div>${mine.some(s => !s.limited && s.country === '日本') ? '<hr class="brandline">' : ''}`;
  html += countries.map((c, n) => {
    const here = mine.filter(s => (s.country || '其他') === c && !s.limited);
    const cities = uniq(here.flatMap(citiesOf)).sort((a, b) => order(a) - order(b));
    return `<section id="sec${n}"><h2>${esc(c)}</h2>${kai && c === '日本' ? brandRow() : ''}<div class="tiles">` + cities.map(city =>
      tile(city, `${here.filter(s => inCity(s, city)).length} ${T.unit}`, `data-country="${esc(c)}" data-city="${esc(city)}"`, CHANNELS.includes(city) ? ICONS[city] : shapeOf(c, city), '',
        city === '超商' ? {台灣:'TW', 日本:'JP'}[countryKey(c)] || '' : '')).join('') + '</div></section>';
  }).join('');
  if (doneLast && mine.some(s => s.visited)) html += doneSection(tab, mine);
  view.innerHTML = html;
  view.querySelectorAll('[data-city]').forEach(b => b.onclick = () => go({page: CHAINS[b.dataset.city] ? 'chains' : 'list', limited:false, country:b.dataset.country, city:b.dataset.city, chain:'', f:noFilter()}));
  view.querySelectorAll('[data-kaipage]').forEach(b => b.onclick = () => { kaiView.z = 0; kaiView.cx = null; go({page:'kai', brand:b.dataset.kaipage}); });
  view.querySelectorAll('[data-jump]').forEach(b => b.onclick = () => $('#sec' + b.dataset.jump).scrollIntoView({behavior:'smooth'}));
  view.querySelectorAll('[data-limited]').forEach(b => b.onclick = () => go({page:'list', limited:true, country:b.dataset.limited, chain:'', f:noFilter()}));
  bindCards();
}

const selButton = () => `<button type="button" class="btn selbtn" data-select>${state.sel ? '取消選取' : '選取'}</button>`;
/* 選取模式的底部按鈕 */
function selBar() {
  $('#listbar')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div id="listbar" class="selbar"><button type="button" data-sel="cancel">取消</button><button type="button" data-sel="del" ${state.sel.length ? '' : 'disabled'}>刪除（已選 ${state.sel.length} 筆）</button></div>`);
  document.body.classList.add('haslistbar');
  $('[data-sel=cancel]').onclick = () => { state.sel = null; const y = scrollY; render(); scrollTo(0, y); };
  $('[data-sel=del]').onclick = async e => {
    const ids = [...state.sel];
    if (!await ask(`確定刪除這 ${ids.length} 筆？`, '刪除', '取消')) return;
    busy(e.target, async () => {
      await api('remove', {ids});
      dropLocal(ids);
      state.sel = null; render(); toast(`已刪除 ${ids.length} 筆`);
    });
  };
}

/* ---------- 星野「界」專區 ---------- */
const KAI_STATE = {open:'營業中', rest:'休館中', soon:'未開業', closed:'已閉館'};
function kaiPage() {
  const brand = state.brand || 'kai', list = kaiList(brand), at = brand === 'noya' ? noyaAt : kaiAt;
  $('#listbar')?.remove();
  const alerts = list.filter(s => s.kai.suggest || s.kai.missing).map(s => `<div class="box warnbox"><p class="warn">${esc(s.name)}：${s.kai.suggest ? `官網看起來是「${KAI_STATE[s.kai.suggest.st]}」` : '官網的列表找不到這家了'}，要改嗎？</p>
    <div class="row">${(s.kai.suggest ? [s.kai.suggest.st] : ['closed','rest']).map(st => `<button type="button" class="btn" data-fix="${esc(s.id)}" data-st="${st}">改成${KAI_STATE[st]}</button>`).join('')}<button type="button" class="btn" data-fix="${esc(s.id)}" data-st="">不用改</button></div></div>`).join('');
  view.innerHTML = list.length ? `${alerts}${kaiPageHtml(list)}
    <p class="ksum" style="margin-top:14px"><small>官網清單最後更新：${at ? kaiSlash(at) : '還沒成功過'}</small></p>
    <div class="row"><button type="button" class="btn" data-kaisync>立即更新官網資料</button></div>
    ${brand !== 'kai' ? '' : `<div class="box" style="margin-top:14px"><b>唯讀分享（不用登入）</b><div class="row">${shareToken
      ? '<button type="button" class="btn main" data-share="copy">複製分享連結</button><button type="button" class="btn" data-share="renew">換新連結</button><button type="button" class="btn" data-share="off">停用</button>'
      : '<button type="button" class="btn main" data-share="on">建立分享連結</button>'}</div>${shareToken ? `<p class="urls">${linkHtml(shareUrl())}</p>` : ''}</div>`}`
    : `<p>第一次使用：按下面按鈕${BRAND[brand].first}。AI 要逐家讀官網，大約幾分鐘，畫面請先開著。</p><button type="button" class="btn main wide" data-kaisync>${BRAND[brand].first}</button>`;
  const boxes = () => [...view.querySelectorAll('[data-kai]')].map(x => x.dataset.kai);
  view.querySelectorAll('[data-kai]').forEach(b => b.onclick = () => go({page:'detail', id:b.dataset.kai, seq:boxes()}));
  kaiBindMap(view, list, id => go({page:'detail', id, seq:boxes()}));
  view.querySelector('[data-kaisync]').onclick = e => busy(e.target, () => kaiUpdate(brand));
  view.querySelectorAll('[data-fix]').forEach(b => b.onclick = () => busy(b, async () => {
    const s = data.find(x => x.id === b.dataset.fix), st = b.dataset.st;
    const kai = {...s.kai, suggest:null, missing:false};
    if (st) {
      const back = st === 'open' && (s.kai.st === 'rest' || s.kai.st === 'soon');   // 重新開幕：標 NEW，住過的標 re年份
      kai.st = st; kai.reopen = s.kai.suggest?.reopen || ''; kai.isNew = back;
      if (back && s.kai.st === 'rest' && s.visited) kai.re = today().slice(0, 4);
    }
    else if (s.kai.missing) kai.keep = true;
    await save({id:s.id, kai}); kaiPage();
  }));
  view.querySelectorAll('[data-share]').forEach(b => b.onclick = () => busy(b, async () => {
    const what = b.dataset.share;
    if (what === 'copy') return navigator.clipboard.writeText(shareUrl()).then(() => toast('已複製'), () => toast('複製不了，請長按下面的連結'));
    if (what !== 'on' && !await ask(what === 'off' ? '停用後，原本的連結會打不開。' : '換新連結後，舊連結會打不開。', '確定', '取消')) return;
    shareToken = await api('kaiShare', {off: what === 'off', renew: what === 'renew'}); store.set('share', shareToken); kaiPage();
  }));
  loadPhotos().catch(fail);
}
const shareUrl = () => new URL('share.html', location.href.split(/[?#]/)[0]).href + '#t=' + shareToken + '&b=' + encodeURIComponent(cfg.url);
/* 分批做：Apps Script 一次跑不完 */
async function kaiUpdate(brand) {
  try {
    let res = null, first = true;
    for (let i = 0; i < 40 && (first || res.left); i++) {
      progress(first ? '讀取官網清單' : `AI 分析中（飯店頁面，還有 ${res.left} 家）`);
      res = await api('kaiSync', first ? {brand, check:true, budget:30000} : {brand, budget:30000});
      first = false;
      if (/額度/.test(res.error)) break;
    }
    await refresh();
    toast(!res.listOk ? '官網清單讀不到，已保留原本的資料' : res.error ? '有部分沒讀到：' + res.error : '更新完成', 7000);
  } finally { progress(''); }
}
/* 選了入住日就帶出隔天退房，反過來也一樣；另一格已經合理就不動 */
function linkStay(e) {
  const t = e.target, isStart = t.matches('[data-s]');
  if (!(isStart || t.matches('[data-e]')) || !(t.value >= '2000')) return;
  const other = t.parentElement.querySelector(isStart ? '[data-e]' : '[data-s]');
  const day = v => Date.parse(v + 'T00:00:00Z') / 864e5;
  const nights = (day(other.value) - day(t.value)) * (isStart ? 1 : -1);
  if (nights > 0 && nights <= 14) return;
  other.value = new Date((day(t.value) + (isStart ? 1 : -1)) * 864e5).toISOString().slice(0, 10);
}
const stayRow = st => `<div class="stayrow"><input type="date" data-s value="${esc(st.s || '')}" aria-label="入住日">～<input type="date" data-e value="${esc(st.e || '')}" aria-label="退房日"><button type="button" class="btn" data-staydel aria-label="刪除這次">✕</button></div>`;
function kaiFormHtml(s) {
  const k = s.kai, stays = kaiStays(s);
  return `<div data-kaiform>
  <label class="chk"><input type="checkbox" name="kaiVisited" ${s.visited ? 'checked' : ''}>住過了</label>
  ${s.visited ? '' : '<p class="khint">還沒住過：填入住期間，按「確認儲存」就會蓋「済」。</p>'}
  <label>入住期間（入住日～退房日）</label><div data-stays>${(stays.length ? stays : [{}]).map(stayRow).join('')}</div>
  <div class="row"><button type="button" class="btn" data-stayadd>＋再住一次</button></div>
  ${k.re || k.restay ? `<label class="chk"><input type="checkbox" name="restay" ${k.restay ? 'checked' : ''}>是否重住（重新裝潢過）</label>` : ''}
  <label>營業狀態<select name="kaiSt">${Object.entries(KAI_STATE).map(([v, t]) => `<option value="${v}" ${k.st === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
  <label data-reopen ${k.st === 'rest' || k.st === 'soon' ? '' : 'hidden'}>重開／開業時間<input name="kaiReopen" value="${esc(k.reopen || '未定')}" placeholder="例：2027-01"></label></div>`;
}
function readKai(el, old, s) {
  s.stays = [...el.querySelectorAll('.stayrow')].map(r => ({s: r.querySelector('[data-s]').value, e: r.querySelector('[data-e]').value}))
    .filter(x => x.s || x.e).map(x => ({s: x.s || x.e, e: x.e || x.s})).map(x => x.s > x.e ? {s:x.e, e:x.s} : x).sort((a, b) => a.e.localeCompare(b.e));
  s.visited = el.querySelector('[name=kaiVisited]').checked;
  s.kai = {...old.kai, st: el.querySelector('[name=kaiSt]').value, reopen: el.querySelector('[name=kaiReopen]').value.trim().replace(/^未定$/, ''),
    restay: !!el.querySelector('[name=restay]')?.checked};
}
/* 按「確認儲存」時：決定住過與否、清掉 NEW */
function finishKai(now, was, el) {
  const had = kaiStays(was), box = el.querySelector('[name=kaiVisited]').checked;
  const added = now.stays.length > had.length && (had.length || !was.visited);
  if (was.visited && !box) { now.visited = false; now.visitedDate = ''; now.stays = []; }
  else {
    now.visited = box || now.stays.length > 0;
    now.visitedDate = now.stays.length ? now.stays[now.stays.length - 1].e : now.visited ? was.visitedDate : '';
  }
  const k = {...now.kai, saved:true, isNew:false};
  if (added) { k.restay = false; k.re = ''; }
  if (was.kai.st === 'rest' && k.st === 'open' && now.visited && !added) k.re = today().slice(0, 4);
  if (k.st !== was.kai.st) { k.suggest = null; k.missing = false; }
  now.kai = k;
}
function kaiInfoHtml(s) {
  const k = s.kai, stays = kaiStays(s);
  return `<p>🏨 ${KAI_STATE[k.st]}${k.st === 'rest' ? `（re-open: ${esc(kaiWhen(k.reopen) || '未定')}）` : ''}${k.re ? `・${esc(k.re)} 重新裝潢${k.restay ? '，想重住' : ''}` : ''}<br>
    ${s.visited ? '🗓 入住期間：' + (stays.length ? stays.map(x => esc(kaiRange(x))).join('、') : '日期未填') : '還沒住過'}</p>`;
}

/* 超商／超市底下的通路小方格 */
function chains() {
  const here = scope(), T = TABS[state.tab];
  const names = chainList(state.city, state.country).filter(c => here.some(s => chainOf(s) === c));
  view.innerHTML = `<div class="tiles">${[['全部', here.length, ''], ...names.map(c => [c, here.filter(s => chainOf(s) === c).length, c])]
    .map(([label, n, c]) => `<button class="tile" data-chain="${esc(c)}"><span>${esc(label)}</span><small>${n} ${T.unit}</small></button>`).join('')}</div>`;
  view.querySelectorAll('[data-chain]').forEach(b => b.onclick = () => go({page:'list', chain:b.dataset.chain, f:noFilter()}));
}

/* 某個縣市（或限時活動）裡的全部資料 */
const scope = () => data.filter(s => s.tab === state.tab && inPref(s) && (state.limited ? s.limited && (s.country || '其他') === state.country : !s.limited && (s.country || '其他') === state.country && inCity(s, state.city) && (!state.chain || chainOf(s) === state.chain)));
function filtered() {
  const f = state.f;
  return scope().filter(s => (!f.fav || s.fav) && (!f.district || s.district === f.district) && (!f.area || s.area === f.area) && (!f.type || hasType(s, f.type)) && (!f.month || monthsOf(s).includes(+f.month))
    && (!f.trip || doneDates(s).some(d => keyOf(d) === 't:' + f.trip))).sort(byNew);
}
function list() {
  const tab = state.tab, T = TABS[tab], base = scope(), f = state.f;
  const local = base.filter(s => state.limited || cityOf(s) === state.city);   // 別的縣市帶過來的，不列它的區域
  const inDistrict = local.filter(s => !f.district || s.district === f.district);
  const shown = filtered();
  const split = !f.all && !f.trip && !state.sel;   // 選取時全部攤開才勾得到
  const top = split ? shown.filter(s => !s.visited) : shown;
  view.innerHTML = `<div class="filters stick">
    <select data-f="district">${options(uniq(local.map(s => s.district)), f.district, '全部區域')}</select>
    <select data-f="area">${options(uniq(inDistrict.map(s => s.area)), f.area, '全部商圈')}</select>
    <button type="button" class="typebtn" data-typefilter>${esc(f.type || '全部類型')} ▾</button>
    <select data-f="month" aria-label="適合月份"><option value="">全部月份</option>${Array.from({length:12}, (_, i) => `<option value="${i + 1}" ${+f.month === i + 1 ? 'selected' : ''}>適合 ${i + 1}月</option>`).join('')}</select>
    <button type="button" class="typebtn favbtn" data-favfilter aria-pressed="${!!f.fav}">★ 最愛</button>
    ${trips.length ? `<select data-f="trip"><option value="">全部旅程</option>${trips.map(t => `<option value="${esc(t.id)}" ${f.trip === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select>` : ''}
    <label class="chk"><input type="checkbox" data-f="all" ${f.all ? 'checked' : ''}>看全部</label>${shown.length || state.sel ? selButton() : ''}
    ${state.sel && state.limited && shown.some(expired) ? '<button type="button" class="btn" data-allover>全選已結束</button>' : ''}
    ${state.sel ? '' : '<span class="lphint">長按卡片複製名稱並google</span>'}</div>
    ${split && shown.length && !top.length ? '<p>沒有未完成的。</p>' : ''}${gridHtml(top)}${split ? doneSection(tab, shown) : ''}
    ${shown.length ? '' : '<p>沒有符合的資料。</p>'}`;
  view.querySelector('[data-favfilter]').onclick = () => { state.f.fav = !state.f.fav; if (state.sel) state.sel = []; list(); };
  view.querySelector('[data-typefilter]').onclick = async () => {
    const t = await pickType(tab, uniq(inDistrict.flatMap(s => s.categories)), f.type);
    if (t == null) return;
    state.f.type = t; if (state.sel) state.sel = []; list();
  };
  view.querySelectorAll('[data-f]').forEach(el => el.onchange = () => {
    state.f[el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value;
    if (el.dataset.f === 'district') state.f.area = state.f.type = '';
    if (state.sel) state.sel = [];
    list();
  });
  view.querySelector('[data-allover]')?.addEventListener('click', () => { state.sel = shown.filter(expired).map(s => s.id); list(); });
  if (state.sel) view.querySelector('.filters.stick').style.top = $('header').offsetHeight + 'px';
  else listBar();
  bindCards();
}
/* 清單頁底部的兩顆固定按鈕 */
function listBar() {
  $('#listbar')?.remove();
  document.body.insertAdjacentHTML('beforeend', '<div id="listbar"><button type="button" data-go="todo">未完成</button><button type="button" data-go="done">已完成</button></div>');
  document.body.classList.add('haslistbar');
  const head = $('header').offsetHeight, filters = view.querySelector('.filters.stick');
  filters.style.top = head + 'px';
  document.querySelectorAll('#listbar button').forEach(b => b.onclick = () => {
    state.f.all = false; state.f.trip = ''; list();
    if (b.dataset.go === 'todo') return scrollTo({top:0, behavior:'smooth'});
    const mark = view.querySelector('.divider');
    if (!mark) return toast('這裡還沒有已完成的');
    mark.style.scrollMarginTop = head + view.querySelector('.filters.stick').offsetHeight + 8 + 'px';
    mark.scrollIntoView({behavior:'smooth', block:'start'});
  });
}
/* 點進大方格：沿用來源頁面的範圍和篩選 */
function group() {
  const base = state.from === 'list' ? filtered() : data.filter(s => s.tab === state.tab && inPref(s)).sort(byNew);
  const mine = base.filter(s => doneDates(s).some(d => keyOf(d) === state.key));
  const sub = groupLabel(state.key).sub;
  $('#listbar')?.remove(); document.body.classList.remove('haslistbar');
  view.innerHTML = (mine.length ? `<div class="selrow">${selButton()}</div>` : '') + (sub ? `<h2>${esc(sub)}</h2>` : '') + (mine.length ? gridHtml(mine) : '<p>這裡沒有資料。</p>');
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
  $('#listbar')?.remove(); document.body.classList.remove('haslistbar');
  view.innerHTML = (mine.length ? `<div class="selrow">${selButton()}</div>` : '') + `<h3 class="tripname">${esc(t.name)}</h3><p>${slash(t.start)}～${slash(t.end)}</p>`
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
const mapsUrl = s => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(words(s.tab === 'buy' && (s.storeName || s.address) ? [s.storeName, s.address || s.city] : [s.nameLocal || s.name, s.address || s.district || s.city]));
const ASK = {
  food: '地址 營業時間 公休日 電話 點餐建議 必吃',
  shop: '地址 營業時間 公休日 電話 必買推薦',
  sight: '地址 營業時間 公休日 門票 交通 參觀建議 值得留意 注意事項',
  hotel: '地址 電話 價位範圍 住宿評價 周遭知名店家景點',
  buy: '商品介紹 評價 價格 注意事項',
};
const SEARCH_AI = 'https://www.google.com/search?udm=50&q=';   // udm=50＝Google 的 AI 模式
const searchUrl = s => {
  const place = s.district || s.city, name = s.nameLocal || s.name;
  let head = [name, CHANNELS.includes(place) ? '' : place];
  if (s.tab === 'buy') {   // 有指定超商超市或店家才放店名
    const city = cityName(s.city || ''), shop = CHAINS[city] && s.chain && s.chain !== '其他' ? s.chain : s.storeName || '';
    head = [shop && s.country && s.country !== '台灣' ? s.country : '', shop, name];
  }
  return SEARCH_AI + encodeURIComponent(words([...head, ASK[s.tab] || ASK.food, '網路討論與真實評價', avoidAsk(s.tab)]));
};
/* Android：用 Chrome 開，分頁留在那邊，可以來回切換 */
const chromeIntent = url => 'intent://' + url.replace(/^https:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(url) + ';end';
addEventListener('click', e => {
  const a = e.target.closest?.('a[href]');
  if (!a || !a.href.startsWith(SEARCH_AI) || !/Android/i.test(navigator.userAgent)) return;
  e.preventDefault(); keepEditing(); keepDrafts();
  location.href = chromeIntent(a.href);
});
/* 文字裡的網址變成可以點的連結 */
const URL_RE = /((?:https?:\/\/|www\.)[A-Za-z0-9\-._~:\/?#\[\]@!$&'()*+,;=%]+)/g;
const hrefOf = u => /^www\./i.test(u) ? 'https://' + u : u;
const linkHtml = u => `<a href="${esc(hrefOf(u))}" target="_blank" rel="noopener">${esc(u)}</a>`;
const linkify = text => String(text ?? '').split(URL_RE).map((part, i) => i % 2 ? linkHtml(part) : esc(part)).join('');
/* 輸入框裡的字點不到，所以在欄位下方列出連結 */
function fieldLinks() {
  view.querySelectorAll('textarea, input:not([type]), input[type=text]').forEach(el => {
    if (el.matches('#url, #to, [data-stext]')) return;
    const urls = [...new Set(el.value.match(URL_RE) || [])];
    let box = el.nextElementSibling?.classList.contains('urls') ? el.nextElementSibling : null;
    if ((box?.dataset.u || '') === urls.join(' ')) return;
    if (!urls.length) return box.remove();
    if (!box) { box = document.createElement('div'); box.className = 'urls'; el.after(box); }
    box.dataset.u = urls.join(' ');
    box.innerHTML = urls.map(linkHtml).join('');
  });
}
new MutationObserver(fieldLinks).observe(view, {childList:true, subtree:true});
view.addEventListener('input', fieldLinks);

const ALT_LABEL = {address:'地址', hours:'營業時間', restHours:'休息時間', phone:'電話', ticket:'門票價格'};
/* 補充資料跟原本不一樣時：上下兩條讓使用者勾 */
const altHtml = (k, rows) => `<div class="alt" data-alt="${k}"><span>${ALT_LABEL[k]}（勾要保留的）</span>${rows.map(r => `<div class="altrow"><input type="checkbox" data-on ${r.on ? 'checked' : ''}><input data-v value="${esc(r.v)}"></div>`).join('')}</div>`;
const chainOptions = (kind, country, value) => options(chainList(kind, country), value || '其他');

const rowsFor = (text, min = 3) => Math.min(14, Math.max(min, String(text || '').split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 22)), 0)));
/* 表單：確認頁和編輯頁共用 */
const FIND = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10" cy="13" r="6.5"/><path d="M15 18l5 4"/></g><path fill="currentColor" d="M18 1c.6 3.2 1.8 4.4 5 5-3.2.6-4.4 1.8-5 5-.6-3.2-1.8-4.4-5-5 3.2-.6 4.4-1.8 5-5z"/></svg>';
const findBtn = attrs => `<a class="btn find" target="_blank" rel="noopener" aria-label="上網查" ${attrs}>${FIND}</a>`;
function formHtml(s, opt = {}) {
  const T = TABS[s.tab];
  const inp = (k, label) => s.alt?.[k] ? altHtml(k, s.alt[k]) : `<label>${label}<input name="${k}" value="${esc(s[k])}"></label>`;
  const kind = CHAINS[cityName(s.city)] ? cityName(s.city) : '';
  const store = ['food','shop','buy'].includes(s.tab);
  const buy = s.tab === 'buy', specific = buy && (s.specific ?? !!(s.storeName || s.address));
  const spot = (k, label) => !buy || s[k] || s.alt?.[k] ? inp(k, label) : '';
  const searchBtn = findBtn('data-act="search"');
  const withPin = html => `<div class="afield" data-af>${html}${PINBTN}</div>`;
  return `<div class="form" data-ftab="${s.tab}">
  ${buy ? '' : blackFields(s)}
  ${s.kai && !opt.inDraft ? kaiFormHtml(s) : ''}${opt.inDraft || s.kai ? '' : `<label>分頁<select name="tab">${tabOptions(s.tab)}</select></label>`}
  ${inp('name', T.name)}<label data-orig ${twPlain(s) ? 'hidden' : ''}>原名<input name="nameLocal" value="${esc(s.nameLocal)}"></label>${buy ? inp('price','價格') : ''}${inp('country','國家')}${inp('city','縣市／都道府縣')}
  ${buy ? `<label>快速選通路<select data-specsel><option value="">選通路…</option>${options([...CHANNELS, '特定店家'], specific ? '特定店家' : s.city)}</select></label>
  <div data-specbox ${specific ? '' : 'hidden'}>${inp('storeName','店名')}${withPin(inp('address','地址'))}</div>` : ''}
  ${store ? `<label>超商／超市<select data-kind><option value="">不是</option>${options(Object.keys(CHAINS), kind)}</select></label>
  <label data-chainrow ${kind ? '' : 'hidden'}>通路<select name="chain">${chainOptions(kind, s.country, s.chain)}</select></label>` : ''}
  ${spot('district','區／鄉鎮市')}${spot('area','商圈')}
  ${buy ? `<div class="row">${searchBtn}</div>` : `${hasBranches(s.tab) ? locsHtml(s, {name:s.addrName, address:s.address}, cleanBranches(s.branches)) : withPin(inp('address','地址'))}<div class="row">${searchBtn}</div>`}
  ${spot('hours','營業時間')}${spot('restHours','休息時間')}${s.tab === 'sight' ? inp('ticket','門票價格') : ''}${s.tab === 'sight' ? transitHtml(s) : spot('phone','電話')}
  ${pickerHtml(s.tab, s.categories || [], 'name="cat"')}
  <label>${T.items}（一行一個；原文放在｜後面）<textarea name="items" rows="${rowsFor((s.items || []).map(i => i.name).join('\n'), 4)}">${esc((s.items || []).map(i => i.ja ? `${i.name}｜${i.ja}` : i.name).join('\n'))}</textarea></label>
  ${monthsHtml(s)}
  <label class="chk"><input type="checkbox" name="limited" ${s.limited ? 'checked' : ''}>限時活動</label>
  <div class="dates" ${s.limited ? '' : 'hidden'}>
    <label class="chk"><input type="checkbox" name="startNow" ${s.startDate === 'now' ? 'checked' : ''}>即日起</label>
    <label ${s.startDate === 'now' ? 'hidden' : ''} data-start>活動開始日<input type="date" name="startDate" value="${esc(s.startDate === 'now' ? '' : s.startDate)}"></label>
    <label>活動結束日<input type="date" name="endDate" value="${esc(s.endDate)}"></label></div>
  <label>備註（一行一點）<textarea name="note" rows="${rowsFor(s.note)}">${esc(s.note)}</textarea></label></div>`;
}
const hasBranches = tab => tab === 'food' || tab === 'shop';
const addrKey = a => String(a || '').replace(/臺/g, '台').replace(/[\s,，、-]/g, '');
const sameAddr = (a, b) => { const x = addrKey(a), y = addrKey(b); return !!x && !!y && (x.includes(y) || y.includes(x)); };
const cleanBranches = list => [].concat(list || []).map(b => ({name:String(b?.name || '').trim(), address:String(b?.address || '').trim()})).filter(b => b.name || b.address);
const addBranches = (have, more, main) => cleanBranches(more).reduce((out, b) => (b.address && (sameAddr(b.address, main) || out.some(o => sameAddr(o.address, b.address)))) || out.some(o => o.name === b.name && o.address === b.address) ? out : [...out, b], cleanBranches(have));
const branchLine = b => b.name ? `${b.name}｜${b.address}` : b.address;
const parseBranch = line => { const i = line.search(/[｜|]/); return i < 0 ? {name:'', address:line.trim()} : {name:line.slice(0, i).trim(), address:line.slice(i + 1).trim()}; };
const HEART_D = 'M24 41C12 33.5 6 26.5 6 18.5C6 12.5 10.5 8 16 8c3.6 0 6.3 1.8 8 4.6C25.7 9.8 28.4 8 32 8c5.500 0 10 4.500 10 10.500C42 26.500 36 33.500 24 41z';
const heartSvg = (fill, stroke, extra = '') => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${HEART_D}" fill="${fill}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>${extra}</svg>`;
/* 第 i 個（0 起算）地址前面的愛心；前 n 個是有打愛心的 */
const heartBtn = (i, n) => i < n
  ? `<button type="button" class="heart" data-heart="${i}" aria-label="愛心第 ${i + 1}">${heartSvg('#e5383b', '#e5383b', `<text x="24" y="29" text-anchor="middle" font-size="20" font-weight="700" fill="#fff">${i + 1}</text>`)}</button>`
  : `<button type="button" class="heart" data-heart="${i}" aria-label="打愛心">${heartSvg('#f6c9ca', '#f6c9ca')}</button>`;
const unheartBtn = (i, n) => i < n ? `<button type="button" class="heart" data-unheart="${i}" aria-label="取消愛心">${heartSvg('none', '#e5383b', '<path d="M7 7L41 43" stroke="#e5383b" stroke-width="3.5" stroke-linecap="round"/>')}</button>` : '';
const delBtnAt = i => `<button type="button" class="tx l-x" data-delbranch="${i}" aria-label="刪除這間分店">×</button>`;
/* 一間分店的兩列：愛心｜分店名｜取消愛心，下一列：地址｜地圖｜× */
const branchRow = (b, i, n, hearts = true) => `<div class="loc brow" data-af>${hearts ? `<span class="l-h">${heartBtn(i, n)}</span>` : ''}<input class="l-n" name="bname" value="${esc(b.name)}" placeholder="分店名（可不填）" aria-label="分店名"><span class="l-u">${hearts ? unheartBtn(i, n) : ''}</span><input class="l-a" name="baddr" value="${esc(b.address)}" placeholder="分店地址" aria-label="分店地址">${PINBTN}${delBtnAt(i)}</div>`;
function locsHtml(s, main, rows) {
  const alt = s.alt?.address, many = rows.length > 0, n = +s.hearts || 0;
  const addName = `<input class="l-n" name="addrName" value="${esc(main.name)}" placeholder="分店名（可不填）" aria-label="分店名">`;
  const addr = `<label class="l-a">地址<input name="address" value="${esc(main.address)}"></label>`;
  const keep = `<input type="hidden" name="hearts" value="${n}"><input type="hidden" name="also" value="${esc(JSON.stringify(s.also || []))}">`;
  const top = alt
    ? `${many ? `<label>分店名<input name="addrName" value="${esc(main.name)}" placeholder="可不填"></label>` : `<input type="hidden" name="addrName" value="${esc(main.name)}">`}<div class="afield" data-af>${altHtml('address', alt)}${PINBTN}</div>`
    : many
      ? `<div class="locl">地址</div><div class="loc" data-af><span class="l-h">${heartBtn(0, n)}</span>${addName}<span class="l-u">${unheartBtn(0, n)}</span><input class="l-a" name="address" value="${esc(main.address)}" placeholder="地址" aria-label="地址">${PINBTN}${delBtnAt(0)}</div>`
      : `<input type="hidden" name="addrName" value="${esc(main.name)}"><div class="afield" data-af>${addr}${PINBTN}</div>`;
  return `<div class="locs" data-branches data-locs>${keep}${top}${many ? '<div class="locl">分店</div>' : ''}${rows.map((b, k) => branchRow(b, k + 1, n, !alt)).join('')}<button type="button" class="btn" data-addbranch>＋ 新增分店</button>${s.also?.length ? `<p class="alsoin">也顯示在：${s.also.map(esc).join('、')}</p>` : ''}</div>`;
}
/* 目前畫面上的地址清單：第 0 個是地址欄，後面是分店 */
function readLocs(box) {
  const val = (el, sel) => el.querySelector(sel)?.value || '';
  return {
    list: [{name:val(box, '[name=addrName]'), address:val(box, '[name=address]')}, ...[...box.querySelectorAll('.brow')].map(r => ({name:val(r, '[name=bname]'), address:val(r, '[name=baddr]')}))],
    n: +val(box, '[name=hearts]') || 0, also: JSON.parse(val(box, '[name=also]') || '[]')
  };
}
function drawLocs(box, list, n, also) {
  box.outerHTML = locsHtml({hearts:n, also}, list[0], list.slice(1));
}
function tapLoc(btn) {
  const box = btn.closest('[data-locs]'), form = box.closest('.form');
  if (box.querySelector('[data-alt]')) {   // 地址有兩條可選時，只做增刪分店
    if (btn.matches('[data-addbranch]')) btn.insertAdjacentHTML('beforebegin', branchRow({name:'', address:''}, box.querySelectorAll('.brow').length + 1, 0, false));
    else if (btn.matches('[data-delbranch]')) btn.closest('.brow')?.remove();
    return;
  }
  let {list, n, also} = readLocs(box), picked = null;
  n = Math.min(n, list.length);
  if (btn.matches('[data-addbranch]')) {
    list.push({name:'', address:''});
  } else if (btn.matches('[data-delbranch]')) {
    const i = +btn.dataset.delbranch;
    list.splice(i, 1);
    if (i < n) n--;
  } else if (btn.matches('[data-unheart]')) {
    const i = +btn.dataset.unheart, [x] = list.splice(i, 1);
    list.splice(--n, 0, x);   // 後面有愛心的往前移，取消的排到愛心後面
  } else {
    const i = +btn.dataset.heart, x = list[i];
    if (!x.name.trim() && !x.address.trim()) return toast('先填分店名或地址，再打愛心');
    if (i < n) { if (!i) return; list.splice(i, 1); list.unshift(x); }   // 已有愛心：升為 1
    else { list.splice(i, 1); list.splice(n++, 0, x); picked = x; }
  }
  if (!list.length) list = [{name:'', address:''}];
  const country = form.querySelector('[name=country]')?.value;
  also = also.filter(c => list.slice(0, n).some(x => addrCity(x.address, country) === c));   // 愛心拿掉就不再跨縣市
  drawLocs(box, list, n, also);
  const now = form.querySelector('[data-locs]');
  if (btn.matches('[data-addbranch]')) [...now.querySelectorAll('.brow [name=bname]')].pop()?.focus();
  if (picked) askAlso(form, picked, also);
}
/* 打愛心的店在別的縣市：問要不要也顯示在那邊（同一筆，不是複製） */
async function askAlso(form, loc, also) {
  const val = k => form.querySelector(`[name=${k}]`)?.value || '';
  const here = cityOf({country:val('country'), city:cityName(val('city')), district:val('district'), address:''});
  const there = addrCity(loc.address, val('country'));
  if (!there || !here || here === '待確認' || CHANNELS.includes(here) || there === here || also.includes(there)) return;
  if (!await ask(`要不要也顯示在「${there}」？`, '要', '不用')) return;
  const box = form.querySelector('[data-locs]');
  if (!box) return;
  const now = readLocs(box);
  drawLocs(box, now.list, now.n, [...now.also, there]);
}
addEventListener('click', e => {
  const b = e.target.closest?.('[data-addbranch], [data-delbranch], [data-heart], [data-unheart]');
  if (b?.closest('[data-locs]')) tapLoc(b);
});
/* 地址後面的地圖圖標：點下去時照目前欄位內容開 Google Maps */
function pinUrl(a) {
  const row = a.closest('[data-af]'), input = row.querySelector('input[name=address], input[name=baddr], input[data-gf=address], [data-v]');
  const good = a.closest('[data-g]'), form = a.closest('.form');
  if (good) { const g = k => good.querySelector(`[data-gf=${k}]`).value.trim(); return mapsUrl({tab:'buy', name:g('name'), storeName:g('storeName'), address:g('address'), city:g('city')}); }
  const val = k => form.querySelector(`[name=${k}]`)?.value.trim() || '';
  const s = {tab:form.dataset.ftab, name:val('name'), nameLocal:val('nameLocal'), storeName:val('storeName'), city:val('city'), district:val('district'), address:input?.value.trim() || ''};
  const branch = row.querySelector('[name=bname]');
  if (branch) Object.assign(s, {district:'', address: s.address || words([branch.value, s.city])});
  return mapsUrl(s);
}
for (const type of ['pointerdown', 'click']) addEventListener(type, e => {
  const a = e.target.closest?.('a[data-pin]');
  if (!a) return;
  a.href = pinUrl(a);
  if (type === 'click') keepDrafts();
}, true);
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a7.5 7.5 0 0 0-7.5 7.5C4.500 15 12 22 12 22s7.500-7 7.500-12.500A7.500 7.500 0 0 0 12 2zm0 10.300a2.800 2.800 0 1 1 0-5.600 2.800 2.800 0 0 1 0 5.600z"/></svg>';
const PINBTN = `<a class="pin" data-pin target="_blank" rel="noopener" aria-label="開 Google Maps">${PIN}</a>`;
const pinLink = url => `<a class="pin" target="_blank" rel="noopener" href="${esc(url)}" aria-label="開 Google Maps">${PIN}</a>`;
const addrLine = (html, url) => `<div class="addr"><span>${html}</span>${pinLink(url)}</div>`;
/* 資訊卡的地址：每一個後面放地圖圖標 */
function addrBlock(s) {
  if (s.tab === 'buy') return [s.storeName && '🏬 ' + linkify(s.storeName), s.address && '📍 ' + linkify(s.address)].filter(Boolean).length
    ? addrLine([s.storeName && '🏬 ' + linkify(s.storeName), s.address && '📍 ' + linkify(s.address)].filter(Boolean).join('<br>'), mapsUrl(s))
    : addrLine('在地圖上找', mapsUrl(s));
  const more = hasBranches(s.tab) ? cleanBranches(s.branches) : [];
  const loved = more.length ? Math.min(+s.hearts || 0, more.length + 1) : 0;   // 只有一間店就不放愛心
  const mark = i => i >= loved ? '📍' : `<span class="ih" aria-label="最愛${loved > 1 ? ' ' + (i + 1) : ''}">${heartSvg('#e5383b', '#e5383b', loved > 1 ? `<text x="24" y="29" text-anchor="middle" font-size="20" font-weight="700" fill="#fff">${i + 1}</text>` : '')}</span>`;
  const line = (name, address, i) => `${mark(i)} ${name && more.length ? `<b>${esc(name)}</b> ` : ''}${linkify(address || '尚無地址')}`;
  return addrLine(line(hasBranches(s.tab) ? s.addrName : '', s.address, 0), mapsUrl(s))
    + more.map((b, n) => addrLine(line(b.name, b.address, n + 1), mapsUrl({...s, district:'', address:b.address || words([b.name, s.city])}))).join('');
}
const transitRow = (v, n) => `<div class="trow"><i>${n + 1}</i><input name="transit" value="${esc(v)}" aria-label="交通方式 ${n + 1}"></div>`;
const transitHtml = s => `<div class="transit" data-transit><span>交通</span>${(s.transit?.length ? s.transit : ['']).map(transitRow).join('')}<button type="button" class="btn" data-addtransit>＋ 再一個方式</button></div>`;
addEventListener('click', e => {
  const b = e.target.closest?.('[data-addtransit]');
  if (!b) return;
  b.insertAdjacentHTML('beforebegin', transitRow('', b.parentElement.querySelectorAll('.trow').length));
  b.previousElementSibling.querySelector('input').focus();
});
/* 超商／超市下拉選單，跟縣市欄位連動 */
function bindChain(box, kindSel, cityInput, countryInput, chainSel, row) {
  const sync = () => {
    const kind = CHAINS[cityName(cityInput.value)] ? cityName(cityInput.value) : '';
    kindSel.value = kind; row.hidden = !kind;
    const was = chainSel.value;
    chainSel.innerHTML = chainOptions(kind, countryInput.value.trim(), was);
  };
  kindSel.onchange = () => { cityInput.value = kindSel.value || (CHAINS[cityName(cityInput.value)] ? '待確認' : cityInput.value); sync(); };
  cityInput.addEventListener('change', sync); countryInput.addEventListener('change', sync);
  return sync;
}

const tabOptions = tab => Object.entries(TABS).map(([k, x]) => `<option value="${k}" ${tab === k ? 'selected' : ''}>${x.label}</option>`).join('');
const PHOTO_INPUT = '<label>自選照片<input type="file" name="custom" accept="image/*"></label>';

/* 畫面上沒有的欄位（例如非景點的門票）保留原值 */
function readForm(el, old) {
  const s = {};
  for (const k of ['tab','name','nameLocal','price','storeName','country','city','chain','district','area','address','hours','restHours','ticket','phone','endDate','startDate','note','addrName']) {
    const i = el.querySelector(`[name="${k}"]`);
    if (i) s[k] = i.value.trim();
  }
  if (s.chain !== undefined && !CHAINS[cityName(s.city)]) s.chain = '';
  readBlack(el, s);
  const spec = el.querySelector('[data-specsel]');
  if (spec) s.specific = spec.value === '特定店家';
  el.querySelectorAll('[data-alt]').forEach(box => {
    const k = box.dataset.alt;
    const rows = [...box.querySelectorAll('.altrow')].map(r => ({v: r.querySelector('[data-v]').value.trim(), on: r.querySelector('[data-on]').checked}));
    s.alt = {...old.alt, ...s.alt, [k]: rows};
    s[k] = rows.filter(r => r.on && r.v).map(r => r.v).join(' ／ ');
  });
  s.categories = [...el.querySelectorAll('[name=cat]:checked')].map(i => i.value);
  if (el.querySelector('[name=month]')) s.months = [...el.querySelectorAll('[name=month]:checked')].map(i => +i.value);
  const locs = el.querySelector('[data-locs]');
  if (locs) {
    const {list, n, also} = readLocs(locs);
    s.branches = cleanBranches(list.slice(1));
    const loved = list.slice(0, n).filter(x => x.name.trim() || x.address.trim());
    s.hearts = loved.length;
    s.also = also.filter(c => loved.some(x => addrCity(x.address, s.country) === c));   // 愛心拿掉或分店刪掉就不再跨縣市顯示
  }
  if (el.querySelector('[data-transit]')) s.transit = [...el.querySelectorAll('[name=transit]')].map(i => i.value.trim()).filter(Boolean);
  if (el.querySelector('[data-kaiform]')) readKai(el, old, s);
  s.items = el.querySelector('[name=items]').value.split('\n').map(x => x.trim()).filter(Boolean).map(line => {
    const [name, ...ja] = line.split(/[｜|]/).map(x => x.trim());
    const was = (old.items || []).find(i => i.name === name);
    return {name, ja: ja.join(' '), done: !!was?.done, date: was?.date || ''};
  });
  if (s.specific === false) s.storeName = s.address = '';
  s.limited = el.querySelector('[name=limited]').checked;
  if (el.querySelector('[name=startNow]').checked) s.startDate = 'now';
  if (!s.limited) s.startDate = s.endDate = '';
  return s;
}
/* 用真的連結開新分頁（有些瀏覽器會擋程式開窗）；網址在點下去時照目前輸入更新 */
function liveLink(a, url) { const set = () => a.href = url(); set(); a.onpointerdown = set; a.onclick = () => { set(); keepDrafts(); }; }
/* 快速選通路：選「特定店家」才出現店名和地址，縣市欄改填縣市 */
function bindSpec(box, sel, city, specBox) {
  if (!sel) return;
  sel.onchange = () => {
    const on = sel.value === '特定店家';
    specBox.hidden = !on;
    if (on && CHANNELS.includes(cityName(city.value))) city.value = '';
    else if (!on && sel.value) city.value = sel.value;
    city.placeholder = on ? '填縣市，例：台北市' : '';
    city.dispatchEvent(new Event('change'));
  };
}
function bindForm(el, model) {
  bindBlackFields(el);
  const now = () => ({...model, ...readForm(el, model)});
  el.querySelector('[name=country]')?.addEventListener('input', () => el.querySelector('[data-orig]').hidden = twPlain(now()));
  liveLink(el.querySelector('[data-act=search]'), () => searchUrl(now()));
  el.querySelector('[name=limited]').onchange = e => {
    el.querySelector('.dates').hidden = !e.target.checked;
    if (!e.target.checked) { el.querySelectorAll('.dates input[type=date]').forEach(i => i.value = ''); el.querySelector('[name=startNow]').checked = false; el.querySelector('[data-start]').hidden = false; }
  };
  el.querySelector('[name=startNow]').onchange = e => el.querySelector('[data-start]').hidden = e.target.checked;
  el.querySelector('[data-stayadd]')?.addEventListener('click', () => el.querySelector('[data-stays]').insertAdjacentHTML('beforeend', stayRow({})));
  el.querySelector('[data-stays]')?.addEventListener('change', linkStay);
  el.querySelector('[name=kaiSt]')?.addEventListener('change', e => el.querySelector('[data-reopen]').hidden = !['rest','soon'].includes(e.target.value));
  el.querySelector('[data-stays]')?.addEventListener('click', e => e.target.closest('[data-staydel]')?.parentElement.remove());
  const kindSel = el.querySelector('[data-kind]');
  if (kindSel) bindChain(el, kindSel, el.querySelector('[name=city]'), el.querySelector('[name=country]'), el.querySelector('[name=chain]'), el.querySelector('[data-chainrow]'));
  bindSpec(el, el.querySelector('[data-specsel]'), el.querySelector('[name=city]'), el.querySelector('[data-specbox]'));
  const tabSel = el.querySelector('[name=tab]');
  if (tabSel) tabSel.onchange = () => {
    const from = model.tab;
    Object.assign(model, readForm(el, model), {tab: from});
    // 各分頁的類型不通用；切回原分頁時把原本勾的放回來
    model.byTab = {...model.byTab, [from]: model.categories};
    model.tab = el.querySelector('[name=tab]').value;
    model.categories = model.byTab[model.tab] || [];
    el.querySelector('div.form').outerHTML = formHtml(model);
    bindForm(el, model);
  };
}
async function fileJpeg(f) { return toJpeg(await loadImage(f), 700); }

/* 拖框裁剪：回傳裁好的圖，取消回傳 null */
function cropDialog(src) {
  return new Promise(done => {
    const o = document.createElement('div');
    o.className = 'overlay cropper';
    o.innerHTML = `<p>拖動框框或四個角，選要留下的範圍</p><div class="cropwrap"><img src="${src}" alt="" draggable="false"><div class="cropsel"><i data-h="nw"></i><i data-h="ne"></i><i data-h="sw"></i><i data-h="se"></i></div></div>
      <div class="row"><button type="button" class="btn" data-no>取消</button><button type="button" class="btn main" data-ok>裁剪</button></div>`;
    document.body.append(o);
    const sel = o.querySelector('.cropsel'), wrap = o.querySelector('.cropwrap'), img = o.querySelector('img');
    let r = [.05, .05, .95, .95], drag = null;
    const draw = () => Object.assign(sel.style, {left:r[0]*100+'%', top:r[1]*100+'%', width:(r[2]-r[0])*100+'%', height:(r[3]-r[1])*100+'%'});
    draw();
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    sel.onpointerdown = e => { e.preventDefault(); sel.setPointerCapture(e.pointerId); drag = {h:e.target.dataset.h || '', x:e.clientX, y:e.clientY, r:[...r]}; };
    sel.onpointermove = e => {
      if (!drag) return;
      const b = wrap.getBoundingClientRect(), dx = (e.clientX - drag.x) / b.width, dy = (e.clientY - drag.y) / b.height, [x0,y0,x1,y1] = drag.r, H = drag.h;
      if (!H) { const mx = clamp(dx, -x0, 1 - x1), my = clamp(dy, -y0, 1 - y1); r = [x0+mx, y0+my, x1+mx, y1+my]; }
      else r = [H.includes('w') ? clamp(x0+dx, 0, x1-.1) : x0, H.includes('n') ? clamp(y0+dy, 0, y1-.1) : y0,
                H.includes('e') ? clamp(x1+dx, x0+.1, 1) : x1, H.includes('s') ? clamp(y1+dy, y0+.1, 1) : y1];
      draw();
    };
    sel.onpointerup = sel.onpointercancel = () => drag = null;
    const end = v => { removeEventListener('popstate', leave); o.remove(); done(v); };
    const leave = () => end(null);
    addEventListener('popstate', leave);
    o.querySelector('[data-no]').onclick = () => end(null);
    o.querySelector('[data-ok]').onclick = () => {
      const W = img.naturalWidth, H = img.naturalHeight, c = document.createElement('canvas');
      c.width = Math.max(1, Math.round((r[2]-r[0]) * W)); c.height = Math.max(1, Math.round((r[3]-r[1]) * H));
      c.getContext('2d').drawImage(img, r[0]*W, r[1]*H, (r[2]-r[0])*W, (r[3]-r[1])*H, 0, 0, c.width, c.height);
      end(c.toDataURL('image/jpeg', .9).split(',')[1]);
    };
  });
}

/* ---------- 長按卡片：複製名稱＋Google 搜尋 ---------- */
const origName = s => s.nameLocal && !twPlain(s) ? s.nameLocal : '';
function copyMenu(s) {
  if ($('.copymenu')) return;
  const orig = origName(s), twin = !!orig && norm(orig) === norm(s.name);
  const opts = twin ? [['複製名稱', s.name]] : orig ? [['複製原名', orig], ['複製中文名', s.name], ['兩個都複製', orig + ' ' + s.name]] : [['複製中文名', s.name]];
  const o = document.createElement('div');
  o.className = 'overlay copymenu';
  o.innerHTML = `<div class="sheet"><b>${esc(s.name)}</b>${orig ? `<small>${esc(orig)}</small>` : ''}
    ${opts.map(([label], n) => `<button type="button" class="btn main wide" data-n="${n}">${label}</button>`).join('')}
    <button type="button" class="btn wide" data-no>取消</button></div>`;
  document.body.append(o);
  const born = Date.now(), close = () => { removeEventListener('popstate', close); o.remove(); };
  addEventListener('popstate', close);
  // 剛跳出來時手指放開不算點擊
  o.onclick = e => {
    if (Date.now() - born < 350) return;
    const b = e.target.closest('[data-n]');
    if (b) {
      const text = opts[+b.dataset.n][1];
      navigator.clipboard?.writeText(text).catch(() => {});
      window.open('https://www.google.com/search?q=' + encodeURIComponent(text), '_blank', 'noopener');
      close();
    } else if (e.target === o || e.target.closest('[data-no]')) close();
  };
}
{
  let timer = 0, at = null, fired = false;
  const cardOf = e => e.target.closest?.('.card[data-id]');
  const find = card => data.find(x => x.id === card.dataset.id);
  const stop = () => { clearTimeout(timer); timer = 0; };
  addEventListener('pointerdown', e => {
    stop(); fired = false;
    const card = cardOf(e);
    if (!card || e.button) return;
    at = [e.clientX, e.clientY];
    timer = setTimeout(() => { const s = find(card); if (s && card.isConnected) { fired = true; copyMenu(s); } }, 500);
  }, true);
  addEventListener('pointermove', e => { if (timer && Math.hypot(e.clientX - at[0], e.clientY - at[1]) > 10) stop(); }, true);
  for (const t of ['pointerup', 'pointercancel', 'scroll']) addEventListener(t, stop, true);
  // 長按完放開不要又進資訊頁
  addEventListener('click', e => { if (fired && cardOf(e)) { e.preventDefault(); e.stopPropagation(); } fired = false; }, true);
  addEventListener('contextmenu', e => {
    const card = cardOf(e), s = card && find(card);
    if (!s) return;
    e.preventDefault(); stop(); fired = e.pointerType === 'touch'; copyMenu(s);
  });
}

async function save(s, pics, cover = 0, bump = false, extra = {}) {
  const {byTab, alt, pics: _p, cover: _c, picked, typed, dupChoice, sameAs, photo, skip, manual, cmp, stale, savedId, specific, ...clean} = s;
  if (clean.texts) clean.texts = clean.texts.filter(t => !t.del).map(t => ({id:t.id, name:t.name || '', preview:t.preview || '', done:!!t.done, ...(t.id ? {} : {text:t.text})}));
  delete clean.shots;
  if (clean.city) Object.assign(clean, fixPlace(clean));
  const body = {store: clean, ...extra};
  if (bump) body.bump = true;
  if (pics) {
    const kept = pics.filter(p => !p.del && !p.nokeep), add = kept.filter(p => p.b64), top = kept.includes(pics[cover]) ? pics[cover] : kept[0];
    // 比對畫面帶過來的照片沒有記號：照原本那筆的紀錄
    const known = data.filter(x => x.id === s.id || x.id === extra.drop).flatMap(x => x.shots || []);
    clean.shots = kept.map(p => {
      const m = p.id && known.find(x => x.id === p.id), shot = p.shot ?? !!m;
      return shot ? {id: p.id || '+' + add.indexOf(p), done: p.shot ? !!p.done : !!m.done} : null;
    }).filter(Boolean);
    clean.photos = kept.filter(p => p.id).map(p => p.id);
    clean.photoId = top?.id || '';
    body.add = add.map(p => p.b64);
    body.order = kept.map(p => p.id || '+' + add.indexOf(p));
    body.cover = top?.b64 ? add.indexOf(top) : -1;
  }
  const upload = body.add?.length || clean.texts?.some(t => t.text);
  if (upload) progress('上傳中');
  let saved;
  try { saved = await api('save', body); } finally { if (upload) progress(''); }
  const i = data.findIndex(x => x.id === saved.id);
  if (i >= 0) data[i] = saved; else data.push(saved);
  store.set('data', data);
  return saved;
}

/* ---------- 補充資料 ---------- */
const typeMap = () => Object.fromEntries(Object.keys(TABS).map(k => [k, typesOf(k)]));
const existingList = () => data.map(x => ({id:x.id, tab:x.tab, name:x.name, orig:x.nameLocal || '', city: chainOf(x) || x.city}));
function fromAI(r) {
  const tab = TABS[r.tab] ? r.tab : 'food';
  const s = {...blank(), ...r, tab, limited: r.limited === true,
    categories: (r.categories || []).filter(c => c && (tab === 'food' || typesOf(tab).includes(c))),
    items: (r.items || []).filter(Boolean).map(x => typeof x === 'string' ? {name:x, ja:'', done:false} : {name:String(x.name || x.ja || ''), ja: x.ja && x.ja !== x.name ? String(x.ja) : '', done:false}).filter(x => x.name)};
  s.black = r.bad === true && tab !== 'buy';
  const shun = tab === 'sight' || tab === 'hotel' ? String(r.avoid || '').trim() : '';
  s.avoid = !s.black && !!shun;
  s.why = textLines([s.black ? r.why : '', shun].filter(Boolean).join('\n')).join('\n');
  delete s.bad;
  s.city = cityName(s.city);
  s.addrName = String(s.branchName || s.addrName || '').trim();
  delete s.branchName;
  s.branches = addBranches([], s.branches, s.address);
  // 備註一點一行；推薦菜裡已經有的菜名不在備註重複放
  const dishes = new Set(s.items.map(i => lineKey(dishOf(i.name))));
  s.note = textLines(s.note).filter(l => !dishes.has(lineKey(l))).join('\n');
  s.transit = [].concat(s.transit || []).map(x => String(x || '').trim()).filter(Boolean);
  Object.assign(s, fixPlace(s));
  s.chain = CHAINS[s.city] ? r.chain || '其他' : '';
  if (!s.limited) s.startDate = s.endDate = '';
  if (twPlain(s)) s.nameLocal = '';
  delete s.photoBox; delete s.photoIndex; delete s.id;
  return s;
}
/* ---------- AI 分析 ---------- */
/* 一批圖＋文字丟給 AI；很長的圖分批讀完再合起來 */
async function askAI({shots = [], texts = [], name, tab, fileName = '', existing, label = ''}) {
  const files = [];
  for (const p of shots) files.push(await b64Blob(p.b64));
  const prep = await prepare(files), parts = prep.parts;
  const size = parts.length > BATCH + 2 ? BATCH : Math.max(1, parts.length);
  const total = Math.max(1, Math.ceil(parts.length / size));
  let all = [];
  for (let k = 0; k < total; k++) {
    progress('AI 分析中' + label + (total > 1 ? `（第 ${k + 1}／${total} 段）` : ''));
    const part = parts.slice(k * size, (k + 1) * size);
    const links = texts.map(t => (t.text.match(/https?:\/\/\S+/) || [''])[0]).filter(Boolean);
    let found = [];
    try {
      found = await api('analyze', {images: part.map(p => p.b64), fileName, texts: k ? [] : texts.map(t => t.text), types: typeMap(),
        ...(name ? {supplement: name, supTab: tab} : {existing})});
    } catch (e) { if (total === 1 || !String(e.message).includes('讀不到')) throw e; }
    for (const r of found) {
      const s = {...r, sourceUrl: r.sourceUrl || links[0] || '', _part: k * size + (+r.photoIndex || 0)};
      const old = total > 1 && all.find(x => x.tab === s.tab && (!s.name || norm(x.name) === norm(s.name)));
      if (old) joinFound(old, s); else all.push(s);
    }
  }
  return {found: all, prep};
}
/* 分段讀到的同一家店併起來 */
function joinFound(m, r) {
  for (const k of Object.keys(r)) if (!m[k] || (Array.isArray(m[k]) && !m[k].length)) m[k] = r[k];
  m.items = mergeItems(m.items, (r.items || []).map(x => typeof x === 'string' ? {name:x, ja:''} : x));
  m.note = mergeNote(m.note, r.note);
  m.why = mergeNote(m.why, r.why);
  for (const k of ['categories','transit','branches']) m[k] = [...(m[k] || []), ...(r[k] || []).filter(x => !(m[k] || []).some(o => JSON.stringify(o) === JSON.stringify(x)))];
}
/* 只拿還沒分析的圖和文字；存過但沒分析的，先抓回內容 */
async function pendingOf(h) {
  takeTyped(h);
  const shots = h.pics.filter(p => p.shot && !p.done && !p.del), texts = h.texts.filter(t => !t.done && !t.del);
  const lost = shots.filter(p => !p.b64);
  if (lost.length) {
    const res = await api('photos', {ids: lost.map(p => p.id)});
    for (const p of lost) if (!res[p.id]) throw new Error('有一張圖抓不回來');
    for (const p of lost) p.full = res[p.id];
  }
  const away = texts.filter(t => !t.text);
  if (away.length) {
    const res = await api('texts', {ids: away.map(t => t.id)});
    for (const t of away) { if (!res[t.id]) throw new Error('有一段文字抓不回來'); t.text = res[t.id]; }
  }
  return {shots, texts};
}
/* 補充到目前這一筆：回傳 [{s, first}]；失敗回傳 null（圖和文字都留著） */
async function readMore(h, name, tab, onFail) {
  let todo;
  progress('AI 分析中');
  try {
    todo = await pendingOf(h);
    const {shots, texts} = todo;
    if (!shots.length && !texts.length) { progress(''); toast('沒有新的資料可以分析'); return null; }
    const {found} = await askAI({shots: shots.map(p => ({b64: p.b64 || p.full})), texts, name, tab});
    if (!found.length) throw new Error('AI 沒有讀到相關資料');
    [...shots, ...texts].forEach(x => { x.done = true; delete x.full; });
    // 不是商品的話，拆成幾筆都屬於同一個地方，全部併進去
    return found.map((r, n) => ({s: fromAI(tab && tab !== 'buy' ? {...r, tab} : r), first: n === 0}));
  } catch (e) {
    const msg = String(e.message || e);
    const why = msg.includes('AI 忙線中') ? 'AI 忙線中' : '有資料讀不到：\n' + msg;
    progress('');
    if (onFail && todo?.shots.length) { if (await ask(why + '\n\n要改成直接放進照片嗎？', '直接放照片', '先不要')) await onFail(todo.shots); }
    else alert(why + (msg.includes('AI 忙線中') ? '，請稍後再試' : '\n\n圖和文字都還在，可以直接重試。'));
    return null;
  } finally { progress(''); }
}
/* 整理整張：只動推薦菜和備註這類長文字 */
async function tidyText(tab, items, note) {
  if (!items.length && !String(note || '').trim()) { toast('沒有可以整理的內容'); return null; }
  progress('整理中');
  try {
    const res = await api('tidy', {tab, items: items.map(i => i.ja ? `${i.name}｜${i.ja}` : i.name), note: note || ''});
    const was = items;
    return {
      items: (res.items || []).map(line => {
        const [name, ...ja] = String(line).split(/[｜|]/).map(x => x.trim()), old = was.find(i => lineKey(dishOf(i.name)) === lineKey(dishOf(unbullet(name))));
        return {name: unbullet(name), ja: ja.join(' '), done: !!old?.done, date: old?.date || ''};
      }).filter(i => i.name),
      note: textLines(res.note).join('\n')
    };
  } finally { progress(''); }
}
const addPics = (holder, list) => { for (const p of list || []) if (!holder.pics.some(q => q.b64 === p.b64)) holder.pics.push({...p, added:true}); };
/* 把補充資料併進目前內容：空的直接填，清單接在後面，地址／時間不同就兩條讓使用者勾 */
function mergeInfo(m, r) {
  for (const k of ['nameLocal','area','district','country','sourceUrl','price','storeName']) if (!m[k] && r[k]) m[k] = r[k];
  const good = 'specific' in m;   // 商品框：地址沒有兩條可選，空的才填
  if (good && !m.address && r.address) m.address = r.address;
  if (good && (m.storeName || m.address)) m.specific = true;
  if ((!m.city || m.city === '待確認') && r.city && r.city !== '待確認') { m.city = r.city; m.chain = r.chain; }
  // 地址不一樣的一律當成另一間分店（沒寫分店名也一樣）
  const other = hasBranches(m.tab) && r.address && m.address && !sameAddr(m.address, r.address);
  if (hasBranches(m.tab)) {
    if (!m.addrName && r.addrName && !other) m.addrName = r.addrName;
    m.branches = addBranches(m.branches, [...(other ? [{name:r.addrName, address:r.address}] : []), ...(r.branches || [])], m.address || r.address);
  }
  for (const k of good ? [] : Object.keys(ALT_LABEL)) {
    const v = String(r[k] || '').trim(), rows = m.alt?.[k];
    if (!v || (k === 'address' && other)) continue;
    if (rows) { if (!rows.some(x => x.v === v)) rows.push({v, on:false}); }
    else if (!m[k]) m[k] = v;
    else if (m[k] !== v) m.alt = {...m.alt, [k]: [{v:m[k], on:true}, {v, on:false}]};
  }
  m.categories = [...new Set([...(m.categories || []), ...(r.categories || [])])];
  m.items = mergeItems(m.items, r.items);
  if (r.transit?.length) m.transit = [...new Set([...(m.transit || []), ...r.transit])];
  const note = channelNote(r.note) ? '' : String(r.note || '').trim();
  if (note) m.note = mergeNote(m.note, note);
  if (!m.limited && r.limited) Object.assign(m, {limited:true, startDate:r.startDate, endDate:r.endDate});
}
/* 界的飯店刪除＝只從都道府縣移除 */
function dropLocal(ids) {
  data = data.filter(x => !ids.includes(x.id) || x.kai).map(x => ids.includes(x.id) ? {...x, kai:{...x.kai, saved:false}} : x);
  store.set('data', data);
}
async function remove(id) { await api('remove', {id}); dropLocal([id]); }
async function busy(btn, fn) { btn.disabled = true; const t = btn.textContent; btn.textContent = '處理中…'; try { await fn(); } catch (e) { fail(e); } finally { btn.disabled = false; btn.textContent = t; } }

/* 編輯頁算新的一層：按返回回到資訊卡 */
function pushEdit() {
  stack.push(structuredClone(state));
  Object.assign(state, {edit:true, added:false, seq:null});
  history.pushState({d: stack.length}, '');
}
function openEdit() { pushEdit(); detail(); scrollTo(0, 0); }
/* 存完回到資訊卡 */
async function closeEdit() {
  if (history.state?.d) await new Promise(ok => { addEventListener('popstate', ok, {once:true}); history.back(); });
  else back();
}
function detail() {
  const s = data.find(x => x.id === state.id);
  if (!s) return back();
  const T = TABS[s.tab];
  const checkable = !!T.check;
  const items = !s.items.length ? '' : `<h2>${T.items}${checkable ? `（打勾＝${T.check}）` : ''}</h2>` + s.items.map((i, n) => {
    if (IHEAD.test(i.name)) return `<p class="ihead">${esc(i.name.trim())}</p>`;
    const text = itemText(i);
    if (!checkable) return `<p class="line">・${text}</p>`;
    return `<div class="itemrow"><label class="chk"><input type="checkbox" data-item="${n}" ${i.done ? 'checked' : ''}><span>${text}</span></label>${i.done ? `<input type="date" data-idate="${n}" value="${esc(i.date)}">` : ''}</div>`;
  }).join('');
  const kept = editing?.id === s.id ? editing : null;
  if (kept?.model && !state.edit) pushEdit();   // 剛才編到一半：直接回編輯頁
  const model = kept?.model ? structuredClone(kept.model) : {...structuredClone(s), pics: picsFrom(s), texts: textsFrom(s), cover: Math.max(0, picsOf(s).indexOf(s.photoId))};
  const partners = s.pairId ? data.filter(x => x.pairId === s.pairId) : [];
  const saveTabs = Object.keys(TABS).filter(t => partners.some(p => p.tab === t));
  view.innerHTML = `${state.added ? doneBar() : ''}<div class="box" id="info" ${state.edit ? 'hidden' : ''}>${s.kai ? kaiHeadHtml(s) : ''}<div class="hero">${s.photoId ? pic(s) : ''}${s.visited && s.photoId ? '<span class="stamp">済</span>' : ''}</div>
    ${picsOf(s).length > 1 ? `<div class="gallery">${picsOf(s).map(id => `<img alt="照片" data-photo="${esc(id)}">`).join('')}</div>` : ''}
    ${s.black || s.avoid ? blackBanner(s) : ''}<h3>${esc(s.name)}${s.visited ? ` <span class="badge">${T.doneText}${s.visitedDate ? ' ' + slash(s.visitedDate) : ''}</span>` : ''}${expired(s) ? ' <span class="tag">已結束</span>' : ''}</h3>
    ${s.nameLocal && !twPlain(s) ? `<p>${linkify(s.nameLocal)}</p>` : ''}${s.tab === 'buy' && s.price ? `<p>💰 ${linkify(s.price)}</p>` : ''}${s.limited ? `<p>⏳ ${esc(limitText(s))}</p>` : ''}
    ${s.kai ? kaiLinksHtml(s) : ''}
    ${addrBlock(s)}
    <p>${s.tab === 'buy' ? (s.hours ? '🕒 ' + linkify(s.hours) : '') : `🕒 ${linkify(s.hours || '尚無營業時間')}`}${s.restHours ? `<br>💤 休息：${linkify(s.restHours)}` : ''}${s.tab === 'sight' && s.ticket ? `<br>🎫 ${esc(s.ticket)}` : ''}${s.phone && s.tab !== 'sight' ? `<br>📞 <a href="tel:${esc(s.phone)}">${esc(s.phone)}</a>` : ''}</p>
    ${monthsOf(s).length ? `<p>🗓 適合月份：${monthText(s)}</p>` : ''}
    ${s.tab === 'sight' && s.transit?.length ? `<p class="tlabel">🚌 交通</p><ol class="tlist">${s.transit.map((t, n) => `<li><i>${n + 1}</i><span>${linkify(t)}</span></li>`).join('')}</ol>` : ''}
    ${noteHtml(s.note)}
    ${saveTabs.length > 1 ? `<p class="twotabs">已儲存於${saveTabs.map(t => TABS[t].label).join('與')}分類</p>` : ''}
    ${s.kai ? kaiInfoHtml(s) : `<div class="itemrow"><label class="chk"><input type="checkbox" id="visited" ${s.visited ? 'checked' : ''}>${CARD_CHECK[s.tab]}</label>${s.visited ? `<input type="date" id="vdate" value="${esc(s.visitedDate)}">` : ''}${favRow(s)}</div>`}${s.kai ? `<div class="itemrow">${favRow(s)}</div>` : ''}
    ${items}
    <div class="row">${findBtn(`href="${esc(searchUrl(s))}"`)}
    ${s.tab === 'buy' || s.kai ? '' : `<button type="button" class="btn" id="blackBtn">${s.black ? '移出黑名單' : s.avoid ? '移出避開清單' : '🚫 列入黑名單'}</button>`}
    ${/^https?:\/\//i.test(s.sourceUrl) && !(s.kai && s.sourceUrl.startsWith(KAI_SITE)) ? `<a class="btn" target="_blank" rel="noopener" href="${esc(s.sourceUrl)}">原文</a>` : ''}</div></div>
    <details ${state.edit ? 'open' : ''}><summary class="editrow" ${state.edit ? 'hidden' : ''}><span class="btn">編輯</span>${justMerged.has(s.id) ? '<span class="mergednote">已合併完畢，此為最新版本</span>' : ''}</summary><div id="edit" class="box">${matHtml(model)}${formHtml(kept ? model : s)}<div class="row saverow"><button class="btn main" id="saveBtn">確認儲存</button></div></div>
    ${partners.length > 1 ? `<div class="box"><b>這些分類都有存（取消勾選＝刪掉那一筆）</b>${partners.map(p => `<label class="chk"><input type="checkbox" checked data-keep="${esc(p.id)}">${TABS[p.tab].label}分類：${esc(p.name)}</label>`).join('')}</div>` : ''}
    ${s.kai && !s.kai.saved ? '' : `<div class="box" style="margin-top:14px"><label class="chk"><input type="checkbox" id="delChk">${s.kai ? `從地區清單移除（${BRAND[brandOf(s)].name}專區仍保留）` : '刪除這筆'}</label><div class="row"><button class="btn" id="delBtn" disabled>確認${s.kai ? '移除' : '刪除'}</button></div></div>`}</details>`;
  bindDoneBar();
  kaiBindHead(view); loadArt().catch(() => {});
  const el = $('#edit');
  bindForm(el, model);
  view.querySelectorAll('.gallery img').forEach(i => i.onclick = () => { const hero = view.querySelector('.hero .pic'); if (hero && i.src) hero.src = i.src; });
  const refill = () => {
    el.querySelector('div.form').outerHTML = formHtml(model);
    bindForm(el, model);
    el.querySelector('.mat').outerHTML = matHtml(model);
    bindMat(el, model, {}, hooks);
    loadPhotos().catch(fail);
  };
  const remember = () => { const {pics, texts, ...rest} = model; return structuredClone({rest, pics, texts}); };
  const supplement = async onFail => {
    Object.assign(model, readForm(el, model));
    const before = remember();
    const found = await readMore(model, s.name, model.tab, onFail);
    if (!found) { refill(); return false; }
    const hit = found.filter(x => x.s.tab === model.tab), use = hit.length ? hit : found.filter(x => x.first);
    // 買的東西一張截圖常有好幾樣，只併同名的那一樣
    const same = use.filter(x => norm(x.s.name) === norm(model.name));
    for (const x of (model.tab === 'buy' && same.length ? same : use)) mergeInfo(model, x.s);
    await askAvoid(model, use);
    undoStore.set(model, before);
    refill(); toast('已併入，確認後按「確認儲存」', 5000);
    return true;
  };
  const hooks = {
    analyze: () => supplement(),
    tidy: async () => {
      Object.assign(model, readForm(el, model));
      const before = remember(), made = await tidyText(model.tab, model.items, model.note);
      if (!made) return;
      Object.assign(model, made);
      undoStore.set(model, before);
      refill(); toast('整理好了，確認後按「確認儲存」', 5000);
    },
    undo: async () => {
      const b = undoStore.get(model);
      if (!b) return;
      for (const k of Object.keys(model)) if (!['pics','texts'].includes(k)) delete model[k];
      Object.assign(model, b.rest, {pics: b.pics, texts: b.texts});
      undoStore.delete(model);
      refill(); toast('已回到上一次 AI 之前');
    }
  };
  bindMat(el, model, {}, hooks);
  // 記住正在編輯的內容，分享別的圖進來時才回得來
  const box = view.querySelector('details');
  view.querySelector('summary.editrow').onclick = e => { e.preventDefault(); openEdit(); };
  snapshot = () => {
    if (!el.isConnected) return null;
    if (!box.open) return {id:s.id, at:Date.now(), model:null};
    Object.assign(model, readForm(el, model));
    return {id:s.id, at:Date.now(), model};
  };
  box.addEventListener('toggle', keepEditing);
  detailActions = {
    photos: async files => { if (!state.edit) { openEdit(); return detailActions.photos(files); } for (const f of files) model.pics.push({b64: await fileJpeg(f), added:true}); refill(); await loadPhotos(); el.querySelector('.mat').scrollIntoView({block:'start'}); toast('照片加好了，按「確認儲存」才會存', 6000); },
    supplement: async (files, text, onFail) => {
      if (!state.edit) { openEdit(); return detailActions.supplement(files, text, onFail); }
      for (const f of files) model.pics.push(await shotPic(f));
      if (text) model.texts.push(newText(text));
      // 讀不到時可改成只存照片：把圖移到 ①
      return supplement(onFail && (async shots => { shots.forEach(p => p.shot = false); refill(); await onFail(); }));
    }
  };
  const cur = () => data.find(x => x.id === s.id);
  const quick = async (patch, box) => {
    box.disabled = true;
    forgetEditing();
    try { await save({id:s.id, ...patch}); } catch (e) { fail(e); }
    if (state.page === 'detail' && state.id === s.id) detail();
  };
  keepEditing();
  $('#blackBtn')?.addEventListener('click', async e => {
    if (s.black || s.avoid) { if (await ask(`把「${s.name}」移回一般收藏？`, '移回', '取消')) quick({black:false, avoid:false, why:''}, e.target); return; }
    openEdit();
    const on = $('#edit [data-black] [value="1"]');
    on.checked = true; on.dispatchEvent(new Event('change', {bubbles:true}));
    $('#edit [name=why]').scrollIntoView({block:'center'}); toast('寫下原因，按「確認儲存」', 5000);
  });
  $('#visited')?.addEventListener('change', e => quick(e.target.checked ? {visited:true, visitedDate:today()} : {visited:false, visitedDate:''}, e.target));
  $('#fav')?.addEventListener('change', e => quick({fav:e.target.checked}, e.target));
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
    try { await remove(p.id); toast('已刪除'); if (p.id === s.id) { if (state.edit) stack.pop(); back(); } else detail(); } catch (e) { b.disabled = false; b.checked = true; fail(e); }
  });
  $('#saveBtn').onclick = e => busy(e.target, async () => {
    takeTyped(model);
    const now = {...model, ...readForm(el, model)};
    // 勾選狀態以最新資料為準
    now.items = now.items.map(i => { const w = cur().items.find(x => x.name === i.name); return w ? {...i, done:w.done, date:w.date || ''} : i; });
    now.visited = cur().visited; now.visitedDate = cur().visitedDate;
    if (now.kai) finishKai(now, cur(), el);
    const saved = await save(now, model.pics, model.cover);
    forgetEditing();
    if (state.edit) await closeEdit();
    state.tab = saved.tab; detail(); loadPhotos(); toast('已儲存'); scrollTo(0, 0);
    remindDups();
  });
  $('#delChk')?.addEventListener('change', e => $('#delBtn').disabled = !e.target.checked);
  $('#delBtn')?.addEventListener('click', e => busy(e.target, async () => { await remove(s.id); if (state.edit) stack.pop(); back(); toast(s.kai ? '已移除' : '已刪除'); }));
  loadPhotos().catch(fail);
}

/* ---------- 新增 ---------- */
const curTab = () => TABS[state.tab] ? state.tab : 'food';
const blank = () => ({tab:curTab(), country:'台灣', city: curTab() === 'buy' ? '不限分店' : '待確認', categories:[], items:[]});
const failHtml = () => failures.map((f, n) => `<div class="box warnbox">${f.thumb ? `<img class="thumb" src="data:image/jpeg;base64,${f.thumb}" alt="">` : ''}
  <p class="warn">${esc(f.label)} 沒有辨識成功：${esc(f.error)}</p><button class="btn main" data-retry="${n}">重試這一張</button> <button class="btn" data-drop="${n}">不要了</button></div>`).join('');
function bindFailures() {
  view.querySelectorAll('[data-retry]').forEach(b => b.onclick = () => { const [f] = failures.splice(+b.dataset.retry, 1); analyze([f.job], true); });
  view.querySelectorAll('[data-drop]').forEach(b => b.onclick = () => { const [f] = failures.splice(+b.dataset.drop, 1); if (f.job.keys) dropShared(f.job.keys); render(); });
}
function goHome() { leaveDetail(); stack.length = 0; state = {...state, q:'', page:'home', tab:'food', added:false, sel:null, f:noFilter()}; render(); scrollTo(0,0); }
function openAdd() { addFrom = {state: structuredClone(state), stack: structuredClone(stack)}; go({page:'add'}); }
const doneBar = () => `<div class="donebar"><button class="btn" data-done="prev">回上一頁</button><button class="btn main" data-done="more">繼續新增</button><button class="btn" data-done="home">回到首頁</button></div>`;
function bindDoneBar() {
  document.body.classList.toggle('hasbar', !!view.querySelector('.donebar'));
  view.querySelectorAll('[data-done]').forEach(b => b.onclick = () => {
    const act = b.dataset.done, from = addFrom;
    drafts = openDrafts(); failures = [];
    if (act === 'home' || !from) return goHome();
    stack.length = 0; stack.push(...structuredClone(from.stack));
    state = structuredClone(from.state);
    if (act === 'more') return openAdd();
    render(); scrollTo(0,0);
  });
}
/* 新增頁已經放進來、還沒分析的東西 */
let addBox = {pics:[], texts:[], cover:0};
const freshBox = () => addBox = {pics:[], texts:[], cover:0};
function add() {
  view.innerHTML = failHtml() + `<div class="box">${matHtml(addBox, {add:true})}</div><button class="btn" id="manual">手動新增</button>`;
  bindFailures();
  bindMat(view, addBox, {add:true}, {analyze: analyzeBox});
  loadPhotos().catch(fail);
  $('#manual').onclick = () => {
    takeTyped(addBox);
    const d = makeDraft(blank(), addBox.pics.filter(p => !p.del));
    d.texts = addBox.texts; d.cover = addBox.cover;
    drafts = [d, ...openDrafts()]; failures = []; freshBox(); go({page:'drafts'});
  };
}
async function analyzeBox() {
  takeTyped(addBox);
  const shots = addBox.pics.filter(p => p.shot && !p.del), texts = addBox.texts.filter(t => !t.del);
  if (!shots.length && !texts.length) { render(); return toast(addBox.pics.some(p => !p.del) ? '只有 ① 的照片沒東西可分析，按「手動新增」就能存' : '先放 ② 的圖或 ③ 的文字', 5000); }
  const extra = addBox.pics.filter(p => !p.shot && !p.del);
  let jobs;
  if (shots.length > 1 && !await ask(`這 ${shots.length} 張圖是同一篇，還是分開的？`, '同一篇', '分開的')) {
    jobs = shots.map((p, i) => ({shots:[p], texts:[], label:`第 ${i + 1} 張`}));
    if (texts.length) jobs.push({shots:[], texts, label:'文字'});
  } else jobs = [{shots, texts, label: shots.length > 1 ? `同一篇（${shots.length} 張）` : '新資料'}];
  jobs[0].extra = extra;
  drafts = openDrafts(); failures = [];
  await analyze(jobs, false, true);
}

/* 一筆購物／待買的確認卡：d.s 放店家欄位，d.goods 放要買的商品，d.pics 是這張卡的照片 */
const newId = () => crypto.randomUUID?.() || String(Date.now() + Math.random());
const channelNote = n => /^購買店家[：:]\s*(藥妝店?|超商|便利商店|超市|百貨公?司?|不限分店|待確認)?\s*$/.test(n || '');
function makeGood(x = {}) {
  const city = cityName(x.city || '不限分店');
  return {skip:false, manual:!!x.manual, name:x.name || '', nameLocal:x.nameLocal || '', country:x.country || '台灣', city, chain: CHAINS[city] ? x.chain || '其他' : '', district:x.district || '',
    price:x.price || '', storeName:x.storeName || '', address:x.address || '', specific:!!(x.specific || x.storeName || x.address),
    categories:x.categories || [], items:x.items || [], note: channelNote(x.note) ? '' : x.note || '',
    limited:!!x.limited, startDate:x.startDate || '', endDate:x.endDate || '', sourceUrl:x.sourceUrl || '', sameAs:x.sameAs || '', photo:x.photo || null};
}
function goodsFromShop(s) {
  const base = {country:s.country, city:s.city, chain:s.chain, district:s.district, storeName:s.name || '', address:s.address || '', limited:s.limited, startDate:s.startDate, endDate:s.endDate, sourceUrl:s.sourceUrl};
  const list = s.items.filter(i => !IHEAD.test(i.name));
  return list.length ? list.map(i => makeGood({...base, name:i.name, nameLocal:i.ja})) : [makeGood(base)];
}
const picList = (...b64s) => [...new Set(b64s.filter(Boolean))].map(b64 => ({b64}));
function makeDraft(s, pics = [], goods = null) {
  if (!shopping(s.tab)) return {s, pics, cover:0, keep:true};
  const main = s.tab;
  if (main === 'buy' && !goods) goods = [makeGood(s)];
  if (main === 'buy') s = {...blank(), tab:'shop', name: goods[0]?.storeName || '', address: goods[0]?.address || '', country:s.country, city: CHANNELS.includes(cityName(s.city)) && !CHAINS[cityName(s.city)] ? '待確認' : s.city, chain:s.chain,
    items: goods.map(g => ({name:g.name, ja:g.nameLocal, done:false})).filter(i => i.name), limited:!!s.limited, startDate:s.startDate || '', endDate:s.endDate || '', sourceUrl:s.sourceUrl || ''};
  return {s: {...s, tab:'shop'}, main, want:{shop: main === 'shop', buy: main === 'buy'}, goods, pics, cover:0, keep:true};
}

let analyzing = false;
/* 還沒存的確認卡（完全空白的手動新增不算） */
const worth = d => !!(d.s.name || d.s.address || d.s.note || d.goods?.some(g => g.name) || d.pics.some(p => !p.del));
const openDrafts = () => drafts.filter(d => !d.saved && !d.gone && worth(d));
async function jobsFrom(files, text, label) {
  const texts = text ? [newText(text)] : [];
  if (!files.length) return [{shots:[], texts, label: label || '貼上的內容'}];
  const shots = [];
  for (const f of files) shots.push({...await shotPic(f), from: f.name || ''});
  if (files.length > 1 && await ask(`這 ${files.length} 張圖是同一篇，還是分開的？`, '同一篇', '分開的'))
    return [{shots, texts, label:`同一篇（${files.length} 張）`}];
  return shots.map((p, i) => ({shots:[p], texts: i ? [] : texts, label:`第 ${i + 1} 張${p.from ? `（${p.from}）` : ''}`}));
}
async function analyze(jobs, retry, fromAdd) {
  if (analyzing) return toast('上一批還在分析中');
  analyzing = true;
  const before = drafts.length;
  try {
    for (let i = 0; i < jobs.length; i++) {
      const job = jobs[i];
      const label = jobs.length > 1 ? ` ${i + 1}/${jobs.length}：${job.label}` : '';
      progress('AI 分析中' + label);
      let prep = {parts:[], covers:[]};
      try {
        const made = await askAI({shots: job.shots, texts: job.texts, fileName: job.shots.map(p => p.from).filter(Boolean).join('、'), existing: existingList(), label});
        prep = made.prep;
        const found = made.found;
        if (!found.length) throw new Error('AI 沒有找到店家或商品');
        const full = job.shots.map(p => ({...p, done:true}));   // ② 的圖照原樣留著，裁切圖排在後面
        const extra = (job.extra || []).map(p => ({...p}));
        const list = found.map(r => {
          const part = prep.parts[r._part] || prep.parts[0];
          return {s: fromAI(r), crop: part && r.photoBox ? toJpeg(part.img, 700, r.photoBox, part.region) : null};
        });
        const products = list.filter(x => x.s.tab === 'buy');
        const shops = list.filter(x => x.s.tab === 'shop');
        const split = products.length > 1;   // 多個商品：一個商品一框
        const goodOf = x => makeGood(x.s);
        const pairId = split && shops.length ? newId() : '';
        const first = drafts.length;
        const picsFor = crop => [...full.map(p => ({...p})), ...picList(crop)];
        for (const x of list) {
          if (x.s.tab === 'buy') continue;
          const mine = !split && x === shops[0] && products.length ? products : null;
          const d = makeDraft(x.s, picsFor(mine?.[0].crop || x.crop), mine && mine.map(goodOf));
          if (split && x === shops[0]) Object.assign(d, {solo:'shop', want:{shop:true, buy:false}, main:'shop', goods:[], pairId});
          drafts.push(d);
        }
        if (split) {
          for (const x of products) drafts.push(Object.assign(makeDraft(x.s, picsFor(x.crop), [goodOf(x)]),
            {want:{shop:false, buy:true}, main:'buy', pairId, solo: shops.length ? 'buy' : ''}));
        } else if (!shops.length && products.length) {
          // 只有商品、沒有店家
          drafts.push(makeDraft(products[0].s, picsFor(products[0].crop), [goodOf(products[0])]));
        }
        for (const d of drafts.slice(first)) {
          d.texts = job.texts.map(t => ({...t, done:true}));
          // 很長的截圖當縮圖會是細長條，改用裁出來的照片
          const top = prep.parts[0];
          if (top && top.img.naturalHeight / top.img.naturalWidth > LONG && d.pics.length > full.length) d.cover = full.length;
          else if (d.pics[0]?.nokeep) d.cover = Math.max(0, d.pics.findIndex(p => !p.nokeep));
        }
        if (extra.length && drafts[first]) drafts[first].pics.push(...extra);
        if (fromAdd) job.shots.concat(job.texts, job.extra || []).forEach(x => x.used = true);
        await keepDrafts(false);                 // 先存好草稿
        if (job.keys) await dropShared(job.keys);  // 才把分享進來的原檔清掉
    } catch (e) {
        if (job.keys) await countFail(job.keys);
        failures.push({job, label:job.label, error:e.message || String(e), thumb: job.shots[0]?.b64 || ''});
      }
    }
  } finally { analyzing = false; progress(''); }
  if (fromAdd) {
    if (drafts.length === before) {   // 全部失敗：留在新增頁，選好的東西都還在
      const why = failures.map(f => f.error).filter((x, i, l) => l.indexOf(x) === i).join('\n');
      failures = []; render();
      return alert('沒有分析成功：\n' + why + '\n\n圖和文字都還在，可以直接重試。');
    }
    freshBox();
  }
  if (state.page === 'drafts') { keepForms(); render(); }
  else if (drafts.length) go({page:'drafts'});
  else render();
  if (before && drafts.length > before) view.querySelector(`[data-n="${before}"]`)?.scrollIntoView();
  await tellDups(before);
  for (const d of drafts.slice(before)) if (drafts.includes(d)) await blackNotify(d);
}

/* 這一批裡還沒存的每一筆（店家、景點、飯店或商品） */
const liveEntries = () => drafts.flatMap((d, i) => d.saved || d.gone ? [] : entries(d).filter(x => !x.owner.savedId).map(x => ({...x, d, i})));
/* 兩筆新資料像不像：2＝名稱一樣，1＝很像 */
function likeness(a, b) {
  if ((a.tab === 'buy') !== (b.tab === 'buy')) return 0;
  if (a.tab !== 'buy') {
    const vague = c => !c || c === '待確認' || c === '不限分店';
    if (norm(a.country) !== norm(b.country)) return 0;
    if (!vague(a.city) && !vague(b.city) && cityOf(a) !== cityOf(b)) return 0;
    if (a.district && b.district && a.district !== b.district) return 0;
  }
  const names = s => [s.name, s.nameLocal].filter(Boolean).map(norm).filter(Boolean);
  const grams = s => Array.from({length: s.length - 1}, (_, i) => s.slice(i, i + 2));
  let near = 0;
  for (const m of names(a)) for (const n of names(b)) {
    if (m === n) return 2;
    const short = m.length < n.length ? m : n, long = short === m ? n : m;
    if (short.length >= 3 && long.includes(short)) { near = 1; continue; }
    const x = grams(m), y = grams(n);
    let hit = 0;
    for (const g of x) { const i = y.indexOf(g); if (i >= 0) { hit++; y.splice(i, 1); } }
    if (x.length && 2 * hit / (x.length + grams(n).length) >= .6) near = 1;
  }
  return near;
}
/* 把後面那筆併進前面那筆（都還沒儲存） */
function joinDrafts(a, b) {
  mergeInfo(a.owner, b.owner);
  addPics(a.d, b.d.pics.filter(p => !p.del && p.b64).map(p => p.b64));
  if (b.owner === b.d.s) { if (b.d.want) b.d.want.shop = false; else b.d.gone = true; }
  else b.owner.skip = true;
  if (b.d.want && !b.d.want.shop && (!b.d.want.buy || !b.d.goods.some(g => !g.skip))) b.d.gone = true;
  [a.d.s, ...(a.d.goods || [])].forEach(o => o.stale = true);
}
const whereName = x => `${TABS[x.tab].label}「${x.name}」`;
async function tellDups(from) {
  if (state.page !== 'drafts') return;
  // 同一批之間
  const asked = new Set();
  for (;;) {
    keepForms();
    const list = liveEntries();
    let pair = null;
    for (let j = 0; j < list.length && !pair; j++) for (let i = 0; i < j && !pair; i++) {
      const a = list[i], b = list[j], key = `${a.i}:${entryKey(a.d, a)}|${b.i}:${entryKey(b.d, b)}`;
      if (b.i >= from && a.d !== b.d && !asked.has(key) && likeness(a.s, b.s)) pair = [a, b, key];
    }
    if (!pair) break;
    const [a, b, key] = pair;
    asked.add(key);
    const join = await choose(`這兩筆看起來是同一個：\n第 ${a.i + 1} 張 ${whereName(a.s)}\n第 ${b.i + 1} 張 ${whereName(b.s)}`, ['兩張都留', '合併成一張']) === 1;
    if (join) joinDrafts(a, b);
    else if (!matchOf(b.s)) b.owner.dupChoice = 'new';
    const y = scrollY; render(); scrollTo(0, y);   // 不能先讀表單，舊的空欄位會蓋掉剛併進來的內容
    keepDrafts(false);
  }
  // 跟已經存的
  const found = liveEntries().filter(x => x.i >= from).map(x => ({x, m: matchOf(x.s)})).filter(y => y.m);
  if (!found.length) return;
  const lines = found.slice(0, 8).map(({x, m}) => `・「${x.s.name}」${m.exact ? '已存在' : '可能已存在'} ${whereName(m.old)}`);
  if (found.length > 8) lines.push(`…還有 ${found.length - 8} 筆`);
  await ask(`有 ${found.length} 筆跟已存的重複：\n${lines.join('\n')}`, '去處理');
  view.querySelector('.dupbox')?.scrollIntoView({block:'center'});
}

/* ---------- 重複比對 ---------- */
const norm = x => String(x || '').toLowerCase().replace(/[\s\-_.·・()（）]/g, '');
const samePlace = (x, s) => cityOf(x) === cityOf(s) && (!x.chain || !s.chain || x.chain === s.chain) && (x.district === s.district || !x.district || !s.district);
/* 回傳 {old, exact}：名稱一樣，或 AI 認為是同一個 */
function matchOf(s) {
  const pool = s.black || s.avoid ? data : data.filter(x => !x.black && !x.avoid);
  const same = pool.find(x => x.tab === s.tab && (s.tab === 'buy' || samePlace(x, s)) && (   // 商品不管在哪裡買，同名就是同一個
    (s.name && norm(x.name) === norm(s.name)) || (s.nameLocal && norm(x.nameLocal) === norm(s.nameLocal))));
  if (same) return {old:same, exact:true};
  const guess = s.sameAs && pool.find(x => x.id === s.sameAs && x.tab === s.tab);
  if (guess) return {old:guess, exact:false};
  const far = hasBranches(s.tab) && pool.find(x => x.tab === s.tab && (!x.country || !s.country || x.country === s.country) &&
    ((s.name && norm(x.name) === norm(s.name)) || (s.nameLocal && norm(x.nameLocal) === norm(s.nameLocal))));
  if (far) return {old:far, exact:false};
  // 其他分類：店家、景點、飯店之間互相比對（商品只跟商品比）
  if (s.tab === 'buy') return null;
  const other = pool.find(x => x.tab !== 'buy' && x.tab !== s.tab && !(x.kai && !x.kai.saved) && samePlace(x, s) &&
    ((s.name && norm(x.name) === norm(s.name)) || (s.nameLocal && norm(x.nameLocal) === norm(s.nameLocal))))
    || (s.sameAs && pool.find(x => x.id === s.sameAs && x.tab !== 'buy'));
  return other ? {old:other, exact:false, cross:true} : null;
}
const specHtml = g => `<label>快速選通路<select data-gch><option value="">選通路…</option>${options([...CHANNELS, '特定店家'], g.specific ? '特定店家' : g.city)}</select></label>
  <div data-specbox ${g.specific ? '' : 'hidden'}><label>店名<input data-gf="storeName" value="${esc(g.storeName)}"></label><div class="afield" data-af><label>地址<input data-gf="address" value="${esc(g.address)}"></label>${PINBTN}</div></div>`;
const goodHtml = d => (g, k) => g.skip
  ? ''
  : `<div class="good" data-g="${k}">
  <label>品名<input data-gf="name" value="${esc(g.name)}"></label><label>原名<input data-gf="nameLocal" value="${esc(g.nameLocal)}"></label>
  <div class="row">${findBtn('data-gsearch')}</div>
  <label>價格<input data-gf="price" value="${esc(g.price)}"></label>
  <label>國家<input data-gf="country" value="${esc(g.country)}"></label>
  <label>哪裡買（縣市或通路）<input data-gf="city" value="${esc(g.city)}"></label>
  ${specHtml(g)}
  <label data-chainrow ${CHAINS[g.city] ? '' : 'hidden'}>哪一家<select data-gf="chain">${chainOptions(g.city, g.country, g.chain)}</select></label>
  ${pickerHtml('buy', g.categories, 'data-gcat')}
  <label>原因與備註<textarea data-gf="memo" rows="3">${esc([g.note, ...g.items.map(i => i.ja ? `${i.name}｜${i.ja}` : i.name)].filter(Boolean).join('\n'))}</textarea></label>
  </div>`;
/* 原因與備註欄：「購買店家」那行存成備註，其他每行一項 */
function readGoods(el, d) {
  el.querySelectorAll('[data-g]:not(.skipped)').forEach(box => {
    const g = d.goods[+box.dataset.g];
    for (const k of ['name','nameLocal','price','country','city','chain','storeName','address']) g[k] = box.querySelector(`[data-gf=${k}]`).value.trim();
    g.specific = box.querySelector('[data-gch]').value === '特定店家';
    if (!g.specific) g.storeName = g.address = '';
    if (!CHAINS[cityName(g.city)]) g.chain = '';
    g.categories = [...box.querySelectorAll('[data-gcat]:checked')].map(i => i.value);
    const lines = box.querySelector('[data-gf=memo]').value.split('\n').map(x => x.trim()).filter(Boolean);
    g.note = lines.filter(x => x.startsWith('購買店家')).join('\n');
    g.items = lines.filter(x => !x.startsWith('購買店家')).map(line => { const [name, ...ja] = line.split(/[｜|]/).map(x => x.trim()); return {name, ja: ja.join(' '), done:false}; });
  });
}
/* ---------- 合併：新舊左右比對 ---------- */
const CMP_LABEL = {transit:'交通', addrName:'分店名', branches:'其他分店', photos:'照片', name:'名稱', nameLocal:'原名', country:'國家', city:'縣市／通路', chain:'哪一家', price:'價格', storeName:'店名', district:'區／鄉鎮市', area:'商圈', address:'地址', hours:'營業時間', restHours:'休息時間', ticket:'門票價格', phone:'電話', categories:'類型', items:'', note:'備註', limited:'限時活動'};
const cmpKeys = tab => tab === 'buy' ? ['photos','name','nameLocal','price','country','city','chain','storeName','address','categories','items','limited']
  : ['photos','name','nameLocal','country','city','chain','district','area','address',...(hasBranches(tab) ? ['addrName','branches'] : []),'hours','restHours',...(tab === 'sight' ? ['ticket','transit'] : ['phone']),'categories','items','note','limited'];
const itemLines = items => (items || []).map(i => i.ja ? `${i.name}｜${i.ja}` : i.name);
function cmpValues(s, pics) {
  const v = {pics: pics.filter(p => !p.del).map(p => ({...p, on:false})), categories: (s.categories || []).map(c => ({v:c, on:false}))};
  for (const k of ['name','nameLocal','price','storeName','country','city','district','area','address','hours','restHours','ticket','phone','note'])
    v[k] = s.alt?.[k] ? uniq(s.alt[k].map(r => r.v)).join(' ／ ') : String(s[k] || '');
  v.chain = CHAINS[cityName(s.city)] ? s.chain || '' : '';
  v.items = itemLines(s.items).join('\n');
  v.transit = (s.transit || []).join('\n');
  v.addrName = s.addrName || '';
  v.branches = cleanBranches(s.branches).map(branchLine).join('\n');
  // 待買的「原因」和「備註」是同一欄
  if (s.tab === 'buy') v.items = [v.note, v.items].filter(Boolean).join('\n');
  v.limited = {on:!!s.limited, startDate:s.startDate || '', endDate:s.endDate || ''};
  return v;
}
/* 新的那筆地址跟已存的不同＝另一間分店：主地址維持原本的，新的放進分店 */
function asBranch(mine, old) {
  if (!hasBranches(old.tab) || !mine.address || !old.address || sameAddr(mine.address, old.address)) return mine;
  return {...mine, address:old.address, addrName:old.addrName || '', branches:addBranches(mine.branches, [{name:mine.addrName, address:mine.address}], old.address),
    alt:{...mine.alt, address:undefined}};
}
/* 建立或更新這筆的比對狀態；勾選和改過的內容要留著 */
function cmpFor(x) {
  const o = x.owner, old = x.m.old;
  if (!o.cmp || o.cmp.id !== old.id) {
    const mine = x.m.cross ? {...x.s, tab:old.tab, categories: (x.s.categories || []).filter(c => old.tab === 'food' || typesOf(old.tab).includes(c))} : x.s;
    o.cmp = {id:old.id, tab:old.tab, n: cmpValues(asBranch(mine, old), x.pics), o: cmpValues(old, picsOf(old).map(id => ({id}))), on:{}, cover:'', flag:false};
    o.stale = false;
  } else if (o.stale) {
    // 讀了補充資料：左邊換成最新內容
    const next = cmpValues(asBranch(x.m.cross ? {...x.s, tab:old.tab, categories: (x.s.categories || []).filter(c => old.tab === 'food' || typesOf(old.tab).includes(c))} : x.s, old), x.pics);
    next.pics = next.pics.map(p => o.cmp.n.pics.find(q => q.b64 === p.b64) || p);
    next.pics.push(...o.cmp.n.pics.filter(p => !next.pics.some(q => q.b64 === p.b64)));
    next.categories = next.categories.map(c => o.cmp.n.categories.find(q => q.v === c.v) || c);
    o.cmp.n = next; o.stale = false;
  }
  return o.cmp;
}
const pickedCity = c => c.on.city?.n ? c.n.city : c.on.city?.o ? c.o.city : '';
const cmpHas = (c, k) => k === 'chain' && pickedCity(c) && !CHAINS[cityName(pickedCity(c))] ? false : k === 'photos' ? c.n.pics.length + c.o.pics.length > 0
  : k === 'categories' ? c.n.categories.length + c.o.categories.length > 0
  : k === 'limited' ? c.n.limited.on || c.o.limited.on
  : !!(c.n[k] || c.o[k]);
const cmpPicked = (c, k) => k === 'photos' ? [...c.n.pics, ...c.o.pics].some(p => p.on)
  : k === 'categories' ? [...c.n.categories, ...c.o.categories].some(t => t.on)
  : !!(c.on[k]?.n || c.on[k]?.o);
const cmpMissing = c => cmpKeys(c.tab).filter(k => cmpHas(c, k) && !cmpPicked(c, k));
const cmpShown = (c, k) => k === 'storeName' || (k === 'address' && c.tab === 'buy') ? cmpHas(c, k) : k === 'chain' ? !!(CHAINS[cityName(c.n.city)] || CHAINS[cityName(c.o.city)]) : k === 'limited' ? cmpHas(c, k) : k === 'categories' ? cmpHas(c, k) : true;
const cmpLabel = (c, k) => k === 'items' ? (c.tab === 'buy' ? '原因與備註' : TABS[c.tab].items) : k === 'name' ? TABS[c.tab].name : CMP_LABEL[k];

function cmpCell(c, k, side) {
  const v = c[side];
  if (k === 'photos') return v.pics.map((p, i) => `<div class="cpic"><img ${srcAttr(p)}><label><input type="checkbox" data-cpic="${side}:${i}" ${p.on ? 'checked' : ''}>保留</label>
    <label><input type="radio" data-ccover="${side}:${i}" ${c.cover === side + ':' + i ? 'checked' : ''}>縮圖</label></div>`).join('')
    + (side === 'n' ? '<label class="addpic">＋加照片<input type="file" data-cadd accept="image/*" multiple hidden></label>' : v.pics.length ? '' : '<span class="none">沒有照片</span>');
  if (k === 'categories') return v.categories.map((t, i) => `<label class="ctag"><input type="checkbox" data-ctag="${side}:${i}" ${t.on ? 'checked' : ''}><span>${esc(t.v)}</span></label>`).join('') || '<span class="none">沒有</span>';
  const check = `<input type="checkbox" data-con="${side}" ${c.on[k]?.[side] ? 'checked' : ''} aria-label="保留">`;
  if (k === 'limited') {
    const l = v.limited;
    return `${check}<div class="cval"><label class="mini"><input type="checkbox" data-lim="on" ${l.on ? 'checked' : ''}>限時</label>
      <label class="mini"><input type="checkbox" data-lim="now" ${l.startDate === 'now' ? 'checked' : ''}>即日起</label>
      <label class="mini">開始<input type="date" data-lim="startDate" value="${esc(l.startDate === 'now' ? '' : l.startDate)}"></label>
      <label class="mini">結束<input type="date" data-lim="endDate" value="${esc(l.endDate)}"></label></div>`;
  }
  if (k === 'chain') {
    const kind = CHAINS[cityName(v.city)] ? cityName(v.city) : '';
    return kind ? `${check}<select class="cval" data-cv>${options(chainList(kind, v.country), v.chain || '其他')}</select>` : '<span class="none">—</span>';
  }
  return `${check}<textarea class="cval" data-cv rows="1">${esc(v[k])}</textarea>`;
}
function cmpHtml(c, ek) {
  const miss = c.flag ? cmpMissing(c) : [];
  const find = side => `<div class="cside">${findBtn(`data-csearch="${side}"`)}${c[side].address || (c.tab === 'buy' && c[side].storeName) ? `<a class="pin" target="_blank" rel="noopener" aria-label="開 Google Maps" data-cmaps="${side}">${PIN}</a>` : ''}</div>`;
  return `<div class="cmp" data-cmp="${ek}">` + cmpKeys(c.tab).filter(k => cmpShown(c, k)).map(k => {
    const arrows = k === 'photos' ? '' : `<button type="button" data-copy="n" aria-label="左邊帶到右邊">→</button><button type="button" data-copy="o" aria-label="右邊帶到左邊">←</button>`;
    return `<div class="crow ${miss.includes(k) ? 'miss' : ''}" data-k="${k}"><h4>${esc(cmpLabel(c, k))}</h4>
      <div class="cside">${cmpCell(c, k, 'n')}</div><div class="carrow">${arrows}</div><div class="cside">${cmpCell(c, k, 'o')}</div></div>`
      + (k === 'nameLocal' ? `<div class="crow">${find('n')}<div class="carrow"></div>${find('o')}</div>` : '');
  }).join('') + '</div>';
}
/* 輸入框依內容長高 */
function grow(box) { box.querySelectorAll('textarea.cval').forEach(t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }); }
const firstMiss = () => view.querySelector('.crow.miss');
const scrollMiss = () => firstMiss()?.scrollIntoView({block:'center', behavior:'smooth'});
function bindCmp(box, c, redraw) {
  const mark = key => {
    if (!c.flag) return;
    const row = box.querySelector(`.crow[data-k="${key}"]`);
    const missing = cmpMissing(c), was = row.classList.contains('miss');
    box.querySelectorAll('.crow').forEach(r => r.classList.toggle('miss', missing.includes(r.dataset.k)));
    if (was && !missing.includes(key)) scrollMiss();
  };
  box.querySelectorAll('.crow[data-k]').forEach(row => {
    const k = row.dataset.k;
    const sides = [...row.querySelectorAll('.cside')];
    row.querySelectorAll('[data-con]').forEach(b => b.onchange = () => {
      const side = b.dataset.con, on = c.on[k] || (c.on[k] = {n:false, o:false});
      on[side] = b.checked;
      // 只能有一個值的欄位左右擇一；長文字可以兩邊都留
      if (b.checked && !['items','note','transit','branches'].includes(k)) {
        const other = side === 'n' ? 'o' : 'n';
        on[other] = false;
        const el = row.querySelector(`[data-con="${other}"]`); if (el) el.checked = false;
      }
      mark(k);
    });
    sides.forEach((cell, i) => {
      const side = i ? 'o' : 'n';
      const input = cell.querySelector('[data-cv]');
      if (input) {
        input.oninput = () => { c[side][k] = input.value; if (input.tagName === 'TEXTAREA') grow(row); };
        input.onchange = () => { c[side][k] = input.value.trim(); if (['city','country'].includes(k)) redraw(); };
      }
      cell.querySelectorAll('[data-lim]').forEach(el => el.onchange = () => {
        const l = c[side].limited, f = el.dataset.lim;
        if (f === 'on') l.on = el.checked;
        else { l.on = true; if (f === 'now') l.startDate = el.checked ? 'now' : ''; else l[f] = el.value; redraw(); }
      });
    });
    row.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => {
      const from = b.dataset.copy, to = from === 'n' ? 'o' : 'n';
      if (k === 'categories') { for (const t of c[from].categories) if (!c[to].categories.some(x => x.v === t.v)) c[to].categories.push({v:t.v, on:false}); }
      else c[to][k] = structuredClone(c[from][k]);
      redraw();
    });
  });
  box.querySelectorAll('[data-cmaps]').forEach(b => liveLink(b, () => mapsUrl({...c[b.dataset.cmaps], tab:c.tab})));
  box.querySelectorAll('[data-csearch]').forEach(b => liveLink(b, () => searchUrl({...c[b.dataset.csearch], tab:c.tab})));
  box.querySelectorAll('[data-cpic]').forEach(b => b.onchange = () => {
    const [side, i] = b.dataset.cpic.split(':');
    c[side].pics[+i].on = b.checked;
    if (!b.checked && c.cover === b.dataset.cpic) { c.cover = ''; box.querySelector(`[data-ccover="${b.dataset.cpic}"]`).checked = false; }
    mark('photos');
  });
  box.querySelectorAll('[data-ccover]').forEach(r => r.onchange = () => {
    box.querySelectorAll('[data-ccover]').forEach(x => x.checked = x === r);
    c.cover = r.dataset.ccover;
    const keep = box.querySelector(`[data-cpic="${c.cover}"]`);
    if (!keep.checked) { keep.checked = true; keep.onchange(); }
  });
  box.querySelectorAll('[data-ctag]').forEach(b => b.onchange = () => {
    const [side, i] = b.dataset.ctag.split(':');
    c[side].categories[+i].on = b.checked;
    mark('categories');
  });
  box.querySelector('[data-cadd]')?.addEventListener('change', async e => {
    try { for (const f of e.target.files) c.n.pics.push({b64: await fileJpeg(f), added:true, on:true}); redraw(); mark('photos'); } catch (err) { fail(err); }
  });
  grow(box);
}
/* 比對結果 → 要存的內容。沒勾的欄位就是空白 */
function cmpResult(c, old, s) {
  const val = k => c.on[k]?.n ? String(c.n[k]).trim() : c.on[k]?.o ? String(c.o[k]).trim() : '';
  const both = k => [...new Set(['o','n'].filter(side => c.on[k]?.[side]).flatMap(side => String(c[side][k]).split('\n')).map(x => x.trim()).filter(Boolean))];
  const out = {id: old.id, tab: old.tab, name: val('name')};
  for (const k of ['nameLocal','price','storeName','country','district','area','address','hours','restHours','phone']) if (cmpKeys(c.tab).includes(k)) out[k] = val(k);
  if (hasBranches(c.tab)) { out.addrName = val('addrName'); out.branches = addBranches([], both('branches').map(parseBranch), out.address); out.also = [...new Set([...(old.also || []), ...(s?.also || [])])]; }
  if (c.tab === 'sight') { out.ticket = val('ticket'); out.transit = both('transit'); }
  out.city = cityName(val('city'));
  out.country = (out.country || '其他').replace(/臺/g, '台');
  out.chain = CHAINS[out.city] ? val('chain') || '其他' : '';
  out.categories = [...new Set([...c.o.categories, ...c.n.categories].filter(t => t.on).map(t => t.v))];
  let lines = both('items');
  if (c.tab === 'buy') { out.note = lines.filter(x => x.startsWith('購買店家')).join('\n'); lines = lines.filter(x => !x.startsWith('購買店家')); }
  else out.note = both('note').join('\n');
  const had = [...(old.items || []), ...(s.items || [])];
  out.items = lines.map(line => {
    const [name, ...ja] = line.split(/[｜|]/).map(x => x.trim()), was = had.find(i => i.name === name);
    return {name, ja: ja.join(' '), done: !!was?.done, date: was?.date || ''};
  });
  const l = c.on.limited?.n ? c.n.limited : c.on.limited?.o ? c.o.limited : null;
  out.limited = !!l?.on; out.startDate = l?.on ? l.startDate : ''; out.endDate = l?.on ? l.endDate : '';
  out.sourceUrl = old.sourceUrl || s.sourceUrl || '';
  out.months = monthsOf({months: [...monthsOf(old), ...monthsOf(s)]});
  out.pairId = old.pairId || s.pairId || '';
  const picked = [];
  for (const side of ['n','o']) c[side].pics.forEach((p, i) => { if (p.on) picked.push({p, key: side + ':' + i}); });
  const cover = Math.max(0, picked.findIndex(x => x.key === c.cover));
  return {body: out, pics: picked.map(x => x.p), cover};
}
function ask(msg, yes, no) {
  return new Promise(ok => {
    const m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML = `<div class="box" role="dialog" aria-modal="true"><p>${esc(msg)}</p><div class="row">${no ? `<button class="btn" data-a="0">${esc(no)}</button>` : ''}<button class="btn main" data-a="1">${esc(yes)}</button></div></div>`;
    document.body.appendChild(m);
    m.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { m.remove(); ok(b.dataset.a === '1'); });
  });
}
const entryKey = (d, x) => x.owner === d.s ? 's' : String(d.goods.indexOf(x.owner));
const merging = d => dupList(d).filter(x => choiceOf(x.owner, x.m) === 'merge');

function readDraft(el, d) {
  Object.assign(d.s, readForm(el, d.s));
  if (d.goods) readGoods(el, d);
}

/* 這張卡要存成哪幾筆；owner 是記住「合併／另外存」選擇的物件 */
function entries(d) {
  if (!d.want) return [{s: d.s, owner: d.s, pics: d.pics, cover: d.cover}];
  const out = [];
  if (d.want.shop) out.push({s: d.s, owner: d.s, pics: d.pics, cover: d.cover});
  if (d.want.buy) for (const g of d.goods.filter(g => !g.skip)) {
    const {skip, manual, photo, dupChoice, cmp, stale, savedId, specific, ...rest} = g;
    out.push({s: {...rest, tab:'buy', area:'', hours:'', restHours:'', ticket:'', phone:'', visited:false}, owner:g,
      pics: d.pics, cover: d.cover});
  }
  return out;
}
const dupList = d => entries(d).filter(x => !x.owner.savedId).map(x => ({...x, m: matchOf(x.s)})).filter(x => x.m);
const choiceOf = (owner, m) => owner.dupChoice || (m.exact ? 'merge' : '');

/* 直排的多選一，回傳第幾個 */
function choose(msg, labels) {
  return new Promise(ok => {
    const m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML = `<div class="box choose" role="dialog" aria-modal="true"><p>${esc(msg)}</p>${labels.map((l, i) => `<button class="btn ${i === labels.length - 1 ? 'main' : ''}" data-c="${i}">${esc(l)}</button>`).join('')}</div>`;
    document.body.appendChild(m);
    m.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { m.remove(); ok(+b.dataset.c); });
  });
}

class Cancel extends Error { constructor() { super(''); } }
/* 儲存前檢查比對區有沒有漏勾；回傳 false 代表使用者要回去勾 */
async function checkCmp(d, el) {
  const list = merging(d).map(x => ({c: cmpFor(x), k: entryKey(d, x)}));
  const show = c => {
    c.flag = true;
    const box = el.querySelector(`[data-cmp="${list.find(x => x.c === c).k}"]`), missing = cmpMissing(c);
    box.querySelectorAll('.crow').forEach(r => r.classList.toggle('miss', missing.includes(r.dataset.k)));
    setTimeout(scrollMiss, 50);
  };
  const has = (c, k) => ['n','o'].some(side => c.on[k]?.[side] && String(c[side][k]).trim());
  const lack = list.flatMap(x => ['name','country'].filter(k => !has(x.c, k)).map(key => ({...x, key})))[0];
  if (lack) {
    await ask(`${cmpLabel(lack.c, lack.key)}還沒勾`, '好');
    list.forEach(x => show(x.c));
    setTimeout(() => el.querySelector(`[data-cmp="${lack.k}"] [data-k=${lack.key}]`).scrollIntoView({block:'center', behavior:'smooth'}), 60);
    return false;
  }
  if (!list.some(x => cmpMissing(x.c).length)) return true;
  if (await ask('還有沒勾到的，確定儲存？', '是', '否')) return true;
  list.forEach(x => show(x.c));
  return false;
}
/* 只丟掉重複的那一項；框裡沒東西了就整框移除 */
function dropEntry(d, key) {
  if (!d.want) d.gone = true;
  else {
    if (key === 's') d.want.shop = false;
    else { d.goods.splice(+key, 1); if (!d.goods.length) d.want.buy = false; }
    if (d.want.shop !== d.want.buy) d.main = d.want.shop ? 'shop' : 'buy';
    if (!entries(d).length) d.gone = true;
  }
  if (drafts.every(x => x.gone)) drafts = [];
}
async function saveDraft(n) {
  const d = drafts[n], el = view.querySelector(`[data-n="${n}"]`);
  readDraft(el, d);
  takeTyped(d);
  const all = entries(d);
  if (!all.length) throw new Error('沒有要儲存的項目');
  const dups = dupList(d);
  const unsure = dups.find(x => !choiceOf(x.owner, x.m));
  if (unsure) { redrawDrafts(); throw new Error(`「${unsure.s.name}」疑似重複，請先選合併或另外存`); }
  const isMerge = x => dups.some(y => y.owner === x.owner && choiceOf(y.owner, y.m) === 'merge');
  const bad = all.find(x => !x.owner.savedId && !isMerge(x) && !x.s.name);
  if (bad) throw new Error(bad.s.tab === 'buy' ? '請填品名' : '請填名稱');
  if (!await checkCmp(d, el)) throw new Cancel();
  if (!await blackGate(d)) throw new Cancel();
  const pairId = d.pairId || (d.want && new Set(all.map(x => x.s.tab)).size > 1 ? newId() : '');
  // 先決定每一筆要併給誰，避免同一張卡的商品互相比對到
  const plan = all.map(x => ({...x, dup: isMerge(x) ? dups.find(y => y.owner === x.owner).m.old : null}));
  const saved = [];
  d.merged = false;
  for (const x of plan) {
    // 重試時不要再存一次已經成功的
    const done = x.owner.savedId && data.find(y => y.id === x.owner.savedId);
    if (done) { saved.push(done); continue; }
    const s = {...x.s, city: cityName(x.s.city), country: (x.s.country || '其他').replace(/臺/g, '台')};
    if (pairId) s.pairId = pairId;
    let res;
    if (x.dup) {
      d.merged = true;
      if (s.tab !== x.dup.tab) s.tab = x.dup.tab;
      const r = cmpResult(x.owner.cmp, x.dup, s);
      if (s.black || x.dup.black) Object.assign(r.body, {black:true, avoid:false, why: mergeNote(x.dup.why, s.why)});
      else if (s.avoid || x.dup.avoid) Object.assign(r.body, {avoid:true, why: mergeNote(x.dup.why, s.why)});
      res = await save({...r.body, texts: [...textsFrom(x.dup), ...(d.texts || [])]}, r.pics, r.cover, true);
      justMerged.add(res.id);
    } else res = await save({...s, texts: d.texts || []}, x.pics, x.cover);
    saved.push(res);
    x.owner.savedId = res.id;
    const twin = !x.dup && x.owner.dupChoice === 'new' && dups.find(y => y.owner === x.owner);
    if (twin) { try { await api('dupKeep', {ids:[res.id, twin.m.old.id]}); await refresh(); } catch { toast('「兩邊都要留」沒有記成功，之後掃描可能會再問一次', 5000); } }
  }
  d.saved = saved;
  // 其他張表單上還沒存的修改不能被重畫蓋掉，所以只收合這一張
  el.outerHTML = doneRow(d);
  cmpBar();
  keepDrafts();
  setTimeout(remindDups, 600);
}
/* 底部固定的左右標示 */
function cmpBar() {
  let bar = $('#cmpbar');
  const on = state.page === 'drafts' && !!view.querySelector('.cmp');
  if (on && !bar) { document.body.insertAdjacentHTML('beforeend', '<div id="cmpbar"><b>新資料</b><span></span><b>舊資料</b></div>'); }
  if (!on && bar) bar.remove();
  document.body.classList.toggle('hascmp', on);
}
const doneRow = d => `<div class="box savedrow">✅ 已${d.merged ? '儲存（重複的已合併）' : '儲存'}${d.saved.map(x => `<button class="btn" data-open="${esc(x.id)}">${TABS[x.tab].label}：${esc(x.name)}</button>`).join('')}</div>`;
function bindDone() {
  view.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { keepForms(); go({page:'detail', id:b.dataset.open}); });
}
/* 離開確認頁前，先把還沒存的輸入記下來 */
function keepForms() {
  view.querySelectorAll('[data-n]').forEach(el => readDraft(el, drafts[+el.dataset.n]));
}
function redrawDrafts() { keepForms(); const y = scrollY; render(); scrollTo(0, y); }
/* 只新增了一筆：直接跳到那張卡片 */
function finish() {
  if (drafts.length === 1 && drafts[0].saved?.length === 1 && !failures.length) {
    const s = drafts[0].saved[0]; drafts = []; stack.length = 0;
    stack.push({...state, page:'home', tab:s.tab});
    state = {...state, page:'detail', tab:s.tab, id:s.id, added:true};
    render(); scrollTo(0,0); return true;
  }
  return false;
}
/* 全部處理完，停在清單上並顯示三個按鈕 */
const allDone = () => !failures.length && drafts.some(d => d.saved) && drafts.every(d => d.saved || d.gone);

function draftHtml(d, n) {
  const list = dupList(d);
  const dups = list.map(x => {
    const k = entryKey(d, x), c = choiceOf(x.owner, x.m);
    return `<div class="dupbox"><div>${x.m.exact ? '此項已收藏過' : '此項疑似已收藏過'}</div><div>${TABS[x.m.old.tab].label}「${esc(x.m.old.name)}」（${esc(chainOf(x.m.old) || x.m.old.city)}）</div>
      <label class="chk"><input type="radio" name="dup${n}_${k}" data-dup="${k}" value="merge" ${c === 'merge' ? 'checked' : ''}>${x.s.black && !x.m.old.black ? '合併，並移到黑名單' : x.s.avoid && !x.m.old.avoid ? '合併，並移到避開' : '合併'}</label>
      <label class="chk"><input type="radio" name="dup${n}_${k}" data-dup="${k}" value="new" ${c === 'new' ? 'checked' : ''}>${x.m.cross ? '兩邊都要留' : '另外存'}</label>
      <label class="chk"><input type="radio" name="dup${n}_${k}" data-dup="${k}" value="drop">放棄新增</label></div>`
      + (c === 'merge' ? cmpHtml(cmpFor(x), k) : '');
  }).join('');
  const merged = new Set(merging(d).map(x => x.owner));
  const allMerged = merged.size && entries(d).every(x => merged.has(x.owner) || x.owner.savedId);
  const pick = d.solo ? (drafts.length > 1 ? `<h2>${d.solo === 'shop' ? '店家（購物）' : '商品（待買）'}</h2>` : '')
    : d.want
    ? `<div class="pick"><label class="chk"><input type="checkbox" data-want="shop" ${d.want.shop ? 'checked' : ''}>購物（存店家）</label><label class="chk"><input type="checkbox" data-want="buy" ${d.want.buy ? 'checked' : ''}>待買（存商品）</label></div>`
    : drafts.length > 1 ? `<label class="chk keep"><input type="checkbox" data-keepd ${d.keep ? 'checked' : ''}>保留（${TABS[d.s.tab].label}：${esc(d.s.name)}）</label>` : '';
  const ok = d.want ? d.want.shop || d.want.buy : d.keep;
  const oneProduct = d.want?.buy && !d.want.shop;
  return `<div class="box" data-n="${n}">${blackWarn(d)}${pick}${dups}
    ${matHtml(d, {noPics: allMerged})}
    ${d.solo ? '' : `<div class="form"><label>分頁<select name="main">${tabOptions(d.want ? d.main : d.s.tab)}</select></label></div>`}
    <div class="part" ${(d.want && !d.want.shop) || merged.has(d.s) ? 'hidden' : ''}>${d.want?.buy ? '<h2>店家（購物）</h2>' : ''}${formHtml(d.s, {inDraft:true})}</div>
    ${d.want?.buy ? `<div class="form">${d.want.shop ? '<h2>商品（待買）</h2>' : ''}${d.goods.map((g, k) => merged.has(g) ? `<div hidden>${goodHtml(d)(g, k)}</div>` : goodHtml(d)(g, k)).join('')}</div>` : ''}
    ${d.want?.buy ? '<div class="row"><button type="button" class="btn" data-more>＋手動新增漏掉的商品</button></div>' : ''}
    <div class="row saverow"><button class="btn main" data-act="save" ${ok ? '' : 'disabled'}>確認儲存</button><button class="btn" data-act="skip">${d.added ? '刪除這個新增' : oneProduct ? '略過這個商品' : '略過整張'}</button></div></div>`;
}
const productDraft = (d, g, extra = {}) => ({s: structuredClone({...d.s, byTab:undefined, alt:undefined, cmp:undefined, stale:undefined, savedId:undefined, dupChoice:undefined, sameAs:''}),
  main:'buy', want:{shop:false, buy:true}, goods:[g], pics: d.pics.map(p => ({...p})), cover:d.cover, picked:d.picked, keep:true,
  solo:'buy', pairId:d.pairId || '', ...extra});
/* 一框只放一個商品：多的拆成新的框接在後面 */
function splitGoods(n) {
  const d = drafts[n];
  if (!d.want?.buy || d.goods.length < 2) return;
  if (!d.pairId && d.want.shop) d.pairId = newId();
  const rest = d.goods.splice(1);
  drafts.splice(n + 1, 0, ...rest.map(g => productDraft(d, g)));
}
/* 改「分頁」下拉：欄位跟著換，已填的資料帶過去 */
function switchTab(d, to) {
  const from = d.want ? d.main : d.s.tab;
  if (d.want && shopping(to)) { d.main = to; d.want = {shop: to === 'shop', buy: to === 'buy'}; }
  else {
    const s = d.s, cats = {...s.byTab, [s.tab]: s.categories};
    if (d.want) {
      if (from === 'buy' && !s.name) { const g = d.goods?.find(g => !g.skip) || d.goods?.[0]; if (g) Object.assign(s, {name: g.name, nameLocal: g.nameLocal}); }
      delete d.want; delete d.main;
    }
    Object.assign(s, {tab: to, byTab: cats, categories: cats[to] || []});
    if (shopping(to)) {
      const {pics, cover, picked} = d;
      Object.assign(d, makeDraft(s, null, d.goods?.length ? d.goods : null), {pics, cover, picked});
    }
  }
  if (d.want?.buy && !d.goods?.length) d.goods = goodsFromShop(d.s);
}
/* 確認卡上的補充資料 */
const supTab = d => d.want && !d.want.shop ? 'buy' : d.s.tab;
const draftName = d => d.s.name || d.goods?.find(g => !g.skip)?.name || '未命名';
const draftSnap = d => structuredClone({s:d.s, goods:d.goods, pics:d.pics, texts:d.texts});
async function supplementDraft(el, d, onFail) {
  readDraft(el, d);
  const before = draftSnap(d);
  const found = await readMore(d, draftName(d), supTab(d), onFail);
  if (!found) { redrawDrafts(); return false; }
  undoStore.set(d, before);
  await applySupplement(d, found);
  return true;
}
async function tidyDraft(el, d) {
  readDraft(el, d);
  const before = draftSnap(d);
  const goods = d.want && !d.want.shop;
  const o = goods ? d.goods.find(g => !g.skip) : d.s;
  const made = await tidyText(goods ? 'buy' : d.s.tab, o.items, o.note);
  if (!made) return;
  undoStore.set(d, before);
  Object.assign(o, made);
  o.stale = true;
  const y = scrollY; render(); scrollTo(0, y); toast('整理好了，確認後按「確認儲存」', 5000);
}
function undoDraft(d) {
  const b = undoStore.get(d);
  if (!b) return;
  Object.assign(d, b);
  undoStore.delete(d);
  [d.s, ...(d.goods || [])].forEach(o => o.stale = true);
  const y = scrollY; render(); scrollTo(0, y); toast('已回到上一次 AI 之前');
}
async function applySupplement(d, found) {
  for (const x of found) {
    if (d.want?.buy && x.s.tab === 'buy') {
      const live = d.goods.filter(g => !g.skip);
      const g = live.find(g => norm(g.name) === norm(x.s.name) || (g.nameLocal && norm(g.nameLocal) === norm(x.s.nameLocal))) || (live.length === 1 && x.first ? live[0] : null);
      if (g) mergeInfo(g, x.s); else d.goods.push(makeGood(x.s));
    } else if (!d.want || d.want.shop) {
      if (x.s.tab === d.s.tab || x.first) mergeInfo(d.s, x.s);
    } else if (x.first) {
      const live = d.goods.filter(g => !g.skip);
      if (live.length === 1) mergeInfo(live[0], x.s);
    }
  }
  await askAvoid(d.s, found);
  [d.s, ...(d.goods || [])].forEach(o => o.stale = true);
  const y = scrollY; render(); scrollTo(0, y);
  toast('已併入，確認後按「確認儲存」', 5000);
}

function draftsPage() {
  if (!drafts.length && !failures.length) { stack.length = 0; state.page = 'home'; keepDrafts(false); return render(); }
  const open = drafts.filter(d => !d.saved && !d.gone);
  view.innerHTML = failHtml() + drafts.map((d, n) => d.saved ? doneRow(d) : d.gone ? '' : draftHtml(d, n)).join('')
    + (open.length > 1 ? '<button class="btn main wide" id="all">全部儲存</button>' : '')
    + (!open.length && drafts.some(d => d.saved) ? '<p>這次新增的都處理完了，點名稱可以看內容。</p>' : '')
    + (allDone() ? doneBar() : '');
  bindFailures(); bindDone(); bindDoneBar();
  view.querySelectorAll('[data-n]').forEach(el => {
    const n = +el.dataset.n, d = drafts[n];
    bindForm(el.querySelector('.part'), d.s);
    bindMat(el, d, {noPics: !el.querySelector(':scope > .mat [data-box=pic]')}, {analyze: () => supplementDraft(el, d), tidy: () => tidyDraft(el, d), undo: async () => undoDraft(d)});
    el.querySelectorAll('[data-cmp]').forEach(box => {
      const k = box.dataset.cmp, owner = k === 's' ? d.s : d.goods[+k];
      bindCmp(box, owner.cmp, () => { keepForms(); const y = scrollY; render(); scrollTo(0, y); });
    });
    el.querySelector('[name=main]')?.addEventListener('change', e => { keepForms(); switchTab(d, e.target.value); splitGoods(n); redrawDrafts2(); });
    const redrawDrafts2 = () => { const y = scrollY; render(); scrollTo(0, y); };
    el.querySelectorAll('[data-dup]').forEach(r => r.onchange = async () => {
      readDraft(el, d);
      if (r.value === 'drop') {
        if (await ask('確定放棄這筆新增？舊資料不受影響', '是', '否')) dropEntry(d, r.dataset.dup);
      } else (r.dataset.dup === 's' ? d.s : d.goods[+r.dataset.dup]).dupChoice = r.value;
      redrawDrafts2();
    });
    el.querySelectorAll('[data-want]').forEach(b => b.onchange = () => {
      readDraft(el, d);
      d.want[b.dataset.want] = b.checked;
      if (d.want.buy && !d.goods?.length) d.goods = goodsFromShop(d.s);
      if (d.want.shop !== d.want.buy) d.main = d.want.shop ? 'shop' : 'buy';
      splitGoods(n);
      redrawDrafts2();
    });
    el.querySelectorAll('[data-g]').forEach(box => {
      const k = +box.dataset.g;
      liveLink(box.querySelector('[data-gsearch]'), () => searchUrl({tab:'buy', ...Object.fromEntries(['name','nameLocal','country','city','chain','storeName'].map(k => [k, box.querySelector(`[data-gf=${k}]`).value.trim()]))}));
      const city = box.querySelector('[data-gf=city]'), quick = box.querySelector('[data-gch]');
      const kind = document.createElement('select');   // bindChain 需要的替身
      kind.innerHTML = `<option></option>${options(Object.keys(CHAINS))}`;
      const sync = bindChain(box, kind, city, box.querySelector('[data-gf=country]'), box.querySelector('[data-gf=chain]'), box.querySelector('[data-chainrow]'));
      bindSpec(box, quick, city, box.querySelector('[data-specbox]'));
      city.addEventListener('change', sync);
    });
    el.querySelector('[data-more]')?.addEventListener('click', () => {
      keepForms();
      const g = makeGood({manual:true, country:d.s.country, city:d.s.city, chain:d.s.chain, storeName:d.s.name, address:d.s.address, sourceUrl:d.s.sourceUrl});
      drafts.splice(n + 1, 0, productDraft(d, g, {added:true}));
      redrawDrafts2();
      view.querySelector(`[data-n="${n + 1}"]`).scrollIntoView({behavior:'smooth'});
    });
    el.querySelector('[data-keepd]')?.addEventListener('change', e => { d.keep = e.target.checked; el.querySelector('[data-act=save]').disabled = !d.keep; });
    el.querySelector('[data-act=skip]').onclick = () => { keepForms(); d.gone = true; if (drafts.every(x => x.gone)) drafts = []; render(); };
    el.querySelector('[data-act=save]').onclick = e => busy(e.target, async () => {
      await saveDraft(n);
      if (finish()) return;
      if (allDone()) { render(); scrollTo(0,0); } else bindDone();
    });
  });
  $('#all')?.addEventListener('click', e => busy(e.target, async () => {
    for (let n = 0; n < drafts.length; n++) {
      const d = drafts[n];
      if (d.saved || d.gone) continue;
      if (d.want ? !(d.want.shop || d.want.buy) : !d.keep) { d.gone = true; view.querySelector(`[data-n="${n}"]`).remove(); continue; }
      progress(`儲存中：${d.s.name || d.goods?.[0]?.name || ''}`);
      try { await saveDraft(n); } catch (err) { progress(''); bindDone(); if (err instanceof Cancel) return; throw new Error(`第 ${n + 1} 張沒有存成功：${err.message}`); }
    }
    progress(''); keepForms(); render(); scrollTo(0,0); toast('全部儲存完成');
  }));
  cmpBar();
  keepDrafts(false);
  loadPhotos().catch(fail);
}

/* ---------- 設定 ---------- */
/* 登入結果固定顯示在按鈕下面（只閃一下的提示容易沒看到） */
let connMsg = null;
const connHtml = () => connMsg ? `<p class="conn ${connMsg.ok ? 'ok' : 'bad'}" role="status">${esc(connMsg.text)}</p>` : '';
function settings() {
  view.innerHTML = `<div class="box form"><label>後端網址<input id="url" value="${esc(cfg.url)}" placeholder="https://script.google.com/macros/s/…/exec"></label>
    <label>通行碼<input id="pass" type="password" value="${esc(cfg.pass)}"></label><div class="row"><button class="btn main" id="ok">儲存並連線</button></div><div id="conn">${connHtml()}</div></div>
    ${avoidBox()}
    <div class="box"><b>重複資料</b><p><small>每月 1 號自動掃一次${dupAt ? `，上次：${slash(dupAt)}` : ''}</small></p>
    <div class="row"><button class="btn main" id="dupScan">找重複資料</button>${pendingDups().length ? `<button class="btn" id="dupGo">還有 ${pendingDups().length} 組待處理</button>` : ''}</div></div>`;
  bindAvoidBox();
  $('#dupScan').onclick = e => busy(e.target, async () => {
    const res = await api('dupScan');
    await refresh();
    if (res.error) toast('AI 暫時不能用，只比對了名稱一樣的', 6000);
    if (pendingDups().length) go({page:'dups'}); else if (!res.error) toast('沒有找到重複的資料');
  });
  $('#dupGo')?.addEventListener('click', () => go({page:'dups'}));
  $('#ok').onclick = e => busy(e.target, async () => {
    connMsg = null; $('#conn').innerHTML = '';
    const url = $('#url').value.trim();
    try {
      if (!/^https:\/\/script\.google\.com\//.test(url)) throw new Error('網址應該以 https://script.google.com/ 開頭');
      cfg = {url, pass: $('#pass').value}; store.set('cfg', cfg);
      await refresh();
      connMsg = {ok:true, text:`✅ 登入成功，讀到 ${data.length} 筆資料`};
    } catch (err) {
      connMsg = {ok:false, text:`❌ 登入失敗：${err.message === 'Failed to fetch' ? '連不到後端，請檢查網路和網址' : err.message}`};
    }
    if ($('#conn')) $('#conn').innerHTML = connHtml();
  });
}

/* ---------- 類型選擇：分大分類、就地新增與編輯 ---------- */
const PEN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/></svg>';
const CHEV = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9l7 7 7-7"/></svg>';
const FLAT = '*';   // 沒有大分類的分頁，整份清單當一組
const jget = (el, k, d) => { try { return JSON.parse(el.dataset[k]) ?? d; } catch { return d; } };
function pickerHtml(tab, chosen, attr) {
  return `<div class="picker" data-ptab="${tab}" data-attr="${esc(attr)}">${pickerBody(tab, attr, new Set(chosen), {open:[...new Set(chosen.map(c => groupOf(tab, c)))]})}</div>`;
}
function pickerBody(tab, attr, on, ui) {
  const groups = groupList(tab), all = [...new Set([...typesOf(tab), ...on])];
  const box = c => `<input type="checkbox" ${attr} value="${esc(c)}" ${on.has(c) ? 'checked' : ''}>`;
  const chk = c => `<label class="chk">${box(c)}<span>${esc(c)}</span></label>`;
  const pen = g => `<button type="button" class="pen" data-pen="${esc(g)}" aria-label="編輯">${PEN}</button>`;
  const addRow = g => ui.adding === g
    ? `<div class="row addrow"><input data-newname placeholder="${g === '+' ? '大分類名稱' : '類型名稱'}"><button type="button" class="btn main" data-addok="${esc(g)}">加入</button></div>`
    : `<button type="button" class="addlink" data-add="${esc(g)}">＋ 新增${g === '+' ? '大分類' : '類型'}</button>`;
  const moveSel = cur => groups ? `<select data-move aria-label="搬到">${groups.map(x => `<option value="${esc(x)}" ${x === cur ? 'selected' : ''}>${x === cur ? '搬移' : '→ ' + esc(x)}</option>`).join('')}</select>` : '';
  const editRow = (name, g) => `<div class="erow" data-old="${esc(name)}"><input data-ename value="${esc(name)}">${moveSel(g)}<button type="button" class="tx" data-del aria-label="刪除">×</button></div>`;
  const editing = (g, items) => `${items.map(c => `<span hidden>${box(c)}</span>`).join('')}<div class="erows">${items.map(c => editRow(c, g)).join('')}</div>
    <button type="button" class="addlink" data-erow="${esc(g)}">＋ 新增類型</button>
    <div class="row end"><button type="button" class="btn" data-cancel>取消</button><button type="button" class="btn main" data-save="${esc(g)}">儲存</button></div>`;
  const chosen = [...on];
  const sel = chosen.length ? `<div class="tsel">已選：${chosen.map(c => `<button type="button" data-unpick="${esc(c)}">${esc(c)} ✕</button>`).join('')}</div>` : '';
  // 整個類型區塊預設收起，只露出標題和已選
  const wrap = body => `<button type="button" class="phead" data-pshow><span class="plabel">類型（可複選）</span><span class="chev">${CHEV}</span></button>${sel}<div class="pbody">${body}</div>`;
  if (!groups) {
    const items = all;
    return wrap(ui.edit === FLAT
      ? `<div class="grp editing">${editing(FLAT, items)}</div>`
      : `<div class="grp"><div class="ghead"><span class="gname plain">全部類型</span>${pen(FLAT)}</div><div class="subs">${items.map(chk).join('')}</div>${addRow(FLAT)}</div>`);
  }
  return wrap(groups.map(g => {
    const other = g === '其他', items = all.filter(c => groupOf(tab, c) === g && (other || c !== g));
    const open = other || (ui.open || []).includes(g) || ui.edit === g;
    const n = items.filter(c => on.has(c)).length + (!other && on.has(g) ? 1 : 0);
    if (ui.edit === g) return `<div class="grp editing">${other ? '<div class="ghead"><span class="gname">其他</span></div>'
      : `<div class="ghead">${`<span hidden>${box(g)}</span>`}<input data-gname value="${esc(g)}"><button type="button" class="gdel" data-gdel>刪除大類</button></div>`}${editing(g, items)}</div>`;
    const name = other ? `<span class="gname">${esc(g)}</span>` : `<button type="button" class="gname" data-fold="${esc(g)}">${esc(g)}</button>`;
    const fold = other ? '' : `<button type="button" class="gfill" data-fold="${esc(g)}">${n ? `已選 ${n}` : ''}</button><button type="button" class="chev ${open ? 'up' : ''}" data-fold="${esc(g)}" aria-label="${open ? '收起' : '展開'}" aria-expanded="${open}">${CHEV}</button>`;
    return `<div class="grp" data-group="${esc(g)}"><div class="ghead">${other ? '' : box(g)}${name}${open ? pen(g) : ''}${fold}</div>
      <div class="subs" ${open ? '' : 'hidden'}>${items.map(chk).join('')}</div>${open ? addRow(g) : ''}</div>`;
  }).join('') + addRow('+'));
}
const pickerOn = p => new Set([...p.querySelectorAll('input[type=checkbox][value]:checked')].map(i => i.value));
/* 重畫一個（保留勾選、展開狀態）；map 是改名／刪除對照 */
function redrawPicker(p, {on = pickerOn(p), ui = jget(p, 'ui', null), map = {}} = {}) {
  if (!ui) ui = {open:[...p.querySelectorAll('[data-group]')].filter(g => !g.querySelector('.subs').hidden).map(g => g.dataset.group)};
  const next = new Set([...on].map(c => c in map ? map[c] : c).filter(Boolean));
  p.dataset.ui = JSON.stringify(ui);
  p.innerHTML = pickerBody(p.dataset.ptab, p.dataset.attr, next, ui);
}
/* 同一頁其他幾筆也跟著更新；正在打字改名的那一個不動 */
function redrawOthers(me, tab, map = {}) {
  document.querySelectorAll(`.picker[data-ptab="${tab}"]`).forEach(p => { if (p !== me && !jget(p, 'ui', {}).edit) redrawPicker(p, {map}); });
}
const cloneCfg = tab => { const c = JSON.parse(JSON.stringify(typeCfg[tab] || {})); c.hide ||= []; c.add ||= []; if (c.groups) c.of ||= {}; return c; };
let typeSaving = Promise.resolve();
function pushTypes(tab, cfgNew, map = {}) {
  typeCfg = {...typeCfg, [tab]: cfgNew}; store.set('types', typeCfg);
  const sent = typeSaving.then(() => api('saveTypes', {tab, map, cfg:cfgNew}));
  typeSaving = sent.catch(() => {});
  return sent;
}
/* 已經在畫面上、還沒存的資料也要跟著改名 */
function applyMap(tab, map) {
  const fix = list => [...new Set((list || []).map(c => c in map ? map[c] : c).filter(Boolean))];
  data.forEach(s => { if (s.tab === tab) s.categories = fix(s.categories); });
  drafts.forEach(d => { for (const o of [d.s, ...(d.goods || [])]) if (o && (tab === 'buy' ? d.goods?.includes(o) || o.tab === 'buy' : o.tab === tab)) o.categories = fix(o.categories); });
  if (state.f?.type && state.f.type in map) state.f.type = map[state.f.type];
}
function addType(p, group, name) {
  const tab = p.dataset.ptab, c = cloneCfg(tab), on = pickerOn(p), ui = {open:[...p.querySelectorAll('[data-group]')].filter(g => !g.querySelector('.subs').hidden).map(g => g.dataset.group)};
  c.hide = c.hide.filter(x => x !== name);
  if (group === '+') {
    if (name === '其他' || c.groups.includes(name)) return toast('已經有這個大分類');
    c.groups.push(name); delete c.of[name]; ui.open.push(name);
  } else {
    const has = typesOf(tab).includes(name);
    if (!has) { c.add.push(name); if (c.groups) c.of[name] = group; }
    on.add(name);
    if (c.groups) ui.open.push(has ? groupOf(tab, name) : group);
    if (has) toast('已經有這個類型，幫你勾起來了');
  }
  pushTypes(tab, c).catch(e => toast('類型沒存到雲端：' + e.message, 6000));
  redrawPicker(p, {on, ui}); redrawOthers(p, tab);
}
/* 按「儲存」：算出改名、刪除、搬移，確認後一次送出 */
async function saveEdit(p, group) {
  const tab = p.dataset.ptab, c = cloneCfg(tab), map = {}, grp = p.querySelector('.grp.editing');
  const groupDel = grp.querySelector('[data-gdel]')?.classList.contains('on');
  let gname = group;
  const gin = grp.querySelector('[data-gname]');
  if (gin && !groupDel) {
    gname = gin.value.trim();
    if (!gname || gname === '其他') throw new Error('大分類名稱不能空白，也不能叫「其他」');
    if (gname !== group) map[group] = gname;
  }
  const rows = [...grp.querySelectorAll('.erow')].map(r => ({old:r.dataset.old, name:r.querySelector('[data-ename]').value.trim(), del:r.classList.contains('gone'), to:r.querySelector('[data-move]')?.value}));
  for (const r of rows) {
    if (r.del && r.old) map[r.old] = '';
    else if (!r.del && r.old && r.name && r.name !== r.old) map[r.old] = r.name;
  }
  if (groupDel) map[group] = '';
  const used = n => data.filter(s => s.tab === tab && s.categories.includes(n)).length;
  const exists = typesOf(tab);
  const notes = [];
  for (const [from, to] of Object.entries(map)) {
    if (!to) notes.push(`刪除「${from}」：${used(from)} 筆會拿掉這個標籤`);
    else if (exists.includes(to)) notes.push(`「${from}」併入「${to}」`);
  }
  if (groupDel) notes.push('底下的類型移到「其他」，資料不會刪');
  if (notes.length && !await ask(notes.join('\n'), '確定', '取消')) return;
  for (const [from, to] of Object.entries(map)) {
    if (TABS[tab].types.includes(from) && !c.hide.includes(from)) c.hide.push(from);
    c.add = c.add.filter(x => x !== from);
    if (c.groups) delete c.of[from];
  }
  if (c.groups && group !== FLAT) {
    if (groupDel) {
      c.groups = c.groups.filter(x => x !== group);
      for (const k of Object.keys(c.of)) if (c.of[k] === group) c.of[k] = '其他';
      for (const r of rows) if (r.old && !r.del) c.of[r.name || r.old] = '其他';
    } else if (gname !== group) {
      c.groups = c.groups.includes(gname) ? c.groups.filter(x => x !== group) : c.groups.map(x => x === group ? gname : x);
      for (const k of Object.keys(c.of)) if (c.of[k] === group) c.of[k] = gname;
    }
  }
  for (const r of rows) {
    const name = r.name || r.old;
    if (!name || r.del) continue;
    c.hide = c.hide.filter(x => x !== name);
    if (!c.add.includes(name) && !TABS[tab].types.includes(name) && !c.groups?.includes(name)) c.add.push(name);
    if (c.groups && !groupDel) c.of[name] = r.to && r.to !== group ? r.to : gname;
  }
  const on = pickerOn(p), before = typeCfg[tab];
  try { await pushTypes(tab, c, map); }
  catch (e) { typeCfg = {...typeCfg, [tab]: before}; store.set('types', typeCfg); throw e; }
  applyMap(tab, map);
  redrawPicker(p, {on, ui:{open:[groupDel ? '其他' : gname]}, map}); redrawOthers(p, tab, map);
  toast('已儲存');
}
addEventListener('click', e => {
  const b = e.target.closest('button'), p = b?.closest('.picker');
  if (!p) return;
  const d = b.dataset, openNow = () => [...p.querySelectorAll('[data-group]')].filter(g => !g.querySelector('.subs').hidden).map(g => g.dataset.group);
  if ('pshow' in d) p.classList.toggle('shown');
  else if ('fold' in d) {
    const open = openNow();
    redrawPicker(p, {ui:{open: open.includes(d.fold) ? open.filter(x => x !== d.fold) : [...open, d.fold]}});
  } else if ('unpick' in d) {
    const on = pickerOn(p); on.delete(d.unpick); redrawPicker(p, {on, ui:{open:openNow()}});
  } else if ('add' in d) {
    redrawPicker(p, {ui:{open:openNow(), adding:d.add}}); p.querySelector('[data-newname]').focus();
  } else if ('addok' in d) {
    const name = p.querySelector('[data-newname]').value.trim();
    if (name) addType(p, d.addok, name); else redrawPicker(p, {ui:{open:openNow()}});
  } else if ('pen' in d) redrawPicker(p, {ui:{open:openNow(), edit:d.pen}});
  else if ('cancel' in d) { redrawPicker(p, {ui:{open:openNow()}}); }
  else if ('del' in d) { const r = b.closest('.erow'); b.textContent = r.classList.toggle('gone') ? '↺' : '×'; }
  else if ('gdel' in d) b.textContent = b.classList.toggle('on') ? '不刪大類' : '刪除大類';
  else if ('erow' in d) {
    const groups = groupList(p.dataset.ptab);
    p.querySelector('.erows').insertAdjacentHTML('beforeend', `<div class="erow" data-old=""><input data-ename placeholder="類型名稱">${groups ? `<select data-move hidden><option value="${esc(d.erow)}"></option></select>` : ''}<button type="button" class="tx" data-del>×</button></div>`);
    p.querySelector('.erows').lastElementChild.querySelector('input').focus();
  } else if ('save' in d) busy(b, () => saveEdit(p, d.save));
});
addEventListener('change', e => {
  const p = e.target.closest?.('.picker');
  if (p && e.target.matches('input[type=checkbox][value]')) redrawPicker(p, {ui:{...jget(p, 'ui', {}), open:[...p.querySelectorAll('[data-group]')].filter(g => !g.querySelector('.subs').hidden).map(g => g.dataset.group)}});
});
addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches?.('.picker [data-newname]')) { e.preventDefault(); e.target.closest('.addrow').querySelector('[data-addok]').click(); }
});
/* 清單頁的類型篩選：同一套分組。回傳選到的名稱（''＝全部），取消回傳 null */
function pickType(tab, used, current) {
  return new Promise(ok => {
    const m = document.createElement('div');
    m.className = 'modal';
    const groups = groupList(tab), open = new Set(current && groups ? [groupOf(tab, current)] : []);
    const opt = (v, label = v) => `<button type="button" class="topt ${v === current ? 'on' : ''}" data-t="${esc(v)}">${esc(label)}</button>`;
    const draw = () => {
      const body = !groups ? `<div class="subs">${used.map(c => opt(c)).join('')}</div>` : groups.map(g => {
        const other = g === '其他', items = used.filter(c => groupOf(tab, c) === g && c !== g);
        if (!items.length && !used.includes(g)) return '';
        if (other) return `<div class="grp"><div class="ghead"><span class="gname">其他</span></div><div class="subs">${items.map(c => opt(c)).join('')}</div></div>`;
        return `<div class="grp"><div class="ghead"><button type="button" class="gname wide" data-open="${esc(g)}">${esc(g)}</button>${opt(g, '全部')}<button type="button" class="chev ${open.has(g) ? 'up' : ''}" data-open="${esc(g)}" aria-label="${open.has(g) ? '收起' : '展開'}">${CHEV}</button></div>
          <div class="subs" ${open.has(g) ? '' : 'hidden'}>${items.map(c => opt(c)).join('')}</div></div>`;
      }).join('');
      m.innerHTML = `<div class="box tpick" role="dialog" aria-modal="true">${opt('', '全部類型')}${body}<button type="button" class="btn" data-close>取消</button></div>`;
    };
    m.onclick = e => {
      const b = e.target.closest('button');
      if (e.target === m || (b && 'close' in b.dataset)) { m.remove(); ok(null); return; }
      if (!b) return;
      if ('open' in b.dataset) { open.has(b.dataset.open) ? open.delete(b.dataset.open) : open.add(b.dataset.open); const y = m.querySelector('.tpick').scrollTop; draw(); m.querySelector('.tpick').scrollTop = y; }
      else if ('t' in b.dataset) { m.remove(); ok(b.dataset.t); }
    };
    draw();
    document.body.appendChild(m);
  });
}

/* ---------- 暫存 ---------- */
/* 還沒存的確認卡放在快取（照片很大，localStorage 放不下），下次打開接著做 */
let draftsReady = false, writing = Promise.resolve();
function keepDrafts(read = true) {
  if (read && state.page === 'drafts') keepForms();
  if (!draftsReady) return writing;
  const open = openDrafts(), body = open.length ? JSON.stringify({at:Date.now(), drafts:open}) : null;
  // 快取是非同步寫入，頁面馬上被換掉時可能來不及；不太大就同時放一份在 localStorage
  try {
    if (body && body.length < 1.5e6) localStorage.setItem('pending', body); else localStorage.removeItem('pending');
  } catch { localStorage.removeItem('pending'); }
  return writing = writing.then(async () => {
    const c = await caches.open('drafts');
    if (body) await c.put('pending', new Response(body)); else await c.delete('pending');
  }).catch(() => {});
}
async function loadDrafts() {
  let saved = null;
  try { const r = await (await caches.open('drafts')).match('pending'); saved = r ? await r.json() : null; } catch {}
  const quick = store.get('pending', null);   // 取比較新的那份
  if (quick && !(saved?.at >= quick.at)) saved = quick;
  return saved?.drafts || [];
}
addEventListener('pagehide', () => keepDrafts());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') keepDrafts(); });

/* ---------- 搜尋：名稱、原名、類型、地址、備註、品項…任一線索 ---------- */
const searchBox = $('#q'), results = $('#results');
const plain = t => String(t || '').toLowerCase().replace(/臺/g, '台').replace(/\s+/g, '');
const haystack = s => plain([s.why, s.name, s.nameLocal, s.country, s.city, s.district, s.area, s.address, s.chain, s.storeName, s.price, s.note, TABS[s.tab]?.label,
  ...(s.transit || []), s.addrName, ...(s.branches || []).flatMap(b => [b.name, b.address]), ...(s.categories || []), ...(s.categories || []).map(c => groupOf(s.tab, c)).filter(g => g !== '其他'), ...(s.items || []).flatMap(i => [i.name, i.ja]), ...(s.kai ? [BRAND[brandOf(s)].name, s.kai.zh, s.kai.pref, s.kai.en] : [])].join('|'));
function findStores(q) {
  const words = String(q).split(/[\s　]+/).map(plain).filter(Boolean);
  if (!words.length) return [];
  const hit = data.filter(s => { const h = haystack(s); return words.every(w => h.includes(w)); });
  const named = s => words.every(w => plain(s.name + s.nameLocal).includes(w)) ? 0 : 1;
  return hit.sort((a, b) => named(a) - named(b) || byNew(a, b));
}
function showSearch() {
  const page = state.page, off = page === 'detail', q = off ? '' : state.q || '';
  $('#searchbar').hidden = off;
  if (searchBox.value !== q) searchBox.value = q;
  const on = !!q.trim();
  results.hidden = !on; view.hidden = on;
  if (on) { $('#add').hidden = true; $('#tabs').hidden = true; $('#listbar')?.remove(); $('#cmpbar')?.remove(); }
  if (!on) { results.innerHTML = ''; return; }
  const found = findStores(q);
  results.innerHTML = found.length ? `<p class="ksum">找到 ${found.length} 筆</p>` + found.map(s => `<button type="button" class="found" data-found="${esc(s.id)}">${s.photoId ? `<img alt="" data-photo="${esc(s.photoId)}">` : '<span class="noimg">📍</span>'}<span><b>${s.black ? '<i class="btag">黑名單</i>' : s.avoid ? '<i class="btag">避開</i>' : ''}${esc(s.name)}</b><small>${esc([TABS[s.tab].label, chainOf(s) || [s.city, s.district].filter(Boolean).join(' '), ...(s.categories || []).slice(0, 3)].filter(Boolean).join('・'))}</small></span></button>`).join('')
    : '<p>找不到。換個名稱、地區或類型試試。</p>';
  results.insertAdjacentHTML('beforeend', blackSearchHtml(q));
  bindBlackSearch(q);
  results.querySelectorAll('[data-found]').forEach(b => b.onclick = () => go({page:'detail', id:b.dataset.found, seq:found.map(s => s.id)}));
  loadPhotos(results).catch(fail);
}
searchBox.oninput = () => {
  if (state.page === 'drafts') keepForms();
  const had = !!(state.q || '').trim();
  state.q = searchBox.value;
  if (had && !state.q.trim()) render(); else showSearch();
};

/* ---------- 電腦貼上截圖（Ctrl+V） ---------- */
let lastBox = null;
document.addEventListener('pointerdown', e => lastBox = e.target.closest('.mbox, .mat, [data-n], #edit'), true);
document.addEventListener('paste', e => {
  const files = [...(e.clipboardData?.items || [])].filter(i => i.kind === 'file' && i.type.startsWith('image/')).map(i => i.getAsFile()).filter(Boolean);
  if (!files.length || view.hidden) return;
  // 貼到最後點過的那一欄；沒點過就當成要分析的圖
  const at = e.target.closest?.('.mbox') || (lastBox?.isConnected ? lastBox : null);
  const scope = at?.closest('.mat') || at?.querySelector?.('.mat') || view;
  const input = at?.closest('[data-box=pic]') ? scope.querySelector('[data-addpics]') : scope.querySelector('[data-addshots]');
  if (!input) return toast('在新增或編輯頁才能貼上照片');
  if (input.closest('details:not([open])')) return toast('請先按「編輯」再貼上');
  e.preventDefault();
  const box = new DataTransfer();
  files.forEach(f => box.items.add(f));
  input.files = box.files;
  input.dispatchEvent(new Event('change'));
  toast(input.matches('[data-addshots]') ? `已貼到 ② 要分析的圖（${files.length} 張）` : `已貼上 ${files.length} 張`);
});

/* ---------- 重複資料 ---------- */
const pendingDups = () => dups.filter(p => p.every(id => data.some(x => x.id === id && inPref(x))));
let asking = false, sharing = false;
/* 打開 App 時提醒；正在新增或編輯時先不吵，存完再提醒 */
async function remindDups() {
  const n = pendingDups().length;
  if (!n || asking || sharing || $('#cover') || $('.modal') || $('.overlay')) return;
  if (['dups','add','settings'].includes(state.page) || (state.page === 'drafts' && openDrafts().length) || (state.page === 'detail' && view.querySelector('details[open]'))) return;
  asking = true;
  const go_ = await ask(`找到 ${n} 組可能重複的資料`, '去處理', '晚點再說');
  asking = false;
  if (go_) go({page:'dups'});
}
/* 後台沒有排程到的話，每個月第一次打開時補掃一次 */
async function monthlyDups() {
  if (!cfg.url || !data.length || dupAt.slice(0, 7) >= today().slice(0, 7)) return;
  try { await api('dupScan'); await refresh(); remindDups(); } catch {}
}
let hiddenAt = 0;
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
  if (!hiddenAt || Date.now() - hiddenAt < 60000 || !cfg.url) return;
  if (state.page === 'home') await refresh().catch(() => {});
  remindDups();
});
let dupWork = null;
/* 兩邊一樣、或只有一邊有的先打勾；不一樣的留給使用者選。照片和類型先全部保留 */
function preTick(c) {
  for (const side of ['n','o']) { c[side].pics.forEach(p => p.on = true); c[side].categories.forEach(t => t.on = true); }
  for (const k of cmpKeys(c.tab)) {
    if (k === 'photos' || k === 'categories') continue;
    if (k === 'limited') { if (c.n.limited.on || c.o.limited.on) c.on[k] = c.n.limited.on ? {n:true} : {o:true}; continue; }
    const x = String(c.n[k] || '').trim(), y = String(c.o[k] || '').trim();
    if (['items','note','transit','branches'].includes(k) && x && y) c.on[k] = x === y ? {n:true} : {n:true, o:true};
    else if (x && (!y || x === y)) c.on[k] = {n:true};
    else if (y && !x) c.on[k] = {o:true};
    else if (x && y && ['country','city','district','area','chain','addrName'].includes(k)) c.on[k] = {o:true};   // 縣市等預設維持原本的
  }
}
function dupsPage() {
  const pairs = pendingDups();
  if (!pairs.length) {
    view.innerHTML = '<p>重複資料都處理完了。</p><button class="btn main wide" id="dupHome">回到首頁</button>';
    $('#dupHome').onclick = goHome;
    return;
  }
  const [a, b] = pairs[0].map(id => data.find(x => x.id === id)), key = a.id + b.id, same = a.tab === b.tab;
  if (dupWork?.key !== key) dupWork = {key, keep: b.kai ? 'b' : 'a', c:null};
  const w = dupWork, surv = w.keep === 'a' ? a : b, other = surv === a ? b : a;
  if (!w.c || w.c.tab !== surv.tab) {
    const side = s => cmpValues(s, picsOf(s).map(id => ({id})));
    w.c = {tab:surv.tab, n:side(a), o:side(b), on:{}, cover:'', flag:false};
    preTick(w.c);
  }
  const c = w.c;
  view.innerHTML = `<p class="ksum">還有 ${pairs.length} 組</p>
    <div class="duptabs"><b class="${same ? 'blink' : ''}">${TABS[a.tab].label}</b><span></span><b class="${same ? 'blink' : ''}">${TABS[b.tab].label}</b></div>
    ${same || a.kai || b.kai ? '' : `<div class="box dupkeep">合併後留在：${['a','b'].map(k => `<label class="chk"><input type="radio" name="dkeep" value="${k}" ${w.keep === k ? 'checked' : ''}>${TABS[(k === 'a' ? a : b).tab].label}</label>`).join('')}</div>`}
    <p class="khint">要合併：勾選每一欄要保留哪一邊，再按「合併」。</p>
    <div class="box">${cmpHtml(c, 'dup')}</div>
    <div class="dupacts"><button class="btn main wide" data-dmerge>合併</button><button class="btn wide" data-dboth>兩邊都要留</button>
    <div class="row"><button class="btn" data-ddel="a">刪掉左邊</button><button class="btn" data-ddel="b">刪掉右邊</button></div>
    <button class="btn wide" data-dlater>晚點再說</button></div>`;
  const redraw = () => { const y = scrollY; render(); scrollTo(0, y); };
  const box = view.querySelector('[data-cmp]');
  bindCmp(box, c, redraw);
  if (c.flag) { const miss = cmpMissing(c); box.querySelectorAll('.crow').forEach(r => r.classList.toggle('miss', miss.includes(r.dataset.k))); }
  view.querySelectorAll('[name=dkeep]').forEach(r => r.onchange = () => { w.keep = r.value; redraw(); });
  const next = async msg => { dupWork = null; await refresh(); toast(msg); render(); scrollTo(0, 0); };
  view.querySelector('[data-dmerge]').onclick = e => busy(e.target, async () => {
    const has = k => ['n','o'].some(side => c.on[k]?.[side] && String(c[side][k]).trim());
    const show = () => { c.flag = true; const miss = cmpMissing(c); box.querySelectorAll('.crow').forEach(r => r.classList.toggle('miss', miss.includes(r.dataset.k))); setTimeout(scrollMiss, 50); };
    const lack = ['name','country'].find(k => !has(k));
    if (lack) { await ask(`${cmpLabel(c, lack)}還沒勾`, '好'); return show(); }
    if (cmpMissing(c).length && !await ask('還有沒勾到的，確定合併？', '是', '否')) return show();
    const r = cmpResult(c, surv, other);
    r.body.visited = !!(surv.visited || other.visited);
    r.body.visitedDate = surv.visitedDate || other.visitedDate || '';
    const stays = surv.stays?.length ? surv.stays : other.stays;
    if (stays?.length) r.body.stays = stays;
    await save(r.body, r.pics, r.cover, false, {drop:other.id});
    dropLocal([other.id]);
    await next('已合併');
  });
  view.querySelector('[data-dboth]').onclick = e => busy(e.target, async () => {
    await api('dupKeep', {ids:[a.id, b.id]});
    await next(same ? '好，以後不再問這兩筆' : `已記為存在${TABS[a.tab].label}與${TABS[b.tab].label}分類`);
  });
  view.querySelectorAll('[data-ddel]').forEach(btn => btn.onclick = () => busy(btn, async () => {
    const s = btn.dataset.ddel === 'a' ? a : b;
    if (s.kai) return toast('星野的館不能刪，請保留或合併到它');
    if (!await ask(`刪掉${btn.dataset.ddel === 'a' ? '左' : '右'}邊的「${s.name}」？`, '刪除', '取消')) return;
    await remove(s.id);
    await next('已刪除');
  }));
  view.querySelector('[data-dlater]').onclick = goHome;
  loadPhotos().catch(fail);
}

/* ---------- 分享併到正在編輯的那筆 ---------- */
let editing = null, snapshot = null, detailActions = null;
const EDIT_KEY = 'editing';
function keepEditing() {
  const now = snapshot?.();
  if (!now) return;
  editing = now;
  caches.open('drafts').then(c => c.put(EDIT_KEY, new Response(JSON.stringify(now)))).catch(() => {});
}
const dropEditing = () => caches.open('drafts').then(c => c.delete(EDIT_KEY)).catch(() => {});
function forgetEditing() { editing = null; dropEditing(); }
async function loadEditing() {
  try { const r = await (await caches.open('drafts')).match(EDIT_KEY); editing = r ? await r.json() : null; } catch { editing = null; }
  if (editing && Date.now() - editing.at > 30 * 60000) forgetEditing();
}
addEventListener('pagehide', keepEditing);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') keepEditing(); });
/* ---------- 左右滑：換到同一層的隔壁 ---------- */
const HOME_TABS = ['food','shop','sight','hotel','buy','trips'];
/* 首頁方格的排列順序 */
function tileList(tab) {
  const mine = data.filter(s => s.tab === tab && inPref(s));
  const rank = c => c === '台灣' ? 0 : c === '日本' ? 1 : 2, order = c => CHANNELS.indexOf(c);
  const lim = uniq(mine.filter(s => s.limited).map(s => s.country || '其他')).sort((a, b) => rank(a) - rank(b));
  const countries = uniq(mine.filter(s => !s.limited).map(s => s.country || '其他')).sort((a, b) => rank(a) - rank(b));
  return [...lim.map(country => ({limited:true, country, city:''})),
    ...countries.flatMap(country => uniq(mine.filter(s => (s.country || '其他') === country && !s.limited).flatMap(citiesOf)).sort((a, b) => order(a) - order(b)).map(city => ({limited:false, country, city})))];
}
/* 回傳 {items, at, patch}：同一層有哪些、現在第幾個、換過去要改什麼 */
function siblings() {
  const p = state.page, pick = (items, at, patch) => at < 0 ? null : {items, at, patch};
  if (p === 'home') return pick(HOME_TABS, HOME_TABS.indexOf(state.tab), tab => ({tab}));
  if (p === 'kai') return pick(['kai','noya'], ['kai','noya'].indexOf(state.brand || 'kai'), brand => ({brand}));
  if (p === 'detail') return state.seq && pick(state.seq, state.seq.indexOf(state.id), id => ({id, tab:data.find(x => x.id === id)?.tab || state.tab, added:false}));
  if (p === 'group' || p === 'trip') return state.keys && pick(state.keys, state.keys.indexOf(state.key), key => ({key}));
  if (p === 'list' && stack[stack.length - 1]?.page === 'chains') {
    const here = data.filter(s => s.tab === state.tab && inPref(s) && !s.limited && (s.country || '其他') === state.country && inCity(s, state.city));
    const chains = ['', ...chainList(state.city, state.country).filter(c => here.some(s => chainOf(s) === c))];
    return pick(chains, chains.indexOf(state.chain), chain => ({chain, f:noFilter()}));
  }
  if (p === 'list' || p === 'chains') {
    const tiles = tileList(state.tab);
    const at = tiles.findIndex(t => t.limited === !!state.limited && t.country === state.country && (t.limited || t.city === state.city));
    return pick(tiles, at, t => ({...t, chain:'', f:noFilter(), page: p === 'chains' && CHAINS[t.city] ? 'chains' : 'list'}));
  }
  return null;
}
function edgeNotice(text) {
  $('#edge')?.remove();
  const d = document.createElement('div');
  d.id = 'edge'; d.textContent = text;
  document.body.append(d);
  setTimeout(() => d.remove(), 2000);
}
function swipe(step) {
  const sib = siblings();
  if (!sib || sib.items.length < 1) return;
  const to = sib.at + step;
  if (to < 0) return edgeNotice('已到第一個');
  if (to >= sib.items.length) return edgeNotice('已到最後一個');
  $('#edge')?.remove();
  leaveDetail();
  Object.assign(state, {sel:null}, sib.patch(sib.items[to]));
  render(); scrollTo(0, 0);
}
{
  let from = null;
  const busyArea = 'input,textarea,select,.overlay,.modal,.cmp,.gallery,.pics,.chips,#cover,.kmap,svg.map,#results';
  addEventListener('touchstart', e => {
    from = null;
    if (e.touches.length !== 1 || e.target.closest(busyArea) || state.sel || view.querySelector('details[open] #edit') || $('#progress').hidden === false) return;
    const t = e.touches[0];
    from = [t.clientX, t.clientY, Date.now()];
  }, {passive:true});
  addEventListener('touchend', e => {
    if (!from) return;
    const t = e.changedTouches[0], dx = t.clientX - from[0], dy = t.clientY - from[1];
    const quick = Date.now() - from[2] < 700;
    from = null;
    if (quick && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.8) swipe(dx < 0 ? 1 : -1);
  }, {passive:true});
  addEventListener('touchcancel', () => from = null, {passive:true});
}

/* ---------- 編輯時頂端固定顯示原名＋中文名 ---------- */
const nameBar = document.createElement('div');
nameBar.id = 'namebar'; nameBar.hidden = true;
view.before(nameBar);
function updateNameBar() {
  const cards = view.hidden ? [] : state.page === 'detail' && state.edit ? [$('#edit')].filter(Boolean)
    : state.page === 'drafts' ? [...view.querySelectorAll('[data-n]')] : [];
  nameBar.hidden = !cards.length;
  const top = $('header').offsetHeight;
  nameBar.style.top = top + 'px';
  if (!cards.length) { document.documentElement.style.setProperty('--nb', '0px'); return; }
  let card = cards[0];
  for (const c of cards) if (c.getBoundingClientRect().top <= top + 90) card = c;
  const part = card.querySelector('.part') || card, good = part.hidden && card.querySelector('[data-g]');
  const val = sel => (good || part).querySelector(sel)?.value.trim() || '';
  const name = val(good ? '[data-gf=name]' : '[name=name]');
  let local = val(good ? '[data-gf=nameLocal]' : '[name=nameLocal]');
  if (local === name || (!good && part.querySelector('[data-orig]')?.hidden)) local = '';
  const html = `${local ? `<small>${esc(local)}</small>` : ''}<b>${esc(name)}</b>`;
  if (nameBar.innerHTML !== html) nameBar.innerHTML = html;
  document.documentElement.style.setProperty('--nb', nameBar.offsetHeight + 'px');
}
let nameTick = 0;
const nameSoon = () => { nameTick ||= requestAnimationFrame(() => { nameTick = 0; updateNameBar(); }); };
addEventListener('scroll', nameSoon, {passive:true});
view.addEventListener('input', nameSoon);
new MutationObserver(nameSoon).observe(view, {childList:true, subtree:true, attributes:true, attributeFilter:['hidden']});

/* ---------- 啟動 ---------- */
function stepBack() { if (state.page === 'drafts') keepForms(); back(); }
// 左上角箭頭和手機的「上一頁」走同一條路，一次退一步，不會直接跳出 App
$('#back').onclick = () => history.state?.d ? history.back() : stepBack();
addEventListener('popstate', e => {
  if (stack.length) stepBack();
  else if (e.state?.d) history.back();   // 已經在首頁，跳過用不到的紀錄
});
$('#gear').onclick = () => { state.q = ''; if (state.page === 'settings') return showSearch(); if (state.page === 'drafts') keepForms(); go({page:'settings'}); };
$('#add').onclick = openAdd;
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => { state.tab = b.dataset.tab; state.sel = null; render(); });

/* 分享進來的內容一批一批排隊，處理完才清掉 */
async function sharedBatches() {
  const batches = new Map();
  try {
    const c = await caches.open('shared');
    for (const k of await c.keys()) {
      const name = k.url.split('/').pop(), dot = name.indexOf('.');
      const id = dot < 0 ? '0' : name.slice(0, dot), part = dot < 0 ? name : name.slice(dot + 1);
      if (!batches.has(id)) batches.set(id, {id, files:[], text:'', keys:[]});
      const b = batches.get(id), r = await c.match(k);
      b.keys.push(k.url);
      if (part === 'text') b.text = await r.text();
      else { const blob = await r.blob(); b.files.push(new File([blob], decodeURIComponent(r.headers.get('x-name') || ''), {type:blob.type})); }
    }
  } catch {}
  return [...batches.values()].sort((a, b) => a.id.localeCompare(b.id));
}
async function dropShared(keys) { try { const c = await caches.open('shared'); for (const k of keys) await c.delete(k); } catch {} }
/* 只算「失敗」次數：邊分析邊再分享造成的重開不算。失敗三次的就不再自動重試 */
async function countFail(keys) {
  const fails = store.get('fails', {}), n = (fails[keys[0]] || 0) + 1;
  store.set('fails', {...fails, [keys[0]]: n});
  if (n >= 3) await dropShared(keys);
}
/* 回傳 true＝併進現有的那筆（或這次先不處理），false＝當成新的一筆 */
async function shareInto(b) {
  keepEditing();
  const rec = editing && Date.now() - editing.at < 30 * 60000 && data.find(x => x.id === editing.id);
  const targets = [...(rec ? [{rec, name:rec.name}] : []), ...openDrafts().map(d => ({d, name:draftName(d)}))];
  let t = null;
  if (targets.length) t = targets[await choose('這次分享的要放哪裡？', [...targets.map(t => '補充：' + t.name), '另外新增一筆'])];
  const direct = b.files.length && await choose(t ? `要怎麼放進「${t.name}」？` : '這張照片要怎麼處理？', ['只存照片', 'AI 分析']) === 0;
  if (!t) {
    if (!direct) return false;
    await addBlank(b);
    return true;
  }
  let addPhotos;
  if (t.rec) {
    if (state.page !== 'detail' || state.id !== t.rec.id) {
      const keep = editing;
      go({page:'detail', tab:t.rec.tab, id:t.rec.id});
      editing = keep; detail(); await loadPhotos();
    }
    addPhotos = () => detailActions.photos(b.files);
  } else {
    if (state.page !== 'drafts') go({page:'drafts'}); else keepForms();
    addPhotos = async () => {
      for (const f of b.files) t.d.pics.push({b64: await fileJpeg(f), added:true, on:true});
      t.d.texts ||= [];
      [t.d.s, ...(t.d.goods || [])].forEach(o => o.stale = true);   // 合併比對畫面也要看得到新照片
      redrawDrafts(); await loadPhotos(); toast('照片加好了，按「儲存」才會存', 6000);
    };
  }
  let done = false;
  const viaPhotos = async () => { await addPhotos(); done = true; };
  if (direct) await viaPhotos();
  else if (t.rec) done = await detailActions.supplement(b.files, b.text, viaPhotos) || done;
  else {
    keepForms();
    for (const f of b.files) t.d.pics.push(await shotPic(f));
    (t.d.texts ||= []).push(...(b.text ? [newText(b.text)] : []));
    render();
    const el = view.querySelector(`[data-n="${drafts.indexOf(t.d)}"]`);
    // 讀不到時可改成只存照片：把圖移到 ①
    done = await supplementDraft(el, t.d, async shots => { shots.forEach(p => p.shot = false); redrawDrafts(); done = true; }) || done;
  }
  // AI 讀不到又沒改放照片：留著下次再問，失敗三次就丟掉
  if (!done) { await countFail(b.keys); return true; }
  if (t.rec) keepEditing(); else await keepDrafts(false);
  await dropShared(b.keys);
  return true;
}
/* 只存照片又是新的一筆：開一張空白的確認框，照片放好 */
async function addBlank(b) {
  if (state.page !== 'drafts') { if (state.page !== 'add') openAdd(); drafts = openDrafts(); failures = []; } else keepForms();
  const pics = [];
  for (const f of b.files) pics.push({b64: await fileJpeg(f), added:true, on:true});
  drafts.push(makeDraft(blank(), pics));
  await keepDrafts(false);
  await dropShared(b.keys);
  if (state.page === 'drafts') render(); else go({page:'drafts'});
  await loadPhotos();
  view.querySelector(`[data-n="${drafts.length - 1}"]`)?.scrollIntoView();
  toast('照片放好了，填完按「確認儲存」', 6000);
}
/* 分享進來只有圖片網址時把圖抓回來；抓不到回 false，整件事就到此為止 */
async function grabImage(b) {
  const url = !b.files.length && (b.text.match(/https?:\/\/\S+/) || [''])[0];
  if (!url) return true;
  const failed = () => ask('抓不到這張圖。\n請改用「下載圖片」或截圖再分享一次。', '知道了');
  progress('抓取分享的圖片');
  try {
    const img = await api('fetchImage', {url});
    if (img?.fail) { progress(''); await dropShared(b.keys); await failed(); return false; }
    if (img) {
      const blob = await (await fetch(`data:${img.type};base64,${img.b64}`)).blob();
      b.files = [new File([blob], '', {type:img.type})];
      b.text = '';
    }
  } catch (e) {
    // 連線問題：是圖片的話先留著，下次再抓
    if (/imgurl=|images\.app\.goo\.gl|gstatic\.com|\.(jpe?g|png|webp)(\?|$)/i.test(url)) { progress(''); await ask(`抓不到這張圖（${e.message}）。\n請檢查網路，或改用截圖再分享一次。`, '知道了'); return false; }
  } finally { progress(''); }
  return true;
}
async function takeShared(batches) {
  for (const b of batches) {
    if (!await grabImage(b)) continue;
    if (!await shareInto(b)) {
      if (state.page !== 'drafts') { if (state.page !== 'add') openAdd(); drafts = openDrafts(); failures = []; }
      const jobs = await jobsFrom(b.files, b.text, '分享的內容');
      jobs.forEach(j => j.keys = b.keys);
      await analyze(jobs);
    }
  }
}

(async () => {
  const shared = new URLSearchParams(location.search).has('shared');
  if (shared) history.replaceState(null, '', location.pathname);
  drafts = await loadDrafts();
  draftsReady = true;
  await loadEditing();
  const batches = await sharedBatches();
  const resume = drafts.length > 0 && !batches.length;
  if (drafts.length) { stack.push({...state}); state.page = 'drafts'; }
  render();
  if (resume) toast('已還原還沒儲存的資料', 5000);
  // 從「分享」進來就直接處理；有沒存完的也直接接著做，不放開場動畫
  if (!shared && !drafts.length && !batches.length) showCover(
    () => { goHome(); openAdd(); },
    () => { goHome(); setTimeout(remindDups, 300); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (cfg.url) await refresh().catch(fail);
  sharing = true;
  await takeShared(batches).catch(fail);
  sharing = false;
  if (!batches.length) forgetEditing();
  remindDups();
  monthlyDups();
})();
$('#blackGo').onclick = () => { if (state.page === 'black') return; if (state.page === 'drafts') keepForms(); state.q = ''; Object.assign(blackView, {q:'', n:50}); go({page:'black'}); };
