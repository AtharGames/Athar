"""العوالم الكبيرة: python3 tests/worlds.py habsha|thalj|habsha.1|thalj.1 [عدد المتصفحات] [عدد الآليين] [جولات]  الصور في /tmp/worlds
متصفحات حقيقية يقودها طيار يفكر كالآلي عبر عصا الحركة نفسها، ثم نقارن حكم كل الأجهزة ونتائجها."""
import asyncio,sys,os,json,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
GS=sys.argv[1]; G=GS.split('.')[0]; N=int(sys.argv[2]) if len(sys.argv)>2 else 3; BOTS=int(sys.argv[3]) if len(sys.argv)>3 else 3; RR=int(sys.argv[4]) if len(sys.argv)>4 else 2; OUT='/tmp/worlds'; os.makedirs(OUT,exist_ok=True)
PILOT='''(g)=>{ if(window.__p)clearInterval(window.__p); window.__st={}; const M={}; window.__p=setInterval(()=>{ const X=Realm.cur; if(!X||!X.V||!X.B||!X.pad)return; const R=Core.list[g].T.R,t=X.now(),m=M[X.s.k]=M[X.s.k]||{r:Math.random()}; const v=R.bot(X,X.me,m,X.B,t); if('k' in m&&g==='habsha')X.k=m.k; const c=Math.cos(X.V.cam.yaw),s=Math.sin(X.V.cam.yaw); X.pad.x=v?-v[0]*c+v[1]*s:0; X.pad.y=v?-v[0]*s-v[1]*c:0; const q=X.st; window.__st[X.s.k]=JSON.stringify(g==='habsha'?[q.cop,q.since,q.by,q.n,q.over]:[q.ice,q.fr,q.n,q.hit,q.over]); },80); }'''
async def shot(p,n): await p.screenshot(path=f'{OUT}/{GS}-{n}.png')
async def main():
    async with async_playwright() as pw:
        b=await launch(pw); names=['محمد','سعد','خالد','فهد'][:N]; k,ps=await room(b,names)
        for x in ps: await x.p.set_viewport_size({'width':320,'height':520})
        A=ps[0]; await A.p.click(f'[data-mode={G}]'); await until(k,lambda s:s['gs']==G and s['R']==3); await A.p.wait_for_timeout(300); await A.p.click(f"[data-place='{GS.split('.')[1] if '.' in GS else 0}']"); await until(k,lambda s:s['gs']==GS); await A.p.wait_for_timeout(500); await shot(A.p,'lobby'); ok(await ps[1].p.locator('text=نلعب «').count()>0 if N>1 else True,'البقية يشوفون اللعبة المختارة'); ok(await ps[1].p.locator('text=سكن جامعة الإمام').count()>0 if N>1 and GS.endswith('.1') else True,'والمكان المختار')
        for _ in range(BOTS): await A.p.click('#bot'); await asyncio.sleep(.4)
        s=await begin(k,ps,GS,RR); T=None
        for x in ps: await x.p.evaluate(PILOT,G)
        for r in range(RR):
            s=await until(k,lambda s:s['ph']=='play' and s['r']==r,90); K=s['k']; n=len(s['act'].split(',')); t0=time.time(); print('الجولة',r+1,'لاعبين',n,'مدة',s['d']/1000,flush=True)
            for x in ps: await x.p.wait_for_function("Realm.cur&&Realm.cur.V",timeout=60000)
            if r==0 and N>1: # تحديث الصفحة في وسط الجولة
                await asyncio.sleep(9); B=ps[1]; q0=await B.p.evaluate("[Realm.cur.B.x,Realm.cur.B.z]"); await B.p.reload(); await B.p.wait_for_function("window.Realm&&Realm.cur&&Realm.cur.V",timeout=60000); q1=await B.p.evaluate("[Realm.cur.B.x,Realm.cur.B.z]"); ok(abs(q0[0]-q1[0])+abs(q0[1]-q1[1])<9,f'رجع لمكانه بعد التحديث {q0} {q1}'); await B.p.evaluate(PILOT,G)
                i=await B.id(); u=await A.p.evaluate(f"(q=>[q.x,q.z])(Realm.cur.at('{i}'))"); v=await B.p.evaluate("[Realm.cur.B.x,Realm.cur.B.z]"); ok(abs(u[0]-v[0])+abs(u[1]-v[1])<8,f'موضعه متقارب في الجهازين {u} {v}')
            if r==1: T=await new(b,'شاشة',1280,720); await T.open('&g='+k+'&tv=1'); await T.p.wait_for_function("Realm.cur&&Realm.cur.V",timeout=60000); await asyncio.sleep(12); await shot(T.p,'tv')
            for i in range(3):
                await asyncio.sleep(6)
                for j,x in enumerate(ps): 
                    if st(k)['k']==K and st(k)['ph']=='play': await shot(x.p,f'r{r}-{j}-{i}')
            s=await until(k,lambda s:s['ph']!='play' or s['r']!=r,260); a=db(f'{k}/a/{K}'); w=db(f'{k}/w/{K}') or []; f={i:v.get('f') for i,v in a.items()}; print(' انتهت بعد',round(time.time()-t0),'ث، أحداث',len(w),'نتائج',json.dumps(f),json.dumps(s.get('res')),flush=True)
            ok(all(f.values()) and len(f)==n,'كل لاعب له نتيجة'); z=[json.loads(await x.p.evaluate(f"window.__st['{K}']||'null'")) for x in ps]; ok(all(q==z[0] for q in z),'حكم الأجهزة متطابق'); print('  ',json.dumps(z[0])[:300])
            await asyncio.sleep(3); await shot(A.p,f'show{r}')
            if T: await shot(T.p,'tv-show')
        E=[e for e in errs if 'GPU' not in e and 'ReadPixels' not in e and '404' not in e and not ('/w/' in e and 'permission_denied' in e)]  # رفض خانة سبقنا إليها غيرنا متوقع
        print('أخطاء:',E[:6]); print('الخلاصة:','نجحت' if not bad and not E else bad); await b.close()
asyncio.run(main())
