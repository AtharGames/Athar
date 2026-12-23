/* =========================================================
   خبصة | حبشة (الغميضة)
   مزرعة كبيرة في الدلم. الشرطي يعدّ وهو مغمّض، والباقون يختبئون أو يتنكّرون بشكل خروف أو تبن أو برميل…
   ضربة العصا الإسفنج تكشفك وتدوّخك، والضربة الثانية تمسكك فتصير شرطيًا وتبحث معه. وكل فترة يصفّر كل المختبئين.
     w = { id الضارب, to, z: 1 ضربة | 2 مسك, t }     m.k = شكل التنكّر (0 = بلا)
     f = { o, n ثواني النجاة أو عدد من مسكهم, t وقت المسك, d: 0 مختبئ نجا، 1 شرطي من البداية، 2 مُسك وصار شرطيًا }
   ========================================================= */
(() => {
  'use strict';
  const { cl, pick, buzz } = Realm, HIDE = 20000, REV = 6500, DIZ = 1100, SAFE = 800, TURN = 2600, REACH = 2.7, SWING = 850;
  const seekT = (n) => (n <= 3 ? 110000 : n <= 5 ? 140000 : n <= 7 ? 165000 : 190000), time = (n) => HIDE + seekT(n);
  const COPS = (n) => (n <= 5 ? 1 : n <= 8 ? 2 : 3);
  // الشرطة تدور على اللاعبين: كل جولة ناس غيرهم
  const cops = (s) => { const l = Core.shuffle(Core.actOf(s).slice().sort(), Core.rng(s.seed + 'cop' + s.gm)), k = COPS(l.length), i = s.r + (s.duel ? s.duel.i : 0); return [...Array(k)].map((_, j) => l[(i * k + j) % l.length]); };
  // لحظات الصفير: بعد نصف دقيقة من البحث، ثم كل 22 ثانية، وفي آخر نصف دقيقة كل 9
  const pings = (d) => { const o = []; let t = HIDE + 30000; while (t < d - 3000) { o.push(t); t += d - t < 40000 ? 9000 : 22000; } return o; };

  function replay(s, W) {
    const l = Core.actOf(s), c0 = cops(s), st = { cop: {}, since: {}, by: {}, rev: {}, n: {}, over: 0, left: 0 }; l.forEach((i) => { st.n[i] = 0; if (c0.includes(i)) { st.cop[i] = 1; st.since[i] = 0; } }); st.first = c0;
    const left = () => l.filter((i) => !st.cop[i]).length;
    for (const e of W) { if (st.over || !st.cop[e.id] || !(e.to in st.n) || st.cop[e.to] || e.t < HIDE) continue; const r = st.rev[e.to] || -1e9; if (e.t - r < SAFE) continue; if (e.z === 2 && e.t - r < REV) { st.cop[e.to] = 1; st.since[e.to] = e.t; st.by[e.to] = e.id; st.n[e.id]++; if (!left()) st.over = e.t; } else st.rev[e.to] = e.t; }
    st.left = left(); return st;
  }
  const fresh = (st, id, t) => st.cop[id] && st.since[id] > 0 && t - st.since[id] < TURN, shown = (st, id, t) => t - (st.rev[id] === undefined ? -1e9 : st.rev[id]) < REV;
  const hidden = (X, id, q) => { const z = Farm.zoneAt(X.M, q.x, q.z); if (!z || id === X.me) return false; const e = X.eye; if (!e) return false; if (z.soft) return Math.hypot(q.x - e.x, q.z - e.z) > 5.5; return Farm.zoneAt(X.M, e.x, e.z) !== z && Math.hypot(q.x - e.x, q.z - e.z) > 8; };
  const zone = (c) => Farm.zoneAt(c.M, c.B.x, c.B.z);
  const SAY = { hit: ['انكشفت!', 'طااخ! دوّخك', 'لقاك!'], got: ['صرت شرطي!'], real: ['هذا حقيقي!', 'مسكين وش ذنبه!', 'مو هو!'], cat: ['مسكته!', 'كفو يا شرطي!', 'وقع في الفخ!'] };

  const campus = (M) => M.env === window.Imam;
  const R = {
    theme: (E, M) => (campus(M) ? Imam.theme(E) : Object.assign({}, E.themes.ahsa, { ground: '#D8C08A', bounce: '#dfe0a4' })),
    // المكان من اختيار القائد: «habsha.1» في gs = سكن جامعة الإمام، وغيره مزرعة الدلم
    map: (s) => { const n = Core.actOf(s).length; return Core.opt(s, 'habsha') === 1 ? Imam.map(s.seed + s.gm, Imam.size(n, true), true) : Farm.map(s.seed + s.gm, n); },
    paint(M, x, X, U, W) { // تربة ومزارع وطرق
      if (campus(M)) return Imam.paint(M, x, X, U, W);
      const r = Core.rng('soil'), el = (a, b, w, d, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(X(a), X(b), w * U, d * U, 0, 0, 7); x.fill(); }, box = (q, c, m = 0, e = 1.2) => { x.fillStyle = c; x.beginPath(); x.roundRect(X(q.x - q.w / 2 - m), X(q.z - q.d / 2 - m), (q.w + m * 2) * U, (q.d + m * 2) * U, e * U); x.fill(); }, S = M.S, A = M.at;
      x.fillStyle = '#9CCB62'; x.fillRect(0, 0, W * U, W * U); for (let i = 0; i < 70; i++) el((r() - .5) * W, (r() - .5) * W, 2 + r() * 6, 1.5 + r() * 4, i % 2 ? '#A8D46E' : '#90BF58');
      const road = (p) => { [['#B8935A', 4.4], ['#E6CB96', 3.6]].forEach(([c, w]) => { x.strokeStyle = c; x.lineWidth = w * U; x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(X(a), X(b)) : x.moveTo(X(a), X(b)))); x.stroke(); }); };
      road([[A.post[0], A.post[1] + 3], [A.post[0] + 3.6, A.post[1] + 1], [A.post[0] + 3.6, -8], [A.coop.x + 8, A.coop.z - 6], [2, A.towers[0][1] + 5]]); road([[-S, 10], [A.tank[0], 10], [A.post[0] + 3.6, 8], [A.barn[0] - 8, A.barn[1]]]); road([[A.post[0], A.post[1] + 3], [A.house[0], A.house[1] - 4.5], [A.tent[0], A.tent[1] + 4]]); road([[A.barn[0], A.barn[1] - 8], [A.pen.x, A.pen.z + A.pen.d / 2 + 2]]);
      M.zone.forEach((q) => { if (q.k === 'wheat') { box(q, '#A97B2C', .5); box(q, '#D3A33E'); x.fillStyle = '#C1912F'; for (let a = q.x - q.w / 2 + 1; a < q.x + q.w / 2; a += 1.5) x.fillRect(X(a), X(q.z - q.d / 2 + .4), .35 * U, (q.d - .8) * U); } else if (q.k === 'green') { box(q, '#8A6238', .3, .3); } });
      box(A.pen, '#D9BE86', 0, .4); box(A.coop, '#E0C68F', 0, .4); box(A.patch, '#A9793F', .4); x.fillStyle = '#8F6431'; for (let i = 0; i < 5; i++) x.fillRect(X(A.patch.x - A.patch.w / 2), X(A.patch.z - A.patch.d / 2 + .7 + i * 1.4), A.patch.w * U, .5 * U);
      A.palm.forEach((p) => el(p.x, p.z, 1.5, 1.5, '#B99258')); A.towers.forEach(([a, b]) => el(a, b, 3.4, 3.2, '#E9D2A0')); el(A.tent[0], A.tent[1], 5.6, 5, '#E9D2A0'); el(A.house[0], A.house[1], 7, 6, '#E9D2A0'); el(A.post[0], A.post[1] + 2, 5, 5, '#D7D2C6');
      x.strokeStyle = '#6E5231'; x.lineWidth = .5 * U; x.strokeRect(X(-S), X(-S), S * 2 * U, S * 2 * U);
    },
    marks(M, x, P, k) { if (campus(M)) return Imam.marks(M, x, P, k); x.lineWidth = 2; x.strokeStyle = '#2B2118'; const b = (p, w, d, c) => { x.fillStyle = c; x.fillRect(P(p[0] - w / 2), P(p[1] - d / 2), w * k, d * k); x.strokeRect(P(p[0] - w / 2), P(p[1] - d / 2), w * k, d * k); }, A = M.at; b(A.barn, 15, 10, '#C65A43'); b(A.house, 8, 6, '#D9A66A'); b(A.tank, 8, 6, '#4DB2E3'); b(A.post, 5, 5, '#3E6FB8'); b(A.tent, 6, 5, '#3B322C'); A.towers.forEach((p) => { x.fillStyle = '#EBC791'; x.beginPath(); x.arc(P(p[0]), P(p[1]), 2.4 * k, 0, 7); x.fill(); x.stroke(); }); },
    build(V, X) {
      const after = () => { X.beasts = M.npc.map((a) => ({ id: 'n' + a.i, a, make: () => X.skin(a.k) })); X.bk = {}; X.skin = (k) => { const b = X.bk[k] || (X.bk[k] = K.bake(K.lod(X.O[k]))); const g = new K.T.Group(); g.add(b.clone()); return g; }; X.pg = pings(X.s.d); X.pi = X.pg.filter((t) => t < X.now()).length; X.stars = {}; };
      const { K, E, M, S } = V; if (campus(M)) { X.O = Imam.build(V, X, true); return after(); }
      const A = M.at, O = X.O = Farm.kit(K, E), stat = (o, x, z, ry = 0, y = 0) => { const b = K.bake(o); b.position.set(x, y, z); b.rotation.y = ry; return V.add(b); };
      // ثابت المعالم
      stat(O.barn(), A.barn[0], A.barn[1]); X.roof = [[M.zone.find((z) => z.k === 'barn'), stat(O.barnRoof(), A.barn[0], A.barn[1])]]; M.zone.filter((z) => z.k === 'green').forEach((z) => { stat(O.green(), z.x, z.z); X.roof.push([z, stat(O.greenRoof(), z.x, z.z)]); });
      const tw = stat(E.tent(6.4, 2.7, 5), A.tent[0], A.tent[1]); X.roof.push([M.zone.find((z) => z.k === 'tent'), tw]); const rug = K.box(5, .04, 3.8, '#B5453B', 0); rug.position.set(A.tent[0], .05, A.tent[1]); V.add(rug); stat(E.clayHouse(8, 3.6, 6), A.house[0], A.house[1], Math.PI); stat(O.tank(), A.tank[0], A.tank[1]); stat(O.tractor(), A.tractor[0], A.tractor[1]); stat(O.post(), A.post[0], A.post[1]); stat(O.well(), A.well[0], A.well[1]);
      A.towers.forEach(([x, z]) => stat(E.pigeonTower(2.1, 7.4), x, z)); const sg = K.label('الشرطة', { h: .8, bg: '#F7C94B' }); sg.position.set(A.post[0], 4.4, A.post[1] + 1.8); V.add(sg);
      { const g = new K.T.Group(); A.fence.forEach((f) => { const o = O.fence(f.l); o.position.set(f.x, 0, f.z); if (f.v) o.rotation.y = Math.PI / 2; g.add(o); }); V.add(K.bake(g)); }
      const by = {}; M.prop.forEach((p) => (by[p.k] = by[p.k] || []).push(p)); Object.keys(by).forEach((k) => V.many(O[k], by[k], 58)); [3.8, 4.8].forEach((h, i) => V.many(() => E.palm(h), A.palm.filter((_, j) => j % 2 === i), 78, 40));
      const r = Core.rng('wh'), wh = []; M.zone.filter((z) => z.k === 'wheat').forEach((z) => { for (let a = z.x - z.w / 2 + .7; a < z.x + z.w / 2 - .4; a += 1.25) for (let b = z.z - z.d / 2 + .7; b < z.z + z.d / 2 - .4; b += 1.25) wh.push({ x: a + (r() - .5) * .5, z: b + (r() - .5) * .5, ry: r() * 6.28, s: .95 + r() * .25 }); }); V.many(O.wheat, wh, 42);
      const tf = []; for (let i = 0; i < 260; i++) { const a = (r() - .5) * M.S * 1.96, b = (r() - .5) * M.S * 1.96; if (M.free(a, b, .8) && !Farm.zoneAt(M, a, b)) tf.push({ x: a, z: b, ry: r() * 6, s: 1.2 }); } V.many(() => K.tuft(), tf, 34); V.many(() => K.flower(K.C.yel), tf.filter((_, i) => i % 5 === 0).map((p) => ({ x: p.x + .5, z: p.z + .4 })), 30);
      // سور العالم وما وراءه
      const wl = []; for (let i = -M.S; i < M.S; i += 6) [[i + 3, -M.S - .6, 0], [i + 3, M.S + .6, 0], [-M.S - .6, i + 3, Math.PI / 2], [M.S + .6, i + 3, Math.PI / 2]].forEach(([x, z, ry]) => wl.push({ x, z, ry })); V.many(() => E.wall(6.1, 1.9, .7), wl, 90); const far = new K.T.Group(); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, d = M.S * 1.32 + 14 + (i % 3) * 5, o = i % 4 === 0 ? E.cliff(16, 7, 4) : i % 4 === 2 ? E.dune(26, 5, 12, '#E3C083') : E.palm(6.5); if (i % 4 === 0) o.rotation.y = Math.atan2(-Math.sin(a), -Math.cos(a)); o.position.set(Math.sin(a) * d, 0, Math.cos(a) * d); far.add(o); } V.add(K.bake(far));
      after();
    },
    start(s, id) { const M = R.map(s), c = cops(s), i = c.indexOf(id), p = M.at.post; if (i >= 0) return [p[0] - 1.6 + i * 1.7, p[1] + 3.4, Math.PI]; const l = Core.actOf(s).filter((k) => !c.includes(k)), j = l.indexOf(id), a = j / l.length * 2.6 - 1.3; const o = M.clear({ x: p[0] + Math.sin(a) * 9, z: p[1] + 3 + Math.cos(a) * 8 }); return [o.x, o.z, a]; },
    yaw: (X) => (X.B ? X.B.a : 0),
    replay,
    speed(X, id, t) { const st = X.st; if (t < 600 || (st.over && t > st.over + 900)) return 0; if (st.cop[id]) return t < HIDE || fresh(st, id, t) || t < (X.mem['z' + id] || 0) ? 0 : X.c.p[id] && X.c.p[id].b ? 6.6 : 7; const d = t - (st.rev[id] === undefined ? -1e9 : st.rev[id]); if (d < DIZ) return 0; if (d < 3600) return 7.7; const k = R.form(X, id, t); return 6.5 * (k ? X.M.env.SKINS[k - 1].v : 1); },
    // شكل التنكّر الحالي (0 = بلا)
    form(X, id, t) { const st = X.st; if (st.cop[id] || shown(st, id, t)) return 0; if (id === X.me) return X.k || 0; const m = X.bots[id] && X.c.boss() ? X.bots[id].m : null; return m ? m.k || 0 : ((X.act(id).m || {}).k | 0); },
    extra(X, id) { return { k: R.form(X, id, X.now()) }; },
    watch: (X) => X.ids.filter((i) => X.st.cop[i]),
    // من أمامي؟ مختبئ، أو شيء حقيقي
    target(X, id, B) { const t = X.now(), fx = Math.sin(B.a), fz = Math.cos(B.a); let best = null, bd = 9; const near = (x, z, q) => { const dx = x - B.x, dz = z - B.z, d = Math.hypot(dx, dz) - q; return d < REACH - .9 && (d < .5 || (dx * fx + dz * fz) / (d + q || 1) > .25) ? d : 99; }; X.ids.forEach((i) => { if (X.st.cop[i]) return; const p = id === X.me ? X.at(i) : X.real(i), d = near(p.x, p.z, .6); if (d < bd) { bd = d; best = { to: i }; } }); if (best) return best; for (const a of X.M.npc) { const b = Farm.beast(X.M, a, t), d = near(b.x, b.z, .5); if (d < bd) { bd = d; best = { real: 1, x: b.x, z: b.z, k: a.k }; } } if (!best) for (const p of X.M.prop) { const d = near(p.x, p.z, .6); if (d < bd) { bd = d; best = { real: 1, x: p.x, z: p.z, k: p.k }; } } return best; },
    strike(X, id, B) { const t = X.now(), g = X.mem['g' + id] || 0; if (t < g || !X.st.cop[id] || t < HIDE || fresh(X.st, id, t)) return null; X.mem['g' + id] = t + SWING; const q = R.target(X, id, B); if (q && q.to) { X.send({ id, to: q.to, z: shown(X.st, q.to, t) ? 2 : 1 }); return q; } if (q) X.mem['z' + id] = t + 1000; return q; },
    enter(X) {
      const V = X.V, hit = Live.btn(V.F, 'اضرب', 'hit', () => { const t = X.now(); if (!X.st.cop[X.me] || t < (X.mem['g' + X.me] || 0) || R.speed(X, X.me, t) === 0) return; X.sw = t; const q = R.strike(X, X.me, X.B); if (!q) return Snd.play('cloth', .8, 1.5); Snd.play('thud', .8, 1.5); buzz(30); if (q.real) { V.pop(q.x, 2.4, q.z, pick(SAY.real), 'red', 1300); V.S.puff(q.x, 1, q.z, ['#F2C95A', '#FFF6E3'], 8, 3); const v = X.M.env.VOICE[q.k]; if (v) Snd.play(v, .9); } }),
        wear = Live.btn(V.F, 'تنكّر', 'wear', () => (X.tray ? shut() : tray()), 'blue'), shut = () => { if (X.tray) X.tray.remove(); X.tray = null; };
      const set = (k) => { shut(); if (X.st.cop[X.me] || shown(X.st, X.me, X.now())) return; X.k = k; Snd.play(k ? 'cloth' : 'lid', .9, 1.2); V.S.puff(X.B.x, 1, X.B.z, ['#FFF6E3', '#F7C94B', '#8AD3F0'], 12, 4); };
      function tray() { X.pics = X.pics || X.M.env.SKINS.map((q) => { const g = new V.K.T.Group(); g.add(X.O[q.k]()); return V.shot(g); }); const d = X.tray = document.createElement('div'); d.className = 'w-skins'; d.innerHTML = X.M.env.SKINS.map((q, i) => `<button type="button" data-k="${i + 1}" aria-pressed="${X.k === i + 1}"><img alt="" src="${X.pics[i]}">${q.n}</button>`).join('') + `<button type="button" data-k="0" aria-pressed="${!X.k}"><div style="height:74%">${Cast.svg(X.c.p[X.me].av, 'happy', false)}</div>أنا</button>`; d.querySelectorAll('button').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); set(+b.dataset.k); })); V.F.append(d); Snd.play('card', .8); }
      X.k = ((X.act(X.me).m || {}).k | 0) || 0; X.shut = shut; X.hit = hit; X.wear = wear; X.btns = [hit, wear]; const kd = (e) => { if (e.repeat || (e.target && /INPUT/.test(e.target.tagName))) return; if (e.code === 'Space') { e.preventDefault(); (X.st.cop[X.me] ? hit : wear).el.dispatchEvent(new PointerEvent('pointerdown', { cancelable: true })); } }; addEventListener('keydown', kd); X.off = () => { removeEventListener('keydown', kd); shut(); };
      const d = document.createElement('div'); d.className = 'w-cover'; d.hidden = true; d.innerHTML = '<h2>أنت الشرطي، غمّض وعدّ!</h2><b></b><p>الضربة الأولى تكشفه، والثانية تمسكه.<br>لا تضرب الحيوانات الحقيقية!</p>'; V.F.append(d); X.cover = d;
      if (X.now() < HIDE - 4000) { const i = document.createElement('div'); i.className = 'intro'; i.style.zIndex = 6; i.innerHTML = X.st.cop[X.me] ? '' : `<b>اختبئ!</b><span>أو تنكّر بشكل شيء من ${X.M.env.LOOK}</span>`; V.F.append(i); setTimeout(() => i.remove(), 2600); }
    },
    // أخبار السجل: ضربات ومسك
    news(X, a, b, t) { const V = X.V; if (!V) return; X.ids.forEach((i) => { const p = X.at(i), me = i === X.me; if (b.rev[i] !== a.rev[i] && t - b.rev[i] < 2500) { V.S.puff(p.x, 1.4, p.z, ['#F7C94B', '#FFF6E3', '#E8593F'], 16, 5); if (me) { X.k = 0; X.shut(); V.shout(pick(SAY.hit), 'red', 1500); V.S.shake(.5); buzz([40, 40, 80]); Snd.play('thud', 1); } else { V.pop(p.x, 2.6, p.z, 'انكشف!', 'red', 1300); const e = V.ear(p.x, p.z); Snd.play('thud', e.v, 1.2, e.p); } }
      if (b.cop[i] && !a.cop[i] && t - b.since[i] < 3000) { V.S.puff(p.x, 1.6, p.z, ['#3E6FB8', '#F7C94B', '#fff'], 26, 6); const by = b.by[i]; if (me) { X.shut(); X.k = 0; V.shout(SAY.got[0], 'gold', 2400); buzz([60, 40, 60]); Snd.play('stamp', 1); } else if (by === X.me) { V.shout(pick(SAY.cat), 'gold', 1800); Snd.play('stamp', 1); } else { V.pop(p.x, 3, p.z, `${X.c.nm(i)} صار شرطي`, 'mini', 2000); Snd.play('stamp', .5); } } }); if (b.over && !a.over) { V.shout(b.cop[X.me] && b.first.includes(X.me) ? 'مسكتوهم كلهم!' : 'انمسك الكل!', 'gold', 2600); Snd.play('win', .6); } },
    look(X, id, q, t) {
      const st = X.st, me = id === X.me, K = X.V.K, av = (X.c.p[id] || {}).av || '00', cop = st.cop[id], my = X.me && !st.cop[X.me], k = R.form(X, id, t), g = me ? X.sw : (X.act(id).m || {}).g, was = X.mem['c' + id];
      if (cop && !fresh(st, id, t)) { const o = { key: 'cop', make: () => K.hero(av, { hat: 5, stick: 1 }), name: X.me === id ? '' : X.name(id), col: '#A9C4F0', mood: t < (X.mem['z' + id] || 0) ? 'dizzy' : t < HIDE ? 'sleep' : 'sly', hide: hidden(X, id, q) && !st.cop[X.me] ? false : false }; const sw = me ? X.sw : X.mem['s' + id]; if (sw && t - sw < 420) o.anim = 'swing'; return o; }
      const hero = { key: 'me', make: () => K.hero(av), mood: shown(st, id, t) || fresh(st, id, t) ? 'dizzy' : 'sly' }; if (fresh(st, id, t)) return Object.assign(hero, { anim: 'fall', name: me ? '' : X.name(id) });
      const o = k ? { key: 'k' + k, make: () => X.skin(X.M.env.SKINS[k - 1].k), top: X.M.env.SKINS[k - 1].top } : hero; if (shown(st, id, t) && t - st.rev[id] < DIZ) o.anim = 'fall'; if (!me && my) o.name = X.name(id); o.hide = !me && !my && hidden(X, id, q); return o;
    },
    frame(X, t, dt, ts) {
      const V = X.V, st = X.st, me = X.me, B = X.B, cop = me && st.cop[me], M = X.M;
      X.beasts.forEach((b) => { const p = Farm.beast(M, b.a, t); if (Math.hypot(p.x - V.cam.x, p.z - V.cam.z) > 62) return; V.actor({ id: b.id, x: p.x, z: p.z, a: b.a.k === 'camel' ? p.a - Math.PI / 2 : p.a, v: p.v, key: b.a.k, make: b.make, bob: b.a.k === 'camel' ? .25 : .6 }, ts, dt); });
      const e = X.eye; if (campus(M)) Imam.lift(X, e, V.S.cam.position); else X.roof.forEach(([z, g]) => { g.visible = !(Math.abs(e.x - z.x) < z.w / 2 + .4 && Math.abs(e.z - z.z) < z.d / 2 + .4); });
      const mz = B && zone(X); V.tip.visible = !!mz; if (mz) V.tip.position.set(B.x, 3.3 + Math.sin(ts * 5) * .15, B.z);
      if (me) { X.hit.show(!!cop && t >= HIDE); X.wear.show(!cop && !st.over); if (cop) { X.hit.cool(((X.mem['g' + me] || 0) - t) / SWING); const q = t >= HIDE && (X.tq = ts - (X.tt || 0) > .1 ? (X.tt = ts, R.target(X, me, B)) : X.tq); X.hit.say(q && q.to && shown(st, q.to, t) ? 'امسكه' : 'اضرب', q && q.to && shown(st, q.to, t) ? 'grab' : 'hit'); } else X.wear.cool(shown(st, me, t) ? 1 - (t - st.rev[me]) / REV : 0); X.cover.hidden = !(cop && t < HIDE); if (!X.cover.hidden) { const n = Math.ceil((HIDE - t) / 1000) + ''; if (X.cn !== n) { X.cn = n; X.cover.querySelector('b').textContent = n; Snd.play('tap1', .5); } } }
      // الصفير: كل مختبئ يصفّر من مكانه، والشرطة ترى اتجاه الأقرب
      const nx = X.pg[X.pi]; if (nx !== undefined && t >= nx) { X.pi++; if (t - nx < 1500) { const hid = X.ids.filter((i) => !st.cop[i]).map((i, k) => [i, X.at(i), k]).sort((a, b) => Math.hypot(a[1].x - V.cam.x, a[1].z - V.cam.z) - Math.hypot(b[1].x - V.cam.x, b[1].z - V.cam.z)); hid.forEach(([i, p, k], j) => { const s = V.ear(p.x, p.z, 75); setTimeout(() => { if (Realm.cur !== X) return; Snd.whistle(Math.max(.12, s.v) * (i === me ? .8 : 1), s.p, k); V.ring(p.x, p.z, i === me ? '#F7C94B' : '#fff', 6); }, j * 170); if (j < 3 && (cop || !me)) V.point('p' + i, p.x, p.z, '#F7C94B', ts + 2.6); X.heard = X.heard || {}; X.heard[i] = [p.x, p.z, nx]; }); } }
      const left = nx === undefined ? 0 : Math.ceil((nx - t) / 1000), cl2 = st.over ? ['خلصت الجولة', 'gold'] : t < HIDE ? [cop ? '' : `الشرطي يعدّ: ${Math.ceil((HIDE - t) / 1000)}`, 'blue'] : fresh(st, me, t) ? ['البس القبعة!', 'gold'] : left > 0 && left <= 5 ? [cop ? `بيصفّرون بعد ${left}` : `بتصفّر بعد ${left}!`, cop ? 'gold' : 'red'] : cop ? ['دوّر عليهم!', ''] : me ? [zone(X) && zone(X).soft ? X.M.env.SOFT : X.k ? 'اثبت مكانك' : 'اختبئ أو تنكّر', ''] : ['', '']; V.say(...cl2);
      V.count([['#3E6FB8', X.ids.filter((i) => st.cop[i]).length], ['#F7C94B', st.left]]);
      const D = []; X.ids.forEach((i) => { if (i === me) return; const p = X.at(i); if (cop || !me ? st.cop[i] : !st.cop[i]) D.push({ x: p.x, z: p.z, c: st.cop[i] ? '#4A7BD0' : '#F7C94B' }); }); if (B) D.push({ x: B.x, z: B.z, a: B.a, c: '#fff' }); V.map(ts, D);
      // خطر قريب: يهتز الجوال وتسمع خطواته
      if (me && !cop && t > HIDE) { let m = 99; X.ids.forEach((i) => { if (st.cop[i]) { const p = X.at(i); m = Math.min(m, Math.hypot(p.x - B.x, p.z - B.z)); } }); if (m < 11 && t > (X.hb || 0)) { X.hb = t + 380 + m * 60; Snd.play('tap1', .25 + (11 - m) * .05, .62); if (m < 7) buzz(12); } }
      if (X.sw && !X.sq) X.sq = 1; if (B && X.sw && t - X.sw < 60) { /* ضربتي تظهر عند غيري من السجل */ }
      if (B && ts > (X.wg || 0) && M.at.towers.some(([x, z]) => Math.hypot(x - B.x, z - B.z) < 5.5) && X.mem[me].v > 3) { X.wg = ts + 14; const w = M.at.towers.reduce((a, b) => (Math.hypot(a[0] - B.x, a[1] - B.z) < Math.hypot(b[0] - B.x, b[1] - B.z) ? a : b)); Snd.play('wings', .7, 1, V.ear(w[0], w[1]).p); V.S.puff(w[0], 6.5, w[1], ['#fff', '#DDE6EC', '#C9D3DA'], 22, 8); }
      if (ts > (X.am || 0)) { X.am = ts + 5 + Math.random() * 7; const b = pick(X.beasts), p = Farm.beast(M, b.a, t); if (M.env.VOICE[b.a.k]) { const s = V.ear(p.x, p.z, 34); if (s.v > .05) Snd.play(M.env.VOICE[b.a.k], s.v * .5, .95 + Math.random() * .15, s.p); } }
    },
    /* الآلي */
    bot(X, id, m, B, t) {
      const st = X.st, M = X.M, r = Math.random; if (st.cop[id]) { m.k = 0; if (t < HIDE + 300 || fresh(st, id, t)) return null;
        let q = null, bd = 99; X.ids.forEach((i) => { if (st.cop[i]) return; const p = X.real(i), d = Math.hypot(p.x - B.x, p.z - B.z), z = Farm.zoneAt(M, p.x, p.z), hid = z && (z.soft ? d > 5 : Farm.zoneAt(M, B.x, B.z) !== z && d > 6), k = R.form(X, i, t), sus = (m.sus = m.sus || {}); if (hid) return; if (k) { const mv = X.mem[i] ? X.mem[i].v : 0; if (d < 7) { if (t > (m.chk || 0)) sus[i] = Math.min(1.2, (sus[i] || 0) + (mv > 1 && M.env.SKINS[k - 1].v < .8 ? .22 : X.heard && X.heard[i] && t - X.heard[i][2] < 12000 ? .1 : .045)); if (r() > (sus[i] || 0)) return; } else return; } else if (d > 18) return; if (d < bd) { bd = d; q = p; q.id = i; } }); if (t > (m.chk || 0)) m.chk = t + 500;
        if (q) m.see = { x: q.x, z: q.z, t }; if (q && bd < 1.9 && t > (m.go || 0)) { B.a = Math.atan2(q.x - B.x, q.z - B.z); m.go = t + 950 + r() * 500; const h = R.strike(X, id, B); if (h && h.to) X.mem['s' + id] = t; return null; }
        if (m.see && t - m.see.t < 2500) { m.stop = 1.1; const v = Realm.go(m, B, M, m.see.x, m.see.z, t); if (v) return v; m.see = null; }
        if (X.heard && t > HIDE) { let h = null, hd = 1e9; Object.keys(X.heard).forEach((i) => { const p = X.heard[i]; if (st.cop[i] || t - p[2] > 14000 || (m.did || {})[i] === p[2]) return; const d = Math.hypot(p[0] - B.x, p[1] - B.z) * (1 + m.r * .5); if (d < hd) { hd = d; h = [i, p]; } }); if (h) { m.stop = 3; const v = Realm.go(m, B, M, h[1][0] + Math.sin(m.r * 9) * 3, h[1][1] + Math.cos(m.r * 9) * 3, t); if (v) return v; (m.did = m.did || {})[h[0]] = h[1][2]; } }
        m.stop = 1.5; if (!m.to || t > m.tt) { const a = r() * 6.28, d = r() * M.S * .9; m.to = [Math.sin(a) * d, Math.cos(a) * d]; m.tt = t + 12000; } const v = Realm.go(m, B, M, m.to[0], m.to[1], t); if (!v) m.to = null; return v; }
      // المختبئ: يختار مكانًا وشكلًا يناسبه
      let near = 99, cp = null; X.ids.forEach((i) => { if (st.cop[i]) { const p = X.real(i), d = Math.hypot(p.x - B.x, p.z - B.z); if (d < near) { near = d; cp = p; } } });
      if (!m.home || t > (m.mv || 1e12)) { const o = r(), A = M.at, W = M.zone.filter((z) => z.soft); m.mv = 1e12; m.set = 0; if (o < .34) { const z = pick(W); m.home = [z.x + (r() - .5) * z.w * .7, z.z + (r() - .5) * z.d * .7]; m.want = r() < .4 ? 6 : 0; } else if (o < .56) { m.home = [A.pen.x + (r() - .5) * A.pen.w * .7, A.pen.z + (r() - .5) * A.pen.d * .7]; m.want = 1; } else if (o < .7) { m.home = [A.barn[0] + (r() - .5) * 10, A.barn[1] + (r() - .5) * 5]; m.want = pick([3, 4, 5]); } else { const p = pick(M.prop), j = M.env.SKINS.findIndex((q) => q.k === p.k), a = r() * 6.28; m.home = [p.x + Math.sin(a) * 2.2, p.z + Math.cos(a) * 2.2]; m.want = j + 1; } }
      const run = t > HIDE && cp && (shown(st, id, t) ? near < 16 : near < 3.4 && !m.k && r() < .5); if (run) { m.k = 0; if (!m.fl || t > m.ft) { const a = Math.atan2(B.x - cp.x, B.z - cp.z) + (r() - .5) * 1.4, d = 16; m.fl = [cl(B.x + Math.sin(a) * d, -M.S + 3, M.S - 3), cl(B.z + Math.cos(a) * d, -M.S + 3, M.S - 3)]; m.ft = t + 1600; m.way = null; } m.stop = 1; m.mv = t + 2500; return Realm.go(m, B, M, m.fl[0], m.fl[1], t) || [Math.sin(B.a), Math.cos(B.a)]; }
      m.stop = .8; const v = Realm.go(m, B, M, m.home[0], m.home[1], t); if (v && !m.set) { m.k = near < 20 && t > HIDE ? m.want : 0; return v; } m.set = 1; m.k = m.want; if (X.pi !== m.pi) { if (m.pi !== undefined && r() < .35 && near > 14) m.mv = t; m.pi = X.pi; } return null;
    },
    final(X, st, id, t) { if (!st.over && t < X.s.d) return null; const c = st.cop[id], c0 = st.first.includes(id), T = Math.round(cl((c && !c0 ? st.since[id] : X.s.d) - HIDE, 0, 99999 * 3)); return { o: c0 ? (st.left ? 0 : 1) : c ? 0 : 1, n: c0 ? st.n[id] : c ? Math.min(999, Math.round(T / 1000)) : 999, t: Math.min(99999, Math.round(T / 10)), d: c0 ? 1 : c ? 2 + st.n[id] : 0 }; }
  };
  // ضربات غيري: من السجل
  const news0 = R.news; R.news = (X, a, b, t) => { X.ids.forEach((i) => { if (b.rev[i] !== a.rev[i] || (b.cop[i] && !a.cop[i])) { const by = b.cop[i] && !a.cop[i] ? b.by[i] : null; if (by && by !== X.me) X.mem['s' + by] = t; } }); news0(X, a, b, t); };

  function rank(s, a) {
    const l = Core.actOf(s), c0 = cops(s), v = {}, n = {}, D = time(l.length), f = (i) => (a && a[i] && a[i].f) || null, live = l.filter((i) => !c0.includes(i) && f(i) && f(i).d === 0 && f(i).o), hid = l.length - c0.length, got = hid - live.length;
    l.forEach((i) => { const x = f(i); if (c0.includes(i)) { n[i] = x ? x.n : 0; v[i] = !live.length && x ? 3000 : (hid ? got / hid : 0) * 1000 + n[i] * 40; } else if (x && x.d === 0) { v[i] = 3000; n[i] = 999; } else if (x) { n[i] = x.n; v[i] = x.t * 10 / (D - HIDE) * 900 + Math.max(0, x.d - 2) * 60; } else { v[i] = -1; n[i] = 0; } });
    const o = Realm.tidyRank(l, v, (i, p) => v[i] >= 3000 || (p === 0 && v[i] > 0)); return Object.assign(o, { n });
  }
  const UI = {
    stop: () => { Realm.stop(); if (dm) dm.stop(); dm = null; dg++; },
    html: () => '<div id="fld"></div>', play(c, el) { Realm.play(c, el, R); }, update() { const X = Realm.cur; if (X && X.sync) X.sync(); }, bot(c, id, m, late) { const X = Realm.cur; if (X && X.drive) X.drive(id, late); },
    show(c) { const S = c.s.res, c0 = cops(c.s), f = (i) => (c.a && c.a[i] && c.a[i].f) || { n: 0, d: c0.includes(i) ? 1 : 2, o: 0 }, live = Core.actOf(c.s).filter((i) => !c0.includes(i) && f(i).d === 0 && f(i).o), me = c.me && S.n[c.me] !== undefined ? f(c.me) : null, t = !live.length ? 'الشرطة مسكت الكل!' : me && me.d === 0 ? 'ما لقوك!' : live.length === 1 ? `${c.nm(live[0])} نجا وحده!` : `نجا ${live.length}!`;
      return Realm.board(c, t, (i) => { const q = f(i); return q.d === 1 ? `شرطي، ${q.n ? `مسك ${q.n}` : 'ما مسك أحد'}` : q.d === 0 ? (q.o ? 'ما انمسك' : 'طلع من الجولة') : `انمسك بعد ${q.n} ثانية${q.d > 2 ? `، ومسك ${q.d - 2}` : ''}`; }); }
  };

  /* ---------- الشرح ---------- */
  const STEPS = ['الشرطي يعدّ، اختبئ!', 'أو تنكّر بشكل شيء', 'وإن مسكك صرت معه']; let dm = null, dg = 0;
  function demo(root, av, wait, av2 = '61') {
    UI.stop(); const my = dg; root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm"><div class="field"></div></div>`; const st = (i) => { const h = root.querySelector('#dt'); if (!h) return; h.textContent = STEPS[i]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= i)); }; wait(3000, () => st(1)); wait(6200, () => st(2));
    if (!W3.ok()) { root.querySelector('.field').innerHTML = `<div style="width:60%;margin:20% auto">${Cast.svg(av, 'sly')}</div>`; return; }
    W3.load().then((K) => { if (my !== dg || !root.isConnected) return; const E = Land(K), O = Farm.kit(K, E), S = dm = K.stage(root.querySelector('.field'), { theme: E.themes.ahsa, fov: 36, reach: 14 }), put = (o, x, z, ry = 0) => { const b = K.bake(o); b.position.set(x, 0, z); b.rotation.y = ry; S.add(b); return b; }, Cr = Core.rng('d'); for (let i = 0; i < 46; i++) put(O.wheat(), -5.4 + Cr() * 4.4, -4.6 + Cr() * 5, Cr() * 6); put(O.hay(), 4.2, -3.6, .4); put(O.barrel(), 5.4, -1.2); put(O.crate(), 2.6, -5); put(E.palm(4), 5.4, -6); put(E.pigeonTower(1.5, 5), -.2, -8); put(O.fence(9), 3, 3.6);
      const s1 = put(O.sheep(), 2.2, .6, 1), s2 = put(O.sheep(), 4.3, 1.4, -2), me = K.hero(av), sh = put(O.sheep(), 0, 0), cop = K.hero(av2, { hat: 5, stick: 1 }), me2 = K.hero(av, { hat: 5, stick: 1 }); [me, cop, me2].forEach((g) => S.add(g)); S.look([0, 9.6, 14.5], [0, 1.2, -1]); const t0 = performance.now(), lerp = (a, b, k) => a + (b - a) * cl(k, 0, 1); let cue = 0; const cu = (n, f) => { if (cue < n) { cue = n; f(); } };
      S.loop((t) => { const u = (performance.now() - t0) / 1000; s1.position.y = Math.abs(Math.sin(t * 3)) * .05; s2.rotation.y = -2 + Math.sin(t) * .2; const x = u < 1.6 ? lerp(-.5, -3.2, u / 1.6) : u < 3 ? -3.2 : lerp(-3.2, 1, (u - 3) / 1.2), z = u < 1.6 ? lerp(3, -2.4, u / 1.6) : u < 3 ? -2.4 : lerp(-2.4, 1.6, (u - 3) / 1.2), dis = u > 4.3 && u < 6.9; if (dis) cu(1, () => { S.puff(1, 1, 1.6, ['#FFF6E3', '#F7C94B', '#8AD3F0'], 14, 4); Snd.play('cloth', .8); }); if (u >= 6.9) cu(2, () => { S.puff(1, 1.2, 1.6, ['#F7C94B', '#fff', '#E8593F'], 18, 5); Snd.play('thud', .7); }); if (u >= 8) cu(3, () => { S.puff(1, 1.4, 1.6, ['#3E6FB8', '#F7C94B', '#fff'], 22, 5); Snd.play('stamp', .7); });
        me.visible = !dis && u < 8; sh.visible = dis; me2.visible = u >= 8; [me, sh, me2].forEach((g) => g.position.set(x, 0, z)); sh.rotation.y = 1.2; me.rotation.y = u < 1.6 ? 2.6 : u < 3 ? .4 : u < 4.3 ? .9 : .3; me.anim(u < 1.6 || (u > 3 && u < 4.2) ? 'run' : u > 6.9 ? 'fall' : 'idle').mood(u > 6.9 ? 'dizzy' : 'sly'); me2.rotation.y = .2; me2.anim('cheer').mood('happy');
        const cx = u < 3 ? 1.6 : u < 5 ? lerp(1.6, -2, (u - 3) / 2) : lerp(-2, -.4, (u - 5.8) / .8), cz = u < 3 ? 2.2 : u < 5 ? lerp(2.2, -1, (u - 3) / 2) : lerp(-1, 1.7, (u - 5.8) / .8); cop.position.set(cx, 0, cz); cop.rotation.y = u < 3 ? 0 : u < 5 ? -2.2 : u < 5.8 ? .3 : 1.5; cop.anim(u < 3 ? 'idle' : u < 5 || (u > 5.8 && u < 6.6) ? 'run' : (u > 6.7 && u < 7.2) || (u > 7.6 && u < 8.1) ? 'swing' : 'idle').mood(u < 3 ? 'sleep' : 'sly'); [me, me2, cop].forEach((g) => g.tick(t)); });
    }).catch((e) => console.warn('[khabsa] 3d', e && e.message));
  }
  Core.reg({ id: 'habsha', world: true, places: [Farm.NAME, Imam.NAME], name: 'حبشة', sub: 'الغميضة في المزرعة', time, ui: UI, demo, demoTime: 11000, rank, STEPS, done: (x) => !!(x && x.f), badge: () => '',
    RULES: ['الشرطي يغمّض ويعدّ 20 ثانية، والباقون يختبئون بين الزرع وتحت السقوف', 'زر «تنكّر» يحوّلك شيئًا من المكان: خروف أو تبن في المزرعة، وقطة أو برادة في سكن الجامعة. تحرّك وأنت متنكّر على مهلك', 'ضربة العصا الإسفنج تكشفك وتدوّخك، والثانية تمسكك وتصير شرطي وتدوّر معهم', 'كل فترة يصفّر كل المختبئين، والصوت يدل الشرطة. وإن ضرب الشرطي حيوانًا حقيقيًا يدوخ', 'من لا يُمسك حتى آخر الوقت يفوز، وإن انمسك الكل فازت الشرطة. والشرطي يتغيّر كل جولة'],
    T: { cops, replay, pings, HIDE, R } });
})();
