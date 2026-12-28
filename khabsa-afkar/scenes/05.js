/* 5 · طار الحمام — مطلّ الهدا بالطائف: كل شيء يمر معلّقًا بسلك التلفريك، والغلطان يطير بنفسه */
Show.reg('5', {
  T: 9.8, cut: [0, 3.2, 6.4],
  stage: (E) => ({ ground: false, theme: { ...E.themes.asir, sky: '#CFE8F4', zen: '#4FA3DB' } }),
  cam: [{ p: [0, 3.6, 12.4], l: [0, 2.95, 0], p2: [0, 3.4, 11.8], l2: [0, 3, 0], fov: 38 }, { p: [-1.4, 3.3, 12], l: [0, 3, 0], p2: [.6, 3.3, 11.8], l2: [.1, 3, 0], fov: 38 }, { p: [1.8, 2.7, 10.6], l: [.7, 2.7, 0], p2: [.6, 2.3, 13.2], l2: [.6, 4.7, 0], fov: 38, e: 'io' }],
  hand: (t) => (t > .5 && t < 3 ? { p: [50, 87], d: t > 1.5 && t < 1.75 } : t > 3.5 && t < 6.3 ? { p: [50, 87] } : null),
  pops: [{ t: [1.55, 3.1], s: 'صح!', c: 'grn', at: [26, 47], r: -5 }, { t: [3.75, 6.3], s: 'لا تلمس', c: 'mini', at: [23, 91], r: -4 }, { t: [4.75, 6.35], s: 'غلط!', c: 'red', at: [21, 46], r: -5 }, { t: [7.3, 9.6], s: 'طرت أنت!', c: 'gold', at: [33, 14], r: -3 }],
  cues: [[.3, 'wings', .6], [1.52, 'tap2'], [1.6, 'cloth', .5], [3.4, 'slide', .4], [4.7, 'tap1'], [4.8, 'thud', .5], [6.9, 'lid', .8], [7.2, 'wind', .5], [8.4, 'win', .35]],
  build(P) {
    const { K, T, C, E, L, k, on, put, box, cyl, ball, cone, rbox, PI, cl } = P, Q = Props(P); P.light({ pos: [-8, 16, 14], fog: [34, 150] });
    // الجبال طبقات تبهت، وسحب تحت المطل
    const pk = (x, z, r, h, c, c2) => { const g = E.peak(r, h, c); put(g, x, -11, z, x); if (c2) put(cone(r * .5, h * .5, c2, 7, .03), x, -11 + h * .76, z, x); }; [[-13, -20, 9, 17, '#5E8F55'], [2, -24, 10, 15, '#6B9C5E'], [15, -21, 9, 18, '#588A52'], [-26, -30, 12, 21, '#79A878'], [28, -30, 12, 19, '#79A878'], [-7, -44, 14, 24, '#94BBA4'], [13, -48, 15, 26, '#9FC3B2'], [34, -50, 14, 22, '#A9CABF'], [-36, -50, 15, 25, '#A9CABF']].forEach((a) => pk(...a));
    const cloud = (x, y, z, s) => { [[0, 0, 1], [1.1, -.1, .75], [-1.1, -.12, .7], [.4, .4, .7]].forEach(([a, b, r]) => { const m = new T.Mesh(new T.SphereGeometry(r * s, 14, 10), P.flat('#FFFFFF')); m.scale.y = .62; put(P.group(m), x + a * s, y + b * s, z); }); }; [[-9, -3.4, -10, 1.6], [6, -4, -11, 1.9], [-1, -5, -13, 2.2], [13, -3.2, -14, 1.8], [-16, -2.5, -15, 2]].forEach((a) => cloud(...a));
    // المطل: دكّة حجر وسور خشب وعرعر
    put(cyl(6.2, 5.2, 3, '#9C9488', 9), 0, -1.55, 1.2); put(cyl(6.25, 6.25, .2, '#C9BFA8', 9, .05), 0, 0, 1.2); [-5, -3, -1, 1, 3, 5].forEach((x) => put(box(.22, 1.05, .22, L.wood, .05), x, .55, -2.7)); [.55, .95].forEach((y) => put(box(10.6, .16, .16, L.wood, .05), 0, y, -2.7)); put(E.juniper(3.2), -5.5, 0, -1.4); put(E.juniper(2.6), 5.7, 0, -1); put(E.lantern(1.9), 4.6, 0, 2);
    // برج التلفريك والسلك
    const tw = new T.Group(); Q.add(tw, box(.5, 16, .5, C.red, .07), 0, 0, 0); Q.add(tw, box(3, .4, .5, C.red, .07), 0, 7.4, 0); [-1.2, 1.2].forEach((x) => Q.add(tw, cyl(.32, .32, .3, '#4A4F57', 12, .05), x, 7.8, 0, [PI / 2, 0, 0])); put(tw, 11, -1, -9, -.5); [5.95].forEach((y) => { const c = new T.CatmullRomCurve3([[-30, y + 2.4, -7], [-9, y + .3, -.8], [0, y, 0], [9, y + .5, -.8], [30, y + 3.4, -8]].map((v) => new T.Vector3(...v))); P.S.add(new T.Mesh(new T.TubeGeometry(c, 60, .06, 6), P.flat(C.ink))); }); const far = new T.CatmullRomCurve3([[-34, 13, -26], [0, 9.4, -19], [11, 8, -9.4], [40, 15, -14]].map((v) => new T.Vector3(...v))); P.S.add(new T.Mesh(new T.TubeGeometry(far, 50, .05, 5), P.flat(C.ink)));
    const gond = (c) => { const g = new T.Group(); Q.add(g, rbox(1.7, 1.5, 1.4, c, .3), 0, 0, 0); Q.add(g, box(1.72, .6, 1.1, '#BFE6F2', .03), 0, .2, 0); Q.add(g, box(1.3, .6, 1.42, '#BFE6F2', .03), 0, .2, 0); Q.add(g, box(.1, 1.1, .1, C.ink, 0), 0, 1.25, 0); return P.dyn(g); }, g1 = gond(C.yel), g2 = gond(C.red);
    // الحامل: خطّاف وعجلة على السلك
    const hook = () => { const g = new T.Group(); Q.add(g, cyl(.24, .24, .2, '#4A4F57', 14, .05), 0, 0, 0, [PI / 2, 0, 0]); Q.add(g, box(.09, 1.15, .09, C.ink, 0), 0, -.65, 0); return g; }, H1 = P.add(new T.Group(), 0, 5.95, 0), H2 = P.add(new T.Group(), 0, 5.95, 0), H3 = P.add(new T.Group(), 0, 5.95, 0); [H1, H2, H3].forEach((h) => h.add(P.group(K.bake(hook()))));
    const pg = Q.bird({ c: '#DCE5EE', c2: '#8FA3B8', hd: '#7E93AB', neck: '#5FA98C', w: .95, tip: '#5D7188' }); pg.scale.setScalar(1.3); pg.position.y = -1.9; pg.rotation.y = .62; H1.add(pg); { const h = new T.Group(); [-1, 1].forEach((s) => { const r = box(.06, 1.75, .06, C.ink, 0); r.rotation.z = s * .42; r.position.set(s * .37, -1.95, 0); h.add(r); }); Q.add(h, cyl(.09, .09, 1.9, L.wood, 8, .04), 0, -2.78, 0, [0, 0, PI / 2]); H1.add(P.group(K.bake(h))); }
    // كنبة بجناحين ورق ملصقين: تخدع
    const so = new T.Group(); Q.add(so, Q.sofa('#8A5BB0', 2.3), 0, 0, 0); const sf = P.group(K.bake(so)); sf.scale.setScalar(.9); sf.position.y = -2.5; H2.add(sf); const pw = [-1, 1].map((s) => { const p = new T.Group(), w = box(1.25, .75, .06, C.cream, .05); w.position.x = s * .7; p.add(w); [0, 1].forEach((j) => { const q = box(.05, .6, .08, C.kraft, 0); q.position.set(s * (.45 + j * .4), 0, 0); p.add(q); }); const tp = box(.34, .3, .1, C.tape, .03); tp.position.x = s * .05; p.add(tp); p.position.set(s * 1.25, -1.35, .3); H2.add(p); return p; });
    // كرسي التلفريك
    const ch = new T.Group(); Q.add(ch, box(1.7, .16, .8, C.red, .05), 0, -3.1, .1); Q.add(ch, box(1.7, .8, .14, C.red, .05), 0, -2.6, -.3); [-1, 1].forEach((s) => { Q.add(ch, box(.1, 2.2, .1, '#4A4F57', .04), s * .9, -2.05, -.3); }); Q.add(ch, box(1.9, .1, .1, '#4A4F57', .04), 0, -.95, -.3); H3.add(P.group(K.bake(ch))); H3.scale.setScalar(1.0);
    const red = P.man(AV.a, { x: -2.35, z: 1.5, ry: .15 }), me = P.man(AV.me, { x: 0, z: 1.9, name: 'أنت', me: 1 }), b = P.man(AV.b, { x: 2.35, z: 1.5, ry: -.15 });
    P.burst({ t0: 1.55, at: [0, 2.6, 2.4], cols: [C.yel, '#59B552', C.cream], n: 16, pw: 3.6 }); P.burst({ t0: 4.75, at: [-2.35, 2.3, 1.9], cols: ['#8d8372', C.red], n: 12, pw: 3 });
    return { draw(t) {
      g1.position.set(-14 + t * 1.5, 10.4 + t * .02, -20.4); g2.position.set(9 - t * .8, 8.3, -12); g2.visible = false;
      H1.position.x = k(t, [[0, -4.4], [.9, 0, 'out'], [2.6, .25, 'lin'], [3.2, 5.6, 'in']]); H1.visible = t < 3.3; pg.fly(t, 12); pg.position.y = -1.93 + Math.abs(Math.sin(t * 6)) * .14; H1.rotation.z = Math.sin(t * 3) * .05;
      H2.visible = on(t, 3.2, 6.5); H2.position.x = k(t, [[3.2, -5.2], [4.1, 0, 'out'], [6.1, .2, 'lin'], [6.5, 4, 'in']]); H2.rotation.z = Math.sin(t * 3.4) * .07; pw.forEach((p, i) => { p.rotation.z = (i ? 1 : -1) * (.1 + Math.sin(t * 7) * .12); });
      me.mood(t < 1.5 ? 'think' : t < 3.2 ? 'happy' : t < 6.4 ? 'sly' : 'happy').anim(on(t, 1.52, 3) || t > 7.3 ? 'wave' : 'idle'); b.mood(t < 3.2 ? 'happy' : t < 6.4 ? 'think' : 'happy').anim(on(t, 1.8, 3) ? 'cheer' : t > 7.6 ? 'cheer' : 'idle');
      me.position.y = P.hop(t, 1.52, .4, .6) + P.hop(t, 2.05, .35, .4);
      red.mood(t < 4.65 ? 'happy' : t < 5.2 ? 'shock' : t < 7 ? 'sour' : 'shock').anim(on(t, 1.6, 3) || on(t, 4.62, 5) ? 'cheer' : t > 7 ? 'fall' : 'idle');
      // الكرسي يلقطه ويطلع به
      H3.visible = t > 6.35; const x = k(t, [[6.4, -7], [7.05, -2.35, 'lin'], [9.8, 1.7, 'io']]), y = k(t, [[7.05, 0], [8, .7], [9.8, 3.1, 'lin']]); H3.position.set(x, 5.1 + y, t > 7 ? 1.4 : 1.2); H3.rotation.z = Math.sin(t * 4) * .1; if (t > 7.02) { red.to(x + Math.sin(t * 4) * .24, 1.55 + y, 1.62, .15); } else red.to(-2.35, P.hop(t, 4.62, .35, .5), 1.5, .15); red.h.parts.L.visible = true;
    }, late(t) { if (t > 7.02) { const q = red.h.parts; q.L.rotation.x = -1.2 + Math.sin(t * 9) * .3; q.R.rotation.x = -1.2 - Math.sin(t * 9) * .3; } } };
  }
});
