/* =========================================================
   أثَر | الاتصال المشترك لألعاب الغرف (Firebase Realtime Database)
   الخطة المجانية تسمح بـ100 جهاز متصل بكل قاعدة في اللحظة نفسها، فهذا الملف يحافظ على الأماكن:
   ١) تأخير الاتصال: لا يُفتح إلا عند أول عملية فعلية (إنشاء غرفة أو دخولها)، لا عند فتح الصفحة.
   ٢) فصل الخامل: الصفحة المتروكة تنام وتترك مكانها، وترجع لغرفتها وحدها عند العودة أو اللمس.
      الغرفة التي فيها حركة لا تنام أبدًا، والخروج من الغرفة يحرر المكان بعد ثوانٍ.
   ٣) رسالة الازدحام: نفرّق بين ازدحام اللعبة وانقطاع النت، ونعيد المحاولة تلقائيًا.
      (مكتبة Firebase إذا رفضها الخادم تتوقف نهائيًا، فنبني اتصالًا جديدًا في كل محاولة.)
   ٤) App Check: يثبت للخادم أن الطلب من موقعنا. يعمل وحده إذا كان في firebase-config.js للعبة
      appCheckSiteKey (و appCheckProvider: 'enterprise')، ولا شيء يتغير بدونه. إذا حجبت الشبكة خدمة
      التحقق ندخل بلا إثبات بدل أن تتعلق المكتبة. خطوات التفعيل: docs/APP-CHECK.md

   const L = AtharNet.link({ app, conf, root, name, auth, mock })
     app   اسم تطبيق Firebase      root  بادئة المسارات      name  اسم اللعبة في الرسائل
     auth  async (A, app, sdk) ← دخول قبل الاتصال، ويرجّع المعرّف (لَمّة)
     mock  () => رمز المستخدم في المحاكي (للاختبار المحلي)
   L.get / set / update / remove / tx / op(fn, { get, quiet, bg })
   L.watch(path, cb, err)   L.live(make)   ← مراقبة، ويرجّع كلٌّ منهما دالة إيقاف
   L.onStatus(cb(on, idle)) L.offset(cb)  L.each(fn) عند كل اتصال  L.presence(path, on, off)
   quiet: عملية في الخلفية لا تعرض رسالة ازدحام.   bg: نبضة لا تُحسب حركة في الغرفة.

   ٥) عمر الغرفة: من مضى على آخر حركة فيها ١٢ ساعة تُحذف من القاعدة ولا يدخلها أحد (خبصة ونُقرة ساعتان، وقواعدهما تشترطها).
      const S = AtharNet.rooms({ id, net, at, drop, ttl, now })     at(رمز) ← وقت آخر حركة، أو null إن لم توجد
      S.check(رمز) ← 'ok' أو 'none' أو 'old' (وحُذفت)      S.guard(رمز, end) يراقب الغرفة المفتوحة      S.leave() عند الخروج
      وكل غرفة فتحها هذا الجهاز تُسجَّل عليه، فإذا رجع للعبة بعد مدتها حُذفت ولو لم يفتحها أحد.

   للاختبار على الجهاز فقط: ?fbemu=127.0.0.1:9000 و &nt=hide:3000,idle:6000 (بالمللي ثانية) و &ac=1 (App Check وهمي في الاختبار)
   الاختبار: python3 tests/crowd.py
   ========================================================= */
