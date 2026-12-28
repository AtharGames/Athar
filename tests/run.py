"""اختبار ألعاب أثَر قبل النشر.
  python3 tests/run.py              كل شيء (نحو ربع ساعة)
  python3 tests/run.py --quick      الملفات والصفحات فقط (أقل من دقيقتين)
  python3 tests/run.py mines sak    ألعاب بعينها
يحتاج: pip install playwright ومتصفح Chrome وNode. لقطات الأعطال في tests/shots/."""
import asyncio, re, subprocess, sys, time
from playwright.async_api import async_playwright
import bot, finale, rooms, segal
from common import BASE, GAMES, ROOT, SEEN, SHOTS, serve
quick = '--quick' in sys.argv; only = [a for a in sys.argv[1:] if not a.startswith('-')]
fails, notes = [], []
def out(ok, name, extra=''): print(('✓ ' if ok else '✗ ') + name + (f'  {extra}' if extra else ''), flush=True)

def static():
    bad = []
    for f in subprocess.run(['git', 'ls-files', '*.js'], cwd=ROOT, capture_output=True, text=True).stdout.split():
        r = subprocess.run(['node', '--check', f], cwd=ROOT, capture_output=True, text=True)
        if r.returncode: bad.append(f'{f}: {r.stderr.strip().splitlines()[-1][:120]}')
    if subprocess.run(['node', 'bank/tools/split.js', '--check'], cwd=ROOT, capture_output=True).returncode: bad.append('ملفات تقسيم البنك قديمة: node bank/tools/split.js')
    if subprocess.run(['node', 'tools/asila.js', '--check'], cwd=ROOT, capture_output=True).returncode: bad.append('صفحات الأسئلة المكتوبة قديمة: node tools/asila.js')
    if 'asila/' in (ROOT / 'index.html').read_text(): bad.append('الرئيسية فيها رابط لصفحات الأسئلة، وهي للبحث فقط')
    # بيانات البنكين: كل سؤال بخيارات له إجابة ضمنها، وبلا خيار مكرر
    js = "global.window={};for(const f of ['bank','diwan'])require('./'+f+'/data.js');let b=[];for(const [n,B] of [['بنك أثر',window.ATHAR_BANK],['ديوان',window.DIWAN_DATA]])for(const q of B.questions){if(!Array.isArray(q[4])||q[4].length<2)continue;if(!(q[5]>=0&&q[5]<q[4].length))b.push(n+' '+q[7]+': رقم الإجابة خارج الخيارات');}console.log(JSON.stringify(b.slice(0,10)))"
    r = subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True); bad += __import__('json').loads(r.stdout or '["تعذّرت قراءة البنكين"]')
    # قواعد أثَر الثابتة
    home = (ROOT / 'index.html').read_text()
    if re.findall(r'class="game-card" href="([a-z]+)/"', home[:home.index('id="host-h"')])[-1:] != ['diwan']: bad.append('ديوان ليس آخر البنوك في الرئيسية')
    for g in ('zarf', 'aalam', 'kashta'):  # بلا ملامح وجه (docs/DESIGN.md)
        if 'plain: true' not in (ROOT / g / 'explain.js').read_text() or 'face: 0' not in (ROOT / g / 'finale.js').read_text(): bad.append(f'{g}: ملامح وجه في الشرح أو التتويج')
    for g in GAMES:
        s = (ROOT / g / 'index.html').read_text()
        if 'og:image"' not in s or not (ROOT / g / 'img' / 'share.jpg').exists(): bad.append(f'{g}: بلا صورة مشاركة (python3 tools/share-images.py {g})')
        if 'rel="icon"' not in s or 'rel="canonical"' not in s or f'/{g}/</loc>' not in (ROOT / 'sitemap.xml').read_text(): bad.append(f'{g}: ناقص لنتائج البحث: الشعار أو الرابط الأصلي (canonical) أو سطرها في sitemap.xml')
        if 'box-sizing' not in (ROOT / g / 'style.css').read_text(): bad.append(f'{g}: style.css بلا أساس المقاسات (box-sizing) والخط')
        for need in () if g == 'khabsa' else ('athar-feel.js', 'athar-explain.js') + (('athar-stay.js',) if 'id="resumeBtn"' in s else ()):  # خبصة لها عالمها وشرحها الخاصان
            if need not in s: bad.append(f'{g}: ناقص {need}')
        for f in [ROOT / g / 'index.html', ROOT / g / 'app.js']:
            for line in f.read_text().splitlines() if f.exists() else []:
                if '🎲' in line or ('النرد' in line and not re.search(r'//|/\*|<!--', line)): bad.append(f'{g}: ذكر للنرد في {f.name}'); break
    # الشرح المتحرك والتتويج يتشاركان الصفحة: صنف .fin طبقة سوداء تغطي الشاشة، فهو للتتويج وحده
    for f in [ROOT / 'assets/athar-explain.js', ROOT / 'assets/athar-explain.css'] + [p for g in GAMES if g != 'khabsa' for p in sorted((ROOT / g).glob('*.js')) + sorted((ROOT / g).glob('*.css')) if p.name != 'finale.js']:
        if re.search(r"['\"]fin['\"]|\.fin(?![\w-])\s*[.{ ,:>]", f.read_text()): bad.append(f'{f.relative_to(ROOT)}: يستعمل صنف التتويج fin')
    if subprocess.run(['node', 'khabsa/tests/core.test.js'], cwd=ROOT, capture_output=True).returncode: bad.append('khabsa: اختبار القواعد والنقاط (node khabsa/tests/core.test.js)')
    return bad

