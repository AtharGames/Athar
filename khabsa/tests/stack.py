"""سقوط الصحون في غرفة حقيقية: لاعب ينزّل في النص ولاعب ينزّل على الطرف، وسقوط برج الثاني لا يمس الأول، ثم تحديث الصفحة والبرج واقف.
   python3 khabsa/tests/stack.py"""
from lib import *
# يلمس إذا مرّ الصحن فوق المكان المطلوب: off صفر = النص، وغيره = على الطرف
PLAY="""(off)=>{let rest=0;setInterval(()=>{const u=Core.list.stack.ui.cur;if(!u||!u.V||!u.can())return;const t=performance.now();if(t<rest)return;const id=localStorage.getItem('khabsa-id'),P=u.tower(id).st.P,top=P.length?P[P.length-1].x:0,g=Math.min(1.1,top+off);if(Math.abs(u.x-g)<.12){document.querySelector('.field').dispatchEvent(new PointerEvent('pointerdown',{pointerId:1,bubbles:true,cancelable:true}));rest=t+400}},8)}"""
def log(k,key,i):
    q=(((db(k+'/a') or {}).get(key) or {}).get(i) or {}).get('s') or {}; q=enumerate(q) if isinstance(q,list) else sorted((int(x),y) for x,y in q.items()); return [(x,y) for x,y in q if y]
async def main():
    async with async_playwright() as pw:
        b=await launch(pw); k,(A,B)=await room(b,['محمد','سعد']); s=await begin(k,[A,B],'stack'); a,z=await A.id(),await B.id(); key=s['k']
        for p,o in ((A,0),(B,.5)): await p.p.wait_for_function("Core.list.stack.ui.cur&&Core.list.stack.ui.cur.V",timeout=40000); await p.p.evaluate(PLAY,o)
        await A.p.wait_for_timeout(9000); await A.p.screenshot(path='/tmp/kt/SR_a.jpg',type='jpeg'); await B.p.screenshot(path='/tmp/kt/SR_b.jpg',type='jpeg')
        s=await until(k,lambda s:s['ph'] in('show','board') and s.get('res'),60); r=s['res']; f=(db(k+'/a') or {}).get(key) or {}; ok(f[z]['f']['t']>=1,f"برج سعد طاح {f[z]['f']['t']}"); ok(f[a]['f']['t']==0 and f[a]['f']['n']==len(log(k,key,a)),f"برج محمد ما تأثر: {f[a]['f']['n']} من {len(log(k,key,a))} واقفة"); ok(r['ord'].split(',')[0]==a and r['n'][a]==f[a]['f']['n'],f"الأكثر واقفًا فاز: {r['n']}")
        await B.p.wait_for_selector('.res'); t1,t2=await A.p.inner_text('.res'),await B.p.inner_text('.res'); ok(t1.split()==t2.split(),'النتيجة نفسها على الجهازين'); print(t1.replace('\n',' | '))
        s=await until(k,lambda s:s['ph']=='play',40); await A.p.wait_for_function("Core.list.stack.ui.cur&&Core.list.stack.ui.cur.my.length>=3",timeout=60000); n=len(log(k,s['k'],a)); await A.p.reload(); await A.p.wait_for_function("Core.list.stack.ui.cur&&Core.list.stack.ui.cur.V",timeout=40000); m=await A.p.evaluate("(()=>{const u=Core.list.stack.ui.cur;return u.tower(localStorage.getItem('khabsa-id')).st.P.length})()"); ok(m>=n>=3,f'رجع بعد تحديث الصفحة وبرجه واقف: {m}'); await until(k,lambda s:s['ph']=='show',70); ok(True,'الجولة اكتملت')
        e=[x for x in errs if 'GPU' not in x and '404' not in x and 'GL Driver' not in x]; ok(not e,f'بلا أخطاء {e[:3]}'); print('فشل' if bad else 'نجح الكل',bad); await b.close()
asyncio.run(main())
