/* =========================================================
   خبصة | مشاهد الألعاب السريعة من قطع بلندر: أدوات مشتركة لكل ملفات sets/
   Sets.open('duo', root) → Promise<K>  يفتح المحرّك ومعه حزمة اللعبة kits/duo.bin، بحد انتظار ثانية ونصف. صفحة القواعد في الرئيسية لا تطلب شيئًا
   const B = Sets.bag(K, S, 'duo')      null إن لم تصل الحزمة، فتبني اللعبة شكلها القديم
     B.put('rock0', x, y, z, دوران, مقاس أو [x,y,z], { col, col2 لون صاحب القطعة, wash درجة فوق ألوانها, rx, rz })   B.done({ cell طول المقطع })  يدمج كل ما وُضع في شبكة واحدة
     B.mesh('ute', { col, col2, shadow })  قطعة وحدها للمتحرك
   Sets.cloth(K, S, [...]) أعلام ورايات ترفرف في نداء رسم واحد   Sets.rope(a, b, …) حبل رايات   Sets.birds(K, S, …) نوارس بلا ملامح   Sets.puffs(K, S, n) دخان في نداءين
   الشكل فقط: لا شيء هنا يغيّر قاعدة ولا توقيتًا ولا تصادمًا.
   ========================================================= */
window.Sets = (() => {
  'use strict';
  const WAIT = 1500, lin = (v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), srgb = (v) => (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055);
  const load = (n, root) => (!window.Kit || (root && root.closest && root.closest('#sheet')) ? Promise.resolve() : Promise.race([Kit.load(n).catch(() => {}), new Promise((r) => setTimeout(r, WAIT))]));
  const open = (n, root) => { const k = W3.load(); k.catch(() => {}); return load(n, root).then(() => k); };
  const get = (K, n) => (window.Kit ? Kit.get(K, n) : null);
  // لون صاحب القطعة: ما خُبز بالأحمر الصافي يأخذ c، وبالأخضر الصافي يأخذ c2 (أو c أغمق)، والظل المخبوز يبقى
  function dye(K, Q, id, c, c2) {
    const k = id + c + (c2 || ''), D = Q.dyed || (Q.dyed = {}); if (D[k]) return D[k]; const g = Q.g[id], a = g.attributes.color.array, o = new Float32Array(a), A = new K.T.Color(c), B = c2 ? new K.T.Color(c2) : A.clone().multiplyScalar(.55), set = (i, q, v) => { const s = srgb(v); [q.r, q.g, q.b].forEach((h, j) => { o[i + j] = lin(Math.min(1, srgb(h) * (s + (j === 1 ? -.06 : 0) * (1 - s)) * 1.02)); }); };
    for (let i = 0; i < a.length; i += 3) { if (a[i] < 0) continue; if (a[i + 1] < .003 && a[i + 2] < .003 && a[i] > .03) set(i, A, a[i]); else if (a[i] < .003 && a[i + 2] < .003 && a[i + 1] > .03) set(i, B, a[i + 1]); }
    const e = new K.T.BufferGeometry(); Object.keys(g.attributes).forEach((n) => e.setAttribute(n, n === 'color' ? new K.T.BufferAttribute(o, 3) : g.attributes[n])); e.setIndex(g.index); return (D[k] = e);
  }
  // درجة لون فوق ألوان القطعة كلها ما عدا الحد
  function wash(K, Q, id, c) { const k = id + '~' + c, D = Q.dyed || (Q.dyed = {}); if (D[k]) return D[k]; const g = Q.g[id], a = g.attributes.color.array, o = new Float32Array(a), A = new K.T.Color(c).toArray(); for (let i = 0; i < a.length; i++) if (a[i] >= 0) o[i] = a[i] * A[i % 3]; const e = new K.T.BufferGeometry(); Object.keys(g.attributes).forEach((n) => e.setAttribute(n, n === 'color' ? new K.T.BufferAttribute(o, 3) : g.attributes[n])); e.setIndex(g.index); return (D[k] = e); }
  // نسخة من خامة الحزمة بضباب أقل أو حد أفتح، للبعيد
  const far = (K, Q, o = {}) => { const k = JSON.stringify(o), F = Q.fars || (Q.fars = {}); if (F[k]) return F[k]; const m = Q.mat.clone(), was = Q.mat.onBeforeCompile, key = Q.mat.customProgramCacheKey(); m.userData = Q.mat.userData; m.fog = !!o.fog; if (o.tint) m.color.set(o.tint); m.onBeforeCompile = (s, r) => { was.call(m, s, r); if (o.ink) s.uniforms.uInk = { value: new K.T.Color(o.ink) }; }; m.customProgramCacheKey = () => key + k; return (F[k] = m); };
  function bag(K, S, n) {
    const Q = get(K, n); if (!Q) return null; const { T } = K, V = new T.Vector3(), W = new T.Vector3(), R = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'); let L = [];
    const geo = (id, o) => { if (!Q.g[id]) throw new Error('قطعة ناقصة: ' + id); return o && o.col ? dye(K, Q, id, o.col, o.col2) : o && o.wash ? wash(K, Q, id, o.wash) : Q.g[id]; };
    const B = { Q, K, S, geo, has: (id) => !!Q.g[id],
      put(id, x = 0, y = 0, z = 0, ry = 0, s = 1, o = {}) { Array.isArray(s) ? W.set(...s) : W.setScalar(s); L.push({ g: geo(id, o), m: new T.Matrix4().compose(V.set(x, y, z), R.setFromEuler(E.set(o.rx || 0, ry, o.rz || 0)), W), z }); return B; },
      mesh(id, o = {}) { const m = new T.Mesh(geo(id, o), Q.mat); m.castShadow = o.shadow !== false; m.receiveShadow = true; return m; },
      done(o = {}) { const G = {}, out = new T.Group(); L.forEach((q) => { const k = o.cell ? Math.floor(q.z / o.cell) : 0; (G[k] = G[k] || []).push(q); }); L = []; Object.keys(G).forEach((k) => { const m = new T.Mesh(Q.merge(G[k]), o.mat || Q.mat); m.castShadow = o.shadow !== false; m.receiveShadow = true; out.add(m); }); (o.to || S.scene).add(out); return out; } };
    return B;
  }

  /* ---------- قماش يرفرف ----------
     كل قطعة: { o: [x,y,z] ركن الساري العلوي, u: اتجاه الطول, v: اتجاه النزول, w الطول, h العرض, c: [ألوان بالعرض], k: 'tri' مثلث | 'cut' ذيل مشقوق | 'rect', a شدة الحركة, line حبل بلون واحد }
     الحد الأسود يُرسم داخل القطعة نفسها، والسطحان ظاهران */
  function cloth(K, S, list, o = {}) {
    const { T } = K, P = [], N = [], C = [], A = [], D = [], I = [], c = new T.Color(), U = new T.Vector3(), V = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3(), ut = { value: 0 }, NU = 7, l = o.ink || .055;
    list.forEach((f, q) => { U.set(...f.u).normalize(); V.set(...(f.v || [0, -1, 0])).normalize(); Y.crossVectors(U, V).normalize(); const nv = f.line ? 1 : Math.max(2, f.c.length), nu = f.line ? 1 : NU, ph = f.ph === undefined ? q * 1.7 : f.ph, a = f.a === undefined ? .16 : f.a;
      for (let j = 0; j < nv; j++) { const b = P.length / 3; c.set(f.c[j % f.c.length]); for (let r = 0; r < 2; r++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = (j + r) / nv, t = f.k === 'tri' ? 1 - u * .999 : 1, w = f.k === 'cut' ? 1 - .3 * u * (1 - Math.abs(v - .5) * 2) : 1, vv = f.k === 'tri' ? .5 + (v - .5) * t : v; X.set(...f.o).addScaledVector(U, u * w * f.w).addScaledVector(V, vv * f.h); P.push(X.x, X.y, X.z); N.push(Y.x, Y.y, Y.z); C.push(c.r, c.g, c.b); A.push(f.line ? 0 : u * f.w * a, ph - u * 4.2 + v * .6); const S2 = f.k === 'tri' ? Math.cos(Math.atan2(f.h / 2, f.w)) : 1; D.push(...(f.line ? [0, 0, 0, 0] : [u * f.w + .02, (1 - u) * w * f.w * (f.k === 'tri' ? 1.6 : 1), v * f.h * t * S2, (1 - v) * f.h * t * S2])); }
        for (let i = 0; i < nu; i++) { const x = b + i, y = b + nu + 1 + i; I.push(x, y, x + 1, x + 1, y, y + 1); } } });
    const g = new T.BufferGeometry(); [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['aW', A, 2], ['aD', D, 4]].forEach(([n, a, k]) => g.setAttribute(n, new T.Float32BufferAttribute(a, k))); g.setIndex(I);
    const m = new T.MeshToonMaterial({ color: '#fff', vertexColors: true, side: T.DoubleSide, gradientMap: K.mat('#fff').gradientMap }); m.onBeforeCompile = (s) => { s.uniforms.uT = ut; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aW;attribute vec4 aD;varying vec4 vD;varying float vS;uniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=aD;{float q=uT*6.5+aW.y;transformed+=objectNormal*(sin(q)*.75+sin(q*1.7+1.)*.25)*aW.x;transformed.y-=aW.x*(.18+.16*sin(q*.5));vS=cos(q)*min(1.,aW.x*5.);}');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vD;varying float vS;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=1.+.16*vS;').replace('#include <opaque_fragment>', `if(min(min(vD.x,vD.y),min(vD.z,vD.w))<${l.toFixed(3)})outgoingLight=vec3(${c.set(K.INK).toArray().map((v) => v.toFixed(4)).join()});\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'cloth' + l;
    const q = new T.Mesh(g, m); q.castShadow = o.shadow !== false; q.frustumCulled = o.cull === true; (o.to || S.scene).add(q); return { mesh: q, tick(t) { ut.value = K.still ? .6 : Math.floor(t * 14) / 14; } };
  }
  // حبل رايات صغيرة بين نقطتين: يرجع قائمة لـcloth
  function rope(a, b, o = {}) {
    const n = o.n || 8, sag = o.sag === undefined ? .8 : o.sag, s = o.s || .5, L = [], cs = o.c || ['#E8593F', '#FFF6E3', '#F7C94B', '#3E9C93', '#4DB2E3'], at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t], dl = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    for (let i = 0; i < n; i++) { const p = at(i / n), q = at((i + 1) / n), d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], k = Math.hypot(...d), r = o.r || .05; [[0, -1, 0], [d[2] / k || 0, 0, -d[0] / k || 0]].forEach((v) => L.push({ line: 1, o: [p[0] - v[0] * r / 2, p[1] - v[1] * r / 2, p[2] - v[2] * r / 2], u: d, v, w: k, h: r, c: [K0.INK] })); const m = at((i + .5) / n), w = Math.min(s, dl / n * .8); L.push({ k: 'tri', o: [m[0] - d[0] / k * w / 2, m[1] - d[1] / k * w / 2, m[2] - d[2] / k * w / 2], u: [0, -1, 0], v: d, w: s * 1.15, h: w, c: [cs[i % cs.length]], a: .22, ph: i * .9 }); }
    return L;
  }
  const K0 = { INK: '#2B2118' };

  /* ---------- طيور بيضاء تحوم، بلا ملامح ---------- list: [{ x, y, z, r نصف قطر الدورة, s المقاس, v السرعة }] */
  function birds(K, S, list, o = {}) {
    const { T } = K, P = [], C = [], W = [], O = [], M = [], ut = { value: 0 }, c = new T.Color(), tri = (a, b, d, col, w, q) => { c.set(col); [a, b, d].forEach((p, i) => { P.push(...p); C.push(c.r, c.g, c.b); W.push(w[i]); O.push(q.x, q.y, q.z, q.r); M.push(q.s || 1, q.v || .5, q.ph || 0); }); };
    list.forEach((q, i) => { q.ph = q.ph === undefined ? i * 2.1 : q.ph; [[1, 0, o.c || '#FFFFFF'], [1.0, -.05, K.INK]].forEach(([k, y, col], n) => { const e = n ? .07 : 0; [-1, 1].forEach((s) => { const A = [0, y, .26 + e], B = [0, y, -.2 - e], D = [s * (.62 + e), y, .12 + e], E = [s * (.6 + e), y, -.12 - e], F = [s * (1.25 + e * 2), y, -.22 - e]; [[A, B, D, 0, 0, 1], [B, E, D, 0, 1, 1], [D, E, F, 1, 1, 2]].forEach(([a, b, d, x, u, v]) => tri(a, b, d, n ? col : v === 2 && o.tip ? o.tip : col, [x, u, v], q)); }); [[[0, y + .03, .62 + e], [-.13 - e, y + .02, .1], [.13 + e, y + .02, .1]], [[-.12 - e, y + .02, .12], [0, y, -.62 - e], [.12 + e, y + .02, .12]]].forEach((f) => tri(...f, col, [0, 0, 0], q)); }); });
    const g = new T.BufferGeometry(); [['position', P, 3], ['color', C, 3], ['aF', W, 1], ['aO', O, 4], ['aM', M, 3]].forEach(([n, a, k]) => g.setAttribute(n, new T.Float32BufferAttribute(a, k)));
    const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: o.fog !== false }); m.onBeforeCompile = (s) => { s.uniforms.uT = ut; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aF;attribute vec4 aO;attribute vec3 aM;uniform float uT;').replace('#include <begin_vertex>', 'vec3 transformed=position;{float q=uT*aM.y+aM.z,f=sin(uT*7.+aM.z*3.)*smoothstep(-.3,.6,sin(uT*.7+aM.z));transformed.y+=(aF>1.5?.55*f-.05:aF>.5?.3*f+.1:0.);transformed*=aM.x;float a=-q,co=cos(a),si=sin(a);transformed.xz=mat2(co,si,-si,co)*transformed.xz;transformed+=aO.xyz+vec3(cos(q)*aO.w,sin(q*1.3)*aO.w*.12,sin(q)*aO.w*.6);}'); }; m.customProgramCacheKey = () => 'birds';
    const q = new T.Mesh(g, m); q.frustumCulled = false; S.scene.add(q); return { mesh: q, tick(t) { ut.value = K.still ? 1 : t; } };
  }

  /* ---------- دخان أو غبار كرتوني بحد أسود: n كرة في نداءين ---------- p.add(x, y, z, { vy, vx, s المقاس, life }) */
  function puffs(K, S, n = 16, o = {}) {
    const { T } = K, g = new T.IcosahedronGeometry(.5, 2), a = new T.InstancedMesh(g, K.mat(o.c || '#FFFFFF'), n), b = o.ink === 0 ? null : new T.InstancedMesh(new T.IcosahedronGeometry(.57, 2), K.flat(K.INK, { side: T.BackSide }), n), L = [...Array(n)].map(() => ({ t: 9, life: 1 })), M = new T.Matrix4(), Z = new T.Matrix4().makeScale(0, 0, 0); let i = 0; [a, b].forEach((m) => { if (!m) return; m.frustumCulled = false; for (let k = 0; k < n; k++) m.setMatrixAt(k, Z); S.scene.add(m); });
    return { add(x, y, z, q = {}) { const p = L[i++ % n]; Object.assign(p, { x, y, z, vx: 0, vy: 1.5, vz: 0, s: 1, life: .85 }, q, { t: 0 }); }, tick(dt) { L.forEach((p, k) => { p.t += dt; const v = p.t / p.life; if (v >= 1) { a.setMatrixAt(k, Z); b && b.setMatrixAt(k, Z); return; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const s = p.s * (v < .6 ? .5 + v * 1.7 : 1.52 * (1 - v) / .4 + .02); M.makeScale(s, s, s).setPosition(p.x, p.y, p.z); a.setMatrixAt(k, M); b && b.setMatrixAt(k, M); }); a.instanceMatrix.needsUpdate = true; if (b) b.instanceMatrix.needsUpdate = true; } };
  }
  return { load, open, get, dye, far, bag, cloth, rope, birds, puffs };
})();
