/* 8 · محد يبيها غيري — سفرة على سنبوك في جزر فرسان */
Show.reg('8', {
  T: 9.8, cut: [0, 3.2, 6.6],
  stage: (E) => ({ ground: false, theme: { ...E.themes.redsea, zen: '#2F9FDA' } }),
  cam: [{ p: [0, 6.4, 12.4], l: [0, 2.2, 0], p2: [0, 6, 11.9], l2: [0, 2.2, .1], fov: 38 }, { p: [1.8, 5, 11.6], l: [.3, 2.1, .1], p2: [.8, 4.8, 12], l2: [0, 2.6, 0], fov: 38 }, { p: [-2.2, 4.6, 9.8], l: [-.7, 1.8, .2], p2: [-.9, 5, 12.2], l2: [0, 2.3, 0], fov: 38, e: 'io' }],
  hand: (t, P) => { if (t > 2.95 || t < .5) return null; const X = Show.list['8'].X; return { p: k8(t, [[.5, [3, 1.4, 4]], [1.15, [X[3], 1.3, 2]], [1.5, [X[3], 1.3, 2]], [2.05, [X[1], 1.2, 2]]]), d: t > 2.15 && t < 2.4 }; },
  X: [-2.75, -1.0, .85, 2.7],
  pops: [{ t: [2.2, 3.2], s: 'بالسر!', c: 'mini', at: [30, 91], r: -5 }, { t: [3.75, 5.1], s: 'تزاحموا!', c: 'red', at: [62, 17], r: 5 }, { t: [7.05, 9.6], s: 'لحالي!', c: 'gold', at: [32, 19], r: -5 }],
  cues: [[2.18, 'tap2'], [3.5, 'stick', .6], [3.65, 'stick', .6], [4.5, 'wings', .7], [5, 'swing', .6], [5.5, 'wings', .6], [7.05, 'win', .5], [8.35, 'pop', .8]],
  shake: [[5, .1]],
  build(P) {
    const { K, T, C, E, L, k, on, put, box, cyl, rbox, PI, cl, mix } = P, Q = Props(P), X = Show.list['8'].X; P.light({ pos: [-8, 17, 12], fog: [60, 160] });
    // البحر وجزيرة وسنابيك بعيدة
    const sea = new T.Mesh(new T.PlaneGeometry(260, 200), K.wet(new T.MeshBasicMaterial({ color: '#35B7C9' }))); sea.rotation.x = -PI / 2; sea.position.set(0, -1.7, -40); P.S.add(sea); const sh = new T.Mesh(new T.CircleGeometry(20, 40), K.wet(new T.MeshBasicMaterial({ color: '#6FD6D2' }))); sh.rotation.x = -PI / 2; sh.position.set(-15, -1.64, -34); P.S.add(sh); put(E.dune(17, 2, 9, '#F6E7C0'), -15, -1.8, -34); [[-18, -33, 5], [-14, -35, 6.4], [-11, -33, 5.2]].forEach(([x, z, h]) => put(E.palm(h), x, -.2, z)); const bt = [[11, -30, 2.1], [21, -44, 2.4], [-30, -52, 2.2]].map(([x, z, s]) => { const b = P.dyn(E.sambuk(s), x, -1.8, z); return b; });
    // سطح السنبوك: ألواح وحافة وحبال ومقدمة
    for (let i = 0; i < 9; i++) put(box(13, .2, 1.05, i % 2 ? '#B57A45' : '#A86E3C', .04), 0, -.1, -3.6 + i * 1.06); put(box(13.4, 1.1, .4, L.wood), 0, .4, -4.4); put(box(13.8, .22, .7, L.wood2, .05), 0, 1, -4.4); [-6, -3, 0, 3, 6].forEach((x) => put(box(.3, 1.3, .3, L.wood2, .05), x, .5, -4.1)); put(cyl(.2, .26, 13, L.wood2, 10, .06), 5.2, 6, -3.4); { const v = E.extrude([[0, 0], [-5.2, 2.6], [-.4, 8.6]], .1, C.cream, .08), w = E.extrude([[-1.2, .6], [-2.2, 1.1], [-.5, 5.4], [-.45, 3.4]], .13, C.red, 0); put(P.group(v), 4.95, 3.4, -3.6); put(P.group(w), 4.95, 3.4, -3.58); } [[-5.6, 2.2], [5.4, 3]].forEach(([x, z]) => put(E.barrel(), x, 0, z, 0, 1.1)); put(E.lantern(1.6), -5.4, 0, -2.6); put(Q.rug(9.6, 2.6), 0, .02, 1.7);
    // الصحون من الصغير للكبير، والسمبوسة أهرامات
    const N = [1, 3, 6, 12], sam = (R) => { const s = E.extrude([[-.3, 0], [.3, 0], [0, .46]], .2, '#E3A03E', .045); return P.group(s); }, pile = (n) => { const g = new T.Group(), rr = .5 + n * .026; Q.add(g, cyl(rr + .22, rr, .13, '#FFFFFF', 24, .06), 0, .1, 0); Q.add(g, cyl(rr + .2, rr + .2, .03, ['#4DB2E3', '#4FB39A', '#B497E0', C.red][N.indexOf(n)], 24, 0), 0, .17, 0); let q = 0, lay = 0; while (q < n) { const m = Math.min(n - q, lay === 0 ? (n > 6 ? 6 : n > 3 ? 4 : n) : lay === 1 ? (n > 6 ? 4 : 2) : 2); for (let i = 0; i < m; i++) { const a = i / m * 6.283 + lay * .7, r = m === 1 ? 0 : (rr * .62) * (1 - lay * .3); Q.add(g, sam(), Math.cos(a) * r, .17 + lay * .4, Math.sin(a) * r, [0, -a + PI / 2, 0]); } q += m; lay++; } return g; }, PL = N.map((n, i) => P.dyn(pile(n), X[i], .1, 1.75, 0, .92));
    const W = [[AV.b, X[0]], [AV.me, X[1]], [AV.a, X[2]], [AV.c, X[3]]], M = W.map(([a, x], i) => P.man(a, { x, z: -.7, name: i === 1 ? 'أنت' : '', me: 1 }));
    // رايات بألوان اللاعبين تنغرس في الصحون عند الكشف
    const fl = (c, x, y, s) => { const f = K.flag(c, 1.7), g = P.dyn(f, x, y, 1.75, 0, s); g.o = [x, y]; return g; }, F = [fl(C.red, X[3] - .35, .75, .72), fl('#B497E0', X[3] + .25, .9, .72), fl(C.yel, X[1] - .3, .4, .72), fl('#6FB1E0', X[0] - .2, .3, .72)];
    // النورس
    const gu = Q.bird({ c: '#FFFFFF', c2: '#B9C6D2', w: 1.35, tip: '#4A5560' }); gu.scale.setScalar(1.3); P.S.add(gu); const drop = P.dyn(sam(), 0, -9, 0); drop.scale.setScalar(1.5);
    P.burst({ t0: 5, at: [X[3], 1.4, 1.75], cols: ['#FFFFFF', '#E3A03E', '#B9C6D2'], n: 20, pw: 4 }); P.burst({ t0: 7.1, at: [X[1], 3, .6], cols: [C.yel, C.cream, '#4FB39A', C.red], n: 32, pw: 4.8 });
    return { draw(t) {
      bt.forEach((b, i) => { b.position.y = -1.8 + Math.sin(t * 1.4 + i) * .18; b.rotation.z = Math.sin(t * 1.1 + i) * .05; });
      F.forEach((f, i) => { const t0 = 3.4 + [.08, .2, .34, .46][i]; f.visible = t > t0 && !(i < 2 && t > 5.02); f.position.y = f.o[1] + k(t, [[t0, 2.6], [t0 + .2, 0, 'in']]); });
      const A = [9, 10, -5], g = t < 5 ? k(t, [[3.9, A], [5, [X[3], 1.95, 1.75], 'in']]) : k(t, [[5, [X[3], 1.95, 1.75]], [6.3, [-3.2, 6.2, -2.5], 'out'], [7.4, [-7, 7.4, -9], 'lin'], [7.41, [7.4, 6.4, -6]], [8.2, [2.4, 5.4, -1.6], 'lin'], [9.8, [-5.5, 6.6, -4], 'lin']]); gu.position.set(...g); gu.visible = t > 3.85; gu.rotation.set(t < 5 ? .5 : -.1, t < 5 ? -.9 : t < 7.4 ? -1.9 : -1.5, 0); gu.fly(t, 10);
      const p = PL[3]; if (t > 5) p.position.set(g[0], g[1] - 1.75, g[2]); else p.position.set(X[3], .1, 1.75); p.rotation.z = t > 5 ? Math.sin(t * 6) * .12 : 0; p.visible = t < 7.4 || t > 7.41;
      M[1].mood(t < 1.5 ? 'think' : t < 3.4 ? 'wink' : t < 7 ? 'sly' : 'happy').anim(t > 7.05 ? 'cheer' : 'idle'); M[0].mood(t < 3.5 ? 'sly' : t > 5 ? 'happy' : 'idle').anim(t > 7.2 ? 'wave' : 'idle'); [2, 3].forEach((i) => M[i].mood(t < 3.6 ? 'sly' : t < 4.4 ? 'shock' : t < 7 ? 'shock' : 'dizzy').anim(on(t, 4.9, 6.4) ? 'fall' : 'idle'));
      const q = k(t, [[7.95, [2.7, 4.2, -1.4]], [8.35, [X[2], 2.5, -.6], 'in'], [8.7, [X[2] + .7, 3, -.1], 'out'], [9.1, [X[2] + 1.05, .3, .2], 'in']]); drop.position.set(...(t > 7.95 ? q : [0, -9, 0])); drop.rotation.z = t * 5 * (t < 9.1); if (on(t, 8.35, 9.2)) M[2].h.scale.y = .86; else M[2].h.scale.y = 1; PL[1].scale.setScalar(1 + (t > 7.05 ? .16 * Math.abs(Math.sin(t * 6)) : 0));
    } };
  }
});
function k8(t, f) { return Show.k(t, f); }
