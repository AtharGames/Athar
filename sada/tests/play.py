"""اختبار «صدى» في المتصفح: python3 sada/tests/play.py [عرض]
يلعب الوضع البسيط على 390 و1280 و1920: السرقة، التمرير، التعادل، التراجع، تحديث الصفحة، المواجهة، الصوت النادر، المؤقت،
وأن الإجابات المخفية لا تظهر في الصفحة، وأن الحركة لا توقف المقدّم. اللقطات في tests/shots/sada_*.png"""
import pathlib, re, sys, time
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'tests'))
from common import BASE, SHOTS, serve
from playwright.sync_api import sync_playwright
FIX = (pathlib.Path(__file__).resolve().parent / 'demo.js').read_text() + '\nwindow.SADA_BANK=window.SADA_DEMO;'  # بنك ثابت حتى تُفحص النقاط بالأرقام
serve(); FAIL = []; N = [0]
QS = ['d-days', 'd-summer', 'd-bored', 'd-cut', 'd-tense']
AR = '٠١٢٣٤٥٦٧٨٩'; ar = lambda n: ''.join(AR[int(c)] for c in str(n))
def ok(c, name, extra=''):
    N[0] += 1
    if not c: FAIL.append(f'{W} {name} {extra}'); print('✗', W, name, extra, flush=True)
class Game:
    def __init__(s, b, w, h, real=False, **k):
        s.c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 900, **k); s.c.add_init_script("localStorage.setItem('athar-xp-sada','1')"); s.c.add_init_script(path=str(pathlib.Path(__file__).resolve().parents[1] / 'match.js')); real or s.c.route('**/sada/answers.js', lambda r: r.fulfill(content_type='text/javascript', body=FIX)); s.q = s.c.new_page(); s.err = []
        s.q.on('pageerror', lambda e: s.err.append(str(e)[:200])); s.q.on('console', lambda m: s.err.append(m.text[:200]) if m.type == 'error' and 'ERR_' not in m.text and '404' not in m.text else None)
        s.q.on('response', lambda r: s.err.append(f'ناقص {r.url}') if r.status >= 400 and r.url.startswith(BASE()) and '/fonts/thm' not in r.url else None)
        s.q.goto(BASE() + 'sada/'); s.q.wait_for_timeout(500)
    def start(s, rare=False, **st):
        if rare: s.q.click('#rareBtn')
        s.q.click('#startBtn'); s.q.wait_for_selector('#screen-game.active'); s.put(qs=QS, **st)
    def put(s, **o):
        s.q.evaluate("(o)=>{const g=JSON.parse(localStorage['athar-sada-game']);Object.assign(g.s,o);g.h=[];localStorage['athar-sada-game']=JSON.stringify(g)}", o); s.q.reload(); s.q.wait_for_timeout(450)
    @property
    def s(s): return s.q.evaluate('__sada.s')
    def L(s): return s.q.evaluate("SadaCore.board(SADA_BANK.find(x=>x.id===__sada.s.qs[__sada.s.round]),__sada.s.round)")
    def idle(s): s.q.wait_for_function('!__sada.live', timeout=9000)
    def do(s, a): s.q.click(f'[data-a="{a}"]')
    def buzz(s, t): s.q.locator(f'[data-buzz="{t}"]').click()
    def slab(s, i): s.q.click(f'.slab[data-i="{i}"]', force=True)
    def say(s, x, wait=True):
        """المقدّم: الجواب الموجود في ملفه يضغط لوحه، وغيره «غلط»"""
        r = s.q.evaluate("([x,L])=>SadaMatch.match(x,L)", [x, s.L()]); s.slab(r['rank']) if r['kind'] == 'hit' else s.do('miss')
        if wait: s.idle()
    def shot(s, n): s.q.screenshot(path=f'{SHOTS}/sada_{n}_{W}.png')
    def leak(s, where):
        """الجواب المخفي لا يوجد في الصفحة: لا نصًا ولا خاصية"""
        st = s.s
        if st['phase'] in ('over', 'end'): return
        html = s.q.evaluate("document.body.outerHTML.replace(/<script[\\s\\S]*?<\\/script>/g,'')"); bad = [a['t'] for i, a in enumerate(s.L()) if i not in st['open'] and a['t'] in html]
        ok(not bad, f'تسرّب إجابة مخفية ({where})', bad)
    def end(s, name): ok(not s.err, f'أخطاء برمجية في {name}', s.err[:3]); s.c.close()

