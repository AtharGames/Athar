"""دبّوس وبالونة في غرفة حقيقية: لاعب يضغط زرًا واحدًا على لاعب لا يضغط، والحكم يتفق على الجهازين، ثم جولة مع آليين وتحديث الصفحة.
   python3 khabsa/tests/pin.py"""
from lib import *
def acts(k): s=st(k); return s,(db(k+'/a') or {}).get(s['k']) or {}
# الصيّاد: زر واحد (المسافة)، يضغط إذا مرّ دبّوسه على بالونة ويرفع إذا وصل
HUNT="""()=>{let on=false,until=0,rest=0;const key=(d)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:'Space'}));setInterval(()=>{const ui=Core.list.pin.ui,B=ui.me,c=ui.cur,t=performance.now();if(!B||!c||B.out||t>until&&on){if(on){key(0);on=false;rest=t+150}return}if(on||t<rest)return;for(const id in c.H){const h=c.H[id],p=h.g.position,d=Math.hypot(p.x-B.x,p.z-B.z);if(d<.2||h.u>=0)continue;const a=h.ry,e=Math.atan2(p.x-Math.sin(a)*1.2-B.x,p.z-Math.cos(a)*1.2-B.z)-B.h;if(Math.abs(Math.atan2(Math.sin(e),Math.cos(e)))<.12){key(1);on=true;until=t+d/7.2*1000+200;break}}},12)}"""
async def main():
    async with async_playwright() as pw:
        b=await launch(pw); k,(A,B)=await room(b,['محمد','سعد']); s=await begin(k,[A,B],'pin'); a=await A.id()
        await A.p.wait_for_function("Core.list.pin.ui.cur&&Core.list.pin.ui.me",timeout=40000); await A.p.evaluate(HUNT)
        for _ in range(400):
            s,v=acts(k)
            if s['ph']!='play': break
            await asyncio.sleep(.1)
            if _==60: await A.p.screenshot(path='/tmp/kt/PR_a.jpg',type='jpeg'); await B.p.screenshot(path='/tmp/kt/PR_b.jpg',type='jpeg')
        s=await until(k,lambda s:s['ph'] in('show','board') and s.get('res'),30); r=s['res']; key=s['k']; ev=((db(k+'/a') or {}).get(key) or {}).get(a,{}).get('s') or []; ev=[e for e in (ev if isinstance(ev,list) else ev.values()) if e]
        ok(r['ord'].split(',')[0]==a and r['n'][a]>=1,f"المطارد فاز، وطقّ {r['n'][a]} (سجل {len(ev)})"); await B.p.wait_for_timeout(700); t1,t2=await A.p.inner_text('.res'),await B.p.inner_text('.res'); ok(t1.split()==t2.split(),'النتيجة نفسها على الجهازين'); print(t1.replace('\n',' | ')); print(t2.replace('\n',' | '))
        # الجولة الثانية: تحديث الصفحة في منتصفها
        s=await until(k,lambda s:s['ph']=='play',40); await B.p.wait_for_timeout(3500); await B.p.reload(); await B.p.wait_for_selector('.pn-top',timeout=40000); await B.p.wait_for_timeout(1500); ok(await B.p.query_selector('#pnb') is not None,'رجع لدبّابه بعد تحديث الصفحة'); await until(k,lambda s:s['ph']=='show',70); ok(True,'الجولة اكتملت')
        z=[e for e in errs if 'GPU' not in e and '404' not in e and 'GL Driver' not in e]; ok(not z,f'بلا أخطاء {z[:3]}'); print('فشل' if bad else 'نجح الكل',bad); await b.close()
asyncio.run(main())
