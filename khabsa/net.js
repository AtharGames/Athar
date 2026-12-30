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
  const conf = emu ? { apiKey: 'x', projectId: 'khabsa-test', databaseURL: 'https://khabsa-test.firebaseio.com' }
    : (window.KHABSA_FIREBASE && window.KHABSA_FIREBASE.databaseURL ? window.KHABSA_FIREBASE : null);
  const TS = { '.sv': 'timestamp' }, ROOT = 'khabsa/';

  // طبقة الاتصال المشتركة (assets/athar-net.js): اتصال عند الحاجة فقط، وفصل الخامل، ورسالة الازدحام
  function cloud() {
    const L = window.AtharNet.link({ app: 'khabsa', conf, root: ROOT, name: 'خبصة' }), at = (D, db, p) => D.ref(db, ROOT + p);
    return {
      rooms: window.AtharNet.rooms({ id: 'khabsa', net: L, ttl: 7205e3 }), // ساعتان، والقواعد لا تقبل الحذف قبلها
      TS, cloud: true, get: L.get, set: L.set, remove: L.remove, watch: (p, cb) => L.watch(p, cb),
      // معاملة ذرية: أول جهاز ينقل المرحلة هو الذي يُعتمد
      tx: L.tx,
      // الحضور: يُكتب false تلقائيًا عند الانقطاع (اللعبة تعيد تسجيله مع كل رجعة اتصال)
      presence: (p) => L.op(async (D, db) => { const r = at(D, db, p); await D.onDisconnect(r).set(false); return D.set(r, true); }),
      leave: (p) => L.op(async (D, db) => { const r = at(D, db, p); await D.onDisconnect(r).cancel(); return D.set(r, false); }),
      status: (cb) => L.onStatus((on) => cb(on)), offset: L.offset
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
