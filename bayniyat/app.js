/* =========================================================
   بينيات أثَر | التصفّح والتصفية، بطاقة التفاصيل، الاختيار العشوائي، ووضع المقدّم بالمؤقت
   ========================================================= */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const M = window.BYM, S = window.AtharSound || null;
  const snd = (name, ...a) => { try { if (S && S.on && S[name]) S[name](...a); } catch { /* تجاهل */ } };
  const AR = '٠١٢٣٤٥٦٧٨٩';
  const ar = (n) => String(n).replace(/\d/g, (d) => AR[d]);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // تطبيع للبحث: بلا تشكيل، وتوحيد الهمزات والتاء المربوطة والألف المقصورة
  const norm = (s) => String(s).replace(/[ً-ْٰـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();

  // ---------- الأنواع ----------
  const ICON = {
    zihn: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
    iman: '<path d="M12 6c-2-1.6-4.6-2-8-1.5v13c3.4-.5 6-.1 8 1.5 2-1.6 4.6-2 8-1.5v-13c-3.4-.5-6-.1-8 1.5zM12 6v13"/>',
    haraka: '<circle cx="14" cy="4.5" r="2"/><path d="M6 21l3-6 3 1 1 5M9 15l1-6-4 1-1 3M10 9l4 1 2 3 3 0"/>',
    bas: '<rect x="4" y="4" width="16" height="13" rx="3"/><path d="M4 11h16M8 17v2M16 17v2"/><circle cx="8" cy="14" r=".6"/><circle cx="16" cy="14" r=".6"/>',
    samar: '<path d="M12 3c1 3-2 4-2 7a2 2 0 0 0 4 0c2 1.5 3 3.4 3 5.4A5 5 0 0 1 7 15.6C7 12 10 10 12 3zM5 21h14"/>',
    prog: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4M8 14h3M8 17h6"/>'
  };
  const TYPES = [
    { k: 'zihn', label: 'ذهنية ولغوية' },
    { k: 'iman', label: 'قرآن وسنّة' },
    { k: 'haraka', label: 'حركية' }
  ];
  const TLABEL = Object.fromEntries(TYPES.map((t) => [t.k, t.label]));
  const GEAR = ['بدون أدوات', 'أدوات بسيطة', 'تجهيز مسبق'];
  const SRC = { 1: 'المرجع للمسابقات الثقافية', 2: 'الدر المجموع', 3: 'المرجع، والدر المجموع' };

  // ---------- البيانات: الترتيب الافتراضي (الأسهل تجهيزًا ثم الأجمل) ----------
  // ---------- الأمثلة الجاهزة: «السؤال|الجواب»، وبعض الفواصل تُشتق شاشتها من الجواب ----------
  const bare = (s) => s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
  const isAr = (c) => /[\u0621-\u064A]/.test(c || '');
  // كتابة بلا نقاط كالرسم القديم
  function dotless(s) {
    const t = bare(s), M1 = { 'ج': 'ح', 'خ': 'ح', 'ذ': 'د', 'ز': 'ر', 'ش': 'س', 'ض': 'ص', 'ظ': 'ط', 'غ': 'ع', 'ف': 'ڡ', 'ق': 'ٯ', 'ة': 'ه', 'ب': 'ٮ', 'ت': 'ٮ', 'ث': 'ٮ', 'أ': 'ا', 'إ': 'ا', 'آ': 'ا' };
    let o = '';
    for (let i = 0; i < t.length; i++) {
      const c = t[i], last = !isAr(t[i + 1]);
      if (c === 'ن') o += last ? 'ں' : 'ٮ';
      else if (c === 'ي') o += last ? 'ى' : 'ٮ';
      else o += M1[c] || c;
    }
    return o;
  }
  const reverseSay = (s) => [...bare(s)].reverse().map((c) => (c === ' ' ? 'مسافة' : c)).join(' ، ');
  function scramble(s) {
    const cs = [...bare(s).replace(/\s/g, '')];
    for (let k = 0; k < 8; k++) {
      for (let i = cs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cs[i], cs[j]] = [cs[j], cs[i]]; }
      if (cs.join('') !== bare(s)) break;
    }
    return cs.join('  ');
  }
  const ABC = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
  const cipher = (s) => [...bare(s).replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')].filter((c) => ABC.includes(c)).map((c) => ar(ABC.indexOf(c) + 1)).join(' - ');
  function ready(b) {
    return (b.r || []).map((raw) => {
      const p = raw.split('|');
      if (b.m === 'dotless') return { p: dotless(p[0]), a: p[0], cls: 'dl' };
      if (b.m === 'reverse') return { p: reverseSay(p[0]), a: p[0] };
      if (b.m === 'scramble') return { p: scramble(p[0]), a: p[0], cls: 'big' };
      if (b.m === 'cipher') return { p: cipher(p[0]), a: p[0], cls: 'big' };
      if (b.m === 'flash') return { p: p[0], q: p[1] || 'وش اللي ظهر؟', a: p[2] || p[0], flash: b.fl || 4, cls: p[1] ? '' : 'big' };
      return { p: p[0], a: p[1] || '' };
    });
  }

  const ALL = (window.BAYNIYAT || []).map((b, i) => Object.assign({ i }, b, { R: ready(b), key: norm([b.n, b.d, (b.h || []).join(' '), b.e || '', b.k || '', b.p, TLABEL[b.t], (b.r || []).join(' ')].join(' ')) }));
  ALL.sort((a, b) => a.g - b.g || b.s - a.s || a.i - b.i);
  const byName = new Map(ALL.map((b) => [b.n, b]));

  // ---------- المفضلة ----------
  const FKEY = 'athar-bayniyat-fav';
  let favs = new Set();
  try { favs = new Set(JSON.parse(localStorage.getItem(FKEY) || '[]')); } catch { /* تجاهل */ }
  const saveFavs = () => { try { localStorage.setItem(FKEY, JSON.stringify([...favs])); } catch { /* تجاهل */ } };

  // ---------- الثيم والصوت ----------
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    // ثيم «فاصل» خاص بالصفحة: يُحفظ بمفتاحها فقط
    try { localStorage.setItem('athar-bayniyat-theme', t); if (t !== 'fasel') localStorage.setItem('athar-theme', t); } catch { /* تجاهل */ }
    $$('.theme-dot').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)));
  }
  $$('.theme-dot').forEach((b) => b.addEventListener('click', () => { setTheme(b.dataset.setTheme); snd('tongue', 0, 0.2); M.stitch('var(--accent)'); }));
  setTheme(document.documentElement.dataset.theme);
  const soundBtn = $('#soundBtn');
  soundBtn.setAttribute('aria-pressed', String(S ? S.on : false));
  soundBtn.addEventListener('click', () => { if (!S) return; const on = S.toggle(); soundBtn.setAttribute('aria-pressed', String(on)); toast(on ? 'رجّعنا الصوت' : 'سكّرنا الصوت… على راحتكم'); });

  let toastT = 0;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1900); }

  // ---------- حالة التصفية ----------
  const st = { q: '', type: 'all', g: 'all', scr: false, fav: false };
  const filtered = () => {
    const q = norm(st.q.trim());
    const words = q ? q.split(/\s+/) : [];
    return ALL.filter((b) => (st.type === 'all' || b.t === st.type) && (st.g === 'all' || b.g === +st.g) && (!st.scr || b.scr) && (!st.fav || favs.has(b.n)) && words.every((w) => b.key.includes(w)));
  };

  // ---------- رقائق الأنواع ----------
  const typeChips = $('#typeChips');
  typeChips.innerHTML = `<button class="chip" data-t="all" aria-pressed="true">الكل <i>${ar(ALL.length)}</i></button>` +
    TYPES.map((t) => `<button class="chip" data-t="${t.k}" style="--cc:var(--c-${t.k})" aria-pressed="false"><span class="dot"></span>${t.label} <i>${ar(ALL.filter((b) => b.t === t.k).length)}</i></button>`).join('');
  typeChips.addEventListener('click', (e) => {
    const b = e.target.closest('.chip'); if (!b) return;
    st.type = b.dataset.t; $$('.chip', typeChips).forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    snd('tongue', 0, 0.16); render();
  });
  $('#gearSeg').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    st.g = b.dataset.g; $$('#gearSeg button').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    snd('tongue', 0, 0.16); render();
  });
  const toggle = (id, key) => $(id).addEventListener('click', (e) => { st[key] = !st[key]; e.currentTarget.setAttribute('aria-pressed', String(st[key])); snd('tongue', 0, 0.16); render(); });
  toggle('#scrChip', 'scr'); toggle('#favChip', 'fav');
  let qT = 0;
  $('#q').addEventListener('input', (e) => { st.q = e.target.value; clearTimeout(qT); qT = setTimeout(render, 110); });
  $('#resetBtn').addEventListener('click', () => {
    Object.assign(st, { q: '', type: 'all', g: 'all', scr: false, fav: false });
    $('#q').value = '';
    $$('.chip', typeChips).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.t === 'all')));
    $$('#gearSeg button').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.g === 'all')));
    $('#scrChip').setAttribute('aria-pressed', 'false'); $('#favChip').setAttribute('aria-pressed', 'false');
    render();
  });

  // ---------- البطاقة ----------
  const STAR = '<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.3 6.4 20.3l1.2-6.3L3 9.6l6.3-.8z"/></svg>';
  const stars = (n) => `<span class="stars" aria-label="التقييم ${ar(n)} من ٥">${Array.from({ length: 5 }, (_, i) => (i < n ? STAR : STAR.replace('<svg', '<svg class="off"'))).join('')}</span>`;
  const gearPill = (g) => `<span class="pill g${g}"><span class="gear">${[0, 1, 2].map((i) => `<i class="${i <= g ? 'on' : ''}"></i>`).join('')}</span>${GEAR[g]}</span>`;
  const card = (b) => `<button class="b-card t-${b.t}${favs.has(b.n) ? ' is-fav' : ''}" data-n="${esc(b.n)}">
    <svg class="b-fav" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>
    <span class="b-top"><span class="b-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[b.t]}</svg></span><h3>${esc(b.n)}</h3></span>
    <p>${esc(b.d)}</p>
    <span class="b-foot">${gearPill(b.g)}${b.R.length ? `<span class="pill rdy">${ar(b.R.length)} جاهزة</span>` : `<span class="pill">${esc(b.w)}</span>`}${stars(b.s)}</span>
  </button>`;

  // ---------- الرسم مع الدخول المتتابع ----------
  const grid = $('#grid');
  let io = null;
  function render(first) {
    const list = filtered();
    grid.innerHTML = list.map(card).join('');
    $('#empty').hidden = list.length > 0;
    $('#count').innerHTML = list.length === ALL.length ? `كلها <b>${ar(ALL.length)}</b>، مرتّبة: الأسهل والأجمل أولًا` : `طلع لك <b>${ar(list.length)}</b> من ${ar(ALL.length)}`;
    $('#favCount').textContent = favs.size ? ar(favs.size) : '';
    if (io) io.disconnect();
    const cards = $$('.b-card', grid);
    if (M.reduced()) return;
    // اللي في الشاشة يدخل بتتابع ميزانيته ٣٢٠ملي ثانية، والباقي عند التمرير بحركة أقصر
    const vh = innerHeight; let k = 0;
    io = new IntersectionObserver((ents) => {
      let j = 0;
      ents.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target; io.unobserve(el); el.classList.remove('wait');
        M.land(el, { delay: Math.min(j++, 4) * 40, y: 26, scale: 0.94, dur: 420 });
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    cards.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) M.land(el, { delay: (first ? 180 : 0) + M.gap(k++), y: 46, scale: 0.8 });
      else { el.classList.add('wait'); io.observe(el); }
    });
  }
  grid.addEventListener('click', (e) => {
    const c = e.target.closest('.b-card'); if (!c) return;
    openSheet(byName.get(c.dataset.n), c.getBoundingClientRect());
  });

  // ---------- بطاقة التفاصيل ----------
  const wrap = $('#sheetWrap'), sheet = $('#sheet');
  let cur = null, lastFocus = null;
  function fillSheet(b) {
    sheet.style.setProperty('--cc', `var(--c-${b.t})`);
    $('#shType').innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[b.t]}</svg>${TLABEL[b.t]}`;
    $('#shName').textContent = b.n;
    $('#shIdea').textContent = b.d;
    $('#shMeta').innerHTML = `<span class="pill">${GEAR[b.g]}</span><span class="pill">${esc(b.w)}</span><span class="pill">${esc(b.p)}</span>${b.scr ? '<span class="pill">تصلح على الشاشة</span>' : ''}`;
    $('#shBody').innerHTML =
      `<div class="blk"><h4>كيف نلعب؟</h4><ol class="steps">${b.h.map((x) => `<li><span>${esc(x)}</span></li>`).join('')}</ol></div>` +
      (b.R.length ? `<div class="blk"><h4>جاهزة للتطبيق (${ar(b.R.length)})${b.m === 'flash' ? '، تظهر على الشاشة ثم تختفي' : ''}</h4><ul class="rlist">${b.R.map((x) => `<li><span class="rp ${x.cls || ''}">${esc(x.p)}</span>${x.q ? `<span class="rq">${esc(x.q)}</span>` : ''}${x.a && x.a !== x.p ? `<span class="ra">${esc(x.a)}</span>` : ''}</li>`).join('')}</ul></div>` : (b.e ? `<div class="note eg blk"><b>مثال</b>${esc(b.e)}</div>` : '')) +
      (b.k ? `<div class="note kit blk"><b>وش نحتاج؟</b>${esc(b.k)}</div>` : '') +
      (b.x ? `<div class="note warn blk"><b>انتبه</b>${esc(b.x)}</div>` : '') +
      `<p class="count blk">المصدر: ${SRC[b.o]}</p>`;
    $('#shFav').setAttribute('aria-pressed', String(favs.has(b.n)));
  }
  function openSheet(b, fromRect, picked) {
    if (!b) return;
    cur = b; lastFocus = document.activeElement;
    fillSheet(b);
    wrap.hidden = false;
    document.body.style.overflow = 'hidden';
    try { history.replaceState(null, '', '#' + encodeURIComponent(b.n)); } catch { /* تجاهل */ }
    $('#shBody').scrollTop = 0;
    M.anim($('.scrim', wrap), [{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: M.E.out });
    if (fromRect) M.flyFrom(fromRect, sheet, { dur: 520 }); else M.land(sheet, { y: 70, scale: 0.7 });
    M.word($('#shName'), 90); M.word($('#shIdea'), 150);
    $$('#shBody .steps li').forEach((li, i) => M.row(li, 170 + M.gap(i)));
    $$('#shBody .note').forEach((n, i) => M.row(n, 300 + i * 40));
    $$('#shBody .rlist li').slice(0, 8).forEach((n, i) => M.row(n, 240 + M.gap(i)));
    snd('drop', picked ? 620 : 480, 0, 0.2);
    setTimeout(() => $('#startBtn').focus({ preventScroll: true }), 60);
  }
  function closeSheet() {
    if (wrap.hidden) return;
    try { history.replaceState(null, '', location.pathname + location.search); } catch { /* تجاهل */ }
    const end = () => { wrap.hidden = true; document.body.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); };
    M.anim($('.scrim', wrap), [{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: M.E.in });
    M.leave(sheet, { dx: 0, dur: 170 }).then(() => { sheet.getAnimations().forEach((a) => a.cancel()); end(); });
    snd('whoosh', false);
  }
  wrap.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeSheet(); });
  $('#shFav').addEventListener('click', (e) => {
    if (!cur) return;
    const on = !favs.has(cur.n);
    if (on) favs.add(cur.n); else favs.delete(cur.n);
    saveFavs();
    e.currentTarget.setAttribute('aria-pressed', String(on));
    const c = $$('.b-card', grid).find((x) => x.dataset.n === cur.n); if (c) c.classList.toggle('is-fav', on);
    $('#favCount').textContent = favs.size ? ar(favs.size) : '';
    const r = e.currentTarget.getBoundingClientRect();
    if (on) { M.pop(e.currentTarget, 1.18); M.sparks(r.left + r.width / 2, r.top + r.height / 2, ['#FF6B4A', '#FFB020', '#fff'], 12, 54); snd('chirp', 0, 3200); toast('انحفظ في مفضلتك'); }
    else { M.shake(e.currentTarget); toast('شلناه من المفضلة'); }
  });
  function plain(b) {
    return [b.n, b.d, '', 'كيف نلعب؟', ...b.h.map((x, i) => `${ar(i + 1)}. ${x}`), b.R.length ? '\nالجاهز:\n' + b.R.map((x) => '- ' + x.p + (x.q ? ' / ' + x.q : '') + (x.a && x.a !== x.p ? ' ← ' + x.a : '')).join('\n') : (b.e ? `\nمثال: ${b.e}` : ''), b.k ? `الأدوات: ${b.k}` : '', b.x ? `تنبيه: ${b.x}` : ''].filter((x) => x !== '').join('\n').replace('\n\n\n', '\n\n');
  }
  $('#copyBtn').addEventListener('click', async (e) => {
    if (!cur) return;
    try { await navigator.clipboard.writeText(plain(cur)); toast('انتسخ الشرح ✓'); M.pop(e.currentTarget); snd('tongue', 0, 0.2); }
    catch { toast('ما قدرنا ننسخ من هذا المتصفح'); M.shake(e.currentTarget); }
  });

  // ---------- الاختيار العشوائي: خلط أوراق ثم ورقة تنزل ----------
  const picker = $('#picker'), deck = $('#deck');
  const SAY = ['نخلط الأوراق…', 'لحظة… نشوف حظكم', 'وش الفاصل الجاي؟'];
  let picking = false;
  function pick(pool) {
    if (picking) return;
    const list = (pool && pool.length ? pool : filtered());
    const src = list.length ? list : ALL;
    let b = src[Math.floor(Math.random() * src.length)];
    if (cur && src.length > 1) while (b === cur) b = src[Math.floor(Math.random() * src.length)];
    if (M.reduced()) { if (!stage.hidden) showStage(b, true); else openSheet(b, null, true); return; }
    picking = true;
    const cols = ['zihn', 'haraka', 'bas', 'iman', 'zihn'];
    deck.innerHTML = cols.map((c) => `<i style="--cc:var(--c-${c})"></i>`).join('');
    $('#pickerSay').textContent = SAY[Math.floor(Math.random() * SAY.length)];
    picker.hidden = false;
    M.anim($('.scrim', picker), [{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
    M.word($('#pickerSay'), 60);
    const cs = $$('i', deck), n = cs.length;
    // مروحة ثم ثلاث خلطات ثم تجمّع: كلها ٩٢٠ملي ثانية
    cs.forEach((c, i) => {
      const f = (i - (n - 1) / 2), fan = `translateX(${f * 46}px) rotate(${f * 9}deg)`, far = `translateX(${-f * 70}px) rotate(${-f * 14}deg) translateY(${(i % 2 ? -1 : 1) * 18}px)`;
      M.anim(c, [
        { transform: 'translateY(90px) scale(.6)', opacity: 0, offset: 0 },
        { transform: fan, opacity: 1, offset: 0.22 },
        { transform: far, offset: 0.45 },
        { transform: fan, offset: 0.66 },
        { transform: `translateX(${-f * 30}px) rotate(${-f * 5}deg)`, offset: 0.82 },
        { transform: `rotate(${f * 1.5}deg)`, opacity: 1, offset: 1 }
      ], { duration: 920, easing: M.E.sine, delay: i * 18 });
    });
    [140, 330, 520, 700].forEach((t, i) => setTimeout(() => snd('tongue', 0, 0.14 + i * 0.03), t));
    setTimeout(() => {
      const r = deck.getBoundingClientRect();
      picker.hidden = true; picking = false;
      if (!stage.hidden) { showStage(b, true); return; }
      openSheet(b, r, true);
      M.sparks(r.left + r.width / 2, r.top + r.height / 2, ['#FFB020', '#FF6B4A', '#3DDC97', '#fff'], 16, 120);
      M.ring(r.left + r.width / 2, r.top + r.height / 2, `var(--c-${b.t})`, 260);
    }, 1010);
  }
  $('#pickBtn').addEventListener('click', () => pick());

  // ---------- وضع المقدّم والمؤقت ----------
  const stage = $('#stage'), timer = $('#timer'), dProg = $('#dProg');
  const CIRC = 2 * Math.PI * 96;
  const T = { total: 300, left: 300, run: false, endAt: 0, raf: 0, lastSec: -1 };
  const fmt = (s) => `${ar(Math.floor(s / 60))}:${ar(String(s % 60).padStart(2, '0'))}`;
  function paint() {
    const s = Math.ceil(T.left);
    $('#tNum').textContent = fmt(Math.max(0, s));
    dProg.style.strokeDashoffset = String(CIRC * (1 - Math.max(0, T.left) / T.total));
    timer.classList.toggle('low', T.left <= 10 && T.left > 0);
    timer.classList.toggle('run', T.run);
  }
  function tick() {
    if (!T.run) return;
    T.left = (T.endAt - performance.now()) / 1000;
    const s = Math.ceil(T.left);
    if (s !== T.lastSec) {
      T.lastSec = s;
      if (s <= 5 && s > 0) { snd('tongue', 0, 0.3); M.pop($('#tNum'), 1.12); }
      else if (s === 10 || s === 30 || s === 60) snd('drop', 520, 0, 0.16);
    }
    if (T.left <= 0) { T.left = 0; T.run = false; paint(); timeUp(); return; }
    paint();
    T.raf = requestAnimationFrame(tick);
  }
  function setMins(m) {
    stopT(); T.total = m * 60; T.left = T.total; T.lastSec = -1;
    $$('#minSeg button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.m === m)));
    $('#tGo').textContent = 'يلا!'; $('#tSay').textContent = 'جاهزين؟';
    paint();
  }
  function stopT() { T.run = false; cancelAnimationFrame(T.raf); }
  function goT() {
    if (T.left <= 0) { setMins(T.total / 60); }
    if (T.run) { stopT(); $('#tGo').textContent = 'كمّل'; $('#tSay').textContent = 'وقّفنا شوي'; paint(); snd('whoosh', false); return; }
    T.run = true; T.endAt = performance.now() + T.left * 1000; T.lastSec = Math.ceil(T.left);
    $('#tGo').textContent = 'وقّف'; $('#tSay').textContent = 'الوقت يمشي';
    snd('whoosh', true); M.stitch('var(--cc)');
    tick();
  }
  function timeUp() {
    $('#tGo').textContent = 'نعيدها؟'; $('#tSay').textContent = 'خلص الوقت!';
    snd('gust'); [0.15, 0.4, 0.65].forEach((d, i) => snd('chirp', d, 3000 + i * 300));
    const r = $('.dial').getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    M.sparks(x, y, ['#FFB020', '#FF6B4A', '#3DDC97', '#fff', '#B58CFF'], 26, 190);
    M.ring(x, y, 'var(--coral)', 380);
    M.banner('<span class="mb-k">يا جماعة</span><b>خلص الوقت!</b>', { color: 'var(--coral)', hold: 900 });
  }
  $('#minSeg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { setMins(+b.dataset.m); snd('tongue', 0, 0.18); M.pop($('#tNum'), 1.1); } });
  $('#tGo').addEventListener('click', goT);
  $('#tReset').addEventListener('click', () => { setMins(T.total / 60); snd('tongue', 0, 0.18); });

  function showStage(b, swap) {
    cur = b;
    stage.style.setProperty('--cc', `var(--c-${b.t})`);
    $('#stType').textContent = TLABEL[b.t];
    $('#stName').textContent = b.n;
    $('#stIdea').textContent = b.d;
    $('#stSteps').innerHTML = b.h.map((x) => `<li><span>${esc(x)}</span></li>`).join('');
    const eg = $('#stEg'); eg.hidden = !b.e || b.R.length > 0; eg.textContent = b.e ? 'مثال: ' + b.e : '';
    setMins(3);
    rd.i = 0; rd.list = b.R; $('#ready').hidden = !b.R.length; clearTimeout(rd.t);
    if (b.R.length) paintReady(true);
    stage.hidden = false; stage.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    M.stitch('var(--cc)');
    M.words($('#stName'));
    M.word($('#stIdea'), 120);
    $$('#stSteps li').forEach((li, i) => M.row(li, 160 + M.gap(i)));
    if (!eg.hidden) M.row(eg, 330);
    if (b.R.length) M.land($('#ready'), { delay: 120, y: 40, scale: 0.86, dur: 520 });
    M.land($('.dial'), { delay: swap ? 0 : 80, y: 40, scale: 0.7 });
    snd('drop', 560, 0, 0.22);
  }
  // ---------- البطاقة الجاهزة في وضع المقدّم: مثال واحد كبير، كشف الجواب، ثم التالي ----------
  const rd = { i: 0, list: [], t: 0 };
  function paintReady(first) {
    const x = rd.list[rd.i]; if (!x) return;
    clearTimeout(rd.t);
    const rp = $('#rP'), ra = $('#rA'), show = $('#rShow');
    $('#rCount').textContent = `${ar(rd.i + 1)} / ${ar(rd.list.length)}`;
    rp.className = 'r-p ' + (x.cls || ''); rp.textContent = x.p;
    ra.textContent = x.a; ra.hidden = true;
    const hasA = !!x.a && x.a !== x.p || !!x.flash;
    show.hidden = !hasA; show.disabled = false;
    $('#rNext').textContent = rd.i === rd.list.length - 1 ? 'من الأول' : 'اللي بعده';
    $('#rPrev').disabled = rd.i === 0;
    if (!first) { M.word(rp); snd('tongue', 0, 0.18); }
    if (x.flash) {
      const bar = $('#rBar'); bar.hidden = false;
      M.anim(bar.firstElementChild, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: x.flash * 1000, easing: 'linear' });
      rd.t = setTimeout(() => { bar.hidden = true; rp.className = 'r-p'; rp.textContent = x.q; M.word(rp); snd('whoosh', false); }, x.flash * 1000);
    } else $('#rBar').hidden = true;
  }
  $('#rNext').addEventListener('click', () => { rd.i = (rd.i + 1) % rd.list.length; paintReady(); });
  $('#rPrev').addEventListener('click', () => { if (rd.i > 0) { rd.i--; paintReady(); } });
  $('#rShow').addEventListener('click', (e) => {
    const ra = $('#rA'); if (!ra.hidden) return;
    clearTimeout(rd.t); $('#rBar').hidden = true;
    ra.hidden = false; e.currentTarget.disabled = true;
    M.land(ra, { y: 18, scale: 0.8, dur: 460 });
    const r = ra.getBoundingClientRect();
    M.sparks(r.left + r.width / 2, r.top + r.height / 2, ['#3DDC97', '#FFB020', '#fff'], 12, 70);
    snd('chirp', 0, 3100);
  });

  $('#startBtn').addEventListener('click', () => {
    if (!cur) return;
    const b = cur;
    wrap.hidden = true; sheet.getAnimations().forEach((a) => a.cancel());
    showStage(b);
  });
  $('#stageBack').addEventListener('click', () => {
    stopT(); clearTimeout(rd.t);
    M.leave($('.stage-main'), { dur: 170 }).then(() => {
      $('.stage-main').getAnimations().forEach((a) => a.cancel());
      stage.hidden = true; document.body.style.overflow = '';
      try { history.replaceState(null, '', location.pathname + location.search); } catch { /* تجاهل */ }
    });
    snd('whoosh', false);
  });
  $('#stageNext').addEventListener('click', () => { stopT(); pick(filtered()); });

  // ---------- لوحة المفاتيح والرابط المباشر ----------
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!stage.hidden) $('#stageBack').click(); else closeSheet(); }
    if (!stage.hidden && rd.list.length && !/^(INPUT)$/.test(document.activeElement.tagName)) {
      if (e.key === 'ArrowLeft') $('#rNext').click();
      if (e.key === 'ArrowRight') $('#rPrev').click();
      if (e.key === 'Enter' && document.activeElement.tagName !== 'BUTTON') $('#rShow').click();
    }
    if (e.key === ' ' && !stage.hidden && !/^(BUTTON|INPUT)$/.test(document.activeElement.tagName)) { e.preventDefault(); goT(); }
  });

  // ---------- التشغيل ----------
  $('#stAll').textContent = ar(ALL.length);
  const nFree = ALL.filter((b) => b.g === 0).length, nScr = ALL.reduce((n, b) => n + b.R.length, 0);
  render(true);
  if (!M.reduced()) {
    M.land($('.watch'), { y: 30, scale: 0.5 });
    M.word($('.kicker'), 60); M.words($('#heroTitle')); M.word($('.lead'), 150);
    $$('.stat').forEach((el, i) => M.land(el, { delay: 190 + i * 45, y: 30, scale: 0.8, dur: 520 }));
    $$('.hero-cta .btn').forEach((el, i) => M.land(el, { delay: 300 + i * 45, y: 30, scale: 0.8, dur: 520 }));
  }
  M.countUp($('#stAll'), 0, ALL.length, ar, 900);
  M.countUp($('#stFree'), 0, nFree, ar, 900);
  M.countUp($('#stScr'), 0, nScr, ar, 900);
  if (location.hash.length > 1) {
    let name = ''; try { name = decodeURIComponent(location.hash.slice(1)); } catch { /* تجاهل */ }
    const b = byName.get(name); if (b) setTimeout(() => openSheet(b), 350);
  }
})();
