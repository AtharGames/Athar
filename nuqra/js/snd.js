/* نُقرة | الأصوات: تسجيلات CC0 حقيقية (sounds/MANIFEST.md) وصوت تدحرج يولَّد من ضجيج مرشّح. بلا موسيقى ولا آلات، وتتبع زر الكتم المشترك */
window.Snd = (() => {
  'use strict';
  const KEY = 'athar-sound', BED = 0.055, /* مستوى الخلفية: بعيدة، وتخفت أكثر مع كل ضربة */ N = 'hit wall plank hole putt cup wood1 wood2 splash wings creak pour tin sand press flip cloth birds crickets'.split(' '); let ctx = null, bus, amb = null, buf = {}, on = true, rollG = null, rollF = null, bed = null, bedName = '', root = 'sounds/'; try { on = localStorage.getItem(KEY) !== '0'; } catch { /* بلا تخزين */ }
  function unlock() {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { ctx = new C(); } catch { return; } const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 3; lim.ratio.value = 14; lim.attack.value = 0.002; lim.release.value = 0.14; lim.connect(ctx.destination); bus = ctx.createGain(); bus.gain.value = on ? 1 : 0; bus.connect(lim); amb = ctx.createGain(); amb.gain.value = on ? 1 : 0; amb.connect(ctx.destination); // الخلفية خارج الضاغط، فلا يرفعها
      N.forEach((n) => fetch(root + n + '.mp3').then((r) => r.arrayBuffer()).then((a) => ctx.decodeAudioData(a)).then((b) => { buf[n] = b; if (n === bedName) ambient(n); }).catch(() => {}));
      const l = ctx.sampleRate * 2, b = ctx.createBuffer(1, l, ctx.sampleRate), d = b.getChannelData(0); let q = 0; for (let i = 0; i < l; i++) { q = q * 0.96 + (Math.random() * 2 - 1) * 0.28; d[i] = q; } const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; rollF = ctx.createBiquadFilter(); rollF.type = 'bandpass'; rollF.frequency.value = 400; rollF.Q.value = 0.8; rollG = ctx.createGain(); rollG.gain.value = 0; s.connect(rollF).connect(rollG).connect(bus); s.start(); }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  function play(n, vol = 1, rate = 1, pan = 0) { if (!on || !ctx || !buf[n] || vol < 0.02) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate; g.gain.value = Math.min(1.4, vol); if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); s.connect(g).connect(p).connect(bus); } else s.connect(g).connect(bus); s.start(); return s; }
  /* أصوات اللعب: [أهدأ، أقوى]. k من 0 إلى 1 قوة الضربة. الخلفية تخفت لحظتها ثم ترجع */
  const LV = { hit: [0.75, 1.3], wall: [0.5, 1.3], plank: [0.55, 1.35], hole: [1.35, 1.35] };
  function strike(n, k = 1, near = 1, pan = 0) { const l = LV[n], v = (l[0] + (l[1] - l[0]) * Math.sqrt(Math.max(0, Math.min(1, k)))) * near; duck(n === 'hole' ? 1.6 : 0.7); return play(n, v, 1 + (Math.random() - 0.5) * 0.08 - (n === 'hit' ? k * 0.08 : 0), pan); }
  function duck(s) { if (!amb || !on) return; const t = ctx.currentTime; amb.gain.cancelScheduledValues(t); amb.gain.setTargetAtTime(0.25, t, 0.02); amb.gain.setTargetAtTime(1, t + s, 0.5); }
  // تدحرج: v السرعة، و m خامة السطح
  function roll(v, m = 0) { if (!rollG) return; const t = ctx.currentTime, k = Math.min(1, v / 7), bright = [420, 760, 260, 180, 620, 420, 420, 420, 480][m] || 420; rollG.gain.setTargetAtTime(v < 0.08 ? 0 : 0.03 + k * 0.3, t, 0.05); rollF.frequency.setTargetAtTime(bright * (0.55 + k * 1.3), t, 0.06); }
  function ambient(n) { bedName = n; if (bed) { const b = bed; b.g.gain.setTargetAtTime(0, ctx.currentTime, 0.6); setTimeout(() => { try { b.s.stop(); } catch { /* انتهى */ } }, 2500); bed = null; } if (!n || !ctx || !buf[n]) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(BED, ctx.currentTime, 1.5); s.connect(g).connect(amb); s.start(); bed = { s, g }; }
  function set(v) { on = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* تجاهل */ } if (bus) { bus.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, 0.05); amb.gain.cancelScheduledValues(ctx.currentTime); amb.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, 0.05); } }
  document.addEventListener('visibilitychange', () => { if (ctx) { if (document.hidden) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {}); } });
  return { unlock, play, strike, roll, ambient, toggle: () => { set(!on); return on; }, set, get on() { return on; }, root(r) { root = r; } };
})();
