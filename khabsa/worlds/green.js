/* =========================================================
   خبصة | الزرع والماء في العوالم الكبيرة، من قطع بلندر (kits/nature.py)
   Green.plant(V, Q) → P   Q الحزمة التي فيها القطع (nature، أو rijal وفيها البركة والعشب والزهور)
     P.palm([{ x, z, h طول الجذع أو s مقاس }])  P.tree  P.hedge  P.sap  P.wheat  P.bush  P.tuft  P.flower(قائمة، رقم اللون)
   Green.water(V, { discs, rects, jets }) → دالة تُستدعى كل إطار: سطح ماء واحد لكل البرك، ورذاذ وحلقات في نداء رسم واحد
     discs { x, z, r, y }   rects { x, z, w, d, y }   jets { x, y, z, s, k } وk: 'fount' نافورة، 'pipe' ماسورة تصب نحو ry
   شكل فقط: الأماكن والتصادم من خريطة اللعبة.
   ========================================================= */
window.Green = (() => {
  'use strict';
  const NEAR = { palm: 20, tree: 22, hedge: 15, sap: 14, wheat: 13 };
  function plant(V, Q) {
    const { T } = V.K, g = Q.g, r = Core.rng('green'), tint = (k) => new T.Color(1 - r() * k, 1 - r() * k * .55, 1 - r() * k), P = {}, turn = (p) => (p.ry === undefined ? r() * 6.283 : p.ry), S = (p) => (Array.isArray(p.s) ? p.s : [p.s || 1, p.s || 1, p.s || 1]);
    const lod = (n, l, o) => l.length && V.kits(Q.mat, [[g[n + 0], NEAR[n]], [g[n + 1], 0]], l, o), one = (n, l, o) => l.length && V.kits(Q.mat, [[g[n], 0]], l, o);
    P.palm = (l, o = {}) => lod('palm', l.map((p) => ({ x: p.x, z: p.z, ry: turn(p), s: p.h ? [.94 + r() * .1, p.h / 4.4, .94 + r() * .1] : S(p), c: tint(.12) })), { far: 90, cut: 34, r: 3, ...o });
    P.tree = (l, o = {}) => lod('tree', l.map((p) => ({ x: p.x, z: p.z, ry: turn(p), s: S(p), c: tint(.14) })), { far: 85, cut: 26, r: 2.2, ...o });
    ['hedge', 'sap', 'wheat'].forEach((n) => { P[n] = (l, o = {}) => lod(n, l.map((p) => ({ x: p.x, z: p.z, ry: turn(p), s: S(p), c: tint(n === 'wheat' ? .1 : .16) })), { far: 60, r: 1.2, ...o }); });
    P.tuft = (l) => one('tuft', l.map((p) => ({ x: p.x, z: p.z, ry: turn(p), s: S(p), c: tint(.14) })), { far: 36, r: .4, flat: 1 });
    P.flower = (l, k) => one('flo' + k, l.map((p) => ({ x: p.x, z: p.z, ry: turn(p), s: S(p) })), { far: 34, r: .5, flat: 1 });
    P.bush = (l) => one('bush', l.map((p) => ({ x: p.x, y: p.y, z: p.z, ry: turn(p), s: S(p) })), { far: 48, r: .7, flat: 1 });
    return P;
  }

  const DEEP = '#2A93CF', MID = '#4DB2E3', EDGE = '#8ADCF3', FOAM = '#EFFCFF';
  function water(V, o) {
    const { K } = V, { T } = K, P = [], C = [], cs = [DEEP, MID, EDGE, FOAM].map((c) => new T.Color(c)), put = (x, y, z, c) => { P.push(x, y, z); C.push(c.r, c.g, c.b); }, band = (A, B, a, b) => { for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length; [[A[i], a], [B[j], b], [B[i], b], [A[i], a], [A[j], a], [B[j], b]].forEach(([p, c]) => put(p[0], p[1], p[2], c)); } };
    // من الوسط إلى الحافة: غامق ثم أفتح ثم خط زبد
    const rings = (f) => { const L = [[0, 0], [.55, 0], [.86, 1], [.95, 2], [.955, 3], [1, 3]].map(([q, c]) => [f(q), cs[c]]); for (let i = 1; i < L.length; i++) band(L[i][0], L[i - 1][0], L[i][1], L[i - 1][1]); };
    (o.discs || []).forEach((d) => rings((q) => [...Array(22)].map((_, i) => { const a = -i / 22 * 6.28319; return [d.x + Math.cos(a) * d.r * q, d.y, d.z + Math.sin(a) * d.r * q]; })));
    (o.rects || []).forEach((d) => rings((q) => { const m = Math.min(d.w, d.d) / 2, w = d.w / 2 - m * (1 - q), h = d.d / 2 - m * (1 - q); return [[-w, h], [w, h], [w, -h], [-w, -h]].map(([a, b]) => [d.x + a, d.y, d.z + b]); }));
    if (P.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); V.add(new T.Mesh(g, K.wet(new T.MeshBasicMaterial({ vertexColors: true, name: 'kit-water' })))); }
    const jets = W3.low ? (o.jets || []).filter((j) => j.k !== 'pipe') : o.jets || []; if (!jets.length) return null;
    // النافورة: ثمانية أقواس من الطاسة العليا، وعمود قصير في الوسط. والقطرة عند سقوطها تنبسط حلقة
    const N = { fount: W3.low ? 24 : 58, pipe: 14 }, m = V.add(new T.InstancedMesh(new T.IcosahedronGeometry(.1, 0), K.mat('#E4F8FF'), jets.reduce((s, j) => s + N[j.k], 0))), M = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(); m.frustumCulled = false; m.name = 'kit-water'; let done = 0;
    return (ts, cam, yaw) => {
      if (K.still && done) return; done = 1; const fx = Math.sin(yaw), fz = Math.cos(yaw), c = cam.position; let n = 0;
      jets.forEach((j) => {
        const dx = j.x - c.x, dz = j.z - c.z, u = dx * fx + dz * fz; if (u < -3 || dx * dx + dz * dz > 3000 || Math.abs(dx * fz - dz * fx) > Math.max(0, u) * Math.max(1, cam.aspect) * .56 + 5) return;
        for (let i = 0; i < N[j.k]; i++) {
          let x, y, z, k, z0;
          if (j.k === 'pipe') { k = (ts * 1.5 + i / N.pipe) % 1; const d = k * .42; x = j.x + Math.sin(j.ry) * d; z = j.z + Math.cos(j.ry) * d; y = j.y - k * k * j.drop; z0 = 1.25 - k * .3; }
          else if (i % 29 > 23) { k = (ts * .9 + i * .17) % 1; x = j.x + Math.sin(i * 2.4) * .05 * j.s; z = j.z + Math.cos(i * 2.4) * .05 * j.s; y = j.y + (1.9 + Math.sin(k * 3.1416) * .75) * j.s; z0 = 1.15 - Math.abs(k - .5) * .8; }
          else { const a = (i % 8) / 8 * 6.28319 + .2; k = (ts * .62 + Math.floor(i / 8) / Math.ceil(N.fount * .83 / 8) + (i % 8) * .043) % 1; const d = (.22 + k * .98) * j.s; x = j.x + Math.sin(a) * d; z = j.z + Math.cos(a) * d; y = j.y + (1.95 + 1.35 * k - 2.72 * k * k) * j.s; z0 = .75 + k * .5; }
          const f = k > .93 && !(j.k !== 'pipe' && i % 29 > 23) ? (k - .93) / .07 : 0; M.compose(p.set(x, f ? y + .03 : y, z), q, f ? s.set(1.4 + f * 2.2, .12, 1.4 + f * 2.2) : s.set(z0, z0 * 1.35, z0)); m.setMatrixAt(n++, M);
        }
      }); m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true;
    };
  }
  return { load: () => Kit.load('nature'), plant, water };
})();
