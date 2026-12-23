"""فيها ملح: python3 tests/salt.py [عدد الآليين]
لاعبان حقيقيان وشاشة عرض: لا يظهر مكان الملح في الغرفة قبل القفل، ومن يحدّث الصفحة بعد التمليح يبقى ملحه، والنتيجة واحدة على كل الأجهزة"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
T="(()=>{const E=Core.list.salt.ui.eng;return E?E.now():-1})()"
async def main():
    nb=int(sys.argv[1]) if len(sys.argv)>1 else 1; shots=os.environ.get('SHOTS')
    async with async_playwright() as pw:
        b=await launch(pw); k,ps=await room(b,['محمد','سعد']); A,B=ps; tv=await new(b,'شاشة',1280,720); await tv.open(f'&g={k}&tv=1')
        for _ in range(nb): await A.p.click('#bot'); await A.p.wait_for_timeout(250)
        s=await begin(k,ps,'salt',2); ia,ib=await A.id(),await B.id(); a=lambda: db(f"{k}/a/{s['k']}") or {}
        def slot(i,n):
            x=(a().get(i) or {}).get('s'); return (x[n] if isinstance(x,list) and n<len(x) else x.get(str(n)) if isinstance(x,dict) else None) if x else None
        async def upto(P,t):
            while 0<=await P.p.evaluate(T)<t: await P.p.wait_for_timeout(50)
        async def tap(P,i):
            await P.p.wait_for_function("Core.list.salt.ui.cur",timeout=30000); f=await P.p.locator('#fld .field').bounding_box(); q=await P.p.evaluate(f"(()=>{{const u=Core.list.salt.ui.cur,c=u.cups[{i}];return u.S.toScreen(c.x,c.y+.5,c.z)}})()"); await P.p.mouse.click(f['x']+q[0]/100*f['width'],f['y']+q[1]/100*f['height'])
        await upto(A,2200); await tap(A,1); await tap(B,2); await A.p.wait_for_timeout(500)
        c0,c1=slot(ia,0),slot(ib,0); ok(c0 and c1 and set(c0)=={'a','b','c'},'الختم وصل القاعدة'); ok(not slot(ia,3) and not slot(ib,3),'مكان الملح غير مكتوب قبل القفل')
        await B.p.reload(); await B.p.wait_for_function("Core.list.salt.ui.eng",timeout=30000)
        await upto(A,1700+6000+500); await tap(A,2); await A.p.wait_for_timeout(300); await tap(B,2); await B.p.wait_for_timeout(400)
        m=a(); ok(m[ia]['m']['c']==2,'محمد مسك كوب 3'); ok((m.get(ib,{}).get('m') or {}).get('c',-1)!=2,'سعد ما قدر يأخذ كوبًا ممسوكًا'); await tap(B,3); await B.p.click('[data-say="0"]')
        if shots: await A.p.wait_for_timeout(500); await A.p.screenshot(path=f'{shots}/salt-A.png'); await tv.p.screenshot(path=f'{shots}/salt-tv.png')
        await upto(A,1700+14000+2100); o=slot(ib,3); ok(o and o['c']==2,'ملح سعد انكشف بعد تحديث صفحته')
        J="(()=>{const L=Core.list.salt.L,E=Core.list.salt.ui.eng;return JSON.stringify(E&&E.ids.map(i=>E.final(i)))})()"; r=[await P.p.evaluate(J) for P in (A,B,tv)]; ok(r[0]==r[1]==r[2],f'الحساب واحد على الأجهزة الثلاثة {r[0]}'); f=json.loads(r[0]); i=s['act'].split(','); ok(f[i.index(ia)]['d']==1 and f[i.index(ib)]['n']>=2,'محمد شرب ملح سعد، ولسعد نقطتان')
        if shots: await tv.p.screenshot(path=f'{shots}/salt-tv2.png')
        s2=await until(k,lambda s:s['ph']=='show',90); g=s2['res']['gain']; ok(len(g)==2+nb,f'النتيجة ظهرت {g}')
        e=[x for x in errs if '404' not in x and 'GPU' not in x and 'ReadPixels' not in x]; ok(not e,f'لا أخطاء {e[:3]}'); await b.close(); print('فشل' if bad else 'تم'); sys.exit(bool(bad))
asyncio.run(main())
