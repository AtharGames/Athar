/* =========================================================
   نُقرة | طبقة رسم صغيرة فوق WebGL2 (بلا مكتبة): مصفوفات، وبرامج، وخامات، وظل، ومظلّلات العالم
   ========================================================= */
window.GL = (() => {
  'use strict';
  /* ---------- مصفوفات 4×4 (أعمدة) والمحور z للأعلى ---------- */
  const M = {
    id: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
    mul(a, b, o = new Float32Array(16)) { for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
    persp(fy, as, n, f) { const t = 1 / Math.tan(fy / 2), o = new Float32Array(16); o[0] = t / as; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
    ortho(l, r, b, t, n, f) { const o = new Float32Array(16); o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n); o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); o[15] = 1; return o; },
    look(e, c, u) { const s = V.norm(V.sub(e, c)), x = V.norm(V.cross(u, s)), y = V.cross(s, x); return new Float32Array([x[0], y[0], s[0], 0, x[1], y[1], s[1], 0, x[2], y[2], s[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(s, e), 1]); },
    place(p, rz, k = 1) { const c = Math.cos(rz) * k, s = Math.sin(rz) * k; return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, k, 0, p[0], p[1], p[2], 1]); },
    // من مصفوفة 3×4 للفيزياء (صفوف)
    pose(q) { return new Float32Array([q[0], q[3], q[6], 0, q[1], q[4], q[7], 0, q[2], q[5], q[8], 0, q[9], q[10], q[11], 1]); },
    pt(m, p) { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14], m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]]; }
  };
  const V = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len: (a) => Math.hypot(a[0], a[1], a[2]), norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] };

  /* ---------- المظلّلات ---------- */
  const HEAD = '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2DShadow; precision mediump sampler2DArray;\n';
  const FRAME = `layout(std140) uniform Frame { mat4 uVP; vec4 uEye; vec4 uSun; vec4 uSunC; vec4 uTop; vec4 uHor; vec4 uGnd; mat4 uSh; mat4 uSs; vec4 uK; vec4 uFog; vec4 uCut; vec4 uA0; vec4 uA1; vec4 uCup; };\n`; // uK: زمن، نقوش، ظل، تعريض. uFog: مدى، كثافة، ظل الغيم
  // سماء الورشة: تدرج، ونافذة ضوء ناعمة تنعكس على الطلاء
  const SKY = `
vec3 skyc(vec3 r) { float h = r.z; vec3 c = mix(uHor.rgb, uTop.rgb, smoothstep(0.0, .75, h)); return mix(c, uGnd.rgb, smoothstep(.02, -.35, h)); }
vec3 envc(vec3 r) { vec3 c = skyc(r); vec3 a = normalize(uSun.xyz + vec3(0., 0., .35)), u = normalize(cross(a, vec3(0., 0., 1.))), w = cross(u, a); float d = dot(r, a); vec2 q = vec2(dot(r, u), dot(r, w)) / max(d, .01); float box = d > 0. ? smoothstep(.34, .24, abs(q.x)) * smoothstep(.46, .34, abs(q.y)) : 0.; float bar = smoothstep(.0, .025, abs(q.x)) * smoothstep(.0, .03, abs(q.y - .04)); return c + uSunC.rgb * box * bar * 1.7; }
float bayer(vec2 p) { ivec2 q = ivec2(p) & 3; int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); return (float(m[q.y * 4 + q.x]) + .5) / 16.; }
float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 tone(vec3 c) { c *= uK.w; float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max(c.r, max(c.g, c.b)); const float s = .72; if (p > s) { float d = 1. - s, n = 1. - d * d / (p + d - s); c *= n / p; float g = 1. - 1. / (.15 * (p - n) + 1.); c = mix(c, vec3(n), g); } return pow(max(c, 0.), vec3(1. / 2.2)); }\n`;
  const SHADOW = `float cloud(vec2 p) { p = p * .082 + vec2(uK.x * .034, uK.x * .015); float a = sin(p.x + 1.7 * sin(p.y * .61 + .4)) * sin(p.y * 1.13 + 1.3 * sin(p.x * .53 + 2.1)) + .22 * sin(p.x * 2.9 + p.y * 2.1); return smoothstep(.12, .72, a); } // ظل الغيم يمشي على الأرض
uniform sampler2DShadow uShD; uniform sampler2DShadow uShS;
float tap(sampler2DShadow t, vec3 q, float r) { vec2 k = vec2(r) / vec2(textureSize(t, 0)); return (texture(t, q + vec3(-k.x, -k.y * .4, 0.)) + texture(t, q + vec3(k.x * .4, -k.y, 0.)) + texture(t, q + vec3(k.x, k.y * .4, 0.)) + texture(t, q + vec3(-k.x * .4, k.y, 0.))) * .25; }
float shade(sampler2DShadow t, mat4 m, vec3 p, float r) { vec3 q = (m * vec4(p, 1.)).xyz * .5 + .5; if (q.x < .01 || q.y < .01 || q.x > .99 || q.y > .99 || q.z > .999) return 1.; return tap(t, q, r); }\n`;
  const LITV = `${HEAD}${FRAME}
layout(location=0) in vec3 aP; layout(location=1) in vec2 aM; layout(location=2) in vec3 aN; layout(location=3) in vec2 aU; layout(location=4) in vec2 aL;
uniform vec4 uQ; uniform highp sampler2D uPal;
#ifdef MOVER
uniform mat4 uM;
#endif
#ifdef INST
layout(location=5) in vec4 iA; layout(location=6) in vec4 iB; layout(location=7) in vec2 iC; uniform float uSway; uniform vec2 uBnd; out float vF;
// النخلة أو الشجرة التي تقف بين العين والهدف تختفي كلها
float clr(vec3 T, vec3 P, float r, float h) { vec2 D = T.xy - uEye.xy; float l = max(length(D), .01), t = dot(P.xy - uEye.xy, D) / (l * l); if (t < -r / l || t > 1. - .1 / l) return 1.; vec3 q = mix(uEye.xyz, T, clamp(t, 0., 1.)); return max(smoothstep(-.1, .35, length(P.xy - q.xy) - r), smoothstep(.0, -.5, P.z + h + .2 - q.z)); }
#endif
out vec3 vP; out vec3 vN; out vec4 vC; out vec4 vE; out vec3 vU; out vec4 vG; out vec2 vL; out vec3 vA; out vec3 vO; out vec3 vM;
void main() {
  vec3 p = uQ.xyz + aP * uQ.w; vO = p; vec2 o = aN.xy / 127.; vec3 n = vec3(o, 1. - abs(o.x) - abs(o.y)); if (n.z < 0.) n.xy = (1. - abs(n.yx)) * vec2(n.x >= 0. ? 1. : -1., n.y >= 0. ? 1. : -1.); n = normalize(n); vM = n;
  ivec2 m = ivec2(int(aM.x + .5), 0); vec4 c = texelFetch(uPal, m, 0), e = texelFetch(uPal, m + ivec2(0, 1), 0), g = texelFetch(uPal, m + ivec2(0, 2), 0);
  c.rgb = pow(c.rgb, vec3(2.2)); e.rgb = pow(e.rgb, vec3(2.2)); vA = vec3(aM.y / 255., 1., 1.);
#ifdef INST
  float h = p.z * iA.w; vec3 q = vec3(p.x * iB.x - p.y * iB.y, p.x * iB.y + p.y * iB.x, p.z) * iA.w; n.xy = vec2(n.x * iB.x - n.y * iB.y, n.x * iB.y + n.y * iB.x);
  float w = uSway * h * h * .012; q.x += w * (sin(uK.x * 1.3 + iA.x * .7 + iA.y * .4) + .4 * sin(uK.x * 3.1 + iA.x * 2.)); q.y += w * .6 * cos(uK.x * 1.1 + iA.y * .6); q.z += uSway * .06 * length(p.xy) * sin(uK.x * 1.9 + iA.x + p.x * 2. + p.y * 3.); p = q + iA.xyz; vA.yz = iC; vF = 1.; { float r = uBnd.x * iA.w * .9, h = uBnd.y * iA.w; if (h > .8) { if (uCut.w > .01) vF = min(vF, clr(uCut.xyz, iA.xyz, r, h)); if (uCup.w > .01) vF = min(vF, clr(uCup.xyz, iA.xyz, r, h)); } } c.rgb *= 1. + iB.z * .14; c.g *= 1. - iB.z * .03;
#endif
#ifdef MOVER
  p = (uM * vec4(p, 1.)).xyz; n = mat3(uM) * n;
#endif
  vP = p; vN = n; vC = c; vE = vec4(e.rgb, aN.z / 255. * e.a); float gr = texelFetch(uPal, m + ivec2(0, 3), 0).r; vU = vec3(gr > .5 ? aU / 512. * g.y * 8. : vec2(g.y * 8.), floor(g.x * 255. + .5)); vG = vec4(c.a, g.z, g.w, 1. - gr); vL = aL; gl_Position = uVP * vec4(p, 1.);
}`;
  const LITF = `${HEAD}${FRAME}${SKY}${SHADOW}
in vec3 vP; in vec3 vN; in vec4 vC; in vec4 vE; in vec3 vU; in vec4 vG; in vec2 vL; in vec3 vA; in vec3 vO; in vec3 vM; out vec4 o;
uniform sampler2DArray uDet; uniform float uDim; // حفرة غير التي نلعبها: تخفت وتبرد حتى لا تختلط بساحتنا
#ifdef LM
uniform sampler2D uInd, uSunM; uniform float uMax, uLate; // uLate: الحفر لم تصل بعد، فلا نرسم ظلالها على الأرض وحدها
#endif
#ifdef FADE
uniform float uFade;
#endif
#ifdef INST
in float vF;
#endif
void main() {
#ifdef INST
  if (vF < .97 && bayer(gl_FragCoord.xy) >= vF) discard;
#endif
#ifdef FADE
  if (grain(floor(gl_FragCoord.xy)) > uFade) discard;
#endif
  vec3 N = normalize(vN), V = normalize(uEye.xyz - vP); float dist = length(uEye.xyz - vP);
  if (uCut.w > .01) { vec3 ab = uCut.xyz - uEye.xyz; float L = length(ab); ab /= L; vec3 q = vP - uEye.xyz; float s = dot(q, ab); if (s < L - .55 && vP.z > uCut.z + (vN.z > .72 ? .95 : .22)) { float r = length(q - ab * s), R = mix(.35, .85, clamp(s / L, 0., 1.)) * uCut.w; if (r < R && bayer(gl_FragCoord.xy) > smoothstep(.7, 1., r / R)) discard; } }
  // النقش: للخشب والورق إحداثيات محفوظة، ولغيرهما إسقاط من موضع السطح على أقرب محور
  vec3 gu = vU, ox = dFdx(vO), oy = dFdy(vO); vec2 ux = dFdx(vU.xy), uy = dFdy(vU.xy); if (vG.w > .5) { vec3 a = abs(vM); float k = vU.x; if (a.z >= a.x && a.z >= a.y) { gu.xy = vO.xy * k; ux = ox.xy * k; uy = oy.xy * k; } else if (a.x >= a.y) { gu.xy = vO.yz * k; ux = ox.yz * k; uy = oy.yz * k; } else { gu.xy = vO.xz * k; ux = ox.xz * k; uy = oy.xz * k; } }
  vec3 d = vec3(.5); float near = uK.y * smoothstep(34., 12., dist); if (near > .01) d = mix(d, textureGrad(uDet, gu, ux, uy).rgb, near);
  float l = (d.r - .5) * 2. * vG.y, e = smoothstep(.12, .75, vE.a + l * .22); vec3 c = mix(vC.rgb * (1. + l * .6), vE.rgb, e * .85);
  vec3 dx = dFdx(vP), dy = dFdy(vP); float dt = ux.x * uy.y - ux.y * uy.x; vec3 B = N;
  if (near > .01 && abs(dt) > 1e-9) { vec3 t = (dx * uy.y - dy * ux.y) / dt, b = (dy * ux.x - dx * uy.x) / dt; B = normalize(N - (normalize(t) * (d.g - .5) + normalize(b) * (d.b - .5)) * vG.y * 1.1); }
#ifdef LM
  vec3 ind = pow(texture(uInd, vL).rgb, vec3(2.2)) * uMax; float sun = pow(texture(uSunM, vL).r, 1.6); ind *= (1. + (dot(B, N) - 1.) * 1.5) * vec3(1. + uTop.w, 1. + uHor.w, 1. + uGnd.w); sun *= clamp(1. + (dot(B, uSun.xyz) - dot(N, uSun.xyz)) * 1.4, 0., 1.6);
  if (uLate > .002) { ind = mix(ind, mix(uA1.rgb, uA0.rgb, B.z * .5 + .5), uLate); sun = mix(sun, max(dot(B, uSun.xyz), 0.), uLate); }
#else
  float ao = vA.x; vec3 ind = mix(uA1.rgb, uA0.rgb, B.z * .5 + .5) * mix(.3, 1., ao) * vA.z; float nl = max(dot(B, uSun.xyz), 0.), sun = nl * vA.y;
#ifdef INST
  ind = mix(uA1.rgb * 1.25, uA0.rgb * 1.08, B.z * .5 + .5) * mix(.42, 1., ao) * vA.z; float bk = max(dot(-B, uSun.xyz), 0.); sun = (nl * .85 + .5 * bk) * vA.y * smoothstep(-.05, .32, ao); c *= mix(vec3(1.), vec3(1.25, 1.18, .72), min(bk * 1.4, 1.) * step(.5, vG.x));
#endif
#ifdef MOVER
  sun *= shade(uShS, uSs, vP + N * .03, 1.4);
#endif
#endif
  if (uK.z > .5 && sun > .004) sun *= shade(uShD, uSh, vP + N * .012, 1.6);
  if (uFog.z > .001) sun *= 1. - uFog.z * cloud(vP.xy);
  vec3 L = ind + uSunC.rgb * sun, col = c * L; float nv = max(dot(B, V), 0.), g = vG.x * (1. - e * .6), oc = clamp(dot(L, vec3(.33)) * 1.5, 0., 1.), F = .045 + .75 * pow(1. - nv, 5.);
  col += envc(reflect(-V, B)) * F * g * g * oc; vec3 H = normalize(uSun.xyz + V); float nh = max(dot(B, H), 0.); col += uSunC.rgb * sun * (pow(nh, mix(24., 420., g)) * mix(.05, 1.1, g * g)); col += c * vG.z * 3.;
  if (uDim > .001) col = mix(col, mix(vec3(dot(col, vec3(.3, .55, .15))), uGnd.rgb * .5 + uHor.rgb * .2, .35), uDim * .42) * (1. - uDim * .36);
  float f = 1. - exp(-max(dist - uFog.x, 0.) * uFog.y); col = mix(col, skyc(-V * vec3(1., 1., .6)), f * .85); o = vec4(tone(col), 1. - min(vG.z, 1.) * (1. - f)); // الخانة الرابعة: كم يضيء بنفسه، ليقرأها الوهج
}`;
  const DEPV = `${HEAD}layout(location=0) in vec3 aP;
#ifdef INST
layout(location=5) in vec4 iA; layout(location=6) in vec4 iB;
#endif
uniform vec4 uQ; uniform mat4 uM; uniform mat4 uL; void main() { vec3 p = uQ.xyz + aP * uQ.w;
#ifdef INST
  p = vec3(p.x * iB.x - p.y * iB.y, p.x * iB.y + p.y * iB.x, p.z) * iA.w + iA.xyz;
#endif
  gl_Position = uL * uM * vec4(p, 1.); }`;
  const DEPF = `${HEAD}void main() {}`;
  // الماء: موج من جيوب متداخلة، ورغوة عند الضفة (aM.y بُعد النقطة عن الضفة). uRun للماء الجاري: اتجاهه، وما قطعه، وكم هو رقيق
  const WATV = `${HEAD}${FRAME}layout(location=0) in vec3 aP; layout(location=1) in vec2 aM; uniform vec4 uQ; uniform float uLift; out vec3 vP; out float vD; void main() { vP = uQ.xyz + aP * uQ.w; vP.z += uLift; vD = aM.y / 255.; gl_Position = uVP * vec4(vP, 1.); }`;
  const WATF = `${HEAD}${FRAME}${SKY}${SHADOW}in vec3 vP; in float vD; out vec4 o; uniform vec3 uW0, uW1, uW2; uniform vec2 uFlow; uniform vec4 uRun;
vec2 rip(vec2 p, float t) { vec2 g = vec2(0.); float a = .5, k = 2.1; for (int i = 0; i < 4; i++) { float A = float(i) * 2.4 + .6; vec2 d = vec2(cos(A), sin(A)); float w = dot(p, d) * k + t * (1.1 + .5 * float(i)); g += d * cos(w + 1.3 * sin(dot(p, d.yx) * k * .6 - t)) * a; a *= .62; k *= 1.9; } return g; }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec4 h = fract(sin(vec4(dot(i, vec2(127.1, 311.7)), dot(i + vec2(1., 0.), vec2(127.1, 311.7)), dot(i + vec2(0., 1.), vec2(127.1, 311.7)), dot(i + 1., vec2(127.1, 311.7)))) * 43758.55); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }
float puff(vec2 p, float t) { float a = vn(p * .34 + vec2(t * .020, t * .012)), b = vn(p * .83 - vec2(t * .026, -t * .015) + a * 1.6), c = vn(p * 2.1 + vec2(-t * .03, t * .02) + b * 1.3); return a * .5 + b * .33 + c * .17; }
void main() { float t = uK.x; if (uRun.w < -.5) { vec2 q = vP.xy; float h = puff(q, t), gx = puff(q + vec2(.22, 0.), t) - h, gy = puff(q + vec2(0., .22), t) - h; vec3 N = normalize(vec3(-gx * 3.4, -gy * 3.4, 1.)); float w = smoothstep(.0, .55, vD + (h - .5) * .7), l = dot(N, uSun.xyz) * .5 + .5, dist = length(uEye.xyz - vP); if (bayer(gl_FragCoord.xy) > clamp((w - .2) * 6., 0., 1.)) discard; /* طرف السحاب: حدّ نفثي ناعم لا نقاط متفرقة */
    vec3 c = mix(uW1, uW0, smoothstep(.22, .74, h)), col = c * (uHor.rgb * .62 + uTop.rgb * .5 + uSunC.rgb * (.30 + .75 * l * l)) + uW2 * pow(max(h - .42, 0.) * 1.9, 2.) * (uSunC.rgb * .55 + uHor.rgb * .25); float fg = 1. - exp(-max(dist - uFog.x, 0.) * uFog.y); vec3 V = normalize(uEye.xyz - vP); o = vec4(tone(mix(col, skyc(-V * vec3(1., 1., .6)), fg * .7)), 1.); return; }
  vec2 p = vP.xy - uFlow * t - uRun.xy * uRun.z; vec2 g = rip(p, t); vec3 N = normalize(vec3(-g * .10, 1.)), V = normalize(uEye.xyz - vP); float nv = max(dot(N, V), 0.), e = 1. - vD; float sh = (uK.z > .5 ? shade(uShD, uSh, vP, 2.) : 1.) * (1. - uFog.z * cloud(vP.xy));
  vec3 c = mix(uW0, uW1, clamp(.25 + .75 * vD + g.x * .12, 0., 1.)); vec3 L = uHor.rgb * .55 + uTop.rgb * .25 + uSunC.rgb * .62 * sh; vec3 col = c * L; float F = .04 + .72 * pow(1. - nv, 4.); col = mix(col, skyc(reflect(-V, N)), F); vec3 H = normalize(uSun.xyz + V); vec3 M = normalize(vec3(-g * .08 - rip(p * 4.3, t * 1.5) * .10, 1.)); col += uSunC.rgb * min(pow(max(dot(M, H), 0.), 420.) * 1.6, .8) * sh; // لمعات صغيرة متفرقة، لا رقعة بيضاء كبيرة
  float f = smoothstep(.55, 1.05, e + .16 * sin(p.x * 5. + t * 1.4) * sin(p.y * 4.3 - t) + .1 * g.y); float r = smoothstep(.045, .0, abs(fract(e * 1.35 - t * .16 + .06 * sin(p.x * 3. + p.y * 2.)) - .5) - .012) * smoothstep(.35, .8, e); col = mix(col, uW2 * L * 1.05, clamp(f * .8 + r * .35, 0., 1.)); if (uRun.w > 0.) { float v = dot(vP.xy, vec2(-uRun.y, uRun.x)), u = dot(vP.xy, uRun.xy) - uRun.z, k = sin(v * 15. + 1.8 * sin(u * .8 + v * 2.6)) * sin(u * 1.9 + v * 4.3 + 1.2 * sin(v * 6.1)); float m = smoothstep(.42, .86, k); col = mix(col, L * mix(mix(uW0, uW2, .26) * 1.08, uW2 * 1.05, m), uRun.w * (.66 + .34 * m)); } float dist = length(uEye.xyz - vP), fg = 1. - exp(-max(dist - uFog.x, 0.) * uFog.y); col = mix(col, skyc(-V * vec3(1., 1., .6)), fg * .85); o = vec4(tone(col), 1.); }`;
  const BGV = `${HEAD}out vec2 vQ; void main() { vQ = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(vQ, .99999, 1.); }`;
  const BGF = `${HEAD}${FRAME}${SKY}in vec2 vQ; out vec4 o; uniform mat4 uInv; void main() { vec4 a = uInv * vec4(vQ, 1., 1.); vec3 r = normalize(a.xyz / a.w - uEye.xyz); vec3 c = skyc(r); float s = max(dot(r, uSun.xyz), 0.); c += uSunC.rgb * (pow(s, 6.) * .10 + pow(s, 90.) * .18); if (uSun.w > .01) { vec3 q = r * 74., i = floor(q), f = fract(q) - .5; float h = fract(sin(dot(i, vec3(12.99, 78.23, 37.72))) * 43758.55), k = fract(h * 91.7), z = smoothstep(-.12, .3, r.z); c += vec3(.9, .95, 1.1) * step(.982, h) * smoothstep(.30 * (.4 + .6 * k), .0, length(f - (vec3(fract(h * 57.1), k, fract(h * 23.9)) - .5) * .5)) * (.65 + .35 * sin(uK.x * (1. + 2. * k) + h * 600.)) * z * uSun.w * .9; c += vec3(1., .97, .88) * smoothstep(.9972, .9978, s) * uSun.w * .85; } float a1 = atan(r.y, r.x); c *= 1. + .035 * sin(a1 * 3. + 1.) * smoothstep(.5, .0, abs(r.z)); o = vec4(tone(c) + (grain(gl_FragCoord.xy) - .5) / 255., 1.); }`;
  // الكرة: خزف أبيض بحزام ونجمتين بلون اللاعب
  const BALV = `${HEAD}${FRAME}layout(location=0) in vec3 aP; uniform mat4 uM; out vec3 vP; out vec3 vN; out vec3 vO; void main() { vO = aP; vec4 p = uM * vec4(aP, 1.); vP = p.xyz; vN = normalize(mat3(uM) * aP); gl_Position = uVP * p; }`;
  /* ---------- الكرة ----------
     لون اللاعب C، ومعه لون ثانٍ E ودرجة غامقة K. النقش D محفور على السطح (ارتفاع h يغيّر الإضاءة) ويدور مع الكرة. نصف القطر واحد دائمًا.
     كل نقش يُبنى برنامجه حين يُحتاج إليه فقط، فلا يتأخر الدخول. */
  const BALF = `${HEAD}${FRAME}${SKY}${SHADOW}in vec3 vP; in vec3 vN; in vec3 vO; out vec4 o; uniform mat4 uM; uniform vec4 uC; uniform float uAo;
#ifndef D
#define D 1
#endif
const float PI = 3.14159265, TAU = 6.2831853; float W; vec3 C, E, K;
float aa(float d) { return 1. - smoothstep(-W, W, d); }
float ln(float d, float w) { return 1. - smoothstep(w - W, w + W, abs(d)); }
float h1(float n) { return fract(sin(n * 127.1 + 3.7) * 43758.5453); }
vec3 h3(vec3 p) { p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(p) * 43758.5453); }
float ns(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.); return mix(mix(mix(h3(i).x, h3(i + e.yxx).x, f.x), mix(h3(i + e.xyx).x, h3(i + e.yyx).x, f.x), f.y), mix(mix(h3(i + e.xxy).x, h3(i + e.yxy).x, f.x), mix(h3(i + e.xyy).x, h3(i + e.yyy).x, f.x), f.y), f.z); }
// طيّ الكرة إلى ركن واحد من عشريني الوجوه: منه الغمزات وكرة القدم
const vec3 F3 = vec3(0., .3568221, .9341724), V5 = vec3(.5257311, 0., .8506508), E1 = vec3(.866025, -.467085, .178411), E2 = vec3(-.5, -.809017, .309017);
vec3 ico(vec3 p) { for (int i = 0; i < 5; i++) { p.xy = abs(p.xy); p -= 2. * min(0., dot(p, E2)) * E2; } return p; }
vec2 lat(vec3 q, float n) { q = ico(q); vec3 p = q / dot(q, F3) - F3; float s = 1.323169 / n, a = (.763932 - dot(p, E1)) / (.8660254 * s), b = dot(p, E2) / (.5 * s); vec2 f = floor(vec2(a + b, a - b) * .5), r = vec2(9.); for (int k = 0; k < 4; k++) { vec2 g = f + vec2(float(k & 1), float(k >> 1)); vec3 c = F3 + E1 * (.763932 - (g.x + g.y) * .8660254 * s) + E2 * (g.x - g.y) * .5 * s; float l = 1. / length(c), d = length(q - c * l); if (d < r.x) r = vec2(d, s * l * sqrt(l)); } return r; }
// خلايا غير منتظمة: x بُعد الحافة، y رقم الخلية
vec2 cell(vec3 x) { vec3 n = floor(x), f = x - n, mr = vec3(0.), mg = vec3(0.); float md = 9.; for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec3 g = vec3(i, j, k), r = g + .15 + .7 * h3(n + g) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } } float e = 9.; for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec3 g = mg + vec3(i, j, k), r = g + .15 + .7 * h3(n + g) - f; if (dot(mr - r, mr - r) > 1e-4) e = min(e, dot(.5 * (mr + r), normalize(r - mr))); } return vec2(e, h3(n + mg + .5).y); }
float star8(vec2 p) { p = abs(p); return min(max(p.x, p.y), (p.x + p.y) * .7071); }
// يعيد الارتفاع، ويكتب اللون واللمعان
float pat(vec3 q, out vec3 c, out float g) {
  float x = q.x, la = asin(clamp(x, -1., 1.)), lo = atan(q.y, q.z), cs = max(cos(la), .02), h = 0.; g = 1.; c = C;
#if D == 1 // حلقة
  float t = abs(la), d = t - .235, m = aa(d); c = mix(c, E, m); h -= ln(d, .012) * .5; c = mix(c, K, ln(d, .014)); float n = 14., a = (fract(lo * n / TAU) - .5) * TAU / n * cs, dm = abs(a) + t * .92 - .145; c = mix(c, C, aa(dm) * m); c = mix(c, E, aa(dm + .075) * m); h += aa(dm) * m * .35; c = mix(c, E, ln(t - .33, .022)); h -= ln(t - .33, .022) * .3;
  float r = acos(min(abs(x), 1.)); vec2 p = r * vec2(cos(lo), sin(lo)); float s = star8(p) - .27; c = mix(c, E, aa(s)); h += aa(s) * .4; float s2 = star8(p * mat2(.9239, -.3827, .3827, .9239)) - .15; c = mix(c, C, aa(s2)); c = mix(c, K, aa(r - .055)); c = mix(c, E, ln(r - .62, .014));
#elif D == 2 // قولف
  vec2 l = lat(q, 5.); float r = l.y * .455, u = clamp(l.x / r, 0., 1.); h = -sqrt(max(1. - u * u * .96, 0.)) * 1.5 * smoothstep(1., .9, u) ; float in1 = smoothstep(1., .7, u); c = mix(C, C * .74, in1 * .55); c = mix(c, mix(C, vec3(1.), .35), smoothstep(.86, 1., u) * .45); float e = abs(x); c = mix(c, E, ln(e, .035) * (1. - in1 * .25));
#elif D == 3 // زخرفة
  vec3 b = abs(q); vec3 f = b.x > b.y && b.x > b.z ? vec3(q.y, q.z, b.x) : b.y > b.z ? vec3(q.z, q.x, b.y) : vec3(q.x, q.y, b.z); vec2 p = atan(f.xy / f.z) * 4. / PI, k = fract(p) - .5; float s = star8(k), d = s - .335; float w2 = W; W *= 1.3; c = mix(E, C, aa(d)); c = mix(c, K, ln(s - .345, .012)); h += aa(d) * .5; float i1 = star8(k * mat2(.9239, -.3827, .3827, .9239)) - .2; c = mix(c, E, ln(i1, .016)); h -= ln(i1, .016) * .4; float i2 = length(k) - .085; c = mix(c, E, aa(i2)); vec2 k2 = fract(p + .5) - .5; float cr = star8(k2) - .085; c = mix(c, C, aa(cr)); h -= ln(s - .345, .02) * .7; W = w2;
#elif D == 4 // سدو
  float t = abs(la), n = 12., a = abs(fract(lo * n / TAU) - .5) * 2., th = sin(la * 105.) * .5 + .5; c = C; float bd = aa(t - .30); c = mix(c, K, bd); float dm = a * .27 + t - .27; float px = W * .8; c = mix(c, E, smoothstep(px, -px, dm) * bd); c = mix(c, C, smoothstep(px, -px, dm + .075) * bd); c = mix(c, K, smoothstep(px, -px, dm + .17) * bd); c = mix(c, E, ln(t - .325, .022)); float z = clamp((t - .36) / .2, 0., 1.), a2 = abs(fract(lo * 20. / TAU) - .5) * 2.; float zg = aa(t - .56) * (1. - aa(t - .36)); c = mix(c, mix(E, C, smoothstep(-.07 - W * 4., .07 + W * 4., a2 - z)), zg); c = mix(c, K, ln(t - .58, .018)); c = mix(c, E, ln(t - .68, .016)); c = mix(c, K, ln(t - .86, .03)); c = mix(c, E, ln(t - .95, .016)); h = th * .28 + sin(lo * 90. * floor(cs * 4. + 1.) / 4.) * .10; c *= .86 + .14 * th; g = .12;
#elif D == 5 // خوص
  float n = 17., r = (la / PI + .5) * n, ri = floor(r), rf = r - ri, lc = (ri + .5) / n * PI - PI * .5, m = max(3., floor(cos(lc) * 58.)), a = lo / TAU * m + (rf - .5) * .55, ai = floor(a), af = a - ai; float cr = sin(rf * PI), st = sqrt(max(0., 1. - pow(af * 2. - 1., 2.))); h = cr * 1.5 + st * .55 * cr; float u = abs(fract((ai + .5) / m * 9.) - .5) * 2., v = abs(ri - 8.); float on = v < .5 ? step(.34, abs(fract((ai + .5) / m * 18.) - .5) * 2.) : v < 4.5 ? step(u, 1.02 - v * .24) : v < 5.5 ? 0. : 1.; vec3 straw = vec3(.80, .60, .33); c = mix(straw * mix(.86, 1.1, h1(ai + ri * 31.)), C * mix(.84, 1.12, h1(ai * 1.7 + ri * 17.)), on); c *= mix(.34, 1., smoothstep(0., .34, cr)) * mix(.62, 1., smoothstep(.0, .45, st)); g = .16;
#elif D == 6 // فخّار مزجّج
  float sg = lo / TAU * 11., i = floor(sg), f = fract(sg) - .5, L = -.62 + .62 * h1(i + 2.), wd = .30 + .12 * h1(i + 9.), edge = -.02 + .05 * sin(lo * 3. + 1.), dr = max(abs(f) - wd * .5, 0.), low = f * f; float dp = min(la - edge, max(edge - .1 - la, -9.)); float fd = length(vec2(f * TAU / 11. * cs, min(la - (L * .8), 0.))) - .085; float gl = min(-(la - edge), fd); { float q1 = fd, q2 = -(la - edge), kk = .09, hh = clamp(.5 + .5 * (q2 - q1) / kk, 0., 1.); gl = mix(q2, q1, hh) - kk * hh * (1. - hh); } float m = aa(gl); vec3 clay = vec3(.62, .27, .13) * (.86 + .2 * ns(q * 22.)); float ring = sin(la * 46. + ns(q * 3.) * 2.); vec2 ck = cell(q * 5.); c = mix(clay * (.9 + .1 * ring), mix(C, C * 1.25, smoothstep(.3, 1., la)) * (.92 + .16 * ns(q * vec3(3., 7., 7.))), m); c = mix(c, C * .45, ln(ck.x, .006) * m * .55); c = mix(c, K, ln(gl, .012) * .35); h = m * 1.2 * smoothstep(.0, -.07, gl) + (1. - m) * ring * .35; g = mix(.05, 1.25, m); float rr = acos(min(abs(x), 1.)); c = mix(c, E, ln(rr - .34, .025) * m);
#elif D == 7 // فسيفساء
  vec2 k = cell(q * 2.7 + 4.); float d = .055 - k.x; float m = aa(d * .7); float r = k.y; vec3 t = r < .62 ? C * mix(.72, 1.22, r / .62) : r < .86 ? E * mix(.86, 1., (r - .62) * 4.) : K * 1.1; c = mix(vec3(.74, .69, .60) * .62, t, m); h = smoothstep(.03, .16, k.x) * 1.5; g = m;
#elif D == 8 // رخام
  vec3 w = q * 2.1; float n1 = ns(w + 3.), n2 = ns(w * 2. + n1 * 2.2 + 7.), n3 = ns(w * 4.3 + n2 * 2. + 1.); float v = q.x * 2.6 + n1 * 3.1 + n2 * 1.5 + n3 * .5, s = abs(fract(v) - .5) * 2.; c = mix(C * .62, C * 1.12, n2); c = mix(c, E, smoothstep(.62, .92, s) * .92); c = mix(c, K, smoothstep(.16, .02, s) * .7); float vein = abs(fract(v * .5 + n3 * .35) - .5); c = mix(c, vec3(.88, .56, .16), smoothstep(.022 + W, .004, vein) * .95); g = 1.35;
#elif D == 9 // كرة قدم
  vec3 f = ico(q); vec3 pn = normalize(V5 / 2.3274 - F3 / 2.2673); float s = dot(f, pn), sm = s > 0. ? s : min(f.y, -s); c = mix(C, E, aa(-s)); if (uC.r + uC.g + uC.b > 2.75) c = mix(vec3(.93), K, aa(-s)); h = smoothstep(.0, .075, sm) * 1.6; c *= mix(.28, 1., smoothstep(.004, .022 + W, sm)); float st = ln(sm - .036, .004 + W * .4) * step(.5, fract((f.y + f.z * .6 + f.x * .8) * 34.)); c = mix(c, c * .62, st * .8); vec2 l = lat(q, 26.); h += smoothstep(1., .2, l.x / (l.y * .5)) * .12; g = .55;
#elif D == 10 // كرة سلة
  float e = abs(q.y), s = min(min(e, abs(q.x)), abs(acos(min(abs(q.x), 1.)) - .80)); vec2 l = lat(q, 17.); float b = smoothstep(1., .35, l.x / (l.y * .5)), m = smoothstep(.040 + W, .040 - W, s); c = mix(C * mix(.78, 1.08, b), K * .55, m); h = b * .42 * (1. - m) + smoothstep(.0, .07, s) * 1.7; g = .28;
#elif D == 11 // حبحب
  float n = ns(q * 7.), n2 = ns(q * 17.), a = lo / TAU * 9. + (n - .5) * .34 + (n2 - .5) * .16, s = abs(fract(a) - .5) * 2.; float wd = .46 + (ns(vec3(la * 6., floor(a) * 7., 2.)) - .5) * .42; float m = smoothstep(.05 + W * 3., -.05 - W * 3., s - wd); vec3 lt = mix(C, vec3(1.), .30), dk = K * 1.25; c = mix(lt * (.92 + .16 * n2), dk * (.8 + .5 * n2), m); c = mix(c, lt * .85, ln(s - .02, .02) * m * .6 * n); float r = acos(min(abs(x), 1.)); c = mix(c, vec3(.52, .44, .18), aa(r - .13)); h = -ln(r - .13, .03) * .6 + aa(r - .06) * .9 + (1. - m) * .12; g = .9;
#else // دوّامة
  float a = fract((lo / TAU) * 5. + la * 1.15 * sign(1.) ), s = abs(a - .5) * 2. * cs; float m = aa((abs(a - .5) * 2. - .56) * cs * .62); c = mix(E, C, m); c = mix(c, K, ln((abs(a - .5) * 2. - .56) * cs * .62, .013)); float th2 = ln((abs(a - .5) * 2. - .86) * cs * .62, .018); c = mix(c, C, th2 * (1. - m)); h = m * .7 * smoothstep(0., .5, .56 - abs(a - .5) * 2.) ; float r = acos(min(abs(x), 1.)); c = mix(c, E, aa(r - .16)); c = mix(c, K, ln(r - .16, .014)); c = mix(c, C, aa(r - .075)); g = 1.2;
#endif
  return h;
}
void main() {
  vec3 N = normalize(vN), V = normalize(uEye.xyz - vP), q = normalize(vO); W = clamp(length(fwidth(q)) * .62, .0015, .2); C = pow(uC.rgb, vec3(2.2)); float s = uC.r + uC.g + uC.b, wh = step(2.75, s), bk = step(s, .75); E = mix(vec3(.96, .93, .86), vec3(.03, .09, .30), wh); E = mix(E, vec3(.98, .80, .42), bk); K = mix(C * .20, vec3(.10, .13, .22), wh);
  vec3 c, c1; float g, g1, fine = smoothstep(.11, .03, W), h = pat(q, c, g); vec3 u = normalize(abs(q.z) < .9 ? cross(q, vec3(0., 0., 1.)) : cross(q, vec3(1., 0., 0.))), v = cross(q, u); float e = max(W * .8, .006), hu = pat(normalize(q + u * e), c1, g1), hv = pat(normalize(q + v * e), c1, g1); vec3 nq = normalize(q - (u * (hu - h) + v * (hv - h)) / e * .034 * fine); N = normalize(mix(N, normalize(mat3(uM) * nq), .95));
  vec3 G = normalize(vN); float sun = max(dot(N, uSun.xyz), 0.) * smoothstep(-.05, .12, dot(G, uSun.xyz)) * shade(uShS, uSs, vP + G * .05, 1.4) * (uK.z > .5 ? shade(uShD, uSh, vP + G * .05, 1.6) : 1.);
  vec3 L = mix(uA1.rgb * .9, uA0.rgb, N.z * .5 + .5) * mix(1., .45 + .55 * smoothstep(-1., .4, G.z), uAo) + uSunC.rgb * sun + uSun.w * .2; vec3 col = c * L; float F = (.045 + .8 * pow(1. - max(dot(N, V), 0.), 5.)) * mix(.25, 1., min(g, 1.)); col += envc(reflect(-V, N)) * F * mix(.35, 1., min(g, 1.)); vec3 H = normalize(uSun.xyz + V); col += uSunC.rgb * pow(max(dot(N, H), 0.), mix(24., 520., min(g, 1.))) * mix(.05, 1.6, min(g, 1.)) * step(.001, sun); col = mix(col, C * 1.3, uC.a); o = vec4(tone(col), 1.);
}`;
  // أشكال شفافة مضيئة: خط التصويب، وحلقات، وبوابات، وظل التلامس. aP موضع، aC لون وشفافية، aT إحداثيات داخلية ونوع
  const FXV = `${HEAD}${FRAME}layout(location=0) in vec3 aP; layout(location=1) in vec4 aC; layout(location=2) in vec3 aT; out vec4 vC; out vec3 vT; void main() { vC = aC; vT = aT; gl_Position = uVP * vec4(aP, 1.); }`;
  const FXF = `${HEAD}${FRAME}in vec4 vC; in vec3 vT; out vec4 o; void main() { float a = vC.a; vec3 c = vC.rgb; float r = length(vT.xy); int k = int(vT.z + .5);
  if (k == 1) a *= 1. - smoothstep(.75, 1., r); else if (k == 2) { float d = fract(vT.x - uK.x * 1.6); a *= smoothstep(.0, .12, d) * smoothstep(.62, .5, d) * (1. - smoothstep(.7, 1., abs(vT.y))); } else if (k == 3) a *= smoothstep(1., .92, r) * smoothstep(.74, .82, r); else if (k == 4) { float s = atan(vT.y, vT.x); float w = .5 + .5 * sin(s * 3. - uK.x * 2.6 + r * 9.); c = mix(c, vec3(1.), w * .5 * (1. - r)); a *= smoothstep(1., .8, r) * (.55 + .45 * w); } else if (k == 5) { r = max(r, .0); a *= exp(-r * r * 3.2) - .04; } else if (k == 6) { vec2 q = abs(vT.xy); a *= smoothstep(1., .9, max(q.x, q.y)); }
  if (a < .004) discard; o = vec4(c, a); }`;
  // شبح الحالة القادمة: خطوط مائلة تمشي على شكل القطعة
  // الكرة حين يحجبها جدار: طيف بلونها من ورائه
  const XRAF = `${HEAD}${FRAME}in vec3 vP; in vec3 vN; in vec3 vO; out vec4 o; uniform vec4 uC; void main() { float f = 1. - abs(dot(normalize(vN), normalize(uEye.xyz - vP))); o = vec4(mix(uC.rgb, vec3(1.), .18 + .3 * f), .34 + .5 * f); }`;
  const GHOF = `${HEAD}${FRAME}in vec3 vP; in vec3 vN; out vec4 o; uniform vec4 uC; void main() { vec3 V = normalize(uEye.xyz - vP); float f = pow(1. - abs(dot(normalize(vN), V)), 1.5), s = smoothstep(.35, .5, fract((vP.x + vP.y + vP.z * 1.4) * 2.2 - uK.x * .5)) * smoothstep(.95, .8, fract((vP.x + vP.y + vP.z * 1.4) * 2.2 - uK.x * .5)); o = vec4(uC.rgb, uC.a * (.20 + .5 * f + .38 * s)); }`;

  /* العلم: سارية مخططة وقماش يرفرف ورقم الحفرة. aF: u, v, الجزء (0 قماش، 1 سارية، 2 رأس), زاوية */
  const FLAGV = `${HEAD}
#ifdef DEPTH
uniform mat4 uL;
#else
${FRAME}
#endif
layout(location=0) in vec4 aF; uniform vec4 uF, uG; uniform float uE; out vec3 vP; out vec3 vN; out vec3 vF;
void main() { float u = aF.x, v = aF.y, a = aF.w; vec3 p, n; const float H = 1.62; vF = aF.xyz;
  if (aF.z < .5) { float L = .68, W = .44, t = uG.y, m = uG.w; vec2 d = vec2(cos(uG.z), sin(uG.z)), s = vec2(-d.y, d.x); float e = pow(max(u, .0001), .8), q = 6.4 * u - 5.4 * t + .9 * v, r = 2.1 * q + 1.3, w = m * e * (.085 * sin(q) + .03 * sin(r)), wu = m * (e * (.085 * 6.4 * cos(q) + .03 * 13.4 * cos(r)) + .8 * pow(max(u, .03), -.2) * (.085 * sin(q) + .03 * sin(r))), wv = m * e * (.085 * .9 * cos(q) + .03 * 1.9 * cos(r)), k = 1. - .16 * u, y = (v - .5) * W * k;
    p = vec3(d * (.012 + u * L * (1. - .05 * m)) + s * w, H - .05 - W * .5 - y - .05 * u * u); n = normalize(cross(vec3(d * L + s * wu, .16 * (v - .5) * W - .1 * u), vec3(s * wv, -W * k))); }
  else if (aF.z < 1.5) { p = vec3(vec2(cos(a), sin(a)) * .0185, mix(-.2, H + uE, v)); n = vec3(cos(a), sin(a), 0.); }
  else { float b = (v - .5) * 3.14159; n = vec3(cos(a) * cos(b), sin(a) * cos(b), sin(b)); p = n * .046 + vec3(0., 0., H + .03); }
  p.z += uG.x + (aF.z == 1. ? 0. : uE); p = uF.xyz + p * uF.w; vP = p; vN = n;
#ifdef DEPTH
  gl_Position = uL * vec4(p, 1.);
#else
  gl_Position = uVP * vec4(p, 1.);
#endif
}`;
  const FLAGF = `${HEAD}
#ifdef DEPTH
in vec3 vP; void main() {}
#else
${FRAME}${SKY}${SHADOW}in vec3 vP; in vec3 vN; in vec3 vF; out vec4 o; uniform vec3 uC, uC2; uniform sampler2D uNum; uniform float uFa;
void main() { if (grain(floor(gl_FragCoord.xy)) > uFa) discard; vec3 N = normalize(vN), V = normalize(uEye.xyz - vP), c; float g = .25, tr = 0.;
  if (vF.z < .5) { if (dot(N, V) < 0.) N = -N; vec2 q = vF.xy; float z = abs(fract(q.y * 5.) - .5) * 2.; c = mix(uC, uC2, smoothstep(.012, -.012, q.x - .07 - .055 * z)); c = mix(c, uC2, smoothstep(.955, .965, q.x)); vec2 n = (q - vec2(.2, .03)) / vec2(.74, .94); if (!gl_FrontFacing) n.x = 1. - n.x; if (n.x > 0. && n.x < 1. && n.y > 0. && n.y < 1.) c = mix(c, uC2, texture(uNum, n).a); c *= .96 + .04 * sin(q.x * 190.) * sin(q.y * 130.); tr = .6; }
  else if (vF.z < 1.5) { c = mix(uC2, uC, step(.5, fract(vF.y * 4.5))); g = .8; } else { c = vec3(.90, .44, .06); g = .95; }
  float sh = shade(uShS, uSs, vP + N * .05, 1.4), sun = max(dot(N, uSun.xyz), 0.) * sh; vec3 col = c * (mix(uA1.rgb, uA0.rgb, N.z * .5 + .5) * 1.05 + uSunC.rgb * (sun + max(dot(-N, uSun.xyz), 0.) * tr * sh)); vec3 H = normalize(uSun.xyz + V); col += uSunC.rgb * sun * pow(max(dot(N, H), 0.), mix(20., 240., g)) * g * g * .8 + envc(reflect(-V, N)) * (.03 + .5 * pow(1. - max(dot(N, V), 0.), 5.)) * g;
  float dist = length(uEye.xyz - vP), f = 1. - exp(-max(dist - uFog.x, 0.) * uFog.y); col = mix(col, skyc(-V * vec3(1., 1., .6)), f * .85); o = vec4(tone(col), 1.); }
#endif`;
  /* ---------- اللمسة الأخيرة على الصورة كاملة ----------
     MINI: العالم مصغّرًا يبدو مجسمًا على طاولة: وسطه حاد، وأعلاه وأسفله خارج بؤرة العدسة. GLOW: وهج حول الفوانيس والجمر. وBRIGHT يستخرج ما يضيء بنفسه (الخامات التي لها ضوء في look.json) لنسخة صغيرة */
  const POSV = `${HEAD}out vec2 vU; void main() { vec2 q = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); vU = q * .5 + .5; gl_Position = vec4(q, 0., 1.); }`;
  const POSF = `${HEAD}in vec2 vU; out vec4 o; uniform sampler2D uSc, uGl; uniform vec4 uF; uniform vec4 uPx; // uF: بؤرة العدسة، مقدار التصغير، الوهج، أكبر نصف قطر بالبكسل. uPx: بكسل المشهد، وبكسل النسخة الصغيرة
#ifdef BRIGHT
void main() { vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec4 s = texture(uSc, vU + vec2(float(i & 1) * 2. - 1., float(i >> 1) * 2. - 1.) * uPx.xy); c += s.rgb * (1. - s.a); } o = vec4(c * .25, 1.); }
#else
void main() { vec3 c = texture(uSc, vU).rgb;
#ifdef MINI
  float a = smoothstep(.09, .56, abs(vU.y - uF.x)), r = a * uF.y * uF.w; if (r > .7) { float l = max(log2(r) - 1.6, 0.), w = 1.; vec3 s = c; for (int i = 0; i < 16; i++) { float t = (float(i) + .5) / 16., g = float(i) * 2.39996; vec3 q = textureLod(uSc, vU + vec2(cos(g), sin(g)) * sqrt(t) * r * uPx.xy, l).rgb; float k = 1. + 3. * smoothstep(.75, 1., max(q.r, max(q.g, q.b))); s += q * k; w += k; } c = s / w; }
  c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1. + .14 * uF.y); vec2 v = vU - .5; c *= 1. - uF.y * .5 * smoothstep(.18, .62, dot(v, v) * 1.3);
#endif
#ifdef GLOW
  vec3 g = vec3(0.); for (int l = 0; l < 4; l++) { vec2 d = uPx.zw * exp2(float(l)) * .75; float e = float(l) + .5; g += (textureLod(uGl, vU + d, e).rgb + textureLod(uGl, vU - d, e).rgb + textureLod(uGl, vU + vec2(d.x, -d.y), e).rgb + textureLod(uGl, vU + vec2(-d.x, d.y), e).rgb) * .25; } g *= uF.z; c = 1. - (1. - min(c, vec3(1.))) * (1. - min(g, vec3(.9)));
#endif
  o = vec4(c, 1.); }
#endif`;
  function create(canvas, o = {}) {
    const gl = canvas.getContext('webgl2', { antialias: o.aa !== false, alpha: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.keep }); if (!gl) return null;
    const progs = {}, FB = gl.createBuffer(); gl.bindBuffer(gl.UNIFORM_BUFFER, FB); gl.bufferData(gl.UNIFORM_BUFFER, 384, gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, FB);
    function sh(t, s) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); return q; }
    // برنامج بخيارات: prog('lit', ['LM'])
    const SRC = { lit: [LITV, LITF], depth: [DEPV, DEPF], water: [WATV, WATF], bg: [BGV, BGF], ball: [BALV, BALF], fx: [FXV, FXF], ghost: [LITV, GHOF], xray: [BALV, XRAF], flag: [FLAGV, FLAGF], post: [POSV, POSF] };
    function prog(n, d = []) {
      const k = n + d.join(); if (progs[k]) return progs[k]; const def = d.map((x) => `#define ${x}\n`).join(''), cut = (s) => s.replace(HEAD, HEAD + def), p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, cut(SRC[n][0])), b = sh(gl.FRAGMENT_SHADER, cut(SRC[n][1])); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(k + ': ' + (gl.getShaderInfoLog(a) || '') + (gl.getShaderInfoLog(b) || '') + gl.getProgramInfoLog(p));
      const bi = gl.getUniformBlockIndex(p, 'Frame'); if (bi !== gl.INVALID_INDEX) gl.uniformBlockBinding(p, bi, 0); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const q = gl.getActiveUniform(p, i); u[q.name] = gl.getUniformLocation(p, q.name); }
      gl.useProgram(p); [['uPal', 0], ['uDet', 1], ['uInd', 2], ['uSunM', 3], ['uShD', 4], ['uShS', 5], ['uNum', 6], ['uSc', 6], ['uGl', 7]].forEach(([s, i]) => { if (u[s]) gl.uniform1i(u[s], i); }); return (progs[k] = { p, u });
    }
    const send = (f) => { const A = new Float32Array(96); A.set(f.vp, 0); A.set(f.eye, 16); A.set(f.sun, 20); A.set(f.sunC, 24); A.set(f.top, 28); A.set(f.hor, 32); A.set(f.gnd, 36); A.set(f.sh, 40); A.set(f.ss, 56); A.set(f.k, 72); A.set(f.fog, 76); A.set(f.cut || [0, 0, 0, 0], 80); A.set(f.a0, 84); A.set(f.a1, 88); A.set(f.cup || [0, 0, 0, 0], 92); gl.bindBuffer(gl.UNIFORM_BUFFER, FB); gl.bufferData(gl.UNIFORM_BUFFER, A, gl.DYNAMIC_DRAW); };
    const tex = (i, t, k = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(k, t); };
    function image(img, { mip = true, one = false } = {}) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); if (one) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, img); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
    function pixel(r, g, b) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([r, g, b, 255])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); return t; }
    function shadowMap(s) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, s, s); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, s }; }
    // لوحة رسم بحجم الشاشة: ms تنعيم الحواف ثم نقلها إلى خامة، وmip نسخ أصغر منها
    function target(w, h, ms, mip) {
      const t = gl.createTexture(), lv = mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1; gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, lv, gl.RGBA8, w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); let m = null, rb = []; if (ms) { const n = Math.min(w * h > 3e6 ? 2 : 4, gl.getParameter(gl.MAX_SAMPLES)); m = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, m); rb = [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].map(([k, a]) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, k, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, r); return r; }); }
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, m, w, h, ok, free() { gl.deleteTexture(t); gl.deleteFramebuffer(f); if (m) gl.deleteFramebuffer(m); rb.forEach((r) => gl.deleteRenderbuffer(r)); } };
    }
    return { gl, prog, send, tex, image, pixel, shadowMap, target };
  }
  return { create, M, V };
})();
