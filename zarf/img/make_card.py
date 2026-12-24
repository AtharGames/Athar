"""رسمة بطاقة «الظرف السري» في الرئيسية: يركّبها من رسم المشاور والظرف في nawer.js ويحفظها في zarf/img/card.svg
   python3 zarf/img/make_card.py   (من جذر المستودع، بعد أي تعديل على الرسم. يحتاج playwright ومتصفح Chrome)"""
import asyncio, pathlib, re
from playwright.async_api import async_playwright
R = pathlib.Path(__file__).resolve().parent.parent
CSS = '.e-b{fill:#DDB982;stroke:#2A1B14;stroke-width:6}.e-f{fill:#CBA36A;stroke:#2A1B14;stroke-width:5;stroke-linejoin:round}.e-l{fill:none;stroke:#2A1B14;stroke-width:4;opacity:.4}.wax{fill:#B3261E;stroke:#7E1612;stroke-width:4}.wax-in{fill:none;stroke:#7E1612;stroke-width:3}.wax-hi{fill:none;stroke:#D85A4F;stroke-width:4;stroke-linecap:round}.wax-m{fill:#7E1612}.wax-s{fill:none;stroke:#7E1612;stroke-width:5;stroke-linecap:round}.v1 .e-b{fill:#F2E4C6}.v1 .e-f{fill:#E2CFA6}.v2 .e-b{fill:#B9C9C6}.v2 .e-f{fill:#9DB2AF}'
JS = """() => {
  const N = window.Nawer, at = (v, x, y, w, r = 0) => N.env(v).replace('<svg ', `<svg x="0" y="0" width="308" height="198" `).replace(/^/, `<g transform="translate(${x} ${y}) rotate(${r}) scale(${w / 308})">`) + '</g>';
  const hole = (x, y, v) => `<rect x="${x}" y="${y}" width="104" height="82" rx="4" fill="#2B1A10"/>${v < 0 ? '' : at(v, x + 14, y + 14, 76, (x + y) % 5 - 2)}`;
  const rack = (x0) => `<rect x="${x0 - 10}" y="40" width="238" height="196" rx="8" fill="#7A4B2C" stroke="#2A1B14" stroke-width="5"/>${[0, 1].map((r) => [0, 1].map((c) => hole(x0 + c * 114, 50 + r * 92, (x0 + r * 3 + c) % 3)).join('')).join('')}`;
  const fist = (x, y, f) => `<g transform="translate(${x} ${y}) scale(${f} 1)"><path d="M-14 26Q-20 4 -8 -4Q2 -10 8 0Q18 -8 24 4Q34 0 34 14Q34 28 20 30H-6Q-12 30 -14 26Z" fill="#D9A273" stroke="#2A1B14" stroke-width="4"/><path d="M8 2V12M24 6V14" stroke="#2A1B14" stroke-width="3"/></g>`;
  const defs = document.querySelector('#nwSh').outerHTML;
  return `<rect width="800" height="450" fill="#EFE8D6"/><rect y="262" width="800" height="188" fill="#8FAE94"/><rect y="256" width="800" height="9" fill="#5F7F69"/>${rack(30)}${rack(552)}
  <defs>${defs}</defs><g transform="translate(180 26) scale(1.05)"><g stroke-linejoin="round" stroke-linecap="round" fill="none">${N.head()}</g>${at(0, 78, 182, 271, -3)}<g stroke-linejoin="round" stroke-linecap="round" fill="none">${fist(92, 196, 1)}${fist(326, 183, -1)}</g></g>`;
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox']); q = await b.new_page(); await q.set_content('<body></body>')
        await q.add_script_tag(content=(R / 'nawer.js').read_text()); x = await q.evaluate(JS); await b.close()
    x = re.sub(r'<br>', '<br/>', x)
    (R / 'img' / 'card.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450"><style>{CSS}</style>{x}</svg>'); print('card.svg', (R / 'img' / 'card.svg').stat().st_size // 1024, 'KB')
asyncio.run(main())
