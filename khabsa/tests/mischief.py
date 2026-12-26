"""ارجع شاغب: python3 tests/mischief.py [tile pass train bounce slide pin]
لاعب يخرج عمدًا في غرفة حقيقية مع آليين ثم يرمي. يتحقق من: الراحة 4 ثوانٍ، لا رميتين متتاليتين على اللاعب نفسه، الإصابة يكتبها المصاب، والنقطة لمن أصاب 3 مرات فقط"""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
async def one(b,g,nb=6,tr=1):
    k,ps=await room(b,['محمد']); A=ps[0]; await A.p.wait_for_timeout(200)
    for _ in range(nb): await A.p.click('#bot'); await A.p.wait_for_timeout(200)
    s=await begin(k,ps,g,2); me=await A.id(); act=s['act'].split(','); await A.p.wait_for_selector('#fld canvas',timeout=30000); F=await A.p.locator('#fld .field').bounding_box(); cx,cy=F['x']+F['width']/2,F['y']+F['height']/2; n=0; dn=False; saw=False; since=None; due=False
    while st(k)['ph']=='play':
        al=db(f"{k}/a/{s['k']}") or {}; f=(al.get(me) or {}).get('f'); left=sum(1 for i in act if i!=me and not (al.get(i) or {}).get('f'))
        # الشريط يحق لي إذا خرجت وبقي خصمان على الأقل 4 ثوانٍ متصلة (الانتظار الفعلي 2.3)
        since=(since or time.time()) if f and left>=2 else None; due=due or bool(since and time.time()-since>4)
        if not f and g=='slide' and not dn: await A.p.mouse.move(cx,cy); await A.p.mouse.down(); await A.p.mouse.move(cx+60,cy,steps=3); dn=True
        if f and dn: await A.p.mouse.up(); dn=False
        if f and await A.p.evaluate("!!document.querySelector('.under.mis')"):
            saw=True
            if await A.p.evaluate("!!document.querySelector('.under.mis.go')"): await A.p.mouse.click(cx+[-70,60,0][n%3],cy+[-40,30,60][n%3]); n+=1
        await A.p.wait_for_timeout(120)
    if not saw and not due and tr<4: print(g,'خرجت متأخرًا فما حان الشريط، أعيد الجولة'); await A.c.close(); return await one(b,g,nb,tr+1)
    s=await until(k,lambda s:s['ph']=='show',20); a=db(f"{k}/a/{s['k']}"); T,H,hits={},{},{}
    for i in act:
        x=(a.get(i) or {}).get('s') or {}; x={int(q):v for q,v in (x.items() if isinstance(x,dict) else enumerate(x)) if v}; T[i]=[x[q] for q in sorted(x) if 500<=q<750]; H[i]=[x[q] for q in x if q>=750]
    for i in act:
        for h in H[i]:
            if act[h['j']]!=i: hits.setdefault(act[h['j']],set()).add(h['i'])
    out={i for i in act if (a.get(i,{}).get('f') or {}).get('o')==0}
    print(g,'رميات',{('أنا' if i==me else i[:3]):len(T[i]) for i in act},'إصابات',{('أنا' if i==me else i[:3]):len(v) for i,v in hits.items()}); ok(saw,f'{g}: شريط المشاغب ظهر'); ok(sum(map(len,T.values()))>0,f'{g}: فيه رميات')
    ok(all(T[i][q]['j']!=T[i][q+1]['j'] for i in act for q in range(len(T[i])-1)),f'{g}: لا رميتين متتاليتين على اللاعب نفسه'); ok(all(T[i][q+1]['t']-T[i][q]['t']>=3950 for i in act for q in range(len(T[i])-1)),f'{g}: الراحة 4 ثوانٍ'); ok(all(i in out for i in act if T[i]),f'{g}: لا يرمي إلا من خرج')
    r=s['res']; base={i:([5,3,2]+[1]*9) for i in act}; ok(all(r['gain'][i]>=1+(len(hits.get(i,()))>=3) for i in out),f"{g}: نقطة الشغب {[(i[:3],r['gain'][i]) for i in out if len(hits.get(i,()))>=3]}"); await A.c.close()
async def main():
    async with async_playwright() as pw:
        b=await launch(pw)
        for g in (sys.argv[1:] or ['tile','pass','train','bounce','slide','pin']): await one(b,g)
        e=[x for x in errs if '404' not in x and 'GPU' not in x and 'ReadPixels' not in x]; ok(not e,f'لا أخطاء {e[:3]}'); await b.close(); print('فشل' if bad else 'تم'); sys.exit(bool(bad))
asyncio.run(main())
