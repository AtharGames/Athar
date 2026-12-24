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
  const t0 = performance.now();
  let done = false, skipped = false;

  /* ---------- الأصوات ---------- */
  let soundOn = !reduced;
  try { if (localStorage.getItem('athar-sound') === '0') soundOn = false; } catch { /* تجاهل */ }

  let ctx = null, master = null, noiseBuf = null, scheduled = false;

  // الزمن المنقضي من الحركة بالثواني (نقرأه من حركة الشاشة نفسها إن أمكن)
  function elapsed() {
    try {
      const a = splash.getAnimations().find((x) => x.animationName === 'splash-out');
      if (a && typeof a.currentTime === 'number') return a.currentTime / 1000;
    } catch { /* تجاهل */ }
    return (performance.now() - t0) / 1000;
  }

  function noise() {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf; s.loop = true;
    return s;
  }

  // نفخة هواء مفلترة: التردد ينزلق من f0 إلى f1، والصوت يتحرك بين السماعتين من pan0 إلى pan1
  function air(t, { dur, vol, f0, f1 = f0, q = 1, atk = 0.08, type = 'bandpass', pan0 = 0, pan1 = pan0 }) {
    const s = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g);
    let out = g;
    if (ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.setValueAtTime(pan0, t);
      if (pan1 !== pan0) p.pan.linearRampToValueAtTime(pan1, t + dur);
      out.connect(p); out = p;
    }
    out.connect(master);
    s.start(t); s.stop(t + dur + 0.05);
  }

  // صوت الشاشة كله ملف واحد مركّب على توقيت الحركة (assets/splash/make-sound.py): ورق، وانبثاق الابتسامة، وسقوط النقاط، وكتابة الاسم، والخط
  let track = null, playing = null;

  // يبدأ من اللحظة التي وصلت إليها الحركة، حتى لو سمح المتصفح بالصوت متأخرًا
  function schedule() {
    if (scheduled || done || skipped || !ctx || !track || ctx.state !== 'running') return;
    const now = elapsed();
    if (now >= track.duration) return;
    scheduled = true;
    const g = ctx.createGain(); playing = { src: ctx.createBufferSource(), g };
    playing.src.buffer = track; playing.src.connect(g); g.connect(ctx.destination);
    g.gain.value = 0.85;
    playing.src.start(0, now);
  }

  function initSound() {
    if (!soundOn) return;
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      ctx = new C();
      // الهواء المفلتر خافت بطبعه فنرفعه، ومحدِّد يمنع أي تشويش
      master = ctx.createGain(); master.gain.value = 4;
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -10; limiter.ratio.value = 12;
      const out = ctx.createGain(); out.gain.value = 0.6;
      master.connect(limiter); limiter.connect(out); out.connect(ctx.destination);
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
    setTimeout(aim, LEAVE - 60);
  }

  // بدء الانتقال: نطلق حركة دخول البطاقات خلف الشاشة
  function leave() { root.classList.add('splash-leaving'); }

  // إزالة الشاشة وإعادة التمرير
  function finish() {
    if (done) return;
    done = true;
    root.classList.remove('splash-on', 'splash-leaving');
    splash.remove();
    window.removeEventListener('resize', aim);
    if (ctx) setTimeout(() => { try { ctx.close(); } catch { /* تجاهل */ } }, 900);
  }

  // تخطٍّ باللمس أو بأي مفتاح (اللمسة تسمح للمتصفح بالصوت فنُسمع سحبة الخروج)
  function skip() {
    if (done || skipped) return;
    skipped = true;
    leave();
    splash.classList.add('is-skipped');
    if (playing) playing.g.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
    if (ctx && soundOn) {
      const play = () => { try { air(ctx.currentTime + 0.01, { dur: 0.35, vol: 0.45, f0: 2200, f1: 300, q: 0.9, atk: 0.1 }); } catch { /* تجاهل */ } };
      if (ctx.state === 'running') play();
      else ctx.resume().then(play).catch(() => {});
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
  setTimeout(leave, LEAVE);
  setTimeout(finish, TOTAL + 400);

  splash.addEventListener('pointerdown', skip);
  document.addEventListener('keydown', skip, { once: true });

  initSound();
})();
