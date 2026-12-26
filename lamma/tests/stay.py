"""تحديث الصفحة لا يطرد: تجربة الآليين في الألعاب الخمس، ووضع الجوال الواحد.  python3 lamma/tests/stay.py (والخادم على 8123)"""
import asyncio
from playwright.async_api import async_playwright
SEEN = "['barra','hirba','shakh','kamml','habka'].forEach(g=>localStorage.setItem('athar-xp-lamma-'+g,'1'))"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox', '--no-proxy-server', '--mute-audio'])
        for g in ('barra', 'hirba', 'shakh', 'kamml'):
            c = await b.new_context(viewport={'width': 390, 'height': 844}); q = await c.new_page(); er = []; q.on('pageerror', lambda e: er.append(str(e)[:200])); await q.add_init_script(SEEN); await q.goto('http://127.0.0.1:8123/lamma/?g=' + g, wait_until='domcontentloaded'); await q.wait_for_timeout(1200); await q.fill('#nm', 'محمد'); await q.click('#demoB'); await q.click('#stB'); await q.wait_for_function("/^(look|kw)$/.test(LammaApp.X.st.ph)")
            await q.wait_for_timeout(1500); s0 = await q.evaluate('JSON.stringify(LammaApp.X.secret&&LammaApp.X.rd.h?null:LammaApp.X.secret())'); await q.reload(wait_until='domcontentloaded'); await q.wait_for_timeout(2500); assert await q.evaluate("LammaApp.X.st.r") == '1' and await q.locator('#hold,#kt').count(), g; assert await q.evaluate('JSON.stringify(LammaApp.X.secret&&LammaApp.X.rd.h?null:LammaApp.X.secret())') == s0, 'تغيّر السر'
            if g != 'kamml': n = await q.evaluate("LammaApp.X.count('sn')"); await q.wait_for_timeout(3500); assert await q.evaluate("LammaApp.X.count('sn')") >= 4, 'الآليون وقفوا بعد التحديث'
            assert not er, er; print('✓ تحديث وسط', g); await c.close()
        # حَبْكَة: التحديث وقت الكتابة والتصويت، والآليون يكملون حتى النتيجة
        c = await b.new_context(viewport={'width': 390, 'height': 844}); q = await c.new_page(); er = []; q.on('pageerror', lambda e: er.append(str(e)[:200])); await q.add_init_script(SEEN); await q.goto('http://127.0.0.1:8123/lamma/?g=habka', wait_until='domcontentloaded'); await q.wait_for_timeout(1200); await q.fill('#nm', 'محمد'); await q.click('#demoB'); await q.wait_for_selector('#stB'); await q.wait_for_timeout(500); await q.click('#stB')
        await q.wait_for_selector('.hcats .opt:not([disabled]),#hi')
        if await q.locator('.hcats .opt').count(): await q.reload(wait_until='domcontentloaded'); await q.wait_for_selector('.hcats .opt:not([disabled])'); await q.locator('.hcats .opt').first.click()
        await q.wait_for_selector('#hi'); await q.wait_for_timeout(500); Q0 = await q.inner_text('.hq p'); await q.reload(wait_until='domcontentloaded'); await q.wait_for_selector('#hi'); await q.wait_for_timeout(400); assert await q.inner_text('.hq p') == Q0; await q.fill('#hi', 'سبع قلوب ونص'); await q.click('#hb'); await q.wait_for_selector('.hop:not([disabled])', timeout=30000); await q.wait_for_timeout(300); await q.reload(wait_until='domcontentloaded')
        await q.wait_for_selector('.hop:not([disabled])'); await q.locator('.hop:not([disabled])').first.click(); await q.wait_for_selector('#nb', timeout=60000); assert not er, er; print('✓ تحديث وسط habka'); await c.close()
        c = await b.new_context(viewport={'width': 390, 'height': 844}); q = await c.new_page(); er = []; q.on('pageerror', lambda e: er.append(str(e)[:200])); await q.add_init_script(SEEN); await q.goto('http://127.0.0.1:8123/lamma/?g=barra', wait_until='domcontentloaded'); await q.wait_for_timeout(1200); await q.click('#soloB'); await q.click('#go')
        async def rl(): await q.reload(wait_until='domcontentloaded'); await q.wait_for_timeout(1500)
        for j in range(3):
            await q.wait_for_selector('#ok:has-text("أنا")'); await q.click('#ok')
            if j == 1: await rl(); await q.click('#ok:has-text("أنا")')  # التحديث يرجع لشاشة التمرير، لا للبطاقة
            await q.wait_for_selector('#hold'); await q.wait_for_timeout(500); x = await q.locator('#hold').bounding_box(); await q.mouse.move(x['x'] + 90, x['y'] + 150); await q.mouse.down(); await q.wait_for_timeout(420); await q.mouse.up(); await q.click('#ok:not([disabled])')
        await q.click('#nx'); await q.wait_for_timeout(500); await rl(); assert await q.locator('.dots .d').count() == 1; await q.click('#nx'); await q.wait_for_timeout(500); await q.click('#nx'); await q.wait_for_timeout(500); await q.click('#v')
        for j in range(3): await q.wait_for_selector('#ok:has-text("أنا")'); await q.wait_for_timeout(300); await q.click('#ok'); await q.wait_for_selector('.votes .opt'); await q.locator('.votes .opt').first.click(); await q.click('#ok:not([disabled])')
        await q.wait_for_selector('#nx:visible', timeout=20000); await q.click('#nx'); await q.wait_for_timeout(600)
        if await q.locator('#st').count(): await q.click('#st'); await q.locator('#six .opt').first.click()
        await q.wait_for_selector('.word'); await q.wait_for_timeout(500); t = await q.evaluate('JSON.stringify(LammaSolo.S.tot)'); await rl(); assert await q.evaluate('JSON.stringify(LammaSolo.S.tot)') == t, 'النقاط انحسبت مرتين'; assert not er, er; print('✓ الجوال الواحد: التحديث يرجّع لنفس المكان بلا كشف ولا نقاط مكررة'); await b.close()
asyncio.run(main())
