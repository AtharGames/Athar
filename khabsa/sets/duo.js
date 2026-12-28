/* =========================================================
   خبصة | مشهد «دوس وأنا ألف»: طعوس النفود وجبال أجا الوردية ووانيت بر، من kits/duo.py
   Sets.duo(K, S, E, o) → null إن لم تصل القطع. o = { R المضمار, W, ROAD, side ارتفاع الرمل }
   ========================================================= */
Sets.duo = (K, S, E, o) => {
  'use strict';
  const B = Sets.bag(K, S, 'duo'); if (!B) return null;
  const { T, C } = K, { R, W, ROAD, side } = o, rnd = Core.rng('duoSet' + Math.round(R.L)), hy = (x, y) => (Math.abs(x) > W + 1.4 ? side(x, y) : R.H(y)), put = (id, x, y, dy = 0, ry = 0, s = 1, q) => B.put(id, x, hy(x, y) + dy, -y, ry, s, q); let wind = null, bird = null;
  const X = {
    sand: (m) => { m.material = K.groundM({ ground: '#EDB469', b: '#F5C684', kind: 'sand' }); },
    // أعلام الدرب، والعثرات، والشجر واللوحات والمخيم
    land(fix) {
      const L = [], flag = (x, y, h, w, c, k) => { const g = hy(x, y); fix.add(K.at(K.cyl(.05, .065, h, E.P.wood, 6, .035), x, g + h / 2, -y)); L.push({ o: [x + .05, g + h - .04, -y], u: [1, 0, .35], w, h: w * .62, c, k, a: .2 }); };
      for (let y = 16; y < R.L; y += 13) [-1, 1].forEach((s) => flag(R.cx(y) + s * (ROAD + .55), y, 1.6, .95, s < 0 ? [C.red] : [C.cream], 'tri'));
      R.O.forEach((q, i) => (q.k ? put('arfaj', q.x, q.y, -.06, q.y, q.r * 2.3) : put('rock' + i % 2, q.x, q.y, -.1, q.y, [q.r * 1.02, q.r * 1.15, q.r * 1.02])));
      for (let i = 0; i < 88; i++) { const s = i % 2 ? 1 : -1, y = rnd() * (R.L + 20), x = s * (7.4 + rnd() * rnd() * 20), k = rnd(); k < .6 ? put('arfaj', x, y, -.05, rnd() * 6, .9 + rnd() * .9) : k < .78 ? put('rock' + (i >> 1) % 2, x, y, -.15, rnd() * 6, .6 + rnd() * .9) : put('talh', x + s * 1.5, y, -.08, rnd() * 6, 1.15 + rnd() * .7); }
      for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, y = 6 + i * (R.L + 16) / 10 + rnd() * 6, x = s * (27 + rnd() * 9); put('dune', x, y, -1.2, s * (.5 + rnd() * .5) + (s > 0 ? 3.1 : 0), [1 + rnd() * .5, 1 + rnd() * .6, 1 + rnd() * .4]); }
      R.D.forEach((d) => { [[-1, d.y0 - 5, '#8FDC6A'], [1, d.top - 9.5, '#F0A33C']].forEach(([s, y, c]) => put('board', s * (W + 2.3), y, 0, 0, 1, { col: c })); [-1, 1].forEach((s) => flag(R.cx(d.top) + s * (ROAD + .7), d.top, 3.0, 1.5, [C.red, C.cream, C.red], 'cut')); });
      B.put('gate', R.cx(R.L), R.H(R.L), -R.L); const gx = R.cx(R.L), gy = R.H(R.L) + 4.3; [-1, 1].forEach((s) => L.push(...Sets.rope([gx + s * 3.4, gy, -R.L], [gx + s * 9.4, hy(gx + s * 9.4, R.L - 1) + .4, -R.L + 1], { n: 8, sag: .5, s: .62 })));
      put('bait', -6.4, R.L + 24, -.1, .25, 1.12); put('bait', 6.8, R.L + 27, -.1, -.3, .95); put('jalsa', .1, R.L + 23, .02, 0, 1.1); put('dallah', .1, R.L + 23, .05, .4, 1.15); [[-11, 14, .5], [9.5, 15, 2.7], [13, 21, 2.2], [-13, -40, .8], [13, -90, 2.4], [-14, -72, -.5]].forEach(([x, y, a]) => put('camel', x, R.L + y, -.05, a, 1.05)); [[-10, -7], [9, -8]].forEach(([x, y]) => put('bait', x, R.L + y, 0, x > 0 ? -.4 : .4, .8));
      B.done({ cell: 34 }); wind = Sets.cloth(K, S, L); bird = Sets.birds(K, S, [{ x: 0, y: 0, z: 0, r: 7, s: 1.1, v: .35 }, { x: 5, y: 1.6, z: -6, r: 5, s: .8, v: .42 }], { c: '#7A4B33', tip: '#3A2A20' }); // صقران يحومان
    },
    far() { [[-58, 2, 0, 1.25], [-31, -7, 1, 1.05], [-10, -16, 0, 1.2], [17, -10, 1, 1.35], [41, -3, 0, 1.15], [64, -8, 1, 1.3], [-84, -4, 1, 1.3], [90, 0, 0, 1.3]].forEach(([x, z, k, s], i) => B.put('jab' + k, x, -4, z, i * .9 - .4, [s * 1.5, s * 1.35, s])); const g = new T.Group(); S.scene.add(g); B.done({ to: g, shadow: false, mat: Sets.far(K, B.Q, { tint: '#FFF1E2', ink: '#8C5F58' }) }); return g; },
    // الوانيت: الجسم في نداء واحد، وكل كفر وحده ليدور
    car(col) { const g = new T.Group(); g.add(B.mesh('ute', { col })); g.wh = [[-1, -1.45], [1, -1.45], [-1, 1.35], [1, 1.35]].map(([x, z]) => { const p = new T.Group(), s = new T.Group(); s.add(B.mesh('whl', { shadow: false })); p.add(s); p.spin = s; p.position.set(x * 1.0, .52, z); g.add(p); return p; }); return g; },
    piece(kind, i) { const g = new T.Group(), m = B.mesh(kind === 1 ? 'zol' : 'kart', kind === 1 ? { col: [C.red, E.P.teal, '#8E2C25'][i % 3] } : {}); if (kind !== 1) m.position.y = -.25; g.add(m); return g; },
    goat() { const g = new T.Group(), m = B.mesh('goat'); m.scale.setScalar(.82); g.add(m); return g; },
    // الراكب يميل مع اللفة ويمسك نفسه، فوق حركته المعتادة
    ride(g, s, dr, air) { const p = g.parts; if (K.still) return; const k = Math.max(-.3, Math.min(.3, -s.u * .05)); p.up.rotation.z += (g.rotation.y > 1.5 ? -k : k) * (dr ? .7 : 1.15); if (!dr && !air) { p.al.rotation.x -= .7; p.ar.rotation.x -= .7; } },
    tick(t, f) { wind && wind.tick(t); if (bird) { bird.mesh.position.set(-7, f.z + 12, -f.y - 26); bird.tick(t); } }
  };
  return X;
};
