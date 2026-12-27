/* =========================================================
   خبصة | قطع بلندر: يقرأ حزمة kits/<الاسم>.bin (تبنيها kits/<الاسم>.py) ويلبسها خامة المحرّك نفسها
   Kit.load('rijal') → Promise  يحمّل الحزمة مرة واحدة. لا يُطلب إلا عند دخول عالمها
   Kit.get(K, 'rijal') → Q أو null إن لم تصل أو فشلت، فيبني العالم شكله القديم
     Q.g.a0 … هندسة كل قطعة   Q.h.a0 ارتفاعها الأصلي   Q.mat الخامة الواحدة للجميع   Q.merge([{ g, m مصفوفة }]) يدمج البعيد الثابت
   ألوان الرؤوس فيها ظلال مخبوزة: لا تمرّر هذه القطع على K.bake ولا V.many، فهما يكتبان لون الخامة فوقها. لها V.kits في realm.js
   الحد الأسود جزء من القطعة (رؤوس لونها سالب)، فترسم القطعة وحدّها في نداء واحد.
   ========================================================= */
window.Kit = (() => {
  'use strict';
  const base = new URL('../kits/', document.currentScript.src).href, VER = 1, jobs = {}, packs = {};
  async function open(n) {
    const r = await fetch(`${base}${n}.bin?v=${VER}`); if (!r.ok) throw new Error(`${n} ${r.status}`);
    const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), L = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, L))), at = 4 + L;
    const u = URL.createObjectURL(new Blob([new Uint8Array(b, at + H.img[0], H.img[1])], { type: 'image/webp' })), img = new Image(); img.src = u; await img.decode(); URL.revokeObjectURL(u); return (packs[n] = { b, H, at, img });
  }
  const load = (n) => jobs[n] || (jobs[n] = open(n).catch((e) => { delete jobs[n]; throw e; }));
  const get = (K, n) => { const p = packs[n]; return p ? p.Q || (p.Q = build(K, p, n)) : null; };

  // نقش الأسطح على القطع (K.NQ في world3d.js): الطين للون الطين، والصخر للحجر الداكن، ولياسة خفيفة على جدران الجامعة. باقي الألوان ملساء
  const TINT = (l, k, lo, hi) => `{vec3 c=diffuseColor.rgb;float q=c.r/(c.g+.001),w=c.g/(c.b+.001);if(c.r>.05&&q>${lo}&&q<${hi}&&w>1.12)diffuseColor.rgb=nqW(c,${l},vLp,normalize(vLn),${k});}`;
  const SKIN = { dilam: TINT('5.', '.95', '1.2', '2.6'), rijal: TINT('6.', '.8', '1.1', '2.1'), imam: TINT('5.', '.8', '1.02', '2.2'), ahsa: TINT('6.', '.7', '1.3', '2.8') + TINT('5.', '.6', '1.04', '1.3') };
  function build(K, p, n) {
    const T = K.T, g = {}, h = {}, C = new T.Color(), attr = (a, k, z) => new T.BufferAttribute(a, k, !!z);
    Object.keys(p.H.p).forEach((id) => {
      const q = p.H.p[id]; let o = p.at + q.o; const rd = (A, c) => { const a = new A(p.b, o, c); o += Math.ceil(a.byteLength / 4) * 4; return a; }, ps = rd(Int16Array, q.v * 3), nr = rd(Int8Array, q.v * 3), cl = rd(Uint8Array, q.v * 3), uv = rd(Uint16Array, q.v * 2), ix = rd(Uint16Array, q.i), P = new Float32Array(ps.length), c = new Float32Array(cl.length);
      for (let i = 0; i < ps.length; i++) P[i] = ps[i] / 32767 * q.k;
      for (let i = 0; i < cl.length; i += 3) { if (cl[i] + cl[i + 1] + cl[i + 2]) { C.setRGB(cl[i] / 255, cl[i + 1] / 255, cl[i + 2] / 255, T.SRGBColorSpace); c[i] = C.r; c[i + 1] = C.g; c[i + 2] = C.b; } else c[i] = c[i + 1] = c[i + 2] = -1; }
      const e = new T.BufferGeometry(); e.setAttribute('position', attr(P, 3)); e.setAttribute('normal', attr(nr, 3, 1)); e.setAttribute('color', attr(c, 3)); e.setAttribute('uv', attr(uv, 2, 1)); e.setIndex(attr(ix, 1)); g[id] = e; h[id] = q.h;
    });
    const tex = new T.Texture(p.img); tex.colorSpace = T.SRGBColorSpace; tex.flipY = false; tex.anisotropy = 4; tex.needsUpdate = true;
    // خامة البيئة نفسها من world3d.js، ومعها اللوحة وحبر الحد. الظل من الوجه الأمامي حتى لا يرمي غلاف الحد ظله على القطعة
    const mat = K.mat('#ffffff', { vertexColors: true, name: 'kit-' + n }), was = mat.onBeforeCompile, ink = { value: new T.Color(K.INK) }; mat.map = tex; mat.shadowSide = 0; mat.userData.keep = true;
    mat.onBeforeCompile = (s) => { was(s); s.uniforms.uInk = ink; s.fragmentShader = s.fragmentShader.replace('/*kit*/', SKIN[n] || '').replace('#include <common>', '#include <common>\nuniform vec3 uInk;').replace('#include <opaque_fragment>', 'if(vColor.r<-.01)outgoingLight=uInk;\n#include <opaque_fragment>'); }; mat.customProgramCacheKey = () => 'envkit' + n;
    // دمج قطع ثابتة في هندسة واحدة مع حفظ ألوانها
    const merge = (list) => {
      const V = list.reduce((s, q) => s + q.g.attributes.position.count, 0), I = list.reduce((s, q) => s + q.g.index.count, 0), P = new Float32Array(V * 3), N = new Float32Array(V * 3), c = new Float32Array(V * 3), U = new Float32Array(V * 2), X = new Uint32Array(I), v = new T.Vector3(); let a = 0, b = 0;
      list.forEach((q) => { const G = q.g.attributes, n0 = G.position.count, nm = new T.Matrix4().copy(q.m).invert().transpose(); for (let i = 0; i < n0; i++) { v.fromBufferAttribute(G.position, i).applyMatrix4(q.m).toArray(P, (a + i) * 3); v.fromBufferAttribute(G.normal, i).transformDirection(nm).toArray(N, (a + i) * 3); c[(a + i) * 3] = G.color.getX(i); c[(a + i) * 3 + 1] = G.color.getY(i); c[(a + i) * 3 + 2] = G.color.getZ(i); U[(a + i) * 2] = G.uv.getX(i); U[(a + i) * 2 + 1] = G.uv.getY(i); } const x = q.g.index; for (let i = 0; i < x.count; i++) X[b + i] = x.getX(i) + a; a += n0; b += x.count; });
      const e = new T.BufferGeometry(); e.setAttribute('position', attr(P, 3)); e.setAttribute('normal', attr(N, 3)); e.setAttribute('color', attr(c, 3)); e.setAttribute('uv', attr(U, 2)); e.setIndex(attr(X, 1)); return e;
    };
    return { g, h, mat, merge };
  }
  return { load, get };
})();
