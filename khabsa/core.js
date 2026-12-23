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
  const ids = (p) => Object.keys(p || {}).sort((a, b) => (p[a].j - p[b].j) || (a < b ? -1 : 1));
  const online = (p) => ids(p).filter((k) => p[k].on);
  const actOf = (s) => (s.act ? s.act.split(',') : []);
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
  // رصيد كل الموجودين: القادم متأخرًا يبدأ بنقاط الأخير
  function seats(s, p) {
    const o = {}, have = ids(p).filter((k) => s.sc && s.sc[k] !== undefined);
    const low = have.length ? Math.min(...have.map((k) => s.sc[k])) : 0;
    ids(p).forEach((k) => { o[k] = s.sc && s.sc[k] !== undefined ? s.sc[k] : low; });
    return o;
  }

  function lobby(host, R, now, seed, gs) {
    return { v: 1, ph: 'lobby', gs: gs || 'golf', g: names(gs || 'golf')[0], gm: 1, r: 0, R, seed, t0: now, d: 0, host, at: now };
  }
  // لعبة هذه الجولة من القائمة المختارة، بلا تكرار حتى تنتهي القائمة
  function gameAt(s) {
    const l = names(s.gs).filter((g) => G[g]), n = l.length, i = s.r + (s.duel ? s.duel.i : 0), o = shuffle(l, rng(s.seed + 'gs' + s.gm + '-' + Math.floor(i / n)));
    if (s.gm === 1 && i < n) { o.splice(o.indexOf(l[0]), 1); o.unshift(l[0]); } // أول مباراة تبدأ بأول لعبة مختارة
    return o[i % n] || Object.keys(G)[0];
  }
  // خيار لعبة من القائمة: 'golf.1kz' ← رقم بأساس 36 (صفر إن لم يُختر)
  const opt = (s, g) => { const t = (s.gs || '').split(',').find((x) => x.split('.')[0] === g); return t && t.includes('.') ? parseInt(t.split('.')[1], 36) || 0 : 0; };
  const names = (gs) => (gs || '').split(',').map((x) => x.split('.')[0]);
  const tag = (s) => s.gm * 100 + s.r;   // علامة «تخطيت شرح هذه الجولة»
  const timeOf = (g, n) => (typeof g.time === 'function' ? g.time(n) : g.time);
  const step = (s, patch, now) => Object.assign({}, s, patch, { v: s.v + 1, t0: now, at: now });

  function start(s, p, now, demo) {
    const sc = {}; ids(p).forEach((k) => { sc[k] = 0; });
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
    // رجع الثاني بعد أن فاتته لحظة «لمّ الشمل»: تبقى الأخيرة مواجهة
    if (s.r === s.R - 1 && !s.duel && on.length === 2) { const sc = seats(s, p), q = Object.assign({}, s, { sc, duel: face(sc, on) }); return play(q, p, now); }
    return step(s, { ph: 'play', act: on.join(','), sc: seats(s, p), res: null, k: keyOf(s), d: timeOf(game(s), on.length) }, now);
  }
  // مواجهة أخيرة بين اثنين: المتقدم يكفيه فوز، والمتأخر يحتاج فوزين
  function face(sc, [a, b]) { return { i: 0, need: { [a]: sc[a] >= sc[b] ? 1 : 2, [b]: sc[b] >= sc[a] ? 1 : 2 } }; }
  function lastCall(s, p, now) {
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
    return step(s, { ph: 'end', d: 0, win: s.win || winners(seats(s, p), s.res && s.res.gain, p) }, now);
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
    const sc = {}; Object.keys(base).forEach((k) => { sc[k] = base[k] + (gain[k] || 0); });
    const st = step(s, { ph: 'show', d: T.show, sc, duel, res: { ord: rk.ord.join(','), n: rk.n, ok: rk.ok, gain, done } }, now);
    if (last && done) st.win = win || winners(sc, gain, p);
    return st;
  }

  // هل اكتمل الجميع قبل انتهاء الوقت؟
  function ready(s, p, a) {
    if (s.ph === 'play') return actOf(s).every((k) => !p[k] || !p[k].on || game(s).done(a && a[k]));
    if (s.ph === 'demo') { const o = online(p).filter((k) => !p[k].b); return o.length > 0 && o.every((k) => p[k].rd === tag(s)); }
    if (s.ph === 'wait') {
      const on = online(p);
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

  return { T, GAP, LIFT, MIS, mischief, room, opt, names, tag, gameAt, list: G, reg, game, rng, shuffle, ids, online, actOf, keyOf, rankPts, squeeze, seats, lobby, start, next, ready, finish, again };
});
