/* =========================================================
   أثَر | الشرح المتحرك عند الدخول (محرّك مشترك)
   مشهد من ٨ إلى ١٠ ثوانٍ يشرح اللعبة باللعب: ثلاث لقطات، وجملة قصيرة لكل لقطة، ثم خلاصة من ثلاث خطوات.
   - يظهر أول مرة على الجهاز، وبعدها من زر «كيف نلعب؟» في أعلى الصفحة وفي شاشة البداية
   - «اضغط للتخطي» ظاهرة من أول لحظة، ولمسة في أي مكان تتخطاه
   - من أوقف الحركة في جهازه يرى الخلاصة ثابتة
   مشاهد كل لعبة في ملفها explain.js:
     AtharExplain.scene({ id, title, sum: [[أيقونة، نص] × ٣], who: ['النماء','الإخاء'], plain: true, async run(s) { … } })
   plain: true يعرض اللاعبين بلا ملامح وجه
   مساحة الرسم ثابتة ٣٦٠×٣٠٠ وتتمدد مع الشاشة.
   ========================================================= */
window.AtharExplain = (() => {
  'use strict';
  const FEEL = () => window.AtharFeel;
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* تجاهل */ } } };
  let COL = ['#E8554E', '#1FA971'];
  const IN4 = 'cubic-bezier(.7,0,.84,0)', OUT = 'cubic-bezier(.16,1,.3,1)';
  let S = null, ui = null, dead = true, tms = [], lastFocus = null;

  // وجه بسيط بلون الفريق: ٠ مبسوط، ١ يفكر، ٢ متحمس، ٣ زعلان، ٤ مصدوم
  // plain: true في المشهد يعطي رأسًا وكتفين بلا ملامح، والمزاج حركة خفيفة بدل التعبير
  const bust = (c) => `<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#1A1330" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M10 95Q10 63 50 63T90 95Z" fill="${c}"/><circle cx="50" cy="36" r="27" fill="${c}"/><path d="M32 29q4-10 14-13M22 86q2-9 11-12" stroke="#fff" opacity=".55"/></g></svg>`;
  const MOVE = { 1: ['rotate(-9deg)', 'rotate(-9deg)'], 2: ['translateY(-9px)', 'none', 'translateY(-6px)'], 3: ['translateY(5px) rotate(5deg)', 'translateY(5px) rotate(5deg)'], 4: ['translateX(-4px)', 'translateX(4px)', 'translateX(-3px)'] };
  function face(c, m = 0) {
    if (S && S.plain) return bust(c);
    const eye = (x) => (m === 2 ? `<path d="M${x - 7} 44q7-9 14 0"/>` : `<ellipse cx="${x}" cy="42" rx="${m === 4 ? 7 : 5.5}" ry="${m === 4 ? 9 : 7}" fill="#fff"/><circle cx="${x + (m === 1 ? 2.5 : 0)}" cy="${m === 1 ? 39 : 43}" r="3" fill="#1A1330" stroke="none"/>`);
    const mouth = ['<path d="M36 58q14 13 28 0"/>', '<path d="M43 60h14"/>', '<path d="M34 56h32q-2 18-16 18t-16-18z" fill="#fff"/>', '<path d="M37 65q13-12 26 0"/>', '<ellipse cx="50" cy="64" rx="6" ry="8" fill="#1A1330"/>'][m];
    const brow = ['', '<path d="M32 30l12-3M57 25l12 4"/>', '', '<path d="M32 30l11 4M68 30l-11 4"/>', '<path d="M31 27q7-6 13-2M56 25q7-4 13 2"/>'][m];
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#1A1330" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M50 8c26 0 42 17 42 43S76 94 50 94 8 77 8 51 24 8 50 8z" fill="${c}"/><path d="M22 34q6-13 19-17" stroke="#fff" opacity=".55"/>${eye(36)}${eye(64)}${mouth}${brow}</g></svg>`;
  }

  function build() {
    const o = document.createElement('div');
    o.className = 'xp' + (S.solo ? ' solo' : ''); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', (S.head || 'كيف نلعب') + ' ' + S.title);
    const who = S.who || ['النماء', 'الإخاء'];
    o.innerHTML = `<div class="xp-in">
      <header class="xp-top"><p><small>${S.head || 'كيف نلعب؟'}</small><b>${S.title}</b></p><button type="button" class="xp-skip" data-snd="back">تخطّي</button></header>
      <div class="xp-bar" aria-hidden="true"><i></i><i></i><i></i></div>
      <p class="xp-cap" aria-live="polite"></p>
      <div class="xp-stage"><div class="xp-box">
        <div class="xp-board"></div>
        ${S.solo ? '' : who.map((n, i) => `<div class="xp-who w${i}" style="--c:${COL[i]}"><span class="xp-say"></span><span class="xp-face">${face(COL[i])}</span><b>${n}</b><em class="xp-pts"></em></div>`).join('')}
        <span class="xp-hand" aria-hidden="true"><svg viewBox="0 0 48 56"><path d="M17 27V9a4.5 4.5 0 0 1 9 0v14l12 3.4c4 1.2 6 4 5.4 8L41 46c-.8 5-4 8-9 8h-7c-4 0-6.6-1.6-9-5L6 36c-2.6-4 1.6-8 5.4-5z" fill="#fff" stroke="#1A1330" stroke-width="3.4" stroke-linejoin="round"/></svg></span>
      </div></div>
      <ol class="xp-sum">${S.sum.map(([ic, t], i) => `<li style="--i:${i}"><i>${ic}</i><span>${t}</span></li>`).join('')}</ol>
      <div class="xp-end"><button type="button" class="xp-go" data-snd="go">${S.go || 'فهمنا، يلا نلعب!'}</button><button type="button" class="xp-re" data-snd="tap">أعد الشرح</button></div>
      <p class="xp-hint">اضغط في أي مكان للتخطي</p></div>`;
    return o;
  }

  const wait = (ms) => new Promise((res, rej) => tms.push(setTimeout(() => (dead ? rej(new Error('stop')) : res()), ms)));
  const snd = (n, o) => { if (FEEL()) FEEL().play(n, o); };

  function kit() {
    const bd = ui.querySelector('.xp-board'), box = ui.querySelector('.xp-box'), hand = ui.querySelector('.xp-hand');
    const el = (x) => (typeof x === 'string' ? bd.querySelector(x) : x), who = (i) => ui.querySelector('.w' + i);
    let shot = 0;
    const k = {
      w: wait, ar, snd, el, face, get COL() { return COL; },
      // وقت القراءة أطول من الحركة
      read: (t) => wait(Math.max(1500, t || 1700)),
      cap(t) {
        const c = ui.querySelector('.xp-cap');
        c.innerHTML = t.split(' ').map((x, i) => `<span style="--i:${i}">${x}</span>`).join(' ');
        ui.querySelectorAll('.xp-bar i').forEach((b, i) => { b.className = i < shot ? 'done' : i === shot ? 'now' : ''; });
        shot++;
      },
      set(h) {
        const n = document.createElement('div'); n.className = 'xp-shot'; n.innerHTML = h;
        const old = bd.querySelector('.xp-shot:not(.out)');
        if (old) { old.classList.add('out'); snd('slide', { vol: 0.4 }); old.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(-60%)', opacity: 0 }], { duration: 180, easing: IN4, fill: 'forwards' }).onfinish = () => old.remove(); }
        bd.append(n); hand.classList.remove('on');
        n.animate([{ transform: 'translateY(60px) scale(.6)', opacity: 0 }, { opacity: 1, offset: 0.14 }, { transform: 'none', opacity: 1 }], { duration: 620, easing: FEEL() ? FEEL().spring : OUT, fill: 'backwards', delay: old ? 90 : 0 });
      },
      on(x, c = 'on') { const e = el(x); if (e) e.classList.add(c); return e; },
      off(x, c = 'on') { const e = el(x); if (e) e.classList.remove(c); },
      all(x, c = 'on', gap = 0) { bd.querySelectorAll('.xp-shot:not(.out) ' + x).forEach((e, i) => { e.style.transitionDelay = e.style.animationDelay = i * gap + 'ms'; e.classList.add(c); }); },
      text(x, t) { const e = el(x); if (e) e.textContent = t; },
      html(x, t) { const e = el(x); if (e) e.innerHTML = t; },
      // تحريك لموضع نهائي
      move(x, tr, ms = 600, ease = OUT) { const e = el(x); if (!e) return; const from = e.style.transform || 'none'; e.style.transform = tr; e.animate([{ transform: from }, { transform: tr }], { duration: ms, easing: ease }); return wait(ms); },
      pop(x, d = 0) { const e = el(x); if (!e) return; e.style.visibility = 'visible'; e.animate([{ transform: 'scale(.3)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 560, delay: d, easing: FEEL() ? FEEL().spring : OUT, fill: 'backwards' }); },
      count(x, a, b, ms = 700) { const e = el(x), t0 = performance.now(); if (!e) return; const f = (t) => { if (!e.isConnected) return; const p = Math.min(1, (t - t0) / ms), v = 1 - Math.pow(2, -10 * p); e.textContent = ar(Math.round(a + (b - a) * (p >= 1 ? 1 : v)).toLocaleString('en-US')).replace(/,/g, '٬'); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); },
      mood(i, m) { const w = who(i); if (w) { const f = w.querySelector('.xp-face'); f.innerHTML = face(COL[i], m); if (S.plain && MOVE[m]) f.animate([{ transform: 'none' }, ...MOVE[m].map((t) => ({ transform: t })), { transform: 'none' }], { duration: 760, easing: 'ease-in-out' }); } },
      say(i, t, m = 1) { const w = who(i); if (!w) return; const e = w.querySelector('.xp-say'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); k.mood(i, m); },
      hush(i) { const w = who(i); if (w) w.querySelector('.xp-say').classList.remove('on'); },
      // نتيجة تحت الاسم
      pts(i, t, good = true) { const w = who(i); if (!w) return; const e = w.querySelector('.xp-pts'); e.textContent = t; e.className = 'xp-pts on ' + (good ? 'ok' : 'no'); k.mood(i, good ? 2 : 3); if (good) snd('cup', { vol: 0.6, rate: 1.2 }); else snd('tap2', { vol: 0.6, rate: 0.75 }); },
      shake() { box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); },
      sparks(x, c = '#F5C542') {
        const e = el(x); if (!e) return; const R = box.getBoundingClientRect(), r = e.getBoundingClientRect(), z = R.width / 360;
        for (let i = 0; i < 12; i++) { const d = document.createElement('u'); d.className = 'xp-spark'; d.style.cssText = `left:${(r.left + r.width / 2 - R.left) / z}px;top:${(r.top + r.height / 2 - R.top) / z}px;background:${i % 3 ? c : '#fff'}`; box.append(d); const a = (i / 12) * 6.283, q = 34 + Math.random() * 30; d.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * q}px,${Math.sin(a) * q}px) scale(.3)`, opacity: 0 }], { duration: 620, easing: OUT }).onfinish = () => d.remove(); }
      },
      // إصبع يروح للعنصر ويضغطه
      async tap(x, { sound = 'click', hold = 140 } = {}) {
        const e = el(x); if (!e) return; const R = box.getBoundingClientRect(), r = e.getBoundingClientRect(), z = R.width / 360;
        hand.style.transform = `translate(${(r.left + r.width / 2 - R.left) / z - 14}px,${(r.top + r.height * 0.62 - R.top) / z}px)`;
        hand.classList.add('on'); await wait(460); hand.classList.add('press'); e.classList.add('hit'); snd(sound, { vol: 0.8 }); await wait(hold); hand.classList.remove('press');
      },
      rest() { hand.classList.remove('on'); }
    };
    return k;
  }

  async function run() {
    dead = false; tms.forEach(clearTimeout); tms = [];
    ui.classList.remove('xp-done'); ui.querySelector('.xp-board').innerHTML = '';
    ui.querySelectorAll('.xp-say,.xp-pts').forEach((e) => { e.className = e.className.split(' ')[0]; });
    ui.querySelectorAll('.xp-face').forEach((e, i) => { e.innerHTML = face(COL[i]); });
    if (reduced()) { ui.classList.add('xp-done', 'still'); return; }
    try { await wait(520); await S.run(kit()); if (!dead) fin(); } catch (e) { if (e.message !== 'stop') { console.error('[athar-explain]', e); if (!dead) fin(); } }
  }
  function fin() {
    ui.classList.add('xp-done'); ui.querySelector('.xp-hand').classList.remove('on');
    ui.querySelectorAll('.xp-bar i').forEach((b) => { b.className = 'done'; });
    const g = ui.querySelector('.xp-go'); if (g) g.focus({ preventScroll: true });
  }

  function open() {
    if (!S || ui) return;
    lastFocus = document.activeElement; ui = build(); document.body.append(ui); document.documentElement.classList.add('xp-open');
    store.set('athar-xp-' + S.id, '1');
    fit(); requestAnimationFrame(() => ui && ui.classList.add('in'));
    ui.addEventListener('click', (e) => {
      if (e.target.closest('.xp-re')) { run(); return; }
      if (ui.classList.contains('xp-done') && !e.target.closest('.xp-go,.xp-skip')) return;
      close();
    });
    addEventListener('keydown', key, true); addEventListener('resize', fit);
    run();
  }
  function key(e) { if (e.key === 'Escape' || ((e.key === 'Enter' || e.key === ' ') && !(ui && ui.classList.contains('xp-done')))) { e.preventDefault(); e.stopPropagation(); close(); } }
  function fit() {
    if (!ui) return; const st = ui.querySelector('.xp-stage'), z = Math.min(st.clientWidth / 360, st.clientHeight / 300, 3);
    ui.querySelector('.xp-box').style.transform = `scale(${z})`;
  }
  function close() {
    if (!ui) return; const o = ui; ui = null; dead = true; tms.forEach(clearTimeout); tms = [];
    removeEventListener('keydown', key, true); removeEventListener('resize', fit); document.documentElement.classList.remove('xp-open');
    o.classList.add('bye'); setTimeout(() => o.remove(), reduced() ? 0 : 320);
    const s = document.querySelector('.screen.active'); if (s && FEEL() && /setup|intro|home/.test(s.id)) FEEL().enter(s);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function mount() {
    // زر في الأعلى، وزر واضح تحت عنوان اللعبة
    const tools = document.querySelector('.top-tools');
    if (tools && !document.getElementById('xpBtn')) {
      const b = document.createElement('button'); b.type = 'button'; b.id = 'xpBtn'; b.className = 'icon-btn xp-open-btn'; b.dataset.snd = 'open'; b.setAttribute('aria-label', S.head || 'كيف نلعب؟'); b.title = S.head || 'كيف نلعب؟';
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 9.200a3.5 3.5 0 1 1 5.2 3c-1.2.7-1.8 1.3-1.8 2.6"/><circle cx="12" cy="18.4" r=".9"/></svg>';
      tools.prepend(b); b.addEventListener('click', open);
    }
    const lead = S.at ? document.querySelector(S.at) : (document.querySelector('.screen.active .lead') || document.querySelector('.lead') || document.querySelector('.screen.active p'));
    if (lead && !document.querySelector('.xp-pill')) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'xp-pill'; b.dataset.snd = 'open'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l11-6.500z"/></svg>' + (S.pill || 'شاهد كيف نلعب');
      lead.after(b); b.addEventListener('click', open);
    }
  }
  function scene(def) {
    S = def; if (def.col) COL = def.col;
    const go = () => { mount(); if (!store.get('athar-xp-' + S.id) && !S.quiet) setTimeout(open, 350); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
  // قطع جاهزة للمشاهد
  const h = {
    q: (t) => `<div class="xq">${t}</div>`,
    o: (l) => `<div class="xo">${l.map((t, i) => `<b data-o="${i}">${t}</b>`).join('')}</div>`,
    svg: (x, vb = '0 0 340 206') => `<svg class="xshot-svg" viewBox="${vb}">${x}</svg>`
  };
  // شرح البنوك: تقسيم المواضيع والأقسام، ثم المستوى، ثم الاختبار أو التصفح (بلا فرق ولا نقاط)
  async function bank(s, c) {
    const chip = (t, k, n) => `<b class="xb-ch" data-${k}="${n}">${t}</b>`;
    s.cap('اختر موضوعك… وادخل أقسامه');
    s.set(`<div class="xb"><div class="xb-row">${c.topics.map((t, i) => chip(t, 't', i)).join('')}</div>
      <div class="xb-open" hidden><p>أقسام <b>${c.topics[c.pick]}</b></p><div class="xb-secs">${c.secs.map(([t, sub, n], i) => `<span class="xb-sec" data-s="${i}"><i></i><b>${t}</b><small>${sub}</small><em>${ar(n)}</em></span>`).join('')}</div></div></div>`);
    await s.w(550); await s.tap(`[data-t="${c.pick}"]`, { sound: 'page' }); s.on(`[data-t="${c.pick}"]`); s.rest(); await s.w(200);
    const op = s.el('.xb-open'); op.hidden = false; s.snd('card', { vol: 0.5 }); op.animate([{ transform: 'translateY(-18px) scaleY(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: OUT });
    await s.w(700); await s.tap('[data-s="0"]', { sound: 'tap1' }); s.on('[data-s="0"]'); await s.w(650);
    s.cap('وحدّد المستوى اللي يناسبك');
    s.set(`<div class="xb"><div class="xb-lv">${['سهل', 'متوسط', 'صعب'].map((t, i) => `<b data-l="${i}" class="l${i}">${t}<small>${ar(c.lv[i])} سؤالًا</small></b>`).join('')}</div><p class="xb-n"><b id="xn">${ar(c.secs[0][2])}</b> سؤالًا في «${c.secs[0][0]}»</p></div>`);
    await s.w(500); await s.tap('[data-l="0"]', { sound: 'tap1' }); s.on('[data-l="0"]'); s.count('#xn', c.secs[0][2], c.lv[0], 600); await s.w(950);
    s.cap('اختبر نفسك… أو تصفّح البنك كامل');
    s.set(`<div class="xb xb-two"><div class="xb-card" data-c="0"><u>اختبر نفسك</u><p>${c.q[0]}</p>${c.q[1].map((t, i) => `<b data-q="${i}">${t}</b>`).join('')}<small class="xb-src">${c.src || ''}</small></div>
      <div class="xb-card" data-c="1"><u>تصفّح البنك</u><div class="xb-list"><div>${c.list.concat(c.list).map((t) => `<p>${t}</p>`).join('')}</div></div></div></div>`);
    await s.w(950); await s.tap(`[data-q="${c.q[2]}"]`, { sound: 'tap1' }); s.on(`[data-q="${c.q[2]}"]`, 'ok'); s.snd('cup', { vol: 0.6, rate: 1.2 }); s.on('.xb-src'); await s.w(900); s.rest();
    const li = s.el('.xb-list > div'); s.snd('page', { vol: 0.6 }); li.animate([{ transform: 'none' }, { transform: 'translateY(-46%)' }], { duration: 1500, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards' }); await s.w(1600);
  }
  return { scene, open, close, bank, h, get isOpen() { return !!ui; } };
})();
