"""ساحة الوغى بغرف حقيقية على المحاكي: python3 tests/wagha.py [آليون=2] [مكان=0]  الصور في /tmp/wagha"""
import asyncio,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
BOTS=int(sys.argv[1]) if len(sys.argv)>1 else 2; AT=sys.argv[2] if len(sys.argv)>2 else '0'; OUT='/tmp/wagha'; os.makedirs(OUT,exist_ok=True)
READY="Core.list.wagha.ui.cur&&Core.list.wagha.ui.cur.V"
# يلعب بأزرار الشاشة الحقيقية: يمشي نحو أقرب خصم ويضرب، ويرمي من بعيد، ويصد أحيانًا
PILOT="""()=>{ if(window.__p)clearInterval(window.__p); let down=false; const ev=(f,t,x,y,id=7)=>f.dispatchEvent(new PointerEvent(t,{pointerId:id,isPrimary:true,clientX:x,clientY:y,bubbles:true}));
 window.__p=setInterval(()=>{ const X=Core.list.wagha.ui.cur,z=document.querySelector('.wg .wz'); if(!X||!X.me||!z||!X.V)return; const t=X.now(); if(t<3400||X.down(X.me,t)){ if(down){ev(z,'pointerup',90,600);down=false;} return; }
  const l=X.foes(X.me,t).filter(q=>!X.ghost(q.i,t)).sort((a,b)=>a.d-b.d),q=l[0]; if(!q)return; const a=q.d>1.6?q.a:q.a+1.4; if(!down){ev(z,'pointerdown',90,600);down=true;} ev(z,'pointermove',90+Math.sin(a)*48,600+Math.cos(a)*48);
  const b=document.querySelectorAll('.wg .act'); if(q.d<2.6)ev(b[0],'pointerdown',0,0,8),setTimeout(()=>ev(b[0],'pointerup',0,0,8),60); else if(q.d>6&&Math.random()<.25)ev(b[1],'pointerdown',0,0,9); },110); }"""
INFO="(()=>{const X=Core.list.wagha.ui.cur;if(!X)return null;const s=X.st;return {t:Math.round(X.now()),n:s.n,hp:s.hp,ko:s.ko.length,at:X.me&&[X.at(X.me).x,X.at(X.me).z]}})()"
async def main():
    async with async_playwright() as pw:
        b=await launch(pw); k,ps=await room(b,['محمد','سعد']); A,B=ps; ia,ib=await A.id(),await B.id()
        for _ in range(BOTS): await A.p.click('#bot'); await asyncio.sleep(.5)
        await A.p.click('[data-mode=wagha]'); await until(k,lambda s:s['gs']=='wagha' and s['R']==3); await A.p.wait_for_timeout(400); await A.p.screenshot(path=OUT+'/lobby.png')
        await A.p.click(f'[data-place="{AT}"]') if AT!='0' else None; await asyncio.sleep(.6); print('gs',st(k)['gs']); db(k+'/s','PATCH',{'R':2})
        for x in ps: await x.p.set_viewport_size({'width':320,'height':600})
        await asyncio.sleep(.5); await A.p.click('#st'); await until(k,lambda s:s['ph']=='demo')
        for x in ps:
            try: await x.p.click('#sk',timeout=8000)
            except Exception: pass
        s=await until(k,lambda s:s['ph']=='play'); K=s['k']
        for x in ps: await x.p.wait_for_function(READY,timeout=60000); await x.p.evaluate(PILOT)
        await asyncio.sleep(22); await A.p.screenshot(path=OUT+'/A.png'); await B.p.screenshot(path=OUT+'/B.png'); b0=await B.p.evaluate(INFO); await B.p.reload(); await B.p.wait_for_function(READY,timeout=60000); b1=await B.p.evaluate(INFO); print('قبل التحديث',b0,'\nبعده',b1,flush=True)
        ok(b1['ko']>=b0['ko'] and b1['n'][ib]>=b0['n'][ib],'التحديث لا يضيّع النقاط'); await B.p.evaluate(PILOT); await asyncio.sleep(12)
        x,y=await asyncio.gather(A.p.evaluate(INFO),B.p.evaluate(INFO)); print(x,'\n',y,flush=True); ok(all(abs(x['n'][i]-y['n'][i])<=2 for i in x['n']),'النقاط متقاربة على الجهازين أثناء اللعب')
        await until(k,lambda s:s['ph']!='play',140); s=st(k); a=db(f'{k}/a/{K}'); r=s['res']; f={i:v.get('f') for i,v in a.items()}; print('النتائج',json.dumps(f),json.dumps(r,ensure_ascii=False),flush=True)
        ok(len(f)==2+BOTS and all(f.values()),'كل لاعب كتب نتيجته'); o=r['ord'].split(','); ok(all(f[o[i]]['n']>=f[o[i+1]]['n'] for i in range(len(o)-1)),'الترتيب بالطيحات'); ok(r['ok'][o[0]]==1 and r['gain'][o[0]]>=5,'الأول يأخذ نقاطه')
        w=db(f'{k}/w/{K}') or {}; W=w if isinstance(w,dict) else {str(i):v for i,v in enumerate(w) if v}
        z=await A.p.evaluate("([s,a,w])=>Wagha.replay(s,a,w).n",[{'act':s['act']},a,W]); print('الحكم من السجل',z); ok(all(abs(z[i]-f[i]['n'])<=1 for i in z),'المكتوب يطابق السجل'); print('سجلات',{i:len(v.get('s',{})) for i,v in a.items()},'ماء',len(W))
        await asyncio.sleep(1.5); t=[await x.p.inner_text('.res') for x in ps]; ok(len(set(t))==1,'لوحة النتيجة متطابقة'); await A.p.screenshot(path=OUT+'/show.png'); print(t[0].replace('\n',' | '))
        await b.close(); E=[e for e in errs if '404' not in e and 'GPU stall' not in e]; print('أخطاء',E[:8]); ok(not E,'بلا أخطاء'); print('فشل' if bad else 'نجح الكل',bad)
asyncio.run(main())