def rules(b, w, h):
    g = Game(b, w, h); g.start(); g.leak('قبل السؤال'); g.do('show'); g.leak('المواجهة'); g.shot('face')
    ok(g.q.inner_text('#q') == 'اذكر يومًا من أيام الأسبوع', 'السؤال')
    ok(not re.search('سألنا|تجريب|استبيان', g.q.inner_text('body')), 'بلا وسم، ولا يُدّعى عدد لم يُسأل')
    g.slab(3); ok(not g.s['open'], 'اللوح لا ينكشف قبل الجرس'); ok('سؤال ١' in g.q.inner_text('#asked') and g.q.locator('input').count() - g.q.locator('#screen-setup input').count() == 0, 'رقم السؤال ظاهر، ولا خانة كتابة')
    # المواجهة: الأسرع لم يقل الأول، والخصم قال أعلى منه
    g.buzz(1); ok(g.s['phase'] == 'faceA' and ar(10) == g.q.inner_text('#tmrN'), 'عشر ثوانٍ للاعب'); g.say('السبت'); ok(g.s['phase'] == 'faceB', 'فرصة الخصم'); g.say('الجمعه'); ok(g.s['face']['win'] == 0, 'صاحب الأعلى يختار'); g.leak('الاختيار')
    # التمرير
    g.do('pass'); s = g.s; ok(s['control'] == 1 and s['phase'] == 'play', 'التمرير ينقل اللعب'); ok('on' in g.q.get_attribute('#team1', 'class').split(), 'بطاقة الفريق الممرَّر له مضيئة')
    # مكرر لا يُحسب
    g.say('الجمعة'); ok(g.s['strikes'] == 0 and g.s['turn'] == s['turn'], 'المكشوف لا يُحسب خطأ')
    # ثلاثة أخطاء ثم سرقة ناجحة
    g.say('رمضان'); ok(g.q.locator('#team1 .stones i.x').count() == 1, 'حجر واحد بعد خطأ'); g.do('miss'); g.idle(); g.leak('خطآن'); g.shot('strikes'); g.say('شعبان')
    ok(g.s['phase'] == 'steal' and g.q.inner_text('#tmrN') in (ar(15), ar(14)), 'السرقة بخمس عشرة ثانية', g.q.inner_text('#tmrN')); g.leak('السرقة'); g.shot('steal')
    g.say('الخميس'); s = g.s; ok(s['scores'] == [17 + 19 + 22, 0], 'السرقة تأخذ نقاط الجولة', s['scores']); ok(g.q.locator('.slab.up').count() == 7, 'الباقي ينكشف كله')
    g.shot('stolen'); before = g.s
    # التراجع: خطوة، ثم إعادة بسرقة خاطئة
    g.q.click('#undoBtn'); ok(g.s['phase'] == 'steal' and g.s['scores'] == [0, 0] and g.q.locator('.slab.up').count() == 2, 'التراجع يرجع السرقة'); g.leak('بعد التراجع')
    g.say('القعدة'); ok(g.s['scores'] == [0, 36] and g.s['won']['how'] == 'kept', 'سرقة خاطئة تُبقي النقاط', g.s['scores'])
    # تحديث الصفحة في كل مرحلة لا يُخرج ولا يغيّر الحالة
    def same(where):
        a = g.s; g.q.reload(); g.q.wait_for_timeout(500); ok(g.q.evaluate("document.querySelector('.screen.active').id") in ('screen-game', 'screen-victory') and g.s == a, f'التحديث يحفظ ({where})'); g.leak('بعد التحديث ' + where)
    same('نهاية الجولة'); g.do('next'); same('جولة جديدة'); g.do('show'); same('المواجهة'); g.buzz(0); same('جواب المواجهة'); g.say('الإجازة'); same('الاختيار'); g.do('play'); same('اللعب'); g.say('كلام'); same('بعد حجر')
    g.q.click('#undoBtn'); ok(g.s['strikes'] == 0, 'التراجع يعمل بعد التحديث')
    # خطأ الاثنين في المواجهة
    g.put(phase='face', round=0, open=[], by={}, bank=0, face=None, control=None, strikes=0, turn=[0, 0]); g.buzz(0); g.do('miss'); g.idle(); g.do('miss'); g.idle(); ok(g.s['phase'] == 'face' and g.s['turn'] == [1, 1], 'خطأ الاثنين يطلع لاعبين غيرهما'); g.end('القواعد')

