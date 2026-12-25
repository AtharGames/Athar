/* =========================================================
   صَكّ | أثَر للألعاب (مسابقة السوق العقاري على خريطة شمال الرياض)
   - من ٢ إلى ٦ مجموعات، و٤ أو ٥ أو ٦ جولات
   - كل جولة: نشرة أسعار، ثم سؤال لكل مجموعة (الصح بـ١٠ آلاف)، وبيع وشراء حر على الخريطة
   - ست خرائط (شمال، شرق، غرب، جنوب، وسط، الرياض كاملة) بـ١٨ حيًّا لكل خريطة، وصك واحد لكل حي
   - جداول أسعار اللعبة الأصلية (أو أسعار مفاجئة)
   - مبايعة بين المجموعات بأي سعر، وبيع اختياري للمكتب بسعر اليوم
   - أسئلة من البنوك أو المقدّم أو بدون (assets/athar-quiz.js)
   - تراجع بلا حد، وحفظ تلقائي للمتابعة
   ========================================================= */
(() => {
  'use strict';

  const S = window.AtharSound || { on: false, toggle: () => false, tongue() {}, drop() {}, chirp() {}, sigh() {}, whoosh() {}, gust() {}, winner() {} };
  const Q = window.AtharQuiz || null;
  const M = window.SKM;

  // ---------- ثوابت ----------
  const COLORS = ['#E8554E', '#E59A1C', '#1FA971', '#8257E5', '#E0559B', '#0FA3B1'];
  const DEF_NAMES = ['النماء', 'الإخاء', 'العطاء', 'الفرسان', 'النجوم', 'الشهب'];
  const PRIZE = 10000;
  const THEMES = ['deed', 'sand', 'light', 'navy', 'blue'];
  const ATHAR_THEMES = ['light', 'navy', 'blue'];
  const THEME_KEY = 'athar-sak-theme', CFG_KEY = 'athar-sak-cfg', SAVE_KEY = 'athar-sak-save';

  // الأحياء بترتيب جداول اللعبة: الاسم، مضلّع الحي، مركز الكتابة، لون الحي في الخريطة الأصلية
  const NORTH = [
    { n: 'بنبان', pts: '96,150 62,104 232,20 640,20 640,150', c: [385, 92], hue: '#E9B100', big: 1 },
    { n: 'القيروان', pts: '96,150 280,150 280,330 110,330 72,240', c: [185, 245], hue: '#9CCB3B', big: 1 },
    { n: 'النرجس', pts: '460,150 640,150 640,430 460,430', c: [550, 292], hue: '#1FA2D6', big: 1 },
    { n: 'الملقا', pts: '110,330 280,330 280,450 110,450', c: [195, 394], hue: '#E5262B' },
    { n: 'حطين', pts: '110,450 230,450 230,640 122,640', c: [172, 548], hue: '#2A9BD3' },
    { n: 'العقيق', pts: '230,450 280,450 280,540 335,540 335,640 230,640', c: [282, 594], hue: '#F2A77B' },
    { n: 'الياسمين', pts: '280,330 460,330 460,430 280,430', c: [370, 384], hue: '#F2B600' },
    { n: 'الصحافة', pts: '280,430 390,430 390,540 280,540', c: [335, 489], hue: '#F4C9A8' },
    { n: 'الربيع', pts: '390,430 500,430 500,540 390,540', c: [445, 489], hue: '#E9D2BC' },
    { n: 'الغدير', pts: '335,540 445,540 445,640 335,640', c: [390, 594], hue: '#B79AC8' },
    { n: 'النفل', pts: '445,540 555,540 555,640 445,640', c: [500, 594], hue: '#F08FA0' },
    { n: 'المروج', pts: '400,655 520,655 520,752 400,752', c: [460, 707], hue: '#F2C230' },
    { n: 'المصيف', pts: '520,655 640,655 640,752 520,752', c: [580, 707], hue: '#F5D36B' },
    { n: 'الوادي', pts: '555,540 665,540 665,640 555,640', c: [610, 594], hue: '#F3B49B' },
    { n: 'الندى', pts: '500,430 610,430 610,540 500,540', c: [555, 489], hue: '#F07A1F' },
    { n: 'جامعة الإمام', pts: '610,430 640,430 775,505 775,540 610,540', c: [690, 503], hue: '#19A64A', sm: 1, bl: 1 },
    { n: 'الفلاح', pts: '665,540 775,540 775,640 665,640', c: [720, 594], hue: '#E6D21F' },
    { n: 'العارض', pts: '280,150 460,150 460,330 280,330', c: [370, 245], hue: '#7C8F2A', big: 1 }
  ];
  // بقية الخرائط: مخططات مبسّطة بنفس المقاس، ١٨ حيًّا لكل خريطة
  const HUES = ['#E9B100', '#9CCB3B', '#1FA2D6', '#E5262B', '#2A9BD3', '#F2A77B', '#F2B600', '#F4C9A8', '#E9D2BC', '#B79AC8', '#F08FA0', '#F2C230', '#F5D36B', '#F3B49B', '#F07A1F', '#19A64A', '#E6D21F', '#7C8F2A'];
  const R = (n, x1, x2, y1, y2, o) => Object.assign({ n, pts: `${x1},${y1} ${x2},${y1} ${x2},${y2} ${x1},${y2}`, c: [(x1 + x2) / 2, (y1 + y2) / 2 + 4] }, o || {});
  const P = (n, pts, c, o) => Object.assign({ n, pts, c }, o || {});
  const EAST = [
    P('الرمال', '60,60 150,20 520,20 520,160 60,160', [300, 98], { big: 1 }),
    R('الجنادرية', 520, 775, 20, 300, { big: 1 }), R('النظيم', 520, 775, 300, 470, { big: 1 }),
    P('خشم العان', '520,470 775,470 775,752 610,752 610,650 520,610', [668, 585], { big: 1 }),
    P('السلي', '290,490 520,490 520,610 610,650 610,752 290,752', [440, 640], { big: 1 }),
    R('غرناطة', 60, 175, 160, 270), R('قرطبة', 175, 290, 160, 270), R('المونسية', 290, 405, 160, 270), R('اليرموك', 405, 520, 160, 270),
    R('الحمراء', 60, 175, 270, 380), R('إشبيلية', 175, 290, 270, 380), R('الخليج', 290, 405, 270, 380), R('النهضة', 405, 520, 270, 380),
    R('القدس', 60, 175, 380, 490), R('الروضة', 175, 290, 380, 490), R('النسيم', 290, 520, 380, 490),
    R('الريان', 60, 175, 490, 600), R('الروابي', 175, 290, 490, 600)
  ];
  const SOUTH = [
    R('الحزم', 60, 180, 60, 170), R('الشفا', 180, 300, 60, 170), R('المروة', 300, 410, 60, 170), R('اليمامة', 410, 520, 60, 170),
    R('العزيزية', 520, 640, 60, 170), R('الدار البيضاء', 640, 775, 60, 170, { sm: 1 }),
    R('ديراب', 60, 190, 170, 280), R('عكاظ', 190, 320, 170, 280), R('بدر', 320, 470, 170, 390, { big: 1 }),
    R('المنصورية', 470, 610, 170, 280), R('طيبة', 610, 775, 170, 280),
    R('نمار', 60, 190, 280, 390), R('أحد', 190, 320, 280, 390), R('المصانع', 470, 610, 280, 390),
    R('المصفاة', 610, 775, 280, 510, { big: 1 }),
    P('عريض', '60,390 470,390 470,650 300,752 60,650', [255, 540], { big: 1 }),
    P('الحائر', '470,390 610,390 610,510 680,510 680,752 300,752 470,650', [565, 625], { big: 1 }),
    P('هيت', '680,510 775,510 775,700 680,752', [727, 612])
  ];
  const ALL = [
    P('بنبان', '130,70 220,20 510,20 510,150 130,150', [335, 92], { big: 1 }),
    R('الملقا', 130, 257, 150, 270), R('الياسمين', 257, 384, 150, 270), R('النرجس', 384, 510, 150, 270),
    R('الرمال', 510, 775, 20, 230, { big: 1 }), R('الجنادرية', 640, 775, 230, 420), R('النسيم', 510, 640, 230, 420),
    R('عرقة', 130, 257, 270, 400), R('العليا', 257, 384, 270, 400), R('الملز', 384, 510, 270, 400),
    R('لبن', 60, 257, 400, 520), R('الديرة', 257, 384, 400, 520), R('العزيزية', 384, 510, 400, 520),
    R('السلي', 510, 775, 420, 560, { big: 1 }),
    P('طويق', '60,520 257,520 257,640 100,640', [168, 584]), R('الشفا', 257, 384, 520, 640),
    P('عريض', '100,640 384,640 384,752 200,752', [272, 700]),
    P('الحائر', '384,520 510,520 510,560 640,560 640,752 384,752', [512, 660], { big: 1 })
  ];
  const WEST = [
    R('عرقة', 560, 775, 20, 160, { big: 1 }), R('الهدا', 620, 775, 160, 270),
    P('المهدية', '60,190 240,110 400,110 400,270 60,270', [250, 204], { big: 1 }),
    P('ظهرة لبن', '400,110 560,110 560,160 620,160 620,270 400,270', [508, 208]),
    R('لبن', 60, 310, 270, 380), R('العريجاء', 310, 430, 270, 380), R('ظهرة البديعة', 430, 560, 270, 380, { sm: 1 }),
    R('البديعة', 560, 670, 270, 380), R('الدريهمية', 670, 775, 270, 380, { sm: 1 }),
    R('طويق', 60, 310, 380, 520, { big: 1 }), R('السويدي', 310, 450, 380, 490), R('شبرا', 450, 580, 380, 490), R('الزهرة', 580, 775, 380, 490),
    R('العوالي', 310, 450, 490, 600), R('نمار', 450, 610, 490, 600), R('الحزم', 610, 775, 490, 600),
    P('ضاحية نمار', '60,520 310,520 310,600 450,600 450,752 140,752 60,680', [270, 668], { big: 1 }),
    R('ديراب', 450, 775, 600, 752, { big: 1 })
  ];
  const CENTER = [
    R('الناصرية', 60, 230, 20, 170), R('المربع', 230, 420, 20, 170), R('الوزارات', 420, 590, 20, 170), R('الضباط', 590, 775, 20, 170),
    R('عليشة', 60, 200, 170, 290), R('الفوطة', 200, 350, 170, 290), R('ثليم', 350, 500, 170, 290),
    R('الملز', 500, 775, 170, 410, { big: 1 }),
    R('أم سليم', 60, 200, 290, 410), R('الشميسي', 200, 350, 290, 410), R('البطحاء', 350, 500, 290, 410),
    R('عتيقة', 60, 230, 410, 530), R('الديرة', 230, 400, 410, 530), R('المرقب', 400, 560, 410, 530), R('العود', 560, 775, 410, 530),
    P('منفوحة', '60,530 400,530 400,752 230,752 230,640 60,640', [235, 589]),
    R('غبيرة', 400, 580, 530, 752, { big: 1 }), R('الخالدية', 580, 775, 530, 752, { big: 1 })
  ];
  [EAST, SOUTH, ALL, WEST, CENTER].forEach((m) => m.forEach((d, i) => { d.hue = HUES[i]; }));
  const compass = (x, y) => `<g class="compass" transform="translate(${x} ${y})"><circle r="24"/><path d="M0-17L6 0 0 17-6 0z"/><text y="-28">ش</text></g>`;
  // لكل خريطة: العنوان، أحياؤها، زخرفة الطرق، وترتيب أعمدة جداول الأسعار عليها (col: رقم الحي ← عمود الجدول)
  const MAPS = {
    north: { t: 'شمال الرياض', s: 'خريطة اللعبة الأصلية', D: NORTH, col: (i) => i, decor: `
        <path class="rd" d="M34 40Q40 190 70 300T96 470V760"/><path class="rd" d="M96 647H790"/><path class="rd" d="M648 424L790 503"/>
        <text class="rl" transform="translate(52 400) rotate(-88)">طريق الملك خالد</text>
        <text class="rl" x="255" y="676">الدائري الشمالي</text>
        <text class="rl" transform="translate(722 452) rotate(29)">الدائري الشرقي</text>
        <text class="rl ap" transform="translate(712 290) rotate(90)">مطار الملك خالد الدولي</text>
        <path class="plane" transform="translate(712 140) rotate(180) scale(1.5)" d="M0-13c1.6 0 2.4 2 2.4 4.4V-2l11 6.6v2.6l-11-3.4v6l3.2 2.4v2L0 14.6l-5.6 1.6v-2l3.2-2.4v-6l-11 3.4V6.6L-2.4-2v-6.6C-2.4-11-1.6-13 0-13z"/>
        ${compass(150, 716)}<text class="cart" x="716" y="72">شمال الرياض</text>` },
    east: { t: 'شرق الرياض', s: 'من الروضة إلى الجنادرية', D: EAST, col: (i) => (i * 7 + 3) % 18, decor: `
        <path class="rd" d="M46 150V618H286"/>
        <text class="rl" transform="translate(34 385) rotate(-90)">الدائري الشرقي</text>
        <text class="rl" x="170" y="646">طريق خريص</text>
        ${compass(84, 708)}<text class="cart" x="200" y="722">شرق الرياض</text>` },
    south: { t: 'جنوب الرياض', s: 'من الشفا إلى الحائر', D: SOUTH, col: (i) => (i * 5 + 11) % 18, decor: `
        <path class="rd" d="M60 42H775"/>
        <text class="rl" x="418" y="30">الدائري الجنوبي</text>
        ${compass(88, 716)}<text class="cart" x="172" y="756">جنوب الرياض</text>` },
    west: { t: 'غرب الرياض', s: 'من عرقة إلى ديراب', D: WEST, col: (i) => (i * 13 + 2) % 18, decor: `
        <path class="rd" d="M252 98H556"/>
        <text class="rl" x="404" y="84">طريق مكة المكرمة</text>
        ${compass(104, 84)}<text class="cart" x="404" y="48">غرب الرياض</text>` },
    center: { t: 'وسط الرياض', s: 'من المربع إلى منفوحة', D: CENTER, col: (i) => (i * 17 + 9) % 18, decor: `
        ${compass(100, 728)}<text class="cart" x="148" y="668">وسط الرياض</text>` },
    all: { t: 'الرياض كاملة', s: 'أشهر أحياء الجهات الخمس', D: ALL, col: (i) => (i * 11 + 6) % 18, decor: `
        ${compass(707, 705)}<text class="cart" x="707" y="628">الرياض</text>` }
  };
  let D = NORTH, mapKey = 'north';
  const useMap = (k) => { mapKey = MAPS[k] ? k : 'north'; D = MAPS[mapKey].D; };
  // جداول الأسعار الأصلية بالألف ريال (الجولة الأولى الكل بعشرة)
  const TABLES = [
    [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
    [14, 11, 6, 12, 10, 12, 11, 13, 9, 8, 3, 12, 14.5, 8, 12, 10.5, 15, 13],
    [14, 13.5, 7, 15, 11, 10, 12, 20, 12, 4, -2, 14, 17, 12, 11.5, 8, 13, 15],
    [13, 10, 6.5, 11.5, 8, 13, 9, 5, 10, 16, 4, 11, 13.5, 7, 11, 9.5, 14, 12],
    [12, 13, 8, 13.5, 9, 13, 11, 17, 8, 6, 0, 13.5, 15, 10, 13, 8.5, 12, 11],
    [12, 9, 7, 11, 10, 9, 8.5, 6, 12, 14, 5, 9, 11.5, 10, 10.5, 9.5, 13, 11]
  ];

  // ---------- العبارات العفوية ----------
  const TX = {
    turn: ['دور فريق الطحاطيح {t}', 'دور الأساطير {t}', 'يله دوركم {t}', 'السؤال عليكم يا {t}، ركّزوا', 'فرصتكم يا {t}… لا تضيّعونها'],
    right: ['كفو يا {t}!', 'يا سلام عليكم يا {t}!', 'ضربة معلّم يا {t}!', 'عداكم العيب يا {t}!', 'هذا الشغل يا {t}!'],
    wrong: ['أفا! الجواب غلط', 'وييين خطأ!', 'راحت عليكم يا {t}!', 'معليش يا {t}، الجايات أكثر'],
    buy: ['مبروك الصك يا {t}!', 'كفو يا {t}! {d} صارت لكم', 'تم الإفراغ! {d} باسم {t}', 'يا سلام! {t} حطّوا يدهم على {d}'],
    deal: ['تمت المبايعة! {d} راحت لـ{t}', 'صفقة عيني عينك! {d} صارت لـ{t}'],
    poor: ['على هونكم! الرصيد ما يكفّي', 'ممنوع يا محترم! ما معكم قيمتها'],
    win: ['الفااائز ويستاهل', 'الفائز بلا منازع', 'مبروك يا وحوش!', 'هذي الهيبة!', 'ما قصّرتوا يا أبطال!']
  };

  // ---------- أدوات ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const grp = (n) => ar(Math.abs(Math.round(n)).toLocaleString('en-US')).replace(/,/g, '٬');
  // رقم معزول حتى لا تنقلب الإشارة داخل النص العربي
  const money = (n) => `⁦${n < 0 ? '−' : ''}${grp(n)}⁩`;
  const sgn = (n) => `⁦${n > 0 ? '+' : n < 0 ? '−' : ''}${grp(n)}⁩`;
  // السعر بالألف على الخريطة: ١٤٫٥ / −٢ / مجانًا
  const fmtK = (p) => (p === 0 ? 'مجانًا' : (p < 0 ? '−' : '') + ar(String(Math.abs(p) / 1000).replace('.', '٫')));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const say = (k, v = {}) => pick(TX[k]).replace(/\{(\w)\}/g, (_, x) => v[x] || '').replace(/لـال/g, 'لل');
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* تجاهل */ } }
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, M.reduced() ? Math.min(ms, 60) : ms));
  const centerOf = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  // ---------- الأصوات (مؤثرات فقط) ----------
  const SND = {
    tap: () => S.tongue(0, 0.16),
    tick: (i = 0) => S.tongue(i * 0.045, 0.1),
    open: () => S.whoosh(true),
    close: () => S.whoosh(false),
    coin: () => { S.chirp(0, 3300); S.chirp(0.09, 3900); },
    right: () => S.right(),
    wrong: () => S.wrong(),
    stamp: () => { S.drop(150, 0, 0.42); S.drop(95, 0.03, 0.3); S.tongue(0.02, 0.3); },
    up: () => { S.whoosh(true); S.chirp(0.12, 3600); },
    down: () => { S.whoosh(false); S.drop(240, 0.1, 0.2); },
    bulletin: () => S.gust()
  };

  // ---------- الحالة ----------
  let cfg = Object.assign({ count: 3, names: DEF_NAMES.slice(), rounds: 6, prices: 'orig', office: 0, map: 'north' }, store.get(CFG_KEY, {}) || {});
  let G = null, quiz = null, history = [], busy = false, shown = {};

  const saveCfg = () => store.set(CFG_KEY, cfg);
  const save = () => { if (G) store.set(SAVE_KEY, G); };
  const snap = () => { history.push(JSON.stringify(G)); if (history.length > 60) history.shift(); $('#undoBtn').hidden = false; };
  const price = (i, r = G.round) => G.prices[r][i];
  const worth = (t) => G.teams[t].cash + G.owner.reduce((s, o, i) => s + (o === t ? price(i) : 0), 0);
  const deeds = (t) => G.owner.filter((o) => o === t).length;

  // أسعار مفاجئة: تتحرك حول السعر السابق بقفزات نص ألف، مع حي ينهار وحي يطير كل جولة
  function randomPrices(rounds) {
    const out = [TABLES[0].slice()];
    for (let r = 1; r < rounds; r++) {
      const prev = out[r - 1];
      const row = prev.map((p) => Math.max(2, Math.min(20, Math.round((p * 0.45 + (4 + Math.random() * 13) * 0.55) * 2) / 2)));
      const crash = Math.floor(Math.random() * 18); let boom = Math.floor(Math.random() * 18);
      if (boom === crash) boom = (boom + 7) % 18;
      row[crash] = pick([-2, 0, 3, 4]); row[boom] = pick([17, 18, 20]);
      out.push(row);
    }
    return out;
  }

  function newGame() {
    const rounds = cfg.rounds;
    useMap(cfg.map);
    // الخرائط الجديدة تستعمل نفس جداول اللعبة بترتيب أعمدة خاص بكل خريطة
    const col = MAPS[mapKey].col;
    const tables = cfg.prices === 'rand' ? randomPrices(rounds) : TABLES.slice(0, rounds).map((row) => row.map((_, i) => row[col(i)]));
    G = {
      teams: Array.from({ length: cfg.count }, (_, i) => ({ name: (cfg.names[i] || '').trim() || DEF_NAMES[i], color: COLORS[i], cash: 0 })),
      map: mapKey, rounds, round: 0, prices: tables.map((row) => row.map((k) => Math.round(k * 1000))),
      owner: Array(18).fill(-1), paid: Array(18).fill(0),
      turn: 0, asked: 0, office: +cfg.office,
      qset: quiz ? quiz.get() : { src: 'none' }
    };
    history = []; shown = {};
    $('#undoBtn').hidden = true;
    if (G.qset.src === 'none') G.teams.forEach((t) => { t.cash += PRIZE; });
    save();
  }

  // =========================================================
  // واجهة عامة
  // =========================================================
  function setTheme(t) {
    if (!THEMES.includes(t)) t = 'deed';
    document.documentElement.dataset.theme = t;
    store.set(THEME_KEY, t);
    if (ATHAR_THEMES.includes(t)) store.set('athar-theme', t);
    $$('.theme-dot').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)));
    const m = $('meta[name="theme-color"]');
    if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#0B1F1A';
  }
  function show(id) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
    window.scrollTo(0, 0);
  }
  let toastT = 0;
  function toast(html, color) {
    const t = $('#toast');
    t.innerHTML = html; t.hidden = false;
    t.style.setProperty('--tc', color || 'var(--gold)');
    M.land(t, { y: -30, scale: 0.8, dur: 520 });
    clearTimeout(toastT);
    toastT = setTimeout(async () => { await M.leave(t); t.hidden = true; }, 2300);
  }
  function confirmBox({ title, text = '', yes = 'إيه', no = 'لا، هوّنت' }) {
    return new Promise((res) => {
      const m = $('#modal');
      $('#modalTitle').textContent = title; $('#modalText').textContent = text;
      $('#modalYes').textContent = yes; $('#modalNo').textContent = no;
      m.hidden = false; M.land($('.modal-card', m), { y: 40, scale: 0.8 });
      const done = (v) => { m.hidden = true; $('#modalYes').onclick = $('#modalNo').onclick = null; res(v); };
      $('#modalYes').onclick = () => { SND.tap(); done(true); };
      $('#modalNo').onclick = () => { SND.tap(); done(false); };
    });
  }

  // =========================================================
  // الإعدادات
  // =========================================================
  function renderSetup() {
    $('#counts').innerHTML = [2, 3, 4, 5, 6].map((n) => `<button class="chip" data-v="${n}" aria-pressed="${cfg.count === n}">${ar(n)}</button>`).join('');
    $('#teamInputs').innerHTML = Array.from({ length: cfg.count }, (_, i) => `
      <label class="team-input" style="--c:${COLORS[i]}"><i>${ar(i + 1)}</i>
        <input type="text" maxlength="18" data-i="${i}" value="${esc(cfg.names[i] || DEF_NAMES[i])}" aria-label="اسم المجموعة ${ar(i + 1)}"></label>`).join('');
    const mark = (id, v) => $$(`#${id} .chip`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(v))));
    mark('mapChips', MAPS[cfg.map] ? cfg.map : 'north'); mark('roundChips', cfg.rounds); mark('priceChips', cfg.prices); mark('officeChips', cfg.office);
    const sv = store.get(SAVE_KEY, null);
    $('#resumeCard').hidden = !sv;
    if (sv) $('#resumeText').textContent = `${(MAPS[sv.map] || MAPS.north).t} · الجولة ${ar(sv.round + 1)} من ${ar(sv.rounds)} · ${sv.teams.map((t) => t.name).join('، ')}`;
  }
  function bindSetup() {
    const chipSet = (id, key, cast = (v) => v) => $(`#${id}`).addEventListener('click', (e) => {
      const b = e.target.closest('.chip'); if (!b) return;
      cfg[key] = cast(b.dataset.v); saveCfg(); renderSetup(); SND.tap(); M.press($(`#${id} [data-v="${b.dataset.v}"]`));
    });
    chipSet('counts', 'count', Number); chipSet('mapChips', 'map'); chipSet('roundChips', 'rounds', Number); chipSet('priceChips', 'prices'); chipSet('officeChips', 'office', Number);
    $('#teamInputs').addEventListener('input', (e) => { const i = e.target.dataset.i; if (i != null) { cfg.names[i] = e.target.value; saveCfg(); } });
    $('#startBtn').addEventListener('click', async () => {
      if (store.get(SAVE_KEY, null) && !(await confirmBox({ title: 'تبي تهدم كل شي وتبدأ من جديد؟', text: 'السوق المحفوظ بيروح عليكم.', yes: 'إيه، من جديد' }))) return;
      store.del(SAVE_KEY); newGame(); enterGame(true);
    });
    $('#resumeBtn').addEventListener('click', () => { G = store.get(SAVE_KEY, null); if (!G) return; useMap(G.map); history = []; shown = {}; enterGame(false); });
    $('#discardBtn').addEventListener('click', async () => {
      if (!(await confirmBox({ title: 'تبي تهدم كل شي وتبدأ من جديد؟', text: 'السوق المحفوظ بيروح عليكم.', yes: 'إيه، من جديد' }))) return;
      store.del(SAVE_KEY); renderSetup();
    });
  }

  // =========================================================
  // الخريطة
  // =========================================================
  function buildMap() {
    const mp = MAPS[mapKey];
    const roads = `<g class="roads" aria-hidden="true">${mp.decor}</g>`;
    $('#map').setAttribute('aria-label', `خريطة أحياء ${mp.t}`);
    $('#brandSub').textContent = `السوق العقاري · ${mp.t}`;
    const ds = D.map((d, i) => {
      const [x, y] = d.c, fs = d.big ? 30 : d.sm ? 17 : 21, cw = d.big ? 96 : 78, ch = d.big ? 36 : 30;
      const ny = d.big ? y - 14 : y - 9, cy = d.big ? y + 2 : y + 2;
      return `<g class="d" data-i="${i}" tabindex="0" role="button" style="--hue:${d.hue}">
        <polygon class="shape" points="${d.pts}"/>
        <polygon class="flash" points="${d.pts}"/>
        <text class="dn" x="${x}" y="${ny}" style="font-size:${fs}px">${d.n}</text>
        <g class="chip" style="transform-origin:${x}px ${cy + ch / 2}px">
          <rect x="${x - cw / 2}" y="${cy}" width="${cw}" height="${ch}" rx="${ch / 2}"/>
          <text class="cp" x="${x}" y="${cy + ch / 2 + (d.big ? 9 : 7.5)}" style="font-size:${d.big ? 25 : 21}px"><tspan class="cv"></tspan><tspan class="ca" dx="5"></tspan></text>
        </g>
        <g class="own" transform="translate(${d.big ? x + 76 : d.bl ? x - 58 : x + 36} ${d.big ? ny - 10 : d.bl ? y - 44 : y - 39})"><circle r="${d.big ? 15 : 11.5}"/><text y="${d.big ? 7 : 5.5}" style="font-size:${d.big ? 20 : 15}px"></text></g>
      </g>`;
    }).join('');
    $('#map').innerHTML = roads + ds;
  }
  const dEl = (i) => $(`#map .d[data-i="${i}"]`);
  function paintDistrict(i, { withPrice = true } = {}) {
    const g = dEl(i), o = G.owner[i], p = price(i), prev = G.round ? price(i, G.round - 1) : p;
    g.classList.toggle('owned', o >= 0);
    g.style.setProperty('--tc', o >= 0 ? G.teams[o].color : 'transparent');
    $('.own text', g).textContent = o >= 0 ? ar(o + 1) : '';
    if (withPrice) {
      $('.cv', g).textContent = fmtK(p);
      $('.ca', g).textContent = p > prev ? '▲' : p < prev ? '▼' : '';
      g.classList.toggle('up', p > prev); g.classList.toggle('down', p < prev);
    }
    const st = o >= 0 ? `صك ${G.teams[o].name}` : 'متاحة';
    g.setAttribute('aria-label', `${D[i].n}، ${p === 0 ? 'مجانًا' : money(p) + ' ريال'}، ${st}`);
  }
  const paintMap = () => D.forEach((_, i) => paintDistrict(i));

  function renderTicker() {
    const items = D.map((d, i) => {
      const p = price(i), prev = G.round ? price(i, G.round - 1) : p, df = p - prev;
      return `<span class="tk ${df > 0 ? 'up' : df < 0 ? 'down' : ''}"><b>${d.n}</b><em>${fmtK(p)}</em>${df ? `<i>${df > 0 ? '▲' : '▼'} ${fmtK(Math.abs(df))}</i>` : '<i>ثابت</i>'}</span>`;
    }).join('');
    $('#ticker').innerHTML = items + items;
  }

  // =========================================================
  // المجموعات والدور
  // =========================================================
  function renderTeams() {
    const ranks = G.teams.map((_, i) => worth(i));
    const best = Math.max(...ranks);
    $('#teams').innerHTML = G.teams.map((t, i) => `
      <button class="team ${i === G.turn && askingOpen() ? 'on' : ''}" data-t="${i}" style="--c:${t.color}" aria-label="${esc(t.name)}، الرصيد ${money(t.cash)} ريال">
        <span class="t-no">${ar(i + 1)}</span>
        <span class="t-main"><b>${esc(t.name)}</b><small>${deeds(i) ? `${ar(deeds(i))} ${deeds(i) > 2 && deeds(i) < 11 ? 'صكوك' : deeds(i) === 2 ? 'صكّين' : 'صك'} · الثروة ${money(ranks[i])}` : 'بدون أراضي'}</small></span>
        <span class="t-cash"><em data-cash="${i}">${money(shown[i] != null ? shown[i] : t.cash)}</em><small>ريال</small></span>
        ${ranks[i] === best && best > 0 && ranks.some((r) => r < best) ? '<span class="t-top" aria-hidden="true">الأغنى</span>' : ''}
      </button>`).join('');
    G.teams.forEach((t, i) => {
      const el = $(`[data-cash="${i}"]`), from = shown[i] != null ? shown[i] : t.cash;
      if (from !== t.cash) { M.countUp(el, from, t.cash, money, 650); M.pop(el.closest('.team'), 1.04); }
      shown[i] = t.cash;
    });
  }
  const askingOpen = () => G.qset.src !== 'none' && G.asked < G.teams.length;

  function renderTurn(animate) {
    const box = $('#turn'), last = G.round === G.rounds - 1;
    $('#roundPill').innerHTML = `<i></i>الجولة <b>${ar(G.round + 1)}</b> من ${ar(G.rounds)}`;
    $('#nextBtn').textContent = last ? 'قفّل السوق وقيّم' : 'الجولة الجاية';
    $('#nextBtn').classList.toggle('pulse', !askingOpen());
    if (askingOpen()) {
      const t = G.teams[G.turn];
      box.style.setProperty('--c', t.color);
      box.innerHTML = `<p class="kicker">سؤال بـ${money(PRIZE)} ريال · ${ar(G.asked + 1)} من ${ar(G.teams.length)}</p>
        <h2>${esc(say('turn', { t: t.name }))}</h2>
        <div class="turn-row"><button class="btn btn-primary btn-big" id="askBtn">${G.qset.src === 'host' ? 'يا مقدّم، اسألهم' : 'اعرض السؤال'}</button>
        <button class="btn btn-ghost btn-sm" id="skipBtn">تجاوز الدور</button></div>`;
    } else {
      box.style.setProperty('--c', 'var(--gold)');
      box.innerHTML = `<p class="kicker">${G.qset.src === 'none' ? `كل مجموعة استلمت ${money(PRIZE)} ريال` : 'خلصت أسئلة الجولة'}</p>
        <h2>السوق مفتوح… بيعوا واشتروا</h2>
        <p class="muted">${last ? 'آخر جولة! بعدها نقيّم الأراضي بسعر اليوم ونعلن الأغنى.' : 'اللي يبي يشتري يشتري الحين… الأسعار بتتغيّر الجولة الجاية!'}</p>`;
    }
    if (animate) { M.word($('h2', box)); M.stagger($$('.btn', box), M.land, { y: 24, scale: 0.85, dur: 480 }); }
  }
  function renderGame() { paintMap(); renderTeams(); renderTurn(false); renderTicker(); }

  // ---------- السؤال ----------
  function ask() {
    if (busy || !askingOpen()) return;
    const ti = G.turn, t = G.teams[ti];
    const doneQ = (r) => {
      if (r === 'cancel') return;
      snap();
      if (r === 'right') { t.cash += PRIZE; }
      G.asked++; G.turn = (G.turn + 1) % G.teams.length;
      save(); renderTeams(); renderTurn(true);
      if (r === 'right') { coinBurst(ti, PRIZE); toast(esc(say('right', { t: t.name })) + ` <b>${sgn(PRIZE)}</b>`, 'var(--up)'); }
      else { M.shake($(`.team[data-t="${ti}"]`)); toast(esc(say('wrong', { t: t.name })), 'var(--down)'); }
    };
    if (!Q) return doneQ('right');
    Q.ask({
      settings: G.qset, team: { name: t.name, color: t.color }, cancel: true,
      rightText: `${money(PRIZE)} ريال بالجيب… اشتروا ولا احفظوها؟`, wrongText: 'راحت العشرة آلاف… الجايات أكثر',
      sounds: { right: SND.right, wrong: SND.wrong, tick: () => S.tongue(0, 0.15), open: SND.open },
      onDone: doneQ
    });
  }
  function skip() {
    if (busy || !askingOpen()) return;
    snap(); G.asked++; G.turn = (G.turn + 1) % G.teams.length; save(); SND.close();
    renderTeams(); renderTurn(true);
  }
  // احتفال كسب المبلغ: شرارات ذهبية وحلقة ورقم يطير من بطاقة المجموعة
  function coinBurst(ti, amount) {
    const el = $(`.team[data-t="${ti}"] .t-cash`); if (!el) return;
    const [x, y] = centerOf(el);
    M.ring(x, y, G.teams[ti].color, 150);
    M.sparks(x, y, ['#F5C542', '#FFE9A6', G.teams[ti].color], 16, 80);
    flyLabel(x, y, sgn(amount), amount >= 0 ? 'var(--up)' : 'var(--down)');
  }
  function flyLabel(x, y, text, color) {
    if (M.reduced()) return;
    const f = document.createElement('b');
    f.className = 'fly'; f.textContent = text; f.style.cssText = `left:${x}px;top:${y}px;color:${color}`;
    document.body.appendChild(f);
    const a = M.anim(f, [{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-110%) scale(1.15)', opacity: 1, offset: 0.25 }, { transform: 'translate(-50%,-260%) scale(1)', opacity: 0 }], { duration: 1100, easing: M.E.out });
    if (a) a.onfinish = () => f.remove(); else f.remove();
  }

  // =========================================================
  // ورقة الحي: شراء ومبايعة
  // =========================================================
  let sheetOpen = false, dealPrice = 0;
  function openSheet(html, fromEl) {
    const w = $('#sheetWrap'), s = $('#sheet');
    s.innerHTML = html; w.hidden = false; sheetOpen = true;
    document.documentElement.classList.add('sheet-open');
    M.anim(w, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'linear' });
    if (fromEl && innerWidth > 700) M.flyFrom(fromEl.getBoundingClientRect(), s);
    else M.land(s, { y: 120, scale: 0.94, dur: 560 });
    M.stagger($$('.st', s), M.row);
    SND.open();
  }
  async function closeSheet() {
    if (!sheetOpen) return;
    sheetOpen = false;
    const w = $('#sheetWrap'), s = $('#sheet');
    if (!M.reduced()) await M.done(M.anim(s, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(60px) scale(.97)', opacity: 0 }], { duration: M.D.exit, easing: M.E.in }));
    s.getAnimations().forEach((a) => a.cancel());
    w.hidden = true; document.documentElement.classList.remove('sheet-open');
  }
  // خط السعر عبر الجولات المكشوفة
  function spark(i) {
    const ps = G.prices.slice(0, G.round + 1).map((r) => r[i]);
    if (ps.length < 2) return '';
    const mn = Math.min(...ps, 0), mx = Math.max(...ps, 12000), W = 220, H = 56;
    const X = (k) => 8 + (k / (G.rounds - 1)) * (W - 16), Y = (p) => H - 8 - ((p - mn) / (mx - mn)) * (H - 16);
    const up = ps[ps.length - 1] >= ps[ps.length - 2];
    return `<svg class="spark ${up ? 'up' : 'down'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
      <path pathLength="100" d="${ps.map((p, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(p).toFixed(1)}`).join('')}"/>
      ${ps.map((p, k) => `<circle cx="${X(k).toFixed(1)}" cy="${Y(p).toFixed(1)}" r="${k === ps.length - 1 ? 5 : 3}"/>`).join('')}</svg>`;
  }
  function districtSheet(i) {
    const d = D[i], p = price(i), prev = G.round ? price(i, G.round - 1) : p, df = p - prev, o = G.owner[i];
    const teamBtn = (t, ti, cost, act) => `<button class="pick st" data-${act}="${ti}" style="--c:${t.color}" ${t.cash < cost ? 'disabled' : ''}>
      <i>${ar(ti + 1)}</i><b>${esc(t.name)}</b><small>${t.cash < cost ? 'الرصيد ما يكفّي' : `معهم ${money(t.cash)}`}</small></button>`;
    let body;
    if (o < 0) {
      body = `<p class="s-label st">${p < 0 ? `سعرها بالسالب! اللي ياخذها يستلم فوقها ${money(-p)} ريال` : p === 0 ? 'اليوم مجانًا… مين ياخذها؟' : 'مين يشتري؟'}</p>
        <div class="picks">${G.teams.map((t, ti) => teamBtn(t, ti, p, 'buy')).join('')}</div>`;
    } else {
      const ow = G.teams[o];
      dealPrice = Math.max(0, p);
      body = `<div class="s-owner st" style="--c:${ow.color}"><i>${ar(o + 1)}</i><span>الصك باسم <b>${esc(ow.name)}</b><small>اشتروها بـ${money(G.paid[i])} · ${p >= G.paid[i] ? 'ربحانة' : 'خسرانة'} ${money(Math.abs(p - G.paid[i]))}</small></span></div>
        ${G.teams.length > 1 ? `<p class="s-label st">مبايعة: بكم اتفقتوا؟</p>
        <div class="stepper st"><button class="btn btn-sm" data-step="-1000" aria-label="نقّص ألف">−</button>
          <label><input id="dealIn" type="number" inputmode="numeric" step="500" min="0" value="${dealPrice}" aria-label="سعر المبايعة"><small>ريال</small></label>
          <button class="btn btn-sm" data-step="1000" aria-label="زِد ألف">+</button></div>
        <div class="picks" id="dealPicks">${G.teams.map((t, ti) => (ti === o ? '' : teamBtn(t, ti, dealPrice, 'deal'))).join('')}</div>` : ''}
        ${G.office ? `<button class="btn btn-ghost st" data-office="1">بيعها للمكتب بسعر اليوم (${p === 0 ? 'مجانًا' : money(p)})</button>` : ''}`;
    }
    return `<button class="s-x" data-close="1" aria-label="إغلاق">✕</button>
      <div class="s-head st" style="--hue:${d.hue}">
        <div><p class="kicker">حي</p><h2>${d.n}</h2></div>
        <div class="s-price ${df > 0 ? 'up' : df < 0 ? 'down' : ''}"><b>${p === 0 ? 'مجانًا' : money(p)}</b><small>${p === 0 ? '' : 'ريال'} ${df ? `<i>${df > 0 ? '▲' : '▼'} ${money(Math.abs(df))}</i>` : ''}</small></div>
      </div>
      ${spark(i)}
      ${body}`;
  }
  function openDistrict(i) {
    if (busy) return;
    const g = dEl(i);
    M.press(g);
    SND.tap();
    openSheet(`<div data-d="${i}" class="s-body">${districtSheet(i)}</div>`, g);
  }
  function refreshDealPicks(i) {
    const o = G.owner[i], box = $('#dealPicks'); if (!box) return;
    $$('.pick', box).forEach((b) => {
      const t = G.teams[+b.dataset.deal], none = !Number.isFinite(dealPrice), bad = none || t.cash < dealPrice;
      b.disabled = bad; $('small', b).innerHTML = none ? 'اكتبوا السعر أول' : bad ? 'الرصيد ما يكفّي' : `معهم ${money(t.cash)}`;
    });
  }

  // ختم الصك: يهوي على الحي، تهتز الخريطة، وتطلع حلقة وشرارات بلون المجموعة
  async function stampOn(i, ti) {
    const g = dEl(i), t = G.teams[ti], [x, y] = centerOf($('.shape', g));
    paintDistrict(i, { withPrice: false });
    if (M.reduced()) { SND.stamp(); return; }
    const st = document.createElement('div');
    st.className = 'stamp'; st.style.cssText = `left:${x}px;top:${y}px;--c:${t.color}`;
    st.innerHTML = `<span>صَكّ</span><b>${esc(t.name)}</b>`;
    document.body.appendChild(st);
    M.anim(st, [{ transform: 'translate(-50%,-50%) rotate(-28deg) scale(2.6)', opacity: 0 }, { opacity: 1, offset: 0.5 }, { transform: 'translate(-50%,-50%) rotate(-12deg) scale(1)', opacity: 1 }], { duration: 230, easing: M.E.in });
    await wait(230);
    SND.stamp();
    M.ring(x, y, t.color, 190); M.sparks(x, y, [t.color, '#F5C542', '#fff'], 14, 85);
    M.anim($('#mapWrap'), [0, -5, 4, -3, 2, 0].map((v) => ({ transform: `translate(${v}px, ${-v * 0.6}px)` })), { duration: 300, easing: 'linear', fill: 'none' });
    M.anim(st, [{ transform: 'translate(-50%,-50%) rotate(-12deg) scale(1.12)' }, { transform: 'translate(-50%,-50%) rotate(-12deg) scale(1)' }], { duration: 380, easing: M.E.spring });
    M.pop($('.own', g), 1.5);
    setTimeout(() => { const a = M.anim(st, [{ opacity: 1 }, { opacity: 0, transform: 'translate(-50%,-70%) rotate(-12deg) scale(.9)' }], { duration: 260, easing: M.E.in }); if (a) a.onfinish = () => st.remove(); else st.remove(); }, 900);
  }
  async function buy(i, ti) {
    const p = price(i), t = G.teams[ti];
    if (G.owner[i] >= 0 || t.cash < p) { toast(esc(say('poor')), 'var(--down)'); SND.wrong(); return; }
    snap(); busy = true;
    t.cash -= p; G.owner[i] = ti; G.paid[i] = p; save();
    await closeSheet();
    await stampOn(i, ti);
    renderTeams();
    toast(esc(say('buy', { t: t.name, d: D[i].n })), t.color);
    busy = false;
  }
  async function deal(i, ti) {
    const o = G.owner[i], from = G.teams[o], to = G.teams[ti], p = dealPrice;
    if (to.cash < p) { toast(esc(say('poor')), 'var(--down)'); SND.wrong(); return; }
    snap(); busy = true;
    to.cash -= p; from.cash += p; G.owner[i] = ti; G.paid[i] = p; save();
    await closeSheet();
    await stampOn(i, ti);
    renderTeams(); coinBurst(o, p);
    toast(esc(say('deal', { t: to.name, d: D[i].n })) + ` بـ<b>${money(p)}</b>`, to.color);
    busy = false;
  }
  async function sellOffice(i) {
    const o = G.owner[i], t = G.teams[o], p = price(i);
    snap(); busy = true;
    t.cash += p; G.owner[i] = -1; G.paid[i] = 0; save();
    await closeSheet();
    paintDistrict(i); renderTeams(); SND.coin(); coinBurst(o, p);
    toast(`${esc(t.name)} باعوا ${D[i].n} للمكتب بـ<b>${money(p)}</b>`, t.color);
    busy = false;
  }

  // ---------- ورقة المجموعة: الرصيد (الفواصل التنشيطية) والاسم والصكوك ----------
  function teamSheet(ti) {
    const t = G.teams[ti];
    const mine = G.owner.map((o, i) => (o === ti ? i : -1)).filter((i) => i >= 0);
    return `<div class="s-body" data-team="${ti}"><button class="s-x" data-close="1" aria-label="إغلاق">✕</button>
      <div class="s-head st" style="--hue:${t.color}"><div><p class="kicker">المجموعة ${ar(ti + 1)}</p>
        <input class="name-in" id="nameIn" maxlength="18" value="${esc(t.name)}" aria-label="اسم المجموعة"></div>
        <div class="s-price"><b id="sheetCash">${money(t.cash)}</b><small>ريال · الثروة ${money(worth(ti))}</small></div></div>
      <p class="s-label st">فاصل تنشيطي أو تعديل؟ زِد أو نقّص الرصيد</p>
      <div class="adj st">${[10000, 5000, 1000, -1000, -5000].map((v) => `<button class="btn btn-sm ${v > 0 ? 'plus' : 'minus'}" data-adj="${v}">${sgn(v)}</button>`).join('')}</div>
      <p class="s-label st">الصكوك</p>
      <div class="deeds st">${mine.length ? mine.map((i) => `<span style="--hue:${D[i].hue}"><b>${D[i].n}</b>${price(i) === 0 ? 'مجانًا' : money(price(i))}</span>`).join('') : '<em class="muted">ما اشتروا شي للحين</em>'}</div></div>`;
  }

  // =========================================================
  // نشرة الأسعار وانتقال الجولات
  // =========================================================
  async function bulletin() {
    busy = true;
    const r = G.round;
    SND.bulletin();
    await M.banner(`<span class="mb-k">نشرة الأسعار</span><b>الجولة ${ar(r + 1)}</b>`, { color: 'var(--gold)', hold: 520 });
    renderTicker(); renderTurn(true);
    if (r === 0) { paintMap(); busy = false; return; }
    // ترتيب شعاعي من مركز الخريطة: لوحة كل حي تنقلب إلى سعرها الجديد
    const order = D.map((d, i) => ({ i, k: Math.hypot(d.c[0] - 400, d.c[1] - 400) })).sort((a, b) => a.k - b.k).map((o) => o.i);
    let best = null, worst = null;
    order.forEach((i, k) => {
      const p = price(i), prev = price(i, r - 1), df = p - prev, g = dEl(i), delay = k * 55;
      if (!best || df > best.df) best = { i, df };
      if (!worst || df < worst.df) worst = { i, df };
      setTimeout(() => {
        paintDistrict(i);
        if (df) SND.tick();
        if (M.reduced()) return;
        M.anim($('.chip', g), [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 480, easing: M.E.spring, fill: 'none' });
        if (df) {
          M.anim($('.flash', g), [{ opacity: 0.85 }, { opacity: 0 }], { duration: 900, easing: M.E.out, fill: 'none' });
          M.anim($('.ca', g), [{ transform: `translateY(${df > 0 ? 10 : -10}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, delay: 120, easing: M.E.out, fill: 'backwards' });
        }
      }, M.reduced() ? 0 : delay);
    });
    await wait(order.length * 55 + 420);
    renderTeams();
    if (best && best.df > 0) { SND.up(); const [x, y] = centerOf($('.chip', dEl(best.i))); M.ring(x, y, 'var(--up)', 170); }
    const parts = [];
    if (best && best.df > 0) parts.push(`<span class="t-up">▲ ${D[best.i].n} ${sgn(best.df)}</span>`);
    if (worst && worst.df < 0) parts.push(`<span class="t-down">▼ ${D[worst.i].n} ${sgn(worst.df)}</span>`);
    if (parts.length) toast(parts.join(' · '), 'var(--gold)');
    busy = false;
  }
  async function nextRound() {
    if (busy) return;
    const last = G.round === G.rounds - 1;
    if (askingOpen() && !(await confirmBox({ title: last ? 'خلاص، نوقف هنا؟' : 'ننتقل للجولة الجاية؟', text: 'باقي مجموعات ما جاها سؤال هالجولة.', yes: last ? 'إيه، علّن الفائز' : 'إيه، كمّلوا', no: 'لا، هوّنت' }))) return;
    if (last) {
      if (!askingOpen() && !(await confirmBox({ title: 'نقفّل السوق؟', text: 'بنقيّم الأراضي بسعر اليوم ونعلن الفائز قدّام الكل.', yes: 'إيه، علّن الفائز', no: 'لا، كمّلوا' }))) return;
      return finish();
    }
    snap();
    G.round++; G.asked = 0; G.turn = G.round % G.teams.length;
    if (G.qset.src === 'none') G.teams.forEach((t) => { t.cash += PRIZE; });
    save();
    await bulletin();
  }

  // =========================================================
  // الدخول للعب والنهاية
  // =========================================================
  async function enterGame(fresh) {
    show('screen-game');
    buildMap(); renderGame();
    // دخول متتابع: الأحياء شعاعيًا من المركز، ثم بطاقات المجموعات
    const order = $$('#map .d').map((g, i) => ({ g, k: Math.hypot(D[i].c[0] - 400, D[i].c[1] - 400) })).sort((a, b) => a.k - b.k).map((o) => o.g);
    M.stagger(order, M.land, { y: 26, scale: 0.7, dur: 560 });
    M.stagger($$('#teams .team'), M.row);
    if (fresh) await bulletin();
  }
  async function finish() {
    busy = true; snap(); G.over = true; save();
    SND.bulletin();
    await M.banner('<span class="mb-k">لحظة الحقيقة…</span><b>نقيّم الأراضي</b>', { color: 'var(--gold)', hold: 700 });
    const rows = G.teams.map((t, i) => ({ t, i, w: worth(i), land: worth(i) - t.cash, n: deeds(i) })).sort((a, b) => b.w - a.w);
    const top = rows[0].w, winners = rows.filter((r) => r.w === top);
    const tie = winners.length > 1, none = top <= 0;
    $('#endBox').innerHTML = `
      <p class="kicker">${none ? 'أفا!' : tie ? 'راس براس!' : esc(say('win'))}</p>
      <h1 class="win-name" style="--c:${none ? 'var(--text)' : winners[0].t.color}">${none ? 'ما أحد جمع شي!' : winners.map((w) => esc(w.t.name)).join(' و')}</h1>
      <p class="lead">${none ? 'شكلكم جايين تتفرجون… نعيدها؟' : tie ? `كل فريق بـ${money(top)} ريال… ما أحد غلب أحد!` : `ثروة ${money(top)} ريال… كفو والله، تستاهلون!`}</p>
      <ol class="rank">${rows.map((r, k) => `<li style="--c:${r.t.color}" class="${r.w === top && !none ? 'first' : ''}">
        <i>${ar(k + 1)}</i><span><b>${esc(r.t.name)}</b><small>رصيد ${money(r.t.cash)} + أراضي ${money(r.land)} (${ar(r.n)})</small></span>
        <em data-w="${r.w}">${money(0)}</em></li>`).join('')}</ol>
      <div class="end-row"><button class="btn btn-primary btn-big" id="againBtn">نعيدها؟</button>
        <button class="btn" id="teamsBtn">نغيّر الفرق</button><button class="btn btn-ghost" id="mapBtn">ورّني الخريطة</button></div>`;
    show('screen-end');
    let r = 'off';
    if (!none && window.AtharFinale) r = await AtharFinale.play({ list: rows.map((x) => ({ name: x.t.name, color: x.t.color, pts: x.w, text: `${money(x.w)} ريال` })), team: true, again: '#againBtn' });
    M.word($('.win-name'));
    const lis = $$('.rank li');
    M.stagger(lis, M.row);
    lis.forEach((li, k) => setTimeout(() => M.countUp($('em', li), 0, +$('em', li).dataset.w, money, 900), M.gap(k) + 200));
    if (!none) {
      if (r !== 'done') S.winner();
      M.hexConfetti($('#confetti'), { colors: winners.map((w) => w.t.color).concat(['#F5C542', '#FFE9A6', '#fff']), count: 160, dur: 2600 });
      const [x, y] = centerOf($('.win-name')); M.ring(x, y, winners[0].t.color, 260);
    } else SND.wrong();
    store.del(SAVE_KEY);
    busy = false;
  }
  function undo() {
    if (busy || !history.length) return;
    const wasOver = G.over;
    G = JSON.parse(history.pop()); shown = {};
    $('#undoBtn').hidden = !history.length;
    save(); closeSheet();
    if (wasOver) show('screen-game');
    renderGame(); S.whoosh(false);
    toast('رجّعنا الحركة… ولا كأن شي صار');
  }

  // =========================================================
  // الأحداث
  // =========================================================
  function bindGame() {
    const map = $('#map');
    map.addEventListener('click', (e) => { const g = e.target.closest('.d'); if (g) openDistrict(+g.dataset.i); });
    map.addEventListener('keydown', (e) => { const g = e.target.closest('.d'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openDistrict(+g.dataset.i); } });
    $('#teams').addEventListener('click', (e) => { const b = e.target.closest('.team'); if (!b || busy) return; SND.tap(); M.press(b); openSheet(teamSheet(+b.dataset.t), b); });
    $('#turn').addEventListener('click', (e) => {
      if (e.target.closest('#askBtn')) { M.press(e.target.closest('.btn')); ask(); }
      else if (e.target.closest('#skipBtn')) skip();
    });
    $('#nextBtn').addEventListener('click', () => { SND.tap(); nextRound(); });
    $('#endBtn').addEventListener('click', async () => {
      if (busy) return;
      if (await confirmBox({ title: 'هل تريد أن تنهي اللعبة يا محترم؟', text: 'بنقيّم الأراضي بسعر اليوم ونعلن الفائز قدّام الكل.', yes: 'إيه، خلّصنا', no: 'لا، كمّلوا' })) finish();
    });
    $('#undoBtn').addEventListener('click', undo);

    // ورقة الحي والمجموعة
    const wrap = $('#sheetWrap');
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap || e.target.closest('[data-close]')) { SND.close(); closeSheet(); return; }
      const b = e.target.closest('button'); if (!b || b.disabled || busy) return;
      const body = $('.s-body', wrap), di = body.dataset.d != null ? +body.dataset.d : -1, ti = body.dataset.team != null ? +body.dataset.team : -1;
      if (b.dataset.buy != null) buy(di, +b.dataset.buy);
      else if (b.dataset.deal != null) deal(di, +b.dataset.deal);
      else if (b.dataset.office) sellOffice(di);
      else if (b.dataset.step) {
        dealPrice = Math.max(0, (dealPrice || 0) + +b.dataset.step); $('#dealIn').value = dealPrice;
        SND.tap(); M.press(b); refreshDealPicks(di);
      } else if (b.dataset.adj) {
        const v = +b.dataset.adj, t = G.teams[ti];
        snap(); const from = t.cash; t.cash += v; save();
        M.countUp($('#sheetCash'), from, t.cash, money, 450); M.press(b);
        if (v > 0) SND.coin(); else SND.tap();
        renderTeams();
        const [x, y] = centerOf($('#sheetCash')); flyLabel(x, y, sgn(v), v > 0 ? 'var(--up)' : 'var(--down)');
      }
    });
    wrap.addEventListener('input', (e) => {
      if (e.target.id === 'dealIn') { const s = e.target.value.trim(); dealPrice = s === '' ? NaN : Math.max(0, Math.round(+s || 0)); refreshDealPicks(+$('.s-body', wrap).dataset.d); }
      else if (e.target.id === 'nameIn') { const ti = +$('.s-body', wrap).dataset.team; G.teams[ti].name = e.target.value.trim() || DEF_NAMES[ti]; save(); renderTeams(); renderTurn(false); }
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheetOpen) closeSheet(); });

    // النهاية
    $('#endBox').addEventListener('click', (e) => {
      if (e.target.closest('#againBtn')) { newGame(); enterGame(true); }
      else if (e.target.closest('#teamsBtn')) { G = null; renderSetup(); show('screen-setup'); M.stagger($$('#screen-setup .card'), M.land, { y: 30, scale: 0.92 }); }
      else if (e.target.closest('#mapBtn')) { show('screen-game'); renderGame(); }
    });

    // تموّج الضغط على الأزرار
    document.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.btn, .chip, .pick'); if (!b || b.disabled || M.reduced()) return;
      const r = b.getBoundingClientRect(), i = document.createElement('i'), sz = Math.max(r.width, r.height) * 2.2;
      i.className = 'mo-rip'; i.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;width:${sz}px;height:${sz}px`;
      b.appendChild(i); setTimeout(() => i.remove(), 600);
    });
  }

  // =========================================================
  // التشغيل
  // =========================================================
  $$('.theme-dot').forEach((b) => b.addEventListener('click', () => { setTheme(b.dataset.setTheme); S.tongue(0, 0.2); }));
  setTheme(document.documentElement.dataset.theme);
  const soundBtn = $('#soundBtn');
  const sndLabel = () => { soundBtn.setAttribute('aria-pressed', String(S.on)); soundBtn.setAttribute('aria-label', S.on ? 'اكتم الصوت' : 'شغّل الصوت'); };
  sndLabel();
  soundBtn.addEventListener('click', () => { S.toggle(); sndLabel(); toast(S.on ? 'رجّعنا الصوت' : 'سكّرنا الصوت… على راحتكم'); });

  if (Q) quiz = Q.settingsUI($('#quizBox'), { game: 'sak', def: 'diwan', labels: { diwan: { s: 'سؤال بخيارات، والصح بعشرة آلاف' }, host: { s: 'يسأل ويحكم صح أو غلط' }, none: { s: 'كل مجموعة تستلم ١٠ آلاف كل جولة' } } });
  else $('#quizBox').innerHTML = '<p class="muted">تعذّر تحميل الأسئلة، نلعب بدونها.</p>';
  renderSetup(); bindSetup(); bindGame();
  // دخول الشاشة الأولى: البطل ثم البطاقات بتتابع قصير
  M.word($('.setup-hero h1'), 80);
  M.stagger($$('#screen-setup .card, #startBtn'), M.land, { y: 34, scale: 0.92, dur: 560 });

  window.SAK = { get G() { return G; }, get D() { return D; }, MAPS };
})();
