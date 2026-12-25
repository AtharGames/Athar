"""رسمة بطاقة «كشتة القروم» في الرئيسية: ترسمها art.js و camp.js نفسها على لوحة ٨٠٠×٤٥٠ وتُحفظ في kashta/img/card.webp
   python3 kashta/img/make_card.py   (من جذر المستودع، بعد أي تعديل على الرسم. يحتاج playwright ومتصفح Chrome)"""
import asyncio, base64, pathlib
from playwright.async_api import async_playwright
R = pathlib.Path(__file__).resolve().parent.parent
JS = """async () => {
  const c = document.createElement('canvas'); c.width = 800; c.height = 450; const x = c.getContext('2d'), K = KashtaArt, C = KashtaCamp, Z = { wadha: { d: 9, t: [2, 2, 1, 2, 2] } };
  const L = [['byt', 168, 318, 2.35], ['sadu', 170, 398, 1.45], ['samr', 508, 392, 0.86], ['fanous', 452, 316, 0.9], ['dallah', 262, 428, 0.95]]; await Promise.all(L.map((q) => K.itemImg(q[0], Z, 520).p)); const w = K.itemImg('wadha', Z, 620), t = K.img('truck', 'truck', K.truck(), 620), s = K.img('sit', 'sit', K.sitting('saleh'), 520); await Promise.all([w.p, t.p, s.p]);
  C.sky(x, 800, 450, 232, 0.08, 1); C.dunes(x, 800, 450, 232, 0.05); K.put(x, t, 440, 292 - 138 * 0.92, 0.92);
  L.slice(0, 2).forEach(([i, X, Y, k]) => K.put(x, K.itemImg(i, Z, 520), X - 60 * k, Y - 106 * k, k)); K.put(x, w, 520, 412 - 160 * 1.62, 1.62); L.slice(2, 4).forEach(([i, X, Y, k]) => K.put(x, K.itemImg(i, Z, 520), X - 60 * k, Y - 106 * k, k)); C.fire(x, 436, 424, 1.25, 2.1); K.put(x, s, 356, 436 - 92 * 1.32, 1.32); K.put(x, K.itemImg('dallah', Z, 520), 262 - 60 * 0.95, 432 - 106 * 0.95, 0.95);
  return c.toDataURL('image/webp', 0.9);
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox']); q = await b.new_page(); await q.set_content('<body></body>')
        for f in ('data.js', 'art.js', 'camp.js'): await q.add_script_tag(content=(R / f).read_text())
        d = await q.evaluate(JS); await b.close()
    f = R / 'img' / 'card.webp'; f.write_bytes(base64.b64decode(d.split(',')[1])); print('card.webp', f.stat().st_size // 1024, 'KB')
asyncio.run(main())
