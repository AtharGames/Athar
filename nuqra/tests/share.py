"""صورة المشاركة (واتساب وتويتر) وصورة بطاقة الرئيسية من داخل اللعبة نفسها: python3 nuqra/tests/share.py [عالم] [زاوية] [card]
العالم مصغّرًا كمجسم على طاولة، وفوقه شعار اللعبة وشعار أثَر، في img/share.jpg (1200×630). ومع card: المجسم وحده في img/card.webp (800×450)"""
import sys, pathlib, shot
from playwright.sync_api import sync_playwright
N = pathlib.Path(__file__).resolve().parent.parent; w = sys.argv[1] if len(sys.argv) > 1 else 'dilam'; orb = float(sys.argv[2]) if len(sys.argv) > 2 else -.35; card = 'card' in sys.argv; srv, base = shot.server(8177)
CSS = """#sh{position:fixed;inset:0;z-index:9999;direction:rtl;font-family:'Thmanyah Sans','IBM Plex Sans Arabic',sans-serif;background:linear-gradient(270deg,rgba(9,30,66,.82),rgba(9,30,66,.5) 34%,rgba(9,30,66,0) 58%)}
#sh .c{position:absolute;right:56px;top:0;bottom:0;width:430px;display:flex;flex-direction:column;justify-content:center;gap:20px}
#sh .lg{width:360px;height:auto;filter:drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(0 7px 8px rgba(0,0,0,.4))} #sh p{margin:0;color:#fff;font-size:33px;line-height:1.5;font-weight:700;text-shadow:0 2px 6px rgba(0,0,0,.45)}
#sh span{align-self:flex-start;background:#F5B83D;color:#2A1606;font-size:25px;font-weight:700;padding:8px 24px;border-radius:99px} #sh .at{position:absolute;left:34px;bottom:28px;height:62px;filter:drop-shadow(0 2px 5px rgba(0,0,0,.5))}"""
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=shot.ARGS); c = b.new_context(viewport={'width': 800, 'height': 450} if card else {'width': 1200, 'height': 630}, device_scale_factor=1); g = c.new_page(); g.set_default_timeout(240000)
        g.goto(base + '/nuqra/?tier=4', wait_until='load'); g.wait_for_function('window.NQctx&&NQctx.view&&NQctx.view.S.wid')
        g.evaluate('''(w)=>{const c=NQctx;c.hands=0;c.start('solo',['me'],{me:{n:'',c:'#F2453D',d:9}},{...c.set,w,pick:[w+'.1'],time:0,cap:0},'x')}''', w); g.wait_for_function('NQctx.play.canHit()>=0'); g.evaluate('(w)=>NQctx.view.all(w)', w)
        g.evaluate('NQctx.play.wide(true)'); g.wait_for_timeout(4000); g.evaluate('(o)=>{NQctx.play.st.orb=o;NQctx.play.st.wz=innerWidth<900?.5:.74}', orb); g.add_style_tag(content=CSS)
        g.evaluate('''()=>{document.querySelectorAll('body>*:not(canvas)').forEach((e)=>{if(!/STYLE|SCRIPT/.test(e.tagName))e.style.visibility='hidden'});if(innerWidth<900)return;const d=document.createElement('div');d.id='sh';d.innerHTML='<div class="c"><img class="lg" src="img/logo.svg"><p>قولف مصغّر في عوالم من فخّار<br>كل ضربة تغيّر العالم</p><span>من لاعب إلى ثمانية</span></div><img class="at" src="../assets/athar-logo-reversed.png">';document.body.append(d)}''')
        g.wait_for_timeout(5000); (N / 'img').mkdir(exist_ok=True); o = N / ('img/card.webp' if card else 'img/share.jpg'); q = g.screenshot(type='png') if card else g.screenshot(path=str(o), type='jpeg', quality=84); b.close()
        if card: import io; from PIL import Image; Image.open(io.BytesIO(q)).convert('RGB').save(str(o), 'WEBP', quality=74, method=6)
finally: srv.terminate()
print(o.name, o.stat().st_size // 1024, 'ك.ب')
