"""يعيد تصوير بطاقات اختيار المكان من داخل العالم نفسه: img/places/<الصورة>.webp (240×150).
   KH_PORT=8124 python3 khabsa/tests/places.py [صورة…]      بلا أسماء: كل الأماكن     --try: يحفظ في /tmp/kt/ بلا استبدال
   عند إضافة مكان جديد أضف سطرًا في SHOT: (gs، موضع الكاميرا، والنقطة التي تنظر إليها)."""
import asyncio, io, os, sys
from PIL import Image
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'..','img','places'); URL=f"http://127.0.0.1:{os.environ.get('KH_PORT','8124')}/khabsa/index.html"
SHOT={'habsha0':('habsha',(20,15,30),(0,2,0)),'thalj0':('thalj',(20,15,30),(0,2,0)),'wagha0':('wagha',(12,10,18),(0,1,0)),'wagha1':('wagha.1',(12,10,18),(0,1,0)),
  'p1':('habsha.1',(26,18,34),(0,2,0)),'p2':('habsha.2',(26,18,34),(0,2,0)),'p3':('habsha.3',(26,18,34),(0,2,0)),'p4':('habsha.4',(26,18,34),(0,2,0))}
INIT="const q=[];window.requestAnimationFrame=(f)=>{q.push(f);return q.length};window.cancelAnimationFrame=()=>{};window.__step=(t)=>{q.splice(0).forEach((f)=>f(t))}"
OPEN="""async(gs)=>{const g=gs.split('.')[0],L=Core.list[g];document.querySelectorAll('#Z').forEach((e)=>e.remove());const z=document.createElement('div');z.id='Z';z.style.cssText='position:fixed;inset:0;z-index:999;background:#000';z.innerHTML='<div id="fld"></div>';document.body.append(z);document.body.className='full bigw tv';
 const p={};for(let i=0;i<6;i++)p['b'+i]={n:'',av:['0004','510h','3040','8300','c40k','a100'][i],j:i,on:true,b:true};const s=Core.next(Core.start(Core.lobby('b0',3,0,'بطاقة',gs),p,0,true),p,{},0);s.t0=0;const c={s,p,a:{},w:{},me:null,tv:true,now:()=>g==='habsha'?45000:20000,boss:()=>false,onTimeout(){},live:()=>true,put(){},submit(){},share:()=>Promise.resolve(true),nm:()=>''};window.__c=c;
 const O=Wagha.open;Wagha.open=(X,...r)=>{window.__X=X;return O(X,...r)};Realm.stop();if(g==='wagha')L.ui.play(c,z);else Realm.play(c,z,L.T.R);const X=()=>window.__X||Realm.cur;for(let i=0;i<400&&!(X()&&X().V);i++)await new Promise((r)=>setTimeout(r,50));if(!X()||!X().V)return 0;window.__X=X();for(let i=0;i<4;i++){__step(1000+i*33);await new Promise((r)=>setTimeout(r,20))}return 1}"""
CAM="""([a,b])=>{const X=window.__X,V=X.V,S=V.S,c=S.cam;if(V.follow&&X.roof!==undefined)V.follow(b[0],b[2],.05,true);if(X.smoke)X.smoke(5.3);c.position.set(...a);c.lookAt(...b);if(X.water)X.water(5.3,c,0);c.fov=46;c.updateProjectionMatrix();c.updateMatrixWorld(true);S.renderer.render(S.scene,c);document.querySelectorAll('#Z *').forEach((e)=>{if(e!==S.renderer.domElement&&!e.contains(S.renderer.domElement))e.style.display='none'})}"""
async def main():
    a=sys.argv[1:]; tr='--try' in a; a=[x for x in a if x!='--try']; bad=[]; os.makedirs('/tmp/kt' if tr else OUT,exist_ok=True)
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--no-proxy-server','--mute-audio','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
        for k in a or SHOT:
            gs,c,t=SHOT[k]; p=await b.new_page(viewport={'width':960,'height':600}); await p.add_init_script(INIT); p.on('pageerror',lambda e:print('خطأ',str(e)[:200])); await p.goto(URL); await p.wait_for_function('window.Core&&Core.list.wagha',polling=200)
            n=await p.evaluate("(gs)=>{const[g,i]=gs.split('.');return (Core.list[g].places||[])[+i||0]||null}",gs)
            if not n or not await p.evaluate(OPEN,gs): bad.append(k); print(k,'لم يفتح',n); await p.close(); continue
            await p.evaluate(CAM,[c,t]); im=Image.open(io.BytesIO(await p.screenshot())).convert('RGB')
            if tr: im.save(f'/tmp/kt/place_{k}.jpg',quality=88)
            else: im.resize((240,150),Image.LANCZOS).save(os.path.join(OUT,k+'.webp'),quality=82,method=6)
            print(k,n,'تم',flush=True); await p.close()
        await b.close()
    print('فشل' if bad else 'نجح',bad); sys.exit(1 if bad else 0)
asyncio.run(main())
