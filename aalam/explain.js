/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js، والأعلام ترسمها saha.js نفسها */
(() => {
  'use strict';
  const V = window.Saha, ic = (d) => `<svg viewBox="0 0 24 24">${d}</svg>`, C = { pole: '#DCE4EA', hi: '#FFFFFF', lo: '#7F909E', ball: '#E3A92B' }, ROW = ['sa', 'ma', 'pk', 'ae', 'kz', 'tr', 'jo', 'ml'];
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  AtharExplain.scene({
    id: 'aalam', plain: true, title: 'أعلام الدول',
    sum: [[ic('<path d="M5 3v18M5 4h13l-3 4 3 4H5"/>'), 'اختاروا علمًا'], [ic('<path d="M4 5h16v11h-9l-5 4v-4H4z"/>'), 'قولوا اسم الدولة'], [ic('<path d="M12 20V6M6 11l6-6 6 6M5 21h14"/>'), 'ارفعوه على ساريتكم']],
    async run(s) {
      await Promise.race([V.load(ROW), s.w(900)]);
      // لوحة ترسم الأعلام ما دامت اللقطة ظاهرة
      const stage = (html, draw) => { s.set(`<div class="xa"><canvas width="720" height="424"></canvas>${html}</div>`); const c = s.el('.xp-shot:not(.out) canvas') || s.el('canvas'), x = c.getContext('2d'); const f = (t) => { if (!c.isConnected) return; x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, 360, 212); draw(x, t / 1000); requestAnimationFrame(f); }; requestAnimationFrame(f); };
      const go = (o, k, to, ms) => { const a = o[k], t0 = performance.now(); return new Promise((res) => { const f = (t) => { const p = Math.min(1, (t - t0) / ms); o[k] = a + (to - a) * ease(Math.max(0, p)); if (p < 1) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); setTimeout(res, ms + 400); }); };
      const big = (x, t, c, o, X = 92) => { V.pole(x, X + (o.dx || 0), 15, 208, 6, C); const im = V.img(c); if (im.ok && !o.gone) V.wave(x, im, X + 3 + (o.dx || 0), 18 + (1 - o.lv) * 70, 158, 118, t, { a: o.a || 1 }); };

      s.cap('اختاروا علمًا من الساحة');
      stage(ROW.map((c, i) => `<b class="xa-no" data-e="${i}" style="left:${12 + (3 - i % 4) * 86}px;top:${i < 4 ? 82 : 184}px">${s.ar(i + 1)}</b>`).join(''), (x, t) => ROW.forEach((c, i) => { const X = 16 + (3 - i % 4) * 86, Y = i < 4 ? 14 : 116, im = V.img(c); V.pole(x, X, Y, Y + 68, 3, C); if (im.ok) V.wave(x, im, X + 1.5, Y + 2, 66, 49, t + i * 0.7, { ph: i }); }));
      await s.w(900); await s.tap('[data-e="1"]', { sound: 'cloth' }); s.on('[data-e="1"]', 'on'); await s.w(420);

      s.cap('قولوا اسم الدولة قبل ١٥ ثانية');
      const A = { lv: 1 }, m = { lv: 0, on: false }; stage('<b class="xa-ck"><i>١٥</i></b>', (x, t) => { big(x, t, 'ma', A); if (m.on) { V.pole(x, 300, 96, 210, 4, C); const im = V.img('ma'); if (m.lv > 0 && im.ok) V.wave(x, im, 302, 99 + (1 - m.lv) * 68, 54, 40, t, {}); } });
      s.rest(); await s.w(350); s.count('.xa-ck i', 15, 11, 900); await s.w(650); s.say(0, 'المغرب!', 2); await s.w(700); s.on('.xa-ck', 'ok'); s.text('.xa-ck i', 'صح'); s.snd('cord', { vol: 0.9 }); await go(A, 'lv', 0, 520); A.gone = true; m.on = true; s.snd('cloth', { vol: 0.9 }); await go(m, 'lv', 1, 650); s.pts(0, '+٥٠'); await s.w(700);

      s.cap('ما عرفتوه؟ يبقى مكانه لغيركم'); s.hush(0);
      const B = { lv: 1 }; stage('<b class="xa-ck"><i>٩</i></b><b class="xa-tag">العلم باقي مكانه</b>', (x, t) => big(x, t, 'kz', B)); await s.w(550); s.say(1, 'أوزبكستان؟', 1); await s.w(850); s.on('.xa-ck', 'no'); s.text('.xa-ck i', 'لا'); s.snd('tap2', { vol: 0.8 });
      for (let i = 0; i < 6; i++) { B.dx = i % 2 ? -4 : 4; await s.w(45); } B.dx = 0; B.a = 0.45; s.pop('.xa-tag'); s.say(0, 'هذا دورنا…', 1); await s.w(1500);
    }
  });
})();
