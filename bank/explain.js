/* شرح متحرك قصير للعبة، يعمل بالمحرّك المشترك assets/athar-explain.js */
(() => {
  'use strict';
  AtharExplain.scene({
    id: 'bank', title: 'بنك أثر', at: '.hero-verse, .hero-sub',
    sum: [['▤', 'اختاروا مواضيعكم'], ['≡', 'حددوا المستوى'], ['؟', 'اختبروا أنفسكم']],
    async run(s) {
      s.cap('اختاروا مواضيعكم… ٢١ موضوعًا'); s.set(`<div style="display:grid;grid-template-columns:repeat(2,140px);gap:10px">${['القرآن وعلومه', 'السيرة النبوية', 'الجغرافيا', 'العلوم والطبيعة'].map((t, i) => `<b data-d="${i}" style="padding:16px 8px;border-radius:15px;background:var(--solid);border:2.5px solid var(--line);font-size:17px;transition:background .2s,color .2s">${t}</b>`).join('')}</div>`); await s.w(900); for (const i of [0, 2]) { await s.tap(`[data-d="${i}"]`); Object.assign(s.el(`[data-d="${i}"]`).style, { background: 'var(--accent)', color: 'var(--on-accent)' }); await s.w(260); } await s.w(500);
      s.cap('سهل أو متوسط أو صعب؟ جاوبوا'); s.set(AtharExplain.h.q('ما أكبر الكواكب؟') + AtharExplain.h.o(['المشتري', 'زحل', 'المريخ', 'الأرض'])); await s.w(1300); await s.tap('[data-o="0"]'); s.on('[data-o="0"]', 'ok'); s.pts(0, 'صح!'); await s.w(900);
      s.cap('والنتيجة آخر الاختبار'); s.set(`<div style="display:grid;justify-items:center"><b id="rs" style="font-size:62px;line-height:1.3;color:var(--accent)">٠</b><b style="font-size:19px">من ١٠ صح</b></div>`); await s.w(500); s.count('#rs', 0, 9, 800); await s.w(600); s.sparks('#rs'); s.pts(0, 'ما شاء الله'); await s.w(1500);
    }
  });
})();
