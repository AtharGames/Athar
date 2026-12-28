/* =========================================================
   سِجَال | «لكل فقرة مسرحها»
   المسرح: لون وديكور وحركة دخول وكشف لكل فقرة، على الشاشة الكبيرة والجوال بنفس اللون.
   وفي هذا الملف أيضًا ما يشترك فيه كل مسرح: آخر خمس ثوانٍ، لحظة القفل، الكشف القابل للتخطي،
   انتظار الجوال الحي بعد الإرسال، وبطاقة «نتيجتك على جوالك».
   التنسيق في stages.css، والقواعد والنقاط في games.js و app.js (هنا عرض فقط، بلا أي بيان جديد في القاعدة).

   مسرح لفقرة جديدة بسطر واحد (ألوان فقط، والباقي يُشتق منها):
     FZ_STAGES.add('lab', { c: '#0EA5E9', c2: '#FDE047' });
   وما يزيد عليه اختياري:
     c0    أغمق درجة في خلفية «ليل الساحة»        gate  حركة الدخول: up (تنطوي لفوق) split (تنفتح نصفين) slash (تنشق كالبرق)
     top   رسمة SVG تتكرر حافةً عليا للوحة           foot  مثلها للحافة السفلى
     set   (host) ← HTML الديكور خلف اللعب            snd   [ملف من sounds/، علوّه] لحظة الدخول
     pick  (d, v, c) ← وش يظهر للاعب من جوابه وهو ينتظر      crowd false لفقرة إجاباتها ثقيلة (رسم، وصف)
     aura  () ← رسمة حول شخصية اللاعب في بطاقة نتيجته
     me    (o, r) ← تخصيص بطاقة النتيجة: { st: ok|mid|no|none, title, top (لقب الأول), line, pts, unit, rank, of, stat: [اسم, قيمة], extra (HTML) }
   ولتتزامن الشاشة والجوالات: للفقرة cue(d) = كم يمضي من بداية الكشف حتى يظهر الجواب، وتنتظر ST.left(c) قبل إظهاره.
   والفقرة تنادي c.hit() لحظة ظهور الجواب، و c.place() لحظة ظهور الترتيب، فتتزامن بطاقات الجوالات مع الشاشة.
   ========================================================= */
