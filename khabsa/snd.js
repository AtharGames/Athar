/* خبصة | الأصوات: مؤثرات كرتون وورق وماء فقط، بلا موسيقى ولا آلات. المصادر في sounds/MANIFEST.md */
window.Snd = (() => {
  'use strict';
  const base = new URL('sounds/', document.currentScript.src).href, buf = {}, raw = {};
  let ctx = null, on = true; try { on = localStorage.getItem('khabsa-mute') !== '1'; } catch { /* تجاهل */ }
  ['lid', 'tap1', 'tap2', 'tape', 'thud', 'stamp', 'slide', 'page', 'snip', 'card', 'stick', 'win', 'splash', 'cup', 'cloth'].forEach((n) => {
    fetch(base + n + '.mp3').then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => { raw[n] = b; if (ctx) dec(n); }).catch(() => {});
  });
  const dec = (n) => { if (raw[n] && !buf[n]) ctx.decodeAudioData(raw[n].slice(0), (b) => { buf[n] = b; }, () => {}); };
  function wake() {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C(); Object.keys(raw).forEach(dec); }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  addEventListener('pointerdown', wake, { capture: true });
  const log = []; // للاختبار الآلي
  function play(n, vol = 1, rate = 1) {
    if (!on) return; log.push(n);
    if (!ctx || !buf[n]) return;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buf[n]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(ctx.destination); s.start();
  }
  function toggle() { on = !on; try { localStorage.setItem('khabsa-mute', on ? '0' : '1'); } catch { /* تجاهل */ } if (!on && ctx) ctx.suspend(); else wake(); return on; }
  return { play, toggle, log, get on() { return on; } };
})();
