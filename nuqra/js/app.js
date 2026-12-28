/* =========================================================
   نُقرة | التشغيل: البداية، والمباراة (فردي، وعلى جهاز واحد، وغرفة)، والحفظ بعد كل ضربة
   ========================================================= */
(async () => {
  'use strict';
  const M = window.Match, W = window.Worlds, $ = (s) => document.querySelector(s), LS = { get(k, d) { try { const v = localStorage.getItem('nuqra-' + k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { if (v === null) localStorage.removeItem('nuqra-' + k); else localStorage.setItem('nuqra-' + k, JSON.stringify(v)); } catch { /* بلا تخزين */ } } };
  const look = await (await fetch('look.json?v=1')).json(), B = look.balls, okBall = (p) => ({ n: String((p && p.n) || '').slice(0, 18), c: B.colors.some((x) => x[0] === (p && p.c)) ? p.c : B.colors[0][0], d: B.designs.some((x) => x[0] === (p && p.d)) ? p.d : 1 });
  const canvas = $('#gl'), qs = new URLSearchParams(location.search), view = window.View.create(canvas, look, qs.has('tier') ? { tier: +qs.get('tier') } : {});
  if (view && qs.has('nodraw') && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) { const D = view.draw; let n = 0; view.draw = (f) => { if (n++ < 2) D(f); }; view.ballPic = () => true; } // للفحص الآلي: ثماني صفحات على جهاز واحد بلا رسم
  if (!view) { document.querySelector('.dock').innerHTML = '<p style="text-align:center;padding:1rem">متصفحك لا يدعم الرسم ثلاثي الأبعاد (WebGL2). حدّثه أو جرّب جهازًا آخر.</p>'; return; }
  const G = (window.NQ = { kind: '', ids: [], players: {}, set: null, list: [], k: 0, sc: {}, tb: {}, H: null, def: null, w: null, i: 0, ses: null, tie: 0 });
  const me = okBall(LS.get('me', null) || { c: B.colors[Math.floor(Math.random() * 9)][0], d: B.designs[Math.floor(Math.random() * 12)][0] }), set = Object.assign({}, M.DEF, LS.get('set', {})), saveSet = (s) => { Object.assign(set, s); LS.set('set', set); }; if (!W.get(set.w) || (Array.isArray(set.pick) && !set.pick.every((h) => { const [w, i] = h.split('.'); return W.get(w) && W.get(w).holes[i - 1]; }))) Object.assign(set, M.DEF);

  /* ---------- الساعة المحلية: تقف مع كل ورقة مفتوحة أو صفحة مخفية ---------- */
  const clock = { base: performance.now(), held: 0, n: 0, now() { return this.n ? this.held : performance.now() - this.base; }, hold(on) { if (on) { if (!this.n++) this.held = performance.now() - this.base; } else if (this.n && !--this.n) this.base = performance.now() - this.held; } };
  const ctx = { look, view, G, set, saveSet, hands: LS.get('hands', 3), showHand: false, pause: (on) => clock.hold(on) }, stub = {}; let ui = null; const play = window.Play.create(view, new Proxy(stub, { get: (_, k) => (ui && ui[k]) || (() => {}) }), look); ctx.play = play; ui = window.UI.create(ctx); ctx.ui = ui;
  document.addEventListener('visibilitychange', () => clock.hold(document.hidden));
  const screen = (id) => { document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === id)); ui.hud(id === 'screen-play'); };
  const CC = {}, course = (w, i) => CC[w + i] || (CC[w + i] = window.Course.compile(W.get(w).holes[i]));

  /* ---------- مباراة ---------- */
  function start(kind, ids, players, s, seed) { LS.set('room', null); if (qs.has('r')) history.replaceState(null, '', location.pathname); /* تحديث الصفحة يرجع إلى هذه المباراة، لا إلى غرفة قديمة */ const list = M.course(s, seed, W); Object.assign(G, { kind, ids, players, set: JSON.parse(JSON.stringify(s)), seed, list, k: 0, sc: {}, tb: {}, tie: 0, t: Date.now() }); ids.forEach((p) => { G.sc[p] = []; }); ui.close(true); screen('screen-play'); play.title(null); return hole(0); }
  // الترتيب يدور كل حفرة، فلا يبدأ لاعب واحد دائمًا
  const order = (k) => { const l = G.tie ? G.tieIds : G.ids, r = k % l.length; return l.slice(r).concat(l.slice(0, r)); };
  async function hole(k, back) {
    G.k = k; const key = G.tie ? G.tieHole : G.list[k], [w, n] = key.split('.'), i = n - 1, C = course(w, i); G.w = W.get(w); G.i = i; G.def = G.w.holes[i]; G.H = null; const tk = (G.tk = (G.tk || 0) + 1); play.stop(); ui.holeInfo(); const load = setTimeout(() => ui.hint('نجهّز الحفرة…'), 350);
    try { await view.world(w, i); } catch { clearTimeout(load); ui.hint(''); ui.sheet('تعذّر تحميل الحفرة', '<p>تأكد من اتصالك بالإنترنت ثم أعد المحاولة.</p>', '<button type="button" class="btn js-re">أعد المحاولة</button>', { lock: true }).querySelector('.js-re').onclick = () => { ui.close(true); hole(k, back); }; return; } clearTimeout(load); if (G.tk !== tk) return; /* خرج أو بدّل الحفرة أثناء التحميل */ ui.hint('');
    const o = { order: back ? back.order : order(k), mode: 'turn', time: G.set.time, cap: G.set.cap, sab: G.set.sab }, H = (G.H = new M.Hole(C, o)); if (back) { back.log.forEach((e) => H.add(e)); H.to(back.T); }
    const cnt = (p) => H.log.filter((e) => e.p === p).length; G.ses = { now: () => clock.now(), t0: clock.now() + (back ? -back.T / 60 * 1000 : matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : (G.def || {}).pre ? 4800 : 2700), players: G.players, online: false, mine: () => true, next: cnt, aim() {}, skip(ms) { this.t0 = clock.now() + ms; }, send() { LS.set('hands', (ctx.hands = Math.max(0, ctx.hands - 1))); save(); }, over: (h) => over(h) };
    canvas.classList.add('on'); window.Snd.ambient(G.w.night ? 'crickets' : G.w.amb || 'birds'); play.hole(C, i, H, G.ses, !!back); if (!back && G.kind !== 'room') save(); if (G.def.tip && !G.def.pre && !back) setTimeout(() => { if (G.H === H && ctx.hands <= 0) ui.toast(G.def.tip, 2600); }, 700); next3();
  }
  // نجهّز الحفرة التالية في الخلفية
  const next3 = () => { const n = G.list[G.k + 1]; if (n) { const [w, i] = n.split('.'); if (view.S.wid === w) setTimeout(() => view.hole(i - 1).catch(() => {}), 1500); } };
  function save() { if (G.kind === 'room' || !G.H) return; const H = G.H; LS.set('game', { v: 1, kind: G.kind, ids: G.ids, players: G.players, set: G.set, seed: G.seed, list: G.list, k: G.k, sc: G.sc, tb: G.tb, tie: G.tie, tieIds: G.tieIds, tieHole: G.tieHole, order: H.order, log: H.log, T: H.sim.tick, t: G.t }); $('#resumeBtn').hidden = false; }
  /* الصفحة تُغلق أو تُحدَّث: نحفظ اللحظة نفسها، فلا يرجع وقت مضى ولا ضربة حُسبت */
  const leaving = () => { if (G.kind && G.kind !== 'room' && G.H && G.H.G.ph !== 'over') save(); }; addEventListener('pagehide', leaving); document.addEventListener('visibilitychange', () => { if (document.hidden) leaving(); });
  function over(H) {
    const s = H.scores(), solo = G.ids.length === 1; if (G.tie) H.order.forEach((p) => { (G.tb[p] = G.tb[p] || []).push(s[p]); }); else G.ids.forEach((p) => { G.sc[p][G.k] = s[p]; }); save(); if (H.order.some((p, i) => H.G.fin[i] === 1)) { const d0 = LS.get('done', {}), w0 = G.w.id; d0[w0] = [...new Set([...(d0[w0] || []), G.i + 1])]; LS.set('done', d0); } const at = G.H;
    setTimeout(() => {
      if (G.H !== at) return; const last = G.k + 1 >= G.list.length || G.tie; if (last) return finish(); const p = G.ids[0], d = s[p] - G.def.par, T = solo ? (H.G.fin[0] === 2 ? `وصلت الحد، فتُحسب ${ui.ar(s[p])}` : s[p] === 1 ? 'من أول ضربة!' : d < 0 ? 'أقل من الهدف!' : d === 0 ? 'على الهدف' : 'خلصت الحفرة') : 'بعد ' + ui.holesG(G.k + 1);
      const nx = W.get(G.list[G.k + 1].split('.')[0]).holes[G.list[G.k + 1].split('.')[1] - 1], el = ui.board({ title: T, now: G.k, top: solo ? ui.star3(d < 0 ? 3 : d === 0 ? 2 : 1) : '', foot: `<button type="button" class="btn js-n">التالية: ${ui.esc(nx.name)}</button>` }); el.querySelector('.js-n').onclick = () => { ui.close(true); hole(G.k + 1); };
    }, 1500);
  }
  function finish() {
    const lead = M.leaders(G.ids, G.sc, G.tb); if (lead.length > 1 && G.tie < 3) { G.tie++; G.tieIds = lead; G.tieHole = M.playoff(G.list, G.seed, G.tie, W); const names = lead.map((p) => ui.esc(G.players[p].n)); const el = ui.sheet('تعادل!', `<p class="bigsum"><strong>${G.tie > 1 ? 'مرة ثانية' : 'حفرة فاصلة'}</strong></p><p style="text-align:center;font-weight:700">${names.length === 2 ? names.join(' ضد ') : names.join('، ')}</p>`, '<button type="button" class="btn js-n">نلعبها</button>', { lock: true }); el.querySelector('.js-n').onclick = () => { ui.close(true); hole(G.k); }; return; }
    LS.set('game', null); $('#resumeBtn').hidden = true; play.wide(true); if (G.def && view.S.D && view.S.D.holes.find((h) => h.birds)) { const h = view.S.D.holes.findIndex((q) => q.birds); play.flock(window.GL.M.pt(view.S.H[h].m, view.S.D.holes[h].birds).slice(0, 3)); }
    if (G.ids.length === 1) return soloEnd(); const on = onward(); G.H = null; const cheer = new Audio('../assets/sounds/winner-cheer.mp3'); ui.finale({ win: () => { if (window.Snd.on) cheer.play().catch(() => {}); }, foot: `<button type="button" class="btn js-again">مباراة ثانية</button>${on ? `<button type="button" class="btn alt js-on">${on.t}</button>` : ''}<button type="button" class="btn alt js-tbl">تفاصيل الحفر</button><button type="button" class="btn alt js-home">الرئيسية</button>`, shown: (f) => { if (on) f.querySelector('.js-on').onclick = () => { ui.endFinale(); start(G.kind, G.ids, G.players, on.set, rid()); }; f.querySelector('.js-again').onclick = () => { ui.endFinale(); start(G.kind, G.ids, G.players, G.set, rid()); }; f.querySelector('.js-home').onclick = () => { ui.endFinale(); home(); }; f.querySelector('.js-tbl').onclick = () => { const el = ui.board({ title: 'النتائج', now: -1, foot: '<button type="button" class="btn js-n">رجوع</button>' }); el.querySelector('.js-n').onclick = () => ui.close(true); }; } });
  }
  /* ما بعد هذه المباراة: الحفر التي تليها في العالم نفسه، أو العالم التالي إن خلص */
  function onward() {
    const l = G.list.map((h) => h.split('.')), w = l[0][0]; if (l.some((h, i) => h[0] !== w || (i && +h[1] !== +l[i - 1][1] + 1))) return null; const n = l.length, all = W.get(w).holes.length, last = +l[n - 1][1];
    if (last < all) { const pick = Array.from({ length: Math.min(n, all - last) }, (_, i) => `${w}.${last + 1 + i}`); return { t: pick.length === 1 ? `الحفرة ${ui.ar(last + 1)}` : `الحفر من ${ui.ar(last + 1)} إلى ${ui.ar(last + pick.length)}`, set: Object.assign({}, G.set, { pick }) }; }
    const ids = W.ids(), nw = ids[(ids.indexOf(w) + 1) % ids.length]; return { t: `إلى ${W.get(nw).name}`, set: Object.assign({}, G.set, { w: nw, pick: null, n: Math.min(9, n) }) };
  }
  function soloEnd() {
    const p = G.ids[0], tot = M.total(G.sc, p), par = G.list.reduce((a, h) => { const [w, i] = h.split('.'); return a + W.get(w).holes[i - 1].par; }, 0), d = tot - par, key = G.list.join() + (G.set.cap || ''), best = LS.get('best', {}), old = best[key], nu = old === undefined || tot < old; if (nu) { best[key] = tot; LS.set('best', best); } window.Snd.play('wings', 0.8); const on = onward();
    const el = ui.board({ title: d < 0 ? 'لعب نظيف!' : d === 0 ? 'على الهدف تمامًا' : 'خلصت المباراة', now: -1, top: `<div class="bigsum"><strong>${ui.strokes(tot)}</strong><p>${d === 0 ? 'والهدف مثلها' : `${d < 0 ? 'أقل' : 'أكثر'} من الهدف ${Math.abs(d) === 1 ? 'بضربة' : Math.abs(d) === 2 ? 'بضربتين' : `بفارق ${ui.strokes(Math.abs(d))}`}`}${old !== undefined ? (nu ? `، ورقم جديد! كان ${ui.ar(old)}` : `، وأفضل رقم لك ${ui.ar(old)}`) : ''}</p></div>`, foot: `${on ? `<button type="button" class="btn js-on">${on.t}</button>` : ''}<div class="two"><button type="button" class="btn alt js-again">مرة ثانية</button><button type="button" class="btn alt js-home">الرئيسية</button></div>` });
    if (on) el.querySelector('.js-on').onclick = () => { ui.close(true); if (!on.set.pick) saveSet({ w: on.set.w, pick: null }); /* انتقل إلى عالم جديد: يصير هو المختار في الرئيسية */ start('solo', G.ids, G.players, on.set, rid()); };
    el.querySelector('.js-again').onclick = () => { ui.close(true); start('solo', G.ids, G.players, G.set, rid()); }; el.querySelector('.js-home').onclick = () => { ui.close(true); home(); };
  }
  const rid = () => Math.random().toString(36).slice(2, 8);
  function resume() { const g = LS.get('game', null); if (!g || g.v !== 1) return; Object.assign(G, g); ui.close(true); screen('screen-play'); play.title(null); hole(g.k, { order: g.order, log: g.log, T: g.T }); }

  /* ---------- البداية ---------- */
  // على الجوال ترتفع الصورة وتقترب، فتظهر الساحات والأعلام بين الشعار واللوحة، لا الأرض البعيدة وحدها
  const titleCam = () => (innerWidth > innerHeight * 1.1 ? { k: 0.86, up: 0 } : { k: 0.6, up: -11.5 });
  function home() { G.tk = (G.tk || 0) + 1; play.stop(); G.H = null; G.kind = ''; ui.hud(false); document.body.classList.remove('wide'); screen('screen-intro'); play.title(titleCam()); window.Snd.ambient('birds'); ballPill(); worldPick(); if (view.S.wid !== set.w && single()) show(set.w); const b = $('#resumeBtn'); b.textContent = 'تابع مباراتك'; b.hidden = !LS.get('game', null); if (window.NQRoom) window.NQRoom.offer(); }
  /* اختيار العالم من الشاشة الأولى: صورة لكل عالم، والمجسم وراءها يتبدّل معها */
  const single = () => !Array.isArray(set.pick) && set.pick !== 'mix'; let shown = 0;
  function worldPick() {
    const done = LS.get('done', {}); $('#worldPick').innerHTML = W.ids().map((id) => { const w = W.get(id), n = new Set(done[id] || []).size, all = w.holes.length; return `<button type="button" data-w="${id}" aria-pressed="${single() && set.w === id}" aria-label="${w.name}: ${ui.esc(w.line || '')}${n ? `. أنهيت ${ui.ar(n)} من ${ui.ar(all)}` : ''}"><img src="img/w-${id}.webp?v=1" width="168" height="126" alt=""><b>${w.name}</b><i style="--p:${Math.round(n / all * 100)}%"></i></button>`; }).join('');
    const l = M.course(set, 'x', W); $('#goTxt').textContent = `${single() ? W.get(set.w).name : set.pick === 'mix' ? 'خليط من العوالم' : 'حفر اخترتها'}، ${ui.holesT(l.length)}`;
  }
  function show(id, i = 0) { const k = ++shown, same = view.S.wid === id; if (!same) canvas.classList.remove('on'); setTimeout(() => { if (k !== shown || $('#screen-play').classList.contains('active')) return; view.world(id, i).then(() => view.base()).then(() => { if (k === shown) canvas.classList.add('on'); }).catch(() => {}); }, 260); }
  $('#worldPick').onclick = (e) => { const b = e.target.closest('[data-w]'); if (!b) return; window.Snd.unlock(); window.Snd.play('wood1', 0.4); const id = b.dataset.w, w = W.get(id); if (single() && set.w === id && view.S.wid === id) return; saveSet({ w: id, pick: null }); worldPick(); const t = $('#tag'); t.textContent = w.line || w.place || ''; t.classList.remove('new'); void t.offsetWidth; t.classList.add('new'); show(id); $(`#worldPick [data-w="${id}"]`).focus({ preventScroll: true }); };
  function ballPill() { const c = $('#ballBtn canvas'); ui.pic(c, me.c, me.d); $('#ballTxt').textContent = `${ui.dname(me.d)}، ${ui.cname(me.c)}. اضغط لتغييرها`; }
  $('#ballBtn').onclick = () => { window.Snd.unlock(); ui.ball(me, { done: (r) => { if (!r) return; Object.assign(me, { c: r.c, d: r.d }); LS.set('me', me); ballPill(); } }); };
  // فردي: بلا مهلة، فلا أحد ينتظرك (تُغيَّر من الإعدادات)
  const soloSet = () => Object.assign({}, set, { time: LS.get('soloTime', 0), mode: 'turn' });
  $('#goBtn').onclick = () => { window.Snd.unlock(); start('solo', ['me'], { me: { n: me.n || 'أنت', c: me.c, d: me.d } }, soloSet(), rid()); };
  $('#localBtn').onclick = () => { window.Snd.unlock(); ui.local(LS.get('local', [{ n: me.n, c: me.c, d: me.d }]).map(okBall), set, (l) => { LS.set('local', l); const ids = l.map((_, i) => 'p' + i), pl = {}; ids.forEach((q, i) => { pl[q] = l[i]; }); start('local', ids, pl, Object.assign({}, set, { mode: 'turn' }), rid()); }); };
  $('#setBtn').onclick = () => ui.settings({ set: soloSet(), solo: true, players: 1, done: (s) => { LS.set('soloTime', s.time); const { time, mode, ...r } = s; void time; void mode; saveSet(r); worldPick(); if (single() && view.S.wid !== set.w) show(set.w); } });
  /* الشرح يوقف ساعة المباراة على هذا الجهاز حتى يُغلق (الغرفة ساعتها مشتركة فلا تقف) */
  const how = () => { if (!window.AtharExplain) return; window.AtharExplain.open(); if (!window.AtharExplain.isOpen) return; clock.hold(true); const t = setInterval(() => { if (!window.AtharExplain.isOpen) { clearInterval(t); clock.hold(false); } }, 200); };
  $('#howBtn').onclick = how;
  $('#resumeBtn').onclick = () => { window.Snd.unlock(); if (window.NQRoom && window.NQRoom.back) window.NQRoom.back(); else resume(); };
  $('#wideBtn').onclick = () => (play.st.wideTo ? play.mineAgain() : play.wide(true));
  $('#menuBtn').onclick = () => {
    const room = G.kind === 'room' ? window.NQRoom : null;
    const el = ui.sheet('القائمة', `<div class="menu"><button type="button" class="btn alt js-tbl">النتائج</button><button type="button" class="btn alt js-sn">${window.Snd.on ? 'كتم الصوت' : 'تشغيل الصوت'}</button><button type="button" class="btn alt js-how">كيف نلعب؟</button>${room && room.host() && G.H && !G.H.all && G.H.G.ph === 'aim' && !G.ses.mine(G.H.G.cur) ? `<button type="button" class="btn alt js-skip">تخطَّ دور ${ui.esc(G.players[G.H.order[G.H.G.cur]].n)}</button>` : ''}<button type="button" class="btn alt js-out">الخروج من المباراة</button></div>`); const q = (s) => el.querySelector(s);
    q('.js-sn').onclick = () => { window.Snd.toggle(); ui.close(); }; q('.js-how').onclick = () => { ui.close(true); how(); }; q('.js-tbl').onclick = () => { const e = ui.board({ title: 'النتائج', now: G.k, foot: '<button type="button" class="btn js-n">رجوع للملعب</button>' }); e.querySelector('.js-n').onclick = () => ui.close(true); };
    if (q('.js-skip')) q('.js-skip').onclick = () => { ui.close(true); room.skip(); }; q('.js-out').onclick = () => { if (window.NQRoom && G.kind === 'room') { window.NQRoom.ask(); return; } ui.close(true); home(); };
  };
  document.querySelectorAll('[data-set-theme]').forEach((b) => { const p = () => document.querySelectorAll('[data-set-theme]').forEach((q) => q.setAttribute('aria-pressed', q.dataset.setTheme === document.documentElement.dataset.theme)); p(); b.onclick = () => { const t = b.dataset.setTheme; document.documentElement.dataset.theme = t; try { localStorage.setItem('athar-nuqra-theme', t); if (t !== 'fakhar') localStorage.setItem('athar-theme', t); } catch { /* تجاهل */ } p(); }; });
  Object.assign(ctx, { show, me, LS, start, hole, home, screen, order, course, finish, rid, okBall, next3, clock });
  window.NQctx = ctx;
  // التحميل: الحفرة الأولى ثم الأرض، فيصير الدخول إلى اللعب فوريًا
  const g0 = LS.get('game', null), first = M.course(set, 'x', W)[0].split('.'); $('#resumeBtn').hidden = !g0; ballPill(); worldPick(); play.title(titleCam()); if (window.NQRoom) window.NQRoom.init(ctx);
  view.world(first[0], first[1] - 1).then(() => view.base()).then(() => { if (!shown) canvas.classList.add('on'); }).catch(() => {});
})();
