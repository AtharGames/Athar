/* =========================================================
   خبصة | الاتصال
   Net.cloud() : Firebase Realtime Database (غرف حقيقية)
   Net.memory(): شجرة في ذاكرة الصفحة (التجربة الفردية بلا إنترنت)
   الواجهة واحدة: get, set, remove, watch, tx, presence, status, offset
   ========================================================= */
window.Net = (() => {
  'use strict';
  const q = new URLSearchParams(location.search);
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const emu = LOCAL ? q.get('fbemu') : null; // محاكي للاختبار المحلي فقط
  const conf = emu ? { apiKey: 'x', projectId: 'khabsa-test', databaseURL: `http://${emu}?ns=khabsa-test` }
    : (window.KHABSA_FIREBASE && window.KHABSA_FIREBASE.databaseURL ? window.KHABSA_FIREBASE : null);
  const SDK = q.get('sdk') && LOCAL ? q.get('sdk') : 'https://www.gstatic.com/firebasejs/13.4.0/';
  const TS = { '.sv': 'timestamp' }, ROOT = 'khabsa/';

  function cloud() {
    let ready = null;
    const fb = () => {
      if (!ready) ready = Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-database.js')])
        .then(([A, D]) => ({ D, db: D.getDatabase(A.initializeApp(conf, 'khabsa')) }))
        .catch((e) => { ready = null; throw e; });
      return ready;
    };
    const ref = async (path) => { const { D, db } = await fb(); return [D, D.ref(db, ROOT + path)]; };
    const listen = (path, cb, raw) => {
      let off = null, closed = false, timer = 0;
      const go = () => fb().then(({ D, db }) => {
        if (closed) return;
        off = D.onValue(D.ref(db, raw ? path : ROOT + path), (s) => cb(s.val()), (e) => console.warn('[khabsa]', path, e && e.message));
      }).catch(() => { timer = setTimeout(go, 3000); });
      go();
      return () => { closed = true; clearTimeout(timer); if (off) off(); };
    };
    return {
      TS, cloud: true,
      async get(p) { const [D, r] = await ref(p); return (await D.get(r)).val(); },
      async set(p, v) { const [D, r] = await ref(p); return D.set(r, v); },
      async remove(p) { const [D, r] = await ref(p); return D.remove(r); },
      watch: (p, cb) => listen(p, cb),
      // معاملة ذرية: أول جهاز ينقل المرحلة هو الذي يُعتمد
      async tx(p, fn) { const [D, r] = await ref(p); return (await D.runTransaction(r, fn, { applyLocally: false })).committed; },
      // الحضور: يُكتب false تلقائيًا عند الانقطاع
      async presence(p) { const [D, r] = await ref(p); await D.onDisconnect(r).set(false); return D.set(r, true); },
      async leave(p) { const [D, r] = await ref(p); await D.onDisconnect(r).cancel(); return D.set(r, false); },
      status: (cb) => listen('.info/connected', (v) => cb(!!v), true),
      offset: (cb) => listen('.info/serverTimeOffset', (v) => cb(+v || 0), true)
    };
  }

  function memory(from) {
    let tree = from || {}; const subs = new Set();
    const ks = (p) => p.split('/').filter(Boolean);
    const clean = (v) => {
      if (v && typeof v === 'object') {
        if (v['.sv']) return Date.now();
        const o = {}; Object.keys(v).forEach((k) => { const x = clean(v[k]); if (x !== null && x !== undefined) o[k] = x; });
        return Object.keys(o).length ? o : null;
      }
      return v === undefined ? null : v;
    };
    const at = (p) => ks(p).reduce((o, k) => (o && typeof o === 'object' && k in o ? o[k] : null), tree);
    const put = (p, v) => {
      const a = ks(p), last = a.pop(); let o = tree;
      a.forEach((k) => { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; o = o[k]; });
      v = clean(v); if (v === null) delete o[last]; else o[last] = v;
      subs.forEach((w) => { const x = at(w.p), j = JSON.stringify(x); if (j !== w.j) { w.j = j; w.cb(x && JSON.parse(j)); } });
      return Promise.resolve();
    };
    return {
      TS, cloud: false, dump: () => tree,
      get: (p) => Promise.resolve(at(p)), set: put, remove: (p) => put(p, null),
      watch(p, cb) { const w = { p, cb, j: undefined }; subs.add(w); setTimeout(() => { if (!subs.has(w)) return; const x = at(p); w.j = JSON.stringify(x); cb(x && JSON.parse(w.j)); }, 0); return () => subs.delete(w); },
      tx(p, fn) { const cur = at(p), r = fn(cur && JSON.parse(JSON.stringify(cur))); if (r === undefined) return Promise.resolve(false); return put(p, r).then(() => true); },
      presence: (p) => put(p, true), leave: (p) => put(p, false),
      status(cb) { cb(true); return () => {}; }, offset(cb) { cb(0); return () => {}; }
    };
  }
  return { cloud, memory, ready: !!conf };
})();