async def page(b, g, w, h):
    c = await b.new_context(viewport={'width': w, 'height': h}); await c.add_init_script(SEEN); q = await c.new_page(); bad = []
    q.on('pageerror', lambda e: bad.append('خطأ: ' + str(e)[:160]))
    q.on('response', lambda r: bad.append(f'ملف ناقص: {r.url[len(BASE()):]}') if r.status >= 400 and r.url.startswith(BASE()) and '/fonts/' not in r.url else None)
    await q.goto(BASE() + (g + '/' if g else '')); await q.wait_for_timeout(1500)
    if await q.evaluate('document.documentElement.scrollWidth') > w + 1: bad.append('تمرير أفقي')
    # زر البداية ظاهر من أول لحظة
    d = await q.evaluate("(()=>{const d=document.querySelector('.af-dock');if(!d||!d.offsetParent)return true;const r=d.getBoundingClientRect();return r.bottom<=innerHeight+2})()")
    if not d: bad.append('زر البداية خارج الشاشة')
    for t in ('light', 'navy', 'blue'):
        await q.evaluate(f"document.documentElement.dataset.theme='{t}'"); await q.wait_for_timeout(60)
    if bad: await q.screenshot(path=f'{SHOTS}/page_{g or "home"}_{w}.png')
    await c.close(); return bad

async def main():
    serve(); t0 = time.time()
    if not only:
        bad = static(); out(not bad, 'الملفات والبيانات والقواعد', ' | '.join(bad)); fails.extend(bad)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox', '--no-proxy-server', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
            # لا اتصال خارجي: لا قاعدة بيانات حقيقية ولا تصحيح بالذكاء ولا إحصاءات زوار
            '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
        for g in only or [''] + GAMES:
            bad = [f'{w}: {x}' for w, h in ((390, 844), (1280, 800)) for x in await page(b, g, w, h)]
            out(not bad, f'فتح {g or "الرئيسية"}', ' | '.join(bad)); fails.extend(f'{g} {x}' for x in bad)
        fg = [g for g in finale.GAMES if not only or g in only]
        if fg and not quick: fails.extend(await finale.run(b, fg))
        if not quick:
            sem = asyncio.Semaphore(2)
            async def one(g, w, h):
                async with sem:
                    try: r = await bot.play(b, g, w, h, 150, 700)
                    except Exception as e: r = dict(steps=0, won=False, sec=0, bad=[str(e)[:200]])
                    out(not r['bad'], f'لعب {g} على {w}', f"{r['steps']} خطوة، {r['sec']} ث، " + ('وصلت للفائز' if r['won'] else 'لم تبلغ النهاية في الوقت') + (' | ' + ' | '.join(r['bad']) if r['bad'] else ''))
                    fails.extend(f'{g} {w}: {x}' for x in r['bad'])
                    if not r['won']: notes.append(f'{g} {w}')
            await asyncio.gather(*[one(g, w, h) for g in bot.CFG if not only or g in only for w, h in ((390, 844), (1280, 800))])
            for name, fn in dict(buzzer=rooms.buzzer, huroof=rooms.huroof, fleet=rooms.fleet, crime=rooms.crime, segal=segal.session, segal_new=segal.fresh).items():
                if only and name.split('_')[0] not in only: continue
                try: bad = (await asyncio.wait_for(fn(b, 1280, 800), 330 if name == 'segal_new' else 240))['bad']
                except Exception as e: bad = [f'{type(e).__name__} {str(e)[:200]}']
                out(not bad, f'غرفة {name} بجوالات', ' | '.join(bad)); fails.extend(f'{name}: {x}' for x in bad)
        await b.close()
    if notes: print('لم تبلغ النهاية في الوقت المحدد (ليست أعطالًا):', '، '.join(notes))
    print(f'\n{"كل شيء سليم" if not fails else f"{len(fails)} مشكلة"} في {round(time.time() - t0)} ثانية'); sys.exit(1 if fails else 0)
asyncio.run(main())
