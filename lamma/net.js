/* =========================================================
   لَمّة | طبقة الاتصال
   LammaNet.open('online' | 'local') → { uid, get, set, update, watch, status, offset, presence, as, local }
     online : Firebase Realtime Database مع دخول مجهول (الهوية هي أساس حماية السر في القواعد)
     local  : شجرة في متصفح واحد (تبويبات، أو آليون)، وتطبّق قراءة السر بنفس منطق القواعد
   كل المسارات نسبية إلى lamma/
   للاختبار على الجهاز فقط: ?fbemu=127.0.0.1:9000&uid=<معرّف>
   ========================================================= */
window.LammaNet = (() => {
  'use strict';
  const params = new URLSearchParams(location.search), DEV = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const EMU = DEV && params.get('fbemu');
  const FB = EMU ? { apiKey: 'x', databaseURL: 'https://athar-lamma.firebaseio.com', projectId: 'athar-lamma' } : (window.LAMMA_FIREBASE && window.LAMMA_FIREBASE.databaseURL ? window.LAMMA_FIREBASE : null);
  const online = !!FB && params.get('net') !== 'local';
  const ROOT = 'lamma/', TS = Object.freeze({ '.sv': 'timestamp' });

  // =========================== Firebase ===========================
  // طبقة الاتصال المشتركة (assets/athar-net.js): اتصال عند الحاجة فقط، وفصل الخامل، ورسالة الازدحام
  let L = null;
  async function fb(x) {
    if (!L) L = window.AtharNet.link({
      app: 'athar-lamma', conf: FB, root: ROOT, name: 'لَمّة',
      // نفس الجهاز يرجع بنفس المعرّف المجهول، حتى لو بُني الاتصال من جديد
      auth: async (A, app, SDK) => { const U = await import(SDK + 'firebase-auth.js'); return (await U.signInAnonymously(U.getAuth(app))).user.uid; },
      mock: () => { const u = params.get('uid') || 'dev'; return { sub: u, user_id: u }; }
    });
    const uid = await L.op(() => L.uid(), Object.assign({ get: true }, x));
    return {
      uid, local: false, TS, get: L.get, set: (p, v) => L.set(p, v), update: (p, o) => L.update(p, o),
      watch: (p, cb, err) => L.watch(p, cb, err || (() => {})), status: (cb) => L.onStatus((on) => cb(on)), offset: L.offset,
      // الحضور: يُعاد تسجيله مع كل رجعة اتصال، لا مرة واحدة فقط
      presence: (p) => L.each(async (D, db) => { const r = D.ref(db, ROOT + p); try { await D.onDisconnect(r).update({ on: false, at: TS }); await D.update(r, { on: true, at: TS }); } catch { /* أُخرج من الغرفة */ } }),
      async bye(p) { try { await L.op((D, db) => D.onDisconnect(D.ref(db, ROOT + p)).cancel()); } catch { /* تجاهل */ } }
    };
  }

  // =========================== المحلي ===========================
  const LKEY = 'athar-lamma-local', watchers = new Set(); let bc = null, bound = false, last = '';
  const load = () => { try { return JSON.parse(localStorage.getItem(LKEY) || '{}') || {}; } catch { return mem; } };
  let mem = {};
  function save(t) { mem = t; try { localStorage.setItem(LKEY, JSON.stringify(t)); } catch { /* تجاهل */ } try { bc && bc.postMessage(1); } catch { /* تجاهل */ } notify(); }
  const parts = (p) => p.split('/').filter(Boolean), at = (t, p) => parts(p).reduce((o, k) => (o && typeof o === 'object' && k in o ? o[k] : null), t);
  const stamp = (v) => { if (v && typeof v === 'object') { if (v['.sv']) return Date.now(); const o = {}; Object.keys(v).forEach((k) => { const x = stamp(v[k]); if (x != null) o[k] = x; }); return Object.keys(o).length ? o : null; } return v === undefined ? null : v; };
  function put(t, p, v) {
    const ks = parts(p), chain = [t]; v = stamp(v); let o = t;
    for (let i = 0; i < ks.length - 1; i++) { if (!o[ks[i]] || typeof o[ks[i]] !== 'object') { if (v === null) return; o[ks[i]] = {}; } o = o[ks[i]]; chain.push(o); }
    if (v === null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v;
    for (let i = chain.length - 1; i > 0; i--) if (!Object.keys(chain[i]).length) delete chain[i - 1][ks[i - 1]];
  }
  function notify() { const t = load(); watchers.forEach((w) => { const v = at(t, w.p), j = JSON.stringify(v); if (j !== w.last) { w.last = j; try { w.cb(v); } catch (e) { console.error(e); } } }); }
  const DENY = () => Promise.reject(Object.assign(new Error('Permission denied'), { code: 'PERMISSION_DENIED' }));
  // نفس منطق lamma/tools/make-rules.js لقراءة sec/
  function mayRead(t, p, uid) {
    const m = parts(p); if (m[1] !== 'sec') return m[1] === 'pub' || m[1] === 'live'; if (!m[3]) return false;
    const room = t[m[0]] || {}, P = room.pub || {}, r = m[2], S = (room.sec || {})[r] || {}, rd = (P.rd || {})[r]; if (!rd) return false;
    if (m[3] === 'k') { const st = P.st || {}, x = String(+m[5] + 1), o = (P.op || {})[r] || {}; return !!o.k || (P.host === uid && st.ph === 'krev') || (st.r === r && st.i === x && !!m[5] && ((rd.h || {})[x] || {})[uid] === m[4]); }
    if (/^h[sztv]?$/.test(m[3])) { const o = (P.op || {})[r] || {}, st = P.st || {}, now = st.r === r; return !!o.h || (m[3] === 'h' && now && (st.ph === 'hv' || (st.ph === 'hm' && P.host === uid))) || (m[3] === 'hz' && now && st.ph === 'hm' && P.host === uid); }
    const op = (P.op || {})[r] || {}, me = (rd.u || {})[uid], f = Object.keys(S.f || {}); if (m[3] === 'f' || m[3] === 'v') return !!op.f;
    const fake = f.length === rd.n ? f.reduce((s, k) => s + S.f[k], 0) % rd.n : null; if (m[3] === 'w' && op.w) return true;
    return me != null && fake != null && (m[3] === 'out' ? me === fake : m[3] === 'w' && me !== fake);
  }
  function local(uid) {
    if (!bound) { bound = true; try { bc = new BroadcastChannel(LKEY); bc.onmessage = notify; } catch { /* تجاهل */ } addEventListener('storage', (e) => { if (e.key === LKEY) notify(); }); }
    const api = {
      uid, local: true, TS,
      get: (p) => { const t = load(); return mayRead(t, p, uid) ? Promise.resolve(at(t, p)) : DENY(); },
      set: (p, v) => { const t = load(); put(t, p, v); save(t); return Promise.resolve(); },
      update: (p, o) => { const t = load(); Object.keys(o).forEach((k) => put(t, p + '/' + k, o[k])); save(t); return Promise.resolve(); },
      watch(p, cb) { const w = { p, cb, last: undefined }; watchers.add(w); setTimeout(() => { if (!watchers.has(w)) return; const v = at(load(), p); w.last = JSON.stringify(v); cb(v); }, 15); return () => watchers.delete(w); },
      status: (cb) => { setTimeout(() => cb(true), 15); return () => {}; }, offset: () => () => {},
      presence(p) {
        const off = () => { const t = load(); if (at(t, p)) { put(t, p + '/on', false); put(t, p + '/at', TS); save(t); } }, on = () => { if (at(load(), p)) api.update(p, { on: true, at: TS }); };
        on(); addEventListener('pagehide', off); addEventListener('pageshow', on); return () => { removeEventListener('pagehide', off); removeEventListener('pageshow', on); };
      },
      bye: () => Promise.resolve(), as: (u) => local(u),
      mayStart(c, r, i, late) { const P = at(load(), `${c}/pub`), S = at(load(), `${c}/sec/${r}`), n = P.rd[r].n, sum = (k) => [...Array(n).keys()].reduce((a, j) => a + ((S[k] || {})[j] || 0), 0), f = sum('f') % n; return late ? i !== f : i === (f + 1 + sum('s') % (n - 1)) % n; },
      // حَبْكَة: ما كانت القاعدة سترفضه (من كتب الصحيحة)، وخانة الآلي نفسه
      isTruth(c, r, n) { const S = at(load(), `${c}/sec/${r}`) || {}; return !!(S.ht && S.h && S.h[S.ht] && S.h[S.ht].n === n); }, mine: (c, r, i) => Promise.resolve(at(load(), `${c}/sec/${r}/hs/${i}`)),
      truth: (c, r, i) => (mayRead(load(), `${c}/sec/${r}/out`, at(load(), `${c}/pub/rd/${r}/i/${i}`)) ? 'fake' : 'safe') // ما كانت قاعدة lv ستقبله
    };
    return api;
  }
  function localUid() { let u = null; try { u = sessionStorage.getItem('lamma-uid'); } catch { /* تجاهل */ } if (!u) { u = 'u' + Array.from({ length: 11 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 32)]).join(''); try { sessionStorage.setItem('lamma-uid', u); } catch { /* تجاهل */ } } return u; }

  // عمر الغرفة: من إنشائها أو آخر جولة أو آخر من دخلها. يحذفها قائدها، وإن غاب فأي لاعب فيها يأخذ مكانه ثم يحذفها
  const rooms = online && window.AtharNet.rooms({
    id: 'lamma', now: () => (L ? L.now() : Date.now()),
    at: async (c, x) => { await fb(x); const v = await L.get(c + '/pub', x), max = (o, k) => Object.values(o || {}).reduce((m, i) => Math.max(m, +(i && i[k]) || 0), 0); return v && v.host ? Math.max(+v.c || 0, max(v.qs, 'at'), max(v.p, 'j')) : null; },
    drop: async (c, x) => { const u = await fb(x).then((n) => n.uid), h = await L.get(c + '/pub/host', x); if (h !== u) await L.set(c + '/pub/host', u, x); return L.remove(c, x); }
  });
  return { online, TS, rooms, open: (mode) => (mode === 'online' && online ? fb() : Promise.resolve(local(localUid()))) };
})();
