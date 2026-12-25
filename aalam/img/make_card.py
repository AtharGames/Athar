"""رسمة بطاقة «أعلام الدول» في الرئيسية: ترسمها saha.js نفسها على لوحة ٨٠٠×٤٥٠ وتُحفظ في aalam/img/card.webp
   python3 aalam/img/make_card.py   (من جذر المستودع، بعد أي تعديل على الرسم. يحتاج playwright ومتصفح Chrome وخط IBM Plex Sans Arabic)"""
import asyncio, base64, pathlib
from playwright.async_api import async_playwright
R = pathlib.Path(__file__).resolve().parent.parent
JS = """() => {
  const c = document.createElement('canvas'); c.width = 800; c.height = 450; const x = c.getContext('2d'), V = window.Saha, P = { pole: '#DCE4EA', hi: '#FFFFFF', lo: '#7F909E', ball: '#E3A92B' };
  let g = x.createLinearGradient(0, 0, 0, 450); [[0, '#69B4E4'], [0.5, '#C6E4F5'], [0.78, '#FBE8CB']].forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; x.fillRect(0, 0, 800, 450);
  const cloud = (X, Y, s) => { x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.roundRect(X - 84 * s, Y - 12 * s, 168 * s, 27 * s, 14 * s); x.fill(); [[-26, -17, 33], [26, -12, 23]].forEach(([a, b, r]) => { x.beginPath(); x.arc(X + a * s, Y + b * s, r * s, 0, 7); x.fill(); }); }; cloud(150, 84, 1); cloud(672, 62, 0.86); cloud(520, 180, 0.6);
  g = x.createLinearGradient(0, 336, 0, 450); g.addColorStop(0, '#DFD3BE'); g.addColorStop(1, '#F5EEE1'); x.fillStyle = g; x.fillRect(0, 336, 800, 114); x.strokeStyle = '#C3B79F'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 336); x.lineTo(800, 336); x.stroke(); x.strokeStyle = 'rgba(122,98,58,.26)'; x.lineWidth = 2; for (let i = -12; i <= 12; i++) { x.beginPath(); x.moveTo(400 + i * 46, 338); x.lineTo(400 + i * 92, 450); x.stroke(); } [362, 402].forEach((y) => { x.beginPath(); x.moveTo(0, y); x.lineTo(800, y); x.stroke(); });
  const base = (X, Y, w, h) => { const q = x.createLinearGradient(0, Y, 0, Y + h); q.addColorStop(0, '#FFFFFF'); q.addColorStop(1, '#DDD2BD'); x.fillStyle = q; x.strokeStyle = '#B9AC91'; x.lineWidth = 2.5; x.beginPath(); x.roundRect(X, Y, w, h, 4); x.fill(); x.stroke(); };
  [[44, 142, 116, 356, '#8257E5', 1.1], [158, 96, 132, 380, '#1FA971', 2.7], [560, 100, 132, 380, '#E8554E', 0.4], [678, 146, 104, 356, '#0FA3B1', 3.9]].forEach(([X, Y, w, b, col, p]) => { base(X - 13, b - 2, w * 0.55, 15); V.pole(x, X, Y, b, 7.5, P); V.wave(x, V.sign('؟', col, '#FFFFFF'), X + 4, Y + 4, w, w * 0.75, 0.4, { ph: p }); });
  base(236, 412, 330, 26); base(286, 386, 230, 28); V.pole(x, 318, 34, 388, 14, P); V.wave(x, V.sign('؟'), 325, 42, 244, 183, 0.62, { amp: 0.08, n: 96 });
  return c.toDataURL('image/webp', 0.9);
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox']); q = await b.new_page(); await q.set_content('<body style="font-family:IBM Plex Sans Arabic"><b>؟</b></body>')
        await q.add_script_tag(content=(R / 'saha.js').read_text()); await q.wait_for_timeout(300); d = await q.evaluate(JS); await b.close()
    f = R / 'img' / 'card.webp'; f.write_bytes(base64.b64decode(d.split(',')[1])); print('card.webp', f.stat().st_size // 1024, 'KB')
asyncio.run(main())
