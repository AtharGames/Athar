// وضع الفرق ولعبة سريعة بلا مشهد. node khabsa/tests/teams.test.js [مرات]
const fs = require('fs'), path = require('path'), A = require('assert'), D = path.join(__dirname, '..') + '/'; global.window = global; global.self = global; global.Core = require(D + 'core.js'); global.addEventListener = () => {}; global.matchMedia = () => ({ matches: false }); global.Live = { track: () => ({ push() {}, at: () => null }) }; global.W3 = { ok: () => false }; global.Cast = { svg: () => '' }; global.Snd = { play() {} };
for (const f of ['realm', 'farm', 'imam', 'places', 'habsha', 'thalj', 'wagha']) (0, eval)(fs.readFileSync(D + 'worlds/' + f + '.js', 'utf8'));
const C = Core, K = +process.argv[2] || 6, [T0, T1] = C.TEAM;
const mk = (n, t = (i) => i % 2) => Object.fromEntries([...Array(n)].map((_, i) => ['bot0000' + i, { n: 'ل' + i, av: '00', j: C.withSide(1000 + i, t(i)), on: true, b: true }]));
const f = (o, n, t, d) => ({ f: { o, n, t, d } });
['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7'].forEach((id) => C.reg({ id, name: id, sub: '', done: (x) => !!(x && x.f), rank: (s, a) => { const l = C.actOf(s), v = (i) => (a && a[i] && a[i].f ? a[i].f.n : 0), ord = l.slice().sort((x, y) => v(y) - v(x)); return { ord, place: Object.fromEntries(l.map((i) => [i, l.filter((k) => v(k) > v(i)).length])), ok: Object.fromEntries(l.map((i) => [i, v(i) > 0])), n: Object.fromEntries(l.map((i) => [i, v(i)])) }; } }));

// لعبة سريعة: خمس ألعاب مختلفة من البذرة، بلا عوالم، وتتبدل في المباراة التالية
{ const seen = new Set(); for (let q = 0; q < 60; q++) { const of = (gm) => [0, 1, 2, 3, 4].map((r) => C.gameAt({ seed: 's' + q, gm, r, gs: 'five' })), a = of(1); A.equal(new Set(a).size, 5); A(a.every((g) => !C.list[g].world)); A.deepEqual(a, of(1)); if (of(2).join() !== a.join()) seen.add(q); a.forEach((g) => seen.add(g)); } A(['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7'].every((g) => seen.has(g))); A([...seen].filter((x) => typeof x === 'number').length > 50); }
// الفريق في كسر وقت الدخول، ومن بلا فريق يوزَّع بالتناوب
{ A.equal(C.flag({ j: C.withSide(1766500000123, 0) }), 0); A.equal(C.flag({ j: C.withSide(C.withSide(1766500000123, 0), 1) }), 1); A.equal(C.flag({ j: 1766500000123 }), -1); A.equal(Math.floor(C.withSide(1766500000123.5, 0)), 1766500000123);
  A.deepEqual(C.sides({ a: { j: 1 }, b: { j: 2 }, c: { j: 3 } }), { a: 0, b: 1, c: 0 }); }
// الخوي والخصم من الحالة وحدها، والوضع الفردي كما كان
{ const s = { act: 'a,b|c' }, o = { act: 'a,b,c' }; A(C.vs(s) && !C.vs(o)); A(C.mate(s, 'a', 'b') && !C.mate(s, 'a', 'c') && !C.mate(s, 'a', 'a')); A(C.foe(s, 'a', 'c') && !C.foe(s, 'a', 'b')); A(!C.mate(o, 'a', 'b') && C.foe(o, 'a', 'b')); A.deepEqual(C.actOf(s), ['a', 'b', 'c']); A.equal(C.side(o, 'a'), -1);
  A.deepEqual(C.sum(s, () => 3), [6, 6]); const l = [{ id: 'b', x: 1, vx: 4, vz: 4 }, { id: 'c', x: 2, vx: 4, vz: 4 }], k = C.kin(s, 'a', l); A(k[0].m && k[0].vx === 0 && !k[1].m && k[1].vx === 4); A.equal(C.kin(o, 'a', l), l); }
// النقاط: الجولة بنقطة والأخيرة بنقطتين، والتعادل للاثنين، ولا دفعة ولا مواجهة
for (const n of [2, 3, 5, 8]) { const p = mk(n); let s = C.start(C.lobby('bot00000', 3, 0, 'k' + n, 'q1,q2,vs'), p, 0, true), log = [], g = 0; const win = [0, 1, -1];
  while (s.ph !== 'end') { A(++g < 40); const a = {}; if (s.ph === 'play') { A.equal(s.act.split('|').length, 2); C.actOf(s).forEach((i) => { A.equal(C.side(s, i), C.sides(p)[i]); a[i] = f(1, win[s.r] < 0 ? 5 : C.side(s, i) === win[s.r] ? 9 : 2, 100, 0); }); } s = C.next(s, p, a, g); A(!s.duel); if (s.ph === 'show') log.push([s.res.gain[T0], s.res.gain[T1]]); }
  A.deepEqual(log, [[1, 0], [0, 1], [2, 2]]); A.equal(s.sc[T0], 3); A.equal(s.sc[T1], 3); A.equal(s.win.split(',').length, n, 'تعادل كامل'); }
