"""لقطات كل حفرة كما يراها اللاعب عند بدايتها: python3 nuqra/tests/look.py <عالم> [أرقام] [مجلد=/tmp/look]
يخرج جوال 390×844 وشاشة 1280×720 لكل حفرة، ولوحة مجمعة، ومشهد العالم كاملًا"""
import sys, os, shot, cv2
from playwright.sync_api import sync_playwright
def look(world, nums, out='/tmp/look', port=8137, tier=4, sizes=(('m', 390, 844), ('d', 1280, 720)), wide=True):
    os.makedirs(out, exist_ok=True); srv, base = shot.server(port); F = {}; ER = []
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=shot.ARGS)
            for k, w, h in sizes:
                c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 700, is_mobile=w < 700); pg = c.new_page(); pg.set_default_timeout(240000); pg.on('pageerror', lambda e: ER.append(str(e)[:500])); pg.goto(f'{base}/nuqra/?tier={tier}', wait_until='domcontentloaded'); pg.wait_for_function('window.NQctx&&document.querySelector("#gl").classList.contains("on")')
                for n in nums:
                    pg.evaluate('''(h)=>{const c=NQctx;c.hands=0;const s={...c.set,w:h.split('.')[0],pick:[h],time:0,cap:0};c.start('solo',['me'],{me:{n:'محمد',c:'#F2453D',d:9}},s,'x')}''', f'{world}.{n}'); pg.wait_for_function('window.NQ&&NQ.H&&NQctx.play.canHit()>=0'); pg.wait_for_timeout(2600 if w < 700 else 3600); f = f'{out}/{world}{n}_{k}.jpg'; pg.screenshot(path=f, type='jpeg', quality=88); F.setdefault(k, []).append(f)
                    if wide and n == nums[0]: pg.evaluate('NQctx.play.wide(true)'); pg.wait_for_timeout(4200); f = f'{out}/{world}_wide_{k}.jpg'; pg.screenshot(path=f, type='jpeg', quality=90); pg.evaluate('NQctx.play.wide(false)'); pg.wait_for_timeout(300)
                c.close()
            b.close()
    finally: srv.terminate()
    [print('!', e) for e in dict.fromkeys(ER)]; return F
def tile(fs, o, n, h=None):
    im = [cv2.imread(f) for f in fs]; h = h or im[0].shape[0]; im = [cv2.resize(i, (int(i.shape[1] * h / i.shape[0]), h), interpolation=cv2.INTER_AREA) for i in im]; R = [cv2.hconcat(im[i:i + n]) for i in range(0, len(im), n)]; w = max(r.shape[1] for r in R); cv2.imwrite(o, cv2.vconcat([cv2.copyMakeBorder(r, 0, 0, 0, w - r.shape[1], cv2.BORDER_CONSTANT) for r in R]), [1, 88])
if __name__ == '__main__':
    w = sys.argv[1]; nums = [int(a) for a in sys.argv[2:] if a.isdigit()] or list(range(1, 10)); out = next((a for a in sys.argv[2:] if '/' in a), '/tmp/look'); F = look(w, nums, out); tile(F['m'], f'{out}/{w}_m.jpg', 5, 760); tile(F['d'], f'{out}/{w}_d.jpg', 3, 420); print('تم', out)
