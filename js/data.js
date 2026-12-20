// Kategorien, Anlässe, Standard-Positionen und Beispielteile

const CATS = [
  { id: 'alle',        name: 'Alle',                icon: 'allgrid',    color: '#5b94c0', subs: [] },
  { id: 'oberteile',   name: 'Oberteile',           icon: 'tank',       color: '#d94c46', subs: ['Langärmlig', 'Kurzärmlig', 'Pulli', 'Top', 'Oversized', 'Blusen', 'Korsetts', 'Bolero'] },
  { id: 'kleider',     name: 'Kleider',             icon: 'dress',      color: '#e08ab4', subs: [] },
  { id: 'jacken',      name: 'Jacken',              icon: 'jacket',     color: '#3a3a46', subs: ['Sweatshirts', 'Winterjacken'] },
  { id: 'hosen',       name: 'Hosen',               icon: 'pants',      color: '#496f9c', subs: ['Stoffhosen', 'Jeans', 'Kurze Hosen'] },
  { id: 'roecke',      name: 'Röcke',               icon: 'i_rock',     color: '#4a8f86', subs: ['Kurze Röcke', 'Lange Röcke'] },
  { id: 'schmuck',     name: 'Schmuck',             icon: 'jewel',      color: '#d9a93a', subs: ['Ohrringe', 'Haarspangen', 'Ringe', 'Ketten', 'Armreifen'] },
  { id: 'accessoires', name: 'Accessoires',         icon: 'hat',        color: '#c98a3c', subs: ['Gürtel', 'Kopfbedeckungen', 'Schals', 'Beinwärmer', 'Handstulpen', 'Krawatten', 'Brillen', 'Strumpfhosen & Strümpfe', 'Tücher'] },
  { id: 'taschen',     name: 'Taschen',             icon: 'bag',        color: '#b4553d', subs: [] },
  { id: 'schuhe',      name: 'Schuhe',              icon: 'shoe',       color: '#6b8fa8', subs: ['Sneaker', 'Stiefel', 'Heels', 'Sandalen', 'Ballerinas', 'Loafer'] }
];

// Eigene Symbole für einzelne Unterkategorien (sonst das der Oberkategorie)
const SUBICON = {
  'Langärmlig': 'longsleeve', 'Kurzärmlig': 'shirt', 'Pulli': 'i_pullover', 'Top': 'tank', 'Oversized': 'i_oversized', 'Blusen': 'i_bluse', 'Korsetts': 'i_korsett', 'Bolero': 'i_bolero',
  'Sweatshirts': 'i_hoodie', 'Winterjacken': 'i_winterjacke',
  'Stoffhosen': 'i_stoff', 'Jeans': 'i_jeans', 'Kurze Hosen': 'i_shorts',
  'Kurze Röcke': 'i_minirock', 'Lange Röcke': 'i_langrock',
  'Ohrringe': 'i_ohrringe', 'Haarspangen': 'i_spange', 'Ringe': 'i_ring', 'Ketten': 'jewel', 'Armreifen': 'i_armband',
  'Gürtel': 'i_guertel', 'Kopfbedeckungen': 'hat', 'Schals': 'i_schal', 'Beinwärmer': 'i_beinwaermer', 'Handstulpen': 'i_stulpen',
  'Krawatten': 'i_krawatte', 'Brillen': 'glasses', 'Strumpfhosen & Strümpfe': 'i_strumpfhose', 'Tücher': 'i_kopftuch',
  'Sneaker': 'shoe', 'Stiefel': 'i_stiefel', 'Heels': 'i_heels', 'Sandalen': 'i_sandale', 'Ballerinas': 'i_ballerina', 'Loafer': 'i_loafer'
};

