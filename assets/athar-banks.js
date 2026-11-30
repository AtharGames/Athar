/* =========================================================
   بنوك أسئلة أثَر: دمج «بنك أثر» و«ديوان» لكل الألعاب
   يحتاج قبله: ../bank/data.js (ATHAR_BANK) و ../diwan/data.js (DIWAN_DATA)
   - يحوّل window.DIWAN_DATA إلى بيانات مدموجة بنفس الشكل، فتقرؤها الألعاب كما هي:
     diwans: موضوعات بنك أثر أولًا ثم دواوين ديوان، ولكل واحد bank: 'athar' أو 'diwan'
     questions: [الفئة، القسم، المستوى، النص، الخيارات، رقم الإجابة، العزو، الرقم الثابت]
   - ديوان يبقى بنكًا منفصلًا بصفحته وبياناته الأصلية (window.DIWAN_ONLY)
   - الاختيار الافتراضي في الألعاب: موضوعات بنك أثر (ATHAR_DEFAULT_CATS)
   ========================================================= */
(() => {
  'use strict';
  const AB = window.ATHAR_BANK || { diwans: [], questions: [] };
  const DW = window.DIWAN_DATA && !window.DIWAN_DATA.merged ? window.DIWAN_DATA : (window.DIWAN_ONLY || { diwans: [], questions: [] });
  window.DIWAN_ONLY = DW;

  const diwans = [], questions = [];
  AB.diwans.forEach((d) => diwans.push(Object.assign({}, d, { bank: 'athar', short: d.title })));
  const off = diwans.length;
  DW.diwans.forEach((d) => diwans.push(Object.assign({}, d, { bank: 'diwan', short: d.title, title: 'ديوان · ' + d.title })));
  AB.questions.forEach((q) => questions.push(q));
  DW.questions.forEach((q) => { const c = q.slice(); c[0] = q[0] + off; questions.push(c); });

  window.DIWAN_DATA = { merged: true, diwans, questions };
  window.ATHAR_DEFAULT_CATS = diwans.filter((d) => d.bank === 'athar').map((d) => d.id);
  window.ATHAR_BANKS = {
    athar: { name: 'بنك أثر', count: AB.questions.length },
    diwan: { name: 'ديوان', count: DW.questions.length }
  };
})();
