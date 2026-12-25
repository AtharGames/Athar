"""شخصية العباءة في غرفة حقيقية بقواعد القاعدة نفسها: الحفظ برمز من خانتين، والقراءة عند الجميع، والتحديث، ولون الفريق، والقولف، والتتويج.
   python3 khabsa/tests/abaya.py"""
from lib import *
async def pick(p,v,w):
    await p.p.click('[data-v="8"]'); await p.p.click('[data-t="2"]'); await p.p.click(f'[data-v="{v}"]'); await p.p.click('[data-t="3"]'); await p.p.click(f'[data-v="{w}"]')
    await p.p.click('[data-t="1"]'); await p.p.click('[data-v="2"]')
async def main():
    async with async_playwright() as pw:
        b=await launch(pw); A,B=await new(b,'نورة'),await new(b,'سعد')
        await A.open(); await A.p.click('#mk'); await pick(A,3,1); await A.who(); await A.p.wait_for_selector('.ticket'); k=await A.p.evaluate("localStorage.getItem('khabsa-seat')")
        i=await A.id(); ok(db(k+'/p/'+i)['av']=='72','القاعدة قبلت الرمز (برقع وعباءة رأس، اللون 3)')
        await B.open('&g='+k); await B.p.click('[data-v="8"]'); await B.p.click('[data-v="2"]'); await B.who(); await B.p.wait_for_selector('.ticket'); await B.p.wait_for_timeout(900)
        n=await B.p.evaluate("Cast.svg('8231','idle',false).length"); ok(await B.p.evaluate("[...document.querySelectorAll('.seat svg')].some(s=>s.outerHTML.includes(Cast.ABA))"),'اللاعب الثاني يراها بعباءتها')
        await B.p.screenshot(path='/tmp/kt/R_lobby.jpg',type='jpeg'); await A.p.reload(); await A.p.wait_for_selector('.ticket',timeout=40000); await A.p.wait_for_timeout(700)
        ok(db(k+'/p/'+i)['av']=='72' and await A.p.evaluate("[...document.querySelectorAll('.seat svg')].some(s=>s.outerHTML.includes(Cast.ABA))"),'بقيت بعد تحديث الصفحة')
        await A.p.click('[data-vs="1"]'); await until(k,lambda s:'vs' in s['gs'],10); await A.p.wait_for_timeout(1500); await B.p.screenshot(path='/tmp/kt/R_vs.jpg',type='jpeg'); ok(db(k+'/p/'+i)['av']=='72','وضع الفرق لا يغيّر المحفوظ')
        ok(await B.p.evaluate("[...document.querySelectorAll('.sd svg.cast')].some(s=>s.outerHTML.includes(Cast.ABA)&&(s.outerHTML.includes(Cast.COL[1])||s.outerHTML.includes(Cast.COL[4])))"),'وتلبس لون فريقها')
        await A.p.click('[data-vs="0"]'); await A.p.wait_for_timeout(800); s=await begin(k,[A,B],'golf'); await A.p.wait_for_timeout(5000)
        for x,m in((A,'a'),(B,'b')): await x.p.screenshot(path=f'/tmp/kt/R_golf_{m}.jpg',type='jpeg')
        # نهاية مباشرة: نتحقق أن المنصة تعرضها
        s=st(k); sc={i:6,await B.id():3}; db(k+'/s','PATCH',{'ph':'end','sc':sc,'win':i,'t0':{'.sv':'timestamp'}}); await A.p.wait_for_timeout(1500); ok((st(k) or {}).get('ph')=='end','انتقلت للتتويج')
        for t in (7,14,20): await A.p.wait_for_timeout(6500); await A.p.screenshot(path=f'/tmp/kt/R_end{t}.jpg',type='jpeg')
        z=[e for e in errs if 'GPU' not in e and '404' not in e and 'GL Driver' not in e]; ok(not z,f'بلا أخطاء {z[:3]}'); print('فشل' if bad else 'نجح الكل',bad); await b.close()
asyncio.run(main())