// تعادل المجموع: يفوز من كسب الجولة الأخيرة
{ const p = mk(4), a = { [T0]: 4, [T1]: 4 }; A.equal(C.champs(a, { [T0]: 2, [T1]: 0 }, p), 'bot00000,bot00002'); A.equal(C.champs({ [T0]: 4, [T1]: 5 }, {}, p), 'bot00001,bot00003'); }
// فريق خرج كله: تنتظر الجولة، وتكمل إذا رجع واحد منه
{ const p = mk(4); let s = C.start(C.lobby('bot00000', 3, 0, 'w', 'q1,vs'), p, 0, true); p.bot00001.on = p.bot00003.on = false; s = C.next(s, p, {}, 1); A.equal(s.ph, 'wait'); A(!C.ready(s, p, {})); p.bot00003.on = true; A(C.ready(s, p, {})); s = C.next(s, p, {}, 2); A.equal(s.ph, 'play'); A.equal(s.act, 'bot00000,bot00002|bot00003'); }
// البقاء: الباقي بألف، ومن خرج بقدر ما صمد
{ const s = { act: 'a,b|c,d' }, v = C.stand(s, { a: f(1, 0, 0, 0), b: f(0, 0, 5000, 0), c: f(0, 0, 9000, 0), d: f(0, 0, 1000, 0) }, true, 10000); A.deepEqual(v, [1050, 100]); A.deepEqual(C.left(v), [1, 0]); }

// حبشة وثلج مويه ووغى: جولات كاملة بآليين فريقين. الأدوار تتبادل، ولا أحد يمسك أو يضرب خويه، والأجهزة تتفق
const Tb = [], real = Date.now; let clock = 0, hits = 0; Date.now = () => clock;
for (const g of ['habsha', 'thalj', 'wagha']) for (const n of [2, 3, 4, 6, 8, 10]) { const G = C.list[g], W0 = G.T; let sh = [0, 0], jail = 0, free = 0, over = 0, kos = 0, cs = [];
  for (let q = 0; q < K; q++) { const p = mk(n); let s = C.start(C.lobby('bot00000', 2, 0, 'z' + q, g + ',vs'), p, 0, true); s = C.next(s, p, {}, 0); s.r = q % 2; s.t0 = 0; clock = 1e6; const t0 = clock, a = {}, w = {}, mem = {}, d = s.d;
    const c = { s, p, a, get w() { return w; }, me: null, tv: true, now: () => clock - t0, boss: () => true, nm: (i) => i, onTimeout() {}, live(i, m) { (a[i] = a[i] || {}).m = m; return true; }, put(i, k, v) { const o = a[i] = a[i] || {}; if (k.startsWith('s/')) { (o.s = o.s || {})[+k.slice(2)] = v; } else o[k] = v; }, share(i, e) { if (w[i]) return Promise.resolve(false); w[i] = Object.assign({}, e); return Promise.resolve(true); } }, box = { innerHTML: '', isConnected: true, querySelector: () => box };
    if (g === 'wagha') { const X = W0.engine(c); X.ids.forEach((i) => A(X.M.free(...W0.start(s, i).slice(0, 2), .5), 'بداية مسدودة'));
      for (let t = 0; t < W0.TIME + 700; t += 50) { clock = t0 + t; X.sync(); if (t % 200 === 0) X.ids.forEach((i) => X.drive(i, mem[i] = mem[i] || {})); X.tick({ x: 0, y: 0 }, t); }
      X.ids.forEach((i) => Object.values((a[i] && a[i].s) || {}).forEach((e) => { if (e.k === 1) { hits++; A(C.foe(s, i, X.ids[e.j]), 'ضرب خويه'); } })); kos += C.actOf(s).reduce((m, i) => m + a[i].f.n, 0); const v = G.vs.score(s, a, true, d); sh[0] += v[0]; sh[1] += v[1]; if (v[0] !== v[1]) over++; continue; }
    Realm.play(c, box, W0.R); const X = Realm.cur, first = X.ids.filter((i) => (g === 'habsha' ? X.st.cop : X.st.ice)[i]); A.equal(new Set(first.map((i) => C.side(s, i))).size, 1, 'الصائدون من فريق واحد'); const T = C.side(s, first[0]); A.equal(T, (s.r + 1) % 2); A.equal(first.length, C.actOf(s).filter((i) => C.side(s, i) === T).length);
    for (let t = 0; t < d + 400 && !X.ids.every((i) => a[i] && a[i].f); t += 200) { clock = t0 + t; X.sync(); X.ids.forEach((i) => { if (!(a[i] && a[i].f)) X.drive(i, t >= d - 400); }); }
    const L = Object.values(w), z = W0.replay(s, L), r = G.rank(s, a), v = G.vs.score(s, a, true, d); A.equal(JSON.stringify(z.n), JSON.stringify(X.st.n), 'الأجهزة تختلف'); A.equal(r.ord.length, n); A.equal(v[0] + v[1], 10); L.forEach((e) => { if (e.z === 3) { free++; A(C.mate(s, e.id, e.to), 'فكّه خصم'); } else if (e.to && e.id !== e.to && g === 'habsha') A(C.foe(s, e.id, e.to)); });
    if (g === 'habsha') { X.ids.forEach((i) => A(first.includes(i) === !!X.st.cop[i], 'تبدّل دور لاعب داخل الجولة')); jail += Object.keys(X.st.jail).length; }
    sh[0] += v[T]; sh[1] += v[1 - T]; cs.push(v[T]); if (X.st.over) over++; Realm.stop(); }
  Tb.push([G.name, n, g === 'wagha' ? `طيحات ${(sh[0] / K).toFixed(1)} ضد ${(sh[1] / K).toFixed(1)}` : `الصائدون ${cs.join(' ')} من 10`, g === 'wagha' ? `حُسمت ${over}/${K}` : `انتهت مبكرًا ${over}/${K}`, g === 'habsha' ? `محبوس ${(jail / K).toFixed(1)}، فكّ ${(free / K).toFixed(1)}` : '']); }
Date.now = real; A(hits > 200); console.table(Tb); console.log('نجح');
