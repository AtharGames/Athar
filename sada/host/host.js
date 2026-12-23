/* صدى | ملف المقدّم التفاعلي: الرقم يفتح سؤاله مباشرة، وزر الرجوع في الجوال يعيد إلى الأرقام */
(() => {
  'use strict';
  const B = window.SADA_BANK, M = window.SadaMatch, APP = document.getElementById('app');
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]), en = (s) => s.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), key = (t) => M.tokens(t).join(' ');
  const grid = () => `<div class="grid">${B.map((_, i) => `<a href="#${i + 1}" aria-label="سؤال ${ar(i + 1)}">${ar(i + 1)}</a>`).join('')}</div>`;
  function results(v) {
    const t = en(v.trim()); if (!t) return grid();
    const L = B.map((x, i) => [x, i + 1]).filter(([x, n]) => (/^\d+$/.test(t) ? String(n).startsWith(t) : M.base(x.q).includes(M.base(t))));
    return L.length ? `<div class="list">${L.map(([x, n]) => `<a href="#${n}"><i>${ar(n)}</i><span>${esc(x.q)}</span></a>`).join('')}</div>` : '<p class="none">ما لقينا سؤالًا بهذا</p>';
  }
  function home() {
    APP.innerHTML = `<div class="top"><h1>صدى</h1><p>اضغط رقم السؤال المكتوب على الشاشة</p><input class="find" id="find" type="search" enterkeyhint="go" autocomplete="off" placeholder="أو اكتب رقمه أو كلمة منه" aria-label="ابحث عن سؤال"></div><div id="res">${grid()}</div>`;
    const f = document.getElementById('find'); f.oninput = () => { document.getElementById('res').innerHTML = results(f.value); };
    f.onkeydown = (e) => { if (e.key !== 'Enter') return; const n = +en(f.value.trim()), a = document.querySelector('.list a'); if (B[n - 1]) to(n); else if (a) a.click(); };
  }
  function question(n) {
    const x = B[n - 1], L = x.answers.map((a, i) => ({ ...a, i })).sort((a, b) => b.p - a.p || a.i - b.i);
    const row = (a, k) => { const h = new Set([key(a.t)]), syn = a.syn.filter((t) => t && !h.has(key(t)) && h.add(key(t))); return `${k === 7 ? '<li class="cut">ليس على اللوحة: احسبه غلط</li>' : ''}<li class="${k > 6 ? 'off' : ''}"><i>${k > 6 ? '–' : ar(k + 1)}</i><div><b>${esc(a.t)}</b>${syn.length ? `<small>${syn.map(esc).join('، ')}</small>` : ''}</div><em>${ar(a.p)}</em></li>`; };
    APP.innerHTML = `<header><span class="n">${ar(n)}</span><h2>${esc(x.q)}</h2></header><ol>${L.map(row).join('')}</ol><nav><a href="#${n - 1}" class="${n > 1 ? '' : 'no'}">السابق</a><a href="#" class="home">كل الأرقام</a><a href="#${n + 1}" class="${n < B.length ? '' : 'no'}">التالي</a></nav>`;
  }
  let at = -1;
  function draw(n) { n = B[n - 1] ? n : 0; if (n === at) return; at = n; if (n) question(n); else home(); scrollTo(0, 0); }
  // يُرسم فورًا، والعنوان للرجوع فقط: يعمل ولو منع العارض تغيير العنوان
  function to(n) { draw(n); try { location.hash = n || ''; } catch { /* تجاهل */ } }
  APP.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); to(+a.getAttribute('href').slice(1)); } });
  const go = () => draw(+en(decodeURIComponent(location.hash.slice(1))) || 0);
  addEventListener('hashchange', go); go();
})();
