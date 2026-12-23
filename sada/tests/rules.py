"""اختبار قواعد «صدى» على محاكي قاعدة البيانات، بمحاولات اختراق حقيقية: python3 sada/tests/rules.py
يحتاج: java وملف المحاكي ~/.cache/firebase/emulators/db.jar (أو firebase-database-emulator-*.jar)"""
import base64, glob, json, os, pathlib, subprocess, sys, time, urllib.request, urllib.error
HERE = pathlib.Path(__file__).resolve().parent; PORT = int(os.environ.get('SADA_EMU_PORT', 9017)); NS = 'athar-sada'
b64 = lambda o: base64.urlsafe_b64encode(json.dumps(o).encode()).rstrip(b'=').decode()
def tok(uid): t = int(time.time()); return b64({'alg': 'none', 'typ': 'JWT'}) + '.' + b64({'sub': uid, 'user_id': uid, 'iat': t, 'exp': t + 3600, 'aud': NS, 'iss': 'https://securetoken.google.com/' + NS, 'firebase': {'sign_in_provider': 'anonymous', 'identities': {}}}) + '.'
op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
def req(m, path, body=None, uid=None, owner=False):
    u = f'http://127.0.0.1:{PORT}/{path}.json?ns={NS}' + (f'&auth={tok(uid)}' if uid else ''); h = {'Content-Type': 'application/json'}
    if owner: h['Authorization'] = 'Bearer owner'
    try:
        with op.open(urllib.request.Request(u, None if body is None else json.dumps(body).encode(), h, method=m), timeout=10) as r: return r.status, json.loads(r.read() or b'null')
    except urllib.error.HTTPError as e: return e.code, None
