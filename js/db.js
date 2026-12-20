// Speicher. Drei Stufen:
//  1. "ordner": läuft die App über server.py (start.bat / start.command), liegt alles im Ordner "daten"
//     neben der App und wandert mit dem Ordner auf andere Rechner (Windows und Mac).
//  2. "browser": sonst IndexedDB im Browser (nur dieser Browser).
//  3. "temp": falls auch das nicht geht, nur im Arbeitsspeicher.

const DB = (() => {
  let idb = null, server = false;
  const STORES = ['items', 'outfits', 'meta'];
  const mem = { items: new Map(), outfits: new Map(), meta: new Map() };

  /* ---- Browser-Speicher (IndexedDB) ---- */
  function idbOpen() {
    return new Promise(resolve => {
      try {
        const r = indexedDB.open('klamotten', 1);
        r.onupgradeneeded = () => STORES.forEach(s => r.result.createObjectStore(s, { keyPath: 'id' }));
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => resolve(null);
        r.onblocked = () => resolve(null);
      } catch (e) { resolve(null); }
    });
  }
  const ireq = r => new Promise((ok, err) => { r.onsuccess = () => ok(r.result); r.onerror = () => err(r.error); });
  const istore = (d, s, mode) => d.transaction(s, mode).objectStore(s);

  /* ---- Ordner-Speicher (server.py) ---- */
  const j = async (url, opts) => {
    const r = await fetch(url, opts);
    if (!r.ok && r.status !== 404) throw new Error(url + ' ' + r.status);
    return r;
  };
  const withBlob = async it => {
    if (it && it.img) {
      try { it.blob = await (await j('/daten/bilder/' + encodeURIComponent(it.img))).blob(); } catch (e) {}
    }
    return it;
  };
  const srv = {
    async all(s) {
      const list = await (await j('/api/' + s)).json();
      return s === 'items' ? Promise.all(list.map(withBlob)) : list;
    },
    async get(s, id) {
      const r = await j(`/api/${s}/${encodeURIComponent(id)}`);
      if (r.status === 404) return undefined;
      const it = await r.json();
      return s === 'items' ? withBlob(it) : it;
    },
    async put(s, v) {
      const { blob, ...rest } = v;
      if (s === 'items' && blob instanceof Blob) {
        const r = await j('/api/img/' + encodeURIComponent(v.id), { method: 'PUT', headers: { 'Content-Type': blob.type || 'image/png' }, body: blob });
        v.img = rest.img = (await r.json()).img;
      }
      await j(`/api/${s}/${encodeURIComponent(v.id)}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rest) });
    },
    async del(s, id) { await j(`/api/${s}/${encodeURIComponent(id)}`, { method: 'DELETE' }); }
  };

  async function serverAvailable() {
    if (!/^https?:$/.test(location.protocol)) return false;
    try {
      const r = await fetch('/api/ping', { cache: 'no-store' });
      return (await r.json()).klamotten === 1;
    } catch (e) { return false; }
  }

  // Einmalig: Daten, die früher nur im Browser lagen, in den Ordner übernehmen.
  async function migrate() {
    if (await srv.get('meta', 'migrated')) return;
    const old = await idbOpen();
    if (old) {
      for (const s of STORES) {
        const rows = await ireq(istore(old, s, 'readonly').getAll());
        for (const row of rows) await srv.put(s, row);
      }
      old.close();
    }
    await srv.put('meta', { id: 'migrated', v: 1 });
  }

  async function open() {
    if (await serverAvailable()) {
      try { await migrate(); server = true; return true; } catch (e) { server = false; }
    }
    idb = await idbOpen();
    return !!idb;
  }

  return {
    open,
    mode: () => server ? 'ordner' : idb ? 'browser' : 'temp',
    persistent: () => server || !!idb,
    all: s => server ? srv.all(s) : idb ? ireq(istore(idb, s, 'readonly').getAll()) : Promise.resolve([...mem[s].values()]),
    get: (s, id) => server ? srv.get(s, id) : idb ? ireq(istore(idb, s, 'readonly').get(id)) : Promise.resolve(mem[s].get(id)),
    put: (s, v) => server ? srv.put(s, v) : idb ? ireq(istore(idb, s, 'readwrite').put(v)) : (mem[s].set(v.id, v), Promise.resolve()),
    del: (s, id) => server ? srv.del(s, id) : idb ? ireq(istore(idb, s, 'readwrite').delete(id)) : (mem[s].delete(id), Promise.resolve())
  };
})();
