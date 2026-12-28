/* =========================================================
   سِجَال | الشرح المتحرك قبل كل فقرة
   مشهد قصير (٨ إلى ١٢ ثانية): جولة تجريبية يلعبها اثنان من الحاضرين بشخصياتهم وأسمائهم،
   في ثلاث لقطات بجملة قصيرة لكل لقطة، ثم خلاصة من ثلاث كلمات تبقى على الشاشة.
     FZ_DEMO.play(el, { id, ind, a, b, done })  ← يرجّع دالة إيقاف
     a / b : { pid, n, c }  (المعرّف، الاسم، اللون)
     FZ_DEMO.sumHtml(id, ind)  ← الخلاصة لشاشة الجوال
   الحركة بأرقام «موشن خام»: الكلمة تهبط من ١١٤٪ و١٢px تحت (expo.out ٠٫٤٥ث)، والبطاقة بنابض واحد من ٠٫٦ و٦٠px،
   والخروج ٠٫١٨ث يتسارع لليسار، ودفعة كاميرا بطيئة، وعنصر واحد حي في الخاتمة.
   والأصوات تسجيلات حقيقية CC0 على اللحظات المهمة فقط (sounds/k-*.mp3)، بلا موسيقى.
   ========================================================= */
window.FZ_DEMO = (() => {
  'use strict';
  const F = window.FZ, { esc, ar, plus, FX } = F, CAST = window.FZ_CAST;
  const SND = ['k-card', 'k-deal', 'k-pencil', 'k-stamp', 'k-lid', 'k-click', 'k-page', 'k-slide', 'k-cup', 'k-dig'];
  const IN4 = 'cubic-bezier(.7,0,.84,0)';
  const opts = (list, cls = '') => `<div class="dm-opts ${cls}">${list.map((t, i) => `<span class="dm-opt" data-o="${i}">${t}</span>`).join('')}</div>`;
  const art = (k) => `<div class="dm-art">${window.FZ_ART ? FZ_ART(k) : ''}</div>`;
  const send = (ind, one, team) => (ind ? one : team);

  // ---------- المشاهد: كل مشهد { sum, run(s, ind) } ----------
  const D = {
    price: {
      sum: (i) => [['👀', 'شوف السلعة'], ['📱', i ? 'اكتب سعرها' : 'اقترحوا والقائد يعتمد'], ['🎯', 'الأقرب ياخذ أكثر']],
      async run(s, ind) {
        s.cap('سلعة تطلع… بكم تتوقعها؟');
        s.board(`<div class="dm-price">${art('dallah')}<span class="dm-tag">؟</span></div>`); FX.play('k-cup', 0.7, 1, 0.12); await s.w(420); FX.play('k-card', 0.6); await s.w(1500);
        s.cap(send(ind, 'كل واحد يكتب تقديره', 'اقترحوا، والقائد يعتمد الرقم'));
        await s.type(0, '٩٥'); await s.type(1, '٣٠٠'); await s.w(700);
        s.cap('كل ما قرّبت من الهدف زادت نقاطك!');
        s.board('<div class="dm-gauge"><i class="g"></i><i class="y"></i><i class="r"></i><b class="ans">١٠٠</b><span class="dot d0"></span><span class="dot d1"></span></div>'); s.colors();
        await s.w(700); s.on('.d1'); s.pts(1, 0); await s.w(800); s.on('.d0'); s.pts(0, 90); await s.w(1700);
      }
    },
    krasi: {
      sum: () => [['🤫', 'اختر كرسيك بالسر'], ['👥', 'زاحمك أحد؟ صفر'], ['🌟', 'آخر جولة كرسي بـ٢٠٠']],
      async run(s) {
        const C = window.FZ_MORE.chair, row = () => `<div class="dm-kr">${[[1, '٤٠'], [0, '١٠٠'], [2, '٧٥']].map(([i, v]) => `<div class="kr-seat"><div class="kr-top"></div>${C(i)}<b class="kr-v">${v}</b></div>`).join('')}</div>`;
        const sit = async (n, i) => { s.add(`.kr-seat:nth-child(${n}) .kr-top`, s.face(i)); FX.pop(560 + i * 60); await s.w(420); };
        s.cap('كل واحد يختار كرسيه بالسر'); s.board(row()); await s.w(1700);
        s.cap('اخترتوا نفس الكرسي؟ ينكسر!'); await sit(2, 0); await sit(2, 1);
        s.all('.kr-seat:nth-child(2)', 'crash'); FX.play('smash', 0.8); s.shake(); s.pts(0, 0); s.pts(1, 0); await s.w(1900);
        s.cap('لحالك عليه؟ نقاطه لك'); s.board(row()); await s.w(500); await sit(3, 0); s.all('.kr-seat:nth-child(3)', 'win'); s.pts(0, 75); await s.w(350); await sit(1, 1); s.all('.kr-seat:nth-child(1)', 'win'); s.pts(1, 40); await s.w(1900);
      }
    },
    tar: {
      sum: () => [['👀', 'عيونك على الشاشة'], ['👆', 'يطير صدق؟ اضغط'], ['🚫', 'ما يطير؟ لا تلمس']],
      async run(s) {
        const it = (n, t, w = '') => `<div class="dm-tr">${w}${window.FZ_MORE.pic(n)}${w}<b>${t}</b></div>`;
        s.cap('ننادي: طار كذا! وأنت تقرر'); s.board(it('rocket', 'طار الصاروخ!')); await s.w(900); s.say(0, 'طار!'); FX.tick(0.3); s.mood(0, 1); await s.w(250); s.say(1, 'طار!'); FX.tick(0.3); s.mood(1, 1); await s.w(1000);
        s.cap('ما يطير؟ لا تلمس!'); s.board(it('bus', 'طار الباص!')); s.say(0, '…'); await s.w(1000); s.say(1, 'طار!'); FX.tick(0.3); s.mood(1, 4); await s.w(500);
        s.board(it('bus', 'طيّر الباص!', '<span class="wing"></span>')); FX.swoosh(); s.pts(0, 20); s.pts(1, 0); await s.w(1900);
        s.cap('والجولات تتبدّل: ينأكل، ثم العكس!'); s.board(it('banana', 'تنأكل الموزة!')); await s.w(1800);
      }
    },
    habl: {
      sum: () => [['🎯', 'كل صح شدّة'], ['👥', 'هوب! كلكم مع بعض'], ['🏁', 'اسحبوهم كلهم']],
      async run(s) {
        const x = (v) => { const e = document.querySelector('.dm-hb'); if (e) e.style.setProperty('--x', v); };
        s.cap('جولة بالعقل: كل صح يشد الحبل'); s.board(`<div class="dm-hb"><b class="q">٦ × ٢ = ؟</b><i class="ln a"></i><i class="ln b"></i><div class="hb-rope"><i class="knot"></i><div class="side r">${s.face(0)}</div><div class="side l">${s.face(1)}</div></div></div>`); await s.w(1200);
        s.say(0, '١٢'); FX.pop(620); s.mood(0, 1); x(0.4); await s.w(900); s.say(1, '١٤'); FX.wrong(); s.mood(1, 5); await s.w(1100);
        s.cap('وجولة بالقوة: اضغطوا في نفس اللحظة'); s.text('.q', 'هوب!'); for (const v of [0.6, 0.8, 1]) { s.say(0, 'هوب!'); FX.play('hit', 0.5); x(v); await s.w(620); }
        s.cap('اللي يسحب الثاني كله يكسب على طول!'); s.pts(0, 100); s.pts(1, 0); await s.w(1900);
      }
    },
    darba: {
      sum: () => [['✏️', 'خط واحد للشكل'], ['👆', 'ما ترفع إصبعك'], ['📏', 'الأقرب يكسب']],
      async run(s) {
        const M = window.FZ_MORE, W = (r, k) => M.pack(Array.from({ length: 60 }, (_, i) => { const u = (i / 59) * 6.15 - 1.5; return [50 + Math.cos(u) * (34 + r * Math.sin(3 * u + k)), 50 + Math.sin(u) * (34 + r * Math.cos(2 * u + k))]; })), v = [W(1.4, 0), W(6, 1)], n = v.map((z) => M.match(M.unpack(z), 'circle'));
        s.cap('يطلع اسم شكل… والكل يرسمه سوا'); s.board('<div class="dm-db"><b class="big">دائرة</b></div>'); await s.w(1500);
        s.cap('خط واحد! ترفع إصبعك؟ انتهيت'); s.board(`<div class="dm-db">${v.map((z) => `<figure class="db-card">${M.sheet('circle', z)}<figcaption><b></b><em>؟</em></figcaption></figure>`).join('')}</div>`); s.names('figcaption b'); FX.play('k-pencil', 0.7); await s.w(700); FX.play('k-pencil', 0.6, 1.08); await s.w(1200);
        s.cap('الأقرب للشكل يكسب، ونسبتك نقاطك'); s.all('.db-card', 'got'); s.each('em', (e, i) => { e.textContent = ar(n[i]) + '٪'; }); FX.play('k-stamp', 0.6); s.pts(0, n[0]); s.pts(1, n[1]); await s.w(2200);
      }
    },
    reflex: {
      sum: () => [['👂', 'اقرأ الأمر'], ['👆', 'اضغط الصح'], ['⚡', 'الأسرع أكثر']],
      async run(s) {
        const sh = (c, r) => `<i class="dm-sh ${r}" style="--c:${c}"></i>`;
        s.cap('يطلع لك أمر…');
        s.board(`<div class="dm-q">اضغط: أزرق + مربع</div>${opts([sh('#5B8DEF', 'o'), sh('#F0605A', 'q'), sh('#5B8DEF', 'q'), sh('#F7C23C', 'o'), sh('#3CC48A', 'q'), sh('#A07BF0', 'o')], 'six')}`); await s.w(1900);
        s.cap('اضغط الصح قبل الكل!');
        await s.tap('[data-o="2"]', 0, 'ok'); s.say(0, '٠٫٩ ث'); await s.w(250);
        await s.tap('[data-o="1"]', 1, 'no'); await s.w(500);
        s.cap('الأسرع ياخذ أكثر، والغلط صفر'); s.pts(0, 95); s.pts(1, 0); await s.w(1900);
      }
    },
    hawk: {
      sum: (i) => [['👁️', 'احفظ الصورة'], ['🙈', 'تختفي!'], [i ? '📱' : '👑', i ? 'جاوب من ذاكرتك' : 'القائد يرسل']],
      async run(s, ind) {
        s.cap('ركّز… الصورة ثوانٍ وتختفي');
        s.board(`<div class="dm-hawk"><div class="shelf">${['🍎', '🍋', '🍎', '🥕', '🍇', '🍎'].map((e) => `<i>${e}</i>`).join('')}</div><div class="lid"></div></div>`); s.mood(0, 4); s.mood(1, 4); await s.w(2500);
        s.on('.lid'); FX.play('k-lid', 0.9); s.cap('راحت! كم تفاحة كانت؟'); s.mood(0, 1); s.mood(1, 3); await s.w(1300);
        s.board(`<div class="dm-q">كم تفاحة شفت؟</div>${opts(['٢', '٣', '٤', '٥'])}`); await s.w(500);
        await s.tap('[data-o="1"]', 0, 'ok'); await s.tap('[data-o="2"]', 1, 'no');
        s.cap(send(ind, 'الصح ١٠٠، والأسرع فوقها ٢٠', 'اجمعوا اللي شفتوه، والقائد يرسل')); s.pts(0, 120); s.pts(1, 0); await s.w(1900);
      }
    },
    snap: {
      sum: (i) => [['🧩', 'الصورة تنكشف شوي شوي'], [i ? '📱' : '👑', i ? 'جواب واحد لك' : 'جواب واحد للقائد'], ['⏳', 'المبكّر أكثر']],
      async run(s) {
        const N = 24, o = [0, 23, 5, 18, 12, 11, 6, 17, 1, 22, 4, 19];
        s.cap('لقطة مغطاة تنكشف مربعًا مربعًا');
        s.board(`<div class="dm-snap">${window.FZ_SNAP ? FZ_SNAP.svg('dallah') : ''}<div class="tiles">${'<i></i>'.repeat(N)}</div><b class="v">١٥٠</b></div>`);
        const open = async (from, to, ms) => { for (let k = from; k < to; k++) { s.nth('.tiles i', o[k]); s.text('.v', ar(150 - k * 4)); FX.play('k-page', 0.28, 1.2 + (k % 3) * 0.12); await s.w(ms); } };
        await s.w(600); await open(0, 5, 330);
        s.cap('عرفتها؟ جاوب بدري!'); s.say(0, 'دلّة!'); s.mood(0, 1); await s.w(700);
        s.cap('كل مربع يفتح… ينقص من نقاطك'); s.mood(1, 3); await open(5, 12, 260); s.say(1, 'دلّة؟'); await s.w(400);
        s.all('.tiles i'); s.pts(0, 134); s.pts(1, 106); await s.w(1900);
      }
    },
    quick: {
      sum: () => [['❓', 'سؤال وخيارات'], ['⚡', 'الصح السريع أكثر'], ['🌟', 'آخر جولة دبل']],
      async run(s) {
        s.cap('سؤال وخياراته على جوالك');
        s.board(`<div class="dm-q">كم ضلعًا للمثلث؟</div>${opts(['أربعة', 'ثلاثة', 'خمسة', 'ستة'])}`); await s.w(1500);
        s.cap('الصح ٥٠، وسرعتك تزيدها'); await s.tap('[data-o="1"]', 0, 'ok'); s.pts(0, 95); await s.w(500);
        await s.tap('[data-o="1"]', 1, 'ok'); s.pts(1, 60); await s.w(1100);
        s.cap('وآخر جولة ذهبية: نقاطها دبل!'); s.board('<div class="dm-gold">🌟<b>×٢</b></div>'); FX.play('coin1', 0.7); s.mood(0, 2); s.mood(1, 2); await s.w(2000);
      }
    },
    draw: {
      sum: (i) => [['🖼️', 'شوف الأصل'], ['✏️', i ? 'الكل يرسم' : 'رسّام من كل فريق'], ['🧐', 'الحكم يقارن']],
      async run(s, ind) {
        s.cap('هذي الصورة الأصلية…');
        const real = '<svg viewBox="0 0 120 90"><rect width="120" height="90" fill="#BFE6F7"/><path d="M0 70h120v20H0z" fill="#E9B66B"/><circle cx="96" cy="18" r="10" fill="#F7C23C"/><path d="M48 78q4-22 0-38" stroke="#7A4A2B" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M48 40q-22-6-28 10M48 40q22-6 28 10M48 40q-14-18-26-12M48 40q14-18 26-12" stroke="#1FA971" stroke-width="7" fill="none" stroke-linecap="round"/></svg>';
        s.board(`<div class="dm-draw"><figure>${real}<figcaption>الأصل</figcaption></figure><figure class="sk k0"><svg viewBox="0 0 120 90"><rect width="120" height="90" fill="#fff"/><path pathLength="100" d="M48 78q4-22 0-38" stroke="#7A4A2B"/><path pathLength="100" d="M48 40q-22-6-28 10M48 40q22-6 28 10M48 40q-14-18-26-12M48 40q14-18 26-12" stroke="#1FA971"/><path pathLength="100" d="M86 18a10 10 0 1 0 20 0a10 10 0 1 0-20 0" stroke="#F0A81C"/><path pathLength="100" d="M4 74h112" stroke="#C98A3A"/></svg><figcaption></figcaption></figure><figure class="sk k1"><svg viewBox="0 0 120 90"><rect width="120" height="90" fill="#fff"/><path pathLength="100" d="M60 80V30" stroke="#444"/><path pathLength="100" d="M60 30l-20 14M60 30l22 10" stroke="#1FA971"/></svg><figcaption></figcaption></figure></div>`);
        s.names('.sk figcaption'); await s.w(1500);
        s.cap(send(ind, 'ارسمها من جوالك بأدق ما تقدر', 'رسّام كل فريق يقلّدها من جواله')); s.on('.k0'); s.on('.k1'); FX.play('k-pencil', 0.7); await s.w(620); FX.play('k-pencil', 0.7, 0.94); await s.w(690); FX.play('k-pencil', 0.6, 1.06); await s.w(690); FX.play('k-pencil', 0.6); await s.w(1100);
        s.cap('والحَكَم يقارن: الأدق ١٠٠'); s.pts(0, 100); s.pts(1, 70); await s.w(2000);
      }
    },
    number: {
      sum: (i) => [['🔢', 'جوابها رقم'], ['📱', i ? 'خمّن' : 'اقترحوا والقائد يعتمد'], ['📏', 'الأقرب يكسب']],
      async run(s, ind) {
        s.cap('سؤال ما أحد يحفظ جوابه'); s.board('<div class="dm-q big">كم دقيقة في اليوم؟</div>'); await s.w(1800);
        s.cap(send(ind, 'قرّب قد ما تقدر', 'اقترحوا، والقائد يعتمد')); await s.type(0, '١٥٠٠'); await s.type(1, '٩٠٠'); await s.w(500);
        s.cap('مو لازم تصيب… الأقرب يكسب!');
        s.board('<div class="dm-line"><span class="p p1"></span><span class="p p0"></span><b class="ans">١٤٤٠</b></div>'); s.colors(); await s.w(500); s.on('.dm-line'); await s.w(900); s.pts(0, 100); s.pts(1, 70); await s.w(1800);
      }
    },
    describe: {
      sum: () => [['🖼️', 'صورة على الشاشة'], ['⌨️', 'اكتب كل شي تشوفه'], ['➕', 'كل تفصيلة نقاط']],
      async run(s) {
        s.cap('اوصف اللي تشوفه لشخص مغمّض');
        s.board('<div class="dm-desc"><div class="pic">🌴🌴<br>🐪⛺️</div><p class="txt"></p></div>'); await s.w(1700);
        s.cap('العدد واللون والمكان… كله ينحسب');
        for (const [t, k] of [['نخلتين', 1], ['وتحتها', 0], ['جمل', 1], ['بنّي', 1], ['وجنبه', 0], ['خيمة', 1]]) { s.add('.txt', `<span class="${k ? 'hit' : ''}">${t}</span> `); FX.play('k-click', 0.35, 1.3); await s.w(420); }
        s.say(1, 'صحراء'); s.mood(1, 3); await s.w(700); s.cap('الوصف الأدق يكسب'); s.pts(0, 88); s.pts(1, 24); await s.w(1900);
      }
    },
    pin: {
      sum: (i) => [['🗺️', 'اسم مكان وخريطة'], ['📍', i ? 'ثبّت دبوسك' : 'القائد يثبّت الدبوس'], ['📏', 'الأقرب بالكيلو']],
      async run(s, ind) {
        const M = window.FZ_MAPS && FZ_MAPS.sa, xy = (lat, lon) => [(lon - M.lon0) * M.kx, (M.lat1 - lat) * M.ky];
        const pin = (cls, [x, y]) => `<g class="pn ${cls}" transform="translate(${x} ${y})"><g><path d="M0 0C-34-46-44-62-44-84a44 44 0 1 1 88 0C44-62 34-46 0 0z"/><circle cy="-84" r="16" fill="#fff"/></g></g>`;
        const t = xy(24.71, 46.68), a = xy(25.6, 45.2), b = xy(28.4, 39.6);
        s.cap('وين الرياض على الخريطة؟');
        s.board(`<div class="dm-pin"><svg viewBox="-20 -60 ${M.w + 40} ${M.h + 80}"><path class="near" d="${M.land}"/><path class="land" d="${M.hi || M.land}"/><g class="ds"><path d="M${a}L${t}"/><path d="M${b}L${t}"/></g>${pin('p0', a)}${pin('p1', b)}<g class="tg" transform="translate(${t})"><circle r="34"/><circle r="13"/></g></svg></div>`); s.colors(); await s.w(1700);
        s.cap(send(ind, 'ثبّت دبوسك من جوالك', 'اقترحوا، والقائد يثبّت الدبوس')); s.on('.p0'); FX.play('k-stamp', 0.7, 1.1, 0.12); await s.w(700); s.on('.p1'); FX.play('k-stamp', 0.7, 0.95, 0.12); await s.w(1100);
        s.cap('الأقرب بالكيلومترات يكسب!'); s.on('.tg'); s.on('.ds'); FX.pop(620); await s.w(700); s.pts(0, 100); s.pts(1, 70); await s.w(1900);
      }
    },
    order: {
      sum: () => [['🔀', 'بطاقات ملخبطة'], ['↕️', 'اسحبها لترتيبها'], ['✅', 'كل بطاقة ١٥']],
      async run(s) {
        s.cap('ملخبطة! رتّبها من الأصغر للأكبر');
        s.board('<div class="dm-ord"><i style="--p:2;--q:0">🐜 نملة</i><i style="--p:0;--q:3">🐘 فيل</i><i style="--p:3;--q:1">🐈 قطة</i><i style="--p:1;--q:2">🐪 جمل</i></div>'); await s.w(2000);
        s.cap('اسحب البطاقة لمكانها…'); s.mood(0, 1); s.on('.dm-ord'); FX.play('k-deal', 0.7); FX.play('k-deal', 0.6, 1.12, 0.16); await s.w(1500);
        s.cap('كل بطاقة صح ١٥، والكاملة تزيدك'); s.all('.dm-ord i', 'ok'); s.score(0, '٤ من ٤', true); s.score(1, '٢ من ٤', false); await s.w(2000);
      }
    },
    odd: {
      sum: () => [['🔎', 'رابط يجمعها'], ['🚫', 'إلا وحدة'], ['⚡', 'اصطدها بسرعة']],
      async run(s) {
        s.cap('ثلاث من نفس العائلة… ووحدة دخيلة'); s.board(opts(['🌴 رطب', '🌴 بلح', '🥒 خيار', '🌴 تمر'])); await s.w(2000);
        s.cap('اصطدها!'); await s.tap('[data-o="0"]', 1, 'no'); await s.tap('[data-o="2"]', 0, 'ok'); await s.w(500);
        s.cap('السريع أكثر، والغلط صفر'); s.pts(0, 92); s.pts(1, 0); await s.w(1900);
      }
    },
    proverb: {
      sum: (i) => [['📜', 'مثل ناقص'], ['💬', i ? 'تذكّر آخره' : 'تشاوروا'], [i ? '📱' : '👑', i ? 'اختر التكملة' : 'القائد يختار']],
      async run(s, ind) {
        s.cap('مثل… وآخره ضايع'); s.board(`<div class="dm-q">الصديق وقت <u>……</u></div>${opts(['السعة', 'الضيق', 'العصر', 'الغداء'])}`); await s.w(1900);
        s.cap(send(ind, 'كمّله من جوالك', 'تشاوروا، والقائد يختار')); s.say(1, 'الغداء 😋'); s.mood(1, 0); await s.w(900);
        await s.tap('[data-o="1"]', 0, 'ok'); s.text('u', 'الضيق'); await s.w(600);
        s.cap('الصح ١٠٠، والأسرع +٢٠'); s.pts(0, 120); s.pts(1, 0); await s.w(1900);
      }
    },
    mines: {
      sum: () => [['🤫', 'خبّ لغمك'], ['👆', 'افتح خانة بالدور'], ['💥', 'انفجرت؟ راح رصيدك']],
      async run(s) {
        s.cap('كلٌّ يخبّي لغمه بالسر…'); s.board(`<div class="dm-mine">${'<i></i>'.repeat(16)}</div>`); await s.w(700);
        s.html('.dm-mine i:nth-child(7)', '💣'); s.mood(0, 6); FX.play('k-dig', 0.8); await s.w(1000); s.html('.dm-mine i:nth-child(7)', ''); await s.w(300);
        s.cap('بالدور: الآمنة +١٠ لرصيدك');
        await s.tap('.dm-mine i:nth-child(2)', 0, 'ok'); s.html('.dm-mine i:nth-child(2)', '✓'); s.pts(0, 10); await s.w(200);
        await s.tap('.dm-mine i:nth-child(12)', 1, 'ok'); s.html('.dm-mine i:nth-child(12)', '✓'); s.pts(1, 10); await s.w(700);
        s.cap('واللي يدوس لغم… يطير رصيده!'); s.mood(1, 4); await s.tap('.dm-mine i:nth-child(7)', 1, 'no'); s.html('.dm-mine i:nth-child(7)', '💥'); s.shake(); FX.play('boom', 0.6); s.mood(0, 0); s.score(1, 'صفر', false); await s.w(2000);
      }
    }
  };

  const sumHtml = (id, ind) => `<div class="dm-sum">${D[id].sum(ind).map(([i, t], k) => `<span style="--i:${k}"><i>${i}</i>${t}</span>`).join('<em>←</em>')}</div>`;

  function play(root, { id, ind, a, b, done }) {
    if (!D[id]) return () => {};
    let dead = false, tms = [];
    // الانتظار الطويل (وقت القراءة) أبطأ من الحركات
    const w = (ms0, ms = ms0 >= 700 ? ms0 * 1.35 : ms0) => new Promise((res, rej) => { tms.push(setTimeout(() => (dead || !root.isConnected ? rej(new Error('stop')) : res()), ms)); });
    FX.preload(SND);
    const who = [a, b];
    root.innerHTML = `<div class="dm"><div class="dm-cap" aria-live="polite"></div>
      <div class="dm-scene">${who.map((p, i) => `<div class="dm-act a${i}" style="--tc:${p.c}"><span class="dm-say"></span><span class="av big">${CAST.svg(CAST.fix(p.pid))}</span><b>${esc(p.n)}</b><span class="dm-pts"></span></div>`).join('')}
      <div class="dm-board"></div><span class="dm-hand" aria-hidden="true">👆</span></div>
      <div class="dm-end">${sumHtml(id, ind)}<button type="button" class="chip dm-re">↻ أعد الشرح</button></div></div>`;
    const q = (x) => root.querySelector(x), bd = q('.dm-board'), hand = q('.dm-hand'), dm = q('.dm');
    const act = (i) => q('.a' + i);
    const ring = (e, R, r) => { const o = document.createElement('i'); o.className = 'dm-ring'; o.style.left = r.left + r.width / 2 - R.left + 'px'; o.style.top = r.top + r.height * 0.6 - R.top + 'px'; hand.parentNode.appendChild(o); setTimeout(() => o.remove(), 500); };
    const s = {
      w,
      cap(t) { const c = q('.dm-cap'); c.innerHTML = t.split(' ').map((x, i) => `<span style="--i:${i}">${x}</span>`).join(' ') + '<u class="dm-u"></u>'; },
      board(h) {
        // القديم يطلع لليسار بسرعة والجديد يهبط بوزنه
        const inn = document.createElement('div'); inn.className = 'dm-in'; inn.innerHTML = h;
        const old = bd.querySelector('.dm-in');
        if (old) { old.className = 'dm-out'; FX.play('k-slide', 0.45); const m = old.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(-60%)', opacity: 0 }], { duration: 180, easing: IN4, fill: 'forwards' }); m.onfinish = () => old.remove(); }
        bd.appendChild(inn); hand.classList.remove('on');
      },
      face: (i) => `<span class="mr-f">${CAST.of(who[i].pid, 1)}<b>${esc(who[i].n)}</b></span>`,
      each(x, f) { bd.querySelectorAll(x).forEach(f); },
      colors() { bd.style.setProperty('--a', a.c); bd.style.setProperty('--b', b.c); },
      on(x) { const e = bd.querySelector(x); if (e) e.classList.add('on'); },
      all(x, c = 'on') { bd.querySelectorAll(x).forEach((e, i) => { e.style.setProperty('--i', i); e.classList.add(c); }); },
      nth(x, n) { const e = bd.querySelectorAll(x)[n]; if (e) e.classList.add('on'); },
      text(x, t) { const e = bd.querySelector(x); if (e) e.textContent = t; },
      html(x, t) { const e = bd.querySelector(x); if (e) e.innerHTML = t; },
      add(x, t) { const e = bd.querySelector(x); if (e) e.insertAdjacentHTML('beforeend', t); },
      names(x) { bd.querySelectorAll(x).forEach((e, i) => { e.textContent = who[i].n; e.parentNode.style.setProperty('--tc', who[i].c); }); },
      mood(i, m) { act(i).querySelector('.av').innerHTML = CAST.svg(CAST.fix(who[i].pid), m); },
      say(i, t) { const e = act(i).querySelector('.dm-say'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); },
      async type(i, t) { s.mood(i, 1); for (let k = 1; k <= t.length; k++) { const e = act(i).querySelector('.dm-say'); e.textContent = t.slice(0, k); e.classList.add('on'); FX.tick(0.14); await w(150); } },
      score(i, t, ok) { const e = act(i).querySelector('.dm-pts'); e.textContent = t; e.className = 'dm-pts on ' + (ok ? 'ok' : 'no'); s.mood(i, ok ? 0 : 5); act(i).classList.toggle('win', !!ok); if (ok) FX.right(); },
      pts(i, n) { s.score(i, n ? plus(n) : ar(0), n > 0); if (n && i === 1 && s.p0 > n) { s.mood(1, 1); act(1).classList.remove('win'); } if (i === 0) s.p0 = n; },
      shake() { dm.classList.add('shake'); setTimeout(() => dm.classList.remove('shake'), 500); },
      // إصبع يروح للعنصر ويضغطه بلون صاحبه
      async tap(x, i, cls) {
        const e = bd.querySelector(x); if (!e) return;
        const R = hand.parentNode.getBoundingClientRect(), r = e.getBoundingClientRect(), A = act(i).getBoundingClientRect();
        if (!hand.classList.contains('on')) { hand.style.transition = 'none'; hand.style.transform = `translate(${A.left + A.width / 2 - R.left}px,${A.top + A.height / 2 - R.top}px)`; void hand.offsetWidth; hand.style.transition = ''; hand.classList.add('on'); }
        hand.style.transform = `translate(${r.left + r.width / 2 - R.left}px,${r.top + r.height * 0.6 - R.top}px)`;
        await w(520); hand.classList.add('press'); e.style.setProperty('--tc', who[i].c); e.classList.add('hit', cls); FX.play('k-click', 0.8); ring(e, R, r); await w(200); hand.classList.remove('press');
      }
    };
    const finish = () => { hand.classList.remove('on'); dm.classList.add('dm-fin'); if (done) done(); };
    const go = async () => {
      s.p0 = 0; dm.classList.remove('dm-fin'); [0, 1].forEach((i) => { act(i).querySelector('.dm-pts').className = 'dm-pts'; act(i).querySelector('.dm-say').className = 'dm-say'; act(i).classList.remove('win'); s.mood(i, null); });
      bd.innerHTML = ''; if (bd.animate) { bd.getAnimations().forEach((x) => x.cancel()); bd.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.045)' }], { duration: 9000, easing: 'cubic-bezier(.25,.6,.3,1)', fill: 'forwards' }); }
      try { await w(250); await D[id].run(s, ind); if (!dead) finish(); } catch (e) { if (e.message !== 'stop') { console.error('[segal-demo]', e); if (!dead) finish(); } }
    };
    q('.dm-re').onclick = () => { tms.forEach(clearTimeout); tms = []; go(); };
    if (F.reduced()) { dm.classList.add('still', 'dm-fin'); q('.dm-cap').textContent = ''; if (done) done(); } else go();
    return () => { dead = true; tms.forEach(clearTimeout); };
  }
  return { play, sumHtml, has: (id) => !!D[id], ids: Object.keys(D) };
})();
