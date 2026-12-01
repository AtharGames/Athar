/* =========================================================
   حروف | محرّك الحركة (مأخوذ من أرقام «موشن خام» ومحسّن عن طبقة سِجَال)
   الأرقام من مرجع خام (حركات مقاسة إطارًا إطارًا على أفلام موشن قوية):
     - الدخول: expo.out حوالي ٠٫٤٥ث، والكلمة تدخل أكبر بـ١٤٪ وأوطى ١٢px ثم تستقر
     - البطاقات: نابض حقيقي واحد لكل اللعبة (ζ=0.6، ω=16) بارتداد واحد ≈١٠٪
     - الخروج: ثلث الدخول (٠٫١٨ث) ويتسارع في آخره (power4.in) ويطلع لليسار، اتجاه القراءة
     - التتابع: عناقيد غير منتظمة، وما يتجاوز ٠٫٤٤ث حتى ما يبطّئ اللعب
     - وقت الانتظار: عنصر واحد حي فقط (نَفَس ١٠–١٥٪)، والباقي ثابت
   التحسينات عن سِجَال: نابض محسوب بدل منحنى تقريبي، وتتابع شعاعي من المركز بدل ترتيب
   العناصر في الصفحة، ونداءات صريحة من اللعبة بدل مراقبة الصفحة (فما فيه وميض عند إعادة الرسم)
   ========================================================= */
