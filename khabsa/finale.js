/* =========================================================
   خبصة | منصة التتويج: الثالث ثم الثاني ثم الفائز، بمشهد مجسّم وإعلان متحرك
   Finale.play(host, { list: [{ id, n, av, pts, place }] مرتبة, u ثوانٍ مضت من بداية النهاية, seed, me, wide, done() }) → { skip, stop, seek }
   كل شيء دالة من الوقت u، فمن يدخل متأخرًا أو يحدّث الصفحة يرى اللحظة نفسها.
   ========================================================= */
window.Finale = (() => {
  'use strict';
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, out = (k) => 1 - Math.pow(1 - cl(k), 3), io = (k) => { k = cl(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }, back = (k) => { k = cl(k) - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; }, esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NAME = { 1: 'المركز الأول', 2: 'المركز الثاني', 3: 'المركز الثالث' }, COL = { 1: '#F7C94B', 2: '#C7DAE6', 3: '#E39A5B' }, TOP = { 1: 3.2, 2: 2.25, 3: 1.4 };
  const LINE = { 3: ['دخل المنصة بكل ثقة!', 'برونزية تستاهلها!', 'حجز مكانه على المنصة!'], 2: ['كانت بينه وبين الأول شعرة!', 'فضّية، وكان قريب!', 'خوّف الأول لآخر لحظة!'] };
  const pts = (n) => (n === 1 ? 'نقطة' : n === 2 ? 'نقطتان' : `${n} ${n > 2 && n < 11 ? 'نقاط' : 'نقطة'}`);
  const INTRO = 2.75, STEP = 3.3, HOLD = 3.6, AFTER = 3.6, LAND = .95;

  /* الخطة: من يصعد ومتى وأين */
  function plan(list, seed, team) {
    const r = Core.rng(seed + 'fin'), win = list.filter((p) => p.place === 1), rest = team || win.length > 2 ? [] : list.filter((p) => p.place > 1).slice(0, 3 - win.length), on = win.concat(rest), g = [], ways = Core.shuffle(['drop', 'ball', 'arc', 'box'], r); let t = INTRO;
    [3, 2].forEach((k) => { const l = rest.filter((p) => p.place === k); if (l.length) { g.push({ k, l, t, way: ways.pop(), line: LINE[k][r() * 3 | 0] }); t += STEP; } });
    const F = { k: 1, l: win, t: t + HOLD, sus: t }; g.push(F);
    // الأماكن: الثاني يمين الأول والثالث يساره (المشاهد يقرأ من اليمين)
    const row = win.length > 1 ? win.concat(rest) : [rest[1], win[0], rest[0]].filter(Boolean), two = row.length > 5, half = two ? Math.ceil(row.length / 2) : row.length;
    row.forEach((p, i) => { const b = two && i >= half, n = b ? row.length - half : half, j = b ? i - half : i; p.x = (j - (n - 1) / 2) * 2.45; p.z = b ? -2.3 : 0; p.h = TOP[p.place] + (b ? 1.5 : 0); }); if (win.length === 1) { const d = win[0].x; row.forEach((p) => { p.x -= d; }); }
    return { on, g, win, crowd: list.filter((p) => !on.includes(p)), F, END: F.t + AFTER, W: Math.max(...row.map((p) => Math.abs(p.x))) + 1.2 };
  }

  function play(host, o) {
    const P = plan(o.list, o.seed || '', o.team), still = matchMedia('(prefers-reduced-motion: reduce)').matches; let base = performance.now() - o.u * 1000, live = true, S = null, ended = false, frozen = null, wait = o.u < 2 ? performance.now() + 2600 : 0; // ننتظر تجهيز المشهد لحظة حتى لا تفوت البداية
    const now = () => { if (wait) { if (performance.now() < wait) return 0; wait = 0; base = performance.now(); } return frozen === null ? (performance.now() - base) / 1000 : frozen; };
    host.innerHTML = '<div class="fin-gl"></div><div class="fin-fx"></div>'; const fxB = host.querySelector('.fin-fx'), gl = host.querySelector('.fin-gl');
    const fx = (cls, html, ms, vars = '') => { const e = document.createElement('div'); e.className = 'fx ' + cls; e.style.cssText = vars; e.innerHTML = html; fxB.append(e); if (ms) setTimeout(() => e.remove(), ms); return e; };
    const cues = [], cue = (t, f) => cues.push({ t, f }), snd = (t, ...a) => cue(t, () => Snd.play(...a));
    const wipe = (c) => { fx('wipe', '<i></i><i></i><i></i><i></i><i></i>', 900, `--c:${c}`); Snd.play('slide', .8, 1.2); };
    const band = (txt, c, cls, ms, more = '') => fx('band ' + cls, `<p>${`<span>${txt}</span><em></em>`.repeat(9)}</p>`, ms, `--c:${c};${more}`);

    /* النص والصوت. المذيع يعلن المركز، والاسم يظهر على الشاشة */
    const many = P.win.length > 1, talk = (t, n) => cue(t, () => Snd.say(n)); if (Snd.voices) Snd.voices(['podium', 'third', 'second', many ? 'firsts' : 'first', many ? 'bravos' : 'bravo']);
    talk(.3, 'podium'); P.g.filter((g) => g.k > 1).forEach((g) => talk(g.t - .12, g.k === 3 ? 'third' : 'second')); talk(P.F.sus + .12, many ? 'firsts' : 'first'); talk(P.F.t + 1.15, many ? 'bravos' : 'bravo');
    cue(.12, () => { band('منصة التتويج', '#F7C94B', 'a', 2500, '--o:2.1s'); band('خبصة', '#E8593F', 'b', 2500, '--o:2.1s'); fx('title', '<b>التتويج</b>', 2450); Snd.play('tape', 1); }); snd(.42, 'stamp', 1); snd(1.1, 'page', .7);
    P.g.filter((g) => g.k > 1).forEach((g) => { const c = COL[g.k], T = g.t; cue(T - .28, () => wipe(c)); cue(T + .1, () => { band(NAME[g.k], c, 'a slim', 2700); fx('num', `<b>${g.k}</b>`, 1250, `--c:${c}`); }); snd(T + .15, 'thud', .8, .8);
      for (let i = 0; i < 5; i++) snd(T + .35 + i * .12, i % 2 ? 'tap2' : 'tap1', .5 + i * .08, 1 + i * .06);
      cue(T + LAND + .25, () => { Snd.play('thud', 1, 1.1); Snd.play('stamp', .8); Snd.play('win', .3, 1.18); fx('pcard', `<small>${NAME[g.k]}</small><b>${g.l.map((p) => esc(p.n)).join(' و')}</b><i>${pts(g.l[0].pts)}</i><p>${g.line}</p>`, 1950, `--c:${c};--f:${Math.min(1, 11 / g.l.map((p) => p.n).join(' و').length)}`); }); });
    { const T = P.F.sus, G = P.F.t, left = P.win.concat(P.crowd), names = o.team ? o.team.names : Core.shuffle((left.length > 2 ? left : o.list).map((p) => p.n), Core.rng(o.seed + 'reel')); cue(T - .28, () => wipe('#17352B')); cue(T, () => { fx('dark', '', (G - T) * 1000 + 60); fx('who', `<small>${P.win.length > 1 ? 'والأبطال' : 'والفااائز'}</small><div class="reel"><b></b></div>`, (G - T) * 1000 - 120); });
      // شريط الأسماء: يسرع ثم يبطؤ، وطقّة لكل اسم
      let t = T + .5, i = 0; const at = []; while (t < G - .35) { const k = (t - T) / (G - T); at.push(t); t += k < .55 ? .085 : .085 + (k - .55) * .75; } at.forEach((q, j) => cue(q, () => { const b = fxB.querySelector('.reel'); if (b) b.innerHTML = `<b>${esc(names[i++ % names.length])}</b>`; Snd.play(j % 2 ? 'tap2' : 'tap1', .35 + j / at.length * .6, .9 + j / at.length * .5); }));
      snd(G - .3, 'slide', 1, .7); cue(G, () => { fx('flash', '', 700); }); cue(G + .32, () => { Snd.play('thud', 1, .7); Snd.play('stamp', 1, .8); Snd.play('win', 1); if (navigator.vibrate) try { navigator.vibrate([80, 40, 160]); } catch { /* تجاهل */ } const me = P.win.some((p) => p.id === o.me); fx('champ', `<small>${me ? (P.win.length > 1 ? 'أنتم الأبطال!' : 'أنت البطل!') : P.win.length > 1 ? 'الأبطال!' : 'الفااائز!'}</small><b>${o.team ? o.team.n : P.win.length > 3 ? `${P.win.length} أبطال` : P.win.map((p) => esc(p.n)).join(' و')}</b><i>${o.team ? o.team.s : P.win.every((p) => p.pts === P.win[0].pts) ? pts(P.win[0].pts) : 'تعادل'}</i>`, 2700, `--f:${o.team ? Math.min(1, 9 / o.team.n.length) : Math.min(1, 9 / Math.max(1, P.win.length > 3 ? 1 : P.win.map((p) => p.n).join(' و').length))}`); band('بطل خبصة', '#F7C94B', 'a slim quick', 1500); band('ألف مبروك', '#E8593F', 'b slim', 2600); });
      snd(G + 1.2, 'cloth', .8); snd(G + 1.55, 'cup', 1, .8); }

    const finish = () => { if (ended || !live) return; ended = true; fxB.innerHTML = ''; host.classList.add('done'); if (o.done) o.done(); };
    const skip = () => { wait = 0; base = performance.now() - P.END * 1000; cues.length = 0; Snd.hush(); finish(); };
    if (still || o.u > P.END - .5) skip();
    let last = now(); const beat = () => { if (!live) return; const u = now(); for (let i = 0; i < cues.length; i++) { const c = cues[i]; if (u >= c.t) { cues.splice(i--, 1); if (u - c.t < .7) c.f(); } } last = u; if (u >= P.END) finish(); }; const iv = setInterval(beat, 25); beat();

    if (!W3.ok()) { wait = 0; gl.innerHTML = `<div class="fin-2d">${P.on.slice().sort((a, b) => a.x - b.x).map((p) => `<div style="--h:${p.h * 12}%;--c:${COL[p.place]}"><div>${Cast.svg(p.av, 'happy')}</div><b>${p.place}</b></div>`).join('')}</div>`; } else W3.load().then((K) => { if (live) scene(K); }).catch((e) => console.warn('[khabsa] 3d', e && e.message));

    /* المشهد */
    function scene(K) {
      const { T, C, at, box, cyl, ball, cone } = K; S = K.stage(gl, { dome: false, theme: { sky: '#1B3345', ground: '#5FAE4A', bounce: '#a8d68a', sun: '#fff3d6' }, fov: 38, reach: 13 }); const hemi = S.scene.children.find((x) => x.isHemisphereLight), tan = Math.tan(19 * Math.PI / 180), add = (m) => S.add(m), night = new T.Color('#1B3345'), day = new T.Color('#8AD3F0'), sky = new T.Color(), put = (g, m, x, y, z) => { g.add(at(m, x, y, z)); return m; };
      // الساحة: دائرة ونهر وأشجار وكراتين وأعلام
      const deco = new T.Group(), rv = new T.Mesh(new T.PlaneGeometry(90, 5), K.flat(C.riv || '#4DB2E3')); rv.rotation.x = -Math.PI / 2; at(rv, 0, .03, -11); deco.add(rv); [-8.3, -13.7].forEach((z) => { const b = new T.Mesh(new T.PlaneGeometry(90, .4), K.flat(C.ink)); b.rotation.x = -Math.PI / 2; deco.add(at(b, 0, .025, z)); });
      [[9.4, '#D9A566', .02], [8.7, '#EBC791', .04]].forEach(([r, c, y]) => { const m = new T.Mesh(new T.CircleGeometry(r, 48), K.mat(c)); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; deco.add(at(m, 0, y, 0)); });
      [[-7.2, -3, 1.7], [7.4, -3.4, 1.6], [-8.6, -.4, 1.3], [8.8, -.8, 1.4]].forEach(([x, z, s], i) => deco.add(at(K.crate(s, s, s, i % 2 ? C.yel : C.red), x, 0, z, i * .5))); deco.add(at(K.crate(1.1, 1.1, 1.1, C.yel), -7, 1.7, -3, .5)); [[-11, -6], [11.4, -6.4], [-13, -1], [13.4, -1.6], [-6, -16], [5, -16.5], [0, -17.5], [15, -14], [-15, -14]].forEach(([x, z]) => deco.add(at(K.tree(1.5), x, 0, z)));
      for (let i = 0; i < 26; i++) { const k = i / 25 * 2 - 1, tri = new T.Shape(); tri.moveTo(-.38, 0); tri.lineTo(.38, 0); tri.lineTo(0, -.85); [[1.16, C.ink, -.01], [1, [C.red, C.yel, C.cream, '#4DB2E3'][i % 4], .02]].forEach(([s, c, dz]) => { const m = new T.Mesh(new T.ShapeGeometry(tri), K.flat(c, { side: T.DoubleSide })); m.scale.setScalar(s); deco.add(at(m, k * 11, 6.3 + k * k * 3.4 + (s > 1 ? .05 : 0), -4.6 + dz)); }); }
      [-11.2, 11.2].forEach((x) => deco.add(at(cyl(.16, .2, 10, C.kraft, 10), x, 5, -4.6))); add(K.bake(deco));
      // أشعة الشمس خلف البطل
      const ray = new T.Mesh(new T.CircleGeometry(30, 64), new T.MeshBasicMaterial({ map: K.canvasTex(1024, 1024, (x) => { x.fillStyle = '#F7C94B'; x.fillRect(0, 0, 1024, 1024); x.translate(512, 512); x.fillStyle = '#FFE08A'; for (let i = 0; i < 14; i++) { x.rotate(Math.PI / 7); x.beginPath(); x.moveTo(0, 0); x.lineTo(740, -83); x.lineTo(740, 83); x.fill(); } }), fog: false })); at(ray, 0, 6, -20); ray.visible = false; add(ray);
      // كشافات
      const beams = [-7, 0, 7].map((x, i) => { const g = new T.ConeGeometry(2.3, 19, 28, 1, true); g.translate(0, -9.5, 0); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: ['#FFE9A8', '#FFF6E3', '#BFE9FA'][i], transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false, fog: false })); at(m, x, 17, -1); add(m); return m; });
      const aim = (m, x, z) => { const dx = x - m.position.x, dz = z - m.position.z; m.rotation.set(-Math.atan2(dz, 17), 0, Math.atan2(dx, 17)); };
      // المنصة: كراتين عليها الرقم والاسم والنقاط
      const plate = (p) => { const w = 1.95, h = Math.min(2, p.h - .25), Q = 150; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ transparent: true, map: K.canvasTex(w * Q, h * Q, (x, W, H) => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; const r = Math.min(66, H * .24), nm = p.n; x.fillStyle = COL[p.place]; x.strokeStyle = C.ink; x.lineWidth = 9; x.beginPath(); x.arc(W / 2, r + 8, r, 0, 7); x.fill(); x.stroke(); x.fillStyle = C.ink; x.font = `${r * 1.5}px Lalezar`; x.fillText(p.place, W / 2, r + 14); const y = r * 2 + 18, bh = Math.min(76, (H - y) * .62); x.fillStyle = C.cream; x.fillRect(8, y, W - 16, bh); x.lineWidth = 7; x.strokeRect(8, y, W - 16, bh); x.fillStyle = C.ink; let f = bh * .8; do x.font = `${f}px Lalezar`; while (x.measureText(nm).width > W - 34 && (f -= 2) > 14); x.fillText(nm, W / 2, y + bh * .54); if (H - y - bh > 24) { x.font = `${Math.min(46, (H - y - bh) * .85)}px Lalezar`; x.fillText(pts(p.pts), W / 2, y + bh + (H - y - bh) * .52); } }) })); return at(m, 0, p.h - h / 2 - .1, 1.13); };
      const cup = () => { const g = new T.Group(), q = C.yel; put(g, cyl(.42, .5, .2, C.kraft, 18), 0, .1, 0); put(g, cyl(.1, .2, .36, q, 14), 0, .36, 0); put(g, cyl(.52, .2, .62, q, 22), 0, .82, 0); put(g, cyl(.57, .57, .1, q, 22), 0, 1.13, 0); [-1, 1].forEach((s) => { const h = new T.Mesh(new T.TorusGeometry(.24, .065, 8, 18), K.mat(q)); put(g, h, s * .56, .86, 0); }); const st = ball(.17, C.red, .04); st.scale.z = .5; put(g, st, 0, .84, .44); return K.bake(g); };
      const A = P.on.map((p) => { const G = P.g.find((g) => g.l.includes(p)), g = new T.Group(); g.add(K.crate(2.3, p.h, 2.2, COL[p.place]), plate(p)); at(g, p.x, -9, p.z); add(g); const h = K.hero(p.av); h.visible = false; h.scale.setScalar(1.05); add(h); const a = { p, G, g, h, d: p.x < 0 ? -1 : 1, land: G.t + (G.k === 1 ? .35 : LAND + .25) }; if (G.way === 'ball') { a.b = K.group(ball(1.15, '#fff', .08), at(ball(.09, C.ink, 0), .3, .2, 1.1), at(ball(.09, C.ink, 0), -.3, .2, 1.1)); add(a.b); } if (G.way === 'box') { a.b = K.openBox(1.9, 1.5, 1.9); add(a.b); } if (G.k === 1) { a.c = cup(); add(a.c); } return a; });
      const mob = P.crowd.map((p, i) => { const h = K.hero(p.av), n = P.crowd.length; h.userData = { x: (i - (n - 1) / 2) * Math.min(1.5, 8 / n), z: 5.4 + (i % 2) * .8, s: i % 2 ? 1 : -1 }; h.scale.setScalar(.86); h.visible = false; add(h); return h; });
      const shock = new T.Mesh(new T.RingGeometry(.86, 1, 48), new T.MeshBasicMaterial({ color: '#FFF6E3', transparent: true, depthWrite: false })); shock.rotation.x = -Math.PI / 2; shock.visible = false; add(shock); const PAPER = [C.red, C.yel, C.cream, '#4DB2E3', '#F49AB1', '#6CB84F'], hit = {};
      const D = (w, h) => Math.max(h / tan, w / (tan * S.cam.aspect)) * 1.02, shot = (x, y, z, dx, dy, w, h) => { const d = D(w, h), l = Math.hypot(dx, dy, 1); return [x + dx / l * d, y + dy / l * d, z + d / l, x, y, z]; };
      const F = P.F, X1 = P.win.reduce((a, p) => a + p.x, 0) / P.win.length, H1 = P.win[0].h, tall = () => S.cam.aspect < 1;
      function camera(u) { // لقطات متتابعة، ولكل لقطة حركة بطيئة
        const fin = shot(Math.sin(u * .35) * .3, tall() ? 1.9 : 4, 0, Math.sin(u * .35) * .14, .24, P.W + .95, tall() ? 8.4 : 5.2);
        if (u < INTRO - .1) { const k = out(u / INTRO), a = shot(0, 3, 0, .7 * (1 - k), .75 - k * .6, 5, 4.4); return a; }
        for (const g of P.g) if (g.k > 1 && u < g.t + STEP - .1 && u >= g.t - .1) { const x = g.l.reduce((a, p) => a + p.x, 0) / g.l.length, k = (u - g.t) / STEP; return shot(x, g.l[0].h + .75, 0, (x < 0 ? -.35 : .35) * (1 - k * .7), .1, 2 + (g.l.length - 1) * 1.4 - k * .3, 3.1 - k * .25); }
        if (u < F.t) { const k = (u - F.sus) / HOLD; return shot(0, 3.4 - k * .4, 0, Math.sin(u * .9) * .28, .02, 4.6 - k * 1.3, 5 - k * 1.2); }
        const k = io((u - F.t - 1.7) / 1.5), a = shot(X1, H1 + 1.15, 0, -.16 + (u - F.t) * .05, -.02, Math.max(2.1, P.win.length * 1.3), 4); return a.map((v, i) => mix(v, fin[i], k)); }
      let first = 0; S.loop((t) => {
        if (wait && ++first > 2) { wait = 0; base = performance.now(); } const u = Math.min(now(), 1e6), w = gl.clientWidth || 1, h = gl.clientHeight || 1, W = u - F.t, lit = cl(W / .25), pan = io((u - P.END + .9) / .9); beams.forEach((b, i) => { b.visible = lit < 1; const s = P.g.find((g) => g.k > 1 && u >= g.t && u < g.t + STEP); b.material.opacity = (s ? .07 : .2) * (1 - lit); if (s) aim(b, s.l[0].x + Math.sin(u * 3 + i) * .3, 0); else { const c = cl((u - F.sus - 1.7) / 1.5); aim(b, mix(Math.sin(u * (2 + i * .5) + i * 2) * 5, X1, c), mix(Math.cos(u * 1.7 + i) * 3, 0, c)); } });
        sky.copy(night).lerp(day, lit); S.scene.background.copy(sky); S.scene.fog.color.copy(sky); const dim = u >= F.sus && W < 0 ? .5 : .95; hemi.intensity = mix(dim, 1.7, lit); S.sun.intensity = mix(dim, 2.1, lit); ray.visible = W > 0; ray.rotation.z = t * .12; ray.scale.setScalar(.2 + back(W / .6) * .9); ray.position.set(X1, H1 + 2.5, -20);
        A.forEach((a) => { const { p, G, g, h: H } = a, L = u - a.land, one = G.k === 1, r = one ? cl(W / .22) : cl((u - G.t + .1) / .5); g.position.y = r <= 0 ? -9 : mix(-p.h - .6, 0, back(r)); const sq = L > 0 && L < .45 ? Math.sin(L / .45 * Math.PI) * Math.exp(-L * 4) * .35 : 0; H.visible = u > (one ? F.t : G.t + .3); let x = p.x, y = p.h, z = p.z, ry = 0, rz = 0; H.scale.set(1.05 + sq * .4, 1.05 - sq, 1.05 + sq * .4);
          if (L < 0 && H.visible) { const k = cl(one ? 1 + L / .35 : 1 + L / (LAND - .05)); if (one || G.way === 'drop') { y = p.h + (1 - k * k) * (one ? 16 : 11); ry = (1 - k) * 14; } else if (G.way === 'arc') { x = p.x + a.d * (1 - k) * 9; y = p.h * k + Math.sin(k * Math.PI) * 5.5 - (1 - k) * 1; rz = -a.d * (1 - k) * 12.56; } else if (G.way === 'ball') { const q = cl(k / .62), j = cl((k - .62) / .38); x = p.x + a.d * (1 - q) * 9; z = p.z + 2.9 * (1 - j); y = mix(2.3, p.h, j) + Math.sin(j * Math.PI) * 2.2; ry = -a.d * 1.2 * (1 - j); } else { const j = cl((k - .55) / .45); H.visible = k > .55; y = p.h + .2 * (1 - j) + Math.sin(j * Math.PI) * 3.4; ry = j * 6.28; } H.anim(G.way === 'ball' && k < .62 ? 'run' : 'fall').mood('shock'); if (one || G.way === 'arc') S.puff(x, y + 1, z, one ? ['#F7C94B', '#FFF6E3', '#E8593F'] : PAPER, 2, 1.6); }
          else if (H.visible) { const Q = one ? L % 6 : L; H.mood(!one && L > .3 && L < 1 ? 'wink' : 'happy'); if (one) { H.anim('cheer'); if (Q > 3.6 && Q < 4.5) { const k = (Q - 3.6) / .9; y += Math.sin(k * Math.PI) * 1.5; ry = io(k) * 6.283; } } else { H.anim(W > .3 ? 'cheer' : G.k === 2 ? 'cheer' : 'wave'); if (W > .3) ry = Math.atan2(X1 - p.x, 5) * .8; } }
          if (L >= 0 && !hit[p.id]) { hit[p.id] = 1; if (L < .5) { S.puff(p.x, p.h + .2, p.z - .7, one ? PAPER : ['#fff', COL[p.place], C.kraft], one ? 46 : 20, one ? 8 : 5); S.shake(one ? .8 : .35); shock.userData = { t: u, x: p.x, y: p.h, z: p.z }; } }
          H.position.set(x, y, z); H.rotation.set(0, ry, rz); H.tick(t);
          if (a.b) { const k = u - G.t; if (G.way === 'ball') { const q = cl(k / ((LAND + .25) * .7)), e = Math.max(0, k - .85); a.b.visible = k > 0 && e < 2; const bx = p.x + a.d * (1 - q) * 9 - a.d * e * 11; a.b.position.set(bx, 1.17, p.z + 2.9); a.b.rotation.z = -bx * .85; } else { const e = L + .3; a.b.visible = k > .25 && e < .5; a.b.position.set(p.x + (k > .25 && e < 0 ? Math.sin(u * 60) * .09 : 0), p.h, p.z); a.b.scale.setScalar(back((k - .25) / .25) * (1 - cl(e / .5))); } }
          if (a.c) { const e = L - .75; a.c.visible = e > 0; const k = out(e / .5), bob = H.children[0].position.y; a.c.position.set(x, mix(p.h + 9, y + H.top * 1.05 + .4, k) + (k === 1 ? bob : 0), z + .1); a.c.rotation.y = (1 - k) * 9 + Math.sin(t * 1.6) * .5; if (e > .45 && !hit['c' + p.id]) { hit['c' + p.id] = 1; if (e < 1) S.puff(x, y + 3.4, z, ['#F7C94B', '#fff'], 16, 4); } } });
        mob.forEach((m, i) => { const q = m.userData, k = cl((W - .9 - i * .12) / 1.1); m.visible = W > .9; m.position.set(q.x + q.s * (1 - k) * 9, 0, q.z); m.rotation.y = k < 1 ? -q.s * 1.4 : Math.PI + (q.x - X1) * .09; m.anim(k < 1 ? 'run' : i % 3 === 1 ? 'wave' : 'cheer').mood('happy').tick(t + i); });
        const sh = shock.userData; if (sh && sh.t !== undefined) { const e = u - sh.t; shock.visible = e >= 0 && e < .6; shock.position.set(sh.x, sh.y + .06, sh.z); shock.scale.setScalar(1 + out(e / .6) * 5); shock.material.opacity = 1 - cl(e / .6); }
        if (W > .4 && Math.random() < (W < 6 ? .5 : .1)) S.puff((Math.random() - .5) * P.W * 2.4, H1 + 5.5, -1 + Math.random() * 2, PAPER, 1, .6);
        const c = camera(u); S.look(c.slice(0, 3), c.slice(3)); if (o.wide) S.cam.setViewOffset(w, h, w * .17 * pan, 0, w, h); 
      });
    }
    return { skip, get plan() { return P; }, get S() { return S; }, stop() { live = false; clearInterval(iv); Snd.hush(); if (S) S.stop(); S = null; } };
  }
  return { play, plan, pts };
})();
