/* =========================================================
   برا السالفة | رسم الباب ومشاهد اللعبة
   كل مشهد: (X) → { html, on(sc), patch(sc) }. و X حالة الغرفة الحيّة من app.js
   الحركة المميزة: باب المجلس ينقفل في وجه اللي برا السالفة (وقت الكشف قدّام الكل)
   ========================================================= */
window.LammaGames = window.LammaGames || {};
(() => {
  'use strict';
  const U = window.LUI, { $, $$, ar, esc, plus, pick, sleep, hash, snd, av, M, K, W, C } = U;
  const INK = '#24140C';

  // ---------- الباب النجدي ----------
  const tri = (x, y, w, h, f) => `<path d="M${x} ${y + h}l${w / 2}-${h} ${w / 2} ${h}z" fill="${f}"/>`;
  const band = (y, a, b) => `<path d="M6 ${y}h204v44H6z" fill="#5E3218"/>${[0, 1, 2, 3, 4, 5].map((i) => tri(10 + i * 33, y + 4, 31, 16, i % 2 ? a : b)).join('')}${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${25.5 + i * 33}" cy="${y + 32}" r="7.5" fill="${i % 2 ? b : '#FFF1DC'}"/><circle cx="${25.5 + i * 33}" cy="${y + 32}" r="3" fill="${i % 2 ? '#FFF1DC' : a}"/>`).join('')}`;
  const LEAF = `<svg viewBox="0 0 216 346" preserveAspectRatio="none" aria-hidden="true"><path d="M3 346V104Q3 3 108 3t105 101v242z" fill="#96592E" stroke="${INK}" stroke-width="6"/><path d="M42 40v306M75 14v332M108 3v343M141 14v332M174 40v306" stroke="#5E3218" stroke-width="3"/>
    ${band(98, '#C4392F', '#E9B44C')}${band(194, '#2E8B62', '#E9B44C')}${band(290, '#C4392F', '#2E8B62')}<path d="M3 346V104Q3 3 108 3t105 101v242z" fill="none" stroke="${INK}" stroke-width="6"/>
    <circle cx="24" cy="166" r="6" fill="#E9B44C" stroke="${INK}" stroke-width="3"/><circle cx="24" cy="180" r="13" fill="none" stroke="#E9B44C" stroke-width="6"/></svg>`;
  const FRAME = `<svg viewBox="0 0 300 400" aria-hidden="true"><path fill-rule="evenodd" d="M2 400V46h14l14-34 14 34h32l14-34 14 34h32l14-34 14 34h32l14-34 14 34h32l14-34 14 34h14v354zM42 400V158Q42 54 150 54t108 104v242z" fill="#BE8658" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M2 56h296" stroke="#8D5A35" stroke-width="5"/>
    <g fill="#5A3420">${[86, 122, 158, 194, 230, 266, 302, 338].map((y) => tri(10, y, 22, 20, '#5A3420') + tri(268, y, 22, 20, '#5A3420')).join('')}</g></svg>`;
  const door = (o = '0', room = '') => `<div class="door" data-o="${o}"><div class="room">${room}</div><div class="leaf">${LEAF}</div>${FRAME}</div>`;
  const FIRE = `<svg class="fire" viewBox="0 0 120 120" aria-hidden="true"><g><path class="fl" d="M60 12c22 26 34 40 30 62-4 20-18 26-30 26s-28-8-30-26c-2-16 12-22 14-38 8 6 8 14 8 20 8-12 12-26 8-44z" fill="#F0562B"/><path class="fl" d="M62 38c14 18 20 28 17 42-3 12-11 18-19 18s-18-6-19-18c-1-12 8-14 9-24 6 4 6 8 6 12 5-8 8-18 6-30z" fill="#FF9A3D"/><path class="fl" d="M60 64c8 10 11 16 9 24-2 6-5 9-9 9s-9-3-10-9c0-8 8-12 10-24z" fill="#FFE08A"/></g><path d="M18 98l84 16M102 98l-84 16" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M18 98l84 16M102 98l-84 16" stroke="#8A5430" stroke-width="9" stroke-linecap="round"/></svg>`;

  const hero = () => `<div class="gate">${door('ajar')}<div style="position:relative;padding-bottom:26%"><h1><span class="o">برا</span><span class="i">السالفة</span></h1>${FIRE}</div></div>`;

  // ---------- البطاقة السرية: الحركة نفسها والألوان نفسها للجميع حتى ما يُعرف الدور من بعيد ----------
  const secretHTML = (s) => (s.role === 'in' ? `<div><small>السالفة عن</small><b>${esc(s.t)}</b><small>لمّح… ولا تفضحها</small></div>` : `<div><small>الفئة: ${esc(s.cat)}</small><b>أنت برا السالفة</b><small>سايرهم… ولا تنكشف</small></div>`);
  const holdCard = () => `<div class="hold" id="hold" role="button" tabindex="0" aria-label="اضغط مطوّلًا حتى تشوف بطاقتك">${door('0')}<div class="tip">اضغط مطوّلًا تشوف سرّك</div></div>`;
  function bindHold(sc, get, onSeen) { const d = $('#hold .door', sc), rm = $('.room', d); return U.hold($('#hold', sc), { open: () => { const s = get(); rm.innerHTML = s ? secretHTML(s) : '<div><small>لحظة…</small></div>'; d.dataset.o = '1'; }, close: () => { d.dataset.o = '0'; rm.innerHTML = ''; }, onSeen: () => { if (get()) onSeen(); } }); }
  function bindPeek(sc, get) { const b = $('#peek', sc); if (!b) return; let box = null; U.hold(b, { open: () => { const s = get(); if (!s || box) return; box = document.createElement('div'); box.className = 'peekbox'; box.innerHTML = `<div class="in">${secretHTML(s)}</div>`; document.body.append(box); }, close: () => { if (box) { box.remove(); box = null; } } }); }
  const PEEK = '<button type="button" class="peek" id="peek">اضغط مطوّلًا: بطاقتي</button>';

  // ---------- الأسئلة ----------
  const arrow = '<svg viewBox="0 0 46 30" aria-hidden="true"><path d="M42 15H8M19 4L7 15l12 11" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const duo = (a, b, t) => `<div class="duo"><div class="who">${av(a, 1)}<b>${esc(a.n)}</b><small>يسأل</small></div><div class="to">${arrow}</div><div class="who">${av(b, 4)}<b>${esc(b.n)}</b><small>يجاوب</small></div></div>`;
  const tips = (cat, name) => { const c = W.cat(cat); return K.shuffle((c ? c.ask : []).concat(K.shuffle(W.ASK).slice(0, c ? 4 : 12))).map((q) => q.replace('{س}', name)); };
  function bindTips(sc, cat, name) { const b = $('#tipBtn', sc); if (!b) return; let l = [], box = $('#tipBox', sc); b.onclick = () => { if (!l.length) l = tips(cat, name); box.hidden = false; $('p', box).textContent = l.pop(); M.land(box, { y: 24, scale: 0.9, dur: 420 }); b.textContent = 'غيره'; snd('card', { vol: 0.5 }); }; }
  const TIP = '<div class="card hint" id="tipBox" hidden><p></p></div><button type="button" class="btn wide" id="tipBtn">ما عندي سؤال، اقترح لي</button>';

  // ---------- الكشف: صمت قصير، ثم العدّ، ثم الباب، ثم الاحتفال ----------
  async function reveal(box, { n, P, votes, f, alive, big }) {
    const rd = M.reduced(), hush = document.createElement('div'); hush.className = 'hush'; hush.textContent = pick(['لحظة الحقيقة…', 'اسكتوا شوي…', 'مستعدييين؟!']); document.body.append(hush);
    await sleep(rd ? 500 : 1100); hush.remove(); if (!alive()) return;
    box.innerHTML = '<p class="big">على مين الأصوات؟</p><div id="tb" style="width:100%;align-self:center"></div><p></p>';
    const T = await U.tallyShow($('#tb', box), { n, P, votes, alive }); if (!alive()) return;
    const caught = T.one === f, F = P(f); await sleep(rd ? 600 : 900); if (!alive()) return;
    if (!caught) { box.firstElementChild.textContent = T.tie ? 'راس براس! تعادل…' : T.one == null ? 'ما اتفقتوا على أحد' : `${P(T.one).n} كان معنا في السالفة!`; M.word(box.firstElementChild); snd('tap2', { rate: 0.7 }); await sleep(rd ? 900 : 1500); if (!alive()) return; }
    box.innerHTML = `<p class="big" id="rt">${caught ? 'واللي برا السالفة…' : 'واللي برا السالفة كان…'}</p><div class="stagebox">${door(caught ? '1' : '0')}<div class="act">${av(F, caught ? 4 : 2)}</div><div class="dust"></div></div><p class="big" id="rn">&nbsp;</p>`;
    const d = $('.door', box), act = $('.act', box), rn = $('#rn', box), say = (h) => { rn.innerHTML = h; M.word(rn); };
    if (caught) {
      M.anim(act, [{ transform: 'translateY(-34%) scale(.62)' }, { transform: 'none' }], { duration: rd ? 1 : 620, easing: M.E.io }); await sleep(rd ? 200 : 720); if (!alive()) return;
      d.classList.add('slam'); d.dataset.o = '0'; snd('slam', { vol: 0.95 }); setTimeout(() => { if (alive()) { M.shake(box); dust(box); M.pop(act, 1.2); } }, 250); await sleep(420); if (!alive()) return;
      say(`<span style="color:var(--in)">${esc(F.n)}</span> برا السالفة!`); const r = act.getBoundingClientRect(); M.ring(r.left + r.width / 2, r.top + r.height / 2, 'var(--in)', 240); M.sparks(r.left + r.width / 2, r.top, ['#FF8A3D', '#FFE08A', '#fff'], 18, 120);
    } else {
      await sleep(rd ? 200 : 500); if (!alive()) return; d.dataset.o = '1'; snd('creak'); say(`<span style="color:var(--off)">${esc(F.n)}</span>… ونجا!`); await sleep(520); if (!alive()) return;
      act.innerHTML = av(F, 6); M.anim(act, [{ transform: 'none' }, { transform: 'translateY(-8%) rotate(-6deg)', offset: 0.3 }, { transform: 'translateY(-14%) rotate(6deg)', offset: 0.6 }, { transform: 'translateY(-34%) scale(.66)' }], { duration: rd ? 1 : 900, easing: M.E.sine }); snd('flare', { vol: 0.6 });
      const r = act.getBoundingClientRect(); M.sparks(r.left + r.width / 2, r.top, ['#7DBDF0', '#fff', '#FFE08A'], 18, 120);
    }
    return { T, caught };
  }
  function dust(box) { if (M.reduced()) return; const w = $('.dust', box); if (!w) return; for (let i = 0; i < 9; i++) { const e = document.createElement('i'); e.style.left = 8 + i * 10 + '%'; w.append(e); const s = i < 4 ? -1 : 1; M.anim(e, [{ transform: 'scale(.3)', opacity: 0.75 }, { transform: `translate(${s * (20 + 9 * Math.abs(4 - i))}px,-${16 + (i % 3) * 14}px) scale(${1.4 + (i % 2) * 0.6})`, opacity: 0 }], { duration: 760, easing: M.E.out }).onfinish = () => e.remove(); } }

  // ---------- نهاية الجولة ----------
  const LINE = { gok: (F, p) => `${esc(F.n)} عرفها وهو برا! ${plus(p.g)}`, gno: () => pick(['وييين! ما عرفها', 'أفا! الجواب غلط']), esc: (F, p) => `${esc(F.n)} نجا من التصويت ${plus(p.e)}` };
  const six = (words, o, dis) => `<div class="six">${o.map((w, i) => `<button type="button" class="opt" data-g="${i}" ${dis ? 'disabled' : ''}><span>${esc(words[w].t)}</span></button>`).join('')}</div>`;

  LammaGames.barra = {
    id: 'barra', n: 'برا السالفة', s: 'الكل يعرف الكلمة إلا واحد', min: 3, max: 10, theme: 'barra', tag: 'كلكم في السالفة إلا واحد. اسألوا بذكاء، ولا تفضحونها له.', hero, REVEAL: 10500,
    steps: [['شوف سرّك', 'كلكم عندكم الكلمة إلا واحد'], ['اسأل وجاوب', '«فلان يسأل فلان» بالدور'], ['صوّت', 'مين اللي برا السالفة؟']],
    parts: { door, holdCard, bindHold, bindPeek, PEEK, duo, bindTips, TIP, reveal, six, LINE, secretHTML, FIRE },
    scenes: {
      look: (X) => ({
        html: `<section class="scene center"><div><p class="muted">الفئة</p><h2 class="big">${esc(X.cat)}</h2></div>
          ${X.me == null ? `<div style="width:min(62vw,280px)">${door('0')}</div><p class="big">الكل يشوف بطاقته…</p>` : `${holdCard()}<p class="muted">غطّ شاشتك بيدك، وارفع إصبعك تختفي</p>`}
          <p class="muted" id="cnt"></p>${X.me == null ? '' : '<div class="dock" style="width:100%"><button class="btn main wide" id="okBtn" disabled>شوف بطاقتك أول</button></div>'}</section>`,
        on(sc) {
          M.land($('.door', sc), { y: 40, scale: 0.9 }); if (X.me == null) return; const ok = $('#okBtn', sc); let sent = false;
          this.up = bindHold(sc, X.secret, () => { if (!sent) { ok.disabled = false; ok.textContent = 'شفتها، جاهز'; } }); ok.onclick = () => { sent = true; ok.disabled = true; ok.textContent = 'ننتظر الباقين…'; X.act.seen(); };
          if (X.flag('sn', X.me)) { sent = true; ok.textContent = 'ننتظر الباقين…'; }
        },
        patch(sc) { $('#cnt', sc).textContent = `جاهزين ${ar(X.count('sn'))} من ${ar(X.n - X.gone())}`; }
      }),
      ask: (X) => {
        const [a, b] = X.pair(), A = X.P(a), B = X.P(b), ask = X.me === a, ans = X.me === b, h = hash(X.r + ':' + X.qi), T = tips(X.rd.cat, B.n);
        const talk = X.demo && (A.b || (B.b && !ask)) ? `<div class="card hint">${A.b ? `<p>«${esc(T[h % T.length])}»</p>` : ''}${B.b && !ask ? `<span class="muted">${esc(B.n)}: ${pick(['إيه… على حسب', 'مو دايم صراحة', 'والله قريب مني الحين', 'أكيد، مين ما يعرفه', 'سؤالك غريب… بس إيه', 'مرة وحدة وتبت'])}</span>` : ''}</div>` : '';
        return {
          html: `<section class="scene center"><p class="muted">${esc(X.cat)}</p>${duo(A, B)}<h2 class="big">${ask ? `اسأل ${esc(B.n)}` : ans ? `${esc(A.n)} بيسألك… ركّز` : 'اسمعوا الجواب زين'}</h2>${talk}
            ${X.set.tq ? U.bar() : ''}<div class="dots">${X.pairs.map((_, i) => `<i class="${i < X.qi ? 'd' : i === X.qi ? 'n' : ''}"></i>`).join('')}</div>${ask ? TIP : ''}
            <div class="dock" style="width:100%">${ask || ans || X.host ? `<button class="btn ${ask || ans ? 'main' : ''} wide" id="nx">${ask || ans ? 'تم الجواب، اللي بعده' : 'اللي بعده'}</button>` : ''}${X.me == null ? '' : PEEK}</div></section>`,
          on(sc) { const w = $$('.who', sc); M.land(w[0], { y: 0, scale: 0.6 }); M.land(w[1], { delay: 160, y: 0, scale: 0.6 }); M.word($('h2', sc), 120); if (ask || ans) snd('stick', { vol: 0.8 }); bindTips(sc, X.rd.cat, B.n); bindPeek(sc, X.secret); const n = $('#nx', sc); if (n) n.onclick = () => { n.disabled = true; X.act.nextQ(); }; },
          patch() {}, tick(sc) { if (X.set.tq) U.setBar($('#bar', sc), X.qat + X.set.tq * 1000 - X.now(), X.set.tq * 1000); }
        };
      },
      talk: (X) => ({
        html: `<section class="scene center"><div style="width:min(44vw,190px)">${FIRE.replace('class="fire"', 'class="fire" style="position:static;width:100%"')}</div><h2 class="big">آخر كلام… مين شاكّين فيه؟</h2><p class="muted">التصويت يبدأ بعد شوي</p>${U.bar()}<div class="dock" style="width:100%">${X.host ? '<button class="btn main wide" id="vb">يلا نصوّت</button><button class="btn wide" id="mb">لفّة أسئلة زيادة</button>' : ''}${X.me == null ? '' : PEEK}</div></section>`,
        on(sc) { M.word($('h2', sc)); bindPeek(sc, X.secret); if (X.host) { $('#vb', sc).onclick = () => X.act.vote(); $('#mb', sc).onclick = () => X.act.lap(); } }, patch() {}, tick(sc) { U.setBar($('#bar', sc), X.left(), 30000); }
      }),
      vote: (X) => {
        const can = X.me != null && !X.flag('lv', X.me), ids = [...Array(X.n).keys()].filter((i) => i !== X.me);
        return {
          html: `<section class="scene center"><h2 class="big">مين اللي برا السالفة؟</h2>${U.bar()}<div class="votes${ids.length === 9 || ids.length === 6 || ids.length === 5 ? ' n9' : ''}" style="width:100%">${ids.map((i) => `<button type="button" class="opt" data-i="${i}" ${can ? '' : 'disabled'} aria-pressed="false">${av(X.P(i))}<span>${esc(X.P(i).n)}</span></button>`).join('')}</div><p class="muted" id="cnt"></p>${can ? '<div class="dock" style="width:100%"><button class="btn main wide" id="vb" disabled>اختر واحد</button></div>' : ''}</section>`,
          on(sc) {
            M.word($('h2', sc)); M.stagger($$('.opt', sc), M.land, { y: 40, scale: 0.7 }); snd('deal', { vol: 0.6 }); if (!can) return; let sel = null; const b = $('#vb', sc);
            const done = () => { b.disabled = true; b.textContent = 'صوتك وصل'; $$('.opt', sc).forEach((x) => { x.disabled = true; }); }; if (X.flag('vd', X.me)) return done();
            $('.votes', sc).onclick = (e) => { const o = e.target.closest('.opt'); if (!o || o.disabled) return; sel = +o.dataset.i; $$('.opt', sc).forEach((x) => x.setAttribute('aria-pressed', String(x === o))); M.pop($('.av', o), 1.15); b.disabled = false; b.textContent = `هو ${X.P(sel).n}، ثبّت`; };
            b.onclick = () => { if (sel == null) return; done(); snd('stamp', { vol: 0.7 }); X.act.sendVote(sel).catch(() => { b.disabled = false; b.textContent = 'ما وصل، أعد'; $$('.opt', sc).forEach((x) => { x.disabled = false; }); }); };
          },
          patch(sc) { $('#cnt', sc).textContent = `صوّتوا ${ar(X.count('vd'))} من ${ar(X.n - X.gone())}`; }, tick(sc) { U.setBar($('#bar', sc), X.left(), X.set.tv * 1000); }
        };
      },
      out: (X) => {
        let run = false;
        return { html: `<section class="scene"><div class="show" id="show"></div>${X.host ? '<button class="btn link" id="sk">تخطّي</button>' : ''}</section>`,
          on(sc) { if (X.host) $('#sk', sc).onclick = () => X.act.skip(); this.patch(sc); },
          patch(sc) { if (run || X.sec.f == null) return; run = true; reveal($('#show', sc), { n: X.n, P: X.P, votes: X.sec.votes, f: X.sec.f, alive: () => sc.isConnected }); } };
      },
      guess: (X) => {
        const F = X.P(X.sec.f), mine = X.me != null && X.me === X.sec.f;
        return {
          html: `<section class="scene center"><div style="width:110px">${av(F, 1)}</div><h2 class="big">${mine ? 'فرصتك الأخيرة: وش السالفة؟' : `${esc(F.n)} يحاول يعرف السالفة…`}</h2><p class="muted">${mine ? 'اضغط وحدة بس، ما فيه تراجع' : 'لا تلمّحون له!'}</p>${U.bar()}<div id="six" style="width:100%"></div></section>`,
          on(sc) { M.word($('h2', sc)); this.patch(sc); },
          patch(sc) {
            const o = X.opts(), b = $('#six', sc); if (!o || b.dataset.k) return; b.dataset.k = '1'; b.innerHTML = six(X.words, o, !mine); M.stagger($$('.opt', b), M.land, { y: 40, scale: 0.7 }); snd('deal', { vol: 0.6 });
            if (mine) b.onclick = (e) => { const x = e.target.closest('.opt'); if (!x || b.dataset.s) return; b.dataset.s = '1'; x.setAttribute('aria-pressed', 'true'); $$('.opt', b).forEach((y) => { y.disabled = true; }); snd('stamp'); X.act.guess(+x.dataset.g); };
          }, tick(sc) { U.setBar($('#bar', sc), X.left() - 1000, 20000); }
        };
      },
      end: (X) => {
        const R = X.res, F = R ? X.byId(R.f) : null, bad = !R || R.x === 'void', p = X.set.pts, o = X.opts(), gi = X.gu();
        const why = { fake: `${F ? esc(F.n) : 'اللاعب'} طلع… وكان هو برا السالفة!`, few: 'صرتوا أقل من ثلاثة', deal: 'ما اكتمل التوزيع', host: 'المشرف ألغى الجولة' }[X.vo] || 'الجولة انلغت';
        const last = X.st.k >= X.set.R && !bad;
        return {
          html: `<section class="scene center">${bad ? `<h2 class="big">${why}</h2><p class="muted">بلا نقاط. نوزّع من جديد بكلمة ثانية</p>` : `<div><p class="muted">السالفة كانت</p><p class="word">${esc(R.t)}</p></div><h2 class="big">${LINE[R.x](F, p)}</h2>${R.x === 'gno' && o && gi != null ? `<p class="muted">اختار «${esc(X.words[o[gi]].t)}»</p>` : ''}${R.x === 'gno' ? `<p class="muted">${plus(p.h)} لمن صوّت عليه، و${plus(p.r)} لبقية الفريق</p>` : ''}`}
            <div id="rk" style="width:100%"></div><div class="dock" style="width:100%">${X.host ? `<button class="btn main wide" id="nb">${last ? 'ورّنا النتيجة' : 'جولة ثانية'}</button>${last ? '' : '<button class="btn link" id="eb">نختم اللعبة</button>'}` : '<p class="muted">المشرف يبدأ الجاية</p>'}</div></section>`,
          on(sc) {
            if (!bad) { M.word($('.word', sc)); const w = $('.word', sc).getBoundingClientRect(); setTimeout(() => { if (sc.isConnected) M.sparks(w.left + w.width / 2, w.top + w.height / 2, ['#FF8A3D', '#E9B44C', '#fff'], 16, 120); }, 200); snd(R.x === 'gno' ? 'thud' : 'flare', { vol: 0.8 }); if (R.d && R.d[X.meId]) M.confetti($('#confetti'), { count: 70, dur: 2000 }); }
            const a = X.ranking(), b = X.ranking(true); U.rankShow($('#rk', sc), b, a, X.meId);
            if (X.host) { $('#nb', sc).onclick = () => (last ? X.act.podium() : X.act.next()); const e = $('#eb', sc); if (e) e.onclick = () => X.act.podium(); }
          }, patch() {}
        };
      }
    }
  };
})();
