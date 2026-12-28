/* =========================================================
   خبصة | مشاهد الألعاب السريعة من قطع بلندر: أدوات مشتركة لملفات sets/<لعبة>.js
   Rkn.load('sneak', root) → وعد ينتظر الحزمة ثانية ونصفًا بحد أقصى ولا يفشل أبدًا. داخل صفحة القواعد (#sheet) لا يحمّل شيئًا
   Rkn.go('sneak', root) → وعد K بعد المحرك والحزمة، مكان W3.load() في اللعبة
   Rkn.open(K, S, 'sneak') → B أو null إن لم تصل، فتبني اللعبة شكلها القديم
     B.put(قطعة، x، y، z، دوران، مقاس، { far بعيد بلا ظل، wave قماش أو سعف يتمايل: مداه، paint لون الخشب، red لون بدل الأحمر، rug لون السجادة، tint })   B.done() يدمج الكل: نداء رسم واحد للثابت وآخر للمتمايل
     B.one(قطعة) شبكة وحدها لما يتحرك   B.many(قطعة، عدد) نسخ متكررة   B.tick(t) كل إطار
   Rkn.steam(K, S, [{ x, y, z, r, h, n }]) نفثات كرتونية (نداء وحده)   Rkn.motes(K, S, {…}) توهّج الفوانيس وهباء الضوء   Rkn.shafts(K, S, […]) أشعة   Rkn.floor(K, …) أرض مرسومة منقوشة
   شكل فقط: لا شيء هنا يعرف قواعد اللعبة.
   ========================================================= */
