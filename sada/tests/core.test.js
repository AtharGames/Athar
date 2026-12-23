/* اختبار القواعد والمطابقة: node sada/tests/core.test.js */
const C = require('../core.js'), M = require('../match.js'), D = require('./demo.js'), A = require('assert');
const Q = (id) => D.find((q) => q.id === id), P = (n, x) => Array.from({ length: n }, (_, i) => x + (i + 1));
const mk = (o = {}) => C.game(C.create({ teams: [{ name: 'أ', players: P(o.a || 3, 'أ') }, { name: 'ب', players: P(o.b || 2, 'ب') }], rare: o.rare, deal: { rounds: ['d-days', 'd-summer', 'd-bored', 'd-cut'], tie: 'd-tense', spare: ['d-ice', 'd-car', 'd-phone'] } }));
const q = (g) => Q(g.s.qs[g.s.round]), go = (g, ...a) => { let e; for (const x of a) e = g.do(typeof x === 'number' ? { type: 'answer', rank: x } : x, q(g)); return e; };
const show = { type: 'show' }, buzz = (team) => ({ type: 'buzz', team }), play = { type: 'choose', play: true }, pass = { type: 'choose', play: false }, next = { type: 'next' };
let n = 0; const T = (name, f) => { f(); n++; console.log('✓ ' + name); };

