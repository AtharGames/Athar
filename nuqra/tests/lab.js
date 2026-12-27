/* =========================================================
   نُقرة | مختبر الحفر (Node وgcc، بلا متصفح)
   node nuqra/tests/lab.js random [عالم|all] [عدد]   ضربات عشوائية لكل حالة: لا اختراق ولا ضياع ولا حبس
   node nuqra/tests/lab.js bot [عالم|all] [جولات]    لاعب آلي: ينهي كل حفرة ضمن المقرر، ودرجة الصعوبة، والآمن والخطر
   node nuqra/tests/lab.js one <عالم> <رقم>          حفرة واحدة، الفحصان معًا
   node nuqra/tests/lab.js same                      نسخة المتصفح ونسخة المختبر متطابقتان بت ببت (وثماني كرات معًا)
   ========================================================= */
'use strict';
const P = require('../js/sim.js'), Course = require('../js/course.js'), { Native, flat } = require('./native.js'), fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto'), { Sim, R, TPS } = P;
const WORLDS = require('../js/worlds.js');
const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const cache = {}; const hole = (w, i) => cache[w + i] || (cache[w + i] = Course.compile(WORLDS.get(w).holes[i]));
const wrap = (a) => ((Math.round(a) % 16384) + 16384) % 16384, teeOf = (C) => { const T = [C.tee[0], C.tee[1], C.tee[2] + R]; return { p: T, safe: T, on: -1 }; };
const BAD = (C, b) => (b === 1 ? 'اختراق جدار' : b === 2 ? 'لا تسكن' : b === 3 ? 'انغراس' : 'اختراق ' + C.movers[b - 10].name);

// نفس الضربة في نسخة المتصفح (js/sim.js)
function shoot(C, o) {
  const s = new Sim(C, { log: false }); s.tick = o.t0 || 0; s.S = { k: o.k || 0, from: o.k || 0, t0: -9999 }; s.mv.forEach((q, i) => { q.set = -1; P.pose(C.movers[i], s.tick, s.S, q.m); q.p.set(q.m); });
  s.add(); const b = s.balls[0]; let from = o.from; if (o.on >= 0) { const m = s.mv[o.on].m, l = o.lp; from = [m[0] * l[0] + m[1] * l[1] + m[2] * l[2] + m[9], m[3] * l[0] + m[4] * l[1] + m[5] * l[2] + m[10], m[6] * l[0] + m[7] * l[1] + m[8] * l[2] + m[11]]; b.on = o.on; }
  if (from) { b.m = 1; [b.x, b.y, b.z] = from; [b.sx, b.sy, b.sz] = o.safe || from; b.rest = P.REST; } s.strike(0, o.a, o.pw); let n = 0, shifted = false;
  for (;;) { s.step(); n++; if (b.m === 2 || n > 40 * TPS) break; if (s.quiet()) { if (!shifted && o.after !== false && C.K > 1) { shifted = true; s.shift((s.S.k + 1) % C.K); continue; } break; } }
  return { s, b, n, in: b.m === 2, p: [b.x, b.y, b.z] };
}

