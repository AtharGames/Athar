/* =========================================================
   خبصة | مشاهد الألعاب السريعة من قطع بلندر: أدوات مشتركة لملفات sets/<لعبة>.js
   Rkn.load('sneak', root) → وعد ينتظر الحزمة ثانية ونصفًا بحد أقصى ولا يفشل أبدًا. داخل صفحة القواعد (#sheet) لا يحمّل شيئًا
   Rkn.open(K, S, 'sneak') → B أو null إن لم تصل، فتبني اللعبة شكلها القديم
     B.put(قطعة، x، y، z، دوران، مقاس، { far بعيد بلا ظل، wave قماش أو سعف يتمايل: مداه، paint لون الخشب، tint })   B.done() يدمج الكل: نداء رسم واحد للثابت وآخر للمتمايل
     B.one(قطعة) شبكة وحدها لما يتحرك   B.many(قطعة، عدد) نسخ متكررة   B.tick(t) كل إطار
   Rkn.steam(K, S, [{ x, y, z, r, h, n }]) بخار أو دخان   Rkn.motes(K, S, {…}) هباء في الضوء   Rkn.shafts(K, S, […]) أشعة   Rkn.floor(K, …) أرض مرسومة منقوشة
   شكل فقط: لا شيء هنا يعرف قواعد اللعبة.
   ========================================================= */
