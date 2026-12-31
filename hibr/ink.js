/* =========================================================
   حِبْر | الحبر والريشة والختم (حركة ورسم)
   HibrInk.write(box, نص, {color, ms, quill, play})  يكتب النص بمسار الريشة نفسه لا بمسحة عليه:
       نرسم الكلمة، ننحّفها إلى خط القلم (Zhang–Suen)، نقطعها ضربات من اليمين لليسار، والنقط بعد حرفها،
       ثم تنكشف الكلمة ضربة ضربة والريشة تتبع الخط
   HibrInk.bloom(صندوق, {x, y, color, ms, keep})  حبر ينتشر من نقطة بحواف يتشرّبها الورق، ثم ينشف من مكانه (keep يبقيه)
   HibrInk.splash(x, y, لون, عدد)   HibrInk.fly(من, إلى, لون, عدد, عند_الوصول)   HibrInk.confetti(ألوان)
   HibrInk.seal(حرف, لون)  رسمة الختم            HibrInk.icon(معرّف الفئة)
   كل حركة ترجع { done, skip }، والحركة تتوقف مع prefers-reduced-motion.
   ========================================================= */
window.HibrInk = (() => {
  'use strict';
  const FONT = '"Aref Ruqaa Hibr"';
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- من الكلمة إلى خط الريشة ----------
  const SZ = 96, cache = new Map();
  function thin(a, W, H) {
    const del = [];
    for (let go = true; go;) {
      go = false;
      for (let s = 0; s < 2; s++) {
        del.length = 0;
        for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
          const i = y * W + x; if (!a[i]) continue;
          const p2 = a[i - W], p3 = a[i - W + 1], p4 = a[i + 1], p5 = a[i + W + 1], p6 = a[i + W], p7 = a[i + W - 1], p8 = a[i - 1], p9 = a[i - W - 1];
          const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9; if (B < 2 || B > 6) continue;
          const A = (!p2 && p3) + (!p3 && p4) + (!p4 && p5) + (!p5 && p6) + (!p6 && p7) + (!p7 && p8) + (!p8 && p9) + (!p9 && p2); if (A !== 1) continue;
          if (s ? (p2 * p4 * p8 || p2 * p6 * p8) : (p2 * p4 * p6 || p4 * p6 * p8)) continue;
          del.push(i);
        }
        if (del.length) { go = true; del.forEach((i) => { a[i] = 0; }); }
      }
    }
  }
  function strokesOf(text) {
    if (cache.has(text)) return cache.get(text);
    const cv = document.createElement('canvas'), c = cv.getContext('2d', { willReadFrequently: true });
    c.font = `700 ${SZ}px ${FONT}`; c.direction = 'rtl';
    const m = c.measureText(text), pad = 16, L = Math.ceil(m.actualBoundingBoxLeft || 0), Rr = Math.ceil(m.actualBoundingBoxRight || m.width);
    const up = Math.ceil(m.actualBoundingBoxAscent != null ? m.actualBoundingBoxAscent : SZ), dn = Math.ceil(m.actualBoundingBoxDescent != null ? m.actualBoundingBoxDescent : SZ * 0.4);
    const W = Math.max(8, L + Rr + pad * 2), H = up + dn + pad * 2;
    cv.width = W; cv.height = H;
    c.font = `700 ${SZ}px ${FONT}`; c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'alphabetic';
    const ox = pad + L, oy = pad + up;       // نقطة بداية السطر
    c.textAlign = 'start'; c.fillText(text, ox, oy);
    const px = c.getImageData(0, 0, W, H).data, a = new Uint8Array(W * H);
    let area = 0; for (let i = 0; i < a.length; i++) if (px[i * 4 + 3] > 110) { a[i] = 1; area++; }
    const full = a.slice(); thin(a, W, H);
    // عرض ضربة القناع: يغطي أثخن موضع في الحرف
    let half = 4;
    for (let i = 0; i < a.length; i++) if (a[i]) { let r = 1; for (; r < 24; r++) { if (!full[i - r] || !full[i + r] || !full[i - r * W] || !full[i + r * W]) break; } if (r > half) half = r; }
    const N8 = [-W, W, -1, 1, -W - 1, -W + 1, W - 1, W + 1];
    const nb = (i) => { const o = []; N8.forEach((d, k) => { if (!a[i + d]) return; if (k > 3) { const v = d < 0 ? -W : W, h = d - v; if (a[i + v] || a[i + h]) return; } o.push(i + d); }); return o; };
    const seen = new Uint8Array(W * H), parts = [];
    for (let s = 0; s < a.length; s++) {
      if (!a[s] || seen[s]) continue;
      const st = [s], comp = []; seen[s] = 1;
      while (st.length) { const q = st.pop(); comp.push(q); nb(q).forEach((r) => { if (!seen[r]) { seen[r] = 1; st.push(r); } }); }
      let x0 = 1e9, x1 = -1; comp.forEach((i) => { const x = i % W; if (x < x0) x0 = x; if (x > x1) x1 = x; });
      parts.push({ comp, x0, x1, big: comp.length > SZ * 0.28 });
    }
    // كل جزء: نمشي من طرفه الأيمن، وعند التفرّع نكمل أقرب اتجاه، والفروع بعده
    const lean = text.replace(/[\u064B-\u0652]/g, '').length === 1 ? 1.2 : 0.25;   // الحرف المفرد يبدأ من أعلاه
    const walk = (comp) => {
      const left = new Set(comp), out = [];
      const ends = comp.filter((i) => nb(i).length === 1), pickStart = (l) => l.reduce((b, i) => ((i % W) - (i / W | 0) * lean > (b % W) - (b / W | 0) * lean ? i : b), l[0]);
      let cur = pickStart(ends.length ? ends : comp);
      while (left.size) {
        const path = []; let dx = -1, dy = 0;
        while (cur != null) {
          path.push(cur); left.delete(cur);
          const x = cur % W, y = cur / W | 0; let best = null, bs = -9;
          nb(cur).forEach((n) => { if (!left.has(n)) return; const ax = n % W - x, ay = (n / W | 0) - y, sc = (ax * dx + ay * dy) / Math.hypot(ax, ay); if (sc > bs) { bs = sc; best = n; } });
          if (best != null) { const k = path[Math.max(0, path.length - 6)]; dx = best % W - k % W; dy = (best / W | 0) - (k / W | 0); const h = Math.hypot(dx, dy) || 1; dx /= h; dy /= h; }
          cur = best;
        }
        out.push(path);
        if (left.size) { // الفرع الأقرب للضربات المرسومة، ثم الأيمن
          const l = [...left], drawn = new Set(comp.filter((i) => !left.has(i))), near = l.filter((i) => N8.some((d) => drawn.has(i + d)));
          cur = pickStart(near.length ? near : l);
        }
      }
      return out.filter((p) => p.length > 5 || out.length === 1);
    };
    const bodies = parts.filter((p) => p.big).sort((p, q) => q.x1 - p.x1), marks = parts.filter((p) => !p.big), list = [];
    bodies.forEach((b) => { b.paths = walk(b.comp); });
    marks.forEach((k) => { const cx = (k.x0 + k.x1) / 2; let t = bodies[0]; bodies.forEach((b) => { const d = (z) => (cx < z.x0 ? z.x0 - cx : cx > z.x1 ? cx - z.x1 : 0); if (t && d(b) < d(t)) t = b; }); (t ? (t.after = t.after || []) : list).push(t ? k : k.comp); });
    bodies.forEach((b) => { list.push(...b.paths); (b.after || []).sort((p, q) => q.x1 - p.x1).forEach((k) => list.push(k.comp.length > 6 ? walk(k.comp)[0] : k.comp)); });
    if (!list.length) parts.forEach((p) => list.push(...walk(p.comp)));
    const strokes = list.map((p) => {
      const pts = []; for (let i = 0; i < p.length; i += (i + 3 < p.length || i === p.length - 1 ? 3 : p.length - 1 - i)) { const w = p.slice(Math.max(0, i - 2), i + 3); pts.push([w.reduce((s, q) => s + q % W, 0) / w.length, w.reduce((s, q) => s + (q / W | 0), 0) / w.length]); if (i === p.length - 1) break; }
      if (pts.length === 1) pts.push([pts[0][0] - 0.6, pts[0][1] + 0.6]);
      let len = 0; const acc = [0]; for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); acc.push(len); }
      return { pts, len: Math.max(len, 5), acc };
    });
    const r = { W, H, ox, oy, strokes, width: half * 2 + 7, total: strokes.reduce((s, k) => s + k.len + 10, 0) };
    if (!document.fonts || document.fonts.check(`700 ${SZ}px ${FONT}`, 'حبر')) cache.set(text, r); return r;
  }
  const at = (s, d) => { const { pts, acc } = s; let i = 1; while (i < acc.length - 1 && acc[i] < d) i++; const seg = acc[i] - acc[i - 1] || 1, u = Math.max(0, Math.min(1, (d - acc[i - 1]) / seg)); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]; };

  // ريشة: سنّها عند (0,0)
  const QUILL = `<g class="hq"><path d="M0 0L7-19 12-14Z" fill="#E8D9B4" stroke="#2A1B10" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 0L3.200-8.500" stroke="#2A1B10" stroke-width="1.2"/>
    <path d="M8-17Q14-58 58-92 66-98 70-90 74-50 38-28 24-20 11-15Z" fill="#FFF8E8" stroke="#2A1B10" stroke-width="2.200" stroke-linejoin="round"/><path d="M9-16Q30-52 66-90M20-32l16-1M27-43l18-3M36-54l18-5M46-66l14-6" fill="none" stroke="#B89B62" stroke-width="1.8" stroke-linecap="round"/></g>`;
  let uid = 0;
  const ready = () => (document.fonts && document.fonts.load ? document.fonts.load(`700 ${SZ}px ${FONT}`, 'حبر').catch(() => {}) : Promise.resolve());

  function write(box, text, { color = 'currentColor', ms = 0, quill = true, play = null, still = false } = {}) {
    let skip = false, end; const done = new Promise((r) => { end = r; });
    box.setAttribute('aria-label', text);
    ready().then(() => {
      if (!box.isConnected) { end(); return; }
      const g = strokesOf(text), id = 'hw' + (++uid);
      const txt = `<text x="${g.ox}" y="${g.oy}" direction="rtl" text-anchor="start" font-family='${FONT}' font-weight="700" font-size="${SZ}" fill="${color}"`;
      if (still || reduced()) { box.innerHTML = `<svg viewBox="0 0 ${g.W} ${g.H}" aria-hidden="true">${txt}>${esc(text)}</text></svg>`; end(); return; }
      box.innerHTML = `<svg viewBox="0 0 ${g.W} ${g.H}" aria-hidden="true" style="overflow:visible"><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${g.W}" height="${g.H}"><g fill="none" stroke="#fff" stroke-width="${g.width}" stroke-linecap="round" stroke-linejoin="round">${g.strokes.map((s) => `<path d="M${s.pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}" stroke-dasharray="${s.len.toFixed(1)} ${(s.len + 40).toFixed(1)}" stroke-dashoffset="${s.len.toFixed(1)}" visibility="hidden"/>`).join('')}</g></mask>${txt} mask="url(#${id})">${esc(text)}</text>${quill ? QUILL : ''}</svg>`;
      const svg = box.firstElementChild, P = [...svg.querySelectorAll('mask path')], q = svg.querySelector('.hq'), qk = q ? Math.max(0.7, Math.min(1.25, g.W / 210)) : 1;
      const T = ms || Math.max(420, Math.min(2300, g.total * 3.1)), t0 = performance.now(); if (play) play(T);
      const step = (t) => {
        if (!svg.isConnected) { end(); return; }
        const k = skip ? 1 : Math.min(1, (t - t0) / T); let d = k * g.total, pen = null;
        for (let i = 0; i < P.length; i++) {
          const s = g.strokes[i]; if (d <= 0) break;
          P[i].setAttribute('visibility', 'visible'); P[i].setAttribute('stroke-dashoffset', Math.max(0, s.len - d).toFixed(1));
          pen = at(s, Math.min(s.len, d));
          if (d > s.len && d < s.len + 10 && g.strokes[i + 1]) { const u = (d - s.len) / 10, n = g.strokes[i + 1].pts[0]; pen = [pen[0] + (n[0] - pen[0]) * u, pen[1] + (n[1] - pen[1]) * u - Math.sin(u * Math.PI) * 8]; }
          d -= s.len + 10;
        }
        if (q && pen) q.setAttribute('transform', `translate(${pen[0].toFixed(1)} ${pen[1].toFixed(1)}) rotate(${(Math.sin(t / 46) * 3).toFixed(1)}) scale(${qk.toFixed(2)})`);
        if (k < 1) requestAnimationFrame(step);
        else { const x = svg.querySelector('text'); x.removeAttribute('mask'); const mk = svg.querySelector('mask'); if (mk) mk.remove(); if (q) { q.style.transition = 'opacity .25s'; q.style.opacity = 0; setTimeout(() => q.remove(), 260); } end(); }
      };
      requestAnimationFrame(step);
    });
    return { done, skip: () => { skip = true; } };
  }

  // الحرف جاهزًا بلا حركة، بنفس مقاس المكتوب بالريشة
  function still(text, color, edge) {
    const g = strokesOf(text);
    return `<svg viewBox="0 0 ${g.W} ${g.H}" aria-hidden="true"><text x="${g.ox}" y="${g.oy}" direction="rtl" text-anchor="start" font-family='${FONT}' font-weight="700" font-size="${SZ}" fill="${color}" ${edge ? `stroke="${edge}" stroke-width="12" stroke-linejoin="round" paint-order="stroke"` : ''}>${esc(text)}</text></svg>`;
  }

  // ---------- الحبر المنتشر ----------
  // شبكة صغيرة لكل نقطة فيها «موعد وصول الحبر»: بُعدها عن مكان الضغطة مع خشونة الورق.
  // تُحسب مرة، ثم كل إطار مقارنة واحدة، والمتصفح يكبّرها فتطلع حوافها متشرّبة. أخف من تكبير رسم SVG بأربع مرات
  let paper = null; const PN = 128;
  function grain() {
    if (paper) return paper;
    paper = new Float32Array(PN * PN);
    [[4, 0.34], [9, 0.3], [21, 0.22], [47, 0.14]].forEach(([s, w]) => {
      const g = Float32Array.from({ length: s * s }, Math.random), sm = (u) => u * u * (3 - 2 * u);
      for (let y = 0; y < PN; y++) for (let x = 0; x < PN; x++) {
        const fx = x / PN * s, fy = y / PN * s, x0 = fx | 0, y0 = fy | 0, u = sm(fx - x0), v = sm(fy - y0), x1 = (x0 + 1) % s, y1 = (y0 + 1) % s;
        paper[y * PN + x] += w * ((g[y0 * s + x0] * (1 - u) + g[y0 * s + x1] * u) * (1 - v) + (g[y1 * s + x0] * (1 - u) + g[y1 * s + x1] * u) * v);
      }
    });
    return paper;
  }
  const rgb = (c) => { const h = c.trim().replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) || 0); };
  function bloom(host, { x = 0, y = 0, color = '#2A1B10', ms = 620, hold = 0, keep = false, cls = '' } = {}) {
    let end; const done = new Promise((r) => { end = r; }), W = host.clientWidth, H = host.clientHeight;
    if (reduced() || W < 4 || H < 4) { end(); return { done, skip() {} }; }
    const cv = document.createElement('canvas'), long = Math.min(Math.max(W, H) > 900 ? 210 : 140, Math.max(48, Math.max(W, H) / 5.5)), gw = Math.max(8, Math.round(W >= H ? long : long * W / H)), gh = Math.max(8, Math.round(W >= H ? long * H / W : long));
    cv.width = gw; cv.height = gh; cv.className = 'bloom ' + cls; cv.setAttribute('aria-hidden', 'true'); host.append(cv);
    const c = cv.getContext('2d'), im = c.createImageData(gw, gh), px = new Uint32Array(im.data.buffer), n = gw * gh, F = new Float32Array(n), N = grain();
    const k = W / gw, far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) || 1, ox = Math.random() * PN | 0, oy = Math.random() * PN | 0, sc = 1.1; let i = 0;
    for (let q = 0; q < gh; q++) for (let p = 0; p < gw; p++, i++) { const d = Math.hypot((p + 0.5) * k - x, (q + 0.5) * k - y) / far; F[i] = d * 0.78 + (N[((q * sc + oy | 0) % PN) * PN + ((p * sc + ox | 0) % PN)] - 0.5) * (0.16 + 0.5 * Math.min(1, d * 3)); }
    const [r, g, b] = rgb(color), body = b << 16 | g << 8 | r, edge = (b * 0.72 | 0) << 16 | (g * 0.72 | 0) << 8 | (r * 0.72 | 0);   // حافة أغمق: الحبر يتجمّع على الأطراف
    const inT = keep ? ms : ms * 0.52, outT = ms * 0.62, start = inT * 0.8 + hold, t0 = performance.now(), ez = (u) => 1 - Math.pow(1 - u, 2.4); let raf = 0, over = false;
    const stop = () => { if (over) return; over = true; cancelAnimationFrame(raf); if (!keep) cv.remove(); end(); };
    const draw = (t) => {
      if (over) return; if (!cv.isConnected) { stop(); return; }
      const e = t - t0, A = ez(Math.min(1, Math.max(0, e / inT))) * 1.3 - 0.06, B = keep || e < start ? -1 : ez(Math.min(1, (e - start) / outT)) * 1.36 - 0.06;
      for (let j = 0; j < n; j++) {
        const f = F[j], p = A - f; if (p <= 0) { px[j] = 0; continue; }
        let a = p > 0.075 ? 1 : p * 13.3; const o = B - f; if (o > 0) a *= o > 0.16 ? 0 : 1 - o / 0.16;
        px[j] = (a * 255 | 0) << 24 | (p < 0.07 || (o > -0.03 && o < 0.05) ? edge : body);
      }
      c.putImageData(im, 0, 0);
      if (keep ? e >= inT : e >= start + outT) stop(); else raf = requestAnimationFrame(draw);
    };
    draw(t0 + 24);
    return { done, skip: stop };
  }

  // ---------- الرذاذ والقصاصات: لوحة واحدة فوق الصفحة ----------
  let cv = null, cx = null, parts = [], raf = 0, last = 0;
  function layer() {
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'ink-layer'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv); cx = cv.getContext('2d'); }
    const d = Math.min(1.25, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); cv.hidden = false;
  }
  function loop(t) {
    const dt = Math.min(0.034, (t - last) / 1000 || 0.016); last = t; cx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter((p) => (p.life -= dt) > 0 && p.y < innerHeight + 30);
    parts.forEach((p) => {
      if (p.to) { // مسار منحنٍ: القطرة وذيلها
        p.t += dt; const e = Math.min(1, Math.max(0, p.t / p.T)), at = (u) => { const v = 1 - u; return [v * v * p.x0 + 2 * v * u * p.mx + u * u * p.to.x, v * v * p.y0 + 2 * v * u * p.my + u * u * p.to.y]; }; cx.fillStyle = p.c; if (p.t < 0) return;
        for (let i = 0; i < 4; i++) { const u = e * e * (3 - 2 * e) - i * 0.035; if (u < 0) break; const [X, Y] = at(u); cx.globalAlpha = 1 - i * 0.22; cx.beginPath(); cx.arc(X, Y, p.r * (1 - i * 0.2), 0, 6.283); cx.fill(); }
        if (e >= 1) { p.life = 0; if (p.on) p.on(); } return;
      }
      p.vy += p.g * dt; p.vx *= p.drag; p.x += p.vx * dt; p.y += p.vy * dt; cx.globalAlpha = Math.min(1, p.life * 2.5); cx.fillStyle = p.c;
      if (p.k) { p.a += p.va * dt; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.scale(1, Math.cos(p.a * 2)); if (p.k === 2) { cx.beginPath(); cx.moveTo(0, -p.r); cx.lineTo(p.r, 0); cx.lineTo(0, p.r); cx.lineTo(-p.r, 0); cx.fill(); } else cx.fillRect(-p.r, -p.r * 0.55, p.r * 2, p.r * 1.1); cx.restore(); }
      else { cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill(); }
    });
    cx.globalAlpha = 1;
    if (parts.length) raf = requestAnimationFrame(loop); else { raf = 0; cv.hidden = true; }
  }
  const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  function splash(x, y, c, n = 22, pow = 1) {
    if (reduced()) return; if (!raf) layer();
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (90 + Math.random() * 330) * pow; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80 * pow, g: 900, drag: 0.97, r: 1.5 + Math.random() * 4.5 * Math.sqrt(pow), c, k: 0, life: 0.45 + Math.random() * 0.4 }); }
    go();
  }
  function fly(a, b, c, n = 6, on = null) {
    if (reduced()) { if (on) on(); return; } if (!raf) layer();
    const far = Math.hypot(b.x - a.x, b.y - a.y);
    for (let i = 0; i < n; i++) { const s = (Math.random() - 0.5) * 90; parts.push({ to: b, x0: a.x + s * 0.4, y0: a.y + (Math.random() - 0.5) * 24, mx: (a.x + b.x) / 2 + s, my: Math.min(a.y, b.y) - Math.min(150, far * 0.3) - Math.random() * 40, t: -i * 0.035, T: 0.36 + Math.min(0.12, far / 6000), r: 4 + Math.random() * 4, c, life: 2, y: 0, on: i ? null : on }); }
    go();
  }
  function confetti(cols, n = 90) {
    if (reduced()) return; if (!raf) layer();
    for (let i = 0; i < n; i++) { const s = i % 2 ? 0 : innerWidth, a = (s ? Math.PI : 0) + (s ? 1 : -1) * (0.5 + Math.random() * 0.75), v = 420 + Math.random() * 620; parts.push({ x: s, y: innerHeight * 0.72, vx: Math.cos(a) * v, vy: Math.sin(a) * v * (s ? 1 : 1) - 260, g: 620, drag: 0.985, r: 4 + Math.random() * 5, c: cols[i % cols.length], k: 1 + (i % 2), a: Math.random() * 6, va: (Math.random() - 0.5) * 12, life: 2 + Math.random() * 1.4 }); }
    go();
  }

  // ---------- الختم ----------
  const star = (n, R, r, o = 0) => Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * 6.2832 + o, q = i % 2 ? r : R; return `${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`; }).join('L');
  const seal = (l) => `<svg viewBox="-110 -110 220 220" aria-hidden="true"><path fill="currentColor" stroke="var(--paper)" stroke-width="4" d="M${star(16, 106, 94)}Z"/><circle r="84" fill="none" stroke="var(--paper)" stroke-width="4"/><path fill="none" stroke="var(--paper)" stroke-width="3" stroke-linejoin="round" d="M${star(8, 78, 60)}Z"/>
    ${Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.2832 + 0.3927; return `<path fill="var(--paper)" d="M${(Math.cos(a) * 73).toFixed(1)} ${(Math.sin(a) * 73 - 4.5).toFixed(1)}l4.5 4.5-4.5 4.5-4.5-4.500z"/>`; }).join('')}<text y="30" text-anchor="middle" font-family='${FONT}' font-weight="700" font-size="92" fill="var(--paper)">${esc(l)}</text></svg>`;

  // ---------- رسوم الفئات (أصلية): خط ريشة ثخين ولمسة لون ----------
  const I = {
    mushaf: '<path class="f" d="M24 14Q15 8 5 11V32Q15 29 24 35 33 29 43 32V11Q33 8 24 14Z"/><path d="M24 14V35M10 17q5-1 9 1M10 23q5-1 9 1M38 17q-5-1-9 1M38 23q-5-1-9 1M12 43L24 35 36 43"/>',
    lens: '<circle class="f" cx="20" cy="20" r="13"/><path d="M30 30L42 42M15 24q2-8 9-8M17 27q6 1 9-4"/>',
    scroll: '<path class="f" d="M11 8H36V36Q36 41 41 41H16Q11 41 11 36Z"/><path d="M11 8Q6 8 6 13H11M36 36Q36 41 41 41 44 40 43 36H36M17 16H30M17 23H30M17 30H26"/>',
    lamp: '<path class="f" d="M15 18H33L37 34H11Z"/><path d="M24 4V9M18 9H30L33 18M18 9L15 18M14 40H34M11 34L14 40M37 34L34 40M24 31q-5-4 0-10 5 6 0 10"/>',
    scale: '<path d="M24 7V41M14 41H34M8 14L40 14M24 10l-16 4M24 10l16 4"/><path class="f" d="M2 28L8 14 14 28Q8 34 2 28ZM34 28L40 14 46 28Q40 34 34 28Z"/>',
    palm: '<path class="f" d="M25 17Q14 6 5 16 15 13 25 17 20 4 32 3 25 9 25 17 34 7 44 16 34 13 25 17 36 17 40 27 32 20 25 17 14 18 11 28 18 20 25 17Z"/><path d="M25 17Q28 30 24 43M14 43H36"/>',
    ark: '<path class="f" d="M4 27H44Q41 40 31 40H17Q7 40 4 27Z"/><path d="M14 27V17H34V27M24 17V6M24 6L33 10 24 13M20 27V22H28V27M3 45q5-4 10 0t10 0 10 0 10 0"/>',
    flag: '<path class="f" d="M12 8Q22 3 29 8T43 8V26Q35 31 28 26T12 26Z"/><path d="M12 5V44M7 44H17M20 14q8-3 15 1M20 20q8-3 13 1"/>',
    dome: '<path class="f" d="M9 24Q9 14 21 8 33 14 33 24Z"/><path d="M21 8V3M6 24H36V43H6ZM17 43V35Q21 29 25 35V43M40 43V16L42 11 44 16V43M38 43H46"/>',
    books: '<path class="f" d="M8 32H38V41H8Q4 41 4 36.5T8 32Z"/><path d="M38 32H10M12 23H42V32M42 23H14Q10 23 10 27.5T14 32M6 14H34V23H6Q3 23 3 18.500T6 14M34 14V23M9 37H34M17 28H38M9 18.500H30"/>',
    dad: '<path class="f" d="M34 25Q44 20 43 30 42 40 24 40 6 40 6 24"/><path d="M34 25Q28 30 31 33H42M38 14l3 3-3 3-3-3zM8 10l12 12M20 22l-6-1M20 22l-1-6"/>',
    quote: '<path class="f" d="M7 7H41Q44 7 44 10V30Q44 33 41 33H24L14 42V33H7Q4 33 4 30V10Q4 7 7 7Z"/><path d="M20 14q-6 2-6 8 5 1 5-3 0-2-3-2M34 14q-6 2-6 8 5 1 5-3 0-2-3-2"/>',
    dallah: '<path class="f" d="M16 20Q8 30 13 42H31Q36 30 28 20Z"/><path d="M15 20H29L27 12H17ZM22 12V6M20 6H24M30 24Q38 20 44 12M14 24Q4 20 6 34L12 34"/>',
    globe: '<circle class="f" cx="24" cy="21" r="16"/><path d="M8 21H40M24 5Q13 21 24 37 35 21 24 5M11 12Q24 18 37 12M11 30Q24 24 37 30M24 37V44M15 44H33"/>',
    glass: '<path class="f" d="M14 9H34Q34 18 26 24 34 30 34 39H14Q14 30 22 24 14 18 14 9Z"/><path d="M10 6H38M10 42H38M18 38Q24 30 30 38M24 24V31"/>',
    flask: '<path class="f" d="M12 32L20 18V7H28V18L38 38Q39 42 35 42H13Q9 42 10 38Z"/><path d="M17 7H31M14 29H33M20 35h.1M27 33h.1M30 38h.1"/>',
    bulb: '<path class="f" d="M24 5Q37 6 37 19 37 26 30 31V35H18V31Q11 26 11 19 11 6 24 5Z"/><path d="M18 40H30M21 44H27M20 20l4 4 4-4M24 24V35"/>',
    key: '<circle class="f" cx="15" cy="16" r="10"/><path d="M22 23L42 43M34 35l5-5M38 39l5-5M15 16h.1"/>',
    bird: '<path class="f" d="M8 22Q8 10 20 10 27 10 30 17L44 13Q40 34 22 35 8 35 8 22Z"/><path d="M8 20L2 23 8 25M15 19h.1M18 26Q28 28 32 20M20 35V43M27 34V43M16 43H31"/>',
    leaf: '<path class="f" d="M8 40Q2 14 40 7 44 36 16 38"/><path d="M6 44Q14 24 30 17M17 28V20M23 22L31 25"/>',
    swords: '<path class="f" d="M24 5L40 11V24Q40 37 24 44 8 37 8 24V11Z"/><path d="M15 15L33 33M33 15L15 33M14 28L20 34M34 28L28 34"/>',
    mihrab: '<path class="f" d="M8 44V20Q8 14 24 4 40 14 40 20V44Z"/><path d="M15 44V24Q15 19 24 13 33 19 33 24V44M24 13V20M21 26q0-6 3-6t3 6z"/>',
    dune: '<path class="f" d="M2 40Q14 20 26 32 34 24 46 40Z"/><path d="M34 8a6 6 0 1 0 .1 0M12 35Q18 28 24 35M8 45H40"/>',
    pen: '<path class="f" d="M20 30Q22 12 42 6 42 26 24 33Z"/><path d="M22 32L6 44M22 32Q30 20 41 7M6 44H18"/>'
  };
  const MAP = { a01: 'mushaf', a02: 'lens', a03: 'scroll', a04: 'lamp', a05: 'scale', a06: 'palm', a07: 'ark', a08: 'flag', a09: 'dome', a10: 'books', a11: 'dad', a12: 'quote', a13: 'dallah', a14: 'globe', a15: 'glass', a16: 'flask', a17: 'bulb', a18: 'key', a19: 'bird', a20: 'leaf',
    anbiya: 'ark', seerah: 'palm', khulafa: 'flag', fiqh: 'scale', salah: 'mihrab', maarik: 'swords', duwal: 'dome', aimmah: 'books', ibntaymiyyah: 'pen', sumait: 'dune', asma: 'lamp', gharib: 'lens', qail: 'quote' };
  // شعار الفئة: صورة ملوّنة من img/cats (تُرسم بـ tools/icons.py)، وما ليس له صورة يأخذ أيقونة خطية
  const PIC = { anbiya: 'a07', seerah: 'a06', fiqh: 'a05', aimmah: 'a10', gharib: 'a02', qail: 'a12' };
  const NOPIC = /^(u\d+|a2[1-9])$/;
  const icon = (id) => (NOPIC.test(id) ? `<svg class="cat-ico" viewBox="0 0 48 48" aria-hidden="true">${I[MAP[id] || 'pen']}</svg>` : `<img class="cat-ico" src="img/cats/${PIC[id] || id}.webp" alt="" width="96" height="96" decoding="async">`);
  return { write, still, bloom, splash, fly, confetti, seal, icon, ready, reduced, QUILL, strokesOf };
})();
