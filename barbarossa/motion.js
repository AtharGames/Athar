/* =========================================================
   الأخوان بربروسا | محرّك الحركة
   ملف الهوية (٧ كروت) ثابت بلا حركة، فالطابع الحركي مقروء من لغته البصرية:
     - عنوان بالفرشاة الحمراء  → «ضربة فرشاة»: العنصر ينمسح دخولًا من يمين السطر في ٠٫٢٨ث
     - لوحة بحر ونقش سفن في عاصفة → تمايل الموج (٥–٧ث، عنصر واحد حي وقت الانتظار)
     - ورق شفاف فوق اللوحة     → البطاقات «تتوزّع» بنابض واحد وميل خفيف ثم تستقر
     - حبر أسود محفور          → الأختام والأرقام تنطبع بضربة (كبير ← ١) بلا ارتداد زائد
   والأرقام نفسها على معيار «موشن خام»: دخول expo.out ≈٠٫٤٥ث، نابض واحد (ζ=0.6، ω=16)،
   خروج ثلث الدخول، وتتابع عناقيد ما يتجاوز ٠٫٤٤ث حتى ما يبطّئ اللعب.
   ========================================================= */
window.BRM = (() => {
  'use strict';
  const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  const reduced = () => !!(mq && mq.matches);

  // ---------- النابض: منحنى نابض مخمّد يتحوّل إلى linear() ----------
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
    spring: canLinear ? springCurve(0.6, 16, 0.62) : 'cubic-bezier(.34,1.5,.64,1)',
    stamp: 'cubic-bezier(.2,1.3,.4,1)'    // ضربة الختم: يهبط بسرعة وارتداد صغير
  };
  const D = { brush: 280, el: 450, card: 620, exit: 180, shot: 520 };
  document.documentElement.style.setProperty('--spring', E.spring);

  const anim = (el, kf, o) => {
    if (!el || !el.animate) return null;
    try { return el.animate(kf, Object.assign({ fill: 'both' }, o)); } catch { return null; }
  };
  const done = (a) => (a && a.finished ? a.finished.catch(() => {}) : Promise.resolve());
  const once = (a) => { if (a) a.onfinish = () => a.cancel(); return a; };
  const wait = (ms) => new Promise((r) => setTimeout(r, reduced() ? Math.min(ms, 60) : ms));
  const center = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

  // ---------- التتابع: عناقيد غير منتظمة، أقصاها ٤٤٠ ملي ثانية ----------
  const GAP = [0, 55, 95, 160, 200, 265, 305, 365, 405, 440];
  const gap = (i) => GAP[Math.min(i, GAP.length - 1)];

  // ---------- الدخول ----------
  // ضربة فرشاة: ينكشف من يمين السطر (بداية القراءة) مع انزلاق قصير
  function brush(el, { delay = 0 } = {}) {
    if (reduced()) return null;
    return once(anim(el, [
      { clipPath: 'inset(-12% 0 -12% 100%)', transform: 'translateX(16px) skewX(-6deg)' },
      { clipPath: 'inset(-12% 0 -12% 0)', transform: 'none' }
    ], { duration: D.brush, delay, easing: E.out }));
  }
  // بطاقة تتوزّع: من تحت، أصغر، بميل خفيف، ثم نابض واحد
  function deal(el, { delay = 0, tilt = 5 } = {}) {
    if (reduced()) return null;
    return once(anim(el, [
      { transform: `translateY(54px) rotate(${tilt}deg) scale(.82)`, opacity: 0 },
      { opacity: 1, offset: 0.14 },
      { transform: 'none', opacity: 1 }
    ], { duration: D.card, delay, easing: E.spring }));
  }
  function land(el, { delay = 0, y = 40, scale = 0.7 } = {}) {
    if (reduced()) return null;
    return once(anim(el, [
      { transform: `translateY(${y}px) scale(${scale})`, opacity: 0 },
      { opacity: 1, offset: 0.12 },
      { transform: 'none', opacity: 1 }
    ], { duration: D.card, delay, easing: E.spring }));
  }
  function word(el, { delay = 0 } = {}) {
    if (reduced()) return null;
    return once(anim(el, [
      { transform: 'translateY(12px) scale(1.14)', opacity: 0 },
      { opacity: 1, offset: 0.15 },
      { transform: 'none', opacity: 1 }
    ], { duration: D.el, delay, easing: E.out }));
  }
  function leave(el, { dx = -48, dur = D.exit } = {}) {
    if (reduced() || !el) return Promise.resolve();
    // بعد الخروج نلغي الحركة حتى ما يبقى العنصر مخفيًا، والمستدعي يخفيه أو يعيد رسمه
    const a = anim(el, [{ transform: 'none', opacity: 1 }, { transform: `translateX(${dx}px) scale(.96)`, opacity: 0 }], { duration: dur, easing: E.in });
    return done(a).then(() => { if (a) requestAnimationFrame(() => a.cancel()); });
  }
  function stagger(els, fn = land, opts) {
    [...els].forEach((el, i) => fn(el, Object.assign({}, opts || {}, { delay: gap(i), tilt: i % 2 ? -4 : 5 })));
  }
  // شبكة الجنود: صف صف، كل صف عنقود واحد، والمجموع أقل من ٠٫٣٥ث
  function pips(els, cols = 10) {
    if (reduced()) return;
    [...els].forEach((el, i) => {
      const r = Math.floor(i / cols), c = i % cols;
      once(anim(el, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.35)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }],
        { duration: 240, delay: r * 45 + c * 9, easing: E.out }));
    });
  }

  // ---------- تفاعلات الضغط ----------
  function pop(el, k = 1.1) {
    if (reduced()) return null;
    return once(anim(el, [{ transform: 'scale(.9)' }, { transform: `scale(${k})`, offset: 0.45 }, { transform: 'none' }], { duration: 480, easing: E.out }));
  }
  function shake(el, amp = 7) {
    if (reduced()) return null;
    return once(anim(el, [0, -amp, amp, -amp, amp, -amp / 2, amp / 3, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 420, easing: 'cubic-bezier(.36,.07,.19,.97)' }));
  }
  function press(el) {
    if (reduced() || !el) return;
    once(anim(el, [{ transform: 'scale(.94)' }, { transform: 'none' }], { duration: 380, easing: E.spring }));
  }
  // تموّج حبر من نقطة الضغط
  function ripple(el, ev) {
    if (reduced() || !el) return;
    const r = el.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2;
    const i = document.createElement('i');
    i.className = 'mo-rip';
    i.style.cssText = `left:${(ev && ev.clientX ? ev.clientX - r.left : r.width / 2)}px;top:${(ev && ev.clientY ? ev.clientY - r.top : r.height / 2)}px;width:${s}px;height:${s}px`;
    el.appendChild(i);
    setTimeout(() => i.remove(), 600);
  }

  // ---------- عدّ ----------
  function countUp(el, from, to, fmt = String, dur = 650) {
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

  // ---------- طبقة المؤثرات ----------
  let layer = null;
  function fxLayer() {
    if (!layer || !layer.isConnected) { layer = document.createElement('div'); layer.className = 'mo-layer'; document.body.appendChild(layer); }
    return layer;
  }
  function node(cls, css) { const n = document.createElement('i'); n.className = cls; n.style.cssText = css; fxLayer().appendChild(n); return n; }

  function sparks(x, y, colors = ['#E8B84A', '#fff'], n = 14, dist = 70, cls = '') {
    if (reduced()) return;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5, d = dist * (0.55 + Math.random() * 0.6);
      const s = node('mo-spark ' + cls + (i % 3 === 0 ? ' sq' : ''), `left:${x}px;top:${y}px;background:${colors[i % colors.length]}`);
      const an = anim(s, [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(.2) rotate(${Math.random() * 180}deg)`, opacity: 0 }],
        { duration: 650 + Math.random() * 250, delay: Math.random() * 60, easing: E.out });
      if (an) an.onfinish = () => s.remove(); else s.remove();
    }
  }
  function ring(x, y, color, size = 160) {
    if (reduced()) return;
    const r = node('mo-ring', `left:${x}px;top:${y}px;width:${size}px;height:${size}px;border-color:${color}`);
    const an = anim(r, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0.95 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: 620, easing: E.out });
    if (an) an.onfinish = () => r.remove(); else r.remove();
  }
  // رشّة ماء: قطرات تطلع قوسًا وتنزل
  function splash(x, y, n = 12) {
    if (reduced()) return;
    for (let i = 0; i < n; i++) {
      const dx = (Math.random() - 0.5) * 120, up = 40 + Math.random() * 60;
      const s = node('mo-drop', `left:${x}px;top:${y}px`);
      const an = anim(s, [
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx * 0.6}px), calc(-50% - ${up}px)) scale(.9)`, opacity: 1, offset: 0.45, easing: 'cubic-bezier(.4,0,.8,.4)' },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + 26px)) scale(.4)`, opacity: 0 }
      ], { duration: 620 + Math.random() * 200, easing: 'cubic-bezier(.2,.7,.3,1)' });
      if (an) an.onfinish = () => s.remove(); else s.remove();
    }
  }
  // رقم يطفو فوق العنصر (−٨ / +١٠٬٠٠٠)
  function floatText(el, text, color = 'var(--hit)') {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const s = node('mo-float', `left:${r.left + r.width / 2}px;top:${r.top + r.height * 0.35}px;color:${color}`);
    s.textContent = text;
    if (reduced()) { setTimeout(() => s.remove(), 900); return; }
    const an = anim(s, [
      { transform: 'translate(-50%,-50%) scale(1.9)', opacity: 0 },
      { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.16 },
      { transform: 'translate(-50%,-90%) scale(1)', opacity: 1, offset: 0.7 },
      { transform: 'translate(-50%,-150%) scale(.9)', opacity: 0 }
    ], { duration: 1150, easing: E.out });
    if (an) an.onfinish = () => s.remove(); else s.remove();
  }
  // وميض لون فوق عنصر (إصابة / صد / كسب)
  function flash(el, color) {
    if (reduced() || !el) return;
    const r = el.getBoundingClientRect();
    const f = node('mo-flash', `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;background:${color};border-radius:${getComputedStyle(el).borderRadius}`);
    const an = anim(f, [{ opacity: 0.75 }, { opacity: 0 }], { duration: 380, easing: E.out });
    if (an) an.onfinish = () => f.remove(); else f.remove();
  }

  // ---------- القذيفة: مسار قوسي من أسطول إلى أسطول ----------
  // العنصر الخارجي يمشي أفقيًا بخط مستقيم، والداخلي يطلع وينزل، فيطلع قوس حقيقي
  function shot(fromEl, toEl, { kind = 'ball', dur = D.shot } = {}) {
    if (!fromEl || !toEl) return Promise.resolve();
    const a = center(fromEl.getBoundingClientRect()), b = center(toEl.getBoundingClientRect());
    if (reduced()) return wait(60);
    const dx = b.x - a.x, dy = b.y - a.y, arc = Math.max(60, Math.min(130, Math.hypot(dx, dy) * 0.4));
    // وميض الفوّهة
    sparks(a.x, a.y, ['#FFE9A8', '#F2A33A', '#fff'], 9, 46);
    ring(a.x, a.y, '#F2A33A', 90);
    const o = node('mo-shot', `left:${a.x}px;top:${a.y}px`);
    const i = document.createElement('i');
    i.className = 'mo-ball ' + kind;
    o.appendChild(i);
    anim(o, [{ transform: 'translate(0,0)' }, { transform: `translate(${dx}px, ${dy}px)` }], { duration: dur, easing: 'linear' });
    anim(i, [
      { transform: 'translate(-50%,-50%) scale(.6)', easing: 'cubic-bezier(.2,.7,.5,1)' },
      { transform: `translate(-50%, calc(-50% - ${arc}px)) scale(1.25) rotate(200deg)`, offset: 0.5, easing: 'cubic-bezier(.5,0,.8,.3)' },
      { transform: 'translate(-50%,-50%) scale(.9) rotate(420deg)' }
    ], { duration: dur });
    // ذيل دخان
    let k = 0;
    const iv = setInterval(() => {
      const r = i.getBoundingClientRect();
      const p = node('mo-puff', `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px`);
      const an = anim(p, [{ transform: 'translate(-50%,-50%) scale(.5)', opacity: 0.55 }, { transform: 'translate(-50%,-50%) scale(1.8)', opacity: 0 }], { duration: 420, easing: E.out });
      if (an) an.onfinish = () => p.remove(); else p.remove();
      if (++k > 12) clearInterval(iv);
    }, 40);
    return new Promise((res) => setTimeout(() => { clearInterval(iv); o.remove(); res(b); }, dur));
  }
  // القذيفة ترتد عن الدرع وتطيح في البحر
  function bounce(atEl) {
    if (reduced() || !atEl) return;
    const c = center(atEl.getBoundingClientRect());
    const o = node('mo-shot', `left:${c.x}px;top:${c.y}px`);
    const i = document.createElement('i'); i.className = 'mo-ball ball'; o.appendChild(i);
    const side = Math.random() < 0.5 ? -1 : 1;
    const an = anim(i, [
      { transform: 'translate(-50%,-50%)', opacity: 1 },
      { transform: `translate(calc(-50% + ${side * 70}px), calc(-50% - 90px)) rotate(240deg)`, opacity: 1, offset: 0.4 },
      { transform: `translate(calc(-50% + ${side * 150}px), calc(-50% + 120px)) rotate(520deg)`, opacity: 0 }
    ], { duration: 620, easing: 'cubic-bezier(.3,.6,.6,1)' });
    if (an) an.onfinish = () => o.remove(); else o.remove();
  }
  // إصابة: وميض + ارتجاج + شرر + رشّة
  function impact(el, { color = 'var(--hit)', big = false } = {}) {
    if (!el) return;
    const c = center(el.getBoundingClientRect());
    flash(el, color);
    shake(el, big ? 12 : 7);
    sparks(c.x, c.y, ['#F2A33A', '#B3261A', '#FFE9A8', '#2a2623'], big ? 22 : 14, big ? 110 : 76);
    ring(c.x, c.y, '#F2A33A', big ? 260 : 170);
    splash(c.x, c.y + 20, big ? 16 : 10);
    if (big && !reduced()) once(anim(document.body, [0, -5, 5, -4, 3, 0].map((y) => ({ transform: `translateY(${y}px)` })), { duration: 360 }));
  }
  // صد: حلقة الدرع الزرقاء تنبض مرتين
  function guard(el) {
    if (!el) return;
    const c = center(el.getBoundingClientRect());
    flash(el, 'var(--guard)');
    ring(c.x, c.y, '#39B5DA', 190);
    setTimeout(() => ring(c.x, c.y, '#BFE9F6', 250), 110);
    bounce(el);
    pop(el, 1.05);
  }

  // ---------- ختم ينطبع فوق عنصر ----------
  function stamp(el, html, { cls = '', hold = 900 } = {}) {
    if (!el) return Promise.resolve();
    const r = el.getBoundingClientRect();
    const s = node('mo-stamp ' + cls, `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px`);
    s.innerHTML = html;
    if (reduced()) return new Promise((res) => setTimeout(() => { s.remove(); res(); }, hold));
    anim(s, [
      { transform: 'translate(-50%,-50%) scale(2.6) rotate(-18deg)', opacity: 0 },
      { opacity: 1, offset: 0.35 },
      { transform: 'translate(-50%,-50%) scale(1) rotate(-8deg)', opacity: 1 }
    ], { duration: 300, easing: E.stamp });
    setTimeout(() => shake(el, 5), 250);
    return new Promise((res) => setTimeout(() => {
      const an = anim(s, [{ opacity: 1 }, { opacity: 0, transform: 'translate(-50%,-50%) scale(.9) rotate(-8deg)' }], { duration: 200, easing: E.in });
      setTimeout(() => { s.remove(); res(); }, an ? 200 : 0);
    }, 300 + hold));
  }

  // ---------- طيران نسخة من عنصر إلى هدف (شراء كرت، انشقاق الجنود) ----------
  function fly(fromEl, toEl, { content, size = 0, dur = 520, delay = 0, arc = 0, cls = '' } = {}) {
    if (reduced() || !fromEl || !toEl) return Promise.resolve();
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    const w = size || a.width, h = size || a.height;
    const ca = center(a), cb = center(b);
    const n = node('mo-fly ' + cls, `left:${ca.x - w / 2}px;top:${ca.y - h / 2}px;width:${w}px;height:${h}px`);
    if (content) n.appendChild(content);
    const dx = cb.x - ca.x, dy = cb.y - ca.y, k = Math.max(0.12, Math.min(1, Math.min(b.width / w, b.height / h) * 0.7));
    const an = anim(n, [
      { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - arc}px) scale(${(1 + k) / 2}) rotate(-8deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(${k}) rotate(0deg)`, opacity: 0.2 }
    ], { duration: dur, delay, easing: E.io });
    return new Promise((res) => { if (an) an.onfinish = () => { n.remove(); res(); }; else { n.remove(); res(); } });
  }

  // ---------- لافتة كبيرة (الجولة / الدور) ----------
  function banner(html, { color = 'var(--gold)', hold = 800, cls = '' } = {}) {
    return new Promise((res) => {
      const ov = document.createElement('div');
      ov.className = 'mo-banner ' + cls;
      ov.style.setProperty('--bc', color);
      ov.innerHTML = `<i class="mb-stroke"></i><div class="mb-pill">${html}</div>`;
      document.body.appendChild(ov);
      if (reduced()) { setTimeout(() => { ov.remove(); res(); }, hold + 200); return; }
      const pill = ov.querySelector('.mb-pill'), st = ov.querySelector('.mb-stroke');
      // ضربة الفرشاة تمسح الشاشة أولًا ثم تنزل اللافتة فوقها
      anim(st, [{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 320, easing: E.out });
      anim(pill, [{ transform: 'translateY(50px) scale(.6)', opacity: 0 }, { opacity: 1, offset: 0.12 }, { transform: 'none', opacity: 1 }], { duration: D.card, delay: 90, easing: E.spring });
      setTimeout(() => {
        anim(pill, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(-55vw) scale(.94)', opacity: 0 }], { duration: 220, easing: E.in });
        anim(st, [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 100% 0 0)' }], { duration: 240, easing: E.in });
        setTimeout(() => { ov.remove(); res(); }, 250);
      }, D.card + hold);
    });
  }

  // ---------- احتفال الفوز: قصاصات أشرعة وجمر ----------
  function confetti(canvas, { colors = ['#E8B84A', '#B3261A', '#F3EBDD', '#3B8F86', '#F2A33A'], count = 150, dur = 2600 } = {}) {
    if (!canvas || reduced()) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = canvas.clientWidth, H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const c = canvas.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const ps = Array.from({ length: count }, (_, i) => {
      const fromLeft = i % 2 === 0;
      const a = fromLeft ? -Math.PI / 3 - Math.random() * 0.6 : -2 * Math.PI / 3 + Math.random() * 0.6;
      const v = 9 + Math.random() * 11;
      return { x: fromLeft ? -10 : W + 10, y: H * (0.72 + Math.random() * 0.22), vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 6 + Math.random() * 8,
        r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, col: colors[i % colors.length], kind: i % 4 };
    });
    const t0 = performance.now();
    const tick = (t) => {
      const k = (t - t0) / dur;
      c.clearRect(0, 0, W, H);
      if (k >= 1) return;
      ps.forEach((p) => {
        p.vy += 0.26; p.vx *= 0.988; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        c.save(); c.globalAlpha = 1 - k * k; c.translate(p.x, p.y); c.rotate(p.r); c.scale(1, Math.abs(Math.cos(p.r * 1.7)) * 0.8 + 0.2);
        c.fillStyle = p.col;
        if (p.kind === 0) { c.beginPath(); c.moveTo(0, -p.s); c.quadraticCurveTo(p.s, 0, 0, p.s); c.lineTo(-p.s * 0.2, p.s); c.closePath(); c.fill(); } // شراع
        else if (p.kind === 1) { c.beginPath(); c.arc(0, 0, p.s * 0.32, 0, 6.3); c.fill(); }                                                          // جمرة
        else c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);                                                                                           // قصاصة
        c.restore();
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  return { reduced, E, D, gap, anim, wait, center, brush, deal, land, word, leave, stagger, pips, pop, shake, press, ripple, countUp,
    sparks, ring, splash, floatText, flash, shot, bounce, impact, guard, stamp, fly, banner, confetti };
})();
