/* =========================================================
   خبصة | فيها ملح
   مجلس طين في أشيقر، والجميع حول صينية شاي. كل واحد يملّح كوبًا بالسر، ثم يختار كوبه علنًا، ثم يشرب الجميع معًا.
   أربع شربات، ولا أحد يخرج. نقطة لمن شرب نظيفًا، ونقطتان عن كل من شرب ملحك.
   السر لا يُكتب في الغرفة: يُرسل «ختم» الملح فقط (تجزئة مع رقم عشوائي)، ويُكشف الأصل بعد القفل، وكل جهاز يتحقق من الختم.
     s/r0 , s/r1   ختم ملح 1 و2 في الشربة r {a,b,c}        s/r3 , s/r4  كشفه {c الكوب, a,b,d,e العشوائي}
     s/r2          كوبي النهائي {c, t وقت مسكه}            m  {r, c كوبي الآن أو -1, t, p العبارة, q وقتها}
   الكوب لمن مسكه أولًا (أصغر t). الحساب كله في tally وهي دالة صافية من سجل الجولة.
   ========================================================= */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('../core.js'));
  else make(root.Core, true);
})(typeof self !== 'undefined' ? self : this, function (Core, web) {
  'use strict';
  const LEAD = 1700, SALT = 6000, PICK = 8000, SIP = 4000, ONE = SALT + PICK + SIP, RS = 4, END = LEAD + ONE * RS, TIME = END + 1300;
  const OPEN = 750, SHOW = 1750, PEEK = 700;                    // بعد القفل: وقت الكشف، ووقت ظهور النتيجة. وبعد التمليح: وقت كشف كوب للجميع
  // تصعيد الشربات: ملحان لكل واحد (إلى 5 لاعبين، وبعدها يصير كل كوب مملّحًا)، ولفّ الصينية، وكوب ينكشف للكل
  const many = (n, r) => (r > 1 && n < 6 ? 2 : 1), turns = (n, r) => r === 1 || r === 3 || (r === 2 && n > 5), BARE = [0, 0, 0, 1];
  const cupsFor = (n) => n + 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (a) => a[Math.random() * a.length | 0];
  const at = (t) => { if (t < LEAD) return { r: 0, ph: 'lead', u: t, of: LEAD }; const r = Math.floor((t - LEAD) / ONE), u = (t - LEAD) % ONE; if (r >= RS) return { r: RS - 1, ph: 'end', u: t - END + SIP, of: SIP }; return u < SALT ? { r, ph: 'salt', u, of: SALT } : u < SALT + PICK ? { r, ph: 'pick', u: u - SALT, of: PICK } : { r, ph: 'sip', u: u - SALT - PICK, of: SIP }; };
  const lockAt = (r) => LEAD + r * ONE + SALT + PICK;

  /* ---------- الختم: SHA-256 مختصرة ---------- */
  const KC = [], H0 = []; { let n = 2, i = 0; const fr = (x) => ((x - Math.floor(x)) * 4294967296) | 0; while (i < 64) { let p = true; for (let j = 2; j * j <= n; j++) if (n % j === 0) { p = false; break; } if (p) { if (i < 8) H0[i] = fr(Math.pow(n, 1 / 2)); KC[i++] = fr(Math.pow(n, 1 / 3)); } n++; } }
  function sha(str) {
    const b = [...str].map((c) => c.charCodeAt(0) & 255), L = b.length * 8; b.push(128); while (b.length % 64 !== 56) b.push(0); for (let i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (L >>> (i * 8)) & 255);
    const H = H0.slice(), W = [], R = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < b.length; o += 64) {
      for (let i = 0; i < 16; i++) W[i] = (b[o + i * 4] << 24) | (b[o + i * 4 + 1] << 16) | (b[o + i * 4 + 2] << 8) | b[o + i * 4 + 3];
      for (let i = 16; i < 64; i++) { const x = W[i - 15], y = W[i - 2]; W[i] = (W[i - 16] + (R(x, 7) ^ R(x, 18) ^ (x >>> 3)) + W[i - 7] + (R(y, 17) ^ R(y, 19) ^ (y >>> 10))) | 0; }
      let [a, c, d, e, f, g, h, k] = H; for (let i = 0; i < 64; i++) { const t1 = (k + (R(f, 6) ^ R(f, 11) ^ R(f, 25)) + ((f & g) ^ (~f & h)) + KC[i] + W[i]) | 0, t2 = ((R(a, 2) ^ R(a, 13) ^ R(a, 22)) + ((a & c) ^ (a & d) ^ (c & d))) | 0; k = h; h = g; g = f; f = (e + t1) | 0; e = d; d = c; c = a; a = (t1 + t2) | 0; }
      [a, c, d, e, f, g, h, k].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
    }
    return H.map((v) => v >>> 0);
  }
  const seal = (s, id, r, q, o) => { const h = sha([s.seed, s.k, id, r, q, o.c, o.a, o.b, o.d, o.e].join('|')); return { a: h[0] % 1e6, b: h[1] % 1e6, c: h[2] % 1e6 }; };
  const secret = (c) => { const v = new Uint32Array(4); crypto.getRandomValues(v); return { c, a: v[0] % 1e6, b: v[1] % 1e6, d: v[2] % 1e6, e: v[3] % 1e6 }; };

  /* ---------- الحكم: دوال صافية من السجل ---------- */
  const slot = (a, i, k) => { const x = a && a[i] && a[i].s; return (x && x[k]) || null; }, okd = {};
  // أكواب مملّحة كُشف عنها حتى الآن: { كوب: [من ملّحه] }. الختم الذي لا يطابق لا يُحسب
  function salts(s, a, r) {
    const N = cupsFor(Core.actOf(s).length), o = {};
    const M = many(Core.actOf(s).length, r); Core.actOf(s).forEach((i) => { for (let q = 0; q < M; q++) { const h = slot(a, i, r * 10 + q), v = slot(a, i, r * 10 + 3 + q); if (!h || !v || !(v.c >= 0 && v.c < N)) continue; const key = [s.seed, s.k, i, r, q, v.c, v.a, v.b, v.d, v.e, h.a, h.b, h.c].join(); if (okd[key] === undefined) { const w = seal(s, i, r, q, v); okd[key] = w.a === h.a && w.b === h.b && w.c === h.c; } if (okd[key] && !(o[v.c] || []).includes(i)) (o[v.c] = o[v.c] || []).push(i); } });
    return o;
  }
  // من يشرب ماذا: الأسبق يأخذ كوبه، ومن سُبق يأخذ كوبًا فاضيًا بترتيب ثابت
  function drinks(s, a, r) {
    const l = Core.actOf(s), N = cupsFor(l.length), o = {}, used = {}, rest = [], f = l.map((i) => ({ i, v: slot(a, i, r * 10 + 2) })).filter((x) => x.v).sort((x, y) => x.v.t - y.v.t || (x.i < y.i ? -1 : 1));
    f.forEach(({ i, v }) => { if (v.c >= 0 && v.c < N && !used[v.c]) { used[v.c] = 1; o[i] = v.c; } else rest.push(i); });
    const free = Core.shuffle([...Array(N).keys()], Core.rng(s.seed + s.k + 'free' + r)).filter((c) => !used[c]); rest.forEach((i, k) => { o[i] = free[k]; }); return o;
  }
  function sip(s, a, r) { const S = salts(s, a, r), D = drinks(s, a, r), o = {}; Core.actOf(s).forEach((i) => { o[i] = { cup: D[i], bad: D[i] === undefined ? [] : S[D[i]] || [], pts: 0, got: [] }; }); Object.keys(D).forEach((i) => { const b = S[D[i]] || []; if (!b.length) o[i].pts += 1; b.forEach((j) => { if (j !== i && !Core.mate(s, i, j)) { o[j].pts += 2; o[j].got.push(i); } }); }); return o; }
  // مجموع كل لاعب حتى الشربة n: p نقاط، z شربات مالحة، v ضحايا
  function tally(s, a, n = RS) { const o = {}; Core.actOf(s).forEach((i) => { o[i] = { p: 0, z: 0, v: 0 }; }); for (let r = 0; r < n; r++) { const q = sip(s, a, r); Object.keys(o).forEach((i) => { o[i].p += q[i].pts; o[i].v += q[i].got.length; if (q[i].bad.length) o[i].z++; }); } return o; }
  const bare = (s, r) => (BARE[r] ? Math.floor(Core.rng(s.seed + s.k + 'bare' + r)() * cupsFor(Core.actOf(s).length)) : -1);
  function rank(s, a) {
    const l = Core.actOf(s), T = tally(s, a), here = (i) => !!(a && a[i] && (a[i].f || a[i].s)), cmp = (x, y) => here(y) - here(x) || T[y].p - T[x].p || T[x].z - T[y].z;
    const ord = l.slice().sort((x, y) => cmp(x, y) || (x < y ? -1 : 1)), place = {}, ok = {}, n = {}; ord.forEach((i, k) => { place[i] = k && !cmp(ord[k - 1], i) ? place[ord[k - 1]] : k; ok[i] = place[i] === 0 || (T[i].p > 0 && here(i)) ? 1 : 0; n[i] = T[i].p; });
    return { ord, place, ok, n };
  }
  const L = { LEAD, SALT, PICK, SIP, ONE, RS, END, TIME, many, turns, BARE, OPEN, SHOW, cupsFor, at, lockAt, sha, seal, salts, drinks, sip, tally, rank, bare };
  if (!web) return L;

  /* ---------- المشهد ---------- */
  const buzz = (n) => { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };
  const CSS = `<style>#fld .field{container-type:inline-size;background:#D9A66A}.sa-top{position:absolute;top:8px;left:50%;width:max-content;transform:translateX(-50%) rotate(-1deg);background:#FFF6E3;color:#2B2118;border:3px solid #2B2118;padding:1px 16px 11px;z-index:2;white-space:nowrap;pointer-events:none;font:400 clamp(20px,6.6cqw,50px)/1.2 Lalezar,Tahoma,sans-serif}.sa-top u{position:absolute;inset:auto 0 0;height:8px;border-top:2.5px solid #2B2118;background:#fff}.sa-top u::before{content:"";display:block;height:100%;background:#4DB2E3;transform-origin:100% 50%;transform:scaleX(var(--v,0))}.sa-top.hot u::before{background:#F0705A}.sa-top.new{animation:sa .28s steps(5)}
.sa-n{position:absolute;bottom:8px;inset-inline-start:8px;background:#FFF6E3;border:3px solid #2B2118;color:#2B2118;padding:0 10px 2px;font-size:15px;font-weight:700;pointer-events:none;z-index:2}
.under.sa{min-height:36px;font-size:16px}.under.sa .row2{display:grid;grid-template-columns:1.22fr 1.05fr 1.08fr .95fr;gap:5px;width:100%}.under.sa .row2[hidden]{display:none}.under.sa .row2 button{height:36px;padding:0 2px 3px;border:3px solid var(--ink);background:var(--cream);color:var(--ink);font-weight:700;font-size:clamp(11.5px,3.45vw,16px);line-height:1;font-family:inherit;box-shadow:2px 3px 0 var(--sh);white-space:nowrap}.under.sa .row2 button:active{transform:translateY(2px);box-shadow:none}.under.sa .row2 button:disabled{opacity:.5}.under.sa>span{background:var(--cream);color:var(--ink);border:2.5px solid var(--ink);padding:1px 10px 3px;font-weight:700;text-shadow:none}
body.tv .sa-n{font-size:24px}@keyframes sa{0%{transform:translateX(-50%) scale(1.2) rotate(4deg)}}</style>`;
  const SAYS = ['كوبي نظيف', 'لا تلمسه!', 'أنا ملّحته', 'ثق فيني'], TEA = '#C8742A', CZ = 1.9; // عبارات جاهزة، لون الشاي، مركز الصينية

  /* view(host, K, { ids: [{ id, av, name, me }], N, now, st(t) → { ph, r, u, of, rot, hold {id: كوب}, mine [أكوابي المملّحة], done {id}, res نتيجة الشربة أو null, salts, peek { c, bad } أو null }, say(ev, x), chip(s) })
     تعرض ما يعطى لها فقط */
  function view(host, K, o) {
    host.innerHTML = `${CSS}<div class="field"><div class="layer"></div><div class="sa-top" role="status"><span>استعدوا</span><u></u></div><div class="sa-n" hidden></div><div class="pops"></div></div>`;
    const F = host.querySelector('.field'), { T, C } = K, E = Land(K), P = E.P, still = K.still, n = o.ids.length, N = o.N, Q = Core.room(n), SC = .98 * Q, S = K.stage(F.querySelector('.layer'), { ground: false, dome: false, theme: { sky: '#C99459', bounce: '#f0c890', sun: '#ffe9c2' }, fov: 34, reach: 13 }), top = F.querySelector('.sa-top'), pops = F.querySelector('.pops'), add = (x) => { S.add(x); return x; };
    S.scene.fog.near = 60; S.scene.fog.far = 120;
    /* المجلس: أرض بسجاد سدو، وجدران طين بزخرفة جص وفتحات مثلثة وباب نجدي ووجار */
    const B = Rkn.open(K, S, 'salt'), fix = new T.Group(), put = (x, a, y, z, ry = 0) => { fix.add(K.at(x, a, y, z, ry)); return x; }, BW = -7.4; let X = null; // المجلس من بلندر (sets/salt.js)، وما يلي شكله القديم إن لم تصل القطع
    if (!B) {
    const rug = K.canvasTex(1024, 1024, (x, w) => {
      x.fillStyle = '#C08A52'; x.fillRect(0, 0, w, w); const a = 90, b = w - 90; x.fillStyle = '#2B2118'; x.fillRect(a - 8, a - 8, b - a + 16, b - a + 16); x.fillStyle = '#B8352B'; x.fillRect(a, a, b - a, b - a);
      const band = (y, h, bg, fg, k) => { x.fillStyle = bg; x.fillRect(a, y, b - a, h); x.fillStyle = fg; for (let i = 0; i < k; i++) { const u = (b - a) / k, c = a + (i + .5) * u; x.beginPath(); x.moveTo(c, y + 5); x.lineTo(c + u * .42, y + h / 2); x.lineTo(c, y + h - 5); x.lineTo(c - u * .42, y + h / 2); x.fill(); } };
      [[a + 14, 46], [b - 60, 46], [a + 250, 34], [b - 284, 34]].forEach(([y, h], i) => band(y, h, '#2B2118', i % 2 ? '#F7C94B' : '#FFF6E3', i < 2 ? 16 : 22)); x.fillStyle = '#FFF6E3'; [a + 70, b - 78, a + 240, b - 246, a + 292, b - 298].forEach((y) => x.fillRect(a, y, b - a, 7));
      x.strokeStyle = '#2B2118'; x.lineWidth = 7; for (let i = a; i < b; i += 26) { x.beginPath(); x.moveTo(i, a - 34); x.lineTo(i, a - 8); x.moveTo(i, b + 8); x.lineTo(i, b + 34); x.stroke(); } });
    const floor = new T.Mesh(new T.PlaneGeometry(17, 17), new T.MeshToonMaterial({ map: rug, gradientMap: K.mat('#fff').gradientMap })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, .6); floor.receiveShadow = true; add(floor);
    put(K.box(40, .4, 40, '#C08A52', 0), 0, -.24, 0); put(K.box(17, 7, .5, P.clayL), 0, 3.5, BW); [-1, 1].forEach((s) => put(K.box(.5, 7, 15, P.clay), s * 8.3, 3.5, 0));
    [[1.15, .16], [4.55, .16], [5.65, .16]].forEach(([y, h]) => put(K.box(16.4, h, .12, P.plas, .04), 0, y, BW + .3)); for (let i = 0; i < 15; i++) { const m = E.tri(.72, .74, P.plas); put(m, -7.35 + i * 1.05, 4.68, BW + .3); } for (let i = 0; i < 9; i++) put(E.tri(.4, .46, '#8FD0E8'), -6.4 + i * 1.6, 5.98, BW + .3);
    // باب نجدي منقوش
    put(K.box(2.7, 3.7, .2, P.wood2), 2.9, 1.85, BW + .3); put(E.door(2.2, 3.35, '#9C5F31'), 2.9, 0, BW + .42); [[.8, C.yel], [1.7, C.red], [2.6, P.teal]].forEach(([y, c]) => [-.62, 0, .62].forEach((x) => { const d = K.box(.32, .32, .05, c, .03); d.rotation.z = Math.PI / 4; put(d, 2.9 + x, y, BW + .62); d.rotation.z = Math.PI / 4; }));
    // الوجار: رف ودلال ونار
    put(K.box(4.2, .9, 1.3, P.plas), -4.1, .45, BW + .9); put(K.box(3.4, 2.3, .3, P.clay2), -4.1, 2, BW + .4); [1.62, 2.5].forEach((y) => put(K.box(3.1, .12, .55, P.plas, .04), -4.1, y, BW + .72)); [-5.2, -4.4, -3.6, -2.95].forEach((x, i) => put(E.dallah(.5 + (i % 2) * .1), x, .9, BW + .95)); [-5, -4.1, -3.2].forEach((x, i) => put(K.cyl(.2, .15, .42, [C.red, P.teal, C.yel][i], 12, .05), x, 1.9, BW + .75));
    [[-7.4, -5.6], [7.4, -5.6]].forEach(([x, z]) => put(E.lantern(2.6), x, 0, z));
    // مساند على الجدار
    [-1, 1].forEach((s) => { for (let i = 0; i < 4; i++) { const q = K.rbox(.7, 1.05, 1.9, i % 2 ? '#8E2C25' : C.red, .2); put(q, s * 7.55, .55, -4.6 + i * 2.5); } });
    }
    const TR = N > 8 ? 3.3 : 1.35 + N * .22; // نصف قطر الصينية
    // لكل لاعب مخدة يجلس عليها
    const span = n === 2 ? .62 : Math.min(2.1, .5 + n * .17), RX = TR + (n > 5 ? 1.25 : 1.7), RZ = TR + (n > 5 ? 2.6 : 1.9), arc = [0]; for (let i = 1; i <= 200; i++) { const a = i / 200 * span, b = (i - 1) / 200 * span; arc.push(arc[i - 1] + Math.hypot((Math.sin(a) - Math.sin(b)) * RX, (Math.cos(a) - Math.cos(b)) * RZ)); } // مسافات متساوية على القوس
    const seat = o.ids.map((_, i) => { const k = n === 1 ? 0 : 2 * i / (n - 1) - 1, d = Math.abs(k) * arc[200], j = arc.findIndex((v) => v >= d - 1e-6), a = Math.sign(k) * j / 200 * span; return { a, x: Math.sin(a) * RX, z: CZ - Math.cos(a) * RZ }; });
    if (B) X = Sets.salt(S, K, B, { BW, CZ, TR, Q, seats: seat }); else {
    seat.forEach((p, i) => { put(K.cyl(.86 * Q + .12, .95 * Q + .12, .3, i % 2 ? P.teal : C.yel, 18, .06), p.x, .15, p.z); });
    add(K.bake(fix)); [[-7.4, -5.6], [7.4, -5.6]].forEach(([x, z]) => { const g = add(K.glow(4.2, '#FFC24A', .6)); g.position.set(x, 2.8, z + .3); }); { const g = add(K.glow(5, '#FF9A3C', .35)); g.position.set(-4.1, 1.5, BW + 2); }
    }
    // بخار يتصاعد من البراد والأكواب
    const steam = still || X ? [] : [...Array(9)].map((_, i) => { const m = add(K.glow(.7, '#FFF6E3', 0)); m.userData.i = i; return m; });
    // الصينية وما عليها: مجموعة واحدة تلف
    const tray = add(new T.Group()); if (X) tray.add(X.tray); else { const g = K.group(K.at(K.cyl(TR, TR - .22, .22, '#E8B93F', 34), 0, .2), K.at(K.cyl(TR - .22, TR - .22, .03, '#F7D978', 34, 0), 0, .33)); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, m = K.ball(.09, '#FFF1C2', .03); g.add(K.at(m, Math.cos(a) * (TR - .1), .34, Math.sin(a) * (TR - .1))); } tray.add(K.bake(g)); }
    if (N < 9 && X) { X.pot.scale.setScalar(N < 6 ? .74 : 1); X.pot.position.y = .33; tray.add(X.pot); } else if (N < 9) { const g = K.group(K.at(K.ball(.5, '#3F7FB5'), 0, .5), K.at(K.cyl(.3, .36, .16, '#3F7FB5', 16), 0, .98), K.at(K.ball(.1, C.cream, .04), 0, 1.13)), sp = K.cyl(.08, .14, .6, '#3F7FB5', 10, .05); sp.rotation.z = -.8; g.add(K.at(sp, .62, .66)); const h = K.part(new T.TorusGeometry(.32, .06, 8, 16, 3.6), new T.TorusGeometry(.32, .11, 8, 16, 3.6), '#2F5F8A'); h.position.set(-.5, .6, 0); h.rotation.z = 1.4; g.add(h); const b = K.bake(g); b.scale.setScalar(N < 6 ? .62 : .85); b.position.y = .32; tray.add(b); }
    const out = N > 8 ? N - 4 : N, home = [...Array(N)].map((_, i) => (i < out ? [i / out * 6.283 - 1.5708, N > 8 ? 2.6 : TR - .72] : [(i - out) / 4 * 6.283 - .8, 1.02]));
    const cupG = X ? X.cup : () => { const g = K.group(K.at(K.cyl(.5, .5, .07, C.cream, 18, .05), 0, .04), K.at(K.cyl(.38, .28, .72, '#F6E3BE', 18, .06), 0, .46), K.at(K.cyl(.345, .3, .5, TEA, 18, 0), 0, .47), K.at(K.cyl(.33, .33, .02, '#A85A1C', 18, 0), 0, .83)); [.3, .62].forEach((y) => g.add(K.at(K.cyl(.36, .345, .05, C.red, 18, 0), 0, y))); return K.bake(g); };
    const heap = () => K.bake(K.group(K.at(K.cone(.34, .34, '#fff', 12, .05), 0, .17), K.at(K.ball(.08, '#fff', .03), .3, .05, .1), K.at(K.ball(.07, '#fff', .03), -.28, .05, .14)));
    const cups = home.map((_, i) => { const g = add(cupG()), h = add(heap()); h.visible = false; return { i, g, h, x: 0, y: .34, z: 0, l: null, lk: '' }; });
    const sign = (u, k) => { if (u.lk === k) return; u.lk = k; if (u.l) { S.scene.remove(u.l); u.l.material.map.dispose(); u.l.material.dispose(); } const m = k[0], t = k.slice(1); u.l = add(K.label(t, { h: N > 8 ? .7 : .78, top: true, bg: { m: '#fff', b: '#F0705A', g: '#8FDC6A' }[m] || C.yel })); u.l.renderOrder = 7; };
    const shaker = (() => { const g = K.group(K.at(K.cyl(.26, .3, .56, '#F2FBFF', 12, .06), 0, 0), K.at(K.cyl(.2, .27, .2, '#9AA7B0', 12, .06), 0, .38)); const b = K.bake(g); b.visible = false; return add(b); })(); let shk = null;
    const H = o.ids.map((p, i) => { const g = K.hero(p.av); g.scale.setScalar(SC); add(g); const nm = add(K.label(p.me ? 'أنت' : p.name || '', { h: p.me ? .86 : .74, top: true, bg: p.me ? C.yel : C.cream })); nm.visible = !!(p.me || p.name); return { p, g, nm, s: seat[i], sq: 0, was: '' }; });
    let live = true, chipK = '', lastPh = '', shown = -1, peeked = -1, spun = -1, gulp = -1, lit = null;
    const pop = (x, y, z, html, cls = '', ms = 1500) => { const e = document.createElement('div'); e.className = 'say ' + cls; const [l, t] = S.toScreen(x, y, z), m = cls.includes('mini') ? 17 : 27; e.style.left = clamp(l, m, 100 - m) + '%'; e.style.top = clamp(t, 15, 90) + '%'; e.style.animationDuration = ms + 'ms'; e.innerHTML = html; pops.append(e); setTimeout(() => e.remove(), ms); };
    const over = (id, html, cls, ms) => { const h = H.find((q) => q.p.id === id); if (h) pop(h.s.x, 3.05 * Q + .5, h.s.z, html, cls, ms); };
    const hint = add(K.group(new T.Mesh(new T.RingGeometry(.6, .8, 26), new T.MeshBasicMaterial({ color: C.yel })))); hint.children[0].rotation.x = -Math.PI / 2; hint.visible = false;
    S.loop((ts, dt) => {
      if (!live) return; const t = o.now(), s = o.st(t), q12 = Math.floor(ts * 12) / 12, e = 1 - Math.exp(-dt * 11), sipU = s.ph === 'sip' || s.ph === 'end' ? s.u : -1, res = sipU >= SHOW ? s.res : null;
      tray.rotation.y = -s.rot; tray.position.set(0, 0, CZ); if (X) X.tick(ts); steam.forEach((m) => { const i = m.userData.i, u = (ts * .42 + i * .37) % 1, k = i < 3 ? null : cups[(i * 5) % cups.length], x = k ? k.x : 0, z = k ? k.z : CZ, y = k ? k.y + .9 : 1.35; m.position.set(x + Math.sin(u * 5 + i) * .16, y + u * 1.25, z); m.scale.setScalar(.45 + u * .95); m.material.opacity = Math.sin(u * 3.1416) * .22; });
      if (s.ph === 'pick' && s.turn && s.u < 2300 && spun !== s.r) { spun = s.r; o.say('turn', s); }
      if (s.ph === 'pick' && s.peek && peeked !== s.r) { peeked = s.r; o.say('peek', s.peek); }
      if (sipU > 480 && gulp !== s.r) { gulp = s.r; if (sipU < 1500) o.say('gulp', s); }
      cups.forEach((u) => {
        const own = Object.keys(s.hold).find((i) => s.hold[i] === u.i), h = own && H.find((p) => p.p.id === own), a = home[u.i][0] + s.rot, r = home[u.i][1]; let x = Math.cos(a) * r, z = CZ + Math.sin(a) * r, y = .34, tilt = 0, sc = 1;
        if (h) { const k = 1.22 * Q, dx = -Math.sin(h.s.a), dz = Math.cos(h.s.a); x = h.s.x + dx * k; z = h.s.z + dz * k; y = .55; if (sipU >= 0) { const v = clamp(sipU / 420, 0, 1), w = clamp((sipU - 480) / 900, 0, 1), b = clamp((sipU - 1500) / 260, 0, 1), up = v * (1 - b); y = .55 + (.62 * SC + .25) * up; z += (.18 - dz * .32) * up; x -= dx * .3 * up; tilt = -.95 * Math.sin(Math.min(1, w * 1.15) * Math.PI) * up; } }
        u.x += (x - u.x) * (h && sipU < 0 ? e : sipU >= 0 ? 1 - Math.exp(-dt * 20) : e); u.y += (y - u.y) * (sipU >= 0 ? 1 - Math.exp(-dt * 20) : e); u.z += (z - u.z) * (sipU >= 0 ? 1 - Math.exp(-dt * 20) : e); if (!h && s.turn && s.ph === 'pick' && s.u < 2500) { u.x = x; u.z = z; }
        sc = (N > 8 ? .94 : 1.06) * (h ? .95 : 1); u.g.position.set(u.x, u.y, u.z); u.g.scale.setScalar(sc); u.g.rotation.x = tilt;
        const bad = s.salts && s.salts[u.i], pk = s.peek && s.peek.c === u.i, mine = s.mine.includes(u.i), pal = s.pal && s.pal[u.i], k = bad && res ? (h ? `${bad.includes(o.me) && own !== o.me ? 'g' : 'b'}ملح ${bad.slice(0, 2).map((j) => (j === o.me ? 'منك' : j === own ? 'من نفسه' : o.ids.find((q) => q.id === j) ? o.ids.find((q) => q.id === j).name : '؟')).join(' و')}` : 'bملح') : pk && !s.peek.bad ? `g${u.i + 1} نظيف` : pk ? `b${u.i + 1} ملح` : mine ? `m${u.i + 1} ملحك` : pal ? `g${u.i + 1} ملح ${pal}` : `n${u.i + 1}`;
        sign(u, k); u.l.visible = !(sipU >= 0 && sipU < SHOW && h); u.l.position.set(u.x, u.y + (h ? -.06 : 1.32 * sc), u.z + (h ? .75 : 0)); if (h) u.l.position.y = u.y + .12;
        u.h.visible = !!(bad && res && !h); if (u.h.visible) { u.h.position.set(u.x, u.y + .84 * sc, u.z); }
      });
      // رشّ ملحي
      if (shk) { shk.u += dt; const u = cups[shk.c], v = shk.u; shaker.visible = v < 1.05; shaker.position.set(u.x + .5, u.y + 2.5, u.z); shaker.rotation.z = 2.3 + (still ? 0 : Math.sin(v * 26) * .28); if (v < .9 && Math.random() < .5) S.puff(u.x, u.y + 1.5, u.z, ['#fff'], 1, .7); if (v > 1.05) shk = null; } else shaker.visible = false;
      H.forEach((h) => { const g = h.g, id = h.p.id, r = res && res[id], y = .3; h.sq = Math.max(0, h.sq - dt * 1.6); const q = still ? 0 : Math.sin(h.sq * 24) * h.sq * .2, bad = r && r.cup !== undefined && r.bad.length;
        g.position.set(h.s.x + (bad && sipU < SHOW + 900 && !still ? Math.sin(q12 * 50) * .06 : 0), y, h.s.z); g.scale.set(SC * (1 + q), SC * (1 - q), SC * (1 + q)); g.rotation.set(0, -h.s.a * .42, 0);
        const drink = sipU >= 0 && sipU < 1500; g.anim(r ? (r.cup === undefined ? 'idle' : bad ? 'fall' : 'cheer') : h.wv > 0 ? 'wave' : 'idle').mood(r ? (r.cup === undefined ? 'sleep' : bad ? 'sour' : 'happy') : sipU >= SHOW ? 'idle' : s.off && s.off[id] ? 'sleep' : drink ? 'think' : sipU >= 0 ? 'shock' : s.ph === 'salt' && s.done[id] ? 'sly' : h.wv > 0 ? 'sly' : s.ph === 'salt' ? 'think' : 'idle'); h.wv = Math.max(0, (h.wv || 0) - dt); g.tick(ts); if (drink && !still && s.hold[id] !== undefined) Rkn.act.drink(g, Math.min(1, sipU / 320) * Math.min(1, Math.max(0, (1500 - sipU) / 220)), ts); else if (s.ph === 'salt' && s.done[id]) Rkn.act.duck(g, .7, ts + h.s.x);
        h.nm.position.set(h.s.x, y + 2.42 * SC + .3, h.s.z); });
      if (res && shown !== s.r) { shown = s.r; o.say('show', s); H.forEach((h) => { const r = res[h.p.id]; if (!r || r.cup === undefined) return; h.sq = r.bad.length ? 1 : .5; if (sipU > SHOW + 700) return; if (r.bad.length) S.puff(h.s.x, 1.7, h.s.z + .8, ['#fff', '#F2FBFF', '#E6EEF2'], 14, 4); else S.puff(h.s.x, 2.6, h.s.z, [C.yel, '#8FDC6A', C.cream], 6, 3); }); }
      hint.visible = !!(s.free && !still && Math.sin(q12 * 5) > -.4) && lit !== null; if (hint.visible) { const u = cups[lit]; hint.position.set(u.x, u.y + .04, u.z); }
      const c = o.chip(s), ck = c[0] + s.ph + s.r; if (ck !== chipK) { chipK = ck; top.firstChild.textContent = c[0]; top.classList.remove('new'); void top.offsetWidth; top.classList.add('new'); } const lf = clamp(1 - s.u / s.of, 0, 1); top.style.setProperty('--v', (Math.ceil(lf * 40) / 40).toFixed(3)); top.classList.toggle('hot', s.of - s.u < 2000 && (s.ph === 'salt' || s.ph === 'pick'));
      if (lastPh !== s.ph + s.r) { lastPh = s.ph + s.r; o.say(s.ph, s); const nn = F.querySelector('.sa-n'); nn.hidden = !!o.demo || s.ph === 'lead'; nn.textContent = `الشربة ${s.r + 1} من ${RS}`; }
    });
    const mx = Math.max(TR, ...seat.map((p) => Math.abs(p.x) + .95 * Q)) + .1; S.fit([[-mx, 0, CZ + 1], [mx, 0, CZ + 1], [0, 0, CZ + TR + 1.1], [-mx, 2.2, CZ - 1.5], [mx, 2.2, CZ - 1.5], [0, 4.4, CZ - RZ - .6]], [0, 1.02, .92], .012);
    const near = (e, list) => { const b = F.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top; let m = null, d = 1e9; list.forEach((i) => { const u = cups[i], [x, y] = S.toScreen(u.x, u.y + .5, u.z), q = Math.hypot(x / 100 * b.width - px, y / 100 * b.height - py); if (q < d) { d = q; m = i; } }); return d < Math.max(46, b.width * .13) ? m : null; };
    return { S, F, H, cups, pop, over, near, wave(id) { const h = H.find((q) => q.p.id === id); if (h) h.wv = 1.3; }, sprinkle(c) { shk = { c, u: 0 }; }, set lit(v) { lit = v; }, stop() { if (!live) return; live = false; S.stop(); } };
  }
  // زاوية الصينية: تلف في الشربتين الثانية والرابعة
  const spin = (s, t) => { let a = 0; const n = at(t); for (let r = 0; r <= n.r; r++) if (turns(Core.actOf(s).length, r)) { const q = Core.rng(s.seed + s.k + 'turn' + r)(), full = (q < .5 ? -1 : 1) * (2.2 + q * 2.4), u = r < n.r ? 1 : n.ph === 'pick' ? clamp(n.u / 2200, 0, 1) : n.ph === 'sip' || n.ph === 'end' ? 1 : 0; a += full * (u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)); } return a; };
  const sounds = (ev) => { if (ev === 'salt') { Snd.play('cup', .8, 1.1); } if (ev === 'pick') Snd.play('card', .8); if (ev === 'sip') Snd.play('stamp', .8, .9); if (ev === 'turn') Snd.play('slide', .7, .8); if (ev === 'gulp') { Snd.play('cup', .7, .8); setTimeout(() => Snd.play('cup', .6, .7), 330); } if (ev === 'peek') Snd.play('tape', .8, 1.2); };

  /* ---------- اللعب ---------- */
  const plays = (c) => !!c.me && Core.actOf(c.s).includes(c.me);
  let cur = null, eng = null, gen = 0;
  // خزنة الأسرار: تبقى في هذا المتصفح فقط حتى يُكشف الملح، وتصمد بعد تحديث الصفحة
  const box = { get(k) { try { return JSON.parse(sessionStorage.getItem('khabsa-salt') || 'null') || {}; } catch { return box.m || {}; } }, set(v) { box.m = v; try { sessionStorage.setItem('khabsa-salt', JSON.stringify(v)); } catch { /* تجاهل */ } } };
  function engine(c) {
    const key = c.s.seed + c.s.k, ids = Core.actOf(c.s), N = cupsFor(ids.length), now = () => c.now() - c.s.t0; let v = box.get(); if (v.k !== key) { v = { k: key, o: {} }; box.set(v); } const vault = v.o, sent = {};
    const act = (i) => (c.a && c.a[i]) || {}, write = (i, path, x) => (i === c.me ? c.submit(path, x) : c.put(i, path, x));
    const has = (i, k) => !!slot(c.a, i, k) || !!sent[i + k], once = (i, k, x) => { if (has(i, k)) return false; sent[i + k] = 1; write(i, 's/' + k, x); return true; };
    const bag = (i, r) => (vault[i + r] = vault[i + r] || []);
    // وضع الفرق: كل واحد يدلّ خوياه على أكوابه المملّحة (k في m: الشربة ثم الكوبان)، وشاشات الخصوم لا تعرضها
    const pack = (i, r) => { const b = bag(i, r); return (r + 1) * 10000 + (b[0] ? b[0].c + 1 : 0) * 100 + (b[1] ? b[1].c + 1 : 0); }, pals = (i, r) => { const o = {}; if (Core.vs(c.s)) ids.forEach((j) => { if (!Core.mate(c.s, i, j)) return; const m = E.bots[j] || act(j).m, k = (m && m.k) || 0; if (Math.floor(k / 10000) !== r + 1) return; [Math.floor(k / 100) % 100, k % 100].forEach((q) => { if (q) o[q - 1] = j; }); }); return o; };
    const E = { N, ids, now, act, bag, pack, pals,
      left: (i, r) => many(ids.length, r) - bag(i, r).length,
      salt(i, r, cup) { const b = bag(i, r); if (b.length >= many(ids.length, r) || b.some((x) => x.c === cup) || has(i, r * 10 + b.length)) return false; const o = secret(cup); b.push(o); box.set(v); return once(i, r * 10 + b.length - 1, seal(c.s, i, r, b.length - 1, o)); },
      reveal(i, r, only) { bag(i, r).forEach((o, q) => { if (only === undefined || only === o.c) once(i, r * 10 + 3 + q, o); }); },
      // من يمسك الكوب الآن
      hold(r) { const o = {}, w = {}; ids.forEach((i) => { if (!c.p[i]) return; const m = i === c.me && E.mine ? E.mine : E.bots[i] || act(i).m; if (!m || m.r !== r || !(m.c >= 0)) return; const b = w[m.c]; if (!b || m.t < b.t || (m.t === b.t && i < b.i)) w[m.c] = { i, t: m.t }; }); Object.keys(w).forEach((k) => { o[w[k].i] = +k; }); return o; },
      free(r) { const h = Object.values(E.hold(r)); return [...Array(N).keys()].filter((k) => !h.includes(k)); },
      // عند القفل: من لم يمسك كوبًا يأخذ فاضيًا، وليس الذي ملّحه
      lock(i, r) { if (has(i, r * 10 + 2)) return; const h = E.hold(r)[i], m = i === c.me ? E.mine : E.bots[i]; if (h !== undefined && m && m.c === h) once(i, r * 10 + 2, { c: h, t: m.t }); else { let f = E.free(r); const ok = f.filter((k) => !bag(i, r).some((x) => x.c === k)); if (ok.length) f = ok; once(i, r * 10 + 2, { c: f.length ? pick(f) : 0, t: 90000 + ids.indexOf(i) }); } },
      final(i) { const T = tally(c.s, c.a)[i]; return { o: 1, n: Math.min(9999, T.p), t: 0, d: T.z }; }, bots: {}, mine: null };
    return E;
  }
  const UI = {
    get cur() { return cur; }, get eng() { return eng; }, L,
    stop() { gen++; if (cur) cur.stop(); cur = null; if (eng && eng.off) eng.off(); eng = null; },
    html: (c) => `<div id="fld"><div class="field"></div></div>${plays(c) ? `<div class="under sa"><span id="sah">كل واحد يملّح كوبًا بالسر</span><div class="row2" id="sap" hidden>${SAYS.map((x, i) => `<button type="button" data-say="${i}">${x}</button>`).join('')}</div></div>` : c.tv ? '' : '<p class="c">تفرّج عليهم، ودورك الجولة الجاية</p>'}`,
    play(c, el) {
      UI.stop(); const my = ++gen, E = eng = engine(c), mine = plays(c), field = el.querySelector('#fld'), ids = E.ids.filter((i) => c.p[i]), now = E.now; let told = !!(mine && E.act(c.me).f), dirty = false, lost = 0, said = {}, sayAt = -9e3;
      if (mine) { const m = E.act(c.me).m; E.mine = m ? Object.assign({}, m) : { r: 0, c: -1, t: 0, p: -1, q: 0 }; }
      const sah = el.querySelector('#sah'), sap = el.querySelector('#sap'), push = () => { dirty = true; };
      const finish = () => { if (told || !mine) return; told = true; c.submit('f', E.final(c.me)); };
      if (mine) c.onTimeout(finish);
      const grab = (cup) => { const t = now(), n = at(t), M = E.mine; if (n.ph !== 'pick' || cup === null) return; const h = E.hold(n.r), o = Object.keys(h).find((i) => h[i] === cup); if (o && o !== c.me) { cur.over(o, 'سبقتك!', 'mini', 900); Snd.play('tap1', .5, .7); return; } Object.assign(M, { r: n.r, c: M.r === n.r && M.c === cup ? -1 : cup, t: Math.round(t) }); push(); Snd.play('cup', .8, 1.2); buzz(12); };
      // نبض الجولة: يعمل ولو تأخر الرسم
      const beat = () => {
        if (my !== gen) return; const t = now(), n = at(t); if (!mine) return; const M = E.mine;
        if (n.ph === 'pick') { if (BARE[n.r] && n.u > PEEK) E.reveal(c.me, n.r, bare(c.s, n.r)); if (M.r === n.r && M.c >= 0) { const h = E.hold(n.r); if (h[c.me] !== M.c) { lost = lost || t; if (t - lost > 260) { lost = 0; M.c = -1; push(); if (cur) cur.over(c.me, 'سبقوك عليه!', 'mini red', 1200); buzz([20, 30, 20]); } } else lost = 0; } }
        for (let r = 0; r < RS; r++) { const u = t - lockAt(r); if (u >= 0 && u < ONE) { if (u < 2600) E.lock(c.me, r); if (u >= OPEN) E.reveal(c.me, r); } }
        if (Core.vs(c.s)) { const k = E.pack(c.me, n.r); if (M.k !== k) { M.k = k; push(); } }
        if (dirty && c.live(c.me, Object.assign({}, M))) dirty = false; if (t >= END - 150) finish();
        if (sah) { const L0 = E.left(c.me, n.r), salt = n.ph === 'salt', pk = n.ph === 'pick'; sap.hidden = !pk; sah.hidden = pk; const T = n.ph === 'sip' && n.u >= SHOW ? sip(c.s, c.a, n.r)[c.me] : null, tx = n.ph === 'lead' ? 'كل واحد يملّح كوبًا بالسر' : salt ? (L0 > 0 ? (L0 === 2 ? 'المس كوبين وملّحهم بالسر' : many(ids.length, n.r) === 2 ? 'باقي لك ملح واحد' : 'المس كوبًا وملّحه بالسر') : 'ملّحت! خلك عادي') : T ? (T.pts ? `كسبت ${T.pts === 1 ? 'نقطة' : T.pts === 2 ? 'نقطتين' : T.pts + ' نقاط'}` : 'ما كسبت شي') : 'اشربوا مع بعض'; if (sah.textContent !== tx) sah.textContent = tx; }
      };
      const iv = setInterval(beat, 120); E.off = () => clearInterval(iv);
      if (sap) sap.querySelectorAll('button').forEach((b) => { b.onclick = () => { const t = now(); if (t - sayAt < 900) return; sayAt = t; E.mine.p = +b.dataset.say; E.mine.q = Math.round(t); if (E.mine.r !== at(t).r) Object.assign(E.mine, { r: at(t).r, c: -1 }); push(); beat(); }; });
      const dead = () => { if (my === gen && field.isConnected) field.innerHTML = '<div class="field" style="display:grid;place-items:center;padding:24px;cursor:default"><h2 class="c">جوالك ما يدعم هالجولة، والجاية دورك</h2></div>'; };
      const open = (K) => {
        if (my !== gen || !field.isConnected) return;
        cur = view(field, K, { me: c.me, ids: ids.map((i) => ({ id: i, me: i === c.me, name: c.p[i].n, av: c.p[i].av })), N: E.N, now,
          st(t) { const n = at(t), sp = n.ph === 'sip' || n.ph === 'end', D = sp ? drinks(c.s, c.a, n.r) : null, hold = sp ? Object.assign(n.u < 1000 ? E.hold(n.r) : {}, D) : n.ph === 'pick' ? E.hold(n.r) : {}, off = {}, done = {}, S0 = salts(c.s, c.a, n.r), b = bare(c.s, n.r), pk = b >= 0 && n.ph === 'pick' && n.u > PEEK + 900;
            ids.forEach((i) => { off[i] = !c.p[i].on; done[i] = !!slot(c.a, i, n.r * 10 + many(E.ids.length, n.r) - 1); const m = i === c.me ? E.mine : E.bots[i] || E.act(i).m; if (m && m.q && m.p >= 0 && said[i] !== m.q) { if (said[i] !== undefined || t - m.q < 1500) { cur.over(i, SAYS[m.p] || '', 'mini' + (i === c.me ? ' gold' : ''), 2300); cur.wave(i); Snd.play('page', .5, 1.2); } said[i] = m.q; } });
            return Object.assign(n, { turn: turns(E.ids.length, n.r), rot: spin(c.s, t), hold, off, done, mine: mine && !(sp && n.u >= SHOW) ? E.bag(c.me, n.r).map((x) => x.c) : [], pal: mine && !(sp && n.u >= SHOW) ? Object.fromEntries(Object.entries(E.pals(c.me, n.r)).map(([k, j]) => [k, c.p[j] ? c.p[j].n : 'خويك'])) : null, salts: S0, res: sp && n.u >= SHOW ? sip(c.s, c.a, n.r) : null, peek: pk || (b >= 0 && sp) ? { c: b, bad: !!S0[b] } : null }); },
          chip(s) { return [s.ph === 'lead' ? 'فنجال وعلوم!' : s.ph === 'salt' ? (many(E.ids.length, s.r) === 2 ? 'ملّح كوبين بالسر' : 'ملّح كوب بالسر') : s.ph === 'pick' ? (turns(E.ids.length, s.r) && s.u < 2300 ? 'الصينية تلف!' : 'اختر كوبك وأقنعهم') : s.u < SHOW ? 'اشربوا!' : 'مين ملّح مين؟']; },
          say(ev, x) { sounds(ev); if (ev === 'peek') { const u = cur.cups[x.c]; cur.pop(u.x, 2.4, u.z, x.bad ? `كوب ${x.c + 1} فيه ملح!` : `كوب ${x.c + 1} نظيف!`, x.bad ? 'red' : 'gold', 1800); }
            if (ev === 'show' && x.u < SHOW + 800) { let bad = 0; ids.forEach((i) => { const r = x.res[i]; if (!r || r.cup === undefined) return; if (r.bad.length) bad++; if (r.pts) cur.over(i, `<bdi dir="ltr">+${r.pts}</bdi>`, i === c.me ? 'gold' : 'mini', 1900); }); Snd.play(bad ? 'splash' : 'win', .7, bad ? 1.4 : 1); const m = x.res[c.me]; if (m && m.cup !== undefined) { buzz(m.bad.length ? [60, 40, 90] : 20); if (m.bad.length) { cur.S.shake(.3); Snd.play('thud', .7, 1.3); } if (m.pts >= 2) Snd.play('win', .8); } } } });
        const F = cur.F; if (mine) F.addEventListener('pointerdown', (e) => { if (!cur) return; e.preventDefault(); const n = at(now()); if (n.ph === 'salt') { const all = [...Array(E.N).keys()], k = cur.near(e, all); if (k !== null && E.salt(c.me, n.r, k)) { cur.sprinkle(k); Snd.play('page', .8, 1.5); buzz(15); beat(); } } else if (n.ph === 'pick') grab(cur.near(e, [...Array(E.N).keys()])); });
        if (now() < LEAD - 500) { const e = document.createElement('div'); e.className = 'intro'; e.innerHTML = '<b>أشيقر</b><span>في الشاي ملح، ولا أحد يعترف</span>'; F.append(e); setTimeout(() => e.remove(), LEAD + 500 - now()); }
      };
      if (!W3.ok()) return dead(); Rkn.go('salt').then(open).catch((e) => { console.warn('[khabsa] 3d', e && e.message); dead(); });
    },
    update() {},
    // الآلي: يملّح كوبًا، يمسك غيره، يغيّر رأيه أحيانًا، ويقول كلامًا قد يكون كذبًا
    bot(c, id, m, late) {
      const E = eng; if (!E || m.f) return; const t = E.now(), n = at(t), B = E.bots[id] || (E.bots[id] = Object.assign({ r: 0, c: -1, t: 0, p: -1, q: 0 }, E.act(id).m)); if (t <= 0) return;
      if (m.r !== n.r) Object.assign(m, { r: n.r, s: [900 + Math.random() * 2800, 2600 + Math.random() * 2600], g: 900 + Math.random() * 3200, c2: Math.random() < .4 ? 4300 + Math.random() * 2200 : 0, y: Math.random() < .65 ? 2600 + Math.random() * 4000 : 0 });
      if (n.ph === 'salt') { const k = E.bag(id, n.r).length; if (k < many(E.ids.length, n.r) && n.u > m.s[k]) { const p = E.pals(id, n.r), f = [...Array(E.N).keys()].filter((q) => !p[q]); E.salt(id, n.r, pick(f.length ? f : [0])); } if (Core.vs(c.s)) { const q = E.pack(id, n.r); if (B.k !== q) { B.k = q; m.d = 1; } } }
      if (n.ph === 'pick') { const b = bare(c.s, n.r), S0 = salts(c.s, c.a, n.r), own = E.bag(id, n.r).map((x) => x.c).concat(Object.keys(E.pals(id, n.r)).map(Number)), h = E.hold(n.r); if (b >= 0 && n.u > PEEK) E.reveal(id, n.r, b); if (B.r === n.r && B.c >= 0 && h[id] !== B.c) { B.c = -1; m.g = n.u + 300 + Math.random() * 600; }
        const take = () => { let f = E.free(n.r).filter((k) => !own.includes(k) && !(k === b && S0[b])); if (b >= 0 && n.u > PEEK + 1000 && !S0[b] && f.includes(b) && Math.random() < .5) f = [b]; if (f.length) { Object.assign(B, { r: n.r, c: pick(f), t: Math.round(t) }); m.d = 1; } };
        if (n.u > m.g && !(B.r === n.r && B.c >= 0) && !(turns(E.ids.length, n.r) && n.u < 1500)) take(); else if (m.c2 && n.u > m.c2) { m.c2 = 0; take(); } if (m.y && n.u > m.y && B.r === n.r) { m.y = 0; B.p = Math.random() * SAYS.length | 0; B.q = Math.round(t); m.d = 1; } }
      for (let r = 0; r < RS; r++) { const u = t - lockAt(r); if (u >= 0 && u < ONE) { if (u < 2600) E.lock(id, r); if (u >= OPEN) E.reveal(id, r); } }
      if (m.d && c.live(id, Object.assign({}, B))) m.d = 0;
      if (late || t >= END - 150) { m.f = 1; c.put(id, 'f', E.final(id)); }
    },
    show(c) {
      const R = c.s.res, o = R.ord.split(',').filter((i) => c.p[i]), T = tally(c.s, c.a), pos = o.indexOf(c.me), first = o[0], last = o.length > 2 ? o[o.length - 1] : null, h = Core.rng(c.s.k + 'v')(), pk = (a) => a[Math.floor(h * a.length)], cnt = (k, a, b, d) => (k === 1 ? a : k === 2 ? b : `${k} ${d}`);
      const t = pos === 0 ? pk(['لسانك حلو وملحك أحلى', 'أدهى واحد في المجلس!', 'ما ينلعب عليك']) : pos > 0 && c.me === last ? pk(['اشرب موية!', 'صدّقتهم كلهم', 'الملح يسلّم عليك']) : `${c.nm(first)} أدهى واحد في المجلس!`;
      const sub = (i) => { const q = T[i] || { v: 0, z: 0 }; return `${q.v ? `ملّح ${cnt(q.v, 'واحدًا', 'اثنين', 'مرات')}` : 'ما ملّح أحد'}، ${q.z ? `وشرب ملحًا ${cnt(q.z, 'مرة', 'مرتين', 'مرات')}` : 'وشرب نظيفًا كل مرة'}`; };
      return `<h1>${t}</h1><div class="res" style="--n:${o.length}">${o.map((i, n) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - n) * .22}s"><div class="${i === last ? 'boxed' : n === 0 ? 'fly' : ''}">${Cast.svg(c.p[i].av, n === 0 ? 'sly' : i === last ? 'sour' : R.ok[i] ? 'wink' : 'dizzy', i !== last)}${i === last ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)} (${R.n[i] || 0})<small>${sub(i)}</small></span>${R.done ? `<span class="pt">+${R.gain[i] || 0}</span>` : ''}</div>`).join('')}</div>`;
    }
  };

  /* ---------- الشرح: صينية بأربعة أكواب وحركة مكتوبة ---------- */
  const STEPS = ['ملّح كوبًا بالسر', 'خذ كوبك وأقنعهم', 'واشربوا مع بعض!'];
  const HAND = '<svg viewBox="0 0 60 70"><path d="M22 34V11c0-7 11-7 11 0v19l17 5c5 2 7 6 6 11l-4 20H22L7 45c-3-6 4-10 8-6z" fill="#FFF6E3" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>';
  function demo(root, av, wait, av2 = '61') {
    UI.stop(); const my = ++gen; root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm"><div class="field"></div></div>`;
    const st = (i) => { const h = root.querySelector('#dt'); if (!h) return; h.textContent = STEPS[i]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= i)); }, V = { stop() { UI.stop(); } };
    wait(2700, () => st(1)); wait(5500, () => st(2)); if (av2[1] === av[1]) av2 = av2[0] + (+av2[1] + 3) % 8; const av3 = ((Cast.part(av, 0) + 5) % 16).toString(36) + ((+av[1] + 5) % 8);
    if (!W3.ok()) { const f = root.querySelector('.field'); f.style.cssText = 'display:grid;place-items:center;cursor:default'; f.innerHTML = `<div style="width:55%">${Cast.svg(av, 'sly')}</div>`; return V; }
    const t0 = performance.now(), now = () => performance.now() - t0; let did = {};
    Rkn.go('salt', root).then((K) => {
      if (my !== gen || !root.isConnected) return; const hand = document.createElement('div'); hand.className = 'hand'; hand.style.cssText = 'opacity:0;z-index:3'; hand.innerHTML = HAND; const once = (k, f) => { if (!did[k]) { did[k] = 1; f(); } };
      cur = view(root.querySelector('#fld'), K, { demo: true, me: 'me', N: 5, now, ids: [{ id: 'b', av: av2, name: 'خويك' }, { id: 'me', av, me: true }, { id: 'c', av: av3, name: 'جارك' }],
        chip: (s) => [s.ph === 'salt' ? 'ملّح كوب بالسر' : s.ph === 'pick' ? 'اختر كوبك وأقنعهم' : s.u < SHOW ? 'اشربوا!' : 'أكلها خويك!'],
        say(ev) { if (ev === 'gulp' || ev === 'sip') sounds(ev); if (ev === 'show') { Snd.play('splash', .7, 1.4); cur.over('b', 'ملحك!', 'gold', 2200); cur.over('me', '<bdi dir="ltr">+3</bdi>', 'mini gold', 2000); } },
        st(t) { const ph = t < 2700 ? 'salt' : t < 5500 ? 'pick' : 'sip', u = ph === 'salt' ? t : ph === 'pick' ? t - 2700 : t - 5500, of = ph === 'salt' ? 2700 : ph === 'pick' ? 2800 : 4000, hold = {}; if (t > 3300) hold.me = 0; if (t > 4300) hold.b = 2; if (t > 4000) hold.c = 4;
          if (cur) { const p = (c) => cur.S.toScreen(cur.cups[c].x, 1, cur.cups[c].z), [x, y] = p(t < 2600 ? 2 : 0); hand.style.opacity = (t > 300 && t < 1900) || (t > 2750 && t < 3700) ? 1 : 0; hand.style.left = x + 3 + '%'; hand.style.top = y + 6 + (t < 1000 || (t > 2700 && t < 3250) ? 4 : 0) + '%'; if (t > 1000) once('s', () => { cur.sprinkle(2); Snd.play('page', .8, 1.5); }); if (t > 3300) once('g', () => Snd.play('cup', .8, 1.2)); if (t > 3700) once('y', () => { cur.over('me', 'كوب 3 نظيف', 'mini gold', 1700); cur.wave('me'); Snd.play('page', .5, 1.2); }); }
          const res = ph === 'sip' && u >= SHOW ? { me: { cup: 0, bad: [], pts: 3 }, b: { cup: 2, bad: ['me'], pts: 0 }, c: { cup: 4, bad: [], pts: 1 } } : null; return { ph, u, of, r: 0, rot: 0, hold, done: {}, mine: t > 1500 && !res ? [2] : [], salts: res ? { 2: ['me'] } : {}, res, peek: null }; } });
      cur.F.append(hand);
    }).catch((e) => console.warn('[khabsa] 3d', e && e.message));
    return V;
  }

  Core.reg({ lead: true,
    id: 'salt', name: 'فيها ملح', time: TIME, ui: UI, demo, rank, STEPS, L,
    vs: { tip: 'تشوف ملح خويك ولا تشربه، وملّح للخصم بس. إذا شرب خويك ملحك ما تاخذ شي', unit: 'نقطة', score: (s, a, fin, t) => { const n = at(t), k = fin || n.ph === 'end' ? RS : n.r + (n.ph === 'sip' && n.u >= SHOW ? 1 : 0), T = tally(s, a, k); return Core.sum(s, (i) => T[i].p); } },
    done: (x) => !!(x && x.f),
    badge: (x, i, A) => { if (!A || !A.c || !A.s || A.s.ph !== 'play' || !Core.actOf(A.s).includes(i)) return ''; const n = at(A.c.now() - A.s.t0), k = n.ph === 'end' ? RS : n.r + (n.ph === 'sip' && n.u >= SHOW ? 1 : 0); return k ? tally(A.s, A.a, k)[i].p : ''; },
    RULES: ['كل واحد يملّح كوب شاي بالسر، ثم يختار كوبه قدّام الكل', 'أقنعهم يأخذون كوبك المملّح، والكلام مباح والأسبق يأخذ الكوب', 'تشربون مع بعض: نقطة لمن شرب نظيف، ونقطتين لك عن كل واحد شرب ملحك', 'أربع شربات وكل شربة أصعب: الصينية تلف، وملح زيادة، وكوب ينكشف للكل']
  });
  return L;
});
