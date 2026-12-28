/* =========================================================
   خبصة | سقوط الصحون، حوش عزيمة بنجران
   صحن يتأرجح فوق برجك: تلمس الشاشة فينزل. كل ميلان يتجمّع، وإذا مال البرج طاح كله وبدأت من جديد.
   برج كل لاعب له وحده، ولا يؤثر سقوطه على أحد. وعند «قف!» لا يُحسب إلا الصحون الواقفة.
   s/0.. = { x مكان الصحن لحظة نزوله (جزء من ألف من نصف قطر الصحن)، t وقته }
   والبرج كله في replay: دالة صافية من سجل صاحبه، فتتفق الأجهزة ولو حُدّثت الصفحة.
   f = { o: بقي له شيء، n: الصحون الواقفة، t: كم مرة طاح برجه، d: ميلان البرج عند النهاية بالألف }
   ========================================================= */
(() => {
  'use strict';
  const START = 2300, PLAY = 30000, END = START + PLAY, TIME = END + 2900, FALL = 200, DIZ = 950, AMP = 1.22, SNAP = .075;
  const SIZE = [1, 1, .94, 1, .88, 1, .94, .84, 1, .9, 1, .84], wOf = (n) => (n === 0 ? 1.06 : SIZE[n % SIZE.length]); // مقاسات الصحون بالتتابع، واحدة للجميع
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (a) => a[Math.random() * a.length | 0], back = (k) => { k = cl(k, 0, 1); return 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); };
  const buzz = (n) => { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };
  const num = (n) => (n === 0 ? 'ولا صحن' : n === 1 ? 'صحن واحد' : n === 2 ? 'صحنين' : n <= 10 ? `${n} صحون` : `${n} صحن`), times = (n) => (n === 1 ? 'مرة' : n === 2 ? 'مرتين' : n <= 10 ? `${n} مرات` : `${n} مرة`);

  /* ---------- البرج ---------- */
  const lim = (n) => Math.max(.42, .86 - .02 * n); // كل ما طال البرج قلّ الميلان المسموح
  // أكبر ميلان: مركز ثقل كل ما فوق صحن، بالنسبة إلى ذاك الصحن
  function lean(P) { let m = 0, sum = 0; for (let i = P.length - 1; i > 0; i--) { sum += P[i].x; const e = (sum / (P.length - i) - P[i - 1].x) / P[i - 1].w; if (Math.abs(e) > Math.abs(m)) m = e; } return m; }
  const list = (x) => { const s = (x && x.s) || {}; return Object.keys(s).filter((k) => s[k]).map((k) => ({ k: +k, x: s[k].x / 1000, t: s[k].t })).sort((a, b) => a.k - b.k); };
  /* log: { t وقت الاستقرار، e: 'in' | 'snap' | 'slip' | 'fall'، n عدد الصحون قبل السقوط، d جهته، P الصحون التي طاحت } */
  function replay(L, until = Infinity) {
    const st = { P: [], log: [], falls: 0, m: 0, dz: 0, best: 0 }; let last = -9e3;
    L.forEach((q) => { const t = q.t + FALL; if (t > until || q.t < START || q.t > END || q.t < st.dz || q.t - last < FALL) return; last = q.t; const w = wOf(q.k), T = st.P, top = T[T.length - 1], dx = top ? q.x - top.x : 0, c = q.k % 5;
      if (top && Math.abs(dx) > top.w * 1.02) { st.log.push({ t, e: 'slip', x: q.x, w, c, d: Math.sign(dx), n: T.length }); return; }
      const snap = top && Math.abs(dx) <= SNAP; T.push({ x: top ? (snap ? top.x : q.x) : q.x * .35, w, c, t }); st.best = Math.max(st.best, T.length); st.m = lean(T);
      if (Math.abs(st.m) > lim(T.length)) { st.log.push({ t, e: 'fall', n: T.length, d: Math.sign(st.m), P: T.slice() }); st.P = []; st.m = 0; st.falls++; st.dz = t + DIZ; } else st.log.push({ t, e: snap ? 'snap' : 'in', n: T.length }); });
    return st;
  }
  const res = (st) => ({ o: st.P.length ? 1 : 0, n: st.P.length, t: st.falls, d: Math.round(Math.abs(st.m) * 1000) });
  function rank(s, a) {
    const l = Core.actOf(s), v = {}; l.forEach((i) => { v[i] = res(replay(list(a && a[i]))); }); const cmp = (x, y) => v[y].n - v[x].n || v[x].d - v[y].d || v[x].t - v[y].t, ord = l.slice().sort((x, y) => cmp(x, y) || (x < y ? -1 : 1)), place = {}, half = Math.ceil(l.length / 2);
    ord.forEach((i, k) => { place[i] = k && !cmp(ord[k - 1], i) ? place[ord[k - 1]] : k; }); return { ord, place, ok: Object.fromEntries(l.map((i) => [i, place[i] === 0 || (v[i].n > 0 && place[i] < half) ? 1 : 0])), n: Object.fromEntries(l.map((i) => [i, v[i].n])) };
  }
  // سرعة الأرجحة: تزيد مع الوقت وطول البرج
  const speed = (t, n) => 2.6 + 1 * cl((t - START) / PLAY, 0, 1) + Math.min(.6, n * .03);

  /* ---------- المشهد ----------
     o: { now(), men: [{id, av, name, me}], tower(id) → { st حالة البرج, fall صحن نازل {x, w, c, k: 0..1} أو null }, swing() → { x, w, c } أو null، off(id), end() هل انتهت، top(id) هل هو الأول، ev(نوع, بيانات) } */
  const R = 1.2, TH = .235, BASE = .62, RIM = ['#E8593F', '#3E9C93', '#F2B632', '#4D86C6', '#B5688F'];
  function scene(K, host, o) {
    const { T, C } = K, E = Land(K), S = K.stage(host, { theme: E.themes.najd, fov: 31, reach: 17 }), still = K.still, solo = o.men.some((p) => p.me); S.scene.fog.near = 60; S.scene.fog.far = 140; S.sun.position.set(-9, 20, 15);
    /* نجران: بيوت طين عالية تضيق لأعلى، بأشرطة وشرفات بيضاء ونوافذ مؤطّرة */
    const fx = new T.Group(), put = (g, x, y, z, ry = 0, s = 1) => { K.at(g, x, y, z, ry); if (s !== 1) g.scale.setScalar(s); fx.add(g); return g; }, W1 = '#FFF6E3';
    const B = Rkn.open(K, S, 'salt'), plats = [], rugs = []; let X = null; // الحوش من بلندر (sets/stack.js)، وإلا فالشكل القديم
    if (!B) {
    const house = (w, h, c) => { const g = new T.Group(), n = Math.round(h / 1.9), H = h / n; for (let i = 0; i < n; i++) { const k = 1 - i * .045; g.add(K.at(K.box(w * k, H, 3 * k, i % 2 ? c[0] : c[1], .09), 0, (i + .5) * H, 0)); g.add(K.at(K.box(w * k + .1, .1, 3 * k + .1, c[2], .03), 0, (i + 1) * H - .03, 0)); if (i) { const q = w > 3.2 ? 3 : 2; for (let j = 0; j < q; j++) { const x = (j - (q - 1) / 2) * w * k / q; g.add(K.at(K.box(.62, .86, .06, W1, .03), x, (i + .48) * H, 1.5 * k + .03)); g.add(K.at(K.box(.38, .6, .06, '#5A3A24', 0), x, (i + .48) * H, 1.5 * k + .08)); } } } const k = 1 - (n - 1) * .045, m = Math.round(w * k / .62); for (let j = 0; j < m; j++) { const q = K.cone(.27, .56, W1, 4, .04); q.rotation.y = Math.PI / 4; q.position.set(-w * k / 2 + (j + .5) * w * k / m, h + .28, 1.3 * k); g.add(q); } g.add(K.at(E.door(1, 1.5), 0, 0, 1.56)); return g; };
    const CL = [['#D9A066', '#CF935A', '#EBC08A'], ['#C98C58', '#C0814D', '#E2B07A'], ['#E0AD74', '#D69F66', '#F0CB98']]; [[-14.6, 4, 8.6, 1], [-9.7, 3.4, 11.8, 0], [-5.4, 3.7, 8.8, 2], [-1.2, 3.3, 12.4, 1], [3.1, 3.8, 9.6, 0], [7.4, 3.4, 13, 2], [11.8, 3.8, 9.2, 1], [16.4, 3.6, 11.4, 0]].forEach(([x, w, h, c], i) => put(house(w, h, CL[c]), x, 0, -15 - (i % 2) * 1.6));
    put(E.wall(46, 2, .7, { c: '#CF935A' }), 0, 0, -11.6); [[-11.6, -9.6, 6.2], [10.6, -9.8, 7], [15.6, -9.4, 5.4], [-17, -9.6, 7]].forEach(([x, z, h]) => put(E.palm(h), x, 0, z)); put(E.dallah(1.1), -6.9, 0, -8.2, .5); put(E.basket(), 6.9, 0, -8.4, 0, 1.2);
    const pot = (x, z, s) => { const g = new T.Group(); g.add(K.at(K.cyl(1, .82, 1.1, '#6C7278', 18, .08), 0, .6, 0), K.at(K.cyl(1.12, 1.12, .16, '#8C9298', 18, .06), 0, 1.18, 0), K.at(K.cyl(.94, .94, .1, '#F4E2B4', 18, 0), 0, 1.24, 0)); [-1, 1].forEach((q) => g.add(K.at(K.box(.4, .14, .3, '#4E5358', .05), q * 1.16, .95, 0))); put(g, x, 0, z, 0, s); }; pot(-9.6, -6.6, 1.1); pot(9.6, -6.4, 1);
    }
    /* السفرة: أحمر بمثلثات */
    const plat = (w, h, z, d, f) => { if (B) plats.push({ w, h, z, d }); else f(); }, mat = (w, d, y, z, f) => { if (B) rugs.push({ w, d, y, z }); else f(); };
    const rug = (w, d, z) => { if (B) return rugs.push({ w, d, y: 0, z }); put(K.box(w, .08, d, '#C8402F', .05), 0, .03, z); [-1, 1].forEach((s) => { put(K.box(w - .3, .02, .16, C.cream, 0), 0, .085, z + s * (d / 2 - .26)); for (let x = -w / 2 + .5; x < w / 2 - .3; x += .8) { const t = E.tri(.62, .46, C.cream); t.rotation.x = -Math.PI / 2; t.position.set(x + .1, .09, z + s * (d / 2 - .5) + (s > 0 ? 0 : .46)); fx.add(t); } }); };
    /* أماكن الأبراج: برجي قدّام، والبقية وراه على الجانبين. وشاشة العرض صفّ أو صفّان */
    const DK = 1.75, men = o.men, oth = men.filter((p) => !p.me), m = oth.length, SP = {}; let sc = m <= 2 ? .6 : .45;
    if (solo) { SP[men.find((p) => p.me).id] = { x: 0, y: 0, z: 0, s: 1, hx: -2.55, hz: .5 }; oth.forEach((p, j) => { const far = j > 3, k = far ? j - 4 : j, sd = k % 2 ? 1 : -1, i = k >> 1, x = sd * (far ? 1.3 + i * 1.42 : m <= 2 ? 2.5 : 1.62 + i * 1.56); SP[p.id] = far ? { x, y: DK + 2.7, z: -8.2, s: .42, hx: 0, hz: 0, nc: 1 } : { x, y: DK, z: -5.2, s: sc, hx: sd * (R * sc + (m <= 2 ? .42 : .27)), hz: .35 }; }); if (m > 4) { plat(21, DK + 2.7, -8.5, 2.5, () => { put(K.box(21, DK + 2.7, 2.6, '#C98C58', .08), 0, (DK + 2.7) / 2, -8.5); put(K.box(21.2, .14, 2.8, '#EBC08A', .04), 0, DK + 2.63, -8.5); }); mat(17, 1.8, DK + 2.7, -8.3, () => put(K.box(17, .05, 1.8, '#C8402F', .04), 0, DK + 2.72, -8.3)); } rug(9.4, 3.6, 0); plat(19, DK, -5.6, 3.2, () => { put(K.box(19, DK, 3.4, '#CF935A', .08), 0, DK / 2, -5.6); put(K.box(19.2, .14, 3.6, '#EBC08A', .04), 0, DK - .07, -5.6); }); mat(15, 2.3, DK, -5.3, () => put(K.box(15, .05, 2.3, '#C8402F', .04), 0, DK + .02, -5.3)); }
    else { const two = m > 5, b = two ? m >> 1 : 0; sc = 1; oth.forEach((p, j) => { const r = j >= m - b ? 1 : 0, n = r ? b : m - b, i = r ? j - (m - b) : j; SP[p.id] = { x: (i - (n - 1) / 2) * 3.7 + (r && n === m - b ? 0 : 0), y: r ? 4.4 : 0, z: r ? -5 : 0, s: 1, hx: -1.72, hz: .6 }; }); rug(Math.max(8, (m - b) * 3.7 + 1), 3.4, 0); if (b) { plat(b * 3.7 + 2.2, 4.4, -5.4, 4, () => put(K.box(b * 3.7 + 2.2, 4.4, 4, '#CF935A', .09), 0, 2.2, -5.4)); mat(b * 3.7 + 1.4, 2.8, 4.4, -5, () => put(K.box(b * 3.7 + 1.4, .06, 2.8, '#C8402F', .05), 0, 4.43, -5)); } }
    if (B) X = Sets.stack(S, K, B, { SP, men, R, BASE, plats, rugs }); else men.forEach((p) => { const q = SP[p.id]; put(K.cyl(R * .92, R * 1.04, BASE - .08, '#8A5A33', 22, .08), q.x, q.y + (BASE - .08) / 2 * q.s, q.z, 0, q.s); put(K.cyl(R * 1.08, R * 1.08, .1, '#A86E3A', 22, .06), q.x, q.y + (BASE - .06) * q.s, q.z, 0, q.s); }); S.add(K.bake(fx));

    /* الصحون كلها في ثلاث شبكات: الخزف، وشريط الحافة الملوّن، والحد */
    const MAX = men.length * 44 + 130, prof = (l) => [[0, -l], [.5 + l, -l], [.62 + l, .03 - l * .4], [1.08 + l, .19 - l * .6], [1.2 + l, .245 - l * .2], [1.2 + l, .285 + l], [1.09, .27 + l], [.6, .11 + l], [0, .09 + l]].map((p) => new T.Vector2(p[0], p[1])), lat = (p, n = 30) => new T.LatheGeometry(p, n);
    const im = new T.InstancedMesh(lat(prof(0)), K.mat('#FFFFFF'), MAX), rim = new T.InstancedMesh(lat([[1.03, .176], [1.206, .238], [1.212, .29], [1.09, .276], [.96, .232]].map((p) => new T.Vector2(...p))), K.mat('#FEFEFE'), MAX), ink = new T.InstancedMesh(lat(prof(.055)), K.flat(K.INK, { side: T.BackSide }), MAX); im.castShadow = true; im.receiveShadow = true; [im, rim, ink].forEach((x) => { x.frustumCulled = false; S.add(x); }); rim.setColorAt(0, new T.Color('#fff'));
    const M = new T.Matrix4(), Q = new T.Quaternion(), EU = new T.Euler(), V = new T.Vector3(), W = new T.Vector3(), RC = RIM.map((c) => new T.Color(c)), HOT = new T.Color('#FF7A5C'); let cnt = 0;
    const plate = (x, y, z, s, w, c, rx = 0, rz = 0, sq = 0, hot) => { if (cnt >= MAX) return; Q.setFromEuler(EU.set(rx, 0, rz)); M.compose(V.set(x, y, z), Q, W.set(s * w * (1 + sq), s * (1 - sq * 1.6), s * w * (1 + sq))); im.setMatrixAt(cnt, M); rim.setMatrixAt(cnt, M); ink.setMatrixAt(cnt, M); rim.setColorAt(cnt, hot ? HOT : RC[c % 5]); cnt++; };
    /* الحبل الذي يحمل الصحن، وظله على رأس البرج، وسهم الميلان */
    const rope = new T.Mesh(new T.CylinderGeometry(.045, .045, 1, 6).translate(0, .5, 0), K.flat(C.ink)), legs = [0, 1, 2].map(() => rope.clone()), hook = K.ball(.13, C.yel, .06), sh = new T.Mesh(new T.CircleGeometry(1, 30), new T.MeshBasicMaterial({ color: '#2B2118', transparent: true, opacity: .26, depthWrite: false })); sh.rotation.x = -Math.PI / 2; const arr = E.extrude([[0, .5], [.8, 0], [0, -.5]], .2, C.red, .08); S.add(rope, ...legs, hook, sh, arr); const Y1 = new T.Vector3(0, 1, 0), A3 = new T.Vector3(), tie = (l, x0, y0, z0, x1, y1, z1) => { A3.set(x1 - x0, y1 - y0, z1 - z0); const n = A3.length(); l.position.set(x0, y0, z0); l.scale.set(1, n, 1); l.quaternion.setFromUnitVectors(Y1, A3.normalize()); };
    /* اللاعبون */
    const H = men.map((p) => { const q = SP[p.id], h = K.hero(p.av), z = p.me ? 1 : solo ? Math.max(.42, q.s * .86) : .92; h.scale.setScalar(z); h.position.set(q.x + q.hx, q.y, q.z + q.hz); S.add(h); const mx = solo && m > 2 ? 7 : 9, tag = p.me || !p.name ? null : K.label(p.name.length > mx ? p.name.slice(0, mx - 1) + '..' : p.name, { h: solo ? (m > 2 ? .52 : .62) : .8, top: !solo }); if (q.nc) h.visible = false; if (tag) { const w = tag.scale.x, mw = solo && m > 2 ? 1.36 : 3.2; if (w > mw) tag.scale.multiplyScalar(mw / w); tag.position.set(q.x, q.y - (solo ? .52 : -.1), q.z + (solo ? (q.nc ? 1.06 : 1.36) : 1.5)); S.add(tag); } return { p, q, h, z, tag, mood: '', seen: null, sway: 0, sq: 0, dz: -9, val: null, falls: 0 }; });
    let junk = [], live = true, cam = null, t0 = null; const mood = (v, a) => { if (v.mood !== a) { v.mood = a; v.h.mood(a); } }, topY = (n, s) => (BASE + n * TH) * s;
    const fling = (v, P, d, all) => { const q = v.q, s = q.s; P.forEach((p, i) => { if (junk.length > 120) return; const f = all ? i / Math.max(1, P.length) : 1; junk.push({ x: q.x + p.x * R * s, y: q.y + topY(p.y !== undefined ? p.y : i, s), z: q.z, vx: d * (1.4 + f * 4.2 + Math.random()) * s, vy: (1 + f * 2.2 + Math.random() * 1.5) * s, vz: (Math.random() - .7) * 2.4 * s, rx: 0, rz: 0, wx: (Math.random() - .5) * 6, wz: -d * (2 + Math.random() * 5), s, w: p.w, c: p.c, t: 0, fl: q.y }); }); };
    S.loop((t, dt) => {
      if (!live) return; if (X) X.tick(t); const n = o.now(), done = o.end(); cnt = 0; let myTop = 0, tall = 0; if (t0 === null) t0 = t;
      H.forEach((v, j) => {
        const { st, fall } = o.tower(v.p.id), q = v.q, s = q.s, P = st.P, k = P.length; tall = Math.max(tall, q.y + topY(k, s)); if (v.p.me) myTop = topY(k, s);
        if (v.seen === null) v.seen = st.log.length; while (v.seen < st.log.length) { const e = st.log[v.seen++]; v.sq = 1; if (e.e === 'fall') { v.dz = t; v.sway = 0; v.falls++; fling(v, e.P, e.d, 1); if (v.p.me) S.shake(.35); } else if (e.e === 'slip') fling(v, [{ x: e.x, y: e.n + .4, w: e.w, c: e.c }], e.d); o.ev(e.e, { me: !!v.p.me, id: v.p.id, e, x: q.x + (P.length ? P[P.length - 1].x : 0) * R * s, y: q.y + topY(k, s), z: q.z }); }
        const lm = lim(k), rk = k > 2 ? st.m / lm : 0, hot = Math.abs(rk) > .62; v.sway += (rk - v.sway) * Math.min(1, dt * 6); v.sq = Math.max(0, v.sq - dt * 5); const wob = still ? 0 : Math.sin(t * (4 + Math.abs(rk) * 5) + j) * .1 * Math.min(1, k / 9) * (hot ? 1.5 : .7);
        for (let i = 0; i < k; i++) { const f = i / Math.max(6, k), b = (v.sway * .75 + wob) * f * f; plate(q.x + (P[i].x * R + b) * s, q.y + topY(i, s), q.z, s, P[i].w, P[i].c, 0, -(v.sway * .16 + wob * .2) * f, i > k - 3 ? v.sq * .1 : 0, hot && v.p.me && Math.floor(t * 6) % 2 && i > k * .5); }
        if (fall) { const a = fall.k * fall.k, y1 = q.y + topY(k, s); plate(q.x + fall.x * R * s, y1 + (1 - a) * 1.75 * s, q.z, s, fall.w, fall.c); }
        const dizzy = t - v.dz < 1.1, top = done && o.top(v.p.id); mood(v, o.off(v.p.id) ? 'sleep' : dizzy ? 'shock' : done ? (top ? 'happy' : k ? 'wink' : 'dizzy') : hot ? 'shock' : v.sq > .3 ? 'happy' : 'idle'); v.h.anim(dizzy ? 'fall' : top ? 'cheer' : 'idle').tick(t + j * .3); if (!dizzy && !done) { if (hot) Rkn.act.shiver(v.h, 1, t + j); else if (v.p.me) { const g = o.swing(); if (g) Rkn.act.guide(v.h, g.x, t); } }
        if (done && !v.val) { v.val = K.label(String(k), { h: (v.p.me ? 1.5 : solo ? 1 : 1.5), bg: top ? C.yel : C.cream, top: true }); v.val.position.set(q.x + (v.p.me ? 0 : 0), q.y + topY(k, s) + (v.p.me ? 1.2 : .8), q.z + .2); v.vs = v.val.scale.clone(); v.vt = t + j * .08; S.add(v.val); } if (v.val) { const b = back((t - v.vt) / .35); v.val.scale.set(v.vs.x * b, v.vs.y * b, 1); }
        if (v.p.me) { arr.visible = hot && !done && k > 2; if (arr.visible) { const d = Math.sign(st.m), z = still ? 0 : Math.sin(t * 11) * .16; arr.position.set(q.x + (P[k - 1].x * R + v.sway * .75) + d * (1.75 + z), topY(k, 1), .3); arr.scale.set(d, 1, 1); } }
      });
      /* الصحن المتأرجح */
      const w = o.swing(), up = !!w; rope.visible = hook.visible = sh.visible = up; legs.forEach((l) => { l.visible = up; }); if (w) { const x = w.x * R, y = myTop + 1.75, px = 0, py = myTop + 8.4, tl = -w.x * .16; plate(x, y, 0, 1, w.w, w.c, 0, tl); const hy = y + 1.25, hx = x + Math.sin(-tl) * -.2 + (px - x) * .12; tie(rope, hx, hy, 0, px + (px - hx) * 1.6, py + 16, 0); hook.position.set(hx, hy, 0); legs.forEach((l, i) => { const a = i * 2.094 + .5; tie(l, x + Math.cos(a) * R * w.w * .96, y + .27 - Math.sin(tl) * -Math.cos(a), Math.sin(a) * R * w.w * .96, hx, hy, 0); }); sh.position.set(x, myTop + .1, 0); sh.scale.set(R * w.w * .72, R * w.w * .72, 1); }
      /* الصحون الطايحة */
      junk = junk.filter((p) => (p.t += dt) < 1.9); junk.forEach((p) => { p.vy -= 17 * p.s * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rx += p.wx * dt; p.rz += p.wz * dt; const f = p.fl + .14 * p.s; if (p.y < f && p.vy < 0) { p.y = f; if (p.vy < -2.4) o.ev('bump', { p }); p.vy *= -.34; p.vx *= .55; p.vz *= .5; p.wx *= .35; p.wz *= .35; p.rx *= .5; p.rz *= .5; } const k = cl((1.9 - p.t) * 3, 0, 1); plate(p.x, p.y, p.z, p.s * k, p.w, p.c, p.rx, p.rz); });
      im.count = rim.count = ink.count = cnt; [im, rim, ink].forEach((x) => { x.instanceMatrix.needsUpdate = true; }); rim.instanceColor.needsUpdate = true;
      /* الكاميرا: ترتفع مع البرج */
      const tn = Math.tan(S.cam.fov * Math.PI / 360), rows = solo ? 0 : m > 5 ? 1 : 0, wide = solo ? (m > 2 ? 7.3 : 6.8) : (m > 5 ? m - (m >> 1) : m) * 3.7 + .8, hi = solo ? 9.6 : Math.max(rows ? 12.6 : 9, tall + 2.6), ds = Math.max(wide / 2 / tn / S.cam.aspect, hi / 2 / tn), vh = ds * tn * 2, lo = solo ? -.75 : -.9, want = { y: Math.max(lo + vh / 2, solo ? myTop + 3.5 - vh / 2 : 0), d: ds }; if (!cam || still) cam = want; else { const k = 1 - Math.exp(-dt * 3.4); cam.y += (want.y - cam.y) * k; cam.d += (want.d - cam.d) * k; }
      const zz = still || o.demo ? 1 : 1 - Math.pow(1 - Math.min(1, (t - t0) / 1.5), 3), e = .1; S.cam.position.set((1 - zz) * 5, cam.y + Math.sin(e) * cam.d + (1 - zz) * 4, Math.cos(e) * cam.d); S.cam.lookAt(0, cam.y, 0); S.cam.updateMatrixWorld();
    });
    return { S, H, scr: (x, y, z) => S.toScreen(x, y, z), stop() { if (!live) return; live = false; S.stop(); } };
  }

  /* ---------- الجولة ---------- */
  const SAY = { snap: ['مضبوط!', 'مسطرة!', 'كفو!'], fall: ['طاح كله!', 'راحت الصحون!', 'من جديد!'], slip: ['زلق!', 'فاتك!'], end: ['قف!'] };
  const css = `.sk-n{position:absolute;top:8px;left:50%;transform:translateX(-50%) rotate(-1deg);z-index:2;pointer-events:none;font:400 clamp(24px,8vw,40px)/1.1 Lalezar,Tahoma,sans-serif;background:var(--cream);color:var(--ink);border:3px solid var(--ink);padding:0 16px 5px;white-space:nowrap}.sk-n.new{animation:skn .24s steps(4)}.sk-n.hot{background:#F0705A}@keyframes skn{0%{transform:translateX(-50%) scale(1.3) rotate(3deg)}}body.tv .sk-n{font-size:52px}body.skp,body.skp #fld *{touch-action:none}`;
  const style = () => { if (document.getElementById('stack-css')) return; const e = document.createElement('style'); e.id = 'stack-css'; e.textContent = css; document.head.append(e); };
  const field = '<div class="field"><div class="layer"></div><div class="sk-n" role="status" hidden></div><div class="pops"></div></div>', plays = (c) => !!(c.me && Core.actOf(c.s).includes(c.me));
  let cur = null;
  function play(c, el) {
    if (cur) cur.stop(); style(); const box = el.querySelector('#fld'), F = box.querySelector('.field'), mine = plays(c), now = () => c.now() - c.s.t0, ids = Core.actOf(c.s).filter((i) => c.p[i]), pops = F.querySelector('.pops'), chip = F.querySelector('.sk-n'), hint = el.querySelector('#skh');
    let my = mine ? list(c.a && c.a[c.me]) : [], live = true, V = null, told = !!(mine && c.a && c.a[c.me] && c.a[c.me].f), ph = Math.random() * 6, lt = now(), iv = 0, h0 = '', chipK = '', warn = 0; const memo = {};
    const pop = (x, y, h, k = '', ms = 1300) => { const e = document.createElement('div'); e.className = 'say ' + k; e.style.left = cl(x, 18, 82) + '%'; e.style.top = cl(y, 14, 88) + '%'; e.innerHTML = h; pops.append(e); setTimeout(() => e.remove(), ms); }, tell = (t) => { if (hint && h0 !== t) { h0 = t; hint.textContent = t; } };
    // برج أي لاعب الآن. برجي حتى آخر صحن استقر، وبرج غيري من سجله كما وصل
    const tower = (id) => { const L = mine && id === c.me ? my : list(c.a && c.a[id]), t = now(), q = L[L.length - 1], air = q && t < q.t + FALL ? q : null, key = L.length + (air ? '~' : ''), m = memo[id]; if (!m || m.key !== key) memo[id] = { key, st: replay(L, air ? air.t + FALL - 1 : Infinity) }; return { st: memo[id].st, fall: air ? { x: air.x, w: wOf(air.k), c: air.k % 5, k: cl((t - air.t) / FALL, 0, 1) } : null }; };
    const nk = () => (my.length ? my[my.length - 1].k + 1 : 0), can = () => { const t = now(); if (!mine || told || t < START || t > END || nk() > 480) return false; const q = tower(c.me); return !q.fall && t >= q.st.dz; }, sx = () => Math.sin(ph + cl(now() - lt, 0, 250) / 1000 * speed(now(), tower(c.me).st.P.length)) * AMP;
    const swing = () => { const t = now(), d = cl(t - lt, 0, 250) / 1000; lt = t; ph += d * speed(t, tower(c.me).st.P.length); return can() || (mine && t < START && t > START - 1500) ? { x: sx(), w: wOf(nk()), c: nk() % 5 } : null; };
    const drop = () => { if (!can()) return false; swing(); const q = { k: nk(), x: Math.round(sx() * 1000) / 1000, t: Math.round(now()) }; my = my.concat(q); c.submit('s/' + q.k, { x: Math.round(q.x * 1000), t: q.t }); Snd.play('swing', .4, 1.3); buzz(8); return true; };
    const finish = () => { if (told) return; told = true; c.submit('f', res(replay(my))); };
    const btn = (e) => e.target && e.target.closest && e.target.closest('button,a,input,#sheet'), down = (e) => { if (btn(e) || !V) return; if (e.cancelable) e.preventDefault(); drop(); }, key = (e) => { if (!['Space', 'Enter', 'ArrowDown'].includes(e.code) || e.repeat || btn(e)) return; e.preventDefault(); drop(); };
    if (mine) { addEventListener('pointerdown', down, { passive: false }); addEventListener('keydown', key); document.body.classList.add('skp'); c.onTimeout(finish); }
    const ev = (k, d) => {
      if (k === 'bump') { if (Math.random() < .3) Snd.play('cup', .25, .7 + Math.random() * .7); return; } const me = d.me, q = V && V.scr(d.x, d.y + .4, d.z);
      if (k === 'in') Snd.play('cup', me ? .85 : .18, .8 + Math.min(.7, d.e.n * .025)); if (k === 'snap') { Snd.play('cup', me ? 1 : .2, 1 + Math.min(.8, d.e.n * .03)); if (me) { V.S.puff(d.x, d.y + .2, d.z + 1, [K0.yel, '#fff', '#8AD867'], 9, 3); if (d.e.n % 2 === 0 && now() < END - 400) pop(q[0], q[1] - 6, pick(SAY.snap), 'mini', 800); } }
      if (k === 'slip') { Snd.play('lid', me ? .8 : .2, 1.4); if (me) { pop(q[0], q[1], pick(SAY.slip), '', 900); buzz(25); } } if (k === 'fall') { Snd.play('thud', me ? 1 : .35, me ? 1 : 1.3); Snd.play('lid', me ? .9 : .3, .8); if (me) { pop(50, 34, d.e.n >= 8 ? `طاحت ${num(d.e.n)}!` : pick(SAY.fall), 'red', 1600); buzz([40, 30, 60]); tell('ابدأ برجًا جديدًا!'); } }
    };
    const K0 = { yel: '#F7C94B' };
    const start = (K) => { if (!live || !box.isConnected) return; V = api.V = scene(K, F.querySelector('.layer'), { now, men: ids.map((id) => ({ id, av: c.p[id].av, name: c.p[id].n, me: id === c.me })), tower, swing: () => (mine ? swing() : null), off: (id) => !(c.p[id] && c.p[id].on), end: () => now() > END + FALL + 500, /* مهلة تصل فيها آخر الصحون */ top: (id) => { const r = api.rk || (api.rk = rank(c.s, Object.assign({}, c.a, mine ? { [c.me]: { s: Object.fromEntries(my.map((q) => [q.k, { x: q.x * 1000, t: q.t }])) } } : {}))); return r.place[id] === 0 && r.n[id] > 0; }, ev }); };
    if (!W3.ok()) F.insertAdjacentHTML('beforeend', '<h2 class="c" style="position:absolute;inset:0;display:grid;place-items:center;padding:24px;background:#E4C48A">جوالك ما يدعم هالجولة، والجاية دورك</h2>'); else Rkn.go('salt').then(start).catch((e) => console.warn('[khabsa] 3d', e && e.stack));
    if (START - now() > 700 && W3.ok()) { const d = document.createElement('div'); d.className = 'intro'; d.innerHTML = `<b>حوش نجران</b><span>${mine ? 'كوّم الصحون ولا يميل برجك' : 'مين برجه أطول؟'}</span>`; F.append(d); setTimeout(() => d.remove(), START - now()); }
    iv = setInterval(() => { if (!live) return; if (!box.isConnected) return api.stop(); const t = now(); if (mine) { const { st } = tower(c.me), n = st.P.length, hot = n > 2 && Math.abs(st.m) / lim(n) > .62, k = n + '|' + hot; if (t > START - 200 && k !== chipK) { chipK = k; chip.hidden = false; chip.textContent = hot ? `${n} يميل!` : String(n); chip.classList.toggle('hot', hot); chip.classList.remove('new'); void chip.offsetWidth; chip.classList.add('new'); } }
      if (!warn && t > END - 8000 && t < END) { warn = 1; if (t < END - 6500) { pop(50, 22, 'الضيوف على الباب!', 'gold', 1700); Snd.play('page', .8); } tell('لا يطيح الحين! ينعد الواقف بس'); } if (warn < 2 && t > END) { warn = 2; if (t < END + 900) { pop(50, 30, 'قف!', 'gold', 1500); Snd.play('stamp', 1); buzz(40); } tell('وقف العد!'); chip.classList.remove('hot'); if (mine) chip.textContent = num(replay(my).P.length); }
      if (mine && t > END + FALL + 400) finish(); }, 60);
    const api = cur = { V: null, now, drop, tower, can, get my() { return my; }, get x() { return sx(); }, get next() { return wOf(nk()); }, stop() { if (!live) return; live = false; clearInterval(iv); removeEventListener('pointerdown', down); removeEventListener('keydown', key); document.body.classList.remove('skp'); if (V) V.stop(); if (cur === api) cur = null; } };
  }
  // الآلي: ينزّل قريبًا من النص ويصلّح ميلانه، ويخاف قبل النهاية فيهدأ
  function bot(c, id, m, late) {
    if (m.f) return; const n = c.now() - c.s.t0; if (!m.L) { m.L = list(c.a && c.a[id]); m.sg = .1 + Math.random() * .13; m.skip = .12 + Math.random() * .3; m.at = Math.max(n, START + 500 + Math.random() * 900); }
    while (m.at <= n && m.at < END - 100 && m.L.length < 400) { const st = replay(m.L), t = Math.round(m.at); if (t < st.dz) { m.at = st.dz + 250 + Math.random() * 500; continue; } const P = st.P, k = P.length, top = k ? P[k - 1].x : 0, g = (Math.random() + Math.random() + Math.random() - 1.5) / .5, brave = t > END - 4500 && k > 11 ? .7 : 1, x = cl(top - st.m * .8 + g * m.sg * brave * (Math.random() < .05 ? 2.4 : 1), -AMP, AMP), q = { k: m.L.length ? m.L[m.L.length - 1].k + 1 : 0, x: Math.round(x * 1000) / 1000, t }; m.L.push(q); c.put(id, 's/' + q.k, { x: Math.round(x * 1000), t }); m.at += Math.PI / speed(t, k) * 1000 * (Math.random() < m.skip ? 2 : 1) * (.94 + Math.random() * .12); }
    if (late || n > END + FALL + 400) { m.f = 1; c.put(id, 'f', res(replay(m.L))); }
  }
  const UI = {
    get cur() { return cur; }, stop() { if (cur) cur.stop(); }, play, bot, update() {},
    clock(c) { const t = c.now() - c.s.t0; return { left: cl(END - t, 0, PLAY), of: PLAY, calm: t >= END }; },
    html(c) { style(); return `<div id="fld">${field}</div>${plays(c) ? '<div class="under"><span id="skh">المس الشاشة والصحن فوق برجك</span></div>' : c.tv ? '' : '<p class="c">تفرّج عليهم، ودورك الجولة الجاية</p>'}`; },
    show(c) {
      const s = c.s.res, o = s.ord.split(',').filter((i) => c.p[i]), top = o[0], pos = o.indexOf(c.me), h = Core.rng(c.s.k + 'v')(), pk = (a) => a[Math.floor(h * a.length)], lose = o.length > 2 ? o[o.length - 1] : null, R2 = Object.fromEntries(o.map((i) => [i, replay(list(c.a && c.a[i]))]));
      const t = !s.n[top] ? 'ولا برج واقف!' : pos === 0 ? pk(['برجك أعلى برج!', 'كفو يا معزّب!', 'يدك ثابتة!']) : pos > 0 && pos === o.length - 1 ? pk(['وين الصحون؟', 'كسرت المواعين!', 'المعزّب زعلان!']) : `${c.nm(top)} برجه الأعلى`, sub = (i) => { const f = R2[i].falls, n = s.n[i]; if (!n && !f) return 'ما نزّل ولا صحن'; return `${n ? 'واقف ' + num(n) : 'ما بقى له ولا صحن'}${f ? `، وطاح ${times(f)}` : n ? '، وما طاح أبد' : ''}`; };
      return `<h1>${t}</h1><div class="res" style="--n:${o.length}">${o.map((i, k) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - k) * .28}s"><div class="${i === lose ? 'boxed' : k === 0 ? 'fly' : ''}">${Cast.svg(c.p[i].av, k === 0 ? 'happy' : i === lose ? 'dizzy' : s.ok[i] ? 'wink' : 'idle', i !== lose)}${i === lose ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)}<small>${sub(i)}</small></span>${s.done ? `<span class="pt">+${s.gain[i] || 0}</span>` : ''}</div>`).join('')}</div>`;
    }
  };

  /* ---------- الشرح: برج ينبني مضبوط، ثم يميل ويطيح، ثم يبدأ من جديد وجاره ما تأثر ---------- */
  const STEPS = ['المس ينزل الصحن', 'نزّله في النص', 'مال؟ يطيح برجك بس!'];
  const HAND = '<svg viewBox="0 0 60 70"><path d="M22 34V11c0-7 11-7 11 0v19l17 5c5 2 7 6 6 11l-4 20H22L7 45c-3-6 4-10 8-6z" fill="#FFF6E3" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>';
  const DW = 4.1, dsw = (t) => Math.sin(t / 1000 * DW - 1.2) * AMP;
  function script() { const A = [], B = []; let t = 600; [0, .02, -.04, .02, .4, .8, 1.16, 0, .03].forEach((x, k) => { t += k === 7 ? DIZ + 380 : 420; let b = t, e = 9; for (let q = t; q < t + 1600; q += 4) { const z = Math.abs(dsw(q) - x); if (z < .03) { b = q; break; } if (z < e) { e = z; b = q; } } t = b; A.push({ k, x: Math.round(dsw(b) * 1000) / 1000, t: b + START }); }); for (let k = 0; k < 13; k++) B.push({ k, x: Math.sin(k * 2.3) * .13, t: START + 500 + k * 640 }); return { A, B }; }
  function demo(root, av, wait, av2 = '61') {
    style(); if (cur) cur.stop(); root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm">${field}</div>`;
    const F = root.querySelector('.field'), D = script(), t0 = performance.now(), now = () => performance.now() - t0 + START, fallT = replay(D.A).log.find((e) => e.e === 'fall').t - START, st = (k) => { const h = root.querySelector('#dt'); if (!h) return; h.textContent = STEPS[k]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= k)); };
    wait(2400, () => st(1)); wait(fallT - 500, () => st(2)); let live = true, V = null; const hand = document.createElement('div'); hand.className = 'hand'; hand.style.cssText = 'opacity:0;z-index:3;left:62%;top:80%'; hand.innerHTML = HAND; F.append(hand);
    const api = cur = { stop() { if (!live) return; live = false; if (V) V.stop(); if (cur === api) cur = null; } }; if (!W3.ok()) { F.innerHTML = `<div style="position:absolute;inset:0;display:grid;place-items:center;background:#E4C48A"><div style="width:60%">${Cast.svg(av, 'happy')}</div></div>`; return api; }
    const tw = (L) => { const t = now(), G = L.filter((q) => q.t <= t), q = G[G.length - 1], air = q && t < q.t + FALL ? q : null; return { st: replay(G, air ? air.t + FALL - 1 : Infinity), fall: air ? { x: air.x, w: wOf(air.k), c: air.k % 5, k: (t - air.t) / FALL } : null, G }; };
    Rkn.go('salt', root).then((K) => { if (!live || !F.isConnected) return; V = api.V = scene(K, F.querySelector('.layer'), { demo: true, now, men: [{ id: 'd1', av, name: '', me: true }, { id: 'd2', av: av2, name: '' }], tower: (id) => tw(id === 'd1' ? D.A : D.B), swing: () => { const q = tw(D.A), t = now(); return q.fall || t < q.st.dz ? null : { x: dsw(t - START), w: wOf(q.G.length), c: q.G.length % 5 }; }, off: () => false, end: () => false, top: () => false, ev(k, d) { if (!d.me) return; if (k === 'in' || k === 'snap') Snd.play('cup', .6, .9 + d.e.n * .04); if (k === 'fall') { Snd.play('thud', .8); Snd.play('lid', .7, .8); const e = document.createElement('div'); e.className = 'say red'; e.style.cssText = 'left:50%;top:32%'; e.textContent = 'طاح كله!'; F.querySelector('.pops').append(e); setTimeout(() => e.remove(), 1500); } } });
      const tk = () => { if (!live || !hand.isConnected) return; const t = now(), dn = D.A.some((q) => t >= q.t - 20 && t < q.t + 170); hand.style.opacity = t > START + 700 ? 1 : 0; hand.style.scale = dn ? '.82' : '1'; requestAnimationFrame(tk); }; tk(); }).catch((e) => console.warn('[khabsa] 3d', e && e.message)); return api;
  }
  Core.reg({
    id: 'stack', name: 'سقوط الصحون', time: TIME, STEPS, rank, demo, ui: UI, lead: true,
    RULES: ['صحن يتأرجح فوق برجك: المس الشاشة ينزل', 'كل ما نزل بعيد عن النص مال البرج، وإذا مال طاح كله وتبدأ من جديد', 'برجك لك وحدك، وسقوطه ما يضر أحد', 'عند «قف!» ينعد الواقف بس، والأكثر يفوز. وعند التساوي الأقل ميلًا'],
    vs: { tip: 'صحونكم الواقفة تنجمع، فلا تستعجلون ويطيح البرج', unit: 'صحن', score: (s, a) => Core.sum(s, (i) => replay(list(a && a[i])).P.length) },
    done: (x) => !!(x && x.f), badge: (x) => (x ? replay(list(x)).P.length || '' : ''),
    T: { replay, lean, lim, list, res, script, speed, wOf, START, END, TIME, FALL, DIZ, AMP, SNAP } // للاختبار
  });
})();
