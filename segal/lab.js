/* =========================================================
   سِجَال | عدّة الفقرات الجديدة (تُحمَّل بعد games.js وقبل app.js و play.js)
   كل فقرة جديدة في ملف lab-<الاسم>.js وتسجّل نفسها بـ FZ_LAB.reg، دون تعديل games.js.
   القناة الحية: فقرة live تكتب تقدّم كل لاعب أثناء اللعب في sg/<الجولة>/<المشارك> (حتى ٤٠ حرفًا)،
   والقواعد المنشورة تسمح بذلك إذا كان نظام الجولة team، فنضبطه لها ولو كان اللعب فرديًا.
   ========================================================= */
window.FZ_LAB = (() => {
  'use strict';
  const GM = window.FZ_GAMES; if (!GM) return null;
  const F = window.FZ, { $, $$, esc, ar, FX, store, toLatin } = F, Net = window.FazaaNet, CAST = window.FZ_CAST;
  const HOST = document.body.classList.contains('host');

  // ---------- التسجيل ----------
  const eff0 = GM.effMode, lab0 = GM.modeLabel;
  GM.effMode = (g, ind) => (g.live ? 'team' : eff0(g, ind));
  GM.modeLabel = (g, ind) => (g.label ? g.label : lab0(g, ind));
  function reg(id, def) { GM.GAMES[id] = Object.assign({ mode: 'solo', anim: true, lab: true }, def); if (!GM.ORDER.includes(id)) GM.ORDER.push(id); }

  // ---------- الغرفة والمشاركون ----------
  const mine = () => { try { return JSON.parse((Net.local ? sessionStorage : localStorage).getItem('fazaa-me') || 'null') || {}; } catch { return {}; } };
  const room = () => (HOST ? store.get('fazaa-host-room') : mine().room);
  // المتصلون الآن (من لوحة المقدّم: make لا يصلها جدول المشاركين)
  const online = () => $$('#teamsBoard .pchip:not(.off)').map((b) => b.dataset.pid);
  // عدد المتصلين في كل جهة: كل فريق جهة، وفي الفردي تنقسم الساحة نصفين
  const sides = () => { const t = $('#teamsBoard'); if (!t) return []; if (t.classList.contains('solo')) { const n = online().length; return [Math.ceil(n / 2), Math.floor(n / 2)]; } return $$('.tcol', t).map((x) => $$('.pchip:not(.off)', x).length).filter(Boolean); };
  // إنهاء الجولة قبل وقتها من المسار المعتاد نفسه (زر المقدّم «أنهِ الوقت»)
  const endNow = () => { const b = $('#nextBtn'); if (b && !b.disabled) b.click(); };

  // ---------- القناة الحية ----------
  let offLive = null;
  // المقدّم: يراقب المسار (sg للتقدّم الحي، a للإجابات) ما دام العنصر معروضًا
  function watch(el, kind, cb) {
    if (offLive) offLive();
    const rm = room(); let off = null, dead = false;
    const stop = () => { dead = true; if (off) off(); off = null; };
    offLive = stop;
    Net.get(rm + '/s').then((s) => {
      if (dead || !s) return;
      off = Net.watch(`${rm}/${kind}/${s.r}`, (v) => { if (!el.isConnected) { stop(); return; } cb(v || {}); });
      if (dead) stop();
    });
    return stop;
  }
  const readLive = async () => { const rm = room(), s = await Net.get(rm + '/s'); return (await Net.get(`${rm}/sg/${s.r}`)) || {}; };
  // الجوال: آخر قيمة فقط، وكتابة واحدة كل ٤٥٠ ملي ثانية على الأكثر
  let pT = 0, pV = null, pTm = 0;
  function push(r, v) {
    pV = String(v).slice(0, 40);
    const go = () => { pTm = 0; pT = Date.now(); const m = mine(); if (m.room) Net.set(`${m.room}/sg/${r}/${m.pid}`, { v: pV, t: Net.TS }).catch(() => {}); };
    const w = 450 - (Date.now() - pT);
    if (w <= 0) go(); else if (!pTm) pTm = setTimeout(go, w);
  }

  // ---------- أدوات العرض ----------
  const ind = (c) => (c.ind != null ? c.ind : c.me && c.me.ind);
  const col = (c, pid) => (ind(c) ? F.pcolor(pid) : ((c.T[(c.P[pid] || {}).t] || {}).c || '#888'));
  const nm = (c, pid) => esc((c.P[pid] || {}).n || '؟');
  const face = (c, pid, mood = null, cls = '') => `<span class="lb-f ${cls}" data-p="${pid}" style="--tc:${col(c, pid)}">${CAST.of(pid, mood)}<b>${nm(c, pid)}</b></span>`;
  const setMood = (e, pid, m) => { const a = e && e.querySelector('.av'); if (a) a.innerHTML = CAST.svg(CAST.fix(pid), m); };
  const wait = (ms) => new Promise((r) => setTimeout(r, F.reduced() ? Math.min(ms, 60) : ms));
  const secs = (ms, d = 1) => ar((Math.max(0, ms) / 1000).toFixed(d)).replace('.', '٫');
  // عدّاد نسبة أو نقاط
  const count = (node, to, ms, suf = '') => new Promise((res) => {
    const t0 = performance.now(), fin = () => { node.textContent = ar(to) + suf; res(); };
    if (F.reduced()) return fin();
    const st = (t) => { if (!node.isConnected) return res(); const p = Math.min(1, (t - t0) / ms); node.textContent = ar(Math.round(to * (1 - Math.pow(1 - p, 3)))) + suf; if (p < 1) requestAnimationFrame(st); else fin(); };
    requestAnimationFrame(st);
  });
  const party = (n = 100) => F.confetti($('#confetti'), { count: n });
  // حلقة رسم ما دام العنصر معروضًا
  const loop = (el, f) => { const st = (t) => { if (!el.isConnected) return; if (f(t) === false) return; requestAnimationFrame(st); }; requestAnimationFrame(st); };
  const elapsed = (c) => c.dl * 1000 - c.left() * 1000;
  // النتيجة على جوالي
  const myLine = (kind, big, small = '') => `<div class="lb-mine ${kind}"><b>${big}</b>${small ? `<small>${small}</small>` : ''}</div>`;
  // جدول ترتيب مختصر للكشف
  const rank = (c, rows, fmt) => `<ol class="lb-rank ${rows.length > 8 ? 'many' : ''}">${rows.map((x, i) => `<li style="--tc:${col(c, x.pid)};--i:${i}" class="${x.me ? 'me' : ''}">${CAST.of(x.pid, x.pts > 0 ? (i ? 1 : 0) : 3)}<b>${nm(c, x.pid)}</b><span>${fmt ? fmt(x) : ''}</span><em>${F.plus(x.pts || 0)}</em></li>`).join('')}</ol>`;
  const memo = {}; // حالة الجولة على الجوال: تبقى لو أُعيد الرسم في وسطها
  const mem = (r, d) => { if (!memo[r]) { Object.keys(memo).forEach((k) => delete memo[k]); memo[r] = d; } return memo[r]; };

  // جوابي المرسل يبقى ظاهرًا على جوالي لحظة «نجمع الإجابات» (المحرك يصفّره ثوانيَ عند القفل)
  let last = {};
  const submit = (c, v) => { last = { r: c.r, v }; return c.submit(v); };
  const sent = (c) => (c.sent != null ? c.sent : last.r === c.r ? last.v : null);

  return { submit, sent, reg, HOST, room, online, sides, endNow, watch, readLive, push, ind, col, nm, face, setMood, wait, secs, count, party, loop, elapsed, myLine, rank, mem, toLatin };
})();
