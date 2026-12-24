/* =========================================================
   خبصة | الحركة اللحظية المشتركة: عصا تحكم بالإبهام، وتنعيم مواضع بقية اللاعبين
   Live.pad(el)   → { x, y, on, stop() }  اتجاه السحب (−1..1) من أي مكان في el، والأسهم وWASD على الحاسوب
   Live.btn(el, 'ادفع', 'push', fn) زر فعل للإصبع الثاني
   Live.track()   → { push(id, m), at(id) } تنعيم المواضع القادمة من الشبكة (متأخرة 220 مث)
   m هو ما كتبه c.live(id, {x, y, ...}). كل القيم أرقام، وقرّبها إلى خانتين.
   ========================================================= */
window.Live = (() => {
  'use strict';
  function pad(el, max = 46) {
    const P = { x: 0, y: 0, on: false }, ui = document.createElement('div'); ui.className = 'stick'; ui.innerHTML = '<i></i>'; el.append(ui); let id = null, sx = 0, sy = 0; const keys = {};
    const set = (dx, dy) => { const l = Math.hypot(dx, dy), k = l > max ? max / l : 1; P.x = l < 7 ? 0 : dx * k / max; P.y = l < 7 ? 0 : dy * k / max; ui.firstChild.style.transform = `translate(${dx * k}px,${dy * k}px)`; };
    const down = (e) => { if (id !== null) return; id = e.pointerId; sx = e.clientX; sy = e.clientY; P.on = true; const r = el.getBoundingClientRect(); ui.style.left = sx - r.left + 'px'; ui.style.top = sy - r.top + 'px'; ui.classList.add('on'); set(0, 0); try { el.setPointerCapture(id); } catch { /* تجاهل */ } };
    const move = (e) => { if (e.pointerId === id) set(e.clientX - sx, e.clientY - sy); };
    const up = (e) => { if (e.pointerId !== id) return; id = null; P.on = false; P.x = P.y = 0; ui.classList.remove('on'); };
    const key = (v) => (e) => { const d = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }[e.code]; if (!d || (e.target && e.target.tagName === 'INPUT')) return; e.preventDefault(); keys[d] = v; if (id !== null) return; const x = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), y = (keys.d ? 1 : 0) - (keys.u ? 1 : 0), l = Math.hypot(x, y) || 1; P.x = x / l; P.y = y / l; };
    const kd = key(1), ku = key(0); el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('keydown', kd); addEventListener('keyup', ku);
    P.stop = () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); ui.remove(); }; return P;
  }
  /* زر فعل فوق الملعب، يعمل بالإصبع الثاني والعصا بيدك. fn ترجع false إذا لم يحن وقته. cool(0..1) كم بقي من راحته */
  const ICON = { sword: '<path d="M38 7 19 26M38 7l1 8-17 16M14 25l10 10M18 30 8 40M11 43l-6-6"/>', bow: '<path d="M12 8c18 2 26 10 28 28M12 8l28 28M9 39 32 16M32 16l-8 1M32 16l-1 8M9 39l1-7M9 39l7-1"/>', shield: '<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="5"/><path d="M24 7v5M24 36v5M7 24h5M36 24h5"/>', run: '<path d="M8 12l12 12L8 36M24 12l12 12-12 12"/>', push: '<path d="M8 26h22M22 16l11 10-11 10M38 12v28"/>', jump: '<path d="M24 40V12M12 23 24 11l12 12"/>', hit: '<path d="M10 38 28 20M25 11l13 13-6 6-13-13z"/>', grab: '<path d="M12 22v-8M20 20V9M28 20V9M36 22v-8M12 22c0 12 4 18 12 18s12-6 12-18"/>', wear: '<path d="M10 16c9-6 19-6 28 0-1 13-6 21-14 24-8-3-13-11-14-24zM17 22h5M27 22h5"/>', eye: '<path d="M6 24c9-15 27-15 36 0-9 15-27 15-36 0z"/><circle cx="24" cy="24" r="5"/>' };
  function btn(el, text, icon, fn, cls = '') {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'act ' + cls; b.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${ICON[icon] || ''}</svg><span>${text}</span><i></i>`; const eat = (e) => { e.preventDefault(); e.stopPropagation(); };
    b.addEventListener('pointerdown', (e) => { eat(e); b.classList.add('dn'); fn(); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => b.addEventListener(n, () => b.classList.remove('dn'))); b.addEventListener('contextmenu', eat); b.addEventListener('keydown', (e) => { if (e.code === 'Enter' && !e.repeat) { eat(e); fn(); } }); b.addEventListener('click', eat);
    el.append(b); let was = -1, t0 = text, i0 = icon;
    return { el: b, cool(k) { k = Math.round(Math.max(0, Math.min(1, k)) * 20) / 20; if (k === was) return; was = k; b.style.setProperty('--k', k); b.classList.toggle('cold', k > 0); }, say(t, ic) { if (t !== t0) { t0 = t; b.querySelector('span').textContent = t; } if (ic && ic !== i0) { i0 = ic; b.querySelector('svg').innerHTML = ICON[ic]; } }, show(v) { b.hidden = !v; }, stop() { b.remove(); } };
  }
  function track(lag = 220) {
    const B = {};
    return {
      push(id, m) { if (!m) return; const b = B[id] || (B[id] = []), l = b[b.length - 1], s = JSON.stringify(m); if (l && l.s === s) return; b.push({ t: performance.now(), m, s }); if (b.length > 8) b.shift(); },
      at(id) { const b = B[id]; if (!b || !b.length) return null; const t = performance.now() - lag; let i = b.length - 1; while (i > 0 && b[i].t > t) i--; const p = b[i], q = b[i + 1]; if (!q || p.t > t) return Object.assign({}, p.m); const f = Math.max(0, Math.min(1, (t - Math.max(p.t, q.t - 260)) / (q.t - Math.max(p.t, q.t - 260) || 1))), o = Object.assign({}, q.m); ['x', 'y'].forEach((k) => { if (k in p.m && k in q.m) o[k] = p.m[k] + (q.m[k] - p.m[k]) * f; }); return o; }
    };
  }
  return { pad, btn, track };
})();