T('عدد الإجابات ٧ ثم ٦ ثم ٥ ثم ٤، والمضاعفات ١ ١ ٢ ٣', () => { A.deepEqual(C.COUNTS, [7, 6, 5, 4]); A.deepEqual(C.MULT, [1, 1, 2, 3]); A.equal(C.board(Q('d-car'), 3).length, 4); });
T('المواجهة: الجواب الأول يحسمها فورًا', () => { const g = mk(); go(g, show, buzz(1), 0); A.equal(g.s.phase, 'choose'); A.equal(g.s.face.win, 1); });
T('المواجهة: الخصم يأخذها بجواب أعلى', () => { const g = mk(); go(g, show, buzz(0), 3); A.equal(g.s.phase, 'faceB'); go(g, 1); A.equal(g.s.face.win, 1); A.equal(g.s.bank, 14 + 19); });
T('المواجهة: جواب الخصم الأقل لا يأخذها', () => { const g = mk(); go(g, show, buzz(0), 2, 5); A.equal(g.s.face.win, 0); });
T('المواجهة: الأول أخطأ والثاني أصاب', () => { const g = mk(); go(g, show, buzz(0), -1, 6); A.equal(g.s.face.win, 1); A.equal(g.s.strikes, 0); });
T('المواجهة: أخطأ الاثنان فيطلع غيرهما', () => { const g = mk(); go(g, show, buzz(0), -1, -1); A.equal(g.s.phase, 'face'); A.equal(C.player(g.s, 0), 'أ2'); A.equal(C.player(g.s, 1), 'ب2'); });
T('التمرير ينقل اللعب للخصم', () => { const g = mk(); go(g, show, buzz(0), 0, pass); A.equal(g.s.control, 1); A.equal(g.s.phase, 'play'); });
T('الدور يمر على اللاعبين واحدًا واحدًا ويرجع للأول', () => { const g = mk(); go(g, show, buzz(0), 0, play); A.equal(C.player(g.s, 0), 'أ2'); go(g, 1); A.equal(C.player(g.s, 0), 'أ3'); go(g, -1); A.equal(C.player(g.s, 0), 'أ1'); });
T('ثلاثة أخطاء ثم سرقة ناجحة تأخذ نقاط الجولة', () => { const g = mk(); go(g, show, buzz(0), 0, play, 1, -1, -1, -1); A.equal(g.s.phase, 'steal'); go(g, 2); A.deepEqual(g.s.scores, [0, 22 + 19 + 17]); A.equal(g.s.won.how, 'steal'); });
T('سرقة خاطئة تُبقي النقاط للفريق الأول', () => { const g = mk(); go(g, show, buzz(0), 0, play, 1, -1, -1, -1); const e = go(g, -1); A.deepEqual(g.s.scores, [41, 0]); A.deepEqual(e.find((x) => x.type === 'rest').order, [6, 5, 4, 3, 2]); });
T('كشف اللوحة كاملة يكسب الجولة بلا سرقة', () => { const g = mk(); go(g, show, buzz(0), 0, play, 1, 2, 3, 4, 5, 6); A.equal(g.s.phase, 'over'); A.equal(g.s.scores[0], 100); });
T('المضاعفة والثلاثية', () => { const g = mk(); const r = () => go(g, show, buzz(0), 0, play, -1, -1, -1, -1, next); r(); r(); A.equal(g.s.scores[0], 22 + 24); r(); A.equal(g.s.scores[0], 46 + 54 * 2); r(); A.equal(g.s.scores[0], 154 + 60 * 3); A.equal(g.s.phase, 'end'); A.equal(g.s.winner, 0); });
T('الجواب المكشوف لا يُحسب خطأ ولا يغيّر الدور', () => { const g = mk(); go(g, show, buzz(0), 0, play); const b = JSON.stringify(g.s), e = go(g, 0); A.equal(e[0].type, 'dup'); A.equal(JSON.stringify(g.s), b); });
T('الصوت النادر يمحو خطأ واحدًا فقط عند تفعيله', () => { let g = mk({ rare: true }); go(g, show, buzz(0), 0, play, -1, -1, 6); A.equal(g.s.strikes, 1); g = mk(); go(g, show, buzz(0), 0, play, -1, -1, 6); A.equal(g.s.strikes, 2); g = mk({ rare: true }); go(g, show, buzz(0), 0, play, 6); A.equal(g.s.strikes, 0); });
const toTie = (g) => { for (let i = 0; i < 4; i++) go(g, show, buzz(0), 0, play, -1, -1, -1, -1, ...(i === 3 ? [] : [next])); g.do({ type: 'adjust', d: [0, g.s.scores[0]] }); go(g, next); };
T('التعادل: سؤال مواجهة واحد يحسم بلا نقاط', () => { const g = mk(); toTie(g); A.equal(g.s.round, C.TIE); A.equal(g.s.phase, 'ready'); const b = g.s.scores.slice(); go(g, show, buzz(1), 2, 1); A.equal(g.s.winner, 0); A.equal(g.s.phase, 'over'); A.deepEqual(g.s.scores, b); go(g, next); A.equal(g.s.phase, 'end'); });
T('التعادل: الجواب الأول يحسم فورًا، وخطأ الاثنين يعيد المواجهة', () => { const g = mk(); toTie(g); go(g, show, buzz(0), -1, -1); A.equal(g.s.phase, 'face'); go(g, buzz(1), 0); A.equal(g.s.winner, 1); });
T('التراجع يرجع خطوة بخطوة حتى البداية', () => { const g = mk(), first = JSON.stringify(g.s); go(g, show, buzz(0), 0, play, 1, -1, -1, -1); const b = JSON.stringify(g.s); go(g, 2); g.undo(); A.equal(JSON.stringify(g.s), b); while (g.undo()); A.equal(JSON.stringify(g.s), first); });
T('تعديل النقاط لا ينزل تحت الصفر', () => { const g = mk(); g.do({ type: 'adjust', d: [-50, 30] }); A.deepEqual(g.s.scores, [0, 30]); });
T('بدّل السؤال قبل الكشف فقط', () => { const g = mk(); go(g, show, { type: 'swap', id: 'd-car' }); A.equal(g.s.qs[0], 'd-car'); A.equal(g.s.phase, 'ready'); go(g, show, buzz(0), 1); const b = g.s.qs[0]; go(g, { type: 'swap', id: 'd-ice' }); A.equal(g.s.qs[0], b); });
T('توزيع الأسئلة: كل جولة بعدد كافٍ وبلا تكرار', () => { for (let k = 0; k < 200; k++) { const d = C.deal(D); A.equal(new Set(d.rounds.concat(d.tie)).size, 5); d.rounds.forEach((id, r) => A.ok(Q(id).answers.length >= C.COUNTS[r])); } });
T('توزيع البنك: الجديد قبل الملعوب، ومجال مختلف لكل جولة', () => { const B = require('../answers.js'), by = (id) => B.find((x) => x.id === id); for (let k = 0; k < 300; k++) { const seen = B.map((x) => x.id).sort(() => Math.random() - .5).slice(0, B.length - 12), d = C.deal(B, Math.random, seen), all = d.rounds.concat(d.tie); A.equal(new Set(all).size, 5); all.forEach((id) => A.ok(!seen.includes(id))); A.equal(d.spare.length, B.length - 5); const e = C.deal(B); A.equal(new Set(e.rounds.concat(e.tie).map((id) => by(id).area)).size, 5); } });
T('ألف لعبة عشوائية تنتهي كلها بفائز', () => {
  for (let k = 0; k < 1000; k++) {
    const g = mk({ rare: k % 2, a: 2 + k % 5, b: 2 + (k >> 2) % 5 }); let i = 0;
    while (g.s.phase !== 'end' && i++ < 4000) { const s = g.s, N = C.board(q(g), s.round).length, r = Math.random(); if (r < .08) { g.undo(); continue; } go(g, { ready: show, face: buzz(+(r > .5)), choose: r > .5 ? play : pass, over: next }[s.phase] || Math.floor(Math.random() * (N + 2)) - 1 >= N ? { ready: show, face: buzz(+(r > .5)), choose: r > .5 ? play : pass, over: next }[s.phase] || -1 : Math.floor(Math.random() * (N + 1)) - 1); A.ok(g.s.strikes <= 3 && new Set(g.s.open).size === g.s.open.length); }
    A.equal(g.s.phase, 'end'); A.ok(g.s.winner === 0 || g.s.winner === 1);
  }
});

