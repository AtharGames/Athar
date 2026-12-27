"""شريط لقطات من لعب حقيقي بالسحب: python3 nuqra/tests/film.py <عالم.حفرة> "يمين,أسفل" "يمين,أسفل" … [out=/tmp/film.jpg] [d]
كل وسيط سحبة بالبكسل تبدأ من الكرة ثم تُفلت (مثل «0,170» ضربة قوية إلى الأمام). يلتقط 7 صور لكل ضربة، ويطبع أين وقفت الكرة. و d لسطح المكتب"""
import sys, shot, cv2, numpy as np
from playwright.sync_api import sync_playwright
A = sys.argv[1:]; hole = A[0]; drags = [tuple(float(x) for x in a.split(',')) for a in A[1:] if ',' in a and '=' not in a]; out = next((a[4:] for a in A if a.startswith('out=')), '/tmp/film.jpg'); desk = 'd' in A[1:]
W, H = (1280, 720) if desk else (390, 844); srv, base = shot.server(8147); rows = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=shot.ARGS); c = b.new_context(viewport={'width': W, 'height': H}, has_touch=not desk, is_mobile=not desk); pg = c.new_page(); pg.set_default_timeout(240000); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:300]))
        pg.goto(f'{base}/nuqra/?tier=2', wait_until='domcontentloaded'); pg.wait_for_function('window.NQctx&&document.querySelector("#gl").classList.contains("on")')
        pg.evaluate('''(h)=>{const c=NQctx;c.hands=0;const s={...c.set,w:h.split('.')[0],pick:[h],time:0,cap:0};c.start('solo',['me'],{me:{n:'محمد',c:'#F2453D',d:9}},s,'x')}''', hole); pg.wait_for_function('window.NQ&&NQ.H&&NQctx.play.canHit()>=0'); pg.wait_for_timeout(3800)
        snap = lambda: cv2.imdecode(np.frombuffer(pg.screenshot(type='jpeg', quality=80), np.uint8), 1); where = lambda: pg.evaluate('(()=>{const b=NQctx.G.H.sim.balls[0];return [b.m,+b.x.toFixed(1),+b.y.toFixed(1),+b.z.toFixed(1)]})()')
        for dx, dy in drags:
            if pg.evaluate('NQctx.play.canHit()') < 0: break
            x, y = pg.evaluate('NQctx.play.spot().slice(0,2)'); pg.mouse.move(x, y); pg.mouse.down(); [pg.mouse.move(x + dx * k / 6, y + dy * k / 6) for k in range(1, 7)]; pg.wait_for_timeout(300); row = [snap()]; pg.mouse.up()
            for k in range(6): pg.wait_for_timeout(260 + 170 * k); row.append(snap())
            try: pg.wait_for_function('NQctx.play.canHit()>=0||NQctx.G.H.sim.balls[0].m===2', timeout=40000)
            except Exception: pass
            pg.wait_for_timeout(500); print('سحبة', (dx, dy), 'وقفت', where(), flush=True); rows.append(row)
        rows and rows[-1].append(snap()); c.close(); b.close(); [print('!', e) for e in dict.fromkeys(er)]
finally: srv.terminate()
h = 420 if not desk else 240; f = lambda i: cv2.resize(i, (int(i.shape[1] * h / i.shape[0]), h), interpolation=cv2.INTER_AREA); R = [cv2.hconcat([f(i) for i in r]) for r in rows]; m = max(r.shape[1] for r in R)
cv2.imwrite(out, cv2.vconcat([cv2.copyMakeBorder(r, 0, 4, 0, m - r.shape[1], cv2.BORDER_CONSTANT) for r in R]), [1, 86]); print(out)
