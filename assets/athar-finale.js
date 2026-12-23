/* =========================================================
   أثَر | التتويج (محرّك مشترك)
   تظلم الساحة ويبدأ العدّ التنازلي ٣ ٢ ١ قبل أي إعلان، ثم الثالث، ثم الثاني، ثم الفائز، وتبقى منصة أعلى ثلاثة على الشاشة.
   - العدّ قبل الثلاثة كلهم: أغلب المسابقات ثلاثة فرق، فلو انكشف اثنان قبله عُرف الأول وما بقي له معنى
   - لكل لعبة مشهدها من عالمها في <اللعبة>/finale.js:  AtharFinale.scene('snakes', { back, pod, who, … })
   - كل شيء دالة من الوقت u، فالمشهد نفسه يُعاد ويُختبر عند أي لحظة
   - فريقان فقط: العدّ يقف على الفائز مباشرة، ثم يظهر الثاني بعد التتويج (لو كُشف قبله عُرف الفائز)
   - لحظات المشهد: k.C العدّ {sus بدايته، c الأرقام، t نهايته}، k.z ثوانٍ من نهاية العدّ، k.F الفائز {sus التمهيد، t ظهوره}، k.w ثوانٍ من ظهوره، k.direct إذا وقف العدّ على الفائز مباشرة
   الاستعمال:
     AtharFinale.play({ list: [{ name, color, pts, text }], team: true, again: '#againBtn' }).then((r) => …)
       r = 'done' شاهدوه كاملًا، 'skip' تخطّوه، 'off' لم يُعرض (الحركة موقوفة في الجهاز، أو أقل من متنافسين، أو ما أحد سجّل)
     place اختياري لكل متنافس، وإلا يُحسب من pts. solo: فائز واحد بلا ثانٍ وثالث.
   الأصوات مؤثرات ومذيع فقط، بلا موسيقى ولا آلات، وتتبع زر الكتم.
   ========================================================= */
