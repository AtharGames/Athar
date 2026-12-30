/* =========================================================
   مسرح جريمة | طبقة الاتصال بين شاشة المشرف وجوالات الفرق
   ثلاث طرق، تُختار تلقائيًا:
   ١) Firebase Realtime Database: إذا وُجدت الإعدادات في firebase-config.js (الأساسي)
   ٢) ntfy.sh: خدمة مجانية عامة بلا إعداد (احتياطي إذا ما فيه إعدادات)
   ٣) ?net=local : اختبار على نفس المتصفح عبر BroadcastChannel
   أنواع القنوات:
   - قناة «حالة» (تنتهي بـ -p أو مفتاح الفريق): يُحفظ فيها آخر وضع فقط
   - قناة «صندوق» (تنتهي بـ -u): رسائل الجوالات للمشرف بالترتيب
   الاستخدام:
     QadiyaNet.publish(name, obj)
     QadiyaNet.subscribe(name, onMsg, { since, onStatus, onId })
     QadiyaNet.drop([names])   // حذف قنوات لعبة منتهية (Firebase فقط)
   ========================================================= */
window.QadiyaNet = (() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const FB = window.CRIME_FIREBASE && window.CRIME_FIREBASE.databaseURL ? window.CRIME_FIREBASE : null;
  const MODE = params.get('net') === 'local' ? 'local'
    : params.get('net') === 'ntfy' ? 'ntfy'
    : FB ? 'firebase' : 'ntfy';

  const isQueue = (name) => /-u$/.test(name);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // =========================================================
  // ١) Firebase Realtime Database
  // =========================================================
  // طبقة الاتصال المشتركة (assets/athar-net.js): اتصال عند الحاجة فقط، وفصل الخامل، ورسالة الازدحام
  const ROOT = 'crime/';
  // شاشة المشرف وحدها تأخذ هوية خفية (بلا تسجيل): بها تعرف القواعد صاحب الغرفة. الجوالات لا تحتاجها.
  const HOST = !/\/(team|play)(\.html)?$/.test(location.pathname);
  const L = MODE === 'firebase' ? window.AtharNet.link({
    app: 'athar-crime', conf: FB, root: ROOT, name: 'مسرح جريمة',
    auth: HOST ? async (A, app, SDK) => {
      try { const U = await import(SDK + 'firebase-auth.js'); return (await U.signInAnonymously(U.getAuth(app))).user.uid; } catch (e) {
        if (e && e.code === 'auth/network-request-failed') throw e; // انقطاع: نعيد المحاولة
        console.warn('[crime] بلا هوية', e && (e.code || e.message)); return null; // الدخول الخفي غير مفعّل بعد: نكمل كما كنا
      }
    } : null,
    mock: HOST ? () => { const u = params.get('uid') || 'dev-host'; return { sub: u, user_id: u }; } : null
  }) : null;

  // المشرف يسجّل الغرفة باسمه (‎-h) قبل أول كتابة أو قراءة، ثم لا يكتب فيها ولا يقرأ صندوقها غيره
  const claims = new WeakMap(), roomOf = (name) => name.slice(0, 5);
  function claim(D, db, name) {
    if (!HOST || !L.uid()) return Promise.resolve(false);
    const m = claims.get(db) || claims.set(db, new Map()).get(db), room = roomOf(name);
    if (!m.has(room)) m.set(room, D.set(D.ref(db, `${ROOT}${room}-h`), { o: L.uid(), t: D.serverTimestamp() }).then(() => true, () => false)); // رُفضت: القواعد القديمة منشورة
    return m.get(room);
  }
  const pulse = (m) => !!m && m.type === 'hello'; // نبضة حضور، لا تُحسب حركة في الغرفة

  async function fbPublish(name, obj) {
    if (pulse(obj) && L.sleeping()) return true;
    try {
      await L.op(async (D, db) => {
        const val = { d: JSON.stringify(obj), t: D.serverTimestamp() }, r = D.ref(db, ROOT + name);
        if (isQueue(name)) return D.push(r, val);
        if (await claim(D, db, name)) val.r = roomOf(name);
        return D.set(r, val);
      }, { bg: pulse(obj) });
      return true;
    } catch (e) {
      console.warn('[crime] Firebase publish', e && e.message);
      return false;
    }
  }

  // الرسالة يكتبها أي جهاز في الغرفة: تُنزع منها رموز الوسوم قبل أن تصل للرسم
  const plain = (k, v) => (typeof v === 'string' ? v.replace(/[<>"]/g, (c) => ({ '<': '‹', '>': '›', '"': '”' }[c])) : v);
  function fbSubscribe(name, onMsg, opts, status) {
    let since = opts.since && opts.since !== 'all' ? opts.since : null;

    const handle = (snap) => {
      const v = snap.val();
      if (!v || typeof v.d !== 'string') return;
      let body;
      try { body = JSON.parse(v.d, plain); } catch { return; }
      if (!pulse(body)) L.touch();
      onMsg(body);
    };
    const stat = L.onStatus((on) => status(on ? 'on' : 'off'));
    const stop = L.live((D, db) => {
      const r = D.ref(db, ROOT + name);
      // قناة الحالة: آخر وضع فقط
      if (!isQueue(name)) {
        // مضت مدة الغرفة: لا نعرض وضعها القديم، ونبلغ الجوال أنها انتهت
        let t = 0; const old = () => !!t && !document.hidden && L.now() - t > window.AtharNet.ROOM && (opts.onGone && opts.onGone(), true);
        document.addEventListener('visibilitychange', old); const iv = setInterval(old, 60e3);
        const un = D.onValue(r, (snap) => { const v = snap.val(); if (v) t = +v.t || 0; if (!old()) handle(snap); }, () => status('off'));
        return () => { un(); clearInterval(iv); document.removeEventListener('visibilitychange', old); };
      }
      // صندوق الرسائل: كل رسالة جديدة بالترتيب، من بعد آخر رسالة وصلت
      let off = null, done = false;
      claim(D, db, name).then(() => {
        if (done) return;
        const q = since ? D.query(r, D.orderByKey(), D.startAfter(since)) : D.query(r, D.orderByKey());
        off = D.onChildAdded(q, (snap) => {
          since = snap.key;
          if (opts.onId) opts.onId(snap.key);
          handle(snap);
        }, () => status('off'));
      });
      return () => { done = true; if (off) off(); };
    });
    return { close() { stat(); stop(); } };
  }

  async function fbDrop(names) {
    try { await Promise.all(names.map((n) => L.remove(n, { quiet: true }))); } catch { /* تجاهل */ }
    // ملكية الغرفة آخر ما يُحذف: بها نحذف الباقي
    try { if (L.uid()) await L.remove(`${roomOf(names[0])}-h`, { quiet: true }); } catch { /* تجاهل */ }
  }

  // =========================================================
  // ٢) ntfy.sh (احتياطي)
  // =========================================================
  const BASE = 'https://ntfy.sh';
  const PREFIX = 'athar-crime-';
  const topicOf = (name) => PREFIX + name;

  async function ntfyPublish(name, obj) {
    const body = JSON.stringify(obj);
    for (let a = 0; a < 5; a++) {
      try {
        const r = await fetch(`${BASE}/${topicOf(name)}`, { method: 'POST', body });
        if (r.ok) return true;
        if (r.status !== 429 && r.status < 500) return false;
      } catch { /* انقطاع مؤقت */ }
      await wait(800 * 2 ** a + Math.random() * 400);
    }
    return false;
  }

  function ntfySubscribe(name, onMsg, opts, status) {
    const topic = topicOf(name);
    let es = null, closed = false, retry = 0, since = opts.since || 'all', timer = 0;

    const open = () => {
      if (closed) return;
      try { if (es) es.close(); } catch { /* تجاهل */ }
      es = new EventSource(`${BASE}/${topic}/sse?since=${encodeURIComponent(since)}`);
      es.onopen = () => { retry = 0; status('on'); };
      es.onmessage = (e) => {
        let m;
        try { m = JSON.parse(e.data); } catch { return; }
        if (!m || m.event !== 'message' || typeof m.message !== 'string') return;
        since = m.id;
        if (opts.onId) opts.onId(m.id);
        let body;
        try { body = JSON.parse(m.message); } catch { return; }
        onMsg(body);
      };
      es.onerror = () => {
        status('off');
        try { es.close(); } catch { /* تجاهل */ }
        clearTimeout(timer);
        timer = setTimeout(open, Math.min(15000, 1000 * 2 ** retry++));
      };
    };

    // الجوال إذا رجع من الخلفية نتأكد أن الاتصال حي
    const onVis = () => {
      if (document.visibilityState === 'visible' && (!es || es.readyState === 2)) { retry = 0; open(); }
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('online', onVis);
    open();

    return {
      close() {
        closed = true; clearTimeout(timer);
        document.removeEventListener('visibilitychange', onVis);
        window.removeEventListener('online', onVis);
        try { es && es.close(); } catch { /* تجاهل */ }
      }
    };
  }

  // =========================================================
  // ٣) وضع الاختبار المحلي: نفس المتصفح، تبويبات متعددة
  // =========================================================
  const LKEY = 'crime-net:';
  function localPublish(name, obj) {
    const topic = topicOf(name), body = JSON.stringify(obj);
    let list = [];
    try { list = JSON.parse(localStorage.getItem(LKEY + topic) || '[]'); } catch { /* تجاهل */ }
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    list.push({ id, body });
    if (list.length > 80) list = list.slice(-80);
    try { localStorage.setItem(LKEY + topic, JSON.stringify(list)); } catch { /* تجاهل */ }
    try { const bc = new BroadcastChannel(LKEY + topic); bc.postMessage({ id, body }); bc.close(); } catch { /* تجاهل */ }
    return Promise.resolve(true);
  }
  function localSubscribe(name, onMsg, opts, status) {
    const topic = topicOf(name);
    const seen = new Set();
    const handle = (m) => {
      if (!m || seen.has(m.id)) return;
      seen.add(m.id);
      try { onMsg(JSON.parse(m.body)); } catch { /* تجاهل */ }
    };
    let bc = null;
    try { bc = new BroadcastChannel(LKEY + topic); bc.onmessage = (e) => handle(e.data); } catch { /* تجاهل */ }
    setTimeout(() => {
      status('on');
      let list = [];
      try { list = JSON.parse(localStorage.getItem(LKEY + topic) || '[]'); } catch { /* تجاهل */ }
      list.forEach(handle);
    }, 30);
    return { close() { try { bc && bc.close(); } catch { /* تجاهل */ } } };
  }

  // =========================================================
  // الواجهة الموحّدة
  // =========================================================
  function publish(name, obj) {
    if (MODE === 'local') return localPublish(name, obj);
    if (MODE === 'firebase') return fbPublish(name, obj);
    return ntfyPublish(name, obj);
  }
  function subscribe(name, onMsg, opts = {}) {
    const status = opts.onStatus || (() => {});
    if (MODE === 'local') return localSubscribe(name, onMsg, opts, status);
    if (MODE === 'firebase') return fbSubscribe(name, onMsg, opts, status);
    return ntfySubscribe(name, onMsg, opts, status);
  }
  function drop(names) {
    if (MODE === 'firebase' && names && names.length) return fbDrop(names);
    return Promise.resolve();
  }

  const LABEL = { firebase: 'Firebase', ntfy: 'ntfy.sh', local: 'اختبار محلي' }[MODE];
  return { publish, subscribe, drop, mode: MODE, label: LABEL, local: MODE === 'local' };
})();