window.FZ_STAGES = (() => {
  'use strict';
  const F = window.FZ, { $, $$, esc, ar, num, plus, FX } = F, CAST = window.FZ_CAST;
  const body = () => document.body, isHost = () => body().classList.contains('host');
  const make = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
  const uri = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}")`;
  const any = (list, seed) => list[Math.abs(seed | 0) % list.length];

  // =========================================================
  // التسجيل والتبديل
  // =========================================================
  const REG = {};
  const has = (id) => !!REG[id];
  const st = (id) => REG[id] || {};
  function add(id, o) {
    REG[id] = Object.assign({ c: '#8257E5', c2: '#FFD34D', gate: 'split' }, o);
    if (cur === id) paint(id);
  }
  let cur = null, setEl = null;
  function paint(id) {
    const s = REG[id], b = body();
    b.dataset.stage = id;
    const v = { '--st': s.c, '--st2': s.c2, '--st0': s.c0 || null, '--st-top': s.top ? uri(s.top) : null, '--st-foot': s.foot ? uri(s.foot) : null };
    Object.keys(v).forEach((k) => { if (v[k]) b.style.setProperty(k, v[k]); else b.style.removeProperty(k); });
    b.classList.toggle('st-has-top', !!s.top); b.classList.toggle('st-has-foot', !!s.foot);
    if (!setEl) { setEl = make('div', 'st-set'); const sky = $('.sky'); if (sky) sky.appendChild(setEl); }
    setEl.dataset.st = id; setEl.innerHTML = s.set ? s.set(isHost()) : '';
    bar();
  }
  // لون شريط المتصفح في الجوال يتبع المسرح
  function bar() {
    const m = $('meta[name="theme-color"]'); if (!m) return;
    if (cur) m.content = getComputedStyle(body()).getPropertyValue('--bg').trim() || m.content;
  }
  /* use(id, ph): المسرح والمرحلة (intro, play, lock, reveal, board). بلا مسرح مسجّل: الشكل العام للساحة */
  function use(id, ph = '') {
    const b = body();
    if (!has(id)) { clear(); return false; }
    b.dataset.ph = ph; if (ph !== 'play') heat(0); if (ph !== 'reveal') delete b.dataset.me;
    if (cur === id) return true;
    cur = id; paint(id); gate(REG[id]);
    return true;
  }
  function clear() {
    if (!cur) return;
    cur = null; const b = body();
    delete b.dataset.stage; delete b.dataset.ph; delete b.dataset.me; b.classList.remove('st-has-top', 'st-has-foot');
    ['--st', '--st2', '--st0', '--st-top', '--st-foot'].forEach((k) => b.style.removeProperty(k));
    if (setEl) { setEl.innerHTML = ''; delete setEl.dataset.st; }
    heat(0); F.setTheme(document.documentElement.dataset.theme);
  }
  // بوابة الدخول: غطاء بلون المسرح ونقشه ينفتح في أقل من ٠٫٦ ثانية (تحريك transform فقط حتى لا يتعثر الجوال البطيء)
  function gate(s) {
    if (F.reduced()) return;
    $$('.st-gate').forEach((x) => x.remove());
    const g = make('div', 'st-gate g-' + s.gate, '<i></i><i></i>');
    body().appendChild(g); body().classList.add('st-in');
    setTimeout(() => { g.remove(); body().classList.remove('st-in'); }, 620);
    if (s.snd) FX.play(s.snd[0], s.snd[1] || 0.7, s.snd[2] || 1);
  }

  // =========================================================
  // الكشف: خط زمني يكتمل فورًا بضغطة المقدّم
  // =========================================================
  let live = null;
  function flow(root) {
    const t = { fast: F.reduced(), subs: new Set(), alive: () => root.isConnected };
    // جدول زمني لا انتظارات متراكمة: تأخر خطوة على جهاز بطيء يُسترد من التي بعدها، فيبقى الكشف مع الجوالات
    let due = performance.now();
    const next = (ms) => { const n = performance.now(); due = Math.max(due, n - 350) + ms; return Math.max(0, due - n); };
    t.wait = (ms0) => new Promise((r) => {
      const ms = next(ms0);
      if (t.fast) { setTimeout(r, F.reduced() ? Math.min(ms, 80) : 0); return; }
      const f = () => { clearTimeout(h); t.subs.delete(f); r(); }, h = setTimeout(f, ms); t.subs.add(f);
    });
    t.tween = (ms, fn) => new Promise((r) => {
      const t0 = performance.now(), dur = Math.max(1, next(ms));
      const step = (now) => { const k = t.fast || !root.isConnected ? 1 : Math.min(1, Math.max(0, now - t0) / dur); fn(k); if (k < 1) requestAnimationFrame(step); else r(); };
      if (t.fast) { fn(1); r(); } else requestAnimationFrame(step);
    });
    t.end = () => { if (live === t) live = null; };
    t.root = root; live = t;
    return t;
  }
  // ضغطة المقدّم والكشف ماشٍ: يكتمل في لحظته. ترجع true إن كان فيه ما يُتخطى
  function skip() {
    const t = live; if (!t || t.fast || !t.root.isConnected) return false;
    t.fast = true; t.root.classList.add('st-now'); [...t.subs].forEach((f) => f());
    return true;
  }
  // الباقي على لحظة ظهور الجواب، وهي وقت واحد للشاشة والجوالات (S.at في مرحلة الكشف)
  const left = (c, before = 0) => (c.cue ? Math.max(0, c.cue() - before) : 0);
  // انتظار لحظة الجواب. مع «تقليل الحركة» لا يُختصر على الجوال: هو انتظار للشاشة لا حركة
  const until = (c, before = 0) => { const ms = left(c, before); return live && !(c.me && F.reduced()) ? live.wait(ms) : new Promise((r) => setTimeout(r, ms)); };
  const busy = () => !!(live && !live.fast && live.root.isConnected);

  // =========================================================
  // آخر خمس ثوانٍ، ولحظة القفل
  // =========================================================
  let hot = null;
  function heat(n) {
    if (!n) { if (hot) { hot.remove(); hot = null; } return; }
    if (!hot) { hot = make('i', 'st-hot'); body().appendChild(hot); }
    hot.style.setProperty('--o', (0.35 + (5 - n) * 0.16).toFixed(2));
    hot.classList.remove('on'); void hot.offsetWidth; hot.classList.add('on');
  }
  // نبضة لكل ثانية من آخر خمس: طقة، ومعها دقة قلب في آخر ثلاث (على الشاشة)، واهتزاز خفيف لمن ما أرسل (في الجوال)
  function beat(n, { waiting = false } = {}) {
    if (!cur) return;
    heat(n);
    if (isHost()) { if (n <= 3) FX.play('heart', 0.6, 1 + (3 - n) * 0.14); } else if (!waiting) F.vibrate(n <= 3 ? 26 : 14);
  }
  // القفل: كلمة تُختم على اللوحة ثم صمت قصير
  function hush(el, word) {
    heat(0);
    if (!el || $('.st-hush', el)) return;
    el.appendChild(make('div', 'st-hush', `<b>${esc(word)}</b>`));
    FX.play('k-stamp', 0.85, 0.9);
  }


  // =========================================================
  // الجوال: انتظار حي بعد الإرسال (وصلت؟ كم أرسلوا؟ وشخصيتك متحمسة)
  // =========================================================
  const SAY = {
    sent: ['وصلت! ننتظر الباقين', 'خلاص، انقفلت', 'تم! وبكذا سبقت', 'وصلت، الله يوفقك'],
    team: ['القائد أرسلها!', 'أرسلها قائدكم، يارب صح'],
    look: ['عيونكم على الشاشة…', 'لحظة الحقيقة…'],
    late: ['خلص الوقت!'],
    first: ['محد سبقك!', 'ضربة معلّم!', 'كفو والله!'],
    ok: ['كفو! جوابك صح', 'يا سلام عليك!', 'ايش الفن دا!', 'هذا الشغل!'],
    no: ['معليش، الجايات أكثر', 'الجاية لك إن شاء الله', 'عوّضها بالجولة الجاية', 'ركّز بالجاية وتضبط'],
    none: ['الوقت سبقك هالمرة', 'الجاية ارسل بدري', 'معليش، الجايات أكثر']
  };
  /* o: { id, d, v, c, me, P, arrived, team (أرسلها القائد), lock, late, who (المطلوبون), got (من أرسل), seed } */
  function waiting(el, o) {
    body().dataset.ph = o.lock ? 'lock' : 'sent';
    const s = st(o.id), pick = s.pick && o.v != null ? s.pick(o.d, o.v, o) : '';
    const old = $('.st-wait', el), keep = !!old;
    const title = o.late ? any(SAY.late, 0) : o.lock ? any(SAY.look, o.seed) : o.team ? any(SAY.team, o.seed) : o.arrived ? any(SAY.sent, o.seed) : 'يوصل الحين…';
    el.innerHTML = `<div class="st-wait ${keep ? 'still' : ''} ${o.lock ? 'lock' : ''}"><div class="sw-me"><i></i><i></i>${CAST.of(o.me.pid, o.late ? 3 : o.lock ? 4 : 2, 'big')}</div>
      <h3 class="sw-t" aria-live="polite">${esc(title)}</h3>
      ${pick ? `<div class="sw-pick"><small>${o.team ? 'جواب فريقك' : 'جوابك'}</small><b>${pick}</b></div>` : ''}
      <div class="sw-crowd" ${s.crowd === false || !o.who || !o.who.length ? 'hidden' : ''}><p><b class="sw-n"></b> <span class="sw-of"></span></p><div class="sw-avs">${(o.who || []).slice(0, 24).map((pid) => `<span class="sw-av" data-p="${esc(pid)}" style="--tc:${o.tc ? o.tc(pid) : F.pcolor(pid)}">${CAST.of(pid, 1)}</span>`).join('')}</div></div></div>`;
    crowd(el, o.got || [], o.who || []);
  }
  function crowd(el, got, who) {
    const n = $('.sw-n', el); if (!n) return;
    const k = who.filter((p) => got.includes(p)).length;
    n.textContent = ar(k); $('.sw-of', el).textContent = `من ${ar(who.length)} ${who.length > 0 && k >= who.length ? 'أرسلوا… الكل جاهز!' : 'أرسلوا'}`;
    $$('.sw-av', el).forEach((a) => { if (got.includes(a.dataset.p) && !a.classList.contains('in')) { a.classList.add('in'); a.firstElementChild.outerHTML = CAST.of(a.dataset.p, 0); } });
  }

  // =========================================================
  // «نتيجتك على جوالك»: بطاقة ملء الشاشة تنقلب لحظة ظهور الجواب على الشاشة الكبيرة
  // =========================================================
  const secs = (ms) => ar((Math.max(0, ms) / 1000).toFixed(2)).replace('.', '٫');
  // النتيجة من rev كما هو: الفقرات الفردية (pp, tm, picks) وفقرات الفريق (tp, ans)
  function mine({ rev, m, d }) {
    const A = rev.ans && !rev.picks ? rev.ans : null, u = m.unit, pid = m.pid;
    const sent = A ? !!A[u] : rev.picks ? rev.picks[pid] !== undefined : (rev.pp || {})[pid] !== undefined;
    const P0 = A ? Object.fromEntries(Object.keys(A).map((k) => [k, A[k].pts != null ? A[k].pts : A[k].p != null ? A[k].p : A[k].ok != null ? (A[k].ok ? 100 + (A[k].fast ? 20 : 0) : 0) : (rev.tp && rev.tp[k]) || (rev.pp && rev.pp[k]) || 0])) : (rev.pp || {});
    const key = A ? u : pid, pts = P0[key] || 0, t = (k) => (A ? (A[k] && A[k].t) || 0 : (rev.tm || {})[k] || 0);
    const order = Object.keys(P0).filter((k) => P0[k] > 0).sort((a, b) => P0[b] - P0[a] || t(a) - t(b));
    const n = rev.n || Object.keys(P0).length;
    return { st: !sent ? 'none' : pts > 0 ? 'ok' : 'no', pts, rank: pts > 0 ? 1 + order.filter((k) => P0[k] > pts).length : 0, tie: order.filter((k) => P0[k] === pts).length > 1, of: n, right: rev.right != null ? rev.right : order.length, stat: rev.tm && rev.tm[pid] != null ? ['سرعتك', secs(rev.tm[pid]) + ' <small>ث</small>'] : null };
  }
  const HEAD = { ok: 'صح!', mid: 'قريب!', no: 'مو هي', none: 'ما وصل جوابك' };
  /* card(el, o): o = { id, d, rev, m, P, T, bank, seed } ← { hit, place, settle } */
  function card(el, o) {
    const s = st(o.id), r = mine(o); if (s.me) Object.assign(r, s.me(o, r) || {});
    const seed = o.seed || 0, first = r.rank === 1 && r.of > 1 && !r.tie, line = r.line || any(SAY[r.st === 'ok' ? (first ? 'first' : 'ok') : r.st] || SAY.ok, seed);
    const mood = { ok: 0, mid: 1, no: 3, none: 3 }[r.st];
    el.dataset.r = 'wait';
    const v = o.rev.ans && !o.rev.picks ? (o.rev.ans[o.m.unit] || {}).v : (o.rev.picks || {})[o.m.pid], pick = s.pick && v != null ? s.pick(o.d, v, o) : '';
    el.innerHTML = `<i class="me-flood"></i><div class="me-top"><div class="me-art">${s.aura ? s.aura() : '<i></i><i></i>'}${CAST.of(o.m.pid, 4, 'big')}</div><h2 class="me-t">${esc(any(SAY.look, seed))}</h2><p class="me-l"></p>${pick ? `<div class="sw-pick me-w"><small>${o.m.ind || o.rev.picks ? 'جوابك' : 'جواب فريقك'}</small><b>${pick}</b></div>` : ''}</div>
      <div class="me-p"><b>${plus(0)}</b><small></small></div><div class="me-s"></div><div class="me-x"></div><div class="me-team"></div>
      <button type="button" class="me-more">تفاصيل الجولة</button>`;
    $('.me-more', el).addEventListener('click', () => { const x = el.nextElementSibling; if (x) x.scrollIntoView({ behavior: F.reduced() ? 'auto' : 'smooth', block: 'start' }); });
    let shown = false, placed = false;
    const hit = () => {
      if (shown || !el.isConnected) return; shown = true;
      el.dataset.r = r.st; body().dataset.me = r.st;
      $('.me-art .av', el).outerHTML = CAST.of(o.m.pid, mood, 'big');
      $('.me-t', el).textContent = r.title || HEAD[r.st]; $('.me-l', el).textContent = line;
      const pb = $('.me-p b', el); $('.me-p small', el).textContent = r.unit || (o.bank && r.pts ? 'تنصب في الحصالة' : 'نقطة');
      count(pb, r.pts, 720);
      $('.me-s', el).innerHTML = (r.stat ? `<div><small>${r.stat[0]}</small><b>${r.stat[1]}</b></div>` : '') + `<div class="me-r"><small>${r.rank ? 'ترتيبك' : ({ mines: 'صمدوا', krasi: 'جلسوا', tar: 'كسبوا نقاط', habl: 'كسبوا نقاط' })[o.id] || 'أصابوا'}</small><b>…</b></div>`;
      $('.me-x', el).innerHTML = r.extra || '';
      if (r.st === 'ok') { FX.right(); F.vibrate([35, 45, 70]); } else if (r.st === 'mid') { FX.pop(700); F.vibrate(45); } else if (r.st === 'no') { FX.play('k-card', 0.5, 0.8); F.vibrate(45); }
    };
    const place = () => {
      if (placed || !el.isConnected) return; if (!shown) hit(); placed = true;
      const b = $('.me-r b', el); if (!b) return;
      b.innerHTML = r.rank ? `${ar(r.rank)} <small>من ${ar(r.of)}</small>` : `${ar(r.right || 0)} <small>من ${ar(r.of || 0)}</small>`;
      b.parentElement.classList.add('on');
      if (first && r.st === 'ok') { el.classList.add('first'); $('.me-t', el).textContent = r.top || 'الأول!'; F.confetti($('#confetti'), { count: 90, y: 0.3 }); F.vibrate([40, 40, 40, 40, 120]); }
    };
    // بعد الحصالة (في الفرق): وش كسب الفريق فعلًا
    const fin = () => {
      place(); if (!el.isConnected) return;
      const t = o.rev.tp && o.rev.tp[o.m.team];
      if (!o.m.ind) $('.me-team', el).innerHTML = `<span style="--tc:${o.m.color}">${esc(o.m.teamName)} <b>${plus(t || 0)}</b></span>`;
    };
    return { hit, place, settle: fin, r };
  }
  function count(node, to, ms) {
    if (!to) { node.textContent = 'صفر'; return; } // الرقم ٠ وحده يبان نقطة ضائعة على الجوال
    if (F.reduced()) { node.innerHTML = plus(to); return; }
    const t0 = performance.now();
    const step = (now) => { if (!node.isConnected) return; const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(2, -10 * k); node.innerHTML = plus(Math.round(to * (k >= 1 ? 1 : e))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); setTimeout(() => { if (node.isConnected) node.innerHTML = plus(to); }, ms + 90);
  }

  // =========================================================
  // حركات الكشف المميزة (على الشاشة الكبيرة)
  // =========================================================
  const layer = () => { let l = $('.st-fx'); if (!l) { l = make('div', 'st-fx'); body().appendChild(l); } return l; };
  const mid = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; };
  // سهم يطير من طرف الشاشة ويصيب الخانة
  async function shoot(cell, t) {
    if (t.fast) return;
    const [x, y, r] = mid(cell), w = Math.max(120, r.width * 1.25), a = make('div', 'st-arrow', window.FZ_STAGES.art.arrow);
    a.style.width = w + 'px'; layer().appendChild(a); FX.play('s-bow', 0.8);
    const h = w * 40 / 248, end = `translate(${x - w}px,${y - h / 2}px) rotate(168deg)`, from = `translate(${window.innerWidth + 40}px,${y - h / 2 - 150}px) rotate(168deg)`;
    const an = a.animate([{ transform: from }, { transform: end }], { duration: 250, easing: 'cubic-bezier(.45,0,.8,.5)', fill: 'both' });
    await Promise.race([an.finished.catch(() => {}), t.wait(250)]);
    a.remove(); if (t.fast) return;
    cell.insertAdjacentHTML('beforeend', `<span class="st-stuck">${window.FZ_STAGES.art.arrow}</span>`);
  }
  // برق يضرب الخيار الصحيح
  async function strike(opt, box, t) {
    if (t.fast) return;
    const [x, y] = mid(opt), top = box.getBoundingClientRect().top - 30, H = y - top, pts = [[x + H * 0.34, top]];
    [0.24, 0.4, 0.62, 0.8].forEach((k, i) => pts.push([x + H * 0.34 * (1 - k) + (i % 2 ? 1 : -1) * Math.min(46, H * 0.13), top + H * k])); pts.push([x, y]);
    const p = pts.map((q) => q.map(Math.round).join(' ')).join('L');
    const l = make('div', 'st-bolt', `<svg width="${window.innerWidth}" height="${window.innerHeight}"><path class="g" d="M${p}"/><path d="M${p}"/></svg><i></i>`);
    layer().appendChild(l); FX.play('s-spark', 0.9); FX.play('hit', 0.6, 1, 0.06);
    setTimeout(() => l.remove(), 520);
    await t.wait(110);
  }
  /* لوحة الأسرع: rows = [{ pid, n, tag, c, ms, pts }]، والأسرع فوق. في حلبة البرق الشخصيات تتسابق على مسارات */
  async function race(el, rows, sum, t) {
    if (!rows.length) { el.innerHTML = `<div class="rc-none"><b>ما أحد جابها!</b><span>${sum}</span></div>`; FX.wrong(); await t.wait(500); return; }
    const best = rows[0].ms, slow = rows[rows.length - 1].ms;
    el.innerHTML = `<div class="st-race">${rows.map((r, i) => `<div class="rc-row ${i ? '' : 'first'}" style="--tc:${r.c};--i:${i};--x:${(0.4 + 0.6 * Math.min(1, (best + 120) / (r.ms + 120))).toFixed(3)}"><i>${ar(i + 1)}</i><span class="rc-lane"><span class="rc-run">${CAST.of(r.pid, i ? 1 : 0)}</span></span><span class="rc-n"><b>${esc(r.n)}</b>${r.tag || ''}</span><em>${secs(r.ms)} <small>ث</small></em><strong>${plus(r.pts)}</strong></div>`).join('')}</div><p class="rc-sum">${sum}</p>`;
    const list = $('.st-race', el); void list.offsetWidth; list.classList.add('go');
    FX.play('whoosh', 0.55); await t.wait(slow ? 620 : 300);
    list.classList.add('end'); FX.whistle && FX.whistle(); FX.clap(5);
  }
  // نتيجة الفقرة: لافتة البطل تُختم فوق مطبانه، والديكور يقفز معها
  function cheer(el, list) {
    if (!cur || !el || !list.length) return;
    const names = list.slice(0, 3).map((u) => `<b style="--tc:${u.c}">${esc(u.n)}</b>`).join(' ');
    el.appendChild(make('div', 'st-champ', `<small>${list.length > 1 ? 'تعادل على الفقرة' : 'بطل الفقرة'}</small>${names}`));
    body().classList.add('st-jump'); setTimeout(() => body().classList.remove('st-jump'), 900);
    const cv = $('#confetti'); F.confetti(cv, { count: 170, x: 0.5, y: 0.4 }); FX.play('stamp', 0.8);
    if (window.AtharSound && window.AtharSound.cheer) window.AtharSound.cheer(0.1, 0.4, 1.5);
  }
  const MUTE = new Proxy({}, { get: () => () => {} });

  // =========================================================
  // نص يملأ مكانه: أكبر حجم يسعه الصندوق بين حدّين (بالـrem)
  // =========================================================
  // المجموعة كلها بحجم واحد، والقياس دفعة واحدة لكل محاولة (٦ محاولات على الأكثر) حتى لا يتعثر الجوال البطيء
  function fit(els, boxSel, min, max) {
    const G = els.map((el) => { const box = el.closest(boxSel); if (!box || !el.offsetParent) return null; const cs = getComputedStyle(box); return { el, box, pad: parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), wide: parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight), gap: parseFloat(cs.rowGap) || 0, row: cs.flexDirection === 'row' && cs.display.includes('flex') }; }).filter(Boolean);
    if (!G.length) return;
    const tall = (g) => (g.row ? g.el.offsetHeight : [...g.box.children].reduce((h, x) => h + (x.classList.contains('mo-rip') || x.classList.contains('st-hush') ? 0 : x.offsetHeight + g.gap), -g.gap));
    const set = (v) => G.forEach((g) => { g.el.style.fontSize = v.toFixed(2) + 'rem'; });
    const ok = () => G.every((g) => tall(g) <= g.box.clientHeight - g.pad + 1 && g.el.scrollWidth <= (g.row ? g.el.clientWidth : g.box.clientWidth - g.wide) + 1);
    let lo = min, hi = max; set(hi); if (ok()) return;
    for (let k = 0; k < 4; k++) { const m = (lo + hi) / 2; set(m); if (ok()) lo = m; else hi = m; }
    set(lo);
  }
  // [النص، صندوقه، أصغر، أكبر] لكل مسرح: يُعاد مع تغيّر الشاشة أو وصول الخط
  const FITS = [];
  const fitAll = () => { if (cur) FITS.forEach(([sel, box, a, b, on]) => { if (!on || on.split(' ').includes(cur)) fit($$(sel), box, a, b); }); };
  let fitT = 0; const refit = () => { cancelAnimationFrame(fitT); fitT = requestAnimationFrame(fitAll); };
  window.addEventListener('resize', refit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);

  return { add, has, st, use, clear, flow, skip, left, until, busy, beat, heat, hush, fit, FITS, fitAll, refit, waiting, crowd, card, shoot, strike, race, cheer, secs, MUTE, make, any, get id() { return cur; }, ids: () => Object.keys(REG) };
})();

