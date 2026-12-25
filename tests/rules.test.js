/* هل يقدر لاعب أن يغش من خلف الشاشة؟ محاولات غش على محاكي Firebase بقواعد المستودع نفسها (مسرح جريمة والأسطول):
   java -jar firebase-database-emulator-*.jar --host 127.0.0.1 --port 9000   ثم   node tests/rules.test.js */
const fs = require('fs'), path = require('path'), H = 'http://127.0.0.1:9000/', TS = { '.sv': 'timestamp' };
const b64 = (x) => Buffer.from(JSON.stringify(x)).toString('base64url');
let good = 0, bad = 0; const T = (c, name) => { if (c) good++; else { bad++; console.log('✗ ' + name); } };
async function game(g, file, key) {
  const NS = 'rules-' + g, tok = (u) => { const n = Math.floor(Date.now() / 1e3); return `${b64({ alg: 'none' })}.${b64({ sub: u, user_id: u, iat: n, exp: n + 3600, auth_time: n, aud: NS, iss: 'https://securetoken.google.com/' + NS, firebase: { sign_in_provider: 'anonymous', identities: {} } })}.`; };
  const own = (m, p, v) => fetch(`${H}${p}.json?ns=${NS}`, { method: m, headers: { Authorization: 'Bearer owner' }, body: v });
  await own('PUT', '.settings/rules', fs.readFileSync(path.join(__dirname, '..', file))); await own('DELETE', g);
  const rq = async (m, u, p, v) => (await fetch(`${H}${g}/${p}.json?ns=${NS}${u ? '&auth=' + tok(u) : ''}`, { method: m, body: v === undefined ? undefined : JSON.stringify(v) })).ok;
  const yes = async (n, ...a) => T(await rq(...a), `${g} | كان لازم ينقبل: ${n}`), no = async (n, ...a) => T(!(await rq(...a)), `${g} | كان لازم يُرفض: ${n}`);
  const R = 'AB2CD', V = 'ZZ9ZZ', msg = { d: '{"type":"hello"}', t: TS }, st = (o = {}) => Object.assign({ d: '{}', t: TS, r: R }, o);

  // ما يحتاجه المقدّم
  await no('حالة قبل تسجيل الغرفة', 'PUT', 'host', R + '-p', st());
  await no('رسالة لغرفة غير موجودة', 'POST', null, R + '-u', msg);
  await yes('تسجيل الغرفة', 'PUT', 'host', R + '-h', { o: 'host', t: TS });
  await yes('إعادة التسجيل بعد التحديث', 'PUT', 'host', R + '-h', { o: 'host', t: TS });
  await yes('نشر الحالة', 'PUT', 'host', R + '-p', st()); await yes('تحديث الحالة', 'PUT', 'host', R + '-p', st({ d: '{"x":1}' }));
  if (key) { await yes('أوراق الفريق', 'PUT', 'host', `${R}-${key}`, st()); await yes('تحديث أوراق الفريق', 'PUT', 'host', `${R}-${key}`, st()); }
  // ما يحتاجه الجوال بلا دخول
  await yes('رسالة من الجوال', 'POST', null, R + '-u', msg); await yes('قراءة الحالة', 'GET', null, R + '-p');
  if (key) await yes('الفريق يقرأ أوراقه', 'GET', null, `${R}-${key}`);
  await yes('المقدّم يقرأ الصندوق', 'GET', 'host', R + '-u');

  // محاولات الغش: بلا دخول، وبهوية لاعب آخر
  for (const u of [null, 'thief']) {
    const w = u ? 'لاعب آخر' : 'بلا هوية';
    await no(`قراءة صندوق الرسائل (فيه مفاتيح الفرق) — ${w}`, 'GET', u, R + '-u');
    await no(`سرقة الغرفة — ${w}`, 'PUT', u, R + '-h', { o: u || 'x', t: TS }); await no(`حذف ملكية الغرفة — ${w}`, 'DELETE', u, R + '-h');
    await no(`تزوير الحالة — ${w}`, 'PUT', u, R + '-p', st()); await no(`حذف الحالة — ${w}`, 'DELETE', u, R + '-p');
    await no(`حذف الصندوق — ${w}`, 'DELETE', u, R + '-u'); await no(`قراءة كل الغرف — ${w}`, 'GET', u, '');
    if (key) { await no(`تزوير أوراق فريق — ${w}`, 'PUT', u, `${R}-${key}`, st()); await no(`حذف أوراق فريق — ${w}`, 'DELETE', u, `${R}-${key}`); }
  }
  await own('PUT', `${g}/${R}-u/m1`, JSON.stringify({ d: '{}', t: 1 }));
  await no('تغيير رسالة غيره', 'PUT', null, R + '-u/m1', msg); await no('حذف رسالة غيره', 'DELETE', null, R + '-u/m1');
  await yes('لصّ يسجّل غرفته هو', 'PUT', 'thief', V + '-h', { o: 'thief', t: TS });
  await no('تسجيل غرفة باسم غيره', 'PUT', 'thief', 'QQ2QQ-h', { o: 'host', t: TS });
  await no('كتابة غرفة باسم غرفة أخرى', 'PUT', 'thief', R + '-p', st({ r: V }));
  if (key) { await no('أوراق فريق من صاحب غرفة أخرى', 'PUT', 'thief', `${R}-${key}`, st({ r: V })); await no('أوراق بلا غرفة', 'PUT', 'host', `${R}-${key}`, { d: '{}', t: TS }); }
  await no('رسالة ضخمة', 'POST', null, R + '-u', { d: 'x'.repeat(12000), t: TS }); await no('رسالة بلا وقت', 'POST', null, R + '-u', { d: 'x' });
  await no('حقل غريب', 'PUT', 'host', R + '-p', st({ zz: 1 })); await no('قناة غريبة', 'PUT', 'host', R + '-zz', st());

  // إغلاق الغرفة
  if (key) await yes('حذف أوراق الفريق', 'DELETE', 'host', `${R}-${key}`);
  await yes('حذف الحالة', 'DELETE', 'host', R + '-p'); await yes('حذف الصندوق', 'DELETE', 'host', R + '-u'); await yes('حذف الملكية', 'DELETE', 'host', R + '-h');
  await no('رسالة بعد إغلاق الغرفة', 'POST', null, R + '-u', msg);
}
(async () => { await game('crime', 'database.rules.json', '7K2M'); await game('fleet', 'fleet/database.rules.json', ''); console.log(bad ? `فشل ${bad} من ${good + bad}` : `✓ ${good} محاولة كما هو متوقع`); process.exit(bad ? 1 : 0); })();
