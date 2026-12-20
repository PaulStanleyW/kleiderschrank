(function () {
'use strict';

const NS = 'http://www.w3.org/2000/svg';
const $ = s => document.querySelector(s);
const CANVAS_W = 480, CANVAS_H = 730;

const state = {
  cat: 'oberteile', sub: null, occ: null, q: '',
  items: [], itemMap: new Map(), outfits: [],
  layout: [], sel: null, pop: new Set(), name: 'Neues Outfit', outfitId: null, bg: null
};

/* ---------- Hilfsfunktionen ---------- */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const catOf = id => CATS.find(c => c.id === id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let appScale = 1;
function fit() {
  const a = $('#app');
  appScale = Math.min(innerWidth / 1400, innerHeight / 900);
  a.style.transform = 'scale(' + appScale + ')';
  a.style.left = ((innerWidth - 1400 * appScale) / 2) + 'px';
  a.style.top = ((innerHeight - 900 * appScale) / 2) + 'px';
}
addEventListener('resize', fit); fit();

let toastTimer;
function toast(msg, ms) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), ms || 2600);
}

/* ---------- Bilder / Darstellung eines Teils ---------- */
const urls = new Map();
function srcOf(item) {
  if (!urls.has(item.id)) urls.set(item.id, URL.createObjectURL(item.blob));
  return urls.get(item.id);
}
function dropUrl(id) { if (urls.has(id)) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); } }

function visual(item) {
  if (item.kind === 'svg') {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 100 100');
    s.style.color = item.color;
    const u = document.createElementNS(NS, 'use');
    u.setAttribute('href', '#' + item.svg);
    s.appendChild(u);
    return s;
  }
  const i = new Image(); i.src = srcOf(item); i.draggable = false; i.alt = item.name;
  return i;
}

/* ---------- Bogenmenü ---------- */
const tip = $('#tip');
function showTip(el, text) {
  tip.textContent = text; tip.style.display = 'block';
  tip.style.left = (el.offsetLeft + el.offsetWidth / 2) + 'px';
  tip.style.top = (el.offsetTop - 6) + 'px';
}
const hideTip = () => { tip.style.display = 'none'; };

// Spalte mit runden Knöpfen, leicht gebogen, mit Beschriftung (am iPad gibt es keine Tooltips)
function column(host, list, x, size, animate) {
  const n = list.length, gap = Math.min(88, 870 / n);
  list.forEach((it, i) => {
    const t = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
    const cx = x + 26 * (1 - t * t), cy = 440 + (i - (n - 1) / 2) * gap;
    const sz = it.sel ? size + 8 : size;
    const d = document.createElement('div');
    d.className = 'rb' + (it.sel ? ' sel' : '') + (animate ? ' in' : '');
    if (animate) d.style.setProperty('--i', i);
    d.style.cssText = `left:${cx - sz / 2}px;top:${cy - sz / 2}px;width:${sz}px;height:${sz}px`;
    d.innerHTML = `<svg><use href="#${it.icon}"/></svg><span class="lb">${esc(it.label || it.name)}</span>`;
    d.addEventListener('click', it.onClick);
    host.appendChild(d);
  });
}

function renderArcs() {
  const host = $('#arcs'); host.innerHTML = '';
  const cat = catOf(state.cat);
  column(host, CATS.map(c => ({
    name: c.name, icon: c.icon, color: c.color, sel: c.id === state.cat,
    onClick: () => { state.cat = c.id; state.sub = null; renderAll(); }
  })), 622, 62);
  const subs = subsOf(state.cat);
  if (subs.length) {
    column(host, subs.map(s => ({
      name: s, icon: SUBICON[s] || cat.icon, color: cat.color, sel: state.sub === s,
      onClick: () => { state.sub = state.sub === s ? null : s; renderAll(); }
    })), 748, 66, true);
  }
}

/* ---------- Panel: Tabs, Titel, Raster ---------- */
function renderTabs() {
  const host = $('#tabs'); host.innerHTML = '';
  OCCASIONS.forEach((o, i) => {
    const d = document.createElement('div');
    d.className = 'tab' + (state.occ === o.id ? ' on' : '');
    d.style.left = (13 + i * 61) + 'px';
    d.innerHTML = `<svg viewBox="0 0 32 32">${o.svg}</svg>`;
    d.addEventListener('click', () => { state.occ = state.occ === o.id ? null : o.id; renderTabs(); renderGrid(true); renderTitle(); });
    d.addEventListener('mouseenter', () => { tip.textContent = o.name; tip.style.display = 'block'; tip.style.left = (876 + 2 + d.offsetLeft + 26) + 'px'; tip.style.top = (76 + 12 - 4) + 'px'; });
    d.addEventListener('mouseleave', hideTip);
    host.appendChild(d);
  });
  const ar = $('#tabArrow');
  const idx = OCCASIONS.findIndex(o => o.id === state.occ);
  ar.style.display = idx >= 0 ? 'block' : 'none';
  if (idx >= 0) ar.style.left = (13 + idx * 61 + 19) + 'px';
}

function renderTitle() {
  const cat = catOf(state.cat);
  let t = state.cat === 'alle' ? 'Alle Teile' : cat.name;
  if (state.sub) t += ` <small>· ${esc(state.sub)}</small>`;
  else if (state.occ) t += ` <small>· ${esc(OCCASIONS.find(o => o.id === state.occ).name)}</small>`;
  const pt = $('#ptitle'); pt.innerHTML = t;
  pt.classList.remove('flash'); void pt.offsetWidth; pt.classList.add('flash');
}

function matches(it) {
  if (state.cat !== 'alle' && it.cat !== state.cat) return false;
  if (state.sub && it.sub !== state.sub) return false;
  if (state.occ && !(it.occ || []).includes(state.occ)) return false;
  if (state.q && !it.name.toLowerCase().includes(state.q.toLowerCase())) return false;
  return true;
}

const ICON_EDIT = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M4 20l1-5L16 4l4 4L9 19z"/></svg>';
const ICON_DEL = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>';

// Nur die Markierung "liegt auf der Leinwand" aktualisieren (statt alle Kacheln neu zu bauen)
function markGrid() {
  const on = new Set(state.layout.map(l => l.itemId));
  document.querySelectorAll('#grid .tile[data-id]').forEach(t => t.classList.toggle('on', on.has(t.dataset.id)));
}

