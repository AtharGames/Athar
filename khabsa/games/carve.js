/* =========================================================
   خبصة | نسخة طبق
   العلا، جنب جبل الفيل: تمثال من الحجر الرملي ينكشف 4 ثوانٍ ثم يتغطى، وكل لاعب ينحت مثله من ذاكرته.
   التمثال شبكة 6×6 من بذرة الجولة. كل لاعب يرسل خاناته المنحوتة رقمين (18 بت لكل رقم):
   m = {a,b} وهو ينحت، و s/0 = {a,b,t} إذا خلص. الكشف يبدأ عند الجميع في اللحظة نفسها، وبعده تُكتب f.
   f = { o: 50% فأكثر، n: نسبة التطابق، t: وقت الانتهاء، d: عدد الأخطاء }
   ========================================================= */
(() => {
  'use strict';
  const N = 6, NN = 36, GOOD = 50;
  // مواعيد الجولة: لوحة المكان، ثم الحفظ، ثم التغطية، ثم النحت، ثم الكشف
  const TL = { mem: 1900, hide: 5900, carve: 6900, end: 24900 }, WAIT = 450, SHOWN = 3600, TIME = 29400;
  const cap = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (a) => a[Math.random() * a.length | 0];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const buzz = (n) => { if (navigator.vibrate && !(navigator.userActivation && !navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };

  /* ---------- التماثيل: # يبقى. dots زينة على الأصل: [عمود، صف، نصف القطر، لون] ---------- */
  const ART = [
    { n: 'جمل', g: ['....##', '.##.#.', '#####.', '#####.', '#...#.', '#...#.'], dots: [[2, 2.6, .3, 'r'], [3, 2.6, .3, 'r']] },
    { n: 'دلّة', g: ['..##..', '####.#', '#.####', '#.##..', '####..', '.####.'], dots: [[2.5, -.02, .16, 'r']] },
    { n: 'نخلة', g: ['.####.', '######', '#.##.#', '..##..', '..##..', '.####.'], dots: [[1.4, 1.3, .17, 'o'], [3.6, 1.3, .17, 'o'], [2.5, 1.45, .17, 'o']] },
    { n: 'سنبوك', g: ['..#...', '..##..', '..###.', '..#...', '######', '.####.'], dots: [[1, 4.5, .1, 'k'], [2.5, 4.5, .1, 'k'], [4, 4.5, .1, 'k']] },
    { n: 'قصر طين', g: ['#.##.#', '#.##.#', '######', '##..##', '##..##', '##..##'], dots: [[0, 1, .12, 'k'], [5, 1, .12, 'k'], [2, 1.2, .12, 'k'], [3, 1.2, .12, 'k']] },
    { n: 'صقر', g: ['..##..', '..####', '..###.', '.####.', '####..', '#.#...'], dots: [[4.75, 1, .19, 'o'], [2.4, 2.7, .1, 'd'], [2.1, 3.3, .1, 'd'], [3, 3.2, .1, 'd']] },
    { n: 'كرسي', g: ['#.....', '#.....', '#.....', '#####.', '#...#.', '#...#.'], dots: [[1.5, 3, .13, 'r'], [2.5, 3, .13, 'r'], [3.5, 3, .13, 'r']] },
    { n: 'مفتاح', g: ['.###..', '.#.#..', '.###..', '..#...', '..###.', '..##..'], dots: [] },
    { n: 'سمكة', g: ['......', '#..##.', '##.###', '######', '##.###', '#..##.'], dots: [[3.1, 3.4, .1, 'r'], [2.4, 3, .1, 'r']] },
    { n: 'فانوس', g: ['..##..', '.####.', '.#..#.', '.#..#.', '.####.', '######'], dots: [[2.5, 1, .15, 'o']] },
    { n: 'فيل', g: ['.####.', '######', '######', '#.####', '#.#..#', '#.#..#'], dots: [[2.6, 1.5, .24, 'd']] },
    { n: 'خيمة', g: ['..##..', '.####.', '.####.', '######', '##..##', '##..##'], dots: [[1.5, 2, .12, 'r'], [2.5, 2, .12, 'r'], [3.5, 2, .12, 'r']] },
    { n: 'مظلة', g: ['..##..', '.####.', '######', '..#...', '..#...', '.##...'], dots: [[1, 2, .13, 'r'], [2.5, 1.5, .13, 'r'], [4, 2, .13, 'r']] },
    { n: 'وانيت', g: ['......', '..##..', '..###.', '######', '######', '.#..#.'], dots: [[1, 4.75, .3, 'k'], [4, 4.75, .3, 'k'], [3.1, 1.55, .2, 'c']] },
    { n: 'سلحفاة', g: ['......', '.###..', '#####.', '######', '#####.', '.#..#.'], dots: [[1.4, 2.2, .16, 'd'], [2.6, 2.4, .16, 'd'], [1.8, 3.2, .16, 'd']] },
    { n: 'سلّم', g: ['#...#.', '#####.', '#...#.', '#####.', '#...#.', '#####.'], dots: [] }
  ];
  const DOT = { k: '#2B2118', r: '#E8593F', o: '#E08A2C', d: '#C08347', c: '#A9E2F4' };

  const memo = {};
  // تمثال الجولة: keep[i] = 1 يبقى. قد ينقلب يمينًا ويسارًا، ولا يتكرر حتى تنتهي القائمة
  function plan(s) {
    const key = s.seed + '|' + s.k; if (memo.key === key) return memo.p;
    const q = Core.shuffle([...ART.keys()], Core.rng(s.seed + 'art')), r = Core.rng(s.seed + s.k + 'carve'), P = make(ART[q[((s.r || 0) + (s.gm || 1) * 5 + (s.duel ? s.duel.i : 0)) % q.length]], r() < .5);
    P.stand = r() < .5 ? 2 : 3; memo.key = key; return (memo.p = P);
  }
  function make(A, flip) {
    const keep = []; for (let i = 0; i < NN; i++) { const c = i % N; keep.push(A.g[i / N | 0][flip ? N - 1 - c : c] === '#' ? 1 : 0); }
    const F = keep.reduce((a, b) => a + b, 0); return { n: A.n, keep, F, E: NN - F, stand: 2, dots: A.dots.map(([c, r, q, k]) => [flip ? N - 1 - c : c, r, q, DOT[k]]) };
  }
  // out[i] = 1 خانة منحوتة. النسبة: 100 ناقص نصيب ما بقي وهو زايد، ونصيب ما انكسر وهو من التمثال. الحجر الكامل 0 والفاضي 0
  function score(P, out) { let l = 0, w = 0; for (let i = 0; i < NN; i++) if (P.keep[i]) w += out[i] ? 1 : 0; else l += out[i] ? 0 : 1; return { n: Math.round(100 * Math.max(0, 1 - l / P.E - w / P.F)), d: l + w }; }
  const enc = (o) => { let a = 0, b = 0; for (let i = 0; i < 18; i++) { if (o[i]) a |= 1 << i; if (o[i + 18]) b |= 1 << i; } return { a, b }; };
  const dec = (m) => { const o = Array(NN).fill(0); if (m) for (let i = 0; i < 18; i++) { o[i] = (m.a >> i) & 1; o[i + 18] = (m.b >> i) & 1; } return o; };
  const cut = (x) => (x ? (x.s && x.s[0]) || x.m || null : null), sum = (o) => o.reduce((a, b) => a + b, 0);
  // لحظة الكشف: إذا خلص كل المتصلين، وإلا نهاية وقت النحت
  function revealAt(c) {
    const ids = Core.actOf(c.s).filter((i) => c.p[i]), T = ids.map((i) => { const x = c.a && c.a[i]; return x && x.s && x.s[0] ? x.s[0].t : c.p[i].on ? Infinity : 0; }); return Math.min(TL.end, Math.max(TL.carve, ...T)) + WAIT;
  }
  const result = (P, o, t) => { const q = score(P, o); return { o: q.n >= GOOD ? 1 : 0, n: q.n, t: cap(Math.round(t), 0, 99999), d: q.d }; };

  function rank(s, a) {
    const P = plan(s), act = Core.actOf(s), v = {}; act.forEach((id) => { const x = a && a[id], f = x && x.f, m = cut(x), q = f ? f : m ? score(P, dec(m)) : { n: 0 }; v[id] = { n: q.n, t: f ? f.t : m && m.t ? m.t : 99999 }; });
    const cmp = (x, y) => v[y].n - v[x].n || (v[x].n ? v[x].t - v[y].t : 0), ord = act.slice().sort(cmp), pl = {}, half = Math.ceil(act.length / 2);
    ord.forEach((id, i) => { pl[id] = i && cmp(ord[i - 1], id) === 0 ? pl[ord[i - 1]] : i; });
    return { ord, place: pl, ok: Object.fromEntries(act.map((id) => [id, v[id].n >= GOOD && pl[id] < half ? 1 : 0])), n: Object.fromEntries(act.map((id) => [id, v[id].n])) };
  }

  /* ---------- الواجهة ---------- */
  const css = `
#fld.cv{width:min(100vw,480px);height:clamp(260px,calc(100dvh - 268px),600px)}
#fld.cv>.field{aspect-ratio:auto;height:100%;cursor:crosshair}
.cvw{width:100%;display:flex;flex-direction:column;align-items:center;gap:8px}
.cvb{position:absolute;inset:auto 0 8px;display:flex;align-items:center;justify-content:center;gap:10px;padding:0 10px;pointer-events:none}
.cvb .btn{pointer-events:auto;min-width:112px;transform:none}
.cvb .btn:disabled{background:#B9AF9A}
.cvb span{background:var(--cream);color:var(--ink);border:3px solid var(--ink);padding:5px 12px 8px;line-height:1.3}
.cvb span.go{background:var(--yel)}
.cvp{position:absolute;transform:translate(-50%,-50%);font:400 40px/1.1 Lalezar,Tahoma,sans-serif;padding:0 12px 5px;border:3px solid var(--ink);background:var(--cream);color:var(--ink);pointer-events:none;direction:ltr}
.cvp.ok{background:#8AD867}.cvp.no{background:#F0705A}
.cvt{display:block;height:100%;aspect-ratio:1;background:#F6E2BE;border:2px solid var(--ink)}
.line .cve{display:flex;gap:8px;align-items:center;height:92%}.cve .cvt{max-height:64px}
.cvo{display:flex;align-items:center;justify-content:center;gap:10px;height:62px}.cvo b{font:400 24px/1.1 Lalezar,Tahoma,sans-serif;background:var(--cream);color:var(--ink);border:3px solid var(--ink);padding:1px 12px 6px}
@media (max-height:660px){#fld.cv{height:clamp(240px,calc(100dvh - 232px),600px)}.cvo{height:46px}.cvb .btn{min-height:44px}}
@media (min-width:700px) and (min-height:900px){body:not(.tv) #fld.cv:not(.dm){height:clamp(260px,calc(100dvh/1.35 - 268px),600px)}}
#fld.cv.dm{width:min(100%,calc((100dvh - 250px)*.8));height:auto}#fld.cv.dm>.field{aspect-ratio:.8;height:auto}
#sheet #fld.cv.dm{width:min(100%,calc((100dvh - 400px)*.8))}
body:not(.tv) #fld.cv.w{height:clamp(220px,calc(100dvh - 306px),560px)}
body.tv #fld.cv{width:min(62vw,calc(100dvh - 46px)*1.12);height:calc(100dvh - 46px)}body.tv .cvo{height:72px}body.tv .cvo+.res .line{height:min(96px,11.4dvh)}body.tv .cvo b{font-size:44px}body.tv .cve .cvt{max-height:76px}body.tv .cvb span{font-size:26px}
body:not(.tv) .cvo+.res{gap:6px}body:not(.tv) .cvo+.res .line{height:clamp(36px,calc((100dvh - 214px)/var(--n,8) - 6px),80px)}body:not(.tv) .cvo+.res .nm{font-size:17px;line-height:1.1}body:not(.tv) .cvo+.res small{font-size:13px;line-height:1.15}
body.tv #fld.cv.dm{width:calc((100dvh - 260px)*.8);height:auto}`;
  const style = () => { if (document.getElementById('carve-css')) return; const e = document.createElement('style'); e.id = 'carve-css'; e.textContent = css; document.head.append(e); };
  // صورة مصغّرة: الأصل، أو نحت لاعب (أحمر = زايد ما انشال، مربع مفرّغ = انكسر وهو من التمثال)
  const thumb = (P, out) => `<svg class="cvt" viewBox="-3 -3 66 66" aria-hidden="true">${P.keep.map((k, i) => { const x = i % N * 10, y = (i / N | 0) * 10, on = out ? !out[i] : k; return on ? `<path d="M${x} ${y}h10v10h-10z" fill="${k ? '#C98A4B' : '#E8593F'}" stroke="#2B2118" stroke-width="1"/>` : out && k ? `<path d="M${x + 2} ${y + 2}h6v6h-6z" fill="none" stroke="#E8593F" stroke-width="2"/>` : ''; }).join('')}</svg>`;

  /* ---------- المشهد ----------
     o: { P, tl, now(), r0() لحظة الكشف, me: {av, out()}|null, list: [{id, av, name}] البقية, st(p) → { out, done, res }, ev(نوع, بيانات) }
     res لا تُعطى إلا وقت الكشف حتى لا يغش أحد من أحد */
  const PY = 1.15, DZ = 1.5, LY = [6.9, 12.3];
  function scene(K, host, o) {
    const { T, C } = K, E = Land(K), S = K.stage(host, { theme: E.themes.alula, fov: 32, reach: 19 }), P = o.P, solo = !!o.me, L = o.list;
    S.scene.fog.near = 70; S.scene.fog.far = 150; S.sun.position.set(-9, 22, 20);
    const R1 = '#C9824A', R2 = '#D9955A', R3 = '#B56F3B', TOP = '#EDBE86';

    /* المكان: مصطبتان من الصخر الرملي، وجبل الفيل خلفهما */
    const B = Rkn.open(K, S, 'salt'); let X = null; // الورشة من بلندر (sets/carve.js)، وإلا فالشكل القديم
    if (B) X = Sets.carve(S, K, B, { PY, LY, solo }); else {
    const fx = new T.Group(), put = (g, x, y, z, ry = 0, s = 1) => { K.at(g, x, y, z, ry); if (s !== 1) g.scale.setScalar(s); fx.add(g); return g; }, rr = Core.rng('ula');
    const shelf = (y0, y1, z, d, w) => { let x = -w / 2; while (x < w / 2) { const q = 3 + rr() * 2.6, j = rr() * .7; put(K.box(q, y1 - y0, d, [R1, R2, R1, R3][rr() * 4 | 0], .09), x + q / 2, (y0 + y1) / 2 - .02, z - d / 2 + j); [.3, .62].forEach((k) => put(K.box(q * .86, .1, .05, '#A8632F', 0), x + q / 2, y0 + (y1 - y0) * k, z + j + .03)); put(K.box(q + .04, .26, d + .3, TOP, .05), x + q / 2, y1 - .1, z - d / 2 + j); x += q; } };
    shelf(0, LY[0], -9.4, 5, 44); shelf(LY[0], LY[1], -14.6, 6, 50);
    const el = E.elephant(3, 1.4); put(el, 4.4, LY[1] - 3.2, -32);
    put(E.cliff(20, 17, 4), -25, 3, -36); put(E.cliff(18, 13, 4), 31, 3, -40);
    [[-6.4, -5.8, 5], [-9, -4.4, 6.2], [12.6, -5.6, 5.6], [15.4, -4, 6.6], [-13, -6, 5.4], [18.5, -6, 5]].forEach(([x, z, h]) => put(E.palm(h), x, 0, z, x));
    [[-5, 3.6, .7], [13, 2.6, .9], [-8.4, 1, 1.1], [16.6, 0, 1.2]].forEach(([x, z, r]) => put(E.rock(r), x, 0, z, x)); [[-6.4, 2.6], [11.8, 4], [-4.9, -3], [12.4, -2.6]].forEach(([x, z]) => put(E.shrub(), x, 0, z));
    put(E.basket(), -5.6, 0, .6); put(E.lantern(2.4), 12.1, 0, .6); put(K.crate(1.5, 1.1, 1.3), -6.8, 0, -1.6, .3);
    const ped = (x) => { put(K.box(7, PY - .28, 3, R3, .1), x, (PY - .28) / 2, 0); put(K.box(7.4, .3, 3.4, TOP, .1), x, PY - .15, 0); }; ped(0); if (solo) ped(7.9);
    S.add(K.bake(fx));
    }

    /* مكعبات كل التماثيل في شبكتين فقط */
    const MAX = NN * (L.length + 2) + 90, ug = new T.BoxGeometry(1, 1, 1), face = K.canvasTex(128, 128, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); x.fillStyle = 'rgba(176,116,60,.34)'; [[30, 36, 5], [86, 28, 3.5], [58, 78, 4], [98, 92, 5], [26, 98, 3.5]].forEach(([a, b, q]) => { x.beginPath(); x.ellipse(a, b, q * 1.5, q, .3, 0, 7); x.fill(); }); x.strokeStyle = 'rgba(70,46,26,.92)'; x.lineWidth = 7; x.strokeRect(0, 0, 128, 128); }), bm = new T.MeshToonMaterial({ color: '#fff', map: face, gradientMap: K.mat('#fff').gradientMap }), im = new T.InstancedMesh(ug, bm, MAX), ik = new T.InstancedMesh(ug, K.flat(K.INK, { side: T.BackSide }), MAX); im.castShadow = im.receiveShadow = true; im.frustumCulled = ik.frustumCulled = false; im.setColorAt(0, new T.Color('#fff')); S.add(im, ik);
    const M = new T.Matrix4(), M2 = new T.Matrix4(), Q = new T.Quaternion(), EU = new T.Euler(), V = new T.Vector3(), W = new T.Vector3(), col = {}, C3 = (c) => col[c] || (col[c] = new T.Color(c)); let cnt = 0;
    const SAND = ['#F9E3BB', '#F2D3A1', '#F7DBAE', '#EDC892', '#F5D7A7', '#F0CD9A'], GOLD = ['#FFE08A', '#F9D070', '#FFDB80', '#F5C863', '#FCD678', '#F7CC6A'];
    // مكعب: G مصفوفة تمثاله، ثم موضعه ودورانه ومقاسه
    const cell = (G, x, y, z, rx, ry, rz, s, c, ln = .055, dz = DZ, gap = 0) => { if (cnt >= MAX || s <= 0) return; Q.setFromEuler(EU.set(rx, ry, rz)); M.compose(V.set(x, y, z), Q, W.set(s * (1 - gap), s * (1 - gap), dz * s)); if (G) M.premultiply(G); im.setMatrixAt(cnt, M); im.setColorAt(cnt, C3(c)); M.compose(V.set(x, y, z), Q, W.set(s + ln * 2, s + ln * 2, dz * s + ln * 2)); if (G) M.premultiply(G); ik.setMatrixAt(cnt, M); cnt++; };
    const CX = (i) => i % N - (N - 1) / 2, CY = (i) => N - 1 - (i / N | 0) + .5, hash = (i) => { const q = Math.sin(i * 127.1 + 3.7) * 43758.5; return q - Math.floor(q); };
    const tint = (i, set) => set[((i / N | 0) + (hash(i) > .72 ? 1 : 0)) % set.length];

    /* القماش الذي يغطي الأصل: سدو أحمر بخطوط */
    const cloth = (() => { const mk = (l) => { const g = new T.BoxGeometry(6.7, 6.55, 2.3, 26, 10, 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const u = (3.275 - y) / 6.55, a = Math.atan2(z * 2.4, x), f = u * u * .24 * Math.sin(a * 13) + u * .24; x *= 1 + f * .16; z *= 1 + f * .42; const len = Math.hypot(x, z) || 1; x += x / len * l; z += z / len * l; y += y > 3.2 ? l + .12 * Math.cos(x * .5) : 0; p.setXYZ(i, x, y, z); } g.computeVertexNormals(); return g; };
      const map = K.canvasTex(128, 256, (x) => { x.fillStyle = '#C5402F'; x.fillRect(0, 0, 128, 256); [[36, 12, '#2B2118'], [48, 8, '#FFF6E3'], [56, 22, '#2B2118'], [78, 8, '#FFF6E3'], [180, 10, '#2B2118'], [190, 24, '#F7C94B'], [214, 10, '#2B2118']].forEach(([y, h, c]) => { x.fillStyle = c; x.fillRect(0, y, 128, h); }); x.fillStyle = '#FFF6E3'; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(i * 16, 78); x.lineTo(i * 16 + 8, 57); x.lineTo(i * 16 + 16, 78); x.fill(); } x.fillStyle = '#C5402F'; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(i * 32 + 16, 192); x.lineTo(i * 32 + 27, 202); x.lineTo(i * 32 + 16, 212); x.lineTo(i * 32 + 5, 202); x.fill(); } });
      const m = new T.Mesh(mk(0), new T.MeshToonMaterial({ map, gradientMap: K.mat('#fff').gradientMap })), i = new T.Mesh(mk(.1), K.flat(K.INK, { side: T.BackSide })); m.castShadow = true; const g = new T.Group(); g.add(m, i); S.add(g); return g; })();

    /* الأصل: مجموعة تحمل زينته */
    const tg = new T.Group(); P.dots.forEach(([c, r, q, k]) => { const m = new T.Mesh(new T.CircleGeometry(q, 16), K.flat(k)), b = new T.Mesh(new T.CircleGeometry(q + .05, 16), K.flat(K.INK)); K.at(m, c - 2.5, N - 1 - r + .5, DZ / 2 + .03); K.at(b, c - 2.5, N - 1 - r + .5, DZ / 2 + .02); tg.add(b, m); }); S.add(tg);

    /* إزميل يلحق الإصبع */
    const chz = K.bake((() => { const g = K.group(K.at(K.cyl(.13, .16, .9, '#8A5A33', 10, .05), 0, 1.25), K.at(K.cyl(.2, .2, .16, '#E8B93F', 10, .04), 0, .78), K.at(K.box(.26, .72, .1, '#C9D3D8', .05), 0, .36)); return g; })()), chG = new T.Group(); chz.rotation.set(1.05, 0, -.5); chG.add(chz); S.add(chG); chG.visible = false; let chT = -9;

    /* الشخصيات: كل واحد واقف فوق حجره */
    const mk = (p, me) => { const h = K.hero(p.av); S.add(h); const tag = me || !p.name ? null : K.label(p.name.length > 9 ? p.name.slice(0, 8) + '..' : p.name, { h: 1, top: true }); if (tag) S.add(tag); const r = Core.rng('o' + p.id); return { p, h, tag, y: null, vy: 0, ord: Core.shuffle([...Array(NN).keys()].filter((i) => i > 5 || r() < .7), r), k: 0, pct: null, hit: 0, mood: '' }; };
    const me = o.me ? mk(Object.assign({ id: 'me' }, o.me), 1) : null, H = L.map((p) => mk(p)), mood = (v, m) => { if (v.mood !== m) { v.mood = m; v.h.mood(m); } };
    let bits = [], cam = null, said = {}, live = true;
    const once = (k, f) => { if (!said[k]) { said[k] = 1; f(); } }, chunk = (i) => { const c = i % N; bits.push({ x: CX(i), y: PY + CY(i), z: DZ / 2, vx: (Math.random() - .5) * 4 + CX(i) * .9, vy: 1.6 + Math.random() * 2, vz: 2 + Math.random() * 2, r: Math.random() * 6, t: 0, i }); if (bits.length > 26) bits.shift(); S.puff(CX(i), PY + CY(i), DZ / 2 + .3, ['#F9E3BB', '#EDC892', '#D9A566'], 4, 2.2); void c; };

    // الارتفاع الذي يقف عليه: أعلى مكعب باقٍ في عموده
    const topOf = (out, c) => { for (let r = 0; r < N; r++) if (!out[r * N + c]) return N - r; return 0; };
    // انهيار: يحسب كل مكعب من الزمن وحده. الشخصية تطيح معه ثم يستقر مكعب على رأسها
    const fallen = (i, u, c, hx) => { const k = (N - 1 - (i / N | 0)) * .07 + hash(i) * .16, w = Math.max(0, u - k), x0 = CX(i), y0 = CY(i), g = 17, vy = hash(i + 9) * 3, vx = x0 * .5 + (hash(i + 3) - .5) * 3, vz = 2.4 + hash(i + 5) * 4.4, fl = .5 - PY + (hash(i + 2) > .7 ? .9 : 0); const tl = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, y0 - fl))) / g, q = Math.min(w, tl); return { x: x0 + vx * q, y: y0 + vy * q - g / 2 * q * q, z: vz * q, r: q * (hash(i) - .5) * 7, land: w >= tl }; };

    // يرسم حجرًا كاملًا. at المصفوفة، out الخانات المنحوتة، cmp هل نظهر الأخطاء، u زمن الانهيار
    function block(G, out, cmp, u, ln, set, sc, wob) {
      for (let i = 0; i < NN; i++) {
        if (out[i]) { if (cmp > 0 && P.keep[i] && u < 0) { const s = .5 * Math.min(1, cmp * 3) * (still ? 1 : 1 + Math.sin(S.time * 9) * .12); cell(G, CX(i), CY(i), 0, 0, 0, 0, s, '#E8593F', ln, .4); } continue; }
        const bad = cmp > 0 && !P.keep[i], c = bad ? (Math.floor(S.time * 7) % 2 && cmp < 1.4 ? '#F9B4A6' : '#F0705A') : tint(i, set);
        if (u >= 0) { const f = fallen(i, u); cell(G, f.x, f.y, f.z, f.r, f.r * .4, f.r * .7, 1, c, ln); } else cell(G, CX(i) + (wob ? Math.sin(S.time * 40 + i) * .05 * wob : 0), CY(i), 0, 0, 0, 0, sc, c, ln);
      }
    }
    // الشخصية فوق حجرها، تنزل إذا انحفر تحتها
    function ride(v, x, y0, z, s, want, dt, m, an, big) { const goal = y0 + want; if (v.y === null || Math.abs(v.g0 - y0) > .01) { v.y = v.y === null ? goal : v.y + (y0 - v.g0); v.g0 = y0; } if (v.y > goal + .01) { v.vy -= 26 * dt; v.y = Math.max(goal, v.y + v.vy * dt); if (v.y === goal && big && v.vy < -3) o.ev('drop'); } else { v.vy = 0; v.y += (goal - v.y) * Math.min(1, dt * 14); } const air = v.y > goal + .15; v.h.position.set(x, v.y, z); v.h.scale.setScalar(s); mood(v, air ? 'shock' : m); v.h.anim(air ? 'fall' : an).tick(S.time); }

    const POSE = { // وسط الصورة وما يجب أن يظهر عرضًا وارتفاعًا، وميل الكاميرا
      far: { x: 2.2, y: 9.2, w: 21, h: 21, e: .2, a: -.25 }, work: { x: 0, y: PY + 3.22, w: 7.1, h: 9, e: .13, a: -.07 }, end: { x: 3.95, y: 6.9, w: 15.2, h: 15.4, e: .2, a: 0 }, crowd: { x: 0, y: 8.7, w: 17.4, h: 17.4, e: .2, a: 0 }
    };
    S.loop((t, dt) => {
      if (!live) return; if (X) X.tick(t); const n = o.now(), R0 = o.r0(), rv = (n - R0) / 1000, tl = o.tl; cnt = 0;
      /* الكاميرا */
      const ps = !solo ? (n < tl.mem - 900 ? POSE.far : POSE.crowd) : n < tl.mem - 900 ? POSE.far : rv > 0 ? POSE.end : POSE.work;
      if (!cam) cam = Object.assign({}, still || n > tl.mem ? ps : POSE.far); const k = still ? 1 : 1 - Math.exp(-dt * 4.2); Object.keys(cam).forEach((q) => { cam[q] += (ps[q] - cam[q]) * k; });
      const tn = Math.tan(S.cam.fov * Math.PI / 360), ds = Math.max(cam.h / 2 / tn, cam.w / 2 / tn / S.cam.aspect), ex = !solo || rv > 0 ? Math.max(0, ds * tn * 2 - cam.h) * .12 : 0; S.cam.position.set(cam.x + Math.sin(cam.a) * Math.cos(cam.e) * ds, cam.y + ex + Math.sin(cam.e) * ds, Math.cos(cam.a) * Math.cos(cam.e) * ds); S.cam.lookAt(cam.x, cam.y + ex, 0); S.cam.updateMatrixWorld();

      /* الأصل وغطاؤه */
      const up = n < tl.mem ? 0 : n < tl.hide ? cap((n - tl.mem) / 420, 0, 1) : rv > .55 ? cap((rv - .55) / .42, 0, 1) : 1 - cap((n - tl.hide) / 260, 0, 1), sl = solo ? cap((n - tl.hide - 330) / 420, 0, 1) : 0, tx = solo ? 7.9 * sl * sl : 0;
      const open = up > .02, sw = still ? 0 : n < tl.hide && n > tl.mem ? Math.sin((n - tl.mem) / 1000 * 1.9) * .3 : rv > 1 ? Math.sin(rv * 1.6) * .16 : 0;
      tg.position.set(tx, PY, 0); tg.rotation.y = sw; tg.visible = open; tg.updateMatrixWorld(); if (open) for (let i = 0; i < NN; i++) if (P.keep[i]) cell(tg.matrixWorld, CX(i), CY(i), 0, 0, 0, 0, 1, tint(i, rv > .5 ? GOLD : SAND));
      const gone = up >= 1; cloth.visible = !gone; if (!gone) { const q = up * up; cloth.position.set(tx + q * 3.4, PY + 3.32 + q * 9, q * 2.5); cloth.rotation.set(-q * .9, 0, -q * 1.1); const br = up === 0 && !still ? Math.sin(Math.floor(t * 8) / 8 * 3) * .012 : 0; cloth.scale.set(1 + br, 1 - br - q * .3, 1 + br); }
      if (n > tl.mem) once('open', () => o.ev('open', n - tl.mem)); if (n > tl.hide) once('hide', () => o.ev('hide', n - tl.hide)); if (rv > .55) once('r', () => o.ev('reveal', rv));
      if (sl >= 1 && solo) once('land', () => { if (n - tl.carve < 400) { S.shake(.25); S.puff(0, PY, 1.4, ['#F9E3BB', '#EDC892'], 14, 4); } o.ev('land', n - tl.carve); });

      /* حجري */
      if (me) { const out = o.me.out(), dy = Math.pow(1 - cap((n - tl.hide - 420) / 420, 0, 1), 2) * 10, on = n > tl.hide + 420, res = rv > 1.15 ? o.me.res() : null, bad = res && res.n < GOOD, u = bad && rv > 2.3 ? rv - 2.3 : -1; M2.makeTranslation(0, PY + dy, 0); const G = M2.clone(); if (on) block(G, out, rv - 1.15, u, .055, SAND, 1, bad && rv > 1.9 && !still ? cap((rv - 1.9) * 3, 0, 1) : 0);
        const hc = P.stand, hx = CX(hc);
        if (u >= 0) { const q = Math.min(1, u / .55), y = Math.max(0, PY + 6 * (1 - q * q)); me.h.position.set(hx * (1 - q) - .3 * q, y * (1 - q), 3.3 * q); me.h.scale.setScalar(1); me.h.anim(u < .7 ? 'fall' : 'idle'); mood(me, u < .5 ? 'shock' : 'dizzy'); me.h.tick(t); if (u > .62) { const hy = u < .9 ? 2.2 + (.9 - u) * 14 : 2.42; cell(null, -.3, hy, 3.3, 0, .4, u > .9 ? .12 : 0, .95, SAND[1]); } once('fall', () => { S.shake(.45); S.puff(0, 2, 2, ['#F9E3BB', '#EDC892', '#D9A566'], 26, 6); o.ev('fall', res); }); }
        else if (!on) { const j = cap((n - tl.mem + 620) / 520, 0, 1), under = n < tl.mem + 120 ? 6.55 : topOf(P.keep.map((q) => 1 - q), hc); // ينط فوق الغطاء، ثم ينزل على التمثال إذا انكشف
          if (j < 1) { me.y = null; me.h.position.set(-2.6 + (hx + 2.6) * j, j * (PY + 6.55) + Math.sin(j * Math.PI) * 2.2, 2.6 * (1 - j)); me.h.scale.setScalar(1 - .38 * j); mood(me, 'idle'); me.h.anim(j ? 'run' : 'wave').tick(t); } else ride(me, hx, PY, 0, .62, under, dt, n < tl.hide ? 'think' : 'shock', 'idle'); me.h.visible = n < tl.hide + 120; } else { me.h.visible = true; const w = topOf(out, hc); if (me.on !== 1) { me.on = 1; me.y = null; } ride(me, hx, PY + dy, 0, .62, w, dt, res ? (bad ? 'shock' : 'happy') : o.me.done() ? 'wink' : t - chT < .6 ? 'sly' : 'idle', res && !bad ? 'cheer' : bad ? 'fall' : 'idle', 1); }
        if (res && !bad && rv > 1.7) once('good', () => { S.puff(0, PY + 6.4, 1, [C.yel, C.red, C.cream, '#6FB1E0'], res.n >= 90 ? 34 : 16, 6); o.ev('good', res); });
        const ca = on && n > tl.carve && !o.me.done() && rv < 0; chG.visible = ca; if (ca) { const a = t - chT, hitK = a < .16 ? 1 - a / .16 : 0; if (a > 1.6) chG.position.lerp(V.set(3.1, PY + 1.6 + Math.sin(t * 3) * .12, 2.2), Math.min(1, dt * 6)); chz.position.set(.1, .15 - hitK * .25, .1 - hitK * .3); } }

      /* بقية اللاعبين على المصاطب: وقت النحت يظهر كم شالوا فقط، والشكل الحقيقي وقت الكشف */
      const m = H.length, e = solo ? cap((rv - .1) / .5, 0, 1) : 1, per = Math.min(4, m > 4 ? Math.ceil(m / 2) : m);
      H.forEach((v, j) => {
        const s = o.st(v.p), row = m > 4 && j >= per ? 1 : 0, ic = row ? j - per : j, nr = row ? m - per : per, sp0 = Math.min(3.4, ((ds + 11) * tn * S.cam.aspect * 2 - 1) / m), x0 = -Math.tan(cam.a) * 11 + (j - (m - 1) / 2) * sp0, x1 = cam.x + (ic - (nr - 1) / 2) * (solo ? 4.6 : 5), f = e * e * (3 - 2 * e), x = x0 + (x1 - x0) * f, y = LY[0] + (LY[1] - LY[0]) * (row ? f : 0), z = -11 - (row ? 5.6 * f : 0), sc = .2 + (.43 - .2) * f;
        const res = rv > 1.2 + j * .12 ? s.res : null, bad = res && res.n < GOOD, u = bad ? rv - 2.4 - j * .12 : -1, show = res ? s.out : (() => { const q = Array(NN).fill(0), g = Math.min(s.k, v.ord.length); for (let i = 0; i < g; i++) q[v.ord[i]] = 1; return q; })();
        if (n < tl.hide && solo) { show.fill(0); } M2.makeScale(sc, sc, sc); M2.setPosition(x, y, z); block(M2.clone(), show, res ? rv - 1.2 - j * .12 : 0, u, .09, SAND, 1, 0); if (s.k !== v.k) { if (s.k > v.k && rv < 0) { v.hit = t; if (t > 1) S.puff(x, y + 4 * sc, z + .6, ['#F9E3BB', '#EDC892'], 2, 1.8); } v.k = s.k; }
        const hs = .62 + (.72 - .62) * f, c = 2;
        if (u >= 0) { const q = Math.min(1, u / .5); v.h.position.set(x, y + 6 * sc * (1 - q * q), z + 1.5 * q); v.h.scale.setScalar(hs); mood(v, 'dizzy'); v.h.anim(q < 1 ? 'fall' : 'idle').tick(t); if (u > .5) { M2.makeScale(sc * 1.5, sc * 1.5, sc * 1.5); M2.setPosition(x, y + 2.15 * hs, z + 1.5); cell(M2.clone(), 0, .3, 0, 0, .4, .12, 1, SAND[1], .08); } once('f' + j, () => o.ev('ofall', v.p)); }
        else ride(v, x, y, z, hs, topOf(show, c) * sc, dt, s.off ? 'sleep' : res ? (bad ? 'shock' : 'happy') : s.done ? 'wink' : t - v.hit < .5 ? 'sly' : 'idle', res && !bad ? 'cheer' : 'idle');
        if (res && !v.pct) { v.pct = K.label(res.n + '%', { h: 1.25, bg: res.n >= GOOD ? '#8AD867' : '#F0705A', top: true }); S.add(v.pct); }
        const th = v.h.position.y + 2.05 * hs + (u >= 0 ? 1.1 : 0); if (v.tag) { const mx = f < .5 ? sp0 * .94 : 4.2, h = Math.min(.66 + f * .42, mx * v.tag.scale.y / v.tag.scale.x); v.tag.scale.multiplyScalar(h / v.tag.scale.y); v.tag.position.set(x, th + h * .62, z + .4); } if (v.pct) v.pct.position.set(x, y + .3, z + 2.2);
      });
      /* شظايا النحت */
      bits = bits.filter((b) => (b.t += dt) < .8); bits.forEach((b) => { b.vy -= 22 * dt; b.x += b.vx * dt; b.y = Math.max(.3, b.y + b.vy * dt); b.z += b.vz * dt; cell(null, b.x, b.y, b.z, b.r + b.t * 7, b.t * 5, b.r, .52 * Math.min(1, (.8 - b.t) * 3), tint(b.i, SAND), .05, .7); });
      im.count = ik.count = cnt; im.instanceMatrix.needsUpdate = ik.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
    });
    const ray = new T.Raycaster(), pl = new T.Plane(new T.Vector3(0, 0, 1), -DZ / 2), hp = new T.Vector3(), v2 = new T.Vector2();
    return { S, chunk, // موضع اللمسة على وجه الحجر بوحدة الخانات: عمود وصف
      at(e) { const b = S.el.getBoundingClientRect(); ray.setFromCamera(v2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), S.cam); return ray.ray.intersectPlane(pl, hp) ? [hp.x + N / 2, N - (hp.y - PY)] : null; },
      tap(c, r) { chT = S.time; chG.position.set(c - N / 2, PY + N - r, DZ / 2 + .1); }, scr: (c, r) => S.toScreen(c + .5 - N / 2, PY + N - r - .5, DZ / 2), stop() { if (!live) return; live = false; S.stop(); } };
  }

  /* ---------- الجولة ---------- */
  const SAY = { good: ['مشّيناها لك!', 'يشبهه شوي', 'مقبولة منك!'], near: ['قريبة مرة!', 'يدك فنّانة!', 'كفو يا نحّات!'], bad: ['طاح عليك!', 'هذا وش يكون؟', 'الحجر زعل منك!'] };
  const plays = (c) => !!(c.me && Core.actOf(c.s).includes(c.me));
  const fieldHTML = '<div class="field"><div class="layer"></div><div class="pops"></div></div>';
  let cur = null;

  function play(c, el) {
    if (cur) cur.stop();
    const box = el.querySelector('#fld'), F = box.querySelector('.field'), P = plan(c.s), mine = plays(c), key = c.s.k, now = () => c.now() - c.s.t0, rec = (i) => (c.a && c.a[i]) || null, ids = Core.actOf(c.s).filter((i) => c.p[i]);
    const old = mine && rec(c.me), A = { out: old ? dec(cut(old)) : Array(NN).fill(0), done: !!(old && (old.f || (old.s && old.s[0]))), f: !!(old && old.f), t: old && old.s && old.s[0] ? old.s[0].t : TL.end };
    let live = true, V = null, dirty = false, iv = 0, last = null, R0 = Infinity, stage = '', said = 0, ok3 = W3.ok(), lastN = -1;
    const pops = F.querySelector('.pops'), pop = (x, y, h, cls = '', ms = 1500) => { const e = document.createElement('div'); e.className = 'say ' + cls; e.style.left = x + '%'; e.style.top = y + '%'; e.innerHTML = h; pops.append(e); setTimeout(() => e.remove(), ms); };
    F.insertAdjacentHTML('beforeend', `<div class="cvb"><span hidden></span>${mine ? '<button class="btn red s" id="cvd" hidden>خلصت</button>' : ''}</div>`);
    const hint = F.querySelector('.cvb span'), btn = F.querySelector('#cvd');
    const r0 = () => { if (R0 !== Infinity) return R0; const r = revealAt(c), n = now(); if (n >= r) R0 = r; return n >= r ? r : Infinity; };
    const send = () => { dirty = !c.live(c.me, enc(A.out)); };
    const finish = () => { if (!mine || A.done || !live) return; const n = now(); if (n < TL.carve) return; A.done = true; A.t = Math.round(Math.min(TL.end, n)); dirty = false; c.submit('s/0', Object.assign(enc(A.out), { t: A.t })); Snd.play('stamp', .8); buzz(30); };
    const close = () => { if (!mine || A.f) return; A.f = true; c.submit('f', result(P, A.out, A.t - TL.carve)); };
    // خطوة كل عُشر ثانية: المراحل والرسائل والإرسال، مستقلة عن الرسم
    function step() {
      if (!live || c.s.k !== key || c.s.ph !== 'play') return; const n = now(), r = r0(), g = n < TL.mem ? 'in' : n < TL.hide ? 'mem' : n < TL.carve ? 'hide' : n < TL.end && r === Infinity && !A.done ? 'cut' : r === Infinity ? 'wait' : 'end';
      if (g !== stage) { const first = stage === ''; stage = g; const say = { mem: `احفظ شكله: ${P.n}`, hide: 'جاك الحجر…', cut: mine ? `انحت ${P.n}` : 'ينحتون من الذاكرة…', wait: mine ? 'خلصت! ننتظر البقية' : 'ينحتون من الذاكرة…', end: mine ? '' : `الأصل: ${P.n}` }[g]; hint.hidden = !say; hint.textContent = say || ''; hint.classList.toggle('go', g === 'mem' || g === 'cut'); if (btn) btn.hidden = g !== 'cut'; if (g === 'cut' && mine && (!first || n - TL.carve < 700)) pop(50, 42, 'شِل الزايد!', 'gold', 1300); }
      if (g === 'cut' && btn) btn.disabled = !sum(A.out);
      if (n >= TL.end) finish(); if (dirty && !A.done && n < TL.end) send();
      if (r !== Infinity && n >= r + SHOWN) close();
    }
    const out1 = (i) => { if (A.out[i]) return false; A.out[i] = 1; const k = sum(A.out); Snd.play(k % 3 ? 'stick' : 'snip', .75, .85 + Math.random() * .4); Snd.play('tap1', .5, 1.3); buzz(8); if (V) V.chunk(i); send(); return true; };
    // اللمس: النقرة تشيل خانتها، والسحب يشيل كل خانة يمر قرب وسطها
    let pid = null, pt = null;
    const can = () => live && mine && V && !A.done && now() >= TL.carve && now() < TL.end && R0 === Infinity;
    const hit = (q, tight) => { const x = Math.floor(q[0]), y = Math.floor(q[1]); if (x < 0 || y < 0 || x >= N || y >= N) return; if (tight && Math.max(Math.abs(q[0] - x - .5), Math.abs(q[1] - y - .5)) > .33) return; if (out1(y * N + x)) V.tap(q[0], q[1]); };
    const down = (e) => { if (e.target.closest('button') || !e.isPrimary || pid !== null) return; if (!can()) { if (mine && now() < TL.carve && now() > TL.mem && performance.now() - said > 1200) said = performance.now(); return; } e.preventDefault(); pid = e.pointerId; try { F.setPointerCapture(pid); } catch { /* تجاهل */ } pt = V.at(e); if (pt) { hit(pt); V.tap(pt[0], pt[1]); } };
    const move = (e) => { if (e.pointerId !== pid || !can()) return; const l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (l.length ? l : [e]).forEach((q) => { const p = V.at(q); if (!p) return; if (pt) { const d = Math.hypot(p[0] - pt[0], p[1] - pt[1]), k = Math.max(1, Math.ceil(d / .15)); for (let i = 1; i <= k; i++) hit([pt[0] + (p[0] - pt[0]) * i / k, pt[1] + (p[1] - pt[1]) * i / k], true); } pt = p; V.tap(p[0], p[1]); }); };
    const upp = (e) => { if (e.pointerId === pid) { pid = null; pt = null; } };
    if (mine) { F.addEventListener('pointerdown', down); F.addEventListener('pointermove', move); F.addEventListener('pointerup', upp); F.addEventListener('pointercancel', upp); btn.onclick = () => { finish(); step(); }; }
    let pc = null, res = null; const mres = () => res || (res = score(P, A.out));
    const ev = (k, d) => {
      if (k === 'open' && d < 900) { Snd.play('cloth', 1, 1.1); Snd.play('card', .6); } else if (k === 'hide' && d < 900) Snd.play('cloth'); else if (k === 'land' && d < 900) { Snd.play('thud'); buzz(20); } else if (k === 'reveal' && d < 1.4) Snd.play('cloth', 1, 1.2); else if (k === 'drop') Snd.play('tap2', .7, .8);
      else if (k === 'good') { Snd.play(d.n >= 90 ? 'win' : 'stamp'); buzz(40); mark(d, 1); pop(50, 13, d.n >= 100 ? 'طبق الأصل!' : pick(d.n >= 85 ? SAY.near : SAY.good), d.n >= 85 ? 'gold' : '', 2200); }
      else if (k === 'fall') { Snd.play('thud'); Snd.play('thud', .7, .7); buzz([40, 30, 80]); mark(d, 0); pop(50, 13, pick(SAY.bad), 'red', 2200); } else if (k === 'ofall') Snd.play('thud', .3, 1.3);
    };
    const mark = (d, good) => { if (pc) return; pc = document.createElement('div'); pc.className = 'cvp pop ' + (good ? 'ok' : 'no'); pc.textContent = d.n + '%'; const q = good ? V.scr(2.5, 6.45) : V.scr(2.5, 1.6); pc.style.left = q[0] + '%'; pc.style.top = Math.min(93, q[1]) + '%'; pops.append(pc); const e = document.createElement('div'); e.className = 'cvp'; e.style.fontSize = '22px'; e.textContent = 'الأصل: ' + P.n; e.style.direction = 'rtl'; e.style.whiteSpace = 'nowrap'; const w = V.S.toScreen(7.9, PY - .45, DZ / 2); e.style.left = w[0] + '%'; e.style.top = Math.min(93, w[1]) + '%'; pops.append(e); };
    const list = ids.filter((i) => !mine || i !== c.me).map((i) => ({ id: i, av: c.p[i].av, name: c.p[i].n })), RS = {};
    const st = (p) => { const x = rec(p.id), o = dec(cut(x)), show = R0 !== Infinity; if (show && !RS[p.id] && now() > R0 + 1000) RS[p.id] = { out: o, r: x && x.f ? { n: x.f.n } : score(P, o) }; const q = RS[p.id]; return { out: q ? q.out : o, k: sum(o), done: !!(x && x.s && x.s[0]), off: !(c.p[p.id] && c.p[p.id].on), res: q ? q.r : null }; };
    if (!ok3) { F.insertAdjacentHTML('beforeend', '<h2 class="c" style="position:absolute;inset:0;display:grid;place-items:center;padding:24px;background:#E3AF72">جوالك ما يدعم هالجولة، والجاية دورك</h2>'); if (btn) btn.remove(); }
    else Rkn.go('salt').then((K) => { if (!live || !box.isConnected) return; V = scene(K, F.querySelector('.layer'), { P, tl: TL, now, r0, me: mine ? { av: c.p[c.me].av, out: () => A.out, res: mres, done: () => A.done } : null, list, st, ev }); api.V = V; }).catch((e) => console.warn('[khabsa] 3d', e && e.message));
    const left = TL.mem - now(); if (left > 700 && ok3) { const d = document.createElement('div'); d.className = 'intro'; d.innerHTML = `<b>العلا</b><span>${mine ? 'احفظ التمثال وانحت مثله' : 'مين ينحت نسخة طبق الأصل؟'}</span>`; F.append(d); setTimeout(() => d.remove(), left); }
    if (mine) c.onTimeout(() => { if (!A.done) { A.done = true; A.t = TL.end; } close(); });
    iv = setInterval(step, 100);
    const api = cur = { A, P, now, V: null, get R0() { return R0; }, hit: (i) => (can() ? out1(i) : false), finish, stop() { if (!live) return; live = false; clearInterval(iv); if (V) V.stop(); if (cur === api) cur = null; } }; step(); void last; void lastN;
  }

  // الآلي: يحفظ أغلب الشكل، ويغلط أكثر عند الحواف، ونادرًا ينسى الشكل كله
  function bot(c, id, m, late) {
    if (m.f) return; const P = plan(c.s), n = c.now() - c.s.t0, x = c.a && c.a[id];
    if (!m.ord) { const o = dec(cut(x)), q = Math.random() < .1 ? .34 : .02 + Math.random() * .1, near = (i, v) => [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([a, b]) => { const c2 = i % N + a, r = (i / N | 0) + b; return c2 >= 0 && r >= 0 && c2 < N && r < N && P.keep[r * N + c2] === v; });
      m.out = o; m.done = !!(x && x.s && x.s[0]); m.ord = [...Array(NN).keys()].filter((i) => { const e = Math.random() < (near(i, 1 - P.keep[i]) ? q * 1.6 : q * .4); return P.keep[i] ? e : !e; }).map((i) => [i, (i / N | 0) * 2 + Math.random() * 5]).sort((a, b) => a[1] - b[1]).map((a) => a[0]).filter((i) => !o[i]);
      const k = Math.max(1, m.ord.length), len = 9500 + Math.random() * 7300; m.at = Math.max(n, TL.carve + 500); m.gap = (TL.carve + len - m.at) / k; m.t = 0; }
    const men = Core.actOf(c.s).filter((i) => c.p[i] && !c.p[i].b && c.p[i].on), hurry = men.length && men.every((i) => { const y = c.a && c.a[i]; return y && y.s && y.s[0]; }); // خلص الناس: لا نطوّل عليهم
    if (!m.done && n >= TL.carve) { let ch = false; const gap = hurry ? 45 : Math.max(120, m.gap); while (m.ord.length && m.at <= n) { m.out[m.ord.shift()] = 1; m.at += gap * (.5 + Math.random()); ch = true; } if (hurry) m.at = Math.min(m.at, n + 60); if (ch) c.live(id, enc(m.out)); if ((!m.ord.length && n >= m.at) || n >= TL.end) { m.done = true; m.t = Math.round(Math.min(n, TL.end) - Math.random() * 190); c.put(id, 's/0', Object.assign(enc(m.out), { t: m.t })); } }
    if (m.done && !m.t) m.t = x && x.s && x.s[0] ? x.s[0].t : TL.end;
    if (late || (m.done && n >= revealAt(c) + SHOWN)) { m.f = 1; c.put(id, 'f', result(P, m.out, (m.t || TL.end) - TL.carve)); }
  }

  const UI = {
    get cur() { return cur; }, stop() { if (cur) cur.stop(); }, play, bot, update() {},
    // وقت الحفظ، ثم وقت النحت، ثم هدوء
    clock(c) { const n = c.now() - c.s.t0; return cur && cur.R0 && cur.R0 !== Infinity ? { left: 0, of: 1, calm: true } : n < TL.hide ? { left: Math.min(TL.hide - TL.mem, TL.hide - n), of: TL.hide - TL.mem, calm: true } : n < TL.carve ? { left: TL.end - TL.carve, of: TL.end - TL.carve, calm: true } : { left: Math.max(0, TL.end - n), of: TL.end - TL.carve, calm: n >= TL.end || !!(cur && cur.A && cur.A.done) }; },
    html(c) { style(); return `<div class="cvw"><div id="fld" class="cv${plays(c) ? '' : ' w'}">${fieldHTML}</div>${plays(c) || c.tv ? '' : '<p class="c">تفرّج عليهم، ودورك الجولة الجاية</p>'}</div>`; },
    show(c) {
      style(); const R = c.s.res, P = plan(c.s), o = R.ord.split(',').filter((i) => c.p[i]), top = o[0], any = R.ok[top], pos = o.indexOf(c.me), h = Core.rng(c.s.k + 'v')(), pk = (a) => a[Math.floor(h * a.length)], out = (i) => dec(cut(c.a && c.a[i]));
      const t = !any ? 'ولا نسخة ضبطت!' : pos === 0 ? (R.n[top] >= 100 ? 'نسختك طبق الأصل!' : pk(['أنت أشطر نحّات!', 'كفو يا نحّات!'])) : pos >= 0 && R.n[c.me] < GOOD ? pk(['الحجر زعل منك', 'وش هذا الشكل؟', 'تمثالك طاح عليك']) : `${c.nm(top)} أشطر نحّات`;
      const lose = o.length > 2 ? o[o.length - 1] : null, sub = (i) => (R.n[i] >= 100 ? 'طبق الأصل' : R.n[i] ? `يشبهه ${R.n[i]}%` : sum(out(i)) ? 'ما يشبهه أبد' : 'ما نحت شيء');
      return `<h1>${t}</h1><div class="cvo"><b>الأصل: ${P.n}</b>${thumb(P)}</div><div class="res" style="--n:${o.length + 1}">${o.map((i, n) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - n) * .28}s"><div class="${i === lose ? 'boxed' : n === 0 && any ? 'fly' : ''}">${Cast.svg(c.p[i].av, i === lose ? 'dizzy' : n === 0 && any ? 'happy' : R.ok[i] ? 'wink' : R.n[i] < GOOD ? 'dizzy' : 'idle', i !== lose)}${i === lose ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)}<small>${sub(i)}</small></span><span class="cve">${thumb(P, out(i))}${R.done ? `<span class="pt">+${R.gain[i] || 0}</span>` : ''}</span></div>`).join('')}</div>`;
    }
  };

  /* ---------- الشرح: جولة مصغّرة، نفس المشهد، ويد تنحت ---------- */
  const STEPS = ['احفظ شكل التمثال', 'شِل الزايد بإصبعك', 'وطابق الأصل!'];
  function demo(root, av, wait, av2 = '61') {
    style(); if (cur) cur.stop();
    root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm cv">${fieldHTML}</div>`;
    const F = root.querySelector('.field'), P = make(ART[0], false), tl = { mem: 350, hide: 2300, carve: 3250, end: 6300 }, R0 = 6350, t0 = performance.now(), now = () => performance.now() - t0, out = Array(NN).fill(0), st = (k) => { const h = root.querySelector('#dt'); if (!h) return; h.textContent = STEPS[k]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= k)); };
    let live = true, V = null, iv = 0; const hand = document.createElement('div'); hand.className = 'hand'; hand.style.opacity = 0; hand.style.zIndex = 3; hand.innerHTML = '<svg viewBox="0 0 60 70"><path d="M22 34V11c0-7 11-7 11 0v19l17 5c5 2 7 6 6 11l-4 20H22L7 45c-3-6 4-10 8-6z" fill="#FFF6E3" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>'; F.append(hand);
    P.stand = 2; const way = [35, 29, 23, 17, 11, 10, 9, 3, 2, 1, 0, 6, 33, 32, 31, 25, 26, 27, 34].filter((i) => !P.keep[i]), rest = [...Array(NN).keys()].filter((i) => !P.keep[i] && !way.includes(i)), path = way.concat(rest), bad = Array(NN).fill(0); [0, 1, 6, 9, 15, 22, 26, 27, 32, 33, 8, 13, 24].forEach((i) => { bad[i] = 1; });
    wait(2600, () => st(1)); wait(6300, () => st(2));
    iv = setInterval(() => { if (!F.isConnected) return api.stop(); if (!V) return; const n = now(), a = tl.carve + 250, b = tl.end - 250; if (n < a) return; const k = (n - a) / (b - a) * path.length, j = Math.min(path.length - 1, Math.floor(k)); for (let i = 0; i <= j; i++) if (!out[path[i]]) { out[path[i]] = 1; V.chunk(path[i]); V.tap(path[i] % N + .5, (path[i] / N | 0) + .5); Snd.play('stick', .6, .9 + (i % 4) * .1); } const q = V.scr(path[j] % N, path[j] / N | 0); hand.style.opacity = n < b + 200 ? 1 : 0; hand.style.left = q[0] + '%'; hand.style.top = q[1] + '%'; }, 60);
    const api = cur = { stop() { if (!live) return; live = false; clearInterval(iv); if (V) V.stop(); if (cur === api) cur = null; } };
    if (!W3.ok()) { F.innerHTML = `<div style="position:absolute;inset:0;display:grid;place-items:center;background:#E3AF72"><div style="height:60%">${thumb(P)}</div></div>`; return api; }
    Rkn.go('salt', root).then((K) => { if (!live || !F.isConnected) return; V = scene(K, F.querySelector('.layer'), { P, tl, now, r0: () => (now() >= R0 ? R0 : Infinity), me: { av, out: () => out, res: () => score(P, out), done: () => now() > tl.end }, list: [{ id: 'd2', av: av2, name: '' }], st: () => { const n = now(); return { out: bad, k: Math.round(cap((n - tl.carve) / 2600, 0, 1) * 13), done: n > 5900, res: n > R0 + 900 ? score(P, bad) : null }; }, ev(k, d) { if (k === 'open' || k === 'hide' || k === 'reveal') Snd.play('cloth'); if (k === 'land') Snd.play('thud'); if (k === 'good') { Snd.play('stamp'); const e = document.createElement('div'); e.className = 'say gold'; e.style.cssText = 'left:50%;top:14%'; e.textContent = 'طبق الأصل!'; F.querySelector('.pops').append(e); } if (k === 'ofall') Snd.play('thud', .5, 1.2); void d; } }); }).catch((e) => console.warn('[khabsa] 3d', e && e.message));
    return api;
  }

  const G = { id: 'carve', name: 'نسخة طبق', time: TIME, STEPS, rank, demo, ui: UI,
    RULES: ['ينكشف تمثال أربع ثوانٍ، ثم يتغطى', 'انقر أو اسحب بإصبعك وشِل الزايد من حجرك، واللي ينكسر ما يرجع', 'الأول صاحب أقرب نسخة، وعند التساوي اللي خلص قبل', `نقاط المركز لنصف اللاعبين الأعلى إذا طابقوا ${GOOD}% فأكثر`],
    vs: { calm: true, tip: 'نجمع نسبة الشبه لكل الفريق، فكل حجر يفرق. كلّموا بعض وتذكّروا الشكل سوا', unit: 'مجموع الشبه', score: (s, a) => { const r = rank(s, a); return Core.sum(s, (i) => r.n[i]); } },
    done: (x) => !!(x && x.f), badge: (x) => (x && x.f ? x.f.n : ''),
    T: { ART, TL, SHOWN, WAIT, GOOD, plan, make, score, enc, dec, revealAt, result, scene } };
  Core.reg(G);
})();
