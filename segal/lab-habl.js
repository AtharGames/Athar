/* =========================================================
   سِجَال | فقرة «شد الحبل»: جولة بالعقل وجولة بالقوة
     العقل (q): أسئلة خاطفة بخيارين على كل جوال، وكل صح يشد الحبل، والغلط يزلقك ثانية ونصف.
     القوة (h): بلا أسئلة، زر واحد «هوب!»: كل ما ضغط الفريق في اللحظة نفسها صارت الشدّة أقوى.
   فريقان (أو اثنان في الفردي): حبل واحد. أكثر من ذلك: كلٌّ يتسلق حبله والأول للعلم يفوز.
   في الفردي بأربعة فأكثر تنقسم الساحة نصفين في جولة القوة. ومن كان وحده في جهته يلعب أسئلة بدل «هوب».
   ========================================================= */
(() => {
  'use strict';
  const L = window.FZ_LAB; if (!L) return;
  const F = window.FZ, { $, $$, esc, ar, rng, FX, shuffle } = F;
  // تمويه الجواب الصحيح في البيانات العامة: الجوال يعرف صحة ما ضغطه فقط
  const H = (s, i, j) => { let h = (s ^ 0x9e37) >>> 0; [i + 7, j + 3, i * 31 + j].forEach((x) => { h = Math.imul(h ^ x, 0x01000193) >>> 0; h ^= h >>> 13; }); return (h >>> 0) % 46656; };
  const TOP = { q: 12, h: 15 }, SLIP = 1500, REST = 750;
  // مسافة الحسم حسب حجم الفريق (بالمحاكاة: صدارة تنقلب مرتين أو ثلاثًا، والقاضية في نحو نصف الجولات)
  const koOf = (m, us) => (m === 'h' ? 3.5 : 3.2 / Math.pow(Math.max(1, ...us.map((u) => u.m.length)), 0.35));

  // ---------- الوحدات ----------
  function units(c, m) {
    const on = Object.keys(c.P).filter((p) => c.P[p].on !== false).sort((a, b) => (c.P[a].j || 0) - (c.P[b].j || 0) || (a < b ? -1 : 1)), I = L.ind(c);
    if (I && m === 'h') return ['اليمين', 'اليسار'].map((n, i) => ({ k: 's' + i, n, c: ['#FF8A5B', '#3ED0DE'][i], m: on.filter((p, j) => j % 2 === i) }));
    if (I) return on.map((p) => ({ k: p, n: c.P[p].n, c: L.col(c, p), m: [p] }));
    return Object.keys(c.T).sort().map((t) => ({ k: t, n: c.T[t].n, c: c.T[t].c, m: on.filter((p) => String(c.P[p].t) === t) })).filter((u) => u.m.length);
  }
  const pos = (us, v, ko) => Math.max(-1, Math.min(1, (v[us[0].k] - v[us[1].k]) / ko));
  function points(us, v, m) {
    const pts = {}, ko = koOf(m, us);
    if (us.length === 2) {
      const x = pos(us, v, ko);
      if (Math.abs(x) < 0.05) us.forEach((u) => { pts[u.k] = v[u.k] ? 70 : 0; });
      else { const w = x > 0 ? 0 : 1; pts[us[w].k] = 100; pts[us[1 - w].k] = Math.round((60 * (1 - Math.abs(x))) / 5) * 5; }
      return { pts, x };
    }
    const top = Math.max(0, ...us.map((u) => v[u.k])); us.forEach((u) => { pts[u.k] = !top ? 0 : v[u.k] >= top ? 100 : Math.round((80 * v[u.k]) / top / 5) * 5; });
    return { pts, x: 0 };
  }

  // ---------- قراءة القناة الحية ----------
  // الأسئلة: «صح.غلط». هوب: آخر أوقات الضغط بالعُشر من الثانية المئوية، والمقدّم يجمع كل ما مر عليه
  const readQ = (sg) => { const V = {}, W = {}; Object.keys(sg || {}).forEach((p) => { const [a, b] = String(sg[p].v).split('.').map(Number); V[p] = a || 0; W[p] = b || 0; }); return { V, W }; };
  const valQ = (us, V) => Object.fromEntries(us.map((u) => [u.k, u.m.reduce((s, p) => s + (V[p] || 0), 0) / u.m.length]));
  let bag = {};
  const pour = (sg) => { Object.keys(sg).forEach((p) => { const s = bag[p] = bag[p] || new Set(); String(sg[p].v).split(',').forEach((x) => x && s.add(parseInt(x, 36) * 10)); }); return bag; };
  const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
  const group = (P, win) => { const out = []; let i = 0; while (i < P.length) { const t0 = P[i][0], g = {}; while (i < P.length && P[i][0] - t0 <= win) { if (!(P[i][1] in g)) g[P[i][1]] = P[i][0]; i++; } out.push(g); } return out; };
  // شدّات الفريق: نزيل فرق ساعة كل جوال أولًا (انحرافه الثابت عن فريقه)، ثم نجمع الضغطات المتقاربة
  function heaves(u, B) {
    const n = u.m.length, raw = []; u.m.forEach((p) => (B[p] ? [...B[p]] : []).forEach((t) => raw.push([t, p]))); raw.sort((a, b) => a[0] - b[0]);
    const dev = {}; group(raw, 420).forEach((g) => { const ts = Object.values(g); if (ts.length < 2) return; const c = med(ts); Object.keys(g).forEach((p) => (dev[p] = dev[p] || []).push(g[p] - c)); });
    const P = raw.map(([t, p]) => [t - ((dev[p] || []).length > 2 ? Math.max(-150, Math.min(150, med(dev[p]))) : 0), p]).sort((a, b) => a[0] - b[0]);
    let sum = 0, full = 0; const gs = group(P, 200 + Math.max(0, n - 3) * 25); gs.forEach((g) => { const k = Object.keys(g).length; sum += Math.pow(k / n, 1.5); if (k === n) full++; });
    return { sum, full, n: gs.length };
  }
  const valH = (us, B) => { const v = {}, f = {}; us.forEach((u) => { const h = heaves(u, B); v[u.k] = h.sum; f[u.k] = h.full; }); return { v, f }; };

  // ---------- الأسئلة القصيرة من البنوك ----------
  const okQ = (x) => x[3].length <= 36 && x[4].every((o) => String(o).length <= 14) && x[2] < 2;
  function questions(quiz, r, n) {
    const out = [], Q = window.AtharQuiz, set = { cats: quiz && quiz.cats, levels: [0, 1] };
    for (let i = 0; i < n; i++) {
      const q = Q && (Q.next(set, { filter: okQ }) || Q.next({ levels: [0, 1] }, { filter: okQ })), f = r() < 0.5;
      if (q) { const bad = shuffle(q.opts.filter((o, j) => j !== q.correct))[0]; out.push({ q: q.q, o: f ? [q.answer, bad] : [bad, q.answer], k: f ? 0 : 1 }); } else {
        const a = r.int(3, 12), b = r.int(3, 12), z = a + b + r.pick([-2, -1, 1, 2, 10]); out.push({ q: `${ar(a)} + ${ar(b)} = ؟`, o: f ? [ar(a + b), ar(z)] : [ar(z), ar(a + b)], k: f ? 0 : 1 }); // البنك غير متاح
      }
    }
    return out;
  }

  // ---------- المشهد ----------
  const man = (c, p) => `<span class="hb-p" data-p="${p}" style="--tc:${L.col(c, p)}">${window.FZ_CAST.of(p, 1)}</span>`;
  function scene(c, us) {
    if (us.length === 2) return `<div class="hb tug" style="--x:0"><div class="hb-names"><b style="--tc:${us[0].c}">${esc(us[0].n)}</b><b style="--tc:${us[1].c}">${esc(us[1].n)}</b></div>
      <div class="hb-field"><i class="hb-line a"></i><i class="hb-line m"></i><i class="hb-line b"></i><div class="hb-rope"><i class="knot"></i><div class="side r">${us[0].m.map((p) => man(c, p)).join('')}</div><div class="side l">${us[1].m.map((p) => man(c, p)).join('')}</div></div>${us.map((u, i) => `<b class="hb-hop ${i ? 'l' : 'r'}" data-k="${u.k}" style="--tc:${u.c}">هوب!</b>`).join('')}</div></div>`;
    return `<div class="hb climb n${Math.min(12, us.length)}">${us.map((u) => `<div class="hb-col" data-k="${u.k}" style="--tc:${u.c};--h:0"><i class="flag"></i><i class="rp"></i><div class="who">${u.m.slice(0, 3).map((p) => man(c, p)).join('')}</div><b>${esc(u.n)}</b></div>`).join('')}</div>`;
  }
  function paint(root, us, v, m) {
    if (us.length === 2) { const x = pos(us, v, koOf(m, us)); $('.tug', root).style.setProperty('--x', x.toFixed(3)); return Math.abs(x) >= 1; }
    let end = false; us.forEach((u) => { const h = Math.min(1, v[u.k] / TOP[m]), e = $(`.hb-col[data-k="${u.k}"]`, root); if (e) e.style.setProperty('--h', h.toFixed(3)); if (h >= 1) end = true; }); return end;
  }
  const kick = (root, p, cl) => { const e = $(`.hb-p[data-p="${p}"]`, root); if (!e) return; e.classList.remove('pull', 'slip'); void e.offsetWidth; e.classList.add(cl); setTimeout(() => e.classList.remove(cl), 420); };

  L.reg('habl', {
    name: 'شد الحبل', ico: '🪢', live: true, label: 'الكل يشد سوا', rounds: 2, time: 40,
    idea: 'جولة بالعقل وجولة بالقوة: هوب!',
    how: 'جولة بالعقل: أسئلة خاطفة على كل جوال، وكل جواب صح يشد الحبل والغلط يزلقك. وجولة بالقوة: اضغطوا كلكم في نفس اللحظة، وكل ما كنتم مع بعض صارت الشدّة أقوى. هوب!',
    make(c) {
      const sides = L.sides(), m = c.last && c.rounds > 1 && sides.length > 1 && sides.every((n) => n > 1) ? 'h' : 'q'; bag = {};
      this.time = m === 'h' ? 24 : 40; if (m === 'h') return { d: { m }, k: {} };
      const q = questions(c.quiz, rng(c.seed), 16), s = c.seed % 99991; return { d: { m, s, q: q.map((x, i) => [x.q, x.o[0], x.o[1], H(s, i, x.k)]) }, k: { a: q.map((x) => x.k) } };
    },
    async score(c) {
      const m = c.d.m, us = units(c, m), sg = await L.readLive(), rev = {}; let v;
      if (m === 'h') { const h = valH(us, pour(sg)); v = h.v; rev.f = h.f; } else { const R = readQ(sg); v = valQ(us, R.V); rev.V = R.V; rev.W = R.W; }
      const { pts } = points(us, v, m), pp = {}; us.forEach((u) => u.m.forEach((p) => { pp[p] = pts[u.k]; })); rev.v = v; return { pp, rev };
    },
    host(el, c) {
      const m = c.d.m, us = units(c, m), old = {}, full = {}; let over = false;
      el.innerHTML = `<div class="hbw ${m}">${scene(c, us)}<p class="hb-say">${m === 'h' ? 'بصوت واحد: هوب! هوب!' : 'كل جواب صح… شدّة!'}</p></div>`; const root = $('.hbw', el);
      L.watch(root, 'sg', (sg) => {
        let v; if (m === 'h') {
          us.forEach((u) => u.m.forEach((p) => { const n = String((sg[p] || {}).v || '').split(',').pop(); if (n && old[p] !== n) { old[p] = n; kick(root, p, 'pull'); } }));
          const h = valH(us, pour(sg)); v = h.v;
          us.forEach((u) => { if (h.f[u.k] > (full[u.k] || 0)) { const e = $(`.hb-hop[data-k="${u.k}"]`, root); if (e) { e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); } FX.play('hit', 0.45, 0.9); } full[u.k] = h.f[u.k]; });
        } else {
          const R = readQ(sg); v = valQ(us, R.V);
          Object.keys(R.V).forEach((p) => { const o = old[p] || [0, 0]; if (R.V[p] > o[0]) { kick(root, p, 'pull'); FX.tick(0.16); } if (R.W[p] > o[1]) kick(root, p, 'slip'); old[p] = [R.V[p], R.W[p]]; });
        }
        if (paint(root, us, v, m) && !over) { over = true; FX.clap(4); setTimeout(L.endNow, 350); }
      });
    },
    reveal(el, c) {
      const m = c.d.m, us = units(c, m), v = c.rev.v || {}, { pts, x } = points(us, v, m), w = us.slice().sort((a, b) => pts[b.k] - pts[a.k])[0], tie = us.length === 2 && Math.abs(x) < 0.05;
      el.innerHTML = `<div class="hbw rev">${scene(c, us)}<p class="hb-say"></p><div class="hb-res"></div></div>`; const root = $('.hbw', el), alive = () => root.isConnected;
      (async () => {
        await L.wait(120); paint(root, us, v, m); await L.wait(650); if (!alive()) return;
        $('.hb-say', root).innerHTML = !w || !pts[w.k] ? 'محد شد!' : tie ? 'راس براس! الحبل ما تحرّك' : `<span style="color:${w.c}">${esc(w.n)}</span> ${us.length > 2 ? (us.filter((u) => pts[u.k] === 100).length > 1 ? 'ومعه غيره في الصدارة!' : v[w.k] >= TOP[m] ? 'وصل العلم!' : 'أعلى واحد!') : Math.abs(x) >= 1 ? 'سحبوهم كلهم!' : 'شدّوها!'}`;
        if (!tie && us.length === 2) $$('.side', root).forEach((s, i) => s.classList.add((x > 0) === (i === 0) ? 'win' : 'lose'));
        FX.play('stamp', 0.8); if (w && pts[w.k]) { FX.clap(5); L.party(100); } await L.wait(450);
        const V = c.rev.V || {}, best = Object.keys(V).sort((a, b) => V[b] - V[a])[0];
        $('.hb-res', root).innerHTML = m === 'h' ? us.map((u) => `<span class="tres ok" style="--tc:${u.c}">${esc(u.n)} <b>${ar((c.rev.f || {})[u.k] || 0)}</b><em>شدّة كاملة</em></span>`).join('') : best && V[best] ? `<span class="tres ok" style="--tc:${L.col(c, best)}">أقوى شدّاد: ${L.nm(c, best)} <b>${ar(V[best])}</b><em>جواب صح</em></span>` : '';
        await L.wait(900); if (alive() && c.done) c.done();
      })();
    },
    phone(el, c) { (c.d.m === 'h' ? phoneH : phoneQ)(el, c); },
    phoneRev(el, c) {
      const m = c.d.m, us = units(c, m), me = c.me.pid, my = us.find((u) => u.m.includes(me)), { pts } = points(us, c.rev.v || {}, m), top = Math.max(0, ...us.map((u) => pts[u.k])), win = my && top > 0 && pts[my.k] === top;
      el.innerHTML = '<div class="kr-me"><p class="lb-look">عيونك على الشاشة…</p></div>'; const box = $('.kr-me', el);
      (async () => {
        await L.wait(900); if (!box.isConnected) return;
        box.innerHTML = L.myLine(win ? 'ok' : 'no', win ? (us.length === 2 ? 'الحبل لكم!' : 'أعلى واحد!') : us.length === 2 ? 'سحبوكم!' : 'ما وصلت العلم', m === 'h' ? `${ar((c.rev.f || {})[(my || {}).k] || 0)} شدّة كاملة مع بعض` : `${ar((c.rev.V || {})[me] || 0)} صح · ${ar((c.rev.W || {})[me] || 0)} غلط`);
        if (win) { FX.right(); L.party(60); } else FX.wrong(); await L.wait(900); if (box.isConnected && c.done) c.done();
      })();
    }
  });

  // ---------- الجوال: جولة العقل ----------
  function phoneQ(el, c) {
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
    const us = units({ P: c.P, T: c.T, ind: c.me.ind }, 'q'), my = us.find((u) => u.m.includes(c.me.pid)); let stop = null;
    stop = window.FazaaNet.watch(`${L.room()}/sg/${c.r}`, (sg) => {
      const m = $('.hb-mini', el); if (!m) { if (stop) stop(); return; } if (!my) return;
      const v = valQ(us, readQ(sg).V), best = Math.max(0, ...us.filter((u) => u !== my).map((u) => v[u.k])), x = us.length === 2 ? Math.max(-1, Math.min(1, (v[my.k] - best) / koOf('q', us))) : Math.min(1, v[my.k] / TOP.q) * 2 - 1;
      m.style.setProperty('--x', x.toFixed(3)); m.style.setProperty('--tc', my.c);
    });
  }
  // ---------- الجوال: جولة القوة ----------
  function phoneH(el, c) {
    const st = L.mem(c.r, { t: [], till: 0 }), my = units({ P: c.P, T: c.T, ind: c.me.ind }, 'h').find((u) => u.m.includes(c.me.pid));
    el.innerHTML = `<div class="hb-ph lb-solo"><p class="hb-team" style="--tc:${my ? my.c : '#888'}">أنت مع ${esc(my ? my.n : '')}</p><button type="button" class="tr-btn hop" data-bot><b>هوب!</b></button><p class="lb-look">عدّوا بصوت واحد واضغطوا مع بعض</p></div>`; const b = $('.tr-btn', el);
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault(); const ms = L.elapsed(c); if (ms < 0 || Date.now() < st.till || c.left() < 0.4) return;
      st.till = Date.now() + REST; st.t.push(Math.round(ms / 10).toString(36)); b.classList.remove('hit', 'rest'); void b.offsetWidth; b.classList.add('hit', 'rest'); F.vibrate(35); FX.tick(0.3);
      L.push(c.r, st.t.slice(-7).join(','));
    });
  }
})();
