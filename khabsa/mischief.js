/* =========================================================
   خبصة | ارجع شاغب: من يخرج من ألعاب البقاء يرمي على الباقين
   مرة واحدة لكل الألعاب، وكل لعبة تضبط نصف قطر الإصابة والدفعة.
   الرمية يكتبها صاحبها، والإصابة يحكم بها جهاز المرمي عليه (والقائد عن الآليين):
     s/500.. = { t وقت الوقوع, x, y مكانه, j رقم الهدف في actOf }
     s/750.. = { t, j رقم الرامي, i رقم رميته }     يكتبها المصاب
   الحساب (3 إصابات = نقطة) في Core.mischief حتى يتفق عليه الجميع.
   ========================================================= */
window.Mischief = (() => {
  'use strict';
  const { shot: S0, hit: H0, need: NEED } = Core.MIS, FLY = 1050, CD = 4000, REST = 1500, SIT = 2300; // زمن الطيران، الراحة بين الرميات، حماية المصاب، أول رمية بعد الخروج
  const r2 = (v) => Math.round(v * 100) / 100, pick = (a) => a[Math.random() * a.length | 0];
  const buzz = (n) => { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(n); } catch { /* تجاهل */ } };
  const RULE = 'من يخرج يشاغب: كل 4 ثوانٍ يرمي على لاعب، ومن أصاب 3 مرات له نقطة';
  // سطر النتيجة: «ونقطة شغب»
  const tag = (c, i) => { const f = c.a && c.a[i] && c.a[i].f, n = f && !f.o && !c.s.duel ? Core.mischief(c.s, c.a)[i] || 0 : 0; return n >= NEED ? '، ونقطة شغب' : ''; };

  /* play(c, o): o = { K, S, F ساحة اللمس, under شريط التعليمات, y ارتفاع الأرض, r نصف قطر الإصابة,
       seat(id) → { x, y, z } مكان الخارج, push(id, x, z) دفعة باتجاه الوحدة, keep(x, z) → [x, z] داخل الساحة, pop(x, z, نص, صنف, مدة) }
     ترجع { tick(t, L), dodge(id, t), stop() } و L = [{ id, me, x, z, vx, vz, out, off }] */
  function play(c, o) {
    const { K, S, F } = o, { T, C } = K, all = Core.actOf(c.s), idx = (i) => all.indexOf(i), act = (i) => (c.a && c.a[i]) || {}, R = o.r;
    const fly = {}, rest = {}, sat = {}, mind = {}, used = {}, got = {}; let L = [], now = 0, on = false, live = true, said = null, dots = -1;
    const alive = () => L.filter((a) => !a.out && !a.off), foes = (id) => alive().filter((a) => Core.foe(c.s, id, a.id)), few = Core.vs(c.s) ? 1 : 2, isOut = (i) => { const f = act(i).f; return !!(f && !f.o); };
    const shots = (i) => { const s = act(i).s || {}, r = []; for (let n = 0; s[S0 + n]; n++) r.push(s[S0 + n]); return r; };
    const can = (i, a) => { const l = shots(i), z = l[l.length - 1]; return !(z && all[z.j] === a.id) || (few === 1 && foes(i).length < 2); }; // لا يُرمى اللاعب نفسه مرتين متتاليتين

    /* ---------- القطع: إسفنجة أو كرتونة، وظل يحذّر ---------- */
    const bag = [[], [], []], disc = (r0, r1, col, y, op) => { const m = new T.Mesh(r0 ? new T.RingGeometry(r0, r1, 30) : new T.CircleGeometry(r1, 30), new T.MeshBasicMaterial({ color: col, transparent: op < 1, opacity: op, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = 3 + y; return m; };
    const make = [
      () => { const g = K.group(K.box(.82, .42, .56, '#F7C94B', .06)); [[-.2, .1], [.15, -.12], [.26, .14], [-.05, .02]].forEach(([x, z]) => { const d = K.box(.12, .02, .12, '#D99A2B', 0); d.position.set(x, .22, z); g.add(d); }); return K.group(K.bake(g)); },
      () => K.group(K.bake(K.at(K.crate(.86, .66, .74), 0, -.33, 0))),
      () => { const g = K.group(disc(0, R, C.ink, .07, .3)), q = K.group(disc(R * .9, R * 1.02, C.red, .09, 1), disc(R * .84, R * 1.08, C.ink, .08, 1)); g.add(q); g.q = q; return g; }];
    const take = (k) => { const m = bag[k].pop() || S.add(make[k]()); m.visible = true; return m; }, drop = (k, m) => { m.visible = false; m.scale.setScalar(1); bag[k].push(m); };

    function launch(id, n, v) { // رمية وصلت من القاعدة (أو مني)
      const p = fly[id + n] = { id, n, v, end: v.t < now - 250 }; if (p.end) return; const a = o.seat(id); p.from = a ? [a.x, a.y + 1, a.z] : [0, 6, 12]; p.t0 = v.t - FLY; p.k = n % 2; p.m = take(p.k); p.s = take(2); p.s.position.set(v.x, o.y, v.y); p.roll = {}; Snd.play('cloth', id === c.me ? .8 : .3, 1.4);
    }
    function land(p) { // وقعت: كل من أحركه وهو داخل الظل يُصاب
      p.hit = false; const l = Math.hypot(p.v.x - p.from[0], p.v.y - p.from[2]) || 1, ux = (p.v.x - p.from[0]) / l, uz = (p.v.y - p.from[2]) / l;
      alive().forEach((a) => { if (Core.mate(c.s, p.id, a.id) || Math.hypot(a.x - p.v.x, a.z - p.v.y) > R + .12) return; p.hit = true;
        if (!(a.me || (c.boss() && c.p[a.id] && c.p[a.id].b)) || now - (rest[a.id] || -9e3) < REST) return; rest[a.id] = now;
        const s = act(a.id).s || {}; let n = got[a.id] || 0; while (s[H0 + n]) n++; got[a.id] = n + 1; if (n < 240) (a.me ? c.submit('s/' + (H0 + n), { t: Math.round(now), j: idx(p.id), i: p.n }) : c.put(a.id, 's/' + (H0 + n), { t: Math.round(now), j: idx(p.id), i: p.n }));
        o.push(a.id, ux, uz); if (a.me) { buzz([30, 20, 30]); S.shake(.22); o.pop(a.x, a.z, `${c.nm(p.id)} يشاغبك!`, 'mini red', 1300); } });
      S.puff(p.v.x, o.y + .3, p.v.y, p.k ? ['#D9A566', '#F2E3B6'] : ['#A9E0F8', '#fff', '#F7C94B'], p.hit ? 9 : 5, p.hit ? 4 : 2.4); Snd.play(p.k ? 'lid' : 'splash', p.hit ? .7 : .35, p.k ? 1.2 : 1.6);
    }
    const throwAt = (id, a, wild) => { // التسديد أمام الهدف حيث يصل بعد ثانية إن لم ينتبه للظل
      const v = Math.hypot(a.vx || 0, a.vz || 0), k = v > .5 ? Math.min(4.6, v) / v : 0, e = wild ? 1.1 : 0, [x, z] = o.keep(a.x + (a.vx || 0) * k + (Math.random() - .5) * e, a.z + (a.vz || 0) * k + (Math.random() - .5) * e), n = Math.max(shots(id).length, used[id] || 0); if (n > 240) return; used[id] = n + 1;
      const w = { t: Math.round(now + FLY), x: r2(x), y: r2(z), j: idx(a.id) }; if (id === c.me) c.submit('s/' + (S0 + n), w); else c.put(id, 's/' + (S0 + n), w);
    };
    const wait = (id) => { const l = shots(id), z = l[l.length - 1]; return Math.max((sat[id] || 0) + SIT, z ? z.t - FLY + CD : 0) - now; };

    /* ---------- أنا المشاغب: لمسة واحدة على لاعب ---------- */
    let mineAt = 0;
    const tap = (e) => { if (!on || !live) return; if (e.preventDefault) e.preventDefault(); const l = foes(c.me); if (l.length < few || wait(c.me) > 0 || performance.now() - mineAt < 600) return;
      const b = F.getBoundingClientRect(), px = (e.clientX - b.left) / b.width * 100, py = (e.clientY - b.top) / b.height * 100, q = l.map((a) => { const [x, y] = S.toScreen(a.x, o.y + 1, a.z); return { a, d: Math.hypot((x - px) * b.width, (y - py) * b.height) }; }).sort((m, n) => m.d - n.d)[0];
      if (!can(c.me, q.a)) { o.pop(q.a.x, q.a.z, 'غيّر الهدف', 'mini', 900); Snd.play('tap1', .5, .7); return; } mineAt = performance.now(); throwAt(c.me, q.a); };
    const key = (e) => { if (e.code !== 'Space' || e.repeat || !on || (e.target && /INPUT|BUTTON/.test(e.target.tagName))) return; e.preventDefault(); const l = foes(c.me).filter((a) => can(c.me, a)); if (l.length && wait(c.me) <= 0 && performance.now() - mineAt > 600) { mineAt = performance.now(); throwAt(c.me, pick(l)); } };
    F.addEventListener('pointerdown', tap); addEventListener('keydown', key);
    const rings = [];
    function me() {
      const l = foes(c.me), w = isOut(c.me) && l.length >= few && now >= (sat[c.me] || 0) + SIT; if (w && !on) { on = true; const a = o.seat(c.me); o.pop(a ? a.x : 0, a ? a.z : 0, 'ارجع شاغب!', 'gold', 1700); Snd.play('stick', .8, 1.2); if (o.under) { o.under.hidden = false; o.under.className = 'under mis'; o.under.innerHTML = '<span></span><b role="img"><i></i><i></i><i></i></b>'; } }
      if (on && !w) { on = false; if (o.under) o.under.classList.add('off'); }
      const cd = on ? wait(c.me) : 1; rings.forEach((q) => { q.visible = false; });
      if (!on) return; if (cd <= 0) l.filter((a) => can(c.me, a)).forEach((a, i) => { const q = rings[i] || (rings[i] = S.add(K.group(disc(.92, 1.14, C.red, .1, 1), disc(.84, 1.22, C.ink, .09, 1)))); q.visible = true; q.position.set(a.x, o.y, a.z); q.scale.setScalar(K.still ? 1 : 1 + Math.sin(performance.now() / 130) * .1); });
      if (!o.under) return; const tx = cd <= 0 ? 'المس لاعبًا وارمِ عليه' : `الرمية الجاية بعد ${Math.ceil(cd / 1000)}`, n = Math.min(NEED, Core.mischief(c.s, c.a)[c.me] || 0);
      if (tx !== said) { said = tx; o.under.firstChild.textContent = tx; o.under.classList.toggle('go', cd <= 0); }
      if (n !== dots) { const b = o.under.lastChild; if (dots >= 0 && n > dots) { Snd.play(n === NEED ? 'win' : 'stamp', .7, 1.2); buzz(25); const a = o.seat(c.me); if (a) o.pop(a.x, a.z, n === NEED ? 'نقطة شغب!' : 'أصبته!', n === NEED ? 'gold' : 'mini', 1500); } dots = n; [...b.children].forEach((x, i) => x.classList.toggle('on', i < n)); b.setAttribute('aria-label', `أصبت ${n} من ${NEED}`); }
    }

    /* ---------- الآلي المشاغب ---------- */
    function bots() { if (!c.boss()) return; if (alive().length < 2) return; all.forEach((i) => { const l = foes(i); if (l.length < few) return; if (!c.p[i] || !c.p[i].b || !isOut(i)) return; const m = mind[i] || (mind[i] = { at: now + SIT + 400 + Math.random() * 2200 }); if (now < m.at || wait(i) > 0) return; m.at = now + CD + Math.random() * 2600; const q = l.filter((a) => can(i, a)); if (q.length) throwAt(i, pick(q), true); }); }

    function tick(t, list) {
      if (!live) return; now = t; L = list; all.forEach((i) => { if (isOut(i)) { if (sat[i] === undefined) sat[i] = t; shots(i).forEach((v, n) => { if (!fly[i + n]) launch(i, n, v); }); } });
      Object.values(fly).forEach((p) => { if (p.end) return; const u = (t - p.t0) / FLY, m = p.m;
        if (u < 1) { const k = Math.max(0, u); m.position.set(p.from[0] + (p.v.x - p.from[0]) * k, p.from[1] + (o.y + .3 - p.from[1]) * k + Math.sin(k * Math.PI) * 5.2, p.from[2] + (p.v.y - p.from[2]) * k); m.rotation.set(k * 9, k * 5, 0); p.s.q.scale.setScalar(1 + (1 - k) * .7); return; }
        if (!p.down) { p.down = true; if (t - p.v.t < 500) land(p); drop(2, p.s); }
        const w = (t - p.v.t) / 420; if (w >= 1) { p.end = true; drop(p.k, m); return; } m.position.set(p.v.x + w * .8, o.y + .3 + Math.sin(w * Math.PI) * .8, p.v.y + w * .5); m.scale.setScalar(1 - w * w * .9); });
      bots(); if (c.me) me();
    }
    // هل فوق هذا الآلي ظل؟ ثلثهم تقريبًا ينتبه ويبتعد
    const dodge = (id) => { const a = L.find((q) => q.id === id); if (!a) return null; for (const p of Object.values(fly)) { if (p.end || p.down || now < p.t0 + 380) continue; const x = a.x - p.v.x, z = a.z - p.v.y, d = Math.hypot(x, z); if (d > R + .35) continue; if (p.roll[id] === undefined) p.roll[id] = Math.random() < .35; if (p.roll[id]) return d > .1 ? { x: x / d, y: z / d } : { x: 1, y: 0 }; } return null; };
    return { tick, dodge, get on() { return on; }, stop() { if (!live) return; live = false; F.removeEventListener('pointerdown', tap); removeEventListener('keydown', key); } };
  }
  return { play, tag, RULE };
})();
