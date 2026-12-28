/* =========================================================
   خبصة | خط الفرز
   سير تعبئة في واحة الأحساء يجيب لك القطع، وترميها يمين أو يسار (ثم فوق) حسب اللوحات. القاعدة تتغيّر مرتين.
   القطع ومواعيدها وقواعدها كلها من بذرة الجولة، وكل جهاز يحكم على لاعبه فقط.
   m = { i رقم القطعة القادمة, s الصح, w الغلط, u متى يطلع من تحت الكوم (مث), q مجموع زمن الاستجابة, d آخر جهة, g هل كانت صح }
   ========================================================= */
(() => {
  'use strict';
  const TIME = 31000, START = 2700, SEE = .3, LATE = 110, STAY = 4000, BURY = 1500, ANN = 1500;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cap = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (a) => a[Math.random() * a.length | 0];
  const RIGHT = 0, LEFT = 1, UP = 2, MISS = 3, SKIP = 4, DIR = ['يمين', 'يسار', 'فوق'];
  const COL = { red: '#E8593F', blue: '#4DA3E0', yel: '#F7C94B' };
  const SAY = { bad: ['غلط!', 'على راسك!', 'مو هنا!', 'أوبس!'], miss: ['فاتتك!', 'راحت عليك!', 'وين سرحت؟'], bury: ['انطمرت!', 'وينك؟ ما نشوفك!', 'كوم فوق كوم!'] };

  /* ---------- الأصناف: رسمة واسم ---------- */
  const g = (d) => `<g stroke="#2B2118" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${d}</g>`, blob = (c) => g(`<path d="M50 9c14 0 17 11 28 15 13 5 15 17 10 28-4 10 2 20-8 30-9 9-19 3-30 7-12 4-24 3-31-7-6-9 0-18-6-28C7 41 13 29 24 24 35 20 37 9 50 9z" fill="${c}"/><path d="M30 41c3-7 8-10 14-11" fill="none" stroke="#FFF6E3"/>`);
  const CAT = {
    date: { n: 'تمر', d: g('<g transform="rotate(38 50 50)"><ellipse cx="50" cy="55" rx="23" ry="36" fill="#8A4B25"/><path d="M40 40c-4 10-4 20-1 30M56 34c3 12 3 26 0 40" fill="none" stroke="#C07A45" stroke-width="5"/><path d="M37 20h26l-4 11H41z" fill="#E9BF85"/></g>') },
    stone: { n: 'حصى', d: g('<path d="M10 66 24 32l30-12 28 14 10 32-20 17H28z" fill="#B9C4C9"/><path d="M24 32l24 14 34-12M48 46l-6 34" fill="none" stroke="#7D8B92" stroke-width="5"/>') },
    leaf: { n: 'سعف', d: `<g stroke="#2B2118" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M12 92 70 28" fill="none" stroke-width="8"/><path d="M26 76Q17 64 2 67Q11 79 26 76ZM26 76Q22 91 34 101Q38 86 26 76ZM38 63Q26 50 8 52Q20 65 38 63ZM38 63Q35 81 48 93Q51 76 38 63ZM50 49Q37 36 19 38Q32 51 50 49ZM50 49Q47 67 60 80Q63 62 50 49ZM62 35Q52 23 36 25Q46 38 62 35ZM62 35Q59 51 71 62Q74 46 62 35ZM68 30Q70 12 90 8Q88 26 68 30Z" fill="#59B552"/></g>` },
    red: { n: 'أحمر', d: blob(COL.red) }, blue: { n: 'أزرق', d: blob(COL.blue) }, yel: { n: 'أصفر', d: blob(COL.yel) },
    box: { n: 'كرتونة', d: g('<path d="M10 34 50 18l40 16v44L50 92 10 78z" fill="#E9BF85"/><path d="M10 34l40 15 40-15M50 49v43" fill="none"/>') },
    jar: { n: 'جرّة', d: g('<path d="M36 12h28v12c22 8 26 26 22 42-3 12-10 20-18 24H32c-8-4-15-12-18-24-4-16 0-34 22-42z" fill="#E9BF85"/><path d="M18 52h64" fill="none" stroke="#B97F40"/>') }
  };
  const svg = (k) => `<svg viewBox="0 0 100 100" aria-hidden="true">${CAT[k].d}</svg>`;
  const arrow = (d) => `<svg class="ar" viewBox="0 0 48 48" aria-hidden="true"><path transform="rotate(${[90, -90, 0][d]} 24 24)" d="M24 5 43 26H32v17H16V26H5Z" fill="#2B2118"/></svg>`;
  const TITLE = { kind: 'حسب النوع', col: 'حسب اللون', shape: 'حسب الشكل' };

  /* ---------- الخطة: دالة صافية من البذرة ----------
     F المراحل { at لحظة الإعلان, by, cats:[صنف اليمين, اليسار, فوق], V زمن مشوار السير } و I القطع { T لحظة وصولها للحافة, V, f المرحلة, k الشكل, c اللون, d الجهة الصحيحة } */
  const memo = {};
  function plan(s) {
    const key = s.seed + '|' + s.k; if (memo.key === key) return memo.P;
    const r = Core.rng(s.seed + s.k + 'sort'), one = r() < .5, F = [], I = [];
    const c1 = one ? ['date', 'stone'] : ['stone', 'date'], colour = r() < .5, c2 = colour ? (r() < .5 ? ['red', 'blue'] : ['blue', 'red']) : (r() < .5 ? ['box', 'jar'] : ['jar', 'box']);
    const k3 = colour || r() < .5; let c3 = Core.shuffle(k3 ? ['date', 'stone', 'leaf'] : ['red', 'blue', 'yel'], r); if (k3 && c3[0] === c1[0] && c3[1] === c1[1]) c3 = [c3[1], c3[0], c3[2]]; // الجهات لا تبقى كما بدأت
    [['kind', c1, 8, 2700, 1020, 860], [colour ? 'col' : 'shape', c2, 8, 2350, 880, 740], [k3 ? 'kind' : 'col', c3, 10, 2050, 840, 640]].forEach(([by, cats, n, V, a, b], f) => {
      const at = f ? I[I.length - 1].T + 380 : START - ANN + 100, first = at + ANN + V * .62; F.push({ at, by, cats, V });
      const bag = []; while (bag.length < n) bag.push(...Core.shuffle(cats.map((_, i) => i), r)); let q = Core.shuffle(bag.slice(0, n), r); for (let z = 0; z < 60 && q.some((x, i) => i > 2 && x === q[i - 1] && x === q[i - 2] && x === q[i - 3]); z++) q = Core.shuffle(q, r);
      let T = first; q.forEach((d, i) => { const c = cats[d]; I.push({ T: Math.round(T), V, f, d, k: by === 'kind' || by === 'shape' ? c : r() < .5 ? 'box' : 'jar', c: by === 'col' ? c : by === 'shape' ? pickR(['red', 'blue', 'yel'], r) : '' }); T += a + (b - a) * i / (n - 1); });
    });
    memo.key = key; return (memo.P = { F, I, end: I[I.length - 1].T + 300 });
  }
  const pickR = (a, r) => a[Math.floor(r() * a.length)];
  const phase = (P, t) => { let f = 0; P.F.forEach((x, i) => { if (t >= x.at) f = i; }); return f; };
  const prog = (x, t) => 1 - (x.T - t) / x.V;

  /* ---------- الفارز: لي وللآليين ---------- */
  const sorter = (o = {}) => ({ i: o.i || 0, s: o.s || 0, w: o.w || 0, u: o.u || 0, q: o.q || 0, d: 0, g: 1, run: 0, pile: [], res: {}, ev: [], out: null });
  function put(B, P, t, d) { // نهاية القطعة الحالية
    const x = P.I[B.i], good = d === x.d, r = { d, g: good ? 1 : 0, t }; B.res[B.i] = r; B.i++; B.d = d; B.g = r.g;
    if (d === SKIP) return r; B.q += Math.round(cap(t - (x.T - x.V * (1 - SEE)), 0, x.V));
    if (good) { B.s++; B.run++; } else { B.w++; B.run = 0; B.pile = B.pile.filter((y) => t - y < STAY).concat(t); if (B.pile.length >= 3) { B.u = Math.round(t + BURY); B.pile = []; r.bury = 1; } }
    B.ev.push(r); return r;
  }
  function step(B, P, to) { // القطع التي وصلت الحافة بلا فرز
    while (!B.out && B.i < P.I.length && P.I[B.i].T + LATE <= to) { const t = P.I[B.i].T + LATE; put(B, P, t, t < B.u ? SKIP : MISS); }
    if (!B.out && B.i >= P.I.length) B.out = final(B);
  }
  const final = (B) => ({ o: B.s > 0 ? 1 : 0, n: cap(B.s - B.w, 0, 9999), t: cap(Math.round(B.q), 0, 99999), d: cap(B.w, 0, 9999) });
  function act(B, P, t, d) { step(B, P, t); if (B.out || t < B.u) return null; const x = P.I[B.i]; if (!x || prog(x, t) < SEE || d > (P.F[x.f].cats.length - 1)) return null; const r = put(B, P, t, d); if (B.i >= P.I.length) B.out = final(B); return r; }

  function rank(s, a) {
    const l = Core.actOf(s), v = {};
    l.forEach((id) => { const x = a && a[id], f = x && x.f, m = x && x.m; v[id] = f ? { n: f.n, d: f.d, t: f.t, o: f.o } : m ? { n: Math.max(0, m.s - m.w), d: m.w, t: 99999, o: m.s > 0 ? 1 : 0 } : { n: 0, d: 999, t: 99999, o: 0 }; });
    const cmp = (x, y) => v[y].n - v[x].n || v[x].d - v[y].d || v[x].t - v[y].t, ord = l.slice().sort((x, y) => cmp(x, y) || (x < y ? -1 : 1)), pl = {}, half = Math.ceil(l.length / 2);
    ord.forEach((id, i) => { pl[id] = i && cmp(ord[i - 1], id) === 0 ? pl[ord[i - 1]] : i; });
    return { ord, place: pl, ok: Object.fromEntries(l.map((id) => [id, pl[id] < half && v[id].o ? 1 : 0])), n: Object.fromEntries(l.map((id) => [id, v[id].n])) };
  }

  /* ---------- الواجهة ---------- */
  const css = `
.srt{width:100%;display:flex;flex-direction:column;align-items:center;gap:10px}
.srt #fld{width:min(100vw,480px);height:clamp(170px,calc(100dvh - 342px),580px)}
.srt.w #fld{height:clamp(200px,calc(100dvh - 280px),600px)}
#fld>.field.sr{aspect-ratio:auto;height:100%;cursor:pointer;container-type:size;background:#C4EAF3}
#fld.dm>.field.sr{aspect-ratio:3/4;height:auto}
.sr .say{font-size:clamp(22px,7cqw,38px)}.sr .say.mini{font-size:18px}
.srp{direction:ltr;display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;height:104px;touch-action:none}
.srp.t3{grid-template-columns:1fr 1fr 1fr;gap:7px}
.srp button,.srp>div{position:relative;display:grid;grid-template-columns:auto auto;grid-template-rows:1fr auto;align-items:center;justify-content:center;gap:0 6px;padding:4px 6px 5px;border:4px solid var(--ink);background:var(--cream);color:var(--ink);box-shadow:3px 5px 0 var(--sh);font:400 25px/1.1 Lalezar,Tahoma,sans-serif;overflow:hidden}
.srp svg{display:block;width:52px;height:52px}.srp .ar{width:36px;height:36px}.srp span{grid-column:1/3;text-align:center;direction:rtl}
.srp .L svg:first-child{order:0}.srp.t3 button,.srp.t3>div{font-size:22px;padding:3px 3px 4px}.srp.t3 svg{width:46px;height:46px}.srp.t3 .ar{width:28px;height:28px}
.srp .hit{transform:translate(2px,4px);box-shadow:none;background:var(--yel)}.srp .good{background:#8AD867}.srp .bad{background:#F0705A}.srp.off>*{background:#CFC5AE}.srp.off svg{opacity:.45}.srp.new>*{animation:srn .34s steps(6)}
.sra{position:absolute;inset:auto 0 26%;display:grid;justify-items:center;gap:7px;pointer-events:none;z-index:3;animation:srn .3s steps(5)}
.sra b{font:400 clamp(25px,8cqw,46px)/1.15 Lalezar,Tahoma,sans-serif;background:var(--yel);color:var(--ink);border:4px solid var(--ink);padding:1px 16px 6px;transform:rotate(-2deg)}
.srr{direction:ltr;display:flex;gap:6px}.srr i{font-style:normal;display:flex;align-items:center;gap:3px;background:var(--cream);color:var(--ink);border:3px solid var(--ink);padding:2px 7px 4px;font:400 clamp(17px,5cqw,30px)/1.2 Lalezar,Tahoma,sans-serif}.srr svg{width:clamp(26px,8cqw,50px);height:clamp(26px,8cqw,50px)}.srr .ar{width:clamp(18px,5cqw,32px);height:clamp(18px,5cqw,32px)}
.srt.w .sr>.srr{position:absolute;top:8px;left:0;right:0;justify-content:center;z-index:2}
.srs{position:absolute;top:8px;right:9px;transform:rotate(1.5deg);border:3px solid var(--ink);background:var(--cream);color:var(--ink);padding:0 12px 3px;font:400 clamp(19px,5.6cqw,30px)/1.3 Lalezar,Tahoma,sans-serif;white-space:nowrap;pointer-events:none;z-index:2}.srs.up{animation:srb .2s steps(4)}
.sr .srp{position:absolute;inset:auto 5% 3cqh;width:90%;height:17cqh;pointer-events:none}.sr .srp>div{box-shadow:none;font-size:min(6cqw,5cqh);padding:0 4px 2px}.sr .srp svg{width:min(11cqw,12cqh);height:min(11cqw,12cqh)}.sr .srp .ar{width:min(8cqw,9cqh);height:min(8cqw,9cqh)}
.srno{position:absolute;inset:0;margin:0;display:grid;place-items:center;padding:24px;text-align:center;font-size:20px;color:var(--ink);background:#C4EAF3;z-index:3}
@keyframes srn{from{transform:scale(.4) rotate(-8deg)}60%{transform:scale(1.12) rotate(3deg)}}
@keyframes srb{50%{transform:scale(1.2)}}
@media (max-height:660px){.srt{gap:9px}.srt #fld{height:clamp(150px,calc(100dvh - 292px),580px)}.srt.w #fld{height:clamp(180px,calc(100dvh - 240px),560px)}.srt>.srp{height:94px}.srt>.srp svg{width:44px;height:44px}.srt>.srp .ar{width:32px;height:32px}}
@media (min-width:700px) and (min-height:900px){body:not(.tv) .srt #fld{height:clamp(170px,calc(100dvh/1.35 - 342px),580px)}body:not(.tv) .srt.w #fld{height:clamp(200px,calc(100dvh/1.35 - 280px),600px)}}
body.tv .srt #fld{width:min(calc(100dvh - 46px),760px);height:calc(100dvh - 46px)}`;
  const style = () => { if (document.getElementById('sort-css')) return; const e = document.createElement('style'); e.id = 'sort-css'; e.textContent = css; document.head.append(e); };
  const fieldHTML = '<div class="field sr"><div class="layer"></div><div class="pops"></div></div>';
  const ORDER = [LEFT, UP, RIGHT];
  const padInner = (cats, tag = 'button') => ORDER.filter((d) => cats[d]).map((d) => `<${tag} ${tag === 'button' ? 'type="button"' : ''} data-d="${d}" ${tag === 'button' ? `aria-label="${CAT[cats[d]].n} ${DIR[d]}"` : ''}>${d === LEFT ? arrow(d) + svg(cats[d]) : svg(cats[d]) + arrow(d)}<span>${CAT[cats[d]].n}</span></${tag}>`).join('');
  const ruleHTML = (cats) => `<div class="srr">${ORDER.filter((d) => cats[d]).map((d) => `<i>${d === LEFT ? arrow(d) + svg(cats[d]) : svg(cats[d]) + arrow(d)}${CAT[cats[d]].n}</i>`).join('')}</div>`;
  const HAND = '<svg viewBox="0 0 60 70"><path d="M22 34V11c0-7 11-7 11 0v19l17 5c5 2 7 6 6 11l-4 20H22L7 45c-3-6 4-10 8-6z" fill="#FFF6E3" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>';

  /* ---------- قطع السير ---------- */
  function goods(K, E) {
    const { T, C, at, box, ball, cyl, group, part } = K, P = {}, Q = {}, keep = (k, o) => { Q[k] = o; P[k] = K.bake(o); }, tint = { red: COL.red, blue: COL.blue, yel: COL.yel };
    const d1 = ball(.42, '#8A4B25', .065); d1.scale.set(.82, .72, 1.2); const d2 = group(at(d1, 0, .32, 0), at(cyl(.13, .17, .12, C.light, 8, .03), 0, .36, -.52)); d2.children[1].rotation.x = 1.5; [-.14, .12].forEach((x) => { const l = box(.05, .03, .6, '#C07A45', 0); d2.add(at(l, x, .615, .02)); }); keep('date', d2);
    const st = part(new T.IcosahedronGeometry(.46, 0), new T.IcosahedronGeometry(.54, 0), '#A9B5BB'); st.scale.set(1.05, .82, 1); st.rotation.y = .5; keep('stone', group(at(st, 0, .36, 0)));
    const lf = new T.Group(); const rib = box(.1, .1, 1.5, '#8FB04A', .04); lf.add(at(rib, 0, .16, 0)); for (let i = 0; i < 5; i++) [-1, 1].forEach((s) => { const w = .62 - Math.abs(i - 1.4) * .1, l = box(w, .07, .19, i % 2 ? C.leaf : C.leaf2, .045); l.rotation.y = s * .62; l.rotation.z = s * .16; lf.add(at(l, s * w * .46, .2, -.5 + i * .27)); }); keep('leaf', lf);
    Object.keys(tint).forEach((c) => { const b = group(at(box(.86, .72, .8, tint[c]), 0, .4, 0), at(box(.24, .02, .82, C.cream, 0), 0, .775, 0), at(box(.24, .3, .02, C.cream, 0), 0, .62, .41)); keep('box' + c, b);
      const pr = (l) => [[.26 + l, -l], [.44 + l, .22], [.46 + l, .46], [.3 + l, .72], [.24 + l, .8], [.32 + l, .92 + l], [0, .93 + l]].map((p) => new T.Vector2(...p)), j = group(part(new T.LatheGeometry(pr(0), 14), new T.LatheGeometry(pr(.065), 14), tint[c]), at(cyl(.2, .2, .02, C.ink, 12, 0), 0, .945, 0), at(cyl(.475, .47, .07, C.cream, 14, 0), 0, .4, 0)); keep('jar' + c, j); });
    const f = (x) => P[x.k + (x.c || '')].clone(); f.raw = (x) => Q[x.k + (x.c || '')].clone(); return f;
  }
  // لوحة خشبية عليها رسمة الصنف واسمه
  function board(K, w = 1.7) {
    const { T, C, at, box, group } = K, h = w * .92, tex = {}, make = (k) => tex[k] || (tex[k] = (() => { const t = K.canvasTex(256, 236, (x) => { x.fillStyle = C.cream; x.fillRect(0, 0, 256, 236); x.fillStyle = C.ink; x.font = '400 66px Lalezar,Tahoma,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(CAT[k].n, 128, 200); }), i = new Image(); i.onload = () => { t.image.getContext('2d').drawImage(i, 50, 8, 156, 156); t.needsUpdate = true; }; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="156" height="156" viewBox="0 0 100 100">${CAT[k].d}</svg>`); return t; })());
    const f = new T.Mesh(new T.PlaneGeometry(w - .16, h - .16), new T.MeshBasicMaterial({ color: '#fff' })); f.position.z = .085; const b = group(K.bake(box(w, h, .14, '#9A6B3C', .08)), f); b.set = (k) => { f.visible = !!k; if (k) { f.material.map = make(k); f.material.needsUpdate = true; } }; b.set(null); b.pre = make; return b;
  }

  /* ---------- المشهد ----------
     o: { list: [{id, me, av, name}], P, now(), st(p) → {i, u, res(i), s, run}, tv, demo, low, ev(نوع, بيانات) } */
  function scene(K, host, o) {
    const E = Land(K), { T, C, at, box, cyl, group } = K, n = o.list.length, S = K.stage(host, { theme: E.themes.ahsa, fov: 34, reach: 15 }), fix = new T.Group(), putF = (q, x, y, z, ry = 0, s = 1) => { at(q, x, y, z, ry); if (s !== 1) q.scale.setScalar(s); fix.add(q); return q; }, me = o.list.find((p) => p.me), P = o.P, make = goods(K, E), BY = 1.15, W3P = E.P;
    S.scene.fog.near = 55; S.scene.fog.far = 120;
    const tm = K.mat('#fff').gradientMap, SHED = me ? -11.4 : n > 4 ? -15.5 : -8.2;
    // محطات الفرز: محطتي كبيرة في الأمام، والبقية أصغر في الخلف
    const spots = []; const others = o.list.filter((p) => !p.me);
    if (me) { spots.push({ p: me, x: 0, y: 0, z: 0, s: 1, len: 12.6, bx: 2.75 }); const m = others.length, per = Math.ceil(m / 2), s = m > 4 ? .56 : .66; others.forEach((p, i) => { const sd = i % 2 ? 1 : -1, c = i >> 1; spots.push(m > 7 ? { p, x: sd * (2.3 + (c % 3) * 1.72), y: c > 2 ? 1.5 : 0, z: c > 2 ? -10.7 : -7.9, s: .47, len: 3, bx: 1.12 } : m > 4 ? { p, x: sd * (2.75 + (c % 2) * 2.05), y: c > 1 ? 1.5 : 0, z: c > 1 ? -10.7 : -7.9, s, len: 3, bx: 1.12 } : { p, x: sd * (per > 1 || m > 1 ? 2.95 + c * 2.35 : 3.3), y: 0, z: -8.8, s, len: 4.2, bx: 1.15 }); }); }
    else { const two = n > 4, nf = two ? Math.ceil(n / 2) : n, gap = 3.7; others.forEach((p, i) => { const b = i >= nf, k = b ? n - nf : nf, j = b ? i - nf : i; spots.push({ p, x: (j - (k - 1) / 2) * gap, y: b ? 2.1 : 0, z: b ? -7.6 : 0, s: 1, len: b ? 6 : two ? 5 : 8, bx: 1.42, wide: 1 }); }); if (two) { putF(box(nf * gap + 1.4, 2.1, 6.2, '#D9B67C'), 0, 1.05, -6.4); putF(box(nf * gap + 1.45, .16, .1, C.light, 0), 0, 1.5, -3.27); } }
    if (me && others.length > 4) { [-1, 1].forEach((s) => { putF(box(5, 1.5, 4.2, '#D9B67C'), s * 4.4, .75, -10); }); }

    const B = Rkn.open(K, S, 'half'); let X = null; // المزرعة من بلندر (sets/sort.js)، وإلا فالشكل القديم
    /* واحة الأحساء: ماء ونخل وجبل القارة ومظلة التعبئة */
    const wave = K.canvasTex(256, 256, (x) => { x.fillStyle = '#3FB6C9'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#5CC8D6'; x.fillRect(0, 30, 256, 70); x.fillRect(0, 160, 256, 52); x.lineCap = 'round'; x.lineWidth = 8; [[20, 60, 60], [140, 110, 70], [60, 190, 50], [190, 226, 40]].forEach(([a, b, l]) => { x.strokeStyle = '#DFF8FB'; x.beginPath(); x.moveTo(a, b); x.lineTo(a + l, b); x.stroke(); }); }); wave.wrapS = wave.wrapT = T.RepeatWrapping; const w1 = wave.clone(); w1.needsUpdate = true; w1.repeat.set(5, .6); w1.center.set(.5, .5);
    const canal = (x, z, w, l) => { const m = new T.Mesh(new T.PlaneGeometry(l, w), K.wet(new T.MeshBasicMaterial({ map: w1 }))); m.rotation.set(-Math.PI / 2, 0, Math.PI / 2); m.position.set(x, .07, z); S.add(m); if (!B) [-1, 1].forEach((s) => putF(box(.36, .34, l, '#D8B47A'), x + s * (w / 2 + .16), .1, z)); };
    const CX = me ? 5.9 : 9.6; canal(-CX, -2, 1.7, 26); canal(CX, -2, 1.7, 26);
    // عين ماء دائرية بدرج حجري
    const pool = (x, z, r) => { if (B) for (let i = 0; i < 11; i++) { const a = i / 11 * 6.2832, l = (r + .2) * .5712; B.put('sqy', x + Math.cos(a) * (r + .18), 0, z + Math.sin(a) * (r + .18), -a, [1, 1.25, l / 4 * 1.06]); } else { putF(cyl(r + .5, r + .6, .3, '#D8B47A', 22), x, .15, z); putF(cyl(r + .2, r + .25, .42, '#EBCB93', 22), x, .22, z); } const m = new T.Mesh(new T.CircleGeometry(r, 26), K.wet(new T.MeshBasicMaterial({ map: wave }))); m.rotation.x = -Math.PI / 2; m.position.set(x, .46, z); S.add(m); }; pool(CX + 4.6, -5.5, 2); pool(-CX - 4.8, -3, 1.7);
    if (!B) {
    const r = Core.rng('ahsa' + (me ? 1 : 2)); [[-CX - 1.8, 1.2, 3.6], [CX + 1.9, .6, 3.8], [-CX - 1.9, -8.6, 4.4], [CX + 1.8, -10, 4.6], [-CX - 4.4, -9, 5], [CX + 5, -11.4, 5], [-CX - 2.4, 4.8, 3], [CX + 2.4, 4.4, 3.1], [-CX + 1.5, SHED - 3.6, 5.4], [CX - 1.5, SHED - 3.4, 5.2], [-1.9, SHED - 4.8, 6], [2.2, SHED - 5.4, 5.8], [-CX - 7.4, -6, 4.6], [CX + 8.4, -8, 4.6], [-CX - 8, 0, 4]].forEach(([x, z, h], i) => putF(E.palm(h), x, 0, z, i * 1.1)); if (!me) [-7, -3.6, .2, 3.9, 7.2].forEach((x, i) => putF(E.palm(7.4 + (i % 2) * 1.3), x, 0, SHED - 2.6 - (i % 2), i * 1.3));
    for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = s * (CX + 1.5 + r() * 7), z = 5 - r() * 15; putF(i % 4 ? K.tuft() : K.flower([C.cream, C.yel, '#F49AB1'][i % 3]), x, 0, z, 0, 1.4); } [-1, 1].forEach((s) => { putF(E.shrub('#7FB04E'), s * (CX + 1.5), 0, -4.4, 0, 1.5); putF(E.basket(), s * (CX - 1.5), 0, me ? 4.3 : 3.6, 0, 1.05); });
    const qara = '#E4C08C', qara2 = '#D3A668', mt = group(); [[-13, 7, 5], [-8.6, 9, 5], [-4, 7.6, 4.6], [.6, 9.6, 5.2], [5.4, 8, 5], [9.8, 10, 5], [14.4, 7.4, 5.4]].forEach(([x, h, w], i) => { mt.add(at(box(w, h, 5, i % 2 ? qara : qara2), x, h / 2, (i % 3) * -.9)); mt.add(at(box(w * .82, h * .16, 4.4, i % 2 ? qara2 : qara), x + .2, h * 1.05, (i % 3) * -.9)); [.35, .62, .82].forEach((k) => mt.add(at(box(w * .78, .16, .04, '#B98A50', 0), x, h * k, 2.53 - (i % 3) * .9))); }); putF(mt, 0, 0, SHED - 15);
    }
    // المظلة: أعمدة خشب وسقف سعف، ومنها تخرج السيور
    const SW = me ? 9.6 : 15.6, sh = new T.Group(), top = me ? 4.3 : n > 4 ? 5.6 : 4.4; if (B) X = Sets.sort(S, K, B, { me, n, CX, SHED, SW, top }); else { sh.add(at(box(SW, top - .4, .3, '#A9713F'), 0, (top - .4) / 2, -1.5)); for (let i = 1; i < 12; i++) sh.add(at(box(.07, top - .5, .04, '#6B4326', 0), -SW / 2 + i * SW / 12, (top - .5) / 2, -1.33)); [-1, -.36, .36, 1].forEach((k) => sh.add(at(cyl(.2, .24, top, '#87592F', 9), k * (SW / 2 - .3), top / 2, 1.2))); sh.add(at(box(SW + .8, .26, .3, '#6B4326'), 0, top - .06, 1.25));
    const roof = box(SW + 1.6, .24, 3.8, '#C9A24F'); roof.rotation.x = .16; sh.add(at(roof, 0, top + .3, -.1)); for (let i = 0; i < 22; i++) { const l = box((SW + 1.5) / 22 * .82, .1, .9 + (i % 3) * .18, i % 2 ? '#B98F3E' : '#D9B663', .04); l.rotation.x = .42; sh.add(at(l, -(SW + 1.5) / 2 + (i + .5) * (SW + 1.5) / 22, top - .12, 2.05)); } putF(sh, 0, me ? 0 : n > 4 ? 0 : 0, SHED); }
    [[-SW / 2 + 1, 1.5], [SW / 2 - 1, 1.5]].forEach(([x, z], i) => { if (me) return; putF(K.crate(1.3, 1, 1.2), x, 0, SHED + z - 1, .2); putF(K.crate(1, .8, 1), x + (i ? -.1 : .1), 1.02, SHED + z - 1, -.2); });

    /* السير الواحد */
    const beltT = K.canvasTex(128, 256, (x) => { x.fillStyle = '#5B4C40'; x.fillRect(0, 0, 128, 256); x.fillStyle = '#6E5D4F'; for (let i = 0; i < 4; i++) x.fillRect(0, i * 64, 128, 30); x.fillStyle = '#4A3C32'; for (let i = 0; i < 4; i++) x.fillRect(0, i * 64 + 58, 128, 6); }); beltT.wrapS = beltT.wrapT = T.RepeatWrapping;
    S.add(K.bake(fix));
    const L = spots.map((q, j) => {
      const g0 = new T.Group(), s = new T.Group(), main = q.p.me, Z1 = 1.7, BW = main ? 1.7 : 1.35, len = q.len; at(g0, q.x, q.y, q.z); g0.scale.setScalar(q.s); S.add(g0);
      if (!B) [-1, 1].forEach((k) => { s.add(at(box(.2, .42, len, '#9A6B3C'), k * (BW / 2 + .1), BY - .12, Z1 - len / 2)); s.add(at(box(.22, .06, len, C.light, 0), k * (BW / 2 + .1), BY + .11, Z1 - len / 2)); for (let z = Z1 - .5; z > Z1 - len; z -= 2.4) s.add(at(box(.24, BY - .2, .24, '#6B4326', .05), k * (BW / 2 + .02), (BY - .2) / 2, z)); }); const roll = cyl(.24, .24, BW + .06, '#C9D2D6', 12); roll.rotation.z = Math.PI / 2; s.add(at(roll, 0, BY - .14, Z1 + .02));
      const wd = main ? '#C98B4A' : C.kraft; if (B) { Sets.sortLine(K, B, g0, { main, bx: q.bx, BW, len, Z1 }); } else [-1, 1].forEach((k) => { const b = K.openBox(main ? 1.9 : 1.05, main ? 1.25 : .9, main ? 1.8 : 1.1, wd); s.add(at(b, k * q.bx, 0, main ? .75 : 1.2)); }); if (!B) s.add(at(cyl(main ? .95 : .8, main ? 1 : .86, .14, main ? C.yel : '#E9D3A0', 20), 0, .07, 3.05)); g0.add(K.bake(s));
      const tx = beltT.clone(); tx.needsUpdate = true; tx.repeat.set(1, len / 2.6); const bl = new T.Mesh(new T.PlaneGeometry(BW, len), new T.MeshToonMaterial({ map: tx, gradientMap: tm })); bl.rotation.x = -Math.PI / 2; bl.position.set(0, BY + .1, Z1 - len / 2); bl.receiveShadow = true; g0.add(bl);
      const h = K.hero(q.p.av); at(h, 0, .14, main ? 3.2 : 3.05); const hs = main ? 1.16 : 1.05; h.scale.setScalar(hs); h.rotation.x = -.26; g0.add(h);
      // كوم الانطمار
      const heap = new T.Group(), hr = Core.rng('heap'); [[0, 0, .62], [-.62, 0, .3], [.62, 0, .35], [-.35, 0, .8], [.4, 0, .82], [-.7, .5, -.1], [.68, .5, 0], [-.2, .62, .62], [.3, .62, .5], [0, 1.15, .3], [-.42, 1.05, .1], [.42, 1.1, 0], [.02, 1.62, .05]].forEach(([x, y, z], i) => { const it = make.raw([{ k: 'date' }, { k: 'box', c: 'red' }, { k: 'stone' }, { k: 'jar', c: 'blue' }, { k: 'leaf' }, { k: 'box', c: 'yel' }][i % 6]); it.rotation.set(hr() * .8, hr() * 6, hr() * .8); heap.add(at(it, x, y, z)); }); const hp = K.bake(heap); hp.position.set(0, .1, 3.0); hp.visible = false; g0.add(hp);
      let sg = null; if (main) { sg = [RIGHT, LEFT].map((d) => { const b = board(K, 1.95), k = d === RIGHT ? 1 : -1; at(b, k * (q.bx + .12), 2.35, -.75); b.rotation.x = -.42; g0.add(b); return b; }); const post = new T.Group(); [-1, 1].forEach((k) => post.add(at(cyl(.1, .1, 2.4, '#6B4326', 8), k * (q.bx + .12), 1.2, -.85))); g0.add(K.bake(post)); const ub = group(at(cyl(.95, .74, .75, W3P.clayL, 16), 0, 0, 0), at(cyl(.8, .8, .02, '#8A5A33', 16, 0), 0, .385, 0)); [-.8, .8].forEach((x) => ub.add(at(cyl(.035, .035, 1.7, C.ink, 6, 0), x, 1.1, 0))); const U = K.bake(ub), ubd = board(K, 1.55); at(ubd, 0, -.35, 1.02); ubd.rotation.x = -.34; const ug = group(U, ubd); at(ug, 0, 7.6, -6.9); g0.add(ug); sg[UP] = ubd; sg.ug = ug; P.F.forEach((x) => x.cats.forEach((k, d) => sg[d].pre(k))); }
      const nm = String(q.p.name || ''), tag = main ? K.label('أنت', { bg: C.yel, h: .62, top: true }) : nm ? K.label(nm.length > 10 ? nm.slice(0, 9) + '..' : nm, { h: me ? (n > 5 ? .54 : .62) : .74, top: true }) : null; if (tag) { S.add(tag); const m = me ? 2 : 3; if (tag.scale.x > m) tag.scale.multiplyScalar(m / tag.scale.x); }
      return { q, g: g0, h, hs, tx, len, Z1, main, hp, sg, tag, items: {}, pile: [], done: 0, lean: 0, ld: 0, bump: 0, dz: 0, bur: false, bt: -9, md: '', top: main ? 1 : .8, i0: null };
    });
    const mood = (v, m) => { if (v.md !== m) { v.md = m; v.h.mood(m); } }, HEAD = (v) => .1 + 1.95 * v.hs, binAt = (v, d, out) => (d === UP && v.main ? out.set(0, 4.9, -6.8) : d === UP ? out.set(0, 3.4, -1.6) : out.set((d === RIGHT ? 1 : -1) * v.q.bx, v.main ? .55 : .4, v.main ? .75 : 1.2)), A = new T.Vector3(), Bv = new T.Vector3();
    let fz = -1, uy = 7.6, run = 0, nf = 0;
    S.loop((t, dt) => {
      if (X) X.tick(t);
      nf++; const now = o.now(), f = phase(P, now), F = P.F[f], q = still ? 0 : Math.floor(t * 14) / 14, ann = now >= F.at && now < F.at + ANN; run += dt / (F.V / 1000);
      if (f !== fz) { const first = fz < 0; fz = f; L.forEach((v) => { if (v.sg) { [RIGHT, LEFT, UP].forEach((d) => v.sg[d].set(F.cats[d])); v.sg.spin = first ? 1 : 0; } }); }
      wave.offset.x = q * .05; w1.offset.x = -q * .14;
      L.forEach((v) => {
        const s = o.st(v.q.p), len = v.len, Zs = v.Z1 - len; v.tx.offset.y = (run * len / 2.6) % 1;
        if (v.sg) { v.sg.spin = Math.min(1, v.sg.spin + dt * 2.6); const c = still ? 0 : (1 - v.sg.spin) * Math.PI * 2; v.sg[0].rotation.y = c; v.sg[1].rotation.y = -c; const want = F.cats[UP] ? 4.35 : 7.6; uy += (want - uy) * Math.min(1, dt * 5); v.sg.ug.visible = uy < 7.4; v.sg.ug.position.y = uy + Math.sin(q * 2) * .05; }
        if (v.i0 === null) { v.i0 = v.done = s.i; }
        // القطع التي على السير
        for (let i = Math.max(0, s.i - 1); i < P.I.length && i < s.i + 7; i++) { const x = P.I[i], u = prog(x, now); if (i < s.i || v.items[i] || u < .02 || u > 1.3) continue; const m = make(x); m.rotation.y = ((i * 37) % 10 - 5) * .06; if (!v.main) m.scale.setScalar(.92); v.g.add(m); v.items[i] = { m, x, i, k: 0 }; }
        Object.values(v.items).forEach((e) => {
          if (e.i >= s.i) { const u = Math.min(1, prog(e.x, now)), front = e.i === s.i && u >= SEE; e.k += ((front && v.main ? 1 : 0) - e.k) * Math.min(1, dt * 12); const z = (v.main ? 1.12 : .92) * (1 + e.k * .24 + (front && v.main && !still ? Math.sin(q * 11) * .03 : 0)); e.m.scale.setScalar(z); e.m.position.set(0, BY + .1 + (front && v.main && !still ? Math.abs(Math.sin(q * 7)) * .07 : 0), Zs + u * (len - .5)); return; }
          if (!e.fl) { e.fl = { a: e.m.position.clone(), t: 0, r: s.res(e.i) }; const r = e.fl.r; if (e.i >= v.i0) { if (r.g) { v.ld = r.d; v.lean = 1; } else { v.lean = r.d < 2 ? 1 : 0; v.ld = r.d; } } }
          const c = e.fl, r = c.r; c.t += dt;
          if (r.g || c.back) { const dur = c.back ? .42 : .3, w = Math.min(1, c.t / dur); binAt(v, e.x.d, Bv); A.lerpVectors(c.a, Bv, w); A.y += Math.sin(w * Math.PI) * (e.x.d === UP ? .9 : 1.25); e.m.position.copy(A); e.m.rotation.x = w * 5; e.m.scale.setScalar(v.top * (1.15 - w * .35)); if (w >= 1) { v.g.remove(e.m); delete v.items[e.i]; if (!c.back) { v.g.localToWorld(Bv); o.ev('in', { p: v.q.p, x: e.x }); if (v.main) S.puff(Bv.x, Bv.y + .9, Bv.z, ['#8AD867', C.yel, C.cream], 5, 2.6); } } return; }
          // الغلط: يرتد من الصندوق ويستقر على الرأس
          if (!c.land) { const dur = r.d < 3 ? .46 : .24, w = Math.min(1, c.t / dur), k = v.pile.length; Bv.set(0, HEAD(v) + k * .5, 3.05); if (r.d < 3 && w < .5) { binAt(v, r.d, A); A.y += .7; e.m.position.lerpVectors(c.a, A, w * 2); e.m.position.y += Math.sin(w * 2 * Math.PI) * .7; } else { const z = r.d < 3 ? w * 2 - 1 : w; if (r.d < 3) { binAt(v, r.d, A); A.y += .7; } else A.copy(c.a); e.m.position.lerpVectors(A, Bv, z); e.m.position.y += Math.sin(z * Math.PI) * .9; } e.m.rotation.z = w * 4; e.m.scale.setScalar(v.top * .95); if (w >= 1) { c.land = now; v.bump = 1; v.pile.push(e); e.m.rotation.set(0, e.i, (e.i % 3 - 1) * .16); o.ev(r.d === SKIP ? 'skip' : 'hit', { p: v.q.p, r, bury: r.bury }); } return; }
          const k = v.pile.indexOf(e); e.m.position.set(Math.sin(q * 6 + k) * .03 * k + v.dz * (1 + k * .35), HEAD(v) + k * .5 - v.bump * .12, 3.05); e.m.visible = !v.bur;
          if (now - c.land > STAY - 500 || (v.was && !v.bur)) { v.pile.splice(k, 1); c.back = 1; c.t = 0; c.a.copy(e.m.position); e.m.visible = true; }
        });
        v.was = v.bur; const bur = now < s.u && now > s.u - BURY - 700; if (bur !== v.bur) { v.bur = bur; v.bt = now; const w = v.g.localToWorld(A.set(0, 1.4, 3.4)); S.puff(w.x, w.y, w.z, [C.cream, C.light, '#D8B47A', C.red], v.main ? 20 : 9, v.main ? 5 : 3); o.ev(bur ? 'bury' : 'free', { p: v.q.p }); if (bur && v.main) S.shake(.35); }
        v.hp.visible = bur; if (bur) { const w = Math.min(1, (now - v.bt) / 160); v.hp.scale.set(1, .3 + .7 * w, 1); v.hp.rotation.z = still ? 0 : Math.sin(t * 34) * .03; v.hp.position.x = still ? 0 : Math.sin(t * 40) * .03; }
        // العامل
        v.lean = Math.max(0, v.lean - dt * 4.2); v.bump = Math.max(0, v.bump - dt * 3.5); const dir = v.ld === RIGHT ? 1 : v.ld === LEFT ? -1 : 0; v.dz = still ? 0 : dir * v.lean * .22; const fin = o.fin && o.fin(v.q.p), up = v.h.children[0]; v.h.position.x = v.dz; v.h.scale.set(v.hs * (1 + v.bump * .16), v.hs * (1 - v.bump * .2), v.hs * (1 + v.bump * .16));
        mood(v, bur ? 'dizzy' : v.bump > .1 || v.pile.length > 1 ? 'shock' : v.pile.length ? 'dizzy' : fin ? 'happy' : ann ? 'think' : s.run > 3 ? 'happy' : v.lean > .2 ? 'sly' : 'idle'); v.h.anim(fin && !bur ? 'cheer' : bur ? 'fall' : 'idle').tick(t);
        if (!fin && !bur) { up.rotation.z = -dir * v.lean * .22; if (v.lean > .05) { if (dir) { const a = up.children[dir > 0 ? 3 : 2]; a.rotation.z = dir * (1 + v.lean * 1.3); } else [2, 3].forEach((k) => { up.children[k].rotation.z = (k === 3 ? 1 : -1) * (1.4 + v.lean * 1.4); }); } }
        if (v.tag) { A.set(0, v.main ? -.02 : -.1, v.main ? 4.25 : 4.2); v.g.localToWorld(A); v.tag.position.copy(A); }
      });
      const hm = S.home, e = o.demo || still ? 1 : 1 - Math.pow(1 - cap(now / 1500, 0, 1), 3); S.cam.position.copy(hm.p); if (e < 1) { S.cam.position.x -= (1 - e) * 6; S.cam.position.y += (1 - e) * 5; } S.cam.lookAt(hm.l);
    });
    if (me) S.fit([[-3.95, 0, 2.2], [3.95, 0, 2.2], [0, -(o.low || 0), 4.9], [-4.4, 1, -4], [4.4, 1, -4], [0, 4.9, SHED + 1.4], ...(others.length > 2 ? [[others.length > 4 ? -5.9 : -6.2, 0, -4], [others.length > 4 ? 5.9 : 5.2, 0, -4]] : [])], [0, .82, 1], .015);
    else { const hw = (n > 4 ? Math.ceil(n / 2) : n) * 1.85; S.fit([[-hw, 0, 4.2], [hw, 0, 4.2], [-hw, 1, 0], [hw, 1, 0], [0, 0, 4.9], [0, n > 4 ? 8.6 : 8, SHED + 1.4]], [0, .72, 1], .015); }
    return { S, L, stop: S.stop, ready: () => nf > 2, at: (id, h = 3.2) => { const v = L.find((x) => x.q.p.id === id); if (!v) return [50, 60]; v.g.localToWorld(A.set(0, h, 3)); return S.toScreen(A.x, A.y, A.z); } };
  }
  const popper = (F) => (at, html, cls = '', ms = 1100) => { const e = document.createElement('div'), P = F.querySelector('.pops'), m = cls.includes('mini') ? 13 : 26; while (P.children.length > 2) P.firstChild.remove(); e.className = 'say ' + cls; e.style.left = cap(at[0], m, 100 - m) + '%'; e.style.top = cap(at[1], 16, 88) + '%'; e.innerHTML = html; P.append(e); setTimeout(() => e.remove(), ms); };
  const buzz = (n) => { if (navigator.vibrate && !(navigator.userActivation && !navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };
  // لوحة إعلان القاعدة
  const announce = (F, x, f, ms) => { const old = F.querySelector('.sra'); if (old) old.remove(); const e = document.createElement('div'); e.className = 'sra'; e.innerHTML = `<b>${f ? 'تغيّرت! ' + TITLE[x.by] : 'وين يروح؟'}</b>${ruleHTML(x.cats)}`; F.append(e); setTimeout(() => e.remove(), ms); };

  /* ---------- الجولة ---------- */
  let cur = null;
  const plays = (c) => !!(c.me && Core.actOf(c.s).includes(c.me));
  const people = (c) => Core.actOf(c.s).filter((i) => c.p[i]).map((i) => ({ id: i, me: i === c.me, av: c.p[i].av, name: c.p[i].n }));
  function play(c, el) {
    if (cur) cur.stop();
    const box = el.querySelector('#fld'), F = box.querySelector('.field'), pad = el.querySelector('.srt>.srp'), P = plan(c.s), mine = plays(c), list = people(c), key = c.s.k, t0 = c.s.t0, now = () => c.now() - t0, rec = (id) => (c.a && c.a[id]) || null, ok3 = W3.ok(), pops = popper(F), R = {};
    let live = true, raf = 0, V = null, B = null, told = false, dirty = false, dead = false, vis = 0, f0 = -1, seen = '', score = null, said = 0; const outT = {};
    if (mine) { const x = rec(c.me), m = x && x.m; B = sorter(m || {}); if (m || now() > P.I[0].T) while (B.i < P.I.length && P.I[B.i].T + LATE < now()) { B.res[B.i] = { d: P.I[B.i].d, g: 1 }; B.i++; } if (x && x.f) { B.out = x.f; told = true; } score = document.createElement('div'); score.className = 'srs'; F.append(score); }
    const send = () => { if (!told) dirty = !c.live(c.me, { i: B.i, s: B.s, w: B.w, u: B.u, q: B.q, d: B.d, g: B.g }); };
    const finish = (f) => { if (told) return; told = true; B.out = f; c.submit('f', f); };
    const when = (e) => now() - cap(performance.now() - (e && e.timeStamp || performance.now()), 0, 400);
    const after = () => { if (B.ev.length) { B.ev = []; dirty = true; } if (dirty) send(); if (B.out && !told) finish(B.out); hud(); };
    const hud = () => { if (!score) return; const s = Math.max(0, B.out ? B.out.n : B.s - B.w), t = `نقاطك ${s}`; if (score.textContent !== t) { const u = score.textContent !== ''; score.textContent = t; if (u) { score.classList.remove('up'); void score.offsetWidth; score.classList.add('up'); } } };
    function hit(d, e) {
      if (!live || !mine || !ok3 || B.out) return; const t = when(e); if (t < START) return; const r = act(B, P, t, d), b = pad.querySelector(`[data-d="${d}"]`);
      if (b) { b.classList.remove('hit', 'good', 'bad'); void b.offsetWidth; b.classList.add('hit'); if (r) b.classList.add(r.g ? 'good' : 'bad'); clearTimeout(outT[d]); outT[d] = setTimeout(() => b.classList.remove('hit', 'good', 'bad'), r && !r.g ? 260 : 120); }
      if (r) { if (r.g) { Snd.play('card', .8, .9 + Math.min(8, B.run) * .06); buzz(8); } else { Snd.play('stick', .8, .7); buzz([20, 30, 40]); } } after();
    }
    const st = (p) => { if (p.me && B) return { i: B.i, u: B.u, run: B.run, res: (i) => B.res[i] || { d: P.I[i].d, g: 1 } }; const x = rec(p.id), m = x && x.m, q = R[p.id] || (R[p.id] = { i: null, res: {}, s: 0, run: 0 }); let i = m ? m.i : 0; if (q.i === null) { while (i < P.I.length && P.I[i].T + 900 < now()) i++; q.i = i; q.s = m ? m.s : 0; } if (m && m.i > q.i) { for (let j = q.i; j < m.i; j++) q.res[j] = j === m.i - 1 ? { d: m.d, g: m.g } : { d: P.I[j].d, g: 1 }; q.run = m.g ? q.run + 1 : 0; q.i = m.i; } while (q.i < P.I.length && P.I[q.i].T + 1500 < now()) { q.res[q.i] = { d: MISS, g: 0 }; q.i++; } return { i: q.i, u: m ? m.u : 0, run: q.run, res: (j) => q.res[j] || { d: P.I[j].d, g: 1 } }; };
    const ev = (k, d) => { const m = d.p.me; if (k === 'in') { if (m) Snd.play('tap1', .5, 1.2); } else if (k === 'hit') { Snd.play('thud', m ? .9 : .16, m ? 1 : 1.4); if (m && !d.bury && now() - said > 900) { said = now(); pops(V ? V.at(d.p.id, 4.4) : [50, 50], pick(d.r.d === MISS ? SAY.miss : SAY.bad), 'red', 900); } } else if (k === 'bury') { Snd.play('thud', m ? 1 : .3, .6); Snd.play('cloth', m ? 1 : .2, .8); if (m) { buzz([60, 40, 90]); pops(V ? V.at(d.p.id, 4.6) : [50, 50], pick(SAY.bury), 'red', 1400); } else pops(V ? V.at(d.p.id) : [50, 40], `${c.nm(d.p.id)} انطمر!`, 'mini', 1300); } else if (k === 'free' && m) Snd.play('lid', .8, 1.2); };
    const rule = (f, t) => { const x = P.F[f]; if (pad) { pad.innerHTML = padInner(x.cats); pad.classList.toggle('t3', x.cats.length > 2); pad.classList.remove('new'); void pad.offsetWidth; pad.classList.add('new'); } else { const o = F.querySelector(':scope>.srr'); if (o) o.remove(); F.insertAdjacentHTML('beforeend', ruleHTML(x.cats)); } const left = x.at + ANN - t; if (left > 300 && ok3) { announce(F, x, f, left); if (f) { Snd.play('lid', 1, .8); Snd.play('page', 1); buzz([40, 40, 40]); } else Snd.play('card'); } };
    function frame() {
      if (!live) return; raf = requestAnimationFrame(frame); if (c.s.k !== key || c.s.ph !== 'play') return; const t = now(), f = t < P.F[0].at ? -1 : phase(P, t); if (f !== f0) { f0 = f; if (f >= 0) rule(f, t); }
      if (mine) { if (!B.out && ok3) { if (!vis && V && V.ready()) vis = t + 700; if (!dead && (!vis || t < vis)) while (B.i < P.I.length && P.I[B.i].T + LATE <= t) put(B, P, t, SKIP); step(B, P, t - 40); } after(); const off = !!B.out || t < B.u; if (pad.classList.contains('off') !== off) pad.classList.toggle('off', off); }
    }
    // الأزرار، والسحب أو النقر على الملعب، والأسهم
    let sw = null; const dn = (e) => { const b = e.target.closest('[data-d]'); if (!b || e.button > 0) return; e.preventDefault(); hit(+b.dataset.d, e); }, tap = (e) => { const b = e.detail === 0 && e.target.closest('[data-d]'); if (b) hit(+b.dataset.d, e); };
    const fd = (e) => { if (!e.isPrimary || e.button > 0) return; sw = [e.clientX, e.clientY, e.pointerId]; try { F.setPointerCapture(e.pointerId); } catch { /* تجاهل */ } }, fm = (e) => { if (!sw || e.pointerId !== sw[2]) return; const x = e.clientX - sw[0], y = e.clientY - sw[1]; if (Math.hypot(x, y) < 26) return; sw = null; if (Math.abs(x) > Math.abs(y) * .8) hit(x > 0 ? RIGHT : LEFT, e); else if (y < 0) hit(UP, e); }, fu = (e) => { if (!sw || e.pointerId !== sw[2]) return; sw = null; const b = F.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height, th = P.F[phase(P, now())].cats.length > 2; hit(th && x > .3 && x < .7 && y < .45 ? UP : x > .5 ? RIGHT : LEFT, e); }, fc = () => { sw = null; };
    const KEY = { ArrowRight: RIGHT, KeyD: RIGHT, ArrowLeft: LEFT, KeyA: LEFT, ArrowUp: UP, KeyW: UP }, kd = (e) => { const d = KEY[e.code]; if (d === undefined || e.ctrlKey || e.metaKey || e.altKey || !document.getElementById('sheet').hidden) return; e.preventDefault(); if (!e.repeat) hit(d, e); };
    if (mine && ok3) { pad.innerHTML = padInner(P.F[phase(P, now())].cats); pad.addEventListener('pointerdown', dn); pad.addEventListener('click', tap); pad.oncontextmenu = F.oncontextmenu = (e) => e.preventDefault(); F.addEventListener('pointerdown', fd); F.addEventListener('pointermove', fm); F.addEventListener('pointerup', fu); F.addEventListener('pointercancel', fc); addEventListener('keydown', kd); }
    if (!ok3) F.insertAdjacentHTML('beforeend', '<p class="srno">جوالك ما يدعم هالجولة</p>');
    else Rkn.go('half').then((K) => { if (!live || !box.isConnected) return; V = api.V = scene(K, F.querySelector('.layer'), { list, P, now, st, tv: c.tv, ev, fin: (p) => (p.me && B ? !!B.out : !!(rec(p.id) && rec(p.id).f)) }); }).catch((e) => { console.warn('[khabsa] 3d', e && e.message); dead = true; if (live) F.insertAdjacentHTML('beforeend', '<p class="srno">ما قدرنا نفتح المشهد، والجاية دورك</p>'); });
    const left = P.F[0].at - now(); if (left > 400 && ok3) { const d = document.createElement('div'); d.className = 'intro'; d.style.animationDuration = '1.5s'; d.innerHTML = `<b>واحة الأحساء</b><span>${mine ? 'كل قطعة ارمها لجهتها' : 'مين أسرع فرّاز؟'}</span>`; F.append(d); setTimeout(() => d.remove(), left); }
    if (mine) c.onTimeout(() => { if (told) return; if (!ok3) return finish({ o: 0, n: 0, t: 99999, d: 0 }); step(B, P, TIME); finish(B.out || final(B)); });
    const api = cur = { B, P, now, hit, V: null, stop() { if (!live) return; live = false; cancelAnimationFrame(raf); removeEventListener('keydown', kd); Object.values(outT).forEach(clearTimeout); if (V) V.stop(); if (cur === api) cur = null; } };
    raf = requestAnimationFrame(frame); if (mine) hud();
  }

  // الآلي: يقرر لكل قطعة متى يرميها ولأي جهة، ويتلخبط بعد تغيّر القاعدة
  function bot(c, id, m, late) {
    if (m.f) return; const P = plan(c.s), t = c.now() - c.s.t0, x = c.a && c.a[id];
    if (!m.B) { const o = x && x.m, sk = Core.rng(id + c.s.seed + c.s.k)(); m.B = sorter(o || {}); if (o) while (m.B.i < P.I.length && P.I[m.B.i].T + LATE < t) m.B.i++; let k = -1, z = 0;
      m.D = P.I.map((y) => { if (y.f !== k) { k = y.f; z = 0; } z++; const bad = (z <= 3 && y.f ? .2 : .1) + (y.f === 2 ? .04 : 0) - sk * .05, r = Math.random(); return { at: y.T - cap(y.V * (.12 + sk * .22 + Math.random() * .22), 90, y.V * .66), d: r < bad ? (y.d + 1 + (Math.random() * (P.F[y.f].cats.length - 1) | 0)) % P.F[y.f].cats.length : r > .975 ? MISS : y.d }; }); }
    const B = m.B, i0 = B.i; while (!B.out && B.i < P.I.length) { const d = m.D[B.i], y = P.I[B.i]; if (d.d !== MISS && d.at <= t && y.T + LATE > d.at) { const at = Math.max(d.at, B.last || 0, y.T - y.V * (1 - SEE) + 1); if (at > t) break; if (at < B.u) { if (y.T + LATE > t) { if (B.u > t) break; act(B, P, B.u + 1, d.d); B.last = B.u + 160; continue; } } else { act(B, P, at, d.d); B.last = at + 160; continue; } } if (y.T + LATE <= t) { step(B, P, y.T + LATE); continue; } break; }
    if (late && !B.out) { step(B, P, TIME); B.out = B.out || final(B); }
    if (B.out) { m.f = 1; return c.put(id, 'f', B.out); }
    if (B.i !== i0) m.dirty = 1; if (m.dirty && c.live(id, { i: B.i, s: B.s, w: B.w, u: B.u, q: B.q, d: B.d, g: B.g })) m.dirty = 0;
  }

  const errsN = (n) => (n === 0 ? 'بلا غلطة' : n === 1 ? 'غلطة وحدة' : n === 2 ? 'غلطتين' : n <= 10 ? `${n} غلطات` : `${n} غلطة`), ptsN = (n) => (n === 0 ? 'صفر' : n === 1 ? 'نقطة' : n === 2 ? 'نقطتين' : n <= 10 ? `${n} نقاط` : `${n} نقطة`);
  const UI = {
    get cur() { return cur; }, stop() { if (cur) cur.stop(); }, play, bot, update() {},
    html(c) { style(); const me = plays(c); return `<div class="srt ${me ? '' : 'w'}"><div id="fld">${fieldHTML}</div>${me ? '<div class="srp" role="group" aria-label="جهات الفرز"></div>' : c.tv ? '' : '<p class="c">تفرّج عليهم، ودورك الجولة الجاية</p>'}</div>`; },
    show(c) {
      const R = c.s.res, o = R.ord.split(',').filter((i) => c.p[i]), top = o[0], any = R.ok[top], me = c.me && R.ok[c.me] !== undefined, pos = o.indexOf(c.me), h = Core.rng(c.s.k + 'v')(), pk = (a) => a[Math.floor(h * a.length)], f = (i) => c.a && c.a[i] && c.a[i].f;
      const t = !any ? 'السير غلبكم كلكم!' : me && pos === 0 ? pk(['أسرع فرّاز في الواحة!', 'كفو! يدك ما تغلط', 'المصنع مصنعك!']) : me && pos === o.length - 1 && o.length > 2 ? pk(['لخبطت الواحة كلها!', 'راسك صار مخزن', 'السير يسلّم عليك']) : `${c.nm(top)} أسرع فرّاز!`;
      const lose = o.length > 2 || !any ? o[o.length - 1] : null, sub = (i) => `${ptsN(R.n[i])}${f(i) ? `، ${errsN(f(i).d)}` : ''}`;
      return `<h1>${t}</h1><div class="res" style="--n:${o.length}">${o.map((i, n) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - n) * .28}s"><div class="${i === lose ? 'boxed' : n === 0 && any ? 'fly' : ''}">${Cast.svg(c.p[i].av, i === lose ? 'dizzy' : n === 0 ? 'happy' : R.ok[i] ? 'wink' : 'idle', i !== lose)}${i === lose ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)}<small>${sub(i)}</small></span>${R.done ? `<span class="pt">+${R.gain[i] || 0}</span>` : ''}</div>`).join('')}</div>`;
    }
  };

  /* ---------- الشرح: سير حقيقي ويد ترمي ---------- */
  const STEPS = ['شف اللوحة وارمها', 'الغلط يطيح على راسك!', 'والقاعدة تتغيّر'];
  function demo(root, av, wait, av2 = '61') {
    style(); if (cur) cur.stop();
    root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm">${fieldHTML}</div>`;
    const F = root.querySelector('.field'), z = performance.now(), now = () => performance.now() - z, it = (T, f, d, k, c = '') => ({ T, V: 2100, f, d, k, c }), P = { F: [{ at: -5000, by: 'kind', cats: ['date', 'stone'], V: 2100 }, { at: 5500, by: 'col', cats: ['red', 'blue'], V: 2100 }], I: [it(1700, 0, 0, 'date'), it(2600, 0, 1, 'stone'), it(3600, 0, 0, 'date'), it(7500, 1, 1, 'box', 'blue'), it(8300, 1, 0, 'jar', 'red'), it(9100, 1, 1, 'jar', 'blue')] };
    const B = sorter(), E2 = sorter(); let live = true, V = null; F.insertAdjacentHTML('beforeend', `<div class="srp">${padInner(P.F[0].cats, 'div')}</div><div class="hand" style="left:52%;top:88%;z-index:4;transition:left .2s steps(5),top .12s steps(3)">${HAND}</div>`); const pad = F.querySelector('.srp'), hand = F.querySelector('.hand');
    const st = (k) => { const h = root.querySelector('#dt'); if (!h) return; h.textContent = STEPS[k]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= k)); };
    const drop = (b, d) => (P.I[b.i] ? act(b, P, Math.max(now(), P.I[b.i].T - 1300), d) : null);
    const tap = (ms, d) => { wait(ms - 260, () => { hand.style.left = (d === RIGHT ? 76 : 27) + '%'; hand.style.top = '90%'; }); wait(ms, () => { if (!live) return; const b = pad.querySelector(`[data-d="${d}"]`), r = drop(B, d); hand.style.top = '86%'; b.classList.add('hit', r && r.g ? 'good' : 'bad'); Snd.play(r && r.g ? 'card' : 'stick', .7); wait(ms + 260, () => b.classList.remove('hit', 'good', 'bad')); }); };
    tap(1250, RIGHT); tap(2150, LEFT); wait(2750, () => st(1)); tap(3200, LEFT); wait(5500, () => { if (!live) return; st(2); pad.innerHTML = padInner(P.F[1].cats, 'div'); pad.classList.add('new'); announce(F, P.F[1], 1, 1100); Snd.play('lid', .8); }); tap(7050, LEFT); tap(7850, RIGHT); tap(8650, LEFT);
    [[1400, RIGHT], [2350, LEFT], [3350, RIGHT], [7250, LEFT], [8050, RIGHT]].forEach(([ms, d]) => wait(ms, () => drop(E2, d)));
    const iv = setInterval(() => { if (!F.isConnected) api.stop(); }, 300), api = cur = { stop() { if (!live) return; live = false; clearInterval(iv); if (V) V.stop(); if (cur === api) cur = null; } };
    if (W3.ok()) Rkn.go('half', root).then((K) => { if (!live || !F.isConnected) return; V = scene(K, F.querySelector('.layer'), { list: [{ id: 'd', me: true, av, name: '' }, { id: 'e', av: av2, name: '' }], P, now, demo: true, low: 2.6, st: (p) => { const b = p.me ? B : E2; return { i: b.i, u: 0, run: b.run, res: (i) => b.res[i] || { d: P.I[i].d, g: 1 } }; }, ev: (k, d) => { if (k === 'hit' && d.p.me) { Snd.play('thud', .8); pops(V ? V.at('d', 4) : [50, 50], 'على راسك!', 'red', 1300); } } }); }).catch(() => {});
    else F.insertAdjacentHTML('afterbegin', '<p class="srno">ارم كل قطعة للجهة اللي عليها رسمتها</p>');
    const pops = popper(F); return api;
  }

  Core.reg({ id: 'sort', lead: true, vs: { tip: 'نقاط الفريق كلها تنجمع، وغلطتك تنقص منهم. ركّزوا أهم من السرعة', unit: 'نقطة', score: (s, a) => Core.sum(s, (i) => { const x = (a && a[i]) || {}, m = x.m; return x.f ? x.f.n : m ? Math.max(0, m.s - m.w) : 0; }) }, name: 'خط الفرز', time: TIME, STEPS, plan, sorter, act, step, prog, phase, rank, demo, ui: UI, START, SEE, LATE, BURY,
    RULES: ['السير يجيب لك القطع، وكل قطعة ارمها للجهة اللي عليها لوحتها', 'القاعدة تتغيّر مرتين: مرة بالنوع ومرة باللون أو الشكل، وآخرها ثلاث جهات', 'الغلط أو التأخير يطيح على راسك وينقص نقطة، وثلاث ورا بعض تطمرك ثانية ونص', 'الأكثر نقاطًا يفوز، وعند التساوي الأقل غلطًا ثم الأسرع'],
    done: (x) => !!(x && x.f), badge: (x) => (x && x.f ? x.f.n : x && x.m ? Math.max(0, x.m.s - x.m.w) : '') });
})();
