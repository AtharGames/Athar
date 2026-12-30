/* =========================================================
   سِجَال | جوال المشارك
   يدخل برمز الغرفة، يختار فريقه، ويعرض الفقرة الجارية حسب دوره
   (فردي: يجاوب بنفسه، جماعي: القائد يرسل والباقي يتشاورون، مواجهة: الرسّام، ألغام: صاحب الدور)
   ========================================================= */
(() => {
  'use strict';
  const F = window.FZ, Net = window.FazaaNet, GM = window.FZ_GAMES, ST = window.FZ_STAGES;
  const { $, $$, esc, ar, num, plus, FX, store } = F;
  const G = GM.GAMES;
  const ME_KEY = 'fazaa-me';

  // هويتي: في وضع التجربة المحلي لكل تبويب هوية مستقلة (sessionStorage)
  const meStore = Net.local ? {
    json(k, d) { try { const v = sessionStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    put(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ } },
    del(k) { try { sessionStorage.removeItem(k); } catch { /* تجاهل */ } }
  } : store;
  let me = meStore.json(ME_KEY, null); // { room, pid, name }
  let S = null, T = {}, P = {}, SCORE = null;
  let offset = 0, timer = 0, watchers = [], offMine = null, offLead = null, offSugg = null, sugg = {}, suggCbs = [], endCbs = [], ended = false;
  let rendered = '';       // مفتاح آخر عرض حتى ما نعيد الرسم بلا داعي
  let mineAns = null, leadAns = null, myBomb = null, endKey = '', offCrowd = null, crowdGot = [], sending = null, lastBeat = 0, roundId = '', roundPh = '', waitAt = 0, waitT = 0;
  const now = () => Date.now() + offset;
  const room = () => me && me.room;

  // ---------- الشخصية ----------
  const CAST = window.FZ_CAST;
  let av = store.get('fazaa-av'); if (!CAST.ok(av)) av = CAST.random();
  function paintPick(mood) {
    const c = CAST.CHARS[+av[0]];
    $('#avPick').innerHTML = `<div class="pk-top"><span class="av big">${CAST.svg(av, mood)}</span><div><b>${c.n}</b><small>${c.t}</small><button type="button" class="chip" data-rnd>شخصية عشوائية</button></div></div>
      <div class="pk-row" role="group" aria-label="الشخصية">${CAST.CHARS.map((x, i) => `<button type="button" class="pk-ch" data-i="0" data-v="${i}" aria-label="${x.n}" aria-pressed="${+av[0] === i}"><span class="av">${CAST.svg(i + av.slice(1))}</span></button>`).join('')}</div>
      <div class="pk-row cols" role="group" aria-label="اللون">${CAST.COLORS.map((x, i) => `<button type="button" class="pk-col" data-i="1" data-v="${i}" style="--c:${x}" aria-label="${CAST.COLOR_NAMES[i]}" aria-pressed="${+av[1] === i}"></button>`).join('')}</div>
      <div class="pk-row" role="group" aria-label="التعبير">${CAST.FACES.map((x, i) => `<button type="button" class="chip pk-fc ${+av[2] === i ? 'on' : ''}" data-i="2" data-v="${i}" aria-pressed="${+av[2] === i}">${x}</button>`).join('')}</div>`;
  }
  $('#avPick').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.rnd != null) av = CAST.random();
    else { const a = av.split(''); a[+b.dataset.i] = b.dataset.v; av = a.join(''); }
    store.set('fazaa-av', av); paintPick(); FX.pop(520);
  });
  paintPick();

  // ---------- الدخول ----------
  const qs = new URLSearchParams(location.search);
  if (qs.get('r')) $('#codeIn').value = ar(qs.get('r'));
  if (me && me.name) $('#nameIn').value = me.name;

  $('#joinForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    FX.unlock();
    const code = F.toLatin($('#codeIn').value).replace(/\D/g, '');
    const name = $('#nameIn').value.trim().slice(0, 20);
    const err = $('#joinErr');
    err.hidden = true;
    if (code.length !== 5) { err.textContent = 'الرمز ٥ أرقام'; err.hidden = false; return; }
    if (!name) { err.textContent = 'اكتب اسمك'; err.hidden = false; return; }
    const btn = $('.btn-gold', e.currentTarget); btn.disabled = true;
    try {
      const r = await Net.rooms.check(code);
      if (r !== 'ok') { err.textContent = r === 'old' ? 'انتهت هذه الغرفة، اطلب الرمز الجديد' : 'ما لقينا غرفة بهذا الرمز'; err.hidden = false; return; }
      // الشخصية محفوظة في معرّف المشارك، فمن رجع لنفس الغرفة ترجع له شخصيته
      const pid = me && me.room === code && me.pid ? me.pid : CAST.pid(av);
      me = { room: code, pid, name };
      meStore.put(ME_KEY, me);
      const ex = await Net.get(`${code}/p/${pid}`);
      if (ex && ex.t != null) { await Net.update(`${code}/p/${pid}`, { n: name, on: true }); start(); return; }
      // اللعب الفردي (فريق واحد ضمني): دخول مباشر بدون اختيار فريق
      const TT = (await Net.get(code + '/T')) || {};
      if (Object.keys(TT).length === 1) { await Net.set(`${code}/p/${pid}`, { n: name, t: Object.keys(TT)[0], j: Net.TS, on: true }); start(); }
      else teamScreen();
    } catch (x) { console.error(x); err.textContent = 'تعذّر الاتصال، حاول مرة ثانية'; err.hidden = false; }
    finally { btn.disabled = false; }
  });

  // ---------- اختيار الفريق ----------
  let offTeams = null;
  function teamScreen(change = false) {
    F.show('screen-team');
    $('#meName').textContent = me.name; $('#meRoom').textContent = 'غرفة ' + ar(me.room);
    if (offTeams) offTeams();
    let TT = {}, PP = {};
    const draw = () => {
      $('#teamPick').innerHTML = F.teamList(TT).map((t) => {
        const n = F.members(PP, t.id).length;
        return `<button class="tpick tactile" data-t="${t.id}" style="--tc:${t.c}"><b>${esc(t.n)}</b><small>${ar(n)} ${n === 1 ? 'مشارك' : 'مشاركين'}${t.l && PP[t.l] ? ' — 👑 ' + esc(PP[t.l].n) : ' — بلا قائد'}</small></button>`;
      }).join('');
    };
    const o1 = Net.watch(me.room + '/T', (v) => { TT = v || {}; draw(); });
    const o2 = Net.watch(me.room + '/p', (v) => { PP = v || {}; draw(); });
    offTeams = () => { o1(); o2(); offTeams = null; };
    $('#teamPick').onclick = async (e) => {
      const b = e.target.closest('.tpick'); if (!b) return;
      FX.pop(560);
      try {
        if (change) await Net.update(`${me.room}/p/${me.pid}`, { t: b.dataset.t });
        else await Net.set(`${me.room}/p/${me.pid}`, { n: me.name, t: b.dataset.t, j: Net.TS, on: true });
        offTeams && offTeams();
        start();
      } catch (x) { console.error(x); F.toast('تعذّر الدخول، حاول مرة ثانية'); }
    };
  }

  // ---------- المتابعة ----------
  function start() {
    S = null; rendered = ''; roundId = '';
    watchers.forEach((w) => w()); watchers = [];
    $('#meName').textContent = me.name; $('#meRoom').textContent = 'غرفة ' + ar(me.room);
    Net.rooms.guard(me.room, () => { if (me && me.room) closed(); });
    if (!Net.local) Net.presence(`${me.room}/p/${me.pid}/on`, true, false).catch(() => {});
    watchers.push(Net.watch(me.room + '/T', (v) => { T = v || {}; render(false); }));
    watchers.push(Net.watch(me.room + '/p', (v) => {
      P = v || {};
      if (!P[me.pid]) { kicked(); return; }
      render(false);
    }));
    watchers.push(Net.watch(me.room + '/sc', (v) => { SCORE = v; if (S && S.ph === 'intro') render(true); }));
    watchers.push(Net.watch(me.room + '/s', (v) => {
      if (!v) { closed(); return; }
      const fresh = !S || S.r !== v.r || S.ph !== v.ph || S.sub !== v.sub;
      // المقدّم أنهى الوقت مبكرًا: نرسل الرسمة أو الوصف قبل القفل
      if (S && S.r === v.r && S.ph === 'play' && v.ph === 'lock' && !ended) { ended = true; S = v; endCbs.forEach((f) => { try { f(); } catch (e) { console.error(e); } }); }
      S = v;
      if (fresh) onRound();
      render(fresh);
    }));
    F.keepAwake(); window.__fzAwake = true;
  }
  function kicked() {
    Net.rooms.leave();
    [offMine, offLead, offSugg, offCrowd].forEach((f) => f && f()); offMine = offLead = offSugg = offCrowd = null; // يترك مكانه في الاتصال
    ST.clear();
    watchers.forEach((w) => w()); watchers = [];
    clearInterval(timer);
    F.show('screen-join');
    F.toast('أُخرجت من الغرفة');
  }
  function closed() {
    Net.rooms.leave();
    ST.clear();
    watchers.forEach((w) => w()); watchers = [];
    clearInterval(timer);
    meStore.del(ME_KEY); me = me ? { name: me.name } : null; if (me) meStore.put(ME_KEY, me);
    F.show('screen-join');
    F.toast('انتهت الغرفة');
  }

  // ---------- من أنا؟ ----------
  const isInd = () => Object.keys(T || {}).length === 1;
  function whoAmI() {
    const p = P[me.pid] || {};
    const tid = String(p.t);
    const t = T[tid] || {};
    const ind = isInd();
    return { pid: me.pid, name: me.name, team: tid, unit: ind ? me.pid : tid, ind, teamName: t.n || '', color: ind ? F.pcolor(me.pid) : (t.c || '#888'), leader: ind ? null : t.l, isLeader: !ind && t.l === me.pid };
  }
  function canAnswer(m) {
    if (!S) return false;
    if (S.m === 'solo') return true;
    if (S.m === 'team') return m.isLeader;
    if (S.m === 'duel') return !!(S.dw && S.dw[me.pid]);
    if (S.m === 'turn') return S.cur === me.pid;
    return false;
  }

  // جولة جديدة: نتابع إجابتي وإجابة قائدي
  function onRound() {
    endCbs = []; ended = false;
    // نفس الجولة تغيّرت مرحلتها (قفل ثم كشف): جوابي ومن أرسل يبقيان كما هما
    const rid = S ? S.r + '|' + (S.sub || '') : '';
    if (rid !== roundId) {
      if (S && S.ph === 'play' && S.g !== 'mines' && roundPh === 'play') F.toast('المقدّم بدّل السؤال');
      roundId = rid; mineAns = null; leadAns = null; sugg = {}; sending = null; crowdGot = []; lastBeat = 0;
      if (offCrowd) { offCrowd(); offCrowd = null; }
    }
    roundPh = S ? S.ph : '';
    if (offMine) { offMine(); offMine = null; }
    if (offSugg) { offSugg(); offSugg = null; }
    if (offLead) { offLead(); offLead = null; }
    if (!S || !S.r || (S.ph !== 'play' && S.ph !== 'lock' && S.ph !== 'reveal')) return;
    offMine = Net.watch(`${me.room}/a/${S.r}/${me.pid}`, (v) => { const was = mineAns; mineAns = v ? v.v : null; if (was !== mineAns && S.ph === 'play' && S.g === 'mines') render(true); else if (was == null && mineAns != null) showWait(); });
    const m = whoAmI();
    if (S.m === 'team' && m.leader && !m.isLeader) {
      offLead = Net.watch(`${me.room}/a/${S.r}/${m.leader}`, (v) => { leadAns = v ? v.v : null; leadNote(); if (leadAns != null) showWait(); });
    }
    // اقتراحات أعضاء فريقي (القائد يعتمد الإجابة النهائية)
    if (suggestOn()) {
      offSugg = Net.watch(`${me.room}/sg/${S.r}`, (v) => {
        const mt = whoAmI().team, out = {};
        Object.keys(v || {}).forEach((pid) => { if (P[pid] && P[pid].t === mt) out[pid] = v[pid].v; });
        sugg = out; suggCbs.forEach((f) => { try { f(sugg); } catch (e) { console.error(e); } });
      });
    }
    // لغمي (أو لغم فريقي) في الألغام
    if (S.g === 'mines') {
      const d = parse(S.d) || {};
      if (S.sub === 'place') myBomb = null;
      else if (d.pr && myBomb == null) {
        const who = d.unit === 'team' ? m.leader : me.pid;
        if (who) Net.get(`${me.room}/a/${d.pr}/${who}`).then((v) => { if (v) { myBomb = +v.v; render(true); } });
      }
    }
    if (S.ph === 'play' && (S.m !== 'turn' || S.cur === me.pid)) { FX.whistle(); F.vibrate(60); }
  }
  // نص الجولة يكتبه أي جهاز في الغرفة: تُنزع منه رموز الوسوم قبل أن يصل للرسم
  const plain = (k, v) => (typeof v === 'string' ? v.replace(/[<>"]/g, (c) => ({ '<': '‹', '>': '›', '"': '”' }[c])) : v);
  const parse = (j) => { try { return j ? JSON.parse(j, plain) : null; } catch { return null; } };

  // ---------- العرض ----------
  function render(force) {
    if (!S || !P[me.pid]) return;
    const m = whoAmI();
    $('#meName').innerHTML = CAST.of(me.pid) + esc(me.name);
    $('#meRoom').innerHTML = m.ind ? `غرفة ${ar(me.room)}` : `<span class="tchip mini" style="--tc:${m.color}">${esc(m.teamName)}</span>${m.isLeader ? ' 👑 القائد' : ''}`;
    const key = [S.ph, S.r, S.sub, S.g, ...(S.ph === 'play' && S.m !== 'team' ? [] : [m.isLeader, m.leader]), m.team, S.cur, (S.dw && S.dw[me.pid]) ? 1 : 0, S.ph === 'board' || S.ph === 'end' || (S.ph === 'play' && S.g === 'mines') ? S.d : '', mineAns != null ? 1 : 0].join('|');
    if (!force && key === rendered) return;
    rendered = key;
    clearInterval(timer);
    // لون الجوال وديكوره يتبع مسرح الفقرة على الشاشة الكبيرة
    if (['intro', 'play', 'lock', 'reveal', 'board'].includes(S.ph)) ST.use(S.g, S.ph); else ST.clear();
    if (S.ph !== 'reveal' && window.FZ_BANK) FZ_BANK.close();
    if (S.ph === 'lobby' && m.ind) return waitView(`${CAST.of(me.pid, null, 'big')}<h2>أهلًا ${esc(me.name)}</h2><p><span class="tchip" style="--tc:${m.color}">👤 تلعب لنفسك</span></p><p class="muted">انتظر المقدّم يبدأ السِّجال…</p>`);
    if (S.ph === 'lobby') return waitView(`${CAST.of(me.pid, null, 'big')}<h2>أهلًا ${esc(me.name)}</h2><p>أنت في فريق <span class="tchip" style="--tc:${m.color}">${esc(m.teamName)}</span>${m.isLeader ? '<br><b class="lead-badge">👑 أنت قائد الفريق</b>' : ''}</p><p class="muted">انتظر المقدّم يبدأ السِجَال…</p><button class="btn btn-ghost" id="chgTeam">غيّر فريقي</button>`, () => { $('#chgTeam').onclick = () => { watchers.forEach((w) => w()); watchers = []; teamScreen(true); }; });
    if (S.ph === 'intro') return introView(m);
    if (S.ph === 'board') return boardView(m);
    if (S.ph === 'end') return endView(m);
    if (S.g === 'mines') return minesView(m);
    if (S.ph === 'play' || S.ph === 'lock') return playView(m);
    if (S.ph === 'reveal') return revealView(m);
  }
  function waitView(html, after) {
    $('#pgame').innerHTML = '';
    F.show('screen-wait');
    $('#waitCard').innerHTML = html;
    if (after) after();
  }
  function roleLine(g, m) {
    if (m.ind) return g.mode === 'mines' ? '<b class="lead-badge">💣 كل واحد يخبّي لغمه ويلعب بنفسه</b>' : g.mode === 'duel' ? '<b class="lead-badge">✏️ الكل يرسم من جواله</b>' : '<b class="lead-badge">📱 كلكم تجاوبون من جوالاتكم</b>';
    if (g.mode === 'team' && g.suggest) return m.isLeader ? '<b class="lead-badge">👑 أنت القائد: تشوف اقتراحات فريقك وتعتمد الإجابة</b>' : `<span class="muted">اقترح، والقائد ${m.leader && P[m.leader] ? '«' + esc(P[m.leader].n) + '»' : ''} يعتمد</span>`;
    if (g.mode === 'team') return m.isLeader ? '<b class="lead-badge">👑 أنت القائد: تشاور مع فريقك وأرسل الإجابة</b>' : `<span class="muted">القائد ${m.leader && P[m.leader] ? '«' + esc(P[m.leader].n) + '»' : ''} يرسل، وأنت تشاور معه</span>`;
    if (g.mode === 'duel') return S.dw && S.dw[me.pid] ? '<b class="lead-badge">✏️ أنت رسّام فريقك!</b>' : `<span class="muted">رسّام فريقك: ${esc((Object.keys(S.dw || {}).filter((p) => P[p] && String(P[p].t) === m.team).map((p) => P[p].n)[0]) || '—')}</span>`;
    if (g.mode === 'mines') return parse(S.d) && parse(S.d).unit === 'solo' ? '<b class="lead-badge">💣 كل واحد يلعب بنفسه</b>' : (m.isLeader ? '<b class="lead-badge">👑 أنت تضغط عن فريقك</b>' : '<span class="muted">القائد يخبّي اللغم ويضغط عن الفريق</span>');
    return '<b class="lead-badge">📱 كلكم تجاوبون من جوالاتكم</b>';
  }
  const jokerLine = (m) => (!m.ind && SCORE && SCORE.J && SCORE.J[m.team] != null && +SCORE.J[m.team] === (S.gi || 0) ? '<p><span class="cu-tag md">الجوكر معكم: نقاط البطولة ×٢</span></p>' : '');
  function introView(m) {
    const g = G[S.g]; if (!g) return;
    waitView(`<div class="booth-sign small"><span class="b-ico">${g.ico}</span><h2>${esc(g.name)}</h2><span class="mode-badge m-${GM.effMode(g, m.ind)}">${GM.modeLabel(g, m.ind)}</span></div>
      ${window.FZ_DEMO && FZ_DEMO.has(S.g) ? FZ_DEMO.sumHtml(S.g, m.ind) + '<p class="muted">الشرح على شاشة العرض 📺</p>' : `<p class="how">${esc(GM.howOf(g, m.ind))}</p>`}<p>${roleLine(g, m)}</p>${jokerLine(m)}<p class="muted">الفقرة ${ar((S.gi || 0) + 1)} من ${ar(S.gn || 1)}</p>`);
    FX.swoosh();
  }
  // في المسارح يكفي القائد تاجه، والتفصيل ظهر في شاشة الشرح
  const shortRole = (g, m) => (!m.ind && m.isLeader && g.mode === 'team' ? '<b class="lead-badge">👑 القائد</b>' : '');
  function bar(g, m) {
    const parts = [`<span class="pb-g">${g.ico} ${esc(g.name)}</span>`];
    if (S.rn) parts.push(`<small>${ar((S.ri || 0) + 1)}/${ar(S.rn)}</small>`);
    $('#pbar').innerHTML = `${parts.join('')}<span class="pb-role">${ST.id ? shortRole(g, m) : roleLine(g, m)}</span><span id="pTimer"></span>`;
  }
  function tickTimer(onView) {
    const t = () => {
      if (!S || S.ph !== 'play') { $('#pTimer') && ($('#pTimer').innerHTML = ''); return; }
      const left = (S.at + S.dl * 1000 - now()) / 1000;
      const el = $('#pTimer');
      if (el) { if (S.at > now()) F.setRing(el, 1, '…', 'pre'); else F.setRing(el, left / S.dl, F.clock(left), left <= 5 ? 'hot' : ''); }
      const n = Math.ceil(left);
      if (left > 0 && n <= 5 && n !== lastBeat) { lastBeat = n; ST.beat(n, { waiting: mineAns != null || sending != null || leadAns != null }); }
      if (onView && S.vw && now() >= S.at + S.vw * 1000) { const f = onView; onView = null; f(); }
      if (!ended && left <= 1.3) { ended = true; endCbs.forEach((f) => { try { f(); } catch (e) { console.error(e); } }); }
    };
    t(); timer = setInterval(t, 250);
  }

  // اقتراح عضو الفريق: يقدر يغيّره، والقائد يشوفه
  const suggestOn = () => !!(S && S.m === 'team' && G[S.g] && G[S.g].suggest);
  function suggest(v) {
    if (!S || S.ph !== 'play') { F.toast('انتهى الوقت'); return Promise.resolve(false); }
    return Net.set(`${me.room}/sg/${S.r}/${me.pid}`, { v: String(v), t: Net.TS })
      .then(() => { FX.pop(640); F.vibrate(25); const n = $('#sentNote'); if (n && leadAns == null) { n.hidden = false; n.textContent = 'وصل اقتراحك للقائد ✓ وتقدر تغيّره'; } return true; })
      .catch((e) => { console.warn(e); F.toast('ما وصل الاقتراح، حاول مرة ثانية'); return false; });
  }
  function submit(v) {
    if (!S || (S.ph !== 'play' && S.ph !== 'lock')) { F.toast('انتهى الوقت'); return Promise.resolve(false); }
    const r = S.r;
    if (ST.id) { sending = String(v); waitAt = performance.now() + (F.reduced() ? 0 : 190); showWait(); } // نترك لحظة يُرى فيها الزر وهو ينضغط، ولو وصل الجواب قبلها
    return Net.set(`${me.room}/a/${r}/${me.pid}`, { v: String(v), t: Net.TS })
      .then(() => { if (S && S.r === r) { mineAns = String(v); sending = null; } FX.pop(700); F.vibrate(30); sentNote(); showWait(); return true; })
      .catch((e) => {
        console.warn(e); F.toast(S && S.ph === 'play' ? 'ما وصلت، حاول مرة ثانية' : 'انتهى الوقت');
        // ما وصلت والوقت باقٍ: ترجع الأزرار حتى يقدر يعيد
        if (ST.id && S && S.r === r) { sending = null; if (S.ph === 'play' && mineAns == null) render(true); }
        return false;
      });
  }
  // انتظار حي بعد الإرسال (في المسارح): من أرسل ومن بقي. نقرأ من أرسل فقط بعد ما ينقفل جوابنا
  const mustSend = () => (S.m === 'team' ? Object.keys(T).map((t) => T[t].l).filter((pid) => pid && P[pid] && P[pid].on !== false) : Object.keys(P).filter((pid) => P[pid].on !== false));
  function showWait() {
    if (!ST.id || !S || S.g === 'mines' || (S.ph !== 'play' && S.ph !== 'lock')) return;
    const soon = waitAt - performance.now(); clearTimeout(waitT);
    if (soon > 0) { waitT = setTimeout(showWait, soon); return; }
    const v = mineAns != null ? mineAns : sending != null ? sending : leadAns, body = $('#pgame .pg-body'); if (v == null || !body) return;
    const m = whoAmI(), lead = mineAns == null && sending == null;
    if (!offCrowd && (mineAns != null || lead) && ST.st(S.g).crowd !== false) {
      const r = S.r;
      offCrowd = Net.watch(`${me.room}/a/${r}`, (x) => { if (!S || S.r !== r) return; crowdGot = Object.keys(x || {}); const b = $('#pgame .pg-body'); if (b) ST.crowd(b, crowdGot, mustSend()); });
    }
    suggCbs = [];
    ST.waiting(body, { P, id: S.g, d: parse(S.d) || {}, v, me: m, arrived: mineAns != null, team: lead, lock: S.ph === 'lock', who: mustSend(), got: crowdGot.length ? crowdGot : mineAns != null ? [me.pid] : [], tc: (pid) => (m.ind || !P[pid] || !T[P[pid].t] ? F.pcolor(pid) : T[P[pid].t].c), seed: +S.r + me.pid.charCodeAt(1) });
  }
  function sentNote() {
    const n = $('#sentNote'); if (n && !ST.id) { n.hidden = false; n.textContent = 'وصلت إجابتك ✓'; }
  }
  function leadNote() {
    const n = $('#sentNote'); if (!n || ST.id) return;
    if (leadAns != null) { n.hidden = false; n.textContent = 'أرسل القائد الإجابة ✓'; }
  }

  function playView(m) {
    const g = G[S.g]; if (!g) return;
    F.show('screen-game');
    bar(g, m);
    const el = $('#pgame');
    const d = parse(S.d) || {};
    const can = canAnswer(m) && S.ph === 'play';
    const inView = () => !!(S.vw && now() < S.at + S.vw * 1000);
    const view = inView();
    const draw = () => {
      const view = inView();
      suggCbs = [];
      el.innerHTML = '<div class="pg-body"></div><p class="sent-note" id="sentNote" hidden></p>';
      const body = $('.pg-body', el);
      const waitText = g.mode === 'duel' ? `يرسم الآن: ${Object.keys(S.dw || {}).map((p) => (P[p] ? P[p].n : '')).filter(Boolean).join('، ')}` : '';
      g.phone(body, { d, me: m, can, sent: mineAns, submit, view, r: S.r, P, T, waitText, suggest: suggestOn() && S.ph === 'play' ? suggest : null, sugg: () => sugg, onSugg: (f) => suggCbs.push(f), dl: S.dl, left: () => (S.at + S.dl * 1000 - now()) / 1000, onEnd: (f) => endCbs.push(f) });
      if (S.m === 'team' && !m.isLeader && !(ST.id && suggestOn())) {
        const ln = m.leader && P[m.leader] ? '«' + esc(P[m.leader].n) + '»' : '';
        body.insertAdjacentHTML('beforeend', suggestOn() ? `<p class="consult">🗣️ اقترح إجابتك، والقائد ${ln} يشوف اقتراحاتكم ويعتمد الإجابة النهائية</p>` : `<p class="consult">🗣️ تشاوروا! ${ln ? 'القائد ' + ln + ' يرسل' : ''}</p>`);
        leadNote();
      }
      if (mineAns != null) sentNote();
      if (ST.id) {
        ST.fitAll();
        if (mineAns != null || sending != null || leadAns != null) showWait();
        else if (S.ph === 'lock') ST.hush(body, 'خلص الوقت!');
        return;
      }
      if (S.ph === 'lock') body.insertAdjacentHTML('beforeend', '<div class="judging">⏳ نجمع الإجابات…</div>');
    };
    draw();
    tickTimer(view ? () => { draw(); FX.swoosh(); } : null);
  }

  function myPts(m, rev) {
    const p = rev.pp && rev.pp[me.pid], t = rev.tp && rev.tp[m.team];
    if (m.ind) return `<div class="my-pts"><span>نقاطك <b>${plus(p || 0)}</b></span></div>`;
    return `<div class="my-pts">${p != null ? `<span>أنت <b>${plus(p)}</b></span>` : ''}<span class="tchip" style="--tc:${m.color}">${esc(m.teamName)} <b>${plus(t || 0)}</b></span></div>`;
  }
  function revealView(m) {
    const g = G[S.g]; if (!g) return;
    F.show('screen-game');
    bar(g, m);
    $('#pTimer').innerHTML = '';
    const d = parse(S.d) || {}, rev = parse(S.k) || {};
    const el = $('#pgame');
    // الكشف المتحرك والحصالة ما يُعاد رسمهما مع كل تحديث (حتى ما يرجعان من البداية)
    const bank = !m.ind && rev.bank && window.FZ_BANK ? rev.bank : null;
    const keep = g.anim || !!bank;
    const rk = S.r + '|' + S.g + '|' + (S.k || '').length;
    if (keep && el.dataset.rk === rk && $('.pg-body.reveal', el)) return;
    el.dataset.rk = keep ? rk : '';
    // في المسارح: بطاقة نتيجتي ملء الشاشة، والتفاصيل المشتركة تحتها لمن يلعب بلا شاشة كبيرة
    const stage = ST.has(S.g);
    el.innerHTML = stage ? '<section class="st-me" aria-live="polite"></section><section class="st-more"><h3>تفاصيل الجولة</h3><div class="pg-body reveal"></div></section>' : '<div class="pg-body reveal"></div>';
    const body = $('.pg-body', el);
    const card = stage ? ST.card($('.st-me', el), { id: S.g, d, rev, m, P, T, bank: !!bank, seed: +S.r + me.pid.charCodeAt(2) }) : null;
    if (stage) window.scrollTo(0, 0);
    const got = (rev.pp && rev.pp[me.pid]) || (g.mode !== 'solo' && rev.tp && rev.tp[m.team]);
    const fin = () => { if (!body.isConnected) return; if (card) card.settle(); else body.insertAdjacentHTML('afterbegin', myPts(m, rev)); };
    const after = () => (bank ? FZ_BANK.show({ info: bank, T, me: m.team, done: fin, quick: (S.ri || 0) + 1 < (S.rn || 1) }) : fin());
    try { g.phoneRev(body, { d, rev, me: m, P, T, ind: m.ind, quiet: stage,
      // أقل من نصف ثانية بعد الشاشة الكبيرة، حتى ما يسبقها جوال ويحرق الجواب
      cue: card && g.cue ? () => S.at + 450 - now() : null, hit: card ? card.hit : null, place: card ? () => setTimeout(card.place, 250) : null,
      done: g.anim ? () => { if (card) setTimeout(after, 280); else after(); } : null, loadA: () => Net.get(me.room + '/a/' + S.r) }); } catch (e) { console.error(e); if (card) { card.hit(); card.settle(); } }
    if (g.anim) return;
    if (bank) { setTimeout(() => { if (body.isConnected && S.ph === 'reveal') after(); else fin(); }, 1500); return; }
    fin();
    if (got > 0) FX.right(); else FX.wrong();
  }

  // ---------- الألغام ----------
  function minesView(m) {
    const g = G.mines;
    F.show('screen-game');
    bar(g, m);
    const d = parse(S.d) || {}, el = $('#pgame');
    const n = d.n || 4;
    if (S.ph === 'reveal') {
      const rev = parse(S.k) || {};
      $('#pTimer').innerHTML = '';
      // كشف الألغام للجميع مرة وحدة (ما يُعاد مع كل تحديث)
      const mk = 'end|' + S.r + '|' + (S.k || '').length;
      if (el.dataset.mk === mk) return;
      el.dataset.mk = mk;
      const nm = (ak) => (d.unit === 'team' ? (T[ak] ? T[ak].n : '') : (P[ak] ? P[ak].n : ''));
      const col = (ak) => (d.unit === 'team' ? (T[ak] ? T[ak].c : '#888') : F.pcolor(ak));
      const order = (d.order || []).slice().sort((a, b) => ((d.out || []).includes(a) - (d.out || []).includes(b)) || (((d.pot || {})[b] || 0) - ((d.pot || {})[a] || 0)));
      const card0 = '<section class="st-me" aria-live="polite"></section><section class="st-more"><h3>تفاصيل الجولة</h3>';
      el.innerHTML = `${ST.has('mines') ? card0 : ''}<div class="pg-body reveal"><div class="m-turn end">🔍 نكشف أماكن الألغام…</div>${GM.minesBoard({ n, rev: d.rev })}
        <ol class="mx-list end">${order.map((ak, i) => { const out = (d.out || []).includes(ak); return `<li class="mx-row ${out ? 'out' : 'won'} ${ak === m.unit ? 'me' : ''}" style="--tc:${col(ak)};--d:${i}"><i class="mx-dot"></i><b>${esc(nm(ak))}</b><span>${out ? '💥 انفجر' : '🛡️ نجا'}</span><em>${out ? '٠' : '+' + ar((d.pot || {})[ak] || 0)}</em></li>`; }).join('')}</ol></div>${ST.has('mines') ? '</section>' : ''}`;
      const body = $('.pg-body', el), key = d.unit === 'team' ? m.team : me.pid;
      const card = ST.has('mines') ? ST.card($('.st-me', el), { id: 'mines', d, rev, m, P, T, key, seed: +S.r + me.pid.charCodeAt(2) }) : null;
      if (card) window.scrollTo(0, 0);
      GM.minesEndAnim($('.mines', el), { bombs: rev.bombs || {}, owners: rev.owners || {}, T }).then(() => {
        if (!body.isConnected) return;
        const t = $('.m-turn', body); if (t) t.textContent = '🏁 نهاية الجولة';
        const l = $('.mx-list', body); if (l) l.classList.add('show');
        if (card) { card.hit(); setTimeout(card.settle, 700); return; }
        body.insertAdjacentHTML('afterbegin', myPts(m, rev));
        const got = (rev.pp && rev.pp[me.pid]) || (rev.tp && rev.tp[m.team]);
        if (got > 0) { FX.clap(4); F.confetti($('#confetti'), { count: 60 }); } else FX.wrong();
      });
      return;
    }
    el.dataset.mk = '';
    if (S.sub === 'place') {
      const can = canAnswer(m);
      const mark = mineAns != null ? +mineAns : -1;
      el.innerHTML = `<div class="pg-body"><p class="m-msg">${can ? (mark >= 0 ? 'خبّيت لغمك 💣 — تقدر تنتظر الباقين' : 'اضغط خانة تخبّي فيها لغمك 💣') : 'قائدكم يخبّي لغم الفريق… لا تقولون للفرق الثانية 🤫'}</p>
        ${GM.minesBoard({ n, rev: {} }, { mark, tap: can && mark < 0 })}</div>`;
      $$('.mcell', el).forEach((b) => b.addEventListener('click', () => {
        if (b.disabled) return;
        $$('.mcell', el).forEach((x) => { x.disabled = true; });
        b.classList.add('mine-mark'); b.textContent = '💣';
        submit(b.dataset.i);
      }));
      tickTimer();
      return;
    }
    // الأدوار: الدور، التشويق قبل الفتح، والنتيجة تظهر للجميع
    const myTurn = S.cur === me.pid && S.ph === 'play';
    const mine = d.unit === 'team' ? m.team : me.pid;
    const iAmOut = (d.out || []).includes(mine);
    const last = S.ph === 'lock' && d.last ? d.last : null;
    const pick = S.ph === 'lock' && !d.last && d.pick ? d.pick : null;
    const nm = (ak) => (d.unit === 'team' ? (T[ak] ? T[ak].n : '') : (P[ak] ? P[ak].n : ''));
    const col = (ak) => (d.unit === 'team' ? (T[ak] ? T[ak].c : '#888') : F.pcolor(ak));
    const tk = [S.ph, S.r, d.turn, pick ? 'p' + pick.cell : '', last ? 'l' + last.cell : '', mineAns != null ? 1 : 0].join('|');
    if (el.dataset.tk === tk && $('.mines', el)) { tickTimer(); return; }
    el.dataset.tk = tk;
    el.innerHTML = `<div class="pg-body">
      ${last ? `<div class="m-flash ${last.boom ? 'boom' : 'ok'}">${last.boom ? `💥 انفجر على ${esc(nm(last.ak))}!` : `✓ ${esc(nm(last.ak))} نجا +١٠`}</div>`
      : pick ? `<div class="m-turn pick" style="--tc:${col(pick.ak)}">⏳ <b>${esc(nm(pick.ak))}</b> يفتح خانة…</div>`
        : myTurn ? '<div class="m-turn me">دورك! اختر خانة 👇</div>' : `<div class="m-turn" style="--tc:${col(S.ak)}">الدور على <b>${esc(nm(S.ak))}</b></div>`}
      ${iAmOut ? `<p class="m-msg out">${m.ind ? 'انفجر عليك' : 'انفجر عليكم'} لغم في هذي الجولة 💥</p>` : `<p class="m-msg">${m.ind ? 'رصيدك' : 'رصيدكم'} بالجولة: <b>${ar((d.pot || {})[mine] || 0)}</b></p>`}
      ${GM.minesBoard({ n, rev: d.rev || {} }, { mark: myBomb != null ? myBomb : -1, tap: myTurn, pick: pick ? pick.cell : -1 })}
      <div class="mx-mini">${(d.order || []).map((ak) => { const out = (d.out || []).includes(ak); return `<span class="mx-chip ${out ? 'out' : ''} ${ak === S.ak && !last ? 'now' : ''} ${ak === mine ? 'me' : ''}" style="--tc:${col(ak)}">${esc(nm(ak))}<b>${out ? '💥' : ar((d.pot || {})[ak] || 0)}</b></span>`; }).join('')}</div></div>`;
    if (myTurn) { F.vibrate([80, 60, 80]); FX.whistle(); }
    if (pick) FX.play('heart', 0.6);
    if (last) {
      GM.minesFx($('.mines', el), last.cell, last.boom ? 'boom' : 'safe');
      if (last.boom) { FX.play('boom', last.ak === mine ? 1 : 0.55); if (last.ak === mine) F.vibrate([100, 50, 200]); }
      else FX.play('coin1', 0.6);
    }
    $$('.mcell', el).forEach((b) => b.addEventListener('click', () => {
      if (b.disabled) return;
      $$('.mcell', el).forEach((x) => { x.disabled = true; });
      b.classList.add('picked');
      submit(b.dataset.i);
    }));
    tickTimer();
  }

  // ---------- النتائج والنهاية ----------
  const cupOn = () => !!(SCORE && SCORE.C);
  const cupOf = (t) => (cupOn() ? SCORE.C[t] || 0 : 0);
  const val = (x) => (cupOn() ? `${num(x.cup)} <small>بطولة</small>` : num(x.pts));
  // النتيجة تنكشف على الشاشة الكبيرة أولًا، والجوال ينتظرها (ولا ينتظر للأبد)
  let holdT = 0, holdOff = '';
  function held(what) {
    const d = parse(S.d) || {}, k = S.ph + S.r;
    clearTimeout(holdT);
    if (!d.h || holdOff === k) return false;
    holdT = setTimeout(() => { holdOff = k; render(true); }, 30000);
    waitView(`<div class="cu-ph"><div class="cu-look">${CAST.of(me.pid, 2)}</div><h2>${what}</h2><p class="muted">عيونكم على الشاشة الكبيرة</p></div>`);
    return true;
  }
  function standings() {
    if (isInd()) {
      const sp = (SCORE && SCORE.P) || {};
      return Object.keys(P).map((pid) => ({ t: pid, n: P[pid].n, c: F.pcolor(pid), pts: sp[pid] || 0, cup: cupOf(pid) })).sort((a, b) => b.cup - a.cup || b.pts - a.pts);
    }
    const sc = (SCORE && SCORE.T) || {};
    return F.teamList(T).map((t) => ({ t: t.id, n: t.n, c: t.c, pts: sc[t.id] || 0, cup: cupOf(t.id) })).sort((a, b) => b.cup - a.cup || b.pts - a.pts);
  }
  function boardView(m) {
    const g = G[S.g];
    if (held(`نتيجة ${g ? '«' + esc(g.name) + '»' : 'الفقرة'}`)) return;
    const st = standings(), mineS = st.find((x) => x.t === m.unit) || {}, pos = st.findIndex((x) => x.cup === mineS.cup && x.pts === mineS.pts), gp = (SCORE && SCORE.G && SCORE.G[S.gi]) || {}, md = (cupOn() && SCORE.M) || {};
    // مكاني قبل الفقرة
    const was = st.map((x) => ({ t: x.t, cup: x.cup - (md[x.t] || 0), pts: x.pts - (gp[x.t] || 0) })).sort((x, y) => y.cup - x.cup || y.pts - x.pts);
    const own = was.find((x) => x.t === m.unit) || {}, up = was.some((x) => x.pts > 0) ? was.findIndex((x) => x.cup === own.cup && x.pts === own.pts) - pos : 0, mine = gp[m.unit] || 0;
    const tags = `${up ? `<span class="cu-tag ${up > 0 ? 'up' : 'dn'}">${up > 0 ? (m.ind ? '▲ صعدت' : '▲ صعدتوا') : (m.ind ? '▼ نزلت' : '▼ نزلتوا')} ${Math.abs(up) === 1 ? 'مركزًا' : Math.abs(up) === 2 ? 'مركزين' : ar(Math.abs(up)) + ' مراكز'}</span>` : ''}${cupOn() && md[m.unit] ? `<span class="cu-tag md">\u2066+${num(md[m.unit])}\u2069 بطولة</span>` : ''}`;
    const top = m.ind ? st.slice(0, 10) : st;
    if (!(st[0] && st[0].pts > 0)) return waitView(`<div class="cu-ph">${CAST.of(me.pid, 3, 'big')}<h2>محد سجّل للحين</h2><p class="muted">الفقرة الجاية فرصتكم</p></div>`);
    waitView(`<div class="cu-ph"><h2>${pos === 0 && st[0].pts > 0 ? (m.ind ? 'أنت في الصدارة!' : 'أنتم في الصدارة!') : m.ind ? 'مركزك' : `مركز ${esc(m.teamName)}`}</h2><div class="cu-big" style="--tc:${m.color}">${ar(pos + 1)}</div>${tags}
      <p class="muted">كسبت${m.ind ? '' : 'وا'} ${num(mine)} نقطة في «${g ? esc(g.name) : 'الفقرة'}»</p></div>
      <ol class="mini-rank">${top.map((x, i) => `<li style="--tc:${x.c}" class="${x.t === m.unit ? 'mine' : ''}"><b>${ar(i + 1)}. ${esc(x.n)}</b><span>${val(x)}</span></li>`).join('')}${m.ind && pos >= 10 ? `<li style="--tc:${m.color}" class="mine"><b>${ar(pos + 1)}. ${esc(me.name)}</b><span>${val(st[pos])}</span></li>` : ''}</ol>
      ${!m.ind && SCORE && SCORE.P && SCORE.P[me.pid] ? `<p class="muted">نقاطك الشخصية: ${num(SCORE.P[me.pid])}</p>` : ''}`);
    if (up > 0) { FX.play('coin2', 0.7); F.vibrate([40, 40, 80]); }
  }
  function endView(m) {
    if (held('مين البطل؟')) return;
    const st = standings(), lead = st[0], own = st.find((x) => x.t === m.unit);
    // التعادل التام على الصدارة: البطل اثنان
    const won = !!(lead && lead.pts > 0 && own && own.cup === lead.cup && own.pts === lead.pts);
    const at = (x) => st.findIndex((y) => y.cup === x.cup && y.pts === x.pts); // المتعادلان في مركز واحد
    const pos = own ? at(own) : -1;
    const top = st.filter((x) => x.pts > 0).slice(0, 3);
    const onPod = pos >= 0 && pos < 3 && st[pos].pts > 0;
    const podium = top.length ? `<div class="cer-mini">${[1, 0, 2].map((i) => (top[i] ? `<div class="cm-col p${i + 1} ${top[i].t === m.unit ? 'mine' : ''}" style="--tc:${top[i].c};--d:${2 - i}"><span>${['🥇', '🥈', '🥉'][at(top[i])]}</span><b>${esc(top[i].n)}</b><em>${val(top[i])}</em><div class="cm-block">${ar(at(top[i]) + 1)}</div></div>` : '<div class="cm-col empty"></div>')).join('')}</div>` : '';
    waitView(`<h2>${won ? (m.ind ? '🏆 أنت البطل!' : '🏆 فزتوا!') : onPod ? '🎖️ على منصة التتويج!' : '👏 انتهى السِّجال'}</h2>${podium}${m.ind ? `<p>مركزك <b class="big-num">${ar(pos + 1)}</b> من ${ar(st.length)}</p>` : ''}
      <ol class="mini-rank">${st.slice(0, m.ind ? 10 : 6).map((x) => `<li style="--tc:${x.c}" class="${x.t === m.unit ? 'mine' : ''}"><b>${esc(x.n)}</b><span>${val(x)}</span></li>`).join('')}</ol>`);
    // الأصوات والاحتفال مرة وحدة فقط
    const ek = 'end|' + S.r;
    if (endKey === ek) return;
    endKey = ek;
    if (won) {
      window.AtharSound.winner(); F.confetti($('#confetti'));
      for (let k = 0; k < 4; k++) setTimeout(() => { FX.play('fire', 0.5, 0.9 + Math.random() * 0.2); F.confetti($('#confetti'), { count: 50, x: 0.2 + Math.random() * 0.6 }); }, 600 + k * 650);
    } else if (onPod) { FX.play('stamp', 0.7); FX.clap(6); F.confetti($('#confetti'), { count: 60 }); } else FX.clap(6);
  }

  // ---------- البدء ----------
  F.initChrome();
  Net.onStatus((on, idle) => { $('#netDot').hidden = !!idle; $('#netDot').dataset.on = String(on); $('#netText').textContent = Net.local ? 'تجربة محلية' : on ? 'متصل' : 'غير متصل'; });
  Net.offset((v) => { offset = v; });
  window.addEventListener('storage', (e) => { if (e.key === F.THEME_KEY && e.newValue) document.documentElement.dataset.theme = e.newValue; });
  // رجوع تلقائي للغرفة نفسها
  (async () => {
    const r = qs.get('r');
    if (me && me.room && me.pid && (!r || r === me.room)) {
      try {
        const ex = await Net.get(`${me.room}/p/${me.pid}`);
        const s = await Net.get(`${me.room}/s`);
        if (ex && s) { start(); return; }
      } catch { /* تجاهل */ }
    }
  })();
})();
