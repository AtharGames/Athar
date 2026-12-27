"""صور المشاركة (واتساب وتويتر): python3 tools/share-images.py [لعبة ...]
يركّب لكل لعبة صورة ١٢٠٠×٦٣٠ من رسمة بطاقتها في الرئيسية وألوان ثيمها، ويحفظها في <اللعبة>/img/share.jpg،
ويكتب وسوم المعاينة والشعار والرابط الأصلي لنتائج البحث في رأس صفحتها إن لم تكن موجودة. يحتاج: pip install playwright ومتصفح Chrome."""
import asyncio, functools, http.server, pathlib, re, sys, threading, html
from playwright.async_api import async_playwright
R = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://athar-games.com/'
CSS = """
.sh{position:fixed;inset:0;z-index:99999;width:1200px;height:630px;display:grid;grid-template-columns:560px 1fr;direction:rtl;overflow:hidden;background:var(--sb);color:var(--st);font-family:'Thmanyah Sans','IBM Plex Sans Arabic',sans-serif}
.sh::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 22% 50%,color-mix(in srgb,var(--sa) 34%,transparent),transparent 62%)}
.sh>*{position:relative}
.sh .tx{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:20px;padding:0 64px 0 10px}
.sh h1{font-size:78px;line-height:1.15;font-weight:800;margin:0;color:var(--st)} .sh h1.long{font-size:60px}
.sh p{font-size:31px;line-height:1.55;margin:0;font-weight:500;opacity:.88;color:var(--st)}
.sh p.lng{font-size:26px} .sh .go{margin-top:8px;padding:10px 30px;border-radius:999px;background:var(--sa);color:var(--so);font-size:27px;font-weight:700}
.sh img.lg{height:122px;margin-bottom:-4px}
.sh .fr{display:grid;place-items:center;padding:44px 20px 44px 44px}
.sh .bx{width:560px;height:auto;border-radius:44px;overflow:hidden;box-shadow:0 0 0 6px color-mix(in srgb,var(--sa) 80%,#fff 8%),0 26px 60px rgba(0,0,0,.35);display:grid;place-items:center}
.sh .bx .game-art{zoom:var(--z,2);width:calc(560px/var(--z,2));border-radius:0!important;margin:0!important}
"""
JS = """([href,v,z])=>{const c=document.querySelector(`a.game-card[href="${href}/"]`);const a=c.querySelector('.game-art').cloneNode(true);
 const n=c.querySelector('h2').textContent.trim(),p=c.querySelector('.game-body p').textContent.trim();
 document.querySelector('.sh')?.remove();const d=document.createElement('div');d.className='sh';
 d.style.cssText=`--sb:${v.bg};--st:${v.text};--sa:${v.accent};--so:${v.on};--z:${z}`;
 d.innerHTML=`<div class="tx"><img class="lg" src="assets/athar-logo${v.dark?'-reversed':''}.png"><h1 class="${n.length>13?'long':''}">${n}</h1><p class="${p.length>105?'lng':''}">${p}</p><span class="go">العب الآن</span></div><div class="fr"><div class="bx"></div></div>`;
 d.querySelector('.bx').append(a);document.body.append(d);return [n,p]}"""
VARS = """()=>{const s=getComputedStyle(document.documentElement),g=k=>s.getPropertyValue(k).trim();const px=document.createElement('canvas').getContext('2d');
 const lum=c=>{px.fillStyle='#000';px.fillStyle=c;px.fillRect(0,0,1,1);const [r,g2,b]=px.getImageData(0,0,1,1).data;return (r*.3+g2*.59+b*.11)/255};
 const bg=g('--bg')||'#fff';return {bg,text:g('--text')||'#111',accent:g('--accent')||'#1B6FE0',on:g('--on-accent')||'#fff',dark:lum(bg)<.5}}"""
def tags(g, name, desc):
    u, i = f'{SITE}{g}/', f'{SITE}{g}/img/share.jpg?v=2'
    t, d = html.escape(f'{name} | أثَر للألعاب'), html.escape(desc)
    return f'''<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="{u}">
<link rel="icon" href="../favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="192x192" href="../icon-192.png">
<link rel="icon" type="image/svg+xml" href="../assets/athar-icon.svg">
<link rel="apple-touch-icon" href="../apple-touch-icon.png">
<!-- معاينة الرابط في واتساب وتويتر: الصورة من tools/share-images.py -->
<meta property="og:type" content="website">
<meta property="og:site_name" content="أثَر للألعاب">
<meta property="og:locale" content="ar_SA">
<meta property="og:url" content="{u}">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:image" content="{i}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{i}">
'''
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(R)))
    threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/'
    home = (R / 'index.html').read_text()
    gs = sys.argv[1:] or re.findall(r'class="game-card" href="([a-z]+)/"', home)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        c = await b.new_context(viewport={'width': 1200, 'height': 630}, reduced_motion='reduce')
        await c.add_init_script("sessionStorage.setItem('athar-splash','1')")
        h = await c.new_page(); await h.goto(U); await h.add_style_tag(content=CSS); await h.wait_for_timeout(800)
        for g in gs:
            q = await c.new_page(); await q.goto(f'{U}{g}/'); await q.wait_for_timeout(300); v = await q.evaluate(VARS); await q.close()
            z = 2.1
            n, d = await h.evaluate(JS, [g, v, z]); await h.wait_for_timeout(500)
            (R / g / 'img').mkdir(exist_ok=True); await h.screenshot(path=str(R / g / 'img' / 'share.jpg'), type='jpeg', quality=82)
            f = R / g / 'index.html'; s = f.read_text()
            if 'property="og:image"' not in s:
                m = re.search(r'<meta name="description"[^>]*>\n', s) or re.search(r'<title>.*?</title>\n', s)
                f.write_text(s[:m.end()] + tags(g, n, d) + s[m.end():])
            print(g, n, v['bg'], (R / g / 'img' / 'share.jpg').stat().st_size // 1024, 'KB')
        await b.close()
asyncio.run(main())
