"""هل وصلت كل قطع العالم ورُسمت؟ (الأرض، والبيوت، والصخور، والحفر التسع بغرفها): python3 nuqra/tests/parts.py [عوالم]
سببه خطأ وقع: بيوت ثلاثة عوالم وصخورها لم تُرسم نصف يوم ولم يكشفها فحص، لأن ضوءها لم يكن يُطلب. قطعة بلا ضوء لا تُرسم."""
import sys; import shot
from playwright.sync_api import sync_playwright
bad = 0; srv, base = shot.server(8196)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=shot.ARGS); pg = b.new_context(viewport={'width': 390, 'height': 844}).new_page(); pg.set_default_timeout(170000); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200])); pg.on('response', lambda r: er.append(f'{r.status} {r.url}') if r.status >= 400 and '/nuqra/' in r.url else None)
        pg.goto(base + '/nuqra/?tier=0', wait_until='domcontentloaded'); pg.wait_for_function('window.NQctx&&NQctx.view&&NQctx.view.S.wid')
        for w in sys.argv[1:] or ['dilam', 'hail', 'disah', 'fayfa']:
            pg.evaluate('''(w)=>{const c=NQctx;c.hands=0;c.start('solo',['me'],{me:{n:'محمد',c:'#F2453D',d:9}},{...c.set,w,pick:[w+'.1'],time:0,cap:0},'x')}''', w)
            pg.wait_for_function('(w)=>{const S=NQctx.view.S;return S.wid===w&&S.D.holes.every((_,i)=>(S.ch["h"+(i+1)]||{}).born!==undefined)&&(S.ch.base||{}).born!==undefined}', arg=w); pg.wait_for_timeout(3000)
            L = pg.evaluate('Object.values(NQctx.view.S.ch).map((c)=>[c.name,c.born!==undefined,Math.round(c.tri)])'); no = [n for n, ok, _ in L if not ok]; bad += len(no)
            print('✗' if no else '✓', w, len(L), 'قطعة،', sum(t for _, _, t in L), 'مثلثًا', ('لا تُرسم: ' + '، '.join(no)) if no else '')
        b.close()
finally: srv.terminate()
for e in dict.fromkeys(er): print('!', e)
sys.exit(1 if bad or er else 0)
