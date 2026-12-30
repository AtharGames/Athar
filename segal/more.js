/* =========================================================
   سِجَال | أربع فقرات يلعبها الكل في وقت واحد: زحمة كراسي، طار طار، شد الحبل، بضربة وحدة
   كل فقرة هنا كاملة: القاعدة والنقاط والمسرح وبطاقة الجوال. التنسيق في more.css، والشرح المتحرك في demo.js.
   تُحمَّل بعد games.js و stages.js، وتسجّل نفسها في FZ_GAMES بلا تعديل عليه.

   الفقرة الحية (live): كل لاعب يكتب تقدّمه أثناء اللعب في sg/<الجولة>/<المشارك> (نص حتى ٤٠ حرفًا).
   القواعد المنشورة تسمح بذلك إذا كان نظام الجولة team، فنضبطه لها ولو كان اللعب فرديًا.
   ========================================================= */
window.FZ_MORE = (() => {
  'use strict';
  const GM = window.FZ_GAMES, F = window.FZ, ST = window.FZ_STAGES, CAST = window.FZ_CAST, Net = window.FazaaNet;
  const { $, $$, esc, ar, plus, rng, FX, store } = F;
  const HOST = document.body.classList.contains('host');

  // =========================================================
  // المشترك بين الأربع
  // =========================================================
  const eff0 = GM.effMode, lab0 = GM.modeLabel;
  GM.effMode = (g, ind) => (g.live ? 'team' : eff0(g, ind));
  GM.modeLabel = (g, ind) => (g.label ? g.label : lab0(g, ind));
  const reg = (id, def) => { GM.GAMES[id] = Object.assign({ mode: 'solo', anim: true, fresh: true }, def); if (!GM.ORDER.includes(id)) GM.ORDER.push(id); };

  const mine = () => { try { return JSON.parse((Net.local ? sessionStorage : localStorage).getItem('fazaa-me') || 'null') || {}; } catch { return {}; } };
  const room = () => (HOST ? store.get('fazaa-host-room') : mine().room);
  // المتصلون الآن: لوحة المقدّم تتحدث مع كل دخول وخروج
  const online = () => $$('#teamsBoard .pchip:not(.off)').map((b) => b.dataset.pid);
  const here = (c) => { if (!HOST) return (p) => !!c.P[p] && c.P[p].on !== false; const s = new Set(online()); return (p) => s.has(p); };
  // المقدّم: يراقب إجابات الجولة الحية ما دام المشهد معروضًا
  let offLive = null;
  function watch(el, cb) {
    if (offLive) offLive();
    const rm = room(); let off = null, dead = false;
    const stop = () => { dead = true; if (off) off(); off = null; }; offLive = stop;
    Net.get(rm + '/s/r').then((r) => { if (dead || !r) return; off = Net.watch(`${rm}/sg/${r}`, (v) => { if (!el.isConnected) { stop(); return; } cb(v || {}); }); if (dead) stop(); });
  }
  const readLive = async () => { const rm = room(), r = await Net.get(rm + '/s/r'); return (await Net.get(`${rm}/sg/${r}`)) || {}; };
  // الجوال: آخر قيمة فقط، وكتابة واحدة كل ٤٥٠ ملي ثانية على الأكثر
  let pT = 0, pV = null, pTm = 0, pR = '';
  const put = () => { clearTimeout(pTm); pTm = 0; pT = Date.now(); const m = mine(); if (m.room) Net.set(`${m.room}/sg/${pR}/${m.pid}`, { v: pV, t: Net.TS }).catch(() => {}); };
  function push(c, v) { pV = String(v).slice(0, 40); pR = c.r; const w = c.left() < 0.7 ? 0 : 450 - (Date.now() - pT); if (w <= 0) put(); else if (!pTm) pTm = setTimeout(put, w); }
  // آخر ضغطة معلّقة: تُرسل قبل نهاية الوقت بلحظة. وإن أُقفلت الجولة بدري (سحبة كاملة أو «أنهِ الوقت») تُهمل، فالقواعد لا تقبلها بعد القفل
  const flush = (c) => { if (!pTm) return; if (c.left() > 1.5) { clearTimeout(pTm); pTm = 0; } else put(); };
  /* تقدّم اللاعب في الجولة يبقى لو أُعيد رسم الشاشة، ويرجع من الغرفة لو حدّث الصفحة وسط الجولة.
     ready: ما نقبل ضغطة قبل ما نعرف وين وصل */
  const memo = {};
  function mem(c, init, back, then) {
    const r = c.r, id = `${room()}|${r}`; if (memo[id]) return memo[id];
    Object.keys(memo).forEach((k) => delete memo[k]);
    const st = memo[id] = Object.assign({ ready: false }, init), go = (v) => { if (st.ready) return; if (v && v.v) back(st, String(v.v)); st.ready = true; then && then(st); };
    Net.get(`${room()}/sg/${r}/${c.me.pid}`).then(go, () => go()); setTimeout(go, 1500);
    return st;
  }
  // c.can تخص القائد في نظام team، والفقرة الحية يلعبها الكل، فلا نسأل عنها فيها
  // إنهاء الجولة قبل وقتها من مسارها المعتاد (زر «أنهِ الوقت»)
  const endNow = () => { const b = $('#nextBtn'); if (b && !b.disabled) b.click(); };

  const ind = (c) => (c.ind != null ? c.ind : c.me ? c.me.ind : c.m && c.m.ind);
  const col = (c, p) => (ind(c) ? F.pcolor(p) : ((c.T[(c.P[p] || {}).t] || {}).c || '#888'));
  const nm = (c, p) => esc((c.P[p] || {}).n || '؟');
  const face = (c, p, mood = null) => `<span class="mr-f" data-p="${esc(p)}" style="--tc:${col(c, p)}">${CAST.of(p, mood)}<b>${nm(c, p)}</b></span>`;
  const mood = (root, p, m) => { const a = root && $(`[data-p="${p}"] .av`, root); if (a) a.innerHTML = CAST.svg(CAST.fix(p), m); };
  const elapsed = (c) => (c.dl - c.left()) * 1000;
  const loop = (el, f) => { const st = () => { if (el.isConnected && f() !== false) requestAnimationFrame(st); }; requestAnimationFrame(st); };
  const again = (e, cl, ms = 0) => { if (!e) return; e.classList.remove(cl); void e.offsetWidth; e.classList.add(cl); if (ms) setTimeout(() => e.classList.remove(cl), ms); };
  const party = (n = 110) => F.confetti($('#confetti'), { count: n });
  const snd = (t) => (t.fast && !F.reduced() ? ST.MUTE : FX); // تخطّى المقدّم الكشف: بلا أصوات متراكبة
  // جدول ترتيب قصير
  const rank = (c, rows, cell) => `<ol class="mr-rank ${rows.length > 6 ? 'many' : ''}">${rows.map((x, i) => `<li style="--tc:${col(c, x.p)};--i:${i}" class="${c.me && c.me.pid === x.p ? 'me' : ''}">${CAST.of(x.p, x.pts > 0 ? (i ? 1 : 0) : 3)}<b>${nm(c, x.p)}</b><span>${cell(x)}</span><em>${plus(x.pts)}</em></li>`).join('')}</ol>`;
  /* الجوال وقت الكشف: بطاقتي تنقلب في لحظتي على الشاشة. total لحظة نهاية الكشف (cue)، و at لحظتي منه */
  function follow(el, c, { total, at, html, then }) {
    // تفاصيل الكل لا تنكتب إلا بعد نهاية كشف الشاشة: اللاعب يقدر يسحب جواله لتحت ويقرأها
    const fill = () => { el.innerHTML = html; if (then) then(); }; el.innerHTML = '<p class="mr-soon">التفاصيل بعد ما يخلص الكشف</p>'; const base = c.cue ? c.cue() - total : 0, w = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms))); // انتظار الشاشة لا يُختصر مع «تقليل الحركة»، وإلا سبقها الجوال وكشف الجواب
    (async () => { await w(base + at); if (!el.isConnected) return; if (c.hit) c.hit(); await w(total - at + 350); if (!el.isConnected) return; fill(); if (c.place) c.place(); await w(500); if (el.isConnected && c.done) c.done(); })();
  }
  const uid = (p) => [...String(p)].reduce((a, x) => a + x.charCodeAt(0), 0);

  // =========================================================
  // ١) زحمة كراسي: كلٌّ يختار كرسيه بالسر. لحالك تأخذ نقاطه، ومع غيرك ينكسر وتطيحون كلكم
  // =========================================================
  // عدد الكراسي حسب الحضور: بالمحاكاة يجلس لحاله ٣٠ إلى ٧٠٪ من اللاعبين، وينكسر كرسي إلى ثلاثة كل جولة
  const seats = (n) => (n <= 2 ? 4 : n <= 4 ? n + 2 : n <= 6 ? n + 1 : Math.min(10, n));
  const prices = (m) => Array.from({ length: m }, (_, i) => Math.round((100 - i * (80 / (m - 1))) / 5) * 5);
  const TINT = ['#E8554E', '#1FA971', '#1590C4', '#8257E5', '#F0932B', '#E0559B', '#0FA3B1', '#B08D2E', '#5F8E22', '#4E58B4'];
  // كرسي بظهر من السدو، قطعه منفصلة حتى ينكسر
  const chair = (i, gold) => {
    const c = gold ? '#FFC94A' : TINT[i % TINT.length], w = gold ? '#A46A00' : '#8A5230', d = gold ? '#7A4E00' : '#5E3219', z = 'M36 34l8-8 8 8 8-8 8 8 8-8 8 8M36 56l8 8 8-8 8 8 8-8 8 8 8-8';
    return `<svg class="kr-ch" viewBox="13 0 94 132" aria-hidden="true"><ellipse cx="60" cy="127" rx="44" ry="5" fill="#000" opacity=".28"/>
      <g class="lg l"><path d="M34 86 27 125M50 88l-2 34" stroke="${d}" stroke-width="9" stroke-linecap="round"/></g><g class="lg r"><path d="M86 86l7 39M70 88l2 34" stroke="${d}" stroke-width="9" stroke-linecap="round"/></g>
      <g class="bk"><path d="M29 82V17M91 82V17" stroke="${w}" stroke-width="10" stroke-linecap="round"/><path d="M27 78V20M89 78V20" stroke="#fff" stroke-opacity=".25" stroke-width="2.5" stroke-linecap="round"/><circle cx="29" cy="11" r="8" fill="${c}"/><circle cx="91" cy="11" r="8" fill="${c}"/><path d="M33 20h54v50H33z" fill="${c}"/><path d="M33 20h54v6H33zM33 64h54v6H33z" fill="#1A0B14" opacity=".55"/><path d="${z}" fill="none" stroke="#FFF6E2" stroke-width="3.4" stroke-linejoin="round"/><path d="M60 38l7 7-7 7-7-7z" fill="#FFF6E2"/></g>
      <g class="st"><path d="M23 76h74l6 15H17z" fill="${w}"/><path d="M23 76h74l1.6 4H21.4z" fill="#fff" opacity=".28"/><path d="M22 86h77" stroke="${c}" stroke-width="4" stroke-dasharray="8 5"/></g></svg>`;
  };
  // خط الكشف: من الأرخص للأغلى، ومع العدد الكبير يتسارع حتى لا يطول
  function sit(d, picks) {
    const on = d.v.map(() => []); Object.keys(picks || {}).forEach((p) => { if (on[picks[p]]) on[picks[p]].push(p); });
    const L = d.v.map((v, i) => i).sort((a, b) => d.v[a] - d.v[b]).map((i) => ({ i, v: d.v[i], who: on[i], ms: !on[i].length ? 620 : on[i].length === 1 ? 1450 : 2000 }));
    const sum = L.reduce((a, s) => a + s.ms, 0), k = Math.min(1, 9200 / sum); let at = 500;
    L.forEach((s) => { s.ms = Math.round(s.ms * k); s.at = at + Math.round(s.ms * (s.who.length > 1 ? 0.5 : 0.52)); at += s.ms; });
    return { L, total: at };
  }
  const seatRow = (d) => `<div class="kr-row ${d.v.length > 7 ? 'zig' : ''}" style="--n:${d.v.length}">${d.v.map((v, i) => `<div class="kr-seat ${v > 100 ? 'gold' : ''}" data-i="${i}"><div class="kr-top"></div>${chair(i, v > 100)}<b class="kr-v">${ar(v)}</b></div>`).join('')}</div>`;
  const seated = (c, root, d, picks) => sit(d, picks).L.forEach((s) => { const e = $(`.kr-seat[data-i="${s.i}"]`, root); e.classList.add(!s.who.length ? 'empty' : s.who.length === 1 ? 'win' : 'crash'); $('.kr-top', e).innerHTML = s.who.map((p) => face(c, p, s.who.length === 1 ? 0 : 4)).join(''); if (s.who.length === 1) $('.kr-v', e).innerHTML = plus(s.v); });

  reg('krasi', {
    name: 'زحمة كراسي', ico: '👥', rounds: 3, time: 12,
    idea: 'اختر كرسيك بالسر، وانتبه لا يزاحمك أحد',
    how: 'كل واحد يختار كرسيه بالسر من جواله. لحالك عليه تأخذ نقاطه (من ٢٠ إلى ١٠٠). وإن زاحمك أحد انكسر الكرسي وطحتوا كلكم بصفر. وآخر جولة فيها كرسي ذهبي بـ٢٠٠.',
    make(c) { const v = prices(seats(online().length || 3)); if (c.last && c.rounds > 1) v[0] = 200; return { d: { v: rng(c.seed).shuffle(v) }, k: {} }; },
    score(c) {
      const picks = {}, pp = {}, n = {};
      Object.keys(c.A || {}).forEach((p) => { if (c.P[p] && c.d.v[+c.A[p].v] != null) { picks[p] = +c.A[p].v; n[picks[p]] = (n[picks[p]] || 0) + 1; } });
      Object.keys(picks).forEach((p) => { pp[p] = n[picks[p]] === 1 ? c.d.v[picks[p]] : 0; });
      return { pp, rev: { picks } };
    },
    cue: (d, rev) => sit(d, rev.picks).total,
    host(el, c) { const gold = c.d.v.includes(200); el.innerHTML = `<div class="kr"><h3 class="mr-t">${gold ? 'مين يتجرأ على الذهبي؟' : 'وين بتجلس؟'}</h3>${seatRow(c.d)}</div>`; },
    reveal(el, c) {
      const { L } = sit(c.d, c.rev.picks); el.innerHTML = `<div class="kr rev"><h3 class="mr-t">نشوف مين زاحم مين…</h3>${seatRow(c.d)}</div>`;
      const root = $('.kr', el), say = $('.mr-t', root), t = ST.flow(root);
      (async () => {
        await t.wait(500);
        for (const s of L) {
          if (!t.alive()) return;
          const e = $(`.kr-seat[data-i="${s.i}"]`, root), top = $('.kr-top', e), n = s.who.length, fx = () => snd(t);
          $$('.kr-seat.now', root).forEach((x) => x.classList.remove('now')); e.classList.add('now'); fx().tick(0.2);
          if (!n) { await t.wait(s.ms * 0.45); e.classList.add('empty'); if (s.v >= 100) say.textContent = `كرسي الـ${ar(s.v)} محد تجرأ عليه!`; await t.wait(s.ms * 0.55); continue; }
          const hop = (s.ms * (n > 1 ? 0.5 : 0.52) - 120) / n;
          await t.wait(120); for (const p of s.who) { if (!t.alive()) return; top.insertAdjacentHTML('beforeend', face(c, p, 1)); fx().pop(520 + 40 * top.children.length); await t.wait(hop); }
          if (!t.alive()) return;
          if (n === 1) { e.classList.add('win'); mood(top, s.who[0], 0); $('.kr-v', e).innerHTML = plus(s.v); say.innerHTML = `${nm(c, s.who[0])} جلس لحاله!`; if (s.v >= 100) { fx().clap(5); if (!t.fast) party(70); } else fx().right(); }
          else { e.classList.add('crash'); s.who.forEach((p) => mood(top, p, 4)); fx().play('smash', 0.95); fx().play('hit', 0.6); say.innerHTML = n === 2 ? `${nm(c, s.who[0])} و${nm(c, s.who[1])}… انكسر!` : `${ar(n)} على كرسي واحد!`; }
          await t.wait(s.ms * (n > 1 ? 0.5 : 0.48));
        }
        if (!t.alive()) return; $$('.kr-seat.now', root).forEach((x) => x.classList.remove('now'));
        const b = L.filter((s) => s.who.length === 1).pop(); say.innerHTML = b ? `أحسن جلسة: <b>${nm(c, b.who[0])}</b>` : 'محد لقى له مكان!';
        if (b) { snd(t).play('stamp', 0.8); if (!t.fast) party(90); } else snd(t).wrong();
        await t.wait(700); t.end(); if (t.alive() && c.done) c.done();
      })();
    },
    phone(el, c) {
      el.innerHTML = `<div class="q-big">وين بتجلس؟</div><div class="kr-grid" style="--k:${c.d.v.length > 6 ? 3 : 2}">${c.d.v.map((v, i) => `<button type="button" class="kr-pick tactile ${v > 100 ? 'gold' : ''}" data-bot data-i="${i}" aria-label="كرسي ${ar(v)}">${chair(i, v > 100)}<b>${ar(v)}</b></button>`).join('')}</div>`;
      $$('.kr-pick', el).forEach((b) => b.addEventListener('click', () => { if (b.disabled || !c.can) return; $$('.kr-pick', el).forEach((x) => { x.disabled = true; }); b.classList.add('picked'); FX.tick(0.25); c.submit(b.dataset.i); }));
    },
    phoneRev(el, c) {
      const { L, total } = sit(c.d, c.rev.picks), my = L.find((s) => s.who.includes(c.me.pid));
      follow(el, c, { total, at: my ? my.at : total, html: `<div class="kr rev still">${seatRow(c.d)}</div>`, then: () => seated(c, el, c.d, c.rev.picks) });
    }
  });
  const SADU = '<svg viewBox="0 0 96 36" width="96" height="36" preserveAspectRatio="none"><path d="M0 0h96v36H0z" fill="#8E1F2F"/><path d="M0 0h96v5H0zM0 31h96v5H0z" fill="#17090F"/><path d="M0 5h96v3H0zM0 28h96v3H0z" fill="#F6E7D0"/><path d="M0 28 12 9l12 19zM24 28 36 9l12 19zM48 28 60 9l12 19zM72 28 84 9l12 19z" fill="#17090F"/><path d="M12 28l5-8 5 8zM36 28l5-8 5 8zM60 28l5-8 5 8zM84 28l5-8 5 8z" fill="#F6E7D0"/><path d="M12 14l4 6-4 6-4-6zM36 14l4 6-4 6-4-6zM60 14l4 6-4 6-4-6zM84 14l4 6-4 6-4-6z" fill="#E59A1C"/></svg>';
  ST.add('krasi', {
    name: 'مجلس السدو', c: '#7A1F3D', c2: '#FFD3A8', c0: '#1C060F', gate: 'side', snd: ['k-slide', 0.9, 0.85], foot: SADU,
    set: () => `<b class="mk-wall"></b><b class="mk-ch">${chair(0, true)}</b>`, aura: () => '<i class="ma-seat"></i>',
    pick: (d, v) => `<span class="mk-pick">${chair(+v, d.v[+v] > 100)}<em>${ar(d.v[+v])}</em></span>`,
    me: ({ d, rev, m, P }) => {
      const i = (rev.picks || {})[m.pid]; if (i == null) return {};
      const w = Object.keys(rev.picks).filter((p) => p !== m.pid && rev.picks[p] === i), v = d.v[i];
      return w.length ? { title: 'زاحموك!', line: `${w.slice(0, 3).map((p) => (P[p] || {}).n || '؟').join('، ')} ${w.length > 3 ? 'وغيرهم ' : ''}على نفس الكرسي`, stat: ['كرسيك', ar(v)] } : { title: 'لحالك عليه!', line: v >= 100 ? 'تجرأت وضبطت!' : 'محد فكّر فيه غيرك', top: 'أحسن جلسة!', stat: ['كرسيك', ar(v)] };
    }
  });

  // =========================================================
  // ٢) طار طار: يطير صدق؟ اضغط. ما يطير؟ لا تلمس. والغلطات تبان قدام الجميع لحظة بلحظة
  // =========================================================
  // رسوم أصلية لما ليس في assets/art (طائرة ورقية، منطاد، مروحية، درون)
  const ORG = {
    kite: '<path d="M50 4 88 40 50 92 12 40z" fill="#F25C54"/><path d="M50 4 88 40H50zM12 40h38v52z" fill="#FFC94A"/><path d="M50 4v88M12 40h76" stroke="#3A1408" stroke-width="3"/><path d="M50 92q-14 8-4 16t-6 14" fill="none" stroke="#3A1408" stroke-width="3" stroke-linecap="round"/><path d="M40 100l12 4-10 7zM38 116l12 2-9 8z" fill="#5CC2F5"/>',
    balloon: '<path d="M50 4c28 0 42 20 42 40S70 82 62 88H38C30 82 8 64 8 44S22 4 50 4z" fill="#F25C54"/><path d="M50 4c12 0 18 20 18 40S60 82 56 88H44C40 82 32 64 32 44S38 4 50 4z" fill="#FFF1D6"/><path d="M50 4c5 0 7 20 7 40s-3 38-5 44h-4c-2-6-5-24-5-44s2-40 7-40z" fill="#1590C4"/><path d="M39 88l3 14M61 88l-3 14" stroke="#5E3219" stroke-width="3"/><rect x="38" y="101" width="24" height="18" rx="4" fill="#A9672E"/><path d="M38 108h24" stroke="#5E3219" stroke-width="3"/>',
    heli: '<path d="M8 20h92" stroke="#33404A" stroke-width="6" stroke-linecap="round"/><path d="M54 20v16" stroke="#33404A" stroke-width="6"/><path d="M26 58q0-24 28-24h12q26 0 26 24t-26 22H48q-22 0-22-22z" fill="#1FA971"/><path d="M66 40q20 0 22 18H60V40z" fill="#CDEBFA"/><path d="M28 52 4 46v-9l-4 0v26h4v-6l26 6z" fill="#17804F"/><path d="M36 92h50M46 80v12M76 80v12" stroke="#33404A" stroke-width="5" stroke-linecap="round"/>',
    drone: '<path d="M18 40h64M30 40l12 16M70 40 58 56" stroke="#33404A" stroke-width="6" stroke-linecap="round"/><path d="M4 28h32M64 28h32" stroke="#8FA4B2" stroke-width="7" stroke-linecap="round"/><path d="M20 28v12M80 28v12" stroke="#33404A" stroke-width="6"/><rect x="34" y="42" width="32" height="24" rx="9" fill="#F0932B"/><circle cx="50" cy="60" r="8" fill="#1E2A33"/><circle cx="48" cy="58" r="2.6" fill="#fff"/><path d="M32 72v10M68 72v10M26 82h12M62 82h12" stroke="#33404A" stroke-width="4" stroke-linecap="round"/>'
  };
  const pic = (n) => (ORG[n] ? `<svg class="tr-img" viewBox="${n === 'balloon' || n === 'kite' ? '-4 0 108 126' : '-4 4 110 96'}" aria-hidden="true">${ORG[n]}</svg>` : `<img class="tr-img" src="${window.AtharArt ? AtharArt.url(n) : ''}" alt="">`);
  // [الرسمة، الاسم، مؤنث] — ما لا خلاف عليه فقط: لا دجاجة ولا نعامة ولا كورة ولا مظلة
  const FLY = [['plane', 'الطيارة', 1], ['rocket', 'الصاروخ', 0], ['dove', 'الحمامة', 1], ['butterfly', 'الفراشة', 1], ['kite', 'الطيارة الورقية', 1], ['balloon', 'المنطاد', 0], ['heli', 'الهليكوبتر', 1], ['drone', 'الدرون', 0]];
  const LAND = [['car', 'السيارة', 1], ['bus', 'الباص', 0], ['train', 'القطار', 0], ['bike', 'السيكل', 0], ['house', 'البيت', 0], ['tree', 'الشجرة', 1], ['palm', 'النخلة', 1], ['mountain', 'الجبل', 0], ['tv', 'التلفزيون', 0], ['laptop', 'اللابتوب', 0], ['chest', 'الصندوق', 0], ['ship', 'السفينة', 1], ['hammer', 'المطرقة', 1], ['lock', 'القفل', 0], ['jar', 'الجرّة', 1], ['bucket', 'السطل', 0], ['key', 'المفتاح', 0]];
  const FOOD = [['apple', 'التفاحة', 1], ['banana', 'الموزة', 1], ['watermelon', 'البطيخ', 0], ['grapes', 'العنب', 0], ['carrot', 'الجزر', 0], ['pizza', 'البيتزا', 1], ['cake', 'الكيكة', 1], ['strawberry', 'الفراولة', 1], ['icecream', 'الآيسكريم', 0], ['cucumber', 'الخيار', 0], ['orange', 'البرتقال', 0], ['burger', 'البرقر', 0], ['fries', 'البطاطس', 0], ['tomato', 'الطماطم', 0]];
  const STUFF = [['key', 'المفتاح', 0], ['hammer', 'المطرقة', 1], ['football', 'الكورة', 1], ['candle', 'الشمعة', 1], ['watch', 'الساعة', 1], ['book', 'الكتاب', 0], ['scissors', 'المقص', 0], ['glasses', 'النظارة', 1], ['car', 'السيارة', 1], ['laptop', 'اللابتوب', 0], ['umbrella', 'المظلة', 1], ['pencil', 'القلم', 0], ['lock', 'القفل', 0], ['bucket', 'السطل', 0], ['bulb', 'اللمبة', 1], ['chest', 'الصندوق', 0]];
  // النداء، والزر، والقاعدة، والغلطة (لواحد وللجمع)
  const fly = (w, f) => `طار${f ? 'ت' : ''} ${w}!`;
  const MODE = {
    fly: { y: FLY, n: LAND, say: fly, btn: 'طار!', rule: 'يطير صدق؟ اضغط', bad: (w, s) => `${s ? 'طيّروا' : 'طيّر'} ${w}!`, t: 'مين طيّر اللي ما يطير؟' },
    eat: { y: FOOD, n: STUFF, say: (w, f) => `${f ? 'تنأكل' : 'ينأكل'} ${w}!`, btn: 'ينأكل!', rule: 'ينأكل؟ اضغط', bad: (w, s) => `${s ? 'أكلوا' : 'أكل'} ${w}!`, t: 'مين أكل اللي ما ينأكل؟' },
    rev: { y: LAND, n: FLY, say: fly, btn: 'ما يطير!', rule: 'العكس! ما يطير؟ اضغط', bad: (w, s) => `${s ? 'قالوا' : 'قال'} ${w} ما ${/ة$/.test(w) || w === 'الهليكوبتر' ? 'تطير' : 'يطير'}!`, t: 'مين انلخبط؟' }
  };
  const NT = 14, YES = 7, S36 = (i) => i.toString(36), digits = (v) => [...new Set([...String(v || '')].map((x) => parseInt(x, 36)))].filter((x) => x >= 0 && x < NT);
  // الضغطة تخص العنصر الظاهر، وما يُرى قبل ٠٫٢٥ث لا يُحسب عليه بل على الذي قبله (الشاشة اللاسلكية تتأخر)
  const itemAt = (d, ms) => { let j = -1; d.T.forEach((x, i) => { if (ms >= x + 250) j = i; }); return j; };
  const oops = (rev) => { const w = {}; Object.keys(rev.bad || {}).forEach((p) => rev.bad[p].forEach((i) => { (w[i] = w[i] || []).push(p); })); return { w, top: Object.keys(w).sort((a, b) => w[b].length - w[a].length).slice(0, 4) }; };
  const OOP = 1650;

  reg('tar', {
    name: 'طار طار', ico: '🕊', live: true, label: 'الكل يلعب سوا', rounds: 3, time: 22,
    idea: 'يطير؟ اضغط. ما يطير؟ لا تلمس!',
    how: 'يطلع شيء على الشاشة وننادي: طار الصاروخ! طار الباص! يطير صدق؟ اضغط. ما يطير؟ لا تلمس. الصح +١٠ والغلط −١٠، واللي ما غلط ولا فاته شي +٣٠. والجولات تتبدّل: ينأكل، ثم العكس.',
    make(c) {
      const r = rng(c.seed), m = c.last && c.rounds > 1 ? 'rev' : ['fly', 'eat'][(c.ri || 0) % 2], M = MODE[m], sp = (c.cfg && c.cfg.speed) || 1, f = sp > 1 ? 1.2 : sp < 1 ? 0.92 : 1;
      let it = r.shuffle(r.shuffle(M.y).slice(0, YES).map((x) => [x, 1]).concat(r.shuffle(M.n).slice(0, NT - YES).map((x) => [x, 0])));
      if (!it[0][1]) { const j = it.findIndex((x) => x[1]); [it[0], it[j]] = [it[j], it[0]]; } // أول واحد سهل
      const T = []; let t = 700; for (let i = 0; i < NT; i++) { T.push(Math.round(t)); t += (1650 - (i / (NT - 1)) * 650) * f; }
      this.time = Math.ceil((t + 700) / 1000 / sp); // الوقت يكفي العناصر كلها مهما كانت سرعة الجلسة
      return { d: { m, T, e: Math.round(t) }, k: { it: it.map((x) => x[0]), ok: it.map((x) => x[1]) } };
    },
    async score(c) {
      const sg = await readLive(), pp = {}, hit = {}, bad = {};
      Object.keys(sg).forEach((p) => {
        if (!c.P[p]) return; const v = digits(sg[p].v), h = v.filter((i) => c.k.ok[i]).length, b = v.filter((i) => !c.k.ok[i]);
        hit[p] = h; bad[p] = b; pp[p] = Math.max(0, (h - b.length) * 10) + (h === YES && !b.length ? 30 : 0);
      });
      return { pp, rev: { k: c.k, hit, bad } };
    },
    cue: (d, rev) => 450 + oops(rev).top.length * OOP,
    host(el, c) {
      const M = MODE[c.d.m], ids = Object.keys(c.P).filter((p) => c.P[p].on !== false).slice(0, 14), seen = {};
      el.innerHTML = `<div class="tr m-${c.d.m}"><i class="cl a"></i><i class="cl b"></i><p class="tr-rule">${M.rule}</p><div class="tr-sky"><b class="tr-go">استعدوا…</b></div><div class="tr-line" style="--n:${Math.max(4, ids.length)}">${ids.map((p) => face(c, p, 1)).join('')}</div></div>`;
      const root = $('.tr', el), sky = $('.tr-sky', root), F1 = (p) => $(`.mr-f[data-p="${p}"]`, root); let cur = -1;
      // الحكم على الضغطة بعد ما يروح العنصر: ما نكشف الجواب والوقت باقٍ
      const judge = (p, i) => { const e = F1(p); if (!e) return; if (c.k.ok[i]) again(e, 'yes', 500); else { again(e, 'oops', 900); mood(root, p, 4); setTimeout(() => mood(root, p, 1), 1100); e.dataset.x = ar(+F.toLatin(e.dataset.x || '0') + 1); FX.tick(0.3); } };
      watch(root, (sg) => Object.keys(sg).forEach((p) => { const s = seen[p] = seen[p] || {}; digits(sg[p].v).forEach((i) => { if (s[i]) return; s[i] = 1; again(F1(p), 'up', 420); if (i < cur) { s[i] = 2; judge(p, i); } }); }));
      loop(root, () => {
        const ms = elapsed(c), i = c.d.T.filter((x) => ms >= x).length - 1; if (i <= cur) return; // بعد القفل يتغيّر العدّاد والمشهد باقٍ لحظة
        const old = cur; cur = i; if (old >= 0) setTimeout(() => Object.keys(seen).forEach((p) => { if (seen[p][old] === 1) { seen[p][old] = 2; judge(p, old); } }), 280);
        const it = c.k.it[i]; sky.innerHTML = `<div class="tr-it">${pic(it[0])}<b>${M.say(it[1], it[2])}</b></div>`; FX.play('k-card', 0.55, 1 + i * 0.02);
        setTimeout(() => { const e = $('.tr-it', sky); if (e && cur === i) e.classList.add('out'); }, (c.d.T[i + 1] || c.d.e) - c.d.T[i] - 190);
      });
    },
    reveal(el, c) {
      const rv = c.rev, M = MODE[c.d.m], { w, top } = oops(rv);
      el.innerHTML = `<div class="tr rev m-${c.d.m}"><i class="cl a"></i><i class="cl b"></i><p class="tr-rule">${M.t}</p><div class="tr-sky"></div></div>`;
      const root = $('.tr', el), sky = $('.tr-sky', root), t = ST.flow(root);
      (async () => {
        await t.wait(450);
        for (const i of top) {
          if (!t.alive()) return; const it = rv.k.it[i], p = w[i], wing = c.d.m === 'fly' ? '<span class="wing"></span>' : '';
          sky.innerHTML = `<div class="tr-fly m-${c.d.m}">${wing}${pic(it[0])}${wing}</div><p class="tr-who">${p.slice(0, 4).map((x) => face(c, x, 4)).join('')}<b>${M.bad(it[1], p.length > 1)}</b></p>`;
          snd(t).swoosh(); if (c.d.m === 'eat') snd(t).play('k-click', 0.8, 0.7, 0.35); await t.wait(OOP);
        }
        if (!t.alive()) return;
        const rows = trRows(c); $('.tr-rule', root).textContent = top.length ? 'عيون مين أصدق؟' : rows.length ? 'ولا غلطة! عيون صقور' : 'محد ضغط!';
        sky.innerHTML = trTable(c, rows); snd(t).play('stamp', 0.8); if (rows.length) { snd(t).clap(5); if (!t.fast) party(); }
        await t.wait(1300); t.end(); if (t.alive() && c.done) c.done();
      })();
    },
    phone(el, c) {
      const M = MODE[c.d.m], st = mem(c, { p: '' }, (s, v) => { s.p = [...new Set(v + s.p)].join(''); });
      el.innerHTML = `<div class="mr-live tr-ph m-${c.d.m}"><p class="tr-rule">${M.rule}</p><p class="mr-look">عيونك على الشاشة الكبيرة</p><button type="button" class="big-tap" data-bot><b>${M.btn}</b></button></div>`; c.onEnd(() => flush(c));
      $('.big-tap', el).addEventListener('pointerdown', (e) => {
        e.preventDefault(); const ms = elapsed(c), i = itemAt(c.d, ms); if (!st.ready || c.left() <= 0 || ms > c.d.e + 400) return;
        again(e.currentTarget, 'hit'); F.vibrate(18); FX.tick(0.25); if (i < 0 || st.p.includes(S36(i))) return; st.p += S36(i); push(c, st.p);
      });
    },
    phoneRev(el, c) { const total = 450 + oops(c.rev).top.length * OOP; follow(el, c, { total, at: total, html: `<div class="tr-more">${trTable(c, trRows(c))}</div>` }); }
  });
  const trRows = (c) => Object.keys(c.rev.hit || {}).map((p) => ({ p, pts: (c.rev.pp || {})[p] || 0 })).sort((a, b) => b.pts - a.pts || c.rev.bad[a.p].length - c.rev.bad[b.p].length);
  const trTable = (c, rows) => (rows.length ? rank(c, rows, (x) => `<i class="g">${ar(c.rev.hit[x.p])} صح</i><i class="b">${ar(c.rev.bad[x.p].length)} غلط</i>`) : '');
  ST.add('tar', {
    name: 'سماء النهار', c: '#58B4EA', c2: '#FFE27A', c0: '#0C2B47', gate: 'up', snd: ['whoosh', 0.7],
    set: () => '<b class="mt-cl a"></b><b class="mt-cl b"></b><b class="mt-cl c"></b>', aura: () => '<i class="ma-wing l"></i><i class="ma-wing r"></i>',
    me: ({ rev, m, d }) => {
      const b = (rev.bad || {})[m.pid], h = (rev.hit || {})[m.pid]; if (!b) return { title: 'ما ضغطت ولا مرة', line: 'الجاية اضغط معنا' };
      const T = !b.length && h === YES ? ['عيون صقر!', 'ولا غلطة ولا شي فاتك'] : !b.length ? ['بلا غلط!', `فاتك ${YES - h === 1 ? 'واحد' : YES - h === 2 ? 'اثنين' : ar(YES - h)} بس`] : b.length > 2 ? ['انلخبطت!', 'الجاية خذها بهداوة'] : ['قريب!', 'غلطة صغيرة وتضبط'];
      return { st: !b.length ? 'ok' : b.length > 2 ? 'no' : 'mid', title: T[0], line: T[1], top: 'أصدق عيون!', stat: ['الصح', `${ar(h)} <small>من ${ar(YES)}</small>`], extra: b.length ? `<div class="mt-bad"><small>${d.m === 'eat' ? 'أكلت:' : d.m === 'fly' ? 'طيّرت:' : 'لخبطك:'}</small>${b.slice(0, 5).map((i) => pic(rev.k.it[i][0])).join('')}</div>` : '' };
    }
  });

  // =========================================================
  // ٣) شد الحبل: جولة بالعقل (أسئلة خاطفة)، وجولة بالقوة (هوب! في نفس اللحظة)
  // =========================================================
  // تمويه الجواب في البيانات العامة: الجوال يعرف صحة ما ضغطه فقط
  const H = (s, i, j) => { let h = (s ^ 0x9e37) >>> 0; [i + 7, j + 3, i * 31 + j].forEach((x) => { h = Math.imul(h ^ x, 0x01000193) >>> 0; h ^= h >>> 13; }); return (h >>> 0) % 46656; };
  const TOP = { q: 12, h: 15 }, SLIP = 1500, REST = 750;
  // مسافة الحسم حسب حجم الفريق (بالمحاكاة: الصدارة تنقلب مرتين أو ثلاثًا، والسحبة الكاملة في نحو نصف الجولات)
  const koOf = (m, us) => (m === 'h' ? 3.5 : 3.2 / Math.pow(Math.max(1, ...us.map((u) => u.m.length)), 0.35));
  // المشاركون يثبتون من بداية الجولة (d.u): من يدخل متأخرًا يتفرج ويلعب التي بعدها، ومن يخرج لا يُحسب على فريقه
  function units(c, m) {
    const on = (c.d.u || []).filter((p) => c.P[p]), I = ind(c);
    if (I && m === 'h') return ['اليمين', 'اليسار'].map((n, i) => ({ k: 's' + i, n, c: ['#F2703D', '#0FA3B1'][i], m: on.filter((p, j) => j % 2 === i) }));
    if (I) return on.map((p) => ({ k: p, n: c.P[p].n, c: col(c, p), m: [p] }));
    return Object.keys(c.T).sort().map((t) => ({ k: t, n: c.T[t].n, c: c.T[t].c, m: on.filter((p) => String(c.P[p].t) === t) })).filter((u) => u.m.length);
  }
  const tugX = (us, v, m) => Math.max(-1, Math.min(1, (v[us[0].k] - v[us[1].k]) / koOf(m, us)));
  function ropePts(us, v, m) {
    const pts = {};
    if (us.length === 2) {
      const x = tugX(us, v, m); if (Math.abs(x) < 0.05) us.forEach((u) => { pts[u.k] = v[u.k] ? 70 : 0; }); else { const w = x > 0 ? 0 : 1; pts[us[w].k] = 100; pts[us[1 - w].k] = Math.round((60 * (1 - Math.abs(x))) / 5) * 5; }
      return { pts, x };
    }
    const top = Math.max(0, ...us.map((u) => v[u.k])); us.forEach((u) => { pts[u.k] = !top ? 0 : v[u.k] >= top ? 100 : Math.round((80 * v[u.k]) / top / 5) * 5; }); return { pts, x: 0 };
  }
  // الأسئلة: «صح.غلط». هوب: آخر أوقات الضغط (جزء من مئة من الثانية بأساس ٣٦)، والمقدّم يجمع كل ما مر عليه
  // ما يصل من الجوال لا يُصدَّق كما هو: عدد صحيح بين ٠ و٦٠
  const cnt = (x) => { const n = Math.floor(+x); return n > 0 ? Math.min(60, n) : 0; };
  const readQ = (sg) => { const V = {}, W = {}; Object.keys(sg || {}).forEach((p) => { const [a, b] = String((sg[p] || {}).v || '').split('.'); V[p] = cnt(a); W[p] = cnt(b); }); return { V, W }; };
  const valQ = (c, us, V) => { const on = here(c); return Object.fromEntries(us.map((u) => { const m = u.m.filter((p) => on(p) || V[p]); return [u.k, m.reduce((s, p) => s + (V[p] || 0), 0) / Math.max(1, m.length)]; })); };
  let bag = {}, bagR = '';
  const pour = (r, sg) => { if (bagR !== r) { bagR = r; bag = {}; } Object.keys(sg).forEach((p) => { const s = bag[p] = bag[p] || new Set(); String((sg[p] || {}).v || '').split(',').forEach((x) => { const t = parseInt(x, 36) * 10; if (t >= 0 && t < 60000) s.add(t); }); }); return bag; };
  const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
  const group = (P, win) => { const out = []; let i = 0; while (i < P.length) { const t0 = P[i][0], g = {}; while (i < P.length && P[i][0] - t0 <= win) { if (!(P[i][1] in g)) g[P[i][1]] = P[i][0]; i++; } out.push(g); } return out; };
  // شدّات الفريق: نزيل فرق ساعة كل جوال أولًا (انحرافه الثابت عن فريقه)، ثم نجمع الضغطات المتقاربة. القوة = (من ضغط ÷ الفريق)^١٫٥
  function heaves(m, B) {
    const n = Math.max(1, m.length), raw = []; m.forEach((p) => (B[p] ? [...B[p]] : []).forEach((t) => raw.push([t, p]))); raw.sort((a, b) => a[0] - b[0]);
    const dev = {}; group(raw, 420).forEach((g) => { const ts = Object.values(g); if (ts.length < 2) return; const c = med(ts); Object.keys(g).forEach((p) => (dev[p] = dev[p] || []).push(g[p] - c)); });
    const P = raw.map(([t, p]) => [t - ((dev[p] || []).length > 2 ? Math.max(-150, Math.min(150, med(dev[p]))) : 0), p]).sort((a, b) => a[0] - b[0]);
    let sum = 0, full = 0; const gs = group(P, 200 + Math.max(0, n - 3) * 25); gs.forEach((g) => { const k = Object.keys(g).length; sum += Math.pow(k / n, 1.5); if (k === n && n > 1) full++; });
    return { sum, full, n: gs.length };
  }
  const valH = (c, us, B) => { const on = here(c), v = {}, f = {}; us.forEach((u) => { const h = heaves(u.m.filter((p) => on(p) || (B[p] && B[p].size)), B); v[u.k] = h.sum; f[u.k] = h.full; }); return { v, f }; };

  // أسئلة قصيرة من البنوك تُقرأ في لحظة: الصح وخيار خاطئ واحد
  const okQ = (x) => x[3].length <= 36 && x[4].every((o) => String(o).length <= 14) && x[2] < 2 && !/[﴿﴾]/.test(x[3]);
  function questions(quiz, r, n) {
    const Q = window.AtharQuiz, set = { cats: quiz && quiz.cats, levels: [0, 1] };
    return Array.from({ length: n }, () => {
      const q = Q && (Q.next(set, { filter: okQ }) || Q.next({ levels: [0, 1] }, { filter: okQ })), f = r() < 0.5;
      if (q) { const bad = F.shuffle(q.opts.filter((o, j) => j !== q.correct))[0]; return { q: q.q, o: f ? [q.answer, bad] : [bad, q.answer], k: f ? 0 : 1 }; }
      const a = r.int(3, 12), b = r.int(3, 12), z = a + b + r.pick([-2, -1, 1, 2, 10]); return { q: `${ar(a)} + ${ar(b)} = ؟`, o: f ? [ar(a + b), ar(z)] : [ar(z), ar(a + b)], k: f ? 0 : 1 }; // البنك غير متاح
    });
  }
  const man = (c, p) => `<span class="hb-p" data-p="${esc(p)}" style="--tc:${col(c, p)}">${CAST.of(p, 1)}<em>${nm(c, p)}</em></span>`;
  function rope(c, us) {
    if (us.length === 2) return `<div class="hb tug" style="--x:0;--m:${Math.max(3, us[0].m.length, us[1].m.length)}"><i class="ln a"></i><i class="ln m"></i><i class="ln b"></i><div class="hb-rope"><i class="tw"></i><i class="knot"></i><div class="side r">${us[0].m.map((p) => man(c, p)).join('')}</div><div class="side l">${us[1].m.map((p) => man(c, p)).join('')}</div></div>${us.map((u, i) => `<b class="hb-n ${i ? 'l' : 'r'}" style="--tc:${u.c}">${esc(u.n)}</b><b class="hb-hop ${i ? 'l' : 'r'}" data-k="${esc(u.k)}">هوب!</b>`).join('')}</div>`;
    return `<div class="hb climb" style="--n:${Math.max(4, us.length)}">${us.map((u) => `<div class="hb-col" data-k="${esc(u.k)}" style="--tc:${u.c};--h:0"><i class="flag"></i><i class="rp"></i><div class="who">${u.m.slice(0, 3).map((p) => man(c, p)).join('')}</div><b>${esc(u.n)}</b></div>`).join('')}</div>`;
  }
  function pull(root, us, v, m) {
    if (us.length === 2) { const x = tugX(us, v, m), e = $('.tug', root); if (e) e.style.setProperty('--x', x.toFixed(3)); return Math.abs(x) >= 1; }
    let end = false; us.forEach((u) => { const h = Math.min(1, v[u.k] / TOP[m]), e = $(`.hb-col[data-k="${u.k}"]`, root); if (e) e.style.setProperty('--h', h.toFixed(3)); if (h >= 1) end = true; }); return end;
  }
  const kick = (root, p, cl) => again($(`.hb-p[data-p="${p}"]`, root), cl, 430);
  const winners = (us, pts) => { const top = Math.max(0, ...us.map((u) => pts[u.k])); return top ? us.filter((u) => pts[u.k] === top) : []; };

  reg('habl', {
    name: 'شد الحبل', ico: '🔗', live: true, label: 'الكل يشد سوا', rounds: 2, time: 40,
    idea: 'جولة بالعقل وجولة بالقوة: هوب!',
    how: 'جولة بالعقل: أسئلة خاطفة على كل جوال، كل صح يشد الحبل، والغلط يزلقك ثانية ونصف. وجولة بالقوة: اضغطوا كلكم في نفس اللحظة: هوب! كل ما كنتم مع بعض صارت الشدّة أقوى. اللي يسحب الثاني كله يكسب على طول.',
    make(c) {
      const u = online(), solo = $('#teamsBoard') && $('#teamsBoard').classList.contains('solo'), sides = solo ? [Math.ceil(u.length / 2), Math.floor(u.length / 2)] : $$('#teamsBoard .tcol').map((x) => $$('.pchip:not(.off)', x).length).filter(Boolean);
      // «هوب» تحتاج اثنين في كل جهة على الأقل، وإلا فالجولة أسئلة
      const m = c.last && c.rounds > 1 && sides.length > 1 && sides.every((n) => n > 1) ? 'h' : 'q'; this.time = m === 'h' ? 24 : 40;
      if (m === 'h') return { d: { m, u }, k: {} };
      const q = questions(c.quiz, rng(c.seed), 16), s = c.seed % 99991; return { d: { m, u, s, q: q.map((x, i) => [x.q, x.o[0], x.o[1], H(s, i, x.k)]) }, k: { a: q.map((x) => x.k) } };
    },
    async score(c) {
      const m = c.d.m, us = units(c, m), sg = await readLive(), rev = {}; let v;
      if (m === 'h') { const h = valH(c, us, pour(bagR || 'x', sg)); v = h.v; rev.f = h.f; } else { const R = readQ(sg); v = valQ(c, us, R.V); rev.V = R.V; rev.W = R.W; }
      const { pts } = ropePts(us, v, m), pp = {}; us.forEach((u) => u.m.forEach((p) => { pp[p] = pts[u.k]; })); rev.v = v; return { pp, rev };
    },
    cue: () => 700,
    host(el, c) {
      const m = c.d.m, us = units(c, m), old = {}, full = {}, rid = 'r' + c.at; let over = false;
      el.innerHTML = `<div class="hbw ${m}">${rope(c, us)}<h3 class="mr-t">${m === 'h' ? 'بصوت واحد: هوب!' : 'كل صح… شدّة!'}</h3></div>`; const root = $('.hbw', el); if (m === 'h') pour(rid, {});
      watch(root, (sg) => {
        let v; if (m === 'h') {
          us.forEach((u) => u.m.forEach((p) => { const n = String((sg[p] || {}).v || '').split(',').pop(); if (n && old[p] !== n) { old[p] = n; kick(root, p, 'pull'); } }));
          const h = valH(c, us, pour(rid, sg)); v = h.v;
          us.forEach((u) => { if (h.f[u.k] > (full[u.k] || 0)) { again($(`.hb-hop[data-k="${u.k}"]`, root), 'on'); FX.play('hit', 0.5, 0.9); } full[u.k] = h.f[u.k]; });
        } else {
          const R = readQ(sg); v = valQ(c, us, R.V);
          Object.keys(R.V).forEach((p) => { const o = old[p] || [0, 0]; if (R.V[p] > o[0]) { kick(root, p, 'pull'); FX.tick(0.16); } if (R.W[p] > o[1]) kick(root, p, 'slip'); old[p] = [R.V[p], R.W[p]]; });
        }
        if (pull(root, us, v, m) && !over) { over = true; FX.clap(4); setTimeout(endNow, 520); // مهلة حتى توقف الجوالات قبل القفل
        }
      });
    },
    reveal(el, c) {
      const m = c.d.m, us = units(c, m), v = c.rev.v || {}, { pts, x } = ropePts(us, v, m), W = winners(us, pts), tie = us.length === 2 && W.length === 2, w = W[0];
      el.innerHTML = `<div class="hbw rev ${m}">${rope(c, us)}<h3 class="mr-t"></h3><div class="hb-res"></div></div>`; const root = $('.hbw', el), t = ST.flow(root);
      (async () => {
        void root.offsetWidth; pull(root, us, v, m); await t.wait(700); if (!t.alive()) return;
        $('.mr-t', root).innerHTML = !w ? 'محد شد!' : tie ? 'راس براس!' : `<b style="--tc:${w.c}">${esc(w.n)}</b> ${us.length > 2 ? (W.length > 1 ? 'ومعه غيره فوق!' : v[w.k] >= TOP[m] ? 'وصل العلم!' : 'أعلى واحد!') : Math.abs(x) >= 1 ? 'سحبوهم كلهم!' : 'شدّوها!'}`;
        if (!tie && w && us.length === 2) $$('.side', root).forEach((s, i) => s.classList.add((x > 0) === (i === 0) ? 'win' : 'lose'));
        snd(t).play('stamp', 0.8); if (w) { snd(t).clap(6); if (!t.fast) party(130); }
        $('.hb-res', root).innerHTML = ropeNote(c, us, m); await t.wait(1500); t.end(); if (t.alive() && c.done) c.done();
      })();
    },
    phone(el, c) {
      if (!(c.d.u || []).includes(c.me.pid)) { el.innerHTML = `<div class="mr-live mr-watch">${CAST.of(c.me.pid, 1, 'big')}<h3>شجّع هالجولة!</h3><p class="mr-look">بدأت قبل ما تدخل، ودورك في الجاية</p></div>`; return; }
      c.onEnd(() => flush(c)); (c.d.m === 'h' ? ropeH : ropeQ)(el, c);
    },
    phoneRev(el, c) {
      const us = units(c, c.d.m), { pts } = ropePts(us, c.rev.v || {}, c.d.m), rows = us.map((u) => ({ u, pts: pts[u.k] })).sort((a, b) => b.pts - a.pts);
      follow(el, c, { total: 700, at: 700, html: `<div class="mr-list">${rows.map(({ u, pts: n }) => `<div style="--tc:${u.c}"><span>${u.m.slice(0, 4).map((p) => CAST.of(p)).join('')}</span><b>${esc(u.n)}</b><em>${plus(n)}</em></div>`).join('')}</div><div class="hb-res">${ropeNote(c, us, c.d.m)}</div>` });
    }
  });
  const hvs = (n) => (!n ? 'ولا شدّة كاملة' : n === 1 ? '<b>شدّة</b> كاملة' : n === 2 ? '<b>شدّتين</b> كاملتين' : `<b>${ar(n)}</b> ${n < 11 ? 'شدّات' : 'شدّة'} كاملة`);
  function ropeNote(c, us, m) {
    if (m === 'h') return us.map((u) => `<span style="--tc:${u.c}">${esc(u.n)} ${hvs((c.rev.f || {})[u.k] || 0)}</span>`).join('');
    const V = c.rev.V || {}, b = Object.keys(V).filter((p) => c.P[p]).sort((x, y) => V[y] - V[x])[0]; return b && V[b] ? `<span style="--tc:${col(c, b)}">أقوى شدّاد: ${nm(c, b)} <b>${ar(V[b])}</b> صح</span>` : '';
  }
  // الحبل المصغّر: يعرف وضع فريقه وعيونه على جواله، ويوقف الضغط لحظة السحبة الكاملة (st.over)
  let miniOff = null;
  function mini(el, c, my, us, st) {
    if (miniOff) miniOff();
    const m = c.d.m, max = TOP[m]; let stop = null, off = false;
    const quit = miniOff = () => { off = true; clearInterval(iv); if (stop) stop(); if (miniOff === quit) miniOff = null; }, gone = () => !el.isConnected || !$('.hb-mini', el), iv = setInterval(() => { if (gone()) quit(); }, 1000);
    stop = Net.watch(`${room()}/sg/${c.r}`, (sg) => {
      if (off || gone()) { quit(); return; } const e = $('.hb-mini', el); if (!my) return;
      const v = m === 'h' ? valH(c, us, pour(c.r, sg || {})).v : valQ(c, us, readQ(sg).V), best = Math.max(0, ...us.filter((u) => u !== my).map((u) => v[u.k]));
      const x = us.length === 2 ? Math.max(-1, Math.min(1, (v[my.k] - best) / koOf(m, us))) : Math.min(1, v[my.k] / max) * 2 - 1;
      e.style.setProperty('--x', x.toFixed(3)); e.style.setProperty('--tc', my.c); if (us.length === 2 ? Math.abs(x) >= 1 : Math.max(v[my.k], best) >= max) st.over = true;
    });
  }
  function ropeQ(el, c) {
    const Q = c.d.q, off = uid(c.me.pid) % Q.length, us = units(c, 'q'), my = us.find((u) => u.m.includes(c.me.pid));
    el.innerHTML = '<div class="mr-live hb-ph"><div class="hb-mini"><i></i></div><div class="hb-q"></div></div>'; const box = $('.hb-q', el);
    const draw = () => {
      const n = (st.ok + st.no + off) % Q.length, q = Q[n];
      box.innerHTML = `<div class="q-big">${esc(q[0])}</div><div class="hb-two">${[0, 1].map((j) => `<button type="button" class="hb-o tactile" data-bot data-j="${j}" data-n="${n}"><b>${esc(q[1 + j])}</b></button>`).join('')}</div><p class="hb-cnt"><i class="g">${ar(st.ok)} صح</i><i class="b">${ar(st.no)} غلط</i></p>`;
      $$('.hb-o', box).forEach((b) => b.addEventListener('pointerdown', (e) => {
        e.preventDefault(); if (!st.ready || st.over || elapsed(c) < 0 || Date.now() < st.till || c.left() < 0.5 || box.dataset.busy) return;
        const ok = H(c.d.s, n, +b.dataset.j) === q[3]; box.dataset.busy = '1'; b.classList.add(ok ? 'ok' : 'no');
        if (ok) { st.ok++; F.vibrate(25); FX.pop(520 + (st.ok % 6) * 60); } else { st.no++; st.till = Date.now() + SLIP; F.vibrate([40, 30, 40]); FX.wrong(); box.classList.add('slip'); }
        push(c, `${st.ok}.${st.no}`); setTimeout(() => { delete box.dataset.busy; box.classList.remove('slip'); if (box.isConnected) draw(); }, ok ? 260 : SLIP);
      }));
    };
    const st = mem(c, { ok: 0, no: 0, till: 0 }, (s, v) => { const [a, b] = v.split('.'); s.ok += cnt(a); s.no += cnt(b); }, () => { if (box.isConnected) draw(); }); draw();
    mini(el, c, my, us, st);
  }
  function ropeH(el, c) {
    const us = units(c, 'h'), my = us.find((u) => u.m.includes(c.me.pid)), st = mem(c, { t: [], till: 0 }, (s, v) => { s.t = v.split(',').concat(s.t); });
    el.innerHTML = `<div class="mr-live hb-ph"><p class="hb-team" style="--tc:${my ? my.c : '#888'}">أنت مع ${esc(my ? my.n : '')}</p><div class="hb-mini"><i></i></div><p class="mr-look">عدّوا بصوت واحد، واضغطوا مع بعض</p><button type="button" class="big-tap hop" data-bot><b>هوب!</b></button></div>`;
    $('.big-tap', el).addEventListener('pointerdown', (e) => {
      e.preventDefault(); const ms = elapsed(c); if (!st.ready || st.over || ms < 0 || Date.now() < st.till || c.left() < 0.4) return;
      st.till = Date.now() + REST; st.t.push(Math.round(ms / 10).toString(36)); e.currentTarget.classList.remove('rest'); again(e.currentTarget, 'hit'); e.currentTarget.classList.add('rest'); F.vibrate(35); FX.tick(0.3); push(c, st.t.slice(-7).join(','));
    });
    mini(el, c, my, us, st);
  }
  ST.add('habl', {
    name: 'ساحة الرمل', c: '#B79B6C', c2: '#F2574C', c0: '#1D150A', gate: 'split', snd: ['s-bow', 0.8, 0.7],
    set: () => '<b class="mh-dune a"></b><b class="mh-dune b"></b>', aura: () => '<i class="ma-rope"></i>',
    me: ({ d, rev, m, P, T }) => {
      const c = { d, P, T, ind: m.ind }, us = units(c, d.m), my = us.find((u) => u.m.includes(m.pid)); if (!my) return { st: 'none', title: 'كنت تشجّع', line: 'دورك في الجولة الجاية' };
      const { pts } = ropePts(us, rev.v || {}, d.m), n = pts[my.k], win = n > 0 && n === Math.max(...us.map((u) => pts[u.k])), rk = us.filter((u) => pts[u.k] > n).length + 1, two = us.length === 2, tie = us.filter((u) => pts[u.k] === n).length > 1;
      return { st: win ? 'ok' : n >= 40 ? 'mid' : 'no', title: win ? (two ? (tie ? 'راس براس!' : 'الحبل لكم!') : 'أعلى واحد!') : two ? 'سحبوكم!' : 'ما وصلت العلم', line: win ? 'عداكم العيب!' : 'معليش، الجايات أكثر', top: two ? 'الحبل لكم!' : 'أعلى واحد!', rank: rk, of: us.length, tie, stat: d.m === 'h' ? ['مع بعض', `${ar((rev.f || {})[my.k] || 0)} <small>${((n) => (n > 2 && n < 11 ? 'شدّات' : 'شدّة'))((rev.f || {})[my.k] || 0)}</small>`] : ['جاوبت', `${ar((rev.V || {})[m.pid] || 0)} <small>صح</small>`] };
    }
  });

  // =========================================================
  // ٤) بضربة وحدة: خط واحد بإصبعك ما ترفعه، والحكم يقيس قربه من الشكل (هندسيًا في الجهاز، بلا ذكاء ولا ألوان)
  // =========================================================
  const NS = 'http://www.w3.org/2000/svg';
  const ksa = () => { const s = ((window.FZ_MAPS || {}).sa || {}).hi || ''; return (s.match(/M[^MZ]*Z?/g) || []).sort((a, b) => b.length - a.length)[0] || ''; };
  const SHAPES = {
    circle: { n: 'دائرة', d: 'M50 6A44 44 0 1 1 49.9 6Z' }, square: { n: 'مربع', d: 'M10 10H90V90H10Z' }, tri: { n: 'مثلث', d: 'M50 10 94 86H6Z' },
    house: { n: 'بيت بسقف مثلث', d: 'M50 6 92 44H80V92H20V44H8Z' }, arrow: { n: 'سهم عريض', d: 'M4 38H54V16L96 50 54 84V62H4Z', flip: 1 }, peaks: { n: 'جبلين جنب بعض', d: 'M4 84 32 24 48 56 66 14 96 84Z', flip: 1 },
    car: { n: 'سيارة من الجنب', d: 'M4 72V50L22 46 34 26H66L80 46 96 52V72H84A9 9 0 0 0 66 72H34A9 9 0 0 0 16 72Z', flip: 1 }, ksa: { n: 'خريطة المملكة', d: null, hard: 1 }
  };
  const norm = (a) => { const cx = a.reduce((s, p) => s + p[0], 0) / a.length, cy = a.reduce((s, p) => s + p[1], 0) / a.length, r = Math.sqrt(a.reduce((s, p) => s + (p[0] - cx) ** 2 + (p[1] - cy) ** 2, 0) / a.length) || 1; return a.map((p) => [(p[0] - cx) / r, (p[1] - cy) / r]); };
  const long = (a, shut) => a.reduce((t, p, i) => (i ? t + Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) : 0), 0) + (shut ? Math.hypot(a[0][0] - a[a.length - 1][0], a[0][1] - a[a.length - 1][1]) : 0);
  function even(a, n) {
    const d = [0]; for (let i = 1; i < a.length; i++) d.push(d[i - 1] + Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]));
    const T = d[d.length - 1] || 1, out = []; let j = 1;
    for (let i = 0; i < n; i++) { const t = (T * i) / (n - 1); while (j < a.length - 1 && d[j] < t) j++; const k = (t - d[j - 1]) / ((d[j] - d[j - 1]) || 1); out.push([a[j - 1][0] + (a[j][0] - a[j - 1][0]) * k, a[j - 1][1] + (a[j][1] - a[j - 1][1]) * k]); }
    return out;
  }
  const cache = {};
  function shape(s) {
    if (cache[s]) return cache[s];
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', s === 'ksa' ? ksa() : SHAPES[s].d); const len = p.getTotalLength(), n = 120;
    return (cache[s] = norm(Array.from({ length: n }, (_, i) => { const q = p.getPointAtLength((len * i) / n); return [q.x, q.y]; })));
  }
  const segD = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], q = x * x + y * y, t = q ? Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / q)) : 0; return Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t); };
  const near = (A, B, shut) => A.reduce((s, p) => { let m = 9; for (let i = shut ? 0 : 1; i < B.length; i++) { const v = segD(p, B[(i || B.length) - 1], B[i]); if (v < m) m = v; } return s + m; }, 0) / A.length;
  /* النسبة = قرب الخطين من بعض في الاتجاهين (مع تسامح ١٢ درجة ميلًا)، مضروبًا في عقوبة الطول:
     خط أطول بكثير من محيط الشكل خربشة، وأقصر منه بكثير رسمة ناقصة */
  const smooth = (a, k = 5) => a.map((_, i) => { let x = 0, y = 0; for (let j = -k; j <= k; j++) { const q = a[(i + j + a.length) % a.length]; x += q[0]; y += q[1]; } return [x / (2 * k + 1), y / (2 * k + 1)]; });
  function match(pts, s) {
    if (!pts || pts.length < 8) return 0;
    const T = shape(s), base = norm(even(pts, 90)), S = SHAPES[s]; let best = 9;
    (S.flip ? [1, -1] : [1]).forEach((f) => { for (let g = -12; g <= 12; g += 4) { const c = Math.cos((g * Math.PI) / 180), n = Math.sin((g * Math.PI) / 180), Q = base.map((p) => [f * p[0] * c - p[1] * n, f * p[0] * n + p[1] * c]); best = Math.min(best, (near(Q, T, true) + near(T, Q, false)) / 2); } });
    const L = long(base) / long(s === 'ksa' ? smooth(T) : T, true), over = Math.max(0, L - 1.22), less = Math.max(0, 0.8 - L);
    return Math.round(100 * Math.exp(-Math.pow(best / (S.hard ? 0.165 : 0.145), S.hard ? 1.7 : 1.5)) * Math.exp(-3.2 * over - 2.2 * less));
  }
  const pack = (a) => even(a, 60).map((p) => p.map((v) => String(Math.max(0, Math.min(99, Math.round(v)))).padStart(2, '0')).join('')).join('');
  const unpack = (v) => { const o = [], t = String(v || '').replace(/\D/g, ''); for (let i = 0; i + 3 < t.length; i += 4) o.push([+t.slice(i, i + 2), +t.slice(i + 2, i + 4)]); return o; };
  const path = (a, z = 1) => 'M' + a.map((p) => `${(p[0] * z).toFixed(1)} ${(p[1] * z).toFixed(1)}`).join('L');
  // ظل الشكل الصحيح، وفوقه خط اللاعب
  const fit = (s) => { const S = shape(s), m = (k) => Math.max(...S.map((p) => Math.abs(p[k]))); return Math.min(39 / m(1), 56 / m(0)); };
  const sheet = (s, v) => { const p = unpack(v), z = fit(s); return `<svg class="db-pic" viewBox="-62 -44 124 88" aria-hidden="true"><path class="gh" d="${path(shape(s), z)}Z"/>${p.length > 1 ? `<path class="ln" pathLength="100" d="${path(norm(p), z)}"/>` : ''}</svg>`; };
  const order = (rev) => { const S = rev.s || {}, ids = Object.keys(S).sort((a, b) => ((rev.pp || {})[a] || 0) - ((rev.pp || {})[b] || 0) || (a < b ? -1 : 1)), n = ids.length, k = Math.min(1, 9 / Math.max(1, n)); let at = 450; return { L: ids.map((p, i) => { const top = n - i <= 3, ms = top ? 1850 : Math.round(900 * k), x = { p, top, ms, at: at + Math.round(ms * 0.75) }; at += ms; return x; }), total: at }; };

  reg('darba', {
    name: 'بضربة وحدة', ico: '✏️', rounds: 3, time: 14,
    idea: 'خط واحد ما ترفع إصبعك، والكل يرسم سوا',
    how: 'يطلع اسم شكل، والكل يرسمه من جواله بخط واحد: إذا رفعت إصبعك انتهيت. بلا ألوان ولا ممحاة ولا صورة تنقل منها. الحكم يقيس قرب خطك من الشكل، ونسبتك هي نقاطك. الجولة الثانية مغمّض: خطك ما يبان لك. والأخيرة خريطة المملكة من ذاكرتك!',
    make(c) {
      const last = c.last && c.rounds > 1, ri = c.ri || 0, s = last ? 'ksa' : ri === 0 ? c.pick('darba-1', ['circle', 'square', 'tri'])[1] : c.pick('darba', ['house', 'arrow', 'car', 'peaks'])[1]; // الأولى سهلة للكل
      return { d: { s, b: ri % 2 === 1 && !last ? 1 : 0 }, k: {} };
    },
    score(c) { const pp = {}, s = {}; Object.keys(c.A || {}).forEach((p) => { if (!c.P[p]) return; s[p] = String(c.A[p].v).replace(/\D/g, '').slice(0, 240); pp[p] = match(unpack(s[p]), c.d.s); }); return { pp, rev: { s } }; },
    cue: (d, rev) => order({ s: rev.s, pp: {} }).total, // العدد وحده يحدد الوقت
    host(el, c) {
      const s = SHAPES[c.d.s];
      el.innerHTML = `<div class="db ${c.d.b ? 'blind' : ''}"><div class="db-paper"><p>${c.d.b ? 'مغمّض! خطك ما يبان لك' : s.hard ? 'من ذاكرتكم' : 'خط واحد، ولا ترفع إصبعك'}</p><b>${s.n}</b><svg viewBox="0 0 300 24" preserveAspectRatio="none"><path pathLength="100" d="M6 14Q80 2 150 13T294 9"/></svg></div></div>`;
      setTimeout(() => FX.play('k-pencil', 0.6), 250);
    },
    reveal(el, c) {
      const { L } = order(c.rev), n = L.length, s = SHAPES[c.d.s]; el.innerHTML = `<div class="db rev"><h3 class="mr-t">${s.n}</h3><div class="db-grid" style="--n:${Math.max(3, n > 4 ? Math.ceil(n / 2) : n)}" data-two="${n > 4 ? 1 : 0}"></div></div>`;
      const root = $('.db', el), g = $('.db-grid', root), say = $('.mr-t', root), t = ST.flow(root);
      (async () => {
        await t.wait(450); if (!n) { say.textContent = 'ما وصلت ولا رسمة'; snd(t).wrong(); await t.wait(700); }
        for (const x of L) {
          if (!t.alive()) return; const v = (c.rev.pp || {})[x.p] || 0, f = document.createElement('figure'); f.className = 'db-card'; f.style.setProperty('--tc', col(c, x.p));
          f.innerHTML = `${sheet(c.d.s, c.rev.s[x.p])}<figcaption>${CAST.of(x.p, v > 80 ? 0 : v > 50 ? 1 : 4)}<b>${nm(c, x.p)}</b><em>٠٪</em></figcaption>`; g.append(f); snd(t).play('k-pencil', 0.5, 1 + 0.03 * g.children.length);
          await t.wait(x.ms * 0.38); const e = $('em', f); f.classList.add('got'); await t.tween(x.ms * 0.37, (k) => { e.textContent = ar(Math.round(v * (1 - (1 - k) ** 3))) + '٪'; }); snd(t).pop(400 + v * 4);
          if (x === L[n - 1]) { f.classList.add('win'); say.innerHTML = `أقرب خط: <b>${nm(c, x.p)}</b>`; snd(t).play('stamp', 0.85); snd(t).clap(5); if (!t.fast) party(); }
          await t.wait(x.ms * 0.25);
        }
        await t.wait(900); t.end(); if (t.alive() && c.done) c.done();
      })();
    },
    phone(el, c) {
      const s = SHAPES[c.d.s]; let a = null, sent = false;
      el.innerHTML = `<div class="db-ph"><p class="db-q"><small>${c.d.b ? 'مغمّض! خطك ما يبان لك' : s.hard ? 'من ذاكرتك، بخط واحد' : 'بخط واحد، ولا ترفع إصبعك'}</small><b>${s.n}</b></p><canvas class="db-c ${c.d.b ? 'blind' : ''}" width="600" height="600" data-draw="${c.d.s}" aria-label="لوحة الرسم"></canvas></div>`;
      const cv = $('.db-c', el), x = cv.getContext('2d'); x.lineCap = x.lineJoin = 'round'; x.lineWidth = 17; x.strokeStyle = '#FFF6E2';
      const draw = (q) => { x.clearRect(0, 0, 600, 600); if (q.length < 2 || (c.d.b && !sent)) return; x.beginPath(); q.forEach((p, i) => (i ? x.lineTo(p[0] * 6, p[1] * 6) : x.moveTo(p[0] * 6, p[1] * 6))); x.stroke(); };
      const pos = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100]; };
      const send = () => { if (sent || !a || long(a) < 30) return; sent = true; draw(a); cv.classList.add('off'); F.vibrate(25); c.submit(pack(a)); };
      cv.addEventListener('pointerdown', (e) => { if (sent || a || !c.can) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { /* تجاهل */ } a = [pos(e)]; cv.classList.add('ink'); FX.play('k-pencil', 0.4); });
      cv.addEventListener('pointermove', (e) => { if (!a || sent) return; const p = pos(e), q = a[a.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.6) return; a.push(p); draw(a); });
      const up = () => { if (!a || sent) return; if (long(a) < 30) { a = null; cv.classList.remove('ink'); draw([]); return; } send(); }; // لمسة بالغلط لا تُحسب
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); c.onEnd(send);
    },
    phoneRev(el, c) {
      const { L, total } = order(c.rev), my = L.find((x) => x.p === c.me.pid);
      follow(el, c, { total, at: my ? my.at : total, html: `<div class="db-grid still">${L.slice().reverse().map((x) => `<figure class="db-card got ${x.p === c.me.pid ? 'me' : ''}" style="--tc:${col(c, x.p)}">${sheet(c.d.s, c.rev.s[x.p])}<figcaption><b>${nm(c, x.p)}</b><em>${ar((c.rev.pp || {})[x.p] || 0)}٪</em></figcaption></figure>`).join('')}</div>` });
    }
  });
  // حافة السبورة: خشبة عليها طباشير وممسحة
  const TRAY = '<svg viewBox="0 0 220 34" width="220" height="34"><path d="M0 14h220v20H0z" fill="#8A5A32"/><path d="M0 14h220v5H0z" fill="#B98048"/><path d="M0 30h220v4H0z" fill="#5E3A1C"/><rect x="18" y="6" width="34" height="9" rx="4" fill="#FFF6E2"/><rect x="60" y="6" width="22" height="9" rx="4" fill="#FFB3A8"/><rect x="92" y="6" width="28" height="9" rx="4" fill="#BDE3F7"/><rect x="150" y="0" width="46" height="15" rx="4" fill="#3A2B4F"/><path d="M150 10h46v5h-46z" fill="#EADFC8"/></svg>';
  ST.add('darba', {
    name: 'السبورة', c: '#5B7285', c2: '#FFE9A8', c0: '#0B1218', gate: 'side', snd: ['k-slide', 0.8, 1.1], foot: TRAY,
    set: () => '<b class="md-line"><svg viewBox="0 0 300 200"><path pathLength="100" d="M10 170C60 20 130 10 150 90S70 190 120 60 280 20 288 150"/></svg></b>',
    aura: () => '<i class="ma-line"></i>', pick: (d, v) => `<span class="md-pick">${sheet(d.s, v)}</span>`,
    me: ({ d, rev, m }, r) => {
      const v = (rev.s || {})[m.pid] == null ? null : (rev.pp || {})[m.pid] || 0; if (v == null) return { title: 'ما وصلت رسمتك' };
      const T = v >= 85 ? ['يد مهندس!', 'كأنك راسمها بمسطرة'] : v >= 65 ? ['حلوة!', 'باقي لمسة وتكمل'] : v >= 40 ? ['قريبة!', 'الشكل واضح، والخط هرب شوي'] : ['خط مستقل!', 'الجاية خذها على مهلك'];
      return { st: v >= 65 || r.rank === 1 ? 'ok' : v >= 40 ? 'mid' : 'no', title: T[0], line: r.rank === 1 && v < 65 ? 'خطك أقربهم للشكل هالمرة' : T[1], top: 'أقرب خط!', stat: ['نسبتك', `${ar(v)}٪`], extra: `<div class="md-me">${sheet(d.s, rev.s[m.pid])}</div>` };
    }
  });

  return { chair, pic, match, shape, unpack, pack, heaves, sheet };
})();
