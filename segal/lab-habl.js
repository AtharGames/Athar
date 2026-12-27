/* =========================================================
   سِجَال | فقرة «شد الحبل» بنموذجين للتجربة:
     habl: أسئلة خاطفة بخيارين، وكل صح يشد الحبل لفريقك لحظيًا، والغلط يزلقك ثانية ونصف.
     hob : «هوب»: بلا أسئلة، تضغطون مع بعض في اللحظة نفسها، وكل ما كنتم أقرب لبعض شدّتكم أقوى.
   فريقان: حبل واحد. أكثر من ذلك أو فردي: كل واحد يتسلق حبله، والأول للعلم يفوز.
   ========================================================= */
(() => {
  'use strict';
  const L = window.FZ_LAB; if (!L) return;
  const F = window.FZ, GM = window.FZ_GAMES, { $, $$, esc, ar, plus, rng, FX, shuffle } = F;
  const H = (s, i, j) => { let h = (s ^ 0x9e37) >>> 0; [i + 7, j + 3, i * 31 + j].forEach((x) => { h = Math.imul(h ^ x, 0x01000193) >>> 0; h ^= h >>> 13; }); return (h >>> 0) % 46656; };
  const KO = 4, TOP = 12, SLIP = 1500; // فرق ٤ شدّات لكل عضو يحسمها، و١٢ صحًا توصل العلم

  // ---------- الوحدات: فريقان ← حبل، وغير ذلك ← تسلّق ----------
  function units(c, split) {
    const on = Object.keys(c.P).filter((p) => c.P[p].on !== false).sort((a, b) => (c.P[a].j || 0) - (c.P[b].j || 0)), I = L.ind(c);
    if (I && split && on.length >= 4) return ['أ', 'ب'].map((n, i) => ({ k: 's' + i, n: i ? 'اليسار' : 'اليمين', c: ['#FF8A5B', '#3ED0DE'][i], m: on.filter((p, j) => j % 2 === i) }));
    if (I) return on.map((p) => ({ k: p, n: c.P[p].n, c: L.col(c, p), m: [p] }));
    return Object.keys(c.T).sort().map((t) => ({ k: t, n: c.T[t].n, c: c.T[t].c, m: on.filter((p) => String(c.P[p].t) === t) })).filter((u) => u.m.length);
  }
  const avg = (u, V) => (u.m.length ? u.m.reduce((s, p) => s + (V[p] || 0), 0) / u.m.length : 0);
  // النقاط من المواقع: v قيمة كل وحدة
  function points(us, val, ko) {
    const pts = {};
    if (us.length === 2) {
      const x = Math.max(-1, Math.min(1, (val[us[0].k] - val[us[1].k]) / ko));
      if (Math.abs(x) < 0.04) us.forEach((u) => { pts[u.k] = 70; });
      else { const w = x > 0 ? 0 : 1; pts[us[w].k] = 100; pts[us[1 - w].k] = Math.round((60 * (1 - Math.abs(x))) / 5) * 5; }
      return { pts, x };
    }
    const top = Math.max(0.01, ...us.map((u) => val[u.k]));
    us.forEach((u) => { pts[u.k] = val[u.k] >= top ? 100 : Math.max(0, Math.round((80 * val[u.k]) / top / 5) * 5); });
    if (top <= 0.01) us.forEach((u) => { pts[u.k] = 0; });
    return { pts, x: 0 };
  }

  // ---------- المشهد ----------
  const puller = (c, p) => `<span class="hb-p" data-p="${p}" style="--tc:${L.col(c, p)}">${window.FZ_CAST.of(p, 1)}</span>`;
  function scene(c, us) {
    if (us.length === 2) return `<div class="hb tug" style="--x:0"><div class="hb-names"><b style="--tc:${us[0].c}">${esc(us[0].n)}</b><b style="--tc:${us[1].c}">${esc(us[1].n)}</b></div>
      <div class="hb-field"><i class="hb-line a"></i><i class="hb-line m"></i><i class="hb-line b"></i><div class="hb-rope"><i class="knot"></i><div class="side r" style="--tc:${us[0].c}">${us[0].m.map((p) => puller(c, p)).join('')}</div><div class="side l" style="--tc:${us[1].c}">${us[1].m.map((p) => puller(c, p)).join('')}</div></div></div></div>`;
    return `<div class="hb climb n${Math.min(12, us.length)}">${us.map((u) => `<div class="hb-col" data-k="${u.k}" style="--tc:${u.c};--h:0"><i class="flag"></i><i class="rp"></i><div class="who">${u.m.slice(0, 3).map((p) => puller(c, p)).join('')}</div><b>${esc(u.n)}</b></div>`).join('')}</div>`;
  }
  function paint(root, us, val, ko, top) {
    if (us.length === 2) { const x = Math.max(-1, Math.min(1, (val[us[0].k] - val[us[1].k]) / ko)); $('.tug', root).style.setProperty('--x', x.toFixed(3)); return Math.abs(x) >= 1; }
    let end = false; us.forEach((u) => { const h = Math.min(1, val[u.k] / top), e = $(`.hb-col[data-k="${u.k}"]`, root); if (e) e.style.setProperty('--h', h.toFixed(3)); if (h >= 1) end = true; });
    return end;
  }
  const kick = (root, p, cl) => { const e = $(`.hb-p[data-p="${p}"]`, root); if (!e) return; e.classList.remove('pull', 'slip'); void e.offsetWidth; e.classList.add(cl); setTimeout(() => e.classList.remove(cl), 420); };
  const finish = () => { const nb = document.getElementById('nextBtn'); if (nb && !nb.disabled) nb.click(); };
  function reveal(el, c, us, val, ko, top, txt) {
    const { pts, x } = points(us, val, ko), sorted = us.slice().sort((a, b) => pts[b.k] - pts[a.k]), w = sorted[0];
    el.innerHTML = `<div class="hbw rev">${scene(c, us)}<p class="hb-say"></p><div class="hb-res"></div></div>`; const root = $('.hbw', el), alive = () => root.isConnected;
    (async () => {
      await L.wait(150); paint(root, us, val, ko, top); await L.wait(700); if (!alive()) return;
      const tie = us.length === 2 && Math.abs(x) < 0.04;
      $('.hb-say', root).innerHTML = tie ? 'راس براس! الحبل ما تحرّك' : pts[w.k] ? `<span style="color:${w.c}">${esc(w.n)}</span> ${us.length === 2 ? (Math.abs(x) >= 1 ? 'سحبوهم كلهم!' : 'شدّوها!') : 'أول من وصل!'}` : 'محد شد!';
      $$('.side', root).forEach((s, i) => { if (!tie && us.length === 2) s.classList.add((x > 0) === (i === 0) ? 'win' : 'lose'); });
      FX.play('stamp', 0.8); if (pts[w.k]) { FX.clap(5); L.party(100); }
      await L.wait(500);
      $('.hb-res', root).innerHTML = txt(sorted, pts); await L.wait(900); if (alive() && c.done) c.done();
    })();
  }

  // =========================================================
  // النموذج الأول: أسئلة خاطفة
  // =========================================================
  const okQ = (x) => x[3].length <= 38 && x[4].every((o) => String(o).length <= 15) && x[2] < 2;
  function questions(quiz, r, n) {
    const out = [], Q = window.AtharQuiz, set = quiz && quiz.cats ? { cats: quiz.cats, levels: [0, 1] } : { levels: [0, 1] };
    for (let i = 0; i < n; i++) {
      const q = Q && Q.next(set, { filter: okQ }) || (Q && Q.next({ levels: [0, 1] }, { filter: okQ }));
      if (q) { const bad = shuffle(q.opts.filter((o, j) => j !== q.correct))[0], a = r() < 0.5; out.push({ q: q.q, o: a ? [q.answer, bad] : [bad, q.answer], k: a ? 0 : 1 }); } else {
        const a = r.int(3, 12), b = r.int(3, 12), s = a + b, z = s + r.pick([-2, -1, 1, 2, 10]), f = r() < 0.5; out.push({ q: `${ar(a)} + ${ar(b)} = ؟`, o: f ? [ar(s), ar(z)] : [ar(z), ar(s)], k: f ? 0 : 1 });
      }
    }
    return out;
  }
  const parse = (sg) => { const V = {}, W = {}; Object.keys(sg || {}).forEach((p) => { const [a, b] = String(sg[p].v).split('.').map(Number); V[p] = a || 0; W[p] = b || 0; }); return { V, W }; };
  const valsQ = (us, V) => Object.fromEntries(us.map((u) => [u.k, avg(u, V)]));
  const resQ = (c, R) => (s, pts) => L.rank(c, Object.keys(R.V).map((p) => ({ pid: p, pts: R.pp[p] || 0, n: R.V[p], w: R.W[p] })).sort((a, b) => b.n - a.n).slice(0, 8), (x) => `<i class="g">${ar(x.n)}</i><i class="b">${ar(x.w)}</i>`);
  const upp = (us, pts) => { const pp = {}; us.forEach((u) => u.m.forEach((p) => { pp[p] = pts[u.k]; })); return pp; };

  L.reg('habl', {
    name: 'شد الحبل', ico: '🪢', live: true, label: 'الكل يشد سوا', rounds: 2, time: 40,
    idea: 'كل جواب صح يشد الحبل لفريقك',
    how: 'أسئلة خاطفة بخيارين على كل جوال، وكلكم تجاوبون في نفس الوقت. الصح يشد الحبل لفريقك، والغلط يزلقك ثانية ونصف. اللي يسحب الثاني كله يكسب على طول، وإلا فالأقرب لخطه. وفي الفردي كل واحد يتسلق حبله.',
    make(c) { const q = questions(c.quiz, rng(c.seed), 18), s = c.seed % 99991; return { d: { s, q: q.map((x, i) => [x.q, x.o[0], x.o[1], H(s, i, x.k)]) }, k: { a: q.map((x) => x.k) } }; },
    async score(c) { const R = parse(await L.readLive()), us = units(c), { pts } = points(us, valsQ(us, R.V), KO); const pp = upp(us, pts); return { pp, rev: { V: R.V, W: R.W, pp0: pp } }; },
    host(el, c) {
      const us = units(c); el.innerHTML = `<div class="hbw">${scene(c, us)}<p class="hb-say">شدّوا! كل صح يسحب</p></div>`;
      const root = $('.hbw', el), old = {}; let over = false;
      L.watch(root, 'sg', (sg) => {
        const { V, W } = parse(sg);
        Object.keys(V).forEach((p) => { const o = old[p] || [0, 0]; if (V[p] > o[0]) { kick(root, p, 'pull'); FX.tick(0.16); } if (W[p] > o[1]) kick(root, p, 'slip'); old[p] = [V[p], W[p]]; });
        if (paint(root, us, valsQ(us, V), KO, TOP) && !over) { over = true; FX.clap(4); setTimeout(finish, 350); }
      });
    },
    reveal(el, c) { const us = units(c), R = { V: c.rev.V || {}, W: c.rev.W || {}, pp: c.pp }; reveal(el, c, us, valsQ(us, R.V), KO, TOP, resQ(c, R)); },
    phone(el, c) {
      const st = L.mem(c.r, { i: 0, ok: 0, no: 0, till: 0 }), Q = c.d.q, off = [...c.me.pid].reduce((a, x) => a + x.charCodeAt(0), 0) % Q.length;
      el.innerHTML = '<div class="hb-ph lb-solo"><div class="hb-mini"><i></i></div><div class="hb-q"></div></div>'; const box = $('.hb-q', el);
      const draw = () => {
        const n = (st.i + off) % Q.length, q = Q[n];
        box.innerHTML = `<div class="q-big">${esc(q[0])}</div><div class="hb-two">${[0, 1].map((j) => `<button type="button" class="hb-o tactile" data-bot data-j="${j}" data-n="${n}"><b>${esc(q[1 + j])}</b></button>`).join('')}</div><p class="hb-n"><i class="g">${ar(st.ok)}</i><i class="b">${ar(st.no)}</i></p>`;
        $$('.hb-o', box).forEach((b) => b.addEventListener('pointerdown', (e) => {
          e.preventDefault(); if (L.elapsed(c) < 0 || Date.now() < st.till || c.left() < 0.6 || box.dataset.busy) return;
          const ok = H(c.d.s, n, +b.dataset.j) === q[3]; box.dataset.busy = '1'; b.classList.add(ok ? 'ok' : 'no'); st.i++;
          if (ok) { st.ok++; F.vibrate(25); FX.pop(520 + (st.ok % 6) * 60); } else { st.no++; st.till = Date.now() + SLIP; F.vibrate([40, 30, 40]); FX.wrong(); box.classList.add('slip'); }
          L.push(c.r, `${st.ok}.${st.no}`);
          setTimeout(() => { delete box.dataset.busy; box.classList.remove('slip'); if (box.isConnected) draw(); }, ok ? 260 : SLIP);
        }));
      };
      draw();
      // الحبل المصغّر: يعرف اللاعب وضع فريقه وعيونه على السؤال
      const Net = window.FazaaNet, us = units({ P: c.P, T: c.T, ind: c.me.ind }); let stop = Net.watch(`${L.room()}/sg/${c.r}`, (sg) => {
        const m = $('.hb-mini', el); if (!m) { if (stop) stop(); return; }
        const v = valsQ(us, parse(sg).V), my = us.find((u) => u.m.includes(c.me.pid)); if (!my) return;
        const best = Math.max(...us.filter((u) => u !== my).map((u) => v[u.k]), 0), x = us.length === 2 ? Math.max(-1, Math.min(1, (v[my.k] - best) / KO)) : Math.min(1, v[my.k] / TOP) * 2 - 1;
        m.style.setProperty('--x', x.toFixed(3)); m.style.setProperty('--tc', my.c);
      });
    },
    phoneRev(el, c) { mineRev(el, c, units(c), (us) => valsQ(us, c.rev.V || {}), KO, (p) => `${ar((c.rev.V || {})[p] || 0)} صح · ${ar((c.rev.W || {})[p] || 0)} غلط`); }
  });
  function mineRev(el, c, us, vals, ko, line) {
    const me = c.me.pid, my = us.find((u) => u.m.includes(me)), { pts } = points(us, vals(us), ko), top = Math.max(...us.map((u) => pts[u.k])), win = my && pts[my.k] === top && top > 0;
    el.innerHTML = '<div class="kr-me"><p class="lb-look">عيونك على الشاشة…</p></div>'; const box = $('.kr-me', el);
    (async () => {
      await L.wait(900); if (!box.isConnected) return;
      box.innerHTML = L.myLine(win ? 'ok' : 'no', win ? (us.length === 2 ? 'الحبل لكم!' : 'أول واحد!') : us.length === 2 ? 'سحبوكم!' : 'ما وصلت العلم', line(me)); if (win) { FX.right(); L.party(60); } else FX.wrong();
      await L.wait(900); if (box.isConnected && c.done) c.done();
    })();
  }

  // =========================================================
  // النموذج الثاني: «هوب» (الشدّة الجماعية)
  // =========================================================
  const WIN = 200, REST = 750, KOH = 7, TOPH = 16;
  // قوة الشدّات: نجمع ضغطات الفريق المتقاربة، والقوة نسبة من شد معًا مرفوعة ١٫٥
  function heaves(u, sg) {
    const P = []; u.m.forEach((p) => String((sg[p] || {}).v || '').split(',').filter(Boolean).forEach((x) => P.push([parseInt(x, 36) * 10, p])));
    P.sort((a, b) => a[0] - b[0]); let sum = 0, best = 0, n = 0, i = 0;
    while (i < P.length) { const t0 = P[i][0], who = new Set(); while (i < P.length && P[i][0] - t0 <= WIN) { who.add(P[i][1]); i++; } const k = who.size / u.m.length, s = u.m.length === 1 ? 0.62 : Math.pow(k, 1.5); sum += s; n++; if (who.size === u.m.length && u.m.length > 1) best++; }
    return { sum, best, n };
  }
  // آخر ٧ ضغطات لا تكفي للمجموع: المقدّم يجمع كل ما مر عليه
  let bag = {};
  const merge = (r, sg) => { Object.keys(sg).forEach((p) => { const s = bag[p] = bag[p] || new Set(); String(sg[p].v).split(',').forEach((x) => x && s.add(x)); }); return Object.fromEntries(Object.keys(bag).map((p) => [p, { v: [...bag[p]].join(',') }])); };
  const valsH = (us, sg) => { const v = {}, b = {}; us.forEach((u) => { const h = heaves(u, sg); v[u.k] = h.sum; b[u.k] = h.best; }); return { v, b }; };

  L.reg('hob', {
    name: 'هوب!', ico: '💪', live: true, label: 'الكل يشد سوا', rounds: 2, time: 24,
    idea: 'اضغطوا مع بعض في نفس اللحظة: هوب!',
    how: 'كل فريق يشد الحبل من جوالاته: إذا ضغطتوا كلكم في نفس اللحظة صارت الشدّة قوية، وإذا كل واحد ضغط لحاله ضاعت. عدّوا بصوت واحد: هوب! هوب!',
    make() { bag = {}; return { d: { h: 1 }, k: {} }; },
    async score(c) { const us = units(c, true), sg = merge(0, await L.readLive()), { v, b } = valsH(us, sg), { pts } = points(us, v, KOH); return { pp: upp(us, pts), rev: { v, b } }; },
    host(el, c) {
      const us = units(c, true); el.innerHTML = `<div class="hbw hob">${scene(c, us)}<p class="hb-say">بصوت واحد: هوب!</p><div class="hb-hops">${us.map((u) => `<b data-k="${u.k}" style="--tc:${u.c}"></b>`).join('')}</div></div>`;
      const root = $('.hbw', el), cnt = {}, bst = {}; let over = false;
      L.watch(root, 'sg', (sg) => {
        us.forEach((u) => u.m.forEach((p) => { const n = String((sg[p] || {}).v || '').split(',').pop(); if (n && cnt[p] !== n) { cnt[p] = n; kick(root, p, 'pull'); } }));
        const all = merge(0, sg), { v, b } = valsH(us, all);
        us.forEach((u) => { if (b[u.k] > (bst[u.k] || 0)) { const e = $(`.hb-hops b[data-k="${u.k}"]`, root); e.textContent = 'هوب!'; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); FX.play('hit', 0.5, 0.9); } bst[u.k] = b[u.k]; });
        if (paint(root, us, v, KOH, TOPH) && !over) { over = true; FX.clap(4); setTimeout(finish, 350); }
      });
    },
    reveal(el, c) { const us = units(c, true); reveal(el, c, us, c.rev.v || {}, KOH, TOPH, (s, pts) => `<div class="team-res">${s.map((u) => `<span class="tres ok" style="--tc:${u.c}">${esc(u.n)} <b>${ar((c.rev.b || {})[u.k] || 0)}</b><em>شدّة كاملة</em></span>`).join('')}</div>`); },
    phone(el, c) {
      const st = L.mem(c.r, { t: [], till: 0 });
      el.innerHTML = '<div class="hb-ph lb-solo"><button type="button" class="tr-btn hop" data-bot><b>هوب!</b></button><p class="lb-look">اضغطوا كلكم في نفس اللحظة</p></div>'; const b = $('.tr-btn', el);
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault(); const ms = L.elapsed(c); if (ms < 0 || Date.now() < st.till || c.left() < 0.4) return;
        st.till = Date.now() + REST; st.t.push(Math.round(ms / 10).toString(36)); b.classList.remove('hit', 'rest'); void b.offsetWidth; b.classList.add('hit', 'rest'); F.vibrate(35); FX.tick(0.3);
        L.push(c.r, st.t.slice(-7).join(','));
      });
    },
    phoneRev(el, c) { const us = units(c, true); mineRev(el, c, us, () => c.rev.v || {}, KOH, () => { const u = us.find((x) => x.m.includes(c.me.pid)); return u ? `${ar((c.rev.b || {})[u.k] || 0)} شدّة كاملة مع بعض` : ''; }); }
  });
})();