def tie(b, w, h):
    g = Game(b, w, h); g.start(round=3, phase='play', control=0, scores=[0, 180], open=[0, 1], by={'0': 0, '1': 0}, bank=60, face=dict(first=0, a=0, b=None, win=0), strikes=2)
    ok('ثلاثية' in g.q.inner_text('#rnd') and '×٣' in g.q.inner_text('#bank'), 'الجولة الرابعة ثلاثية'); ok(g.q.locator('.slab').count() == 4, 'أربع إجابات في الرابعة')
    g.do('miss'); g.idle(); g.do('miss'); g.idle(); ok(g.s['scores'] == [180, 180], 'تعادل بعد الثلاثية', g.s['scores']); ok('الحسم' in g.q.inner_text('[data-a="next"]'), 'زر سؤال الحسم')
    g.do('next'); ok(g.s['round'] == 4 and g.q.inner_text('#rnd') == 'سؤال الحسم', 'سؤال حسم واحد'); g.shot('tie'); g.do('show'); g.buzz(1); g.say('مطار'); ok(g.s['phase'] == 'faceB', 'فرصة الخصم في الحسم'); g.say('مستشفا'); ok(g.s['winner'] == 0 and g.s['scores'] == [180, 180], 'الأعلى يحسم بلا نقاط')
    g.do('next'); g.q.wait_for_selector('#screen-victory.active'); g.q.wait_for_timeout(700); ok(g.q.inner_text('#vName') == 'النماء', 'الفائز بالحسم'); g.shot('win')
    g.q.reload(); g.q.wait_for_timeout(500); ok(g.q.inner_text('#vName') == 'النماء', 'التحديث يُبقي شاشة الفائز'); g.q.click('#vUndo'); ok(g.s['phase'] == 'over' and g.q.is_visible('#screen-game'), 'التراجع من شاشة الفائز'); g.end('التعادل')

