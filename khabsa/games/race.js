/* =========================================================
   خبصة | سباق العقبات
   ممشى فوق نهر الحديقة في الرياض وقت الغروب. الشخصية تركض وحدها: السحب يمينًا ويسارًا يوجّهها، والنقرة قفزة.
   المضمار والعقبات دالة صافية من البذرة ووقت الجولة، فكل جهاز يرى المطرقة نفسها في المكان نفسه.
   كل جهاز يحكم على شخصيته، والقائد يحرك الآليين بالدوال نفسها. لا أحد يطلع: من ينضرب يتدحرج، ومن يطيح في النهر يرجع لآخر علم.
     m = { x, y المسافة, t, j وقت بداية القفزة, s الحال 0 ركض 1 تدحرج 2 سقوط, k بداية الحال, c آخر علم }
     f = { o وصل, n النسبة 0..100, t زمن الوصول, d الباقي ×10 }
   y المسافة إلى الأمام، وفي المشهد z = −y.
   ========================================================= */
(() => {
  'use strict';
  const START = 3200, TIME = 45000, V = 7.2, LAT = 9.5, JT = 640, JH = 1.55, W = 3.45, HW = 4; // السرعة، الجانبية، زمن القفزة وارتفاعها، حد الحركة، نصف عرض الممشى
  const SL = 20, S0 = 9, NS = 8, L = S0 + NS * SL + 2, TUM = 720, FALL = 800, IMM = 950, LAG = 220;
  const DX = [-2.85, -.95, .95, 2.85], TAU = Math.PI * 2;
  const r2 = (v) => Math.round(v * 100) / 100, pick = (a) => a[Math.random() * a.length | 0], cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const buzz = (n) => { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };
  const NTH = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'], sec = (ms) => (ms / 1000).toFixed(1);

  /* ---------- المضمار: دالة صافية من البذرة ---------- */
  const memo = {};
  function course(seed) {
    if (memo[seed]) return memo[seed]; const r = Core.rng(seed + 'race'), O = [], sg = () => (r() < .5 ? -1 : 1), ph = () => r() * TAU, add = (o) => O.push(o);
    const kinds = {
      wall(y) { let was = -1; [5.5, 11.5, 17.5].forEach((q) => { let d = Math.floor(r() * 3); if (d >= was && was >= 0) d++; was = d; add({ k: 'wall', y: y + q, d }); }); },
      ham(y) { let p = ph(); [5.5, 11, 16.5].forEach((q, i) => { add({ k: 'ham', y: y + q, w: 2.25 + i * .25 + r() * .2, p }); p += 1.6 + r() * 2; }); },
      brl(y) { add({ k: 'brl', y0: y + 1, y1: y + 18.5, P: 1150, v: 5.4, s: Math.floor(r() * 1e6) }); },
      plank(y) { add({ k: 'gap', y0: y + 4, y1: y + 9, w: 1.75, a: 1.9, om: 1.15, p: ph() }); add({ k: 'gap', y0: y + 13, y1: y + 18, w: 1.55, a: 2.2, om: 1.4, p: ph() }); },
      bar(y) { const s = sg(); add({ k: 'bar', y: y + 6, w: 1.5 * s, p: ph() }); add({ k: 'bar', y: y + 14.5, w: -1.8 * s, p: ph() }); },
      belt(y) { const s = sg(); add({ k: 'belt', y0: y + 2.5, y1: y + 9, vx: 3 * s, vy: 0 }); add({ k: 'belt', y0: y + 11.5, y1: y + 18, vx: -3.2 * s, vy: 0 }); [[4.6, -s * .8], [7.8, s * 2.6], [7.8, -s * 2.5], [13.4, s * .7], [16.6, -s * 2.7], [16.6, s * 2.4]].forEach(([q, x]) => add({ k: 'crt', y: y + q, x, w: .85, d: .6 })); },
      hop(y) { [4.5, 10, 15.5].forEach((q, i) => add({ k: 'gap', y0: y + q, y1: y + q + 2 + i * .25, w: 0 })); },
      mix(y) { add({ k: 'ham', y: y + 4.5, w: 2.7, p: ph() }); add({ k: 'gap', y0: y + 8.5, y1: y + 10.8, w: 0 }); add({ k: 'bar', y: y + 15.5, w: 1.9 * sg(), p: ph() }); }
    };
    const mid = Core.shuffle(['ham', 'brl', 'plank', 'bar', 'belt', 'hop'], r), i = mid.indexOf('hop'); if (i > 3) [mid[i], mid[1]] = [mid[1], mid[i]];
    const order = ['wall', ...mid, 'mix']; order.forEach((k, n) => kinds[k](S0 + n * SL));
    const by = Array.from({ length: NS + 2 }, () => []); O.forEach((o, n) => { o.i = n; const a = o.y0 === undefined ? o.y - 2 : o.y0 - 1, b = o.y1 === undefined ? o.y + 2 : o.y1 + 1; for (let q = Math.max(0, Math.floor((a - S0) / SL) + 1); q <= Math.floor((b - S0) / SL) + 1; q++) if (by[q]) by[q].push(o); });
    return (memo[seed] = { O, order, near: (y) => by[cl(Math.floor((y - S0) / SL) + 1, 0, NS + 1)], cp: (y) => Math.max(0, Math.min(NS, Math.floor((y - S0) / SL) + 1)) });
  }
  const cpY = (c) => (c ? S0 + (c - 1) * SL + .4 : 3);
  const courseOf = (s) => course(s.seed + s.k);
  // مواضع العقبات عند الوقت t (مث من بداية الجولة)
  const hamA = (o, t) => .8 * Math.sin(o.w * t / 1000 + o.p), hamX = (o, t) => Math.sin(hamA(o, t)) * 4.2, barA = (o, t) => o.w * t / 1000 + o.p, plkX = (o, t) => o.a * Math.sin(o.om * t / 1000 + o.p);
  const lane = {}; const barrels = (o, t) => { const out = [], life = (o.y1 - o.y0) / o.v * 1000, n = Math.floor(t / o.P); for (let j = n; j >= 0 && t - j * o.P < life; j--) { const k = o.s + ':' + j, x = lane[k] === undefined ? (lane[k] = [-2.4, 0, 2.4, -1.2, 1.2][Math.floor(Core.rng(k)() * 5)]) : lane[k]; out.push({ j, x, y: o.y1 - o.v * (t - j * o.P) / 1000, u: t - j * o.P }); } return out; };

  /* ---------- الشخصية ---------- */
  const spawn = (s, id) => { const l = Core.actOf(s), i = Math.max(0, Core.shuffle(l, Core.rng(s.seed + s.k + 'sp')).indexOf(id)), n = Math.min(4, l.length), q = i % 4; return [(q - (Math.min(n, l.length - (i - q)) - 1) / 2) * 1.75, 3.6 - (i >> 2) * (l.length > 8 ? 1.5 : 2.2)]; };
  const body = (x, y, t, m) => ({ x, y, vx: 0, vy: 0, kx: 0, ky: 0, t, h: 0, j: 0, s: 0, k: 0, su: 0, c: (m && m.c) || 0, imm: 0, hits: 0, out: null });
  /* inp = { tx الهدف الجانبي, j وقت طلب القفزة, slow, sp }. ev(نوع, عقبة): jump land ham brl bar wall door splash back */
  function step(B, C, now, inp, near, ev, q = 16) {
    if (B.out) return; if (now - B.t > 1300) B.t = now - 16; // رجع من انقطاع: كان واقفًا
    while (B.t < now) {
      const a = B.t, b = B.t = Math.min(now, a + q), dt = (b - a) / 1000; if (b < START) { B.vy = 0; inp.tx = B.x; inp.j = 0; continue; }
      if (B.s === 2) { if (b >= B.su) { B.s = 0; B.y = cpY(B.c); B.x = inp.tx = cl(B.x, -1.8, 1.8); B.h = B.j = 0; B.vy = B.vx = B.kx = B.ky = 0; B.imm = b + IMM; ev('back'); } continue; }
      if (B.s === 1 && b >= B.su) { B.s = 0; inp.tx = B.x; } const tum = B.s === 1, N = C.near(B.y);
      if (inp.j && b >= inp.j) { if (b - inp.j > 190) inp.j = 0; else if (!tum && !B.j) { B.j = Math.round(b); inp.j = 0; ev('jump'); } }
      const u = B.j ? (b - B.j) / JT : 1; B.h = u < 1 ? 4 * JH * u * (1 - u) : 0; if (B.j && u >= 1) { B.j = 0; ev('land'); }
      const sp = tum ? 0 : V * (inp.sp || 1) * (inp.slow ? .3 : 1); B.vy += (sp - B.vy) * (1 - Math.exp(-dt * 9)); B.vx = tum ? 0 : cl((inp.tx - B.x) * 13, -LAT, LAT);
      let dx = B.vx * dt, slip = 0, y = B.y + (B.vy + B.ky) * dt; const f = Math.exp(-dt * 4.5); B.ky *= f; slip += B.kx * dt; B.kx *= f; const fly = B.h > .05;
      near.forEach((o) => { const ax = B.x - o.x, ay = B.y - o.y, d = Math.hypot(ax, ay); if (d < 1 && Math.abs((o.h || 0) - B.h) < 1) slip += (ax >= 0 ? 1 : -1) * (1 - d) * 3.2 * dt; });
      let over = null;
      for (const o of N) {
        if (o.k === 'belt') { if (!fly && B.y > o.y0 && B.y < o.y1) slip += o.vx * dt; }
        else if (o.k === 'gap') { if (y > o.y0 + .15 && y < o.y1 - .15) { if (o.w && !fly) { const p = plkX(o, b); if (Math.abs(B.x - p) < o.w + .25) { slip += p - plkX(o, a); continue; } } if (!fly) over = o; } }
        else if (o.k === 'crt') { const px = B.x + dx + slip - o.x, py = y - o.y, mx = o.w + .42 - Math.abs(px), my = o.d + .42 - Math.abs(py); if (mx > 0 && my > 0 && B.h < 1.05) { if (my < mx && py < 0) { y -= my; B.vy *= .5; } else if (my < mx) y += my; else slip += Math.sign(px || 1) * mx; } }
      }
      B.x = cl(B.x + dx + slip, -W, W); inp.tx = cl(inp.tx + slip, -W, W);
      if (over) { B.y = y; B.s = 2; B.k = Math.round(b); B.su = b + FALL; B.h = B.j = 0; B.hits++; ev('splash', over); continue; }
      let hit = null, side = 0;
      for (const o of N) {
        if (o.k === 'wall') { if (B.y < o.y && y > o.y - .5) { const e = B.x - DX[o.d], ae = Math.abs(e); if (ae < .85) { if (y >= o.y - .3 && B.dr !== o.i) { B.dr = o.i; ev('door', o); } } else { if (ae < 1.3) { B.x -= Math.sign(e) * .16; inp.tx = B.x; } y = Math.min(y, o.y - .5); if (!tum && ae >= 1.05) hit = o; } } continue; }
        if (b < B.imm || tum || hit) continue;
        if (o.k === 'ham') { const hx = hamX(o, b); if (Math.abs(y - o.y) < 1.05 && Math.abs(B.x - hx) < 1.35) { hit = o; side = Math.cos(o.w * b / 1000 + o.p) * o.w > 0 ? 1 : -1; } }
        else if (o.k === 'bar') { const A = barA(o, b), c = Math.cos(A), s = Math.sin(A), ex = B.x, ey = y - o.y; if (Math.hypot(ex, ey) < .85 || (B.h < .62 && Math.abs(ex * s - ey * c) < .46 && Math.abs(ex * c + ey * s) < 3.85)) { hit = o; side = Math.sign(-s * (ex * c + ey * s) * o.w) || 1; } }
        else if (o.k === 'brl' && y > o.y0 && y < o.y1 + 1) { if (B.h < .8) for (const p of barrels(o, b)) if (Math.abs(p.y - y) < .85 && Math.abs(p.x - B.x) < 1.35 && p.u > 260) { hit = o; side = B.x >= p.x ? 1 : -1; } }
      }
      B.y = Math.max(.6, y);
      if (hit) { const wl = hit.k === 'wall'; B.s = 1; B.k = Math.round(b); B.su = b + (wl ? TUM * .75 : TUM); B.imm = b + TUM + IMM; B.vy = 0; B.ky = wl ? -7 : -11; B.kx = side * 5; B.h = B.j = 0; B.hits++; ev(hit.k, hit); }
      else { const c = C.cp(B.y); if (c > B.c && !fly) { B.c = c; ev('cp', c); } if (B.y >= L) { B.out = { o: 1, n: 100, t: cl(Math.round(b - START), 0, 99999), d: 0 }; return; } }
    }
  }
  const wire = (B) => ({ x: r2(B.x), y: r2(B.y), t: Math.round(B.t), j: B.j, s: B.s, k: B.k, c: B.c });
  const send = (c, id, B) => { const sg = B.s + '|' + B.j + '|' + B.c, w = B.w || (B.w = { x: B.x, y: B.y, s: sg, t: 0 }); if ((Math.abs(B.x - w.x) + Math.abs(B.y - w.y) < .06 && sg === w.s) || (sg === w.s && B.t - w.t < 165)) return; if (c.live(id, wire(B))) B.w = { x: B.x, y: B.y, s: sg, t: B.t }; };
  const short = (B, now) => ({ o: 0, n: cl(Math.floor(B.y / L * 100), 0, 99), t: cl(Math.round(now - START), 0, 99999), d: cl(Math.round((L - B.y) * 10), 0, 9999) });
  const from = (c, id, now) => { const x = (c.a && c.a[id]) || {}, m = x.m, s = spawn(c.s, id), B = m ? body(m.x, m.y, now, m) : body(s[0], s[1], now); B.out = x.f || null; if (m) B.imm = now + IMM; if (m && m.s === 2) { B.y = cpY(B.c); } return B; };

  /* ---------- عقل الآلي: يجرّب خيارات قصيرة إلى الأمام ويختار أسلمها، بعين تخطئ قليلًا ---------- */
  function think(B, C, t, o = {}) {
    const near = [], e = o.err || 0; let best = null, bs = -1e9; const XS = o.xs || [-2.9, -1.5, 0, 1.5, 2.9]; const door = C.near(B.y + 1.5).concat(C.near(B.y + 8)).find((q) => q.k === 'wall' && q.y > B.y && q.y - B.y < 9), pl = C.near(B.y + 2).find((q) => q.k === 'gap' && q.w && q.y1 > B.y + .3 && q.y0 - B.y < 5), xs = [B.x, ...XS]; if (door) xs.push(DX[door.d]); if (pl) { const eta = cl((pl.y0 - B.y) / V * 1000, 0, 900); xs.push(cl(plkX(pl, t + e + eta + 120), -W, W), cl(plkX(pl, t + e + 60), -W, W)); }
    for (const tx of xs) for (const jd of [-1, 0, 230]) for (const slow of [0, 1]) { if (slow && jd >= 0) continue;
      const q = Object.assign({}, B, { t: t + e, k: 0, hits: 0, w: null }); if (q.su) q.su += e; if (q.j) q.j += e; q.imm = Math.min(q.imm + e, q.t + 500); let bad = 0, hx = 0; const inp = { tx, j: jd < 0 ? 0 : q.t + jd + 1, slow, sp: o.sp }, y0 = q.y;
      for (let k = 0; k < 9 && !bad; k++) step(q, C, q.t + 140, inp, near, (v) => { if (v === 'ham' || v === 'brl' || v === 'bar' || v === 'wall' || v === 'splash') { bad = 9 - k; } }, 28);
      hx = (q.y - y0) * 1 - bad * 2 - (bad ? 6 : 0) - Math.abs(tx - B.x) * .12 - (jd >= 0 ? .5 : 0) - slow * .3 - Math.abs(q.x) * .03; if (door && !bad) hx -= Math.abs(q.x - DX[door.d]) * .5; if (hx > bs) { bs = hx; best = { tx, jd, slow, bad }; } }
    return best;
  }

  /* ---------- الترتيب: من وصل بالوقت، ثم الباقون بالمسافة ---------- */
  function rank(s, a) {
    const l = Core.actOf(s), v = {}; l.forEach((i) => { const x = (a && a[i]) || {}, f = x.f, y = x.m ? x.m.y : 0; v[i] = f ? [f.o, f.o ? -f.t : -f.d, f.n] : [0, -Math.round((L - y) * 10), cl(Math.floor(y / L * 100), 0, 99)]; });
    const cmp = (p, q) => v[q][0] - v[p][0] || v[q][1] - v[p][1], ord = l.slice().sort((p, q) => cmp(p, q) || (p < q ? -1 : 1)), place = {}, ok = {}, n = {};
    ord.forEach((i, k) => { place[i] = k && !cmp(ord[k - 1], i) ? place[ord[k - 1]] : k; n[i] = v[i][2]; ok[i] = v[i][0] || place[i] === 0 ? 1 : 0; }); return { ord, place, ok, n };
  }

  /* ---------- المشهد ---------- */
  const CSS = `<style>#fld .field{container-type:inline-size;background:#F7C99B}.rc-chip{position:absolute;top:6px;left:50%;width:max-content;transform:translateX(-50%) rotate(-1deg);background:#FFF6E3;color:#2B2118;border:3px solid #2B2118;padding:0 16px 5px;pointer-events:none;z-index:2;white-space:nowrap;font:400 27px/1.2 Lalezar,Tahoma,sans-serif;font-size:clamp(23px,7.6cqw,62px)}
.rc-chip.one{background:#F7C94B}.rc-chip.go{background:#A9E68C}.rc-chip.new{animation:rcc .28s steps(5)}@keyframes rcc{0%{transform:translateX(-50%) scale(1.3) rotate(4deg)}}
.rc-bar{position:absolute;left:8px;top:15%;bottom:7%;width:14px;border:3px solid #2B2118;background:repeating-linear-gradient(0deg,#FFF6E3 0 14px,#EAD9B5 14px 28px);pointer-events:none;z-index:2}.rc-bar::before{content:"";position:absolute;left:-5px;right:-5px;top:-13px;height:11px;border:2.5px solid #2B2118;background:repeating-conic-gradient(#2B2118 0 25%,#FFF6E3 0 50%) 0 0/8px 8px}
.rc-bar div{position:absolute;left:50%;bottom:0;width:clamp(24px,8.4cqw,60px);aspect-ratio:1;margin:0 0 -11px;transform:translateX(-38%);transition:bottom .25s linear}.rc-bar .me{width:clamp(29px,9.6cqw,70px);z-index:9;background:#F7C94B;border:2.5px solid #2B2118}
.under.rc{font-size:15px}.under.rc b{font-weight:700;white-space:nowrap}body.tv .under.rc{font-size:22px}</style>`;

  /* view(host, K, { C, now(), actors(t, dt) → [{id, me, name, av, x, y, vx, vy, h, s, k, out, off}], focus(L) → لاعب الكاميرا, chip(t, L) → [نص, صنف], say, demo, len }) */
  function view(host, K, o) {
    host.innerHTML = `${CSS}<div class="field"><div class="layer"></div><div class="rc-chip" role="status"></div><div class="rc-bar"></div><div class="pops"></div></div>`;
    const F = host.querySelector('.field'), { T, C, at, box, cyl } = K, E = Land(K), P = E.P, Q = o.C, still = K.still, S = K.stage(F.querySelector('.layer'), { theme: E.themes.riyadh, ground: false, fov: 50, reach: 17 }), chip = F.querySelector('.rc-chip'), pops = F.querySelector('.pops'), strip = F.querySelector('.rc-bar'), add = (x) => { S.add(x); return x; }, gm = K.mat('#fff').gradientMap;
    S.scene.fog.near = 34; S.scene.fog.far = 96; S.scene.fog.color.set('#F9CFA3'); S.scene.background.set('#F9CFA3');
    /* النهر والحديقة: مسطحات تمشي مع الكاميرا */
    const wave = K.canvasTex(256, 256, (x) => { x.fillStyle = '#3F9FCB'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#58B4DA'; x.fillRect(0, 30, 256, 90); x.fillRect(0, 170, 256, 40); x.lineCap = 'round'; x.lineWidth = 7; [[20, 40, 60, '#FFE3BE'], [140, 80, 70, '#D8F2FC'], [40, 140, 50, '#D8F2FC'], [170, 190, 56, '#FFE3BE'], [80, 226, 60, '#D8F2FC']].forEach(([a, b, l, c]) => { x.strokeStyle = c; x.beginPath(); x.moveTo(a, b); x.lineTo(a + l, b); x.stroke(); }); }); wave.wrapS = wave.wrapT = T.RepeatWrapping; wave.repeat.set(5, 26);
    const sea = new T.Mesh(new T.PlaneGeometry(26, 140), new T.MeshBasicMaterial({ map: wave })); sea.rotation.x = -Math.PI / 2; sea.position.y = -1.9; add(sea);
    const lawns = [-1, 1].map((s) => { const m = new T.Mesh(new T.PlaneGeometry(60, 160), K.mat('#8DBB62')); m.rotation.x = -Math.PI / 2; m.position.set(s * 40.5, -1.2, 0); add(m); return m; });
    /* الثابت: قطع بطول 20، كل قطعة تُدمج وحدها حتى تُرسم القريبة فقط */
    const Z = (y) => -y, gaps = Q.O.filter((q) => q.k === 'gap').sort((a, b) => a.y0 - b.y0), END = L + 16, deck = [], folds = []; { let a = -9; gaps.forEach((g) => { deck.push([a, g.y0]); a = g.y1; }); deck.push([a, END]); }
    const rr = Core.rng('riyadh'), tint = ['#F3DDB4', '#EBCF9F'], band = [C.red, C.yel, '#57B8A8', C.blue, '#B07BE0', '#F08A3C', '#6FBF52', C.red];
    for (let q = -1; q <= NS; q++) { const a = q < 0 ? -9 : S0 + q * SL, b = q < 0 ? S0 : q === NS ? END : a + SL, g = new T.Group(), put = (x, px, py, y, ry) => { g.add(at(x, px, py, Z(y), ry)); return x; }; if (a >= END) break;
      deck.forEach(([m, n]) => { const u = Math.max(a, m), v = Math.min(b, n); if (v - u < .05) return; const w = v - u, y = (u + v) / 2; put(box(HW * 2, .7, w, tint[1], .0), 0, -.36, y); const cut0 = u === m, cut1 = v === n; if (cut0) put(box(HW * 2 + .1, .74, .1, C.ink, 0), 0, -.38, u); if (cut1) put(box(HW * 2 + .1, .74, .1, C.ink, 0), 0, -.38, v);
        for (let k = Math.ceil(u / 2.5) * 2.5; k < v - .05; k += 2.5) { const e = Math.min(v, k + 1.25); if (e - k > .1) put(box(HW * 2 - .5, .02, e - k, tint[0], 0), 0, .0, (k + e) / 2); }
        [-1, 1].forEach((s) => { put(box(.34, .34, w - .02, band[(q + 8) % 8]), s * (HW + .1), .06, y); }); });
      [-1, 1].forEach((s) => { for (let y = a + 3; y < b - 1; y += 9) { put(cyl(.09, .11, 3.1, '#5B5566', 8, .05), s * (HW + .75), .2, y); put(K.ball(.32, '#FFE08A', .06), s * (HW + .75), 1.95, y); }
        put(box(1.4, .9, b - a + .02, '#C9A77A', .05), s * 12.6, -1.5, (a + b) / 2); for (let y = a + 2 + rr() * 3; y < b; y += 7.5 + rr() * 4) { const x = s * (13.6 + rr() * 2.4); if (rr() < .68) put(E.palm(3.6 + rr() * 1.6, rr() < .5), x, -1.2, y); else put(K.tree(1 + rr() * .4), x + s, -1.2, y); }
        const h = 5 + rr() * 6, w = 4.5 + rr() * 2, x = s * (24 + rr() * 4), y = a + 9, c = ['#9A86A8', '#7E90B4', '#B58C93'][Math.floor(rr() * 3)]; put(box(w, h, 6, c), x, h / 2 - 1.2, y); for (let i = 0; i < Math.floor(h / 1.6); i++) for (let j = -1; j <= 1; j++) if (rr() < .8) { put(box(w * .2, .7, .05, '#FFE3A0', 0), x + j * w * .29, .2 + i * 1.6, y - 3.05); g.children[g.children.length - 1].position.z = Z(y) + 3.05; put(box(.05, .7, 1.1, '#FFE3A0', 0), x - s * (w / 2 + .03), .2 + i * 1.6, y + j * 1.8); } });
      // علم العودة: خط مربعات وعلمان
      if (q >= 0 && q < NS) for (let i = 0; i < 16; i++) put(box(.5, .02, .4, i % 2 ? C.ink : C.cream, 0), -3.75 + i * .5, .03, a - .2), put(box(.5, .02, .4, i % 2 ? C.cream : C.ink, 0), -3.75 + i * .5, .03, a + .2);
      Q.O.forEach((d) => { const y = d.y === undefined ? d.y0 : d.y; if (y < a || y >= b) return; const sv = g, tall = d.k === 'ham' || d.k === 'brl' || d.k === 'wall', put = (x, px, py, yy, ry) => { (tall ? pg : sv).add(at(x, px, py, tall ? Z(yy) - Z(pz) : Z(yy), ry)); return x; }, pz = d.k === 'brl' ? d.y1 + .6 : y, pg = new T.Group();
        if (d.k === 'ham') { [-1, 1].forEach((s) => { put(box(.42, 6.2, .42, C.kraft), s * (HW + .55), 3, y); put(box(.6, .5, .6, C.red), s * (HW + .55), .2, y); }); put(box(HW * 2 + 1.9, .55, .6, C.kraft), 0, 6, y); put(box(1.6, .5, .64, C.tape, .02), 0, 6, y); }
        if (d.k === 'bar') { put(cyl(.75, .85, .3, '#6A7D92', 18), 0, .15, y); }
        if (d.k === 'crt') put(K.crate(d.w * 2, 1.15, d.d * 2, C.red), d.x, 0, y);
        if (d.k === 'brl') { const yy = d.y1 + .6; [-1, 1].forEach((s) => put(box(.6, 4.4, 1.6, C.kraft), s * (HW + .3), 2.2, yy)); put(box(HW * 2 + 1.2, 1.5, 1.8, C.light), 0, 4.7, yy); [-2.4, 0, 2.4].forEach((x) => put(cyl(.8, .8, .08, P.hole, 18, .06), x, 4.65, yy - .95).rotation.x = Math.PI / 2); }
        if (d.k === 'wall') { DX.forEach((x, i) => { if (i === d.d) return; put(box(1.72, 1.2, .8, i % 2 ? C.kraft : C.light), x, .6, y); put(box(1.72, 1.2, .8, i % 2 ? C.light : C.kraft), x, 1.88, y); [.6, 1.88].forEach((h) => { put(box(1.74, .3, .82, C.tape, 0), x, h, y); }); }); put(box(HW * 2 + .5, .3, .95, C.red), 0, 2.7, y); }
        if (d.k === 'gap' && !d.w) [d.y0 - .22, d.y1 + .22].forEach((v) => { for (let i = 0; i < 8; i++) put(box(.55, .02, .3, i % 2 ? C.red : C.cream, 0), -3.5 + i, .04, v); });
        if (tall) { const w = K.group(K.bake(pg)); w.position.z = Z(pz); add(w); folds.push({ d, y: pz, g: w }); } });
      if (q === NS) { [-1, 1].forEach((s) => { put(K.crate(1.7, 1.7, 1.7, C.yel), s * (HW + .5), 0, L); put(K.crate(1.5, 1.6, 1.5, C.red), s * (HW + .5), 1.75, L); put(K.crate(1.3, 1.5, 1.3, C.yel), s * (HW + .5), 3.4, L); }); put(box(HW * 2 + 2.6, 1.5, 1.2, C.yel), 0, 5.6, L); for (let i = 0; i < 16; i++) [0, 1].forEach((k) => put(box(.5, .02, .5, (i + k) % 2 ? C.ink : C.cream, 0), -3.75 + i * .5, .03, L - .25 + k * .5)); [[-3, 2.4], [3, 2.4], [-1.6, 1.3], [1.6, 1.3]].forEach(([x, h], i) => put(K.crate(1.6, h, 1.6, i % 2 ? C.red : C.tape), x, 0, L + 13)); }
      add(K.bake(g)); }
    const signT = (txt, w, h, bg) => K.decal(w, h, (x, a, b) => { x.fillStyle = bg; x.fillRect(0, 0, a, b); x.fillStyle = C.ink; x.font = `400 ${b * .86}px Lalezar,Tahoma,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(txt, a / 2, b * .56); });
    { const b = signT('النهاية', 5, 1.3, C.yel); b.position.set(0, 5.6, Z(L) + .64); add(b); }
    const sky = K.bake(E.skyline()); sky.scale.setScalar(1.35); add(sky); const sunB = new T.Mesh(new T.CircleGeometry(6.5, 40), new T.MeshBasicMaterial({ color: '#FFE9B8', fog: false })); add(sunB); const flags = [1, 2, 3, 4, 5, 6, 7].map((c) => { const g = [-1, 1].map((s) => { const f = K.flag(band[c % 8], 2.3); f.scale.setScalar(.8); f.position.set(s * (HW + .1), .2, Z(S0 + c * SL)); if (s > 0) f.cloth.rotation.y = Math.PI; add(f); return f; }); return { c: c + 1, g, up: 0 }; });
    /* المتحرك */
    const paper = K.canvasTex(160, 200, (x) => { x.fillStyle = '#FFF6E3'; x.fillRect(0, 0, 160, 200); x.strokeStyle = '#59C24A'; x.lineWidth = 14; x.setLineDash([22, 13]); x.strokeRect(12, 12, 136, 176); x.setLineDash([]); x.lineWidth = 20; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(50, 118); x.lineTo(80, 86); x.lineTo(110, 118); x.moveTo(50, 150); x.lineTo(80, 118); x.lineTo(110, 150); x.stroke(); });
    const belt = (s) => { const t = K.canvasTex(128, 128, (x) => { x.fillStyle = '#5F6B7C'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#F7C94B'; x.lineWidth = 17; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(s > 0 ? 46 : 82, 30); x.lineTo(s > 0 ? 82 : 46, 64); x.lineTo(s > 0 ? 46 : 82, 98); x.stroke(); }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; }, BT = { 1: null, '-1': null };
    const D = Q.O.map((d) => { // كائن لكل عقبة متحركة
      const y = d.y === undefined ? (d.y0 + d.y1) / 2 : d.y; let g = null, up = null;
      if (d.k === 'ham') { const h = new T.Group(), hd = cyl(.85, .85, 2.1, C.kraft, 20); hd.rotation.z = Math.PI / 2; h.add(at(box(.34, 3.6, .34, P.wood), 0, -2, 0), at(hd, 0, -4.2, 0)); hd.rotation.z = Math.PI / 2; [-1, 1].forEach((s) => { const c = cyl(.93, .93, .5, C.red, 20); h.add(at(c, s * 1, -4.2, 0)); c.rotation.z = Math.PI / 2; }); g = K.bake(h); const f = new T.Mesh(new T.PlaneGeometry(1.15, .86), new T.MeshBasicMaterial({ map: K.faceTex('sly'), transparent: true, depthWrite: false })); f.position.set(0, -4.15, .9); g.add(f); g.position.set(0, 5.7, Z(y)); up = (t) => { g.rotation.z = hamA(d, t); }; }
      if (d.k === 'bar') { const h = new T.Group(); h.add(at(cyl(.42, .5, 1.5, C.yel, 16), 0, .75, 0), at(K.ball(.42, C.red), 0, 1.6, 0)); for (let i = 0; i < 8; i++) { const m = box(.94, .42, .42, i % 2 ? C.cream : C.red); h.add(at(m, -3.3 + i * .943, .5, 0)); } g = K.bake(h); g.position.set(0, .1, Z(y)); up = (t) => { g.rotation.y = barA(d, t); }; }
      if (d.k === 'gap' && d.w) { const n = d.y1 - d.y0, h = K.group(at(box(d.w * 2, .4, n - .1, C.kraft), 0, -.2, 0)); for (let i = -2; i <= 2; i++) h.add(at(box(d.w * 2, .02, .1, C.dark, 0), 0, .01, i * n / 5)); [-1, 1].forEach((s) => h.add(at(box(.22, .06, n - .1, C.yel, .03), s * (d.w - .15), .03, 0))); h.add(at(box(1, .5, 1, C.dark), 0, -.7, 0)); g = K.bake(h); g.position.z = Z(y); up = (t) => { g.position.x = plkX(d, t); }; }
      if (d.k === 'brl') { const one = K.group(E.barrel('#C8843F')); one.children[0].position.y = -.48; one.children[0].scale.set(1.5, 1.9, 1.5); one.children[0].position.y = -.9; const b0 = K.bake(one); g = new T.Group(); const L2 = [0, 1, 2, 3].map(() => { const h = new T.Group(), b = b0.clone(); b.rotation.z = Math.PI / 2; h.add(b); g.add(h); return h; }); up = (t) => { const l = barrels(d, t); L2.forEach((h, i) => { const p = l[i]; h.visible = !!p; if (p) { const f = Math.min(1, p.u / 420), yy = .62 + (1 - f * f) * 3.4; h.position.set(p.x, yy, Z(p.y)); h.rotation.x = p.u * .0085; } }); }; }
      if (d.k === 'belt') { const s = Math.sign(d.vx), tx = BT[s] || (BT[s] = belt(s)), m = new T.Mesh(new T.PlaneGeometry(HW * 2 - .3, d.y1 - d.y0), new T.MeshToonMaterial({ map: tx, gradientMap: gm })); tx.repeat.set(5, 4); m.rotation.x = -Math.PI / 2; m.position.set(0, .05, Z(y)); m.receiveShadow = true; g = m; up = (t) => { tx.offset.x = -((d.vx * t / 1000 / ((HW * 2 - .3) / 5)) % 1); }; }
      if (d.k === 'wall') { const m = new T.Mesh(new T.PlaneGeometry(1.8, 2.45), new T.MeshBasicMaterial({ map: paper, side: T.DoubleSide })); m.position.set(DX[d.d], 1.24, Z(y) + .1); g = m; up = (t) => { m.visible = !d.open || t < d.open; if (!still) m.rotation.y = Math.sin(t / 130) * .06; }; }
      if (g) add(g); return { d, y, g, up }; });
    Q.O.forEach((d) => { d.open = 0; });
    const rg = (a, b, c, y) => { const m = new T.Mesh(new T.RingGeometry(a, b, 28), new T.MeshBasicMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; }, mark = K.group(rg(.7, .9, '#fff', .08), rg(.6, 1, C.ink, .06)), arrow = K.cone(.28, .46, C.red, 4, .08); arrow.rotation.x = Math.PI; S.add(mark, arrow);
    const rings = [...Array(5)].map(() => { const m = new T.Mesh(new T.RingGeometry(.72, 1, 24), new T.MeshBasicMaterial({ color: '#F2FBFF', transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.userData.u = 9; add(m); return m; }); let rn = 0;

    const H = {}, face = {}, SC = .95; let live = true, chipK = '', n0 = o.now(), cy = null, cx = 0, barT = 0, fin = 0;
    const pop = (x, y, html, cls = '', ms = 1400, h = 2.4) => { const e = document.createElement('div'); e.className = 'say ' + cls; const [l, t] = S.toScreen(x, h, Z(y)), m = cls.includes('mini') ? 16 : 28; e.style.left = cl(l, m, 100 - m) + '%'; e.style.top = cl(t, 20, 86) + '%'; e.innerHTML = html; pops.append(e); setTimeout(() => e.remove(), ms); };
    const mk = (a) => { const g = K.hero(a.av), q = new T.Group(); q.add(g); q.scale.setScalar(SC); g.position.y = -.95; add(q); return { g, q, nm: a.me || !a.name ? null : add(K.label(a.name, { h: .72, top: true })), ry: 0, x: a.x, y: a.y, sp: -1 }; };
    let fy = 0; const fold = (y) => cl((y - fy + 1.6) / 1.1, .02, 1); // ما تجاوزناه ينطوي كالكتاب المجسّم حتى لا يحجب
    const burst = (d) => { if (d.open) return; d.open = o.now(); S.puff(DX[d.d], 1.3, Z(d.y), [C.cream, '#59C24A', '#FFFFFF'], 16, 5); };
    S.loop((ts, sdt) => {
      if (!live) return; const t = o.now(), dt = cl((t - n0) / 1000, 0, .4); n0 = t; const q12 = Math.floor(ts * 12) / 12, A = o.actors(t, dt), fo = o.focus(A), wins = A.filter((a) => a.out && a.out.o).sort((a, b) => a.out.t - b.out.t || (a.id < b.id ? -1 : 1));
      // الكاميرا تلحق صاحبها، وفي البداية تنظر إلى الوجوه ثم تلتف
      const ty = fo ? Math.min(fo.y, L + 4) : 3, tx = fo ? cl(fo.x, -W, W) : 0; fy = ty; if (cy === null) { cy = ty; cx = tx * .55; } const k = 1 - Math.exp(-sdt * (Math.abs(ty - cy) > 14 ? 3 : 8)); cy += (ty - cy) * k; cx += (tx * .55 - cx) * k;
      const e0 = still || o.demo ? 1 : cl((t - 900) / 1500, 0, 1), e = e0 * e0 * (3 - 2 * e0), pl = fo && fo.out ? 1 : 0; fin += (pl - fin) * Math.min(1, sdt * 2.5); const mix = (a, b, z) => a + (b - a) * z;
      S.look([cx, mix(4.4, 7.7 - fin * 2.4, e), Z(cy) + mix(7.4, 9.4 - fin * 1.2, e)], [cx * .9, mix(1.7, 1.2 + fin * .4, e), Z(cy) + mix(-3, -8.6 + fin * 6, e)]);
      S.sun.position.set(-9, 20, Z(cy) + 5); S.sun.target.position.set(0, 0, Z(cy) - 6); sea.position.z = Z(cy) - 40; wave.offset.y = (-(cy + 40) / 140 * 26) % 1; wave.offset.x = Math.floor(ts * 8) / 8 * .05; lawns.forEach((m) => { m.position.z = Z(cy) - 40; }); sky.position.set(7.5, -1.6, Z(cy) - 50); sunB.position.set(-10, 9, Z(cy) - 80);
      D.forEach((w) => { if (!w.g) return; const v = w.y > cy - 14 && w.y < cy + 58; w.g.visible = v; if (v) { w.up(t); if (w.d.k === 'ham' || w.d.k === 'wall') { const f = fold(w.y); w.g.scale.y = f; if (w.d.k === 'ham') w.g.position.y = 5.7 * f; else w.g.position.y = 1.24 * f; if (f < .1) w.g.visible = false; } } });
      folds.forEach((w) => { const f = fold(w.y); w.g.visible = f > .05 && w.y < cy + 60; w.g.scale.y = f; });
      flags.forEach((f) => f.g.forEach((g) => { if (Math.abs(S0 + (f.c - 1) * SL - cy) < 50) g.cloth.rotation.x = still ? 0 : Math.sin(q12 * 6 + f.c) * .16; }));
      rings.forEach((m) => { const u = (m.userData.u += sdt); m.visible = u < .7; if (m.visible) { m.scale.setScalar(.8 + u * 3); m.material.opacity = .9 * (1 - u / .7); } });
      let me = null;
      A.forEach((a) => { const h = H[a.id] || (H[a.id] = mk(a)), g = h.g, q = h.q; let x = a.x, y = a.y, hy = a.h || 0, vis = true; q.rotation.set(0, 0, 0);
        if (a.out && a.out.o) { const i = wins.indexOf(a), px = [0, -2.3, 2.3, -1.15, 1.15, 3, -2.6, 0, 2.3, -1.15][i % 10], py = L + 8.4 - Math.floor(i % 10 / 3) * 2.1; h.w = Math.min(1, (h.w || 0) + sdt / .8); if (h.w === sdt / .8) { S.puff(a.x, 2, Z(L), [C.yel, C.red, C.cream, '#6FB1E0'], a.me ? 26 : 12, 6); if (t - START - a.out.t < 1500) o.say('win', a); } x = h.x + (px - h.x) * h.w; y = h.y + (py - h.y) * h.w; if (h.w >= 1) { h.x = px; h.y = py; } g.anim(h.w < 1 ? 'run' : 'cheer').mood('happy'); h.ry += ((h.w < 1 ? Math.PI : 0) - h.ry) * Math.min(1, sdt * 8); hy = 0; }
        else { h.x = x; h.y = y; const run = t >= START && a.s === 0 && (a.vy || 0) > 1, want = t < START - 900 ? 0 : Math.PI - cl((a.vx || 0) * .07, -.6, .6); h.ry += (want - h.ry) * Math.min(1, sdt * 9);
          if (a.s === 1) { const u = cl((a.now - a.k) / TUM, 0, 1); q.rotation.x = u * TAU; hy = Math.sin(u * Math.PI) * 1.1; g.anim('fall').mood('dizzy'); }
          else if (a.s === 2) { const u = cl((a.now - a.k) / FALL, 0, 1); hy = u < .18 ? .25 : -(u - .18) * 9; vis = hy > -3; q.rotation.z = u * 1.2; g.anim('fall').mood('shock'); if (hy < -1.6 && h.sp !== a.k) { h.sp = a.k; S.puff(x, -1.5, Z(y), ['#E8F8FF', '#8AD3F0', '#4DB2E3'], 18, 6); const m = rings[rn++ % 5]; m.position.set(x, -1.8, Z(y)); m.userData.u = 0; } }
          else { g.anim(hy > .1 ? 'cheer' : run ? 'run' : a.off ? 'idle' : 'idle').mood(a.off ? 'sleep' : t < START ? 'sly' : 'happy'); if (hy > .1) q.rotation.x = -.18; }
          if (a.s === 0 && a.blink && !still && Math.floor(t / 90) % 2) vis = false;
          Q.near(y).forEach((d) => { if (d.k === 'wall' && !d.open && y > d.y - .25 && y < d.y + 2.5 && Math.abs(x - DX[d.d]) < 1.2) burst(d); }); }
        q.visible = vis; q.position.set(x, .95 * SC + hy, Z(y)); g.rotation.y = h.ry; if (h.nm) { h.nm.visible = y - cy < 26 && y > cy - 3 && a.s !== 2; h.nm.position.set(x, 2.6 + Math.max(0, hy), Z(y)); if (!h.ns) h.ns = h.nm.scale.clone(); h.nm.scale.copy(h.ns).multiplyScalar(cl(h.nm.position.distanceTo(S.cam.position) / 11, .6, 1.5)); } g.tick(ts); if (a.me) me = { x, y, hy, s: a.s, out: a.out }; });
      Object.keys(H).forEach((i) => { if (!A.some((a) => a.id === i)) { H[i].q.visible = false; if (H[i].nm) H[i].nm.visible = false; } });
      mark.visible = arrow.visible = !!me && me.s !== 2; if (me) { const b = still ? 0 : Math.abs(Math.sin(q12 * 5)) * .2; mark.position.set(me.x, .02, Z(me.y)); arrow.position.set(me.x, 2.6 + b + me.hy, Z(me.y)); }
      const [tx2, kl] = o.chip(t, A); if (tx2 + kl !== chipK) { chipK = tx2 + kl; chip.textContent = tx2; chip.hidden = !tx2; chip.className = 'rc-chip ' + kl; void chip.offsetWidth; chip.classList.add('new'); }
      if (ts - barT > .22) { barT = ts; A.forEach((a) => { const f = face[a.id] || (face[a.id] = (() => { const d = document.createElement('div'); if (a.me) d.className = 'me'; d.innerHTML = Cast.svg(a.av, 'idle', false); strip.append(d); return d; })()); f.style.bottom = cl((a.out && a.out.o ? L : a.y) / (o.len || L), 0, 1) * 100 + '%'; }); }
    });
    return { S, H, pop, F, C: Q, now: o.now, burst, dust(x, y) { S.puff(x, .2, Z(y), ['#F3DDB4', C.cream], 5, 2.2); }, hit(x, y) { S.puff(x, 1.3, Z(y), [C.kraft, C.tape, C.red], 12, 5); S.shake(.35); }, stop() { if (!live) return; live = false; S.stop(); } };
  }

  /* ---------- اللعب ---------- */
  const SAY = { ham: ['طراااخ!', 'مطرقة محترمة!'], brl: ['دحرررج!', 'البرميل يسلّم!'], bar: ['لفّك لف!', 'دوّختك!'], wall: ['مسدود!', 'جدار كرتون!'], splash: ['بلللت!', 'سبّاح ماهر!'], win: ['وصلت الأول!', 'كفووو!'] };
  const SFX = { ham: ['thud', 1, .9], brl: ['thud', .9, 1.2], bar: ['tap2', 1, .7], wall: ['thud', .8, 1.4], splash: ['splash', 1, 1], jump: ['cloth', .7, 1.5], door: ['page', 1, 1.2], cp: ['stick', .7, 1.2], back: ['lid', .8, 1.2] }, sfx = (e, v = 1) => { const s = SFX[e]; if (s) Snd.play(s[0], s[1] * v, s[2]); };
  const plays = (c) => !!c.me && Core.actOf(c.s).includes(c.me);
  const prog = (a) => (a.out && a.out.o ? 1e6 - a.out.t : a.y), order = (A) => A.slice().sort((a, b) => prog(b) - prog(a) || (a.id < b.id ? -1 : 1));
  let cur = null, un = null, gen = 0;
  // تحكم بإصبع واحد: السحب يزيح الشخصية بقدر حركة الإصبع، والنقرة أو السحبة للأعلى قفزة، والنزول بالإصبع تمهّل
  function control(F, inp, now) {
    let id = null, px = 0, sy = 0, t0 = 0, x0 = 0, mv = 0, up = 0, low = 0; const keys = {}, jump = () => { inp.j = now(); };
    const dn = (e) => { if (id !== null || !e.isPrimary) return; id = e.pointerId; px = x0 = e.clientX; sy = low = e.clientY; t0 = performance.now(); mv = up = 0; try { F.setPointerCapture(id); } catch { /* تجاهل */ } };
    const mo = (e) => { if (e.pointerId !== id) return; inp.tx = cl(inp.tx + (e.clientX - px) * 9.6 / F.clientWidth, -W, W); px = e.clientX; mv = Math.max(mv, Math.hypot(e.clientX - x0, e.clientY - sy)); low = Math.max(low, e.clientY); if (!up && low - e.clientY > 32) { up = 1; jump(); low = e.clientY; } else if (up && e.clientY - low > 14) { up = 0; low = e.clientY; } else if (up) low = Math.min(low, e.clientY); inp.slow = e.clientY - sy > 42 ? 1 : 0; };
    const en = (e) => { if (e.pointerId !== id) return; id = null; inp.slow = 0; if (performance.now() - t0 < 230 && mv < 14) jump(); };
    const kd = (e) => { if (e.target && /INPUT|BUTTON/.test(e.target.tagName) && e.code !== 'ArrowUp') return; const k = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowDown: 'd', KeyS: 'd' }[e.code]; if (k) { e.preventDefault(); keys[k] = 1; } else if (/^(Space|ArrowUp|KeyW)$/.test(e.code)) { e.preventDefault(); if (!e.repeat) jump(); } }, ku = (e) => { const k = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowDown: 'd', KeyS: 'd' }[e.code]; if (k) { keys[k] = 0; if (k === 'd') inp.slow = 0; } };
    F.addEventListener('pointerdown', dn); F.addEventListener('pointermove', mo); F.addEventListener('pointerup', en); F.addEventListener('pointercancel', en); F.addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('keydown', kd); addEventListener('keyup', ku);
    return { tick(dt) { const d = (keys.r ? 1 : 0) - (keys.l ? 1 : 0); if (d) inp.tx = cl(inp.tx + d * 8 * dt, -W, W); if (keys.d) inp.slow = 1; }, stop() { removeEventListener('keydown', kd); removeEventListener('keyup', ku); } };
  }
  const HAND = '<svg viewBox="0 0 60 70"><path d="M22 34V11c0-7 11-7 11 0v19l17 5c5 2 7 6 6 11l-4 20H22L7 45c-3-6 4-10 8-6z" fill="#FFF6E3" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>';

  const UI = {
    get cur() { return cur; },
    stop() { gen++; if (cur) cur.stop(); cur = null; if (un) un.stop(); un = null; UI.sync = UI.me = UI.inp = null; },
    html: (c) => `<div id="fld"><div class="field" style="background:#F7C99B"></div></div>${plays(c) ? '<div class="under rc"><span id="rch">اسحب يمين ويسار، وانقر تقفز</span><b id="rcw"></b></div>' : c.tv ? '' : '<p class="c">تفرّج عليهم، ودورك الجولة الجاية</p>'}`,
    play(c, el) {
      const my = ++gen, C = courseOf(c.s), mine = plays(c), box = el.querySelector('#fld'), Tr = Live.track(LAG), now = () => c.now() - c.s.t0, ids = () => Core.actOf(c.s).filter((i) => c.p[i]), act = (i) => (c.a && c.a[i]) || {};
      const sync = () => ids().forEach((i) => { if (i !== c.me) Tr.push(i, act(i).m); }); sync(); UI.sync = sync;
      let B = null, told = false, A = [], wn = '', doneAt = 0; const inp = { tx: 0, j: 0, slow: 0 };
      if (mine) { B = from(c, c.me, now()); inp.tx = B.x; told = !!B.out; UI.me = B; UI.inp = inp; }
      const hint = () => { const h = el.querySelector('#rch'); if (h && B && B.out) h.textContent = B.out.o ? `وصلت في ${sec(B.out.t)} ثانية` : 'خلص الوقت'; };
      const finish = (f) => { B.out = f; if (told) return; told = true; c.submit('f', f); hint(); };
      if (mine) c.onTimeout(() => { if (!told) finish(cur ? short(B, now()) : { o: 0, n: 0, t: 0, d: 9999 }); });
      const dead = () => { const h = el.querySelector('#rch'); if (h) h.textContent = ''; if (my === gen && box.isConnected) box.innerHTML = '<div class="field" style="display:grid;place-items:center;padding:24px;cursor:default;background:#F7C99B"><h2 class="c">جوالك ما يدعم هالجولة، والجاية دورك</h2></div>'; };
      const S0_ = {}, seen = {}, cd = {};
      const ev = (e, d) => { sfx(e); if (!cur) return; if (SAY[e]) { cur.pop(B.x, B.y, e === 'wall' && ++UI.count > 1 ? 'الباب الأخضر!' : pick(SAY[e]), e === 'splash' ? 'blue' : 'red', 1200, 3); buzz(e === 'splash' ? [30, 40, 60] : 45); if (e !== 'splash') cur.hit(B.x, B.y); } if (e === 'jump' || e === 'land') cur.dust(B.x, B.y); if (e === 'door') cur.burst(d); };
      const open = (K) => {
        if (my !== gen || !box.isConnected) return;
        cur = view(box, K, { C, now, say(e, a) { if (e === 'win') { const n = order(A).findIndex((q) => q.id === a.id); Snd.play(a.me && !n ? 'win' : 'stamp', a.me ? 1 : .5); if (a.me) { buzz(40); cur.pop(0, L + 9, n ? `وصلت ${NTH[n]}!` : pick(SAY.win), 'gold', 2200, 5); } else cur.pop(a.x, L, `${c.nm(a.id)} وصل`, 'mini', 1500, 3); } },
          focus(l) { const m = l.find((a) => a.me); if (m && (!m.out || performance.now() - doneAt < 3200)) return m; const r = order(l).filter((a) => !a.out && !a.off); if (r[0]) return cd.id && r.some((a) => a.id === cd.id) && r[0].y - r.find((a) => a.id === cd.id).y < 3 ? r.find((a) => a.id === cd.id) : (cd.id = r[0].id, r[0]); return m || order(l)[0]; },
          chip(t, l) { if (t < START) { const n = Math.ceil((START - t) / 800); return n > 3 ? ['', ''] : [n + '', 'one']; } if (t < START + 900) return ['انطلق!', 'go']; const o = order(l); if (!B) return o[0] ? [o[0].name, 'one'] : ['', '']; const n = o.findIndex((a) => a.me); return n < 0 ? ['', ''] : l.length < 2 ? ['', ''] : [n ? NTH[n] : 'أنت الأول!', n ? '' : 'one']; },
          actors(t, dt) {
            A = ids().map((i) => { const x = act(i), p = c.p[i], m = x.m; if (i === c.me) return { id: i, me: true, av: p.av };
              const q = Tr.at(i) || S0_[i] || (S0_[i] = ((s) => ({ x: s[0], y: s[1], s: 0, k: 0, j: 0 }))(spawn(c.s, i))), s = seen[i] || (seen[i] = { x: q.x, y: q.y, vx: 0, vy: 0 }), jump = Math.abs(q.y - s.y) > 5; if (dt > 0) { s.vx += ((q.x - s.x) / dt - s.vx) * .4; s.vy += ((jump ? 0 : (q.y - s.y) / dt) - s.vy) * .4; } s.x = q.x; s.y = q.y; const tt = t - LAG - 60, j = m && m.j && tt >= m.j ? (tt - m.j) / JT : 1, st = q.s === 1 && tt - q.k > TUM + 150 ? 0 : q.s | 0;
              return { id: i, name: p.n, av: p.av, x: q.x, y: q.y, vx: s.vx, vy: s.vy, h: j < 1 && st === 0 ? 4 * JH * j * (1 - j) : 0, s: st, k: q.k, now: tt, out: x.f && x.f.o ? x.f : null, off: !p.on }; });
            if (B) { if (!B.out) { if (un) un.tick(dt); step(B, C, t, inp, A.filter((a) => !a.me && !a.out && a.s === 0), ev); if (B.out) { doneAt = performance.now(); const f = B.out; finish(f); } else send(c, c.me, B); }
              const a = A.find((q) => q.me); if (a) Object.assign(a, { x: B.x, y: B.y, vx: B.vx, vy: B.vy, h: B.h, s: B.s, k: B.k, now: B.t, blink: B.t < B.imm, out: B.out && B.out.o ? B.out : null });
              const x = `بقي ${Math.max(0, Math.round((L - B.y)))} م`; if (x !== wn && !B.out) { wn = x; const e = el.querySelector('#rcw'); if (e) e.textContent = x; } else if (B.out && wn) { wn = ''; const e = el.querySelector('#rcw'); if (e) e.textContent = ''; } }
            return A; } });
        hint(); UI.count = 0;
        if (B && !B.out) un = control(cur.F, inp, now);
        if (now() < 1500) { const e = document.createElement('div'); e.className = 'intro'; e.innerHTML = '<b>ممشى الرياض</b><span>أول من يوصل النهاية يفوز</span>'; cur.F.append(e); setTimeout(() => e.remove(), 2100); }
        [2400, 1600, 800, 0].forEach((q) => { if (now() < START - q) c.later(START - q, () => { if (my === gen) Snd.play(q ? 'tap1' : 'stamp', .8, q ? 1 : 1.2); }); });
      };
      if (!W3.ok()) return dead(); W3.load().then(open).catch((e) => { console.warn('[khabsa] 3d', e && e.message); dead(); });
    },
    update() { if (UI.sync) UI.sync(); },
    bot(c, id, m, late) {
      if (m.f) return; const t = c.now() - c.s.t0, C = m.C || (m.C = courseOf(c.s)), act = (i) => (c.a && c.a[i]) || {}, fin = (f) => { m.f = 1; c.put(id, 'f', f); }; if (t <= 0) return;
      if (!m.B) { m.B = from(c, id, t); m.in = { tx: m.B.x, j: 0, slow: 0, sp: .87 + Math.random() * .1 }; m.go = START + 80 + Math.random() * 420; m.er = 90 + Math.random() * 130; m.sl = 0; } const B = m.B, inp = m.in;
      if (t < m.go) { B.t = t; return; }
      const mind = (t) => {
        const s = C.cp(B.y); if (m.sec !== s) { m.sec = s; m.nap = Math.random() < .6 ? t + 500 + Math.random() * 1500 : 0; m.e = (Math.random() - .5) * 2 * m.er; } // أحيانًا يسرح في القسم الجديد
        if (!(m.nap && t > m.nap && t < m.nap + 750) && B.s === 0 && !B.j && t >= m.sl) { const p = think(B, C, t, { err: m.e, sp: inp.sp }); m.sl = t + (Math.random() < .3 ? 380 : 0); if (p) { inp.tx = cl(p.tx + (Math.random() - .5) * .5, -W, W); inp.slow = p.slow; if (p.jd >= 0) inp.j = t + p.jd + 1 + Math.random() * 40; } }
      };
      const near = Core.actOf(c.s).filter((i) => i !== id && c.p[i] && !act(i).f && act(i).m).map((i) => act(i).m); if (t - B.t > 1300) B.t = t - 200;
      for (let tt = Math.min(t, B.t + 220); ; tt = Math.min(t, tt + 220)) { step(B, C, tt, inp, near, () => {}); if (B.out) break; mind(tt); if (tt >= t) break; }
      if (B.out) return fin(B.out); if (late) return fin(short(B, t)); send(c, id, B);
    },
    show(c) {
      const S = c.s.res, o = S.ord.split(',').filter((i) => c.p[i]), top = o[0], pos = o.indexOf(c.me), h = Core.rng(c.s.k + 'v')(), pk = (a) => a[Math.floor(h * a.length)], f = (i) => (c.a && c.a[i] && c.a[i].f) || null, in_ = (i) => !!(f(i) && f(i).o);
      const t = pos === 0 ? (in_(c.me) ? pk(['أسرع كرتونة بالرياض!', 'كفو يا معلّم!', 'طيّارة مو كرتونة!']) : 'أقربهم للنهاية!') : pos > 0 && !in_(c.me) ? pk(['أفا! ما وصلت', 'المطارق حبّتك', 'النهر يسلّم عليك']) : pos > 0 ? pk(['وصلت، والعبرة بالأول', 'قرّبت منه!']) : `${c.nm(top)} خطفها!`;
      const lose = o.length > 2 ? o[o.length - 1] : null, say = (i) => (in_(i) ? `وصل في ${sec(f(i).t)} ثانية` : `قطع ${S.n[i]}٪ من الطريق`);
      return `<h1>${t}</h1><div class="res" style="--n:${o.length}">${o.map((i, n) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - n) * .28}s"><div class="${i === lose ? 'boxed' : n === 0 ? 'fly' : ''}">${Cast.svg(c.p[i].av, n === 0 ? 'happy' : in_(i) ? 'wink' : 'dizzy', i !== lose)}${i === lose ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)}<small>${say(i)}</small></span>${S.done ? `<span class="pt">+${S.gain[i] || 0}</span>` : ''}</div>`).join('')}</div>`;
    }
  };

  /* ---------- الشرح: لاعب حقيقي على مضمار قصير ---------- */
  const STEPS = ['اسحب يمين ويسار', 'انقر عشان تقفز', 'الأول عند النهاية يفوز!'];
  function demo(root, av, wait, av2) {
    UI.stop(); const my = ++gen; root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm"><div class="field" style="background:#F7C99B"></div></div>`;
    const st = (i) => { const h = root.querySelector('#dt'); if (!h) return; h.textContent = STEPS[i]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= i)); };
    const VV = { stop() { UI.stop(); } }; wait(3300, () => st(1)); wait(5900, () => st(2));
    if (!W3.ok()) { const f = root.querySelector('.field'); f.style.cssText = 'display:grid;place-items:center;padding:18px;cursor:default;background:#F7C99B'; f.innerHTML = `<div style="width:60%">${Cast.svg(av, 'happy')}</div>`; return VV; }
    // نهاية المضمار الحقيقي: جدار، ثم مطرقة، ثم حفرة، ثم خط النهاية
    const b = L - 40, O = [{ k: 'wall', y: b + 7, d: 2 }, { k: 'ham', y: b + 15, w: 2.4, p: -Math.PI / 2 - 2.4 * (START + 2230) / 1000 }, { k: 'gap', y0: b + 22.6, y1: b + 24.8, w: 0 }, { k: 'wall', y: b + 31, d: 1 }]; O.forEach((o, i) => { o.i = i; });
    const C = { O, order: [], near: () => O, cp: (y) => (y > b + 18.4 ? 8 : 7) }, off = START - 700, t0 = performance.now(), now = () => performance.now() - t0 + off, mk = (x, y) => { return body(x, y, off, { c: 7 }); }, B = mk(-1, b), B2 = mk(1.6, b - .6), i1 = { tx: -1, j: 0, slow: 0 }, i2 = { tx: 1.6, j: 0, slow: 0, sp: .97 }; let A = [], tap = 0;
    W3.load().then((K) => {
      if (my !== gen || !root.isConnected) return; const ev = (who) => (e, d) => { sfx(e, who ? .5 : 1); if (!cur) return; if (e === 'door') cur.burst(d); if (e === 'jump' && !who) tap = now(); if (SAY[e]) { cur.hit(who ? B2.x : B.x, who ? B2.y : B.y); cur.pop(who ? B2.x : B.x, who ? B2.y : B.y, SAY[e][0], 'red', 1200, 3); } };
      B.t = B2.t = now();
      cur = view(root.querySelector('#fld'), K, { demo: true, C, now, say(e, a) { if (e === 'win') { Snd.play(a.me ? 'win' : 'stamp', .7); if (a.me) cur.pop(0, L + 4, 'وصلت الأول!', 'gold', 2200, 4); } }, focus: (l) => l[0], chip: (t) => (t < START ? ['استعد!', ''] : B.out ? ['أنت الأول!', 'one'] : prog({ y: B.y }) >= B2.y ? ['أنت الأول!', 'one'] : ['الثاني', '']),
        actors(t) { const go = (q, n, side) => { const y = q.y - b; n.tx = y < 7.6 ? DX[2] : y < 17 ? side : y < 24.8 ? side * .5 : DX[1]; if (y > 17.5 && y < 22.4 && !q.j && q.s === 0 && !n.j) n.j = t + (21.9 - y) / 7.2 * 1000; }; go(B, i1, 1.9); go(B2, i2, -2.3);
          step(B, C, t, i1, [], ev(0)); step(B2, C, t, i2, [], ev(1)); const w = (q, id, me, a) => ({ id, me, name: '', av: a, x: q.x, y: q.y, vx: q.vx, vy: q.vy, h: q.h, s: q.s, k: q.k, now: q.t, blink: q.t < q.imm, out: q.out }); A = [w(B, 'd1', true, av), w(B2, 'd2', false, av2 || '61')];
          const tp = t - tap < 420; hand.style.opacity = tp || (t > START - 500 && t < START + 9000 && !B.out) ? 1 : 0; hand.style.left = 50 + B.x * 7 + '%'; hand.style.top = 80 + (tp && t - tap < 200 ? 3 : 0) + '%'; hand.style.scale = tp && t - tap < 200 ? '.82' : '1'; return A; } });
      const hand = document.createElement('div'); hand.className = 'hand'; hand.style.opacity = 0; hand.style.zIndex = 3; hand.innerHTML = HAND; cur.F.append(hand);
    }).catch((e) => console.warn('[khabsa] 3d', e && e.message));
    return VV;
  }

  Core.reg({
    id: 'race', name: 'سباق العقبات', time: TIME, ui: UI, demo, rank, STEPS,
    done: (x) => !!(x && x.f), badge: (x) => (x && x.f && x.f.o ? '✓' : ''),
    RULES: ['شخصيتك تركض وحدها، اسحب يمين ويسار توجّهها', 'النقرة أو السحبة لفوق قفزة، وانزل بإصبعك تتمهّل', 'المطارق والبراميل ترجّعك شوي، والنهر يرجّعك لآخر علم، وما أحد يطلع', 'الأول من يوصل النهاية أسرع، ومن ما وصل فبالمسافة'],
    T: { course, courseOf, step, think, body, spawn, barrels, hamX, plkX, barA, cpY, short, L, V, START, W, DX, NS, S0, SL } // للاختبار
  });
})();