/* ---------- ضربات عشوائية ---------- */
async function random(w, i, N) {
  const C = hole(w, i), X = new Native(C), out = { hole: i + 1, id: C.id, n: 0, bad: {}, in: 0, wet: 0, long: 0, ex: [] }, r = rng(7 + i * 131);
  // الكرة التي وقفت بعد ضربة في حالة تبدأ ضربتها التالية من الحالة التي بعدها، كما في اللعب
  const pools = Array.from({ length: C.K }, () => [{ p: null }]), left = Array(C.K).fill(N), T = trail(C), all = T ? [...C.way.flat().map((q) => [q[0], q[1], (q[2] || 0) + R + 0.004]).map((q) => ({ p: q, safe: [C.tee[0], C.tee[1], C.tee[2] + R] })), ...T.seeds] : []; // في الحفر الطويلة تبدأ أربع ضربات من كل عشر من نقاط الطريق كله، فيُفحص المكان الأخير كما تُفحص البداية
  const seeds = Array.from({ length: C.K }, () => []); // نضع الكرة ونلمسها لمسة: ما كان داخل برج أو جبل يسقط أو يخترق فيُترك
  if (all.length) for (let k = 0; k < C.K; k++) for (const q of await X.batch(all.map((z) => ({ from: z.p, safe: z.safe, k, t0: 600, a: 0, pw: 60, watch: true })))) if (!q.bad && !q.wet && !q.in && q.on < 0) seeds[(k + 1) % C.K].push({ p: q.p, safe: q.safe });
  while (left.some((n) => n > 0)) for (let k = 0; k < C.K; k++) { if (left[k] <= 0) continue; const pool = pools[k], next = pools[(k + 1) % C.K], m = Math.min(left[k], pool.length < 60 ? 100 : 500); left[k] -= m;
    const shots = Array.from({ length: m }, () => { const L = seeds[k].length && r() < 0.4 ? seeds[k] : pool, f = L[Math.floor(r() * L.length)]; return { from: f.p, safe: f.safe, k, t0: Math.floor(r() * 2400), a: Math.floor(r() * 16384), pw: Math.floor(120 + r() * 881), watch: true }; }); const res = await X.batch(shots);
    res.forEach((q, j) => { out.n++; if (q.in) out.in++; if (q.wet) out.wet++; if (q.n > out.long) out.long = q.n; if (q.bad) { const t = BAD(C, q.bad); out.bad[t] = (out.bad[t] || 0) + 1; if (out.ex.length < 6) out.ex.push([t, shots[j]]); } else if (!q.in && q.on < 0) { if (next.length < 300) next.push({ p: q.p, safe: q.safe }); else next[Math.floor(r() * 300)] = { p: q.p, safe: q.safe }; } }); }
  X.close(); return out;
}

