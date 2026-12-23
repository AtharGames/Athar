/* =========================================================
   الحرباء | غابة ورقية ملونة (قصاصات بلا خطوط حبر، وظلال ورق)
   كلمة وحدة لكل لاعب خلال ١٥ ثانية، والحرباء لا تبدأ أبدًا
   الحركة المميزة: الحرباء تأخذ لون آخر كلمة، وإذا فازت بالتخمين خطفت الكلمة بلسانها
   ========================================================= */
(() => {
  'use strict';
  const U = window.LUI, { $, $$, ar, esc, plus, pick, sleep, snd, av, M, K, W, C } = U;

  // ---------- الحرباء: لون جسمها --ch يتبدل بنعومة ----------
  const cham = (o = {}) => `<svg class="cham${o.cls ? ' ' + o.cls : ''}" viewBox="0 0 320 210" aria-hidden="true" ${o.c ? `style="--ch:${o.c}"` : ''}>
    <path d="M-20 176q80-16 170-6t190-8v20q-90 12-190 6t-170 8z" fill="#8A5A33"/><path d="M-20 184q90-12 180-4t180-6v8q-90 12-190 6t-170 8z" fill="#6B4224"/><path d="M262 170q22-26 48-22-8 26-48 22z" fill="#2FA56A"/><path d="M20 172q-8-24-32-28 2 26 32 28z" fill="#F2B632"/>
    <g class="cb"><path d="M232 118q48-6 52 34t-34 42-32-26 16-20 14 14" fill="none" stroke="var(--ch)" stroke-width="17" stroke-linecap="round" class="p"/>
      <path class="f" d="M74 118q-2-62 58-66 26-22 52-4 58 6 66 66 2 34-38 38H112q-36-4-38-34z"/><path d="M104 66q10-16 26-12-6 40-2 82-14-2-22-12 2-30-2-58zM150 50q16-6 28 0 4 44 0 96h-24q6-46-4-96zM202 56q16 6 26 20-2 40-10 66h-14q6-46-2-86z" fill="#fff" opacity=".24"/>
      <path class="f" d="M36 108q-2-34 36-42 14-34 42-24 12 32 6 74-22 20-54 16-28-2-30-24z"/><path d="M78 62q14-24 34-18 6 14 6 30-20-14-40-12z" fill="#000" opacity=".14"/>
      <path d="M40 112q24 12 52 2" fill="none" stroke="#0E2E22" stroke-width="5" stroke-linecap="round"/>
      <circle cx="78" cy="88" r="20" fill="#fff" opacity=".4"/><circle cx="78" cy="88" r="14" fill="#FFFDF4"/><circle class="ey" cx="75" cy="88" r="6.5" fill="#0E2E22"/>
      <path class="p" d="M112 140l-8 28M196 142l10 26" fill="none" stroke="var(--ch)" stroke-width="17" stroke-linecap="round"/><path d="M92 174q14-14 26 0M194 174q14-14 26 0" fill="none" stroke="#0E2E22" stroke-width="6" stroke-linecap="round" opacity=".55"/></g></svg>`;
  const LEAFS = ['#0F7A58', '#2FA56A', '#F2B632', '#E4502E', '#5BB8A6'];
  const leaf = (c, st) => `<svg class="leafy" style="${st}" viewBox="0 0 120 160" aria-hidden="true"><path d="M60 4q62 62 40 116-14 32-40 36-26-4-40-36Q-2 66 60 4z" fill="${c}"/><path d="M60 20v128M60 60l26-20M60 60L34 40M60 90l30-22M60 90L30 68M60 118l24-18M60 118l-24-18" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".28" fill="none"/></svg>`;
  const hero = () => `<div class="hiro">${leaf(LEAFS[0], 'right:-6%;top:-8%;width:34%;rotate:24deg')}${leaf(LEAFS[2], 'left:-4%;top:2%;width:26%;rotate:-38deg')}${leaf(LEAFS[1], 'left:14%;top:-16%;width:24%;rotate:-12deg')}<h1>الحرباء</h1>${cham({ cls: 'cyc' })}</div>`;

  const cover = (room) => `<div class="flap" data-o="0"><div class="room">${room}</div><div class="cv r">${leaf('#0F7A58', 'inset:0;width:100%;height:100%')}</div><div class="cv l">${leaf('#2FA56A', 'inset:0;width:100%;height:100%')}</div></div>`;
  const T = {
    card: (s) => (s.role === 'in' ? `<div><small>الكلمة</small><b>${esc(s.t)}</b><small>لمّح لها بكلمة… بس لا تكشفها</small></div>` : `<div><small>الفئة: ${esc(s.cat)}</small><b>أنت الحرباء</b><small>تلوّن بكلام اللي قبلك</small></div>`),
    cover, voteQ: 'مين الحرباء؟', guessMine: 'فرصتك الأخيرة: اخطف الكلمة!', guessOther: (F) => `${esc(F.n)} يحاول يخطف الكلمة…`, wordLead: 'الكلمة كانت', gone: (n) => `${n} طلع… وكان هو الحرباء!`,
    line: { gok: (F, p) => `${esc(F.n)} خطفها بلسانه! ${plus(p.g)}`, gno: () => pick(['طاح اللسان… ما خطفها', 'أفا! الجواب غلط']), esc: (F, p) => `${esc(F.n)} تلوّن ونجا ${plus(p.e)}` },
    voteTop: (X) => tags(X, 'sm'), reveal,
    endTop: (X, R) => (R.x === 'gok' ? `<div class="snatch"><b class="prey">${esc(R.t)}</b><svg class="tng" viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 10H196" stroke="#F0668A" stroke-width="12" stroke-linecap="round"/></svg>${cham({ c: '#E4502E' })}</div>` : ''),
    endOn(sc) { // اللسان يطلع، يلقط الكلمة، ويرجع فيها
      const b = $('.snatch', sc); if (!b) return; const t = $('.tng', b), p = $('.prey', b), rd = M.reduced(); if (rd) return;
      M.anim(t, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)', offset: 0.3 }, { transform: 'scaleX(1)', offset: 0.42 }, { transform: 'scaleX(0)' }], { duration: 1100, delay: 500, easing: M.E.io }); const d = b.clientWidth * 0.5;
      M.anim(p, [{ transform: 'none', opacity: 1 }, { transform: 'none', opacity: 1, offset: 0.42 }, { transform: `translateX(${d}px) scale(.18)`, opacity: 1, offset: 0.96 }, { transform: `translateX(${d}px) scale(0)`, opacity: 0 }], { duration: 1100, delay: 500, easing: M.E.io });
      setTimeout(() => { if (b.isConnected) snd('tape', { vol: 0.8, rate: 1.4 }); }, 700); setTimeout(() => { if (b.isConnected) { M.pop($('.cham', b), 1.16); snd('tap2', { rate: 0.7 }); } }, 1600);
    }
  };
  const Z = window.LammaCommon(T);

  // ---------- الكلمات المعلّقة على الغصن ----------
  const order = (X) => (X.go == null ? [] : [...Array(X.n).keys()].map((t) => X.turn(t)));
  function tags(X, cls = '') { return `<div class="tags ${cls}">${order(X).map((i, t) => { const w = X.said(i), p = X.P(i), now = X.st.ph === 'word' && t === X.qi; return `<div class="tg${w ? ' ok' : ''}${now ? ' now' : ''}" data-i="${i}" style="--c:${C.color(p.av)}">${av(p)}<b>${w ? esc(w) : now ? '…' : X.st.ph === 'word' && t > X.qi ? '&nbsp;' : X.flag('lv', i) ? 'طلع' : 'ما لحق'}</b><small>${esc(p.n)}</small></div>`; }).join('')}</div>`; }
  const lastColor = (X) => { let c = '#2FA56A'; order(X).forEach((i) => { if (X.said(i)) c = C.color(X.P(i).av); }); return c; };

  async function reveal(box, { n, P, votes, f, alive }) {
    const rd = M.reduced(), h = document.createElement('div'); h.className = 'hush'; h.textContent = pick(['لا أحد يتحرك…', 'شوفوا بين الأوراق…', 'لحظة الحقيقة…']); document.body.append(h); await sleep(rd ? 500 : 1100); h.remove(); if (!alive()) return;
    box.innerHTML = '<p class="big">على مين الأصوات؟</p><div id="tb" style="width:100%;align-self:center"></div><p></p>'; const R = await U.tallyShow($('#tb', box), { n, P, votes, alive }); if (!alive()) return;
    const caught = R.one === f, F = P(f); await sleep(rd ? 600 : 900); if (!alive()) return;
    if (!caught) { box.firstElementChild.textContent = R.tie ? 'راس براس! تعادل…' : R.one == null ? 'ما اتفقتوا على أحد' : `${P(R.one).n} مو الحرباء!`; M.word(box.firstElementChild); snd('tap2', { rate: 0.7 }); await sleep(rd ? 900 : 1500); if (!alive()) return; }
    box.innerHTML = `<p class="big">${caught ? 'والحرباء…' : 'والحرباء كان…'}</p><div class="den">${[[0, '-8%', '2%', 14], [1, '60%', '-4%', -20], [2, '22%', '-12%', 4], [3, '74%', '40%', 30], [4, '-12%', '46%', -30]].map(([c, l, t, r]) => leaf(LEAFS[c], `left:${l};top:${t};width:40%;rotate:${r}deg`)).join('')}<div class="hid">${cham({ c: caught ? '#2FA56A' : '#E4502E' })}<span class="rider">${av(F, caught ? 4 : 2)}</span></div></div><p class="big" id="rn">&nbsp;</p>`;
    const hid = $('.hid', box), ch = $('.cham', box), rn = $('#rn', box), say = (x) => { rn.innerHTML = x; M.word(rn); }, rid = $('.rider', box); if (caught) { hid.style.opacity = 0.14; rid.style.opacity = 0; }
    await sleep(rd ? 200 : 600); if (!alive()) return;
    if (caught) {
      for (const c of ['#F2B632', '#5B8DEF', '#9061DC', '#E4502E']) { ch.style.setProperty('--ch', c); hid.style.opacity = Math.min(1, +hid.style.opacity + 0.24); snd('page', { vol: 0.5, rate: 1.2 }); await sleep(rd ? 60 : 210); if (!alive()) return; }
      hid.style.opacity = 1; rid.style.opacity = 1; M.land(rid, { y: -40, scale: 0.3 }); $$('.leafy', box).forEach((l, i) => M.anim(l, [{ transform: 'none' }, { transform: `translate(${i % 2 ? 60 : -60}%, ${i > 2 ? 40 : -50}%) rotate(${i % 2 ? 40 : -40}deg)`, opacity: 0.2 }], { duration: rd ? 1 : 620, easing: M.E.out })); snd('thud', { vol: 0.9 }); M.shake(box); say(`<span style="color:var(--in)">${esc(F.n)}</span> هو الحرباء!`);
      const r = hid.getBoundingClientRect(); M.ring(r.left + r.width / 2, r.top + r.height / 2, '#E4502E', 260); M.sparks(r.left + r.width / 2, r.top + r.height / 2, LEAFS, 20, 140);
    } else {
      say(`<span style="color:var(--in)">${esc(F.n)}</span>… وتلوّن ونجا!`); snd('cloth', { vol: 0.8 }); await sleep(rd ? 200 : 900); if (!alive()) return; ch.style.setProperty('--ch', '#0F7A58'); await sleep(rd ? 100 : 500); if (!alive()) return; hid.style.opacity = 0.2; rid.style.opacity = 1; M.anim(hid, [{ transform: 'none' }, { transform: 'translateX(-8%) translateY(4%)' }], { duration: rd ? 1 : 800, easing: M.E.sine });
    }
  }

  // تحقق الكلمة على جوال صاحبها. الحرباء لا يُقال لها إن كلمتها هي السر، لأن المنع نفسه يكشفه لها
  function check(X, v) {
    const s = X.secret(); if (!v) return 'اكتب كلمة'; if (/\s/.test(v)) return 'كلمة وحدة بس، بلا مسافات'; if (!/^[\p{L}\p{M}\p{N}]+$/u.test(v)) return 'حروف بس'; if (U.rude(v)) return 'خلّها مؤدبة شوي';
    if (order(X).some((i) => X.said(i) && K.kin(X.said(i), v))) return 'انقالت قبلك، غيّرها'; if (s && s.role === 'in' && K.near(v, s.t)) return 'هذي تفضح الكلمة! غيرها'; return '';
  }

  LammaGames.hirba = {
    id: 'hirba', n: 'الحرباء', s: 'كلمة وحدة تكفي تفضحك', min: 3, max: 8, tag: 'كلكم تعرفون الكلمة إلا الحرباء. لمّحوا بكلمة وحدة، وشوفوا مين يتلوّن.', hero, starts: true, first: 'word', wait: () => cham({ cls: 'cyc' }),
    talk: (X) => X.set.td * 1000, REVEAL: () => 10500, key: () => '', cham, leaf,
    scenes: { ...Z.scenes,
      word: (X) => {
        let mode = '', auto = false, seen = -1;
        return {
          html: `<section class="scene center"><p class="muted">الفئة: ${esc(X.cat)}</p><div class="perch">${cham({ c: lastColor(X) })}</div><h2 class="big" id="wq"></h2>${U.bar()}<div id="wt" style="width:100%"></div><div class="dock" style="width:100%" id="wd"></div></section>`,
          on(sc) { M.land($('.cham', sc), { y: 20, scale: 0.8 }); },
          patch(sc) {
            const t = X.turn(), done = X.qi >= X.n, mine = !done && t === X.me && X.said(t) == null, cnt = order(X).filter((i) => X.said(i)).length, k = X.qi + ':' + cnt;
            if ($('#wt', sc).dataset.k !== k) { $('#wt', sc).dataset.k = k; $('#wt', sc).innerHTML = tags(X); $('.cham', sc).style.setProperty('--ch', lastColor(X)); if (cnt > seen && seen >= 0) { const l = $$('.tg.ok', sc).pop(); if (l) M.land(l, { y: -30, scale: 0.5 }); M.pop($('.perch', sc), 1.05); snd('page', { vol: 0.7 }); } seen = cnt; }
            const m = done ? 'done' : mine ? 'me' : 'w' + t; if (m === mode) return; mode = m; auto = false; const q = $('#wq', sc), d = $('#wd', sc), P0 = X.me == null ? '' : Z.PEEK;
            q.textContent = done ? 'خلصت الكلمات' : mine ? 'دورك! كلمة وحدة بس' : `دور ${X.P(t).n}…`; M.word(q);
            d.innerHTML = mine ? `<p class="err" id="we" role="alert"></p><form id="wf" class="row" style="flex-wrap:nowrap"><input class="field" id="wi" maxlength="14" autocomplete="off" autocapitalize="off" enterkeyhint="send" placeholder="تلميحك" aria-label="كلمتك" style="flex:1 1 0"><button class="btn main" style="flex:0 0 auto">علّقها</button></form>${P0}` : P0;
            Z.bindPeek(sc, X.secret); if (!mine) return; snd('stick', { vol: 0.9 }); if (navigator.vibrate) try { navigator.vibrate(40); } catch { /* تجاهل */ }
            const i = $('#wi', sc); i.focus({ preventScroll: true });
            const send = (v) => { auto = true; $$('#wf *', sc).forEach((x) => { x.disabled = true; }); X.act.say(v).catch(() => { auto = false; $$('#wf *', sc).forEach((x) => { x.disabled = false; }); $('#we', sc).textContent = 'ما وصلت، أعد'; }); };
            $('#wf', sc).onsubmit = (e) => { e.preventDefault(); const v = i.value.trim(), er = check(X, v); if (er) { $('#we', sc).textContent = er; M.shake(i); snd('tap2', { rate: 0.7 }); return; } send(v); }; this.last = () => { const v = i.value.trim(); if (!auto && v && !check(X, v)) send(v); };
          },
          tick(sc) { const l = X.qi >= X.n ? 0 : X.qat + X.set.tw * 1000 - X.now(); U.setBar($('#bar', sc), l, X.set.tw * 1000); if (l <= 0 && mode === 'me' && this.last) this.last(); }
        };
      },
      talk: (X) => ({
        html: `<section class="scene center"><div class="perch">${cham({ c: lastColor(X) })}</div><h2 class="big">ناقشوا: مين كلمته غريبة؟</h2>${U.bar()}${tags(X)}<div class="dock" style="width:100%">${X.host ? '<button class="btn main wide" id="vb">يلا نصوّت</button>' : ''}${X.me == null ? '' : Z.PEEK}</div></section>`,
        on(sc) { M.word($('h2', sc)); M.stagger($$('.tg', sc), M.land, { y: 24, scale: 0.8 }); Z.bindPeek(sc, X.secret); if (X.host) $('#vb', sc).onclick = () => X.act.vote(); }, patch() {}, tick(sc) { U.setBar($('#bar', sc), X.left(), X.set.td * 1000); }
      })
    },
    bot(X, { i, B, h, after, base }) {
      if (X.st.ph !== 'word' || X.turn() !== i || X.said(i) != null || X.qi >= X.n) return;
      after('w' + X.qi, 1800 + h % 3200, async () => {
        const c = W.cat(X.rd.cat), used = order(X).map((x) => X.said(x)).filter(Boolean); let g = K.rnd(6), w = null; try { const v = await B.get(base + 'w'), pl = X.rd.pool.split(',').map(Number); w = X.words[pl[K.mix(v, pl.length)]]; g = w.g; } catch { /* هو الحرباء: يخمّن من مجموعة عشوائية */ }
        const ok = (x) => !used.some((y) => K.kin(x, y)) && !(w && K.near(x, w.t)), l = (c ? K.shuffle(c.hint[g]).concat(K.shuffle(c.hint.flat())) : []).concat(['قديم', 'يومي', 'صغير', 'مشهور', 'غريب', 'جميل', 'سريع', 'كبير', 'مألوف']).find(ok);
        B.update(`${X.code}/pub`, { [`hw/${X.r}/${i}`]: l, [`qs/${X.r}`]: { i: X.qi + 1, at: X.net.TS } });
      });
    }
  };
})();
