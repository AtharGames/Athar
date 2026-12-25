/* كشتة القروم | محاكاة مباريات كاملة بقواعد اللعبة نفسها (../rules.js)
     node kashta/tests/sim.js            ٥٠٠ مباراة لكل تشكيلة، وخلاصة
     node kashta/tests/sim.js 1000       عدد آخر
   أربعة أساليب شراء: مواشي فقط، وأغراض فقط، وتوازن، والأغلى دائمًا.
   كل فريق يحسب نقاط الشراء وما يتوقعه من تقييم أبو صالح وثقل السعر على ميزانيته، مع تردد عشوائي يشبه الناس.
   نصف الفرق ينتبه لتلميح الأمنية، ونصفها عنده عين خبيرة في زين الإبل. */
'use strict';
const R = require('../rules.js'), N = +process.argv[2] || 500, pc = (x) => (x * 100).toFixed(1).padStart(5) + '٪';
function rng(s) { return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const gauss = (r) => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(6.2832 * r()), STY = ['مواشي', 'أغراض', 'توازن', 'الأغلى'], WEIGH = [0.09, 0, 0.12], NOISE = 20;
const blind = { safra: { d: 6 }, shala: { d: 6 }, malha: { d: 6 }, wadha: { d: 6 } };
function choose(G, p, r) {
  const t = G.teams[G.turn], left = R.TURNS - G.round; let l = R.open(G).map((i) => R.BY[i]);
  if (p.s === 0) l = l.filter((x) => x.k === 's'); if (p.s === 1) l = l.filter((x) => x.k === 'g'); if (!l.length) return null;
  if (p.s === 3) { const m = Math.max(...l.map((x) => x.p)); l = l.filter((x) => x.p === m); return l[Math.floor(r() * l.length)]; }
  const base = R.evaluate(t.items, p.A, p.Z, 200).total, lam = Math.max(0, Math.min(0.32, WEIGH[p.s] * Math.pow(375 / Math.max(60, t.money / left), 2.2)));
  let best = null, bv = -12; for (const x of l) { const v = x.v + 0.85 * (R.evaluate([...t.items, x.id], p.A, p.Z, 200).total - base) - lam * x.p + gauss(r) * NOISE; if (v > bv) { bv = v; best = x; } } return best;
}
function game(st, r) {
  const G = R.create({ teams: st.map((s) => ({ name: STY[s], color: '#000' })), rnd: r }), A = R.ask(G.req), P = st.map((s) => ({ s, A: r() < 0.5 ? A : { ...A, wish: { f: () => false } }, Z: r() < 0.5 ? G.zain : blind })), snap = []; let guard = 0;
  while (G.phase === 'pick' && guard++ < 200) { const x = choose(G, P[G.turn], r); if (x && !R.buy(G, x.id)) throw new Error('شراء مرفوض'); const rd = G.round; R.next(G); if (G.round !== rd) snap.push(G.teams.map((t) => t.score)); }
  if (guard >= 200) throw new Error('مباراة لا تنتهي'); while (snap.length < R.TURNS) snap.push(G.teams.map((t) => t.score));
  G.teams.forEach((t, i) => { G.j.r[i] = R.judgeOf(G, i); if (t.money < 0 || R.sum(G.j.r[i]) > 250) throw new Error('حساب خارج الحدود'); const w = R.reasons(t.items, G.req, G.zain, t.money); R.BANDS.forEach((b) => { if (!w[b.id].ok && !w[b.id].no) throw new Error('بند بلا سبب: ' + b.id); }); });
  return { a: G.teams.map((t) => t.score), e: G.j.r, f: G.teams.map((_, i) => R.total(G, i)), snap, G };
}
const best = (l) => { const m = Math.max(...l); return l.map((v, i) => (v === m ? i : -1)).filter((i) => i >= 0); }, some = (a, b) => a.some((i) => b.includes(i)), zainy = (t) => t.items.some((i) => R.BY[i].br === 'zain');
let seed = 7;
{ const w = [0, 0, 0, 0], av = STY.map(() => [0, 0, 0, 0]);
  for (let k = 0; k < N; k++) { const r = rng(seed++), st = R.shuffle([0, 1, 2, 3], r), g = game(st, r), b = best(g.f); b.forEach((i) => { w[st[i]] += 1 / b.length; }); st.forEach((s, i) => { const o = av[s]; o[0] += g.a[i]; o[1] += R.sum(g.e[i]); o[2] += g.G.teams[i].money; o[3] += g.G.teams[i].items.length; }); }
  console.log('الأساليب الأربعة معًا:', STY.map((s, i) => `${s} ${pc(w[i] / N)}`).join('  ')); STY.forEach((s, i) => console.log('  ' + s.padEnd(8), 'شراء', (av[i][0] / N).toFixed(0), ' تقييم', (av[i][1] / N).toFixed(0), ' باقي', (av[i][2] / N).toFixed(0), ' قطع', (av[i][3] / N).toFixed(1))); }
{ const c = [0, 0], d = [0, 0], z = [0, 0], o = [0, 0]; let gap = 0, h = 0, l2 = 0, lo = 999, hi = 0;
  for (let k = 0; k < N; k++) { const r = rng(seed++), g = game([2, 2, 2, 2], r), b = best(g.f), a = best(g.a), s = g.a.slice().sort((x, y) => y - x), f = g.f.slice().sort((x, y) => y - x), q = s[0] - s[1], fl = !some(a, b); if (q <= 30) { c[1]++; c[0] += fl; } if (q > 80) { d[1]++; d[0] += fl; } gap += (f[0] - f[1]) / N; h += some(best(g.snap[3]), b) / N; l2 += some(best(g.snap[6]), b) / N; g.G.teams.forEach((t, i) => { const e = R.sum(g.e[i]); lo = Math.min(lo, e); hi = Math.max(hi, e); const v = zainy(t) ? z : o; v[1]++; if (b.includes(i)) v[0] += 1 / b.length; }); }
  console.log(`كل الفرق متوازنة: التقييم يقلب المتقاربة (٣٠ فأقل) ${pc(c[0] / c[1])}، والمحسومة (فوق ٨٠) ${d[0]} من ${d[1]}`); console.log(`  من عنده مزيونة فاز ${pc(z[0] / z[1])}، ومن غيرها ${pc(o[0] / o[1])} | الفارق النهائي ${gap.toFixed(0)} | متصدر نصف الشراء فاز ${pc(h)}، وقبل آخر جولة ${pc(l2)} | التقييم من ${lo} إلى ${hi}`); }
if (process.argv[3] !== 'quick') {
  [0, 1, 3].forEach((s) => { let w = 0; for (let k = 0; k < N; k++) { const r = rng(seed++), st = k % 2 ? [s, 2] : [2, s], b = best(game(st, r).f); b.forEach((i) => { if (st[i] === 2) w += 1 / b.length; }); } console.log(`التوازن ضد ${STY[s]}:`, pc(w / N)); });
  for (let T = 2; T <= 6; T++) { const w = Array(T).fill(0); let tie = 0; for (let k = 0; k < N; k++) { const r = rng(seed++), b = best(game(Array(T).fill(2), r).f); if (b.length > 1) tie++; b.forEach((i) => { w[i] += 1 / b.length; }); } console.log(`المقاعد، ${T} فرق:`, w.map((x) => pc(x / N)).join(' '), `(العدل ${pc(1 / T)})`, `تعادل ${pc(tie / N)}`); }
}
