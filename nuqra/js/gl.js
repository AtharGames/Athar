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
  const FRAME = `layout(std140) uniform Frame { mat4 uVP; vec4 uEye; vec4 uSun; vec4 uSunC; vec4 uTop; vec4 uHor; vec4 uGnd; mat4 uSh; mat4 uSs; vec4 uK; vec4 uFog; };\n`; // uK: زمن، نقوش، ظل، تعريض. uFog: مدى، كثافة، تعتيم الأطراف، سطوع البوابات
  // سماء الورشة: تدرج، ونافذة ضوء ناعمة تنعكس على الطلاء
  const SKY = `
vec3 skyc(vec3 r) { float h = r.z; vec3 c = mix(uHor.rgb, uTop.rgb, smoothstep(0.0, .75, h)); return mix(c, uGnd.rgb, smoothstep(.02, -.35, h)); }
vec3 envc(vec3 r) { vec3 c = skyc(r); vec3 a = normalize(uSun.xyz + vec3(0., 0., .35)), u = normalize(cross(a, vec3(0., 0., 1.))), w = cross(u, a); float d = dot(r, a); vec2 q = vec2(dot(r, u), dot(r, w)) / max(d, .01); float box = d > 0. ? smoothstep(.34, .24, abs(q.x)) * smoothstep(.46, .34, abs(q.y)) : 0.; float bar = smoothstep(.0, .025, abs(q.x)) * smoothstep(.0, .03, abs(q.y - .04)); return c + uSunC.rgb * box * bar * 1.7; }
float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 tone(vec3 c) { c *= uK.w; float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max(c.r, max(c.g, c.b)); const float s = .72; if (p > s) { float d = 1. - s, n = 1. - d * d / (p + d - s); c *= n / p; float g = 1. - 1. / (.15 * (p - n) + 1.); c = mix(c, vec3(n), g); } return pow(max(c, 0.), vec3(1. / 2.2)); }\n`;
  const SHADOW = `uniform sampler2DShadow uShD; uniform sampler2DShadow uShS;
float tap(sampler2DShadow t, vec3 q, float r) { vec2 k = vec2(r) / vec2(textureSize(t, 0)); return (texture(t, q + vec3(-k.x, -k.y * .4, 0.)) + texture(t, q + vec3(k.x * .4, -k.y, 0.)) + texture(t, q + vec3(k.x, k.y * .4, 0.)) + texture(t, q + vec3(-k.x * .4, k.y, 0.))) * .25; }
float shade(sampler2DShadow t, mat4 m, vec3 p, float r) { vec3 q = (m * vec4(p, 1.)).xyz * .5 + .5; if (q.x < .01 || q.y < .01 || q.x > .99 || q.y > .99 || q.z > .999) return 1.; return tap(t, q, r); }\n`;
  const LITV = `${HEAD}${FRAME}
layout(location=0) in vec3 aP; layout(location=1) in vec2 aM; layout(location=2) in vec3 aN; layout(location=3) in vec2 aU; layout(location=4) in vec2 aL;
uniform vec4 uQ; uniform highp sampler2D uPal;
#ifdef MOVER
uniform mat4 uM;
#endif
#ifdef INST
layout(location=5) in vec4 iA; layout(location=6) in vec4 iB; layout(location=7) in vec2 iC; uniform float uSway;
#endif
out vec3 vP; out vec3 vN; out vec4 vC; out vec4 vE; out vec3 vU; out vec4 vG; out vec2 vL; out vec3 vA;
void main() {
  vec3 p = uQ.xyz + aP * uQ.w; vec2 o = aN.xy / 127.; vec3 n = vec3(o, 1. - abs(o.x) - abs(o.y)); if (n.z < 0.) n.xy = (1. - abs(n.yx)) * vec2(n.x >= 0. ? 1. : -1., n.y >= 0. ? 1. : -1.); n = normalize(n);
  ivec2 m = ivec2(int(aM.x + .5), 0); vec4 c = texelFetch(uPal, m, 0), e = texelFetch(uPal, m + ivec2(0, 1), 0), g = texelFetch(uPal, m + ivec2(0, 2), 0);
  c.rgb = pow(c.rgb, vec3(2.2)); e.rgb = pow(e.rgb, vec3(2.2)); vA = vec3(aM.y / 255., 1., 1.);
#ifdef INST
  float h = p.z * iA.w; vec3 q = vec3(p.x * iB.x - p.y * iB.y, p.x * iB.y + p.y * iB.x, p.z) * iA.w; n.xy = vec2(n.x * iB.x - n.y * iB.y, n.x * iB.y + n.y * iB.x);
  float w = uSway * h * h * .012; q.x += w * (sin(uK.x * 1.3 + iA.x * .7 + iA.y * .4) + .4 * sin(uK.x * 3.1 + iA.x * 2.)); q.y += w * .6 * cos(uK.x * 1.1 + iA.y * .6); q.z += uSway * .06 * length(p.xy) * sin(uK.x * 1.9 + iA.x + p.x * 2. + p.y * 3.); p = q + iA.xyz; vA.yz = iC; c.rgb *= 1. + iB.z * .14; c.g *= 1. - iB.z * .03;
#endif
#ifdef MOVER
  p = (uM * vec4(p, 1.)).xyz; n = mat3(uM) * n;
#endif
  vP = p; vN = n; vC = c; vE = vec4(e.rgb, aN.z / 255. * e.a); vU = vec3(aU / 512. * g.y * 8., floor(g.x * 255. + .5)); vG = vec4(c.a, g.z, g.w, 0.); vL = aL; gl_Position = uVP * vec4(p, 1.);
}`;
  const LITF = `${HEAD}${FRAME}${SKY}${SHADOW}
in vec3 vP; in vec3 vN; in vec4 vC; in vec4 vE; in vec3 vU; in vec4 vG; in vec2 vL; in vec3 vA; out vec4 o;
uniform sampler2DArray uDet;
#ifdef LM
uniform sampler2D uInd, uSunM; uniform float uMax;
#endif
#ifdef FADE
uniform float uFade;
#endif
void main() {
#ifdef FADE
  if (grain(floor(gl_FragCoord.xy)) > uFade) discard;
#endif
  vec3 N = normalize(vN), V = normalize(uEye.xyz - vP); float dist = length(uEye.xyz - vP);
  vec3 d = vec3(.5); float near = uK.y * smoothstep(34., 12., dist); if (near > .01) d = mix(d, texture(uDet, vU).rgb, near);
  float l = (d.r - .5) * 2. * vG.y, e = smoothstep(.12, .75, vE.a + l * .22); vec3 c = mix(vC.rgb * (1. + l * .6), vE.rgb, e * .85);
  vec3 dx = dFdx(vP), dy = dFdy(vP); vec2 ux = dFdx(vU.xy), uy = dFdy(vU.xy); float dt = ux.x * uy.y - ux.y * uy.x; vec3 B = N;
  if (near > .01 && abs(dt) > 1e-9) { vec3 t = (dx * uy.y - dy * ux.y) / dt, b = (dy * ux.x - dx * uy.x) / dt; B = normalize(N - (normalize(t) * (d.g - .5) + normalize(b) * (d.b - .5)) * vG.y * 1.1); }
#ifdef LM
  vec3 ind = pow(texture(uInd, vL).rgb, vec3(2.2)) * uMax; float sun = pow(texture(uSunM, vL).r, 1.6); ind *= 1. + (dot(B, N) - 1.) * 1.5; sun *= clamp(1. + (dot(B, uSun.xyz) - dot(N, uSun.xyz)) * 1.4, 0., 1.6);
#else
  float ao = vA.x; vec3 ind = mix(uGnd.rgb * .55, uHor.rgb * .55 + uTop.rgb * .32, B.z * .5 + .5) * ao * vA.z; float nl = max(dot(B, uSun.xyz), 0.), sun = nl * vA.y;
#ifdef INST
  sun = (nl * .8 + .2 * max(dot(-B, uSun.xyz), 0.)) * vA.y * smoothstep(.0, .55, ao);
#endif
#ifdef MOVER
  sun *= shade(uShS, uSs, vP + N * .03, 1.4);
#endif
#endif
  if (uK.z > .5 && sun > .004) sun *= shade(uShD, uSh, vP + N * .012, 1.6);
  vec3 L = ind + uSunC.rgb * sun, col = c * L; float nv = max(dot(B, V), 0.), g = vG.x * (1. - e * .6), oc = clamp(dot(L, vec3(.33)) * 1.5, 0., 1.), F = .045 + .75 * pow(1. - nv, 5.);
  col += envc(reflect(-V, B)) * F * g * g * oc; vec3 H = normalize(uSun.xyz + V); float nh = max(dot(B, H), 0.); col += uSunC.rgb * sun * (pow(nh, mix(24., 420., g)) * mix(.05, 1.1, g * g)); col += c * vG.z * 3.;
  float f = 1. - exp(-max(dist - uFog.x, 0.) * uFog.y); col = mix(col, skyc(-V * vec3(1., 1., .6)), f * .85); o = vec4(tone(col), 1.);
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
  // الماء: موج من جيوب متداخلة، ورغوة عند الضفة (aM.y بُعد النقطة عن الضفة)
  const WATV = `${HEAD}${FRAME}layout(location=0) in vec3 aP; layout(location=1) in vec2 aM; uniform vec4 uQ; uniform float uLift; out vec3 vP; out float vD; void main() { vP = uQ.xyz + aP * uQ.w; vP.z += uLift; vD = aM.y / 255.; gl_Position = uVP * vec4(vP, 1.); }`;
  const WATF = `${HEAD}${FRAME}${SKY}${SHADOW}in vec3 vP; in float vD; out vec4 o; uniform vec3 uW0, uW1, uW2; uniform vec2 uFlow;