function renderGrid(anim) {
  const g = $('#grid'); g.innerHTML = '';
  const add = document.createElement('div');
  add.className = 'tile add';
  add.innerHTML = '<div><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="4"/></svg>Neues Teil<br>hochladen</div>';
  add.addEventListener('click', () => openItemModal(null));
  g.appendChild(add);

  const onCanvas = new Set(state.layout.map(l => l.itemId));
  const list = state.items.filter(matches).sort((a, b) => (b.created || 0) - (a.created || 0));
  list.forEach((it, idx) => {
    const t = document.createElement('div');
    t.className = 'tile' + (onCanvas.has(it.id) ? ' on' : '') + (anim ? ' anim' : '');
    if (anim) t.style.setProperty('--i', Math.min(idx, 14));
    t.dataset.id = it.id;
    // Auf Touch-Geräten (iPad) fügt Antippen hinzu; Drag & Drop würde das Scrollen stören
    t.draggable = !matchMedia('(hover: none)').matches;
    const w = document.createElement('div'); w.className = 'it'; w.appendChild(visual(it));
    t.appendChild(w);
    t.insertAdjacentHTML('beforeend', `<span class="nm">${esc(it.name)}</span><div class="tb"><button title="Bearbeiten">${ICON_EDIT}</button><button class="d" title="Löschen">${ICON_DEL}</button></div>`);
    const [be, bd] = t.querySelectorAll('.tb button');
    be.addEventListener('click', e => { e.stopPropagation(); openItemModal(it); });
    bd.addEventListener('click', e => { e.stopPropagation(); deleteItem(it); });
    t.addEventListener('click', () => toggleOnCanvas(it));
    t.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', it.id); e.dataTransfer.effectAllowed = 'copy'; });
    g.appendChild(t);
  });
  if (!list.length) {
    const e = document.createElement('div'); e.className = 'empty';
    e.innerHTML = state.items.length ? 'Hier ist noch nichts.<br>Lade ein neues Teil hoch oder ändere den Filter.' : 'Noch keine Teile.<br>Lade dein erstes Foto hoch!';
    g.appendChild(e);
  }
}

$('#filter').addEventListener('input', e => { state.q = e.target.value; renderGrid(); });

/* ---------- Canvas: Teile platzieren ---------- */
const layerEl = $('#layer'), selEl = $('#sel'), canvasEl = $('#canvas');
const findL = id => state.layout.find(l => l.uid === id);
const itemH = (L, item) => L.w / ((item && item.ar) || 1);

function nextZ(rank) {
  const inBand = state.layout.filter(l => Math.floor(l.z / 1000) === rank).map(l => l.z % 1000);
  return rank * 1000 + (inBand.length ? Math.max(...inBand) + 1 : 1);
}

function addToCanvas(item, cx, cy) {
  const slot = slotOf(item);
  const w = slot.w, h = w / (item.ar || 1);
  const L = {
    uid: uid(), itemId: item.id, w, rot: 0, flip: false, z: nextZ(slot.rank),
    x: cx != null ? cx - w / 2 : slot.cx - w / 2,
    y: cy != null ? cy - h / 2 : slot.y
  };
  state.layout.push(L);
  state.sel = L.uid; state.pop.add(L.uid);
  changed();
}

function toggleOnCanvas(item) {
  const present = state.layout.filter(l => l.itemId === item.id);
  if (present.length) {
    state.layout = state.layout.filter(l => l.itemId !== item.id);
    if (!findL(state.sel)) state.sel = null;
    changed();
  } else addToCanvas(item);
}

function styleEl(el, L, item) {
  el.style.left = L.x + 'px'; el.style.top = L.y + 'px';
  el.style.width = L.w + 'px'; el.style.height = itemH(L, item) + 'px';
  el.style.zIndex = L.z;
  el.style.transform = `rotate(${L.rot}deg) scaleX(${L.flip ? -1 : 1})`;
  if (el.lk) { el.lk.style.left = (L.x + L.w - 24) + 'px'; el.lk.style.top = (L.y - 4) + 'px'; }
}

function renderLayoutInto(host, layout) {
  host.innerHTML = '';
  layout.forEach(L => {
    const item = state.itemMap.get(L.itemId); if (!item) return;
    const el = document.createElement('div'); el.className = 'ci'; el.dataset.uid = L.uid;
    el.appendChild(visual(item));
    if (L.locked && host === layerEl) {
      // eigene Ebene, damit das Schloss nicht hinter anderen Teilen verschwindet
      el.lk = document.createElement('span'); el.lk.className = 'lk'; el.lk.innerHTML = lockIcon(true);
    }
    styleEl(el, L, item);
    host.appendChild(el);
    if (el.lk) host.appendChild(el.lk);
  });
}

function renderSel() {
  const L = findL(state.sel);
  const tools = $('#tools');
  if (!L) { selEl.style.display = 'none'; tools.classList.remove('on'); return; }
  const item = state.itemMap.get(L.itemId);
  selEl.style.display = 'block';
  selEl.style.left = L.x + 'px'; selEl.style.top = L.y + 'px';
  selEl.style.width = L.w + 'px'; selEl.style.height = itemH(L, item) + 'px';
  selEl.style.transform = `rotate(${L.rot}deg)`;
  tools.classList.add('on');
  const lb = tools.querySelector('[data-act=lock]');
  lb.classList.toggle('on', !!L.locked);
  lb.innerHTML = lockIcon(!!L.locked);
}

function lockIcon(closed) {
  return `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="${closed ? 'M8 11V7a4 4 0 0 1 8 0v4' : 'M8 11V7a4 4 0 0 1 7.5-2'}"/></svg>`;
}

/* ---------- Hintergrundfarbe ---------- */
const BG_COLORS = [[null, 'Standard'], ['#ffffff', 'Weiß'], ['#e6e6e6', 'Hellgrau'], ['#9a9a9a', 'Grau'], ['#1c1c1c', 'Schwarz'],
  ['#f3e9dc', 'Creme'], ['#f6c9d8', 'Rosa'], ['#bfe3f5', 'Hellblau']];
const bgBox = $('#bgpick');
BG_COLORS.forEach(([col, name]) => {
  const b = document.createElement('button'); b.className = 'sw' + (col ? '' : ' glass'); b.title = name; b.dataset.c = col || '';
  if (col) b.style.background = col;
  b.addEventListener('click', () => { state.bg = col; changed(); });
  bgBox.appendChild(b);
});
const bgCustom = document.createElement('label'); bgCustom.className = 'sw rainbow'; bgCustom.title = 'Eigene Farbe';
bgCustom.innerHTML = '<input type="color" value="#ffffff">';
bgCustom.querySelector('input').addEventListener('input', e => { state.bg = e.target.value; changed(); });
bgBox.appendChild(bgCustom);
function isLight(hex) {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) > 160;
}
function applyBg() {
  const bg = state.bg;
  canvasEl.style.background = bg || '';
  canvasEl.classList.toggle('hasbg', !!bg);
  canvasEl.classList.toggle('light', !!bg && isLight(bg));
  bgBox.querySelectorAll('.sw[data-c]').forEach(b => b.classList.toggle('on', (b.dataset.c || null) === bg));
  bgCustom.classList.toggle('on', !!bg && !BG_COLORS.some(([c]) => c === bg));
}

function renderCanvas() {
  applyBg();
  renderLayoutInto(layerEl, state.layout);
  let n = 0;
  state.pop.forEach(id => { const el = layerEl.querySelector(`[data-uid="${id}"]`); if (el) { el.style.setProperty('--i', n++); el.classList.add('pop'); } });
  state.pop.clear();
  renderSel();
  $('#hint').style.display = state.layout.length ? 'none' : 'block';
}

/* ---------- Zurück / Wiederherstellen ---------- */
let past = [], future = [], current = null;
const snapshot = () => JSON.stringify({ layout: state.layout, name: state.name, outfitId: state.outfitId, bg: state.bg });
function remember() {
  const now = snapshot();
  if (current !== null && now !== current) {
    past.push(current); future = [];
    if (past.length > 60) past.shift();
  }
  current = now;
  markHistory();
}
function markHistory() {
  $('#undo').classList.toggle('off', !past.length);
  $('#redo').classList.toggle('off', !future.length);
}
function travel(from, to) {
  while (from.length) {
    to.push(current);
    const s = JSON.parse(from.pop());
    s.layout = s.layout.filter(l => state.itemMap.has(l.itemId)); // inzwischen gelöschte Teile nicht zurückholen
    state.layout = s.layout; state.outfitId = s.outfitId; state.bg = s.bg; state.sel = null; setName(s.name);
    const before = to[to.length - 1];
    current = snapshot();
    if (current !== before) break;
    to.pop(); // Schritt hätte nichts geändert
  }
  markHistory(); show();
}
$('#undo').addEventListener('click', () => travel(past, future));
$('#redo').addEventListener('click', () => travel(future, past));