def flow(b, w, h):
    # الحركة لا توقف المقدّم: ثلاث إجابات متتالية بلا انتظار
    g = Game(b, w, h); g.start(rare=True, phase='play', control=0, open=[0], by={'0': 0}, bank=22, face=dict(first=0, a=0, b=None, win=0)); t = time.time()
    g.slab(1); g.slab(1); g.do('miss'); g.do('miss'); g.slab(2)
    ok(time.time() - t < 1.6 and sorted(g.s['open']) == [0, 1, 2] and g.s['strikes'] == 1, 'لمسات متتالية أثناء الحركة، واللمستان على لوح واحدة', (round(time.time() - t, 2), g.s['open'])); g.idle(); ok(g.q.locator('.slab.up').count() == 3, 'الشاشة تطابق الحالة بعد التخطي')
    # التشويق أقل من ثانية ونصف
    ms = g.q.evaluate("""()=>new Promise(r=>{const e=document.querySelector('.slab[data-i="3"]'),t=performance.now();new MutationObserver(()=>{if(e.classList.contains('up'))r(performance.now()-t)}).observe(e,{attributes:true});e.click()})"""); ok(ms < 1500, 'التشويق أقل من ١٫٥ ث', ms); g.idle()
    # الصوت النادر
    ok(g.s['strikes'] == 1, 'حجر قبل الصوت النادر'); g.say('الاثنين'); ok(g.s['strikes'] == 0 and g.q.locator('#team0 .stones i.x').count() == 0, 'الصوت النادر يمحو حجرًا')
    # لوحة المفاتيح: رقم اللوح، و٠ للغلط
    g.q.keyboard.press('6'); g.idle(); ok(5 in g.s['open'], 'الرقم من لوحة المفاتيح يكشف لوحه'); g.q.keyboard.press('0'); g.idle(); ok(g.s['strikes'] == 1, 'الصفر غلط'); g.q.keyboard.press('9'); ok(g.s['strikes'] == 1, 'رقم بلا لوح لا يفعل شيئًا'); g.q.click('#undoBtn')
    # تعديل النقاط ثم التراجع عنه
    g.q.click('#adjBtn'); g.q.click('[data-d="0,10"]'); g.q.click('[data-d="1,1"]'); g.shot('adjust'); g.q.click('[data-m="0"]'); g.q.wait_for_timeout(80); ok(g.s['scores'] == [10, 1] and g.q.inner_text('#team0 .t-score') == ar(10), 'تعديل النقاط'); g.q.click('#undoBtn'); ok(g.s['scores'] == [0, 0], 'التراجع عن التعديل')
    # الكتم
    g.q.click('#soundBtn'); n = g.q.evaluate('SadaSound.log.length'); g.do('miss'); g.idle(); ok(g.q.evaluate('SadaSound.log.length') == n and not g.q.evaluate('SadaSound.windOn'), 'الكتم يسكّت كل شيء'); g.q.click('#soundBtn'); g.do('miss'); g.idle(); ok(g.q.evaluate('SadaSound.log.slice(-3).join()') == 'call,fade,stone', 'أصوات الخطأ', g.q.evaluate('SadaSound.log.slice(-3).join()'))
    # خروج وعودة
    g.q.click('#homeBtn'); g.q.click('[data-m="0"]'); g.q.wait_for_timeout(300); a = g.s; ok(g.q.is_visible('#resumeBtn'), 'زر المتابعة'); g.q.click('#resumeBtn'); g.q.wait_for_timeout(300); ok(g.s == a, 'المتابعة ترجع لنفس المكان'); g.end('السير')
    # غيّر السؤال قبل الكشف
    g = Game(b, w, h); g.start(round=1, spare=['d-car']); g.do('show'); g.q.click('#swapBtn'); ok(g.s['qs'][1] == 'd-car' and g.s['phase'] == 'ready', 'غيّر السؤال'); g.end('تغيير السؤال')

def timer(b, w, h):
    g = Game(b, w, h); g.start(phase='play', control=0, open=[0], by={'0': 0}, bank=22, face=dict(first=0, a=0, b=None, win=0))
    g.q.click('#tmr'); n = g.q.inner_text('#tmrN'); g.q.wait_for_timeout(1300); ok(g.q.inner_text('#tmrN') == n, 'لمسة توقف الوقت'); g.q.click('#tmr'); g.q.wait_for_timeout(10400)
    ok('zero' in g.q.get_attribute('#tmr', 'class') and g.s['strikes'] == 0 and 'pulse' in g.q.get_attribute('[data-a="miss"]', 'class'), 'انتهاء الوقت ينبّه ولا يحكم'); g.end('المؤقت')

