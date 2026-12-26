/* محاولة قراءة السر من أجهزة اللاعبين على محاكي Firebase الحقيقي بالقواعد المنشورة:
   java -jar firebase-database-emulator-*.jar --host 127.0.0.1 --port 9000   ثم   node lamma/tests/rules.test.js */
const fs = require('fs'), path = require('path'), K = require('../core.js');
const NS = 'rules-test', H = 'http://127.0.0.1:9000/', b64 = (x) => Buffer.from(JSON.stringify(x)).toString('base64url');
const tok = (u) => { const n = Math.floor(Date.now() / 1e3); return `${b64({ alg: 'none' })}.${b64({ sub: u, user_id: u, iat: n, exp: n + 3600, auth_time: n, aud: NS, iss: 'https://securetoken.google.com/' + NS, firebase: { sign_in_provider: 'anonymous', identities: {} } })}.`; };
let bad = 0, good = 0; const TS = { '.sv': 'timestamp' };
async function rq(m, u, p, v) { const r = await fetch(`${H}lamma/${p}.json?ns=${NS}${u ? '&auth=' + tok(u) : ''}`, { method: m, body: v === undefined ? undefined : JSON.stringify(v) }); return { ok: r.ok, v: await r.json() }; }
const T = (name, c) => { if (c) good++; else { bad++; console.log('✗ ' + name); } };
const yes = async (n, m, u, p, v) => { const r = await rq(m, u, p, v); T('كان لازم ينقبل: ' + n + ' ' + JSON.stringify(r.v).slice(0, 80), r.ok); return r.v; };
const no = async (n, m, u, p, v) => { const r = await rq(m, u, p, v); T('كان لازم يُرفض: ' + n, !r.ok); };
const own = (m, p, v) => fetch(`${H}lamma/${p}.json?ns=${NS}`, { method: m, headers: { Authorization: 'Bearer owner' }, body: JSON.stringify(v) });
async function round(code, n, fakeWanted) {
  const U = [...Array(n).keys()].map((i) => 'player' + i + 'uid'), host = U[0], P = code + '/pub/', S = code + '/sec/1/';
  await yes('إنشاء', 'PUT', host, P + 'c', TS); await yes('مشرف', 'PUT', host, P + 'host', host); await no('سرقة الإشراف', 'PUT', U[1], P + 'host', U[1]);
  for (const u of U) await yes('دخول', 'PUT', u, P + 'p/' + u, { n: 'لاعب', j: 1, on: true, at: TS, av: '000' });
  await no('الكتابة باسم غيره', 'PUT', U[1], P + 'p/' + U[2], { n: 'هكر', j: 1 });
  await no('لاعب يغيّر الحالة', 'PUT', U[1], P + 'st', { ph: 'vote', r: '1', k: 1 });
  const u = {}, i = {}; U.forEach((x, k) => { u[x] = k; i[k] = x; });
  await no('توزيع بخريطة مغشوشة', 'PUT', host, P + 'rd/1', { n, u: { ...u, [host]: 1 }, i, cat: 'an', pool: '0,1,2,3,4' });
  await yes('توزيع', 'PUT', host, P + 'rd/1', { n, u, i, g: 'barra', cat: 'an', pool: '0,1,2,3,4,5,6' }); await no('إعادة كتابة التوزيع', 'PUT', host, P + 'rd/1', { n, u, i, cat: 'an', pool: '1,2' });
  await yes('حالة', 'PUT', host, P + 'st', { ph: 'deal', r: '1', k: 1 });
  // قبل اكتمال الأرقام: ما ينفتح شيء لأحد
  const f = U.map(() => K.seed()); if (fakeWanted != null) f[n - 1] = (f[n - 1] - (K.mix(f, n) - fakeWanted) + K.SEED * 2) % K.SEED; const F = K.mix(f, n);
  for (let k = 0; k < n - 1; k++) await yes('رقم', 'PATCH', U[k], S, { ['f/' + k]: f[k], ['w/' + k]: K.seed() });
  for (const x of U) await no('قراءة الكلمة قبل اكتمال التوزيع', 'GET', x, S + 'w');
  await no('رقم باسم غيره', 'PUT', U[0], S + 'f/' + (n - 1), 5); await no('تغيير رقمه', 'PUT', U[0], S + 'f/0', 5);
  await yes('الرقم الأخير', 'PATCH', U[n - 1], S, { ['f/' + (n - 1)]: f[n - 1], ['w/' + (n - 1)]: K.seed() });
  // قلب الموضوع: من يقرأ السر؟
  for (let k = 0; k < n; k++) {
    if (k === F) { await no('المزيف يقرأ الكلمة', 'GET', U[k], S + 'w'); await no('المزيف يقرأ جزءًا من الكلمة', 'GET', U[k], S + 'w/' + ((k + 1) % n)); await yes('المزيف يعرف نفسه', 'GET', U[k], S + 'out'); }
    else { await yes('صاحب السالفة يقرأ الكلمة', 'GET', U[k], S + 'w'); await no('غير المزيف يدّعي', 'GET', U[k], S + 'out'); }
    await no('معرفة المزيف قبل الكشف', 'GET', U[k], S + 'f'); await no('معرفة المزيف من خانة', 'GET', U[k], S + 'f/' + ((k + 1) % n)); await no('قراءة الجولة كاملة', 'GET', U[k], S.slice(0, -1)); await no('قراءة الغرفة كاملة', 'GET', U[k], code);
  }
  await yes('متفرج يقرأ العام', 'GET', 'screenuid', code + '/pub'); for (const p of ['w', 'f', 'out', 'v', '']) await no('شاشة العرض تقرأ ' + p, 'GET', 'screenuid', (S + p).replace(/\/$/, '')); await no('زائر بلا هوية', 'GET', null, code + '/pub');
  await no('المشرف يكشف قبل التصويت', 'PUT', host, P + 'op/1/f', true); await no('المشرف يفتح الكلمة', 'PUT', host, P + 'op/1/w', true); await no('المشرف يسأل عن لاعب متصل', 'PUT', host, P + 'lv/1/1', F === 1 ? 'fake' : 'safe');
  await no('التصويت قبل وقته', 'PUT', U[1], S + 'v/1', 0); await no('مهلة تصويت وهمية', 'PUT', host, P + 'st', { ph: 'vote', r: '1', k: 1, ends: 5 });
  await yes('مرحلة التصويت', 'PUT', host, P + 'st', { ph: 'vote', r: '1', k: 1, ends: Date.now() + 40000 }); await no('كشف والتصويت مفتوح', 'PUT', host, P + 'op/1/f', true);
  await no('يصوّت لنفسه', 'PUT', U[1], S + 'v/1', 1); await no('يصوّت عن غيره', 'PUT', U[1], S + 'v/2', 0);
  for (let k = 0; k < n; k++) await yes('صوت', 'PATCH', U[k], code, { [`sec/1/v/${k}`]: k === F ? (F + 1) % n : F, [`pub/vd/1/${k}`]: true });
  for (const x of U) await no('التجسس على الأصوات', 'GET', x, S + 'v'); await no('تغيير الصوت', 'PUT', U[0], S + 'v/0', (F + 1) % n || 2);
  await no('تخمين قبل الكشف', 'PUT', U[F], P + 'gu/1', 1);
  await yes('الكشف', 'PUT', host, P + 'op/1/f', true); const ff = await yes('الكل يعرف المزيف', 'GET', U[1], S + 'f'); T('الحساب متطابق', K.mix(ff, n) === F); await yes('الأصوات انفتحت', 'GET', 'screenuid', S + 'v');
  await no('المزيف يقرأ الكلمة بعد انكشافه', 'GET', U[F], S + 'w'); await no('المزيف يكتب الخيارات', 'PUT', U[F], P + 'o/1', '0,1,2,3,4,5');
  await yes('مرحلة التخمين', 'PUT', host, P + 'st', { ph: 'guess', r: '1', k: 1, ends: Date.now() + 20000 }); await yes('الخيارات', 'PUT', U[(F + 1) % n], P + 'o/1', '0,1,2,3,4,5');
  await no('الكلمة قبل التخمين', 'PUT', host, P + 'op/1/w', true); await no('غيره يخمّن عنه', 'PUT', U[(F + 1) % n], P + 'gu/1', 1); await yes('التخمين', 'PUT', U[F], P + 'gu/1', 1); await no('تخمين ثانٍ', 'PUT', U[F], P + 'gu/1', 2);
  await no('النتيجة قبل فتح الكلمة', 'PUT', host, P + 'res/1', { cat: 'an', w: 1, t: 'x', x: 'gno' }); await yes('فتح الكلمة', 'PUT', host, P + 'op/1/w', true); await yes('المزيف يشوفها الآن', 'GET', U[F], S + 'w');
  await no('لاعب يكتب نقاطًا', 'PUT', U[1], P + 'res/1', { cat: 'an', w: 1, t: 'x', x: 'gno', d: { [U[1]]: 9 } }); await yes('النتيجة', 'PUT', host, P + 'res/1', { g: 'barra', cat: 'an', w: 1, t: 'أسد', f: U[F], x: 'gno', d: { [U[0]]: 2 } }); await no('تعديل النتيجة', 'PUT', host, P + 'res/1', { cat: 'an', w: 1, t: 'x', x: 'gno' });
  return { U, F, host, P, S };
}
// الحرباء وشخبطة: من يبدأ، ومن له الدور
async function turns(code, n, F0) {
  const U = [...Array(n).keys()].map((i) => 'tp' + i), P = code + '/pub/', S = code + '/sec/1/', host = U[0], u = {}, i = {}; U.forEach((x, k) => { u[x] = k; i[k] = x; });
  await yes('', 'PUT', host, P + 'c', TS); await yes('', 'PUT', host, P + 'host', host); for (const x of U) await yes('', 'PUT', x, P + 'p/' + x, { n: 'ل', j: 1, on: true, at: TS });
  await yes('', 'PUT', host, P + 'rd/1', { n, u, i, g: 'hirba', cat: 'an', pool: '0,1,2' }); await yes('', 'PUT', host, P + 'qs/1', { i: 0, at: TS }); await yes('', 'PUT', host, P + 'st', { ph: 'look', r: '1', k: 1, ends: Date.now() + 45000 });
  const f = U.map(() => K.seed()), s = U.map(() => K.seed()); f[0] = (f[0] - (K.mix(f, n) - F0) + K.SEED) % K.SEED; const go = (F0 + 1 + (s.reduce((a, b) => a + b, 0) % (n - 1))) % n;
  await no('بداية قبل اكتمال التوزيع', 'PUT', U[go], P + 'go/1', go); for (let k = 0; k < n; k++) await yes('', 'PATCH', U[k], S, { ['f/' + k]: f[k], ['w/' + k]: 1, ['s/' + k]: s[k] });
  for (const x of U) await no('قراءة رقم البداية', 'GET', x, S + 's'); await no('المشرف يعيّن البادئ', 'PUT', host, P + 'go/1', go === 0 ? 1 : go);
  for (let k = 0; k < n; k++) if (k !== go) await no('يبدأ من ليس له' + (k === F0 ? ' (المزيف)' : ''), 'PUT', U[k], P + 'go/1', k); await yes('البادئ', 'PUT', U[go], P + 'go/1', go); T('المزيف لا يبدأ', go !== F0);
  await no('كلمة قبل مرحلتها', 'PUT', U[go], P + 'hw/1/' + go, 'كلمة'); await yes('', 'PUT', host, P + 'st', { ph: 'word', r: '1', k: 1 }); const b = (go + 1) % n;
  await no('كلمة قبل دوره', 'PUT', U[b], P + 'hw/1/' + b, 'كلمة'); await no('كلمتان', 'PUT', U[go], P + 'hw/1/' + go, 'كلمة ثانية'); await yes('كلمته', 'PATCH', U[go], code + '/pub', { ['hw/1/' + go]: 'كلمة', 'qs/1': { i: 1, at: TS } }); await no('تغيير كلمته', 'PUT', U[go], P + 'hw/1/' + go, 'غيرها'); await yes('الثاني', 'PUT', U[b], P + 'hw/1/' + b, 'ثانية');
  await yes('', 'PUT', host, P + 'st', { ph: 'draw', r: '1', k: 1 }); await yes('', 'PUT', host, P + 'qs/1', { i: n + 1, at: TS }); const c = (go + n + 1) % n, t = n + 1;
  await no('خط في غير دوره', 'PUT', U[(c + 1) % n], P + 'ds/1/' + t, '1abcd'); await no('خط في خانة غيره', 'PUT', U[c], P + 'ds/1/0', '1abcd'); await no('خط أطول من الحد', 'PUT', U[c], P + 'ds/1/' + t, 'a'.repeat(1500)); await no('صورة بدل النقاط', 'PUT', U[c], P + 'ds/1/' + t, 'data:image/png;base64,AA=='); await no('بث في غير دوره', 'PUT', U[(c + 1) % n], code + '/live/1', { t, p: '1abcd' }); await yes('بث الخط', 'PUT', U[c], code + '/live/1', { t, p: '1abcd' }); await yes('خطه', 'PUT', U[c], P + 'ds/1/' + t, '1abcdefgh'); await no('خط ثانٍ في نفس الدور', 'PUT', U[c], P + 'ds/1/' + t, '1zzzz');
}
// كمّلها: كل لاعب يرى خطوة واحدة فقط
async function chain(code, n) {
  const U = [...Array(n).keys()].map((i) => 'kp' + i), P = code + '/pub/', S = code + '/sec/1/k/', host = U[0], u = {}, i = {}; U.forEach((x, k) => { u[x] = k; i[k] = x; }); const { L, h } = K.chains(n), H = {}, nx = {}; h.forEach((r, k) => { H[k] = {}; r.forEach((c, p) => { H[k][U[p]] = String(c); }); nx[k] = String(k + 1); });
  await yes('', 'PUT', host, P + 'c', TS); await yes('', 'PUT', host, P + 'host', host); for (const x of U) await yes('', 'PUT', x, P + 'p/' + x, { n: 'ل', j: 1, on: true, at: TS }); await yes('توزيع السلاسل', 'PUT', host, P + 'rd/1', { n, u, i, g: 'kamml', cat: '-', pool: '-', L, h: H, nx });
  const stg = (ph, k) => yes('', 'PUT', host, P + 'st', { ph, r: '1', k: 1, i: String(k), ends: Date.now() + 60000 }); await stg('kw', 0);
  for (let p = 0; p < n; p++) await yes('عبارته', 'PUT', U[p], S + `${p}/0`, { y: 't', v: 'قطة تسوق', u: U[p] }); await no('عبارة في سلسلة غيره', 'PUT', U[0], S + '1/0', { y: 't', v: 'x', u: U[0] });
  for (let p = 0; p < n; p++) await no('يقرأ قبل الدور', 'GET', U[p], S + `${h[1][p]}/0`); await stg('kd', 1);
  for (let p = 0; p < n; p++) { await yes('يقرأ الخطوة السابقة', 'GET', U[p], S + `${h[1][p]}/0`); await no('يقرأ سلسلة غيره', 'GET', U[p], S + `${(h[1][p] + 1) % n}/0`); await no('يقرأ السلسلة كاملة', 'GET', U[p], S + h[1][p]); }
  await yes('رسمته', 'PUT', U[1], S + `${h[1][1]}/1`, { y: 'd', v: 'p', u: U[1] }); await no('يعيد رسمته', 'PUT', U[1], S + `${h[1][1]}/1`, { y: 'd', v: 'q', u: U[1] }); await no('رسمة أكبر من الحد', 'PUT', U[2], S + `${h[1][2]}/1`, { y: 'd', v: 'a'.repeat(50001), u: U[2] }); await no('لاعب يعبّي عن غيره', 'PUT', U[2], S + `${h[1][0]}/1`, { y: 'd', v: '', u: U[2], b: true }); await yes('المشرف يعبّي الغائب', 'PUT', host, S + `${h[1][2]}/1`, { y: 'd', v: '', u: U[2], b: true });
  await no('كشف مبكر', 'PUT', host, P + 'op/1/k', true); await no('حذف وقت اللعب', 'PUT', host, S + '0/0', { y: 'x', u: U[0] }); await stg('krev', L - 1); await yes('المشرف يراجع', 'GET', host, S + '1'); await no('غيره يراجع', 'GET', U[1], S + '1'); await yes('المشرف يحذف', 'PUT', host, S + '1/0', { y: 'x', u: U[1] }); await no('غيره يحذف', 'PUT', U[1], S + '0/0', { y: 'x', u: U[0] });
  await yes('العرض', 'PUT', host, P + 'op/1/k', true); await yes('الكل يشوف', 'GET', U[2], S + '1'); await yes('شاشة العرض تشوف', 'GET', 'screenx', S + '0'); await stg('kvote', L - 1); await yes('تصويت', 'PUT', U[1], P + 'kv/1/1', { m: '0_1', a: '2' }); await no('تصويت باسم غيره', 'PUT', U[1], P + 'kv/1/2', { m: '0_1', a: '2' });
}
// حَبْكَة: الإجابات بلا أسماء، والصحيحة لا يعرفها أحد حتى يُغلق التصويت
async function weave(code, n) {
  const U = [...Array(n).keys()].map((i) => 'hp' + i), P = code + '/pub/', S = code + '/sec/1/', host = U[0], u = {}, i = {}; U.forEach((x, k) => { u[x] = k; i[k] = x; }); const sl = (k) => 'sl' + String(k).padStart(3, '0'), T0 = 'truth', st = (ph, ms = 60000, who = host) => ({ ph, r: '1', k: 1, ends: Date.now() + ms });
  await yes('', 'PUT', host, P + 'c', TS); await yes('', 'PUT', host, P + 'host', host); for (const x of U) await yes('', 'PUT', x, P + 'p/' + x, { n: 'ل', j: 1, on: true, at: TS });
  await yes('إعدادات حبكة', 'PUT', host, P + 'set', { hc: 'hbk,a14', hk: 45, hd: 1, hl: '012', pts: { s: 2, l: 1 } }); await yes('اللعبة', 'PUT', host, P + 'g', 'habka'); await no('مدة خارج الحد', 'PUT', host, P + 'set', { hk: 5 });
  await yes('توزيع', 'PATCH', host, code + '/pub', { 'rd/1': { n, u, i, g: 'habka', cat: 'hbk', pool: '-' }, 'hc/1': { l: 'hbk,a14', i: 1 }, st: st('hc', 12000) });
  if (n > 2) await no('يختار الفئة من ليس دوره', 'PUT', U[2], P + 'hp/1', 0); await yes('صاحب الدور يختار', 'PUT', U[1], P + 'hp/1', 1); await no('يغيّر اختياره', 'PUT', U[1], P + 'hp/1', 0);
  await no('لاعب يكتب السؤال', 'PUT', U[1], P + 'hq/1', { q: 'س', c: 'ف' });
  await yes('السؤال والصحيحة', 'PATCH', host, code, { ['sec/1/h/' + T0]: { t: 'الكاتشب', n: 'الكاتشب' }, 'sec/1/ht': T0, 'sec/1/hz': { 0: { s: 'zzzz1', t: 'الخردل', n: 'الخردل' }, 1: { s: 'zzzz2', t: 'المايونيز', n: 'المايونيز' } }, 'pub/hq/1': { q: 'ما الصلصة؟', c: 'غرائب', w: 1, x: 2 }, 'pub/st': st('hw') });
  await no('تبديل السؤال', 'PUT', host, P + 'hq/1', { q: 'غيره', c: 'ف' }); await no('تبديل الصحيحة', 'PUT', host, S + 'ht', 'zzzz1');
  const spy = async (when, l = ['h', 'h/' + T0, 'hs', 'hs/1', 'ht', 'hz', 'hv', '']) => { for (const x of [U[0], U[1], 'screenuid']) for (const p of l) await no(when + ': قراءة ' + p, 'GET', x, (S + p).replace(/\/$/, '')); }; await spy('وقت الكتابة');
  const put = (k, t, s = sl(k), who = k) => ({ ['sec/1/h/' + s]: { t, n: t }, ['sec/1/hs/' + who]: s, ['pub/hd/1/' + who]: true });
  await no('يكتب الصحيحة نفسها', 'PATCH', U[1], code, put(1, 'الكاتشب')); await no('يكتب فوق خانة الصحيحة', 'PATCH', U[1], code, put(1, 'شي', T0)); await no('ينسب خانة الصحيحة لنفسه', 'PATCH', U[1], code, { 'sec/1/hs/1': T0, 'pub/hd/1/1': true }); await no('يكتب باسم غيره', 'PATCH', U[1], code, put(1, 'شي', 'aaaaa', 0));
  await no('خانة بلا صاحب', 'PUT', U[1], S + 'h/bbbbb', { t: 'x', n: 'x' }); await no('جواب فاضي', 'PATCH', U[1], code, put(1, '')); await no('جواب طويل', 'PATCH', U[1], code, put(1, 'ا'.repeat(61)));
  const same = n > 3; for (let k = 0; k < n; k++) await yes('تمويهه', 'PATCH', U[k], code, put(k, same && k === 3 ? 'جواب2' : 'جواب' + k)); await no('تمويه ثانٍ', 'PATCH', U[1], code, put(1, 'ثاني', 'ccccc')); await no('تعديل تمويهه', 'PUT', U[1], S + 'h/' + sl(1), { t: 'x', n: 'x' });
  await no('تصويت قبل وقته', 'PUT', U[1], S + 'hv/1', T0); await no('كشف قبل التصويت', 'PUT', host, P + 'op/1/h', true);
  await yes('الخلط', 'PUT', host, P + 'st', st('hm', 6000)); await yes('المشرف يعدّ الخيارات', 'GET', host, S + 'h'); await yes('المشرف يقرأ البدائل', 'GET', host, S + 'hz'); await no('غيره وقت الخلط', 'GET', U[1], S + 'h'); await no('المشرف يعرف الصحيحة وقت الخلط', 'GET', host, S + 'ht'); await no('المشرف يعرف من كتب ماذا', 'GET', host, S + 'hs'); await no('تمويه متأخر', 'PATCH', U[1], code, put(1, 'متأخر', 'ddddd'));
  await yes('تمويه من اللعبة', 'PUT', host, S + 'h/zzzz1', { t: 'الخردل', n: 'الخردل' }); await no('مهلة تصويت وهمية', 'PUT', host, P + 'st', st('hv', 100)); await yes('التصويت', 'PUT', host, P + 'st', st('hv', 20700));
  for (const x of [U[0], U[1], 'screenuid']) { const h = await yes('الخيارات للجميع', 'GET', x, S + 'h'); T('الخيارات بلا أي علامة تكشف الصحيحة أو صاحبها', Object.values(h).every((o) => Object.keys(o).sort().join() === 'n,t') && Object.keys(h).length === n + 2); } await spy('وقت التصويت', ['hs', 'hs/1', 'ht', 'hz', 'hv', 'hv/0', '']);
  await no('خيار بعد فتح التصويت', 'PUT', host, S + 'h/zzzz2', { t: 'المايونيز', n: 'المايونيز' }); await no('يصوّت لحبكته', 'PUT', U[1], S + 'hv/1', sl(1)); if (same) await no('يصوّت لحبكة مثل حبكته حرفيًا', 'PUT', U[3], S + 'hv/3', sl(2)); await no('يصوّت لخانة غير موجودة', 'PUT', U[1], S + 'hv/1', 'nnnnn'); await no('يصوّت عن غيره', 'PUT', U[1], S + 'hv/0', T0);
  await yes('صوت', 'PATCH', U[0], code, { 'sec/1/hv/0': T0, 'pub/vd/1/0': true }); await no('يغيّر صوته', 'PUT', U[0], S + 'hv/0', sl(1)); await no('كشف وفيه من لم يصوّت', 'PUT', host, P + 'op/1/h', true); await no('نتيجة قبل الكشف', 'PUT', host, P + 'res/1', { g: 'habka', cat: 'hbk', w: 0, t: 'الكاتشب', x: 'hb' });
  for (let k = 1; k < n; k++) await yes('صوت', 'PATCH', U[k], code, { ['sec/1/hv/' + k]: sl(0), ['pub/vd/1/' + k]: true }); await no('لاعب يفتح الكشف', 'PUT', U[1], P + 'op/1/h', true); await yes('الكشف بعد اكتمال الأصوات', 'PUT', host, P + 'op/1/h', true);
  T('الكل يعرف الصحيحة', await yes('الصحيحة', 'GET', U[1], S + 'ht') === T0); await yes('أصحاب الإجابات', 'GET', 'screenuid', S + 'hs'); await yes('الأصوات', 'GET', U[1], S + 'hv'); await no('صوت بعد الكشف', 'PUT', U[1], S + 'hv/1', T0);
  await no('لاعب يكتب نقاطًا', 'PUT', U[1], P + 'res/1', { g: 'habka', cat: 'hbk', w: 0, t: 'x', x: 'hb', d: { [U[1]]: 9 } }); await yes('النتيجة', 'PUT', host, P + 'res/1', { g: 'habka', cat: 'hbk', w: 0, t: 'الكاتشب', x: 'hb', d: { [U[0]]: 24 } });
  await yes('خرج من الصفحة', 'PATCH', U[1], P + 'p/' + U[1], { aw: 1, awn: true }); await no('يسجّل خروج غيره', 'PATCH', U[1], P + 'p/' + U[0], { aw: 5, awn: true }); await yes('تفاعل', 'PATCH', U[1], P + 'p/' + U[1], { rx: { k: 2, t: TS } }); await no('تفاعل غير معروف', 'PATCH', U[1], P + 'p/' + U[1], { rx: { k: 9, t: TS } });
}
(async () => {
  const lr = await fetch(`${H}.settings/rules.json?ns=${NS}`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: fs.readFileSync(path.join(__dirname, '../database.rules.json')) }); if (!lr.ok) { console.log('✗ القواعد نفسها فيها خطأ:', await lr.text()); process.exit(1); }
  let c = 10000; const RUN = Math.floor(Math.random() * 800) * 100; c += RUN;
  for (let f = 0; f < 3; f++) await round(String(++c), 3, f);
  for (const f of [0, 4, 9]) await round(String(++c), 10, f);
  for (let t = 0; t < 4; t++) await round(String(++c), 4 + t);
  for (const [n, f] of [[3, 0], [3, 2], [5, 1], [8, 7], [8, 3]]) await turns(String(++c), n, f); for (const n of [4, 8, 12]) await chain(String(++c), n); for (const n of [2, 3, 5, 12]) await weave(String(++c), n);
  // لاعب انقطع: السؤال عنه مرفوض قبل ٢٠ ثانية، وبعدها القاعدة لا تقبل إلا الحقيقة
  for (const isF of [true, false]) {
    const code = String(++c), U = ['aa', 'bb', 'cc', 'dd'], P = code + '/pub/', u = {}, i = {}; U.forEach((x, k) => { u[x] = k; i[k] = x; });
    await yes('', 'PUT', 'aa', P + 'c', TS); await yes('', 'PUT', 'aa', P + 'host', 'aa'); for (const x of U) await yes('', 'PUT', x, P + 'p/' + x, { n: 'ل', j: 1, on: true, at: TS });
    await yes('', 'PUT', 'aa', P + 'rd/1', { n: 4, u, i, cat: 'an', pool: '0,1,2' }); await yes('', 'PUT', 'aa', P + 'st', { ph: 'ask', r: '1', k: 1 });
    const f = [4, 8, 12, isF ? 2 : 1]; for (let k = 0; k < 4; k++) await yes('', 'PATCH', U[k], code + '/sec/1', { ['f/' + k]: f[k], ['w/' + k]: 1 });
    await yes('', 'PATCH', 'cc', P + 'p/cc', { on: false, at: TS }); await no('سؤال مبكر', 'PUT', 'aa', P + 'lv/1/2', isF ? 'fake' : 'safe');
    await own('PUT', P + 'p/cc/at', Date.now() - 26000); await no('ادعاء كاذب', 'PUT', 'aa', P + 'lv/1/2', isF ? 'safe' : 'fake'); await no('غير المشرف يسأل', 'PUT', 'bb', P + 'lv/1/2', isF ? 'fake' : 'safe'); await yes('الحقيقة', 'PUT', 'aa', P + 'lv/1/2', isF ? 'fake' : 'safe');
    // خروج المشرف: ينتقل الإشراف فقط بعد انقطاعه
    await no('إشراف والمشرف متصل', 'PUT', 'bb', P + 'host', 'bb'); await yes('', 'PATCH', 'aa', P + 'p/aa', { on: false, at: TS }); await yes('انتقال الإشراف', 'PUT', 'bb', P + 'host', 'bb'); await no('القديم يحكم', 'PUT', 'aa', P + 'st', { ph: 'end', r: '1', k: 1 });
    if (isF) { await yes('إلغاء الجولة', 'PUT', 'bb', P + 'vo/1', 'fake'); await yes('فتح', 'PUT', 'bb', P + 'op/1/w', true); }
  }
  console.log(`${bad ? '✗ ' + bad + ' مشكلة، و' : '✓ '}${good} فحصًا للقواعد كما هو متوقع`); process.exit(bad ? 1 : 0);
})();
