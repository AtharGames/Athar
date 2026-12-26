/* =========================================================
   خبصة | الشخصيات المجسّمة: ثمانية فرسان ورحّالة من عالم الجزيرة القديم، بأسلوب رسم سلسلة الغزوات
   (ثوب وعباءة وعمامة وخوذة) مع الوجوه والتعابير من cast.js. رسوم أصلية من خيالنا، لا تمثّل أحدًا.
   Heroes(K, G) تُستدعى من world3d.js وترجع { hero, hat, build, cloth, FX }
   تقنيات الرندر المستعملة في خامة الشخصية (toon مع إضافات خفيفة تناسب الجوال):
     تعتيم التلامس (AO في ألوان الرؤوس) · إضاءة الحواف (Fresnel) · نفاذ الضوء في القماش والجلد (SSS)
     · نسيج القماش وحلق الدرع إجرائيًا · لمعة المعدن · ضوء النار القريب (FX.fire)
   ========================================================= */
window.Heroes = (K, G) => {
  'use strict';
  const { T, C, INK, still, at, mat } = K, { LW, inkM, shadow, faceTex } = G;
  const LEA = '#8E5B35', LEA2 = '#5E3B24', STEEL = '#B9C4CE', STEEL2 = '#8996A3', GOLD = '#EDBB45', WOOL = '#FFF7E6', ROPE = '#D9B778', STRAW = '#EBCB7C', HAIR = '#3A291C', PANT = '#6B4A34';
  const { SKIN, NAMES, ABA, ABA2 } = Cast;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };

  /* ---------- الخامة ---------- */
  // تدرّج ظل ناعم الحواف: ثلاث درجات بينها انتقال قصير بدل القفزة الحادة
  const ramp = (() => { const n = 64, a = new Uint8Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1); a[i] = Math.round(255 * (.50 + .28 * ss(.40, .50, x) + .22 * ss(.70, .82, x))); } const t = new T.DataTexture(a, n, 1, T.RedFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; })();
  // إضاءة المشهد التي تحتاجها الخامة: نار حتى 4 مواضع (x, y, z, القوة) ولون الحافة. تبقى صفرًا في الألعاب التي لا نار فيها
  const FX = { fire: { value: new Float32Array(16) }, fc: { value: new T.Color('#FF9A3C') }, rim: { value: new T.Color('#FFF1CF') }, rk: { value: .34 }, gr: { value: 0 } }; // gr تدرّج لوني سينمائي للمشاهد التي تطلبه
  const NOI = 'float hN(vec3 p){p=fract(p*vec3(.1031,.1130,.1370));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}float nN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hN(i),hN(i+vec3(1,0,0)),f.x),mix(hN(i+vec3(0,1,0)),hN(i+vec3(1,1,0)),f.x),f.y),mix(mix(hN(i+vec3(0,0,1)),hN(i+vec3(1,0,1)),f.x),mix(hN(i+vec3(0,1,1)),hN(i+vec3(1,1,1)),f.x),f.y),f.z);}';
  // kind: 0 جلد، 1 قماش، 2 معدن، 3 جلد مدبوغ وخشب، 4 زرد (حلق درع)، 5 لفّات عمامة
  const patch = (m, kinds) => { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uFire: FX.fire, uFc: FX.fc, uRim: FX.rim, uRk: FX.rk, uGr: FX.gr }, kinds ? null : K.NQ.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${kinds ? 'attribute float kd;' : ''}varying float vKd;varying vec3 vOp,vWp${kinds ? '' : ',vLn'};`).replace('#include <shadowmap_vertex>', '#define shadowNormalBias shadowNormalBias*2.4\n#include <shadowmap_vertex>').replace('#include <begin_vertex>', `#include <begin_vertex>\nvKd=${kinds ? 'kd' : '1.'};vOp=position;${kinds ? '' : 'vLn=objectNormal;'}{vec4 w0=vec4(position,1.);\n#ifdef USE_INSTANCING\nw0=instanceMatrix*w0;\n#endif\nvWp=(modelMatrix*w0).xyz;}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vKd;varying vec3 vOp,vWp;uniform vec4 uFire[4];uniform vec3 uFc,uRim;uniform float uRk,uGr;${NOI}${kinds ? '' : 'varying vec3 vLn;' + K.NQ.fn}`).replace('#include <color_fragment>', `${kinds ? '#include <color_fragment>' : `float sk=0.;\n#define SKB 1.\n${K.NQ.col}diffuseColor.rgb=nqW(diffuseColor.rgb,sk,vOp,normalize(vLn),.62);`}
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

  /* ---------- الشخصية ---------- */
  const HY = 1.5, HR = .47;                                    // مركز الرأس ونصف قطره
  // مقاسات كل شكل: w عرض الثوب، belly كرش، sh الكتف
  const FORM = [{ w: 1, sh: .43 }, { w: .88, sh: .38 }, { w: .94, sh: .4 }, { w: .98, sh: .42 }, { w: 1.14, sh: .57, belly: 1 }, { w: 1.14, sh: .49 }, { w: 1.02, sh: .43 }, { w: .9, sh: .39 }, { w: 1, sh: .39 }];
  const aoBody = (x, y, z, k) => mix(.66, 1, ss(.22, .95, y)) * (y > .96 && y < 1.2 ? mix(1, .74, ss(.42, .1, Math.hypot(x, z)) * ss(1, 1.14, y)) : 1);
  const aoHead = (x, y, z) => mix(.8, 1, ss(HY - .46, HY - .1, y));

  /* العباءة (الشكل 8): v الغطاء (نقاب، غطوة، نقاب ونظارة، برقع)، w الرأس (طرحة، عباءة رأس). بلا ملامح */
  function abayaUp(b, c, v, w, l) {
    const z = .86, sk = SKIN[8], fold = (a, y) => 1 + .05 * Math.sin(a * 8 + .4) * Math.max(0, 1 - (y - .13) / .7), PR = [[.56, .13], [.52, .3], [.455, .55], [.40, .8], [.405, .98], [.35, 1.1], [.18, 1.2]];
    const R = (y) => { for (let i = 1; i < PR.length; i++) if (y <= PR[i][1]) return mix(PR[i - 1][0], PR[i][0], cl((y - PR[i - 1][1]) / (PR[i][1] - PR[i - 1][1]))); return .2; };
    b.add(lathe(PR, 30, z, fold), ABA, 1, l); b.add(lathe([[R(.14) + .014, .13], [R(.24) + .014, .24]], 30, z, fold), c, 1, 0);
    b.add(slab((u, q) => { const y = mix(1.0, .2, q), a = (u - .5) * .15, r = R(y) * fold(a, y) + .02; return [Math.sin(a) * r, y, Math.cos(a) * r * z]; }, 2, 10, .02), c, 1, 0); [.62, .74].forEach((y) => b.add(ballG(.032, 10, 7), GOLD, 2, 0, M(0, y, R(y) * z + .04)));
    // الرأس: بشرة تظهر من الفتحة فقط، وفوقها القماش. Y0 أسفل الفتحة وY1 أعلاها، وS نصف زاويتها
    const Y0 = HY - .06, Y1 = HY + .115, S = v === 1 ? 0 : .92, rr = (y, e) => Math.sqrt(Math.max(.0004, HR * HR - (y - HY) * (y - HY))) + e;
    b.add(ballG(HR, 26, 18), sk, 0, 0, M(0, HY, 0, 0, 0, 0, 1, 1, .97)); b.add(cylG(.15, .17, .2, 12), ABA, 1, 0, M(0, 1.1, 0));
    const top = v === 1 ? Y0 : Y1; b.add(surf((u, q) => { const y0 = top - HY, p = mix(Math.acos(y0 / HR), .001, q), a = u * 6.28318, r = HR + .045; return [Math.sin(a) * Math.sin(p) * r, HY + Math.cos(p) * r, Math.cos(a) * Math.sin(p) * r]; }, 30, 10, true), ABA, 1, l);
    if (S) b.add(slab((u, q) => { const a = S + u * (6.283 - 2 * S), y = mix(Y1 + .01, Y0 - .01, q), r = rr(y, .035); return [Math.sin(a) * r, y, Math.cos(a) * r]; }, 24, 3, .035), ABA, 1, l * .7);
    b.add(lathe([[.50, .86], [.50, .95], [.475, 1.06], [HR + .015, 1.2], [HR + .05, 1.33], [rr(Y0, .045), Y0]], 32, .98, (a, y) => 1 + .03 * Math.sin(a * 6) * cl((1.25 - y) * 3) + (Math.cos(a) > 0 ? .02 * Math.cos(a) : 0)), ABA, 1, l);
    b.add(lathe([[rr(HY + .17, .05), HY + .165], [rr(HY + .21, .07), HY + .2], [rr(HY + .25, .05), HY + .245]], 30, 1), c, 1, l * .4); // عصابة بلون اللاعب
    const arc = (y, e, rad, col, kd = 2) => b.add(tube([...Array(11)].map((_, i) => { const a = (i / 10 - .5) * 2 * S, r = rr(y, e); return [Math.sin(a) * r, y, Math.cos(a) * r]; }), rad, 6), col, kd, l * .3);
    if (v === 1) b.add(slab((u, q) => { const a = (u - .5) * 1.9, y = mix(HY + .16, .92, q), r = Math.max(rr(Math.max(y, HY - .1), .075), .5) + .012 * Math.sin(u * 14) * q; return [Math.sin(a) * r, y, Math.cos(a) * r]; }, 14, 8, .03), ABA2, 1, l * .7);
    if (v === 2) [-1, 1].forEach((s) => { const a = s * .40, r = HR + .085, m = M(Math.sin(a) * r, HY + .03, Math.cos(a) * r, 0, a, 0); b.add(new T.TorusGeometry(.125, .022, 8, 22), GOLD, 2, l * .35, m); b.add(cylG(.12, .12, .02, 20), '#A9D3EE', 2, 0, m.clone().multiply(M(0, 0, 0, 1.5708, 0, 0))); b.add(limbG([Math.sin(s * .68) * r, HY + .04, Math.cos(s * .68) * r], [Math.sin(s * 1.5) * (HR + .06), HY + .05, Math.cos(s * 1.5) * (HR + .06)], .016, .016, 6), GOLD, 2, l * .25); });
    if (v === 2) b.add(limbG([-.065, HY + .045, HR + .09], [.065, HY + .045, HR + .09], .018, .018, 6), GOLD, 2, l * .25);
    if (v === 3) { arc(Y0 - .005, .06, .024, GOLD); arc(Y1 + .005, .06, .02, GOLD); b.add(new T.BoxGeometry(.075, .2, .03), ABA, 1, l * .35, M(0, (Y0 + Y1) / 2, HR + .045)); [-.6, -.36, -.12, .12, .36, .6].forEach((a) => b.add(ballG(.036, 10, 7), GOLD, 2, l * .3, M(Math.sin(a) * rr(Y0 - .08, .085), Y0 - .085, Math.cos(a) * rr(Y0 - .08, .085), 0, a, 0, 1, 1, .5))); }
    if (w) { // عباءة على الرأس: تنسدل من قمته إلى الأسفل، وحافتها بلون اللاعب
      const f = (e) => (u, q) => { const s = q * 3.0; if (s < 1) { const p = s * 1.36 + .02, a0 = mix(.5, 1.12, s), a = a0 + u * (6.283 - 2 * a0), r = HR + .105 + e; return [Math.sin(a) * Math.sin(p) * r, HY + Math.cos(p) * r + .02, Math.cos(a) * Math.sin(p) * r - .02]; } const t = (s - 1) / 2, a0 = mix(1.12, .8, t), a = a0 + u * (6.283 - 2 * a0), y = mix(HY + .12, .2, t), r = mix(HR + .10, .64, ss(0, 1, t)) * (1 + .03 * Math.sin(u * 34) * t) + e; return [Math.sin(a) * r, y, Math.cos(a) * r * mix(1, .92, t)]; };
      b.add(slab(f(0), 30, 18, .04), ABA2, 1, l * .85); [0, 1].forEach((s) => b.add(slab((u, q) => f(.022)(s ? 1 - u * .03 : u * .03, mix(.12, 1, q)), 1, 18, .03), c, 1, 0)); b.add(slab((u, q) => f(.022)(u, mix(.92, .995, q)), 30, 2, .03), c, 1, 0);
    } else { // طرحة ملفوفة وطرفها على الصدر
      b.add(lathe([[.44, 1.0], [.525, 1.04], [.54, 1.12], [.50, 1.2], [.46, 1.22]], 28, .97, (a, y) => 1 + .03 * Math.sin(a * 3 + y * 26)), ABA2, 1, l * .75);
      const tail = (h0, h1, col, e, kd = 1) => b.add(slab((u, q) => [(u - .5) * mix(.16, .24, q) + .2 + q * .05, mix(h0, h1, q), .45 + e + .02 * Math.sin(q * 5)], 3, 6, .035), col, kd, e ? 0 : l * .6); tail(1.12, .6, ABA2, 0); tail(.68, .62, c, .022);
    }
  }
  function dressUp(b, k, c, d, ht, l) { // الجسم والعتاد
    const F = FORM[k], w = F.w, fold = (a, y) => 1 + .055 * Math.sin(a * 7 + .6) * Math.max(0, 1 - (y - .28) / .55), z = .84;
    const robe = F.belly ? [[.50, .28], [.53, .42], [.555, .62], [.54, .8], [.48, .96], [.38, 1.1], [.2, 1.2]] : k === 5 ? [[.50, .28], [.47, .45], [.43, .7], [.43, .86], [.47, 1], [.42, 1.12], [.2, 1.22]] : [[.52, .28], [.475, .44], [.405, .68], [.365, .84], [.40, .98], [.36, 1.1], [.18, 1.2]];
    const R = (y) => { for (let i = 1; i < robe.length; i++) if (y <= robe[i][1]) { const t = (y - robe[i - 1][1]) / (robe[i][1] - robe[i - 1][1]); return mix(robe[i - 1][0], robe[i][0], cl(t)) * w; } return .2; };
    b.add(lathe(robe.map(([r, y]) => [r * w, y]), 28, z, fold), c, 1, l);
    b.add(lathe([[R(.31) + .012, .30], [R(.37) + .012, .37]], 28, z, fold), d, 1, 0);                                    // حاشية الثوب
    const belt = (y, h, col, kd = 3) => b.add(lathe([[R(y) + .006, y - h], [R(y) + .034, y - h * .4], [R(y) + .034, y + h * .4], [R(y) + .006, y + h]], 24, z + .01), col, kd, l * .55);
    const buckle = (y, r = .06, col = GOLD) => b.add(ballG(r, 12, 8), col, 2, l * .5, M(0, y, R(y) * z + .03, 0, 0, 0, 1, 1, .5));
    const back = (y, o = .05) => -(R(y) * z + o);
    if (k === 0) { // الفارس: درع زرد وصدرية وحزام
      b.add(lathe([[R(.70) + .03, .66], [R(.80) + .035, .8], [R(.98) + .035, .98], [R(1.1) + .03, 1.1], [.2, 1.205]], 28, z), STEEL2, 4, l * .8);
      b.add(slab((u, v) => { const a = (u - .5) * 1.15, y = mix(1.1, .34, v), r = R(y) + .06 + (v > .55 ? .012 * Math.sin(u * 9) : 0); return [Math.sin(a) * r, y, Math.cos(a) * r * z]; }, 8, 8, .03), c, 1, l * .7);
      b.add(ballG(.085, 14, 8), GOLD, 2, l * .5, M(0, 1.0, R(1) * z + .085, 0, 0, 0, 1, 1, .35)); belt(.83, .055, LEA); buckle(.83);
      [-1, 1].forEach((s) => b.add(ballG(.17, 14, 9), STEEL, 2, l * .7, M(s * (F.sh - .02), 1.09, 0, 0, 0, s * -.35, 1.05, .62, 1.05)));
    } else if (k === 1) { // الرامي: حزام كتف وجعبة سهام
      belt(.82, .05, LEA); buckle(.82, .05); b.add(tube([[-.33, 1.12, .08], [-.12, 1.02, .34], [.14, .9, .34], [.31, .8, .12], [.2, .86, -.3], [-.1, 1.02, -.36], [-.33, 1.13, -.1]], .035, 6, true), LEA, 3, l * .45);
      b.add(cylG(.135, .115, .62, 14), LEA, 3, l * .7, M(.06, .98, back(.95, .16), .1, 0, .5)); b.add(cylG(.15, .15, .07, 14), GOLD, 2, l * .4, M(-.09, 1.25, back(.95, .19), .1, 0, .5));
      [[-.02, .02], [.05, -.04], [-.07, -.05], [.02, -.09]].forEach(([x, q], i) => { const m = M(-.2 + x, 1.46 + i * .02, back(.95, .2) + q, .1, 0, .5); b.add(cylG(.014, .014, .4, 6), ROPE, 3, 0, m); for (const r of [0, 1.57]) b.add(new T.BoxGeometry(.1, .13, .012), i % 2 ? WOOL : C.red, 1, l * .28, m.clone().multiply(M(0, .17, 0, 0, r, 0))); });
    } else if (k === 2) { // الصقّار: صديري وصقر على الكتف
      b.add(slab((u, v) => { const a = .42 + u * 5.44, y = mix(1.13, .7, v), r = R(y) + .05; return [Math.sin(a) * r, y, Math.cos(a) * r * z]; }, 24, 5, .04), LEA, 3, l * .7); belt(.8, .055, d, 1);
      [-.13, .13].forEach((x) => [1, .88].forEach((y) => b.add(ballG(.028, 8, 6), GOLD, 2, 0, M(x * 1.35, y, R(y) * z * .95 + .03))));
      const f = M(.47, 1.2, .02, 0, .35, 0, .9), g = (geo, col, kd, q, ll = l * .55) => b.add(geo, col, kd, ll, f.clone().multiply(q)); // الصقر
      g(ballG(.15, 14, 10), '#8A5A33', 1, M(0, .14, 0, -.35, 0, 0, .86, 1.25, .95)); g(ballG(.11, 12, 9), WOOL, 1, M(0, .12, .055, -.35, 0, 0, .8, 1.15, .8), 0); g(ballG(.105, 14, 10), '#7A4C2A', 1, M(0, .36, .05)); g(new T.ConeGeometry(.035, .09, 8), GOLD, 2, M(0, .345, .17, 1.9, 0, 0), l * .35);
      [-1, 1].forEach((s) => { g(ballG(.022, 8, 6), INK, 2, M(s * .062, .385, .125), 0); g(ballG(.1, 10, 7), '#5E3B24', 1, M(s * .125, .13, -.03, -.25, 0, s * .1, .35, 1.5, .85)); }); g(new T.BoxGeometry(.13, .03, .22), '#5E3B24', 1, M(0, -.07, -.14, .75, 0, 0));
    } else if (k === 3) { // البحّار: خطوط وحبل
      [.42, .56, .70, .94, 1.06].forEach((y) => b.add(lathe([[R(y - .032) + .009, y - .032], [R(y + .032) + .009, y + .032]], 28, z, fold), WOOL, 1, 0)); b.add(tube([...Array(12)].map((_, i) => { const a = i / 12 * 6.283; return [Math.sin(a) * (R(.82) + .035), .82 + Math.sin(a * 6) * .012, Math.cos(a) * (R(.82) + .035) * z]; }), .042, 8, true), ROPE, 3, l * .55);
      b.add(tube([[-.13, .8, .36], [-.17, .62, .42], [-.14, .5, .43]], .034, 6), ROPE, 3, l * .5); b.add(ballG(.055, 10, 8), ROPE, 3, l * .5, M(-.14, .47, .43)); b.add(new T.TorusGeometry(.1, .03, 8, 16), GOLD, 2, l * .45, M(.2, .62, R(.62) * z + .05, 0, 0, 0));
    } else if (k === 4) { // التاجر: بشت بحواف ذهبية وحزام وكيس نقود
      b.add(lathe([[R(.72) + .012, .7], [R(.8) + .03, .78], [R(.9) + .012, .9]], 26, z), WOOL, 1, l * .5);
      const bisht = (e) => (u, v) => { const a = .52 + u * (6.283 - 1.04), y = mix(1.17, .32, v), r = Math.max(R(y) + .06 + e, .3 + .2 * v) * (1 + .03 * Math.sin(u * 30) * v); return [Math.sin(a) * r, y, Math.cos(a) * r * (z + .02)]; }; b.add(slab(bisht(0), 30, 7, .045), d, 1, l * .8);
      [0, 1].forEach((q) => b.add(slab((u, v) => bisht(.03)(q ? 1 - u * .028 : u * .028, v), 1, 8, .03), GOLD, 2, 0)); b.add(ballG(.1, 12, 9), LEA, 3, l * .6, M(.24, .66, R(.66) * z - .01, 0, 0, 0, 1, 1.1, .9)); b.add(cylG(.05, .06, .05, 10), GOLD, 2, l * .35, M(.24, .775, R(.7) * z - .01));
    } else if (k === 5) { // الحدّاد: مريلة جلد ومطرقة
      b.add(slab((u, v) => { const a = (u - .5) * mix(1.5, 1.9, v), y = mix(1.06, .36, v), r = R(y) + .035; return [Math.sin(a) * r, y, Math.cos(a) * r * z]; }, 10, 7, .04), LEA, 3, l * .75); b.add(new T.BoxGeometry(.3, .16, .03), LEA2, 3, l * .45, M(0, .62, R(.62) * z + .07));
      [-1, 1].forEach((s) => b.add(tube([[s * .2, 1.04, .36], [s * .24, 1.2, .16], [s * .1, 1.17, -.2], [s * -.12, .92, -.4]], .03, 6), LEA2, 3, l * .4)); belt(.82, .04, LEA2);
      b.add(limbG([.36, .52, -.26], [.36, 1.02, -.36], .035, .035, 8), LEA2, 3, l * .5); b.add(new T.BoxGeometry(.17, .15, .3), STEEL, 2, l * .6, M(.36, 1.05, -.37, .2, 0, 0));
    } else if (k === 6) { // الراعي: فروة صوف وعصا على الظهر
      b.add(slab((u, v) => { const a = .5 + u * 5.283, y = mix(1.15, .66, v), r = (R(y) + .085) * (1 + .032 * Math.sin(a * 13) * Math.cos(y * 40) + .012 * Math.sin(a * 27 + y * 60)); return [Math.sin(a) * r, y, Math.cos(a) * r * z]; }, 56, 14, .07), WOOL, 1, l * .8); belt(.7, .045, LEA); buckle(.7, .045);
      b.add(limbG([.34, .3, -.42], [-.28, 1.5, -.5], .032, .032, 8), LEA, 3, l * .55); b.add(tube([[-.28, 1.5, -.5], [-.34, 1.68, -.5], [-.24, 1.78, -.5], [-.12, 1.7, -.5]], .032, 8), LEA, 3, l * .55);
    } else { // الرحّالة: وشاح وحقيبة وبساط ملفوف
      belt(.8, .05, LEA); b.add(lathe([[.25, 1.02], [.35, 1.05], [.37, 1.13], [.3, 1.2], [.2, 1.2]], 22, .95, (a, y) => 1 + .03 * Math.sin(a * 5 + y * 30)), d, 1, l * .75); b.add(slab((u, v) => [(u - .5) * .17 + .16 + v * .05, 1.1 - v * .46, R(.9) * z + .08 + .03 * Math.sin(v * 5)], 2, 6, .035), d, 1, l * .6); b.add(slab((u, v) => [(u - .5) * .175 + .2, .7 - v * .05, R(.9) * z + .085], 2, 1, .04), WOOL, 1, 0);
      b.add(ballG(.27, 16, 11), LEA, 3, l * .8, M(0, .9, back(.9, .16), 0, 0, 0, 1.05, 1.05, .72)); b.add(slab((u, v) => [(u - .5) * .44, 1.02 - v * .2, back(.9, .36) - .02 * Math.sin(v * 3)], 4, 3, .035), LEA2, 3, l * .5);
      b.add(cylG(.125, .125, .86, 14), c, 1, l * .75, M(0, 1.25, back(.9, .2), 0, 0, 1.5708)); [-.27, .27].forEach((x) => b.add(cylG(.133, .133, .09, 14), WOOL, 1, 0, M(x, 1.25, back(.9, .2), 0, 0, 1.5708))); [-.16, .16].forEach((x) => b.add(cylG(.14, .14, .035, 14), LEA2, 3, 0, M(x, 1.25, back(.9, .2), 0, 0, 1.5708)));
    }
  }
  const hood = (a, v) => { const p = mix(.02, 2.42, v), pk = Math.max(0, Math.cos(a - 3.14)) * Math.max(0, 1 - Math.abs(v - .3) / .3), r = HR + .055 + .11 * pk; return [Math.sin(a) * Math.sin(p) * r, HY + Math.cos(p) * r + .05 * pk, Math.cos(a) * Math.sin(p) * r - .16 * pk]; };
  function headUp(b, k, c, d, ht, l, sk) { // الرأس وغطاؤه الأصلي
    b.add(ballG(HR, 26, 18), sk, 0, l, M(0, HY, 0, 0, 0, 0, 1, 1, .97)); b.add(ballG(.062, 12, 8), new T.Color(sk).multiplyScalar(.9).getStyle(), 0, 0, M(0, HY - .155, HR * .945, 0, 0, 0, 1, .85, .8));
    b.add(cylG(.15, .17, .2, 12), sk, 0, 0, M(0, 1.1, 0)); [-1, 1].forEach((s) => b.add(ballG(.085, 10, 8), sk, 0, l * .6, M(s * HR * .97, HY - .05, -.02, 0, 0, 0, .55, 1, .85)));
    if (ht) { if (ht !== 3 && ht !== 4) b.add(ballG(HR + .02, 22, 14), HAIR, 1, l * .5, M(0, HY + .035, -.05, 0, 0, 0, 1, 1, .97)); return; }
    const cap = (col, kd = 1, y0 = .1, e = .035, th = 0) => b.add(surf((u, v) => { const p = mix(1.5708 - y0, .001, v), a = u * 6.28318, r = HR + e; return [Math.sin(a) * Math.sin(p) * r, HY + Math.cos(p) * r * (1 + th), Math.cos(a) * Math.sin(p) * r * .985]; }, 26, 9, true), col, kd, l);
    if (k === 0) { // خوذة بزرد
      b.add(lathe([[HR + .055, HY + .10], [HR + .05, HY + .2], [HR - .03, HY + .36], [HR - .19, HY + .5], [.1, HY + .6], [.05, HY + .68], [.035, HY + .8], [.001, HY + .83]], 28, .99), STEEL, 2, l); b.add(lathe([[HR + .065, HY + .085], [HR + .085, HY + .12], [HR + .085, HY + .17], [HR + .06, HY + .205]], 28, .99), GOLD, 2, l * .5);
      b.add(ballG(.05, 10, 8), GOLD, 2, l * .5, M(0, HY + .84, 0)); b.add(slab((u, v) => [(u - .5) * .1 * (1 - v * .25), HY + .16 - v * .16, HR * .97 + .045 + v * .012], 2, 3, .035), STEEL, 2, l * .5);
      b.add(slab((u, v) => { const a = 1.02 + u * (6.283 - 2.04), r = HR + mix(.045, .10, v) + .05 * v * v; return [Math.sin(a) * r, HY + .12 - v * .56, Math.cos(a) * r * .98]; }, 26, 6, .035), STEEL2, 4, l * .8);
    } else if (k === 1) { // قلنسوة الرامي
      cap(HAIR, 1, .3, .012); b.add(slab((u, v) => { const a = mix(.56, .92, ss(.35, .8, v)); const q = u; return hood(a + q * (6.283 - 2 * a), v); }, 30, 12, .05), c, 1, l);
      b.add(lathe([[.5, .98], [.46, 1.07], [.33, 1.17], [.2, 1.22]], 26, .9, (a, y) => 1 + .03 * Math.sin(a * 8) * (1.2 - y) * 4), c, 1, l * .8); b.add(lathe([[.508, .985], [.462, 1.045]], 26, .905, (a, y) => 1 + .03 * Math.sin(a * 8) * (1.2 - y) * 4), GOLD, 2, 0);
    } else if (k === 2) { // عمامة الصقّار بريشة
      cap(c, 5, .22, .03); b.add(lathe([[HR + .02, HY + .1], [HR + .13, HY + .15], [HR + .15, HY + .25], [HR + .06, HY + .36], [HR - .1, HY + .42]], 30, 1, (a, y) => 1 + .045 * Math.sin(a * 2 + y * 44)), c, 5, l); b.add(slab((u, v) => [(u - .5) * .16 - .1, HY + .2 - v * .62, -(HR + .09) - .05 * Math.sin(v * 3)], 2, 6, .04), c, 1, l * .7);
      b.add(slab((u, v) => { const q = Math.sin(Math.min(1, v * 1.12) * Math.PI) * .1 + .012; return [(u - .5) * q * 2 + .1 + v * .12, HY + .2 + v * .55, HR + .12 - v * v * .34]; }, 3, 8, .028), WOOL, 1, l * .55); b.add(ballG(.062, 12, 8), GOLD, 2, l * .5, M(.1, HY + .22, HR + .13, 0, 0, 0, 1, 1, .5));
    } else if (k === 3) { // عصابة البحّار
      cap(c, 1, .16, .04); b.add(lathe([[HR + .04, HY + .07], [HR + .065, HY + .1], [HR + .065, HY + .17], [HR + .04, HY + .2]], 26, .985), d, 1, l * .45); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .35, p = .62; b.add(ballG(.036, 8, 6), WOOL, 1, 0, M(Math.sin(a) * Math.sin(p) * (HR + .035), HY + Math.cos(p) * (HR + .035), Math.cos(a) * Math.sin(p) * (HR + .035))); }
      b.add(ballG(.085, 10, 8), c, 1, l * .6, M(-HR - .03, HY + .12, -.17)); [[-.2, .32], [-.05, .2]].forEach(([x, y], i) => b.add(slab((u, v) => [-HR - .05 + x * v, HY + .12 - v * (y + .16), -.2 - i * .06 + (u - .5) * .15 * (.5 + v)], 2, 4, .035), c, 1, l * .6));
    } else if (k === 4) { // عمامة التاجر الكبيرة
      b.add(lathe([[HR + .01, HY + .1], [HR + .17, HY + .16], [HR + .2, HY + .28], [HR + .13, HY + .42], [HR - .06, HY + .53], [.22, HY + .58], [.001, HY + .59]], 32, 1, (a, y) => 1 + .05 * Math.sin(a * 2.0 + y * 34) + .012 * Math.sin(a * 9 - y * 50)), WOOL, 5, l); b.add(ballG(.09, 14, 9), GOLD, 2, l * .6, M(0, HY + .3, HR + .19, 0, 0, 0, 1, 1.15, .5)); b.add(ballG(.056, 12, 8), c, 2, 0, M(0, HY + .3, HR + .235, 0, 0, 0, 1, 1.15, .5)); b.add(ballG(.1, 12, 8), c, 1, l * .7, M(0, HY + .6, 0, 0, 0, 0, 1, .8, 1));
    } else if (k === 5) { // شعر الحدّاد وعصابته
      cap(HAIR, 1, .16, .045); [-.24, 0, .24].forEach((x, i) => b.add(ballG(.15, 12, 9), HAIR, 1, l * .7, M(x, HY + .4 + (i === 1 ? .05 : 0), .16, 0, 0, 0, 1, .8, 1))); b.add(lathe([[HR + .045, HY + .11], [HR + .075, HY + .13], [HR + .075, HY + .21], [HR + .045, HY + .23]], 28, .99), c, 1, l * .6);
      [[.13, .3], [-.02, .26]].forEach(([x, y], i) => b.add(slab((u, v) => [.06 + x * v + (u - .5) * .1, HY + .17 - v * y, -(HR + .09) - .1 * v - i * .02], 2, 4, .035), c, 1, l * .55));
    } else if (k === 6) { // طفشة الراعي (قبعة الخوص)
      cap(HAIR, 1, .1, .02); const q = M(0, HY + .17, 0, -.16, 0, 0), y = 0; b.add(lathe([[.74, y - .01], [.73, y + .025], [.56, y + .06], [.43, y + .10], [.40, y + .17], [.3, y + .36], [.18, y + .47], [.001, y + .5]], 32, 1), STRAW, 3, l, q); b.add(lathe([[.3, y + .05], [.5, y + .035], [.74, y - .01]], 32, 1), '#C9A354', 3, 0, q);
      b.add(lathe([[.435, y + .10], [.43, y + .14], [.41, y + .19]], 28, 1.0), c, 1, l * .45, q); [.62, .69].forEach((r, i) => b.add(new T.TorusGeometry(r, .013, 5, 32), '#C9A354', 3, 0, q.clone().multiply(M(0, y + (i ? .036 : .05), 0, 1.5708, 0, 0))));
    } else { // عمامة الرحّالة
      cap(WOOL, 5, .24, .03); b.add(lathe([[HR + .02, HY + .12], [HR + .11, HY + .16], [HR + .12, HY + .25], [HR + .03, HY + .36], [HR - .14, HY + .43]], 30, 1, (a, y) => 1 + .05 * Math.sin(a * 3 - y * 40)), WOOL, 5, l); b.add(lathe([[HR + .128, HY + .19], [HR + .135, HY + .225]], 30, 1, (a, y) => 1 + .05 * Math.sin(a * 3 - y * 40)), c, 1, 0); b.add(slab((u, v) => [(u - .5) * .17 + .12 + v * .06, HY + .2 - v * .6, -(HR + .08) - .06 * Math.sin(v * 3)], 2, 6, .04), WOOL, 1, l * .7);
    }
  }
  const cape = (c, w, l) => { const b = build((x, y) => mix(.72, 1, ss(-.9, -.1, y))); b.add(slab((u, v) => { const a = (u - .5) * mix(1.9, 1.5, v), r = mix(.32, .47, v) * w; return [Math.sin(a) * r * 1.25, -v * .86, -Math.cos(a) * r * .55 + .12 + .025 * Math.sin(u * 19) * v]; }, 14, 6, .035), c, 1, l * .85); return b.done(); };

  // رقعة وجه تنحني مع الرأس. نقطة أصلها واجهة الوجه
  const faceG = (w, h, R) => { const g = new T.PlaneGeometry(w, h, 12, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sqrt(Math.max(.0001, R * R - x * x - y * y * .9)) - R); } g.parameters = { width: w, height: h }; return g; };

  // o.hat غطاء بدل غطائه (5 قبعة شرطي)، o.stick عصا إسفنج بيده
  function hero(av = '00', o = {}) {
    const k = Cast.part(av, 0), ab = k === 8, c = Cast.COL[Cast.part(av, 1)], mk = Cast.mkOf(av), ht = o.hat === undefined ? Cast.htOf(av) : o.hat, d = '#' + new T.Color(c).multiplyScalar(.6).getHexString(), F = FORM[k], sk = SKIN[k], l = LW * .74;
    const b1 = build((x, y, z, q) => (y > HY - .5 ? aoHead(x, y, z) : aoBody(x, y, z, q))); if (ab) abayaUp(b1, c, mk - 8, Cast.part(av, 3), l); else { dressUp(b1, k, c, d, ht, l); headUp(b1, k, c, d, ht, l, sk); } const body = b1.done();
    if (ht) { const g = hat(ht, { w: HR * (ab ? 2.3 : ht > 2 && ht < 5 ? 1.92 : 1.96), d: HR * (ab ? 2.2 : 1.92), drop: ht > 2 ? .62 : 1, round: true, c }); g.position.set(0, HY + HR * (ht > 2 && ht < 5 ? .53 : ht === 5 ? .52 : .56), 0); body.add(g); }
    const fs = .66, face = new T.Mesh(faceG(fs * 1.333, fs, HR * 1.01), new T.MeshBasicMaterial({ map: faceTex('idle', mk), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); face.visible = !ab; at(face, 0, HY - .10, HR * .985);
    const limb = (x, y, arm) => { const p = new T.Group(), b = build((q, w) => mix(1, .8, ss(0, -.4, w))); if (arm && ab) { b.add(cylG(.115, .175, .42, 14), ABA, 1, l * .8, M(0, -.19, 0)); b.add(ballG(.118, 12, 8), ABA, 1, l * .8, M(0, .01, 0)); b.add(cylG(.172, .182, .08, 14), c, 1, l * .4, M(0, -.375, 0)); b.add(ballG(.105, 14, 10), sk, 0, l * .8, M(0, -.47, 0)); }
      else if (arm) { const bare = k === 3 || k === 5, wide = k === 4 || k === 7 ? 1.25 : 1; b.add(cylG(.105, bare ? .115 : .135 * wide, bare ? .24 : .4, 12), k === 0 ? STEEL2 : k === 4 ? d : c, k === 0 ? 4 : 1, l * .8, M(0, bare ? -.1 : -.18, 0)); b.add(ballG(.108, 12, 8), k === 0 ? STEEL2 : k === 4 ? d : c, k === 0 ? 4 : 1, l * .8, M(0, .01, 0)); if (bare) b.add(cylG(.085, .075, .26, 10), sk, 0, l * .7, M(0, -.32, 0)); if (k === 1 || k === 2 || k === 5 || k === 0) b.add(cylG(.115, .1, .15, 12), LEA, 3, l * .6, M(0, -.36, 0)); b.add(ballG(.122, 14, 10), sk, 0, l * .8, M(0, -.47, 0)); b.add(ballG(.05, 8, 6), sk, 0, l * .5, M(x < 0 ? .06 : -.06, -.44, .09)); }
      else { b.add(cylG(.1, .085, .3, 10), PANT, 1, l * .7, M(0, -.14, 0)); b.add(ballG(.165, 14, 10), ht === 5 ? '#33406B' : LEA, 3, l * .85, M(0, -.37, .055, 0, 0, 0, .88, .66, 1.32)); b.add(cylG(.125, .13, .12, 12), LEA2, 3, l * .6, M(0, -.27, 0)); } p.add(b.done()); p.position.set(x, y, 0); return p; };
    const L = limb(-.2, .48), R = limb(.2, .48), al = limb(-F.sh, 1.07, 1), ar = limb(F.sh, 1.07, 1), up = new T.Group(); up.add(body, face, al, ar); let cp = null; if (k === 0 || (k === 2 && !ht)) { cp = cape(k === 0 ? c : d, F.w, l); cp.position.set(0, 1.15, -.24); up.add(cp); }
    const g = new T.Group(); g.add(up, L, R);
    if (o.stick) { const b = build(); b.add(cylG(.1, .1, .34, 8), INK, 3, 0); b.add(cylG(.17, .15, .95, 14), C.yel, 1, l, M(0, .6, 0)); [.42, .8].forEach((y) => b.add(cylG(.178, .178, .1, 14), C.red, 1, 0, M(0, y, 0))); const s = b.done(); s.position.set(0, -.46, .1); s.rotation.x = 1.25; ar.add(s); }
    let an = 'idle', t0 = 0, now = 0, cv = 0; const ph = Math.random() * 6;
    g.mood = (m) => { if (!ab) face.material.map = faceTex(m, mk); return g; };
    g.anim = (a) => { if (an !== a) { an = a; t0 = now; } return g; };
    g.arm = ar; g.parts = { up, al, ar, L, R, cape: cp, face, body, form: F }; g.top = HY + HR + (ht ? .3 : [.4, .1, .3, .1, .22, .12, .2, .02, .1][k]);
    g.tick = (t) => { const dt = Math.min(.1, Math.max(0, t - now)); now = t; const q = Math.floor(t * 14) / 14, s = q * 11 + ph, e = t - t0; L.rotation.set(0, 0, 0); R.rotation.set(0, 0, 0); al.rotation.set(0, 0, -.3); ar.rotation.set(0, 0, .3); up.position.y = 0; up.rotation.set(0, 0, 0); up.scale.set(1, 1, 1);
      if (cp) { const w = an === 'run' ? .72 : an === 'fall' ? 1.5 : .1; cv += (w - cv) * Math.min(1, dt * 7); cp.rotation.x = cv + (still ? 0 : Math.sin(q * (an === 'run' ? 13 : 2.2) + ph) * (an === 'run' ? .09 : .035)); }
      if (still) return g;
      if (an === 'run') { L.rotation.x = Math.sin(s) * .95; R.rotation.x = -L.rotation.x; al.rotation.x = -Math.sin(s) * .9; ar.rotation.x = -al.rotation.x; up.position.y = Math.abs(Math.sin(s)) * .1; up.rotation.x = .13; up.rotation.z = Math.sin(s) * .04; }
      else if (an === 'cheer') { al.rotation.z = -2.6 - Math.sin(s) * .25; ar.rotation.z = 2.6 + Math.sin(s) * .25; up.position.y = Math.abs(Math.sin(s * .55)) * .45; L.position.y = R.position.y = .48 + up.position.y; }
      else if (an === 'swing') { const u = Math.min(1, e / .3); ar.rotation.x = u < .35 ? -2.7 * (u / .35) : -2.7 + 3.1 * ((u - .35) / .65); up.rotation.y = .5 - u * .9; al.rotation.x = -.5; L.rotation.x = -.5; R.rotation.x = .5; if (e > .42) an = 'idle'; }
      else if (an === 'ice') { al.rotation.set(-.6, 0, -1.9); ar.rotation.set(-1.4, 0, 1.2); L.rotation.x = -.6; R.rotation.x = .5; }
      else if (an === 'wave') { ar.rotation.z = 2.5 + Math.sin(s) * .4; up.rotation.z = -.05; }
      else if (an === 'fall') { up.rotation.z = Math.sin(s * 1.6) * .3; al.rotation.z = -2.2; ar.rotation.z = 2.2; L.rotation.x = Math.sin(s * 1.6); R.rotation.x = -L.rotation.x; }
      else { const u = Math.sin(q * 3 + ph) * .022; up.scale.set(1 - u, 1 + u, 1 - u); al.rotation.z = -.3 - u; ar.rotation.z = .3 + u; }
      if (an !== 'cheer') L.position.y = R.position.y = .48; return g; };
    return g;
  }

  /* ---------- أغطية الرأس الاختيارية (للشخصيات ولكرات القولف) ---------- */
  const { cyl, ball } = K, sg = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
  // قماش الشماغ: خامة مشتركة ورقع متساوية مهما كان المقاس
  let shT = null; const shM = () => { if (!shT) { const t = K.canvasTex(64, 64, (x) => { x.fillStyle = '#FFFDF8'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#D23A2E'; const k = (a, b) => { x.beginPath(); x.moveTo(a, b - 11); x.lineTo(a + 11, b); x.lineTo(a, b + 11); x.lineTo(a - 11, b); x.fill(); }; k(16, 16); k(48, 48); }); t.wrapS = t.wrapT = T.RepeatWrapping; shT = new T.MeshToonMaterial({ map: t, gradientMap: ramp, side: T.DoubleSide }); shT.userData.keep = true; } return shT; };
  const rope = (pts, r, c, close = false) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, close), pts.length * 2, r, 6, close), mat(c));
  /* K.hat(رقم الغطاء, { w, d عرض الرأس وعمقه, drop طول تدلّي الشماغ, round رأس مستدير, c لون الشخصية }) والأصل أعلى الرأس */
  function hat(n, o) {
    const { w, d, drop = 1, round = false, c = Cast.COL[1] } = o, g = new T.Group(), k = Math.min(1, w / 1.1);
    if (n === 5) { const q = '#2F4A8A', b0 = cyl(1, .92, .26, q, 20, .06), t = cyl(1.22, 1.04, .2, q, 20, .06); b0.scale.set(w * .5, 1, d * .54); t.scale.set(w * .5, 1, d * .54); g.add(at(b0, 0, .08, 0), at(t, 0, .3, -.02)); const v = cyl(1, 1, .08, INK, 20, .02); v.scale.set(w * .42, 1, d * .42); v.rotation.x = .2; g.add(at(v, 0, .0, d * .46)); const bd = ball(.13, C.yel, .045); bd.scale.z = .5; g.add(at(bd, 0, .2, d * .6)); }
    else if (n === 1) { const q = c === Cast.COL[1] ? '#3E7FB8' : C.red, dm = ball(1, q, .06); dm.scale.set(w * .53, .4 * k, d * .56); g.add(at(dm, 0, .02, -.02)); const v = cyl(1, 1, .09, new T.Color(q).multiplyScalar(.66).getStyle(), 20, .05); v.scale.set(w * .46, 1, d * .5); v.rotation.x = .16; g.add(at(v, 0, .0, d * .5)); g.add(at(ball(.07, INK, 0), 0, .43 * k, 0)); }
    else if (n === 2) { const q = cyl(.93, 1, .26, '#FFFDF6', 20, .06); q.scale.set(w * .46, 1, d * .5); g.add(at(q, 0, .12, 0)); const t = ball(1, '#FFFDF6', .05); t.scale.set(w * .43, .12, d * .46); g.add(at(t, 0, .25, 0)); const z = cyl(1.03, 1.05, .07, '#D9B77A', 20, 0); z.scale.set(w * .46, 1, d * .5); g.add(at(z, 0, .13, 0)); }
    else if (n > 2 && n < 5) {
      // سطح القماش: قبة فوق الرأس ثم انسدال على الجانبين والخلف، مفتوح عند الوجه. th الزاوية (0 = الأمام)
      const mz = n === 3, A = round ? w / 2 + .1 : w * .57 + .07, B = round ? d / 2 + .1 : d * .57 + .07, e = round ? 1 : .6, N = 32, op = round ? .78 : Math.min(.86, Math.atan2(A * .78, B)), pt = (th, k2, l = 0, q = e) => [(A + l) * k2 * sg(Math.sin(th), q), (B + l) * k2 * sg(Math.cos(th), q)];
      const top = mz ? .5 : .46, rows = [[.02, top], [.34, top - .04], [.62, top - .13], [.86, top - .27], [1, .05], [1.03, -.05], [1.07, -drop * .55], [1.12, -drop]], ED = 5;
      const S = (i, j, l) => { const th = (i / N) * 6.283 - 3.1416, [k2, y0] = rows[j], [x, z] = pt(th, k2, l); let y = y0 + (j < 4 ? l : 0) - (j === 7 ? l : 0), zz = z; if (mz && z > -.05 && j < 6) { const q = Math.max(0, 1 - Math.abs(x) / .2); y += q * (j === ED ? .17 : .07); zz += q * (j > 2 ? .07 : 0); } else if (j === ED && Math.abs(th) < op) y += .05 * (1 - Math.abs(th) / op); if (j > 5) { const f = Math.sin(th * 7) * .025; return [x * (1 + f), y, zz * (1 + f)]; } return [x, y, zz]; };
      const mesh = (l, o2) => { const P = [], U = [], I = [], D = 3.9; for (let j = 0; j < rows.length; j++) for (let i = 0; i <= N; i++) { const p = S(i, j, l), th = (i / N) * 6.283 - 3.1416; P.push(...p); if (j < 4) U.push(p[0] * D, p[2] * D); else U.push(th * (A + B) / 2 * D * .95, p[1] * D + .37); } const W1 = N + 1; for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < N; i++) { const th = ((i + .5) / N) * 6.283 - 3.1416; if (j >= ED && Math.abs(th) < o2) continue; const a0 = j * W1 + i, b0 = a0 + W1; I.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals(); return q; };
      const cl0 = new T.Mesh(mesh(0, op), shM()); cl0.receiveShadow = true; g.add(cl0); g.add(new T.Mesh(mesh(LW * .9, op - .06), inkM));
      const V3 = (p, l = .02) => new T.Vector3(p[0] * (1 + l), p[1], p[2] * (1 + l)), at2 = (i, j) => V3(S(i, j, 0)), i0 = Math.ceil((3.1416 - op) / 6.283 * N - .5), i1 = N - i0, edge = []; for (let j = 7; j > ED; j--) edge.push(at2(i0, j)); for (let i = i0; i <= i1; i++) edge.push(at2(i, ED)); for (let j = ED + 1; j < 8; j++) edge.push(at2(i1, j)); g.add(rope(edge, .034, INK));
      if (mz) [-1, 1].forEach((s) => g.add(rope([[.05, top + .02, -.05], [.09, top - .02, B * .45], [.11, .2, B * .95], [.13, .02, B + .09]].map(([x, y, z]) => new T.Vector3(s * x, y + .06, z)), .022, INK)));
      else [[.97, .11], [.87, .24]].forEach(([k2, y]) => { const R = []; for (let i = 0; i < 20; i++) { const [x, z] = pt(i / 20 * 6.283, k2, .05, round ? 1 : .78); R.push(new T.Vector3(x, y, z)); } g.add(rope(R, .05, '#1B1511', true)); });
    }
    return g;
  }
  return { hero, hat, build, surf, slab, lathe, tube, limbG, ballG, cylG, M4: M, dress, patch, ramp, FX, NAMES };
};