// =========================================================
// المسارح الثلاثة الأولى: السوق، ميدان الرماية، حلبة البرق
// رسوم أصلية بالكود، بلا وجوه
// =========================================================
(() => {
  'use strict';
  const ST = window.FZ_STAGES, svg = (vb, b, cls = '') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${b}</svg>`;
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

  // ---------- قطع يعاد استعمالها في الديكور والكشف وبطاقة الجوال ----------
  const tag = (t = '؟', c = '#FFC94A', ink = '#3A1408') => svg('0 0 72 128', `<path d="M36 0v40" stroke="#E9D3A6" stroke-width="3" stroke-linecap="round"/><path d="M36 30 62 54v62a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V54z" fill="${c}"/><path d="M36 30 62 54v8L36 39 10 62v-8z" fill="#fff" opacity=".28"/><circle cx="36" cy="50" r="6" fill="#2A0A10"/><text x="36" y="104" font-size="40" font-weight="700" text-anchor="middle" fill="${ink}">${t}</text>`, 'sp-tag');
  const arrow = `<path d="M8 20h196" stroke="#7A4A22" stroke-width="7" stroke-linecap="round"/><path d="M8 18h196" stroke="#C98F4E" stroke-width="2.4" stroke-linecap="round"/><path d="M200 6 244 20l-44 14 8-14z" fill="#DDE6EA"/><path d="M200 6 244 20h-36z" fill="#fff"/><path d="M4 4h34l14 14H20zM4 36h34l14-14H20z" fill="#F25C54"/><path d="M22 4h16l14 14H38zM22 36h16l14-14H38z" fill="#fff"/>`;
  const bolt = (c = '#FFE14D', d = '#E8A90C') => `<path d="M126 4 18 190h78L52 372 226 132h-92L196 4z" fill="${d}"/><path d="M112 0 4 186h78L38 368 212 128h-92L182 0z" fill="${c}"/><path d="M118 10 26 172" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>`;
  const RINGS = [['#F7EFDD', 100], ['#12796E', 82], ['#F7EFDD', 64], ['#F25C54', 46], ['#FFD23F', 26]];
  const target = (r = RINGS) => r.map(([c, k]) => `<circle cx="100" cy="100" r="${k}" fill="${c}"/>`).join('') + '<circle cx="100" cy="100" r="6" fill="#7A2A12"/>';
  Object.assign(ST, { art: { tag, arrow: svg('0 0 248 40', arrow, 'sa-arrow'), bolt: (c, d) => svg('0 0 230 372', bolt(c, d), 'sq-bolt'), target: (r) => svg('0 0 200 200', target(r), 'sr-target') } });

  // ---------- كم السعر؟: دكان في السوق ----------
  const { num, esc, ar, plus } = window.FZ;
  const awn = `<svg viewBox="0 0 88 78" width="88" height="78" preserveAspectRatio="none"><path d="M0 8h44v48a22 22 0 0 1-44 0z" fill="#D93B33"/><path d="M44 8h44v48a22 22 0 0 1-44 0z" fill="#FFF1D6"/><path d="M0 55h88" stroke="#3A0D10" stroke-opacity=".25" stroke-width="3"/><path d="M0 10h88v7H0z" fill="#3A0D10" opacity=".2"/><path d="M0 0h88v11H0z" fill="#7A4321"/><path d="M0 0h88v4H0z" fill="#B5743F"/></svg>`;
  const wood = `<svg viewBox="0 0 240 34" width="240" height="34" preserveAspectRatio="none"><path d="M0 0h240v34H0z" fill="#8A4F28"/><path d="M0 0h240v8H0z" fill="#C08049"/><path d="M0 17q60-7 120 0t120 0M0 26q40 5 90 0t150 1" stroke="#6E3B1A" stroke-width="2.4" fill="none" opacity=".7"/><path d="M178 8v26" stroke="#5A2E16" stroke-width="3"/></svg>`;
  const sack = (x, y, k, heap, dk) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M8 118Q-6 52 20 36h80q26 16 12 82-52 18-104 0z" fill="#C99A5C"/><path d="M8 118Q-6 52 20 36h18Q16 60 26 122z" fill="#A97B41"/><path d="M22 38Q58-20 98 38q-38 14-76 0z" fill="${heap}"/><path d="M34 34Q46 14 58 9 52 20 50 39z" fill="#fff" opacity=".22"/><path d="M14 38q46 18 92 0l4 12q-50 18-100 0z" fill="#E8C88D"/><path d="M44 78h32v22H44z" fill="${dk}"/><path d="M50 86h20M50 93h13" stroke="#FFF1D6" stroke-width="3" stroke-linecap="round"/></g>`;
  ST.add('price', {
    name: 'السوق', c: '#C9382F', c2: '#FFD9A0', c0: '#1B0A0E', gate: 'up', snd: ['s-awning', 0.8], top: awn, foot: wood,
    set: () => `<b class="sp-wall"></b><b class="sp-sacks">${svg('0 0 340 190', sack(0, 44, 1.05, '#F0A92B', '#7A2A1B') + sack(212, 56, 0.98, '#D9502B', '#4E5B2A') + sack(104, 62, 1.02, '#8C5A2E', '#7A2A1B'))}</b>`,
    aura: () => `<i class="ma-t a">${tag('؟')}</i><i class="ma-t b">${tag('؟', '#FFF1D6')}</i>`,
    pick: (d, v) => `${num(+v)} <small>${esc(d.u || 'ريال')}</small>`,
    // القرب هو النتيجة: عنوان بالنطاق، والفرق بالنسبة، وشريط فيه مكان تخمينك
    me: ({ d, rev, m }) => {
      const G = window.FZ_GAMES.GAMES.price, A = rev.ans || {}, a = A[m.unit], u = `<small>${esc(d.u || 'ريال')}</small>`;
      const box = (list) => `<div class="me-cmp">${list.map(([k, v]) => `<div><small>${k}</small><b>${num(v)} ${u}</b></div>`).join('')}</div>`;
      if (!a) return { extra: box([['السعر', rev.k]]) };
      const near = Object.keys(A).sort((x, y) => Math.abs(A[x].se) - Math.abs(A[y].se) || A[x].t - A[y].t);
      const T = { ex: ['بالضبط!', 'كأنك صاحب المحل'], r: ['قريب جدًا!', 'عينك على السوق'], y: ['قريب!', 'باقي لمسة وتضبط'], g: ['في المدى', 'الجاية قرّب أكثر'], o: ['بعيد هالمرة', 'معليش، الجايات أكثر'] }[a.b];
      return { st: a.pts >= 90 ? 'ok' : a.pts > 0 ? 'mid' : 'no', title: T[0], line: T[1], top: a.b === 'ex' ? 'بالضبط!' : 'الأقرب!', rank: near.indexOf(m.unit) + 1, of: near.length, stat: ['الفرق', G.diff(a.se)], extra: box([[m.ind ? 'تخمينك' : 'تخمينكم', a.v], ['السعر', rev.k]]) + G.gauge(d, a.se) };
    }
  });

  const right = (h) => `<div class="me-ans"><small>الصحيح</small>${h}</div>`;
  const cellOf = (d, v) => { const g = window.FZ_SCENE.reflex(d.s); return `<span class="rx-cell rx-pick ${g.mode === 'count' ? 'rx-opt' : ''}">${window.FZ_SCENE.reflexCell(g.cells[+v] || {})}</span>`; };

  // ---------- سرعة البديهة: ميدان الرماية ----------
  ST.add('reflex', {
    name: 'ميدان الرماية', c: '#0F9C8D', c2: '#FFD23F', c0: '#04211F', gate: 'split', snd: ['s-thunk', 0.8, 0.9],
    set: () => `<b class="sr-far"></b><b class="sr-big">${ST.art.target()}<i>${ST.art.arrow}</i></b>`,
    aura: () => `<i class="ma-g">${ST.art.target()}</i><i class="ma-a">${ST.art.arrow}</i>`,
    pick: (d, v) => cellOf(d, v),
    me: ({ d, rev }, r) => ({ top: 'الأسرع!', extra: r.st === 'ok' ? '' : right(cellOf(d, (rev.k || {}).ans)) })
  });

  // ---------- أسئلة السرعة: حلبة البرق ----------
  const flag = `<svg viewBox="0 0 48 24" width="48" height="24"><path d="M0 0h48v24H0z" fill="#0A1034"/><path d="M0 0h12v12H0zM24 0h12v12H24zM12 12h12v12H12zM36 12h12v12H36z" fill="#F4F7FF"/></svg>`;
  ST.add('quick', {
    name: 'حلبة البرق', c: '#2B62F6', c2: '#FFE14D', c0: '#060B2B', gate: 'slash', snd: ['s-spark', 0.7], foot: flag,
    set: () => `<b class="sq-bands"></b><b class="sq-b1">${ST.art.bolt()}</b>`,
    aura: () => `<i class="ma-b a">${ST.art.bolt()}</i><i class="ma-b b">${ST.art.bolt()}</i>`,
    pick: (d, v) => esc((d.o || [])[+v] || ''),
    me: ({ d, rev }, r) => ({ top: 'الأسرع!', extra: r.st === 'ok' ? '' : right(`<b>${esc((d.o || [])[(rev.k || {}).correct] || '')}</b>`) })
  });

  // ---------- عين الصقر: قمة ومنظار ----------
  const mc = (d) => d.opts || d.o || [];
  const pickOpt = (d, v) => esc(mc(d)[+v] || '');
  const mcMe = (top) => (o, r) => { const a = (o.rev.ans || {})[o.m.unit]; return { top, stat: a && a.fast ? ['الأسرع', plus(20)] : null, extra: r.st === 'ok' ? '' : right(`<b>${esc(mc(o.d)[o.rev.k] || '')}</b>`) }; };
  const peaks = svg('0 0 1280 420', '<path d="M0 420V250l120-90 90 70 150-170 130 150 90-60 140 130 160-190 170 170 120-90 210 160v90z" fill="var(--st)" opacity=".35"/><path d="M360 60l50 58-34 16-22-14-30 20z" fill="#fff" opacity=".5"/><path d="M0 420V330l170-80 150 90 190-120 180 110 200-90 210 100 180-70v150z" fill="var(--st0,#04202C)" opacity=".75"/>');
  const bino = svg('0 0 240 200', '<path d="M84 34h72v40H84z" fill="#22424F"/><path d="M28 60q0-26 26-26h22q26 0 26 26l10 70H14z" fill="#2F5A6B"/><path d="M138 60q0-26 26-26h22q26 0 26 26l14 70h-88z" fill="#2F5A6B"/><circle cx="62" cy="136" r="52" fill="#1B3440"/><circle cx="178" cy="136" r="52" fill="#1B3440"/><circle cx="62" cy="136" r="38" fill="#7FD6F5"/><circle cx="178" cy="136" r="38" fill="#7FD6F5"/><path d="M40 128a24 24 0 0 1 22-20M156 128a24 24 0 0 1 22-20" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M52 34V18h28v16M160 34V18h28v16" fill="#1B3440"/>');
  ST.add('hawk', {
    name: 'القمة', c: '#1590C4', c2: '#FFE2A0', c0: '#04202C', gate: 'vsplit', snd: ['k-lid', 0.9],
    set: () => `<b class="sh-peaks">${peaks.replace('<svg ', '<svg preserveAspectRatio="xMidYMax slice" ')}</b><b class="sh-bino">${bino}</b>`, aura: () => '<i class="ma-lens"></i>', pick: pickOpt, me: mcMe('الأسرع!')
  });

  // ---------- وش في اللقطة؟: شريط فيلم ----------
  const perf = '<svg viewBox="0 0 40 30" width="40" height="30"><path d="M0 0h40v30H0z" fill="#120620"/><rect x="9" y="6" width="22" height="18" rx="5" fill="#F3E3FF" opacity=".85"/></svg>';
  const roll = svg('0 0 200 200', '<circle cx="100" cy="100" r="92" fill="#2A1440"/><circle cx="100" cy="100" r="92" fill="none" stroke="#C99BF5" stroke-width="8"/><g fill="#C99BF5"><circle cx="100" cy="48" r="21"/><circle cx="149" cy="84" r="21"/><circle cx="130" cy="142" r="21"/><circle cx="70" cy="142" r="21"/><circle cx="51" cy="84" r="21"/></g><circle cx="100" cy="100" r="12" fill="#FFD9F2"/>');
  ST.add('snap', {
    name: 'شريط الفيلم', c: '#8B3AD9', c2: '#F4C6FF', c0: '#120620', gate: 'side', snd: ['k-page', 0.9], foot: perf,
    set: () => `<b class="sf-roll">${roll}</b><b class="sf-roll two">${roll}</b><b class="sf-strip"></b>`, aura: () => `<i class="ma-reel">${roll}</i>`, pick: pickOpt,
    me: (o, r) => { const a = (o.rev.ans || {})[o.m.unit], b = mcMe('أول من عرفها!')(o, r); if (a && a.ok) b.stat = ['المكشوف', `${ar(a.n)} <small>من ٢٤</small>`]; return b; }
  });

  // ---------- تحدي الرسم: مرسم وصبغ يسيل ----------
  const drip = '<svg viewBox="0 0 176 78" width="176" height="78" preserveAspectRatio="none"><path d="M0 0h44v40a9 9 0 0 1-18 0v-6a6 6 0 0 0-12 0v24a7 7 0 0 1-14 0z" fill="#FFC94A"/><path d="M44 0h44v30a8 8 0 0 0-16 0v34a8 8 0 0 1-16 0V34a6 6 0 0 0-12 0z" fill="#3CC48A"/><path d="M88 0h44v52a8 8 0 0 1-16 0V32a6 6 0 0 0-12 0v12a8 8 0 0 1-16 0z" fill="#5CC2F5"/><path d="M132 0h44v36a7 7 0 0 0-14 0v30a8 8 0 0 1-16 0V32a7 7 0 0 0-14 0z" fill="#F25C54"/><path d="M0 0h176v10H0z" fill="#fff" opacity=".25"/></svg>';
  const pots = svg('0 0 240 210', '<path d="M88 92 60 10l14-6 34 86z" fill="#C98F4E"/><path d="M56 14 48-14q16-6 22 14z" fill="#5CC2F5"/><path d="M112 92 118 0h15l-2 92z" fill="#E3B667"/><path d="M117 4q-4-24 9-34 12 12 8 34z" fill="#F25C54"/><path d="M142 92l36-78 13 7-32 74z" fill="#C98F4E"/><path d="M177 18q4-22 22-26 2 18-9 33z" fill="#FFC94A"/><path d="M68 84h110l-12 118H80z" fill="#F6E7D4"/><path d="M66 78h114v18H66z" fill="#fff"/><path d="M80 130h88v30H78z" fill="#D9417E"/><circle cx="34" cy="186" r="20" fill="#3CC48A"/><circle cx="208" cy="190" r="16" fill="#5CC2F5"/>');
  const pic = (v) => (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v) ? `<img class="sw-pic" src="${v}" alt="رسمتك">` : '');
  ST.add('draw', {
    name: 'المرسم', c: '#D9417E', c2: '#FFE3C2', c0: '#1F0714', gate: 'up', snd: ['k-pencil', 0.9], top: drip, crowd: false,
    set: () => `<b class="sd-pots">${pots}</b>`, aura: () => '<i class="ma-blot"></i>', pick: (d, v) => pic(v),
    me: ({ rev, m, P }, r) => {
      const S = rev.sim || {}, id = S[m.pid] != null ? m.pid : Object.keys(S).find((p) => P[p] && String(P[p].t) === m.team), own = id === m.pid; if (!id) return m.ind ? {} : { title: 'ما وصلت رسمة' };
      const v = S[id], T = v >= 65 ? ['لوحة فنان!', 'طلعت قريبة من الأصل'] : v >= 40 ? ['قريبة!', 'الفكرة واضحة، والجاية أدق'] : ['فن تجريدي!', 'الوقت ظلمك، عوّضها'];
      return { st: v >= 65 || (rev.rank || {})[id] === 0 ? 'ok' : v >= 40 ? 'mid' : 'no', pts: (rev.pp || {})[id] || 0, title: T[0], line: own ? T[1] : `رسّامكم ${P[id].n}`, top: 'أحسن رسمة!', rank: ((rev.rank || {})[id] || 0) + 1, of: Object.keys(S).length, tie: false, stat: ['التشابه', `${ar(v)}٪`] };
    }
  });

  // ---------- أدق وصف: دفتر ملاحظات ----------
  const spiral = '<svg viewBox="0 0 40 44" width="40" height="44" preserveAspectRatio="none"><path d="M0 22h40v22H0z" fill="#F7F4DC" opacity=".16"/><circle cx="20" cy="31" r="6" fill="#0F1A08"/><path d="M20 31V12a7 7 0 0 1 9-6" stroke="#E8EFD6" stroke-width="5" fill="none" stroke-linecap="round"/></svg>';
  const pencil = svg('0 0 240 200', '<path d="M8 40h150v150H8z" fill="#F7F4DC"/><path d="M8 40h150v20H8z" fill="#C7DB9A"/><path d="M26 84h112M26 106h112M26 128h84M26 150h98" stroke="#7FA04A" stroke-width="6" stroke-linecap="round"/><g transform="rotate(38 170 90)"><path d="M156-6h30v132l-15 32-15-32z" fill="#FFC94A"/><path d="M166-6h10v132h-10z" fill="#E59A1C"/><path d="M156 126h30l-15 32z" fill="#F6E7D4"/><path d="M165 145h12l-6 13z" fill="#2B2F3A"/><path d="M156-26h30v20h-30z" fill="#F07DB6"/></g>');
  ST.add('describe', {
    name: 'دفتر الملاحظات', c: '#5F8E22', c2: '#EEF3C4', c0: '#0F1A08', gate: 'side', snd: ['k-page', 0.9], top: spiral, crowd: false,
    set: () => `<b class="sw-lines"></b><b class="sw-pad">${pencil}</b>`, aura: () => '<i class="ma-note"></i>',
    pick: (d, v) => esc(String(v).slice(0, 70)) + (String(v).length > 70 ? '…' : ''),
    me: ({ rev, m }, r) => {
      const v = (rev.sc || {})[m.pid]; if (v == null) return {};
      const h = (rev.hits || {})[m.pid] || [], n = Object.values(rev.sc).filter((x) => x > v).length + 1;
      const T = v >= 65 ? ['عينك كاميرا!', 'ما فاتك شي'] : v >= 35 ? ['وصف حلو!', 'زد التفاصيل وتفوز'] : ['بغيت أكثر!', 'العدد واللون والمكان كلها تنحسب'];
      return { st: v >= 65 || (n === 1 && v >= 20) ? 'ok' : v >= 35 ? 'mid' : 'no', title: T[0], line: n === 1 && v < 65 ? 'ما أحد سبقك بالدقة' : T[1], top: 'أدق وصف!', rank: n, of: Object.keys(rev.sc).length, stat: ['الدقة', `${ar(v)} <small>من ١٠٠</small>`], extra: h.length ? `<div class="me-hits"><small>أصبت:</small>${h.slice(0, 7).map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : '' };
    }
  });

  // ---------- ثبّت الدبوس: طاولة خرائط وبوصلة ----------
  const rose = svg('0 0 200 200', '<circle cx="100" cy="100" r="96" fill="#C8973F"/><circle cx="100" cy="100" r="82" fill="#F8EBCB"/><circle cx="100" cy="100" r="82" fill="none" stroke="#8A5F1E" stroke-width="4"/><path d="M100 24v14M100 162v14M24 100h14M162 100h14M46 46l10 10M144 144l10 10M46 154l10-10M144 56l10-10" stroke="#8A5F1E" stroke-width="6" stroke-linecap="round"/><g class="needle"><path d="M100 34l16 66H84z" fill="#D9403A"/><path d="M100 166l16-66H84z" fill="#3B4A5C"/></g><circle cx="100" cy="100" r="9" fill="#C8973F" stroke="#8A5F1E" stroke-width="3"/>');
  const KM = { sa: [60, 200], arab: [200, 700], world: [500, 1800] };
  ST.add('pin', {
    name: 'طاولة الخرائط', c: '#9C6B32', c2: '#F6DFAE', c0: '#1C1207', gate: 'split', snd: ['k-page', 0.9, 0.85],
    set: () => `<b class="sp-lines"></b><b class="sp-rose">${rose}</b>`, aura: () => `<i class="ma-rose">${rose}</i>`,
    pick: (d, v, o) => (o.m && o.m.ind ? 'دبوسك ثابت على الخريطة' : 'دبوسكم ثابت على الخريطة'),
    me: (o, r) => { const n = near(o, r, 'كم', (x) => `${num(Math.round(x.err))} <small>كم</small>`, KM[o.d.m] || KM.arab); if (n.stat) n.stat[0] = o.m.ind ? 'بينك وبينه' : 'بينكم وبينه'; return Object.assign(n, { extra: `<div class="me-ans"><small>المكان</small><b>${esc(o.d.p)}</b></div>` }); }
  });

  // ---------- رتّبها صح: رفوف ----------
  const board4 = '<svg viewBox="0 0 160 30" width="160" height="30" preserveAspectRatio="none"><path d="M0 0h160v30H0z" fill="#8F4A17"/><path d="M0 0h160v8H0z" fill="#D98C48"/><path d="M0 18q40-5 80 0t80 0" stroke="#6E3510" stroke-width="2.4" fill="none"/></svg>';
  const boxes = svg('0 0 260 200', '<path d="M0 182h260v14H0z" fill="#8F4A17"/><path d="M0 182h260v5H0z" fill="#D98C48"/><rect x="14" y="112" width="70" height="70" rx="6" fill="#FFC94A"/><path d="M42 112h14v26H42z" fill="#E59A1C"/><rect x="92" y="78" width="80" height="104" rx="6" fill="#5CC2F5"/><path d="M92 100h80v16H92z" fill="#fff" opacity=".6"/><rect x="180" y="128" width="66" height="54" rx="6" fill="#3CC48A"/><path d="M206 128h14v20h-14z" fill="#11805A"/><rect x="26" y="62" width="50" height="50" rx="6" fill="#F25C54"/><path d="M44 62h13v18H44z" fill="#B83F39"/>');
  ST.add('order', {
    name: 'الرفوف', c: '#E2661A', c2: '#FFE0B0', c0: '#210C02', gate: 'up', snd: ['k-deal', 0.9], foot: board4,
    set: () => `<b class="so-shelves"></b><b class="so-box">${boxes}</b>`, aura: () => '<i class="ma-steps"><u></u><u></u><u></u><u></u></i>',
    pick: (d, v) => `<span class="so-pick">${String(v).split(',').map((i, k) => `<span><i>${ar(k + 1)}</i>${esc(String(d.items[+i] || '').split('|')[0])}</span>`).join('')}</span>`,
    me: ({ rev, m }) => {
      const n = (rev.nc || {})[m.pid]; if (n == null) return {};
      return { st: n === 4 ? 'ok' : n ? 'mid' : 'no', title: n === 4 ? 'ترتيب مثالي!' : n ? `${n === 1 ? 'وحدة' : n === 2 ? 'ثنتين' : 'ثلاث'} في مكانها` : 'ولا وحدة!', line: n === 4 ? 'كل بطاقة في رفّها' : n ? 'قرّبت، والجاية تكمّلها' : 'معليش، الجايات أكثر', top: 'الأول!', stat: ['في مكانها', `${ar(n)} <small>من ٤</small>`] };
    }
  });

  // ---------- الكلمة الدخيلة: صف كشافات ----------
  const lampS = (c) => `<g><path d="M20 0h12v22H20z" fill="#5A2148"/><path d="M6 20h40l6 34H0z" fill="#7B2C63"/><ellipse cx="26" cy="56" rx="27" ry="9" fill="${c}"/></g>`;
  const rig = '<svg viewBox="0 0 176 78" width="176" height="78"><path d="M0 4h176v9H0z" fill="#3B1230"/><path d="M0 4l22 9 22-9 22 9 22-9 22 9 22-9 22 9 22-9" stroke="#7B2C63" stroke-width="3" fill="none"/>' + `<g transform="translate(62 12)">${lampS('#FFF3B0')}</g></svg>`;
  const spot = svg('0 0 220 210', '<path d="M60 60 150 24l60 170H20z" fill="#FFE14D" opacity=".28"/><g transform="rotate(-20 100 50)"><path d="M58 16h72l16 58H42z" fill="#7B2C63"/><ellipse cx="94" cy="76" rx="54" ry="15" fill="#FFF3B0"/></g><path d="M92 74 84 190M96 74l40 116" stroke="#5A2148" stroke-width="9" stroke-linecap="round"/><path d="M66 192h92" stroke="#7B2C63" stroke-width="9" stroke-linecap="round"/>');
  const odT = (x) => { const [t, e = ''] = String(x || '').split('|'); return `${e ? `${e} ` : ''}${esc(t)}`; };
  ST.add('odd', {
    name: 'الكشافات', c: '#B4208A', c2: '#FFE14D', c0: '#1A0516', gate: 'vsplit', snd: ['s-spark', 0.7, 0.9], top: rig,
    set: () => `<b class="ss-beams"></b><b class="ss-spot">${spot}</b>`, aura: () => '<i class="ma-beam"></i>', pick: (d, v) => odT(d.w[+v]),
    me: ({ d, rev }, r) => ({ top: 'الأسرع!', extra: r.st === 'ok' ? `<div class="me-why">${esc((rev.k || {}).why || '')}</div>` : right(`<b>${odT(d.w[(rev.k || {}).ans])}</b>`) })
  });

  // ---------- أكمِل المثل: مخطوطة ----------
  const border = '<svg viewBox="0 0 80 44" width="80" height="44"><path d="M0 0h80v44H0z" fill="#0F5A38"/><path d="M0 4h80M0 40h80" stroke="#F5D98B" stroke-width="3"/><path d="M40 7 58 22 40 37 22 22z" fill="none" stroke="#F5D98B" stroke-width="3.4"/><path d="M40 14l9 8-9 8-9-8z" fill="#F5D98B"/><path d="M0 7 18 22 0 37M80 7 62 22l18 15" fill="none" stroke="#F5D98B" stroke-width="3.4"/></svg>';
  const scroll = svg('0 0 240 200', '<path d="M42 30h150v140H42z" fill="#F8EBCB"/><rect x="26" y="14" width="182" height="26" rx="13" fill="#C8973F"/><rect x="26" y="160" width="182" height="26" rx="13" fill="#C8973F"/><circle cx="26" cy="27" r="11" fill="#8A5F1E"/><circle cx="208" cy="27" r="11" fill="#8A5F1E"/><circle cx="26" cy="173" r="11" fill="#8A5F1E"/><circle cx="208" cy="173" r="11" fill="#8A5F1E"/><path d="M66 66h104M66 90h104M66 114h64" stroke="#7A5A2A" stroke-width="7" stroke-linecap="round"/><path d="M84 114h30" stroke="#D9403A" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 12"/><path d="M232 34q-46 26-72 102l-6 24 18-18q48-44 60-108z" fill="#1E9E63"/><path d="M226 46q-40 34-70 110" stroke="#0F5A38" stroke-width="4" fill="none"/>');
  ST.add('proverb', {
    name: 'المخطوطة', c: '#1B7F4F', c2: '#F5D98B', c0: '#041A0F', gate: 'side', snd: ['write', 0.7], top: border,
    set: () => `<b class="sm-orn"></b><b class="sm-scroll">${scroll}</b>`, aura: () => '<i class="ma-star8"></i>', pick: pickOpt, me: mcMe('الأسرع!')
  });

  // ---------- الألغام: برّ ليلي ----------
  const dunes = svg('0 0 1280 300', '<path d="M0 300V150Q200 60 430 140T900 110t380 50v140z" fill="#8A7650" opacity=".45"/><path d="M0 300V210q220-90 470-10t420-20 390 10v110z" fill="#6E5C3A" opacity=".8"/><path d="M0 300v-46q300-60 640-6t640-14v66z" fill="#3E3322"/>');
  const flagS = svg('0 0 200 200', '<path d="M20 176q80-40 160 0z" fill="#C9A968"/><circle cx="100" cy="146" r="40" fill="#2B2F45"/><path d="M100 96v14M62 118l10 9M138 118l-10 9" stroke="#2B2F45" stroke-width="12" stroke-linecap="round"/><circle cx="86" cy="132" r="9" fill="#fff" opacity=".35"/><path d="M100 98q4-26 30-28" stroke="#C9A968" stroke-width="7" fill="none" stroke-linecap="round"/><path class="fz-sp" d="M132 52l6 12 12 6-12 6-6 12-6-12-12-6 12-6z" fill="#FFD34D"/><path d="M20 176q80-40 160 0z" fill="#C9A968" opacity=".9"/>');
  ST.add('mines', {
    name: 'البر الليلي', c: '#4E58B4', c2: '#F2D08A', c0: '#0B0E24', gate: 'vsplit', snd: ['k-dig', 0.9], crowd: false,
    set: () => `<b class="sn-stars"></b><b class="sn-moon"></b><b class="sn-dunes">${dunes.replace('<svg ', '<svg preserveAspectRatio="xMidYMax slice" ')}</b><b class="sn-mine">${flagS}</b>`, aura: () => '<i class="ma-halo"></i>',
    me: ({ d, rev, key, m }) => {
      const out = (rev.out || []).includes(key), pot = (rev.pot || {})[key] || 0, all = Object.keys(rev.pot || {}), alive = all.filter((k) => !(rev.out || []).includes(k));
      return { st: out ? 'no' : 'ok', pts: out ? 0 : pot, title: out ? 'بووم!' : m.ind ? 'نجوت!' : 'نجوتوا!', line: out ? 'لغم خبّاه غيركم، والجاية أحذر' : 'أعصاب من حديد', top: 'آخر الصامدين!', rank: out ? 0 : 1 + alive.filter((k) => (rev.pot[k] || 0) > pot).length, of: all.length, right: alive.length, tie: alive.length > 1, stat: null, unit: 'نقطة' };
    }
  });

  setTimeout(() => { try { window.FZ.FX.preload(['s-awning', 's-thunk', 's-bow', 's-spark', 'k-stamp', 'k-card', 'hit', 'whoosh']); } catch (e) { /* بلا صوت */ } }, 1400);

  // ---------- قرّب من الرقم: ورشة القياس ----------
  const ticks = `<svg viewBox="0 0 100 40" width="100" height="40" preserveAspectRatio="none"><path d="M0 0h100v40H0z" fill="#FFC928"/><path d="M0 0h100v5H0z" fill="#FFE484"/><path d="M0 36h100v4H0z" fill="#D99A00"/><path d="M0 0v26M50 0v20" stroke="#3A2500" stroke-width="3"/><path d="M10 0v11M20 0v11M30 0v11M40 0v11M60 0v11M70 0v11M80 0v11M90 0v11" stroke="#3A2500" stroke-width="1.8"/></svg>`;
  const reel = svg('0 0 220 200', `<path d="M150 158h70v24h-70z" fill="#FFC928"/><path d="M160 158v12M172 158v8M184 158v12M196 158v8M208 158v12" stroke="#3A2500" stroke-width="3"/><rect x="10" y="12" width="164" height="172" rx="38" fill="#33302A"/><rect x="10" y="12" width="164" height="172" rx="38" fill="none" stroke="#5B564B" stroke-width="6"/><circle cx="92" cy="98" r="58" fill="#FFC928"/><circle cx="92" cy="98" r="58" fill="none" stroke="#D99A00" stroke-width="8"/><circle cx="92" cy="98" r="20" fill="#33302A"/><path d="M92 52v18M92 126v18M46 98h18M120 98h18" stroke="#3A2500" stroke-width="7" stroke-linecap="round"/><path d="M214 152v38" stroke="#C9CED6" stroke-width="8" stroke-linecap="round"/>`);
  const near = (o, r, unit, diff, abs) => {
    const a = (o.rev.ans || {})[o.m.unit]; if (!a) return {};
    const e = a.err, T = a.ex ? ['بالضبط!', 'إصابة في الصميم'] : a.rank === 0 ? ['الأقرب!', 'محد قرّب مثلك'] : e <= abs[0] ? ['قريب جدًا!', 'شعرة وتصيب'] : e <= abs[1] ? ['قريب!', 'باقي لمسة وتضبط'] : ['بعيد هالمرة', 'معليش، الجايات أكثر'];
    return { st: a.ex || a.rank === 0 || e <= abs[0] ? 'ok' : e <= abs[1] ? 'mid' : 'no', title: T[0], line: T[1], top: a.ex ? 'بالضبط!' : 'الأقرب!', rank: a.rank + 1, of: Object.keys(o.rev.ans).length, stat: ['بينكم وبين الجواب'.replace('بينكم', o.m.ind ? 'بينك' : 'بينكم'), diff(a)] };
  };
  ST.add('number', {
    name: 'ورشة القياس', c: '#C48A08', c2: '#FFE08A', c0: '#171104', gate: 'side', snd: ['k-slide', 0.9], foot: ticks,
    set: () => `<b class="sn-grid"></b><b class="sn-reel">${reel}</b>`,
    aura: () => '<i class="ma-r"></i>',
    pick: (d, v) => `${num(+v)} <small>${esc(d.u || '')}</small>`,
    me: (o, r) => {
      const a = (o.rev.ans || {})[o.m.unit], u = `<small>${esc(o.d.u || '')}</small>`, box = (l) => `<div class="me-cmp">${l.map(([k, v]) => `<div><small>${k}</small><b>${num(v)} ${u}</b></div>`).join('')}</div>`;
      return Object.assign(near(o, r, u, (x) => num(Math.abs(x.v - o.rev.k)), [0.1, 0.35]), { extra: box((a ? [[o.m.ind ? 'تقديرك' : 'تقديركم', +a.v]] : []).concat([['الجواب', o.rev.k]])) });
    }
  });

  // أهم نص في كل مسرح: أكبر ما يسعه مكانه، ولا ينزل عن ٢٫٧٥rem (٤٤px على ١٢٨٠)
  ST.FITS.push(
    ['.host .stage > .rx-cmd b', '.rx-cmd', 2.75, 6.5, 'reflex'],
    ['.host .stage > .q-big', '.q-big', 2.75, 4.4, 'quick hawk number'],
    ['.host .stage > .q-big', '.q-big', 1.5, 2.8, 'snap'],
    ['.host .stage .mc-host .mc-opt span', '.mc-opt', 1.35, 2.5],
    ['.host .stage > .pcard .pc-txt b', '.pc-txt', 2.75, 4.6, 'price'],
    ['.host .stage .pl-n', '.pin-qt', 2.75, 4.8, 'pin'],
    ['.host .stage > .q-big', '.q-big', 2.75, 4, 'order odd'],
    ['.host .cards-row .oc-t', '.ocard', 1.3, 4, 'order'],
    ['.host .stage .od-t', '.od-tile', 1.6, 3.4, 'odd'],
    ['.host .pv-rev .verse', '.pv-box', 2.2, 4, 'proverb'],
    ['.host .stage > .pv-box .verse', '.pv-box', 2.75, 4, 'proverb'],
    ['.play .pg-body > .pv-box .verse', '.pv-box', 1.2, 1.9, 'proverb'],
    // الجوال: السؤال أكبر ما يسعه النصف العلوي
    ['.play .pg-body > .rx-cmd b', '.rx-cmd', 1.7, 3.6, 'reflex'],
    ['.play .pg-body > .q-big', '.q-big', 1.2, 2.3],
    ['.play .pg-body > .mc:not(.long) .mc-opt span', '.mc-opt', 1.1, 1.75],
    ['.play .pg-body > .pcard .pc-txt b', '.pc-txt', 1.05, 1.8, 'price']
  );
})();
