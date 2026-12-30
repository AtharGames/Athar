/* =========================================================
   لَمّة | الغرفة المشتركة ومحرّك الجولة
   غرفة واحدة برمز واحد تنتقل بين الألعاب، والترتيب تراكمي من سجل الجولات (pub/res).
   lamma/<رمز>/pub  عام: host, g, set, cw, p اللاعبون, st المرحلة, rd التوزيع, ql/qs الأسئلة,
                    dd سلّم رقمه, sn شاف بطاقته, vd صوّت, lv طلع, vo أُلغيت, op ما فُتح, o الخيارات, gu التخمين, res النتائج
   lamma/<رمز>/sec  سر: f أرقام المزيف, w أرقام الكلمة, v الأصوات (تفتحها القواعد في وقتها فقط)
   المشرف ينظّم الوقت والمراحل ولا يعرف السر: انظر lamma/tools/make-rules.js
   ========================================================= */
(() => {
  'use strict';
  const U = window.LUI, { $, $$, ar, en, esc, sleep, ls, ss, snd, av, toast, M, C, K, W, hash, pick } = U, Net = window.LammaNet, TS = Net.TS, G = window.LammaGames;
  const S = window.AtharSound || { on: false, toggle: () => false, winner() {} };
  const PAGE_TITLE = document.title; // عنوان نتائج البحث، يرجع في قائمة الألعاب
  const stage = $('#stage'), strip = $('#strip'), Q = new URLSearchParams(location.search), TV = Q.get('tv') === '1';
  const LIST = ['barra', 'hirba', 'shakh', 'kamml', 'habka'].map((k) => G[k]).filter(Boolean);
  const DEF = { R: 5, q: 1, tq: 0, tv: 45, tw: 15, td: 45, ts: 15, kd: 60, kg: 25, kr: 1, lv: '12', cats: W.cats.map((c) => c.id).join(','), hc: 'hbk,a11,a13,a14,a15,a16,a17,a18', hl: '012', hk: 45, hd: 0, pts: { ...K.PTS, m: 3, a: 2, s: 2, l: 1 } };
  const CAP = 12, AWAY = 23000;

  let N = null, code = null, pub = null, off = [], offset = 0, key = '', tok = 0, cur = null, curSc = null, busy = false, demo = false, sec = {}, joined = false, dealt = {}, botT = {}, lastLv = {}, shownG = '';
  const me = { id: null, name: ls.get('lamma-name', '') || '', av: ls.get('lamma-av', null) }; if (!C.ok(me.av)) me.av = C.random();
  const now = () => Date.now() + offset, saveMe = () => { ls.set('lamma-name', me.name); ls.set('lamma-av', me.av); };
  const fail = (e) => { console.warn('[lamma]', e && e.message); };

  // ---------- قراءة الحالة ----------
  const obj = (k, r) => { const o = pub && pub[k]; return o ? (r === undefined ? o : o[r]) : null; };
  const has = (k, i) => { const o = obj(k, X.r); return !!(o && o[i] != null); };
  const everyone = () => Object.entries((pub && pub.p) || {}).filter(([, p]) => p && p.n).map(([id, p]) => Object.assign({}, p, { id, av: C.fix(p.av, id) })).sort((a, b) => a.j - b.j || (a.id < b.id ? -1 : 1));
  const here = () => everyone().filter((p) => !p.left);
  const live = () => here().filter((p) => p.on !== false);
  const byId = (id) => { const p = (pub.p || {})[id]; return p ? Object.assign({}, p, { id, av: C.fix(p.av, id) }) : { id, n: 'لاعب طلع', av: C.fix('', id) }; };
  const isHost = () => !!(pub && pub.host === me.id && !TV);

  const X = {
    get demo() { return demo; }, get host() { return isHost(); }, get tv() { return TV; }, get meId() { return me.id; }, get st() { return pub.st || { ph: 'lobby', r: '0', k: 0 }; },
    get r() { return X.st.r; }, get rd() { return obj('rd', X.r); }, get n() { return X.rd ? X.rd.n : 0; }, get set() { const z = Object.assign({}, DEF, pub.set || {}); z.pts = Object.assign({}, DEF.pts, z.pts); return z; }, get rounds() { return game().chain ? X.set.kr : X.set.R; }, get sec() { return sec; },
    get me() { const u = X.rd && X.rd.u; return u && u[me.id] != null && !TV ? u[me.id] : null; }, get cat() { return U.catName(X.rd.cat); }, get words() { return U.wordsOf(X.rd.cat, pub.cw); },
    P: (i) => byId(X.rd.i[i]), byId, now, left: () => (X.st.ends || 0) - now(), flag: has, count: (k) => [...Array(X.n).keys()].filter((i) => has(k, i) && !has('lv', i)).length, gone: () => [...Array(X.n).keys()].filter((i) => has('lv', i)).length,
    secret: () => (sec.role ? { role: sec.role, t: sec.t, cat: X.cat } : null),
    get pairs() { return String(obj('ql', X.r) || '').split(',').filter(Boolean).map((x) => x.split('>').map(Number)); }, get qi() { const q = obj('qs', X.r); return q ? q.i : 0; }, get qat() { const q = obj('qs', X.r); return q ? q.at : now(); }, pair: () => X.pairs[X.qi] || X.pairs[0],
    get go() { return obj('go', X.r); }, turn: (i = X.qi) => (X.go == null ? null : (X.go + i) % X.n), get turns() { return X.n * (game().laps || 1); }, said: (i) => { const o = obj('hw', X.r); return o ? o[i] : null; }, strokes: () => { const o = obj('ds', X.r) || {}, l = []; for (let t = 0; t < X.turns; t++) if (o[t]) l.push({ t, i: X.turn(t), p: o[t] }); return l; }, node: (k) => obj(k, X.r), all: (k) => obj(k), get code() { return code; }, get net() { return N; },
    opts: () => { const o = obj('o', X.r); return o ? o.split(',').map(Number) : null; }, gu: () => obj('gu', X.r), get res() { return obj('res', X.r); }, get vo() { return obj('vo', X.r); },
    ranking(before) { const res = Object.assign({}, pub.res), R = X.res, all = K.totals(pub.res); if (before) delete res[X.r]; const t = K.totals(res); return K.ranks(everyone().filter((p) => !p.left || all[p.id]).map((p) => ({ id: p.id, n: p.n, av: p.av, j: p.j, gone: !!p.left, s: t[p.id] || 0, d: !before && R && R.d ? R.d[p.id] || 0 : 0 }))); },
    act: {
      seen: () => N.set(`${code}/pub/sn/${X.r}/${X.me}`, true).catch(fail), nextQ: () => N.set(`${code}/pub/qs/${X.r}`, { i: X.qi + 1, at: TS }).catch(fail),
      sendVote: (t) => N.update(code, { [`sec/${X.r}/v/${X.me}`]: t, [`pub/vd/${X.r}/${X.me}`]: true }), guess: (g) => N.set(`${code}/pub/gu/${X.r}`, g).catch(fail),
      say: (w) => N.update(code + '/pub', { [`hw/${X.r}/${X.me}`]: w, [`qs/${X.r}`]: { i: X.qi + 1, at: TS } }), stroke: (p) => N.update(code + '/pub', { [`ds/${X.r}/${X.qi}`]: p, [`qs/${X.r}`]: { i: X.qi + 1, at: TS } }), live: (p) => N.set(`${code}/live/${X.r}`, p == null ? null : { t: X.qi, p }).catch(() => {}),
      vote: () => setSt('vote', X.set.tv * 1000 + 600), skip: () => setSt('out', 0), hurry: () => setSt(X.st.ph, 0), react: (k) => N.set(`${code}/pub/p/${me.id}/rx`, { k, t: TS }).catch(fail),
      lap: () => { const p = X.pairs, l = K.laps(X.n, 1, p.length ? p[p.length - 1].join('>') : null), i = p.length; return N.update(code + '/pub', { [`ql/${X.r}`]: obj('ql', X.r) + ',' + l, [`qs/${X.r}`]: { i, at: TS }, st: st('ask') }).catch(fail); },
      next: () => startRound([]).catch(oops), podium: () => setSt('podium'), lobby: () => setSt('lobby')
    }
  };
  const night = () => X.ranking().map((p) => Object.assign(p, { d: 0 })); // مجموع الليلة شاملًا آخر جولة
  const st = (ph, ms) => { const s = { ph, r: X.st.r, k: X.st.k }; if (ms != null) s.ends = now() + ms; return s; };
  const setSt = (ph, ms) => N.set(code + '/pub/st', st(ph, ms)).catch(fail);
  const oops = (e) => { if (e.msg) toast(e.msg); else { fail(e); toast('ما قدرنا نبدأ، أعد المحاولة'); } };
  const game = () => G[(pub && pub.g) || 'barra'] || G.barra;

  // ---------- تبديل المشهد ----------
  async function swap(v) {
    const t = ++tok, old = stage.firstElementChild; if (cur && cur.up) cur.up(); cur = null; curSc = null; $$('.peekbox,.hush').forEach((e) => e.remove());
    if (old) { old.inert = true; M.stitch(); await M.leave(old); } if (t !== tok) return;
    stage.innerHTML = v.html; window.scrollTo(0, 0); cur = v; curSc = stage.firstElementChild; if (v.on) v.on(curSc); if (v.patch) v.patch(curSc);
  }

  // =========================================================
  // الشاشة الأولى
  // =========================================================
  function reset(k) {
    if (Net.rooms) Net.rooms.leave(); off.forEach((f) => f && f()); off = []; clearTimeout(botT.t); botT = {}; code = null; pub = null; key = k; joined = false; demo = false; sec = {}; dealt = {}; ss.set('lamma-room', null); ss.set('lamma-demo', null); if (!TV) ls.set('lamma-last', null); strip.hidden = true; $('#watch').hidden = true; $('#netDot').hidden = true;
  }
  // العنوان يتبع الشاشة: القائمة بلا شيء، واللعبة ?g=، والدعوة ?r=
  function goto(o, push) {
    ['g', 'r'].forEach((k) => (o[k] ? Q.set(k, o[k]) : Q.delete(k)));
    try { const u = new URL(location.href); ['g', 'r'].forEach((k) => (o[k] ? u.searchParams.set(k, o[k]) : u.searchParams.delete(k))); history[push ? 'pushState' : 'replaceState'](null, '', u); } catch { /* تجاهل */ }
  }

  // قائمة لَمّة: الخمس في مكان واحد، وخانة الرمز لمن عنده غرفة
  function menu(msg) {
    reset('menu'); goto({}); if (window.AtharExplain) window.AtharExplain.close(); homeG = G.barra; $('#gameName').textContent = 'لَمّة'; $('#roomChip').textContent = 'خمس ألعاب برمز واحد'; document.title = PAGE_TITLE; shownG = ''; paint(); document.body.classList.add('menu');
    swap({
      html: `<section class="scene"><div class="fireside"><div><h1>لَمّة</h1><p class="tagline">غرفة وحدة وخمس ألعاب، والنقاط تتجمّع لآخر الليلة.</p></div><div class="ring" aria-hidden="true">${[['100', 0], ['471', 6], ['532', 1], ['760', 2]].map(([a, m]) => `<span class="av">${C.svg(a, m)}</span>`).join('')}${G.barra.wait()}</div></div>
        <nav class="lamma" aria-label="ألعاب لَمّة">${LIST.map((g) => `<a class="lg ${g.id}" href="?g=${g.id}" data-g="${g.id}"><span class="pic">${g.pic ? g.pic() : g.wait()}</span><span class="tx"><b>${g.n}</b><small>${g.s}</small><i>من ${ar(g.min)} إلى ${ar(g.max)}</i></span></a>`).join('')}</nav>
        <p class="err" id="er" role="alert">${esc(msg || '')}</p>
        <form class="row join" id="mj"><input class="field" id="mc" inputmode="numeric" maxlength="5" placeholder="عندك رمز غرفة؟" autocomplete="off" aria-label="رمز الغرفة"><button class="btn">ادخل</button></form></section>`,
      on(sc) {
        M.word($('h1', sc)); M.stagger($$('.lg,.join', sc), M.land, { y: 46, scale: 0.92 });
        $$('.lg', sc).forEach((a) => { a.onclick = (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); snd('card'); openGame(a.dataset.g); }; });
        $('#mj', sc).onsubmit = (e) => { e.preventDefault(); const c = en($('#mc', sc).value).trim(); if (!/^\d{5}$/.test(c)) { $('#er', sc).textContent = 'الرمز خمسة أرقام'; M.shake($('#er', sc)); return; } goto({ r: c }, true); home(); };
      }
    });
  }
  const over = (t) => (TV ? home(t) : menu(t));
  function openGame(id) { homeG = G[id]; goto({ g: id }, true); home(); if (window.LammaExplain) window.LammaExplain(id, true); }

  function home(msg) {
    reset('home'); document.body.classList.remove('menu'); $('#roomChip').textContent = 'من ألعاب لَمّة أثَر';
    const pre = en(Q.get('r') || ''), inv = /^\d{5}$/.test(pre), g = homeG; skin(g);
    swap({
      html: `<section class="scene">${TV ? '' : '<button type="button" class="btn small back" id="mnB"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>كل ألعاب لَمّة</button>'}${g.hero()}<p class="tagline">${g.tag}</p>
        ${inv ? `<div class="card saw center" style="display:grid;gap:4px"><span class="muted">وصلتك دعوة لغرفة</span><b style="font-size:2rem;direction:ltr">${esc(pre)}</b></div>` : ''}
        <div class="card" style="display:grid;gap:14px"><div class="idrow"><button type="button" class="facebtn" id="fcB" aria-expanded="false" aria-controls="picker"><span id="fcA"></span>غيّرها</button><input class="field" id="nm" maxlength="16" placeholder="وش اسمك؟" value="${esc(me.name)}" autocomplete="off" enterkeyhint="done" aria-label="اسمك"></div><div id="pkW" hidden>${U.picker()}</div></div>
        <div class="row" ${inv ? 'hidden' : ''} style="flex-wrap:nowrap"><input class="field" id="cd" inputmode="numeric" maxlength="5" placeholder="رمز الغرفة" value="${esc(pre)}" style="text-align:center;flex:1 1 0;min-width:0" aria-label="رمز الغرفة"><button class="btn" id="joinB" style="flex:0 0 auto">ادخل</button></div>
        <div class="row">${g.solo ? '<button class="btn" id="soloB">جوال واحد يدور بينكم</button>' : ''}<button class="btn" id="demoB">جرّبها لحالك</button></div>
        ${Net.online ? '' : '<p class="note">الغرف الحين تشتغل بين تبويبات هذا المتصفح فقط، لين نربط مشروع Firebase. الجوال الواحد والتجربة يشتغلون كاملين.</p>'}
        <p class="err" id="er" role="alert">${esc(msg || '')}</p>
        <div class="dock">${inv ? '<button class="btn main wide" id="goB">ادخل الغرفة</button><button class="btn link" id="newB">أو افتح غرفة جديدة</button>' : '<button class="btn main wide" id="goB">افتح غرفة</button>'}</div></section>`,
      on(sc) {
        M.word($('h1', sc)); M.stagger($$('.card,.row', sc), M.land, { y: 40, scale: 0.9 }); if ($('#mnB', sc)) $('#mnB', sc).onclick = () => { me.name = $('#nm').value.trim().slice(0, 16) || me.name; menu(); }; const fc = () => { $('#fcA', sc).innerHTML = av(me); }; fc(); U.bindPicker($('#picker', sc), me, () => { saveMe(); fc(); }); $('#fcB', sc).onclick = (e) => { const w = $('#pkW', sc); w.hidden = !w.hidden; e.currentTarget.setAttribute('aria-expanded', String(!w.hidden)); if (!w.hidden) M.land(w, { y: 20, scale: 0.94, dur: 420 }); };
        const err = (t) => { $('#er').textContent = t; M.shake($('#er')); }, name = () => { const v = $('#nm').value.trim().replace(/\s+/g, ' ').slice(0, 16); if (!v) { err('اكتب اسمك أول'); $('#nm').focus(); return false; } me.name = v; saveMe(); return true; };
        const run = async (f, t) => { if (busy) return; busy = true; try { await f(); } catch (e) { fail(e); err(t); } busy = false; };
        const create = () => name() && run(() => createRoom(false), 'ما قدرنا نفتح الغرفة. شيّك على النت وأعد');
        const join = () => { const c = en($('#cd').value).trim(); if (!/^\d{5}$/.test(c)) return err('الرمز خمسة أرقام'); if (name()) run(() => enterRoom(c, 'online'), 'ما لقينا غرفة بهذا الرمز'); };
        $('#goB').onclick = inv ? join : create; if (inv) $('#newB').onclick = create; $('#joinB').onclick = join; $('#cd').onkeydown = (e) => { if (e.key === 'Enter') join(); };
        $('#demoB').onclick = () => { if (!$('#nm').value.trim()) $('#nm').value = 'أنت'; name(); run(() => createRoom(true), 'ما قدرنا نبدأ التجربة'); };
        if ($('#soloB')) $('#soloB').onclick = () => { key = 'solo'; window.LammaSolo.open({ swap, home, me }); };
      }
    });
  }

  // =========================================================
  // الغرف
  // =========================================================
  const BOTS = [['سلطان الآلي', '100'], ['نورة الآلية', '471'], ['فهد الآلي', '532'], ['سارة الآلية', '760']];
  let homeG = G[Q.get('g')] || G.barra; const askedG = () => !!G[Q.get('g')];
  async function createRoom(isDemo) {
    N = await Net.open(isDemo ? 'local' : 'online'); me.id = N.uid; let c;
    for (let i = 0; i < 8; i++) { c = String(10000 + K.rnd(90000)); if (!(await N.get(c + '/pub'))) break; }
    const s = Object.assign({}, DEF, ls.get('lamma-set', {})); if (isDemo) s.R = 3;
    await N.set(c + '/pub/c', TS); await N.set(c + '/pub/host', me.id); await N.update(c + '/pub', { g: homeG.id, set: s, cw: ls.get('lamma-cw', '') || null, st: { ph: 'lobby', r: '0', k: 0 } });
    if (isDemo) await Promise.all(BOTS.map(([n, a], i) => N.set(`${c}/pub/p/bot${i}00000`, { n, av: a, j: Date.now() + 9 + i, on: true, b: true })));
    await enterRoom(c, isDemo ? 'local' : 'online'); demo = isDemo; if (demo) { ss.set('lamma-demo', c); bots(); }
  }
  async function enterRoom(c, mode) {
    N = await Net.open(mode); me.id = N.uid; const life = mode === 'online' && Net.rooms; if (life && (await life.check(c)) !== 'ok') throw new Error('none'); const v = await N.get(c + '/pub'); if (!v || !v.host) throw new Error('none');
    if (!TV) {
      const old = v.p && v.p[me.id], others = Object.entries(v.p || {}).filter(([id, p]) => id !== me.id && p && !p.left); if (!old && others.length >= CAP) { home('الغرفة امتلت'); return; }
      const taken = others.map(([id, p]) => C.fix(p.av, id)), cols = taken.map((x) => x[1]), full = new Set(cols).size >= 8; let a = me.av; for (let i = 0; i < 8 && (full ? taken.some((x) => x.slice(0, 2) === a.slice(0, 2)) : cols.includes(a[1])); i++) a = a[0] + ((+a[1] + 1) % 8) + a[2]; // لون لكل لاعب ما دام فيه ألوان
      let n = me.name || (old && old.n) || 'لاعب'; if (old && old.n && old.n.startsWith(n.slice(0, 13)) && !others.some(([, p]) => p.n === old.n)) n = old.n; else if (others.some(([, p]) => p.n === n)) n = (n.slice(0, 13) + ' ' + ar(others.length + 1)).slice(0, 16);
      await N.set(`${c}/pub/p/${me.id}`, { n, av: old ? old.av : a, j: old ? old.j : now(), on: true, at: TS });
    }
    code = c; key = ''; joined = false; sec = {}; dealt = {}; ss.set('lamma-room', c); if (!TV) ls.set('lamma-last', { c, t: Date.now(), m: mode });
    try { const u = new URL(location.href); u.searchParams.set('r', c); history.replaceState(null, '', u); } catch { /* تجاهل */ }
    off.forEach((f) => f && f()); off = [N.offset((o) => { offset = o; }), N.status((o) => { const d = $('#netDot'); d.dataset.on = String(o); }), N.watch(c + '/pub', onPub, () => over('الغرفة انتهت'))]; if (life) life.guard(c, () => { if (code === c) over('الغرفة انتهت'); });
    if (!TV) off.push(N.presence(`${c}/pub/p/${me.id}`)); $('#netDot').hidden = false;
  }
  async function leave() {
    const c = code, others = live().filter((p) => p.id !== me.id && !p.b), h = isHost(), path = `${c}/pub/p/${me.id}`, n = N; off.forEach((f) => f && f()); off = [];
    try { await n.bye(path); if (demo || (h && !others.length && !here().some((p) => p.id !== me.id && !p.b))) await n.set(c, null); else { if (h && others.length) await n.set(c + '/pub/host', others[0].id); await n.update(path, { left: true, on: false, at: TS }); } } catch (e) { fail(e); }
    menu();
  }

  function onPub(v) {
    if (!code) return; if (!v || !v.host) { over('الغرفة انتهت'); return; }
    if (!TV) { const p = v.p && v.p[me.id]; if (p && !p.left) { joined = true; if (p.on === false && $('#netDot').dataset.on === 'true') N.update(`${code}/pub/p/${me.id}`, { on: true, at: TS }).catch(fail); } else if (joined) { over('طلعت من الغرفة'); return; } else return; }
    pub = v; secrets(); render(); tick();
  }

  // =========================================================
  // السر: كل جوال يرمي رقميه، والقاعدة تقرر من يقرأ
  // =========================================================
  async function secrets() {
    const r = X.r, rd = X.rd; if (!rd || rd.h || game().own) return; if (sec.r !== r) sec = { r };
    const s = sec, i = X.me, base = `${code}/sec/${r}/`, vo = X.vo; if (vo) return;
    if (i != null && !has('dd', i) && !dealt[r]) { dealt[r] = 1; N.update(code, { [`sec/${r}/f/${i}`]: K.seed(), [`sec/${r}/w/${i}`]: K.seed(), [`sec/${r}/s/${i}`]: K.seed(), [`pub/dd/${r}/${i}`]: true }).catch((e) => { fail(e); setTimeout(() => { delete dealt[r]; }, 1200); }); }
    if (i != null && !s.role && !s.b && [...Array(rd.n).keys()].every((k) => has('dd', k))) {
      s.b = 1; const pool = rd.pool.split(',').map(Number);
      try { const w = await N.get(base + 'w'); if (K.vals(w).length === rd.n) { s.wi = pool[K.mix(w, pool.length)]; s.t = (U.wordsOf(rd.cat, pub.cw)[s.wi] || {}).t; s.role = 'in'; } }
      catch { try { await N.get(base + 'out'); s.role = 'out'; } catch { /* لم يكتمل التوزيع */ } }
      s.b = 0; if (!s.role) setTimeout(() => { if (sec === s) secrets(); }, 700); else if (sec === s) render();
    }
    const op = obj('op', r); if (op && op.f && s.f == null && !s.g) { s.g = 1; try { const [f, v] = await Promise.all([N.get(base + 'f'), N.get(base + 'v')]); s.votes = Object.assign({}, v); Object.keys(s.votes).forEach((k) => { if (s.votes[k] == null) delete s.votes[k]; }); s.f = K.mix(f, rd.n); s.one = K.tally(s.votes, rd.n).one; } catch (e) { fail(e); } s.g = 0; if (sec === s && s.f != null) { render(); tick(); } }
    // المزيف انكشف: أحد أصحاب السالفة يرسل الخيارات الستة (المشرف قد يكون هو المزيف)
    if (s.f != null && s.one === s.f && s.role === 'in' && !X.opts() && !s.o) { s.o = 1; const ord = [...Array(rd.n).keys()].filter((k) => k !== s.f && !has('lv', k)).indexOf(i); setTimeout(() => { if (sec === s && !X.opts()) N.set(`${code}/pub/o/${r}`, K.options(U.wordsOf(rd.cat, pub.cw), s.wi, K.usedOf(pub.res, rd.cat)).join(',')).catch(() => {}); }, 60 + Math.max(0, ord) * 900); }
  }

  // من يبدأ (الحرباء وشخبطة): كل جوال يطلب البداية لنفسه، والقاعدة تقبل واحدًا فقط وليس المزيف أبدًا
  function claim() {
    const g = game(), i = X.me; if (!g.starts || X.st.ph !== 'look' || i == null || X.go != null || !sec.role || X.vo) return; const late = now() > (X.st.ends || 0) || !!obj('lv', X.r), k = X.r + late;
    if (sec.go === k) return; sec.go = k; const set = () => { if (X.go == null) N.set(`${code}/pub/go/${X.r}`, i).catch(() => {}); }; if (N.local) { if (N.mayStart(code, X.r, i, late)) set(); } else setTimeout(set, late ? i * 250 : 0);
  }

  // =========================================================
  // العرض
  // =========================================================
  function render() {
    const s = X.st, ph = s.ph, g = game(); skin(g); if (ph !== 'podium' && window.AtharFinale) AtharFinale.stop(); // المشرف كمّل الليلة والتتويج مفتوح عند غيره
    $('#roomChip').textContent = ph === 'lobby' ? (demo ? 'تجربة مع الآليين' : 'غرفة ' + ar(code)) : ph === 'podium' ? 'ترتيب الليلة' : `جولة ${ar(s.k)} من ${ar(X.rounds)}`;
    const k = ph + ':' + s.r + (X.rd && g.key ? g.key(X) : '') + (ph === 'lobby' ? ':' + g.id + isHost() : /^(end|talk|podium|krev|kshow)$/.test(ph) ? ':' + isHost() : ph === 'guess' ? ':' + (sec.f != null) : '');
    strip.hidden = /^(lobby|podium|deal|kshow|krev)$/.test(ph) || (ph === 'draw' && !TV && innerHeight < 760) || !!(g.noStrip && X.rd && g.noStrip(X)); if (!strip.hidden) people(strip, inRound(), { done: ph === 'look' ? 'sn' : ph === 'vote' ? 'vd' : g.done ? (i) => g.done(X, i) : null, now: ph === 'word' || ph === 'draw' ? X.turn() : g.turn ? g.turn(X) : null }); else strip.innerHTML = '';
    lvNews(); $('#watch').hidden = TV || !X.rd || X.me != null || /^(lobby|podium)$/.test(ph);
    if (k === key) { if (cur && cur.patch && curSc) cur.patch(curSc); return; }
    const was = key.split(':')[0]; key = k; if (ph === 'look' && was !== 'look') M.banner(`<span class="mb-k">الجولة ${ar(s.k)}</span><b>${esc(X.cat)}</b>`, { hold: 500 });
    if (ph !== 'lobby') awake();
    if (ph === 'lobby' && window.LammaExplain) window.LammaExplain(g.id, true); // أول مرة على هذا الجوال: الشرح ينفتح وحده، ويُتخطى بلمسة
    const v = ph === 'lobby' ? lobby() : ph === 'podium' ? podium() : ph === 'deal' ? dealing() : g.scenes[ph] && X.rd ? g.scenes[ph](X) : lobby(); swap(v);
  }
  let wake = null; async function awake() { try { if (!wake && navigator.wakeLock) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch { wake = null; } }
  function lvNews() { const o = Object.assign({}, obj('lv', X.r)), r = code + ':' + X.r, old = lastLv.r === r ? lastLv.o : null; lastLv = { r, o }; if (!old) return; Object.keys(o).forEach((i) => { if (o[i] === 'safe' && old[i] == null) toast(`${X.P(i).n} طلع، وكان معنا في السالفة. كمّلوا`); }); }
  const inRound = () => (X.rd ? [...Array(X.n).keys()].map((i) => Object.assign(X.P(i), { i })) : here());
  // حَبْكَة: من يخرج من الصفحة وقت الكتابة أو التصويت يتغير شكله عند الكل، وتُعدّ مرات خروجه
  function outs(e, p) { const a = !!p.awn && p.on !== false && !p.left; if (a && !e.classList.contains('awn')) M.shake(e); e.classList.toggle('awn', a); let o = $('.ou', e); if (p.aw && game().away) { if (!o) { o = document.createElement('i'); o.className = 'ou'; e.append(o); } o.textContent = 'خرج ×' + ar(p.aw); } else if (o) o.remove(); }
  function people(box, list, { done = null, kick = false, now: cur1 = null } = {}) {
    const ids = new Set();
    list.forEach((p, k) => {
      ids.add(p.id); let e = box.querySelector(`[data-id="${CSS.escape(p.id)}"]`);
      if (!e) { e = document.createElement('div'); e.className = 'pl'; e.dataset.id = p.id; e.innerHTML = '<span class="hd"></span><i class="ck">✓</i><span class="nm"></span>'; box.append(e); M.land(e, { delay: M.gap(k), y: 30, scale: 0.4, dur: 520 }); if (box !== strip && k) snd('stick', { vol: 0.4 }); }
      e.style.setProperty('--c', C.color(p.av)); if (e.dataset.av !== p.av) { e.dataset.av = p.av; $('.hd', e).innerHTML = av(p); } $('.nm', e).textContent = p.n; e.classList.toggle('me', p.id === me.id); e.classList.toggle('off', p.on === false && !p.left); e.classList.toggle('rest', !!p.left || (p.i != null && has('lv', p.i)));
      e.classList.toggle('done', !!(done && p.i != null && (typeof done === 'function' ? done(p.i) : has(done, p.i)))); e.classList.toggle('turn', cur1 != null && p.i === cur1); outs(e, p); U.fly(e, p, now() - 4000); let c = $('.cr', e); if ((p.id === pub.host) !== !!c) { if (c) c.remove(); else { c = document.createElement('i'); c.className = 'cr'; c.style.fontStyle = 'normal'; c.textContent = 'مشرف'; e.append(c); } }
      if (kick && p.id !== me.id && !$('.kick', e)) { const b = document.createElement('button'); b.className = 'kick'; b.textContent = '✕'; b.setAttribute('aria-label', 'شيل ' + p.n); b.onclick = () => U.ask(`تشيل ${p.n} من الغرفة؟`, () => N.set(`${code}/pub/p/${p.id}`, null).catch(fail), 'شيله'); e.append(b); }
    });
    $$('.pl', box).forEach((e) => { if (!ids.has(e.dataset.id)) e.remove(); });
  }

  // ---------- الغرفة والإعدادات ----------
  const url = (tv) => location.origin + location.pathname + '?' + (Q.get('net') ? 'net=' + Q.get('net') + '&' : '') + (tv ? 'tv=1&' : '') + 'r=' + code;
  const qr = () => { try { const q = window.qrcode(0, 'M'); q.addData(url()); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true, alt: 'رمز QR لدخول الغرفة' }); } catch { return ''; } };
  const chips = (k, l, v) => `<div class="chips" data-k="${k}">${l.map(([x, t]) => `<button type="button" class="chip" data-v="${x}" aria-pressed="${String(v) === String(x)}">${t}</button>`).join('')}</div>`;
  const secs = (l) => l.map((n) => [n, ar(n) + ' ث']), row = (t, c) => `<div class="set"><span>${t}</span>${c}</div>`;
  function settings(g, s) {
    const T = {
      barra: [row('كل واحد يسأل كم مرة؟', chips('q', [[1, 'مرة'], [2, 'مرتين'], [3, ar(3) + ' مرات']], s.q)), row('وقت السؤال', chips('tq', [[0, 'براحتكم'], ...secs([30, 45, 60])], s.tq))],
      hirba: [row('وقت الكلمة', chips('tw', secs([10, 15, 25]), s.tw)), row('وقت النقاش', chips('td', secs([30, 45, 90]), s.td))],
      shakh: [row('وقت الخط', chips('ts', secs([10, 15, 25]), s.ts))],
      habka: [row('وقت كتابة الجواب', chips('hk', secs([30, 45, 60, 90]), s.hk)), row('الجولة الأخيرة', chips('hd', [[0, 'عادية'], [1, 'نقاطها مضاعفة']], s.hd))],
      kamml: [row('وقت الرسم', chips('kd', secs([45, 60, 90]), s.kd)), row('وقت التخمين', chips('kg', secs([20, 25, 40]), s.kg))]
    }[g.id].join('');
    const P = g.pts || (g.chain ? [['m', 'أطرف لحظة: لصاحبها'], ['a', 'أدق سلسلة: لصاحب العبارة']] : [['e', 'نجا من التصويت'], ['g', 'انكشف وخمّن الكلمة'], ['h', 'لمن صوّت عليه وأخطأ التخمين'], ['r', 'لبقية الفريق وقتها']]), LV = (k) => `<div class="set"><span>المستوى</span><div class="chips" data-k="${k}">${['سهل', 'متوسط', 'صعب'].map((t, i) => `<button type="button" class="chip" data-v="${k === 'hl' ? i : i + 1}">${t}</button>`).join('')}</div></div>`;
    return `${g.CATS ? `<details class="more"><summary>الفئات <small id="cS"></small></summary><div><div class="chips" data-k="hc">${g.CATS.map(([id, t]) => `<button type="button" class="chip" data-v="${id}">${t}</button>`).join('')}</div>${LV('hl')}</div></details>` : g.chain ? '' : `<details class="more"><summary>الفئات <small id="cS"></small></summary><div><div class="chips" data-k="cats">${W.cats.map((c) => `<button type="button" class="chip" data-v="${c.id}">${c.n}</button>`).join('')}<button type="button" class="chip" data-v="cu">فئتكم الخاصة</button></div><div class="set" id="cuB" hidden><span>كلمات فئتكم: كل كلمة في سطر</span><textarea class="field" id="cw" maxlength="1200" placeholder="بيت جدتي&#10;قهوة أبو فهد&#10;…">${esc(pub.cw || '')}</textarea><p class="muted" id="cwN"></p></div>${LV('lv')}</div></details>`}
        <details class="more"><summary>الجولات والوقت <small id="tS"></small></summary><div>${row('كم جولة؟', g.chain ? chips('kr', [1, 2, 3].map((n) => [n, ar(n)]), s.kr) : chips('R', [3, 5, 8, 12].map((n) => [n, ar(n)]), s.R))}${T}${g.chain || g.own ? '' : row('وقت التصويت', chips('tv', secs([30, 45, 60]), s.tv))}</div></details>
        <details class="more"><summary>النقاط <small id="pS"></small></summary><div>${P.map(([k, t]) => `<div class="stp"><span>${t}</span><div><button type="button" data-p="${k}" data-d="-1" aria-label="أقل">−</button><b data-pv="${k}"></b><button type="button" data-p="${k}" data-d="1" aria-label="أكثر">+</button></div></div>`).join('')}</div></details>`;
  }
  function lobby() {
    const h = isHost(), s = X.set, g = game();
    if (TV) return { html: `<section class="scene center"><h1 class="big">${esc(g.n)}</h1><div class="card saw code"><b>${esc(code)}</b><div class="qr">${qr()}</div></div><p class="big">صوّر الرمز، أو ادخل athar-games.com/lamma</p><div class="players" id="pls"></div></section>`, on() {}, patch(sc) { people($('#pls', sc), here()); } };
    return {
      html: `<section class="scene"><div class="card saw code"><b>${esc(code)}</b><div class="qr">${qr()}</div><div class="row"><button class="btn small" id="shB">شارك الرابط</button><button class="btn small" id="tvB">شاشة العرض</button><button class="btn small" id="lvB">اطلع</button></div></div>
        <div class="players" id="pls"></div><p class="muted center" id="need" style="text-align:center"></p>
        ${h ? `<div class="set"><span>وش نلعب؟</span><div class="games4">${LIST.map((x) => `<button type="button" class="gm" data-g="${x.id}" aria-pressed="${x === g}"><b>${x.n}</b><small>${x.s}</small></button>`).join('')}</div></div>${settings(g, s)}` : `<div class="card saw center" style="display:grid;gap:2px"><span class="muted">بتلعبون</span><b class="big">${g.n}</b><span class="muted">${g.s}</span></div>`}
        <div id="nt"></div><div class="dock">${h ? '<button class="btn main wide" id="stB">نبدأ يا اخواان؟</button>' : '<p class="muted" style="text-align:center">المشرف يبدأ إذا اكتمل العدد</p>'}</div></section>`,
      on(sc) {
        M.land($('.code', sc)); const share = async (u, t) => { try { if (navigator.share && !/tv=1/.test(u)) await navigator.share({ title: game().n, text: t, url: u }); else { await navigator.clipboard.writeText(u); toast('انتسخ الرابط'); } } catch (e) { if (e && e.name !== 'AbortError') toast(u); } };
        $('#shB', sc).onclick = () => share(url(), `تعال العب معنا «${game().n}»، رمز الغرفة ${code}`); $('#tvB', sc).onclick = () => { share(url(true)); toast('انتسخ رابط الشاشة، افتحه في التلفزيون أو اللابتوب'); };
        $('#lvB', sc).onclick = () => U.ask('تبي تطلع من الغرفة يا معلم؟', leave, 'إيه، طلّعني'); if (!h) return; if (g.warm) g.warm(s.hc).catch(fail); // بنك الأسئلة عند المشرف فقط
        const save = (o) => { const n = Object.assign({}, X.set, o), keep = Object.assign({}, n); if (demo && !('R' in o)) keep.R = (ls.get('lamma-set', {}) || {}).R || DEF.R; ls.set('lamma-set', keep); N.set(code + '/pub/set', n).catch(fail); };
        sc.addEventListener('click', (e) => {
          const b = e.target.closest('.chip'), p = e.target.closest('[data-p]'), z = X.set, gb = e.target.closest('.gm'); if (gb) { if (gb.dataset.g !== game().id) { snd('card'); N.set(code + '/pub/g', gb.dataset.g).catch(fail); } return; }
          if (p) { const k = p.dataset.p, v = Math.max(0, Math.min(9, z.pts[k] + +p.dataset.d)); save({ pts: Object.assign({}, z.pts, { [k]: v }) }); return; } if (!b) return; const k = b.parentElement.dataset.k, v = b.dataset.v;
          if (k === 'cats' || k === 'hc') { const l = z[k].split(',').filter(Boolean), n = l.includes(v) ? l.filter((x) => x !== v) : l.concat(v); if (n.length) save({ [k]: n.join(',') }); else toast('خلّوا فئة وحدة على الأقل'); } else if (k === 'lv' || k === 'hl') { const n = (z[k].includes(v) ? z[k].replace(v, '') : z[k] + v).split('').sort().join(''); if (n) save({ [k]: n }); } else save({ [k]: +v });
        });
        if ($('#cw', sc)) $('#cw', sc).onchange = (e) => { ls.set('lamma-cw', e.target.value); N.set(code + '/pub/cw', e.target.value || null).catch(fail); };
        $('#stB', sc).onclick = () => { const b = $('#stB', sc); b.disabled = true; startRound([], true).catch(oops).finally(() => { b.disabled = false; }); };
      },
      patch(sc) {
        const l = here(), z = X.set, n = live().length; people($('#pls', sc), l, { kick: h }); $('#need', sc).textContent = n < game().min ? `ناقصكم ${ar(game().min - n)} على الأقل` : n > game().max ? `أنتم ${ar(n)}: يلعب ${ar(game().max)} كل جولة والباقي بالدور` : `أنتم ${ar(n)}، جاهزين!`;
        const has0 = K.vals(pub.res).some((r) => r.d), nt = $('#nt', sc); if (has0 && nt.dataset.k !== String(Object.keys(pub.res).length)) { nt.dataset.k = String(Object.keys(pub.res).length); nt.innerHTML = `<div class="set"><span>ترتيب الليلة</span>${U.rankHTML(night(), me.id)}</div>`; }
        if (!h) return; const cs = z[g.CATS ? 'hc' : 'cats'].split(','); $$('[data-k="cats"] .chip,[data-k="hc"] .chip', sc).forEach((b) => b.setAttribute('aria-pressed', String(cs.includes(b.dataset.v)))); ['lv', 'hl'].forEach((k) => $$(`[data-k="${k}"] .chip`, sc).forEach((b) => b.setAttribute('aria-pressed', String(z[k].includes(b.dataset.v))))); ['R', 'q', 'tq', 'tv', 'tw', 'td', 'ts', 'kd', 'kg', 'kr', 'hk', 'hd'].forEach((k) => $$(`[data-k="${k}"] .chip`, sc).forEach((b) => b.setAttribute('aria-pressed', String(String(z[k]) === b.dataset.v))));
        $$('[data-pv]', sc).forEach((b) => { b.textContent = ar(z.pts[b.dataset.pv]); }); if ($('#cuB', sc)) { $('#cuB', sc).hidden = !cs.includes('cu'); const cw = U.customWords(pub.cw).length; $('#cwN', sc).textContent = cw >= 8 ? `${ar(cw)} كلمة، تمام` : `معكم ${ar(cw)}، والمطلوب ${ar(8)} على الأقل`; }
        if ($('#cS', sc)) $('#cS', sc).textContent = cs.length === (g.CATS || W.cats).length && !cs.includes('cu') ? 'كلها' : cs.length === 1 ? 'فئة وحدة' : cs.length === 2 ? 'فئتين' : cs.length < 11 ? `${ar(cs.length)} فئات` : `${ar(cs.length)} فئة`; $('#tS', sc).textContent = X.rounds === 1 ? 'جولة وحدة' : X.rounds === 2 ? 'جولتين' : `${ar(X.rounds)} جولات`; $('#pS', sc).textContent = (g.pts ? g.pts.map((x) => x[0]) : g.chain ? ['m', 'a'] : ['e', 'g', 'h', 'r']).map((k) => ar(z.pts[k])).join(' / '); $('#stB', sc).disabled = n < game().min;
      }
    };
  }
  const dealing = () => ({ html: `<section class="scene center" style="padding-top:12vh"><div style="width:150px">${game().wait()}</div><h2 class="big">نوزّع الأدوار…</h2></section>`, on(sc) { M.word($('h2', sc)); snd('flare', { vol: 0.7 }); } });
  function podium() {
    const l = night(), t = l.filter((p) => p.r === 1);
    return { html: `<section class="scene center"><h2 class="big">${!l.length || !l[0].s ? 'ولا نقطة!؟ نعيدها' : t.length > 1 ? 'راس براس!' : `${pick(['الفااائز ويستاهل', 'الفائز بلا منازع', 'هذي الهيبة!'])}<br><span style="color:var(--in)">${esc(t[0].n)}</span>`}</h2>${l.length && l[0].s ? U.podium(l) : ''}<div style="width:100%">${U.rankHTML(l, me.id)}</div><div class="dock" style="width:100%">${isHost() ? '<button class="btn main wide" id="bk">نكمّل الليلة</button>' : '<p class="muted">النقاط محفوظة، والمشرف يختار اللعبة الجاية</p>'}</div></section>`,
      on(sc) { U.crown(l, { key: `${code}-${X.st.r}`, me: me.id, again: isHost() ? '#bk' : '.dock .muted' }).then((r) => { if (!sc.isConnected) return; M.stagger($$('.pod>div', sc), M.land); if (l.length && l[0].s) { if (r !== 'done') S.winner(); M.confetti($('#confetti')); } }); if (isHost()) $('#bk', sc).onclick = () => X.act.lobby(); }, patch() {} };
  }

  // =========================================================
  // المشرف: ينظّم المراحل من جهازه بلا أن يعرف السر
  // =========================================================
  async function startRound(skip, fresh) {
    const g = game(), s = X.set, res = pub.res || {}, played = {}; Object.values(pub.rd || {}).forEach((r) => r && Object.keys(r.u || {}).forEach((u) => { played[u] = (played[u] || 0) + 1; }));
    let l = live().filter((p) => !skip.includes(p.id)); if (l.length < g.min) { await setSt('lobby'); throw Object.assign(new Error('few'), { msg: `صرتوا أقل من ${ar(g.min)}، ننتظر الباقين` }); }
    if (l.length > g.max) l = l.sort((a, b) => (played[a.id] || 0) - (played[b.id] || 0) || a.j - b.j).slice(0, g.max); l = K.shuffle(l);
    const r = String(Math.max(0, ...Object.keys(pub.rd || {}).filter((k) => pub.rd[k]).map(Number)) + 1), u = {}, i = {}; l.forEach((p, k) => { u[p.id] = k; i[k] = p.id; });
    const k = fresh || X.st.ph === 'podium' ? 1 : X.vo ? Math.max(1, X.st.k) : X.st.k + 1;
    if (g.chain || g.own) return g.deal(X, { r, k, u, i, l });
    // الفئة: من المختارة وفيها كلمات ما لُعبت الليلة، وتختلف عن السابقة إن أمكن
    const prev = X.rd && X.rd.cat, cand = K.shuffle(s.cats.split(',')).map((c) => ({ c, p: K.pool(U.wordsOf(c, pub.cw), s.lv, K.usedOf(res, c, U.wordsOf(c, pub.cw))), n: U.wordsOf(c, pub.cw).length })).filter((x) => x.p.length >= 3 && x.n >= 8);
    const ch = cand.find((x) => x.c !== prev) || cand[0]; if (!ch) { await setSt('lobby'); throw Object.assign(new Error('words'), { msg: 'خلصت كلمات هالفئات! زيدوا فئة أو مستوى' }); }
    await N.update(code + '/pub', { [`rd/${r}`]: { n: l.length, g: g.id, cat: ch.c, pool: ch.p.join(','), u, i }, [`ql/${r}`]: g.id === 'barra' ? K.laps(l.length, s.q) : null, [`qs/${r}`]: { i: 0, at: TS }, st: { ph: 'deal', r, k, ends: now() + 9000 } });
  }
  async function voidRound(why) {
    const r = X.r, cat = X.rd.cat, P = `${code}/pub/`; if (!X.vo) await N.set(`${P}vo/${r}`, why); const op = obj('op', r) || {};
    if (!op.f) await N.set(`${P}op/${r}/f`, true).catch(fail); if (!op.w) await N.set(`${P}op/${r}/w`, true).catch(fail);
    // الكلمة التي انكشفت لأصحابها تُحرق حتى ما تتكرر الليلة
    if (!X.res) { const [w, f] = await Promise.all([N.get(`${code}/sec/${r}/w`), N.get(`${code}/sec/${r}/f`)]); if (K.vals(w).length === X.n) { const pool = X.rd.pool.split(',').map(Number), wi = pool[K.mix(w, pool.length)]; await N.set(`${P}res/${r}`, { g: game().id, cat, w: wi, t: X.words[wi].t, f: X.rd.i[K.mix(f, X.n)], x: 'void' }); } }
    if (why === 'deal') { const miss = Object.keys(X.rd.i).filter((i) => !has('dd', i)).map((i) => X.rd.i[i]); await startRound(miss); } else await setSt('end');
  }
  async function finish(x) {
    const r = X.r, P = `${code}/pub/`; if (!(obj('op', r) || {}).w) await N.set(`${P}op/${r}/w`, true); const [w, f, v] = await Promise.all(['w', 'f', 'v'].map((k) => N.get(`${code}/sec/${r}/${k}`)));
    const pool = X.rd.pool.split(',').map(Number), wi = pool[K.mix(w, pool.length)], F = K.mix(f, X.n), o = X.opts(), gu = X.gu(); if (x !== 'esc') x = o && gu != null && o[gu] === wi ? 'gok' : 'gno';
    const T = K.tally(v, X.n), d0 = K.score({ n: X.n, f: F, votes: v || {}, x, pts: X.set.pts, out: Object.keys(X.rd.i).map(Number).filter((i) => has('lv', i)) }), d = {}; Object.keys(d0).forEach((i) => { d[X.rd.i[i]] = d0[i]; });
    if (!X.res) await N.set(`${P}res/${r}`, { g: game().id, cat: X.rd.cat, w: wi, t: X.words[wi].t, f: X.rd.i[F], x, tie: T.tie, d }); await setSt('end');
  }
  const away = (p) => !p || p.left || (p.on === false && (p.at || 0) < now() - AWAY);
  async function step() {
    const s = X.st, ph = s.ph, r = s.r, late = now() > (s.ends || 0); if (!X.rd || /^(lobby|end|podium)$/.test(ph)) return; const g = game(); if (g.chain || g.own) return g.step(X, { late, setSt, st, away: (i) => away(pub.p[X.rd.i[i]]) });
    if (X.vo) return voidRound(X.vo); const all = [...Array(X.n).keys()], P = `${code}/pub/`;
    if (ph === 'deal') { if (all.every((i) => has('dd', i))) await setSt('look', 45000); else if (late || all.some((i) => !has('dd', i) && away(pub.p[X.rd.i[i]]))) await voidRound('deal'); return; }
    if (/^(look|ask|word|draw|talk|vote)$/.test(ph) && !(obj('op', r) || {}).f) {
      for (const i of all) if (!has('lv', i) && away(pub.p[X.rd.i[i]])) {
        let a = null; if (N.local) { a = N.truth(code, r, i); await N.set(`${P}lv/${r}/${i}`, a); }
        else for (const t of ['safe', 'fake']) { try { await N.set(`${P}lv/${r}/${i}`, t); a = t; break; } catch { /* القاعدة رفضت هذا الجواب */ } }
        if (a === 'fake') return voidRound('fake'); return;
      }
      if (X.n - X.gone() < game().min) return voidRound('few');
    }
    if (ph === 'look' && (late || all.every((i) => has('sn', i) || has('lv', i)))) { if (g.starts && X.go == null) return; await N.update(code + '/pub', { [`qs/${r}`]: { i: g.starts ? okT(0) : okQ(0), at: TS }, st: st(g.first) }); return; }
    if (ph === 'word' || ph === 'draw') { // الدور: ينتقل بإرسال صاحبه، أو بانتهاء وقته، أو بخروجه
      const i = X.qi, t = okT(now() > X.qat + X.set[ph === 'word' ? 'tw' : 'ts'] * 1000 + 2200 ? i + 1 : i); if (t !== i) await N.set(`${P}qs/${r}`, { i: t, at: TS }); else if (t >= X.turns) await (g.talk ? setSt('talk', g.talk(X)) : X.act.vote()); return;
    }
    if (ph === 'ask') { const i = X.qi, t = okQ(X.set.tq && now() > X.qat + X.set.tq * 1000 + 300 ? i + 1 : i); if (t >= X.pairs.length) await setSt('talk', g.talk(X)); else if (t !== i) await N.set(`${P}qs/${r}`, { i: t, at: TS }); return; }
    if (ph === 'talk' && late) return X.act.vote();
    if (ph === 'vote' && (late || all.every((i) => has('vd', i) || has('lv', i)))) { if (!(obj('op', r) || {}).f) await N.set(`${P}op/${r}/f`, true); await setSt('out', g.REVEAL(X)); return; }
    if (ph === 'out' && late && sec.f != null) { if (sec.one === sec.f) await setSt('guess', 21000); else await finish('esc'); return; }
    if (ph === 'guess' && (late || X.gu() != null)) { if (X.gu() != null) await sleep(700); await finish(); }
  }
  const okT = (i) => { while (i < X.turns && has('lv', X.turn(i))) i++; return i; };
  const okQ = (i) => { const p = X.pairs; while (i < p.length && (has('lv', p[i][0]) || has('lv', p[i][1]))) i++; return i; };

  let ticking = false, hostSince = 0;
  async function tick() {
    if (cur && cur.tick && curSc && pub) cur.tick(curSc); if (!pub || !code || TV) return; claim(); if (ticking) return;
    // المشرف انقطع أو طلع: أول لاعب متصل يستلم مكانه
    const h = pub.p && pub.p[pub.host]; if (!isHost() && (!h || h.left || h.on === false)) { hostSince = hostSince || Date.now(); const a = live().filter((p) => !p.b), i = a.findIndex((p) => p.id === me.id); if (i >= 0 && Date.now() - hostSince > (h && !h.left ? 5000 : 300) + i * 2500) { hostSince = Date.now(); N.set(code + '/pub/host', me.id).then(() => toast('المشرف طلع، وصرت أنت المشرف')).catch(fail); } return; } hostSince = 0;
    if (!isHost()) return; ticking = true; try { await step(); } catch (e) { fail(e); await sleep(500); } ticking = false;
  }
  setInterval(tick, 250);

  // =========================================================
  // الآليون: لكل آلي هوية مستقلة ويمر من نفس حماية القراءة
  // =========================================================
  async function bots() {
    if (!demo || !code) return; const r = X.r, rd = X.rd, ph = X.st.ph, T = botT[r] = botT[r] || { t0: {}, f: {} }; const after = (k, ms, f) => { T.t0[k] = T.t0[k] || Date.now(); if (Date.now() - T.t0[k] > ms && !T.f[k]) { T.f[k] = 1; f(); } };
    if (rd && !X.vo) for (const i of Object.keys(rd.i).map(Number)) {
      const id = rd.i[i], p = pub.p[id]; if (!p || !p.b) continue; const B = N.as(id), h = hash(r + id), set = (k, v) => B.set(`${code}/pub/${k}/${r}/${i}`, v);
      if (rd.h || game().own) { game().bot(X, { i, id, B, h, after, r }); continue; }
      if (!has('dd', i)) after('d' + i, 100 + h % 400, () => B.update(code, { [`sec/${r}/f/${i}`]: K.seed(), [`sec/${r}/w/${i}`]: K.seed(), [`sec/${r}/s/${i}`]: K.seed(), [`pub/dd/${r}/${i}`]: true }));
      if (ph === 'look' && game().starts && X.go == null && rd.n && N.mayStart(code, r, i, false) && [...Array(rd.n).keys()].every((k) => has('dd', k))) after('go' + i, 600, () => B.set(`${code}/pub/go/${r}`, i));
      if (game().bot) game().bot(X, { i, id, B, h, after, r, base: `${code}/sec/${r}/` });
      if (ph === 'look' && !has('sn', i)) after('s' + i, 900 + h % 2200, () => set('sn', true));
      if (ph === 'ask' && X.pair() && X.pair()[0] === i && X.pair()[1] !== X.me) after('q' + X.qi, 3800, () => X.act.nextQ());
      if (ph === 'vote' && !has('vd', i)) after('v' + i, 2200 + h % 5000, () => { const c = [...Array(X.n).keys()].filter((k) => k !== i), hot = hash(r + 'x') % X.n; B.update(code, { [`sec/${r}/v/${i}`]: hot !== i && h % 5 < 3 ? hot : pick(c), [`pub/vd/${r}/${i}`]: true }); });
      if (sec.f != null && sec.one === sec.f && i !== sec.f && !X.opts()) after('o' + i, 700 + i * 300, async () => { const pool = rd.pool.split(',').map(Number); if (!X.opts()) B.set(`${code}/pub/o/${r}`, K.options(X.words, pool[K.mix(await B.get(`${code}/sec/${r}/w`), pool.length)], K.usedOf(pub.res, rd.cat)).join(',')); });
      if (ph === 'guess' && i === sec.f && X.opts() && X.gu() == null) after('g', 4500, () => B.set(`${code}/pub/gu/${r}`, K.rnd(6)));
    }
    botT.t = setTimeout(() => bots().catch((e) => { fail(e); botT.t = setTimeout(bots, 800); }), 300);
  }

  // =========================================================
  // الثيم والصوت والبداية
  // =========================================================
  // ثيم كل لعبة هو الافتراضي (own)، ويتغير وحده مع تغيّر اللعبة في الغرفة
  let pickT = null; try { pickT = localStorage.getItem('athar-lamma-theme'); } catch { /* تجاهل */ } if (!['light', 'navy', 'blue'].includes(pickT)) pickT = 'own';
  function paint() { document.documentElement.dataset.theme = pickT === 'own' ? shownG || 'barra' : pickT; document.documentElement.dataset.game = shownG || 'barra'; $$('.theme-dot').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === pickT))); }
  function skin(g) { document.body.classList.remove('menu'); if (shownG === g.id) return; shownG = g.id; $('#gameName').textContent = g.n; document.title = g.n + ' | أثَر للألعاب'; paint(); if (window.LammaExplain) window.LammaExplain(g.id, false); }
  $$('.theme-dot').forEach((b) => { b.onclick = () => { pickT = b.dataset.setTheme; paint(); try { localStorage.setItem('athar-lamma-theme', pickT); if (pickT !== 'own') localStorage.setItem('athar-theme', pickT); } catch { /* تجاهل */ } }; });
  const sb = $('#soundBtn'); sb.setAttribute('aria-pressed', String(S.on)); sb.onclick = () => { const o = S.toggle(); sb.setAttribute('aria-pressed', String(o)); toast(o ? 'رجّعنا الصوت' : 'سكّرنا الصوت… على راحتكم'); };
  $('.brand').addEventListener('click', (e) => { if (code && pub && !TV) { e.preventDefault(); U.ask('تبي تطلع من اللعبة يا معلم؟', leave, 'إيه، طلّعني'); } });
  document.addEventListener('visibilitychange', () => {
    const p = code && pub && pub.p && pub.p[me.id]; if (TV || !p || p.left || !game().away) return; const P = `${code}/pub/p/${me.id}`;
    if (document.hidden) { if (/^h[cwv]$/.test(X.st.ph) && X.me != null) N.update(P, { aw: Math.min(999, (p.aw || 0) + 1), awn: true }).catch(fail); } else if (p.awn) N.update(P, { awn: false }).catch(fail);
  });
  if (TV) document.body.classList.add('tv');
  if ('serviceWorker' in navigator && /^https:|localhost|127\./.test(location.origin) && !Q.get('fbemu')) navigator.serviceWorker.register('sw.js').catch(() => {});

  // رجوع تلقائي للغرفة بعد التحديث أو قفل التطبيق
  (async () => {
    const r = en(Q.get('r') || ''), last = ss.get('lamma-room', null) || ((ls.get('lamma-last', null) || {}).c), dm = ss.get('lamma-demo', null), ok = /^\d{5}$/.test(r);
    if (TV) { if (ok) { try { await enterRoom(r, 'online'); return; } catch (e) { fail(e); } } home('ما لقينا الغرفة'); return; }
    if (window.LammaSolo.resume({ swap, home, me })) { key = 'solo'; skin(G.barra); return; }
    if (ok && last === r) { // تحديث الصفحة لا يطرد من الغرفة ولا من التجربة
      stage.innerHTML = '<section class="scene center" style="padding-top:20vh"><h2 class="big">نرجّعك لمكانك…</h2></section>';
      try { const mode = dm === r ? 'local' : 'online', n = await Net.open(mode), p = await n.get(`${r}/pub/p/${n.uid}`); if (p && !p.left && !code) { me.name = me.name || p.n; await enterRoom(r, mode); if (dm === r) { demo = true; bots(); } return; } } catch (e) { fail(e); }
    }
    if (ok || askedG()) home(); else menu();
  })();
  // زر الرجوع: من اللعبة للقائمة، ومن الغرفة أو الجوال الواحد يسأل قبل ما يطلع
  addEventListener('popstate', () => {
    const q = new URLSearchParams(location.search), g = q.get('g'), r = q.get('r');
    if (code || key === 'solo') { const back = code ? { g: Q.get('g'), r: code } : { g: 'barra' }; goto(back, true); U.ask('تبي تطلع من اللعبة يا معلم؟', code ? leave : () => window.LammaSolo.quit(), 'إيه، طلّعني'); return; }
    if (G[g] || r) { goto({ g: G[g] ? g : null, r }); homeG = G[g] || G.barra; home(); } else menu();
  });
  window.LammaApp = { get game() { return shownG; }, get X() { return X; }, get code() { return code; }, get net() { return N; }, get pub() { return pub; } };
})();
