/* 2 · راعي اللي — حوش استراحة في الخرج، ولي الموية يدور على الكراتين */
Show.reg('2', {
  T: 9.8, cut: [0, 3.2, 6.5],
  stage: (E) => ({ theme: E.themes.ahsa }),
  cam: [{ p: [0, 8.2, 12.8], l: [0, .9, .1], p2: [0, 7.8, 12.2], l2: [0, 1, .1], fov: 38 }, { p: [-5.6, 7.8, 11.2], l: [0, .9, .1], p2: [-3.8, 8, 11.8], l2: [0, 1, .1], fov: 38 }, { p: [4.4, 4.4, 9.8], l: [1.75, 1, 1.6], p2: [2.4, 5.2, 11.8], l2: [1.1, 1.1, 1.2], fov: 38, e: 'io' }],
  hand: (t) => (t < 3.1 ? { p: [50, 86], d: on2(t, [[.92, 1.14], [2.42, 2.64]]) } : t > 3.4 && t < 6.4 ? { p: [50, 86], d: on2(t, [[3.9, 4.1], [4.92, 5.12], [5.75, 5.95]]) } : null),
  pops: [{ t: [.95, 1.9], s: 'نط!', c: 'gold', at: [0, 3.9, 3.4], r: -5 }, { t: [4.55, 5.7], s: 'انعكس!', c: 'red', at: [50, 20], r: -4 }, { t: [6.95, 8.2], s: 'تبلّل!', c: 'blue', at: [70, 26], r: 5 }, { t: [8.35, 9.7], s: 'الناشف يفوز!', c: 'gold', at: [44, 19], r: -3 }],
  cues: [[.2, 'splash', .25], [.95, 'cloth', .5], [1.8, 'splash', .25], [2.45, 'cloth', .5], [3.9, 'cloth', .5], [4.55, 'slide', .8], [4.95, 'cloth', .5], [5.78, 'cloth', .5], [6.9, 'splash', .9], [7.3, 'thud', .6], [8.4, 'win', .5]],
  shake: [[6.9, .14]],
  build(P) {
    const { K, T, C, E, L, k, on, hop, put, box, cyl, ball, rbox, PI, cl } = P, Q = Props(P); P.light({ fog: [46, 110] });
    // الحوش: بلاط مبلول وسط العشب، وسور طين وبيت ونخل وخزان ماء
    put(cyl(4.9, 4.9, .12, '#E9D9B4', 44, .08), 0, .04, 0); put(cyl(4.3, 4.3, .13, '#F4E7C6', 44, .03), 0, .06, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, b = box(.05, .02, 1.7, '#D9C59A', 0); put(b, Math.sin(a) * 3.4, .135, Math.cos(a) * 3.4, a); } put(cyl(2.4, 2.4, .13, '#E3D2A8', 40, 0), 0, .07, 0); put(cyl(2.2, 2.2, .13, '#F4E7C6', 40, 0), 0, .075, 0);
    put(E.wall(34, 2.5, .6), 0, 0, -9.4); put(E.clayHouse(5, 3.6, 4), -8.6, 0, -11.6); put(E.palm(6.4), 6.4, 0, -11.4); put(E.palm(7.4), 9.6, 0, -12.6); put(E.palm(5.6), -2.6, 0, -12); put(E.palm(6.6), -14, 0, -11); [[6.8, -6.8], [-7, -6.4], [7.8, 2.4], [-8, 3]].forEach(([x, z], i) => put(E.shrub(i % 2 ? '#5FAE4A' : '#7CC957'), x, 0, z, i, 1.7));
    const tank = new T.Group(); [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]].forEach(([x, z]) => Q.add(tank, box(.18, 3, .18, '#7d858c', .05), x, 1.5, z)); Q.add(tank, cyl(1.35, 1.35, 1.9, '#F4F7F8', 22), 0, 3.95, 0); Q.add(tank, K.cone(1.45, .5, '#D5DDE2', 22), 0, 5.1, 0); [3.4, 4.5].forEach((y) => Q.add(tank, cyl(1.38, 1.38, .1, '#8FB8D8', 22, 0), 0, y, 0)); put(tank, 3, 0, -11.4);
    [[-6.2, -7.8, 0], [-5, -7.9, .3]].forEach(([x, z, r]) => put(K.crate(1.4, 1.1, 1.2), x, 0, z, r)); put(E.basket(), 5.2, 0, -7.6, 0, 1.2);
    // خرطوم على الأرض من الجدار إلى الوسط
    const cv = new T.CatmullRomCurve3([[3, .5, -9], [3.4, .22, -7.4], [1.4, .22, -6.4], [2.2, .25, -4.4], [.6, .27, -2.6], [.2, .3, -.9], [0, .5, 0]].map((v) => new T.Vector3(...v))); const tb = (r, m) => new T.Mesh(new T.TubeGeometry(cv, 46, r, 8), m); P.S.add(tb(.13, P.flat(C.ink))); const hs = tb(.09, K.mat('#3FA45A')); hs.position.y = .05; P.S.add(hs);
    // راس اللي: قاعدة ولفّة وفوهة تدور، والماء قوس أزرق
    const hd = P.add(new T.Group(), 0, 0, 0); hd.add(P.group(K.bake(P.group(P.at(cyl(.62, .72, .3, '#8a9299', 18), 0, .25, 0), P.at(cyl(.3, .36, .5, C.yel, 14), 0, .6, 0), (() => { const n = cyl(.13, .2, .95, C.red, 12); n.position.set(0, .86, .42); n.rotation.x = PI / 2 - .1; return n; })()))));
    const N = 13, dg = new T.SphereGeometry(1, 10, 8), wm = new T.InstancedMesh(dg, P.flat('#8ADCF7'), N), wo = new T.InstancedMesh(dg, P.flat(C.ink, { side: T.BackSide }), N), wh = new T.InstancedMesh(dg, P.flat('#E9FBFF'), N); [wo, wm, wh].forEach((m) => { m.frustumCulled = false; hd.add(m); }); const M = new T.Matrix4(), q0 = new T.Quaternion(), V = new T.Vector3(), Z = new T.Vector3();
    // خمسة حول الدائرة. الزاوية من الأمام
    const R = 3.5, AN = [0, 1.18, 2.42, -2.42, -1.18], who = [AV.me, AV.a, AV.b, AV.c, AV.d], men = who.map((a, i) => P.man(a, { x: Math.sin(AN[i]) * R, z: Math.cos(AN[i]) * R, ry: AN[i] > 2 || AN[i] < -2 ? AN[i] + PI : AN[i] * .35, name: i ? '' : 'أنت', me: !i })); men.forEach((m) => { m.y0 = .13; });
    // زاوية الفوهة: تدور، ثم تسرع، ثم تنعكس عند 4.6، ثم تصيب صاحبنا الأحمر عند 6.9
    const TWO = 2 * PI, A = (t) => k(t, [[0, -2.5], [1.03, 0, 'lin'], [1.4, 1.0, 'lin'], [2.53, TWO, 'lin'], [3.2, TWO + 3.2, 'lin'], [4.02, 2 * TWO, 'lin'], [4.55, 2 * TWO + 2.5, 'out'], [4.75, 2 * TWO + 2.5], [5.02, 2 * TWO, 'in'], [5.86, TWO, 'lin'], [6.5, TWO - 3, 'lin'], [6.9, 1.18, 'lin'], [7.4, .75, 'out'], [9.8, .2, 'lin']]);
    P.burst({ t0: 6.9, at: [Math.sin(1.18) * R, 1.4, Math.cos(1.18) * R], cols: ['#8ADCF7', '#E9FBFF', '#4DB2E3'], n: 34, pw: 4.6, drop: 1, size: 1.3 }); P.burst({ t0: 8.4, at: [0, 3.4, 3.2], cols: [C.yel, C.cream, C.red], n: 26, pw: 4.6 });
    const pud = cyl(1.25, 1.25, .03, '#7CCBE8', 26, .05); P.add(pud, Math.sin(1.18) * R, .14, Math.cos(1.18) * R); const wet = men[1];
    // متى ينط كل واحد: حين تمر عليه الفوهة
    const J = men.map((_, i) => { const l = []; let p = A(0); for (let t = 0; t < 9.8; t += .01) { const a = A(t), f = (x) => Math.floor((x - AN[i]) / TWO); if (f(a) !== f(p)) l.push(t); p = a; } return l; });
    return { draw(t) {
      const a = A(t), pw = t > 7.6 ? k(t, [[7.6, 1], [8.3, .25]]) : 1; hd.rotation.y = a; for (let i = 0; i < N; i++) { const u = (i + .6 + (t * 9 % 1)) / N, r = 1 + u * 3.6 * pw, y = .92 + Math.sin(u * PI * .95) * .16 - u * u * .5, s = (.17 + u * .12) * (1 + .18 * Math.sin(i * 2 + t * 20)) * (.4 + .6 * pw); q0.identity(); V.set(Math.sin(i * 1.7 + t * 9) * .05, y, r); wm.setMatrixAt(i, M.compose(V, q0, Z.setScalar(s))); wo.setMatrixAt(i, M.compose(V, q0, Z.setScalar(s + .055))); V.y += s * .5; wh.setMatrixAt(i, M.compose(V, q0, Z.setScalar(s * .5))); } [wm, wo, wh].forEach((m) => { m.instanceMatrix.needsUpdate = true; });
      men.forEach((m, i) => { let y = 0; J[i].forEach((j) => { if (i === 1 && j > 6.4) return; y = Math.max(y, hop(t, j - .3, .62, 1.55)); }); m.position.y = m.y0 + y; m.mood(y > .1 ? 'happy' : t > 4.55 && t < 5.4 ? 'shock' : 'sly'); m.anim(y > .1 ? 'cheer' : 'idle'); });
      // الكرتون إذا تبلّل ذاب: يهبط ويعرض ويتمايل
      const s = k(t, [[6.9, 0], [7.3, .15], [8, 1, 'out']]); wet.h.scale.set(1 + s * .5, 1 - s * .56, 1 + s * .5); wet.h.rotation.z = Math.sin(t * 3) * .1 * s + s * .12; pud.visible = t > 7; pud.scale.set(cl(s) + .01, 1, cl(s) + .01); if (t > 6.9) { wet.mood(t < 7.4 ? 'shock' : 'dizzy').anim('idle'); wet.position.y = .13; } if (t > 8.35) men.forEach((m, i) => { if (i !== 1) m.mood('happy').anim(i ? 'wave' : 'cheer'); });
    } };
  }
});
function on2(t, l) { return l.some(([a, b]) => t >= a && t < b); }
