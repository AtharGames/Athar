/* =========================================================
   خبصة | قولف: العرض واللمس. القواعد والفيزياء في golf-sim.js
   Golf.view(root, L, opt) يرسم ملعبًا ويحرك الكرات حسب ساعة الخادم
   ========================================================= */
(() => {
  'use strict';
  const G = window.Golf, INK = '#2B2118', PULL = 118; // أطول سحبة بوحدات الملعب
  const LAG = 26;  // كرات غيرنا متأخرة ربع ثانية حتى تصل ضرباتهم قبل عرضها
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SAY = { in: ['في الحفرة!', 'كفووو!', 'ياااسلام!'], one: ['من أول ضربة؟! أسطورة'], wet: ['بلللت!', 'راحت سباحة!', 'النهر أكلها!'], out: ['خلصت ضرباتك!'], skip: ['راح دورك!'], push: ['كش!', 'ابعد عن طريقي!', 'دزّيته!'], gift: ['دخّلته بيدك!'] };
  let cur = null;

  const caps = {}; const capOf = (p) => { const n = Cast.htOf(p.av); if (!n) return null; const k = n + p.col; if (!caps[k]) { caps[k] = new Image(); caps[k].src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(Cast.cap(n, p.col)); } return caps[k].complete && caps[k].naturalWidth ? caps[k] : null; };
  // الرسم المسطّح. واجهته نفس واجهة golf3d.js: draw, pos, dir, burst, box, holed, stop
  function flat(F, L) {
    const art = World.course(L), vb = 'viewBox="0 0 360 480" aria-hidden="true"';
    F.innerHTML = `<svg ${vb}>${art.under}</svg><canvas></canvas><svg ${vb}>${art.over}</svg><canvas></canvas>`;
    const [C, C2] = F.querySelectorAll('canvas'), x = C.getContext('2d'), x2 = C2.getContext('2d'), mv = [...F.querySelectorAll('.mv')], wind = [...F.querySelectorAll('.wind')], blades = [...F.querySelectorAll('.blades')], flag = F.querySelector('.flag');
    let scale = 1, dpr = 1, bits = [], spin = 0;
    const fit = () => { const w = F.clientWidth; scale = w / 360; dpr = Math.min(2, devicePixelRatio || 1); [C, C2].forEach((c) => { c.width = Math.round(w * dpr); c.height = Math.round(w * dpr * 4 / 3); }); };
    const ro = new ResizeObserver(fit); ro.observe(F); fit();
    // عرض كرة بوجه
    function face(c, b, p, r) {
      const sp = Math.hypot(b.vx, b.vy), q = 1 + Math.min(.16, sp / 3200), a = Math.atan2(b.vy, b.vx), wet = b.wet ? b.wet / 84 : 1;
      c.save(); c.translate(b.x, b.y); c.fillStyle = 'rgba(24,60,28,.34)'; if (!b.wet) { c.beginPath(); c.ellipse(2.5, 3.5, r, r, 0, 0, 7); c.fill(); }
      if (sp > 30) { c.rotate(a); c.scale(q, 1 / q); c.rotate(-a); } if (b.wet) { c.globalAlpha = wet; c.scale(.55 + wet * .45, .55 + wet * .45); }
      c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = p.me ? '#fff' : p.col; c.fill(); if (p.me) { c.save(); c.clip(); c.fillStyle = p.col; c.fillRect(-r, r * .28, r * 2, r); c.restore(); } c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke();
      const lx = sp > 20 ? Math.cos(a) * 1.8 : 0, ly = sp > 20 ? Math.sin(a) * 1.8 : 0; c.fillStyle = INK; const e = r * .36;
      if (b.wet) { c.lineWidth = 1.7; [-e, e].forEach((u) => { c.beginPath(); c.moveTo(u - 1.8, -2.8); c.lineTo(u + 1.8, .8); c.moveTo(u + 1.8, -2.8); c.lineTo(u - 1.8, .8); c.stroke(); }); }
      else { [-e, e].forEach((u) => { c.beginPath(); c.arc(u + lx, -1 + ly, sp > 200 ? 2 : 1.5, 0, 7); c.fill(); }); if (r > 7) { c.beginPath(); if (sp > 200) c.arc(lx, 4 + ly, 1.9, 0, 7); else c.ellipse(lx, 3 + ly, 2, .9, 0, 0, 7); c.fill(); } }
      const h = capOf(p); if (h) c.drawImage(h, -r * 1.5, -r * 1.7, r * 3, r * 3.2);
      c.restore();
    }
    const ring = (b, ts) => { const w = still ? 0 : Math.floor(ts / 110) % 6, u = [0, 1, 2, 3, 2, 1][w]; x2.lineWidth = 3; x2.strokeStyle = '#FFF6E3'; x2.beginPath(); x2.arc(b.x, b.y, 14 + u, 0, 7); x2.stroke(); x2.lineWidth = 1.5; x2.strokeStyle = INK; x2.beginPath(); x2.arc(b.x, b.y, 16.5 + u, 0, 7); x2.stroke(); };
    function draw({ T, list, mine, aim, ready, dt, ts, turn }) {
      L.mover.forEach((m, i) => { const p = G.moverAt(m, T); mv[i].setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`); });
      L.fan.forEach((f, i) => { const on = G.fanOn(f, T); wind[i].classList.toggle('on', on); spin += on ? dt * 900 : dt * 60; blades[i].setAttribute('transform', `rotate(${(Math.floor(spin / 30) * 30) % 360})`); });
      const S = scale * dpr; x.setTransform(S, 0, 0, S, 0, 0); x.clearRect(0, 0, 360, 480); x2.setTransform(S, 0, 0, S, 0, 0); x2.clearRect(0, 0, 360, 480);
      list.forEach((p) => { const b = p.b; if (p.me || b.off || b.in || b.tun) return; if (p.id === turn) ring(b, ts); face(x, b, p, 7.6 / L.g);
        if (Math.hypot(b.x - L.tee[0], b.y - L.tee[1]) > 22) { x2.font = '700 11px Marhey,Tahoma,sans-serif'; x2.textAlign = 'center'; x2.lineWidth = 3.5; x2.strokeStyle = '#FFF6E3'; x2.lineJoin = 'round'; x2.fillStyle = INK; { const u = Cast.part(p.av, 3) ? 17 : 12; x2.strokeText(p.name, b.x, b.y - u); x2.fillText(p.name, b.x, b.y - u); } } });
      if (mine && !mine.off) { if (!mine.in && !mine.tun) face(x, mine, mine.p, 9.4 / Math.sqrt(L.g));
        if (ready && !aim) ring(mine, ts);
        if (aim && aim.pow) drawAim(mine, aim); }
      bits = bits.filter((q) => (q.t += dt) < q.l); bits.forEach((q) => { q.vy += 160 * dt; q.x += q.vx * dt; q.y += q.vy * dt; x2.save(); x2.translate(q.x, q.y); x2.rotate(q.r + Math.floor(q.t * 12)); x2.globalAlpha = Math.min(1, (q.l - q.t) * 5); x2.fillStyle = q.c; x2.fillRect(-q.s / 2, -q.s / 2, q.s, q.s * 1.3); x2.restore(); });
    }
    function drawAim(b, aim) {
      const l = Math.hypot(aim.dx, aim.dy) || 1, ux = aim.dx / l, uy = aim.dy / l, len = 26 + aim.pow * 92, c = x2, col = aim.pow < .45 ? '#F7C94B' : aim.pow < .8 ? '#F08A3C' : '#E8593F', hx = b.x + ux * len, hy = b.y + uy * len;
      c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(43,33,24,.5)'; c.lineWidth = 3; c.setLineDash([2, 7]); c.beginPath(); c.moveTo(b.x - ux * 11, b.y - uy * 11); c.lineTo(b.x - ux * (11 + aim.pow * 46), b.y - uy * (11 + aim.pow * 46)); c.stroke(); c.setLineDash([]);
      const a = () => { c.beginPath(); c.moveTo(b.x + ux * 13, b.y + uy * 13); c.lineTo(hx, hy); c.stroke(); };
      const tip = (k) => { c.beginPath(); c.moveTo(hx + ux * 15 * k, hy + uy * 15 * k); c.lineTo(hx - uy * 11 * k, hy + ux * 11 * k); c.lineTo(hx + uy * 11 * k, hy - ux * 11 * k); c.closePath(); };
      c.strokeStyle = INK; c.lineWidth = 11; a(); c.fillStyle = INK; tip(1.28); c.fill(); c.strokeStyle = col; c.lineWidth = 6; a(); c.fillStyle = col; tip(.86); c.fill(); c.restore();
    }
    return { draw, pos: (a, b) => [a / 3.6, b / 4.8], dir: (a, b) => [a[0] - b[0], a[1] - b[1]], box() {}, holed() { flag.classList.remove('hit'); void flag.getBoundingClientRect(); flag.classList.add('hit'); },
      burst(bx, by, cols, n, up) { if (still) return; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random(), v = 40 + Math.random() * 90; bits.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, c: cols[i % cols.length], t: 0, l: .5 + Math.random() * .4, s: 3 + Math.random() * 4, r: Math.random() * 6 }); } },
      stop() { ro.disconnect(); } };
  }

  // ملعب أبراج الحمام: قطعه من بلندر تُحمّل عند هذا الملعب وحده. وإن تأخرت أو فشلت فتح الملعب بشكله القديم
  const kit = (L) => (L.round.some((r) => r[3] === 'pigeon') && window.Kit ? Promise.race([Kit.load('dilam'), new Promise((r) => setTimeout(r, 1500))]).catch(() => 0) : Promise.resolve());

  /* عرض ملعب باللعب بالدور.
     o: { K عدّة 3D أو null, ids ترتيب الخانات, me, info(id) → {col,name,av}, tick(), W() الأدوار [..], turn(E) → من عليه الدور, shoot(i, سجل) , can() , hud(E, turn, T) } */
  function view(root, L, o) {
    root.innerHTML = '<div class="field"><div class="layer"></div><div class="pops"></div></div>';
    const F = root.firstChild, pops = F.querySelector('.pops'), Y = F.querySelector('.layer'), D = o.K ? G.deep(o.K, Y, L) : flat(Y, L), E = G.engine(L, o.ids);
    let raf = 0, live = true, aim = null, last = 0, turn = null; const burst = D.burst, list = o.ids.map((id) => ({ id, me: id === o.me, b: E.balls[id] }));
    const pop = (bx, by, html, cls = '', ms = 1500) => { const e = document.createElement('div'); e.className = 'say ' + cls; const [l, t] = D.pos(bx, by); e.style.left = Math.max(17, Math.min(83, l)) + '%'; e.style.top = Math.max(12, Math.min(92, t)) + '%'; e.innerHTML = html; pops.append(e); setTimeout(() => e.remove(), ms); };
    const pick = (a) => a[Math.random() * a.length | 0], buzz = (n) => { if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) try { navigator.vibrate(n); } catch { /* تجاهل */ } };
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    function event(id, ev, pow, by, far) {
      const b = E.balls[id], me = id === o.me, v = me ? 1 : .6; if (far) return;
      if (ev === 'hit' && !me) { Snd.play('tap1', .6, .95 + pow / 2400); }
      if (ev === 'skip') { Snd.play('slide', .5); if (me) pop(b.x, b.y, SAY.skip[0], 'red'); }
      if (ev === 'bump' && pow > 60) Snd.play('tap2', v * Math.min(1, pow / 260), .9 + Math.random() * .3);
      if (ev === 'clack') { const a = E.balls[by]; Snd.play('tap1', Math.min(1, .3 + pow / 300), 1.5); Snd.play('stick', Math.min(.8, pow / 300), 1.3); burst((a.x + b.x) / 2, (a.y + b.y) / 2, ['#FFF6E3', '#F7C94B'], 8, 30); if (pow > 90 && !b.said) { b.said = 1; setTimeout(() => { b.said = 0; }, 1500); if (id === o.me || by === o.me) { buzz(25); pop(b.x, b.y - 16, by === o.me ? pick(SAY.push) : `${esc(o.info(by).name)} دزّك!`, by === o.me ? 'gold' : 'red', 1300); } } }
      if (ev === 'tun') { Snd.play('lid', v, 1.25); D.box(b.x, b.y); burst(b.x, b.y, ['#F2E3B6', '#D9A566'], 7, 20); }
      if (ev === 'out') { Snd.play('stick', v); D.box(b.x, b.y); burst(b.x, b.y, ['#F2E3B6', '#D9A566'], 9, 20); }
      if (ev === 'wet') { Snd.play('splash', v, 1.2); burst(b.x, b.y, ['#E8F8FF', '#8AD3F0', '#4DB2E3'], 16, 60); if (me) { pop(b.x, b.y, pick(SAY.wet), 'blue'); buzz([30, 40, 60]); } }
      if (ev === 'in') { Snd.play('cup', 1); burst(b.x, b.y, ['#F7C94B', '#E8593F', '#FFF6E3', '#6FB1E0'], me ? 26 : 14, 70); D.holed(); const gift = E.last !== id;
        if (me) { Snd.play('stamp'); buzz(40); pop(b.x, b.y + 40, gift ? `${esc(o.info(E.last).name)} دخّلك!` : E.n[id] <= 1 && o.shoot ? SAY.one[0] : pick(SAY.in), 'gold', 2200); } else pop(b.x, b.y - 26, gift && E.last === o.me ? SAY.gift[0] : esc(o.info(id).name), gift && E.last === o.me ? 'gold' : 'mini'); }
    }
    let mineAt = -1; // دور ضربته أنا: أعرضه بلا تأخير
    function frame(ts) {
      if (!live) return; raf = requestAnimationFrame(frame);
      const now = o.tick(), W = o.W(), dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
      const T = W.length && W[W.length - 1].id === o.me && mineAt === W.length - 1 ? now : Math.max(E.k, now - LAG);
      G.advance(E, T, W, event);
      const settled = E.i >= W.length && E.k >= E.ready; turn = settled ? o.turn(E) : null;
      if (turn && E.balls[turn].off) G.place(E, turn);
      const mine = E.balls[o.me] || null, ready = !!(turn && turn === o.me && o.shoot && o.can() && (G.quiet(mine) || E.k > E.ready + 90)); if (aim && !ready && aim.id !== -1) aim = null;
      list.forEach((p) => { const i = o.info(p.id); p.col = i.col; p.name = i.name; p.av = i.av; p.done = E.n[p.id] >= E.max; }); if (mine) mine.p = list.find((p) => p.me);
      D.draw({ T: E.k, list, mine, aim, ready, dt, ts, turn, last: settled ? null : E.last, first: E.last });
      if (o.hud) o.hud(E, turn, settled);
    }
    // السحب من أي مكان في الملعب، والإفلات يضرب عكس اتجاه السحب
    if (o.shoot) {
      const pull = (e) => { aim.e = [e.clientX, e.clientY]; const l = Math.hypot(aim.e[0] - aim.s[0], aim.e[1] - aim.s[1]) * 360 / F.clientWidth, d = D.dir(aim.s, aim.e); aim.pow = l < 9 || !d ? 0 : Math.min(1, l / PULL); if (d) [aim.dx, aim.dy] = d; };
      const may = () => turn === o.me && o.can() && E.balls[o.me] && !E.balls[o.me].in;
      F.onpointerdown = (e) => { if (aim || !e.isPrimary || !may()) return; aim = { s: [e.clientX, e.clientY], pow: 0, dx: 0, dy: 0, id: e.pointerId }; try { F.setPointerCapture(e.pointerId); } catch { /* تجاهل */ } Snd.play('tape', .25, 1.5); };
      F.onpointermove = (e) => { if (aim && e.pointerId === aim.id) pull(e); };
      const drop = (e, no) => { if (!aim || e.pointerId !== aim.id) return; if (!no) pull(e); const a = aim; aim = null; if (!no && a.pow && may()) api.hit(a.dx, a.dy, a.pow); };
      F.onpointerup = (e) => drop(e); F.onpointercancel = (e) => drop(e, true); F.oncontextmenu = (e) => e.preventDefault();
    }
    const api = {
      hit(dx, dy, pow) { if (turn !== o.me) return false; const b = E.balls[o.me], i = o.W().length, r = G.record(E, o.me, G.shot(b, dx, dy, pow, Math.max(E.k, o.tick()))); turn = null; mineAt = i; Snd.play('tap1', .5 + pow * .5, .9 + pow * .3); Snd.play('thud', pow * .35, 1.7); buzz(12); o.shoot(i, r); return true; },
      ghost(v) { aim = v; }, pos: (a, b) => D.pos(a, b), say: pop, E, L, field: F, get turn() { return turn; }, get aiming() { return !!aim; },
      stop() { live = false; cancelAnimationFrame(raf); D.stop(); if (cur === api) cur = null; }
    };
    raf = requestAnimationFrame(frame); return api;
  }

  const plays = (c) => c.me && Core.actOf(c.s).includes(c.me);
  const LIGHT = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]flat=1/.test(location.search); // للاختبار المحلي فقط
  const list = (w) => { const o = []; if (w) for (let i = 0; w[i]; i++) o.push(w[i]); return o; };
  const times = (n) => (n === 1 ? 'ضربة وحدة' : n === 2 ? 'ضربتين' : `${n} ضربات`);

  const UI = {
    view, times, stop() { if (cur) cur.stop(); UI.st = null; }, get cur() { return cur; },
    play(c, el) {
      const L = G.course(c.s), act = Core.actOf(c.s), mine = plays(c), ord = G.turns(c.s), col = Cast.uniq(act, c.p), box = el.querySelector('#fld'), tick = () => Math.max(0, Math.floor((c.now() - c.s.t0) * G.HZ / 1000));
      const st = UI.st = { pend: {}, turn: null, E: null, fin: {}, skip: -1, t0: 0, c };
      const W = () => { const o = list(c.w); while (st.pend[o.length]) o.push(st.pend[o.length]); return o; };
      const put = (i, r) => { st.pend[i] = r; c.share(i, r).then((ok) => { if (ok) return; delete st.pend[i]; const w = list(c.w)[i]; if (w && st.E && st.E.i > i) { st.E.i = i; st.E.k = Math.min(st.E.k, w.k); act.forEach((id) => { st.E.n[id] = list(c.w).slice(0, i).filter((x) => x.id === id).length; }); } }); };
      st.put = put; st.W = W;
      const on = (id) => !!(c.p[id] && c.p[id].on);
      const hud = (E, turn, settled) => {
        st.E = E; const T = E.k, b = el.querySelector('#turn'); if (!b) return;
        if (turn !== st.turn) { st.turn = turn; st.t0 = tick(); if (turn === c.me) { Snd.play('page'); if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) try { navigator.vibrate(35); } catch { /* تجاهل */ } } if (turn || settled) { b.className = turn && turn === c.me ? 'mine' : ''; b.innerHTML = turn ? `${Cast.svg(c.p[turn] && c.p[turn].av, 'happy', false)}<span>${turn === c.me ? 'دورك! اسحب وأفلت' : `دور ${c.nm(turn)}`}</span>` : '<span>خلصت الحفرة</span>'; } UI.dirty = 1; }
        const h = el.querySelector('#hits'); if (h) { const n = E.n[c.me] || 0; if (h._n !== n) { h._n = n; [...h.children].forEach((i, k) => i.classList.toggle('used', k < n)); h.setAttribute('aria-label', `باقي ${E.max - n} ضربات`); } }
        // النتائج: من دخلت كرته فورًا، والبقية عند نهاية الحفرة. والقائد يكتب عن الآليين والمنقطعين
        act.forEach((id) => { if (st.fin[id] || (c.a && c.a[id] && c.a[id].f)) return; const own = id === c.me, bot = c.p[id] && c.p[id].b, gone = !on(id); if (!own && !(c.boss() && (bot || gone))) return; if (E.balls[id].in && !E.far || (settled && !turn && T > E.ready + 20)) { st.fin[id] = 1; c.put(id, 'f', G.final(E, id)); } });
        // انتهت مهلة الدور: يمر الدور لمن بعده
        if (turn && settled) { const late = tick() - st.t0 - G.TURN / 1000 * G.HZ, i = W().length; if (st.skip !== i && ((turn === c.me && late > 0 && !(cur && cur.aiming && late < 60)) || (c.boss() && turn !== c.me && late > 260))) { st.skip = i; put(i, G.record(E, turn, null)); } }
      };
      const open = (K) => { if (!box.isConnected) return; const mk = (k) => view(box, L, { K: k, ids: act, me: mine ? c.me : null, tick, W, hud, info: (id) => ({ col: col[id], name: c.p[id] ? c.p[id].n : 'لاعب', av: c.p[id] ? c.p[id].av : '00' }), turn: (E) => G.whose(E, ord, on), can: () => c.now() - c.s.t0 > G.INTRO, shoot: mine ? put : null });
        try { cur = mk(K); } catch (e) { console.warn('[khabsa] 3d', e && e.message); cur = mk(null); } intro(); };
      const intro = () => { const left = G.INTRO + 600 - (c.now() - c.s.t0); if (left < 700) return; const d = document.createElement('div'); d.className = 'intro'; d.innerHTML = `<b>${L.n}</b><span>${L.tip}</span>`; box.querySelector('.field').append(d); setTimeout(() => d.remove(), left); };
      const deep = !LIGHT && W3.ok();
      if (deep) { box.innerHTML = '<div class="field"></div>'; W3.load().then((K) => kit(L).then(() => open(K)), () => open(null)); } else { open(null); !LIGHT && W3.ok() && setTimeout(() => W3.load().catch(() => {}), 2500); }
      c.onTimeout(() => { const E = st.E; if (E && mine && !(c.a && c.a[c.me] && c.a[c.me].f) && !st.fin[c.me]) { st.fin[c.me] = 1; c.submit('f', G.final(E, c.me)); } });
    },
    html: (c) => { const n = Core.actOf(c.s).length, L = G.HOLES[G.pick(c.s)]; return `<div id="fld"></div><div class="under gu"><div id="turn"><span>لحظة…</span></div>${plays(c) ? `<div id="hits" role="img">${'<i></i>'.repeat(G.maxFor(n) + (L.more || 0))}</div>` : ''}</div>`; },
    turn: () => UI.st && UI.st.turn,
    clock: () => { const s = UI.st; if (!s || !s.E || !s.turn) return { left: G.TURN, of: G.TURN, calm: true }; const E = s.E, t = Math.max(0, (s.c.now() - s.c.s.t0) * G.HZ / 1000 - s.t0); return { left: Math.max(0, G.TURN - t / G.HZ * 1000), of: G.TURN, calm: s.turn !== s.c.me }; },
    // نتيجة الحفرة
    show(c) {
      const R = c.s.res, o = R.ord.split(',').filter((i) => c.p[i]), top = o[0], any = R.ok[top], mine = c.me && R.ok[c.me] !== undefined, pos = o.indexOf(c.me), h = Core.rng(c.s.k + 'v')();
      const pk = (a) => a[Math.floor(h * a.length)];
      const t = !any ? 'ولا كرة دخلت!' : mine && pos === 0 ? pk(['أنت بطل الحفرة!', 'كفو يا معلّم!', 'ياااسلام عليك!']) : mine && !R.ok[c.me] ? pk(['كرتك زعلت وراحت', 'أفا! ما دخلت', 'قريبة… بس ما دخلت']) : `${c.nm(top)} بطل الحفرة`;
      const lose = o.length > 2 || !any ? o[o.length - 1] : null;
      return `<h1>${t}</h1><div class="res" style="--n:${o.length}">${o.map((i, n) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - n) * .28}s"><div class="${i === lose ? 'boxed' : n === 0 && any ? 'fly' : ''}">${Cast.svg(c.p[i].av, R.ok[i] ? (n === 0 ? 'happy' : 'wink') : 'dizzy', i !== lose)}${i === lose ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)}<small>${R.ok[i] ? times(R.n[i]) : 'ما دخلت'}</small></span>${R.done ? `<span class="pt">+${R.gain[i] || 0}</span>` : ''}</div>`).join('')}</div>`;
    }
  };
  // الآلي: يفكر لحظة حين يأتي دوره ثم يضرب
  UI.bot = (c, id, m) => { const s = UI.st; if (!s || !cur || s.turn !== id || m.i === s.W().length) return; const T = c.now(); if (m.w !== s.W().length) { m.w = s.W().length; m.at = T + 1100 + Math.random() * 1500; return; } if (T < m.at) return; m.i = m.w; const E = cur.E; if (E.i < m.w) { m.i = -1; return; } s.put(m.w, G.record(E, id, G.think(cur.L, E.balls[id], E.k, 9, 1.5))); };
  UI.update = () => {};
  G.badge = (x, id, A) => { const w = list(A && A.w), n = w.filter((r) => r.id === id).length; return x && x.f && !x.f.o ? '×' : n || ''; };
  G.RULES = ['اللعب بالدور، ولكل دور 12 ثانية. اسحب بإصبعك وأفلت، والكرة تنطلق عكس السحب', 'إذا ضربت كرة غيرك تحركت من مكانها، وممكن تدخلها الحفرة أو ترميها في النهر', 'الأول من دخلت كرته بأقل ضربات، والمتساوون يتقاسمون المركز', 'النهر يرجّعك مكانك، والرمل الناعم يبطّئك، والفتحة تطلّعك من أختها بنفس الشكل'];
  G.ui = UI;

  /* ---------- الشرح المتحرك: ضربة حقيقية بنفس الفيزياء ---------- */
  G.STEPS = ['دورك؟ اسحب وأفلت', 'ادخل الكرتونة واعبر', 'واصدم كورهم!'];
  G.demo = (root, av, wait, av2 = '61') => {
    root.innerHTML = `<h1 id="dt">${G.STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm"></div>`;
    const L = G.build(G.DEMO, 'd'), st = (i) => { if (!root.querySelector('#dt')) return; root.querySelector('#dt').textContent = G.STEPS[i]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= i)); };
    L.tee = [180, 398]; const t0 = performance.now(), W = [{ id: 'x', k: 0, a: 0, b: 0, z: 1, h: 0, x0: 180, y0: 398, x1: 180, y1: 116 }], tk = () => Math.floor((performance.now() - t0) * G.HZ / 1000);
    if (cur) cur.stop();
    // المشهد المجسّم حين يجهز، والمسطّح لجوال لا يدعمه. ما فات من الشرح أثناء التحميل يُلحق
    let V = null; const hand = document.createElement('div'); hand.className = 'hand'; hand.innerHTML = '<svg viewBox="0 0 60 70"><path d="M22 34V11c0-7 11-7 11 0v19l17 5c5 2 7 6 6 11l-4 20H22L7 45c-3-6 4-10 8-6z" fill="#FFF6E3" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>';
    const open = (K) => { if (V || !root.isConnected || !root.querySelector('#dt')) return; const mk = (k) => view(root.querySelector('#fld'), L, { K: k, ids: ['d', 'x'], me: 'd', tick: tk, W: () => W, info: (id) => (id === 'd' ? { col: Cast.COL[+av[1]], name: '', av } : { col: Cast.COL[(+av2[1] === +av[1] ? +av2[1] + 3 : +av2[1]) % 8], name: '', av: av2 }), turn: () => (W.length < 2 ? 'd' : null), can: () => true, shoot: null });
      try { V = cur = mk(K); } catch (e) { console.warn('[khabsa] 3d', e && e.message); V = cur = mk(null); } root.querySelector('.field').append(hand); };
    const pull = (px, py) => { const [l, t] = V ? V.pos(180 + px, 402 + py * .3) : [50, 84]; if (V) V.ghost({ dx: -px, dy: -py, pow: Math.hypot(px, py) / PULL, id: -1 }); hand.style.left = l + '%'; hand.style.top = t + '%'; };
    hand.style.left = '50%'; hand.style.top = '84%'; !LIGHT && W3.ok() ? W3.load().then(open, () => open(null)) : open(null);
    for (let i = 0; i <= 14; i++) wait(500 + i * 107, () => pull(0, 74 * i / 14));
    wait(2700, () => { if (!V) open(null); if (!V) return; V.ghost(null); hand.classList.add('up'); W.push(G.record(V.E, 'd', G.shot(V.E.balls.d, 0, -1, .66, tk()))); Snd.play('tap1'); }); wait(3300, () => st(1)); wait(4700, () => st(2));
    wait(6600, () => { hand.style.opacity = 0; });
  };
})();
