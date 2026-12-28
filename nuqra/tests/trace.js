/* نُقرة | يتتبع اللاعب الآلي في حفرة: أين تقف الكرة بعد كل ضربة. node nuqra/tests/trace.js dilam 6 [عدد] */
'use strict';
const L = require('./lab.js'), { P, Native } = L, [w, i, N] = [process.argv[2], process.argv[3] - 1, +(process.argv[4] || 5)];
(async () => { const C = L.hole(w, i), X = new Native(C), M = await L.solve(C, X), { V, nodes, key } = M, r = L.rng(4), K = C.K; const old = X.batch.bind(X); let log = null;
  X.batch = async (s) => { const z = await old(s); if (log && s.length === 1) log.push([s[0], z[0]]); return z; };
  for (let n = 0; n < N; n++) { log = []; await L.play(M, 1, 100 + n); console.log('—', n + 1, 'ضربات', log.length); log.forEach(([s, z], q) => console.log('   ', q + 1, 'حالة', s.k, 'من', (s.from || C.tee).map((v) => v.toFixed(1)).join(','), 'زاوية', Math.round(s.a / 16384 * 360), 'قوة', s.pw, 't', s.t0 % 1000, '→', z.in ? 'دخلت' : z.p.map((v) => v.toFixed(1)).join(','), z.on >= 0 ? 'على ' + C.movers[z.on].name : '', z.wet ? 'سقطت' : '', z.in ? '' : 'قيمة ' + (nodes.get(key(z)) ? V[nodes.get(key(z)).id][(s.k + 1) % K] : '?'))); void r; }
  X.close(); process.exit(0); })();
