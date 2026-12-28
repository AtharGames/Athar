/* =========================================================
   خبصة | مشهد «دبّوس وبالونة»: مخيّم الثمامة ليلًا بأنوار معلّقة ودبابات بر، من kits/duo.py
   Sets.pin(K, S, E, o) → null إن لم تصل القطع
   ========================================================= */
Sets.pin = (K, S, E) => {
  'use strict';
  const B = Sets.bag(K, S, 'duo'); if (!B) return null;
  const { T, C } = K, add = (x) => { S.scene.add(x); return x; }, M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), V1 = new T.Vector3(1, 1, 1), EU = new T.Euler(); let wind = null, bulbs = null, TY = null, I = [], lit = [];
  return {
    // المخيّم وراء الساحة: بيوت شعر مضاءة من داخلها، وجلسة حول النار، ووانيتات واقفة بأنوارها
    camp(POST, PH) {
      B.put('bait', -5.7, 0, -15.6, .14, 1); B.put('bait', 6.1, 0, -16.3, -.2, .86); B.put('jalsa', .5, .02, -15.2, 0, .95); B.put('dallah', .5, .05, -15.1, .5, .8); B.put('camel', 11.8, 0, -12.6, -2.5, 1); B.put('camel', -13.4, 0, -13.8, .4, .92);
      [[-11.6, -11.4, 1.15], [13.8, -18, 1.6], [-14.4, -19, 1.7], [14.2, -4.6, 1.15], [-15.5, 2, 1.3]].forEach(([x, z, s], i) => B.put('talh', x, 0, z, i * 1.9, s)); [[-11.2, -4.4], [11.6, 1.4], [-11.4, 5], [10.6, 8.4], [-9.8, 10.6], [9.4, 11.6], [-12.6, 8.4], [12.9, 6]].forEach(([x, z], i) => (i % 2 ? B.put('arfaj', x, -.04, z, i, 1.2) : B.put('rock' + (i >> 1) % 2, x, -.1, z, i, .62)));
      B.put('ute', -12.2, 0, -8.2, -2.0, 1, { col: '#3E8FC4' }); B.put('ute', 12.4, 0, -8.6, 2.05, 1, { col: '#F2B632' }); [[-12.2, -8.2, -2.0], [12.4, -8.6, 2.05]].forEach(([x, z, a]) => [[-1, -1.45], [1, -1.45], [-1, 1.35], [1, 1.35]].forEach(([u, v]) => B.put('whl', x + u * Math.cos(a) + v * Math.sin(a), .52, z - u * Math.sin(a) + v * Math.cos(a), a)));
      POST.forEach(([x, z]) => B.put('pole', x, 0, z, 0, [1, PH / 4.6, 1])); B.done();
      [[-15, -31, 1.9, .3], [7, -36, 2.3, 3.3], [25, -30, 1.7, 0], [-34, -27, 1.8, 3.4], [44, -34, 2, .2]].forEach(([x, z, s, r]) => B.put('dune', x, -.6, z, r, [s, s * .8, s * .8])); B.done({ shadow: false, mat: Sets.far(K, B.Q, { tint: '#9C7C86', fog: 1 }) });
      // حبال اللمبات: كلها في نداءين
      const L = [], N = [], cs = ['#FFD86B', '#FF9D88', '#97D2F6', '#A8E0B0'].map((c) => new T.Color(c)); for (let i = 0; i < 3; i++) { const [a, b] = POST[i], [c, d] = POST[i + 1], at = (u) => [a + (c - a) * u, PH - .15 - Math.sin(u * Math.PI) * .9, b + (d - b) * u]; for (let k = 0; k < 10; k++) { const p = at(k / 10), q = at((k + 1) / 10), e = [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; L.push({ line: 1, o: p, u: e, v: [0, -1, 0], w: Math.hypot(...e) + .02, h: .06, c: [K.INK] }); if (k) N.push([p[0], p[1] - .26, p[2], (i * 7 + k) % 4]); } }
      [[-5.7, -13.55, .14, 3.2, 1], [6.1, -14.55, -.2, 2.75, .86]].forEach(([x, z, a, w, s]) => { const p = [x - Math.cos(a) * w * .9, 1.15 * s, z + Math.sin(a) * w * .9], q = [x + Math.cos(a) * w * .9, 1.15 * s, z - Math.sin(a) * w * .9]; [0, 1].forEach((h) => L.push(...Sets.rope(h ? [x, 2.62 * s, z + .15] : p, h ? q : [x, 2.62 * s, z + .15], { n: 5, sag: -.12, s: .34, r: .04 }))); }); wind = Sets.cloth(K, S, L, { shadow: false, ink: .04 });
      const g = new T.SphereGeometry(.17, 10, 8); [[1.32, K.flat(C.ink), 0], [1, new T.MeshBasicMaterial({ color: '#fff' }), 1]].forEach(([s, m, c]) => { const n = new T.InstancedMesh(g, m, N.length); N.forEach((p, i) => { n.setMatrixAt(i, M.compose(V.set(p[0], p[1], p[2] - (c ? 0 : .12)), Q.identity(), new T.Vector3(s, s * 1.12, s))); if (c) n.setColorAt(i, cs[p[3]]); }); n.frustumCulled = false; add(n); if (c) bulbs = n; });
      // ضوء دافئ داخل البيوت وأمام الوانيتات، وقمر
      [[-5.7, 1.2, -15.2, 7, '#FFB455', .5], [6.1, 1.1, -16, 6, '#FFB455', .5], [-10.4, .9, -7.4, 3.4, '#FFF0C0', .5], [10.6, .9, -7.7, 3.4, '#FFF0C0', .5]].forEach(([x, y, z, d, c, o]) => { const q = K.glow(d, c, o); q.position.set(x, y, z); add(q); lit.push(q); });
      const moon = new T.Mesh(new T.CircleGeometry(3.1, 36), new T.MeshBasicMaterial({ color: '#FFF3D0', fog: false })); moon.position.set(-17, 25, -60); add(moon); const h = K.glow(17, '#FFE9B8', .42); h.material.fog = false; h.position.set(-17, 25, -59.5); add(h);
    },
    // سور الكفرات: مواضع تحركها اللعبة، ورسمها في نداءين
    tyres(n) { TY = [...Array(n)].map((_, i) => ({ position: new T.Vector3(), rotation: { y: 0 }, k: i % 2 })); I = [0, 1].map((k) => { const m = new T.InstancedMesh(B.geo(k ? 'tyr0' : 'tyr1'), B.Q.mat, Math.ceil(n / 2)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return add(m); }); return TY; },
    quad(col) { return B.mesh('quad', { col }); },
    // السائق يميل عكس اللفة، ويندفع للخلف عند «الدعسة»
    ride(h, a) { if (K.still) return; const p = h.h.parts; p.up.rotation.z += h.lean * .7; p.up.rotation.x += a.boost ? -.2 : a.go ? .1 : 0; },
    tick(t) { wind && wind.tick(t); if (TY) { const c = [0, 0]; TY.forEach((q) => { I[q.k].setMatrixAt(c[q.k]++, M.compose(q.position, Q.setFromEuler(EU.set(0, q.rotation.y, 0)), V1)); }); I.forEach((m) => { m.instanceMatrix.needsUpdate = true; }); } if (!K.still && bulbs) { const k = Math.floor(t * 12) / 12; lit.forEach((q, i) => { q.material.opacity = .46 + .05 * Math.sin(k * 5 + i * 2); }); } }
  };
};
