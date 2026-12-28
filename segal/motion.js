/* =========================================================
   سِجَال | طبقة الحركة (تشتغل على الشاشة الكبيرة والجوال)
   تراقب ما ترسمه اللعبة وتضيف له حركة، بدون ما تلمس بيانات الألعاب:
     ١) دخول متتابع غير منتظم للبطاقات والخيارات والخانات (لا يتجاوز نص ثانية)
     ٢) تموّج عند الضغط، وتثبيت الاختيار في الجوال مع اهتزاز خفيف
     ٣) لافتة «الجولة ٢ من ٣» على الشاشة الكبيرة، تدخل بارتداد وتطلع بسرعة لليسار
     ٤) النقاط تعدّ تصاعديًا، وشرارات لما تكسب، وصفوف الترتيب تنزلق لأماكنها الجديدة
   الإصدار ٢ (ترقية من أرقام «موشن خام»):
     - نابض حقيقي محسوب (ζ=0.6، ω=16) بدل منحنى تقريبي، ونفسه لكل البطاقات
     - الشبكات (سرعة البديهة، الألغام) تدخل شعاعيًا من المركز للأطراف
     - كشف الإجابة: حلقة وشرارات على الخيار الصح، ووميض أخضر/أحمر على حواف جوال المشارك
     - «+النقاط» يطير فوق صف الفريق، وشعاع لوني يمسح الشاشة عند الانتقال للنتائج
     - خانة اللغم تنقلب عند فتحها، والزر يرتد بالنابض بعد رفع الإصبع
   ========================================================= */