def looks(b, w, h):
    # كل الأسئلة مكشوفة: لا كلمة مكسورة ولا نص خارج لوحه، ولا تمرير أفقي، ولا أزرار صغيرة
    g = Game(b, w, h); g.q.evaluate("localStorage['athar-sada-cfg']=JSON.stringify({teams:[{name:'فريق الأبطال الأشاوس',color:0,n:6,players:['عبدالرحمن محمد']},{name:'الإخاء',color:1,n:6,players:[]}],rare:false})"); g.q.reload(); g.q.wait_for_timeout(300); g.start(phase='play', control=0, strikes=2, scores=[358, 240], face=dict(first=0, a=0, b=None, win=0))
    for r, i in ((0, 'd-days'), (1, 'd-summer'), (1, 'd-car'), (2, 'd-bored'), (2, 'd-tense'), (2, 'd-ice'), (3, 'd-phone'), (3, 'd-cut')):
        n = [7, 6, 5, 4][r]; g.put(round=r, qs=[i] * 5, open=list(range(n - 1)), by={str(k): k % 2 for k in range(n - 1)}, bank=93); g.q.wait_for_timeout(250)
        bad = g.q.evaluate("[...document.querySelectorAll('.txt span')].filter(e=>e.scrollWidth>e.clientWidth+1||e.offsetHeight>e.parentElement.clientHeight).map(e=>e.textContent)"); ok(not bad, f'نص خارج اللوح {i}', bad)
        fs = g.q.evaluate("Math.min(...[...document.querySelectorAll('.txt span')].map(e=>parseFloat(getComputedStyle(e).fontSize)))"); ok(fs >= 14, f'خط الجواب صغير {i}', fs)
    g.shot('full'); ok(g.q.evaluate('document.documentElement.scrollWidth') <= w, 'تمرير أفقي')
    small = g.q.evaluate("[...document.querySelectorAll('#dock button,.icon-btn')].filter(e=>e.offsetParent&&(e.offsetHeight<44||e.offsetWidth<40)).map(e=>e.id+e.textContent+e.offsetWidth+'x'+e.offsetHeight)"); ok(not small, 'أزرار أصغر من ٤٤', small); t = g.q.evaluate("Math.min(...[...document.querySelectorAll('.slab')].map(e=>e.offsetHeight))"); ok(t >= 36, 'لوح أصغر من الإصبع', t)
    cover = g.q.evaluate("(()=>{const d=document.querySelector('#dock').getBoundingClientRect();return [...document.querySelectorAll('.t-score,.slab')].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>d.top+2&&r.left<d.right&&r.right>d.left}).length})()"); ok(not cover, 'لوحة التحكم تغطي اللعب', cover)
    ok(g.q.evaluate("document.querySelector('#dock').getBoundingClientRect().bottom<=innerHeight+1"), 'لوحة التحكم داخل الشاشة'); g.end('الشكل')
    g = Game(b, w, h, reduced_motion='reduce'); g.start(phase='play', control=0, open=[0], by={'0': 0}, bank=22, face=dict(first=0, a=0, b=None, win=0)); g.say('الجمعة'); ok(g.q.locator('.slab.up').count() == 2, 'تقليل الحركة: يعمل فورًا'); g.end('تقليل الحركة')

def host(b, w, h):
    # ملف المقدّم: كل رقم يفتح سؤاله، وترتيب أجوبته هو ترتيب الألواح
    c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 900); q = c.new_page(); err = []; q.on('pageerror', lambda e: err.append(str(e))); q.goto(BASE() + 'sada/host/'); n = q.locator('.grid a').count(); ok(n == q.evaluate('SADA_BANK.length'), 'رقم لكل سؤال', n); q.screenshot(path=f'{SHOTS}/sada_host0_{w}.png')
    q.locator('.grid a').nth(9).click(); q.wait_for_timeout(80); ok(q.inner_text('.n') == ar(10) and q.inner_text('h2') == q.evaluate('SADA_BANK[9].q'), 'الضغط على ١٠ يفتح السؤال ١٠'); q.wait_for_timeout(300); q.screenshot(path=f'{SHOTS}/sada_host_{w}.png')
    q.click('nav a:last-child'); q.wait_for_timeout(80); ok(q.inner_text('.n') == ar(11), 'التالي'); q.go_back(); q.wait_for_timeout(80); ok(q.inner_text('.n') == ar(10), 'زر الرجوع'); q.click('.home'); q.wait_for_timeout(80); ok(q.locator('.grid').count() == 1, 'كل الأرقام')
    q.fill('#find', '٤٦'); q.keyboard.press('Enter'); q.wait_for_timeout(80); ok(q.inner_text('.n') == ar(46), 'كتابة الرقم'); q.click('.home'); q.wait_for_timeout(80); q.fill('#find', 'الكشته'); ok(q.locator('.list a').count() >= 3, 'البحث بكلمة')
    q.add_script_tag(url='../core.js'); bad = []
    for i in range(1, n + 1):
        q.evaluate('(i)=>{location.hash=i}', i); q.wait_for_function('(i)=>document.querySelector(".n")&&document.querySelector(".n").textContent===i', arg=ar(i))
        if q.evaluate("(i)=>[...document.querySelectorAll('li:not(.cut):not(.off) b')].map(e=>e.textContent).join('|')!==SadaCore.board(SADA_BANK[i-1],0).map(a=>a.t).join('|')||document.documentElement.scrollWidth>innerWidth", i): bad.append(i)
    ok(not bad, 'ترتيب الملف هو ترتيب الألواح', bad); ok(not err, 'ملف المقدّم بلا أخطاء', err); c.close()

