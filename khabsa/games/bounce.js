/* =========================================================
   خبصة | الكرات المرتدة
   ملعب رمل على لسان في البحر الأحمر، مسوّر بأنابيب منفوخة وكراتين. كرات شاطئ كبيرة ترتد وتزيد.
   مسار الكرات كله يُحسب مسبقًا من بذرة الجولة بخطوات ثابتة وعمليات (+ − × ÷ √) فقط، وهي متطابقة على كل الأجهزة،
   فلا يُرسل من الكرات شيء. كل جهاز يحكم على شخصيته، والقائد يحرك الآليين بنفس الدوال.
     s/0 , s/1  ضربة أخذتها {t, x, y}     m  موضعي {x, y}     f  النتيجة
   ========================================================= */
(() => {
  'use strict';
  const HX = 6.3, HZ = 7.5, CH = 2.3, Q2 = Math.SQRT1_2;       // نصف الملعب، وقصّة الزوايا
  const TIME = 40000, END = 38500, LIVES = 2;
  const SP = 6.9; let Q = 1, PR = .56, HIT = .4, GAP = 1.15; const size = (n) => { Q = Core.room(n); PR = .56 * Q; HIT = .4 * Q; GAP = 1.15 * Q; };              // سرعة اللاعب، حجمه عند الحد، سماح اللمس، تباعد اللاعبين
  const SAFE = 2300, DIZ = 800, BACK = 1200;                   // حماية بعد الضربة، الدوخة، حماية الراجع من انقطاع
  const DROPS = [2600, 5200, 10500, 16000, 21500, 27000, 32000], WARN = 1500; // لحظة نزول كل كرة، وكم قبلها يظهر ظلها
  const V0 = 4.6, V1 = 8.6;                                    // سرعة الكرات أول الجولة وآخرها
  const KIND = [{ r: 1.2, k: .94 }, { r: 1.4, k: .84 }, { r: .92, k: 1.14 }];
  const MIX = [0, 2, 1, 0, 2, 1, 0], DT = 1 / 120, N = Math.ceil((TIME + 4000) / 1000 * 60);
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = (v) => Math.round(v * 100) / 100, pick = (a) => a[Math.random() * a.length | 0];
  const buzz = (n) => { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };

  /* ---------- مسار الكرات: دالة صافية من البذرة ---------- */
  const memo = {};
  function plan(seed) {
    if (memo[seed]) return memo[seed];
    const rnd = Core.rng(seed + 'bounce'), B = [], ev = [], len = (x, z) => Math.sqrt(x * x + z * z) || 1;
    // اتجاه بلا دوال مثلثية، ولا يكون موازيًا لحافة حتى لا يتكرر الخط نفسه
    const aim = (b) => { let l = len(b.u, b.w); b.u /= l; b.w /= l; const m = .3; if (Math.abs(b.u) < m) b.u = b.u < 0 ? -m : m; if (Math.abs(b.w) < m) b.w = b.w < 0 ? -m : m; l = len(b.u, b.w); b.u /= l; b.w /= l; };
    DROPS.forEach((at, i) => { const k = KIND[MIX[i]]; let u, w; do { u = rnd() * 2 - 1; w = rnd() * 2 - 1; } while (u * u + w * w > 1 || Math.abs(u) < .2 || Math.abs(w) < .2); const b = { i, at, r: k.r, k: k.k, u, w, x: 0, z: 0, c: Math.floor(rnd() * 97), cand: [...Array(10)].map(() => [(rnd() * 2 - 1) * (HX - 2.4), (rnd() * 2 - 1) * (HZ - 2.6)]), X: new Float32Array(N + 1), Z: new Float32Array(N + 1), n0: Math.round(at / 1000 * 60) }; aim(b); B.push(b); });
    const wall = (b, t) => {
      const lx = HX - b.r, lz = HZ - b.r, d = HX + HZ - CH - b.r / Q2; let hit = 0;
      if (b.x > lx) { b.x = lx; if (b.u > 0) { b.u = -b.u; hit = 1; } } else if (b.x < -lx) { b.x = -lx; if (b.u < 0) { b.u = -b.u; hit = 2; } }
      if (b.z > lz) { b.z = lz; if (b.w > 0) { b.w = -b.w; hit = 3; } } else if (b.z < -lz) { b.z = -lz; if (b.w < 0) { b.w = -b.w; hit = 4; } }
      const sx = b.x < 0 ? -1 : 1, sz = b.z < 0 ? -1 : 1, o = b.x * sx + b.z * sz - d;
      if (o > 0) { b.x -= sx * o / 2; b.z -= sz * o / 2; const v = b.u * sx + b.w * sz; if (v > 0) { b.u -= sx * v; b.w -= sz * v; hit = 5; } }
      if (hit) { aim(b); ev.push({ t, i: b.i, x: b.x, z: b.z, s: hit }); }
    };
    for (let n = 0; n <= N; n++) {
      for (const b of B) { if (n === b.n0) { let best = -1; b.cand.forEach(([x, z]) => { let m = 99; B.forEach((o) => { if (o.n0 < n) m = Math.min(m, len(o.x - x, o.z - z) - o.r); }); if (m > best + .01) { best = m; b.x = x; b.z = z; } }); if (!B.some((o) => o.n0 < n)) [b.x, b.z] = b.cand[0]; } if (n >= b.n0) { b.X[n] = b.x; b.Z[n] = b.z; } }
      for (let q = 0; q < 2; q++) {
        const t = (n + q / 2) / 60, V = V0 + (V1 - V0) * Math.min(1, t / 33), on = B.filter((b) => n >= b.n0);
        on.forEach((b) => { const v = V * b.k * Math.min(1, .25 + (t - b.at / 1000) * .9) * DT; b.x += b.u * v; b.z += b.w * v; });
        for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) { const a = on[i], b = on[j], x = b.x - a.x, z = b.z - a.z, l = len(x, z), o = a.r + b.r - l; if (o <= 0) continue; const nx = x / l, nz = z / l, v = (a.u - b.u) * nx + (a.w - b.w) * nz; a.x -= nx * o / 2; a.z -= nz * o / 2; b.x += nx * o / 2; b.z += nz * o / 2; if (v > 0) { a.u -= nx * v; a.w -= nz * v; b.u += nx * v; b.w += nz * v; aim(a); aim(b); ev.push({ t: t * 1000, i: a.i, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, s: 0, j: b.i }); } }
        on.forEach((b) => wall(b, t * 1000));
      }
    }
    const P = { B, ev, at(i, ms, o = {}) { const b = B[i], f = cl(ms / 1000 * 60, b.n0, N - 1), n = Math.min(N - 1, Math.floor(f)), k = f - n; o.x = b.X[n] + (b.X[n + 1] - b.X[n]) * k; o.z = b.Z[n] + (b.Z[n + 1] - b.Z[n]) * k; return o; } };
    return (memo[seed] = P);
  }
  const planOf = (s) => plan(s.seed + s.k);

  /* ---------- الشخصية ---------- */
  const SPOT = [[-2.6, 2.4], [2.6, 2.4], [-2.6, -2.4], [2.6, -2.4], [0, 4.6], [0, -4.6], [-4.3, 0], [4.3, 0], [-4.3, 4.6], [4.3, -4.6]];
  const spawn = (s, id) => Core.shuffle(SPOT, Core.rng(s.seed + s.k + 'sp'))[Math.max(0, Core.actOf(s).indexOf(id)) % 10];
  const inside = (o, m) => { o.x = cl(o.x, -HX + m, HX - m); o.z = cl(o.z, -HZ + m, HZ - m); const sx = o.x < 0 ? -1 : 1, sz = o.z < 0 ? -1 : 1, q = o.x * sx + o.z * sz - (HX + HZ - CH - m / Q2); if (q > 0) { o.x -= sx * q / 2; o.z -= sz * q / 2; } };
  // h الضربات التي أخذها، inv محمي حتى، diz دايخ حتى، out نتيجته
  const body = (x, z, t, hits) => ({ x, z, vx: 0, vz: 0, kx: 0, kz: 0, fx: 0, fz: 1, t, h: (hits || []).slice(), inv: 0, diz: 0, bp: {}, out: null });
  const lives = (B) => Math.max(0, LIVES - B.h.length), bq = {};
  function step(B, P, now, inp, near, cb) {
    while (B.t < now && !B.out) {
      const t = B.t = Math.min(now, B.t + 16), dt = .016, l = Math.hypot(inp.x, inp.y), w = t < B.diz ? .4 : 1; let gx = 0, gz = 0;
      if (l > .12) { const m = Math.min(1, l * 1.5) * SP * w * (inp.k || 1); gx = inp.x / l * m; gz = inp.y / l * m; B.fx = inp.x / l; B.fz = inp.y / l; }
      const e = 1 - Math.exp(-dt * (l > .12 ? 16 : 20)); B.vx += (gx - B.vx) * e; B.vz += (gz - B.vz) * e;
      near.forEach((o) => { let x = B.x - o.x, z = B.z - o.z, d = Math.hypot(x, z); if (d >= GAP) return; if (d < .02) { x = .02; d = .02; } const nx = x / d, nz = z / d, p = (GAP - d) * Math.min(1, dt * 10); B.x += nx * p; B.z += nz * p; const v = (o.vx || 0) * nx + (o.vz || 0) * nz; if (v > 3.5 && t > (B.bp[o.id] || 0)) { B.bp[o.id] = t + 500; const s = Math.min(5.5, v * .6); B.kx += nx * s; B.kz += nz * s; if (cb && cb.bump) cb.bump(o); } });
      const f = Math.exp(-dt * 5); B.kx *= f; B.kz *= f; B.x += (B.vx + B.kx) * dt; B.z += (B.vz + B.kz) * dt; inside(B, PR);
      for (let i = 0; i < P.B.length; i++) { const b = P.B[i]; if (t < b.at) break; P.at(i, t, bq); const x = B.x - bq.x, z = B.z - bq.z, d = Math.hypot(x, z) || .01, m = b.r + HIT; if (d >= m) continue;
        if (t >= B.inv) { B.h.push(Math.round(t)); B.kx = x / d * 11; B.kz = z / d * 11; B.inv = t + SAFE; B.diz = t + DIZ; const g = lives(B) < 1; if (g) B.out = { o: 0, n: 0, t: Math.round(t), d: B.h.length }; if (cb && cb.hit) cb.hit(i, x / d, z / d); if (g) return; }
        B.x += x / d * (m - d); B.z += z / d * (m - d); inside(B, PR); } // الكرة تزيحه ولا تمر من داخله
      if (t >= END) B.out = crown(B);
    }
  }
  // صمد: n القواقع الباقية، t آخر ضربة أخذها (أو 99999 إن لم يُلمس)
  const crown = (B) => ({ o: 1, n: lives(B), t: B.h.length ? Math.min(99998, B.h[B.h.length - 1]) : 99999, d: B.h.length });
  // بقي وحده: كل من سواه خرج (أو غاب أكثر من 4 ثوانٍ)
  function alone(c, id, m, now) {
    const l = Core.actOf(c.s).filter((i) => Core.foe(c.s, i, id) && c.p[i] && !(c.a && c.a[i] && c.a[i].f)), here = l.filter((i) => c.p[i].on);
    if (here.length) { m.al = 0; return false; } if (!m.al) m.al = now + (l.length ? 4000 : 700); return now >= m.al;
  }

  /* ---------- الآلي: يشوف الكرات متأخرًا قليلًا ويتوقعها خطًا مستقيمًا، فيغلط عند الارتداد كإنسان ---------- */
  const DIRS = [...Array(12)].map((_, i) => [Math.cos(i * Math.PI / 6), Math.sin(i * Math.PI / 6)]), AH = [.16, .32, .5, .72, 1];
  function think(B, P, t, m, near) {
    const R = m.rnd || Math.random; if (m.sk === undefined) { m.sk = R(); m.dir = -1; m.inp = { x: 0, y: 0 }; m.zz = t + 3000 + R() * 5000; }
    if (t < (m.nap || 0)) return m.inp; if (t > m.zz) { m.zz = t + 3500 + R() * 6000; m.nap = t + 260 + R() * (m.bad ? 1200 : 620) * (1.2 - m.sk * .6); if (R() < .5) m.inp = { x: 0, y: 0 }; return m.inp; }
    const lag = 110 + (1 - m.sk) * 150 + (m.bad ? 200 : 0), T = [], see = {}, old = {}; // ما يراه الآن
    P.B.forEach((b, i) => { const v = t - lag; if (v > b.at - WARN && v < b.at) { P.at(i, b.at, see); T.push({ x: see.x, z: see.z, u: 0, w: 0, r: b.r, f: .7 }); } else if (v >= b.at + 60) { P.at(i, v, see); P.at(i, v - 60, old); const e = .2 + (1 - m.sk) * .5; T.push({ x: see.x + (R() - .5) * e, z: see.z + (R() - .5) * e, u: (see.x - old.x) / .06, w: (see.z - old.z) / .06, r: b.r, f: 1 }); } });
    let best = -1, bs = 1e9; const G = lag / 1000;
    for (let k = -1; k < 12; k++) {
      let c = k < 0 ? 0 : .12; if (k !== m.dir) c += .16; const d = k < 0 ? [0, 0] : DIRS[k];
      AH.forEach((a, q) => { const o = { x: B.x + d[0] * SP * .9 * Math.max(0, a - .03), z: B.z + d[1] * SP * .9 * Math.max(0, a - .03) }, x0 = o.x, z0 = o.z; inside(o, PR); c += (Math.abs(o.x - x0) + Math.abs(o.z - z0)) * .1; T.forEach((b) => { const g = Math.hypot(o.x - b.x - b.u * (a + G), o.z - b.z - b.w * (a + G)) - b.r - HIT; if (g < 1.5) c += (1.5 - g) * (1.5 - g) * [3, 2.6, 2, 1.2, .7][q] * b.f; }); near.forEach((p) => { if (Math.hypot(o.x - p.x, o.z - p.z) < 1.4) c += .15; }); if (q === 4) c += Math.pow(Math.max(Math.abs(o.x) / HX, Math.abs(o.z) / HZ), 3) * .9; });
      if (c < bs) { bs = c; best = k; }
    }
    m.dir = best; const s = .8 + m.sk * .2, n = (R() - .5) * .35, d = best < 0 ? [0, 0] : DIRS[best]; return (m.inp = { x: (d[0] * Math.cos(n) - d[1] * Math.sin(n)) * s, y: (d[0] * Math.sin(n) + d[1] * Math.cos(n)) * s, k: s });
  }

  /* ---------- الترتيب: الصامد أولًا، ثم القواقع، ثم من تأخرت ضربته ---------- */
  function rank(s, a) {
    const l = Core.actOf(s), v = {}; l.forEach((i) => { const x = (a && a[i]) || {}, f = x.f; v[i] = f ? [1 + f.o, f.n, f.t] : [0, 0, 0]; });
    const cmp = (p, q) => { for (let i = 0; i < 3; i++) if (v[p][i] !== v[q][i]) return v[q][i] - v[p][i]; return 0; };
    const ord = l.slice().sort((p, q) => cmp(p, q) || (p < q ? -1 : 1)), place = {}, ok = {}, n = {}, half = Math.ceil(l.length / 2);
    ord.forEach((i, k) => { place[i] = k && !cmp(ord[k - 1], i) ? place[ord[k - 1]] : k; ok[i] = place[i] === 0 || (place[i] < half && v[i][0] > 0) ? 1 : 0; n[i] = v[i][1]; });
    return { ord, place, ok, n };
  }

  /* ---------- الرسم ---------- */
  const SHELL = 'M50 90H37L29 77C10 67 3 48 9 34C14 23 23 21 29 24C31 13 43 9 50 16C57 9 69 13 71 24C77 21 86 23 91 34C97 48 90 67 71 77L63 90Z', RIB = 'M50 80V34M40 78L26 42M60 78L74 42';
  const shellSvg = (on) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${SHELL}" fill="${on ? '#F79C86' : 'rgba(43,33,24,.16)'}" stroke="#2B2118" stroke-width="8" stroke-linejoin="round" ${on ? '' : 'stroke-dasharray="11 9"'}/>${on ? `<path d="${RIB}" fill="none" stroke="#2B2118" stroke-width="6" stroke-linecap="round"/>` : ''}</svg>`;
  const CSS = `<style>.bn-n{display:flex;gap:4px;align-items:center}.bn-n svg{width:34px;height:34px;display:block;overflow:visible}.bn-n.hit svg{animation:shake .3s steps(4) 3}
.under.bn{font-size:15px;min-height:36px}.bn-left{position:absolute;top:8px;inset-inline-start:8px;background:#FFF6E3;border:3px solid #2B2118;color:#2B2118;padding:0 10px 2px;font-size:15px;pointer-events:none;z-index:2}
.bn-new{position:absolute;bottom:7px;left:50%;transform:translateX(-50%) rotate(-1.2deg);background:#F7C94B;border:3px solid #2B2118;color:#2B2118;padding:0 14px 5px;font:400 24px/1.2 Lalezar,Tahoma,sans-serif;white-space:nowrap;pointer-events:none;z-index:2;animation:bn .3s steps(5)}
.bn .say{font-size:clamp(20px,6vw,28px)}.bn .say.mini{font-size:17px}
body.tv .bn-left{font-size:26px;padding:2px 16px 6px}body.tv .bn-new{font-size:38px}@keyframes bn{0%{transform:translateX(-50%) scale(1.3) rotate(5deg)}}</style>`;
  const SUIT = [['#E8593F', '#FFF6E3'], ['#F7C94B', '#FFF6E3'], ['#8F6BD1', '#FFF6E3'], ['#3FA64A', '#F7C94B'], ['#F28A3C', '#FFF6E3'], ['#E86FA0', '#FFF6E3'], ['#2F7FC4', '#F7C94B']];
  const SEATS = [[-1.5, -11.3], [1.5, -11.3], [-4.4, -11.4], [4.4, -11.4], [0, -13.7], [-3, -13.8], [3, -13.8], [6, -13.6], [-6, -13.6], [0, -16]]; // عوّامات من طار

  /* view(host, K, { now(), actors(t, dt) → [{ id, me, name, av, x, z, vx, vz, h ضرباته, inv, diz, out:{o}|null, seat, off }], balls(t) → [{ i, x, z, r, c }], drops(t) → [{ x, z, r, k }], say(ev, a) }) */
  function view(host, K, o) {
    host.innerHTML = `${CSS}<div class="field bn"><div class="layer"></div><div class="bn-left" hidden></div><div class="pops"></div></div>`;
    const { T, C } = K, E = Land(K), F = host.querySelector('.field'), pops = F.querySelector('.pops'), leftE = F.querySelector('.bn-left'), still = K.still;
    const S = K.stage(F.querySelector('.layer'), { theme: Object.assign({}, E.themes.redsea, { ground: '#2FA8C6', b: '#38B2CE', kind: 'sea', sky: '#8FDDEB', bounce: '#dff0dc' }), groundY: -.06, fov: 34, reach: 15 }), grad = K.mat('#fff').gradientMap, add = (x) => { S.add(x); return x; };
    S.scene.fog.near = 52; S.scene.fog.far = 100;
    // الجزيرة والماء الضحل في خامة واحدة: حلقات أفتح كلما قربنا من الرمل
    const W = 46, PX = 2048, U = PX / W, X = (v) => (v + W / 2) * U, Y = (v) => (v + 28) * U; // تغطي z من −28 إلى 18
    const shore = (x) => { x.beginPath(); x.moveTo(X(-24), Y(20)); x.lineTo(X(-24), Y(9.2)); x.bezierCurveTo(X(-13), Y(8), X(-10.4), Y(6), X(-9.2), Y(1)); x.bezierCurveTo(X(-8.7), Y(-3), X(-9.6), Y(-6), X(-8.4), Y(-8.6)); x.bezierCurveTo(X(-6), Y(-10.4), X(-3), Y(-9.4), X(0), Y(-9.7)); x.bezierCurveTo(X(3), Y(-10), X(6.4), Y(-10.4), X(8.5), Y(-8.7)); x.bezierCurveTo(X(9.8), Y(-6), X(8.8), Y(-3), X(9.3), Y(1)); x.bezierCurveTo(X(10.4), Y(6), X(13), Y(8), X(24), Y(9.4)); x.lineTo(X(24), Y(20)); x.closePath(); };
    const court = (x, m = 0) => { const a = HX + m, b = HZ + m, c = CH + m * .6; x.beginPath(); [[a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c], [-a + c, -b]].forEach((p) => x.lineTo(X(p[0]), Y(p[1]))); x.closePath(); };
    const tex = K.canvasTex(PX, PX, (x) => {
      const r = Core.rng('reef'); x.fillStyle = '#2FA8C6'; x.fillRect(0, 0, PX, PX); x.lineJoin = 'round';
      [[9.5, '#3CB9CD'], [6.6, '#55CBD2'], [4, '#7CDCD8'], [2, '#A9EBE0']].forEach(([w, c]) => { shore(x); x.strokeStyle = c; x.lineWidth = w * U; x.stroke(); });
      [[-7.6, -15.6, 1.9], [7.4, -16.4, 2.2], [-1.4, -17.4, 1.8], [12, -9, 2], [-12.4, -8.6, 2]].forEach(([a, b, q], i) => { x.fillStyle = 'rgba(28,122,150,.34)'; for (let k = 0; k < 6; k++) { x.beginPath(); x.ellipse(X(a + (r() - .5) * q * 1.6), Y(b + (r() - .5) * q), q * U * (.35 + r() * .3), q * U * (.22 + r() * .2), 0, 0, 7); x.fill(); } });
      x.lineCap = 'round'; for (let i = 0; i < 80; i++) { const a = (r() - .5) * 40, b = -26 + r() * 32; x.strokeStyle = i % 3 ? 'rgba(240,255,255,.75)' : 'rgba(255,255,255,.95)'; x.lineWidth = U * .09; x.beginPath(); const w = .5 + r() * .7; x.moveTo(X(a), Y(b)); x.quadraticCurveTo(X(a + w / 2), Y(b - .22), X(a + w), Y(b)); x.stroke(); }
      shore(x); x.strokeStyle = '#FFFFFF'; x.lineWidth = U * .62; x.stroke(); shore(x); x.fillStyle = '#F0DBAA'; x.fill(); x.save(); x.clip(); shore(x); x.strokeStyle = '#DDC188'; x.lineWidth = U * .5; x.stroke(); x.restore();
      for (let i = 0; i < 260; i++) { const a = (r() - .5) * 20, b = -9 + r() * 24; x.fillStyle = i % 2 ? '#E3C88F' : '#FBEDC8'; x.beginPath(); x.arc(X(a), Y(b), U * (.04 + r() * .05), 0, 7); x.fill(); }
      court(x, .55); x.fillStyle = '#E0C486'; x.fill(); court(x); x.fillStyle = '#F8E8BE'; x.fill(); x.save(); court(x); x.clip(); x.fillStyle = '#F2DDA9'; for (let i = -8; i < 8; i += 2.4) x.fillRect(X(-9), Y(i), 18 * U, 1.2 * U); x.strokeStyle = '#E7CD95'; x.lineWidth = U * .13; x.beginPath(); x.arc(X(0), Y(0), 2.2 * U, 0, 7); x.stroke(); x.beginPath(); x.moveTo(X(-9), Y(0)); x.lineTo(X(9), Y(0)); x.stroke();
      for (let i = 0; i < 90; i++) { const a = (r() - .5) * 13, b = (r() - .5) * 15; x.fillStyle = '#E3C88F'; x.beginPath(); x.arc(X(a), Y(b), U * .05, 0, 7); x.fill(); } x.restore();
    });
    const isle = new T.Mesh(new T.PlaneGeometry(W, W), K.naqsh(new T.MeshToonMaterial({ map: tex, gradientMap: grad }), { warm: 1 })); isle.rotation.x = -Math.PI / 2; isle.position.z = W / 2 - 28; isle.receiveShadow = true; add(isle);
    const Y2 = Sets.bounce && Sets.bounce(K, S, E, { HX, HZ, CH }); // قطع بلندر (sets/bounce.js)، وبلا الحزمة يبقى الشكل القديم
    // أنابيب منفوخة على الحواف، وكل حافة تهتز وحدها إذا ضربتها كرة
    const tube = (len, n) => { const g = new T.Group(); for (let i = 0; i < n; i++) { const c = K.cyl(.4, .4, len / n - .1, i % 2 ? C.cream : C.red, 14, .07); c.rotation.z = Math.PI / 2; g.add(K.at(c, -len / 2 + (i + .5) * len / n, .42, 0)); c.rotation.z = Math.PI / 2; } return g; };
    const rails = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([sx, sz]) => { const L = (sx ? HZ : HX) * 2 - CH * 2 + .1, g = Y2 ? null : tube(L, sx ? 7 : 5), q = new T.Group(); if (!Y2) { if (sx) g.rotation.y = Math.PI / 2; q.add(g); } const b = Y2 ? Y2.rail(!!sx) : K.bake(q); b.userData = { x: sx * (HX + .42), z: sz * (HZ + .42), sx, sz, k: 0 }; b.position.set(b.userData.x, 0, b.userData.z); return add(b); });
    const fix = new T.Group(), put = (x, a, y, z, ry) => { fix.add(K.at(x, a, y, z, ry)); return x; };
    if (Y2) Y2.beach(); else [[1, 1, C.red], [-1, 1, C.yel], [1, -1, C.yel], [-1, -1, C.red]].forEach(([a, b, c]) => { const k = CH / 2 - .55; put(K.crate(3.1, 1.25, 1.5, c), a * (HX - k), 0, b * (HZ - k), a * b * Math.PI / 4); });
    const parasol = (c, h = 3) => { const g = K.group(K.at(K.cyl(.07, .07, h, C.cream, 8, .05), 0, h / 2)), q = new T.Group(); for (let i = 0; i < 8; i++) { const w = new T.ConeGeometry(1.55, .85, 2, 1, true, i / 8 * 6.283, 6.283 / 8), m = K.shadow(new T.Mesh(w, K.mat(i % 2 ? C.cream : c, { side: T.DoubleSide }))); q.add(m); } const k = new T.Mesh(new T.ConeGeometry(1.68, .98, 16), K.cone(1, 1, C.ink).children[1].material); q.add(k, K.at(K.ball(.1, c, .05), 0, .48, 0)); q.position.y = h; g.add(q); return g; };
    const towel = (c) => { const g = new T.Group(); g.add(K.at(K.box(1.3, .06, 2.1, C.cream, .05), 0, .05)); [-.7, 0, .7].forEach((z) => g.add(K.at(K.box(1.32, .02, .3, c, 0), 0, .1, z))); return g; };
    const coral = (c, s = 1) => { const g = new T.Group(); [[0, 0, 0, 1.3], [.4, .1, -.5, 1], [-.42, -.05, .5, 1.05], [.1, .3, -.2, .8], [-.2, -.3, .28, .7]].forEach(([x, z, a, h]) => { const m = K.cyl(.12, .17, h, c, 8, .06); m.rotation.z = a; m.position.set(x, h * .4, z); g.add(m); const b = K.ball(.19, c, .06); b.position.set(x - Math.sin(a) * h * .52, h * .4 + Math.cos(a) * h * .5, z); g.add(b); }); g.scale.setScalar(s); return K.group(g); };
    const castle = () => { const g = new T.Group(), c = E.P.sand; [[0, .9, 1], [-.8, .55, .62], [.8, .55, .62]].forEach(([x, h, w]) => { g.add(K.at(K.cyl(w * .4, w * .5, h, c, 10, .05), x, h / 2)); g.add(K.at(K.cone(w * .42, .4, c, 10, .04), x, h + .2)); }); const f = K.flag(C.red, 1); f.scale.setScalar(.6); g.add(K.at(f, 0, 1.2)); return g; };
    const star = (c) => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? .19 : .46; s.lineTo(Math.cos(a) * q, Math.sin(a) * q); } const g = new T.Group(); [[1.28, C.ink, .03], [1, c, .05]].forEach(([k, q, y]) => { const m = new T.Mesh(new T.ShapeGeometry(s), K.flat(q)); m.rotation.x = -Math.PI / 2; m.scale.setScalar(k); m.position.y = y; g.add(m); }); return g; };
    if (!Y2) { put(E.palm(3.6), -8.1, 0, -8.2, .4); put(E.palm(3), 8.2, 0, -8.3, 1); put(parasol(C.red, 2.5), -6.3, 0, -8.9); put(towel('#4DB2E3'), -3.7, 0, -9.05, 1.4); put(castle(), 1.1, 0, -9); put(parasol('#F7C94B', 2.4), 6.4, 0, -8.9); put(E.basket(), 3, 0, -9);
    put(coral('#F2788C', 1.1), -7.9, -.2, -11.6); put(coral('#F28A3C', .9), -8.8, -.2, -12.6, 1); put(coral('#B07BE0'), 8, -.2, -11.7, .6); put(coral('#F2788C', 1.2), 9.4, -.2, -13, 2); put(coral('#F7C94B', .8), -6.6, -.2, -14.6); put(E.rock(.7, '#C9A27A'), 10.4, -.3, -10.8);
    put(E.palm(3.2), -10.6, 0, 9.2, 1.7); put(star('#F28A3C'), -7.6, 0, 4.4, .3); put(star('#E86FA0'), 7.7, 0, -4.6, 1); put(star('#F7C94B'), 7.5, 0, 5.6, .7); put(star('#E86FA0'), 2.4, 0, 9.1, .4); put(K.at(towel(C.red)), -3.4, 0, 9.4, 1.5); add(K.bake(fix)); }
    const boat = Y2 ? Y2.boat() : add(K.bake(E.sambuk(1.1))), buoys = Y2 ? Y2.buoys() : [], foam = []; for (let i = 0; i < 9; i++) { const m = new T.Mesh(new T.PlaneGeometry(1.1 + i % 3 * .5, .1), new T.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.userData = { x: -9 + i * 2.3, z: -10.6 - (i * 5 % 7), p: i * 1.3 }; add(m); foam.push(m); }
    const gulls = (Y2 ? [] : [0, 1]).map((i) => { const g = new T.Group(), w = [-1, 1].map((s) => { const p = new T.Group(), m = K.box(.7, .05, .26, '#fff', .04); m.position.x = s * .36; p.add(m); g.add(p); return p; }); g.add(K.ball(.17, '#fff', .05)); add(g); return { g, w, i }; });

    // الكرات: خطوط ملونة وحد أسود، تتدحرج فعلًا
    const balls = {}, ballTex = (a, b) => K.canvasTex(256, 128, (x) => { for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(i * 256 / 6, 0, 256 / 6 + 1, 128); } x.fillStyle = C.ink; for (let i = 0; i < 6; i++) x.fillRect(i * 256 / 6 - 1.5, 0, 3, 128); x.fillStyle = '#FFF6E3'; x.fillRect(0, 0, 256, 13); x.fillRect(0, 115, 256, 13); x.fillStyle = C.ink; x.fillRect(0, 12, 256, 4); x.fillRect(0, 112, 256, 4); });
    const mkBall = (b) => { const g = new T.Group(), s = SUIT[b.i % SUIT.length], m = K.shadow(new T.Mesh(new T.SphereGeometry(b.r, 26, 18), new T.MeshToonMaterial({ map: ballTex(...s), gradientMap: grad }))), k = K.ball(1, C.ink).children[1]; k.scale.setScalar((b.r + .1) / 1.075); m.rotation.set(1, .6, .5); g.add(m, k); add(g); return (balls[b.i] = { g, m, x: b.x, z: b.z, sq: 0, nx: 1, nz: 0, col: s }); };
    const ax = new T.Vector3(), tmp = new T.Vector3();
    // ظل الكرة القادمة: دائرة تكبر وحلقة حمراء
    const drops = [0, 1].map(() => { const g = new T.Group(), a = new T.Mesh(new T.CircleGeometry(1, 28), new T.MeshBasicMaterial({ color: '#6B4326', transparent: true, opacity: .45, depthWrite: false })), b = new T.Mesh(new T.RingGeometry(1.1, 1.28, 28), new T.MeshBasicMaterial({ color: C.red })), d = new T.Mesh(new T.RingGeometry(1.04, 1.34, 28), new T.MeshBasicMaterial({ color: C.ink })); [a, b, d].forEach((m, i) => { m.rotation.x = -Math.PI / 2; m.position.y = [.05, .06, .045][i]; g.add(m); }); g.visible = false; add(g); return { g, a }; });
    const rings = [...Array(10)].map(() => { const m = new T.Mesh(new T.RingGeometry(.72, 1, 24), new T.MeshBasicMaterial({ color: '#F2FBFF', transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.userData.u = 9; add(m); return m; }); let rn = 0;
    const ripple = (x, z, s) => { const m = rings[rn++ % rings.length]; m.position.set(x, .07, z); m.userData.u = 0; m.userData.s = s; };

    // بطاقة الاسم وتحتها قواقعه
    const shellP = new Path2D(SHELL), ribP = new Path2D(RIB);
    function tag(name, n, me) {
      const px = 64, f = `400 ${px * .7}px Lalezar,Tahoma,sans-serif`, m = document.createElement('canvas').getContext('2d'); m.font = f; const w = Math.ceil(Math.max(m.measureText(name).width + px * .6, 118)), h = px + 44;
      const t = K.canvasTex(w, h, (x) => { x.fillStyle = me ? C.yel : C.cream; x.strokeStyle = C.ink; x.lineWidth = 7; x.fillRect(0, 0, w, px); x.strokeRect(3.5, 3.5, w - 7, px - 7); x.fillStyle = C.ink; x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(name, w / 2, px * .52); for (let i = 0; i < LIVES; i++) { x.save(); x.translate(w / 2 - 50 + i * 52, px - 6); x.scale(.48, .48); x.lineJoin = x.lineCap = 'round'; x.lineWidth = 13; x.strokeStyle = C.ink; x.stroke(shellP); x.fillStyle = i < n ? '#F79C86' : '#8d8371'; x.fill(shellP); if (i < n) { x.lineWidth = 7; x.stroke(ribP); } x.restore(); } });
      const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false })), q = (me ? .92 : .8) / px; s.scale.set(w * q, h * q, 1); s.renderOrder = me ? 11 : 9; return s;
    }
    const rg = (a, b, c, y) => { const m = new T.Mesh(new T.RingGeometry(a, b, 28), new T.MeshBasicMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; }, mark = K.group(rg(.8, 1.02, C.yel, .06), rg(.7, 1.12, C.ink, .04)); mark.visible = false; add(mark);
    const starsOf = () => { const g = new T.Group(); for (let i = 0; i < 3; i++) { const m = K.ball(.13, C.yel, .05), a = i * 2.094; m.position.set(Math.cos(a) * .7, 0, Math.sin(a) * .7); g.add(m); } const b = K.bake(g); b.visible = false; return add(b); };
    const H = {}, SC = 1.06 * Q; let live = true, pan = 0, lk = '';
    const pop = (x, z, html, cls = '', ms = 1500, y = 5.2) => { const e = document.createElement('div'); while (pops.children.length > 2) pops.firstChild.remove(); e.className = 'say ' + cls; const [l, t] = S.toScreen(x, y, z), m = cls === 'mini' ? 12 : 26; e.style.left = cl(l, m, 100 - m) + '%'; e.style.top = cl(t, 13, 90) + '%'; e.innerHTML = html; pops.append(e); setTimeout(() => e.remove(), ms); };
    const float = () => { const g = new T.Group(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, m = K.part(new T.TorusGeometry(.95, .34, 9, 5, 6.283 / 8), new T.TorusGeometry(.95, .41, 9, 5, 6.283 / 8), i % 2 ? C.cream : C.red); m.rotation.set(Math.PI / 2, 0, a); g.add(m); } const b = K.bake(g); b.visible = false; return add(b); };
    const mk = (a) => { const g = K.hero(a.av); g.scale.setScalar(SC); add(g); return { g, tag: null, n: -1, st: starsOf(), fl: null, ry: 0, sq: 0, u: -1, age: a.out && !a.out.o ? a.age : 0 }; };
    const FLY = 1.15;
    S.loop((ts, sdt) => {
      if (!live) return; const t = o.now(), qs = Math.floor(ts * 12) / 12, dt = sdt;
      const L = o.actors(t, dt); let left = 0, me = null;
      // الكرات
      const list = o.balls(t), on = {}; list.forEach((b) => { const q = balls[b.i] || mkBall(b); on[b.i] = 1; const dx = b.x - q.x, dz = b.z - q.z, d = Math.hypot(dx, dz); if (d > .001 && d < 3) { ax.set(dz / d, 0, -dx / d); q.m.rotateOnWorldAxis(ax, d / b.r); } q.x = b.x; q.z = b.z; q.d = (q.d || 0) + (d < 3 ? d : 0); q.sq = Math.max(0, q.sq - dt * 5);
        const hop = b.y || (still ? 0 : Math.abs(Math.sin(q.d * .75)) * .22), k = Math.sin(q.sq * Math.PI) * .2; q.g.visible = true; q.g.position.set(b.x, b.r + hop, b.z); q.g.scale.set(1 - k, 1 + k * .7, 1 + k * .5); });
      Object.keys(balls).forEach((i) => { if (!on[i]) balls[i].g.visible = false; });
      const dl = o.drops(t); drops.forEach((d, i) => { const q = dl[i]; d.g.visible = !!q; if (!q) return; d.g.position.set(q.x, 0, q.z); const w = still ? 1 : 1 + Math.sin(qs * 18) * .06; d.g.scale.setScalar(q.r * w); d.a.scale.setScalar(.25 + q.k * .75); });
      rails.forEach((r) => { const u = r.userData; u.k = Math.max(0, u.k - dt * 4); const w = still ? 0 : Math.sin(u.k * 14) * u.k * .28; r.position.set(u.x + u.sx * Math.abs(w), 0, u.z + u.sz * Math.abs(w)); r.scale.y = 1 + w * .5; });
      rings.forEach((m) => { const u = (m.userData.u += dt); m.visible = u < .8; if (m.visible) { m.scale.setScalar(m.userData.s * (.5 + u * 1.7)); m.material.opacity = .9 * (1 - u / .8); } });
      boat.position.set(((ts * .5 + 16) % 34) - 17, -.2 + (still ? 0 : Math.sin(qs * 1.6) * .1), -16.3); boat.rotation.z = still ? 0 : Math.sin(qs * 1.3) * .05; foam.forEach((m) => { const u = m.userData, k = still ? .6 : (Math.sin(qs * 1.4 + u.p) + 1) / 2; m.position.set(u.x + k * .5, .01, u.z); m.material.opacity = k * .9; });
      if (Y2) Y2.tick(ts, buoys); gulls.forEach((q) => { const a = ts * .3 + q.i * 2.6; q.g.position.set(Math.cos(a) * 9, 5.4 + q.i, -13 + Math.sin(a) * 3.4); q.g.rotation.y = -a; const w = still ? .2 : Math.sin(ts * 7 + q.i) * .5; q.w[0].rotation.z = -w; q.w[1].rotation.z = w; });
      // اللاعبون
      L.forEach((a) => { const h = H[a.id] || (H[a.id] = mk(a)), g = h.g, gone = a.out && !a.out.o, n = Math.max(0, LIVES - a.h); if (!gone) left++;
        if (!gone && h.n !== n) { if (h.tag) { S.scene.remove(h.tag); h.tag.material.map.dispose(); h.tag.material.dispose(); } h.tag = a.name || a.me ? add(tag(a.me ? 'أنت' : a.name, n, a.me)) : null; if (h.n > n) { h.sq = 1; } h.n = n; }
        h.sq = Math.max(0, h.sq - dt * 3);
        if (gone) {
          if (h.u < 0) { h.u = h.age > 3000 ? 99 : 0; h.x0 = a.x; h.z0 = a.z; h.fl = float(); if (h.u < 1) o.say('fly', a); } h.u += dt; const s = SEATS[a.seat % 10], u = Math.min(1, h.u / FLY); h.st.visible = false;
          if (h.tag && h.tag.visible && !a.me) h.tag.visible = false; const bob = still ? 0 : Math.sin(qs * 2 + a.seat) * .1;
          if (u < 1) { g.position.set(h.x0 + (s[0] - h.x0) * u, Math.sin(u * Math.PI) * 6.2 + (1 - u) * .2, h.z0 + (s[1] - h.z0) * u); g.rotation.set(still ? 0 : -u * 12.4, 0, still ? 0 : u * 3); g.scale.setScalar(SC); g.anim('fall').mood('shock'); if (a.me && h.tag) h.tag.visible = false; }
          else { if (!h.wet) { h.wet = 1; if (h.u < 3) { S.puff(s[0], .3, s[1], ['#F2FDFF', '#A9EBE0', '#55CBD2'], 20, 6.4); ripple(s[0], s[1], 2.4); o.say('splash', Object.assign({}, a, { x: s[0], z: s[1] })); } } const v = Math.min(1, (h.u - FLY) / .35); h.fl.visible = true; h.fl.position.set(s[0], .12 + bob, s[1]); h.fl.scale.setScalar(.3 + v * .7); h.fl.rotation.set(Math.sin(qs * 1.5 + a.seat) * .06, qs * .2, 0); g.position.set(s[0], -.62 + bob + (h.u < 1.9 ? (1 - v) * -1.2 : 0), s[1]); g.rotation.set(0, Math.sin(qs * .7 + a.seat) * .3, 0); g.scale.setScalar(SC); g.anim(h.u < 4 ? 'idle' : 'wave').mood(h.u < 4 ? 'dizzy' : L.length > left && h.u % 6 < 3 ? 'happy' : 'idle'); if (h.tag) { h.tag.visible = !!a.me; h.tag.position.set(s[0], 2.5, s[1]); } }
        } else {
          const sp = Math.hypot(a.vx || 0, a.vz || 0), win = a.out && a.out.o, run = sp > 1.1 && !win, q = Math.sin(h.sq * 12) * h.sq * .3, want = run ? Math.atan2(a.vx, a.vz) : 0; let d = want - h.ry; d = Math.atan2(Math.sin(d), Math.cos(d)); h.ry += d * Math.min(1, dt * (run ? 17 : 6));
          g.position.set(a.x, h.sq > .4 && !still ? Math.sin((1 - h.sq) / .6 * Math.PI) * .9 : 0, a.z); g.rotation.set(0, a.diz && !still ? ts * 15 : h.ry, a.diz && !still ? Math.sin(ts * 11) * .16 : 0); g.scale.set(SC * (1 + q), SC * (1 - q), SC * (1 + q)); g.visible = !a.inv || still || a.diz || Math.floor(ts * 9) % 3 > 0;
          g.anim(win ? 'cheer' : a.diz ? 'fall' : run ? 'run' : 'idle').mood(win ? 'happy' : a.diz ? 'dizzy' : a.off ? 'sleep' : a.near ? 'shock' : n < LIVES ? 'think' : run ? 'sly' : 'idle'); h.st.visible = !!a.diz; if (a.diz) { h.st.position.set(a.x, 2.35, a.z); h.st.rotation.y = -ts * 8; }
          if (win && !h.w) { h.w = 1; S.puff(a.x, 2.4, a.z, [C.yel, C.red, C.cream, '#6FB1E0'], a.me ? 26 : 14, 6); o.say('win', a); }
          if (h.tag) { h.tag.visible = true; h.tag.position.set(a.x, 3.35, a.z); } }
        if (a.me && !gone) me = a; g.tick(ts); });
      Object.keys(H).forEach((i) => { if (!L.some((a) => a.id === i)) { const h = H[i]; h.g.visible = h.st.visible = false; if (h.tag) h.tag.visible = false; if (h.fl) h.fl.visible = false; } });
      const s = o.demo || L.length < 2 ? '' : left === 1 ? 'باقي واحد' : left === 2 ? 'باقي اثنين' : left ? `باقي ${left}` : ''; if (s !== lk) { lk = s; leftE.hidden = !s; leftE.textContent = s; }
      mark.visible = !!me; if (me) { mark.position.set(me.x, .01, me.z); mark.scale.setScalar(1 + (still ? 0 : Math.abs(Math.sin(qs * 5)) * .1)); }
      const hm = S.home, e = Math.min(1, Math.max(0, t) / 1700), z = still || o.demo ? 1 : 1 - Math.pow(1 - e, 3); pan += ((me ? me.x * .05 : 0) - pan) * Math.min(1, dt * 2); S.cam.position.copy(hm.p); S.cam.position.x += pan; if (z < 1) S.cam.position.lerp(tmp.set(3, 7, -3), (1 - z) * .7); S.cam.lookAt(hm.l.x, hm.l.y, hm.l.z - (1 - z) * 9);
    });
    S.fit([[-HX - .75, 0, 6], [HX + .75, 0, 6], [-HX - .7, 0, -6], [HX + .7, 0, -6], [0, 0, HZ + 1], [0, 1.4, -14.9]], [0, 1, .74], .012);
    return { S, H, F, pop, rails, balls,
      ball(i, s) { const b = balls[i]; if (b) b.sq = 1; if (s >= 1 && s <= 4) rails[s - 1].userData.k = 1; },
      land(b) { S.puff(b.x, .2, b.z, ['#F8E8BE', '#E0C486', '#FFF6E3'], 14, 4); S.shake(.22); const q = balls[b.i]; if (q) q.sq = 1; },
      bump(id) { if (H[id]) H[id].sq = Math.max(H[id].sq, .35); }, burst(x, z) { S.puff(x, 1.6, z, ['#F79C86', '#FFF6E3', C.yel], 12, 4.4); },
      stop() { if (!live) return; live = false; S.stop(); } };
  }

  /* ---------- اللعب ---------- */
  const SAY = { fly: ['طاااار!', 'للبحر!', 'إقلاع!'], splash: ['حمّام بارد!', 'سبّاح ماهر!', 'البحر حضنه!'], win: ['ما لحقتك ولا كرة!', 'كفووو!', 'يا سلام عليك!'], near: ['قريبة!', 'يا ساتر!', 'فلتّ منها!'] };
  const plays = (c) => !!c.me && Core.actOf(c.s).includes(c.me);
  const tint = (ids, p) => { const u = Cast.uniq(ids, p), o = {}; ids.forEach((i) => { o[i] = Cast.dye(p[i] && p[i].av, u[i]); }); return o; };
  const secs = (t) => { const n = Math.max(1, Math.round(t / 1000)); return n === 1 ? 'ثانية' : n === 2 ? 'ثانيتين' : n < 11 ? n + ' ثواني' : n + ' ثانية'; };
  const many = (n) => (!n ? '' : n === 1 ? 'كرة وحدة' : n === 2 ? 'كرتين' : n + ' كرات');
  const HAND = '<svg viewBox="0 0 60 70"><path d="M22 34V11c0-7 11-7 11 0v19l17 5c5 2 7 6 6 11l-4 20H22L7 45c-3-6 4-10 8-6z" fill="#FFF6E3" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>';
  let cur = null, eng = null, gen = 0, mis = null; // mis: «ارجع شاغب» (mischief.js)
  // كرات اللحظة t للرسم، والظلال القادمة
  const FALL = 720, ballsAt = (P, t) => { const l = []; P.B.forEach((b) => { if (t < b.at - FALL) return; const q = P.at(b.i, t); q.i = b.i; q.r = b.r; if (t < b.at) { const k = (b.at - t) / FALL; q.y = k * (2 - k) * 15; } l.push(q); }); return l; };
  const dropsAt = (P, t) => P.B.filter((b) => t >= b.at - WARN && t < b.at).map((b) => Object.assign(P.at(b.i, b.at), { r: b.r, k: 1 - (b.at - t) / WARN }));

  function engine(c, el) {
    const P = planOf(c.s), mine = plays(c), Tr = Live.track(170), now = () => c.now() - c.s.t0, ids = Core.actOf(c.s), act = (i) => (c.a && c.a[i]) || {}, here = () => ids.filter((i) => c.p[i]);
    const hitsOf = (i) => { const s = act(i).s || {}; return [0, 1].filter((k) => s[k]).map((k) => s[k].t); };
    const open = (i) => { const m = act(i).m, s = spawn(c.s, i), h = hitsOf(i), t = Math.max(0, now()), B = body(m ? m.x : s[0], m ? m.y : s[1], t, h); if (t > 1500 && m) B.inv = t + BACK; B.out = act(i).f || (h.length >= LIVES ? { o: 0, n: 0, t: h[h.length - 1], d: h.length } : null); return B; };
    const sims = {}, seen = {}, mm = {}, sp0 = {}; let B = mine ? open(c.me) : null, told = !!(mine && act(c.me).f), sent = B ? [B.x, B.z] : null, last = 0, live = true, pad = null, dead = false;
    const cbs = { bump() {}, hit() {}, simHit() {} };
    const finish = (f) => { if (told) return; told = true; c.submit('f', f); };
    const where = (i) => { if (i === c.me && B) return B; if (sims[i] && c.boss()) return sims[i].B; const p = Tr.at(i), s = p ? [p.x, p.y] : sp0[i] || (sp0[i] = spawn(c.s, i)); return { x: s[0], z: s[1] }; };
    function tick(t) {
      const n = performance.now(), dt = Math.min(.5, (n - last) / 1000); last = n; if (!live) return;
      const L = here().filter((i) => !act(i).f && !(sims[i] && sims[i].B.out)).map((i) => { const w = where(i), s = seen[i] || (seen[i] = { id: i, x: w.x, z: w.z, vx: 0, vz: 0 }); if (dt > 0) { s.vx += ((w.x - s.x) / dt - s.vx) * .5; s.vz += ((w.z - s.z) / dt - s.vz) * .5; } s.x = w.x; s.z = w.z; return s; });
      if (B && !B.out && !dead) {
        const k = B.h.length; step(B, P, t, pad || { x: 0, y: 0 }, Core.kin(c.s, c.me, L.filter((a) => a.id !== c.me)), cbs);
        if (B.h.length > k) c.submit('s/' + k, { t: B.h[k], x: r2(B.x), y: r2(B.z) });
        if (!B.out && alone(c, c.me, mm, t)) B.out = crown(B);
        if (B.out) finish(B.out); else if (t > 0 && Math.hypot(B.x - sent[0], B.z - sent[1]) > .05 && c.live(c.me, { x: r2(B.x), y: r2(B.z) })) sent = [B.x, B.z];
      }
      if (c.boss()) Object.keys(sims).forEach((i) => { const q = sims[i], b = q.B; if (b.out || act(i).f || n - q.seen > 1500) return; const k = b.h.length; step(b, P, t, q.inp, L.filter((a) => a.id !== i), { bump() {}, hit: (j, x, z) => cbs.simHit(i, b) });
        if (b.h.length > k) c.put(i, 's/' + k, { t: b.h[k], x: r2(b.x), y: r2(b.z) }); if (b.out) { c.put(i, 'f', b.out); return; } if (n - (q.at || 0) > 150 && Math.hypot(b.x - q.sx, b.z - q.sz) > .07 && c.live(i, { x: r2(b.x), y: r2(b.z) })) { q.at = n; q.sx = b.x; q.sz = b.z; } });
    }
    const iv = setInterval(() => { if (performance.now() - last > 260) tick(now()); }, 130); // صفحة في الخلفية أو جهاز بلا رسم
    const R = { P, Tr, now, ids, here, act, sims, cbs, tick, finish, where, hitsOf, seen, get B() { return B; }, get dead() { return dead; }, set pad(v) { pad = v; }, get pad() { return pad; },
      kill() { dead = true; if (B && !B.out) { B.out = { o: 0, n: 0, t: 0, d: 0 }; c.later(4000, () => finish(B.out)); } },
      sync() { here().forEach((i) => { if (i !== c.me) Tr.push(i, act(i).m); }); },
      sim(i, m) { const q = sims[i] || (sims[i] = { B: open(i), inp: { x: 0, y: 0 }, m }); if (q.sx === undefined) { q.sx = q.B.x; q.sz = q.B.z; } q.seen = performance.now(); return q; },
      timeout() { if (!mine || told) return; tick(now()); if (!told) { if (!B.out) B.out = crown(B); finish(B.out); } },
      stop() { live = false; clearInterval(iv); if (pad && pad.stop) pad.stop(); pad = null; } };
    R.sync(); return R;
  }

  const UI = {
    get cur() { return cur; }, get eng() { return eng; }, planOf,
    stop() { gen++; if (mis) mis.stop(); mis = null; if (cur) cur.stop(); cur = null; if (eng) eng.stop(); eng = null; },
    html: (c) => `<div id="fld"><div class="field"></div></div>${plays(c) ? `<div class="under bn"><div class="bn-n" id="bnn" role="img"></div><span id="bnh">اسحب واهرب من الكرات</span></div>` : c.tv ? '' : '<p class="c">تفرّج عليهم، ودورك الجولة الجاية</p>'}`,
    play(c, el) { size(Core.actOf(c.s).length);
      UI.stop(); const my = ++gen, R = eng = engine(c, el), P = R.P, box = el.querySelector('#fld'), av = tint(R.ids, c.p); let shells = -1, evi = 0, landed = -1, warned = -1, close = 0, closeAt = 0;
      const hud = () => { const e = el.querySelector('#bnn'), B = R.B; if (!e || !B) return; const n = B.out && !B.out.o ? 0 : lives(B); if (n === shells) return; const h = shells >= 0; shells = n; e.innerHTML = [0, 1].map((i) => shellSvg(i < n)).join(''); e.setAttribute('aria-label', n ? `باقي لك ${n}` : 'طلعت'); if (h) { e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); } const t = el.querySelector('#bnh'); if (t && h) t.textContent = n === 1 ? 'باقي لك قوقعة وحدة، انتبه!' : 'طرت للبحر! تفرّج من العوّامة'; };
      c.onTimeout(() => R.timeout()); UI.sync = R.sync; hud();
      const dead = () => { R.kill(); const h = el.querySelector('#bnh'); if (h) h.textContent = ''; if (my === gen && box.isConnected) box.innerHTML = '<div class="field" style="display:grid;place-items:center;padding:24px;cursor:default"><h2 class="c">جوالك ما يدعم هالجولة، والجاية دورك</h2></div>'; };
      const open = (K) => {
        if (my !== gen || !box.isConnected) return; const t0 = R.now(); P.ev.forEach((e) => { if (e.t < t0) evi++; }); P.B.forEach((b) => { if (b.at < t0) landed = b.i; if (b.at - WARN < t0) warned = b.i; });
        R.cbs.bump = (o) => { if (cur) { cur.bump(c.me); cur.bump(o.id); } Snd.play('tap2', .7, .9); };
        R.cbs.hit = (i, x, z) => { const B = R.B; buzz(lives(B) ? 40 : [50, 40, 120]); Snd.play('thud', 1, 1.2); Snd.play('cup', .6, .8); if (cur) { cur.ball(i, 0); cur.burst(B.x, B.z); cur.S.shake(.5); if (lives(B)) cur.pop(B.x, B.z, 'آخ! دخت', 'red', 1500); } hud(); };
        R.cbs.simHit = (i, b) => { Snd.play('thud', .45, 1.3); if (cur) cur.burst(b.x, b.z); };
        cur = view(box, K, { now: R.now, balls: (t) => ballsAt(P, t), drops: (t) => dropsAt(P, t),
          say(ev, a) {
            if (ev === 'fly') { Snd.play('cloth', a.me ? 1 : .6, 1.1); cur.pop(a.x, a.z, pick(SAY.fly), a.me ? 'red' : 'mini', 1500, a.me ? 3 : 2.4); }
            if (ev === 'splash') { Snd.play('splash', a.me ? 1 : .6); cur.pop(a.x, a.z, pick(SAY.splash), a.me ? 'blue' : 'mini blue', 1700, 1.4); }
            if (ev === 'win') { Snd.play(a.me ? 'win' : 'stamp', a.me ? 1 : .5); if (a.me) { buzz(40); cur.pop(0, 0, a.h ? pick(SAY.win.slice(1)) : SAY.win[0], 'gold', 2200); const h = el.querySelector('#bnh'); if (h) h.textContent = 'صمدت! كفو'; } }
          },
          actors(t) {
            R.tick(t); const list = P.B.filter((b) => t >= b.at).map((b) => Object.assign(P.at(b.i, t), { r: b.r }));
            while (evi < P.ev.length && P.ev[evi].t <= t) { const e = P.ev[evi++]; if (t - e.t > 250) continue; cur.ball(e.i, e.s); if (e.j !== undefined) cur.ball(e.j, 0); Snd.play(e.s ? 'tap1' : 'tap2', e.s ? .2 : .28, 1.5 - P.B[e.i].r * .5); }
            P.B.forEach((b) => { if (b.i > landed && t >= b.at) { landed = b.i; if (t - b.at < 400) { cur.land(Object.assign(P.at(b.i, b.at), { i: b.i })); Snd.play('thud', .8, .9); } } if (b.i > warned && t >= b.at - WARN) { warned = b.i; if (b.i && t < b.at) { const e = document.createElement('div'); e.className = 'bn-new'; e.textContent = 'كرة جديدة!'; cur.F.append(e); setTimeout(() => e.remove(), WARN - 100); Snd.play('slide', .5, 1.3); } } });
            const B = R.B, edge = (x, z) => list.reduce((m, b) => Math.min(m, Math.hypot(b.x - x, b.z - z) - b.r - HIT), 9);
            if (B && !B.out) { const g = edge(B.x, B.z); if (g < .34 && t > B.inv) close = t; else if (close && g > .9) { if (t > B.inv && t - close < 900 && t > closeAt) { closeAt = t + 4500; cur.pop(B.x, B.z, pick(SAY.near), 'mini', 1100); Snd.play('cloth', .45, 1.5); } close = 0; } }
            hud();
            const L = R.here().map((i) => { const me = i === c.me, q = me ? B : c.boss() && R.sims[i] ? R.sims[i].B : null, f = q ? q.out : R.act(i).f || null, h = q ? q.h : R.hitsOf(i), w = R.where(i), v = R.seen[i] || {}, lt = h.length ? h[h.length - 1] : -1e5, lag = q ? 0 : 200;
              return { id: i, me, name: c.p[i].n, av: av[i], x: w.x, z: w.z, vx: v.vx, vz: v.vz, h: f && !f.o ? LIVES : h.length, inv: t < lt + SAFE + lag || (q && t < q.inv), diz: t < lt + DIZ + lag, out: f, age: f ? t - f.t : 0, seat: R.ids.indexOf(i), off: !c.p[i].on, near: edge(w.x, w.z) < .8 }; });
            if (mis) { mis.tick(t, L); if (mis.on && R.pad) { R.pad.stop(); R.pad = null; } } return L;
          } });
        mis = Mischief.play(c, { K, S: cur.S, F: cur.F, under: el.querySelector('.under'), y: .02, r: 1.3, seat: (i) => cur && cur.H[i] && cur.H[i].g.position, keep: (x, z) => { const q = { x, z }; inside(q, PR); return [q.x, q.z]; }, push(i, x, z) { const b = i === c.me ? R.B : R.sims[i] && R.sims[i].B; if (b) { b.kx += x * 4.4; b.kz += z * 4.4; if (cur) cur.bump(i); } }, pop: (...a) => cur && cur.pop(...a) });
        if (R.B && !R.B.out) { R.pad = Live.pad(cur.F); }
        if (R.now() < 1500) { const e = document.createElement('div'); e.className = 'intro'; e.innerHTML = '<b>البحر الأحمر</b><span>لا تلمسك الكرات!</span>'; cur.F.append(e); setTimeout(() => e.remove(), 2300 - R.now()); }
      };
      if (!W3.ok()) return dead(); Sets.open('lift').then(open).catch((e) => { console.warn('[khabsa] 3d', e && e.message); dead(); });
    },
    update() { if (eng) eng.sync(); },
    bot(c, id, mem, late) { size(Core.actOf(c.s).length);
      const R = eng; if (!R || mem.f) return; const q = R.sim(id, mem), B = q.B, t = R.now(); if (B.out) { if (!R.act(id).f && !mem.f) { mem.f = 1; c.put(id, 'f', B.out); } return; }
      if (late || alone(c, id, mem, t)) { B.out = crown(B); mem.f = 1; c.put(id, 'f', B.out); return; }
      const men = R.here().some((i) => !c.p[i].b && c.p[i].on && !R.act(i).f); mem.bad = !men; // بعد خروج كل الناس يستعجل الآليون
      const dg = mis && mis.dodge(id); if (dg) q.inp = { x: dg.x, y: dg.y, k: .9 }; else if (t > 500) q.inp = think(B, R.P, t, mem, R.here().filter((i) => i !== id && !R.act(i).f).map(R.where));
    },

    show(c) {
      const S = c.s.res, o = S.ord.split(',').filter((i) => c.p[i]), top = o[0], pos = o.indexOf(c.me), h = Core.rng(c.s.k + 'v')(), pk = (a) => a[Math.floor(h * a.length)], f = (i) => (c.a && c.a[i] && c.a[i].f) || null, stood = (i) => !!(f(i) && f(i).o);
      const t = pos === 0 ? (stood(top) ? pk(['ما قدرت عليك الكرات!', 'أسرع رجول بالشاطئ!', 'ثابت مثل الشعاب!']) : 'آخر من طار، وأول الترتيب') : pos > 0 && !stood(c.me) ? pk(['نشّف ثيابك وارجع', 'البحر يسلّم عليك', 'أفا! طيّرتك الكرة']) : stood(top) ? `${c.nm(top)} ما طار!` : 'كلهم بالبحر!';
      const lose = o.length > 2 ? o[o.length - 1] : null, say = (i) => { const x = f(i); return !x ? 'طلع من الجولة' : x.o ? (x.n >= LIVES ? 'ما لمسته ولا كرة' : 'صمد بقوقعة وحدة') : x.t ? `طار بعد ${secs(x.t)}` : 'ما لعب'; };
      return `<h1>${t}</h1><div class="res" style="--n:${o.length}">${o.map((i, n) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - n) * .28}s"><div class="${i === lose ? 'boxed' : n === 0 ? 'fly' : ''}">${Cast.svg(c.p[i].av, stood(i) || n === 0 ? 'happy' : S.ok[i] ? 'wink' : 'dizzy', i !== lose)}${i === lose ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)}<small>${say(i)}${Mischief.tag(c, i)}</small></span>${S.done ? `<span class="pt">+${S.gain[i] || 0}</span>` : ''}</div>`).join('')}</div>`;
    }
  };

  /* ---------- الشرح: نفس الملعب بحركة مكتوبة ---------- */
  const STEPS = ['اسحب واهرب من الكرات', 'الضربة الأولى تدوّخك', 'والثانية تطيّرك للبحر!'];
  function demo(root, av, wait, av2 = '61') { size(2);
    UI.stop(); const my = ++gen; root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm"><div class="field"></div></div>`;
    const st = (i) => { const h = root.querySelector('#dt'); if (!h) return; h.textContent = STEPS[i]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= i)); };
    if (av2[1] === av[1]) av2 = av2[0] + (+av2[1] + 3) % 8;
    const Q = { me: [[0, 1.4, 2.6], [1, 1.4, 2.6], [2, -2.6, 4.4], [3.6, -2.6, 4.4], [5.4, 2.8, 4.6], [7, 1.2, 4]], pal: [[0, -2.2, -2.2], [5.9, -2.2, -2.2], [6.5, -1.4, -1.4]], a: [[0, -4.6, -5.4], [2.2, 3.4, 6.2], [3.5, 5, 1.4], [5.7, -5, -3.6], [7.4, -1.6, -6.2], [10, 4.4, -1]], b: [[4.7, 4, -4.4], [5.2, 4, -4.4], [7.6, -4, 1], [10, 0, 5.6]] };
    const at = (q, t) => { let i = 0; while (i < q.length - 1 && q[i + 1][0] <= t) i++; const a = q[i], b = q[i + 1]; if (!b || t < a[0]) return { x: a[1], z: a[2], vx: 0, vz: 0 }; const k = (t - a[0]) / (b[0] - a[0]), d = b[0] - a[0]; return { x: a[1] + (b[1] - a[1]) * k, z: a[2] + (b[2] - a[2]) * k, vx: (b[1] - a[1]) / d, vz: (b[2] - a[2]) / d }; };
    const BL = [{ i: 0, q: Q.a, r: 1.2, at: -1 }, { i: 1, q: Q.b, r: .95, at: 4.7 }], hit = []; let landed = false; const t0 = performance.now(), now = () => performance.now() - t0, V = { stop() { UI.stop(); } };
    wait(3300, () => st(1)); wait(6100, () => st(2));
    if (!W3.ok()) { const f = root.querySelector('.field'); f.style.cssText = 'display:grid;place-items:center;cursor:default;background:#F2DFB2'; f.innerHTML = `<div style="width:55%">${Cast.svg(av, 'shock')}</div>`; return V; }
    Sets.open('lift', root).then((K) => {
      if (my !== gen || !root.isConnected) return; const hand = document.createElement('div'); hand.className = 'hand'; hand.style.cssText = 'opacity:0;z-index:3'; hand.innerHTML = HAND;
      cur = view(root.querySelector('#fld'), K, { demo: true, now, say(ev, a) { if (ev === 'fly') { Snd.play('cloth'); cur.pop(a.x, a.z, 'طاااار!', 'red'); } if (ev === 'splash') { Snd.play('splash'); cur.pop(a.x, a.z, 'حمّام بارد!', 'blue', 1500, 1.4); } if (ev === 'win') Snd.play('stamp'); },
        balls: (ms) => BL.filter((b) => ms / 1000 >= b.at - .7).map((b) => { const p = at(b.q, ms / 1000), k = (b.at - ms / 1000) / .7; return { i: b.i, r: b.r, x: p.x, z: p.z, y: k > 0 ? k * (2 - k) * 15 : 0 }; }), drops: (ms) => { const k = (ms / 1000 - 3.5) / 1.2; return k >= 0 && k < 1 ? [{ x: 4, z: -4.4, r: .95, k }] : []; },
        actors(ms) { const t = Math.min(9.4, ms / 1000), me = at(Q.me, t), p = at(Q.pal, t); if (t >= 4.7 && !landed) { landed = true; cur.land({ x: 4, z: -4.4, i: 1 }); Snd.play('thud', .6); }
          if (hit.length < 2 && (!hit.length || t > hit[0] + 1.3)) BL.forEach((b) => { if (hit.length > 1 || t < b.at) return; const q = at(b.q, t); if (Math.hypot(q.x - p.x, q.z - p.z) < b.r + HIT + .12 && (!hit.length || b.i)) { hit.push(t); Snd.play('thud'); cur.burst(p.x, p.z); cur.ball(b.i, 0); cur.S.shake(.3); if (hit.length === 1) cur.pop(p.x, p.z, 'آخ!', '', 1200); } });
          const mv = Math.hypot(me.vx, me.vz) > .2, k = mv ? 1 : 0; hand.style.opacity = t < 5.8 ? 1 : 0; hand.style.left = 52 + (k ? me.vx * 2.4 : 0) + '%'; hand.style.top = 86 + (k ? me.vz * 1.6 : 0) + '%'; const l = hit[hit.length - 1];
          return [{ id: 'me', me: true, av, x: me.x, z: me.z, vx: me.vx, vz: me.vz, h: 0, out: t > 8 ? { o: 1 } : null }, { id: 'pal', name: 'خويك', av: av2, x: p.x, z: p.z, vx: p.vx, vz: p.vz, h: hit.length, diz: hit.length === 1 && t - l < 1, inv: hit.length === 1 && t - l < 1.4, out: hit.length > 1 ? { o: 0 } : null, age: 0, seat: 0 }]; } });
      hand.style.transition = 'left .15s,top .15s,opacity .3s'; cur.F.append(hand);
    }).catch((e) => console.warn('[khabsa] 3d', e && e.message));
    return V;
  }

  Core.reg({
    id: 'bounce', name: 'الكرات المرتدة', time: TIME, ui: UI, demo, rank, STEPS,
    vs: { tip: 'اهربوا سوا، وخويك ما يزحمك. الفريق اللي يبقى منه أكثر يفوز', unit: 'باقي', show: Core.left, score: (s, a, fin) => Core.stand(s, a, fin, TIME) },
    done: (x) => !!(x && x.f), badge: (x) => (x && x.f && !x.f.o ? '×' : x && x.f ? '' : LIVES - [0, 1].filter((k) => x && x.s && x.s[k]).length || ''),
    RULES: ['اسحب بإصبعك واهرب من الكرات، وهي تزيد وتسرع كل شوي', 'معك قوقعتين. الضربة الأولى تاخذ وحدة وتدوّخك، والثانية تطيّرك للبحر', 'الظل على الرمل يعني كرة نازلة، فابعد عنه', 'آخر من يبقى يفوز. وإن خلص الوقت: الأول من بقيت قواقعه، ثم من تأخرت ضربته', Mischief.RULE], mis: true,
    T: { plan, planOf, body, step, think, crown, lives, inside, rank, SPOT, HX, HZ, CH, END, DROPS, get HIT() { return HIT; }, SP, WARN }
  });
})();
