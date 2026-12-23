/* صدى | اختيار عشرة أسئلة عشوائية لكل شخص.
   المفتوح عشرون سؤالًا في كل وقت: من يكتمل (٦٠ إجابة، للاحتياط فوق الخمسين) يخرج ويدخل بعده غيره،
   فتجهز الأسئلة على دفعات بدل أن تبقى كلها ناقصة. غيّر OPEN إلى 60 لفتحها كلها مرة واحدة. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.SadaPick = make(); })(typeof self !== 'undefined' ? self : this, () => {
  'use strict';
  const EACH = 10, OPEN = 20, FULL = 60;
  function shuffle(a, rnd) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function pool(order, n, off) {
    const on = order.filter((id) => !(off && off[id])), c = (id) => (n && n[id]) || 0, need = on.filter((id) => c(id) < FULL);
    return need.concat(on.filter((id) => c(id) >= FULL).sort((a, b) => c(a) - c(b))).slice(0, OPEN);
  }
  return { EACH, OPEN, FULL, pool, pick: (order, n, off, rnd = Math.random) => shuffle(pool(order, n, off), rnd).slice(0, EACH) };
});
