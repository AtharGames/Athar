/* =========================================================
   خبصة | مشهد «الكرات المرتدة»: شاطئ على البحر الأحمر بمظلات وقلعة رمل ومرجان وسنبوك، من kits/lift.py
   Sets.bounce(K, S, E, { HX, HZ, CH }) → null إن لم تصل القطع. الملعب وحوافه في أماكنها من اللعبة
   ========================================================= */
Sets.bounce = (K, S, E, o) => {
  'use strict';
  const B = Sets.bag(K, S, 'lift'); if (!B) return null;
  const { T, C } = K, add = (x) => { S.scene.add(x); return x; }; let bird = null, wind = null;
  return {
    // حافة منفوخة: الطويلة على الجانبين والقصيرة قدّام ووراء
    rail(long) { const g = new T.Group(), m = B.mesh(long ? 'tub1' : 'tub0', { col: C.red }); if (long) m.rotation.y = Math.PI / 2; g.add(m); return g; },
    beach() {
      const { HX, HZ, CH } = o, k = CH / 2 - .55; [[1, 1, C.red], [-1, 1, C.yel], [1, -1, C.yel], [-1, -1, C.red]].forEach(([a, b, c]) => B.put('corner', a * (HX - k), 0, b * (HZ - k), a * b * Math.PI / 4, 1, { col: c }));
      B.put('palm', -8.1, -.1, -8.3, .4, .84); B.put('palm', 8.3, -.1, -8.4, 1, .74); B.put('palm', -10.9, -.1, 9.4, 1.7, .8); B.put('palm', 11.4, -.1, 9.8, .6, .9); B.put('palm', -13.6, -.1, 11.2, 2.6, 1); B.put('palm', 15.4, -.1, 11.6, 3, .95);
      B.put('parasol', -6.2, 0, -8.8, .2, .94, { col: C.red }); B.put('lounger', -4.1, .02, -8.75, -.5, .92); B.put('castle', .6, .02, -9.0, .15, .8); B.put('parasol', 6.3, 0, -8.8, .5, .9, { col: '#F2B632' }); B.put('cooler', 4.2, .02, -8.9, -.3, .85); B.put('drum', 3.0, .02, -9.1, 0, .6, { col: '#3E9C93' });
      B.put('parasol', 12.2, 0, 8.4, .3, 1, { col: '#3E9C93' }); B.put('lounger', 13.9, .02, 9.6, .5, 1); B.put('parasol', -15.2, 0, 8.9, .3, 1, { col: '#4DB2E3' }); B.put('lounger', -17, .02, 10.2, -.4, 1); B.put('lounger', -3.2, .02, 9.55, 1.65, .8); B.put('cooler', 18, .02, 10.4, .4, 1);
      [['#F2788C', -7.9, -11.6, 1.2], ['#F28A3C', -8.9, -12.7, 1], ['#B07BE0', 8, -11.7, 1.15], ['#F2788C', 9.4, -13, 1.4], ['#F7C94B', -6.6, -14.6, .95], ['#F28A3C', 13.5, -9, 1.2], ['#B07BE0', -13.6, -8.6, 1.3], ['#F2788C', 17, -4, 1.1], ['#F7C94B', -17.6, -3, 1.2]].forEach(([c, x, z, s], i) => B.put('coral', x, -.35, z, i * 1.3, s, { col: c })); [[10.6, -10.9, .8], [-11.4, -10.4, .7], [15.6, -7.4, .9], [-15.4, -6.4, 1]].forEach(([x, z, s], i) => B.put('rock0', x, -.35, z, i, s));
      [['#F28A3C', -7.6, 4.4, .3], ['#E86FA0', 7.7, -4.6, 1], ['#F7C94B', 7.5, 5.6, .7], ['#E86FA0', 2.4, 9.1, .4], ['#F28A3C', 10.6, 7.2, 2], ['#4DB2E3', -8.8, 7.6, 1.2]].forEach(([c, x, z, a]) => B.put('star', x, .02, z, a, 1.05, { col: c })); B.done();
      [[-12, -21, .2], [15, -23, 3.4]].forEach(([x, z, a]) => B.put('sambuk', x, -.3, z, a, 1.15)); B.done();
      wind = Sets.cloth(K, S, [...Sets.rope([-8.0, 3.4, -8.3], [-6.2, 3.0, -8.8], { n: 4, sag: .25, s: .36 }), ...Sets.rope([-6.2, 3.0, -8.8], [6.3, 2.9, -8.8], { n: 15, sag: 1.0, s: .4 }), ...Sets.rope([6.3, 2.9, -8.8], [8.2, 3.0, -8.4], { n: 4, sag: .25, s: .36 })]);
      bird = Sets.birds(K, S, [{ x: 0, y: 5.4, z: -13, r: 9, s: .85, v: .5 }, { x: 3, y: 6.6, z: -15, r: 7, s: .75, v: .42 }, { x: -6, y: 5, z: -14, r: 5, s: .7, v: .46 }], { tip: '#6E7480' });
    },
    boat() { const g = add(B.mesh('sambuk')); g.scale.setScalar(1.1); return g; },
    buoys() { return [[-5.6, -13.4], [2.2, -14.6], [10.8, -15.6]].map(([x, z], i) => { const g = add(B.mesh('buoy', { shadow: false })); g.scale.setScalar(.6); g.position.set(x, 0, z); g.userData.p = i * 1.7; return g; }); },
    tick(t, buoys) { bird.tick(t); wind.tick(t); if (!K.still) buoys.forEach((b) => { b.rotation.z = Math.sin(t * 1.4 + b.userData.p) * .14; b.position.y = -.12 + Math.sin(t * 1.8 + b.userData.p) * .07; }); }
  };
};
