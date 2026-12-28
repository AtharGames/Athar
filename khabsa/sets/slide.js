/* =========================================================
   خبصة | مشهد «زحلقة الثلج»: بحيرة جليد عند جبل اللوز بمخيم وعرعر مثلج، من kits/slide.py
   Sets.slide(K, S, { BASE نصف قطر سفح الجليد }) → null إن لم تصل القطع. قطع الجليد وتكسّرها من اللعبة كما هي
   ========================================================= */
Sets.slide = (K, S, o) => {
  'use strict';
  const B = Sets.bag(K, S, 'slide'); if (!B) return null;
  const { T, C } = K, r = Core.rng('lawz'), add = (x) => { S.scene.add(x); return x; }, TAU = Math.PI * 2; let wind = null, smoke = null, st = 0; const lit = [];
  return {
    land(FX, FZ) {
      // المخيم: بيت شعر عليه ثلج، وجلسة حول النار، ووانيت وحطب وزلّاجة
      B.put('tent', -5.0, .05, -15.6, .18, .92); B.put('jalsa', .7, .06, -15.7, 0, .86); B.put('dallah', 2.6, .06, FZ + .2, -.5, .85); B.put('logs', -1.6, .05, -13.4, .5, 1); B.put('sled', 4.9, .02, -13.0, -.9, .95); B.put('ute', 9.4, .05, -12.6, .9, .95, { col: '#3E8FC4' }); [[-1, -1.45], [1, -1.45], [-1, 1.35], [1, 1.35]].forEach(([u, v]) => { const a = .9, s = .95; B.put('whl', 9.4 + (u * Math.cos(a) + v * Math.sin(a)) * s, .54, -12.6 + (-u * Math.sin(a) + v * Math.cos(a)) * s, a, s); }); B.put('drift1', 9.8, .1, -14.6, .3, [.9, .5, .8]); B.put('drift0', 9.5, 1.32, -13.6, .9, [.42, .16, .55]);
      [[-8.6, -13.2, 1.05], [-10.9, -16.8, 1.35], [6.4, -17, 1.25], [12.4, -16.2, 1.4], [-10.2, -8.4, .95], [11.2, -7.6, 1], [-1.6, -18.6, 1.2], [2.8, -19, 1.3]].forEach(([x, z, s], i) => B.put('arar', x, 0, z, i, s)); [[-8, 9.4, .3, 1.05], [8, 9.1, -.35, 1.1]].forEach(([x, z, a, s]) => B.put('crate', x, 0, z, a, s)); B.put('fanus', -2.7, 0, -12.6, .4, 1.1); B.put('fanus', 4.0, 0, -14.6, 2.6, 1.1);
      // ثلج مكوّم حول البحيرة وكتل جليد
      for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + r() * .15, q = o.BASE - .9 + r() * .7; B.put('drift' + i % 2, Math.cos(a) * q, -.1, Math.sin(a) * q, -a + Math.PI / 2, [.95 + r() * .3, .95 + r() * .45, 1 + r() * .2]); } for (let i = 0; i < 9; i++) { const a = .35 + i / 9 * TAU + r() * .3, q = o.BASE + 1.5 + r() * .5; if (Math.sin(a) > .75 || Math.sin(a) < -.8) continue; B.put('berg', Math.cos(a) * q, -.05, Math.sin(a) * q, r() * 6, .75 + r() * .4); } B.done();
      // سهل الثلج للشاشة العريضة، والجبال
      [-1, 1].forEach((s) => { for (let i = 0; i < 17; i++) { const x = s * (13.5 + r() * 20), z = -18 + r() * 30, k = r(); k < .5 ? B.put('arar', x, 0, z, r() * 6, .95 + r() * .6) : k < .82 ? B.put('drift' + i % 2, x, -.15, z, r() * 6, [1.2 + r() * 1.2, .8 + r() * .6, 1.2 + r()]) : B.put('berg', x, -.1, z, r() * 6, 1 + r() * .6); } B.done(); });
      for (let i = 0; i < 9; i++) B.put('drift' + i % 2, -18 + i * 4.6, -.5, -21.5 - r() * 2, r() * 3, [2.4, 2 + r(), 2]); B.done({ shadow: false });
      [[-15, -31, 0, .95], [-1.5, -35, 1, 1.0], [13, -32, 0, .95], [28, -35, 1, 1.05], [-30, -34, 1, 1.0], [44, -36, 0, 1.1], [-46, -36, 0, 1.1]].forEach(([x, z, k, s], i) => B.put('jab' + k, x, -2.2, z, i * 1.3, s)); B.done({ shadow: false, mat: Sets.far(K, B.Q, { fog: 1, tint: '#F4F8FF', ink: '#5B6072' }) });
      const L = [...Sets.rope([-2.7, 2.7, -12.6], [4.0, 2.7, -14.6], { n: 9, sag: .55, s: .42 }), ...Sets.rope([-8.6, 3.0, -13.2], [-2.7, 2.7, -12.6], { n: 8, sag: .5, s: .42 }), ...Sets.rope([4.0, 2.7, -14.6], [11.4, 3.2, -15.8], { n: 9, sag: .6, s: .42 })]; wind = Sets.cloth(K, S, L, { shadow: false });
      [[-5, 1.1, -15.2, 5], [FX, .8, FZ, 4.6]].forEach(([x, y, z, d]) => { const g = K.glow(d, '#FFB860', .42); g.position.set(x, y, z); add(g); lit.push(g); }); smoke = Sets.puffs(K, S, 7, { c: '#EEF3F8', ink: 0 });
    },
    // ترنّح على الجليد: يميل مع سرعته ويتأرجح كل ما زادت، ويداه تبحثان عن التوازن
    slip(g, a, t, sp) { if (K.still) return; const p = g.parts, k = Math.min(1, sp / 6), s = g.rotation.y, f = ((a.vx || 0) * Math.sin(s) + (a.vz || 0) * Math.cos(s)) * .02, l = ((a.vx || 0) * Math.cos(s) - (a.vz || 0) * Math.sin(s)) * .035, w = Math.sin(t * 7.5 + (a.x || 0)) * .11 * k; p.up.rotation.z += Math.max(-.32, Math.min(.32, -l + w)); p.up.rotation.x += Math.max(-.2, Math.min(.25, -f)); p.al.rotation.z -= k * (.5 + Math.sin(t * 9) * .4); p.ar.rotation.z += k * (.5 + Math.cos(t * 9) * .4); },
    tick(t, dt, FX, FZ) { wind.tick(t); smoke.tick(dt); if (K.still) return; const q = Math.floor(t * 12) / 12; lit.forEach((g, i) => { g.material.opacity = .4 + .06 * Math.sin(q * 6 + i * 2); }); if ((st += dt) > .5) { st = 0; smoke.add(FX, 1.5, FZ, { vy: 1.3, vx: .35, s: .55, life: 2 }); } }
  };
};