def start():
    jar = (glob.glob(os.path.expanduser('~/.cache/firebase/emulators/firebase-database-emulator-*.jar')) + glob.glob(os.path.expanduser('~/.cache/firebase/emulators/db.jar')))[0]
    p = subprocess.Popen(['java', '-jar', jar, '--host', '127.0.0.1', '--port', str(PORT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, env={k: v for k, v in os.environ.items() if k != 'JAVA_TOOL_OPTIONS'})
    for _ in range(80):
        try: op.open(f'http://127.0.0.1:{PORT}/.json?ns={NS}', timeout=2); break
        except urllib.error.HTTPError: break
        except Exception: time.sleep(.25)
    r = json.loads((HERE.parent / 'database.rules.json').read_text()); c, _ = req('PUT', '.settings/rules', r, owner=True); assert c == 200, f'القواعد لم تُقبل: {c}'
    return p
SV = {'.sv': 'timestamp'}; INC = {'.sv': {'increment': 1}}
def ans(uid, q, s, t='تمر', **o):
    d = {f'a/{q}/{uid}': {'t': t, 's': str(s), 'at': SV}, f'p/{uid}/{s}': q, f'n/{q}': INC}; d.update(o); return {k: v for k, v in d.items() if v is not False}
def main():
    p = start(); bad = []; n = 0
    def ok(name, got, want):
        nonlocal n; n += 1; good = got == want
        if not good: bad.append(name)
        print('✓' if good else '✗', name, '' if good else f'({got})')
    A = 'ADMIN_UID'
    try:
        put = lambda b, u=None: req('PATCH', 'sada', b, u)[0]
        ok('الاستبيان مغلق: لا تُقبل إجابة', put(ans('u1', 'q01', 0), 'u1'), 401)
        ok('غير المالك لا يفتح الاستبيان', req('PUT', 'sada/open', True, 'u1')[0], 401)
        ok('المالك يفتح الاستبيان', req('PUT', 'sada/open', True, A)[0], 200)
        ok('إجابة سليمة تُقبل', put(ans('u1', 'q01', 0), 'u1'), 200)
        ok('العدّاد زاد واحدًا', req('GET', 'sada/n/q01')[1], 1)
        ok('بلا دخول: مرفوض', put(ans('u1', 'q02', 1)), 401)
        ok('تكرار نفس السؤال من نفس الشخص', put(ans('u1', 'q01', 1), 'u1'), 401)
        ok('تغيير إجابته بعد الإرسال', req('PATCH', 'sada/a/q01/u1', {'t': 'لبن'}, 'u1')[0], 401)
        ok('حذف إجابته', req('DELETE', 'sada/a/q01/u1', None, 'u1')[0], 401)
        ok('الكتابة باسم غيره', put(ans('u2', 'q02', 0), 'u1'), 401)
        ok('إجابة بلا عدّاد', put(ans('u1', 'q02', 1, **{'n/q02': False}), 'u1'), 401)
        ok('إجابة بلا خانة', put(ans('u1', 'q02', 1, **{'p/u1/1': False}), 'u1'), 401)
        ok('تضخيم العدّاد وحده', put({'n/q02': INC}, 'u1'), 401)
        ok('كتابة رقم في العدّاد', req('PUT', 'sada/n/q02', 500, 'u1')[0], 401)
        ok('زيادة العدّاد بعشرة مع إجابة', put(ans('u1', 'q02', 1, **{'n/q02': {'.sv': {'increment': 10}}}), 'u1'), 401)
        ok('زيادة عدّاد سؤال آخر مع إجابته', put(ans('u1', 'q02', 1, **{'n/q03': INC}), 'u1'), 401)
        for name, t in (('رقم جوال', 'كلمني 0551234567'), ('رقم جوال بالعربي', '٠٥٥١٢٣٤٥٦٧'), ('رابط', 'www.x.com'), ('بريد', 'a@b.co'), ('وسم HTML', '<img src=x>'), ('حرف واحد', 'ا'), ('نص طويل', 'ا' * 41)): ok(f'رفض: {name}', put(ans('u1', 'q02', 1, t), 'u1'), 401)
        ok('رفض: وقت مزوّر', put(ans('u1', 'q02', 1, **{'a/q02/u1': {'t': 'تمر', 's': '1', 'at': 5}}), 'u1'), 401)
        ok('رفض: حقل زائد (اسم)', put(ans('u1', 'q02', 1, **{'a/q02/u1': {'t': 'تمر', 's': '1', 'at': SV, 'name': 'فهد'}}), 'u1'), 401)
        ok('رفض: سؤال غير موجود', put(ans('u1', 'zz', 1), 'u1'), 401)
        ok('المالك يوقف سؤالًا', req('PUT', 'sada/off/q05', True, A)[0], 200); ok('إجابة على سؤال موقوف', put(ans('u1', 'q05', 1), 'u1'), 401)
        for i in range(1, 10): put(ans('u1', f'q{i + 10}', i), 'u1')
        ok('عشر إجابات محفوظة', len(req('GET', 'sada/p/u1', None, None, True)[1]), 10)
        ok('الإجابة الحادية عشرة: لا خانة لها', put(ans('u1', 'q30', 10), 'u1'), 401); ok('الحادية عشرة في خانة مستعملة', put(ans('u1', 'q30', 3), 'u1'), 401)
        for path in ('sada/a', 'sada/a/q01', 'sada/a/q01/u1', 'sada/p', 'sada/r', 'sada/bank', 'sada', ''): ok(f'قراءة ممنوعة: /{path}', req('GET', path, None, 'u1')[0], 401)
        ok('قراءة الإجابات بلا دخول', req('GET', 'sada/a')[0], 401); ok('المالك يقرأ الإجابات', req('GET', 'sada/a', None, A)[0], 200); ok('العدّاد يقرؤه الجميع', req('GET', 'sada/n')[0], 200)
        ok('غير المالك يكتب في المراجعة', req('PUT', 'sada/r/q/q01', {'x': ['a']}, 'u1')[0], 401); ok('المالك يكتب في المراجعة', req('PUT', 'sada/r/q/q01', {'x': ['a']}, A)[0], 200)
        bank = lambda k, c=30: {'q': 'سؤال', 'n': k, 'at': SV, 'a': [{'t': 'تمر', 'p': 60, 'c': c}]}
        for i in range(49): put(ans(f'v{i}', 'q01', 0), f'v{i}')
        ok('خمسون إجابة وصلت', req('GET', 'sada/n/q01')[1], 50)
        ok('اعتماد سؤال قبل الخمسين', req('PUT', 'sada/bank/q02', bank(50), A)[0], 401); ok('اعتماد بعدد ٤٩', req('PUT', 'sada/bank/q01', bank(49), A)[0], 401); ok('اعتماد بعدد أكبر من الواقع', req('PUT', 'sada/bank/q01', bank(64), A)[0], 401)
        ok('اعتماد بخمسين إجابة فعلية', req('PUT', 'sada/bank/q01', bank(50), A)[0], 200); ok('جواب قاله شخص واحد لا يدخل', req('PUT', 'sada/bank/q01', bank(50, 1), A)[0], 401); ok('غير المالك يعتمد', req('PUT', 'sada/bank/q01', bank(50), 'u1')[0], 401)
        ok('غير المالك يقرأ المعتمد', req('GET', 'sada/bank/q01', None, 'u1')[0], 401)
        ok('المالك يقفل الاستبيان', req('PUT', 'sada/open', False, A)[0], 200); ok('بعد القفل لا تُقبل إجابة', put(ans('z1', 'q01', 0), 'z1'), 401)
    finally: p.terminate()
    print(f'\n{n} محاولة،', 'كلها كما يجب' if not bad else f'{len(bad)} مشكلة: {bad}'); return bool(bad)
if __name__ == '__main__': sys.exit(main())
