/* =========================================================
   خبصة | سلّم بالمقلوب
   درج كراتين ينزل إلى النهر، واللاعبون يطلعون عكسه بضغط الأسهم بالترتيب.
   الدرج دالة ثابتة من الزمن D(t): كم درجة نزل. واللاعب يحفظ c رقم الدرجة التي يقف عليها،
   فارتفاعه في أي لحظة c − D(t)، ولا نرسل شيئًا إلا إذا ضغط. m = { c, i موضعه في الأسهم, b أعلى ارتفاع }
   ========================================================= */
(() => {
  'use strict';
  const N = 30, INTRO = 2600, TIME = 31000, PLAY = (TIME - INTRO) / 1000, V0 = .6, V1 = .022;
  const LOCK = 350, WET = 1000, GRACE = .45, C0 = 1, WARN = 1.3;
  const D = (t) => { t = Math.max(0, Math.min(PLAY, t)); return V0 * t + V1 * t * t / 2; };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pick = (a) => a[Math.random() * a.length | 0], cap = (v, a, b) => Math.max(a, Math.min(b, v));
  const DIR = ['فوق', 'يمين', 'تحت', 'يسار'], AREA = ['u', 'r', 'd', 'l'];
  const SAY = { slip: ['زلقت!', 'أوووبس!', 'درجتين تحت!', 'هوووب!'], wet: ['بلللت!', 'النهر يسلّم عليك!', 'سباحة مجانية!'], top: ['وصلت القمة!', 'كفووو!', 'يا سلام عليك!'] };
  let cur = null;

  // نفس الأسهم ونفس فترات المقلوب للجميع
  const memo = {};
  function plan(s) {
    const key = s.seed + '|' + s.k; if (memo.key === key) return memo.p;
    const r = Core.rng(s.seed + s.k + 'climb'), q = [];
    while (q.length < 240) { const d = r() * 4 | 0, n = q.length; if (n > 1 && q[n - 1] === d && q[n - 2] === d) continue; if (n && q[n - 1] === d && r() < .5) continue; q.push(d); }
    const a = 8.6 + r() * 1.6, b = a + 4.6 + 5 + r() * 1.8;
    memo.key = key; return (memo.p = { q, rev: [[a, a + 4.6], [b, b + 5]] });
  }
  const flip = (P, t) => P.rev.some(([a, b]) => t >= a && t < b);
  const turned = (P, t) => P.rev.some(([a, b]) => (t >= a && t < a + GRACE) || (t >= b && t < b + GRACE)); // لحظة القلب نسامح من ضغط على القديم

  /* ---------- الواجهة ---------- */
  const css = `
.climb{width:100%;display:flex;flex-direction:column;align-items:center;gap:8px}
.climb #fld{width:min(100vw,480px);height:clamp(150px,calc(100dvh - 392px),560px)}
.climb.w #fld{height:clamp(200px,calc(100dvh - 280px),600px)}
#fld>.field.cl{aspect-ratio:auto;height:100%;cursor:default;container-type:size}
#fld.dm>.field.cl{aspect-ratio:3/4;height:auto}
.cl .rim{position:absolute;inset:0;pointer-events:none;border:0 solid var(--red)}.cl.rv .rim{border-width:7px}
.cl .say{font-size:clamp(22px,7cqw,34px)}.cl .say.mini{font-size:17px}
.cseq{position:absolute;inset:auto 0 8px;display:flex;direction:rtl;justify-content:center;align-items:center;gap:6px;pointer-events:none}
.cseq i{display:grid;place-items:center;width:46px;height:46px;border:3px solid var(--ink);background:var(--cream);color:var(--ink);transform:rotate(-2deg)}
.cseq i:nth-child(even){transform:rotate(2deg)}
.cseq i:first-child{width:66px;height:66px;border-width:4px;background:var(--yel);transform:none;margin-left:6px;box-shadow:3px 4px 0 var(--ink)}
.cseq i:nth-child(4){opacity:.85}.cseq i:nth-child(5){opacity:.6}
.cseq.go{animation:cgo .12s steps(3)}.cseq.no i:first-child{background:var(--red);animation:cno .3s steps(6)}
.cl.rv .cseq i{background:#FFD9CF}.cl.rv .cseq i:first-child{background:#F0705A}
.cseq svg,.cpad svg{display:block;width:76%;height:76%}.cseq svg path,.cpad svg path{fill:var(--ink)}
.csg{position:absolute;top:10px;left:50%;transform:translateX(-50%) rotate(-1.500deg);white-space:nowrap;text-align:center;border:4px solid var(--ink);padding:0 14px 5px;font:400 clamp(20px,6.400vw,28px)/1.25 Lalezar,Tahoma,sans-serif;color:var(--ink);pointer-events:none;overflow:hidden}
.csg.warn{background:var(--yel)}.csg.rev{background:#F0705A;animation:cflip .42s steps(7)}
.csg b{display:block;height:5px;margin:2px -14px -5px;background:var(--ink);transform-origin:100% 50%}
.cgau{position:absolute;top:12px;bottom:88px;left:12px;width:14px;border:3px solid var(--ink);background:var(--cream);pointer-events:none}
.cgau>svg{position:absolute;left:-3px;top:-10px;width:24px;height:24px;overflow:visible}
.cgau i{position:absolute;left:50%;width:13px;height:13px;margin:0 0 -7px -7px;border:2.500px solid var(--ink);border-radius:50%}
.cgau i.me{width:21px;height:21px;margin:0 0 -11px -11px;border-width:3.500px;z-index:1}
.cpad{direction:ltr;display:grid;grid-template:"a u b" 72px "l d r" 72px/1fr 1fr 1fr;gap:8px;width:100%;touch-action:none}
.cpad button{display:grid;place-items:center;padding:0;border:3px solid var(--ink);background:var(--yel);box-shadow:3px 4px 0 var(--sh)}
.cpad button svg{width:50px;height:50px}
.cpad button.hit{transform:translate(3px,4px);box-shadow:none;background:var(--cream)}.cpad button.bad{background:var(--red)}
.cpad.rv button{background:#F0705A}.cpad.rv button.hit{background:var(--cream)}.cpad.off button{background:#CFC5AE;color:#6b5f4e}
.cpad div{direction:rtl;background:var(--cream);border:3px solid var(--ink);transform:rotate(-2deg);margin:5px 6px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:14px;line-height:1.2;text-align:center}
.cpad div b{font:400 30px/1 Lalezar,Tahoma,sans-serif}
.cpad .ca{grid-area:a}.cpad .cb{grid-area:b;transform:rotate(2deg)}
.cl .cpad{position:absolute;inset:auto 0 2cqh;margin:auto;width:min(86cqw,70cqh);grid-template:"l d u r" 13cqh/1fr 1fr 1fr 1fr;gap:1.200cqh;pointer-events:none}
.cl .cpad button{box-shadow:none}.cl .cpad button svg{width:8cqh;height:8cqh}
.dm .cseq{bottom:18cqh}.dm .cseq i{width:12cqw;height:12cqw}.dm .cseq i:first-child{width:17cqw;height:17cqw}.dm .cgau{bottom:36cqh}.dm .csg{font-size:8cqw}
.cno3{position:absolute;z-index:5;margin:0;inset:0;display:grid;place-items:center;padding:24px;text-align:center;font-size:20px;background:#7CC957}
@keyframes cgo{from{transform:translateX(-26px)}}
@keyframes cno{25%{transform:translateX(-9px) rotate(-6deg)}75%{transform:translateX(9px) rotate(6deg)}}
@keyframes cflip{0%{transform:translateX(-50%) rotate(180deg) scale(.4)}60%{transform:translateX(-50%) rotate(-14deg) scale(1.150)}}
@media (max-height:640px){.climb #fld{height:clamp(150px,calc(100dvh - 344px),560px)}.climb.w #fld{height:clamp(180px,calc(100dvh - 240px),560px)}.climb{gap:7px}.climb>.cpad{grid-template-rows:66px;gap:6px}.cseq{bottom:6px}.cseq i{width:42px;height:42px}.cseq i:first-child{width:58px;height:58px}.cgau{bottom:76px}}
@media (min-width:700px) and (min-height:900px){body:not(.tv) .climb #fld{height:clamp(150px,calc(100dvh/1.35 - 392px),560px)}body:not(.tv) .climb.w #fld{height:clamp(200px,calc(100dvh/1.35 - 280px),600px)}}
/* الأزرار صف واحد يمتد بعرض الشاشة، فيأخذ السلّم ما وفّرته. ومركزك ودرجتك لوحة صغيرة فوقه */
.climb>.cpad{grid-template:"l d u r" 78px/1fr 1fr 1fr 1fr;gap:7px}.climb>.cpad button svg{width:46px;height:46px}
.climb>.cpad div{position:fixed;z-index:4;top:calc(116px + env(safe-area-inset-top));right:max(10px,calc(50vw - 232px));margin:0;padding:0 9px 3px;border-width:2.500px;display:block;font-size:13px;line-height:1.35;white-space:nowrap}
.climb>.cpad div b{display:inline;font-size:20px;margin:0 4px}.climb>.cpad .cb{top:calc(150px + env(safe-area-inset-top))}
body.tv .climb #fld{width:min(calc(100dvh - 46px),760px);height:calc(100dvh - 46px)}
body.tv .climb .cgau{bottom:16px;width:22px;left:18px;top:22px}body.tv .cgau i{width:20px;height:20px;margin:0 0 -10px -10px}body.tv .climb .csg{font-size:44px}`;
  const style = () => { if (document.getElementById('climb-css')) return; const e = document.createElement('style'); e.id = 'climb-css'; e.textContent = css; document.head.append(e); };
  const arrow = (d) => `<svg viewBox="0 0 48 48" aria-hidden="true"><path transform="rotate(${d * 90} 24 24)" d="M24 3 45 26H32.500V45h-17V26H3Z"/></svg>`;
  const padHTML = (extra = '', tag = 'button') => `<div class="cpad" role="group" aria-label="الأسهم">${extra}${[0, 3, 2, 1].map((d) => `<button type="button" ${tag === 'demo' ? 'tabindex="-1"' : ''} data-d="${d}" aria-label="${DIR[d]}" style="grid-area:${AREA[d]}">${arrow(d)}</button>`).join('')}</div>`;
  const fieldHTML = '<div class="field cl"><div class="layer"></div><div class="rim"></div><div class="cgau"></div><div class="pops"></div></div>';
  const flagSVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 23V2l15 5-15 6" fill="#E8593F" stroke="#2B2118" stroke-width="3" stroke-linejoin="round"/></svg>';

  /* ---------- المشهد ----------
     o: { list: [{id, me, av, col, name}], st(p) → {c, f, wet}, D() كم نزل الدرج, rev() هل مقلوب, tv, low نسبة ما يغطيه الشريط من أسفل, ev(p, نوع) } */
  const RISE = .62, RUN = .82, LW = 2.2, TH = Math.atan2(RISE, RUN);
  function scene(K, host, o) {
    const { T, C } = K, n = o.list.length, half = n * LW / 2, X = (i) => (i - (n - 1) / 2) * LW, Y = (h) => h * RISE, Z = (h) => -h * RUN, YT = Y(N), ZT = Z(N - .5);
    const S = K.stage(host, { groundY: -1.4, fov: 32, reach: o.tv ? 21 : 15 });
    S.renderer.localClippingEnabled = true; S.scene.fog.near = 90; S.scene.fog.far = 170;
    const fixed = new T.Group(), put = (g, x, h, z, ry = 0, s = 1) => { K.at(g, x, h, z, ry); if (s !== 1) g.scale.setScalar(s); fixed.add(g); return g; }, onHill = (z) => -z / RUN * RISE - .32;
    const plane = (w, l, m) => { const g = new T.Mesh(new T.PlaneGeometry(w, l), m); g.receiveShadow = true; return g; };

    // التل: عشب بدرجتين وخصل، ثم سطح القمة
    const grass = K.canvasTex(512, 512, (x) => { x.fillStyle = '#7CC957'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#86D160'; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(0, i * 128); for (let a = 0; a <= 512; a += 16) x.lineTo(a, i * 128 + Math.sin(a / 512 * 6.283 * 2) * 9); for (let a = 512; a >= 0; a -= 16) x.lineTo(a, i * 128 + 64 + Math.sin(a / 512 * 6.283 * 2) * 9); x.fill(); } x.strokeStyle = '#5DAF43'; x.lineWidth = 5; x.lineCap = 'round'; const r = Core.rng('grass'); for (let i = 0; i < 26; i++) { const a = 20 + r() * 470, b = 30 + r() * 450; x.beginPath(); x.moveTo(a - 9, b - 9); x.lineTo(a, b); x.lineTo(a + 9, b - 10); x.moveTo(a, b); x.lineTo(a, b - 15); x.stroke(); } });
    grass.wrapS = grass.wrapT = T.RepeatWrapping; const toon = (map) => K.naqsh(new T.MeshToonMaterial({ map, gradientMap: K.mat('#fff').gradientMap }));
    const len = Math.hypot(YT, (N - .5) * RUN), gA = grass.clone(); gA.needsUpdate = true; gA.repeat.set(12, (len + 2) / 7);
    const hill = plane(84, len + 2, toon(gA)); hill.rotation.x = -Math.PI / 2 + TH; const hz = (z) => onHill(z); hill.position.set(0, (hz(ZT) + hz(0)) / 2 - .8 * Math.sin(TH), ZT / 2 + .8 * Math.cos(TH)); S.add(hill);
    const gB = grass.clone(); gB.needsUpdate = true; gB.repeat.set(12, 6); const top = plane(84, 42, toon(gB)); top.rotation.x = -Math.PI / 2; top.position.set(0, YT - .02, ZT - 21); S.add(top);
    // حافة القمة من الكرتون
    put(K.box(n * LW + .5, .5, .5, C.light), 0, YT - .27, ZT - .2);

    // النهر والشلالان
    const wave = K.canvasTex(256, 256, (x) => { x.fillStyle = C.blue; x.fillRect(0, 0, 256, 256); x.fillStyle = '#6CC5EE'; x.fillRect(0, 40, 256, 60); x.fillRect(0, 168, 256, 50); x.lineCap = 'round'; x.lineWidth = 9; [[30, 60, 70, '#E8F8FF'], [128, 124, 80, '#E8F8FF'], [66, 196, 60, C.foam], [190, 90, 44, C.foam], [196, 230, 40, '#E8F8FF']].forEach(([a, b, l, c]) => { x.strokeStyle = c; x.beginPath(); x.moveTo(a, b); x.lineTo(a + l * .7, b); x.stroke(); }); });
    wave.wrapS = wave.wrapT = T.RepeatWrapping; const fall = wave.clone(); fall.needsUpdate = true; wave.repeat.set(16, 2.2); fall.center.set(.5, .5); fall.rotation = Math.PI / 2; fall.repeat.set(7, 1);
    const river = plane(96, 9.4, K.wet(new T.MeshBasicMaterial({ map: wave }))); river.rotation.x = -Math.PI / 2; river.position.set(0, 0, 4.2); S.add(river);
    put(K.box(96, 1.2, 14, '#79C653', 0), 0, -.42, 16); put(K.box(96, .3, .3, '#5E8F3A', 0), 0, .1, 8.95);
    const FX = Math.max(half + 2.7, 5), fallM = new T.MeshBasicMaterial({ map: fall });
    [-1, 1].forEach((s) => { const w = plane(2.6, len, fallM); w.rotation.x = hill.rotation.x; w.position.set(s * FX, (hz(ZT) + hz(0)) / 2 + .12, ZT / 2); S.add(w); const w2 = plane(2.6, 14, fallM); w2.rotation.x = -Math.PI / 2; w2.position.set(s * FX, YT + .03, ZT - 6.9); S.add(w2);
      [-1, 1].forEach((e) => { const b = K.box(.34, .5, len, '#5E8F3A'); b.rotation.x = TH; b.position.set(s * FX + e * 1.42, (hz(ZT) + hz(0)) / 2, ZT / 2); fixed.add(b); });
      for (let i = 0; i < 5; i++) put(K.ball(.42 + (i % 3) * .14, '#E8F8FF', .06), s * FX - 1.3 + i * .65, .1, .5 + (i % 2) * .3); });
    const Q = Sets.climb && Sets.climb(K, S, { n, half, LW, RISE, RUN, N, YT, ZT, FX, onHill, list: o.list, X, Y, Z }); // قطع بلندر (sets/climb.js)، وبلا الحزمة يبقى الشكل القديم
    if (Q) { Q.hill(); Q.pole(put, 0, YT, ZT - 5.4); }
    // حياة التل: أشجار وأحجار وزهور وكراتين
    const r = Core.rng('hill' + n);
    if (!Q) for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, x = s * (FX + 2.6 + r() * 15), z = -1.5 - r() * (-ZT - 3), h = onHill(z), k = i % 7; if (k < 3) put(K.tree(1 + r() * .5), x, h, z); else if (k === 3) put(K.stone(.6 + r() * .4), x, h, z); else if (k === 4) put(K.crate(1.5, 1.2, 1.5), x, h - .3, z, r() * 1.2); else put(K.flower([C.cream, C.yel, '#F49AB1'][i % 3]), x, h, z, 0, 1.6); }
    if (!Q && FX - 1.6 - half > .5) for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, z = -1.2 - i * 1.9; put(i % 3 ? K.tuft() : K.flower([C.cream, C.yel, '#F49AB1'][i % 9 / 3 | 0]), s * (half + .15 + (FX - 1.7 - half) * .55), onHill(z), z, 0, 1.4); }
    // القمة: علم كبير وكراتين مفتوحة تستقبل الواصلين
    const fl = K.flag(C.red, 4.4); fl.scale.setScalar(1.25); fl.position.set(0, YT, ZT - 5.4); fl.visible = !Q; S.add(fl);
    if (!Q) for (let i = -3; i <= 3; i++) if (i) put(i % 2 ? K.openBox(2.3, 1.5, 2) : K.crate(2.1, 1.7, 2), i * 2.9, YT, ZT - 6 - Math.abs(i) % 2 * .5, (i % 3) * .12);
    if (!Q) [[-13, 5, 1.7], [-9.5, 9, 2], [-4.5, 10.5, 1.8], [1, 11, 2.1], [6, 10, 1.7], [10.5, 8.5, 2], [14.5, 5, 1.6]].forEach(([x, z, q]) => put(K.tree(q), x, YT, ZT - z));
    // حواجز بين المسارات، ومساري أصفر
    for (let i = 0; i <= n; i++) { const mine = o.list.some((p, j) => p.me && (j === i || j === i - 1)), b = K.box(mine ? .24 : .16, .5, len, mine ? C.yel : C.dark, .06); b.rotation.x = TH; b.position.set((i - n / 2) * LW, YT / 2 + .08, ZT / 2 + .02); fixed.add(b); }
    S.add(K.bake(fixed));

    // الدرج: قطعة واحدة تنزل وتعيد نفسها كل 4 درجات، وتخرج من تحت حافة القمة
    const PER = 4, clip = [new T.Plane(new T.Vector3(0, 0, 1), -ZT + .02)], fl0 = new T.Group();
    if (!Q) for (let i = -4; i <= N + PER + 1; i++) o.list.forEach((p, j) => { const c = p.me ? (i & 1 ? '#F6D08A' : '#EFC06E') : (i & 1 ? C.kraft : '#CE9757'), w = LW - .3, g = K.group(K.at(K.box(w, RISE + .12, RUN, c, .05), 0, -(RISE + .12) / 2)); const fz = RUN / 2 + .012; g.add(K.at(K.box(w, RISE - .1, .02, p.me ? '#C98B34' : '#A2682F', 0), 0, -RISE / 2 - .03, fz)); g.add(K.at(K.box(.34, RISE - .1, .03, '#DCC68D', 0), 0, -RISE / 2 - .03, fz)); g.add(K.at(K.box(.34, .02, RUN, C.tape, 0), 0, .012)); g.add(K.at(K.box(w, .09, .05, C.ink, 0), 0, -.035, fz)); if (!(((i % PER) + PER) % PER)) g.add(K.at(K.box(w, .2, .05, p.col, 0), 0, -.24, fz)); fl0.add(K.at(g, X(j), Y(i), Z(i))); });
    const qs = Q && Q.stairs(PER, clip), stairs = Q ? qs.g : K.bake(fl0), tint = Q ? qs.tint : []; if (!Q) stairs.traverse((m) => { if (!m.isMesh) return; m.material = m.material.clone(); m.material.clippingPlanes = clip; m.receiveShadow = m.castShadow; if (m.material.isMeshToonMaterial) tint.push(m.material); }); S.add(stairs);

    // قارب كرتون وغيوم ورق
    const boat = Q ? Q.boat() : K.bake(K.group(K.at(K.box(2.1, .6, 1.1, C.kraft), 0, .2), K.at(K.box(1.7, .1, .7, C.dark, 0), 0, .52), K.at(K.cyl(.05, .05, 1.7, C.cream, 8), .1, 1.2), K.at(K.box(.9, .8, .06, C.cream), .1, 1.5))); boat.position.set(-12, 0, 6); S.add(boat);

    // اللاعبون
    const P = o.list.map((p, j) => { const h = K.hero(p.av), g = new T.Group(); g.add(h); S.add(g); const s = String(p.name || ''), tag = p.me ? K.label('أنت', { bg: C.yel, h: .8, top: true }) : s ? K.label(s.length > 10 ? s.slice(0, 9) + '..' : s, { h: o.tv ? .95 : .82, top: true }) : null; if (tag) { const m = LW * 1.04; if (tag.scale.x > m) tag.scale.multiplyScalar(m / tag.scale.x); S.add(tag); }
      return { p, h, g, tag, x: X(j), vc: null, c: null, mode: '', from: new T.Vector3(), k: 1, trip: 0, mood: '' }; });
    const V = new T.Vector3(); let foc = null, Hv = null, red = 0;
    const mood = (v, m) => { if (v.mood !== m) { v.mood = m; v.h.mood(m); } };

    S.loop((t, dt) => {
      const d = o.D(), q = Math.floor(t * 12) / 12; let hs = [], mine = null;
      const off = ((d % PER) + PER) % PER; stairs.position.set(0, -off * RISE, off * RUN);
      wave.offset.x = -q * .11; fall.offset.y = 0; fall.offset.x = q * .55;
      const wind = Math.sin(q * 4) * .3; fl.cloth.rotation.y = wind + (red > .5 ? Math.sin(q * 26) * .2 : 0);
      if (Q) Q.tick(t); boat.position.x = ((t * 1.1 + 6) % 34) - 17; boat.rotation.z = Math.sin(q * 2.4) * .07; boat.position.y = Math.sin(q * 2) * .06;
      red += ((o.rev() ? 1 : 0) - red) * Math.min(1, dt * 12); tint.forEach((m) => m.color.setRGB(1, 1 - red * .42, 1 - red * .5));
      P.forEach((v) => {
        const s = o.st(v.p), first = v.c === null; if (first) { v.c = v.vc = s.c; } let hop = 0;
        if (s.c !== v.c) { if (s.c < v.c && !first) { v.trip = .55; o.ev(v.p, 'slip'); S.puff(v.x, v.g.position.y + .5, v.g.position.z + .3, [C.kraft, C.tape, C.light], v.p.me ? 10 : 5, 2.6); } v.c = s.c; }
        const mode = s.f ? 'top' : s.c - d <= 0 ? 'wet' : 'go';
        if (mode !== v.mode) { if (v.mode) { v.from.copy(v.g.position); v.k = 0; if (mode === 'wet') { o.ev(v.p, 'wet'); S.puff(v.x, .2, 1.4, ['#E8F8FF', '#8AD3F0', '#4DB2E3'], v.p.me ? 20 : 10, 4.6); } if (mode === 'top') { o.ev(v.p, 'top'); S.puff(v.x, YT + 1, ZT - 1.6, [C.yel, C.red, C.cream, '#6FB1E0'], v.p.me ? 26 : 12, 5); } } if (mode === 'go') v.vc = v.c; v.mode = mode; }
        const gap = v.c - v.vc, sp = (v.p.me ? 13 : 8) * Math.max(1, Math.abs(gap)); v.vc = Math.abs(gap) < sp * dt ? v.c : v.vc + Math.sign(gap) * sp * dt;
        if (Math.abs(v.c - v.vc) > .02 && !still) hop = Math.abs(Math.sin((v.vc % 1) * Math.PI)) * .4;
        const h = v.vc - d;
        if (mode === 'wet') V.set(v.x, -.85 + Math.sin(q * 5 + v.x) * .1, 1.25); else if (mode === 'top') V.set(v.x, YT, ZT - 1.7); else V.set(v.x, Y(h) + hop, Z(h) + .1);
        if (v.k < 1) { v.k = Math.min(1, v.k + dt / (mode === 'top' ? .5 : .32)); const e = v.k; v.g.position.lerpVectors(v.from, V, e); v.g.position.y += Math.sin(e * Math.PI) * (mode === 'wet' ? .5 : 1.3); } else v.g.position.copy(V);
        v.trip = Math.max(0, v.trip - dt); const u = v.trip / .55;
        v.h.rotation.set(0, 0, 0); if (u > 0 && !still) { v.h.rotation.z = Math.sin(u * 12.56) * .55; v.h.position.y = Math.sin(u * Math.PI) * .25; } else { v.h.position.y = 0; if (mode === 'go') v.h.rotation.x = -.06; }
        mood(v, u > 0 ? 'dizzy' : mode === 'wet' ? 'shock' : mode === 'top' ? 'happy' : h < 2.2 ? 'shock' : red > .5 ? 'think' : 'idle');
        v.h.anim(u > 0 || mode === 'wet' ? 'fall' : mode === 'top' ? 'cheer' : Math.abs(v.c - v.vc) > .02 ? 'run' : 'idle').tick(t); if (Q && !(u > 0) && mode !== 'wet' && mode !== 'top') Q.cling(v.h, t, Math.abs(v.c - v.vc) > .02);
        if (v.tag) { v.tag.position.set(v.x, v.g.position.y + (v.p.me ? 2.95 : 2.75), v.g.position.z + .2); }
        const hh = cap(mode === 'top' ? N : mode === 'wet' ? 0 : h, 0, N); hs.push(hh); if (v.p.me) mine = hh;
      });
      // الكاميرا: على ارتفاعي، ولشاشة العرض منتصف المتسابقين
      const a = S.cam.aspect, tn = Math.tan(S.cam.fov * Math.PI / 360), need = (n * LW + 2.6) * 1.05, hi = Math.max(...hs), lo = Math.min(...hs), wide = Math.max(o.tv ? cap(hi - lo + 9, 20, 28) : a > 1.2 ? 10.8 : 12, need / a); if (Hv === null) Hv = wide; Hv += (wide - Hv) * Math.min(1, dt * 1.5); const dist = Hv / 2 / tn;
      let f = mine; if (f === null) f = Math.max((hi + lo) / 2, hi - Hv * .4);
      f = cap(f, o.tv ? Hv * .22 : 0, N - Hv * .16); if (foc === null) foc = o.from !== undefined ? o.from : f; foc += (f - foc) * Math.min(1, dt * (t < 2.4 ? 2.2 : 4));
      const g = foc + Hv * (.04 - .5 * o.low() + (o.tv ? 0 : .11 * cap(foc / 4, 0, 1))); V.set(-.03 * Hv * a, Y(g) + .7, Z(g)); S.cam.position.set(V.x, V.y + dist * .56, V.z + dist * .83); S.cam.lookAt(V); S.cam.updateMatrixWorld();
      const sy = Math.round(Y(g) / 2) * 2, sz = Math.round(Z(g) / 2) * 2; S.sun.position.set(-11, sy + 24, sz + 9); S.sun.target.position.set(0, sy, sz);
    });
    return { S, stop: S.stop, at: (id) => { const v = P.find((x) => x.p.id === id); return v ? S.toScreen(v.x, v.g.position.y + 1.6, v.g.position.z) : [50, 40]; } };
  }

  // شريط الأسهم: الحالي أول واحد من اليمين
  function strip(F) { const e = document.createElement('div'); e.className = 'cseq'; e.setAttribute('aria-hidden', 'true'); F.append(e); let last = '';
    return { el: e, set(P, i, go) { const k = P.q.slice(i, i + 5).join(''); if (k + i === last) return; last = k + i; e.innerHTML = [...k].map((d) => `<i>${arrow(+d)}</i>`).join(''); e.classList.remove('no', 'go'); if (go) { void e.offsetWidth; e.classList.add('go'); } }, bad() { e.classList.remove('no', 'go'); void e.offsetWidth; e.classList.add('no'); } }; }
  // لوحة «بالمقلوب» وعدّاد الارتفاع الجانبي
  function sign(F) { let e = null, k = ''; return (m, left) => { if (m !== k) { k = m; if (e) e.remove(); e = null; F.classList.toggle('rv', m === 'rev'); if (m) { e = document.createElement('div'); e.className = 'csg ' + m; e.innerHTML = m === 'rev' ? 'بالمقلوب! اضغط العكس<b></b>' : 'انتبه، بينقلب!'; F.append(e); } } if (e && m === 'rev') e.lastChild.style.transform = `scaleX(${left.toFixed(3)})`; }; }
  function gauge(F, list) { const e = F.querySelector('.cgau'); e.innerHTML = flagSVG + list.map((p) => `<i class="${p.me ? 'me' : ''}" style="background:${p.col}"></i>`).join(''); const I = [...e.querySelectorAll('i')]; return (hs) => I.forEach((x, i) => { x.style.bottom = (cap(hs[i] / N, 0, 1) * 100).toFixed(1) + '%'; }); }
  const popper = (F) => (at, html, cls = '', ms = 1200) => { const e = document.createElement('div'), P = F.querySelector('.pops'); while (P.children.length > 1) P.firstChild.remove(); e.className = 'say ' + cls; e.style.left = cap(at[0], 30, 70) + '%'; e.style.top = at[1] + '%'; e.innerHTML = html; P.append(e); setTimeout(() => e.remove(), ms); };
  const buzz = (n) => { if (navigator.vibrate && !(navigator.userActivation && !navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };

  /* ---------- الجولة ---------- */
  const plays = (c) => !!(c.me && Core.actOf(c.s).includes(c.me));
  const people = (c) => { const act = Core.actOf(c.s), U = Cast.uniq(act, c.p); return act.filter((i) => c.p[i]).map((i) => ({ id: i, me: i === c.me, av: c.p[i].av, col: U[i], name: c.p[i].n })); };
  const place = (n) => ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'][n] || '';

  function play(c, el) {
    if (cur) cur.stop();
    const box = el.querySelector('#fld'), F = box.querySelector('.field'), P = plan(c.s), mine = plays(c), list = people(c), key = c.s.k, t0 = c.s.t0, time = () => (c.now() - t0 - INTRO) / 1000;
    const rec = (id) => (c.a && c.a[id]) || null, ok3 = W3.ok();
    const pops = popper(F), sg = sign(F), gau = gauge(F, list), sq = mine ? strip(F) : null, pad = el.querySelector('.climb>.cpad'), out = {}; let live = true, raf = 0, V = null, dirty = false, said = 0, went = time() > 0, rv = false;
    // حالي: من آخر ما كتبته إن رجعت في منتصف الجولة
    const old = mine && rec(c.me), M = mine ? { c: C0, i: 0, b: 0, lock: 0, wet: 0, f: null, p: pals(c, c.me) } : null; if (old && old.m) { M.c = old.m.c; M.i = old.m.i; M.b = old.m.b || 0; } if (old && old.f) M.f = old.f;
    const h = () => M.c - D(time()), send = () => { dirty = !c.live(c.me, { c: M.c, i: M.i, b: M.b }); };
    const end = (o) => { if (!mine || M.f) return; const t = time(), n = o ? N : cap(Math.floor(h()), 0, N - 1); M.f = { o, n, t: cap(Math.round(t * 1000), 0, 99999), d: cap(o ? N : Math.max(M.b, n), 0, N) }; c.submit('f', M.f); pad.classList.add('off'); sq.el.hidden = true; };
    const st = (p) => { if (p.me && M) return { c: M.c, f: !!(M.f && M.f.o) }; const a = rec(p.id); return { c: a && a.m ? a.m.c : C0, f: !!(a && a.f && a.f.o) }; };
    const height = (p) => { const s = st(p); return s.f ? N : cap(s.c - D(time()), 0, N); };
    const at = (id) => { const a = V ? V.at(id) : [50, 60]; return [a[0], a[1] > 52 ? Math.max(28, a[1] - 26) : a[1] + 26]; }; // فوق اللاعب، أو تحته إن كان قريبًا من السقف
    const ev = (p, k) => { const v = p.me ? 1 : .25; if (k === 'slip') { if (!p.me) Snd.play('thud', .2, 1.5); } else if (k === 'wet') { Snd.play('splash', v, p.me ? 1 : 1.25); if (p.me) { pops(at(p.id), pick(SAY.wet), 'blue'); buzz([30, 40, 60]); } } else if (k === 'top') { Snd.play('cup', v); if (p.me) { Snd.play('stamp'); pops(at(p.id), pick(SAY.top), 'gold', 2200); buzz(50); } else pops(at(p.id), `${c.nm(p.id)} وصل!`, 'mini', 1400); } };

    function press(d) {
      if (!live || !mine || M.f || !ok3) return; const t = time(), b = pad.querySelector(`[data-d="${d}"]`);
      if (t < 0 || t >= PLAY || M.wet || c.now() < M.lock) return;
      const want = P.q[M.i % P.q.length], need = flip(P, t) ? (want + 2) % 4 : want, good = d === need;
      if (!good && turned(P, t) && d === (need + 2) % 4) return;
      b.classList.remove('hit', 'bad'); void b.offsetWidth; b.classList.add(good ? 'hit' : 'bad'); clearTimeout(out[d]); out[d] = setTimeout(() => b.classList.remove('hit', 'bad'), good ? 90 : 300);
      if (good) { M.c++; M.i++; M.b = Math.max(M.b, cap(Math.floor(h()), 0, N)); Snd.play('card', .75, .9 + h() / N * .5); buzz(8); if (h() >= N) end(1); }
      else { M.c -= 2; M.lock = c.now() + LOCK; sq.bad(); Snd.play('stick', .8, .8); Snd.play('thud', .7, 1.2); buzz([20, 30, 40]); if (c.now() - said > 1500) { said = c.now(); pops(at(c.me), pick(SAY.slip), 'red', 1000); } }
      send(); sq.set(P, M.i, good); hud();
    }
    const hud = () => { if (!mine) return; const a = pad.querySelector('.ca b'), z = pad.querySelector('.cb b'), n = M.f ? M.f.n : cap(Math.floor(h()), 0, N); if (a.textContent !== '' + n) a.textContent = n; const by = (p) => { const x = rec(p.id); return x && x.f && x.f.o ? 1e6 - x.f.t : height(p); }, mv = M.f && M.f.o ? 1e6 - M.f.t : Math.max(0, h()), r = list.filter((p) => !p.me && by(p) > mv + .001).length, w = place(r); if (z.textContent !== w) z.textContent = w; };

    function frame() {
      if (!live) return; raf = requestAnimationFrame(frame); if (c.s.k !== key || c.s.ph !== 'play') return; const t = time();
      if (!went && t >= 0) { went = true; if (mine) { pops([50, 45], 'اطلع اطلع!', 'gold', 1100); Snd.play('slide', .8, 1.2); } }
      const r = P.rev.find(([a, b]) => t >= a - WARN && t < b), m = !r || t >= PLAY ? '' : t < r[0] ? 'warn' : 'rev'; sg(M && M.f ? '' : m, r ? (r[1] - t) / (r[1] - r[0]) : 0);
      if ((m === 'rev') !== rv) { rv = m === 'rev'; Snd.play(rv ? 'lid' : 'page', 1, rv ? .8 : 1.2); if (pad) pad.classList.toggle('rv', rv); if (rv) buzz([40, 40, 40]); else if (t < PLAY) pops([50, 24], 'رجعت عادي', 'mini', 1000); }
      if (mine && !M.f && t > 0 && t < PLAY) {
        const k = pals(c, c.me); if (k > M.p && !M.wet) { M.c += PULL * (k - M.p); M.p = k; Snd.play('win', .5, 1.2); buzz([20, 20, 20]); pops(at(c.me), 'خويك سحبك!', 'gold', 1500); send(); if (h() >= N) return end(1); }
        if (M.wet) { if (c.now() >= M.wet) { M.wet = 0; M.c = Math.floor(D(t)) + 2; send(); } }
        else if (h() <= 0) { M.wet = c.now() + WET; if (!V) Snd.play('splash'); }
      }
      if (dirty && c.now() - t0 < TIME) send();
      gau(list.map(height)); hud();
    }
    const down = (e) => { const b = e.target.closest('[data-d]'); if (!b) return; e.preventDefault(); press(+b.dataset.d); };
    const tap = (e) => { const b = e.detail === 0 && e.target.closest('[data-d]'); if (b) press(+b.dataset.d); }; // لوحة المفاتيح وقارئ الشاشة
    const KEY = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 }, keyd = (e) => { const d = KEY[e.code]; if (d === undefined || e.ctrlKey || e.metaKey || e.altKey || !document.getElementById('sheet').hidden) return; e.preventDefault(); if (!e.repeat) press(d); };
    if (mine && ok3) { pad.addEventListener('pointerdown', down); pad.addEventListener('click', tap); pad.oncontextmenu = (e) => e.preventDefault(); addEventListener('keydown', keyd); sq.set(P, M.i); }
    if (M && M.f) { pad.classList.add('off'); sq.el.hidden = true; }
    if (!ok3) { F.insertAdjacentHTML('beforeend', '<p class="cno3">جوالك ما يدعم هالجولة</p>'); if (pad) pad.classList.add('off'); }
    else Sets.open('golf').then((K) => { if (!live || !box.isConnected) return; V = scene(K, F.querySelector('.layer'), { list, st, D: () => D(time()), rev: () => rv, tv: c.tv, from: time() < -.8 && !still ? N - 6 : undefined, low: () => (mine && F.clientHeight ? 84 / F.clientHeight : 0), ev }); api.V = V; }).catch((e) => console.warn('[khabsa] 3d', e && e.message));
    const left = -time() * 1000 + 300; if (left > 900 && ok3) { const d = document.createElement('div'); d.className = 'intro'; d.innerHTML = `<b>${G.name}</b><span>${mine ? 'اضغط نفس السهم واطلع' : 'مين يوصل العلم أول؟'}</span>`; F.append(d); setTimeout(() => d.remove(), left); }
    if (mine) c.onTimeout(() => { if (M.f) return; if (!ok3) { M.f = { o: 0, n: 0, t: 0, d: 0 }; c.submit('f', M.f); return; } const w = M.wet; end(0); if (!w) pops([50, 40], 'خلص الوقت!', 'red', 2000); });
    const api = cur = { M, P, press, time, h, V: null, stop() { if (!live) return; live = false; cancelAnimationFrame(raf); removeEventListener('keydown', keyd); Object.values(out).forEach(clearTimeout); if (V) V.stop(); if (cur === api) cur = null; } };
    raf = requestAnimationFrame(frame);
  }

  // الفرق: كل خوي وصل القمة يسحب الباقين من فريقه 3 درجات
  const PULL = 3, pals = (c, me) => (Core.vs(c.s) ? Core.actOf(c.s).filter((i) => Core.mate(c.s, i, me) && c.a && c.a[i] && c.a[i].f && c.a[i].f.o).length : 0);
  // الآلي: سرعة ثابتة لكل واحد، ويتلخبط أكثر وقت المقلوب
  function bot(c, id, m, late) {
    if (m.f) return; const P = plan(c.s), now = c.now(), t = (now - c.s.t0 - INTRO) / 1000, x = c.a && c.a[id];
    if (!m.on) { m.on = 1; const o = x && x.m; m.c = o ? o.c : C0; m.i = o ? o.i : 0; m.b = o ? o.b || 0 : 0; m.wet = 0; m.p = pals(c, id); m.r = 2.2 + Core.rng(id + c.s.seed + c.s.k)() * 1.2; m.at = Math.max(now, c.s.t0 + INTRO) + 350 + Math.random() * 500; }
    const h = () => m.c - D(t), fin = (o) => { m.f = 1; const n = o ? N : cap(Math.floor(h()), 0, N - 1); c.put(id, 'f', { o, n, t: cap(Math.round(t * 1000), 0, 99999), d: cap(o ? N : Math.max(m.b, n), 0, N) }); }, was = m.c;
    if (late) return fin(0); if (t < 0) return;
    if (m.wet) { if (now < m.wet) return; m.wet = 0; m.c = Math.floor(D(t)) + 2; m.at = now + 250 + Math.random() * 300; }
    { const k = pals(c, id); if (k > m.p) { m.c += PULL * (k - m.p); m.p = k; } }
    while (m.at <= now) { const u = (m.at - c.s.t0 - INTRO) / 1000; if (m.c - D(u) <= 0) break; const r = flip(P, u), sw = P.rev.some(([a, b]) => (u > a + .3 && u < a + 1.4) || (u > b + .3 && u < b + .9)), bad = Math.random() < (sw ? .26 : r ? .13 : .055);
      if (bad) m.c -= 2; else { m.c++; m.i++; m.b = Math.max(m.b, cap(Math.floor(h()), 0, N)); }
      m.at += (bad ? LOCK : 0) + 1000 / m.r * (.7 + Math.random() * .6) * (r ? 1.12 : 1); if (h() >= N) break; }
    if (h() <= 0) m.wet = now + WET;
    if (m.c !== was) c.live(id, { c: m.c, i: m.i, b: m.b }); if (h() >= N) fin(1);
  }

  function rank(s, a) {
    const act = Core.actOf(s), v = {}, end = D(PLAY);
    act.forEach((id) => { const x = a && a[id], f = x && x.f, m = x && x.m; v[id] = f ? { o: f.o ? 1 : 0, n: f.n, t: f.t, d: f.d } : { o: 0, n: m ? cap(Math.floor(m.c - end), 0, N - 1) : 0, t: 99999, d: m ? m.b || 0 : 0 }; });
    const cmp = (x, y) => v[y].o - v[x].o || (v[x].o ? v[x].t - v[y].t : v[y].n - v[x].n || v[y].d - v[x].d), ord = act.slice().sort(cmp), pl = {}, half = Math.ceil(act.length / 2);
    ord.forEach((id, i) => { pl[id] = i && cmp(ord[i - 1], id) === 0 ? pl[ord[i - 1]] : i; });
    // الناجح: من وصل، ومعه النصف الأعلى ممن طلعوا فعلًا
    return { ord, place: pl, ok: Object.fromEntries(act.map((id) => [id, v[id].o || (pl[id] < half && (v[id].n || v[id].d)) ? 1 : 0])), n: Object.fromEntries(act.map((id) => [id, v[id].n])) };
  }

  const steps = (n) => (n === 0 ? 'في النهر' : n === 1 ? 'درجة وحدة' : n === 2 ? 'درجتين' : n <= 10 ? `${n} درجات` : `${n} درجة`);
  const UI = {
    get cur() { return cur; }, stop() { if (cur) cur.stop(); }, play, bot, update() {},
    html(c) { style(); const me = plays(c); return `<div class="climb ${me ? '' : 'w'}"><div id="fld">${fieldHTML}</div>${me ? padHTML(`<div class="ca"><b>0</b>من ${N} درجة</div><div class="cb">مركزك<b></b></div>`) : c.tv ? '' : '<p class="c">تفرّج عليهم، ودورك الجولة الجاية</p>'}</div>`; },
    show(c) {
      const R = c.s.res, o = R.ord.split(',').filter((i) => c.p[i]), top = o[0], any = R.ok[top], me = c.me && R.ok[c.me] !== undefined, pos = o.indexOf(c.me), h = Core.rng(c.s.k + 'v')(), pk = (a) => a[Math.floor(h * a.length)], f = (i) => c.a && c.a[i] && c.a[i].f;
      const t = !any ? 'السلّم غلبكم كلكم!' : me && pos === 0 ? pk(['أنت ملك السلّم!', 'كفو يا متسلّق!', 'فوووق! أنت الأول']) : me && pos === o.length - 1 && o.length > 2 ? pk(['السلّم غلبك!', 'النهر اشتاق لك', 'رجولك تلخبطت']) : `${c.nm(top)} ملك السلّم`;
      const lose = o.length > 2 || !any ? o[o.length - 1] : null, sub = (i) => (R.n[i] >= N ? `وصل القمة${f(i) ? ` في ${(f(i).t / 1000).toFixed(1)} ثانية` : ''}` : steps(R.n[i]));
      return `<h1>${t}</h1><div class="res" style="--n:${o.length}">${o.map((i, n) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - n) * .28}s"><div class="${i === lose ? 'boxed' : n === 0 && any ? 'fly' : ''}">${Cast.svg(c.p[i].av, i === lose ? 'dizzy' : n === 0 ? 'happy' : R.ok[i] ? 'wink' : 'idle', i !== lose)}${i === lose ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)}<small>${sub(i)}</small></span>${R.done ? `<span class="pt">+${R.gain[i] || 0}</span>` : ''}</div>`).join('')}</div>`;
    }
  };

  /* ---------- الشرح: نفس المشهد ونفس الشريط، ويد تضغط ---------- */
  const STEPS = ['اضغط نفس السهم', 'الدرج ينزّلك للنهر!', 'انقلب؟ اضغط العكس'];
  function demo(root, av, wait, av2 = '61') {
    style(); if (cur) cur.stop();
    root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm">${fieldHTML}</div>`;
    const F = root.querySelector('.field'), P = { q: [0, 1, 0, 3, 1, 0, 1, 3, 0, 1, 0, 3, 1, 0] }, t0 = performance.now(), list = [{ id: 'd', me: true, av, col: Cast.COL[+av[1]], name: '' }, { id: 'e', av: av2, col: Cast.COL[+av2[1]], name: '' }], S = { d: { c: 2, f: false }, e: { c: 3, f: false } };
    const DD = () => (performance.now() - t0) / 1000 * .62, sg = sign(F), gau = gauge(F, list), pops = popper(F), sq = strip(F); let live = true, V = null, i = 0, rv = false, iv = 0;
    F.insertAdjacentHTML('beforeend', padHTML('', 'demo')); const pad = F.querySelector('.cpad'), hand = document.createElement('div'); hand.className = 'hand'; hand.innerHTML = '<svg viewBox="0 0 60 70"><path d="M22 34V11c0-7 11-7 11 0v19l17 5c5 2 7 6 6 11l-4 20H22L7 45c-3-6 4-10 8-6z" fill="#FFF6E3" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>'; hand.style.cssText = 'left:50%;top:88%;transition:left .2s steps(5),top .2s steps(5)'; F.append(hand); sq.set(P, 0);
    const st = (k) => { const h = root.querySelector('#dt'); if (!h) return; h.textContent = STEPS[k]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= k)); };
    const tap = (ms, d, good = true) => { const b = pad.querySelector(`[data-d="${d}"]`); wait(ms - 230, () => { const f = F.getBoundingClientRect(), r = b.getBoundingClientRect(); hand.style.left = (r.left + r.width / 2 - f.left) / f.width * 100 + '%'; hand.style.top = (r.top + r.height * .6 - f.top) / f.height * 100 + '%'; });
      wait(ms, () => { if (!live) return; b.classList.add(good ? 'hit' : 'bad'); wait(ms + 200, () => b.classList.remove('hit', 'bad')); if (good) { S.d.c++; i++; sq.set(P, i, true); Snd.play('card', .6); } else { S.d.c -= 2; sq.bad(); Snd.play('thud', .7, 1.2); } }); };
    [900, 1450, 2000, 2500, 3000].forEach((ms, k) => tap(ms, P.q[k]));
    wait(3500, () => st(1)); wait(5700, () => { S.e.c = Math.floor(DD()) + 2; }); tap(5300, 0); tap(5750, 1);
    wait(6200, () => { st(2); rv = true; sg('rev', 1); pad.classList.add('rv'); Snd.play('lid'); }); [6900, 7500, 8100, 8600].forEach((ms, k) => tap(ms, (P.q[7 + k] + 2) % 4));
    iv = setInterval(() => { if (!F.isConnected) return api.stop(); const d = DD(); gau(list.map((p) => cap(S[p.id].c - d, 0, N) * 2.4)); if (rv) sg('rev', cap(1 - (performance.now() - t0 - 6200) / 3300, 0, 1)); }, 100);
    const api = cur = { stop() { if (!live) return; live = false; clearInterval(iv); if (V) V.stop(); if (cur === api) cur = null; } };
    if (W3.ok()) Sets.open('golf', root).then((K) => { if (!live || !F.isConnected) return; V = scene(K, F.querySelector('.layer'), { list, st: (p) => S[p.id], D: DD, rev: () => rv, low: () => .4, ev: (p, k) => { if (k === 'wet') { Snd.play('splash', .7); pops([68, 42], 'بلللت!', 'blue'); } } }); }).catch(() => {});
    return api;
  }

  const G = { id: 'climb', name: 'سلّم بالمقلوب', time: TIME, STEPS, N, D, plan, rank, demo, ui: UI,
    RULES: ['السلّم ينزل للنهر، وكل سهم صح يطلّعك درجة', 'السهم الغلط يزلقك درجتين، والنهر يبللك ويرجّعك من تحت', 'إذا انقلب السلّم أحمر اضغط عكس السهم', 'الأول من يوصل العلم، وإن خلص الوقت فالأعلى'],
    done: (x) => !!(x && x.f), badge: (x) => (x && x.f ? x.f.n : x && x.m && cur && cur.time ? cap(Math.floor(x.m.c - D(cur.time())), 0, N) : '') };
  G.vs = { tip: 'نجمع درجات الفريق، واللي يوصل القمة يسحب خوياه 3 درجات', unit: 'درجة', score: (s, a, fin) => { const e = D(fin || !cur || !cur.time ? PLAY : cur.time()); return Core.sum(s, (i) => { const x = (a && a[i]) || {}, f = x.f; return f ? f.n + (f.o ? 10 * Math.max(0, 1 - f.t / 1000 / PLAY) : 0) : x.m ? cap(Math.floor(x.m.c - e), 0, N) : 0; }); } };
  G.lead = true; Core.reg(G);
})();
