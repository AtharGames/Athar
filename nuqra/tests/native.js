/* نُقرة | جسر إلى نسخة C من الفيزياء (sim.c): دفعات كبيرة من الضربات على كل الأنوية */
'use strict';
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const P = require('../js/sim.js'), IN = 20, OU = 16, BIN = path.join(os.tmpdir(), 'nqsim');
function build() { const src = path.join(__dirname, 'sim.c'); if (!fs.existsSync(BIN) || fs.statSync(BIN).mtimeMs < fs.statSync(src).mtimeMs) execFileSync('gcc', ['-O3', '-march=native', '-ffp-contract=off', '-pthread', src, '-o', BIN, '-lm']); return BIN; }
// الحفرة المبنية → أرقام متتابعة يقرؤها load() في sim.c
function flat(C) {
  const o = [], V = (v) => { if (typeof v === 'number') o.push(0, 1, v, 0, 1, 0, 0, 1); else if (v.st) o.push(1, v.st.length, ...v.st, 0, 1, 0, v.d0 || 0, v.dur || P.TRANS - (v.d0 || 0)); else if (v.sin !== undefined) o.push(2, 1, v.sin, v.off || 0, v.per, v.ph || 0, 0, 1); else if (v.spin) o.push(3, 1, v.spin, 0, v.per, v.ph || 0, 0, 1); else o.push(4, v.keys.length, ...v.keys.flat(), 0, v.per, v.ph || 0, 0, 1); };
  const T = (t) => { o.push(t.n); for (let i = 0; i < t.n; i++) { for (let k = 0; k < 16; k++) o.push(t.v[i * 16 + k]); o.push(t.mat[i], t.belt[i]); } }, Q = (p) => { o.push(p.length); p.forEach((c) => o.push(c.x, c.y, c.r, c.r1, c.z0, c.z1, c.m)); }, S = (s) => { if (s.r !== undefined) o.push(0, s.x, s.y, s.r); else o.push(1, s.poly.length, ...s.poly.flatMap((p) => [p[0], p[1]])); };
  o.push(C.K, ...C.tee, ...C.cup, C.low, ...C.box); T(C.T); const D = (g) => { o.push(g.x, g.y, g.c, g.w, g.h); g.at.forEach((v) => o.push(v)); g.list.forEach((v) => o.push(v)); }; D(C.grid); Q(C.posts);
  o.push(C.movers.length); C.movers.forEach((m) => { o.push(+m.live, +m.state, ...m.axis, ...m.piv); if (m.rot === undefined) o.push(0); else { o.push(1); V(m.rot); } if (!m.mov) o.push(0); else { o.push(1, ...m.mov); V(m.by); } if (!m.orb) o.push(0); else { o.push(1, ...m.orb.u, ...m.orb.v); V(m.orb.a); } T(m.T); Q(m.posts); o.push(...m.box, ...m.reach); if (m.grid) { o.push(1); D(m.grid); } else o.push(0); });
  o.push(C.pools.length); C.pools.forEach((p) => { S(p); V(p.z); o.push(p.lo === undefined ? -999 : p.lo, p.top); }); o.push(C.winds.length); C.winds.forEach((w) => { S(w); o.push(w.a[0], w.a[1], w.a[2] || 0, w.z0, w.z1); if (w.on === undefined) o.push(0); else { o.push(1); V(w.on); } });
  o.push(C.belts.length); C.belts.forEach((b) => { o.push(...b.v); if (b.on === undefined) o.push(0); else { o.push(1); V(b.on); } }); o.push(C.gates.length); C.gates.forEach((q) => { o.push(q.x, q.y, q.z, q.r, q.t, ...q.out, ...q.d, q.v0, q.v1, q.k === undefined ? 0.8 : q.k, q.per || 0, q.ph || 0); if (q.open === undefined) o.push(0); else { o.push(1); V(q.open); } });
  if (C.slow && C.slow !== 780) { o.push(C.slow, C.stops.length); C.stops.forEach((q) => o.push(...q)); o.push(C.mat ? 1 : 0); if (C.mat) o.push(...C.mat); } return Float64Array.from(o);
}
class Native {
  constructor(C, th = os.cpus().length) { this.p = spawn(build(), [String(th)], { stdio: ['pipe', 'pipe', 'inherit'] }); this.q = []; this.buf = []; this.len = 0; this.p.stdout.on('data', (d) => { this.buf.push(d); this.len += d.length; this.pump(); }); this.send(0, flat(C), 8); }
  pump() { while (this.q.length && this.len >= this.q[0][0]) { const [n, ok] = this.q.shift(), all = Buffer.concat(this.buf), r = new Float64Array(n / 8); Buffer.from(r.buffer).set(all.subarray(0, n)); this.buf = [all.subarray(n)]; this.len -= n; ok(r); } }
  send(cmd, d, back) { const h = Float64Array.of(cmd, d.length); this.p.stdin.write(Buffer.from(h.buffer.slice(0))); this.p.stdin.write(Buffer.from(d.buffer, d.byteOffset, d.byteLength)); return new Promise((ok) => this.q.push([back, ok])); }
  // shots: [{ from, safe, on, lp, k, t0, a, pw, watch, after }]
  async batch(shots) {
    if (!shots.length) return []; const d = new Float64Array(shots.length * IN); shots.forEach((s, i) => { const o = i * IN; d[o + 6] = -1; if (s.from) { d.set(s.from, o); d.set(s.safe || s.from, o + 3); d[o + 10] = 1; } if (s.on >= 0) { d[o + 6] = s.on; d.set(s.lp, o + 7); d.set(s.safe, o + 3); } d[o + 11] = s.k || 0; d[o + 12] = s.t0 || 0; d[o + 13] = s.a; d[o + 14] = s.pw; d[o + 15] = s.watch ? 1 : 0; d[o + 16] = s.after === false ? 0 : 1; });
    const r = await this.send(1, d, shots.length * OU * 8); return shots.map((_, i) => { const o = i * OU; return { in: r[o] === 2, p: [r[o + 1], r[o + 2], r[o + 3]], on: r[o + 4], lp: r[o + 4] >= 0 ? [r[o + 5], r[o + 6], r[o + 7]] : null, safe: [r[o + 8], r[o + 9], r[o + 10]], wet: r[o + 11], n: r[o + 12], bad: r[o + 13], deep: r[o + 14] }; });
  }
  many(clock, n, ticks, hits) { return this.send(2, Float64Array.from([clock, n, ticks, hits.length, ...hits.flat()]), 256); }
  close() { this.p.stdin.end(); }
}
module.exports = { Native, flat };
