/* =========================================================
   نُقرة | مختبر الحفر (Node، بلا متصفح)
   node nuqra/tests/lab.js random [عالم] [عدد]   2000 ضربة عشوائية لكل حالة: لا اختراق ولا ضياع ولا حبس
   node nuqra/tests/lab.js bot [عالم]            لاعب آلي: العدد المقرر، ودرجة الصعوبة، والطريق الآمن والمختصر الخطر
   node nuqra/tests/lab.js one <عالم> <رقم>      حفرة واحدة بالتفصيل
   ========================================================= */
'use strict';
const path = require('path'), { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const P = require('../js/sim.js'), Course = require('../js/course.js'); const { Sim, R, CUP, TPS } = P;
const WORLDS = require('../js/worlds.js');
const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const cache = {}; const hole = (w, i) => cache[w + i] || (cache[w + i] = Course.compile(WORLDS.get(w).holes[i]));

/* ---------- كاشف الاختراق: مستقل عن محرك التصادم ----------
   يقطع مسار مركز الكرة بين نبضتين مع كل مثلث: من وجهه إلى ظهره = اختراق */
function crosses(T, a, b, skip) {
  const V = T.v;
  for (let i = 0; i < T.n; i++) { const o = i * 16, nx = V[o + 9], ny = V[o + 10], nz = V[o + 11], s0 = nx * (a[0] - V[o]) + ny * (a[1] - V[o + 1]) + nz * (a[2] - V[o + 2]), s1 = nx * (b[0] - V[o]) + ny * (b[1] - V[o + 1]) + nz * (b[2] - V[o + 2]);
    if (!(s0 > 1e-6 && s1 < -1e-6)) continue; const u = s0 / (s0 - s1), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, z = a[2] + (b[2] - a[2]) * u; if (skip && skip(x, y)) continue;
    let ok = true; for (let e = 0; e < 3 && ok; e++) { const p = o + e * 3, q = o + ((e + 1) % 3) * 3, ex = V[q] - V[p], ey = V[q + 1] - V[p + 1], ez = V[q + 2] - V[p + 2], dx = x - V[p], dy = y - V[p + 1], dz = z - V[p + 2]; if (nx * (ey * dz - ez * dy) + ny * (ez * dx - ex * dz) + nz * (ex * dy - ey * dx) < 1e-7) ok = false; }
    if (ok) return i; }
  return -1;
}
const local = (q, p) => { const x = p[0] - q[9], y = p[1] - q[10], z = p[2] - q[11]; return [q[0] * x + q[3] * y + q[6] * z, q[1] * x + q[4] * y + q[7] * z, q[2] * x + q[5] * y + q[8] * z]; };

// يلعب ضربة حتى السكون. o: { from:[x,y,z], k, t0, a, pw, watch }
function shoot(C, o) {
  const s = new Sim(C, { log: false }); s.tick = o.t0 || 0; s.S = { k: o.k || 0, from: o.k || 0, t0: -9999 }; s.mv.forEach((q, i) => { q.set = -1; P.pose(C.movers[i], s.tick, s.S, q.m); q.p.set(q.m); });
  s.add(); const b = s.balls[0]; if (o.on >= 0) { const m = s.mv[o.on].m, l = o.lp; o.from = [m[0] * l[0] + m[1] * l[1] + m[2] * l[2] + m[9], m[3] * l[0] + m[4] * l[1] + m[5] * l[2] + m[10], m[6] * l[0] + m[7] * l[1] + m[8] * l[2] + m[11]]; b.on = o.on; } if (o.from) { b.m = 1; b.x = b.sx = o.from[0]; b.y = b.sy = o.from[1]; b.z = b.sz = o.from[2]; if (o.safe) { b.sx = o.safe[0]; b.sy = o.safe[1]; b.sz = o.safe[2]; } b.rest = P.REST; } s.strike(0, o.a, o.pw);
  let n = 0, wet = 0, bad = null, deep = 0, pre = [b.x, b.y, b.z], pm = b.m; const pq = s.mv.map((q) => Float64Array.from(q.m)); let shifted = false;
  for (;;) {
    s.step(); n++; if (b.m === 3 && pm !== 3) wet++;
    if (o.watch && b.m === 1 && pm === 1) { const now = [b.x, b.y, b.z], cup = C.cup, sk = (x, y) => (x - cup[0]) ** 2 + (y - cup[1]) ** 2 < CUP * CUP * 1.02; let h = crosses(C.T, pre, now, sk); if (h >= 0) bad = bad || 'اختراق جدار'; for (let i = 0; i < C.movers.length; i++) { h = crosses(C.movers[i].T, local(pq[i], pre), local(s.mv[i].m, now)); if (h >= 0) bad = bad || 'اختراق ' + C.movers[i].name; } const d = P.depth(s, b.x, b.y, b.z); if (d > deep) deep = d; }
    pre = [b.x, b.y, b.z]; pm = b.m; if (o.watch) s.mv.forEach((q, i) => pq[i].set(q.m));
    if (b.m === 2) break;
    if (n > 40 * TPS) { bad = bad || 'لا تسكن'; break; }
    if (s.quiet()) { if (!shifted && o.after !== false && C.K > 1) { shifted = true; s.shift((s.S.k + 1) % C.K); continue; } break; } // بعد السكون يتغيّر العالم، والكرة قد تكون فوق ما يتغيّر
  }
  if (deep > 0.045 && !bad) bad = 'انغراس ' + deep.toFixed(3);
  return { s, b, n, wet, bad, in: b.m === 2, p: [b.x, b.y, b.z], on: b.m === 1 ? b.on : -1, lp: b.m === 1 && b.on >= 0 ? local(s.mv[b.on].m, [b.x, b.y, b.z]) : null, safe: [b.sx, b.sy, b.sz] };
}

/* ---------- ضربات عشوائية ---------- */
function random(w, i, N) {
  const C = hole(w, i), out = { hole: i + 1, id: C.id, n: 0, bad: {}, in: 0, wet: 0, long: 0, ex: [] }, r = rng(7 + i * 131);
  for (let k = 0; k < C.K; k++) { let pool = [{ p: null }];
    for (let j = 0; j < N; j++) { const f = pool[Math.floor(r() * pool.length)], o = { from: f.p, safe: f.safe, k, t0: Math.floor(r() * 2400), a: Math.floor(r() * 16384), pw: Math.floor(120 + r() * 881), watch: true }; const q = shoot(C, o); out.n++; if (q.in) out.in++; if (q.wet) out.wet++; if (q.n > out.long) out.long = q.n; if (q.bad) { out.bad[q.bad.split(' 0.')[0]] = (out.bad[q.bad.split(' 0.')[0]] || 0) + 1; if (out.ex.length < 6) out.ex.push([q.bad, o]); } if (!q.in && !q.bad && q.on < 0) { if (pool.length < 260) pool.push({ p: q.p, safe: q.safe }); else pool[Math.floor(r() * 260)] = { p: q.p, safe: q.safe }; } }
  }
  return out;
}

/* ---------- خريطة القيم: أقل ضربات متوقعة من كل مكان وكل حالة ---------- */
const CELL = 0.5;
function solve(w, i, o = {}) {
  const C = hole(w, i), K = C.K, live = C.movers.some((m) => m.live) || C.winds.some((q) => P.isLive(q.on)), nodes = new Map(), list = [], A = o.angles || 32, PW = o.powers || [240, 360, 480, 620, 780, 940], ph = live ? (o.phases || 3) : 1, per = 1 + Math.max(0, ...C.movers.map((m) => Math.max(...[m.rot, m.by, m.orb && m.orb.a].map((v) => (v && v.per) || 0))));
  // المكان: { p, safe, on, lp }. فوق قطعة متحركة يُحسب بالنسبة إليها
  const key = (z) => { const p = z.on >= 0 ? z.lp : z.p; return (z.on >= 0 ? 'm' + z.on + ',' : '') + Math.floor(p[0] / CELL) + ',' + Math.floor(p[1] / CELL) + ',' + Math.round(p[2] / 0.4); }, add = (z) => { const q = key(z); let n = nodes.get(q); if (!n) { n = { id: list.length, z: { p: z.p, safe: z.safe, on: z.on, lp: z.lp }, act: [] }; nodes.set(q, n); list.push(n); } return n.id; };
  const T = [C.tee[0], C.tee[1], C.tee[2] + R]; add({ p: T, safe: T, on: -1 });
  const cup = C.cup, max = o.max || 420;
  for (let q = 0; q < list.length && q < max; q++) { const n = list[q]; for (let k = 0; k < K; k++) { const act = n.act[k] = []; const np = n.z.p, dir = Math.atan2(cup[1] - np[1], cup[0] - np[0]) / P.TAU * 16384, dist = Math.hypot(cup[0] - np[0], cup[1] - np[1]);
    const tryit = (a, pw) => { for (let h = 0; h < ph; h++) { const t0 = Math.floor(h * per / ph) + 600; const z = shoot(C, { from: np, safe: n.z.safe, on: n.z.on, lp: n.z.lp, k, t0, a: ((a % 16384) + 16384) % 16384, pw }); if (z.bad) continue; act.push([a, pw, t0, z.in ? -1 : add(z), z.wet]); } };
    for (let a = 0; a < A; a++) for (const pw of PW) tryit(Math.floor(a * 16384 / A), pw);
    if (dist < 7) for (let d = -3; d <= 3; d++) for (const g of [1.05, 1.25, 1.6]) { const v = Math.sqrt(2 * 1.85 * dist) * g + 0.35, pw = Math.min(1000, Math.round(1000 * (-0.4 + Math.sqrt(0.16 + 2.4 * v / P.POW)) / 1.2)); tryit(Math.round(dir + d * 60), Math.max(90, pw)); } } }
  const V = list.map(() => new Float64Array(K).fill(99)); for (let it = 0; it < 60; it++) { let ch = 0; for (let q = 0; q < list.length; q++) for (let k = 0; k < K; k++) { const act = list[q].act[k]; if (!act) continue; let b = V[q][k]; for (const a of act) { const v = 1 + (a[3] < 0 ? 0 : V[a[3]][(k + 1) % K]); if (v < b) b = v; } if (b < V[q][k]) { V[q][k] = b; ch++; } } if (!ch) break; }
  return { C, list, V, nodes, key, per, live };
}

/* ---------- لاعب آلي يخطئ كإنسان ---------- */
const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185 * r());
const SKILL = { a: 1.5 / 360 * 16384, p: 0.05 }; // انحراف الزاوية (درجة ونصف) والقوة (5%)
function play(M, runs, seed, o = {}) {
  const { C, V, nodes, key, list, per, live } = M, r = rng(seed), K = C.K, LIM = 12, memo = new Map(), res = [], sk = o.skill || SKILL;
  const value = (z, k) => { if (z.in) return 0; const p = z.p, n = nodes.get(key(z)), dx = Math.hypot(p[0] - C.cup[0], p[1] - C.cup[1]); let v = n ? V[n.id][k] : 99; if (v > 90) v = 2 + dx * 0.25; return v + Math.min(0.9, dx * 0.05) + (dx < 0.6 ? -0.25 : 0); };
  const cost = (a) => (o.route ? o.route(a) : 0);
  const pick = (st, k) => {
    const from = st.p, id = key(st) + '|' + k + '|' + (st.lp || from).map((v) => v.toFixed(1)).join(); if (memo.has(id)) return memo.get(id);
    const n = nodes.get(key(st)), cand = []; const dir = Math.atan2(C.cup[1] - from[1], C.cup[0] - from[0]) / P.TAU * 16384, dist = Math.hypot(C.cup[0] - from[0], C.cup[1] - from[1]);
    const ev = (a, pw, t0, m) => { let s = 0; for (let j = 0; j < m; j++) { const aa = a + (m > 1 ? gauss(r) * sk.a : 0), pp = pw * (1 + (m > 1 ? gauss(r) * sk.p : 0)); const z = shoot(C, { from, safe: st.safe, on: st.on, lp: st.lp, k, t0: t0 + (live && m > 1 ? Math.round(gauss(r) * 8) : 0), a: ((Math.round(aa) % 16384) + 16384) % 16384, pw: Math.min(1000, Math.round(pp)) }); s += 1 + value(z, (k + 1) % K) + (z.wet ? 0.35 : 0) + cost(z); } return s / m; };
    const base = []; if (n && n.act[k]) for (const a of n.act[k]) base.push([1 + (a[3] < 0 ? 0 : V[a[3]][(k + 1) % K]) + (a[4] ? 0.4 : 0), a[0], a[1], a[2]]); base.sort((x, y) => x[0] - y[0]);
    const seeds = base.slice(0, 26).map((x) => x.slice(1)); if (dist < 9) for (const g of [1.1, 1.3, 1.6]) for (const d of [-90, 0, 90]) { const v = Math.sqrt(2 * 1.85 * dist) * g + 0.3; seeds.push([Math.round(dir + d), Math.max(90, Math.min(1000, Math.round(1000 * (-0.4 + Math.sqrt(0.16 + 2.4 * v / P.POW)) / 1.2))), 600]); }
    for (const [a, p, t] of seeds) cand.push([ev(a, p, t, 5), a, p, t]); cand.sort((x, y) => x[0] - y[0]);
    let best = cand.slice(0, 6); const fine = []; for (const [, a, p, t] of best) for (const da of [-70, 0, 70]) for (const dp of [0.94, 1, 1.07]) fine.push([ev(a + da, Math.min(1000, p * dp), t, 8), a + da, Math.min(1000, p * dp), t]); fine.sort((x, y) => x[0] - y[0]);
    const g = fine[0] || cand[0]; memo.set(id, g); return g;
  };
  for (let j = 0; j < runs; j++) { const T = [C.tee[0], C.tee[1], C.tee[2] + R]; let k = 0, st = { p: T, safe: T, on: -1 }, n = 0, wet = 0, done = false; while (n < LIM && !done) { const g = pick(st, k); n++; const z = shoot(C, { from: st.p, safe: st.safe, on: st.on, lp: st.lp, k, t0: Math.round(g[3] + (live ? gauss(r) * 8 : 0)), a: ((Math.round(g[1] + gauss(r) * sk.a) % 16384) + 16384) % 16384, pw: Math.max(60, Math.min(1000, Math.round(g[2] * (1 + gauss(r) * sk.p)))) }); wet += z.wet; k = (k + 1) % K; if (z.in) done = true; else st = { p: z.p, safe: z.safe, on: z.on, lp: z.lp }; } res.push([done ? n : LIM, wet]); }
  const s = res.map((x) => x[0]), mean = s.reduce((a, b) => a + b, 0) / s.length; return { mean, ace: s.filter((x) => x === 1).length / s.length, par: s.filter((x) => x <= C.par).length / s.length, wet: res.reduce((a, b) => a + b[1], 0) / res.length, max: Math.max(...s), s };
}
function bot(w, i, runs = 160) {
  const M = solve(w, i), C = M.C, t0 = Date.now(), best = Math.min(...Array.from({ length: C.K }, (_, k) => k).slice(0, 1).map((k) => M.V[0][k])), dead = []; // أماكن لا طريق منها إلى الحفرة
  M.list.forEach((n, q) => { if (n.act.length) for (let k = 0; k < C.K; k++) if (M.V[q][k] > 90) dead.push([n.z.p.map((v) => +v.toFixed(2)), k]); });
  const r = play(M, runs, 99 + i); return { hole: i + 1, id: C.id, name: C.def.name, par: C.par, best, mean: +r.mean.toFixed(2), ace: +r.ace.toFixed(3), under: +r.par.toFixed(2), wet: +r.wet.toFixed(2), dead: dead.length, ex: dead.slice(0, 3), nodes: M.list.length, sec: Math.round((Date.now() - t0) / 1000) };
}
module.exports = { hole, shoot, random, solve, play, bot, crosses, rng, gauss, SKILL, P, Course, WORLDS };

