"""اختبار الاستبيان والمراجعة في المتصفح على محاكي القاعدة بقواعدها الفعلية: python3 sada/tests/survey.py
البيانات هنا مؤلفة للاختبار فقط وتبقى في المحاكي."""
import pathlib, sys, json, subprocess
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'tests')); sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import rules as R
from common import BASE, SHOTS, serve
from playwright.sync_api import sync_playwright
serve(); FAIL = []; N = [0]; EMU = f'fbemu=127.0.0.1:{R.PORT}'; W = ''
def ok(c, name, extra=''):
    N[0] += 1
    if not c: FAIL.append(f'{W} {name}')
    print('✓' if c else '✗', W, name, '' if c else extra, flush=True)
ORD = json.loads(subprocess.check_output(['node', '-e', 'global.window={};const m=require(process.argv[1]);console.log(JSON.stringify((window.SADA_Q||m).order))', str(pathlib.Path(__file__).resolve().parents[1] / 'questions.js')]))
Q1, Q2, QB = ORD[45], ORD[46], ORD[50:55]  # خارج العشرين المفتوحة، فلا يصلها المجيب العشوائي
own = lambda path: R.req('GET', path, None, None, True)[1]
def weigh(r):
    try: return r.sizes()['responseBodySize']
    except Exception: return 0
def page(b, w, h, path, **k):
    c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 900, **k); q = c.new_page(); q.err = []; q.urls = []; q.size = [0]
    q.on('pageerror', lambda e: q.err.append(str(e)[:200])); q.on('request', lambda r: q.urls.append(r.url)); q.on('requestfinished', lambda r: q.size.__setitem__(0, q.size[0] + (weigh(r) if r.url.startswith(BASE()) else 0)))
    q.goto(BASE() + path); q.wait_for_timeout(500); return q
on = lambda q: q.evaluate("document.querySelector('section.on').id")
def typ(q, t): q.fill('#t', t); q.click('#next')
def shot(q, n, **k): q.screenshot(path=f'{SHOTS}/sada_{n}_{W}.png', **k)
def survey(b, w, h):
    q = page(b, w, h, f'sada/survey/?{EMU}'); ok(on(q) == 's-intro', 'صفحة البداية'); shot(q, 'sv0')
    ok(not [u for u in q.urls if not u.startswith((BASE(), f'http://127.0.0.1:{R.PORT}'))], 'لا طلبات لأي جهة خارجية (لا إحصاءات)', q.urls); ok(q.size[0] < 160e3, 'الصفحة خفيفة', q.size[0])
    ok(q.locator('input').count() == 1 and 'اسم' not in (q.get_attribute('#t', 'placeholder') or ''), 'خانة واحدة: الجواب فقط'); before = own('sada/n') or {}
    q.click('#start'); ok(on(q) == 's-q' and '١ من ١٠' in q.inner_text('#count'), 'السؤال الأول'); shot(q, 'sv1'); seen = set()
    for bad, msg in (('ا', 'كلمة'), ('0551234567', 'جوال'), ('٠٥٥ ١٢٣ ٤٥٦٧', 'جوال'), ('www.x.com', 'روابط'), ('؟؟؟', 'بالحروف'), ('سسسسس', 'مفهوم')): typ(q, bad); ok(msg in q.inner_text('#err') and '١ من' in q.inner_text('#count'), f'يرفض «{bad}» برسالة', q.inner_text('#err'))
    for i in range(10):
        seen.add(q.inner_text('#q'))
        if i == 3: q.click('#skip')
        else: typ(q, f'جواب {"ابتثجحخدذر"[i]}{"ابتثجحخدذر"[i]}ا')
        if i == 1: q.wait_for_timeout(500); q.reload(); q.wait_for_timeout(600); ok('٣ من ١٠' in q.inner_text('#count') and q.locator('.hill .on').count() == 2, 'التحديث يرجع لنفس السؤال')
        if i == 4: q.context.set_offline(True)
        if i == 5: shot(q, 'sv2')
        if i == 7: q.context.set_offline(False)
    ok(len(seen) == 10, 'عشرة أسئلة مختلفة', len(seen)); q.wait_for_function("document.querySelector('#pend').textContent===''", timeout=15000); shot(q, 'sv3')
    after = own('sada/n') or {}; ok(on(q) == 's-done' and sum(after.values()) - sum(before.values()) == 9, 'تسع إجابات وصلت رغم انقطاع الشبكة والتخطي', (before, after)); ok('wa.me' in q.get_attribute('#wa', 'href') and '%2Fsada%2Fsurvey%2F' in q.get_attribute('#wa', 'href') and 'fbemu' not in q.get_attribute('#wa', 'href'), 'رابط المشاركة')
    u = q.evaluate("JSON.parse(localStorage['athar-sada-anon']).uid"); rec = [(k, v[u]) for k, v in own('sada/a').items() if u in v]; ok(all(set(v) == {'t', 's', 'at'} for _, v in rec), 'المحفوظ: الجواب والخانة والوقت فقط')
    q.reload(); q.wait_for_timeout(700); ok(on(q) == 's-done' and 'من قبل' in q.inner_text('#s-done'), 'من جاوب لا يعيد'); ok(sum(own('sada/n').values()) == sum(after.values()), 'العودة لا تكرر الإجابات')
    ok(q.evaluate('document.documentElement.scrollWidth') <= w, 'بلا تمرير أفقي'); ok(not q.err, 'بلا أخطاء برمجية', q.err); q.context.close()