vec2 rip(vec2 p, float t) { vec2 g = vec2(0.); float a = .5, k = 2.1; for (int i = 0; i < 4; i++) { float A = float(i) * 2.4 + .6; vec2 d = vec2(cos(A), sin(A)); float w = dot(p, d) * k + t * (1.1 + .5 * float(i)); g += d * cos(w + 1.3 * sin(dot(p, d.yx) * k * .6 - t)) * a; a *= .62; k *= 1.9; } return g; }
void main() { float t = uK.x; vec2 p = vP.xy - uFlow * t; vec2 g = rip(p, t); vec3 N = normalize(vec3(-g * .10, 1.)), V = normalize(uEye.xyz - vP); float nv = max(dot(N, V), 0.), e = 1. - vD; float sh = uK.z > .5 ? shade(uShD, uSh, vP, 2.) : 1.;
  vec3 c = mix(uW0, uW1, clamp(.25 + .75 * vD + g.x * .12, 0., 1.)); vec3 L = uHor.rgb * .55 + uTop.rgb * .25 + uSunC.rgb * .62 * sh; vec3 col = c * L; float F = .04 + .72 * pow(1. - nv, 4.); col = mix(col, skyc(reflect(-V, N)), F); vec3 H = normalize(uSun.xyz + V); col += uSunC.rgb * pow(max(dot(N, H), 0.), 340.) * 2.2 * sh;
  float f = smoothstep(.55, 1.05, e + .16 * sin(p.x * 5. + t * 1.4) * sin(p.y * 4.3 - t) + .1 * g.y); float r = smoothstep(.045, .0, abs(fract(e * 1.35 - t * .16 + .06 * sin(p.x * 3. + p.y * 2.)) - .5) - .012) * smoothstep(.35, .8, e); col = mix(col, uW2 * L * 1.05, clamp(f * .8 + r * .35, 0., 1.)); float dist = length(uEye.xyz - vP), fg = 1. - exp(-max(dist - uFog.x, 0.) * uFog.y); col = mix(col, skyc(-V * vec3(1., 1., .6)), fg * .85); o = vec4(tone(col), 1.); }`;
  const BGV = `${HEAD}out vec2 vQ; void main() { vQ = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(vQ, .99999, 1.); }`;
  const BGF = `${HEAD}${FRAME}${SKY}in vec2 vQ; out vec4 o; uniform mat4 uInv; void main() { vec4 a = uInv * vec4(vQ, 1., 1.); vec3 r = normalize(a.xyz / a.w - uEye.xyz); vec3 c = skyc(r); float s = max(dot(r, uSun.xyz), 0.); c += uSunC.rgb * (pow(s, 6.) * .10 + pow(s, 90.) * .18); float a1 = atan(r.y, r.x); c *= 1. + .035 * sin(a1 * 3. + 1.) * smoothstep(.5, .0, abs(r.z)); o = vec4(tone(c) + (grain(gl_FragCoord.xy) - .5) / 255., 1.); }`;
  // الكرة: خزف أبيض بحزام ونجمتين بلون اللاعب
  const BALV = `${HEAD}${FRAME}layout(location=0) in vec3 aP; uniform mat4 uM; out vec3 vP; out vec3 vN; out vec3 vO; void main() { vO = aP; vec4 p = uM * vec4(aP, 1.); vP = p.xyz; vN = normalize(mat3(uM) * aP); gl_Position = uVP * p; }`;
  const BALF = `${HEAD}${FRAME}${SKY}${SHADOW}in vec3 vP; in vec3 vN; in vec3 vO; out vec4 o; uniform vec4 uC; uniform float uAo; void main() { vec3 N = normalize(vN), V = normalize(uEye.xyz - vP), q = normalize(vO); float w = fwidth(q.x) * 1.2 + .004; float band = 1. - smoothstep(.30 - w, .30 + w, abs(q.x)); float line = (1. - smoothstep(.028, .028 + w, abs(abs(q.x) - .40))); float a = atan(q.y, q.z), rr = acos(min(abs(q.x), 1.)); float st = .34 + .13 * cos(a * 8.); float star = 1. - smoothstep(st - w, st + w, rr);
  vec3 W = vec3(.97, .95, .90), C = pow(uC.rgb, vec3(2.2)); float whitey = step(2.7, uC.r + uC.g + uC.b); vec3 K = mix(C, vec3(.05, .16, .42), whitey); vec3 c = mix(W, K, clamp(band + line + star, 0., 1.)); float sun = max(dot(N, uSun.xyz), 0.) * shade(uShS, uSs, vP + N * .05, 1.4) * (uK.z > .5 ? shade(uShD, uSh, vP + N * .05, 1.6) : 1.);
  vec3 L = mix(uGnd.rgb * .5, uHor.rgb * .55 + uTop.rgb * .32, N.z * .5 + .5) * mix(1., .45 + .55 * smoothstep(-1., .4, N.z), uAo) + uSunC.rgb * sun; vec3 col = c * L; float F = .05 + .8 * pow(1. - max(dot(N, V), 0.), 5.); col += envc(reflect(-V, N)) * F; vec3 H = normalize(uSun.xyz + V); col += uSunC.rgb * pow(max(dot(N, H), 0.), 500.) * 1.6 * step(.001, sun); col = mix(col, C * 1.3, uC.a); o = vec4(tone(col), 1.); }`;
  // أشكال شفافة مضيئة: خط التصويب، وحلقات، وبوابات، وظل التلامس. aP موضع، aC لون وشفافية، aT إحداثيات داخلية ونوع
  const FXV = `${HEAD}${FRAME}layout(location=0) in vec3 aP; layout(location=1) in vec4 aC; layout(location=2) in vec3 aT; out vec4 vC; out vec3 vT; void main() { vC = aC; vT = aT; gl_Position = uVP * vec4(aP, 1.); }`;
  const FXF = `${HEAD}${FRAME}in vec4 vC; in vec3 vT; out vec4 o; void main() { float a = vC.a; vec3 c = vC.rgb; float r = length(vT.xy); int k = int(vT.z + .5);
  if (k == 1) a *= 1. - smoothstep(.75, 1., r); else if (k == 2) { float d = fract(vT.x - uK.x * 1.6); a *= smoothstep(.0, .12, d) * smoothstep(.62, .5, d) * (1. - smoothstep(.7, 1., abs(vT.y))); } else if (k == 3) a *= smoothstep(1., .92, r) * smoothstep(.74, .82, r); else if (k == 4) { float s = atan(vT.y, vT.x); float w = .5 + .5 * sin(s * 3. - uK.x * 2.6 + r * 9.); c = mix(c, vec3(1.), w * .5 * (1. - r)); a *= smoothstep(1., .8, r) * (.55 + .45 * w); } else if (k == 5) { r = max(r, .0); a *= exp(-r * r * 3.2) - .04; } else if (k == 6) { vec2 q = abs(vT.xy); a *= smoothstep(1., .9, max(q.x, q.y)); }
  if (a < .004) discard; o = vec4(c, a); }`;
  // شبح الحالة القادمة: خطوط مائلة تمشي على شكل القطعة
  const GHOF = `${HEAD}${FRAME}in vec3 vP; in vec3 vN; out vec4 o; uniform vec4 uC; void main() { vec3 V = normalize(uEye.xyz - vP); float f = pow(1. - abs(dot(normalize(vN), V)), 1.5), s = smoothstep(.35, .5, fract((vP.x + vP.y + vP.z * 1.4) * 2.2 - uK.x * .5)) * smoothstep(.95, .8, fract((vP.x + vP.y + vP.z * 1.4) * 2.2 - uK.x * .5)); o = vec4(uC.rgb, uC.a * (.20 + .5 * f + .38 * s)); }`;

  function create(canvas, o = {}) {
    const gl = canvas.getContext('webgl2', { antialias: o.aa !== false, alpha: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.keep }); if (!gl) return null;
    const progs = {}, FB = gl.createBuffer(); gl.bindBuffer(gl.UNIFORM_BUFFER, FB); gl.bufferData(gl.UNIFORM_BUFFER, 320, gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, FB);
    function sh(t, s) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); return q; }
    // برنامج بخيارات: prog('lit', ['LM'])
    const SRC = { lit: [LITV, LITF], depth: [DEPV, DEPF], water: [WATV, WATF], bg: [BGV, BGF], ball: [BALV, BALF], fx: [FXV, FXF], ghost: [LITV, GHOF] };
    function prog(n, d = []) {
      const k = n + d.join(); if (progs[k]) return progs[k]; const def = d.map((x) => `#define ${x}\n`).join(''), cut = (s) => s.replace(HEAD, HEAD + def), p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, cut(SRC[n][0])), b = sh(gl.FRAGMENT_SHADER, cut(SRC[n][1])); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(k + ': ' + (gl.getShaderInfoLog(a) || '') + (gl.getShaderInfoLog(b) || '') + gl.getProgramInfoLog(p));
      const bi = gl.getUniformBlockIndex(p, 'Frame'); if (bi !== gl.INVALID_INDEX) gl.uniformBlockBinding(p, bi, 0); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const q = gl.getActiveUniform(p, i); u[q.name] = gl.getUniformLocation(p, q.name); }
      gl.useProgram(p); [['uPal', 0], ['uDet', 1], ['uInd', 2], ['uSunM', 3], ['uShD', 4], ['uShS', 5]].forEach(([s, i]) => { if (u[s]) gl.uniform1i(u[s], i); }); return (progs[k] = { p, u });
    }
    const send = (f) => { const A = new Float32Array(80); A.set(f.vp, 0); A.set(f.eye, 16); A.set(f.sun, 20); A.set(f.sunC, 24); A.set(f.top, 28); A.set(f.hor, 32); A.set(f.gnd, 36); A.set(f.sh, 40); A.set(f.ss, 56); A.set(f.k, 72); A.set(f.fog, 76); gl.bindBuffer(gl.UNIFORM_BUFFER, FB); gl.bufferData(gl.UNIFORM_BUFFER, A, gl.DYNAMIC_DRAW); };
    const tex = (i, t, k = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(k, t); };
    function image(img, { mip = true, one = false } = {}) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); if (one) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, img); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
    function pixel(r, g, b) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([r, g, b, 255])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); return t; }
    function shadowMap(s) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, s, s); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, s }; }
    return { gl, prog, send, tex, image, pixel, shadowMap };
  }
  return { create, M, V };
})();
