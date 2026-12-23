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
(async () => {
  await fetch(`${H}.settings/rules.json?ns=${NS}`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: fs.readFileSync(path.join(__dirname, '../database.rules.json')) });
  let c = 10000; const RUN = Math.floor(Math.random() * 800) * 100; c += RUN;
  for (let f = 0; f < 3; f++) await round(String(++c), 3, f);
  for (const f of [0, 4, 9]) await round(String(++c), 10, f);
  for (let t = 0; t < 4; t++) await round(String(++c), 4 + t);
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
