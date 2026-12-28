"""مشاهد الألعاب السريعة (sets/): python3 khabsa/tests/sets.py [ألعاب بفواصل]   بلا محاكي، والمنفذ من KH_PORT
كل لعبة: حزمتها ≤ 250 كيلوبايت، وصفحة القواعد لا تحمّل شيئًا، والشرح والجولة يطلبان حزمتها وحدها وتظهر، وإن انقطعت يظهر الشكل القديم وتكمل الجولة بلا أخطاء."""
import asyncio,sys,os
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
from lib import *
PACK={'golf':'golf','climb':'golf','tile':'golf','duo':'duo','pin':'duo','train':'train','race':'race','lift':'lift','bounce':'lift','slide':'slide'}
IDS=sys.argv[1].split(',') if len(sys.argv)>1 else list(PACK)
HOOK="""(()=>{const t=setInterval(()=>{if(!window.Sets)return;clearInterval(t);const b=Sets.bag;window.__bag=0;Sets.bag=(...a)=>{const q=b(...a);if(q)window.__bag++;return q}},5)})()"""
async def main():
    for n in sorted(set(PACK[g] for g in IDS)): z=os.path.getsize(f'{D}/../kits/{n}.bin')/1024; ok(z<=250,f'{n}.bin حجمها {z:.0f} كيلوبايت (الحد 250)')
    async with async_playwright() as pw:
        b=await launch(pw)
        for g in IDS:
            for mode in ('سليم','مقطوع'):
                x=await new(b,f'{g} {mode}'); Q=[]; cut=mode=='مقطوع'; await x.c.route('**/kits/*.bin*',(lambda r: r.abort()) if cut else (lambda r: r.continue_())); x.c.on('request',lambda r: Q.append(r.url.split('/kits/')[1].split('.bin')[0]) if '/kits/' in r.url else None); await x.c.add_init_script(HOOK); await x.open(f'&only={g}'); n=len(errs)
                if not cut:
                    await x.p.evaluate("(g)=>{const s=document.querySelector('#sheet');s.hidden=false;s.innerHTML='<div id=rl9></div>';Core.list[g].demo(s.firstChild,'02',(ms,f)=>setTimeout(f,ms),'61')}",g); await x.p.wait_for_timeout(2200); ok(not Q,f'{x.name}: صفحة القواعد بلا تحميل {Q}'); await x.p.evaluate("(g)=>{Core.list[g].ui.stop();const s=document.querySelector('#sheet');s.innerHTML='';s.hidden=true}",g)
                await x.p.evaluate("document.querySelector('#solo').click()"); await x.p.wait_for_timeout(300)
                if await x.p.locator('#nm').count(): await x.p.fill('#nm','تجربة'); await x.p.evaluate("document.querySelector('#ok').click()")
                await x.p.wait_for_timeout(4200); d=await x.p.evaluate("window.__bag"); await x.p.evaluate("(()=>{const k=document.querySelector('#sk');k&&k.click()})()"); await x.p.wait_for_timeout(4500); p=await x.p.evaluate("({bag:window.__bag,c:!!document.querySelector('#fld canvas'),ph:document.body.dataset.t})")
                ok(set(Q)=={PACK[g]},f'{x.name}: طلب حزمته وحدها {sorted(set(Q))}'); ok((d>0)==(not cut) and (p['bag']>d)==(not cut),f'{x.name}: '+('القطع في الشرح والجولة' if not cut else 'الشكل القديم')); ok(p['c'],f'{x.name}: المشهد يعمل')
                E=[e for e in errs[n:] if not any(w in e for w in('GPU','ReadPixels','404','ERR_FAILED','GL Driver'))]; ok(not E,f'{x.name}: بلا أخطاء {E[:2]}'); await x.c.close()
        print('الخلاصة:','نجحت' if not bad else bad); await b.close()
asyncio.run(main())
sys.exit(1 if bad else 0)
