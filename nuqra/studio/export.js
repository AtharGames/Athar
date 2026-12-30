/* نُقرة | يعطي بلندر وصف الحفر: node studio/export.js <عالم> <ملف.json> */
const W = require('../js/worlds.js'), C = require('../js/course.js'), P = require('../js/sim.js'), fs = require('fs'), [w, out] = process.argv.slice(2), D = W.get(w);
const holes = D.holes.map((h, i) => { const c = C.compile(h), M = new Float64Array(12), S = { k: 0, from: 0, t0: -9999 };
  return { id: h.id, i, at: h.at, rot: h.rot || 0, K: c.K, art: c.art, tee: c.tee, cup: c.cup, mat: c.mat, aabb: c.aabb, box: c.box, gates: c.gates.map((g) => ({ name: g.name, at: [g.x, g.y, g.z], r: g.r, out: g.out, d: g.d, area: g.area })), pools: c.pools, movers: c.movers.map((m) => ({ name: m.name, axis: m.axis, piv: m.piv, live: m.live, state: m.state, mov: m.mov, by: m.by, rot: m.rot, reach: m.reach, pose0: Array.from(P.pose(m, 0, S, M)), posts: m.posts })) }; });
fs.writeFileSync(out, JSON.stringify({ id: w, name: D.name, holes })); console.log(w, holes.length, 'حفر');
