/* الشرح المتحرك القصير لألعاب لَمّة، يعمل بالمحرّك المشترك assets/athar-explain.js
   LammaExplain(id, open): يجهّز شرح اللعبة، ويفتحه أول مرة إذا كان open */
(() => {
  'use strict';
  const face = (n, a, x = '') => `<div class="lx" ${x}><span class="av">${LammaCast.svg(a)}</span><b>${n}</b></div>`;
  const css = document.createElement('style'); css.textContent = '.lx{display:grid;justify-items:center;width:92px;font-weight:700}.lx .av{width:74px}.lrow{display:flex;gap:14px;justify-content:center;align-items:end}.lc{width:92px;height:62px;border-radius:12px;display:grid;place-items:center;text-align:center;font-weight:700;font-size:16px;line-height:1.35;background:#FFF1DC;color:#2A1206;box-shadow:0 4px 0 rgba(0,0,0,.35);margin-bottom:8px;visibility:hidden}.lc.o{background:#2C5F8C;color:#fff}'; document.head.append(css);
  const TV = /[?&]tv=1/.test(location.search), D = {}, base = { solo: true, at: '#none' }; // شاشة العرض لا يغطيها الشرح
  D.barra = {
    id: 'lamma-barra', title: 'برا السالفة', go: 'فهمنا، يلا نلعب!',
    sum: [['١', 'شوف سرّك'], ['٢', 'اسألوا بعض'], ['٣', 'صوّتوا على اللي برا']],
    async run(s) {
      s.cap('كلكم تعرفون الكلمة… إلا واحد'); s.set(`<div class="lrow">${[['محمد', '000', 'ضب'], ['خالد', '350', 'برا!'], ['سعد', '610', 'ضب']].map(([n, a, w], i) => `<div style="display:grid;justify-items:center"><span class="lc${i === 1 ? ' o' : ''}" id="c${i}">${w}</span>${face(n, a)}</div>`).join('')}</div>`); await s.w(500); for (const i of [0, 2, 1]) { s.pop('#c' + i); s.snd('card', { vol: 0.6 }); await s.w(i === 2 ? 620 : 380); } await s.w(900);
      s.cap('اسألوا… وراقبوا مين يتلعثم'); s.set(`<div style="display:grid;gap:12px;justify-items:center"><div class="xq" style="font-size:20px;padding:12px 18px;margin:0" id="q">خالد، ينفع نربّيه في البيت؟</div><div class="lrow">${face('محمد', '001')}${face('خالد', '354')}</div><div class="xq" style="font-size:20px;padding:10px 18px;margin:0;visibility:hidden" id="a">إيه… على حسب</div></div>`); await s.w(1300); s.pop('#a'); s.snd('tap2', { rate: 0.8 }); await s.w(1500);
      s.cap('صوّتوا… وانقفل الباب في وجهه'); s.set(`<div style="position:relative;width:178px;height:232px;margin:0 auto">${LammaGames.barra.parts.door('1')}<div style="position:absolute;width:74px;left:52px;bottom:-4px;z-index:4" id="k"><span class="av">${LammaCast.svg('354')}</span></div></div>`); await s.w(900); const d = s.el('.door'); d.classList.add('slam'); d.dataset.o = '0'; await s.w(230); s.shake(); s.snd('thud', { rate: 0.7 }); s.sparks('#k', '#FF8A3D'); await s.w(1700);
    }
  };
  const tag = (n, a, w, c, id) => `<div class="tg ok" id="${id}" style="--c:${c};visibility:hidden"><span class="av">${LammaCast.svg(a)}</span><b>${w}</b><small>${n}</small></div>`;
  D.hirba = {
    id: 'lamma-hirba', title: 'الحرباء', go: 'فهمنا، يلا نلعب!', sum: [['١', 'شوف الكلمة'], ['٢', 'لمّح بكلمة وحدة'], ['٣', 'صيدوا الحرباء']],
    async run(s) {
      const H = LammaGames.hirba; s.cap('الكلمة «بحر»… والحرباء ما تعرفها'); s.set(`<div style="width:230px">${H.cham({ c: '#2FA56A' })}</div>`); await s.w(1900);
      s.cap('كل واحد يعلّق كلمة، وهي تتلوّن'); s.set(`<div style="display:grid;justify-items:center;gap:14px"><div style="width:170px">${H.cham({ c: '#2FA56A' })}</div><div class="tags">${tag('محمد', '000', 'موج', '#E5533D', 't0')}${tag('سعد', '610', 'ملح', '#F08A2C', 't1')}${tag('خالد', '352', 'واسع', '#4F86E8', 't2')}</div></div>`); await s.w(350);
      for (const [i, c] of [[0, '#E5533D'], [1, '#F08A2C'], [2, '#4F86E8']]) { s.pop('#t' + i); s.snd('page', { vol: 0.6 }); s.el('.cham').style.setProperty('--ch', c); await s.w(850); }
      s.cap('صوّتوا… ولو خمّنت الكلمة خطفتها!'); s.set(`<div class="snatch" style="width:320px;color:#12382B"><b class="prey" id="pr" style="background:#FFFDF4">بحر</b><svg class="tng" id="tn" viewBox="0 0 200 20" preserveAspectRatio="none"><path d="M4 10H196" stroke="#F0668A" stroke-width="12" stroke-linecap="round"/></svg>${H.cham({ c: '#E4502E' })}</div>`); await s.w(900);
      s.el('#tn').animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)', offset: 0.35 }, { transform: 'scaleX(0)' }], { duration: 900 }); await s.w(330); s.snd('tape', { rate: 1.4 }); s.move('#pr', 'translateX(150px) scale(0)', 560); await s.w(1500);
    }
  };
  const P1 = 'M60 150c10-70 70-110 120-80', P2 = 'M180 70c50 20 60 70 30 100', P3 = 'M40 60c30-30 60 20 90-10s40-20 50 10';
  const ln = (d, c, id) => `<path id="${id}" d="${d}" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round" stroke-dasharray="320" stroke-dashoffset="320" style="transition:stroke-dashoffset .8s ease-out"/>`;
  D.shakh = {
    id: 'lamma-shakh', title: 'شخبطة', go: 'فهمنا، يلا نرسم!', sum: [['١', 'شوف اللوحة'], ['٢', 'خط واحد لكل دور'], ['٣', 'مين المزيّف؟']],
    async run(s) {
      const board = (x) => `<div class="frame" style="width:250px"><svg viewBox="0 0 250 200">${x}</svg></div>`, go = (i) => { s.el(i).style.strokeDashoffset = 0; s.snd('pencil', { vol: 0.6 }); };
      s.cap('كلكم ترسمون «جمل»… إلا واحد'); s.set(`<div class="lrow">${[['محمد', '000', 'جمل'], ['خالد', '350', 'مزيّف!'], ['سعد', '610', 'جمل']].map(([n, a, w], i) => `<div style="display:grid;justify-items:center"><span class="lc${i === 1 ? ' o' : ''}" id="c${i}">${w}</span>${face(n, a)}</div>`).join('')}</div>`); await s.w(400); for (const i of [0, 2, 1]) { s.pop('#c' + i); s.snd('card', { vol: 0.6 }); await s.w(360); } await s.w(800);
      s.cap('كل واحد خط واحد… والمزيّف يمشّيها'); s.set(board(ln(P1, '#E5533D', 'l1') + ln(P2, '#F08A2C', 'l2') + ln(P3, '#4F86E8', 'l3'))); await s.w(450); for (const i of ['#l1', '#l2', '#l3']) { go(i); await s.w(820); }
      s.cap('صوّتوا… وينزل الختم!'); s.set(`<div class="frame" style="width:250px"><svg viewBox="0 0 250 200"><g opacity=".18"><path d="${P1}" stroke="#E5533D"/><path d="${P2}" stroke="#F08A2C"/></g><path d="${P3}" stroke="#4F86E8"/></svg><span class="seal" id="sl" style="visibility:hidden">مزيّفة</span></div>`); await s.w(1000); const e = s.el('#sl'); e.style.visibility = 'visible'; e.animate([{ transform: 'rotate(-14deg) scale(2.4)', opacity: 0 }, { transform: 'rotate(-8deg) scale(1)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.7,0,.84,0)' }); await s.w(250); s.shake(); s.snd('stamp'); s.sparks('#sl', '#C4231C'); await s.w(1500);
    }
  };
  const cat = '<svg viewBox="0 0 120 120" style="display:block;width:100%"><path d="M18 78h84v18H18z" fill="#E5402E" stroke="#16130F" stroke-width="4"/><circle cx="38" cy="98" r="10" fill="#16130F"/><circle cx="84" cy="98" r="10" fill="#16130F"/><path d="M40 78V50l-6-16 14 8h16l14-8-6 16v28z" fill="#F28C28" stroke="#16130F" stroke-width="4" stroke-linejoin="round"/><path d="M50 58v2M64 58v2M52 68q6 5 12 0" stroke="#16130F" stroke-width="4" stroke-linecap="round" fill="none"/></svg>';
  D.kamml = {
    id: 'lamma-kamml', title: 'كمّلها', go: 'فهمنا، يلا نكمّلها!', sum: [['١', 'اكتب عبارة'], ['٢', 'ارسم وخمّن بالدور'], ['٣', 'اقلبوا الصفحات واضحكوا']],
    async run(s) {
      const page = (h, id) => `<div class="pgx" id="${id}" style="position:relative;width:190px;height:200px;display:grid;place-items:center;padding:10px">${h}</div>`, bub = (t, id) => `<div class="bub" style="width:160px;min-height:110px;padding:12px"><p id="${id}" style="font-size:21px">${t}</p></div>`;
      s.cap('واحد يكتب عبارة غريبة'); s.set(page(bub('', 'tx'), 'p1')); await s.w(400); const t = 'قطة تسوق شاحنة'; for (let k = 1; k <= t.length; k++) { s.text('#tx', t.slice(0, k)); if (k % 3 === 1) s.snd('pencil', { vol: 0.35, rate: 1.2 }); await s.w(60); } await s.w(800);
      s.cap('الثاني يرسمها… والثالث يخمّن'); s.set(`<div style="display:flex;gap:14px;align-items:center">${page(cat, 'p2')}</div>`); await s.w(1500); s.set(page(bub('ثعلب يغسل كنبة؟', 'g2'), 'p3')); s.snd('page'); await s.w(1500);
      s.cap('وفي النهاية نقلبها صفحة صفحة!'); s.set(`<div style="position:relative;width:200px;height:210px">${page(bub('ثعلب يغسل كنبة؟', 'g3'), 'b1').replace('position:relative', 'position:absolute;inset:0')}${page(cat, 'b2').replace('position:relative', 'position:absolute;inset:0')}</div>`); await s.w(700); s.snd('page'); s.el('#b2').animate([{ transform: 'perspective(900px) rotateY(0)' }, { transform: 'perspective(900px) rotateY(104deg)', opacity: 0.4 }], { duration: 620, fill: 'forwards', easing: 'cubic-bezier(.5,0,.3,1)' }); await s.w(500); s.sparks('#g3', '#D60B6B'); await s.w(1500);
    }
  };
  const opt = (t, id) => `<div class="hop" id="${id}" style="width:300px">${LammaGames.habka.FLAPS}<b>${t}</b><div class="mt"></div></div>`;
  D.habka = {
    id: 'lamma-habka', title: 'حَبْكَة', go: 'فهمنا، يلا نحبك!', sum: [['١', 'سؤال غريب'], ['٢', 'احبك جواب يخدع'], ['٣', 'وصِد الصحيح']],
    async run(s) {
      s.cap('سؤال ما أحد يعرف جوابه'); s.set('<div class="card hq big" style="width:310px"><small>غرائب حَبْكَة</small><p>كم قلبًا للأخطبوط؟</p></div>'); await s.w(1900);
      s.cap('احبك جواب مقنع… وهو غلط!'); s.set(`<div style="display:grid;gap:12px;justify-items:center;width:300px">${face('محمد', '002')}<div class="field" id="tx" style="text-align:center;min-height:58px"></div></div>`); await s.w(400); const t = 'خمسة قلوب'; for (let k = 1; k <= t.length; k++) { s.text('#tx', t.slice(0, k)); if (k % 2) s.snd('pencil', { vol: 0.35, rate: 1.2 }); await s.w(85); } await s.w(900);
      s.cap('تختلط بالصحيح… صوّتوا، وتنفتح البشوت!'); s.set(`<div style="display:grid;gap:12px">${opt('خمسة قلوب', 'o0')}${opt('ثلاثة قلوب', 'o1')}</div>`); await s.w(1000);
      for (const [i, c, m] of [['#o0', 'fake', 'حبكها محمد وانخدع خالد'], ['#o1', 'true', 'صادها سعد']]) { const e = s.el(i); e.classList.add('shut'); s.snd('cloth', { vol: 0.7 }); await s.w(620); e.classList.add(c); e.querySelector('.mt').textContent = m; e.classList.remove('shut'); if (c === 'true') { s.sparks(i, '#F5B83D'); s.snd('flare', { vol: 0.8 }); } else { s.shake(); s.snd('thud', { vol: 0.6 }); } await s.w(1250); }
      await s.w(500);
    }
  };
  window.LammaExplain = (id, open) => { if (D[id]) AtharExplain.scene(Object.assign({}, base, D[id], { quiet: TV || !open })); };
  window.LammaExplain(window.LammaApp ? LammaApp.game : 'barra', true);
})();
