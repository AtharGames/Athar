/* =========================================================
   خبصة | مشهد «سباق العقبات»: ممشى خشب فوق نهر الحديقة في الرياض وقت الغروب، من kits/race.py
   Sets.race(K, S, E, o) → null إن لم تصل القطع. o = { HW, S0, SL, L, DX }. العقبات في أماكنها ومقاساتها من اللعبة
   ========================================================= */
Sets.race = (K, S, E, o) => {
  'use strict';
  const B = Sets.bag(K, S, 'race'); if (!B) return null;
  const { T, C } = K, { HW, S0, SL, L, DX } = o, add = (x) => { S.scene.add(x); return x; }, r = Core.rng('riyadhSet'), Z = (y) => -y, g0 = (...m) => { const g = new T.Group(); m.forEach((x) => g.add(x)); return g; };
  const D = Sets.bag(K, S, 'race'); // العقبات الواقفة تُدمج وحدها
  let wind = null, bird = null; const air = [], boats = [];
  const X = {
    lawn: () => K.groundM({ ground: '#8DBB62', b: '#A3CB72', kind: 'grass' }),
    // الممشى: قطع خشب تُمد لتملأ ما بين الحفر، وحافتها بلون المرحلة
    deck(u, v, c) { const w = v - u, n = Math.max(1, Math.round(w / 2.5)); for (let i = 0; i < n; i++) B.put('deck', 0, 0, Z(u + (i + .5) * w / n), 0, [1, 1, w / n / 2.5], { col: c }); },
    // جانبا المقطع: إنارة وضفتان ونخل وأبراج
    side(a, b) {
      [-1, 1].forEach((s) => { for (let y = a + 3; y < b - 1; y += 9) B.put('lamp', s * (HW + .78), 0, Z(y));
        for (let y = a; y < b - 1; y += 10) B.put('bank', s * 11.9, -1.15, Z(y + 5), s > 0 ? 0 : Math.PI, [1, 1, Math.min(10, b - y) / 10]);
        for (let y = a + 2 + r() * 3; y < b; y += 5 + r() * 3.4) { const k = r(), x = s * (16 + r() * 3); if (k < .5) B.put('palm', x, -1.25, Z(y), r() * 6, 1.05 + r() * .4); else if (k < .74) B.put('tree', x + s, -1.25, Z(y), r() * 6, 1.4 + r() * .5); else if (k < .88) B.put('bush', x - s * .6, -1.25, Z(y), r() * 6, 1.2 + r() * .4); else { B.put('bench', s * 14.2, -1.12, Z(y), s > 0 ? -Math.PI / 2 : Math.PI / 2, 1.15); B.put('bush', s * 16, -1.25, Z(y + 1.6), 1, 1.1); } }
        const q = r() * 3 | 0, y = a + 9; B.put('tw' + q, s * (25 + r() * 4), -1.3, Z(y), r() * .5 - .25, [1, .75 + r() * .5, 1]); if (r() < .7) B.put('tw' + ((q + 1) % 3), s * (35 + r() * 5), -1.3, Z(y + 4), r(), [1.1, 1 + r() * .5, 1.1]); });
    },
    done() { return B.done(); },
    // العقبات الواقفة: كل واحدة في مجموعتها حتى تنطوي بعد عبورها
    tall(d, pg) { if (d.k === 'ham') D.put('hgate'); if (d.k === 'brl') D.put('bgate'); if (d.k === 'wall') { DX.forEach((x, i) => { if (i !== d.d) { D.put('crw', x, 0, 0, 0, 1); D.put('crw', x, 1.24, 0, 0, [1, 1.03, 1]); } }); D.put('lin', 0, 2.55, 0); } D.done({ to: pg }); return pg; },
    low(d) { const y = d.y; if (d.k === 'bar') B.put('base', 0, 0, Z(y)); if (d.k === 'crt') B.put('crt', d.x, 0, Z(y), 0, [d.w * 2, 1.15, d.d * 2]); },
    finish() { B.put('fin', 0, 0, Z(L)); [[-3, 2.4, 0], [3, 2.4, 0], [-1.6, 1.3, 1], [1.6, 1.3, 1]].forEach(([x, h, k]) => B.put('crt', x, 0, Z(L + 13), 0, [1.6, h, 1.6])); },
    ham() { const g = g0(B.mesh('ham')); return g; }, bar: () => g0(B.mesh('bar')), raft(w, n) { const m = B.mesh('raft'); m.scale.set(w, 1, n); return g0(m); }, barrel: () => B.mesh('brl'),
    // أعلام العودة وحبال الرايات، ومناطيد وقوارب ونوارس
    life(flags, fix) {
      const F = []; flags.forEach((c) => [-1, 1].forEach((s) => { const x = s * (HW + .1), z = Z(S0 + c * SL); fix.add(K.at(K.cyl(.05, .06, 2.2, C.cream, 7, .04), x, 1.3, z)); F.push({ k: 'cut', o: [x + s * .06, 2.36, z], u: [s, 0, 0], w: 1.15, h: .72, c: [o.band[c % 8]], a: .22 }); }));
      [-1, 1].forEach((s) => F.push(...Sets.rope([s * 4.7, 6.9, Z(L)], [s * 11.9, 1.2, Z(L - 5)], { n: 9, sag: .7, s: .6 }))); F.push(...Sets.rope([-3.9, 2.5, Z(-6)], [3.9, 2.5, Z(-6)], { n: 9, sag: .3, s: .5 })); wind = Sets.cloth(K, S, F);
      [['#E8593F', -21, 14, 62, 1.25], ['#4DB2E3', 24, 17, 78, 1.35], ['#57B8A8', 9, 20, 104, 1.4], ['#B07BE0', -9, 17, 92, 1.1]].forEach(([c, x, y, z, s], i) => { const m = add(B.mesh('mintad', { col: c, shadow: false })); m.scale.setScalar(s); m.material = Sets.far(K, B.Q, { ink: '#7A5A4C' }); air.push({ m, x, y, z, p: i * 1.9 }); });
      [['#E8593F', 8.2, 14], ['#3E9C93', -8.4, 27], ['#F2B632', 8.6, 46], ['#4DB2E3', -8.2, 63], ['#E77F45', 8.3, 88], ['#E8593F', -8.5, 109], ['#3E9C93', 8.4, 132], ['#F2B632', -8.4, 152]].forEach(([c, x, y], i) => { const m = add(B.mesh('qarib', { col: c, shadow: false })); m.position.set(x, -2.02, Z(y)); m.rotation.y = (i % 2 ? 1 : -1) * 1.45; boats.push({ m, x, y, p: i * 1.3 }); });
      bird = Sets.birds(K, S, [{ x: 0, y: 0, z: 0, r: 7, s: .8, v: .45 }, { x: 5, y: 1.4, z: -7, r: 9, s: .7, v: .38 }, { x: -6, y: .6, z: -4, r: 6, s: .75, v: .42 }], { tip: '#6E7480' });
    },
    sky() { B.put('ufuq', 0, 0, 0, 0, 1.35); const g = new T.Group(); B.done({ to: g, shadow: false, mat: Sets.far(K, B.Q, { fog: 1, ink: '#8C7A86' }) }); return add(g); },
    tick(t, cy) { wind.tick(t); bird.tick(t); bird.mesh.position.set(0, 8.5, Z(cy) - 24); const k = K.still ? 0 : t; air.forEach((a) => { a.m.position.set(a.x + Math.sin(k * .12 + a.p) * 3, a.y + Math.sin(k * .5 + a.p) * .5, Z(cy) - a.z); }); boats.forEach((b) => { b.m.visible = Math.abs(b.y - cy - 20) < 45; b.m.position.y = -2.02 + Math.sin(k * 1.5 + b.p) * .06; b.m.rotation.z = Math.sin(k * 1.2 + b.p) * .05; }); }
  };
  return X;
};
