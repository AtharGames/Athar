/* =========================================================
   نُقرة | الرحلة: أماكن متتابعة ومسارات طويلة تعبر العالم قبل المكان الأخير
   في كل حفرة: pre(t) تصف الرحلة بإحداثيات العالم، وbuild(b) المكان الأخير وفيه الكأس.
     t.start(س، ص، ع، زاوية)  أول منصة             t.track([[س، ص، ع، نصف قطر]، …])  مسار طويل
     t.mahwal() t.awtad() …    مكان فيه تحدٍّ         t.nafaq(س، ص، ع، زاوية)         نفق يخرج في مكان بعيد
     t.saha(عرض، طول، {…}, (a) => …)  ساحة كبيرة فيها حواجز، والكرة تقف فيها ولا تنزلق وحدها
     t.core([نقاط])            يصل إلى باب المكان الأخير
   المؤشر k: أين وصلنا وإلى أين نتجه. و u يمينًا، و v أمامًا.
   ========================================================= */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('./sim.js')); else root.Rihla = make(root.Sim); })(typeof self !== 'undefined' ? self : this, function (P) {
  'use strict';
  const { TAU, dsin, dcos } = P, HW = 0.75, T22 = 0.41421356237309503, S45 = 0.7071067811865476; // نصف عرض المسار
  const hyp = (x, y) => Math.sqrt(x * x + y * y), miss = (v) => v === null || v === undefined;

  /* عناصر الساحة. س يمينًا من وسطها، وص أمامًا من حافتها السفلى. وكل دالة ترجع a فتتسلسل */
  // إحساس كل حاجز وصوته من مادته: التبن يبتلع، والكفرات ترد، والحجر رده نظيف
  const KHAMAT = { tibn: 'bale sadu sham hedge basket plant shajar', kafar: 'tyre tyres', khashab: 'crate fence log stump', hajar: 'stone dry strata rock burj amud' }, SHAKL = {}; for (const m in KHAMAT) for (const k of KHAMAT[m].split(' ')) SHAKL[k] = m;
  const khamah = (s) => SHAKL[s] || 'wall';
  class Saha {
    constructor(t, q, W, L, lev) { Object.assign(this, { t, b: t.b, q, W, L, X: W / 2, holes: [], lev, seg: [], rp: [] }); }
    bar(L, t) { for (let i = 1; i < L.length; i++) this.seg.push([L[i - 1][0], L[i - 1][1], L[i][0], L[i][1], t / 2]); }
    d(du, dv) { return this.t.d(du, dv); }
    rc(u0, v0, u1, v1) { return [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => this.q(u, v).slice(0, 2)); }
    flat(dz = 0, v = 0) { return this.t.plane(dz + this.lev(v)); }
    // حاجز ثابت على خط متكسر. s شكله في بلندر
    wall(L, o = {}) { this.bar(L, o.t || 0.3); this.b.wall(L.map(([u, v, dz]) => this.q(u, v, dz || 0)), { h: o.h || 0.42, t: o.t || 0.3, down: 0.04, mat: o.mat || khamah(o.s), skin: 'hajiz', tag: o.s }); return this; }
    // كتلة: بالة تبن، صندوق، صخرة
    box(u, v, w, d, o = {}) { const a = (o.rot || 0) / 360 * TAU, c = dcos(a), s = dsin(a), P2 = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([x, y]) => this.q(u + x * c - y * s, v + x * s + y * c).slice(0, 2)); this.b.block(P2, o.h || 0.46, { z: this.q(u, v)[2], down: 0.04, mat: o.mat || khamah(o.s), skin: 'kutla', tag: o.s, peak: 0.05 }); return this; }
    // جزيرة مضلعة منخفضة يُقفز من فوقها
    isle(u, v, r, o = {}) { const n = o.n || 12, L = []; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; L.push(this.q(u + r * dcos(a), v + r * dsin(a)).slice(0, 2)); } this.b.block(L, o.h || 0.36, { z: this.q(u, v)[2], down: 0.04, mat: khamah(o.s), skin: 'jazira2', tag: o.s, peak: o.peak || r * 0.12 }); return this; }
    // كتلة صخر عالية بأي شكل: يصنع منها السيق والممرات الضيقة
    mass(P2, o = {}) { const L = P2.map(([u, v]) => this.q(u, v).slice(0, 2)), v = P2.reduce((a, e) => a + e[1] / P2.length, 0); this.b.block(L, o.h || 0.8, { z: this.q(0, v)[2], down: 0.04, mat: 'hajar', skin: 'sakhra', tag: o.s, peak: 0.1 }); return this; }
    peg(...L) { for (const [u, v, r] of L) { const p = this.q(u, v); this.b.post(p[0], p[1], r || 0.16, 0.46, { z: p[2], mat: 'bump', skin: 'watad' }); } return this; }
    post(u, v, r, o = {}) { const p = this.q(u, v); this.b.post(p[0], p[1], r, o.h || 0.6, { z: p[2], mat: o.mat || khamah(o.s), skin: 'amud', tag: o.s }); return this; }
    // مقفز: يبدأ عند (س، ص) ويرتفع في اتجاهه. دور: 0 أمامًا، 90 يمينًا، 180 خلفًا، 270 يسارًا
    ramp(u, v, len = 1.7, o = {}) { this.rp.push([u, v, len, o]); return this; }
    // أسهم مرسومة عند حافة: من ضرب من هنا بقوة طارت كرته فوق الماء
    dare(u, v, dir = 0) { const a = dir / 360 * TAU, p = this.q(u, v), d = this.d(dsin(a), dcos(a)); this.b.prop('jura', { p, d }); this.t.jumps.push({ p: this.q(u + dsin(a) * 0.4, v + dcos(a) * 0.4, 0.1), d, n: (this.t.saN || 0) + 1 }); return this; }
    // تُبنى المقافز بعد الحواجز: من كان خلف حافته حاجز قريب التصق به، فلا تعلق الكرة بينهما
    close() {
      for (const r of this.rp) { let [u0, v0, len, o] = r; // الجيب الضيق بين المقفز وسور الساحة يحبس الكرة: الصغير يلتصق فيه المقفز بالسور، والأوسع تملؤه صناديق
        const h = (o.w || 1.4) / 2, dr = o.dir || 0, gap = []; if (!this.poly && !o.free) { const fix = (g) => (g > 0.05 && g < 0.5 ? g - 0.06 : 0); if (dr % 180 === 0) u0 += fix(this.W / 2 - u0 - h) - fix(u0 - h + this.W / 2); else if (dr % 90 === 0) v0 += fix(this.L - v0 - h) - fix(v0 - h); const wide = (g) => g >= 0.5 && g < 1.4; if (dr % 180 === 0) { if (wide(this.W / 2 - u0 - h)) gap.push([1, this.W / 2 - u0 - h]); if (wide(u0 - h + this.W / 2)) gap.push([-1, u0 - h + this.W / 2]); } else if (dr % 90 === 0) { if (wide(this.L - v0 - h)) gap.push([2, this.L - v0 - h]); if (wide(v0 - h)) gap.push([-2, v0 - h]); } }
        const a = (o.dir || 0) / 360 * TAU, x = dsin(a), y = dcos(a), w = (o.w || 1.4) * 0.42; let d = 9; for (const e of [-w, 0, w]) { const px = u0 + x * len + y * e, py = v0 + y * len - x * e; for (const [ax, ay, bx, by, t] of this.seg) { const ex = bx - ax, ey = by - ay, D = x * ey - y * ex; if (Math.abs(D) < 1e-6) continue; const k = ((ax - px) * ey - (ay - py) * ex) / D, m = ((ax - px) * y - (ay - py) * x) / D; if (m < -0.02 || m > 1.02 || k < -0.2) continue; d = Math.min(d, k - t * hyp(ex, ey) / Math.abs(D)); } } const g = d < 0.95 && !o.free ? d - 0.07 : 0; this.jump(u0 + x * g, v0 + y * g, len, o);
        for (const [k, w] of gap) { const cu = u0 + x * (g + len / 2), cv = v0 + y * (g + len / 2), e = h + w / 2; if (Math.abs(k) === 1) this.box(cu + k * e, cv, w - 0.04, len, { s: o.s || 'crate' }); else this.box(cu, cv + k / 2 * e, len, w - 0.04, { s: o.s || 'crate' }); }
      }
    }
    jump(u, v, len, o) { const a = (o.dir || 0) / 360 * TAU, x = dsin(a), y = dcos(a), h = o.h || 0.42; this.t.jumps.push({ p: this.q(u + x * len * 0.5, v + y * len * 0.5, 0.2), d: this.d(x, y), n: (this.t.saN || 0) + 1 }); this.b.path([[0, 0], [len * 0.46, 0.09 * h / 0.42], [len, h]].map(([k, z]) => this.q(u + x * k, v + y * k, z)), { w: o.w || 1.4, soft: 0.3, mat: 'wood', skin: 'plank', h: 0.18, tag: 'ramp', wall: o.wall === undefined ? 'lr' : o.wall }); }
    // مطب عريض فوق الأرض
    hump(u0, v0, u1, v1, h = 0.16) { this.b.patch((a, c) => this.q(u0 + (u1 - u0) * c, v0 + (v1 - v0) * a, 0.002 + h * (0.5 - 0.5 * dcos(TAU * a))), 10, 1, { th: 0, skin: 'mawj' }); return this; }
    // ماء داخل الساحة: فتحة في الأرض وتحتها حوض
    pool(P2, o = {}) { const L = P2.length === 4 && typeof P2[0] === 'number' ? this.rc(...P2) : P2.map(([u, v]) => this.q(u, v).slice(0, 2)), z = this.q(0, P2.length === 4 && typeof P2[0] === 'number' ? (P2[1] + P2[3]) / 2 : P2[0][1])[2] - 0.42; if (!o.cut) this.holes.push(L); this.b.pool(L, { z: o.open || z, skin: o.open ? 'canal' : o.skin || 'hawd' }); this.b.prop('hawd', { pts: L, z: o.open || z, sunk: o.open ? 2 : 1, cloud: o.skin === 'sahab' ? 1 : 0 }); return this; }
    // جسر ثابت: ألواح على طول ص (أو س إن كان across). rail حواف جانبية
    bridge(u0, v0, u1, v1, o = {}) { const L = o.across ? [[u0, v1], [u0, v0], [u1, v0], [u1, v1]] : [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; this.b.floor(L.map(([u, v]) => this.q(u, v).slice(0, 2)), { z: this.flat(o.dz || 0, (v0 + v1) / 2), wall: false, mat: 'wood', skin: 'sirat', th: 0.16, tag: 'sirat' }); if (o.rail) for (const e of o.across ? [[[u0, v0 - 0.06], [u1, v0 - 0.06]], [[u0, v1 + 0.06], [u1, v1 + 0.06]]] : [[[u0 - 0.06, v0], [u0 - 0.06, v1]], [[u1 + 0.06, v0], [u1 + 0.06, v1]]]) this.b.wall(e.map(([u, v]) => this.q(u, v)), { h: 0.24, t: 0.12, down: 0.16, skin: 'sayaj' }); return this; }
    // باب ينزل في الأرض: open(k) مفتوح في الحالة k؟
    gate(u0, v0, u1, v1, open, o = {}) { const t = this.t; this.bar([[u0, v0], [u1, v1]], 0.14); this.b.mover(t.name('bab'), { mov: [0, 0, 1], by: { st: t.st((k) => (open(k) ? -0.52 : 0)), dur: 54 } }, (m) => m.wall([this.q(u0, v0), this.q(u1, v1)], { h: o.h || 0.4, t: 0.14, down: 0, skin: 'rbab' })); return this; }
    // جسر يطلع وينزل بعد كل ضربة
    lift(u0, v0, u1, v1, up, o = {}) { const t = this.t, L = o.across ? [[u0, v1], [u0, v0], [u1, v0], [u1, v1]] : [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; this.b.mover(t.name('jisr'), { mov: [0, 0, 1], by: { st: t.st((k) => (up(k) ? 0 : -0.95)), dur: 60 } }, (m) => m.floor(L.map(([u, v]) => this.q(u, v).slice(0, 2)), { z: this.flat(-0.004, (v0 + v1) / 2), wall: false, under: true, th: 0.2, mat: 'wood', skin: 'jisr' })); return this; }
    // جسر يمشي طول الوقت: (du, dv) اتجاهه و amp مداه
    walk(u0, v0, u1, v1, o = {}) { const f = this.d(o.du === undefined ? 1 : o.du, o.dv || 0), L = o.across ? [[u0, v1], [u0, v0], [u1, v0], [u1, v1]] : [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; this.b.mover(this.t.name('mashi'), { mov: [f[0], f[1], 0], by: { sin: o.amp || 2, off: 0, per: o.per || 420, ph: o.ph || 0 } }, (m) => m.floor(L.map(([u, v]) => this.q(u, v).slice(0, 2)), { z: this.flat(-0.004, (v0 + v1) / 2), wall: false, under: true, th: 0.2, mat: 'wood', skin: 'mashi', tag: o.s })); return this; }
    // ذراع أو أكثر تلف طول الوقت
    spin(u, v, o = {}) { const c = this.q(u, v), N = o.arms || 2, l = o.len || 2.2; this.b.mover(this.t.name('dawwar'), { axis: 'z', piv: c, rot: { spin: o.dir || 1, per: o.per || 420 } }, (m) => { for (let i = 0; i < N; i++) { const a = i / N * TAU, x = dcos(a), y = dsin(a); m.wall([[c[0] + 0.1 * x, c[1] + 0.1 * y, c[2]], [c[0] + l * x, c[1] + l * y, c[2]]], { h: 0.3, t: 0.15, down: -0.03, skin: 'rotor' }); } m.post(c[0], c[1], 0.24, 0.55, { z: c[2], skin: 'rotor' }); }); return this; }
    // حاجز يلف حول نقطة بعد كل ضربة: deg زاويته في كل حالة
    turn(u, v, L, deg, o = {}) {
      const t = this.t, c = this.q(u, v); let hint; // الطوق ينطبق على نفسه حين يلف، فلا نرسم ظله فوقه: نظلّل القطعة التي ستنفتح منه
      if (o.post === false) { const A = Array.isArray(L[0][0]) ? L : [L], n = A.length; hint = A.map((P2, i) => { const a = P2[P2.length - 1], b = A[(i + 1) % n][0], e = (p, k) => { const l = hyp(p[0], p[1]), w = this.q(u + p[0] * (l + k) / l, v + p[1] * (l + k) / l); return [w[0], w[1], c[2] + 0.54]; }; return [e(a, -0.34), e(a, 0.34), e(b, 0.34), e(b, -0.34)]; }); }
      this.b.mover(t.name('laff'), { hint, axis: 'z', piv: c, rot: { st: t.st((k) => deg[k % deg.length] / 360 * TAU), dur: 66 } }, (m) => { (Array.isArray(L[0][0]) ? L : [L]).forEach((Q) => m.wall(Q.map(([x, y]) => this.q(u + x, v + y)), { h: 0.4, t: o.t || 0.2, down: -0.02, mat: khamah(o.s), skin: 'laff', tag: o.s })); if (o.post !== false) m.post(c[0], c[1], 0.2, 0.5, { z: c[2], skin: 'laff' }); }); return this; }
    // جدران خارجة من محور واحد، تلف بعد كل ضربة وتدفع ما أمامها. deg زاويتها في كل حالة
    wheel(u, v, o = {}) { const t = this.t, c = this.q(u, v), N = o.arms || 3, l = o.len || 3, r0 = o.r0 || 0.1; this.b.mover(t.name('ajala'), { axis: 'z', piv: c, rot: { st: t.st((k) => o.deg[k % o.deg.length] / 360 * TAU), dur: o.dur || 80 } }, (m) => { for (let i = 0; i < N; i++) { const a = i / N * TAU, x = dcos(a), y = dsin(a); m.wall([[c[0] + r0 * x, c[1] + r0 * y, c[2]], [c[0] + l * x, c[1] + l * y, c[2]]], { h: 0.4, t: 0.22, down: -0.02, mat: khamah(o.s), skin: 'laff', tag: o.s }); } m.post(c[0], c[1], o.r || 0.3, 0.55, { z: c[2], skin: 'laff' }); }); return this; }
    // كتلة تروح وتجي طول الوقت: (du, dv) اتجاهها و amp مداها
    slide(u, v, w, d, o = {}) { const f = this.d(o.du === undefined ? 1 : o.du, o.dv || 0); this.b.mover(this.t.name('araba'), { mov: [f[0], f[1], 0], by: { sin: o.amp || 2, off: 0, per: o.per || 260, ph: o.ph || 0 } }, (m) => m.block([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([x, y]) => this.q(u + x, v + y).slice(0, 2)), o.h || 0.5, { z: this.q(u, v)[2] + 0.02, down: 0, mat: 'wall', skin: 'araba', tag: o.s })); return this; }
    // سيارة (أو أكثر) تدور حول نقطة: r نصف قطر دورانها، و dir: 1 عكس الساعة
    orbit(u, v, r, o = {}) { const c = this.q(u, v), N = o.n || 1, w = o.w || 1.5, d = o.d || 0.8, s = o.dir || 1; this.b.mover(this.t.name('daira'), { axis: 'z', piv: c, rot: { spin: s, per: o.per || 420 } }, (m) => { for (let i = 0; i < N; i++) { const a = i / N * TAU, x = dcos(a), y = dsin(a); m.block([[s, -s], [s, s], [-s, s], [-s, -s]].map(([p, q]) => [c[0] + (r + p * d / 2) * x - q * w / 2 * y, c[1] + (r + p * d / 2) * y + q * w / 2 * x]), o.h || 0.5, { z: c[2] + 0.02, down: 0, mat: 'wall', skin: 'daira', tag: o.s }); } }); return this; }
    // أنبوب ضيق: تدخله الكرة وهي تمشي في اتجاه d0 وتخرج من مكان آخر في الساحة باتجاه d1. الاتجاه: 0 أمامًا، 90 يمينًا
    pipe(u0, v0, d0, u1, v1, d1, o = {}) { const D = (g) => this.d(dsin(g / 360 * TAU), dcos(g / 360 * TAU)), f = D(d0), e = D(d1), A = this.q(u0, v0), B = this.q(u1, v1), at = [A[0], A[1], A[2] + 0.1]; this.b.gate({ at, r: o.r || 0.3, t: o.t || 50, v0: 2.2, v1: 5.2, k: 0.85, name: this.t.name('anbub'), birds: false, area: [f[0], f[1]], face: [-f[0], -f[1]], gr: 0.27, out: [B[0], B[1], B[2] + 0.1], d: [e[0], e[1]] }); this.b.prop('anbub', { p: [A[0] + f[0] * 0.16, A[1] + f[1] * 0.16, A[2]], d: f, way: 'in' }); this.b.prop('anbub', { p: [B[0] - e[0] * 0.3, B[1] - e[1] * 0.3, B[2]], d: e, way: 'out' }); return this; }
    // حاجز مقوّس حول نقطة: الزوايا بالدرجات من اليمين نحو الأمام
    arc(u, v, r, a0, a1, o = {}) { const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * r / 60)), L = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) / 360 * TAU; L.push([u + r * dcos(a), v + r * dsin(a)]); } return this.wall(L, o); }
    // سير يجرّ الكرة: سرعته (vu, vv)
    belt(u0, v0, u1, v1, vu, vv, o = {}) { const L = Math.abs(vv) >= Math.abs(vu) ? (vv > 0 ? [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] : [[u1, v1], [u0, v1], [u0, v0], [u1, v0]]) : vu > 0 ? [[u0, v1], [u0, v0], [u1, v0], [u1, v1]] : [[u1, v0], [u1, v1], [u0, v1], [u0, v0]], f = this.d(vu, vv), t = this.t; this.holes.push(this.rc(u0, v0, u1, v1)); this.b.floor(L.map(([u, v]) => this.q(u, v).slice(0, 2)), { z: this.flat(0, (v0 + v1) / 2), wall: false, belt: Object.assign({ v: f }, o.on ? { on: { st: t.st(o.on), dur: 40 } } : {}), mat: 'mud', skin: 'belt', tag: 'belt' }); return this; }
    // بقعة على أرض الساحة يختلف إحساسها: tibn وraml وhasa وtuhlub وbunn تبطئ الكرة، وwahl وحل يكاد يوقفها، وballur مصقول تنزلق عليه. مستوية مع الأرض فلا تتعثر الكرة بحافتها
    buqa(u, v, ru, rv, o = {}) { const L = [], n = 30, f = o.ph || (u * 7 + v * 3) % 6; for (let i = 0; i < n; i++) { const a = i / n * TAU, r = 1 + 0.09 * dsin(3 * a + f) + 0.06 * dsin(5 * a + 2 * f); L.push(this.q(u + ru * r * dcos(a), v + rv * r * dsin(a)).slice(0, 2)); } if (o.s === 'bunn') { L.length = 0; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => L.push(this.q(u + ru * a, v + rv * b).slice(0, 2))); } /* منشر البن مستطيل */ this.holes.push(L); this.b.floor(L, { z: this.flat(0, v), wall: false, mat: { ballur: 'slick', wahl: 'mud' }[o.s] || 'slow', skin: 'buqa', tag: o.s }); return this; }
    wind(u0, v0, u1, v1, au, av, on) { const f = this.d(au, av), t = this.t; this.b.wind(this.rc(u0, v0, u1, v1), { a: f, z0: this.q(0, v0)[2] - 0.2, z1: this.q(0, v0)[2] + 1.6, lz: this.q(0, v0)[2], on: on ? { st: t.st(on), dur: 40 } : undefined }); return this; }
    // ماء رقيق يجري فوق الأرض ويدفع الكرة
    flow(u0, v0, u1, v1, au, av, on) { const f = this.d(au, av), t = this.t, z = this.q(0, (v0 + v1) / 2)[2]; this.b.wind(this.rc(u0, v0, u1, v1), { a: f, z0: z - 0.1, z1: z + 0.4, lz: z, film: true, on: on ? { st: t.st(on), dur: 40 } : undefined }); return this; }
    // مصطبة مرتفعة: open أضلاع مفتوحة [أسفل، يمين، أعلى، يسار] أو فتحات فيها
    plat(u0, v0, u1, v1, h, o = {}) { const e = o.open || '', P2 = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v], i) => [...this.q(u, v).slice(0, 2), ...(e.includes('brtl'[i]) ? ['o'] : [])]); this.b.floor(P2, { z: this.flat(h, (v0 + v1) / 2), th: o.th || h + 0.1, wall: o.wall === undefined ? 0.24 : o.wall, tag: 'mastaba', skin: 'lane' }); return this; }
    // تل مدوّر أو حفرة ضحلة
    mound(u, v, r, h) { const c = this.q(u, v); this.b.hump(c[0], c[1], 2 * r, 2 * r, h, { z: c[2] + 0.002, round: true, n: 14, skin: 'tall' }); return this; }
    say(L, u, v) { this.t.says.push({ at: this.q(u === undefined ? 0 : u, v === undefined ? this.L / 2 : v), say: L }); return this; }
  }

  class Trip {
    constructor(b, def) { const a = (def.rot || 0) / 360 * TAU; Object.assign(this, { b, def, c: dcos(a), s: dsin(a), o: def.at, K: def.K || 1, n: 0, u: 0, len: 0, mid: [], says: [], stops: [], bars: [], jumps: [], mat: null, tee: null, shut: true }); }

    /* ---------- الإحداثيات ---------- */
    to(x, y, z = 0) { const dx = x - this.o[0], dy = y - this.o[1]; return [dx * this.c + dy * this.s, dy * this.c - dx * this.s, z - (this.o[2] || 0)]; } // من العالم إلى الحفرة
    from(x, y, z = 0) { return [this.o[0] + x * this.c - y * this.s, this.o[1] + x * this.s + y * this.c, z + (this.o[2] || 0)]; }
    w(u, v, dz = 0) { const k = this.k; return [k.x + k.fy * u + k.fx * v, k.y - k.fx * u + k.fy * v, k.z + dz]; }
    p(u, v, dz = 0) { return this.to(...this.w(u, v, dz)); }
    d(u, v) { const k = this.k, x = k.fy * u + k.fx * v, y = k.fy * v - k.fx * u; return [x * this.c + y * this.s, y * this.c - x * this.s]; }
    poly(L) { return L.map(([u, v, f]) => { const q = this.p(u, v); return f === undefined ? [q[0], q[1]] : [q[0], q[1], f]; }); }
    plane(dz = 0, g = 0) { const q = this.p(0, 0), f = this.d(0, 1); return { z: q[2] + dz, gx: g * f[0], gy: g * f[1], x: q[0], y: q[1] }; } // سطح، وميله g إلى الأمام
    mark(q) { this.mid.push(q || this.p(0, 0)); return this; }
    step(v, dz = 0) { const q = this.w(0, v, dz); this.k = Object.assign({}, this.k, { x: q[0], y: q[1], z: q[2] }); this.n++; this.len += v; return this.mark(); }
    name(n) { return 'r' + this.u++ + n; }
    st(f) { return Array.from({ length: this.K }, (_, k) => f(k)); }
    say(L, v = 3) { this.says.push({ at: this.p(0, v), say: L }); }
    start(x, y, z, dir) { const a = dir / 360 * TAU; this.k = { x, y, z, fx: dcos(a), fy: dsin(a) }; this.shut = true; return this; }

    /* ---------- قطع أساسية ---------- */
    // منصة: r و l فتحات جانبية [من، إلى]، و exit: false بلا مخرج
    pad(len, o = {}) {
      // الجانبان يضيقان برفق فتنساب الكرة إلى المخرج
      const w = (o.w || 3) / 2, t = o.t === undefined ? 0.3 + 1.6 * (w - HW) : o.t, te = 0.6, q = [], up = (L) => (L || []).slice().sort((a, b) => a[0] - b[0]), xw = o.xw || HW, xu = o.xu || 0;
      const v0 = this.tee ? 0 : -1.8; if (this.shut) q.push([-w, v0], [w, v0]); else q.push([-HW, 0, 'o'], [HW, 0], [w, te]); // منصة البداية تمتد خلف نقطة البدء
      if (!this.tee) { this.tee = this.p(0, -0.7); this.mark(this.tee); }
      this.stops.push([...this.p(0, len / 2), Math.max(1.8, len / 2 + 0.3)]); // من مرّ بمنصة ثم سقط بعدها يرجع إليها، لا إلى أول الرحلة
      up(o.r).forEach(([a, b]) => q.push([w, a, 'o'], [w, b]));
      if (o.mouth) q.push([w, len - 1.3], [o.mouth, len], [-o.mouth, len], [-w, len - 1.3]); else if (o.exit === false) q.push([w, len], [-w, len]); else q.push([w, len - t], [xu + xw, len, 'o'], [xu - xw, len], [-w, len - t]);
      up(o.l).reverse().forEach(([a, b]) => q.push([-w, b, 'o'], [-w, a]));
      if (!this.shut) q.push([-w, te]);
      this.b.floor(this.poly(q), Object.assign({ z: this.plane(), tag: 'r' + this.n }, o.f)); this.shut = false; return this;
    }
    rest(len = 3, o = {}) { return this.pad(len, o).step(len); }
    // مسار طويل: النقاط بإحداثيات العالم، وما نقص من ارتفاعها يُحسب
    track(L, o = {}) {
      const k = this.k, d1 = hyp(L[0][0] - k.x, L[0][1] - k.y), lead = o.lead === undefined ? Math.min(1.7, d1 * 0.5) : o.lead, q = [[k.x, k.y, k.z], [k.x + k.fx * lead, k.y + k.fy * lead, null, o.r || 2.4], ...L.map((e) => e.slice())], n = q.length, D = [0]; for (let i = 1; i < n; i++) D.push(D[i - 1] + hyp(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
      for (let i = 1; i < n; i++) if (miss(q[i][2])) { let j = i + 1; while (miss(q[j][2])) j++; q[i][2] = q[i - 1][2] + (q[j][2] - q[i - 1][2]) * (D[i] - D[i - 1]) / (D[j] - D[i - 1]); }
      for (let i = 2; i < n; i++) { const ax = q[i - 1][0] - q[i - 2][0], ay = q[i - 1][1] - q[i - 2][1], bx = q[i][0] - q[i - 1][0], by = q[i][1] - q[i - 1][1]; if (ax * bx + ay * by < -0.3 * hyp(ax, ay) * hyp(bx, by)) throw new Error(this.def.id + ': طريق يرجع على نفسه عند ' + q[i - 1].slice(0, 2)); }
      this.b.path(q.map((e) => [...this.to(e[0], e[1], e[2]), ...(miss(e[3]) ? [2.4] : [e[3]])]), Object.assign({ w: 2 * HW, soft: 1.1, step: 0.42, bank: 'auto', nv: 2, mat: 'rail', skin: 'track', th: 0.24, h: 0.3 }, o.path));
      const A = this.b.art.filter((a) => a.kind === 'path').pop().mid; let s = 0; for (let i = 1; i < A.length; i++) { s += hyp(A[i][0] - A[i - 1][0], A[i][1] - A[i - 1][1]); if (s > 2.4 && i < A.length - 2) { this.mark(A[i].slice()); s = 0; } }
      const e = q[n - 1], a = q[n - 2], l = hyp(e[0] - a[0], e[1] - a[1]); this.k = { x: e[0], y: e[1], z: e[2], fx: (e[0] - a[0]) / l, fy: (e[1] - a[1]) / l }; this.n++; this.len += D[n - 1]; this.shut = false; return this.mark();
    }
    // حلزون: لفّات حول مركز. side: 1 يسارًا و -1 يمينًا
    halazun(o = {}) {
      const r = o.r || 2.2, m = Math.round((o.turns || 1) * 8), s = o.side || 1, t = r * T22, k = this.k, L = []; let x = k.x + k.fx * t, y = k.y + k.fy * t, fx = k.fx, fy = k.fy;
      for (let i = 1; i <= m; i++) { const a = (fx - s * fy) * S45, b = (fy + s * fx) * S45; fx = a; fy = b; const e = i < m ? 2 * t : t; x += fx * e; y += fy * e; L.push([x, y, i < m ? null : k.z + (o.dz === undefined ? -1.2 : o.dz), r]); }
      return this.track(L, { lead: t, r, path: o.path });
    }
    // الوصول إلى المكان الأخير: door في الحفرة نقطة الدخول، و face اتجاهه
    core(L = [], o = {}) {
      const d = this.def.door || [0, -1], e = this.def.face || [0, 1], z = this.def.dz || 0, A = this.from(d[0] - e[0] * 2, d[1] - e[1] * 2, z), E = this.from(d[0], d[1], z);
      /* mat: بساط الباب، حيث الماء أمام الداخل مباشرة. الدرب ينزل فتصل الكرة أسرع مما ضُربت، فيمسكها البساط (لا يمسك إلا الداخل من الدرب). ومن عبر الباب ثم سقط رجع إليه لا إلى الساحة */
      if (o.mat) this.mat = [d[0], d[1], e[0], e[1], o.mat, HW, z]; this.stops.push([d[0] + e[0] * 1.1, d[1] + e[1] * 1.1, z, 1.15]);
      this.b.doors.push([d[0] - e[1] * HW, d[1] + e[0] * HW, d[0] + e[1] * HW, d[1] - e[0] * HW]); if (!L.length && hyp(E[0] - this.k.x, E[1] - this.k.y) < 4.4) return this.track([E], Object.assign({ lead: 0.5 }, o)); return this.track([...L, [A[0], A[1], miss(o.z) ? null : o.z, o.r || 2.4], E], o);
    }
    finish() { this.mid.pop(); return this; }
    route(way) { const W = way && way.length ? way : [[]]; return [[...this.mid, ...W[0]], ...W.slice(1)]; }

    /* ---------- الأماكن ---------- */
    /* ساحة كبيرة: tee [س، ص] إن كانت أول الحفرة، وإلا in موضع الباب السفلي (وبعد النفق لا باب لها). out [جهة t/l/r/b، موضع]، أو ['h'، س، ص، نصف قطر] بئر في الوسط تخرج منها الكرة عند to [س، ص، ع، زاوية]، ومع into تخرج من سور الساحة التالية
       way الطريق الآمن، rim ارتفاع سورها، cut [[ص0، ص1، {open}] …] قنوات ماء تقطعها كلها
       part [[س0، ص0، س1، ص1، 'أضلاع مفتوحة'] …] أرضيات مرسومة باليد (أو مضلع [[س، ص، 'o'?] …]) بدل القنوات، والماء بينها wet [[س0، ص0، س1، ص1، {open}] …]
       lev [[ص، ارتفاع] …] مدرجات: كل واحدة من ص وما بعدها، والحافة بينها مفتوحة فتنزل منها الكرة. poly أرض بشكل آخر (كدائرة) */
    saha(W, L, o, fn) {
      const b = this.b, X = W / 2, ui = o.in || 0, k = this.k, LV = o.lev || [[0, 0]], lev = (v) => { let h = LV[0][1]; for (const e of LV) if (v >= e[0]) h = e[1]; return h; }, q = (u, v, dz) => this.p(u - ui, v, (dz || 0) + lev(v)), z = q(0, 0)[2], a = new Saha(this, q, W, L, lev), rim = o.rim || 0.42, [sd, at] = o.out, pit = sd === 'h', E = pit ? [at, o.out[2], 0, 1] : { t: [at, L, 0, 1], b: [at, 0, 0, -1], l: [-X, at, -1, 0], r: [X, at, 1, 0] }[sd], n0 = b.art.length, first = this.shut && !!o.tee, piped = this.shut && !o.tee;
      const door = (u, v, du, dv) => b.doors.push([...q(u - dv * HW, v + du * HW).slice(0, 2), ...q(u + dv * HW, v - du * HW).slice(0, 2)]); if (!pit) door(...E);
      if (first) { this.tee = q(o.tee[0], o.tee[1]); this.mark(this.tee); } else { if (!piped) door(ui, 0, 0, 1); this.stops.push([...q(ui, piped ? 0.9 : 1), 2.2]); if (o.mat) { const m = q(ui, 0), f = this.d(0, 1); this.mat = [m[0], m[1], f[0], f[1], o.mat, HW, m[2]]; } /* بساط عند باب الساحة، كبساط المكان الأخير */ }
      const wet = [...(o.cut || []).map(([v0, v1, e]) => [-X, v0, X, v1, e]), ...(o.wet || [])], on = (x, y) => Math.abs(x - y) < 1e-6;
      wet.forEach(([u0, v0, u1, v1, e]) => { a.pool([u0, v0, u1, v1], Object.assign({ cut: 1 }, e)); const w = (P2) => b.wall(P2.map(([u, v]) => q(u, v)), { h: rim, down: 0.7, skin: 'wall' }), g = 0.08; if (on(u0, -X)) w([[-X - g, v0], [-X - g, v1]]); if (on(u1, X)) w([[X + g, v0], [X + g, v1]]); if (on(v0, 0)) w([[u0, -g], [u1, -g]]); if (on(v1, L)) w([[u0, L + g], [u1, L + g]]); });
      if (!o.lev && wet.some((c) => c[4] && c[4].open !== undefined)) { const zz = q(0, 0)[2]; b.pool([[-X, 0], [X, 0], [X, L], [-X, L]].map(([u, v]) => q(u, v).slice(0, 2)), { z: zz - 0.62, lo: zz - 1.9, skin: 'none' }); } // من سقطت في ساقية عميقة فهي في الماء، ولو انزلقت تحت حافتها
      a.poly = !!o.poly; fn(a); a.close(); const V = [0, ...(o.cut || []).slice().sort((x, y) => x[0] - y[0]).flatMap((c) => c.slice(0, 2)), L], part = o.part || (o.lev ? LV.map(([v0], i) => [-X, v0, X, i < LV.length - 1 ? LV[i + 1][0] : L, (i ? 'b' : '') + (i < LV.length - 1 ? 't' : '')]) : V.filter((_, i) => i % 2 === 0).map((v0, i, A) => [-X, v0, X, V[i * 2 + 1], (i ? 'b' : '') + (i < A.length - 1 ? 't' : '')]));
      const inside = (P2, c) => { let u = 0, v = 0; P2.forEach((p) => { const e = this.back(p); u += (e[0] + ui) / P2.length; v += e[1] / P2.length; }); return u > c[0] && u < c[2] && v > c[1] && v < c[3]; }; this.saN = (this.saN || 0) + 1;
      const near = (c) => { const m = lev((c[1] + c[3]) / 2); return Math.max(0, lev(Math.max(0, c[1] - 0.3)) - m, lev(Math.min(L, c[3] + 0.3)) - m); }; // فرق الدرجة المجاورة إن كانت أعلى
      if (o.poly) b.floor(o.poly.map(([u, v]) => q(u, v).slice(0, 2)), { z: this.plane(), holes: a.holes, wall: rim, tag: 'saha' + this.saN });
      else for (const c of part) { const free = Array.isArray(c[0]), U = free ? c.map((e) => e[0]) : 0, Y = free ? c.map((e) => e[1]) : 0, box = free ? [Math.min(...U), Math.min(...Y), Math.max(...U), Math.max(...Y)] : c, P2 = free ? c : [[c[0], c[1]], [c[2], c[1]], [c[2], c[3]], [c[0], c[3]]].map((e, i) => ((c[4] || '').includes('brtl'[i]) ? [...e, 'o'] : e)); b.floor(P2.map((e) => [...q(e[0], e[1]).slice(0, 2), ...e.slice(2)]), Object.assign({ z: this.plane(lev((box[1] + box[3]) / 2)), holes: a.holes.filter((h) => inside(h, box)), wall: o.lev ? rim + near(box) : rim, tag: 'saha' + this.saN }, o.lev ? { th: 0.95 } : {})); }
      b.prop('saha', { o: q(0, 0), x: this.d(1, 0), y: this.d(0, 1), W, L, n: this.saN, piped: piped ? 1 : 0, round: o.poly ? 1 : 0, poly: o.poly ? o.poly.map((e) => e.slice(0, 2)) : null, lev: o.lev, e: [...q(E[0], E[1]), ...(pit ? [0, 0] : this.d(E[2], E[3]))] }); let l = 0, e = first ? o.tee : [ui, piped ? 0.6 : 0]; if (piped) this.mark(q(ui, 0.6)); for (const p of o.way || []) { l += hyp(p[0] - e[0], p[1] - e[1]); e = p; this.mark(q(p[0], p[1], p[2] || 0)); } l += hyp(E[0] - e[0], E[1] - e[1]);
      for (const g of b.art.slice(n0)) if (g.g === -1) { if (g.t === 'wall') { const P2 = g.closed ? [...g.pts, g.pts[0]] : g.pts; for (let i = 1; i < P2.length; i++) this.bars.push([P2[i - 1][0], P2[i - 1][1], P2[i][0], P2[i][1], z]); } else if (g.t === 'block') g.pts.forEach((p, i) => { const e2 = g.pts[(i + 1) % g.pts.length]; this.bars.push([p[0], p[1], e2[0], e2[1], z]); }); }
      if (pit) { const c = q(E[0], E[1]), rr = o.out[3] || 0.44, g = { at: [c[0], c[1], c[2] + 0.1], r: rr, t: 84, v0: 2.6, v1: 4.2, k: 0.8, name: this.name('biir'), birds: false, gr: 0.01, far: true }; b.prop('biir', { p: c, r: rr }); this.mark(c); this.len += l; const tee = this.tee; this.start(...o.to); this.tee = tee; const e = this.d(0, 1); g.d = e; g.area = e; g.out = this.p(0, 0.55, 0.1); b.gate(g); b.prop('nafaq', { p: this.p(0, 0), d: e, way: 'out', into: 1 }); this.n++; if (o.into) return this; this.shut = false; return this.mark(this.p(0, 0.55)); }
      const w = this.w(E[0] - ui, E[1], lev(E[1] - 0.01)), f = [k.fy * E[2] + k.fx * E[3], k.fy * E[3] - k.fx * E[2]]; this.k = { x: w[0], y: w[1], z: w[2], fx: f[0], fy: f[1] }; this.shut = false; this.n++; this.len += l; return this.mark();
    }
    back(p) { const x = this.from(p[0], p[1]), k = this.k, dx = x[0] - k.x, dy = x[1] - k.y; return [dx * k.fy - dy * k.fx, dx * k.fx + dy * k.fy]; } // من الحفرة إلى [س، ص] أمام المؤشر

    // محوّل: جزيرة تقسم الدرب قسمين، وباباهما يتبادلان بعد كل ضربة
    mahwal() {
      const b = this.b, z = this.p(0, 0)[2], odd = this.K % 2, open = { [-1]: (k) => (odd ? k !== 1 : k % 2 === 0), 1: (k) => (odd ? k !== 0 : k % 2 === 1) }; this.pad(6.9, { w: 3.4 });
      b.block(this.poly([[0, 1.9], [0.24, 2.4], [0.24, 4.2], [0, 4.6], [-0.24, 4.2], [-0.24, 2.4]]), 0.3, { z, skin: 'jazira' });
      for (const s of [-1, 1]) b.mover(this.name('bab'), { mov: [0, 0, 1], by: { st: this.st((k) => (open[s](k) ? -0.48 : 0)), dur: 54 } }, (m) => m.wall([this.p(s * 0.22, 3.3), this.p(s * 1.74, 3.3)], { h: 0.36, t: 0.12, down: 0, skin: 'rbab' }));
      this.say(this.st((k) => (open[-1](k) && open[1](k) ? 'ينفتح البابان معًا' : open[1](k) ? 'ينفتح الباب الأيمن وحده' : 'ينفتح الباب الأيسر وحده'))); return this.step(6.9);
    }
    // أوتاد: مطاط يقذف الكرة
    awtad(o = {}) { this.pad(6.2, { w: 3.2 }); for (const [u, v] of o.at || [[-0.95, 2.2], [0, 2.8], [0.95, 2.2], [-0.62, 3.9], [0.62, 3.9]]) { const q = this.p(u, v); this.b.post(q[0], q[1], 0.16, 0.46, { z: q[2], mat: 'bump', skin: 'watad' }); } return this.step(6.2); }
    // دوّار: أذرع تلف طول الوقت، فاعبر بينها
    dawwar(o = {}) {
      const c = this.p(0, 3.2), N = o.arms || 3, l = o.len || (N > 3 ? 0.98 : N > 2 ? 1.16 : 1.58); /* ذراعان طويلان ولهما لحظة مرور، أو أذرع أكثر وأقصر وبجانبها ممر ضيق لمن يصيب */ this.pad(7, { w: 3.5 }); this.b.mover(this.name('dawwar'), { axis: 'z', piv: c, rot: { spin: o.dir || 1, per: o.per || 380 } }, (m) => { for (let i = 0; i < N; i++) { const a = i / N * TAU, x = dcos(a), y = dsin(a); m.wall([[c[0] + 0.1 * x, c[1] + 0.1 * y, c[2]], [c[0] + l * x, c[1] + l * y, c[2]]], { h: 0.26, t: 0.13, down: -0.03, skin: 'rotor' }); } m.post(c[0], c[1], 0.2, 0.5, { z: c[2], skin: 'rotor' }); });
      return this.step(7);
    }
    // بندولان يتأرجحان عكس بعضهما
    bandul(o = {}) { this.pad(6, { w: 2.5 }); const f = this.d(1, 0); [[2.3, 0], [4.1, 0.5]].forEach(([v, ph], i) => { const q = this.p(0, v); this.b.mover(this.name('bandul'), { mov: [f[0], f[1], 0], by: { sin: 0.92, off: 0, per: (o.per || 210) - i * 26, ph } }, (m) => m.post(q[0], q[1], 0.26, 0.6, { r1: 0.22, z: q[2] + 0.04, skin: 'bandul' })); }); return this.step(6); }
    // قمع: تدور فيه الكرة ثم تسقط من فمه إلى مجرى تحته
    qim(o = {}) {
      const b = this.b, c = [0, 2.3], R = 2.1, r1 = 1.66, C = this.p(...c), arc = [], hole = []; for (let i = 0; i <= 20; i++) { const a = (-69 + 318 * i / 20) / 360 * TAU; arc.push([R * dcos(a), c[1] + R * dsin(a)]); } for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; hole.push([C[0] + r1 * dcos(a), C[1] + r1 * dsin(a)]); }
      b.floor(this.poly([this.shut ? [-HW, 0] : [-HW, 0, 'o'], [HW, 0], ...arc]), { z: this.plane(), holes: [hole], tag: 'r' + this.n, skin: 'qimrim', th: 0.3 }); b.bowl(C[0], C[1], 0.34, r1, 0.62, { z: C[2], n: 36, nv: 6, bottom: false, mat: 'rail', skin: 'qim', f: (v) => 0.55 * v + 0.45 * v * v });
      const g = -0.11, at = -1.3; b.floor(this.poly([[-0.8, 1.35], [0.8, 1.35], [0.8, 5.2], [HW, 5.9, 'o'], [-HW, 5.9], [-0.8, 5.2]]), { z: this.plane(at, g), tag: 'qimout', skin: 'lane', mat: 'rail', wall: 0.32 }); if (!this.tee) this.tee = this.p(0, 0.6);
      this.mark(this.p(0, 2.3)); this.shut = false; return this.step(5.9, at + g * 5.9);
    }
    // جسر ضيّق بلا حواف فوق الماء، وبجانبه درب آمن أطول
    sirat(o = {}) {
      const L = o.len || 4.6, s = o.side || -1, B = 2.3 + L, b = this.b, key = s < 0 ? 'l' : 'r', h = 0.42, z = this.p(0, 0)[2]; this.pad(2.3, { w: 3, xw: h + 0.02, t: 0.3, [key]: [[0.7, 1.8]] });
      b.floor(this.poly([[-h, 2.32], [h, 2.32], [h, B - 0.02], [-h, B - 0.02]]), { z, wall: false, mat: 'wood', skin: 'sirat', th: 0.16, tag: 'sirat' });
      const q = [[-h - 0.02, B, 'o'], [h + 0.02, B], [1.5, B + 0.3]]; if (s > 0) q.push([1.5, B + 0.5, 'o'], [1.5, B + 1.6]); q.push([1.5, B + 1.8], [HW, B + 3.2, 'o'], [-HW, B + 3.2], [-1.5, B + 1.8]); if (s < 0) q.push([-1.5, B + 1.6, 'o'], [-1.5, B + 0.5]); q.push([-1.5, B + 0.3]); b.floor(this.poly(q), { z: this.plane(), tag: 'r' + this.n });
      b.path([[s * 1.5, 1.25], [s * 2.95, 1.25], [s * 2.95, B + 1.05], [s * 1.5, B + 1.05]].map((e) => [...this.p(...e), 0.7]), { w: 1.1, skin: 'track', th: 0.24 }); this.hawd([[-1.45, 2.36], [1.45, 2.36], [1.45, B - 0.04], [-1.45, B - 0.04]], o); return this.step(B + 3.2);
    }
    // قفزة فوق الماء إلى منصة أخفض، وبجانبها درب آمن
    qafza(o = {}) {
      const g = o.gap || 1.9, s = o.side || 1, key = s < 0 ? 'l' : 'r', A = 3.95 + g, b = this.b, dz = -0.22; this.pad(2.3, { w: 3, t: 0.4, [key]: [[0.75, 1.85]] });
      b.path([[0, 2.3, 0], [0, 3.05, 0.09], [0, 3.92, 0.42]].map((e) => this.p(...e)), { w: 1.5, soft: 0.3, mat: 'wood', skin: 'plank', h: 0.2 }); this.hawd([[-1.65, 3.96], [1.65, 3.96], [1.65, A - 0.04], [-1.65, A - 0.04]], o);
      const q = [[-1.7, A, 'o'], [1.7, A]]; if (s > 0) q.push([1.7, A + 0.8, 'o'], [1.7, A + 1.9]); q.push([1.7, A + 2.9], [HW, A + 4.6, 'o'], [-HW, A + 4.6], [-1.7, A + 2.9]); if (s < 0) q.push([-1.7, A + 1.9, 'o'], [-1.7, A + 0.8]); b.floor(this.poly(q), { z: this.plane(dz), tag: 'r' + this.n });
      b.path([[s * 1.5, 1.3, 0], [s * 3.05, 1.3, 0], [s * 3.05, A + 1.35, dz], [s * 1.7, A + 1.35, dz]].map((e) => [...this.p(...e), 0.7]), { w: 1.1, skin: 'track', th: 0.24 }); return this.step(A + 4.6, dz);
    }
    // مهبّ: جانب مفتوح على الماء، والهواء ينقلب بعد كل ضربة
    mahabb(o = {}) {
      const L = o.len || 7, s = o.side || 1, w = 1.35, b = this.b, z = this.p(0, 0)[2], f = this.d(s, 0), on = this.st((k) => (this.K % 2 ? [1, -1, 0][k % 3] : k % 2 ? -1 : 1)); this.pad(L, { w: 2 * w, [s > 0 ? 'r' : 'l']: [[1.3, L - 1.2]] });
      b.wind(this.poly([[-w, 1], [w, 1], [w, L - 0.9], [-w, L - 0.9]]), { a: [f[0] * 2.6, f[1] * 2.6], z0: z - 0.2, z1: z + 1.4, lz: z, on: { st: on, dur: 40 } }); this.hawd([[s * (w + 0.1), 1.25], [s * (w + 1.5), 1.25], [s * (w + 1.5), L - 1.15], [s * (w + 0.1), L - 1.15]], o);
      this.say(on.map((v) => (v > 0 ? 'يدفعك الهواء نحو الماء' : v < 0 ? 'يدفعك الهواء نحو الجدار' : 'يسكن الهواء'))); return this.step(L);
    }
    // سير يرفع الكرة إلى مكان عالٍ
    rafi(o = {}) { const L = o.len || 6, h = o.up || 1.8, f = this.d(0, 1), v = o.v || 2.8; this.b.floor(this.poly([[-HW, 0, 'o'], [HW, 0], [HW, L, 'o'], [-HW, L]]), { z: this.plane(0, h / L), belt: { v: [f[0] * v, f[1] * v] }, mat: 'mud', skin: 'belt', tag: 'belt' }); this.shut = false; return this.step(L, h); }
    // أمواج: مطبات متتابعة
    mawj(o = {}) { const n = o.n || 3, L = 1.6 + n * 1.35 + 0.8, w = 1.1; this.pad(L, { w: 2 * w, t: 0.5 }); for (let i = 0; i < n; i++) { const v0 = 1.6 + i * 1.35; this.b.patch((a, c) => this.p((c - 0.5) * 2 * w, v0 + a * 1.2, 0.002 + (o.h || 0.17) * (0.5 - 0.5 * dcos(TAU * a))), 10, 1, { th: 0, skin: 'mawj' }); } return this.step(L); }
    // نفق: تدخل هنا وتخرج في مكان آخر من العالم
    nafaq(x, y, z, dir, o = {}) {
      this.pad(3.4, { w: 2.6, mouth: 0.66 }); const f = this.d(0, 1), g = Object.assign({ at: this.p(0, 3.12, 0.1), r: 0.56, t: 78, v0: 2.6, v1: 4.4, k: 0.8, name: this.name('nafaq'), birds: false, area: [f[0], f[1]], face: [-f[0], -f[1]], gr: 0.44, far: true }, o.gate);
      this.b.prop('nafaq', { p: this.p(0, 3.4), d: f, way: 'in' }); this.mark(this.p(0, 3)); this.len += 3.4; const tee = this.tee; this.start(x, y, z, dir); this.tee = tee; const e = this.d(0, 1); g.out = this.p(0, 0.55, 0.1); g.d = e; this.b.gate(g); this.b.prop('nafaq', { p: this.p(0, 0), d: e, way: 'out', into: o.into ? 1 : 0 }); this.n++; return o.into ? this : this.mark(); // into: يخرج من سور الساحة التالية
    }
    // حوض ماء تحت الجسور والقفزات
    hawd(L, o = {}) { if (o.water === false) return; const z = this.p(0, 0, -0.5)[2], q = this.poly(L); this.b.pool(q, { z, skin: 'hawd' }); this.b.prop('hawd', { pts: q, z }); }
  }
  return { Trip, HW };
});