window.Sets = window.Sets || {};
window.Rkn = (() => {
  'use strict';
  const load = (n, root) => (!window.Kit || (root && root.closest && root.closest('#sheet')) ? Promise.resolve() : Promise.race([Kit.load(n), new Promise((r) => setTimeout(r, 1500))]).catch(() => 0));
  const uT = { value: 0 }, waves = {};
  // خامة الحزمة نفسها، ورؤوسها تتمايل بقدر aw (اتجاه ومدى في xyz، وتأخير في w)
  const waveM = (Q) => { const k = Q.mat.name; if (waves[k]) return waves[k]; const m = Q.mat.clone(), key = Q.mat.customProgramCacheKey(); m.userData.keep = true; m.shadowSide = Q.mat.shadowSide; m.onBeforeCompile = (s) => { Q.mat.onBeforeCompile(s); s.uniforms.uWv = uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aw;uniform float uWv;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=aw.xyz*(sin(uWv*1.9+aw.w)+.35*sin(uWv*4.3+aw.w*2.1));'); }; m.customProgramCacheKey = () => key + 'w'; return (waves[k] = m); };
  function open(K, S, name) {
    const Q = window.Kit && Kit.get(K, name); if (!Q) return null;
    const { T } = K, L = { near: [], far: [], wave: [] }, ax = new T.Vector3(0, 1, 0), c1 = new T.Color(), lin = (c) => new T.Color(c).convertSRGBToLinear ? new T.Color(c) : new T.Color(c);
    const sc = (s) => (Array.isArray(s) ? s : [s, s, s]), mx = (x, y, z, ry, s) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromAxisAngle(ax, ry), new T.Vector3(...sc(s)));
    const shade = (g, list) => { const c = g.attributes.color; let a = 0; list.forEach((q) => { const n = q.g.attributes.position.count, { paint, tint } = q.o; if (paint || tint) { const p = paint && lin(paint), t = tint && lin(tint); for (let i = a; i < a + n; i++) { let r = c.getX(i), u = c.getY(i), b = c.getZ(i); if (r < 0) continue; if (p && r > u * 1.75 && r > b * 3) { const k = Math.min(1.35, r / .5); r = p.r * k; u = p.g * k; b = p.b * k; } if (t) { r *= t.r; u *= t.g; b *= t.b; } c.setXYZ(i, r, u, b); } } a += n; }); return g; };
    const B = { Q, g: Q.g, h: Q.h, mat: Q.mat, has: (id) => !!Q.g[id],
      put(id, x = 0, y = 0, z = 0, ry = 0, s = 1, o = {}) { if (Q.g[id]) L[o.wave ? 'wave' : o.far ? 'far' : 'near'].push({ g: Q.g[id], m: mx(x, y, z, ry, s), o, id }); return B; },
      one(id, o = {}) { const g = o.paint || o.tint ? shade(Q.merge([{ g: Q.g[id], m: new T.Matrix4() }]), [{ g: Q.g[id], o }]) : Q.g[id].clone(), m = new T.Mesh(g, Q.mat); if (o.shadow !== false) m.castShadow = m.receiveShadow = true; return m; },
      many(id, n, o = {}) { const m = new T.InstancedMesh(Q.g[id].clone(), Q.mat, n); m.castShadow = o.shadow !== false; m.receiveShadow = true; m.frustumCulled = false; return m; },
      done(to = S.scene) { const out = {};
        ['near', 'far', 'wave'].forEach((k) => { const l = L[k]; if (!l.length) return; const g = shade(Q.merge(l), l); let mat = Q.mat;
          if (k === 'wave') { mat = waveM(Q); const n = g.attributes.position.count, A = new Float32Array(n * 4); let a = 0; l.forEach((q, j) => { const p = q.g.attributes.position, w = q.o.wave, H = q.h || Q.h[q.id], y0 = w.y0 || 0, y1 = w.y1 === undefined ? H : w.y1, e = q.m.elements; for (let i = 0; i < p.count; i++, a++) { const u = Math.max(0, Math.min(1, (p.getY(i) - y0) / (y1 - y0))), v = u * u * w.a, ph = (w.p || j * 1.7) + p.getX(i) * (w.k === undefined ? .9 : w.k); A[a * 4] = v * (w.x === undefined ? .5 : w.x); A[a * 4 + 1] = v * (w.y || 0); A[a * 4 + 2] = v * (w.z === undefined ? .8 : w.z); A[a * 4 + 3] = ph + e[12] * .4; } }); g.setAttribute('aw', new T.BufferAttribute(A, 4)); }
          const m = new T.Mesh(g, mat); m.castShadow = k !== 'far' ; m.receiveShadow = true; m.name = 'set-' + k; to.add(m); out[k] = m; L[k] = []; }); return out; },
      tick(t) { uT.value = K.still ? 0 : Math.floor(t * 20) / 20; } };
    return B;
  }
  const NOP = () => {};
  function steam(K, S, list, o = {}) {
    if (K.still || W3.low || !list.length) return NOP; const { T } = K, N = list.reduce((s, q) => s + (q.n || 4), 0), m = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ color: o.color || '#FFF8EA', transparent: true, opacity: o.op || .42, depthWrite: false }), N), M = new T.Matrix4(), q0 = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(); m.frustumCulled = false; m.raycast = NOP; S.add(m);
    const f = (t) => { let i = 0; f.list.forEach((q, j) => { const n = q.n || 4, h = q.h || 1.2, r = q.r || .14; for (let k = 0; k < n; k++) { const u = (t * (q.v || .34) + k / n + j * .37) % 1, w = q.off ? 0 : Math.sin(u * 3.1416); m.setMatrixAt(i++, M.compose(p.set(q.x + Math.sin(u * 5 + j + k) * r * .9 * u, q.y + u * h, q.z + Math.cos(u * 4 + k) * r * .4), q0, s.setScalar(Math.max(.0001, r * w * (.55 + u * 1.1))))); } }); m.instanceMatrix.needsUpdate = true; }; f.list = list; f.mesh = m; return f;
  }
  // هباء يطفو في الضوء، أو شرر من نار (up)
  function motes(K, S, o) {
    if (K.still || W3.low) return NOP; const { T } = K, n = o.n || 26, P = new Float32Array(n * 3), r = Core.rng('motes' + (o.seed || '')), Z = [...Array(n)].map(() => [r(), r(), r(), r()]), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); const m = new T.Points(g, new T.PointsMaterial({ color: o.color || '#FFF1C4', size: o.size || .16, map: K.glow().material.map, transparent: true, opacity: o.op || .7, depthWrite: false, blending: 2 })); m.material.userData.keep = true; m.frustumCulled = false; m.raycast = NOP; S.add(m); const [x0, y0, z0, x1, y1, z1] = o.box;
    return (t) => { Z.forEach((q, i) => { const u = (q[1] + t * (o.up || .02) * (.6 + q[3])) % 1; P[i * 3] = x0 + (x1 - x0) * q[0] + Math.sin(t * .6 + q[3] * 9) * (o.sway || .35); P[i * 3 + 1] = y0 + (y1 - y0) * u; P[i * 3 + 2] = z0 + (z1 - z0) * q[2] + Math.cos(t * .5 + q[3] * 7) * (o.sway || .35); }); g.attributes.position.needsUpdate = true; };
  }
  // أشعة شمس: [{ a: [x,y,z] من، b: [x,y,z] إلى، w0, w1 عرضها }]
  function shafts(K, S, list, color = '#FFE2A0', op = .3) {
    if (W3.low) return null; const { T } = K, P = [], Cc = [], c = new T.Color(color), q = (p, k) => { P.push(...p); Cc.push(c.r * k, c.g * k, c.b * k); };
    list.forEach(({ a, b, w0, w1 }) => { const A = [a[0] - w0, a[1], a[2]], A2 = [a[0] + w0, a[1], a[2]], D = [b[0] - w1, b[1], b[2]], D2 = [b[0] + w1, b[1], b[2]]; [[A, 1], [D, 0], [D2, 0], [A, 1], [D2, 0], [A2, 1]].forEach(([p, k]) => q(p, k)); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: op, blending: 2, depthWrite: false, side: T.DoubleSide, fog: false })); m.raycast = NOP; S.add(m); return m;
  }
  function floor(K, w, d, px, draw, o = {}) { const { T } = K, t = K.canvasTex(px, Math.round(px * (o.sq ? 1 : d / w)), draw); if (o.rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...o.rep); } const mt = new T.MeshToonMaterial({ map: t, gradientMap: K.mat('#fff').gradientMap }), m = new T.Mesh(new T.PlaneGeometry(w, d), o.naqsh === false ? mt : K.naqsh(mt, { warm: o.warm === undefined ? 2 : o.warm, k: o.k || .8 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m; }
  return { load, open, steam, motes, shafts, floor };
})();
