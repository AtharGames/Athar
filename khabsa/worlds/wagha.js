/* =========================================================
   خبصة | ساحة الوغى: معركة سيوف وسهام وتروس، ولكل فارس بار دم
   الفرسان من خيالنا في ساحة متخيّلة، ولا تمثّل غزوة ولا أحدًا. الإصابة نجوم وشرر بلا دم مرسوم.
     m = { x, y (= z في المشهد), a الاتجاه, k رقم الحركة × 8 + نوعها, b ترسه مرفوع }
     s/n سجل كل لاعب، يكتبه صاحبه:  {k:1 إصابة, t, j رقم المصاب, d الضرر, w 1 سيف 2 سهم, i رقم السهم, b صدّها, a اتجاه الدفع}
                                    {k:2 سهم انطلق, t, x, y, a}    {k:3 ضرر العاصفة, t, d}
     w/n قربة الماء رقم n: أول من يصلها  {id, t}
   الحكم كله replay(s, a, w): دالة صافية من السجلات، فكل جهاز يصل إلى الدم والنقاط نفسها.
   ========================================================= */
(() => {
  'use strict';
  const { cl, r2, wrap, pick, buzz } = Realm;
  const TIME = 100000, GO = 3400;                              // مدة الجولة، ولحظة «هجوم»
  const HP = 100, DOWN = 3000, SAFE = 2000;                    // الدم، كم يغيب من طاح، وحمايته بعد الرجوع
  const SP = 6.4, REACH = 2.55, ARC = 1.25;                    // السرعة، مدى السيف، ونصف زاويته
  const CUT = [22, 22, 34], GAPS = [360, 360, 720], COMBO = 820; // ضرر الضربات الثلاث، راحة كل ضربة، ومهلة التتابع
  const BOW = 18, SNIPE = 28, FAR = 11, FLY = 25, RANGE = 23, QUIV = 5, LOAD = 2100, NOCK = 520; // السهم: ضرره، وضرر البعيد، والسرعة والمدى والجعبة
  const STAM = 100, DRAIN = 20, REST = 34, TAKE = 24, BROKE = 1700; // الترس: طاقته وتنقص وهو مرفوع ومع كل صدّة
  const R0 = 19, R1 = 7, S0 = TIME - 30000, S1 = TIME - 8000, BURN = 6, TICK = 700; // العاصفة
  const EASY = .56;                                            // ضرر الآلي أخف من ضرر اللاعب
  const WAT = 7000, HEAL = 40;                                 // قربة ماء كل 7 ثوانٍ ترجّع 40
  const time = () => TIME, still = matchMedia ? matchMedia('(prefers-reduced-motion: reduce)').matches : false;
  const ring = (t) => R0 + (R1 - R0) * cl((t - S0) / (S1 - S0), 0, 1);

  /* ---------- الحكم ---------- */
  function replay(s, a, w) {
    const ids = Core.actOf(s), E = [], st = { hp: {}, back: {}, inv: {}, n: {}, dealt: {}, falls: {}, last: {}, by: {}, lead: null, ko: [], hurt: {} };
    ids.forEach((v, q) => { st.hp[v] = HP; st.back[v] = 0; st.inv[v] = GO; st.n[v] = st.dealt[v] = st.falls[v] = 0; const l = (a && a[v] && a[v].s) || {}; Object.keys(l).forEach((n) => { const e = l[n]; if (e && (e.k === 1 || e.k === 3)) E.push([e.t, q, +n, v, e]); }); });
    Object.keys(w || {}).forEach((i) => { const e = w[i]; if (e && e.id && ids.includes(e.id)) E.push([e.t, 99, +i, e.id, { k: 9, t: e.t }]); });
    E.sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]);
    const lead = () => { let b = null, m = 1; ids.forEach((v) => { if (st.n[v] > m) { m = st.n[v]; b = v; } else if (st.n[v] === m) b = null; }); return b; };
    E.forEach(([t, , n, v, e]) => { const to = e.k === 1 ? ids[e.j] : v; if (!to || st.back[to] > t) return;
      if (e.k === 9) { st.hp[to] = Math.min(HP, st.hp[to] + HEAL); return; }
      if (e.k === 1 && (to === v || st.back[v] > t || st.inv[to] > t)) return;
      const d = Math.min(st.hp[to], e.d); st.hp[to] -= d; st.last[to] = t; if (e.k === 1) { st.dealt[v] += d; st.by[to] = v; }
      if (st.hp[to] > 0) return;
      const crown = st.lead === to, by = e.k === 1 ? v : null; if (by) st.n[by] += crown ? 2 : 1; st.falls[to]++; st.back[to] = t + DOWN; st.inv[to] = t + DOWN + SAFE; st.hp[to] = HP; st.lead = lead(); st.ko.push({ t, to, by, crown, w: e.w || 0 }); });
    return st;
  }

  /* ---------- الساحة ---------- */
  const NAMES = ['ساحة الحصن', 'مخيّم الفرسان'], S = 23;
  function map(s) {
    const night = Core.opt(s, 'wagha') === 1, r = Core.rng(s.seed + 'wg' + s.gm), solid = [], put = (o) => { solid.push(o); return o; }, at = { night, wall: [], crate: [], barrel: [], hay: [], fire: [], rock: [] };
    at.well = put({ x: 0, z: 0, r: 1.15, h: night ? 1.4 : 1.6 });
    const n = 4, a0 = r() * 1.57; for (let i = 0; i < n; i++) { const a = a0 + i * 1.5708, q = 6.6, f = Math.abs(Math.sin(a)) > .7; at.wall.push(put({ x: Math.sin(a) * q, z: Math.cos(a) * q, w: f ? .8 : 3.4, d: f ? 3.4 : .8, h: 1.7 })); }
    const far = (x, z, m) => solid.every((o) => Math.hypot(o.x - x, o.z - z) > (o.r || Math.max(o.w, o.d) / 2) + m), some = (l, k, q0, q1, m, mk) => { for (let i = 0, g = 0; i < k && g < 200; g++) { const a = r() * 6.283, q = q0 + r() * (q1 - q0), x = Math.sin(a) * q, z = Math.cos(a) * q; if (!far(x, z, m)) continue; l.push(put(mk(x, z))); i++; } };
    some(at.crate, 5, 9.3, 13.2, 2.3, (x, z) => ({ x, z, w: 1.6, d: 1.6, h: 1.7 })); some(at.hay, 3, 8.5, 13.4, 2.3, (x, z) => ({ x, z, r: .95, h: 1.5 })); some(at.barrel, 5, 3.6, 14, 1.8, (x, z) => ({ x, z, r: .5, h: 1.2 })); some(at.rock, 3, 9.5, 13.8, 2, (x, z) => ({ x, z, r: .8, h: 1.3 }));
    at.fire = night ? [[-10.5, -10.5], [10.5, -10.5], [-10.5, 10.5], [10.5, 10.5]].map(([x, z]) => ({ x, z })) : []; at.fire.forEach((f) => { solid.forEach((o, i) => { if (Math.hypot(o.x - f.x, o.z - f.z) < 2.6) o.gone = 1; }); }); ['crate', 'hay', 'barrel', 'rock'].forEach((k) => { at[k] = at[k].filter((o) => !o.gone); }); const sol = solid.filter((o) => !o.gone); at.fire.forEach((f) => sol.push({ x: f.x, z: f.z, r: .7, h: 1 }));
    const M = Realm.index({ S, solid: sol, at, cell: 1.2 }); M.spots = [...Array(24)].map(() => { for (let g = 0; g < 60; g++) { const a = r() * 6.283, q = 3 + r() * 9, x = Math.sin(a) * q, z = Math.cos(a) * q; if (M.free(x, z, .9)) return [x, z]; } return [0, 2.4]; });
    const fix = M.fix; M.fix = (o, q) => { fix(o, q); const d = Math.hypot(o.x, o.z), L = R0 - .3; if (d > L) { o.x *= L / d; o.z *= L / d; } }; return M;
  }
  // كل فارس له خيمة على الطرف، ويرجع لها
  // وفي وضع الفرق خيام كل فريق متجاورة في جهة
  function start(s, id) { const l = Core.vs(s) ? Core.actOf(s) : Core.shuffle(Core.actOf(s), Core.rng(s.seed + s.k + 'sp')), i = Math.max(0, l.indexOf(id)), a = (i + .5) / l.length * 6.283 + (Core.vs(s) ? s.r * 1.57 : 0), q = R0 - 2.6; return [Math.sin(a) * q, Math.cos(a) * q, wrap(a + 3.1416)]; }
  const water = (t) => { const o = []; for (let i = 0; ; i++) { const b = 9000 + i * WAT; if (b > t) return o; if (t - b < 26000 && b < TIME - 9000) o.push(i); } };

  /* ---------- اللعب ---------- */
  let cur = null, gen = 0;
  const plays = (c) => !!c.me && Core.actOf(c.s).includes(c.me);
  function engine(c) {
    const s = c.s, ids = Core.actOf(s), M = map(s), now = () => c.now() - s.t0, act = (i) => (c.a && c.a[i]) || {}, Tr = Live.track(190), me = plays(c) ? c.me : null, U = {}, fin = {}, seq = {};
    const X = { c, s, ids, M, me, now, act, U, Tr, st: replay(s, c.a, c.w), log: '', bots: {}, on: {}, live: true };
    const spot = (id) => { const p = act(id).m, q = start(s, id); return p ? Realm.body(p.x, p.y, p.a) : Realm.body(q[0], q[1], q[2]); };
    // حال الفارس الذي يحسبه هذا الجهاز (أنا، والآليون عند القائد)
    const unit = (id) => U[id] || (U[id] = { id, B: spot(id), k: (act(id).m && act(id).m.k) || 0, st: STAM, brk: 0, sh: 0, q: QUIV, ql: 0, cut: 0, cutT: -9999, nx: 0, bow: 0, kx: 0, kz: 0, fly: [], swing: null, burn: 0, back: X.st.back[id] || 0, seen: 0, f: {} });
    X.unit = unit; X.at = (id) => { const u = U[id]; if (u && (id === me || c.boss())) return { x: u.B.x, z: u.B.z, a: u.B.a, m: { k: u.k, b: u.sh ? 1 : 0 } }; const q = Tr.at(id) || act(id).m; if (q) return { x: q.x, z: q.y, a: q.a || 0, m: q }; const p = start(s, id); return { x: p[0], z: p[1], a: p[2], m: {} }; };
    const slot = (id) => { const l = Object.keys(act(id).s || {}).map(Number), n = Math.max(seq[id] || 0, l.length ? Math.max(...l) + 1 : 0); seq[id] = n + 1; return n; }; // قد يكون غيري كتب عنه وأنا غايب
    const write = (id, e) => { const n = slot(id); if (n > 990) return -1; id === c.me ? c.submit('s/' + n, e) : c.put(id, 's/' + n, e); return n; };
    X.sync = () => { let k = ''; ids.forEach((i) => { if (i !== me) Tr.push(i, act(i).m); const l = act(i).s; k += (l ? Object.keys(l).length : 0) + ','; }); k += Object.keys(c.w || {}).length; if (k === X.log) return; X.log = k; const was = X.st; X.st = replay(s, c.a, c.w); if (X.news) X.news(was, X.st); };
    const down = (id, t) => X.st.back[id] > t, ghost = (id, t) => X.st.inv[id] > t; X.down = down; X.ghost = ghost;
    const hit = (id, to, d, w, i, dir, t) => { const q = X.at(to), blk = q.m.b && Math.abs(wrap(dir + 3.1416 - q.a)) < 1.45 ? 1 : 0; write(id, { k: 1, t: Math.round(t), j: ids.indexOf(to), d: blk ? (w === 1 ? 3 : 0) : c.p[id] && c.p[id].b ? Math.round(d * EASY) : d, w, i: i || 0, b: blk, a: r2(dir) }); X.sync(); return blk; };
    // يصيب من أمامه: far السهم يحتاج طريقًا مفتوحًا
    const clear = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / .4); for (let i = 1; i < n; i++) if (M.tall(x0 + (x1 - x0) * i / n, 1.15, z0 + (z1 - z0) * i / n)) return false; return true; };
    const foes = (id, t) => ids.filter((i) => Core.foe(s, i, id) && !down(i, t) && c.p[i] && !(act(i).f)).map((i) => { const q = X.at(i), b = U[id].B, dx = q.x - b.x, dz = q.z - b.z; return { i, q, d: Math.hypot(dx, dz), a: Math.atan2(dx, dz) }; });
    X.foes = foes; X.clear = clear;
    X.sword = (id, t, dir) => { const u = unit(id); if (t < GO || t < u.nx || down(id, t) || t < u.bow || u.sh) return false; const c0 = t - u.cutT < COMBO ? (u.cut + 1) % 3 : 0, l = foes(id, t).filter((f) => f.d < 3.9 && Math.abs(wrap(f.a - (dir === undefined ? u.B.a : dir))) < 1.75).sort((a, b) => a.d - b.d)[0];
      if (l) u.B.a = l.a; else if (dir !== undefined) u.B.a = dir; u.cut = c0; u.cutT = t; u.nx = t + GAPS[c0]; u.k = ((u.k >> 3) + 1) * 8 + 1 + c0; const p = l && l.d > 1.5 ? Math.min(7.5, (l.d - 1.2) * 6) : 2.2; u.kx += Math.sin(u.B.a) * p; u.kz += Math.cos(u.B.a) * p; u.swing = { t: t + (c0 === 2 ? 170 : 105), c: c0 }; return true; };
    X.shoot = (id, t, dir) => { const u = unit(id); if (t < GO || down(id, t) || t < u.bow || t < u.nx - 200 || u.sh) return false; if (u.q < 1) return 'dry'; const f0 = dir === undefined ? u.B.a : dir, l = foes(id, t).filter((f) => f.d < RANGE - 2 && !ghost(f.i, t)).map((f) => (f.w = f.d + Math.abs(wrap(f.a - f0)) * 5 + (clear(u.B.x, u.B.z, f.q.x, f.q.z) ? 0 : 14), f)).sort((a, b) => a.w - b.w)[0];
      let a = f0; if (l && (l.w < 26)) { const v = X.vel ? X.vel(l.i) : [0, 0], k = l.d / FLY * .75; a = Math.atan2(l.q.x + v[0] * k - u.B.x, l.q.z + v[1] * k - u.B.z); } a += u.aim || 0; u.B.a = wrap(a); u.q--; if (!u.ql) u.ql = t + LOAD; u.bow = t + NOCK; u.k = ((u.k >> 3) + 1) * 8 + 4; u.shot = { t: t + 130, a: u.B.a }; return true; };
    X.guard = (id, on, t) => { const u = unit(id); on = on && t > u.brk && t > GO - 1500 && !down(id, t) && t > u.nx - 260 ? 1 : 0; u.sh = on; };
    function advance(u, ix, iz, t, dt) { // خطوة واحدة لفارس يملكه هذا الجهاز
      const id = u.id, B = u.B; const bk = X.st.back[id]; if (bk !== u.back) { if (bk > u.back) { u.sh = 0; u.swing = u.shot = null; u.dead = 1; } u.back = bk; }
      if (bk > t) { u.kx *= .9; u.kz *= .9; return; } if (u.dead) { u.dead = 0; const p = start(s, id); B.x = p[0]; B.z = p[1]; B.a = p[2]; B.vx = B.vz = u.kx = u.kz = 0; u.st = STAM; u.q = QUIV; u.ql = 0; u.fresh = 1; }
      const f = act(id).s || {}; ids.forEach((v) => { const l = act(v).s || {}; const n0 = u.f[v] || 0; let n = n0; while (l[n] !== undefined) { const e = l[n]; if (e.k === 1 && ids[e.j] === id && t - e.t < 1200 && v !== id) { const p = e.b ? 4 : e.w === 2 ? 5 : e.d > 30 ? 12 : 6.5; u.kx += Math.sin(e.a) * p; u.kz += Math.cos(e.a) * p; if (e.b) { u.st -= TAKE; if (u.st <= 0) { u.st = 0; u.brk = t + BROKE; u.sh = 0; if (X.broke) X.broke(id); } } } if (e.k === 1 && v === id && e.b && t - e.t < 1200 && e.w === 1) { u.kx -= Math.sin(e.a) * 7; u.kz -= Math.cos(e.a) * 7; u.nx = Math.max(u.nx, t + 520); } n++; } u.f[v] = n; });
      const v = t < GO ? 0 : u.sh ? SP * .42 : t < u.bow ? SP * .45 : t < u.cutT + 200 ? SP * .5 : SP, a0 = B.a; Realm.walk(B, M, v ? ix : 0, v ? iz : 0, v || 1, dt); if (t < u.cutT + 260 || t < u.bow) B.a = a0;
      const e = Math.exp(-dt * 7); if (Math.abs(u.kx) + Math.abs(u.kz) > .05) { B.x += u.kx * dt; B.z += u.kz * dt; M.fix(B); } u.kx *= e; u.kz *= e;
      u.st = u.sh ? Math.max(0, u.st - DRAIN * dt) : Math.min(STAM, u.st + REST * dt); if (u.sh && u.st <= 0) { u.sh = 0; u.brk = t + BROKE; if (X.broke) X.broke(id); }
      if (u.ql && t >= u.ql) { u.q++; u.ql = u.q < QUIV ? t + LOAD : 0; }
      if (u.swing && t >= u.swing.t) { const c0 = u.swing.c; u.swing = null; let any = 0, bl = 0; foes(id, t).forEach((q) => { if (q.d > REACH + (c0 === 2 ? .35 : 0) || (c0 < 2 && q.d > .7 && Math.abs(wrap(q.a - B.a)) > ARC) || ghost(q.i, t) || !clear(B.x, B.z, q.q.x, q.q.z)) return; any++; bl += hit(id, q.i, CUT[c0], 1, 0, q.a, t); }); if (X.landed) X.landed(id, any, bl, c0); }
      if (u.shot && t >= u.shot.t) { const a = u.shot.a; u.shot = null; const n = write(id, { k: 2, t: Math.round(t), x: r2(B.x + Math.sin(a) * .7), y: r2(B.z + Math.cos(a) * .7), a: r2(a) }); if (n >= 0) u.fly.push({ n, t, x: B.x + Math.sin(a) * .7, z: B.z + Math.cos(a) * .7, a, l: 0 }); }
      u.fly = u.fly.filter((p) => { const L = Math.min(RANGE, (t - p.t) / 1000 * FLY); while (p.l < L) { p.l += .3; const x = p.x + Math.sin(p.a) * p.l, z = p.z + Math.cos(p.a) * p.l; if (M.tall(x, 1.15, z)) return false; const q = ids.find((i) => { if (!Core.foe(s, i, id) || down(i, t) || ghost(i, t) || !c.p[i]) return false; const o = X.at(i); return Math.hypot(o.x - x, o.z - z) < .82; }); if (q) { hit(id, q, p.l > FAR ? SNIPE : BOW, 2, p.n, p.a, t); return false; } } return L < RANGE; });
      if (t > S0 && t < TIME && t > u.burn && !ghost(id, t) && Math.hypot(B.x, B.z) > ring(t) + .3) { u.burn = t + TICK; write(id, { k: 3, t: Math.round(t), d: BURN }); X.sync(); }
      if (t < TIME) water(t).forEach((i) => { if ((c.w && c.w[i]) || X.on['w' + i]) return; const p = M.spots[i % M.spots.length]; if (X.st.hp[id] < HP && Math.hypot(p[0] - B.x, p[1] - B.z) < 1.35) { X.on['w' + i] = 1; c.share(i, { id, t: Math.round(t) }).then((ok) => { if (!ok) X.on['w' + i] = 0; X.sync(); }); } });
    }
    X.advance = advance;
    X.post = (u) => { const m = { x: r2(u.B.x), y: r2(u.B.z), a: r2(u.B.a), k: u.k, b: u.sh ? 1 : 0 }, k = JSON.stringify(m); if (k !== u.sent && c.live(u.id, m)) u.sent = k; };
    X.end = (id) => { if (fin[id] || act(id).f) return; fin[id] = 1; const z = X.st, f = { o: z.n[id] > 0 ? 1 : 0, n: Math.min(9999, z.n[id]), t: Math.min(99999, z.dealt[id]), d: Math.min(9999, z.falls[id]) }; id === c.me ? c.submit('f', f) : c.put(id, 'f', f); };
    X.ends = () => { X.sync(); ids.forEach((id) => { if (id === c.me || (c.boss() && (!c.p[id] || c.p[id].b || !c.p[id].on))) X.end(id); }); };
    // الآليون يتحركون عند القائد: مع كل إطار، أو بمؤقّت إن كانت الصفحة في الخلفية
    let last = null; X.tick = (inp, t) => { const dt = last === null ? 0 : cl((t - last) / 1000, 0, .5); last = t; X.lastTick = Date.now(); if (t < TIME + 200) { const n = Math.max(1, Math.ceil(dt / .05)); for (let k = 0; k < n; k++) { const tk = t - (n - 1 - k) * dt / n * 1000; if (me) advance(unit(me), inp.x, inp.y, tk, dt / n); if (c.boss()) Object.keys(X.bots).forEach((id) => { const m = X.bots[id], u = unit(id); if (Date.now() - u.seen > 1600) return; const v = brain(X, u, m, tk); advance(u, v[0], v[1], tk, dt / n); }); } if (me && !fin[me]) X.post(unit(me)); if (c.boss()) Object.keys(X.bots).forEach((id) => { if (Date.now() - unit(id).seen < 1600 && !fin[id]) X.post(unit(id)); }); } if (t > TIME + 350) X.ends(); };
    X.drive = (id, m) => { X.bots[id] = m; unit(id).seen = Date.now(); };
    return X;
  }

  /* ---------- الآلي: يقترب ويضرب، ويرمي من بعيد، ويصد أحيانًا، ويهرب للماء إذا خاف ---------- */
  function brain(X, u, m, t) {
    const B = u.B, st = X.st, r = Math.random, id = u.id; if (m.sk === undefined) { m.sk = .35 + r() * .5; m.love = r(); m.side = r() < .5 ? 1 : -1; } if (t < GO + m.sk * 500 || X.down(id, t)) { X.guard(id, false, t); return [0, 0]; }
    const l = X.foes(id, t), R = ring(t + 1500) - 1.6, d0 = Math.hypot(B.x, B.z), go = (x, z, stop) => { m.stop = stop || .9; return Realm.go(m, B, X.M, x, z, t) || [0, 0]; };
    if (t > (m.th || 0)) { m.th = t + 420 + r() * 380; const v = l.filter((f) => !X.ghost(f.i, t)).map((f) => (f.w = f.d + (f.i === m.foe ? -2.5 : 0) + (st.lead === f.i ? -3.5 : 0) + st.hp[f.i] * .03 + r() * 3, f)).sort((a, b) => a.w - b.w)[0]; m.foe = v ? v.i : null; m.thirst = st.hp[id] < 38 + m.love * 20 && r() < .8; m.shy = m.thirst && r() < .5; if (r() < .25) m.side *= -1; }
    if (d0 > R) return go(B.x * .4, B.z * .4, 1);
    const f = l.find((q) => q.i === m.foe), near = l.slice().sort((a, b) => a.d - b.d)[0];
    // ترس: إذا بدأ القريب يضرب أو سهم قادم
    if (near && t > (m.gd || 0) && u.st > 30) { const e = near.q.m.k || 0; if (e !== m.ek) { m.ek = e; if (near.d < 3.4 && (e & 7) < 4 && (e & 7) > 0 && r() < .16 + m.sk * .4) { m.gu = t + 380 + r() * 420; m.gd = m.gu + 700; } else if (near.d > 5 && (e & 7) === 4 && r() < .2 + m.sk * .3) { m.gu = t + 600; m.gd = m.gu + 900; } } }
    const g = t < (m.gu || 0); X.guard(id, g, t); if (g && near) { B.a = wrap(B.a + wrap(near.a - B.a) * .3); return [0, 0]; }
    if (m.thirst) { const w = water(t).filter((i) => !(X.c.w && X.c.w[i])).map((i) => X.M.spots[i % X.M.spots.length]).filter((p) => Math.hypot(p[0], p[1]) < R).sort((a, b) => Math.hypot(a[0] - B.x, a[1] - B.z) - Math.hypot(b[0] - B.x, b[1] - B.z))[0]; if (w) return go(w[0], w[1], .5); }
    if (!f) return d0 > 4 ? go(0, 2.4, 2) : [0, 0];
    if (f.d < 2.5 && t > (m.at || 0)) { u.B.a = f.a; if (X.sword(id, t, f.a)) m.at = t + (r() < .55 ? 380 : 620) + (1 - m.sk) * 420 * r(); }
    else if (f.d > 5 && f.d < 17 && u.q > 0 && t > (m.sh || 0) && X.clear(B.x, B.z, f.q.x, f.q.z)) { u.aim = (r() - .5) * (.34 - m.sk * .26); X.shoot(id, t, f.a); u.aim = 0; m.sh = t + 900 + r() * 1700; }
    if (m.shy && f.d < 8) return go(cl(B.x - Math.sin(f.a) * 6, -R, R), cl(B.z - Math.cos(f.a) * 6, -R, R), 1);
    if (f.d < 1.7) return [Math.cos(f.a) * m.side * .55, -Math.sin(f.a) * m.side * .55];
    if (f.d < 5 && X.clear(B.x, B.z, f.q.x, f.q.z)) return [Math.sin(f.a) * .95 + Math.cos(f.a) * m.side * .3, Math.cos(f.a) * .95 - Math.sin(f.a) * m.side * .3];
    return go(f.q.x, f.q.z, 1.3);
  }

  /* ---------- المشهد: يُبنى في wagha-view.js ---------- */
  const T0 = { TIME, GO, HP, DOWN, SAFE, REACH, ARC, FLY, RANGE, FAR, QUIV, STAM, R0, S0, S1, WAT, HEAL, LOAD, GAPS, ring, water, replay, map, start, NAMES, engine, brain };
  window.Wagha = Object.assign(window.Wagha || {}, T0);

  const secs = (n) => (n === 1 ? 'طيحة وحدة' : n === 2 ? 'طيحتين' : n < 11 ? `${n} طيحات` : `${n} طيحة`);
  function rank(s, a) {
    const l = Core.actOf(s), z = replay(s, a, null), v = {}, n = {}; l.forEach((i) => { const f = a && a[i] && a[i].f, q = f || { n: z.n[i], t: z.dealt[i], d: z.falls[i] }; n[i] = Math.min(9999, q.n); v[i] = q.n * 1e6 + Math.min(9999, q.t) * 100 - Math.min(99, q.d) + (f ? 0 : -.5); });
    return Object.assign(Realm.tidyRank(l, v, (i, p) => p === 0 || n[i] > 0), { n });
  }
  const UI = {
    get cur() { return cur; },
    stop() { gen++; const X = cur; cur = null; if (X) { X.live = false; clearInterval(X.iv); if (X.pad) X.pad.stop(); if (X.off) X.off(); if (X.V) X.V.stop(); } if (window.Wagha.demoStop) window.Wagha.demoStop(); },
    html: () => '<div id="fld"></div>',
    play(c, el) {
      UI.stop(); const my = gen, X = cur = engine(c), box = el.querySelector('#fld'), zero = { x: 0, y: 0 }; c.onTimeout(() => {}); X.iv = setInterval(() => { if (Date.now() - (X.lastTick || 0) > 260) X.tick(X.pad || zero, X.now()); }, 130);
      const dead = () => { if (my === gen && box.isConnected) box.innerHTML = '<div class="field big" style="position:fixed;display:grid;place-items:center;padding:24px"><h2 class="c">جوالك ما يدعم العالم ثلاثي الأبعاد</h2></div>'; };
      if (!W3.ok()) return dead(); W3.load().then((K) => { if (my === gen && box.isConnected) window.Wagha.open(X, box, K); }).catch((e) => { console.warn('[khabsa] 3d', e && e.message); dead(); });
    },
    update() { if (cur) cur.sync(); },
    bot(c, id, m, late) { if (cur && cur.c.s.k === c.s.k) cur.drive(id, m); },
    show(c) { const S1 = c.s.res, o = S1.ord.split(','), top = o[0], n = S1.n[top] || 0, me = c.me && S1.n[c.me] !== undefined, f = (i) => (c.a && c.a[i] && c.a[i].f) || { n: S1.n[i] || 0, d: 0 };
      return Realm.board(c, !n ? 'ما طاح أحد!' : me && top === c.me ? 'فارس الساحة أنت!' : `فارس الساحة ${c.nm(top)}!`, (i) => { const q = f(i); return `${q.n ? 'طيّح ' + (q.n === 1 ? 'مرة' : q.n === 2 ? 'مرتين' : q.n + (q.n < 11 ? ' مرات' : ' مرة')) : 'ما طيّح أحد'}${q.d ? `، وطاح ${q.d}` : '، وما طاح'}`; }); }
  };
  const STEPS = ['سيفك للقريب', 'وسهمك للبعيد', 'وترسك يصدّ عنك'];
  Core.reg({ id: 'wagha', world: true, places: NAMES, name: 'ساحة الوغى', sub: 'سيوف وسهام', time, ui: UI, demo: (...a) => window.Wagha.demo(...a), demoTime: 11000, rank, STEPS, vs: { tip: 'سيفك وسهمك ما يأذي خويك. الفريق الأكثر طيحات يفوز', unit: 'طيحات', score: (s, a) => { const r = rank(s, a); return Core.sum(s, (i) => r.n[i]); } }, done: (x) => !!(x && x.f), badge: () => '',
    RULES: ['زر السيف للقريب، وثلاث ضربات ورا بعض آخرها دورة قوية', 'زر القوس يرمي أقرب واحد قدامك، والسهم من بعيد أقوى. معك 5 أسهم وترجع لحالها', 'اضغط مطوّلًا على الترس يصدّ اللي قدامك، وله طاقة وينكسر إذا خلصت', 'إذا خلص بار الدم تطيح وترجع من خيمتك بعد 3 ثوانٍ، وقربة الماء ترجّع لك دم', 'كل طيحة بنقطة، والمتصدّر فوقه راية ذهبية وطيحته بنقطتين', 'آخر 30 ثانية العاصفة تضيّق الساحة، فادخل النص'],
    T: Object.assign({ secs }, T0) });
})();
