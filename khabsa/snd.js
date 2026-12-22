/* خبصة | الأصوات: مؤثرات كرتون وورق وماء فقط، بلا موسيقى ولا آلات. المصادر في sounds/MANIFEST.md */
window.Snd = (() => {
  'use strict';
  const base = new URL('sounds/', document.currentScript.src).href, buf = {}, raw = {};
  let ctx = null, on = true; try { on = localStorage.getItem('khabsa-mute') !== '1'; } catch { /* تجاهل */ }
  ['lid', 'tap1', 'tap2', 'tape', 'thud', 'stamp', 'slide', 'page', 'snip', 'card', 'stick', 'win', 'splash', 'cup', 'cloth', 'wings', 'sheep', 'hen'].forEach((n) => {
    fetch(base + n + '.mp3').then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => { raw[n] = b; if (ctx) dec(n); }).catch(() => {});
  });
  const dec = (n) => { if (raw[n] && !buf[n]) ctx.decodeAudioData(raw[n].slice(0), (b) => { buf[n] = b; }, () => {}); };
  function wake() {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C(); Object.keys(raw).forEach(dec); }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  addEventListener('pointerdown', wake, { capture: true });
  const log = []; // للاختبار الآلي
  // pan من −1 يسار إلى 1 يمين
  function play(n, vol = 1, rate = 1, pan = 0) {
    if (!on) return; log.push(n);
    if (!ctx || !buf[n]) return;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buf[n]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); out(g, pan); s.start();
  }
  const out = (g, pan) => { if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p).connect(ctx.destination); } else g.connect(ctx.destination); };
  // صفير فم: نغمة هوائية تصعد وتنزل، مع نفَس. k شكلها (0..3) حتى يختلف كل واحد
  let hiss = null;
  function whistle(vol = 1, pan = 0, k = 0) {
    if (!on) return; log.push('whistle'); if (!ctx || ctx.state !== 'running') return; const t = ctx.currentTime, f = 1500 + (k % 4) * 170, g = ctx.createGain(), o = ctx.createOscillator(), v = ctx.createOscillator(), vg = ctx.createGain(); out(g, pan);
    if (!hiss) { hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const P = [[[0, .8], [.16, 1.5], [.3, 1.45], [.55, .95]], [[0, 1.4], [.12, .9], [.3, 1.5], [.55, 1.5]], [[0, 1], [.2, 1], [.28, 1.6], [.55, 1.2]], [[0, 1.6], [.25, 1], [.4, 1.05], [.55, 1.6]]][k % 4]; o.type = 'sine'; P.forEach(([a, q], i) => (i ? o.frequency.exponentialRampToValueAtTime(f * q, t + a) : o.frequency.setValueAtTime(f * q, t)));
    v.frequency.value = 7; vg.gain.value = 22; v.connect(vg).connect(o.frequency); const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain(); n.buffer = hiss; bp.type = 'bandpass'; bp.frequency.value = f * 1.3; bp.Q.value = 3; ng.gain.value = .16; n.connect(bp).connect(ng).connect(g);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.24 * vol + .0001, t + .05); g.gain.setValueAtTime(.24 * vol + .0001, t + .42); g.gain.exponentialRampToValueAtTime(.0001, t + .58); o.connect(g); [o, v, n].forEach((x) => { x.start(t); x.stop(t + .62); });
  }
  function toggle() { on = !on; try { localStorage.setItem('khabsa-mute', on ? '0' : '1'); } catch { /* تجاهل */ } if (!on && ctx) ctx.suspend(); else wake(); return on; }
  return { play, whistle, toggle, log, get on() { return on; } };
})();