// Teile aus alten Kategorien (z. B. aus einer älteren Sicherung) in die neuen einsortieren.
// Gibt true zurück, wenn etwas geändert wurde. Es wird nie etwas gelöscht.
function normalizeItem(it) {
  const before = it.cat + '|' + it.sub;
  const move = (cat, sub) => { it.cat = cat; it.sub = sub || ''; };
  const s = it.sub || '';
  if (it.cat === 'ganzkoerper' || it.cat === 'onesies') move('kleider');
  else if (it.cat === 'oberteile') {
    const m = { 'Langarm': 'Langärmlig', 'T-Shirt': 'Kurzärmlig', 'Polo': 'Kurzärmlig', 'Pullover': 'Pulli', 'Hoodie': 'Pulli', 'Crop-Top': 'Top', 'Bluse': 'Blusen', 'Hemd': 'Blusen' };
    if (m[s]) it.sub = m[s];
  } else if (it.cat === 'jacken') { if (s === 'Mantel') it.sub = 'Winterjacken'; }
  else if (it.cat === 'hosen') {
    if (s === 'Rock') move('roecke');
    else { const m = { 'Stoffhose': 'Stoffhosen', 'Shorts': 'Kurze Hosen', 'Leggings': 'Stoffhosen', 'Jogginghose': 'Stoffhosen' }; if (m[s]) it.sub = m[s]; }
  } else if (it.cat === 'brillen') move('accessoires', 'Brillen');
  else if (it.cat === 'kopf') move('accessoires', 'Kopfbedeckungen');
  else if (it.cat === 'weiteres') move('accessoires', { 'Strumpfhosen': 'Strumpfhosen & Strümpfe', 'Socken': 'Strumpfhosen & Strümpfe', 'Gürtel': 'Gürtel', 'Schal': 'Schals' }[s]);
  else if (it.cat === 'schmuck') { const m = { 'Kette': 'Ketten', 'Halsketten': 'Ketten', 'Armband': 'Armreifen', 'Ring': 'Ringe' }; if (m[s]) it.sub = m[s]; }
  else if (it.cat === 'accessoires') {
    if (s === 'Taschen') move('taschen');
    else if (s === 'Halsketten') move('schmuck', 'Ketten');
    else if (s === 'Ohrringe') move('schmuck', 'Ohrringe');
    else if (s === 'Sonnenbrillen') it.sub = 'Brillen';
    else if (s === 'Mützen' || s === 'Caps') it.sub = 'Kopfbedeckungen';
    else if (s === 'Strumpfhosen') it.sub = 'Strumpfhosen & Strümpfe';
  }
  return before !== it.cat + '|' + it.sub;
}

// Anlass / Saison (wie die Outfit-Kategorien in Sims 4)
const OCCASIONS = [
  { id: 'alltag', name: 'Alltag',
    svg: '<circle cx="16" cy="16" r="6.5" fill="#ffb21e"/><g stroke="#ffb21e" stroke-width="2.6" stroke-linecap="round"><path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M25.2 6.8l-2.8 2.8M9.6 22.4l-2.8 2.8"/></g>' },
  { id: 'formal', name: 'Formal',
    svg: '<path d="M13 4h6l-1.5 5 3.5 15-5 5-5-5 3.5-15z" fill="#fff" stroke="#8aa4b6" stroke-width="2" stroke-linejoin="round"/>' },
  { id: 'sport', name: 'Sport',
    svg: '<circle cx="16" cy="16" r="12" fill="#fff" stroke="#8aa4b6" stroke-width="2"/><path d="M16 10l5 3.6-2 5.8h-6l-2-5.8z" fill="#8aa4b6"/>' },
  { id: 'schlaf', name: 'Schlafen',
    svg: '<path d="M22 5a11 11 0 1 0 5 20A12 12 0 0 1 22 5z" fill="#fff" stroke="#8aa4b6" stroke-width="2" stroke-linejoin="round"/>' },
  { id: 'party', name: 'Party',
    svg: '<path d="M16 4l3.5 8 8.5 1-6.4 5.8L23.3 27 16 22.5 8.7 27l1.7-8.2L4 13l8.5-1z" fill="#fff" stroke="#8aa4b6" stroke-width="2" stroke-linejoin="round"/>' },
  { id: 'bade', name: 'Bademode',
    svg: '<g fill="none" stroke="#8aa4b6" stroke-width="2.6" stroke-linecap="round"><path d="M3 12q3-4 6 0t6 0 6 0 6 0M3 20q3-4 6 0t6 0 6 0 6 0"/></g>' },
  { id: 'sommer', name: 'Warmes Wetter',
    svg: '<rect x="13" y="4" width="6" height="16" rx="3" fill="#fff" stroke="#8aa4b6" stroke-width="2"/><circle cx="16" cy="24" r="5" fill="#e8765f" stroke="#8aa4b6" stroke-width="2"/><path d="M16 12v12" stroke="#e8765f" stroke-width="3"/>' },
  { id: 'winter', name: 'Kaltes Wetter',
    svg: '<g fill="none" stroke="#8aa4b6" stroke-width="2.4" stroke-linecap="round"><path d="M16 3v26M5 9.5l22 13M27 9.5l-22 13M12 5l4 3 4-3M12 27l4-3 4 3"/></g>' }
];

