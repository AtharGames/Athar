/* نُقرة | الأصوات. كلها تسجيلات حقيقية CC0 (sounds/MANIFEST.md): كرة قولف، وخزف، وخشب، وصفيح. بلا موسيقى ولا آلات، وتتبع زر الكتم المشترك.
   المبدأ: الكرة هي البطل. لكل سطح صوته وأكثر من نسخة فلا يتكرر، والمكان من حولها بعيد وخافت ويسكت لحظة الضرب. */
window.Snd = (() => {
  'use strict';
  const KEY = 'athar-sound', TAU = 6.2831853;
  // الإطلاق: 'shot' نبيطة، أو 'hit' مضرب يضرب الكرة. والسحب: '' صامت، أو 'cord' شدّ وتر، أو 'skin' شدّ جلدة النبيطة. وتدحرج الكرة صامت (طلب صاحب المشروع)
  const LAUNCH = 'shot', PULL = 'skin';
  // أصوات اللعب: [عدد النسخ، أهدأ ضربة، أقوى ضربة] بالديسيبل. ارفع الرقمين أو اخفضهما لتغيير صوت بعينه
  const SET = { hita: [2, -7, 0], hitb: [2, -2, 2], hitc: [2, 1, 4], wall: [4, -9, 3], wood: [4, -8, 3], bump: [2, -6, 3], stone: [2, -8, 2], clack: [3, -5, 4], land: [2, -12, -2], tibn: [2, -7, 3], kafar: [2, -6, 3], hole: [1, 4, 4], claps: [1, -13, -13], cheer: [1, -7, -7], shot: [1, -7, 4], cord: [2, -2, 0], skin: [2, -2, 0] };
  const ONE = 'splash wings creak pour tin sand press flip cloth birds crickets'.split(' '), AMB = -39; // مستوى أصوات المكان
  let ctx = null, bus, dry, wet, amb = null, buf = {}, on = true, last = {}, bed = null, bedName = '', room = '', root = 'sounds/', q = 0; try { on = localStorage.getItem(KEY) !== '0'; } catch { /* بلا تخزين */ }
  const db = (v) => 10 ** (v / 20), gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  function unlock() {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { ctx = new C({ latencyHint: 'interactive' }); } catch { return; }
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 3; lim.ratio.value = 14; lim.attack.value = 0.002; lim.release.value = 0.12; lim.connect(ctx.destination);
      bus = gain(on ? 1 : 0, lim); dry = gain(1, bus); wet = ctx.createConvolver(); const wg = gain(0.5, bus); wet.connect(wg); amb = gain(on ? 1 : 0, ctx.destination); space(room);
      const get = (n) => fetch(root + n + '.mp3').then((r) => r.arrayBuffer()).then((a) => ctx.decodeAudioData(a)).then((b) => { buf[n] = b; }).catch(() => {});
      Promise.all(Object.keys(SET).filter((k) => (/^hit/.test(k) ? LAUNCH === 'hit' : k === 'shot' ? LAUNCH === k : !/^(cord|skin)$/.test(k) || PULL === k)).flatMap((k) => (SET[k][0] === 1 ? [get(k)] : Array.from({ length: SET[k][0] }, (_, i) => get(k + i))))).then(() => Promise.all(ONE.map(get))).then(() => { if (bedName) ambient(bedName); }); }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  // صدى المكان: غرفة داخل برج أو صندوق، أو وادٍ يردّ الصوت
  function space(kind) { room = kind; if (!ctx) return; const T = { chamber: 0.7, canyon: 1.5 }[kind]; if (!T) { wet.buffer = null; return; } const n = Math.floor(T * ctx.sampleRate), b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / ctx.sampleRate; y += ((Math.random() * 2 - 1) - y) * (kind === 'chamber' ? 0.35 : 0.22); d[i] = y * Math.exp(-t * (kind === 'chamber' ? 7 : 4.2)) * (kind === 'chamber' ? 0.55 : 0.16); } if (kind === 'canyon') for (const [t, g] of [[0.21 + c * 0.02, 0.34], [0.46 - c * 0.03, 0.17], [0.78 + c * 0.04, 0.08]]) d[Math.floor(t * ctx.sampleRate)] += g; } wet.normalize = false; wet.buffer = b; }
  function out(s, vol, pan, rev) { const g = gain(vol); s.connect(g); let e = g; if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-0.8, Math.min(0.8, pan)); g.connect(p); e = p; } e.connect(dry); if (rev && wet.buffer) e.connect(wet); }
  function play(n, vol = 1, rate = 1, pan = 0, at = 0) { if (!on || !ctx || !buf[n] || vol < 0.01) return; const s = ctx.createBufferSource(); s.buffer = buf[n]; s.playbackRate.value = rate; out(s, Math.min(1.8, vol), pan, true); s.start(at ? ctx.currentTime + at : 0); return s; }
  /* صوت لعب: k من 0 إلى 1 قوة الضربة، وnear قربه من اللاعب، وpan يمين الشاشة أو يسارها */
  function strike(n, k = 1, near = 1, pan = 0, at = 0) { k = Math.max(0, Math.min(1, k)); if (n === 'hit') n = LAUNCH === 'shot' ? 'shot' : k < 0.34 ? 'hita' : k < 0.7 ? 'hitb' : 'hitc'; const c = SET[n], top = n === 'shot' ? 0.92 + 0.13 * k : 1; let i = 0; if (c[0] > 1) { do i = Math.floor(Math.random() * c[0]); while (i === last[n] && c[0] > 1); last[n] = i; } duck(n === 'hole' || n === 'cheer' ? 2.2 : 0.9); return play(c[0] > 1 ? n + i : n, db(c[1] + (c[2] - c[1]) * Math.sqrt(k)) * near, top * (1 + (Math.random() - 0.5) * 0.07), pan, at); }
  function duck(s) { if (!amb || !on) return; const t = ctx.currentTime; amb.gain.cancelScheduledValues(t); amb.gain.setTargetAtTime(0.2, t, 0.02); amb.gain.setTargetAtTime(1, t + s, 0.6); }
  // السحب: همسة شدّ في أوله، وثانية عند آخره. p من 0 إلى 1، و null عند الترك
  let pl = 0; function pull(p) { if (!PULL) return; if (p === null) { pl = 0; return; } if (pl < 1 && p > 0.12) { pl = 1; play(PULL + 0, db(SET[PULL][1])); } if (pl < 2 && p > 0.82) { pl = 2; play(PULL + 1, db(SET[PULL][2]), 1.08); } }
  /* المكان: نسيم خافت متغيّر، ونداء طائر بعيد كل حين من موضع مختلف. لا حلقة تتكرر */
  function noise() { const l = ctx.sampleRate * 5, b = ctx.createBuffer(1, l, ctx.sampleRate), d = b.getChannelData(0); let y = 0, z = 0; for (let i = 0; i < l; i++) { y = y * 0.985 + (Math.random() * 2 - 1) * 0.12; z += (y - z) * 0.2; d[i] = z; } for (let i = 0; i < 4000; i++) { const u = i / 4000; d[i] = d[i] * u + d[l - 4000 + i] * (1 - u); } return b; }
  function ambient(n) {
    bedName = n; q++; if (bed) { const b = bed; b.g.gain.setTargetAtTime(0, ctx.currentTime, 0.5); setTimeout(() => { try { b.s.stop(); b.l.stop(); } catch { /* انتهى */ } }, 2500); bed = null; } if (!n || !ctx) return; const K = { birds: ['birds', 1, 430], desert: ['birds', 1.7, 520], canyon: ['birds', 1.2, 380], crickets: ['crickets', 1, 360] }[n] || ['birds', 1, 430], id = q;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = gain(0, amb), l = ctx.createOscillator(), lg = gain(db(AMB) * 0.45 * K[1]); s.buffer = noise(); s.loop = true; s.loopEnd = s.buffer.duration - 4000 / ctx.sampleRate; f.type = 'bandpass'; f.frequency.value = K[2]; f.Q.value = 0.5; s.connect(f).connect(g); g.gain.setTargetAtTime(db(AMB) * 0.8 * K[1], ctx.currentTime, 1.5); l.frequency.value = 0.07; l.connect(lg).connect(g.gain); s.start(); l.start(); bed = { s, g, l };
    const call = () => { if (id !== q) return; const b = buf[K[0]]; if (b && on && !document.hidden) { const c = ctx.createBufferSource(), e = gain(0), p = ctx.createStereoPanner ? ctx.createStereoPanner() : gain(1), lp = ctx.createBiquadFilter(), T = 1.3 + Math.random() * 1.6, t = ctx.currentTime, V = db(AMB) * (0.8 + Math.random() * 0.9); lp.type = 'lowpass'; lp.frequency.value = 3400; c.buffer = b; c.playbackRate.value = 0.94 + Math.random() * 0.12; if (p.pan) p.pan.value = Math.random() * 1.5 - 0.75; c.connect(lp).connect(e).connect(p); p.connect(amb); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(V, t + 0.25); e.gain.setValueAtTime(V, t + T - 0.5); e.gain.linearRampToValueAtTime(0, t + T); c.start(t, Math.random() * Math.max(0.1, b.duration - T * 1.1), T + 0.1); } setTimeout(call, (K[0] === 'crickets' ? 2200 : 6500) + Math.random() * 9000); }; setTimeout(call, 3500);
  }
  function set(v) { on = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* تجاهل */ } if (bus) { const t = ctx.currentTime; bus.gain.setTargetAtTime(v ? 1 : 0, t, 0.05); amb.gain.cancelScheduledValues(t); amb.gain.setTargetAtTime(v ? 1 : 0, t, 0.05); } }
  const buzz = (p) => { if (on && navigator.vibrate) try { navigator.vibrate(p); } catch { /* غير مدعوم */ } }; // هزّة خفيفة في الأندرويد
  document.addEventListener('visibilitychange', () => { if (ctx) { if (document.hidden) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {}); } });
  return { unlock, play, strike, pull, ambient, space, buzz, toggle: () => { set(!on); return on; }, set, get on() { return on; }, root(r) { root = r; } };
})();
