/* =========================================================
   نُقرة | الفيزياء (بلا واجهة ولا شبكة)
   خطوة ثابتة: 60 نبضة في الثانية، وكل نبضة 4 خطوات. نفس الضربة في نفس النبضة تعطي نفس المسار على كل جهاز:
   لا نستعمل إلا الجمع والطرح والضرب والقسمة والجذر، وهي متطابقة في كل المتصفحات. الجيب وجيب التمام من عندنا (dsin).
   التصادم من مثلثات وأعمدة بسيطة يبنيها course.js، مستقلة عن المجسم الذي يراه اللاعب.
   الوحدات: نصف قطر الكرة 0.1، والمحور z للأعلى.
   ========================================================= */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.Sim = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const R = 0.1, G = 14, TPS = 60, SUB = 4, DT = 1 / (TPS * SUB), VMAX = 16, POW = 10.5;
  const CUP = 0.215, DEEP = 0.34;              // نصف قطر الحفرة وعمقها
  const TRANS = 72;                            // مدة تغيّر العالم بالنبضات (1.2 ثانية)
  const TAU = 6.283185307179586, PI = 3.141592653589793;
  const REST = 18, LONG = 13 * TPS, FORCE = 7 * TPS, OUT = 42; // نبضات السكون، ثم بداية التهدئة (أطول في الحفر الطويلة: C.slow)، ثم الإيقاف بعدها، ومدة الرجوع بعد السقوط

  // خامات اللعب: e الارتداد، mu الاحتكاك، roll مقاومة التدحرج (من الجاذبية)
  const MAT = [
    { id: 'lane', e: 0.34, mu: 0.42, roll: 0.13 },   // المسار المعتاد
    { id: 'slick', e: 0.40, mu: 0.07, roll: 0.028 }, // مصقول ينزلق
    { id: 'slow', e: 0.12, mu: 0.60, roll: 0.42 },   // تبن وعشب كثيف
    { id: 'mud', e: 0.05, mu: 0.80, roll: 0.85 },    // طين مبلول
    { id: 'wood', e: 0.46, mu: 0.34, roll: 0.085 },  // خشب سريع
    { id: 'wall', e: 0.66, mu: 0.10, roll: 0.13 },   // حافة
    { id: 'dead', e: 0.22, mu: 0.20, roll: 0.13 },   // جدار يمتص
    { id: 'bump', e: 1.12, mu: 0.04, roll: 0.13 },   // مطاط يقذف
    { id: 'rock', e: 0.52, mu: 0.25, roll: 0.15 },
    { id: 'rail', e: 0.36, mu: 0.30, roll: 0.03 },   // المسار الطويل: تجري عليه الكرة بعيدًا
    { id: 'tibn', e: 0.26, mu: 0.45, roll: 0.13 },   // حواجز لينة: تبن، ومساند، وشجيرات، وشمع: تبتلع الضربة
    { id: 'kafar', e: 0.96, mu: 0.20, roll: 0.13 },  // كفرات: ترد الكرة بقوتها
    { id: 'khashab', e: 0.56, mu: 0.25, roll: 0.13 }, // سياج وصناديق وجذوع
    { id: 'hajar', e: 0.74, mu: 0.12, roll: 0.13 }   // حجر وأبراج: رد نظيف يُحسب عليه
  ];
  const MID = {}; MAT.forEach((m, i) => { MID[m.id] = i; });

  function dsin(x) {
    x = x - TAU * Math.floor(x / TAU); let s = 1;
    if (x > PI) { x -= PI; s = -1; }
    if (x > PI / 2) x = PI - x;
    const y = x * x;
    return s * x * (1 + y * (-1 / 6 + y * (1 / 120 + y * (-1 / 5040 + y * (1 / 362880 + y * (-1 / 39916800 + y * (1 / 6227020800)))))));
  }
  const dcos = (x) => dsin(x + PI / 2);
  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (x * 6 - 15) + 10));
  const speedOf = (pw) => { const p = pw < 0 ? 0 : pw > 1000 ? 1 : pw / 1000; return POW * p * (0.4 + 0.6 * p); };

  /* ---------- قيمة متحركة: حالة أو وقت ----------
     { st:[قيمة لكل حالة], d0, dur }      تتغيّر مع حالة العالم
     { sin:سعة, off, per, ph }            تأرجح
     { spin:1|-1, per, ph }               دوران مستمر (بالراديان)
     { keys:[[نبضة, قيمة], …], per }       خطوات دورية ناعمة */
  function val(v, t, S) {
    if (typeof v === 'number') return v;
    if (v.st) {
      const a = v.st[S.from], b = v.st[S.k]; if (a === b) return b;
      return a + (b - a) * ease((t - S.t0 - (v.d0 || 0)) / (v.dur || TRANS - (v.d0 || 0)));
    }
    if (v.sin !== undefined) return (v.off || 0) + v.sin * dsin(TAU * (t / v.per + (v.ph || 0)));
    if (v.spin) return v.spin * TAU * (t / v.per + (v.ph || 0) - Math.floor(t / v.per + (v.ph || 0)));
    const K = v.keys; let u = t + (v.ph || 0) * v.per; u -= v.per * Math.floor(u / v.per);
    for (let i = K.length - 1; i >= 0; i--) if (u >= K[i][0]) {
      const n = i + 1 < K.length ? K[i + 1] : [v.per, K[0][1]], a = K[i][1], b = n[1];
      return a === b ? a : a + (b - a) * ease((u - K[i][0]) / (n[0] - K[i][0]));
    }
    return K[0][1];
  }
  // زاوية تتغيّر مع الحالة: تلف من الجهة الأقصر دائمًا، كما يبيّنها السهم
  function ang(v, t, S) {
    if (typeof v === 'number' || !v.st) return val(v, t, S);
    const b = v.st[S.k]; let d = b - v.st[S.from]; if (d === 0) return b;
    if (d > PI) d -= TAU; else if (d < -PI) d += TAU;
    return b - d * (1 - ease((t - S.t0 - (v.d0 || 0)) / (v.dur || TRANS - (v.d0 || 0))));
  }
  const isLive = (v) => v !== undefined && typeof v !== 'number' && !v.st; // يتغيّر مع الوقت
  const isState = (v) => v !== undefined && typeof v !== 'number' && !!v.st;

  // مصفوفة 3×4 للقطعة المتحركة عند النبضة t (كسرية للرسم)
  function pose(m, t, S, o) {
    const a = m.rot === undefined ? 0 : ang(m.rot, t, S), p = m.piv;
    let tx = 0, ty = 0, tz = 0;
    if (m.mov) { const s = val(m.by, t, S); tx = m.mov[0] * s; ty = m.mov[1] * s; tz = m.mov[2] * s; }
    if (m.orb) { const w = val(m.orb.a, t, S), c = dcos(w), s = dsin(w); tx += m.orb.u[0] * c + m.orb.v[0] * s; ty += m.orb.u[1] * c + m.orb.v[1] * s; tz += m.orb.u[2] * c + m.orb.v[2] * s; }
    if (a === 0) { o[0] = 1; o[1] = 0; o[2] = 0; o[3] = 0; o[4] = 1; o[5] = 0; o[6] = 0; o[7] = 0; o[8] = 1; o[9] = tx; o[10] = ty; o[11] = tz; return o; }
    const c = dcos(a), s = dsin(a), k = 1 - c, x = m.axis[0], y = m.axis[1], z = m.axis[2];
    o[0] = c + x * x * k; o[1] = x * y * k - z * s; o[2] = x * z * k + y * s;
    o[3] = y * x * k + z * s; o[4] = c + y * y * k; o[5] = y * z * k - x * s;
    o[6] = z * x * k - y * s; o[7] = z * y * k + x * s; o[8] = c + z * z * k;
    o[9] = p[0] + tx - (o[0] * p[0] + o[1] * p[1] + o[2] * p[2]);
    o[10] = p[1] + ty - (o[3] * p[0] + o[4] * p[1] + o[5] * p[2]);
    o[11] = p[2] + tz - (o[6] * p[0] + o[7] * p[1] + o[8] * p[2]);
    return o;
  }

  function inside(z, x, y) {
    if (z.r !== undefined) { const a = x - z.x, b = y - z.y; return a * a + b * b < z.r * z.r; }
    const P = z.poly; let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c;
    return c;
  }

  /* ---------- أعمق تلامس ---------- */
  let cP = 0, cX = 0, cY = 0, cZ = 0, cM = 0, cQx = 0, cQy = 0, cQz = 0, cI = -1; // العمق، الاتجاه، الخامة، النقطة، رقم المثلث
  const cand = new Int32Array(4096); let cn = 0, gather = false; // قائمة قصيرة للمحاولات التالية في الخطوة نفسها
  function tris(T, list, a, b, px, py, pz) {
    const V = T.v, M = T.mat;
    for (let k = a; k < b; k++) {
      const i = list ? list[k] : k, o = i * 16;
      const nx = V[o + 9], ny = V[o + 10], nz = V[o + 11], ax = V[o], ay = V[o + 1], az = V[o + 2];
      const dx = px - ax, dy = py - ay, dz = pz - az, s = nx * dx + ny * dy + nz * dz;
      if (gather && s < 0.19 && s > -0.07) cand[cn++] = i;
      if (s >= R - cP || s < -0.07) continue;
      const kx = px - V[o + 12], ky = py - V[o + 13], kz = pz - V[o + 14]; if (kx * kx + ky * ky + kz * kz > V[o + 15]) continue; // بعيدة عن المثلث
      const bx = V[o + 3], by = V[o + 4], bz = V[o + 5], qx = V[o + 6], qy = V[o + 7], qz = V[o + 8];
      const e0x = bx - ax, e0y = by - ay, e0z = bz - az, e1x = qx - bx, e1y = qy - by, e1z = qz - bz, e2x = ax - qx, e2y = ay - qy, e2z = az - qz;
      const f1x = px - bx, f1y = py - by, f1z = pz - bz, f2x = px - qx, f2y = py - qy, f2z = pz - qz;
      const w0 = nx * (e0y * dz - e0z * dy) + ny * (e0z * dx - e0x * dz) + nz * (e0x * dy - e0y * dx);
      const w1 = nx * (e1y * f1z - e1z * f1y) + ny * (e1z * f1x - e1x * f1z) + nz * (e1x * f1y - e1y * f1x);
      const w2 = nx * (e2y * f2z - e2z * f2y) + ny * (e2z * f2x - e2x * f2z) + nz * (e2x * f2y - e2y * f2x);
      if (w0 >= 0 && w1 >= 0 && w2 >= 0) {
        cP = R - s; cX = nx; cY = ny; cZ = nz; cM = M[i]; cQx = px - nx * s; cQy = py - ny * s; cQz = pz - nz * s; cI = i; continue;
      }
      if (s < 0) continue;
      // أقرب نقطة على الأضلاع
      let best = (R - cP) * (R - cP), gx = 0, gy = 0, gz = 0, hit = false;
      for (let e = 0; e < 3; e++) {
        if ((e === 0 ? w0 : e === 1 ? w1 : w2) >= 0) continue;
        const sx = e === 0 ? ax : e === 1 ? bx : qx, sy = e === 0 ? ay : e === 1 ? by : qy, sz = e === 0 ? az : e === 1 ? bz : qz;
        const ex = e === 0 ? e0x : e === 1 ? e1x : e2x, ey = e === 0 ? e0y : e === 1 ? e1y : e2y, ez = e === 0 ? e0z : e === 1 ? e1z : e2z;
        const hx = px - sx, hy = py - sy, hz = pz - sz; let u = (hx * ex + hy * ey + hz * ez) / (ex * ex + ey * ey + ez * ez);
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const rx = hx - ex * u, ry = hy - ey * u, rz = hz - ez * u, d2 = rx * rx + ry * ry + rz * rz;
        if (d2 < best && d2 > 1e-12) { best = d2; gx = rx; gy = ry; gz = rz; hit = true; }
      }
      if (hit) { const d = Math.sqrt(best); cP = R - d; cX = gx / d; cY = gy / d; cZ = gz / d; cM = M[i]; cQx = px - gx; cQy = py - gy; cQz = pz - gz; cI = i; }
    }
  }
  function posts(P, px, py, pz) { // أعمدة رأسية برأس مقبّب: {x,y,r,z0,z1,m,r1?} و r1 نصف القطر أعلاه
    for (let i = 0; i < P.length; i++) {
      const c = P[i], dx = px - c.x, dy = py - c.y, far = (c.r > c.r1 ? c.r : c.r1) + R;
      if (dx > far || dx < -far || dy > far || dy < -far || pz < c.z0 - R || pz > c.z1 + c.r1 + R) continue;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (pz > c.z1) { // القبة
        const dz = pz - c.z1, q = Math.sqrt(d * d + dz * dz), pen = c.r1 + R - q;
        if (pen > cP && q > 1e-6) { cP = pen; cX = dx / q; cY = dy / q; cZ = dz / q; cM = c.m; cQx = px - cX * R; cQy = py - cY * R; cQz = pz - cZ * R; cI = -2; }
        continue;
      }
      if (d < 1e-6 || pz < c.z0) continue;
      const k = (c.r1 - c.r) / (c.z1 - c.z0), rr = c.r + k * (pz - c.z0), n = Math.sqrt(1 + k * k), pen = (rr - d) / n + R;
      if (pen > cP) { cP = pen; cX = dx / d / n; cY = dy / d / n; cZ = -k / n; cM = c.m; cQx = px - cX * R; cQy = py - cY * R; cQz = pz - cZ * R; cI = -2; }
    }
  }

  /* =========================== المحاكاة =========================== */
  // حال الكرة: 0 لم تبدأ، 1 في اللعب، 2 دخلت، 3 سقطت وترجع، 4 في بوابة أو أنبوب
  const newBall = () => ({ m: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, rest: 0, on: -1, sx: 0, sy: 0, sz: 0, lx: 0, ly: 0, lz: 0, lf: 1, t: 0, pt: -1, cool: 0, hot: 0, own: 0, g: 0, why: 0, fl: 0, mt: 0 });
  const KEYS = Object.keys(newBall());

  class Sim {
    /* C: حفرة مبنية من course.js، o: { clock: مدة الحالة بالنبضات أو 0 (تتغيّر بعد الضربة)، sab: تصادم الكرات } */
    constructor(C, o = {}) {
      this.C = C; this.clock = o.clock || 0; this.sab = o.sab !== false; this.tick = 0;
      this.S = { k: 0, from: 0, t0: -9999 }; this.balls = []; this.ev = []; this.log = o.log !== false;
      this.mv = C.movers.map(() => ({ m: new Float64Array(12), p: new Float64Array(12), go: false })); this.busy = false;
      this.poseAll(0); this.mv.forEach((q) => q.p.set(q.m));
    }
    add() { this.balls.push(newBall()); return this.balls.length - 1; }
    say(e, i, a) { if (this.log) this.ev.push([this.tick, e, i, a]); }

    /* ---------- حالة العالم ---------- */
    // ينتقل إلى الحالة التالية (في وضع الضربات)
    shift(to) { this.S.from = this.S.k; this.S.k = to % this.C.K; this.S.t0 = this.tick; this.say('shift', this.S.k); }
    held(b) { for (const q of this.C.gates) if (q.per) { const x = b.x - q.x, y = b.y - q.y, z = b.z - q.z; if (x * x + y * y + z * z < q.r * q.r) return true; } return false; }
    moving() { return this.tick < this.S.t0 + TRANS + 1; }
    sync() { // وضع الساعة: الحالة من رقم النبضة وحده
      const n = Math.floor(this.tick / this.clock), K = this.C.K;
      this.S.k = n % K; this.S.from = n ? (n + K - 1) % K : 0; this.S.t0 = n ? n * this.clock : -9999;
    }
    poseAll(t) {
      const M = this.C.movers, S = this.S; this.busy = false;
      for (let i = 0; i < M.length; i++) {
        const q = this.mv[i], d = M[i], tr = d.state && t < S.t0 + TRANS + 1 && t >= S.t0 && S.t0 >= 0;
        if (!d.live && !tr && q.set === S.k && !q.go) continue;
        q.p.set(q.m); pose(d, t, S, q.m); let g = false; for (let k = 0; k < 12; k++) if (q.m[k] !== q.p[k]) { g = true; break; }
        q.go = g; q.set = S.k; if (g) this.busy = true;
      }
    }

    /* ---------- الضربة ---------- */
    // a من 0 إلى 16383 (دورة كاملة)، pw من 0 إلى 1000
    strike(i, a, pw) {
      const b = this.balls[i]; if (b.m === 0) this.place(i);
      if (b.m !== 1) return false;
      const w = TAU * a / 16384, v = speedOf(pw), c = dcos(w), s = dsin(w), n = this.under(b);
      // الضربة على سطح مائل تتبع ميله
      let vx = c * v, vy = s * v, vz = 0; if (n) { const d = vx * n[0] + vy * n[1]; vz = -d / n[2]; const L = Math.sqrt(vx * vx + vy * vy + vz * vz), f = L > 0 ? v / L : 0; vx *= f; vy *= f; vz *= f; }
      b.vx += vx; b.vy += vy; b.vz += vz; b.wx += -vy / R; b.wy += vx / R; b.rest = 0; b.t = 0; b.own = 1; b.fl = 0; b.mt = 2; b.lx = b.sx; b.ly = b.sy; b.lz = b.sz; b.lf = 1; b.cool = 0;
      this.say('hit', i, pw); return true;
    }
    place(i) { const T = this.C.tee, b = this.balls[i], p = this.free(T[0], T[1], T[2] + R, i); b.m = 1; b.x = p[0]; b.y = p[1]; b.z = p[2]; b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; b.rest = REST; b.sx = b.lx = p[0]; b.sy = b.ly = p[1]; b.sz = b.lz = p[2]; b.lf = 1; b.on = -1; }
    under(b) { cP = 0; this.near(b.x, b.y, b.z - 0.012, 1); return cP > 0 && cZ > 0.6 ? [cX, cY, cZ] : null; }

    // أقرب مكان فاضٍ حول نقطة: بلا كرة أخرى، ولا جدار، وتحته أرض
    free(x, y, z, me) {
      if (this.okAt(x, y, z, me)) return [x, y, z];
      for (let r = 1; r < 9; r++) for (let k = 0; k < 8; k++) { const a = TAU * (k / 8 + r * 0.07), qx = x + dcos(a) * r * 0.13, qy = y + dsin(a) * r * 0.13; if (this.okAt(qx, qy, z, me)) return [qx, qy, z]; }
      return [x, y, z];
    }
    okAt(x, y, z, me) {
      for (let j = 0; j < this.balls.length; j++) { const o = this.balls[j]; if (j === me || o.m !== 1) continue; const a = o.x - x, b = o.y - y, c = o.z - z; if (a * a + b * b + c * c < 4.4 * R * R) return false; }
      if (this.wet(x, y, z, this.tick)) return false;
      cP = 0; this.near(x, y, z + 0.004, 1); if (cP > 0.01) return false;
      cP = 0; this.near(x, y, z - 0.03, 1); return cP > 0 && cZ > 0.9;
    }

    /* ---------- التلامس مع كل شيء ---------- */
    near(px, py, pz, still) { // still: 3 يجمع القائمة القصيرة، و2 يستعملها
      const C = this.C, g = C.grid, cx = Math.floor((px - g.x) / g.c), cy = Math.floor((py - g.y) / g.c); let who = -1;
      const cup = C.cup; if (still === 3) cn = -1;
      if (cx >= 0 && cy >= 0 && cx < g.w && cy < g.h) { const k = cy * g.w + cx, a = g.at[k], b = g.at[k + 1]; if (a < b) {
        if (cup && C.cupNear(px, py)) this.cupTris(g.list, a, b, px, py, pz); else if (still === 2) tris(C.T, cand, 0, cn, px, py, pz); else { if (still === 3) { cn = 0; gather = true; } tris(C.T, g.list, a, b, px, py, pz); gather = false; } } }
      if (C.posts.length) posts(C.posts, px, py, pz);
      const M = C.movers;
      for (let i = 0; i < M.length; i++) {
        const q = this.mv[i].m, B = M[i].box, dx = px - q[9], dy = py - q[10], dz = pz - q[11];
        const lx = q[0] * dx + q[3] * dy + q[6] * dz, ly = q[1] * dx + q[4] * dy + q[7] * dz, lz = q[2] * dx + q[5] * dy + q[8] * dz;
        if (lx < B[0] || lx > B[3] || ly < B[1] || ly > B[4] || lz < B[2] || lz > B[5]) continue;
        const was = cP, h = M[i].grid; if (h) { const u = Math.floor((lx - h.x) / h.c), v = Math.floor((ly - h.y) / h.c); if (u >= 0 && v >= 0 && u < h.w && v < h.h) tris(M[i].T, h.list, h.at[v * h.w + u], h.at[v * h.w + u + 1], lx, ly, lz); } else tris(M[i].T, null, 0, M[i].T.n, lx, ly, lz); if (M[i].posts.length) posts(M[i].posts, lx, ly, lz);
        if (cP > was) { const nx = cX, ny = cY, nz = cZ, x = cQx, y = cQy, z = cQz; who = i;
          cX = q[0] * nx + q[1] * ny + q[2] * nz; cY = q[3] * nx + q[4] * ny + q[5] * nz; cZ = q[6] * nx + q[7] * ny + q[8] * nz;
          cQx = q[0] * x + q[1] * y + q[2] * z + q[9]; cQy = q[3] * x + q[4] * y + q[5] * z + q[10]; cQz = q[6] * x + q[7] * y + q[8] * z + q[11]; }
      }
      return who;
    }
    // قرب الحفرة: الأرض مفتوحة داخل الدائرة، والحافة دائرة حقيقية تدور عليها الكرة
    cupTris(L, a, b, px, py, pz) {
      const c = this.C.cup, dx = px - c[0], dy = py - c[1], d = Math.sqrt(dx * dx + dy * dy), top = c[2];
      if (d >= CUP || pz > top + 1.2 || pz < top - DEEP - 0.2) { tris(this.C.T, L, a, b, px, py, pz); return; }
      const h = pz - top; if (d < 1e-7) { if (h + DEEP < R) { cP = R - h - DEEP; cX = 0; cY = 0; cZ = 1; cM = 6; cQx = px; cQy = py; cQz = top - DEEP; cI = -3; } return; }
      const ux = dx / d, uy = dy / d;
      if (h > 0) { const e = CUP - d, q = Math.sqrt(e * e + h * h); if (q < R && R - q > cP) { cP = R - q; cX = -ux * e / q; cY = -uy * e / q; cZ = h / q; cM = 0; cQx = c[0] + ux * CUP; cQy = c[1] + uy * CUP; cQz = top; cI = -3; } }
      else {
        if (CUP - d < R) { cP = R - (CUP - d); cX = -ux; cY = -uy; cZ = 0; cM = 6; cQx = c[0] + ux * CUP; cQy = c[1] + uy * CUP; cQz = pz; cI = -3; }
        if (h + DEEP < R && R - h - DEEP > cP) { cP = R - h - DEEP; cX = 0; cY = 0; cZ = 1; cM = 6; cQx = px; cQy = py; cQz = top - DEEP; cI = -3; }
      }
    }
    wet(x, y, z, t) { const P = this.C.pools; for (let i = 0; i < P.length; i++) if (z < val(P[i].z, t, this.S) + R * 0.4 && z > (P[i].lo === undefined ? -999 : P[i].lo) && inside(P[i], x, y)) return true; return false; }

    calm(b) { // لا قطعة متحركة قربها ولا هواء
      const C = this.C;
      if (this.busy) for (let k = 0; k < C.movers.length; k++) { const B = C.movers[k].reach; if (this.mv[k].go && b.x > B[0] - 0.15 && b.x < B[2] + 0.15 && b.y > B[1] - 0.15 && b.y < B[3] + 0.15) return false; }
      for (let k = 0; k < C.winds.length; k++) if (inside(C.winds[k], b.x, b.y)) return false;
      return true;
    }

    /* ---------- خطوة كرة ---------- */
    sub(b, i, t) {
      const C = this.C;
      // ساكنة على أرض ثابتة ولا شيء يقترب: لا حساب
      if (b.rest >= REST && b.on < 0 && this.calm(b)) return;
      let ax = 0, ay = 0, az = 0;
      // fl: كم مرة سقطت منذ آخر ضربة. من الثانية لا يدفعها الهواء ولا السير حتى يضربها صاحبها، وإلا رجعت وسقطت بلا نهاية
      if (b.fl < 2) for (let k = 0; k < C.winds.length; k++) { const w = C.winds[k]; if (b.z > w.z0 && b.z < w.z1 && inside(w, b.x, b.y)) { const f = w.on === undefined ? 1 : val(w.on, t, this.S); ax += w.a[0] * f; ay += w.a[1] * f; az += (w.a[2] || 0) * f; } }
      const cup = C.cup, qx = cup[0] - b.x, qy = cup[1] - b.y, qd = qx * qx + qy * qy; // ميل خفيف جدًا حول الحفرة
      if (qd < 0.16 && qd > 1e-6 && b.z < cup[2] + 0.2 && b.z > cup[2]) { const v2 = b.vx * b.vx + b.vy * b.vy; if (v2 < 5) { const q = Math.sqrt(qd); ax += qx / q * 0.9; ay += qy / q * 0.9; } }
      b.vx += ax * DT; b.vy += ay * DT; b.vz += (az - G) * DT;
      let sp = b.vx * b.vx + b.vy * b.vy + b.vz * b.vz; if (sp > VMAX * VMAX) { sp = VMAX / Math.sqrt(sp); b.vx *= sp; b.vy *= sp; b.vz *= sp; }
      b.x += b.vx * DT; b.y += b.vy * DT; b.z += b.vz * DT;
      let gx = 0, gy = 0, gz = 0, gm = -1, gw = -1, ux = 0, uy = 0, uz = 0, it = 0;
      for (; it < 6; it++) {
        cP = 1e-9; cI = -1; const who = this.near(b.x, b.y, b.z, it && cn >= 0 ? 2 : 3);
        if (cP <= 1e-9) break;
        const nx = cX, ny = cY, nz = cZ, M = MAT[cM], tri = cI; if (nz > 0.6) b.fm = cM; /* للصوت فقط */ let sx = 0, sy = 0, sz = 0;
        if (who >= 0) { // سرعة سطح القطعة المتحركة عند نقطة التلامس
          const q = this.mv[who]; if (q.go) { const m = q.m, p = q.p, dx = cQx - m[9], dy = cQy - m[10], dz = cQz - m[11], lx = m[0] * dx + m[3] * dy + m[6] * dz, ly = m[1] * dx + m[4] * dy + m[7] * dz, lz = m[2] * dx + m[5] * dy + m[8] * dz;
            sx = (cQx - (p[0] * lx + p[1] * ly + p[2] * lz + p[9])) / DT; sy = (cQy - (p[3] * lx + p[4] * ly + p[5] * lz + p[10])) / DT; sz = (cQz - (p[6] * lx + p[7] * ly + p[8] * lz + p[11])) / DT; }
        }
        if (who < 0 && tri >= 0 && C.belt && b.fl < 2) { const bl = C.belt[tri]; if (bl) { const B = C.belts[bl - 1], f = B.on === undefined ? 1 : val(B.on, t, this.S); sx = B.v[0] * f; sy = B.v[1] * f; } }
        b.x += nx * cP; b.y += ny * cP; b.z += nz * cP;
        const rx = b.vx - sx, ry = b.vy - sy, rz = b.vz - sz, vn = rx * nx + ry * ny + rz * nz;
        if (vn < 0) {
          const e = vn < -0.45 ? M.e : 0, jn = -(1 + e) * vn;
          b.vx += jn * nx; b.vy += jn * ny; b.vz += jn * nz;
          if (vn < -0.8) this.say('knock', i, cM * 100 + (vn < -9 ? 90 : Math.floor(-vn * 10)));
          // انزلاق نقطة التلامس: v + w × r حيث r = -R n
          const cx = -R * nx, cy = -R * ny, cz = -R * nz;
          let tx = b.vx - sx + b.wy * cz - b.wz * cy, ty = b.vy - sy + b.wz * cx - b.wx * cz, tz = b.vz - sz + b.wx * cy - b.wy * cx;
          const tn = tx * nx + ty * ny + tz * nz; tx -= tn * nx; ty -= tn * ny; tz -= tn * nz; const tl = Math.sqrt(tx * tx + ty * ty + tz * tz);
          if (tl > 1e-7) {
            let j = tl * 2 / 7; const mx = M.mu * jn; if (j > mx) j = mx; const f = -j / tl, jx = tx * f, jy = ty * f, jz = tz * f;
            b.vx += jx; b.vy += jy; b.vz += jz; const k = 2.5 / (R * R); // 1/I = 5/(2R²)
            b.wx += (cy * jz - cz * jy) * k; b.wy += (cz * jx - cx * jz) * k; b.wz += (cx * jy - cy * jx) * k;
          }
        }
        if (nz > 0.6 && tri > -3) { gx = nx; gy = ny; gz = nz; gm = cM; gw = who; ux = sx; uy = sy; uz = sz; }
      }
      if (it === 6) { cP = 1e-9; this.near(b.x, b.y, b.z); if (cP > 0.025) { b.hot += cP > 0.036 ? 9 : 2; if (b.hot > 8) { b.hot = 0; this.out(b, i, 4); return; } } else if (b.hot) b.hot--; } else if (b.hot) b.hot--; // انحشرت بين شيئين: ترجع بلا عقوبة
      b.g = 0;
      if (gm >= 0) { // مقاومة التدحرج بالنسبة إلى السطح الذي تحتها
        let rl = MAT[gm].roll; const lg = this.C.slow || LONG; if (b.t > lg) rl += (b.t - lg) * 0.002;
        const rx = b.vx - ux, ry = b.vy - uy, rz = b.vz - uz, v = Math.sqrt(rx * rx + ry * ry + rz * rz), H = C.mat;
        if (H) { // بساط الباب (mt): 1 جاءت من الدرب فيمسكها، و2 ضُربت من قربه أو سكنت عليه فلا يمسكها
          const px = b.x - H[0], py = b.y - H[1], pz = b.z - H[6], s = px * H[2] + py * H[3], l = px * H[3] - py * H[2];
          if (s < -1.5 || s > H[4] || l < -H[5] || l > H[5] || pz < -0.6 || pz > 0.6) b.mt = 0; else if (s < 0) { if (b.mt === 0) b.mt = 1; } else if (b.mt === 1) { if (v < 0.25) b.mt = 2; else { rl = MAT[3].roll; b.fm = 2; } }
        }
        const d = rl * G * gz * DT, f = v > d ? 1 - d / v : 0;
        b.vx = ux + rx * f; b.vy = uy + ry * f; b.vz = uz + rz * f; b.wx *= f; b.wy *= f; b.wz *= f * 0.994; b.g = 1; b.on = gw;
        if (v * f < 0.03 && (gw >= 0 || (ux === 0 && uy === 0))) b.g = 2; // على سير متحرك لا تُحسب ساكنة
      } else b.on = -1;
    }
    // سقطت: ماء أو هاوية (1 ماء، 2 خارج الملعب، 3 سيل وصلها وهي ساكنة، 4 انحشرت)
    out(b, i, why) { if (why === 3) { b.sx = b.lx; b.sy = b.ly; b.sz = b.lz; } b.m = 3; b.t = 0; b.fl++; b.why = why; b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; this.say('out', i, why); }

    /* ---------- نبضة ---------- */
    step() {
      this.tick++; if (this.clock) this.sync();
      const C = this.C, B = this.balls, n = B.length;
      for (let s = 1; s <= SUB; s++) {
        const t = this.tick - 1 + s / SUB; this.poseAll(t);
        for (let i = 0; i < n; i++) if (B[i].m === 1) this.sub(B[i], i, t);
        if (this.sab) for (let i = 0; i < n; i++) { const a = B[i]; if (a.m !== 1) continue; for (let j = i + 1; j < n; j++) { const b = B[j]; if (b.m !== 1) continue;
          const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 >= 4 * R * R || d2 < 1e-12) continue;
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d, p = (2 * R - d) / 2; a.x -= nx * p; a.y -= ny * p; a.z -= nz * p; b.x += nx * p; b.y += ny * p; b.z += nz * p;
          const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny + (b.vz - a.vz) * nz; if (v < 0) { const k = -v * 0.96; a.vx -= nx * k; a.vy -= ny * k; a.vz -= nz * k; b.vx += nx * k; b.vy += ny * k; b.vz += nz * k; if (v < -0.15) this.say('clack', i, j * 100 + (v < -9 ? 90 : Math.floor(-v * 10))); }
          if (a.rest >= REST) a.own = 0; if (b.rest >= REST) b.own = 0; a.rest = b.rest = 0; } }
      }
      for (let i = 0; i < n; i++) {
        const b = B[i];
        if (b.m === 1) {
          if (!(b.x === b.x && b.z === b.z)) { this.out(b, i, 2); continue; }
          const still = b.rest >= REST && b.on < 0;
          if (b.cool) b.cool--;
          if (still) { b.t = 0; if (!this.busy && !C.pools.length) continue; }
          const c = C.cup, dx = b.x - c[0], dy = b.y - c[1];
          if (b.z < c[2] - 0.02 && b.z > c[2] - DEEP - 0.1 && dx * dx + dy * dy < CUP * CUP) { b.m = 2; b.t = 0; this.say('in', i); continue; }
          if (this.wet(b.x, b.y, b.z, this.tick)) { this.out(b, i, b.rest >= REST ? 3 : 1); continue; }
          if (b.z < C.low || b.x < C.box[0] || b.x > C.box[2] || b.y < C.box[1] || b.y > C.box[3]) { this.out(b, i, 2); continue; }
          let gone = false;
          if (!b.cool) for (let k = 0; k < C.gates.length; k++) { const q = C.gates[k], x = b.x - q.x, y = b.y - q.y, z = b.z - q.z;
            if (x * x + y * y + z * z < q.r * q.r && (q.open === undefined || val(q.open, this.tick, this.S) > 0.5)) { const v = Math.sqrt(b.vx * b.vx + b.vy * b.vy + b.vz * b.vz); b.m = 4; b.pt = k; b.t = 0; b.wx = v; gone = true; this.say('gate', i, k); break; } }
          if (gone) continue;
          if (!still) b.t++;
          if (b.g === 2) { if (b.rest < (this.held(b) ? REST - 1 : REST)) b.rest++; } else b.rest = 0; // الكرة في كفّ المنجنيق تنتظر الرمية ولا تُعد ساكنة
          if (b.t > (this.C.slow || LONG) + FORCE && b.rest < REST) { b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; if (b.g) b.rest = REST; else { this.out(b, i, 2); continue; } }
          if (b.g && b.on < 0 && this.tick % 6 === 0 && !still) this.mark(b, true);
          if (b.rest === REST && !still) { if (b.on < 0) this.mark(b); if (b.lf && (b.on >= 0 || b.lx !== b.x || b.ly !== b.y)) { b.sx = b.lx; b.sy = b.ly; b.sz = b.lz; } } // وقفت في طريق قطعة متحركة أو فوقها؟ مكان رجوعها أقرب أرض آمنة مرّت بها، لا أول الحفرة
        } else if (b.m === 3) {
          if (++b.t >= OUT) { const T = C.tee, p = b.fl < 4 ? this.free(b.sx, b.sy, b.sz, i) : this.free(T[0], T[1], T[2] + R, i); b.m = 1; b.x = p[0]; b.y = p[1]; b.z = p[2]; b.t = 0; b.rest = 0; b.on = -1; b.hot = 0; b.cool = 0; this.say('back', i); }
        } else if (b.m === 4) {
          const q = C.gates[b.pt];
          b.t++; if (q.per ? b.t > 8 && this.tick % q.per === q.ph : b.t >= q.t) { const o = q.out, v = b.wx * (q.k === undefined ? 0.8 : q.k), w = v < q.v0 ? q.v0 : v > q.v1 ? q.v1 : v; b.m = 1; b.x = o[0]; b.y = o[1]; b.z = o[2]; b.vx = q.d[0] * w; b.vy = q.d[1] * w; b.vz = q.d[2] * w; b.wx = -b.vy / R; b.wy = b.vx / R; b.wz = 0; b.t = 0; b.rest = 0; b.cool = 24; this.say('exit', i, b.pt); }
        }
      }
    }
    // آخر مكان آمن: أرض ثابتة شبه مستوية، وبعيدة عن الحواف، ولا يصلها الماء في أي حالة.
    // l: آخر أرض آمنة مرّت بها، يرجع إليها من غمره الماء وهو واقف. s: مكان الرجوع بعد السقوط: حيث وقفت قبل ضربتك، أو أقرب أرض آمنة إن دفعتك كرة غيرك
    mark(b, roll) {
      const C = this.C; cP = 0; this.near(b.x, b.y, b.z - 0.01, 1); if (!(cP > 0 && cZ > 0.985)) return; const flat = cZ > 0.9999; // المستوي تمامًا تسكن عليه الكرة
      for (let k = 0; k < C.pools.length; k++) if (b.z < C.pools[k].top + R && inside(C.pools[k], b.x, b.y)) return;
      for (let k = 0; k < 4; k++) { cP = 0; if (this.near(b.x + (k === 0 ? 0.16 : k === 1 ? -0.16 : 0), b.y + (k === 2 ? 0.16 : k === 3 ? -0.16 : 0), b.z - 0.02, 1) >= 0 || cP <= 0) return; }
      for (let k = 0; k < C.movers.length; k++) { const B = C.movers[k].reach; if (B && b.x > B[0] - 0.13 && b.x < B[2] + 0.13 && b.y > B[1] - 0.13 && b.y < B[3] + 0.13) return; } // لا نرجعه إلى طريق قطعة متحركة
      b.lx = b.x; b.ly = b.y; b.lz = b.z; b.lf = flat ? 1 : 0; if (roll && b.own && !(flat && this.stop(b))) return; b.sx = b.x; b.sy = b.y; b.sz = b.z;
    }
    // على منصة من منصات الرحلة؟ مرورك بها يجعلها مكان رجوعك إن سقطت بعدها
    stop(b) { const L = this.C.stops || []; for (let k = 0; k < L.length; k++) { const q = L[k], x = b.x - q[0], y = b.y - q[1], z = b.z - q[2]; if (x * x + y * y < q[3] * q[3] && z > -0.6 && z < 0.6) return true; } return false; }
    // قفز إلى نبضة لاحقة دون حساب ما بينها: يصح فقط حين asleep()، والنتيجة كأننا مررنا بها كلها
    asleep() { if (this.moving()) return false; for (const b of this.balls) { if (b.m === 3 || b.m === 4) return false; if (b.m !== 1) continue; if (b.rest < REST || b.on >= 0) return false; for (const w of this.C.winds) if (inside(w, b.x, b.y)) return false; for (const p of this.C.pools) if (isLive(p.z) && inside(p, b.x, b.y)) return false; for (const m of this.C.movers) if (m.live) { const B = m.reach; if (b.x > B[0] - 0.2 && b.x < B[2] + 0.2 && b.y > B[1] - 0.2 && b.y < B[3] + 0.2) return false; } } return true; }
    jump(t) { this.tick = t; this.settle(); }
    settle() { this.mv.forEach((q, i) => { pose(this.C.movers[i], this.tick - 1 / SUB, this.S, q.p); pose(this.C.movers[i], this.tick, this.S, q.m); q.go = true; q.set = -1; }); this.busy = true; }
    quiet() { // هل سكن كل شيء؟
      for (const b of this.balls) if (b.m === 3 || b.m === 4 || (b.m === 1 && b.rest < REST)) return false;
      return !this.moving();
    }

    /* ---------- حفظ واسترجاع ---------- */
    save() { return { tick: this.tick, S: { k: this.S.k, from: this.S.from, t0: this.S.t0 }, b: this.balls.map((b) => { const o = {}; for (const k of KEYS) o[k] = b[k]; return o; }) }; }
    load(s) {
      this.tick = s.tick; Object.assign(this.S, s.S); this.balls = s.b.map((b) => Object.assign(newBall(), b)); this.ev.length = 0; this.settle(); return this;
    }
    hash() { let h = 2166136261; for (const b of this.balls) for (const v of [b.m, b.x, b.y, b.z]) { const q = Math.round(v * 65536) | 0; h = Math.imul(h ^ (q & 0xffff), 16777619); h = Math.imul(h ^ (q >>> 16), 16777619); } return h >>> 0; }
  }

  // عمق اختراق الكرة لأي شيء (للفحص)
  function depth(sim, x, y, z) { cP = 0; sim.near(x, y, z, 1); return cP; }

  return { Sim, R, G, TPS, SUB, DT, CUP, DEEP, TRANS, REST, POW, TAU, MAT, MID, dsin, dcos, ease, val, pose, inside, speedOf, isLive, isState, depth };
});
