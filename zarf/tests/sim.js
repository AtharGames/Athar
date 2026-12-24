/* الظرف السري | محاكاة مباريات كاملة بقواعد اللعبة نفسها (../rules.js)
     node zarf/tests/sim.js            ٥٠٠ مباراة لكل تشكيلة، وخلاصة
     node zarf/tests/sim.js 5000       عدد آخر
   تقيس: أفضلية ترتيب الدور، ومتى تُحسم المباراة، وهل ينفع شور المشاور، ونسبة صدقه ودلالة حركاته. */
'use strict';
const R = require('../rules.js'), N = +process.argv[2] || 500, pc = (x) => (x * 100).toFixed(1) + '٪';
// عشوائي ثابت حتى تُعاد النتيجة نفسها
function rng(s) { return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const top = (G, not = -1) => G.teams.map((t, i) => i).filter((i) => i !== not).sort((a, b) => G.teams[b].score - G.teams[a].score)[0];

// أساليب: mix يتبع الشور غالبًا، follow يتبعه دائمًا، take ياخذ دائمًا، coin عشوائي، sharp ينتبه للحركات بعد أن يرى ما يكفي
function choose(G, how, r, seen) {
  const me = G.turn, foe = r() < 0.7 ? top(G, me) : (me + 1 + Math.floor(r() * (G.teams.length - 1))) % G.teams.length;
  let take = !G.say || G.say.dir === 'take';
  if (how === 'take') take = true; if (how === 'coin') take = r() < 0.5;
  if (how === 'mix' && r() < 0.2) take = !take;
  if (how === 'sharp' && G.say) { const q = seen[G.say.tell || '-'], s = (q.sly + 1) / (q.n + 3), bad = 0.35 * (take ? s : 1 - s), ok = 0.65 * (take ? 1 - s : s); take = ok >= bad; }
  return take ? me : foe;
}
function game(n, teams, hows, r) {
  const G = R.create({ teams: Array.from({ length: teams }, (_, i) => ({ name: 'ف' + i, color: '#000' })), n, rnd: r }), lead = [], seen = {}; [...R.TELLS, '-'].forEach((k) => { seen[k] = { n: 0, sly: 0 }; });
  const start = hows.length > 1 ? Math.floor(r() * teams) : 0;
  while (!G.over) {
    const shut = G.env.map((e, i) => (e.open ? -1 : i)).filter((i) => i >= 0); R.pick(G, shut[Math.floor(r() * shut.length)], { lines: { take: 20, give: 20 }, rnd: r });
    R.decide(G, choose(G, hows[(G.turn + start) % hows.length], r, seen)); const t = G.say.tell || '-', L = R.open(G); if (L.sly !== null) { seen[t].n++; if (L.sly) seen[t].sly++; }
    if (G.phase === 'swap') { const b = top(G, G.to); R.swap(G, G.teams[b].score > G.teams[G.to].score ? b : -1); }
    R.next(G); if (G.turn === 0) lead.push(G.teams.map((x) => x.score));
  }
  return { G, lead, seen, start };
}
const best = (s) => { const m = Math.max(...s); return s.map((v, i) => (v === m ? i : -1)).filter((i) => i >= 0); };

let seed = 1; const all = { first: 0, even: 0, mid: 0, late: 0, last: 0, n: 0, tie: 0, gap: 0 }, tell = {}; let honest = 0, sly = 0;
console.log('التشكيلة            نصيب كل مقعد من الفوز (المتوقع)                فاز متصدر النصف  فاز متصدر ما قبل الأخيرة  تعادل  فارق الأول والثاني');
for (const n of R.SIZES) for (let t = 2; t <= 6; t++) {
  const w = Array(t).fill(0); let mid = 0, late = 0, tie = 0, gap = 0, neg = 0;
  for (let k = 0; k < N; k++) {
    const { G, lead } = game(n, t, ['mix'], rng(seed++)), f = lead[lead.length - 1], b = best(f), h = best(lead[Math.max(0, Math.ceil(lead.length / 2) - 1)]), l = best(lead[Math.max(0, lead.length - 2)]);
    b.forEach((i) => { w[i] += 1 / b.length; }); if (b.length > 1) tie++; mid += h.filter((i) => b.includes(i)).length / h.length; late += l.filter((i) => b.includes(i)).length / l.length; const s = f.slice().sort((x, y) => y - x); gap += s[0] - s[1]; neg += f.filter((x) => x < 0).length / t;
    honest += G.stat.honest; sly += G.stat.sly;
  }
  all.first += w[0] / N; all.even += 1 / t; all.mid += mid / N; all.late += late / N; all.n++; all.tie += tie / N;
  console.log(`${String(n).padStart(2)} ظرف، ${t} فرق، ${String(R.roundsFor(n, t)).padStart(2)} أدوار  ${w.map((x) => pc(x / N)).join(' ')} (${pc(1 / t)})`.padEnd(78), pc(mid / N).padStart(7), pc(late / N).padStart(14), pc(tie / N).padStart(14), String(Math.round(gap / N)).padStart(8), '  تحت الصفر', pc(neg / N));
}
console.log(`\nأول فريق: ${pc(all.first / all.n)} مقابل ${pc(all.even / all.n)} لو كان الحظ متساويًا تمامًا. متصدر النصف يفوز ${pc(all.mid / all.n)}، ومتصدر ما قبل الجولة الأخيرة ${pc(all.late / all.n)}`);
console.log(`المشاور: صدق ${pc(honest / (honest + sly))} وناور ${pc(sly / (honest + sly))}`);

// هل ينفع الانتباه؟ أربعة أساليب في مباراة واحدة بأماكن تتبدل
const H = ['sharp', 'follow', 'take', 'coin'], win = Object.fromEntries(H.map((h) => [h, 0])), pts = Object.fromEntries(H.map((h) => [h, 0])), M = N * 6;
for (let k = 0; k < M; k++) { const { G, start } = game(24, 4, H, rng(9e5 + k)), f = G.teams.map((x) => x.score), b = best(f); f.forEach((v, i) => { pts[H[(i + start) % 4]] += v / M; }); b.forEach((i) => { win[H[(i + start) % 4]] += 1 / b.length / M; }); }
if (process.argv[3]) console.log(pts);
console.log('الأساليب (٢٤ ظرفًا، ٤ فرق): ', H.map((h) => `${{ sharp: 'ينتبه للحركات', follow: 'يتبع الشور', take: 'ياخذ دائمًا', coin: 'عشوائي' }[h]} ${pc(win[h])}`).join('، '));
// دلالة الحركات بحسب درجتها
const D = { strong: [0, 0], mid: [0, 0], weak: [0, 0], none: [0, 0] };
for (let k = 0; k < N * 4; k++) { const G = R.create({ teams: [{}, {}], n: 24, rnd: rng(5e6 + k) }); G.env.forEach((e) => { const d = e.tell ? Object.keys(G.tells).find((q) => G.tells[q] === e.tell) : 'none'; D[d][0]++; if (e.lie) D[d][1]++; }); }
const tot = Object.values(D).reduce((a, x) => a + x[0], 0); console.log('الحركات: ', Object.entries(D).map(([k, [a, b]]) => `${{ strong: 'القوية', mid: 'المتوسطة', weak: 'الخفيفة', none: 'بلا حركة' }[k]} تظهر ${pc(a / tot)} ومعها مناورة ${pc(b / a)}`).join('، '));
