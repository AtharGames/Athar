/* 7 · سكّروا عليّ! — مواقف قاعة أفراح في الخبر ليلًا: لغز سحب السيارات */
Show.reg('7', {
  T: 10.2, cut: [0, 3.1, 7],
  stage: { theme: { sky: '#27355F', zen: '#1A2347', ground: '#5A6480', b: '#626D8B', bounce: '#7D86B4', sun: '#F0F2FF', kind: 'stone' } },
  cam: [{ p: [1, 14, 16.2], l: [-.1, .6, -.9], p2: [0, 13.4, 15.4], l2: [-.1, .6, -.8], fov: 37 }, { p: [-.05, 19.6, 9], l: [-.05, 0, -.1], p2: [-.05, 19.2, 9.2], l2: [-.05, 0, -.1], fov: 36 }, { p: [7.4, 6.6, 13.2], l: [3.3, .9, 1.6], p2: [1.4, 7.4, 12.2], l2: [-1.2, 1.2, -1.4], fov: 40, e: 'io' }],
  hand(t, P) { const X = P.X; if (!X || t < 3.2 || t > 6.95) return null; const l = [[3.35, 4.25, 'b'], [4.5, 5.35, 'a'], [5.6, 6.35, 'c']]; for (const [a, b, n] of l) if (t < b + .15) { const c = X[n].position; return { p: [c.x, 1.4, c.z], d: t > a && t < b }; } return { p: [50, 92], o: 0 }; },
  pops: [{ t: [.7, 1.5], s: 'طوط!', c: 'gold', at: [30, 40], r: -8 }, { t: [1.7, 2.9], s: 'طوووط!', c: 'red', at: [68, 34], r: 7 }, { t: [7.5, 8.7], s: 'طلعت!', c: 'gold', at: [44, 17], r: -5 }, { t: [8.8, 10.1], s: 'خخخ..', c: 'mini blue', at: (t, P) => P.S.toScreen(-2.2, 4.1, -4), r: -4 }],
  cues: [[.7, 'pop', .5, .6], [1.7, 'pop', .6, .5], [3.35, 'tap1'], [3.5, 'slide', .5], [4.5, 'tap1'], [4.6, 'slide', .5], [5.6, 'tap1'], [5.7, 'slide', .5], [7.1, 'wind', .6], [7.6, 'win', .45]],
  build(P) {
    const { K, T, C, E, L, k, on, put, box, cyl, rbox, PI, cl } = P, Q = Props(P), G = 2.12; P.light({ pos: [-7, 18, 8], sun: 1.95, hemi: 1.6, hc: '#DCE3FF', fog: [40, 100], clouds: 0 });
    // المواقف: أرضية مربعات ورصيف وسور وأنوار، والمخرج يمين
    const at = (c, r) => [(c - 2) * G, (r - 2) * G], H = G * 2.5; put(box(H * 2 + .5, .08, H * 2 + .5, '#4A5474', .06), 0, .02, 0); for (let i = 0; i <= 5; i++) { put(box(.09, .02, H * 2, '#D9E0F7', 0), -H + i * G, .08, 0); put(box(H * 2, .02, .09, '#D9E0F7', 0), 0, .08, -H + i * G); }
    const kerb = (x, z, w, d) => put(box(w, .5, d, '#E7D9B8', .06), x, .22, z); kerb(0, -H - .5, H * 2 + 1.5, .55); kerb(-H - .5, 0, .55, H * 2 + .5); kerb(H + .5, -G * .5 - G * .5, .55, G * 3); kerb(H + .5, G * 2, .55, G); kerb(0, H + .5, H * 2 + 1.5, .55); for (let i = 0; i < 3; i++) put(box(.55, .03, 1.3, i % 2 ? C.cream : C.yel, 0), H + 1.3 + i * .8, .04, G, .5);
    const ar = K.decal(1.9, 1.1, (x, w, h) => { x.fillStyle = C.yel; x.strokeStyle = C.ink; x.lineWidth = 8; x.beginPath(); [[.06, .34], [.55, .34], [.55, .1], [.95, .5], [.55, .9], [.55, .66], [.06, .66]].forEach(([a, b], i) => (i ? x.lineTo(a * w, b * h) : x.moveTo(a * w, b * h))); x.closePath(); x.fill(); x.stroke(); }); ar.rotation.x = -PI / 2; P.add(ar, H + 1.5, .1, G);
    // القاعة ولمباتها والنخل
    const hall = new T.Group(); Q.add(hall, box(15, 5.4, 3, '#EAD9BE'), 0, 2.7, 0); Q.add(hall, box(15.3, .4, 3.3, '#C9A66B', .06), 0, 5.4, 0); [-5.4, -2.7, 0, 2.7, 5.4].forEach((x, i) => { Q.add(hall, rbox(1.5, 3, .12, i === 2 ? '#7A4B2A' : '#FFD98A', .3, .07), x, 1.75, 1.55); }); put(hall, 0, 0, -H - 3.4); put(Q.bulbs([-8, 6.2, -H - 1.4], [8, 6.2, -H - 1.4], 15, 1, ['#FFE48A', '#FF9E80', '#9BE3C8', '#8ED0FF'])); [[-8.6, -5], [-8.4, 2.6], [8.8, -6]].forEach(([x, z]) => put(E.palm(5), x, 0, z)); [[-6.9, 6.8], [7.4, -1]].forEach(([x, z]) => put(E.lantern(3), x, 0, z)); const gl = [[-6.9, 3.2, 6.8], [7.4, 3.2, -1]].map((p) => P.add(K.glow(3.6, '#FFC870', .55), ...p)); void gl;
    // السيارات. الصف 3 هو صف سيارتي، والمخرج يمينه
    const car = (c, kd, len, col, row, hz) => { const [x, z] = at(col, row), g = P.dyn(Q.car(c, kd, len), x, 0, z); g.rotation.y = hz ? PI / 2 : 0; g.o = [x, z]; return g; }, S2 = G * 2 - .42;
    const mine = car('#FFD23A', 'sedan', S2, .5, 3, 1), a = car(C.red, 'suv', G * 3 - .5, 2, 3, 0), b = car('#4DB2E3', 'pick', S2, 1.5, 1, 1), c = car('#59B59A', 'suv', S2, 3, 2.5, 0); P.X = { a, b, c };
    [['#E9EDF0', 'sedan', S2, .5, 0, 1], ['#B497E0', 'sedan', S2, .5, 4, 1], ['#F49AB1', 'pick', S2, 3.5, 4, 1], ['#E9EDF0', 'suv', S2, 4, .5, 0]].forEach((q) => { const g = Q.car(q[0], q[1], q[2]), [x, z] = at(q[3], q[4]); put(g, x, 0, z, q[5] ? PI / 2 : 0); });
    // أنوار سيارتي
    const beam = [-.6, .6].map((s) => { const m = new T.Mesh(new T.PlaneGeometry(2.6, .9), new T.MeshBasicMaterial({ color: '#FFF1B8', transparent: true, opacity: .4, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(s, .12, S2 / 2 + 1.4); m.rotation.z = PI / 2; mine.add(m); return m; });
    const me = P.man(AV.me, { s: .62, name: 'أنت', me: 1 }), sl = P.man(AV.a, { s: .78 }), zz = P.man(AV.b, { s: .62, x: at(4, .5)[0], y: 1.9, z: at(4, .5)[1] + .4 }); void zz;
    P.burst({ t0: 7.55, at: [H + .4, 2.2, G], cols: [C.yel, C.cream, C.red, C.foam], n: 34, pw: 5 }); P.burst({ t0: 7.1, at: [at(.5, 3)[0] - 1.6, .4, G], cols: ['#E9EDF0', '#B9C4C9'], n: 14, pw: 2.6, drop: 1, size: 1.3 });
    return { draw(t) {
      b.position.x = b.o[0] + k(t, [[3.4, 0], [4.2, -G]]); a.position.z = a.o[1] + k(t, [[4.55, 0], [5.3, -G * 2]]); c.position.z = c.o[1] + k(t, [[5.65, 0], [6.3, -G]]);
      const go = k(t, [[7.05, 0], [7.9, 7.6, 'in'], [8.6, 16, 'lin']]), hk = on(t, .7, 1.2) || on(t, 1.7, 2.5); mine.position.set(mine.o[0] + go, hk ? Math.abs(Math.sin(t * 30)) * .1 : 0, mine.o[1]); mine.visible = t < 9; beam.forEach((m) => { m.material.opacity = hk || t > 6.8 ? .55 : .12; });
      me.to(mine.position.x - .1, 1.62 + mine.position.y, mine.position.z, t > 7 ? 1.2 : .1); me.visible = t < 9; me.mood(t < 3 ? 'angry' : t < 7 ? 'think' : 'happy').anim(t > 7 ? 'cheer' : hk ? 'wave' : 'idle');
      // الأحمر ينام على كبوت سيارته المحشورة
      sl.to(at(.5, 0)[0], 1.7, at(.5, 0)[1] + .1, .25); sl.rotation.z = t > 7 ? .22 + Math.sin(t * 2) * .05 : 0; sl.mood(t < 7 ? 'sour' : 'sleep').anim('idle');
    } };
  }
});
