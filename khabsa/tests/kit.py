"""قطع بلندر: python3 khabsa/tests/kit.py   (الخادم على 8124، بلا محاكي)
حجم كل حزمة ومجموع حزم كل عالم، ولا يُطلب إلا ما يخص العالم نفسه وعند دخوله، وإن انقطعت أو تلفت أو تأخرت أو كان المتصفح قديمًا يظهر الشكل القديم وتكمل الجولة."""
import asyncio,sys,os,glob
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
from lib import *
KB=400
WORLD={'thalj':['rijal'],'thalj.1':['nature','imam'],'habsha':['nature','dilam'],'habsha.1':['nature','imam'],**{f'{g}.{i}':[*n] for g in('habsha','thalj') for i,n in((2,('nature','jeddah')),(3,('ahsa',)),(4,('hail',)))},'golf':['golf']} # حزم كل عالم
OPEN="""async (gs)=>{const n=gs.split('.')[0],p={};for(let i=0;i<4;i++)p['b'+i]={n:'ل'+i,av:'0000',j:i,on:true,b:i>0};const s=Core.next(Core.start(Core.lobby('b0',3,0,'قطع',gs),p,0,true),p,{},0);s.t0=0;const z=document.createElement('div');z.style.cssText='position:fixed;inset:0;z-index:999';z.innerHTML='<div id="fld"></div>';document.body.append(z);
 const t0=Date.now();Realm.play({s,p,a:{},w:{},me:'b0',tv:false,now:()=>20000+Date.now()-t0,boss:()=>false,onTimeout(){},live:()=>true,put(){},submit(){},share:()=>Promise.resolve(true)},z,Core.list[n].T.R);for(let i=0;i<300&&!(Realm.cur&&Realm.cur.V);i++)await new Promise(r=>setTimeout(r,50));if(!Realm.cur||!Realm.cur.V)return null;
 const wait=Date.now()-t0;await new Promise(r=>setTimeout(r,900));let k=0,m=0;Realm.cur.V.S.scene.traverse(o=>{if(o.isMesh){m++;if(o.material&&String(o.material.name).startsWith('kit-'))k++}});return {k,m,wait}}"""
GOLF="""async (hole)=>{const i=Golf.HOLES.findIndex(h=>h.n.includes(hole)),p={a:{n:'أ',av:'0000',j:0,on:true},b:{n:'ب',av:'5210',j:1,on:true,b:true}},s=Core.next(Core.start(Core.lobby('a',3,0,'قطع','golf.'+(2**i).toString(36)),p,0,true),p,{},0);s.t0=0;const el=document.createElement('div');el.style.cssText='position:fixed;inset:0;z-index:999;background:#fff';el.innerHTML='<div id="fld" style="position:absolute;inset:0"></div>';document.body.append(el);
 const g=Kit.get;Kit.get=(K,n)=>{const q=g(K,n);if(q)window.__kit=1;return q};const D=Golf.deep;let deep=0;Golf.deep=(...a)=>{deep=1;return D(...a)};
 Golf.ui.play({s,p,a:{},w:{},me:'a',nm:(i)=>p[i].n,now:()=>20000,boss:()=>false,onTimeout(){},live:()=>true,put(){},submit(){},share:()=>Promise.resolve(true)},el);for(let i=0;i<200&&!deep;i++)await new Promise(r=>setTimeout(r,50));return deep?Golf.course(s).n:null}"""
