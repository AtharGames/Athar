/* =========================================================
   أسئلة أثَر المشتركة: ربط الألعاب ببنك أثر وديوان
   - ثلاثة مصادر: من البنوك (بنك أثر و/أو ديوان)، من المقدّم، بدون أسئلة
     (المفتاح الداخلي للمصدر يبقى 'diwan' حتى تعمل الألعاب وإعداداتها المحفوظة كما هي)
   - اختيار الموضوعات والدواوين والمستويات، ويُحفظ لكل لعبة وحدها
   - عشوائي بلا تكرار بين كل الألعاب حتى تخلص، ويُحفظ في حساب أثَر إذا سجّلتم الدخول
   - نافذة سؤال جاهزة: سؤال بخيارات، أو حكم المقدّم (صح / غلط)
   يحتاج قبله: ../bank/meta.js و ../diwan/data.js و athar-banks.js (و athar-account.js اختياريًا)
   الاستخدام: AtharQuiz.settingsUI(…) و AtharQuiz.ask(…)
   ========================================================= */
window.AtharQuiz = (() => {
  'use strict';

  const DW = window.DIWAN_DATA || { diwans: [], questions: [] };
  const LEVELS = ['سهل', 'متوسط', 'صعب'];
  const LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ'];
  const USED_KEY = 'athar-used-v2';
  const SOURCES = {
    diwan: { t: 'من البنوك', s: 'بنك أثر أو ديوان بخيارات' },
    host: { t: 'من المقدّم', s: 'يسأل ويحكم صح أو غلط' },
    none: { t: 'بدون أسئلة', s: 'نلعب على طول' }
  };

  // الفئات وأسئلتها: [الفئة، القسم، المستوى، النص، الخيارات، رقم الإجابة، العزو، الرقم الثابت]
  const CATS = DW.diwans
    .map((d, i) => ({ id: d.id, bank: d.bank || 'diwan', short: d.short || d.title, name: d.title, q: DW.questions.filter((x) => x[0] === i && Array.isArray(x[4]) && x[4].length >= 2) }))
    .filter((c) => c.q.length);
  // الموضوعات تصل على دفعات بعد فتح اللعبة: العيّنة تكفي للبداية، ثم يكتمل الموضوع في مكانه
  const LAZY = window.ATHAR_BANKS && ATHAR_BANKS.need ? ATHAR_BANKS : null;
  const need = (ids) => { if (LAZY) LAZY.need(ids); };
  const full = (c) => !LAZY || LAZY.loaded(c.id);
  const sizeOf = (c, lv) => (LAZY ? LAZY.count(c.id, lv) : c.q.filter((x) => !lv || lv.includes(x[2])).length);
  window.addEventListener('athar-bank', (e) => { const c = CATS.find((x) => x.id === e.detail.id); if (c) c.q = e.detail.q; });
  const BANKS = [{ k: 'athar', t: 'بنك أثر' }, { k: 'diwan', t: 'ديوان' }].filter((b) => CATS.some((c) => c.bank === b.k));
  const DEF_CATS = () => { const d = CATS.filter((c) => c.bank === 'athar').map((c) => c.id); return d.length ? d : CATS.map((c) => c.id); };

  // ---------- أدوات ----------
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const num = (n) => ar(Math.round(n).toLocaleString('en-US')).replace(/,/g, '٬');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ } }
  };
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- الإعدادات (لكل لعبة مفتاحها) ----------
  function load(game, def = 'diwan', sources = ['diwan', 'host', 'none']) {
    const s = Object.assign({ src: def, cats: DEF_CATS(), levels: [0, 1, 2] }, store.get('athar-quiz-' + game, {}) || {});
    if (!sources.includes(s.src)) s.src = def;
    s.cats = (Array.isArray(s.cats) ? s.cats : []).filter((id) => CATS.some((c) => c.id === id));
    if (!s.cats.length) s.cats = DEF_CATS();
    s.levels = (Array.isArray(s.levels) ? s.levels : []).filter((l) => [0, 1, 2].includes(l));
    if (!s.levels.length) s.levels = [0, 1, 2];
    // إذا تعذّر تحميل ديوان، نرجع لأسئلة المقدّم
    if (s.src === 'diwan' && !CATS.length) s.src = sources.includes('host') ? 'host' : 'none';
    if (s.src === 'diwan') need(s.cats);
    return s;
  }
  const save = (game, s) => store.set('athar-quiz-' + game, { src: s.src, cats: s.cats, levels: s.levels });
  const poolSize = (s) => CATS.filter((c) => s.cats.includes(c.id)).reduce((n, c) => n + sizeOf(c, s.levels), 0);

  // ---------- المستعمل: في حساب أثَر إن وُجد، وإلا على الجهاز ----------
  const ACC = () => window.AtharAccount || null;
  const localUsed = store.get(USED_KEY, {}) || {};
  function usedSet(cat) { return ACC() ? ACC().used(cat) : new Set(localUsed[cat] || []); }
  function markUsed(cat, id) {
    if (ACC()) return ACC().mark(cat, id);
    const s = new Set(localUsed[cat] || []); s.add(id); localUsed[cat] = [...s]; store.set(USED_KEY, localUsed);
  }
  function unmark(cat, ids) {
    if (ACC()) return ACC().reset(cat, ids);
    const s = new Set(localUsed[cat] || []); ids.forEach((i) => s.delete(i)); localUsed[cat] = [...s]; store.set(USED_KEY, localUsed);
  }
  const freeCount = (s) => CATS.filter((c) => s.cats.includes(c.id)).reduce((n, c) => { const u = usedSet(c.id); return n + (full(c) ? c.q.filter((x, i) => s.levels.includes(x[2]) && !u.has(x[7] != null ? x[7] : i)).length : Math.max(0, sizeOf(c, s.levels) - u.size)); }, 0);

  // ---------- سحب سؤال عشوائي بلا تكرار ----------
  // opt.filter(سؤال خام) اختياري: يحصر السحب في أسئلة معيّنة (مثل جواب يبدأ بحرف)، وإذا ما بقي شي يرجّع null
  function next(s, opt = {}) {
    const lv = s && s.levels && s.levels.length ? s.levels : [0, 1, 2];
    const ids = s && s.cats && s.cats.length ? s.cats : CATS.map((c) => c.id);
    const f = typeof opt.filter === 'function' ? opt.filter : null;
    const elig = (c, l) => c.q.map((x, i) => (l.includes(x[2]) && (!f || f(x)) ? i : -1)).filter((i) => i >= 0);
    let list = CATS.filter((c) => ids.includes(c.id)).map((c) => ({ c, idx: elig(c, lv) })).filter((x) => x.idx.length);
    if (!list.length && !f) list = CATS.map((c) => ({ c, idx: elig(c, [0, 1, 2]) })).filter((x) => x.idx.length);
    if (!list.length) return null;
    need(ids);
    // موضوع خلصت أسئلته (أو خلصت عيّنته قبل ما يكتمل تحميله): نسحب من غيره بدل ما نعيد أسئلته
    const fresh = list.filter((x) => { const u = usedSet(x.c.id); return x.idx.some((i) => !u.has(x.c.q[i][7] != null ? x.c.q[i][7] : i)); });
    if (fresh.length) list = fresh;
    const total = list.reduce((n, x) => n + x.idx.length, 0);
    let r = Math.random() * total, sel = list[0];
    for (const x of list) { if ((r -= x.idx.length) <= 0) { sel = x; break; } }
    const cat = sel.c.id, qid = (i) => (sel.c.q[i][7] != null ? sel.c.q[i][7] : i);
    const u = usedSet(cat);
    let free = sel.idx.filter((i) => !u.has(qid(i)));
    // خلصت أسئلة هذا الاختيار: نبدأها من جديد
    if (!free.length) { if (full(sel.c)) unmark(cat, sel.idx.map(qid)); free = sel.idx.slice(); }
    const i = pick(free);
    markUsed(cat, qid(i));
    // السؤال نفسه قد يكون في البنكين: إذا طلع من واحد ما يطلع من الثاني
    CATS.forEach((c) => { if (c.bank !== sel.c.bank) c.q.forEach((x, k) => { if (x[3] === sel.c.q[i][3]) markUsed(c.id, x[7] != null ? x[7] : k); }); });
    const [, , level, q, opts, right, cite] = sel.c.q[i];
    const order = shuffle(opts.map((_, k) => k));
    return { q, answer: opts[right], opts: order.map((k) => opts[k]), correct: order.indexOf(right), cat: `${sel.c.short} · ${LEVELS[level] || ''}`, cite: sel.c.bank === 'diwan' ? cite : '', bank: sel.c.bank };
  }

  // =========================================================
  // واجهة الإعدادات: المصدر + الدواوين + المستوى
  // =========================================================
  function settingsUI(box, { game, def = 'diwan', sources = ['diwan', 'host', 'none'], labels = {}, onChange } = {}) {
    if (!box) return { get: () => load(game, def, sources) };
    const s = load(game, def, sources);
    const lab = (k) => Object.assign({}, SOURCES[k], labels[k] || {});
    // القوائم المنسدلة: مغلقة من البداية حتى ما تزحم الشاشة، وتبقى على حالها عند التعديل
    const opened = { main: false, athar: false, diwan: false };
    function summary() {
      const names = BANKS.filter((b) => CATS.some((c) => c.bank === b.k && s.cats.includes(c.id))).map((b) => b.t).join(' و');
      const k = s.cats.length;
      const lv = s.levels.length === 3 ? 'كل المستويات' : s.levels.slice().sort().map((l) => LEVELS[l]).join(' و');
      return `${names} · ${k === 1 ? 'موضوع واحد' : k === 2 ? 'موضوعان' : `${num(k)} ${k < 11 ? 'مواضيع' : 'موضوعًا'}`} · ${lv}`;
    }
    function render() {
      const n = poolSize(s);
      box.classList.add('aq-settings');
      box.innerHTML = `
        <div class="aq-src aq-c${sources.length}" role="group" aria-label="مصدر الأسئلة">
          ${sources.map((k) => `<button type="button" class="aq-chip" data-src="${k}" aria-pressed="${s.src === k}" ${k === 'diwan' && !CATS.length ? 'disabled' : ''}>${esc(lab(k).t)}<small>${esc(lab(k).s)}</small></button>`).join('')}
        </div>
        <div class="aq-diwan" ${s.src === 'diwan' ? '' : 'hidden'}>
          <details class="aq-drop" data-dd="main" ${opened.main ? 'open' : ''}>
            <summary><span class="aq-drop-t"><b>المواضيع والمستوى</b><small>${esc(summary())}</small></span><i class="aq-chev" aria-hidden="true"></i></summary>
            <div class="aq-drop-in">
              <span class="aq-label">المستوى</span>
              <div class="aq-src aq-c3" role="group" aria-label="المستوى">
                ${LEVELS.map((l, i) => `<button type="button" class="aq-chip" data-lv="${i}" aria-pressed="${s.levels.includes(i)}">${l}</button>`).join('')}
              </div>
              ${BANKS.map((b) => {
                const cs = CATS.filter((c) => c.bank === b.k), on = cs.filter((c) => s.cats.includes(c.id)).length;
                return `<details class="aq-drop aq-sub-drop" data-dd="${b.k}" ${opened[b.k] ? 'open' : ''}>
                  <summary><span class="aq-drop-t"><b>${b.t}</b><small>${on === cs.length ? 'كل المواضيع' : on ? `${num(on)} من ${num(cs.length)}` : 'مو مختار'}</small></span><i class="aq-chev" aria-hidden="true"></i></summary>
                  <button type="button" class="aq-mini" data-bank="${b.k}" data-all="${on === cs.length ? 0 : 1}">${on === cs.length ? 'ألغِ الكل' : 'اختر الكل'}</button>
                  <div class="aq-cats" role="group" aria-label="${b.t}">
                    ${cs.map((c) => `<button type="button" class="aq-chip" data-cat="${c.id}" aria-pressed="${s.cats.includes(c.id)}">${esc(c.short)}<small>${num(sizeOf(c))} سؤال</small></button>`).join('')}
                  </div>
                </details>`;
              }).join('')}
              <p class="aq-note">${CATS.length ? `${num(n)} سؤالًا في اختياركم، منها ${num(freeCount(s))} ما طلعت لكم بعد. عشوائية وما تتكرر حتى تخلص.` : 'تعذّر تحميل بنوك الأسئلة.'}</p>
              ${ACC() ? `<p class="aq-acc">${ACC().user ? `محفوظة في حساب <b>${esc(ACC().user.name || '')}</b>` : 'سجّلوا الدخول لحفظ الأسئلة المستعملة في حسابكم على كل الأجهزة.'} <button type="button" class="aq-mini" data-acc="1">${ACC().user ? 'الحساب' : 'تسجيل الدخول'}</button></p>` : ''}
            </div>
          </details>
        </div>`;
    }
    box.addEventListener('toggle', (e) => { if (e.target.dataset && e.target.dataset.dd) opened[e.target.dataset.dd] = e.target.open; }, true);
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.dataset.acc) { ACC() && ACC().open(); return; }
      if (b.dataset.src) s.src = b.dataset.src;
      else if (b.dataset.bank) {
        const ids = CATS.filter((c) => c.bank === b.dataset.bank).map((c) => c.id);
        if (b.dataset.all === '1') s.cats = [...new Set(s.cats.concat(ids))];
        else { const rest = s.cats.filter((id) => !ids.includes(id)); if (!rest.length) return; s.cats = rest; }
      } else if (b.dataset.cat) {
        const id = b.dataset.cat;
        if (s.cats.includes(id)) { if (s.cats.length === 1) return; s.cats = s.cats.filter((x) => x !== id); } else s.cats.push(id);
      } else if (b.dataset.lv) {
        const l = +b.dataset.lv;
        if (s.levels.includes(l)) { if (s.levels.length === 1) return; s.levels = s.levels.filter((x) => x !== l); } else s.levels.push(l);
      } else return;
      save(game, s);
      if (s.src === 'diwan') need(s.cats);
      render();
      if (window.AtharSound && AtharSound.tongue) AtharSound.tongue(0, 0.2);
      if (onChange) onChange(get());
    });
    const get = () => ({ src: s.src, cats: s.cats.slice(), levels: s.levels.slice() });
    if (ACC()) ACC().onChange(() => { if (box.isConnected) render(); });
    render();
    return { get };
  }

  // =========================================================
  // نافذة السؤال
  // =========================================================
  const TXT = {
    right: ['كفو يا {t}!', 'يا سلام عليكم يا {t}!', 'ضربة معلّم يا {t}!', 'عداكم العيب يا {t}!', 'هذا الشغل يا {t}!'],
    wrong: ['أفا! الجواب غلط', 'وييين خطأ!', 'راحت عليكم يا {t}!', 'معليش، الجايات أكثر'],
    timeout: ['خلص الوقت!', 'راح الوقت عليكم يا {t}!']
  };
  const say = (k, t) => pick(TXT[k]).replace('{t}', t || '');

  let wrap = null, state = null;
  function ensure() {
    if (wrap) return wrap;
    wrap = document.createElement('div');
    wrap.className = 'aq-overlay';
    wrap.hidden = true;
    wrap.innerHTML = '<div class="aq-card" role="dialog" aria-modal="true" aria-live="polite"></div>';
    document.body.append(wrap);
    wrap.addEventListener('click', onClick);
    document.addEventListener('keydown', (e) => {
      if (!state || wrap.hidden) return;
      if (e.key === 'Escape' && state.cancel) { e.preventDefault(); finish(state.stage === 'done' ? state.res : 'cancel'); } // بعد ظهور النتيجة: إغلاق لا إلغاء
    });
    return wrap;
  }

  /* ask({
       settings: {src, cats, levels},  team: {name, color},  kicker,
       time: ثواني (اختياري)، cover: true لعرض «اعرض السؤال» أولًا،
       cancel: true للسماح بالإغلاق، rightText/wrongText: سطر النتيجة،
       sounds: { right(), wrong(), tick(), open() },
       onDone(result)  // 'right' | 'wrong' | 'timeout' | 'cancel'
     }) */
  function ask(o) {
    ensure();
    close(true);
    const src = o.settings && o.settings.src === 'host' ? 'host' : 'diwan';
    let Q = src === 'diwan' ? next(o.settings) : null;
    state = Object.assign({ src: Q ? 'diwan' : 'host', Q, stage: o.cover ? 'cover' : 'q', left: o.time || 0, wrong: [] }, o);
    wrap.hidden = false;
    document.documentElement.classList.add('aq-open');
    render();
    if (state.stage === 'q') startQ();
  }

  function startQ() {
    state.stage = 'q';
    if (state.sounds && state.sounds.open) state.sounds.open();
    render();
    // المؤشر ينتقل للنافذة، فمسافة أو Enter ما تضغط الزر اللي وراها وتبدّل السؤال
    state.at = performance.now();
    const card = wrap.querySelector('.aq-card'); card.tabIndex = -1; card.style.outline = 'none'; card.focus({ preventScroll: true });
    if (state.time) {
      state.left = state.time;
      state.iv = setInterval(() => {
        if (!state || state.paused) return;
        state.left--;
        if (state.left > 0 && state.left <= 5 && state.sounds && state.sounds.tick) state.sounds.tick();
        const r = wrap.querySelector('.aq-timer');
        if (r) { r.style.setProperty('--p', state.left / state.time); r.querySelector('b').textContent = ar(Math.max(0, state.left)); r.classList.toggle('low', state.left <= 5); }
        if (state.left <= 0) result('timeout');
      }, 1000);
    }
  }

  function render() {
    const s = state, card = wrap.querySelector('.aq-card');
    const t = s.team || {};
    card.style.setProperty('--tc', t.color || 'var(--accent)');
    const head = `<p class="aq-kicker">${esc(s.kicker || (t.name ? `سؤال ${t.name}` : 'السؤال'))}${s.Q && s.stage !== 'cover' ? `<span class="aq-cat">${esc(s.Q.cat)}</span>` : ''}</p>`;
    const cancel = s.cancel && s.stage !== 'done' ? '<button type="button" class="aq-x" data-aq="cancel" aria-label="إغلاق">×</button>' : '';
    if (s.stage === 'cover') {
      card.innerHTML = `${cancel}${head}
        <h2 class="aq-team">${esc(t.name || '')}</h2>
        <p class="aq-sub">${s.src === 'diwan' ? 'سؤال بخيارات… جاهزين؟' : 'المقدّم بيسألكم الحين… جاهزين؟'}</p>
        <button type="button" class="aq-btn aq-main" data-aq="show">اعرض السؤال</button>`;
      card.querySelector('[data-aq="show"]').focus();
      return;
    }
    const timer = s.time && s.stage === 'q' ? `<span class="aq-timer" style="--p:${s.left / s.time}"><b>${ar(s.left)}</b></span>` : '';
    if (s.src === 'host') {
      card.innerHTML = `${cancel}<div class="aq-top">${head}${timer}</div>
        <h2 class="aq-q">المقدّم يسأل…</h2>
        ${s.stage === 'q' ? `<div class="aq-judge">
          <button type="button" class="aq-btn aq-ok" data-aq="judge" data-v="1">صح!</button>
          <button type="button" class="aq-btn aq-bad" data-aq="judge" data-v="0">غلط!</button>
        </div>` : resultHTML()}`;
      return;
    }
    const Q = s.Q, done = s.stage === 'done';
    const opts = Q.opts.map((o, i) => {
      let cls = 'aq-opt';
      if (done && i === Q.correct) cls += ' right';
      if (s.wrong.includes(i)) cls += ' wrong';
      return `<button type="button" class="${cls}" data-aq="opt" data-i="${i}" ${done ? 'disabled' : ''}><span class="aq-l">${LETTERS[i] || ar(i + 1)}</span><span>${esc(o)}</span></button>`;
    }).join('');
    card.innerHTML = `${cancel}<div class="aq-top">${head}${timer}</div>
      <h2 class="aq-q">${esc(Q.q)}</h2>
      <div class="aq-opts">${opts}</div>
      ${done ? resultHTML() : '<div class="aq-tools"><button type="button" class="aq-link" data-aq="swap">ما عجبهم السؤال؟ بدّله</button></div>'}
      ${Q.cite ? `<small class="aq-cite">ديوان: ${esc(Q.cite)}</small>` : ''}`;
  }

  function resultHTML() {
    const s = state, ok = s.res === 'right', name = s.team && s.team.name;
    const msg = ok ? say('right', name) : s.res === 'timeout' ? say('timeout', name) : say('wrong', name);
    const sub = ok ? (s.rightText || '') : (s.wrongText || '');
    return `<div class="aq-res ${ok ? 'ok' : 'bad'}"><strong>${esc(msg)}</strong>${sub ? `<span>${esc(sub)}</span>` : ''}</div>
      <button type="button" class="aq-btn aq-main" data-aq="done">تمام، نكمّل</button>`;
  }

  function result(r) {
    if (!state || state.stage !== 'q') return;
    clearInterval(state.iv);
    state.stage = 'done'; state.res = r;
    const snd = state.sounds || {};
    if (r === 'right' && snd.right) snd.right(); else if (r !== 'right' && snd.wrong) snd.wrong();
    render();
    const btn = wrap.querySelector('[data-aq="done"]');
    if (btn) btn.focus({ preventScroll: true });
  }

  function onClick(e) {
    if (!state) return;
    const b = e.target.closest('[data-aq]');
    if (!b) return;
    const a = b.dataset.aq;
    if ((a === 'opt' || a === 'judge') && performance.now() - state.at < (e.detail > 1 ? 900 : 350)) return; // بقية ضغطة «اعرض السؤال»
    if (a === 'show') startQ();
    else if (a === 'opt' && state.stage === 'q') {
      const i = +b.dataset.i;
      if (i === state.Q.correct) result('right');
      else { state.wrong.push(i); result('wrong'); }
    } else if (a === 'judge' && state.stage === 'q') result(b.dataset.v === '1' ? 'right' : 'wrong');
    else if (a === 'swap' && state.stage === 'q') {
      const Q = next(state.settings);
      if (Q) { state.Q = Q; state.wrong = []; render(); }
    } else if (a === 'done') finish(state.res);
    else if (a === 'cancel') finish('cancel');
  }

  function finish(res) {
    const cb = state && state.onDone;
    close();
    if (cb) cb(res);
  }

  function close(silent) {
    if (state) clearInterval(state.iv);
    state = null;
    if (wrap) wrap.hidden = true;
    document.documentElement.classList.remove('aq-open');
    return silent;
  }

  const isOpen = () => !!(state && wrap && !wrap.hidden);
  const pause = (p) => { if (state) state.paused = p; };

  return { available: CATS.length > 0, cats: CATS, LEVELS, SOURCES, load, save, next, poolSize, settingsUI, ask, close, isOpen, pause, reduced };
})();
