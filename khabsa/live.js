/* =========================================================
   خبصة | الحركة اللحظية المشتركة: عصا تحكم بالإبهام، وتنعيم مواضع بقية اللاعبين
   Live.pad(el)   → { x, y, on, stop() }  اتجاه السحب (−1..1) من أي مكان في el، والأسهم وWASD على الحاسوب
   Live.track()   → { push(id, m), at(id) } تنعيم المواضع القادمة من الشبكة (متأخرة 220 مث)
   m هو ما كتبه c.live(id, {x, y, ...}). كل القيم أرقام، وقرّبها إلى خانتين.
   ========================================================= */
window.Live = (() => {
  'use strict';
  function pad(el, max = 46) {
    const P = { x: 0, y: 0, on: false }, ui = document.createElement('div'); ui.className = 'stick'; ui.innerHTML = '<i></i>'; el.append(ui); let id = null, sx = 0, sy = 0; const keys = {};
    const set = (dx, dy) => { const l = Math.hypot(dx, dy), k = l > max ? max / l : 1; P.x = l < 7 ? 0 : dx * k / max; P.y = l < 7 ? 0 : dy * k / max; ui.firstChild.style.transform = `translate(${dx * k}px,${dy * k}px)`; };
    const down = (e) => { if (id !== null || !e.isPrimary) return; id = e.pointerId; sx = e.clientX; sy = e.clientY; P.on = true; const r = el.getBoundingClientRect(); ui.style.left = sx - r.left + 'px'; ui.style.top = sy - r.top + 'px'; ui.classList.add('on'); set(0, 0); try { el.setPointerCapture(id); } catch { /* تجاهل */ } };
    const move = (e) => { if (e.pointerId === id) set(e.clientX - sx, e.clientY - sy); };
    const up = (e) => { if (e.pointerId !== id) return; id = null; P.on = false; P.x = P.y = 0; ui.classList.remove('on'); };
    const key = (v) => (e) => { const d = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }[e.code]; if (!d || (e.target && e.target.tagName === 'INPUT')) return; e.preventDefault(); keys[d] = v; if (id !== null) return; const x = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), y = (keys.d ? 1 : 0) - (keys.u ? 1 : 0), l = Math.hypot(x, y) || 1; P.x = x / l; P.y = y / l; };
    const kd = key(1), ku = key(0); el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('keydown', kd); addEventListener('keyup', ku);
    P.stop = () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); ui.remove(); }; return P;
  }
  function track(lag = 220) {
    const B = {};
    return {
      push(id, m) { if (!m) return; const b = B[id] || (B[id] = []), l = b[b.length - 1], s = JSON.stringify(m); if (l && l.s === s) return; b.push({ t: performance.now(), m, s }); if (b.length > 8) b.shift(); },
      at(id) { const b = B[id]; if (!b || !b.length) return null; const t = performance.now() - lag; let i = b.length - 1; while (i > 0 && b[i].t > t) i--; const p = b[i], q = b[i + 1]; if (!q || p.t > t) return Object.assign({}, p.m); const f = Math.max(0, Math.min(1, (t - Math.max(p.t, q.t - 260)) / (q.t - Math.max(p.t, q.t - 260) || 1))), o = Object.assign({}, q.m); ['x', 'y'].forEach((k) => { if (k in p.m && k in q.m) o[k] = p.m[k] + (q.m[k] - p.m[k]) * f; }); return o; }
    };
  }
  return { pad, track };
})();
