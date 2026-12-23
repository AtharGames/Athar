/* =========================================================
   صدى | مطابقة ما قاله اللاعب بالإجابات (بلا واجهة، ويُختبر وحده في Node)
   يقبل اختلاف الإملاء (أ إ آ، ة ه، ى ي، ض ظ)، و«ال»، والمرادفات، وخطأ الحرف والحرفين.
   النتيجة: { kind: 'hit', rank } أو { kind: 'near', rank } (قريب، والحكم للمقدّم) أو { kind: 'none' }
   ========================================================= */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(); else root.SadaMatch = make();
})(typeof self !== 'undefined' ? self : this, () => {
  'use strict';
  const DROP = new Set(('في من علي مع الي عن يعني اكيد والله طبعا ممكن اقول انا يا هو هي شي شيء حاجه او ثم اني انه يمكن اتوقع اظن خلاص طيب بعد زي مثل اي كل حق').split(' '));
  const base = (x) => String(x == null ? '' : x).normalize('NFKC')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى|ئ|ی/g, 'ي').replace(/ؤ/g, 'و').replace(/ة/g, 'ه').replace(/ء/g, '')
    .replace(/ظ/g, 'ض').replace(/[گک]/g, 'ك').replace(/پ/g, 'ب').replace(/چ/g, 'ج').replace(/ڤ/g, 'ف')
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).toLowerCase()
    .replace(/[^\u0621-\u064Aa-z0-9]+/g, ' ').replace(/(.)\1{2,}/g, '$1').trim();
  // «ال» وما يسبقها: البيت، والبيت، بالبيت، للبيت
  const KEEP = new Set('العب العاب البس المس الحق القط الزم الهي الف الم الله الوان البوم الماس الماني'.split(' ')); // ألفها ولامها من أصل الكلمة
  const strip = (w) => { if (KEEP.has(w)) return w; const m = /^(?:[وبفك]?ال|لل)(.{2,})$/.exec(w); return m ? m[1] : w; };
  const tokens = (x) => { const all = base(x).split(' ').filter(Boolean), k = all.filter((w) => !DROP.has(w)); return (k.length ? k : all).map(strip); };

  // مسافة التحرير مع تبديل حرفين متجاورين
  function dist(a, b) {
    const m = a.length, n = b.length; if (Math.abs(m - n) > 3) return 9;
    let p2 = null, p = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const c = [i];
      for (let j = 1; j <= n; j++) {
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
      }
      p2 = p; p = c;
    }
    return p[n];
  }
  // قرب كلمتين من ٠ إلى ١
  function word(a, b) {
    if (a === b) return 1;
    const L = Math.max(a.length, b.length), S = Math.min(a.length, b.length), d = dist(a, b);
    if (d === 1) return S >= 5 ? 0.93 : S >= 4 ? 0.88 : S >= 3 ? 0.7 : 0;
    if (d === 2) return S >= 8 ? 0.88 : S >= 5 ? 0.66 : 0;
    return 0;
  }
  function score(I, V) {
    const ij = I.join(''), vj = V.join(''); if (!ij || !vj) return 0;
    if (ij === vj) return 1;
    let best = I.length === 1 && V.length === 1 ? word(I[0], V[0]) : word(ij, vj);
    // كل كلمات الجواب موجودة في كلام اللاعب: «اكيد السفر برا»
    const each = V.map((v) => Math.max(0, ...I.map((i) => word(i, v)))), min = Math.min(...each);
    if (vj.length >= 3 && min > 0) best = Math.max(best, min * 0.97);
    // جزء من جواب طويل: «ربعي» من «أطلع مع ربعي بالحارة»
    if (V.length > 1) {
      const inV = I.filter((i) => V.some((v) => word(i, v) >= 0.88)), part = V.filter((v, k) => each[k] >= 0.88).join('').length / vj.length;
      if (inV.length === I.length && ij.length >= 3) best = Math.max(best, part >= 0.6 ? 0.87 : 0.7);
    }
    return best;
  }
  function match(input, answers) {
    const I = tokens(input); if (!I.length) return { kind: 'none', score: 0 };
    const R = answers.map((a, rank) => ({ rank, s: Math.max(...[a.t].concat(a.syn || []).map((v) => score(I, tokens(v)))) })).sort((a, b) => b.s - a.s);
    const [x, y] = R; if (!x || x.s < 0.6) return { kind: 'none', score: x ? x.s : 0 };
    const clash = y && x.s < 1 && x.s - y.s < 0.04;
    return { kind: x.s >= 0.85 && !clash ? 'hit' : 'near', rank: x.rank, score: x.s };
  }
  return { base, tokens, dist, match };
});
