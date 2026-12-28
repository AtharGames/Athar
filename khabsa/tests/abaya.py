"""الكراتين وما تلبسه في غرفة حقيقية بقواعد القاعدة نفسها: حفظ الشكل والغطاء (أربع خانات وكسر وقت الدخول)، والقراءة عند الجميع، والتحديث،
   والعباءة والبرقع، ولون الفريق، والآلي، والقولف، والتتويج.   python3 khabsa/tests/abaya.py"""
from lib import *
import sys
async def tab(p,i): await p.p.click(f'[data-t="{i}"]')
async def pick(p,shape,color,head):
    for t,v in ((0,shape),(1,color),(3,head)): await tab(p,t); await p.p.click(f'#pk [data-v="{v}"]')
def full(k,i): # الرمز الكامل كما تقرؤه الأجهزة: (الخانات، تتمّة الكسر، الفريق)
    x=db(f'{k}/p/{i}'); f=x['j']-int(x['j']); b=.5 if f>.45 else .25 if f>.2 else 0; return x['av'],round((f-b)/.0005),{.5:1,.25:0}.get(b,-1)
SEE="(a)=>{const d=document.createElement('div');d.innerHTML=Cast.svg(a,'happy');return [...document.querySelectorAll('.seat svg.cast,.sd svg.cast')].some(s=>s.outerHTML===d.firstElementChild.outerHTML)}" # المقارنة بعد أن يكتب المتصفح الرسمين بالصيغة نفسها
async def main():
    async with async_playwright() as pw:
        b=await launch(pw); A,B=await new(b,'نورة'),await new(b,'سعد')
        await A.open(); await A.p.click('#mk'); await pick(A,'d',2,'f'); me=await A.p.evaluate("document.querySelector('#h2').innerHTML.includes(Cast.ABA)"); ok(me,'المعاينة تلبس العباءة والبرقع')
        await A.who(); await A.p.wait_for_selector('.ticket'); k=await A.p.evaluate("localStorage.getItem('khabsa-seat')"); i=await A.id(); await A.p.wait_for_timeout(600)
        av,e,t=full(k,i); a=await A.p.evaluate("([a,e])=>Cast.open(a,e)",[av,e]); ok(av[0]=='5' and av[1]=='2' and av[3]=='0' and e==13 and t==-1 and a[0]=='d' and a[3]=='f',f'القاعدة قبلت القلعة ببرقع وعباءة رأس، اللون 3 ({av}، {e})')
        await B.open('&g='+k); await pick(B,'c',4,'k'); await B.who(); await B.p.wait_for_selector('.ticket'); await B.p.wait_for_timeout(900); j=await B.id()
        ok(await B.p.evaluate(SEE,a),'اللاعب الثاني يراها بشكلها وعباءتها'); v2,e2,_=full(k,j); a2=await B.p.evaluate("([a,e])=>Cast.open(a,e)",[v2,e2]); ok(a2[0]=='c' and a2[3]=='k' and await A.p.evaluate(SEE,a2),'والأول يرى السنبوك بغترته وبشته')
        await B.p.screenshot(path='/tmp/kt/R_lobby.jpg',type='jpeg'); await A.p.reload(); await A.p.wait_for_selector('.ticket',timeout=40000); await A.p.wait_for_timeout(700)
        ok(full(k,i)==(av,e,-1) and await A.p.evaluate(SEE,a2),'بقيت بعد تحديث الصفحة')
        await A.p.click('#bot'); await A.p.wait_for_timeout(900); bot=[x for x in db(k+'/p') if x.startswith('b') and db(f'{k}/p/{x}').get('b')]; ok(len(bot)==1 and await A.p.evaluate("([a,e])=>Cast.valid(Cast.open(a,e))",list(full(k,bot[0])[:2])),'الآلي يدخل بكرتون صالح'); db(f'{k}/p/{bot[0]}','DELETE')
        await A.p.click('[data-vs="1"]'); await until(k,lambda s:'vs' in s['gs'],10); await A.p.wait_for_timeout(1800); await B.p.screenshot(path='/tmp/kt/R_vs.jpg',type='jpeg'); x,y=full(k,i),full(k,j); ok(x[:2]==(av,e) and y[:2]==(v2,e2) and {x[2],y[2]}=={0,1},'وضع الفرق يضيف الفريق ولا يغيّر الشكل المحفوظ')
        ok(await B.p.evaluate("[...document.querySelectorAll('.sd svg.cast')].some(s=>s.outerHTML.includes(Cast.ABA)&&(s.outerHTML.includes(Cast.COL[1])||s.outerHTML.includes(Cast.COL[4])))"),'وتلبس لون فريقها')
        await A.p.click('[data-vs="0"]'); await A.p.wait_for_timeout(800); s=await begin(k,[A,B],'golf'); await A.p.wait_for_timeout(5000)
        for x,m in((A,'a'),(B,'b')): await x.p.screenshot(path=f'/tmp/kt/R_golf_{m}.jpg',type='jpeg')
        # نهاية مباشرة: نتحقق أن المنصة تعرضها
        s=st(k); sc={i:6,j:3}; db(k+'/s','PATCH',{'ph':'end','sc':sc,'win':i,'t0':{'.sv':'timestamp'}}); await A.p.wait_for_timeout(1500); ok((st(k) or {}).get('ph')=='end','انتقلت للتتويج')
        for t in (7,14,20): await A.p.wait_for_timeout(6500); await A.p.screenshot(path=f'/tmp/kt/R_end{t}.jpg',type='jpeg')
        z=[e for e in errs if 'GPU' not in e and '404' not in e and 'GL Driver' not in e]; ok(not z,f'بلا أخطاء {z[:3]}'); print('فشل' if bad else 'نجح الكل',bad); await b.close()
asyncio.run(main()); sys.exit(1 if bad else 0)