def bank(b, w, h):
    # البنك الفعلي: كل سؤال بكل جولاته، نصه داخل لوحه ومقروء، ثم لعبتان متتاليتان بلا سؤال مكرر
    g = Game(b, w, h, real=True); ok(not re.search('سألنا|تجريب|استبيان|تقدير', g.q.inner_text('body')), 'البداية بلا وسم'); g.q.click('#startBtn'); g.q.wait_for_selector('#screen-game.active')
    a = g.q.request.get(BASE() + 'sada/host.pdf'); ok(a.ok and a.body()[:4] == b'%PDF', 'ملف المقدّم موجود'); first = g.s['qs']; g.do('show'); g.q.click('#homeBtn') if g.q.locator('#homeBtn').count() else None
    ok(g.q.evaluate("JSON.parse(localStorage['athar-sada-seen']||'[]')") == first[:1], 'السؤال الملعوب يُسجَّل'); g.q.reload(); g.q.wait_for_timeout(400)
    if not g.q.locator('#screen-game.active').count(): g.q.click('#resumeBtn')
    bad = []; small = []; ids = g.q.evaluate("SADA_BANK.map(x=>[x.id,x.answers.length])")
    for i, k in ids:
        for r in range(4):
            n = [7, 6, 5, 4][r]
            if k < n or (r in (1, 2) and k >= 7): continue
            g.q.evaluate("([i,r,n])=>{const g=JSON.parse(localStorage['athar-sada-game']);Object.assign(g.s,{phase:'play',control:0,strikes:0,round:r,qs:[i,i,i,i,i],open:[...Array(n).keys()].slice(0,n-1),by:{},bank:60,face:{first:0,a:0,b:null,win:0}});g.h=[];localStorage['athar-sada-game']=JSON.stringify(g)}", [i, r, n]); g.q.reload(); g.q.wait_for_selector('.slab.up'); g.q.wait_for_timeout(120)
            x = g.q.evaluate("[...document.querySelectorAll('.txt span')].map(e=>[e.textContent,e.scrollWidth>e.clientWidth+1||e.offsetHeight>e.parentElement.clientHeight,parseFloat(getComputedStyle(e).fontSize)])"); bad += [f'{i}/{r + 1} {t}' for t, o, f in x if o]; small += [f'{i}/{r + 1} {t} {f}' for t, o, f in x if f < 14]
            if g.q.evaluate("(()=>{const e=document.querySelector('#q');return e.scrollWidth>e.clientWidth+1})()"): bad.append(f'{i} السؤال')
    ok(not bad, 'نص خارج لوحه في البنك', bad[:12]); ok(not small, 'خط صغير في البنك', small[:12]); g.end('البنك')

with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--no-sandbox', '--mute-audio', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
    for W, H in ((390, 844), (390, 664), (1280, 800), (1920, 1080)):
        if len(sys.argv) > 1 and str(W) not in sys.argv[1:]: continue
        n = len(FAIL)
        for f in (rules, tie, flow, timer, looks) + ((host, bank) if (W, H) != (390, 664) else ()):
            try: f(b, W, H)
            except Exception as e: FAIL.append(f'{W} {f.__name__} {e}'); print('✗', W, f.__name__, str(e)[:600], flush=True)
        print('✓' if len(FAIL) == n else '✗', f'{W}×{H}', flush=True)
    b.close()
print(f'\n{N[0]} فحصًا،', 'كلها سليمة' if not FAIL else f'{len(FAIL)} مشكلة'); sys.exit(bool(FAIL))