window.Sets = window.Sets || {};
window.Rkn = (() => {
  'use strict';
  const load = (n, root) => (!window.Kit || (root && root.closest && root.closest('#sheet')) ? Promise.resolve() : Promise.race([Kit.load(n), new Promise((r) => setTimeout(r, 1500))]).catch(() => 0));
  // بديل W3.load() في الألعاب: يحمّل المحرك والحزمة معًا ويرجع K
  const go = (n, root) => Promise.all([W3.load(), load(n, root)]).then(([K]) => K);
  // سدو مرسوم على لوحة: خطوط ومعيّنات مدرّجة. (x قلم، a، b الزاوية، w، h، k عدد المعيّنات، ألوان)
  const sadu = (x, a, b, w, h, k, c = {}) => { const bg = c.bg || '#C5402F', ink = c.ink || '#2B2118', c1 = c.c1 || '#FFF6E3', c2 = c.c2 || '#F7C94B', R = (q, y, d) => { x.fillStyle = q; x.fillRect(a, b + h * y, w, h * d); }; R(bg, 0, 1); [[ink, 0, .07], [c1, .09, .035], [ink, .16, .03], [ink, .81, .03], [c1, .875, .035], [ink, .93, .07]].forEach((q) => R(...q)); const u = w / k, H = h * .27, m = b + h / 2, n = 7; for (let i = 0; i < k; i++) { const o = a + (i + .5) * u; [[ink, 1], [i % 2 ? c1 : c2, .74], [bg, .46], [i % 2 ? c2 : c1, .2]].forEach(([q, z]) => { x.fillStyle = q; for (let t = -n; t < n; t++) { const g = 1 - Math.abs(t + .5) / n - (1 - z); if (g > 0) x.fillRect(o - u * .46 * g, m + H * t / n, u * .92 * g, H / n + 1); } }); x.fillStyle = c1; [-1, 1].forEach((s) => { x.beginPath(); x.moveTo(o + u / 2 - u * .13, m + s * h * .27); x.lineTo(o + u / 2 + u * .13, m + s * h * .27); x.lineTo(o + u / 2, m + s * h * .14); x.fill(); }); } x.fillStyle = 'rgba(43,33,24,.10)'; for (let y = 0; y < h; y += 6) x.fillRect(a, b + y, w, 2); };
  const uT = { value: 0 }, waves = {};
  // خامة الحزمة نفسها، ورؤوسها تتمايل بقدر aw (اتجاه ومدى في xyz، وتأخير في w)
  const waveM = (Q) => { const k = Q.mat.name; if (waves[k]) return waves[k]; const m = Q.mat.clone(), key = Q.mat.customProgramCacheKey(); m.userData.keep = true; m.shadowSide = Q.mat.shadowSide; m.onBeforeCompile = (s) => { Q.mat.onBeforeCompile(s); s.uniforms.uWv = uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aw;uniform float uWv;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=aw.xyz*(sin(uWv*1.9+aw.w)+.35*sin(uWv*4.3+aw.w*2.1));'); }; m.customProgramCacheKey = () => key + 'w'; return (waves[k] = m); };
  function open(K, S, name) {
    const Q = window.Kit && Kit.get(K, name); if (!Q) return null;
    const { T } = K, L = { near: [], far: [], wave: [] }, ax = new T.Vector3(0, 1, 0), c1 = new T.Color(), lin = (c) => new T.Color(c);
    const sc = (s) => (Array.isArray(s) ? s : [s, s, s]), mx = (x, y, z, ry, s) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromAxisAngle(ax, ry), new T.Vector3(...sc(s)));
    const shade = (g, list) => { const c = g.attributes.color; let a = 0; list.forEach((q) => { const n = q.g.attributes.position.count, { paint, tint, red, rug } = q.o; if (paint || tint || red || rug) { const p = paint && lin(paint), t = tint && lin(tint), d = red && lin(red), h = rug && lin(rug); for (let i = a; i < a + n; i++) { let r = c.getX(i), u = c.getY(i), b = c.getZ(i); if (r < 0) continue; if (h && r > .8 && b > .8 && u < .4) { r = h.r; u = h.g; b = h.b; } else if (d && r > u * 6 && r > b * 2.5) { const k = Math.min(1.35, r / .7); r = d.r * k; u = d.g * k; b = d.b * k; } else if (p && r > u * 1.75 && r > b * 3) { const k = Math.min(1.35, r / .5); r = p.r * k; u = p.g * k; b = p.b * k; } if (t) { r *= t.r; u *= t.g; b *= t.b; } c.setXYZ(i, r, u, b); } } a += n; }); return g; };
    const B = { Q, g: Q.g, h: Q.h, mat: Q.mat, has: (id) => !!Q.g[id],
      put(id, x = 0, y = 0, z = 0, ry = 0, s = 1, o = {}) { if (Q.g[id]) L[o.wave ? 'wave' : o.far ? 'far' : 'near'].push({ g: Q.g[id], m: mx(x, y, z, ry, s), o, id }); return B; },
      one(id, o = {}) { const g = o.paint || o.tint || o.red || o.rug ? shade(Q.merge([{ g: Q.g[id], m: new T.Matrix4() }]), [{ g: Q.g[id], o }]) : Q.g[id].clone(), m = new T.Mesh(g, Q.mat); if (o.shadow !== false) m.castShadow = m.receiveShadow = true; return m; },
      many(id, n, o = {}) { const m = new T.InstancedMesh(Q.g[id].clone(), Q.mat, n); m.castShadow = o.shadow !== false; m.receiveShadow = true; m.frustumCulled = false; return m; },
      // الثابت والمتمايل شبكة واحدة (وظلها)، والبعيد الكثير وحده بلا ظل
      done(to = S.scene) { const out = {}, tri = (l) => l.reduce((n, q) => n + q.g.index.count / 3, 0), split = tri(L.far) > 6000, sets = { near: [...L.near, ...L.wave, ...(split ? [] : L.far)], far: split ? L.far : [] };
        Object.keys(sets).forEach((k) => { const l = sets[k]; if (!l.length) return; const g = shade(Q.merge(l), l); let mat = Q.mat;
          if (l.some((q) => q.o.wave)) { mat = waveM(Q); const n = g.attributes.position.count, A = new Float32Array(n * 4); let a = 0; l.forEach((q, j) => { const p = q.g.attributes.position, w = q.o.wave; if (!w) { a += p.count; return; } const y0 = w.y0 || 0, y1 = w.y1 === undefined ? Q.h[q.id] : w.y1, e = q.m.elements; for (let i = 0; i < p.count; i++, a++) { const u = Math.max(0, Math.min(1, (p.getY(i) - y0) / (y1 - y0))), v = u * u * w.a, ph = (w.p || j * 1.7) + p.getX(i) * (w.k === undefined ? .9 : w.k); A[a * 4] = v * (w.x === undefined ? .5 : w.x); A[a * 4 + 1] = v * (w.y || 0); A[a * 4 + 2] = v * (w.z === undefined ? .8 : w.z); A[a * 4 + 3] = ph + e[12] * .4; } }); g.setAttribute('aw', new T.BufferAttribute(A, 4)); }
          const m = new T.Mesh(g, mat); m.castShadow = k === 'near'; m.receiveShadow = true; m.name = 'set-' + k; to.add(m); out[k] = m; }); L.near = []; L.far = []; L.wave = []; return out; },
      tick(t) { uT.value = K.still ? 0 : Math.floor(t * 20) / 20; } };
    return B;
  }
  const NOP = () => {};
  function steam(K, S, list, o = {}) {
    if (K.still || W3.low || !list.length) return NOP; const { T } = K, N = list.reduce((s, q) => s + (q.n || 4), 0), m = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ color: o.color || '#FFF8EA', transparent: true, opacity: o.op || .42, depthWrite: false }), N), M = new T.Matrix4(), q0 = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(); m.frustumCulled = false; m.raycast = NOP; S.add(m);
    const f = (t) => { let i = 0; f.list.forEach((q, j) => { const n = q.n || 4, h = q.h || 1.2, r = q.r || .14; for (let k = 0; k < n; k++) { const u = (t * (q.v || .34) + k / n + j * .37) % 1, w = q.off ? 0 : Math.sin(u * 3.1416); m.setMatrixAt(i++, M.compose(p.set(q.x + Math.sin(u * 5 + j + k) * r * .9 * u, q.y + u * h, q.z + Math.cos(u * 4 + k) * r * .4), q0, s.setScalar(Math.max(.0001, r * w * (.55 + u * 1.1))))); } }); m.instanceMatrix.needsUpdate = true; }; f.list = list; f.mesh = m; return f;
  }
  // توهّج الفوانيس والنار (glows: [[x, y, z, القطر, اللون]]) وهباء يطفو في الضوء أو شرر (box, n, up) وبخار ناعم (steam: [{ x, y, z, r, h, n, v, op }]): كلها نداء رسم واحد
  function motes(K, S, o) {
    const { T } = K, L = o.glows || [], n = K.still || W3.low || !o.box ? 0 : o.n || 26, V = K.still || W3.low ? [] : (o.steam || []).flatMap((q, j) => [...Array(q.n || 4)].map((_, k, l) => ({ q, j, k, m: l.length }))), N = L.length + n + V.length; if (!N) return NOP;
    const P = new Float32Array(N * 3), A = new Float32Array(N), Cc = new Float32Array(N * 3), r = Core.rng('motes' + (o.seed || '')), Z = [...Array(n)].map(() => [r(), r(), r(), r()]), g = new T.BufferGeometry(), f = 1 / Math.tan((S.cam.fov || 34) * Math.PI / 360), c = new T.Color(), set = (i, col, k, d) => { c.set(col); Cc[i * 3] = c.r * k; Cc[i * 3 + 1] = c.g * k; Cc[i * 3 + 2] = c.b * k; A[i] = d * f; };
    L.forEach(([x, y, z, d, col], i) => { P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; set(i, col || '#FFC24A', .72, d); }); for (let i = 0; i < n; i++) set(L.length + i, o.color || '#FFF1C4', o.op || .7, o.size || .16); V.forEach((v, i) => set(L.length + n + i, '#FFF3DE', 0, 0));
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(Cc, 3)); g.setAttribute('asz', new T.BufferAttribute(A, 1));
    const mt = new T.PointsMaterial({ color: '#ffffff', size: 1, map: K.glow().material.map, vertexColors: true, transparent: true, depthWrite: false, blending: 2, fog: false }); mt.userData.keep = true; mt.onBeforeCompile = (q) => { q.vertexShader = q.vertexShader.replace('uniform float size;', 'uniform float size;attribute float asz;').replace('gl_PointSize = size;', 'gl_PointSize = size*asz;'); }; mt.customProgramCacheKey = () => 'air';
    const m = new T.Points(g, mt); m.frustumCulled = false; m.raycast = NOP; m.renderOrder = 2; S.add(m); if (!n && K.still) return NOP; const [x0, y0, z0, x1, y1, z1] = o.box || [0, 0, 0, 0, 0, 0], B0 = Cc.slice();
    return (t) => { const a = g.attributes, q = Math.floor(t * 12) / 12; Z.forEach((e, k) => { const i = (L.length + k) * 3, u = (e[1] + t * (o.up || .02) * (.6 + e[3])) % 1; P[i] = x0 + (x1 - x0) * e[0] + Math.sin(t * .6 + e[3] * 9) * (o.sway || .35); P[i + 1] = y0 + (y1 - y0) * u; P[i + 2] = z0 + (z1 - z0) * e[2] + Math.cos(t * .5 + e[3] * 7) * (o.sway || .35); }); a.position.needsUpdate = true;
      if (V.length) { V.forEach(({ q: e, j, k, m: w }, z) => { const i = L.length + n + z, u = (t * (e.v || .34) + k / w + j * .37) % 1, r0 = e.r || .14, s = Math.sin(u * 3.1416) * (e.op || .34); P[i * 3] = e.x + Math.sin(u * 5 + j + k) * r0 * 1.1 * u; P[i * 3 + 1] = e.y + u * (e.h || 1.2); P[i * 3 + 2] = e.z; A[i] = r0 * (3.2 + u * 5) * f; Cc[i * 3] = s; Cc[i * 3 + 1] = s * .95; Cc[i * 3 + 2] = s * .86; }); a.asz.needsUpdate = a.color.needsUpdate = true; }
      if (!K.still && L.length) { L.forEach((e, i) => { const k = 1 + .14 * Math.sin(q * 7 + i * 2.3) + .06 * Math.sin(q * 13 + i); for (let j = 0; j < 3; j++) Cc[i * 3 + j] = B0[i * 3 + j] * k; }); a.color.needsUpdate = true; } };
  }
  // أشعة شمس: [{ a: [x,y,z] من، b: [x,y,z] إلى، w0, w1 عرضها }]
  function shafts(K, S, list, color = '#FFE2A0', op = .3) {
    if (W3.low) return null; const { T } = K, P = [], Cc = [], c = new T.Color(color), q = (p, k) => { P.push(...p); Cc.push(c.r * k, c.g * k, c.b * k); };
    list.forEach(({ a, b, w0, w1 }) => { const A = [a[0] - w0, a[1], a[2]], A2 = [a[0] + w0, a[1], a[2]], D = [b[0] - w1, b[1], b[2]], D2 = [b[0] + w1, b[1], b[2]]; [[A, 1], [D, 0], [D2, 0], [A, 1], [D2, 0], [A2, 1]].forEach(([p, k]) => q(p, k)); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: op, blending: 2, depthWrite: false, side: T.DoubleSide, fog: false })); m.raycast = NOP; S.add(m); return m;
  }
  function floor(K, w, d, px, draw, o = {}) { const { T } = K, t = K.canvasTex(px, Math.round(px * (o.sq ? 1 : d / w)), draw); if (o.rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...o.rep); } const mt = new T.MeshToonMaterial({ map: t, gradientMap: K.mat('#fff').gradientMap }), m = new T.Mesh(new T.PlaneGeometry(w, d), o.naqsh === false ? mt : K.naqsh(mt, { warm: o.warm === undefined ? 2 : o.warm, k: o.k || .8 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m; }
  /* حركات خاصة للكراتين تُكتب بعد h.tick(t): تضيف على الأطراف (h.parts) ولا تغيّر الموضع. k من 0 إلى 1. تسكن مع تقليل الحركة
     drink يرفع الكوب ويميل للخلف، toss يرمي بيديه، guide يرفع يديه ويميل مع شيء يتأرجح (x من -1 إلى 1)، hammer يدق، duck ينكمش ويتلفّت، shiver يرتعش قلقًا */
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, act = (f) => (h, k, t = 0) => { const p = h.parts; if (quiet || !p || !p.up || !(k > 0 || f.signed)) return; f(p, k, t); }, SG = (f) => { f.signed = 1; return f; }, mix = (a, b, k) => a + (b - a) * k;
  const A = {
    drink: act((p, k, t) => { p.ar.rotation.set(mix(p.ar.rotation.x, -2.2, k), 0, mix(p.ar.rotation.z, .3, k)); p.al.rotation.set(mix(p.al.rotation.x, -1.9, k), 0, mix(p.al.rotation.z, -.34, k)); p.up.rotation.x -= .24 * k; const g = 1 + Math.sin(t * 17) * .025 * k; p.up.scale.y *= g; }),
    toss: act((p, k) => { const u = 1 - k, a = u < .3 ? mix(-.4, 1.1, u / .3) : mix(1.1, -2.5, Math.min(1, (u - .3) / .28)); p.al.rotation.set(a, 0, -.3); p.ar.rotation.set(a, 0, .3); p.up.rotation.x += u < .3 ? -.16 : .26 * Math.min(1, k * 1.8); p.up.scale.y *= u < .3 ? .93 : 1.05; }),
    guide: act(SG((p, x, t) => { const c = Math.max(-1.3, Math.min(1.3, x)), b = Math.sin(t * 7) * .06; p.al.rotation.set(-.35, 0, -2.25 + c * .3 + b); p.ar.rotation.set(-.35, 0, 2.25 + c * .3 - b); p.up.rotation.z -= c * .09; p.up.rotation.y += c * .28; })),
    hammer: act((p, k, t) => { const w = (t * 2.6) % 1, a = w < .6 ? mix(-.5, -2.6, w / .6) : mix(-2.6, -.4, (w - .6) / .4); p.ar.rotation.set(mix(p.ar.rotation.x, a, k), 0, .2); p.al.rotation.set(mix(p.al.rotation.x, -.8, k), 0, -.15); p.up.rotation.x += (w > .75 ? .12 : 0) * k; }),
    duck: act((p, k, t) => { p.up.scale.y *= 1 - .09 * k; p.up.rotation.y += Math.sin(t * 6) * .26 * k; p.al.rotation.set(-.55 * k, 0, -.12); p.ar.rotation.set(-.55 * k, 0, .12); }),
    shiver: act((p, k, t) => { p.up.rotation.z += Math.sin(t * 38) * .035 * k; p.al.rotation.z = mix(p.al.rotation.z, -2.4, k); p.ar.rotation.z = mix(p.ar.rotation.z, 2.4, k); })
  };
  return { act: A, load, go, sadu, open, steam, motes, shafts, floor };
})();
