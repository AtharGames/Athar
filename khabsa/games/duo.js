/* =========================================================
   خبصة | دوس وأنا ألف
   كل اثنين في ونيت واحد في نفود حائل: واحد على الدركسون وواحد على الدعسة، ومعهم حمولة توصل كاملة.
   ثلاثة طعوس تحتاج سرعة للطلعة وهداوة عند الراس، وعند الثانية 30 يتبادلون المكانين. رمل مفتوح بلا شوارع.
   المضمار والحمولة دالة صافية من بذرة الجولة. جهاز واحد يحسب السيارة: صاحب الدركسون (وإن كان آليًا أو غائبًا فصاحبه، ثم القائد)،
   والبقية يكملون من آخر رسالة بنفس الدالة، فتأخر الشبكة 200 مث لا يُحس.
     m لصاحب الدركسون = حال السيارة { c:1, q نصف الجولة, t, x, y, v, u سرعة جانبية, g الدعسة, z الارتفاع, w السرعة الرأسية, b الباقي من الحمولة, i هدف اللف }
     m لصاحب الدعسة  = { c:0, q, t, g 0|1 }
     s/9 (للاثنين) = { t زمن الوصول, b الباقي }      f = { o وصل, n النسبة, t الزمن مع الجزاء, d ما طاح }
   ========================================================= */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('../core.js'));
  else make(root.Core, true);
})(typeof self !== 'undefined' ? self : this, function (Core, web) {
  'use strict';
  const START = 3600, SWAP = 31500, HOP = 1700, TIME = 65000, LOAD = 6, FINE = 3000;   // البداية، لحظة التبديل ومدته، الحمولة، جزاء القطعة
  const ACC = 9.6, DRAG = .74, BRK = 3.4, G = 11, W = 5.4, ROAD = 2.1, LAT = 7.2;      // دفع المحرك، المقاومة، التهدئة بلا دعس، الجاذبية، حدود الرمل، نصف عرض الدرب، سرعة اللف
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = (v) => Math.round(v * 100) / 100, pick = (a) => a[Math.random() * a.length | 0];

  /* ---------- المضمار ----------
     الطعس: طلعة تزيد حدّتها ثم راس حاد ثم نزلة. TOP مواضع الرؤوس */
  const memo = {};
  function course(seed) {
    if (memo[seed]) return memo[seed]; const r = Core.rng(seed + 'duo'), D = [], O = []; let y = 40;
    Core.shuffle([{ a: 8, up: 32, dn: 20 }, { a: 6.2, up: 23, dn: 16 }, { a: 9.4, up: 41, dn: 23 }], r).forEach((k) => { D.push(Object.assign({ y0: y, top: y + k.up, end: y + k.up + k.dn }, k)); y += k.up + k.dn + 45 + r() * 6; });
    const L = y - 12, ph = r() * 6.28, p2 = r() * 6.28, soft = (q) => cl((q - 16) / 14, 0, 1) * cl((L - 6 - q) / 14, 0, 1);
    const cx = (q) => (Math.sin(q * .052 + ph) * 1.9 + Math.sin(q * .021 + p2) * 1.5) * soft(q);
    const H = (q) => { for (const d of D) { if (q > d.y0 && q <= d.top) { const s = (q - d.y0) / d.up; return d.a * Math.pow(s, 1.7); } if (q > d.top && q < d.end) { const s = (q - d.top) / d.dn; return d.a * Math.pow(1 - s, 1.55); } } return Math.sin(q * .31) * .1; };
    const slope = (q) => { for (const d of D) { if (q > d.y0 && q <= d.top) return d.a / d.up * 1.7 * Math.pow((q - d.y0) / d.up, .7); if (q > d.top && q < d.end) return -d.a / d.dn * 1.55 * Math.pow(1 - (q - d.top) / d.dn, .55); } return Math.cos(q * .31) * .031; }; // الراس حاد: الميل يتغيّر عنده فجأة، فالسرعة وحدها تقرر الطيران
    // عثرات على حافة الدرب: صخور وشجيرات، والممر دائمًا مفتوح
    for (let q = 24; q < L - 12; q += 18 + r() * 9) { const near = D.some((d) => Math.abs(d.top - q) < 5); if (near) continue; const s = r() < .5 ? -1 : 1, c = cx(q), x = cl(c + s * (1.45 + r() * 1.5), -W + .6, W - .6); O.push({ y: q, x, r: .5 + r() * .2, k: r() < .5 ? 0 : 1 }); }
    return (memo[seed] = { D, O, L, cx, H, slope, cargo: Math.floor(r() * 3) /* 0 كراتين، 1 لفّات زل تطيح مع اللفّة القوية، 2 كراتين وفوقها تيس يميّل السيارة */, goat: (t) => { const n = Math.floor(t / 3400), a = Core.rng(seed + 'g' + n)() * 2 - 1, b = Core.rng(seed + 'g' + (n + 1))() * 2 - 1, u = cl((t / 3400 - n - .7) / .3, 0, 1); return a + (b - a) * u; } });
  }
  const courseOf = (s) => course(s.seed + s.k);

  /* ---------- السيارة ---------- */
  const body = (x, t, m) => (m ? { x: m.x, y: m.y, v: m.v, u: m.u, g: m.g, z: m.z, w: m.w, b: m.b, i: m.i, t: m.t, bump: {}, end: 0 } : { x, y: 2, v: 0, u: 0, g: 0, z: 0, w: 0, b: LOAD, i: 0, t, bump: {}, end: 0 });
  const driving = (t) => t >= START && !(t >= SWAP && t < SWAP + HOP);
  /* inp = { i لف -1..1, g دعسة 0..1 }. near سيارات قريبة [{x,y}]. ev(نوع, كم): drop bump air land top */
  function step(B, C, now, inp, near, ev) {
    if (B.end) return; if (now - B.t > 3500) B.t = now - 400;
    while (B.t < now && !B.end) {
      const b = Math.min(now, (Math.floor(B.t / 16) + 1) * 16), dt = (b - B.t) / 1000; B.t = b; if (!driving(b)) continue; // خطوات ثابتة على ساعة الجولة
      const h = C.H(B.y), air = B.fly === undefined ? (B.fly = B.z > h + .06) : B.fly, sl = C.slope(B.y), off = Math.abs(B.x - C.cx(B.y)) - ROAD, soft = off > 0 ? cl(off / .7, 0, 1) : 0;
      B.g += (inp.g - B.g) * Math.min(1, dt * 7); B.i += (inp.i - B.i) * Math.min(1, dt * 11);
      const a = (air ? 0 : B.g * ACC * (1 - soft * .42) - (1 - B.g) * BRK * Math.min(1, B.v / 2) - G * sl / Math.sqrt(1 + sl * sl)) - DRAG * B.v * (1 + soft * .8) * (air ? .2 : 1);
      B.v = cl(B.v + a * dt, B.y > 1 ? -2.6 : 0, 14); const grip = air ? .25 : 1, pull = C.cargo === 2 ? C.goat(b) * .85 : 0;
      const tu = (B.i * LAT + pull) * cl(Math.abs(B.v) / 5, 0, 1), du = (tu - B.u) * (1 - Math.exp(-dt * 9 * grip)); B.u += du;
      if (C.cargo === 1 && !air && Math.abs(B.u) > 6 && B.v > 9.6) { B.roll = (B.roll || 0) + dt; if (B.roll > .32 && B.b > 0) { B.roll = -1.2; B.b--; ev('drop', 1); } } else if (B.roll > 0) B.roll = 0; else if (B.roll < 0) B.roll = Math.min(0, B.roll + dt); // لفّات الزل تطيح مع اللفّة القوية
      B.x = B.x + B.u * dt; if (Math.abs(B.x) > W) { B.x = Math.sign(B.x) * W; B.u = 0; }
      (near || []).forEach((o) => { const dx = B.x - o.x, dy = Math.abs(B.y - o.y); if (Math.abs(dx) < 2.4 && dy < 4.6) B.x = cl(B.x + (dx >= 0 ? 1 : -1) * Math.min(4.6, (2.4 - Math.abs(dx)) * 5) * dt, -W, W); });
      B.y = Math.max(.5, B.y + B.v * dt); const h2 = C.H(B.y), gw = C.slope(B.y) * B.v;
      if (air) { B.w -= G * dt; B.z += B.w * dt; if (B.z <= h2) { const hit = gw - B.w; B.z = h2; B.w = gw; B.fly = false; const n = hit > 9 ? 3 : hit > 7.4 ? 2 : hit > 5.6 ? 1 : 0; ev('land', hit); if (n && B.b) { const k = Math.min(n, B.b); B.b -= k; B.v *= 1 - n * .1; ev('drop', k); } } }
      else if (B.w - G * dt > gw + .5 && B.v > 2) { B.z = B.z + B.w * dt; B.w -= G * dt; if (B.z <= h2) { B.z = h2; B.w = gw; } else { B.fly = true; ev('air', B.v); } } else { B.z = h2; B.w = gw; }
      for (const o of C.O) { if (Math.abs(o.y - B.y) > 2.2) continue; const dx = B.x - o.x, dy = B.y - o.y, m = o.r + .72; if (Math.abs(dx) < m && Math.abs(dy) < o.r + 1.4 && B.z < h2 + .7) { const s = dx >= 0 ? 1 : -1; if (!(B.bump[o.y] > b - 1400)) { B.bump[o.y] = b; const f = Math.abs(B.v); ev('bump', f); if (f > 9.3 && B.b) { B.b--; ev('drop', 1); } B.v *= .6; } B.x = cl(B.x + s * (m - Math.abs(dx)) * Math.min(1, dt * 12), -W, W); } }
      if (B.y >= C.L) { B.end = b; ev('end'); }
    }
  }
  const NIL = () => {};

  /* ---------- الآلي: على الدركسون أو الدعسة. sk المهارة 0..1 ---------- */
  const mind = (rnd) => ({ rnd, sk: .35 + rnd() * .55, at: 0, g: 0, ga: 0, i: 0, n: 0, top: {}, off: (rnd() - .5) * 1.5 }); // off ميل كل سائق عن وسط الدرب
  function thinkG(B, C, t, m) { // يدعس، ويهدّي قبل الراس، وأحيانًا يتأخر
    if (t < m.ga) return m.g; m.ga = t + 70 + m.rnd() * 110; const d = C.D.find((q) => B.y < q.top + 1.5 && B.y > q.y0 - 12), v = B.v;
    if (d) { const k = d.top; if (m.top[k] === undefined) m.top[k] = (m.rnd() - .45) * 3.4 * (1.25 - m.sk) + (m.rnd() < .22 * (1.3 - m.sk) ? 3 : 0); const left = d.top - B.y, want = 5.5 + m.top[k]; m.g = left < 9 && v > want + Math.max(0, left - 1) * .5 ? 0 : 1; }
    else { const o = C.D.find((q) => B.y >= q.top && B.y < q.end + 2); m.g = o && v > 9.4 ? 0 : v > 10.4 + m.sk ? 0 : 1; }
    return m.g;
  }
  function thinkI(B, C, t, m) {
    if (t < m.at) return m.i; m.at = t + 60 + m.rnd() * 90; const q = B.y + 2.5 + Math.max(2, B.v) * .55; let x = C.cx(q) + m.off + Math.sin(t / 900 + m.sk * 9) * .5 * (1.2 - m.sk);
    C.O.forEach((o) => { if (o.y > B.y - .5 && o.y < B.y + 9 && Math.abs(o.x - x) < o.r + 1.35) x = o.x + (C.cx(o.y) >= o.x ? 1 : -1) * (o.r + 1.5); });
    if (m.rnd() < .012 * (1.3 - m.sk)) m.n = t + 420; const e = (cl(x, -W + .4, W - .4) - B.x) * .62 - B.u * .05; m.i = cl(t < m.n ? e * -.4 : e, -1, 1); return m.i;
  }

  /* ---------- الفرق: البشر مع بعض أولًا، ومن بقي وحده معه آلي. المواجهة الأخيرة: كل واحد في سيارة ---------- */
  function teams(s, p) {
    const l = Core.actOf(s), r = Core.rng(s.seed + s.k + 'pair'), isB = (i) => !!(p && p[i] && p[i].b), o = Core.shuffle(l.filter((i) => !isB(i)), r).concat(Core.shuffle(l.filter(isB), r)), T = [];
    if (Core.vs(s)) { [0, 1].forEach((t) => { const q = o.filter((i) => Core.side(s, i) === t); for (let i = 0; i < q.length; i += 2) T.push({ k: 0, t, ids: [q[i], q[i + 1] || null] }); }); T.sort((a, b) => T.filter((x) => x.t === a.t).indexOf(a) - T.filter((x) => x.t === b.t).indexOf(b) || a.t - b.t); T.forEach((x, k) => { x.k = k; }); return T; } // الفرق: كل سيارة من فريق واحد
    if (s.duel) return l.map((i, k) => ({ k, ids: [i, null] })); // المواجهة الأخيرة: كل واحد يبدأ بالدركسون ومعه آلي
    for (let i = 0; i < o.length; i += 2) T.push({ k: T.length, ids: [o[i], o[i + 1] || null] }); return T;
  }
  const half = (t) => (t >= SWAP ? 1 : 0), steerer = (T, q) => T.ids[q], pedal = (T, q) => T.ids[1 - q];
  const ghostsFor = (s) => (Core.actOf(s).length === 2 && !s.duel ? 2 : 0);
  const spots = (n) => [...Array(n)].map((_, i) => (i - (n - 1) / 2) * Math.min(3, 10.4 / Math.max(1, n - 1)));
  // سيارتا الآليين عندما يكون اللاعبون اثنين: رحلة كاملة محسوبة من البذرة، فلا تُرسل
  const gm = {};
  function ghost(s, n) {
    const key = s.seed + s.k + n; if (gm[key]) return gm[key]; const C = courseOf(s), r = Core.rng(key + 'ghost'), m = mind(r), q = mind(r), B = body(spots(3)[n ? 2 : 0], 0), S = []; m.sk = q.sk = n ? .74 : .5; m.off = n ? .85 : -.85;
    for (let t = 0; t <= TIME; t += 32) { step(B, C, t, { i: t < START ? 0 : thinkI(B, C, t, m), g: t < START ? 0 : thinkG(B, C, t, q) }, [], NIL); if (t % 128 === 0) S.push({ t, x: B.x, y: B.y, v: B.v, u: B.u, g: B.g, z: B.z, w: B.w, b: B.b, i: B.i, end: B.end }); }
    return (gm[key] = { S, end: B.end, b: B.b, y: B.y, at(t) { const f = cl(t / 128, 0, S.length - 1.001), i = Math.floor(f), k = f - i, a = S[i], b = S[i + 1], o = Object.assign({}, a); ['x', 'y', 'v', 'u', 'z', 'g', 'i'].forEach((c) => { o[c] = a[c] + (b[c] - a[c]) * k; }); return o; } });
  }

  /* ---------- الترتيب: الفريق كله بمركز واحد ---------- */
  const fin = (a, T) => { for (const i of T.ids) { const e = i && a && a[i] && a[i].s && a[i].s[9]; if (e) return e; } return null; };
  const car = (a, T) => { let o = null; T.ids.forEach((i) => { const m = i && a && a[i] && a[i].m; if (m && m.c === 1 && (!o || m.t > o.t)) o = m; }); return o; };
  const cost = (e) => e.t + (LOAD - e.b) * FINE;
  function rank(s, a, p) {
    const L = courseOf(s).L, V = teams(s, p || pOf(s, a)).map((T) => { const e = fin(a, T), m = car(a, T); return { T, e, v: e ? 1e7 - cost(e) : m ? m.y : 0, b: e ? e.b : m ? m.b : LOAD }; }).sort((x, y) => y.v - x.v || x.T.k - y.T.k);
    const ord = [], place = {}, ok = {}, n = {}, gh = [...Array(ghostsFor(s))].map((_, i) => ghost(s, i)); V.forEach((x, k) => { const ahead = gh.filter((g) => (g.end ? 1e7 - cost({ t: g.end, b: g.b }) : g.y) > x.v).length; x.T.ids.forEach((i) => { if (!i) return; ord.push(i); place[i] = k + ahead; ok[i] = k + ahead === 0 || x.e ? 1 : 0; n[i] = x.b; }); });
    void L; return { ord, place, ok, n };
  }
  // من الآلي؟ rank لا يستلم اللاعبين، فيُقرأ من آخر قائمة عرفها هذا الجهاز لهذه الجولة
  const known = {}; const pOf = (s) => known[s.seed + s.k] || null; const know = (s, p) => { const k = s.seed + s.k; if (!known[k]) { known[k] = {}; Core.actOf(s).forEach((i) => { known[k][i] = { b: !!(p[i] && p[i].b) }; }); } return known[k]; };
  const L = { START, SWAP, HOP, TIME, LOAD, FINE, W, ROAD, course, body, step, mind, thinkG, thinkI, teams, ghost, ghostsFor, rank, cost, know, driving };
  if (!web) return L;

  /* ---------- المشهد ---------- */
  const buzz = (n) => { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };
  const WHEEL = '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="#2B2118" stroke-width="5" stroke-linecap="round"><circle cx="24" cy="24" r="18"/><path d="M7 21h34M24 26v15"/></g><circle cx="24" cy="23" r="6" fill="#2B2118"/></svg>', PEDAL = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M15 6h18l3 32H12z" fill="#fff" stroke="#2B2118" stroke-width="5" stroke-linejoin="round"/><path d="M18 15h12M17.500 22h13M17 29h14" stroke="#2B2118" stroke-width="4" stroke-linecap="round"/></svg>';
  const CSS = `<style>#fld .field{container-type:inline-size;background:#F3D9A8}.du-top{position:absolute;inset:8px 8px auto;z-index:2;pointer-events:none;display:grid;gap:6px;justify-items:center}.du-bar{position:relative;width:100%;height:16px;background:#FFF6E3;border:3px solid #2B2118}.du-bar svg{position:absolute;inset:0;width:100%;height:100%}.du-bar i{position:absolute;top:50%;width:14px;height:14px;margin:-7px -7px 0;border:2.5px solid #2B2118;border-radius:50%;background:var(--c)}.du-bar i.me{width:22px;height:22px;margin:-11px -11px 0;z-index:1}
.du-chip{background:#FFF6E3;color:#2B2118;border:3px solid #2B2118;padding:0 14px 5px;white-space:nowrap;font:400 clamp(20px,6.4cqw,48px)/1.25 Lalezar,Tahoma,sans-serif;transform:rotate(-1deg)}.du-chip.hot{background:#F0705A}.du-chip.new{animation:du .28s steps(5)}.du-load{position:absolute;bottom:8px;left:8px;display:flex;gap:4px;background:#FFF6E3;border:3px solid #2B2118;padding:4px 6px;z-index:2;pointer-events:none}.du-load i{width:13px;height:13px;border:2.5px solid #2B2118;background:#D9A566}.du-load i.no{background:#fff;opacity:.45}.du-load.hit{animation:du2 .3s steps(5)}
.du-ped{position:absolute;bottom:10px;right:10px;width:min(35%,150px);aspect-ratio:1/.92;z-index:2;border:4px solid #2B2118;border-radius:22px;background:#F7C94B;box-shadow:0 9px 0 #2B2118;display:grid;place-items:center;align-content:center;color:#2B2118;font:400 clamp(20px,6.4cqw,30px)/1 Lalezar,Tahoma,sans-serif;pointer-events:none}.du-ped svg{width:42%}.du-ped.dn{transform:translateY(8px);box-shadow:0 1px 0 #2B2118;background:#F0A33C}.du-ped[hidden]{display:none}
.du-card{position:absolute;inset:auto 5% 30%;z-index:3;background:#FFF6E3;color:#2B2118;border:4px solid #2B2118;padding:6px 8px 12px;pointer-events:none;animation:du2 .35s steps(6)}.du-card h3{margin:0 0 6px;text-align:center;font:400 clamp(24px,8cqw,46px)/1.2 Lalezar,Tahoma,sans-serif}.du-card div{display:grid;grid-template-columns:1fr 1fr;gap:8px}.du-card p{margin:0;display:grid;justify-items:center;gap:2px;border:3px solid #2B2118;padding:4px 2px 7px;background:#fff;font-weight:700;font-size:clamp(14px,4.2cqw,22px);line-height:1.3;text-align:center}.du-card p.me{background:#F7C94B}.du-card .cast{height:clamp(46px,17cqw,90px)}.du-card p>svg:not(.cast){width:34px}.du-card small{font-size:.86em;font-weight:400}
.under.du{font-size:16px;min-height:0}.under.du>*{background:var(--cream);color:var(--ink);border:2.5px solid var(--ink);padding:1px 10px 3px;font-weight:700;text-shadow:none;white-space:nowrap}body.tv .du-load i{width:22px;height:22px}@keyframes du{0%{transform:scale(1.25) rotate(4deg)}}@keyframes du2{0%{transform:scale(.7)}60%{transform:scale(1.06)}}</style>`;
  const COL = ['#E8593F', '#3E8FC4', '#F2B632', '#58A55C', '#9A6BD0'];

  /* view(host, K, { C المضمار, cars: [{ k, col, me, ids: [{ id, av, name, me } أو { av } للآلي المرافق] }], now, st(t) → لكل سيارة { x, y, z, v, u, g, b, end, q نصف الجولة, hop 0..1 }, focus رقم سيارتي أو -1, say(ev, x), chip(t) })
     y إلى الأمام، وفي المشهد z = −y */
  function view(host, K, o) {
    host.innerHTML = `${CSS}<div class="field"><div class="layer"></div><div class="du-top"><div class="du-bar"></div><div class="du-chip" role="status">استعدوا</div></div><div class="du-load" ${o.focus < 0 ? 'hidden' : ''}></div><div class="du-ped" hidden>${PEDAL}<span>دوس</span></div><div class="pops"></div></div>`;
    const F = host.querySelector('.field'), { T, C } = K, E = Land(K), P = E.P, still = K.still, R = o.C, S = K.stage(F.querySelector('.layer'), { ground: false, theme: { sky: '#CFE9F2', ground: '#EBB062', bounce: '#f6cd8c', sun: '#fff0d0' }, fov: 46, reach: 20 }), pops = F.querySelector('.pops'), chip = F.querySelector('.du-chip'), bar = F.querySelector('.du-bar'), loadE = F.querySelector('.du-load'), ped = F.querySelector('.du-ped'), add = (x) => { S.add(x); return x; };
    S.scene.fog.near = 52; S.scene.fog.far = 118; S.scene.fog.color.set('#F3DDB4');
    /* الرمل: شبكة واحدة تتبع ارتفاع المضمار، وجوانبها طعوس أهدأ */
    const side = (x, y) => { const a = Math.max(0, Math.abs(x) - W - 1.4); return R.H(y) * (1 - Math.min(.55, a * .05)) + a * .13 + (a ? Math.sin(y * .07 + x * .3) * Math.min(2.4, a * .16) + Math.sin(y * .19 - x * .5) * Math.min(.7, a * .06) : 0); };
    const grid = (xs, y0, y1, dy, hf, col) => { const pos = [], cl2 = [], idx = [], n = xs.length, rows = Math.ceil((y1 - y0) / dy), c1 = new T.Color(); for (let j = 0; j <= rows; j++) { const y = y0 + j * dy; xs.forEach((x) => { const [px, py] = hf(x, y); pos.push(px, py, -y); c1.set(col(x, y)); cl2.push(c1.r, c1.g, c1.b); }); } for (let j = 0; j < rows; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; idx.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cl2, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new T.Mesh(g, K.mat('#fff', { vertexColors: true })); m.receiveShadow = true; return add(m); };
    const X = Sets.duo && Sets.duo(K, S, E, { R, W, ROAD, side }); // قطع بلندر (sets/duo.js)، وبلا الحزمة يبقى الشكل القديم
    const Y1 = R.L + 46, sand = grid([-44, -30, -21, -15, -11, -8.4, -6.8, -4.5, -2.2, 0, 2.2, 4.5, 6.8, 8.4, 11, 15, 21, 30, 44], -22, Y1, 1.5, (x, y) => [x, side(x, y)], (x, y) => { const s = Math.sin(y * .9 + x * .35 + Math.sin(x * .7) * 1.6); return Math.abs(x) > 7 ? (s > .3 ? '#E8A95C' : '#EDB469') : s > .5 ? '#EDB267' : '#F1BD76'; }); if (X) X.sand(sand);
    const strip = (w, off, c, dy, y0, y1) => grid([-w, w], y0, y1, .75, (x, y) => [R.cx(y) + off + x, R.H(y) + dy], () => c);
    strip(ROAD + .16, 0, '#C98A45', .03, -8, R.L + 8); strip(ROAD, 0, '#F9DDA6', .05, -8, R.L + 8); [-.82, .82].forEach((q) => strip(.2, q, '#EBC283', .07, -8, R.L + 8));
    const fix = new T.Group(), put = (x, a, y, dy = 0, ry = 0) => { fix.add(K.at(x, a, (Math.abs(a) > W + 1.4 ? side(a, y) : R.H(y)) + dy, -y, ry)); return x; }, rnd = Core.rng('duoView' + Math.round(R.L));
    if (X) X.land(fix); else {
    // أعلام الدرب، والعثرات، وشجيرات متفرقة
    for (let y = 16; y < R.L; y += 13) [-1, 1].forEach((s) => { const g = K.group(K.at(K.cyl(.05, .06, 1.3, P.wood2, 6, .035), 0, .65), K.at(K.box(.5, .32, .05, s < 0 ? C.red : C.cream, .035), s * .25, 1.12)); put(g, R.cx(y) + s * (ROAD + .55), y); });
    R.O.forEach((q) => put(q.k ? (() => { const g = E.shrub('#8FA04E'); g.scale.setScalar(q.r * 2.5); return K.group(g); })() : E.rock(q.r * .82, '#B98A6A'), q.x, q.y, -.08, q.y));
    for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, y = rnd() * (R.L + 20), x = s * (8 + rnd() * 16); put(rnd() < .72 ? E.shrub(rnd() < .5 ? '#A8B05A' : '#8FA04E') : E.acacia(.9 + rnd() * .5), x, y, -.05, rnd() * 6); }
    }
    // لوحة «دوس» عند أول الطلعة و«هدّ» قبل الراس، وعلم على الراس
    const board = (t, c) => { const g = X ? new T.Group() : K.group(K.at(K.box(.14, 1.7, .14, P.wood2, .04), 0, .85), K.at(K.box(1.9, 1, .14, c, .07), 0, 1.95)), d = K.decal(1.8, .92, (x, w, h) => { x.font = `400 ${h * .8}px Lalezar,Tahoma,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillStyle = '#2B2118'; x.fillText(t, w / 2, h * .53); }); d.position.set(0, 1.95, .13); g.add(d); return g; };
    R.D.forEach((d) => { [[-1, d.y0 - 5, 'دوس!', '#8FDC6A'], [1, d.top - 9.5, 'هدّ!', '#F0A33C']].forEach(([s, y, t, c]) => put(board(t, c), s * (W + 2.3), y)); X || [-1, 1].forEach((s) => put(K.group(K.at(K.cyl(.07, .08, 2.6, P.wood2, 8, .04), 0, 1.3), K.at(K.box(.95, .6, .06, C.red, .05), s * .48, 2.25)), R.cx(d.top) + s * (ROAD + .7), d.top)); });
    // الوصول: بيت شعر ودلال وجمال
    const gate = add(new T.Group()); gate.position.set(R.cx(R.L), R.H(R.L), -R.L); if (!X) gate.add(K.bake(K.group(...[-1, 1].map((s) => K.at(K.cyl(.12, .14, 4, P.wood2, 8, .05), s * 3.3, 2)), K.at(K.box(6.9, 1.1, .16, C.red, .07), 0, 3.6)))); { const d = K.decal(6, 1, (x, w, h) => { x.font = `400 ${h * .84}px Lalezar,Tahoma,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillStyle = '#FFF6E3'; x.fillText('وصّلوا بالسلامة', w / 2, h * .53); }); d.position.set(0, 3.6, .12); gate.add(d); }
    if (!X) { put(E.tent(7, 2.7, 4), -6.4, R.L + 25, -.1, .25); put(E.tent(5, 2.2, 3), 6.8, R.L + 28, -.1, -.3); [[-1.6, 22], [1.8, 24]].forEach(([x, y]) => put(E.dallah(1.1), x, R.L + y)); [[-11, 14, .5], [9.5, 15, 2.7], [13, 21, 2.2], [-13, -40, .8], [13, -90, 2.4]].forEach(([x, y, a]) => put(E.camel(), x, R.L + y, 0, a));
    [[-10, -7], [9, -8]].forEach(([x, y]) => put(E.tent(5, 2, 3), x, y, 0, x > 0 ? -.4 : .4)); }
    add(K.bake(fix));
    // جبال أجا الوردية، تبعد مع السيارة
    const far = X ? X.far() : add(K.bake((() => { const g = new T.Group(), q = Core.rng('aja'); for (let i = 0; i < 13; i++) { const x = (i - 6) * 13 + q() * 5, h = 13 + q() * 15; const m = E.peak(8 + q() * 4, h, i % 2 ? '#C98E86' : '#B77D78'); g.add(K.at(m, x, -4, -q() * 14, q() * 3)); } return g; })())); X || far.traverse((m) => { if (m.material) { m.material = m.material.clone(); m.material.fog = false; } });

    /* السيارة: ونيت مكشوف، راكبان وحمولة في الصندوق */
    const piece = (kind) => X ? X.piece(kind, pick([0, 1, 2])) : (kind === 1 ? (() => { const g = K.cyl(.2, .2, 1.5, [C.red, P.teal, '#8E2C25'][pick([0, 1, 2])], 12, .055); g.rotation.z = Math.PI / 2; const q = K.group(g); [-.45, 0, .45].forEach((x) => { const b = K.cyl(.215, .215, .08, C.cream, 12, 0); b.rotation.z = Math.PI / 2; b.position.x = x; q.add(b); }); return K.bake(q); })() : K.bake(K.at(K.crate(.74, .5, .56), 0, -.25, 0)));
    const goatM = () => { if (X) return X.goat(); const g = K.group(K.at(K.rbox(.46, .5, .9, '#F4EFE6', .14, .05), 0, .62), K.at(K.rbox(.32, .34, .42, '#F4EFE6', .1, .05), 0, 1.02, -.52), K.at(K.cone(.1, .3, '#F4EFE6', 6, .03), 0, .74, -.62)); [[-.15, -.28], [.15, -.28], [-.15, .3], [.15, .3]].forEach(([x, z]) => g.add(K.at(K.box(.11, .4, .11, C.ink, 0), x, .2, z))); [-1, 1].forEach((s) => { const h = K.cone(.06, .34, '#7A6A55', 6, .03); h.position.set(s * .1, 1.28, -.42); h.rotation.x = .6; g.add(h); const e = K.box(.2, .08, .1, '#D9CDBB', .02); e.position.set(s * .24, 1.06, -.42); g.add(e); }); const b = K.bake(g); b.scale.setScalar(.82); return K.group(b); };
    const carM = (col) => { const g = new T.Group(), dk = '#' + new T.Color(col).multiplyScalar(.7).getHexString(), b = (w, h, d, c, x, y, z, l) => g.add(K.at(K.box(w, h, d, c, l), x, y, z)); b(2.1, .5, 4.5, dk, 0, .72, 0); b(2.06, .5, 1.25, col, 0, 1.15, -1.62); b(1.7, .1, 1, C.cream, 0, 1.44, -1.62, .03); b(2.1, .5, .16, col, 0, 1.2, .34); [-1, 1].forEach((s) => { b(.14, .52, 1.75, col, s * .98, 1.2, -.38); b(.14, .46, 1.95, col, s * .98, 1.16, 1.3); b(.12, .12, .1, C.yel, s * .72, 1.1, -2.28, .03); b(.3, .16, .06, C.red, s * .78, 1.02, 2.27, .03); }); b(2.1, .46, .14, col, 0, 1.16, 2.2); b(1.96, .7, .07, '#BFE4F2', 0, 1.72, -1, .05); b(1.7, .1, 1.7, P.wood, 0, 1, 1.28, 0);
      const sw = K.part(new T.TorusGeometry(.24, .05, 6, 14), new T.TorusGeometry(.24, .08, 6, 14), C.ink); sw.position.set(-.48, 1.55, -.72); sw.rotation.x = -.5; g.add(sw); const m = K.bake(g), wh = [[-1, -1.45], [1, -1.45], [-1, 1.35], [1, 1.35]].map(([x, z]) => { const w = K.cyl(.52, .52, .4, '#3A3230', 14, .06), h = K.cyl(.24, .24, .44, C.cream, 10, .02), a = K.group(w, h); a.rotation.z = Math.PI / 2; const s = K.bake(K.group(a)), p = K.group(s); p.position.set(x * 1.06, .52, z); p.spin = s; return p; }); const q = K.group(m, ...wh); q.wh = wh; return q; };
    const cars = o.cars.map((c) => { const root = add(new T.Group()), tilt = new T.Group(), m = X ? X.car(c.col) : carM(c.col); root.add(tilt); tilt.add(m); const H = c.ids.map((p) => { const h = K.hero(p.av); h.scale.setScalar(.74); tilt.add(h); return h; });
      const cargo = [...Array(LOAD)].map((_, i) => { const g = piece(R.cargo); g.position.set(R.cargo === 1 ? 0 : (i % 2 ? .42 : -.42), R.cargo === 1 ? 1.28 : 1.32, R.cargo === 1 ? .56 + i * .31 : .64 + (i >> 1) * .64); g.userData.p = g.position.clone(); tilt.add(g); return g; }), goat = R.cargo === 2 ? goatM() : null; if (goat) tilt.add(goat);
      const nm = c.ids.filter((p) => p.name || p.me).map((p) => p.me ? 'أنت' : p.name).join(' و'), l = nm && !c.me ? add(K.label(nm, { h: .85, top: true, bg: c.col })) : null, dot = document.createElement('i'); dot.style.setProperty('--c', c.col); if (c.me) dot.className = 'me'; bar.append(dot); return { c, root, tilt, m, H, cargo, goat, l, dot, b: LOAD, was: null, y: -1, ry: 0, tx: 0, sq: 0, dust: 0, air: 0 }; });
    // شريط المسافة: شكل الطعوس الثلاثة
    bar.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 100 10" preserveAspectRatio="none">${R.D.map((d) => `<path d="M${100 - d.y0 / R.L * 100} 10L${100 - d.top / R.L * 100} 1L${100 - d.end / R.L * 100} 10z" fill="#EBB062"/>`).join('')}</svg>`);
    const bits = []; const spill = (q, n) => { for (let i = 0; i < n; i++) { const g = piece(R.cargo); add(g); g.position.set(q.root.position.x + (Math.random() - .5), q.root.position.y + 1.8, q.root.position.z + 1.6); bits.push({ g, v: [(Math.random() - .5) * 7, 5 + Math.random() * 3, -q.v * .55 + 2 + Math.random() * 2], t: 3.2, r: [Math.random() * 8, Math.random() * 6] }); } };
    const pop = (x, y, z, html, cls = '', ms = 1500) => { const e = document.createElement('div'); e.className = 'say ' + cls; const [l, t] = S.toScreen(x, y, z), m = cls.includes('mini') ? 18 : 28; e.style.left = cl(l, m, 100 - m) + '%'; e.style.top = cl(t, 24, 82) + '%'; e.style.animationDuration = ms + 'ms'; e.innerHTML = html; pops.append(e); setTimeout(() => e.remove(), ms); };
    let live = true, chipK = '', loadK = -1, eye = null; const V1 = new T.Vector3(), V2 = new T.Vector3();
    S.loop((ts, dt) => {
      if (!live) return; const t = o.now(), L0 = o.st(t, dt); let lead = null;
      L0.forEach((s, i) => { const q = cars[i], h = R.H(s.y), up = s.z - h, sl = R.slope(s.y), air = up > .12; q.v = s.v; if (!lead || s.y > lead.y) lead = Object.assign(lead || {}, s);
        q.root.position.set(s.x, s.z, -s.y); const yaw = cl(-s.u / Math.max(4, Math.abs(s.v)) * .8, -.5, .5); q.ry += (yaw - q.ry) * Math.min(1, dt * 10); const tx = air ? cl(s.w * .06, -.35, .35) : Math.atan(sl); q.tx += (tx - q.tx) * Math.min(1, dt * (air ? 4 : 14)); q.root.rotation.set(0, q.ry, 0); q.tilt.rotation.set(q.tx, 0, cl(s.u * .018, -.16, .16)); q.sq = Math.max(0, q.sq - dt * 3); q.tilt.position.y = still ? 0 : -Math.sin(q.sq * 9) * q.sq * .16 + (Math.abs(s.v) > 1 && !air ? Math.abs(Math.sin(ts * 15 + i)) * .03 : 0);
        q.m.wh.forEach((w, k) => { w.spin.rotation.x -= s.v * dt * 1.9; w.rotation.y = k < 2 ? cl(-s.i * .5, -.5, .5) : 0; w.position.y = .52 - (air ? .16 : 0); });
        // الراكبان: السائق يسار والداعس يمين، وعند التبديل ينطّان
        const hop = s.hop === undefined ? 1 : s.hop, shock = air || q.sq > .3, done = !!s.end; q.H.forEach((g, k) => { const seat = (n) => (k === n ? -.48 : .48), a = seat(0), b = seat(1), x = s.q ? a + (b - a) * hop : a, dr = (s.q ? (hop > .5 ? 1 : 0) : 0) === k; g.position.set(x, .98 + (s.q && hop < 1 && hop > 0 ? Math.sin(hop * Math.PI) * (k ? 1.7 : .9) : 0), -.3); const face = done || t < START - 700 || (s.q && hop < 1) || (shock && !dr); g.fy = (g.fy === undefined ? 0 : g.fy) + ((face ? 0 : Math.PI + (k ? .16 : -.16)) - (g.fy || 0)) * Math.min(1, dt * 9); g.rotation.y = g.fy; g.anim(done ? 'cheer' : shock || (s.q && hop < 1) ? 'fall' : 'idle').mood(done ? 'happy' : shock ? 'shock' : face ? 'happy' : 'idle'); g.tick(ts); if (!shock && !done && !(s.q && hop < 1) && dr) { g.arm.rotation.set(-1.4, 0, .15); } if (X && !done) X.ride(g, s, dr, air); });
        if (s.b < q.b) { if (q.was !== null) { spill(q, q.b - s.b); o.say('drop', { car: q, n: q.b - s.b, me: q.c.me }); } q.b = s.b; } q.was = 1; q.cargo.forEach((g, n) => { g.visible = n < s.b; if (g.visible) { const p = g.userData.p, j = still ? 0 : air ? .22 + (n % 3) * .1 : Math.abs(Math.sin(ts * 13 + n * 2)) * Math.min(.05, Math.abs(s.v) * .006); g.position.y = p.y + j; g.position.x = p.x - s.u * .012; } });
        if (q.goat) { const gx = R.goat(t) * .52; q.gx = (q.gx === undefined ? gx : q.gx + (gx - q.gx) * Math.min(1, dt * 6)); q.goat.position.set(q.gx, (s.b > 1 ? 1.58 : 1.05) + (air && !still ? .6 : 0), 1.1); q.goat.rotation.y = Math.sin(t / 700 + i) * .5; }
        if (air && !q.air) { q.air = 1; if (up > .2) o.say('air', { me: q.c.me }); } else if (!air && q.air) { q.air = 0; q.sq = 1; S.puff(s.x, s.z + .3, -s.y, ['#F9DDA6', '#EDB267', '#FFF1D0'], 9, 3.6); o.say('land', { me: q.c.me }); }
        q.dust += Math.abs(s.v) * dt * (s.g > .5 ? 1.2 : .6); if (q.dust > (cars.length > 3 ? 4 : 2.6) && !air) { q.dust = 0; S.puff(s.x + (Math.random() - .5) * 1.6, s.z + .2, -s.y + 2.4, ['#F9DDA6', '#F1C681'], 2, 1.7); }
        if (q.l) { const e = S.cam.position.distanceTo(q.root.position), k = cl(e / 17, .5, 1.5); q.l.visible = e < 74; const w = q.l.userData.w || (q.l.userData.w = q.l.scale.clone()); q.l.scale.set(w.x * k, w.y * k, 1); q.l.position.set(s.x, s.z + 3.1 + k * .3, -s.y); } q.dot.style.left = 100 - cl(s.y / R.L, 0, 1) * 100 + '%'; });
      for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t -= dt; if (b.t <= 0) { S.scene.remove(b.g); bits.splice(i, 1); continue; } b.v[1] -= 15 * dt; const p = b.g.position; p.x += b.v[0] * dt; p.y += b.v[1] * dt; p.z += b.v[2] * dt; const gy = side(p.x, -p.z) + .28; if (p.y < gy) { p.y = gy; if (b.v[1] < -1) b.v[1] *= -.35; else b.v[1] = 0; b.v[0] *= .8; b.v[2] *= .8; b.r = [b.r[0] * .8, b.r[1] * .8]; } b.g.rotation.x += b.r[0] * dt; b.g.rotation.z += b.r[1] * dt; if (b.t < .4) b.g.scale.setScalar(Math.max(.01, b.t / .4)); }
      // الكاميرا خلف سيارتي، والشاشة الكبيرة تتبع المتقدم
      const f = o.focus >= 0 ? L0[o.focus] : lead || L0[0]; if (f) { const wide = o.focus < 0 ? 1.35 : 1, gz = f.z * .45 + R.H(f.y) * .55, pre = t < START && !o.demo ? cl((START - t) / 1500, 0, 1) : 0, cy = f.y - 10.6 * wide + (f.end ? Math.min(2.2, (t - f.end) / 700) : 0); V1.set(f.x * .62 + pre * 5, Math.max(gz + 6.9 * wide, R.H(cy) + 4.6) - pre * 2.6, -cy - pre * 1.5); V2.set(f.x * .74, gz * .55 + R.H(f.y + 9) * .45 + 1.2, -(f.y + 6.5)); if (pre) V2.lerp(V1.clone().set(f.x, gz + 1.6, -f.y), pre); if (!eye) eye = { p: V1.clone(), l: V2.clone() }; const e = 1 - Math.exp(-dt * 7); if (eye.p.distanceTo(V1) > 25) { eye.p.copy(V1); eye.l.copy(V2); } eye.p.lerp(V1, e); eye.l.lerp(V2, e); eye.p.z = V1.z; eye.l.z = V2.z; S.cam.position.copy(eye.p); S.cam.lookAt(eye.l); S.cam.updateMatrixWorld(); far.position.set(f.x * .5, 0, -f.y - 96); if (X) X.tick(ts, f); gate.visible = R.L - f.y < 88; S.sun.position.set(f.x - 11, f.z + 24, -f.y + 5); S.sun.target.position.set(f.x, f.z, -f.y - 4); S.sun.target.updateMatrixWorld(); }
      const m = o.focus >= 0 ? L0[o.focus] : null; if (m && m.b !== loadK) { const first = loadK < 0; loadK = m.b; loadE.innerHTML = [...Array(LOAD)].map((_, i) => `<i class="${i < m.b ? '' : 'no'}"></i>`).join(''); loadE.setAttribute('aria-label', `باقي ${m.b} من ${LOAD}`); if (!first) { loadE.classList.remove('hit'); void loadE.offsetWidth; loadE.classList.add('hit'); } }
      const c = o.chip(t, m || lead); if (c[0] + c[1] !== chipK) { chipK = c[0] + c[1]; chip.hidden = !c[0]; chip.textContent = c[0]; chip.className = 'du-chip new ' + (c[1] || ''); }
    });
    S.look([0, 8, 10], [0, 1, -8]);
    return { S, F, cars, pop, ped, over(k, html, cls, ms) { const q = cars[k]; if (q) pop(q.root.position.x, q.root.position.y + 3.4, q.root.position.z, html, cls, ms); }, stop() { if (!live) return; live = false; S.stop(); } };
  }
  const sounds = (ev, x) => { const v = x && x.me ? 1 : .35; if (ev === 'air') Snd.play('cloth', v * .8, .9); if (ev === 'land') Snd.play('thud', v * .8, .9); if (ev === 'drop') { Snd.play('lid', v, .9); Snd.play('tap1', v * .8, .8); } };

  /* ---------- اللعب ---------- */
  const plays = (c) => !!c.me && Core.actOf(c.s).includes(c.me);
  let cur = null, eng = null, gen = 0;
  function engine(c) {
    const s = c.s, now = () => c.now() - s.t0, C = courseOf(s), p0 = know(s, c.p), TT = teams(s, p0), act = (i) => (c.a && c.a[i]) || {}, on = (i) => !!(i && c.p[i] && !c.p[i].b && c.p[i].on), n = TT.length + ghostsFor(s), X = spots(n), E = { C, TT, now, act, pad: null, g: 0, dead: false, evs: [] };
    const cars = TT.map((T, k) => ({ T, k, B: null, S: null, m: [mind(Math.random), mind(Math.random)], sent: 0, q: 0, end: null })); let gSent = -1, gQ = -1, last = 0;
    E.mine = TT.findIndex((T) => T.ids.includes(c.me)); const role = (t) => { const T = TT[E.mine]; return !T ? '' : steerer(T, half(t)) === c.me ? 'steer' : 'pedal'; }; E.role = role;
    const start = (k) => X[ghostsFor(s) ? k + 1 : k], spawn = (k) => body(start(k), 0), wire = (B, q) => ({ c: 1, q, t: Math.round(B.t), x: r2(B.x), y: r2(B.y), v: r2(B.v), u: r2(B.u), g: r2(B.g), z: r2(B.z), w: r2(B.w), b: B.b, i: r2(B.i) });
    function tick(dt = 0) {
      const t = now(), q = half(t), open = t < TIME && c.s.ph === 'play'; last = performance.now(); // بعد الوقت لا نكتب مواضع
      cars.forEach((k) => {
        const T = k.T, st = steerer(T, q), pd = pedal(T, q), e = fin(c.a, T); if (e && !k.end) { k.end = e; } const fresh = q === 1 && t < SWAP + 900, wr = st || pd, host = fresh ? null : on(st) ? st : on(pd) ? pd : c.boss() ? c.me : 'boss', mineH = host === c.me && !k.end;
        if (k.last && open) { if (c.live(k.last.id, k.last.v)) k.last = null; } // آخر حال قبل تسليم الدركسون
        if (mineH) {
          if (!k.B) { const m = car(c.a, T); k.B = m ? body(0, m.t, m) : spawn(k.k); }
          const B = k.B, go = t >= START, i = st === c.me && !E.dead ? (E.pad ? E.pad.x : 0) : st !== c.me && on(st) ? 0 : go ? thinkI(B, C, t, k.m[0]) : 0, pm = act(pd).m, g = pd === c.me ? E.g : on(pd) ? (pm && pm.c === 0 && pm.q === q ? pm.g : 0) : go ? thinkG(B, C, t, k.m[1]) : 0;
          step(B, C, t, { i, g }, cars.filter((o) => o !== k && o.S && !o.end).map((o) => o.S), NIL); const n0 = performance.now(); if (open && n0 - k.sent > 135 && t > START - 300 && !B.end && c.live(wr, wire(B, q))) k.sent = n0;
          if (B.end && !k.told) { k.told = 1; k.end = { t: Math.round(B.end), b: B.b }; T.ids.forEach((id) => { if (id) (id === c.me ? c.submit('s/9', k.end) : c.put(id, 's/9', k.end)); }); }
        } else if (k.B) { if (!k.end) k.last = { id: steerer(T, k.q) || pedal(T, k.q), v: wire(k.B, k.q) }; k.B = null; }
        k.q = q;
        // ما يُعرض: حالي إن كنت أحسبها، وإلا توقّع من آخر رسالة بدعستي أنا إن كنت الداعس
        let v = k.B; if (!v) { const m = car(c.a, T); v = m ? body(0, m.t, m) : spawn(k.k); if (m && !k.end) { const cap = Math.min(t, m.t + 900); step(v, C, cap, { i: m.i, g: pd === c.me && m.q === q ? E.g : m.g }, [], NIL); } }
        if (k.end) { if (!k.S || k.S.y < C.L - 3) k.S = Object.assign({}, v, { y: C.L - 1 }); const o = k.S, d = (t - k.end.t) / 1000; o.b = k.end.b; o.end = k.end.t; o.v = d < 1.7 ? 8 : 0; o.y = Math.min(C.L + 13, o.y + o.v * dt); if (d > 4) o.y = C.L + 13; o.x += (X[ghostsFor(s) ? k.k + 1 : k.k] - o.x) * Math.min(1, dt * 2.5); o.z = C.H(o.y); o.u = o.w = o.i = 0; }
        else if (!k.S || k.B) k.S = Object.assign(k.S || {}, { x: v.x, y: v.y, z: v.z, v: v.v, u: v.u, w: v.w, g: v.g, b: v.b, i: v.i, end: 0 });
        else { const f = 1 - Math.exp(-dt * 12), o = k.S; if (Math.abs(v.y - o.y) > 12) Object.assign(o, v); o.y += o.v * dt; ['x', 'y', 'z'].forEach((a) => { o[a] += (v[a] - o[a]) * f; }); ['v', 'u', 'w', 'g', 'i'].forEach((a) => { o[a] = v[a]; }); o.z = Math.max(o.z, C.H(o.y)); o.b = Math.min(o.b === undefined ? LOAD : o.b, v.b); o.end = 0; }
        k.S.q = q; k.S.hop = q ? cl((t - SWAP - 250) / 900, 0, 1) : 0;
      });
      // دعستي (وجوال بلا رسم ثلاثي الأبعاد يلعب مكانه الآلي، فلا توقف سيارة خويه)
      if (E.dead && E.mine >= 0 && role(t) === 'pedal') E.g = t >= START ? thinkG(cars[E.mine].S, C, t, cars[E.mine].m[1]) : 0;
      if (open && E.mine >= 0 && role(t) === 'pedal' && !(q === 1 && t < SWAP + HOP - 250) && t > START - 400 && !cars[E.mine].end && (gSent !== E.g || gQ !== q)) { const g = E.g; if (c.live(c.me, { c: 0, q, t: Math.round(t), g })) { gSent = g; gQ = q; } }
      E.final(t);
    }
    let told = !!(c.me && act(c.me).f); const res = (k) => { const e = k.end, y = k.S ? k.S.y : 0, b = k.S && k.S.b !== undefined ? k.S.b : LOAD; return e ? { o: 1, n: 100, t: Math.min(99999, Math.round(cost(e))), d: LOAD - e.b } : { o: 0, n: Math.round(cl(y / C.L, 0, 1) * 100), t: 99999, d: LOAD - b }; };
    E.final = (t, force) => { if (told || E.mine < 0) return; const k = cars[E.mine]; if (k.end || force) { told = true; c.submit('f', res(k)); } }; E.res = (i) => { const k = cars.find((q) => q.T.ids.includes(i)); return k ? { f: res(k), end: k.end } : null; };
    const gh = [...Array(ghostsFor(s))].map((_, i) => ghost(s, i)); E.cars = cars; E.tick = tick; E.gh = gh;
    E.states = (t) => cars.map((k) => k.S).concat(gh.map((g) => { const o = g.at(t); if (g.end && t > g.end) { o.end = g.end; o.y = Math.min(C.L + 13, C.L + (t - g.end) * .008); o.z = C.H(o.y); o.v = 0; } o.q = half(t); o.hop = o.q ? cl((t - SWAP - 250) / 900, 0, 1) : 0; return o; }));
    const iv = setInterval(() => { if (performance.now() - last > 200) tick(Math.min(.3, (performance.now() - last) / 1000)); }, 110); E.off = () => clearInterval(iv); tick(0); return E;
  }
  const UI = {
    get cur() { return cur; }, get eng() { return eng; }, L,
    stop() { gen++; if (cur) cur.stop(); cur = null; if (eng) { eng.off(); if (eng.pad && eng.pad.stop) eng.pad.stop(); if (eng.un) eng.un(); } eng = null; },
    html: (c) => `<div id="fld"><div class="field"></div></div>${plays(c) ? '<div class="under du"><span id="dur"></span><b id="duw"></b></div>' : c.tv ? '' : '<p class="c">تفرّج عليهم، ودورك الجولة الجاية</p>'}`,
    play(c, el) {
      UI.stop(); const my = ++gen, E = eng = engine(c), box = el.querySelector('#fld'), now = E.now, me = E.mine >= 0 ? E.TT[E.mine] : null, nm = (i) => (i === c.me ? 'أنت' : i ? c.nm(i) : 'آلي'), mate = me ? me.ids.find((i) => i !== c.me) : null;
      c.onTimeout(() => { E.tick(0); E.final(now(), true); });
      const dead = () => { E.dead = true; if (my === gen && box.isConnected) box.innerHTML = '<div class="field" style="display:grid;place-items:center;padding:24px;cursor:default"><h2 class="c">جوالك ما يدعم هالجولة، وخويك يكمل عنك</h2></div>'; };
      const open = (K) => {
        if (my !== gen || !box.isConnected) return; const r = Core.rng(c.s.seed + c.s.k + 'av'), rav = () => Math.floor(r() * 16).toString(36) + Math.floor(r() * 8), t0 = now(); let said = -1, roleK = '', warned = false;
        cur = view(box, K, { C: E.C, now, focus: E.mine, cars: E.TT.map((T, k) => ({ k, me: k === E.mine, col: COL[k % 5], ids: T.ids.map((i) => (i && c.p[i] ? { id: i, av: c.p[i].av, name: c.p[i].n, me: i === c.me } : { av: rav() })) })).concat(E.gh.map((_, i) => ({ k: 9 + i, col: COL[(E.TT.length + i) % 5], ids: [{ av: rav(), name: i ? 'المستعجل' : 'الهادي' }, { av: rav() }] }))),
          st(t, dt) { E.tick(dt); frame(t); return E.states(t); },
          chip(t, m) { if (t < START - 900) return ['', '']; if (t < START) return ['استعدوا...', '']; if (t < START + 900) return ['انطلقوا!', '']; if (t >= SWAP && t < SWAP + HOP) return ['بدّلوا الأماكن!', 'hot']; if (!m || E.mine < 0) return ['', '']; if (m.end) return ['وصلتوا!', '']; const d = E.C.D.find((q) => m.y > q.y0 - 14 && m.y < q.top); if (d) return d.top - m.y < 9 ? ['هدّ عند الراس!', m.v > 6.4 ? 'hot' : ''] : ['دوس، قدّامك طعس!', '']; return Math.abs(m.x - E.C.cx(m.y)) > ROAD + .5 ? ['ارجع للدرب!', 'hot'] : ['', '']; },
          say(ev, x) { sounds(ev, x); if (ev === 'drop' && x.me) { buzz([50, 30, 50]); cur.over(E.mine, x.n === 1 ? pick(['طاحت وحدة!', 'الحمولة!']) : x.n === 2 ? 'طاحت ثنتين!' : 'طاحت كومة!', 'red', 1500); cur.S.shake(.3); } } });
        const F = cur.F, ped = cur.ped, card = (h, q) => { const e = document.createElement('div'); e.className = 'du-card'; e.innerHTML = `<h3>${h}</h3><div>${[0, 1].map((k) => { const i = k ? pedal(me, q) : steerer(me, q); return `<p class="${i === c.me ? 'me' : ''}">${i && c.p[i] ? Cast.svg(c.p[i].av, i === c.me ? 'happy' : 'wink', false) : Cast.svg('35', 'idle', false)}<span>${nm(i)}</span>${k ? PEDAL : WHEEL}<small>${k ? 'على الدعسة' : 'على الدركسون'}</small></p>`; }).join('')}</div>`; F.append(e); return e; };
        if (me) {
          E.pad = Live.pad(F); let id = null; const set = (v) => { if (E.g === v) return; E.g = v; ped.classList.toggle('dn', !!v); if (v && now() > START) buzz(10); };
          const dn = (e) => { if (E.role(now()) !== 'pedal') return; id = e.pointerId; set(1); }, upp = (e) => { if (e.pointerId === id) { id = null; set(0); } }, kd = (e) => { if (/Space|ArrowUp|KeyW/.test(e.code) && !(e.target && /INPUT|BUTTON/.test(e.target.tagName))) { e.preventDefault(); if (E.role(now()) === 'pedal') set(1); } }, ku = (e) => { if (/Space|ArrowUp|KeyW/.test(e.code)) set(0); };
          F.addEventListener('pointerdown', dn); F.addEventListener('pointerup', upp); F.addEventListener('pointercancel', upp); addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', () => set(0), { once: true }); E.un = () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); };
          if (t0 < START - 900) { const e = card(mate ? `أنت و${c.nm(mate)}` : 'معك آلي', 0); setTimeout(() => e.remove(), START - 350 - t0); } else if (t0 < START - 400) roleK = '';
        } else if (t0 < START - 900) { const e = document.createElement('div'); e.className = 'intro'; e.innerHTML = '<b>نفود حائل</b><span>كل اثنين في ونيت</span>'; F.append(e); setTimeout(() => e.remove(), START - t0); }
        const dur = el.querySelector('#dur'), duw = el.querySelector('#duw');
        function frame(t) {
          if (!me) return; const ro = E.role(t), sw = t >= SWAP && t < SWAP + HOP, end = E.cars[E.mine].end;
          if (sw && said !== 1) { said = 1; if (t < SWAP + 900) { const e = card('بدّلوا!', 1); setTimeout(() => e.remove(), SWAP + HOP - 100 - t); Snd.play('tape', 1, 1.1); buzz([40, 60, 40]); } set0(); }
          if (!warned && t > SWAP - 3000 && t < SWAP && !end) { warned = true; cur.over(E.mine, 'التبديل بعد 3', 'mini gold', 1600); Snd.play('tap2', .8); }
          const k = ro + !!end + sw; if (k !== roleK) { roleK = k; const pd = ro === 'pedal'; ped.hidden = !pd || !!end || sw; const st = F.querySelector('.stick'); if (st) st.style.visibility = pd ? 'hidden' : ''; if (dur) dur.textContent = end ? 'وصّلتوا الحمولة!' : pd ? 'اضغط تمشي، وارفع تهدّي' : 'اسحب يمين ويسار ولفّ'; if (duw) duw.textContent = end ? '' : pd ? 'أنت على الدعسة' : 'أنت على الدركسون'; if (duw) duw.hidden = !!end; if (end && t - end.t < 1500) { Snd.play('win'); buzz(40); cur.over(E.mine, end.b === LOAD ? 'كاملة ما نقصت!' : 'وصلتوا!', 'gold', 2300); } }
        }
        const set0 = () => { E.g = 0; ped.classList.remove('dn'); };
      };
      if (!W3.ok()) return dead(); Sets.open('duo').then(open).catch((e) => { console.warn('[khabsa] 3d', e && e.message); dead(); });
    },
    update() {},
    bot(c, id, m, late) { const E = eng; if (!E || m.f) return; const r = E.res(id); if (r && (r.end || late)) { m.f = 1; c.put(id, 'f', r.f); } },
    show(c) {
      const R = c.s.res, TT = teams(c.s, know(c.s, c.p)), of = (i) => TT.find((T) => T.ids.includes(i)), o = R.ord.split(',').filter((i) => c.p[i]), top = o[0], mine = c.me && of(c.me), first = of(top) === mine && mine, last = TT.length > 1 ? of(o[o.length - 1]) : null, h = Core.rng(c.s.k + 'v')(), pk = (a) => a[Math.floor(h * a.length)], gh = [...Array(ghostsFor(c.s))].map((_, i) => ghost(c.s, i));
      const e1 = mine && fin(c.a, mine), beat = gh.filter((g) => g.end && (!e1 || cost({ t: g.end, b: g.b }) < cost(e1))).length, t = first ? (!e1 ? (c.s.duel ? 'أقرب واحد للوصول!' : 'الوقت سبقكم!') : beat ? 'وصلتوا، بس سبقوكم' : pk(['ثنائي ما ينغلب!', 'أحسن موصّلين في النفود!', 'يد وحدة!'])) : mine && of(c.me) === last ? pk(['تفاهموا أول!', 'النفود يسلّم عليكم', 'من اللي قال دوس؟']) : `${of(top).ids.filter((i) => i && c.p[i]).map((i) => c.nm(i)).join(' و')} أول الواصلين!`;
      const sub = (i) => { const T = of(i), e = T && fin(c.a, T), w = T && T.ids.find((j) => j && j !== i), m = T && car(c.a, T), d = LOAD - (e ? e.b : m ? m.b : LOAD), lost = d ? `، طاح ${d === 1 ? 'واحد' : d === 2 ? 'اثنين' : d}` : e ? '، كاملة' : ''; return `${w && c.p[w] ? `مع ${c.nm(w)}` : 'مع آلي'}: ${e ? `${((e.t - START) / 1000).toFixed(1)} ث${lost}` : 'ما لحقوا يوصلون'}`; };
      return `<h1>${t}</h1><div class="res" style="--n:${o.length}">${o.map((i, n) => { const L1 = of(i) === last; return `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - n) * .2}s;border-inline-start:9px solid ${COL[of(i).k % 5]}"><div class="${L1 ? 'boxed' : R.ord.startsWith(i) ? 'fly' : ''}">${Cast.svg(c.p[i].av, of(i) === of(top) ? 'happy' : L1 ? 'dizzy' : 'wink', !L1)}${L1 ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)}<small>${sub(i)}</small></span>${R.done ? `<span class="pt">+${R.gain[i] || 0}</span>` : ''}</div>`; }).join('')}</div>`;
    }
  };

  /* ---------- الشرح: سيارة واحدة على طعس، ثم تبديل ---------- */
  const STEPS = ['واحد يلف وواحد يدوس', 'هدّ عند راس الطعس!', 'وفي النص تبدّلون'];
  function demo(root, av, wait, av2 = '61') {
    UI.stop(); const my = ++gen; root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm"><div class="field"></div></div>`;
    const st = (i) => { const h = root.querySelector('#dt'); if (!h) return; h.textContent = STEPS[i]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= i)); }, V = { stop() { UI.stop(); } };
    wait(2900, () => st(1)); wait(6100, () => st(2)); if (av2[1] === av[1]) av2 = av2[0] + (+av2[1] + 3) % 8;
    if (!W3.ok()) { const f = root.querySelector('.field'); f.style.cssText = 'display:grid;place-items:center;cursor:default'; f.innerHTML = `<div style="width:55%">${Cast.svg(av, 'happy')}</div>`; return V; }
    const C = course('demo3'), d = C.D[0], B = body(0, START); B.y = d.top - 27; B.v = 9.5; B.x = C.cx(B.y); B.z = C.H(B.y); const t0 = performance.now(), now = () => performance.now() - t0, m = mind(Core.rng('d')); m.sk = .95; C.D.forEach((q) => { m.top[q.top] = -.4; }); let t9 = START, pd = null, sw = false;
    Sets.open('duo', root).then((K) => {
      if (my !== gen || !root.isConnected) return; const tag = (html, x) => { const e = document.createElement('div'); e.className = 'say mini'; e.style.cssText = `left:${x}%;top:80%;animation:none;display:flex;gap:6px;align-items:center;transition:left .5s steps(6)`; e.innerHTML = html; return e; };
      cur = view(root.querySelector('#fld'), K, { demo: true, C, now: () => START + now(), focus: 0, cars: [{ k: 0, me: true, col: COL[0], ids: [{ av, me: true }, { av: av2, name: 'خويك' }] }], chip: () => ['', ''], say(ev, x) { if (now() < 8800) sounds(ev, x); },
        st() { const t = now(), g = thinkG(B, C, B.t, m); t9 = START + Math.min(t, 6100); step(B, C, t9, { i: thinkI(B, C, B.t, m), g }, [], NIL); if (pd) pd.classList.toggle('dn', !!g); if (!sw && t > 6300) { sw = true; Snd.play('tape', 1, 1.1); a.style.left = '72%'; b.style.left = '28%'; } return [{ x: B.x, y: B.y, z: B.z, v: t > 6100 ? 0 : B.v, u: B.u, w: B.w, g: B.g, b: B.b, i: B.i, end: 0, q: t > 6300 ? 1 : 0, hop: cl((t - 6500) / 900, 0, 1) }]; } });
      const a = tag(`${WHEEL.replace('<svg', '<svg width="26"')}أنت`, 28), b = tag(`${PEDAL.replace('<svg', '<svg width="26"')}خويك`, 72); pd = b; const s = document.createElement('style'); s.textContent = '.say.dn{background:#F0A33C}'; cur.F.append(s, a, b); const cd = cur.F.querySelector('.du-top'); if (cd) cd.hidden = true; cur.F.querySelector('.du-top').style.display = 'none';
    }).catch((e) => console.warn('[khabsa] 3d', e && e.message));
    return V;
  }

  Core.reg({
    id: 'duo', name: 'دوس وأنا ألف', time: TIME, ui: UI, demo, rank, STEPS, L,
    vs: { tip: 'كل سيارة فيها اثنين من فريق واحد. الأسرع والأقل تكسيرًا يكسّب فريقه', unit: 'مشوار', score: (s, a) => { const C = courseOf(s), v = [0, 0], n = [0, 0]; teams(s, pOf(s, a)).forEach((T) => { const e = fin(a, T), m = car(a, T); v[T.t] += e ? 100 + 100 * Math.max(0, 1 - cost(e) / TIME) : m ? Math.min(99, m.y / C.L * 100) : 0; n[T.t]++; }); return v.map((x, t) => Math.round(n[t] ? x / n[t] : 0)); } },
    done: (x) => !!(x && x.f), badge: (x) => (x && x.f && x.f.d ? `\u2066−${x.f.d}\u2069` : ''),
    RULES: ['كل اثنين في سيارة: واحد على الدركسون وواحد على الدعسة، وفي النص تتبادلون', 'الطعس يبي سرعة في الطلعة وهداوة عند الراس، وإلا طارت الحمولة', 'الرمل الناعم برّا الدرب يبطّئكم، والصخور تطيّح الحمولة', 'الأسرع يفوز، وكل قطعة طاحت بثلاث ثوانٍ، والاثنان بنفس المركز. ومن ما له خوي معه آلي']
  });
  return L;
});
