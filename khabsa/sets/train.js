/* =========================================================
   خبصة | مشهد «القطار جاي»: وادٍ في العلا بطبقات صخر، وجبل الفيل، ومحطة حجر، وقاطرة كرتونية، من kits/train.py
   Sets.train(K, S, E) → null إن لم تصل القطع. التجاويف والسكة في أماكنها من اللعبة
   ========================================================= */
Sets.train = (K, S, E) => {
  'use strict';
  const B = Sets.bag(K, S, 'train'); if (!B) return null;
  const { T, C } = K, add = (x) => { S.scene.add(x); return x; }; let wind = null, bird = null, smoke = null, vapour = 0;
  return {
    land(WH) {
      B.put('wadi0'); B.put('wadi1'); B.put('feel', 1.5, 0, -13.2); B.put('station', -4.4, WH + .02, -9.05, .12, .92);
      [[7.9, 1.6, -9.4, 1], [-9.2, 3, -6.8, .9], [10.6, 3.4, -3.4, 1.05], [-12.6, 3.6, 2, 1.1], [12.4, 3.4, 5.4, .95]].forEach(([x, y, z, s], i) => B.put('palm', x, y, z, i * 1.7, s));
      [[-2.1, 0, -9], [2.05, 0, -8.5], [-2.1, 0, 3.1], [2.1, 0, -2.6], [-7.6, 2, -3], [8, 2, 2.4], [7.4, 2, 7], [-8.4, 2, 6.4]].forEach(([x, y, z], i) => B.put('arfaj', x, y, z, i * 2, y ? .9 : .72)); [[-8.8, -14.4, 1.7], [11, -15, 1.5]].forEach(([x, z, s], i) => B.put('rock0', x, 0, z, i * 2 + 1, s)); B.done();
      // سهل الوادي على الجانبين وجبال بعيدة وراء الفيل
      const r = Core.rng('ulaSet'); for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = s * (18 + r() * 16), z = -16 + r() * 28, k = r(); k < .45 ? B.put('rock0', x, -.1, z, r() * 6, [.8 + r() * 1.6, .8 + r() * 1.5, .8 + r() * 1.6]) : k < .85 ? B.put('arfaj', x, 0, z, r() * 6, .9 + r() * .8) : B.put('palm', x, 0, z, r() * 6, .9 + r() * .3); } B.done();
      [[-20, -40, 1.2, .4, .8], [19, -42, 1.3, 2.5, .9], [-2, -52, 1.3, 1.2, .8], [40, -46, 1.5, .2, .9], [-42, -44, 1.5, 3, .8], [62, -40, 1.4, 1, .7], [-64, -40, 1.4, 2, .8]].forEach(([x, z, s, a, h]) => B.put('rock0', x, -2, z, a, [s * 7, h * 9, s * 6])); B.done({ shadow: false, mat: Sets.far(K, B.Q, { fog: 1, tint: '#FFE9CC', ink: '#C98A58' }) });
      const L = []; [[-1, -7.5], [1, -7.5]].forEach(([s, z]) => L.push(...Sets.rope([s * 2.75, WH + 2.6, z], [s * 7.6, 5.2, -9.4], { n: 7, sag: .45, s: .44 }))); wind = Sets.cloth(K, S, L);
      bird = Sets.birds(K, S, [{ x: 4, y: 12.5, z: -14, r: 5, s: .75, v: .5 }, { x: -3, y: 11.6, z: -17, r: 7, s: .65, v: .42 }, { x: 0, y: 13, z: -20, r: 8, s: .7, v: .36 }], { c: '#FFFFFF', tip: '#8C8F98' });
    },
    loco() { const g = new T.Group(), a = B.mesh('loco'), b = B.mesh('wagon'); b.position.z = -5.4; g.add(a, b); const fc = new T.Mesh(new T.PlaneGeometry(2.3, 1.72), new T.MeshBasicMaterial({ map: K.faceTex('happy'), transparent: true, depthWrite: false })); fc.position.set(0, 2.1, -.06); g.add(fc); g.face = fc; g.cars = [a, b]; return g; },
    lid(tex) { const g = B.mesh('lid'), m = new T.Mesh(new T.PlaneGeometry(2.9, 3.0), new T.MeshBasicMaterial({ map: tex })); m.rotation.x = -Math.PI / 2; m.position.y = .665; const q = new T.Group(); q.add(g, m); return q; },
    lamp: () => B.mesh('signal'), gate: () => B.mesh('gate'),
    // دخان القاطرة وغبار الوادي في نداءين بدل كرات منفصلة
    smoke(n) { smoke = Sets.puffs(K, S, n); return (x, y, z, v = 0) => { vapour++; smoke.add(x, y, z, { vy: v * 1.55, vx: (vapour % 3 - 1) * .8, s: 1.05 }); }; },
    tick(t, dt, train) { wind && wind.tick(t); bird && bird.tick(t); smoke && smoke.tick(dt); if (train && train.visible && !K.still) { train.cars[0].rotation.x = Math.sin(t * 17) * .012; train.cars[1].rotation.z = Math.sin(t * 19 + 1) * .02; train.face.scale.y = 1 + Math.sin(t * 15) * .03; } }
  };
};
