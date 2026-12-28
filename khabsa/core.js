/* =========================================================
   خبصة | قلب اللعبة: انتقال المراحل والنقاط (بلا واجهة ولا شبكة)
   دوال صافية: نفس المدخلات تعطي نفس النتيجة على كل جهاز.
   ========================================================= */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.Core = make();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // مدد المراحل بالميلي ثانية. مدة اللعب نفسها من ملف اللعبة (time)
  const T = { demo: 9500, show: 6500, board: 5000, last: 4500, grace: 3000 };
  // الألعاب المسجّلة: { id, time, rank(s, a) → { ord, place, ok, n }, done(a[id]) }
  const G = {}, reg = (g) => { G[g.id] = g; }, game = (s) => G[s.g];
  const NORMAL = [5, 3, 2], NORMAL_MIN = 1;   // نقاط الجولة العادية
  const FINAL = [10, 6, 4], FINAL_MIN = 2;    // نقاط الجولة الأخيرة
  const GAP = 5, LIFT = 3;                    // «لمّ الشمل»: من فرقه أكثر من GAP يُرفع قليلًا، وLIFT أقصى رفع
  const DUEL_MAX = 3;                         // أقصى محاولات الأخيرة بين اثنين
  /* إضافات تُكتب داخل gs مع أسماء الألعاب، فلا تتغير قواعد القاعدة:
     five «لعبة سريعة»: خمس ألعاب عشوائية تتبدل كل مباراة.  vs «وضع الفرق»: فريقان يتحديان. */
  const MODS = ['five', 'vs'], FIVE = 5;
  const TEAM = ['teamred0', 'teamblu1'];      // خانتا الفريقين في sc وgain وn، بجانب خانات اللاعبين
  const TPTS = 1, TLAST = 2;                  // جولة الفريق بنقطة، والأخيرة بنقطتين
  const MIS = { shot: 500, hit: 750, need: 3 }; // «ارجع شاغب»: خانات الرميات والإصابات في s، وكم إصابة بنقطة (mischief.js)

  // مولّد عشوائي ثابت من نص، حتى يتفق كل الأجهزة
  function rng(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, r) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // حجم الشخصية نسبةً إلى الساحة: كلما زاد العدد كبرت الساحات
  const room = (n) => (n <= 3 ? 1 : n <= 5 ? .92 : n <= 7 ? .84 : .76);
  const ids = (p) => Object.keys(p || {}).sort((a, b) => (Math.floor(p[a].j) - Math.floor(p[b].j)) || (a < b ? -1 : 1));
  const online = (p) => ids(p).filter((k) => p[k].on);
  const actOf = (s) => (s.act ? s.act.split(/[,|]/) : []);
  const has = (s, m) => (s.gs || '').split(',').includes(m);
  /* كسر رقم الدخول p.j يحمل شيئين، والترتيب لا يتأثر: الفريق (‎.25 الأول، ‎.5 الثاني)، ومن لم يُحدَّد فبالتناوب،
     وفوقه تتمّة شكل الكرتون وغطائه e (0 إلى 79) بخطوة ‎.0005 (انظر Cast.pack). إن ضاع الكسر بقي كرتون صالح من الثمانية الأولى */
  const STEP = .0005, frac = (j) => (j || 0) - Math.floor(j || 0), base = (f) => (f > .45 ? .5 : f > .2 ? .25 : 0);
  const flag = (x) => { const f = frac(x.j); return f > .2 && f < .3 ? 0 : f > .45 && f < .55 ? 1 : -1; };
  const extra = (j) => { const f = frac(j), e = Math.round((f - base(f)) / STEP); return e > 0 && e < 80 ? e : 0; };
  const withExtra = (j, e) => Math.floor(j) + base(frac(j)) + (e || 0) * STEP;
  const sides = (p) => { const o = {}; ids(p).forEach((k, i) => { const f = flag(p[k]); o[k] = f < 0 ? i % 2 : f; }); return o; };
  const withSide = (j, t) => Math.floor(j) + (t ? .5 : .25) + extra(j) * STEP;
  // في الجولة نفسها الفريقان في act: «لاعبو الأول|لاعبو الثاني»، فكل الألعاب تعرفهما من الحالة وحدها
  const sm = {}; const side = (s, id) => { const k = s.act || ''; if (!k.includes('|')) return -1; let m = sm[k]; if (!m) { m = sm[k] = {}; k.split('|').forEach((t, i) => t.split(',').forEach((x) => { m[x] = i; })); } return m[id] === undefined ? -1 : m[id]; };
  const vs = (s) => (s.act || '').includes('|');
  const mate = (s, a, b) => a !== b && vs(s) && side(s, a) === side(s, b);           // خويي في الفريق
  const foe = (s, a, b) => a !== b && !mate(s, a, b);                                 // خصم، وفي الوضع الفردي كل غيري خصم
  // مجموع كل فريق. الفريق الأنقص عددًا يُرفع بنسبة العدد حتى يكون التحدي عادلًا
  function sum(s, f) { const v = [0, 0], n = [0, 0]; actOf(s).forEach((i) => { const t = side(s, i); if (t < 0) return; v[t] += f(i) || 0; n[t]++; }); const m = Math.max(...n); return v.map((x, t) => Math.max(0, Math.min(9999, Math.round(n[t] ? x * m / n[t] : 0)))); }
  // مفتاح الجولة: رقم اللعبة - رقم الجولة - محاولة المواجهة
  const keyOf = (s) => `${s.gm}-${s.r}-${s.duel ? s.duel.i : 0}`;

  // المركز إلى نقاط: من لم يكمل اللعبة أو لم يلعبها يأخذ نقطة المشاركة
  function rankPts(rk, everyone, table, min) {
    const out = {}; everyone.forEach((id) => { const p = rk.place[id]; out[id] = p === undefined || !rk.ok[id] || p >= table.length ? min : table[p]; }); return out;
  }
  // «ارجع شاغب»: كم رمية أصابت لكل لاعب، من سجل المصابين. الرمية تُحسب مرة ولو أصابت اثنين
  function mischief(s, a) {
    const l = actOf(s), seen = {}, o = {};
    l.forEach((v) => { const x = (a && a[v] && a[v].s) || {}; Object.keys(x).forEach((k) => { const e = x[k]; if (+k < MIS.hit || !e || !l[e.j] || l[e.j] === v || seen[e.j + '-' + e.i]) return; seen[e.j + '-' + e.i] = 1; o[l[e.j]] = (o[l[e.j]] || 0) + 1; }); });
    return o;
  }
  // «لمّ الشمل» خفيف: من ابتعد عن الأول بأكثر من GAP يأخذ نصف الزائد، و3 كحد أقصى، ولا يلحق من كان أمامه
  function squeeze(sc) {
    const l = Object.keys(sc).sort((a, b) => sc[b] - sc[a]), o = {}; if (!l.length) return o; const m = sc[l[0]];
    l.forEach((k, i) => { const up = l.slice(0, i).reverse().find((x) => sc[x] > sc[k]), v = sc[k] + Math.min(LIFT, Math.floor(Math.max(0, m - sc[k] - GAP) / 2)); o[k] = up ? Math.max(sc[k], Math.min(v, o[up] - 1)) : v; });
    return o;
  }
  // من حولي في الحركة: خويي (m) لا يدفعني ولا أدفعه
  const kin = (s, me, l) => (vs(s) ? l.map((o) => (mate(s, o.id, me) ? Object.assign({}, o, { m: 1, vx: 0, vz: 0 }) : o)) : l);
  /* ألعاب البقاء: الفريق الذي بقي منه أكثر يفوز، والتساوي بمجموع الصمود. كل باقٍ بألف، والصمود كسر تحته.
     fin نهاية الجولة: من لم يكتب نتيجته حينها لا يُحسب باقيًا */
  const stand = (s, a, fin, T) => sum(s, (i) => { const f = a && a[i] && a[i].f; return (f ? f.o : !fin) ? 1000 : f ? Math.min(100, Math.max(0, f.t / T * 100)) : 0; });
  const left = (v) => v.map((x) => Math.floor(x / 1000));
  // نتيجة الفريقين في الجولة: من اللعبة نفسها (vs.score)، وإلا من مراكز لاعبيها
  function duelOf(s, a, rk, t = 0) { const g = game(s); if (g.vs && g.vs.score) return g.vs.score(s, a, !!rk, t); const r = rk || g.rank(s, a), n = actOf(s).length; return sum(s, (i) => (r.ok[i] ? n - r.place[i] : 0)); }
  function champs(sc, gain, p) { const d = sc[TEAM[0]] - sc[TEAM[1]] || ((gain && gain[TEAM[0]]) || 0) - ((gain && gain[TEAM[1]]) || 0), S = sides(p); return ids(p).filter((i) => !d || S[i] === (d > 0 ? 0 : 1)).join(','); }
  // رصيد كل الموجودين: القادم متأخرًا يبدأ بنقاط الأخير
  function seats(s, p) {
    const o = {}, have = ids(p).filter((k) => s.sc && s.sc[k] !== undefined);
    const low = have.length ? Math.min(...have.map((k) => s.sc[k])) : 0;
    ids(p).forEach((k) => { o[k] = s.sc && s.sc[k] !== undefined ? s.sc[k] : low; }); if (has(s, 'vs')) TEAM.forEach((k) => { o[k] = (s.sc && s.sc[k]) || 0; });
    return o;
  }

  function lobby(host, R, now, seed, gs) {
    return { v: 1, ph: 'lobby', gs: gs || 'golf', g: names(gs || 'golf')[0], gm: 1, r: 0, R, seed, t0: now, d: 0, host, at: now };
  }
  // لعبة هذه الجولة من القائمة المختارة، بلا تكرار حتى تنتهي القائمة
  function gameAt(s) {
    const five = has(s, 'five'), all = names(s.gs).filter((g) => G[g]), l = five ? shuffle(all, rng(s.seed + 'five' + s.gm)).slice(0, FIVE) : all, n = l.length, i = s.r + (s.duel ? s.duel.i : 0), o = shuffle(l, rng(s.seed + 'gs' + s.gm + '-' + Math.floor(i / n)));
    if (s.gm === 1 && i < n && !five) { o.splice(o.indexOf(l[0]), 1); o.unshift(l[0]); } // أول مباراة تبدأ بأول لعبة مختارة
    return o[i % n] || Object.keys(G)[0];
  }
  // خيار لعبة من القائمة: 'golf.1kz' ← رقم بأساس 36 (صفر إن لم يُختر)
  const opt = (s, g) => { const t = (s.gs || '').split(',').find((x) => x.split('.')[0] === g); return t && t.includes('.') ? parseInt(t.split('.')[1], 36) || 0 : 0; };
  const quick = () => Object.keys(G).filter((k) => !G[k].world);
  const names = (gs) => { const l = (gs || '').split(','); return l.includes('five') ? quick() : l.filter((x) => !MODS.includes(x)).map((x) => x.split('.')[0]); };
  const tag = (s) => s.gm * 100 + s.r + (s.duel ? s.duel.i * 30 : 0);   // علامة «تخطيت شرح هذه الجولة» (ولكل محاولة في المواجهة علامة، فقد تكون لعبة جديدة)
  const timeOf = (g, n) => (typeof g.time === 'function' ? g.time(n) : g.time);
  const step = (s, patch, now) => Object.assign({}, s, patch, { v: s.v + 1, t0: now, at: now });

  function start(s, p, now, demo) {
    const sc = {}; ids(p).forEach((k) => { sc[k] = 0; }); if (has(s, 'vs')) TEAM.forEach((k) => { sc[k] = 0; });
    return enter(Object.assign({}, s, { r: 0, sc, duel: null, res: null, win: null, dn: demo ? '' : s.dn || '' }), p, now);
  }
  // بداية جولة: شرح اللعبة إن لم تُشرح بعد في هذه الغرفة، ثم اللعب
  function enter(s, p, now) {
    const g = gameAt(s), dn = (s.dn || '').split(',').filter(Boolean), n = Object.assign({}, s, { g });
    if (dn.includes(g)) return play(n, p, now);
    return step(n, { ph: 'demo', d: G[g].demoTime || T.demo, dn: dn.concat(g).join(',') }, now);
  }
  function play(s, p, now) {
    let on = online(p);
    if (s.duel) { const d = Object.keys(s.duel.need); on = d.filter((k) => on.includes(k)); if (on.length < 2) return step(s, { ph: 'wait', d: 0 }, now); }
    if (on.length < 2) return step(s, { ph: 'wait', d: 0 }, now);
    if (has(s, 'vs')) { const S = sides(p), l = [0, 1].map((t) => on.filter((k) => S[k] === t)); if (!l[0].length || !l[1].length) return step(s, { ph: 'wait', d: 0 }, now); return step(s, { ph: 'play', act: l.map((x) => x.join(',')).join('|'), sc: seats(s, p), res: null, k: keyOf(s), d: timeOf(game(s), on.length) }, now); }
    // رجع الثاني بعد أن فاتته لحظة «لمّ الشمل»: تبقى الأخيرة مواجهة
    if (s.r === s.R - 1 && !s.duel && on.length === 2) { const sc = seats(s, p), q = Object.assign({}, s, { sc, duel: face(sc, on) }); return play(q, p, now); }
    return step(s, { ph: 'play', act: on.join(','), sc: seats(s, p), res: null, k: keyOf(s), d: timeOf(game(s), on.length) }, now);
  }
  // مواجهة أخيرة بين اثنين: المتقدم يكفيه فوز، والمتأخر يحتاج فوزين
  function face(sc, [a, b]) { return { i: 0, need: { [a]: sc[a] >= sc[b] ? 1 : 2, [b]: sc[b] >= sc[a] ? 1 : 2 } }; }
  function lastCall(s, p, now) {
    if (has(s, 'vs')) return step(s, { ph: 'last', d: T.last, sc: seats(s, p), duel: null, res: null }, now); // الفريقان بلا دفعة ولا مواجهة
    const sc = squeeze(seats(s, p)), on = online(p);
    const duel = on.length === 2 ? face(sc, on) : null;
    return step(s, { ph: 'last', d: T.last, sc, duel, res: null }, now);
  }
  function winners(sc, gain, p) {
    const k = Object.keys(sc).filter((x) => p[x]); if (!k.length) return '';
    const m = Math.max(...k.map((x) => sc[x])); let w = k.filter((x) => sc[x] === m);
    if (gain && w.length > 1) { const g = Math.max(...w.map((x) => gain[x] || 0)); w = w.filter((x) => (gain[x] || 0) === g); }
    return w.join(',');
  }
  function finish(s, p, now) {
    return step(s, { ph: 'end', d: 0, win: s.win || (has(s, 'vs') ? champs(seats(s, p), s.res && s.res.gain, p) : '') || winners(seats(s, p), s.res && s.res.gain, p) }, now);
  }
  function reveal(s, p, a, now) {
    const rk = game(s).rank(s, a), last = s.r === s.R - 1, base = seats(s, p);
    let gain = {}, duel = s.duel || null, win = null, done = true;
    if (duel) {
      const need = Object.assign({}, duel.need), [x, y] = rk.ord, w = rk.place[x] === rk.place[y] ? null : x;
      if (w) need[w] -= 1;
      if (w && need[w] === 0) win = w;
      else if (duel.i + 1 >= DUEL_MAX) win = Object.keys(need).filter((k) => need[k] === 1).join(',');
      done = !!win;
      ids(p).forEach((k) => { gain[k] = !done ? 0 : (win.split(',').includes(k) ? FINAL[0] : FINAL_MIN); });
      duel = { i: duel.i, need };
    } else gain = last ? rankPts(rk, ids(p), FINAL, FINAL_MIN) : rankPts(rk, ids(p), NORMAL, NORMAL_MIN);
    if (!duel && game(s).mis) { const h = mischief(s, a); Object.keys(h).forEach((k) => { const f = a[k] && a[k].f; if (h[k] >= MIS.need && f && !f.o && gain[k] !== undefined) gain[k] = Math.min(FINAL[0], gain[k] + 1); }); }
    let n = rk.n; if (vs(s)) { const v = duelOf(s, a, rk).map((x) => Math.max(0, Math.min(9999, Math.round(x) || 0))), w = last ? TLAST : TPTS, g = game(s).vs && game(s).vs.gain; n = Object.assign({}, rk.n); TEAM.forEach((k, i) => { n[k] = v[i]; gain[k] = g ? Math.min(10, v[i]) : v[i] >= v[1 - i] ? w : 0; }); } // gain: اللعبة التي يتبادل فيها الفريقان الدور تعطي نقاطها كما هي
    const sc = {}; Object.keys(base).forEach((k) => { sc[k] = base[k] + (gain[k] || 0); });
    const st = step(s, { ph: 'show', d: T.show, sc, duel, res: { ord: rk.ord.join(','), n, ok: rk.ok, gain, done } }, now);
    if (last && done) st.win = vs(s) ? champs(sc, gain, p) : win || winners(sc, gain, p);
    return st;
  }

  // هل اكتمل الجميع قبل انتهاء الوقت؟
  function ready(s, p, a) {
    if (s.ph === 'play') return actOf(s).every((k) => !p[k] || !p[k].on || game(s).done(a && a[k]));
    if (s.ph === 'demo') { const o = online(p).filter((k) => !p[k].b); return o.length > 0 && o.every((k) => p[k].rd === tag(s)); }
    if (s.ph === 'wait') {
      const on = online(p);
      if (has(s, 'vs')) { const S = sides(p); return [0, 1].every((t) => on.some((k) => S[k] === t)); }
      return s.duel ? Object.keys(s.duel.need).every((k) => on.includes(k)) : on.length >= 2;
    }
    return false;
  }
  // المرحلة التالية
  function next(s, p, a, now) {
    switch (s.ph) {
      case 'demo': return play(s, p, now);
      case 'play': return reveal(s, p, a, now);
      case 'show':
        if (s.r === s.R - 1) {
          if (s.res && s.res.done) return finish(s, p, now);
          return enter(Object.assign({}, s, { duel: { i: s.duel.i + 1, need: s.duel.need } }), p, now);
        }
        return step(s, { ph: 'board', d: T.board }, now);
      case 'board': {
        const n = Object.assign({}, s, { r: s.r + 1 });
        return n.r === n.R - 1 ? lastCall(n, p, now) : enter(n, p, now);
      }
      case 'last': return enter(s, p, now);
      case 'wait': return play(s, p, now);
      default: return null;
    }
  }
  function again(s, now, seed) {
    return step(s, { ph: 'lobby', d: 0, gm: s.gm + 1, r: 0, seed, sc: null, res: null, duel: null, win: null, act: null }, now);
  }

  return { MODS, FIVE, TEAM, TPTS, TLAST, has, flag, sides, withSide, extra, withExtra, side, vs, mate, foe, sum, kin, stand, left, duelOf, champs, quick, T, GAP, LIFT, MIS, mischief, room, opt, names, tag, gameAt, list: G, reg, game, rng, shuffle, ids, online, actOf, keyOf, rankPts, squeeze, seats, lobby, start, next, ready, finish, again };
});
