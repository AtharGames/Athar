/* =========================================================
   خبصة | سائق الرافعة
   ساحة ميناء: كل لاعب يقود رافعة شوكية، يحمل كرتونة ويوديها موقفه، أو يسرق من مواقف غيره.
   السجل المشترك c.w هو الحكم: كل جهاز يعيد تشغيله (replay) فيصل إلى نفس مكان كل كرتونة.
     {q نوع، id الفاعل، to المعني، b الكرتونة، e نسختها، t الوقت، x, y}
     q=0 حمل (من الأرض أو من موقف to)   q=1 تنزيل في موقف id   q=2 طاحت من to بعد صدمة من id   q=3 القائد ينزّلها عن منقطع
     q=9 ختم الجولة: ما بعده لا يُحسب
   النسخة e تزيد مع كل حدث على الكرتونة، فالحدث المبني على مكان قديم يسقط عند الجميع بالتساوي.
   m موضعي {x, y, a الاتجاه}     f النتيجة
   ========================================================= */
(() => {
  'use strict';
  const TIME = 40000, END = 37500, GOLD = 18500, GO = 900;      // آخر حدث محسوب، ونزول الذهبية، وبداية الحركة
  const HX = 5.4, PADW = 3.3, PADD = 3.2, ZONE = 1.45;          // حد القيادة عرضًا، والموقف، وعمق منطقة التنزيل
  const SP = 7, HEAVY = .87, TURN = 8.5, GRIP = 6, RAD = 1.6;   // السرعة وثقل الحمل، ودوران المقود، والتماسك، وتباعد الرافعات
  const HARD = 4, PICK = 1.12, FORK = 1.15;                     // سرعة الصدمة التي تطيّح، ومسافة الحمل، ومقدمة الشوكة
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = (v) => Math.round(v * 100) / 100, pick = (a) => a[Math.random() * a.length | 0], wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const buzz = (n) => { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };

  /* ---------- الساحة: المواقف حسب عدد اللاعبين، والكراتين متناظرة حتى لا يُظلم أحد ---------- */
  // لكل عدد: مواقف الجانبين (z)، ومواقف جهة البحر (x)، والجهة القريبة (x). حلقة متساوية البعد
  const PADS = { 2: [[0], [], []], 3: [[-2.2], [], [0]], 4: [[-5.6, 5.6], [], []], 5: [[-1.2], [0], [-3.3, 3.3]], 6: [[-3.6, 3.6], [0], [0]], 7: [[-3.4, 2.4], [0], [-2.9, 2.9]], 8: [[-3.2, 3.2], [-2.8, 2.8], [-2.8, 2.8]], 9: [[-5.2, 0, 5.2], [0], [-2.8, 2.8]], 10: [[-5.2, 0, 5.2], [-2.8, 2.8], [-2.8, 2.8]] }, HZS = { 2: 9, 3: 7.8, 4: 9.2, 5: 7.6, 6: 7.8, 7: 7.8, 8: 8.2, 9: 9.6, 10: 9.6 }, COUNT = { 2: 10, 3: 12, 4: 12, 5: 14, 6: 16, 7: 17, 8: 18, 9: 20, 10: 22 };
  function layout(key, ids) {
    const n = cl(ids.length, 2, 10), odd = n % 2 === 1, HZ = HZS[n], [sd, up, dn] = PADS[n], bays = [];
    sd.forEach((z) => bays.push({ x: -HX, z, ox: -1, oz: 0 }, { x: HX, z, ox: 1, oz: 0 })); up.forEach((x) => bays.push({ x, z: -HZ, ox: 0, oz: -1 })); dn.forEach((x) => bays.push({ x, z: HZ, ox: 0, oz: 1 }));
    const L = { n, HX, HZ, up: up.length, dn: dn.length, bay: {}, box: [], gold: COUNT[n] }, o = Core.shuffle(bays, Core.rng(key + 'bay')); ids.forEach((id, i) => { L.bay[id] = Object.assign({ id }, o[i % o.length]); });
    const r = Core.rng(key + 'box'), ok = (x, z, d) => L.box.every((b) => Math.hypot(b.x - x, b.z - z) > d) && bays.every((b) => Math.hypot(b.x - x, b.z - z) > 3.1) && Math.hypot(x, z) > 1.7; let gap = 2.3;
    for (let i = 0; L.box.length < COUNT[n] && i < 4000; i++) { if (i % 200 === 199) gap *= .93; const x = (r() * 2 - 1) * (HX - .9), z = (r() * 2 - 1) * (HZ - 1); if (odd) { if (ok(x, z, gap) && (Math.abs(x) < .4 || (Math.abs(x) > gap / 2 && ok(-x, z, gap)))) { L.box.push({ x, z }); if (Math.abs(x) >= .4 && L.box.length < COUNT[n]) L.box.push({ x: -x, z }); } } else if (ok(x, z, gap) && Math.hypot(x, z) > gap / 2) L.box.push({ x, z }, { x: -x, z: -z }); }
    L.box.length = Math.min(L.box.length, COUNT[n]); L.box.forEach((b, i) => { b.x = r2(b.x); b.z = r2(b.z); b.a = (r() - .5) * .9; b.i = i; }); L.box.push({ x: 0, z: 0, a: .4, i: COUNT[n], gold: 1 });
    return L;
  }
  // L.tm فريق كل لاعب في وضع الفرق: موقف خويي لا يُسرق منه، وأقدر أنزّل فيه
  const ally = (L, a, b) => a === b || !!(L.tm && L.tm[a] === L.tm[b]);
  const out = (b, o) => (o.x - b.x) * b.ox + (o.z - b.z) * b.oz, side = (b, o) => (o.x - b.x) * b.oz - (o.z - b.z) * b.ox;
  const inBay = (b, o, m = 0) => out(b, o) > -ZONE - m && Math.abs(side(b, o)) < PADW / 2 + m * .5;
  const start = (L, id) => { const b = L.bay[id]; return { x: b.x - b.ox * .5, z: b.z - b.oz * .5, a: Math.atan2(-b.ox, -b.oz) }; };

  /* ---------- الحكم: دالة صافية من السجل ---------- */
  function replay(L, ids, W) {
    const st = { box: L.box.map((b) => ({ s: 'g', x: b.x, z: b.z, e: 0, by: null, t: b.gold ? GOLD : 0 })), carry: {}, bay: {}, reach: {}, got: {}, stole: {}, lost: {}, n: 0, sealed: 0, ev: [] };
    ids.forEach((i) => { st.carry[i] = -1; st.bay[i] = []; st.reach[i] = st.got[i] = st.stole[i] = 0; st.lost[i] = 0; });
    for (let i = 0; W && W[i]; i++) {
      const v = W[i], q = v.q | 0, k = v.b | 0, b = st.box[k], t = +v.t || 0; st.n = i + 1; if (st.sealed) continue; if (q === 9) { st.sealed = i + 1; continue; }
      if (!b || st.carry[v.id] === undefined || t > END || b.e !== (v.e | 0)) continue;
      if (q === 0) { if (st.carry[v.id] >= 0 || b.s === 'c' || t < b.t || (b.s === 'b' && ally(L, b.by, v.id))) continue; const from = b.s === 'b' ? b.by : null; if (from) { st.bay[from] = st.bay[from].filter((x) => x !== k); st.reach[from] = t; st.lost[from] = t; st.stole[v.id]++; } b.s = 'c'; b.by = v.id; st.carry[v.id] = k; st.ev.push({ i, q, id: v.id, from, b: k, t }); }
      else if (q === 1) { if (st.carry[v.id] !== k) continue; const h = st.bay[v.to] ? v.to : v.id; st.carry[v.id] = -1; b.s = 'b'; b.by = h; st.bay[h].push(k); st.reach[h] = t; st.got[v.id]++; st.ev.push({ i, q, id: v.id, b: k, t }); }
      else if (q === 2 || q === 3) { if (st.carry[v.to] !== k) continue; st.carry[v.to] = -1; b.s = 'g'; b.by = null; b.x = cl(+v.x || 0, -HX, HX); b.z = cl(+v.y || 0, -L.HZ, L.HZ); b.t = t + 350; st.ev.push({ i, q, id: v.id, to: v.to, b: k, t }); }
      else continue; b.e++;
    }
    return st;
  }
  const score = (L, st, id) => (st.bay[id] || []).reduce((n, k) => n + (k === L.gold ? 2 : 1), 0);
  const result = (L, st, id) => { const n = score(L, st, id); return { o: n ? 1 : 0, n, t: n ? cl(Math.round(st.reach[id]), 1, 99998) : 0, d: Math.min(99, st.stole[id] || 0) }; };

  /* ---------- القيادة ---------- */
  const truck = (p, t) => ({ x: p.x, z: p.z, a: p.a || 0, vx: 0, vz: 0, t, stun: 0, im: 0, bp: {}, knock: null });
  function drive(B, L, now, inp, near, heavy, cb) {
    if (now - B.t > 1500) B.t = now - 1500;
    while (B.t < now) {
      const t = B.t = Math.min(now, B.t + 16), dt = .016, l = t < B.stun || t < GO ? 0 : Math.hypot(inp.x, inp.y), top = SP * (heavy ? HEAVY : 1) * (inp.k || 1); let tx = 0, tz = 0;
      if (l > .12) { const d = wrap(Math.atan2(inp.x, inp.y) - B.a), m = TURN * (heavy ? .85 : 1) * dt; B.a = wrap(B.a + cl(d, -m, m)); const v = top * Math.min(1, l * 1.4) * Math.max(.18, Math.cos(d)); tx = Math.sin(B.a) * v; tz = Math.cos(B.a) * v; }
      const e = 1 - Math.exp(-dt * (t < B.stun ? 3 : l > .12 ? GRIP : 5)); B.vx += (tx - B.vx) * e; B.vz += (tz - B.vz) * e;
      near.forEach((o) => { let x = B.x - o.x, z = B.z - o.z, d = Math.hypot(x, z); if (d >= RAD) return; if (d < .02) { x = .02; d = .02; } const nx = x / d, nz = z / d, p = (RAD - d) * Math.min(1, dt * 12); B.x += nx * p; B.z += nz * p; const v = (o.vx || 0) * nx + (o.vz || 0) * nz, mine = -(B.vx * nx + B.vz * nz); if (t < (B.bp[o.id] || 0)) return;
        if (v > 2.6) { B.bp[o.id] = t + 700; const s = Math.min(9, v * 1.25), hard = v > HARD && v > mine + .8 && t > B.im; B.vx += nx * s; B.vz += nz * s; if (hard) { B.stun = t + 550; B.im = t + 1700; B.knock = { by: o.id, t, nx, nz }; } if (cb) cb(o, hard, v); }
        else if (!o.m && mine > 2.6) { B.bp[o.id] = t + 500; B.vx += nx * mine * 1.1; B.vz += nz * mine * 1.1; if (cb) cb(o, false, 0); } });
      B.x += B.vx * dt; B.z += B.vz * dt; if (Math.abs(B.x) > HX) { B.x = cl(B.x, -HX, HX); B.vx *= -.2; } if (Math.abs(B.z) > L.HZ) { B.z = cl(B.z, -L.HZ, L.HZ); B.vz *= -.2; }
    }
  }
  /* ما الذي يريده هذا السائق من السجل الآن؟ يرجع حدثًا أو null */
  function want(L, st, id, B, t) {
    if (t < GO || t > END) return null; const k = st.carry[id], me = { x: B.x, z: B.z };
    if (k >= 0) {
      const e = st.box[k].e; if (B.knock) { const q = B.knock; let x = B.x + q.nx * .4 + Math.sin(B.a) * 1.3, z = B.z + q.nz * .4 + Math.cos(B.a) * 1.3; for (const i in L.bay) { const b = L.bay[i], o = { x, z }, d = out(b, o) + ZONE + 1.1; if (d > 0 && Math.abs(side(b, o)) < PADW / 2 + .5) { x -= b.ox * d; z -= b.oz * d; } } return { q: 2, id: q.by, to: id, b: k, e, t, x: r2(cl(x, -HX + .3, HX - .3)), y: r2(cl(z, -L.HZ + .3, L.HZ - .3)) }; }
      const h = Object.keys(L.bay).find((i) => ally(L, i, id) && inBay(L.bay[i], me)); return h ? { q: 1, id, to: h, b: k, e, t } : null;
    }
    B.knock = null; if (t < B.stun + 250) return null;
    const fx = B.x + Math.sin(B.a) * FORK, fz = B.z + Math.cos(B.a) * FORK; let best = null, bd = PICK;
    st.box.forEach((b, i) => { if (b.s !== 'g' || t < b.t) return; const d = Math.min(Math.hypot(b.x - fx, b.z - fz), Math.hypot(b.x - B.x, b.z - B.z)); if (d < bd) { bd = d; best = i; } });
    if (best !== null) return { q: 0, id, to: id, b: best, e: st.box[best].e, t };
    for (const i in L.bay) { const l = st.bay[i]; if (ally(L, i, id) || !l || !l.length || t < st.lost[i] + 1300 || !inBay(L.bay[i], me, .1)) continue; const g = l.includes(L.gold) ? L.gold : l[l.length - 1]; return { q: 0, id, to: i, b: g, e: st.box[g].e, t }; }
    return null;
  }

  /* ---------- الآلي: يختار كرتونة قريبة أو موقف المتصدر، ويتردد ويلف زيادة ---------- */
  function think(L, st, id, B, t, m, pos) {
    const R = m.rnd || Math.random; if (m.sk === undefined) { m.sk = .8 + R() * .15; m.go = 0; m.zz = t + 3500 + R() * 5000; }
    if (t < (m.nap || 0)) return { x: 0, y: 0 }; if (t > m.zz) { m.zz = t + 4000 + R() * 6000; m.nap = t + 250 + R() * 600; return { x: 0, y: 0 }; }
    const k = st.carry[id], go = (x, z) => { const w = Math.sin(t / 420 + m.sk * 40) * .22, dx = x - B.x, dz = z - B.z, l = Math.hypot(dx, dz) || 1; let ux = dx / l, uz = dz / l; for (const i in pos) { const o = pos[i]; if (i === id || (m.at === i && k < 0)) continue; const ox = B.x - o.x, oz = B.z - o.z, d = Math.hypot(ox, oz); if (d < 2.8 && d > .1 && -(ox * ux + oz * uz) > 0) { const s = (ox * uz - oz * ux) > 0 ? 1 : -1, f = (2.8 - d) * .5; ux += uz * s * f; uz -= ux * s * f; } } const q = Math.hypot(ux, uz) || 1; ux /= q; uz /= q; return { x: ux * Math.cos(w) - uz * Math.sin(w), y: ux * Math.sin(w) + uz * Math.cos(w), k: m.sk }; };
    if (k >= 0) { m.re = 0; const b = L.bay[Object.keys(L.bay).filter((i) => ally(L, i, id)).sort((x, y) => Math.hypot(L.bay[x].x - B.x, L.bay[x].z - B.z) - Math.hypot(L.bay[y].x - B.x, L.bay[y].z - B.z))[0]]; if (m.had !== k) { m.had = k; m.nap = t + 80 + R() * 260; } return go(b.x, b.z); } m.had = -1;
    const valid = m.tg >= 0 ? st.box[m.tg].s === 'g' && t >= st.box[m.tg].t - 400 : m.bay ? st.bay[m.bay].length > 0 : m.at ? st.carry[m.at] >= 0 : false;
    if (!valid || t > (m.re || 0)) {
      if (!valid && !m.pause) { m.pause = 1; m.nap = t + 120 + R() * 330; return { x: 0, y: 0 }; } m.pause = 0; m.re = t + 1600 + R() * 1500; m.tg = -1; m.bay = m.at = null; let bs = 99; const mx = Math.max(...Object.keys(L.bay).map((i) => score(L, st, i)));
      st.box.forEach((b, i) => { if (b.s !== 'g' || t < b.t - 700) return; const d = Math.hypot(b.x - B.x, b.z - B.z) * (.7 + R() * .6) - (i === L.gold ? 5 : 0); if (d < bs) { bs = d; m.tg = i; } });
      for (const i in L.bay) { if (ally(L, i, id) || !st.bay[i].length) continue; const b = L.bay[i], d = Math.hypot(b.x - B.x, b.z - B.z) * (.7 + R() * .6) + 2.5 - (score(L, st, i) === mx ? 2.2 : 0) - (st.bay[i].includes(L.gold) ? 2.5 : 0); if (d < bs) { bs = d; m.tg = -1; m.bay = i; } }
      for (const i in pos) { if (ally(L, i, id) || !(st.carry[i] >= 0) || R() > .35) continue; const d = Math.hypot(pos[i].x - B.x, pos[i].z - B.z) + 1; if (d < bs && d < 5) { bs = d; m.tg = -1; m.bay = null; m.at = i; m.re = t + 1300; } }
    }
    if (m.tg >= 0) return go(st.box[m.tg].x, st.box[m.tg].z); if (m.bay) return go(L.bay[m.bay].x, L.bay[m.bay].z); if (m.at && pos[m.at]) return go(pos[m.at].x, pos[m.at].z); return { x: 0, y: 0 };
  }

  /* ---------- الترتيب: الأكثر كراتين، ثم من وصل عدده أول ---------- */
  function rank(s, a) {
    const l = Core.actOf(s), v = {}; l.forEach((i) => { const f = a && a[i] && a[i].f; v[i] = f ? [f.n, -f.t] : [0, 0]; }); const cmp = (p, q) => v[q][0] - v[p][0] || v[q][1] - v[p][1];
    const ord = l.slice().sort((p, q) => cmp(p, q) || (p < q ? -1 : 1)), place = {}, ok = {}, n = {}, half = Math.ceil(l.length / 2); ord.forEach((i, k) => { place[i] = k && !cmp(ord[k - 1], i) ? place[ord[k - 1]] : k; n[i] = v[i][0]; ok[i] = place[i] === 0 || (place[i] < half && n[i] > 0) ? 1 : 0; });
    return { ord, place, ok, n };
  }

  /* ---------- الرسم ---------- */
  const CSS = `<style>.lf-chip{position:absolute;top:7px;left:50%;transform:translateX(-50%) rotate(-1deg);background:#FFF6E3;border:3px solid #2B2118;color:#2B2118;padding:0 14px 5px;font:400 clamp(19px,5.8vw,25px)/1.25 Lalezar,Tahoma,sans-serif;white-space:nowrap;pointer-events:none;z-index:2}.lf-chip:empty{display:none}.lf-chip.go{background:#F7C94B}.lf-chip.hot{background:#F0705A}.lf-chip.new{animation:lf .3s steps(5)}
.under.lf{font-size:15px;min-height:36px}.lf-n{display:flex;align-items:center;gap:7px;white-space:nowrap}.lf-n b{font:400 30px/1 Lalezar,Tahoma,sans-serif;background:#F7C94B;border:3px solid #2B2118;min-width:38px;text-align:center;padding:0 6px 4px}.lf-n.hit b{animation:beat .3s steps(2) 3;background:#F0705A}
.lf .say{font-size:clamp(20px,6vw,28px)}.lf .say.mini{font-size:17px}body.tv .lf-chip{font-size:38px;padding:2px 20px 8px}
@keyframes lf{0%{transform:translateX(-50%) scale(1.2) rotate(4deg)}}</style>`;
  const CR = 1.16, CY = 1.02, slotAt = (b, i) => { const s = (i % 2 - .5) * 1.34, d = 1.3 + (Math.floor(i / 2) % 2) * 1.3; return { x: b.x + b.ox * d + b.oz * s, y: Math.floor(i / 4) * CY, z: b.z + b.oz * d - b.ox * s }; };

  /* view(host, K, L, { now(), frame(t, dt) → { tr: [{ id, me, name, av, x, z, a, vx, vz, stun, win, off }], st }, names, say })  تعرض فقط ولا تحكم */
  function view(host, K, L, o) {
    host.innerHTML = `${CSS}<div class="field lf"><div class="layer"></div><div class="lf-chip" role="status"></div><div class="pops"></div></div>`;
    const { T, C } = K, E = Land(K), F = host.querySelector('.field'), pops = F.querySelector('.pops'), chip = F.querySelector('.lf-chip'), still = K.still, grad = K.mat('#fff').gradientMap;
    const S = K.stage(F.querySelector('.layer'), { theme: E.themes.port, ground: false, fov: 34, reach: 18 }), add = (x) => { S.add(x); return x; }; S.scene.fog.near = 62; S.scene.fog.far = 120;
    const ZQ = -L.HZ - (L.up ? 3.9 : 2.1), ZB = L.HZ + (L.dn ? 3.4 : 1.7), W = 34, D = ZB + 6 - ZQ, U = 1536 / W; // حافة الرصيف، والطرف القريب
    const Y = Sets.lift && Sets.lift(K, S, E, ZQ); // قطع بلندر (sets/lift.js)، وبلا الحزمة يبقى الشكل القديم
    // الأرضية: بلاط خرساني وخطوط صفراء
    const tex = K.canvasTex(1536, Math.round(D * U), (x, w, h) => { const X = (v) => (v + W / 2) * U, Y = (v) => (v - ZQ) * U, r = Core.rng('slab'); x.fillStyle = '#B4BCBF'; x.fillRect(0, 0, w, h); for (let i = -6; i < 6; i++) for (let j = 0; j < 12; j++) { if ((i + j) % 2) continue; x.fillStyle = '#BDC5C8'; x.fillRect(X(i * 3), Y(ZQ + j * 3), 3 * U, 3 * U); }
      x.strokeStyle = '#9EA7AB'; x.lineWidth = U * .07; for (let i = -6; i <= 6; i++) { x.beginPath(); x.moveTo(X(i * 3), 0); x.lineTo(X(i * 3), h); x.stroke(); } for (let j = 0; j < 12; j++) { x.beginPath(); x.moveTo(0, Y(ZQ + j * 3)); x.lineTo(w, Y(ZQ + j * 3)); x.stroke(); }
      const a = L.HX + .95, b = L.HZ + .95; x.fillStyle = '#C6CDCF'; x.fillRect(X(-a), Y(-b), 2 * a * U, 2 * b * U); x.strokeStyle = '#F2C230'; x.lineWidth = U * .26; x.setLineDash([U * 1.1, U * .5]); x.strokeRect(X(-a), Y(-b), 2 * a * U, 2 * b * U); x.setLineDash([]);
      x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = U * .16; x.beginPath(); x.arc(X(0), Y(0), 1.7 * U, 0, 7); x.stroke(); x.beginPath(); x.moveTo(X(-3.4), Y(0)); x.lineTo(X(-1.7), Y(0)); x.moveTo(X(1.7), Y(0)); x.lineTo(X(3.4), Y(0)); x.stroke();
      for (let i = 0; i < 60; i++) { x.fillStyle = i % 3 ? 'rgba(120,130,135,.35)' : 'rgba(255,255,255,.4)'; x.beginPath(); x.ellipse(X((r() - .5) * 20), Y(ZQ + r() * D), U * (.05 + r() * .12), U * .05, r() * 3, 0, 7); x.fill(); }
      x.strokeStyle = 'rgba(80,88,92,.28)'; x.lineWidth = U * .12; [[-3, 2, 2.6, .4], [2.6, -3.4, 3.2, 2.2], [1, 4.6, 2.2, 3.6]].forEach(([p, q, k, s]) => [0, .5].forEach((m) => { x.beginPath(); x.arc(X(p), Y(q), (k + m) * U, s, s + 1.3); x.stroke(); }));
      x.fillStyle = '#F2C230'; x.fillRect(0, 0, w, U * .5); x.fillStyle = C.ink; for (let i = -20; i < 20; i++) { x.beginPath(); x.moveTo(X(i), 0); x.lineTo(X(i + .5), 0); x.lineTo(X(i + .1), U * .5); x.lineTo(X(i - .4), U * .5); x.fill(); } });
    const floor = new T.Mesh(new T.PlaneGeometry(W, D), K.naqsh(new T.MeshToonMaterial({ map: tex, gradientMap: grad }), { k: .7 })); floor.rotation.x = -Math.PI / 2; floor.position.z = ZQ + D / 2; floor.receiveShadow = true; add(floor); { const g = new T.Mesh(new T.PlaneGeometry(200, 120), K.groundM(E.themes.port)); g.rotation.x = -Math.PI / 2; g.position.set(0, -.03, ZQ + 60); g.receiveShadow = true; add(g); }
    const wave = K.canvasTex(256, 256, (x) => { x.fillStyle = '#2C8FB8'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#37A0C8'; x.fillRect(0, 50, 256, 66); x.fillRect(0, 176, 256, 44); x.lineCap = 'round'; x.lineWidth = 7; [[20, 34, 50, '#DDF4FC'], [140, 80, 70, '#BFE9F6'], [50, 140, 44, '#DDF4FC'], [180, 160, 46, '#BFE9F6'], [90, 214, 60, '#DDF4FC']].forEach(([a, b, l, c]) => { x.strokeStyle = c; x.beginPath(); x.moveTo(a, b); x.lineTo(a + l, b); x.stroke(); }); }); wave.wrapS = wave.wrapT = T.RepeatWrapping; wave.repeat.set(25, 7.5);
    const sea = new T.Mesh(new T.PlaneGeometry(200, 60), K.wet(new T.MeshToonMaterial({ map: wave, gradientMap: grad }))); sea.rotation.x = -Math.PI / 2; sea.position.set(0, -.9, ZQ - 30); sea.receiveShadow = true; add(sea);
    const fix = new T.Group(), put = (x, a, y, z, ry) => { fix.add(K.at(x, a, y, z, ry)); return x; }, BOX = ['#B8503F', '#3E7FA6', '#C99A3A', '#4B8A78', '#8A6BA8'];
    put(K.box(200, 1.6, .3, '#8A9398'), 0, -.82, ZQ - .12); if (Y) Y.yard(L.HZ); else for (let i = -4; i <= 4; i++) { put(K.cyl(.3, .22, .5, '#5F676B', 12, .06), i * 2.6 + .4, .25, ZQ + .75); put(K.cyl(.36, .36, .14, '#5F676B', 12, .06), i * 2.6 + .4, .52, ZQ + .75); }
    // المواقف بلون صاحبها
    const col = {}; Object.keys(L.bay).forEach((id) => { const b = L.bay[id], c = col[id] = Cast.COL[+o.av[id][1]], d = PADD + ZONE - .35, m = (PADD - ZONE + .35) / 2, ax = Math.abs(b.ox) > .5; put(K.box(ax ? d : PADW, .07, ax ? PADW : d, c, .1), b.x + b.ox * m, .04, b.z + b.oz * m); put(K.box(ax ? .13 : PADW - .3, .02, ax ? PADW - .3 : .13, C.cream, 0), b.x + b.ox * .62, .1, b.z + b.oz * .62); [-1, 1].forEach((s) => put(K.box(ax ? 1.2 : .16, .02, ax ? .16 : 1.2, C.cream, 0), b.x - b.ox * .45 + (ax ? 0 : s * 1.3), .1, b.z - b.oz * .45 + (ax ? s * 1.3 : 0))); });
    // حاويات تملأ الفراغ بين المواقف
    const all = Object.values(L.bay), free = (x, z, m) => all.every((b) => { const q = Math.abs(b.ox) > .5; return q ? Math.sign(x) !== b.ox || Math.abs(z - b.z) > PADW / 2 + m || Math.abs(x) < L.HX : Math.sign(z) !== b.oz || Math.abs(x - b.x) > PADW / 2 + m; }); let bi = 0;
    [-1, 1].forEach((s) => { for (let z = -L.HZ + .6; z < L.HZ + 1.4; z += .5) { if (!free(s * 8, z, 1.85) || z + 1.6 > L.HZ + 2.4) continue; const n = z < -2 ? 2 : 1, c = Y || E.container(BOX[bi++ % 5], 3.2); if (Y) { Y.box(s * 8.15, 0, z, s * Math.PI / 2 * -1); n > 1 && Y.box(s * 8.25, 1.41, z, s * Math.PI / 2 * -1); z += 3.1; continue; } put(c, s * 8.15, 0, z, s * Math.PI / 2 * -1); if (n > 1) put(E.container(BOX[bi++ % 5], 3.2), s * 8.25, 1.42, z, s * Math.PI / 2 * -1); z += 3.1; } });
    const cone = () => K.group(K.at(K.box(.6, .1, .6, '#E07A2E', .05), 0, .05), K.at(K.cone(.24, .75, '#E8693A', 10, .05), 0, .46), K.at(K.cyl(.13, .17, .16, C.cream, 10, 0), 0, .46));
    for (let x = -8.4; x <= 8.5; x += 2.1) { if (Y) { if (free(x, L.HZ + 2, .9)) x % 4.2 ? Y.cone(x, L.HZ + 1.75) : Y.drum('#3E8FC4', x, L.HZ + 1.8); if (L.up && free(x, -L.HZ - 2, 1)) Math.abs(x) > 5 ? Y.drum('#D4583F', x, -L.HZ - 1.9) : Y.cone(x, -L.HZ - 1.9); continue; } if (free(x, L.HZ + 2, .9)) x % 4.2 ? put(cone(), x, 0, L.HZ + 1.75) : put(E.barrel('#3E7FA6'), x, 0, L.HZ + 1.8); if (L.up && free(x, -L.HZ - 2, 1)) put(Math.abs(x) > 5 ? E.barrel('#C8503C') : cone(), x, 0, -L.HZ - 1.9); }
    // سفينة شحن راسية وسنبوك
    if (Y) Y.B.done(); const YS = Y && Y.sea(), ship = new T.Group(), sp = (x, a, y, z, ry) => ship.add(K.at(x, a, y, z, ry)); if (!Y) { sp(E.extrude([[-6, 2.2], [-5.4, 0], [5, 0], [6.6, 2.7], [5.2, 2.2]], 2.4, '#2F4F6B'), 0, -.9, 0); sp(K.box(10.4, .34, 2.5, '#C8503C', .04), -.2, -.55, 0); [[-1.9, 0], [.2, 1], [2.3, 2], [4.2, 3]].forEach(([x, i]) => { const k = E.container(BOX[i], 2); sp(k, x, 1.35, .3); if (i % 2 === 0) sp(E.container(BOX[(i + 2) % 5], 2), x, 2.75, .3); }); sp(K.box(1.7, 2.6, 2, C.cream), -4.3, 2.6, 0); sp(K.box(1.9, .5, 2.2, '#3E7FA6'), -4.3, 3.5, 0); sp(K.cyl(.3, .36, 1.1, C.red, 12), -4.3, 4.5, -.3); }
    const shipB = Y ? YS.ship : add(K.bake(ship)); if (!Y) shipB.position.set(-3.4, 0, ZQ - 2.3); const sam = Y ? YS.sam : add(K.bake(E.sambuk(1.1)));
    // رافعة جسرية صفراء تنقل حاوية
    const cr = new T.Group(), cp = (x, a, y, z) => cr.add(K.at(x, a, y, z)); if (!Y) { [-1, 1].forEach((s) => { cp(K.box(.32, 6, .32, '#F2B632'), s * 1.7, 3, .4); cp(K.box(.32, 6, .32, '#F2B632'), s * 1.7, 3, -1.1); cp(K.box(.3, .3, 1.8, '#F2B632'), s * 1.7, 2, -.35); }); cp(K.box(3.9, .4, .36, '#F2B632'), 0, 5.9, .4); cp(K.box(.7, .5, 6.4, '#F2B632'), 0, 6.3, -1.8); cp(K.box(1, .8, 1, C.red), 0, 5.5, .2); const crane = add(K.bake(cr)); crane.position.set(6.6, 0, ZQ + .6); }
    const hook = Y || K.group(K.at(K.box(.05, 2.4, .05, C.ink, 0), 0, 3), K.at(K.box(1.4, .16, .6, C.red, .05), 0, 1.75), K.at(E.container('#3E7FA6', 2), 0, .3)), hookB = Y ? Y.crane() : add(K.bake(hook)); add(K.bake(fix));
    const gull = (Y ? [] : [0, 1]).map((i) => { const g = new T.Group(), w = [-1, 1].map((s) => { const p = new T.Group(), m = K.box(.7, .05, .26, '#fff', .04); m.position.x = s * .36; p.add(m); g.add(p); return p; }); g.add(K.ball(.17, '#fff', .05)); add(g); return { g, w, i }; });

    /* الكراتين: نسخ متكررة، والذهبية وحدها */
    const N = L.gold, one = Y || K.bake(K.crate(CR, CY - .06, CR)), inst = Y ? Y.crates(N) : one.children.filter((m) => m.isMesh).map((m) => { const q = new T.InstancedMesh(m.geometry, m.material, N); q.frustumCulled = false; if (m.castShadow) q.castShadow = q.receiveShadow = true; return add(q); });
    const gold = (() => { const g = K.group(K.at(K.box(CR + .1, CY, CR + .1, '#FFCB2E'), 0, CY / 2), K.at(K.box(CR + .14, .03, .3, '#FFF6C8', 0), 0, CY + .02), K.at(K.box(.3, .035, CR + .14, '#FFF6C8', 0), 0, CY + .02)); [-1, 1].forEach((s) => { g.add(K.at(K.box(.3, CY * .96, .02, '#FFF6C8', 0), 0, CY / 2, s * (CR / 2 + .065))); g.add(K.at(K.box(.02, CY * .96, .3, '#FFF6C8', 0), s * (CR / 2 + .065), CY / 2, 0)); }); const b = K.bake(g); b.visible = false; return add(b); })();
    const halo = K.group(...[[.95, 1.2, '#FFCB2E', .13], [.86, 1.29, C.ink, .12]].map(([a, b, c, y]) => { const m = new T.Mesh(new T.RingGeometry(a, b, 28), new T.MeshBasicMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; })); halo.visible = false; add(halo);
    const BX = L.box.map((b) => ({ x: b.x, y: 0, z: b.z, a: b.a, k: 1, sig: '', fx: 0, fy: 0, fz: 0, fa: 0 })), M = new T.Matrix4(), Q = new T.Quaternion(), Y1 = new T.Vector3(0, 1, 0), P1 = new T.Vector3(), S1 = new T.Vector3();

    /* الرافعة الشوكية */
    const steel = '#5F676B';
    function truckOf(c, av) {
      if (Y) { const q = Y.truck(c), g = new T.Group(), h = K.hero(av); h.scale.setScalar(.82); h.position.set(0, .62, -.12); g.add(q.body, q.fork, h); add(g); return { g, fork: q.fork, h }; }
      const dk = '#' + new T.Color(c).multiplyScalar(.66).getHexString(), b = new T.Group(), p = (x, a, y, z) => b.add(K.at(x, a, y, z)); p(K.box(1.3, .46, 1.75, c), 0, .5, -.1); p(K.box(1.3, .5, .5, dk), 0, .92, -.78); p(K.box(1, .12, .5, dk, .05), 0, .78, .5); [[.7, .52], [-.7, .52], [.7, -.7], [-.7, -.7]].forEach(([x, z]) => { const w = K.cyl(.33, .33, .26, C.ink, 14, .03); w.rotation.z = Math.PI / 2; b.add(w); w.position.set(x, .33, z); const h = K.cyl(.14, .14, .3, C.cream, 10, 0); h.rotation.z = Math.PI / 2; b.add(h); h.position.set(x, .33, z); });
      [-1, 1].forEach((s) => p(K.box(.12, 1.75, .14, steel, .05), s * .42, 1.1, .88)); p(K.box(.96, .13, .14, steel, .05), 0, 1.95, .88); p(K.box(.96, .13, .14, steel, .05), 0, .5, .88);
      const f = new T.Group(); f.add(K.at(K.box(1.02, .34, .09, steel, .05), 0, .3, 1.02)); [-1, 1].forEach((s) => f.add(K.at(K.box(.2, .09, 1, steel, .05), s * .32, .14, 1.52))); const g = new T.Group(), body = K.bake(b), fork = K.bake(f), h = K.hero(av); h.scale.setScalar(.82); h.position.set(0, .62, -.12); g.add(body, fork, h); add(g); return { g, fork, h };
    }
    const tag = (name, n, c, me) => { const px = 64, f = `400 ${px * .7}px Lalezar,Tahoma,sans-serif`, m = document.createElement('canvas').getContext('2d'); m.font = f; const nw = name ? Math.ceil(m.measureText(name).width + px * .5) : 0, w = nw + px, t = K.canvasTex(w, px, (x) => { x.fillStyle = me ? C.yel : C.cream; x.fillRect(0, 0, w, px); x.fillStyle = c; x.fillRect(nw, 0, px, px); x.strokeStyle = C.ink; x.lineWidth = 7; x.strokeRect(3.5, 3.5, w - 7, px - 7); if (nw) { x.beginPath(); x.moveTo(nw, 0); x.lineTo(nw, px); x.stroke(); } x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = C.ink; x.font = f; x.direction = 'rtl'; if (nw) x.fillText(name, nw / 2, px * .53); x.font = `400 ${px * .86}px Lalezar,Tahoma,sans-serif`; x.fillText(n, nw + px / 2, px * .55); }), s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false })), q = (me ? 1.35 : 1.15) / px; s.scale.set(w * q, px * q, 1); s.renderOrder = me ? 11 : 9; return s; };
    const rg = (a, b, c, y) => { const m = new T.Mesh(new T.RingGeometry(a, b, 30), new T.MeshBasicMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; }, mark = K.group(rg(1.3, 1.52, C.yel, .1), rg(1.2, 1.62, C.ink, .09)); mark.visible = false; add(mark);
    const arrow = (() => { const g = K.group(K.at(K.box(.5, 1, .5, C.red, .09), 0, 1.5), K.cone(.75, 1.1, C.red, 4, .09)); g.children[1].rotation.x = Math.PI; g.children[1].position.y = .55; const b = K.bake(g); b.visible = false; return add(b); })();
    const starsOf = () => { const g = new T.Group(); for (let i = 0; i < 3; i++) { const a = i * 2.094; g.add(K.at(K.ball(.14, C.yel, .05), Math.cos(a) * .75, 0, Math.sin(a) * .75)); } const b = K.bake(g); b.visible = false; return add(b); };

    const H = {}, B = {}; let live = true, pan = 0, panz = 0, gy = 0;
    const pop = (x, z, html, cls = '', ms = 1400, y = 3) => { const e = document.createElement('div'); e.className = 'say ' + cls; const [l, t] = S.toScreen(x, y, z), m = cls.includes('mini') ? 14 : 26; e.style.left = cl(l, m, 100 - m) + '%'; e.style.top = cl(t, 14, 90) + '%'; e.innerHTML = html; pops.append(e); setTimeout(() => e.remove(), ms); };
    S.loop((ts, dt) => {
      if (!live) return; const t = o.now(), qs = Math.floor(ts * 12) / 12, { tr, st } = o.frame(t, dt); let me = null;
      tr.forEach((a) => { const h = H[a.id] || (H[a.id] = Object.assign(truckOf(col[a.id], a.av), { a: a.a, st: starsOf(), l: 0, sq: 0, tilt: 0 })), sp = Math.hypot(a.vx || 0, a.vz || 0); if (a.me) me = a; const da = wrap(a.a - h.a); h.a = wrap(h.a + da * Math.min(1, dt * (a.live ? 40 : 12))); h.sq = Math.max(0, h.sq - dt * 3); h.tilt += (cl(da * -.5, -.2, .2) - h.tilt) * Math.min(1, dt * 9);
        const w = Math.sin(h.sq * 14) * h.sq * .14, carry = st.carry[a.id] >= 0; h.l += ((carry ? .55 : 0) - h.l) * Math.min(1, dt * 9); h.g.position.set(a.x, still ? 0 : Math.abs(Math.sin(ts * 17)) * Math.min(.05, sp * .012), a.z); h.g.rotation.set(0, h.a + (a.stun && !still ? Math.sin(ts * 16) * .5 : 0), h.tilt); h.g.scale.set(1 + w, 1 - w, 1 + w); h.fork.position.y = h.l;
        h.h.anim(a.win ? 'cheer' : a.stun ? 'fall' : 'idle').mood(a.win ? 'happy' : a.stun ? 'dizzy' : a.off ? 'sleep' : carry ? 'happy' : sp > 1 ? 'sly' : 'idle').tick(ts); if (Y) Y.ride(h, a); h.st.visible = !!a.stun; if (a.stun) { h.st.position.set(a.x, 2.9, a.z); h.st.rotation.y = -ts * 8; } if (a.win && !h.w) { h.w = 1; S.puff(a.x, 2.6, a.z, [C.yel, C.red, C.cream, '#6FB1E0'], 24, 6); o.say && o.say('win', a); } });
      // بطاقات المواقف
      Object.keys(L.bay).forEach((id) => { const b = L.bay[id], n = score(L, st, id), q = B[id] || (B[id] = { n: -1 }), mine = id === o.me; if (q.n !== n) { if (q.s) { S.scene.remove(q.s); q.s.material.map.dispose(); q.s.material.dispose(); } q.s = add(tag(mine ? 'أنت' : o.names[id] || '', n, col[id], mine)); q.b = q.s.scale.clone(); q.k = q.n < 0 ? 0 : 1; q.n = n; } q.k = Math.max(0, q.k - dt * 3); q.s.scale.copy(q.b).multiplyScalar(1 + Math.sin(q.k * Math.PI) * .45); const top = Math.ceil(st.bay[id].length / 4) * CY, near = b.oz > .5; q.y = (q.y || 0) + (top - (q.y || 0)) * Math.min(1, dt * 6); q.s.position.set(b.x + b.ox * Math.min(1.5, PADD - .75 - q.b.x / 2), near ? .5 + q.y * .4 : 1.1 + q.y, b.z + b.oz * (near ? 3.1 : 2.4)); });
      // الكراتين: تقفز إلى مكانها الجديد
      let flat = 0; st.box.forEach((b, i) => { const v = BX[i], sig = b.s + (b.by || '') + b.e; let x = b.x, y = 0, z = b.z, a = v.a0 === undefined ? L.box[i].a : v.a0, s = 1; if (b.s === 'c') { const h = H[b.by], g = h && h.g; if (g) { x = g.position.x + Math.sin(h.a) * 1.52; z = g.position.z + Math.cos(h.a) * 1.52; y = .2 + h.l; a = h.a; } } else if (b.s === 'b') { const q = slotAt(L.bay[b.by], st.bay[b.by].indexOf(i)); x = q.x; y = q.y + .08; z = q.z; a = 0; }
        if (sig !== v.sig) { if (v.sig) { v.k = 0; v.fx = v.x; v.fy = v.y; v.fz = v.z; v.fa = v.a; } v.sig = sig; } v.k = Math.min(1, v.k + dt / (b.s === 'g' ? .42 : .3)); const k = v.k, hop = k < 1 ? Math.sin(k * Math.PI) * (b.s === 'c' ? .7 : 1.6) : 0; v.x = k < 1 ? v.fx + (x - v.fx) * k : b.s === 'b' ? v.x + (x - v.x) * Math.min(1, dt * 12) : x; v.z = k < 1 ? v.fz + (z - v.fz) * k : b.s === 'b' ? v.z + (z - v.z) * Math.min(1, dt * 12) : z; v.y = k < 1 ? v.fy + (y - v.fy) * k + hop : b.s === 'b' ? v.y + (y - v.y) * Math.min(1, dt * 12) : y; v.a = k < 1 && !still ? v.fa + wrap(a - v.fa) * k + (b.s === 'g' ? k * 6.283 : 0) : a;
        if (i === L.gold) { const wait = b.s === 'g' && !b.e, u = (t - GOLD + 600) / 600; gold.visible = !wait || u > 0; const dy = wait && u < 1 ? (1 - u * u) * 14 : 0; gold.position.set(v.x, v.y + Math.max(0, dy) + (b.s === 'g' && !still ? Math.abs(Math.sin(qs * 4)) * .18 : 0), v.z); gold.rotation.y = v.a + (b.s === 'g' && !still ? qs * 1.2 : 0); halo.visible = gold.visible && b.s === 'g'; halo.position.set(v.x, 0, v.z); halo.scale.setScalar(1 + (still ? 0 : Math.abs(Math.sin(qs * 4)) * .14)); if (wait && u >= 1 && !gy) { gy = 1; if (u < 2.5) { S.puff(0, .3, 0, ['#FFCB2E', '#FFF6C8', '#E9BF85'], 18, 5); S.shake(.25); o.say && o.say('gold'); } } return; }
        Q.setFromAxisAngle(Y1, v.a); M.compose(P1.set(v.x, v.y, v.z), Q, S1.set(s, s, s)); inst.forEach((q) => q.setMatrixAt(flat, M)); flat++; }); inst.forEach((q) => { q.count = flat; q.instanceMatrix.needsUpdate = true; });
      mark.visible = !!me; const home = o.me && L.bay[o.me], load = me && st.carry[o.me] >= 0; if (me) { mark.position.set(me.x, 0, me.z); mark.scale.setScalar(1 + (still ? 0 : Math.abs(Math.sin(qs * 5)) * .08)); } arrow.visible = !!load && !o.done; if (load) { arrow.position.set(home.x - home.ox * .35, 1.5 + (still ? 0 : Math.abs(Math.sin(qs * 5)) * .6), home.z - home.oz * .35); arrow.rotation.y = qs * 2; }
      wave.offset.x = -Math.floor(ts * 10) / 10 * .09; shipB.position.y = still ? 0 : Math.sin(qs * .9) * .07; shipB.rotation.z = still ? 0 : Math.sin(qs * .7) * .008; sam.position.set(((ts * .6 + 20) % 40) - 20, -.95 + (still ? 0 : Math.sin(qs * 1.7) * .09), ZQ - 7.4); const hz = still ? -1.5 : -1.7 + Math.sin(ts * .5) * 2; hookB.position.set(6.6, 2 + (still ? 0 : Math.sin(ts * .8) * .3), ZQ + .4 + hz); hookB.rotation.y = still ? 0 : Math.sin(ts * .9) * .2;
      if (Y) Y.tick(ts, dt); gull.forEach((q) => { const a = ts * .3 + q.i * 2.6; q.g.position.set(Math.cos(a) * 7, 6 + q.i, ZQ - 2 + Math.sin(a) * 3); q.g.rotation.y = -a; const w = still ? .2 : Math.sin(ts * 7 + q.i) * .5; q.w[0].rotation.z = -w; q.w[1].rotation.z = w; });
      const hm = S.home, e = Math.min(1, Math.max(0, t) / 1500), z = still || o.demo ? 1 : 1 - Math.pow(1 - e, 3); pan += ((me ? me.x * .05 : 0) - pan) * Math.min(1, dt * 2); S.cam.position.copy(hm.p); S.cam.position.x += pan; if (z < 1) S.cam.position.lerp(P1.set(-5, 8, 0), (1 - z) * .6); S.cam.lookAt(hm.l.x, hm.l.y, hm.l.z - (1 - z) * 8);
    });
    const HW = L.HX + PADD + .1; S.fit([[-HW, 0, 2], [HW, 0, 2], [-HW, 0, L.HZ - 1], [HW, 0, L.HZ - 1], [0, 0, ZB], [0, 1.5, ZQ - 3.2]], [0, 1, .62], .008);
    return { S, H, F, pop, col, say: (tx, k = '') => { const s = tx + k; if (chip._s === s) return; chip._s = s; chip.className = 'lf-chip ' + k; chip.innerHTML = tx; void chip.offsetWidth; chip.classList.add('new'); }, bump(id) { if (H[id]) H[id].sq = 1; }, puff(x, y, z, n = 10) { S.puff(x, y, z, [C.kraft, C.cream, C.light], n, 3.6); }, stop() { if (!live) return; live = false; S.stop(); } };
  }

  /* ---------- اللعب ---------- */
  const plays = (c) => !!c.me && Core.actOf(c.s).includes(c.me);
  const tint = (ids, p) => { const u = Cast.uniq(ids, p), o = {}; ids.forEach((i) => { o[i] = Cast.dye(p[i] && p[i].av, u[i]); }); return o; };
  const boxes = (n) => (!n ? 'ولا كرتونة' : n === 1 ? 'كرتونة وحدة' : n === 2 ? 'كرتونتين' : `${n} كراتين`);
  const HAND = '<svg viewBox="0 0 60 70"><path d="M22 34V11c0-7 11-7 11 0v19l17 5c5 2 7 6 6 11l-4 20H22L7 45c-3-6 4-10 8-6z" fill="#FFF6E3" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/></svg>';
  let cur = null, eng = null, gen = 0;

  function engine(c) {
    const ids = Core.actOf(c.s), L = layout(c.s.seed + c.s.k + 'lift', ids), mine = plays(c), Tr = Live.track(170), now = () => c.now() - c.s.t0, act = (i) => (c.a && c.a[i]) || {}, isOn = (i) => !!(c.p[i] && c.p[i].on), isBot = (i) => !!(c.p[i] && c.p[i].b);
    const open = (i) => { const m = act(i).m; return truck(m ? { x: m.x, z: m.y, a: m.a } : start(L, i), Math.max(0, now())); };
    const sims = {}, seen = {}, fly = {}, off = {}; let B = mine ? open(c.me) : null, sent = B && [B.x, B.z, B.a], last = 0, live = true, pad = null, told = !!(mine && act(c.me).f), lw = 0, st = replay(L, ids, null), wait = -1, waitAt = 0, bump = null; L.tm = Core.vs(c.s) ? Object.fromEntries(ids.map((i) => [i, Core.side(c.s, i)])) : null;
    const calc = () => { if (c.w !== lw) { lw = c.w; st = replay(L, ids, c.w); } return st; };
    const where = (i) => { if (i === c.me && B) return B; if (sims[i] && c.boss()) return sims[i].B; const m = Tr.at(i); return m ? { x: m.x, z: m.y, a: m.a || 0 } : start(L, i); };
    /* كتابة في السجل: أول كاتب للرقم يفوز. من خسر الرقم يعيد الحساب من السجل الجديد في اللفة التالية */
    const send = (who, v) => { const i = st.n; wait = i; waitAt = performance.now(); fly[who] = waitAt; const done = () => { delete fly[who]; if (wait === i) wait = -1; }; c.share(i, Object.assign(v, { t: Math.round(v.t) })).then(done, done); };
    const ready = () => { if (wait >= 0 && ((c.w && c.w[wait]) || performance.now() - waitAt > 4000)) wait = -1; return wait < 0; }, idle = (who) => !fly[who] || performance.now() - fly[who] > 4000;
    function judge(t) {
      calc(); if (!ready() || st.sealed || (!mine && !c.boss())) return; const boss = c.boss(); // قائد رجع وسط الجولة ومكانه فيها محجوز: يحرّك الآليين فقط
      if (t > END) { if (!mine) return; const hs = Core.online(c.p).filter((i) => !c.p[i].b), r = Math.max(0, hs.indexOf(c.me)); if (t > END + (boss ? 380 : 1000 + r * 400) && idle('seal')) send('seal', { q: 9, id: c.me, to: c.me, b: 0, e: 0, t: END }); return; }
      if (B && idle(c.me)) { const v = want(L, st, c.me, B, t); if (v) { send(c.me, v); if (v.q === 2) B.knock = null; return; } }
      if (!boss) return;
      for (const i of ids) {
        if (sims[i]) { if (!idle(i)) continue; const v = want(L, st, i, sims[i].B, t); if (v) { send(i, v); if (v.q === 2) sims[i].B.knock = null; return; } continue; }
        if (isBot(i) || isOn(i) || i === c.me) { delete off[i]; continue; } off[i] = off[i] || t; const k = st.carry[i]; // انقطع وهو حامل: تنزل كرتونته بعد لحظة
        if (k >= 0 && t - off[i] > 1500 && idle(i)) { const p = where(i); send(i, { q: 3, id: i, to: i, b: k, e: st.box[k].e, t, x: r2(p.x), y: r2(p.z) }); return; }
      }
    }
    function tick(t) {
      const n = performance.now(), dt = Math.min(.5, (n - last) / 1000); last = n; if (!live) return; calc();
      const A = ids.filter((i) => c.p[i]).map((i) => { const w = where(i), s = seen[i] || (seen[i] = { id: i, x: w.x, z: w.z, vx: 0, vz: 0 }); if (i === c.me || (sims[i] && c.boss())) { s.vx = w.vx; s.vz = w.vz; } else if (dt > 0) { s.vx += ((w.x - s.x) / dt - s.vx) * .5; s.vz += ((w.z - s.z) / dt - s.vz) * .5; } s.x = w.x; s.z = w.z; s.a = w.a; return s; }), stop = t > END;
      if (B) { drive(B, L, t, stop || !pad ? { x: 0, y: 0 } : pad, Core.kin(c.s, c.me, A.filter((a) => a.id !== c.me && isOn(a.id))), st.carry[c.me] >= 0, (o, hard) => bump && bump(c.me, o.id, hard));
        if (t > 0 && Math.hypot(B.x - sent[0], B.z - sent[1]) + Math.abs(wrap(B.a - sent[2])) * .4 > .06 && c.live(c.me, { x: r2(B.x), y: r2(B.z), a: r2(B.a) })) sent = [B.x, B.z, B.a]; }
      if (c.boss()) Object.keys(sims).forEach((i) => { const q = sims[i], b = q.B; if (n - q.seen > 1500) return; drive(b, L, t, stop ? { x: 0, y: 0 } : q.inp, Core.kin(c.s, i, A.filter((a) => a.id !== i && isOn(a.id))), st.carry[i] >= 0, (o, hard) => bump && o.id !== c.me && bump(i, o.id, hard)); if (n - (q.at || 0) > 160 && Math.hypot(b.x - q.sx, b.z - q.sz) > .08 && c.live(i, { x: r2(b.x), y: r2(b.z), a: r2(b.a) })) { q.at = n; q.sx = b.x; q.sz = b.z; } });
      judge(t); if (mine && !told && calc().sealed) finish();
    }
    const finish = () => { if (told || !mine) return; told = true; c.submit('f', result(L, calc(), c.me)); };
    const iv = setInterval(() => { if (performance.now() - last > 260) tick(now()); }, 120); // صفحة في الخلفية أو جهاز بلا رسم
    const R = { L, ids, Tr, now, act, sims, where, seen, tick, finish, isOn, get st() { return calc(); }, get B() { return B; }, get pad() { return pad; }, set pad(v) { pad = v; }, set bump(f) { bump = f; },
      sync() { ids.forEach((i) => { if (i !== c.me && act(i).m) Tr.push(i, act(i).m); }); calc(); },
      sim(i, m) { const q = sims[i] || (sims[i] = { B: open(i), inp: { x: 0, y: 0 }, m }); if (q.sx === undefined) { q.sx = q.B.x; q.sz = q.B.z; } q.seen = performance.now(); return q; },
      stop() { live = false; clearInterval(iv); if (pad && pad.stop) pad.stop(); pad = null; } };
    R.sync(); return R;
  }

  const UI = {
    get cur() { return cur; }, get eng() { return eng; },
    stop() { gen++; if (cur) cur.stop(); cur = null; if (eng) eng.stop(); eng = null; },
    html: (c) => `<div id="fld"><div class="field"></div></div>${plays(c) ? '<div class="under lf"><span class="lf-n" id="lfn">عندك <b>0</b></span><span id="lfh">اسحب بإصبعك وسق</span></div>' : c.tv ? '' : '<p class="c">تفرّج عليهم، ودورك الجولة الجاية</p>'}`,
    play(c, el) {
      UI.stop(); const my = ++gen, R = eng = engine(c), { L, ids } = R, box = el.querySelector('#fld'), av = tint(ids, c.p), shown = {}, mine = plays(c), names = {}; let mineN = -1, hint = '', ended = false; ids.forEach((i) => { names[i] = c.p[i] ? c.p[i].n : 'لاعب'; });
      c.onTimeout(() => { R.tick(R.now()); R.finish(); });
      const hud = (st, t) => { if (!mine) return; const n = score(L, st, c.me); if (n !== mineN) { const e = el.querySelector('#lfn'), less = mineN > n; if (e) { e.lastElementChild.textContent = n; e.classList.remove('hit'); if (less) { void e.offsetWidth; e.classList.add('hit'); } } mineN = n; } const s = ids.map((i) => score(L, st, i)), up = s.filter((x) => x > n).length, h = t < 4000 ? 'اسحب بإصبعك وسق' : !n ? 'خذ كرتونة ووصّلها' : up === 0 ? (s.filter((x) => x === n).length > 1 ? 'متعادل على الصدارة' : 'أنت المتصدر!') : `مركزك ${up + 1} من ${ids.length}`; if (h !== hint) { hint = h; const e = el.querySelector('#lfh'); if (e) e.textContent = h; } };
      const dead = () => { const h = el.querySelector('#lfh'); if (h) h.textContent = ''; if (my === gen && box.isConnected) box.innerHTML = '<div class="field" style="display:grid;place-items:center;padding:24px;cursor:default"><h2 class="c">جوالك ما يدعم هالجولة، والجاية دورك</h2></div>'; };
      const open = (K) => {
        if (my !== gen || !box.isConnected) return; const first = R.st.n; let goldT = 0;
        const events = (st, t) => st.ev.forEach((e) => { const k = e.i + ':' + e.q + e.id + e.b; if (shown[k]) return; shown[k] = 1; if (e.i < first || t - e.t > 2500) return; const me = e.id === c.me, b = L.bay[e.id], two = e.b === L.gold, p = R.where(e.id);
          if (e.q === 0) { Snd.play('lid', me ? 1 : .22, me ? 1.1 : 1.3); if (e.from && e.from === c.me) { const q = L.bay[c.me]; Snd.play('page', 1, .8); buzz([40, 40, 40]); cur.pop(q.x, q.z, `سرقك ${c.nm(e.id)}!`, 'red', 1700); } else if (me) { buzz(20); if (e.from) { cur.pop(p.x, p.z, pick(['سرقتها!', 'هات هات!', 'صارت لك!']), 'mini gold', 1200); Snd.play('page', .6); } } }
          if (e.q === 1) { Snd.play('stamp', me ? .9 : .2, two ? .8 : 1.1); cur.bump(e.id); const s = slotAt(b, st.bay[e.id].indexOf(e.b)); cur.puff(s.x, s.y + .3, s.z, me ? 12 : 6); if (me || two) cur.pop(b.x, b.z, `${me ? '' : c.nm(e.id) + ' '}${two ? 'ذهبية +2' : '+1'}`, two ? 'gold' : 'mini gold', two ? 1700 : 1000); }
          if (e.q === 2) { const v = e.to === c.me; Snd.play('thud', v || me ? 1 : .35); Snd.play('tap1', v || me ? .8 : .2, .8); const q = R.where(e.to); cur.puff(q.x, 1.4, q.z, 12); if (v) { buzz([60, 40, 60]); cur.S.shake(.45); cur.pop(q.x, q.z, 'طاحت منك!', 'red', 1400); } else if (me) cur.pop(q.x, q.z, 'طيّحتها!', 'mini gold', 1200); } });
        R.bump = (i, j, hard) => { if (!cur) return; cur.bump(i); cur.bump(j); if (i === c.me || j === c.me) { Snd.play('tap2', hard ? 1 : .6, hard ? .7 : 1); if (hard && i === c.me) { buzz(40); Snd.play('thud', .7, 1.2); } } };
        cur = view(box, K, L, { me: mine ? c.me : null, av, names, now: R.now, get done() { return ended; }, say(ev, a) { if (ev === 'gold') { goldT = R.now(); Snd.play('thud', .8, .8); Snd.play('card'); } if (ev === 'win' && a.me) { Snd.play('win'); buzz(40); cur.pop(0, 0, pick(['كفووو!', 'سوّاق رسمي!', 'يا سلام عليك!']), 'gold', 2300); } },
          frame(t) {
            R.tick(t); const st = R.st; events(st, t); hud(st, t); ended = t > END; const k = mine ? st.carry[c.me] : -1, ground = st.box.some((b, i) => b.s === 'g' && (i !== L.gold || t > GOLD)); let win = null;
            if (st.sealed) { const a = {}; ids.forEach((i) => { a[i] = { f: result(L, st, i) }; }); const w = rank(c.s, a); win = w.n[w.ord[0]] ? w.ord[0] : null; }
            const lead = ids.reduce((m, i) => (score(L, st, i) > score(L, st, m) ? i : m), ids[0]);
            if (t < 2300) cur.say(''); else if (ended) cur.say(win ? (win === c.me ? 'أنت الأول!' : `الأول ${c.nm(win)}`) : 'انتهى الوقت!', win === c.me && win ? 'go' : 'hot'); else if (t > GOLD && t < GOLD + 2300 && !st.box[L.gold].e) cur.say('كرتونة ذهبية! بثنتين', 'go'); else if (!mine) cur.say(score(L, st, lead) ? `المتصدر ${c.nm(lead)}` : 'مين يجمع أكثر؟'); else if (k >= 0) cur.say(t > END - 5000 ? 'وصّلها بسرعة!' : 'ودّها لموقفك!', t > END - 5000 ? 'hot' : 'go'); else cur.say(ground ? 'خذ كرتونة!' : 'اسرق من غيرك!');
            return { st, tr: ids.filter((i) => c.p[i]).map((i) => { const w = R.where(i), v = R.seen[i] || {}, l = st.ev.filter((e) => e.q === 2 && e.to === i).pop(), own = i === c.me || (R.sims[i] && c.boss()); return { id: i, me: i === c.me, av: av[i], x: w.x, z: w.z, a: w.a, vx: v.vx, vz: v.vz, live: own, stun: own ? t < w.stun : !!l && t < l.t + 750, win: win === i, off: !R.isOn(i) }; }) }; } });
        if (R.B) R.pad = Live.pad(cur.F);
        if (R.now() < 1600) { const e = document.createElement('div'); e.className = 'intro'; e.innerHTML = '<b>الميناء</b><span>اجمع أكثر كراتين بموقفك</span>'; cur.F.append(e); setTimeout(() => e.remove(), 2300 - R.now()); }
      };
      if (!W3.ok()) return dead(); Sets.open('lift').then(open).catch((e) => { console.warn('[khabsa] 3d', e && e.message); dead(); });
    },
    update() { if (eng) eng.sync(); },
    bot(c, id, mem, late) {
      const R = eng; if (!R || mem.f) return; const q = R.sim(id, mem), t = R.now(), st = R.st; if (st.sealed || late) { mem.f = 1; c.put(id, 'f', result(R.L, st, id)); return; }
      if (t > GO) { const pos = {}; R.ids.forEach((i) => { if (c.p[i] && R.isOn(i)) pos[i] = R.where(i); }); q.inp = think(R.L, st, id, q.B, t, mem, pos); }
    },
    show(c) {
      const S = c.s.res, o = S.ord.split(',').filter((i) => c.p[i]), top = o[0], pos = o.indexOf(c.me), h = Core.rng(c.s.k + 'v')(), pk = (a) => a[Math.floor(h * a.length)], f = (i) => (c.a && c.a[i] && c.a[i].f) || null, n = (i) => S.n[i] || 0;
      const t = !n(top) ? 'ولا كرتونة وصلت!' : pos === 0 ? pk(['سوّاق رسمي!', 'ملك الميناء!', 'كفو يا معلّم!']) : pos > 0 && !n(c.me) ? pk(['موقفك فاضي!', 'أفا! سرقوك كلك']) : `${c.nm(top)} ملك الميناء`, lose = o.length > 2 ? o[o.length - 1] : null;
      const say = (i) => { const x = f(i), d = x ? x.d : 0; return !x ? 'طلع من الجولة' : `${boxes(n(i))}${d ? `، سرق ${d === 1 ? 'مرة' : d === 2 ? 'مرتين' : d < 11 ? d + ' مرات' : d + ' مرة'}` : ''}`; };
      return `<h1>${t}</h1><div class="res" style="--n:${o.length}">${o.map((i, k) => `<div class="line in1 ${i === c.me ? 'me' : ''}" style="animation-delay:${.25 + (o.length - 1 - k) * .28}s"><div class="${i === lose ? 'boxed' : k === 0 ? 'fly' : ''}">${Cast.svg(c.p[i].av, k === 0 ? 'happy' : S.ok[i] ? 'wink' : 'dizzy', i !== lose)}${i === lose ? '<i></i>' : ''}</div><span class="nm">${c.nm(i)}<small>${say(i)}</small></span>${S.done ? `<span class="pt">+${S.gain[i] || 0}</span>` : ''}</div>`).join('')}</div>`;
    }
  };

  /* ---------- الشرح: قيادة حقيقية بنفس الدوال ونفس السجل ---------- */
  const STEPS = ['سق وخذ كرتونة', 'ودّها لموقفك', 'واسرق من غيرك!'];
  function demo(root, av, wait, av2 = '61') {
    UI.stop(); const my = ++gen; root.innerHTML = `<h1 id="dt">${STEPS[0]}</h1><div class="steps"><span class="on"></span><span></span><span></span></div><div id="fld" class="dm"><div class="field"></div></div>`; let step = 0;
    const st = (i) => { const h = root.querySelector('#dt'); if (!h || i <= step) return; step = i; h.textContent = STEPS[i]; root.querySelectorAll('.steps span').forEach((x, j) => x.classList.toggle('on', j <= i)); };
    if (av2[1] === av[1]) av2 = av2[0] + (+av2[1] + 3) % 8;
    const ids = ['me', 'pal'], L = layout('demo', ids); L.bay.me = Object.assign({}, L.bay.me, { x: -HX, ox: -1, z: 1.2 }); L.bay.pal = Object.assign({}, L.bay.pal, { x: HX, ox: 1, z: -1.6 }); L.box.splice(0, L.gold, { x: 1, z: 4, a: .3 }, { x: 2.6, z: -5.6, a: -.4 }, { x: -2.6, z: -4.6, a: .5 }, { x: 0, z: 0, a: 0 }, { x: 0, z: 0, a: 0 }, { x: 3.4, z: 6, a: -.3 }); L.gold = 6;
    const W = []; let w = replay(L, ids, W); const push = (v) => { W.push(Object.assign({ e: w.box[v.b].e, t: 0 }, v)); w = replay(L, ids, W); }; [3, 4].forEach((b) => { push({ q: 0, id: 'pal', to: 'pal', b }); push({ q: 1, id: 'pal', to: 'pal', b }); });
    const T = { me: truck({ x: -3.4, z: 3.6, a: 1.6 }, 0), pal: truck({ x: 3.6, z: -3.4, a: -2.4 }, 0) }, inp = { me: { x: 0, y: 0 }, pal: { x: 0, y: 0 } }, t0 = performance.now(), now = () => performance.now() - t0, V = { stop() { UI.stop(); } };
    wait(3000, () => st(1)); wait(5700, () => st(2));
    if (!W3.ok()) { const f = root.querySelector('.field'); f.style.cssText = 'display:grid;place-items:center;cursor:default;background:#C6CDCF'; f.innerHTML = `<div style="width:55%">${Cast.svg(av, 'happy')}</div>`; return V; }
    Sets.open('lift', root).then((K) => {
      if (my !== gen || !root.isConnected) return; const hand = document.createElement('div'); hand.className = 'hand'; hand.style.cssText = 'opacity:0;z-index:3;transition:left .2s,top .2s,opacity .3s'; hand.innerHTML = HAND;
      cur = view(root.querySelector('#fld'), K, L, { demo: true, me: 'me', av: { me: av, pal: av2 }, names: { pal: 'خويك' }, now, frame(t) {
        const got = w.got.me, home = L.bay.me, his = L.bay.pal, k = w.carry.me; let to = null; if (t > 900) to = k >= 0 ? [home.x + 1, home.z] : !got ? [1, 4] : got < 2 ? [his.x, his.z] : null; if (got >= 1 && t < 4600 && k < 0) to = null;
        const dir = (B, p, s) => { if (!p) return { x: 0, y: 0 }; const x = p[0] - B.x, z = p[1] - B.z, l = Math.hypot(x, z); return l < .3 ? { x: 0, y: 0 } : { x: x / l, y: z / l, k: s }; }; inp.me = dir(T.me, to, .95); inp.pal = dir(T.pal, t < 1400 ? null : w.got.pal < 3 ? (w.carry.pal >= 0 ? [-1.4, -6] : [2.6, -5.6]) : null, .55);
        ids.forEach((i) => { drive(T[i], L, t, inp[i], [], w.carry[i] >= 0); if (i === 'me' || w.carry[i] < 0) { const v = want(L, w, i, T[i], t); if (v && !(i === 'pal' && v.q === 0 && v.to !== 'pal')) { push(v); Snd.play(v.q ? 'stamp' : 'lid', i === 'me' ? .8 : .2); if (i === 'me' && v.q === 1) { cur.pop(home.x, home.z, '+1', 'gold', 1100); cur.puff(home.x - 1.6, .6, home.z); } if (i === 'me' && v.to === 'pal') { cur.pop(his.x, his.z, 'سرقتها!', 'red', 1400); st(2); } if (i === 'me' && v.q === 0 && v.to === 'me') st(1); } } });
        hand.style.opacity = to ? 1 : 0; hand.style.left = 50 + inp.me.x * 9 + '%'; hand.style.top = 82 + inp.me.y * 6 + '%'; cur.say(k >= 0 ? 'ودّها لموقفك!' : '', 'go');
        return { st: w, tr: ids.map((i) => ({ id: i, me: i === 'me', av: i === 'me' ? av : av2, x: T[i].x, z: T[i].z, a: T[i].a, vx: T[i].vx, vz: T[i].vz, live: true, win: i === 'me' && w.got.me > 1 })) }; } });
      cur.F.append(hand);
    }).catch((e) => console.warn('[khabsa] 3d', e && e.message));
    return V;
  }

  Core.reg({ lead: true,
    id: 'lift', name: 'سائق الرافعة', time: TIME, ui: UI, demo, rank, STEPS,
    vs: { tip: 'اسرق من مواقف الخصم بس، ونزّل كرتونتك في أي موقف لفريقك', unit: 'كرتونة', score: (s, a) => Core.sum(s, (i) => (a && a[i] && a[i].f ? a[i].f.n : eng && eng.L.bay[i] ? score(eng.L, eng.st, i) : 0)) },
    done: (x) => !!(x && x.f), badge: (x, i) => (x && x.f ? x.f.n : eng && eng.L.bay[i] ? score(eng.L, eng.st, i) : ''),
    RULES: ['سق رافعتك نحو كرتونة وتشيلها لحالها، وودّها لموقفك اللي بلونك', 'تقدر تسرق من موقف غيرك: ادخله وتطلع معك كرتونة', 'اصدم اللي شايل كرتونة بقوة وتطيح منه', 'بنص الوقت تنزل كرتونة ذهبية بثنتين. الأول أكثرهم كراتين، وعند التساوي من وصل عدده قبل'],
    T: { layout, replay, want, drive, think, truck, start, score, result, rank, inBay, END, GOLD, HX }
  });
})();
