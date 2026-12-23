"""تحديث الصفحة لا يطرد من الغرفة ولا من اللعب الفردي، والقرصة لا تكبّر الصفحة أثناء اللعب"""
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
T="document.body.dataset.t+(document.body.classList.contains('bigw')?' عالم':'')"
async def ref(p,ms=2500): await p.reload(); await p.wait_for_timeout(ms); return await p.evaluate(T)
async def pinch(p,x1,y1,x2,y2,k=70):
    """إصبعان يتباعدان"""
    c=await p.context.new_cdp_session(p); pt=lambda d:[{'x':x1-d*.5,'y':y1+d,'id':1},{'x':x2+d*.5,'y':y2-d,'id':2}]
    await c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':pt(0)})
    for i in range(1,15): await c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':pt(i*k/14)}); await asyncio.sleep(.02)
    await c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await asyncio.sleep(.5); return round(await p.evaluate('visualViewport.scale'),2)
async def main():
    async with async_playwright() as pw:
        b=await launch(pw)
        # غرفة: القائد بلا رمز في الرابط
        k,ps=await room(b,['محمد','سعد']); A,B=ps; ok(await ref(A.p)=='home' and await A.p.locator('.ticket').count()==1,'القائد: تحديث في غرفة الانتظار'); ok(await A.p.locator('#st').count()==1,'وبقي قائدًا')
        for _ in range(2): await A.p.click('#bot'); await asyncio.sleep(.5)
        s=await begin(k,ps,'thalj',2); await asyncio.sleep(4); K=s['k']; x=await A.p.evaluate("[Realm.cur.B.x|0,Realm.cur.B.z|0]"); ok(await ref(A.p,4000)=='play عالم' and st(k)['k']==K,'القائد: تحديث وسط الجولة'); y=await A.p.evaluate("[Realm.cur.B.x|0,Realm.cur.B.z|0]"); ok(abs(x[0]-y[0])+abs(x[1]-y[1])<4,f'ورجع لمكانه {x} {y}')
        ok(await ref(B.p,4000)=='play عالم','اللاعب: تحديث وسط الجولة'); await A.p.click('[data-quit]'); await A.p.click('[data-yes]'); await A.p.wait_for_timeout(600); ok(await ref(A.p)=='home' and await A.p.locator('#ret').count()==1,'من طلع باختياره ما يرجع وحده، ويشوف زر الرجوع'); await A.c.close(); await B.c.close()
        # فردي
        for g,n in (('habsha','play عالم'),('tile','play')):
            S=await new(b,'محمد'); await S.open('&only='+g); await S.p.click('#solo'); await S.who(); await S.p.wait_for_timeout(900); await S.p.click('#sk'); await S.p.wait_for_timeout(5000); t0=await S.p.inner_text('#tm'); r=await ref(S.p,2500); t1=await S.p.inner_text('#tm'); ok(r==n,f'فردي {g}: {r}، الوقت {t0} ثم {t1}'); ok(0<=int(t0)-int(t1)<=6,'والساعة وقفت وقت التحديث')
            await S.p.wait_for_timeout(1500); await S.p.screenshot(path=f'/tmp/sh/stay-{g}.png'); await S.p.click('[data-quit]'); await S.p.click('[data-yes]'); ok(await ref(S.p)=='home' and await S.p.locator('.sign').count()==1,'والخروج يرجع للرئيسية'); await S.c.close()
        # القرصة على مقاس جوال
        c=await b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True,device_scale_factor=2); M=P(c,'محمد'); await M.open('&only=habsha'); z=await pinch(M.p,120,500,280,300); print('الرئيسية، التكبير المسموح:',z); await M.p.reload(); await M.p.wait_for_timeout(900); await M.p.click('#solo'); await M.who(); await M.p.wait_for_timeout(900); await M.p.click('#sk'); await M.p.wait_for_timeout(5000)
        z=[await pinch(M.p,110,600,330,690),await pinch(M.p,110,600,200,60),await pinch(M.p,60,130,340,130)]; ok(max(z)<=1.02,f'القرصة داخل العالم لا تكبّر {z}')
        x=await M.p.evaluate("[Realm.cur.B.x,Realm.cur.B.z]"); d=await c.new_cdp_session(M.p); await d.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':110,'y':600,'id':1}]}); await d.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':110,'y':540,'id':1}]}); await d.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':110,'y':540,'id':1},{'x':330,'y':690,'id':2}]}); await asyncio.sleep(1.5); y=await M.p.evaluate("[Realm.cur.B.x,Realm.cur.B.z]"); tr=await M.p.locator('.w-skins').count(); await d.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); ok(abs(x[0]-y[0])+abs(x[1]-y[1])>1 or await M.p.evaluate("!!Realm.cur.st.cop[Realm.cur.me]"),f'العصا والزر يعملان معًا، لوحة التنكّر {tr}')
        E=[e for e in errs if 'GPU' not in e and 'ReadPixels' not in e and '404' not in e and 'AudioContext' not in e]; print('أخطاء:',E[:5]); print('الخلاصة:','نجحت' if not bad and not E else bad); await b.close()
asyncio.run(main())
