/* =========================================================
   خبصة | البلاطة الآمنة
   عوّامة 5×6 بلاطات كرتون فوق النهر. يطلع رمز، والبلاطات التي لا تحمله تطيح بعد العد.
   الموجات كلها (الرموز والمطلوب والأوقات) محسوبة من بذرة الجولة، فكل جهاز يرى الشيء نفسه.
   كل جهاز يحكم على شخصيته فقط، والقائد يحرك الآليين بنفس الدوال.
   ========================================================= */
(() => {
  'use strict';
  const COLS = 5, ROWS = 6, N = COLS * ROWS, U = 3, HALF = 1.4;       // خطوة البلاطة ونصف عرضها
  const EX = COLS * U / 2 - .45, EZ = ROWS * U / 2 - .45;             // حافة العوّامة
  const SP = 9.2, EDGE = .36, LATE = 90;                     // السرعة، مسافة التلامس، سماح الحافة، سماح اللحظة
  const START = 2100, CD = [5000, 4400, 3800, 3300, 2900, 2600, 2400, 2200], SAFE = [5, 5, 4, 4, 3, 3, 2, 2], HOLE = 1300, GAP = 420;
  const REACH = [8.5, 8.5, 9, 9, 9.8, 9.8, 10.6, 10.6];               // أبعد مشوار لأقرب بلاطة آمنة، حتى تبقى كل موجة ممكنة
  const WN = CD.length, HALFWAY = 4, TOP = 1.2;                       // عدد الموجات، نصفها، وارتفاع سطح البلاط عن الماء
  let Q = 1, R = 1.2; const size = (n) => { Q = Core.room(n); R = 1.2 * Q; };   // الساحة تكبر مع العدد
  const TX = (k) => (k % COLS - (COLS - 1) / 2) * U, TZ = (k) => (Math.floor(k / COLS) - (ROWS - 1) / 2) * U;
  const r2 = (v) => Math.round(v * 100) / 100, pick = (a) => a[Math.random() * a.length | 0];
  const buzz = (n) => { if (navigator.vibrate) try { navigator.vibrate(n); } catch { /* تجاهل */ } };

  /* ---------- الرموز: شكل + لون + اسم، مرسومة في مربع 100 ---------- */
  const poly = (n, a, b) => { let d = ''; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? b : a, t = i * Math.PI / n - Math.PI / 2; d += (i ? 'L' : 'M') + (50 + Math.cos(t) * r).toFixed(1) + ' ' + (54 + Math.sin(t) * r).toFixed(1); } return d + 'Z'; };
  const petals = () => { let d = ''; for (let i = 0; i < 5; i++) { const t = i * 1.2566 - 1.5708, x = 50 + Math.cos(t) * 23, y = 51 + Math.sin(t) * 23; d += `M${(x - 18).toFixed(1)} ${y.toFixed(1)}a18 18 0 1 0 36 0a18 18 0 1 0-36 0Z`; } return d + 'M34 51a16 16 0 1 0 32 0a16 16 0 1 0-32 0Z'; };
  const SYM = [
    { n: 'النجمة', c: '#F7C94B', d: poly(5, 45, 20) },
    { n: 'القلب', c: '#E8593F', d: 'M50 88C20 66 8 50 8 33C8 18 19 10 30 10C40 10 47 16 50 23C53 16 60 10 70 10C81 10 92 18 92 33C92 50 80 66 50 88Z' },
    { n: 'السمكة', c: '#4DB2E3', d: 'M5 50C16 22 48 18 69 41L95 22V78L69 59C48 82 16 78 5 50Z' },
    { n: 'المثلث', c: '#3FA64A', d: 'M50 10L93 86H7Z' },
    { n: 'الوردة', c: '#B07BE0', d: petals(), eye: [50, 51, 11] },
    { n: 'البرق', c: '#6E5742', d: 'M60 5L16 57H43L34 95L84 39H55Z' }
  ];
  const svg = (s) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${s.d}" fill="#FFF6E3" stroke="#2B2118" stroke-width="13" stroke-linejoin="round" paint-order="stroke"/>${s.eye ? `<circle cx="${s.eye[0]}" cy="${s.eye[1]}" r="${s.eye[2]}" fill="#2B2118"/>` : ''}</svg>`;
  const paint = (x, w, s) => { x.save(); x.fillStyle = s.c; x.fillRect(0, 0, w, w); x.translate(w * .1, w * .1); x.scale(w * .8 / 100, w * .8 / 100); const p = new Path2D(s.d); x.lineJoin = 'round'; x.lineWidth = 13; x.strokeStyle = '#2B2118'; x.stroke(p); x.fillStyle = '#FFF6E3'; x.fill(p); if (s.eye) { x.fillStyle = '#2B2118'; x.beginPath(); x.arc(...s.eye, 0, 7); x.fill(); } x.restore(); };

  /* ---------- الموجات: دالة صافية من البذرة ---------- */
  const memo = {};
  function plan(seed) {
    if (memo[seed]) return memo[seed];
    const r = Core.rng(seed + 'tile'), W = []; let t0 = START, was = -1, old = [];
    for (let i = 0; i < WN; i++) {
      let want = Math.floor(r() * 5); if (want >= was && was >= 0) want++; if (was < 0) want = Math.floor(r() * 6); was = want;
      let best = null, bd = 99;                                       // بلاطات آمنة متباعدة، وليست بلاطات الموجة السابقة
      for (let q = 0; q < 160; q++) {
        const s = Core.shuffle([...Array(N).keys()].filter((k) => !old.includes(k)), r).slice(0, SAFE[i]);
        if (s.some((a, m) => s.some((b, n) => n > m && Math.hypot(TX(a) - TX(b), TZ(a) - TZ(b)) < U * 1.5))) continue;
        let far = 0; for (let k = 0; k < N; k++) far = Math.max(far, Math.min(...s.map((b) => Math.hypot(TX(k) - TX(b), TZ(k) - TZ(b)))));
        if (far < bd) { bd = far; best = s; } if (far <= REACH[i]) { best = s; break; }
      }
      old = best;
      const g = Array(N).fill(-1); best.forEach((k) => { g[k] = want; });
      const rest = [0, 1, 2, 3, 4, 5].filter((s) => s !== want), wt = rest.map(() => .4 + r()), sum = wt.reduce((a, b) => a + b, 0), bag = rest.concat(rest);
      while (bag.length < N) { let v = r() * sum, j = 0; while (j < 4 && (v -= wt[j]) > 0) j++; bag.push(rest[j]); }
      const free = Core.shuffle(g.map((v, k) => (v < 0 ? k : -1)).filter((k) => k >= 0), r); free.forEach((k, j) => { g[k] = bag[j]; });
      W.push({ i, want, safe: best, g, t0, drop: t0 + CD[i], back: t0 + CD[i] + HOLE }); t0 += CD[i] + HOLE + GAP;
    }
    return (memo[seed] = { W, end: W[WN - 1].back });
  }
  const planOf = (s) => plan(s.seed + s.k);
  const SPOT = [11, 13, 16, 18, 7, 22, 5, 9, 20, 24];
  const spawn = (s, id) => { const l = Core.actOf(s), k = Core.shuffle(SPOT, Core.rng(s.seed + s.k + 'sp'))[Math.max(0, l.indexOf(id)) % 10]; return [TX(k), TZ(k)]; };
  // على بلاطة آمنة في الموجة w؟ m سماح الحافة. وبُعده عن أقربها
  const off = (w, x, z) => Math.min(...w.safe.map((k) => Math.hypot(Math.max(0, Math.abs(x - TX(k)) - HALF), Math.max(0, Math.abs(z - TZ(k)) - HALF))));
  const on = (w, x, z, m = 0) => w.safe.some((k) => Math.abs(x - TX(k)) <= HALF + m && Math.abs(z - TZ(k)) <= HALF + m);

  /* ---------- الشخصية: حركة ودفع وسقوط (لي وللآليين) ----------
     B.out = { o, n, t, d } عند انتهاء مشواره */
  const body = (x, z, t, q) => ({ x, z, vx: 0, vz: 0, kx: 0, kz: 0, fx: 0, fz: 1, t, q: q || 0, wi: -1, arr: null, dash: 0, cd: 0, hit: {}, out: null });
  function step(B, P, now, inp, near, hit) {
    if (B.out) return;
    const check = (a, b) => { // هل طاحت من تحته بلاطة بين اللحظتين؟
      const w = P.W.find((q) => q.drop + LATE <= b && q.back > a && !on(q, B.x, B.z, EDGE)); if (!w) return;
      B.out = { o: 0, n: w.i, t: Math.round(a < w.drop + LATE ? w.drop : b), d: Math.min(9999, Math.round(off(w, B.x, B.z) * 100)) };
    };
    const score = (a, b) => P.W.forEach((w) => { // وقت الوصول للبلاطة، لكسر التعادل
      if (b >= w.t0 && a < w.drop) { if (B.wi !== w.i) { B.wi = w.i; B.arr = null; } if (b < w.drop || B.arr === null) { if (!on(w, B.x, B.z)) B.arr = null; else if (B.arr === null) B.arr = Math.max(w.t0, Math.min(a, w.drop)); } }
      if (a < w.drop && b >= w.drop) B.q += Math.max(0, Math.min(w.drop, B.arr === null ? w.drop : B.arr) - w.t0);
    });
    if (now - B.t > 420) { const a = B.t; B.t = now - 20; score(a, B.t); check(a, B.t); if (B.out) return; } // رجع من انقطاع: كان واقفًا مكانه
    while (B.t < now && !B.out) {
      const a = B.t, b = B.t = Math.min(now, a + 18), dt = (b - a) / 1000, l = Math.hypot(inp.x, inp.y);
      let gx = 0, gz = 0; if (l > .12) { const m = Math.min(1, l * 1.5) * SP * (inp.k || 1); gx = inp.x / l * m; gz = inp.y / l * m; B.fx = inp.x / l; B.fz = inp.y / l; }
      const e = 1 - Math.exp(-dt * (l > .12 ? 15 : 20)); B.vx += (gx - B.vx) * e; B.vz += (gz - B.vz) * e;
      if (b < B.dash) { B.vx = B.fx * SP * 2; B.vz = B.fz * SP * 2; }
      near.forEach((o) => { let dx = B.x - o.x, dz = B.z - o.z, d = Math.hypot(dx, dz); if (d >= R) return; if (d < .02) { dx = .02; d = .02; } const nx = dx / d, nz = dz / d, p = (R - d) * Math.min(1, dt * 9); B.x += nx * p; B.z += nz * p;
        const v = (o.vx || 0) * nx + (o.vz || 0) * nz, mine = -(B.vx * nx + B.vz * nz);
        if (v > 3 && b > (B.hit[o.id] || 0)) { B.hit[o.id] = b + 450; const s = Math.min(12, 2.5 + v * .52); B.kx += nx * s; B.kz += nz * s; if (hit) hit(o, 1); }
        else if (!o.m && mine > 5 && b > (B.hit['m' + o.id] || 0)) { B.hit['m' + o.id] = b + 450; if (hit) hit(o, 0); if (b < B.dash) B.dash = b; B.kx += nx * 2.5; B.kz += nz * 2.5; } });
      const f = Math.exp(-dt * 5.5); B.kx *= f; B.kz *= f;
      B.x = Math.max(-EX, Math.min(EX, B.x + (B.vx + B.kx) * dt)); B.z = Math.max(-EZ, Math.min(EZ, B.z + (B.vz + B.kz) * dt));
      score(a, b); check(a, b);
    }
    if (!B.out && now >= P.end) B.out = { o: 1, n: WN, t: Math.min(99999, Math.round(B.q)), d: 0 };
  }
  const push = (B) => { if (B.out || B.t < B.cd) return false; B.dash = B.t + 190; B.cd = B.t + 1100; return true; };
  // صمد وبقي وحده: كل من سواه انتهى (أو غاب أكثر من 4 ثوانٍ)
  function alone(c, id, m, now) {
    const l = Core.actOf(c.s).filter((i) => Core.foe(c.s, i, id) && c.p[i] && !(c.a && c.a[i] && c.a[i].f)), here = l.filter((i) => c.p[i].on);
    if (here.length) { m.al = 0; return false; } if (!m.al) m.al = now + (l.length ? 4000 : 900); return now >= m.al;
  }
  const crown = (B, P, now) => ({ o: 1, n: P.W.filter((w) => w.drop <= now).length, t: Math.min(99999, Math.round(B.q)), d: 0 });

  /* ---------- الترتيب ---------- */
  function rank(s, a) {
    const l = Core.actOf(s), v = {}; l.forEach((i) => { const x = (a && a[i]) || {}, f = x.f; v[i] = f ? [f.o, f.n, f.o ? -f.t : f.t, -f.d] : [0, 0, 0, -10000 + Math.min(9000, ((x.m && x.m.t) || 0) / 10)]; });
    const cmp = (p, q) => { for (let i = 0; i < 4; i++) if (v[p][i] !== v[q][i]) return v[q][i] - v[p][i]; return 0; };
    const ord = l.slice().sort((p, q) => cmp(p, q) || (p < q ? -1 : 1)), place = {}, ok = {}, n = {};
    ord.forEach((i, k) => { place[i] = k && !cmp(ord[k - 1], i) ? place[ord[k - 1]] : k; n[i] = v[i][1]; ok[i] = v[i][0] || place[i] === 0 || n[i] >= HALFWAY ? 1 : 0; });
    return { ord, place, ok, n };
  }

  /* ---------- المشهد ---------- */
  const CSS = `<style>#fld .field{container-type:inline-size}.tl-ask{position:absolute;top:6px;left:50%;width:max-content;transform:translateX(-50%) rotate(-1deg);display:grid;grid-template-columns:auto auto;align-items:center;gap:0 9px;background:#FFF6E3;color:#2B2118;border:3px solid #2B2118;padding:3px 12px 9px 4px;pointer-events:none;z-index:2;white-space:nowrap}
.tl-ask i{display:block;width:44px;width:clamp(34px,11.5cqw,90px);aspect-ratio:1;border:2.5px solid #2B2118;padding:2px}.tl-ask svg{display:block;width:100%;height:100%;overflow:visible}
.tl-ask b{font:400 27px/1.1 Lalezar,Tahoma,sans-serif;font-size:clamp(22px,7.4cqw,60px)}.tl-ask u{position:absolute;inset:auto 0 0;height:7px;border-top:2.5px solid #2B2118;background:#fff}.tl-ask u::before{content:"";display:block;height:100%;background:var(--c,#4DB2E3);transform-origin:100% 50%;transform:scaleX(var(--v,0))}
.tl-ask.w{grid-template-columns:auto;padding:2px 18px 6px}.tl-ask.w i,.tl-ask.w u{display:none}.tl-ask.new{animation:tl .28s steps(5)}.tl-ask.hot{background:#FFD9CF}
.tl-left{position:absolute;bottom:8px;inset-inline-start:8px;background:#FFF6E3;border:3px solid #2B2118;color:#2B2118;padding:0 10px 2px;font-size:15px;pointer-events:none;z-index:2}
.under.tl{font-size:15px}.under.tl b{font-weight:700;white-space:nowrap}
body.tv .tl-left,body.tv .under.tl{font-size:22px}
@keyframes tl{0%{transform:translateX(-50%) scale(1.2) rotate(4deg)}}</style>`;

  /* view(host, K, { plan, now(), actors(t, dt) → [{ id, me, name, av, x, z, vx, vz, out:{o}|null, off }], say(ev, a) })
     تعرض ما يعطى لها فقط، ولا تحكم على أحد */
  function view(host, K, o) {
    host.innerHTML = `${CSS}<div class="field"><div class="layer"></div><div class="tl-ask w" role="status"><i></i><b>استعد!</b><u></u></div><div class="tl-left" hidden></div><div class="pops"></div></div>`;
    const F = host.querySelector('.field'), { T, C } = K, P = o.plan, W = P.W, still = K.still, S = K.stage(F.querySelector('.layer'), { ground: false, fov: 34, reach: 16 }), chip = F.querySelector('.tl-ask'), pops = F.querySelector('.pops');
    S.scene.fog.near = 48; S.scene.fog.far = 92;
    const grad = K.mat('#fff').gradientMap, add = (x) => { S.add(x); return x; }, BK = .85, FAR = -11.4, NEAR = 11;
    // النهر يجري عرضًا تحت العوّامة
    const wave = K.canvasTex(256, 256, (x) => { x.fillStyle = C.blue; x.fillRect(0, 0, 256, 256); x.fillStyle = '#62BFEA'; x.fillRect(0, 40, 256, 74); x.fillRect(0, 170, 256, 50); x.lineCap = 'round'; x.lineWidth = 7; [[20, 30, 60, '#E8F8FF'], [130, 72, 84, '#E8F8FF'], [44, 128, 46, C.foam], [176, 150, 52, C.foam], [84, 196, 72, '#E8F8FF'], [196, 236, 34, C.foam]].forEach(([a, b, l, c]) => { x.strokeStyle = c; x.beginPath(); x.moveTo(a, b); x.lineTo(a + l, b); x.stroke(); }); });
    wave.wrapS = wave.wrapT = T.RepeatWrapping; wave.repeat.set(24.4, 3.4);
    const sea = new T.Mesh(new T.PlaneGeometry(220, 26), K.wet(new T.MeshToonMaterial({ map: wave, gradientMap: grad }))); sea.rotation.x = -Math.PI / 2; sea.receiveShadow = true; add(sea);
    const Y = Sets.tile && Sets.tile(K, S, { BK, FAR, NEAR, HALF }); // قطع بلندر (sets/tile.js)، وبلا الحزمة يبقى الشكل القديم
    // الضفتان وما عليهما
    const fix = new T.Group(), put = (x, a, y, z, ry) => { fix.add(K.at(x, a, y, z, ry)); return x; };
    put(K.box(220, 2, 120, '#79C653', 0), 0, BK - 1, FAR - 60); if (!Y) { put(K.box(220, 1.1, .3, '#8A6A3C'), 0, BK - .75, FAR + .02); put(K.box(220, .22, .5, C.leaf2), 0, BK - .04, FAR); }
    put(K.box(220, 2, 30, '#79C653', 0), 0, BK - 1, NEAR + 15); if (Y) Y.banks(); else { put(K.box(220, .22, .5, C.leaf2), 0, BK - .04, NEAR);
    [-1, 1].forEach((s) => { const b = K.openBox(6.5, 1.35, 1.9); put(b, s * 6.5, BK, -13.2); put(K.box(1.6, .5, .05, C.red), s * 6.5, BK + .72, -12.16); put(K.crate(2.4, 2, 2), s * 8.6, BK, -16.4, s * .2); put(K.crate(1.6, 1.3, 1.6), s * 8.5, BK + 2.05, -16.4, -s * .3); put(K.tree(1.4), s * 5.2, BK, -17.4); put(K.tree(1.8), s * 11.8, BK, -17.6); put(K.stone(.8), s * 9.9, 0, FAR + .75); put(K.stone(.6), s * 10.4, 0, 9.4); });
    [[15.5, -15.6, 1.9], [20, -20, 2.4], [26, -16.5, 2.1], [32, -22, 2.6], [40, -18, 2.3], [16, 15, 2], [23, 17.5, 2.4]].forEach(([x, z, r], i) => [-1, 1].forEach((q) => put(K.tree(r), q * (x + (i % 2 ? q : 0)), BK, z))); [-1, 1].forEach((q) => { put(K.crate(2.4, 1.8, 2.2), q * 18, BK, -14.4, q * .4); put(K.stone(.9), q * 14.6, 0, FAR + 1.4); put(K.stone(.7), q * 20.4, 0, 8.6); }); // أطراف الشاشات العريضة
    put(K.crate(2.6, 1.5, 2), -1.2, BK, -17.8, .2); put(K.crate(2, 2.3, 2), 1.4, BK, -18.4, -.25); put(K.tree(1.8), .4, BK, -22); put(K.tree(2.2), -7, BK, -24); put(K.tree(2.2), 7.6, BK, -25);
    put(K.crate(2.2, 1.2, 1.6), -7.6, BK, NEAR + 1.5, .25); put(K.crate(1.8, 1, 1.5), 7.9, BK, NEAR + 1.5, -.3);
    const rr = Core.rng('meadow'); for (let i = 0; i < 26; i++) { const top = i < 14, x = (rr() - .5) * 26, z = top ? -15.2 - rr() * 5 : NEAR + .7 + rr() * 1.5; if (Math.abs(x) > 5.8 && !top) continue; put(i % 3 ? K.tuft() : K.flower([C.cream, C.yel, '#F49AB1'][i % 9 / 3 | 0]), x, BK, z); } }
    [-1, 1].forEach((s) => put(K.cyl(.13, .13, 2.6, C.dark, 8), s * 1.7, BK + 1, -13)); add(K.bake(fix));
    // اللوحة: تقلب وتعرض الرمز المطلوب
    const tex = SYM.map((s) => K.canvasTex(256, 256, (x) => paint(x, 256, s))), ask = K.canvasTex(256, 256, (x) => { x.fillStyle = C.light; x.fillRect(0, 0, 256, 256); x.fillStyle = C.ink; x.font = '400 200px Lalezar,Tahoma,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('؟', 128, 128); });
    if (Y) Y.glaze(tex);
    const sign = K.bake(K.box(3.7, 3.7, .35, C.kraft, .11)), face = new T.Mesh(new T.PlaneGeometry(3.25, 3.25), new T.MeshBasicMaterial({ map: ask })); face.position.z = .2; sign.add(face); const post = K.group(sign); post.position.set(0, BK + 1.75, -12.1); post.rotation.x = -.72; add(post);
    // البلاطات: نسخ متكررة، فالرسم خفيف
    const one = K.box(HALF * 2 - .1, .55, HALF * 2 - .1, C.kraft, .1), inst = (g, m, sh) => { const q = new T.InstancedMesh(g, m, N); q.frustumCulled = false; if (sh) q.castShadow = q.receiveShadow = true; add(q); return q; };
    const tb = Y ? inst(...Y.slab(), 1) : inst(one.children[0].geometry, one.children[0].material, 1), tk = Y ? tb : inst(one.children[1].geometry, one.children[1].material), pg = new T.PlaneGeometry(HALF * 2 - .42, HALF * 2 - .42); pg.rotateX(-Math.PI / 2);
    const td = tex.map((t) => inst(pg, new T.MeshToonMaterial({ map: t, gradientMap: grad }))); td.forEach((q) => { q.receiveShadow = true; });
    const M = new T.Matrix4(), PP = new T.Vector3(), QT = new T.Quaternion(), E = new T.Euler(), V1 = new T.Vector3(), lag = [...Array(N)].map((_, k) => (k * 7 % 10) / 10 * .13), ZERO = new T.Matrix4().makeScale(0, 0, 0), shot = Array(N).fill(-1);
    // حلقات الماء، وزورق كرتون وبطة
    const rings = [...Array(14)].map(() => { const m = new T.Mesh(new T.RingGeometry(.72, 1, 24), new T.MeshBasicMaterial({ color: '#F2FBFF', transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.userData.u = 9; add(m); return m; }); let rn = 0;
    const ripple = (x, z, s) => { const m = rings[rn++ % rings.length]; m.position.set(x, .06, z); m.userData.u = 0; m.userData.s = s; };
    const boat = Y ? Y.boat() : (() => { const g = K.group(K.at(K.box(2.4, .55, 1.1, C.kraft), 0, .2), K.at(K.box(2, .06, .8, C.dark, 0), 0, .5)), f = K.flag(C.red, 1.7); f.scale.setScalar(.8); f.position.set(-.3, .4, 0); const q = K.bake(g); q.add(f); q.cloth = f.cloth; q.position.z = -10.3; return add(q); })();
    const duck = Y ? Y.duck() : (() => { const g = K.group(K.at(K.ball(.55, C.yel), 0, .3), K.at(K.ball(.36, C.yel), .42, .95), K.at(K.cone(.14, .32, '#F08A3C', 8, .04), .86, .9)); g.children[2].rotation.z = -1.57; return add(K.bake(g)); })();
    // علامتي: حلقة وسهم وكلمة أنت
    const rg = (a, b, c, y) => { const m = new T.Mesh(new T.RingGeometry(a, b, 28), new T.MeshBasicMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; }, mark = K.group(rg(.8, 1.02, '#fff', .06), rg(.7, 1.12, C.ink, .04)), arrow = K.cone(.3, .5, C.red, 4, .08); arrow.rotation.x = Math.PI; const you = K.label('أنت', { h: 1.05, bg: C.yel, top: true }); you.renderOrder = 12; mark.visible = arrow.visible = you.visible = false; S.add(mark, arrow, you);

    const H = {}, SC = .98 * Q; let live = true, last = 0, chipK = '', leftK = '', dropped = -1, risen = -1, shaken = -1, sw = null, su = 9;
    const at = (x, y, z) => S.toScreen(x, y, z);
    const pop = (x, z, html, cls = '', ms = 1500, y = 2.6) => { const e = document.createElement('div'); e.className = 'say ' + cls; const [l, t] = at(x, y, z), m = cls === 'mini' ? 9 : 24; e.style.left = Math.max(m, Math.min(100 - m, l)) + '%'; e.style.top = Math.max(20, Math.min(90, t)) + '%'; e.innerHTML = html; pops.append(e); setTimeout(() => e.remove(), ms); };
    const splash = (x, z, big) => { S.puff(x, .2, z, ['#E8F8FF', '#8AD3F0', '#4DB2E3'], big ? 18 : 3, big ? 6 : 3); ripple(x, z, big ? 2 : 1.5); };
    const mk = (a, i) => { const g = K.hero(a.av); g.scale.setScalar(SC); add(g); const nm = a.me || !a.name ? null : add(K.label(a.name, { h: .95, top: true })), s = i % 2 ? 1 : -1; return { g, nm, u: a.out ? 99 : -1, x: a.x, z: a.z, ry: 0, sq: 0, wet: !!a.out, bx: s * (4.3 + (i >> 1) * 1.5), o: a.out && a.out.o }; };

    function tiles(t) {
      let c = null, w = null; for (const q of W) { if (t >= q.drop) c = q; if (t >= q.t0 && t < q.drop) w = q; }
      const hole = c && t < c.back, gi = !c ? 0 : hole ? c.i : Math.min(WN - 1, c.i + 1), G = W[gi].g, ts = t / 1000, q12 = Math.floor(ts * 14) / 14, cnt = td.map(() => 0);
      for (let k = 0; k < N; k++) { let y = still ? 0 : Math.sin(q12 * 2 + k * 1.7) * .035, rx = 0, rz = 0, sc = 1, ds = 1; const x = TX(k), z = TZ(k);
        if (hole) { const u = (t - c.drop) / 1000; if (c.safe.includes(k)) y += Math.sin(Math.min(1, u / .26) * Math.PI) * .22; else { const v = Math.max(0, u - lag[k]); y -= v * v * 17; rx = v * (k % 3 - 1) * 1.7; rz = v * (k % 2 ? 1.5 : -1.5); if (y < -1.3 && shot[k] !== c.i) { shot[k] = c.i; if (u < 1) splash(x, z); } if (y < -3) sc = 0; } }
        else if (c && t - c.back < 380) { const u = (t - c.back) / 380, e = 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2); if (c.safe.includes(k)) { ds = Math.abs(1 - 2 * u); } else { y -= (1 - e) * 2.6; rx = (1 - e) * .8; } }
        else if (w && w.drop - t < 750 && !w.safe.includes(k) && !still) { const v = 1 - (w.drop - t) / 750; rz = Math.sin(q12 * 60 + k) * .07 * v; y -= .1 * v; }
        const sy = hole || !c || t - c.back >= 190 || !c.safe.includes(k) ? G[k] : c.g[k];
        if (!sc) { tb.setMatrixAt(k, ZERO); tk.setMatrixAt(k, ZERO); continue; }
        QT.setFromEuler(E.set(rx, 0, rz)); M.compose(PP.set(x, TOP - .28 + y, z), QT, V1.set(1, 1, 1)); tb.setMatrixAt(k, M); tk.setMatrixAt(k, M);
        PP.set(0, .29, 0).applyQuaternion(QT); M.compose(PP.set(x + PP.x, TOP - .28 + y + PP.y, z + PP.z), QT, V1.set(ds || .01, 1, ds || .01)); td[sy].setMatrixAt(cnt[sy]++, M); }
      tb.instanceMatrix.needsUpdate = tk.instanceMatrix.needsUpdate = true; td.forEach((q, i) => { q.count = cnt[i]; q.instanceMatrix.needsUpdate = true; });
      return { c, w, hole };
    }
    function top(t, st) {
      const { c, w, hole } = st, k = w ? 'w' + w.i : hole ? 'h' + c.i : c && c.i === WN - 1 ? 'end' : 'g';
      if (k !== chipK) { chipK = k; const i = chip.querySelector('i'), b = chip.querySelector('b'), s = w && SYM[w.want]; chip.classList.toggle('w', !w); chip.classList.remove('new', 'hot'); if (w) { i.style.background = s.c; i.innerHTML = svg(s); chip.style.setProperty('--c', s.c); void chip.offsetWidth; chip.classList.add('new'); } b.textContent = w ? `على ${s.n}!` : hole ? 'اثبت مكانك!' : k === 'end' ? 'صمدتوا!' : 'استعد!';
        if (w && t - w.t0 < 600) o.say('ask', w); sw = w ? w.want : hole ? c.want : null; su = 0; }
      if (w) { const l = w.drop - t; chip.style.setProperty('--v', Math.max(0, Math.ceil(l / 100) / (CD[w.i] / 100)).toFixed(3)); chip.classList.toggle('hot', l < 1100); if (l < 750 && shaken !== w.i) { shaken = w.i; o.say('shake', w); } }
      if (hole && dropped !== c.i) { dropped = c.i; if (t - c.drop < 500) { S.shake(.3); o.say('drop', c); } }
      if (c && !hole && risen !== c.i) { risen = c.i; if (t - c.back < 500) o.say('back', c); }
    }
    let n0 = o.now();
    S.loop((ts, sdt) => {
      if (!live) return; const t = o.now(), dt = Math.max(0, Math.min(.4, (t - n0) / 1000)); n0 = t; const st = tiles(t), qs = Math.floor(ts * 12) / 12; top(t, st);
      su += sdt; const f = Math.min(1, su / .3); if (f > .5) { const m = sw === null ? ask : tex[sw]; if (face.material.map !== m) face.material.map = m; } sign.rotation.y = still ? 0 : (f < .5 ? f : f - 1) * Math.PI; sign.scale.setScalar(st.w && !still ? 1 + Math.max(0, .5 - su) * .5 : 1);
      if (Y) Y.tick(ts); wave.offset.x = -Math.floor(ts * 10) / 10 * .16; boat.position.set(((ts * 1.5 + 13) % 44) - 22, .05 + Math.sin(qs * 3) * .06, -10.25); boat.rotation.z = Math.sin(qs * 2) * .05; boat.cloth.rotation.y = Math.sin(qs * 5) * .3; duck.position.set(16 - ((ts * .9 + 12) % 32), Math.sin(qs * 3.3) * .06 - .1, 10.05); duck.rotation.y = Math.PI;
      rings.forEach((m) => { const u = (m.userData.u += sdt); m.visible = u < .7; if (m.visible) { m.scale.setScalar(m.userData.s * (.5 + u * 1.5)); m.material.opacity = .9 * (1 - u / .7); } });
      const L = o.actors(t, dt); let left = 0, me = null, seat = null;
      L.forEach((a, i) => { const h = H[a.id] || (H[a.id] = mk(a, i)), g = h.g, air = st.hole && t > st.c.drop + LATE && !on(st.c, a.x, a.z, EDGE); if (!a.out) left++;
        if (a.out && !a.out.o && h.u < 0) { h.u = 0; h.x = a.x; h.z = a.z; o.say('fall', a); }
        if (h.u >= 0) { // حيرة في الهواء، ثم السقوط، ثم كرتونة المتفرجين
          h.u += dt; const u = h.u, y = TOP - Math.pow(Math.max(0, u - .32), 2) * 15;
          if (u < 1.7) { g.visible = y > -2.2; g.position.set(h.x, y + (u < .32 ? .25 : 0), h.z); g.rotation.set(0, 0, 0); g.anim('fall').mood('shock'); if (y < .2 && !h.wet) { h.wet = true; splash(h.x, h.z, 1); o.say('wet', a); } }
          else { const v = Math.min(1, (u - 1.7) / .3); g.visible = true; g.position.set(h.bx, BK + 1.15 + (1 - v) * 3, -13); g.rotation.set(0, 0, 0); g.scale.setScalar(SC * 1.06); if (a.me && v === 1) seat = h; g.anim(u < 6 ? 'idle' : 'wave').mood(u < 5 ? 'dizzy' : 'idle'); }
          if (h.nm) h.nm.visible = false; }
        else { const sp = Math.hypot(a.vx || 0, a.vz || 0), win = a.out && a.out.o; h.sq = Math.max(0, h.sq - sdt * 4); const q = Math.sin(h.sq * 9) * h.sq * .25; g.visible = true; g.position.set(a.x, TOP + (air ? .2 : 0), a.z); g.scale.set(SC * (1 + q), SC * (1 - q), SC * (1 + q));
          const want = sp > 1.2 && !win ? Math.atan2(a.vx, a.vz) : 0; let d = want - h.ry; d = Math.atan2(Math.sin(d), Math.cos(d)); h.ry += d * Math.min(1, sdt * (sp > 1.2 ? 18 : 6)); g.rotation.set(0, h.ry, 0);
          g.anim(win ? 'cheer' : air ? 'fall' : sp > 1.2 ? 'run' : 'idle').mood(win ? 'happy' : air || h.sq > .2 ? 'shock' : a.off ? 'sleep' : st.hole ? 'happy' : sp > 1.2 ? 'sly' : 'idle');
          if (win && !h.o) { h.o = 1; S.puff(a.x, 2.4, a.z, [C.yel, C.red, C.cream, '#6FB1E0'], a.me ? 26 : 12, 6); o.say('win', a); }
          if (h.nm) { h.nm.visible = true; h.nm.position.set(a.x, TOP + 2.75, a.z); }
          if (a.me) me = a; }
        g.tick(ts); });
      Object.keys(H).forEach((i) => { if (!L.some((a) => a.id === i)) { H[i].g.visible = false; if (H[i].nm) H[i].nm.visible = false; } });
      const lk = L.length > 1 && !o.demo ? left : -1; if (lk !== leftK) { leftK = lk; const e = F.querySelector('.tl-left'); e.hidden = lk < 0; e.textContent = lk === 1 ? 'باقي واحد' : lk === 2 ? 'باقي اثنين' : lk ? `باقي ${lk}` : 'الكل تبلل'; }
      mark.visible = arrow.visible = you.visible = !!me; if (me) { const b = still ? 0 : Math.abs(Math.sin(qs * 5)) * .22; mark.position.set(me.x, TOP + .02, me.z); mark.scale.setScalar(1 + b * .5); arrow.position.set(me.x, TOP + 2.45 + b, me.z); you.position.set(me.x, TOP + 3.35 + b, me.z); } else if (seat) { you.visible = true; you.position.set(seat.bx, BK + .55, -11.8); }
      const hm = S.home, e = Math.min(1, t / 1500), z = still || e >= 1 || o.demo ? 1 : 1 - Math.pow(1 - e, 3); pan += ((me ? me.x * .05 : 0) - pan) * Math.min(1, sdt * 2); S.cam.position.copy(hm.p); S.cam.position.x += pan; if (z < 1) S.cam.position.lerp(PP.set(0, 9, -1), (1 - z) * .75); S.cam.lookAt(hm.l.x, hm.l.y, hm.l.z - (1 - z) * 7);
    });
    let pan = 0; S.fit([[-7.75, TOP, 9.3], [7.75, TOP, 9.3], [-7.75, TOP, -9], [7.75, TOP, -9], [0, 0, 10.4], [0, 5.6, -17]], [0, 1, .86], .012);
    const api = { S, H, pop, F, plan: P, now: o.now, bump(id, s = 1) { if (H[id]) H[id].sq = s; }, dust(x, z) { S.puff(x, TOP + .1, z, [C.cream, C.light], 6, 2.4); }, stop() { if (!live) return; live = false; S.stop(); } };
    return api;
  }
  // أصوات الموجة، مشتركة بين اللعب والشرح
  const sounds = (ev) => { if (ev === 'ask') { Snd.play('card'); Snd.play('stamp', .5, 1.3); } if (ev === 'shake') Snd.play('slide', .5, 1.4); if (ev === 'drop') { Snd.play('thud'); Snd.play('splash', .55, .8); } if (ev === 'back') Snd.play('lid', .7); };

  /* ---------- اللعب ---------- */
  const SAY = { wet: ['بلللت!', 'راح يسبح!', 'حمّام بارد!', 'النهر حضنك!'], shoved: ['دفّوك! بلللت'], win: ['آخر واحد صامد!', 'كفووو!', 'ياااسلام!'] };
  const plays = (c) => !!c.me && Core.actOf(c.s).includes(c.me);
  let cur = null, pad = null, un = null, gen = 0, mis = null; const bots = {}; // mis: «ارجع شاغب» (mischief.js)
  const waves = (n) => (n === 1 ? 'موجة وحدة' : n === 2 ? 'موجتين' : `${n} موجات`);

  const UI = {
    get cur() { return cur; }, plan: planOf, waves,
    stop() { gen++; if (mis) mis.stop(); mis = null; if (cur) cur.stop(); cur = null; if (pad) pad.stop(); pad = null; if (un) un(); un = null; UI.sync = null; UI.me = null; },
    html: (c) => `<div id="fld"><div class="field"></div></div>${plays(c) ? '<div class="under tl"><span id="tlh">اسحب واركض، والزر يدفع</span><b id="tlw"></b></div>' : c.tv ? '' : '<p class="c">تفرّج عليهم، ودورك الجولة الجاية</p>'}`,
    play(c, el) { size(Core.actOf(c.s).length);
      const my = ++gen, P = planOf(c.s), mine = plays(c), box = el.querySelector('#fld'), Tr = Live.track(), now = () => c.now() - c.s.t0, ids = () => Core.actOf(c.s).filter((i) => c.p[i]), act = (i) => (c.a && c.a[i]) || {};
      const sync = () => ids().forEach((i) => { if (i !== c.me) Tr.push(i, act(i).m); }); sync(); UI.sync = sync;
      let B = null, sent = null, told = false; const mm = {};
      if (mine) { const m = act(c.me).m, s = spawn(c.s, c.me); B = m ? body(m.x, m.y, m.t || 0, m.q) : body(s[0], s[1], 0); B.out = act(c.me).f || null; told = !!B.out; sent = [B.x, B.z]; UI.me = B; }
      const finish = (f) => { if (told) return; told = true; c.submit('f', f); };
      const hint = () => { const h = el.querySelector('#tlh'); if (h && B && B.out) h.textContent = B.out.o ? 'صمدت! كفو' : 'تبللت! تفرّج عليهم من الكرتونة'; };
      if (mine) c.onTimeout(() => { if (told) return; step(B, P, now(), { x: 0, y: 0 }, []); finish(B.out || (B.out = cur ? crown(B, P, now()) : { o: 0, n: 0, t: 0, d: 9999 })); });
      const dead = () => { const h = el.querySelector('#tlh'); if (h) h.textContent = ''; if (my === gen && box.isConnected) box.innerHTML = '<div class="field" style="display:grid;place-items:center;padding:24px;cursor:default"><h2 class="c">جوالك ما يدعم هالجولة، والجاية دورك</h2></div>'; if (mine && !told) c.later(P.W[0].back, () => { if (B.out) return finish(B.out); B.out = { o: 0, n: 0, t: 0, d: 9999 }; finish(B.out); }); };
      const S0 = {}, seen = {};
      const shown = (i) => { const p = Tr.at(i), s = p ? [p.x, p.y] : (S0[i] || (S0[i] = spawn(c.s, i))); return s; };
      const open = (K) => {
        if (my !== gen || !box.isConnected) return;
        let wn = '';
        cur = view(box, K, { plan: P, now, say(ev, a) {
          sounds(ev); const who = a && a.id !== undefined ? c.p[a.id] : null;
          if (ev === 'wet') { Snd.play('splash', a.me ? 1 : .5, a.me ? 1 : 1.25); if (a.me) { buzz([30, 40, 70]); cur.pop(a.x, a.z, B && B.sh && now() - B.sh < 900 ? SAY.shoved[0] : pick(SAY.wet), 'blue', 1500); } else if (who) cur.pop(a.x, a.z, `${c.nm(a.id)} تبلل`, 'mini', 1500, 1.6); }
          if (ev === 'fall' && a.me) { Snd.play('cloth', 1, 1.2); hint(); }
          if (ev === 'win') { Snd.play(a.me ? 'win' : 'stamp', a.me ? 1 : .5); if (a.me) { buzz(40); cur.pop(0, 0, act(a.id).f && act(a.id).f.n >= WN ? 'صمدت للآخر!' : pick(SAY.win), 'gold', 2200); hint(); } }
          if (ev === 'back' && a.i < WN - 1 && B && !B.out) Snd.play('stick', .6, 1.2);
        }, actors(t, dt) {
          const L = ids().map((i) => { const f = act(i).f, p = c.p[i]; if (i === c.me) return { id: i, me: true, av: p.av, x: B.x, z: B.z, vx: B.vx, vz: B.vz };
            const [x, z] = shown(i), s = seen[i] || (seen[i] = { x, z, vx: 0, vz: 0 }), k = dt > 0 ? .45 : 0; if (k) { s.vx += ((x - s.x) / dt - s.vx) * k; s.vz += ((z - s.z) / dt - s.vz) * k; } s.x = x; s.z = z;
            return { id: i, name: p.n, av: p.av, x, z, vx: s.vx, vz: s.vz, out: f || null, off: !p.on }; });
          if (B) {
            if (!B.out) {
              step(B, P, t, pad || { x: 0, y: 0 }, Core.kin(c.s, c.me, L.filter((a) => !a.me && !a.out)), (a, got) => { cur.bump(got ? c.me : a.id); Snd.play('tap2', got ? 1 : .6, got ? .8 : 1.1); if (got) { B.sh = t; buzz(25); Snd.play('thud', .5, 1.6); } });
              if (!B.out && alone(c, c.me, mm, t)) B.out = crown(B, P, t);
              if (B.out) finish(B.out);
              else if (t > 0 && Math.hypot(B.x - sent[0], B.z - sent[1]) > .04 && c.live(c.me, { x: r2(B.x), y: r2(B.z), t: Math.round(t), q: Math.round(B.q) })) sent = [B.x, B.z];
            }
            if (UI.btn) { UI.btn.show(!B.out); UI.btn.cool((B.cd - B.t) / 1100); } const a = L.find((q) => q.me); if (a) { a.x = B.x; a.z = B.z; a.vx = B.out ? 0 : B.vx; a.vz = B.out ? 0 : B.vz; a.out = B.out; }
            if (mis && mis.on && pad) { pad.stop(); pad = null; } const w = P.W.filter((q) => q.t0 <= t).length, tx = `الموجة ${Math.max(1, w)} من ${WN}`; if (tx !== wn) { wn = tx; const e = el.querySelector('#tlw'); if (e) e.textContent = tx; }
          }
          if (mis) mis.tick(t, L); return L;
        } });
        mis = Mischief.play(c, { K, S: cur.S, F: cur.F, under: el.querySelector('.under'), y: TOP, r: 1.45, seat: (i) => cur && cur.H[i] && cur.H[i].g.position, keep: (x, z) => [Math.max(-EX, Math.min(EX, x)), Math.max(-EZ, Math.min(EZ, z))], push(i, x, z) { const b = i === c.me ? B : bots[i]; if (b) { b.kx += x * 5; b.kz += z * 5; if (cur) cur.bump(i); } }, pop: (...a) => cur && cur.pop(...a) });
        hint();
        if (B && !B.out) {
          const F = cur.F; pad = Live.pad(F); // العصا بإبهام، وزر «ادفع» بالثاني
          const go = (x, y) => { const l = Math.hypot(x, y); if (l > 12) { B.fx = x / l; B.fz = y / l; } if (push(B)) { cur.dust(B.x, B.z); Snd.play('cloth', .7, 1.5); } };
          const ky = (e) => { if (e.code === 'Space' && !e.repeat && !(e.target && /INPUT|BUTTON/.test(e.target.tagName))) { e.preventDefault(); go(0, 0); } }; const btn = Live.btn(F, 'ادفع', 'push', () => go(0, 0)); UI.btn = btn;
          addEventListener('keydown', ky); un = () => { UI.btn = null; removeEventListener('keydown', ky); };
          if (now() < START - 700) { const e = document.createElement('div'); e.className = 'intro'; e.innerHTML = '<b>البلاطة الآمنة</b><span>قف على الرمز المطلوب</span>'; F.append(e); setTimeout(() => e.remove(), START - now()); }
        }
      };
      if (!W3.ok()) return dead(); Sets.open('golf').then(open).catch((e) => { console.warn('[khabsa] 3d', e && e.message); dead(); });
    },
    update() { if (UI.sync) UI.sync(); },

    // الآلي: يشوف الرمز، يتأخر كإنسان، يركض، وأحيانًا يغلط
    bot(c, id, m, late) { size(Core.actOf(c.s).length);
      if (m.f) return; const P = planOf(c.s), t = c.now() - c.s.t0, act = (i) => (c.a && c.a[i]) || {}, fin = (f) => { m.f = 1; c.put(id, 'f', f); }; if (t <= 0) return;
      if (!m.B) { const q = act(id).m, s = spawn(c.s, id); m.B = q ? body(q.x, q.y, q.t || 0, q.q) : body(s[0], s[1], 0); m.sent = [m.B.x, m.B.z]; m.sk = .8 + Math.random() * .16; m.pv = {}; }
      const B = bots[id] = m.B, w = P.W.find((q) => t >= q.t0 && t < q.drop), L = Core.actOf(c.s).filter((i) => c.p[i] && !act(i).f);
      if (w && m.w !== w.i) { m.w = w.i; const men = L.some((i) => !c.p[i].b && c.p[i].on), bots = L.filter((i) => c.p[i].b), odd = Math.random(), bad = .03 + .022 * w.i, slow = .04 + .02 * w.i;
        const near = w.safe.slice().sort((a, b) => Math.hypot(TX(a) - B.x, TZ(a) - B.z) - Math.hypot(TX(b) - B.x, TZ(b) - B.z)); let k = near[Math.random() < .78 ? 0 : 1] === undefined ? near[0] : near[Math.random() < .78 ? 0 : 1];
        if (odd < bad || (!men && bots.length > 1 && bots[0] !== id)) k = pick([...Array(N).keys()].filter((q) => !w.safe.includes(q))); // إن طاح كل الناس لا يطوّل الآليون
        m.at = t + 380 + Math.random() * 520 + (odd > 1 - slow ? CD[w.i] * .55 : 0); m.to = [TX(k) + (Math.random() - .5) * 1.5, TZ(k) + (Math.random() - .5) * 1.5]; }
      const near = L.filter((i) => i !== id).map((i) => { const q = act(i).m, s = q ? [q.x, q.y] : spawn(c.s, i), v = m.pv[i] || (m.pv[i] = { x: s[0], z: s[1], t }), d = Math.max(.12, (t - v.t) / 1000), o = { id: i, x: s[0], z: s[1], vx: (s[0] - v.x) / d, vz: (s[1] - v.z) / d }; m.pv[i] = { x: s[0], z: s[1], t }; return o; });
      let inp = { x: 0, y: 0 }; if (m.to && t >= m.at) { const x = m.to[0] - B.x, z = m.to[1] - B.z, l = Math.hypot(x, z); if (l > .7) inp = { x: x / l, y: z / l, k: Math.min(m.sk, l / (SP * .2)) }; }
      const dg = mis && !(w && w.drop - t < 700) && mis.dodge(id); if (dg) inp = { x: dg.x, y: dg.y, k: m.sk };
      step(B, P, t, inp, Core.kin(c.s, id, near));
      if (!B.out && alone(c, id, m, t)) B.out = crown(B, P, t); if (!B.out && late) B.out = crown(B, P, t);
      if (B.out) return fin(B.out);
      if (Math.hypot(B.x - m.sent[0], B.z - m.sent[1]) > .05 && c.live(id, { x: r2(B.x), y: r2(B.z), t: Math.round(t), q: Math.round(B.q) })) m.sent = [B.x, B.z];
    },

    show(c) {
      const S = c.s.res, o = S.ord.split(',').filter((i) => c.p[i]), top = o[0], pos = o.indexOf(c.me), in_ = pos >= 0, h = Core.rng(c.s.k + 'v')(), pk = (a) => a[Math.floor(h * a.length)], f = (i) => (c.a && c.a[i] && c.a[i].f) || null, stood = (i) => (f(i) ? !!f(i).o : S.n[i] >= WN), any = stood(top);
      const t = in_ && pos === 0 ? (any ? pk(['ثابت مثل الجبل!', 'كفو يا معلّم!', 'أنت سيّد البلاط!']) : 'كلكم تبللتوا، وأنت آخرهم') : in_ && !stood(c.me) ? pk(['نشّف ثيابك وارجع', 'النهر يسلّم عليك', 'أفا! تبللت']) : any ? `${c.nm(top)} ما تبلل!` : 'كلهم تبللوا!';
      const lose = o.length > 2 ? o[o.length - 1] : null, say = (i) => (stood(i) ? (S.n[i] >= WN ? 'صمد للآخر' : 'آخر واحد صامد') : S.n[i] ? `صمد ${waves(S.n[i])}` : 'تبلل من أول موجة');
      return `<h1>${t}</h1><div class="res" style="--n:${o.length}">${o.map((i, n) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - n) * .28}s"><div class="${i === lose ? 'boxed' : n === 0 ? 'fly' : ''}">${Cast.svg(c.p[i].av, stood(i) || n === 0 ? 'happy' : S.ok[i] ? 'wink' : 'dizzy', i !== lose)}${i === lose ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)}<small>${say(i)}${Mischief.tag(c, i)}</small></span>${S.done ? `<span class="pt">+${S.gain[i] || 0}</span>` : ''}</div>`).join('')}</div>`;
    }
  };

  /* ---------- الشرح: موجة حقيقية قصيرة ---------- */
  const STEPS = ['شف الرمز المطلوب', 'اسحب واركض له', 'والباقي يطيح!'];
  function demo(root, av, wait, av2) { size(2);
    UI.stop(); const my = ++gen; root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm"><div class="field"></div></div>`;
    const st = (i) => { const h = root.querySelector('#dt'); if (!h) return; h.textContent = STEPS[i]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= i)); };
    const base = plan('demo'), g = base.W[0].g.slice(), P0 = [22, 17], goal = 8; let w = base.W[0].want; const safe = [goal, 20, 24, 0, 27];
    g.forEach((v, k) => { if (v === w) g[k] = (w + 1 + k % 5) % 6; }); safe.forEach((k) => { g[k] = w; });
    const P = { W: base.W.map((x) => Object.assign({}, x, { t0: 9e5, drop: 9e5, back: 9e5 })), end: 9e9 }; P.W[0] = { i: 0, want: w, safe, g, t0: 900, drop: 5600, back: 9700 };
    const t0 = performance.now(), now = () => performance.now() - t0, A = [{ id: 'd1', me: true, av, x: TX(P0[0]), z: TZ(P0[0]), vx: 0, vz: 0, out: null }, { id: 'd2', name: '', av: av2 || '61', x: TX(P0[1]) - 6, z: TZ(P0[1]), vx: 0, vz: 0, out: null }];
    const run = (a, x, z, from, to, t) => { if (t < from || t > to) { if (t > to) { a.x = x; a.z = z; } a.vx = a.vz = 0; return; } if (!a.s) a.s = [a.x, a.z]; const k = (t - from) / (to - from); a.x = a.s[0] + (x - a.s[0]) * k; a.z = a.s[1] + (z - a.s[1]) * k; a.vx = x - a.s[0]; a.vz = z - a.s[1]; };
    wait(2300, () => st(1)); wait(5400, () => st(2));
    const V = { stop() { UI.stop(); } };
    if (!W3.ok()) { const f = root.querySelector('.field'); f.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;padding:18px;cursor:default'; f.innerHTML = SYM.map((s) => `<div style="background:${s.c};border:3px solid #2B2118;padding:12%;display:grid">${svg(s)}</div>`).join(''); return V; }
    Sets.open('golf', root).then((K) => {
      if (my !== gen || !root.isConnected) return;
      cur = view(root.querySelector('#fld'), K, { demo: true, plan: P, now, say(ev, a) { sounds(ev); if (ev === 'wet') { Snd.play('splash'); cur.pop(a.x, a.z, 'بلللت!', 'blue'); } if (ev === 'win') Snd.play('stamp'); },
        actors(t) { run(A[0], TX(goal), TZ(goal), 2900, 4500, t); run(A[1], TX(11), TZ(11), 3300, 4000, t); if (t > 5750 && !A[1].out) A[1].out = { o: 0 }; if (t > 6900 && !A[0].out) A[0].out = { o: 1 }; hand.style.opacity = t > 2500 && t < 4800 ? 1 : 0; const k = Math.max(0, Math.min(1, (t - 2700) / 350)); hand.style.left = 66 + k * 12 + '%'; hand.style.top = 80 - k * 12 + '%'; return A; } });
      const hand = document.createElement('div'); hand.className = 'hand'; hand.style.opacity = 0; hand.style.zIndex = 3; hand.innerHTML = '<svg viewBox="0 0 60 70"><path d="M22 34V11c0-7 11-7 11 0v19l17 5c5 2 7 6 6 11l-4 20H22L7 45c-3-6 4-10 8-6z" fill="#FFF6E3" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>'; cur.F.append(hand);
    }).catch((e) => console.warn('[khabsa] 3d', e && e.message));
    return V;
  }

  Core.reg({
    id: 'tile', name: 'البلاطة الآمنة', time: 43500, ui: UI, demo, rank, STEPS,
    vs: { tip: 'دفّ خصمك، وخويك ما تدفّه. الفريق اللي يبقى منه أكثر يفوز', unit: 'باقي', show: Core.left, score: (s, a, fin) => Core.stand(s, a, fin, 43500) },
    done: (x) => !!(x && x.f), badge: (x) => (x && x.f && !x.f.o ? '×' : ''),
    RULES: ['يطلع رمز فوق، واركض لبلاطة عليها نفس الرمز قبل يخلص العد', 'البلاطات الباقية تطيح في النهر، واللي عليها يتبلل ويطلع', 'اصدم غيرك وادفه، وزر «ادفع» يعطيك اندفاعة', 'الأول من يصمد أكثر، وعند التساوي الأسرع وصولًا للبلاطة، ومن صمد 4 موجات يأخذ نقاط مركزه', Mischief.RULE], mis: true,
    T: { plan, planOf, body, step, on, off, spawn, push, TX, TZ, SPOT, CD, WN, N, SP } // للاختبار
  });
})();
