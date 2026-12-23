/* =========================================================
   صدى | الاتصال بقاعدة البيانات، خفيف وبلا مكتبة: طلبات عادية (REST) لا تشغل من حد الاتصالات المتزامنة
   الأوضاع: firebase (إعدادات firebase-config.js) ، local (?net=local تجربة على هذا المتصفح) ، emu (?fbemu= للاختبار المحلي) ، none
   المجيب: دخول مجهول بمعرّف عشوائي، بلا اسم ولا بريد. المالك: دخول Google في صفحة المراجعة فقط.
   كل المسارات نسبية إلى sada/
   ========================================================= */
window.SadaNet = (() => {
  'use strict';
  const P = new URLSearchParams(location.search), CFG = window.SADA_FIREBASE && window.SADA_FIREBASE.databaseURL ? window.SADA_FIREBASE : null;
  const EMU = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? P.get('fbemu') : null;
  const MODE = EMU ? 'emu' : P.get('net') === 'local' || window.SADA_LOCAL ? 'local' : CFG ? 'firebase' : 'none';
  const TS = { '.sv': 'timestamp' }, INC = { '.sv': { increment: 1 } };
  const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }, del(k) { try { localStorage.removeItem(k); } catch { /* تجاهل */ } } };
  const err = (code, status = 0) => Object.assign(new Error(code), { code, status });

  // ---------- قاعدة البيانات ----------
  async function rest(method, path, body, token) {
    const base = EMU ? `http://${EMU}/` : CFG.databaseURL.replace(/\/?$/, '/'), q = new URLSearchParams(); if (EMU) q.set('ns', 'athar-sada'); if (token) q.set('auth', token);
    let r; try { r = await fetch(`${base}sada${path ? '/' + path : ''}.json?${q}`, { method, body: body === undefined ? undefined : JSON.stringify(body), keepalive: method === 'PATCH' }); } catch { throw err('offline'); }
    if (r.status === 401 || r.status === 403) throw err('denied', r.status); if (!r.ok) throw err('server', r.status); return r.json();
  }
  // شجرة محلية للتجربة بلا إنترنت
  const LK = 'athar-sada-local', tree = () => ls.get(LK) || { open: true };
  const at = (o, ks) => ks.reduce((x, k) => (x && typeof x === 'object' && k in x ? x[k] : null), o);
  function put(o, ks, v) { let x = o; ks.slice(0, -1).forEach((k) => { x = x[k] = x[k] && typeof x[k] === 'object' ? x[k] : {}; }); const k = ks[ks.length - 1]; if (v && v['.sv']) v = v['.sv'] === 'timestamp' ? Date.now() : (x[k] || 0) + 1; else if (v && typeof v === 'object' && !Array.isArray(v)) { v = { ...v }; Object.keys(v).forEach((i) => { if (v[i] && v[i]['.sv'] === 'timestamp') v[i] = Date.now(); }); } if (v === null) delete x[k]; else x[k] = v; }
  async function local(method, path, body) {
    const t = tree(), ks = path.split('/').filter(Boolean); if (method === 'GET') return ks.length ? at(t, ks) : t;
    if (method === 'PATCH') Object.keys(body).forEach((p) => put(t, ks.concat(p.split('/')), body[p])); else put(t, ks, method === 'DELETE' ? null : body);
    if (!ls.set(LK, t)) throw err('offline'); return body;
  }
  const call = (...a) => (MODE === 'local' ? local(...a) : MODE === 'none' ? Promise.reject(err('none')) : rest(...a));

  // ---------- المجيب: معرّف عشوائي لا يدل على صاحبه ----------
  const AK = 'athar-sada-anon', b64 = (o) => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  const fake = (uid) => { const t = Math.floor(Date.now() / 1000); return `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: uid, user_id: uid, iat: t, exp: t + 3600, aud: 'athar-sada', iss: 'https://securetoken.google.com/athar-sada', firebase: { sign_in_provider: 'anonymous', identities: {} } })}.`; };
  let busy = null;
  async function google(url, body, form) {
    let r; try { r = await fetch(`${url}?key=${CFG.apiKey}`, { method: 'POST', headers: { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' }, body: form ? new URLSearchParams(body) : JSON.stringify(body) }); } catch { throw err('offline'); }
    const j = await r.json().catch(() => ({})); if (r.ok) return j; const m = (j.error && j.error.message) || ''; throw err(/TOO_MANY|QUOTA/.test(m) || r.status === 429 ? 'busy' : /USER_|TOKEN|INVALID_REFRESH/.test(m) ? 'expired' : 'auth', r.status);
  }
  function anon(fresh) {
    if (busy) return busy;
    busy = (async () => {
      let a = ls.get(AK); if (MODE !== 'firebase') { if (!a) { a = { uid: 'u' + Math.random().toString(36).slice(2, 12) }; ls.set(AK, a); } return { uid: a.uid, token: MODE === 'emu' ? fake(a.uid) : null }; }
      if (a && !fresh && a.exp > Date.now() + 60e3) return a;
      if (a && a.rt) { try { const j = await google('https://securetoken.googleapis.com/v1/token', { grant_type: 'refresh_token', refresh_token: a.rt }, true); a = { uid: j.user_id, token: j.id_token, rt: j.refresh_token, exp: Date.now() + j.expires_in * 1000 }; ls.set(AK, a); return a; } catch (e) { if (e.code !== 'expired') throw e; } }
      const j = await google('https://identitytoolkit.googleapis.com/v1/accounts:signUp', { returnSecureToken: true }); a = { uid: j.localId, token: j.idToken, rt: j.refreshToken, exp: Date.now() + j.expiresIn * 1000 }; ls.set(AK, a); return a;
    })().finally(() => { busy = null; });
    return busy;
  }

  // ---------- المالك: دخول Google (المكتبة تُحمّل في صفحة المراجعة وحدها) ----------
  const SDK = 'https://www.gstatic.com/firebasejs/13.4.0/'; let F = null;
  async function sdk() { if (!F) F = Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js')]).then(([a, A]) => { const auth = A.getAuth(a.initializeApp(CFG, 'athar-sada')); auth.languageCode = 'ar'; return { A, auth }; }).catch((e) => { F = null; throw e; }); return F; }
  const owner = {
    // يستدعي cb بالمستخدم أو null
    async watch(cb) { if (MODE === 'none') return cb(null); if (MODE !== 'firebase') return cb(P.get('uid') === 'none' ? null : { uid: P.get('uid') || 'ADMIN_UID', name: 'تجربة' }); const { A, auth } = await sdk(); A.onAuthStateChanged(auth, (u) => cb(u && !u.isAnonymous ? { uid: u.uid, name: u.displayName || u.email || '' } : null)); },
    async signIn() { const { A, auth } = await sdk(), p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await A.signInWithPopup(auth, p); },
    async signOut() { if (MODE === 'firebase') { const { A, auth } = await sdk(); await A.signOut(auth); } },
    async token() { if (MODE === 'emu') return fake(P.get('uid') || 'ADMIN_UID'); if (MODE !== 'firebase') return null; const { auth } = await sdk(); return auth.currentUser ? auth.currentUser.getIdToken() : null; }
  };
  return { mode: MODE, TS, INC, ls, anon, owner, get: (p, t) => call('GET', p, undefined, t), patch: (b, t) => call('PATCH', '', b, t), put: (p, b, t) => call('PUT', p, b, t), del: (p, t) => call('DELETE', p, undefined, t) };
})();
