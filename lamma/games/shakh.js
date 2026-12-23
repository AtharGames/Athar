/* =========================================================
   شخبطة | معرض لوحات فيه لوحة مزيّفة
   لوحة وحدة مشتركة حيّة: خط واحد متصل لكل لاعب في دوره خلال ١٥ ثانية، لفّتان. المزيف يرى الفئة ولا يبدأ أبدًا
   الحركة المميزة: ختم «مزيّفة» ينزل على اللوحة، وقبله تُعاد خطًا خطًا باسم صاحب كل خط
   ========================================================= */
(() => {
  'use strict';
  const U = window.LUI, D = window.LammaDraw, { $, $$, ar, esc, plus, pick, sleep, snd, av, M, K, C } = U;
  const SIZES = [9, 17, 30], NAMES = ['رفيع', 'وسط', 'عريض'];

  const DOODLE = ['M46 120c20-60 70-70 92-20s-60 60-50 10 70-60 96-20', 'M60 60c30 24 20 60 60 40s10-60 50-46', 'M40 90c40 40 120 40 170-10'];
  const hero = () => `<div class="gal"><div class="frame hang"><svg viewBox="0 0 250 160" aria-hidden="true"><path d="${DOODLE[0]}" stroke="#1FA3AE"/><path d="${DOODLE[1]}" stroke="#F08A2C"/><path d="${DOODLE[2]}" stroke="#E2679B"/></svg><span class="seal">مزيّفة</span></div><h1>شخبطة</h1></div>`;
  const cover = (room) => `<div class="cloth" data-o="0"><div class="frame"><div class="room">${room}</div></div><div class="drape"><svg viewBox="0 0 300 380" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h300v340q-25 34-50 6t-50 6-50 0-50 0-50-6-50-6z" fill="#7A1F2B"/><path d="M40 0q14 170-6 344M96 0q-12 170 8 350M152 0q12 180-4 352M208 0q-12 170 8 350M262 0q10 170-8 344" stroke="#5B1420" stroke-width="9" fill="none"/><path d="M0 0h300v20H0z" fill="#D9A441"/></svg></div></div>`;
  const T = {
    card: (s) => (s.role === 'in' ? `<div><small>ارسموا</small><b>${esc(s.t)}</b><small>لمّح بخطك… ولا توضّحها له</small></div>` : `<div><small>الفئة: ${esc(s.cat)}</small><b>أنت المزيّف</b><small>كمّل على خطوطهم كأنك تعرف</small></div>`),
    cover, voteQ: 'مين الرسّام المزيّف؟', guessMine: 'فرصتك الأخيرة: وش كنا نرسم؟', guessOther: (F) => `${esc(F.n)} يحاول يعرف وش رسمتوا…`, wordLead: 'اللوحة كانت', gone: (n) => `${n} طلع… وكان هو المزيّف!`,
    line: { gok: (F, p) => `${esc(F.n)} عرفها وهو مزيّف! ${plus(p.g)}`, gno: () => pick(['لا… مو هذي اللوحة', 'أفا! الجواب غلط']), esc: (F, p) => `${esc(F.n)} مرّت لوحته ${plus(p.e)}` },
    guessTop: true, voteTop: () => '<div class="frame mini"><canvas id="vc" width="800" height="800"></canvas></div>', voteOn: (sc, X) => D.render($('#vc', sc).getContext('2d'), all(X)), reveal,
    endTop: () => '<div class="frame mini sold"><canvas id="ec" width="800" height="800"></canvas><span class="seal">مزيّفة</span></div>', endOn: (sc, X) => D.render($('#ec', sc).getContext('2d'), all(X))
  };
  const Z = window.LammaCommon(T);

  // لون ثابت لكل لاعب: لون شخصيته، ولو تكرر يأخذ لونًا فاضيًا
  function inks(X) { const used = {}, out = []; for (let i = 0; i < X.n; i++) { let c = C.color(X.P(i).av); if (used[c]) c = C.COLORS.concat(['#5A4634', '#1D1B20']).find((x) => !used[x]); used[c] = 1; out.push(c); } return out; }
  const toOp = (p, c) => ({ t: 'p', c, z: SIZES[+p[0]] || SIZES[1], o: 0, s: 0, y: 0, p: D.decPts(p.slice(1)) });
  const all = (X) => { const c = inks(X); return X.strokes().map((s) => toOp(s.p, c[s.i])); };

  async function reveal(box, { n, P, votes, f, X, alive }) {
    const rd = M.reduced(), h = document.createElement('div'); h.className = 'hush'; h.textContent = pick(['الخبير يفحص اللوحة…', 'لحظة الحقيقة…', 'اسكتوا شوي…']); document.body.append(h); await sleep(rd ? 500 : 1100); h.remove(); if (!alive()) return;
    box.innerHTML = '<p class="big">على مين الأصوات؟</p><div id="tb" style="width:100%;align-self:center"></div><p></p>'; const R = await U.tallyShow($('#tb', box), { n, P, votes, alive }); if (!alive()) return;
    const caught = R.one === f, F = P(f); await sleep(rd ? 600 : 900); if (!alive()) return;
    const st = X.strokes(), col = inks(X), ops = st.map((s) => toOp(s.p, col[s.i])), each = Math.max(170, Math.min(420, 5200 / Math.max(1, st.length)));
    box.innerHTML = `<p class="big" id="rt">${caught ? 'نعيدها خطًا خطًا…' : R.tie ? 'راس براس! نعيد اللوحة…' : 'مو هو… نعيد اللوحة'}</p><div class="frame wall"><canvas width="800" height="800"></canvas><span class="seal" hidden>مزيّفة</span></div><p class="big" id="rn">&nbsp;</p>`;
    const cv = $('canvas', box), rn = $('#rn', box); M.land($('.frame', box), { y: 30, scale: 0.9 });
    await D.play(cv, ops, { still: rd, gap: 70, ms: () => each, alive, onOp: (i) => { const p = P(st[i].i); rn.innerHTML = `<span class="who1" style="--c:${col[st[i].i]}">${av(p)}<b>${esc(p.n)}</b></span>`; snd('pencil', { vol: 0.45, rate: 1 + (i % 3) * 0.08 }); } }); if (!alive()) return; await sleep(rd ? 300 : 500); if (!alive()) return;
    // خطوط المزيف تبقى والباقي يبهت، ثم صمت قصير، ثم الختم
    rn.innerHTML = 'واللي زوّر اللوحة…'; const c = cv.getContext('2d'); D.clear(c); c.globalAlpha = 0.16; ops.forEach((o, i) => { if (st[i].i !== f) D.op(c, o); }); c.globalAlpha = 1; ops.forEach((o, i) => { if (st[i].i === f) D.op(c, o); }); await sleep(rd ? 300 : 900); if (!alive()) return;
    const s = $('.seal', box); s.hidden = false; M.stamp(s); snd('stamp', { vol: 1, rate: 0.85 }); await sleep(170); if (!alive()) return; M.shake($('.frame', box)); snd('thud', { vol: 0.8 }); $('#rt', box).textContent = caught ? 'انكشف التزوير!' : 'ومرّت عليكم!'; rn.innerHTML = `<span class="who1" style="--c:var(--in)">${av(F, caught ? 4 : 6)}<b>${esc(F.n)}</b></span>`; M.land(rn.firstElementChild, { y: 30, scale: 0.5 });
    const r = s.getBoundingClientRect(); M.sparks(r.left + r.width / 2, r.top + r.height / 2, ['#C4231C', '#D9A441', '#1D1B20'], 18, 130);
  }

  LammaGames.shakh = {
    id: 'shakh', n: 'شخبطة', s: 'رسّام بينكم مزيّف', min: 3, max: 8, laps: 2, tag: 'كلكم ترسمون نفس اللوحة إلا واحد ما يدري وش ترسمون. خط واحد لكل دور.', hero, starts: true, first: 'draw', wait: () => `<div class="frame hang" style="width:150px"><svg viewBox="0 0 250 160" aria-hidden="true"><path d="${DOODLE[0]}" stroke="#1FA3AE"/></svg></div>`,
    REVEAL: (X) => 7600 + X.strokes().length * (Math.max(170, Math.min(420, 5200 / Math.max(1, X.strokes().length))) + 90), key: () => '', cover,
    scenes: { ...Z.scenes,
      draw: (X) => {
        let mode = '', pad = null, size = 1, sent = false, lastLive = 0, shown = -1, offL = null, liveP = null; const col = inks(X), me = X.me;
        const body = document.body;
        return {
          html: `<section class="scene center tight"><div class="dinfo"><span class="muted">${esc(X.cat)}، اللفّة <b id="lap"></b></span><h2 id="dq"></h2></div>${U.bar()}<div class="frame easel"><div id="pad"></div></div><div class="dctl" id="dc"></div></section>`,
          on(sc) {
            const pb = $('#pad', sc); body.classList.add('drawing');
            pad = D.pad(pb, { max: 330, can: () => mode === 'me' && !sent && !pad.ops.length, tool: () => ({ t: 'p', c: col[me], z: SIZES[size], o: 0, s: 0, y: 0, stab: 2 }), onStart: () => ctl(sc), onMove: (p) => { const t = Date.now(); if (t - lastLive > 170 && p.length > 1) { lastLive = t; X.act.live(size + D.encPts(D.slim(p, 300))); } }, onEnd: (o) => { X.act.live(size + D.encPts(o.p)); ctl(sc); } });
            this.pad = pad; offL = X.net.watch(`${X.code}/live/${X.r}`, (v) => { liveP = v; paint(); });
            const paint = () => { if (!pad) return; const t = pad.t; if (mode === 'me') return; t.clearRect(0, 0, D.S, D.S); if (liveP && liveP.t === X.qi && liveP.p && X.go != null) D.op(t, toOp(liveP.p, col[X.turn()])); }; this.paint = paint; this.patch(sc);
          },
          up() { body.classList.remove('drawing'); if (offL) offL(); if (pad) pad.free(); },
          patch(sc) {
            if (!pad) return; const st = X.strokes(), done = X.qi >= X.turns, t = X.turn(), mine = !done && t === me; $('#lap', sc).textContent = ar(Math.min(2, 1 + Math.floor(X.qi / X.n))) + ' من ' + ar(2);
            if (st.length !== shown) { if (shown >= 0) snd('pencil', { vol: 0.4 }); shown = st.length; pad.load([]); pad.under(all(X)); }
            const m = (mine ? 'me' : 'w') + X.qi; if (m === mode + '' || m === this.m) { this.paint(); return; } this.m = m; mode = mine ? 'me' : 'w'; sent = false; liveP = null; pad.t.clearRect(0, 0, D.S, D.S); $('#pad', sc).classList.toggle('me', mine);
            const q = $('#dq', sc); q.innerHTML = done ? 'خلصت اللوحة!' : `<i class="dot" style="--c:${col[t]}"></i>${mine ? 'دورك! خط واحد متصل' : `${esc(X.P(t).n)} يرسم…`}`; M.word(q); if (mine) { snd('stick', { vol: 0.9 }); if (navigator.vibrate) try { navigator.vibrate(40); } catch { /* تجاهل */ } } ctl(sc);
          },
          tick(sc) { const l = X.qi >= X.turns ? 0 : X.qat + X.set.ts * 1000 - X.now(); U.setBar($('#bar', sc), l, X.set.ts * 1000); if (l <= 0 && mode === 'me' && !sent && pad) { if (pad.busy) pad.finish(); if (pad.ops.length) send(sc); } }
        };
        function ctl(sc) {
          const d = $('#dc', sc), has = pad && pad.ops.length; if (mode !== 'me') { d.innerHTML = me == null ? '' : Z.PEEK; Z.bindPeek(sc, X.secret); return; }
          d.innerHTML = has ? `<div class="row" style="flex-wrap:nowrap"><button type="button" class="btn" id="und">امسحه وأعد</button><button type="button" class="btn main" id="snd">علّقه</button></div>` : `<div class="szs" role="group" aria-label="حجم القلم">${SIZES.map((z, i) => `<button type="button" class="sz" data-z="${i}" aria-pressed="${i === size}" aria-label="${NAMES[i]}"><i style="width:${8 + z * 0.8}px;height:${8 + z * 0.8}px;background:${col[me]}"></i></button>`).join('')}</div>${Z.PEEK}`;
          Z.bindPeek(sc, X.secret); $$('.sz', d).forEach((b) => { b.onclick = () => { size = +b.dataset.z; $$('.sz', d).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }; });
          if (has) { $('#und', d).onclick = () => { pad.undo(); X.act.live(null); ctl(sc); }; $('#snd', d).onclick = () => send(sc); }
        }
        function send(sc) { if (sent || !pad.ops.length) return; sent = true; $$('#dc button', sc).forEach((b) => { b.disabled = true; }); snd('tape', { vol: 0.7 }); X.act.stroke(size + D.encPts(pad.ops[0].p)).then(() => X.act.live(null)).catch(() => { sent = false; ctl(sc); U.toast('ما وصل الخط، أعد إرساله'); }); }
      }
    },
    bot(X, { i, B, h, after }) { // الآلي يكمّل قريبًا من آخر خط
      if (X.st.ph !== 'draw' || X.qi >= X.turns || X.turn() !== i) return;
      const q = X.qi, seedy = (h + q * 977) % 1000 / 1000; let last = X.strokes().slice(-1)[0], a = last ? D.decPts(last.p.slice(1)) : [[2000, 2000]]; const [cx, cy] = a[Math.floor(a.length * seedy)] || [2000, 2000], R = 420 + seedy * 700, kind = (h + q) % 4, p = [];
      for (let t = 0; t <= 44; t++) { const f = t / 44; if (kind === 0) p.push([cx + Math.cos(f * 6.4) * R, cy + Math.sin(f * 6.4) * R * 0.8]); else if (kind === 1) p.push([cx - R + f * R * 2.2, cy + Math.sin(f * 9) * R * 0.35]); else if (kind === 2) p.push([cx + Math.cos(f * 3.2 + 3.1) * R, cy + Math.sin(f * 3.2 + 3.1) * R]); else p.push([cx + (Math.floor(f * 6) % 2 ? 1 : -1) * R * 0.4 * (1 - f) + f * R, cy + f * R * 1.3]); }
      const s = '1' + D.encPts(D.slim(p.map(([x, y]) => [Math.max(200, Math.min(3800, x)), Math.max(200, Math.min(3800, y))])));
      [0.35, 0.7, 1].forEach((f, j) => after('l' + q + j, 900 + j * 500, () => B.set(`${X.code}/live/${X.r}`, { t: q, p: '1' + s.slice(1, 1 + Math.ceil((s.length - 1) / 4 * f) * 4) }))); after('d' + q, 2600 + h % 900, () => { if (X.qi === q) B.update(`${X.code}/pub`, { [`ds/${X.r}/${q}`]: s, [`qs/${X.r}`]: { i: q + 1, at: X.net.TS } }); });
    }
  };
})();
