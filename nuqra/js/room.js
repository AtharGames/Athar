/* =========================================================
   نُقرة | الغرف: من 1 إلى 8 لاعبين، كل واحد بجواله
   الشبكة تنقل السجل فقط (من ضرب، وبأي زاوية وقوة، وفي أي نبضة)، وكل جهاز يحسب الحركة بنفسه فيرى الجميع النتيجة نفسها.
   الشجرة nuqra/<رمز>/ :  s حال الغرفة (لا يتغيّر إلا بمعاملة ترفع v)   p اللاعبون   on الحضور
     l/<مباراة_حفرة>/<لاعب>/<رقم> الضربات   e/<مباراة_حفرة>/<رقم> الغياب والرجوع   a التصويب الحي   c التشجيع
   ========================================================= */
window.NQRoom = (() => {
  'use strict';
  const AR = 'بدرسصطعفقكلمنهوي', EN = 'abcdefghijklmnop', LEAD = 3300, LEAD2 = 5400, MAXP = 8, q = new URLSearchParams(location.search), LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), emu = LOCAL ? q.get('fbemu') : null;
  const toAr = (c) => [...c].map((x) => AR[EN.indexOf(x)]).join(''), toEn = (t) => { const k = [...String(t).replace(/[\s\u0640\u064B-\u065F]/g, '').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').toLowerCase()].map((c) => (EN.includes(c) ? c : EN[AR.indexOf(c)] || '?')).join(''); return /^[a-p]{4}$/.test(k) ? k : null; };
  const conf = emu ? { apiKey: 'x', projectId: 'nuqra-test', databaseURL: 'https://nuqra-test.firebaseio.com' } : window.NUQRA_FIREBASE && window.NUQRA_FIREBASE.databaseURL ? window.NUQRA_FIREBASE : null, TS = { '.sv': 'timestamp' };
  const rnd = (n, a) => { const u = new Uint8Array(n); crypto.getRandomValues(u); return [...u].map((x) => a[x % a.length]).join(''); }, SS = { get() { try { return sessionStorage.getItem('nuqra-in'); } catch { return null; } }, set(v) { try { v ? sessionStorage.setItem('nuqra-in', v) : sessionStorage.removeItem('nuqra-in'); } catch { /* تجاهل */ } } };
  let ctx, ui, G, L = null, R = null; const $ = (s) => document.querySelector(s), M = () => window.Match, path = (p) => `${R.code}/${p}`, now = () => Date.now() + (R ? R.off : 0), host = () => R && R.s && R.s.host === R.pid;
  const lib = (src) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.append(s); });
  async function net() { if (L) return L; if (!window.AtharNet) await lib('../assets/athar-net.js'); L = window.AtharNet.link({ app: 'nuqra', conf, root: 'nuqra/', name: 'نُقرة' }); return L; }

  /* ---------- الدخول ---------- */
  function open(pre) {
    if (!conf) { ui.sheet('مع أصحابك', '<p>الغرف مبنية ومفحوصة على المحاكي، وتفتح لكم بعد ربطها بقاعدة بيانات خاصة باللعبة. جرّبوا الآن «على جهاز واحد» بالدور حتى ٨ لاعبين.</p>', '<button type="button" class="btn js-l">على جهاز واحد</button>').querySelector('.js-l').onclick = () => { ui.close(true); $('#localBtn').click(); }; return; }
    const me = ctx.me; if (!me.n) { ui.ball(me, { title: 'اسمك وكرتك', name: true, need: true, done: (r) => { if (!r) return; Object.assign(me, r); ctx.LS.set('me', me); ctx.home(); open(pre); } }); return; }
    if (pre) { enter(pre); return; }
    const el = ui.sheet('مع أصحابك', `<button type="button" class="btn js-new">أنشئ غرفة</button><div class="f"><h3>أو ادخل غرفة صاحبك</h3><input class="name js-code" maxlength="8" placeholder="الرمز: ٤ حروف" aria-label="رمز الغرفة" autocomplete="off" style="text-align:center;letter-spacing:.4rem;font-size:1.5rem"></div>`, '<button type="button" class="btn alt js-in">ادخل</button>');
    el.querySelector('.js-new').onclick = (e) => { e.target.disabled = true; enter(null); }; const go = () => { const c = toEn(el.querySelector('.js-code').value); if (!c) { ui.toast('الرمز ٤ حروف عربية'); return; } enter(c); }; el.querySelector('.js-in').onclick = go; el.querySelector('.js-code').onkeydown = (e) => { if (e.key === 'Enter') go(); };
  }
  async function enter(code, quiet) {
    if (R) return; const mk = !code, old = ctx.LS.get('room', null), pid = !mk && old && old.code === code ? old.pid : rnd(8, 'abcdefghijklmnopqrstuvwxyz0123456789'); R = { code, pid, s: null, p: {}, on: {}, un: [], off: 0, seen: {}, tm: 0 };
    try {
      await net(); if (mk) { for (let i = 0; i < 6; i++) { const c = rnd(4, EN), ok = await L.tx(`${c}/s`, (x) => (x ? undefined : { v: 1, ph: 'lobby', g: 0, k: 0, t0: TS, at: TS, host: pid, seed: rnd(6, 'abcdefghijklmnopqrstuvwxyz0123456789'), set: JSON.stringify(ctx.set) })); if (ok) { R.code = c; break; } } if (!R.code) throw new Error('code'); }
      else { const s = await L.get(`${code}/s`); if (!s) { R = null; ctx.LS.set('room', null); SS.set(null); if (!quiet) ui.toast('ما لقينا غرفة بهذا الرمز'); else ctx.home(); return; } const p = (await L.get(`${code}/p`)) || {}, on = (await L.get(`${code}/on`)) || {}; if (!p[pid] && Object.keys(p).filter((k) => on[k]).length >= MAXP) { R = null; ui.toast('الغرفة مكتملة: ٨ لاعبين'); return; } R.p = p; R.on = on; }
      R.un.push(L.offset((v) => { R.off = v; })); const mine = R.p[pid]; await L.set(path('p/' + pid), { n: ctx.me.n, c: mine ? mine.c : freeColor(ctx.me.c), d: ctx.me.d, j: mine ? mine.j : TS }); await L.presence(path('on/' + pid), true, false);
    } catch (e) { if (R) { R.un.forEach((f) => f()); R = null; } if (e && e.code !== 'cancelled') ui.toast('تعذّر الاتصال، أعد المحاولة'); return; }
    ctx.LS.set('room', { code: R.code, pid, t: Date.now() }); SS.set(R.code); ui.close(true); $('#resumeBtn').hidden = true; Object.assign(G, { kind: 'room', players: {}, ids: [] });
    R.un.push(L.watch(path('p'), onP), L.watch(path('on'), onOn), L.watch(path('s'), onS), L.watch(path('a'), onAim), L.watch(path('c'), onCheer)); R.iv = setInterval(beat, 1000);
  }
  const taken = () => Object.entries(R.p).filter(([k]) => k !== R.pid && R.on[k] !== false).map(([, v]) => v.c), freeColor = (c) => { const t = taken(); if (!t.includes(c)) return c; const f = ctx.look.balls.colors.map((x) => x[0]).filter((x) => !t.includes(x)); return f[0] || c; };
  const joined = () => Object.keys(R.p).sort((a, b) => R.p[a].j - R.p[b].j || (a < b ? -1 : 1)), live = () => joined().filter((k) => R.on[k]);
  function onP(p) { R.p = p || {}; const me = R.p[R.pid]; Object.keys(R.p).forEach((k) => { const v = R.p[k]; G.players[k] = Object.assign(G.players[k] || {}, ctx.okBall(v)); });
    // لونان متشابهان: من دخل بعد صاحبه يأخذ لونًا آخر
    if (me && joined().some((k) => k !== R.pid && R.on[k] && R.p[k].c === me.c && joined().indexOf(k) < joined().indexOf(R.pid))) { const c = freeColor(me.c); if (c !== me.c) L.set(path('p/' + R.pid), Object.assign({}, me, { c })).catch(() => {}); } lobby(); }
  function onOn(o) { const was = R.on; R.on = o || {}; Object.keys(R.on).forEach((k) => { if (R.on[k]) delete R.seen[k]; else if (!R.seen[k]) R.seen[k] = Date.now(); if (was[k] && !R.on[k] && k !== R.pid && R.p[k] && R.s && R.s.ph !== 'lobby') ui.toast(`انقطع ${R.p[k].n}`); else if (was[k] === false && R.on[k] && k !== R.pid && R.p[k] && R.s && R.s.ph !== 'lobby') ui.toast(`رجع ${R.p[k].n}`); }); lobby(); }
  function onAim(a) { R.a = a || {}; const H = G.H; if (!H || !ctx.play.st.on) return; const i = ctx.play.subject(), p = H.order[i], v = p && p !== R.pid && R.a[p]; ctx.play.remote(p, v ? v.a : null, v ? v.w : 0); }
  function onCheer(c) { Object.entries(c || {}).forEach(([p, v]) => { if (R.ch && R.ch[p] !== v.t && now() - v.t < 6000) ui.cheer(p, v.i); }); R.ch = Object.fromEntries(Object.entries(c || {}).map(([p, v]) => [p, v.t])); }

  /* ---------- حال الغرفة ---------- */
  const put = (fn) => L.tx(path('s'), (s) => { if (!s) return undefined; const n = fn(s); if (!n) return undefined; n.v = s.v + 1; n.at = TS; return n; }).catch(() => false);
  function onS(s) {
    if (!s) { if (R.s) { ui.toast('أُغلقت الغرفة'); drop(); ctx.home(); } return; } const old = R.s; R.s = s; try { G.set = Object.assign({}, M().DEF, JSON.parse(s.set)); } catch { G.set = Object.assign({}, M().DEF); }
    const key = `${s.g}_${s.k}_${s.tie || 0}`; if (s.ph === 'lobby') { stopHole(); ui.endFinale(); if (!old || old.ph !== 'lobby') { ui.close(true); ctx.play.stop(); ctx.play.title({ k: innerWidth > innerHeight * 1.1 ? 0.86 : 0.74 }); ctx.screen('screen-setup'); } lobby(); return; }
    score(s); if (s.ph === 'play') { if (R.key !== key) { R.key = key; begin(s); } } else if (s.ph === 'board') { if (!old || old.ph !== 'board' || old.k !== s.k) { ctx.screen('screen-play'); if (R.key !== key) { R.key = key; begin(s, true); } setTimeout(() => R && R.s && R.s.ph === 'board' && board(), old ? 250 : 900); } } else if (s.ph === 'end' && (!old || old.ph !== 'end')) end();
  }
  function score(s) { const nums = (t) => (t ? String(t).split(',').map((x) => (x === '' ? undefined : +x)) : []); G.ids = s.ids ? s.ids.split(',') : []; G.sc = {}; G.tb = {}; G.ids.forEach((p) => { G.sc[p] = nums((s.sc || {})[p]); const t = nums((s.tb || {})[p]); if (t.length) G.tb[p] = t; if (!G.players[p]) G.players[p] = { n: 'لاعب', c: '#FFFFFF', d: 1 }; }); G.list = M().course(G.set, s.seed + s.g, window.Worlds); G.k = s.k; G.tie = s.tie || 0; G.tieHole = s.th; }

  /* ---------- غرفة الانتظار ---------- */
  const url = () => `${location.origin}${location.pathname}?r=${R.code}${emu ? '&fbemu=' + emu + (q.get('sdk') ? '&sdk=' + q.get('sdk') : '') + (q.get('nodraw') ? '&nodraw=1' : '') : ''}`;
  function lobby() {
    if (!R || !R.s || R.s.ph !== 'lobby') return; const el = $('#lobby'), P = live(), h = host(), key = JSON.stringify([P.map((k) => R.p[k]), R.s.set, R.s.host]); if (el.dataset.k === key && el.firstChild) return; el.dataset.k = key; const n = P.length, set = Object.assign({}, G.set), esc = ui.esc;
    el.innerHTML = `<div class="room"><header><div><small>رمز الغرفة</small><b class="code">${[...toAr(R.code)].map((c) => `<i>${c}</i>`).join('')}</b></div><canvas class="qr" width="1" height="1" aria-label="رمز الدخول السريع"></canvas></header><div class="two"><button type="button" class="btn alt mini js-sh">أرسل الرابط</button><button type="button" class="btn alt mini js-out">اخرج</button></div>
      <ul class="ppl" style="padding:0">${P.map((k) => `<li class="${k === R.pid ? 'me' : ''}"><span class="bb">${ui.ico(R.p[k], 96)}</span><b>${esc(R.p[k].n)}</b>${k === R.s.host ? '<small>المنشئ</small>' : ''}${k === R.pid ? '<button type="button" class="opt js-me">غيّر كرتك</button>' : ''}</li>`).join('')}</ul>
      <div class="setbox">${ui.setForm(set, { players: Math.max(1, n), view: !h })}</div>${h ? `<button type="button" class="btn big js-go">${n > 1 ? 'ابدأ المباراة' : 'ابدأ لحالك'}</button>` : `<p class="wait">ننتظر ${esc((R.p[R.s.host] || {}).n || 'المنشئ')} يبدأ المباراة…</p>`}</div>`;
    ui.pics(el); const f = (s) => el.querySelector(s); f('.js-out').onclick = leave; f('.js-sh').onclick = async () => { const d = { title: 'نُقرة', text: `تعال نلعب نُقرة. رمز الغرفة: ${toAr(R.code)}`, url: url() }; try { if (navigator.share) { await navigator.share(d); return; } } catch { return; } try { await navigator.clipboard.writeText(d.url); ui.toast('انتسخ الرابط'); } catch { ui.toast(toAr(R.code)); } };
    const me = f('.js-me'); if (me) me.onclick = () => ui.ball(Object.assign({}, R.p[R.pid]), { title: 'اسمك وكرتك', name: true, need: true, taken: taken(), done: (r) => { if (!r) return; Object.assign(ctx.me, r); ctx.LS.set('me', ctx.me); L.set(path('p/' + R.pid), { n: r.n, c: r.c, d: r.d, j: R.p[R.pid].j }); } });
    if (h) { ui.bindSet(f('.setbox'), set, { players: Math.max(1, n) }, (s) => { ctx.saveSet(s); put((x) => Object.assign(x, { set: JSON.stringify(s) })); }); f('.js-go').onclick = (e) => { e.target.disabled = true; window.Snd.unlock(); startMatch(); }; } qr(f('.qr'));
  }
  async function qr(cv) { try { if (!window.qrcode) await lib('js/lib/qrcode.js'); const Q = window.qrcode(0, 'M'); Q.addData(url()); Q.make(); const n = Q.getModuleCount(), k = 4; cv.width = cv.height = (n + 4) * k; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.width); x.fillStyle = '#0D2F6E'; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (Q.isDark(i, j)) x.fillRect((j + 2) * k, (i + 2) * k, k, k); } catch { cv.hidden = true; } }
  const rot = (l, k) => { const r = k % l.length; return l.slice(r).concat(l.slice(0, r)); };
  const startMatch = () => { const ids = live().slice(0, MAXP); return put((s) => { const n = { v: 0, ph: 'play', g: s.g + 1, k: 0, t0: TS, host: s.host, seed: s.seed, set: s.set, ids: ids.join(), ord: ids.join(), tie: 0, sc: {} }; ids.forEach((p) => { n.sc[p] = ''; }); return n; }); };

  /* ---------- الحفرة ---------- */
  function stopHole() { if (R.hun) { R.hun.forEach((f) => f()); R.hun = null; } R.key = ''; G.H = null; }
  async function begin(s, seen) {
    if (R.hun) { R.hun.forEach((f) => f()); R.hun = null; } const h = `${s.g}_${s.tie ? 40 + s.tie : s.k}`, key = R.key, hk = s.tie ? s.th : G.list[s.k], [w, n] = hk.split('.'), i = n - 1, W = window.Worlds; ui.close(true); ui.endFinale(); G.w = W.get(w); G.i = i; G.def = G.w.holes[i]; G.H = null; ctx.play.stop(); ctx.play.title(null); ctx.screen('screen-play'); ui.holeInfo();
    const got = [null, null], order = (s.ord || s.ids).split(','); let H = null; R.h = h; R.hun = []; const feed = () => { if (!H || R.key !== key) return; Object.entries(got[0] || {}).forEach(([p, l]) => Object.entries(l || {}).forEach(([k, e]) => e && give({ p, n: +k, t: e.t, a: e.a, w: e.w }))); Object.entries(got[1] || {}).forEach(([k, e]) => e && give({ k: 'away', p: e.p, n: +k, t: e.t, on: e.on })); };
    const has = {}, give = (e) => { const id = `${e.k || ''}${e.p}${e.n}`; if (has[id]) return; has[id] = 1; if (ctx.play.st.H === H && ctx.play.st.on) { if (ctx.play.st.remote.p === e.p) ctx.play.remote(null); ctx.play.incoming(e); } else H.add(e); };
    const first = new Promise((res) => { let n2 = 0; const one = (j) => (v) => { const f = got[j] === null; got[j] = v || {}; if (f && ++n2 === 2) res(); feed(); }; R.hun.push(L.watch(path('l/' + h), one(0)), L.watch(path('e/' + h), one(1))); });
    let err = false; await Promise.all([first, ctx.view.world(w, i).catch(() => { err = true; })]); if (!R || R.key !== key) return; if (err) ui.toast('الشبكة ضعيفة، نعيد تحميل الحفرة…'); H = new (M().Hole)(ctx.course(w, i), { order, mode: G.set.mode === 'all' && G.ids.length > 1 ? 'all' : 'turn', time: G.set.time, cap: G.set.cap, sab: G.set.sab }); feed(); const t0 = s.t0 + ((window.Worlds.get(w).holes[i] || {}).pre ? LEAD2 : LEAD), tick = (now() - t0) / 1000 * 60, late = tick > 40; if (late) H.to(Math.floor(Math.min(tick, 60 * 60 * 30)));
    G.H = H; let sent = 0, lastAim = ''; G.ses = { now, t0, players: G.players, online: true, mine: (k) => order[k] === R.pid, next: (p) => H.log.filter((e) => e.p === p && !e.k).length, send(e) { has[`${e.p}${e.n}`] = 1; L.set(path(`l/${h}/${e.p}/${e.n}`), { t: e.t, a: e.a, w: e.w }).catch(() => { ui.toast('ضاعت الضربة، أعدها'); H.drop(e); }); ctx.LS.set('hands', (ctx.hands = Math.max(0, ctx.hands - 1))); },
      aim(a, w2) { if (a === undefined || a === null) { if (lastAim) { lastAim = ''; L.remove(path('a/' + R.pid), { bg: true, quiet: true }).catch(() => {}); } return; } const t = Date.now(), k = a + '|' + w2; if (t - sent < 130 || k === lastAim) return; sent = t; lastAim = k; L.set(path('a/' + R.pid), { a, w: w2 }, { bg: true, quiet: true }).catch(() => {}); }, over: () => { R.over = Date.now(); } };
    $('#gl').classList.add('on'); window.Snd.ambient(G.w.night ? 'crickets' : G.w.amb || 'birds'); R.over = 0; ctx.play.hole(ctx.course(w, i), i, H, G.ses, late); if (!order.includes(R.pid) && !seen) ui.toast('مباراة جارية، تشاهدها الآن وتدخل في التي بعدها'); ctx.next3();
  }

  /* ---------- نبضة كل ثانية: المنشئ يسجّل الغياب وينقل المراحل، وإن غاب حل محله أول الحاضرين ---------- */
  function beat() {
    if (!R || !R.s) return; const s = R.s, L2 = live(); if (!R.on[s.host] && R.seen[s.host] && Date.now() - R.seen[s.host] > 4000 && L2[0] === R.pid) { const h = s.host; put((x) => (x.host === h ? Object.assign(x, { host: R.pid }) : null)); return; } if (!host()) return; const H = G.H;
    if (s.ph === 'play' && H && ctx.play.st.H === H) {
      const T = H.sim.tick, ne = H.log.filter((e) => e.k === 'away').length; H.order.forEach((p, i) => { if (H.G.fin[i]) return; const ev = H.log.filter((e) => e.k === 'away' && e.p === p).pop(), gone = R.on[p] !== true && Date.now() - (R.seen[p] || (R.seen[p] = Date.now())) > 3000, off = ev ? !ev.on : false; if (gone !== off && !(R.ew > Date.now())) { R.ew = Date.now() + 1500; L.set(path(`e/${R.h}/${ne}`), { t: T + 20, p, on: gone ? 0 : 1 }).catch(() => {}); } });
      if (H.G.ph === 'over' && H.sim.tick - H.G.end > 100) { if (R.sent === R.key) return; R.sent = R.key; const sc = H.scores(), k = s.k, tie = s.tie || 0; put((x) => { if (x.ph !== 'play' || x.k !== k || (x.tie || 0) !== tie) return null; if (tie) { x.tb = x.tb || {}; H.order.forEach((p) => { x.tb[p] = (x.tb[p] ? x.tb[p] + ',' : '') + sc[p]; }); } else { x.sc = x.sc || {}; x.ids.split(',').forEach((p) => { const l = x.sc[p] ? x.sc[p].split(',') : []; l[k] = sc[p]; for (let q2 = 0; q2 < k; q2++) if (l[q2] === undefined) l[q2] = ''; x.sc[p] = l.join(','); }); } x.ph = 'board'; return x; }); }
    } else if (s.ph === 'board') { R.bt = R.bt || Date.now(); if (Date.now() - R.bt > 14000) next(); } if (s.ph !== 'board') R.bt = 0;
  }
  function next() {
    if (R.nx === R.key) return; R.nx = R.key; const W = window.Worlds, s = R.s; put((x) => { if (x.ph !== 'board' || x.k !== s.k) return null; const ids = x.ids.split(','); if (!x.tie && x.k + 1 < G.list.length) return Object.assign(x, { ph: 'play', k: x.k + 1, t0: TS, ord: rot(ids, x.k + 1).join() }); const lead = M().leaders(ids, G.sc, G.tb); if (lead.length > 1 && (x.tie || 0) < 3) { const t = (x.tie || 0) + 1; return Object.assign(x, { ph: 'play', tie: t, th: M().playoff(G.list, x.seed + x.g, t, W), t0: TS, ord: rot(lead, t).join() }); } return Object.assign(x, { ph: 'end' }); });
  }
  function board() { const h = host(), last = !R.s.tie && R.s.k + 1 >= G.list.length, lead = last || R.s.tie ? M().leaders(G.ids, G.sc, G.tb) : [], el = ui.board({ title: R.s.tie ? 'الحفرة الفاصلة' : `بعد ${ui.holesT(R.s.k + 1)}`, now: R.s.tie ? -1 : R.s.k, top: lead.length > 1 ? `<p class="bigsum"><strong style="font-size:2rem">تعادل!</strong>حفرة فاصلة بين ${lead.map((p) => ui.esc(G.players[p].n)).join(' و')}</p>` : '', foot: h ? `<button type="button" class="btn js-n">${lead.length === 1 ? 'التتويج' : lead.length > 1 ? 'الحفرة الفاصلة' : 'الحفرة التالية'}</button>` : `<p class="wait">نكمل بعد لحظات…</p>` }); if (h) el.querySelector('.js-n').onclick = (e) => { e.target.disabled = true; next(); }; }
  function end() {
    ui.close(true); ctx.screen('screen-play'); const go = () => { ctx.play.wide(true); const D = ctx.view.S.D, k = D ? D.holes.findIndex((x) => x.birds) : -1; if (k >= 0) ctx.play.flock(window.GL.M.pt(ctx.view.S.H[k].m, D.holes[k].birds).slice(0, 3)); }; if (ctx.play.st.H) go(); G.H = null; const a = new Audio('../assets/sounds/winner-cheer.mp3');
    const btns = () => (host() ? '<button type="button" class="btn js-again">مباراة ثانية</button><button type="button" class="btn alt js-lob">غيّر الإعدادات</button>' : '<p class="wait" style="color:#fff">ننتظر المنشئ…</p>') + '<button type="button" class="btn alt js-tbl">تفاصيل الحفر</button><button type="button" class="btn alt js-out">اخرج</button>';
    const wire = (f) => { const on = (c, fn) => { const b = f.querySelector(c); if (b) b.onclick = fn; }; on('.js-again', (e) => { e.target.disabled = true; startMatch(); }); on('.js-lob', () => put((x) => ({ ph: 'lobby', g: x.g, k: 0, t0: TS, host: x.host, seed: x.seed, set: x.set }))); on('.js-out', leave); on('.js-tbl', () => { ui.board({ title: 'النتائج', now: -1, foot: '<button type="button" class="btn js-n">رجوع</button>' }).querySelector('.js-n').onclick = () => ui.close(true); }); }; ui.finale({ win: () => { if (window.Snd.on) a.play().catch(() => {}); }, foot: btns(), shown: wire });
  }

  /* ---------- الخروج ---------- */
  function drop() { if (!R) return; stopHole(); R.un.forEach((f) => { try { f(); } catch { /* تجاهل */ } }); clearInterval(R.iv); R = null; SS.set(null); G.kind = ''; }
  async function leave() { if (!R) return; ui.close(true); ui.endFinale(); const r = R; ctx.LS.set('room', null); SS.set(null); const one = live().length <= 1, me = r.pid, pt = r.code; drop(); ctx.home(); try { await L.set(`${pt}/on/${me}`, false); if (one) void 0; } catch { /* تجاهل */ } }
  function init(c) {
    ctx = c; ui = c.ui; G = c.G; ctx.cheer = (i) => { if (!R) return; ui.cheer(R.pid, i); L.set(path('c/' + R.pid), { i, t: TS }, { quiet: true }).catch(() => {}); }; $('#roomBtn').onclick = () => { window.Snd.unlock(); open(); };
    const old = ctx.LS.get('room', null), inn = SS.get(), link = toEn(q.get('r') || ''); if (conf && inn && old && old.code === inn) enter(inn, true); else if (conf && link) open(link); else if (conf && old && Date.now() - old.t < 72e5) { const b = $('#resumeBtn'); b.hidden = false; b.textContent = `ارجع إلى الغرفة ${toAr(old.code)}`; }
  }
  function back() { const old = ctx.LS.get('room', null); if (old) enter(old.code); }
  // المنشئ يتخطى دور من طال غيابه وهو متصل
  function skip() { const H = G.H; if (!host() || !H || H.all || H.G.ph !== 'aim') return; const p = H.order[H.G.cur], ne = H.log.filter((e) => e.k === 'away').length; L.set(path(`e/${R.h}/${ne}`), { t: H.sim.tick + 10, p, on: 0 }); setTimeout(() => R && L.set(path(`e/${R.h}/${ne + 1}`), { t: G.H.sim.tick + 10, p, on: 1 }), 4000); }
  return { init, get back() { return ctx && ctx.LS.get('room', null) ? back : null; }, leave, skip, host, get R() { return R; }, toAr, toEn };
})();
