/* =========================================================
   خبصة | ممر المفاجآت
   الربع الخالي: ممر رمل 5×9 تحته مفاجآت (زنبرك، جربوع، زوبعة) ترجّع اللي يدوسها صفين أو ثلاثة.
   اللوح من بذرة الجولة. كل لاعب يرسل m = { x, y خانته، a, b مساره صفًا صفًا، h أبعد صف، w متى وصله } إذا تحرك،
   و s/<i> = { k رقم الخانة، t } إذا داس مفاجأة، فتنكشف عند الجميع.
   f = { o وصل، n أبعد صف (10 = الخيمة)، t وقت الوصول إليه، d كم مفاجأة داس }
   ========================================================= */
(() => {
  'use strict';
  const COLS = 5, ROWS = 9, NN = COLS * ROWS, INTRO = 2500, TIME = 40000, HOP = 300, FLY = 1250;
  const cap = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (a) => a[Math.random() * a.length | 0], idx = (c, r) => r * COLS + c;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const buzz = (n) => { if (navigator.vibrate && !(navigator.userActivation && !navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };
  const HEAT = ['#8AD867', '#F7C94B', '#F0705A'], heat = (n) => HEAT[Math.min(2, n)];
  const surp = (n) => (n === 1 ? 'مفاجأة وحدة' : n === 2 ? 'مفاجأتين' : `${n} مفاجآت`);

  /* ---------- اللوح ---------- */
  // الخانات التي أقدر أروح لها: يمين ويسار، والثلاث اللي قدام. من الصف الأخير قدامي الخيمة
  function next(c, r) {
    if (r < 0) return [...Array(COLS).keys()].map((x) => [x, 0]);
    const o = []; if (c > 0) o.push([c - 1, r]); if (c < COLS - 1) o.push([c + 1, r]);
    if (r === ROWS - 1) o.push([2, ROWS]); else [-1, 0, 1].forEach((d) => { if (c + d >= 0 && c + d < COLS) o.push([c + d, r + 1]); }); return o;
  }
  // كل خانة آمنة يمكن وصولها لها طريق آمن إلى الخيمة بلا رجوع
  function solvable(trap) {
    const good = Array(NN).fill(0); let ch = true; while (ch) { ch = false; for (let i = NN - 1; i >= 0; i--) if (!trap[i] && !good[i] && next(i % COLS, i / COLS | 0).some(([c, r]) => r === ROWS || (!trap[idx(c, r)] && good[idx(c, r)]))) { good[i] = 1; ch = true; } }
    const seen = new Set(), q = [[2, -1]]; while (q.length) { const [c, r] = q.pop(); for (const [a, b] of next(c, r)) { if (b === ROWS) continue; const k = idx(a, b); if (trap[k] || seen.has(k)) continue; if (!good[k]) return false; seen.add(k); q.push([a, b]); } }
    return seen.size > 0;
  }
  const memo = {};
  function plan(s) {
    const key = s.seed + '|' + s.k; if (memo.key === key) return memo.p; const r = Core.rng(s.seed + s.k + 'trap'); let t;
    for (let q = 0; ; q++) { t = Array(NN).fill(0); for (let y = 1; y < ROWS; y++) { const n = q > 300 ? 1 : r() < .66 ? 2 : 1; Core.shuffle([0, 1, 2, 3, 4], r).slice(0, n).forEach((x) => { t[idx(x, y)] = 1 + (r() * 3 | 0); }); } if (solvable(t)) break; }
    memo.key = key; return (memo.p = { trap: t });
  }
  // كم مفاجأة مخفية في الخانات المتاحة من هذي الخانة
  const count = (P, open, c, r) => next(c, r).filter(([a, b]) => b < ROWS && P.trap[idx(a, b)] && !open.has(idx(a, b))).length;
  const moves = (open, c, r) => next(c, r).filter(([a, b]) => b === ROWS || !open.has(idx(a, b)));
  // المكان الذي يرجع إليه: خانته السابقة قبل صفين (أو ثلاثة مع الزنبرك)
  const back = (P, path, k) => { const r = (k / COLS | 0) - (P.trap[k] === 1 ? 3 : 2); return r < 0 || path[r] < 0 ? [2, -1] : [path[r], r]; };
  // المكشوف: للكل، وفي وضع الفرق ما كشفه فريقي فقط (s الجولة، me أنا، ومن يتفرج يرى الكل)
  const opened = (a, s, me) => { const o = new Set(), T = s && Core.vs(s) ? Core.side(s, me) : -1; Object.keys(a || {}).forEach((i) => { if (T >= 0 && Core.side(s, i) !== T) return; const h = a[i] && a[i].s; if (h) Object.values(h).forEach((e) => e && e.k >= 0 && o.add(e.k)); }); return o; };
  const enc = (A) => { let a = 0, b = 0; for (let i = 4; i >= 0; i--) a = a * 6 + A.path[i] + 1; for (let i = 8; i >= 5; i--) b = b * 6 + A.path[i] + 1; return { x: A.c, y: A.r, a, b, h: A.best, w: A.at }; };
  const dec = (m) => { const p = []; let a = m.a, b = m.b; for (let i = 0; i < 5; i++) { p.push(a % 6 - 1); a = Math.floor(a / 6); } for (let i = 0; i < 4; i++) { p.push(b % 6 - 1); b = Math.floor(b / 6); } return p; };
  const fresh = (x) => { const m = x && x.m, A = { c: 2, r: -1, path: Array(ROWS).fill(-1), best: 0, at: 0, hits: 0 }; if (m) { A.c = m.x; A.r = m.y; A.path = dec(m); A.best = m.h; A.at = m.w; } if (x && x.s) A.hits = Object.keys(x.s).length; return A; };
  // وصل خانة: يرجع نوع ما حصل
  function arrive(P, A, c, r, t) {
    if (r === ROWS) { A.c = 2; A.r = ROWS; A.best = ROWS + 1; A.at = t; return 'tent'; }
    const k = idx(c, r); if (P.trap[k]) { [A.c, A.r] = back(P, A.path, k); A.hits++; for (let i = Math.max(0, A.r + 1); i < ROWS; i++) A.path[i] = -1; return 'trap'; }
    A.c = c; A.r = r; A.path[r] = c; if (r + 1 > A.best) { A.best = r + 1; A.at = t; } return 'ok';
  }
  const result = (A) => ({ o: A.r === ROWS ? 1 : 0, n: A.best, t: cap(Math.round(A.at), 0, 99999), d: cap(A.hits, 0, 999) });

  function rank(s, a) {
    const act = Core.actOf(s), v = {}; act.forEach((id) => { const x = a && a[id], f = x && x.f; v[id] = f || (x && x.m ? { o: 0, n: Math.min(ROWS, x.m.h || 0), t: x.m.w || 0, d: 0 } : { o: 0, n: 0, t: 0, d: 0 }); });
    const cmp = (x, y) => v[y].o - v[x].o || v[y].n - v[x].n || (v[x].n ? v[x].t - v[y].t : 0), ord = act.slice().sort(cmp), pl = {}, half = Math.ceil(act.length / 2);
    ord.forEach((id, i) => { pl[id] = i && cmp(ord[i - 1], id) === 0 ? pl[ord[i - 1]] : i; });
    // الناجح: من وصل الخيمة، ومعه النصف الأعلى إن قطعوا نصف الممر، والأول دائمًا إن تحرك
    return { ord, place: pl, ok: Object.fromEntries(act.map((id) => [id, v[id].o || (v[id].n && pl[id] === 0) || (v[id].n >= 5 && pl[id] < half) ? 1 : 0])), n: Object.fromEntries(act.map((id) => [id, v[id].n])) };
  }

  /* ---------- الواجهة ---------- */
  const css = `
#fld.tp{width:min(100vw,480px);height:clamp(260px,calc(100dvh - 268px),600px)}
#fld.tp>.field{aspect-ratio:auto;height:100%;cursor:pointer;background:#EBB062}
.tpw{width:100%;display:flex;flex-direction:column;align-items:center;gap:8px}
.tpk{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);display:flex;align-items:stretch;border:3px solid var(--ink);background:var(--cream);color:var(--ink);pointer-events:none;white-space:nowrap}
.tpk b{display:grid;place-items:center;width:52px;font:400 34px/1 Lalezar,Tahoma,sans-serif;padding-bottom:4px;border-inline-end:3px solid var(--ink)}
.tpk span{padding:4px 12px 8px;line-height:1.35;display:grid;align-content:center}.tpk small{font-size:14px;line-height:1.2}
.tpk.new b{animation:tpn .3s steps(5)}
@keyframes tpn{0%{transform:scale(1.7) rotate(-9deg)}60%{transform:scale(.9)}}
@media (max-height:660px){#fld.tp{height:clamp(240px,calc(100dvh - 232px),600px)}}
@media (min-width:700px) and (min-height:900px){body:not(.tv) #fld.tp:not(.dm){height:clamp(260px,calc(100dvh/1.35 - 268px),600px)}}
#fld.tp.dm{width:min(100%,calc((100dvh - 250px)*.8));height:auto}#fld.tp.dm>.field{aspect-ratio:.8;height:auto}
#sheet #fld.tp.dm{width:min(100%,calc((100dvh - 400px)*.8))}
body:not(.tv) #fld.tp.w{height:clamp(220px,calc(100dvh - 306px),560px)}
body.tv #fld.tp{width:min(62vw,calc(100dvh - 46px)*1.12);height:calc(100dvh - 46px)}
body.tv #fld.tp.dm{width:calc((100dvh - 260px)*.8);height:auto}`;
  const style = () => { if (document.getElementById('trap-css')) return; const e = document.createElement('style'); e.id = 'trap-css'; e.textContent = css; document.head.append(e); };

  /* ---------- المشهد ----------
     o: { P, me: id|null, tick(), open() الخانات المكشوفة, mine() → {c, r, seen(k), go: [خانات], n عدد الكاشف, still} | null, ev }
     api: put(p) يضيف لاعبًا، go(id, c, r, 'hop'|'fly', من خانة) يحركه */
  const U = 2, X = (c) => (c - (COLS - 1) / 2) * U, Z = (r) => -r * U, TENT = Z(ROWS) - 1;
  function scene(K, host, o) {
    const { T, C } = K, E = Land(K), S = K.stage(host, { theme: E.themes.rub, fov: 46, reach: 17 }), P = o.P;
    S.scene.fog.near = 45; S.scene.fog.far = 105;
    const fx = new T.Group(), put = (g, x, y, z, ry = 0, s = 1) => { K.at(g, x, y, z, ry); if (s !== 1) g.scale.setScalar(s); fx.add(g); return g; }, rr = Core.rng('rub');
    const B = Rkn.open(K, S, 'salt'); let camp3 = null; // المخيم من بلندر (sets/trap.js)، وإلا فالشكل القديم
    if (B) { camp3 = Sets.trap(S, K, B, { TENT, Z, ROWS, U }); put(E.camel(), 8.4, 0, TENT - 5.2, -2.5, 1.35); put(E.camel('#C08B4C'), -9.2, 0, TENT - 5.4, -.6, 1.2); S.add(K.bake(fx)); } else {
    // رمل متموّج تحت الممر وحوله
    const rip = K.canvasTex(256, 256, (x) => { x.fillStyle = '#EDB56A'; x.fillRect(0, 0, 256, 256); x.lineCap = 'round'; [[10, '#F6CD8C', 13], [52, '#D99A4C', 5], [92, '#F6CD8C', 11], [140, '#D99A4C', 5], [178, '#F6CD8C', 14], [226, '#D99A4C', 4]].forEach(([y, c, w], j) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (let a = -8; a <= 264; a += 8) x.lineTo(a, y + Math.sin(a / 256 * 6.283 + j * 1.3) * 9); x.stroke(); }); }); rip.wrapS = rip.wrapT = T.RepeatWrapping; rip.repeat.set(11, 14);
    const gr = new T.Mesh(new T.PlaneGeometry(90, 110), new T.MeshToonMaterial({ map: rip, gradientMap: K.mat('#fff').gradientMap })); gr.rotation.x = -Math.PI / 2; gr.position.set(0, .015, -28); gr.receiveShadow = true; S.add(gr);
    // كثبان على الجانبين وخلف المخيم
    [[-12.5, 3, 13, 2.2, 9], [12.8, 0, 13, 2.6, 10], [-13.6, -10, 15, 3.4, 11], [14, -13, 15, 3, 11], [-15, -24, 18, 4.6, 12], [16, -27, 19, 5, 12], [-4, -38, 30, 6.5, 12], [20, -42, 34, 8, 14], [-26, -44, 34, 9, 14], [3, -54, 60, 10.5, 14]].forEach(([x, z, w, h, d], i) => put(E.dune(w, h, d, ['#F3C983', '#EDBB70', '#F7D596'][i % 3]), x, -.35, z));
    // المخيم: بيت شعر ودلة وتمر وجمل وفوانيس
    put(E.tent(9.4, 4.3, 4.6), 0, 0, TENT - 5.6); put(E.dallah(1.35), -3.4, 0, TENT - .7, -.5); put(E.basket(), 3.3, 0, TENT - .5, 0, 1.1); put(E.camel(), 7.7, 0, TENT - 2.2, -2.5, 1.35); put(E.camel('#C08B4C'), -8.4, 0, TENT - 4.6, -.6, 1.2);
    [[-5.7, 1.6], [5.7, 1.6]].forEach(([x, z]) => put(E.lantern(2.6), x, 0, TENT + z)); [[-6.2, 1.2], [6.2, 1.2]].forEach(([x, z]) => put(E.lantern(2.2), x, 0, z)); put(K.crate(1.6, 1.2, 1.4), 5.6, 0, TENT - 4.4, .3); put(E.barrel(), -5.4, 0, TENT - 2.6);
    for (let i = 0; i < 15; i++) { const s = i % 2 ? 1 : -1, z = 2 - i * 1.55; if (i % 5 === 2) put(E.rock(.5 + rr() * .3), s * (6.5 + rr() * 1.6), 0, z, i); else put(E.shrub(i % 3 ? '#B9AE5C' : '#A39A50'), s * (6.3 + rr() * 2), 0, z, i, .7 + rr() * .5); }
    // أوتاد وحبل على حافتي الممر
    for (let r = -1; r <= ROWS; r += 2) [-1, 1].forEach((s) => { put(K.cyl(.09, .11, .8, '#8A5A33', 8, .05), s * 5.35, .4, Z(r)); if (r < ROWS - 1) { const b = K.box(.07, .07, U * 2, '#C5402F', .035); put(b, s * 5.35, .62, Z(r + 1)); } });
    // جلسة قدام الممر: مساند ودلة وفناجيل حول النار
    [[-1.1, C.red], [1.1, '#8E2C25']].forEach(([x, c], i) => { const q = K.rbox(1.7, .62, .9, c, .2); put(q, 3.5 + x * .95, .31, 6.5, i ? -.25 : .2); const l = K.box(.2, .64, .92, C.yel, 0); put(l, 3.5 + x * .95, .31, 6.5, i ? -.25 : .2); }); put(E.dallah(.62), 2.1, 0, 5.3, -.6); put(E.basket(), 4.6, 0, 4.9, 0, .7); [[1.35, 5.75], [2.75, 5.0]].forEach(([x, z]) => put(K.cyl(.13, .1, .2, C.cream, 12, .04), x, .1, z)); put(E.rock(.6), -5.9, 0, 5.6, 1); put(E.shrub(), 5.9, 0, 7.4, 0, 1.1); put(E.shrub('#A39A50'), -1.2, 0, 8, 0, .9);
    S.add(K.bake(fx));
    }
    const camp = K.fire(.95); camp.position.set(-3.3, 0, 6.1); S.add(camp); if (!B) [[-5.7, TENT + 1.6, 2.8], [5.7, TENT + 1.6, 2.8], [-6.2, 1.2, 2.4], [6.2, 1.2, 2.4]].forEach(([x, z, y]) => { const g = K.glow(2.6, '#FFC24A', .6); g.position.set(x, y, z); S.add(g); });
    // سجادة سدو قدام الخيمة، وحصير البداية
    const sadu = (w, d, x, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshToonMaterial({ gradientMap: K.mat('#fff').gradientMap, map: K.canvasTex(512, Math.round(512 * d / w), (q, a, b) => { q.fillStyle = '#C5402F'; q.fillRect(0, 0, a, b); q.strokeStyle = '#2B2118'; q.lineWidth = 12; q.strokeRect(6, 6, a - 12, b - 12); [[.24, '#FFF6E3'], [.76, '#FFF6E3']].forEach(([k, c]) => { for (let i = 0; i < 16; i++) { q.fillStyle = i % 2 ? '#2B2118' : c; q.beginPath(); q.moveTo(20 + i * 29.5, b * k + 14); q.lineTo(34.7 + i * 29.5, b * k - 14); q.lineTo(49.5 + i * 29.5, b * k + 14); q.fill(); } }); q.fillStyle = '#F7C94B'; for (let i = 0; i < 7; i++) { const x0 = 44 + i * 70; q.beginPath(); q.moveTo(x0, b / 2 - 20); q.lineTo(x0 + 24, b / 2); q.lineTo(x0, b / 2 + 20); q.lineTo(x0 - 24, b / 2); q.fill(); } }) })); m.rotation.x = -Math.PI / 2; m.position.set(x, .04, z); m.receiveShadow = true; S.add(m); };
    if (!B) { sadu(9.6, 3, 0, TENT + .2); sadu(9.6, 1.9, 0, Z(-1) + .1); }

    /* الخانات: شبكتان متكررتان، وفوق المزارة منها رقم الكاشف */
    const W = 1.82, tb = B ? B.many('blt', NN) : new T.InstancedMesh(new T.BoxGeometry(W, .34, W), new T.MeshToonMaterial({ color: '#fff', gradientMap: K.mat('#fff').gradientMap }), NN), tk = B ? null : new T.InstancedMesh(new T.BoxGeometry(W + .15, .46, W + .15), K.flat(K.INK, { side: T.BackSide }), NN); tb.setColorAt(0, new T.Color('#fff')); tb.receiveShadow = tb.castShadow = true; tb.frustumCulled = false; S.add(tb); if (tk) { tk.frustumCulled = false; S.add(tk); }
    const M = new T.Matrix4(), col = {}, C3 = (c) => col[c] || (col[c] = new T.Color(c)), ease = Array(NN).fill(0);
    const num = [0, 1, 2, 3, 4, 5].map((n) => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: K.canvasTex(128, 128, (x) => { x.fillStyle = K.INK; x.font = '400 104px Lalezar,Tahoma,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 64, 70); }) })), pg = new T.PlaneGeometry(1.35, 1.35); pg.rotateX(-Math.PI / 2);
    const spot = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: K.canvasTex(128, 128, (x) => { x.fillStyle = 'rgba(180,120,60,.55)'; [[36, 44, 7], [84, 34, 5], [66, 78, 8], [30, 92, 5], [98, 92, 6]].forEach(([a, b, q]) => { x.beginPath(); x.ellipse(a, b, q * 1.5, q, .2, 0, 7); x.fill(); }); }) });
    const tops = [...Array(NN)].map((_, i) => { const m = new T.Mesh(pg, spot); m.position.set(X(i % COLS), .36, Z(i / COLS | 0)); S.add(m); return m; });
    const frame = (() => { const g = new T.Group(); [[0, -.86, 1.86, .14], [0, .86, 1.86, .14], [-.86, 0, .14, 1.86], [.86, 0, .14, 1.86]].forEach(([x, z, w, d]) => { const m = new T.Mesh(new T.BoxGeometry(w, .05, d), K.flat('#fff')); m.position.set(x, 0, z); g.add(m); }); return g; }), frames = [...Array(6)].map(() => { const f = frame(); f.visible = false; S.add(f); return f; });

    /* المفاجآت الثلاث، تُبنى إذا انكشفت */
    const tor = (r, q, c) => K.part(new T.TorusGeometry(r, q, 8, 20), new T.TorusGeometry(r, q + .045, 8, 20), c);
    const pit = () => { const g = new T.Group(), a = new T.Mesh(new T.CircleGeometry(.74, 22), K.flat('#4A3020')), b = new T.Mesh(new T.CircleGeometry(.84, 22), K.flat(K.INK)); [b, a].forEach((m, i) => { m.rotation.x = -Math.PI / 2; m.position.y = .355 + i * .01; g.add(m); }); return g; };
    const MK = [null, () => { const g = new T.Group(), s = new T.Group(); for (let i = 0; i < 5; i++) { const t = tor(.42, .06, i % 2 ? '#B9C4C9' : '#DDE5E8'); t.rotation.x = Math.PI / 2 + .12; t.position.y = .12 + i * .2; s.add(t); } s.add(K.at(K.cyl(.62, .62, .16, C.red, 18), 0, 1.16)); g.add(s); g.mv = s; return g; },
      () => { const g = new T.Group(), s = new T.Group(), c = '#D9A870', b = K.ball(.36, c), h = K.ball(.29, c); b.scale.set(1, 1.15, 1); s.add(K.at(b, 0, .3), K.at(h, 0, .82, .1)); [-1, 1].forEach((q) => { const e = K.ball(.17, '#F0B7A0', .05); e.scale.set(.62, 1.75, .4); e.rotation.z = -q * .32; s.add(K.at(e, q * .24, 1.28, 0)); }); const t = K.cyl(.035, .035, 1, K.INK, 6, 0); t.rotation.z = -1; s.add(K.at(t, .55, .5, -.2)); s.children[s.children.length - 1].rotation.z = -1; s.add(K.at(K.ball(.12, C.cream, .045), .98, .78, -.2)); g.add(s); g.mv = s; return g; },
      () => { const g = new T.Group(), s = new T.Group(); [[.22, .1], [.32, .4], [.45, .72], [.6, 1.06], [.76, 1.42]].forEach(([r, y], i) => { const t = tor(r, .11, ['#F6DCA6', '#E3AF62'][i % 2]); t.rotation.x = Math.PI / 2; t.position.y = y; s.add(t); }); g.add(s); g.mv = s; return g; }];
    const V = {}; const reveal = (k, now) => { const g = K.group(pit()), m = MK[P.trap[k] || 1](); g.add(m); g.position.set(X(k % COLS), 0, Z(k / COLS | 0)); S.add(g); V[k] = { g, m: m.mv, ty: P.trap[k] || 1, t: now ? -9 : S.time }; };

    /* اللاعبون */
    const A = {}, bub = o.me ? [0, 1, 2, 3, 4, 5].map((n) => { const l = K.label(' ' + n + ' ', { h: 1.05, bg: heat(n), top: true }); l.visible = false; S.add(l); return l; }) : [], you = o.me ? K.label('أنت', { h: .66, bg: C.cream, top: true }) : null; if (you) S.add(you);
    const mark = new T.Mesh(new T.RingGeometry(.62, .84, 26), new T.MeshBasicMaterial({ color: '#fff' })); mark.rotation.x = -Math.PI / 2; S.add(mark);
    const SL = [[-.52, .36], [.52, .36], [-.52, -.4], [.52, -.4], [0, .5], [0, -.5], [-.55, 0], [.55, 0], [-.2, .15], [.2, -.15]];
    let seats = 0;
    const place = (v, c, r) => { const me = v.p.me, s = me ? [0, 0] : SL[v.i % 10]; if (r === ROWS) { if (v.seat === undefined) v.seat = seats++; const q = [0, 1, -1, 2, -2, 3, -3, 4][v.seat % 8]; if (v.seat > 7) return [v.seat % 2 ? 1.7 : -1.7, .04, TENT - .75]; return [q * 1.12, .04, TENT + .1 + (Math.abs(q) % 2) * .5]; } if (r < 0) return [me ? 0 : ((v.i % 2 ? 1 : -1) * (1.2 + (v.i >> 1) * .95)), .05, Z(-1) + .1]; return [X(c) + s[0], .34, Z(r) + s[1]]; };
    const api = {
      S, V, A,
      put(p, c, r) { const h = K.hero(p.av); S.add(h); const v = A[p.id] = { p, h, i: Object.keys(A).length, q: [], k: 1, dz: 0, tag: null, sc: p.me ? .82 : o.me ? .56 : .66 }; if (!p.me && p.name) { v.tag = K.label(p.name.length > 9 ? p.name.slice(0, 8) + '..' : p.name, { h: o.me ? .56 : .8, top: true }); S.add(v.tag); } v.at = place(v, c, r); v.r = r; return v; },
      go(id, c, r, kind, via) { const v = A[id]; if (!v) return; if (via !== undefined) v.q.push({ to: place(v, via % COLS, via / COLS | 0), kind: 'hop', k: via }); v.q.push({ to: place(v, c, r), kind, r, d: kind === 'fly' ? (FLY - 150) / 1000 : HOP / 1000 }); if (v.q.length > 4) v.q.splice(0, v.q.length - 2); v.r = r; },
      reveal(k, now) { if (!V[k]) reveal(k, now); },
      scr: (c, r, y = .4) => S.toScreen(X(c), y, r === ROWS ? TENT : Z(r)),
      // أقرب خانة متاحة من موضع اللمسة
      near(e, list) { const p = S.ground(e, .34); if (!p) return null; let b = null, bd = 9; list.forEach((m) => { const dx = m[1] === ROWS ? Math.max(0, Math.abs(p.x) - 5) : Math.abs(p.x - X(m[0])), dz = m[1] === ROWS ? Math.max(0, p.z - (Z(ROWS) + .9)) : Math.abs(p.z - Z(m[1])), d = Math.max(dx, dz); if (d < bd) { bd = d; b = m; } }); return bd < 1.35 ? b : null; },
      no() { shk = 1; }, stop() { if (!live) return; live = false; S.stop(); }
    };
    let live = true, shk = 0, cam = null, zf = null, xf = 0;
    S.fit([[-6.2, 0, 4], [6.2, 0, 4], [-6.6, 0, TENT - 4], [6.6, 0, TENT - 4], [0, 4.6, TENT - 5]], [0, .95, 1], .01); const VV = new T.Vector3(), LL = new T.Vector3();

    S.loop((t, dt) => {
      if (!live) return; camp.tick(t); if (camp3) camp3.tick(t); o.tick(); const mi = o.mine(), open = o.open(), q12 = Math.floor(t * 12) / 12;
      // الخانات
      const can = new Set(mi && mi.go ? mi.go.map(([c, r]) => (r === ROWS ? -1 : idx(c, r))) : []); let fi = 0;
      for (let k = 0; k < NN; k++) {
        const on = can.has(k), op = open.has(k), n = mi && !op ? mi.seen(k) : -1; ease[k] += ((on ? 1 : 0) - ease[k]) * Math.min(1, dt * 14); const y = .17 + ease[k] * (still ? .1 : .1 + Math.sin(q12 * 6) * .05) - (op ? .06 : 0);
        M.makeTranslation(X(k % COLS), y, Z(k / COLS | 0)); tb.setMatrixAt(k, M); if (tk) tk.setMatrixAt(k, M); tb.setColorAt(k, C3(op ? '#C98F4E' : n >= 0 ? heat(n) : on ? '#FFF6E3' : (k + (k / COLS | 0)) % 2 ? '#F0CC8C' : '#F6D9A2'));
        const u = tops[k]; u.visible = !op && (n >= 0 || !B); u.material = n >= 0 ? num[n] : spot; u.position.y = y + .19; if (on && frames[fi]) { const f = frames[fi++]; f.visible = true; f.position.set(X(k % COLS), y + .2, Z(k / COLS | 0)); f.scale.setScalar(still ? 1 : .94 + Math.sin(q12 * 6) * .05); }
      }
      if (can.has(-1) && frames[fi]) { const f = frames[fi++]; f.visible = true; f.position.set(0, .12, TENT + .2); f.scale.set(5, 1, 1.65); } for (; fi < 6; fi++) frames[fi].visible = false; frames.forEach((f) => { if (f.position.y > .13 && f.scale.z > 1.5) f.scale.setScalar(1); });
      tb.instanceMatrix.needsUpdate = tb.instanceColor.needsUpdate = true; if (tk) tk.instanceMatrix.needsUpdate = true;
      // المفاجآت
      Object.keys(V).forEach((k) => { const v = V[k], u = t - v.t, m = v.m; const pop = u < .9 ? Math.max(0, Math.sin(Math.min(1, u / .22) * 1.57) * (1 + Math.sin(u * 16) * .5 * (1 - u / .9))) : 1;
        if (v.ty === 1) m.scale.set(1, .2 + pop * (u < .9 ? 1.5 : .75), 1), m.position.y = .3; else if (v.ty === 2) { m.position.y = u < .9 ? .1 + Math.sin(Math.min(1, u / .9) * Math.PI) * 2.6 : -.02 + (still ? 0 : Math.max(0, Math.sin(q12 * 2 + k * 1)) * .22); m.rotation.y = u < .9 ? u * 14 : Math.sin(q12 + k * 2) * .5; } else { const s = (u < .9 ? .4 + pop * .5 : .62); m.scale.set(s, s, s); m.position.y = .34; m.rotation.y = 0; m.children.forEach((c, i) => { c.position.x = still ? 0 : Math.sin(q12 * 9 + i * 1.1) * .1 * (i + 1) * .5; c.position.z = still ? 0 : Math.cos(q12 * 9 + i * 1.1) * .05 * (i + 1); }); } });
      // اللاعبون: قفزة، أو طيران للخلف
      let meP = null; const crowd = {};
      Object.values(A).forEach((v) => {
        const h = v.h, s = o.look ? o.look(v.p.id) : {}; let cur = v.q[0], mood = v.r === ROWS ? 'happy' : s.off ? 'sleep' : v.dz > 0 ? 'dizzy' : 'idle', an = v.r === ROWS ? (t - (v.win || (v.win = t)) < 3 ? 'cheer' : 'idle') : 'idle'; v.dz -= dt; let [x, y, z] = v.at, spin = 0, ry = v.r === ROWS ? 0 : Math.PI;
        if (cur) { if (!v.from) { v.from = v.at.slice(); v.k = 0; } v.k = Math.min(1, v.k + dt / (cur.d || HOP / 1000)); const e = v.k, f = v.from, w = cur.to; x = f[0] + (w[0] - f[0]) * e; z = f[2] + (w[2] - f[2]) * e; y = f[1] + (w[1] - f[1]) * e + Math.sin(e * Math.PI) * (cur.kind === 'fly' ? 5.2 : .75); if (cur.kind === 'fly') { spin = still ? 0 : e * 12.56; mood = 'shock'; an = 'fall'; } else { an = 'run'; const d = Math.atan2(w[0] - f[0], w[2] - f[2]); if (w[0] !== f[0] || w[2] !== f[2]) ry = d; }
          if (v.k >= 1) { v.at = cur.to; v.from = null; v.q.shift(); if (cur.kind === 'fly') { v.dz = .9; S.puff(x, .4, z, ['#F6DCA6', '#EBB062'], v.p.me ? 12 : 6, 3); o.ev('land', v.p); } } }
        else if (v.r !== ROWS && v.dz <= 0 && !v.p.me) ry = Math.PI;
        if (v.p.me && !cur && v.r !== ROWS) ry = Math.PI + (still ? 0 : Math.sin(t * 1.3) * .35); // ظهره لنا، ويتلفت
        if (v.dz > 0) ry = 0; const o2 = v.p.me && v.r !== ROWS ? shk : 0; h.position.set(x + (o2 > 0 ? Math.sin(t * 50) * .08 * o2 : 0), y, z); h.rotation.set(spin, ry, 0); h.scale.setScalar(v.sc); h.anim(an).mood(mood).tick(t);
        if (v.tag) { const ky = Math.round(x) + ',' + Math.round(z), nn = crowd[ky] = (crowd[ky] || 0) + 1; v.tag.position.set(x, y + (o.me ? 1.55 : 1.8) + (nn - 1) * (o.me ? .5 : .72), z); } if (v.p.me) meP = [x, y, z, v];
      }); shk = Math.max(0, shk - dt * 4);
      // علامتي ورقم الكاشف فوقي
      mark.visible = !!meP && meP[3].r !== ROWS; if (meP) { mark.position.set(meP[0], (meP[3].r < 0 ? .06 : .4) + (mi && mi.go ? .1 : 0), meP[2]); mark.visible = mark.visible && meP[1] < .7; const n = mi && mi.n >= 0 ? mi.n : -1; bub.forEach((b, i) => { b.visible = i === n; if (b.visible) b.position.set(meP[0], meP[1] + 2.5, meP[2]); }); you.visible = n < 0 && meP[3].r < ROWS; you.position.set(meP[0], meP[1] + 2.2, meP[2]); }
      // الكاميرا: ورائي وتشوف الخيمة، ولمن خلص أو يتفرج الممر كله
      const H = S.home, tn = Math.tan(S.cam.fov * Math.PI / 360), follow = meP && (meP[3].r !== ROWS || meP[3].q.length); let p, l;
      if (follow) { const z = Math.min(1.2, meP[3].at[2]); if (zf === null) { zf = z; xf = 0; } zf += (z - zf) * Math.min(1, dt * 3.2); const nr = S.cam.aspect < .9; xf += (meP[0] * (nr ? .42 : .3) - xf) * Math.min(1, dt * 3); const D = Math.max((nr ? 4.25 : 5.7) / (tn * S.cam.aspect), nr ? 11 : 12.5), a = .66; l = LL.set(xf, .4, zf - 2.7); p = VV.set(xf, l.y + Math.sin(a) * D, l.z + Math.cos(a) * D); } else { p = VV.copy(H.p); l = LL.copy(H.l); }
      const intro = o.intro ? o.intro() : 1; if (!cam) cam = { p: p.clone(), l: l.clone() }; const g = still || cam.n === undefined ? 1 : 1 - Math.exp(-dt * (follow ? 9 : 2.6)); cam.n = 1; cam.p.lerp(p, g); cam.l.lerp(l, g);
      if (intro < 1 && !still) { const e = 1 - Math.pow(1 - intro, 2.4); S.cam.position.set(9 * (1 - e) + cam.p.x * e, 6.5 * (1 - e) + cam.p.y * e, (TENT + 11) * (1 - e) + cam.p.z * e); S.cam.lookAt(cam.l.x * e, 2 * (1 - e) + cam.l.y * e, (TENT - 3) * (1 - e) + cam.l.z * e); } else { S.cam.position.copy(cam.p); S.cam.lookAt(cam.l); } S.cam.updateMatrixWorld();
      const sz = Math.round((follow ? cam.l.z - 2 : -9) / 2) * 2; S.sun.position.set(-11, 24, sz + 9); S.sun.target.position.set(0, 0, sz);
    });
    return api;
  }

  /* ---------- الجولة ---------- */
  const SAY = { 1: ['طييييير!', 'زنبرك!', 'هوووب!'], 2: ['الجربوع شاتك!', 'صحّيت الجربوع!'], 3: ['زوبعة!', 'لفّت بك الدنيا!'] };
  const plays = (c) => !!(c.me && Core.actOf(c.s).includes(c.me));
  const fieldHTML = '<div class="field"><div class="layer"></div><div class="pops"></div></div>';
  const popper = (F) => (at, html, cls = '', ms = 1300) => { const e = document.createElement('div'), P = F.querySelector('.pops'); while (P.children.length > 2) P.firstChild.remove(); e.className = 'say ' + cls; const m = cls === 'mini' ? 20 : 30; e.style.left = cap(at[0], m, 100 - m) + '%'; e.style.top = cap(at[1], 9, 78) + '%'; e.innerHTML = html; P.append(e); setTimeout(() => e.remove(), ms); };
  const word = (n, first) => (first ? 'اختر خانة وابدأ' : n ? `حولك ${surp(n)}` : 'حولك أمان، امش!');
  const beep = (n) => { if (!n) { Snd.play('card', .6, 1.2); return; } for (let i = 0; i < Math.min(3, n); i++) setTimeout(() => Snd.play('tap2', .8, 1.1 + n * .2), i * 110); };
  let cur = null;

  function play(c, el) {
    if (cur) cur.stop();
    const box = el.querySelector('#fld'), F = box.querySelector('.field'), P = plan(c.s), mine = plays(c), key = c.s.k, t0 = c.s.t0, time = () => c.now() - t0 - INTRO, rec = (i) => (c.a && c.a[i]) || null, ids = Core.actOf(c.s).filter((i) => c.p[i]);
    const old = mine && rec(c.me), A = mine ? fresh(old) : null; if (old && old.f) A.f = old.f; if (A && A.f && A.f.o) { A.r = ROWS; }
    let live = true, V = null, iv = 0, dirty = false, mv = null, busy = 0, want = null, lastN = -9, open = opened(c.a, c.s, c.me), ok3 = W3.ok(), told = new Set(open); const seen = {}, pops = popper(F);
    if (mine) F.insertAdjacentHTML('beforeend', '<div class="tpk" hidden><b></b><span></span></div>'); const hud = F.querySelector('.tpk');
    const been = new Set(), pal = new Set(); if (A) A.path.forEach((x, r) => { if (x >= 0) been.add(idx(x, r)); });
    const send = () => { dirty = !c.live(c.me, enc(A)); }, fin = () => { if (A.f) return; A.f = result(A); c.submit('f', A.f); };
    const ready = () => mine && ok3 && !A.f && !mv && time() >= 0 && time() < TIME - INTRO && c.now() >= busy;
    const go = () => moves(open, A.c, A.r);
    function start(m) { mv = { c: m[0], r: m[1], at: c.now() + HOP }; want = null; V.go(c.me, m[0], m[1], 'hop'); Snd.play('tap1', .7, 1.1); buzz(8); show(-1); }
    function land() {
      const m = mv; mv = null; const t = time(), n0 = A.hits, r = arrive(P, A, m.c, m.r, t);
      if (r === 'tent') { V.go(c.me, 2, ROWS, 'hop'); Snd.play('win'); Snd.play('stamp'); buzz(60); V.S.puff(0, 2.4, TENT, ['#F7C94B', '#E8593F', '#FFF6E3', '#6FB1E0'], 34, 6); pops([50, 40], 'وصلت الخيمة!', 'gold', 2200); send(); fin(); }
      else if (r === 'trap') { const k = idx(m.c, m.r), ty = P.trap[k]; told.add(k); open.add(k); c.submit('s/' + n0, { k, t: cap(Math.round(t), 0, 99999) }); V.reveal(k); V.go(c.me, A.c, A.r, 'fly'); busy = c.now() + FLY; Snd.play(ty === 1 ? 'lid' : ty === 2 ? 'thud' : 'cloth', 1, ty === 2 ? 1.3 : 1); Snd.play('slide', .8, 1.3); V.S.puff(X(m.c), .5, Z(m.r), ['#F6DCA6', '#EBB062', '#D99A4C'], 18, 5); V.S.shake(.25); pops([50, 26], pick(SAY[ty]), 'red', 1400); buzz([30, 30, 60]); for (const q of [...been]) if ((q / COLS | 0) > A.r) been.delete(q); send(); }
      else { been.add(idx(m.c, m.r)); Snd.play('stick', .5, .8); send(); }
    }
    // رقم الكاشف أسفل الشاشة
    function show(n) { if (!hud) return; const f = A.r < 0; if (n === lastN) return; lastN = n; if (n < 0) return; hud.hidden = false; const b = hud.firstChild; b.textContent = f ? '؟' : n; b.style.background = f ? '#FFF6E3' : heat(n); hud.lastChild.textContent = word(n, f); hud.classList.remove('new'); void hud.offsetWidth; hud.classList.add('new'); if (!f) beep(n); }
    function step() {
      if (!live || c.s.k !== key || c.s.ph !== 'play') return; const n = c.now();
      opened(c.a, c.s, c.me).forEach((k) => open.add(k)); if (mine && Core.vs(c.s)) { pal.clear(); ids.forEach((i) => { const m = Core.mate(c.s, i, c.me) && (rec(i) || {}).m; if (m) dec(m).forEach((x, r) => { if (x >= 0) pal.add(idx(x, r)); }); }); }
      if (V) open.forEach((k) => { if (!V.V[k]) V.reveal(k, told.has(k)); });
      if (mv && n >= mv.at && V) land(); if (dirty && time() < TIME - INTRO) send();
      if (want && ready() && go().some((m) => m[0] === want[0] && m[1] === want[1])) start(want);
      if (hud) { if (A.f || time() < 0) hud.hidden = true; else if (ready()) show(count(P, open, A.c, A.r)); }
      if (!V) return;
      // بقية اللاعبين: من آخر موضع أرسلوه
      ids.forEach((i) => { if (i === c.me) return; const x = rec(i), m = x && x.m, k = x && x.s ? Object.keys(x.s).length : 0, r = x && x.f && x.f.o ? ROWS : m ? m.y : -1, cc = r === ROWS ? 2 : m ? m.x : 2, s = seen[i];
        if (!s) { seen[i] = { c: cc, r, k }; V.put({ id: i, av: c.p[i].av, name: c.p[i].n }, cc, r); return; }
        if (k > s.k) { const e = x.s[k - 1]; s.k = k; if (e) { s.via = e.k; if (!told.has(e.k)) { told.add(e.k); Snd.play('thud', .35, 1.4); const q = V.scr(e.k % COLS, e.k / COLS | 0, 1.6); if (q[1] > 0 && q[1] < 100) pops(q, `${c.nm(i)} كشف وحدة!`, 'mini', 1500); } } }
        if (cc !== s.c || r !== s.r || (s.via !== undefined && s.via !== null)) { const fly = s.via !== undefined && s.via !== null; if (fly && cc === s.c && r === s.r && !s.w) { s.w = n + 260; return; } if (fly && s.w && n < s.w && cc === s.c && r === s.r) return; V.go(i, cc, r, fly ? 'fly' : 'hop', fly ? s.via : undefined); if (r === ROWS && s.r !== ROWS) { Snd.play('stamp', .5); pops([50, 16], `${c.nm(i)} وصل الخيمة!`, 'mini', 1700); } s.c = cc; s.r = r; s.via = null; s.w = 0; } });
    }
    const tap = (e) => { if (!e.isPrimary || !V || !mine || A.f) return; if (time() < 0) return; e.preventDefault(); const base = mv ? null : go(); // نقرة مبكرة أثناء القفزة تُحفظ
      if (ready()) { const m = V.near(e, base); if (m) start(m); else { V.no(); Snd.play('tap2', .4, .7); } }
      else if (mv && !P.trap[idx(mv.c, Math.min(ROWS - 1, mv.r))] && mv.r < ROWS) { const m = V.near(e, moves(open, mv.c, mv.r)); if (m) want = m; } };
    const KEY = { ArrowUp: 0, KeyW: 0, ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, KeyQ: -2, KeyE: 2 }, keyd = (e) => { const d = KEY[e.code]; if (d === undefined || !V || !document.getElementById('sheet').hidden) return; e.preventDefault(); if (e.repeat || !ready()) return; const l = go(), m = Math.abs(d) === 2 ? l.find((q) => q[1] === A.r + 1 && q[0] === A.c + d / 2) : d ? l.find((q) => q[1] === A.r && q[0] === A.c + d) : l.find((q) => q[1] === ROWS || (q[1] === A.r + 1 && q[0] === A.c)); if (m) start(m); else V.no(); };
    if (mine) { F.addEventListener('pointerdown', tap); addEventListener('keydown', keyd); }
    if (!ok3) F.insertAdjacentHTML('beforeend', '<h2 class="c" style="position:absolute;inset:0;display:grid;place-items:center;padding:24px;background:#EBB062">جوالك ما يدعم هالجولة، والجاية دورك</h2>');
    else Rkn.go('salt').then((K) => { if (!live || !box.isConnected) return;
      V = api.V = scene(K, F.querySelector('.layer'), { P, me: mine ? c.me : null, tick: step, open: () => open, intro: () => (time() > 0 ? 1 : cap((c.now() - t0 - 700) / (INTRO - 900), 0, 1)), look: (i) => ({ off: !(c.p[i] && c.p[i].on) }), ev(k, p) { if (k === 'land') Snd.play('thud', p.me ? .8 : .2, p.me ? 1 : 1.3); },
        mine: () => (mine ? { seen: (k) => (been.has(k) || pal.has(k) ? count(P, open, k % COLS, k / COLS | 0) : -1), go: ready() ? go() : null, n: ready() && A.r >= 0 ? count(P, open, A.c, A.r) : -1 } : null) });
      if (mine) V.put({ id: c.me, me: true, av: c.p[c.me].av }, A.c, A.r); step(); }).catch((e) => console.warn('[khabsa] 3d', e && e.message));
    const left = -time() - 100; if (left > 700 && ok3) { const d = document.createElement('div'); d.className = 'intro'; d.innerHTML = `<b>الربع الخالي</b><span>${mine ? 'امش للخيمة، وانتبه من المفاجآت' : 'مين يوصل الخيمة أول؟'}</span>`; F.append(d); setTimeout(() => d.remove(), left); }
    if (mine) c.onTimeout(() => { if (A.f) return; if (mv && V && c.now() >= mv.at) land(); fin(); if (!A.f.o && ok3) pops([50, 35], 'خلص الوقت!', 'red', 2000); });
    iv = setInterval(step, 100);
    const api = cur = { A, P, time, V: null, go, ready, start: (m) => (ready() ? (start(m), true) : false), get open() { return open; }, stop() { if (!live) return; live = false; clearInterval(iv); removeEventListener('keydown', keyd); if (V) V.stop(); if (cur === api) cur = null; } };
  }

  /* الآلي: يستنتج من أرقام خاناته، ويستعجل أحيانًا ويغلط */
  // خطر كل خانة متاحة من الأرقام التي شافها
  function risk(P, open, been, m) { const k = idx(m[0], m[1]); if (m[1] === ROWS) return 0; let v = .33; for (const q of been) { const l = moves(open, q % COLS, q / COLS | 0).filter((z) => z[1] < ROWS && !been.has(idx(z[0], z[1]))); if (!l.some((z) => idx(z[0], z[1]) === k)) continue; const n = count(P, open, q % COLS, q / COLS | 0); if (!n) return 0; v = Math.max(v === .33 ? 0 : v, n / l.length); } return been.has(k) ? .5 : v; }
  function bot(c, id, m, late) {
    if (m.f) return; const P = plan(c.s), n = c.now(), t = n - c.s.t0 - INTRO, x = c.a && c.a[id], open = opened(c.a, c.s, id);
    if (!m.A) { m.A = fresh(x); m.been = new Set(); m.A.path.forEach((q, r) => { if (q >= 0) m.been.add(idx(q, r)); }); m.sk = .5 + Math.random() * .42; m.gap = 850 + Math.random() * 750; m.at = Math.max(n, c.s.t0 + INTRO) + 400 + Math.random() * 900; }
    const A = m.A, fin = () => { m.f = 1; c.put(id, 'f', result(A)); }; if (late) return fin(); if (t < 0 || n < m.at) { if (m.dirty) m.dirty = !c.live(id, enc(A)); return; }
    const l = moves(open, A.c, A.r).filter((q) => q[1] === ROWS || q[1] > A.r || !m.been.has(idx(q[0], q[1]))), L = l.length ? l : moves(open, A.c, A.r), by = L.map((q) => ({ q, v: risk(P, open, m.been, q) + (q[1] > A.r ? 0 : .12) + Math.random() * .1 })).sort((a, b) => a.v - b.v), go = Math.random() < m.sk ? by[0].q : pick(L), k = idx(go[0], go[1]), r = arrive(P, A, go[0], go[1], Math.round(t - Math.random() * 190));
    m.at = n + m.gap * (.6 + Math.random() * .8) + (count(P, open, A.c, A.r) > 1 ? 350 : 0);
    if (r === 'trap') { c.put(id, 's/' + (A.hits - 1), { k, t: cap(Math.round(t), 0, 99999) }); m.been = new Set([...m.been].filter((q) => (q / COLS | 0) <= A.r)); m.at += FLY; } else if (r === 'ok') m.been.add(k);
    m.dirty = !c.live(id, enc(A)); if (r === 'tent') fin();
  }

  const UI = {
    get cur() { return cur; }, stop() { if (cur) cur.stop(); }, play, bot, update() {},
    html(c) { style(); return `<div class="tpw"><div id="fld" class="tp${plays(c) ? '' : ' w'}">${fieldHTML}</div>${plays(c) || c.tv ? '' : '<p class="c">تفرّج عليهم، ودورك الجولة الجاية</p>'}</div>`; },
    show(c) {
      const R = c.s.res, o = R.ord.split(',').filter((i) => c.p[i]), top = o[0], f = (i) => (c.a && c.a[i] && c.a[i].f) || null, won = (i) => (f(i) ? !!f(i).o : R.n[i] > ROWS), any = won(top), pos = o.indexOf(c.me), h = Core.rng(c.s.k + 'v')(), pk = (a) => a[Math.floor(h * a.length)];
      const t = !any ? 'الرمل غلبكم كلكم!' : pos === 0 ? pk(['أول واحد في الخيمة!', 'القهوة عليك!', 'دليلة الصحراء!']) : pos >= 0 && !won(c.me) ? pk(['القهوة بردت وأنت بالرمل', 'الجربوع يسلّم عليك', 'ضيّعت الدرب!']) : `${c.nm(top)} أول من تقهوى`;
      const lose = o.length > 2 ? o[o.length - 1] : null, hit = (i) => { const d = f(i) ? f(i).d : 0; return d ? `، ${surp(d)}` : won(i) ? '، بلا مفاجآت' : ''; }, lf = (n) => { const q = ROWS + 1 - n; return n === 0 ? 'ما تحرك من مكانه' : q === 1 ? 'على باب الخيمة' : q === 2 ? 'باقي له صف واحد' : q === 3 ? 'باقي له صفين' : `باقي له ${q - 1} صفوف`; };
      return `<h1>${t}</h1><div class="res" style="--n:${o.length}">${o.map((i, n) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - n) * .28}s"><div class="${i === lose ? 'boxed' : n === 0 && any ? 'fly' : ''}">${Cast.svg(c.p[i].av, i === lose ? 'dizzy' : n === 0 && any ? 'happy' : R.ok[i] ? 'wink' : 'idle', i !== lose)}${i === lose ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)}<small>${won(i) && f(i) ? `${(f(i).t / 1000).toFixed(1)} ثانية` : lf(R.n[i])}${hit(i)}</small></span>${R.done ? `<span class="pt">+${R.gain[i] || 0}</span>` : ''}</div>`).join('')}</div>`;
    }
  };

  /* ---------- الشرح ---------- */
  const STEPS = ['انقر خانة مضيئة', 'الرقم: كم مفاجأة حولك', 'والخيمة للأسرع!'];
  function demo(root, av, wait, av2 = '61') {
    style(); if (cur) cur.stop();
    root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm tp">${fieldHTML}</div>`;
    const F = root.querySelector('.field'), P = { trap: Array(NN).fill(0) }, st = (k) => { const h = root.querySelector('#dt'); if (!h) return; h.textContent = STEPS[k]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= k)); }; [[1, 6, 1], [3, 7, 2], [4, 6, 3], [0, 8, 1]].forEach(([c, r, t]) => { P.trap[idx(c, r)] = t; });
    const pops = popper(F), open = new Set(), been = new Set([idx(2, 4)]), A = { c: 2, r: 4 }; let live = true, V = null, busy = false; const hand = document.createElement('div'); hand.className = 'hand'; hand.style.cssText = 'opacity:0;z-index:3;transition:left .25s steps(5),top .25s steps(5)'; hand.innerHTML = '<svg viewBox="0 0 60 70"><path d="M22 34V11c0-7 11-7 11 0v19l17 5c5 2 7 6 6 11l-4 20H22L7 45c-3-6 4-10 8-6z" fill="#FFF6E3" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>'; F.append(hand);
    F.insertAdjacentHTML('beforeend', '<div class="tpk"><b></b><span></span></div>'); const hud = F.querySelector('.tpk'), hs = () => { const n = count(P, open, A.c, A.r); hud.firstChild.textContent = n; hud.firstChild.style.background = heat(n); hud.lastChild.textContent = word(n); hud.classList.remove('new'); void hud.offsetWidth; hud.classList.add('new'); }; hs();
    const mv = (ms, c, r) => { wait(ms - 420, () => { if (!live || !V) return; const q = V.scr(c, r); hand.style.opacity = 1; hand.style.left = q[0] + '%'; hand.style.top = q[1] + '%'; }); wait(ms, () => { if (!live || !V) return; busy = true; V.go('d', c, r, 'hop'); Snd.play('tap1', .6); wait(ms + 320, () => { A.c = c; A.r = r; busy = false; if (r < ROWS) { been.add(idx(c, r)); hs(); const n = count(P, open, c, r); if (n) Snd.play('tap2', .6, 1.3); } else { hud.hidden = true; hand.style.opacity = 0; Snd.play('stamp'); pops([50, 30], 'وصلت الخيمة!', 'gold', 2200); V.S.puff(0, 2.4, TENT, ['#F7C94B', '#E8593F', '#FFF6E3', '#6FB1E0'], 30, 6); } }); }); };
    mv(1500, 2, 5); wait(2500, () => st(1));
    wait(3300, () => { if (live && V) V.go('e', 1, 5, 'hop'); }); wait(4100, () => { if (live && V) V.go('e', 1, 6, 'hop'); }); wait(4420, () => { if (!live || !V) return; const k = idx(1, 6); open.add(k); V.reveal(k); V.go('e', 1, 3, 'fly'); Snd.play('lid'); Snd.play('slide', .7, 1.3); V.S.puff(X(1), .5, Z(6), ['#F6DCA6', '#EBB062', '#D99A4C'], 16, 5); pops(V.scr(1, 6, 3), 'طييير!', 'red', 1300); hs(); });
    mv(5700, 2, 6); wait(6100, () => st(2)); mv(6800, 2, 7); mv(7500, 2, 8); mv(8200, 2, ROWS);
    const api = cur = { stop() { if (!live) return; live = false; if (V) V.stop(); if (cur === api) cur = null; } };
    if (W3.ok()) Rkn.go('salt', root).then((K) => { if (!live || !F.isConnected) return; V = scene(K, F.querySelector('.layer'), { P, me: 'd', tick() {}, open: () => open, ev() {}, mine: () => ({ seen: (k) => (been.has(k) ? count(P, open, k % COLS, k / COLS | 0) : -1), go: busy || A.r === ROWS ? null : moves(open, A.c, A.r), n: busy || A.r === ROWS ? -1 : count(P, open, A.c, A.r) }) }); V.put({ id: 'd', me: true, av }, 2, 4); V.put({ id: 'e', av: av2, name: '' }, 1, 4); }).catch((e) => console.warn('[khabsa] 3d', e && e.message));
    return api;
  }

  const G = { id: 'trap', name: 'ممر المفاجآت', time: TIME, STEPS, rank, demo, ui: UI,
    RULES: ['انقر خانة مضيئة جنبك أو قدامك، وامش إلى الخيمة', 'رقم الكاشف: كم مفاجأة مخفية في الخانات المضيئة حولك', 'المفاجأة ترجّعك صفين أو ثلاثة، وتنكشف للكل', 'الأول من يوصل الخيمة، وإن خلص الوقت فالأبعد'],
    done: (x) => !!(x && x.f), badge: (x) => (x && x.f && x.f.o ? '' : x && x.m ? x.m.h : ''),
    T: { COLS, ROWS, INTRO, TIME, plan, next, solvable, count, moves, back, opened, enc, dec, fresh, arrive, result, idx, risk, scene } };
  // الفرق: مجموع الصفوف، ومن وصل الخيمة بدري يزيد فريقه
  G.vs = { tip: 'أرقام خويك تطلع لك، واللي يكشفه الخصوم مخفي عنك. نجمع صفوف الفريق', unit: 'صف', show: (v) => v.map((x) => Math.floor(x / 10)), score: (s, a) => Core.sum(s, (i) => { const x = (a && a[i]) || {}, f = x.f; return f ? f.n * 10 + (f.o ? 5 + 20 * (1 - f.t / TIME) : 0) : x.m ? Math.min(ROWS, x.m.h || 0) * 10 : 0; }) };
  G.lead = true; Core.reg(G);
})();
