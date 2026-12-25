/* =========================================================
   خبصة | لا يشوفك
   سفرة في حارة من جدة التاريخية، وفوقها روشن فيه قط زعلان. اضغط مطوّلًا وكُل، وإذا طلّ القط ارفع إصبعك وتجمّد.
   مواعيد القط كلها محسوبة من بذرة الجولة. كل جهاز يحكم على لاعبه فقط، ولا نرسل إلا تقدّمه.
   m = { p المأكول من ألف, e يأكل الآن, u متى يفك تجمّده (مث من بداية الجولة), c كم مرة شافه }
   ========================================================= */
(() => {
  'use strict';
  const TIME = 30000, START = 2400, GRACE = 180, TAIL = 130, LOCK = 2000, BACK = .12, GOOD = 18600;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cap = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (a) => a[Math.random() * a.length | 0], ease = (u) => 1 - Math.pow(1 - cap(u, 0, 1), 3);
  const SAY = { got: ['شافك القط!', 'مسكك متلبّس!', 'فمك مليان!'], done: ['خلّصت صحنك!', 'بالعااافية!', 'كفو يا ذيب!'] };

  /* ---------- مواعيد القط: دالة صافية من البذرة ----------
     كل موعد { a بداية الصرير, b يطلّ, c يقفل, f مجرد خدعة } */
  const memo = {};
  const rate = (h) => .8 + .5 * Math.min(1, h / 1200);         // اللقمة تسرع كلما طوّلت
  function cook(E) { // حجم الصحن: ما يأكله لاعب ممتاز حتى GOOD، فتكون كل بذرة بنفس الصعوبة
    let n = 0, h = 0; for (let t = START + 300; t < GOOD; t += 10) { const x = E.find((q) => !q.f && t >= q.b - 60 && t < q.c + 220); if (x) { h = 0; continue; } h += 10; n += rate(h) * 10; } return n;
  }
  function plan(s) {
    const key = s.seed + '|' + s.k; if (memo.key === key) return memo.P;
    const r = Core.rng(s.seed + s.k + 'sneak'), E = []; let t = START + 1700 + r() * 500, i = 0, was = false;
    while (t < TIME - 900) {
      const f = i > 0 && !was && r() < .27, tell = i === 0 ? 900 : 880 - r() * 380, look = f ? 420 : 950 + r() * 850, b = t + tell, c = b + look;
      E.push({ a: Math.round(t), b: Math.round(b), c: Math.round(c), f }); was = f; i++;
      t = c + (r() < .22 && i > 2 ? 800 + r() * 250 : 1250 + r() * 1900);
    }
    memo.key = key; return (memo.P = { E, need: cook(E) });
  }
  const evAt = (P, t) => P.E.find((q) => t >= q.a && t < q.c + 260);
  const seen = (P, t) => P.E.find((q) => !q.f && t >= q.b + GRACE && t < q.c - TAIL);

  /* ---------- الآكل: لي وللآليين ---------- */
  const eater = (o = {}) => ({ t: o.t || 0, p: o.p || 0, h: 0, hold: false, u: o.u || 0, c: o.c || 0, free: 0, out: null, ev: null });
  function step(B, P, to, want) { // want(t) اختياري: قرار الآلي في كل لحظة
    while (B.t < to && !B.out) {
      const d = Math.min(16, to - B.t), t = B.t; B.t += d; if (t < START || t >= TIME) continue; if (want) B.hold = want(t);
      if (t < B.u) { B.h = 0; const q = seen(P, B.u); if (q) B.free = q.c; continue; }
      if (!B.hold) { B.h = 0; continue; }
      if (seen(P, t)) { if (t < B.free) { B.h = 0; continue; } B.c++; B.u = Math.round(t + LOCK); B.p = Math.max(0, B.p - BACK); B.h = 0; B.hold = false; B.ev = 'got'; continue; } // لازم يرفع ويضغط من جديد
      B.h += d; B.p += rate(B.h) * d / P.need;
      if (B.p >= 1) { B.p = 1; B.out = { o: 1, n: 1000, t: Math.round(cap(B.t, 0, 99999)), d: B.c }; }
    }
  }
  const last = (B) => ({ o: 0, n: cap(Math.floor(B.p * 1000), 0, 999), t: TIME, d: B.c });

  /* ---------- الترتيب ---------- */
  function rank(s, a) {
    const act = Core.actOf(s), v = {};
    act.forEach((id) => { const x = a && a[id], f = x && x.f, m = x && x.m; v[id] = f ? { o: f.o ? 1 : 0, n: f.n, t: f.t, d: f.d } : { o: 0, n: m ? cap(Math.floor(m.p), 0, 999) : 0, t: TIME, d: m ? m.c || 0 : 0 }; });
    const cmp = (x, y) => v[y].o - v[x].o || (v[x].o ? v[x].t - v[y].t : v[y].n - v[x].n) || v[x].d - v[y].d, ord = act.slice().sort((x, y) => cmp(x, y) || (x < y ? -1 : 1)), pl = {}, half = Math.ceil(act.length / 2);
    ord.forEach((id, i) => { pl[id] = i && cmp(ord[i - 1], id) === 0 ? pl[ord[i - 1]] : i; });
    // الناجح: من خلّص صحنه، ومعه النصف الأعلى ممن أكلوا فعلًا
    return { ord, place: pl, ok: Object.fromEntries(act.map((id) => [id, v[id].o || (pl[id] < half && v[id].n > 0) ? 1 : 0])), n: Object.fromEntries(act.map((id) => [id, v[id].n])) };
  }

  /* ---------- الواجهة ---------- */
  const css = `
.snk{width:100%;display:flex;flex-direction:column;align-items:center;gap:10px}
.snk #fld{width:min(100vw,480px);height:clamp(170px,calc(100dvh - 330px),580px)}
.snk.w #fld{height:clamp(200px,calc(100dvh - 280px),600px)}
#fld>.field.sk{aspect-ratio:auto;height:100%;cursor:pointer;container-type:size;background:#A9E2F4}
#fld.dm>.field.sk{aspect-ratio:3/4;height:auto}
.sk .rim{position:absolute;inset:0;pointer-events:none;border:0 solid var(--yel)}.sk[data-s=tell] .rim{border-width:6px}.sk[data-s=look] .rim{border-width:9px;border-color:var(--red)}
.sk .say{font-size:clamp(22px,7cqw,38px)}.sk .say.mini{font-size:18px}
.skc{position:absolute;top:8px;left:50%;transform:translateX(-50%) rotate(-1.5deg);white-space:nowrap;border:3px solid var(--ink);background:var(--cream);color:var(--ink);padding:0 14px 4px;font:400 clamp(20px,6.2cqw,34px)/1.3 Lalezar,Tahoma,sans-serif;pointer-events:none;z-index:2}
.sk[data-s=tell] .skc{background:var(--yel);animation:skw .16s steps(2) infinite}.sk[data-s=look] .skc{background:#F0705A;animation:skp .26s steps(5)}
.skb{position:relative;width:100%;height:92px;border:4px solid var(--ink);background:var(--yel);color:var(--ink);box-shadow:4px 6px 0 var(--sh);font:400 34px/1.1 Lalezar,Tahoma,sans-serif;padding:0 14px 16px;overflow:hidden;touch-action:none}
.skb u{position:absolute;inset:auto 0 0;height:16px;border-top:3px solid var(--ink);background:var(--cream);text-decoration:none}.skb u i{display:block;height:100%;background:var(--grn);transform-origin:100% 50%;transform:scaleX(var(--p,0))}
.skb.dn{transform:translate(3px,5px);box-shadow:1px 1px 0 var(--sh);background:#FFE08A}
.skb[data-s=tell]{background:#F6A33B}.skb[data-s=look]{background:#F0705A}.skb[data-s=got]{background:#B9C4C9}.skb[data-s=done]{background:#8AD867}.skb[data-s=wait]{background:#CFC5AE}
.sk .skb{position:absolute;left:15%;width:70%;bottom:3cqh;height:15cqh;font-size:8cqw;padding-bottom:3cqh;pointer-events:none;box-shadow:none;display:grid;place-items:center}.sk .skb u{height:2.6cqh}
.skno{position:absolute;inset:0;margin:0;display:grid;place-items:center;padding:24px;text-align:center;font-size:20px;color:var(--ink);background:#A9E2F4}
@keyframes skw{50%{transform:translateX(-50%) rotate(2deg)}}
@keyframes skp{0%{transform:translateX(-50%) scale(1.6) rotate(5deg)}}
@media (max-height:660px){.snk{gap:9px}.snk #fld{height:clamp(150px,calc(100dvh - 282px),580px)}.snk.w #fld{height:clamp(180px,calc(100dvh - 240px),560px)}.snk>.skb{height:84px;font-size:32px}}
@media (min-width:700px) and (min-height:900px){body:not(.tv) .snk #fld{height:clamp(170px,calc(100dvh/1.35 - 330px),580px)}body:not(.tv) .snk.w #fld{height:clamp(200px,calc(100dvh/1.35 - 280px),600px)}}
body.tv .snk #fld{width:min(calc(100dvh - 46px),760px);height:calc(100dvh - 46px)}`;
  const style = () => { if (document.getElementById('sneak-css')) return; const e = document.createElement('style'); e.id = 'sneak-css'; e.textContent = css; document.head.append(e); };
  const fieldHTML = '<div class="field sk"><div class="layer"></div><div class="rim"></div><div class="skc" role="status">استعد!</div><div class="pops"></div></div>';
  const btnHTML = (tag = 'button') => `<${tag} ${tag === 'button' ? 'type="button"' : ''} class="skb" data-s="wait"><span>استعد</span><u><i></i></u></${tag}>`;
  const HAND = '<svg viewBox="0 0 60 70"><path d="M22 34V11c0-7 11-7 11 0v19l17 5c5 2 7 6 6 11l-4 20H22L7 45c-3-6 4-10 8-6z" fill="#FFF6E3" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>';

  /* ---------- قطع اللعبة ---------- */
  const WOOD = '#9A5F34', TEAL = '#3E9C93', FUR = '#E8984A', FUR2 = '#B5652A';
  function catOf(K, E) {
    const { T, C, at, box, ball, group, flat } = K, disc = (r, c, z, s = 24) => { const m = new T.Mesh(new T.CircleGeometry(r, s), flat(c)); m.position.z = z; return m; };
    const b = new T.Group(); b.add(at(box(1.9, 1.35, 1, FUR), 0, 0, 0)); [-1, 1].forEach((s) => { const e = E.extrude([[-.32, 0], [.32, 0], [s * .12, .56]], .3, FUR); b.add(at(e, s * .62, .66, 0)); b.add(at(E.tri(.3, .3, '#F2B8A0'), s * .64, .7, .27)); });
    [-.32, 0, .32].forEach((x, i) => b.add(at(box(.13, i === 1 ? .42 : .3, .03, FUR2, 0), x, .5, .515))); [-1, 1].forEach((s) => [0, 1].forEach((k) => b.add(at(box(.3, .1, .03, FUR2, 0), s * .8, -.08 - k * .2, .515)))); b.add(at(box(.62, .34, .14, C.cream, .04), 0, -.36, .56)); b.add(at(box(.2, .13, .06, '#F08A8A', .03), 0, -.2, .66)); b.add(at(box(.34, .05, .03, C.ink, 0), 0, -.42, .645)); [-1, 1].forEach((s) => [0, 1].forEach((k) => { const w = box(.6, .035, .02, C.ink, 0); w.rotation.z = s * (k ? -.16 : .1); b.add(at(w, s * 1.05, -.28 - k * .14, .56)); }));
    [-1, 1].forEach((s) => b.add(at(box(.42, .34, .5, C.cream), s * .66, -.86, .55)));
    const g = group(K.bake(b)), eye = [-1, 1].map((s) => { const e = group(disc(.31, C.ink, 0), disc(.25, '#FFF', .012), at(disc(.12, C.ink, .024), 0, 0, .024)); at(e, s * .42, .1, .53); g.add(e); return e; }), brow = [-1, 1].map((s) => { const e = box(.62, .15, .1, C.ink, 0); at(e, s * .42, .42, .6); e.rotation.z = s * .34; g.add(e); return e; });
    g.look = (x, y, sq) => { eye.forEach((e) => { e.children[2].position.set(x * .11, y * .11, .024); e.scale.y = sq; }); brow.forEach((e, i) => { e.position.y = .1 + .33 * sq; e.rotation.z = (i ? 1 : -1) * (.2 + .24 * sq); }); }; return g;
  }
  // بيت القط: الروشن الكبير يفتح ويقفل
  function catHouse(K, E) {
    const { T, C, at, box, group } = K, P = E.P, g = new T.Group(), s = new T.Group();
    s.add(at(box(5.4, 9.4, 3, P.plas), 0, 4.7, -1.5)); s.add(at(box(5.8, .3, 3.3, P.plas), 0, 9.5, -1.5)); [-2, -1, 0, 1, 2].forEach((x) => s.add(at(box(.5, .5, .4, P.plas), x * 1.15, 9.9, 0)));
    // الدور الأرضي: باب بعقد وشباكان
    s.add(at(box(1.3, 2, .14, TEAL), 0, 1, .06)); s.add(at(box(.08, 1.9, .04, P.wood2, 0), 0, .95, .15)); s.add(at(E.dot(.62, C.cream), 0, 2.08, .09)); s.add(at(E.dot(.44, TEAL), 0, 2.08, .1)); [-1.8, 1.8].forEach((x) => { s.add(at(box(.9, 1.2, .16, P.wood, .06), x, 1.7, .05)); for (let i = 0; i < 4; i++) s.add(at(box(.76, .07, .04, P.wood2, 0), x, 1.3 + i * .26, .15)); });
    // الروشن
    const y = 5.7; s.add(at(box(3.9, .34, 1.3, P.wood2), 0, y - 1.4, .5)); s.add(at(box(3.5, .9, 1, WOOD), 0, y - 1.95, .35)); for (let i = -3; i <= 3; i++) s.add(at(box(.1, .66, .03, P.wood2, 0), i * .46, y - 1.95, .87)); [-1.3, 1.3].forEach((x) => s.add(at(box(.3, .5, .7, P.wood2, .05), x, y - 2.6, .25)));
    [-1.62, 1.62].forEach((x) => s.add(at(box(.36, 2.6, .95, WOOD), x, y, .3))); s.add(at(box(3.6, .36, .95, WOOD), 0, y + 1.32, .3)); s.add(at(box(4.2, .22, 1.5, P.wood2), 0, y + 1.62, .5)); for (let i = 0; i < 4; i++) { const e = E.extrude([[-.42, 0], [.42, 0], [.42, -.2], [0, -.5], [-.42, -.2]], .08, WOOD, .05); s.add(at(e, (i - 1.5) * 1, y + 1.52, 1.22)); }
    const hole = new T.Mesh(new T.PlaneGeometry(2.9, 2.4), K.flat('#1C120C')); at(hole, 0, y, .06); s.add(hole); g.add(K.bake(s));
    const leaf = [-1, 1].map((q) => { const p = new T.Group(), l = new T.Group(); l.add(box(1.4, 2.24, .1, TEAL, .05)); [-.3, .3].forEach((a) => [-.62, .06, .72].forEach((b) => { l.add(at(box(.46, .5, .13, P.wood2, 0), a, b, 0)); l.add(at(box(.36, .07, .16, TEAL, 0), a, b, 0)); l.add(at(box(.07, .42, .16, TEAL, 0), a, b, 0)); })); const k = K.bake(l); k.position.x = -q * .71; p.add(k); at(p, q * 1.44, y - .02, .74); g.add(p); return p; });
    const cat = catOf(K, E); g.add(cat); const tail = [...Array(5)].map((_, i) => { const p = new T.Group(); p.add(at(box(.26, .42, .26, i % 2 ? FUR2 : FUR, .05), 0, -.2, 0)); return p; }); tail.forEach((p, i) => { if (i) { p.position.y = -.4; tail[i - 1].add(p); } }); at(tail[0], 1.15, y - 1.5, 1.24); g.add(tail[0]);
    // o فتحة الدرفتين 0..1، k خروج القط 0..1
    g.pose = (t, o, k, sh, lk) => { leaf.forEach((p, i) => { p.rotation.y = (i ? 1 : -1) * o * 2.35 + (sh ? Math.sin(t * 46 + i * 2) * .07 * sh : 0); }); cat.visible = o > .04; cat.position.set(0, y - .3 - (1 - k) * .5 + k * .12, .1 + k * 1.5); cat.scale.setScalar(.86 + k * .5); cat.rotation.set(.16 * k, lk * .3, 0); tail.forEach((p, i) => { p.rotation.z = sh || o > .1 ? (i ? 0 : .1) : Math.sin(t * 2.2 - i * .7) * .22; }); };
    g.eyeY = y; g.cat = cat; return g;
  }
  function trayOf(K, E, me) {
    const { T, at, box, ball, cyl, group } = K, g = new T.Group(), dish = K.bake(group(at(cyl(1.02, .9, .14, me ? '#F7D774' : '#DDE4E6', 26), 0, .1), at(cyl(.88, .88, .02, me ? '#FBE8AE' : '#F3F7F8', 26, 0), 0, .185))); g.add(dish);
    const rice = ball(.74, '#FFF1C9', .06), rg = group(rice); rg.position.y = .17; g.add(rg); const top = new T.Group(); top.add(K.bake(group(...[...Array(9)].map((_, i) => { const a = i * 2.4, q = .18 + (i % 4) * .13, m = box(.12, .05, .06, i % 3 ? '#F2A33A' : '#B9642C', 0); m.rotation.y = a; return at(m, Math.cos(a) * q, Math.sqrt(Math.max(0, .548 - q * q)) * .62, Math.sin(a) * q); })))); rg.add(top);
    const sam = () => { const q = E.extrude([[-.27, 0], [.27, 0], [0, .4]], .2, '#E2A445', .05); q.rotation.x = -.5; return K.bake(group(q)); }, date = () => { const q = ball(.17, '#8A4B25', .045); q.scale.set(1, .8, 1.35); q.position.y = .12; return K.bake(group(q)); }, tom = () => K.bake(group(at(ball(.16, '#E8593F', .045), 0, .13, 0), at(cyl(.05, .05, .06, '#3D9A44', 6, 0), 0, .3, 0)));
    const it = [...Array(10)].map((_, i) => { const a = i / 10 * 6.283 + .3, m = [sam, date, tom, sam, date][i % 5](); at(m, Math.cos(a) * .72, .17, Math.sin(a) * .72, -a + 1.57); g.add(m); return m; }), ord = [2, 7, 0, 5, 9, 4, 1, 6, 3, 8];
    g.set = (p) => { ord.forEach((k, i) => { it[k].visible = p < (i + .8) / 10.4; }); const s = Math.pow(cap(1 - p, 0, 1), .45); rg.visible = p < .985; rg.scale.set(.25 + .75 * s, Math.max(.05, s * .72 + .02), .25 + .75 * s); }; g.set(0); return g;
  }

  /* ---------- المشهد ----------
     o: { list: [{id, me, av, name}], P, now() مث, st(p, t) → {p, e, got, done}, tv, demo, ev(نوع, بيانات) } */
  const LW = 2.32, UP = .32;   // عرض المجلس، وارتفاع الجالس على المخدة
  function scene(K, host, o) {
    const E = Land(K), { T, C, at, box, group } = K, th = E.themes.jeddah, n = o.list.length, S = K.stage(host, { theme: th, fov: 33, reach: 15 }), two = n > 4, nf = two ? Math.ceil(n / 2) : n, fix = new T.Group(), put = (g, x, y, z, ry = 0, s = 1) => { at(g, x, y, z, ry); if (s !== 1) g.scale.setScalar(s); fix.add(g); return g; };
    S.scene.fog.near = 60; S.scene.fog.far = 130;
    // أنا في وسط الصف الأمامي، والبقية حولي
    const L = o.list.slice(), mi = L.findIndex((p) => p.me); if (mi >= 0) { const m = L.splice(mi, 1)[0]; L.splice(Math.floor(nf / 2), 0, m); }
    const HZ = two ? -10.6 : -7.4, ZB = -4.7, YB = 1.15, half = nf * LW / 2, W2 = Math.max(half + .5, 3.6);
    const spot = (i) => (i < nf ? [(i - (nf - 1) / 2) * LW, 0, 0] : [((i - nf) - (n - nf - 1) / 2) * LW, YB, ZB]);
    // أرض الحارة: بلاط حجري
    const pave = K.canvasTex(512, 512, (x) => { x.fillStyle = '#E9DABB'; x.fillRect(0, 0, 512, 512); const r = Core.rng('pave'); for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { x.fillStyle = ['#EFE3C8', '#E3D2AE', '#EADCBE', '#E6D6B6'][r() * 4 | 0]; x.fillRect(i * 128 + (j % 2) * 64 + 3, j * 64 + 3, 122, 58); } }); pave.wrapS = pave.wrapT = T.RepeatWrapping; pave.repeat.set(5, 5);
    const fl = new T.Mesh(new T.PlaneGeometry(42, 40), new T.MeshToonMaterial({ map: pave, gradientMap: K.mat('#fff').gradientMap })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, .015, 5); fl.receiveShadow = true; S.add(fl);
    // البحر في آخر الحارة وسنبوك
    const sea = new T.Mesh(new T.PlaneGeometry(200, 90), K.wet(new T.MeshBasicMaterial({ color: '#3FB3D6' }))); sea.rotation.x = -Math.PI / 2; sea.position.set(0, .03, HZ - 54); S.add(sea); for (let i = 0; i < 9; i++) put(box(3 + i % 3 * 1.6, .03, .22, '#BFE9FA', 0), (i * 7.3 % 40) - 20, .05, HZ - 12 - i * 3.2); put(box(60, .5, .7, '#CDBB95'), 0, .1, HZ - 9.2);
    const boat = K.bake(E.sambuk(1.75)); boat.position.set(-7.4, -.1, HZ - 15); boat.rotation.y = .25; S.add(boat); const boat2 = K.bake(E.sambuk(1.2)); boat2.position.set(8.6, -.1, HZ - 22); boat2.rotation.y = Math.PI - .2; S.add(boat2);
    // البيوت
    const house = catHouse(K, E); house.position.set(0, 0, HZ); S.add(house);
    put(E.jeddahHouse(4, 8.6, 3, WOOD), -8.5, 0, HZ - .2, .16); put(E.jeddahHouse(4, 7.2, 3, TEAL, '#FBE3C2'), 8.6, 0, HZ - .4, -.16);
    [[-11.6, 9.4, HZ + 5.4, 1.1, '#5C8FB0', '#FFF3DC'], [11.8, 10, HZ + 5.2, -1.1, WOOD, '#FFF3DC']].forEach(([x, h, z, r, c, b]) => put(E.jeddahHouse(4.4, h, 3, c, b), x, 0, z, r)); put(E.jeddahHouse(3, 6.4, 2.6, '#C2574A', '#F8EAD0'), 14.6, 0, HZ - 6, -.3); put(E.jeddahHouse(3, 5.6, 2.6, TEAL), -15, 0, HZ - 6, .3);
    // حبل فوانيس بين البيوت
    [-1, 1].forEach((s) => { for (let i = 0; i <= 6; i++) { const u = i / 6, x = s * (2.9 + u * 4.6), y = 8 - Math.sin(u * Math.PI) * 1.2 + u * .1, z = HZ + .9 + u * .5; if (i < 6) { const k = box(.82, .05, .05, C.ink, 0); k.rotation.z = s * -Math.cos(u * Math.PI + .26) * .62; put(k, x + s * .38, y - Math.cos(u * Math.PI + .26) * .3, z); } if (i % 2) { put(box(.34, .42, .34, i === 3 ? '#F2A33A' : C.yel, .05), x, y - .38, z); put(K.cone(.27, .2, E.P.wood2, 4, .03), x, y - .06, z); } } });
    [-1, 1].forEach((s) => { put(E.lantern(3), s * (W2 + 1.5), 0, -2.4); put(E.barrel(), s * (W2 + 1.6), 0, HZ + 2.2); put(E.barrel(WOOD), s * (W2 + 2.5), 0, HZ + 2.7); }); put(E.basket('#E8593F'), -(W2 + .4), 0, HZ + 2.6, 0, 1.1); put(E.basket('#F2C94C'), W2 + .3, 0, HZ + 2.3, 0, 1.1); put(E.palm(5), -5.1, 0, HZ - 3.4); put(E.palm(4.2), 5.3, 0, HZ - 4.4);
    // السفرة والمخدات
    const sheet = (w) => K.canvasTex(1024, 256, (x) => { x.fillStyle = C.cream; x.fillRect(0, 0, 1024, 256); x.fillStyle = '#E8593F'; x.fillRect(0, 0, 1024, 26); x.fillRect(0, 230, 1024, 26); const k = Math.round(w * 2.2), q = 1024 / k; for (let i = 0; i < k; i++) { x.fillStyle = i % 2 ? '#3E9C93' : '#F7C94B'; [44, 212].forEach((y) => { x.beginPath(); x.moveTo(i * q + q / 2, y - 14); x.lineTo(i * q + q - 3, y); x.lineTo(i * q + q / 2, y + 14); x.lineTo(i * q + 3, y); x.fill(); }); } x.fillStyle = '#F3DFB8'; for (let i = 0; i < k; i += 2) x.fillRect(i * q, 66, q, 124); });
    const row = (y, z, w) => { const b = box(w, .06, 2.7, C.cream, .06); put(b, 0, y + .04, z + 1.85); const m = new T.Mesh(new T.PlaneGeometry(w, 2.7), new T.MeshToonMaterial({ map: sheet(w), gradientMap: K.mat('#fff').gradientMap })); m.rotation.x = -Math.PI / 2; m.position.set(0, y + .078, z + 1.85); m.receiveShadow = true; S.add(m); };
    row(0, 0, nf * LW + .5); if (two) { put(box((n - nf) * LW + 2.2, YB, 5.4, '#E3CFA6'), 0, YB / 2, ZB + .7); put(box((n - nf) * LW + 2.2, .12, .1, '#C9B082', 0), 0, YB * .5, ZB + 3.43); row(YB, ZB, (n - nf) * LW + .5); }
    const CC = ['#C8473A', '#3E7F9C', '#8C5BA8', '#4F9B47'], beans = L.map((p, i) => { const [x, y, z] = spot(i); put(box(1.85, .5, 1.5, p.me ? C.yel : CC[i % 4]), x, y + .27, z - .1); put(box(1.85, .08, .1, C.cream, 0), x, y + .27, z + .7); return [x, y, z]; });
    S.add(K.bake(fix));
    // نظرة القط: ضوء يفرش خلف الجالسين وعلى الأرض حولهم، فلا يغطي وجوههم
    const zb = two ? ZB - 1.3 : -1.25, bw = half + 1.2, bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute([-.5, house.eyeY - .5, HZ + 1.3, .5, house.eyeY - .5, HZ + 1.3, bw, .06, zb, -bw, .06, zb, bw + .7, .06, 4.2, -bw - .7, .06, 4.2], 3)); bg.setIndex([0, 3, 2, 0, 2, 1, 3, 5, 4, 3, 4, 2]);
    const beam = new T.Mesh(bg, new T.MeshBasicMaterial({ color: '#FFE66B', transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, fog: false })); S.add(beam);

    /* اللاعبون */
    const V = L.map((p, i) => {
      const [x, y, z] = beans[i], h = K.hero(p.av), g = new T.Group(), up = h.children[0], F = up.children[1], fs = F.geometry.parameters.height, col = Cast.isAba(p.av) ? Cast.ABA : Cast.COL[+p.av[1]]; g.add(h); g.position.set(x, y + UP, z); S.add(g); const big = p.me ? 1.06 : 1; g.scale.setScalar(big);
      const ck = [-1, 1].map((s) => { const b = K.ball(.21 * fs, col, .055), k = group(b); k.position.set(s * .4 * fs, F.position.y - .16 * fs, F.position.z - .02); up.add(k); k.scale.setScalar(.01); return k; });
      const toon = []; up.children[0].traverse((m) => { if (m.isMesh && m.material.isMeshToonMaterial) toon.push([m, m.material]); }); ck.forEach((k) => k.traverse((m) => { if (m.isMesh && m.material.isMeshToonMaterial) toon.push([m, m.material]); }));
      const tray = trayOf(K, E, p.me); tray.position.set(x, y + .08, z + 2.05); S.add(tray); const bite = K.bake(group(K.ball(.17, '#E2A445', .05))); S.add(bite);
      const nm = String(p.name || ''), tag = p.me ? K.label('أنت', { bg: C.yel, h: .74, top: true }) : nm ? K.label(nm.length > 10 ? nm.slice(0, 9) + '..' : nm, { h: two ? .66 : .7, top: true }) : null; if (tag) { const m = LW * .96; if (tag.scale.x > m) tag.scale.multiplyScalar(m / tag.scale.x); tag.position.set(x, y + 2.95, z); S.add(tag); }
      return { p, h, g, up, L: h.children[1], R: h.children[2], al: up.children[2], ar: up.children[3], ck, toon, tray, bite, tag, x, y, z, fy: F.position.y, fz: F.position.z, sp: null, full: 0, got: false, gt: 0, done: false, stone: false, ph: i * 1.7, nb: 0 };
    });
    const mood = (v, m) => { if (v.mood !== m) { v.mood = m; v.h.mood(m); } }, stone = (v, on) => { if (v.stone === on) return; v.stone = on; v.toon.forEach(([m, a]) => { m.material = on ? K.mat('#AEB9BE') : a; }); };
    let key = '', lkx = 0, bo = 0, nr = 0;
    S.loop((t, dt) => {
      nr++; const now = o.now(), q = evAt(o.P, now), tk = still ? 0 : Math.floor(t * 14) / 14; let op = 0, k = 0, sh = 0, ph = 'eat';
      if (q) { if (now < q.b) { sh = .4 + .6 * (now - q.a) / (q.b - q.a); op = .035 + .03 * sh; ph = 'tell'; } else if (q.f) { op = Math.max(0, .07 * (1 - (now - q.b) / 120)); } else if (now < q.c) { op = ease((now - q.b) / 110); k = ease((now - q.b) / 170); ph = 'look'; } else { op = 1 - ease((now - q.c) / 200); k = 1 - ease((now - q.c) / 160); } }
      if (now < START && ph === 'eat') ph = 'wait'; const id = ph + (q ? q.a : ''); if (id !== key) { const was = key; key = id; o.ev(ph === 'eat' && q && q.f && was.startsWith('tell') ? 'fake' : ph, q); }
      // عين القط تلفّ على الجالسين، وتثبت على من انكشف
      const got = V.filter((v) => v.got && now - v.gt < 900)[0], aim = got ? cap(got.x / Math.max(3, half), -1, 1) : Math.sin(now / 260); lkx += (aim - lkx) * Math.min(1, dt * 14);
      house.pose(tk, op, k, still ? 0 : sh, lkx); house.cat.look(lkx, -.75, got ? .62 : 1); bo += ((ph === 'look' ? .42 : 0) - bo) * Math.min(1, dt * 22); beam.material.opacity = bo; beam.visible = bo > .01;
      boat.position.y = -.1 + Math.sin(tk * 1.8) * .09; boat.rotation.z = Math.sin(tk * 1.5) * .03; boat2.position.x = 8.6 - (t * .25 % 6);
      V.forEach((v) => {
        const s = o.st(v.p, now), frz = ph === 'look' && now > q.b + 90, eat = s.e && !frz && !s.got && !s.done; if (v.sp === null) v.sp = s.p; v.sp += (s.p - v.sp) * Math.min(1, dt * (v.p.me ? 16 : 6)); v.tray.set(s.done ? 1 : v.sp);
        if (s.got !== v.got) { v.got = s.got; if (s.got) { v.gt = now; v.full = 1; if (!v.first || t > .5) { o.ev('got', v.p); S.puff(v.x, v.y + 1.3, v.z + .6, ['#C9D2D6', '#9FABB0', C.cream], v.p.me ? 14 : 7, 3); } } else { o.ev('free', v.p); S.puff(v.x, v.y + 1.2, v.z + .5, ['#AEB9BE', '#8E9A9F'], v.p.me ? 16 : 8, 3.6); } } v.first = 1;
        if (s.done && !v.done) { v.done = true; if (t > .5) { o.ev('done', v.p); S.puff(v.x, v.y + 2, v.z + .4, [C.yel, C.red, C.cream, '#6FB1E0'], v.p.me ? 26 : 12, 5); } }
        stone(v, s.got); v.full += ((s.got ? 1.25 : eat ? 1 : s.done ? .15 : frz ? v.full : .28) - v.full) * Math.min(1, dt * (eat ? 2.2 : s.got ? 20 : 3)); const c = Math.max(.01, v.full * (eat ? 1 + Math.sin(tk * 26 + v.ph) * .12 : 1)); v.ck.forEach((b) => b.scale.setScalar(c)); v.ck.forEach((b) => { b.visible = c > .12; });
        v.bite.visible = false; v.g.position.x = v.x;
        if (s.done) { mood(v, 'happy'); v.h.anim('cheer').tick(t); }
        else if (s.got) { mood(v, 'shock'); v.h.anim('idle').tick(0); v.up.scale.set(1, 1, 1); v.up.rotation.x = .16; v.ar.rotation.set(-1.9, 0, .1); v.al.rotation.set(-.9, 0, -.2); v.bite.visible = true; v.bite.position.set(v.x + .34, v.y + UP + v.fy + .02, v.z + v.fz + .5); const u = (now - v.gt) / 1000; if (u < .35 || u > 1.55) v.g.position.x = v.x + (still ? 0 : Math.sin(t * 70) * .05); }
        else if (frz) { mood(v, 'think'); v.h.anim('idle').tick(0); v.up.scale.set(1, 1, 1); v.up.rotation.set(0, 0, 0); v.al.rotation.set(.1, 0, -.16); v.ar.rotation.set(.1, 0, .16); }
        else if (eat) { mood(v, 'happy'); v.h.anim('idle').tick(t); const w = tk * 13 + v.ph, u = still ? .5 : (w / 6.283) % 1, r = u < .5 ? u * 2 : 2 - u * 2; v.up.rotation.x = .3 - r * .16; v.ar.rotation.set(-.75 - r * 1.35, 0, .12); v.al.rotation.set(-.7, 0, -.25); if (u < .5) { v.bite.visible = true; v.bite.position.set(v.x + .5 - r * .3, v.y + .75 + r * (v.fy + UP - .6), v.z + 1.45 - r * (1.2 - v.fz)); } if (u < v.nb && v.p.me) o.ev('bite', v.p); v.nb = u; }
        else { mood(v, now < START ? 'happy' : ph === 'tell' ? 'sly' : 'idle'); v.h.anim('idle').tick(t); }
        // جالس: الرجلان ممدودتان تحت السفرة
        if (!s.done) { v.L.rotation.x = v.R.rotation.x = -1.35; v.L.position.y = v.R.position.y = .5; }
        if (v.tag) v.tag.position.y = v.y + (s.done ? 3.4 : 2.95);
      });
      const hm = S.home, e = o.demo || still ? 1 : ease(now / 1500); S.cam.position.copy(hm.p); if (e < 1) { S.cam.position.x += (1 - e) * 5; S.cam.position.y += (1 - e) * 4; } if (o.demo) S.cam.position.x += Math.sin(t * .5) * .3; S.cam.lookAt(hm.l);
    });
    const bot = o.low || 0; S.fit([[-half - .15, 0, 3.1], [half + .15, 0, 3.1], [-half - .1, .5, 0], [half + .1, .5, 0], [0, 8.9, HZ + .6], [-2.2, 7, HZ + 1], [2.2, 7, HZ + 1], [0, -bot, 3.4]], [0, two ? .58 : .4, 1], .012);
    return { S, V, stop: S.stop, ready: () => nr > 2, at: (id) => { const v = V.find((x) => x.p.id === id); return v ? S.toScreen(v.x, v.y + 3.9, v.z) : [50, 48]; } };
  }
  const popper = (F) => (at, html, cls = '', ms = 1200) => { const e = document.createElement('div'), P = F.querySelector('.pops'), m = cls.includes('mini') ? 13 : 28; while (P.children.length > 2) P.firstChild.remove(); e.className = 'say ' + cls; e.style.left = cap(at[0], m, 100 - m) + '%'; e.style.top = cap(at[1], 14, 88) + '%'; e.innerHTML = html; P.append(e); setTimeout(() => e.remove(), ms); };
  const buzz = (n) => { if (navigator.vibrate && !(navigator.userActivation && !navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };
  // لوحة الحالة فوق، مشتركة بين اللعب والشرح
  const CHIP = { wait: 'استعد!', eat: 'كُل كُل!', tell: 'القط صاحي؟', look: 'ولا حركة!' };
  const chip = (F, ph) => { F.dataset.s = ph; F.querySelector('.skc').textContent = CHIP[ph]; };
  const sound = (k) => { if (k === 'tell') { Snd.play('slide', .9, .55); Snd.play('tap1', .7, .7); } else if (k === 'look') { Snd.play('lid', 1, .85); Snd.play('stamp', .6, 1.3); } else if (k === 'eat') Snd.play('card', .6, .8); else if (k === 'fake') Snd.play('tap2', .7, .7); };

  /* ---------- الجولة ---------- */
  let cur = null;
  const plays = (c) => !!(c.me && Core.actOf(c.s).includes(c.me));
  const people = (c) => Core.actOf(c.s).filter((i) => c.p[i]).map((i) => ({ id: i, me: i === c.me, av: c.p[i].av, name: c.p[i].n }));
  const BTN = { wait: 'استعد', eat: 'اضغط مطوّلًا وكُل', hold: 'هم هم هم هم', tell: 'انتبه!', look: 'ولا حركة!', got: 'تجمّدت!', again: 'ارفع واضغط من جديد', done: 'بالعافية!', off: 'خلص الوقت' };
  function play(c, el) {
    if (cur) cur.stop();
    const box = el.querySelector('#fld'), F = box.querySelector('.field'), btn = el.querySelector('.snk>.skb'), P = plan(c.s), mine = plays(c), list = people(c), key = c.s.k, t0 = c.s.t0, now = () => c.now() - t0, rec = (id) => (c.a && c.a[id]) || null, ok3 = W3.ok(), pops = popper(F);
    let live = true, raf = 0, V = null, ph = '', B = null, sent = { p: 0, e: 0, u: 0, c: 0 }, sentT = 0, told = false, lab = '', pid = null, space = false;
    if (mine) { const x = rec(c.me), m = x && x.m; B = eater({ t: Math.max(0, now()), p: m ? m.p / 1000 : 0, u: m ? m.u : 0, c: m ? m.c : 0 }); if (m) sent = Object.assign({}, m, { e: 1 }); if (x && x.f) { B.out = x.f; B.p = x.f.n / 1000; told = true; } }
    const finish = (f) => { if (told) return; told = true; B.out = f; c.submit('f', f); };
    const send = (force) => { if (told) return; const m = { p: Math.round(B.p * 1000), e: B.hold && B.t >= B.u ? 1 : 0, u: B.u, c: B.c }, t = now(); if (m.p === sent.p && m.e === sent.e && m.u === sent.u) return; if (!force && m.e === sent.e && m.u === sent.u && t - sentT < 420) return; if (c.live(c.me, m)) { sent = m; sentT = t; } };
    const after = () => { if (B.ev) { B.ev = null; send(true); } if (B.out && !told) finish(B.out); };
    // لحظة اللمس الفعلية، حتى لو تأخر الجهاز في معالجتها
    const when = (e) => now() - cap(performance.now() - (e && e.timeStamp || performance.now()), 0, 400);
    const press = (on, e) => { if (!live || !mine || B.out || !ok3 || B.hold === on || (on && !(V && V.ready()))) return; step(B, P, when(e)); after(); if (B.out) return; B.hold = on; if (on) { Snd.play('tap2', .5, 1.2); buzz(8); } send(true); hud(); };
    const hud = () => { if (!btn) return; const t = now(), s = B.out ? (B.out.o ? 'done' : 'off') : t < START || !V || !V.ready() ? 'wait' : t < B.u ? 'got' : ph === 'look' ? 'look' : ph === 'tell' ? 'tell' : B.hold ? 'hold' : pid !== null || space ? 'again' : 'eat'; if (s !== lab) { lab = s; btn.dataset.s = s === 'off' ? 'wait' : s === 'hold' || s === 'again' ? 'eat' : s; btn.firstChild.textContent = BTN[s]; } btn.classList.toggle('dn', B.hold && !B.out); btn.style.setProperty('--p', B.p.toFixed(3)); };
    const st = (p, t) => { if (p.me && B) return { p: B.p, e: B.hold && t >= START, got: !B.out && t < B.u, done: !!(B.out && B.out.o) }; const x = rec(p.id), m = x && x.m, f = x && x.f; return { p: f ? f.n / 1000 : m ? m.p / 1000 : 0, e: !f && !!(m && m.e), got: !f && !!m && t < m.u && t >= m.u - LOCK - 600, done: !!(f && f.o) }; };
    const ev = (k, d) => {
      if (k === 'bite') return Snd.play('snip', .22, .75 + Math.random() * .3);
      if (['wait', 'eat', 'tell', 'look', 'fake'].includes(k)) { const x = k === 'fake' ? 'eat' : k; ph = x; if (now() < TIME) chip(F, x); sound(k); if (k === 'look') buzz(18); if (k === 'fake') pops([50, 34], 'خدعك!', 'mini', 900); hud(); return; }
      if (k === 'got') { Snd.play('thud', d.me ? 1 : .3, d.me ? .8 : 1.2); if (d.me) { Snd.play('stick', .9, .6); buzz([40, 40, 80]); pops(V ? V.at(d.id) : [50, 60], pick(SAY.got), 'red', 1500); } else pops(V ? V.at(d.id) : [50, 60], 'شافه!', 'mini', 1000); }
      else if (k === 'free') { if (d.me) Snd.play('tap1', .8, .8); }
      else if (k === 'done') { Snd.play('cup', d.me ? 1 : .4); if (d.me) { Snd.play('stamp'); buzz(50); pops(V ? V.at(d.id) : [50, 50], pick(SAY.done), 'gold', 2200); } else pops(V ? V.at(d.id) : [50, 60], `${c.nm(d.id)} خلّص!`, 'mini', 1500); }
    };
    // الحساب يستمر حتى لو توقف الرسم
    function frame() { if (!live) return; raf = requestAnimationFrame(frame); if (c.s.k !== key || c.s.ph !== 'play' || !mine) return; if (!B.out) { step(B, P, now() - (B.hold ? 45 : 0)); after(); if (now() < TIME) send(); } hud(); }
    const dn = (e) => { if (e.button > 0 || pid !== null) return; e.preventDefault(); pid = e.pointerId; try { e.currentTarget.setPointerCapture(pid); } catch { /* تجاهل */ } press(true, e); }, upp = (e) => { if (e.pointerId !== pid) return; pid = null; press(false, e); }, off = () => { pid = null; space = false; press(false); }, hid = () => { if (document.hidden) off(); };
    const kd = (e) => { if ((e.code !== 'Space' && e.code !== 'Enter') || (e.target && e.target.closest && e.target.closest('.top,#sheet'))) return; e.preventDefault(); if (!e.repeat) { space = true; press(true, e); } }, ku = (e) => { if (e.code === 'Space' || e.code === 'Enter') { space = false; press(false, e); } };
    if (mine && ok3) { [btn, F].forEach((x) => { x.addEventListener('pointerdown', dn); x.addEventListener('pointerup', upp); x.addEventListener('pointercancel', upp); x.addEventListener('lostpointercapture', upp); x.oncontextmenu = (e) => e.preventDefault(); }); addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', off); document.addEventListener('visibilitychange', hid); }
    if (!ok3) F.insertAdjacentHTML('beforeend', '<p class="skno">جوالك ما يدعم هالجولة</p>');
    else W3.load().then((K) => { if (!live || !box.isConnected) return; V = api.V = scene(K, F.querySelector('.layer'), { list, P, now, st, tv: c.tv, ev }); hud(); }).catch((e) => { console.warn('[khabsa] 3d', e && e.message); if (live) F.insertAdjacentHTML('beforeend', '<p class="skno">ما قدرنا نفتح المشهد، والجاية دورك</p>'); });
    const left = START - now(); if (left > 700 && ok3) { const d = document.createElement('div'); d.className = 'intro'; d.innerHTML = `<b>جدة التاريخية</b><span>${mine ? 'كُل، وإذا طلّ القط تجمّد' : 'مين يخلّص صحنه أول؟'}</span>`; F.append(d); setTimeout(() => d.remove(), left); }
    if (mine) c.onTimeout(() => { if (told) return; if (!ok3) return finish({ o: 0, n: 0, t: TIME, d: 0 }); step(B, P, TIME); after(); if (told) return; finish(last(B)); chip(F, 'wait'); F.querySelector('.skc').textContent = 'خلص الوقت!'; hud(); });
    const api = cur = { B, P, now, press, V: null, stop() { if (!live) return; live = false; cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', off); document.removeEventListener('visibilitychange', hid); if (V) V.stop(); if (cur === api) cur = null; } };
    hud(); raf = requestAnimationFrame(frame);
  }

  /* الآلي: يقرر لكل طلّة متى يرفع ومتى يرجع يأكل، وأحيانًا يطمع */
  function bot(c, id, m, late) {
    if (m.f) return; const P = plan(c.s), t = c.now() - c.s.t0, x = c.a && c.a[id];
    if (!m.B) { const o = x && x.m; m.B = eater({ t: o ? Math.max(0, t) : 0, p: o ? o.p / 1000 : 0, u: o ? o.u : 0, c: o ? o.c : 0 }); const r = Core.rng(id + c.s.seed + c.s.k); m.sk = r(); m.sent = null; m.at = 0; m.D = P.E.map(() => { const greedy = Math.random() < .2 - .1 * m.sk; return { up: greedy ? GRACE + 60 + Math.random() * 300 : -520 + 360 * m.sk + (Math.random() - .5) * 300, dn: 260 + (1 - m.sk) * 420 + Math.random() * 300 }; }); m.go = START + 250 + Math.random() * 500; }
    const B = m.B, D = m.D, want = (u) => { if (u < m.go || u < B.u + 260) return false; for (let i = 0; i < P.E.length; i++) { const q = P.E[i]; if (u >= Math.max(q.a + 170, q.b + D[i].up) && u < q.c + D[i].dn - (q.f ? 250 : 0)) return false; } return true; };
    step(B, P, Math.min(t, TIME), want); B.ev = null;
    if (B.out || late) { m.f = 1; return c.put(id, 'f', B.out || last(B)); }
    const s = { p: Math.round(B.p * 1000), e: B.hold && B.t >= B.u ? 1 : 0, u: B.u, c: B.c }, z = m.sent; if (z && z.p === s.p && z.e === s.e && z.u === s.u) return; if (z && z.e === s.e && z.u === s.u && t - m.at < 420) return; if (!z && !s.p && !s.e) return; if (c.live(id, s)) { m.sent = s; m.at = t; }
  }

  const times = (n) => (n === 0 ? 'ما انكشف' : n === 1 ? 'انكشف مرة' : n === 2 ? 'انكشف مرتين' : `انكشف ${n} مرات`);
  const UI = {
    get cur() { return cur; }, stop() { if (cur) cur.stop(); }, play, bot, update() {},
    html(c) { style(); const me = plays(c); return `<div class="snk ${me ? '' : 'w'}"><div id="fld">${fieldHTML}</div>${me ? btnHTML() : c.tv ? '' : '<p class="c">تفرّج عليهم، ودورك الجولة الجاية</p>'}</div>`; },
    show(c) {
      const R = c.s.res, o = R.ord.split(',').filter((i) => c.p[i]), top = o[0], any = R.ok[top], me = c.me && R.ok[c.me] !== undefined, pos = o.indexOf(c.me), h = Core.rng(c.s.k + 'v')(), pk = (a) => a[Math.floor(h * a.length)], f = (i) => c.a && c.a[i] && c.a[i].f;
      const t = !any ? 'القط شبع نظر!' : me && pos === 0 ? (f(top) && !f(top).d ? 'ولا شافك أحد!' : pk(['أسرع لقمة في الحارة!', 'كفو! صحنك يلمع', 'خلّصت قبلهم كلهم!'])) : me && pos === o.length - 1 && o.length > 2 ? pk(['القط حفظ شكلك!', 'صحنك يسلّم عليك', 'القط يبي يتعرف عليك']) : f(top) && !f(top).d ? `${c.nm(top)} ما شافه أحد!` : `${c.nm(top)} أسرعهم لقمة!`;
      const lose = o.length > 2 || !any ? o[o.length - 1] : null, sub = (i) => { const x = f(i), g = x ? `، ${times(x.d)}` : ''; return R.n[i] >= 1000 ? `${((x ? x.t - START : 0) / 1000).toFixed(1)} ثانية${g}` : `أكل ${Math.floor(R.n[i] / 10)}%${g}`; };
      return `<h1>${t}</h1><div class="res" style="--n:${o.length}">${o.map((i, n) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - n) * .28}s"><div class="${i === lose ? 'boxed' : n === 0 && any ? 'fly' : ''}">${Cast.svg(c.p[i].av, i === lose ? 'shock' : n === 0 ? 'happy' : R.ok[i] ? 'wink' : 'idle', i !== lose)}${i === lose ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)}<small>${sub(i)}</small></span>${R.done ? `<span class="pt">+${R.gain[i] || 0}</span>` : ''}</div>`).join('')}</div>`;
    }
  };

  /* ---------- الشرح: نفس المشهد، ويد تضغط ---------- */
  const STEPS = ['اضغط مطوّلًا وكُل', 'طلّ القط؟ ارفع إصبعك', 'أول من يخلّص يفوز'];
  function demo(root, av, wait, av2 = '61') {
    style(); if (cur) cur.stop();
    root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm">${fieldHTML}</div>`;
    const F = root.querySelector('.field'), z = performance.now(), P = { E: [{ a: START + 2500, b: START + 3500, c: START + 5500, f: false }], need: 1 }, now = () => performance.now() - z + START, pops = popper(F); let live = true, V = null;
    F.insertAdjacentHTML('beforeend', btnHTML('div') + `<div class="hand" style="left:52%;top:90%;z-index:3">${HAND}</div>`); const btn = F.querySelector('.skb'), hand = F.querySelector('.hand'), sp = btn.firstChild, A = { d: { p: 0, e: false, got: false, done: false }, e: { p: 0, e: false, got: false, done: false } };
    const st = (k) => { const h = root.querySelector('#dt'); if (!h) return; h.textContent = STEPS[k]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= k)); };
    const hold = (on) => { A.d.e = on; btn.classList.toggle('dn', on); hand.style.transform = on ? 'translate(-30%,-14%) scale(.92)' : 'translate(-10%,24%)'; };
    hand.style.transition = 'transform .15s steps(3)'; hold(false);
    wait(600, () => { hold(true); Snd.play('tap2', .5); }); wait(700, () => { A.e.e = true; }); wait(2700, () => st(1)); wait(3250, () => hold(false)); wait(3760, () => { A.e.got = true; A.e.e = false; }); wait(5800, () => { A.e.got = false; hold(true); st(2); }); wait(6300, () => { A.e.e = true; }); wait(8100, () => { hold(false); A.d.done = true; });
    let l = performance.now(); const iv = setInterval(() => { if (!F.isConnected) return api.stop(); const n = performance.now(), d = (n - l) / 1000; l = n; if (A.d.e) A.d.p = Math.min(1, A.d.p + d * .205); if (A.e.e) A.e.p = Math.min(.8, A.e.p + d * .12); const ph = F.dataset.s || 'eat', s = A.d.done ? 'done' : A.d.e ? 'hold' : ph === 'look' ? 'look' : ph === 'tell' ? 'tell' : 'eat'; btn.dataset.s = s === 'hold' ? 'eat' : s; sp.textContent = BTN[s]; btn.style.setProperty('--p', A.d.p.toFixed(3)); }, 60);
    const api = cur = { stop() { if (!live) return; live = false; clearInterval(iv); if (V) V.stop(); if (cur === api) cur = null; } };
    if (W3.ok()) W3.load().then((K) => { if (!live || !F.isConnected) return; V = scene(K, F.querySelector('.layer'), { list: [{ id: 'd', me: true, av, name: '' }, { id: 'e', av: av2, name: '' }], P, now, demo: true, low: 1.7, st: (p) => A[p.id], ev: (k, d) => { if (k === 'bite') Snd.play('snip', .18, .8); else if (['eat', 'tell', 'look'].includes(k)) { chip(F, k); sound(k); } else if (k === 'got') { Snd.play('thud', .8, .8); pops(V ? V.at('e') : [30, 60], 'شافك!', 'red', 1400); } else if (k === 'done') { Snd.play('cup'); pops(V ? V.at('d') : [60, 50], 'خلّصت!', 'gold', 1800); } } }); }).catch(() => {});
    else F.insertAdjacentHTML('afterbegin', '<p class="skno">اضغط وكُل، وإذا طلّ القط ارفع إصبعك</p>');
    return api;
  }

  // الفرق: لقمات الفريق كلها بالمئة، وكل انكشاف ينقص 5، ومن خلّص بدري يزيد فريقه
  const VS = { tip: 'نجمع لقمات الفريق، وكل ما شافك القط نقصت من فريقك 5', unit: 'لقمة', score: (s, a) => Core.sum(s, (i) => { const x = (a && a[i]) || {}, f = x.f, m = x.m; return Math.max(0, (f ? f.n : m ? Math.min(999, m.p) : 0) / 10 - 5 * ((f ? f.d : m && m.c) || 0) + (f && f.o ? 25 * (1 - f.t / TIME) : 0)); }) };
  Core.reg({ id: 'sneak', lead: true, vs: VS, name: 'لا يشوفك', time: TIME, STEPS, plan, step, eater, rank, demo, ui: UI, START, GRACE, LOCK, BACK, seen,
    RULES: ['اضغط مطوّلًا وكُل صحنك، وكل ما طوّلت أسرعت اللقمة', 'إذا صرّ الروشن فالقط بيطلّ، ارفع إصبعك وتجمّد. وأحيانًا يخدعك', 'إذا شافك وأنت تاكل تتجمّد ثانيتين ويزيد صحنك، ثم اضغط من جديد', 'أول من يخلّص صحنه يفوز، وإن خلص الوقت فالأكثر أكلًا'],
    done: (x) => !!(x && x.f), badge: (x) => (x && x.f ? (x.f.o ? '100' : Math.floor(x.f.n / 10)) : x && x.m ? Math.floor(x.m.p / 10) : '') });
})();