def keyboard(b):
    q = page(b, 390, 430, f'sada/survey/?{EMU}'); q.click('#start'); q.wait_for_timeout(300); r = q.evaluate("['#q','#t','#next'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})"); ok(all(r), 'مع لوحة المفاتيح: السؤال والخانة والزر ظاهرة', r); shot(q, 'svk'); q.context.close()
def review(b, w, h, first):
    q = page(b, w, h, f'sada/review/?{EMU}&uid=stranger'); t = q.inner_text('#app'); ok('مقفلة عليك' in t and 'stranger' in t and 'شاركوا' not in t, 'غير المالك لا يرى شيئًا'); q.context.grant_permissions(['clipboard-read', 'clipboard-write']); q.click('#cp'); q.wait_for_timeout(200)
    cp = q.evaluate('navigator.clipboard.readText()'); ok("'stranger'" in cp and 'ADMIN_UID' not in cp and json.loads(cp), 'القواعد تُنسخ جاهزة بمعرّف صاحبها'); shot(q, 'rv_gate'); q.context.close()
    q = page(b, w, h, f'sada/review/?{EMU}'); q.wait_for_selector('.tiles'); shot(q, 'rv_home'); ok(q.locator('.qr').count() == 60, 'الستون سؤالًا'); ok('باقي' in q.inner_text('.qs'), 'ما دون الخمسين ينتظر')
    q.click(f'[data-q="{Q1}"]'); ok(('سألنا ٦٤ شخصًا' if first else 'سألنا ٦٠ شخصًا') in q.inner_text('.asked'), 'العدد الفعلي', q.inner_text('.asked')); shot(q, 'rv_q')
    if first:
        ok('مويه' in q.inner_text('.sug') and 'ماء' in q.inner_text('.sug') and 'موية ٧' in q.inner_text('.gr'), 'اقتراح: ماء ومويه، وموية مجموعة معها', q.inner_text('.sug')[:300]); c0 = q.locator('.gr').count()
        q.locator('[data-a="yes"]').first.click(); q.wait_for_timeout(200); ok(q.locator('.gr').count() == c0 - 1, 'الموافقة تجمعها'); q.locator('.sug .chip2').last.click(); q.locator('[data-a="yes"]').click(); ok('كلمتين على الأقل' in q.inner_text('#toast'), 'لا جمع بكلمة واحدة')
        q.locator('[data-a="no"]').click(); q.wait_for_timeout(200); ok(not q.locator('.sug').count(), 'الرفض يبقيهما مفصولين ولا يُسأل ثانية')
        g = q.locator('.gname', has_text='ماء').first; ok(any('ماء' in x and '٣٠' in x for x in q.locator('.gr').all_inner_texts()), 'ماء ومويه وموية: ٣٠ إجابة', q.locator('.gr').all_inner_texts()[:3])
        # فصل صيغة، ثم تراجع
        g.click(); q.locator('[data-split]').nth(1).click(); q.wait_for_timeout(200); ok(not any('ماء' in x and '٣٠' in x for x in q.locator('.gr').all_inner_texts()), 'فصل صيغة'); q.click('[data-a="undo"]'); q.wait_for_timeout(200); ok(any('ماء' in x and '٣٠' in x for x in q.locator('.gr').all_inner_texts()), 'التراجع')
        # حذف غير مناسب، وتغيير الاسم
        q.locator('.gr', has_text='كلام فاضي').locator('.pickb').click(); shot(q, 'rv_sel'); q.click('[data-a="del"]'); q.wait_for_timeout(200); ok('سألنا ٦٠ شخصًا' in q.inner_text('.asked') and 'المحذوفة' in q.inner_text('#app'), 'الحذف يُنقص العدد المعروض')
        q.locator('.gname', has_text='قهوة').first.click(); q.fill('#mBody input', 'قهوة عربية'); q.click('[data-m="0"]'); q.wait_for_timeout(200); ok('قهوة عربية' in q.inner_text('#app'), 'تعديل الاسم'); shot(q, 'rv_done', full_page=True)
        q.click('[data-a="approve"]'); q.wait_for_timeout(300)
        if not q.locator('#modal').is_hidden(): q.click('[data-m="0"]'); q.wait_for_timeout(300)
        bk = own(f'sada/bank/{Q1}'); ok(bk and bk['n'] == 60 and bk['a'][0]['p'] == 50 and all(x['c'] >= 2 for x in bk['a']), 'المعتمد في القاعدة: سألنا ٦٠، والأول ٥٠', bk); ok(len(own(f'sada/a/{Q1}')) == 64, 'الإجابات الأصلية لم تُمس')
        ok(q.evaluate("(b)=>{const g=SadaGroup.toGame({q01:b});return g.length===1&&g[0].n===60&&SadaMatch.match('مويا',g[0].answers).rank===0}", bk), 'يدخل اللعبة بمرادفاته')
        q.click('[data-a="home"]'); q.click(f'[data-q="{Q2}"]'); ok(q.locator('[data-a="approve"]').is_disabled() and 'باقي إجابة واحدة' in q.inner_text('.stick'), 'تسع وأربعون لا تُعتمد', q.inner_text('.stick')); q.click('[data-a="home"]')
        ok('كرر الجواب نفسه' in q.inner_text('#app'), 'المشاركة المشكوك فيها ظاهرة'); q.click('[data-a="out"]'); q.wait_for_timeout(200); ok(own('sada/r/u') is not None, 'الاستبعاد يُحفظ')
        q.click('[data-a="open"]'); q.wait_for_timeout(200); ok(own('sada/open') is False, 'قفل الاستبيان'); s = page(b, w, h, f'sada/survey/?{EMU}'); ok('مقفل' in s.inner_text('main'), 'الرابط يعرض أنه مقفل'); s.context.close(); q.click('[data-a="open"]'); q.wait_for_timeout(200)
        q.reload(); q.wait_for_selector('.tiles'); ok('معتمد: سألنا ٦٠ شخصًا' in q.inner_text('.qs'), 'الاعتماد محفوظ بعد التحديث')
    ok(q.evaluate('document.documentElement.scrollWidth') <= w, 'المراجعة بلا تمرير أفقي'); ok(not q.err, 'المراجعة بلا أخطاء برمجية', q.err); q.context.close()
