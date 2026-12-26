/* نُقرة | الأصوات: تسجيلات CC0 حقيقية (sounds/MANIFEST.md) وصوت تدحرج يولَّد من ضجيج مرشّح. بلا موسيقى ولا آلات، وتتبع زر الكتم المشترك */
window.Snd = (() => {
  'use strict';
  const KEY = 'athar-sound', N = 'putt cup wood1 wood2 splash wings creak pour tin sand press flip cloth birds crickets'.split(' '); let ctx = null, bus, buf = {}, on = true, rollG = null, rollF = null, bed = null, bedName = '', root = 'sounds/'; try { on = localStorage.getItem(KEY) !== '0'; } catch { /* بلا تخزين */ }
  function unlock() {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { ctx = new C(); } catch { return; } const lim = ctx.createDynamicsCompressor(); lim.connect(ctx.destination); bus = ctx.createGain(); bus.gain.value = on ? 1 : 0; bus.connect(lim);
      N.forEach((n) => fetch(root + n + '.mp3').then((r) => r.arrayBuffer()).then((a) => ctx.decodeAudioData(a)).then((b) => { buf[n] = b; if (n === bedName) ambient(n); }).catch(() => {}));
      const l = ctx.sampleRate * 2, b = ctx.createBuffer(1, l, ctx.sampleRate), d = b.getChannelData(0); let q = 0; for (let i = 0; i < l; i++) { q = q * 0.96 + (Math.random() * 2 - 1) * 0.28; d[i] = q; } const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; rollF = ctx.createBiquadFilter(); rollF.type = 'bandpass'; rollF.frequency.value = 400; rollF.Q.value = 0.8; rollG = ctx.createGain(); rollG.gain.value = 0; s.connect(rollF).connect(rollG).connect(bus); s.start(); }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  function play(n, vol = 1, rate = 1, pan = 0) { if (!on || !ctx || !buf[n] || vol < 0.02) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate; g.gain.value = Math.min(1.4, vol); if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); s.connect(g).connect(p).connect(bus); } else s.connect(g).connect(bus); s.start(); return s; }
  // تدحرج: v السرعة، و m خامة السطح
  function roll(v, m = 0) { if (!rollG) return; const t = ctx.currentTime, k = Math.min(1, v / 7), bright = [420, 760, 260, 180, 620, 420, 420, 420, 480][m] || 420; rollG.gain.setTargetAtTime(v < 0.08 ? 0 : 0.04 + k * 0.42, t, 0.05); rollF.frequency.setTargetAtTime(bright * (0.55 + k * 1.3), t, 0.06); }
  function ambient(n) { bedName = n; if (bed) { const b = bed; b.g.gain.setTargetAtTime(0, ctx.currentTime, 0.6); setTimeout(() => { try { b.s.stop(); } catch { /* انتهى */ } }, 2500); bed = null; } if (!n || !ctx || !buf[n]) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(0.32, ctx.currentTime, 1.5); s.connect(g).connect(bus); s.start(); bed = { s, g }; }
  function set(v) { on = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* تجاهل */ } if (bus) bus.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, 0.05); }
  document.addEventListener('visibilitychange', () => { if (ctx) { if (document.hidden) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {}); } });
  return { unlock, play, roll, ambient, toggle: () => { set(!on); return on; }, set, get on() { return on; }, root(r) { root = r; } };
})();
