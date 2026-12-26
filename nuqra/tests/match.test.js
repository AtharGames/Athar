/* نُقرة | فحص القواعد: node nuqra/tests/match.test.js
   السجل نفسه يعطي النتيجة نفسها مهما تأخرت الضربات أو تبدّل ترتيب وصولها، وكل خيارات الإعدادات تنتهي */
'use strict';
const { hole, rng, WORLDS } = require('./lab.js'), M = require('../js/match.js'), P = require('../js/sim.js'); let bad = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) bad++; };
const IDS = Array.from({ length: 8 }, (_, i) => 'pl' + i);
// يلعب حفرة كاملة بضربات عشوائية معقولة، ويرجع السجل
function live(C, o, r, late = 0) {
  const H = new M.Hole(C, o), n = {}, wait = {}; let T = 0; const pend = []; o.order.forEach((p) => { n[p] = 0; });
  while (H.G.ph !== 'over' && T < 60 * 60 * 40) { T += 4; H.to(T); while (pend.length && pend[0].at <= T) H.add(pend.shift().e);
    o.order.forEach((p, i) => { if (!H.can(i) || (wait[p] || 0) > T) return; const b = H.sim.balls[i], c = C.cup, x = b.m ? b.x : C.tee[0], y = b.m ? b.y : C.tee[1], a = Math.atan2(c[1] - y, c[0] - x) / P.TAU * 16384 + (r() - 0.5) * 2600, d = Math.hypot(c[0] - x, c[1] - y); const e = { p, n: n[p]++, t: T, a: ((Math.round(a) % 16384) + 16384) % 16384, w: Math.min(1000, Math.round(230 + d * 55 + r() * 260)) }; wait[p] = T + 60 + late; if (late) { pend.push({ at: T + Math.floor(r() * late), e }); pend.sort((q, w) => q.at - w.at); } else H.add(e); }); }
  return H;
}
const worlds = WORLDS.ids(); let games = 0, same = 0, late = 0, lsame = 0, ends = 0, t0 = Date.now();
for (const w of worlds) WORLDS.get(w).holes.forEach((_, i) => { const C = hole(w, i); for (const mode of ['turn', 'all']) for (const nP of [1, 2, 3, 8]) { const r = rng(i * 77 + nP + (mode === 'all' ? 5 : 0)), o = { order: IDS.slice(0, nP), mode, time: [15, 30, 45, 60, 0][(i + nP) % 5], cap: [6, 8, 10, 0][(i + nP) % 4], sab: nP % 2 ? 1 : 0 }; const A = live(C, o, r); games++; if (A.G.ph === 'over') ends++; const T = A.sim.tick;
  // إعادة السجل كاملًا دفعة واحدة (لاعب رجع بعد انقطاع)
  const B = new M.Hole(C, o); A.log.forEach((e) => B.add(e)); B.to(T); if (B.hash() === A.hash()) same++; else if (bad < 3) console.log('  اختلاف إعادة', w, i + 1, mode, nP, A.hash(), B.hash());
  // وصول متأخر وبترتيب مختلف (شبكات بطيئة)
  if (nP > 1) { late++; const D = new M.Hole(C, o), ev = A.log.map((e) => ({ e, at: e.t + Math.floor(r() * 90) })).sort((x, y) => x.at - y.at); ev.forEach(({ e, at }) => { D.to(Math.max(D.sim.tick, at)); D.add(e); }); D.to(T); if (D.hash() === A.hash()) lsame++; else if (bad < 3) console.log('  اختلاف تأخر', w, i + 1, mode, nP, A.hash(), D.hash()); } } });
