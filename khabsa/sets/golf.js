/* =========================================================
   خبصة | مشهد القولف: سياج خشب وصخر وشجر ونخل وكراتين وبيوت، من kits/golf.py
   Sets.golf(K, S, E, L, { U, X, Z, BASE, hue }) → null إن لم تصل القطع. كل قطعة في مكان عقبتها ومقاسها من golf-sim.js
   ========================================================= */
Sets.golf = (K, S, E, L, o) => {
  'use strict';
  const B = Sets.bag(K, S, 'golf'); if (!B) return null;
  const { T, C } = K, { U, X, Z, BASE, hue } = o, r = Core.rng(L.n + 'set'), sand = L.th && L.th !== 'ahsa' && L.th !== 'asir'; let wind = null, bird = null;
  const wrap = (m) => { const g = new T.Group(); g.add(m); return g; }, box = (id, w, h, d, q) => { const m = B.mesh(id, q); m.scale.set(w, h, d); return wrap(m); };
  return {
    B,
    // سياج الملعب: قطع متلاصقة وأعمدة في الأركان
    rim() { for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 3.15; B.put('rim', x, 0, 12.1, 0, [3.15 / 3.1, 1, 1]); B.put('rim', x, 0, -12.1, Math.PI, [3.15 / 3.1, 1, 1]); } for (let i = 0; i < 8; i++) [-1, 1].forEach((s) => B.put('rim', s * 9.2, 0, (i - 3.5) * 3.03, s * Math.PI / 2, [3.03 / 3.1, 1, 1])); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => B.put('post', a * 9.2, 0, b * 12.1, 0, .92)); },
    box: (b) => B.put('crate', X(b.x), 0, Z(b.y), 0, [b.w * U, 1.25, b.h * U]), stone: (x, y, q) => B.put(sand ? 'rock2' : 'rock', X(x), -.04, Z(y), x, q * 1.06), tree: (x, y, q) => B.put('tree', X(x), -.05, Z(y), x * .1, q * .86),
    // جدران وبيوت وأبراج: ترجع false إن لم تكن لها قطعة، فتبني اللعبة شكلها
    rect(b, w, d) { const x = X(b.x), z = Z(b.y); if (b.kind === 'wall') { const h = w > d ? (b.y > 200 ? .95 : 1.5) : 1.25; w > d ? B.put('mud', x, 0, z, 0, [w / 6.1, h / 1.55, d / .66]) : B.put('mud', x, 0, z, Math.PI / 2, [d / 6.1, h / 1.55, w / .66]); return true; } if (b.kind === 'keep') { B.put('hut', x, 0, z, 0, [w / 3.2, 2.9 / 2.5, d / 2.6]); return true; } if (b.kind === 'house') { B.put('jed', x, 0, z, 0, [w / 2.6, 1, d / 2.2], { col: hue[b.c] }); return true; } return false; },
    round(x, y, q, k, i) { if (k === 'tower') B.put('burj', X(x), 0, Z(y), i, [q * 1.03, y > 200 ? .77 : 1, q * 1.03]); else if (k === 'palm') B.put('palm', X(x), -.05, Z(y), i, .6 + (i % 3) * .06); else if (k) return false; else B.put(sand ? 'rock2' : 'rock', X(x), -.04, Z(y), i, q * 1.05); return true; },
    board: (b) => B.put('bump', X(b.x), 0, Z(b.y), -b.a, [b.w * U, 1, b.h * U], { col: C.red }),
    bridge(b, w, d) { const x = X(b.x), z = Z(b.y); B.put('bridge', x, -.004, z, 0, [w + .3, 1, d], b.roof ? { wash: '#C9A27C' } : {}); [-1, 1].forEach((s) => { const u = X(b.x + s * (b.w / 2 + 3)); b.roof ? B.put('kwall', u, -.08, z, 0, [.24, 1.35, d]) : B.put('brail', u, 0, z, 0, [1.1, 1, d]); }); },
    roof: (w, d) => box('lid', w + .66, 1.1, d), tun: (col) => wrap(B.mesh('tun', { col })), crate: (w, h, d) => box('crate', w, h, d),
    plant(i, x, y) { if (sand) return false; if (i % 3) return false; B.put(i % 2 ? 'flo' : 'flo2', X(x), 0, Z(y), i, 1.1); return true; },
    // حول الملعب: مدرّج الجمهور ورايات، وشجر ونخل يمتد للشاشة العريضة
    around(fixed) {
      if (!L.th) for (let i = 0; i < 5; i++) B.put('stand', -7.6 + i * 3.8, BASE, -14);
      if (!L.back) { [[-12.5, -9, 1.5], [12.8, -4, 1.7], [-13, 3, 1.3], [12.4, 8, 1.4], [-9, -18.5, 1.9], [2, -19.5, 1.6], [10, -18, 2]].forEach(([x, z, q], i) => B.put('tree', x, BASE, z, i, q * .84)); [[-11.6, -3, 1], [11.8, 2, 1.1], [-11.4, 9, 1], [11.6, 12, 1], [-5, -17, 1.1], [6, -17.4, 1.1]].forEach(([x, z, q], i) => B.put('bush', x, BASE, z, i * 2, q)); }
      const far = sand ? ['palm', 'rock2', 'palm'] : L.back === 'ahsa' ? ['palm', 'palm', 'bush'] : ['tree', 'tree', 'bush', 'rock', 'tree'], campus = ['flats', 'villas', 'oldflats'].includes(L.back);
      for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1, x = s * (campus ? 21 + r() * 14 : 15.5 + r() * 18), z = -24 + r() * 40, k = far[r() * far.length | 0]; if (L.back === 'jeddah' && x < 0) continue; B.put(k, x, BASE, z, r() * 6, k === 'tree' ? 1.1 + r() * .7 : k === 'palm' ? .75 + r() * .35 : .8 + r() * .7); } if (!L.back) for (let i = 0; i < 9; i++) B.put('tree', -16 + i * 4 + r() * 2, BASE, -23 - r() * 4, r() * 6, 1.4 + r() * .5);
      B.done(); const y = BASE + 3.3, F = []; if (!L.back) { [-9.7, 9.7].forEach((x) => fixed.add(K.at(K.cyl(.09, .11, 3.4, E.P.wood2, 8, .05), x, BASE + 1.7, -14.4))); F.push(...Sets.rope([-9.7, y, -14.4], [9.7, y, -14.4], { n: 17, sag: .9, s: .62 })); } if (F.length) wind = Sets.cloth(K, S, F, { shadow: false });
      bird = Sets.birds(K, S, [{ x: -4, y: 6.4, z: -13, r: 8, s: .7, v: .42 }, { x: 5, y: 7.2, z: -15, r: 7, s: .6, v: .5 }], { tip: '#8C8F98' });
    },
    palm: (x, z, h) => B.put('palm', x, BASE, z, x, h / 4.2), back: (id, x, z, s, ry = 0, q) => B.put(id, x, BASE, z, ry, s, q),
    tick(t) { wind && wind.tick(t); bird.tick(t); }
  };
};