def live(b):
    """وضع المشروع الحقيقي بخدمة دخول مقلّدة: إنشاء حساب مجهول، ثم بلوغ حد الحسابات، ثم انتهاء الرمز وتجديده"""
    import base64, time, urllib.request, urllib.error
    DB = 'https://athar-sada-default-rtdb.europe-west1.firebasedatabase.app'; st = {'up': 0, 'ref': 0, 'full': True, 'stale': False}
    enc = lambda o: base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('='); jwt = lambda: enc({'alg': 'none', 'typ': 'JWT'}) + '.' + enc({'sub': 'real1', 'user_id': 'real1', 'iat': int(time.time()), 'exp': int(time.time()) + 3600, 'aud': 'athar-sada', 'iss': 'https://securetoken.google.com/athar-sada', 'firebase': {'sign_in_provider': 'anonymous', 'identities': {}}}) + '.'
    H = {'access-control-allow-origin': '*'}; js = lambda r, code, o: r.fulfill(status=code, headers=H, content_type='application/json', body=json.dumps(o))
    def up(r):
        st['up'] += 1
        js(r, 400, {'error': {'message': 'TOO_MANY_ATTEMPTS_TRY_LATER'}}) if st['full'] else js(r, 200, {'localId': 'real1', 'idToken': jwt(), 'refreshToken': 'rt', 'expiresIn': '3600'})
    def ref(r): st['ref'] += 1; js(r, 200, {'user_id': 'real1', 'id_token': jwt(), 'refresh_token': 'rt2', 'expires_in': '3600'})
    def db(r):
        q = r.request
        if q.method == 'PATCH' and st['stale']: st['stale'] = False; return js(r, 401, {'error': 'Auth token is expired'})
        if q.method == 'OPTIONS': return r.fulfill(status=200, headers={**H, 'access-control-allow-methods': 'PATCH,PUT,GET', 'access-control-allow-headers': '*'})
        try: r.fulfill(status=200, headers=H, body=R.op.open(urllib.request.Request(q.url.replace(DB, f'http://127.0.0.1:{R.PORT}') + '&ns=athar-sada', data=q.post_data_buffer, method=q.method)).read())
        except urllib.error.HTTPError as e: r.fulfill(status=e.code, headers=H, body=e.read())
    c = b.new_context(viewport={'width': 390, 'height': 844}); q = c.new_page(); errs = []; q.on('pageerror', lambda e: errs.append(str(e)))
    c.route('**/sada/firebase-config.js', lambda r: r.fulfill(content_type='text/javascript', body=f"window.SADA_FIREBASE={{apiKey:'k',projectId:'athar-sada',databaseURL:'{DB}'}};"))
    c.route('https://identitytoolkit.googleapis.com/**', up); c.route('https://securetoken.googleapis.com/**', ref); c.route(DB + '/**', db)
    q.goto(BASE() + 'sada/survey/'); q.wait_for_timeout(500); ok(on(q) == 's-intro' and st['up'] == 0 and q.locator('#trial').is_hidden(), 'لا حساب قبل البدء، ولا وسم تجريبي'); q.click('#start')
    for i in range(10): typ(q, 'تمر وقهوة')
    q.wait_for_timeout(600); ok('الضغط كبير' in q.inner_text('#pend') and '(١٠)' in q.inner_text('#pend'), 'بلوغ حد الحسابات: الأجوبة محفوظة ورسالة واضحة', q.inner_text('#pend'))
    st['full'] = False; st['stale'] = True; q.reload(); q.wait_for_function("document.querySelector('#pend').textContent===''", timeout=15000); got = [k for k, v in own('sada/a').items() if 'real1' in v]
    ok(len(got) == 10, 'العودة للرابط ترفع الباقي كله', got); ok(st['ref'] == 1, 'انتهاء الرمز يُجدَّد بنفس المعرّف', st); ok(not errs, 'بلا أخطاء برمجية', errs); c.close()