let draftTimer;
function changed() {
  remember(); show();
}
function show() {
  renderCanvas(); markGrid();
  clearTimeout(draftTimer);
  draftTimer = setTimeout(() => DB.put('meta', { id: 'draft', name: state.name, layout: state.layout, outfitId: state.outfitId, bg: state.bg }), 400);
}

/* ---------- Canvas: Ziehen, Skalieren, Drehen ---------- */
function cpt(e) {
  const r = layerEl.getBoundingClientRect();
  const s = r.width / layerEl.offsetWidth;
  return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s };
}
let drag = null;

layerEl.addEventListener('pointerdown', e => {
  const el = e.target.closest('.ci');
  if (!el) { state.sel = null; renderSel(); return; }
  const L = findL(el.dataset.uid); if (!L) return;
  state.sel = L.uid; renderSel();
  const p = cpt(e);
  drag = { type: 'move', L, dx: p.x - L.x, dy: p.y - L.y };
  e.preventDefault();
});

selEl.addEventListener('pointerdown', e => {
  const L = findL(state.sel); if (!L) return;
  const item = state.itemMap.get(L.itemId);
  const cx = L.x + L.w / 2, cy = L.y + itemH(L, item) / 2;
  const p = cpt(e);
  if (e.target.classList.contains('hnd')) {
    drag = { type: 'scale', L, cx, cy, d0: Math.hypot(p.x - cx, p.y - cy) || 1, w0: L.w };
  } else if (e.target.classList.contains('rh')) {
    drag = { type: 'rotate', L, cx, cy };
  } else return;
  e.preventDefault(); e.stopPropagation();
});

addEventListener('pointermove', e => {
  if (!drag) return;
  const L = drag.L, item = state.itemMap.get(L.itemId);
  const p = cpt(e);
  if (drag.type === 'move') {
    L.x = Math.min(Math.max(p.x - drag.dx, -L.w * 0.8), CANVAS_W - L.w * 0.2);
    L.y = Math.min(Math.max(p.y - drag.dy, -itemH(L, item) * 0.8), CANVAS_H - itemH(L, item) * 0.2);
  } else if (drag.type === 'scale') {
    const d = Math.hypot(p.x - drag.cx, p.y - drag.cy);
    L.w = Math.min(Math.max(drag.w0 * d / drag.d0, 30), 900);
    L.x = drag.cx - L.w / 2; L.y = drag.cy - itemH(L, item) / 2;
  } else if (drag.type === 'rotate') {
    let a = Math.atan2(p.y - drag.cy, p.x - drag.cx) * 180 / Math.PI + 90;
    if (e.shiftKey) a = Math.round(a / 15) * 15;
    L.rot = Math.round(a * 10) / 10;
  }
  const el = layerEl.querySelector(`[data-uid="${L.uid}"]`);
  if (el) styleEl(el, L, item);
  renderSel();
});
const endDrag = () => { if (drag) { drag = null; changed(); } };
addEventListener('pointerup', endDrag);
addEventListener('pointercancel', endDrag);

// Ziehen aus dem Panel auf die Leinwand
canvasEl.addEventListener('dragover', e => { e.preventDefault(); canvasEl.classList.add('over'); });
canvasEl.addEventListener('dragleave', () => canvasEl.classList.remove('over'));
canvasEl.addEventListener('drop', e => {
  e.preventDefault(); canvasEl.classList.remove('over');
  const item = state.itemMap.get(e.dataTransfer.getData('text/plain'));
  if (!item) return;
  const p = cpt(e);
  addToCanvas(item, p.x, p.y);
});

/* ---------- Werkzeuge ---------- */
function zmove(dir) {
  const arr = [...state.layout].sort((a, b) => a.z - b.z);
  const i = arr.findIndex(l => l.uid === state.sel), j = i + dir;
  if (i < 0 || j < 0 || j >= arr.length) return;
  [arr[i].z, arr[j].z] = [arr[j].z, arr[i].z];
  changed();
}
function removeSel() {
  if (!state.sel) return;
  state.layout = state.layout.filter(l => l.uid !== state.sel);
  state.sel = null; changed();
}
$('#tools').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const L = findL(state.sel); if (!L) return;
  const a = b.dataset.act;
  if (a === 'flip') { L.flip = !L.flip; changed(); }
  else if (a === 'front') { L.z = Math.max(...state.layout.map(l => l.z)) + 1; changed(); }
  else if (a === 'back') { L.z = Math.min(...state.layout.map(l => l.z)) - 1; changed(); }
  else if (a === 'lock') { L.locked = !L.locked; changed(); toast(L.locked ? 'Gesperrt: bleibt bei „Zufällig“ liegen' : 'Entsperrt'); }
  else if (a === 'del') removeSel();
});

addEventListener('keydown', e => {
  if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || document.activeElement.isContentEditable) return;
  if (!$('#modalRoot').classList.contains('on')) {
    const L = findL(state.sel);
    if (e.key === 'Delete' || e.key === 'Backspace') { removeSel(); e.preventDefault(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.shiftKey ? travel(future, past) : travel(past, future); e.preventDefault(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { travel(future, past); e.preventDefault(); }
    else if (e.key === 'Escape') { state.sel = null; renderSel(); }
    else if (L && e.key.startsWith('Arrow')) {
      const st = e.shiftKey ? 10 : 2;
      if (e.key === 'ArrowLeft') L.x -= st; if (e.key === 'ArrowRight') L.x += st;
      if (e.key === 'ArrowUp') L.y -= st; if (e.key === 'ArrowDown') L.y += st;
      changed(); e.preventDefault();
    }
  }
});

/* ---------- Outfit-Name ---------- */
const nameEl = $('#outfitName');
nameEl.addEventListener('click', () => { nameEl.contentEditable = 'true'; nameEl.focus(); document.getSelection().selectAllChildren(nameEl); });
nameEl.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); nameEl.blur(); } });
nameEl.addEventListener('blur', () => {
  nameEl.contentEditable = 'false';
  state.name = nameEl.textContent.trim() || 'Neues Outfit';
  nameEl.textContent = state.name; changed();
});
function setName(n) { state.name = n; nameEl.textContent = n; }

