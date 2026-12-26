/**
 * تقرير زيارات أثَر والأنِيس على Google Apps Script
 * يقرأ Google Analytics كل صباح (٤ إلى ٥ بتوقيت الرياض، قبل رسالة ٥:٣٧) ويكتب الأرقام في جدول «زيارات أثر والأنيس».
 * يعمل بحساب صاحب المشروع، بلا مفتاح ولا سر، ولا يكتب في Analytics شيئًا.
 *   install()   مرة واحدة: ينشئ الجدول ويشغّل المؤقّت
 *   daily()     ما يشغّله المؤقّت. يعيد كتابة الأيام كلها، لأن Google يكمل أرقام آخر يومين متأخرًا
 *   uninstall() يوقف المؤقّت
 */
const PROPERTY = 'properties/564799653', START = '2026-11-01', TZ = 'Asia/Riyadh';
const ATHAR = ['athar-games.com', 'www.athar-games.com', 'athargames.github.io'], ANEES = ['anees.athar-games.com'];
const NAMES = {
  '': 'الصفحة الرئيسية', tarabee: 'ترابيع', telephone: 'من سيربح التيلفون', snakes: 'السلم والثعبان', sahm: 'سهمك الصاعد', crime: 'مسرح جريمة', buzzer: 'جرس أثَر',
  fleet: 'الأسطول البحري', huroof: 'إنسان حيوان جماد', khabsa: 'خبصة', lamma: 'لَمّة (القائمة والغرف)', diwan: 'ديوان', bank: 'بنك أثر', bayniyat: 'بينيات أثَر', barbarossa: 'الأخوان بربروسا',
  beijing: 'خفايا بكين', habka: 'حَبْكَة', haraj: 'على السَّوم', hex: 'حروف', hibr: 'حِبْر', maarek: 'معارك', mines: 'حقل الألغام', qafla: 'قَفْلة', sak: 'صَكّ', segal: 'سِجَال',
  zarf: 'الظرف السري', aalam: 'أعلام الدول', kashta: 'كشتة القروم', barra: 'برا السالفة', hirba: 'الحرباء', shakh: 'شخبطة', kamml: 'كمّلها'
};
const day = (n) => Utilities.formatDate(new Date(Date.now() - n * 864e5), TZ, 'yyyy-MM-dd');

function report(dims, metrics, from, to, hosts) {
  const r = AnalyticsData.Properties.runReport({
    dateRanges: [{ startDate: from, endDate: to }], dimensions: dims.map((name) => ({ name })), metrics: metrics.map((name) => ({ name })), limit: 100000,
    dimensionFilter: { filter: { fieldName: 'hostName', inListFilter: { values: hosts } } }
  }, PROPERTY);
  return (r.rows || []).map((x) => (x.dimensionValues || []).map((v) => v.value).concat((x.metricValues || []).map((v) => Number(v.value))));
}
const total = (from, to, hosts) => report([], ['screenPageViews', 'totalUsers'], from, to, hosts)[0] || [0, 0];

// اسم اللعبة من مسار الصفحة، ومعه ألعاب «لَمّة» من ?g=
function gameOf(path) {
  const [p, q] = path.split('?'), dir = p.replace(/^\/Athar(?=\/|$)/, '').split('/').filter(Boolean)[0] || '', g = dir === 'lamma' && /(?:^|&)g=(\w+)/.exec(q || '');
  const key = g ? g[1] : /\.html$/.test(dir) ? '' : dir; return NAMES[key] || 'صفحات أخرى';
}
function games(from, to) {
  const o = {}; report(['pagePathPlusQueryString'], ['screenPageViews'], from, to, ATHAR).forEach(([p, v]) => { const n = gameOf(p); o[n] = (o[n] || 0) + v; }); return o;
}

function daily() {
  const book = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('sheet')), y = day(1), b = day(2);
  const A = total(y, y, ATHAR), N = total(y, y, ANEES), S = total(y, y, ATHAR.concat(ANEES)), A2 = total(b, b, ATHAR), N2 = total(b, b, ANEES), W = total(day(7), y, ATHAR), WN = total(day(7), y, ANEES);
  const TA = total(START, y, ATHAR), TN = total(START, y, ANEES), TS = total(START, y, ATHAR.concat(ANEES));
  const hours = report(['hour'], ['totalUsers'], y, y, ATHAR).sort((p, q) => q[1] - p[1])[0] || ['-', 0];
  put(book, 'الملخص', [
    ['البند', 'القيمة'], ['تاريخ التقرير (الأمس)', y], ['آخر تحديث', Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm')],
    ['أثَر: زيارات الأمس', A[0]], ['أثَر: زوار الأمس', A[1]], ['الأنِيس: زيارات الأمس', N[0]], ['الأنِيس: زوار الأمس', N[1]], ['الموقعان: زيارات الأمس', S[0]], ['الموقعان: زوار الأمس', S[1]],
    ['أثَر: زيارات أول أمس', A2[0]], ['الأنِيس: زيارات أول أمس', N2[0]], ['أثَر: زيارات آخر ٧ أيام', W[0]], ['الأنِيس: زيارات آخر ٧ أيام', WN[0]],
    ['أثَر: مجموع الزيارات', TA[0]], ['أثَر: مجموع الزوار', TA[1]], ['الأنِيس: مجموع الزيارات', TN[0]], ['الأنِيس: مجموع الزوار', TN[1]], ['الموقعان: مجموع الزيارات', TS[0]], ['الموقعان: مجموع الزوار', TS[1]],
    ['أثَر: أزحم ساعة أمس (بنظام ٢٤)', hours[0]], ['أثَر: زوار أزحم ساعة', hours[1]]
  ]);
  const gy = games(y, y), gt = games(START, y);
  put(book, 'الألعاب', [['اللعبة', 'زيارات الأمس', 'مجموع الزيارات']].concat(Object.keys(gt).map((n) => [n, gy[n] || 0, gt[n]]).sort((p, q) => q[1] - p[1] || q[2] - p[2])));
  const d = {}; [[ATHAR, 0], [ANEES, 2]].forEach(([h, i]) => report(['date'], ['screenPageViews', 'totalUsers'], START, y, h).forEach(([k, v, u]) => { d[k] = d[k] || [0, 0, 0, 0]; d[k][i] = v; d[k][i + 1] = u; }));
  put(book, 'يومي', [['اليوم', 'أثَر: زيارات', 'أثَر: زوار', 'الأنِيس: زيارات', 'الأنِيس: زوار']].concat(Object.keys(d).sort().reverse().map((k) => [k.replace(/(\d{4})(\d\d)(\d\d)/, '$1-$2-$3')].concat(d[k]))));
}
function put(book, name, rows) {
  const s = book.getSheetByName(name) || book.insertSheet(name); s.clearContents(); s.setRightToLeft(true); s.getRange(1, 1, rows.length, rows[0].length).setNumberFormat('@').setValues(rows.map((r) => r.map(String)));
  s.getRange(1, 1, 1, rows[0].length).setFontWeight('bold'); s.setFrozenRows(1); s.autoResizeColumns(1, rows[0].length);
}

function install() {
  const P = PropertiesService.getScriptProperties();
  if (!P.getProperty('sheet')) { const b = SpreadsheetApp.create('زيارات أثر والأنيس'); b.getSheets()[0].setName('الملخص'); P.setProperty('sheet', b.getId()); }
  daily(); uninstall(); ScriptApp.newTrigger('daily').timeBased().everyDays(1).atHour(4).inTimezone(TZ).create();
  Logger.log('تم. الجدول: ' + P.getProperty('sheet'));
}
function uninstall() { ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t)); }