ok(ends === games, `${games} حفرة كاملة بكل الأعداد والخيارات انتهت كلها (${ends})`); ok(same === games, `من انقطع ورجع يجد الحال نفسها: ${same} من ${games}`); ok(lsame === late, `ضربات متأخرة حتى ثانية ونصف وبترتيب مختلف، والنتيجة نفسها: ${lsame} من ${late}`);
{ // كل لاعب يرى حالات مختلفة من العالم، ولا يعلق على حالة واحدة
  const C = hole(worlds[0], 0); let fine = true; for (let nP = 1; nP <= 8; nP++) { const o = { order: IDS.slice(0, nP), mode: 'turn', time: 15, cap: 0, sab: 0 }, H = new M.Hole(C, o), seen = {}; for (let k = 0; k < nP * 6; k++) { const i = H.G.cur; (seen[i] = seen[i] || []).push(H.sim.S.k); const u = H.upcoming(), T = H.sim.tick + 8; H.to(T); H.add({ p: IDS[i], n: k, t: T, a: 0, w: 120 }); H.to(T + 2); let g = 0; while ((H.G.ph !== 'aim' || H.G.last >= 0) && g++ < 4000) H.to(H.sim.tick + 1); if (H.sim.S.k !== u) { fine = false; console.log('  المعاينة لا تطابق ما حدث', nP, k); } } if (C.K > 1 && Object.values(seen).some((l) => new Set(l).size < 2)) { fine = false; console.log('  لاعب علق على حالة', nP, JSON.stringify(seen)); } } ok(fine, 'من 1 إلى 8 لاعبين: كل لاعب يرى الحالات كلها، والمعاينة تطابق ما يحدث بعد الضربة'); }
{ // المهلة، والحد، والغائب
  const C = hole(worlds[0], 0); let H = new M.Hole(C, { order: ['a', 'b'], mode: 'turn', time: 15, cap: 6, sab: 1 }); H.to(15 * 60 + 200); ok(H.G.str[0] === 1 && H.G.cur === 1, 'انتهت المهلة: ضربة على صاحبها وينتقل الدور'); H.to(60 * 60 * 6); ok(H.G.ph === 'over' && H.score(0) === 7, 'من لا يضرب أبدًا يخرج عند الحد: ' + H.score(0));
  H = new M.Hole(C, { order: ['a', 'b'], mode: 'turn', time: 0, cap: 0, sab: 1 }); H.add({ k: 'away', p: 'a', n: 0, t: 30, on: 0 }); H.to(400); ok(H.G.cur === 1 && H.G.str[0] === 0, 'الغائب يُتخطى بلا ضربة'); H.add({ k: 'away', p: 'a', n: 1, t: 420, on: 1 }); H.to(460); H.add({ p: 'b', n: 0, t: 470, a: 4096, w: 300 }); H.to(1200); ok(H.G.cur === 0, 'رجع فرجع دوره'); }
{ // التخريب
  const C = hole(worlds[0], 0), H = new M.Hole(C, { order: ['a', 'b'], mode: 'turn', time: 30, cap: 8, sab: 1 }); H.to(10); H.add({ p: 'a', n: 0, t: 10, a: 4096, w: 330 }); H.to(700); const x = H.sim.balls[0], y0 = x.y; ok(H.sim.balls[1].m === 1 && H.G.cur === 1, 'كرة صاحب الدور تظهر عند البداية'); H.add({ p: 'b', n: 0, t: 700, a: Math.round(Math.atan2(x.y - H.sim.balls[1].y, x.x - H.sim.balls[1].x) / P.TAU * 16384 + 16384) % 16384, w: 520 }); H.to(1300); ok(H.sim.balls[0].y > y0 + 0.3 && H.G.str[0] === 1, `صدمته فأبعدته ${(H.sim.balls[0].y - y0).toFixed(2)} بلا ضربة عليه`);
  const N = new M.Hole(C, { order: ['a', 'b'], mode: 'turn', time: 30, cap: 8, sab: 0 }); H.log.forEach((e) => N.add(e)); N.to(1300); ok(Math.abs(N.sim.balls[0].y - y0) < 1e-9, 'والتخريب موقوف: تمر من خلاله'); }
{ const r = M.rank(['a', 'b', 'c'], { a: [2, 3], b: [3, 2], c: [4, 4] }, { a: [3], b: [2] }); ok(r.order[0] === 'b' && r.place.a === 2 && r.place.c === 3, 'التعادل تحسمه الحفرة الفاصلة'); ok(M.leaders(['a', 'b', 'c'], { a: [2, 3], b: [3, 2], c: [4, 4] }).length === 2, 'المتعادلان على الأول يلعبانها'); }
console.log(bad ? `\n${bad} مشكلة` : '\nالقواعد سليمة', Math.round((Date.now() - t0) / 1000) + ' ث'); process.exit(bad ? 1 : 0);
