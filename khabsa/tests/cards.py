"""يعيد تصوير بطاقات القائمة من شرح كل لعبة: img/games/<id>.webp (400×250).
   KH_PORT=8124 python3 khabsa/tests/cards.py [معرّفات…]      بلا معرّفات: كل الألعاب
   KH_PORT=8124 python3 khabsa/tests/cards.py --try 2,4,6 pin   لقطات تجربة في /tmp/kt/ لاختيار اللحظة، بلا حفظ
   الوقت افتراضي: الصفحة لا تتقدم إلا بأمر السكربت، فاللقطة نفسها على أي جهاز. أضف سطرًا في SHOT لكل لعبة جديدة: (الثانية، أنت، خصمك، والتقريب، ومركزه س، ص)."""
import asyncio, io, os, sys
from PIL import Image
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'..','img','games'); URL=f"http://127.0.0.1:{os.environ.get('KH_PORT','8124')}/khabsa/index.html"
SHOT={'golf':(2.4,'0004','e100',1.25,.5,.42),'salt':(6.6,'000k','9103',1.35,.5,.5),'duo':(2.4,'0004','c100',1.7,.5,.66),'tile':(4.4,'0001','9100',1.7,.5,.52),'pass':(4.5,'8003','b100',1.8,.5,.55),'climb':(4.6,'d004','a100',1.4,.5,.5),
  'carve':(8.2,'0004','7100',1.3,.42,.42),'trap':(4.4,'000k','f100',1.3,.5,.4),'sneak':(4.6,'3003','5106',1.5,.5,.44),'sort':(5.0,'f004','0100',1.6,.5,.45),'train':(6.4,'0004','b100',1.9,.5,.56),'race':(2.5,'b400','0101',1.35,.45,.7),
  'bounce':(4.6,'2004','8100',1.4,.5,.55),'lift':(6.4,'e004','a50h',1.45,.5,.5),'slide':(3.4,'430j','9100',1.8,.5,.44),'pin':(4.6,'0104','b40h',2.1,.5,.5),'half':(4.6,'0004','5100',1.25,.5,.4),'stack':(6.4,'000k','3100',1.5,.42,.78),
  'tidy':(4.6,'7704','6100',1.6,.5,.55),'build':(4.4,'0004','f100',1.7,.5,.48),'habsha':(9.0,'0004','d103',1.7,.58,.52),'thalj':(7.6,'0004','3300',1.6,.6,.52),'wagha':(7.6,'c10h','d404',1.8,.5,.56)}
INIT="""{for(const k of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const P=WebGL2RenderingContext.prototype,f=P[k];P[k]=function(...a){if(!window.__skip)return f.apply(this,a)}} /* التقديم السريع بلا رسم */
 const RT=window.setTimeout.bind(window),CT=window.clearTimeout.bind(window);let T=0,id=1e7,q=[],raf=[],on=false;performance.now=()=>T;window.requestAnimationFrame=(f)=>{raf.push(f);return raf.length};window.cancelAnimationFrame=()=>{};
 window.setTimeout=(f,ms=0,...a)=>{if(!on)return RT(f,ms,...a);const i=++id;q.push({i,t:T+ms,f,a});return i};window.clearTimeout=(i)=>{q=q.filter((x)=>x.i!==i);CT(i)};window.__on=(v)=>{on=v;q=[];raf=[]};window.__real=(ms)=>new Promise((r)=>RT(r,ms));
 window.__adv=(ms,st)=>{for(let e=T+ms;T<e-.5;){T=Math.min(e,T+st);const d=q.filter((x)=>x.t<=T).sort((a,b)=>a.t-b.t);q=q.filter((x)=>x.t>T);d.forEach((x)=>x.f(...x.a));raf.splice(0).forEach((f)=>f(T))}}}"""
OPEN="""async([g,a,b])=>{Object.values(Core.list).forEach((x)=>x.ui&&x.ui.stop&&x.ui.stop());document.querySelectorAll('#Z').forEach((e)=>e.remove());const d=document.createElement('div');d.id='Z';d.style.cssText='position:fixed;inset:0;z-index:999;background:#fff';document.body.append(d);
 if(!document.getElementById('Zs')){const s=document.createElement('style');s.id='Zs';s.textContent='#Z h1,#Z .steps,#Z .field>*:not(.layer):not(canvas),#Z .layer>*:not(canvas),#Z #fld>*:not(.field){display:none!important}#Z #fld,#Z .field{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important}';document.head.append(s)}
 window.__on(true);const n=(window.__n=(window.__n||0)+1);W3.who={خويك:null,جارك:null};Core.list[g].demo(d,a,(ms,f)=>setTimeout(()=>{if(window.__n===n)f()},ms),b,true);for(let i=0;i<500&&!d.querySelector('canvas.gl');i++)await window.__real(60);await window.__real(900);return !!d.querySelector('canvas.gl')}"""
async def main():
    a=sys.argv[1:]; tr=[float(x) for x in a.pop(a.index('--try')+1).split(',')] if '--try' in a else None; a=[x for x in a if not x.startswith('--')]; bad=[]
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--no-proxy-server','--mute-audio','--enable-unsafe-swiftshader','--use-angle=swiftshader']); p=await b.new_page(viewport={'width':800,'height':500},device_scale_factor=1.5); p.on('pageerror',lambda e:(bad.append(str(e)[:200]),print('خطأ',str(e)[:200])))
        await p.add_init_script(INIT); await p.goto(URL); await p.wait_for_function('window.Core&&Core.list.wagha&&document.fonts.status==="loaded"',polling=200); await p.evaluate("Promise.all(['400 30px Lalezar','700 20px Marhey'].map((f)=>document.fonts.load(f,'خبصة')))")
        for g in a or await p.evaluate('Object.keys(Core.list)'):
            t,x,y,z,cx,cy=(SHOT.get(g,(5,'0004','9100'))+(1,.5,.5)[len(SHOT.get(g,'...'))-3:])[:6]; okk=await p.evaluate(OPEN,[g,x,y]); was=0
            if not okk: bad.append(g); print(g,'بلا مشهد'); continue
            for t in tr or [t]:
                await p.evaluate('(ms)=>{window.__skip=true;__adv(Math.max(0,ms-40),40);window.__skip=false;__adv(40,20)}',(t-was)*1000); was=t; await p.evaluate("__real(250)"); im=Image.open(io.BytesIO(await p.screenshot())).convert('RGB'); w,h=im.width/z,im.height/z; l=min(max(cx*im.width-w/2,0),im.width-w); u=min(max(cy*im.height-h/2,0),im.height-h); im=im.crop((round(l),round(u),round(l+w),round(u+h))).resize((400,250),Image.LANCZOS)
                if tr: os.makedirs('/tmp/kt',exist_ok=True); im.save(f'/tmp/kt/card_{g}_{t}.png')
                else: im.save(os.path.join(OUT,g+'.webp'),quality=84,method=6)
            print(g,'تم',flush=True)
        await b.close()
    print('فشل' if bad else 'نجح',bad)
asyncio.run(main())
