/* أعلام الدول | محاكاة مباريات كاملة بقواعد اللعبة نفسها (../rules.js)
     node aalam/tests/sim.js            ٥٠٠ مباراة لكل تشكيلة، وخلاصة
     node aalam/tests/sim.js 5000       عدد آخر
   كل فريق يعرف بعض الأعلام: السهل نحو ٩٠٪، والمتوسط ٦٠٪، والصعب ٣٠٪، تزيد وتنقص بحسب الفريق والعلم.
   يختار أغلى علم يعرفه (بحسب صعوبته، فالنقاط مخفية)، وإن لم يعرف شيئًا خمّن. */
'use strict';
const R = require('../rules.js'), N = +process.argv[2] || 500, pc = (x) => (x * 100).toFixed(1) + '٪';
function rng(s) { return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const gauss = (r) => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(6.2832 * r()), sig = (x) => 1 / (1 + Math.exp(-x)), BASE = { 1: 2.4, 2: 0.45, 3: -0.95 };
const best = (s) => { const m = Math.max(...s); return s.map((v, i) => (v === m ? i : -1)).filter((i) => i >= 0); };
function game(n, teams, r, twins) {
  const G = R.create({ teams: Array.from({ length: teams }, (_, i) => ({ name: 'ف' + i, color: '#000' })), n, twins, rnd: r });
  const skill = G.teams.map(() => gauss(r) * 0.45), hard = G.flags.map(() => gauss(r) * 0.6), know = G.teams.map((_, t) => G.flags.map((f, i) => r() < sig(BASE[f.lv] + skill[t] + hard[i]))), snap = [], turns = Array(teams).fill(0);
  let guard = 0; while (!G.over && guard++ < 2000) {
    const t = G.turn, o = R.open(G), k = o.filter((i) => know[t][i]); turns[t]++; let i, ok;
    if (k.length) { const top = Math.max(...k.map((q) => G.flags[q].lv)), l = k.filter((q) => G.flags[q].lv === (r() < 0.75 ? top : G.flags[k[0]].lv)); i = l[Math.floor(r() * l.length)] ?? k[0]; ok = r() < 0.96; }
    else { const fresh = o.filter((q) => !G.flags[q].miss.includes(t)), l = fresh.length ? fresh : o; i = l[Math.floor(r() * l.length)]; ok = r() < 0.07; }
    R.pick(G, i); R.judge(G, ok); snap.push(G.teams.map((x) => x.score)); R.next(G);
  }
  if (guard >= 2000) throw new Error('مباراة لا تنتهي'); return { G, snap, turns };
}
let seed = 1; const all = { first: 0, even: 0, mid: 0, late: 0, n: 0 };
console.log('التشكيلة'.padEnd(20), 'نصيب كل مقعد من الفوز (المتوقع)'.padEnd(54), 'متصدر النصف', 'متصدر آخر ٣ أدوار', 'تعادل', 'أدوار', 'دقائق', 'انطوى', 'آخر الجفاف');
for (const twins of [false, true]) for (const n of twins ? [12, 24] : R.SIZES) for (let t = 2; t <= 6; t++) {
  const w = Array(t).fill(0); let mid = 0, late = 0, tie = 0, T = 0, T95 = [], down = 0, tail = 0;
  for (let k = 0; k < N; k++) {
    const { G, snap } = game(n, t, rng(seed++), twins), f = snap[snap.length - 1], b = best(f), at = (q) => { const h = best(snap[Math.max(0, q)]); return h.filter((i) => b.includes(i)).length / h.length; };
    b.forEach((i) => { w[i] += 1 / b.length / N; }); if (b.length > 1) tie += 1 / N; mid += at(Math.floor(snap.length / 2) - 1) / N; late += at(snap.length - 4) / N; T += snap.length / N; T95.push(snap.length); down += G.flags.filter((x) => x.st === 'down').length / N;
    let q = snap.length - 1; while (q > 0 && String(snap[q]) === String(snap[q - 1])) q--; tail += (snap.length - 1 - q) / N;
  }
  T95.sort((a, b) => a - b); all.first += w[0]; all.even += 1 / t; all.mid += mid; all.late += late; all.n++;
  console.log(`${twins ? 'متشابهة' : ''} ${n} علمًا، ${t} فرق`.padEnd(20), `${w.map(pc).join(' ')} (${pc(1 / t)})`.padEnd(54), pc(mid).padStart(8), pc(late).padStart(12), pc(tie).padStart(10), String(Math.round(T)).padStart(5), `${(T * 21 / 60).toFixed(0)} (${(T95[Math.floor(N * 0.95)] * 21 / 60).toFixed(0)})`.padStart(9), down.toFixed(1).padStart(5), tail.toFixed(1).padStart(6));
}
console.log(`\nأول فريق: ${pc(all.first / all.n)} مقابل ${pc(all.even / all.n)} لو تساوت الحظوظ تمامًا. متصدر النصف يفوز ${pc(all.mid / all.n)}، والمتصدر قبل آخر ثلاثة أدوار ${pc(all.late / all.n)}`);
