"""قطع بلندر: python3 khabsa/tests/kit.py   (الخادم على 8124، بلا محاكي)
حجم كل حزمة ومجموع حزم كل عالم، ولا يُطلب إلا ما يخص العالم نفسه وعند دخوله، وإن انقطعت أو تلفت أو تأخرت أو كان المتصفح قديمًا يظهر الشكل القديم وتكمل الجولة."""
import asyncio,sys,os,glob
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
from lib import *
KB=400
WORLD={'thalj':['rijal'],'thalj.1':['nature','imam'],'habsha':['nature','dilam'],'habsha.1':['nature','imam'],'golf':['dilam']} # حزم كل عالم
OPEN="""async (gs)=>{const n=gs.split('.')[0],p={};for(let i=0;i<4;i++)p['b'+i]={n:'ل'+i,av:'0000',j:i,on:true,b:i>0};const s=Core.next(Core.start(Core.lobby('b0',3,0,'قطع',gs),p,0,true),p,{},0);s.t0=0;const z=document.createElement('div');z.style.cssText='position:fixed;inset:0;z-index:999';z.innerHTML='<div id="fld"></div>';document.body.append(z);
 const t0=Date.now();Realm.play({s,p,a:{},w:{},me:'b0',tv:false,now:()=>20000+Date.now()-t0,boss:()=>false,onTimeout(){},live:()=>true,put(){},submit(){},share:()=>Promise.resolve(true)},z,Core.list[n].T.R);for(let i=0;i<300&&!(Realm.cur&&Realm.cur.V);i++)await new Promise(r=>setTimeout(r,50));if(!Realm.cur||!Realm.cur.V)return null;
 const wait=Date.now()-t0;await new Promise(r=>setTimeout(r,900));let k=0,m=0;Realm.cur.V.S.scene.traverse(o=>{if(o.isMesh){m++;if(o.material&&String(o.material.name).startsWith('kit-'))k++}});return {k,m,wait}}"""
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
        for gs in ('thalj','thalj.1','habsha','habsha.1'): await run('سليم '+gs,gs,'ok',True); await run('مقطوع '+gs,gs,'cut',False)
        await run('تالف','habsha','bad',False); await run('بطيء','thalj','slow',False); await run('متصفح قديم','habsha.1','ok',False,True)
        # الشرح بالقطع وبدونها: يتحرك مشهده بلا أخطاء
        for name,cut in (('الشرح',False),('الشرح بلا قطع',True)):
            x=await new(b,name); await x.c.route('**/kits/*.bin*',lambda r: r.abort() if cut else r.continue_()); await x.open(); n=len(errs)
            await x.p.evaluate("()=>{const d=document.createElement('div');d.id='dm9';d.style.cssText='position:fixed;inset:0;z-index:999;background:#fff';document.body.append(d);Core.list.thalj.demo(d,'0000',(ms,f)=>setTimeout(f,ms))}"); await x.p.wait_for_timeout(5200)
            ok(await x.p.evaluate("()=>!!document.querySelector('#dm9 canvas')") and not [e for e in errs[n:] if '[khabsa]' in e or 'Error' in e],name+' يعمل'); await x.p.screenshot(path=f'/tmp/kit-demo-{int(cut)}.png'); await x.c.close()
        E=[e for e in errs if ' ' in e and not any(w in e for w in('GPU','ReadPixels','404','ERR_FAILED','GL Driver'))]; print('أخطاء:',E[:5]); print('الخلاصة:','نجحت' if not bad and not E else bad); await b.close()
asyncio.run(main())
sys.exit(1 if bad else 0)
