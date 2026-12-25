/* =========================================================
   كشتة القروم | بضاعة السوقين (القائمة التي اعتمدها محمد، ٢٥ ديسمبر ٢٠٢٦)
   كل سطر: المعرّف، الاسم، السعر بالريال، نقاط الشراء، عدد القطع في السوق الكامل، الأركان، الصفات
   الأركان: seat جلسة، warm دفء، light إضاءة، food أكل، drink شرب، care رعاية الحلال
   الصفات: q هادي، n مزعج، t تراثي، m عصري، f فخم، g عزيمة، k خفيف، fire نار، cook يحتاج نارًا،
           pow كهرب، need يحتاج كهربًا، wind يستر الهوا، home بيت أو خيمة
   أي تعديل في سعر أو نقاط يُعاد بعده: node kashta/tests/sim.js
   ========================================================= */
(function (root, make) { const D = make(); if (typeof module === 'object' && module.exports) module.exports = D; else root.KashtaData = D; })(typeof self !== 'undefined' ? self : this, () => {
  'use strict';
  const g = (id, n, p, v, q, fn, tg, tip) => ({ id, n, p, v, q, fn: fn.split(' '), tg: tg ? tg.split(' ') : [], tip: tip || '', k: 'g' });
  const GEAR = [
    g('mkhad', 'مخدات', 50, 10, 2, 'seat', 'q'), g('marka', 'مركى', 150, 20, 2, 'seat', 'q t', 'يسند الظهر'), g('madda', 'مدّات', 150, 25, 2, 'seat', 't'), g('table', 'طاولة خشب واطية', 150, 25, 1, 'seat', 'm'), g('zoliya', 'زولية حمراء', 250, 35, 1, 'seat', 'f g'), g('chairs', 'كراسي رحلات', 250, 35, 1, 'seat', 'm k', 'ما تركب مع الجلسة الأرضية'), g('sadu', 'فرشة سدو', 350, 45, 1, 'seat', 't f q'), g('jalsa', 'جلسة عربية كاملة', 450, 60, 1, 'seat', 'f g q'),
    g('byt', 'بيت شعر', 500, 60, 1, 'seat warm', 't f g wind home', 'جلسة ودفا مع بعض'),
    g('samr', 'ربطة حطب سمر', 150, 20, 2, 'warm', 'fire g', 'جمره قوي ويطوّل'), g('rimth', 'ربطة رمث', 200, 25, 2, 'warm', 'fire t q', 'ريحته تزيّن الجلسة'), g('battan', 'بطانيات', 150, 20, 2, 'warm', 'q'), g('rwaq', 'رواق يستر الهوا', 200, 25, 1, 'warm', 'wind t'), g('mangal', 'منقل', 200, 25, 1, 'warm', 'fire t'), g('quick', 'خيمة سريعة', 300, 40, 1, 'warm', 'm k wind home'), g('farwa', 'فروة', 300, 40, 1, 'warm', 't q'), g('khaima', 'خيمة', 450, 55, 1, 'warm', 'g wind home'),
    g('head', 'كشاف راس', 50, 10, 1, 'light', 'm k'), g('lamps', 'حبل لمبات', 100, 20, 1, 'light', 'm g need', 'يحتاج كهرب'), g('fanous', 'فانوس', 150, 20, 2, 'light', 'q t'), g('kashaf', 'كشاف', 200, 30, 1, 'light', 'm k'), g('etrik', 'إتريك', 250, 35, 1, 'light', 't', 'سراج الكاز القديم'), g('gen', 'مولّد', 450, 55, 1, 'light', 'm n pow g', 'يعطي كهرب، بس صوته مزعج'), g('batt', 'بطارية رحلات صامتة', 500, 60, 1, 'light', 'm q pow', 'كهرب بدون إزعاج'),
    g('sufra', 'سفرة وصحون', 50, 10, 2, 'food', 'g'), g('tamr', 'تمر سكري', 100, 15, 2, 'food', 't q k'), g('saj', 'صاج', 150, 20, 1, 'food', 't cook', 'يحتاج نار'), g('rice', 'رز وبهارات', 150, 25, 1, 'food', 'g'), g('grill', 'شواية', 200, 30, 1, 'food', 'm cook', 'تحتاج نار'), g('qidr', 'قدر كبير', 250, 35, 1, 'food', 'g cook', 'يحتاج نار'), g('ezba', 'عزبة', 400, 50, 1, 'food drink', 't', 'عدة الطبخ والقهوة في صندوق'), g('cooler', 'ثلاجة', 400, 50, 1, 'food drink', 'm need', 'تحتاج كهرب'),
    g('thermos', 'ترمس', 50, 10, 2, 'drink', 'k q'), g('bun', 'بن وهيل', 100, 15, 2, 'drink', 't q'), g('mihmas', 'محماس', 150, 20, 1, 'drink', 't', 'يحمس البن'), g('shai', 'إبريق شاي وبيالات', 200, 25, 2, 'drink', 'q'), g('tank', 'تانكي ماء', 250, 35, 1, 'drink care', 'water', 'شرب لكم، وماء للحلال'), g('dallah', 'دلة وفناجيل', 300, 40, 1, 'drink', 't q'),
    g('alaf', 'علف', 150, 20, 3, 'care', 'feed'), g('hod', 'حوض ماء', 150, 20, 2, 'care', 'water'), g('shabak', 'شبك', 250, 30, 3, 'care', 'fence')
  ];
  // السلالات: harri حري، naimi نعيمي، najdi نجدي، ardi ماعز عارضي، camel إبل عادية، zain مزاين. gen: h مذكر، f مؤنث
  const s = (id, n, br, p, v, sex, x) => ({ id, n, br, p, v, q: 1, k: 's', sex, x: x || '' });
  const STOCK = [
    s('harri1', 'طلي حري', 'harri', 300, 45, 'h'), s('ardi1', 'عنز عارضية', 'ardi', 300, 60, 'f'), s('naimi1', 'طلي نعيمي', 'naimi', 350, 65, 'h'), s('harri2', 'كبش حري', 'harri', 400, 70, 'h'), s('ardi2', 'تيس عارضي', 'ardi', 400, 70, 'h'), s('naimi2', 'نعجة نعيمية', 'naimi', 450, 75, 'f'), s('najdi1', 'نعجة نجدية', 'najdi', 500, 80, 'f'), s('naimi3', 'كبش نعيمي', 'naimi', 600, 90, 'h'), s('najdi2', 'كبش نجدي', 'najdi', 700, 100, 'h'),
    s('qaoud', 'قعود أحمر', 'camel', 800, 115, 'h'), s('bakra', 'بكرة شقحا', 'camel', 900, 125, 'f', 'milk'), s('naqa', 'ناقة حمرا حلوب', 'camel', 1000, 140, 'f', 'milk'),
    s('safra', 'الصفرا', 'zain', 1200, 180, 'f', 'milk'), s('shala', 'الشعلا', 'zain', 1400, 185, 'f', 'milk'), s('malha', 'الملحا', 'zain', 1600, 195, 'f', 'milk'), s('wadha', 'الوضحا', 'zain', 1800, 200, 'f', 'milk')
  ];
  const BR = { harri: 'حري', naimi: 'نعيمي', najdi: 'نجدي', ardi: 'ماعز عارضي', camel: 'إبل', zain: 'مزاين' };
  const FN = { seat: 'جلسة', warm: 'دفا', light: 'نور', food: 'أكل', drink: 'شرب', care: 'رعاية' };
  // الاسم القصير لبطاقة السوق
  const SHORT = { table: 'طاولة', jalsa: 'جلسة عربية', zoliya: 'زولية حمرا', chairs: 'كراسي', samr: 'حطب سمر', rimth: 'حطب رمث', rwaq: 'رواق', batt: 'بطارية', sufra: 'سفرة', shai: 'إبريق شاي', dallah: 'دلة وفناجيل', rice: 'رز وبهارات', naqa: 'ناقة حلوب' };
  const BY = {}; [...GEAR, ...STOCK].forEach((x) => { BY[x.id] = x; x.sn = SHORT[x.id] || x.n; });
  return { GEAR, STOCK, BR, FN, BY };
});
