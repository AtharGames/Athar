/* =========================================================
   سِجَال | فقرة «بضربة وحدة»
   ارسم الشكل المطلوب بضربة إصبع واحدة لا ترفعه، والحكم يقيس قربك من الشكل بالنسبة المئوية.
   آخر جولة خريطة المملكة من الذاكرة. المقارنة هندسية محلية (بلا ذكاء ولا إنترنت).
   ========================================================= */
(() => {
  'use strict';
  const L = window.FZ_LAB; if (!L) return;
  const F = window.FZ, { $, ar, plus, rng, FX } = F, NS = 'http://www.w3.org/2000/svg';

  const star = Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5; return `${(50 + 46 * Math.cos(a)).toFixed(1)} ${(52 + 46 * Math.sin(a)).toFixed(1)}`; }).join('L');
  const sa = () => { const s = ((window.FZ_MAPS || {}).sa || {}).hi || ''; return (s.match(/M[^MZ]*Z?/g) || []).sort((a, b) => b.length - a.length)[0] || ''; };
  const SHAPES = {
    circle: { n: 'دائرة', d: 'M50 6A44 44 0 1 1 49.9 6Z' }, square: { n: 'مربع', d: 'M10 10H90V90H10Z' }, star: { n: 'نجمة خماسية', d: `M${star}Z` },
    moon: { n: 'هلال', d: 'M66 10A42 42 0 1 0 66 90A34 34 0 1 1 66 10Z' }, house: { n: 'بيت بسقف مثلث', d: 'M50 8L92 46H80V92H20V46H8Z' }, fish: { n: 'سمكة', d: 'M4 50Q34 12 70 48L96 22V78L70 52Q34 88 4 50Z' },
    ksa: { n: 'خريطة المملكة', d: null, hard: 1 }
  };
  const pathOf = (s) => (s === 'ksa' ? sa() : SHAPES[s].d);
  const cache = {};
  function sample(s, n = 120) {
    if (cache[s]) return cache[s];
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', pathOf(s)); const len = p.getTotalLength();
    return (cache[s] = norm(Array.from({ length: n }, (_, i) => { const q = p.getPointAtLength((len * i) / n); return [q.x, q.y]; })));
  }
  // توحيد المكان والحجم: المركز عند الصفر ومتوسط البعد ١
  function norm(a) {
    const cx = a.reduce((s, p) => s + p[0], 0) / a.length, cy = a.reduce((s, p) => s + p[1], 0) / a.length;
    const r = Math.sqrt(a.reduce((s, p) => s + (p[0] - cx) ** 2 + (p[1] - cy) ** 2, 0) / a.length) || 1;
    return a.map((p) => [(p[0] - cx) / r, (p[1] - cy) / r]);
  }
  function resample(a, n) {
    const d = [0]; for (let i = 1; i < a.length; i++) d.push(d[i - 1] + Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]));
    const T = d[d.length - 1] || 1, out = []; let j = 1;
    for (let i = 0; i < n; i++) { const t = (T * i) / (n - 1); while (j < a.length - 1 && d[j] < t) j++; const k = (t - d[j - 1]) / ((d[j] - d[j - 1]) || 1); out.push([a[j - 1][0] + (a[j][0] - a[j - 1][0]) * k, a[j - 1][1] + (a[j][1] - a[j - 1][1]) * k]); }
    return out;
  }
  const seg = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], q = x * x + y * y, t = q ? Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / q)) : 0; return Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t); };
  const near = (A, B, close) => A.reduce((s, p) => { let m = 9; for (let i = close ? 0 : 1; i < B.length; i++) { const v = seg(p, B[(i || B.length) - 1], B[i]); if (v < m) m = v; } return s + m; }, 0) / A.length;
  // النسبة: متوسط البعد في الاتجاهين، مع تسامح في الميل حتى ١٢ درجة
  function match(pts, s) {
    if (!pts || pts.length < 8) return 0;
    const T = sample(s), P = norm(resample(pts, 90)); let best = 9;
    for (let g = -12; g <= 12; g += 4) { const c = Math.cos((g * Math.PI) / 180), n = Math.sin((g * Math.PI) / 180), Q = P.map((p) => [p[0] * c - p[1] * n, p[0] * n + p[1] * c]); best = Math.min(best, (near(Q, T, true) + near(T, Q, false)) / 2); }
    return Math.round(100 * Math.exp(-Math.pow(best / (SHAPES[s].hard ? 0.24 : 0.2), 1.15)));
  }
  const pack = (a) => resample(a, 60).map((p) => p.map((v) => String(Math.max(0, Math.min(99, Math.round(v)))).padStart(2, '0')).join('')).join('');
  const unpack = (v) => { const o = [], t = String(v || '').replace(/\D/g, ''); for (let i = 0; i + 3 < t.length; i += 4) o.push([+t.slice(i, i + 2), +t.slice(i + 2, i + 4)]); return o; };
  const line = (a, z = 1) => 'M' + a.map((p) => `${(p[0] * z).toFixed(2)} ${(p[1] * z).toFixed(2)}`).join('L');
  // بطاقة الكشف: ظل الشكل الصحيح وفوقه ضربة اللاعب
  const pic = (s, pts) => `<svg viewBox="-52 -52 104 104"><path class="gh" d="${line(sample(s), 26)}Z"/><path class="st" pathLength="100" d="${line(norm(pts), 26)}"/></svg>`;

  L.reg('darba', {
    name: 'بضربة وحدة', ico: '✏️', rounds: 3, time: 12,
    idea: 'ارسمها بضربة إصبع وحدة، والحكم يعطيك نسبتك',
    how: 'يطلع اسم شكل، وترسمه بإصبعك بضربة وحدة: إذا رفعت إصبعك انتهيت. الحكم يقيس قربك من الشكل، ونسبتك هي نقاطك. الجولة الثانية مغمّض: خطك ما يبان لك. والأخيرة خريطة المملكة من ذاكرتك!',
    make(c) {
      const r = rng(c.seed), used = this.used = c.rounds > 1 ? this.used || [] : [], last = c.last && c.rounds > 1, blind = used.length === 1 && !last;
      let s = last ? 'ksa' : used.includes('circle') ? r.pick(['star', 'moon', 'house', 'fish', 'square'].filter((x) => !used.includes(x))) : 'circle';
      if (!SHAPES[s]) s = 'star'; used.push(s); if (last) this.used = [];
      return { d: { s, b: blind ? 1 : 0 }, k: {} };
    },
    score(c) {
      const pp = {}; Object.keys(c.A || {}).forEach((p) => { if (c.P[p]) pp[p] = match(unpack(c.A[p].v), c.d.s); });
      return { pp, rev: { pct: Object.assign({}, pp) } };
    },
    host(el, c) {
      const s = SHAPES[c.d.s];
      el.innerHTML = `<div class="db"><div class="db-paper"><p>ارسموا بضربة وحدة</p><b>${s.n}</b>${s.hard ? '<small>من ذاكرتكم!</small>' : c.d.b ? '<small>مغمّض! خطك ما يبان لك</small>' : ''}<svg viewBox="0 0 300 24"><path pathLength="100" d="M6 14Q80 2 150 13T294 9"/></svg></div></div>`;
      setTimeout(() => FX.play('k-pencil', 0.6), 250);
    },
    reveal(el, c) {
      const pct = c.rev.pct || {}, ids = Object.keys(pct).sort((a, b) => pct[a] - pct[b]), n = ids.length;
      el.innerHTML = `<div class="db rev"><p class="db-say">${SHAPES[c.d.s].n}: من الأبعد إلى الأقرب</p><div class="db-grid n${Math.min(12, n)}"></div></div>`;
      const root = $('.db', el), g = $('.db-grid', root), alive = () => root.isConnected;
      (async () => {
        await L.wait(500);
        if (!n) g.innerHTML = '<p class="empty">ما وصلت رسمات</p>';
        for (let i = 0; i < n; i++) {
          if (!alive()) return;
          const p = ids[i], top = n - i <= 3, d = document.createElement('figure'); d.className = `db-card ${top ? 'top' : ''}`; d.style.setProperty('--tc', L.col(c, p));
          d.innerHTML = `${pic(c.d.s, unpack(c.A[p].v))}<figcaption>${window.FZ_CAST.of(p, pct[p] > 80 ? 0 : pct[p] > 50 ? 1 : 4)}<b>${L.nm(c, p)}</b><em>٠٪</em></figcaption>`;
          g.append(d); FX.play('k-pencil', 0.5, 0.95 + i * 0.03); await L.wait(top ? 750 : 380);
          const e = $('em', d); d.classList.add('got'); await L.count(e, pct[p], top ? 800 : 350, '٪'); FX.pop(400 + pct[p] * 4);
          if (i === n - 1) { d.classList.add('win'); FX.play('stamp', 0.8); FX.clap(5); L.party(100); }
          await L.wait(top ? 650 : 160);
        }
        await L.wait(700); if (alive() && c.done) c.done();
      })();
    },
    phone(el, c) {
      const s = SHAPES[c.d.s], lock = L.sent(c) != null; let sent = false;
      el.innerHTML = `<div class="db-ph"><div class="q-big">ارسم: <b class="place">${s.n}</b></div><p class="hint">${lock ? 'وصلت! الحكم يقيس…' : c.d.b ? 'مغمّض! ارسم وخطك ما يبان لك' : s.hard ? 'من ذاكرتك، وبضربة وحدة' : 'بضربة وحدة: إذا رفعت إصبعك انتهيت'}</p><canvas class="db-c" width="600" height="600" data-draw="${c.d.s}" aria-label="لوحة الرسم"></canvas></div>`;
      const cv = $('.db-c', el), x = cv.getContext('2d'); x.lineCap = x.lineJoin = 'round'; x.lineWidth = 16; x.strokeStyle = c.me.color;
      const draw = (a) => { x.clearRect(0, 0, 600, 600); if (a.length < 2 || (c.d.b && !lock && !sent)) return; x.beginPath(); a.forEach((p, i) => (i ? x.lineTo(p[0] * 6, p[1] * 6) : x.moveTo(p[0] * 6, p[1] * 6))); x.stroke(); };
      if (lock) { draw(unpack(L.sent(c))); cv.classList.add('off'); return; }
      if (c.d.b) cv.classList.add('blind');
      let a = null;
      const pos = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100]; };
      const len = (q) => q.reduce((t, p, i) => (i ? t + Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0), 0);
      const send = () => { if (sent || !a || len(a) < 25) return; sent = true; draw(a); cv.classList.add('off'); F.vibrate(25); L.submit(c, pack(a)); };
      cv.addEventListener('pointerdown', (e) => { if (sent) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { /* تجاهل */ } a = [pos(e)]; draw(a); });
      cv.addEventListener('pointermove', (e) => { if (!a || sent) return; const p = pos(e), q = a[a.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.6) return; a.push(p); draw(a); });
      const up = () => { if (!a || sent) return; if (len(a) < 25) { a = null; draw([]); return; } send(); };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); c.onEnd(send);
    },
    phoneRev(el, c) {
      const pct = c.rev.pct || {}, me = c.me.pid, ids = Object.keys(pct).sort((a, b) => pct[a] - pct[b]), n = ids.length, i = ids.indexOf(me);
      let ms = 500; ids.forEach((p, k) => { if (k <= (i < 0 ? n : i)) ms += n - k <= 3 ? 2200 : 890; });
      el.innerHTML = '<div class="kr-me"><p class="lb-look">عيونك على الشاشة…</p></div>'; const box = $('.kr-me', el);
      (async () => {
        const A = i < 0 ? {} : (await c.loadA()) || {}; await L.wait(ms - 500); if (!box.isConnected) return;
        if (i < 0) box.innerHTML = L.myLine('none', 'ما وصلت رسمتك');
        else { box.innerHTML = `<figure class="db-card got ${i === n - 1 ? 'win' : ''}" style="--tc:${c.me.color}">${pic(c.d.s, unpack((A[me] || {}).v))}</figure>${L.myLine(pct[me] >= 50 ? 'ok' : 'no', ar(pct[me]) + '٪', i === n - 1 ? 'أقرب رسمة!' : `مركزك ${ar(n - i)} من ${ar(n)}`)}`; if (i === n - 1) { FX.right(); L.party(60); } else FX.pop(500); }
        await L.wait(900); if (box.isConnected && c.done) c.done();
      })();
    }
  });
  window.FZ_LAB.match = match; window.FZ_LAB.shape = sample; // للاختبار والمعايرة
})();
