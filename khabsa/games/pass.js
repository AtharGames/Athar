/* =========================================================
   خبصة | مرّرها: دلو صمغ ينتفخ، المس أحدًا ليصير معه قبل أن ينفجر
   السجل المشترك c.w هو الحكم: كل جهاز يعيد تشغيله (replay) فيصل إلى نفس الحامل ونفس الخارجين.
     q=0 تسليم {id من، to إلى، t}     q=1 القائد يمرّرها عن لاعب انقطع
     q=2 خروج لاعب منقطع               q=3 ختم انفجار الموجة j: ما بعده لا يغيّر ما قبله
   ========================================================= */
(() => {
  'use strict';
  const TIME = 42000, END = 40000;            // آخر انفجار ممكن عند END
  const FIRST = 2900, GAP = 1900, BACK = 1200; // أول دلو، والفاصل بين الدلاء، ومنع الإرجاع الفوري
  const AX = 6.4, AZ = 8.5, POW = 3.2;         // نصف عرض الساحة وطولها، ودرجة تدويرها
  const RW = 2.1; let HS = 1.22, BODY = .55, TAG = 1.38; const size = (n) => { const q = Core.room(n); HS = 1.22 * q; BODY = .55 * q; TAG = 1.38 * (q + .06); };   // الساحة تكبر مع العدد
  const RUN = 4.7, HOT = 1.12, SLOW = .5;      // السرعة، وزيادة الحامل، والبطء في الماء والصمغ
  const GLUE = '#FBE08A', BITS = ['#FBE08A', '#FFF6E3', '#F2E3B6', '#D9A566', '#F7C94B'];
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = (v) => Math.round(v * 100) / 100, pick = (a) => a[Math.random() * a.length | 0];

  /* ---------- الحكم: دالة صافية من السجل والوقت ---------- */
  const potsFor = (n) => (n >= 6 ? 2 : 1);
  const wavesFor = (life) => { let n = Object.values(life).filter((x) => x > 0).length, sum = Object.values(life).reduce((a, b) => a + b, 0), w = 0; if (sum > n) return sum - 1; while (n > 1) { n -= potsFor(n); w++; } return w; };
  // T فريق كل لاعب {id: 0|1} في وضع الفرق: الدلو لا ينتقل بين اثنين من فريق واحد، والجولة تنتهي حين يخرج فريق كامل
  function replay(ids, key, W, now, T) {
    const st = { life: {}, out: {}, carry: {}, gave: {}, hits: [], pots: [], wave: 0, S: FIRST, B: 0, ph: 'wait', over: 0, n: 0, last: null, stuck: {} };
    ids.forEach((i) => { st.life[i] = ids.length === 2 ? 2 : 1; st.carry[i] = 0; st.gave[i] = 0; });
    const alive = () => ids.filter((i) => st.life[i] > 0), check = (t) => { const l = alive(); if ((l.length < 2 || (T && l.every((i) => T[i] === T[l[0]]))) && !st.over) { st.over = Math.max(1, t); st.pots = []; } };
    const begin = () => {
      const on = alive(), w = wavesFor(st.life), r = Core.rng(key + 'fuse' + st.wave), left = END - st.S;
      let o = Core.shuffle(on.slice().sort(), Core.rng(key + 'who' + st.wave));
      if (st.last && (ids.length > 2 || st.wave === 1)) o = o.filter((i) => i !== st.last).concat(o.filter((i) => i === st.last)); // من انلصق لا يبدأ بها
      const f = cl((left - (w - 1) * GAP) / w * (w > 2 ? 1.14 : 1) * (.8 + r() * .2), 4200, 9500);
      st.B = Math.round(Math.min(st.S + f, Math.max(st.S + 1500, END))); if (T && potsFor(on.length) > 1) { const z = o.find((i) => T[i] !== T[o[0]]); o = [o[0], z].concat(o.filter((i) => i !== o[0] && i !== z)); } // دلوان: واحد مع كل فريق
      st.pots = o.slice(0, potsFor(on.length)).map((c) => ({ c, prev: null, at: st.S, n: 0 })); st.ph = 'hold';
    };
    const adv = (t) => { if (st.over) return; if (st.ph === 'wait' && t >= st.S && st.S < END) begin(); if (st.ph === 'hold' && t >= st.B) st.ph = 'lock'; };
    for (let i = 0; W && W[i]; i++) {
      const e = W[i], q = e.q | 0, t = +e.t || 0; st.n = i + 1; if (st.over) continue; adv(t);
      if (q < 2) {
        const p = st.pots.find((x) => x.c === e.id); if (!p || (T && T[e.id] === T[e.to]) || t > st.B || t < st.S || !(st.life[e.to] > 0) || st.pots.some((x) => x.c === e.to) || (!q && p.prev === e.to && t - p.at < BACK - 40)) continue;
        st.carry[p.c] += Math.max(0, t - p.at); if (!q) st.gave[p.c]++; p.prev = p.c; p.c = e.to; p.at = Math.max(p.at, t); p.n++;
      } else if (q === 2) {
        if (!(st.life[e.id] > 0)) continue; const p = st.pots.find((x) => x.c === e.id); st.life[e.id] = 0; st.out[e.id] = { t, left: 1 };
        if (p) { st.carry[e.id] += Math.max(0, t - p.at); if (st.life[e.to] > 0 && !st.pots.some((x) => x.c === e.to)) { p.c = e.to; p.prev = null; p.at = t; p.n++; } else st.pots = st.pots.filter((x) => x !== p); }
        check(t);
      } else if (q === 3 && (e.j | 0) === st.wave && st.ph !== 'wait') {
        st.pots.forEach((p) => { st.carry[p.c] += Math.max(0, st.B - p.at); st.last = p.c; st.hits.push({ id: p.c, w: st.wave }); if (--st.life[p.c] <= 0) st.out[p.c] = { t: st.B }; else st.stuck[p.c] = st.B + GAP - 150; });
        st.pots = []; st.wave++; st.S = st.B + GAP; st.ph = 'wait'; check(st.B);
      }
    }
    adv(now); return st;
  }
  // ما يُكتب في f: محسوب من السجل، فلا يهم أي جهاز يكتبه
  const result = (st, id) => { const o = st.out[id]; return { o: o ? 0 : 1, n: Math.min(9999, st.gave[id] || 0), t: Math.round(o ? cl(o.t, 0, 80000) : 90000 + (st.life[id] || 0)), d: Math.min(9999, Math.round((st.carry[id] || 0) / 10)) }; };

  /* ---------- الساحة: نهر متعرج وجسران وكراتين، تتغير كل جولة ---------- */
  const edge = (x, z) => Math.pow(Math.abs(x / AX), POW) + Math.pow(Math.abs(z / AZ), POW);
  function layout(seed) {
    const r = Core.rng(seed + 'map'), sx = r() < .5 ? 1 : -1, ph = r() * 6.28, off = (r() - .5) * 1.4, amp = .55 + r() * .3;
    const L = { box: [], stone: [], bridge: [], glue: [], zr: (x) => sx * .13 * x + amp * Math.sin(x * .55 + ph) + off, sl: (x) => sx * .13 + amp * .55 * Math.cos(x * .55 + ph) };
    L.gap = (x, z) => (z - L.zr(x)) / Math.sqrt(1 + L.sl(x) ** 2);
    [-1, 1].forEach((s) => { const x = s * (2.7 + r() * .9); L.bridge.push({ x, z: L.zr(x), a: -Math.atan(L.sl(x)), w: 1.15, h: RW / 2 + .5 }); });
    L.onBridge = (x, z) => L.bridge.find((b) => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.a), s = Math.sin(b.a); return Math.abs(dx * c - dz * s) < b.w && Math.abs(dx * s + dz * c) < b.h; });
    L.wet = (x, z) => Math.abs(L.gap(x, z)) < RW / 2 - .1 && !L.onBridge(x, z);
    L.slow = (x, z) => L.wet(x, z) || L.glue.some((g) => Math.hypot(g.x - x, g.z - z) < 1.15);
    const all = []; const ok = (x, z, q) => edge(Math.abs(x) + q * .8, Math.abs(z) + q * .8) < .9 && Math.abs(L.gap(x, z)) > RW / 2 + q + .75 && L.bridge.every((b) => Math.hypot(b.x - x, b.z - z) > q + 3) && all.every((o) => Math.hypot(o.x - x, o.z - z) > o.q + q + 1.35);
    [[-1, 0], [1, 0], [-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(([s, st]) => { for (let i = 0; i < 90; i++) { const w = 1.5 + r() * 1, d = 1.3 + r() * .5, q = st ? .62 : Math.max(w, d) / 2, x = (r() - .5) * AX * 1.7, z = s * (1.6 + r() * (AZ - 2.2)); if (!ok(x, z, q)) continue; const o = { x, z, q, w, d, h: 1 + r() * .35, a: (r() - .5) * .7, c: r() }; all.push(o); (st ? L.stone : L.box).push(o); break; } });
    L.hit = (x, z, m) => L.box.find((b) => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.a), s = Math.sin(b.a); return Math.abs(dx * c - dz * s) < b.w / 2 + m && Math.abs(dx * s + dz * c) < b.d / 2 + m; }) || L.stone.find((b) => Math.hypot(b.x - x, b.z - z) < b.q + m);
    return L;
  }
  const spawn = (ids, key) => { const o = {}, l = Core.shuffle(ids.slice().sort(), Core.rng(key + 'pos')), a0 = Core.rng(key + 'ang')() * 6.28; l.forEach((id, i) => { const a = a0 + i / l.length * 6.283; o[id] = { x: Math.cos(a) * AX * .68, z: Math.sin(a) * AZ * .72 }; }); return o; };
  // خطوة واحدة: حركة ثم إخراج من الكراتين والحد
  function walk(L, o, dx, dz, v, dt) {
    const l = Math.hypot(dx, dz), k = l > 1 ? 1 / l : 1, s = v * (L.slow(o.x, o.z) ? SLOW : 1) * dt; o.x += dx * k * s; o.z += dz * k * s;
    L.box.forEach((b) => { const c = Math.cos(b.a), n = Math.sin(b.a), px = o.x - b.x, pz = o.z - b.z; let u = px * c - pz * n, w = px * n + pz * c; const hx = b.w / 2 + BODY, hz = b.d / 2 + BODY; if (Math.abs(u) < hx && Math.abs(w) < hz) { if (hx - Math.abs(u) < hz - Math.abs(w)) u = Math.sign(u || 1) * hx; else w = Math.sign(w || 1) * hz; o.x = b.x + u * c + w * n; o.z = b.z - u * n + w * c; } });
    L.stone.forEach((b) => { const x = o.x - b.x, z = o.z - b.z, d = Math.hypot(x, z) || .01, m = b.q + BODY; if (d < m) { o.x = b.x + x / d * m; o.z = b.z + z / d * m; } });
    const e = edge(o.x, o.z); if (e > .94) { const q = Math.pow(.94 / e, 1 / POW); o.x *= q; o.z *= q; }
  }

  /* ---------- الرسم ---------- */
  function build(host, K, L) {
    const { T, C } = K, S = K.stage(host, { groundY: -1.4, fov: 34, reach: 14 }), still = K.still, N = 17, hw = (x) => RW / 2 * Math.sqrt(1 + L.sl(x) ** 2), gm = K.mat('#fff').gradientMap;
    // العشب مرسوم على قماش: مرج فاتح داخل غابة أغمق، وضفة رملية
    const PX = 1360, tex = K.canvasTex(PX, PX, (x, w) => {
      const u = w / (N * 2), P = (a, b) => [(a + N) * u, (b + N) * u], blob = (m) => { x.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * 6.2832, c = Math.cos(a), s = Math.sin(a), q = Math.pow(Math.pow(Math.abs(c), POW) + Math.pow(Math.abs(s), POW), -1 / POW); x.lineTo(...P(c * q * (AX + m), s * q * (AZ + m))); } x.closePath(); };
      x.fillStyle = '#62B04A'; x.fillRect(0, 0, w, w); blob(1.5); x.fillStyle = '#6FBE50'; x.fill(); blob(.25); x.fillStyle = '#7CC957'; x.fill(); x.save(); x.clip(); x.fillStyle = '#88D364'; for (let i = -9; i < 9; i += 2) x.fillRect(...P(-N, i + .1), w, 1.05 * u); x.restore();
      const r = Core.rng('grass'); x.lineCap = 'round'; for (let i = 0; i < 150; i++) { const a = (r() - .5) * 26, b = (r() - .5) * 28, [p, q] = P(a, b); x.strokeStyle = edge(a, b) < 1 ? '#5FB548' : '#4F9A3C'; x.lineWidth = u * .07; [-1, 0, 1].forEach((k) => { x.beginPath(); x.moveTo(p + k * u * .09, q); x.lineTo(p + k * u * .17, q - u * (k ? .17 : .26)); x.stroke(); }); }
      const line = (o, c, lw) => { x.strokeStyle = c; x.lineWidth = lw * u; [-1, 1].forEach((s) => { x.beginPath(); for (let a = -N; a <= N; a += .5) x.lineTo(...P(a, L.zr(a) + s * (hw(a) + o))); x.stroke(); }); }; line(.2, '#5BAA42', .62); line(.1, '#EAD9A0', .3); line(0, C.ink, .16);
    });
    const strip = (rows, idx, mat, uv) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(rows, 3)); if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.receiveShadow = true; return S.add(m); };
    const quad = (I, i) => { const a = i * 2 - 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); };
    const grassM = K.naqsh(new T.MeshToonMaterial({ map: tex, gradientMap: gm })), bankM = new T.MeshToonMaterial({ color: '#8A6A3C', gradientMap: gm, side: T.DoubleSide });
    [-1, 1].forEach((s) => { const V = [], U = [], I = [], B = [], J = []; for (let i = 0, x = -N; x <= N + .01; x += .5, i++) { const e = L.zr(x) + s * hw(x), a = s < 0 ? -N : e, b = s < 0 ? e : N; V.push(x, 0, a, x, 0, b); U.push((x + N) / N / 2, 1 - (a + N) / N / 2, (x + N) / N / 2, 1 - (b + N) / N / 2); B.push(x, .01, e, x, -.9, e - s * .06); if (i) { quad(I, i); quad(J, i); } } strip(V, I, grassM, U); strip(B, J, bankM); });
    const wave = K.canvasTex(256, 256, (x) => { x.fillStyle = C.blue; x.fillRect(0, 0, 256, 256); x.fillStyle = '#6CC5EE'; x.fillRect(0, 40, 256, 176); x.lineCap = 'round'; x.lineWidth = 9; [[30, 66, 50, '#E8F8FF'], [120, 128, 60, '#E8F8FF'], [60, 196, 44, C.foam], [190, 92, 34, C.foam], [200, 180, 30, '#E8F8FF']].forEach(([a, b, l, c]) => { x.strokeStyle = c; x.beginPath(); x.moveTo(a, b); x.lineTo(a + l, b); x.stroke(); }); }); wave.wrapS = wave.wrapT = T.RepeatWrapping;
    { const V = [], U = [], I = []; for (let i = 0, x = -N; x <= N + .01; x += .5, i++) { V.push(x, -.42, L.zr(x) - hw(x) - .1, x, -.42, L.zr(x) + hw(x) + .1); U.push(x / 2.6, 1, x / 2.6, 0); if (i) quad(I, i); } strip(V, I, K.wet(new T.MeshBasicMaterial({ map: wave })), U); }
    // ما بعد الساحة للشاشات العريضة: المرج والنهر يكملان إلى الأفق
    { const far = K.groundM({ ground: '#62B04A', b: '#6CB954', kind: 'grass' }), flat = (m, w, d, x, y, z) => { const q = new T.Mesh(new T.PlaneGeometry(w, d), m); q.rotation.x = -Math.PI / 2; q.position.set(x, y, z); q.receiveShadow = true; S.add(q); }, wm = K.wet(new T.MeshBasicMaterial({ color: '#66C0EB' }));
      [-1, 1].forEach((s) => { const e = L.zr(s * N), h = hw(s * N); flat(far, 70, 70 + e - h, s * (N + 35), 0, (-70 + e - h) / 2); flat(far, 70, 70 - e - h, s * (N + 35), 0, (70 + e + h) / 2); flat(wm, 70, h * 2 + .2, s * (N + 35), -.42, e); flat(far, N * 2, 53, 0, 0, s * (N + 26.5)); }); }
    // الثابت كله في شبكة واحدة
    const B = Rkn.open(K, S, 'pass'), X = B && Sets.pass(S, K, B, { L, AX, AZ, POW, RW, edge }); // الحديقة من بلندر (sets/pass.js)، وإلا فالشكل القديم
    if (!B) {
    const fix = new T.Group(), put = (o, x, z, y = 0, a = 0) => { fix.add(K.at(o, x, y, z, a)); return o; }, rr = Core.rng('deco' + L.box.length + L.zr(1));
    L.bridge.forEach((b) => { const g = K.group(K.at(K.box(b.w * 2, .2, b.h * 2 + .2, C.light), 0, .04)); for (let i = 1; i < 6; i++) g.add(K.at(K.box(b.w * 2, .02, .05, C.dark, 0), 0, .15, -b.h + i * b.h / 3)); [-1, 1].forEach((s) => { g.add(K.at(K.box(.2, .2, b.h * 2 + .3, C.kraft), s * b.w, .5)); [-1, 0, 1].forEach((k) => g.add(K.at(K.box(.26, .62, .26, C.dark), s * b.w, .3, k * b.h))); }); put(g, b.x, b.z, 0, b.a); });
    L.box.forEach((b) => { put(K.crate(b.w, b.h, b.d, b.c < .3 ? C.red : b.c < .5 ? C.yel : C.tape), b.x, b.z, 0, b.a); if (b.c > .72) put(K.crate(.8, .6, .7), b.x - .2, b.z, b.h, b.a + .5); });
    L.stone.forEach((b) => put(K.stone(b.q), b.x, b.z)); [[20, -9, 2], [25, 6, 2.4], [19.5, 13, 1.8], [30, -14, 2.6], [34, 10, 2.2]].forEach(([x, z, r]) => [-1, 1].forEach((s) => put(K.tree(r), s * x, z * (s > 0 ? 1 : .9))));
    for (let i = 0, k = 40; i < k; i++) { const a = i / k * 6.2832, c = Math.cos(a), s = Math.sin(a), q = Math.pow(Math.pow(Math.abs(c), POW) + Math.pow(Math.abs(s), POW), -1 / POW), x = c * q * (AX + .72), z = s * q * (AZ + .72), g = Math.abs(L.gap(x, z)); if (g < RW / 2 + .62) continue; const r = .5 + rr() * .2, m = K.part(new T.SphereGeometry(r, 14, 9), new T.SphereGeometry(r + .06, 14, 9), i % 3 ? C.leaf : C.leaf2); m.scale.y = .8; put(m, x, z, .18); if (i % 5 === 1) { const f = K.flower([C.cream, C.yel, '#F49AB1'][i % 3]); f.scale.setScalar(1.3); put(f, x, z + .1, .25); } }
    [[-8.6, -9.6, 1.25], [8.7, -9.2, 1.35], [-3.3, -11.8, 1.3], [3, -12.3, 1.5], [-9.1, -5, 1], [9.2, -4, .95], [-9.2, 5, 1], [9.2, 5.6, 1.05], [-8.2, 10.2, 1], [8.4, 10.4, .95]].forEach(([x, z, q]) => { if (Math.abs(L.gap(x, z)) > RW / 2 + .9) put(K.tree(q), x, z); });
    put(K.crate(1.7, 1.1, 1.3), -.2, -10.9, 0, .2); put(K.crate(1.1, .8, 1, C.red), 1.4, -10.7, 0, -.3); put(K.crate(1, .7, .9), -.4, -10.9, 1.1, .5);
    for (let i = 0; i < 26; i++) { const x = (rr() - .5) * 13, z = (rr() - .5) * 17; if (edge(x, z) > .8 || Math.abs(L.gap(x, z)) < RW / 2 + .5 || L.hit(x, z, .3) || L.onBridge(x, z)) continue; put(i % 3 ? K.tuft() : K.flower([C.cream, C.yel, '#F49AB1'][i % 9 / 3 | 0]), x, z); }
    S.add(K.bake(fix));
    }
    // حياة: زنابق على الماء، وقارب كرتون، وفراشات
    const pads = [-4.9, .9].map((x, i) => { const g = K.group(K.at(K.cyl(.42, .42, .06, C.leaf2, 14, .05), 0, 0)); if (i) { const f = K.flower('#F49AB1'); g.add(K.at(f, .05, -.2, 0)); } const b = B ? B.one('zmb', { shadow: false }) : K.bake(g); b.position.set(x, -.36, L.zr(x) + (i ? .5 : -.45)); return S.add(b); });
    const boat = S.add(K.bake(K.group(K.at(K.box(.95, .3, .55, C.kraft, .06), 0, .12), K.at(K.box(.75, .06, .36, C.dark, 0), 0, .28), K.at(K.cyl(.03, .03, .8, C.ink, 6, 0), 0, .6), K.at(K.box(.05, .42, .4, C.red, .04), .03, .74, .22))));
    const flies = ['#F49AB1', C.yel, '#FFFFFF'].map((c, i) => { const g = new T.Group(), w = [-1, 1].map((s) => { const p = new T.Group(), m = new T.Mesh(new T.CircleGeometry(.2, 8), K.flat(c, { side: T.DoubleSide })), k = new T.Mesh(new T.CircleGeometry(.26, 8), K.flat(C.ink, { side: T.DoubleSide })); m.rotation.x = k.rotation.x = -Math.PI / 2; m.position.set(s * .2, .02, 0); k.position.set(s * .2, 0, 0); p.add(m, k); g.add(p); return p; }); S.add(g); return { g, w, i }; });

    const flatRing = (a, b, c, y) => { const m = new T.Mesh(new T.RingGeometry(a, b, 30), new T.MeshBasicMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; };
    const markRing = (a, b, c) => K.group(flatRing(a, b, c, .05), flatRing(a - .07, b + .07, C.ink, .035));
    const H = {}, pots = [], fx = [];
    // دلو الصمغ: وجه خبيث وصمغ يفيض ويكبر
    function pot() {
      const g = new T.Group(), b = new T.Group(); b.add(K.at(K.cyl(.56, .42, .74, C.cream, 18, .08), 0, .37)); b.add(K.at(K.cyl(.575, .56, .16, C.red, 18, .05), 0, .7)); [[.5, .2, .1], [-.36, .42, .28], [.1, .54, .36], [-.5, -.16, .2], [.2, -.5, .3]].forEach(([x, z, l]) => b.add(K.at(K.cyl(.09, .11, l + .2, GLUE, 8, .045), x, .72 - l / 2, z)));
      const body = K.bake(b), top = K.ball(.5, GLUE, .08), f = new T.Mesh(new T.PlaneGeometry(1.04, .78), new T.MeshBasicMaterial({ map: K.faceTex('sly'), transparent: true, depthWrite: false })); top.scale.y = .62; top.position.y = .78; f.position.set(0, .31, .6); f.rotation.x = -.14; const bub = [0, 1, 2].map((i) => { const m = K.ball(.13, GLUE, .05); top.add(m); return m; }); g.add(body, top, f); S.add(g);
      return { g, top, f, bub, id: null, from: new T.Vector3(), k: 1, ph: 0, face: 'sly', hot: 0 };
    }
    const potOf = (i) => pots[i] || (pots[i] = pot());
    const ringHot = [0, 1].map(() => S.add(markRing(.95, 1.2, C.red))); ringHot.forEach((r) => { r.visible = false; });
    const V = { S, K, L, H,
      hero(id, av, name, me) { const g = K.hero(av), q = new T.Group(); g.scale.setScalar(HS); q.add(g); S.add(q); const lb = name ? S.add(K.label(name, { h: me ? .86 : .74, top: true, bg: me ? C.yel : C.cream })) : null, ring = me ? S.add(markRing(.82, .98, C.yel)) : null, rip = S.add(flatRing(.72, .86, '#E8F8FF', 0)); rip.visible = false; return (H[id] = { q, g, lb, ring, rip, me, x: 0, z: 0, a: 0, v: 0, lift: 0, st: 'ok', pop: 0, up: (id.charCodeAt(id.length - 1) + id.charCodeAt(1)) % 2 }); },
      /* كل إطار: موضع الشخصية وحالتها ok | stuck | win | off */
      set(id, x, z, st, hot, dt, t) {
        const h = H[id]; if (!h) return; const dx = x - h.x, dz = z - h.z, v = dt ? Math.hypot(dx, dz) / dt : 0; h.v += ((h.fresh ? v : 0) - h.v) * Math.min(1, dt * 14); if (h.fresh && v > .6 && st === 'ok') h.a = Math.atan2(dx, dz); h.fresh = 1; h.x = x; h.z = z; h.hot = hot;
        const wet = L.wet(x, z), y = st === 'stuck' ? (wet ? -.42 : 0) : wet ? -.55 : L.onBridge(x, z) ? .14 : 0; h.lift += (y - h.lift) * Math.min(1, dt * 12);
        if (wet && !h.wet && st === 'ok') { S.puff(x, .1, z, ['#E8F8FF', '#8AD3F0', '#4DB2E3'], 8, 2.6); if (h.me) Snd.play('splash', .5, 1.3); } h.wet = wet;
        const run = h.v > .7 && st === 'ok'; if (!run && st !== 'stuck') h.idle = (h.idle || 0) + dt; else h.idle = 0;
        const want = st === 'win' || h.idle > .35 ? 0 : h.a; const da = ((want - h.q.rotation.y + Math.PI * 5) % (Math.PI * 2)) - Math.PI; h.q.rotation.y += da * Math.min(1, dt * 13);
        const g = h.g; if (h.pop > 0) h.pop -= dt; const sq = h.pop > 0 && !still ? Math.sin(h.pop * 30) * h.pop * .5 : 0; g.scale.set(HS * (1 - sq), HS * (1 + sq), HS * (1 - sq)); g.rotation.set(0, 0, 0); g.position.set(0, 0, 0);
        if (st === 'stuck') { g.mood('dizzy'); if (h.up) { g.anim('run'); g.rotation.z = Math.PI; g.position.y = 2.15 * HS; g.rotation.x = still ? 0 : Math.sin(t * 5) * .1; } else { g.anim('fall'); g.rotation.x = -1.25; g.position.set(0, .62, .7); } h.q.rotation.y = h.up ? .25 : (id.charCodeAt(2) % 7 - 3) * .16; }
        else { g.mood(st === 'win' ? 'happy' : st === 'off' ? 'sleep' : hot === 2 ? 'shock' : hot ? 'sly' : h.near ? 'shock' : 'idle').anim(st === 'win' ? 'cheer' : run ? 'run' : 'idle'); if (hot && !run) g.anim('wave'); }
        g.tick(t); h.q.position.set(x, h.lift, z);
        if (h.lb) { h.lb.visible = st !== 'stuck'; h.lb.position.set(x, h.lift + 2.2 * HS + .35, z); }
        if (h.ring) { h.ring.visible = st !== 'stuck' && !hot; h.ring.position.set(x, Math.max(-.36, h.lift), z); h.ring.scale.setScalar(1 + (still ? 0 : Math.abs(Math.sin(Math.floor(t * 12) / 12 * 4)) * .1)); }
        h.rip.visible = wet && st !== 'stuck'; if (h.rip.visible) { h.rip.position.set(x, -.38, z); h.rip.scale.setScalar(1.1 + (still ? 0 : (t * 1.4 % 1) * .5)); }
      },
      /* list: [{ id, heat 0..1, lock }] */
      pots(list, dt, t) {
        [0, 1].forEach((i) => { const p = list[i], r = ringHot[i], o = p ? potOf(i) : pots[i]; if (!o) { r.visible = false; return; } const h = p && H[p.id]; if (!h) { o.g.visible = r.visible = false; o.id = null; o.hot = 0; return; }
          if (o.id !== p.id) { if (o.id === null) { o.from.set(h.x, 15, h.z); o.dur = .5; o.drop = 1; } else { o.from.copy(o.g.position); o.dur = .24; o.drop = 0; } o.k = 0; o.id = p.id; o.g.visible = true; }
          const was = o.k; o.k = Math.min(1, o.k + dt / o.dur); const ty = h.lift + 2.12 * HS + (h.v > .7 && !still ? Math.abs(Math.sin(t * 11)) * .12 : 0), k = o.k; o.g.position.set(o.from.x + (h.x - o.from.x) * k, (o.drop ? o.from.y + (ty - o.from.y) * k * k : o.from.y + (ty - o.from.y) * k + Math.sin(k * Math.PI) * 1.3), o.from.z + (h.z - o.from.z) * k);
          if (was < 1 && k >= 1) { h.pop = .4; if (o.drop) { Snd.play('thud', h.me ? .9 : .5, 1.2); S.shake(.12); } }
          const q = p.lock ? 1.15 : p.heat; o.ph += dt * (5 + q * q * 26); const b = still ? 0 : Math.sin(o.ph), sc = 1.08 + q * .42 + b * (.04 + q * .07); o.g.scale.set(sc * (1 + b * .03), sc * (1 - b * .03), sc); o.g.rotation.set(-.62, 0, still ? 0 : Math.sin(o.ph * .5) * (.1 + q * .16)); if (!still && q > .7) o.g.position.x += (Math.random() - .5) * .16 * q;
          o.top.scale.set(.96 + q * .36, .55 + q * .7, .96 + q * .36); o.bub.forEach((m, j) => { const u = (t * (.7 + q * 2) + j / 3) % 1, a = j * 2.1 + Math.floor(t * (.7 + q * 2) + j / 3) * 1.7; m.position.set(Math.cos(a) * .3, .32 + u * .22, Math.sin(a) * .3); m.scale.setScalar(Math.sin(u * Math.PI) * 1.2 + .01); });
          if (h.lb) h.lb.position.set(h.x, h.lift + 2.12 * HS + 1.75 * sc + .2, h.z - .75 * sc);
          const fc = p.lock ? 'dizzy' : q > .78 ? 'shock' : q > .45 ? 'happy' : 'sly'; if (fc !== o.face) { o.face = fc; o.f.material.map = K.faceTex(fc); }
          r.visible = true; r.position.set(h.x, Math.max(-.34, h.lift) + .01, h.z); r.scale.setScalar(1 + (still ? 0 : (b + 1) * .09)); });
      },
      // بركة صمغ وشرائط لاصقة، والفاعل عالق فيها
      splat(id, quiet, keep) {
        const h = H[id]; if (!h) return; const g = new T.Group(), y = h.wet ? -.4 : L.onBridge(h.x, h.z) ? .16 : .02; const rq = Core.rng(id + L.glue.length); [[0, 0, 1.25], [.9, .3, .55], [-.85, .45, .6], [.3, -.9, .5], [-.5, -.75, .55], [.55, .95, .45]].forEach(([a, b, q]) => { const m = K.ball(q, GLUE, .07); m.scale.y = .12; g.add(K.at(m, a, .04, b)); });
        for (let i = 0; i < 6; i++) { const m = K.box(.2, .05, .7 + rq() * .5, i % 2 ? C.tape : C.kraft, .035); m.position.set(Math.cos(i * 1.05) * (1.1 + rq() * .5), .12, Math.sin(i * 1.05) * (1.1 + rq() * .5)); m.rotation.set(rq() * .3, rq() * 3, 0); g.add(m); }
        const q = K.bake(g); q.position.set(h.x, y, h.z); S.add(q); const e = { q, k: quiet ? 1 : 0, id }; fx.push(e); L.glue.push({ x: h.x, z: h.z });
        if (quiet) return; S.puff(h.x, 2.4, h.z, BITS, 26, 5.4); S.shake(h.me ? .7 : .35); h.pop = .5;
      },
      loop(f) { S.loop((t, dt) => { if (X) X.tick(t); const now = performance.now(), d = V.t0 ? Math.min(.3, (now - V.t0) / 1000) : dt; V.t0 = now; f(t, d); const q = Math.floor(t * 12) / 12; wave.offset.x = -Math.floor(t * 10) / 10 * .22;
        pads.forEach((p, i) => { p.rotation.y = Math.sin(q * .9 + i) * .3; }); const bx = still ? 0 : Math.sin(q * .16) * .9; boat.position.set(bx - .4, -.42 + Math.sin(q * 2) * .04, L.zr(bx - .4) - .25); boat.rotation.set(0, -Math.atan(L.sl(bx)), Math.sin(q * 2.3) * .08);
        flies.forEach((f2) => { const a = t * .35 + f2.i * 2.1; f2.g.position.set(Math.cos(a) * (4 + f2.i) + Math.sin(a * 3.1), 2.6 + Math.sin(a * 5) * .4, Math.sin(a * 1.3) * 6); f2.g.rotation.y = -a; const w = still ? .4 : Math.abs(Math.sin(t * 13 + f2.i)) * 1.1; f2.w[0].rotation.z = -w; f2.w[1].rotation.z = w; });
        fx.forEach((e) => { if (e.k < 1) { e.k = Math.min(1, e.k + d * 5); } e.q.scale.setScalar(.2 + .8 * e.k); });
        const m = V.follow, H0 = S.home; if (m && !still) { V.cx += (m.x * .06 - V.cx) * Math.min(1, d * 2); V.cz += (m.z * .05 - V.cz) * Math.min(1, d * 2); } S.cam.position.set(H0.p.x + V.cx, H0.p.y, H0.p.z + V.cz); S.cam.lookAt(H0.l.x + V.cx * .55, H0.l.y, H0.l.z + V.cz * .55); }); },
      cx: 0, cz: 0, stop: S.stop };
    S.fit([[-AX - .25, 0, 4], [AX + .25, 0, 4], [-AX, 0, -4], [AX, 0, -4], [0, 0, AZ + .7], [0, 4.4, -AZ - .6]], [0, 1, .62], .012);
    return V;
  }

  /* ---------- الواجهة ---------- */
  const CSS = `.ps-chip{position:absolute;top:-15px;left:50%;transform:translateX(-50%) rotate(-1.2deg);z-index:4;white-space:nowrap;pointer-events:none;font:400 clamp(21px,6.4vw,28px)/1.15 Lalezar,Tahoma,sans-serif;padding:2px 16px 6px;border:3px solid var(--ink);background:var(--cream);color:var(--ink)}
.ps-chip.hot{background:var(--red);color:#fff;-webkit-text-stroke:0;font-size:clamp(25px,7.6vw,34px)}.ps-chip.gold{background:var(--yel)}.ps-chip.hot b,.ps-chip b{font-weight:400}.ps-chip:empty{display:none}
.ps-rim{position:absolute;inset:0;pointer-events:none;z-index:2;box-shadow:inset 0 0 0 7px var(--red);opacity:0}.ps-rim.on{opacity:1}
.ps-n{display:flex;gap:14px;align-items:center;font:400 22px/1 Lalezar,Tahoma,sans-serif}.ps-n span{display:flex;gap:5px;align-items:center}.ps-n i{width:17px;height:17px;border:3px solid var(--ink);background:#FBE08A}.ps-n i.no{background:rgba(43,33,24,.3)}
.ps-say{font-size:clamp(20px,5.6vw,26px)!important}.ps-no{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:20px;font-size:20px}
body.tv .ps-chip{font-size:40px}.ps-tv{position:absolute;z-index:4;bottom:14px;inset-inline-start:14px;background:var(--cream);border:3px solid var(--ink);padding:6px 14px 9px;font-size:30px}`;
  const style = () => { if (document.getElementById('ps-css')) return; const s = document.createElement('style'); s.id = 'ps-css'; s.textContent = CSS; document.head.append(s); };
  const FIELD = '<div class="field"><div class="layer"></div><div class="ps-rim"></div><div class="pops"></div></div><div class="ps-chip" role="status"></div>';
  const buzz = (n) => { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };
  const plays = (c) => c.me && Core.actOf(c.s).includes(c.me);
  const tint = (ids, p) => { const u = Cast.uniq(ids, p), o = {}; ids.forEach((i) => { o[i] = Cast.dye(p[i] && p[i].av, u[i]); }); return o; };
  let cur = null;

  function open(c, box) {
    style(); box.innerHTML = FIELD; box.style.position = 'relative'; if (c.tv) box.insertAdjacentHTML('beforeend', '<div class="ps-n ps-tv"></div>'); const F = box.firstChild, pops = F.querySelector('.pops'), chip = box.querySelector('.ps-chip'), rim = F.querySelector('.ps-rim');
    const s = c.s, ids = Core.actOf(s), key = s.seed + s.k + 'pass', mine = !!plays(c), L = layout(key), at0 = spawn(ids, key), trk = Live.track(170), P = {}, team = Core.vs(s) ? Object.fromEntries(ids.map((i) => [i, Core.side(s, i)])) : null;
    let live = true, V = null, stick = null, busy = false, seal = -1, seen = null, seenAt = 0, told = false, st = null, first = true, sent = null, beat = 0, chipT = '', off = {}, dead = false, prev = null; const sims = {}, shown = new Set();
    let mis = null; const kick = {}, seenAtP = {}; // mis: «ارجع شاغب» (mischief.js)، kick دفعة قصيرة لمن أصابته رمية
    const T = () => c.now() - s.t0, act = (id) => (c.a && c.a[id]) || null, isBot = (id) => !!(c.p[id] && c.p[id].b), isOn = (id) => !!(c.p[id] && c.p[id].on), name = (id) => c.nm(id);
    const m0 = (id) => { const m = act(id) && act(id).m; return m && isFinite(m.x) && isFinite(m.y) ? { x: m.x, z: m.y } : Object.assign({}, at0[id]); };
    const me = mine ? m0(c.me) : null;
    ids.forEach((id) => { P[id] = m0(id); });
    const log = () => { const w = c.w, o = []; for (let i = 0; w && w[i] && i !== seal; i++) o.push(w[i]); return o; };
    const calc = () => { const w = log(), j = w.length + (w.length ? JSON.stringify(w[w.length - 1]) : ''); if (j !== seen) { seen = j; seenAt = performance.now(); } return (st = replay(ids, key, w, T(), team)); };
    // كتابة واحدة في كل مرة: إن سبقنا أحد إلى الرقم نعيد الحساب ثم نحاول
    const share = (v, isSeal) => { if (busy || !st) return; busy = true; const i = st.n; if (isSeal) seal = i; const done = () => { busy = false; if (seal === i) seal = -1; }; c.share(i, Object.assign({ t: Math.round(T()), q: 0 }, v)).then(done, done); };
    const near = (id, list) => { let b = null, d = 99; list.forEach((i) => { const q = Math.hypot(P[i].x - P[id].x, P[i].z - P[id].z); if (q < d) { d = q; b = i; } }); return [b, d]; };
    const alive = () => ids.filter((i) => st.life[i] > 0), free = () => alive().filter((i) => !st.pots.some((p) => p.c === i));

    /* قرارات السجل: التسليم من جهاز الحامل، والختم والانقطاع من جهاز القائد (ومن بعده إن تأخر) */
    function judge() {
      if (!st || st.over || busy) return; const t = T(), boss = c.boss();
      if (dead && mine && st.life[c.me] > 0) return share({ id: c.me, to: c.me, q: 2 });
      if (st.ph === 'lock' && mine) { const hs = Core.online(c.p).filter((i) => !c.p[i].b), r = Math.max(0, hs.indexOf(c.me)); if (t > st.B + (boss ? 320 : 1000 + r * 450)) { const [a, b] = st.pots; share({ id: a ? a.c : c.me, to: b ? b.c : a ? a.c : c.me, t: st.B, q: 3, j: st.wave }, true); } return; }
      if (boss) for (const id of ids) { if (!(st.life[id] > 0) || isBot(id)) continue; if (isOn(id)) { delete off[id]; continue; } off[id] = off[id] || t; const gone = t - off[id], p = st.ph === 'hold' && st.pots.find((q) => q.c === id);
        const ok = p ? free().filter((i) => Core.foe(c.s, i, id) && isOn(i) && !(p.prev === i && t - p.at < BACK)) : []; if (gone > 6000) return share({ id, to: (p && near(id, ok)[0]) || id, q: 2 }); if (p && gone > 1200 && ok.length) return share({ id, to: near(id, ok)[0], q: 1 }); }
      if (st.ph !== 'hold' || t > st.B - 10) return;
      for (const p of st.pots) { if (!(p.c === c.me ? !dead : boss && isBot(p.c)) || t - p.at < 300) continue; const [to, d] = near(p.c, free().filter((i) => Core.foe(c.s, i, p.c) && !(p.prev === i && t - p.at < BACK))); if (to && d < TAG) return share({ id: p.c, to, t: Math.round(t) }); }
    }
    const settled = () => !busy && performance.now() - seenAt > 550;
    function finish(force) { if (!mine || told || (act(c.me) && act(c.me).f)) return; if (!st) calc(); if (force || ((st.out[c.me] || st.over) && settled())) { told = true; c.submit('f', result(st, c.me)); } }
    const tick = () => { if (!live) return; calc(); const w = performance.now() - moved; if (w > 350) move(moved ? Math.min(1.2, w / 1000) : 0); else judge(); if (!V) hud(T()); finish(); };

    /* العرض */
    const pop = (id, html, cls, ms = 1500) => { const h = P[id]; if (!V || !h) return; while (pops.children.length > 2) pops.firstChild.remove(); const e = document.createElement('div'); e.className = 'say ps-say ' + cls; const [l, t] = V.S.toScreen(h.x, 4.9, h.z); e.style.left = cl(l, 24, 76) + '%'; e.style.top = cl(t, 16, 90) + '%'; e.innerHTML = html; pops.append(e); setTimeout(() => e.remove(), ms); };
    const say = (t, k = '') => { if (chipT === t + k) return; chipT = t + k; chip.className = 'ps-chip ' + k; chip.innerHTML = t; };
    function events() {
      const holders = st.pots.map((p) => p.c + ':' + p.n), now = st.pots.map((p) => p.c);
      st.hits.forEach((h) => { const k = h.w + h.id; if (shown.has(k)) return; shown.add(k); const quiet = first; V.splat(h.id, quiet); if (quiet) return; Snd.play('lid', 1, .8); Snd.play('splash', .8, .7); Snd.play('tape', .6); const self = h.id === c.me, over = !(st.life[h.id] > 0); if (self) buzz([40, 40, 90]); pop(h.id, self ? (over ? 'انلصقت!' : 'لصقة أولى!') : `انلصق ${name(h.id)}!`, self ? 'red' : '', 2200); });
      if (prev && !first) st.pots.forEach((p, i) => { const was = prev[i]; if (!was || (was.c === p.c && was.n === p.n)) { if (!was && p.c === c.me) buzz(60); return; } Snd.play('stick', p.c === c.me || was.c === c.me ? 1 : .4, 1.1); const h = V.H[p.c]; if (h) V.S.puff(h.x, 2.6, h.z, BITS, 7, 2.2); if (p.c === c.me) { buzz([50, 30, 50]); V.S.shake(.3); } else if (was.c === c.me) pop(p.c, pick(['مرّرتها!', 'خذها!', 'لك هدية!']), 'gold', 1300); });
      prev = st.pots.map((p) => ({ c: p.c, n: p.n })); if (st.over && !shown.has('over')) { shown.add('over'); const w = alive()[0]; if (w && !first) { Snd.play('win', .7); V.S.puff(P[w].x, 3, P[w].z, ['#F7C94B', '#E8593F', '#FFF6E3', '#6FB1E0'], 24, 4.6); } } first = false; return holders;
    }
    function hud(t) {
      const my = mine && st.life[c.me] > 0, hot = my && st.pots.some((p) => p.c === c.me);
      if (st.over) { const w = alive()[0]; say(w === c.me && w ? 'نجوت! ما لصقت' : w ? `${name(w)} آخر الناجين` : 'خلصت الجولة', w === c.me ? 'gold' : ''); }
      else if (dead) say('تفرّج هالجولة'); else if (t < FIRST - 200) say(mine ? 'انتشروا! الدلو نازل' : 'الدلو نازل');
      else if (hot && st.ph === 'lock') say('بينفجر!', 'hot'); else if (hot) say('معك! الحق أحد', 'hot');
      else if (mine && !my) say(alive().length > 1 ? 'انلصقت! شاغب الباقي' : 'انلصقت! شجّع الباقي'); else if (st.ph === 'wait') say('الدلو الجاي على مين؟');
      else if (my) say(st.pots.length > 1 ? 'دلوين! اهرب' : `اهرب من ${name(st.pots[0] ? st.pots[0].c : '')}`); else say(st.pots[0] ? `الدلو مع ${name(st.pots[0].c)}` : '');
      const q = hot ? cl((t - st.S) / (st.B - st.S), 0, 1) : 0; rim.classList.toggle('on', !!hot && (K0.still || Math.sin(performance.now() / (150 - q * 80)) > -.2));
      const e = box.parentNode && box.parentNode.querySelector('.ps-n'), h = ids.length === 2 ? ids.map((i) => `<span>${i === c.me ? 'أنت' : name(i)}<i class="${st.life[i] < 2 ? 'no' : ''}"></i><i class="${st.life[i] < 1 ? 'no' : ''}"></i></span>`).join('') : `<span>باقي ${alive().length} من ${ids.length}</span>`; if (e && e._h !== h) { e._h = h; e.innerHTML = h; }
    }
    let K0 = { still: false };
    const locked = (id) => !(st.life[id] > 0) || (st.stuck[id] || 0) > T(), hold = (id) => st.pots.find((p) => p.c === id); let moved = 0;
    // حركتي وحركة الآليين. تعمل أيضًا بلا رسم: جهاز لا يدعم 3D، أو صفحة القائد في الخلفية
    function move(dt) {
      moved = performance.now(); const now = T(), boss = c.boss();
      const speed = (id, k) => { const p = hold(id); return RUN * k * (p ? (now - p.at < 380 && p.n ? .35 : HOT) : 1); };
      for (let d = dt; d > 0; d -= .05) { const q = Math.min(.05, d);
        if (mine && !dead && !locked(c.me) && now > 500 && !st.over) { const l = Math.hypot(stick.x, stick.y), g = l ? Math.min(1, l * 1.35) / l : 0; walk(L, me, stick.x * g, stick.y * g, speed(c.me, 1), q); if (!hold(c.me)) alive().forEach((i) => { if (i === c.me || hold(i)) return; const x = me.x - P[i].x, z = me.z - P[i].z, r = Math.hypot(x, z); if (r < .95 && r > .01) { me.x += x / r * q * 1.6; me.z += z / r * q * 1.6; } }); }
        if (boss) Object.keys(sims).forEach((i) => { const m = sims[i]; if (locked(i) || st.over || performance.now() - m.seen > 900) return; walk(L, m, m.dx || 0, m.dz || 0, speed(i, m.sk), q); });
        [mine && !dead ? c.me : null, ...(boss ? Object.keys(sims) : [])].forEach((i) => { const k = i && kick[i]; if (k && moved < k.t && !locked(i)) walk(L, i === c.me ? me : sims[i], k.x, k.z, 5.2, q); }); }
      ids.forEach((id) => { if (id === c.me) { P[id].x = me.x; P[id].z = me.z; return; } if (boss && sims[id]) { P[id].x = sims[id].x; P[id].z = sims[id].z; return; } const m = trk.at(id); if (m && isFinite(m.x)) { P[id].x = m.x; P[id].z = m.y; } });
      if (mine && (!sent ? Math.hypot(me.x - at0[c.me].x, me.z - at0[c.me].z) > .05 : Math.hypot(me.x - sent.x, me.z - sent.z) > .04) && c.live(c.me, { x: r2(me.x), y: r2(me.z) })) sent = { x: me.x, z: me.z };
      if (boss) Object.keys(sims).forEach((i) => { const m = sims[i], n = performance.now(); if (n - (m.sentAt || 0) > 165 && (m.sx === undefined || Math.hypot(m.x - m.sx, m.z - m.sz) > .06) && c.live(i, { x: r2(m.x), y: r2(m.z) })) { m.sentAt = n; m.sx = m.x; m.sz = m.z; } });
      judge();
    }
    function frame(t, dt) {
      if (!live) return; calc(); move(dt); const now = T();
      const heat = cl((now - st.S) / (st.B - st.S || 1), 0, 1), lock = st.ph === 'lock'; events(); hud(now); const wv = st.over && alive();
      ids.forEach((id) => { const h = V.H[id], hp = hold(id); h.near = !hp && st.pots.some((p) => P[p.c] && Math.hypot(P[p.c].x - P[id].x, P[p.c].z - P[id].z) < 3.2); V.set(id, P[id].x, P[id].z, locked(id) ? (st.out[id] && st.out[id].left ? 'off' : 'stuck') : wv ? 'win' : !isOn(id) ? 'off' : 'ok', hp ? (lock || heat > .8 ? 2 : 1) : 0, dt, t); });
      V.pots(st.pots.map((p) => ({ id: p.c, heat, lock })), dt, t); mischief(now, dt);
      if (st.pots.length) { const hot = !!hold(c.me); beat -= dt; if (beat <= 0) { beat = lock ? .09 : .75 - heat * .58; Snd.play('tap2', hot ? .4 + heat * .4 : .08 + heat * .14, .8 + heat * .7); } }
    }
    // من انلصق يرمي من مكانه على الباقين
    function mischief(now, dt) {
      if (!mis) return; mis.tick(now, ids.filter((i) => c.p[i]).map((i) => { const p = P[i], s = seenAtP[i] || (seenAtP[i] = { x: p.x, z: p.z, vx: 0, vz: 0 }); if (dt > 0) { s.vx += ((p.x - s.x) / dt - s.vx) * .25; s.vz += ((p.z - s.z) / dt - s.vz) * .25; } s.x = p.x; s.z = p.z; return { id: i, me: i === c.me, x: p.x, z: p.z, vx: s.vx, vz: s.vz, out: !(st.life[i] > 0) || !!st.over, off: !isOn(i) }; }));
      if (mis.on && stick.stop) { stick.stop(); stick = { x: 0, y: 0 }; }
    }
    const api = { c, box, L, team, get mis() { return mis; }, get st() { return st || calc(); }, P, T, sims, me, trk, get V() { return V; }, isOn,
      update() { if (!live) return; ids.forEach((id) => { if (id !== c.me && act(id)) trk.push(id, act(id).m); }); },
      sim(id, mem) { if (!sims[id]) { const p = P[id] || m0(id); sims[id] = mem; mem.x = p.x; mem.z = p.z; mem.sk = mem.sk || .84 + Math.random() * .12; } sims[id].seen = performance.now(); return sims[id]; },
      settled, finish, stop() { if (!live) return; live = false; clearInterval(iv); if (mis) mis.stop(); if (stick && stick.stop) stick.stop(); if (V) V.stop(); if (cur === api) cur = null; } };
    api.update(); const iv = setInterval(tick, 100); stick = mine ? Live.pad(F) : { x: 0, y: 0, stop() {} };
    const fail = () => { if (!live) return; dead = true; F.insertAdjacentHTML('beforeend', '<div class="ps-no"><p class="card">جوالك ما يدعم هالجولة، ومحسوبة لك نقطة المشاركة</p></div>'); };
    Rkn.go('pass').then((K) => { if (!live || !F.isConnected) return; K0 = K; try { V = build(F.querySelector('.layer'), K, L); const tn = tint(ids, c.p); ids.forEach((id) => { V.hero(id, tn[id], id === c.me ? 'أنت' : c.p[id] ? c.p[id].n : 'لاعب', id === c.me); }); V.follow = me;
      mis = Mischief.play(c, { K, S: V.S, F, under: box.parentNode && box.parentNode.querySelector('.under'), y: .04, r: 1.4, seat: (i) => P[i] && { x: P[i].x, y: .4, z: P[i].z }, keep: (x, z) => { const e = edge(x, z), q = e > .9 ? Math.pow(.9 / e, 1 / POW) : 1; return [x * q, z * q]; }, push(i, x, z) { kick[i] = { x, z, t: performance.now() + 170 }; if (V && V.H[i]) V.H[i].pop = .4; }, pop: (x, z, html, cls, ms = 1500) => { if (!V) return; const e = document.createElement('div'); e.className = 'say ' + cls; const [l, t] = V.S.toScreen(x, 3.2, z); e.style.left = cl(l, 24, 76) + '%'; e.style.top = cl(t, 16, 90) + '%'; e.innerHTML = html; pops.append(e); setTimeout(() => e.remove(), ms); } });
      V.loop(frame); } catch (e) { console.warn('[khabsa] pass', e && e.message); if (V) V.stop(); V = null; fail(); } }, fail);
    const left = 2400 - T(); if (left > 700) { const d = document.createElement('div'); d.className = 'intro'; d.innerHTML = `<b>مرّرها</b><span>${ids.length === 2 ? 'لصقتين وتخسر' : 'لا ينفجر الصمغ وهو معك'}</span>`; F.append(d); setTimeout(() => d.remove(), left); }
    return api;
  }

  /* ---------- الآلي: يطارد أو يهرب، ويتردد ويتعثر كإنسان ---------- */
  function steer(L, o, dx, dz, water) { // أقرب اتجاه سالك للمطلوب
    const a = Math.atan2(dz, dx); let best = [0, 0], bs = -9; for (let i = 0; i < 16; i++) { const b = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .3927, x = Math.cos(b), z = Math.sin(b); let q = Math.cos(b - a); [.7, 1.5].forEach((r, k) => { const px = o.x + x * r, pz = o.z + z * r; if (edge(px, pz) > .96) q -= 1.1 - k * .5; if (L.hit(px, pz, BODY * .9)) q -= 1.5 - k * .7; if (L.slow(px, pz) && !L.slow(o.x, o.z)) q -= water - k * .2; }); if (q > bs) { bs = q; best = [x, z]; } } return best; }
  function think(R, id, m) {
    const st = R.st, t = R.T(), { L, P } = R, o = P[id], p = st.pots.find((q) => q.c === id), rnd = Math.random, go = (x, z, k = 1) => { m.dx = x * k; m.dz = z * k; };
    if (st.over || t < 700) return go(0, 0); if (t < (m.trip || 0)) return go(m.dx * .6, m.dz * .6); if (t > (m.nextTrip || (m.nextTrip = t + 3500 + rnd() * 5000))) { m.nextTrip = t + 4000 + rnd() * 5500; m.trip = t + 350 + rnd() * 350; return; }
    if (t < (m.wait || 0)) return; m.wait = t + 90 + rnd() * 170;
    const on = Object.keys(st.life).filter((i) => st.life[i] > 0 && i !== id && P[i]);
    if (p) {
      if (t - p.at < 420) return go(0, 0); const can = on.filter((i) => (!R.team || R.team[i] !== R.team[id]) && !st.pots.some((q) => q.c === i) && !(p.prev === i && t - p.at < BACK && on.length > 1 && !R.team));
      if (!can.includes(m.tg) || t > (m.re || 0)) { let b = 99; m.tg = null; can.forEach((i) => { const d = Math.hypot(P[i].x - o.x, P[i].z - o.z) * (.75 + rnd() * .5); if (d < b) { b = d; m.tg = i; } }); m.re = t + 1100 + rnd() * 1200; m.wade = rnd() < .3; }
      const g = P[m.tg]; if (!g) return go(0, 0); let x = g.x - o.x, z = g.z - o.z; const s1 = Math.sign(L.gap(o.x, o.z)), s2 = Math.sign(L.gap(g.x, g.z)), far = Math.hypot(x, z);
      if (s1 !== s2 && far > 2.4 && !m.wade && !L.onBridge(o.x, o.z)) { const b = L.bridge.slice().sort((u, v) => Math.hypot(u.x - o.x, u.z - o.z) + Math.hypot(u.x - g.x, u.z - g.z) - Math.hypot(v.x - o.x, v.z - o.z) - Math.hypot(v.x - g.x, v.z - g.z))[0], e = s1 * (b.h + .5), ex = b.x + Math.sin(b.a) * e, ez = b.z + Math.cos(b.a) * e; if (Math.hypot(ex - o.x, ez - o.z) > .8) { x = ex - o.x; z = ez - o.z; } else { x = b.x - o.x; z = b.z - o.z; } }
      const n = (rnd() - .5) * .45, c = Math.cos(n), s = Math.sin(n); return go(...steer(L, o, x * c - z * s, x * s + z * c, m.wade ? .2 : .7));
    }
    const th = st.pots.map((q) => P[q.c]).filter(Boolean), d = th.length ? Math.min(...th.map((q) => Math.hypot(q.x - o.x, q.z - o.z))) : 99;
    if (d > 4.6 + (m.sk || .9)) { if (!m.wp || t > m.wpT || Math.hypot(m.wp.x - o.x, m.wp.z - o.z) < .8) { for (let i = 0; i < 12; i++) { m.wp = { x: (rnd() - .5) * AX * 1.6, z: (rnd() - .5) * AZ * 1.6 }; if (Math.sign(L.gap(m.wp.x, m.wp.z)) === Math.sign(L.gap(o.x, o.z)) && !L.hit(m.wp.x, m.wp.z, 1)) break; } m.wpT = t + 1500 + rnd() * 2200; m.lazy = rnd() < .3 ? 0 : .45 + rnd() * .3; } return go(...steer(L, o, m.wp.x - o.x, m.wp.z - o.z, .9), m.lazy); }
    let bs = -99, bx = 0, bz = 0; for (let i = 0; i < 16; i++) { const a = i * .3927, x = Math.cos(a), z = Math.sin(a), px = o.x + x * 1.7, pz = o.z + z * 1.7; let q = rnd() * .55 + ((m.dx || 0) * x + (m.dz || 0) * z) * .3; th.forEach((h) => { const f = Math.hypot(px - h.x, pz - h.z), n = Math.hypot(o.x - h.x, o.z - h.z); q += (f - n) * (n < 3 ? 1.5 : .9); }); const e = edge(px, pz); if (e > .6) q -= (e - .6) * 1.6; if (L.hit(o.x + x * .8, o.z + z * .8, BODY * .9)) q -= 3; if (L.slow(o.x + x, o.z + z)) q -= L.slow(o.x, o.z) ? .4 : 1.2; if (q > bs) { bs = q; bx = x; bz = z; } }
    go(bx, bz);
  }

  const secs = (t) => { const n = Math.max(1, Math.round(t / 1000)); return n < 3 ? (n === 1 ? 'ثانية' : 'ثانيتين') : n < 11 ? n + ' ثواني' : n + ' ثانية'; };
  const gave = (n) => (!n ? 'ما مرّرها ولا مرة' : n === 1 ? 'مرّرها مرة' : n === 2 ? 'مرّرها مرتين' : `مرّرها ${n} مرات`);
  const UI = {
    get cur() { return cur; }, stop() { if (cur) cur.stop(); },
    html: (c) => `<div id="fld"><div class="field"></div></div>${c.tv ? '' : `<div class="under"><div class="ps-n"></div><span>${plays(c) ? 'اسحب بإصبعك وامش' : 'تفرّج، ودورك الجولة الجاية'}</span></div>`}`,
    play(c, el) { size(Core.actOf(c.s).length); if (cur) cur.stop(); const R = cur = open(c, el.querySelector('#fld')); c.onTimeout(() => { if (cur === R) R.finish(true); }); },
    update() { if (cur && cur.update) cur.update(); },
    bot(c, id, mem, late) { size(Core.actOf(c.s).length); const R = cur; if (!R || !R.sim) return; const m = R.sim(id, mem), st = R.st, dg = R.mis && R.mis.dodge(id); if (late || ((st.out[id] || st.over) && R.settled())) { if (!m.f) { m.f = 1; c.put(id, 'f', result(st, id)); } return; } if (st.life[id] > 0) think(R, id, m); if (dg) { m.dx = dg.x; m.dz = dg.y; } },
    show(c) {
      const R = c.s.res, o = R.ord.split(',').filter((i) => c.p[i]), top = o[0], mine = c.me && R.ok[c.me] !== undefined, pos = o.indexOf(c.me), last = o.length > 2 ? o[o.length - 1] : null, h = Core.rng(c.s.k + 'v')(), pk = (a) => a[Math.floor(h * a.length)];
      const t = mine && pos === 0 ? pk(['ما لصق فيك شي!', 'أسرع يد في المرج!', 'نظيف للنهاية!']) : mine && c.me === last ? pk(['الصمغ يحبك!', 'أول لصقة في الجولة!']) : `${c.nm(top)} آخر الناجين`;
      const sub = (i) => { const f = c.a && c.a[i] && c.a[i].f; return !f ? 'طلع من الجولة' : f.o ? `نظيف للنهاية، ${gave(f.n)}` : `صمد ${secs(f.t)}، ${gave(f.n)}`; };
      return `<h1>${t}</h1><div class="res" style="--n:${o.length}">${o.map((i, n) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - n) * .22}s"><div class="${i === last ? 'boxed' : n === 0 ? 'fly' : ''}">${Cast.svg(c.p[i].av, n === 0 ? 'happy' : R.ok[i] ? 'wink' : 'dizzy', i !== last)}${i === last ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)}<small>${sub(i)}${Mischief.tag(c, i)}</small></span>${R.done ? `<span class="pt">+${R.gain[i] || 0}</span>` : ''}</div>`).join('')}</div>`;
    }
  };

  /* ---------- الشرح: نفس الساحة ونفس الشخصيات، بحركة مكتوبة ---------- */
  const STEPS = ['اهرب من الدلو', 'معك؟ المس غيرك', 'لا ينفجر وهو معك'];
  function demo(root, av, wait, av2 = '61') { size(2);
    if (cur) cur.stop(); style(); root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm" style="position:relative;margin-top:12px">${FIELD}</div>`;
    const F = root.querySelector('.field'), chip = root.querySelector('.ps-chip'), rim = root.querySelector('.ps-rim'), hand = document.createElement('div'); hand.className = 'stick on'; hand.innerHTML = '<i></i>'; hand.style.left = '50%'; hand.style.top = '89%'; hand.style.scale = '.8'; F.append(hand); if (av2 === av) av2 = av[0] + (+av[1] + 3) % 8; const av3 = ((Cast.part(av, 0) + 3) % 16).toString(36) + ((+av[1] + 5) % 8);
    let V = null, live = true, t0 = 0, who = 'foe', step = 0, burst = false, seen = false;
    const st = (i) => { const h = root.querySelector('#dt'); if (!h) return; step = i; h.textContent = STEPS[i]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= i)); };
    // مسارات بالزمن (ثوانٍ): [ز، س، ع]
    const Q = { me: [[0, -1.6, 3.4], [.9, -1.6, 3.4], [2.7, 3.6, 4], [3.5, 4, 2.4], [3.9, 3.9, 2.4], [5.6, -1.4, 2.7], [6.1, -1.2, 2.8], [7.6, 3.4, 3.8]], foe: [[0, -4.8, 1.6], [.9, -4.8, 1.6], [2.7, 1.6, 3.6], [3.5, 2.8, 2.9], [4.3, .8, 4.4], [5.6, -2.7, 2.6], [6.1, -2.7, 2.6], [7.1, -3.2, 3.6], [9, -3.2, 3.6]], pal: [[0, 2.6, -3.4], [2, -1, -4.4], [4, -3, -3.2], [6, 1, -4], [9, 3, -3]] };
    const at = (q, t) => { let i = 0; while (i < q.length - 1 && q[i + 1][0] <= t) i++; const a = q[i], b = q[i + 1]; if (!b) return { x: a[1], z: a[2] }; const k = cl((t - a[0]) / (b[0] - a[0]), 0, 1); return { x: a[1] + (b[1] - a[1]) * k, z: a[2] + (b[2] - a[2]) * k }; };
    const api = cur = { stop() { if (!live) return; live = false; if (V) V.stop(); if (cur === api) cur = null; } };
    wait(3200, () => st(1)); wait(6200, () => st(2));
    Rkn.go('pass', root).then((K) => { if (!live || !F.isConnected) return; const L = layout('demo7'); L.box = []; L.stone = []; const r = L.zr; L.zr = (x) => r(x) * .4 - .6; L.sl = () => 0; L.bridge.forEach((b) => { b.z = L.zr(b.x); b.a = 0; }); L.box.push({ x: -3.4, z: -5.6, q: 1, w: 2, d: 1.5, h: 1.1, a: .2, c: .2 }, { x: 3.6, z: -5.2, q: 1, w: 1.6, d: 1.4, h: 1, a: -.3, c: .6 });
      V = build(F.querySelector('.layer'), K, L); V.hero('me', av, 'أنت', true); V.hero('foe', av2, '', false); V.hero('pal', av3, '', false); t0 = performance.now(); const tick = { b: 0 };
      V.loop((t, dt) => { const q = Math.min(9, (performance.now() - t0) / 1000), heat = cl(q / 7.2, 0, 1); if (q > 3.5 && who === 'foe' && !seen) { who = 'me'; seen = true; Snd.play('stick'); V.S.shake(.25); } if (q > 5.6 && who === 'me') { who = 'foe'; Snd.play('stick'); V.S.puff(V.H.foe.x, 2.6, V.H.foe.z, BITS, 8, 2.4); } if (q > 7.2 && !burst) { burst = true; V.splat('foe'); Snd.play('lid', 1, .8); Snd.play('splash', .7, .7); }
        const p = at(Q.me, q), n = at(Q.me, q + .15); ['me', 'foe', 'pal'].forEach((i) => { const a = at(Q[i], burst && i === 'foe' ? 7.2 : q); V.set(i, a.x, a.z, burst && i === 'foe' ? 'stuck' : burst && q > 7.7 ? 'win' : 'ok', !burst && who === i ? (heat > .85 ? 2 : 1) : 0, dt, t); }); V.pots(burst ? [] : [{ id: who, heat }], dt, t); tick.b -= dt; if (!burst && tick.b <= 0) { tick.b = .75 - heat * .55; Snd.play('tap2', .25, .8 + heat * .7); }
        const l = Math.hypot(n.x - p.x, n.z - p.z), k = l > .02 ? 26 / l : 0; hand.firstChild.style.transform = `translate(${(n.x - p.x) * k}px,${(n.z - p.z) * k}px)`; hand.style.opacity = burst ? 0 : 1; const hot = who === 'me' && !burst; rim.classList.toggle('on', hot); const txt = burst ? 'نجوت!' : hot ? 'معك! الحق أحد' : 'اهرب!'; if (chip.textContent !== txt) { chip.textContent = txt; chip.className = 'ps-chip ' + (hot ? 'hot' : burst ? 'gold' : ''); } }); }).catch(() => { hand.remove(); if (live && F.isConnected) F.insertAdjacentHTML('beforeend', `<div class="ps-no"><div style="width:60%">${Cast.svg(av, 'shock')}</div></div>`); });
    return api;
  }

  Core.reg({
    id: 'pass', name: 'مرّرها', time: TIME,
    RULES: ['مع واحد منكم دلو صمغ ينتفخ. المس غيرك وينتقل له، وما يرجع لك على طول', 'اللي معه الدلو أسرع شوي. والنهر وبقع الصمغ تبطّئ الكل، فاعبر من الجسر', 'إذا انفجر ينلصق حامله ويطلع، ثم ينزل دلو جديد. ومن 6 لاعبين ينزل دلوين', 'آخر واحد ما انلصق يفوز. وإذا كنتم اثنين: لصقتين وتخسر', Mischief.RULE], mis: true,
    vs: { tip: 'الدلو يلصق في الفريق الثاني بس، وخويك ما ياخذه منك. الفريق اللي يبقى منه أكثر يفوز', unit: 'باقي', show: Core.left, score: (s, a, fin) => Core.stand(s, a, fin, 90000) },
    done: (x) => !!(x && x.f), badge: (x) => (x && x.f && !x.f.o ? '×' : ''),
    rank(s, a) {
      const f = (i) => (a && a[i] && a[i].f) || null, ids = Core.actOf(s), ord = ids.slice().sort((x, y) => { const p = f(x), q = f(y); if (!p || !q) return p ? -1 : q ? 1 : x < y ? -1 : 1; return q.o - p.o || q.t - p.t || p.d - q.d || q.n - p.n || (x < y ? -1 : 1); });
      const place = {}, ok = {}, n = {}, w = Math.min(3, Math.ceil(ids.length / 2)); ord.forEach((i, k) => { place[i] = k; ok[i] = k === 0 || (k < w && f(i)) ? 1 : 0; n[i] = f(i) ? f(i).n : 0; }); return { ord, place, ok, n };
    },
    demo, ui: UI, sim: { replay, layout, spawn, walk, result, think, edge, FIRST, GAP, END }
  });
})();
