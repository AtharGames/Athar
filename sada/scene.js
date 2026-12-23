/* =========================================================
   صدى | المشهد والحركة: الوادي، وشخصيات الفريقين، وموجة الصوت، وسقوط الحجر
   القاعدة: النتيجة تُحسب وتُحفظ فورًا، والحركة عرض فقط. TL.finish() تُكمل أي حركة جارية في لحظتها.
   ========================================================= */
window.SadaScene = (() => {
  'use strict';
  const D = window.SADA_SCENE, NS = 'http://www.w3.org/2000/svg';
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let uid = 0;
  // طبقة جبل: المحيط ثم الضوء والظل والطبقات، وألوانها من الثيم
  function mount(k, cls, { haze = '', tex = 0 } = {}) {
    const S = D[k], id = 'mt' + (uid++);
    return `<g class="mt ${cls}"><clipPath id="${id}"><path d="${S.d}"/></clipPath><g clip-path="url(#${id})"><path class="b" d="${S.d}"/><path class="l" d="${S.lit}"/><path class="d" d="${S.dark}"/><path class="d" d="${S.lines}"/>${tex ? `<path d="${S.d}" fill="url(#rockTex)" class="tx"/>` : ''}${haze ? `<path d="${S.d}" fill="url(#${haze})"/>` : ''}<path class="r" d="${S.rim}"/></g></g>`;
  }
  const stops = (a) => a.map(([o, c, p]) => `<stop offset="${o}" style="stop-color:var(${c})"${p != null ? ` stop-opacity="${p}"` : ''}/>`).join('');
  const DEFS = `<pattern id="rockTex" width="512" height="512" patternUnits="userSpaceOnUse"><image href="img/rock.webp" width="512" height="512"/></pattern>`;
  function backdrop(el) {
    el.innerHTML = `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice"><defs>${DEFS}
      <linearGradient id="gSky" x1="0" x2="0" y1="0" y2="1">${stops([[0, '--s1'], [.3, '--s2'], [.52, '--s3'], [.68, '--s4'], [.8, '--s5']])}</linearGradient>
      <radialGradient id="gSun">${stops([[0, '--glow', .95], [.35, '--glow', .38], [1, '--glow', 0]])}</radialGradient>
      <linearGradient id="gH1" x1="0" x2="0" y1="0" y2="1">${stops([[.3, '--haze', 0], [1, '--haze', .72]])}</linearGradient>
      <linearGradient id="gH2" x1="0" x2="0" y1="0" y2="1">${stops([[.35, '--haze2', 0], [1, '--haze2', .6]])}</linearGradient>
      <linearGradient id="gWL">${stops([[0, '--wall', .78], [1, '--wall', 0]])}</linearGradient><linearGradient id="gWR" x1="1" x2="0">${stops([[0, '--wall', .78], [1, '--wall', 0]])}</linearGradient></defs>
      <rect width="1600" height="1000" fill="url(#gSky)"/>
      <circle class="sun-glow" cx="800" cy="610" r="430" fill="url(#gSun)"/><circle class="sun" cx="800" cy="596" r="84"/>
      ${mount('far', 'far', { haze: 'gH1' })}
      <g class="birds"><path d="M0 0q9-9 16 0q7-9 16 0M44 22q7-7 12 0q6-7 12 0M20 34q6-6 11 0q5-6 11 0"/></g>
      ${mount('mid', 'mid', { haze: 'gH2' })}
      <g class="wL">${mount('nearL', 'near', { haze: 'gWL', tex: 1 })}</g><g class="wR">${mount('nearR', 'near', { haze: 'gWR', tex: 1 })}</g>
      ${mount('floor', 'floor')}</svg>`;
  }
  const massif = () => `<svg class="massif" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">${mount('echo', 'echo', { tex: 1 })}</svg>`;
  const ledge = () => `<svg class="ledge-svg" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">${mount('ledge', 'ledge')}</svg>`;

  // ---------- أشخاص من الخلف ينظرون إلى الجبل: بلا وجوه، ولون الفريق على الرأس ----------
  const ARMS = {
    idle: '<path d="M13 51C7 62 6 77 8 89M47 51C53 62 54 77 52 89"/>',
    call: '<path d="M14 53C3 53 1 43 7 37C11 32 16 30 21 29M46 53C57 53 59 43 53 37C49 32 44 30 39 29"/>',
    up: '<path d="M14 52C6 40 3 24 6 8M46 52C54 40 57 24 54 8"/>'
  };
  const HEAD = [
    '<path class="hc" d="M30 3C20 3 15 11 15 21C15 31 12 39 6 48C15 54 45 54 54 48C48 39 45 31 45 21C45 11 40 3 30 3Z"/><path class="hs" d="M30 9C31 24 30 38 27 51M39 13C41 28 43 38 48 48"/><path class="ag" d="M16.500 13.500Q30 18.500 43.500 13.500M16 17.500Q30 22.500 44 17.500"/>',
    '<circle class="sk" cx="30" cy="20" r="12.500"/><path class="sk" d="M25 30H35V44H25Z"/><path class="hc" d="M17 19C16 8 22 4 30 4C38 4 44 8 43 19C36 15 24 15 17 19Z"/>',
    '<circle class="sk" cx="30" cy="21" r="12.500"/><path class="sk" d="M25 31H35V46H25Z"/><path class="hr" d="M17 23C15 9 22 4.500 30 4.500C38 4.500 45 9 43 23C42 30 36 32 30 32C24 32 18 30 17 23Z"/><path class="hc" d="M9 49C18 41 42 41 51 49L47 58C37 51 23 51 13 58Z"/>'
  ];
  const fig = (k = 0, pose = 'idle', cls = '') => `<svg class="fig ${cls}" viewBox="-4 -2 68 134" aria-hidden="true"><ellipse class="sh" cx="30" cy="127" rx="27" ry="4.500"/><path class="th" d="M11 47C20 43 40 43 49 47C53 64 54 94 55 122C44 127 16 127 5 122C6 94 7 64 11 47Z"/><path class="ts" d="M34 45C46 45 49 47 49 47C53 64 54 94 55 122C50 125 44 126 38 126.300C41 100 40 70 34 45Z"/>${HEAD[k % 3]}<g class="ar">${ARMS[pose]}</g></svg>`;

  // ---------- الخط الزمني: مشاهد مجدولة تُكمل بلمسة ----------
  let cv = null, cx = null, W = 0, H = 0, cur = null;
  function fit() { if (!cv) return; const r = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); }
  function layer(el) { cv = el; cx = el.getContext('2d'); fit(); addEventListener('resize', fit); }
  function timeline() {
    const items = [], draws = []; let t0 = 0, raf = 0, safe = 0, live = false, end = 0, api;
    const run = (it) => { if (!it.done) { it.done = true; it.fn(); } };
    const stop = () => { live = false; cancelAnimationFrame(raf); clearTimeout(safe); if (cx) cx.clearRect(0, 0, W, H); if (cur === api) cur = null; };
    const tick = (now) => {
      if (!live) return; const t = now - t0; cx.clearRect(0, 0, W, H);
      for (const d of draws) { const p = (t - d.ms) / d.dur; if (p >= 0 && p <= 1) d.fn(p, cx, t - d.ms); }
      for (const it of items) if (!it.done && it.ms <= t) run(it);
      if (t >= end) { stop(); return; } raf = requestAnimationFrame(tick);
    };
    return (api = {
      at(ms, fn) { items.push({ ms, fn, done: false }); end = Math.max(end, ms); return api; },
      draw(ms, dur, fn) { draws.push({ ms, dur, fn }); end = Math.max(end, ms + dur); return api; },
      play() {
        if (cur) cur.finish(); items.sort((a, b) => a.ms - b.ms);
        if (reduced() || document.hidden || !cx) { items.forEach(run); return api; }
        cur = api; live = true; t0 = performance.now(); raf = requestAnimationFrame(tick); safe = setTimeout(() => api.finish(), end + 600); return api;
      },
      finish() { if (!live) return; stop(); items.forEach(run); },
      get live() { return live; }
    });
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && cur) cur.finish(); });

  // ---------- الموجة ----------
  const outE = (p) => 1 - Math.pow(1 - p, 2.2), css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  function arc(c, x, y, r, th, half, w, col, a) {
    if (r < 4 || a <= 0.01) return; c.lineCap = 'round'; c.strokeStyle = col;
    c.globalAlpha = a * .22; c.lineWidth = w * 3.4; c.beginPath(); c.arc(x, y, r, th - half, th + half); c.stroke();
    c.globalAlpha = a; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, th - half * .94, th + half * .94); c.stroke();
    c.globalAlpha = a * .85; c.lineWidth = w * .34; c.strokeStyle = '#fff'; c.beginPath(); c.arc(x, y, r, th - half * .7, th + half * .7); c.stroke(); c.globalAlpha = 1;
  }
  // from → to: أقواس بلون الفريق تكبر حتى تصل الجبل
  function wave(tl, ms, dur, A, B, col, { n = 5, die = false, half = .42 } = {}) {
    const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy), th = Math.atan2(dy, dx), gap = Math.max(20, Math.min(38, L * .075)), u = Math.max(4, Math.min(8, innerWidth / 190));
    tl.draw(ms, dur + 260, (p, c, t) => {
      for (let i = 0; i < n; i++) {
        const q = (t - i * 46) / dur; if (q <= 0) continue; const r = outE(Math.min(q, 1)) * L - i * gap * .4; const past = Math.max(0, (t - dur) / 260);
        arc(c, A.x, A.y, r, th, half * (1 - .25 * Math.min(q, 1)), u * (1 - i * .13), col, (1 - i / (n + 1)) * (1 - past) * (die ? 1 - Math.min(1, q) * .35 : 1));
      }
    });
  }
  // الصدى: دوائر ذهبية تخرج من مكان الضربة إلى اللوح
  function echo(tl, ms, dur, A, B, col) {
    const L = Math.hypot(B.x - A.x, B.y - A.y) + 30, th = Math.atan2(B.y - A.y, B.x - A.x);
    tl.draw(ms, dur + 420, (p, c, t) => {
      for (let i = 0; i < 4; i++) { const q = (t - i * 62) / dur; if (q <= 0) continue; const r = Math.min(q, 1.7) * L; arc(c, A.x, A.y, r, th, .95, 7 - i * 1.3, col, (1 - i / 5) * Math.max(0, 1 - Math.max(0, q - .7) / 1)); }
    });
  }
  // تلاشٍ: أقواس مكسّرة تذوب عند الجبل
  function vanish(tl, ms, B, th, col) {
    tl.draw(ms, 420, (p, c) => { for (let i = 0; i < 9; i++) { const a = th + Math.PI + (i - 4) * .2, r = 26 + p * (70 + (i * 37) % 40); c.globalAlpha = (1 - p) * .7; c.strokeStyle = col; c.lineWidth = 5 * (1 - p) + 1; c.lineCap = 'round'; c.beginPath(); c.arc(B.x, B.y, r, a - .06, a + .06); c.stroke(); } c.globalAlpha = 1; });
  }
  function dust(tl, ms, B, { n = 16, w = 60, col, up = 1, g = 120, dur = 620 } = {}) {
    const P = Array.from({ length: n }, () => ({ x: (Math.random() - .5) * w, vx: (Math.random() - .5) * 150, vy: -Math.random() * 120 * up, r: 2 + Math.random() * 5 })), k = col || css('--echo-l');
    tl.draw(ms, dur, (p, c) => { const s = p * dur / 1000; c.fillStyle = k; for (const d of P) { c.globalAlpha = (1 - p) * .75; c.beginPath(); c.arc(B.x + d.x + d.vx * s, B.y + d.vy * s + g * s * s, d.r * (1 + p * .8), 0, 7); c.fill(); } c.globalAlpha = 1; });
  }
  // حجر: مضلّع بوجهين يتدحرج على كتف الجبل ثم يقفز إلى مكانه
  const ROCK = [[-1, -.2], [-.62, -.82], [.12, -1], [.8, -.62], [1, .12], [.62, .84], [-.2, 1], [-.84, .58]];
  function rockAt(c, x, y, r, rot) {
    c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = css('--st1'); c.beginPath(); ROCK.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a * r, b * r)); c.closePath(); c.fill();
    c.fillStyle = css('--st2'); c.beginPath(); [[-1, -.2], [-.62, -.82], [.12, -1], [.1, -.1]].forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a * r, b * r)); c.closePath(); c.fill();
    c.strokeStyle = css('--st3'); c.lineWidth = Math.max(1.5, r * .12); c.beginPath(); ROCK.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a * r, b * r)); c.closePath(); c.stroke(); c.restore();
  }
  function fall(tl, ms, dur, A, B, r) {
    const side = B.x > A.x ? 1 : -1, K = { x: A.x + (B.x - A.x) * .34, y: A.y + (B.y - A.y) * .3 };
    tl.draw(ms, dur, (p, c) => {
      let x, y; const roll = .34;
      if (p < roll) { const q = p / roll, e = q * q; x = A.x + (K.x - A.x) * e; y = A.y + (K.y - A.y) * e - Math.abs(Math.sin(q * Math.PI * 2.5)) * r * .5 * (1 - q * .4); }
      else { const q = (p - roll) / (1 - roll); if (q < .82) { const k = q / .82; x = K.x + (B.x - K.x) * k; y = K.y + (B.y - K.y) * k * k - Math.sin(k * Math.PI) * 34; } else { const k = (q - .82) / .18; x = B.x; y = B.y - Math.sin(k * Math.PI) * 12; } }
      rockAt(c, x, y, r, side * p * 11);
    });
  }
  // احتفال الفائز: دوائر صدى متتابعة من مكان الفريق، وشرر ذهبي يصعد
  function party(from, col) {
    if (reduced() || !cx) return; const tl = timeline(), cols = [col, css('--gold'), '#fff'], S = Array.from({ length: 90 }, () => ({ x: Math.random() * W, d: Math.random() * 3600, s: 70 + Math.random() * 130, r: 2 + Math.random() * 4, k: Math.random() * 6 }));
    for (let i = 0; i < 9; i++) tl.draw(i * 480, 1700, (p, c) => { const r = outE(p) * Math.max(W, H) * .8; c.globalAlpha = (1 - p) * .75; c.strokeStyle = cols[i % 2]; c.lineWidth = 9 * (1 - p) + 1; c.beginPath(); c.arc(from.x, from.y, r, 0, 7); c.stroke(); c.globalAlpha = 1; });
    tl.draw(0, 5600, (p, c, t) => { for (const s of S) { const q = (t - s.d) / 1900; if (q < 0 || q > 1) continue; c.globalAlpha = Math.sin(q * Math.PI) * .95; c.fillStyle = cols[s.k | 0 ? (s.k | 0) % 3 : 1]; c.beginPath(); c.arc(s.x + Math.sin(q * 5 + s.k) * 22, H - q * s.s * H / 170, s.r, 0, 7); c.fill(); } c.globalAlpha = 1; });
    tl.play();
  }
  return { backdrop, mount, massif, ledge, fig, layer, timeline, wave, echo, vanish, dust, fall, party, reduced, css, get cur() { return cur; }, defs: DEFS };
})();
