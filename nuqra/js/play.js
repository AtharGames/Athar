/* =========================================================
   نُقرة | الملعب: الكاميرا، والتصويب، والمعاينة، والمؤثرات. يقرأ الحال من match.js ويعرضها، ولا يقرر نتيجة
   جلسة اللعب ses: { now(), t0, order, players, set, mine(i), send(ضربة), aim(زاوية, قوة), online, over(H) }
   ========================================================= */
window.Play = (() => {
  'use strict';
  const { M, V } = window.GL, S = window.Sim, R = S.R, TPS = 60, TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, io = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, back = (t) => { t = clamp(t) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16) / 255), wrapA = (a) => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; }, I3 = () => [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  function create(view, ui, look) {
    const canvas = view.canvas, fx = new window.View.Fx(16000), st = { ses: null, H: null, C: null, T: 0, al: 0, prev: [], cur: [], rot: [], off: [], hid: [], evT: -1, parts: [], aim: null, sel: -1, wide: 0, wideTo: 0, intro: null, cam: null, inside: false, t: 0, last: 0, on: false, title: false, birds: null, others: {}, ghost: null, remote: {}, iris: 0, kick: 0, pulse: 0, dirty: true };
    const cam = (st.cam = { f: [0, 0, 0], yaw: Math.PI / 2, pitch: 0.56, dist: 4.2, fov: 50, dy: Math.PI / 2, dp: 0.56, dd: 4.2, df: [0, 0, 0], free: 0 });
    const worldOf = (p) => { const q = M.pt(view.S.H[st.i].m, p); return [q[0], q[1], q[2]]; }, rotW = () => view.S.H[st.i].rot, isIn = (p) => p[0] > 30;

    /* ---------- حفرة جديدة ---------- */
    function hole(C, i, H, ses, back) {
      Object.assign(st, { C, i, H, ses, prev: [], cur: [], rot: H.order.map(I3), off: H.order.map(() => [0, 0, 0]), hid: H.order.map(() => ({ m: 0, t: 0 })), evT: H.sim.tick, parts: [], aim: null, sel: -1, inside: false, on: true, title: false, birds: st.birds, remote: {}, ended: false, seen: -1, watch: -1, dirty: true });
      st.ghost = new S.Sim(C, { clock: H.all && C.K > 1 ? H.o.clock || 480 : 0, sab: H.sim.sab, log: false }); snap(); st.prev = st.cur.map((p) => p.slice()); const tee = [C.tee[0], C.tee[1], C.tee[2] + R]; cam.f = worldOf(tee); cam.df = cam.f.slice(); aimYaw(tee, true); cam.pitch = cam.dp; cam.dist = cam.dd;
      st.intro = calm() || back ? null : { t: 0, d: 2.7 }; if (!st.intro) ui.ready(); st.wide = st.wideTo = 0; window.Snd.roll(0);
    }
    const snap = () => { st.cur = st.H.sim.balls.map((b) => [b.x, b.y, b.z]); };
    // اتجاه النظر عند التصويب: نحو النقطة التالية من طريق الحفرة
    function aimYaw(p, now) {
      let best = 1e9, to = st.C.cup; for (const W of st.C.def.way || [[st.C.tee, st.C.cup]]) for (let k = 0; k + 1 < W.length; k++) { const a = W[k], b = W[k + 1], d = V.sub(b, a), l2 = V.dot(d, d) || 1, u = clamp(V.dot(V.sub(p, a), d) / l2), q = V.add(a, V.mul(d, u)), e = V.len([(p[0] - q[0]), p[1] - q[1], (p[2] - q[2]) * 1.6]); if (e < best) { best = e; let j = k + 1; while (j + 1 < W.length && Math.hypot(W[j][0] - p[0], W[j][1] - p[1]) < 1.3) j++; to = W[j]; } }
      const c = st.C.cup; if (Math.hypot(c[0] - p[0], c[1] - p[1]) < 3.2 && Math.abs(c[2] + R - p[2]) < 0.3) to = c; const y = Math.atan2(to[1] - p[1], to[0] - p[0]) + rotW(); cam.dy = cam.yaw + wrapA(y - cam.yaw); cam.dp = isIn(p) ? 0.72 : 0.56; cam.dd = isIn(p) ? 3.4 : base(); cam.free = 0; if (now) cam.yaw = cam.dy = y;
    }
    const tall = () => view.canvas.clientWidth < view.canvas.clientHeight, base = () => (tall() ? 3.9 : 4.5), ahead = () => (tall() ? 0.95 : 0.55);

    /* ---------- من نتابع؟ ---------- */
    const mineNow = () => { const H = st.H; if (!H || H.G.ph === 'over') return -1; if (H.all) { for (let i = 0; i < H.n; i++) if (st.ses.mine(i) && !H.G.fin[i]) return i; return -1; } return st.ses.mine(H.G.cur) && H.G.ph === 'aim' ? H.G.cur : -1; };
    function subject() { const H = st.H; if (st.watch >= 0 && !H.G.fin[st.watch]) return st.watch; if (H.all) { const m = H.order.findIndex((_, i) => st.ses.mine(i)); if (m >= 0 && !H.G.fin[m]) return m; const a = H.active(); return a.length ? a[0] : Math.max(0, m); } return H.G.cur; }
    const canHit = () => { const i = mineNow(); return i >= 0 && st.H.can(i) && !st.intro && st.wideTo === 0 && st.T >= 0 ? i : -1; };

    /* ---------- الزمن ---------- */
    function advance() {
      const H = st.H, T = (st.ses.now() - st.ses.t0) / 1000 * TPS; st.T = T; if (T < 0) { st.al = 0; return; } const my = mineNow() >= 0 || !st.ses.online; st.lag = st.lag === undefined ? 0 : mix(st.lag, my ? 0 : 15, 0.06); const n = Math.floor(T - st.lag), c = H.sim.tick;
      if (n > c) { if (n - c > 1) { H.to(n - 1); snap(); } st.prev = st.cur; H.to(n); snap(); events(); } st.al = clamp(T - st.lag - H.sim.tick);
      const s = H.sim; for (let i = 0; i < H.n; i++) { const b = s.balls[i]; if (b.m === 1 && b.rest < 18) spin(st.rot[i], [b.wx, b.wy, b.wz], Math.min(0.05, st.dt)); const h = st.hid[i]; if (h.m !== b.m) { h.m = b.m; h.t = st.t; } }
      if (H.G.ph === 'over' && !st.ended) { st.ended = true; st.ses.over(H); }
      const cur = H.all ? -1 : H.G.cur * 1000 + H.G.str[H.G.cur]; if (!H.all && H.G.ph === 'aim' && cur !== st.seen) { st.seen = cur; st.watch = -1; const b = s.balls[H.G.cur]; aimYaw([b.x, b.y, b.z]); ui.turn(H.G.cur); if (st.ses.mine(H.G.cur) && st.wideTo && st.auto) wide(false); st.pulse = st.t; }
      if (H.all) { const m = mineNow(); if (m >= 0) { const b = s.balls[m], q = b.rest >= 18 || b.m === 0; if (q && st.seen !== m + 0.5) { st.seen = m + 0.5; const p = b.m ? [b.x, b.y, b.z] : [st.C.tee[0], st.C.tee[1], st.C.tee[2] + R]; aimYaw(p); ui.turn(m); st.pulse = st.t; } else if (!q) st.seen = -1; } }
    }
    function spin(m, w, dt) { const l = Math.hypot(w[0], w[1], w[2]); if (l < 1e-4) return; const a = l * dt, c = Math.cos(a), s = Math.sin(a), k = 1 - c, x = w[0] / l, y = w[1] / l, z = w[2] / l, r = [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k], o = m.slice(); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m[i * 3 + j] = r[i * 3] * o[j] + r[i * 3 + 1] * o[3 + j] + r[i * 3 + 2] * o[6 + j]; }

    /* ---------- أحداث الفيزياء → صوت وشكل ---------- */
    function events() {
      const H = st.H, ev = H.sim.ev, sd = window.Snd; for (const [t, e, i, a] of ev) { if (t <= st.evT) continue; const b = H.sim.balls[i], p = b ? worldOf([b.x, b.y, b.z]) : null, near = i === subject() ? 1 : 0.55;
        if (e === 'hit') { sd.strike('hit', a / 1000, near); burst(p, 5, [1, 0.95, 0.85], 0.5, 0.05); st.kick = a / 1000; }
        else if (e === 'knock') { const v = (a % 100) / 10, m = Math.floor(a / 100); if (m >= 5 && m !== 7) sd.strike('wall', v / 6, near); else if (m === 4) sd.strike('plank', v / 6, near); else if (m === 7) { sd.strike('plank', v / 7, near * 0.8); sd.play('press', 0.8 * near, 1.5); } else sd.play('putt', clamp(v / 6, 0.1, 0.8) * near, 0.8); if (v > 2.4) burst(p, 4, [1, 0.92, 0.8], v * 0.12, 0.04); }
        else if (e === 'clack') { sd.strike('wall', (a % 100) / 60, 1); burst(p, 8, [1, 0.85, 0.4], 1, 0.05); ui.bump(i, Math.floor(a / 100)); }
        else if (e === 'in') { sd.strike('hole'); const c = worldOf(st.C.cup); ring(c, [1, 0.8, 0.3]); confetti(c, i); setTimeout(() => ui.holed(i), 250); }
        else if (e === 'out') { if (a === 1 || a === 3) { sd.play('splash', near); splash(p); } else if (a === 2) { sd.play('sand', 0.8 * near); burst(p, 14, [0.86, 0.66, 0.45], 1.2, 0.09); } ui.fell(i, a); }
        else if (e === 'back') { sd.play('flip', 0.5); ring(p, [0.4, 0.9, 1]); } else if (e === 'gate') { sd.play('creak', 0.5, 1.4); if (i === subject()) irisTo(); if (st.C.gates[a].birds !== false && st.C.def.birds) flock(worldOf(st.C.def.birds)); } else if (e === 'exit') { sd.play('flip', 0.7, 0.8); burst(p, 10, [1, 0.86, 0.5], 1, 0.06); if (i === subject()) { aimYaw([b.x, b.y, b.z], true); cam.f = p.slice(); st.off[i] = [0, 0, 0]; } }
        else if (e === 'shift') { sd.play('creak', 0.35, 0.9); sd.play('wood1', 0.5, 0.7); setTimeout(() => sd.play('press', 0.5, 0.8), 760); movers(); ui.shift(); } }
      st.evT = Math.max(st.evT, H.sim.tick); ev.length = 0; H.sounds.forEach(([k, i]) => { if (k === 'late') ui.late(i); }); H.sounds.length = 0;
    }
    const RN = (a, b) => a + Math.random() * (b - a);
    const add = (o) => { if (st.parts.length < 420) st.parts.push(Object.assign({ t: 0, g: 6, k: 1, dr: 1 }, o)); };
    function burst(p, n, c, v, s) { if (!p) return; for (let i = 0; i < n; i++) add({ p: p.slice(), v: [RN(-1, 1) * v, RN(-1, 1) * v, RN(0.3, 1.2) * v], c, s: s * RN(0.6, 1.3), l: RN(0.3, 0.7), g: 3 }); }
    function splash(p) { const w = view.S.wat ? view.S.wat[2].map((v) => v ** (1 / 2.2)) : [0.8, 1, 1]; p = [p[0], p[1], p[2] + 0.02]; for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, v = RN(0.4, 1.5); add({ p: p.slice(), v: [Math.cos(a) * v, Math.sin(a) * v, RN(1.6, 3.6)], c: w, s: RN(0.03, 0.075), l: RN(0.45, 0.9), g: 9 }); } ring(p, w); setTimeout(() => ring(p, w), 160); }
    function ring(p, c) { add({ p: [p[0], p[1], p[2] + 0.02], v: [0, 0, 0], g: 0, c, s: 0.1, gs: 1.5, l: 0.75, k: 3, flat: 1 }); }
    function confetti(p, i) { const pc = hex(st.ses.players[st.H.order[i]].c), C = [pc, [1, 0.72, 0.2], [0.13, 0.36, 0.75], [1, 1, 1], [0.1, 0.7, 0.65]]; for (let k = 0; k < 46; k++) { const a = Math.random() * TAU, v = RN(0.3, 1.5); add({ p: [p[0], p[1], p[2] + 0.1], v: [Math.cos(a) * v, Math.sin(a) * v, RN(2.6, 5)], c: C[k % 5], s: RN(0.035, 0.07), l: RN(0.9, 1.7), g: 5, k: 0, dr: 0.985, tw: RN(4, 12) }); } }
    function movers() { const H = st.H, a = new Float64Array(12); st.C.movers.forEach((m) => { if (!m.state) return; const B = m.box, c = worldOf([(B[0] + B[3]) / 2, (B[1] + B[4]) / 2, 0.02]); for (let i = 0; i < 5; i++) add({ p: [c[0] + RN(-0.4, 0.4), c[1] + RN(-0.4, 0.4), c[2]], v: [RN(-0.4, 0.4), RN(-0.4, 0.4), RN(0.2, 0.7)], c: [0.93, 0.8, 0.62], s: RN(0.08, 0.16), l: RN(0.4, 0.8), g: 0.6 }); }); }
    // سرب حمام أبيض يخرج من الأبراج ويدور حولها (بلا ملامح)
    function flock(c) { if (calm()) return; window.Snd.play('wings', 0.9); st.birds = { t: 0, c, b: Array.from({ length: 64 }, (_, i) => ({ a: Math.random() * TAU, r: RN(5, 11), h: RN(5, 11), s: RN(0.55, 0.9), d: Math.random() * 1.1, f: RN(15, 21), k: RN(0.75, 1.2), x: RN(-6, 6), y: RN(-2, 2) })) }; ui.wow('birds'); }

    /* ---------- الكاميرا ---------- */
    function irisTo() { ui.iris(true); setTimeout(() => ui.iris(false), 700); }
    function ballAt(i) { const b = st.H.sim.balls[i], p = st.prev[i] || st.cur[i], c = st.cur[i], o = st.off[i], jump = Math.abs(p[0] - c[0]) + Math.abs(p[1] - c[1]) > 1.2; if (b.m === 0) return [st.C.tee[0], st.C.tee[1], st.C.tee[2] + R]; return jump ? c.slice() : [mix(p[0], c[0], st.al) + o[0], mix(p[1], c[1], st.al) + o[1], mix(p[2], c[2], st.al) + o[2]]; }
    function camera(dt) {
      const H = st.H, i = subject(), b = H.sim.balls[i], pl = ballAt(i); st.inside = isIn(pl) && !(b.m === 4 && false); const p = worldOf(pl), k = (r) => 1 - Math.exp(-dt * r);
      cam.df = [p[0], p[1], p[2] + 0.18]; const mv = Math.hypot(b.vx, b.vy), rolling = b.m === 1 && b.rest < 18; const fk = k(rolling ? 9 : 6); if (V.len(V.sub(cam.df, cam.f)) > 25) cam.f = cam.df.slice(); else cam.f = V.mix(cam.f, cam.df, fk);
      if (rolling && mv > 0.6 && !cam.free) { const y = Math.atan2(b.vy, b.vx) + rotW(); cam.dy += clamp(wrapA(y - cam.dy), -1, 1) * dt * 0.75; }
      cam.yaw += wrapA(cam.dy - cam.yaw) * k(rolling ? 2.4 : 5); const a = st.aim, far = a ? a.w / 1000 : 0; cam.pitch += (cam.dp + far * 0.1 - cam.pitch) * k(5); cam.dist += (cam.dd * (1 + far * 0.34) + (rolling ? Math.min(1.4, mv * 0.16) : 0) - cam.dist) * k(4);
      const ah = ahead() * (cam.dist / 4), fw = [cam.f[0] + Math.cos(cam.yaw) * ah, cam.f[1] + Math.sin(cam.yaw) * ah, cam.f[2]]; let c = { f: fw, yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist, fov: 50, b: cam.f };
      if (st.intro) { st.intro.t += dt; const u = st.intro.t / st.intro.d; if (u >= 1) { st.intro = null; ui.ready(); } else { const e = io(u), q = worldOf(st.C.cup), A = { f: [q[0], q[1], q[2] + 0.4], yaw: cam.yaw + 0.85, pitch: 0.86, dist: 10 }; c = blend(A, c, e); } }
      st.wide += (st.wideTo - st.wide) * (1 - Math.exp(-dt * 3.1)); if (Math.abs(st.wide - st.wideTo) < 0.002) st.wide = st.wideTo; if (st.wide > 0) { st.orb = (st.orb || 0) + (st.drag ? 0 : dt * 0.035); c = blend(c, wideCam(), io(st.wide)); }
      st.kick *= Math.exp(-dt * 9); c.eye = eyeOf(c); const q = st.C.def.cam; if (st.inside && q && st.wide < 0.02) { // داخل الأماكن المغلقة: الكاميرا في وسط المكان وأعلى من الكرة، فلا يحجبها جدار ولا رف
        const o = worldOf([q.x, q.y, 0]), e = c.eye, dx = e[0] - o[0], dy = e[1] - o[1], r = Math.hypot(dx, dy) || 1, k2 = Math.min(1, q.r / r); c.eye = [o[0] + dx * k2, o[1] + dy * k2, Math.max(e[2], cam.f[2] + (q.up || 1.8))]; if (!st.ein || V.len(V.sub(st.ein, c.eye)) > 6) st.ein = c.eye; else st.ein = V.mix(st.ein, c.eye, 1 - Math.exp(-dt * 6)); c.eye = st.ein; } else st.ein = null;
      st.vyaw = Math.atan2(c.f[1] - c.eye[1], c.f[0] - c.eye[0]); return c;
    }
    const wideCam = () => { const w = view.S.D.wide || {}, po = canvas.clientWidth < canvas.clientHeight; return { f: w.f || [0, -1.5, -0.5], yaw: (w.yaw === undefined ? 1.15 : w.yaw) + (st.orb || 0), pitch: st.wp === undefined ? 0.66 : st.wp, dist: (w.dist || 74) * (po ? 1.62 : 1) * (st.wz || 1), fov: 36 }; };
    const blend = (a, b, t) => ({ f: V.mix(a.f, b.f, t), yaw: a.yaw + wrapA(b.yaw - a.yaw) * t, pitch: mix(a.pitch, b.pitch, t), dist: Math.exp(mix(Math.log(a.dist), Math.log(b.dist), t)), fov: mix(a.fov || 50, b.fov || 50, t) });
    const eyeOf = (c) => [c.f[0] - Math.cos(c.yaw) * Math.cos(c.pitch) * c.dist, c.f[1] - Math.sin(c.yaw) * Math.cos(c.pitch) * c.dist, c.f[2] + Math.sin(c.pitch) * c.dist];
    function wide(v, auto) { st.wideTo = v ? 1 : 0; st.auto = auto; if (v) { st.orb = 0; st.wz = 1; st.wp = undefined; st.aim = null; st.ses.aim(null); } ui.wide(v); }

    /* ---------- التصويب باللمس ---------- */
    const ptr = new Map(); let g = null;
    function down(e) {
      if (!st.on || e.button > 0) return; window.Snd.unlock(); canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (st.intro && st.intro.t > 0.3 && st.intro.t < st.intro.d - 0.4) { st.intro.t = st.intro.d - 0.4; if (st.ses.skip) st.ses.skip(400); }
      if (ptr.size === 2) { if (st.aim) { st.aim = null; st.ses.aim(null); } const [a, b] = [...ptr.values()]; g = { k: 'two', d: Math.hypot(a[0] - b[0], a[1] - b[1]), a: Math.atan2(a[1] - b[1], a[0] - b[0]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; return; }
      const i = canHit(), r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (i >= 0) { const s = view.project(worldOf(ballAt(i))); if (s && Math.hypot(s[0] - x, s[1] - y) < Math.max(86, r.height * 0.13)) { g = { k: 'aim', i, x: e.clientX, y: e.clientY, yaw: st.vyaw === undefined ? cam.yaw : st.vyaw }; ui.aiming(true); return; } }
      g = { k: 'orb', x: e.clientX, y: e.clientY, m: 0, t: performance.now() };
    }
    function move(e) {
      if (!ptr.has(e.pointerId)) return; ptr.set(e.pointerId, [e.clientX, e.clientY]); if (!g) return;
      if (g.k === 'two' && ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), n = Math.atan2(a[1] - b[1], a[0] - b[0]), y = (a[1] + b[1]) / 2; if (st.wideTo) { st.wz = clamp((st.wz || 1) * g.d / d, 0.35, 1.25); st.orb = (st.orb || 0) + wrapA(n - g.a); } else { cam.dd = clamp(cam.dd * g.d / d, 1.8, 11); cam.dy += wrapA(n - g.a); cam.dp = clamp(cam.dp + (y - g.y) * 0.004, 0.16, 1.35); cam.free = 1; } g.d = d; g.a = n; g.y = y; return; }
      if (g.k === 'aim') { const dx = e.clientX - g.x, dy = e.clientY - g.y, l = Math.hypot(dx, dy), max = Math.min(canvas.clientHeight * 0.27, canvas.clientWidth * 0.52, 240); if (l < 16) { if (st.aim) { st.aim = null; st.ses.aim(null); ui.power(null); } return; } const ang = g.yaw + Math.atan2(dx, dy); setAim(g.i, ang - rotW(), clamp((l - 12) / (max - 12))); return; }
      if (g.k === 'orb') { const dx = e.clientX - g.x, dy = e.clientY - g.y; g.m += Math.abs(dx) + Math.abs(dy); g.x = e.clientX; g.y = e.clientY; if (g.m < 6) return; st.drag = true; if (st.wideTo) { st.orb = (st.orb || 0) - dx * 0.006; st.wp = clamp((st.wp === undefined ? 0.66 : st.wp) + dy * 0.004, 0.2, 1.45); } else { cam.dy -= dx * 0.0062; cam.dp = clamp(cam.dp + dy * 0.004, 0.16, 1.35); cam.free = 1; } }
    }
    function up(e) {
      if (!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId); st.drag = false; const q = g; if (ptr.size) { g = null; return; } g = null; if (!q) return;
      if (q.k === 'aim') { ui.aiming(false); const a = st.aim; st.aim = null; ui.power(null); if (a && e.type === 'pointerup') shoot(a); else st.ses.aim(null); }
      else if (q.k === 'orb' && q.m < 8 && performance.now() - q.t < 350) tapAt(e);
    }
    function tapAt(e) { if (st.wideTo > 0.5) { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = 60, w = -1; st.H.order.forEach((_, i) => { if (st.H.G.fin[i]) return; const s = view.project(worldOf(ballAt(i))); if (s) { const d = Math.hypot(s[0] - x, s[1] - y); if (d < best) { best = d; w = i; } } }); if (w >= 0) watch(w); } }
    function setAim(i, ang, p) { const a = ((Math.round(ang / TAU * 16384) % 16384) + 16384) % 16384, w = Math.round(60 + p * 940); if (st.aim && st.aim.a === a && st.aim.w === w) return; const was = st.aim ? Math.floor(st.aim.w / 100) : -1; st.aim = { i, a, w }; if (Math.floor(w / 100) !== was && was >= 0 && navigator.vibrate) navigator.vibrate(4); ui.power(w / 1000); st.ses.aim(a, w); }
    function shoot(a) { const H = st.H; if (!H.can(a.i)) return; const p = H.order[a.i], n = st.ses.next(p), e = { p, n, t: H.sim.tick, a: a.a, w: a.w }; H.add(e); st.ses.send(e); st.ses.aim(null); if (navigator.vibrate) navigator.vibrate(12); }
    // لوحة المفاتيح: الأسهم للتوجيه والقوة، والمسافة للضرب
    function key(e) { if (!st.on || /input|textarea|select/i.test(e.target.tagName)) return; const i = canHit(); if (i < 0) return; const K = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (K) { const a = st.aim || { a: ((Math.round(((st.vyaw === undefined ? cam.yaw : st.vyaw) - rotW()) / TAU * 16384) % 16384) + 16384) % 16384, w: 400 }; setAim(i, (a.a + K[0] * (e.shiftKey ? 180 : 45)) / 16384 * TAU, clamp((a.w - 60) / 940 + K[1] * 0.03)); e.preventDefault(); } else if ((e.key === ' ' || e.key === 'Enter') && st.aim) { const a = st.aim; st.aim = null; ui.power(null); shoot(a); e.preventDefault(); } else if (e.key === 'Escape' && st.aim) { st.aim = null; ui.power(null); } }
    canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('wheel', (e) => { if (!st.on) return; e.preventDefault(); if (st.wideTo) st.wz = clamp((st.wz || 1) * (1 + e.deltaY * 0.001), 0.35, 1.25); else cam.dd = clamp(cam.dd * (1 + e.deltaY * 0.001), 1.8, 11); }, { passive: false }); addEventListener('keydown', key); canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    /* ---------- مسار الضربة المتوقع: نجرّبها في نسخة جانبية من الفيزياء ---------- */
    function path(a) {
      const G = st.ghost; G.load(st.H.sim.save()); G.strike(a.i, a.a, a.w); const b = G.balls[a.i], P = [[b.x, b.y, b.z]], pv = { x: b.vx, y: b.vy }; let hits = 0, len = 0, max = 2.2 + a.w / 1000 * 3.4; for (let k = 0; k < 100 && len < max; k++) { G.step(); if (b.m !== 1) break; const q = P[P.length - 1], d = Math.hypot(b.x - q[0], b.y - q[1], b.z - q[2]); const l = Math.hypot(b.vx, b.vy), dot = l > 0.05 ? (b.vx * pv.x + b.vy * pv.y) / (l * (Math.hypot(pv.x, pv.y) || 1)) : 1; if (dot < 0.94) { hits++; max = Math.min(max, len + 1.1); } pv.x = b.vx; pv.y = b.vy; if (d > 0.09) { P.push([b.x, b.y, b.z]); len += d; } if (b.rest > 2) break; } G.ev.length = 0; return P.map((p) => { const w = worldOf(p); w[2] -= R - 0.02; return w; });
    }

    /* ---------- الرسم ---------- */
    const col = (w) => (w < 0.5 ? V.mix([0.1, 0.75, 0.7], [1, 0.75, 0.2], w * 2) : V.mix([1, 0.75, 0.2], [0.95, 0.25, 0.18], w * 2 - 1));
    function aimFx(i, a, alpha) { const p = worldOf(ballAt(i)), f = [p[0], p[1], p[2] - R + 0.015], w = a.w / 1000, c = col(w); const pt = path(a); fx.ribbon(pt, 0.115, [1, 1, 1], 0.55 * alpha, 0); fx.ribbon(pt.map((q) => [q[0], q[1], q[2] + 0.004]), 0.075, [0.05, 0.2, 0.5], 0.95 * alpha, 2); const y = a.a / 16384 * TAU + rotW(), d = [Math.cos(y), Math.sin(y), 0], n = [-d[1], d[0], 0], L = 0.35 + w * 1.25, q = (u, v) => [f[0] - d[0] * u + n[0] * v, f[1] - d[1] * u + n[1] * v, f[2]]; fx.quad(q(0.16, 0.02), q(0.16, -0.02), q(L, -0.02 - w * 0.13), q(L, 0.02 + w * 0.13), c, 0.85 * alpha, 0); fx.disc(f, 0.24, c, 0.9 * alpha, 3); }
    function draw(c, dt) {
      const H = st.H, C = st.C, s = H.sim, tau = Math.max(0, s.tick - 1 + st.al), eye = c.eye || eyeOf(c), up = [0, 0, 1], n = H.n, poses = C.movers.map((m) => S.pose(m, tau, s.S, new Float64Array(12))), balls = [], wideE = io(st.wide); fx.clear();
      const cupW = worldOf(C.cup), sj = subject();
      for (let i = 0; i < n; i++) { const b = s.balls[i], h = st.hid[i], pl = st.ses.players[H.order[i]], o = st.off[i], f = Math.exp(-dt * 9); o[0] *= f; o[1] *= f; o[2] *= f; let p = ballAt(i), k = 1, show = false; const age = st.t - h.t, mineTee = b.m === 0 && !H.G.fin[i] && (H.all ? st.ses.mine(i) : false);
        if (b.m === 1 || mineTee) { show = true; if (h.t && age < 0.3 && H.G.go[i]) k = back(age / 0.3); } else if (b.m === 2 && age < 0.5) { show = true; const u = clamp(age / 0.28); p = [mix(p[0], C.cup[0], u), mix(p[1], C.cup[1], u), mix(p[2], C.cup[2] - 0.24, u * u)]; } else if (b.m === 3 && age < 0.25 && b.why !== 3) { show = true; p[2] -= age * 2.2; k = 1 - age * 2; }
        if (!show || isIn(p) !== st.inside) continue; const w = worldOf(p), big = 1 + wideE * 9; if (wideE > 0.02) w[2] += (big - 1) * 0.1; balls.push({ p: w, r: st.rot[i], c: hex(pl.c), d: pl.d, k: 0.1 * k * big, i }); fx.disc([w[0], w[1], w[2] - 0.1 * big + 0.012], 0.17 * big, [0.25, 0.12, 0.05], 0.34 * (1 - wideE * 0.5), 5); }
      // دوره الآن: حلقة تنبض حول كرته
      const m = canHit(); if (m >= 0 && !st.aim) { const p = worldOf(ballAt(m)), u = (st.t * 0.9) % 1; fx.disc([p[0], p[1], p[2] - R + 0.014], 0.2 + u * 0.3, [1, 1, 1], (1 - u) * 0.8, 3); fx.disc([p[0], p[1], p[2] - R + 0.013], 0.2, hex(st.ses.players[H.order[m]].c), 0.9, 3); }
      if (st.aim) aimFx(st.aim.i, st.aim, 1); else if (!H.all && H.G.ph === 'aim' && st.remote.a !== undefined && st.remote.p === H.order[H.G.cur]) aimFx(H.G.cur, st.remote, 0.8); else if (H.all && st.remote.a !== undefined && st.watch >= 0 && st.remote.p === H.order[st.watch] && H.can(st.watch)) aimFx(st.watch, st.remote, 0.8);
      // ما سيتغيّر بعد الضربة: شبح القطعة في مكانها القادم
      const ghosts = []; if (C.K > 1 && H.G.ph !== 'over' && (H.all || H.G.ph === 'aim') && st.wide < 0.5) { const u = H.upcoming(), S2 = { k: u, from: u, t0: -9999 }, near = H.all ? clamp(1.6 - (H.sim.S.t0 + (H.o.clock || 480) - s.tick) / 180, 0.35, 1) : 1, br = 0.62 + 0.38 * Math.sin(st.t * 3.2); C.movers.forEach((mv, i) => { if (!mv.state) return; const q = S.pose(mv, tau, S2, new Float64Array(12)); let d = 0; for (let k = 0; k < 12; k++) d += Math.abs(q[k] - poses[i][k]); if (d > 0.05) { if (mv.hint) { const h = mv.hint.map(([x, y]) => worldOf([q[0] * x + q[1] * y + q[9], q[3] * x + q[4] * y + q[10], (mv.hz || 0.17) + q[11]])), al = (st.aim ? 1 : 0.55 + 0.45 * br) * near; fx.quad(...h, [0.1, 0.8, 0.95], 0.26 * al, 0); fx.ribbon([...h, h[0]], 0.17, [1, 1, 1], 0.85 * al, 0); fx.ribbon([...h, h[0]].map((p) => [p[0], p[1], p[2] + 0.004]), 0.1, [0.04, 0.6, 0.78], al, 0); } else ghosts.push({ i, m: q, c: [0.1, 0.85, 1, (st.aim ? 1 : 0.6 + 0.4 * br) * near] }); arrow(mv, poses[i], q, near, eye); } }); }
      flows(tau, eye);
      for (const q of C.gates) { if (isIn([q.x]) !== st.inside || !q.face) continue; const p = worldOf([q.x + q.face[0] * 0.14, q.y + q.face[1] * 0.14, q.z]), nn = M.pt(M.place([0, 0, 0], rotW()), q.face).slice(0, 3); fx.disc(p, q.gr || 0.34, q.col || [1, 0.8, 0.35], 0.85, 4, nn); fx.sprite(p, 0.75, q.col || [1, 0.75, 0.35], 0.28 + 0.08 * Math.sin(st.t * 3), eye, 5); }
      for (let i = st.parts.length - 1; i >= 0; i--) { const q = st.parts[i]; q.t += dt; if (q.t > q.l) { st.parts.splice(i, 1); continue; } q.v[2] -= q.g * dt; q.v = V.mul(q.v, q.dr); q.p = V.add(q.p, V.mul(q.v, dt)); const u = q.t / q.l, al = (1 - u) * (q.k === 3 ? 0.8 : 1), sz = q.gs ? q.s + q.gs * ease(u) : q.s; if (q.flat) fx.disc(q.p, sz, q.c, al, q.k); else if (q.tw) { const a = q.t * q.tw, x = Math.cos(a) * sz, y = Math.sin(a) * sz, z = Math.cos(a * 1.3) * sz * 0.8; fx.quad([q.p[0] - x, q.p[1] - y, q.p[2] - z], [q.p[0] + y * 0.6, q.p[1] - x * 0.6, q.p[2]], [q.p[0] + x, q.p[1] + y, q.p[2] + z], [q.p[0] - y * 0.6, q.p[1] + x * 0.6, q.p[2]], q.c, al, 0); } else fx.sprite(q.p, sz, q.c, al * 0.9, eye, 1); }
      if (st.birds) birds(dt, eye);
      // العَلَم: يرتفع إذا اقتربت الكرة
      const near = balls.some((b) => Math.hypot(b.p[0] - cupW[0], b.p[1] - cupW[1]) < 1.1 && Math.abs(b.p[2] - cupW[2]) < 0.6); st.fl = mix(st.fl || 0, near && st.wide < 0.3 ? 1 : 0, 1 - Math.exp(-dt * 6)); const fk = 1 + wideE * 2.4, props = isIn(C.cup) === st.inside ? [['flag', M.place([cupW[0], cupW[1], cupW[2] - 0.25 + st.fl * 1.1], 2.2 + 0.06 * Math.sin(st.t * 1.6), fk)]] : [];
      if (st.kick > 0.02) { eye[2] += Math.sin(st.t * 60) * 0.012 * st.kick; }
      const f = { t: st.t, hole: st.i, inside: st.inside && st.wide < 0.5, eye, at: c.f, fov: c.fov, up, poses, others: othersOf, pools: poolsOf, balls, ghosts, fx, focus: balls.length ? (balls.find((b) => b.i === sj) || balls[0]).p : c.f, wide: st.wide > 0.25, props, cut: st.wide < 0.2 && !st.intro ? [cam.f[0], cam.f[1], cam.f[2] - 0.18, 1] : null }; view.draw(f); st.frame = f; ui.labels(balls, view, st);
      const b = s.balls[sj]; window.Snd.roll(b.m === 1 && b.g ? Math.hypot(b.vx, b.vy) : 0, 0);
    }
    /* ما لا شكل له: الهواء، والسيور، والماء القادم */
    function flows(tau, eye) {
      const C = st.C, H = st.H, s = H.sim, nx = C.K > 1 && H.G.ph !== 'over' && (H.all || H.G.ph === 'aim') && st.wide < 0.5 ? { k: H.upcoming(), from: H.upcoming(), t0: -9999 } : null, f0 = (v, Q) => (v === undefined ? 1 : S.val(v, tau, Q)), pulse = 0.62 + 0.38 * Math.sin(st.t * 3.2), CY = [0.05, 0.62, 0.78];
      for (const w of C.winds) { const P = w.poly || [], x0 = Math.min(...P.map((p) => p[0])), x1 = Math.max(...P.map((p) => p[0])), y0 = Math.min(...P.map((p) => p[1])), y1 = Math.max(...P.map((p) => p[1])); if (isIn([x0]) !== st.inside) continue; const f = f0(w.on, s.S), l = Math.hypot(w.a[0], w.a[1]) || 1, d = [w.a[0] / l * Math.sign(f || 1), w.a[1] / l * Math.sign(f || 1)], L = Math.abs(d[0]) * (x1 - x0) + Math.abs(d[1]) * (y1 - y0), W = Math.abs(d[1]) * (x1 - x0) + Math.abs(d[0]) * (y1 - y0), c = [(x0 + x1) / 2, (y0 + y1) / 2], lz = w.lz || 0;
        if (Math.abs(f) > 0.05) for (let i = 0; i < 16; i++) { const h = (i * 0.618) % 1, u = (st.t * 0.42 * (0.8 + (i % 5) * 0.1) + i * 0.377) % 1, v = (h - 0.5) * W * 0.9, z = lz + 0.12 + ((i * 0.37) % 1) * 0.55, a = (u - 0.5) * L, len = 0.75, wv = (k) => Math.sin(st.t * 3 + i + k * 3) * 0.05, pt = (k) => { const q = a - len * k; return worldOf([c[0] + d[0] * q - d[1] * (v + wv(k)), c[1] + d[1] * q + d[0] * (v + wv(k)), z]); }; fx.ribbon([pt(1), pt(0.66), pt(0.33), pt(0)], 0.05, [1, 1, 1], 0.55 * Math.abs(f) * Math.sin(Math.PI * u), 0); }
        const g = nx ? f0(w.on, nx) : f; if (nx && Math.abs(g - f) > 0.1) { const e = Math.sign(g) || 0, D = [w.a[0] / l * e, w.a[1] / l * e]; if (e) head(Array.from({ length: 9 }, (_, k) => worldOf([c[0] + D[0] * (k / 8 - 0.5) * 2.2, c[1] + D[1] * (k / 8 - 0.5) * 2.2, lz + 0.5])), 0.75 * pulse + 0.2, eye, 0.24, [0, 0, 1]); else fx.disc(worldOf([c[0], c[1], lz + 0.45]), 0.34, CY, 0.8 * pulse, 3); } }
      C.belts.forEach((b, i) => { const a = b.art || (b.art = C.art.filter((q) => q.skin === 'belt')[i]); if (!a) return; const f = f0(b.on, s.S), l = Math.hypot(b.v[0], b.v[1]), d = [b.v[0] / l, b.v[1] / l], Z = a.z, zf = (x, y) => (Z.z || 0) + (Z.gx || 0) * (x - (Z.x || 0)) + (Z.gy || 0) * (y - (Z.y || 0)) + 0.012, X = a.pts.map((p) => p[0] * d[0] + p[1] * d[1]), Y = a.pts.map((p) => -p[0] * d[1] + p[1] * d[0]), u0 = Math.min(...X), u1 = Math.max(...X), v0 = Math.min(...Y), v1 = Math.max(...Y), at = (u, v) => { const x = d[0] * u - d[1] * v, y = d[1] * u + d[0] * v; return worldOf([x, y, zf(x, y)]); }, gap = 0.55, m = (v0 + v1) / 2, h = (v1 - v0) / 2 - 0.08; st.belt = st.belt || {}; const ph = (st.belt[i] = (((st.belt[i] || 0) + f * l * (st.dt || 0)) % gap + gap) % gap), e = f < 0 ? -1 : 1;
        const chev = (u, c, al, k) => { const tip = at(u + 0.17 * e * k, m); fx.quad(at(u, m - h), at(u - 0.12 * e, m - h), V.add(tip, V.sub(at(u - 0.12 * e, m), at(u, m))), tip, c, al, 0); fx.quad(at(u, m + h), at(u - 0.12 * e, m + h), V.add(tip, V.sub(at(u - 0.12 * e, m), at(u, m))), tip, c, al, 0); }; for (let u = u0 + ph; u < u1; u += gap) { const al = Math.min(1, (u - u0) * 4, (u1 - u) * 4); if (al > 0.05) chev(u, [0.99, 0.75, 0.22], 0.9 * al, 1); }
        const g = nx ? f0(b.on, nx) : f; if (nx && Math.sign(g) !== Math.sign(f)) { const q = Math.sign(g); head(Array.from({ length: 9 }, (_, k) => { const w = at((u0 + u1) / 2 + q * (k / 8 - 0.5) * 1.8, m); w[2] += 0.16; return w; }), 0.75 * pulse + 0.2, eye, 0.24, [0, 0, 1]); } });
      if (nx) C.pools.forEach((p) => { if (typeof p.z === 'number') return; const a = S.val(p.z, tau, s.S), b = S.val(p.z, tau, nx); if (Math.abs(a - b) < 0.05) return; const up = b > a, P = p.poly || Array.from({ length: 20 }, (_, k) => [p.x + p.r * Math.cos(k * 0.314), p.y + p.r * Math.sin(k * 0.314)]), n = P.length, c = P.reduce((q, v) => [q[0] + v[0] / n, q[1] + v[1] / n], [0, 0]), z = Math.max(a, b, p.lo === undefined ? -9 : p.lo) + 0.03, al = pulse * (st.aim ? 1 : 0.85); if (up) for (let k = 0; k < n; k++) { const q = P[k], r = P[(k + 1) % n]; fx.quad(worldOf([c[0], c[1], z]), worldOf([q[0], q[1], z]), worldOf([r[0], r[1], z]), worldOf([c[0], c[1], z]), [0.1, 0.75, 0.95], 0.34 * al, 0); }
        const L = [...P, P[0]].map((q) => worldOf([c[0] + (q[0] - c[0]) * 0.96, c[1] + (q[1] - c[1]) * 0.96, z])); fx.ribbon(L, 0.1, up ? CY : [1, 1, 1], 0.9 * al, up ? 0 : 2); const R0 = [c[0], c[1]]; head(Array.from({ length: 6 }, (_, k) => worldOf([R0[0] + (p.hx || 0), R0[1] + (p.hy || 0), z + 0.12 + (up ? k / 5 : 1 - k / 5) * 0.62])), 0.95 * al, eye, 0.17); });
    }
    // سهم يبيّن إلى أين ستتحرك القطعة: مستقيم لما ينزاح، وقوس لما يلف
    function arrow(mv, a, b, al, eye) {
      const ap = (q, p) => [q[0] * p[0] + q[1] * p[1] + q[2] * p[2] + q[9], q[3] * p[0] + q[4] * p[1] + q[5] * p[2] + q[10], q[6] * p[0] + q[7] * p[1] + q[8] * p[2] + q[11]], B = mv.box.map((v, i) => v + (i < 3 ? R : -R)), c = [(B[0] + B[3]) / 2, (B[1] + B[4]) / 2, (B[2] + B[5]) / 2], C0 = ap(a, c), C1 = ap(b, c), turn = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) + Math.abs(a[8] - b[8]) > 0.05; if (isIn(C0) !== st.inside) return; let P = [];
      if (!turn) { const d = V.sub(C1, C0), l = V.len(d); if (l < 0.12) return; const up = Math.abs(d[2]) > l * 0.7, o = up ? [0, 0, 0] : [0, 0, B[5] - c[2] + 0.12]; for (let k = 0; k <= 10; k++) P.push(V.add(V.add(C0, o), V.mul(d, k / 10 * Math.max(1, 0.55 / l)))); }
      else { const pv = mv.piv || [0, 0, 0], r = Math.max(0.6, Math.min(3.1, Math.hypot(B[3] - B[0], B[4] - B[1]) * 0.33)), ax = Math.abs(a[8] - b[8]) < 0.02, w = Math.atan2(b[3], b[0]) - Math.atan2(a[3], a[0]), an = wrapA(w); if (!ax || Math.abs(an) < 0.05) return; for (const s0 of [0, Math.PI]) { const Q = []; for (let k = 0; k <= 16; k++) { const t = Math.PI / 2 + s0 + an * k / 16; Q.push(worldOf([pv[0] + r * Math.cos(t), pv[1] + r * Math.sin(t), Math.max(C0[2], B[5]) + 0.06])); } head(Q, al, eye, 0.2, [0, 0, 1]); } return; }
      head(P.map(worldOf), al, eye, 0.12);
    }
    function head(P, al, eye, w, nr) { // جسم السهم ورأسه، يواجه الكاميرا
      const C = [0.05, 0.62, 0.78], W = [1, 1, 1], fl = (st.t * 0.9) % 1, nn = (i) => { const d = V.norm(V.sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])); return V.norm(V.cross(d, nr || V.sub(eye, P[i]))); }, L = P.length - 1; for (const [k, c, a] of [[1.55, W, 0.9], [1, C, 1]]) { for (let i = 0; i < L - 1; i++) { const s0 = nn(i), s1 = nn(i + 1), q = w * 0.5 * k, u = i / L, g = a * al * (0.45 + 0.55 * (1 - Math.abs(u - fl))); fx.quad(V.add(P[i], V.mul(s0, q)), V.add(P[i], V.mul(s0, -q)), V.add(P[i + 1], V.mul(s1, -q)), V.add(P[i + 1], V.mul(s1, q)), c, g, 0); } const s = nn(L - 1), q = w * 1.25 * (k > 1 ? 1.28 : 1), e = V.sub(P[L], P[L - 1]), t = V.add(P[L - 1], V.mul(V.norm(e), w * (k > 1 ? 2.35 : 2))), bk = V.sub(P[L - 1], V.mul(V.norm(e), k > 1 ? w * 0.16 : 0)); fx.quad(V.add(bk, V.mul(s, q)), V.add(bk, V.mul(s, -q)), t, t, c, a * al, 0); }
    }
    function birds(dt, eye) { const B = st.birds; B.t += dt; if (B.t > 9) { st.birds = null; return; } for (const b of B.b) { const t = (B.t - b.d) * b.k; if (t < 0) continue; const u = clamp(t / 1.6), a = b.a + t * 0.95, e = ease(u), z = B.c[2] + mix(0, b.h + Math.sin(t * 1.3 + b.a) * 0.6, e) + Math.max(0, t - 6) * 3, r = b.r * e + Math.max(0, t - 6) * 5, x = B.c[0] + mix(b.x, 0, e) + Math.cos(a) * r, y = B.c[1] + mix(b.y, 0, e) + Math.sin(a) * r, d = [-Math.sin(a), Math.cos(a), 0.15 * (1 - e)], s = [Math.cos(a), Math.sin(a), 0], fl = Math.sin(t * b.f) * 0.75, w = b.s * 0.42, p = [x, y, z], al = clamp((9 - B.t) * 1.5), T = V.add(p, V.mul(d, w * 0.9)), K = V.add(p, V.mul(d, -w * 0.8)); for (const q of [1, -1]) { const W = [p[0] + s[0] * w * 1.5 * q * Math.cos(fl), p[1] + s[1] * w * 1.5 * q * Math.cos(fl), p[2] + Math.sin(fl) * w * 1.5], sh = 0.82 + 0.18 * Math.sin(fl * q); fx.quad(T, W, W, V.add(p, V.mul(d, -w * 0.35)), [sh, sh, sh * 0.98], al, 0); } fx.quad(T, V.add(p, V.mul(s, w * 0.17)), K, V.add(p, V.mul(s, -w * 0.17)), [1, 1, 0.98], al, 0); } }
    // حفر العالم الأخرى تتحرك في الخلفية بحالتها الأولى
    const S00 = { k: 0, from: 0, t0: -9999 }, cc = (h) => { const w = view.S.wid; if (st.cw !== w) { st.cw = w; st.others = {}; } return st.others[h] || (st.others[h] = window.Course.compile(view.S.D.holes[h])); };
    function poolsOf(h) { const C = st.on && h === st.i ? st.C : cc(h); if (!view.S.pl[h]) view.pools(h, C); const cur = st.on && h === st.i && st.H; return C.pools.map((p) => S.val(p.z, cur ? Math.max(0, st.H.sim.tick - 1 + st.al) : 0, cur ? st.H.sim.S : S00)); }
    function othersOf(h) { const q = cc(h), S0 = { k: 0, from: 0, t0: -9999 }; return q.movers.map((m) => S.pose(m, st.t * TPS, S0, new Float64Array(12))); }

    /* ---------- الحلقة ---------- */
    function frame(ts) {
      requestAnimationFrame(frame); ui.frame(st); const dt = st.last ? Math.min(0.1, (ts - st.last) / 1000) : 0.016; if (st.last) view.pace(ts - st.last); st.last = ts; if (document.hidden) return; st.t += dt; st.dt = dt;
      if (st.title) { titleFrame(dt); return; } if (!st.on || !st.H) return; advance(); draw(camera(dt), dt); ui.tick(st);
    }
    // خلفية البداية: العالم على طاولته يدور ببطء
    function titleFrame() { if (!view.S.D || !view.S.H) return; st.orb = (st.orb || 0) + st.dt * 0.05; const w = wideCam(), k = st.title.k || 0.62; w.dist *= k; w.pitch = 0.5; fx.clear(); if (st.birds) birds(st.dt, eyeOf(w)); view.draw({ t: st.t, hole: 0, inside: false, eye: eyeOf(w), at: [w.f[0], w.f[1], w.f[2] + (st.title.up || 0)], fov: 36, wide: true, poses: othersOf(0), others: othersOf, pools: poolsOf, balls: [], ghosts: [], fx, props: [] }); }
    function title(o) { st.title = o; st.on = false; if (o) { st.orb = o.orb || 0; } }
    function watch(i) { st.watch = i; st.auto = true; const b = st.H.sim.balls[i]; aimYaw([b.x, b.y, b.z]); wide(false); ui.watching(i); }
    function remote(p, a, w) { st.remote = a === null || a === undefined ? {} : { p, a, w }; }
    // ضربة وصلت من الشبكة: إن سبقت ما عرضناه نعيد الحساب، وتنزلق الكرة إلى مكانها بنعومة
    function incoming(e) { const H = st.H; if (!H) return; const was = H.order.map((_, i) => ballAt(i)), r = H.add(e); if (r === 'late') { snap(); st.prev = st.cur.map((p) => p.slice()); events(); H.order.forEach((_, i) => { const n = ballAt(i), d = V.sub(was[i], n); st.off[i] = V.len(d) < 3.5 ? V.add(st.off[i], d) : [0, 0, 0]; }); } }
    function stop() { st.on = false; window.Snd.roll(0); }
    requestAnimationFrame(frame);
    return { st, cam, hole, wide, watch, title, remote, incoming, stop, canHit, subject, flock, mineNow, shoot, setAim, worldOf, ballAt, aimYaw };
  }
  return { create };
})();
