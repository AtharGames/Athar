/* خبصة | فحص الأسماء: يوحّد الحروف ويكشف الكلمات المسيئة ولو بتكرار أو تطويل أو رموز */
window.Names = (() => {
  'use strict';
  const norm = (t) => String(t || '').normalize('NFKC').toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[@4]/g, 'a').replace(/[1!]/g, 'i').replace(/0/g, 'o').replace(/[3]/g, 'e').replace(/\$/g, 's')
    .replace(/[^\p{L}]/gu, '').replace(/(.)\1+/gu, '$1');
  // جذور قصيرة لا تقع داخل أسماء شائعة، وما يلتبس يُطابق كاملًا فقط
  const PART = ['كلب', 'حمار', 'خنزير', 'حقير', 'قذر', 'شرموط', 'قحب', 'عاهر', 'منيوك', 'منيك', 'ينيك', 'زاني', 'لوطي', 'ديوث', 'مخنث', 'معفن', 'لعنه', 'ملعون', 'كسم', 'كسام', 'سكسي', 'داعش', 'fuck', 'shit', 'bitch', 'dick', 'pusy', 'porn', 'sex', 'niger', 'niga', 'ashole', 'whore', 'slut'];
  const FULL = ['كس', 'زب', 'طيز', 'نيك', 'خرا', 'زق', 'غبي', 'تيس', 'بقره', 'عبد', 'خول', 'تبن', 'سكس', 'as', 'cum', 'gay'];
  const bad = (t) => { const n = norm(t); return PART.some((w) => n.includes(norm(w))) || FULL.some((w) => n === norm(w)); };
  const clean = (t) => String(t || '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u2069<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12);
  return { bad, clean, norm };
})();
