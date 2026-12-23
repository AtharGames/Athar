/* =========================================================
   لَمّة | محرك الرسم المشترك: «شخبطة» (قلم فقط) و«كمّلها» (كل الأدوات)
   - اللوحة ٨٠٠×٨٠٠ ثابتة على كل الأجهزة حتى تطلع الرسمة نفسها عند الجميع، وتُصغّر بالعرض فقط
   - الرسمة قائمة عمليات (خطوط وتعبئات) تُرسل نقاطًا مختصرة لا صورًا: كل نقطة ٤ حروف
   - الخط الجاري على لوحة علوية، وعند رفع الإصبع يُبسّط ويُرسم نهائيًا كما سيراه الباقون
   LammaDraw.pad(host, opts)   .render(ctx, ops)   .play(canvas, ops, opts)   .enc / .dec للعمليات   .encPts / .decPts للنقاط
   ========================================================= */
(function (root) {
  'use strict';
  const S = 800, U = 4000, k = S / U, A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', I = {}; A.split('').forEach((c, i) => { I[c] = i; });
  const cl = (v) => Math.max(0, Math.min(U, Math.round(v)));
  const encPts = (p) => p.map(([x, y]) => { x = cl(x); y = cl(y); return A[x >> 6] + A[x & 63] + A[y >> 6] + A[y & 63]; }).join('');
  const decPts = (s) => { const o = []; for (let i = 0; i + 3 < s.length; i += 4) o.push([I[s[i]] * 64 + I[s[i + 1]], I[s[i + 2]] * 64 + I[s[i + 3]]]); return o; };
  // العملية: نوع + لون + حجم(٢) + شفافية + نعومة + تماثل + نقاط
  // p قلم، m تحديد، e ممحاة، f تعبئة، l خط، r مستطيل، o دائرة، a سهم، x مسح الكل
  const encOp = (o) => o.t + o.c.slice(1).toUpperCase() + o.z.toString(36).padStart(2, '0') + (o.o || 0) + (o.s || 0) + (o.y || 0) + encPts(o.p || []);
  const decOp = (s) => ({ t: s[0], c: '#' + s.slice(1, 7), z: parseInt(s.slice(7, 9), 36) || 8, o: +s[9] || 0, s: +s[10] || 0, y: +s[11] || 0, p: decPts(s.slice(12)) });
  const OK = /^[pmeflroax][0-9A-Fa-f]{6}[0-9a-z]{2}[0-9][0-9][01]([0-9A-Za-z_-]{4})*$/;
  const enc = (ops) => ops.map(encOp).join('.'), dec = (s) => String(s || '').split('.').filter((x) => OK.test(x)).map(decOp);

  // ---------- تبسيط الخط: Douglas–Peucker، ثم حد أعلى للنقاط ----------
  function rdp(p, e) {
    if (p.length < 3) return p; const keep = new Uint8Array(p.length), st = [[0, p.length - 1]]; keep[0] = keep[p.length - 1] = 1;
    while (st.length) { const [a, b] = st.pop(), [ax, ay] = p[a], dx = p[b][0] - ax, dy = p[b][1] - ay, L = Math.hypot(dx, dy) || 1; let m = 0, mi = -1; for (let i = a + 1; i < b; i++) { const d = dx || dy ? Math.abs((p[i][0] - ax) * dy - (p[i][1] - ay) * dx) / L : Math.hypot(p[i][0] - ax, p[i][1] - ay); if (d > m) { m = d; mi = i; } } if (m > e) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
    return p.filter((_, i) => keep[i]);
  }
  function slim(p, max = 330) { let e = 5, q = rdp(p, e); while (q.length > max) { e *= 1.6; q = rdp(p, e); } return q; }

  // ---------- الرسم ----------
  function trace(c, p, from = 0) { // منحنيات تمر بمنتصفات النقاط
    if (p.length === 1) { c.moveTo(p[0][0] * k, p[0][1] * k); c.lineTo(p[0][0] * k + 0.01, p[0][1] * k); return; }
    const m = (i) => [(p[i][0] + p[i + 1][0]) / 2 * k, (p[i][1] + p[i + 1][1]) / 2 * k]; let i = Math.max(0, from - 1);
    if (i === 0) c.moveTo(p[0][0] * k, p[0][1] * k); else c.moveTo(...m(i - 1)); if (i === 0) { c.lineTo(...m(0)); i = 1; }
    for (; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0] * k, p[i][1] * k, ...m(i)); c.lineTo(p[p.length - 1][0] * k, p[p.length - 1][1] * k);
  }
  function shape(c, o) {
    const [[x0, y0], [x1, y1]] = [o.p[0], o.p[o.p.length - 1]].map(([x, y]) => [x * k, y * k]);
    if (o.t === 'r') c.rect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)); else if (o.t === 'o') c.ellipse((x0 + x1) / 2, (y0 + y1) / 2, Math.abs(x1 - x0) / 2, Math.abs(y1 - y0) / 2, 0, 0, 7);
    else { c.moveTo(x0, y0); c.lineTo(x1, y1); if (o.t === 'a') { const a = Math.atan2(y1 - y0, x1 - x0), L = 16 + o.z * 1.8; [2.6, -2.6].forEach((d) => { c.moveTo(x1, y1); c.lineTo(x1 + Math.cos(a + d) * L, y1 + Math.sin(a + d) * L); }); } }
  }
  let tmp = null; const mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
  function ink(c, o, from = 0, soft = o.s) { // خط واحد بلا شفافية
    const go = () => { c.beginPath(); if ('lroa'.includes(o.t)) shape(c, o); else trace(c, o.p, from); c.stroke(); };
    c.save(); c.lineCap = c.lineJoin = 'round'; c.lineWidth = o.z; c.strokeStyle = o.t === 'e' ? '#FFFFFF' : o.c;
    if (soft) { c.shadowColor = c.strokeStyle; c.shadowBlur = o.z * soft * 0.13; c.shadowOffsetX = 3000; c.translate(-3000, 0); c.lineWidth = Math.max(1, o.z * (1 - soft * 0.06)); } // النعومة بالظل: تعمل في سفاري
    go(); c.restore(); if (o.y) ink(c, Object.assign({}, o, { y: 0, p: o.p.map(([x, y]) => [U - x, y]) }), from, soft);
  }
  const alpha = (o) => (o.t === 'm' ? 0.42 : 1) * (1 - (o.o || 0) / 10);
  function op(c, o) {
    if (o.t === 'x') { clear(c); return; } if (!o.p.length) return; if (o.t === 'f') { flood(c, o.p[0][0] * k, o.p[0][1] * k, o.c); if (o.y) flood(c, S - o.p[0][0] * k, o.p[0][1] * k, o.c); return; }
    const a = alpha(o); if (a >= 1) return ink(c, o); tmp = tmp || mk(); const t = tmp.getContext('2d'); t.clearRect(0, 0, S, S); ink(t, o); c.save(); c.globalAlpha = a; c.drawImage(tmp, 0, 0); c.restore();
  }
  const clear = (c) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, S, S); c.restore(); };

  // ---------- تعبئة اللون: تسد الفجوات الصغيرة ولا تترك حافة بيضاء ----------
  function dilate(b, r) { // توسيع الحدود r بكسل أفقيًا ثم رأسيًا
    if (!r) return b; const o = new Uint8Array(S * S), q = new Uint8Array(S * S);
    for (let y = 0; y < S; y++) { let d = 99; const L = y * S; for (let x = 0; x < S; x++) { d = b[L + x] ? 0 : d + 1; if (d <= r) o[L + x] = 1; } d = 99; for (let x = S - 1; x >= 0; x--) { d = b[L + x] ? 0 : d + 1; if (d <= r) o[L + x] = 1; } }
    for (let x = 0; x < S; x++) { let d = 99; for (let y = 0, i = x; y < S; y++, i += S) { d = o[i] ? 0 : d + 1; if (d <= r) q[i] = 1; } d = 99; for (let y = S - 1, i = (S - 1) * S + x; y >= 0; y--, i -= S) { d = o[i] ? 0 : d + 1; if (d <= r) q[i] = 1; } } return q;
  }
  function flood(c, fx, fy, col) {
    const x0 = Math.max(0, Math.min(S - 1, fx | 0)), y0 = Math.max(0, Math.min(S - 1, fy | 0)), im = c.getImageData(0, 0, S, S), d = im.data, s = (y0 * S + x0) * 4, R = d[s], Gg = d[s + 1], B = d[s + 2], N = S * S;
    const F = [1, 3, 5].map((i) => parseInt(col.slice(i, i + 2), 16)); if (Math.abs(F[0] - R) + Math.abs(F[1] - Gg) + Math.abs(F[2] - B) < 6) return false;
    const df = new Uint16Array(N), b = new Uint8Array(N); for (let i = 0, j = 0; i < N; i++, j += 4) { const v = Math.abs(d[j] - R) + Math.abs(d[j + 1] - Gg) + Math.abs(d[j + 2] - B); df[i] = v; if (v > 90) b[i] = 1; }
    let r = 9, w = null, st = y0 * S + x0; for (; r >= 0; r -= 3) { w = dilate(b, r); if (!w[st]) break; } if (r < 0) { r = 0; w = b; if (w[st]) return false; }
    const m = new Uint8Array(N), q = new Int32Array(N); let h = 0, t = 0; q[t++] = st; m[st] = 1;
    while (h < t) { const i = q[h++], x = i % S; if (x > 0 && !m[i - 1] && !w[i - 1]) { m[i - 1] = 1; q[t++] = i - 1; } if (x < S - 1 && !m[i + 1] && !w[i + 1]) { m[i + 1] = 1; q[t++] = i + 1; } if (i >= S && !m[i - S] && !w[i - S]) { m[i - S] = 1; q[t++] = i - S; } if (i < N - S && !m[i + S] && !w[i + S]) { m[i + S] = 1; q[t++] = i + S; } }
    // نرجع للحدود الأصلية: r خطوة داخل المسموح، ثم بكسلين تحت حافة الخط الناعمة
    let fr = []; for (let i = 0; i < t; i++) { const z = q[i], x = z % S; if ((x > 0 && !m[z - 1]) || (x < S - 1 && !m[z + 1]) || (z >= S && !m[z - S]) || (z < N - S && !m[z + S])) fr.push(z); }
    const grow = (ok, v) => { const nx = []; for (const z of fr) { const x = z % S; [[x > 0, z - 1], [x < S - 1, z + 1], [z >= S, z - S], [z < N - S, z + S]].forEach(([g, y]) => { if (g && !m[y] && ok(y)) { m[y] = v; nx.push(y); } }); } fr = nx.length ? nx.concat(v === 1 ? [] : []) : fr; return nx.length; };
    for (let i = 0; i < r * 2 + 1; i++) if (!grow((y) => !b[y], 1)) break; fr = []; for (let i = 0; i < N; i++) if (m[i] === 1) { const x = i % S; if ((x > 0 && !m[i - 1]) || (x < S - 1 && !m[i + 1]) || (i >= S && !m[i - S]) || (i < N - S && !m[i + S])) fr.push(i); } for (let i = 0; i < 2; i++) grow(() => true, 2);
    for (let i = 0, j = 0; i < N; i++, j += 4) { if (m[i] === 1) { d[j] = F[0]; d[j + 1] = F[1]; d[j + 2] = F[2]; } else if (m[i] === 2) { const a = 1 - Math.min(1, df[i] / 420); d[j] += (F[0] - R) * a; d[j + 1] += (F[1] - Gg) * a; d[j + 2] += (F[2] - B) * a; } }
    c.putImageData(im, 0, 0); return true;
  }
  const render = (c, ops) => { clear(c); ops.forEach((o) => op(c, o)); };

  // ---------- لوحة تفاعلية ----------
  // opts: tool() ترجع {t,c,z,o,s,y,stab}، one: خط واحد فقط، onStart, onMove(نقاط), onEnd(op), onPick(لون), can()
  function pad(host, opts) {
    host.classList.add('pad'); const base = mk(), top = mk(); base.className = 'pb'; top.className = 'pt'; host.append(base, top); const c = base.getContext('2d', { willReadFrequently: true }), t = top.getContext('2d'); clear(c);
    let ops = [], redo = [], snaps = [], cur = null, pid = null, raf = 0, drawn = 0, lx = 0, ly = 0, bytes = 0;
    const snap = () => { const m = mk(); m.getContext('2d').drawImage(base, 0, 0); snaps.push({ n: ops.length, m }); if (snaps.length > 8) snaps.shift(); };
    const xy = (e) => { const r = base.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * U, (e.clientY - r.top) / r.height * U]; };
    const paint = () => { raf = 0; if (!cur) return; if ('lroa'.includes(cur.t)) { t.clearRect(0, 0, S, S); ink(t, cur); } else if (cur.p.length > drawn) { ink(t, cur, drawn, cur.s); drawn = Math.max(0, cur.p.length - 1); } };
    function start(e) {
      if (pid !== null || (e.button && e.button > 0) || (opts.can && !opts.can())) return; e.preventDefault(); const o = opts.tool(), p = xy(e);
      if (o.t === 'i') { const d = c.getImageData(Math.min(S - 1, Math.max(0, p[0] * k | 0)), Math.min(S - 1, Math.max(0, p[1] * k | 0)), 1, 1).data; opts.onPick('#' + [0, 1, 2].map((i) => d[i].toString(16).padStart(2, '0')).join('').toUpperCase()); return; }
      if (o.t === 'f') { add({ t: 'f', c: o.c, z: 8, o: 0, s: 0, y: o.y, p: [p] }); return; }
      pid = e.pointerId; try { host.setPointerCapture(pid); } catch { /* تجاهل */ } cur = { t: o.t, c: o.c, z: o.z, o: o.o, s: o.s, y: o.y, p: [p] }; [lx, ly] = p; drawn = 0; top.style.opacity = alpha(cur); paint(); if (opts.onStart) opts.onStart();
    }
    function move(e) {
      if (e.pointerId !== pid || !cur) return; e.preventDefault(); const st = 1 - (opts.tool().stab || 0) * 0.095;
      if ('lroa'.includes(cur.t)) cur.p = [cur.p[0], xy(e)]; else (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach((v) => { const q = xy(v); lx += (q[0] - lx) * st; ly += (q[1] - ly) * st; const z = cur.p[cur.p.length - 1]; if (Math.hypot(lx - z[0], ly - z[1]) > 9) cur.p.push([lx, ly]); });
      if (!raf) raf = requestAnimationFrame(paint); if (opts.onMove) opts.onMove(cur.p);
    }
    function end(e) { if (e && e.pointerId !== pid) return; if (!cur) { pid = null; return; } pid = null; const o = cur; cur = null; cancelAnimationFrame(raf); raf = 0; t.clearRect(0, 0, S, S); top.style.opacity = 1; if ('lroa'.includes(o.t)) { if (o.p.length < 2 || Math.hypot(o.p[1][0] - o.p[0][0], o.p[1][1] - o.p[0][1]) < 30) return; } else o.p = slim(o.p, opts.max || 330); o.p = o.p.map(([x, y]) => [cl(x), cl(y)]); add(o); }
    function add(o) { const b = encOp(o).length + 1; if (opts.limit && bytes + b > opts.limit) { if (opts.onFull) opts.onFull(); return; } if (o.t === 'f') { snap(); if (!flood(c, o.p[0][0] * k, o.p[0][1] * k, o.c)) { snaps.pop(); return; } if (o.y) flood(c, S - o.p[0][0] * k, o.p[0][1] * k, o.c); o.p = [[cl(o.p[0][0]), cl(o.p[0][1])]]; } else { snap(); op(c, o); } ops.push(o); bytes += b; redo = []; if (opts.onEnd) opts.onEnd(o); }
    function undo() { if (!ops.length) return; const o = ops.pop(); redo.push(o); bytes -= encOp(o).length + 1; const s = snaps[snaps.length - 1]; if (s && s.n === ops.length) { snaps.pop(); clear(c); c.drawImage(s.m, 0, 0); } else render(c, (opts.under || []).concat(ops)); if (opts.onChange) opts.onChange(); }
    function again() { if (!redo.length) return; const o = redo.pop(); snap(); op(c, o); ops.push(o); bytes += encOp(o).length + 1; if (opts.onChange) opts.onChange(); }
    host.addEventListener('pointerdown', start); host.addEventListener('pointermove', move); host.addEventListener('pointerup', end); host.addEventListener('pointercancel', end); host.addEventListener('contextmenu', (e) => e.preventDefault()); ['touchstart', 'touchmove'].forEach((x) => host.addEventListener(x, (e) => e.preventDefault(), { passive: false }));
    return { base, top, c, t, get ops() { return ops; }, get redo() { return redo.length; }, get busy() { return !!cur; }, finish: () => end(), undo, again, wipe: () => { if (ops.length) add({ t: 'x', c: '#FFFFFF', z: 8, o: 0, s: 0, y: 0, p: [] }); }, load: (l) => { ops = l; snaps = []; redo = []; bytes = enc(l).length; render(c, (opts.under || []).concat(ops)); }, under: (l) => { opts.under = l; render(c, l.concat(ops)); snaps = []; }, enc: () => enc(ops), free: () => { snaps.forEach((z) => { z.m.width = 0; }); snaps = []; } };
  }

  // ---------- إعادة الرسم خطًا خطًا ----------
  // opts: ms(op,i) مدة كل خط، gap، onOp(i, op)، alive()، from: عمليات مرسومة مسبقًا
  async function play(cv, ops, { ms = () => 380, gap = 60, onOp = () => {}, alive = () => true, still = false } = {}) {
    const c = cv.getContext('2d', { willReadFrequently: true }); clear(c); const bg = mk(), b = bg.getContext('2d', { willReadFrequently: true }); clear(b);
    for (let i = 0; i < ops.length; i++) {
      const o = ops[i]; if (!alive()) return; onOp(i, o); const T = still ? 0 : ms(o, i);
      if (T && 'pme'.includes(o.t) && o.p.length > 2) { const t0 = performance.now(); for (;;) { const f = Math.min(1, (performance.now() - t0) / T); c.drawImage(bg, 0, 0); op(c, Object.assign({}, o, { p: o.p.slice(0, Math.max(2, Math.ceil(o.p.length * f))) })); if (f >= 1) break; await new Promise((r) => requestAnimationFrame(r)); if (!alive()) return; } }
      op(b, o); c.drawImage(bg, 0, 0); if (gap && !still) await new Promise((r) => setTimeout(r, gap));
    }
  }
  const image = (ops, size = S) => { const m = mk(); render(m.getContext('2d', { willReadFrequently: true }), ops); if (size === S) return m; const n = document.createElement('canvas'); n.width = n.height = size; n.getContext('2d').drawImage(m, 0, 0, size, size); return n; };

  // مصغّرة: تُرسم على لوحة واحدة مشتركة ثم تُصغّر، حتى لا تمتلئ ذاكرة الجوال بلوحات كبيرة
  let shared = null; const thumb = (cv, ops) => { shared = shared || mk(); render(shared.getContext('2d', { willReadFrequently: true }), ops); const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(shared, 0, 0, cv.width, cv.height); };

  const D = { thumb, S, U, encPts, decPts, encOp, decOp, enc, dec, slim, render, op, clear, flood, pad, play, image, mk };
  if (typeof module !== 'undefined' && module.exports) module.exports = D; else root.LammaDraw = D;
})(typeof window !== 'undefined' ? window : globalThis);
