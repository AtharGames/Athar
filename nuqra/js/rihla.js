/* =========================================================
   نُقرة | الرحلة: أماكن متتابعة ومسارات طويلة تعبر العالم قبل المكان الأخير
   في كل حفرة: pre(t) تصف الرحلة بإحداثيات العالم، وbuild(b) المكان الأخير وفيه الكأس.
     t.start(س، ص، ع، زاوية)  أول منصة             t.track([[س، ص، ع، نصف قطر]، …])  مسار طويل
     t.mahwal() t.awtad() …    مكان فيه تحدٍّ         t.nafaq(س، ص، ع، زاوية)         نفق يخرج في مكان بعيد
     t.core([نقاط])            يصل إلى باب المكان الأخير
   المؤشر k: أين وصلنا وإلى أين نتجه. و u يمينًا، و v أمامًا.
   ========================================================= */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('./sim.js')); else root.Rihla = make(root.Sim); })(typeof self !== 'undefined' ? self : this, function (P) {
  'use strict';
  const { TAU, dsin, dcos } = P, HW = 0.75, T22 = 0.41421356237309503, S45 = 0.7071067811865476; // نصف عرض المسار
  const hyp = (x, y) => Math.sqrt(x * x + y * y), miss = (v) => v === null || v === undefined;

  class Trip {
    constructor(b, def) { const a = (def.rot || 0) / 360 * TAU; Object.assign(this, { b, def, c: dcos(a), s: dsin(a), o: def.at, K: def.K || 1, n: 0, u: 0, len: 0, mid: [], says: [], stops: [], tee: null, shut: true }); }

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
      this.b.doors.push([d[0] - e[1] * HW, d[1] + e[0] * HW, d[0] + e[1] * HW, d[1] - e[0] * HW]); return this.track([...L, [A[0], A[1], miss(o.z) ? null : o.z, o.r || 2.4], E], o);
    }
    finish() { this.mid.pop(); return this; }
    route(way) { const W = way && way.length ? way : [[]]; return [[...this.mid, ...W[0]], ...W.slice(1)]; }

    /* ---------- الأماكن ---------- */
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
      const L = o.len || 4.6, s = o.side || -1, B = 2.3 + L, b = this.b, key = s < 0 ? 'l' : 'r', h = 0.34, z = this.p(0, 0)[2]; this.pad(2.3, { w: 3, xw: h + 0.02, t: 0.3, [key]: [[0.7, 1.8]] });
      b.floor(this.poly([[-h, 2.32], [h, 2.32], [h, B - 0.02], [-h, B - 0.02]]), { z, wall: false, mat: 'wood', skin: 'sirat', th: 0.16, tag: 'sirat' });
      const q = [[-h - 0.02, B, 'o'], [h + 0.02, B], [1.5, B + 0.3]]; if (s > 0) q.push([1.5, B + 0.5, 'o'], [1.5, B + 1.6]); q.push([1.5, B + 1.8], [HW, B + 3.2, 'o'], [-HW, B + 3.2], [-1.5, B + 1.8]); if (s < 0) q.push([-1.5, B + 1.6, 'o'], [-1.5, B + 0.5]); q.push([-1.5, B + 0.3]); b.floor(this.poly(q), { z: this.plane(), tag: 'r' + this.n });
      b.path([[s * 1.5, 1.25], [s * 2.95, 1.25], [s * 2.95, B + 1.05], [s * 1.5, B + 1.05]].map((e) => [...this.p(...e), 0.7]), { w: 1.1, skin: 'track', th: 0.24, mat: 'slow' }); this.hawd([[-1.45, 2.36], [1.45, 2.36], [1.45, B - 0.04], [-1.45, B - 0.04]], o); return this.step(B + 3.2);
    }
    // قفزة فوق الماء إلى منصة أخفض، وبجانبها درب آمن
    qafza(o = {}) {
      const g = o.gap || 1.9, s = o.side || 1, key = s < 0 ? 'l' : 'r', A = 3.95 + g, b = this.b, dz = -0.22; this.pad(2.3, { w: 3, t: 0.4, [key]: [[0.75, 1.85]] });
      b.path([[0, 2.3, 0], [0, 3.05, 0.09], [0, 3.92, 0.42]].map((e) => this.p(...e)), { w: 1.5, soft: 0.3, mat: 'wood', skin: 'plank', h: 0.2 }); this.hawd([[-1.65, 3.96], [1.65, 3.96], [1.65, A - 0.04], [-1.65, A - 0.04]], o);
      const q = [[-1.7, A, 'o'], [1.7, A]]; if (s > 0) q.push([1.7, A + 0.8, 'o'], [1.7, A + 1.9]); q.push([1.7, A + 2.9], [HW, A + 4.6, 'o'], [-HW, A + 4.6], [-1.7, A + 2.9]); if (s < 0) q.push([-1.7, A + 1.9, 'o'], [-1.7, A + 0.8]); b.floor(this.poly(q), { z: this.plane(dz), tag: 'r' + this.n });
      b.path([[s * 1.5, 1.3, 0], [s * 3.05, 1.3, 0], [s * 3.05, A + 1.35, dz], [s * 1.7, A + 1.35, dz]].map((e) => [...this.p(...e), 0.7]), { w: 1.1, skin: 'track', th: 0.24, mat: 'slow' }); return this.step(A + 4.6, dz);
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
      this.b.prop('nafaq', { p: this.p(0, 3.4), d: f, way: 'in' }); this.mark(this.p(0, 3)); this.len += 3.4; this.start(x, y, z, dir); const e = this.d(0, 1); g.out = this.p(0, 0.55, 0.1); g.d = e; this.b.gate(g); this.b.prop('nafaq', { p: this.p(0, 0), d: e, way: 'out' }); this.n++; return this.mark();
    }
    // حوض ماء تحت الجسور والقفزات
    hawd(L, o = {}) { if (o.water === false) return; const z = this.p(0, 0, -0.5)[2], q = this.poly(L); this.b.pool(q, { z, skin: 'hawd' }); this.b.prop('hawd', { pts: q, z }); }
  }
  return { Trip, HW };
});
