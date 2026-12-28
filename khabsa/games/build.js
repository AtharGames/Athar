/* =========================================================
   خبصة | ورشة التجميع، في سوق طيني من الدرعية القديمة
   كلهم يركّبون نفس الألعاب الكرتونية بنفس الترتيب. القطعة الصح تلصق، والغلط تنط بزنبرك.
   لا مواضع لحظية: كل قطعة تُركّب حدث واحد s/<رقم القطعة> = { t الوقت، e الأغلاط حتى الآن }.
   ========================================================= */
(() => {
  'use strict';
  const START = 2300, TIME = 34000, STUN = 1000, NEXT = 620, MAXN = 200; // بداية التركيب، مدة الجولة، تعطيل الغلط، وصول اللعبة التالية
  const r2 = (v) => Math.round(v * 100) / 100, pick = (a) => a[Math.random() * a.length | 0], cl = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
  const buzz = (n) => { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };

  /* ---------- الألعاب: n الاسم، face [س، ص، ع، الحجم] مكان الوجه حين تحيا، fly تطير بدل أن تمشي
     p القطع بترتيب التركيب: [نوع القطعة، س، ص، ع، دوران ص]. القطعتان من نفس النوع تصلح إحداهما مكان الأخرى ---------- */
  const TOYS = [
    { id: 'camel', n: 'الجمل', face: null, p: [['c-leg', .95, .65, 0], ['c-leg', -.95, .65, 0], ['c-body', 0, 1.82, 0], ['c-hump', -.15, 2.62, 0], ['c-neck', 1.6, 2.52, 0], ['c-head', 2.14, 3.36, 0], ['c-tail', -1.55, 1.9, 0]] },
    { id: 'car', n: 'الجيب', face: [.95, 1.98, .82, .7], p: [['j-axle', 1.2, .55, 0], ['j-axle', -1.2, .55, 0], ['j-base', 0, 1.05, 0], ['j-cab', -.25, 1.92, 0], ['j-lamp', 2.02, 1.08, 0], ['j-rack', -.25, 2.72, 0]] },
    { id: 'boat', n: 'السنبوك', face: [1.35, 1.02, .82, .62], p: [['b-sea', 0, .2, 0], ['b-hull', 0, .92, 0], ['b-deck', -.1, 1.5, 0], ['b-mast', .1, 2.75, 0], ['b-sail', .2, 2.9, .22], ['b-crate', -1.25, 1.94, 0]] },
    { id: 'kite', n: 'طيارة الصقر', face: null, fly: 1, p: [['k-tail', 0, .62, 0], ['k-stick', 0, 2.1, 0], ['k-cross', 0, 2.75, .06], ['k-left', -1.12, 2.35, .16], ['k-right', 1.12, 2.35, .16], ['k-head', 0, 3.55, .22]] },
    { id: 'robot', n: 'الروبوت', face: [0, 3.2, .62, .92], p: [['r-feet', 0, .3, 0], ['r-body', 0, 1.42, 0], ['r-arms', 0, 1.55, 0], ['r-panel', 0, 1.45, .66], ['r-head', 0, 2.98, 0], ['r-wire', 0, 3.85, 0]] },
    { id: 'palm', n: 'النخلة', face: [0, .62, .92, .9], p: [['p-pot', 0, .5, 0], ['p-trunk', 0, 1.5, 0], ['p-trunk', 0, 2.45, 0], ['p-dates', 0, 2.95, .1], ['p-leaf', 0, 3.4, 0]] },
    { id: 'dallah', n: 'الدلة', face: [0, 1.12, 1.02, .95], p: [['d-foot', 0, .16, 0], ['d-belly', 0, 1.05, 0], ['d-neck', 0, 2.2, 0], ['d-spout', 1.05, 2.15, 0], ['d-hand', -.98, 1.75, 0], ['d-lid', 0, 3.1, 0]] }
  ];
  // تسلسل الجولة: أي لعبة، وترتيب قطعها على الطاولة، وقطعة غريبة تتخفى بينها من اللعبة الثانية
  const memo = {};
  function plan(seed) {
    if (memo[seed]) return memo[seed]; const r = Core.rng(seed + 'build'), L = []; let n = 0, last = -1;
    while (n < MAXN) { let o = Core.shuffle([...TOYS.keys()], r); if (o[0] === last) o = o.slice(1).concat(o[0]); o.forEach((k) => { const T = TOYS[k], i = L.length, bits = T.p.map((q, j) => ({ j, k: q[0] })); if (i) { const other = TOYS[(k + 1 + Math.floor(r() * (TOYS.length - 1))) % TOYS.length]; bits.push({ j: -1, k: other.p[Math.floor(r() * other.p.length)][0] }); } L.push({ i, k, T, at: n, len: T.p.length, cells: Core.shuffle([0, 1, 2, 3, 4, 5, 6, 7], r).slice(0, bits.length), bits: Core.shuffle(bits, r) }); n += T.p.length; last = k; }); }
    return (memo[seed] = L);
  }
  const planOf = (s) => plan(s.seed + s.k), where = (L, n) => { let i = 0; while (i < L.length - 1 && n >= L[i + 1].at) i++; return { toy: L[i], p: n - L[i].at }; };
  // تقدّم لاعب من سجله: عدد القطع المتتابعة، ووقت آخرها، وأغلاطه
  const prog = (x) => { const s = (x && x.s) || {}; let n = 0; while (s[n]) n++; const e = n ? s[n - 1] : null; return { n, t: e ? e.t : 0, e: e ? e.e || 0 : 0 }; };
  function rank(s, a) {
    const l = Core.actOf(s), v = {}; l.forEach((i) => { const x = (a && a[i]) || {}, q = prog(x), f = x.f; v[i] = [Math.max(q.n, f ? f.n : 0), q.n ? q.t : f ? f.t : 0, f ? f.d : q.e]; });
    const cmp = (p, q) => v[q][0] - v[p][0] || v[p][1] - v[q][1] || v[p][2] - v[q][2], ord = l.slice().sort((p, q) => cmp(p, q) || (p < q ? -1 : 1)), place = {}, ok = {}, n = {}, half = Math.ceil(l.length / 2);
    ord.forEach((i, k) => { place[i] = k && !cmp(ord[k - 1], i) ? place[ord[k - 1]] : k; n[i] = Math.min(9999, v[i][0]); ok[i] = place[i] === 0 || (place[i] < half && n[i] > 0) ? 1 : 0; }); return { ord, place, ok, n };
  }

  /* ---------- أشكال القطع: كلها كرتون وخشب وألوان ---------- */
  function forge(K, E) {
    if (K.bits3) return K.bits3; const { T, C, box, cyl, ball, cone, at, group, part } = K, P = E.P, tan = '#D9A25C', tan2 = '#C48A45', gold = '#EBB93A', gold2 = '#C98F1E';
    const wheel = (z) => { const w = cyl(.55, .55, .34, '#3A332D', 18); w.rotation.x = Math.PI / 2; const h = cyl(.26, .26, .4, C.cream, 12, .03); h.rotation.x = Math.PI / 2; return at(group(w, h), 0, 0, z); };
    const lathe = (pts, c, l = .075) => { const f = (m) => new T.LatheGeometry(pts.map(([r, y], i) => new T.Vector2(Math.max(0, r + (r ? m : 0)), y + (i === 0 ? -m : i === pts.length - 1 ? m : 0))), 20); return part(f(0), f(l), c); };
    const S = {
      'c-leg': () => group(...[-.4, .4].flatMap((z) => [at(box(.38, 1.3, .38, tan), 0, 0, z), at(box(.46, .2, .46, tan2, .05), 0, -.56, z)])),
      'c-body': () => group(box(2.9, 1.1, 1.25, tan), at(box(1.1, .1, 1.3, C.red, .04), -.15, .56, 0), at(box(1.1, .5, .06, C.red, .04), -.15, .3, .66), at(box(.16, .46, .08, C.yel, 0), -.15, .3, .68)),
      'c-hump': () => { const b = ball(.68, tan); b.scale.y = .86; return group(b, at(ball(.2, C.yel, .05), 0, .62, 0)); },
      'c-neck': () => { const n = box(.46, 1.6, .5, tan); n.rotation.z = -.42; return group(n); },
      'c-head': () => group(box(.98, .56, .6, tan), at(box(.4, .36, .64, tan2, .05), .48, -.1, 0), at(cone(.12, .26, tan2, 6, .04), -.36, .38, .2), at(cone(.12, .26, tan2, 6, .04), -.36, .38, -.2)),
      'c-tail': () => { const t = cyl(.08, .08, 1, tan, 8, .05); t.rotation.z = -.5; return group(t, at(ball(.2, tan2, .05), -.28, -.56, 0)); },
      'j-axle': () => { const a = cyl(.1, .1, 1.7, P.wood2, 8, .04); a.rotation.x = Math.PI / 2; return group(a, wheel(-.82), wheel(.82)); },
      'j-base': () => group(box(4, .66, 1.5, C.red), at(box(1.2, .26, 1.3, C.red), 1.3, .44, 0), at(box(4.05, .12, 1.55, C.cream, 0), 0, -.05, 0)),
      'j-cab': () => group(box(2.2, .98, 1.4, C.cream), ...[-1, 1].map((z) => at(box(.72, .52, .06, '#7CC3E6', .04), -.52, .06, z * .72)), at(box(.06, .56, 1.1, '#7CC3E6', .04), 1.12, .06, 0)),
      'j-lamp': () => group(box(.24, .56, 1.6, '#8C949B'), ...[-.5, .5].map((z) => { const l = cyl(.2, .2, .16, C.yel, 12, .05); l.rotation.z = Math.PI / 2; return at(l, .18, .04, z); })),
      'j-rack': () => group(at(box(2.1, .12, 1.3, P.wood2, .05), 0, -.28, 0), at(K.crate(.95, .66, .9), -.42, -.2, 0), at(box(.7, .42, .8, '#3E9C93', .06), .55, .02, 0)),
      'b-sea': () => group(box(4.6, .36, 1.9, '#3FA7D6'), ...[-1.7, -.6, .5, 1.6].map((x) => at(ball(.3, '#BFE9FA', .05), x, .18, .85))),
      'b-hull': () => group(E.extrude([[-1.75, .55], [-1.5, -.5], [1.3, -.5], [2.35, .72], [1.5, .4]], 1.25, P.wood), at(box(2.7, .13, 1.32, C.cream, 0), -.1, .08, 0)),
      'b-deck': () => group(box(2.9, .16, 1.05, C.light, .06), ...[-.9, -.3, .3, .9].map((x) => at(box(.05, .02, 1, C.dark, 0), x, .1, 0))),
      'b-mast': () => { const y = cyl(.07, .07, 1.5, P.wood2, 8, .05); y.rotation.z = 1.1; return group(cyl(.1, .13, 2.5, P.wood2, 10, .06), at(ball(.17, C.yel, .05), 0, 1.32, 0), at(y, 0, .55, .02)); },
      'b-sail': () => group(E.extrude([[-1.25, -.95], [1.45, -.75], [.2, 1.45]], .08, C.cream, .07), at(E.extrude([[-.72, -.12], [.95, -.02], [.62, .55], [-.35, .47]], .1, C.red, 0), 0, 0, .01)),
      'b-crate': () => at(K.crate(.86, .72, .8, C.yel), 0, -.36, 0),
      'k-tail': () => group(at(cyl(.05, .05, 1.3, C.ink, 6, 0), 0, 0, 0), ...[[-.38, C.red], [0, C.yel], [.38, '#3E9C93']].flatMap(([y, c]) => [-1, 1].map((s) => { const b = cone(.17, .42, c, 4, .05); b.rotation.z = s * Math.PI / 2; return at(b, s * .24, y, 0); }))),
      'k-stick': () => group(box(.2, 3.1, .16, P.wood)),
      'k-cross': () => group(box(3.9, .2, .16, P.wood)),
      'k-left': () => group(E.extrude([[1, .85], [1, -.95], [-.2, -.55], [-1.1, .1], [-.95, .62]], .1, '#A9703A', .07), at(box(1.4, .13, .12, C.cream, 0), .25, .28, .02), at(box(1, .13, .12, C.cream, 0), .42, -.14, .02)),
      'k-right': () => group(E.extrude([[-1, .85], [-1, -.95], [.2, -.55], [1.1, .1], [.95, .62]], .1, '#A9703A', .07), at(box(1.4, .13, .12, C.cream, 0), -.25, .28, .02), at(box(1, .13, .12, C.cream, 0), -.42, -.14, .02)),
      'k-head': () => { const b = cone(.2, .42, C.yel, 6, .05); b.rotation.x = Math.PI / 2 + .5; return group(ball(.52, '#C98B4E'), at(b, 0, -.12, .6), at(cone(.12, .26, '#8A5A33', 5, .04), 0, .58, 0)); },
      'r-feet': () => group(...[-.55, .55].flatMap((x) => [at(box(.66, .36, .95, '#5C8CA6'), x, -.1, .1), at(cyl(.16, .16, .34, '#8C949B', 10, .05), x, .22, 0)])),
      'r-body': () => group(box(1.9, 1.7, 1.2, '#4FB39A'), at(box(1.94, .14, 1.24, C.cream, 0), 0, -.55, 0)),
      'r-arms': () => group(...[-1, 1].flatMap((s) => [at(box(.4, 1.1, .46, '#6FB1E0'), s * 1.28, -.1, 0), at(ball(.26, C.yel, .06), s * 1.28, -.78, .04), at(ball(.24, '#8C949B', .06), s * 1.2, .48, 0)])),
      'r-panel': () => group(box(1.05, .8, .12, C.cream, .06), ...[[-.28, .16, C.red], [.05, .16, C.yel], [.34, .16, '#3E9C93']].map(([x, y, c]) => { const b = cyl(.11, .11, .1, c, 10, .035); b.rotation.x = Math.PI / 2; return at(b, x, y, .08); }), at(box(.74, .15, .05, '#4DB2E3', .03), 0, -.18, .07)),
      'r-head': () => group(box(1.55, 1.15, 1.1, C.cream), ...[-1, 1].map((s) => { const e = cyl(.22, .22, .16, '#6FB1E0', 10, .05); e.rotation.z = Math.PI / 2; return at(e, s * .86, 0, 0); })),
      'r-wire': () => group(at(cyl(.06, .06, .56, C.ink, 8, 0), 0, 0, 0), at(ball(.2, C.red, .06), 0, .36, 0), at(cyl(.24, .28, .12, '#8C949B', 10, .04), 0, -.26, 0)),
      'p-pot': () => group(lathe([[.62, -.5], [.95, .32], [1.02, .34], [1.02, .5], [0, .5]], '#D2693C'), at(cyl(.86, .86, .03, P.wood2, 16, 0), 0, .52, 0)),
      'p-trunk': () => group(cyl(.3, .38, .5, '#9A6B3C', 10, .06), at(cyl(.27, .35, .5, '#87592F', 10, .06), 0, .48, 0), at(cyl(.3, .3, .02, P.wood2, 10, 0), 0, -.26, 0)),
      'p-dates': () => group(...[[.5, 0, .2], [-.48, .02, .24], [.12, -.06, .5], [-.1, 0, -.4]].flatMap(([x, y, z]) => [at(ball(.25, P.date, .05), x, y, z), at(ball(.18, '#B96A1E', .04), x * 1.15, y - .26, z * 1.15)])),
      'p-leaf': () => { const g = new T.Group(); for (let i = 0; i < 8; i++) { const f = new T.Group(), d = i % 2; [[.5, .16, .12], [1.18, -.06, -.42], [1.62, -.52, -1]].forEach(([r, y, q], j) => { const m = box(.82 - j * .08, .09, .42 - j * .1, d ? P.leaf : P.leaf2, .05); m.position.set(r, y, 0); m.rotation.z = q; f.add(m); }); f.rotation.y = i / 8 * TAU; g.add(f); } g.add(ball(.26, P.leaf2, .05)); return g; },
      'd-foot': () => group(cyl(.8, .95, .3, gold2, 20)),
      'd-belly': () => group(lathe([[.72, -.75], [1.02, -.3], [.98, .1], [.56, .72], [0, .72]], gold), at(cyl(.99, 1.02, .1, gold2, 20, .02), 0, -.12, 0)),
      'd-neck': () => group(lathe([[.52, -.45], [.42, -.05], [.62, .45], [0, .45]], gold), at(cyl(.47, .47, .09, C.red, 18, .03), 0, -.08, 0)),
      'd-spout': () => { const a = box(.95, .3, .34, gold), b = box(.5, .22, .28, gold2, .05); a.rotation.z = .55; b.rotation.z = 1.05; return group(a, at(b, .46, .42, 0)); },
      'd-hand': () => { const f = (r) => new T.TorusGeometry(.62, r, 9, 18, Math.PI * 1.25), h = part(f(.12), f(.19), P.wood2); h.rotation.z = Math.PI * .4; return group(h); },
      'd-lid': () => group(at(cone(.62, .72, gold, 18), 0, 0, 0), at(ball(.16, C.red, .05), 0, .5, 0))
    };
    const cache = {};
    // { geo قطعة مدموجة، box أبعادها، mid وسطها }
    const get = (k) => cache[k] || (cache[k] = (() => { const g = K.bake(group(S[k]())), b = new T.Box3().setFromObject(g), sz = new T.Vector3(), c = new T.Vector3(); b.getSize(sz); b.getCenter(c); return { g, sz, c }; })());
    return (K.bits3 = { get, make: (k) => get(k).g.clone() });
  }

  /* ---------- المشهد ---------- */
  const CSS = `<style>#fld .field{container-type:inline-size;background:#BFE4F2}#fld .intro{z-index:4}.bd-top{position:absolute;top:8px;left:50%;transform:translateX(-50%) rotate(-1deg);z-index:3;pointer-events:none;background:#FFF6E3;color:#2B2118;border:3px solid #2B2118;padding:1px 14px 6px;text-align:center;white-space:nowrap}.bd-top b{display:block;font:400 clamp(20px,6.4cqw,46px)/1.15 Lalezar,Tahoma,sans-serif}.bd-top span{display:flex;gap:4px;justify-content:center}.bd-top i{width:3.4cqw;height:2.4cqw;border:2px solid #2B2118;background:#fff}.bd-top i.on{background:#6CC24A}.bd-top i.now{background:#F7C94B}.bd-top.new{animation:bd .3s steps(5)}
.bd-m{position:absolute;transform:translate(-50%,-50%);z-index:2;pointer-events:none;background:#FFF6E3;border:2.5px solid #2B2118;color:#2B2118;padding:0 6px 2px;font:700 3.5cqw/1.5 Marhey,Tahoma,sans-serif;white-space:nowrap;display:flex;gap:1.4cqw;align-items:center;max-width:26cqw}.bd-m span{overflow:hidden;text-overflow:ellipsis}.bd-m b{font:400 4.6cqw/1.2 Lalezar,Tahoma,sans-serif;background:#F7C94B;border:2px solid #2B2118;padding:0 1.3cqw;margin-inline-end:-3px}.bd-m.lead b{background:#6CC24A}.bd-m.sm{font-size:2.8cqw;max-width:25cqw}.bd-m.sm b{font-size:3.8cqw}.bd-m.nn{padding:0;border:0;background:none}.bd-m.nn span{display:none}.bd-m.nn b{margin:0}
.under.bd{font-size:15px;white-space:nowrap;min-height:0}.under.bd>*{background:var(--cream);color:var(--ink);border:2.5px solid var(--ink);padding:0 9px 2px;line-height:1.5;font-weight:700}body.tv .under.bd{font-size:22px}@keyframes bd{0%{transform:translateX(-50%) scale(1.25) rotate(4deg)}}</style>`;
  const BY = 2, CX = [-3.9, -1.3, 1.3, 3.9], CZ = [5, 7.3], TX = -.5, TZ = 1, TS = 1.12, TY = BY + .34, MINI = .37; // سطح الطاولة، خانات القطع، مكان اللعبة، ومقياس المصغّرة

  /* view(host, K, { L التسلسل, me هل ألعب, now(), n() عدد قطعي, av, others:[{ id, av, name }], prog(id), can(), demo, say(ev, x) }) */
  function view(host, K, o) {
    const N = o.others.length, clk = () => performance.now() / 1000; host.innerHTML = `${CSS}<div class="field"><div class="layer"></div>${o.me ? '<div class="bd-top" role="status"><b></b><span></span></div>' : ''}${o.others.map((q) => `<div class="bd-m ${N > 5 || (o.me && N > 3) ? 'sm' : ''} ${o.me && N > 4 ? 'nn' : ''}"><span></span><b>0</b></div>`).join('')}<div class="pops"></div></div>`;
    const F = host.querySelector('.field'), { T, C } = K, E = Land(K), B3 = forge(K, E), still = K.still, S = K.stage(F.querySelector('.layer'), { theme: E.themes.najd, fov: 34, reach: 14 }), pops = F.querySelector('.pops'), top = F.querySelector('.bd-top'), MT = [...F.querySelectorAll('.bd-m')], add = (x) => { S.add(x); return x; }, big = !o.me;
    S.scene.fog.near = 40; S.scene.fog.far = 84;

    /* السوق: جدران طين بفتحات مثلثة، باب خشب، نخل خلف السور، مظلات قماش وفوانيس */
    const fix = new T.Group(), put = (x, a, y, z, ry = 0) => { fix.add(K.at(x, a, y, z, ry)); return x; }, WZ = big ? -9.5 : -9;
    const B = Rkn.open(K, S, 'half'); let X = null; // السوق والطاولة من بلندر (sets/build.js)، وإلا فالشكل القديم
    if (!B) {
    put(E.wall(8.2, 5.6, .8), -5.2, 0, WZ); put(E.wall(8.2, 5.6, .8), 5.9, 0, WZ); put(E.wall(4.2, 7, 1.2), .35, 0, WZ - .5); put(E.door(2, 3.1), .35, 0, WZ + .16); put(E.wall(3, 4.6, 8), -11.6, 0, -5.6); put(E.wall(3, 4.6, 8), 11.6, 0, -5.6); put(E.tower(1.7, 8.4), -9.8, 0, WZ - 2.4); put(E.tower(1.5, 7.6), 9.9, 0, WZ - 2.6);
    [[-6.4, -13.4, 7.6], [-2.9, -14.6, 9], [4.3, -14, 8.4], [7.4, -13, 7], [1.2, -17, 10]].forEach(([x, z, h]) => put(E.palm(h), x, 0, z));
    const awn = (w, x, y, z, cs) => { const g = new T.Group(), k = Math.round(w / .8); for (let i = 0; i < k; i++) { const m = K.box(w / k, .1, 2.3, cs[i % 2], .05); m.position.set(-w / 2 + (i + .5) * w / k, 0, 1); g.add(m); } g.rotation.x = .3; const q = K.group(g); q.position.set(x, y, z); fix.add(q); [-1, 1].forEach((s) => put(K.cyl(.09, .09, y - .5, E.P.wood2, 8, .05), x + s * (w / 2 - .15), (y - .5) / 2, z + 2)); };
    if (!big) { awn(5.6, -4.9, 4.7, WZ + .4, [C.red, C.cream]); awn(5.6, 5.6, 4.7, WZ + .4, ['#3E9C93', C.cream]); }
    [[-2.1, 4.1], [2.8, 4.1]].forEach(([x, y]) => { put(K.box(.12, .12, .8, E.P.wood2, .04), x, y + .55, WZ + .6); put(K.box(.42, .54, .42, C.yel, .06), x, y, WZ + .9); put(K.cone(.36, .3, E.P.wood2, 4, .05), x, y + .4, WZ + .9); });
    put(E.barrel(), -8.4, 0, -6.4); put(E.barrel(), -7.5, 0, -7); put(K.crate(1.5, 1.2, 1.3), 8.3, 0, -6.4, .2); put(K.crate(1, .8, .9, C.red), 8.2, 1.2, -6.5, -.2); put(E.basket(), 7, 0, -7.2);
    }
    if (o.me) { // طاولة النجارة وقرص التركيب ولوح المخطط
      if (!B) { put(K.box(11.6, .5, 9.8, '#B98048'), 0, BY - .25, 4.3); [-3, -.6, 1.8].forEach((d) => put(K.box(11.4, .02, .07, '#8F5F31', 0), 0, BY + .01, 4.1 + d + .4)); put(K.box(11.7, .4, .3, '#8A5A33'), 0, BY - .75, 9.1); [-5, 5].forEach((x) => put(K.box(.6, BY, .6, '#8A5A33'), x, BY / 2 - .3, 8.6)); }
      if (!B) { put(K.cyl(2.75, 2.85, .3, C.light, 26), TX, BY + .15, TZ); put(K.cyl(2.35, 2.35, .03, C.kraft, 26, 0), TX, BY + .32, TZ); CZ.forEach((z) => CX.forEach((x) => put(K.box(2.3, .02, 2.1, '#CC965C', 0), x, BY + .012, z))); }
      if (!B) [[-5.2, 2.9, C.red], [-5, 2.3, '#4DB2E3']].forEach(([x, z, c]) => { const p = K.cyl(.09, .09, 1.1, c, 6, .04); p.rotation.z = Math.PI / 2; p.rotation.y = .5; put(K.group(p), x, BY + .12, z); });
      const bd = K.group(K.box(2.9, 2.7, .16, '#2F6FB0', .08), K.at(K.box(3.1, .16, .24, E.P.wood, .05), 0, 1.42, 0), K.at(K.box(3.1, .16, .24, E.P.wood, .05), 0, -1.42, 0)); for (let i = -2; i <= 2; i++) { bd.add(K.at(K.box(.02, 2.6, .01, '#6FA5D8', 0), i * .5, 0, .09)); bd.add(K.at(K.box(2.8, .02, .01, '#6FA5D8', 0), 0, i * .5, .09)); } bd.rotation.x = -.16; const q = K.group(bd); q.position.set(4.4, BY + 1.62, 0); q.rotation.y = -.2; if (!B) fix.add(q);
    }
    /* محطات البقية: طاولة صغيرة عليها لعبتهم وهي تكبر */
    const spot = (() => { if (o.me) { const gap = N > 4 ? 14.4 / N : Math.min(5, 13 / Math.max(1, N)), q = N > 7 ? .62 : N > 5 ? .74 : N > 3 ? .86 : 1.08; return o.others.map((_, i) => ({ x: (i - (N - 1) / 2) * gap + .2, y: 2.5, z: -5.2, q })); } const rows = N > 4 ? 2 : 1, a = Math.ceil(N / rows), q = N > 8 ? 1.05 : N > 6 ? 1.3 : N > 4 ? 1.5 : N > 3 ? 1.3 : 1.7; return o.others.map((_, i) => { const r = i < a ? 0 : 1, m = r ? N - a : a, k = r ? i - a : i; return { x: (k - (m - 1) / 2) * (15.4 / a), y: r ? 3 : 0, z: r ? -5 : rows > 1 ? 2 : 1, q }; }); })();
    if (o.me) put(K.box(17, 2.5, 3.6, E.P.clay2), 0, 1.24, -5.6); else if (N > 4) put(K.box(20, 3, 4.8, E.P.clay2), 0, 1.48, -5.2); if (!o.me) { const cm = E.camel(); cm.scale.setScalar(1.05); put(cm, -4.6, 0, 7, .35); put(E.well(), 4.9, 0, 6.8); if (!B) { put(E.basket(), 1.6, 0, 7.4); put(E.basket('#E8593F'), .2, 0, 7.7); put(K.crate(1.3, 1, 1.1), 7.2, 0, 6.6, .3); put(E.barrel(), -7.4, 0, 6.2); } } const TB = [.62, .3]; // مكان اللعبة على طاولة المحطة
    if (B) X = Sets.build(S, K, B, { WZ, big, me: !!o.me, BY, spots: spot, TB, TX, TZ, cells: CZ.flatMap((z) => CX.map((x) => [x, z])) }); else spot.forEach((p) => { const g = K.group(K.at(K.box(1.9, .16, 1.25, C.light, .06), TB[0], .82, TB[1]), ...[-.75, .75].map((x) => K.at(K.box(.16, .8, 1, E.P.wood, .05), TB[0] + x, .4, TB[1]))); g.scale.setScalar(p.q); g.position.set(p.x, p.y, p.z); fix.add(g); });
    add(K.bake(fix));

    /* لعبة كاملة من قطعها. الإضافة قطعة قطعة، والشفاف مخطط لما بقي */
    const blue = new T.MeshBasicMaterial({ color: '#5FA8E6', transparent: true, opacity: .42, depthWrite: false }), glow = new T.MeshBasicMaterial({ color: '#FFD84A', transparent: true, opacity: .85, depthWrite: false });
    const mats = (j, g, sl) => { g.position.set(sl[1], sl[2], sl[3]); g.rotation.y = sl[4] || 0; return g; };
    const ghostOf = (k) => { const g = new T.Group(); B3.get(k).g.children.forEach((m) => { if (m.castShadow) { const q = new T.Mesh(m.geometry, blue); g.add(q); } else if (m.material.side === T.BackSide) { const q = new T.Mesh(m.geometry, m.material); q.visible = false; q.userData.ink = 1; g.add(q); } }); return g; };
    const mini = (toy, scale) => { const g = new T.Group(), ps = toy.T.p.map((sl, j) => mats(j, B3.make(sl[0]), sl)); ps.forEach((x) => g.add(x)); g.scale.setScalar(scale); g.ps = ps; g.toy = toy.i; g.show = (n) => ps.forEach((x, j) => { x.visible = j < n; }); return g; };

    const H = o.others.map((q, i) => { const p = spot[i], g = new T.Group(), h = K.hero(q.av); g.position.set(p.x, p.y, p.z); g.scale.setScalar(p.q); h.position.set(-.72, 0, -.2); h.scale.setScalar(.82); g.add(h); add(g); return { q, p, g, h, n: -1, toy: null, sq: 0, joy: 0 }; });
    const me = o.me ? K.hero(o.av) : null; if (me) { me.position.set(-4.8, BY - .1, -.4); me.scale.setScalar(1.18); me.rotation.y = .35; add(me); }

    /* لعبتي ولوحها وقطعها */
    const spin = add(new T.Group()); spin.position.set(TX, TY, TZ); spin.scale.setScalar(TS); const bench = add(new T.Group()), plan3 = add(new T.Group()); plan3.position.set(4.4, BY + .62, .4); plan3.rotation.set(-.1, -.2, 0);
    let ghosts = [], real = [], bits = [], cur3 = null, gone = [], shown = -1, V1 = new T.Vector3(), V2 = new T.Vector3(), PLN = new T.Plane(), live = true, stun = -9, joy = 0, bad = 0, t0 = 0, hold = null, mAt = -9, chipK = '', begun = false;
    const cell = (c) => [CX[c % 4], BY + .05, CZ[c >> 2]], fitS = (k) => { const b = B3.get(k).sz; return Math.min(1.2, 2.4 / Math.max(b.x, b.z * .9, .1), 2.05 / Math.max(b.y, .1)); };
    const arrow = K.cone(.26, .5, C.red, 4, .07); arrow.rotation.x = Math.PI; arrow.visible = false; spin.add(arrow);
    const coil = (() => { const Cv = new T.CatmullRomCurve3([...Array(41)].map((_, i) => new T.Vector3(Math.cos(i * .65) * .3, i / 40 * 1.5, Math.sin(i * .65) * .3))); const g = K.group(new T.Mesh(new T.TubeGeometry(Cv, 60, .1, 6), K.flat(C.ink)), new T.Mesh(new T.TubeGeometry(Cv, 60, .055, 6), K.mat('#C9D2D8'))); g.visible = false; add(g); return g; })();
    const free = (g) => { g.parent && g.parent.remove(g); };
    // عيون وفم حين تحيا اللعبة، للجمادات فقط. الجمل والصقر بلا ملامح
    const alive = (g, f) => { if (!f) return; const m = new T.Mesh(new T.PlaneGeometry(f[3] * 1.333, f[3]), new T.MeshBasicMaterial({ map: K.faceTex('happy'), transparent: true, depthWrite: false })); m.position.set(f[0], f[1], f[2]); m.renderOrder = 3; g.add(m); };
    function setup(toy, p, quiet) {
      ghosts.forEach((g) => free(g.g)); real.forEach(free); bits.forEach((b) => free(b.g)); ghosts = []; real = []; bits = []; if (plan3.children[0]) plan3.remove(plan3.children[0]); cur3 = toy; const pm = mini(toy, .46); plan3.add(pm);
      toy.T.p.forEach((sl, j) => { const g = mats(j, ghostOf(sl[0]), sl); spin.add(g); ghosts.push({ g, k: sl[0], sl }); if (j < p) { const r = mats(j, B3.make(sl[0]), sl); spin.add(r); real[j] = r; } });
      const used = {}; toy.T.p.slice(0, p).forEach((sl) => { used[sl[0]] = (used[sl[0]] || 0) + 1; });
      toy.bits.forEach((b, i) => { if (used[b.k] && b.j >= 0) { used[b.k]--; return; } const c = cell(toy.cells[i]), s = fitS(b.k), q = B3.get(b.k), g = new T.Group(), m = B3.make(b.k); m.position.set(-q.c.x, -(q.c.y - q.sz.y / 2), -q.c.z); g.add(m); g.scale.setScalar(s); bench.add(g); bits.push({ g, k: b.k, c, s, yaw: ((i * 37) % 7 - 3) * .07, st: 'in', t: quiet ? -9 : i * .045, h: q.sz.y * s, id: i }); }); marks(p); shown = toy.i;
    }
    function marks(p) { ghosts.forEach((g, j) => { g.g.visible = j >= p; g.g.children.forEach((m) => { if (m.userData.ink) m.visible = j === p; else { m.material = j === p ? glow : blue; m.renderOrder = j === p ? 2 : 1; } }); }); chip(p); }
    function chip(p) { if (!top) return; const k = cur3.i + '|' + p; if (k === chipK) return; const fresh = chipK.split('|')[0] !== '' + cur3.i; chipK = k; top.querySelector('b').textContent = `ركّب ${cur3.T.n}`; top.querySelector('span').innerHTML = cur3.T.p.map((_, j) => `<i class="${j < p ? 'on' : j === p ? 'now' : ''}"></i>`).join(''); if (fresh) { top.classList.remove('new'); void top.offsetWidth; top.classList.add('new'); } }
    const pop = (x, y, z, html, cls = '', ms = 1300) => { const e = document.createElement('div'); e.className = 'say ' + cls; const [l, t] = S.toScreen(x, y, z), m = cls === 'mini' ? 17 : 27; e.style.left = cl(l, m, 100 - m) + '%'; e.style.top = cl(t, 14, 90) + '%'; e.innerHTML = html; pops.append(e); setTimeout(() => e.remove(), ms); };

    // جرّب القطعة: ترجع صح أو غلط، والحركة هنا
    function tryBit(b) {
      const n = o.n(), w = where(o.L, n); if (!cur3 || w.toy.i !== cur3.i || b.st !== 'rest' || !o.can() || clk() < stun) return null; const want = ghosts[w.p]; if (!want) return null;
      if (b.k !== want.k) { b.st = 'spring'; b.t = clk(); b.from = b.g.position.clone(); stun = clk() + STUN / 1000; bad = clk() + .9; o.say('bad', b); return false; }
      b.st = 'fly'; b.t = clk(); b.from = b.g.position.clone(); b.to = want; b.p = w.p; b.last = w.p === cur3.len - 1; b.toy = cur3; o.say('good', { p: w.p, last: b.last }); const p = w.p + 1; if (p < cur3.len) marks(p); else chip(p); return true;
    }
    function stick(b) { // لصقت في مكانها
      const r = mats(0, B3.make(b.k), b.to.sl); spin.add(r); real[b.p] = r; r.userData.k = clk(); b.to.g.visible = false; free(b.g); bits = bits.filter((x) => x !== b); V1.set(b.to.sl[1], b.to.sl[2], b.to.sl[3]).applyMatrix4(spin.matrixWorld); S.puff(V1.x, V1.y, V1.z, [C.tape, C.yel, C.cream], 6, 2.4); o.say('stick', b);
      if (b.last) { const g = new T.Group(); g.position.copy(spin.position); g.rotation.copy(spin.rotation); g.scale.setScalar(TS); real.forEach((x) => g.add(x)); real = []; alive(g, b.toy.T.face); add(g); gone.push({ g, t: clk(), fly: b.toy.T.fly }); joy = clk() + 1.5; ghosts.forEach((q) => free(q.g)); ghosts = []; bits.forEach((x) => { x.st = 'drop'; x.t = clk(); }); S.puff(TX, TY + 3, TZ, [C.yel, C.red, '#6FB1E0', C.cream], 20, 5.5); o.say('done', b.toy); t0 = clk() + NEXT / 1000; }
    }
    const ray = (e) => { const b = S.el.getBoundingClientRect(); V1.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2, .5).unproject(S.cam).sub(S.cam.position).normalize(); const q = new T.Raycaster(); q.set(S.cam.position.clone(), V1.clone()); return q.ray; };
    PLN.setFromCoplanarPoints(new T.Vector3(-1, BY + .9, 7), new T.Vector3(1, BY + .9, 7), new T.Vector3(0, TY + 2.4, TZ + 1.6));
    if (o.me) for (let i = 0; i < 1; i++) { const w = where(o.L, o.n()); setup(w.toy, w.p, o.n() > 0); }

    S.loop((_, sdt) => {
      if (X && live) X.tick(S.time);
      if (!live) return; const ts = clk(); const t = o.now(), e = 1 - Math.exp(-sdt * 14), qs = Math.floor(ts * 12) / 12;
      if (o.me) {
        const n = o.n(), w = where(o.L, n); if (cur3 && w.toy.i !== cur3.i && !bits.some((b) => b.st === 'fly') && ts >= t0) { setup(w.toy, w.p); bits.forEach((b) => { b.t += ts; }); o.say('next', w.toy); } if (!begun) { begun = true; bits.forEach((b) => { if (b.t > -5) b.t += ts + .1; }); }
        spin.rotation.y = still ? 0 : Math.sin(qs * .8) * .16; const pl = .5 + Math.sin(ts * 7) * .5; glow.opacity = still ? .85 : .55 + pl * .4;
        const nx = ghosts[w.p]; arrow.visible = !!nx && w.toy.i === (cur3 && cur3.i) && nx.g.visible; if (arrow.visible) { const b = B3.get(nx.k); arrow.position.set(nx.sl[1] + b.c.x, nx.sl[2] + b.c.y + b.sz.y / 2 + .55 + (still ? 0 : Math.abs(Math.sin(qs * 5)) * .25), nx.sl[3]); }
        real.forEach((r) => { if (!r) return; const u = cl((ts - (r.userData.k || -9)) / .28, 0, 1), s = 1 + Math.sin(u * Math.PI) * .22; r.scale.setScalar(s); });
        coil.visible = false; bits.slice().forEach((b) => { const g = b.g, [x, y, z] = b.c; let u = ts - b.t;
          if (b.st === 'in') { const k = cl(u / .32, 0, 1); g.visible = u > 0; g.position.set(x, y + (1 - k * k) * 9, z); g.rotation.set(0, b.yaw, 0); if (k >= 1) { b.st = 'rest'; b.sq = ts; } }
          else if (b.st === 'rest') { const h = hold && hold.b === b, sq = b.sq ? cl(1 - (ts - b.sq) / .3, 0, 1) : 0; if (h) { g.position.lerp(V2.set(hold.x, hold.y - b.h * .5, hold.z), 1 - Math.exp(-sdt * 26)); g.scale.setScalar(b.s + (Math.max(b.s, 1) - b.s) * .6 + .06); g.rotation.z = still ? 0 : Math.sin(ts * 12) * .05; } else { g.position.lerp(V2.set(x, y, z), e); g.scale.set(b.s * (1 + sq * .15), b.s * (1 - sq * .2), b.s * (1 + sq * .15)); g.rotation.set(0, b.yaw + (still ? 0 : Math.sin(qs * 1.4 + b.id) * .06), 0); } }
          else if (b.st === 'fly') { const k = cl(u / .24, 0, 1), sl = b.to.sl, q = B3.get(b.k), s = b.s + (TS - b.s) * k; V1.set(sl[1] + q.c.x, sl[2] + q.c.y - q.sz.y / 2, sl[3] + q.c.z).applyMatrix4(spin.matrixWorld); g.position.lerpVectors(b.from, V1, k); g.position.y += Math.sin(k * Math.PI) * 1.1; g.scale.setScalar(s); g.rotation.set(0, b.yaw * (1 - k) + spin.rotation.y * k, 0); if (k >= 1) stick(b); }
          else if (b.st === 'spring') { // تلمس اللعبة ثم يطلع زنبرك ويرميها إلى مكانها
            const ax = TX + .4, ay = TY + 1.2, az = TZ + 1.7; if (u < .16) { g.position.lerpVectors(b.from, V1.set(ax, ay, az), u / .16); g.scale.setScalar(b.s); } else { const k = cl((u - .16) / .72, 0, 1); coil.visible = u < .5; coil.position.set(ax, ay - .4, az - .3); coil.rotation.set(.7, 0, 0); coil.scale.set(1, still ? 1 : .5 + Math.abs(Math.sin((u - .16) * 24)) * (1 - k) * 1.2, 1); g.position.set(ax + (x - ax) * k, ay + (y - ay) * k + Math.sin(k * Math.PI) * 4.2, az + (z - az) * k); g.rotation.set(still ? 0 : k * TAU * 2, b.yaw, still ? 0 : k * TAU); if (k >= 1) { g.rotation.set(0, b.yaw, 0); b.st = 'rest'; b.sq = ts; o.say('back', b); } } }
          else if (b.st === 'drop') { g.position.x += (b.c[0] > 0 ? 9 : -9) * sdt; g.position.y += (3 - u * 16) * sdt; g.rotation.z += sdt * 6; if (u > .55) { free(g); bits = bits.filter((q) => q !== b); } } });
        gone = gone.filter((a) => { const u = ts - a.t, g = a.g; if (u > 2.2) { free(g); return false; } const hop = still ? 0 : Math.abs(Math.sin(u * 11)); if (u < .35) { const s = 1 + Math.sin(u / .35 * Math.PI) * .18; g.scale.set((2 - s) * TS, s * TS, (2 - s) * TS); return true; } const k = u - .35; if (a.fly) { g.position.set(TX - k * 2.2, TY + k * k * 7, TZ - k * 2); g.rotation.z = Math.sin(u * 9) * .22; g.scale.setScalar(TS * Math.max(.2, 1 - k * .35)); } else { g.position.set(TX - k * 7.5, TY + hop * .75 - Math.max(0, k - .75) * 5, TZ + k * .8); g.rotation.set(0, .25, Math.sin(u * 11) * .16); g.scale.setScalar(TS * Math.max(.4, 1 - k * .22)); } return true; });
        me.anim(joy > ts || (o.over && o.over()) ? 'cheer' : bad > ts ? 'fall' : hold ? 'wave' : 'idle').mood(joy > ts ? 'happy' : bad > ts ? 'shock' : t < START ? 'happy' : hold ? 'sly' : 'think'); me.tick(ts);
      }
      const nums = o.others.map((q) => o.prog(q.id)), mx = Math.max(1, ...nums, o.me ? o.n() : 0);
      H.forEach((h, i) => { const n = nums[i], w = where(o.L, n); if (h.n !== n) { const jump = h.n >= 0; if (jump) { h.sq = 1; if (h.toy && w.toy.i !== h.toy.toy) { h.joy = ts + 1.2; S.puff(h.p.x + TB[0] * h.p.q, h.p.y + 2 * h.p.q, h.p.z + .4, [C.yel, C.red, C.cream], 9, 3.6); } o.say('other', { i, n }); } h.n = n; if (!h.toy || h.toy.toy !== w.toy.i) { if (h.toy) free(h.toy); h.toy = mini(w.toy, MINI); h.toy.position.set(TB[0], .92, TB[1]); h.g.add(h.toy); } h.toy.show(w.p); const m = MT[i]; m.querySelector('b').textContent = n; } MT[i].classList.toggle('lead', n === mx && n > 0); h.sq = Math.max(0, h.sq - sdt * 3.4); const s = MINI * (1 + Math.sin(h.sq * 3.1) * .16); h.toy.scale.setScalar(s); h.toy.rotation.y = still ? 0 : Math.sin(qs * .9 + i) * .4; const off = o.off && o.off(h.q.id); h.h.anim(h.joy > ts || (o.over && o.over() && n === mx) ? 'cheer' : h.sq > .2 ? 'wave' : 'idle').mood(h.joy > ts ? 'happy' : off ? 'sleep' : h.sq > .2 ? 'sly' : 'think'); h.h.tick(ts + i); if (!off && !(h.joy > ts) && !(o.over && o.over()) && t >= START) Rkn.act.hammer(h.h, .9, ts + i * .37); });
      if (t - mAt > 500) { mAt = t; H.forEach((h, i) => { const p = h.p, m = MT[i]; m.querySelector('span').textContent = h.q.name; const [l, y] = S.toScreen(p.x + (o.me ? 0 : .1), p.y + 2.95 * p.q, p.z); m.style.left = cl(l, 9, 91) + '%'; m.style.top = cl(y, 4, 96) + '%'; }); }
      const hm = S.home, k = cl(t / 1500, 0, 1), z = still || k >= 1 || o.demo ? 1 : 1 - Math.pow(1 - k, 3); S.cam.position.copy(hm.p); if (z < 1) S.cam.position.lerp(V1.set(0, 8, 1), (1 - z) * .6); S.cam.lookAt(hm.l.x, hm.l.y + (1 - z) * 2, hm.l.z - (1 - z) * 8);
    });
    S.fit(o.me ? [[-5.4, BY, 5], [5.4, BY, 5], [0, BY - .6, 9.2], [-5.6, 3, 1], [5.9, 3, 0], [0, 8.6, -9]] : N > 4 ? [[-8, 1, 2.6], [8, 1, 2.6], [0, 0, 8.6], [0, 10, -10]] : [[-8.2, 1, 2], [8.2, 1, 2], [0, 0, 8.4], [0, 10, -10]], o.me ? [0, 1, 1.12] : [0, 1, 1.7], .012);
    return { S, F, pop, now: o.now, tryBit, get bits() { return bits; }, get hold() { return hold; }, set hold(v) { hold = v; }, get stun() { return clk() < stun; },
      want: () => { const w = where(o.L, o.n()), g = ghosts[w.p]; return cur3 && w.toy.i === cur3.i && g ? g.k : null; }, scr: (b) => S.toScreen(b.g.position.x, b.g.position.y + b.h * .5, b.g.position.z), at: (e) => { const p = ray(e).intersectPlane(PLN, new T.Vector3()); return p || new T.Vector3(0, BY + 2, 5); }, toy: () => S.toScreen(TX, TY + 1.6, TZ),
      stop() { if (!live) return; live = false; S.stop(); } };
  }
  // السحب والنقر: التقط أقرب قطعة، وأفلتها عند اللعبة أو انقرها فقط
  function hands(V, blocked, bye) {
    const F = V.F, at = (e) => { const r = F.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100, r.height / r.width]; }; let g = null;
    const down = (e) => { if (g || !e.isPrimary || blocked()) return; const p = at(e); let b = null, d = 17; V.bits.forEach((x) => { if (x.st !== 'rest') return; const [a, y] = V.scr(x), q = Math.hypot(a - p[0], (y - p[1]) * p[2]); if (q < d) { d = q; b = x; } }); if (!b) return; const w = V.at(e); g = { id: e.pointerId, p, b }; V.hold = { b, x: w.x, y: w.y + .5, z: w.z }; Snd.play('stick', .35, 1.4); try { F.setPointerCapture(e.pointerId); } catch { /* تجاهل */ } };
    const move = (e) => { if (!g || e.pointerId !== g.id || !V.hold) return; const w = V.at(e); V.hold.x = w.x; V.hold.y = w.y + .5; V.hold.z = w.z; };
    const up = (e, no) => { if (!g || e.pointerId !== g.id) return; const p = at(e), b = g.b, [a, y] = V.toy(), tap = Math.hypot(p[0] - g.p[0], (p[1] - g.p[1]) * p[2]) < 5, near = Math.hypot(p[0] - a, (p[1] - y) * p[2]) < 30 || g.p[1] - p[1] > 15; g = null; V.hold = null; if (!no && (tap || near)) V.tryBit(b); }, cx = (e) => up(e, true);
    F.addEventListener('pointerdown', down); F.addEventListener('pointermove', move); F.addEventListener('pointerup', up); F.addEventListener('pointercancel', cx); F.addEventListener('contextmenu', (e) => e.preventDefault());
    const key = (e) => { const n = +e.key; if (!n || n > 8 || blocked() || e.repeat || (e.target && e.target.tagName === 'INPUT')) return; const l = V.bits.filter((b) => b.st === 'rest').sort((x, y) => x.c[2] - y.c[2] || x.c[0] - y.c[0]); if (l[n - 1]) V.tryBit(l[n - 1]); }; addEventListener('keydown', key); bye(() => removeEventListener('keydown', key));
  }

  /* ---------- اللعب ---------- */
  const plays = (c) => !!c.me && Core.actOf(c.s).includes(c.me), SAY = { bad: ['بوييينغ!', 'مو هذي!', 'نطّت!'], done: ['مشت!', 'صحصحت!', 'كفووو!'] }, many = (n) => (n === 0 ? 'ولا قطعة' : n === 1 ? 'قطعة وحدة' : n === 2 ? 'قطعتين' : n <= 10 ? `${n} قطع` : `${n} قطعة`), toysOf = (L, n) => where(L, n).toy.i;
  let cur = null, un = null, gen = 0;
  const UI = {
    get cur() { return cur; },
    stop() { gen++; if (cur) cur.stop(); cur = null; if (un) un(); un = null; UI.my = null; },
    html: (c) => `<div id="fld"><div class="field"></div></div>${plays(c) ? '<div class="under bd"><span>اسحب القطعة الناقصة للّعبة</span><b id="bdn">0 قطعة</b></div>' : c.tv ? '' : '<p class="c">تفرّج عليهم، ودورك الجولة الجاية</p>'}`,
    play(c, el) {
      const my = ++gen, L = planOf(c.s), ids = Core.actOf(c.s), mine = plays(c), box = el.querySelector('#fld'), now = () => c.now() - c.s.t0, act = (i) => (c.a && c.a[i]) || {}; let told = mine && !!act(c.me).f;
      const P = mine ? prog(act(c.me)) : { n: 0, t: 0, e: 0 }; if (mine) UI.my = P;
      const tell = () => { const e = el.querySelector('#bdn'); if (e) e.textContent = `ركّبت ${P.n}`; }; tell();
      const finish = () => { if (told || !mine) return; told = true; c.submit('f', { o: P.n ? 1 : 0, n: P.n, t: cl(Math.round(P.t), 0, 99999), d: Math.min(9999, P.e) }); }; if (mine) c.onTimeout(finish);
      const dead = () => { if (my !== gen || !box.isConnected) return; const h = el.querySelector('.under'); if (h) h.hidden = true; box.innerHTML = '<div class="field" style="display:grid;place-items:center;padding:24px;cursor:default"><h2 class="c">جوالك ما يدعم هالجولة، والجاية دورك</h2></div>'; };
      const open = (K) => {
        if (my !== gen || !box.isConnected) return;
        cur = view(box, K, { L, me: mine, av: mine ? c.p[c.me].av : '', now, n: () => P.n, others: ids.filter((i) => i !== c.me && c.p[i]).map((i) => ({ id: i, av: c.p[i].av, name: c.p[i].n })), prog: (i) => prog(act(i)).n, off: (i) => !(c.p[i] && c.p[i].on), can: () => !told && now() >= START && now() < TIME, over: () => now() >= TIME, say(ev, x) {
          if (ev === 'good') { P.t = Math.max(START, Math.min(TIME, now())); c.submit('s/' + P.n, { t: Math.round(P.t), e: P.e }); P.n++; tell(); Snd.play('slide', .5, 1.7); }
          if (ev === 'stick') { Snd.play('tap1', .9, .95 + (x.p % 7) * .09); buzz(12); }
          if (ev === 'bad') { P.e++; Snd.play('stick', 1, .6); Snd.play('cup', .6, 1.5); buzz([25, 40, 25]); cur.pop(0, 6, 1, pick(SAY.bad), 'red', 1200); }
          if (ev === 'back') Snd.play('tap2', .5, .8); if (ev === 'done') { Snd.play('stamp'); Snd.play('tape', .5, 1.4); buzz(40); cur.pop(0, 6.4, 1, `${x.T.n}: ${pick(SAY.done)}`, 'gold', 1500); } if (ev === 'next') Snd.play('lid', .7); if (ev === 'other' && !mine) Snd.play('tap1', .2, 1.2);
        } });
        if (mine) hands(cur, () => told || now() < START || now() >= TIME || cur.stun, (f) => { un = f; }); const t = now(); if (t < START - 700) { const e = document.createElement('div'); e.className = 'intro'; e.innerHTML = '<b>سوق الدرعية</b><span>ركّب اللعبة قطعة قطعة!</span>'; cur.F.append(e); setTimeout(() => e.remove(), START - t); }
      };
      if (!W3.ok()) return dead(); Rkn.go('half').then(open).catch((e) => { console.warn('[khabsa] 3d', e && e.message); dead(); });
    },
    update() {},
    // الآلي: يبحث بعينه، يركّب، ويغلط أحيانًا
    bot(c, id, m, late) {
      if (m.f) return; const t = c.now() - c.s.t0, q = prog(c.a && c.a[id]); if (m.n === undefined) { m.n = q.n; m.e = q.e; m.t = q.t; m.sp = 850 + Math.random() * 650; m.at = START + 500 + Math.random() * 900; } if (late || t >= TIME) { m.f = 1; return c.put(id, 'f', { o: m.n ? 1 : 0, n: m.n, t: Math.round(m.t), d: m.e }); } if (t < m.at) return;
      const L = planOf(c.s), w = where(L, m.n), left = w.toy.bits.length - w.p; if (Math.random() < .06 + left * .012) { m.e++; m.at = t + STUN + 250 + Math.random() * 500; return; }
      m.t = Math.round(t); c.put(id, 's/' + m.n, { t: m.t, e: m.e }); m.n++; m.at = t + m.sp * (.62 + left * .07 + Math.random() * .5) + (w.p + 1 === w.toy.len ? NEXT + 250 : 0);
    },
    show(c) {
      const S = c.s.res, L = planOf(c.s), o = S.ord.split(',').filter((i) => c.p[i]), top = o[0], pos = o.indexOf(c.me), h = Core.rng(c.s.k + 'v')(), pk = (a) => a[Math.floor(h * a.length)], f = (i) => (c.a && c.a[i] && c.a[i].f) || null;
      const t = pos === 0 ? pk(['أسرع يد في السوق!', 'كفو يا معلّم!', 'معلّم الورشة أنت!']) : pos >= 0 && pos === o.length - 1 ? pk(['القطع عاندتك', 'أفا! ضاعت القطع', 'الزنبرك يسلّم عليك']) : `${c.nm(top)} معلّم الورشة!`, lose = o.length > 2 ? o[o.length - 1] : null, say = (i) => { const n = S.n[i], k = n ? toysOf(L, n) : 0, e = f(i) ? f(i).d : 0; return `${many(n)}${k ? `، ${k === 1 ? 'ولعبة كاملة' : k === 2 ? 'ولعبتين' : `و${k} ألعاب`}` : ''}${!e && n > 4 ? '، بلا غلط' : ''}`; };
      return `<h1>${t}</h1><div class="res" style="--n:${o.length}">${o.map((i, n) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - n) * .28}s"><div class="${i === lose ? 'boxed' : n === 0 ? 'fly' : ''}">${Cast.svg(c.p[i].av, n === 0 ? 'happy' : S.ok[i] ? 'wink' : 'dizzy', i !== lose)}${i === lose ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)}<small>${say(i)}</small></span>${S.done ? `<span class="pt">+${S.gain[i] || 0}</span>` : ''}</div>`).join('')}</div>`;
    }
  };

  /* ---------- الشرح: جمل يتركّب، وغلطة تنط ---------- */
  const STEPS = ['شف القطعة الناقصة', 'اسحبها للّعبة', 'والغلط ينط!'];
  const HAND = '<svg viewBox="0 0 60 70"><path d="M22 34V11c0-7 11-7 11 0v19l17 5c5 2 7 6 6 11l-4 20H22L7 45c-3-6 4-10 8-6z" fill="#FFF6E3" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>';
  function demo(root, av, wait, av2) {
    UI.stop(); const my = ++gen; root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm"><div class="field"></div></div>`;
    const st = (i) => { const h = root.querySelector('#dt'); if (!h) return; h.textContent = STEPS[i]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= i)); }; wait(2000, () => st(1)); wait(4500, () => st(2)); const V = { stop() { UI.stop(); } };
    if (!W3.ok()) { const f = root.querySelector('.field'); f.style.cssText = 'display:grid;place-items:center;padding:20px;cursor:default'; f.innerHTML = `<div style="width:62%">${Cast.svg(av, 'happy')}</div>`; return V; }
    const T = TOYS[0], L = [{ i: 0, k: 0, T, at: 0, len: 7, cells: [5, 2, 6, 1, 0, 3, 4, 7], bits: T.p.map((q, j) => ({ j, k: q[0] })).concat({ j: -1, k: 'j-axle' }) }, Object.assign({}, plan('demo')[1], { i: 1, at: 7 })];
    let n = 3; const t0 = performance.now(), now = () => performance.now() - t0, acts = [[2700, 'c-hump'], [3700, 'c-neck'], [5100, 'j-axle'], [6600, 'c-head'], [7400, 'c-tail']];
    Rkn.go('half', root).then((K) => {
      if (my !== gen || !root.isConnected) return;
      cur = view(root.querySelector('#fld'), K, { L, me: true, demo: true, av, now, n: () => n, others: [{ id: 'd2', av: av2 || '61', name: 'جارك' }], prog: () => (now() > 6000 ? 4 : now() > 3400 ? 3 : 2), can: () => true, say(ev, x) { if (ev === 'good') n++; if (ev === 'stick') Snd.play('tap1', .8, 1 + x.p * .08); if (ev === 'bad') { Snd.play('stick', .9, .6); cur.pop(0, 6, 1, 'بوييينغ!', 'red'); } if (ev === 'done') { Snd.play('stamp'); cur.pop(0, 6.4, 1, 'مشى الجمل!', 'gold', 1500); } } });
      const hand = document.createElement('div'); hand.className = 'hand'; hand.style.cssText = 'opacity:0;z-index:3;transition:none'; hand.innerHTML = HAND; cur.F.append(hand);
      let at = 0; const mv = () => { if (my !== gen || !cur || !hand.isConnected) return; const t = now(), a = acts[at], b = a && t > a[0] - 750 && !cur.stun ? cur.bits.find((x) => x.k === a[1] && x.st === 'rest') : null;
        if (b) { if (a.t === undefined) { a.t = t; a.p = cur.scr(b); } const g = cur.toy(), k = cl((t - a.t - 330) / 400, 0, 1), x = a.p[0] + (g[0] - a.p[0]) * k, y = a.p[1] + (g[1] - a.p[1]) * k; hand.style.opacity = 1; hand.style.left = x + '%'; hand.style.top = y + '%'; if (k > 0) { const r = cur.F.getBoundingClientRect(), w = cur.at({ clientX: r.left + x / 100 * r.width, clientY: r.top + y / 100 * r.height }); cur.hold = { b, x: w.x, y: w.y + .4, z: w.z }; } if (k >= 1) { cur.hold = null; if (cur.tryBit(b) !== null) at++; } } else hand.style.opacity = 0; requestAnimationFrame(mv); }; mv();
    }).catch((e) => console.warn('[khabsa] 3d', e && e.message));
    return V;
  }

  Core.reg({ lead: true,
    id: 'build', name: 'ورشة التجميع', time: TIME, ui: UI, demo, rank, STEPS,
    vs: { tip: 'قطعكم كلها تنجمع، والفريق الأسرع يفوز', unit: 'قطعة', score: (s, a) => Core.sum(s, (i) => prog(a && a[i]).n) },
    done: (x) => !!(x && x.f), badge: (x) => { const n = prog(x).n; return n || ''; },
    RULES: ['شف المكان الأصفر في اللعبة، واسحب له قطعته من الطاولة أو انقرها', 'القطعة الغلط تنط بزنبرك وتوقفك ثانية', 'إذا كملت اللعبة تحيا وتمشي، وتجيك لعبة جديدة. وكلكم تركّبون نفس الألعاب', 'الأول أكثركم قطعًا، وعند التساوي الأسرع، ونصف اللاعبين يأخذون نقاط مراكزهم'],
    T: { plan, planOf, where, prog, TOYS, START, TIME } // للاختبار
  });
})();
