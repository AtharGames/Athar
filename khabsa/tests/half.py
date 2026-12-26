"""اقسمها بالنص في غرفة حقيقية: لاعب يقص قريبًا من النص بإصبعه ولاعب يقص بعيدًا، والنتيجة واحدة على الجهازين، ثم تحديث الصفحة في وسط الجولة.
   python3 khabsa/tests/half.py"""
from lib import *
# يسحب بإصبع حقيقي من العلامة إلى الطرف الثاني. want النسبة المطلوبة
AIM="""(want)=>{const X=Core.list.half,T=X.T,A=X.ui.cur;if(!A||!A.V)return null;const n=A.now(),i=T.TL.findIndex((q)=>n>q.a+350&&n<q.e-150);if(i<0||A.my[i])return null;const P=A.P[i],r=A.rot(i,n),O=A.pos(i),a=T.solve(P,want)+r,m=P.mk,x=m[0]*Math.cos(r)-m[1]*Math.sin(r)+O[0],y=m[0]*Math.sin(r)+m[1]*Math.cos(r)+O[1];return [A.V.scr(x,y,P.kind.d),A.V.scr(x+Math.cos(a)*5.2,y+Math.sin(a)*5.2,P.kind.d)]}"""
async def cut(p,want):
    q=await p.p.evaluate(AIM,want)
    if not q: return False
    b=await p.p.evaluate("(()=>{const r=document.querySelector('.field').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()"); at=lambda v:(b[0]+v[0]*b[2]/100,b[1]+v[1]*b[3]/100); a,z=at(q[0]),at(q[1])
    await p.p.mouse.move(*a); await p.p.mouse.down(); await p.p.mouse.move((a[0]+z[0])/2,(a[1]+z[1])/2); await p.p.mouse.move(*z); await p.p.mouse.up(); return True
TAP="""(L)=>{const f=document.querySelector('.field');for(const [x,y] of L)for(const n of ['pointerdown','pointerup'])f.dispatchEvent(new PointerEvent(n,{pointerId:7,isPrimary:true,bubbles:true,cancelable:true,clientX:x,clientY:y}))}"""
async def main():
    async with async_playwright() as pw:
        b=await launch(pw); k,(A,B)=await room(b,['محمد','سعد']); s=await begin(k,[A,B],'half'); a,z=await A.id(),await B.id(); key=s['k']
        for p in (A,B): await p.p.wait_for_function("Core.list.half.ui.cur&&Core.list.half.ui.cur.V",timeout=40000)
        await A.p.wait_for_function("Core.list.half.ui.cur.now()>Core.list.half.T.TL[0].a+300",timeout=20000)
        await A.p.evaluate(TAP,[[200,300],[120,420],[300,420],[200,520],[90,330],[310,330]])
        await asyncio.sleep(.4); ok(not (((db(k+'/a') or {}).get(key) or {}).get(a) or {}).get('s'),'ست لمسات خاطفة بلا سحب لا تقص')
        n={a:0,z:0}
        while st(k)['ph']=='play':
            for p,i,w in ((A,a,50.5),(B,z,64)):
                try: n[i]+=1 if await cut(p,w) else 0
                except Exception as e: print(str(e)[:120])
            await asyncio.sleep(.25)
        s=await until(k,lambda s:s['ph'] in('show','board') and s.get('res'),30); r=s['res']; L=((db(k+'/a') or {}).get(key) or {}); c=[len([x for x in (v if isinstance(v,list) else v.values()) if x]) for v in ((L.get(i) or {}).get('s') or [] for i in (a,z))]
        ok(min(c)>=3,f'القصّات وصلت من الجهازين {c}'); ok(r['ord'].split(',')[0]==a and r['n'][a]>r['n'][z],f"الأقرب للتساوي فاز: {r['n'][a]} ضد {r['n'][z]}")
        await B.p.wait_for_selector('.res'); t1,t2=await A.p.inner_text('.res'),await B.p.inner_text('.res'); ok(t1.split()==t2.split(),'النتيجة نفسها على الجهازين'); print(t1.replace('\n',' | '))
        s=await until(k,lambda s:s['ph']=='play',40); await B.p.wait_for_function("Core.list.half.ui.cur&&Core.list.half.ui.cur.V&&Core.list.half.ui.cur.now()>Core.list.half.T.TL[0].a+400",timeout=40000); await cut(B,52); await asyncio.sleep(.6); q=lambda:(((db(k+'/a') or {}).get(s['k']) or {}).get(z) or {}).get('s'); v=q(); ok(bool(v),'قص الصنف الأول'); await B.p.reload(); await B.p.wait_for_selector('#hfh',timeout=40000); await B.p.wait_for_timeout(1200); ok(q()==v,'رجع بعد تحديث الصفحة وقصّته محفوظة'); await until(k,lambda s:s['ph']=='show',70); ok(True,'الجولة اكتملت')
        e=[x for x in errs if 'GPU' not in x and '404' not in x and 'GL Driver' not in x]; ok(not e,f'بلا أخطاء {e[:3]}'); print('فشل' if bad else 'نجح الكل',bad); await b.close()
asyncio.run(main())
