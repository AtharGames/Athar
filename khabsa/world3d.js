/* =========================================================
   خبصة | عدّة العالم ثلاثي الأبعاد، مشتركة بين كل الألعاب
   W3.load() → Promise<K>  ثم  K.stage(host, opt) يفتح مشهدًا جاهزًا (إضاءة، سماء، عشب، ظل)
   المظهر: كرتون بحد أسود سميك وثلاث درجات ظل. وحدة القياس: عرض ملعب القولف 18.
   three.js 0.188 (رخصة MIT، lib/three-LICENSE.txt)
   ========================================================= */
window.W3 = (() => {
  'use strict';
  const INK = '#2B2118', C = { ink: INK, kraft: '#D9A566', dark: '#B97F40', light: '#E9BF85', tape: '#F2E3B6', cream: '#FFF6E3', red: '#E8593F', yel: '#F7C94B', blue: '#4DB2E3', foam: '#BFE9FA', grass: '#7CC957', grass2: '#86D160', leaf: '#3D9A44', leaf2: '#59B552', stone: '#B9C4C9', soil: '#5E8F3A', sky: '#BFE8F7' };
  const src = new URL('lib/three.js', document.currentScript.src).href, NQS = new URL('img/naqsh.webp?v=1', document.currentScript.src).href;
  /* فتح الرسم: قد يرفضه المتصفح لحظة (ذاكرة مزدحمة، تبويبات كثيرة، أو بطاقة الرسوم تعيد تشغيل نفسها) ثم يعود، فلا نحكم على الجوال من أول رفض.
     W3.ok() المتصفح يعرف WebGL2 أصلًا   W3.load() يجرّب خمس مرات خلال خمس ثوانٍ، ثم يرفض   W3.warn(e) يُستدعى في catch عند من لا بديل له: يسجّل السبب ويظهر زر «أعد المحاولة» ومعه رمز: 1 رفض المتصفح، 2 لم تنزل المكتبة، 3 انقطع وسط الجولة، 4 خطأ في المشهد */
  const glOK = () => typeof WebGL2RenderingContext !== 'undefined', nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const probe = () => { try { const g = document.createElement('canvas').getContext('webgl2'), x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return !!g; } catch { return false; } };
  const fail = (code, m) => Object.assign(new Error(m || code), { code });
  const ready = async () => { for (const w of glOK() ? [0, 250, 750, 1500, 2500] : []) { if (w) await nap(w); if (probe()) return; } throw fail('gl', 'المتصفح رفض فتح الرسم'); };
  const bring = async () => { for (const w of [0, 700, 2000]) { if (w) await nap(w); try { return await import(src + (w ? '?r=' + w : '')); } catch { /* نعيد التنزيل */ } } throw fail('net', 'لم تصل مكتبة الرسم'); };
  let bar = null; const fine = () => { if (bar) bar.remove(); bar = null; };
  const oops = (code) => { if (bar && bar.isConnected) return; bar = document.createElement('div'); bar.className = 'oops card'; bar.setAttribute('role', 'alert');
    bar.innerHTML = '<b>الرسم ما فتح على جوالك</b><button class="btn push" type="button">أعد المحاولة</button><small></small>'; bar.lastChild.textContent = `ترجع لنفس الجولة. إن تكرر فسكّر التبويبات الثانية (رمز ${{ gl: 1, net: 2, lost: 3 }[code] || 4})`;
    bar.querySelector('button').onclick = () => { try { const n = +sessionStorage.getItem('khabsa-oops') || 0; sessionStorage.setItem('khabsa-oops', n + 1); if (n) W3.low = true; } catch { /* تجاهل */ } location.reload(); }; document.body.append(bar); };
  const warn = (e) => { console.warn('[khabsa] 3d', e && (e.stack || e.message)); oops((e && e.code) || 'sc'); };
  let job = null;
  // «رسم خفيف»: يختاره اللاعب من الرئيسية لجوال يثقل، ويبقى محفوظًا على جهازه
  let low = false; try { low = localStorage.getItem('khabsa-low') === '1'; } catch { /* تجاهل */ }
  // لوحات أسماء اللاعبين: { الاسم: لون لوحته أو null }. يملؤها app.js، وبها يعرف المشهد أي لوحة اسم لاعب
  let who = {}; const nameOf = (t) => (t === 'أنت' ? t : t in who ? t : t.endsWith('..') ? Object.keys(who).find((n) => n.startsWith(t.slice(0, -2))) : undefined);
  let hurt = false; // انقطع الرسم مرة في هذه الجلسة: ما بعدها يُرسم أخف
  const load = () => ready().then(() => job || (job = bring().then(kit).catch((e) => { job = null; throw e; })));

  function kit(T) {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // ثلاث درجات ظل بينها انتقال قصير، فلا تتكسّر حافة الظل على الأسطح المنحنية
    const grad = (() => { const n = 64, a = new Uint8Array(n), s = (p, q, x) => { x = Math.max(0, Math.min(1, (x - p) / (q - p))); return x * x * (3 - 2 * x); }; for (let i = 0; i < n; i++) { const x = i / (n - 1); a[i] = Math.round(255 * (.55 + .27 * s(.42, .5, x) + .18 * s(.7, .8, x))); } const t = new T.DataTexture(a, n, 1, T.RedFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; })();
    /* خامة البيئة (نسخة خفيفة من تقنيات الغزوات للجوال): حافة مضيئة جهة الشمس، وتعتيم بنفسجي دافئ أسفل الجدران حيث تلتقي بالأرض،
       وتبقيع خافت يكسر اللون المصمت. gnd: أرض برقع لونية وتموّج رمل وحصى. القيم المشتركة في ENV يضبطها stage */
    const ENV = { gy: { value: 0 }, rim: { value: new T.Color('#FFF1CF') }, t: { value: 0 } };
    const HN = 'float eH(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float eN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(eH(i),eH(i+vec2(1,0)),f.x),mix(eH(i+vec2(0,1)),eH(i+vec2(1,1)),f.x),f.y);}';
    /* نقش الأسطح (kits/naqsh.py، من تضاريس خامات Poly Haven برخصة CC0): سبع طبقات في صورة واحدة تُحمّل مع أول مشهد، وتضيف ظلًا وضوءًا مرسومين فوق لون اللعبة نفسه.
       0 عشب، 1 رمل متموّج، 2 تراب وحصى، 3 ثلج، 4 بلاط، 5 لياسة طين، 6 طبقات صخر. إن لم تصل أو اختار اللاعب «رسم خفيف» فالأسطح ملساء كما كانت.
       الأرض (groundM) تأخذ طبقتها من نوعها، والأرض المرسومة على لوحة بـK.naqsh، والجدران والصخور من لونها في SK، وتبقى بعد K.bake بلا نداء رسم إضافي */
    const NL = 7, tex4 = (a, z) => { const t = new T.DataTexture(a, z, z, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = z > 1 ? 1008 /* LinearMipmapLinear، ليس في نسختنا المختصرة من المكتبة */ : T.LinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = z > 1; t.anisotropy = z > 1 ? 4 : 1; t.needsUpdate = true; return t; }, flatA = tex4(new Uint8Array(4).fill(128), 1), NU = { uNq: { value: flatA }, uNr: { value: flatA }, uNk: { value: 0 } }; let nqJob = 0, nqOk = 0;
    const naqshOn = () => { NU.uNk.value = low || !nqOk ? 0 : 1; if (nqJob || low) return; nqJob = 1; const i = new Image(); i.onerror = () => { nqJob = 0; }; i.onload = () => { const z = i.naturalWidth, c = document.createElement('canvas'); c.width = z; c.height = z * NL; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, z, z * NL).data, n = z * z, A = [0, 4].map((o) => { const a = new Uint8Array(n * 4).fill(128); for (let l = 0; l < 4 && o + l < NL; l++) for (let k = 0, q = (o + l) * n * 4; k < n; k++) a[k * 4 + l] = d[q + k * 4]; return a; });
      NU.uNq.value = tex4(A[0], z); NU.uNr.value = tex4(A[1], z); nqOk = 1; NU.uNk.value = low ? 0 : 1; }; i.src = NQS; };
    const SK = { '#D9A66A': 5, '#C48F55': 5, '#EBC791': 5, '#D98E52': 6, '#C1743F': 6, '#EBB07A': 6, '#9A8976': 6, '#9C9488': 6, '#8FA08A': 6, '#7FA56E': 6, '#C9824A': 6, '#D9955A': 6, '#B56F3B': 6, '#EDBE86': 6, '#E39B5F': 6, '#C08A52': 5 };
    const NQ = { u: NU, fn: `uniform sampler2D uNq,uNr;uniform float uNk;
        float nq1(vec2 p,float l){return l<3.5?texture2D(uNq,p)[int(l+.1)]:texture2D(uNr,p)[int(l-3.9)];}
        float nq(vec2 p,float l){return (nq1(p,l)-.502)*1.15+(nq1(mat2(.966,.259,-.259,.966)*p*.39+.37,l)-.502)*.95;}
        vec3 nqC(vec3 c,float d,float k){d=clamp(d*k,-1.,1.);return c*mix(vec3(1.),vec3(.66,.58,.68),max(-d,0.))+(c*.24+.02)*max(d,0.);}
        vec3 nqW(vec3 c,float l,vec3 p,vec3 n,float k){if(l<.5||uNk<.5)return c;vec3 a=abs(n);float s=l>5.5?.16:.26;return nqC(c,a.y>.72?nq(p.xz*s,l):(mix(nq1(vec2(p.x,-p.y)*s,l),nq1(vec2(p.z,-p.y)*s,l),smoothstep(-.15,.15,a.x-a.z))-.502)*1.7,k);}`,
      // لون الرأس، ومعه رقم الطبقة إن جاء من bake (اللون + ضعف الرقم)
      col: '#if defined(USE_COLOR)||defined(USE_COLOR_ALPHA)||defined(USE_INSTANCING_COLOR)\n{vec3 vc=vColor.rgb;if(vc.r>1.5&&SKB>.5){sk=floor(vc.r*.5+.02);vc.r-=sk*2.;}diffuseColor.rgb*=vc;}\n#endif\n' };
    const GL = { grass: ['0.', '.12', '.85'], sand: ['1.', '.045', '1.05'], snow: ['3.', '.10', '1.1'], stone: ['4.', '.12', '1.'] }; // نوع الأرض: الطبقة، والمقياس، والشدة
    const env = (m, gnd = 0) => { const B = gnd && { value: new T.Color(gnd.b) }; m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uGy: ENV.gy, uRim: ENV.rim }, NU); if (gnd) s.uniforms.uB = B; else s.uniforms.uSk = { value: m.userData.sk || 0 };
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp,vWn,vLp,vLn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=position;vLn=objectNormal;{vec4 w0=vec4(position,1.);vec3 n0=objectNormal;\n#ifdef USE_INSTANCING\nw0=instanceMatrix*w0;n0=mat3(instanceMatrix)*n0;\n#endif\nvWp=(modelMatrix*w0).xyz;vWn=normalize(mat3(modelMatrix)*n0);}');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp,vWn,vLp,vLn;uniform float uGy;uniform vec3 uRim${gnd ? ',uB' : ''};${gnd ? HN : 'uniform float uSk;'}${NQ.fn}`).replace('#include <color_fragment>', (gnd ? '#include <color_fragment>\n' : `float sk=uSk;\n#define SKB 1.\n${NQ.col}/*kit*/diffuseColor.rgb=nqW(diffuseColor.rgb,sk,vLp,normalize(vLn),.95);\n`) + (gnd ? `{vec2 g=vWp.xz;float n=eN(g*.17)*.68+eN(g*.6+7.)*.32;diffuseColor.rgb=mix(diffuseColor.rgb,uB,smoothstep(.49,.53,n)*.85);diffuseColor.rgb*=1.-.05*smoothstep(.63,.655,n);
          ${gnd.kind === 'sand' ? 'float w=sin(g.y*1.9+sin(g.x*.33)*2.4+n*7.);diffuseColor.rgb*=1.-.05*smoothstep(.74,.9,w)*smoothstep(.35,.6,eN(g*.09+3.));' : ''}
          vec2 q=g*${gnd.kind === 'grass' ? 'vec2(1.5,.8)' : '1.05'},c=floor(q),f=fract(q)-.5;float h=eH(c+4.);vec2 o=(vec2(eH(c+11.),eH(c+23.))-.5)*.62;float r=length((f-o)*${gnd.kind === 'grass' ? 'vec2(2.8,.75)' : 'vec2(1.,1.35)'});diffuseColor.rgb*=1.-${gnd.kind === 'snow' ? '.05' : '.15'}*step(.66,h)*(1.-smoothstep(.055,.085,r));
          ${GL[gnd.kind] ? `if(uNk>.5)diffuseColor.rgb=nqC(diffuseColor.rgb,nq(g*${GL[gnd.kind][1]},${GL[gnd.kind][0]}),${GL[gnd.kind][2]}*${gnd.kind === 'sand' ? 'smoothstep(.42,.68,eN(g*.19+21.))' : '(.45+.75*smoothstep(.3,.62,eN(g*.13+21.)))'});` : ''}}`
          : '{float e=sin(vWp.x*1.9+sin(vWp.z*1.7+vWp.y*2.1)*1.3)*sin(vWp.z*2.3+sin(vWp.x*1.3-vWp.y*1.7)*1.4),sd=1.-smoothstep(.35,.75,abs(vWn.y));diffuseColor.rgb*=1.+.03*e;diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.80,.73,.78),vec3(1.),smoothstep(-.1,1.7,vWp.y-uGy)),sd);}'))
        .replace('#include <opaque_fragment>', gnd ? '#include <opaque_fragment>' : `{vec3 L0=vec3(0.,1.,0.);
          #if NUM_DIR_LIGHTS>0
          L0=directionalLights[0].direction;
          #endif
          float fr=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);fr*=fr*fr;outgoingLight+=uRim*fr*(.10+.90*smoothstep(-.2,.6,dot(normal,L0)))*.34*(.35+diffuseColor.rgb);}
          #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'env' + (gnd ? gnd.kind : ''); return m; };
    // أرض مرسومة على لوحة (map): الطبقة من لون البقعة نفسها، فالأخضر عشب، والرمادي حصى، والبيج warm (1 رمل، 2 تراب)، والأزرق بلا نقش. K.naqsh(خامة, { warm, k الشدة })
    const naqsh = (m, { warm = 2, k = 1 } = {}) => { const was = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : ''; m.onBeforeCompile = (s, r) => { was.call(m, s, r); Object.assign(s.uniforms, NU, { uNw: { value: warm }, uNa: { value: k } });
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vNq;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvNq=(modelMatrix*vec4(position,1.)).xz;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vNq;uniform float uNw,uNa;${HN}${NQ.fn}`).replace('#include <map_fragment>', `#include <map_fragment>
          if(uNk>.5){vec3 c=diffuseColor.rgb;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),gy=step(mx-mn,mx*.3),gr=step(c.r*1.06,c.g)*step(c.b*1.1,c.g)*(1.-gy),bl=step(c.r*1.25,c.b)*(1.-gy);
            float l=gr>.5?0.:gy>.5?2.:uNw,z=l<.5?.12:l<1.5?.045:.13,e=eN(vNq*(l>.5&&l<1.5?.19:.13)+21.);diffuseColor.rgb=nqC(c,nq(vNq*z,l),uNa*(1.-bl)*(gy>.5?.75:l>.5&&l<1.5?1.05:.85)*(l>.5&&l<1.5?smoothstep(.42,.68,e):.5+.7*smoothstep(.3,.62,e)));}`); }; m.customProgramCacheKey = () => 'nq' + key; return m; };
    // ماء حيّ فوق رسمته: شبكة ضوء تتحرك وتموّج خفيف. K.wet(خامة)
    const wet = (m) => { m.onBeforeCompile = (s) => { s.uniforms.uT = ENV.t; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp;uniform float uT;${HN}`).replace('#include <map_fragment>', '#include <map_fragment>\n{vec2 p=vWp.xz*.62;float a=eN(p+vec2(uT*.30,uT*.12)),b=eN(p*1.6-vec2(uT*.22,-uT*.26)),r=1.-abs(a-b)*2.4;diffuseColor.rgb*=.90+.18*a;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.98,1.),smoothstep(.84,.95,r)*.34);}'); }; m.customProgramCacheKey = () => 'wet'; return m; };
    const mats = {}, mat = (c, o = {}) => { const k = c + JSON.stringify(o); return mats[k] || (mats[k] = env(Object.assign(new T.MeshToonMaterial(Object.assign({ color: c, gradientMap: grad }, o)), { userData: { sk: SK[String(c).toUpperCase()] || 0 } }))); };
    const grounds = {}, groundM = (th) => { const k = th.ground + th.b + th.kind; return grounds[k] || (grounds[k] = env(new T.MeshToonMaterial({ color: th.ground, gradientMap: grad }), { b: th.b || th.ground, kind: th.kind || 'grass' })); };
    /* السماء: قبة بتدرّج من لون الضباب عند الأفق إلى زرقة أعلى، وتوهّج جهة الشمس، وسحب كرتونية تمشي ببطء */
    const domeM = (fog, zen, sun, dir, cl) => new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { uH: { value: fog }, uZ: { value: new T.Color(zen) }, uS: { value: dir.clone().normalize() }, uC: { value: new T.Color(sun) }, uT: { value: 0 }, uK: { value: cl } },
      vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position=p.xyww;}',
      fragmentShader: `varying vec3 vD;uniform vec3 uH,uZ,uS,uC;uniform float uT,uK;${HN}
        void main(){vec3 d=normalize(vD);float h=clamp(d.y,0.,1.);vec3 c=mix(uH,uZ,smoothstep(.0,.62,h));float s=max(dot(d,uS),0.);c+=uC*(s*s*s*s*.10+pow(s,60.)*.22);
        if(uK>0.&&d.y>.03){vec2 q=d.xz/(d.y+.22)*vec2(1.5,2.3)+vec2(uT*.012,0.);float n=eN(q)*.55+eN(q*2.3+5.)*.3+eN(q*5.1)*.15,m=smoothstep(.57,.60,n),k=smoothstep(.70,.73,n+.06*eN(q*3.));c=mix(c,mix(mix(uH,vec3(1.),.72),vec3(1.),k),m*uK*smoothstep(.03,.16,d.y));}
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        }` });
    const flat = (c, o = {}) => { const k = 'f' + c + JSON.stringify(o); return mats[k] || (mats[k] = new T.MeshBasicMaterial(Object.assign({ color: c }, o))); };
    const inkM = flat(INK, { side: T.BackSide }), LW = .075; // سماكة الحد
    const shadow = (m) => { m.castShadow = m.receiveShadow = true; return m; };
    // قطعة بحدّها الأسود: g الشكل، big الشكل نفسه مكبّرًا بسماكة الحد
    const part = (g, big, c) => { const q = new T.Group(), m = shadow(new T.Mesh(g, typeof c === 'string' ? mat(c) : c)); q.add(m); if (big) q.add(new T.Mesh(big, inkM)); q.body = m; return q; };
    /* الأشكال: كلها ترجع Group مركزه وسط القطعة. w العرض(x) h الارتفاع(y) d العمق(z) */
    const box = (w, h, d, c, l = LW) => part(new T.BoxGeometry(w, h, d), l && new T.BoxGeometry(w + l * 2, h + l * 2, d + l * 2), c);
    const cyl = (r1, r2, h, c, n = 20, l = LW) => part(new T.CylinderGeometry(r1, r2, h, n), l && new T.CylinderGeometry(r1 + l, r2 + l, h + l * 2, n), c);
    let SG = [20, 14]; const lod = (f) => { SG = [10, 7]; try { return f(); } finally { SG = [20, 14]; } }; // كرات أخف للعوالم الكبيرة
    const ball = (r, c, l = LW) => part(new T.SphereGeometry(r, ...SG), l && new T.SphereGeometry(r + l, ...SG), c);
    const cone = (r, h, c, n = 20, l = LW) => part(new T.ConeGeometry(r, h, n), l && new T.ConeGeometry(r + l * 1.4, h + l * 3, n), c);
    const at = (o, x = 0, y = 0, z = 0, ry = 0) => { o.position.set(x, y, z); if (ry) o.rotation.y = ry; return o; };
    const group = (...a) => { const g = new T.Group(); a.forEach((x) => x && g.add(x)); return g; };
    // دمج مجموعة ثابتة في شبكتين (ملوّن وحد) حتى يخف الرسم على الجوال
    function bake(root) {
      root.updateMatrixWorld(true); const inv = new T.Matrix4().copy(root.matrixWorld).invert(), sets = {}, keep = [], N = new T.Vector3(), V = new T.Vector3(), M = new T.Matrix4();
      root.traverse((o) => { if (!o.isMesh) return; if (o.material.map || o.material.transparent || o.userData.live) { keep.push(o); return; } const k = o.material === inkM ? 'ink' : o.material.isMeshBasicMaterial ? 'flat' : 'toon'; (sets[k] = sets[k] || []).push(o); });
      const out = new T.Group(); keep.forEach((o) => { const m = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld); const c = o.clone(); c.matrixAutoUpdate = true; m.decompose(c.position, c.quaternion, c.scale); out.add(c); });
      Object.keys(sets).forEach((k) => { const P = [], NN = [], CC = []; sets[k].forEach((o) => { M.multiplyMatrices(inv, o.matrixWorld); const nm = new T.Matrix4().copy(M).invert().transpose(), g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = g.attributes.position, n = g.attributes.normal, c = o.material.color, sk = k === 'toon' ? (o.material.userData.sk || 0) * 2 : 0;
          for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i).applyMatrix4(M); P.push(V.x, V.y, V.z); N.fromBufferAttribute(n, i).transformDirection(nm); NN.push(N.x, N.y, N.z); CC.push(c.r + sk, c.g, c.b); } });
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(NN, 3)); if (k !== 'ink') g.setAttribute('color', new T.Float32BufferAttribute(CC, 3));
        const m = new T.Mesh(g, k === 'ink' ? inkM : k === 'flat' ? flat('#fff', { vertexColors: true, side: T.DoubleSide }) : mat('#fff', { vertexColors: true })); if (k === 'toon') shadow(m); out.add(m); });
      return out;
    }
    // لوحة قماش إلى خامة. draw(ctx, w, h)
    const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
    const svgTex = (svg, w, h, after) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(canvasTex(w, h, (x) => { x.drawImage(i, 0, 0, w, h); if (after) after(x, w, h); })); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
    const decal = (w, h, draw, px = 128) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: canvasTex(Math.round(px * w / h), px, draw), transparent: true })); return m; };
    // نص عربي مجسّم على لوحة: K.label('سعد', { bg, color, h }) يواجه الكاميرا دائمًا
    function label(text, o = {}) { const h = o.h || .62, px = 64, nm = nameOf(text), bg = nm && who[nm] && (!o.bg || o.bg === C.cream) ? who[nm] : o.bg || C.cream; const m = document.createElement('canvas').getContext('2d'), f = `400 ${px * .72}px Lalezar,Tahoma,sans-serif`; m.font = f; const w = Math.ceil(m.measureText(text).width + px * .7);
      const t = canvasTex(w, px, (x) => { x.fillStyle = bg; x.strokeStyle = INK; x.lineWidth = 7; x.fillRect(0, 0, w, px); x.strokeRect(3, 3, w - 6, px - 6); x.fillStyle = o.color || INK; x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(text, w / 2, px * .52); });
      const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: !o.top })); s.scale.set(h * w / px, h, 1); s.renderOrder = o.top ? 9 : 0; if (nm !== undefined) s.userData.tag = { me: o.bg === C.yel, k: 0, a: 1 }; return s; }

    // توهّج ناعم حول فانوس أو نار: K.glow(القطر, اللون). يُضاف للمشهد مباشرة لا داخل bake
    let glT = null; const glow = (d = 3, c = '#FFB347', op = .75) => { if (!glT) glT = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.25, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }); const m = new T.SpriteMaterial({ map: glT, color: c, transparent: true, opacity: op, blending: 2, depthWrite: false }); m.userData.keep = true; const s = new T.Sprite(m); s.scale.setScalar(d); return s; };
    // نار مخيم: حصى وحطب ولهب يتراقص. g.tick(t)
    const fire = (s = 1) => { const b = new T.Group(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, q = ball(.2, i % 2 ? C.stone : '#9AA7AD', .05); q.scale.y = .75; b.add(at(q, Math.cos(a) * .72, .12, Math.sin(a) * .72)); } [0, 1, 2].forEach((i) => { const l = cyl(.09, .11, 1.05, '#7A4B2A', 8, .05); l.rotation.set(1.25, i * 2.1, 0); b.add(at(l, 0, .22, 0)); l.rotation.set(1.25, i * 2.1, 0); });
      const g = group(bake(b)), fl = [[.34, 1, C.red], [.25, .74, '#F59A2E'], [.15, .48, '#FFE48A']].map(([r, h, c], i) => { const m = new T.Mesh(new T.ConeGeometry(r, h, 9), flat(c)); m.geometry.translate(0, h / 2, 0); m.position.set(0, .2, i * .07); g.add(m); return m; }), gl = glow(4.4, '#FF9A3C', .55); gl.position.y = .7; g.add(gl); g.scale.setScalar(s); g.tick = (t) => { if (still) return; const q = Math.floor(t * 12) / 12; fl.forEach((m, i) => { m.scale.set(1 + .12 * Math.sin(q * 9 + i), 1 + .2 * Math.sin(q * 13 + i * 2), 1); m.rotation.z = .12 * Math.sin(q * 7 + i * 1.7); }); gl.material.opacity = .5 + .08 * Math.sin(q * 11); }; return g; };

    /* ---------- الطبيعة والكراتين ---------- */
    const tree = (r = 1) => { const g = group(at(cyl(.2 * r, .26 * r, .9 * r, C.dark, 10), 0, .45 * r)); [[0, 1.5, 0, .95, C.leaf], [.6, 1.15, .25, .66, C.leaf], [-.62, 1.2, .1, .7, C.leaf], [.05, 1.1, .6, .68, C.leaf], [-.12, 2.05, .1, .6, C.leaf2]].forEach(([x, y, z, q, c]) => g.add(at(ball(q * r, c), x * r, y * r, z * r))); return g; };
    const stone = (r = .6) => { const g = ball(r, C.stone); g.scale.y = .72; g.position.y = r * .42; return group(g); };
    const flower = (c = C.cream) => { const g = group(at(cyl(.04, .04, .42, C.leaf, 6, 0), 0, .21)); for (let i = 0; i < 5; i++) { const a = i * 1.257; g.add(at(ball(.11, c, .03), Math.cos(a) * .15, .46, Math.sin(a) * .15)); } g.add(at(ball(.09, C.yel, .02), 0, .5)); return g; };
    const tuft = () => { const g = new T.Group(); [-.12, 0, .12].forEach((x, i) => { const m = cone(.05, .34 + (i === 1 ? .1 : 0), C.leaf, 5, 0); m.position.set(x, .17, 0); m.rotation.z = -x * 2.4; g.add(m); }); return g; };
    // كرتونة مقفولة بشريط: القاعدة على الأرض
    const crate = (w = 2, h = 1.6, d = 2, tape = C.tape) => { const g = group(at(box(w, h, d, C.kraft), 0, h / 2)); const s = Math.min(.55, Math.min(w, d) * .28), al = w >= d; g.add(at(box(al ? w + .02 : s, .02, al ? s : d + .02, tape, 0), 0, h + .012)); g.add(at(box(al ? .02 : s, h * .4, al ? s : .02, tape, 0), al ? w / 2 + .012 : 0, h * .8, al ? 0 : d / 2 + .012)); if (!al) return g; g.add(at(box(.02, h * .4, s, tape, 0), -w / 2 - .012, h * .8)); return g; };
    // كرتونة مفتوحة من فوق، يختبئ أو يسقط فيها أحد
    const openBox = (w = 2, h = 1.4, d = 2, c = C.kraft) => { const g = new T.Group(), k = .12; g.add(at(box(w, k, d, C.dark), 0, k / 2)); [[0, d / 2, w, k], [0, -d / 2, w, k], [w / 2, 0, k, d], [-w / 2, 0, k, d]].forEach(([x, z, a, b]) => g.add(at(box(a, h, b, c), x, h / 2, z))); [[0, d / 2, 0], [0, -d / 2, Math.PI], [w / 2, 0, Math.PI / 2], [-w / 2, 0, -Math.PI / 2]].forEach(([x, z, r]) => { const f = box((r % Math.PI ? d : w) * .96, .08, .7, C.light), p = group(at(f, 0, 0, .34)); p.position.set(x, h, z); p.rotation.set(0, r, 0); const q = group(p); p.children[0].rotation.x = .5; g.add(q); }); return g; };
    const flag = (c = C.red, h = 2.6) => { const g = group(at(cyl(.06, .06, h, C.cream, 8), 0, h / 2)); const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(1.3, -.42); s.lineTo(0, -.86); const e = (t) => { const x = new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); x.translate(0, 0, -t / 2); return x; }; const f = shadow(new T.Mesh(e(.09), mat(c, { side: T.DoubleSide }))), k = new T.Mesh(e(.05), flat(INK, { side: T.DoubleSide })); k.scale.set(1.12, 1.16, 1); k.position.set(-.02, .06, 0); const p = group(f, k); p.position.y = h - .04; g.add(p); g.cloth = p; return g; };

    /* ---------- الشخصيات ---------- الرسم والحركة في hero.js
       h = K.hero('3140')  ← مجموعة ارتفاعها نحو 2 (وأعلى قليلًا مع غطاء الرأس) وقاعدتها على الأرض ووجهها نحو +z
       h.mood('happy'|'idle'|'shock'|'dizzy'|'sly'|'wink'|'think'|'sleep'|'sour'|'angry')
       h.anim('idle'|'run'|'cheer'|'fall'|'wave'|'swing'|'ice')، و h.tick(الزمن بالثواني) كل إطار، و h.parts الأطراف للحركات الخاصة */
    const faces = {}; const faceTex = (m, mk = 0) => faces[m + mk] || (faces[m + mk] = (() => { const t = canvasTex(256, 192, () => {}), i = new Image(); i.onload = () => { t.image.getContext('2d').drawImage(i, 0, 0, 256, 192); t.needsUpdate = true; }; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="192" viewBox="26 34 68 51">${Cast.face(m, 60, 54, 16, 1, mk)}</svg>`); return t; })());
    // صندوق بحواف ناعمة
    const soft = (w, h, d, r) => { const q = r * .55, x = w / 2 - q, y = h / 2 - q, R = Math.max(.02, r - q), p = new T.Shape(); p.moveTo(-x + R, -y); p.lineTo(x - R, -y); p.quadraticCurveTo(x, -y, x, -y + R); p.lineTo(x, y - R); p.quadraticCurveTo(x, y, x - R, y); p.lineTo(-x + R, y); p.quadraticCurveTo(-x, y, -x, y - R); p.lineTo(-x, -y + R); p.quadraticCurveTo(-x, -y, -x + R, -y); const g = new T.ExtrudeGeometry(p, { depth: d - q * 2, bevelEnabled: true, bevelThickness: q, bevelSize: q, bevelSegments: 2, curveSegments: 3 }); g.translate(0, 0, -d / 2 + q); return g; };
    const rbox = (w, h, d, c, r = .16, l = LW) => part(soft(w, h, d, r), l && soft(w + l * 2, h + l * 2, d + l * 2, r + l), c);

    /* ---------- المشهد ----------
       S = K.stage(host, { ground: true, theme, sky, fov, clear خلفية شفافة })  theme من Land(K).themes
       S.scene, S.cam, S.add(...), S.fit(points, dir) يضع الكاميرا لتحتوي النقاط، S.loop((t, dt) => …), S.toScreen(x,y,z) → [%,%],
       S.ground(e) موضع اللمسة على الأرض {x,z}، S.puff(x,y,z,ألوان,عدد,قوة) قصاصات، S.shake(قوة), S.stop() */
    const LITE = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]lite=1/.test(location.search); // للاختبار المحلي على جهاز بلا بطاقة رسوم: رسم أخف، والمنطق كما هو
    const LQ = { pr: LITE ? .4 : low ? 1 : 1.8, sh: !LITE && !low }; W3.tune = () => { LQ.pr = LITE ? .4 : low ? 1 : 1.8; LQ.sh = !LITE && !low; }; // ما استقر عليه الجوال الضعيف يبقى للجولات التالية، فلا يتقطع أول كل جولة
    function stage(host, o = {}) {
      if (!o.clear) naqshOn();
      const gl = (q) => new T.WebGLRenderer(Object.assign({ antialias: !low && !hurt, alpha: !!o.clear, powerPreference: 'high-performance' }, q)); let r; try { r = gl(); } catch { try { r = gl({ antialias: false, powerPreference: 'default' }); } catch (e) { throw Object.assign(e, { code: 'gl' }); } } fine(); r.shadowMap.enabled = LQ.sh; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NoToneMapping;
      const el = r.domElement; el.className = 'gl'; host.append(el);
      // انقطاع الرسم وسط الجولة: المكتبة تعيده بنفسها إن سمح المتصفح، وإلا ظهر الزر بعد أربع ثوانٍ
      let cut = 0; el.addEventListener('webglcontextlost', () => { if (!live) return; hurt = true; LQ.pr = pr = 1; LQ.sh = r.shadowMap.enabled = false; cut = setTimeout(() => { if (live) oops('lost'); }, 4000); }); el.addEventListener('webglcontextrestored', () => { clearTimeout(cut); if (live) { fine(); size(); } }); let pr = Math.min(LQ.pr, devicePixelRatio || 1);
      const th = Object.assign({ sky: C.sky, ground: '#79C653', bounce: '#a8d68a', sun: '#fff3d6', b: '#86D160', zen: '#57B4E8', kind: 'grass' }, o.theme), sky = o.sky || th.sky, scene = new T.Scene(); scene.background = o.clear ? null : new T.Color(sky); scene.fog = new T.Fog(sky, 60, 130);
      const cam = new T.PerspectiveCamera(o.fov || 38, 1, .5, 220);
      ENV.gy.value = o.groundY || 0; scene.add(new T.HemisphereLight('#F1F7FF', th.bounce, 1.66)); const sun = new T.DirectionalLight(th.sun, 2.3); sun.position.set(-11, 24, 9);
      let dome = null; if (!o.clear && o.dome !== false) { dome = new T.Mesh(new T.SphereGeometry(10, 24, 16), domeM(scene.fog.color, th.zen, th.sun, sun.position, .8)); dome.frustumCulled = false; dome.renderOrder = -9; scene.add(dome); } sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); const q = o.reach || 16; Object.assign(sun.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 70 }); sun.shadow.bias = -.0012; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
      if (o.ground !== false) { const g = new T.Mesh(new T.PlaneGeometry(260, 260), groundM(th)); g.rotation.x = -Math.PI / 2; g.position.y = o.groundY === undefined ? 0 : o.groundY; g.receiveShadow = true; scene.add(g); }
      let live = true, raf = 0, fn = null, last = 0, t = 0, slow = 0, n = 0, bits = [], shk = 0, fitA = null; const base = new T.Vector3(), look = new T.Vector3(), ray = new T.Raycaster(), pl = new T.Plane(new T.Vector3(0, 1, 0), 0), V = new T.Vector3();
      // ملء الشاشة: اللوحة أكبر من صندوق اللعب (.field)، فالكاميرا تُضبط على الصندوق ويمتد المشهد حوله تحت الأزرار
      const fel = host.closest('.field') || host; let off = null; const frame = () => { if (off) cam.setViewOffset(off.w, off.h, off.x, off.y, off.W, off.H); else { cam.clearViewOffset(); } };
      const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; const a = host.getBoundingClientRect(), f = fel.getBoundingClientRect(); off = f.width > 9 && f.height > 9 && (a.width > f.width + 2 || a.height > f.height + 2) ? { w: f.width, h: f.height, x: a.left - f.left, y: a.top - f.top, W: a.width, H: a.height } : null; r.setPixelRatio(pr); r.setSize(w, h, false); cam.aspect = off ? off.w / off.h : w / h; if (o.minA) cam.fov = 2 * Math.atan(Math.tan((o.fov || 38) * Math.PI / 360) * Math.max(1, o.minA / cam.aspect)) * 180 / Math.PI; cam.updateProjectionMatrix(); frame(); if (fitA) S.fit(...fitA); };
      const ro = new ResizeObserver(size); ro.observe(host); if (fel !== host) ro.observe(fel);
      const bitG = new T.BoxGeometry(.24, .32, .04);
      const S = { T, K, scene, cam, sun, el, renderer: r, add: (...a) => { a.forEach((x) => scene.add(x)); return a[0]; },
        look(p, q2) { base.set(...p); look.set(...q2); cam.position.copy(base); cam.lookAt(look); cam.updateMatrixWorld(); },
        // يبعد الكاميرا في الاتجاه dir حتى تظهر كل النقاط. pad هامش (0..1)
        fit(pts, dir = [0, 1, .85], pad = .04) { fitA = [pts, dir, pad]; cam.clearViewOffset(); const D = new T.Vector3(...dir).normalize(), c = new T.Vector3(); pts.forEach((p) => c.add(V.set(...p))); c.multiplyScalar(1 / pts.length); let lo = 4, hi = 150; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; let mx = -9, mn = 9; for (let j = 0; j < 3; j++) { S.look(c.clone().addScaledVector(D, m).toArray(), c.toArray()); mx = -9; mn = 9; pts.forEach((p) => { V.set(...p).project(cam); mx = Math.max(mx, V.y); mn = Math.min(mn, V.y); }); const up = new T.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), sh = (mx + mn) / 2 * m * Math.tan(cam.fov * Math.PI / 360); c.addScaledVector(up, sh); } S.look(c.clone().addScaledVector(D, m).toArray(), c.toArray()); const ok = pts.every((p) => { V.set(...p).project(cam); return Math.abs(V.x) < 1 - pad && Math.abs(V.y) < 1 - pad && V.z < 1; }); ok ? hi = m : lo = m; } S.look(c.clone().addScaledVector(D, hi).toArray(), c.toArray()); frame(); return S; },
        get home() { return { p: base.clone(), l: look.clone() }; },
        loop(f) { fn = f; }, get time() { return t; },
        toScreen(x, y, z) { V.set(x, y, z).project(cam); return off ? [((V.x + 1) / 2 * off.W + off.x) / off.w * 100, ((1 - V.y) / 2 * off.H + off.y) / off.h * 100] : [(V.x + 1) * 50, (1 - V.y) * 50]; },
        ground(e, y = 0) { const b = el.getBoundingClientRect(); pl.constant = -y; ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); const p = new T.Vector3(); return ray.ray.intersectPlane(pl, p) ? p : null; },
        hit(e, list) { const b = el.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); return ray.intersectObjects(list, true)[0] || null; },
        puff(x, y, z, cols, k = 12, pw = 4) { if (still) return; for (let i = 0; i < k && bits.length < 90; i++) { const m = new T.Mesh(bitG, flat(cols[i % cols.length])); m.position.set(x, y, z); const a = i / k * 6.283 + Math.random(), v = pw * (.4 + Math.random() * .6); m.userData = { v: [Math.cos(a) * v, pw * (.8 + Math.random() * .9), Math.sin(a) * v], t: .7 + Math.random() * .5, r: Math.random() * 9 }; scene.add(m); bits.push(m); } },
        shake(p = .3) { if (!still) shk = p; },
        // آخر لقطة من الجولة تبقى خلفية لشاشة النتيجة (app.js)
        stop() { if (!live) return; live = false; cancelAnimationFrame(raf); ro.disconnect(); if (n && document.body.dataset.t === 'play' && !host.closest('.dm,#sheet')) try { r.render(scene, cam); const q = document.createElement('canvas'), z = 420 / Math.max(el.width, el.height); q.width = el.width * z; q.height = el.height * z; q.getContext('2d').drawImage(el, 0, 0, q.width, q.height); W3.shot = q; } catch { /* تجاهل */ } scene.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material && m.material.map && !Object.values(faces).includes(m.material.map) && !m.material.userData.keep) m.material.map.dispose(); }); r.dispose(); r.forceContextLoss(); el.remove(); } };
      /* غبار خفيف تحت أقدام من يركض: كل شخصية تُقاس سرعتها في المشهد نفسه، فلا تحتاج الألعاب أن تطلبه */
      let men = [], scan = 0, dustM = null, pf = []; const DN = 26, W0 = new T.Vector3(), Mx = new T.Matrix4(), Q0 = new T.Quaternion();
      const dust = (dt) => { if (still || low || o.dust === false || !(dt > 0)) return; if ((scan -= dt) < 0) { scan = .8; men = []; scene.traverse((h) => { if (h.tick && h.mood && h.parts) men.push(h); }); } if (!men.length) return;
        if (!dustM) { dustM = new T.InstancedMesh(new T.IcosahedronGeometry(.2, 1), new T.MeshBasicMaterial({ color: new T.Color(th.dust || th.ground).lerp(new T.Color('#fff'), .6), transparent: true, opacity: .6, depthWrite: false }), DN); dustM.frustumCulled = false; dustM.raycast = () => {}; scene.add(dustM); }
        men.forEach((h) => { h.getWorldPosition(V); const k = h.getWorldScale(W0).x, u = h.userData, d = u.dx === undefined ? 0 : Math.hypot(V.x - u.dx, V.z - u.dz) / k, dy = u.dx === undefined ? 9 : Math.abs(V.y - u.dy) / k; u.dx = V.x; u.dy = V.y; u.dz = V.z; if (!h.visible || d > 1.6 || dy / dt > .9 || d / dt < 2.2) return; u.dw = (u.dw || 0) + d; if (u.dw > .9) { u.dw = 0; if (pf.length < DN) pf.push({ x: V.x + (Math.random() - .5) * .3 * k, y: V.y + .1 * k, z: V.z + (Math.random() - .5) * .3 * k, t: 0, k: k * (.7 + Math.random() * .6) }); } });
        pf = pf.filter((q) => (q.t += dt * 2.1) < 1); for (let i = 0; i < DN; i++) { const q = pf[i], s = q ? q.k * Math.sin(Math.min(1, q.t * 1.5 + .12) * 3.1416 * .5) * (1 - q.t * q.t) : 0; dustM.setMatrixAt(i, Mx.compose(q ? W0.set(q.x, q.y + q.t * .45 * q.k, q.z) : W0.set(0, -99, 0), Q0, V.set(s, s * .8, s))); } dustM.instanceMatrix.needsUpdate = true; };
      /* أسماء متلاصقة: الأقرب للكاميرا يبقى مكانه، ومن خلفه ترتفع لوحته فوقه أو تشفّ. الإزاحة في مركز اللوحة، فلا يتغير موضع اللاعب */
      let tags = [], tscan = 0; const up = new T.Vector3(), TP = new T.Vector3();
      const tidy = (dt) => { if ((tscan -= dt) < 0) { tscan = .5; tags = []; scene.traverse((m) => { if (m.userData.tag) tags.push(m); }); } if (tags.length < 2) return; const W = host.clientWidth || 1, H = host.clientHeight || 1; up.setFromMatrixColumn(cam.matrixWorld, 1); const L = [];
        tags.forEach((m) => { let q = m, v = true; while (q && v) { v = q.visible; q = q.parent; } if (!v || !m.parent) return; m.getWorldPosition(TP); m.getWorldScale(V); const h = V.y, r = V.x / V.y; V.copy(TP).project(cam); if (V.z > 1) return; const x = V.x * W / 2, y = -V.y * H / 2; V.copy(TP).addScaledVector(up, h).project(cam); const hp = Math.abs(-V.y * H / 2 - y) || 1; L.push({ m, u: m.userData.tag, x, y, h: hp, w: hp * r }); });
        L.sort((a, b) => b.u.me - a.u.me || b.y - a.y); const P = [];
        L.forEach((q) => { let k = 0, far = false; for (let i = 0; i < 6; i++) { const o2 = P.find((p) => Math.abs(p.x - q.x) < (p.w + q.w) * .47 && Math.abs(p.Y - (q.y - k * q.h)) < (p.h + q.h) * .47); if (!o2) break; k = (q.y - o2.Y) / q.h + (o2.h + q.h) * .5 / q.h; if (k > 2.6) { k = 0; far = true; break; } } q.Y = q.y - k * q.h; if (!far) P.push(q); const e = Math.min(1, dt * 11), u = q.u; u.k += (k - u.k) * e; u.a += ((far ? .25 : 1) - u.a) * e; q.m.center.set(.5, .5 - u.k); q.m.material.opacity = u.a; }); };
      const step = (ts) => { if (!live) return; raf = requestAnimationFrame(step); const raw = (ts - last) / 1000 || 0, dt = Math.min(.05, raw); last = ts; t += dt;
        // جوال ضعيف: نخفف الدقة ثم الظل
        if (raw < .5 && ++n > 20) { slow = slow * .95 + raw * .05; if (n > 80 && slow > .03) { n = 0; slow = 0; if (pr > 1) { LQ.pr = pr = Math.max(1, pr * .7); size(); } else if (r.shadowMap.enabled) { LQ.sh = r.shadowMap.enabled = false; scene.traverse((m) => { if (m.material) m.material.needsUpdate = true; }); } } }
        bits = bits.filter((m) => { const u = m.userData; u.t -= dt; if (u.t <= 0) { scene.remove(m); return false; } u.v[1] -= 13 * dt; m.position.x += u.v[0] * dt; m.position.y = Math.max(.05, m.position.y + u.v[1] * dt); m.position.z += u.v[2] * dt; m.rotation.set(u.r + t * 6, u.r, t * 5); return true; });
        ENV.t.value = still ? 0 : Math.floor(t * 12) / 12; if (dome) dome.material.uniforms.uT.value = still ? 0 : t; if (fn) fn(t, dt); dust(dt); tidy(dt); if (shk > .01) { cam.position.x += (Math.random() - .5) * shk; cam.position.y += (Math.random() - .5) * shk; shk *= .88; } r.render(scene, cam); };
      size(); raf = requestAnimationFrame(step); return S;
    }
    const K = { T, C, INK, still, mat, env, wet, naqsh, NQ, groundM, glow, fire, flat, part, box, cyl, ball, lod, cone, at, group, bake, canvasTex, svgTex, decal, label, tree, stone, flower, tuft, crate, openBox, flag, rbox, faceTex, stage, shadow };
    return Object.assign(K, Heroes(K, { LW, inkM, shadow, faceTex }));
  }
  const W3 = { load, ok: glOK, warn, C, tune() {}, get low() { return low; }, set low(v) { low = !!v; try { localStorage.setItem('khabsa-low', low ? '1' : '0'); } catch { /* تجاهل */ } W3.tune(); }, get who() { return who; }, set who(v) { who = v || {}; } };
  return W3;
})();