/* ---------- Outfits speichern / laden ---------- */
async function saveOutfit() {
  if (!state.layout.length) { toast('Die Leinwand ist noch leer'); return; }
  const id = state.outfitId || uid();
  const prev = state.outfits.find(o => o.id === id);
  const o = { id, name: state.name, layout: JSON.parse(JSON.stringify(state.layout)), bg: state.bg, created: prev ? prev.created : Date.now(), updated: Date.now() };
  await DB.put('outfits', o);
  state.outfitId = id;
  const i = state.outfits.findIndex(x => x.id === id);
  if (i >= 0) state.outfits[i] = o; else state.outfits.push(o);
  changed();
  toast(`Outfit „${o.name}“ gespeichert` + (DB.persistent() ? '' : ' (nur vorübergehend)'));
}
/* ---------- Outfit als Bild herunterladen ---------- */
function loadImg(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}
async function itemImage(item) {
  if (item.kind !== 'svg') return loadImg(srcOf(item));
  const sym = document.getElementById(item.svg);
  const vb = (sym && sym.getAttribute('viewBox')) || '0 0 100 100';
  const inner = sym ? new XMLSerializer().serializeToString(sym).replace(/^<symbol[^>]*>|<\/symbol>$/g, '') : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="400" height="400" color="${item.color}" style="color:${item.color}">${inner}</svg>`;
  return loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
}
async function renderOutfitPng(scale) {
  const c = document.createElement('canvas'); c.width = CANVAS_W * scale; c.height = CANVAS_H * scale;
  const x = c.getContext('2d');
  x.fillStyle = state.bg || '#ffffff'; x.fillRect(0, 0, c.width, c.height);
  for (const L of [...state.layout].sort((a, b) => a.z - b.z)) {
    const item = state.itemMap.get(L.itemId); if (!item) continue;
    let img; try { img = await itemImage(item); } catch (e) { continue; }
    const w = L.w * scale, h = itemH(L, item) * scale;
    x.save();
    x.translate((L.x * scale) + w / 2, (L.y * scale) + h / 2);
    x.rotate(L.rot * Math.PI / 180); x.scale(L.flip ? -1 : 1, 1);
    x.shadowColor = 'rgba(0,40,70,.35)'; x.shadowBlur = 6 * scale; x.shadowOffsetY = 8 * scale;
    x.drawImage(img, -w / 2, -h / 2, w, h);
    x.restore();
  }
  return new Promise(r => c.toBlob(r, 'image/png'));
}
$('#btnDl').addEventListener('click', async () => {
  if (!state.layout.length) { toast('Die Leinwand ist noch leer'); return; }
  const blob = await renderOutfitPng(3);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (state.name || 'Outfit').replace(/[\\/:*?"<>|]+/g, '').trim() + '.png';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('Bild heruntergeladen');
});
$('#btnSave').addEventListener('click', saveOutfit);
$('#btnDone').addEventListener('click', saveOutfit);

function newOutfit() {
  state.layout = []; state.sel = null; state.outfitId = null; state.bg = null; setName('Neues Outfit'); changed();
}
$('#btnClear').addEventListener('click', () => {
  if (!state.layout.length) return;
  newOutfit(); toast('Leinwand geleert – mit „Zurück“ holst du alles wieder');
});

/* ---------- Zufall ---------- */
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
function randomOutfit() {
  const by = c => state.items.filter(i => i.cat === c && (!state.occ || (i.occ || []).includes(state.occ)));
  const chosen = [];
  // Gesperrte Teile bleiben liegen; ihr Platz wird nicht neu besetzt
  const locked = state.layout.filter(l => l.locked && state.itemMap.has(l.itemId));
  const extra = i => i.cat === 'taschen' ? 'Taschen' : i.sub;
  const taken = new Set();
  locked.forEach(l => {
    const i = state.itemMap.get(l.itemId);
    if (i.cat === 'kleider') taken.add('top').add('bottom');
    else if (i.cat === 'oberteile') taken.add('top');
    else if (i.cat === 'hosen' || i.cat === 'roecke') taken.add('bottom');
    else if (i.cat === 'schuhe' || i.cat === 'jacken') taken.add(i.cat);
    else taken.add(extra(i));
  });
  const some = l => l[Math.floor(Math.random() * l.length)];
  const body = by('kleider');
  if (!taken.has('top') && !taken.has('bottom') && body.length && Math.random() < 0.25) chosen.push(pick(body));
  else {
    const top = by('oberteile'); if (!taken.has('top') && top.length) chosen.push(pick(top));
    const bottom = [...by('hosen'), ...by('roecke')]; if (!taken.has('bottom') && bottom.length) chosen.push(some(bottom));
  }
  const shoes = by('schuhe'); if (!taken.has('schuhe') && shoes.length) chosen.push(pick(shoes));
  const jk = by('jacken'); if (!taken.has('jacken') && jk.length && Math.random() < 0.4) chosen.push(pick(jk));
  ['Taschen', 'Kopfbedeckungen', 'Brillen', 'Ketten', 'Ohrringe', 'Gürtel'].forEach(k => {
    const l = [...by('taschen'), ...by('accessoires'), ...by('schmuck')].filter(i => extra(i) === k && !taken.has(k));
    if (l.length && Math.random() < 0.4) chosen.push(pick(l));
  });
  if (!chosen.length && !locked.length) { toast('Lade erst ein paar Teile hoch'); return; }
  state.layout = locked; state.sel = null; state.outfitId = null;
  chosen.forEach(it => {
    const slot = slotOf(it), w = slot.w;
    const L = { uid: uid(), itemId: it.id, w, rot: 0, flip: false, z: nextZ(slot.rank), x: slot.cx - w / 2, y: slot.y };
    state.layout.push(L); state.pop.add(L.uid);
  });
  setName('Zufalls-Outfit'); changed();
}
$('#rand').addEventListener('click', randomOutfit);
$('#dice').addEventListener('click', () => {
  const l = state.items.filter(matches);
  if (!l.length) { toast('Hier gibt es kein Teil zum Auswählen'); return; }
  addToCanvas(pick(l));
});

/* ---------- Teile löschen ---------- */
async function deleteItem(item) {
  if (!confirm(`„${item.name}“ wirklich löschen?`)) return;
  await DB.del('items', item.id);
  state.items = state.items.filter(i => i.id !== item.id); state.itemMap.delete(item.id);
  setTimeout(() => renderGrid());
  dropUrl(item.id);
  state.layout = state.layout.filter(l => l.itemId !== item.id);
  if (!findL(state.sel)) state.sel = null;
  changed();
}

/* ---------- Fenster ---------- */
const modalRoot = $('#modalRoot');
function openModal(html, cls) {
  modalRoot.innerHTML = `<div class="mdl ${cls || ''}">${html}</div>`;
  modalRoot.classList.add('on');
  return modalRoot.firstElementChild;
}
function closeModal() { modalRoot.classList.remove('on'); modalRoot.innerHTML = ''; }
const XICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>';

/* ---- Bildverarbeitung ---- */
function imgFrom(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('nicht dekodierbar')); i.src = src; });
}
// Mehrere Wege probieren: Safari/iPad scheitert bei manchen Fotos an einem davon
async function decodeImage(file) {
  try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) {}
  const url = URL.createObjectURL(file);
  try { return await imgFrom(url); } catch (e) {} finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
  // Datei vollständig einlesen (z. B. Fotos, die iCloud erst noch laden muss)
  const data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(new Error('Datei nicht lesbar')); r.readAsDataURL(file); });
  return imgFrom(data);
}
async function loadCanvas(file, max = 900) {
  const bmp = await decodeImage(file);
  const w0 = bmp.width, h0 = bmp.height, s = Math.min(1, max / Math.max(w0, h0));
  const c = document.createElement('canvas'); c.width = Math.round(w0 * s); c.height = Math.round(h0 * s);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return c;
}
function cutFrom(src, out) { out.origin = { img: src, x: out.tx, y: out.ty }; return out; }
function cloneCanvas(src) {
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  c.getContext('2d').drawImage(src, 0, 0); return c;
}
function trim(c) {
  const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  c.tx = c.ty = 0;   // Lage im Ausgangsbild, damit man später etwas wiederherstellen kann
  if (x1 < 0) return c;
  const pad = 3; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
  o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
  o.tx = x0; o.ty = y0;
  return o;
}
// Einfaches Freistellen: Hintergrundfarbe vom Rand aus wegfüllen (gut bei einfarbigem Hintergrund)
function removeBg(src, tol) {
  const w = src.width, h = src.height, c = cloneCanvas(src), x = c.getContext('2d');
  const img = x.getImageData(0, 0, w, h), d = img.data;
  let r = 0, g = 0, b = 0, n = 0;
  const smp = (px, py) => { const i = (py * w + px) * 4; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; };
  const sx = Math.max(1, w >> 5), sy = Math.max(1, h >> 5);
  for (let i = 0; i < w; i += sx) { smp(i, 0); smp(i, h - 1); }
  for (let j = 0; j < h; j += sy) { smp(0, j); smp(w - 1, j); }
  r /= n; g /= n; b /= n;
  const T2 = tol * tol, seen = new Uint8Array(w * h), stack = [];
  const close = p => { const i = p * 4, dr = d[i] - r, dg = d[i + 1] - g, db = d[i + 2] - b; return dr * dr + dg * dg + db * db <= T2; };
  const push = p => { if (!seen[p] && close(p)) { seen[p] = 1; stack.push(p); } };
  for (let i = 0; i < w; i++) { push(i); push((h - 1) * w + i); }
  for (let j = 0; j < h; j++) { push(j * w); push(j * w + w - 1); }
  while (stack.length) {
    const p = stack.pop(); d[p * 4 + 3] = 0;
    const px = p % w;
    if (px > 0) push(p - 1); if (px < w - 1) push(p + 1);
    if (p >= w) push(p - w); if (p < w * (h - 1)) push(p + w);
  }
  // Kanten leicht weichzeichnen
  for (let p = 0; p < w * h; p++) {
    if (seen[p]) continue;
    const px = p % w;
    if ((px > 0 && seen[p - 1]) || (px < w - 1 && seen[p + 1]) || (p >= w && seen[p - w]) || (p < w * (h - 1) && seen[p + w])) d[p * 4 + 3] = 140;
  }
  x.putImageData(img, 0, 0);
  return cutFrom(src, trim(c));
}
async function aiRemoveBg(src) {
  const blob = await new Promise(r => src.toBlob(r, 'image/png'));
  let out = null;
  // Zuerst auf dem Computer rechnen lassen (schnell, auch vom iPad aus)
  if (DB.mode() === 'ordner') {
    try {
      const res = await fetch('api/freistellen', { method: 'POST', headers: { 'Content-Type': 'image/png' }, body: blob });
      if (res.ok) out = await res.blob();
    } catch (e) { console.error(e); }
    if (!out) toast('Der Computer kann gerade nicht freistellen – dieses Gerät rechnet selbst, das dauert länger', 8000);
  }
  // Ersatz: im Browser. Bibliothek und KI-Modell liegen im Ordner "modelle" (kein Internet nötig)
  if (!out) {
    const base = new URL('modelle/', location.href);
    const mod = await import(new URL('imgly.mjs', base).href);
    out = await mod.removeBackground(blob, {
      publicPath: new URL('data/', base).href,
      model: 'isnet_fp16',
      device: 'cpu',
      output: { format: 'image/png' }
    });
  }
  const bmp = await createImageBitmap(out);
  const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
  c.getContext('2d').drawImage(bmp, 0, 0);
  return cutFrom(src, trim(c));
}

/* ---- Teil hochladen / bearbeiten ---- */
/* ---- Produktfoto per KI (rechnet der Computer) ---- */
async function productPhoto(src, onProgress) {
  // Durchsichtiges auf Weiß legen, damit die KI ein normales Foto bekommt
  const flat = document.createElement('canvas'); flat.width = src.width; flat.height = src.height;
  const f = flat.getContext('2d'); f.fillStyle = '#fff'; f.fillRect(0, 0, flat.width, flat.height); f.drawImage(src, 0, 0);
  const blob = await new Promise(r => flat.toBlob(r, 'image/png'));
  // Während der Computer rechnet, jede Sekunde nach dem Fortschritt fragen
  const key = uid();
  let running = true;
  const poll = async () => {
    try {
      const j = await (await fetch('api/auftrag/' + key, { cache: 'no-store' })).json();
      if (running && j.phase) onProgress(j.phase, Math.min(j.prozent, 92));
    } catch (e) {}
    if (running) setTimeout(poll, 1000);
  };
  onProgress('Foto wird an den Computer geschickt', 2);
  setTimeout(poll, 500);
  let res;
  try {
    res = await fetch('api/produktfoto', { method: 'POST', headers: { 'Content-Type': 'image/png', 'X-Auftrag': key }, body: blob });
  } finally { running = false; }
  if (!res.ok) throw new Error('Produktfoto: ' + res.status);
  onProgress('Wird freigestellt', 95);
  // weißen Hintergrund gleich wieder freistellen und auf die übliche Größe bringen
  const cut = await aiRemoveBg(await loadCanvas(await res.blob(), 2000));
  const k = Math.min(1, 900 / Math.max(cut.width, cut.height));
  if (k === 1) return cut;
  const c = document.createElement('canvas'); c.width = Math.round(cut.width * k); c.height = Math.round(cut.height * k);
  c.getContext('2d').drawImage(cut, 0, 0, c.width, c.height);
  return c;
}

/* ---- Radierer ---- */
// Legt sich über das offene Fenster; onDone bekommt das radierte Bild (gleiche Größe wie vorher)
function openEraser(src, onDone) {
  const ed = document.createElement('div');
  ed.className = 'eraser';
  ed.innerHTML = `<div class="mdl wide">
    <div class="mhead"><h2>Radieren &amp; Wiederherstellen</h2><button class="mclose" data-a="cancel">${XICON}</button></div>
    <div class="estage"><div class="ebrush"></div></div>
    <div class="ebar">
      <button class="btn" data-a="erase">Radierer</button>
      <button class="btn alt" data-a="restore">Wiederherstellen</button>
      <div class="tol">Größe <input type="range" min="8" max="140" value="40"></div>
      <button class="btn alt" data-a="undo" disabled>Rückgängig</button>
      <span style="flex:1"></span>
      <button class="btn alt" data-a="cancel">Abbrechen</button>
      <button class="btn green" data-a="done">Fertig</button>
    </div></div>`;
  modalRoot.appendChild(ed);
  const stage = ed.querySelector('.estage'), brush = ed.querySelector('.ebrush'), range = ed.querySelector('input'), undoBtn = ed.querySelector('[data-a=undo]');
  // Gearbeitet wird im Rahmen des Ausgangsfotos: so lässt sich auch zurückholen, was beim Freistellen verloren ging
  const origin = src.origin || { img: src, x: 0, y: 0 };
  const c = document.createElement('canvas'); c.width = origin.img.width; c.height = origin.img.height;
  const x = c.getContext('2d');
  x.drawImage(src, origin.x, origin.y);
  const basePattern = x.createPattern(origin.img, 'no-repeat');
  let restoring = false, ghost = null;
  const fitScale = Math.min(1040 / c.width, 600 / c.height);
  c.style.width = c.width * fitScale + 'px'; c.style.height = c.height * fitScale + 'px';
  stage.insertBefore(c, brush);
  const history = [];
  let last = null, pointer = null;

  const point = e => {
    const r = c.getBoundingClientRect(), f = c.width / r.width;
    return { x: (e.clientX - r.left) * f, y: (e.clientY - r.top) * f };
  };
  const showBrush = e => {
    const r = stage.getBoundingClientRect(), d = +range.value;
    brush.style.width = brush.style.height = d + 'px';
    brush.style.left = (e.clientX - r.left) / appScale + 'px';
    brush.style.top = (e.clientY - r.top) / appScale + 'px';
    brush.style.display = 'block';
  };
  const erase = (a, b) => {
    x.save();
    x.globalCompositeOperation = restoring ? 'source-over' : 'destination-out';
    if (restoring) x.strokeStyle = basePattern;
    x.lineCap = x.lineJoin = 'round';
    x.lineWidth = +range.value / fitScale;
    x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x + 0.01, b.y); x.stroke();
    x.restore();
  };
  stage.addEventListener('pointerdown', e => {
    if (pointer !== null) return;   // ein zweiter Finger radiert nicht mit
    e.preventDefault();
    pointer = e.pointerId; stage.setPointerCapture(e.pointerId);
    history.push(x.getImageData(0, 0, c.width, c.height));
    if (history.length > 30) history.shift();
    undoBtn.disabled = false;
    last = point(e); erase(last, last); showBrush(e);
  });
  stage.addEventListener('pointermove', e => {
    if (pointer !== null && e.pointerId !== pointer) return;
    showBrush(e);
    if (pointer === null) return;
    const p = point(e); erase(last, p); last = p;
  });
  const end = e => { if (e.pointerId === pointer) { pointer = null; if (e.pointerType !== 'mouse') brush.style.display = 'none'; } };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  stage.addEventListener('pointerleave', () => { if (pointer === null) brush.style.display = 'none'; });

  ed.addEventListener('click', e => {
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'erase' || a.dataset.a === 'restore') {
      restoring = a.dataset.a === 'restore';
      ed.querySelector('[data-a=erase]').classList.toggle('alt', restoring);
      ed.querySelector('[data-a=restore]').classList.toggle('alt', !restoring);
      // beim Wiederherstellen das Ausgangsfoto blass durchscheinen lassen, damit man sieht, wo etwas fehlt
      if (restoring && !ghost) ghost = `linear-gradient(rgba(255,255,255,.65),rgba(255,255,255,.65)), url(${origin.img.toDataURL('image/jpeg', 0.7)}) center / 100% 100%`;
      c.style.background = restoring ? ghost : '';
      return;
    }
    if (a.dataset.a === 'undo') {
      const prev = history.pop(); if (prev) x.putImageData(prev, 0, 0);
      undoBtn.disabled = !history.length;
      return;
    }
    if (a.dataset.a === 'done' && history.length) { c.removeAttribute('style'); onDone(cutFrom(origin.img, trim(c))); }
    ed.remove();
  });
}

function openItemModal(existing) {
  let orig = null, cur = null, newImage = false, file = null, hasKi = false;
  const form = {
    name: existing ? existing.name : '',
    cat: existing ? existing.cat : (state.cat === 'alle' ? 'oberteile' : state.cat),
    sub: existing ? existing.sub : (state.sub || ''),
    occ: new Set(existing ? existing.occ || [] : (state.occ ? [state.occ] : []))
  };
  const cats = CATS.filter(c => c.id !== 'alle');
  const m = openModal(`
    <div class="mhead"><h2>${existing ? 'Teil bearbeiten' : 'Neues Teil'}</h2><button class="mclose" id="mx">${XICON}</button></div>
    <div class="mbody">
      <div class="col" style="flex:none;width:340px">
        <div class="pv" id="pv"><span id="pvEmpty">Noch kein Foto.<br>Wähle eine Datei oder mache ein Foto.</span><div class="busy" id="busy"></div></div>
        <div class="row">
          <button class="btn" id="bPick">Foto wählen</button>
          <button class="btn green" id="bProd" style="display:none">Produktfoto (KI)</button>
          <button class="btn alt" id="bErase" style="display:none">Radieren</button>
          <button class="btn alt" id="bOrig" style="display:none">Original</button>
        </div>
        <input type="file" id="fFile" accept="image/*" style="display:none">
        <div class="row" id="bgRow" style="display:none">
          <button class="btn green" id="bCut">Freistellen</button>
          <div class="tol">Stärke <input type="range" id="tol" min="12" max="110" value="48"></div>
          <button class="btn alt" id="bAi" title="Bessere Freistellung per KI (läuft lokal, braucht kein Internet; beim ersten Mal dauert es etwas)">KI-Freistellung</button>
        </div>
        <div class="note">Das einfache Freistellen entfernt einen einfarbigen Hintergrund. Fotografiere das Teil am besten auf einer glatten, hellen Fläche.</div>
      </div>
      <div class="col">
        <div><div class="lbl">Name</div><input class="fld" id="fName" placeholder="z. B. Weiße Nike Air Force 1" value="${esc(form.name)}"></div>
        <div class="row"><button class="btn alt" id="bWeb">Produktfoto online suchen</button></div>
        <div class="row" style="align-items:flex-end">
          <div style="flex:1"><div class="lbl">Kategorie</div><select class="fld" id="fCat">${cats.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
          <div style="flex:1"><div class="lbl">Unterkategorie</div><select class="fld" id="fSub"></select></div>
        </div>
        <div><div class="lbl">Anlass / Saison</div><div class="chips" id="fOcc"></div></div>
      </div>
    </div>
    <div class="mfoot"><button class="btn alt" id="bCancel">Abbrechen</button><button class="btn green" id="bSave">Speichern</button></div>`);

  const q = s => m.querySelector(s);
  const pv = q('#pv');

  function showPreview() {
    pv.querySelectorAll('canvas,img,svg,#pvEmpty').forEach(n => n.remove());
    if (cur) { pv.insertBefore(cur, q('#busy')); }
    else if (existing) { pv.insertBefore(visual(existing), q('#busy')); }
    else { const s = document.createElement('span'); s.id = 'pvEmpty'; s.innerHTML = 'Noch kein Foto.<br>Wähle eine Datei oder mache ein Foto.'; pv.insertBefore(s, q('#busy')); }
    q('#bgRow').style.display = cur ? 'flex' : 'none';
    q('.note').style.display = cur ? 'none' : '';   // Platz sparen, sobald ein Foto da ist
    q('#bOrig').style.display = cur && orig && cur !== orig ? '' : 'none';
    q('#bErase').style.display = cur || (existing && existing.kind === 'img') ? '' : 'none';
    q('#bAi').style.display = DB.mode() === 'ordner' ? '' : 'none';   // KI nur, wenn der PC dahinter läuft
    q('#bProd').style.display = hasKi && (cur || (existing && existing.kind === 'img')) ? '' : 'none';
    q('#bPick').textContent = (cur || existing) ? 'Anderes Foto' : 'Foto wählen';
  }
  // Während gerechnet wird, sind die Knöpfe gesperrt, damit nichts durcheinandergerät
  const work = async (fn, text) => {
    const buttons = m.querySelectorAll('#bSave,#bPick,#bCut,#bAi,#bProd,#bErase,#bOrig');
    q('#busy').textContent = text || 'Einen Moment …';
    pv.classList.add('work'); buttons.forEach(b => { b.disabled = true; });
    try { await fn(); } finally { pv.classList.remove('work'); buttons.forEach(b => { b.disabled = false; }); }
  };

  function fillSubs() {
    const subs = subsOf(form.cat);
    const sel = q('#fSub');
    sel.innerHTML = `<option value="">– keine –</option>` + subs.map(s => `<option ${s === form.sub ? 'selected' : ''}>${esc(s)}</option>`).join('') + `<option value="__new">+ Neue Unterkategorie …</option>`;
    if (form.sub && !subs.includes(form.sub)) form.sub = '';
  }
  function fillOcc() {
    q('#fOcc').innerHTML = OCCASIONS.map(o => `<button type="button" class="chip${form.occ.has(o.id) ? ' on' : ''}" data-id="${o.id}">${esc(o.name)}</button>`).join('');
  }
  q('#fCat').value = form.cat; fillSubs(); fillOcc(); showPreview();

  q('#fCat').addEventListener('change', e => { form.cat = e.target.value; form.sub = ''; fillSubs(); });
  q('#fSub').addEventListener('change', e => {
    if (e.target.value === '__new') {
      const n = (prompt('Name der neuen Unterkategorie:') || '').trim();
      if (n) { addCustomSub(form.cat, n); form.sub = n; } else form.sub = '';
      fillSubs();
    } else form.sub = e.target.value;
  });
  q('#fOcc').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    const id = b.dataset.id; form.occ.has(id) ? form.occ.delete(id) : form.occ.add(id); fillOcc();
  });
  q('#fName').addEventListener('input', e => { form.name = e.target.value; });
  q('#bWeb').addEventListener('click', () => {
    const n = form.name.trim();
    if (!n) { toast('Gib zuerst einen Namen ein'); return; }
    window.open('https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(n + ' freigestellt Produktfoto'), '_blank', 'noopener');
    toast('Tipp: Bild speichern und hier als Foto wählen');
  });
  q('#bPick').addEventListener('click', () => q('#fFile').click());
  q('#fFile').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    work(async () => {
      orig = await loadCanvas(f); cur = orig; newImage = true; file = f;
      if (!form.name) { form.name = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 40); q('#fName').value = form.name; }
      showPreview();
    }).catch(err => {
      console.error(err);
      const info = `${(f.name.split('.').pop() || '?').toUpperCase()}, ${f.type || 'Typ unbekannt'}, ${(f.size / 1048576).toFixed(1)} MB, ${err && err.message || err}`;
      toast(`Das Bild konnte nicht gelesen werden (${info}). Tipp: Screenshot vom Foto machen und den hochladen.`, 12000);
    });
    e.target.value = '';
  });
  q('#bCut').addEventListener('click', () => work(async () => {
    await new Promise(r => setTimeout(r, 30));
    cur = removeBg(orig, +q('#tol').value); showPreview();
  }));
  q('#bAi').addEventListener('click', () => work(async () => {
    try { cur = await aiRemoveBg(orig); showPreview(); }
    catch (e) { console.error(e); toast(DB.mode() === 'ordner' ? 'KI-Freistellung fehlgeschlagen – nutze „Freistellen“' : 'KI-Freistellung braucht den Start über start.bat / start.command'); }
  }));
  q('#bOrig').addEventListener('click', () => { cur = orig; showPreview(); });
  if (DB.mode() === 'ordner') fetch('api/produktfoto').then(r => r.json()).then(r => { hasKi = !!r.verfuegbar; showPreview(); }).catch(() => {});
  q('#bProd').addEventListener('click', () => work(async () => {
    // am liebsten das Foto in höherer Auflösung nehmen, so bleiben mehr Details erhalten
    const src = file ? await loadCanvas(file, 1536) : (orig || await loadCanvas(existing.blob));
    q('#busy').innerHTML = '<div class="gen"><b></b><div class="bar"><i></i></div><span></span></div>';
    const start = Date.now();
    let phase = '', percent = 0;
    const draw = () => {
      const b = q('#busy b'); if (!b) return;
      b.textContent = phase;
      q('#busy .bar i').style.width = percent + '%';
      q('#busy .gen span').textContent = `${percent} % · ${Math.round((Date.now() - start) / 1000)} s`;
    };
    const clock = setInterval(draw, 1000);
    let result;
    try { result = await productPhoto(src, (t, p) => { phase = t; percent = Math.max(percent, p); draw(); }); }
    finally { clearInterval(clock); }
    if (!orig) orig = src;
    cur = result; newImage = true; showPreview();
    toast('Bitte mit dem Original vergleichen: die KI kann Details verändern', 7000);
  }, 'Die KI arbeitet …').catch(e => { console.error(e); toast('Das Produktfoto hat nicht geklappt. Läuft start-ipad.bat noch?', 7000); }));
  q('#bErase').addEventListener('click', () => work(async () => {
    // beim Bearbeiten eines gespeicherten Teils erst dessen Bild holen
    const src = cur || await loadCanvas(existing.blob);
    openEraser(src, result => {
      if (!orig) orig = src;
      cur = result; newImage = true; showPreview();
    });
  }).catch(e => { console.error(e); toast('Das Bild konnte nicht geöffnet werden'); }));
  q('#mx').addEventListener('click', closeModal);
  q('#bCancel').addEventListener('click', closeModal);

  q('#bSave').addEventListener('click', async () => {
    if (!cur && !existing) { toast('Bitte zuerst ein Foto wählen'); return; }
    const base = existing || { id: uid(), created: Date.now() };
    const item = { ...base, name: form.name.trim() || 'Neues Teil', cat: form.cat, sub: form.sub, occ: [...form.occ] };
    if (cur && newImage) {
      item.blob = await new Promise(r => cur.toBlob(r, 'image/png'));
      item.ar = cur.width / cur.height; item.kind = 'img';
      delete item.svg; delete item.color;
      dropUrl(item.id);
    }
    await DB.put('items', item);
    const i = state.items.findIndex(x => x.id === item.id);
    if (i >= 0) state.items[i] = item; else state.items.push(item);
    state.itemMap.set(item.id, item);
    closeModal();
    // Nach dem Speichern zur Kategorie des Teils springen
    state.cat = item.cat; state.sub = null; state.occ = null; state.q = ''; $('#filter').value = '';
    renderAll(); toast(`„${item.name}“ gespeichert`);
  });
}

/* ---- Outfit-Galerie ---- */
function openGallery() {
  const m = openModal(`
    <div class="mhead"><h2>Meine Outfits</h2><button class="mclose" id="mx">${XICON}</button></div>
    <div class="ogrid" id="og"></div>
    <div class="mfoot"><button class="btn alt" id="bNew">Neues Outfit</button></div>`, 'wide');
  const og = m.querySelector('#og');
  const list = [...state.outfits].sort((a, b) => (b.updated || 0) - (a.updated || 0));
  if (!list.length) og.innerHTML = '<div class="note" style="padding:30px;font-size:15px">Noch keine Outfits gespeichert.<br>Stelle auf der Leinwand ein Outfit zusammen und klicke oben rechts auf Speichern.</div>';
  list.forEach(o => {
    const c = document.createElement('div'); c.className = 'ocard';
    c.innerHTML = `<div class="mini"><div class="inner"></div></div><div class="oname">${esc(o.name)}</div><button class="odel" title="Löschen">${ICON_DEL}</button>`;
    if (o.bg) c.querySelector('.mini').style.background = o.bg;
    renderLayoutInto(c.querySelector('.inner'), [...o.layout].sort((a, b) => a.z - b.z));
    c.querySelectorAll('.ci').forEach(el => { el.style.cursor = 'pointer'; });
    c.addEventListener('click', () => {
      state.layout = JSON.parse(JSON.stringify(o.layout)).filter(l => state.itemMap.has(l.itemId));
      state.sel = null; state.outfitId = o.id; state.bg = o.bg || null; setName(o.name); closeModal(); changed();
      toast(`„${o.name}“ geladen`);
    });
    c.querySelector('.odel').addEventListener('click', async e => {
      e.stopPropagation();
      if (!confirm(`Outfit „${o.name}“ löschen?`)) return;
      await DB.del('outfits', o.id);
      state.outfits = state.outfits.filter(x => x.id !== o.id);
      if (state.outfitId === o.id) state.outfitId = null;
      openGallery();
    });
    og.appendChild(c);
  });
  m.querySelector('#mx').addEventListener('click', closeModal);
  m.querySelector('#bNew').addEventListener('click', () => { newOutfit(); closeModal(); });
}
$('#btnGallery').addEventListener('click', openGallery);

/* ---- Sicherung ---- */
const blobToData = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
function openMenu() {
  const m = openModal(`
    <div class="mhead"><h2>Sicherung</h2><button class="mclose" id="mx">${XICON}</button></div>
    <div class="note" style="font-size:14px">${DB.mode() === 'ordner' ? 'Deine Teile und Outfits liegen im Ordner <b>daten</b> neben der App. Nimmst du den ganzen Ordner mit (USB-Stick, Cloud), sind sie auch auf dem anderen Rechner da. Eine zusätzliche Sicherung als Datei ist trotzdem möglich.' : 'Deine Teile und Outfits liegen nur auf diesem Gerät. Speichere ab und zu eine Sicherung, besonders bevor du die App vom Home-Bildschirm löschst oder das Gerät zurücksetzt: dann sind sie weg. Mit „Sicherung laden“ holst du sie zurück (alle Teile-Dateien zusammen auswählen).'}${DB.persistent() ? '' : '<br><b style="color:#d9534d">Achtung: Der Browser erlaubt hier kein dauerhaftes Speichern – bitte sichere regelmäßig.</b>'}</div>
    <div class="row"><button class="btn" id="bExp">Sicherung speichern</button><button class="btn alt" id="bImp">Sicherung laden</button></div>
    <input type="file" id="fImp" accept=".json,application/json" multiple style="display:none">`, 'small');
  m.querySelector('#mx').addEventListener('click', closeModal);
  // Die Sicherung wird in Teile von je ca. 20 MB geschnitten, damit auch das iPad nicht an seine Speichergrenze kommt
  m.querySelector('#bExp').addEventListener('click', async () => {
    const parts = [];
    let cur = [], size = 0;
    for (const it of state.items) {
      const o = { ...it }; if (o.blob) o.blob = await blobToData(o.blob);
      cur.push(o); size += o.blob ? o.blob.length : 1000;
      if (size > 20e6) { parts.push(cur); cur = []; size = 0; }
    }
    if (cur.length || !parts.length) parts.push(cur);
    const stamp = new Date().toISOString().slice(0, 10);
    for (let i = 0; i < parts.length; i++) {
      const data = JSON.stringify({ version: 1, part: i + 1, of: parts.length, items: parts[i],
        outfits: i === 0 ? state.outfits : [], customSubs: i === 0 ? customSubs() : {} });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
      a.download = parts.length > 1 ? `kleiderschrank-${stamp}-teil-${i + 1}-von-${parts.length}.json` : `kleiderschrank-${stamp}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 20000);
      await new Promise(r => setTimeout(r, 900));
    }
    toast(parts.length > 1 ? `Sicherung gespeichert: ${parts.length} Dateien. Zum Laden alle zusammen auswählen.` : 'Sicherung gespeichert', 8000);
  });
  m.querySelector('#bImp').addEventListener('click', () => m.querySelector('#fImp').click());
  m.querySelector('#fImp').addEventListener('change', async e => {
    const files = [...e.target.files]; if (!files.length) return;
    e.target.value = '';
    try {
      let n = 0;
      for (const f of files) {
        const data = JSON.parse(await f.text());
        for (const it of data.items || []) {
          if (typeof it.blob === 'string') it.blob = await (await fetch(it.blob)).blob();
          dropUrl(it.id); await DB.put('items', it); n++;
          if (n % 10 === 0) toast(`Lade Sicherung … ${n} Teile`, 4000);
        }
        for (const o of data.outfits || []) await DB.put('outfits', o);
        Object.entries(data.customSubs || {}).forEach(([c, l]) => l.forEach(nm => addCustomSub(c, nm)));
      }
      await loadData(); closeModal(); renderAll(); toast(`Sicherung geladen: ${n} Teile`);
    } catch (err) { console.error(err); toast('Eine Datei konnte nicht gelesen werden'); }
  });
}
$('#btnMenu').addEventListener('click', openMenu);