window.AtharFinale = (() => {
  'use strict';
  const HERE = new URL('.', document.currentScript.src).href;
  const TAU = Math.PI * 2, { sin, cos, abs, min, max, floor, round, PI } = Math;
  const cl = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, k) => a + (b - a) * k, inv = (a, b, v) => cl((v - a) / (b - a));
  const out = (k) => 1 - Math.pow(1 - cl(k), 3), out5 = (k) => 1 - Math.pow(1 - cl(k), 5), inn = (k) => Math.pow(cl(k), 3);
  const io = (k) => { k = cl(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const back = (k, s = 1.7) => { k = cl(k) - 1; return 1 + (s + 1) * k * k * k + s * k * k; };
  const spring = (k) => { k = cl(k); return k >= 1 ? 1 : 1 - Math.exp(-6 * k) * cos(k * 13); };
  const pow4 = (v) => v * v * v * v;
  const hash = (n) => { const v = sin(n * 127.1 + 11.7) * 43758.5453; return v - floor(v); };
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const seeded = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); let i = 0; return () => hash((h >>> 0) % 9973 + 17.31 * ++i); };
  const shuffle = (l, r) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rgb = (c) => { const h = c.replace('#', ''), f = h.length === 3 ? h.replace(/./g, '$&$&') : h; return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)); };
  // tone: فاتح (موجب) أو غامق (سالب) من نفس اللون
  const tone = (c, k) => { const t = k > 0 ? 255 : 0; return '#' + rgb(c).map((v) => round(mix(v, t, abs(k))).toString(16).padStart(2, '0')).join(''); };
  const fade = (c, a) => `rgba(${rgb(c).join(',')},${a})`;
  const NAME = { 1: 'المركز الأول', 2: 'المركز الثاني', 3: 'المركز الثالث' }, MEDAL = { 1: '#F7C94B', 2: '#C9D9E6', 3: '#E39A5B' };

  /* =========================================================
     الأصوات
     ========================================================= */
  const A = (() => {
    const ui = (n) => 'sounds/ui/' + n, FILES = { win: 'sounds/winner-cheer', ring: '../telephone/sounds/ring', applause: '../maarek/sounds/applause', coins: '../maarek/sounds/coins', clash: '../maarek/sounds/clash', flag: '../maarek/sounds/flag', hooves: '../maarek/sounds/hooves', line: '../qafla/sounds/line', scribble: '../qafla/sounds/scribble', sign: '../qafla/sounds/sign', tear: '../qafla/sounds/tear', blot: '../hibr/sounds/blot', drop1: '../hibr/sounds/drop1', drop2: '../hibr/sounds/drop2', quill: '../hibr/sounds/quill-long', seal: '../hibr/sounds/seal', glass: '../hibr/sounds/glass', sheet: '../hibr/sounds/sheet', heart: '../segal/sounds/heart', fire: '../segal/sounds/fire' };
    ['podium', 'third', 'second', 'first', 'firsts', 'bravo', 'bravos'].forEach((n) => { FILES['v:' + n] = '../khabsa/sounds/voice/' + n; });
    ['n1', 'n2', 'n3', 'a1', 'a2', 'a3'].forEach((n) => { FILES['v:' + n] = 'sounds/voice/' + n; });
    const LOUD = 0.78, raw = {}, buf = {}, log = []; let ctx = null, bus = null, vo = null, hiss = null, muted = () => false, live = [];
    const url = (n) => HERE + (FILES[n] || ui(n)) + '.mp3';
    const fetchOne = (n) => raw[n] || (raw[n] = fetch(url(n)).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null));
    function wake() {
      if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { ctx = new C(); } catch { return null; } const lim = ctx.createDynamicsCompressor(); lim.connect(ctx.destination); bus = ctx.createGain(); bus.gain.value = LOUD; bus.connect(lim); ctx.lim = lim; }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    addEventListener('pointerdown', wake, { capture: true });
    const load = (l) => Promise.all(l.map((n) => fetchOne(n).then((a) => (a && ctx && !buf[n] ? ctx.decodeAudioData(a.slice(0)).then((b) => { buf[n] = b; }).catch(() => {}) : null))));
    const keep = (s) => { live.push(s); s.onended = () => { live = live.filter((q) => q !== s); }; return s; };
    function play(n, vol = 1, rate = 1, pan = 0) {
      if (muted()) return; log.push(n); if (syn[n]) { if (ctx) syn[n](vol, rate); return; }
      if (!ctx || !buf[n]) return; const s = keep(ctx.createBufferSource()), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g);
      if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = cl(pan, -1, 1); g.connect(p).connect(bus); } else g.connect(bus); s.start();
    }
    // المذيع: يخفت ما حوله حتى يُسمع
    function say(n) {
      if (muted()) return; log.push('v:' + n); const b = buf['v:' + n]; if (!ctx || !b) return; if (vo) try { vo.stop(); } catch { /* انتهى */ }
      const t = ctx.currentTime, s = vo = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = 1.15; s.connect(g).connect(ctx.lim); s.start(); const k = bus.gain; k.cancelScheduledValues(t); k.setTargetAtTime(LOUD * 0.42, t, 0.05); k.setTargetAtTime(LOUD, t + b.duration - 0.1, 0.18);
    }
    function hush() { live.forEach((s) => { try { s.stop(); } catch { /* انتهى */ } }); live = []; if (vo) { try { vo.stop(); } catch { /* انتهى */ } vo = null; } if (bus) { bus.gain.cancelScheduledValues(ctx.currentTime); bus.gain.setTargetAtTime(LOUD, ctx.currentTime, 0.05); } }
    const noise = () => { if (!hiss) { hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = keep(ctx.createBufferSource()); s.buffer = hiss; s.loop = true; return s; };
    // هواء مفلتر: أساس العاصفة والاندفاع والصعود
    const air = (vol, dur, f0, f1, q, atk, type = 'bandpass') => { const t = ctx.currentTime, s = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f).connect(g).connect(bus); s.start(t, Math.random()); s.stop(t + dur + 0.05); };
    const hum = (vol, dur, f0, f1, type = 'sine') => { const t = ctx.currentTime, o = keep(ctx.createOscillator()), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(bus); o.start(t); o.stop(t + dur + 0.05); };
    const syn = {
      whoosh: (v, r) => air(0.3 * v, 0.42 / r, 420 * r, 2600 * r, 1.1, 0.22), swish: (v, r) => air(0.26 * v, 0.3 / r, 2600 * r, 600 * r, 1.2, 0.03),
      boom: (v, r) => { hum(0.9 * v, 1.1, 118 * r, 32); air(0.55 * v, 0.9, 900 * r, 90, 0.6, 0.008, 'lowpass'); },
      riser: (v, r) => { air(0.3 * v, 2.7 / r, 260, 5200, 1.6, 2.4 / r); }, thunder: (v, r) => { air(0.8 * v, 2.2, 420 * r, 60, 0.4, 0.02, 'lowpass'); air(0.3 * v, 0.25, 2400, 700, 0.6, 0.004); },
      knock: (v, r) => { hum(0.8 * v, 0.28, 150 * r, 55); air(0.4 * v, 0.12, 700 * r, 200, 0.8, 0.004); }, tick: (v, r) => { air(0.34 * v, 0.045, 2300 * r, 1700 * r, 4, 0.002); hum(0.12 * v, 0.05, 1300 * r, 620 * r); },
      drip: (v, r) => hum(0.28 * v, 0.13, 460 * r, 1200 * r), sonar: (v, r) => { hum(0.22 * v, 1.1, 930 * r, 900 * r); }, flash: (v) => { air(0.4 * v, 0.07, 5200, 2600, 1, 0.002); hum(0.07 * v, 0.7, 2400, 6200); }, whistle: (v, r) => { hum(0.13 * v, 0.7, 700 * r, 2300 * r); }, wind: (v) => air(0.16 * v, 3, 380, 700, 0.7, 1.2)
    };
    return { wake, load, fetchOne, play, say, hush, log, get buf() { return buf; }, set muted(f) { muted = f; }, syn };
  })();

  /* =========================================================
     الخطة: من يصعد، ومتى، وأين
     ========================================================= */
  const INTRO = 2.75, STEP = 3.1, LAND = 1, LINE = 3.15, SOON = 1.35, GAP = 1.05, LEAD = 2.8, AFTER = 3.15;
  const WORD = { 3: ['ثبّتوا أقدامهم على المنصة!', 'برونزية يستاهلونها!', 'حجزوا مكانهم بين الكبار!'], 2: ['بينهم وبين الأول شعرة!', 'فضية وبجدارة!', 'خوّفوا الأول لآخر لحظة!'] };
  function plan(o, beat = 1) {
    const r = seeded(o.seed), l = o.list.map((p, i) => Object.assign({}, p, { i }));
    if (!o.solo && l.some((p) => p.place == null)) l.forEach((p) => { p.place = 1 + l.filter((q) => q.pts > p.pts).length; });
    l.sort((a, b) => (a.place || 99) - (b.place || 99) || a.i - b.i);
    const wins = l.filter((p) => p.place === 1), W = wins.slice(0, 5), rest = o.solo || wins.length > 2 ? [] : l.filter((p) => p.place === 2 || p.place === 3).slice(0, 5 - W.length);
    const pre = [], post = []; [3, 2].forEach((k) => { const g = rest.filter((p) => p.place === k); if (g.length) (l.length > 2 ? pre : post).push({ k, l: g, more: l.filter((p) => p.place === k).length - g.length, word: WORD[k][floor(r() * 3)] }); });
    // العدّ أولًا، وبعده الثالث فالثاني فالأول. وإذا ما فيه من يُكشف قبل الفائز وقف العدّ عليه مباشرة
    const direct = !pre.length, C = { sus: INTRO }; C.c = [0, 1, 2].map((i) => C.sus + (direct ? LINE : SOON) + i * beat); C.t = C.c[2] + beat + 0.1; let t = C.t + GAP; pre.forEach((G) => { G.t = t; t += STEP; });
    const F = { k: 1, l: W, more: wins.length - W.length, sus: direct ? C.sus : t, t: direct ? C.t : t + LEAD, c: C.c };
    post.forEach((G) => { G.t = F.t + AFTER; G.post = true; });
    const mixed = shuffle(l, r), left = mixed.filter((p) => !pre.some((g) => g.k === p.place)); // بترتيب عشوائي حتى لا يدل المكان على المركز
    // الأماكن: الثاني يمين الأول والثالث يساره، والمشاهد يقرأ من اليمين
    const two = rest.filter((p) => p.place === 2), three = rest.filter((p) => p.place === 3), LS = three.slice(), RS = two.slice(); while (RS.length > LS.length + 1) LS.unshift(RS.pop()); while (LS.length > RS.length + 1) RS.push(LS.shift()); const row = [...LS, ...W, ...RS];
    const groups = [...pre, F, ...post], slots = row.map((p, i) => { const g = groups.find((q) => q.l.includes(p)); return { p, i, g, place: p.place || 1, col: i, t: g.t, land: g.t + (g.k === 1 ? 0.42 : LAND) }; });
    const mid = slots.filter((s) => s.place === 1).reduce((a, s) => a + s.col, 0) / W.length; slots.forEach((s) => { s.dx = s.col - mid; });
    const lo = min(...slots.map((s) => s.dx)), hi = max(...slots.map((s) => s.dx)), span = hi - lo + 1;
    return { list: l, wins, W, pre, post, C, F, direct, slots, span, off: (lo + hi) / 2, mixed, left, crowd: l.filter((p) => !row.includes(p) && !wins.includes(p)), END: F.t + (post.length ? AFTER + 2.6 : 5), tie: wins.length > 1, r };
  }

  /* =========================================================
     أدوات الرسم
     ========================================================= */
  function tools(x, k) {
    const P2 = new Map(), W2 = new Map();
    const path = (d) => P2.get(d) || (P2.set(d, new Path2D(d)), P2.get(d));
    const ink = (f, s, lw) => { if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = lw || 3; x.stroke(); } };
    const imgs = new Map();
    const T = {
      blend: (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => round(mix(v, q[i], cl(t))).toString(16).padStart(2, '0')).join(''); },
      fresh() { W2.clear(); },
      // رسمة SVG من اللعبة نفسها (شخصيات اللاعبين مثلًا)
      img(svg, X, Y, w, h) {
        let m = imgs.get(svg); if (!m) { m = { c: null }; imgs.set(svg, m); const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 320; try { c.getContext('2d').drawImage(im, 0, 0, 320, 320); m.c = c; } catch { /* تجاهل */ } }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg ${/xmlns=/.test(svg) ? '' : 'xmlns="http://www.w3.org/2000/svg" '}${/<svg[^>]* width=/.test(svg) ? '' : 'width="320" height="320" '}`)); }
        if (m.c) x.drawImage(m.c, X, Y, w, h);
      },
      // خط يد: يرتجف قليلًا ويُرسم تدريجيًا
      sk(X0, Y0, X1, Y1, p, c, lw, seed = 1) { if (p <= 0) return; const n = 7, j = floor(k.u * 7) % 3, pts = []; for (let i = 0; i <= n; i++) { const q = i / n; if (q > p && i) { pts.push([mix(X0, X1, p), mix(Y0, Y1, p)]); break; } const a = (hash(seed * 7 + i + j * 40) - 0.5) * 3; pts.push([mix(X0, X1, q) + a, mix(Y0, Y1, q) + (hash(seed * 3 + i * 5 + j * 11) - 0.5) * 3]); } T.line(pts, c, lw); },
      x, TAU, cl, mix, inv, out, out5, inn, io, back, spring, hash, ar, tone, fade, sin, cos, abs, min, max, floor, PI, MEDAL, NAME,
      at(X, Y, rot, sx, sy, fn) { x.save(); x.translate(X, Y); if (rot) x.rotate(rot); if (sx !== 1 || sy !== 1) x.scale(sx, sy); fn(); x.restore(); },
      alpha(a, fn) { if (a <= 0.004) return; const o = x.globalAlpha; x.globalAlpha = o * cl(a); fn(); x.globalAlpha = o; },
      rr(X, Y, w, h, r, f, s, lw) { x.beginPath(); x.roundRect(X, Y, w, h, r); ink(f, s, lw); },
      rect(X, Y, w, h, f) { x.fillStyle = f; x.fillRect(X, Y, w, h); },
      circ(X, Y, r, f, s, lw) { x.beginPath(); x.arc(X, Y, max(0, r), 0, TAU); ink(f, s, lw); },
      oval(X, Y, a, b, f, s, lw) { x.beginPath(); x.ellipse(X, Y, max(0, a), max(0, b), 0, 0, TAU); ink(f, s, lw); },
      poly(p, f, s, lw, open) { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); if (!open) x.closePath(); x.lineJoin = 'round'; ink(f, s, lw); },
      line(p, s, lw, dash, off) { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = s; x.lineWidth = lw; if (dash) { x.setLineDash(dash); x.lineDashOffset = off || 0; } x.stroke(); if (dash) x.setLineDash([]); },
      d(str, f, s, lw) { const p = path(str); x.lineCap = x.lineJoin = 'round'; if (f) { x.fillStyle = f; x.fill(p); } if (s) { x.strokeStyle = s; x.lineWidth = lw || 3; x.stroke(p); } },
      lin(X0, Y0, X1, Y1, st) { const g = x.createLinearGradient(X0, Y0, X1, Y1); st.forEach((c, i) => (Array.isArray(c) ? g.addColorStop(c[0], c[1]) : g.addColorStop(i / (st.length - 1), c))); return g; },
      sky(...st) { x.fillStyle = T.lin(0, 0, 0, k.H, st); x.fillRect(-k.W, -k.H, k.W * 3, k.H * 3); },
      glow(X, Y, r, c, a = 0.6) { if (a <= 0 || r <= 0) return; const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, fade(c, a)); g.addColorStop(0.5, fade(c, a * 0.36)); g.addColorStop(1, fade(c, 0)); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); },
      beam(X, Y, ang, len, w0, w1, c, a) { if (a <= 0) return; T.at(X, Y, ang, 1, 1, () => { x.fillStyle = T.lin(0, 0, 0, len, [fade(c, a), fade(c, a * 0.45), fade(c, 0)]); x.beginPath(); x.moveTo(-w0, 0); x.lineTo(w0, 0); x.lineTo(w1, len); x.lineTo(-w1, len); x.fill(); }); },
      rays(X, Y, R, n, c, a, rot) { if (a <= 0) return; x.save(); x.translate(X, Y); x.rotate(rot); x.globalAlpha *= a; x.fillStyle = c; x.beginPath(); for (let i = 0; i < n; i++) { const q = i / n * TAU, w = PI / n * 0.52; x.moveTo(0, 0); x.lineTo(cos(q - w) * R, sin(q - w) * R); x.lineTo(cos(q + w) * R, sin(q + w) * R); } x.fill(); x.restore(); },
      star(X, Y, r, f, s, lw, n = 5, q = 0.46, rot = 0) { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -PI / 2 + rot + i * PI / n, R = i % 2 ? r * q : r; x.lineTo(X + cos(a) * R, Y + sin(a) * R); } x.closePath(); x.lineJoin = 'round'; ink(f, s, lw); },
      ngon(X, Y, r, n, rot, f, s, lw) { x.beginPath(); for (let i = 0; i < n; i++) { const a = rot + i * TAU / n; x.lineTo(X + cos(a) * r, Y + sin(a) * r); } x.closePath(); x.lineJoin = 'round'; ink(f, s, lw); },
      txtW(t, size, w = 700) { const q = t + '|' + size + '|' + w; let v = W2.get(q); if (v == null) { x.font = `${w} ${size}px ${k.FF}`; v = x.measureText(t).width; W2.set(q, v); } return v; },
      // نص بحد خارجي ويصغر حتى يسع العرض
      txt(t, X, Y, size, o = {}) {
        t = String(t); const w = o.w || 700; if (o.max) { const m = T.txtW(t, size, w); if (m > o.max) size *= o.max / m; }
        x.save(); x.translate(X, Y); if (o.r) x.rotate(o.r); if (o.k != null) x.scale(o.k, o.k); if (o.al != null) x.globalAlpha *= cl(o.al); x.font = `${w} ${size}px ${k.FF}`; x.textAlign = o.a || 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.lineJoin = 'round';
        if (o.dy) { x.fillStyle = x.strokeStyle = o.dc || o.s || '#000'; x.lineWidth = o.lw || 0; if (o.lw) x.strokeText(t, 0, size * 0.06 + o.dy); x.fillText(t, 0, size * 0.06 + o.dy); }
        if (o.s) { x.strokeStyle = o.s; x.lineWidth = o.lw || size * 0.16; x.strokeText(t, 0, size * 0.06); } x.fillStyle = o.c || '#fff'; x.fillText(t, 0, size * 0.06); x.restore();
      },
      // وجه: happy مبسوط، cheer طاير من الفرح، wow مصدوم، think يفكر، sad زعلان، wink غمزة
      face(X, Y, r, mood = 'happy', o = {}) {
        const I = o.ink || k.ink, t = k.u + (o.t || 0), lw = max(1.6, r * 0.13), bl = (t * 0.33 + hash(o.t || 3)) % 1 > 0.96 ? 0.12 : 1, ex = r * 0.46; x.lineCap = x.lineJoin = 'round';
        [-1, 1].forEach((s) => { const px = X + s * ex, py = Y - r * 0.1; if (mood === 'cheer' || (mood === 'wink' && s > 0)) { x.beginPath(); x.moveTo(px - r * 0.24, py + r * 0.1); x.quadraticCurveTo(px, py - r * 0.3, px + r * 0.24, py + r * 0.1); x.strokeStyle = I; x.lineWidth = lw * 1.15; x.stroke(); } else { const b = mood === 'wow' ? 1.25 : 1; T.oval(px, py, r * 0.25 * b, r * 0.31 * b * bl, '#fff', I, lw * 0.8); if (bl > 0.5) T.circ(px + (o.lx || 0) * r * 0.1, py + (o.ly || 0.2) * r * 0.1, r * 0.13, I); } if (mood === 'think' || mood === 'sad') { x.beginPath(); x.moveTo(px - r * 0.24, py - r * (mood === 'sad' && s < 0 ? 0.3 : 0.5)); x.lineTo(px + r * 0.24, py - r * (mood === 'sad' && s < 0 ? 0.5 : s < 0 || mood === 'think' ? 0.5 : 0.3)); x.strokeStyle = I; x.lineWidth = lw; x.stroke(); } });
        const my = Y + r * 0.42; x.beginPath(); if (mood === 'cheer') { x.moveTo(X - r * 0.4, my - r * 0.06); x.quadraticCurveTo(X, my + r * 0.02, X + r * 0.4, my - r * 0.06); x.quadraticCurveTo(X + r * 0.3, my + r * 0.5, X, my + r * 0.5); x.quadraticCurveTo(X - r * 0.3, my + r * 0.5, X - r * 0.4, my - r * 0.06); x.fillStyle = I; x.fill(); T.oval(X, my + r * 0.36, r * 0.18, r * 0.1, '#F0665E'); } else if (mood === 'wow') T.oval(X, my + r * 0.12, r * 0.15, r * 0.22, I); else { x.moveTo(X - r * 0.26, my + (mood === 'sad' ? r * 0.2 : 0)); x.quadraticCurveTo(X, my + (mood === 'sad' ? -r * 0.14 : mood === 'think' ? 0 : r * 0.3), X + r * 0.26, my + (mood === 'sad' ? r * 0.2 : 0)); x.strokeStyle = I; x.lineWidth = lw * 1.1; x.stroke(); }
        if (o.cheeks !== false) [-1, 1].forEach((s) => T.oval(X + s * r * 0.78, Y + r * 0.24, r * 0.15, r * 0.09, 'rgba(240,102,94,.5)'));
      },
      // شخصية: جسم من عالم اللعبة (body) مع يدين ورجلين ووجه. (X,Y) موضع القدمين
      toon(o) {
        const { w = 60, h = 60, c = '#E8554E', mood = 'happy', act = 'idle', body, fy = 0.52, fr = 0.27, limb } = o, t = k.u + (o.t || 0), I = k.ink, L = limb || tone(c, -0.38), leg = o.legs === 0 ? 0 : h * 0.17, ph = act === 'cheer' ? abs(sin(t * 6.2)) : act === 'fall' ? 0.6 : 0, bob = act === 'cheer' ? ph * h * 0.12 : sin(t * 2.4) * h * 0.012;
        T.at(o.x, o.y, o.rot || 0, (o.s || 1) * (o.sx || 1), (o.s || 1) * (o.sy || 1), () => {
          if (o.shade !== false && act !== 'fall') T.alpha(0.28 * (1 - ph * 0.4), () => T.oval(0, 1, w * 0.42, h * 0.07, '#000'));
          x.translate(0, -bob); const by = -leg, arm = (s) => { const sh = [s * w * 0.46, by - h * 0.42]; let hd; if (act === 'cheer') hd = [s * (w * 0.7 + sin(t * 12 + s) * 3), by - h * (0.86 + ph * 0.1)]; else if (act === 'fall') hd = [s * w * 0.74, by - h * (0.9 + sin(t * 20 + s) * 0.08)]; else if (act === 'wave' && s > 0) hd = [s * w * (0.7 + sin(t * 9) * 0.09), by - h * 0.9]; else hd = [s * w * 0.62, by - h * 0.14 + sin(t * 2.4) * 1.5]; [[I, 9], [L, 5]].forEach(([q, lw]) => { x.beginPath(); x.moveTo(...sh); x.quadraticCurveTo(s * w * 0.72, (sh[1] + hd[1]) / 2 + 4, ...hd); x.strokeStyle = q; x.lineWidth = lw * w / 60; x.lineCap = 'round'; x.stroke(); }); T.circ(hd[0], hd[1], w * 0.095, tone(L, 0.25), I, 2.2 * w / 60); };
          if (o.arms !== 0) [-1, 1].forEach(arm);
          if (leg) [-1, 1].forEach((s) => { const lx = s * w * 0.2, k2 = act === 'fall' ? sin(t * 18 + s) * 3 : 0; T.line([[lx, by - 3], [lx + k2, bob]], I, 8 * w / 60); T.oval(lx + s * 2 + k2, bob - 1, w * 0.13, h * 0.07, L, I, 2.2 * w / 60); });
          T.at(0, by, act === 'cheer' ? sin(t * 6.2) * 0.05 : 0, 1, 1, () => { body(w, h, c); if (o.face !== 0) T.face(0, -h * fy, w * fr, mood, { t: o.t, lx: o.lx, ly: o.ly }); });
        });
      },
      // قطع تنتثر: كل قطعة محسوبة من عمر الانفجار، فلا شيء يُخزَّن
      burst(t0, X, Y, o = {}) {
        const e = k.u - t0, { n = 26, v = 260, life = 1.5, g = 420, spread = TAU, dir = -PI / 2, size = 7, c = ['#fff'], shape = 'paper', seed = 1, drag = 1.6 } = o; if (e < 0 || e > life * 1.15) return;
        for (let i = 0; i < n; i++) { const a = dir + (hash(i + seed * 31) - 0.5) * spread, s = v * (0.35 + hash(i * 2.3 + seed) * 0.8), L = life * (0.7 + hash(i * 5.1 + seed) * 0.45); if (e > L) continue; const q = (1 - Math.exp(-drag * e)) / drag; T.bit(shape, X + cos(a) * s * q, Y + sin(a) * s * q + g * e * e * 0.5, size * (0.6 + hash(i * 7.7 + seed) * 0.8) * (shape === 'puff' ? 0.6 + e * 1.6 : 1), c[i % c.length], e * (4 + hash(i) * 9) + i, cl((L - e) / (L * 0.35)), i); }
      },
      bit(shape, X, Y, s, c, rot, a, i = 0) {
        if (a <= 0) return; const o = x.globalAlpha; x.globalAlpha = o * a; x.fillStyle = c;
        if (shape === 'puff') T.circ(X, Y, s, c); else if (shape === 'spark') T.line([[X, Y], [X - cos(rot) * s * 1.6, Y - sin(rot) * s * 1.6]], c, max(1.4, s * 0.28)); else if (shape === 'drop') T.circ(X, Y, s * 0.55, c); else if (shape === 'coin') { const w = abs(cos(rot)); T.oval(X, Y, s * max(0.18, w), s, '#F7C94B', '#A8741A', 1.6); }
        else T.at(X, Y, rot, 1, shape === 'paper' ? max(0.15, abs(cos(rot * 1.7))) : 1, () => { if (shape === 'star') T.star(0, 0, s, c); else if (shape === 'hex') T.ngon(0, 0, s, 6, 0, c); else if (shape === 'sq') T.rect(-s / 2, -s / 2, s, s, c); else if (shape === 'letter') T.txt('أبتجدرسصعفقكلمنهوي'[i % 18], 0, 0, s * 2.4, { c }); else if (shape === 'leaf') T.oval(0, 0, s, s * 0.42, c); else T.rect(-s * 0.5, -s * 0.8, s, s * 1.6, c); });
        x.globalAlpha = o;
      },
      // قصاصات تنزل على الشاشة كلها
      rain(t0, o = {}) {
        const e = k.u - t0; if (e < 0) return; const { n = 70, c = ['#F7C94B', '#fff'], shape = 'paper', size = 6.5, v = 0.24, keep = 0.35, seed = 5 } = o, m = n * (k.W > 500 ? 1.5 : 1), show = e < 5 ? 1 : mix(1, keep, inv(5, 9, e));
        for (let i = 0; i < m * show; i++) { const sp = v * (0.6 + hash(i + seed) * 0.9), d = e * sp - hash(i * 3.1 + seed) * 0.9; if (d < 0) continue; const y = d % 1.12, X = hash(i * 1.7 + seed + floor(d / 1.12)) * k.W + sin(e * 1.6 + i) * 16; T.bit(shape, X, y * k.H * 1.06 - 20, size * (0.7 + hash(i * 9.1) * 0.7), c[i % c.length], e * (2 + hash(i) * 4) + i, 1, i); }
      },
      ring(t0, X, Y, r, c, lw = 8, dur = 0.6) { const e = (k.u - t0) / dur; if (e < 0 || e > 1) return; T.alpha(1 - e, () => T.circ(X, Y, r * out(e), null, c, lw * (1 - e) + 0.5)); },
      // جائزة الفائز: لكل لعبة جائزتها
      prize(type, X, Y, s = 1, rot = 0) {
        const G = '#F7C94B', D = '#B97F1D', H = '#FFE9A6', I = k.ink;
        T.at(X, Y, rot, s, s, () => {
          if (type === 'cup') { [-1, 1].forEach((q) => { x.beginPath(); x.ellipse(q * 15, -20, 8, 9, 0, 0, TAU); ink(null, I, 7); ink(null, G, 3.4); }); T.d('M-15 -32H15Q15 -6 4 -3V4H10V9H-10V4H-4V-3Q-15 -6 -15 -32Z', G, I, 3); T.d('M-9 -28Q-9 -14 -4 -9', null, H, 3); T.star(3, -20, 5.5, '#fff'); }
          if (type === 'crown') { T.d('M-20 6L-23 -18L-10 -7L0 -24L10 -7L23 -18L20 6Z', G, I, 3); T.d('M-19 0H19', null, D, 3); [[-23, -19], [0, -25], [23, -19]].forEach(([a, b]) => T.circ(a, b, 3.6, '#E8554E', I, 2)); T.circ(0, -4, 3.4, '#5CC2F5', I, 1.8); }
          if (type === 'star') { T.star(0, -12, 21, G, I, 3); T.star(-1, -13, 10, H); }
          if (type === 'gem') { T.d('M-18 -20H18L26 -8L0 18L-26 -8Z', '#5CC2F5', I, 3); T.d('M-26 -8H26M-9 -20L-9 -8L0 18L9 -8L9 -20', null, '#DFF4FF', 2.4); }
          if (type === 'key') { T.circ(0, -18, 11, G, I, 3); T.circ(0, -18, 4.5, '#fff', I, 2.4); T.d('M-3 -7H3V14H11V19H3V24H-3Z', G, I, 3); }
          if (type === 'medal') { T.d('M-10 -34L0 -14L10 -34H20L6 -8H-6L-20 -34Z', '#E8554E', I, 2.6); T.circ(0, 4, 15, G, I, 3); T.star(0, 4, 8, '#fff'); }
          if (type === 'lens') { T.d('M9 8L20 22', null, I, 11); T.d('M9 8L20 22', null, D, 6); T.circ(0, -5, 16, 'rgba(190,232,255,.75)', I, 8); x.beginPath(); x.arc(0, -5, 16, 0, TAU); ink(null, G, 4); T.d('M-8 -9Q-6 -15 0 -16', null, '#fff', 3); }
          if (type === 'coin') { T.circ(0, -8, 19, G, I, 3); T.circ(0, -8, 13, null, D, 2.4); T.star(0, -8, 8, '#fff'); }
          if (type === 'flag') { T.line([[0, 12], [0, -36]], I, 6); T.line([[0, 12], [0, -36]], '#fff', 2.6); const w = sin(k.u * 5) * 3; T.d(`M0 -36Q12 ${-42 + w} 22 -34T40 -34V-14Q30 ${-20 - w} 20 -14T0 -14Z`, G, I, 2.8); T.star(20, -25, 6, '#fff'); }
          if (type === 'quill') { T.d('M0 20L4 2Q-14 -10 2 -40Q26 -22 12 0L6 4Z', G, I, 2.8); T.d('M4 2Q4 -18 6 -30', null, D, 2.4); }
          if (type === 'button') { T.circ(0, -8, 19, G, I, 3); T.circ(0, -8, 13, null, D, 2.4); [[-4, -12], [4, -12], [-4, -4], [4, -4]].forEach(([a, b]) => T.circ(a, b, 2.4, I)); }
          const g = (k.u * 0.7) % 1; if (g < 0.4) T.star(12, -26, 7 * sin(g / 0.4 * PI), '#fff', null, 0, 4, 0.25);
        });
      },
      // اسم صاحب المكان على وجه المنصة
      tag(s, Y, w, o = {}) {
        const c = o.c || k.ink, m = o.m || MEDAL[s.place]; if (!o.nonum) { T.circ(s.x, Y + 17, 13, m, o.ring || k.ink, 2.6); T.txt(ar(s.p.place || 1), s.x, Y + 17, 18, { c: '#241a10' }); }
        T.txt(s.p.name, s.x, Y + (o.nonum ? 14 : 41), 16.5, { c, max: w - 12, s: o.s, lw: o.lw }); if (s.p.text) T.txt(s.p.text, s.x, Y + (o.nonum ? 32 : 57), 11, { c: o.c2 || c, al: 0.82, max: w - 12 });
      },
      dim(a, c = '#000') { if (a > 0) T.alpha(a, () => T.rect(-k.W, -k.H, k.W * 3, k.H * 3, c)); }
    };
    return T;
  }

  /* =========================================================
     لوحة الاسم: شكلها من مادة اللعبة
     ========================================================= */
  const CAPS = {
    slab: (T, w, h, c, I) => { T.rr(-w / 2 + 6, -h / 2 + 7, w, h, 5, I); T.rr(-w / 2, -h / 2, w, h, 5, c, I, 4); },
    round: (T, w, h, c, I) => { T.rr(-w / 2, -h / 2 + 6, w, h, 18, tone(c, -0.35)); T.rr(-w / 2, -h / 2, w, h, 18, c, '#fff', 4); },
    paper: (T, w, h, c, I) => { T.rr(-w / 2 + 4, -h / 2 + 5, w, h, 3, 'rgba(0,0,0,.22)'); T.rr(-w / 2, -h / 2, w, h, 3, '#FFFDF4'); for (let y = -h / 2 + 12; y < h / 2 - 4; y += 11) T.line([[-w / 2 + 6, y], [w / 2 - 6, y]], 'rgba(47,93,168,.2)', 1); T.line([[w / 2 - 16, -h / 2], [w / 2 - 16, h / 2]], 'rgba(232,85,78,.5)', 1.6); T.line([[-w / 2, h / 2 - 5], [w / 2, h / 2 - 5]], c, 6); },
    plate: (T, w, h, c, I) => { T.rr(-w / 2, -h / 2 + 5, w, h, 9, 'rgba(0,0,0,.4)'); T.rr(-w / 2, -h / 2, w, h, 9, '#F7F7F2', '#20242A', 4); T.rr(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 6, null, '#20242A', 1.6); T.rr(-w / 2 + 9, -h / 2 + 9, 9, h - 18, 3, c); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => T.circ(a * (w / 2 - 11) + (a < 0 ? 16 : 0), b * (h / 2 - 11), 1.8, '#8A9098')); },
    hud: (T, w, h, c) => { T.rr(-w / 2, -h / 2, w, h, 4, 'rgba(3,18,38,.82)'); const q = 14; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => T.line([[a * w / 2, b * (h / 2 - q)], [a * w / 2, b * h / 2], [a * (w / 2 - q), b * h / 2]], c, 3.4)); },
    scroll: (T, w, h, c, I) => { T.rr(-w / 2, -h / 2, w, h, 2, '#F4E3BC', I, 3); T.line([[-w / 2 + 8, -h / 2 + 7], [w / 2 - 8, -h / 2 + 7]], c, 3); T.line([[-w / 2 + 8, h / 2 - 7], [w / 2 - 8, h / 2 - 7]], c, 3); [-1, 1].forEach((s) => { T.rr(s * w / 2 - 7, -h / 2 - 7, 14, h + 14, 7, '#D9BE86', I, 3); T.circ(s * w / 2, -h / 2 - 9, 5, c, I, 2.4); T.circ(s * w / 2, h / 2 + 9, 5, c, I, 2.4); }); },
    hex: (T, w, h, c, I) => { const q = h / 2; const p = (d) => [[-w / 2 - q * 0.6, d], [-w / 2, -q + d], [w / 2, -q + d], [w / 2 + q * 0.6, d], [w / 2, q + d], [-w / 2, q + d]]; T.poly(p(6), 'rgba(0,0,0,.35)'); T.poly(p(0), c, '#fff', 4); },
    tape: (T, w, h, c, I) => { const x = T.x; T.rr(-w / 2, -h / 2 + 4, w, h, 1, 'rgba(0,0,0,.5)'); x.save(); x.beginPath(); x.rect(-w / 2, -h / 2, w, h); x.clip(); T.rect(-w / 2, -h / 2, w, h, '#F2D21B'); for (let i = -w; i < w; i += 20) [[-h / 2, 8], [h / 2 - 8, 8]].forEach(([y, q]) => T.poly([[i, y], [i + 10, y], [i + 4, y + q], [i - 6, y + q]], '#161618')); x.restore(); },
    ticker: (T, w, h, c) => { T.rr(-w / 2, -h / 2, w, h, 6, '#0B1220', c, 3); for (let i = 0; i < 3; i++) T.rect(-w / 2 + 4, -h / 2 + 5 + i * (h - 10) / 3, w - 8, 1, 'rgba(255,255,255,.07)'); },
    cloth: (T, w, h, c) => { T.rr(-w / 2, -h / 2 + 5, w, h, 12, 'rgba(0,0,0,.35)'); T.rr(-w / 2, -h / 2, w, h, 12, c); T.x.setLineDash([8, 6]); T.rr(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 8, null, 'rgba(255,255,255,.75)', 2.4); T.x.setLineDash([]); },
    blot: (T, w, h, c) => { const x = T.x; x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = 1 + sin(a * 7) * 0.035 + sin(a * 3 + 1) * 0.04; x.lineTo(Math.sign(cos(a)) * Math.pow(abs(cos(a)), 0.5) * w * 0.55 * q, Math.sign(sin(a)) * Math.pow(abs(sin(a)), 0.6) * h * 0.6 * q); } x.closePath(); x.fillStyle = c; x.fill(); [[0.62, -0.2, 5], [-0.63, 0.3, 6], [0.58, 0.62, 3.4], [-0.5, -0.75, 3]].forEach(([a, b, r]) => T.circ(a * w, b * h, r, c)); },
    ribbon: (T, w, h, c, I) => { [-1, 1].forEach((s) => T.poly([[s * (w / 2 - 14), -h / 2 + 8], [s * (w / 2 + 24), -h / 2 + 8], [s * (w / 2 + 12), 8], [s * (w / 2 + 24), h / 2 + 8], [s * (w / 2 - 14), h / 2 + 8]], tone(c, -0.35), I, 3)); T.rr(-w / 2, -h / 2, w, h, 4, c, I, 3); T.line([[-w / 2 + 6, -h / 2 + 6], [w / 2 - 6, -h / 2 + 6]], 'rgba(255,255,255,.5)', 1.6); }
  };

  /* =========================================================
     العرض
     ========================================================= */
  const scenes = {}; let cur = null;
  const scene = (id, def) => { scenes[id] = def; };
  const still = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const gameId = () => location.pathname.split('/').filter((s) => s && !/\.html$/.test(s)).pop();

  function play(o) {
    const def = scenes[o.game || gameId()]; if (cur) cur.stop();
    if (!def || !o.list || o.list.length < 2 || o.off) return Promise.resolve('off');
    addAgain(o); if (still() && !o.force) return Promise.resolve('off');
    return new Promise((res) => { // لو تعطّل المشهد لأي سبب تكمل اللعبة إلى نتيجتها ولا تعلق
      try { cur = run(def, Object.assign({ seed: Date.now() }, o), (r) => { cur = null; res(r); }); } catch (e) { cur = null; document.querySelectorAll('.fin').forEach((n) => n.remove()); document.documentElement.classList.remove('fin-on'); console.error(e); res('off'); }
    });
  }

  // زر «أعد التتويج» بجانب أزرار شاشة النتيجة
  function addAgain(o) {
    const b = o.again && document.querySelector(o.again); if (!b || still()) return; const old = b.parentNode.querySelector('.fin-again'); if (old) old.remove();
    const n = document.createElement('button'); n.type = 'button'; n.className = 'btn fin-again ' + (o.cls || 'btn-ghost'); n.dataset.snd = 'go'; n.textContent = 'أعد التتويج'; n.addEventListener('click', () => { if (o.before) o.before(); play(Object.assign({}, o, { seed: Date.now(), onWin: null })); }); b.after(n);
  }

  function run(def, o, end) {
    const P = plan(o, def.beat || 1), F = P.F, C = P.C, direct = P.direct, root = document.createElement('div'); root.className = 'fin'; root.dir = 'rtl'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'منصة التتويج'); if (def.dark) root.style.background = def.dark;
    root.innerHTML = '<canvas aria-hidden="true"></canvas><p class="fin-live" aria-live="assertive"></p><div class="fin-top"><button type="button" class="fin-snd" aria-label="المؤثرات الصوتية"><i></i><i></i><i></i></button><button type="button" class="fin-skip" data-snd="back">تخطّي</button></div><div class="fin-end" hidden><button type="button" class="fin-go" data-snd="go">النتائج كاملة</button><button type="button" class="fin-re" data-snd="tap">أعد التتويج</button></div>';
    const cv = root.querySelector('canvas'), x = cv.getContext('2d', { alpha: false }), liveBox = root.querySelector('.fin-live'), was = document.activeElement;
    document.body.append(root); document.documentElement.classList.add('fin-on');
    const mine = o.me != null && P.W.some((p) => p.id === o.me);
    const k = { P, F, C, direct, ink: def.ink || '#1A1330', FF: getComputedStyle(document.body).fontFamily, u: 0, o, def, W: 400, H: 780 }; k.T = tools(x, k); Object.assign(k, k.T, { u: 0 });
    let dpr = min(2, window.devicePixelRatio || 1), S = 1, alive = true, base = 0, frozen = null, raf = 0, ended = false, slow = 0, fr = 0, lastT = 0; const cues = [];
    function size() {
      const w = root.clientWidth || innerWidth, h = root.clientHeight || innerHeight, q = min(dpr, Math.sqrt(2600000 / (w * h))); S = min(w / 400, h / 460); cv.width = round(w * q); cv.height = round(h * q); k.q = q * S; k.W = w / S; k.H = h / S; k.tall = k.H > k.W; k.cx = k.W / 2; k.hs = cl(k.H / 560, 0.9, 1.36); k.gy = k.H - (k.tall ? max(118, k.H * 0.2) : 86); k.gap = min(k.tall ? 124 : 138, (k.W - 14) / P.span); k.z0 = min(1, k.gap / 104);
      k.ox = P.off * k.gap; const HH = { 1: 172, 2: 122, 3: 83 }; P.slots.forEach((s) => { s.x = k.cx + s.dx * k.gap; s.h = HH[s.place] * k.hs * (def.hk || 1) + (def.ha || 0); s.w = k.gap - 10; s.y = k.gy - s.h; });
      const w1 = P.slots.filter((s) => s.place === 1); k.wx = w1.reduce((a, s) => a + s.x, 0) / w1.length; k.wy = w1[0].y;
    }
    size(); if (def.init) def.init(k); const ro = () => size(); addEventListener('resize', ro);

    // ---------- الكاميرا ----------
    function camera(u) {
      const my = k.H * 0.44, wide = { x: k.cx + k.ox, y: my, z: 1 }; let c;
      const near = (g, z, q) => { const l = P.slots.filter((s) => s.g === g), X = l.reduce((a, s) => a + s.x, 0) / l.length, zz = z * k.z0 / (1 + (l.length - 1) * 0.42); return { x: mix(X, k.cx, 0.12), y: l[0].y - 30 * k.z0, z: zz * (0.96 + q * 0.07) }; };
      if (u < INTRO - 0.02) c = { x: k.cx, y: my, z: mix(1.16, 1.03, out(u / INTRO)) };
      else if (u < C.t || (!direct && u < P.pre[0].t - 0.02)) c = { x: k.cx, y: my, z: mix(1, 1.13, io((u - C.sus) / (C.t - C.sus))) * (1 + 0.07 * out((u - C.t) / 0.5)) };
      else if (u < F.sus - 0.02) { const g = P.pre.find((q) => u >= q.t - 0.02 && u < q.t + STEP - 0.02) || P.pre[P.pre.length - 1]; c = near(g, 1.62, (u - g.t) / STEP); }
      else if (u < F.t) c = { x: wide.x, y: my, z: mix(1, 1.13, io((u - F.sus) / (F.t - F.sus))) };
      else { const n = near(F, 1.6, (u - F.t) / 3), q = io((u - F.t - AFTER + 0.35) / 1.15); c = { x: mix(n.x, wide.x, q), y: mix(n.y, wide.y, q), z: mix(n.z, wide.z, q) }; }
      if (def.cam) c = def.cam(k, c, near) || c;
      let sh = 0; k.hits.forEach(([t, a]) => { const e = u - t; if (e > 0 && e < 0.6) sh += a * Math.exp(-e * 7); }); if (sh) { c.x += sin(u * 91) * sh; c.y += cos(u * 77) * sh; }
      return c;
    }
    k.hits = P.slots.map((s) => [s.land, s.place === 1 ? 13 : 7]).concat(C.c.map((t) => [t, 4])).concat(direct ? [] : [[C.t, 9]]).concat(def.hits ? def.hits(k) : []);
    k.world = (fn) => { const c = k.c = camera(k.u); x.save(); x.translate(k.cx, k.H * 0.44); x.scale(c.z, c.z); x.translate(-c.x, -c.y); fn(); x.restore(); };

    // ---------- دخول الشخصيات ----------
    const ways = shuffle(def.ways || ['drop', 'arc', 'pop', 'roll'], P.r); P.pre.concat(P.post).forEach((g, i) => { g.way = ways[i % ways.length]; }); F.way = def.winWay || 'drop';
    function pose(s) {
      const u = k.u, L = u - s.land, one = s.place === 1, d = s.dx < 0 || (!s.dx && s.i % 2) ? -1 : 1, q = { x: s.x, y: s.y, rot: 0, sx: 1, sy: 1, vis: u > s.t, mood: 'happy', act: 'idle' };
      if (!q.vis) return q;
      if (def.enter) { const r = def.enter(k, s, L, q, d); if (r) return r; }
      if (L < 0) { const p = cl(1 + L / (s.land - s.t)), w = s.g.way; q.act = 'fall'; q.mood = 'wow'; if (w === 'drop') { q.y = s.y - (1 - p * p) * k.H * 0.8; q.rot = (1 - p) * d * 5; } else if (w === 'arc') { q.x = s.x + d * (1 - p) * k.W * 0.6; q.y = s.y * p + (1 - p) * (k.gy) - sin(p * PI) * 170; q.rot = -d * (1 - p) * 12.56; } else if (w === 'pop') { const j = cl((p - 0.3) / 0.7); q.vis = p > 0.3; q.y = s.y + (1 - j) * 90 - sin(j * PI) * 130; q.sx = 1 - (1 - j) * 0.4; q.sy = 1 + (1 - j) * 0.3; } else { q.x = s.x + d * (1 - out(p)) * k.W * 0.7; q.y = s.y - abs(sin(p * PI * 2.5)) * (1 - p) * 80; q.rot = d * (1 - out(p)) * 14; } }
      else { const sq = L < 0.5 ? sin(L / 0.5 * PI * 2) * Math.exp(-L * 6) * 0.42 : 0; q.sy = 1 - sq; q.sx = 1 + sq * 0.7; const joy = u > F.t + 0.4; q.act = one ? 'cheer' : L < 1.6 ? 'wave' : joy && u > F.t + 1 ? 'cheer' : 'idle'; q.mood = one ? 'cheer' : L < 0.9 ? 'wink' : joy ? 'cheer' : u >= F.sus && u < F.t ? 'think' : 'happy'; if (one) { const J = L % 5.2; if (J > 3.9 && J < 4.8) { const j = (J - 3.9) / 0.9; q.y -= sin(j * PI) * 46; q.rot = io(j) * TAU; } } }
      return q;
    }
    k.size = () => 62 * k.z0;
    function hero(s) {
      const q = pose(s); if (!q.vis) return; const r = k.size() / 60 * (s.place === 1 ? 1.12 : 1); s.q = q;
      def.who(k, { p: s.p, s: r * (q.s || 1), x: q.x - sin(q.rot) * 32 * r, y: q.y + (cos(q.rot) - 1) * 32 * r, rot: q.rot, sx: q.sx, sy: q.sy, mood: q.mood, act: q.act, t: s.i * 1.7, slot: s });
      if (s.place === 1 && def.prize !== 0) { const e = k.u - s.land - 0.85; if (e > 0) award(e, s, q, r); }
    }
    function award(e, s, q, r) { const p = out(e / 0.5), up = (def.up || 96) * r; k.prize(def.prize || 'cup', q.x, mix(s.y - up - 260, q.y - up - abs(sin((k.u + s.i * 1.7) * 6.2)) * 7, p), 0.95 * r, (1 - p) * 5 + sin(k.u * 2) * 0.12); k.burst(s.land + 1.3, s.x, s.y - up, { n: 16, c: ['#F7C94B', '#fff'], shape: 'star', v: 170, g: 60, life: 0.9, size: 6, seed: 9 }); }

    // ---------- النصوص ----------
    const names = (g) => (g.l.length + (g.more || 0) > 3 ? `${ar(g.l.length + (g.more || 0))} ${o.team ? 'فرق' : 'لاعبين'}` : g.l.map((p) => p.name).join(' و'));
    function caption(t0, t1, label, name, sub, word, c, big, left) {
      const e = k.u - t0, z = t1 - k.u; if (e < 0 || z < 0) return; // على الشاشة العريضة اللوحة بجانب صاحبها حتى لا تغطي اسمه
      const cp = def.cap || {}, H = k.H, y = k.tall ? H * 0.785 : big ? H * 0.27 : H * 0.4, cx = k.tall ? k.cx : k.W * (left ? 0.2 : 0.8), a = back(e / 0.34) * (z < 0.2 ? z / 0.2 : 1), size = k.tall ? (big ? 40 : 34) : big ? 52 : 44, mw = k.tall ? k.W - 74 : k.W * 0.29, nw = min(mw, k.txtW(name, size)) + 44, fn = CAPS[cp.shape || 'slab'], nc = cp.name ? cp.name(c) : '#1b140c', bg = cp.bg ? cp.bg(c) : c, tilt = cp.tilt == null ? -0.035 : cp.tilt;
      k.at(cx, y, tilt, a, a, () => {
        fn(k.T, nw, size * 1.62, bg, k.ink); k.txt(name, cp.dx || 0, 0, size, { c: nc, max: mw, s: cp.stroke, lw: cp.stroke ? 6 : 0 });
        const lw = k.txtW(label, 15) + 26, ly = -size * 0.81 - 17 - (cp.lift || 0); k.rr(-lw / 2, ly - 13, lw, 26, cp.lr == null ? 4 : cp.lr, cp.lbg || k.ink, cp.lbd, 2); k.txt(label, 0, ly, 15, { c: cp.lc || c });
        const b = back((e - 0.16) / 0.3), sy = size * 0.81 + 17 + (cp.lift || 0); if (sub && e > 0.16) { const w = k.txtW(sub, 15) + 24; k.at(0, sy, 0, b, b, () => { k.rr(-w / 2, -13, w, 26, cp.lr == null ? 4 : cp.lr, '#FFF8E8', k.ink, 2.4); k.txt(sub, 0, 0, 15, { c: '#241a10' }); }); }
        if (word && e > 0.34) k.txt(word, 0, sy + (sub ? 27 : 4), 14, { c: '#fff', s: 'rgba(0,0,0,.55)', lw: 4, al: out((e - 0.34) / 0.25) });
      });
    }
    function intro() {
      const u = k.u; if (u > INTRO + 0.1) return; const t = def.title || {}, y = k.H * (k.tall ? 0.42 : 0.44), o1 = u > INTRO - 0.35 ? 1 - inn((u - INTRO + 0.35) / 0.35) : 1, sz = k.tall ? 74 : 78, col = t.c || '#fff', st = t.s || k.ink, slam = (q) => { const e = cl(q / 0.32); return mix(2.5, 1, out5(e)); };
      k.alpha(o1, () => {
        const a = (q) => inv(0, 0.1, q); if (u > 0.22) k.txt(def.ask || 'لحظة الحقيقة', k.cx, y - sz * 1.22, 24, { c: t.a || '#fff', s: st, lw: 6, al: a(u - 0.22), k: back((u - 0.22) / 0.35), max: k.W - 40 });
        if (k.tall) { if (u > 0.5) k.txt('منصة', k.cx, y - sz * 0.36, sz, { c: col, s: st, lw: 13, dy: 6, al: a(u - 0.5), k: slam(u - 0.5), r: -0.04 }); if (u > 0.95) k.txt('التتويج', k.cx, y + sz * 0.72, sz * 1.18, { c: t.b || '#F7C94B', s: st, lw: 14, dy: 7, al: a(u - 0.95), k: slam(u - 0.95) * (1 + 0.02 * sin(u * 7)), r: -0.04 }); } else if (u > 0.5) { const w = k.txtW('منصة', sz), w2 = k.txtW('التتويج', sz), X = k.cx + (w2 + 18) / 2; k.txt('منصة', X, y, sz, { c: col, s: st, lw: 13, dy: 6, al: a(u - 0.5), k: slam(u - 0.5), r: -0.03 }); if (u > 0.95) k.txt('التتويج', k.cx - (w + 18) / 2, y, sz, { c: t.b || '#F7C94B', s: st, lw: 13, dy: 6, al: a(u - 0.95), k: slam(u - 0.95), r: -0.03 }); }
        k.ring(0.95, k.cx, y + (k.tall ? sz * 0.6 : 0), 260, t.b || '#F7C94B', 14, 0.7);
      });
    }
    // العدّ: من تصميم اللعبة، وإلا رقم كبير ينبض
    k.count = () => { for (let i = 0; i < 3; i++) { const e = k.u - C.c[i], d = (C.c[1] - C.c[0]); if (e >= 0 && e < d) return { n: 3 - i, e, k: e / d, i }; } return null; };
    k.digit = (X, Y, size, opt = {}) => { const c = k.count(); if (!c) return; k.txt(ar(c.n), X, Y, size, Object.assign({ c: '#F7C94B', s: k.ink, lw: size * 0.13, dy: size * 0.05, k: mix(2.1, 1, out5(c.e / 0.24)) * (1 - inn((c.k - 0.78) / 0.22) * 0.5), al: 1 - inn((c.k - 0.8) / 0.2) }, opt)); };
    // من بقي في المنافسة: الكل وقت العدّ، ومن لم يُعلن بعدُ قبل الفائز
    const few = P.left.length <= P.wins.length; k.con = () => (direct || few || k.u < C.t + GAP ? P.mixed : P.left);
    // الأسماء تدور حتى يقف العدّ، ولا تقف على أحد قبل لحظته
    k.reel = (t0, t1, l) => { const e = k.u - t0, d = t1 - t0; if (e < 0.3) return l[0]; let n = 0, t = 0.3; while (t < e && n < 200) { t += 0.09 + inn(t / d) * 0.32; n++; } return l[n % l.length]; };
    function who() { // سطر الترقّب مع الأسماء: وقت العدّ «مين بيطلع المنصة؟»، وقبل الفائز «والفااائز…»
      const u = k.u, cnt = u < C.t, t0 = cnt ? C.sus : F.sus, t1 = cnt ? C.t : F.t; if (u < t0 + 0.1 || u > t1 || def.reel === 0) return; const e = u - t0 - 0.1, box = cnt || !few, y = k.H * (k.tall ? def.whoY || 0.875 : 0.925), w = min(300, k.W - 60), a = back(e / 0.35) * (t1 - u < 0.12 ? (t1 - u) / 0.12 : 1), R = def.reelC || {}, ask = cnt && !direct ? 'مين بيطلع المنصة؟' : P.tie ? 'والأبطال…' : 'والفااائز…';
      k.at(k.cx, y, 0, a, a, () => { k.txt(ask, 0, box ? -45 : -8, box ? 30 : 46 + sin(u * 8) * 1.6, { c: R.t || '#F7C94B', s: k.ink, lw: box ? 8 : 11, max: k.W - 40 }); if (!box) return; k.rr(-w / 2, -24, w, 50, R.r == null ? 6 : R.r, R.bg || '#FFF8E8', R.bd || k.ink, 4); x.save(); x.beginPath(); x.rect(-w / 2, -22, w, 46); x.clip(); const f = (u * 9) % 1; k.txt(k.reel(t0, t1, k.con()).name, 0, mix(-6, 3, out(f * 2)), 27, { c: R.c || '#241a10', max: w - 24 }); x.restore(); });
    }
    // نهاية العدّ: ومضة وكلمة من عالم اللعبة، ثم يبدأ الإعلان بالثالث
    function zero() {
      const e = k.z, t = def.title || {}; if (direct || e < 0 || e > GAP + 0.1) return; const fl = 1 - inv(0, 0.42, e); if (fl > 0) k.alpha(fl * 0.8 * (def.flash == null ? 1 : def.flash), () => k.rect(0, 0, k.W, k.H, '#fff')); k.ring(C.t, k.cx, k.H * 0.36, 300, t.b || '#F7C94B', 16, 0.7);
      if (def.go && e > 0.04) k.txt(def.go, k.cx, k.H * (def.goY || (k.tall ? 0.36 : 0.38)), k.tall ? 58 : 74, { c: t.b || '#F7C94B', s: t.s || k.ink, lw: 14, dy: 6, r: -0.05, k: mix(2.4, 1, out5((e - 0.04) / 0.28)) * (1 + 0.04 * e), al: inv(0.04, 0.12, e), max: k.W - 36 });
    }
    // قبل الفائز: ضوء على مكانه الفارغ وعلامة استفهام تنبض مع القلب
    function lead() {
      const e = k.u - F.sus - 0.15; if (direct || e < 0 || k.w >= 0 || def.lead === 0) return; const a = back(e / 0.4), c = (def.title && def.title.b) || '#F7C94B', y = k.gy - (def.leadY || 112) * k.hs, p = pow4(sin(k.u * 5.2)); P.slots.forEach((s) => { if (s.place !== 1) return; k.beam(s.x, k.gy - k.H * 0.86, 0, k.H * 0.92, 14, k.gap * 0.62, c, 0.42 * a); k.alpha(0.5 * a, () => k.oval(s.x, k.gy + 5, k.gap * 0.56, 13, c)); k.txt('؟', s.x, y, 104, { c, s: k.ink, lw: 14, dy: 6, k: a * (1 + p * 0.13), r: sin(k.u * 2.6) * 0.07 }); });
    }
    function head() { // بعد ما تبتعد الكاميرا: اسم البطل فوق المنصة
      const e = k.u - F.t - AFTER - 0.75; if (e < 0) return; const side = !k.tall && P.span * k.gap < k.W * 0.62, a = back(e / 0.45), Y = side ? k.H * 0.36 : k.tall ? max(84, k.H * 0.135) + (def.headY || 0) : 52, cp = def.cap || {}, n = names(F), sz = k.tall ? 36 : side ? 42 : 24, mw = k.tall ? k.W - 80 : side ? k.W * 0.15 : k.W * 0.4;
      k.at(side ? k.W * 0.86 : k.cx, Y, side ? -0.03 : 0, a, a, () => { const w = min(mw, k.txtW(n, sz)) + 40; CAPS[cp.shape || 'slab'](k.T, w, sz * 1.5, cp.bg ? cp.bg(P.W[0].color) : '#F7C94B', k.ink); k.txt(n, cp.dx || 0, 0, sz, { c: cp.name ? cp.name(P.W[0].color) : '#1b140c', max: mw, s: cp.stroke, lw: cp.stroke ? 6 : 0 }); k.txt(mine ? 'أنت البطل!' : P.tie ? 'تعادل على القمة!' : o.team ? 'الأبطال!' : 'البطل!', 0, -sz * 0.75 - 15 - (cp.lift || 0), side ? 21 : 17, { c: (def.title && def.title.b) || '#F7C94B', s: k.ink, lw: 6 }); });
      if (side) { const b = back((e - 0.25) / 0.45) * min(1, k.W / 800); k.txt('ألف', k.W * 0.135, k.H * 0.29, 46, { c: '#fff', s: k.ink, lw: 10, k: b, r: -0.05 }); k.txt('مبروك!', k.W * 0.135, k.H * 0.42, 58, { c: (def.title && def.title.b) || '#F7C94B', s: k.ink, lw: 11, k: b * (1 + sin(k.u * 5) * 0.025), r: -0.05 }); }
    }

    // ---------- انتقالات بين اللقطات ----------
    const WIPES = {
      bars: (q, c) => { const n = 5, w = k.W / n; for (let i = 0; i < n; i++) { if (q < 0.5) { const h = out(cl(q * 2.6 - (n - 1 - i) * 0.18)) * k.H; k.rect(i * w - 1, k.H - h, w + 2, h, c); } else { const h = (1 - io(cl((q - 0.5) * 2.6 - (n - 1 - i) * 0.18))) * k.H; k.rect(i * w - 1, 0, w + 2, h, c); } } },
      iris: (q, c) => { const R = Math.hypot(k.W, k.H) / 2, r = q < 0.5 ? (1 - io(q * 2)) * R : io((q - 0.5) * 2) * R; x.beginPath(); x.rect(0, 0, k.W, k.H); x.arc(k.cx, k.H * 0.44, max(0, r), 0, TAU, true); x.fillStyle = c; x.fill(); k.circ(k.cx, k.H * 0.44, r, null, '#fff', 5); },
      tiles: (q, c) => { const s = k.W > 500 ? 62 : 50; for (let a = 0; a * s < k.W; a++) for (let b = 0; b * s < k.H; b++) { const d = (a + b) * s / (k.W + k.H) * 0.45, p = q < 0.5 ? out(cl(q * 2 / 0.55 - d * 1.8)) : 1 - io(cl((q - 0.5) * 2 / 0.55 - d * 1.8)); if (p > 0.01) k.rect((a + 0.5) * s - s * p / 2 - 0.5, (b + 0.5) * s - s * p / 2 - 0.5, s * p + 1, s * p + 1, (a + b) % 2 ? c : tone(c, 0.14)); } },
      hex: (q, c) => { const s = 34, h = s * 1.5; for (let b = -1; b * h < k.H + s; b++) for (let a = -1; a * s * 1.732 < k.W + s; a++) { const X = a * s * 1.732 + (b & 1 ? s * 0.866 : 0), Y = b * h, d = Math.hypot(X - k.cx, Y - k.H * 0.44) / (k.W + k.H), p = q < 0.5 ? out(cl(q * 3 - d * 1.2)) : 1 - io(cl((q - 0.5) * 3 - d * 1.2)); if (p > 0.01) k.ngon(X, Y, s * p * 1.04, 6, PI / 2, (a + b) % 2 ? c : tone(c, 0.12)); } },
      slash: (q, c) => { const w = k.W + k.H * 0.6; [[c, 0], ['#fff', 0.09], [tone(c, -0.25), 0.13]].forEach(([f, d]) => { const p = cl(q * 1.13 - d), l = p < 0.5 ? 0 : io((p - 0.5) * 2) * w, r = io(p * 2) * w; k.poly([[k.W - l, 0], [k.W - r, 0], [k.W - r + k.H * 0.6 - k.H * 0.6, k.H], [k.W - l + 0, k.H]].map(([a, b]) => [a + (b ? k.H * 0.3 : 0), b]), f); }); },
      ink: (q, c) => { const p = q < 0.5 ? io(q * 2) : 1 - io((q - 0.5) * 2); if (p <= 0) return; const R = Math.hypot(k.W, k.H) * 0.62 * p; x.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, r = R * (1 + sin(a * 5 + 1) * 0.06 + sin(a * 9) * 0.035); x.lineTo(k.cx + cos(a) * r, k.H * 0.44 + sin(a) * r); } x.fillStyle = c; x.fill(); for (let i = 0; i < 14; i++) { const a = hash(i) * TAU, r = R * (1.06 + hash(i + 4) * 0.2); k.circ(k.cx + cos(a) * r, k.H * 0.44 + sin(a) * r, 4 + hash(i * 3) * 12, c); } },
      curtain: (q, c) => { const p = q < 0.5 ? out(q * 2) : 1 - io((q - 0.5) * 2), w = k.W / 2 * p * 1.02; [0, 1].forEach((s) => { const n = 6; for (let i = 0; i < n; i++) { const a = i * w / n; k.rect(s ? k.W - a - w / n - 0.5 : a - 0.5, 0, w / n + 1, k.H, i % 2 ? c : tone(c, -0.18)); } }); },
      blink: (q, c) => { const p = q < 0.5 ? out(q * 2) : 1 - io((q - 0.5) * 2); k.rect(0, 0, k.W, k.H / 2 * p + 1, c); k.rect(0, k.H - k.H / 2 * p - 1, k.W, k.H / 2 * p + 2, c); }
    };
    const cuts = P.pre.map((g) => [g.t, def.wc ? def.wc(g.k) : MEDAL[g.k]]).concat([[C.sus, def.wd || '#0c0a18']], direct ? [] : [[F.sus, def.wd || '#0c0a18']]);
    const wipe = () => cuts.forEach(([t, c]) => { const q = inv(t - 0.3, t + 0.34, k.u); if (q > 0 && q < 1) WIPES[def.wipe || 'bars'](q, c); });

    // ---------- رسم اللحظة ----------
    function draw() {
      const u = k.u; x.setTransform(k.q, 0, 0, k.q, 0, 0); x.globalAlpha = 1; k.w = u - F.t; k.z = u - C.t; k.lit = cl(k.w / 0.3); k.dark = u < C.t ? inv(C.sus, C.sus + 0.3, u) : direct || u >= F.t ? 0 : u < F.sus ? 1 - inv(0.1, 0.5, k.z) : inv(F.sus, F.sus + 0.3, u);
      if (def.sky) def.sky(k);
      k.world(() => {
        if (def.back) def.back(k);
        P.slots.slice().sort((a, b) => a.place === 1 ? 1 : b.place === 1 ? -1 : 0).forEach((s) => { s.r = back((u - s.t + (s.place === 1 ? 0.02 : 0.05)) / (s.place === 1 ? 0.35 : 0.5), 1.2); s.on = u >= s.t - 0.05; s.L = u - s.land; if (s.on && def.pod) def.pod(k, s); });
        if (def.mid) def.mid(k); lead(); P.slots.forEach(hero);
        P.slots.forEach((s) => { k.ring(s.land, s.x, s.y, 95, '#fff', 9, 0.5); if (def.hit !== 0) k.burst(s.land, s.x, s.y, Object.assign({ n: s.place === 1 ? 44 : 20, c: s.place === 1 ? [s.p.color, '#F7C94B', '#fff', tone(s.p.color, 0.35)] : ['#fff', MEDAL[s.place], s.p.color], v: s.place === 1 ? 400 : 260, life: 1.3, seed: s.i + 3 }, def.hit)); });
        // من لم يصعد: يشجّعون تحت
        const m = P.crowd.slice(0, 8), g0 = u - F.t - AFTER - 0.2; if (g0 > 0) m.forEach((p, i) => { const e = out((g0 - i * 0.09) / 0.7), d = i % 2 ? 1 : -1, X = k.cx + k.ox + (i - (m.length - 1) / 2) * min(58, (k.W - 40) / m.length); if (e > 0) def.who(k, { p, s: 0.62 * k.z0, x: X + d * (1 - e) * k.W * 0.6, y: k.gy + (k.tall ? 46 : 26), rot: 0, sx: 1, sy: 1, mood: 'cheer', act: e < 1 ? 'fall' : 'cheer', t: i * 0.9, small: true }); });
        if (def.front) def.front(k);
      });
      if (def.over) def.over(k); if (def.rain !== 0) k.rain(F.t + 0.35, Object.assign({ c: [P.W[0].color, '#F7C94B', '#fff', tone(P.W[0].color, 0.4), P.W[1] ? P.W[1].color : '#5CC2F5'] }, def.rain));
      intro(); P.pre.forEach((g) => { const e = u - g.t - 0.12; if (e > 0 && e < 0.85 && !def.nonum) k.txt(ar(g.k), k.cx, k.H * 0.4, 230, { c: MEDAL[g.k], s: k.ink, lw: 20, dy: 9, k: mix(1.9, 1, out5(e / 0.24)) * (1 + inn((e - 0.6) / 0.25) * 0.6), al: 1 - inn((e - 0.6) / 0.25), r: -0.06 }); caption(g.t + LAND + 0.12, g.t + STEP - 0.22, NAME[g.k], names(g), g.l[0].text, g.word, MEDAL[g.k], false, P.slots.find((s) => s.g === g).dx < 0); });
      who(); zero(); caption(F.t + 0.5, F.t + AFTER - 0.1, mine ? 'أنت البطل!' : P.tie ? 'تعادل على القمة!' : 'الفااائز!', names(F), F.l[0].text, '', '#F7C94B', true); head(); wipe();
      const fl = 1 - inv(0, 0.5, u - F.t); if (u >= F.t && fl > 0) k.alpha(fl * (def.flash == null ? 1 : def.flash), () => k.rect(0, 0, k.W, k.H, '#fff')); const o0 = 1 - out(u / 0.35); if (o0 > 0) k.alpha(o0, () => k.rect(0, 0, k.W, k.H, def.dark || '#0c0a18'));
    }

    // ---------- الصوت على اللحظات ----------
    const cue = (t, n, v, r, p) => cues.push({ t, f: typeof n === 'function' ? n : () => A.play(n, v, r, p) }), say = (t, n) => cues.push({ t, f: () => A.say(n) }), V = def.voice || ['n3', 'n2', 'n1'], S0 = Object.assign({ land: 'thud', wipe: 'whoosh', tick: 'tick' }, def.snd);
    const tell = (t, s) => cues.push({ t, f: () => { liveBox.textContent = s; } });
    cue(0.05, 'whoosh', 1); say(0.42, 'podium'); cue(0.5, 'knock', 0.7); cue(0.95, 'knock', 1, 0.85); tell(0.3, 'منصة التتويج');
    P.pre.forEach((g) => { cue(g.t - 0.3, S0.wipe, 1); cue(g.t + 0.1, 'knock', 0.55, 1.3); say(g.t + 0.06, g.k === 3 ? 'third' : 'second'); for (let i = 0; i < 5; i++) cue(g.t + 0.36 + i * 0.12, S0.tick, 0.4 + i * 0.08, 1 + i * 0.07); cue(g.t + LAND, S0.land, 1, 1.05); cue(g.t + LAND, 'win', 0.26, 1.15); tell(g.t + LAND, `${NAME[g.k]}: ${names(g)}`); });
    const hold = (a, b, r0) => { cue(a - 0.3, S0.wipe, 1, 0.8); let t = a + 0.4, d = 0.62; while (t < b - 0.15) { cue(t, 'heart', 0.75, 1 + (t - a) * 0.045); t += d; d = max(0.3, d * 0.94); } cue(r0, 'riser', 0.8, 2.7 / (b - r0)); }, line = P.tie ? 'firsts' : 'first';
    hold(C.sus, C.t, C.c[0] - 0.05); if (direct) say(C.sus + 0.1, line); else { cue(C.t, 'boom', 0.8, 1.25); cue(C.t + 0.04, 'win', 0.3, 1.1); cue(C.t + 0.1, 'fire', 0.3); hold(F.sus, F.t, F.sus + 0.35); say(F.sus - 0.15, line); }
    C.c.forEach((t, i) => { say(t, V[i]); cue(t, 'knock', 0.8, 1 + i * 0.12); tell(t, def.words ? def.words[i] : ar(3 - i)); }); cue(F.t, 'boom', 1); cue(F.t, S0.land, 0.8, 0.8); cue(F.t + 0.05, 'win', 1); cue(F.t, () => { if (navigator.vibrate) try { navigator.vibrate([80, 40, 160]); } catch { /* تجاهل */ } }); say(F.t + 1.15, P.tie || o.team ? 'bravos' : 'bravo'); [0.9, 1.9, 3].forEach((d, i) => cue(F.t + d, 'fire', 0.32, 0.95 + i * 0.1, i - 1)); cue(F.t + 1.25, 'cup', 0.8, 0.8); tell(F.t + 0.2, `${P.tie ? 'تعادل، والفائزون' : 'الفائز'}: ${names(F)}`);
    P.post.forEach((g) => { say(g.t + 0.1, g.k === 3 ? 'third' : 'second'); cue(g.t + LAND, S0.land, 0.8); tell(g.t + LAND, `${NAME[g.k]}: ${names(g)}`); }); if (def.cues) def.cues(k, cue, say);

    // ---------- التشغيل ----------
    const now = () => (frozen === null ? (base ? (performance.now() - base) / 1000 : 0) : frozen);
    let told = false; const won = () => { if (!told) { told = true; if (o.onWin) o.onWin(); } }; cue(F.t, won);
    const finish = () => { if (ended) return; ended = true; root.classList.add('done'); root.querySelector('.fin-end').hidden = false; root.querySelector('.fin-skip').hidden = true; root.querySelector('.fin-go').focus({ preventScroll: true }); };
    function frame(t) {
      if (!alive) return; raf = requestAnimationFrame(frame); fr++; const u = now(); if (ended && u > P.END + 14 && fr % 2) return;
      // جهاز بطيء: نخفف الدقة بدل ما تتقطع الحركة
      const dt = t - lastT; lastT = t; if (frozen === null && u > 0.4 && dt < 200) { slow = slow * 0.94 + dt * 0.06; if (slow > 27 && dpr > 0.75) { dpr *= 0.8; slow = 16; size(); } }
      k.u = u; try { draw(); } catch (e) { stop('skip'); throw e; }
    }
    const beat = () => { if (!alive || !base) return; const u = now(); for (let i = 0; i < cues.length; i++) if (u >= cues[i].t) { const c = cues.splice(i--, 1)[0]; if (u - c.t < 0.7) c.f(); } if (u >= P.END) finish(); }; const iv = setInterval(beat, 25);
    function stop(r) { if (!alive) return; alive = false; won(); cancelAnimationFrame(raf); clearInterval(iv); removeEventListener('resize', ro); removeEventListener('keydown', keys, true); A.hush(); root.classList.add('bye'); document.documentElement.classList.remove('fin-on'); setTimeout(() => root.remove(), 260); if (was && was.focus && was.isConnected) try { was.focus({ preventScroll: true }); } catch { /* تجاهل */ } end(r); }
    const keys = (e) => { e.stopPropagation(); /* مفاتيح اللعبة تحت الستارة لا تعمل */ if (e.key === 'Escape') { e.preventDefault(); stop(ended ? 'done' : 'skip'); } else if (e.key === 'Tab') { const f = [...root.querySelectorAll('button')].filter((b) => b.offsetParent), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } }; addEventListener('keydown', keys, true);
    const isMuted = () => (o.mute ? o.mute() : !!(window.AtharSound && !window.AtharSound.on)), sb = root.querySelector('.fin-snd'), ps = () => sb.setAttribute('aria-pressed', String(!isMuted())); A.muted = isMuted; ps(); sb.addEventListener('click', () => { const m = document.getElementById('soundBtn'); if (m) m.click(); else if (window.AtharSound) window.AtharSound.toggle(); if (isMuted()) A.hush(); ps(); });
    root.querySelector('.fin-skip').addEventListener('click', () => stop('skip')); root.querySelector('.fin-go').addEventListener('click', () => stop('done')); root.querySelector('.fin-re').addEventListener('click', () => { alive = false; cancelAnimationFrame(raf); clearInterval(iv); removeEventListener('resize', ro); removeEventListener('keydown', keys, true); A.hush(); root.remove(); cur = run(def, Object.assign({}, o, { seed: Date.now(), onWin: null }), end); });
    root.querySelector('.fin-skip').focus({ preventScroll: true }); raf = requestAnimationFrame(frame);
    // ننتظر الأصوات والخط لحظة حتى لا تفوت البداية
    A.wake(); const list = base0(def); Promise.race([Promise.all([A.load(list), document.fonts ? document.fonts.ready : null]), new Promise((r) => setTimeout(r, 1200))]).then(() => { if (alive) { k.fresh(); base = performance.now(); } });
    return { P, k, root, cues, get u() { return now(); }, stop: () => stop(ended ? 'done' : 'skip'), freeze(t) { frozen = t; base = base || 1; k.u = t; draw(); return cv; }, get END() { return P.END; } };
  }
  const base0 = (def) => ['win', 'heart', 'fire', 'thud', 'cup', 'v:podium', 'v:third', 'v:second', 'v:first', 'v:firsts', 'v:bravo', 'v:bravos', ...(def.voice || ['n3', 'n2', 'n1']).map((n) => 'v:' + n), ...Object.values(def.snd || {}).filter((n) => !A.syn[n]), ...(def.use || '').split(' ').filter(Boolean)].filter((n, i, l) => l.indexOf(n) === i);
  // نجلب الأصوات بهدوء بعد أول لمسة، قبل النهاية بوقت طويل
  addEventListener('pointerdown', () => setTimeout(() => { const d = scenes[gameId()]; if (d) base0(d).forEach(A.fetchOne); }, 6000), { once: true, capture: true });

  return { scene, play, plan, stop: () => { if (cur) cur.stop(); }, get cur() { return cur; }, get playing() { return !!cur; }, scenes, A, tone, fade };
})();
