/* 三欄資料（①保存照片 ②給 AI 的圖 ③文字）和條列內容的工具 */
const IHEAD = /^\s*【[^】]*】\s*$/;
const unbullet = l => String(l || '').replace(/^\s*(?:[・•●▪‧\-*]\s*|\d{1,2}[.、)）]\s+)/, '').trim();
const textLines = t => String(t || '').split('\n').map(unbullet).filter(Boolean);
const lineKey = l => String(l || '').toLowerCase().replace(/[\s・•。，,、．.！!；;（）()]/g, '');
const dishOf = l => String(l || '').split(/[：:]/)[0];

/* 分成 [{h:小標, rows:[]}] */
function groups(list, textOf) {
  const out = [{h:'', rows:[]}];
  for (const x of list) {
    const t = String(textOf(x)).trim();
    if (IHEAD.test(t)) out.push({h:t, head:x, rows:[]});
    else out.at(-1).rows.push(x);
  }
  return out;
}
/* 往後補充：併到同一個小標底下，重複的不再加；原本的內容和順序不動 */
function mergeRows(have, add, textOf, same, intoFirst) {
  const out = groups(have, textOf);
  for (const g of groups(add, textOf)) {
    for (const row of g.rows) {
      const old = out.flatMap(o => o.rows).find(x => same(x, row));
      if (old !== undefined) continue;
      let to = out.find(o => o.h === g.h);
      // 新菜色沒寫小標：放進原本的第一組，不要跑到小標上面
      if (intoFirst && !g.h && !out[0].rows.length && out[1]) to = out[1];
      if (!to) { to = {h:g.h, head:g.head, rows:[]}; out.push(to); }
      to.rows.push(row);
    }
  }
  return out.flatMap(o => [...(o.h ? [o.head] : []), ...o.rows]);
}
const mergeNote = (a, b) => mergeRows(String(a || '').split('\n').filter(l => l.trim()), textLines(b), x => x, (x, y) => lineKey(unbullet(x)) === lineKey(y)).join('\n');
function mergeItems(have, add) {
  const list = (have || []).map(i => ({...i}));
  // 原本只有菜名、新資料多了原因：把原因補上
  for (const n of add || []) {
    const o = list.find(o => lineKey(dishOf(o.name)) === lineKey(dishOf(n.name)));
    if (o && dishOf(o.name) === o.name && dishOf(n.name) !== n.name) { o.name = n.name; o.ja = o.ja || n.ja; }
  }
  return mergeRows(list, add || [], i => i.name, (x, y) => lineKey(dishOf(x.name)) === lineKey(dishOf(y.name)), true);
}
/* 「菜名：原因」的原文要接在菜名後面 */
function itemText(i) {
  const at = i.name.search(/[：:]/), ja = i.ja ? `<small>（${linkify(i.ja)}）</small>` : '';
  return at < 0 ? linkify(i.name) + ja : linkify(i.name.slice(0, at)) + ja + linkify(i.name.slice(at));
}
function noteHtml(note) {
  const lines = textLines(note);
  if (!lines.length) return '';
  return `<div class="note">${lines.map(l => IHEAD.test(l) ? `<p class="ihead">${esc(l)}</p>` : `<p class="line">・${linkify(l)}</p>`).join('')}</div>`;
}

/* ---------- 照片與文字 ---------- */
const srcAttr = p => p.b64 ? `src="data:image/jpeg;base64,${p.b64}"` : `alt="" data-photo="${esc(p.id)}"`;
const isShot = p => !!p.shot;
const picsFrom = s => picsOf(s).map(id => { const m = (s.shots || []).find(x => x.id === id); return m ? {id, shot:true, done:!!m.done} : {id}; });
const textsFrom = s => (s.texts || []).map(t => ({...t}));
const newText = (text, name = '') => ({name, text, preview: text.replace(/\s+/g, ' ').slice(0, 80), done:false});
/* 要保存的分析圖：寬度最多 1080，長截圖整張留著 */
async function shotPic(file) {
  const img = await loadImage(file), W = img.naturalWidth, H = img.naturalHeight, long = H / W > LONG;
  return {b64: toJpeg(img, long ? Math.min(16000, H, Math.round(H * Math.min(1, 1080 / W))) : 1600), shot:true, done:false, added:true};
}
const b64Blob = async b64 => (await fetch('data:image/jpeg;base64,' + b64)).blob();
/* 打在框框裡還沒按「加入」的字也算一份 */
function takeTyped(h) {
  const t = String(h.typed || '').trim();
  if (t) (h.texts ||= []).push(newText(t));
  h.typed = '';
}

