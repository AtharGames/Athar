/* =========================================================
   كشتة القروم | رسم المخيم على لوحة: البر وقت المغرب، والخيام والجلسة والنار، والحوش بحلاله
   المخيم نفسه يظهر صغيرًا تحت اسم الفريق، وكبيرًا في تقييم أبو صالح وشاشة الفوز.
   مساحة الرسم ٤٦٠×٢٤٠، ولكل نوع أماكن يأخذها بالترتيب حتى ما تركب الأغراض فوق بعض.
   ========================================================= */
window.KashtaCamp = (() => {
  'use strict';
  const K = window.KashtaArt, D = window.KashtaData, W = 460, H = 240, { sin, cos, min, max, PI } = Math, cl = (v) => max(0, min(1, v));
  const out = (k) => 1 - Math.pow(1 - cl(k), 3), back = (k, s = 1.7) => { k = cl(k) - 1; return 1 + (s + 1) * k * k * k + s * k * k; };
  // أماكن كل نوع: [س، ص (الأرض)، الحجم]
  const KIND = { byt: 'home', khaima: 'home', quick: 'home', rwaq: 'home', sadu: 'flat', zoliya: 'flat', sufra: 'flat', jalsa: 'sofa', madda: 'seat', marka: 'seat', mkhad: 'seat', chairs: 'seat', table: 'seat', farwa: 'seat', battan: 'seat', samr: 'fire', rimth: 'fire', mangal: 'fire', saj: 'fire', grill: 'fire', lamps: 'wire', fanous: 'light', etrik: 'light', kashaf: 'light', head: 'light', gen: 'light', batt: 'light', shabak: 'fence', alaf: 'feed', hod: 'water' };
  const SLOT = {
    home: [[112, 152, 1.42], [226, 150, 1.02], [24, 154, 0.8], [290, 148, 0.72]], sofa: [[112, 188, 0.96]], flat: [[112, 200, 0.98], [206, 210, 0.78], [52, 226, 0.7]],
    seat: [[80, 188, 0.6], [146, 188, 0.6], [186, 190, 0.6], [40, 196, 0.6], [222, 184, 0.5], [16, 214, 0.5], [112, 180, 0.5], [60, 204, 0.5]],
    fire: [[246, 218, 0.66], [292, 210, 0.58], [204, 228, 0.6], [330, 226, 0.5], [268, 236, 0.5]], wire: [[196, 166, 1.25]], light: [[264, 184, 0.58], [22, 190, 0.56], [300, 184, 0.54], [58, 176, 0.48], [212, 176, 0.45], [324, 190, 0.45]],
    small: [[150, 230, 0.6], [104, 234, 0.58], [62, 230, 0.56], [22, 236, 0.54], [186, 238, 0.52], [128, 214, 0.46], [84, 214, 0.46], [40, 214, 0.44]],
    fence: [[392, 178, 1.12]], feed: [[436, 236, 0.5]], water: [[300, 238, 0.5]]
  };
  const BIG = [[398, 204, 1], [350, 212, 0.94], [440, 210, 0.92], [330, 200, 0.86]], LOW = [[362, 226, 1], [414, 222, 1], [324, 214, 0.96], [390, 238, 1], [448, 214, 0.9], [346, 239, 0.96]];
  const EARLY = ['home', 'fence', 'wire', 'flat', 'sofa'];
  // خطة الأماكن: بترتيب الشراء، فالقديم ما يتحرك من مكانه
  function plan(items) {
    const n = {}, l = []; items.forEach((id, i) => {
      const x = D.BY[id], big = x.k === 's' && (x.br === 'camel' || x.br === 'zain'), kind = x.k === 's' ? (big ? 'BIG' : 'LOW') : KIND[id] || 'small', S = kind === 'BIG' ? BIG : kind === 'LOW' ? LOW : SLOT[kind], j = n[kind] = (n[kind] || 0) + 1, s = S[(j - 1) % S.length];
      l.push({ id, i, kind, x: s[0], y: s[1], k: x.k === 's' ? s[2] * K.SIZE[id] * 0.5 : s[2], stock: x.k === 's' });
    });
    return l.sort((a, b) => (EARLY.includes(b.kind) - EARLY.includes(a.kind)) || (EARLY.includes(a.kind) ? EARLY.indexOf(a.kind) - EARLY.indexOf(b.kind) : a.y - b.y) || a.i - b.i);
  }
  const load = (items, Z) => Promise.all(items.map((i) => K.itemImg(i, Z).p));
  // السماء والكثبان. m = ٠ مغرب، ١ ليل
  const mixc = (a, b, k) => { const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
  function sky(x, w, h, hz, m = 0, t = 0, sun = true) {
    const g = x.createLinearGradient(0, 0, 0, hz); [['#43275E', '#0C1233'], ['#8E3C66', '#1A2350'], ['#E06A3E', '#33366B'], ['#F8BE66', '#5C4A78']].forEach(([a, b], i) => g.addColorStop(i / 3, mixc(a, b, m))); x.fillStyle = g; x.fillRect(0, 0, w, h);
    if (m > 0.05) for (let i = 0; i < 60; i++) { const a = (i * 0.618034) % 1, b = (i * 0.4142 + 0.13) % 1; x.globalAlpha = m * (0.4 + 0.5 * Math.abs(sin(t * 0.9 + i))); x.fillStyle = '#FFF6DC'; x.fillRect(a * w, b * hz * 0.8, i % 7 ? 1.4 : 2.4, i % 7 ? 1.4 : 2.4); } x.globalAlpha = 1;
    if (sun && m < 0.9) { x.globalAlpha = 1 - m; const X = w * 0.72, Y = hz - 4, r = h * 0.1, q = x.createRadialGradient(X, Y, 0, X, Y, r * 4); q.addColorStop(0, 'rgba(255,226,150,.85)'); q.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = q; x.fillRect(X - r * 4, Y - r * 4, r * 8, r * 4 + 6); x.fillStyle = '#FFE9A8'; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.globalAlpha = 1; }
  }
  function dunes(x, w, h, hz, m = 0) {
    const f = (c, y, a, p) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 24; i++) x.lineTo(i / 24 * w, y + sin(i / 24 * PI * 2 * a + p) * h * 0.022); x.lineTo(w, h); x.fill(); };
    f(mixc('#A85A3C', '#2B2A50', m), hz - h * 0.018, 1.1, 0.4); f(mixc('#CC8447', '#4A3A52', m), hz + h * 0.04, 1.5, 2.2); const g = x.createLinearGradient(0, hz + h * 0.08, 0, h); g.addColorStop(0, mixc('#DDA15A', '#6A4E52', m)); g.addColorStop(1, mixc('#EDC27E', '#8A6650', m)); f(g, hz + h * 0.1, 0.8, 4);
    x.strokeStyle = mixc('#B9783C', '#4E3A48', m); x.globalAlpha = 0.35; x.lineWidth = max(1, h * 0.005); x.lineCap = 'round'; for (let i = 0; i < 16; i++) { const X = ((i * 0.618) % 1) * w, Y = hz + h * (0.16 + ((i * 0.37) % 1) * 0.42); x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + w * 0.03, Y - h * 0.012, X + w * 0.06, Y); x.stroke(); } x.globalAlpha = 1;
  }
  const glow = (x, X, Y, r, c, a) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, c.replace('A', a)); g.addColorStop(1, c.replace('A', 0)); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); };
  const LIGHTS = { fanous: 34, etrik: 46, kashaf: 40, lamps: 60, mangal: 44, saj: 40, grill: 36 };
  /* draw: o.items، o.z درجات الزين، o.t الوقت، o.enter = { id, k } الغرض الداخل (k من ٠ إلى ١)، o.night، o.bare بلا سماء */
  function draw(x, w, h, o) {
    const s = min(w / W, h / H), t = o.t || 0, night = o.night || 0, y0 = (h - H * s) * 0.7; x.save(); if (!o.bare) { const hz = y0 + 92 * s; sky(x, w, h, hz, night, t); dunes(x, w, h, hz, night); }
    x.translate((w - W * s) / 2, y0); x.scale(s, s); const L = plan(o.items);
    if (!L.length && !o.quiet) { x.fillStyle = 'rgba(58,31,23,.28)'; x.beginPath(); x.ellipse(W / 2, 196, 92, 15, 0, 0, 7); x.fill(); }
    // نار شابّة إذا عندهم حطب
    L.forEach((q) => {
      const e = o.enter && o.enter.id === q.id ? o.enter.k : 1, m = K.itemImg(q.id, o.z); if (e <= 0) return; let X = q.x, Y = q.y, k = q.k, r = 0, sq = 1;
      if (e < 1) { if (q.stock) { X = q.x + (1 - out(e)) * 190; Y = q.y - Math.abs(sin(e * PI * 5)) * 4 * (1 - e); } else { const p = min(1, e / 0.42); Y = q.y - (1 - p * p) * 190; r = (1 - p) * 0.35; if (e > 0.42) { const u = (e - 0.42) / 0.58; sq = 1 - sin(u * PI * 2) * Math.exp(-u * 5) * 0.32; } } }
      x.save(); x.translate(X, Y); if (r) x.rotate(r); x.scale(2 - sq, sq); const bob = q.stock && !o.still ? sin(t * 1.6 + q.i * 2.1) * 0.6 : 0;
      if (q.stock) K.put(x, m, -104 * k, -160 * k + bob, k); else K.put(x, m, -60 * k, -106 * k, k); x.restore();
      if (e < 1 && e > 0.4 && !q.stock) dust(x, q.x, q.y, (e - 0.42) / 0.58, 60 * k); if (e < 1 && q.stock) for (let i = 0; i < 3; i++) dust(x, X + 60 * k + i * 12, q.y, cl(((e * 6 + i * 0.33) % 1)), 12);
      if (e >= 0.5 && LIGHTS[q.id]) { x.globalCompositeOperation = 'screen'; glow(x, q.x, q.y - 60 * k, LIGHTS[q.id] * (1 + 0.05 * sin(t * 9 + q.i)), 'rgba(255,190,90,A)', 0.42 + night * 0.2); x.globalCompositeOperation = 'source-over'; }
      if (e >= 1 && (q.id === 'samr' || q.id === 'rimth') && !L.some((z) => z.fired)) { q.fired = true; fire(x, q.x + (q.id === 'samr' ? -34 : 34), q.y + 6, 0.62, t); }
    });
    x.restore(); return { s, y0, x0: (w - W * s) / 2 };
  }
  function dust(x, X, Y, e, r) { if (e <= 0 || e >= 1) return; for (let i = 0; i < 9; i++) { const a = PI + i / 8 * PI, d = r * (0.4 + out(e) * 0.9); x.globalAlpha = (1 - e) * 0.55; x.fillStyle = '#F6E0B4'; x.beginPath(); x.arc(X + cos(a) * d, Y + sin(a) * d * 0.28 - e * 5, r * 0.16 * (0.5 + e), 0, 7); x.fill(); } x.globalAlpha = 1; }
  function fire(x, X, Y, k, t) {
    x.save(); x.translate(X, Y); x.scale(k, k); x.globalCompositeOperation = 'screen'; glow(x, 0, -14, 74 + sin(t * 11) * 4, 'rgba(255,150,50,A)', 0.55); x.globalCompositeOperation = 'source-over'; x.lineCap = 'round';
    [[-17, 1, 15, -7], [17, 1, -15, -7], [-12, 4, 18, 2]].forEach(([a, b, c, d]) => { x.strokeStyle = '#3A1F17'; x.lineWidth = 9; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); x.strokeStyle = '#7A3E22'; x.lineWidth = 5; x.stroke(); });
    [['#E8541E', 1], ['#FFB52E', 0.66], ['#FFF0B0', 0.34]].forEach(([c, z], i) => { const f = sin(t * (9 + i * 2) + i), g = sin(t * 13 + i * 2); x.fillStyle = c; x.beginPath(); x.moveTo(-14 * z, -4); x.quadraticCurveTo((-20 + f * 3) * z, -22 * z, (-4 + g * 4) * z, (-44 - f * 5) * z - 2); x.quadraticCurveTo((2 + f * 2) * z, -26 * z, (8 + g * 2) * z, (-32 + f * 4) * z); x.quadraticCurveTo((20 + g * 3) * z, -16 * z, 13 * z, -4); x.quadraticCurveTo(0, 3, -14 * z, -4); x.fill(); });
    x.restore();
  }
  return { W, H, plan, load, draw, sky, dunes, fire, dust, glow, mixc };
})();
