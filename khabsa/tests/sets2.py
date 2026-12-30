"""مشاهد الألعاب السريعة من قطع بلندر (khabsa/sets): python3 khabsa/tests/sets2.py [ألعاب…]   (الخادم على 8124 أو KH_PORT، بلا محاكي)
لكل لعبة: حزمتها وحدها تُطلب عند دخولها وحجمها دون الحد، والمشهد الجديد يظهر في الشرح واللعب، وإن انقطعت الحزمة ظهر الشكل القديم بلا أخطاء، وصفحة القواعد لا تحمّل شيئًا."""
import asyncio,sys,os
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
from lib import *
KB=250
PACK={'sneak':'sneak','salt':'salt','stack':'salt','carve':'salt','trap':'salt','half':'half','build':'half','sort':'half','pass':'pass','tidy':'pass'}
ONLY=[a for a in sys.argv[1:] if a in PACK] or list(PACK)
SPY="W3.load().then(K=>{const s=K.stage;K.stage=(...a)=>{const S=s(...a);window.__S=S;return S};return 1})"
SETS="()=>{let k=0,m=0;if(!window.__S)return [0,0];__S.scene.traverse(o=>{if(o.isMesh){m++;if(String(o.name).startsWith('set-'))k++}});return [k,m]}"
async def main():
    for n in sorted(set(PACK[g] for g in ONLY)): z=os.path.getsize(f'{D}/../kits/{n}.bin')/1024; ok(z<=KB,f'{n}.bin حجمها {z:.0f} كيلوبايت (الحد {KB})')
    async with async_playwright() as pw:
        b=await launch(pw)
        for g in ONLY:
            for cut in (0,1):
                x=await new(b,g); Q=[]; e0=len(errs); await x.c.route('**/kits/*.bin*',(lambda r: r.abort()) if cut else (lambda r: r.continue_())); x.c.on('request',lambda r: Q.append(r.url.split('/kits/')[1].split('.bin')[0]) if '/kits/' in r.url else None); await x.open(f'&only={g}'); await x.p.evaluate(SPY)
                if not cut: # صفحة القواعد
                    await x.p.evaluate("(g)=>{const s=document.createElement('div');s.id='sheet';s.innerHTML='<div id=\"hd9\"></div>';document.body.append(s);Core.list[g].demo(document.querySelector('#hd9'),'02',(ms,f)=>setTimeout(f,ms),'61')}",g); await x.p.wait_for_timeout(1800); r=await x.p.evaluate(SETS); ok(not Q and r[0]==0 and r[1]>10,f'{g}: صفحة القواعد تعمل بلا تحميل {Q} {r}'); await x.p.evaluate("(g)=>{Core.list[g].ui.stop();document.querySelectorAll('#sheet').forEach(e=>e.remove());window.__S=null}",g)
                await x.p.click('#solo')
                if await x.p.locator('#nm').count(): await x.p.fill('#nm','تجربة'); await x.p.click('#ok')
                await x.p.wait_for_function('!!window.__S',timeout=30000); await x.p.wait_for_timeout(1500); r=await x.p.evaluate(SETS); ok((r[0]>0)==(not cut) and r[1]>10,f'{g}: الشرح '+('بالمشهد الجديد' if not cut else 'بالشكل القديم عند الانقطاع')+f' {r}')
                await x.p.evaluate("()=>{window.__S=null;document.querySelector('#sk').click()}"); await x.p.wait_for_function("document.body.dataset.t==='play'&&!!window.__S",timeout=30000); await x.p.wait_for_timeout(2500); r=await x.p.evaluate(SETS); ok((r[0]>0)==(not cut) and r[1]>10,f'{g}: الجولة '+('بالمشهد الجديد' if not cut else 'بالشكل القديم عند الانقطاع')+f' {r}')
                ok(set(Q)=={PACK[g]},f'{g}: طلب حزمته فقط {sorted(set(Q))}'); E=[e for e in errs[e0:] if '[khabsa]' in e or 'Error' in e and 'path' not in e and 'ERR_FAILED' not in e]; ok(not E,f'{g}: بلا أخطاء {E[:2]}'); await x.c.close()
        print('الخلاصة:','نجحت' if not bad else bad); await b.close()
asyncio.run(main())
sys.exit(1 if bad else 0)
