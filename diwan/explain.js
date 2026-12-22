/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  AtharExplain.scene({
    id: 'diwan', title: 'ديوان', at: '.hero-verse',
    sum: [['▤', 'اختاروا الدواوين'], ['≡', 'حددوا المستوى'], ['؟', 'اختبروا، وكل جواب بمصدره']],
    async run(s) {
      s.cap('اختاروا الدواوين… ١٣ ديوانًا'); s.set(`<div style="display:grid;grid-template-columns:repeat(2,140px);gap:10px">${['قصص الأنبياء', 'السيرة النبوية', 'الفقه الميسر', 'المعارك الكبرى'].map((t, i) => `<b data-d="${i}" style="padding:16px 8px;border-radius:15px;background:var(--solid);border:2.5px solid var(--line);font-size:17px;transition:background .2s,color .2s">${t}</b>`).join('')}</div>`); await s.w(900); for (const i of [0, 2]) { await s.tap(`[data-d="${i}"]`); Object.assign(s.el(`[data-d="${i}"]`).style, { background: 'var(--accent)', color: 'var(--on-accent)' }); await s.w(260); } await s.w(500);
      s.cap('سهل أو متوسط أو صعب؟ جاوبوا'); s.set(AtharExplain.h.q('كم سورة في القرآن؟') + AtharExplain.h.o(['١١٠', '١١٤', '١٢٠'])); await s.w(1300); await s.tap('[data-o="1"]'); s.on('[data-o="1"]', 'ok'); s.pts(0, 'صح!'); await s.w(900);
      s.cap('وجوابه بمصدره وصفحته'); s.set(`<div class="xq" style="font-size:20px;padding:18px 26px">✓ ١١٤ سورة<br><small id="rs" style="font-size:15px;color:var(--text-2)">المصدر: كتاب «ديوان» والصفحة</small></div>`); await s.w(700); s.snd('book'); s.sparks('#rs'); s.pts(0, 'موثّقة'); await s.w(1700);
    }
  });
})();
