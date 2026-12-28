/* نُقرة | سجل العوالم. كل عالم ملف في holes/ يسجّل نفسه بـ Worlds.add */
(function (root, make) { if (typeof module === 'object' && module.exports) { module.exports = make(); global.Worlds = module.exports; for (const f of ['../tests/gym.js', './holes/dilam.js', './holes/hail.js', './holes/disah.js', './holes/fayfa.js']) { try { require.resolve(f); } catch { continue; } require(f); } } else root.Worlds = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const all = {}, order = [];
  return { add(w) { all[w.id] = w; (w.zones || []).forEach((z, i) => { if (w.holes[i]) w.holes[i].zones = z; }); /* أسماء الساحات بترتيب الحفر */ if (!w.test) order.push(w.id); return w; }, get: (id) => all[id], ids: () => order.slice(), all };
});
