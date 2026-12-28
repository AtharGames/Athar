/* =========================================================
   نُقرة | بناء الحفر: من وصف قصير إلى أشكال تصادم بسيطة
   كل حفرة تُكتب في holes/<العالم>.js بهذه الكلمات، ومنها:
   1) مثلثات وأعمدة للفيزياء (sim.js)          2) وصف art يقرؤه بلندر ليبني الشكل المفصّل فوقها (studio/)
   الإحداثيات محلية لكل حفرة، ومكانها في العالم في at و rot.
   ========================================================= */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('./sim.js')); else root.Course = make(root.Sim); })(typeof self !== 'undefined' ? self : this, function (P) {
  'use strict';
  const { R, CUP, TAU, TRANS, MID, dsin, dcos, pose, isLive, isState } = P, Rihla = () => (typeof module === 'object' && module.exports ? require('./rihla.js') : self.Rihla);
  const Q = (v) => Math.round(v * 4096) / 4096;
  const H = 0.24, TH = 0.16, SLAB = 0.42; // ارتفاع الحافة، وسمكها، وسمك الأرضية

  /* ---------- هندسة مساعدة ---------- */
  const area = (p) => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] - p[i][0]) * (p[j][1] + p[i][1]); return a / 2; }; // موجب: عكس عقارب الساعة
  const ccw = (p) => (area(p) < 0 ? p.slice().reverse() : p);
  // قوس نقاط من زاوية a0 إلى a1 بالدرجات
  function arc(x, y, r, a0, a1, step = 9) { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / step)), o = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) / 360 * TAU; o.push([x + r * dcos(a), y + r * dsin(a)]); } return o; }
  const circle = (x, y, r, n = 40) => arc(x, y, r, 0, 360, 360 / n).slice(0, -1);
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const turn = (p, x, y, deg) => { const a = deg / 360 * TAU, c = dcos(a), s = dsin(a); return p.map((q) => [x + (q[0] - x) * c - (q[1] - y) * s, y + (q[0] - x) * s + (q[1] - y) * c, ...q.slice(2)]); };

  // تقطيع مضلع (بفتحات) إلى مثلثات: قصّ الآذان
  function triangulate(outer, holes) {
    let P2 = ccw(outer.map((p) => [p[0], p[1]]));
    const hs = (holes || []).map((h) => ccw(h.map((p) => [p[0], p[1]])).reverse()).sort((a, b) => Math.max(...b.map((p) => p[0])) - Math.max(...a.map((p) => p[0])));
    for (const h of hs) { // جسر من أقصى يمين الفتحة إلى أقرب رأس مرئي
      let k = 0; h.forEach((p, i) => { if (p[0] > h[k][0]) k = i; }); const m = h[k]; let best = -1, bd = 1e9;
      const cross = (a, b, c, d) => { const f = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return f(a, b, c) * f(a, b, d) < -1e-12 && f(c, d, a) * f(c, d, b) < -1e-12; };
      const L3 = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      P2.forEach((q, i) => { const d = (q[0] - m[0]) ** 2 + (q[1] - m[1]) ** 2; if (d >= bd) return; const e = P2[(i + P2.length - 1) % P2.length], n = P2[(i + 1) % P2.length], s1 = L3(e, q, m) > 0, s2 = L3(q, n, m) > 0; if (L3(e, q, n) > 0 ? !(s1 && s2) : !(s1 || s2)) return; /* الرأس المكرر: خذ الوجه الذي يرى الفتحة */ for (let j = 0; j < P2.length; j++) if (cross(m, q, P2[j], P2[(j + 1) % P2.length])) return; for (const g of hs) for (let j = 0; j < g.length; j++) if (cross(m, q, g[j], g[(j + 1) % g.length])) return; best = i; bd = d; });
      if (best < 0) throw new Error('فتحة بلا جسر');
      P2 = [...P2.slice(0, best + 1), ...h.slice(k), ...h.slice(0, k + 1), P2[best], ...P2.slice(best + 1)];
    }
    const idx = P2.map((_, i) => i), out = [], c3 = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let guard = 0;
    while (idx.length > 3 && guard++ < 9999) {
      let cut = -1, score = -1;
      for (let i = 0; i < idx.length; i++) {
        const a = P2[idx[(i + idx.length - 1) % idx.length]], b = P2[idx[i]], c = P2[idx[(i + 1) % idx.length]], A = c3(a, b, c); if (A <= 1e-10) continue;
        let ok = true; for (const j of idx) { const p = P2[j]; if (p === a || p === b || p === c || (p[0] === a[0] && p[1] === a[1]) || (p[0] === b[0] && p[1] === b[1]) || (p[0] === c[0] && p[1] === c[1])) continue; if (c3(a, b, p) >= -1e-12 && c3(b, c, p) >= -1e-12 && c3(c, a, p) >= -1e-12) { ok = false; break; } }
        if (!ok) continue; const l = Math.max((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2, (c[0] - b[0]) ** 2 + (c[1] - b[1]) ** 2, (a[0] - c[0]) ** 2 + (a[1] - c[1]) ** 2), q = A / l; if (q > score) { score = q; cut = i; }
      }
      if (cut < 0) { // نقطة على خط مستقيم
        let i = idx.findIndex((_, k) => Math.abs(c3(P2[idx[(k + idx.length - 1) % idx.length]], P2[idx[k]], P2[idx[(k + 1) % idx.length]])) <= 1e-10); if (i < 0) throw new Error('مضلع لا يُقطّع'); idx.splice(i, 1); continue;
      }
      out.push([P2[idx[(cut + idx.length - 1) % idx.length]], P2[idx[cut]], P2[idx[(cut + 1) % idx.length]]]); idx.splice(cut, 1);
    }
    out.push(idx.map((i) => P2[i])); return out;
  }
  // إزاحة خط متكسر إلى يساره (d موجب) بوصلات حادة
  function shiftLine(p, d, closed) {
    const n = p.length, o = [];
    for (let i = 0; i < n; i++) {
      const a = p[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = p[i], c = p[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      let ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - b[0], vy = c[1] - b[1]; let ul = Math.sqrt(ux * ux + uy * uy), vl = Math.sqrt(vx * vx + vy * vy);
      if (ul < 1e-9) { ux = vx; uy = vy; ul = vl; } if (vl < 1e-9) { vx = ux; vy = uy; vl = ul; }
      ux /= ul; uy /= ul; vx /= vl; vy /= vl; let mx = -(uy + vy), my = ux + vx; const ml = Math.sqrt(mx * mx + my * my); if (ml < 1e-6) { mx = -uy; my = ux; } else { mx /= ml; my /= ml; }
      const k = Math.max(0.35, mx * -uy + my * ux); o.push([b[0] + mx * d / k, b[1] + my * d / k, b[2]]);
    }
    return o;
  }
  // خط ناعم من نقاط تحكم [x, y, z, نصف قطر الزاوية]
  function smooth(c, soft = 0.7, step = 0.28) {
    const seg = []; // نقاط كثيفة مع z الخطي
    const L = []; let s = 0; for (let i = 0; i < c.length; i++) { if (i) s += Math.sqrt((c[i][0] - c[i - 1][0]) ** 2 + (c[i][1] - c[i - 1][1]) ** 2); L.push(s); }
    for (let i = 0; i < c.length; i++) {
      const p = c[i]; if (!i || i === c.length - 1) { seg.push([p[0], p[1]]); continue; }
      const a = c[i - 1], b = c[i + 1]; let ux = a[0] - p[0], uy = a[1] - p[1], vx = b[0] - p[0], vy = b[1] - p[1]; const ul = Math.sqrt(ux * ux + uy * uy), vl = Math.sqrt(vx * vx + vy * vy); ux /= ul; uy /= ul; vx /= vl; vy /= vl;
      const cs = ux * vx + uy * vy; if (cs < -0.9999) { seg.push([p[0], p[1]]); continue; }
      const tn = Math.sqrt((1 + cs) / (1 - cs)), rr = p[3] === undefined ? 1.2 : p[3], t = Math.min(rr * tn, ul * 0.49, vl * 0.49), r = t / tn; if (r < 0.05) { seg.push([p[0], p[1]]); continue; }
      const p0 = [p[0] + ux * t, p[1] + uy * t], p1 = [p[0] + vx * t, p[1] + vy * t]; let bx = ux + vx, by = uy + vy; const bl = Math.sqrt(bx * bx + by * by), cd = r * Math.sqrt(1 + tn * tn); bx /= bl; by /= bl; const q = [p[0] + bx * cd, p[1] + by * cd];
      // القوس بتنصيف متكرر، فلا نحتاج زوايا
      const mid = (a2, b2, n) => { if (!n) return []; let mx = a2[0] + b2[0] - 2 * q[0], my = a2[1] + b2[1] - 2 * q[1]; const ml = Math.sqrt(mx * mx + my * my); const m = [q[0] + mx / ml * r, q[1] + my / ml * r]; return [...mid(a2, m, n - 1), m, ...mid(m, b2, n - 1)]; };
      const ang = 1 - Math.max(0, cs), n = r * (2 - ang) > 0 ? (cs > 0.3 ? 4 : 3) : 3; seg.push(p0, ...mid(p0, p1, n), p1);
    }
    // إعادة توزيع بخطوة ثابتة تقريبًا على المستقيم
    const o = []; for (let i = 0; i < seg.length; i++) { if (i) { const a = seg[i - 1], b = seg[i], d = Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2); if (d < 1e-6) continue; const n = Math.ceil(d / (step * 1.6)); for (let k = 1; k < n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } o.push(seg[i].slice()); }
    let t = 0; const S = o.map((p, i) => (i ? (t += Math.sqrt((p[0] - o[i - 1][0]) ** 2 + (p[1] - o[i - 1][1]) ** 2)) : 0)), tot = t;
    // الارتفاع: خطي بين نقاط التحكم (بنسبة الطول)، ثم تنعيم بنافذة soft
    const zAt = (u) => { const w = u / tot * s; for (let i = 1; i < c.length; i++) if (w <= L[i] + 1e-9) { const k = (w - L[i - 1]) / (L[i] - L[i - 1] || 1); return (c[i - 1][2] || 0) + ((c[i][2] || 0) - (c[i - 1][2] || 0)) * Math.max(0, k); } return c[c.length - 1][2] || 0; };
    o.forEach((p, i) => { let z = 0; const f = Math.min(soft, S[i], tot - S[i]); if (f < 1e-6) z = zAt(S[i]); else { for (let k = -4; k <= 4; k++) z += zAt(S[i] + f * k / 4.5); z /= 9; } p[2] = z; });
    return { p: o, s: S, len: tot };
  }

  /* ---------- كاتب الحفرة ---------- */
  class Build {
    constructor(def) { this.def = def; this.groups = [this.fresh()]; this.g = this.groups[0]; this.movers = []; this.pools = []; this.winds = []; this.belts = []; this.gates = []; this.art = []; this.doors = []; this.teeAt = [0, 0, 0]; this.cupAt = [0, 0, 0]; this.gi = -1; }
    fresh() { return { t: [], posts: [] }; }
    tri(a, b, c, mat, belt = 0) { const q = [a, b, c].map((p) => [Q(p[0]), Q(p[1]), Q(p[2])]), u = [q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]], v = [q[2][0] - q[0][0], q[2][1] - q[0][1], q[2][2] - q[0][2]]; const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]); if (l < 1e-8) return; this.g.t.push([q[0], q[1], q[2], [n[0] / l, n[1] / l, n[2] / l], MID[mat], belt]); }
    quad(a, b, c, d, mat, belt) { this.tri(a, b, c, mat, belt); this.tri(a, c, d, mat, belt); }
    note(o) { o.g = this.gi; if (this.trip) o.trip = 1; this.art.push(o); return o; } // trip: القطعة من الرحلة لا من المكان الأخير

    /* أرضية مضلعة. النقطة [x, y, حافة]: 'o' بلا حافة، أو رقم لارتفاعها. z رقم أو { z, gx, gy, x, y } لسطح مائل */
    floor(pts, o = {}) {
      const rev = area(pts) < 0; let p = pts.map((q) => q.slice()); if (rev) { const f = p.map((q) => q[2]); p.reverse(); const n = p.length; p.forEach((q, i) => { q[2] = f[(2 * n - 2 - i) % n]; }); }
      for (const d of this.doors) for (let i = 0; i < p.length; i++) { // باب الرحلة: فتحة في الضلع الذي يقع عليه
        const a = p[i], q = p[(i + 1) % p.length], ux = q[0] - a[0], uy = q[1] - a[1], l2 = ux * ux + uy * uy, T = [[d[0], d[1]], [d[2], d[3]]].map((e) => [((e[0] - a[0]) * ux + (e[1] - a[1]) * uy) / l2, Math.abs((e[0] - a[0]) * uy - (e[1] - a[1]) * ux) / Math.sqrt(l2), e]);
        if (T.some((t) => t[1] > 0.02 || t[0] < 0.001 || t[0] > 0.999)) continue; T.sort((m, n) => m[0] - n[0]); p.splice(i + 1, 0, [...T[0][2], 'o'], [...T[1][2], ...(a[2] === undefined ? [] : [a[2]])]); d.done = true; break; }
      const zp = typeof o.z === 'object' ? o.z : { z: o.z || 0, gx: 0, gy: 0, x: 0, y: 0 }, zf = (x, y) => zp.z + (zp.gx || 0) * (x - (zp.x || 0)) + (zp.gy || 0) * (y - (zp.y || 0)), mat = o.mat || 'lane', th = o.th === undefined ? SLAB : o.th;
      let belt = 0; if (o.belt) { this.belts.push(o.belt); belt = this.belts.length; }
      triangulate(p, o.holes).forEach((t) => { const v = t.map((q) => [q[0], q[1], zf(q[0], q[1])]); this.tri(v[0], v[1], v[2], mat, belt); if (o.under) this.tri(v[0].map((k, i) => (i === 2 ? k - th : k)), v[2].map((k, i) => (i === 2 ? k - th : k)), v[1].map((k, i) => (i === 2 ? k - th : k)), 'dead'); });
      const side = (L) => L.forEach((a, i) => { const b = L[(i + 1) % L.length], za = zf(a[0], a[1]), zb = zf(b[0], b[1]); this.quad([a[0], a[1], za - th], [b[0], b[1], zb - th], [b[0], b[1], zb], [a[0], a[1], za], 'dead'); });
      side(p); (o.holes || []).forEach((h) => side(ccw(h).slice().reverse()));
      this.note({ t: 'floor', pts: p.map((q) => [q[0], q[1]]), holes: o.holes || [], z: zp, th, mat, skin: o.skin || mat, tag: o.tag });
      if (o.wall !== false) { // حواف على الأضلاع غير المفتوحة، موصولة ببعضها
        const n = p.length, hOf = (i) => (p[i][2] === 'o' ? 0 : typeof p[i][2] === 'number' ? p[i][2] : typeof o.wall === 'number' ? o.wall : H), out = shiftLine(p.map((q) => [q[0], q[1], zf(q[0], q[1])]), -TH / 2, true);
        const runs = []; let all = true; for (let i = 0; i < n; i++) if (hOf(i) !== hOf(0)) all = false;
        if (all) { if (hOf(0)) this.wall(out.map((q, i) => [q[0], q[1], zf(p[i][0], p[i][1])]), { h: hOf(0), closed: true, mat: o.wmat, skin: o.wskin, inn: 1 }); }
        else { let st = 0; while (hOf(st) === hOf((st + n - 1) % n)) st++; for (let i = 0; i < n;) { const h = hOf((st + i) % n), run = [(st + i) % n]; while (i < n && hOf((st + i) % n) === h) { i++; run.push((st + i) % n); } if (h) runs.push([h, run]); }
          runs.forEach(([h, run]) => { const pt = run.map((j, k) => { const q = p[j]; if (k && k < run.length - 1) return [out[j][0], out[j][1], zf(q[0], q[1])]; const e = k ? run[k - 1] : j, a = p[e], b = p[(e + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy); return [q[0] + dy / l * TH / 2, q[1] - dx / l * TH / 2, zf(q[0], q[1])]; }); this.wall(pt, { h, mat: o.wmat, skin: o.wskin, inn: 1 }); }); }
      }
      return this;
    }
    /* جدار على خط متكسر [x, y, z]، أعلاه مدبب قليلًا فلا تقف عليه الكرة */
    wall(pts, o = {}) {
      const h = o.h === undefined ? H : o.h, t = o.t || TH, z = o.z || 0, mat = o.mat || 'wall', p = pts.map((q) => [q[0], q[1], q[2] === undefined ? z : q[2]]), c = !!o.closed, dn = o.down === undefined ? 0.42 : o.down;
      const l = shiftLine(p, t / 2, c), r = shiftLine(p, -t / 2, c), n = p.length, rise = Math.min(0.07, t * 0.45);
      for (let i = 0; i < (c ? n : n - 1); i++) { const j = (i + 1) % n, z0 = p[i][2], z1 = p[j][2], T = (q, zz) => [q[0], q[1], zz];
        this.quad(T(r[i], z0 - dn), T(r[j], z1 - dn), T(r[j], z1 + h), T(r[i], z0 + h), mat); this.quad(T(l[j], z1 - dn), T(l[i], z0 - dn), T(l[i], z0 + h), T(l[j], z1 + h), mat);
        this.quad(T(r[i], z0 + h), T(r[j], z1 + h), T(p[j], z1 + h + rise), T(p[i], z0 + h + rise), mat); this.quad(T(p[i], z0 + h + rise), T(p[j], z1 + h + rise), T(l[j], z1 + h), T(l[i], z0 + h), mat); }
      if (!c) for (const [i, a, b] of [[0, l, r], [n - 1, r, l]]) { const zz = p[i][2]; this.quad([a[i][0], a[i][1], zz - dn], [b[i][0], b[i][1], zz - dn], [b[i][0], b[i][1], zz + h], [a[i][0], a[i][1], zz + h], mat); this.tri([a[i][0], a[i][1], zz + h], [b[i][0], b[i][1], zz + h], [p[i][0], p[i][1], zz + h + rise], mat); }
      if (o.art !== false) this.note({ t: 'wall', pts: p, h, th: t, closed: c, mat, skin: o.skin || mat, down: dn, tag: o.tag, inn: o.inn || 0 }); return this;
    }
    /* شبكة سطح حر: fn(u, v) → [x, y, z] */
    patch(fn, nu, nv, o = {}) {
      const mat = o.mat || 'lane', th = o.th === undefined ? SLAB : o.th, P2 = []; for (let i = 0; i <= nu; i++) { P2.push([]); for (let j = 0; j <= nv; j++) P2[i].push(fn(i / nu, j / nv)); }
      const a = P2[0][0], b = P2[1][0], c = P2[0][1], up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0; let belt = 0; if (o.belt) { this.belts.push(o.belt); belt = this.belts.length; }
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = [P2[i][j], P2[i + 1][j], P2[i + 1][j + 1], P2[i][j + 1]]; if (!up) q.reverse(); if ((i + j) % 2) this.quad(q[1], q[2], q[3], q[0], mat, belt); else this.quad(q[0], q[1], q[2], q[3], mat, belt); if (o.under) { const d = q.map((k) => [k[0], k[1], k[2] - th]); this.quad(d[3], d[2], d[1], d[0], 'dead'); } }
      const edge = (L) => { for (let i = 1; i < L.length; i++) { const p = L[i - 1], q = L[i]; this.quad([p[0], p[1], p[2] - th], [q[0], q[1], q[2] - th], q, p, 'dead'); } }, k = o.skirt === undefined ? 'abcd' : o.skirt, F = (L, f) => edge(f === up ? L : L.slice().reverse());
      if (th) { if (k.includes('a')) F(P2.map((r) => r[0]), true); if (k.includes('b')) F(P2.map((r) => r[nv]), false); if (k.includes('c')) F(P2[0], false); if (k.includes('d')) F(P2[nu], true); }
      this.note({ t: 'patch', P: P2, th: th || 0, mat, skin: o.skin || mat, tag: o.tag }); return P2;
    }
    /* ممر منحنٍ: نقاط تحكم [x, y, z, نصف قطر الانحناء]. wall: 'lr' | 'l' | 'r' | '' */
    path(c, o = {}) {
      const w = o.w || 1.8, k = smooth(c, o.soft, o.step), p = k.p, n = p.length - 1, W = typeof w === 'function' ? w : () => w, bank = typeof o.bank === 'function' ? o.bank : () => 0;
      if (o.wave) { const [u0, u1, m, A] = o.wave; p.forEach((q, i) => { const u = (k.s[i] / k.len - u0) / (u1 - u0); if (u > 0 && u < 1) q[2] += A * (0.5 - 0.5 * dcos(TAU * m * u)); }); } // تموّج: [من، إلى، عدد، ارتفاع]
      const nr = p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy); return [-dy / l, dx / l]; });
      let tilt = null; if (o.bank === 'auto') { // المنعطف يميل إلى داخله بقدر ضيقه، ويستوي عند الطرفين
        const cv = p.map((q, i) => { if (!i || i === n) return 0; const a = p[i - 1], b = p[i + 1], ux = q[0] - a[0], uy = q[1] - a[1], vx = b[0] - q[0], vy = b[1] - q[1], ul = Math.sqrt(ux * ux + uy * uy), vl = Math.sqrt(vx * vx + vy * vy); return (ux * vy - uy * vx) / (ul * vl) / ((ul + vl) / 2); });
        tilt = p.map((_, i) => { let s = 0, m = 0; for (let j = 0; j <= n; j++) { const e = Math.abs(k.s[j] - k.s[i]); if (e < 1.1) { const f = 1.1 - e; s += cv[j] * f; m += f; } } const e = Math.min(1, k.s[i] / 1.2, (k.len - k.s[i]) / 1.2); return -Math.max(-0.3, Math.min(0.3, s / m * 1.15)) * e; }); }
      const bankAt = (i) => (tilt ? tilt[i] : bank(k.s[i] / k.len));
      const raw = (i, v) => { const h = W(k.s[i] / k.len) / 2, d = (v - 0.5) * 2 * h; return [p[i][0] + nr[i][0] * d, p[i][1] + nr[i][1] * d, p[i][2] + bankAt(i) * d]; };
      // المنعطف الضيق يطوي الحافة الداخلية على نفسها، فنجمع نقاطها المطوية في الركن
      const near2 = (x, y) => { let m = 1e9; for (let j = 0; j < n; j++) { const a = p[j], b = p[j + 1], dx = b[0] - a[0], dy = b[1] - a[1]; let u = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy); u = u < 0 ? 0 : u > 1 ? 1 : u; const ex = a[0] + dx * u - x, ey = a[1] + dy * u - y, e = ex * ex + ey * ey; if (e < m) m = e; } return Math.sqrt(m); };
      const tidy = (L, off) => { const ok = L.map((q, i) => near2(q[0], q[1]) > off(i) - 0.025); if (ok.every(Boolean)) return L; const o = L.map((q) => q.slice()); for (let i = 0; i <= n;) { if (ok[i]) { i++; continue; } let j = i; while (j <= n && !ok[j]) j++; const a = L[i - 1] || L[j], b = L[j] || L[i - 1]; for (let q = i; q < j; q++) { o[q][0] = (a[0] + b[0]) / 2; o[q][1] = (a[1] + b[1]) / 2; } i = j; } return o; };
      const cols = {}, at = (i, v) => { const c2 = cols[v] || (cols[v] = tidy(p.map((_, q) => raw(q, v)), (q) => Math.abs(v - 0.5) * W(k.s[q] / k.len))); return c2[i]; };
      this.patch((u, v) => at(Math.round(u * n), v), n, o.nv || (o.bank ? 4 : 1), o); const a = this.art[this.art.length - 1]; a.kind = 'path'; a.mid = p.map((q) => q.slice());
      const wl = o.wall === undefined ? 'lr' : o.wall, side = (v, s) => { const L0 = p.map((_, i) => { const q = raw(i, v), d = s * TH / 2; return [q[0] + nr[i][0] * d, q[1] + nr[i][1] * d, q[2]]; }), tight = tidy(L0, (q) => W(k.s[q] / k.len) / 2 + TH / 2) !== L0; let L = L0, I = p.map((_, i) => i); if (tight) { L = []; I = []; /* ركن المنعطف الضيق: الحافة تتبع طرف الأرض نفسه، وإلا بقي بينهما شق تسقط فيه الكرة */ p.forEach((_, i) => { const q = at(i, v), e = L[L.length - 1]; if (e && Math.abs(e[0] - q[0]) + Math.abs(e[1] - q[1]) < 0.02) { if (q[2] > e[2]) e[2] = q[2]; } else { L.push(q.slice()); I.push(i); } }); const M = shiftLine(L, s * TH / 2, false); L = L.map((q, i) => [M[i][0], M[i][1], q[2]]); } let run = [], u = (i) => k.s[I[i]] / k.len; const cut = o.gap && o.gap[s > 0 ? 'l' : 'r']; const push = () => { if (run.length > 1) { this.wall(run, { h: o.h, mat: o.wmat, skin: o.wskin, inn: -s }); if (o.guard) this.wall(run, { h: o.guard, down: 0.02 - (o.h || H), mat: o.wmat, art: false }); } run = []; }; /* guard: حارس لا يُرى فوق حافة منعطف ضيق، فلا تطير منه كرة لم يخطئ صاحبها */ L.forEach((q, i) => { if (cut && cut.some(([x, y]) => u(i) > x && u(i) < y)) push(); else run.push(q); }); push(); };
      if (wl.includes('l')) side(1, 1); if (wl.includes('r')) side(0, -1); return this;
    }
    // مطب مستطيل فوق أرضية: محوره w عرضًا و d عمقًا
    hump(x, y, w, d, h, o = {}) { const a = (o.rot || 0) / 360 * TAU, c = dcos(a), s = dsin(a), z = o.z || 0, n = o.n || 12; this.patch((u, v) => { const lx = (v - 0.5) * w, ly = (u - 0.5) * d; return [x + lx * c - ly * s, y + lx * s + ly * c, z + h * (0.5 - 0.5 * dcos(TAU * u)) * (o.round ? 0.5 - 0.5 * dcos(TAU * v) : 1)]; }, n, o.round ? n : 1, Object.assign({ th: 0 }, o)); return this; }
    // حوض: من نصف قطر r1 عند z إلى r0 أعمق بمقدار dz. ضع في الأرضية فتحة circle(x,y,r1)
    bowl(x, y, r0, r1, dz, o = {}) { const z = o.z || 0, N = o.n || 40; this.patch((u, v) => { const a = TAU * u, r = r1 + (r0 - r1) * v, f = o.f ? o.f(v) : P.ease(v); return [x + r * dcos(a), y + r * dsin(a), z - dz * f]; }, N, o.nv || 8, Object.assign({ th: 0 }, o)); if (o.bottom !== false) this.floor(circle(x, y, r0, N), { z: z - dz, wall: false, mat: o.mat, skin: o.skin }); return this; }
    post(x, y, r, h, o = {}) { const z = o.z || 0, c = { x: Q(x), y: Q(y), r, r1: o.r1 === undefined ? r : o.r1, z0: z - 0.3, z1: z + h, m: MID[o.mat || 'wall'] }; this.g.posts.push(c); this.note({ t: 'post', x, y, r, r1: c.r1, z0: z, z1: z + h, mat: o.mat || 'wall', skin: o.skin || 'post', tag: o.tag }); return this; }
    // كتلة: مضلع مرتفع برأس مدبب قليلًا
    block(pts, h, o = {}) { const p = ccw(pts), z = o.z || 0, mat = o.mat || 'wall', n = p.length; let cx = 0, cy = 0; p.forEach((q) => { cx += q[0] / n; cy += q[1] / n; }); const top = o.flat ? 0 : (o.peak || 0.09); p.forEach((a, i) => { const b = p[(i + 1) % n]; this.quad([a[0], a[1], z - (o.down || 0.2)], [b[0], b[1], z - (o.down || 0.2)], [b[0], b[1], z + h], [a[0], a[1], z + h], mat); this.tri([a[0], a[1], z + h], [b[0], b[1], z + h], [cx, cy, z + h + top], mat); }); this.note({ t: 'block', pts: p, h, z, mat, skin: o.skin || mat, tag: o.tag }); return this; }
    box(x, y, w, d, h, o = {}) { return this.block(turn(rect(x - w / 2, y - d / 2, x + w / 2, y + d / 2), x, y, o.rot || 0), h, o); }
    /* قطعة متحركة: { axis, piv, rot, mov, by, orb } وما بداخلها يتحرك معها */
    mover(name, d, fn) { const ax = d.axis === 'x' ? [1, 0, 0] : d.axis === 'y' ? [0, 1, 0] : Array.isArray(d.axis) ? d.axis : [0, 0, 1], m = Object.assign({}, d, { name, axis: ax, piv: d.piv || [0, 0, 0] }), was = this.g, wi = this.gi; m.live = isLive(d.rot) || isLive(d.by) || !!(d.orb && isLive(d.orb.a)); m.state = isState(d.rot) || isState(d.by) || !!(d.orb && isState(d.orb.a)); this.g = this.fresh(); this.gi = this.movers.length; m.g = this.g; this.movers.push(m); fn(this); this.g = was; this.gi = wi; return this; }
    pool(shape, o) { const z = Array.isArray(shape) ? { poly: shape } : Object.assign({}, shape); z.z = o.z; z.lo = o.lo; z.skin = o.skin; if (o.run) { z.run = o.run; z.thin = o.thin; } z.top = typeof o.z === 'number' ? o.z : Math.max(...(o.z.st || (o.z.keys ? o.z.keys.map((k) => k[1]) : [(o.z.off || 0) + o.z.sin]))); this.pools.push(z); return this; }
    wind(shape, o) { this.winds.push(Object.assign(Array.isArray(shape) ? { poly: shape } : Object.assign({}, shape), { z0: -99, z1: 99 }, o)); return this; }
    gate(o) { const l = Math.sqrt(o.d[0] ** 2 + o.d[1] ** 2 + (o.d[2] || 0) ** 2); this.gates.push(Object.assign({ r: 0.3, t: 45, v0: 2, v1: 6 }, o, { x: o.at[0], y: o.at[1], z: o.at[2], d: [o.d[0] / l, o.d[1] / l, (o.d[2] || 0) / l] })); return this; }
    tee(x, y, z = 0) { this.teeAt = [x, y, z]; return this; }
    cup(x, y, z = 0) { this.cupAt = [x, y, z]; return this; }
    prop(kind, o = {}) { this.note(Object.assign({ t: 'prop', kind }, o)); return this; } // للشكل فقط، بلا تصادم
  }

  function pack(g) { const n = g.t.length, v = new Float64Array(n * 16), mat = new Uint8Array(n), belt = new Uint8Array(n); g.t.forEach((t, i) => { const o = i * 16; for (let k = 0; k < 3; k++) for (let c = 0; c < 3; c++) v[o + k * 3 + c] = t[k][c]; for (let c = 0; c < 3; c++) v[o + 9 + c] = t[3][c]; let r2 = 0; for (let c = 0; c < 3; c++) v[o + 12 + c] = (Math.min(t[0][c], t[1][c], t[2][c]) + Math.max(t[0][c], t[1][c], t[2][c])) / 2; for (let k = 0; k < 3; k++) { let d = 0; for (let c = 0; c < 3; c++) d += (t[k][c] - v[o + 12 + c]) ** 2; if (d > r2) r2 = d; } v[o + 15] = (Math.sqrt(r2) + R + 0.01) ** 2; mat[i] = t[4]; belt[i] = t[5] || 0; }); return { n, v, mat, belt }; }
  function bounds(T, posts) { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < T.n; i++) for (let k = 0; k < 9; k++) { const v = T.v[i * 16 + k], c = k % 3; if (v < b[c]) b[c] = v; if (v > b[c + 3]) b[c + 3] = v; } posts.forEach((p) => { const r = Math.max(p.r, p.r1); b[0] = Math.min(b[0], p.x - r); b[3] = Math.max(b[3], p.x + r); b[1] = Math.min(b[1], p.y - r); b[4] = Math.max(b[4], p.y + r); b[2] = Math.min(b[2], p.z0); b[5] = Math.max(b[5], p.z1 + r); }); return b; }

  function gridOf(T, A) { // شبكة مربعات: أي مثلثات قرب كل مربع
    const c = 0.5, m = R + 0.04, g = { x: A[0] - 1, y: A[1] - 1, c, w: Math.ceil((A[3] - A[0] + 2) / c), h: Math.ceil((A[4] - A[1] + 2) / c) }, cells = Array.from({ length: g.w * g.h }, () => []);
    for (let i = 0; i < T.n; i++) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let k = 0; k < 3; k++) { const x = T.v[i * 16 + k * 3], y = T.v[i * 16 + k * 3 + 1]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } for (let cy = Math.floor((y0 - m - g.y) / c); cy <= Math.floor((y1 + m - g.y) / c); cy++) for (let cx = Math.floor((x0 - m - g.x) / c); cx <= Math.floor((x1 + m - g.x) / c); cx++) if (cx >= 0 && cy >= 0 && cx < g.w && cy < g.h) cells[cy * g.w + cx].push(i); }
    g.at = new Int32Array(cells.length + 1); cells.forEach((l, i) => { g.at[i + 1] = g.at[i] + l.length; }); g.list = new Int32Array(g.at[cells.length]); cells.forEach((l, i) => g.list.set(l, g.at[i])); return g;
  }

  /* وصف الحفرة → ما تحتاجه المحاكاة */
  function compile(def) {
    const b = new Build(def); let trip = null; if (def.pre) { trip = new (Rihla().Trip)(b, def); b.trip = true; def.pre(trip); b.trip = false; } def.build(b); if (trip) { trip.finish(); b.teeAt = trip.tee; for (const d of b.doors) if (!d.done) throw new Error(def.id + ': باب الرحلة لم يقع على حافة'); } const T = pack(b.groups[0]), posts = b.groups[0].posts, A = bounds(T, posts);
    const g = gridOf(T, A);
    const K = def.K || 1, movers = b.movers.map((d) => { const t = pack(d.g), bb = bounds(t, d.g.posts), o = Object.assign({}, d, { T: t, grid: t.n > 24 ? gridOf(t, bb) : null, posts: d.g.posts, box: [bb[0] - R, bb[1] - R, bb[2] - R, bb[3] + R, bb[4] + R, bb[5] + R] }); delete o.g;
      // المساحة التي تمر بها القطعة في كل حالاتها
      const rc = [1e9, 1e9, -1e9, -1e9], M = new Float64Array(12), per = Math.max(...[d.rot, d.by, d.orb && d.orb.a].map((v) => (v && v.per) || 0)), pts = []; for (let i = 0; i < t.n; i++) for (let k = 0; k < 3; k++) pts.push([t.v[i * 16 + k * 3], t.v[i * 16 + k * 3 + 1], t.v[i * 16 + k * 3 + 2]]); d.g.posts.forEach((p) => { const r = Math.max(p.r, p.r1); for (const [i, j] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) pts.push([p.x + i * r, p.y + j * r, p.z0], [p.x + i * r, p.y + j * r, p.z1]); });
      for (let k = 0; k < K; k++) for (let j = 0; j <= 8; j++) for (let q = 0; q < (per ? 24 : 1); q++) { const S = { k, from: (k + K - 1) % K, t0: 0 }, tt = per ? per * q / 24 : 0; S.t0 = tt - TRANS * j / 8; pose(o, tt, S, M); pts.forEach((p) => { const x = M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + M[9], y = M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + M[10]; rc[0] = Math.min(rc[0], x); rc[1] = Math.min(rc[1], y); rc[2] = Math.max(rc[2], x); rc[3] = Math.max(rc[3], y); }); }
      o.reach = rc; return o; });
    const box = [A[0], A[1], A[3], A[4]]; movers.forEach((o) => { box[0] = Math.min(box[0], o.reach[0]); box[1] = Math.min(box[1], o.reach[1]); box[2] = Math.max(box[2], o.reach[2]); box[3] = Math.max(box[3], o.reach[3]); }); const cup = b.cupAt.map(Q);
    return { id: def.id, def, way: trip ? trip.route(def.way) : def.way, says: trip ? trip.says : [], len: trip ? trip.len : 0, slow: trip ? Math.round(780 + trip.len * 8) : 780, stops: trip ? trip.stops : [], mat: trip ? trip.mat : null, jumps: (trip && trip.jumps) || [], bars: trip ? trip.bars : [], sah: b.art.filter((a) => a.kind === 'saha'), pre: trip ? trip.mid.length : 0, K, par: def.par || 3, T, grid: g, posts, movers, pools: b.pools, winds: b.winds, belts: b.belts, belt: b.belts.length ? T.belt : null, gates: b.gates, tee: b.teeAt.map(Q), cup, cupNear: (x, y) => { const dx = x - cup[0], dy = y - cup[1]; return dx * dx + dy * dy < CUP * CUP; }, low: def.low === undefined ? Math.min(A[2] - 0.5, ...b.pools.map((p) => (typeof p.z === 'number' ? p.z : p.lo === undefined ? p.top : p.lo) - 0.35)) : def.low, /* تحت كل ماء: من سقطت في ساقية يُقال له ماء لا «طلعت برّا» */ box: [box[0] - 2, box[1] - 2, box[2] + 2, box[3] + 2], art: b.art, aabb: A };
  }

  return { compile, Build, arc, circle, rect, turn, smooth, triangulate, H, TH, SLAB };
});
