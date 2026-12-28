/* =========================================================
   خبصة | زحلقة الثلج، في جبل اللوز بتبوك
   هضبة جليد مستديرة تتكسر حلقاتها من الطرف. ازلق وصادم غيرك حتى يتدحرج في الثلج.
   كل جهاز يحكم على شخصيته فقط، والقائد يحرك الآليين بنفس الدوال.
   الصدمة يكتشفها أي الجهازين أولًا: يأخذ نصيبه منها، ويكتب نصيب الآخر في m
     m = { x, y الموضع، u, v السرعة، t الوقت، g وقت آخر صدمة، j رقم المصدوم في actOf، p, q دفعته }
   فتُطبَّق الصدمة على الطرفين مرة واحدة ولو تأخرت الشبكة 200 مث.
   ========================================================= */
(() => {
  'use strict';
  const RAD = [7.6, 6.3, 5.0, 3.8, 2.7, 1.8], SEG = [10, 9, 7, 6, 4];     // أنصاف أقطار الحلقات وعدد قطع كل حلقة. الباقي قلب ثابت
  const DROP = [8000, 11000, 14200, 17200, 20200, 23000, 25800, 28600, 32000], WARN = 1700; // حلقتان لكل دفعتين، والأخيرة دفعة
  const TIME = 38000, START = 2200, SPOTR = 4.9;                  // مسافة التلامس، ونصف قطر دائرة البداية
  const ACC = 14, VMAX = 6.6, DRAG = 1.05, DASH = 5.4, DCD = 1500, EDGE = .3; // تسارع الدفع، أقصى سرعة به، احتكاك الجليد، الانزلاقة وراحتها، وسماح الحافة
  const TOP = 3, BASE = 9.9;                                    // ارتفاع السطح، ومقياس الشخصية، ونصف قطر سفح الثلج
  let D = 1.72, SC = 1.16; const size = (n) => { const q = Core.room(n); D = 1.72 * q; SC = 1.16 * q; };   // الساحة تكبر مع العدد
  const r2 = (v) => Math.round(v * 100) / 100, pick = (a) => a[Math.random() * a.length | 0], TAU = Math.PI * 2;
  const buzz = (n) => { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };

  /* ---------- الهضبة: دالة صافية من البذرة ---------- */
  const memo = {};
  function ice(seed) {
    if (memo[seed]) return memo[seed];
    const r = Core.rng(seed + 'ice'), rings = SEG.map((n, k) => {
      const off = r() * TAU, first = k * 2, half = Core.shuffle([...Array(n).keys()], r).slice(0, Math.ceil(n / 2));
      return { n, off, R: RAD[k], r: RAD[k + 1], drop: [...Array(n)].map((_, i) => (k === SEG.length - 1 ? DROP[8] : DROP[first + (half.includes(i) ? 0 : 1)]) + (i * 7 % 5) * 45) };
    });
    // متى تسقط القطعة التي تحت النقطة؟ 0 = لا شيء تحتها، وما لا نهاية = القلب الثابت
    const cell = (x, z) => { const d = Math.hypot(x, z); if (d >= RAD[0]) return 0; if (d < RAD[SEG.length]) return Infinity; const k = rings.findIndex((q) => d >= q.r), q = rings[k], a = (((Math.atan2(z, x) - q.off) % TAU) + TAU) % TAU; return q.drop[Math.min(q.n - 1, Math.floor(a / TAU * q.n))]; };
    const until = (x, z) => { const d = Math.hypot(x, z) || 1, ux = x / d, uz = z / d; let m = cell(x, z); [[-ux, -uz], [-uz, ux], [uz, -ux]].forEach(([a, b]) => { m = Math.max(m, cell(x + a * EDGE, z + b * EDGE)); }); return m; };
    // نصف القطر المأمون عند الوقت t (يحسب التشقق خطرًا)
    const safe = (t) => { let k = 0; while (k < SEG.length && rings[k].drop.some((q) => q - 900 < t)) k++; return RAD[k]; };
    return (memo[seed] = { rings, cell, until, safe });
  }
  const iceOf = (s) => ice(s.seed + s.k);
  const spawn = (s, id) => { const l = Core.actOf(s), n = Math.max(2, l.length), o = Core.shuffle(l, Core.rng(s.seed + s.k + 'sp')), i = Math.max(0, o.indexOf(id)), a = Math.PI / 2 + i / n * TAU; return [Math.cos(a) * SPOTR, Math.sin(a) * SPOTR]; };

  /* ---------- الجسم على الجليد ----------
     B.out = { o, n, t, d } عند انتهاء مشواره. B.rep آخر صدمة وجّهها لغيره */
  const body = (x, z, t, v) => ({ x, z, vx: v ? v.u || 0 : 0, vz: v ? v.v || 0 : 0, fx: -x, fz: -z || .01, t, dash: 0, cd: 0, last: {}, seen: {}, by: null, rep: null, out: null });
  // أين هو الآن حسب آخر رسالة؟ يكمل انزلاقه بنفس الاحتكاك
  const pred = (m, t) => { const a = Math.max(0, Math.min(450, t - (m.t || 0))) / 1000, k = Math.exp(-DRAG * a), e = (1 - k) / DRAG; return { x: m.x + (m.u || 0) * e, z: m.y + (m.v || 0) * e, vx: (m.u || 0) * k, vz: (m.v || 0) * k }; };
  const wire = (B) => { const o = { x: r2(B.x), y: r2(B.z), u: r2(B.vx), v: r2(B.vz), t: Math.round(B.t) }; if (B.rep) Object.assign(o, B.rep); return o; };
  const cap = (B, m) => { const v = Math.hypot(B.vx, B.vz); if (v > m) { B.vx *= m / v; B.vz *= m / v; } };
  function fall(B, t) { const k = B.by && t - B.by.t < 3500 ? B.by.j + 1 : 0; B.out = { o: 0, n: Math.min(9999, Math.floor(Math.max(0, t) / 1000)), t: Math.max(0, Math.min(99999, Math.round(t))), d: k }; }
  /* near: [{ id, j, x, z, vx, vz }]، hit(o, قوة, أنا المصدوم؟) */
  function step(B, I, now, inp, near, hit) {
    if (B.out) return;
    if (now - B.t > 600) { const a = B.t; B.t = now - 20; B.vx = B.vz = 0; const u = I.until(B.x, B.z); if (u <= B.t) { fall(B, Math.max(a, u)); return; } } // رجع من انقطاع: كان واقفًا مكانه
    while (B.t < now && !B.out) {
      const b = B.t = Math.min(now, B.t + 16), dt = .016, go = b >= START ? Math.hypot(inp.x, inp.y) : 0;
      if (go > .12) { const k = Math.min(1, go * 1.4), ux = inp.x / go, uz = inp.y / go, al = B.vx * ux + B.vz * uz; B.fx = ux; B.fz = uz; const f = al > VMAX * k ? 0 : al < 0 ? 1.35 : 1; B.vx += ux * ACC * k * f * dt; B.vz += uz * ACC * k * f * dt;
        const sx = B.vx - ux * al, sz = B.vz - uz * al, g = Math.min(1, dt * 1.5); B.vx -= sx * g; B.vz -= sz * g; } // انعطاف خفيف حتى لا يعاند الإصبع
      const k = Math.exp(-DRAG * dt * (go > .12 ? .6 : 1)); B.vx *= k; B.vz *= k;
      near.forEach((o) => {
        let dx = B.x - o.x, dz = B.z - o.z, d = Math.hypot(dx, dz); if (d >= D) return; if (d < .02) { dx = .02; dz = 0; d = .02; }
        const nx = dx / d, nz = dz / d, p = (D - d) * Math.min(1, dt * 9); B.x += nx * p; B.z += nz * p;
        const close = -((B.vx - o.vx) * nx + (B.vz - o.vz) * nz); if (o.m || close < .5 || b - (B.last[o.id] || -9e3) < 450) return;
        const J = Math.min(12, close * .74 + .9); B.last[o.id] = b; const into = -(B.vx * nx + B.vz * nz) > close * .5; // من الصادم؟
        B.vx += nx * J * (into ? .8 : 1.1); B.vz += nz * J * (into ? .82 : 1.12); const q = into ? 1.12 : .82; B.rep = { g: Math.round(b), j: o.j, p: r2(-nx * J * q), q: r2(-nz * J * q) }; cap(B, 13); if (into) B.dash = Math.min(B.dash, b); else B.by = { j: o.j, t: b };
        if (hit) hit(o, J, !into);
      });
      B.x += B.vx * dt; B.z += B.vz * dt; if (I.until(B.x, B.z) <= b) fall(B, b);
    }
  }
  // صدمة اكتشفها جهاز غيري وأنا طرفها
  function take(B, me, id, j, m, now, hit) {
    if (!m || !m.g || B.seen[id] === m.g) return; const first = B.seen[id] === undefined; B.seen[id] = m.g; if (B.out || m.j !== me || now - m.g > (first ? 500 : 900) || Math.abs((B.last[id] || -9e3) - m.g) < 520) return;
    B.last[id] = Math.max(m.g, now - 200); B.vx += m.p; B.vz += m.q; cap(B, 13); B.by = { j, t: now }; if (hit) hit(id, Math.hypot(m.p, m.q));
  }
  const slideOn = (B, x, z) => { if (B.out || B.t < B.cd || B.t < START) return false; const l = Math.hypot(x, z) || 1; B.fx = x / l; B.fz = z / l; B.vx += B.fx * DASH; B.vz += B.fz * DASH; cap(B, 11.5); B.dash = B.t + 520; B.cd = B.t + DCD; return true; };
  const crown = (B, t) => ({ o: 1, n: Math.floor(Math.min(TIME, t) / 1000), t: Math.min(TIME, Math.round(t)), d: Math.min(9999, Math.round(Math.hypot(B.x, B.z) * 100)) });
  // بقي وحده: كل من سواه انتهى (أو غاب أكثر من 4 ثوانٍ)
  function alone(c, id, m, now) { const l = Core.actOf(c.s).filter((i) => Core.foe(c.s, i, id) && c.p[i] && !(c.a && c.a[i] && c.a[i].f)), here = l.filter((i) => c.p[i].on); if (here.length) { m.al = 0; return false; } if (!m.al) m.al = now + (l.length ? 4000 : 700); return now >= m.al; }

  /* ---------- عقل الآلي: يطارد، يخاف من الحافة، ويغلط ---------- */
  function think(B, I, t, near, m) {
    const d = Math.hypot(B.x, B.z), out = d > .1 ? (B.vx * B.x + B.vz * B.z) / d : 0, R = I.safe(t + 700), stop = Math.max(0, out) ** 2 / (2 * ACC * m.sk), gap = R - d - stop;
    if (t < (m.at || 0)) return m.in;
    m.at = t + 130 + Math.random() * 230; let x, z, k = 1;
    if (gap < m.shy) { x = -B.x; z = -B.z; x -= B.vx * .5; z -= B.vz * .5; if (Math.random() < m.bad) { x = B.vx; z = B.vz; } m.want = null; }
    else {
      if (!m.want || t > m.wt || !near.some((o) => o.id === m.want)) { const l = near.filter((o) => !o.m).sort((a, b) => Math.hypot(a.x - B.x, a.z - B.z) - Math.hypot(b.x - B.x, b.z - B.z)); m.want = l.length ? (Math.random() < .7 ? l[0] : pick(l)).id : null; m.wt = t + 1500 + Math.random() * 2200; m.lz = Math.random() < .2 ? t + 500 + Math.random() * 700 : 0; }
      const o = near.find((q) => q.id === m.want); if (!o || t < m.lz) { x = -B.x * .4; z = -B.z * .4; k = .5; } else { const q = Math.hypot(o.x - B.x, o.z - B.z), e = Math.min(.5, q / 9); x = o.x + o.vx * e - B.x; z = o.z + o.vz * e - B.z; const w = Math.max(0, .5 - gap / 5); x -= B.x * w; z -= B.z * w; k = m.sk; if (q < 4.2 && q > 1.6 && gap > 2.2 && t > START + 2600 && Math.random() < m.dash) slideOn(B, x, z); }
    }
    const l = Math.hypot(x, z) || 1, a = (Math.random() - .5) * m.wob; x /= l; z /= l; return (m.in = { x: (x * Math.cos(a) - z * Math.sin(a)) * k, y: (x * Math.sin(a) + z * Math.cos(a)) * k });
  }
  const mind = () => ({ sk: .72 + Math.random() * .24, shy: 1.3 + Math.random() * 1.2, bad: .02 + Math.random() * .05, dash: .07 + Math.random() * .13, wob: .5 + Math.random() * .5, in: { x: 0, y: 0 } });

  /* ---------- الترتيب ---------- */
  function rank(s, a) {
    const l = Core.actOf(s), v = {}; l.forEach((i) => { const x = (a && a[i]) || {}, f = x.f; v[i] = f ? [f.o, f.t, f.o ? -f.d : 0] : [0, Math.min(TIME, (x.m && x.m.t) || 0) / 10, 0]; });
    const cmp = (p, q) => v[q][0] - v[p][0] || v[q][1] - v[p][1] || v[q][2] - v[p][2];
    const ord = l.slice().sort((p, q) => cmp(p, q) || (p < q ? -1 : 1)), place = {}, ok = {}, n = {}, half = Math.ceil(ord.length / 2);
    ord.forEach((i, k) => { place[i] = k && !cmp(ord[k - 1], i) ? place[ord[k - 1]] : k; ok[i] = place[i] < half ? 1 : 0; const x = (a && a[i]) || {}; n[i] = Math.max(0, Math.min(9999, Math.round(x.f ? x.f.n : ((x.m && x.m.t) || 0) / 1000) || 0)); });
    return { ord, place, ok, n };
  }

  /* ---------- المشهد ---------- */
  const CSS = `<style>#fld .field{container-type:inline-size;background:#CFE3F3}.sl-top{position:absolute;top:8px;left:50%;transform:translateX(-50%) rotate(-1deg);z-index:2;white-space:nowrap;pointer-events:none;font:400 clamp(19px,6.2cqw,44px)/1.15 Lalezar,Tahoma,sans-serif;background:#FFF6E3;color:#2B2118;border:3px solid #2B2118;padding:1px 14px 5px}
.sl-top.hot{background:#F0705A}.sl-top.new{animation:sl .28s steps(5)}.under.sl{font-size:15px;white-space:nowrap;min-height:0}.under.sl>*{background:var(--cream);color:var(--ink);border:2.5px solid var(--ink);padding:0 9px 2px;line-height:1.5;font-weight:700}.under.sl b i{display:inline-block;width:62px;height:13px;border:3px solid var(--ink);background:var(--cream);vertical-align:-1px;margin-inline-start:6px;overflow:hidden}.under.sl b i::before{content:"";display:block;height:100%;background:var(--yel);transform-origin:100% 50%;transform:scaleX(var(--v,1))}
body.tv .under.sl{font-size:22px}@keyframes sl{0%{transform:translateX(-50%) scale(1.25) rotate(4deg)}}</style>`;
  const SNOW = '#F7FBFF', SHADE = '#D5E4F1', ICE = ['#A5DBF2', '#BCE7F7'];

  /* view(host, K, { ice, now(), actors(t, dt) → [{ id, me, name, av, x, z, vx, vz, dash, out, off }], say(ev, a) }) */
  function view(host, K, o) {
    host.innerHTML = `${CSS}<div class="field"><div class="layer"></div><div class="sl-top" role="status">استعد!</div><div class="pops"></div></div>`;
    const F = host.querySelector('.field'), { T, C } = K, E = Land(K), I = o.ice, still = K.still, S = K.stage(F.querySelector('.layer'), { theme: Object.assign({}, E.themes.snow, { ground: '#DCE9F5' }), fov: 34, reach: 15 }), chip = F.querySelector('.sl-top'), pops = F.querySelector('.pops'), add = (x) => { S.add(x); return x; };
    S.scene.fog.near = 52; S.scene.fog.far = 105;

    const Y = Sets.slide && Sets.slide(K, S, { BASE }); // قطع بلندر (sets/slide.js)، وبلا الحزمة يبقى الشكل القديم
    // الجبل والثلج وما حوله: قطعة واحدة مدموجة
    const fix = new T.Group(), put = (x, a, y, z, ry = 0) => { fix.add(K.at(x, a, y, z, ry)); return x; }, pile = (w, h, d, c = SNOW) => E.dune(w, h, d, c), G0 = '#8B7B78', G1 = '#7A6B6C';
    if (!Y) { [[-13, -26, 9, 12, G1], [-4.6, -29, 8.6, 13.5, G0], [4.8, -27.5, 8, 11.6, '#988884'], [13.4, -27, 9, 13, G1], [-21, -30, 9, 13, G0], [22, -31, 9, 13, G0]].forEach(([x, z, r, h, c], i) => put(E.peak(r, h, c, SNOW), x, -1.5, z, i * .7));
    put(pile(17, 2.6, 8), -8.5, -.7, -20.5); put(pile(17, 2.3, 8), 8.5, -.7, -20.5); put(pile(9, 1.6, 5), 0, -.5, -18.6);
    put(E.tent(4.6, 2, 2.6), -4.4, .1, -14.7, .16); put(pile(4.4, .42, 1.2), -4.4, 1.9, -14.9); }
    const wood = () => { const q = K.cyl(.13, .13, 1.4, '#6B4326', 8, .05); q.rotation.set(Math.PI / 2, 0, 0); return q; }, FX = .7, FZ = -13.4, FY = .1;
    [.4, 1.5, 2.6].forEach((a) => { const g = K.group(wood()); g.position.set(FX, FY + .15, FZ); g.rotation.y = a; fix.add(g); }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; put(K.stone(.24), FX + Math.cos(a) * .95, FY, FZ + Math.sin(a) * .8); } if (Y) Y.land(FX, FZ); else put(E.dallah(1.1), FX + 1.8, FY, FZ + .3, -.5);
    if (!Y) [[-8.4, -13.6, 3.4], [-10.8, -16.5, 4.4], [5, -15.6, 4], [7.6, -13.2, 3.4], [10.2, -16.4, 4.6], [-9.9, -8.6, 3], [10.1, -9, 3.1], [-1.4, -17.6, 4]].forEach(([x, z, h]) => { put(E.juniper(h, true), x, .1, z); put(pile(1.8, .35, 1.4), x, 0, z + .2); });
    if (!Y) [[-8, 9.4, 1.6, .3], [8, 9.1, 1.7, -.35]].forEach(([x, z, w, a]) => { put(K.crate(w, 1.1, w * .85), x, 0, z, a); const q = pile(w * 1.02, .3, w * .9); q.position.y = 1.1; const g = K.group(q); g.position.set(x, 0, z); g.rotation.y = a; fix.add(g); });
    put(K.cyl(6.95, BASE - 1.1, TOP - .85, SHADE, 26), 0, (TOP - .85) / 2, 0); put(K.cyl(6.87, 6.87, .06, '#E8F2FA', 26, 0), 0, TOP - .84, 0);  // سفح الهضبة تحت الجليد
    { const r = Core.rng('snow'); for (let i = 0; i < (Y ? 0 : 20); i++) { const a = i / 20 * TAU + r() * .15, q = BASE - .9 + r() * .7; put(pile(3.6 + r() * 1.2, .85 + r() * .5, 2.6, i % 3 ? SNOW : '#ECF4FB'), Math.cos(a) * q, -.1, Math.sin(a) * q, -a + Math.PI / 2); } }
    add(K.bake(fix));
    // نار صغيرة ودخان ثلج يتساقط
    const fire = K.group(K.at(K.cone(.42, 1, '#F08A3C', 7, .06), 0, .5, 0), K.at(K.cone(.24, .6, C.yel, 7, 0), .06, .36, .24)); fire.position.set(FX, FY + .2, FZ); add(fire);
    const fN = still ? 0 : 130, fp = new Float32Array(fN * 3), fr = Core.rng('flake'); for (let i = 0; i < fN; i++) { fp[i * 3] = (fr() - .5) * 26; fp[i * 3 + 1] = fr() * 16; fp[i * 3 + 2] = fr() * 34 - 24; } const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3)); const flakes = new T.Points(fg, new T.PointsMaterial({ color: '#ffffff', size: .26, sizeAttenuation: true })); flakes.frustumCulled = false; add(flakes);

    // قطع الجليد: كل قطعة لوح بحد أسود، ولمعة، وشقوق تظهر قبل السقوط
    const matW = K.mat('#FFD3C6'), slab = []; const poly = (pts, h, c) => { const g = E.extrude(pts, h, c, .08); g.rotation.x = Math.PI / 2; return K.group(g); };
    const streak = (g, x, z, w, a, c = '#F2FCFF') => { const m = K.box(w, .02, .13, c, 0); m.children[0].castShadow = false; m.position.set(x, .02, z); m.rotation.y = a; g.add(m); };
    I.rings.forEach((q, k) => { for (let i = 0; i < q.n; i++) {
      const a0 = q.off + i / q.n * TAU, a1 = q.off + (i + 1) / q.n * TAU, am = (a0 + a1) / 2, rm = (q.R + q.r) / 2, cx = Math.cos(am) * rm, cz = Math.sin(am) * rm, jr = Core.rng('j' + k + i), P = [], N = 5, gp = .035; // رؤوس القطعة حول مركزها
      for (let n = 0; n <= N; n++) { const a = a0 + (a1 - a0) * n / N, rr = q.R - gp + (n && n < N ? (jr() - .5) * (k ? .1 : .34) : 0); P.push([Math.cos(a) * rr - cx, Math.sin(a) * rr - cz]); } for (let n = N; n >= 0; n--) { const a = a0 + (a1 - a0) * n / N; P.push([Math.cos(a) * (q.r + gp) - cx, Math.sin(a) * (q.r + gp) - cz]); }
      const c = ICE[(i + k) % 2], g = K.group(K.at(poly(P, .8, c), 0, -.4, 0)), w = Y ? g : new T.Group(); streak(w, .1 - jr() * .3, .1, .9 + jr() * .5, .6); streak(w, .35, -.18, .4, .6); const d = K.bake(g), lw = Y ? new T.Group() : K.bake(w); d.children.forEach((m) => { m.userData.c = m.material; }); w.children.length = 0; // اللمعة مدمجة في قطعتها فيقل الرسم
      // شقوق
      const cr = new T.Group(); let px = 0, pz = 0; for (let n = 0; n < 5; n++) { const a = am + (n % 2 ? 1 : -1) * (.6 + jr() * .5) + (n > 2 ? Math.PI : 0), l = .5 + jr() * .35; if (n === 3) { px = 0; pz = 0; } const nx = px + Math.cos(a) * l, nz = pz + Math.sin(a) * l, m = K.box(l + .06, .025, .1, C.ink, 0); m.position.set((px + nx) / 2, .035, (pz + nz) / 2); m.rotation.y = -a; cr.add(m); px = nx; pz = nz; } const lc = K.bake(cr); lc.visible = false;
      const root = K.group(d, lw, lc); root.position.set(cx, TOP, cz); add(root); slab.push({ root, d, lc, cx, cz, am, drop: q.drop[i], st: 0, tone: d.children.find((m) => m.material !== K.mat('#fff') && m.castShadow) || d.children.find((m) => m.castShadow) });
    } });
    { const n = 14, P = [...Array(n)].map((_, i) => [Math.cos(i / n * TAU) * (RAD[SEG.length] - .04), Math.sin(i / n * TAU) * (RAD[SEG.length] - .04)]), g = K.group(K.at(poly(P, .8, '#D3F1FB'), 0, -.4, 0)); streak(g, -.3, .2, 1.3, .6, '#fff'); streak(g, .2, -.25, .7, .6, '#fff'); add(K.at(K.bake(g), 0, TOP, 0)); }

    const rg = (a, b, c, y) => { const m = new T.Mesh(new T.RingGeometry(a, b, 28), new T.MeshBasicMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; }, ringW = rg(.98, 1.22, C.yel, .07), mark = K.group(ringW, rg(.87, 1.33, C.ink, .05)), arrow = K.cone(.28, .48, C.red, 4, .08); arrow.rotation.x = Math.PI; const you = K.label('أنت', { h: 1, bg: C.yel, top: true }); you.renderOrder = 12; mark.visible = arrow.visible = you.visible = false; S.add(mark, arrow, you);

    const H = {}, V3 = new T.Vector3(); let live = true, chipK = null, warned = -1, broke = -1, pan = 0, n0 = o.now();
    const pop = (x, y, z, html, cls = '', ms = 1500) => { const e = document.createElement('div'); e.className = 'say ' + cls; const [l, t] = S.toScreen(x, y, z), m = cls === 'mini' ? 19 : 28; e.style.left = Math.max(m, Math.min(100 - m, l)) + '%'; e.style.top = Math.max(18, Math.min(88, t)) + '%'; e.innerHTML = html; pops.append(e); setTimeout(() => e.remove(), ms); };
    const flat = (col) => Cast.COL[+col[1] || 0];
    // كرة الثلج: جسم أبيض بوجه اللاعب ولفحة بلونه
    const snowball = (av) => { const g = new T.Group(), r = new T.Group(), b = K.ball(1, SNOW, .08), f = new T.Mesh(new T.PlaneGeometry(1.5, 1.12), new T.MeshBasicMaterial({ map: K.faceTex('dizzy'), transparent: true, depthWrite: false })); [[.6, .5, .5], [-.7, .3, .45], [.1, -.8, .5], [-.3, .75, -.5], [.6, -.2, -.7]].forEach(([x, y, z]) => r.add(K.at(K.ball(.2, SHADE, 0), x, y, z))); const sc = K.part(new T.TorusGeometry(.9, .2, 8, 22), new T.TorusGeometry(.9, .27, 8, 22), flat(av)), tail = K.box(.3, .75, .12, flat(av), .06); sc.rotation.x = Math.PI / 2 - .22; sc.position.y = -.4; tail.position.set(.45, -.72, .98); tail.rotation.set(-.2, 0, .2); f.position.set(0, .3, 1.02); f.rotation.x = -.24; const s = K.group(sc, tail); r.add(b); g.add(r, f, s); g.f = f; g.r = r; g.s = s; g.visible = false; add(g); return g; };
    const seats = [[0, 10.4], [-2.2, 10.3], [2.2, 10.3], [-4.3, 9.9], [4.3, 9.9], [-6.2, 8.7], [6.2, 8.7], [-7.4, 6.4], [7.4, 6.4], [-8, 4]];
    const mk = (a, i) => { const g = K.hero(a.av); g.scale.setScalar(SC); add(g); const nm = a.me || !a.name ? null : add(K.label(a.name, { h: .92, top: true })); return { g, nm, i, u: a.out && !a.out.o ? 99 : -1, x: a.x, z: a.z, ry: Math.atan2(-a.x, -a.z), sq: 0, win: 0, b: null, tr: 0 }; };

    function slabs(t) {
      let w = false; slab.forEach((s) => {
        if (t < s.drop - WARN) { if (s.st) { s.st = 0; s.root.visible = true; s.root.position.set(s.cx, TOP, s.cz); s.root.rotation.set(0, 0, 0); } return; }
        if (t < s.drop) { w = true; if (s.st !== 1) { s.st = 1; s.lc.visible = true; } const v = 1 - (s.drop - t) / WARN, q = Math.floor(t / 70); s.root.position.y = TOP - .06 * v + (still ? 0 : ((q * 7 + s.cx * 13) % 3 - 1) * .03 * v); s.root.rotation.z = still ? 0 : ((q * 5 + s.cz * 11) % 3 - 1) * .012 * v; const on = Math.floor(t / 210) % 2 || v > .8; if (s.on !== on) { s.on = on; s.d.children.forEach((m) => { if (m.castShadow) m.material = on ? matW : m.userData.c; }); } s.lc.scale.setScalar(.3 + .5 * Math.min(1, v * 1.8)); return; }
        const u = (t - s.drop) / 1000; if (u > 1.1) { if (s.st !== 3) { s.st = 3; s.root.visible = false; } return; }
        if (s.st !== 2) { s.st = 2; if (u < .4) S.puff(s.cx * 1.05, TOP - .4, s.cz * 1.05, [SNOW, '#CFEAF7', '#A5DBF2'], 4, 3); } const k = u * u, ox = Math.cos(s.am), oz = Math.sin(s.am); s.root.position.set(s.cx + ox * (u * 1.2 + k * 3), TOP - k * 4.2, s.cz + oz * (u * 1.2 + k * 3)); s.root.rotation.set(oz * k * 1.6, 0, -ox * k * 1.6); s.root.scale.setScalar(u > .8 ? Math.max(.01, 1 - (u - .8) / .3) : 1);
      });
      const nw = DROP.findIndex((q) => t >= q - WARN && t < q), nb = DROP.findIndex((q) => t >= q && t < q + 500); if (nw >= 0 && warned !== nw) { warned = nw; o.say('warn', nw); } if (nb >= 0 && broke !== nb) { broke = nb; S.shake(.28); o.say('break', nb); }
      return w;
    }
    // السقوط: يتشبث لحظة، يتدحرج على السفح ويكبر كرة ثلج، ثم يلف إلى مقعده أمام الهضبة
    function tumble(h, a, u, ts) {
      const L = Math.hypot(h.x, h.z) || 1, ux = h.x / L, uz = h.z / L, g = h.g; if (!h.b) h.b = snowball(a.av); const b = h.b, seat = seats[h.seat], ang = Math.atan2(uz, ux), A1 = Math.atan2(seat[1], seat[0]); let dA = A1 - ang; dA = Math.atan2(Math.sin(dA), Math.cos(dA));
      if (u < .38) { g.visible = true; b.visible = false; const k = u / .38; g.position.set(h.x + ux * k * .9, TOP + Math.sin(k * Math.PI) * .7, h.z + uz * k * .9); g.rotation.set(0, Math.atan2(ux, uz), 0); g.anim('fall').mood('shock'); return; }
      g.visible = false; b.visible = true; const D1 = .75, D2 = still ? 0 : Math.max(.35, Math.abs(dA) * .42), v = u - .38;
      let r, y, an = ang, s, roll = 0;
      if (v < D1) { const k = v / D1; r = L + .9 + (BASE + .3 - L - .9) * k; y = TOP + (0 - TOP) * k * k + Math.abs(Math.sin(k * 9)) * .3; s = .5 + k * .55; roll = k * 9; }
      else if (v < D1 + D2) { const k = (v - D1) / D2; an = ang + dA * k; r = BASE + .3 + (Math.hypot(...seat) - BASE - .3) * k; y = Math.abs(Math.sin(k * 7)) * .25; s = 1.05; roll = 9 + k * Math.abs(dA) * 7; }
      else { const k = v - D1 - D2; an = A1; r = Math.hypot(...seat); y = still ? 0 : Math.max(0, Math.sin(Math.min(1, k * 3) * Math.PI)) * .5; s = 1.05; if (!h.landed) { h.landed = true; if (u < 6) { S.puff(seat[0], .4, seat[1], [SNOW, SHADE, '#fff'], 14, 4.4); o.say('land', a); } } }
      const x = Math.cos(an) * r, z = Math.sin(an) * r, qs = Math.floor(ts * 12) / 12; b.position.set(x, y + (h.landed ? 1.25 : .95) * s, z); b.scale.setScalar(s * (a.me ? 1.12 : .98));
      if (h.landed) { b.rotation.set(0, 0, still ? 0 : Math.sin(qs * 3 + h.i) * .07); b.r.rotation.set(0, 0, 0); b.f.visible = b.s.visible = true; const md = v < 3.4 ? 'dizzy' : 'idle'; if (h.md !== md) { h.md = md; b.f.material.map = K.faceTex(md); } } else { b.f.visible = Math.sin(roll) > -.2; b.s.visible = false; b.rotation.set(0, v < D1 ? Math.atan2(ux, uz) : 0, Math.sin(roll) * .5); b.r.rotation.x = roll; if (!still && Math.random() < .3) S.puff(x, .5, z, [SNOW, '#fff'], 1, 2); }
      if (h.nm) { h.nm.visible = h.landed && u < 60; h.nm.position.set(x, 3.3, z); }
      h.sx = x; h.sz = z;
    }
    S.loop((ts, sdt) => {
      if (!live) return; const t = o.now(), dt = Math.max(0, Math.min(.4, (t - n0) / 1000)); n0 = t; const w = slabs(t), qs = Math.floor(ts * 12) / 12, L = o.actors(t, dt); let left = 0, me = null, seat = null;
      const outs = L.filter((a) => a.out && !a.out.o).sort((a, b) => a.out.t - b.out.t); outs.forEach((a) => { const h = H[a.id]; if (h && h.seat === undefined) { const used = Object.values(H).map((q) => q.seat); h.seat = a.me && !used.includes(0) ? 0 : [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].find((k) => !used.includes(k)); } });
      L.forEach((a, i) => { const h = H[a.id] || (H[a.id] = mk(a, i)), g = h.g; if (!a.out) left++;
        if (a.out && !a.out.o) { if (h.seat === undefined) h.seat = a.me ? 0 : Math.min(9, i + 1); if (h.u < 0) { h.u = 0; h.x = a.x; h.z = a.z; o.say('fall', a); } h.u += dt; tumble(h, a, h.u, ts); if (a.me && h.landed) seat = h; return; }
        const sp = Math.hypot(a.vx || 0, a.vz || 0), win = a.out && a.out.o, r = Math.hypot(a.x, a.z), risk = !win && I.until(a.x * (1 + 1.1 / (r || 1)), a.z * (1 + 1.1 / (r || 1))) <= t + 250; h.sq = Math.max(0, h.sq - sdt * 3.4); const q = Math.sin(h.sq * 9) * h.sq * .28;
        const belly = a.dash > t && !win; h.bl = (h.bl || 0) + ((belly ? 1 : 0) - (h.bl || 0)) * Math.min(1, sdt * 16); g.visible = true; g.position.set(a.x, TOP + h.bl * .55, a.z); g.scale.set(SC * (1 + q), SC * (1 - q), SC * (1 + q));
        const want = win ? 0 : sp > .8 ? Math.atan2(a.vx, a.vz) : h.ry; let d = want - h.ry; d = Math.atan2(Math.sin(d), Math.cos(d)); h.ry += d * Math.min(1, sdt * (win ? 6 : 12)); if (sp < .8 && !win) { let e = -h.ry; h.ry += e * Math.min(1, sdt * 1.5); } g.rotation.set(0, h.ry, 0); g.rotateX(h.bl * 1.35 + (still ? 0 : Math.min(.3, sp * .03)) * (1 - h.bl)); if (h.sq > 0) g.rotateZ(Math.sin(h.sq * 16) * h.sq * .5);
        g.anim(win ? 'cheer' : risk || h.sq > .25 || belly ? 'fall' : a.go ? 'run' : 'idle').mood(win ? 'happy' : h.sq > .25 || risk ? 'shock' : a.off ? 'sleep' : belly ? 'happy' : sp > 3 ? 'sly' : 'idle'); g.tick(ts); if (Y && !win && !belly) Y.slip(g, a, ts, sp);
        h.tr += sp * sdt; if (h.tr > (belly ? .5 : 2.2)) { h.tr = 0; if (sp > 3) S.puff(a.x - a.vx * .06, TOP + .1, a.z - a.vz * .06, ['#fff', '#DDF3FC'], belly ? 2 : 1, 1.8); }
        if (win && !h.win) { h.win = 1; S.puff(a.x, TOP + 2, a.z, [C.yel, C.red, '#fff', '#6FB1E0'], a.me ? 26 : 12, 6); o.say('win', a); }
        if (h.nm) { h.nm.visible = true; h.nm.position.set(a.x, TOP + 3.1, a.z); } if (a.me) me = a; });
      Object.keys(H).forEach((i) => { if (!L.some((a) => a.id === i)) { H[i].g.visible = false; if (H[i].nm) H[i].nm.visible = false; if (H[i].b) H[i].b.visible = false; } });
      const k = t < START ? 'استعد!' : w ? 'ابعد عن المتشقق!' : o.demo ? '' : left === 1 ? 'باقي واحد' : left === 2 ? 'باقي اثنين' : left ? `باقي ${left}` : 'كلهم تدحرجوا'; if (k !== chipK) { chipK = k; chip.hidden = !k; chip.textContent = k; chip.classList.toggle('hot', w); chip.classList.remove('new'); void chip.offsetWidth; chip.classList.add('new'); }
      mark.visible = arrow.visible = you.visible = !!me && !(me.out); if (mark.visible) { const b = still ? 0 : Math.abs(Math.sin(qs * 5)) * .2; mark.position.set(me.x, TOP + .02, me.z); ringW.material.color.set(me.ready === false ? '#fff' : C.yel); arrow.position.set(me.x, TOP + 2.8 + b, me.z); you.position.set(me.x, TOP + 3.6 + b, me.z); } else if (seat) { you.visible = true; you.position.set(seat.sx, 3.6, seat.sz); }
      if (Y) Y.tick(ts, sdt, FX, FZ); if (!still) { const q = Math.floor(ts * 14) / 14; fire.scale.set(1 + Math.sin(q * 17) * .1, 1 + Math.sin(q * 23) * .2, 1); for (let i = 0; i < fN; i++) { let y = fp[i * 3 + 1] - sdt * (1.6 + i % 5 * .25); if (y < 0) y += 16; fp[i * 3 + 1] = y; fp[i * 3] += Math.sin(ts + i) * sdt * .5; } fg.attributes.position.needsUpdate = true; }
      const hm = S.home, e = Math.min(1, t / 1700), z = still || e >= 1 || o.demo ? 1 : 1 - Math.pow(1 - e, 3); pan += ((me ? me.x * .05 : 0) - pan) * Math.min(1, sdt * 2); S.cam.position.copy(hm.p); S.cam.position.x += pan; if (z < 1) S.cam.position.lerp(V3.set(5, 8, 4), (1 - z) * .7); S.cam.lookAt(hm.l.x, hm.l.y + (1 - z) * 2, hm.l.z - (1 - z) * 12);
    });
    S.fit([[-8.1, TOP, 0], [8.1, TOP, 0], [-6.5, .5, 10], [6.5, .5, 10], [0, 0, 11.6], [0, 6.6, -17]], [0, 1, 1.16], .012);
    return { S, H, F, pop, now: o.now, bump(id, s = 1) { if (H[id]) H[id].sq = Math.max(H[id].sq, s); }, stop() { if (!live) return; live = false; S.stop(); } };
  }

  /* ---------- اللعب ---------- */
  const SAY = { fall: ['تدحرجت!', 'صرت كرة ثلج!', 'برررد!', 'الثلج حضنك!'], win: ['ملك الجبل!', 'كفووو!', 'ياااسلام!'], hit: ['بووم!', 'خذها!', 'طِر!'] };
  const plays = (c) => !!c.me && Core.actOf(c.s).includes(c.me), secs = (n) => (n === 1 ? 'ثانية' : n === 2 ? 'ثانيتين' : n >= 3 && n <= 10 ? `${n} ثوانٍ` : `${n} ثانية`);
  let cur = null, pad = null, un = null, gen = 0, bots = {}, botK = '', mis = null; // mis: «ارجع شاغب» (mischief.js)

  const UI = {
    get cur() { return cur; }, get bots() { return bots; },
    stop() { gen++; if (mis) mis.stop(); mis = null; if (cur) cur.stop(); cur = null; if (pad) pad.stop(); pad = null; if (un) un(); un = null; UI.me = null; },
    html: (c) => `<div id="fld"><div class="field"></div></div>${plays(c) ? '<div class="under sl"><span id="slh">اسحب تزلق، والزر ينطح</span><b id="slb">نطحة<i></i></b></div>' : c.tv ? '' : '<p class="c">تفرّج عليهم، ودورك الجولة الجاية</p>'}`,
    // حالة أي لاعب الآن: من جسمه المحلي إن كنت أحركه، وإلا من آخر رسالة
    state(c, id, t) { const l = id === c.me ? UI.me : c.boss() && bots[id] && botK === c.s.k ? bots[id] : null, m = l ? wire(l) : (c.a && c.a[id] && c.a[id].m) || null; if (l) { m.x = l.x; m.y = l.z; } if (!m) { const s = spawn(c.s, id); return { x: s[0], z: s[1], vx: 0, vz: 0, m: null }; } return Object.assign(pred(m, t), { m, dash: l ? l.dash : 0 }); },
    play(c, el) { size(Core.actOf(c.s).length);
      const my = ++gen, I = iceOf(c.s), mine = plays(c), box = el.querySelector('#fld'), now = () => c.now() - c.s.t0, all = Core.actOf(c.s), ids = () => all.filter((i) => c.p[i]), act = (i) => (c.a && c.a[i]) || {};
      if (botK !== c.s.k) { bots = {}; botK = c.s.k; }
      let B = null, told = false, sent = null; const mm = {}, J0 = all.indexOf(c.me), shown = {};
      if (mine) { const m = act(c.me).m, s = spawn(c.s, c.me); B = m ? body(m.x, m.y, m.t || 0) : body(s[0], s[1], 0); B.out = act(c.me).f || null; told = !!B.out; if (m && m.g) B.rep = { g: m.g, j: m.j, p: m.p, q: m.q }; UI.me = B; }
      const finish = (f) => { if (told) return; told = true; c.submit('f', f); };
      const hint = () => { const h = el.querySelector('#slh'), b = el.querySelector('#slb'); if (h && B && B.out) { h.textContent = B.out.o ? 'ثابت على الجليد! كفو' : 'صرت كرة ثلج! تفرّج عليهم'; if (b) b.hidden = true; } };
      if (mine) c.onTimeout(() => { if (told) return; if (!cur) { finish((B.out = { o: 0, n: 0, t: 0, d: 0 })); return; } step(B, I, now(), { x: 0, y: 0 }, []); if (!B.out) B.out = crown(B, TIME); finish(B.out); hint(); });
      const dead = () => { const h = el.querySelector('.under'); if (h) h.hidden = true; if (my === gen && box.isConnected) box.innerHTML = '<div class="field" style="display:grid;place-items:center;padding:24px;cursor:default"><h2 class="c">جوالك ما يدعم هالجولة، والجاية دورك</h2></div>'; if (mine && !told) c.later(DROP[0], () => { B.out = B.out || { o: 0, n: 0, t: 0, d: 0 }; finish(B.out); }); };
      const open = (K) => {
        if (my !== gen || !box.isConnected) return; let bar = -1; const slb = el.querySelector('#slb i');
        const bang = (id, J, got) => { cur.bump(got ? c.me : id, Math.min(1, .35 + J * .08)); cur.bump(got ? id : c.me, .3); const p = shown[id]; if (p) cur.S.puff((p.x + B.x) / 2, TOP + 1, (p.z + B.z) / 2, ['#fff', '#BCE7F7', '#F7C94B'], J > 6 ? 10 : 5, 2 + J * .35); Snd.play('thud', Math.min(1, .35 + J * .07), 1.5 - J * .04); if (J > 6) { cur.S.shake(.14 + J * .02); if (!got && p) cur.pop(p.x, TOP + 2.4, p.z, pick(SAY.hit), 'mini', 1100); } buzz(got ? 30 : 12); };
        cur = view(box, K, { ice: I, now, say(ev, a) {
          if (ev === 'warn') { Snd.play('stick', .8, .7); Snd.play('snip', .35, .7); } if (ev === 'break') { Snd.play('thud', .8, .8); Snd.play('slide', .6, .7); }
          if (ev === 'fall') { Snd.play('cloth', a.me ? 1 : .5, 1.2); if (a.me) { buzz([30, 40, 70]); const k = a.out.d, by = k && all[k - 1]; cur.pop(a.x, TOP + 2, a.z, by && by !== c.me && c.p[by] ? `طيّرك ${c.nm(by)}!` : pick(SAY.fall), 'blue', 1900); hint(); } else cur.pop(a.x, TOP + 1.5, a.z, `${c.nm(a.id)} تدحرج`, 'mini', 1600); }
          if (ev === 'land') Snd.play('lid', a.me ? .9 : .4, .8);
          if (ev === 'win') { Snd.play(a.me ? 'win' : 'stamp', a.me ? 1 : .5); if (a.me) { buzz(40); cur.pop(0, TOP + 3, 2, pick(SAY.win), 'gold', 2200); hint(); } }
        }, actors(t, dt) {
          const e = 1 - Math.exp(-dt * 13), L = ids().map((i) => {
            const p = c.p[i], f = i === c.me ? B.out : act(i).f || (bots[i] && c.boss() && bots[i].out) || null; if (i === c.me) return { id: i, me: true, av: p.av, x: B.x, z: B.z, out: f };
            const q = UI.state(c, i, t), s = shown[i] || (shown[i] = { x: q.x, z: q.z, vx: 0, vz: 0, dash: 0 }); if (!f) { const r = Math.hypot(q.x, q.z), k = r > RAD[0] ? RAD[0] / r : 1; s.x += s.vx * dt; s.z += s.vz * dt; s.x += (q.x * k - s.x) * e; s.z += (q.z * k - s.z) * e; const sp = Math.hypot(q.vx, q.vz); if (sp > 9.2 && Math.hypot(s.vx, s.vz) < 8) s.dash = t + 420; s.vx = q.vx; s.vz = q.vz; }
            // المنقطع الذي سقطت أرضه يُعرض ساقطًا
            let out = f; if (!f && !p.on && I.until(s.x, s.z) <= t) out = { o: 0, n: 0, t, d: 0 };
            return { id: i, j: all.indexOf(i), name: p.n, av: p.av, x: s.x, z: s.z, vx: s.vx, vz: s.vz, go: Math.hypot(s.vx, s.vz) > 1.4, dash: Math.max(s.dash, q.dash || 0), out, off: !p.on, m: q.m }; });
          if (B) {
            const inp = pad || { x: 0, y: 0 };
            if (!B.out) {
              L.forEach((a) => { if (!a.me) take(B, J0, a.id, a.j, a.m, t, (id, J) => bang(id, J, 1)); });
              step(B, I, t, inp, Core.kin(c.s, c.me, L.filter((a) => !a.me && !a.out)), (a, J, got) => bang(a.id, J, got));
              if (!B.out && alone(c, c.me, mm, t)) B.out = crown(B, t);
              if (B.out) { c.live(c.me, wire(B)); finish(B.out); }
              else if (t > START - 200) { const w = wire(B); if (!sent || Math.abs(w.x - sent.x) + Math.abs(w.y - sent.y) > .05 || (w.u === 0) !== (sent.u === 0) || w.g !== sent.g) { if (Math.hypot(w.u, w.v) < .12) w.u = w.v = 0; if (c.live(c.me, w)) sent = w; } }
              if (slb) { const v = Math.max(0, Math.min(1, 1 - (B.cd - B.t) / DCD)), q = Math.round(v * 10); if (q !== bar) { bar = q; slb.style.setProperty('--v', q / 10); } }
            }
            if (UI.btn) { UI.btn.show(!B.out); UI.btn.cool((B.cd - B.t) / DCD); } const a = L.find((q) => q.me); if (a) { a.x = B.x; a.z = B.z; a.vx = B.out ? 0 : B.vx; a.vz = B.out ? 0 : B.vz; a.go = Math.hypot(inp.x, inp.y) > .12; a.dash = B.dash; a.ready = B.t >= B.cd; a.out = B.out; }
          }
          if (c.boss()) Object.keys(bots).forEach((i) => { const q = bots[i]; if (!q.out && !act(i).f && q.m) drive(c, i, q, I, t); });
          if (mis) { mis.tick(t, L); if (mis.on && pad) { pad.stop(); pad = null; } } return L;
        } });
        mis = Mischief.play(c, { K, S: cur.S, F: cur.F, under: el.querySelector('.under'), y: TOP + .04, r: 1.3, seat: (i) => { const h = cur && cur.H[i]; return h && (h.b && h.b.visible ? h.b.position : h.g.position); }, keep: (x, z) => { const d = Math.hypot(x, z), m = I.safe(now()) + .2; return d > m ? [x / d * m, z / d * m] : [x, z]; }, push(i, x, z) { const b = i === c.me ? B : bots[i]; if (b && !b.out) { b.vx += x * 1.5; b.vz += z * 1.5; cap(b, 13); if (cur) cur.bump(i, .7); } }, pop: (x, z, h, k, ms) => cur && cur.pop(x, TOP + 2, z, h, k, ms) });
        hint();
        if (B && !B.out) {
          const F = cur.F; pad = Live.pad(F); // العصا بإبهام، وزر «انطح» بالثاني
          const go = (x, y) => { const l = Math.hypot(x, y); if (l < 12) { x = B.fx; y = B.fz; } if (slideOn(B, x, y)) { cur.S.puff(B.x, TOP + .2, B.z, ['#fff', '#DDF3FC'], 7, 2.6); Snd.play('slide', .9, 1.5); } };
          const ky = (e) => { if (e.code === 'Space' && !e.repeat && !(e.target && /INPUT|BUTTON/.test(e.target.tagName))) { e.preventDefault(); go(0, 0); } }; const btn = Live.btn(F, 'انطح', 'push', () => go(0, 0)); UI.btn = btn;
          addEventListener('keydown', ky); un = () => { UI.btn = null; removeEventListener('keydown', ky); };
        }
        if (now() < START - 600) { const e = document.createElement('div'); e.className = 'intro'; e.innerHTML = '<b>جبل اللوز</b><span>ادفعهم من فوق الجليد!</span>'; cur.F.append(e); setTimeout(() => e.remove(), START - now()); }
      };
      if (!W3.ok()) return dead(); Sets.open('slide').then(open).catch((e) => { console.warn('[khabsa] 3d', e && e.message); dead(); });
    },
    update() {},
    bot(c, id, m, late) { size(Core.actOf(c.s).length);
      if (m.f) return; const t = c.now() - c.s.t0, I = iceOf(c.s); if (t <= 0) return; if (botK !== c.s.k) { bots = {}; botK = c.s.k; }
      let B = bots[id]; if (!B) { const q = c.a && c.a[id] && c.a[id].m, s = spawn(c.s, id); B = bots[id] = q ? body(q.x, q.y, q.t || 0, q) : body(s[0], s[1], 0); B.m = mind(); }
      drive(c, id, B, I, t); if (!B.out && alone(c, id, m, t)) B.out = crown(B, t); if (!B.out && late) B.out = crown(B, TIME);
      if (B.out) { m.f = 1; c.live(id, wire(B)); c.put(id, 'f', B.out); return; }
      const w = wire(B); if (t > START && (!m.w || Math.abs(w.x - m.w.x) + Math.abs(w.y - m.w.y) > .04 || w.g !== m.w.g) && c.live(id, w)) m.w = w;
    },
    show(c) {
      const S = c.s.res, o = S.ord.split(',').filter((i) => c.p[i]), top = o[0], pos = o.indexOf(c.me), in_ = pos >= 0, h = Core.rng(c.s.k + 'v')(), pk = (a) => a[Math.floor(h * a.length)], f = (i) => (c.a && c.a[i] && c.a[i].f) || null, all = Core.actOf(c.s), stood = (i) => !!(f(i) && f(i).o);
      const t = in_ && pos === 0 ? pk(['ملك جبل اللوز!', 'كفو يا معلّم!', 'الجليد يعرفك!']) : in_ && pos === o.length - 1 ? pk(['تدفّى وارجع لنا', 'أفا! كرة ثلج', 'الثلج يسلّم عليك']) : `${c.nm(top)} ملك الجبل!`;
      const lose = o.length > 2 ? o[o.length - 1] : null, by = (i) => { const k = f(i) && !f(i).o && f(i).d, j = k ? all[k - 1] : null; return j && j !== i && c.p[j] ? `، دفّه ${c.nm(j)}` : ''; }, say = (i, n) => (stood(i) ? (n === 0 ? 'ما طاح!' : 'صمد للنهاية') : S.n[i] ? `صمد ${secs(S.n[i])}${by(i)}` : 'ما لحق يلعب');
      return `<h1>${t}</h1><div class="res" style="--n:${o.length}">${o.map((i, n) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - n) * .28}s"><div class="${i === lose ? 'boxed' : n === 0 ? 'fly' : ''}">${Cast.svg(c.p[i].av, n === 0 ? 'happy' : S.ok[i] ? 'wink' : 'dizzy', i !== lose)}${i === lose ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)}<small>${say(i, n)}${Mischief.tag(c, i)}</small></span>${S.done ? `<span class="pt">+${S.gain[i] || 0}</span>` : ''}</div>`).join('')}</div>`;
    }
  };
  // خطوة للآلي: يرى غيره كما يراهم اللاعب، ويفكر ثم ينزلق
  function drive(c, id, B, I, t) {
    if (B.out) return; const all = Core.actOf(c.s), me = all.indexOf(id), near = Core.kin(c.s, id, all.filter((i) => i !== id && c.p[i] && !(c.a && c.a[i] && c.a[i].f) && !(i === c.me && UI.me && UI.me.out)).map((i) => { const q = UI.state(c, i, t); return { id: i, j: all.indexOf(i), x: q.x, z: q.z, vx: q.vx, vz: q.vz, m: q.m }; }));
    near.forEach((o) => take(B, me, o.id, o.j, o.m, t)); const men = near.some((o) => !c.p[o.id].b); if (!men && !B.m.wild) { B.m.wild = 1; B.m.shy *= .45; B.m.bad += .12; B.m.dash += .3; } // خرج كل الناس: ينتهون بسرعة
    const dg = mis && Math.hypot(B.x, B.z) < I.safe(t + 900) - 1.2 && mis.dodge(id); step(B, I, t, t < START ? { x: 0, y: 0 } : dg || think(B, I, t, near, B.m), near);
  }

  /* ---------- الشرح ---------- */
  const STEPS = ['اسحب وازلق', 'انطحهم برّا', 'والحافة تتكسر!'];
  const HAND = '<svg viewBox="0 0 60 70"><path d="M22 34V11c0-7 11-7 11 0v19l17 5c5 2 7 6 6 11l-4 20H22L7 45c-3-6 4-10 8-6z" fill="#FFF6E3" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>';
  function demo(root, av, wait, av2) { size(2);
    UI.stop(); const my = ++gen; root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm"><div class="field"></div></div>`;
    const st = (i) => { const h = root.querySelector('#dt'); if (!h) return; h.textContent = STEPS[i]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= i)); };
    wait(2700, () => st(1)); wait(5900, () => st(2)); const V = { stop() { UI.stop(); } };
    if (!W3.ok()) { root.querySelector('.field').style.cssText = 'display:grid;place-items:center;padding:20px;cursor:default'; root.querySelector('.field').innerHTML = `<div style="width:62%">${Cast.svg(av, 'happy')}</div>`; return V; }
    const base = ice('demo'), I = { rings: base.rings.map((q, k) => Object.assign({}, q, { drop: q.drop.map((_, i) => (k ? 9e9 : 7300 + (i % 2) * 260 + (i % 3) * 60)) })), cell: base.cell }; I.until = (x, z) => { const d = Math.hypot(x, z); return d >= RAD[0] ? 0 : d >= RAD[1] ? 7300 : Infinity; };
    // مسار مرسوم: نقاط (وقت، س، ص) بمنحنى ناعم
    const path = (P, t) => { let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++; const a = P[i], b = P[i + 1], k = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))), e = b[3] ? k * k : 1 - (1 - k) * (1 - k); return [a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e]; };
    const A = [{ id: 'd1', me: true, av, P: [[700, -1.5, 5], [2300, -4.4, .4], [2900, -4.4, .2], [4000, 1.9, -1.2, 1], [4700, 2.9, -1.3], [6100, 2.4, .8], [7100, .4, .6], [9900, .2, .5]] }, { id: 'd2', name: '', av: av2 || '61', P: [[0, 3.2, -1.4], [4000, 3.35, -1.45], [4900, 8.6, -2.3], [9900, 8.8, -2.4]] }, { id: 'd3', name: '', av: '1' + ((+av[1] + 4) % 8), P: [[0, -2.6, -5.4], [6000, -2.2, -5.9], [7000, -3.2, -6.9], [9900, -3.2, -7.2]] }];
    const t0 = performance.now(), now = () => performance.now() - t0; let hand = null, bumped = false;
    Sets.open('slide', root).then((K) => {
      if (my !== gen || !root.isConnected) return;
      cur = view(root.querySelector('#fld'), K, { demo: true, ice: I, now: () => { const t = now(); return t < START ? t + START : t; }, say(ev, a) { if (ev === 'fall') { Snd.play('cloth', .8, 1.2); cur.pop(Math.min(5, a.x), TOP + 2, a.z, 'تدحرج!', 'blue'); } if (ev === 'land') Snd.play('lid', .6, .8); },
        actors(_, dt) { const t = now(); A.forEach((a) => { const [x, z] = path(a.P, t); if (a.x === undefined) { a.x = x; a.z = z; } if (dt > 0) { a.vx = (x - a.x) / dt; a.vz = (z - a.z) / dt; } if (!a.out) { a.x = x; a.z = z; } a.go = a.me && ((t > 700 && t < 2300) || (t > 4700 && t < 6400)); a.dash = a.me && t > 3050 && t < 4000 ? 9e9 : 0; });
          if (t > 4000 && !bumped) { bumped = true; cur.bump('d2', 1); cur.S.puff(2.6, TOP + 1, -1.3, ['#fff', '#BCE7F7', '#F7C94B'], 12, 5); cur.S.shake(.25); Snd.play('thud', .9, 1.2); } if (t > 4900 && !A[1].out) A[1].out = { o: 0, t: 1, d: 0 }; if (t > 7450 && !A[2].out) A[2].out = { o: 0, t: 2, d: 0 }; if (t > 7300 && t < 7400) cur.S.shake(.2);
          if (hand) { const p = t < 2500 ? Math.max(0, Math.min(1, (t - 700) / 500)) : Math.max(0, Math.min(1, (t - 2900) / 180)); hand.style.opacity = (t > 500 && t < 2500) || (t > 2700 && t < 3700) ? 1 : 0; hand.style.left = (t < 2500 ? 60 - p * 12 : 46 + p * 22) + '%'; hand.style.top = (t < 2500 ? 76 - p * 12 : 72 - p * 5) + '%'; } return A; } });
      hand = document.createElement('div'); hand.className = 'hand'; hand.style.opacity = 0; hand.style.zIndex = 3; hand.innerHTML = HAND; cur.F.append(hand);
    }).catch((e) => console.warn('[khabsa] 3d', e && e.message));
    return V;
  }

  Core.reg({
    id: 'slide', name: 'زحلقة الثلج', time: TIME, ui: UI, demo, rank, STEPS,
    vs: { tip: 'زلّق خصومك برّا الجليد، وخويك ما تصدمه. الفريق اللي يبقى منه أكثر يفوز', unit: 'باقي', show: Core.left, score: (s, a, fin) => Core.stand(s, a, fin, TIME) },
    done: (x) => !!(x && x.f), badge: (x) => (x && x.f && !x.f.o ? '×' : ''),
    RULES: ['اسحب بإصبعك وازلق على الجليد، والوقوف عليه صعب!', 'زر «انطح» يرميك على غيرك، ويتجدد بعد لحظة', 'أطراف الجليد تتشقق ثم تتكسر، فاقرب من النص', 'من يطيح يصير كرة ثلج ويطلع، والأول آخر من يصمد. وإن بقي أكثر من واحد فالأقرب للنص، ونصف اللاعبين يأخذون نقاط مراكزهم', Mischief.RULE], mis: true,
    T: { ice, iceOf, body, step, take, pred, wire, spawn, think, mind, slideOn, crown, until: (s, x, z) => iceOf(s).until(x, z), RAD, DROP, START, TIME, get D() { return D; } } // للاختبار
  });
})();