/* ---------- خريطة القيم: أقل ضربات من كل مكان وكل حالة ---------- */
const CELL = 0.5, PWR = (d, g) => { const v = Math.sqrt(3.7 * d) * g + 0.3; return Math.max(90, Math.min(1000, Math.round(1000 * (-0.4 + Math.sqrt(0.16 + 2.4 * v / P.POW)) / 1.2))); };
/* الرحلة الطويلة: لا نفتّش كل متر من المسار. نعرف كم بقي على المكان الأخير، ونفتّش المكان الأخير كاملًا */
function trail(C) {
  if (!C.len) return null; const P2 = C.way[0], n = C.pre, L = [0]; const hop = (i) => C.gates.some((g) => g.out && Math.hypot(g.x - P2[i - 1][0], g.y - P2[i - 1][1]) < 0.9 && Math.hypot(g.out[0] - P2[i][0], g.out[1] - P2[i][1]) < 1.4); // قفزة النفق ليست طريقًا يُمشى
  for (let i = 1; i < P2.length; i++) L.push(L[i - 1] + (hop(i) ? 0 : Math.hypot(P2[i][0] - P2[i - 1][0], P2[i][1] - P2[i - 1][1])));
  const d = C.def.door || [0, -1], f = C.def.face || [0, 1], z = (C.def.dz || 0) + R, at = (v, u) => [d[0] + f[0] * v + f[1] * u, d[1] + f[1] * v - f[0] * u, z];
  // نصوّب إلى نقطة أمامنا على الطريق بثلاثة أمتار، أو إلى فم النفق إن كان قبلها
  const ahead = (i, u, p) => { let left = 3, a = P2[i - 1], b = P2[i], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, q = [x, y], dx = b[0] - a[0], dy = b[1] - a[1]; for (let k = i; k < P2.length && left > 0; k++) { if (k > i && hop(k)) break; const e = P2[k], l = Math.hypot(e[0] - q[0], e[1] - q[1]); if (l < 1e-6) continue; dx = (e[0] - q[0]) / l; dy = (e[1] - q[1]) / l; const g = Math.min(l, left); q = [q[0] + dx * g, q[1] + dy * g]; left -= g; } return Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.7 ? Math.atan2(q[1] - p[1], q[0] - p[0]) : Math.atan2(dy, dx); };
  const where = (p) => { if (p[0] > 45) return { pre: false, left: 0, dir: null }; let m = 1e9, o = null; for (let i = 1; i < P2.length; i++) { if (hop(i)) continue; const a = P2[i - 1], b = P2[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = Math.hypot(a[0] + dx * u - p[0], a[1] + dy * u - p[1], ((a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * u - p[2]) * 1.3); if (q < m) { m = q; o = [i, u]; } } const [i, u] = o; return { pre: i <= n - 1, left: Math.max(0, L[n - 1] - L[i - 1] - (L[i] - L[i - 1]) * u), dir: ahead(i, u, p) / P.TAU * 16384 }; };
  return { where, seeds: [at(1, 0), at(2.4, 0), at(1.6, 0.6), at(1.6, -0.6)].map((p) => ({ p, safe: p, on: -1 })) };
}
const FAN = [0, 1.5, 3, 4.5, 6, 8, 10, 13, 16, 20, 24, 28, 32, 36, 40, 45, 50, 60, 75, 100]; // زوايا التفتيش حول اتجاه الطريق
async function solve(C, X, o = {}) {
  const K = C.K, live = C.movers.some((m) => m.live) || C.winds.some((q) => P.isLive(q.on)), nodes = new Map(), list = [], A = o.angles || (live ? 30 : 40), PW = o.powers || (live ? [260, 400, 540, 700, 900] : [230, 330, 440, 550, 670, 800, 940]), ph = live ? (o.phases || 4) : 1, per = 1 + Math.max(0, ...C.movers.map((m) => Math.max(...[m.rot, m.by, m.orb && m.orb.a].map((v) => (v && v.per) || 0))));
  const key = (z) => { const p = z.on >= 0 ? z.lp : z.p; return (z.on >= 0 ? 'm' + z.on + ',' : '') + Math.floor(p[0] / CELL) + ',' + Math.floor(p[1] / CELL) + ',' + Math.round(p[2] / 0.4); }, add = (z) => { const q = key(z); let n = nodes.get(q); if (!n) { n = { id: list.length, z: { p: z.p, safe: z.safe, on: z.on, lp: z.lp }, act: [] }; nodes.set(q, n); list.push(n); } return n.id; };
  add(teeOf(C)); (o.seeds || []).forEach(add); const cup = C.cup, max = o.max || 520;
  for (let q = 0; q < list.length && q < max;) { const wave = list.slice(q, Math.min(max, q + 24)), shots = [], tag = []; q += wave.length;
    for (const n of wave) for (let k = 0; k < K; k++) { n.act[k] = []; const np = n.z.p; const dir = Math.atan2(cup[1] - np[1], cup[0] - np[0]) / P.TAU * 16384, dist = Math.hypot(cup[0] - np[0], cup[1] - np[1]); const put = (a, pw) => { for (let h = 0; h < ph; h++) { shots.push({ from: np, safe: n.z.safe, on: n.z.on, lp: n.z.lp, k, t0: Math.floor(h * per / ph) + 600, a: wrap(a), pw }); tag.push([n, k]); } }; for (let a = 0; a < A; a++) for (const pw of PW) put(a * 16384 / A, pw); for (let d = -3; d <= 3; d++) for (const g of dist < 8 ? [1.05, 1.25, 1.6] : [1.05, 1.2]) put(dir + d * 45, PWR(dist, g)); }
    (await X.batch(shots)).forEach((z, j) => { if (z.bad) return; const s = shots[j]; tag[j][0].act[tag[j][1]].push([s.a, s.pw, s.t0, z.in ? -1 : add(z), z.wet]); }); }
  const V = list.map(() => new Float64Array(K).fill(99)); for (let it = 0; it < 80; it++) { let ch = 0; for (let q = 0; q < list.length; q++) for (let k = 0; k < K; k++) { const act = list[q].act[k]; if (!act) continue; let b = V[q][k]; for (const a of act) { const v = 1 + (a[3] < 0 ? 0 : V[a[3]][(k + 1) % K]); if (v < b) b = v; } if (b < V[q][k]) { V[q][k] = b; ch++; } } if (!ch) break; }
  const M = { C, X, list, V, nodes, key, per, live }; if (o.noisy !== false) await noisy(M); return M;
}
/* الحفرة الطويلة: المكان الأخير يُحل مرة واحدة كما لو كان وحده ويُحفظ، فتعديل الرحلة لا يعيد حسابه */
async function solveTrip(C, X) {
  const T = trail(C); if (!T) return solve(C, X); const def = Object.assign({}, C.def); delete def.pre; const C0 = Course.compile(def), dir = path.join(os.tmpdir(), 'nqbot'), f = path.join(dir, crypto.createHash('md5').update(Buffer.from(flat(C0).buffer)).digest('hex') + '.json'), k0 = C.movers.length - C0.movers.length; let S;
  if (fs.existsSync(f)) S = JSON.parse(fs.readFileSync(f)); else {
    const X0 = new Native(C0), m = await solve(C0, X0, { seeds: T.seeds }); X0.close(); const near = (n, k) => (n.act[k] || []).map((a) => [1 + (a[3] < 0 ? 0 : m.V[a[3]][(k + 1) % C.K]) + (a[4] ? 0.4 : 0), a]).sort((x, y) => x[0] - y[0]).slice(0, 44).map((x) => x[1]);
    S = { list: m.list.map((n) => ({ z: n.z, act: n.act.length ? Array.from({ length: C.K }, (_, k) => near(n, k)) : [] })), V: m.V.map((v) => [...v]), N: m.N.map((v) => [...v]), Q: m.Q.map((q) => q.map((l) => (l || []).map((c) => ({ a: c.a, q: c.q })))) }; fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(f, JSON.stringify(S));
  }
  const nodes = new Map(), live = C.movers.some((m) => m.live) || C.winds.some((q) => P.isLive(q.on)), key = (z) => { const p = z.on >= 0 ? z.lp : z.p; return (z.on >= 0 ? 'm' + z.on + ',' : '') + Math.floor(p[0] / CELL) + ',' + Math.floor(p[1] / CELL) + ',' + Math.round(p[2] / 0.4); }; S.list.forEach((n, i) => { n.id = i; if (n.z.on >= 0) n.z.on += k0; nodes.set(key(n.z), n); });
  const M = { C, X, list: S.list, V: S.V, N: S.N, Q: S.Q, nodes, key, live, T, per: 1 }, L = T.seeds.map((z) => nodes.get(key(z)).id), mean = (v) => v.reduce((a, b) => a + b, 0) / C.K; M.entry = Math.min(...L.map((i) => mean(M.N[i]))); M.entryV = Math.min(...L.map((i) => Math.min(...M.V[i]))); return M;
}
/* قيمة كل مكان للاعب يخطئ: نجرّب أفضل الضربات مع خطأ إنسان، ثم نحل المتوقع بالتكرار */
async function noisy(M, o = {}) {
  const { C, X, list, V, nodes, key, live } = M, K = C.K, r = rng(11), m = o.m || 10, top = o.top || 9, shots = [], tag = [], Q = list.map(() => []);
  list.forEach((n, q) => { for (let k = 0; k < K; k++) { const act = n.act[k]; if (!act) continue; const b = act.map((a) => [1 + (a[3] < 0 ? 0 : V[a[3]][(k + 1) % K]) + (a[4] ? 0.4 : 0), a]).sort((x, y) => x[0] - y[0]), pick = []; for (const x of b) { if (pick.length >= top) break; if (pick.every((y) => Math.abs(y[1][0] - x[1][0]) > 200 || Math.abs(y[1][1] - x[1][1]) > 60)) pick.push(x); } Q[q][k] = pick.map((x) => ({ a: x[1], z: [] })); Q[q][k].forEach((c) => { for (let j = 0; j < m; j++) { shots.push({ from: n.z.p, safe: n.z.safe, on: n.z.on, lp: n.z.lp, k, t0: Math.max(0, Math.round(c.a[2] + (live ? gauss(r) * SKILL.t : 0))), a: wrap(c.a[0] + gauss(r) * SKILL.a), pw: Math.max(60, Math.min(1000, Math.round(c.a[1] * (1 + gauss(r) * SKILL.p)))) }); tag.push(c); } }); } });
  for (let i = 0; i < shots.length; i += 4000) (await X.batch(shots.slice(i, i + 4000))).forEach((z, j) => { const n = z.in ? null : nodes.get(key(z)); tag[i + j].z.push([z.in ? -1 : n ? n.id : -2, z.wet ? 0.35 : 0]); });
  const N = list.map(() => new Float64Array(K).fill(9)); for (let it = 0; it < 120; it++) { let ch = 0; for (let q = 0; q < list.length; q++) for (let k = 0; k < K; k++) { const l = Q[q][k]; if (!l) continue; let b = 12; for (const c of l) { let s = 0; for (const [id, w] of c.z) s += 1 + w + (id === -1 ? 0 : id === -2 ? 3 : Math.min(11, N[id][(k + 1) % K])); c.q = s / c.z.length; if (c.q < b) b = c.q; } if (Math.abs(b - N[q][k]) > 1e-3) ch++; N[q][k] = b; } if (!ch) break; } M.N = N; M.Q = Q;
}

/* ---------- لاعب آلي يخطئ كإنسان ---------- */
const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185 * r());
const SKILL = { a: 1.5 / 360 * 16384, p: 0.05, t: 7 }; // انحراف الزاوية (درجة ونصف)، والقوة (5%)، والتوقيت (عُشر ثانية)
async function play(M, runs, seed, o = {}) {
  const { C, X, V, nodes, key, live } = M, r = rng(seed), K = C.K, LIM = 12, memo = new Map(), sk = o.skill || SKILL, tail = [];
  const value = (z, k) => { if (z.in) return 0; const n = nodes.get(key(z)), dx = Math.hypot(z.p[0] - C.cup[0], z.p[1] - C.cup[1]); if (M.T) { const w = M.T.where(z.p); if (w.pre) return M.entry + 1 + w.left * 0.022; } let v = n ? (M.N ? M.N[n.id][k] : V[n.id][k]) : 99; if (M.N && n && !n.act.length) v = 2 + dx * 0.25; if (v > 90) v = 2 + dx * 0.25; return v + Math.min(0.9, dx * 0.05) + (dx < 0.6 ? -0.25 : 0); };
  const id = (st, k) => key(st) + '|' + k + '|' + (st.lp || st.p).map((v) => (Math.round(v * 5) / 5).toFixed(1)).join();
  // تقييم مرشحين لعدة أماكن دفعة واحدة: متوسط m محاولات فيها خطأ إنسان
  const judge = async (rows, m) => { const shots = []; rows.forEach(([st, k, a, pw, t0]) => { for (let j = 0; j < m; j++) shots.push({ from: st.p, safe: st.safe, on: st.on, lp: st.lp, k, t0: Math.max(0, Math.round(t0 + (live ? gauss(r) * sk.t : 0))), a: wrap(a + gauss(r) * sk.a), pw: Math.max(60, Math.min(1000, Math.round(pw * (1 + gauss(r) * sk.p)))) }); }); const z = await X.batch(shots); return rows.map((row, i) => { let s = 0, f = 0, back = 0; const o = row[0].p; for (let j = 0; j < m; j++) { const q = z[i * m + j]; s += 1 + (q.wet ? 0.35 : 0); f += q.wet ? 1 : 0; if (q.wet && Math.hypot(q.p[0] - o[0], q.p[1] - o[1]) < 0.6) back++; else s += value(q, (row[1] + 1) % K); } return [back === m ? 14 : s / (m - back), ...row, f / m]; }); }; // من سقط رجع إلى مكانه، فالمتوقع يُقسم على فرصة النجاة
  const think = async (need) => { // need: [[st, k]] → يملأ memo
    let rows = []; need.forEach(([st, k], g) => { const n = nodes.get(key(st)), base = []; if (n && n.act[k]) for (const a of n.act[k]) base.push([1 + (a[3] < 0 ? 0 : V[a[3]][(k + 1) % K]) + (a[4] ? 0.4 : 0), a[0], a[1], a[2]]); if (n && M.Q && M.Q[n.id][k]) for (const c of M.Q[n.id][k]) base.push([c.q - 2, c.a[0], c.a[1], c.a[2]]); base.sort((x, y) => x[0] - y[0]); const from = st.p, dir = Math.atan2(C.cup[1] - from[1], C.cup[0] - from[0]) / P.TAU * 16384, dist = Math.hypot(C.cup[0] - from[0], C.cup[1] - from[1]), sd = base.slice(0, 40).map((x) => x.slice(1)); for (const q of [1.1, 1.3, 1.6]) for (const d of [-90, 0, 90]) sd.push([dir + d, PWR(dist, q), 600]); const w = M.T && M.T.where(from); if (w && w.pre) { sd.length = 0; for (const d of FAN) for (const s of d ? [-1, 1] : [1]) for (const p of [330, 470, 610, 750, 880, 1000]) for (const t of live ? [600, 690] : [600]) sd.push([w.dir + s * d * 45.5, p, t]); } else if (!base.length) for (let a = 0; a < 32; a++) for (const p of [250, 450, 700]) sd.push([a * 512, p, 600]); sd.forEach(([a, p, t]) => rows.push([st, k, a, p, t, g])); });
    const pickTop = (R2, n) => { const by = need.map(() => []); R2.forEach((x) => by[x[6]].push(x)); return by.map((l) => l.sort((x, y) => x[0] - y[0]).slice(0, n)); };
    const top = pickTop(await judge(rows, 6), 6); rows = []; top.forEach((l, g) => l.forEach(([, st, k, a, p, t]) => { for (const da of [-70, 0, 70]) for (const dp of [0.94, 1, 1.07]) for (const dt of live ? [0, 14] : [0]) rows.push([st, k, a + da, Math.min(1000, p * dp), t + dt, g]); }));
    const fin = pickTop(await judge(rows, 12), 1); fin.forEach((l, g) => { memo.set(id(...need[g]), l[0]); });
  };
  let run = Array.from({ length: runs }, () => ({ st: teeOf(C), k: 0, n: 0, wet: 0, risk: 0 })); const done = [];
  while (run.length) { const need = new Map(); run.forEach((u) => { const q = id(u.st, u.k); if (!memo.has(q)) need.set(q, [u.st, u.k]); }); if (need.size) await think([...need.values()]);
    const shots = run.map((u) => { const g = memo.get(id(u.st, u.k)); u.risk = Math.max(u.risk, g[7]); return { from: u.st.p, safe: u.st.safe, on: u.st.on, lp: u.st.lp, k: u.k, t0: Math.max(0, Math.round(g[5] + (live ? gauss(r) * sk.t : 0))), a: wrap(g[3] + gauss(r) * sk.a), pw: Math.max(60, Math.min(1000, Math.round(g[4] * (1 + gauss(r) * sk.p)))) }; }), z = await X.batch(shots);
    run = run.filter((u, i) => { u.n++; if (process.env.TR && M.T) { const w0 = M.T.where(shots[i].from), w1 = M.T.where(z[i].p), at = (w, p) => w.pre ? w.left.toFixed(0) : 'م(' + p.slice(0, 2).map((e) => e.toFixed(1)).join(',') + ')'; (u.tr = u.tr || []).push(`${at(w0, shots[i].from)}→${z[i].in ? 'دخلت' : at(w1, z[i].p)}${z[i].wet ? '~' : ''}`); } u.wet += z[i].wet; u.k = (u.k + 1) % K; if (z[i].in || u.n >= LIM) { u.in = z[i].in; done.push(u); return false; } u.st = { p: z[i].p, safe: z[i].safe, on: z[i].on, lp: z[i].lp }; return true; }); }
  if (process.env.TR) done.slice(0, +process.env.TR).forEach((u) => console.log('   ', u.n, (u.tr || []).join('  '))); // TR=12: مسار أول 12 جولة (ما بقي من الطريق، وم = المكان الأخير، و~ سقوط)
  const s = done.map((u) => (u.in ? u.n : LIM)), mean = s.reduce((a, b) => a + b, 0) / s.length; return { mean, ace: s.filter((x) => x === 1).length / s.length, par: s.filter((x) => x <= C.par).length / s.length, wet: done.reduce((a, u) => a + u.wet, 0) / done.length, max: Math.max(...s), first: memo.get(id(teeOf(C), 0)) };
}
/* الآمن والخطر من ضربة البداية: أفضل ضربة شبه مضمونة، وأفضل ضربة جريئة */
async function routes(M) {
  const { C, X, V, nodes, key, list, live, T } = M, r = rng(5), K = C.K, st = teeOf(C), base = T ? FAN.flatMap((d) => (d ? [-1, 1] : [1]).flatMap((q) => [400, 550, 700, 850, 1000].flatMap((pw) => (live ? [600, 700, 800] : [600]).map((t) => [0, wrap(T.where(st.p).dir + q * d * 45.5), pw, t])))) : list[0].act[0].map((a) => [1 + (a[3] < 0 ? 0 : V[a[3]][1 % K]), ...a]).sort((x, y) => x[0] - y[0]), m = 24, take = T ? base : [...base.slice(0, 60), ...base.filter((x, i) => i >= 60 && i % 9 === 0).slice(0, 40)];
  const shots = []; take.forEach((x) => { for (let j = 0; j < m; j++) shots.push({ from: st.p, safe: st.safe, k: 0, t0: Math.max(0, Math.round(x[3] + (live ? gauss(r) * SKILL.t : 0))), a: wrap(x[1] + gauss(r) * SKILL.a), pw: Math.max(60, Math.min(1000, Math.round(x[2] * (1 + gauss(r) * SKILL.p)))) }); }); const z = await X.batch(shots);
  const rows = take.map((x, i) => { let lo = 99, s = 0, w = 0, g = 0; const v = []; for (let j = 0; j < m; j++) { const q = z[i * m + j], n = q.in ? null : nodes.get(key(q)), w2 = T && T.where(q.p), t = 1 + (q.in ? 0 : w2 && w2.pre ? M.entryV + 1 + w2.left * 0.01 : n && V[n.id][1 % K] < 90 ? V[n.id][1 % K] : 3) + (q.wet ? 0.5 : 0); v.push(t); s += t; if (q.wet) w++; } lo = Math.min(...v); g = v.filter((t) => t <= lo).length / m; return { best: lo, mean: s / m, wet: w / m, hit: g, sd: Math.sqrt(v.reduce((a, t) => a + (t - s / m) ** 2, 0) / m), a: x[1], pw: x[2], t0: x[3] }; });
  const safe = rows.filter((x) => x.wet <= 0.05).sort((x, y) => x.mean + x.sd - y.mean - y.sd)[0] || rows.slice().sort((x, y) => x.wet - y.wet)[0], bold = rows.filter((x) => x.best < safe.best + 0.01 && (x.wet > 0.08 || x.sd > safe.sd + 0.12)).sort((x, y) => x.best - y.best || y.hit - x.hit)[0] || null; return { safe, bold };
}
async function bot(w, i, runs = 200) {
  const C = hole(w, i), X = new Native(C), t0 = Date.now(), M = await solveTrip(C, X), dead = []; M.list.forEach((n, q) => { if (n.act.length) for (let k = 0; k < C.K; k++) if (M.V[q][k] > 90) dead.push([n.z.p.map((v) => +v.toFixed(2)), k]); });
  // ثلاث مرات مستقلة (كل مرة يفكّر من جديد)، فلا يتعلق المتوسط بقرار واحد
  const L3 = []; for (const sd of [99, 377, 1201]) L3.push(await play(M, Math.ceil(runs / 3), sd + i)); const av = (k) => L3.reduce((a, x) => a + x[k], 0) / 3, r = { mean: av('mean'), ace: av('ace'), par: av('par'), wet: av('wet') }, q = await routes(M), f = (x) => x && { best: +x.best.toFixed(1), hit: +x.hit.toFixed(2), wet: +x.wet.toFixed(2), mean: +x.mean.toFixed(2) }; X.close();
  return { hole: i + 1, id: C.id, name: C.def.name, par: C.par, best: M.T ? +Math.min(q.safe.best, q.bold ? q.bold.best : 99).toFixed(1) : M.V[0][0], exp: M.T ? +M.entry.toFixed(2) : M.N ? +M.N[0][0].toFixed(2) : 0, mean: +r.mean.toFixed(2), ace: +r.ace.toFixed(3), under: +r.par.toFixed(2), wet: +r.wet.toFixed(2), dead: dead.length, ex: dead.slice(0, 4), nodes: M.list.length, safe: f(q.safe), bold: f(q.bold), sec: Math.round((Date.now() - t0) / 1000) };
}
async function same() { // نسختان مستقلتان من المترجم والمعالج تعطيان النتيجة نفسها حرفيًا
  const F = (x) => Buffer.from(Float64Array.from(x).buffer).toString('hex'); let n = 0, bad = 0; const r = rng(3);
  for (const w of ['gym', ...WORLDS.ids()]) for (let i = 0; i < WORLDS.get(w).holes.length; i++) { const C = hole(w, i), X = new Native(C), shots = Array.from({ length: 60 }, () => ({ k: Math.floor(r() * C.K), t0: Math.floor(r() * 2000), a: Math.floor(r() * 16384), pw: Math.floor(200 + r() * 800) })), z = await X.batch(shots); shots.forEach((s, j) => { const q = shoot(C, s); n++; if (F(q.p) !== F(z[j].p) || q.n !== z[j].n) { bad++; if (bad < 4) console.log('✗', w, i + 1, s, q.p, z[j].p, q.n, z[j].n); } });
    for (const clock of [0, 420]) { const hits = []; for (let t = 0; t < 1500; t += 7 + Math.floor(r() * 30)) hits.push([t, Math.floor(r() * 8), Math.floor(r() * 16384), Math.floor(200 + r() * 800)]); const S = new Sim(C, { clock, log: false }); for (let j = 0; j < 8; j++) S.add(); let j = 0; for (let t = 0; t < 2400; t++) { while (j < hits.length && hits[j][0] === t) { S.strike(hits[j][1], hits[j][2], hits[j][3]); j++; } S.step(); } const a = S.balls.flatMap((b) => [b.m, b.x, b.y, b.z]), b = [...await X.many(clock, 8, 2400, hits)]; n++; if (F(a) !== F(b)) { bad++; console.log('✗ ثماني كرات', w, i + 1, clock); } } X.close(); }
  console.log(bad ? `✗ ${bad} اختلاف من ${n}` : `✓ ${n} تجربة متطابقة بت ببت بين المتصفح ونسخة C`); return bad;
}
module.exports = { hole, shoot, random, solve, solveTrip, play, routes, bot, rng, gauss, SKILL, P, Course, WORLDS, Native };

if (require.main === module) (async () => {
  const [cmd, w, x] = process.argv.slice(2), t = Date.now(); let bad = 0, n = 0; const res = [];
  if (cmd === 'same') process.exit((await same()) ? 1 : 0);
  const list = []; if (cmd === 'one') list.push([w, x - 1]); else for (const id of w && w !== 'all' ? [w] : WORLDS.ids()) WORLDS.get(id).holes.forEach((h, i) => list.push([id, i]));
  if (process.env.H) { const L = process.env.H.split(',').map(Number); for (let q = list.length - 1; q >= 0; q--) if (!L.includes(list[q][1] + 1)) list.splice(q, 1); } // H=3,6 لحفر بعينها
  for (const [id, i] of list) {
    if (cmd !== 'bot') { const r = await random(id, i, +(cmd === 'one' ? 2000 : x || 2000)), e = Object.entries(r.bad); if (e.length) bad++; n += r.n; console.log((e.length ? '✗ ' : '✓ ') + `${id} ${r.hole} ${r.id}: ${r.n} ضربة عشوائية، دخلت ${r.in}، سقطت ${r.wet}، أطولها ${Math.round(r.long / 60)} ث`, e.map(([k, v]) => k + '×' + v).join('، ')); if (process.env.V) r.ex.forEach((q) => console.log('   ', q[0], JSON.stringify(q[1]))); }
    if (cmd !== 'random') { const r = await bot(id, i, +(cmd === 'one' ? 200 : x || 200)), ok = r.mean <= r.par + 0.05 && !r.dead && r.best <= r.par && r.bold; if (!ok) bad++; res.push(Object.assign({ w: id }, r)); const S = (q) => (q ? `أفضل ${q.best} (${Math.round(q.hit * 100)}٪) متوسط ${q.mean} سقوط ${Math.round(q.wet * 100)}٪` : 'لا يوجد'); console.log((ok ? '✓ ' : '✗ ') + `${id} ${r.hole} ${r.id}: المقرر ${r.par}، الأمثل ${r.best}، المتوقع ${r.exp}، متوسط الآلي ${r.mean}، ضربة واحدة ${Math.round(r.ace * 100)}٪، ضمن المقرر ${Math.round(r.under * 100)}٪، سقوط ${r.wet} | آمن: ${S(r.safe)} | خطر: ${S(r.bold)} | بلا طريق ${r.dead}${r.dead ? ' ' + JSON.stringify(r.ex) : ''} (${r.nodes} مكان، ${r.sec} ث)`); }
  }
  if (process.env.OUT) { const fs = require('fs'); let old = []; try { old = JSON.parse(fs.readFileSync(process.env.OUT)); } catch { /* أول مرة */ } const k = (q) => q.w + q.hole; fs.writeFileSync(process.env.OUT, JSON.stringify([...old.filter((q) => !res.some((r) => k(r) === k(q))), ...res], null, 1)); }
  console.log(bad ? `\n${bad} فيها مشكلة` : '\nكل شيء سليم', n ? `(${n} ضربة)` : '', Math.round((Date.now() - t) / 1000) + ' ث'); process.exit(bad ? 1 : 0);
})();