function tileHtml(h, p, i, list) {
  const at = list.indexOf(i), off = p.del || p.nokeep;
  return `<div class="picbox ${p.del ? 'del' : i === h.cover && !p.nokeep ? 'cover' : ''}"><div class="picwrap"><img ${srcAttr(p)}>
  <button type="button" class="picx" data-rm="${i}" aria-label="${p.del ? '復原這張' : '刪除這張'}">${p.del ? '↺' : '✕'}</button></div>
  ${p.shot ? `<span class="state ${p.done ? 'ok' : ''}">${p.done ? '已分析' : '未分析'}</span>` : ''}
  ${p.shot && !p.id ? `<label class="nokeep"><input type="checkbox" data-nokeep="${i}" ${p.nokeep ? 'checked' : ''}>不保存</label>` : ''}
  <button type="button" class="picset" data-cover="${i}" ${off ? 'disabled' : ''}>${!off && i === h.cover ? '✓ 縮圖' : '設為縮圖'}</button>
  <button type="button" class="picset piccrop" data-crop="${i}" ${p.del ? 'disabled' : ''}>✂ 裁剪</button>
  ${list.length > 1 ? `<div class="picmove"><button type="button" data-mv="${i}" data-to="-1" ${at ? '' : 'disabled'} aria-label="往前移">◀ 前移</button><button type="button" data-mv="${i}" data-to="1" ${at < list.length - 1 ? '' : 'disabled'} aria-label="往後移">後移 ▶</button></div>` : ''}</div>`;
}
const textHtml = (t, i) => `<div class="txt ${t.del ? 'del' : ''}"><span>${t.name ? `<b>${esc(t.name)}</b> ` : ''}${esc(t.preview || '')}</span><em class="${t.done ? 'ok' : ''}">${t.done ? '已分析' : '未分析'}</em><button type="button" data-rmtext="${i}" aria-label="${t.del ? '復原這段文字' : '刪除這段文字'}">${t.del ? '↺' : '✕'}</button></div>`;
const undoStore = new WeakMap();
/* opt.tidy：確認頁、編輯頁才有「整理整張」；opt.noPics：合併比對中，照片在比對區挑 */
function matHtml(h, opt = {}) {
  h.pics ||= []; h.texts ||= [];
  const list = shot => h.pics.map((p, i) => i).filter(i => isShot(h.pics[i]) === shot);
  const box = (shot, title, hint, add) => `<div class="mbox" data-box="${shot ? 'shot' : 'pic'}"><b>${title}</b><small>${hint}</small>
    <div class="pics">${list(shot).map(i => tileHtml(h, h.pics[i], i, list(shot))).join('')}</div>${add}</div>`;
  const file = (attr, id) => `<label class="btn addbtn">${attr === 'data-addshots' ? '＋ 圖片' : '＋ 照片'}<input type="file" ${id} ${attr} accept="image/*" multiple hidden></label>`;
  return `<div class="photos mat">
  ${opt.noPics ? '' : box(false, '① 保存照片', '只存不分析', file('data-addpics', ''))
    + box(true, '② 給 AI 分析的圖', '可多張', file('data-addshots', opt.add ? 'id="files"' : ''))}
  <div class="mbox" data-box="text"><b>③ 文字</b><small>貼上，或選 .txt／.md 檔</small>${h.texts.map(textHtml).join('')}
    <textarea data-stext ${opt.add ? 'id="text"' : ''} rows="3" placeholder="貼網址或文字">${esc(h.typed || '')}</textarea>
    <div class="row"><button type="button" class="btn" data-addtext>＋ 加這段</button><label class="btn addbtn">＋ 選檔案<input type="file" data-addfile accept=".txt,.md,text/plain,text/markdown" multiple hidden></label></div></div>
  <div class="row airow"><button type="button" class="btn main" ${opt.add ? 'id="go"' : ''} data-sgo>分析新資料</button>
  ${opt.add ? '' : `<button type="button" class="btn" data-tidy>整理整張</button><button type="button" class="btn" data-undo ${undoStore.has(h) ? '' : 'disabled'}>復原上一次 AI</button>`}</div></div>`;
}
/* hooks: {analyze, tidy, undo} */
function bindMat(root, h, opt = {}, hooks = {}) {
  const box = root.querySelector('.mat');
  if (!box) return;
  const redraw = () => { const made = document.createElement('div'); made.innerHTML = matHtml(h, opt); const next = made.firstElementChild; box.replaceWith(next); bindMat(next.parentElement, h, opt, hooks); loadPhotos(next).catch(fail); };
  const usable = p => p && !p.del && !p.nokeep;
  const fixCover = () => { if (!usable(h.pics[h.cover])) { const n = h.pics.findIndex(usable); if (n >= 0) h.cover = n; } };
  const each = (sel, fn) => box.querySelectorAll(sel).forEach(fn);
  each('[data-cover]', b => b.onclick = () => { h.cover = +b.dataset.cover; h.picked = true; redraw(); });
  // ✕ 只是做記號，按儲存才真的刪
  each('[data-rm]', b => b.onclick = () => { const p = h.pics[+b.dataset.rm]; p.del = !p.del; fixCover(); redraw(); });
  each('[data-nokeep]', b => b.onchange = () => { h.pics[+b.dataset.nokeep].nokeep = b.checked; fixCover(); redraw(); });
  each('[data-crop]', b => b.onclick = async () => {
    const i = +b.dataset.crop, p = h.pics[i], img = b.closest('.picbox').querySelector('img');
    if (!img.getAttribute('src')) return toast('照片還沒載好，稍等一下');
    const b64 = await cropDialog(img.src);
    if (!b64) return;
    const made = {b64, added:true, shot:p.shot, done:p.done, nokeep:p.nokeep};
    if (p.b64) h.pics[i] = made;
    else {
      p.del = true;
      h.pics.splice(i, 0, made);
      if (h.cover > i) h.cover++;
    }
    redraw();
  });
  each('[data-mv]', b => b.onclick = () => {
    const i = +b.dataset.mv, step = +b.dataset.to, cover = h.pics[h.cover];
    let j = i + step;
    while (h.pics[j] && isShot(h.pics[j]) !== isShot(h.pics[i])) j += step;
    if (!h.pics[j]) return;
    [h.pics[i], h.pics[j]] = [h.pics[j], h.pics[i]];
    h.cover = Math.max(0, h.pics.indexOf(cover));
    redraw();
  });
  const add = async (input, shot) => {
    try { for (const f of input.files) h.pics.push(shot ? await shotPic(f) : {b64: await fileJpeg(f), added:true}); fixCover(); redraw(); } catch (e) { fail(e); }
  };
  each('[data-addpics]', el => el.onchange = () => add(el, false));
  each('[data-addshots]', el => el.onchange = () => add(el, true));
  const area = box.querySelector('[data-stext]');
  area.oninput = () => h.typed = area.value;
  box.querySelector('[data-addtext]').onclick = () => { h.typed = area.value; if (!h.typed.trim()) return toast('先貼上文字或網址'); takeTyped(h); redraw(); };
  box.querySelector('[data-addfile]').onchange = async e => {
    try { for (const f of e.target.files) { const t = (await f.text()).trim(); if (t) h.texts.push(newText(t, f.name)); else toast(f.name + ' 是空的'); } redraw(); } catch (err) { fail(err); }
  };
  each('[data-rmtext]', b => b.onclick = () => { const t = h.texts[+b.dataset.rmtext]; if (!t.id && !t.del) h.texts.splice(+b.dataset.rmtext, 1); else t.del = !t.del; redraw(); });
  const run = (sel, fn) => each(sel, b => b.onclick = () => { h.typed = area.value; return busy(b, fn); });
  run('[data-sgo]', () => hooks.analyze());
  run('[data-tidy]', () => hooks.tidy());
  run('[data-undo]', () => hooks.undo());
}
