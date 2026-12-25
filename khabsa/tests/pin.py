"""دبّوس وبالونة في غرفة حقيقية: لاعب يطارد بالونة لاعب واقف، والحكم يتفق على الجهازين، ثم جولة مع آليين وتحديث الصفحة.
   python3 khabsa/tests/pin.py"""
import math
from lib import *
def acts(k): s=st(k); return s,(db(k+'/a') or {}).get(s['k']) or {}
async def main():
    async with async_playwright() as pw:
        b=await launch(pw); k,(A,B)=await room(b,['محمد','سعد']); s=await begin(k,[A,B],'pin'); a,bb=await A.id(),await B.id(); down=set(); l=s['act'].split(',')
        for _ in range(400):
            s,v=acts(k)
            if s['ph']!='play': break
            m=(v.get(a) or {}).get('m'); n=(v.get(bb) or {}).get('m')
            if m:
                if not n: # الواقف لم يتحرك بعد: مكانه من البداية
                    n=await A.p.evaluate("""([s,i])=>{const q=Core.list.pin.T.spawn(s,i);return {x:q[0],y:q[1],h:q[2]}}""",[s,bb])
                h=n.get('h',0); qx,qy=n['x']-math.sin(h)*1.2,n['y']-math.cos(h)*1.2; fx,fy=n['x']-math.sin(h)*3.4,n['y']-math.cos(h)*3.4
                behind=(m['x']-n['x'])*math.sin(h)+(m['y']-n['y'])*math.cos(h)<-1.6; tx,ty=(qx,qy) if behind else (fx,fy); dx,dy=tx-m['x'],ty-m['y']; want=set(); q=math.hypot(dx,dy) or 1
                if dx/q>.38: want.add('ArrowRight')
                if dx/q<-.38: want.add('ArrowLeft')
                if dy/q>.38: want.add('ArrowDown')
                if dy/q<-.38: want.add('ArrowUp')
            else: want={'ArrowUp'}
            for x in down-want: await A.p.keyboard.up(x)
            for x in want-down: await A.p.keyboard.down(x)
            down=want; await asyncio.sleep(.08)
            if _==60: await A.p.screenshot(path='/tmp/kt/PR_a.jpg',type='jpeg'); await B.p.screenshot(path='/tmp/kt/PR_b.jpg',type='jpeg')
        for x in down: await A.p.keyboard.up(x)
        s=await until(k,lambda s:s['ph'] in('show','board') and s.get('res'),30); r=s['res']; key=s['k']; ev=((db(k+'/a') or {}).get(key) or {}).get(a,{}).get('s') or []; ev=[e for e in (ev if isinstance(ev,list) else ev.values()) if e]
        ok(r['ord'].split(',')[0]==a and r['n'][a]>=1,f"المطارد فاز، وطقّ {r['n'][a]} (سجل {len(ev)})"); await B.p.wait_for_timeout(700); t1,t2=await A.p.inner_text('.res'),await B.p.inner_text('.res'); ok(t1.split()==t2.split(),'النتيجة نفسها على الجهازين'); print(t1.replace('\n',' | ')); print(t2.replace('\n',' | '))
        # الجولة الثانية: تحديث الصفحة في منتصفها
        s=await until(k,lambda s:s['ph']=='play',40); await B.p.wait_for_timeout(3500); await B.p.reload(); await B.p.wait_for_selector('.pn-top',timeout=40000); await B.p.wait_for_timeout(1500); ok(await B.p.query_selector('#pnb') is not None,'رجع لدبّابه بعد تحديث الصفحة'); await until(k,lambda s:s['ph']=='show',70); ok(True,'الجولة اكتملت')
        z=[e for e in errs if 'GPU' not in e and '404' not in e and 'GL Driver' not in e]; ok(not z,f'بلا أخطاء {z[:3]}'); print('فشل' if bad else 'نجح الكل',bad); await b.close()
asyncio.run(main())