// Standard-Platz auf der Leinwand (480 x 730) und Ebene je Kategorie
const SLOTS = {
  kleider:     { cx: 240, y: 130, w: 280, rank: 3 },
  oberteile:   { cx: 240, y: 150, w: 200, rank: 3 },
  jacken:      { cx: 240, y: 130, w: 330, rank: 2 },
  hosen:       { cx: 240, y: 385, w: 210, rank: 1 },
  roecke:      { cx: 240, y: 385, w: 210, rank: 1 },
  schuhe:      { cx: 240, y: 585, w: 140, rank: 2 },
  taschen:     { cx: 400, y: 380, w: 100, rank: 5 },
  // Schmuck und Accessoires je nach Unterkategorie
  'Kopfbedeckungen':        { cx: 240, y: 14,  w: 190, rank: 7 },
  'Haarspangen':            { cx: 130, y: 30,  w: 60,  rank: 7 },
  'Brillen':                { cx: 110, y: 90,  w: 90,  rank: 6 },
  'Ketten':                 { cx: 400, y: 90,  w: 70,  rank: 5 },
  'Ohrringe':               { cx: 400, y: 190, w: 60,  rank: 5 },
  'Ringe':                  { cx: 400, y: 280, w: 45,  rank: 5 },
  'Armreifen':              { cx: 80,  y: 290, w: 60,  rank: 5 },
  'Schals':                 { cx: 240, y: 110, w: 130, rank: 4 },
  'Tücher':                 { cx: 240, y: 110, w: 130, rank: 4 },
  'Krawatten':              { cx: 240, y: 170, w: 60,  rank: 4 },
  'Gürtel':                 { cx: 240, y: 370, w: 180, rank: 4 },
  'Handstulpen':            { cx: 80,  y: 390, w: 80,  rank: 4 },
  'Strumpfhosen & Strümpfe': { cx: 240, y: 420, w: 140, rank: 0 },
  'Beinwärmer':             { cx: 240, y: 500, w: 130, rank: 1 }
};
const slotOf = it => (it.cat === 'accessoires' || it.cat === 'schmuck' ? SLOTS[it.sub] : SLOTS[it.cat]) || { cx: 240, y: 300, w: 160, rank: 4 };

// Beispielteile, damit man gleich etwas zum Ausprobieren hat (löschbar)
const DEMO_ITEMS = [];   // keine Beispielteile mehr

// Eigene Unterkategorien (vom Nutzer angelegt) – im Browser gespeichert
function customSubs() {
  try { return JSON.parse(localStorage.getItem('klamotten.customSubs') || '{}'); } catch (e) { return {}; }
}
function addCustomSub(catId, name) {
  const c = customSubs();
  (c[catId] = c[catId] || []);
  if (!c[catId].includes(name)) c[catId].push(name);
  try { localStorage.setItem('klamotten.customSubs', JSON.stringify(c)); } catch (e) {}
  if (window.onSubsSaved) window.onSubsSaved(c);
}
function subsOf(catId) {
  const cat = CATS.find(c => c.id === catId);
  if (!cat) return [];
  const extra = customSubs()[catId] || [];
  return [...cat.subs, ...extra.filter(s => !cat.subs.includes(s))];
}