window.AtharNet = (() => {
  'use strict';
  const params = new URLSearchParams(location.search), DEV = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const SDK = (DEV && params.get('sdk')) || 'https://www.gstatic.com/firebasejs/13.4.0/', EMU = DEV ? params.get('fbemu') : null;
  const T = {
    hide: 5 * 60e3,   // صفحة مخفية وغرفتها بلا حركة
    idle: 20 * 60e3,  // صفحة ظاهرة بلا لمس، وغرفتها بلا حركة
    free: 30e3,       // خرج من الغرفة أو ما دخلها
    hint: 2500,       // «نوصّلك…»
    busy: 8000,       // ما اتصلنا: نعرف السبب ونقوله
    lost: 12e3,       // انقطاع في وسط الغرفة
    retry: 10e3,      // بين المحاولات، ويزيد قليلًا كل مرة
    badge: 5000,      // أقصى انتظار لإثبات App Check
    room: 12 * 3600e3 // عمر الغرفة بعد آخر حركة فيها
  };
  if (DEV) (params.get('nt') || '').split(',').forEach((x) => { const [k, v] = x.split(':'); if (k in T && +v > 0) T[k] = +v; });
  const TS = Object.freeze({ '.sv': 'timestamp' });
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // صفحة مضمّنة داخل شاشة المقدّم: الرسائل على الشاشة الأم فقط
  const INNER = (() => { try { return window.parent !== window && window.parent.location.origin === location.origin; } catch { return false; } })();

  // المكتبة تُحمَّل مرة واحدة، وتحميلها لا يفتح اتصالًا
  let lib = null;
  const load = () => lib || (lib = Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-database.js')]).catch((e) => { lib = null; throw e; }));

  // حذف التطبيق ومعه إطار التحقق، وإلا رفض reCAPTCHA أن يُركّب من جديد وتعلّقت المحاولة التالية
  async function wipe(A, app) { const id = 'fire_app_check_' + app.name; try { await A.deleteApp(app); } catch { /* تجاهل */ } const e = document.getElementById(id); if (e) e.remove(); }
  // إثبات App Check قبل الاتصال: 'ok' أو 'bad' (رُفض) أو 'stuck' (خدمة التحقق محجوبة، والمكتبة تنتظرها بلا نهاية)
  const script = (conf) => fetch('https://www.google.com/recaptcha/' + (conf.appCheckProvider === 'enterprise' ? 'enterprise' : 'api') + '.js', { mode: 'no-cors' });
  async function badge(app, conf) {
    try {
      const C = await import(SDK + 'firebase-app-check.js'), ent = conf.appCheckProvider === 'enterprise', key = conf.appCheckSiteKey;
     
      const c = C.initializeAppCheck(app, { provider: ent ? new C.ReCaptchaEnterpriseProvider(key) : new C.ReCaptchaV3Provider(key), isTokenAutoRefreshEnabled: true });
      const stuck = new Promise((r) => { setTimeout(r, T.badge, 'stuck'); script(conf).catch(() => r('stuck')); });
      return await Promise.race([C.getToken(c).then(() => 'ok', () => 'bad'), stuck]);
    } catch (e) { console.warn('[athar-net] app-check', e && e.message); return 'bad'; }
  }

  /* =========================== الحركة =========================== */
  const links = new Set();
  let last = Date.now(), told = 0, eat = 0;
  function touch() {
    last = Date.now();
    if (last - told < 4000) return;
    told = last; say('touch');
  }
  // شاشة المقدّم والصفحة المضمّنة فيها تتشاركان الحركة والصحوة
  function say(m) {
    const send = (w) => { try { w.postMessage({ atharNet: m }, location.origin); } catch { /* تجاهل */ } };
    if (INNER) send(window.parent); else document.querySelectorAll('iframe').forEach((f) => f.contentWindow && send(f.contentWindow));
  }
  addEventListener('message', (e) => {
    if (e.origin !== location.origin || !e.data || !e.data.atharNet) return;
    last = Date.now(); links.forEach((l) => l._wake());
  });
  function human(e) {
    const slept = [...links].some((l) => l._asleep());
    if (slept && e.type !== 'pointermove') { // أول لمسة للصحوة فقط، ولا تضغط زرًا في شاشة قديمة
      if (e.cancelable && e.type === 'keydown') e.preventDefault();
      e.stopPropagation(); eat = Date.now() + 1500; told = Date.now(); say('wake'); links.forEach((l) => l._wake());
    }
    touch();
  }
  ['pointerdown', 'keydown', 'wheel', 'input', 'pointermove'].forEach((n) => addEventListener(n, human, { capture: true, passive: n !== 'keydown' }));
  ['mousedown', 'click'].forEach((n) => addEventListener(n, (e) => { if (Date.now() > eat) return; e.stopPropagation(); e.preventDefault(); if (n === 'click') eat = 0; }, true));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) links.forEach((l) => l._wake()); });

  /* =========================== الاتصال =========================== */
  function link(o) {
    let ctx = null, gen = 0, building = false, on = false, met = false; // met: اتصلنا داخل هذه الغرفة من قبل
    let mode = 'rest', since = 0, tries = 0, why = '', nextAt = 0, checking = false, slow = false, tried = 0, off = 0, n = 0, proof = '';
    const subs = new Set(), jobs = new Set(), stats = new Set(), offs = new Set(), eachs = new Set(), seats = new Map();
    const call = (f, ...a) => { try { f(...a); } catch (e) { console.error(e); } };
    const idle = () => mode === 'rest';
    const tell = () => stats.forEach((f) => call(f, on, idle()));

    // ---------- بناء الاتصال وهدمه ----------
    async function build() {
      const g = ++gen; building = true;
      try {
        const [A, D] = await load(); if (g !== gen) return;
        const init = () => A.getApps().find((a) => a.name === o.app) || A.initializeApp(o.conf, o.app);
        let app = init();
        if (vouch) {
          proof = await badge(app, o.conf); if (g !== gen) return;
          if (proof === 'stuck') { await wipe(A, app); if (g !== gen) return; app = init(); }
        }
        const c = { A, D, app, was: false };
        if (o.auth && !(EMU && o.mock)) c.uid = await o.auth(A, app, SDK);
        if (g !== gen) return;
        c.db = D.getDatabase(app);
        if (EMU) {
          const [h, p] = EMU.split(':'); if (o.mock) c.uid = o.mock().user_id;
          D.connectDatabaseEmulator(c.db, h, +p, o.mock ? { mockUserToken: o.mock() } : undefined);
        }
        ctx = c;
        D.onValue(D.ref(c.db, '.info/connected'), (s) => { if (ctx === c) flip(!!s.val()); });
        D.onValue(D.ref(c.db, '.info/serverTimeOffset'), (s) => { if (ctx !== c || s.val() == null) return; off = +s.val() || 0; offs.forEach((f) => call(f, off)); });
        subs.forEach(attach);
      } catch (e) { if (g === gen) console.warn('[athar-net]', o.app, e && e.message); } finally { if (g === gen) building = false; }
    }
    async function rebuild() { // الخادم رفضنا: المكتبة لا تعيد المحاولة، فنبدأ باتصال جديد
      const c = ctx; ctx = null; gen++; building = true;
      subs.forEach((s) => { s.off = null; });
      if (on) flip(false);
      if (c) await wipe(c.A, c.app);
      if (mode === 'up') build(); else building = false;
    }
    const attach = (s) => { s.off = s.make(ctx.D, ctx.db); };

    function flip(v) {
      if (v === on) return;
      on = v;
      if (!v) { if (mode === 'up') { since = Date.now(); nextAt = 0; why = ''; slow = false; } tell(); return; }
      ctx.was = true; n++; tries = 0; why = ''; if (subs.size) met = true;
      const { D, db } = ctx;
      seats.forEach((x, path) => { if (x.n) take(path, x).catch(() => {}); });
      eachs.forEach((f) => call(f, D, db));
      [...jobs].forEach((j) => { if (j.g !== gen) run(j); });
      UI.close(api); tell();
    }

    // ---------- الحاجة إلى الاتصال ----------
    function want() {
      if (mode === 'up') return;
      const slept = mode === 'sleep';
      mode = 'up'; since = Date.now(); last = since; tries = 0; why = ''; slow = false; nextAt = 0;
      clock();
      if (ctx) ctx.D.goOnline(ctx.db); else if (!building) build();
      if (slept) UI.back(api); else tell();
    }
    function rest() { // ما أحد في الغرفة: نترك المكان
      mode = 'rest'; met = false; seats.clear(); UI.close(api);
      if (ctx) ctx.D.goOffline(ctx.db); on = false; tell();
    }
    function sleep() {
      mode = 'sleep'; if (!document.hidden) UI.sleep(api);
      if (ctx) ctx.D.goOffline(ctx.db);
      if (on) flip(false);
    }
    function wake() { if (mode === 'sleep') want(); }

    // ---------- العمليات ----------
    function run(j) {
      const g = j.g = gen, end = (f) => (v) => { if (g !== gen || !jobs.delete(j)) return; f(v); }; // عملية من اتصال مهدوم تُعاد في الجديد
      new Promise((r) => r(j.fn(ctx.D, ctx.db))).then(end(j.res), end(j.rej));
    }
    // قبل أول اتصال تنتظر العملية في الدور، وبعده تمر مباشرة كعادة المكتبة. القراءة تنتظر الاتصال دائمًا.
    function op(fn, x = {}) {
      if (!x.bg) last = Date.now();
      return new Promise((res, rej) => {
        const j = { fn, res, rej, quiet: !!x.quiet, g: -1 }; jobs.add(j);
        if (mode === 'rest') want();
        if (ctx && (on || (ctx.was && !x.get))) run(j);
      });
    }
    const at = (D, db, path) => D.ref(db, o.root + path);
    const live = (make) => { const s = { make, off: null }; subs.add(s); last = Date.now(); if (on) met = true; if (mode === 'rest') want(); if (ctx) attach(s); return () => { if (!subs.delete(s)) return; last = Date.now(); if (s.off) s.off(); if (!subs.size) met = false; }; };
    function take(path, x) {
      return op(async (D, db) => { const r = at(D, db, path); x.n = n; await D.onDisconnect(r).set(x.off); await D.set(r, x.on); }, { bg: true })
        .catch((e) => { if (seats.get(path) === x) seats.delete(path); throw e; }); // القواعد ترفض من أُخرج من الغرفة
    }

    const api = {
      TS, name: o.name, now: () => Date.now() + off, uid: () => ctx && ctx.uid, touch, op, live,
      get: (path, x) => op(async (D, db) => (await D.get(at(D, db, path))).val(), Object.assign({ get: true }, x)),
      set: (path, v, x) => op((D, db) => D.set(at(D, db, path), v), x),
      update: (path, v, x) => op((D, db) => D.update(at(D, db, path), v), x),
      remove(path, x) { [...seats.keys()].forEach((k) => { if (k === path || k.startsWith(path + '/')) seats.delete(k); }); return op((D, db) => D.remove(at(D, db, path)), x); },
      tx: (path, fn) => op(async (D, db) => (await D.runTransaction(at(D, db, path), fn, { applyLocally: false })).committed),
      watch: (path, cb, err) => live((D, db) => D.onValue(at(D, db, path), (s) => { touch(); cb(s.val()); }, err || ((e) => console.warn('[' + o.app + '] watch', e && e.message)))),
      onStatus(cb) { stats.add(cb); setTimeout(() => stats.has(cb) && call(cb, on, idle()), 0); return () => stats.delete(cb); },
      offset(cb) { offs.add(cb); if (off) setTimeout(() => offs.has(cb) && call(cb, off), 0); return () => offs.delete(cb); },
      each(fn) { eachs.add(fn); if (on) call(fn, ctx.D, ctx.db); return () => eachs.delete(fn); },
      // الحضور: قيمة عند الاتصال، وقيمة يكتبها الخادم عند الانقطاع. ويُعاد تسجيله مع كل رجعة اتصال.
      presence(path, onVal, offVal) { const x = { on: onVal, off: offVal, n: 0 }; seats.set(path, x); return take(path, x); },
      sleeping: () => mode === 'sleep',
      // ---------- للواجهة ----------
      _wake: wake, _asleep: () => mode === 'sleep',
      _again() { nextAt = 0; again(); },
      _left: () => (Date.now() - tried < 3000 ? 0 : Math.max(0, Math.ceil((nextAt - Date.now()) / 1000))),
      _canQuit: () => !subs.size, _proof: () => proof,
      _quit() { const l = [...jobs]; jobs.clear(); UI.close(api); const e = Object.assign(new Error('athar-net: cancelled'), { code: 'cancelled' }); mode = 'rest'; rebuild(); l.forEach((j) => j.rej(e)); tell(); }
    };

    // ---------- المتابعة: كل ثانية ما دمنا نحتاج الاتصال ----------
    let iv = 0;
    const clock = () => { if (!iv) iv = setInterval(tick, 1000); };
    function again() { // محاولة جديدة
      if (mode !== 'up' || on) return;
      tries++; tried = Date.now(); nextAt = Date.now() + T.retry + Math.min(tries, 6) * 2000 + Math.random() * 4000;
      if (why === 'net' && ctx) { ctx.D.goOffline(ctx.db); ctx.D.goOnline(ctx.db); } else if (why === 'net') { if (!building) build(); } else rebuild();
    }
    async function check() { // لماذا لم نتصل؟ خادم القاعدة يرد على الطلبات العادية حتى وهو ممتلئ
      checking = true; let ok = false; const t0 = Date.now(), g = new AbortController(), k = setTimeout(() => g.abort(), 7000);
      if (navigator.onLine !== false) { try { await fetch(EMU ? `http://${EMU}/.json?ns=probe` : o.conf.databaseURL + '/.json?shallow=true', { mode: 'no-cors', cache: 'no-store', signal: g.signal }); ok = true; } catch { /* ما فيه نت */ } }
      clearTimeout(k); checking = false;
      if (mode !== 'up' || on) return;
      if (ok && !why && !slow && Date.now() - t0 > 2500) { slow = true; since = Date.now(); return; } // نت بطيء: نعطيه مهلة ثانية
      why = ok ? 'busy' : 'net'; if (!nextAt) nextAt = Date.now() + T.retry * .6 + Math.random() * 3000;
      UI.show(api, why, met);
    }
    function tick() {
      const now = Date.now(), q = !subs.size && jobs.size && [...jobs].every((j) => j.quiet);
      if (mode === 'rest') { clearInterval(iv); iv = 0; return; }
      if (mode === 'sleep') { if (!subs.size) rest(); return; }
      if (on) {
        if (jobs.size) return;
        if (!subs.size) { if (now - last > T.free) rest(); return; }
        if (now - last > (document.hidden ? T.hide : T.idle)) sleep();
        return;
      }
      if (document.hidden) { since = Math.max(since, now - T.hint); if (nextAt) nextAt = Math.max(nextAt, now + 1500); return; } // لا نزاحم من الخلفية
      const w = now - since;
      if (q) { if (w > T.busy) { [...jobs].forEach((j) => { jobs.delete(j); j.rej(new Error('athar-net: busy')); }); mode = 'rest'; rebuild(); tell(); } return; }
      if (!why && w > T.hint && !met) UI.wait(api);
      if (!why && !checking && w > (met ? T.lost : T.busy)) return void check();
      if (why && nextAt && now >= nextAt) { again(); if (!checking) setTimeout(() => { if (!on && mode === 'up' && !checking) check(); }, 3500); }
      UI.beat(api);
    }

    // نجهّز المكتبة مع أول لمسة في الصفحة، فيكون الدخول سريعًا (تحميلها لا يفتح اتصالًا)
    const vouch = !!o.conf.appCheckSiteKey && (!DEV || !!params.get('ac'));
    const warm = () => { load().catch(() => {}); if (vouch) { import(SDK + 'firebase-app-check.js').catch(() => {}); script(o.conf).catch(() => {}); } removeEventListener('pointerdown', warm); removeEventListener('focusin', warm); };
    addEventListener('pointerdown', warm, { passive: true }); addEventListener('focusin', warm);
    links.add(api);
    return api;
  }

  /* =========================== عمر الغرفة =========================== */
  function rooms(o) {
    const KEY = 'athar-rooms-' + o.id, ttl = o.ttl || T.room, BG = { bg: true, quiet: true }, now = o.now || (o.net && o.net.now) || Date.now;
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
    const note = (c, t) => { const l = read(); if (t) l[c] = t; else if (c in l) delete l[c]; else return; try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* تجاهل */ } };
    // آخر حركة: وقت بداية الجولة أو إنشاء الغرفة أيهما أحدث
    const at = o.at || (async (c, x) => { const s = await o.net.get(c + '/s', x); return s ? Math.max(+s.at || 0, +s.c || 0) : null; });
    const drop = o.drop || ((c, x) => o.net.remove(c, x));
    async function check(c, x) {
      const t = await at(c, x);
      if (t === null) { note(c); return 'none'; }
      if (now() - t <= ttl) return 'ok';
      try { await drop(c, x); note(c); } catch (e) { if (/denied/i.test(String(e && (e.code || e.message)))) note(c); console.warn('[athar-net] room', o.id, e && e.message); }
      return 'old';
    }
    let open = null, iv = 0, look = null;
    function leave() { open = null; clearInterval(iv); if (look) document.removeEventListener('visibilitychange', look); look = null; }
    function guard(c, end) {
      leave(); open = c; note(c, Date.now());
      const gap = Math.min(10 * 60e3, ttl / 4); let seen = Date.now(), busy = false;
      const f = look = async () => {
        if (busy || document.hidden || Date.now() - seen < gap) return;
        busy = true;
        try { const r = await check(c, BG); seen = Date.now(); if (look === f) { if (r === 'ok') note(c, seen); else { leave(); if (r === 'old' && end) end(); } } } catch { /* انقطاع: نعيد لاحقًا */ }
        busy = false;
      };
      iv = setInterval(f, Math.min(30e3, gap)); document.addEventListener('visibilitychange', f);
    }
    // غرف فتحها هذا الجهاز وانتهت مدتها: لا نتصل إلا إذا وُجدت
    setTimeout(async () => { for (const [c, t] of Object.entries(read()).slice(0, 8)) if (c !== open && Date.now() - t > ttl) try { await check(c, BG); } catch { return; } }, 3000);
    return { ttl, check, guard, leave, past: (c) => !(Date.now() - read()[c] <= ttl) }; // past: لم نرها حية خلال مدتها
  }

  /* =========================== الرسائل =========================== */
  const UI = (() => {
    const css = `
.an-pill{position:fixed;z-index:10000;inset-inline:0;top:max(12px,env(safe-area-inset-top));margin-inline:auto;width:max-content;max-width:calc(100vw - 32px);display:flex;align-items:center;gap:10px;min-height:44px;padding:8px 18px;border:0;border-radius:999px;background:#0A2463;color:#fff;font:700 15px/1.5 "Thmanyah Sans","IBM Plex Sans Arabic",Tahoma,sans-serif;box-shadow:0 10px 28px rgba(3,12,38,.35);animation:anUp .32s cubic-bezier(.2,1.2,.4,1)}
button.an-pill{cursor:pointer}
.an-dots{display:flex;gap:4px;flex:none}.an-dots i{width:7px;height:7px;border-radius:50%;background:#5CC2F5;animation:anDot 1s ease-in-out infinite}.an-dots i:nth-child(2){animation-delay:.15s}.an-dots i:nth-child(3){animation-delay:.3s}
.an-ov{position:fixed;inset:0;z-index:10001;display:grid;place-items:center;padding:16px;overflow:auto;background:var(--scrim,rgba(3,12,38,.72));font-family:"Thmanyah Sans","IBM Plex Sans Arabic",Tahoma,sans-serif;animation:anIn .2s ease-out}
.an-box{width:min(27rem,100%);background:#fff;color:#0A2463;border-radius:24px;padding:22px 20px 20px;text-align:center;box-shadow:0 24px 60px rgba(3,12,38,.4);animation:anUp .36s cubic-bezier(.2,1.15,.4,1)}
.an-box svg{display:block;width:min(13rem,62%);height:auto;margin:0 auto 10px}
.an-box h2{margin:0 0 6px;font-size:1.5rem;font-weight:700;line-height:1.4;color:#0A2463}
.an-box p{margin:0;font-size:1rem;font-weight:500;line-height:1.75;color:#33507F;text-wrap:balance}
.an-next{display:inline-block;margin:12px 0 0;min-height:1.7em;font-size:.95rem;font-weight:700;color:#1547A8}
.an-btns{display:flex;gap:10px;margin-top:14px}
.an-btns button{flex:1;min-height:50px;padding:8px 14px;border-radius:14px;border:2px solid #1E6FE0;background:#1E6FE0;color:#fff;font-family:inherit;font-size:1rem;font-weight:700;line-height:1.4;cursor:pointer}
.an-btns button+button{background:transparent;color:#1547A8;border-color:#C6D8F1}
.an-btns button:active{transform:translateY(1px)}
.an-box :focus-visible,button.an-pill:focus-visible{outline:3px solid #5CC2F5;outline-offset:2px}
.an-alt{margin-top:18px;padding-top:14px;border-top:1px solid #DFE9F7}
.an-alt b{display:block;margin-bottom:10px;font-size:.95rem;color:#0A2463}
.an-alt div{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.an-alt a{display:grid;align-content:center;gap:1px;min-height:56px;padding:8px 10px;border-radius:14px;background:#EEF5FE;color:#0A2463;text-decoration:none;font-weight:700;font-size:1rem;line-height:1.4}
.an-alt a small{font-weight:500;font-size:.8rem;color:#33507F}
.an-alt a:hover{background:#DFECFD}
.an-seat{animation:anSeat 2.4s ease-in-out infinite}.an-new{animation:anWait 2.4s ease-in-out infinite}
@keyframes anSeat{0%,55%,100%{transform:none}70%{transform:translateY(-2px)}}
@keyframes anWait{0%,100%{transform:none}50%{transform:translateX(5px)}}
@keyframes anIn{from{opacity:0}}@keyframes anUp{from{opacity:0;transform:translateY(-12px)}}
@keyframes anDot{0%,100%{opacity:.35;transform:none}50%{opacity:1;transform:translateY(-3px)}}
@media (max-height:640px){.an-box svg{width:8rem}.an-box{padding:16px}}
@media (prefers-reduced-motion:reduce){.an-pill,.an-ov,.an-box,.an-seat,.an-new,.an-dots i{animation:none}}`;
    // جلسة امتلأت مقاعدها، وواحد ينتظر عند الطرف
    const man = (x, c, d) => `<g class="an-seat" style="animation-delay:${d}s"><circle cx="${x}" cy="30" r="9" fill="#F2C9A0"/><path d="M${x - 9} 29a9 9 0 0 1 18 0q-9-6-18 0Z" fill="${c}"/><path d="M${x - 13} 62V50q0-9 13-9t13 9v12Z" fill="${c}"/></g>`;
    const ART = {
      busy: `<svg viewBox="0 0 220 92" aria-hidden="true"><rect x="58" y="76" width="150" height="8" rx="4" fill="#DFE9F7"/>${[[78, '#1E6FE0', 0], [108, '#F2A33C', .15], [138, '#1FA971', .3], [168, '#8257E5', .45], [198, '#E8554E', .6]].map((m) => man(...m).replace('198', '196')).join('')}<path d="M62 60H212V74a4 4 0 0 1-4 4H66a4 4 0 0 1-4-4Z" fill="#0A2463"/><path d="M66 64H208" stroke="#5CC2F5" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 8"/><g class="an-new"><circle cx="26" cy="36" r="10" fill="#F2C9A0"/><path d="M16 35a10 10 0 0 1 20 0q-10-7-20 0Z" fill="#5CC2F5"/><path d="M12 80V58q0-10 14-10t14 10v22Z" fill="#5CC2F5"/></g></svg>`,
      net: '<svg viewBox="0 0 160 92" aria-hidden="true" fill="none" stroke-linecap="round" stroke-width="9"><path d="M34 42a65 65 0 0 1 92 0M52 58a40 40 0 0 1 56 0" stroke="#C6D8F1"/><circle cx="80" cy="76" r="7" fill="#1E6FE0"/><path d="M44 84L116 18" stroke="#E8554E"/></svg>',
      sleep: '<svg viewBox="0 0 160 92" aria-hidden="true"><path d="M92 12a36 36 0 1 0 30 52 30 30 0 0 1-30-52Z" fill="#F2C14E"/><g fill="none" stroke="#1E6FE0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path class="an-seat" d="M112 34h16l-16 18h16"/><path class="an-seat" style="animation-delay:.3s" stroke-width="5" d="M136 12h11l-11 13h11"/></g></svg>'
    };
    const HOME = (() => { const s = document.currentScript; return s ? new URL('../', s.src).href : '../'; })();
    const ALT = [['hibr/', 'حِبْر', 'لوحة فئات للفرق'], ['tarabee/', 'ترابيع', 'جاوبوا واحتلوا المربعات'], ['sak/', 'صَكّ', 'سوق عقار الرياض'], ['bank/', 'بنك أثر', 'اختبر نفسك']];
    let el = null, kind = '', who = null, styled = false;
    function put(tag, cls, html) {
      if (!styled) { styled = true; const s = document.createElement('style'); s.textContent = css; document.head.append(s); }
      drop(); el = document.createElement(tag); el.className = cls; el.dir = 'rtl'; el.innerHTML = html; document.body.append(el); return el;
    }
    const drop = () => { if (el) el.remove(); el = null; };
    const pill = (l, k, text, click) => { who = l; kind = k; const p = put(click ? 'button' : 'div', 'an-pill', `<span class="an-dots" aria-hidden="true"><i></i><i></i><i></i></span><span>${text}</span>`); if (click) { p.type = 'button'; p.onclick = click; } else p.setAttribute('role', 'status'); };
    function box(l, k, art, title, text, btns, extra = '') {
      who = l; kind = k;
      const b = put('div', 'an-ov', `<div class="an-box" role="dialog" aria-modal="true" aria-labelledby="anT">${ART[art]}<h2 id="anT">${title}</h2><p>${text}</p>${btns.count ? '<span class="an-next" role="status"></span>' : ''}<div class="an-btns"></div>${extra}</div>`), row = b.querySelector('.an-btns');
      btns.list.forEach(([t, f]) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; x.onclick = f; row.append(x); });
      const first = row.querySelector('button'); if (first) first.focus({ preventScroll: true });
      beat(l);
    }
    const beat = (l) => { if (who !== l || !el) return; const n = el.querySelector('.an-next'); if (!n) return; const s = l._left(); n.textContent = s ? `نحاول بعد ${ar(s)} ${s === 1 ? 'ثانية' : s === 2 ? 'ثانيتين' : s <= 10 ? 'ثوانٍ' : 'ثانية'}` : 'نحاول الحين…'; };
    let big = false, mini = false; // big: يستحق رسالة كاملة (راجع من نوم)، mini: صغّرها المستخدم إلى شريط
    function show(l, why, room) {
      if (INNER) return;
      const full = !mini && (!room || big), k = why + (room ? '-room' : '') + (full ? '' : '-pill');
      if (who === l && kind === k && el) { beat(l); return; }
      if (!full) { // وسط اللعب: شريط لا يغطي الشاشة، وضغطه يفتح التفاصيل
        pill(l, k, why === 'busy' ? `زحمة… ${room ? 'نرجّعكم' : 'ندخّلك'} أول ما يفضى مكان` : 'النت مقطوع… نكمّل أول ما يرجع', () => { mini = false; big = true; show(l, why, room); }); return;
      }
      const again = ['جرّب الحين', () => { l._again(); beat(l); }], out = l._canQuit() ? ['لا، هوّنت', () => l._quit()] : ['خلّني هنا', () => { mini = true; show(l, why, room); }], nm = esc(l.name || 'اللعبة'), btns = { count: true, list: [again, out] };
      const hint = /bad|stuck/.test(l._proof()) ? ' ولو طوّلت، جرّب متصفحًا أو شبكة ثانية.' : ''; // قد يكون المنع من App Check لا من الزحمة
      if (why === 'net') box(l, k, 'net', 'النت مقطوع عندك', room ? 'غرفتكم ونقاطكم محفوظة، ونكمّل أول ما يرجع.' : 'شيّك على الواي فاي أو البيانات، ونكمّل أول ما يرجع.', btns);
      else if (room) box(l, k, 'busy', 'زحمة… وغرفتكم محفوظة', `الأماكن في «${nm}» ممتلئة الحين. خلّوا الصفحة مفتوحة، ونرجّعكم أول ما يفضى مكان.${hint}`, btns);
      else box(l, k, 'busy', 'يا ساتر، زحمة!', `كل الأماكن في «${nm}» ممتلئة الحين. خلّ الصفحة مفتوحة، وندخّلك أول ما يفضى مكان.${hint}`, btns,
        `<div class="an-alt"><b>وعلى ما يفضى، هذي ما تحتاج غرفة:</b><div>${ALT.map(([h, t, s]) => `<a href="${HOME + h}">${t}<small>${s}</small></a>`).join('')}</div></div>`);
    }
    return {
      show, beat,
      wait(l) { if (INNER || el) return; pill(l, 'wait', 'لحظة… نوصّلك'); },
      // الرجوع من النوم: الرسالة تبقى مكانها حتى نتصل، فلا تصيب اللمسة زرًا تحتها
      back(l) {
        if (INNER) return; const slept = el && who === l && kind === 'sleep'; who = l; kind = 'back'; big = true;
        if (slept) { const b = el.querySelector('.an-btns button'); if (b) { b.disabled = true; b.textContent = 'نرجّعكم لغرفتكم…'; } } else setTimeout(() => { if (who === l && kind === 'back' && !el) pill(l, 'back', 'نرجّعكم لغرفتكم…'); }, 700);
      },
      sleep(l) { if (INNER) return; box(l, 'sleep', 'sleep', 'أخذنا استراحة', 'ما فيه حركة من فترة، ففضّينا المكان لغيركم. غرفتكم ونقاطكم محفوظة.', { list: [['تمام، نكمّل', () => l._wake()]] }); },
      close(l) { if (who !== l) return; const x = el, late = kind === 'back' && x && x.className === 'an-ov'; big = mini = false; kind = ''; who = null; el = null; if (x) { if (late) setTimeout(() => x.remove(), 350); else x.remove(); } }
    };
  })();

  return { link, rooms, TS, times: T, get ROOM() { return T.room; } };
})();
