/* صدى | الأصوات: نَفَس وصدى وحجر وريح (sounds/MANIFEST.md)، بلا موسيقى ولا آلات، وتتبع زر الكتم المشترك */
window.SadaSound = (() => {
  'use strict';
  const S = window.AtharSound, BASE = new URL('sounds/', (document.currentScript && document.currentScript.src) || location.href).href;
  const NAMES = ['call', 'echo', 'fade', 'stone', 'slab', 'pebble', 'knock', 'chisel', 'claps', 'wind'], VOL = { call: .55, echo: .75, fade: .5, stone: .85, slab: .5, pebble: .5, knock: .7, chisel: .5, claps: .75 };
  const raw = {}, buf = {}, log = []; let c = null, wind = null, wg = null, want = false;
  const dec = (n) => { if (c && raw[n] && !buf[n]) c.decodeAudioData(raw[n].slice(0), (b) => { buf[n] = b; if (n === 'wind') breeze(want); }, () => {}); };
  NAMES.forEach((n) => fetch(BASE + n + '.mp3').then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => { if (b) { raw[n] = b; dec(n); } }).catch(() => {}));
  function ac() {
    try { if (!c) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; c = new C(); NAMES.forEach(dec); } if (c.state === 'suspended') c.resume().catch(() => {}); } catch { /* تجاهل */ }
    return c;
  }
  ['pointerdown', 'keydown'].forEach((e) => document.addEventListener(e, ac, { capture: true, passive: true }));
  function play(n, { vol = 1, rate = 1 } = {}) {
    if (!S || !S.on) return; log.push(n); const a = ac(), b = buf[n]; if (!a || !b) return;
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = (VOL[n] || .6) * vol; s.connect(g).connect(a.destination); s.start();
  }
  // الريح أثناء اللعب فقط
  function breeze(on) {
    want = on; const go = on && S && S.on;
    if (go && !wind && c && buf.wind) { wind = c.createBufferSource(); wg = c.createGain(); wind.buffer = buf.wind; wind.loop = true; wg.gain.setValueAtTime(0, c.currentTime); wg.gain.linearRampToValueAtTime(.16, c.currentTime + 2); wind.connect(wg).connect(c.destination); wind.start(); }
    else if (!go && wind) { const w = wind, g = wg; wind = null; g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, .25); setTimeout(() => { try { w.stop(); } catch { /* تجاهل */ } }, 1200); }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { const w = want; breeze(false); want = w; } else breeze(want); });
  return { play, breeze, log, sync: () => breeze(want), get windOn() { return !!wind; } };
})();
