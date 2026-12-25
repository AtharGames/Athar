/* =========================================================
   أعلام الدول | الساحة: رسم السواري والأعلام المرفرفة على لوحة واحدة فوق شاشة اللعب
   - wave ترسم أي صورة كقماش يرفرف (تستعملها اللعبة والشرح والتتويج)
   - Saha تعرف مكان كل سارية، والعلم المختار الكبير، وسارية كل فريق، وتحرّك العلم بينها
   الرسم كله دالة من الوقت، ويقف إذا اختفت الصفحة أو أوقف المستخدم الحركة
   ========================================================= */
(() => {
  'use strict';
  const { sin, cos, PI, min, max, round, abs } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, k) => a + (b - a) * k;
  const E = { out: (k) => 1 - Math.pow(1 - k, 3), io: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), back: (k) => { k -= 1; return 1 + 2.4 * k * k * k + 1.4 * k * k; }, lin: (k) => k };
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const SRC = (c) => `../hibr/media/flags/${c}.webp`, IMG = {};
  // الصورة، وعند اكتمالها يُعاد الرسم
  function img(c) { let i = IMG[c]; if (!i) { i = IMG[c] = new Image(); i.decoding = 'async'; i.onload = () => { i.ok = true; if (Saha.on) Saha.draw(); }; i.src = SRC(c); } return i; }
  const load = (l) => Promise.all(l.map((c) => { const i = img(c); return i.ok ? 1 : new Promise((r) => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); }); }));

  // قماش يرفرف: شرائح عمودية يزيد تموّجها كلما بعدت عن السارية، ثم ظل ولمعة بتدرّج واحد يتبع ميل الموجة
  let pad = null;
  function wave(x, im, X, Y, W, H, t, o = {}) {
    const { amp = 0.055, ph = 0, a = 1, sy = 1 } = o, n = o.n || cl(round(W / 4.5), 10, 96), iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; if (!iw || W < 2 || a <= 0) return;
    if (a < 1) { // الشفافية على العلم كاملًا لا على كل شريحة، وإلا ظهرت خطوط بينها
      const z = x.getTransform().a || 1, w = Math.ceil(W * z) + 8, h = Math.ceil(H * z * 1.5) + 8; if (!pad) pad = document.createElement('canvas'); if (pad.width < w || pad.height < h) { pad.width = max(pad.width, w); pad.height = max(pad.height, h); }
      const q = pad.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, pad.width, pad.height); q.setTransform(z, 0, 0, z, 4, H * z * 0.25 + 4); wave(q, im, 0, 0, W, H, t, Object.assign({}, o, { a: 1 })); const g = x.globalAlpha; x.globalAlpha = g * a; x.drawImage(pad, 0, 0, w, h, X - 4 / z, Y - H * 0.25 - 4 / z, w / z, h / z); x.globalAlpha = g; return;
    }
    const d = W / n, s = iw / n, up = (u) => (sin(u * 4.7 - t * 4.3 + ph) + 0.35 * sin(u * 9.1 - t * 6.7 + ph * 1.7)) * amp * H * (0.12 + u) * sy; Y += H * (1 - sy); H *= sy;
    for (let i = 0; i < n; i++) x.drawImage(im, i * s, 0, s, ih, X + i * d, Y + up((i + 0.5) / n), d + (i < n - 1 ? 0.8 : 0), H);
    x.beginPath(); for (let i = 0; i <= n; i++) x[i ? 'lineTo' : 'moveTo'](X + W * i / n, Y + up(i / n)); for (let i = n; i >= 0; i--) x.lineTo(X + W * i / n, Y + up(i / n) + H); x.closePath();
    const g = x.createLinearGradient(X, 0, X + W, 0), m = min(1.7, amp / 0.055); for (let i = 0; i <= 14; i++) { const u = i / 14, k = cos(u * 4.7 - t * 4.3 + ph) * (0.25 + u) * m; g.addColorStop(u, k > 0 ? `rgba(255,255,255,${min(0.34, k * 0.15).toFixed(3)})` : `rgba(6,18,44,${min(0.42, -k * 0.23).toFixed(3)})`); }
    x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(10,28,52,.42)'; x.lineWidth = max(0.8, min(2, W / 160)); x.lineJoin = 'round'; x.stroke();
  }
  // سارية بكرة ذهبية
  function pole(x, X, top, base, w, c = {}) {
    const g = x.createLinearGradient(X - w / 2, 0, X + w / 2, 0); g.addColorStop(0, c.hi || '#FFFFFF'); g.addColorStop(0.45, c.pole || '#DCE4EA'); g.addColorStop(1, c.lo || '#7F909E'); x.fillStyle = g; x.beginPath(); x.roundRect(X - w / 2, top, w, max(1, base - top), w * 0.3); x.fill();
    const r = w * 1.25; x.beginPath(); x.arc(X, top - r * 0.55, r, 0, PI * 2); x.fillStyle = c.ball || '#E3A92B'; x.fill(); x.strokeStyle = 'rgba(70,42,0,.5)'; x.lineWidth = max(0.7, w * 0.16); x.stroke(); x.beginPath(); x.arc(X - r * 0.32, top - r * 0.9, r * 0.28, 0, PI * 2); x.fillStyle = 'rgba(255,255,255,.85)'; x.fill();
  }
  // علم «؟» للبطل والشرح: ذهبي بعلامة سؤال
  const signs = {};
  function sign(text = '؟', c = '#F4C24B', ink = '#3A2606') { const k = text + c; if (signs[k]) return signs[k]; const q = document.createElement('canvas'); q.width = 400; q.height = 300; const x = q.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 400, 300); x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(0, 0, 400, 26); x.fillRect(0, 274, 400, 26); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.font = `700 ${text.length > 2 ? 120 : 220}px "Thmanyah Sans","IBM Plex Sans Arabic",sans-serif`; x.fillText(text, 200, 160); return (signs[k] = q); }

  /* ---------- الساحة ---------- */
  const COLS = { 12: [3, 4, 6], 24: [4, 6, 8], 36: [6, 9, 12] };
  const Saha = {
    img, load, wave, pole, sign, SRC, E, on: false, P: [], items: [], hero: null, masts: [], fly: null, hover: -1, dim: 0, time: 0, q: 1,
    mount(cv, field, plaza) { this.cv = cv; this.x = cv.getContext('2d'); this.field = field; this.plaza = plaza; this.tws = []; const f = (now) => { requestAnimationFrame(f); if (!this.on || document.hidden || reduced()) return; const dt = now - (this.last || 0); if (dt < (this.tws.length ? 12 : 30)) return; this.last = now;
      // جهاز بطيء: نخفف دقة الرسم بدل ما تتقطع الرفرفة
      if (dt < 400) { this.slow = (this.slow || 33) * 0.95 + dt * 0.05; if (this.slow > 62 && this.q > 0.6) { this.q *= 0.8; this.slow = 33; this.size(); } }
      this.time = now / 1000; this.draw(); }; requestAnimationFrame(f); },
    // تحريك قيمة من ٠ إلى ١
    tw(ms, fn, ease = E.io) { if (reduced() || document.hidden) { fn(1); this.draw(); return Promise.resolve(); } return new Promise((res) => { const t0 = performance.now(), T = {}; this.tws.push(T); const end = () => { if (T.d) return; T.d = 1; clearTimeout(T.t); fn(1); this.tws = this.tws.filter((q) => q !== T); res(); }; T.t = setTimeout(end, ms + 700); const f = (t) => { if (T.d) return; const k = cl((t - t0) / ms); if (k >= 1) end(); else { fn(ease(k)); requestAnimationFrame(f); } }; requestAnimationFrame(f); }); },
    colors() { const s = getComputedStyle(document.documentElement), v = (n) => s.getPropertyValue(n).trim(); this.c = { pole: v('--pole'), hi: v('--pole-hi'), lo: v('--pole-lo'), ball: v('--ball') }; },

    // أماكن السواري: صفوف متدرجة العمق على الشاشة العريضة، وصفوف متساوية على الجوال
    layout(n) {
      const wide = innerWidth >= 900 && innerHeight >= 620, W = this.plaza.clientWidth; const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; let cols, rows, cw, rh; const PL = W < 600 ? (n === 36 ? 21 : 23) : rem * 1.75;
      if (wide) { this.plaza.style.height = ''; const H = this.plaza.clientHeight; let best = 0; COLS[n].forEach((c) => { const r = n / c, q = W / (c + (r > 1 ? 0.5 : 0)), h = H / r, f = min(q * 0.57, h - PL - 24); if (f > best) { best = f; cols = c; } }); rows = n / cols; cw = W / (cols + 0.5); rh = H / rows; }
      else { cols = { 12: 3, 24: innerWidth < 600 ? 4 : 6, 36: innerWidth < 600 ? 6 : 9 }[n]; rows = n / cols; cw = W / cols; rh = min(cw * 0.57, 120) + PL + (n === 12 ? 22 : 5); const small = innerWidth < 600, room = innerHeight - this.plaza.getBoundingClientRect().top - scrollY - (this.field.clientHeight - this.plaza.offsetHeight) - 24; this.plaza.style.height = max(rows * rh, small ? 462 : 480, small ? 0 : min(room, 680)) + 'px'; rh = this.plaza.clientHeight / rows; }
      const ox = this.plaza.offsetLeft, oy = this.plaza.offsetTop; this.P = [];
      for (let i = 0; i < n; i++) {
        const r = Math.floor(i / cols), c = i % cols, z = wide && rows > 1 ? mix(0.9, 1.06, r / (rows - 1)) : 1, st = wide ? (r % 2 ? 0.5 : 0) : 0, fh = min(cw * 0.57, rh - PL - (wide ? rem * 1.2 : 9), rem * 9.4) * z, fw = fh / 0.75;
        // من اليمين إلى اليسار بترتيب الأرقام
        const cx = W - (c + 0.5 + st) * cw, base = (r + 1) * rh - PL, top = max(base - fh - (wide ? min(rh * 0.24, rem * 2.9) : (rh - PL - fh) * 0.72), r * rh + fw * 0.0814 + 1.5);
        this.P.push({ x: ox + cx - fw / 2, top: oy + top, base: oy + base, w: fw, h: fh, cell: { l: cx - cw / 2, t: r * rh, w: cw, h: rh, pl: PL } });
      }
      const H = this.plaza.clientHeight; let hw, hx, ht, hb; if (wide) { const L = rem * 24.5, RW = W - L; hw = min(RW * 0.74, (H - 66) * 0.86 / 0.75); hx = ox + L + (RW - hw) / 2; ht = oy + 5 + hw * 0.0504; hb = oy + H - 4; } else { hw = min(W * 0.8, 520, (H - (innerWidth < 600 ? 236 : 306)) / 0.75); hx = ox + (W - hw) / 2; ht = oy + 5 + hw * 0.0504; hb = ht + hw * 0.75 + 30; } this.HR = { x: hx, top: ht, base: hb, w: hw, h: hw * 0.75 };
      this.size();
    },
    size() { const w = this.field.clientWidth, h = this.field.clientHeight, d = min(2, devicePixelRatio || 1, Math.sqrt(3200000 / max(1, w * h))) * this.q; this.d = d; if (this.cv.width !== round(w * d) || this.cv.height !== round(h * d)) { this.cv.width = round(w * d); this.cv.height = round(h * d); } this.w = w; this.h = h; },
    // سواري الفرق: أماكنها من بطاقاتها
    mastRects() { const f = this.field.getBoundingClientRect(); this.M = [...this.field.querySelectorAll('.mast')].map((e) => { const r = e.getBoundingClientRect(); return { x: r.left - f.left + 5, top: r.top - f.top + 8, base: r.bottom - f.top, w: r.width - 8, h: (r.width - 8) * 0.75 }; }); },

    heroGeo() { const h = this.hero, a = this.P[h.i], b = this.HR, k = h.k, g = {}; ['x', 'top', 'base', 'w', 'h'].forEach((q) => { g[q] = mix(a[q], b[q], k); }); return g; },
    draw() {
      const x = this.x; if (!x || !this.w) return; if (!this.c) this.colors(); const t = reduced() ? 0.9 : this.time, h = this.hero, gust = 0.85 + 0.3 * sin(t * 0.47) + 0.15 * sin(t * 1.3);
      x.setTransform(this.d, 0, 0, this.d, 0, 0); x.clearRect(0, 0, this.w, this.h);
      // الساحة تُرسم على طبقة، ثم تخفت كلها دفعة واحدة خلف العلم المختار
      const fade = 1 - this.dim, L = fade > 0.98 ? x : (this.lay || (this.lay = document.createElement('canvas').getContext('2d'))); if (fade > 0.01) {
        if (L !== x) { if (L.canvas.width !== this.cv.width || L.canvas.height !== this.cv.height) { L.canvas.width = this.cv.width; L.canvas.height = this.cv.height; } L.setTransform(this.d, 0, 0, this.d, 0, 0); L.clearRect(0, 0, this.w, this.h); }
        this.items.forEach((f, i) => {
          const p = this.P[i]; if (!p || (h && h.i === i)) return; const pw = max(2.2, p.w * 0.042); pole(L, p.x, p.top, p.base, pw, this.c);
          if (f.st === 'up') { const im = img(f.c), hv = this.hover === i; if (im.ok) wave(L, im, p.x + pw / 2, p.top + p.h * 0.03 - (hv ? 2 : 0), p.w, p.h, t + i * 0.63, { amp: 0.05 * gust * (hv ? 1.9 : 1), ph: i * 1.3, a: f.blk ? 0.34 : 1 }); }
        });
        if (L !== x) { x.globalAlpha = fade; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(L.canvas, 0, 0); x.setTransform(this.d, 0, 0, this.d, 0, 0); }
      }
      x.globalAlpha = 1;
      if (h) {
        const g = this.heroGeo(), pw = max(2.2, g.w * mix(0.042, 0.026, h.k)), dx = (h.shake || 0) * sin((reduced() ? 0 : performance.now()) / 22) * 9; pole(x, g.x + dx, g.top, g.base, pw, this.c);
        if (h.k > 0.3) { x.strokeStyle = `rgba(40,58,76,${0.5 * h.k})`; x.lineWidth = 1.3; x.beginPath(); x.moveTo(g.x + dx + pw * 0.9, g.top + 4); x.quadraticCurveTo(g.x + dx + pw * 1.5, (g.top + g.base) / 2, g.x + dx + pw * 0.9, g.base - 6); x.stroke(); }
        if (h.lv != null && !h.gone) { const im = img(h.c), y = mix(g.base - g.h * (h.sy || 1) - 4, g.top + g.h * 0.02, h.lv) - g.h * (1 - (h.sy || 1)); if (im.ok) wave(x, im, g.x + dx + pw / 2, y, g.w, g.h, t, { amp: mix(0.05, 0.062, h.k) * gust * (h.lv < 0.98 ? 1.35 : 1) * (h.sy || 1), ph: 0.4, sy: h.sy || 1 }); }
      }
      (this.M || []).forEach((m, i) => { const q = this.masts[i]; if (!q) return; pole(x, m.x, m.top, m.base, max(2.2, m.w * 0.055), this.c); if (q.c && q.lv > 0) { const im = img(q.c); if (im.ok) wave(x, im, m.x + 1.5, mix(m.base - m.h, m.top + 1, q.lv), m.w - 3, m.h, t + i, { amp: 0.055 * gust, ph: i * 2.1 }); } });
      const f = this.fly; if (f) { const im = img(f.c); if (im.ok) { x.save(); x.shadowColor = 'rgba(8,24,48,.35)'; x.shadowBlur = 14; x.shadowOffsetY = 8; x.fillStyle = 'rgba(8,24,48,.2)'; x.fillRect(f.x + 2, f.y + 3, f.w - 4, f.w * 0.75 - 4); x.restore(); wave(x, im, f.x, f.y, f.w, f.w * 0.75, t * 1.5, { amp: 0.1 }); } }
    },

    /* ---------- الحركات ---------- */
    async lift(i, c) { this.hero = { i, c, k: 0, lv: 1, sy: 1 }; await this.tw(620, (k) => { this.hero.k = k; this.dim = 0.86 * k; }, E.io); },
    show(i, c, o = {}) { this.hero = Object.assign({ i, c, k: 1, lv: 1, sy: 1 }, o); this.dim = 0.86; },
    async home(ms = 480) { const h = this.hero; if (!h) return; const k0 = h.k, d0 = this.dim; await this.tw(ms, (k) => { h.k = k0 * (1 - k); this.dim = d0 * (1 - k); }, E.io); this.hero = null; this.dim = 0; this.draw(); },
    async shake() { const h = this.hero; if (h) await this.tw(460, (k) => { h.shake = 1 - k; }, E.lin); if (h) h.shake = 0; },
    // ينزل من ساريته، ويطير، ويُرفع على سارية الفريق
    async take(team, sounds = {}) {
      const h = this.hero, m = this.M[team], R = this.HR; if (!h || !m) return; if (sounds.rope) sounds.rope(); await this.tw(640, (k) => { h.lv = 1 - k; }, E.io); h.gone = true; if (sounds.off) sounds.off();
      const a = { x: R.x, y: R.base - R.h - 4, w: R.w }, b = { x: m.x + 1.5, y: m.base - m.h, w: m.w - 3 }; if (sounds.flap) sounds.flap();
      await this.tw(560, (k) => { this.fly = { c: h.c, x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) - sin(k * PI) * min(70, R.h * 0.3), w: mix(a.w, b.w, E.out(k)) }; h.k = 1 - k; this.dim = 0.86 * (1 - k); }, E.io); this.fly = null; this.hero = null; this.dim = 0;
      this.masts[team] = { c: h.c, lv: 0.001 }; if (sounds.raise) sounds.raise(); await this.tw(700, (k) => { this.masts[team].lv = max(0.001, k); }, E.io); this.draw();
    },
    // ما عرفه أحد: ينزل بهدوء وينطوي
    async fold(sounds = {}) { const h = this.hero; if (!h) return; if (sounds.rope) sounds.rope(); await this.tw(900, (k) => { h.lv = 1 - k; }, E.io); if (sounds.fold) sounds.fold(); await this.tw(620, (k) => { h.sy = mix(1, 0.1, k); }, E.io); await this.tw(260, () => {}, E.lin); }
  };
  window.Saha = Saha;
})();
