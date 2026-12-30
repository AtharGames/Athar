"""فتح الرسم حين يتعثر الجوال: رفض مؤقت، ورفض دائم مع زر الإعادة، وانقطاع وسط الجولة، وتعذّر تنزيل المكتبة. لعب فردي بلا محاكٍ.
   KH_PORT=8124 python3 khabsa/tests/rasm.py [ألعاب]"""
import asyncio,os,sys
from playwright.async_api import async_playwright
U=f"http://127.0.0.1:{os.environ.get('KH_PORT','8124')}/khabsa/index.html?only="; bad=[]
INIT="window.__no=0;HTMLCanvasElement.prototype.getContext=(g=>function(t,...a){if(/webgl/.test(t)&&Date.now()<window.__no)return null;const c=g.call(this,t,...a);if(/webgl/.test(t)&&c&&this.classList!==undefined)window.__gl=c;return c})(HTMLCanvasElement.prototype.getContext)"
def ok(v,n): print('نجح ' if v else 'فشل ',n,flush=True); v or bad.append(n)
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--no-proxy-server','--mute-audio','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
        async def go(g,no=0,abort=0):
            c=await b.new_context(viewport={'width':390,'height':780},has_touch=True); p=await c.new_page(); await p.add_init_script(INIT); n={'k':abort}
            async def lib(r):
                if n['k']>0: n['k']-=1; await r.abort()
                else: await r.continue_()
            await p.route('**/lib/three.js*',lib); await p.goto(U+g); await p.wait_for_function('window.Core&&Core.list.wagha',polling=200); await p.wait_for_timeout(600); await p.evaluate("document.querySelector('#solo').click()"); await p.wait_for_timeout(500)
            if await p.locator('#nm').count(): await p.fill('#nm','تجربة'); await p.evaluate("document.querySelector('#ok').click()")
            await p.wait_for_function("!!document.querySelector('#sk')",timeout=30000,polling=200); await p.wait_for_timeout(1500 if not abort else 200); await p.evaluate("(no)=>{window.__no=Date.now()+no;document.querySelector('#sk').click()}",no); await p.wait_for_timeout(300); return p
        see="()=>{const f=document.querySelector('#fld');return !!(f&&f.querySelector('canvas.gl'))||!!document.querySelector('canvas.gl')}"; BAR="!!document.querySelector('.oops')"
        for g in (sys.argv[1:] or ['train','half','carve','habsha']):
            p=await go(g,1500); await p.wait_for_timeout(5500); ok(await p.evaluate(see) and not await p.evaluate(BAR),f'{g}: رفض مؤقت ثانية ونصف، ثم فتح وحده'); await p.context.close()
            p=await go(g,60000); await p.wait_for_timeout(7000); ok(await p.evaluate(BAR),f'{g}: رفض دائم، ظهر زر الإعادة'); await p.screenshot(path=f'/tmp/kt/oops_{g}.png')
            if await p.evaluate(BAR): await p.click('.oops button'); await p.wait_for_timeout(5500); ok(await p.evaluate("document.body.dataset.t")=='play' and await p.evaluate(see),f'{g}: الزر رجّعه لنفس الجولة والرسم فتح')
            await p.context.close()
        p=await go('train'); await p.wait_for_timeout(3000); x=await p.evaluate("()=>{const c=document.querySelector('canvas.gl').getContext('webgl2');window.__x=c.getExtension('WEBGL_lose_context');__x.loseContext();setTimeout(()=>__x.restoreContext(),1200)}"); await p.wait_for_timeout(6500); ok(not await p.evaluate(BAR) and not await p.evaluate("document.querySelector('canvas.gl').getContext('webgl2').isContextLost()"),'انقطع الرسم ورجع: الجولة تكمل'); await p.screenshot(path='/tmp/kt/oops_back.png'); await p.context.close()
        p=await go('train'); await p.wait_for_timeout(3000); await p.evaluate("()=>{document.querySelector('canvas.gl').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()}"); await p.wait_for_timeout(5500); ok(await p.evaluate(BAR),'انقطع ولم يرجع: ظهر الزر'); await p.context.close()
        p=await go('train',0,2); await p.wait_for_timeout(8000); ok(await p.evaluate(see) and not await p.evaluate(BAR),'تعذّر تنزيل المكتبة مرتين ثم نزلت'); await p.context.close(); await b.close()
    print('فشل' if bad else 'نجح الكل',bad); sys.exit(1 if bad else 0)
asyncio.run(main())