def seed():
    """٦٤ شخصًا على سؤال، و٤٩ على ثانٍ، ومشاركة عابثة"""
    T = ['ماء'] * 14 + ['مويه'] * 9 + ['موية'] * 7 + ['قهوة'] * 8 + ['قهوه'] * 3 + ['لبن'] * 7 + ['لبنه'] * 2 + ['عصير'] * 6 + ['شاي'] * 4 + ['كلام فاضي'] * 4
    for i, t in enumerate(T): assert R.req('PATCH', 'sada', R.ans(f's{i}', Q1, 0, t), f's{i}')[0] == 200
    for i in range(49): assert R.req('PATCH', 'sada', R.ans(f's{i}', Q2, 1, 'مفتاح'), f's{i}')[0] == 200
    for k in range(5): assert R.req('PATCH', 'sada', R.ans('bad1', QB[k], k, 'لا لا'), 'bad1')[0] == 200
p0 = R.start()
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome', args=['--no-sandbox', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
        q = page(b, 390, 844, 'sada/survey/'); ok('ما بدأ بعد' in q.inner_text('main'), 'بلا مشروع: ترقبوه'); q.context.close(); q = page(b, 390, 844, 'sada/review/'); ok('ما انربطت' in q.inner_text('main'), 'المراجعة بلا مشروع: توضيح'); q.context.close()
        R.req('PUT', 'sada/open', True, 'ADMIN_UID'); seed()
        for w, h in ((390, 844), (1280, 800), (1920, 1080)):
            W = str(w)
            for f, a in ((survey, (b, w, h)), (review, (b, w, h, w == 390))):
                try: f(*a)
                except Exception as e: FAIL.append(f'{W} {f.__name__}'); print('✗', W, f.__name__, str(e)[:700], flush=True)
        W = 'kb'; keyboard(b); W = 'live'; live(b); b.close()
finally: p0.terminate()
print(f'\n{N[0]} فحصًا،', 'كلها سليمة' if not FAIL else f'{len(FAIL)} مشكلة: {FAIL}'); sys.exit(bool(FAIL))
