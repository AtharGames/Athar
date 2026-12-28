/* =========================================================
   خبصة | الشخصيات المجسّمة: كراتين حيّة. الأشكال والأغطية في karton-body.js، والخامة والبنّاء في karton.js، وهنا التركيب والحركة
   والوجوه والتعابير من cast.js. الوجه على الكرتون فقط، ولا وجه لذي روح.
   Heroes(K, G) تُستدعى من world3d.js وترجع { hero, hat, build, cloth, FX }
   تقنيات الرندر (toon مع إضافات خفيفة تناسب الجوال):
     تعتيم التلامس (AO في ألوان الرؤوس) · إضاءة الحواف (Fresnel) · نسيج إجرائي · لمعة المعدن · ضوء النار القريب (FX.fire)
   ========================================================= */
window.Heroes = (K, G) => {
  'use strict';
  const { T, C, still } = K, { LW, inkM, shadow } = G;
  const INK = K.INK, PI = Math.PI, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };

  /* ---------- الخامة ---------- */
  // تدرّج ظل ناعم الحواف: ثلاث درجات بينها انتقال قصير بدل القفزة الحادة
  const ramp = (() => { const n = 64, a = new Uint8Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1); a[i] = Math.round(255 * (.50 + .28 * ss(.40, .50, x) + .22 * ss(.70, .82, x))); } const t = new T.DataTexture(a, n, 1, T.RedFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; })();
  // إضاءة المشهد التي تحتاجها الخامة: نار حتى 4 مواضع (x, y, z, القوة) ولون الحافة. تبقى صفرًا في الألعاب التي لا نار فيها
  const FX = { fire: { value: new Float32Array(16) }, fc: { value: new T.Color('#FF9A3C') }, rim: { value: new T.Color('#FFF1CF') }, rk: { value: .34 }, gr: { value: 0 } }; // gr تدرّج لوني سينمائي للمشاهد التي تطلبه
  const NOI = 'float hN(vec3 p){p=fract(p*vec3(.1031,.1130,.1370));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}float nN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hN(i),hN(i+vec3(1,0,0)),f.x),mix(hN(i+vec3(0,1,0)),hN(i+vec3(1,1,0)),f.x),f.y),mix(mix(hN(i+vec3(0,0,1)),hN(i+vec3(1,0,1)),f.x),mix(hN(i+vec3(0,1,1)),hN(i+vec3(1,1,1)),f.x),f.y),f.z);}';
  // kind: 0 جلد، 1 قماش، 2 معدن، 3 جلد مدبوغ وخشب، 4 زرد (حلق درع)، 5 لفّات عمامة
  const patch = (m, kinds) => { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uFire: FX.fire, uFc: FX.fc, uRim: FX.rim, uRk: FX.rk, uGr: FX.gr }, kinds ? null : K.NQ.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${kinds ? 'attribute float kd;' : ''}varying float vKd;varying vec3 vOp,vWp${kinds ? '' : ',vLn'};`).replace('#include <shadowmap_vertex>', '#define shadowNormalBias shadowNormalBias*2.4\n#include <shadowmap_vertex>').replace('#include <begin_vertex>', `#include <begin_vertex>\nvKd=${kinds ? 'kd' : '1.'};vOp=position;${kinds ? '' : 'vLn=objectNormal;'}{vec4 w0=vec4(position,1.);\n#ifdef USE_INSTANCING\nw0=instanceMatrix*w0;\n#endif\nvWp=(modelMatrix*w0).xyz;}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vKd;varying vec3 vOp,vWp;uniform vec4 uFire[4];uniform vec3 uFc,uRim;uniform float uRk,uGr;${NOI}${kinds ? '' : 'varying vec3 vLn;' + K.NQ.fn}`).replace('#include <color_fragment>', `${kinds ? '#include <color_fragment>' : `float sk=0.;\n#define SKB 1.\n${K.NQ.col}diffuseColor.rgb=nqW(diffuseColor.rgb,sk,vOp,normalize(vLn),1.);`}
        ${kinds ? `if(vKd>.5&&vKd<1.5){float w=nN(vOp*vec3(9.,2.2,9.));diffuseColor.rgb*=.93+.14*w;diffuseColor.rgb*=.975+.05*step(.5,fract(vOp.y*26.+vOp.x*3.));}
        else if(vKd>4.5){float a=atan(vOp.x,vOp.z),w=fract(vOp.y*8.5+.32*sin(a*2.+.6)+.10*sin(a*5.));diffuseColor.rgb*=mix(.66,1.04,smoothstep(.0,.22,w))*(.95+.1*nN(vOp*vec3(9.,3.,9.)));}
        else if(vKd>3.5){vec2 q=vec2(atan(vOp.x,vOp.z)*7.5,vOp.y*15.);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-.5;float r=length(f*vec2(1.,1.15));diffuseColor.rgb*=mix(.62,1.18,smoothstep(.16,.3,r)*smoothstep(.56,.42,r));}
        else if(vKd>2.5)diffuseColor.rgb*=.90+.2*nN(vOp*13.);` : ''}`).replace('#include <opaque_fragment>', `{
        vec3 Vd=normalize(vViewPosition),Ln=vec3(0.,1.,0.),Lc=vec3(1.);
        #if NUM_DIR_LIGHTS>0
        Ln=directionalLights[0].direction;Lc=directionalLights[0].color/3.14159;
        #endif
        float d=dot(normal,Ln),fr=pow(1.-clamp(dot(normal,Vd),0.,1.),2.6);
        outgoingLight+=uRim*Lc*fr*(.35+.65*smoothstep(-.35,.6,d))*uRk*(.45+diffuseColor.rgb);
        ${kinds ? `if(vKd<1.5||vKd>4.5)outgoingLight+=diffuseColor.rgb*vec3(1.,.42,.22)*Lc*smoothstep(-.5,.0,d)*(1.-smoothstep(.0,.42,d))*(vKd<.5?.20:.09);
        if(vKd>1.5&&vKd<2.5||vKd>3.5&&vKd<4.5){vec3 h=normalize(Ln+Vd);float sp=pow(max(dot(normal,h),0.),vKd>3.5?18.:42.);outgoingLight+=Lc*smoothstep(.25,.6,sp)*(vKd>3.5?.22:.75);float up=reflect(-Vd,normal).y;outgoingLight*=mix(.80,1.16,smoothstep(-.35,.45,up));}` : ''}
        for(int i=0;i<4;i++){vec3 q=uFire[i].xyz-vWp;float L=dot(q,q);if(uFire[i].w>0.&&L<150.){vec3 n0=normalize((viewMatrix*vec4(normalize(q),0.)).xyz);float a=uFire[i].w/(1.+L*.11);float p=dot(normal,n0);outgoingLight+=diffuseColor.rgb*uFc*a*(smoothstep(-.25,.15,p)*.5+smoothstep(.3,.5,p)*.5+.12);}}
        if(uGr>0.){vec3 x=outgoingLight*1.02;x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);float l=dot(x,vec3(.3,.59,.11));x=mix(vec3(l),x,1.03)*mix(vec3(.93,.98,1.10),vec3(1.04,1.,.94),smoothstep(.05,.55,l));outgoingLight=mix(outgoingLight,x,uGr);}
        }
        #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'hero' + (kinds ? 1 : 0); return m; };
  const skinM = patch(new T.MeshToonMaterial({ color: '#fff', vertexColors: true, gradientMap: ramp }), true);
  // خامة مشهد: نفس إضاءة الحواف والنار لقطع البيئة. dress(مجموعة) تبدّل خامات toon فيها
  const scenes = {}; const sceneM = (o) => { const k = o.vertexColors + o.color.getHexString() + o.side; return scenes[k] || (scenes[k] = patch(new T.MeshToonMaterial({ color: o.color, vertexColors: o.vertexColors, side: o.side, gradientMap: ramp }), false)); };
  const dress = (g) => { g.traverse((m) => { if (m.isMesh && m.material.isMeshToonMaterial && !m.material.map && m.material !== skinM && !m.isInstancedMesh) m.material = sceneM(m.material); }); return g; };

  /* ---------- البنّاء: يجمع كل القطع في شبكتين (ملوّنة وحدّ أسود) ---------- */
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Eu = new T.Euler(), Qn = new T.Quaternion();
  const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(V(x, y, z), Qn.clone().setFromEuler(Eu.set(rx, ry, rz)), V(sx, sy, sz));
  // سطح من دالة (u,v) → نقطة. loop يغلق الدوران
  function surf(f, nu, nv, loop = false) { const P = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(...f(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); if (loop) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } } return g; }
  // قماش له سماكة، فيظهر حدّه من كل الجهات
  function slab(f, nu, nv, th = .04) { const g0 = surf(f, nu, nv), p = g0.attributes.position, n = g0.attributes.normal, W = nu + 1, N = W * (nv + 1), P = [], I = []; for (const s of [.5, -.5]) for (let i = 0; i < N; i++) P.push(p.getX(i) + n.getX(i) * th * s, p.getY(i) + n.getY(i) * th * s, p.getZ(i) + n.getZ(i) * th * s); const q = g0.index.array; for (let i = 0; i < q.length; i += 3) { I.push(q[i], q[i + 1], q[i + 2]); I.push(q[i] + N, q[i + 2] + N, q[i + 1] + N); }
    const e = (a, b) => I.push(a, a + N, b, b, a + N, b + N); for (let i = 0; i < nu; i++) { e(i, i + 1); e(nv * W + i + 1, nv * W + i); } for (let j = 0; j < nv; j++) { e((j + 1) * W, j * W); e(j * W + nu, (j + 1) * W + nu); }
    let vol = 0; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3; vol += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]); } if (vol < 0) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
  // جسم دوّار: pr = [[نصف القطر، الارتفاع], …]، f(الزاوية، الارتفاع) تموّج، zs تفلطح العمق
  const lathe = (pr, seg = 24, zs = 1, f = null) => { const n = pr.length - 1; return surf((u, v) => { const j = Math.min(n - 1, Math.floor(v * n + 1e-6)), k = v * n - j, a = u * 6.28318, y = mix(pr[j][1], pr[j + 1][1], k), r = mix(pr[j][0], pr[j + 1][0], k) * (f ? f(a, y) : 1); return [Math.sin(a) * r, y, Math.cos(a) * r * zs]; }, seg, n, true); };
  const tube = (pts, r, seg = 8, close = false) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p)), close), Math.max(8, pts.length * 3), r, seg, close);
  const ballG = (r, a = 18, b = 12) => new T.SphereGeometry(r, a, b), cylG = (a, b, h, n = 14) => new T.CylinderGeometry(a, b, h, n), limbG = (a, b, r1, r2, n = 10) => { const A = V(...a), D = V(...b).sub(A), L = D.length(), g = cylG(r2, r1, L, n); g.translate(0, L / 2, 0); g.applyMatrix4(new T.Matrix4().compose(A, new T.Quaternion().setFromUnitVectors(V(0, 1, 0), D.normalize()), V(1, 1, 1))); return g; };
  const X3 = new T.Vector3(), N3 = new T.Vector3(), cc = new T.Color();
  /* const b = build(ao)؛ b.add(شكل، لون، نوع، سماكة الحد، مصفوفة)؛ b.done()
     ao(x, y, z) معامل التعتيم. السماكة 0 = بلا حد */
  function build(ao = null) {
    const P = [], N = [], Q = [], D = [], I = [], hP = [], hI = [];
    const b = { add(g, col, kd = 1, l = LW * .8, m = null) { const p = g.attributes.position, n = g.attributes.normal, o = P.length / 3, h = hP.length / 3, nm = m ? new T.Matrix4().copy(m).invert().transpose() : null, flip = m && m.determinant() < 0; cc.set(col);
        for (let i = 0; i < p.count; i++) { X3.fromBufferAttribute(p, i); N3.fromBufferAttribute(n, i); if (m) { X3.applyMatrix4(m); N3.transformDirection(nm); } P.push(X3.x, X3.y, X3.z); N.push(N3.x, N3.y, N3.z); const k = ao ? ao(X3.x, X3.y, X3.z, kd) : 1; Q.push(cc.r * k, cc.g * k, cc.b * k); D.push(kd); if (l) hP.push(X3.x + N3.x * l, X3.y + N3.y * l, X3.z + N3.z * l); }
        const ix = g.index ? g.index.array : [...Array(p.count).keys()]; for (let i = 0; i < ix.length; i += 3) { const [a, c, d] = flip ? [ix[i], ix[i + 2], ix[i + 1]] : [ix[i], ix[i + 1], ix[i + 2]]; I.push(a + o, c + o, d + o); if (l) hI.push(a + h, c + h, d + h); } g.dispose(); return b; },
      done() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('kd', new T.Float32BufferAttribute(D, 1)); g.setIndex(I); const o = new T.Group(); o.add(shadow(new T.Mesh(g, skinM))); if (hP.length) { const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(hP, 3)); h.setIndex(hI); o.add(new T.Mesh(h, inkM)); } return o; } };
    return b;
  }

  /* ---------- الشخصية ----------
     شبكة واحدة ونداء رسم واحد: العظام (الجسم والأطراف والقطع الحرة) كائنات عادية تحرّكها اللعبة أو tick، وتُجمع مصفوفاتها قبل الرسم */
  const Z = Karton(K, { surf, lathe, tube, ballG, cylG, limbG, M, ramp, FX, LW, NOI }), B = KartonBody(Z), O3 = T.Object3D, ONE = new T.Matrix4(), TM = new T.Matrix4(), NONE = new T.Matrix4().makeScale(0, 0, 0);
  // نابض: يلحق الهدف ويتجاوزه ثم يهدأ. k الشدة، z التخميد
  const spring = (k, z) => ({ x: 0, v: 0, k, z }), go = (s, to, dt) => { const n = Math.max(1, Math.ceil(dt / .017)), h = dt / n; for (let i = 0; i < n; i++) { s.v += ((to - s.x) * s.k - s.v * s.z) * h; s.x += s.v * h; } return s.x; };
  const OPEN = { idle: 1, sly: 1, shock: 1, angry: 1, think: 1, wink: 1 }, POSE = ['uy', 'rx', 'ry', 'rz', 'sy', 'lx', 'ly', 'lz', 'ax', 'ay', 'az', 'Lx', 'Rx', 'Ly', 'Ry', 'Lz', 'Rz'];
  // حركات انتظار تخص كل شكل، ومعها حركات عامة
  const GES = { wing: ['flap', 'look', 'hop'], env: ['tap', 'flap', 'look'], cup: ['pop', 'look', 'sway'], milk: ['slosh', 'look', 'hop'], bag: ['peek', 'look', 'sway'], tube: ['spin', 'look', 'tap'], gift: ['shake', 'flap', 'hop'], date: ['proud', 'look', 'sway'], tissue: ['sneeze', 'look', 'sway'], fan: ['shiver', 'look', 'proud'], rocket: ['lift', 'look', 'shake'], boat: ['rock', 'look', 'rock'], fort: ['proud', 'look', 'tap'], stack: ['wob', 'look', 'wob'], robot: ['beep', 'look', 'beep'] }, LEN = { flap: 1, look: 1.9, hop: .7, tap: 1.3, pop: 1, sway: 1.6, slosh: 1.4, peek: 1.1, spin: .9, shake: .9, proud: 1.2, sneeze: 1.5, shiver: 1.1, lift: 1.3, rock: 1.8, wob: 1.6, beep: 1.6 };

  // o.hat غطاء بدل غطائه (5 قبعة شرطي)، o.stick عصا إسفنج بيده
  function hero(av = '00', o = {}) {
    const R = B.make(av, o), I = R.I, kd = I.k, mk = R.mk, { m, U, depth } = Z.mat(), g = new T.Group(), up = new T.Group(), body = new O3(), face = new O3(), mk3 = (x, y) => { const p = new T.Group(); p.position.set(x, y, 0); return p; };
    const lg = I.leg || .24, al = mk3(-I.arm[0], I.arm[1]), ar = mk3(I.arm[0], I.arm[1]), Lf = mk3(-lg, .48), Rt = mk3(lg, .48), X = I.X.map((p) => { const q = new T.Group(); q.position.set(p[0], p[1], p[2]); q.userData.p = p.slice(0, 3); q.rotation.order = 'YXZ'; return q; }), fz = I.face.F('F', 0, I.face.y, 0)[2];
    face.position.set(0, I.face.y, fz); up.add(body, face, al, ar); I.X.forEach((p, i) => { const par = p[3] ? X[p[3] - Z.X1] : up; if (p[3]) { const a = I.X[p[3] - Z.X1]; X[i].position.set(p[0] - a[0], p[1] - a[1], p[2] - a[2]); X[i].userData.p = X[i].position.toArray(); } par.add(X[i]); });
    const mesh = new T.Mesh(R.geo, m); mesh.castShadow = mesh.receiveShadow = true; mesh.customDepthMaterial = depth; const nT = R.geo.userData.n; mesh.onBeforeShadow = (a, b, c, d, q) => q.setDrawRange(0, nT); mesh.onAfterShadow = (a, b, c, d, q) => q.setDrawRange(0, Infinity);
    g.add(up, Lf, Rt, mesh);
    // مصفوفات العظام، مرة كل إطار بعد أن تستقر كل المواضع
    const BN = [up, al, ar, Lf, Rt, ...X], rel = BN.map(() => new T.Matrix4()), ub = U.uB.value, par = BN.map((q) => BN.indexOf(q.parent)); for (let i = 0; i < Z.NB; i++) ONE.toArray(ub, i * 16);
    const um = mesh.updateMatrixWorld; mesh.updateMatrixWorld = function (f) { um.call(mesh, f); for (let i = 0; i < BN.length; i++) { if (par[i] < 0) rel[i].copy(BN[i].matrix); else rel[i].multiplyMatrices(rel[par[i]], BN[i].matrix); (BN[i].visible ? rel[i] : NONE).toArray(ub, i * 16); } };
    if (o.stick) { const b = build(); b.add(cylG(.1, .1, .34, 8), INK, 3, 0); b.add(cylG(.17, .15, .95, 14), C.yel, 1, LW * .74, M(0, .6, 0)); [.42, .8].forEach((y) => b.add(cylG(.178, .178, .1, 14), C.red, 1, 0, M(0, y, 0))); const s = b.done(); s.position.set(0, -.46, .1); s.rotation.x = 1.25; ar.add(s); }

    /* ---------- الحركة ---------- */
    let an = 'idle', t0 = 0, now = 0, md = '', seen = 0, ph = Math.random() * 6, S = ph, tq = 0, run = 0, spin = 0, blink = 1 + Math.random() * 4, ges = '', gt = 0, gn = 2 + Math.random() * 5, glx = 0, gly = 0, gln = 0, x0 = 0, y0 = 0, z0 = 0, w0 = 0, vf = 0, vs = 0, vy = 0, yr = 0, af = 0, joy = R.k % 4;
    const cur = {}, from = {}, P = {}; POSE.forEach((k) => { cur[k] = from[k] = k === 'sy' ? 1 : k === 'Ly' || k === 'Ry' ? .48 : 0; });
    const sq = spring(260, 15), px = spring(120, 13), rz = spring(110, 11), fl = spring(150, 8), sx = spring(70, 6.5), sz = spring(70, 6.5), s2x = spring(38, 5), s2z = spring(38, 5), lf = spring(170, 9), ex = spring(160, 22), ey = spring(160, 22), LK = U.uLk.value, tn = U.uTn.value;
    g.mood = (v) => { if (md !== v) { const was = md; md = v; const ft = Z.faceTex(v, mk), put = () => { if (md === v) U.uFc2.value = ft; }; if (!U.uFc2.value || !ft.userData.left) put(); else ft.userData.wait.push(put); /* الوجه السابق يبقى حتى يُحمّل الجديد */ if (was && !still) { if (v === 'shock') { sq.v += 3.4; fl.v += 9; lf.v += 3; } else if (v === 'happy') { sq.v -= 2.4; fl.v += 6; } else if (v === 'angry') sq.v -= 1.6; else if (v === 'dizzy') sz.v += 4; } } return g; }; g.mood('idle');
    g.anim = (a) => { if (an !== a) { an = a; t0 = now; ges = ''; POSE.forEach((k) => { from[k] = cur[k]; }); if (a === 'cheer') joy = (joy + 1) % 4; } return g; };
    // تجميد على شكل حجر أو لون آخر: g.tint('#AEB9BE') ثم g.tint(null)
    g.tint = (c, a = .92) => { if (c) { const q = new T.Color(c); tn[0] = q.r; tn[1] = q.g; tn[2] = q.b; tn[3] = a; } else tn[3] = 0; return g; };
    g.arm = ar; g.top = R.ht ? I.H.y + .5 : I.top; g.parts = { up, al, ar, L: Lf, R: Rt, cape: null, face, body, mesh, x: X, form: { fy: I.face.y, fz, fs: I.face.s, w: I.H.w, d: I.H.d, top: g.top, arm: I.arm, kind: kd } };
    const rest = (q, dx = 0, dy = 0, dz = 0) => { const p = q.userData.p; q.position.set(p[0] + dx, p[1] + dy, p[2] + dz); };
    const [XA, XB] = X;

    // الوضعية المطلوبة لكل حركة، في P
    function pose(e) { const s = S, sn = Math.sin(s), q = P; q.uy = q.rx = q.ry = q.rz = q.lx = q.ly = q.ax = q.ay = q.Lx = q.Rx = q.Lz = q.Rz = 0; q.sy = 1; q.lz = -.34; q.az = .34; let ly = .48, ry = .48;
      if (an === 'run') { const a = Math.abs(sn), k = .75 + .25 * Math.min(1.3, run); q.Lx = sn * .98 * k; q.Rx = -q.Lx; ly += Math.max(0, Math.cos(s)) * .09; ry += Math.max(0, -Math.cos(s)) * .09; q.uy = a * .13 * k; q.sy = 1 - .055 * Math.cos(2 * s); q.rx = .11; q.rz = sn * .075; q.ry = sn * .15; q.lx = -sn * 1.05; q.ax = sn * 1.05; q.lz = -.42 - a * .14; q.az = .42 + a * .14; }
      else if (an === 'cheer') { const w = s * .55, a = Math.abs(Math.sin(w)), n = Math.floor(w / PI), g0 = Math.pow(1 - a, 4), f = joy; let h = .45; q.lz = -2.6 - sn * .28; q.az = 2.6 + sn * .28;
        if (f === 1) { if (n % 2) q.ry = ss(0, 1, w / PI - n) * 6.28318; } else if (f === 2) { h = .24; q.rz = Math.sin(w) * .24; q.lz = -1.5 - Math.max(0, Math.sin(w)) * 1.3; q.az = 1.5 + Math.max(0, -Math.sin(w)) * 1.3; q.ry = Math.sin(w) * .3; } else if (f === 3) { h = n % 3 === 2 ? .8 : .22; q.lz = n % 3 === 2 ? -2.7 : -1.1 - a; q.az = -q.lz; }
        q.uy = a * h; q.sy = 1 - .17 * g0 + .07 * a; ly = ry = .48 + q.uy; q.Lx = -.45 * a; q.Rx = .3 * a; q.Lz = -.22 * a; q.Rz = .22 * a; }
      else if (an === 'swing') { const u = Math.min(1, e / .3), b = u < .35 ? u / .35 : 1; q.ax = u < .35 ? -2.7 * b : -2.7 + 3.1 * ((u - .35) / .65); q.ry = .5 - u * .95; q.lx = -.5; q.Lx = -.5; q.Rx = .5; q.sy = u < .35 ? 1 - .10 * b : 1.05; q.rx = u < .35 ? -.10 * b : .16; if (e > .42) { an = 'idle'; t0 = now; POSE.forEach((k) => { from[k] = cur[k]; }); } }
      else if (an === 'ice') { q.lx = -.6; q.lz = -1.9; q.ax = -1.4; q.az = 1.2; q.Lx = -.6; q.Rx = .5; }
      else if (an === 'wave') { q.az = 2.5 + sn * .42; q.lz = -.62; q.rz = -.06 + Math.sin(s * .5) * .035; q.sy = 1 + Math.sin(s) * .018; q.uy = Math.abs(Math.sin(s * .5)) * .04; ly = ry = .48; }
      else if (an === 'fall') { const w = s * 1.6; q.rz = Math.sin(w) * .32; q.ry = Math.sin(w * .5) * .35; q.lz = -2.1 + Math.sin(w * 1.3) * .5; q.az = 2.1 + Math.cos(w * 1.1) * .5; q.lx = Math.cos(w) * .5; q.ax = Math.sin(w) * .5; q.Lx = Math.sin(w); q.Rx = -q.Lx; q.Lz = -.25; q.Rz = .25; q.sy = 1 + Math.sin(w * 2) * .05; }
      else { const zz = md === 'sleep', b = Math.sin(now * (zz ? 1.5 : 2.7) + ph) * (zz ? .035 : .022); q.sy = 1 + b; q.lz = -.34 - b * 1.4; q.az = .34 + b * 1.4; q.rz = Math.sin(now * .9 + ph) * .018; if (zz) { q.rx = .10; q.lz = -.16; q.az = .16; } if (md === 'dizzy') { q.rz += Math.sin(now * 3.1) * .13; q.rx += Math.cos(now * 3.1) * .09; q.lz = -.6; q.az = .6; } if (kd === 'boat') { q.rz += Math.sin(now * 1.7 + ph) * .045; q.uy += .02 + Math.sin(now * 2.2 + ph) * .02; }
        if (ges) { const L = LEN[ges], u = cl((now - gt) / L), w = Math.sin(u * PI); if (u >= 1) ges = ''; // حركات الانتظار
          else if (ges === 'look') { const k = u < .5 ? 1 : -1; q.ry = k * .42 * Math.sin(Math.min(1, (u < .5 ? u : u - .5) * 2.6) * PI / 1.0 * .5) * (u > .9 ? (1 - u) * 10 : 1); glx = k * .8; gln = now + .3; }
          else if (ges === 'hop') { const j = Math.sin(cl((u - .25) / .75) * PI); q.uy = j * .22; q.sy *= u < .25 ? 1 - .14 * Math.sin(u * 4 * PI / 1) : 1 + .05 * j; ly = ry = .48 + q.uy; q.lz -= j * .8; q.az += j * .8; }
          else if (ges === 'tap') { ry += Math.max(0, Math.sin(u * 25)) * .07; q.Rx = -Math.max(0, Math.sin(u * 25)) * .35; q.lz = -.75; q.az = .75; q.lx = q.ax = -.25; q.rz = .05 * w; }
          else if (ges === 'sway') { q.rz += Math.sin(u * 12.566) * .09 * w; q.lz -= .2 * w; q.az += .2 * w; }
          else if (ges === 'flap') { q.uy = Math.max(0, Math.sin(u * 12.566)) * .06; q.lz -= .5 * w; q.az += .5 * w; }
          else if (ges === 'pop') { if (u < .3) q.sy *= 1 - .12 * Math.sin(u / .3 * PI); }
          else if (ges === 'slosh') { q.rz += Math.sin(u * 14) * .10 * (1 - u); q.sy *= 1 + Math.cos(u * 14) * .04 * (1 - u); }
          else if (ges === 'peek') { q.sy *= 1 - .08 * w; q.rx = .06 * w; }
          else if (ges === 'spin') { q.ry = ss(0, 1, u) * 6.28318; q.uy = w * .16; ly = ry = .48 + q.uy; q.lz -= .9 * w; q.az += .9 * w; }
          else if (ges === 'shake' || ges === 'shiver') { q.rz += Math.sin(u * 52) * .045 * w; q.ry += Math.sin(u * 47) * .06 * w; if (ges === 'shiver') { q.lx = q.ax = -.9 * w; q.lz = -.05; q.az = .05; } }
          else if (ges === 'proud') { q.rx = -.10 * w; q.sy *= 1 + .06 * w; q.lz = mix(-.34, -.85, w); q.az = -q.lz; }
          else if (ges === 'sneeze') { const a = ss(0, .55, u), b = u > .6 ? Math.exp(-(u - .6) * 9) : 0; q.rx = -.20 * a * (u < .6 ? 1 : 0) + .42 * b; q.sy *= 1 + .08 * a * (u < .6 ? 1 : 0) - .14 * b; if (u > .58 && u < .64) { sx.v += 1.6; lf.v += 2.2; } }
          else if (ges === 'lift') { q.uy = w * .30 + Math.sin(u * 40) * .012 * w; ly = ry = .48 + q.uy; q.lz -= .6 * w; q.az += .6 * w; q.Lx = q.Rx = .3 * w; }
          else if (ges === 'rock') { q.rz += Math.sin(u * 12.566) * .13 * w; q.uy = Math.abs(Math.sin(u * 12.566)) * .05 * w; }
          else if (ges === 'wob') { if (u < .06) { sz.v += 3; s2z.v += 5; } q.lz -= 1.1 * w; q.az += 1.1 * w; q.rz += Math.sin(u * 17) * .05 * (1 - u); }
          else if (ges === 'beep') { const k = Math.floor(u * 5); q.ay = 0; q.ly = 0; q.ax = k % 2 ? -1.2 : 0; q.lx = k % 2 ? 0 : -1.2; } } }
      q.Ly = ly; q.Ry = ry; }

    g.tick = (t) => { const dt = Math.min(.1, Math.max(0, t - now)); now = t; let e = Math.max(0, t - t0);
      if (still) { up.position.y = 0; up.rotation.set(0, 0, 0); up.scale.set(1, 1, 1); Lf.rotation.set(0, 0, 0); Rt.rotation.set(0, 0, 0); Lf.position.y = Rt.position.y = .48; const a = an === 'cheer' ? 2.5 : an === 'fall' ? 1.9 : .34; al.rotation.set(0, 0, an === 'wave' ? -.34 : -a); ar.rotation.set(0, 0, an === 'wave' ? 2.5 : a); if (kd === 'rocket') XA.scale.setScalar(.001); return g; }
      // سرعته الحقيقية في المشهد، فيميل ويتمدد من نفسه في كل لعبة
      const E = g.matrixWorld.elements, wk = Math.hypot(E[0], E[1], E[2]) || 1, X1 = E[12], Y1 = E[13], Z1 = E[14], W1 = Math.atan2(E[8], E[10]);
      if (dt > 0) { let a = 0, b = 0, c = 0, w = 0; if (seen > 1) { a = (X1 - x0) / wk; b = (Y1 - y0) / wk; c = (Z1 - z0) / wk; w = Math.atan2(Math.sin(W1 - w0), Math.cos(W1 - w0)); if (Math.hypot(a, b, c) > 1.3) a = b = c = w = 0; } else seen++; x0 = X1; y0 = Y1; z0 = Z1; w0 = W1; const k = Math.min(1, dt * 11), si = Math.sin(W1), co = Math.cos(W1), f = cl((a * si + c * co) / dt, -14, 14), l = cl((a * co - c * si) / dt, -10, 10), v = cl(b / dt, -22, 22), was = vf, wv = vy; vf += (f - vf) * k; vs += (l - vs) * k; yr += (cl(w / dt, -9, 9) - yr) * k; af += (cl((vf - was) / dt, -60, 60) - af) * k; vy += (v - vy) * Math.min(1, dt * 20);
        if (wv < -2.4 && vy > wv * .45) { const h = Math.min(1, -wv / 12); sq.v -= 7 * h; fl.v -= 14 * h; lf.v += 5 * h; vy = 0; } } // هبوط
      const sp = Math.min(9, Math.hypot(vf, vs)), mv = Math.max(sp / 5, an === 'run' ? .85 : an === 'fall' ? .8 : an === 'cheer' ? .5 : 0); run += (mv - run) * Math.min(1, dt * 6); ph += 0; S += dt * (an === 'run' ? 8.6 + Math.min(6, sp * .8) : 11);
      if (an === 'idle' && !ges && sp < .8 && md !== 'sleep' && md !== 'dizzy' && t > gn) { const l = GES[kd] || ['look']; ges = l[Math.random() * l.length | 0]; gt = t; gn = t + LEN[ges] + 2.5 + Math.random() * 5; }
      pose(e); if (e < .16 && dt >= 0) { const k = ss(0, .16, e); POSE.forEach((n) => { cur[n] = mix(from[n], P[n], k); }); } else POSE.forEach((n) => { cur[n] = P[n]; });
      const c = cur, air = cl(vy * .022, -.10, .16); go(sq, Math.abs(air), dt); go(px, cl(vf * .012, -.05, .10) + cl(-af * .006, -.16, .16) * -1, dt); go(rz, cl(-yr * (.02 + sp * .010) - vs * .012, -.22, .22), dt);
      const sy = cl(c.sy + sq.x, .66, 1.4), sw = 1 / Math.sqrt(sy); up.position.y = c.uy; up.rotation.set(c.rx + px.x, c.ry, c.rz + rz.x); up.scale.set(sw, sy, sw); al.rotation.set(c.lx, c.ly, c.lz - Math.max(0, -vy) * .05); ar.rotation.set(c.ax, c.ay, c.az + Math.max(0, -vy) * .05); Lf.rotation.set(c.Lx, 0, c.Lz); Rt.rotation.set(c.Rx, 0, c.Rz); Lf.position.y = c.Ly; Rt.position.y = c.Ry;
      extras(t, dt, sp); eyes(t, dt); return g; };

    // الأجنحة والمنديل والشراع والكومة: نوابض تتأخر عن الجسم ثم تهدأ
    function extras(t, dt, sp) { const beat = Math.sin(S * 2), zz = md === 'sleep', c = cur; go(fl, (zz ? -.42 : md === 'dizzy' ? -.25 : .02 * Math.sin(t * 2.1 + ph)) + run * .20 * beat + cl(-vy * .06, -.3, .7) + (ges === 'flap' ? Math.sin((now - gt) * 25) * .42 : 0) + (an === 'fall' ? .35 : 0), dt);
      go(sx, -cl(vf * .055, -.35, .55) - run * .05 - c.rx * .4 + run * .06 * beat, dt); go(sz, cl(vs * .05 + yr * .055, -.5, .5) - c.rz * .7 + Math.sin(t * 1.6 + ph) * .025, dt); go(s2x, sx.x * 1.5, dt); go(s2z, sz.x * 1.5, dt); go(lf, cl(-vy * .012, -.02, .2) + (an === 'run' ? .035 * Math.max(0, beat) : an === 'cheer' ? .05 : 0) + (ges === 'pop' && now - gt > .28 && now - gt < .5 ? .5 : ges === 'peek' ? .16 * Math.sin(cl((now - gt) / 1.1) * PI) : 0), dt); if (lf.x < 0) { lf.x = 0; lf.v = Math.abs(lf.v) * .3; }
      if (!XA) return; const A = XA.rotation, D = XB && XB.rotation, fx = cl(fl.x, -.75, 1.0);
      if (kd === 'wing') { A.z = -fx; D.z = fx; }
      else if (kd === 'gift') { A.z = -fx * .55 + sz.x * .5; D.z = fx * .55 + sz.x * .5; A.x = D.x = sx.x * .5; }
      else if (kd === 'env') A.x = -Math.max(0, .03 + Math.abs(fx) * .75 + run * .12);
      else if (kd === 'cup') { rest(XA, 0, lf.x * .8); A.z = lf.v * .012 + sz.x * .1; A.x = -lf.x * .5; if (XB) { rest(XB, 0, lf.x * .8); D.x = sx.x * 1.2; D.z = sz.x + Math.sin(t * 2.3 + ph) * .10; XB.scale.y = 1 + .10 * Math.sin(t * 3.1 + ph); } }
      else if (kd === 'milk') { rest(XA, 0, lf.x * .25, lf.x * .2); A.y = sz.x * 2; }
      else if (kd === 'bag') { rest(XA, 0, lf.x * .9); A.x = sx.x * .35; A.z = sz.x * .6; if (XB) { rest(XB, 0, lf.x * .6); D.x = s2x.x * .6; D.z = s2z.x * .9; } }
      else if (kd === 'tube') { rest(XA, 0, lf.x * 1.1); A.y = s2z.x * 1.4; A.x = sx.x * .22; A.z = sz.x * .22; }
      else if (kd === 'date') { A.x = sx.x * .9 - Math.abs(fx) * .12; A.z = sz.x * .9; }
      else if (kd === 'tissue') { const w = Math.sin(t * 15 + ph) * .10 * Math.min(1, run); A.x = sx.x * 1.15 + w; A.z = sz.x * 1.1 + Math.sin(t * 2.1 + ph) * .05; D.x = s2x.x * .9 - w; D.z = s2z.x + Math.sin(t * 1.7 + ph + 1) * .06; XA.scale.y = 1 + cl(-vy * .03, -.25, .45) + lf.x * 1.2; XB.scale.y = 1 + cl(-vy * .03, -.25, .45) + lf.x * .9; A.y = Math.sin(t * 1.3 + ph) * .12; }
      else if (kd === 'fan') { spin += ((zz ? 0 : md === 'dizzy' ? 2 : 6 + run * 15 + (an === 'cheer' ? 10 : 0)) - spin) * Math.min(1, dt * 2); A.z -= spin * dt; if (XB) D.x = -(.10 + spin * .024) - Math.sin(t * 13 + ph) * .07 * Math.min(1, spin / 6); }
      else if (kd === 'rocket') { const h = cl(.02 + run * .75 + Math.max(0, vy) * .09 + (an === 'cheer' ? c.uy * 2 : 0) + (ges === 'lift' ? Math.sin(cl((now - gt) / 1.3) * PI) * 1.3 : 0), .02, 1.5) * (zz ? 0 : 1) + .001, w = 1 + .16 * Math.sin(t * 41); XA.scale.set(.5 + .5 * Math.min(1, h), h * w, .5 + .5 * Math.min(1, h)); A.x = -sx.x * .8; }
      else if (kd === 'boat') { A.y = sz.x * 1.1 + Math.sin(t * 1.4 + ph) * .07; A.x = sx.x * .15; if (XB) { D.z = Math.sin(t * 1.9 + ph) * .025 - c.rz * .3; D.x = Math.sin(t * 1.5 + ph) * .03 + beat * run * .025; } }
      else if (kd === 'fort') { A.y = s2z.x * 1.4 + Math.sin(t * (3 + run * 7) + ph) * .22 + sx.x * 1.6; A.x = 0; }
      else if (kd === 'stack') { if (R.ht === 16 || R.ht === 20) return; A.z = sz.x * .6; A.x = sx.x * .42; A.y = Math.sin(t * .8 + ph) * .03 + yr * .02; rest(XA, 0, lf.x * .35); D.z = s2z.x * .85; D.x = s2x.x * .6; D.y = -A.y * 2 - s2z.x * .4; rest(XB, 0, lf.x * .8); al.position.y = I.arm[1] + lf.x * .35; ar.position.y = al.position.y; }
      else if (kd === 'robot') { if (R.ht === 16 || R.ht === 20) return; let y = ex.x * 5; if (ges === 'beep') y = [.45, -.45, .3, -.3, 0][Math.min(4, Math.floor((now - gt) / 1.6 * 5))]; A.y += (cl(y, -.5, .5) - A.y) * Math.min(1, dt * 16); A.z = sz.x * .45; A.x = sx.x * .3 - c.rx * .3; rest(XA, 0, lf.x * .4); if (XB) { D.x = s2x.x * 1.1; D.z = s2z.x * 1.3 + Math.sin(t * 9 + ph) * .04; } } }

    // نظرة نحو اتجاه الحركة ولفتات، ورمش
    function eyes(t, dt) { if (t > gln) { const r = Math.random(); glx = r < .55 ? 0 : (Math.random() - .5) * 2; gly = r < .55 ? 0 : (Math.random() - .5) * 1.2; gln = t + .8 + Math.random() * 2.4; } const calm = an === 'idle' || an === 'wave', kx = md === 'think' ? .6 : 0; go(ex, cl(vs * .012 + yr * .022, -.055, .055) + (calm ? glx * .034 : 0) + kx * .03, dt); go(ey, (an === 'cheer' ? .02 : an === 'fall' ? .03 : vf > 1 ? -.008 : 0) + cl(vy * .006, -.04, .04) + (calm ? gly * .022 : 0) + kx * .04, dt); LK[0] = cl(ex.x, -.07, .07); LK[1] = cl(ey.x, -.06, .06); LK[3] = 0;
      if (md === 'dizzy') { LK[0] = Math.cos(t * 5) * .03; LK[1] = Math.sin(t * 5) * .035; LK[3] = Math.sin(t * 3.4) * .22; }
      blink -= dt; LK[2] = blink > 0 || !OPEN[md] ? 1 : Math.max(.05, Math.abs(1 + blink / .075)); if (blink < -.15) blink = Math.random() < .2 ? .12 : 1.6 + Math.random() * 4.2; }
    return g;
  }

  /* K.hat(رقم الغطاء, { w, d عرض الرأس وعمقه, drop طول تدلّي الشماغ, round رأس مستدير, c لون الشخصية }) غطاء وحده، والأصل أعلى الرأس */
  function hat(n, o) { const g = B.hat(n, o), { m, U, depth } = Z.mat(), h = new T.Mesh(g, m), G2 = new T.Group(), nT = g.userData.n; for (let i = 0; i < Z.NB; i++) ONE.toArray(U.uB.value, i * 16); h.castShadow = true; h.customDepthMaterial = depth; h.onBeforeShadow = (a, b, c, d, q) => q.setDrawRange(0, nT); h.onAfterShadow = (a, b, c, d, q) => q.setDrawRange(0, Infinity); G2.add(h); return G2; }
  return { hero, hat, build, surf, slab, lathe, tube, limbG, ballG, cylG, M4: M, dress, patch, ramp, FX, NAMES: Cast.NAMES, KB: B };
};
