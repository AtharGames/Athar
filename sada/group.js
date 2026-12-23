/* =========================================================
   صدى | تجميع إجابات الناس للمراجعة (بلا واجهة، ويُختبر وحده في Node)
   - المتطابق إملائيًا يتجمع وحده (الماء، ماء). والمتشابه معنى أو إملاء (مويه، ماء، موية) «اقتراح» ينتظر موافقة محمد.
   - لا يُحذف شيء من إجابات الناس الأصلية: القرارات تُحفظ وحدها وتُطبَّق فوقها.
   قرار السؤال: { g: [{ t: الاسم, k: [مفاتيح] }], x: [مفاتيح محذوفة], no: [أزواج رُفض جمعها] }
   ========================================================= */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./match.js')); else root.SadaGroup = make(root.SadaMatch);
})(typeof self !== 'undefined' ? self : this, (M) => {
  'use strict';
  const MIN = 50, LEAST = 2, BOARD = 7;
  // مرادفات شائعة: تُستعمل لاقتراح الدمج فقط، ولا تُدمج وحدها
  const SYN = ('ماء مويه موية ميه مياه ماي|جوال موبايل تلفون هاتف جهاز|سيارة موتر|شاي شاهي|خبز عيش|ابو ابوي بابا الوالد|ام امي ماما يمه الوالدة|تلفزيون تلفاز شاشة|مكيف تكييف|ثلاجة براد|ريموت كنترول متحكم|جزمة حذاء حذيان نعال نعول شوز|فلوس دراهم مصاري|غبار عجاج عج|حطب خشب|ولاعة كبريت قداحة|شنطة حقيبة|دوام عمل شغل وظيفة|زحمة ازدحام|سمبوسة سنبوسة سمبوسك سنبوسك|شوربة شربة شوربه حساء|قران مصحف|صدقة تبرع|بنزين وقود|حمام مغاسل|قلم اقلام|دفتر دفاتر كراسة|كشاف لمبة|ذيب ذئب|حية ثعبان|كلب كلاب|نوم انام اسدح انسدح|طبخ اطبخ|ملابس ثياب هدوم|عطر عطور|حلا حلويات حلى حلاوة|تمر رطب|بخور عود|مستشفى مشفى|طيارة طائرة|كورة كرة|نظارة نظارات|مفتاح مفاتيح|مريض مرض تعبان').split('|').map((l) => l.split(' ').map((w) => M.tokens(w).join(' ')));
  const synOf = {}; SYN.forEach((l, i) => l.forEach((w) => { synOf[w] = 'س' + i; }));
  const key = (t) => M.tokens(t).join(' ');
  // جذع خفيف للاقتراح فقط: ينام، أنام، نمت لا تتساوى كلها، لكن ينام وأنام تتساويان
  function stem(w) {
    if (synOf[w]) return synOf[w]; let s = w.replace(/(ات|ين|ون|وا|ها|هم|نا|ه|ي)$/, (m, _, o) => (o >= 3 ? '' : m)); s = s.replace(/^(ي|ت|ن|ا)(?=.{3,}$)/, ''); return s;
  }
  function alike(a, b) {
    if (a === b) return true; if (synOf[a] && synOf[a] === synOf[b]) return true;
    const A = a.split(' '), B = b.split(' '), sa = A.map(stem).sort().join(' '), sb = B.map(stem).sort().join(' '); if (sa === sb) return true;
    const x = A.join(''), y = B.join(''), S = Math.min(x.length, y.length), d = M.dist(x, y); if ((d <= 1 && S >= 4) || (d <= 2 && S >= 7)) return true;
    const [p, q] = A.length <= B.length ? [A, B] : [B, A], W = q.map(stem); // «مفاتيح السيارة» و«مفتاح سيارتي الجديدة»: الأقصر كله داخل الأطول وأغلب حروفه
    return p.length > 1 && p.every((w) => W.includes(stem(w))) && p.join('').length / q.join('').length >= 0.65;
  }
  const pair = (a, b) => (a < b ? a + '|' + b : b + '|' + a);

  // إجابات سؤال واحد { uid: { t, s, at } } بعد استبعاد مشاركات ← عناصر بمفتاح واحد
  function collect(ans, out = {}) {
    const m = new Map();
    Object.keys(ans || {}).forEach((u) => {
      if (out[u]) return; const t = String(ans[u].t || '').trim(), k = key(t) || t; if (!t) return;
      const e = m.get(k) || { k, n: 0, forms: {}, first: Infinity }; e.n++; e.forms[t] = (e.forms[t] || 0) + 1; e.first = Math.min(e.first, ans[u].at || 0); m.set(k, e);
    });
    return [...m.values()].sort((a, b) => b.n - a.n || a.first - b.first);
  }
  const topForm = (f) => Object.keys(f).sort((a, b) => f[b] - f[a] || a.length - b.length)[0];
  function build(items, dec) {
    const D = dec || {}, by = new Map(items.map((e) => [e.k, e])), x = new Set(D.x || []), used = new Set(), groups = [];
    const mk = (es, t, made) => { const forms = {}; es.forEach((e) => Object.keys(e.forms).forEach((f) => { forms[f] = (forms[f] || 0) + e.forms[f]; })); return { id: es[0].k, t: t || topForm(forms), n: es.reduce((s, e) => s + e.n, 0), keys: es.map((e) => e.k), items: es, forms, made: !!made }; };
    (D.g || []).forEach((g) => { const es = (g.k || []).filter((k) => by.has(k) && !x.has(k) && !used.has(k)).map((k) => by.get(k)); es.forEach((e) => used.add(e.k)); if (es.length) groups.push(mk(es.sort((a, b) => b.n - a.n), g.t, true)); });
    items.forEach((e) => { if (!used.has(e.k) && !x.has(e.k)) groups.push(mk([e])); });
    groups.sort((a, b) => b.n - a.n);
    return { groups, removed: items.filter((e) => x.has(e.k)), n: groups.reduce((s, g) => s + g.n, 0) };
  }
  // اقتراحات الجمع: كل اقتراح حول الأكثر تكرارًا، بلا ما رُفض من قبل
  function suggest(groups, dec) {
    const no = new Set((dec && dec.no) || []), used = new Set(), out = [];
    groups.forEach((g) => {
      if (used.has(g.id)) return;
      const c = groups.filter((h) => h !== g && !used.has(h.id) && h.n <= g.n && !g.keys.some((a) => h.keys.some((b) => no.has(pair(a, b)))) && g.keys.some((a) => h.keys.some((b) => alike(a, b))));
      if (c.length) { [g, ...c].forEach((h) => used.add(h.id)); out.push([g.id, ...c.map((h) => h.id)]); }
    });
    return out;
  }
  // تعديل القرار: كل دالة ترجع قرارًا جديدًا
  const copy = (d) => ({ g: ((d && d.g) || []).map((g) => ({ t: g.t, k: g.k.slice() })), x: ((d && d.x) || []).slice(), no: ((d && d.no) || []).slice() });
  const without = (d, ks) => { d.g.forEach((g) => { g.k = g.k.filter((k) => !ks.includes(k)); }); d.g = d.g.filter((g) => g.k.length); return d; };
  // اسم المجموعة: اسم كتبه محمد إن وُجد، وإلا أكثر صيغة كتبها الناس حرفيًا
  const nameOf = (gs) => { const L = gs.slice().sort((a, b) => b.n - a.n), own = L.find((g) => g.made && !g.forms[g.t]), f = {}; L.forEach((g) => Object.keys(g.forms).forEach((x) => { f[x] = (f[x] || 0) + g.forms[x]; })); return own ? own.t : topForm(f); };
  const edit = {
    merge(dec, gs, t) { const ks = gs.flatMap((g) => g.keys), d = without(copy(dec), ks); d.g.push({ t: t || nameOf(gs), k: ks }); const s = new Set(ks); d.no = d.no.filter((p) => !p.split('|').every((k) => s.has(k))); return d; },
    reject(dec, gs) { const d = copy(dec), s = new Set(d.no); gs.forEach((g, i) => gs.slice(i + 1).forEach((h) => g.keys.forEach((a) => h.keys.forEach((b) => s.add(pair(a, b)))))); d.no = [...s]; return d; },
    split(dec, g, k) { const d = without(copy(dec), g.keys), rest = g.keys.filter((x) => x !== k); if (rest.length > 1 || g.made) d.g.push({ t: g.t, k: rest }); d.no = [...new Set(d.no.concat(rest.map((r) => pair(r, k))))]; return d; },
    rename(dec, g, t) { const d = without(copy(dec), g.keys); d.g.push({ t, k: g.keys }); return d; },
    remove(dec, g) { const d = without(copy(dec), g.keys); d.x = [...new Set(d.x.concat(g.keys))]; return d; },
    restore(dec, k) { const d = copy(dec); d.x = d.x.filter((x) => x !== k); return d; }
  };
  // ما يدخل اللعبة: من ٥٠ إجابة فأكثر، والنقاط نسبة من قالوها من ١٠٠، وكل جواب قاله اثنان على الأقل
  function bankOf(q, st) {
    const a = st.groups.filter((g) => g.n >= LEAST).slice(0, 12).map((g) => ({ t: g.t, p: Math.max(1, Math.round((g.n * 100) / st.n)), c: g.n, s: [...new Set(Object.keys(g.forms).filter((f) => f !== g.t))].slice(0, 30) }));
    const why = st.n < MIN ? `باقي ${MIN - st.n} إجابة` : a.length < 4 ? 'أقل من أربعة أجوبة على اللوحة' : '';
    return { ok: !why, why, bank: { q, n: st.n, a } };
  }
  const rounds = (n) => [7, 6, 5, 4].map((c, i) => (n >= c ? i + 1 : 0)).filter(Boolean);
  // صيغة أسئلة اللعبة (core.js): ترفض ما دون الخمسين مهما كان مصدره
  const toGame = (bank) => Object.keys(bank || {}).filter((id) => bank[id] && bank[id].n >= MIN && (bank[id].a || []).length >= 4).map((id) => ({ id, q: bank[id].q, n: bank[id].n, answers: bank[id].a.map((x) => ({ t: x.t, p: x.p, syn: x.s || [] })) }));
  // مشاركات تستحق النظر: لا تُستبعد وحدها
  function suspects(all, ok = {}) {
    const U = {}; Object.keys(all || {}).forEach((q) => Object.keys(all[q]).forEach((u) => (U[u] = U[u] || []).push({ q, t: String(all[q][u].t || ''), at: all[q][u].at || 0 })));
    return Object.keys(U).filter((u) => !ok[u]).map((u) => {
      const L = U[u].sort((a, b) => a.at - b.at), n = L.length, c = {}; L.forEach((x) => { const k = key(x.t) || x.t; c[k] = (c[k] || 0) + 1; }); const top = Math.max(...Object.values(c)), sec = (L[n - 1].at - L[0].at) / 1000, why = [];
      if (n >= 4 && top >= 4) why.push(`كرر الجواب نفسه ${top} مرات`); if (n >= 5 && sec > 0 && sec / (n - 1) < 1.5) why.push('جاوب أسرع من القراءة');
      const junk = L.filter((x) => { const w = M.base(x.t).replace(/ /g, ''); return w.length < 2 || /^(.)\1+$/.test(w) || /^(.{1,2})\1{2,}$/.test(w) || !/[\u0621-\u064A]/.test(w); }).length; if (junk >= 3) why.push(`${junk} إجابات بلا معنى`);
      return why.length ? { u, why, list: L } : null;
    }).filter(Boolean);
  }
  return { MIN, LEAST, BOARD, key, alike, collect, build, suggest, edit, bankOf, rounds, toGame, suspects, nameOf };
});
