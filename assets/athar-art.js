/* =========================================================
   أثَر | رسوم كرتونية بدل الإيموجي (assets/art)
   الرسوم ملصقات بخلفية شفافة من Openclipart برخصة CC0، وبعضها مرسوم لأثَر. المصادر في assets/art/MANIFEST.md
   - يبدّل أي إيموجي معروف في الصفحة برسمته، حتى لو كتبه كود اللعبة لاحقًا
   - استثناء عنصر: data-noart
   - رسمة مباشرة: AtharArt.img('bomb') أو AtharArt.img('💣')
   ========================================================= */
window.AtharArt = (() => {
  'use strict';
  const MAP = {"🧲": "magnet", "🛡": "shield", "💰": "chest", "💸": "wallet", "🪙": "coin", "👑": "crown", "🏆": "trophy", "🥇": "gold", "🏅": "gold", "🎖": "gold", "🥈": "silver", "🥉": "bronze", "🎯": "target", "⚡": "bolt", "📍": "pin", "⏳": "hourglass", "🔍": "lens", "🔎": "lens", "✏": "pencil", "✍": "pencil", "🏷": "tag", "📚": "books", "📕": "book", "📖": "openbook", "🎨": "palette", "🖼": "frame", "⚙": "gears", "🧩": "puzzle", "👁": "eye", "👀": "eye", "👂": "ear", "👆": "hand", "👉": "hand", "👈": "hand", "👇": "hand", "⌨": "keyboard", "🚫": "ban", "💬": "chat", "🗣": "chat", "🎉": "party", "👏": "clap", "🤖": "robot", "🤫": "lock", "🙈": "lock", "🏁": "flag", "🗺": "map", "✅": "check", "👥": "people", "📜": "scroll", "🔥": "fire", "💧": "drop", "💦": "drop", "💡": "bulb", "🍎": "apple", "🍌": "banana", "🍇": "grapes", "🥕": "carrot", "🍋": "lemon", "🦁": "lion", "🐯": "tiger", "🐆": "leopard", "🐄": "cow", "🚗": "car", "🚙": "car", "🚘": "car", "🚌": "bus", "🚲": "bike", "✈": "plane", "🐔": "hen", "🐧": "penguin", "🦅": "falcon", "🕊": "dove", "🐋": "whale", "🐬": "dolphin", "🦈": "shark", "🦭": "seal", "☀": "sun", "⭐": "star", "🌟": "star", "☁": "cloud", "🔨": "hammer", "🪛": "screwdriver", "🪚": "saw", "🪥": "toothbrush", "⚽": "football", "🏀": "basketball", "🏐": "volleyball", "🥚": "egg", "❄": "snowflake", "🍦": "icecream", "🧊": "ice", "🌶": "chili", "🍉": "watermelon", "🍓": "strawberry", "🍅": "tomato", "🐝": "bee", "🦋": "butterfly", "🐜": "ant", "🕷": "spider", "🐪": "camel", "🫏": "donkey", "🐈": "cat", "🐎": "horse", "⌚": "watch", "💻": "laptop", "☕": "coffee", "🍵": "tea", "🥛": "milk", "🍰": "cake", "🫒": "olive", "🥑": "avocado", "🥝": "kiwi", "🍊": "orange", "🐓": "rooster", "🦆": "duck", "🦉": "owl", "🦇": "bat", "🥒": "cucumber", "🫑": "pepper", "🌋": "volcano", "⛰": "mountain", "🏔": "mountain", "🏜": "desert", "🌈": "rainbow", "🐘": "elephant", "🦒": "giraffe", "🦓": "zebra", "🦘": "kangaroo", "🍕": "pizza", "🍔": "burger", "🍟": "fries", "🥗": "salad", "🌴": "palm", "⛺": "tent", "🔑": "key", "☂": "umbrella", "🐟": "fish", "🌹": "rose", "🛰": "satellite", "⛵": "sailboat", "🕯": "candle", "✂": "scissors", "🚆": "train", "🚀": "rocket", "🏠": "house", "🌳": "tree", "🐢": "turtle", "🎁": "gift", "🐐": "goat", "🦀": "crab", "⛱": "parasol", "🏺": "jar", "⚓": "ship", "🚢": "ship", "🐇": "rabbit", "🦌": "deer", "🕰": "clock", "🕐": "clock", "📺": "tv", "🕋": "kaaba", "🕌": "mosque", "🌊": "wave", "💥": "boom", "👓": "glasses", "🐑": "sheep", "🌕": "fullmoon", "🌑": "fullmoon", "💣": "bomb", "🌙": "moon", "📱": "phone", "➕": "plus", "↕": "updown", "🔀": "shuffle", "✨": "sparkle", "✖️٢": "x2", "📏": "ruler", "📊": "chart", "📶": "chart", "🎬": "movie", "🔗": "link", "🗑": "trash", "🧽": "eraser", "🪣": "bucket", "👤": "person", "❓": "question", "🔢": "numbers", "🧐": "lens"};
  const SVG = new Set(["bomb", "moon", "numbers", "phone", "plus", "question", "shuffle", "sparkle", "updown", "x2"]);
  const BASE = new URL('art/', document.currentScript.src).href;
  // حركة خاصة لبعض الرسوم، والباقي يدخل بنابض فقط
  const MOVE = { coin: 'flip', gears: 'turn', boom: 'burst', bolt: 'zap', magnet: 'pull', crown: 'bob', trophy: 'bob', gold: 'sway', silver: 'sway', bronze: 'sway', hourglass: 'tip', pin: 'drop', target: 'beat', star: 'beat', sparkle: 'beat', plane: 'fly', butterfly: 'fly', bee: 'fly', rocket: 'fly', chest: 'bob', shield: 'beat', clap: 'sway', hand: 'tap', fire: 'beat', wallet: 'sway' };
  const KEYS = Object.keys(MAP).sort((a, b) => b.length - a.length);
  const RX = new RegExp('(' + KEYS.join('|') + ')\\uFE0F?', 'g'), HAS = new RegExp(KEYS.join('|'));
  const name = (x) => MAP[x] || MAP[String(x).replace(/\uFE0F/g, '')] || (Object.values(MAP).includes(x) ? x : null);
  const url = (n) => BASE + n + (SVG.has(n) ? '.svg' : '.webp');
  const img = (x, cls = '') => { const n = name(x); return n ? `<img class="aart ${MOVE[n] ? 'am-' + MOVE[n] : ''} ${cls}" data-art="${n}" src="${url(n)}" alt="" draggable="false">` : ''; };
  const has = (x) => !!name(x);
  const preload = (l) => l.forEach((x) => { const n = name(x); if (n) new Image().src = url(n); });
  const SKIP = 'script,style,textarea,input,select,svg,canvas,[data-noart],[contenteditable]';
  function swap(t) {
    const s = t.nodeValue; if (!HAS.test(s) || !t.parentElement || t.parentElement.closest(SKIP)) return;
    const b = document.createElement('template');
    b.innerHTML = s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(RX, (_, e) => img(e));
    // داخل شبكة أو صف مرن: الرسمة ونصها قطعة واحدة، حتى لا ينفصلا
    if (/flex|grid/.test(getComputedStyle(t.parentElement).display) && s.replace(RX, '').trim()) { const w = document.createElement('span'); w.className = 'aart-w'; w.append(b.content); t.replaceWith(w); return; }
    t.replaceWith(b.content);
  }
  function fill(root) {
    if (root.nodeType === 3) { swap(root); return; }
    if (root.nodeType !== 1 || !HAS.test(root.textContent)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode); l.forEach(swap);
  }
  function boot() {
    fill(document.body);
    new MutationObserver((ms) => ms.forEach((m) => { if (m.type === 'characterData') swap(m.target); else m.addedNodes.forEach(fill); })).observe(document.body, { childList: true, characterData: true, subtree: true });
  }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
  return { img, url, has, name, fill, preload };
})();
