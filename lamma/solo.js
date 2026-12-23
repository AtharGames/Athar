/* =========================================================
   لَمّة | جوال واحد يدور بينكم (بلا إنترنت): كل شيء في ذاكرة هذا الجهاز
   السر في متغير داخلي، ولا يُكتب في الصفحة إلا وقت الضغط المطوّل
   ========================================================= */
window.LammaSolo = (() => {
  'use strict';
  const U = window.LUI, { $, $$, ar, esc, plus, ls, snd, av, toast, M, C, K, W, pick } = U, G = window.LammaGames.barra, A = G.parts;
  let H = null, S = null, tm = 0;
  const AVS = ['000', '110', '230', '340', '450', '560', '670', '720', '030', '140'];
  const alive = () => !!S, go = (v) => H.swap(v);
  // تحديث الصفحة لا يطرد: نحفظ مكاننا في هذا التبويب فقط، ويُمسح عند الخروج
  const KEY = 'lamma-solo-now', here = (f, ...a) => U.ss.set(KEY, { S, f, a });
  const dock = (b) => `<div class="dock" style="width:100%">${b}</div>`;

  function open(h) { H = h; const s = ls.get('lamma-solo', {}); S = { names: s.names || [h.me.name || 'محمد', 'خالد', 'سعد'], cats: s.cats || W.cats.map((c) => c.id), lv: s.lv || '12', q: s.q || 1, R: s.R || 5, tot: {}, res: {}, k: 0 }; setup(); }
  const save = () => ls.set('lamma-solo', { names: S.names, cats: S.cats, lv: S.lv, q: S.q, R: S.R });
  function quit() { clearInterval(tm); U.ss.set(KEY, null); S = null; H.home(); }

  function setup() {
    U.ss.set(KEY, null);
    clearInterval(tm); go({
      html: `<section class="scene"><div class="center" style="display:grid"><h2 class="big">جوال واحد يدور بينكم</h2><p class="muted">بلا نت. كل واحد يشوف سرّه ويمرّر الجوال للي بعده</p></div>
        <div class="card" style="display:grid;gap:10px"><div id="nl" style="display:grid;gap:8px"></div><button class="btn small" id="add">+ لاعب زيادة</button></div>
        <details class="more"><summary>الفئات والجولات <small id="sS"></small></summary><div><div class="chips" data-k="cats">${W.cats.map((c) => `<button type="button" class="chip" data-v="${c.id}">${c.n}</button>`).join('')}</div>
        <div class="set"><span>المستوى</span><div class="chips" data-k="lv">${['سهل', 'متوسط', 'صعب'].map((t, i) => `<button type="button" class="chip" data-v="${i + 1}">${t}</button>`).join('')}</div></div>
        <div class="set"><span>كم جولة؟</span><div class="chips" data-k="R">${[3, 5, 8].map((n) => `<button type="button" class="chip" data-v="${n}">${ar(n)}</button>`).join('')}</div></div>
        <div class="set"><span>كل واحد يسأل كم مرة؟</span><div class="chips" data-k="q">${[1, 2, 3].map((n) => `<button type="button" class="chip" data-v="${n}">${ar(n)}</button>`).join('')}</div></div></div></details>
        <p class="err" id="er" role="alert"></p>${dock('<button class="btn main wide" id="go">بسم الله، وزّعها</button><button class="btn link" id="bk">رجّعني</button>')}</section>`,
      on(sc) {
        const nl = $('#nl', sc), paint = () => {
          nl.innerHTML = S.names.map((n, i) => `<div style="display:grid;grid-template-columns:46px 1fr 44px;gap:10px;align-items:center">${av({ av: AVS[i] })}<input class="field" data-n="${i}" maxlength="16" value="${esc(n)}" placeholder="اللاعب ${ar(i + 1)}" aria-label="اسم اللاعب ${ar(i + 1)}" autocomplete="off">${S.names.length > 3 ? `<button type="button" class="icon-btn" data-x="${i}" aria-label="شيل">✕</button>` : '<span></span>'}</div>`).join('');
          $('#add', sc).hidden = S.names.length >= 10; $$('.chip', sc).forEach((b) => { const k = b.parentElement.dataset.k, v = b.dataset.v; b.setAttribute('aria-pressed', String(k === 'cats' ? S.cats.includes(v) : k === 'lv' ? S.lv.includes(v) : String(S[k]) === v)); }); $('#sS', sc).textContent = `${S.cats.length === 8 ? 'كل الفئات' : ar(S.cats.length) + ' فئات'}، ${ar(S.R)} جولات`;
        }; paint();
        nl.oninput = (e) => { S.names[+e.target.dataset.n] = e.target.value; }; nl.onclick = (e) => { const x = e.target.closest('[data-x]'); if (x) { S.names.splice(+x.dataset.x, 1); paint(); } };
        $('#add', sc).onclick = () => { S.names.push(''); paint(); const l = $$('.field', nl); l[l.length - 1].focus(); };
        sc.addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (!b) return; const k = b.parentElement.dataset.k, v = b.dataset.v; if (k === 'cats') { const n = S.cats.includes(v) ? S.cats.filter((x) => x !== v) : S.cats.concat(v); if (n.length) S.cats = n; } else if (k === 'lv') { const n = (S.lv.includes(v) ? S.lv.replace(v, '') : S.lv + v).split('').sort().join(''); if (n) S.lv = n; } else S[k] = +v; paint(); });
        $('#bk', sc).onclick = quit; $('#go', sc).onclick = () => { const n = S.names.map((x) => x.trim().replace(/\s+/g, ' ')).filter(Boolean); if (n.length < 3) { $('#er', sc).textContent = 'نبي ثلاثة أسماء على الأقل'; return; } if (new Set(n).size < n.length) { $('#er', sc).textContent = 'فيه اسم مكرر، ميّزوه'; return; } S.names = n; S.tot = {}; S.res = {}; S.k = 0; save(); deal(); };
      }
    });
  }
  const P = (i) => ({ id: 's' + i, n: S.names[i], av: AVS[i], c: C.color(AVS[i]), j: i });

  function deal() {
    const n = S.names.length, c = K.shuffle(S.cats).map((id) => ({ id, p: K.pool(W.cat(id).w, S.lv, K.usedOf(S.res, id)) })).filter((x) => x.p.length).sort((a, b) => (a.id === (S.r && S.r.cat)) - (b.id === (S.r && S.r.cat)))[0];
    if (!c) { toast('خلصت كلمات هالفئات! زيدوا فئة'); return setup(); }
    S.k++; const f = K.rnd(n), wi = c.p[K.rnd(c.p.length)]; S.r = { n, f, cat: c.id, wi, q: K.laps(n, S.q).split(',').map((x) => x.split('>').map(Number)), v: {} }; S.ord = K.shuffle([...Array(n).keys()]); M.banner(`<span class="mb-k">الجولة ${ar(S.k)} من ${ar(S.R)}</span><b>${esc(W.cat(c.id).n)}</b>`, { hold: 500 }); pass(0, 'see');
  }
  // شاشة تمرير: لا سر فيها، وتنتظر صاحبها يأخذ الجوال
  function pass(j, to) {
    here('pass', j, to);
    const i = S.ord[j]; if (i == null) return to === 'see' ? ask(0) : show(); const p = P(i);
    go({ html: `<section class="scene center" style="padding-top:5vh"><p class="muted">${to === 'see' ? 'توزيع الأدوار' : 'التصويت السري'}: ${ar(j + 1)} من ${ar(S.r.n)}</p><div style="width:150px">${av(p, 0)}</div><h2 class="big">عطوا الجوال ${esc(p.n)}</h2><p class="muted">والباقي يلفّون وجيههم</p>${dock(`<button class="btn main wide" id="ok">أنا ${esc(p.n)}</button>`)}</section>`,
      on(sc) { M.land($('.av', sc)); snd('card', { vol: 0.5 }); $('#ok', sc).onclick = () => (to === 'see' ? see(j) : vote(j)); } });
  }
  function see(j) {
    here('pass', j, 'see');
    const i = S.ord[j], s = S.r, sec = i === s.f ? { role: 'out', cat: W.cat(s.cat).n } : { role: 'in', t: W.cat(s.cat).w[s.wi].t, cat: W.cat(s.cat).n };
    go({ html: `<section class="scene center"><p class="muted">الفئة: ${esc(sec.cat)}</p>${A.holdCard()}<p class="muted">ارفع إصبعك تختفي</p>${dock('<button class="btn main wide" id="ok" disabled>شوف بطاقتك أول</button>')}</section>`,
      on(sc) { const b = $('#ok', sc); M.land($('.door', sc), { y: 40, scale: 0.9 }); this.up = A.bindHold(sc, () => sec, () => { b.disabled = false; b.textContent = 'شفتها، مرّر الجوال'; }); b.onclick = () => pass(j + 1, 'see'); } });
  }
  function ask(k) {
    here('ask', k); const s = S.r, q = s.q[k]; if (!q) return talk(); const a = P(q[0]), b = P(q[1]);
    go({ html: `<section class="scene center"><p class="muted">${esc(W.cat(s.cat).n)}</p>${A.duo(a, b)}<h2 class="big">${esc(a.n)}، اسأل ${esc(b.n)}</h2><div class="dots">${s.q.map((_, i) => `<i class="${i < k ? 'd' : i === k ? 'n' : ''}"></i>`).join('')}</div>${A.TIP}${dock('<button class="btn main wide" id="nx">تم الجواب، اللي بعده</button>')}</section>`,
      on(sc) { const w = $$('.who', sc); M.land(w[0], { y: 0, scale: 0.6 }); M.land(w[1], { delay: 160, y: 0, scale: 0.6 }); A.bindTips(sc, s.cat, b.n); $('#nx', sc).onclick = () => ask(k + 1); } });
  }
  function talk() { here('talk'); go({ html: `<section class="scene center"><div style="width:min(44vw,190px)">${A.FIRE.replace('class="fire"', 'class="fire" style="position:static;width:100%"')}</div><h2 class="big">آخر كلام… مين شاكّين فيه؟</h2><p class="muted">بعدها يدور الجوال والكل يصوّت بالسر</p>${dock('<button class="btn main wide" id="v">يلا نصوّت</button><button class="btn wide" id="m">لفّة أسئلة زيادة</button>')}</section>`, on(sc) { $('#v', sc).onclick = () => pass(0, 'vote'); $('#m', sc).onclick = () => { const k = S.r.q.length; S.r.q = S.r.q.concat(K.laps(S.r.n, 1, S.r.q[k - 1].join('>')).split(',').map((x) => x.split('>').map(Number))); ask(k); }; } }); }
  function vote(j) {
    here('pass', j, 'vote');
    const me = S.ord[j], ids = [...Array(S.r.n).keys()].filter((i) => i !== me);
    go({ html: `<section class="scene center"><h2 class="big">${esc(P(me).n)}، مين اللي برا السالفة؟</h2><div class="votes" style="width:100%">${ids.map((i) => `<button type="button" class="opt" data-i="${i}" aria-pressed="false">${av(P(i))}<span>${esc(P(i).n)}</span></button>`).join('')}</div>${dock('<button class="btn main wide" id="ok" disabled>اختر واحد</button>')}</section>`,
      on(sc) { let sel = null; const b = $('#ok', sc); M.stagger($$('.opt', sc), M.land, { y: 40, scale: 0.7 }); $('.votes', sc).onclick = (e) => { const o = e.target.closest('.opt'); if (!o) return; sel = +o.dataset.i; $$('.opt', sc).forEach((x) => x.setAttribute('aria-pressed', String(x === o))); b.disabled = false; b.textContent = `هو ${P(sel).n}، ثبّت`; }; b.onclick = () => { S.r.v[me] = sel; snd('stamp', { vol: 0.7 }); pass(j + 1, 'vote'); }; } });
  }
  function show() {
    here('show');
    const s = S.r; go({ html: `<section class="scene"><div class="show" id="show"></div>${dock('<button class="btn main wide" id="nx" hidden>تمام، نكمّل</button>')}</section>`,
      async on(sc) { const r = await A.reveal($('#show', sc), { n: s.n, P, votes: s.v, f: s.f, alive: () => alive() && sc.isConnected }); if (!r) return; const b = $('#nx', sc); setTimeout(() => { b.hidden = false; M.land(b); }, 1200); b.onclick = () => (r.caught ? guess() : end('esc')); } });
  }
  function guess() {
    here('guess');
    const s = S.r, F = P(s.f), o = K.options(W.cat(s.cat).w, s.wi, K.usedOf(S.res, s.cat));
    go({ html: `<section class="scene center"><div style="width:110px">${av(F, 1)}</div><h2 class="big">عطوا الجوال ${esc(F.n)}: وش السالفة؟</h2><p class="muted">الباقي لا يلمّحون له!</p>${U.bar()}<div style="width:100%" id="six"></div>${dock('<button class="btn main wide" id="st">جاهز، ورّني الخيارات</button>')}</section>`,
      on(sc) { let t0 = 0, dn = false; const fin = (g) => { if (dn) return; dn = true; clearInterval(tm); const ok = o[g] === s.wi; $$('.opt', sc).forEach((x, i) => { x.disabled = true; if (o[i] === s.wi) x.classList.add('ok'); else if (i === g) x.classList.add('no'); }); snd(ok ? 'flare' : 'thud'); setTimeout(() => alive() && end(ok ? 'gok' : 'gno', g != null ? W.cat(s.cat).w[o[g]].t : null), 1300); };
        U.setBar($('#bar', sc), 20000, 20000); $('#st', sc).onclick = (e) => { e.currentTarget.remove(); $('#six', sc).innerHTML = A.six(W.cat(s.cat).w, o); M.stagger($$('.opt', sc), M.land, { y: 40, scale: 0.7 }); t0 = Date.now(); clearInterval(tm); tm = setInterval(() => { if (!sc.isConnected) return clearInterval(tm); const l = 20000 - (Date.now() - t0); U.setBar($('#bar', sc), l, 20000); if (l <= 0) fin(null); }, 200); }; $('#six', sc).onclick = (e) => { const x = e.target.closest('.opt'); if (x) fin(+x.dataset.g); }; } });
  }
  const list = (d) => K.ranks(S.names.map((n, i) => Object.assign(P(i), { s: (S.tot[i] || 0) - (d ? 0 : (S.r.d || {})[i] || 0), d: d ? (S.r.d || {})[i] : 0 })));
  function end(x, chose) {
    const s = S.r, t = W.cat(s.cat).w[s.wi].t; if (!s.d) { s.d = K.score({ n: s.n, f: s.f, votes: s.v, x }); Object.keys(s.d).forEach((i) => { S.tot[i] = (S.tot[i] || 0) + s.d[i]; }); S.res[S.k] = { cat: s.cat, w: s.wi }; } here('end', x, chose); const last = S.k >= S.R;
    go({ html: `<section class="scene center"><div><p class="muted">السالفة كانت</p><p class="word">${esc(t)}</p></div><h2 class="big">${A.LINE[x](P(s.f), K.PTS)}</h2>${x === 'gno' && chose ? `<p class="muted">اختار «${esc(chose)}»</p>` : ''}<div id="rk" style="width:100%"></div>${dock(`<button class="btn main wide" id="nx">${last ? 'ورّنا النتيجة' : 'جولة ثانية'}</button>${last ? '' : '<button class="btn link" id="fn">نختم اللعبة</button>'}`)}</section>`,
      on(sc) { M.word($('.word', sc)); U.rankShow($('#rk', sc), list(false), list(true)); $('#nx', sc).onclick = () => (last ? podium() : deal()); const f = $('#fn', sc); if (f) f.onclick = podium; } });
  }
  function podium() { here('podium'); const l = list(true), t = l.filter((p) => p.r === 1); go({ html: `<section class="scene center"><h2 class="big">${t.length > 1 ? 'راس براس!' : `${pick(['الفااائز ويستاهل', 'الفائز بلا منازع', 'هذي الهيبة!'])}<br><span style="color:var(--in)">${esc(t[0].n)}</span>`}</h2>${U.podium(l)}<div style="width:100%">${U.rankHTML(l.map((p) => Object.assign(p, { d: 0 })))}</div>${dock('<button class="btn main wide" id="ag">نعيدها؟</button><button class="btn link" id="bk">رجّعني</button>')}</section>`, on(sc) { U.crown(l, { key: 'solo-' + l.map((p) => p.n + p.s).join('-'), again: '#ag' }).then((r) => { if (!sc.isConnected) return; if (r !== 'done' && window.AtharSound) AtharSound.winner(); M.confetti($('#confetti')); }); $('#ag', sc).onclick = setup; $('#bk', sc).onclick = quit; } }); }
  function resume(h) { const v = U.ss.get(KEY, null), F = { pass, ask, talk, show, guess, end, podium }; if (!v || !v.S || !F[v.f]) return false; H = h; S = v.S; F[v.f](...v.a.map((x) => (x === null ? undefined : x))); return true; }
  return { open, resume, quit, get S() { return S; } };
})();
