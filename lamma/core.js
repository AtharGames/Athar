/* =========================================================
   لَمّة | محرك «الدور السري» المشترك: حسابات صرفة بلا واجهة ولا اتصال
   تستخدمه «برا السالفة» و«الحرباء» و«شخبطة»، ويُختبر وحده: node lamma/tests/core.test.js
   ========================================================= */
(function (root) {
  'use strict';
  const SEED = 2520000; // يقبل القسمة على ١..١٠، فكل لاعب له نفس الاحتمال بالضبط
  const seed = () => { const a = new Uint32Array(1), top = Math.floor(4294967296 / SEED) * SEED; do { crypto.getRandomValues(a); } while (a[0] >= top); return a[0] % SEED; };
  const rnd = (n) => seed() % n;
  const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const vals = (o) => (o ? Object.keys(o).map((k) => o[k]).filter((x) => x != null) : []); // Firebase يرجّع الأرقام المتتابعة قائمة فيها فراغات
  const mix = (o, mod) => vals(o).reduce((s, x) => s + x, 0) % mod;

  // الكلمات المتاحة: من المستويات المختارة، بلا ما لُعب الليلة
  function pool(words, lv, used) {
    const ok = (w, i) => !used.includes(i);
    let p = words.map((w, i) => i).filter((i) => ok(words[i], i) && (!words[i].l || lv.includes(String(words[i].l))));
    if (p.length < 3) p = words.map((w, i) => i).filter((i) => ok(words[i], i)); // خلص المستوى: نكمّل من باقي الفئة
    return p;
  }

  // «فلان يسأل فلان»: كل لفّة حلقة تمر على الجميع، فكل لاعب يسأل مرة ويُسأل مرة، والمسؤول هو السائل التالي
  function laps(n, q, prev) {
    const out = []; let last = prev || null, start = null, seen = new Set();
    for (let l = 0; l < q; l++) {
      let best = null, bs = 1e9;
      for (let t = 0; t < 24; t++) {
        let o = shuffle([...Array(n).keys()]);
        if (start !== null) o = [start].concat(o.filter((x) => x !== start));
        const e = o.map((a, i) => a + '>' + o[(i + 1) % n]), rep = e.filter((x) => seen.has(x)).length + (last && e[0] === last ? 1 : 0);
        if (rep < bs) { bs = rep; best = { o, e }; } if (!rep) break;
      }
      best.e.forEach((x) => { seen.add(x); out.push(x); }); start = best.o[0]; last = best.e[n - 1];
    }
    return out.join(',');
  }

  // العدّ: ينكشف إذا نال وحده أعلى الأصوات، والتعادل نجاة
  function tally(votes, n) {
    const c = Array(n).fill(0); Object.keys(votes || {}).forEach((k) => { const t = votes[k]; if (t != null && t !== +k && t < n) c[t]++; });
    const max = Math.max(0, ...c), top = c.map((x, i) => (x === max && max > 0 ? i : -1)).filter((i) => i >= 0);
    return { c, max, top, tie: top.length > 1, one: top.length === 1 ? top[0] : null };
  }

  // ستة خيارات متقاربة: من مجموعة الكلمة أولًا، ثم أقرب ما في الفئة، والمستعمل آخر حل
  function options(words, w, used) {
    const near = (g) => shuffle(words.map((x, i) => i).filter((i) => i !== w && (words[i].g === words[w].g) === g));
    const all = near(true).concat(near(false)), fresh = all.filter((i) => !used.includes(i)), old = all.filter((i) => used.includes(i));
    return shuffle([w].concat(fresh.concat(old).slice(0, 5)));
  }

  const PTS = { e: 3, g: 2, h: 2, r: 1 }; // نجا، خمّن، صوّت عليه، بقية الفريق
  // x: esc نجا | gok انكشف وخمّن | gno انكشف وأخطأ
  function score({ n, f, votes, x, pts = PTS, out = [] }) {
    const d = {};
    for (let i = 0; i < n; i++) {
      if (out.includes(i)) continue;
      if (i === f) d[i] = x === 'esc' ? pts.e : x === 'gok' ? pts.g : 0;
      else d[i] = x === 'gno' ? ((votes || {})[i] === f ? pts.h : pts.r) : 0;
    }
    return d;
  }

  // مجموع الليلة من سجل الجولات نفسه (لا رقم محفوظ يتلاعب به أحد)
  function totals(res) { const t = {}; vals(res).forEach((r) => Object.keys((r && r.d) || {}).forEach((u) => { t[u] = (t[u] || 0) + r.d[u]; })); return t; }
  // الكلمة تُعرف بنصها إن أُعطيت القائمة: قائمة المشرف قد تتغير وسط الليلة فتتبدّل المواضع
  const usedOf = (res, cat, words) => vals(res).filter((r) => r && r.cat === cat).map((r) => (words && r.t ? words.findIndex((x) => x.t === r.t) : r.w));
  function ranks(list) { let r = 0, last = null; return [...list].sort((a, b) => b.s - a.s || a.j - b.j).map((p, i) => { if (p.s !== last) { r = i + 1; last = p.s; } return Object.assign({}, p, { r }); }); }

  // ---------- الكلمات: توحيد الكتابة، والجذر التقريبي لمنع المشتقات الواضحة ----------
  const norm = (s) => String(s || '').replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ة/g, 'ه').replace(/[^\p{L}\p{N} ]+/gu, '').replace(/\s+/g, ' ').trim();
  const PRE = /^(وال|بال|كال|فال|لل|ال)/, SUF = /(ات|ون|ين|ان|يه|ها|هم|نا|ه|ي)$/;
  const stem = (w) => { let x = norm(w); const p = x.replace(PRE, ''); if (p.length >= 2) x = p; const q = x.replace(SUF, ''); return q.length >= 3 ? q : x; };
  const skel = (w) => { let x = stem(w).replace(/[اوي]/g, ''); if (x.length > 3 && /^[متا]/.test(x)) x = x.slice(1); return x; }; // خباز ← خبز، مطبخ ← طبخ
  function kin(a, b) {
    const x = stem(a), y = stem(b); if (!x || !y) return false; if (x === y || norm(a) === norm(b)) return true;
    const [s, l] = x.length < y.length ? [x, y] : [y, x]; if (s.length >= 3 && l.includes(s)) return true;
    const p = skel(a), q = skel(b); return p.length >= 3 && p === q;
  }
  // تمنع كلمة تساوي السر أو تشتق منه أو من أي كلمة فيه
  const near = (word, secret) => [secret].concat(norm(secret).split(' ')).filter((t) => norm(t).length >= 2).some((t) => kin(word, t));

  // ---------- «كمّلها»: دوران السلاسل كلها معًا ----------
  // كل خطوة إزاحة مختلفة، فلا يعود أحد إلى سلسلة مرّ بها، ولكل لاعب سلسلة واحدة في كل خطوة
  function chains(n, max = 8) {
    const L = Math.min(n, max); let best = null, bs = 99;
    for (let t = 0; t < 40 && bs; t++) { const o = [0].concat(shuffle([...Array(n - 1).keys()].map((i) => i + 1)).slice(0, L - 1)), d = o.slice(1).map((x, i) => (x - o[i] + n) % n), rep = d.length - new Set(d).size; if (rep < bs) { bs = rep; best = o; } } // وتنويع من يسلّم لمن
    return { L, h: best.map((o) => [...Array(n).keys()].map((p) => (p - o + n) % n)) };
  }

  const K = { norm, stem, near, kin, chains, SEED, seed, rnd, shuffle, mix, pool, laps, tally, options, score, totals, usedOf, ranks, PTS, vals };
  if (typeof module !== 'undefined' && module.exports) module.exports = K; else root.LammaCore = K;
})(typeof window !== 'undefined' ? window : globalThis);
