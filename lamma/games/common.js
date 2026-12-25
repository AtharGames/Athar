/* =========================================================
   لَمّة | المشاهد المشتركة لألعاب «الدور السري» الثلاث: البطاقة، التصويت، الفرصة الأخيرة، نهاية الجولة
   LammaCommon(T) ترجّع المشاهد بنصوص اللعبة وغلاف بطاقتها:
     T.card(s) محتوى البطاقة   T.cover(room) غلافها ([data-o] و .room)   T.reveal(box, o) الكشف
     T.voteQ, T.guessMine, T.guessOther(F), T.wordLead, T.gone(name), T.line {gok, gno, esc}
     T.voteTop(X) و T.endTop(X, R) إضافة فوق التصويت والنهاية (لوحة شخبطة مثلًا)
   ========================================================= */
window.LammaGames = window.LammaGames || {};
window.LammaCommon = (T) => {
  'use strict';
  const U = window.LUI, { $, $$, ar, esc, plus, snd, av, M } = U;
  const holdCard = () => `<div class="hold" id="hold" role="button" tabindex="0" aria-label="اضغط مطوّلًا حتى تشوف بطاقتك">${T.cover('')}<div class="tip">اضغط مطوّلًا تشوف سرّك</div></div>`;
  function bindHold(sc, get, onSeen) { const d = $('#hold [data-o]', sc), rm = $('.room', d); return U.hold($('#hold', sc), { open: () => { const s = get(); rm.innerHTML = s ? T.card(s) : '<div><small>لحظة…</small></div>'; d.dataset.o = '1'; }, close: () => { d.dataset.o = '0'; rm.innerHTML = ''; }, onSeen: () => { if (get()) onSeen(); } }); }
  function bindPeek(sc, get) { const b = $('#peek', sc); if (!b) return; let box = null; U.hold(b, { open: () => { const s = get(); if (!s || box) return; box = document.createElement('div'); box.className = 'peekbox'; box.innerHTML = `<div class="in">${T.card(s)}</div>`; document.body.append(box); }, close: () => { if (box) { box.remove(); box = null; } } }); }
  const PEEK = '<button type="button" class="peek" id="peek">اضغط مطوّلًا: بطاقتي</button>';
  const six = (words, o, dis) => `<div class="six">${o.map((w, i) => `<button type="button" class="opt" data-g="${i}" ${dis ? 'disabled' : ''}><span>${esc(words[w].t)}</span></button>`).join('')}</div>`;

  const scenes = {
    look: (X) => ({
      html: `<section class="scene center"><div><p class="muted">الفئة</p><h2 class="big">${esc(X.cat)}</h2></div>
        ${X.me == null ? `<div style="width:min(62vw,280px)">${T.cover('')}</div><p class="big">الكل يشوف بطاقته…</p>` : `${holdCard()}<p class="muted">غطّ شاشتك بيدك، وارفع إصبعك تختفي</p>`}
        <p class="muted" id="cnt"></p>${X.me == null ? '' : '<div class="dock" style="width:100%"><button class="btn main wide" id="okBtn" disabled>شوف بطاقتك أول</button></div>'}</section>`,
      on(sc) {
        M.land($('[data-o]', sc), { y: 40, scale: 0.9 }); if (X.me == null) return; const ok = $('#okBtn', sc); let sent = false;
        this.up = bindHold(sc, X.secret, () => { if (!sent) { ok.disabled = false; ok.textContent = 'شفتها، جاهز'; } }); ok.onclick = () => { sent = true; ok.disabled = true; ok.textContent = 'ننتظر الباقين…'; X.act.seen(); };
        if (X.flag('sn', X.me)) { sent = true; ok.textContent = 'ننتظر الباقين…'; }
      },
      patch(sc) { $('#cnt', sc).textContent = `جاهزين ${ar(X.count('sn'))} من ${ar(X.n - X.gone())}`; }
    }),
    vote: (X) => {
      const can = X.me != null && !X.flag('lv', X.me), ids = [...Array(X.n).keys()].filter((i) => i !== X.me && !X.flag('lv', i));
      return {
        html: `<section class="scene center"><h2 class="big">${T.voteQ}</h2>${T.voteTop ? T.voteTop(X) : ''}${U.bar()}<div class="votes${[5, 6, 9].includes(ids.length) ? ' n9' : ''}" style="width:100%">${ids.map((i) => `<button type="button" class="opt" data-i="${i}" ${can ? '' : 'disabled'} aria-pressed="false">${av(X.P(i))}<span>${esc(X.P(i).n)}</span></button>`).join('')}</div><p class="muted" id="cnt"></p>${can ? '<div class="dock" style="width:100%"><button class="btn main wide" id="vb" disabled>اختر واحد</button></div>' : ''}</section>`,
        on(sc) {
          M.word($('h2', sc)); if (T.voteOn) T.voteOn(sc, X); M.stagger($$('.opt', sc), M.land, { y: 40, scale: 0.7 }); snd('deal', { vol: 0.6 }); if (!can) return; let sel = null; const b = $('#vb', sc);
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
        patch(sc) { if (run || X.sec.f == null) return; run = true; T.reveal($('#show', sc), { n: X.n, P: X.P, votes: X.sec.votes, f: X.sec.f, X, alive: () => sc.isConnected }); } };
    },
    guess: (X) => {
      if (X.sec.f == null) return { html: '<section class="scene center"></section>', on() {}, patch() {} };
      const F = X.P(X.sec.f), mine = X.me != null && X.me === X.sec.f;
      return {
        html: `<section class="scene center">${T.guessTop ? T.voteTop(X) : `<div style="width:110px">${av(F, 1)}</div>`}<h2 class="big">${mine ? T.guessMine : T.guessOther(F)}</h2><p class="muted">${mine ? 'اضغط وحدة بس، ما فيه تراجع' : 'لا تلمّحون له!'}</p>${U.bar()}<div id="six" style="width:100%"></div></section>`,
        on(sc) { M.word($('h2', sc)); if (T.guessTop) T.voteOn(sc, X); this.patch(sc); },
        patch(sc) {
          const o = X.opts(), b = $('#six', sc); if (!o || b.dataset.k) return; b.dataset.k = '1'; b.innerHTML = six(X.words, o, !mine); M.stagger($$('.opt', b), M.land, { y: 40, scale: 0.7 }); snd('deal', { vol: 0.6 });
          if (mine) b.onclick = (e) => { const x = e.target.closest('.opt'); if (!x || b.dataset.s) return; b.dataset.s = '1'; x.setAttribute('aria-pressed', 'true'); $$('.opt', b).forEach((y) => { y.disabled = true; }); snd('stamp'); X.act.guess(+x.dataset.g); };
        }, tick(sc) { U.setBar($('#bar', sc), X.left() - 1000, 20000); }
      };
    },
    end: (X) => {
      const R = X.res, F = R ? X.byId(R.f) : null, bad = !R || R.x === 'void', p = X.set.pts, o = X.opts(), gi = X.gu();
      const why = { fake: T.gone(F ? esc(F.n) : 'اللاعب'), few: 'صرتوا أقل من ثلاثة', deal: 'ما اكتمل التوزيع', host: 'المشرف ألغى الجولة' }[X.vo] || 'الجولة انلغت';
      const last = X.st.k >= X.rounds && !bad;
      return {
        html: `<section class="scene center">${bad ? `<h2 class="big">${why}</h2><p class="muted">بلا نقاط. نوزّع من جديد بكلمة ثانية</p>` : `${T.endTop ? T.endTop(X, R) : ''}<div><p class="muted">${T.wordLead}</p><p class="word">${esc(R.t)}</p></div><h2 class="big">${T.line[R.x](F, p)}</h2>${R.x === 'gno' && o && gi != null ? `<p class="muted">اختار «${esc(X.words[o[gi]].t)}»</p>` : ''}${R.x === 'gno' ? `<p class="muted">${plus(p.h)} لمن صوّت عليه، و${plus(p.r)} لبقية الفريق</p>` : ''}`}
          <div id="rk" style="width:100%"></div>${U.endDock(X, last)}</section>`,
        on(sc) {
          if (!bad) { M.word($('.word', sc)); if (T.endOn) T.endOn(sc, X, R); const w = $('.word', sc).getBoundingClientRect(); setTimeout(() => { if (sc.isConnected) M.sparks(w.left + w.width / 2, w.top + w.height / 2, undefined, 16, 120); }, 200); snd(R.x === 'gno' ? 'thud' : 'flare', { vol: 0.8 }); if (R.d && R.d[X.meId]) M.confetti($('#confetti'), { count: 70, dur: 2000 }); }
          U.rankShow($('#rk', sc), X.ranking(true), X.ranking(), X.meId); U.bindEnd(sc, X, last);
        }, patch() {}
      };
    }
  };
  return { holdCard, bindHold, bindPeek, PEEK, six, scenes };
};