/* ---------- Start ---------- */
function renderAll() { renderArcs(); renderTabs(); renderTitle(); renderGrid(true); renderCanvas(); }

async function loadData() {
  state.items = await DB.all('items');
  for (const it of state.items) if (normalizeItem(it)) await DB.put('items', it);
  state.itemMap = new Map(state.items.map(i => [i.id, i]));
  state.outfits = await DB.all('outfits');
}

async function init() {
  const ok = await DB.open();
  const inFolder = DB.mode() === 'ordner';
  window.onSubsSaved = c => { if (inFolder) DB.put('meta', { id: 'customSubs', subs: c }); };
  if (inFolder) {
    const cs = await DB.get('meta', 'customSubs');
    if (cs) { try { localStorage.setItem('klamotten.customSubs', JSON.stringify(cs.subs || {})); } catch (e) {} }
    else if (Object.keys(customSubs()).length) window.onSubsSaved(customSubs());
  }
  const seeded = await DB.get('meta', 'seeded');
  if (!seeded) {
    let t = Date.now();
    for (const [name, cat, sub, svg, color, occ] of DEMO_ITEMS) {
      await DB.put('items', { id: uid(), name, cat, sub, occ, kind: 'svg', svg, color, ar: 1, created: t-- });
    }
    await DB.put('meta', { id: 'seeded', v: 1 });
  }
  await loadData();
  const draft = await DB.get('meta', 'draft');
  if (draft) {
    state.layout = (draft.layout || []).filter(l => state.itemMap.has(l.itemId));
    state.outfitId = draft.outfitId || null;
    state.bg = draft.bg || null;
    setName(draft.name || 'Neues Outfit');
  }
  renderAll();
  current = snapshot(); markHistory();
  if (!inFolder && !ok) toast('Hinweis: Speichern im Browser ist hier nicht möglich', 8000);
  // Den Browser bitten, die Daten nicht von sich aus zu löschen
  if (!inFolder && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
init();

// zum Testen von außen
window.__app = { state, DB, removeBg, aiRemoveBg, renderOutfitPng, changed, randomOutfit, addToCanvas, saveOutfit };
})();
