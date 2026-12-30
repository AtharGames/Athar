/* =========================================================
   خبصة | مشهد «سائق الرافعة»: ميناء بحاويات مضلّعة وسفينة وسنبوك ورافعة جسرية، من kits/lift.py
   Sets.lift(K, S, E, ZQ حافة الرصيف) → null إن لم تصل القطع. المواقف والكراتين في أماكنها من اللعبة
   ========================================================= */
Sets.lift = (K, S, E, ZQ) => {
  'use strict';
  const B = Sets.bag(K, S, 'lift'); if (!B) return null;
  const { T, C } = K, add = (x) => { S.scene.add(x); return x; }, BOX = ['#D4583F', '#3E8FC4', '#E0A93A', '#4C9C86', '#9470BE', '#E77F45'], r = Core.rng('portSet'); let bi = 0, bird = null, smoke = null, st = 0, ship = null;
  const box = (x, y, z, ry = 0, s = 1, c) => B.put('box', x, y, z, ry, s, { col: c || BOX[bi++ % 6] });
  return {
    B, box: (x, y, z, ry) => box(x, y, z, ry), cone: (x, z) => B.put('cone', x, 0, z, 0, 1.08), drum: (c, x, z) => B.put('drum', x, 0, z, r() * 6, 1, { col: c }),
    // ساحة الحاويات على الجانبين للشاشة العريضة، ومرابط الرصيف وإطاراته
    yard(HZ) {
      for (let i = -4; i <= 4; i++) B.put('bol', i * 2.6 + .4, 0, ZQ + .75, i, 1.05); B.done();
      const soft = BOX.map((c) => '#' + new T.Color(c).lerp(new T.Color('#C3CACC'), .34).getHexString());
      [-1, 1].forEach((s) => { [[13.6, 0], [18.4, 1.4], [24.4, .4]].forEach(([x, k]) => { for (let z = ZQ + 4.6 + k; z < HZ + 7; z += 3.6) { const q = r(); if (q < .3) continue; if (q < .42) { B.put('drum', s * x, 0, z, 0, 1, { col: soft[bi++ % 6] }); B.put('drum', s * x + .9, 0, z + .4, 1, 1, { col: soft[bi++ % 6] }); continue; } for (let y = 0; y < (q > .84 && x > 15 ? 2 : 1); y++) box(s * x + (r() - .5) * .3, y * 1.41, z, Math.PI / 2 * s, 1, soft[bi++ % 6]); } }); B.done(); }); // كل جانب وحده: الجوال لا يرسمه
    },
    sea() {
      const g = new T.Group(), cs = [[-1.75, 0], [.62, 1], [2.95, 2]]; B.put('ship', 0, -1.25, 0); cs.forEach(([x, i]) => { const n = i === 1 ? 3 : 2; for (let y = 0; y < n; y++) [-.62, .62].forEach((z) => box(x, 1.12 + y * 1.2, z, 0, [.68, .84, .84])); }); B.done({ to: g }); add(g); g.position.set(-3.4, 0, ZQ - 2.5); ship = g;
      const sam = add(B.mesh('sambuk')); sam.scale.setScalar(1.15); B.put('buoy', 4.5, -.75, ZQ - 6.4, 0, .9); B.done(); [[-15, -12], [13.5, -9], [24, -5]].forEach(([x, z]) => B.put('buoy', x, -.75, ZQ + z, 0, 1)); B.put('ship', 24, -1.4, ZQ - 17, Math.PI + .1, 1.15); B.put('sambuk', -21, -.95, ZQ - 13, .5, 1.1); [[21, 0], [24.4, 1], [27.6, 2]].forEach(([x, k]) => [0, 1].forEach((y) => box(x, 1.35 + y * 1.4, ZQ - 17, .1, [.84, 1, 1.5], BOX[(k + y * 2) % 6]))); B.done({ shadow: false });
      bird = Sets.birds(K, S, [{ x: 0, y: 6, z: ZQ - 2, r: 7, s: .85, v: .5 }, { x: 4, y: 7.2, z: ZQ - 4, r: 6, s: .75, v: .42 }, { x: -8, y: 5.6, z: ZQ - 5, r: 5, s: .8, v: .46 }], { tip: '#6E7480' }); smoke = Sets.puffs(K, S, 8, { c: '#EEF1F2' }); return { ship: g, sam };
    },
    crane() { const g = add(B.mesh('crane')); g.position.set(6.6, 0, ZQ + 1.0); g.scale.set(1, .94, 1); const h = new T.Group(); h.add(B.mesh('hook', { shadow: false })); const c = B.mesh('box', { col: '#3E8FC4' }); c.scale.set(.66, .86, .86); c.position.y = .18; h.add(c); add(h); return h; },
    crates(N) { const m = new T.InstancedMesh(B.geo('crate'), B.Q.mat, N); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; return [add(m)]; },
    truck(c) { const fork = new T.Group(); fork.add(B.mesh('fork1')); return { body: B.mesh('fork0', { col: c }), fork }; },
    // السائق يميل مع اللفة ويتأخر قليلًا عن الرافعة
    ride(h, a) { if (K.still) return; const p = h.h.parts; p.up.rotation.z -= h.tilt * .9; if (!a.stun && !a.win) { p.al.rotation.x -= .8; p.ar.rotation.x -= .8; } },
    tick(t, dt) { bird.tick(t); smoke.tick(dt); if (!K.still && (st += dt) > .42) { st = 0; smoke.add(ship.position.x - 5.0, 5.4, ship.position.z - .4, { vy: 1.1, vx: -.7, s: .95, life: 1.9 }); } }
  };
};
