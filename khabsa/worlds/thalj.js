/* =========================================================
   خبصة | ثلج مويه (لمسة التجميد)
   قرية حجرية في رجال ألمع بعسير. فريق الثلج يجمّد من يلمسه، ولمسة صاحبك من فريق المويه تفكّك.
   إن تجمّد كل فريق المويه فاز الثلج، وإن بقي واحد حرًّا حتى آخر الوقت فازت المويه.
     w = { id اللامس, to, z: 1 جمّد | 2 فكّ, t }
     f = { o, n عدد من جمّدهم أو فكّهم, t وقت تجمّده, d: 0 مويه حر، 1 ثلج، 2 مويه متجمّد }
   ========================================================= */
(() => {
  'use strict';
  const { cl, pick, buzz } = Realm, HEAD = 5000, SAFE = 3000, TOUCH = 1.75, SELF = 4500, LONE = 3, PACE = [0, 0, 6, 5.75, 6.35, 6.6, 6.9, 6.5, 6.75, 6.75, 6.35], DASH = 950, REST = 5200;
  const size = (n) => (n <= 3 ? 24 : n <= 5 ? 29 : n <= 7 ? 34 : 40), time = (n) => HEAD + (n <= 3 ? 75000 : n <= 5 ? 95000 : n <= 7 ? 110000 : 125000), ICE = (n) => (n <= 6 ? 1 : n <= 9 ? 2 : 3);
  // الثلج يدور على اللاعبين كل جولة
  const icy = (s) => (s.r + s.gm) % 2; // وضع الفرق: فريق ثلج وفريق مويه، ويتبادلان كل جولة
  const ices = (s) => { if (Core.vs(s)) return Core.actOf(s).filter((i) => Core.side(s, i) === icy(s)); const l = Core.shuffle(Core.actOf(s).slice().sort(), Core.rng(s.seed + 'ice' + s.gm)), k = ICE(l.length), i = s.r + (s.duel ? s.duel.i : 0); return [...Array(k)].map((_, j) => l[(i * k + j) % l.length]); };

  /* السجل → الحال. fr وقت التجمّد (أو غائب)، safe آخر فكّ */
  function replay(s, W, t = 1e12) {
    const l = Core.actOf(s), I = ices(s), st = { ice: {}, fr: {}, safe: {}, n: {}, sum: {}, hit: {}, by: {}, over: 0 }, w = l.filter((i) => !I.includes(i)), lone = st.lone = w.length === 1; l.forEach((i) => { st.n[i] = 0; st.sum[i] = 0; st.hit[i] = 0; }); I.forEach((i) => { st.ice[i] = 1; });
    const melt = (i, T) => { st.sum[i] += T - st.fr[i]; delete st.fr[i]; st.safe[i] = T; };
    for (const e of W) { if (st.over || e.t < HEAD || !(e.to in st.n) || !(e.id in st.n) || st.ice[e.to]) continue; if (lone && st.fr[e.to] !== undefined && e.t >= st.fr[e.to] + SELF) melt(e.to, st.fr[e.to] + SELF);
      if (e.z === 1) { if (!st.ice[e.id] || st.fr[e.to] !== undefined || (st.safe[e.to] !== undefined && e.t < st.safe[e.to] + SAFE)) continue; st.fr[e.to] = e.t; st.by[e.to] = e.id; st.hit[e.to]++; st.n[e.id]++; if (lone ? st.hit[e.to] >= LONE : w.every((i) => st.fr[i] !== undefined)) st.over = e.t; }
      else if (!st.ice[e.id] && st.fr[e.id] === undefined && st.fr[e.to] !== undefined && e.to !== e.id && e.t > st.fr[e.to] + 250) { melt(e.to, e.t); st.by[e.to] = e.id; st.n[e.id]++; } }
    if (lone && !st.over && st.fr[w[0]] !== undefined && t >= st.fr[w[0]] + SELF) melt(w[0], st.fr[w[0]] + SELF);
    st.w = w; st.free = w.filter((i) => st.fr[i] === undefined).length; return st;
  }

  /* ---------- القرية ---------- */
  const memo = {};
  // «thalj.1» في gs = سكن جامعة الإمام، وغيره القرية الحجرية
  const campus = (M) => M.env === window.Imam;
  function map(s) {
    if (Core.opt(s, 'thalj') === 1) return Imam.map(s.seed + s.gm, Imam.size(Core.actOf(s).length, false), false);
    const n = Core.actOf(s).length, key = s.seed + s.gm + n; if (memo[key]) return memo[key]; const S = size(n), r = Core.rng(key + 'v'), M = { S, solid: [], house: [], wall: [], pond: [], tree: [], rock: [], stall: [] }, C = (x, z, q, h) => M.solid.push({ x, z, r: q, h }), B = (x, z, w, d, h) => M.solid.push({ x, z, w, d, h });
    C(0, 0, 1.1, 1.4); // البئر في الوسط
    const G = 10.5, k = Math.floor((S - 5) / G); let q = Core.shuffle(['house', 'house', 'wall', 'house', 'pond', 'trees', 'house', 'wall', 'stall', 'rocks'], r), i = 0;
    for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) { if (!a && !b) continue; const x = a * G + (r() - .5) * 3, z = b * G + (r() - .5) * 3, t = q[i++ % q.length];
      if (t === 'house') { const w = 4 + r() * 1.4, d = 3.8 + r(), h = 5 + r() * 3, ry = [0, 1, 2, 3][r() * 4 | 0] * Math.PI / 2, sw = ry % Math.PI > 1; M.house.push({ x, z, w, d, h, ry }); B(x, z, (sw ? d : w) + .1, (sw ? w : d) + .1, h); if (r() < .5) { const o = (r() < .5 ? 1 : -1); M.tree.push({ x: x + o * 3.9, z: z + 2.4, s: .8 }); C(x + o * 3.9, z + 2.4, .4, 2); } }
      else if (t === 'wall') { const v = r() < .5, L = 6; const add = (p, u, l, vv) => { M.wall.push({ x: p, z: u, l, ry: vv ? Math.PI / 2 : 0 }); B(p, u, vv ? .7 : l, vv ? l : .7, 1.15); }; add(x, z, L, v); const e = r() < .5 ? 1 : -1; add(v ? x + e * 2 : x + e * 3, v ? z + e * 3 : z + e * 2, 4, !v); }
      else if (t === 'pond') { M.pond.push({ x, z, r: 2.4 }); C(x, z, 2.7, .6); }
      else if (t === 'trees') for (let j = 0; j < 4; j++) { const c = j * 1.57 + r(), p = x + Math.sin(c) * 2.7, u = z + Math.cos(c) * 2.7; M.tree.push({ x: p, z: u, s: .9 + r() * .4 }); C(p, u, .45, 3); }
      else if (t === 'rocks') for (let j = 0; j < 3; j++) { const c = j * 2.1 + r(), p = x + Math.sin(c) * 2.3, u = z + Math.cos(c) * 2.3, z2 = .8 + r() * .4; M.rock.push({ x: p, z: u, s: z2, ry: r() * 6 }); C(p, u, z2 * 1.2, 1.4); }
      else { M.stall.push({ x, z }); B(x, z, 3.6, 1.5, 1.3); } }
    Realm.index(M); return (memo[key] = M);
  }

  const frozen = (X, i) => X.st.fr[i] !== undefined, dashing = (X, i, t) => t - (X.mem['d' + i] === undefined ? -1e9 : X.mem['d' + i]) < DASH;
  const SAY = { ice: ['تثلّجت!', 'صرت آيسكريم!', 'برررد!'], free: ['ذاب الثلج!', 'كفو، فكّك!', 'اركض!'], me: ['ثلّجته!', 'خذ برد!', 'واحد في الثلاجة!'], save: ['فكّيته!', 'كفو يا مويه!', 'ما قصّرت!'] };
  // اللمس: يفحصه جهاز اللامس نفسه (أو القائد عن الآلي)
  function touch(X, id, B, t) {
    const st = X.st; if (st.over || t < HEAD || t > X.s.d || frozen(X, id)) return; const ice = st.ice[id];
    for (const i of st.w) { if (i === id) continue; const f = frozen(X, i); if (ice ? f || t < (st.safe[i] === undefined ? -1e9 : st.safe[i]) + SAFE + 60 : !f || t < st.fr[i] + 700) continue; const q = X.real(i), v = id === X.me ? X.at(i) : q; if (Math.hypot((q.x + v.x) / 2 - B.x, (q.z + v.z) / 2 - B.z) > TOUCH) continue; const k = 'e' + id + i; if (t - (X.mem[k] || -1e9) < 700) continue; X.mem[k] = t; X.send({ id, to: i, z: ice ? 1 : 2 }); return; }
  }

  // علامة الفريق على الشخصية، وقالب الثلج
  function dress(K, X) {
    const { T, C, box, cyl, ball, cone, at } = K;
    const ringM = (c) => { const m = new T.Mesh(new T.RingGeometry(.66, .92, 26), new T.MeshBasicMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.position.y = .06; return m; };
    X.make = (av, k) => { const g = K.hero(av), add = (o, x, y, z, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, 0, rz); g.add(o); }; if (k === 'ice') { add(ringM('#8FE3FF'), 0, .06, 0, -Math.PI / 2); [[-.62, 1.3, -.1, .8], [.62, 1.3, -.1, -.8], [-.3, 1.55, -.5, .35], [.3, 1.55, -.5, -.35], [0, 1.1, -.62, 0]].forEach(([x, y, z, q], i) => add(cone(.2, .95, i % 2 ? '#E6FAFF' : '#A9E6FF', 5, .05), x, y, z, i > 1 ? -.9 : 0, q)); } else add(ringM('#2F8FE0'), 0, .06, 0, -Math.PI / 2); if (k === 'fr') { const m = new T.Mesh(new T.BoxGeometry(1.75, 2.45, 1.6), new T.MeshLambertMaterial({ color: '#A9E6FF', transparent: true, opacity: .5, depthWrite: false })); add(m, 0, 1.22, 0); const q = .07, W = 1.75, H = 2.45, D = 1.6; [-1, 1].forEach((i) => [-1, 1].forEach((j) => { add(box(q, H, q, C.ink, 0), i * W / 2, 1.22, j * D / 2); add(box(W, q, q, C.ink, 0), 0, 1.22 + i * H / 2, j * D / 2); add(box(q, q, D, C.ink, 0), i * W / 2, 1.22 + j * H / 2, 0); })); [[-.6, 2.5, .4], [.4, 2.52, -.3], [.62, .2, .75]].forEach(([x, y, z], i) => { const b = ball(.26 + i * .05, '#fff', .05); b.scale.y = .5; add(b, x, y, z); }); } return g; };
  }

  /* قرية رجال ألمع بقطع بلندر (kits/rijal.py). الأماكن والمقاسات من الخريطة نفسها، فالتصادم كما هو */
  const near = 27, SHAPE = (h) => (h < 6 ? 'c' : h < 7 ? 'b' : 'a');
  function village(V, Q) {
    const { K, M } = V, { T } = K, r = Core.rng('rijal'), g = Q.g, tint = (k = .05) => new T.Color(1 - r() * k, 1 - r() * k, 1 - r() * k * 1.4), set = (n, to, l, o) => V.kits(Q.mat, to ? [[g[n + 0], to], [g[n + 1], 0]] : [[g[n + 0], 0]], l, o);
    const homes = { a: [], b: [], c: [] }; M.house.forEach((h) => { const k = SHAPE(h.h); homes[k].push({ x: h.x, z: h.z, ry: h.ry, s: [h.w / 4.7, h.h / Q.h[k + 0], h.d / 4.3], c: tint(.09) }); }); Object.keys(homes).forEach((k) => set(k, near, homes[k], { far: 90, r: 6 }));
    set('tree', 21, M.tree.map((p) => ({ x: p.x, z: p.z, ry: r() * 6.283, s: [p.s, p.s * (.94 + r() * .14), p.s], c: tint(.12) })), { far: 80, cut: 30, r: 2.6 }); set('rock', 0, M.rock.map((p) => ({ x: p.x, z: p.z, ry: p.ry, s: [p.s, p.s, p.s] })), { far: 70, r: 2 }); set('stall', 24, M.stall.map((p) => ({ x: p.x, z: p.z })), { far: 80, r: 3.4 }); set('well', 26, [{ x: 0, z: 0 }], { far: 80, r: 2 });
    // الجدران وحدات بطول مترين، والسور بطول أربعة
    const wall = [], edge = []; M.wall.forEach((w) => { const n = Math.round(w.l / 2), c = Math.cos(w.ry), s = Math.sin(w.ry); for (let i = 0; i < n; i++) { const o = (i + .5 - n / 2) * w.l / n; wall.push({ x: w.x + o * c, z: w.z - o * s, ry: w.ry + (i % 2) * Math.PI }); } }); set('wall', 0, wall, { far: 70, r: 1.8 });
    for (let i = -M.S, j = 0; i < M.S - .1; i += 4, j++) [[i + 2, -M.S - .5, 0], [i + 2, M.S + .5, 0], [-M.S - .5, i + 2, Math.PI / 2], [M.S + .5, i + 2, Math.PI / 2]].forEach(([x, z, ry], k) => edge.push({ x, z, ry: ry + ((j + k) % 2) * Math.PI })); set('edge', 24, edge, { far: 90, r: 3 });
    /* حول القرية: مدرجات زراعية تصعد إلى الجبال، وبيوت على السفوح. ستة قطاعات مدموجة، ولا يُرسم إلا ما أمام الكاميرا */
    const N = 6, far = [...Array(N)].map(() => []), S = M.S, Y = new T.Vector3(0, 1, 0), put = (n, a, d, y, ry, s) => { const x = Math.sin(a) * d, z = Math.cos(a) * d; far[Math.floor(((a / 6.28319 % 1) + 1) % 1 * N) % N].push({ g: g[n], m: new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromAxisAngle(Y, ry), new T.Vector3(...s)) }); }, rim = (a) => S / Math.pow(Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))), .85) + 6.5, face = (a) => { const e = .02, p = (t) => [Math.sin(t) * rim(t), Math.cos(t) * rim(t)], A = p(a - e), B = p(a + e); return Math.atan2(B[1] - A[1], -(B[0] - A[0])); };
    let len = 0; for (let i = 0; i < 360; i++) len += rim(i * .0174533) * .0174533 * 1.04; const n = Math.round(len / 11.6); let a = 0; for (let i = 0; i < n; i++) { const d = rim(a), q = (i * 7 % 5) / 5; put('terr', a, d + q * 1.2, -.02, face(a), [1.06, .92 + q * .2, 1]); if (i % 2) [[-3.4, 15.5, 5.55], [2.6, 11.6, 3.95], [4.6, 16.8, 5.6]].forEach(([u, v, y], j) => { if ((i + j) % 3) put('speck', a + u / (d + v), d + v, y, i + j, [1.15, 1.1 + j * .1, 1.15]); }); a += len / n / d / 1.04; }
    for (let i = 0; i < 20; i++) { const b = i / 20 * 6.283, d = S * 1.35 + 18 + (i % 3) * 6; if (i % 3 !== 1) { const D = Math.max(d + 3, rim(b) + 21), R = 12 + i % 4 * 2, H = 13 + i % 5 * 2.4; put('ridge', b, D, 0, i * 1.7, [R, H, R]); [[-.8, .84, .15], [.35, .83, .16], [.95, .69, .33], [-.25, .68, .33], [.1, .5, .5]].forEach(([t, q, h], j) => { const c = Math.cos(b + Math.PI + t), n = Math.sin(b + Math.PI + t), x = Math.sin(b) * D + n * R * q, z = Math.cos(b) * D + c * R * q; put('speck', Math.atan2(x, z), Math.hypot(x, z), H * h - .5, i + j, [1.3, 1.25, 1.3]); }); } else [[0, 0, 'a1', 1.1], [-5.2, -3, 'b1', 1], [5, -2, 'b1', .86]].forEach(([u, v, k, s]) => put(k, b + u / d, Math.max(d, rim(b) + 19) + v - 3, 5.3 + v * .3, b + Math.PI + u * .05, [s, s * 1.05, s])); }
    far.forEach((l) => { if (l.length) V.add(new T.Mesh(Q.merge(l), Q.mat)); });
    // دخان خفيف فوق بعض الأسطح، في نداء رسم واحد. يغيب مع «رسم خفيف» وتقليل الحركة
    const up = M.house.filter((_, i) => i % 3 === 0).slice(0, 5); if (K.still || W3.low || !up.length) return null; const P = 8, m = V.add(new T.InstancedMesh(new T.IcosahedronGeometry(.36, 1), K.mat('#F1EDE6'), up.length * P)), A = new T.Matrix4(), O = new T.Quaternion(), p = new T.Vector3(), z = new T.Vector3(); m.frustumCulled = false;
    return (t) => { const c = V.S.cam.position, a = V.cam.yaw, fx = Math.sin(a), fz = Math.cos(a); let n = 0; up.forEach((h, i) => { const dx = h.x - c.x, dz = h.z - c.z, u = dx * fx + dz * fz; if (u < -4 || Math.abs(dx * fz - dz * fx) > Math.max(0, u) * V.S.cam.aspect * .56 + 9) return; for (let j = 0; j < P; j++) { const k = (t * .16 + j / P + i * .37) % 1, s = Math.sin(Math.min(1, k * 2.4) * 1.57) * (1 - k * k * k) * (.55 + k * 1.15) * (.78 + (j * 5 % 8) * .07), w = j * 2.4 + i, o = .12 + k * .42; m.setMatrixAt(n++, A.compose(p.set(h.x + Math.sin(w) * o + k * k * 1.5, h.h + .7 + k * 3.2, h.z + Math.cos(w) * o), O, z.set(s, s, s))); } }); m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; };
  }

  const R = {
    theme: (E, M) => (campus(M) ? Imam.theme(E) : E.themes.asir), map,
    load: (M) => (campus(M) ? Promise.all([Green.load(), Kit.load('imam')]) : Kit.load('rijal')),
    paint(M, x, X, U, W) {
      if (campus(M)) return Imam.paint(M, x, X, U, W);
      const r = Core.rng('as'), S = M.S, el = (a, b, w, d, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(X(a), X(b), w * U, d * U, 0, 0, 7); x.fill(); }; x.fillStyle = '#7DBB66'; x.fillRect(0, 0, W * U, W * U);
      // مدرّجات خضراء بحدود حجر
      for (let i = 0; i < 9; i++) { x.strokeStyle = i % 2 ? '#8CC972' : '#70AF5A'; x.lineWidth = 3.4 * U; x.beginPath(); for (let a = 0; a <= 40; a++) { const c = -S + a / 40 * 2 * S, z = -S + (i + .5) * S * 2 / 9 + Math.sin(c * .16 + i) * 2; a ? x.lineTo(X(c), X(z)) : x.moveTo(X(c), X(z)); } x.stroke(); }
      const road = (a, b, c, d) => { [['#8F7F6A', 3.6], ['#D9C9A6', 2.9]].forEach(([k, w]) => { x.strokeStyle = k; x.lineWidth = w * U; x.beginPath(); x.moveTo(X(a), X(b)); x.quadraticCurveTo(X((a + c) / 2 + 2), X((b + d) / 2 - 2), X(c), X(d)); x.stroke(); }); }; road(-S, 5, S, -5); road(5, -S, -5, S); el(0, 0, 7, 7, '#8F7F6A'); el(0, 0, 6.6, 6.6, '#E6D8B8'); x.strokeStyle = '#C9B68D'; x.lineWidth = .16 * U; for (let i = 2; i < 7; i += 1.4) { x.beginPath(); x.arc(X(0), X(0), i * U, 0, 7); x.stroke(); }
      M.house.forEach((h) => el(h.x, h.z, 4.6, 4.4, '#CDBB96')); M.stall.forEach((h) => el(h.x, h.z, 3.4, 2.6, '#CDBB96')); M.tree.forEach((h) => el(h.x, h.z, 1.3, 1.2, '#5F9C4C')); for (let i = 0; i < 160; i++) { const a = (r() - .5) * W, b = (r() - .5) * W; if (Math.hypot(a, b) > 8) el(a, b, .2 + r() * .3, .15 + r() * .2, i % 3 ? '#94D07C' : '#F2D45C'); }
      x.strokeStyle = '#6E6252'; x.lineWidth = .5 * U; x.strokeRect(X(-S), X(-S), S * 2 * U, S * 2 * U);
    },
    marks(M, x, P, k) { if (campus(M)) return Imam.marks(M, x, P, k); x.lineWidth = 2; x.strokeStyle = '#2B2118'; M.solid.forEach((o) => { if (o.r) { if (o.r > 1) { x.fillStyle = M.pond.some((p) => p.x === o.x && p.z === o.z) ? '#4DB2E3' : '#8A7765'; x.beginPath(); x.arc(P(o.x), P(o.z), o.r * k, 0, 7); x.fill(); x.stroke(); } } else { x.fillStyle = o.h > 3 ? '#7B6958' : '#C9B68D'; x.fillRect(P(o.x - o.w / 2), P(o.z - o.d / 2), o.w * k, o.d * k); x.strokeRect(P(o.x - o.w / 2), P(o.z - o.d / 2), o.w * k, o.d * k); } }); },
    build(V, X) {
      const { K, E, M, S } = V, { T, C, box, cyl, ball, cone, at } = K, stat = (o, x, z, ry = 0) => { const b = K.bake(o); b.position.set(x, 0, z); b.rotation.y = ry; return V.add(b); };
      if (campus(M)) { Imam.build(V, X, false); return dress(K, X); }
      if (M.demo) return dress(K, X); // الشرح يبني مشهده بنفسه، ويأخذ من هنا الشخصيات فقط
      const Q = Kit.get(K, 'rijal'); if (Q) X.smoke = village(V, Q); else {
        M.house.forEach((h) => stat(E.asirHouse(h.w, h.h, h.d), h.x, h.z, h.ry)); stat(E.well(), 0, 0); M.wall.forEach((w) => stat(E.wall(w.l, 1.15, .7, { c: '#9A8976', holes: false, top: false }), w.x, w.z, w.ry)); V.many(() => E.juniper(3.6), M.tree, 80, 30); V.many(() => E.rock(1, '#9C9488'), M.rock, 70);
      }
      if (!Q) M.pond.forEach((p) => { const g = new T.Group(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, b = ball(.42, i % 2 ? '#A99C88' : '#8F8472', .05); b.scale.y = .8; g.add(at(b, Math.sin(a) * 2.45, .22, Math.cos(a) * 2.45)); } g.add(at(cyl(2.4, 2.4, .1, '#4DB2E3', 26, 0), 0, .18, 0)); [[-.7, .4], [.8, -.5]].forEach(([x, z]) => g.add(at(box(.9, .03, .09, '#E8F8FF', 0), x, .25, z))); stat(g, p.x, p.z); });
      if (!Q) M.stall.forEach((p) => { const g = new T.Group(); g.add(at(box(3.4, .9, 1.3, E.P.wood), 0, .45, 0)); [-1.55, 1.55].forEach((x) => g.add(at(cyl(.07, .07, 2.6, E.P.wood2, 7, .03), x, 1.3, -.5))); for (let i = 0; i < 5; i++) { const b = box(.72, .1, 1.9, i % 2 ? C.cream : C.red, .04); b.rotation.x = .22; g.add(at(b, -1.44 + i * .72, 2.6, 0)); b.rotation.x = .22; } ['#E08A2C', C.yel, '#4E9B47'].forEach((c, i) => [0, 1, 2].forEach((j) => g.add(at(ball(.19, c, .03), -1.1 + i * 1.1 + (j - 1) * .26, 1.05, .1 + (j % 2) * .2)))); stat(g, p.x, p.z); });
      const r = Core.rng('tf'), tf = []; for (let i = 0; i < 230; i++) { const a = (r() - .5) * M.S * 1.95, b = (r() - .5) * M.S * 1.95; if (M.free(a, b, .7) && Math.hypot(a, b) > 7.5) tf.push({ x: a, z: b, ry: r() * 6, s: 1.1 }); }
      if (Q) { // البرك والعشب والزهور من حزمة القرية نفسها، والماء يتحرك
        const P = Green.plant(V, Q); P.tuft(tf); [0, 1].forEach((k) => P.flower(tf.filter((_, i) => i % 6 === k * 3).map((p) => ({ x: p.x + .4, z: p.z + .4, s: 1.15 })), k)); if (M.pond.length) { V.kits(Q.mat, [[Q.g.pond0, 22], [Q.g.pond1, 0]], M.pond, { far: 85, r: 3 }); X.water = Green.water(V, { discs: M.pond.map((p) => ({ x: p.x, z: p.z, r: 2.4, y: .23 })) }); }
      } else { V.many(() => K.tuft(), tf, 34); V.many(() => K.flower(C.red), tf.filter((_, i) => i % 6 === 0).map((p) => ({ x: p.x + .4, z: p.z + .4 })), 30); V.many(() => K.flower(C.yel), tf.filter((_, i) => i % 6 === 3).map((p) => ({ x: p.x + .4, z: p.z + .4 })), 30); }
      if (!Q) { const wl = []; for (let i = -M.S; i < M.S - .1; i += 4) [[i + 2, -M.S - .5, 0], [i + 2, M.S + .5, 0], [-M.S - .5, i + 2, Math.PI / 2], [M.S + .5, i + 2, Math.PI / 2]].forEach(([x, z, ry]) => wl.push({ x, z, ry })); V.many(() => E.wall(4.1, 1.7, .8, { c: '#9A8976', holes: false, top: false }), wl, 90); const far = new T.Group(); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, d = M.S * 1.35 + 18 + (i % 3) * 6, o = i % 3 === 1 ? E.asirHouse(4, 8, 4) : E.peak(11 + i % 4 * 2, 11 + i % 5 * 2, i % 2 ? '#7FA56E' : '#8FA08A'); o.position.set(Math.sin(a) * d, 0, Math.cos(a) * d); far.add(o); } V.add(K.bake(far)); }
      dress(K, X);
    },
    start(s, id) { const M = map(s), I = ices(s), j = I.indexOf(id), H = M.at ? M.at.hub : [0, 0], P = (x, z, a) => { const o = M.clear({ x: x + H[0], z: z + H[1] }); return [o.x, o.z, a]; }; if (j >= 0) return P(Math.sin(j * 2.1) * 2.4, Math.cos(j * 2.1) * 2.4, j * 2.1); const l = Core.actOf(s).filter((i) => !I.includes(i)), a = l.indexOf(id) / l.length * 6.283 + .4; return P(Math.sin(a) * 6.6, Math.cos(a) * 6.6, a); },
    yaw: (X) => (X.B ? X.B.a : 0), replay: (s, W) => replay(s, W, Realm.cur ? Realm.cur.now() : 1e12),
    speed(X, id, t) { const st = X.st; if (t < 600 || (st.over && t > st.over + 900) || frozen(X, id)) return 0; if (st.ice[id] && t < HEAD) return 0; return (st.ice[id] ? (Core.vs(X.s) ? 6.05 - .04 * X.ids.length : PACE[Math.min(10, X.ids.length)]) : 6.8) * (dashing(X, id, t) ? 1.6 : 1) * (X.c.p[id] && X.c.p[id].b ? .92 : 1); },
    extra: (X, id) => (dashing(X, id, X.now()) ? { k: 1 } : { k: 0 }),
    dash(X, id, t) { if (t < (X.mem['d' + id] === undefined ? -1e9 : X.mem['d' + id]) + REST || !R.speed(X, id, t)) return false; X.mem['d' + id] = t; return true; },
    tick(X, t) { const st = X.st, i = st.w[0]; if (st.lone && st.fr[i] !== undefined && !st.over && t >= st.fr[i] + SELF) { X.log = -1; X.sync(); } },
    enter(X) { const b = Live.btn(X.V.F, 'انطلق', 'run', () => { if (R.dash(X, X.me, X.now())) { Snd.play('slide', .7, 1.4); buzz(20); X.V.S.puff(X.B.x, .4, X.B.z, ['#fff', '#E6D8B8'], 8, 3); } }, X.st.ice[X.me] ? 'blue' : ''); X.dashB = b; X.btns = [b]; const kd = (e) => { if (e.code === 'Space' && !e.repeat) { e.preventDefault(); b.el.dispatchEvent(new PointerEvent('pointerdown', { cancelable: true })); } }; addEventListener('keydown', kd); X.off = () => removeEventListener('keydown', kd);
      if (X.now() < HEAD - 1200) { const i = document.createElement('div'); i.className = 'intro'; i.style.zIndex = 6; i.innerHTML = X.st.ice[X.me] ? '<b>أنت ثلج!</b><span>المس فريق المويه وجمّدهم كلهم</span>' : `<b>أنت مويه!</b><span>${X.st.lone ? 'اهرب! 3 لمسات وتخسر' : 'اهرب، وفكّ أصحابك بلمسة'}</span>`; X.V.F.append(i); setTimeout(() => i.remove(), 3000); } },
    news(X, a, b, t) { const V = X.V; if (!V) return; X.ids.forEach((i) => { const me = i === X.me, p = X.at(i), by = b.by[i]; if (b.fr[i] !== undefined && b.fr[i] !== a.fr[i] && t - b.fr[i] < 2500) { const e = V.ear(p.x, p.z); V.S.puff(p.x, 1.4, p.z, ['#fff', '#BFEFFF', '#7FD0F5'], 20, 5); Snd.play('cup', me ? 1 : Math.max(.15, e.v), 1.5, me ? 0 : e.p); Snd.play('lid', me ? .8 : e.v * .6, 1.7, me ? 0 : e.p); if (me) { V.shout(pick(SAY.ice), 'red', 1500); V.S.shake(.4); buzz([50, 40, 90]); } else if (by === X.me) V.shout(pick(SAY.me), 'gold', 1200); }
      if (a.fr[i] !== undefined && b.fr[i] === undefined && b.safe[i] !== a.safe[i]) { const e = V.ear(p.x, p.z); V.S.puff(p.x, 1.4, p.z, ['#4DB2E3', '#8AD3F0', '#fff'], 22, 5); Snd.play('splash', me ? .9 : Math.max(.15, e.v), 1.1, me ? 0 : e.p); if (me) { V.shout(pick(SAY.free), 'gold', 1300); buzz(40); } else if (by === X.me) V.shout(pick(SAY.save), 'gold', 1200); } }); if (b.over && !a.over) { V.shout('تثلّج الكل!', 'gold', 2400); Snd.play('win', .6); } },
    look(X, id, q, t) { const st = X.st, me = id === X.me, av = (X.c.p[id] || {}).av || '00', ice = st.ice[id], fr = frozen(X, id), k = ice ? 'ice' : fr ? 'fr' : 'w', o = { key: k, make: () => X.make(av, k), name: me ? '' : X.name(id), col: ice ? '#E9FAFF' : fr ? '#B9C6CE' : '#8CC9F7', top: fr ? 3 : 2.8, mood: fr ? 'dizzy' : ice ? 'sly' : t < (st.safe[id] === undefined ? -1e9 : st.safe[id]) + SAFE ? 'happy' : 'idle' }; if (fr) o.anim = 'ice'; else if (ice && t < HEAD) o.mood = 'sleep'; const h = X.mem[id]; if (!fr && h && h.v > 9 && Math.random() < .25 && X.V.S.puff) X.V.S.puff(q.x, .3, q.z, ['#fff'], 1, 1.5); return o; },
    frame(X, t, dt, ts) {
      if (X.smoke) X.smoke(ts); if (X.water) X.water(ts, X.V.S.cam, X.V.cam.yaw); const V = X.V, st = X.st, me = X.me, B = X.B, ice = me && st.ice[me], fr = me && frozen(X, me); if (B) touch(X, me, B, t); R.tick(X, t); if (X.roof) Imam.lift(X, V.cam, V.S.cam.position);
      if (X.dashB) { X.dashB.show(!fr && !(ice && t < HEAD)); const d = X.mem['d' + me]; X.dashB.cool(d === undefined ? 0 : 1 - (t - d) / REST); }
      const mates = !ice && me ? st.w.filter((i) => i !== me && frozen(X, i)).map((i) => [i, X.at(i)]).sort((a, b) => Math.hypot(a[1].x - B.x, a[1].z - B.z) - Math.hypot(b[1].x - B.x, b[1].z - B.z)) : []; if (mates.length && !fr) mates.slice(0, 2).forEach(([i, p]) => { if (Math.hypot(p.x - B.x, p.z - B.z) > 9) V.point('f' + i, p.x, p.z, '#8AD3F0', ts + .1); });
      if (ice && t > HEAD) { let b = null, d = 1e9; st.w.forEach((i) => { if (frozen(X, i)) return; const p = X.at(i), q = Math.hypot(p.x - B.x, p.z - B.z); if (q < d) { d = q; b = p; } }); if (b && d > 13) V.point('n', b.x, b.z, '#F7C94B', ts + .1); }
      V.say(...(st.over ? ['فاز الثلج!', 'blue'] : t < HEAD ? [ice ? `تنطلق بعد ${Math.ceil((HEAD - t) / 1000)}` : `الثلج يطلع بعد ${Math.ceil((HEAD - t) / 1000)}`, 'blue'] : fr ? [st.lone ? `تذوب بعد ${Math.max(1, Math.ceil((st.fr[me] + SELF - t) / 1000))}` : 'تثلّجت! باقي لمسة صاحبك', 'blue'] : ice ? [st.lone ? `باقي ${LONE - st.hit[st.w[0]]} لمسات` : `باقي ${st.free} ما تثلّجوا`, ''] : mates.length ? [`فكّ ${X.name(mates[0][0])}!`, 'gold'] : me ? ['اهرب من الثلج!', ''] : ['', '']));
      V.count([['#F4FCFF', X.ids.length - st.w.length], ['#2F8FE0', st.free], ...(st.w.length - st.free ? [['#A9BFCC', st.w.length - st.free]] : [])]);
      const D = X.ids.filter((i) => i !== me).map((i) => { const p = X.at(i); return { x: p.x, z: p.z, c: st.ice[i] ? '#F4FCFF' : frozen(X, i) ? '#8296A3' : '#2F8FE0' }; }); if (B) D.push({ x: B.x, z: B.z, a: B.a, c: '#F7C94B' }); V.map(ts, D);
      if (B && !ice && !fr && t > HEAD) { let m = 99; X.ids.forEach((i) => { if (st.ice[i]) { const p = X.at(i); m = Math.min(m, Math.hypot(p.x - B.x, p.z - B.z)); } }); if (m < 9 && t > (X.hb || 0)) { X.hb = t + 340 + m * 55; Snd.play('tap1', .2 + (9 - m) * .06, .65); } }
    },
    bot(X, id, m, B, t) {
      const st = X.st, M = X.M; if (st.over || frozen(X, id)) { m.way = null; return null; } touch(X, id, B, t); const r = Math.random;
      if (st.ice[id]) { if (t < HEAD) return null; if (!m.tg || t > m.tt || frozen(X, m.tg)) { let b = null, bd = 1e9; st.w.forEach((i) => { if (frozen(X, i)) return; const p = X.real(i); let d = Math.hypot(p.x - B.x, p.z - B.z) * (.8 + r() * .5); if (st.safe[i] !== undefined && t < st.safe[i] + SAFE) d += 6; X.ids.forEach((j) => { if (j !== id && st.ice[j]) { const q = X.real(j); if (Math.hypot(p.x - q.x, p.z - q.z) < d) d += 5; } }); if (d < bd) { bd = d; b = i; } }); m.tg = b; m.tt = t + 2600 + r() * 2200; } if (!m.tg) return null; const p = X.real(m.tg), d = Math.hypot(p.x - B.x, p.z - B.z); if (d < 6 && r() < .02) R.dash(X, id, t); m.stop = .3; if (d < 4) { m.way = null; return [(p.x - B.x) / (d || 1), (p.z - B.z) / (d || 1)]; } return Realm.go(m, B, M, p.x, p.z, t); }
      let ic = null, near = 99; X.ids.forEach((i) => { if (st.ice[i]) { const p = X.real(i), d = Math.hypot(p.x - B.x, p.z - B.z); if (d < near) { near = d; ic = p; } } });
      const f = st.w.filter((i) => i !== id && frozen(X, i)); if (f.length && near > 5 && (!m.sv || !f.includes(m.sv))) { let bd = 1e9; f.forEach((i) => { const p = X.real(i), g = Math.min(...X.ids.filter((j) => st.ice[j]).map((j) => { const q = X.real(j); return Math.hypot(p.x - q.x, p.z - q.z); })), d = Math.hypot(p.x - B.x, p.z - B.z) + (g < 6 ? 14 : 0) + r() * 6; if (d < bd) { bd = d; m.sv = i; } }); }
      if (m.sv && !f.includes(m.sv)) m.sv = null; const sp = m.sv && X.real(m.sv), sd = sp ? Math.hypot(sp.x - B.x, sp.z - B.z) : 99;
      if (t > HEAD - 1500 && near < (sd < 4 ? 3 : 7)) { if (near < 4 && r() < .06) R.dash(X, id, t); if (!m.fl || t > m.ft || Math.hypot(m.fl[0] - B.x, m.fl[1] - B.z) < 1.5) { let b = null, bs = -1e9; const I = X.ids.filter((j) => st.ice[j]).map((j) => X.real(j)); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283 + r() * .3, d = 9 + r() * 5, x = B.x + Math.sin(a) * d, z = B.z + Math.cos(a) * d; if (!M.free(x, z, .8)) continue; let s = r() * 2 - Math.max(0, Math.max(Math.abs(x), Math.abs(z)) - M.S * .6) * .5; I.forEach((q) => { const e = Math.hypot(x - q.x, z - q.z), n0 = Math.hypot(B.x - q.x, B.z - q.z); s += Math.min(14, e) * (n0 < 9 ? 1 : .4); const h = Math.hypot(B.x + Math.sin(a) * 2.5 - q.x, B.z + Math.cos(a) * 2.5 - q.z); if (h < n0 && n0 < 8) s -= (n0 - h) * 4; }); if (!M.free(B.x + Math.sin(a) * 2.5, B.z + Math.cos(a) * 2.5, .6)) s -= 4; if (s > bs) { bs = s; b = [x, z]; } } m.fl = b || [0, 4]; m.ft = t + 900 + r() * 500; m.way = null; } m.stop = .8; return Realm.go(m, B, M, m.fl[0], m.fl[1], t); }
      if (sp) { m.stop = 1; return Realm.go(m, B, M, sp.x, sp.z, t); } if (!m.to || t > m.tw) { const a = r() * 6.28, d = M.S * (.3 + r() * .55); m.to = [Math.sin(a) * d, Math.cos(a) * d]; m.tw = t + 5000 + r() * 4000; } m.stop = 1.5; return Realm.go(m, B, M, m.to[0], m.to[1], t);
    },
    final(X, st, id, t) { if (!st.over && t < X.s.d) return null; const T = st.over || X.s.d, fr = st.fr[id] !== undefined, ice = st.ice[id]; return { o: ice ? (st.over ? 1 : 0) : st.over || fr ? 0 : 1, n: Math.min(999, st.n[id]), t: Math.min(99999, Math.round((ice ? T : st.sum[id] + (fr ? T - st.fr[id] : 0)) / 10)), d: ice ? 1 : fr ? 2 : 0 }; }
  };

  function rank(s, a) {
    const l = Core.actOf(s), I = ices(s), v = {}, n = {}, f = (i) => (a && a[i] && a[i].f) || null, won = I.some((i) => f(i) && f(i).o), w = l.length - I.length, fz = l.filter((i) => !I.includes(i) && f(i) && f(i).d === 2).length;
    l.forEach((i) => { const x = f(i); n[i] = x ? x.n : 0; if (I.includes(i)) v[i] = won && x ? 3000 : (w ? fz / w : 0) * 800 + n[i] * 40; else if (!x) v[i] = -1; else v[i] = !won && x.d === 0 ? 3000 : 900 + n[i] * 60 - Math.min(800, x.t / 20); });
    return Object.assign(Realm.tidyRank(l, v, (i, p) => v[i] >= 3000 || (p === 0 && v[i] > 0)), { n });
  }
  // الفرق: عشر نقاط تنقسم بين الفريقين. الثلج يزيد كل ما جمّد أكثر وأسرع
  const share = (s, a) => { const l = Core.actOf(s), I = ices(s), W = l.filter((i) => !I.includes(i)), f = (i) => (a && a[i] && a[i].f) || null, D = time(l.length) - HEAD, over = I.map(f).find((x) => x && x.o), q = over ? .5 + .5 * (1 - cl((over.t * 10 - HEAD) / D, 0, 1)) : .5 * W.reduce((m, i) => m + (f(i) ? cl(f(i).t * 10 / D, 0, 1) : 1), 0) / Math.max(1, W.length), g = Math.round(10 * q), t = icy(s); return t ? [10 - g, g] : [g, 10 - g]; };
  let dm = null, dg = 0;
  const UI = {
    stop: () => { Realm.stop(); if (dm) dm.stop(); dm = null; dg++; }, html: () => '<div id="fld"></div>', play(c, el) { Realm.play(c, el, R); }, update() { const X = Realm.cur; if (X && X.sync) X.sync(); }, bot(c, id, m, late) { const X = Realm.cur; if (X && X.drive) X.drive(id, late); },
    show(c) { const S = c.s.res, I = ices(c.s), f = (i) => (c.a && c.a[i] && c.a[i].f) || { n: 0, d: I.includes(i) ? 1 : 2, o: 0 }, won = I.some((i) => f(i).o), k = (n, a, b) => (n === 0 ? `ما ${a} أحد` : `${b} ${n}`); return Realm.board(c, won ? 'فاز فريق الثلج!' : 'فاز فريق المويه!', (i) => { const q = f(i); return q.d === 1 ? `ثلج، ${k(q.n, 'جمّد', 'جمّد')}` : `مويه، ${k(q.n, 'فكّ', 'فكّ')}${q.d === 2 ? '، وانتهى متجمّدًا' : ''}`; }); }
  };

  /* ---------- الشرح ---------- */
  const STEPS = ['الثلج يلاحقك، اهرب!', 'إن لمسك تجمّدت', 'ولمسة صاحبك تفكّك'];
  function demo(root, av, wait, av2 = '61') {
    UI.stop(); const my = dg; root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm"><div class="field"><div class="layer"></div></div></div>`; const st = (i) => { const h = root.querySelector('#dt'); if (!h) return; h.textContent = STEPS[i]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= i)); }; wait(2600, () => st(1)); wait(5200, () => st(2));
    if (!W3.ok()) { root.querySelector('.field').innerHTML = `<div style="width:60%;margin:20% auto">${Cast.svg(av, 'dizzy')}</div>`; return; }
    Promise.all([W3.load(), Promise.race([Kit.load('rijal').catch(() => 0), new Promise((f) => setTimeout(f, 1000))])]).then(([K]) => { if (my !== dg || !root.isConnected) return; const E = Land(K), S = dm = K.stage(root.querySelector('.layer'), { theme: E.themes.asir, fov: 36, reach: 14, minA: .75 }), put = (o, x, z, ry = 0) => { const b = K.bake(o); b.position.set(x, 0, z); b.rotation.y = ry; S.add(b); return b; }; const Q = Kit.get(K, 'rijal'), kit = (n, x, z, ry = 0, k = 1) => { const m = new K.T.Mesh(Q.g[n], Q.mat); m.castShadow = m.receiveShadow = true; m.position.set(x, 0, z); m.rotation.y = ry; m.scale.setScalar(k); S.add(m); };
      if (Q) { kit('b0', -4.5, -5.2, .12, .74); kit('c0', 4.7, -5.8, -.16, .74); kit('a1', .3, -15, .1, .95); kit('tree0', 0, -7, 0, .95); kit('tree0', 6, -1.6, 1, .8); [-6, -4, -2].forEach((x, i) => kit('wall0', x, 3.8, i * Math.PI, 1)); } else { put(E.asirHouse(3.4, 5.4, 3), -4.4, -5); put(E.asirHouse(3.2, 4.6, 3), 4.6, -5.6, .2); put(E.juniper(3), 0, -7); put(E.juniper(2.4), 6, -1.6); put(E.wall(5, 1, .6, { c: '#9A8976', holes: false, top: false }), -4.6, 3.8); }
      const X = {}; R.build({ K, E, S, M: { house: [], wall: [], tree: [], rock: [], pond: [], stall: [], S: 1, demo: 1, free: () => false }, add: (x) => x, many: () => 0 }, X);
      const me = X.make(av, 'w'), fz = X.make(av, 'fr'), ic = X.make(av2, 'ice'), pal = X.make(av2[0] === '3' ? '5400' : '3400', 'w'); [me, fz, ic, pal].forEach((g) => S.add(g)); S.look([0, 9.2, 14], [0, 1.2, -1]); const t0 = performance.now(), L = (a, b, k) => a + (b - a) * cl(k, 0, 1); let cue = 0; const cu = (n, f) => { if (cue < n) { cue = n; f(); } };
      S.loop((t) => { const u = (performance.now() - t0) / 1000, f = u > 2.9 && u < 6.6, x = u < 2.9 ? L(-2, .9, u / 2.9) : u < 6.6 ? .9 : L(.9, -.6, (u - 6.8) / 1.2), z = u < 2.9 ? L(-1, .6, u / 2.9) + Math.sin(u * 3) * .5 : u < 6.6 ? .6 : L(.6, 2.6, (u - 6.8) / 1.2); if (u > 2.9) cu(1, () => { S.puff(x, 1.4, z, ['#fff', '#BFEFFF', '#7FD0F5'], 20, 5); Snd.play('cup', .7, 1.5); }); if (u > 6.6) cu(2, () => { S.puff(x, 1.4, z, ['#4DB2E3', '#8AD3F0', '#fff'], 22, 5); Snd.play('splash', .7, 1.1); });
        me.visible = !f; fz.visible = f; [me, fz].forEach((g) => { g.position.set(x, 0, z); g.rotation.y = f ? .2 : u < 2.9 ? 1.4 : u < 8 ? -.9 : .1; }); me.anim(u < 2.9 || (u > 6.8 && u < 8) ? 'run' : u > 8 ? 'cheer' : 'idle').mood(u > 6.6 ? 'happy' : 'idle'); fz.anim('ice').mood('dizzy'); const ix = u < 3 ? L(-4.4, -.5, u / 2.9) : L(-.5, -6, (u - 3.6) / 1.8), iz = u < 3 ? L(-.6, .8, u / 2.9) : L(.8, 1.4, (u - 3.6) / 1.8); ic.position.set(ix, 0, iz); ic.rotation.y = u < 3.6 ? 1.5 : -1.5; ic.anim(u < 2.9 || (u > 3.6 && u < 5.4) ? 'run' : 'idle').mood('sly'); const px = L(5.6, 2.2, (u - 5) / 1.5); pal.position.set(u < 4.8 ? 9 : px, 0, u < 6.8 ? 1.4 : L(1.4, 3, (u - 6.8) / 1.2)); pal.rotation.y = u < 6.7 ? -1.5 : -.2; pal.anim(u > 5 && u < 6.5 ? 'run' : u > 6.8 ? 'cheer' : 'idle').mood('happy'); [me, fz, ic, pal].forEach((g) => g.tick(t)); });
    }).catch((e) => console.warn('[khabsa] 3d', e && e.message));
  }
  Core.reg({ id: 'thalj', world: true, places: ['قرية رجال ألمع', Imam.NAME], name: 'ثلج مويه', sub: 'جمّدهم أو فكّهم', time, ui: UI, demo, demoTime: 10500, rank, STEPS, vs: { turn: true, gain: true, calm: true, tip: 'فريق ثلج وفريق مويه، وتتبادلون كل جولة. الثلج ياخذ أكثر كل ما جمّد أسرع، والمويه كل ما صمدت', unit: 'من 10', score: share }, done: (x) => !!(x && x.f), badge: () => '',
    RULES: ['فريقان: الثلج يلاحق، والمويه تهرب. والثلج يتغيّر كل جولة', 'لمسة الثلج تجمّدك في مكانك', 'لمسة أي واحد من فريق المويه تفكّ المتجمّد، وما أحد يقدر يجمّده 3 ثوانٍ', 'زر «انطلق» دفعة سرعة قصيرة، ويرجع بعد 5 ثوانٍ', 'إن تجمّدوا كلهم فاز الثلج، وإن بقي واحد حرًّا لآخر الوقت فازت المويه', 'لو كنتم اثنين فقط: يذوب الثلج لحاله، وثالث لمسة تنهي الجولة'],
    T: { ices, replay, HEAD, R, map } });
})();
