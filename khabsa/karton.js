/* =========================================================
   خبصة | الكراتين المجسّمة: ستة عشر شكلًا، وأغطيتها، والبشت والعباءة. رسوم أصلية.
   Karton(K, E) تُستدعى من hero.js وترجع { make, hat, mat, faceTex }
   الهوية: كرتون مضلّع يظهر تموّجه عند المقاطع، وشريط لاصق بنقش سدو، وأختام شحن، وحواف مستهلكة، ووجه مرسوم بقلم على الكرتون نفسه.
   الشخصية كلها (الجسم والأطراف والغطاء والحد الأسود والوجه) شبكة واحدة ونداء رسم واحد:
     كل رأس يحمل q = (نوع الخامة، رقم العظمة، u، v)، والعظام مصفوفات يحسبها hero.js كل إطار.
   ========================================================= */
window.Karton = (K, E) => {
  'use strict';
  const { T, C, INK } = K, { surf, lathe, tube, ballG, cylG, limbG, M, ramp, FX, LW, NOI } = E;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  // ألوان المواد
  const KR = '#D9A566', KL = '#EFCB97', KD = '#9C6532', CREAM = '#FFF6E3', RED = '#E8593F', YEL = '#F7C94B', GOLD = '#EDBB45', STEEL = '#B9C4CE', DARK = '#4A3222', LEA = '#8E5B35', BLK = '#2D2936', BLK2 = '#443E52', WHT = '#FFFDF8';
  // أنواع الخامة في الشيدر
  const PLAIN = 0, CARD = 1, METAL = 2, WOOD = 3, TAPE = 4, CLOTH = 5, FLUTE = 6, PRINT = 7, SHM = 8, GHT = 9, FACE = 10, HULL = 11, GLOSS = 12, WRAP = 13, LACE = 14;
  // العظام: الجسم، الذراعان، الرجلان، ثم ثلاث قطع حرة لكل شكل
  const UP = 0, AL = 1, AR = 2, LG = 3, RG = 4, X1 = 5, X2 = 6, X3 = 7, NB = 8;
  const hex = (c) => '#' + new T.Color(c).getHexString(), mul = (c, k) => '#' + new T.Color(c).multiplyScalar(k).getHexString(), lerp = (a, b, k) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString();

  /* ---------- لوحة المطبوعات: أختام وملصقات ونقوش، مرسومة هنا مرة واحدة لكل الشخصيات ---------- */
  const AW = 1024, AH = 512, CELL = { frag: [0, 0, 256, 128], up: [256, 0, 256, 128], label: [512, 0, 256, 176], rain: [768, 0, 128, 128], arrow: [896, 0, 128, 128], sadu: [0, 132, 512, 48], tri: [0, 184, 512, 40], air: [0, 228, 512, 28], post: [512, 180, 112, 128], mark: [628, 180, 128, 128], cold: [768, 132, 160, 100], dial: [932, 132, 92, 92], date: [0, 260, 200, 124], milk: [204, 260, 160, 124], robo: [368, 260, 140, 124], cup: [512, 312, 176, 72], gate: [0, 388, 512, 60], tag: [692, 312, 136, 100], star: [832, 236, 192, 192], leaf: [692, 416, 136, 92], wave: [0, 452, 512, 58], scrib: [512, 388, 176, 60], num: [512, 452, 176, 58] };
  let atlasT = null;
  function atlas() {
    if (atlasT) return atlasT; const cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; const x = cv.getContext('2d'), R = '#B5402B', B = '#3A2A1E';
    const paint = () => { x.clearRect(0, 0, AW, AH); x.lineJoin = x.lineCap = 'round'; const f = (px) => `400 ${px}px Lalezar,Marhey,Tahoma,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
      const cell = (n, fn) => { const [a, b, w, h] = CELL[n]; x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.translate(a, b); fn(w, h); x.restore(); }, S = (c, w, d) => { x.strokeStyle = c; x.lineWidth = w; x.stroke(new Path2D(d)); }, F = (c, d) => { x.fillStyle = c; x.fill(new Path2D(d)); }, rr = (a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
      const glass = (c, k = 1) => { S(c, 7 * k, 'M30 14h44l-4 30q-3 16-18 16t-18-16zM52 60v26M34 92h36'); S(c, 5 * k, 'M56 16l-8 14 10 6-7 14'); };
      cell('frag', (w, h) => { x.strokeStyle = R; x.lineWidth = 7; rr(7, 7, w - 14, h - 14, 12); x.stroke(); x.save(); x.translate(4, 11); glass(R); x.restore(); x.fillStyle = R; x.font = f(50); x.fillText('قابل', 172, 40); x.fillText('للكسر', 172, 86); });
      cell('up', () => { [40, 216].forEach((q) => { F(B, `M${q} 14l30 34h-18v44h-24v-44h-18z`); }); S(B, 7, 'M14 108h228'); x.fillStyle = B; x.font = f(38); x.fillText('هالاتجاه', 128, 36); x.fillText('لفوق', 128, 78); });
      cell('label', (w, h) => { x.fillStyle = '#FFFDF6'; rr(3, 3, w - 6, h - 6, 8); x.fill(); x.strokeStyle = B; x.lineWidth = 5; x.stroke(); let q = 20; const bars = [5, 3, 8, 3, 4, 9, 3, 6, 3, 8, 4, 3, 7, 5, 3, 9]; x.fillStyle = B; bars.forEach((b, i) => { x.fillRect(q, 108, b, 48); q += b + (i % 3 ? 4 : 7); }); x.font = f(31); x.textAlign = 'right'; x.fillText('من: خبصة', w - 18, 32); x.fillText('إلى: الفايز', w - 18, 72); x.textAlign = 'center'; S(R, 5, 'M192 112l44 0M192 128l44 0M192 144l30 0'); });
      cell('rain', () => { S(B, 7, 'M64 34v58q0 14-13 14t-13-12M14 62q50-66 100 0-13-10-25 0-12-11-25 0-12-11-25 0-12-10-25 0z'); S(B, 6, 'M28 14l-5 12M58 6l-3 12M92 10l-5 12'); });
      cell('arrow', () => { F(B, 'M38 14l28 34h-16v50h-24v-50h-16zM92 14l28 34h-16v50h-24v-50h-16z'); S(B, 7, 'M12 112h106'); });
      // نقش سدو على الشريط اللاصق
      cell('sadu', (w, h) => { x.fillStyle = '#F6E7C4'; x.fillRect(0, 0, w, h); x.fillStyle = '#A5392B'; x.fillRect(0, 0, w, 6); x.fillRect(0, h - 6, w, 6); for (let i = 0; i < 8; i++) { const a = i * 64; F('#A5392B', `M${a + 4} ${h / 2}l18-15 18 15-18 15z`); F('#F6E7C4', `M${a + 14} ${h / 2}l8-7 8 7-8 7z`); F('#2B2118', `M${a + 44} 9h16l-8 13zM${a + 44} ${h - 9}h16l-8-13z`); } });
      cell('tri', (w, h) => { for (let i = 0; i < 16; i++) { const a = i * 32; F(i % 2 ? '#A5392B' : '#2B2118', `M${a + 2} ${h - 3}h28l-14-${h - 8}z`); } });
      cell('air', (w, h) => { for (let i = -1; i < 17; i++) F(i % 2 ? '#D9483A' : '#3E72B8', `M${i * 32} ${h}l14-${h}h18l-14 ${h}z`); });
      cell('post', (w, h) => { x.fillStyle = '#FFFDF6'; x.fillRect(5, 5, w - 10, h - 10); x.fillStyle = '#7FC5D9'; x.fillRect(15, 15, w - 30, h - 30); F('#EBC48C', 'M15 98q40-24 82 0v15H15z'); S('#8A5A33', 7, 'M56 100V62'); F('#3D8F47', 'M56 62q-26-20-34 4 16-9 28-1-3-28 7-29 11 2 6 29 13-8 28 1-8-24-35-4z'); x.fillStyle = '#FFFDF6'; for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(5, 12 + i * 15, 4.5, 0, 7); x.arc(w - 5, 12 + i * 15, 4.5, 0, 7); x.fill(); } });
      cell('mark', () => { x.strokeStyle = B; x.lineWidth = 5; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.stroke(); x.beginPath(); x.arc(64, 64, 38, 0, 7); x.stroke(); x.fillStyle = B; x.font = f(34); x.fillText('وصل', 64, 66); });
      cell('cold', (w, h) => { x.fillStyle = '#2F6FA8'; rr(3, 3, w - 6, h - 6, 14); x.fill(); x.fillStyle = '#fff'; x.font = f(52); x.fillText('بارد', 104, 54); S('#fff', 6, 'M32 24v52M9 37l46 26M55 37L9 63'); });
      cell('dial', () => { x.fillStyle = '#FFFDF6'; x.beginPath(); x.arc(46, 46, 40, 0, 7); x.fill(); x.strokeStyle = B; x.lineWidth = 7; x.stroke(); S(R, 8, 'M46 46L66 24'); S(B, 5, 'M18 46h6M46 16v7M70 46h6'); });
      cell('date', (w, h) => { x.fillStyle = '#5B2E1A'; rr(3, 3, w - 6, h - 6, 16); x.fill(); x.strokeStyle = '#EDBB45'; x.lineWidth = 5; rr(11, 11, w - 22, h - 22, 10); x.stroke(); x.fillStyle = '#FFE9B8'; x.font = f(58); x.fillText('سكّري', w / 2, 56); S('#EDBB45', 5, `M44 98h${w - 88}`); });
      cell('milk', (w, h) => { F('#6FB1E0', 'M42 14q-32 44-32 66 0 30 32 30t32-30q0-22-32-66z'); S('#fff', 7, 'M27 78q0 16 13 18'); x.fillStyle = '#2F6FA8'; x.font = f(60); x.fillText('لبن', 118, 66); });
      cell('robo', () => { S(B, 6, 'M10 12h120v100H10z'); x.fillStyle = RED; x.beginPath(); x.arc(34, 38, 11, 0, 7); x.fill(); x.fillStyle = YEL; x.beginPath(); x.arc(34, 68, 11, 0, 7); x.fill(); x.fillStyle = '#4FB39A'; x.beginPath(); x.arc(34, 96, 9, 0, 7); x.fill(); S(B, 5, 'M60 62a28 28 0 0 1 56 0zM88 62l14-18M60 82h56M60 98h38'); });
      cell('cup', () => { x.fillStyle = B; x.font = f(56); x.fillText('كرك', 88, 40); });
      // شرفات ومثلثات نجدية
      cell('gate', (w, h) => { for (let i = 0; i < 12; i++) { const a = i * 42.66; F('#5E3B24', `M${a + 8} ${h - 12}h27l-13.500-26z`); } x.fillStyle = 'rgba(255,253,246,.9)'; x.fillRect(0, h - 7, w, 5); x.fillRect(0, 6, w, 5); });
      cell('tag', (w, h) => { x.fillStyle = '#FFFDF6'; rr(4, 4, w - 8, h - 8, 12); x.fill(); x.strokeStyle = R; x.lineWidth = 5; x.stroke(); x.fillStyle = R; x.font = f(40); x.fillText('عيدك', w / 2, 32); x.fillText('مبارك', w / 2, 68); });
      cell('star', () => { const q = [[40, 40, 1], [118, 26, .8], [160, 92, 1], [92, 96, 1.1], [30, 130, .85], [150, 160, .9], [80, 164, .8]]; q.forEach(([a, b, k], i) => { x.save(); x.translate(a, b); x.scale(k, k); x.rotate(i); x.fillStyle = 'rgba(255,253,246,.85)'; if (i % 2) { x.beginPath(); x.arc(0, 0, 17, .5, 5.6); x.arc(7, -2, 13, 5.3, .8, true); x.fill(); } else F('rgba(255,253,246,.85)', 'M0-19l5.500 13 14 1-10.500 9 3.500 14L0 10.500-12.500 18-9 4-19.500-5l14-1z'); x.restore(); }); });
      cell('leaf', () => { F('#3D8F47', 'M68 84Q14 74 20 14q48 4 48 70zM70 84q50-6 48-58-44 4-48 58z'); S('#2B6B35', 5, 'M68 84Q52 46 34 28M71 82q14-34 34-44'); });
      cell('wave', (w, h) => { let d = `M0 ${h}V26`; for (let i = 0; i < 8; i++) d += `q16-32 32 0t32 0`; F('#FFFDF6', d + `V${h}z`); });
      cell('scrib', () => { S(B, 5, 'M12 40q16-34 26-8t22-6 20 10 24-12 18 14 26-8 22 2M20 52h120'); });
      cell('num', () => { x.fillStyle = B; x.font = f(50); x.fillText('هش!', 88, 32); });
    };
    atlasT = new T.CanvasTexture(cv); atlasT.anisotropy = 4; atlasT.userData = { keep: 1 }; paint(); if (document.fonts && document.fonts.load) document.fonts.load('400 40px Lalezar', 'قابل للكسر').then(() => { paint(); atlasT.needsUpdate = true; }).catch(() => {}); return atlasT;
  }
  // وجه بطبقتين في صورة واحدة: الأعلى العينان (تتحركان وترمشان)، والأسفل الفم وما عليه من علامات
  const faces = {}; const faceTex = (m, mk) => faces[m + mk] || (faces[m + mk] = (() => { const c = document.createElement('canvas'); c.width = 320; c.height = 480; const t = new T.CanvasTexture(c), x = c.getContext('2d'), L = Cast.face2(m, 60, 54, 16, mk); t.userData = { keep: 1, left: 2, wait: [] };
    L.forEach((s, i) => { const im = new Image(); im.onload = () => { x.drawImage(im, 0, i * 240, 320, 240); t.needsUpdate = true; if (!--t.userData.left) t.userData.wait.splice(0).forEach((f) => f()); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240" viewBox="26 34 68 51">${s}</svg>`); }); return t; })());

  /* ---------- الخامة: نسخة لكل شخصية (العظام ولون الوجه) وبرنامج رسم واحد للجميع ---------- */
  const VTX = `attribute vec4 q;uniform mat4 uB[${NB}];`, BONE = `mat4 bM=uB[int(q.y+.5)];`;
  const depthOf = (u) => new T.ShaderMaterial({ uniforms: { uB: u }, vertexShader: `${VTX}void main(){${BONE}gl_Position=projectionMatrix*modelViewMatrix*(bM*vec4(position,1.));}`, fragmentShader: 'void main(){gl_FragColor=vec4(1.);}' });
  function mat() {
    const U = { uB: { value: new Float32Array(NB * 16) }, uFc2: { value: null }, uLk: { value: new Float32Array([0, 0, 1, 0]) }, uTn: { value: new Float32Array(4) }, uPr: { value: atlas() } };
    const m = new T.MeshToonMaterial({ color: '#fff', vertexColors: true, gradientMap: ramp }); m.userData.karton = 1;
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uFire: FX.fire, uFc: FX.fc, uRim: FX.rim, uRk: FX.rk, uGr: FX.gr }, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VTX}varying float vKd;varying vec3 vOp,vWp;varying vec2 vQ;`).replace('#include <beginnormal_vertex>', `${BONE}vec3 objectNormal=normalize(mat3(bM)*normal);`).replace('#include <shadowmap_vertex>', '#define shadowNormalBias shadowNormalBias*2.4\n#include <shadowmap_vertex>').replace('#include <begin_vertex>', 'vec3 transformed=(bM*vec4(position,1.)).xyz;vKd=q.x;vQ=q.zw;vOp=position;vWp=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vKd;varying vec3 vOp,vWp;varying vec2 vQ;uniform vec4 uFire[4];uniform vec3 uFc,uRim;uniform float uRk,uGr;uniform sampler2D uFc2,uPr;uniform vec4 uLk,uTn;${NOI}
          bool is(float k){return abs(vKd-k)<.5;}
          vec3 card(vec3 c){vec3 g=abs(cross(dFdx(vOp),dFdy(vOp)));float u=g.x>g.z&&g.x>g.y?vOp.z:vOp.x,k=1.-smoothstep(.011,.030,length(fwidth(vOp)));c*=.92+.15*nN(vOp*vec3(7.,2.4,7.));if(k>0.){c*=1.+k*.05*sin(u*112.);float r=abs(nN(vOp*2.2+3.7)-.5);c*=1.+k*(.16*smoothstep(.016,.002,r)-.10*smoothstep(.030,.018,abs(r-.022)))*step(.50,nN(vOp*1.4+9.));}return c;}
          vec3 ink(vec3 c,vec4 t){return mix(c,pow(t.rgb/max(t.a,.004),vec3(2.2)),t.a);}`).replace('#include <color_fragment>', `#include <color_fragment>
        {vec3 c=diffuseColor.rgb;float px=max(fwidth(vQ.x),fwidth(vQ.y));
        if(is(${CARD}.))c=card(c);
        else if(is(${FLUTE}.)){float k=1.-smoothstep(.02,.075,px),y=vQ.y,d=abs(y-.5-.29*sin(vQ.x*46.));vec3 f=mix(vec3(.20,.09,.03),c*1.03,smoothstep(.17,.09,d));f=mix(f,c,step(y,.14)+step(.86,y));c=mix(c*.70,f,k);}
        else if(is(${PRINT}.)){vec4 t=texture2D(uPr,vQ);c=ink(card(c),t*.96);}
        else if(is(${TAPE}.)){c*=.96+.10*step(.5,fract((vOp.x+vOp.y+vOp.z)*3.1));}
        else if(is(${WOOD}.)){c*=.86+.26*nN(vOp*vec3(5.,17.,5.));}
        else if(is(${CLOTH}.)){float w=nN(vOp*vec3(9.,2.2,9.));c*=.92+.16*w;}
        else if(is(${SHM}.)||is(${GHT}.)){vec2 g=vQ*(is(${SHM}.)?9.5:15.),i=floor(g),f=abs(fract(g)-.5);float on=mod(i.x+i.y,2.),r=f.x+f.y,k=1.-smoothstep(.05,.16,px);
          if(is(${SHM}.)){float s=smoothstep(.40,.33,r)*on*(.55+.45*smoothstep(.06,.12,abs(r-.20)));c=mix(c,vec3(.62,.035,.03),mix(.30,s,k));}else c*=1.-.05*k*on*smoothstep(.44,.32,r);c*=.95+.08*nN(vOp*vec3(7.,2.,7.));}
        else if(is(${WRAP}.)){float w=fract(vQ.y*8.5+.32*sin(vQ.x*2.+.6)+.10*sin(vQ.x*5.));c*=mix(.70,1.03,smoothstep(.0,.22,w));}
        else if(is(${LACE}.)){vec2 g=vQ*vec2(5.2,9.),f=abs(fract(g)-.5);float r=f.x+f.y,k=1.-smoothstep(.03,.12,px);c=mix(c,vec3(.60,.40,.16),k*.75*smoothstep(.06,.02,abs(r-.32)));c*=1.-.35*k*smoothstep(.12,.05,r);}
        else if(is(${FACE}.)){vec2 f=vQ,e=f-uLk.xy;e.y=(e.y-.608)/max(uLk.z,.05)+.608;float s=sin(uLk.w),o=cos(uLk.w);vec2 mm=vec2(.5,.608),r=e-mm;e=mm+vec2(r.x*o-r.y*s,r.x*s+r.y*o);
          vec4 a=texture2D(uFc2,vec2(e.x,.5+.5*clamp(e.y,.004,.996))),b=texture2D(uFc2,vec2(f.x,.5*clamp(f.y,.004,.996)));if(e.x<0.||e.x>1.||e.y<0.||e.y>1.)a=vec4(0.);c=ink(ink(card(c),a),b);}
        c*=mix(.68,1.,smoothstep(.34,.98,vColor.a*3.2));
        if(uTn.a>0.){float l=dot(c,vec3(.3,.59,.11));c=mix(c,uTn.rgb*(.45+.75*sqrt(l)),uTn.a);}
        diffuseColor.rgb=c;}`).replace('#include <opaque_fragment>', `{
        vec3 Vd=normalize(vViewPosition),Ln=vec3(0.,1.,0.),Lc=vec3(1.);
        #if NUM_DIR_LIGHTS>0
        Ln=directionalLights[0].direction;Lc=directionalLights[0].color/3.14159;
        #endif
        float d=dot(normal,Ln),fr=pow(1.-clamp(dot(normal,Vd),0.,1.),2.6);
        outgoingLight+=uRim*Lc*fr*(.35+.65*smoothstep(-.35,.6,d))*uRk*(.45+diffuseColor.rgb);
        if(is(${METAL}.)||is(${GLOSS}.)||is(${TAPE}.)){vec3 h=normalize(Ln+Vd);float sp=pow(max(dot(normal,h),0.),is(${METAL}.)?42.:26.);outgoingLight+=Lc*smoothstep(.25,.6,sp)*(is(${METAL}.)?.75:is(${GLOSS}.)?.42:.16);if(is(${METAL}.)){float up=reflect(-Vd,normal).y;outgoingLight*=mix(.80,1.16,smoothstep(-.35,.45,up));}}
        else outgoingLight+=diffuseColor.rgb*vec3(1.,.42,.22)*Lc*smoothstep(-.5,.0,d)*(1.-smoothstep(.0,.42,d))*.08;
        for(int i=0;i<4;i++){vec3 q=uFire[i].xyz-vWp;float L=dot(q,q);if(uFire[i].w>0.&&L<150.){vec3 n0=normalize((viewMatrix*vec4(normalize(q),0.)).xyz);float a=uFire[i].w/(1.+L*.11);float p=dot(normal,n0);outgoingLight+=diffuseColor.rgb*uFc*a*(smoothstep(-.25,.15,p)*.5+smoothstep(.3,.5,p)*.5+.12);}}
        if(is(${HULL}.))outgoingLight=diffuseColor.rgb;
        if(uGr>0.){vec3 x=outgoingLight*1.02;x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);float l=dot(x,vec3(.3,.59,.11));x=mix(vec3(l),x,1.03)*mix(vec3(.93,.98,1.10),vec3(1.04,1.,.94),smoothstep(.05,.55,l));outgoingLight=mix(outgoingLight,x,uGr);}
        }
        #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'karton'; return { m, U, depth: depthOf(U.uB) };
  }

  /* ---------- الأشكال الأساسية ---------- */
  const geo = (P, I, uv = null, wr = null) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); if (wr) g.setAttribute('wr', new T.Float32BufferAttribute(wr, 1)); g.setIndex(I); g.computeVertexNormals(); return g; };
  /* جسم من قطاعات مستطيلة مدوّرة الأركان من الأسفل إلى الأعلى: [y, العرض, العمق, x, z, لفّة]. wr مقدار استهلاك الحافة */
  function loft(secs, { r = .09, n = 2, m = 1, cap = 3, f = null } = {}) {
    const ring = ([, w, d, cx = 0, cz = 0, ro = 0]) => { const A = w / 2, B = d / 2, q = Math.min(r, A * .98, B * .98), o = [], c = Math.cos(ro), s = Math.sin(ro), push = (x, z, e) => o.push([cx + x * c + z * s, cz - x * s + z * c, e]);
      const arc = (x, z, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + i / n * 1.5708; push(x + Math.sin(a) * q, z + Math.cos(a) * q, i && i < n ? 1 : .32); } }, t = m ? .035 : 0, a1 = A - q - t, b1 = B - q - t, ok = m && a1 > .05 && b1 > .05;
      push(0, -B, 0); if (ok) push(-a1, -B, 0); arc(-A + q, -B + q, -3.1416); if (ok) { push(-A, -b1, 0); push(-A, b1, 0); } arc(-A + q, B - q, -1.5708); if (ok) { push(-a1, B, 0); push(a1, B, 0); } arc(A - q, B - q, 0); if (ok) { push(A, b1, 0); push(A, -b1, 0); } arc(A - q, -B + q, 1.5708); if (ok) push(a1, -B, 0); push(0, -B, 0); return o; };
    // صف دعم تحت الحافة العليا وفوق السفلى، فلا يمتد استهلاك الحافة على الوجه كله
    if (m) { secs = secs.slice(); const mid = (a, b, k) => [0, 1, 2, 3, 4, 5].map((i) => mix(a[i] || 0, b[i] || 0, k)), z = secs.length - 1, h1 = secs[z][0] - secs[z - 1][0]; if (h1 > .09) secs.splice(z, 0, mid(secs[z], secs[z - 1], .035 / h1)); const h0 = secs[1][0] - secs[0][0]; if (h0 > .09) secs.splice(1, 0, mid(secs[0], secs[1], .035 / h0)); }
    let R = secs.map(ring); if (R.some((o) => o.length !== R[0].length)) { m = 0; R = secs.map(ring); } const W = R[0].length, P = [], uv = [], wr = [], I = [], add = (x, y, z, u, v, e) => { if (f) [x, y, z] = f(x, y, z); P.push(x, y, z); uv.push(u, v); wr.push(e); return P.length / 3 - 1; };
    R.forEach((o, j) => { let u = 0; const e = j === 0 || j === R.length - 1 ? 1 : 0; o.forEach(([x, z, c], i) => { if (i) u += Math.hypot(x - o[i - 1][0], z - o[i - 1][1]); add(x, secs[j][0], z, u, secs[j][0], Math.max(e, c)); }); });
    for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < W - 1; i++) { const a = j * W + i, b = a + W; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const g1 = []; [[0, 1], [R.length - 1, 2]].forEach(([j, bit]) => { if (!(cap & bit)) return; const o = R[j], y = secs[j][0], cx = secs[j][3] || 0, cz = secs[j][4] || 0, c = add(cx, y, cz, cx, cz, 0), s = P.length / 3; o.forEach(([x, z]) => add(x, y, z, x, z, .5)); for (let i = 0; i < W - 1; i++) bit === 2 ? I.push(c, s + i, s + i + 1) : I.push(c, s + i + 1, s + i); g1.push(c); });
    return geo(P, I, uv, wr);
  }
  const boxG = (w, h, d, r = .05, o = {}) => loft([[-h / 2, w - .05, d - .05], [-h / 2 + .03, w, d], [h / 2 - .03, w, d], [h / 2, w - .05, d - .05]], Object.assign({ r, n: 1, m: 0 }, o));

  // الحد الأسود: يدمج الرؤوس المتطابقة ويدفعها للخارج بسماكة واحدة عن كل وجه، ثم يعكس اللف فيُرسم مع الجسم نفسه
  function hull(gs, l) {
    const V = new Map(), L = [], I = [], ED = new Map(), id = (x, y, z) => { const k = Math.round(x * 900) + '_' + Math.round(y * 900) + '_' + Math.round(z * 900); let i = V.get(k); if (i === undefined) { i = L.length; V.set(k, i); L.push({ p: [x, y, z], n: [] }); } return i; };
    gs.forEach(({ p, ix }) => { for (let t = 0; t < ix.length; t += 3) { const v = [0, 1, 2].map((k) => p[ix[t + k]]), a = v.map((q) => id(...q)); if (a[0] === a[1] || a[1] === a[2] || a[0] === a[2]) continue; const e = [0, 1, 2].map((k) => v[1][k] - v[0][k]), f = [0, 1, 2].map((k) => v[2][k] - v[0][k]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], s = Math.hypot(...n); if (s < 1e-9) continue; const u = n.map((q) => q / s); a.forEach((i) => { const N = L[i].n, w = N.find((q) => q[0] * u[0] + q[1] * u[1] + q[2] * u[2] > .97); if (!w) N.push(u); }); I.push(a[0], a[2], a[1]); a.forEach((i, k) => { const j = a[(k + 1) % 3], e = i < j ? i + '_' + j : j + '_' + i; if (ED.has(e)) ED.set(e, 0); else ED.set(e, [i, j, u]); }); } });
    const P = L.map(({ p, n }) => { let s = [0, 0, 0]; n.forEach((q) => { s = s.map((x, k) => x + q[k]); }); const h = Math.hypot(...s) || 1; s = s.map((x) => x / h); let d = 1; n.forEach((q) => { d = Math.min(d, q[0] * s[0] + q[1] * s[1] + q[2] * s[2]); }); const k = l * Math.min(1.55, 1 / Math.max(.4, d)); return [p[0] + s[0] * k, p[1] + s[1] * k, p[2] + s[2] * k]; });
    // حافة مفتوحة (قماش بطبقة واحدة): شريط أسود يلتف حولها من الجهتين
    const O = new Map(), rim = [...ED.values()].filter(Boolean); rim.forEach(([i, j, u]) => { const a = L[i].p, b = L[j].p, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], o = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], s = Math.hypot(...o) || 1; [i, j].forEach((k) => { const w = O.get(k) || [0, 0, 0]; O.set(k, w.map((x, q) => x + o[q] / s)); }); });
    const at = new Map(); O.forEach((o, i) => { const s = Math.hypot(...o) || 1, p = L[i].p; at.set(i, P.length); P.push(p.slice(), p.map((x, k) => x + o[k] / s * l * 1.05)); }); rim.forEach(([i, j]) => { const a = at.get(i), b = at.get(j); I.push(a, a + 1, b + 1, a, b + 1, b, a, b + 1, a + 1, a, b, b + 1); });
    return { P, I };
  }

  /* ---------- البنّاء ---------- */
  function kit(ao, wear) {
    const P = [], N = [], Q = [], D = [], I = [], hP = [], hI = [], hB = [], X = new T.Vector3(), Y = new T.Vector3(), c = new T.Color(), w0 = new T.Color(wear); let bone = 0, pv = [0, 0, 0];
    const b = {
      // ما بعدها يتبع العظمة i ومحورها p (بإحداثيات الجسم)
      on(i = 0, p = [0, 0, 0]) { bone = i; pv = p; return b; }, get bone() { return bone; },
      add(g, col, kd = CARD, l = LW * .74, m = null, o = {}) {
        const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, w = g.attributes.wr, s = P.length / 3, nm = m ? new T.Matrix4().copy(m).invert().transpose() : null, flip = !!(m && m.determinant() < 0) !== !!o.flip, ps = []; c.set(col); const [cr, cg, cb] = [c.r, c.g, c.b];
        for (let i = 0; i < p.count; i++) { X.fromBufferAttribute(p, i); Y.fromBufferAttribute(n, i); if (m) { X.applyMatrix4(m); Y.transformDirection(nm); } if (o.flip) Y.negate(); ps.push([X.x, X.y, X.z]); const e = w && o.wear !== 0 ? w.getX(i) * (o.wear === undefined ? .42 : o.wear) : 0; P.push(X.x - pv[0], X.y - pv[1], X.z - pv[2]); N.push(Y.x, Y.y, Y.z); Q.push(mix(cr, w0.r, e), mix(cg, w0.g, e), mix(cb, w0.b, e), ao ? ao(X.y, bone) : 1);
          let uu, vv; if (o.uv || (u && kd !== CARD && !o.pl) || (w && u)) { uu = u.getX(i); vv = u.getY(i); } else { uu = Math.abs(Y.x) > Math.abs(Y.z) ? X.z : X.x; vv = Math.abs(Y.y) > .75 ? X.z : X.y; } if (o.cell) { const q = CELL[o.cell]; uu = (q[0] + 1.5 + uu * (q[2] - 3)) / AW; vv = 1 - (q[1] + 1.5 + (1 - vv) * (q[3] - 3)) / AH; } D.push(kd, bone, uu, vv); }
        const ix = g.index ? Array.from(g.index.array) : [...Array(p.count).keys()], t = []; for (let i = 0; i < ix.length; i += 3) { const a = flip ? [ix[i], ix[i + 2], ix[i + 1]] : [ix[i], ix[i + 1], ix[i + 2]]; t.push(...a); I.push(a[0] + s, a[1] + s, a[2] + s); }
        if (l) b.ink([{ p: ps, ix: t }], l); g.dispose(); if (o.keep) o.keep.push({ p: ps, ix: t }); return b; },
      ink(gs, l) { const h = hull(gs, l), s = hP.length / 3; h.P.forEach((p) => { hP.push(p[0] - pv[0], p[1] - pv[1], p[2] - pv[2]); hB.push(bone); }); h.I.forEach((i) => hI.push(i + s)); },
      // لوح كرتون مضلّع: وجهان، ومقطع يظهر فيه التموّج
      board(f, nu, nv, th, co, ci, l = LW * .74, o = {}) { const g0 = surf(f, nu, nv), p = g0.attributes.position, n = g0.attributes.normal, W = nu + 1, ps = (s) => { const a = []; for (let i = 0; i < p.count; i++) a.push(p.getX(i) + n.getX(i) * th * s, p.getY(i) + n.getY(i) * th * s, p.getZ(i) + n.getZ(i) * th * s); return a; }, A = ps(.5), B = ps(-.5), ix = Array.from(g0.index.array), rv = []; for (let i = 0; i < ix.length; i += 3) rv.push(ix[i], ix[i + 2], ix[i + 1]);
        const lp = []; for (let i = 0; i < nu; i++) lp.push(i); for (let j = 0; j < nv; j++) lp.push(j * W + nu); for (let i = nu; i > 0; i--) lp.push(nv * W + i); for (let j = nv; j > 0; j--) lp.push(j * W); lp.push(0); const eP = [], eU = [], eI = []; let len = 0; const at = (a, i) => a.slice(i * 3, i * 3 + 3);
        for (let k = 0; k < lp.length - 1; k++) { const a = at(A, lp[k]), a2 = at(B, lp[k]), q = at(A, lp[k + 1]), q2 = at(B, lp[k + 1]), d = Math.hypot(a[0] - q[0], a[1] - q[1], a[2] - q[2]), s = eP.length / 3; eP.push(...a, ...a2, ...q2, ...q); eU.push(len, 1, len, 0, len + d, 0, len + d, 1); len += d; eI.push(s, s + 1, s + 2, s, s + 2, s + 3); }
        const keep = []; b.add(geo(A, ix), co, o.kd === undefined ? CARD : o.kd, 0, null, { keep }); b.add(geo(B, rv), ci, o.kd === undefined ? CARD : o.kd, 0, null, { keep }); b.add(geo(eP, eI, eU), o.edge || KL, FLUTE, 0, null, { keep, uv: 1 }); if (l) b.ink(keep, l); g0.dispose(); return b; },
      // ملصق أو ختم على وجه الجسم. F(الجهة، s، y، بعد) موضع على السطح، وbase لون ما تحته
      stick(name, F, side, x, y, w, h, base, { rot = 0, nu = 1, nv = 1, off = .008, part = 1 } = {}) { const cs = Math.cos(rot), sn = Math.sin(rot), g = surf((u, v) => { const a = (u - .5) * w, q = (v - .5) * h; return F(side, x + a * cs - q * sn, y + a * sn + q * cs, off); }, nu, nv), uv = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) uv.push(i / nu * part, j / nv); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); return b.add(g, base, name === '.' ? CARD : PRINT, 0, null, name === '.' ? { pl: 1 } : { uv: 1, cell: name }); },
      // الوجه: مرسوم على الكرتون نفسه
      face(F, y, s, base, { round = 0, off = .01, x = 0, nv = round ? 6 : 1 } = {}) { const kx = .86, w = s * 1.333 * kx, nu = round ? 12 : 1, g = surf((u, v) => F('F', x + (u - .5) * w, y + (v - .5) * s, off), nu, nv), uv = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) uv.push(.5 + (i / nu - .5) * kx, j / nv); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); return b.add(g, base, FACE, 0, null, { uv: 1 }); },
      // قماش مفتوح (بلا سماكة) على شبكة، skip(i, j) يفتح فيه فتحة
      cloth(f, nu, nv, col, kd, l, { loop = false, skip = null, uv = null } = {}) { const g = surf(f, nu, nv, loop); if (skip) { const ix = [], W = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) if (!skip(i, j)) { const a = j * W + i, q = a + W; ix.push(a, a + 1, q, a + 1, q + 1, q); } g.setIndex(ix); } if (uv) { const a = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) a.push(...uv(i / nu, j / nv)); g.setAttribute('uv', new T.Float32BufferAttribute(a, 2)); } const yy = g.attributes.position, dn = yy.getY(0) > yy.getY(yy.count - 1) + 1e-4; return b.add(g, col, kd, l, null, uv ? { uv: 1, flip: dn } : { pl: 1, flip: dn }); }, // من أعلى إلى أسفل يُقلب وجهه
      done() { const n = P.length / 3, nI = I.length, g = new T.BufferGeometry(), m = hP.length / 3, A = new Float32Array((n + m) * 3), NN = new Int8Array((n + m) * 4), CC = new Uint16Array((n + m) * 4), QQ = new Float32Array((n + m) * 4), ink = new T.Color(INK); A.set(P); A.set(hP, n * 3);
        for (let i = 0; i < n + m; i++) { const a = i < n; for (let k = 0; k < 3; k++) { NN[i * 4 + k] = a ? Math.round(N[i * 3 + k] * 127) : k === 1 ? 127 : 0; CC[i * 4 + k] = Math.round(cl(a ? Q[i * 4 + k] : [ink.r, ink.g, ink.b][k]) * 65535); } CC[i * 4 + 3] = a ? Math.round(cl(Q[i * 4 + 3]) * 65535) : 65535; if (a) for (let k = 0; k < 4; k++) QQ[i * 4 + k] = D[i * 4 + k]; else { QQ[i * 4] = HULL; QQ[i * 4 + 1] = hB[i - n]; } }
        g.setAttribute('position', new T.BufferAttribute(A, 3)); g.setAttribute('normal', new T.BufferAttribute(NN, 4, true)); g.setAttribute('color', new T.BufferAttribute(CC, 4, true)); g.setAttribute('q', new T.BufferAttribute(QQ, 4)); const ix = I.concat(hI.map((i) => i + n)); g.setIndex(n + m > 65535 ? ix : new T.BufferAttribute(new Uint16Array(ix), 1)); g.boundingSphere = new Sphere(); g.boundingSphere.center.set(0, 1.15, 0); g.boundingSphere.radius = 2.5; g.userData = { n: nI, keep: 1 }; return g; }
    };
    return b;
  }
  const Sphere = (() => { const g = new T.BoxGeometry(1, 1, 1); g.computeBoundingSphere(); const S = g.boundingSphere.constructor; g.dispose(); return S; })();

  const line = (l) => (y) => { let i = 0; while (i < l.length - 2 && y > l[i + 1][0]) i++; return mix(l[i][1], l[i + 1][1], cl((y - l[i][0]) / (l[i + 1][0] - l[i][0]))); };
  // مواضع على سطح الجسم: صندوق (قد يضيق إلى أعلى) أو أسطوانة. الجهات F أمام، B خلف، L يسار، R يمين
  const flat = (W, D, z0 = 0) => { const w = typeof W === 'function' ? W : () => W, d = typeof D === 'function' ? D : () => D; return (s, a, y, o = 0) => (s === 'F' ? [a, y, z0 + d(y) / 2 + o] : s === 'B' ? [-a, y, z0 - d(y) / 2 - o] : s === 'L' ? [-w(y) / 2 - o, y, z0 + a] : [w(y) / 2 + o, y, z0 - a]); };
  const round = (R) => { const r = typeof R === 'function' ? R : () => R; return (s, a, y, o = 0) => { const q = r(y) + o, t = a / r(y) + { F: 0, R: 1.5708, B: 3.1416, L: -1.5708 }[s]; return [Math.sin(t) * q, y, Math.cos(t) * q]; }; };
  // خط بين نقطتين كشريط لاصق مزخرف
  const tapeTo = (b, F, side, x, y, len, w, base, up = 0, o = {}) => b.stick('sadu', F, side, x, y, len, w, base, Object.assign({ rot: up ? 1.5708 : 0, part: Math.min(1, len / (w * 10.6)) }, o));

  return { K, T, C, INK, cl, mix, ss, KR, KL, KD, CREAM, RED, YEL, GOLD, STEEL, DARK, LEA, BLK, BLK2, WHT, PLAIN, CARD, METAL, WOOD, TAPE, CLOTH, FLUTE, PRINT, SHM, GHT, FACE, GLOSS, WRAP, LACE, UP, AL, AR, LG, RG, X1, X2, X3, NB, mul, lerp, hex, atlas, faceTex, mat, geo, loft, boxG, hull, kit, line, flat, round, tapeTo, surf, lathe, tube, ballG, cylG, limbG, M, LW };
};
