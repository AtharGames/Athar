/* لَمّة | فتح اللعبة بلا إنترنت (وضع الجوال الواحد): الشبكة أولًا، والنسخة المحفوظة إذا انقطعت */
const V = 'lamma-4', A = '../assets/', CORE = ['./', 'style.css', 'app.js', 'solo.js', 'ui.js', 'core.js', 'words.js', 'cast.js', 'motion.js', 'net.js', 'firebase-config.js', '../buzzer/lib/qrcode.js', 'explain.js', 'games/common.js', 'games/barra.js', 'games/hirba.js', 'games/hirba.css', 'games/shakh.js', 'games/shakh.css', 'games/kamml.js', 'games/kamml.css', 'draw.js', 'img/pattern.svg', 'sounds/slam.mp3', 'sounds/creak.mp3', 'sounds/flare.mp3',
  A + 'athar.css', A + 'athar-feel.css', A + 'athar-explain.css', A + 'athar-sound.js', A + 'athar-feel.js', A + 'athar-explain.js', A + 'athar-mark.png', A + 'athar-mark-reversed.png', A + 'sounds/winner-cheer.mp3', ...['tap1', 'tap2', 'click', 'stick', 'card', 'page', 'slide', 'deal', 'stamp', 'thud', 'pencil', 'tape', 'cloth'].map((n) => A + 'sounds/ui/' + n + '.mp3')];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(V).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {}))))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('lamma-') && x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || (u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(V).then((x) => x.put(e.request, c)).catch(() => {}); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || Response.error())));
});
