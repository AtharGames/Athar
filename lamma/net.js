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
  const ROOT = 'lamma/', SDK = 'https://www.gstatic.com/firebasejs/13.4.0/', TS = Object.freeze({ '.sv': 'timestamp' });

  // =========================== Firebase ===========================
  let fbp = null;
  function fb() {
    if (!fbp) fbp = (async () => {
      const [A, D] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-database.js')]);
      const app = A.initializeApp(FB, 'athar-lamma'), db = D.getDatabase(app); let uid;
      if (EMU) { uid = params.get('uid') || 'dev'; const [h, p] = EMU.split(':'); D.connectDatabaseEmulator(db, h, +p, { mockUserToken: { sub: uid, user_id: uid } }); }
      else { const U = await import(SDK + 'firebase-auth.js'); uid = (await U.signInAnonymously(U.getAuth(app))).user.uid; }
      const ref = (p) => D.ref(db, ROOT + p);
      const sub = (r, cb, err) => D.onValue(r, (s) => cb(s.val()), err || (() => {}));
      return {
        uid, local: false, TS,
        get: async (p) => (await D.get(ref(p))).val(),
        set: (p, v) => D.set(ref(p), v), update: (p, o) => D.update(ref(p), o),
        watch: (p, cb, err) => sub(ref(p), cb, err),
        status: (cb) => sub(D.ref(db, '.info/connected'), (v) => cb(!!v)),
        offset: (cb) => sub(D.ref(db, '.info/serverTimeOffset'), (v) => cb(+v || 0)),
        // الحضور: يُعاد تسجيله مع كل رجعة اتصال، لا مرة واحدة فقط
        presence(p) {
          return sub(D.ref(db, '.info/connected'), async (v) => { if (!v) return; try { await D.onDisconnect(ref(p)).update({ on: false, at: TS }); await D.update(ref(p), { on: true, at: TS }); } catch { /* أُخرج من الغرفة */ } });
        },
        async bye(p) { try { await D.onDisconnect(ref(p)).cancel(); } catch { /* تجاهل */ } }
      };
    })().catch((e) => { fbp = null; throw e; });
    return fbp;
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
      truth: (c, r, i) => (mayRead(load(), `${c}/sec/${r}/out`, at(load(), `${c}/pub/rd/${r}/i/${i}`)) ? 'fake' : 'safe') // ما كانت قاعدة lv ستقبله
    };
    return api;
  }
  function localUid() { let u = null; try { u = sessionStorage.getItem('lamma-uid'); } catch { /* تجاهل */ } if (!u) { u = 'u' + Array.from({ length: 11 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 32)]).join(''); try { sessionStorage.setItem('lamma-uid', u); } catch { /* تجاهل */ } } return u; }

  return { online, TS, open: (mode) => (mode === 'online' && online ? fb() : Promise.resolve(local(localUid()))) };
})();
