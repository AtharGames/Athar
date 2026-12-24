/* =========================================================
   شاشة البداية: الأصوات، بدء الانتقال، ثم إزالتها وإعادة التمرير
   (الحركة نفسها في assets/athar-splash.css)
   الأصوات في assets/splash/splash.mp3 (مصادرها في MANIFEST.md)، بلا موسيقى ولا آلات،
   وتحترم إعداد كتم الصوت المشترك (athar-sound) في localStorage.
   ========================================================= */
(() => {
  'use strict';
  const root = document.documentElement;
  const splash = document.getElementById('splash');
  if (!splash || !root.classList.contains('splash-on')) return;

  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TOTAL = reduced ? 1300 : 3500;  // المدة الكلية بالملي ثانية
  const LEAVE = reduced ? 1000 : 2820;  // بداية الانتقال
  let t0 = performance.now();
  let waiting = root.classList.contains('splash-wait');
  let done = false, skipped = false;

  /* ---------- الأصوات ---------- */
  let soundOn = !reduced;
  try { if (localStorage.getItem('athar-sound') === '0') soundOn = false; } catch { /* تجاهل */ }

  let ctx = null, scheduled = false;

  // الزمن المنقضي من الحركة بالثواني (نقرأه من حركة الشاشة نفسها إن أمكن)
  function elapsed() {
    try {
      const a = splash.getAnimations().find((x) => x.animationName === 'splash-out');
      if (a && typeof a.currentTime === 'number') return a.currentTime / 1000;
    } catch { /* تجاهل */ }
    return (performance.now() - t0) / 1000;
  }

  // صوت الشاشة كله ملف واحد من تسجيلات جاهزة، مركّب على توقيت الحركة (assets/splash/make-sound.py):
  // ورق ينزلق، وانبثاق الابتسامة، وسقوط النقاط الثلاث، وكتابة الاسم، ثم الخط، ثم انتقال الشعار عند EXIT
  const EXIT = 2.88;
  let track = null, playing = null;

  function play(from) {
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = track; g.gain.value = 0.85;
    src.connect(g); g.connect(ctx.destination);
    src.start(0, from);
    playing = g;
  }

  // يبدأ من اللحظة التي وصلت إليها الحركة، حتى لو سمح المتصفح بالصوت متأخرًا
  function schedule() {
    if (waiting || scheduled || done || skipped || !ctx || !track || ctx.state !== 'running') return;
    const now = elapsed();
    if (now >= track.duration) return;
    scheduled = true;
    play(now);
  }

  function initSound() {
    if (!soundOn) return;
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      ctx = new C();
      ctx.addEventListener('statechange', schedule);
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      fetch('assets/splash/splash.mp3').then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
        .then((b) => ctx.decodeAudioData(b)).then((b) => { track = b; schedule(); }).catch(() => {});
    } catch { ctx = null; }
  }

  /* ---------- الانتقال والإنهاء ---------- */
  // صندوق شعار الشاشة منسوبًا إلى عرض صورة شعار الصفحة: عرضه، وفرق مركزه العمودي
  const SPAN = 1.0738, SHIFT = -0.0045;
  const logo = splash.querySelector('.splash-logo');
  const hero = document.querySelector('.hero');
  // شعار الصفحة يبقى ثابتًا خلف الشاشة، ولا تُعاد حركة دخوله بعدها
  if (hero) hero.style.animation = 'none';

  // نحسب مكان شعار الصفحة الظاهر (حسب الثيم) لينتقل إليه شعار الشاشة. القياس بلا transform حتى لا تؤثر فيه حركة الطفو
  function aim() {
    const h = [...document.querySelectorAll('.hero-logo')].find((x) => x.offsetWidth);
    if (!h || !logo) return;
    let x = 0, y = 0;
    for (let e = h; e; e = e.offsetParent) { x += e.offsetLeft + e.clientLeft; y += e.offsetTop + e.clientTop; }
    x += h.offsetWidth / 2 - window.scrollX; y += h.offsetHeight / 2 - window.scrollY;
    const w = logo.offsetWidth, cx = splash.clientWidth / 2, cy = splash.clientHeight * 0.42;
    const set = (k, v) => splash.style.setProperty(k, v);
    // صندوق الشعار هنا أعرض قليلًا من صورة شعار الصفحة (مساحة للظلال)
    set('--gs', (h.offsetWidth * SPAN / w).toFixed(4));
    set('--gx', `${(x - cx).toFixed(1)}px`); set('--gy', `${(y - cy - SHIFT * h.offsetWidth).toFixed(1)}px`);
    set('--cx', `${x.toFixed(1)}px`); set('--cy', `${y.toFixed(1)}px`);
  }
  if (!reduced) {
    aim();
    if (document.readyState !== 'complete') window.addEventListener('load', aim, { once: true });
    window.addEventListener('resize', aim);
  }

  // بدء الانتقال: نطلق حركة دخول البطاقات خلف الشاشة
  function leave() { root.classList.add('splash-leaving'); }

  // إزالة الشاشة وإعادة التمرير
  function finish() {
    if (done) return;
    done = true;
    root.classList.remove('splash-on', 'splash-leaving', 'splash-wait');
    splash.remove();
    window.removeEventListener('resize', aim);
    if (ctx) setTimeout(() => { try { ctx.close(); } catch { /* تجاهل */ } }, 900);
  }

  // لمسة التخطي لا تنفذ إلى البطاقة التي خلف الشاشة
  function guard() {
    const stop = (e) => { e.preventDefault(); e.stopPropagation(); };
    window.addEventListener('click', stop, true);
    setTimeout(() => window.removeEventListener('click', stop, true), 450);
  }

  // تخطٍّ باللمس أو بأي مفتاح (اللمسة تسمح للمتصفح بالصوت فنُسمع صوت الانتقال)
  function skip(e) {
    if (done || skipped || waiting) return;
    const at = elapsed();
    skipped = true;
    if (e && e.type === 'pointerdown') guard();
    leave();
    splash.classList.add('is-skipped');
    // نقفز في الصوت أيضًا إلى صوت الانتقال، إلا إن كان قد بدأ
    if (ctx && track && at < EXIT) {
      if (playing) playing.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
      if (ctx.state === 'running') play(EXIT);
      else ctx.resume().then(() => play(EXIT)).catch(() => {});
    }
    setTimeout(finish, 380);
  }

  splash.addEventListener('animationstart', (e) => {
    if (e.target === logo && e.animationName === 'splash-glide') leave();
  });
  // الإنهاء عند اكتمال حركة التلاشي نفسها، مع مؤقتات احتياطية
  splash.addEventListener('animationend', (e) => {
    if (e.target === splash && e.animationName === 'splash-out') finish();
  });
  function timers() {
    if (!reduced) setTimeout(aim, LEAVE - 60);
    setTimeout(leave, LEAVE);
    setTimeout(finish, TOTAL + 400);
  }

  // زر الدخول: اللمسة نفسها تسمح بالصوت، فتبدأ الحركة والصوت من الصفر معًا
  function enter() {
    if (!waiting) return;
    waiting = false; t0 = performance.now();
    root.classList.remove('splash-wait');
    timers();
    if (ctx) { if (ctx.state === 'running') schedule(); else ctx.resume().then(schedule).catch(() => {}); }
  }
  if (waiting) splash.addEventListener('click', enter);
  else timers();

  // بعد بدء الحركة يتخطاها اللمس أو أي مفتاح. وقبلها أي مفتاح (غير التنقل) يدخل
  splash.addEventListener('pointerdown', skip);
  document.addEventListener('keydown', (e) => { if (!waiting) skip(); else if (e.key !== 'Tab' && !e.repeat) enter(); });

  initSound();
})();