// ---------- المطابقة ----------
const m = (id, x) => { const L = C.board(Q(id), 0), r = M.match(x, L); return r.kind === 'none' ? '-' : (r.kind === 'near' ? '~' : '') + L[r.rank].t; };
T('المطابقة: إملاء ومرادفات وأخطاء', () => {
  for (const [id, x, y] of [['d-ice', 'مويه', 'ماء'], ['d-ice', 'موية', 'ماء'], ['d-ice', 'ماء', 'ماء'], ['d-ice', 'المويه', 'ماء'], ['d-ice', 'بيبسى', 'مشروب غازي'], ['d-ice', 'عصيييير', 'عصير'], ['d-ice', 'قهوه', 'قهوة'], ['d-ice', 'شاي', 'شاهي مثلج'],
    ['d-days', 'الاربعا', 'الأربعاء'], ['d-days', 'الإثنين', 'الاثنين'], ['d-days', 'جمعة', 'الجمعة'], ['d-days', 'الخمبس', 'الخميس'], ['d-days', 'الثلاثا', 'الثلاثاء'], ['d-days', 'أكيد الخميس', 'الخميس'],
    ['d-tense', 'المستشفي', 'مستشفى'], ['d-tense', 'مستشفا', 'مستشفى'], ['d-tense', 'المدرسه', 'مدرسة أو جامعة'], ['d-tense', 'المطار والله', 'مطار'], ['d-tense', 'زحمة', 'شوارع الرياض'],
    ['d-summer', 'ايس كريم', 'آيس كريم'], ['d-summer', 'الأجازه', 'الإجازة'], ['d-summer', 'اسبح', 'السباحة'], ['d-car', 'كفرات السيارة', 'كفرات'], ['d-car', 'البطاريه', 'بطارية'], ['d-bored', 'اطلع مع اخوياي', 'أطلع مع ربعي بالحارة'], ['d-bored', 'اقرا قران', 'أراجع وأقرأ قرآن'], ['d-bored', 'انام', 'أنام'],
    ['d-ice', 'حليب', '-'], ['d-days', 'رمضان', '-'], ['d-tense', 'البيت', '-'], ['d-summer', 'البطيخ', '-'], ['d-cut', 'نجار', '-'], ['d-cut', 'طباخ', '-'], ['d-days', '', '-'], ['d-ice', '؟؟', '-']]) A.equal(m(id, x), y, `${id} «${x}»: ${m(id, x)} بدل ${y}`);
});
T('المطابقة: كل جواب ومرادف يصل لجوابه لا لغيره', () => { const bad = []; D.forEach((k) => { const L = C.board(k, 0); L.forEach((a, i) => [a.t].concat(a.syn).forEach((v) => { const r = M.match(v, L); if (r.kind !== 'hit' || r.rank !== i) bad.push(`${k.id} «${v}» ${JSON.stringify(r)}`); })); }); A.deepEqual(bad, []); });
console.log(`\nكل الاختبارات سليمة (${n})`);
