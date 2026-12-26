"""قائمة لَمّة: دخول الألعاب الخمس والرجوع، ورمز الغرفة، والخروج، والشرح أول مرة.  python3 lamma/tests/menu.py (والخادم على 8123)"""
import asyncio
from playwright.async_api import async_playwright
B='http://127.0.0.1:8123/lamma/'
SEEN="['barra','hirba','shakh','kamml','habka'].forEach(g=>localStorage.setItem('athar-xp-lamma-'+g,'1'))"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome',args=['--no-sandbox','--no-proxy-server','--mute-audio']); er=[]
        async def pg(w=390,h=844,init=SEEN,d=2):
            c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=d); q=await c.new_page(); q.on('pageerror',lambda e:er.append(str(e)[:300])); await q.add_init_script(init); return q
        th=lambda q:q.evaluate("[document.documentElement.dataset.theme,document.title,document.querySelector('#gameName').textContent,location.search,document.body.className]")
        q=await pg(); await q.goto(B+'?net=local'); await q.wait_for_timeout(2400); print('قائمة',await th(q), 'زر الشرح مخفي', not await q.locator('#xpBtn:visible').count())
        for g in ('barra','hirba','shakh','kamml','habka'):
            await q.click(f'.lg.{g}'); await q.wait_for_selector('#goB'); await q.wait_for_timeout(700); t=await th(q); assert t[0]==g and f'g={g}' in t[3] and t[4]=='', t; assert await q.locator('#xpBtn:visible').count()
            if g=='hirba': await q.wait_for_timeout(1200); await q.reload(); await q.wait_for_selector('#goB'); assert (await th(q))[0]=='hirba'
            if g in('barra','hirba'): await q.go_back()
            else: await q.click('#mnB')
            await q.wait_for_selector('.lg.kamml'); await q.wait_for_timeout(700); t=await th(q); assert t[0]=='barra' and 'g=' not in t[3] and t[4]=='menu', t
        print('✓ دخول الخمس والرجوع بزر الرجوع وبالزر، والتحديث يبقى على اللعبة')
        # الرمز
        await q.fill('#mc','12'); await q.click('.join .btn'); assert 'خمسة' in await q.locator('#er').inner_text()
        await q.fill('#mc','٥٤٣٢١'); await q.keyboard.press('Enter'); await q.wait_for_selector('#goB:has-text("ادخل الغرفة")'); await q.wait_for_timeout(600); print('رمز',await th(q));
        await q.fill('#nm','محمد'); await q.click('#goB'); await q.wait_for_timeout(900); assert 'ما لقينا' in await q.locator('#er').inner_text(); await q.go_back(); await q.wait_for_selector('.lg.kamml'); print('✓ رمز غلط: رسالة ورجوع')
        # غرفة محلية ثم زر الرجوع
        await q.wait_for_timeout(700); await q.click('.lg.shakh'); await q.wait_for_selector('#goB'); await q.wait_for_timeout(600); await q.click('#goB'); await q.wait_for_selector('#pls'); await q.wait_for_timeout(600); code=await q.evaluate('LammaApp.code'); print(await th(q))
        await q.go_back(); await q.wait_for_selector('#modalYes:visible'); assert await q.evaluate('LammaApp.code')==code; assert f'r={code}' in (await th(q))[3]; await q.click('#modalNo'); await q.wait_for_timeout(300)
        # ضيف يدخل من القائمة برمز (تبويب آخر بنفس المتصفح)
        g2=await q.context.new_page(); g2.on('pageerror',lambda e:er.append(str(e)[:300])); await g2.goto(B+'?net=local'); await g2.wait_for_selector('#mc'); await g2.wait_for_timeout(900); await g2.fill('#mc',code); await g2.click('.join .btn'); await g2.wait_for_selector('#nm'); await g2.wait_for_timeout(500); await g2.fill('#nm','خالد'); await g2.click('#goB'); await g2.wait_for_selector('#pls'); await g2.wait_for_timeout(700); t=await th(g2); assert t[0]=='shakh',t; print('✓ ضيف دخل برمز من القائمة، وثيمه تبع لعبة الغرفة')
        await g2.reload(); await g2.wait_for_selector('#pls'); assert await g2.evaluate('LammaApp.code')==code; await g2.go_back(); await g2.wait_for_selector('#modalYes:visible'); await g2.click('#modalYes'); await g2.wait_for_selector('.lg.kamml'); await g2.wait_for_timeout(600); print('✓ خرج الضيف للقائمة',await th(g2))
        await q.go_back(); await q.wait_for_selector('#modalYes:visible'); await q.click('#modalYes'); await q.wait_for_selector('.lg.kamml'); await q.wait_for_timeout(700); assert await q.evaluate('LammaApp.code') is None
        # جوال واحد ثم رجوع
        await q.click('.lg.barra'); await q.wait_for_selector('#soloB'); await q.wait_for_timeout(600); await q.click('#soloB'); await q.wait_for_selector('#go'); await q.wait_for_timeout(500); await q.go_back(); await q.wait_for_selector('#modalYes:visible'); await q.click('#modalYes'); await q.wait_for_selector('#soloB'); await q.wait_for_timeout(500); print('✓ الجوال الواحد: الرجوع يسأل ثم يرجع',await th(q))
        # الشرح أول مرة
        n=await pg(init=''); await n.goto(B); await n.wait_for_timeout(1500); assert not await n.locator('.xp').count(),'شرح فوق القائمة'; await n.click('.lg.kamml'); await n.wait_for_selector('.xp',timeout=4000); assert 'كمّلها' in await n.locator('.xp-top').inner_text(); await n.go_back(); await n.wait_for_selector('.lg.kamml'); await n.wait_for_timeout(600); assert not await n.locator('.xp').count(); print('✓ الشرح يفتح أول مرة مع اللعبة المختارة، لا فوق القائمة')
        for (k,v) in {'hirba':'الحرباء','kamml':'كمّلها','habka':'حَبْكَة'}.items(): z=await pg(d=1); await z.goto(B+'?g='+k); await z.wait_for_selector('#goB'); assert v in (await th(z))[1]; 
        o=await pg(d=1); await o.goto(B+'../habka/'); await o.wait_for_url('**/lamma/?g=habka'); await o.wait_for_selector('#goB'); assert (await th(o))[0]=='habka'; await o.goto(B+'../habka/?old=1'); await o.wait_for_selector('#createBtn'); print('✓ رابط حَبْكَة القديم يفتح الجديدة، والنسخة القديمة محفوظة على old=1')
        assert not er, er; await b.close()
asyncio.run(main())
