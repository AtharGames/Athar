/* =========================================================
   حساب أثَر: تسجيل الدخول وحفظ الأسئلة المستعملة
   - بدون دخول: الأسئلة المستعملة تُحفظ على هذا الجهاز (localStorage)
   - بعد الدخول (Google أو بريد وكلمة مرور): تُحفظ في حسابك وتُدمج مع الجهاز،
     فما يتكرر عليك سؤال في أي جهاز أو لعبة حتى تخلص أسئلة اختيارك
   - إعدادات Firebase في assets/account-config.js (إذا كانت null تعمل على الجهاز فقط)
   الواجهة: AtharAccount.used(cat) ، AtharAccount.mark(cat, id) ، AtharAccount.reset(cat)
            AtharAccount.mount(el) زر الحساب ، AtharAccount.open() نافذة الدخول
   ========================================================= */
window.AtharAccount = (() => {
  'use strict';

  const CFG = window.ATHAR_ACCOUNT_FIREBASE || null;
  const SDK = 'https://www.gstatic.com/firebasejs/13.4.0/';
  const LOCAL_KEY = 'athar-used-v2';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ } }
  };

  // ---------- المستعمل: { catId: [ids…] } ----------
  let used = store.get(LOCAL_KEY, {}) || {};
  const sets = {};
  const setOf = (cat) => (sets[cat] || (sets[cat] = new Set(used[cat] || [])));
  const saveLocal = () => store.set(LOCAL_KEY, used);

  let fb = null, user = null, pushTimer = null;
  const listeners = new Set();
  const emit = () => listeners.forEach((f) => { try { f(user); } catch { /* تجاهل */ } });

  function used_(cat) { return setOf(cat); }
  function mark(cat, id) {
    const s = setOf(cat);
    if (s.has(id)) return;
    s.add(id); used[cat] = [...s]; saveLocal(); queuePush();
  }
  function reset(cat, ids) {
    const s = setOf(cat);
    (ids || [...s]).forEach((i) => s.delete(i));
    used[cat] = [...s]; saveLocal(); queuePush();
  }
  function resetAll() {
    Object.keys(sets).forEach((k) => delete sets[k]);
    used = {}; saveLocal(); queuePush(true);
  }
  const usedCount = () => Object.values(used).reduce((n, a) => n + (a ? a.length : 0), 0);

  // ---------- Firebase (تحميل عند الحاجة) ----------
  let ready = null;
  function load() {
    if (!CFG) return Promise.resolve(null);
    if (ready) return ready;
    ready = Promise.all([
      import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-database.js')
    ]).then(([app, auth, db]) => {
      const a = app.initializeApp(CFG, 'athar-account');
      const au = auth.getAuth(a);
      au.languageCode = 'ar';
      fb = { app: a, auth: au, A: auth, db: db.getDatabase(a), D: db };
      auth.onAuthStateChanged(au, async (u) => {
        synced = false; user = u ? { uid: u.uid, name: u.displayName || (u.email || '').split('@')[0], email: u.email || '', photo: u.photoURL || '' } : null;
        if (modal && !modal.hidden) render(); // النافذة المفتوحة تتبع حال الدخول
        if (user) await pull();
        if (modal && !modal.hidden && user) render();
        emit();
      });
      return fb;
    }).catch((e) => { console.warn('athar-account', e); ready = null; return null; });
    return ready;
  }

  // القراءة والحفظ لحظات: نفتح الاتصال لها ثم نقفله، فلا يحجز كل مسجّل مكانًا طول اللعب
  let hush = 0, synced = false; // synced: قرأنا المحفوظ في الحساب، فالكتابة الآن لا تمحوه
  const line = () => { clearTimeout(hush); fb.D.goOnline(fb.db); };
  const done = () => { clearTimeout(hush); hush = setTimeout(() => fb.D.goOffline(fb.db), 2500); };
  const ref = () => { line(); return fb.D.ref(fb.db, `users/${user.uid}/used`); };
  // الدمج: اتحاد ما في الحساب وما في الجهاز
  async function pull() {
    try {
      const snap = await fb.D.get(ref()); done();
      const remote = snap.val() || {};
      Object.keys(remote).forEach((cat) => {
        const ids = String(remote[cat] || '').split(',').filter(Boolean).map((x) => (/^\d+$/.test(x) ? +x : x));
        const s = setOf(cat);
        ids.forEach((i) => s.add(i));
        used[cat] = [...s];
      });
      saveLocal(); synced = true;
      queuePush(true);
    } catch (e) { console.warn('athar-account pull', e); }
  }
  function queuePush(now) {
    if (!fb || !user) return;
    line(); // نفتح الاتصال من الآن، فيلحق الحفظ لو أُغلقت الصفحة بسرعة
    clearTimeout(pushTimer);
    pushTimer = setTimeout(push, now ? 50 : 1500);
  }
  async function push() {
    if (!fb || !user || !synced) return;
    const out = {};
    Object.keys(used).forEach((cat) => { if (used[cat] && used[cat].length) out[cat.replace(/[.#$/[\]]/g, '_')] = used[cat].join(','); });
    try { await fb.D.set(ref(), out); done(); } catch (e) { console.warn('athar-account push', e); }
  }
  window.addEventListener('pagehide', () => { if (pushTimer) push(); });

  // ---------- الدخول والخروج ----------
  const ERR = {
    'auth/invalid-email': 'البريد غير صحيح',
    'auth/missing-password': 'اكتب كلمة المرور',
    'auth/weak-password': 'كلمة المرور قصيرة (٦ أحرف على الأقل)',
    'auth/email-already-in-use': 'هذا البريد مسجّل من قبل، جرّب «دخول»',
    'auth/invalid-credential': 'البريد أو كلمة المرور غير صحيحة',
    'auth/wrong-password': 'كلمة المرور غير صحيحة',
    'auth/user-not-found': 'ما فيه حساب بهذا البريد، جرّب «حساب جديد»',
    'auth/popup-closed-by-user': 'أُغلقت نافذة Google قبل الدخول',
    'auth/popup-blocked': 'المتصفح منع نافذة Google، اسمح بالنوافذ المنبثقة',
    'auth/too-many-requests': 'محاولات كثيرة، انتظر قليلًا',
    'auth/network-request-failed': 'تعذّر الاتصال بالإنترنت',
    'auth/unauthorized-domain': 'هذا النطاق غير مضاف في إعدادات Firebase'
  };
  const msg = (e) => ERR[e && e.code] || 'تعذّر الدخول، حاول مرة ثانية';

  async function google() {
    const f = await load(); if (!f) throw { code: 'none' };
    const p = new f.A.GoogleAuthProvider();
    p.setCustomParameters({ prompt: 'select_account' });
    await f.A.signInWithPopup(f.auth, p);
  }
  async function email(mail, pass, create) {
    const f = await load(); if (!f) throw { code: 'none' };
    if (create) await f.A.createUserWithEmailAndPassword(f.auth, mail, pass);
    else await f.A.signInWithEmailAndPassword(f.auth, mail, pass);
  }
  async function forgot(mail) {
    const f = await load(); if (!f) throw { code: 'none' };
    await f.A.sendPasswordResetEmail(f.auth, mail);
  }
  async function signOut() {
    if (pushTimer) await Promise.race([push(), new Promise((r) => setTimeout(r, 1500))]); // بلا إنترنت ما يعلّق الخروج
    if (fb) await fb.A.signOut(fb.auth);
  }

  // =========================================================
  // الواجهة: زر الحساب + نافذة الدخول
  // =========================================================
  let modal = null;
  function ensureModal() {
    if (modal) return modal;
    const css = document.createElement('style');
    css.textContent = `
.acc-btn{display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:4px 12px 4px 6px;border-radius:999px;border:1px solid var(--line);background:var(--surface,var(--solid));color:var(--text);font:inherit;font-weight:700;font-size:.9rem;cursor:pointer;white-space:nowrap}
.acc-btn:hover{border-color:var(--accent)}
.acc-av{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:var(--on-accent,#fff);font-size:.85rem;overflow:hidden;flex:none}
.acc-av img{width:100%;height:100%;object-fit:cover}
.acc-btn .acc-n{max-width:9em;overflow:hidden;text-overflow:ellipsis}
.acc-ov{position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:14px;background:var(--scrim,rgba(4,12,38,.7))}
.acc-ov[hidden]{display:none}
.acc-box{position:relative;width:min(430px,100%);max-height:calc(100dvh - 28px);overflow-y:auto;background:var(--solid,#fff);color:var(--text,#0A2463);border-radius:22px;border:1px solid var(--line);border-top:7px solid var(--accent);padding:22px;box-shadow:0 24px 60px rgba(0,0,0,.4);font-family:"Thmanyah Sans","IBM Plex Sans Arabic",system-ui,sans-serif;line-height:1.7;text-align:start;animation:accIn .3s cubic-bezier(.3,1.5,.5,1) both}
@keyframes accIn{from{opacity:0;transform:translateY(14px) scale(.97)}}
.acc-box h2{font-size:1.35rem;margin:0 0 4px}
.acc-box p{margin:0 0 12px;color:var(--text-2);font-size:.92rem}
.acc-x{position:absolute;top:10px;inset-inline-end:12px;width:36px;height:36px;border-radius:50%;border:0;background:transparent;color:var(--text);font-size:1.5rem;cursor:pointer}
.acc-g{width:100%;display:flex;align-items:center;justify-content:center;gap:10px;min-height:48px;border-radius:14px;border:1px solid var(--line);background:#fff;color:#1f1f1f;font:inherit;font-weight:700;cursor:pointer}
.acc-g svg{width:20px;height:20px}
.acc-or{display:flex;align-items:center;gap:10px;margin:14px 0;color:var(--text-2);font-size:.85rem}
.acc-or::before,.acc-or::after{content:"";flex:1;height:1px;background:var(--line)}
.acc-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px}
.acc-tab{min-height:40px;border-radius:12px;border:1px solid var(--line);background:transparent;color:var(--text);font:inherit;font-weight:700;cursor:pointer}
.acc-tab[aria-pressed="true"]{background:var(--accent);color:var(--on-accent,#fff);border-color:transparent}
.acc-box label{display:block;font-size:.85rem;color:var(--text-2);margin:8px 0 4px}
.acc-box input{width:100%;min-height:46px;border-radius:12px;border:1px solid var(--line);background:var(--surface,transparent);color:var(--text);font:inherit;padding:0 12px;direction:ltr;text-align:left}
.acc-go{width:100%;margin-top:14px;min-height:48px;border-radius:14px;border:0;background:var(--accent);color:var(--on-accent,#fff);font:inherit;font-weight:700;font-size:1rem;cursor:pointer}
.acc-go:disabled{opacity:.6;cursor:wait}
.acc-link{background:none;border:0;color:var(--accent);font:inherit;font-size:.85rem;cursor:pointer;padding:6px 0;text-decoration:underline}
.acc-err{color:#E8554E;font-weight:700;font-size:.9rem;min-height:1.4em;margin-top:8px}
.acc-ok{color:#1FA971}
.acc-me{display:flex;align-items:center;gap:12px;margin:8px 0 14px}
.acc-me .acc-av{width:52px;height:52px;font-size:1.3rem}
.acc-me b{display:block;font-size:1.1rem}
.acc-me small{color:var(--text-2)}
.acc-stat{background:var(--surface-2,rgba(0,0,0,.05));border-radius:14px;padding:10px 14px;margin-bottom:10px;font-size:.95rem}
.acc-row{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.acc-sec{min-height:44px;border-radius:12px;border:1px solid var(--line);background:transparent;color:var(--text);font:inherit;font-weight:700;cursor:pointer}
.acc-sec.danger{color:#E8554E}`;
    document.head.append(css);
    modal = document.createElement('div');
    modal.className = 'acc-ov';
    modal.hidden = true;
    modal.innerHTML = '<div class="acc-box" role="dialog" aria-modal="true" aria-labelledby="accTitle"></div>';
    document.body.append(modal);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) close(); });
    return modal;
  }

  const GLOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.1-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';
  let tab = 'in';
  function render(note) {
    const box = ensureModal().querySelector('.acc-box');
    const x = '<button type="button" class="acc-x" data-acc="close" aria-label="إغلاق">×</button>';
    if (!CFG) {
      box.innerHTML = `${x}<h2 id="accTitle">حساب أثَر</h2>
        <p>تسجيل الدخول يُفعَّل قريبًا. إلى ذلك الحين الأسئلة المستعملة محفوظة على هذا الجهاز، وما تتكرر عليكم حتى تخلص أسئلة اختياركم.</p>
        <div class="acc-stat">استعملتم على هذا الجهاز <b>${num(usedCount())}</b> سؤالًا.</div>
        <div class="acc-row"><button type="button" class="acc-sec danger" data-acc="resetAll">ابدأ الأسئلة من جديد</button><button type="button" class="acc-sec" data-acc="close">تمام</button></div>`;
      return;
    }
    if (user) {
      box.innerHTML = `${x}<h2 id="accTitle">حسابك</h2>
        <div class="acc-me">${avatar(user)}<div><b>${esc(user.name || 'مرحبًا')}</b><small>${esc(user.email)}</small></div></div>
        <div class="acc-stat">الأسئلة المستعملة في حسابك: <b>${num(usedCount())}</b>، وما تتكرر عليك في أي لعبة أو جهاز حتى تخلص.</div>
        <div class="acc-row"><button type="button" class="acc-sec danger" data-acc="resetAll">ابدأ الأسئلة من جديد</button><button type="button" class="acc-sec" data-acc="out">تسجيل الخروج</button></div>
        <p class="acc-err ${note && note.ok ? 'acc-ok' : ''}">${esc(note ? note.t : '')}</p>`;
      return;
    }
    box.innerHTML = `${x}<h2 id="accTitle">سجّل دخولك</h2>
      <p>عشان نحفظ الأسئلة اللي طلعت لكم في حسابكم، وما تتكرر في أي لعبة أو جهاز حتى تخلص.</p>
      <button type="button" class="acc-g" data-acc="google">${GLOGO}<span>الدخول بحساب Google</span></button>
      <div class="acc-or">أو بالبريد</div>
      <div class="acc-tabs" role="group"><button type="button" class="acc-tab" data-tab="in" aria-pressed="${tab === 'in'}">دخول</button><button type="button" class="acc-tab" data-tab="new" aria-pressed="${tab === 'new'}">حساب جديد</button></div>
      <form data-acc-form novalidate>
        <label for="accMail">البريد الإلكتروني</label><input id="accMail" type="email" autocomplete="email" inputmode="email" required>
        <label for="accPass">كلمة المرور</label><input id="accPass" type="password" autocomplete="${tab === 'new' ? 'new-password' : 'current-password'}" minlength="6" required>
        <button class="acc-go" type="submit">${tab === 'new' ? 'أنشئ الحساب' : 'دخول'}</button>
      </form>
      ${tab === 'in' ? '<button type="button" class="acc-link" data-acc="forgot">نسيت كلمة المرور؟</button>' : ''}
      <p class="acc-err ${note && note.ok ? 'acc-ok' : ''}" role="alert">${esc(note ? note.t : '')}</p>`;
    const f = box.querySelector('[data-acc-form]');
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = f.querySelector('.acc-go'); btn.disabled = true;
      try { await email(f.accMail.value.trim(), f.accPass.value, tab === 'new'); }
      catch (err) { render({ t: msg(err) }); }
    });
  }
  const num = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const avatar = (u) => `<span class="acc-av">${u.photo ? `<img src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer">` : esc((u.name || u.email || '؟').trim().charAt(0))}</span>`;

  async function onModalClick(e) {
    const t = e.target.closest('[data-acc],[data-tab]'); if (!t) return;
    if (t.dataset.tab) { tab = t.dataset.tab; render(); return; }
    const a = t.dataset.acc;
    if (a === 'close') close();
    else if (a === 'google') { try { await google(); } catch (err) { render({ t: msg(err) }); } }
    else if (a === 'forgot') {
      const m = modal.querySelector('#accMail'); const v = m && m.value.trim();
      if (!v) { render({ t: 'اكتب بريدك أولًا ثم اضغط «نسيت كلمة المرور»' }); return; }
      try { await forgot(v); render({ t: 'أرسلنا لك رابط تغيير كلمة المرور على بريدك', ok: true }); } catch (err) { render({ t: msg(err) }); }
    } else if (a === 'out') { await signOut(); render(); }
    else if (a === 'resetAll') { resetAll(); render(user ? { t: 'تم، الأسئلة كلها صارت جديدة', ok: true } : null); }
  }

  function open() {
    ensureModal();
    if (!modal.dataset.wired) { modal.addEventListener('click', onModalClick); modal.dataset.wired = '1'; }
    load();
    render();
    modal.hidden = false;
    const f = modal.querySelector('button.acc-g, .acc-sec'); if (f) f.focus({ preventScroll: true });
  }
  function close() { if (modal) modal.hidden = true; }

  // زر الحساب في أي مكان
  function mount(el) {
    if (!el) return;
    const paint = () => {
      el.innerHTML = user
        ? `<button type="button" class="acc-btn" aria-label="حسابك">${avatar(user)}<span class="acc-n">${esc(user.name || 'حسابي')}</span></button>`
        : `<button type="button" class="acc-btn" aria-label="تسجيل الدخول"><span class="acc-av"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="currentColor"/></svg></span><span class="acc-n">دخول</span></button>`;
    };
    ensureModal();
    paint();
    listeners.add(paint);
    el.addEventListener('click', (e) => { if (e.target.closest('.acc-btn')) open(); });
  }
  function onChange(f) { listeners.add(f); }

  // إذا كان الحساب مفعّلًا نحمّل Firebase مبكرًا لنعرف حالة الدخول
  if (CFG) load();

  return {
    get enabled() { return !!CFG; }, get user() { return user; },
    used: used_, mark, reset, resetAll, usedCount, open, close, mount, onChange, signOut
  };
})();