window.HXM = (() => {
  'use strict';
  const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  const reduced = () => !!(mq && mq.matches);

  // ---------- النابض: منحنى استجابة نابض مخمّد، يتحوّل إلى linear() ----------
  function springCurve(zeta = 0.6, omega = 16, dur = 0.62, n = 44) {
    const wd = omega * Math.sqrt(1 - zeta * zeta);
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * dur;
      const v = i === n ? 1 : 1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + (zeta * omega / wd) * Math.sin(wd * t));
      pts.push(+v.toFixed(4));
    }
    return `linear(${pts.join(', ')})`;
  }
  const canLinear = !!(window.CSS && CSS.supports && CSS.supports('animation-timing-function', 'linear(0, 1)'));
  const E = {
    out: 'cubic-bezier(.16,1,.3,1)',      // expo.out
    in: 'cubic-bezier(.7,0,.84,0)',       // power4.in
    io: 'cubic-bezier(.87,0,.13,1)',      // expo.inOut
    sine: 'cubic-bezier(.37,0,.63,1)',
    spring: canLinear ? springCurve(0.6, 16, 0.62) : 'cubic-bezier(.34,1.5,.64,1)',
    springSoft: canLinear ? springCurve(0.72, 13, 0.7) : 'cubic-bezier(.34,1.3,.64,1)'
  };
  const D = { mark: 130, el: 450, card: 620, world: 1000, exit: 180 };
  document.documentElement.style.setProperty('--spring', E.spring);
  document.documentElement.style.setProperty('--spring-soft', E.springSoft);

  const anim = (el, kf, o) => {
    if (!el || !el.animate) return null;
    try { return el.animate(kf, Object.assign({ fill: 'both' }, o)); } catch { return null; }
  };
  const done = (a) => (a && a.finished ? a.finished.catch(() => {}) : Promise.resolve());

  // ---------- التتابع: عناقيد غير منتظمة (٢–٤ إطارات)، أقصاها ٤٤٠ ملي ثانية ----------
  const GAP = [0, 55, 95, 160, 200, 265, 305, 365, 405, 440];
  const gap = (i) => GAP[Math.min(i, GAP.length - 1)];

  // ---------- الحركات الأساسية ----------
  // بطاقة تنزل بوزن: من ٠٫٦ و٦٠px تحت، الشفافية في ٤ إطارات، ونابض واحد
  function land(el, { delay = 0, y = 60, scale = 0.6, dur = D.card } = {}) {
    if (reduced()) return null;
    const a = anim(el, [
      { transform: `translateY(${y}px) scale(${scale})`, opacity: 0 },
      { opacity: 1, offset: 0.12 },
      { transform: 'none', opacity: 1 }
    ], { duration: dur, delay, easing: E.spring });
    if (a) a.onfinish = () => a.cancel();
    return a;
  }
  // كلمة تدخل: أكبر بـ١٤٪ وأوطى ١٢px، ظهور في إطارين، استقرار expo.out
  function word(el, delay = 0) {
    if (reduced()) return null;
    const a = anim(el, [
      { transform: 'translateY(12px) scale(1.14)', opacity: 0 },
      { opacity: 1, offset: 0.15 },
      { transform: 'none', opacity: 1 }
    ], { duration: D.el, delay, easing: E.out });
    if (a) a.onfinish = () => a.cancel();
    return a;
  }
  // صف يدخل من اليمين (بداية السطر العربي)
  function row(el, delay = 0) {
    if (reduced()) return null;
    const a = anim(el, [{ transform: 'translateX(28px)', opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: 'none', opacity: 1 }], { duration: 420, delay, easing: E.out });
    if (a) a.onfinish = () => a.cancel();
    return a;
  }
  // خروج حاسم لليسار: ثلث الدخول، يتسارع في آخره
  function leave(el, { dx = -48, dur = D.exit } = {}) {
    if (reduced() || !el) return Promise.resolve();
    return done(anim(el, [{ transform: 'none', opacity: 1 }, { transform: `translateX(${dx}px) scale(.96)`, opacity: 0 }], { duration: dur, easing: E.in }));
  }
  function stagger(els, fn = land, opts) { [...els].forEach((el, i) => fn(el, Object.assign({ delay: gap(i) }, opts || {}))); }

  // تفاعلات الضغط
  function pop(el, k = 1.08) {
    if (reduced()) return null;
    const a = anim(el, [{ transform: 'scale(.9)' }, { transform: `scale(${k})`, offset: 0.45 }, { transform: 'none' }], { duration: 520, easing: E.out });
    if (a) a.onfinish = () => a.cancel();
    return a;
  }
  function shake(el) {
    if (reduced()) return null;
    const a = anim(el, [0, -6, 6, -6, 6, -3, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 420, easing: 'cubic-bezier(.36,.07,.19,.97)' });
    if (a) a.onfinish = () => a.cancel();
    return a;
  }
  function press(el) {
    if (reduced() || !el) return;
    const a = anim(el, [{ transform: 'scale(.94)' }, { transform: 'none' }], { duration: 380, easing: E.spring });
    if (a) a.onfinish = () => a.cancel();
  }

  // ---------- انتقال الخلية إلى بطاقة (FLIP): البطاقة تبدأ من مكان الخلية وحجمها ----------
  function flyFrom(fromRect, el, { dur = 560 } = {}) {
    if (reduced() || !fromRect || !el) return null;
    const to = el.getBoundingClientRect();
    if (!to.width) return null;
    const sx = fromRect.width / to.width, sy = fromRect.height / to.height;
    const dx = (fromRect.left + fromRect.width / 2) - (to.left + to.width / 2);
    const dy = (fromRect.top + fromRect.height / 2) - (to.top + to.height / 2);
    const a = anim(el, [
      { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, borderRadius: '40%', opacity: 0.4 },
      { opacity: 1, offset: 0.2 },
      { transform: 'none', borderRadius: getComputedStyle(el).borderRadius, opacity: 1 }
    ], { duration: dur, easing: E.spring });
    if (a) a.onfinish = () => a.cancel();
    return a;
  }

  // ---------- عدّ تصاعدي ----------
  function countUp(el, from, to, fmt = String, dur = 700) {
    if (!el) return;
    if (reduced() || from === to) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = (t) => {
      if (!el.isConnected) return;
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(2, -10 * p);
      el.textContent = fmt(Math.round(from + (to - from) * (p >= 1 ? 1 : e)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    setTimeout(() => { if (el.isConnected) el.textContent = fmt(to); }, dur + 80);
  }

  // ---------- شرارات عند نقطة على الشاشة ----------
  let layer = null;
  function fxLayer() {
    if (!layer) { layer = document.createElement('div'); layer.className = 'mo-layer'; document.body.appendChild(layer); }
    return layer;
  }
  function sparks(x, y, colors = ['#FFD166', '#fff'], n = 14, dist = 70) {
    if (reduced()) return;
    const L = fxLayer();
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5, d = dist * (0.55 + Math.random() * 0.6);
      s.className = 'mo-spark' + (i % 3 === 0 ? ' hx' : '');
      s.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]}`;
      L.appendChild(s);
      const an = anim(s, [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(.2) rotate(${Math.random() * 180}deg)`, opacity: 0 }],
        { duration: 700 + Math.random() * 250, delay: Math.random() * 60, easing: E.out });
      if (an) an.onfinish = () => s.remove(); else s.remove();
    }
  }
  // حلقة تتوسع من نقطة (موجة الكسب)
  function ring(x, y, color, size = 160) {
    if (reduced()) return;
    const r = document.createElement('i');
    r.className = 'mo-ring';
    r.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;border-color:${color}`;
    fxLayer().appendChild(r);
    const an = anim(r, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0.95 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: 650, easing: E.out });
    if (an) an.onfinish = () => r.remove(); else r.remove();
  }

  // ---------- لافتة كبيرة (الجولة / الفوز بالجولة) ----------
  // تدخل بالنابض، تثبت، ثم تطلع لليسار بسرعة. شعاع ضوء يمسح الشاشة معها.
  function banner(html, { color = 'var(--gold)', hold = 900, cls = '' } = {}) {
    return new Promise((res) => {
      const ov = document.createElement('div');
      ov.className = 'mo-banner ' + cls;
      ov.style.setProperty('--bc', color);
      ov.innerHTML = `<i class="mb-beam"></i><div class="mb-pill">${html}</div>`;
      document.body.appendChild(ov);
      if (reduced()) { setTimeout(() => { ov.remove(); res(); }, hold + 300); return; }
      const pill = ov.querySelector('.mb-pill'), beam = ov.querySelector('.mb-beam');
      anim(beam, [{ transform: 'translateX(120%) skewX(-18deg)' }, { transform: 'translateX(-120%) skewX(-18deg)' }], { duration: 760, easing: E.io });
      anim(pill, [{ transform: 'translateY(60px) scale(.6)', opacity: 0 }, { opacity: 1, offset: 0.12 }, { transform: 'none', opacity: 1 }], { duration: D.card, easing: E.spring });
      setTimeout(() => {
        anim(pill, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(-55vw) scale(.94)', opacity: 0 }], { duration: 220, easing: E.in });
        anim(ov, [{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: E.in });
        setTimeout(() => { ov.remove(); res(); }, 250);
      }, D.card + hold);
    });
  }

  // ---------- قصاصات سداسية (احتفال الفوز) ----------
  function hexConfetti(canvas, { colors = ['#FFD166', '#5CC2F5', '#fff', '#1FA971', '#E59A1C'], count = 140, dur = 2300 } = {}) {
    if (!canvas || reduced()) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = canvas.clientWidth, H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const c = canvas.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const ps = Array.from({ length: count }, (_, i) => {
      const fromLeft = i % 2 === 0;
      const a = fromLeft ? -Math.PI / 3 - Math.random() * 0.6 : -2 * Math.PI / 3 + Math.random() * 0.6;
      const v = 9 + Math.random() * 10;
      return { x: fromLeft ? -10 : W + 10, y: H * (0.75 + Math.random() * 0.2), vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 5 + Math.random() * 7,
        r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, col: colors[i % colors.length], hex: i % 3 !== 0 };
    });
    const t0 = performance.now();
    const hexPath = (s) => { c.beginPath(); for (let k = 0; k < 6; k++) { const an = Math.PI / 3 * k - Math.PI / 2; c.lineTo(Math.cos(an) * s, Math.sin(an) * s); } c.closePath(); };
    const tick = (t) => {
      const k = (t - t0) / dur;
      c.clearRect(0, 0, W, H);
      if (k >= 1) return;
      ps.forEach((p) => {
        p.vy += 0.28; p.vx *= 0.988; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        c.save(); c.globalAlpha = 1 - k * k; c.translate(p.x, p.y); c.rotate(p.r); c.scale(1, Math.abs(Math.cos(p.r * 1.7)) * 0.8 + 0.2);
        c.fillStyle = p.col;
        if (p.hex) { hexPath(p.s); c.fill(); } else c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        c.restore();
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  return { reduced, E, D, GAP, gap, anim, land, word, row, leave, stagger, pop, shake, press, flyFrom, countUp, sparks, ring, banner, hexConfetti, springCurve };
})();