window.FZ_MO = (() => {
  'use strict';
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const F = () => window.FZ || {};
  const $ = (s, r = document) => r.querySelector(s);

  // ---------- النابض: استجابة نابض مخمّد تتحوّل إلى linear() (ارتداد واحد ≈١٠٪) ----------
  function springCurve(zeta = 0.6, omega = 16, dur = 0.62, n = 40) {
    const wd = omega * Math.sqrt(1 - zeta * zeta), pts = [];
    for (let i = 0; i <= n; i++) {
      const tt = (i / n) * dur;
      pts.push(i === n ? 1 : +(1 - Math.exp(-zeta * omega * tt) * (Math.cos(wd * tt) + (zeta * omega / wd) * Math.sin(wd * tt))).toFixed(4));
    }
    return `linear(${pts.join(', ')})`;
  }
  const canLinear = !!(window.CSS && CSS.supports && CSS.supports('animation-timing-function', 'linear(0, 1)'));
  const SPRING = canLinear ? springCurve() : 'cubic-bezier(.34,1.45,.64,1)';
  const OUT = 'cubic-bezier(.16,1,.3,1)';
  if (canLinear) document.documentElement.style.setProperty('--ease-back', SPRING);
  const wa = (el, kf, o) => { try { return el.animate(kf, o); } catch (e) { return null; } };

  // ---------- طبقة المؤثرات: شرارات وحلقات ووميض بإحداثيات الشاشة ----------
  let layer = null;
  function fxLayer() {
    if (!layer || !layer.isConnected) { layer = document.createElement('div'); layer.className = 'mo-layer'; document.body.appendChild(layer); }
    return layer;
  }
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  function sparksAt(x, y, colors, n = 14, dist = 78) {
    if (reduced()) return;
    const L = fxLayer();
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5, d = dist * (0.55 + Math.random() * 0.6);
      s.className = 'mo-dot' + (i % 3 === 0 ? ' sq' : '');
      s.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]}`;
      L.appendChild(s);
      const an = wa(s, [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(.2) rotate(${Math.random() * 180}deg)`, opacity: 0 }],
        { duration: 680 + Math.random() * 240, delay: Math.random() * 60, easing: OUT, fill: 'both' });
      if (an) an.onfinish = () => s.remove(); else s.remove();
    }
  }
  function ringAt(x, y, color, size = 170) {
    if (reduced()) return;
    const r = document.createElement('i');
    r.className = 'mo-ring2';
    r.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;border-color:${color}`;
    fxLayer().appendChild(r);
    const an = wa(r, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0.95 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: 620, easing: OUT, fill: 'both' });
    if (an) an.onfinish = () => r.remove(); else r.remove();
  }
  const mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; };
  // وميض حواف الشاشة: أخضر للصح وأحمر للغلط (في جوال المشارك)
  function flash(kind) {
    if (reduced()) return;
    const f = document.createElement('i');
    f.className = 'mo-flash ' + kind;
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 760);
  }
  // شعاع لوني يمسح الشاشة لليسار (اتجاه القراءة) عند الانتقال
  function beam() {
    if (reduced() || $('.mo-round') || $('.mo-beam')) return;
    const b = document.createElement('i');
    b.className = 'mo-beam';
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 620);
  }
  // رقم الكسب يطير فوق العنصر
  function plusChip(el, text) {
    if (reduced()) return;
    const [, , r] = mid(el);
    if (!r.width || !el.offsetParent) return; // الصف مخفي (شاشة النتائج الكاملة)
    const c = document.createElement('b');
    c.className = 'mo-plus';
    c.textContent = text;
    c.style.cssText = `left:${r.left + 26}px;top:${r.top + r.height / 2}px`;
    fxLayer().appendChild(c);
    const an = wa(c, [{ transform: 'translate(-50%,-30%) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-90%) scale(1.1)', opacity: 1, offset: 0.22 }, { transform: 'translate(-50%,-110%) scale(1)', opacity: 1, offset: 0.7 }, { transform: 'translate(-50%,-190%) scale(.9)', opacity: 0 }], { duration: 1150, easing: OUT, fill: 'both' });
    if (an) an.onfinish = () => c.remove(); else c.remove();
  }

  // ---------- ١) الدخول المتتابع ----------
  const KINDS = [
    ['.q-big, .rx-cmd', 'mo-in-text'],
    ['.mc-opt, .rx-cell, .pcard, .hk-wrap.look, .scene-wrap, .truth, .num-in, .desc-in, .solo-sum, .rx-field, .w-ico, .order-list, .sorter, .map-wrap', 'mo-in'],
    ['.tres, .fast-list li, .rank-list li, .prow, .brow, .team-res', 'mo-in-row']
  ];
  const ALL = KINDS.map((k) => k[0]).join(', ');
  // تأخيرات بعناقيد غير منتظمة (٢–٤ إطارات)، وأقصاها ٤٤٠ ملي ثانية
  const GAP = [0, 55, 95, 160, 200, 265, 305, 365, 405, 440];
  const seen = new WeakSet();
  const last = new WeakMap();
  function enter(root) {
    const els = [...root.querySelectorAll(ALL)].filter((el) => !seen.has(el));
    els.forEach((el) => seen.add(el));
    if (!els.length || reduced()) return;
    // نفس المحتوى أعيد رسمه (تحديث حالة): بدون حركة حتى ما يرمش
    const sig = root.textContent.replace(/\s+/g, '').slice(0, 260) + '|' + root.getElementsByTagName('*').length;
    const prev = last.get(root), now = performance.now();
    last.set(root, { sig, t: now });
    if (prev && prev.sig === sig && now - prev.t < 8000) return;
    let i = 0;
    const radial = radialDelays(els);
    els.slice(0, 28).forEach((el) => {
      if (el.parentElement && el.parentElement.closest('.mo-in, .mo-in-text, .mo-in-row')) return; // عنصر داخل عنصر متحرك
      if (getComputedStyle(el).animationName !== 'none') return; // له حركته الخاصة
      const cls = KINDS.find((k) => el.matches(k[0]))[1];
      const d = radial.has(el) ? radial.get(el) : GAP[Math.min(i++, GAP.length - 1)];
      el.style.setProperty('--mo-d', d + 'ms');
      el.classList.add(cls);
      const done = (e) => { if (e.target !== el) return; el.classList.remove(cls); el.style.removeProperty('--mo-d'); el.removeEventListener('animationend', done); };
      el.addEventListener('animationend', done);
    });
  }

  // الشبكات (٦ خانات فأكثر في أب واحد): التأخير بحسب البعد عن مركز الشبكة، والأقصى ٣٦٥ ملي ثانية
  function radialDelays(els, base = 0) {
    const out = new Map(), groups = new Map();
    els.forEach((el) => { if (el.matches('.rx-cell, .mcell') && el.parentElement) { const g = groups.get(el.parentElement) || []; g.push(el); groups.set(el.parentElement, g); } });
    groups.forEach((g, parent) => {
      if (g.length < 6) return;
      const pr = parent.getBoundingClientRect(), cx = pr.left + pr.width / 2, cy = pr.top + pr.height / 2;
      const ds = g.map((el) => { const [x, y] = mid(el); return Math.hypot(x - cx, y - cy); });
      const max = Math.max(...ds) || 1;
      g.forEach((el, k) => out.set(el, base + GAP[Math.round((ds[k] / max) * 7)]));
    });
    return out;
  }

  // ---------- الألغام: دخول شعاعي أول مرة، ثم تنقلب الخانة اللي انفتحت فقط ----------
  const mineState = new WeakMap();
  function mines(root) {
    const grid = root.querySelector('.mines');
    if (!grid) { mineState.delete(root); return; }
    const cells = [...grid.querySelectorAll('.mcell')];
    const sig = cells.map((c) => (c.classList.contains('safe') ? 's' : c.classList.contains('boom') ? 'b' : '-'));
    const prev = mineState.get(root);
    mineState.set(root, sig);
    if (reduced()) return;
    const tidy = (el, cls) => { const end = (e) => { if (e.target !== el) return; el.classList.remove(cls); el.style.removeProperty('--mo-d'); el.removeEventListener('animationend', end); }; el.addEventListener('animationend', end); };
    if (!prev || prev.length !== sig.length) {
      const rd = radialDelays(cells);
      cells.forEach((c, k) => { c.style.setProperty('--mo-d', (rd.has(c) ? rd.get(c) : GAP[Math.min(k, 9)]) + 'ms'); c.classList.add('mo-in'); tidy(c, 'mo-in'); });
      return;
    }
    cells.forEach((c, k) => {
      if (sig[k] === prev[k] || sig[k] === '-') return;
      const [x, y] = mid(c);
      if (sig[k] === 's') { c.classList.add('mo-flip'); tidy(c, 'mo-flip'); ringAt(x, y, css('--ok') || '#3DDC97', 110); }
      else { ringAt(x, y, css('--bad') || '#FF6B6B', 200); sparksAt(x, y, [css('--bad') || '#FF6B6B', '#FFC94A', '#fff'], 16, 90); }
    });
  }

  // ---------- كشف الإجابة: احتفال على الخيار الصح، ووميض للمشارك ----------
  const revealKey = new WeakMap(), mineKey = new WeakMap();
  function reveal(root) {
    const right = root.querySelector('.mc-opt.is-right, .rx-cell.is-right');
    if (!right) revealKey.delete(root);
    else {
      const key = (($('#gName') || {}).textContent || '') + '|' + right.textContent + '|' + [...right.parentElement.children].indexOf(right);
      if (revealKey.get(root) !== key) {
        revealKey.set(root, key);
        const [x, y, r] = mid(right);
        if (r.width) { ringAt(x, y, css('--ok') || '#3DDC97', Math.max(170, r.width * 0.9)); sparksAt(x, y, [css('--ok') || '#3DDC97', css('--gold') || '#FFC94A', '#fff'], 14, Math.max(70, r.width * 0.42)); }
      }
    }
    // الجوال فقط: نتيجتي أنا
    if (root.id !== 'pgame' || root.querySelector('.st-me')) return; // في المسارح لها بطاقتها (stages.js)
    const me = root.querySelector('.rx-me.ok, .rx-me.no, .my-wrong');
    if (!me) { mineKey.delete(root); return; }
    const kind = me.classList.contains('ok') ? 'ok' : 'no';
    const k2 = kind + '|' + me.textContent;
    if (mineKey.get(root) === k2) return;
    mineKey.set(root, k2);
    flash(kind);
    if (kind === 'no') { try { navigator.vibrate && navigator.vibrate([30, 40, 30]); } catch (e) { /* */ } }
  }

  // ---------- ٢) الضغط ----------
  document.addEventListener('pointerdown', (e) => {
    if (reduced()) return;
    const b = e.target.closest('.mc-opt, .rx-cell, .btn, .mode-card, .bk-skip');
    if (!b || b.disabled) return;
    const r = b.getBoundingClientRect();
    const s = Math.max(r.width, r.height) * 2.2;
    const rip = document.createElement('span');
    rip.className = 'mo-rip';
    rip.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;--s:${s}px`;
    b.classList.add('mo-rip-host');
    b.appendChild(rip);
    setTimeout(() => { rip.remove(); if (!b.querySelector('.mo-rip')) b.classList.remove('mo-rip-host'); }, 600);
  }, { passive: true });
  document.addEventListener('pointerup', (e) => {
    if (reduced() || !(e.target instanceof Element)) return;
    const b = e.target.closest('.btn, .mode-card, .mc-opt, .rx-cell, .mcell, .icon-btn');
    if (!b || b.disabled || !b.isConnected) return;
    wa(b, [{ transform: 'translateY(3px) scale(.95)' }, { transform: 'none' }], { duration: 380, easing: SPRING });
  }, { passive: true });
  function lockIn(el) {
    if (reduced() || el.classList.contains('mo-lock')) return;
    el.classList.add('mo-lock');
    try { navigator.vibrate && navigator.vibrate(12); } catch (e) { /* */ }
    setTimeout(() => el.classList.remove('mo-lock'), 650);
  }

  // ---------- ٣) لافتة الجولة ----------
  let lastRound = '';
  function roundBanner(title, sub, small) {
    const key = title + '|' + sub;
    if (key === lastRound || reduced()) { lastRound = key; return; }
    lastRound = key;
    const ov = document.createElement('div');
    ov.className = 'mo-round' + (small ? ' small' : '');
    ov.innerHTML = `<i class="band"></i><div class="pill">${title}<small>${sub}</small></div>`;
    document.body.appendChild(ov);
    if (!small && F().FX && F().FX.swoosh) F().FX.swoosh();
    setTimeout(() => ov.remove(), 1150);
  }

  // ---------- ٤) النقاط ----------
  const toNum = (t) => {
    const s = (F().toLatin ? F().toLatin(t) : t).replace(/[⁦-⁩\s٬,]/g, '').replace('−', '-');
    const m = s.match(/[+-]?\d+/);
    return m ? +m[0] : null;
  };
  function countUp(el, from, to, fmt, dur = 700) {
    if (reduced() || from === to) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = (t) => {
      if (!el.isConnected) return;
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(2, -10 * p);
      el.textContent = fmt(Math.round(from + (to - from) * (p >= 1 ? 1 : e)));
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = fmt(from);
    requestAnimationFrame(step);
    setTimeout(() => { if (el.isConnected) el.textContent = fmt(to); }, dur + 80); // ضمان الرقم النهائي لو توقفت الإطارات
  }
  function sparks(host, n = 12) {
    if (reduced()) return;
    const cols = ['var(--gold)', '#5CC2F5', '#1FA971', '#E0559B', '#fff'];
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, d = 40 + Math.random() * 40;
      s.className = 'mo-spark';
      s.style.cssText = `--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--c:${cols[i % cols.length]};--sd:${Math.random() * 80}ms`;
      host.appendChild(s);
      setTimeout(() => s.remove(), 1000);
    }
  }
  const plusFmt = (v) => (F().plus ? F().plus(v) : (v >= 0 ? '+' : '') + v);
  const numFmt = (v) => (F().num ? F().num(v) : String(v));
  function points(root) {
    // شرائط نقاط الجولة ونقاطي في الجوال
    root.querySelectorAll('.tdot.pts b, .my-pts b').forEach((b) => {
      if (seen.has(b)) return; seen.add(b);
      const v = toNum(b.textContent);
      if (v == null) return;
      countUp(b, 0, v, plusFmt);
      const box = b.closest('.my-pts');
      if (box && v > 0 && !box.dataset.mo) { box.dataset.mo = '1'; box.classList.add('mo-win'); sparks(box); }
    });
    root.querySelectorAll('.tdot.pts').forEach((t, i) => { if (!t.style.getPropertyValue('--mo-d')) t.style.setProperty('--mo-d', GAP[Math.min(i, GAP.length - 1)] + 'ms'); });
  }
  // صفوف الترتيب: تنزلق لمكانها الجديد والنقاط تعدّ من القديم
  let board = new Map();
  // المكان داخل اللوحة نفسها: لو قيس من الشاشة طارت الصفوف كلما تحركت اللوحة أو كانت حركة سابقة ماشية
  const rowTop = (r) => { const h = r.parentNode.firstElementChild; return r.offsetTop - (h ? h.offsetTop : 0); };
  function snapBoard(side) {
    board = new Map();
    side.querySelectorAll('.srow').forEach((r) => {
      const n = r.querySelector('.nm b'), p = r.querySelector('.pts');
      if (n && p) board.set(r.dataset.u, { top: rowTop(r), pts: +r.dataset.p || 0, w: r.style.getPropertyValue('--w') });
    });
  }
  function animateBoard(side) {
    const old = board;
    if (!reduced()) side.querySelectorAll('.srow').forEach((r) => {
      const n = r.querySelector('.nm b'), p = r.querySelector('.pts');
      if (!n || !p) return;
      const o = old.get(r.dataset.u);
      if (!o) return;
      const dy = o.top - rowTop(r);
      if (Math.abs(dy) > 2) r.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)' });
      const nv = +r.dataset.p || 0;
      if (nv !== o.pts && p.firstChild && p.firstChild.nodeType === 3) {
        const node = p.firstChild;
        const t0 = performance.now();
        const step = (t) => { if (!node.isConnected) return; const k = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(2, -10 * k); node.textContent = numFmt(Math.round(o.pts + (nv - o.pts) * (k >= 1 ? 1 : e))); if (k < 1) requestAnimationFrame(step); };
        node.textContent = numFmt(o.pts); requestAnimationFrame(step);
        setTimeout(() => { if (node.isConnected) node.textContent = numFmt(nv); }, 780);
        if (nv > o.pts) { r.classList.add('mo-gain'); setTimeout(() => r.classList.remove('mo-gain'), 950); plusChip(r, plusFmt(nv - o.pts)); }
        const w = r.style.getPropertyValue('--w');
        if (o.w && w && o.w !== w) { r.style.setProperty('--w', o.w); void r.offsetWidth; requestAnimationFrame(() => r.style.setProperty('--w', w)); }
      }
    });
    requestAnimationFrame(() => snapBoard(side));
  }

  // ---------- المراقبة ----------
  const queued = new Set();
  function schedule(root) {
    if (queued.has(root)) return;
    queued.add(root);
    requestAnimationFrame(() => { queued.delete(root); mines(root); enter(root); points(root); reveal(root); });
  }
  function watch(sel, fn, opts = { childList: true, subtree: true }) {
    const el = $(sel);
    if (!el) return;
    new MutationObserver(() => fn(el)).observe(el, opts);
    fn(el);
  }
  function init() {
    ['#stage', '#pgame', '#endList', '#boardList', '#waitCard', '#whoStrip', '#endPlayers', '#playersTop'].forEach((s) => watch(s, schedule));
    // الجوال: تثبيت الاختيار
    const pg = $('#pgame');
    if (pg) new MutationObserver((ms) => ms.forEach((m) => {
      const t = m.target;
      if (m.type !== 'attributes' || !(t instanceof Element)) return;
      if ((m.attributeName === 'class' && t.classList.contains('picked') && !(m.oldValue || '').includes('picked')) ||
        (m.attributeName === 'aria-pressed' && t.getAttribute('aria-pressed') === 'true' && m.oldValue !== 'true')) lockIn(t);
    })).observe(pg, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'aria-pressed'] });
    // الترتيب الجانبي في الشاشة الكبيرة
    const side = $('#sideScore');
    if (side) { snapBoard(side); new MutationObserver(() => animateBoard(side)).observe(side, { childList: true }); }
    // لافتة الجولة: الشاشة الكبيرة
    const meta = $('#gMeta');
    if (meta) new MutationObserver(() => {
      const t = meta.textContent || '';
      if (t.includes('الجولة') && !t.includes('بالدور')) roundBanner(`<i>${($('#gIco') || {}).textContent || ''}</i>${($('#gName') || {}).textContent || ''}`, t, false);
    }).observe(meta, { childList: true, characterData: true, subtree: true });
    // الانتقال للنتائج والختام: شعاع يمسح الشاشة
    document.querySelectorAll('.screen').forEach((s) => new MutationObserver(() => {
      if (s.classList.contains('active') && /screen-(board|end)/.test(s.id)) beam();
    }).observe(s, { attributes: true, attributeFilter: ['class'] }));
    // الجوال بدون لافتة: الخانات لازم تبان فورًا في فقرات السرعة
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  return { sparks, roundBanner, sparksAt, ringAt, flash, beam, plusChip, SPRING };
})();
