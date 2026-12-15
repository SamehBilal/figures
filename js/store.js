// Figures live in this browser's IndexedDB. Backups are plain JSON files.
(function () {
  const TEXT = ['name', 'from', 'maker', 'line', 'version', 'scale', 'size', 'release', 'barcode', 'place', 'shop', 'price', 'paid', 'wantEdition', 'notes', 'tint'];
  const PICK = {
    own: ['no', 'ordered', 'yes', 'gone'],
    kind: ['', 'anime', 'movie', 'series', 'game', 'comic'],
    level: ['', 'now', 'must', 'soon', 'maybe'],
    state: ['', 'display', 'sealed', 'boxed'],
    currency: ['EGP', 'USD', 'EUR', 'JPY', 'SAR', 'AED'],
    pose: ['', 'swordsman', 'ninja', 'pirate', 'wizard', 'hero', 'knight', 'trooper', 'samurai', 'idol', 'robot', 'kaiju', 'creature'],
  };
  const BOOL = ['buy', 'top', 'original', 'broken', 'letgo', 'sample'];
  const PICTURE = /^data:image\/(webp|jpeg|png);base64,[\w+/=]+$/;

  // A store link: web addresses only, so a backup file can't slip in anything that runs.
  function link(raw) {
    let text = String(raw?.url ?? '').trim();
    if (!text) return null;
    if (!/^[a-z][a-z\d+.-]*:/i.test(text) || /^[^/:]+\.[^/:]+:\d/.test(text)) text = 'https://' + text;
    try {
      const u = new URL(text);
      if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.') || text.length > 2000) return null;
      return { name: String(raw.name ?? '').trim().slice(0, 80), url: u.href };
    } catch { return null; }
  }

  const needs = f => f.original || f.broken;
  // Only known fields, in known shapes: backup files are checked through here too.
  function clean(raw) {
    const f = {};
    f.id = typeof raw.id === 'string' && /^[\w-]{6,64}$/.test(raw.id) ? raw.id : crypto.randomUUID?.() || 'f' + Date.now() + Math.random().toString(36).slice(2);
    for (const k of TEXT) f[k] = raw[k] == null ? '' : String(raw[k]).trim().slice(0, 5000);
    for (const k in PICK) f[k] = PICK[k].includes(raw[k]) ? raw[k] : PICK[k][0];
    for (const k of BOOL) f[k] = raw[k] === true;
    f.links = (Array.isArray(raw.links) ? raw.links : []).map(link).filter(Boolean).slice(0, 20);
    f.paint = Array.isArray(raw.paint) && raw.paint.length === 3 && raw.paint.every(c => /^#[0-9a-f]{6}$/i.test(c)) ? raw.paint.slice() : [];
    f.release = /^\d{4}(-(0[1-9]|1[0-2]))?$/.test(f.release) ? f.release : '';
    f.tint = /^#[0-9a-f]{6}$/i.test(f.tint) ? f.tint : '';
    f.picture = PICTURE.test(raw.picture) ? raw.picture : '';
    f.added = Number(raw.added) || Date.now();
    f.updated = Number(raw.updated) || Date.now();
    // A figure can't be both here and gone: drop whatever doesn't apply.
    if (f.own !== 'yes') { f.original = f.broken = f.letgo = false; f.state = ''; }
    if (f.own === 'yes' || f.own === 'ordered') f.buy = false;
    if (f.top && (f.own === 'no' || f.own === 'gone')) f.buy = true;
    if (f.top && (f.own === 'ordered' || (f.own === 'yes' && !needs(f)))) f.top = false;
    return f;
  }

  let db;
  const open = () => new Promise((ok, no) => {
    const r = indexedDB.open('my-figures', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('figures', { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
  const run = (mode, fn) => new Promise((ok, no) => {
    const tx = db.transaction('figures', mode), req = fn(tx.objectStore('figures'));
    tx.oncomplete = () => ok(req && req.result);
    tx.onerror = tx.onabort = () => no(tx.error);
  });
  // Other open tabs reload their list after a change here.
  const channel = 'BroadcastChannel' in globalThis ? new BroadcastChannel('my-figures') : null;
  const tell = r => { channel?.postMessage('changed'); return r; };

  const api = {
    clean, link, needs,
    async all() { db = db || await open(); return run('readonly', s => s.getAll()); },
    put: list => run('readwrite', s => { list.forEach(f => s.put(f)); }).then(tell),
    remove: ids => run('readwrite', s => { ids.forEach(id => s.delete(id)); }).then(tell),
    onChange: fn => channel?.addEventListener('message', fn),
  };
  if (typeof module !== 'undefined') { channel?.close(); module.exports = api; } else window.Store = api;
})();