async def main():
    for f in glob.glob(D+'/../kits/*.bin'): z=os.path.getsize(f)/1024; ok(z<KB,f'{os.path.basename(f)} حجمها {z:.0f} كيلوبايت (الحد {KB})')
    for w,n in WORLD.items(): z=sum(os.path.getsize(f'{D}/../kits/{k}.bin') for k in n)/1024; ok(z<KB,f'{w}: مجموع حزمه {z:.0f} كيلوبايت (الحد {KB})')
    async with async_playwright() as pw:
        b=await launch(pw)
        async def run(name,gs,mode,kit,old=False):
            x=await new(b,name); Q=[]
            async def h(r):
                if mode=='cut': await r.abort()
                elif mode=='bad': await r.fulfill(status=200,body='<html></html>')
                elif mode=='slow': await asyncio.sleep(6); await r.abort()
                else: await r.continue_()
            await x.c.route('**/kits/*.bin*',h); x.c.on('request',lambda r:Q.append(r.url) if '/kits/' in r.url else None)
            if old: await x.c.add_init_script('delete window.DecompressionStream')
            await x.open(); home=len(Q); r=await x.p.evaluate(OPEN,gs)
            ok(home==0,name+': لا تُحمّل في الرئيسية'); ok(bool(r) and r['m']>20,f'{name}: العالم يفتح {r}'); ok(bool(r) and (r['k']>0)==kit,name+(': القطع ظاهرة' if kit else ': الشكل القديم')); S=sorted({q.split('/kits/')[1].split('.bin')[0] for q in Q}); ok(S==sorted(WORLD[gs]),f'{name}: طلب حزم عالمه فقط {S}'); w=r and r['wait']; ok(bool(r) and w<(9000 if mode=='slow' else 60000),f'{name}: مدة الفتح {w}'); await x.c.close()
        for gs in [k for k in WORLD if k!='golf']: await run('سليم '+gs,gs,'ok',True); await run('مقطوع '+gs,gs,'cut',False)
        await run('تالف','habsha','bad',False); await run('بطيء','thalj','slow',False); await run('متصفح قديم','habsha.1','ok',False,True)
        # القولف: كل ملعب يطلب حزمة golf وحدها (وفيها برج الحمام)، وإن انقطعت يفتح بالأشكال القديمة
        for name,hole,cut,ask in (('قولف الحمام','الحمام',0,1),('قولف الحمام مقطوع','الحمام',1,1),('قولف المصمك','المصمك',0,1)):
            x=await new(b,name); Q=[]; await x.c.route('**/kits/*.bin*',(lambda r: r.abort()) if cut else (lambda r: r.continue_())); x.c.on('request',lambda r: Q.append(r.url) if '/kits/' in r.url else None); await x.open(); n=len(errs)
            r=await x.p.evaluate(GOLF,hole); await x.p.wait_for_timeout(2500); k=await x.p.evaluate("()=>window.__kit||0")
            ok(bool(r) and hole in r,f'{name}: {r}'); ok((len(Q)>0)==bool(ask) and all('/golf.bin' in q for q in Q),f'{name}: طلبات {len(Q)}'); ok((k>0)==bool(ask and not cut),name+(': القطع الجديدة' if ask and not cut else ': بلا قطع')); ok(not [e for e in errs[n:] if '3d' in e],name+' بلا أخطاء'); await x.c.close()
        # نقش الأسطح (img/naqsh.webp): لا يُحمّل في الرئيسية ولا مع «رسم خفيف»، ومع انقطاعه تبقى الأسطح ملساء واللعبة تعمل، وألوان الأرض لا تتغير في المتوسط
        z=os.path.getsize(D+'/../img/naqsh.webp')/1024; ok(z<200,f'naqsh.webp حجمه {z:.0f} كيلوبايت (الحد 200)')
        for name,cut,low,want in (('نقش سليم',0,0,1),('نقش مقطوع',1,0,1),('نقش مع رسم خفيف',0,1,0)):
            x=await new(b,name); Q=[]; x.c.on('request',lambda r: Q.append(r.url) if 'naqsh' in r.url else None)
            if cut: await x.c.route('**/naqsh.webp*',lambda r: r.abort())
            if low: await x.c.add_init_script("localStorage.setItem('khabsa-low','1')")
            await x.open(); h=len(Q); r=await x.p.evaluate(OPEN,'habsha'); ok(h==0,name+': لا يُحمّل في الرئيسية'); ok(len(Q)==want,f'{name}: طلبات {len(Q)}'); k=await x.p.evaluate("()=>W3.load().then(K=>K.NQ.u.uNk.value)"); ok(bool(r) and k==(1 if want and not cut else 0),f'{name}: النقش {"ظاهر" if k else "مطفأ"} والعالم يفتح'); await x.c.close()
        # الشرح بالقطع وبدونها: يتحرك مشهده بلا أخطاء
        for name,cut,g in (('شرح ثلج مويه',False,'thalj'),('شرحه بلا قطع',True,'thalj'),('شرح حبشة',False,'habsha'),('شرحها بلا قطع',True,'habsha')):
            x=await new(b,name); await x.c.route('**/kits/*.bin*',lambda r: r.abort() if cut else r.continue_()); await x.open(); n=len(errs)
            await x.p.evaluate("(g)=>{const d=document.createElement('div');d.id='dm9';d.style.cssText='position:fixed;inset:0;z-index:999;background:#fff';document.body.append(d);Core.list[g].demo(d,'0000',(ms,f)=>setTimeout(f,ms),'61',true)}",g); await x.p.wait_for_timeout(5200)
            ok(await x.p.evaluate("()=>!!document.querySelector('#dm9 canvas')") and not [e for e in errs[n:] if '[khabsa]' in e or 'Error' in e],name+' يعمل'); await x.p.screenshot(path=f'/tmp/kit-demo-{g}-{int(cut)}.png'); await x.c.close()
        # اللعبة كاملة من «لحالك»: الشرح ثم الجولة، ولا يصل اللاعب إلا حزم مكانه. وصفحة القواعد لا تحمّل شيئًا
        for gs in ('thalj','thalj.1','habsha','habsha.1'):
            n,_,at=gs.partition('.'); x=await new(b,'كاملة '+gs); Q=[]; x.c.on('request',lambda r: Q.append(r.url.split('/kits/')[1].split('.bin')[0]) if '/kits/' in r.url else None); await x.open(f'&only={n}'+(f'&at={at}' if at else ''))
            await x.p.evaluate("(g)=>{const d=document.createElement('div');d.id='rl';document.body.append(d);Core.list[g].demo(d,'02',(ms,f)=>setTimeout(f,ms),'61')}",n); await x.p.wait_for_timeout(1500); ok(not Q,f'كاملة {gs}: القواعد بلا تحميل {Q}'); await x.p.evaluate("(g)=>{Core.list[g].ui.stop();document.querySelector('#rl').remove()}",n)
            await x.p.click('#solo')
            if await x.p.locator('#nm').count(): await x.p.fill('#nm','تجربة'); await x.p.click('#ok')
            await x.p.wait_for_timeout(2500); await x.p.click('#sk'); await x.p.wait_for_function('Realm.cur&&Realm.cur.V',timeout=30000); await x.p.wait_for_timeout(800); ok(sorted(set(Q))==sorted(WORLD[gs]),f'كاملة {gs}: حزم مكانه فقط {sorted(set(Q))}'); await x.c.close()
        E=[e for e in errs if ' ' in e and not any(w in e for w in('GPU','ReadPixels','404','ERR_FAILED','GL Driver'))]; print('أخطاء:',E[:5]); print('الخلاصة:','نجحت' if not bad and not E else bad); await b.close()
asyncio.run(main())
sys.exit(1 if bad else 0)
