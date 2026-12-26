/* =========================================================
   لَمّة | أدوات الواجهة المشتركة: النصوص، الأصوات، البطاقة السرية، المؤقت، العدّ، الترتيب
   ========================================================= */
window.LUI = (() => {
  'use strict';
  const M = window.LMO, C = window.LammaCast, K = window.LammaCore, W = window.LammaWords;
  const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const en = (s) => String(s).replace(/[٠-٩۰-۹]/g, (d) => d.charCodeAt(0) & 15); // آخر أربع خانات هي الرقم في اللوحتين العربية والفارسية
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plus = (n) => '\u2066+' + ar(n) + '\u2069';
  const pick = (a) => a[Math.floor(Math.random() * a.length)], sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const hash = (s) => { let h = 5381; String(s).split('').forEach((c) => { h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; }); return h; };
  const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ } } };
  const ss = { get(k, d) { try { const v = sessionStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ } } };

  // ---------- الأصوات: تسجيلات اللعبة + مؤثرات أثَر المشتركة ----------
  let ctx = null; const buf = {};
  const on = () => !window.AtharSound || AtharSound.on;
  function snd(n, { vol = 0.8, rate = 1, delay = 0 } = {}) {
    if (!on()) return;
    if (!/^(slam|creak|flare)$/.test(n)) { if (window.AtharFeel) AtharFeel.play(n, { vol, rate, delay }); return; }
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume();
      buf[n] = buf[n] || fetch('sounds/' + n + '.mp3').then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).catch(() => null);
      buf[n].then((b) => { if (!b || !on()) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(ctx.destination); s.start(ctx.currentTime + delay); });
    } catch { /* بلا صوت */ }
  }

  const av = (p, mood) => `<span class="av">${C.svg(p.av, mood)}</span>`;
  let tt = 0;
  function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; M.land(el, { y: -24, scale: 0.9, dur: 400 }); clearTimeout(tt); tt = setTimeout(() => { el.hidden = true; }, 3000); }
  function ask(text, yes, ok = 'إيه', no = 'لا، هوّنت') {
    const m = $('#modal'); $('#modalText').textContent = text; $('#modalYes').textContent = ok; $('#modalNo').textContent = no; m.hidden = false; M.land($('.card', m), { y: 30, scale: 0.85 }); $('#modalNo').focus({ preventScroll: true });
    $('#modalYes').onclick = () => { m.hidden = true; yes(); }; $('#modalNo').onclick = () => { m.hidden = true; };
  }

  // ---------- المؤقت ----------
  const bar = (id = 'bar') => `<div class="bar" id="${id}"><div class="tr"><div class="fi"></div></div><b></b></div>`;
  function setBar(el, left, total) { if (!el) return; const s = Math.max(0, Math.ceil(left / 1000)); $('.fi', el).style.transform = `scaleX(${Math.max(0, Math.min(1, left / total))})`; const b = $('b', el), t = ar(s); if (b.textContent !== t) { b.textContent = t; const hot = s <= 5 && s > 0; el.classList.toggle('hot', s <= 5); if (hot) snd('click', { vol: 0.35, rate: 1.2 }); } }

  // ---------- البطاقة السرية: تظهر بالضغط المطوّل وتختفي برفع الإصبع ----------
  // المحتوى يُكتب في الصفحة وقت الضغط فقط ويُمسح بعده، ويُغلق لو طلعت من التطبيق. بلا صوت حتى ما يفضح أحدًا.
  function hold(el, { open, close, onSeen }) {
    let is = false, t0 = 0;
    const dn = (e) => { if (is || (e.type === 'keydown' && (e.repeat || !/^( |Enter)$/.test(e.key)))) return; e.preventDefault(); is = true; t0 = performance.now(); if (e.pointerId != null && el.setPointerCapture) try { el.setPointerCapture(e.pointerId); } catch { /* تجاهل */ } el.classList.add('on'); open(); ['pointerup', 'pointercancel', 'keyup'].forEach((x) => window.addEventListener(x, up, { once: true })); };
    const up = () => { if (!is) return; is = false; el.classList.remove('on'); close(); if (performance.now() - t0 > 350 && onSeen) onSeen(); };
    el.addEventListener('pointerdown', dn); el.addEventListener('keydown', dn); ['pointerup', 'pointercancel', 'lostpointercapture', 'keyup', 'blur'].forEach((x) => el.addEventListener(x, up));
    el.addEventListener('contextmenu', (e) => e.preventDefault()); document.addEventListener('visibilitychange', up); window.addEventListener('blur', up);
    return up;
  }

  // ---------- شخصية اللاعب ----------
  const picker = () => `<div class="picker" id="picker"><div class="pk-top"><span class="av" id="pkBig"></span><div><b id="pkN"></b><small id="pkT"></small><button type="button" class="btn small" data-rnd>شخصية عشوائية</button></div></div>
    <div class="pk-row ch" role="group" aria-label="الشخصية">${C.CHARS.map((c, i) => `<button type="button" class="pick" data-ch="${i}" aria-label="${c.n}"></button>`).join('')}</div>
    <div class="pk-row" role="group" aria-label="اللون">${C.COLORS.map((c, i) => `<button type="button" class="pick" data-col="${i}" aria-label="${C.COLOR_NAMES[i]}"><i class="dot" style="--c:${c}"></i></button>`).join('')}</div></div>`;
  function bindPicker(box, me, save) {
    const paint = (pop) => { const [c, k] = [...me.av].map(Number); $('#pkBig', box).innerHTML = C.svg(me.av); $('#pkN', box).textContent = C.CHARS[c].n; $('#pkT', box).textContent = C.CHARS[c].t; $$('[data-ch]', box).forEach((b, i) => { b.innerHTML = `<span class="av">${C.svg(`${i}${k}0`)}</span>`; b.setAttribute('aria-pressed', String(i === c)); }); $$('[data-col]', box).forEach((b, i) => b.setAttribute('aria-pressed', String(i === k))); if (pop) M.pop($('#pkBig svg', box), 1.12); };
    box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const a = [...me.av]; if (b.dataset.ch != null) a[0] = b.dataset.ch; else if (b.dataset.col != null) a[1] = b.dataset.col; else { let x; do { x = C.random(); } while (x === me.av); me.av = x; save(); paint(true); return; } me.av = a.join(''); save(); paint(true); });
    paint(false);
  }

  // ---------- عدّ الأصوات: وجوه المصوّتين تهبط واحدًا واحدًا ----------
  async function tallyShow(box, { n, P, votes, alive, tv }) {
    const T = K.tally(votes, n), by = Array.from({ length: n }, () => []); Object.keys(votes || {}).forEach((i) => { const t = votes[i]; if (t != null) by[t].push(+i); });
    const order = [...Array(n).keys()].filter((i) => by[i].length).sort((a, b) => by[b].length - by[a].length), sh = K.shuffle(order);
    box.innerHTML = order.length ? `<div class="tally">${sh.map((i) => `<div class="tl" data-i="${i}">${av(P(i))}<div><b>${esc(P(i).n)}</b><span class="vs"></span></div><span class="ct">${ar(0)}</span></div>`).join('')}</div>` : '<p class="big">ولا صوت!؟</p>';
    M.stagger($$('.tl', box), M.land, { y: 30, scale: 0.85 }); await sleep(420); if (!alive()) return T;
    const seq = K.shuffle(Object.keys(votes || {}).filter((i) => votes[i] != null)), c = {}, gap = Math.max(130, Math.min(300, 1700 / Math.max(1, seq.length)));
    for (const v of seq) { const t = votes[v], r = $(`.tl[data-i="${t}"]`, box); c[t] = (c[t] || 0) + 1; const s = document.createElement('span'); s.className = 'av'; s.innerHTML = C.svg(P(v).av); $('.vs', r).append(s); M.land(s, { y: -26, scale: 0.4, dur: 380 }); $('.ct', r).textContent = ar(c[t]); M.pop($('.ct', r), 1.25); snd('stick', { vol: 0.7, rate: 0.9 + 0.06 * c[t] }); await sleep(gap); if (!alive()) return T; }
    await sleep(250); T.top.forEach((i) => $(`.tl[data-i="${i}"]`, box).classList.add('top')); const tb = $('.tally', box); if (tb) tb.classList.add('pick1');
    return T;
  }

  // ---------- الترتيب: يفتح بترتيب ما قبل الجولة ثم يتحرك للجديد ----------
  function rankHTML(list, meId) { return `<div class="rank">${list.map((p) => `<div class="rk r${p.r}${p.id === meId ? ' me' : ''}${p.gone ? ' gone' : ''}" data-id="${esc(p.id)}"><b>${ar(p.r)}</b>${av(p, p.mood)}<span class="nm">${esc(p.n)}</span><span class="pl2">${p.d ? plus(p.d) : ''}</span><span class="tt">${ar(p.s)}</span></div>`).join('')}</div>`; }
  function rankShow(box, before, after, meId) {
    box.innerHTML = rankHTML(before, meId); const R = $('.rank', box); M.stagger($$('.rk', R), M.row);
    setTimeout(() => { if (!R.isConnected) return; after.forEach((p) => { const e = $(`[data-id="${CSS.escape(p.id)}"]`, R), b = before.find((x) => x.id === p.id); if (p.d) M.countUp($('.tt', e), b.s, p.s, ar, 600); });
      setTimeout(() => { if (!R.isConnected) return; M.flip($$('.rk', R), () => after.forEach((p) => { const e = $(`[data-id="${CSS.escape(p.id)}"]`, R); e.className = `rk r${p.r}${p.id === meId ? ' me' : ''}${p.gone ? ' gone' : ''}`; $('b', e).textContent = ar(p.r); R.append(e); })); }, 520); }, 700);
  }
  function podium(list) { const t = list.slice(0, 3), o = [t[1], t[0], t[2]]; return `<div class="pod">${o.map((p, i) => (p ? `<div class="p${Math.min(3, p.r)}">${av(p, i === 1 ? 6 : 0)}<b>${esc(p.n)}</b><div class="st">${ar(p.s)}</div></div>` : '<div></div>')).join('')}</div>`; }

  // ---------- فلتر الكلمات المسيئة (القائمة مرمّزة حتى ما تُقرأ في الكود) ----------
  const RUDE = (() => { try { return new TextDecoder().decode(Uint8Array.from(atob('2LrYqNmKINiq2YHZiCDZgtiw2LEg2KrYp9mB2Ycg2YbYsNmEINiu2LPZitizINiz2KfZgdmEINmI2KfYt9mKINmF2YbYrdi3INi52KfZh9ixINi52KfZh9ix2Ycg2LTYsdmF2YjYtyDYtNix2YXZiNi32Ycg2YLYrdio2Ycg2YLYrdioINiy2KfZhtmKINiy2KfZhtmK2Ycg2K7ZiNmEINmF2YbZitmI2YMg2YXZhtmK2YMg2YbZitmDINi32YrYsiDYstioINiy2KjZiiDZg9izINmD2LPZhdmDINmD2LPYrtiq2YMg2LnYsdi1INiv2YrZiNirINmE2LnZhtmHINmE2LnZhiDZhdmE2LnZiNmGINmK2YTYudmGINiu2LHYpyDYrtix2KfYoSDYrtix2Ycg2YXYrtmG2Ksg2LTYp9iwINiz2YPYsyDYudin2LHZiiDYrdi02YrYtCDZhdiu2K/YsSDYs9mD2LHYp9mGINiu2YXYsSDYp9mG2KrYrdin2LE='), (c) => c.charCodeAt(0))).split(' '); } catch { return []; } })();
  const rude = (t) => K.norm(t).replace(/(.)\1{2,}/g, '$1').split(/\s+/).some((w) => { const x = w.replace(/^(وال|بال|يال|ال|يا|و)(?=..)/, ''); return RUDE.includes(w) || RUDE.includes(x) || RUDE.some((r) => r.length >= 4 && x.startsWith(r)); });

  // أزرار نهاية الجولة: للمشرف فقط
  // التتويج المشترك (assets/athar-finale.js ومشهده finale.js): مرة لكل ترتيب، فمن يحدّث الصفحة بعده يرى النتيجة مباشرة
  function crown(list, o) {
    const F = window.AtharFinale, k = 'lamma-fin'; if (!F || list.length < 2 || !(list[0].s > 0) || ss.get(k, '') === o.key) return Promise.resolve('off'); ss.set(k, o.key);
    const pts = (n) => `${ar(n)} ${n > 2 && n < 11 ? 'نقاط' : 'نقطة'}`;
    return F.play({ game: 'lamma', list: list.map((p) => ({ id: p.id, name: p.n, color: C.color(p.av), place: p.r, text: pts(p.s), art: (m) => C.svg(p.av, m) })), me: o.me, seed: o.key, again: o.again, cls: 'link' });
  }

  // ---------- التفاعل السريع: وجه اللاعب يطير من مكانه ويراه الكل ----------
  const RX = [6, 4, 2, 3, 5, 1], RXN = ['ضحك', 'صدمة', 'مكر', 'نعاس', 'زعل', 'غمزة'], rxSeen = {}; let rxAt = 0;
  const rxBar = (X) => `<div class="rxb" role="group" aria-label="تفاعل سريع">${RX.map((m, i) => `<button type="button" data-rx="${i}" aria-label="${RXN[i]}">${C.svg(X.byId(X.meId).av, m)}</button>`).join('')}</div>`;
  function bindRx(sc, X) { const b = $('.rxb', sc); if (b) b.onclick = (e) => { const x = e.target.closest('[data-rx]'); if (!x || Date.now() - rxAt < 1200) return; rxAt = Date.now(); M.pop(x, 1.25); X.act.react(+x.dataset.rx); }; }
  function fly(el, p, since) {
    if (!p.rx || rxSeen[p.id] === p.rx.t) return; rxSeen[p.id] = p.rx.t; if (p.rx.t < since || M.reduced()) return; const q = el.getBoundingClientRect(); if (!q.width) return;
    const f = document.createElement('div'); f.className = 'rxf'; f.innerHTML = `${C.svg(p.av, RX[p.rx.k] || 0)}<b>${esc(p.n)}</b>`; f.style.left = Math.max(44, Math.min(innerWidth - 44, q.left + q.width / 2)) + 'px'; f.style.top = q.top + q.height / 2 + 'px'; document.body.append(f); setTimeout(() => f.remove(), 1900); snd('stick', { vol: 0.4, rate: 1.2 });
  }

  const endDock = (X, last) => `<div class="dock" style="width:100%">${X.host ? `<button class="btn main wide" id="nb">${last ? 'ورّنا النتيجة' : 'جولة ثانية'}</button>${last ? '' : '<button class="btn link" id="eb">نختم اللعبة</button>'}` : X.tv ? '' : '<p class="muted" style="text-align:center">المشرف يبدأ الجاية</p>'}</div>`;
  function bindEnd(sc, X, last) { if (!X.host) return; $('#nb', sc).onclick = (e) => { e.currentTarget.disabled = true; if (last) X.act.podium(); else X.act.next(); }; const e = $('#eb', sc); if (e) e.onclick = () => X.act.podium(); }

  const wordsOf = (cat, cw) => (cat === 'cu' ? customWords(cw) : (W.cat(cat) || { w: [] }).w);
  const customWords = (s) => { const seen = new Set(); return String(s || '').split(/[\n،,]+/).map((x) => x.trim().replace(/\s+/g, ' ').slice(0, 24)).filter((x) => x && !seen.has(x) && seen.add(x)).slice(0, 40).map((t) => ({ t, l: 0, g: 0 })); };
  const catName = (id) => (id === 'cu' ? 'فئتكم الخاصة' : (W.cat(id) || { n: 'منوّعات' }).n);

  return { $, $$, ar, en, esc, plus, pick, sleep, hash, ls, ss, snd, av, toast, ask, bar, setBar, hold, picker, bindPicker, tallyShow, rankHTML, rankShow, podium, crown, wordsOf, customWords, catName, endDock, bindEnd, rude, rxBar, bindRx, fly, M, C, K, W };
})();