/* ---------- التشغيل على كل الأنوية ---------- */
if (!isMainThread && workerData && workerData.lab) { parentPort.on('message', ([f, a]) => { let r; try { r = f === 'random' ? random(...a) : bot(...a); } catch (e) { r = { hole: a[1] + 1, err: e.stack }; } parentPort.postMessage(r); }); }
if (isMainThread && require.main === module) (async () => {
  const [cmd, w, x] = process.argv.slice(2), ws = w && w !== 'all' ? [w] : WORLDS.ids(), jobs = [];
  if (cmd === 'one') { jobs.push(['random', [w, x - 1, 600]], ['bot', [w, x - 1, 160]]); } else for (const id of ws) WORLDS.get(id).holes.forEach((h, i) => jobs.push(cmd === 'random' ? ['random', [id, i, +(x || 2000)]] : ['bot', [id, i, +(x || 160)]]));
  let bad = 0, n = 0; const t = Date.now(), res = [];
  await Promise.all(Array.from({ length: Math.min(require('os').cpus().length, jobs.length) }, () => new Promise((ok) => { const wk = new Worker(__filename, { workerData: { lab: 1 } }); let job = null; const next = () => { job = jobs.shift(); if (!job) { wk.terminate(); ok(); return; } wk.postMessage(job); }; wk.on('message', (r) => { r.w = job[1][0]; res.push(r); if (r.err) { bad++; console.log('✗', r.w, r.hole, r.err); } else if (r.bad) { const e = Object.entries(r.bad); if (e.length) bad++; n += r.n; console.log((e.length ? '✗ ' : '✓ ') + `${r.w} ${r.hole} ${r.id}: ${r.n} ضربة، دخلت ${r.in}، ماء ${r.wet}، أطول ${Math.round(r.long / 60)} ث`, e.map(([k, v]) => k + '×' + v).join('، ')); if (process.env.V) r.ex.forEach((q) => console.log('   ', q[0], JSON.stringify(q[1]))); } else { const ok2 = r.mean <= r.par + 1.6 && !r.dead && r.best <= r.par; if (!ok2) bad++; console.log((ok2 ? '✓ ' : '✗ ') + `${r.w} ${r.hole} ${r.id}: المقرر ${r.par}، أفضل ${r.best}، متوسط الآلي ${r.mean}، ضربة واحدة ${Math.round(r.ace * 100)}٪، ضمن المقرر ${Math.round(r.under * 100)}٪، سقوط ${r.wet}، بلا طريق ${r.dead} ${r.dead ? JSON.stringify(r.ex) : ''} (${r.nodes} مكان، ${r.sec} ث)`); } next(); }); next(); })));
  if (process.env.OUT) require('fs').writeFileSync(process.env.OUT, JSON.stringify(res.sort((a, b) => (a.w + a.hole).localeCompare(b.w + b.hole))));
  console.log(bad ? `\n${bad} حفرة فيها مشكلة` : '\nكل شيء سليم', n ? `(${n} ضربة)` : '', Math.round((Date.now() - t) / 1000) + ' ث'); process.exit(bad ? 1 : 0);
})();
