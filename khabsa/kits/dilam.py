# مزرعة الدلم لعالم «حبشة»، وأبراج الحمام لملعبها في القولف. الناتج dilam.bin تقرؤه worlds/kit.js
#   python3 khabsa/kits/dilam.py [مجلد الإخراج]      QUICK=1 للتجربة السريعة
# الأبراج من صور حقيقية: مخاريط طين على قاعدة ملساء بنوافذ مشبّكة، وفتحات فخار في معيّنات ومثلثات، وأعواد خشب ناتئة من كل جهة.
# وبقية المزرعة تقدير على الطراز النجدي: بيت طين بشرفات مثلثة وباب منقوش، وبركة وساقي، وبيت شعر، وجال طويق في الأفق.
from forge import *
MUD, MUD2, MUDL, MUDD = rgb('#D9A66A'), rgb('#C48F55'), rgb('#EBC791'), rgb('#8E6237'); PLA = rgb('#FFF3DC'); BARN, BARN2 = rgb('#C65A43'), rgb('#9C4231'); POL, POL2 = rgb('#3E6FB8'), rgb('#2F4A8A'); GOAT = rgb('#3B322C'); MET = rgb('#B9C2C6'); TRG = rgb('#3E9C5B'); TYRE = rgb('#3A3430'); LEAF, LEAF2 = rgb('#4E9B47'), rgb('#72B955')

def mud(S, x0, y0, x1, y1, c, n=60):   # لياسة طين بآثار اليد وتبن وشقوق
    S.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], c, .01); ar = (x1 - x0) * (y1 - y0)
    for _ in range(int(n * ar)):   # بقع ناعمة غير منتظمة، لا مداميك
        x, y = R.uniform(x0, x1), R.uniform(y0, y1); q = R.uniform(.05, .17); d = vary(c, .035); S.poly([(min(x1, max(x0, x + q * R.uniform(.7, 1.3) * 1.5 * math.cos(6.28319 * k / 8))), min(y1, max(y0, y + q * R.uniform(.7, 1.3) * math.sin(6.28319 * k / 8)))) for k in range(8)], d, .011 + R.random() * .004)
    for _ in range(int(7 * ar)): x, y = R.uniform(x0, x1), R.uniform(y0, y1); l = R.uniform(.03, .09); S.poly([(x, y), (x + l, y + R.uniform(-.03, .03)), (x + l, y + .011)], mix(c, W1, .35), .03)
    for _ in range(int(2.2 * ar)): x, y = R.uniform(x0 + .05, x1 - .05), R.uniform(y0 + .05, y1 - .05); q = R.uniform(.018, .035); S.block(x - q, y - q * .7, x + q, y + q * .7, mix(c, MUDL, .5), .03, .012, .008, .006)
def hole(S, x, y, r):   # فتحة فخار: حافة فاتحة وجوف أسود
    ring = lambda q, z: [(x + q * math.cos(6.28319 * k / 9), y + q * math.sin(6.28319 * k / 9), z) for k in range(9)]; A, B, C = ring(r * 1.32, .01), ring(r * 1.12, .06), ring(r * .9, .05)
    for k in range(9): m = (k + 1) % 9; S.face([A[k], A[m], B[m], B[k]], mix(MUD, MUDL, .5)); S.face([B[k], B[m], C[m], C[k]], MUDL)
    S.face(C, rgb('#33211A'))
def group(S, x, y, rows, r=.085, g=.235):   # صفوف سداسية متداخلة. rows من أعلى لأسفل، و0 في الصف فراغ
    for j, row in enumerate(rows):
        n = len(row)
        for k, v in enumerate(row): v == '1' and hole(S, x + (k - (n - 1) / 2) * g, y + (j - (len(rows) - 1) / 2) * g * .87, r)
def sheet():
    S = Sheet(); S.poly([(-1, -1), (9, -1), (9, 9), (-1, 9)], MUD2, 0)
    # جسم البرج: 4×4 تلف نصفه. من الصور: ساعة رملية ومثلثات ومعيّنات مفرّغة ثم ثلاثيات ثم حلقة
    x, y, w, h = cell('hole', 0, 0, 4, 4); mud(S, x, y, x + w, y + h, MUD, 26)
    for q, (a, b, c) in enumerate(((('1111', '111', '11', '1', '11', '111', '1111'), ('1', '11', '111'), ('1', '101', '1001', '101', '1')), (('1', '11', '101', '11', '1', '11', '101', '1111'), ('111', '11', '1'), ('1', '11', '111', '11', '1')))):
        m = 1 + q * 2; group(S, m, 2.95, a); group(S, m - .52, 1.72, b); group(S, m + .5, 1.72, c if q else ('1', '11', '111')); group(S, m, 1.7, ('1',)); [group(S, m + u, .92, ('1', '11')) for u in (-.55, .05, .6)]; [hole(S, m + u, .3, .085) for u in (-.75, -.25, .25, .75)]; group(S, m + .98, 2.7, ('1', '1'), .07, .7)
    # للقولف: فتحات كبيرة تُقرأ من بعيد
    x, y, w, h = cell('dots', 4.12, 2.2, 1.8, 1.78); mud(S, x, y, x + w, y + h, mix(MUD, MUDL, .35), 14); group(S, x + .9, y + .98, ('1', '11', '111', '11', '1'), .105, .29); [group(S, x + u, y + .5, ('1', '11'), .1, .27) for u in (.22, 1.58)]; [hole(S, x + u, y + 1.62, .1) for u in (.2, .55, 1.25, 1.6)]
    # قاعدة البرج: طين أملس ونوافذ مشبّكة
    x, y, w, h = cell('base', 4.1, 0, 3.8, .9); mud(S, x, y, x + w + .1, y + h, mix(MUD, MUD2, .35), 16)
    for k in range(2): a = x + .95 + k * 1.9; S.block(a - .22, y + .2, a + .22, y + .66, WOOD2, .06, .02); S.poly([(a - .16, y + .26), (a + .16, y + .26), (a + .16, y + .6), (a - .16, y + .6)], DARK, .062); [S.block(a - .1 + g * .1 - .014, y + .25, a - .1 + g * .1 + .014, y + .61, MET, .02, .006, .065) for g in range(3)]
    # جدار نجدي: لياسة وصف فتحات مثلثة وخط بارز
    x, y, w, h = cell('naj', 0, 4.1, 8, 1); mud(S, x, y, 8.2, y + h, MUD, 22); [S.tri(k * .5 + .25, y + .5, .2, .24, DARK, .012, .02) for k in range(16)]; [S.poly([(k * .5 + .25 - .15, y + .53), (k * .5 + .25, y + .19), (k * .5 + .25 + .15, y + .53)], MUDL, .018) for k in range(16)]; S.block(-.1, y + .62, 8.1, y + .69, MUDL, .06, .02)
    x, y, w, h = cell('mud', 0, 5.2, 8, .9); mud(S, x, y, 8.2, y + h, MUD, 24)
    # ألواح المستودع
    x, y, w, h = cell('barn', 0, 6.2, 5, .7); [S.block(k * .25 + .008, y, k * .25 + .242, y + h, vary(BARN, .06), .045, .014) for k in range(20)]; [S.poly([(k * .25 + .06, y + v), (k * .25 + .09, y + v), (k * .25 + .09, y + v + .03), (k * .25 + .06, y + v + .03)], DARK, .05) for k in range(20) for v in (.08, .6)]
    x, y, w, h = cell('tin', 5.1, 6.2, 2.8, .7); [S.block(x + k * .2, y - .02, x + k * .2 + .19, y + h + .02, rgb('#8C3A2C') if k % 2 else rgb('#A4493A'), .07 if k % 2 else .03, .03) for k in range(14)]
    # باب نجدي منقوش، ونافذة صغيرة بدرفتين
    x, y, w, h = cell('door', 0, 7, .72, 1); S.block(x, y, x + w, y + h, WOOD2, .05, .02)
    for j in range(5):
        a = y + .06 + j * .185; S.block(x + .06, a, x + w - .06, a + .165, (WOOD, mix(WOOD, RED, .35))[j % 2], .03, .012, .05)
        for k in range(3): b = x + .16 + k * .2; S.poly([(b - .07, a + .083), (b, a + .02), (b + .07, a + .083), (b, a + .146)], (YEL, CREAM, TEAL)[(j + k) % 3], .085); S.poly([(b - .03, a + .083), (b, a + .055), (b + .03, a + .083), (b, a + .11)], RED, .09)
    x, y, w, h = cell('win', .8, 7, .6, .6); S.block(x, y, x + w, y + h, WOOD2, .05, .02); [S.block(x + .05 + k * .26, y + .05, x + .29 + k * .26, y + h - .05, WOOD, .04, .02, .05) for k in range(2)]; [S.poly([(x + .17 + k * .26 - .07, y + .3), (x + .17 + k * .26, y + .16), (x + .17 + k * .26 + .07, y + .3), (x + .17 + k * .26, y + .44)], YEL, .1) for k in range(2)]
    # سدو بيت الشعر
    x, y, w, h = cell('sadu', 1.5, 7, 3, .9); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], GOAT, .01)
    for j, (a, b, c) in enumerate(((0, .12, GOAT), (.12, .2, CREAM), (.2, .7, RED), (.7, .78, CREAM), (.78, .9, GOAT))): S.poly([(x, y + a), (x + w, y + a), (x + w, y + b), (x, y + b)], c, .015)
    for k in range(10): a = x + .15 + k * .3; S.poly([(a - .13, y + .45), (a, y + .24), (a + .13, y + .45), (a, y + .66)], (DARK, CREAM)[k % 2], .02); S.poly([(a - .06, y + .45), (a, y + .35), (a + .06, y + .45), (a, y + .55)], (YEL, RED)[k % 2], .025)
    x, y, w, h = cell('goat', 1.5, 7.92, 3, .08); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], GOAT, .01)
    # حجارة سور البركة الصفراء بمونة رمادية، كما في حوش الأبراج، وطبقات الجال
    x, y, w, h = cell('peb', 4.6, 7, 2.2, .45); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], rgb('#8E9294'), .004)
    for r in range(2):
        a = x - .05
        while a < x + w: q = R.uniform(.2, .34); S.block(max(x, a), y + r * .225 + .014, min(x + w, a + q - .03), y + (r + 1) * .225 - .014, vary(R.choice((rgb('#D9B25F'), rgb('#E3C27C'), rgb('#C79C4C'))), .06), .07, .045, 0, .014); a += q
    x, y, w, h = cell('jal', 4.6, 7.5, 3.4, .5); [S.block(4.5, y + a, 8.1, y + b, c, t, .02) for a, b, c, t in ((0, .1, rgb('#EBC08A'), .1), (.1, .22, rgb('#D39A5E'), .05), (.22, .3, rgb('#E4B27A'), .09), (.3, .42, rgb('#C68A50'), .04), (.42, .52, rgb('#DBA66C'), .08))]
    x, y, w, h = cell('white', 7.4, 1.4, .4, .4); S.poly([(x - .25, y - .25), (x + w + .25, y - .25), (x + w + .25, y + h + .25), (x - .25, y + h + .25)], W1, .3)
    x, y, w, h = cell('soil', 4.2, 1.05, 2.8, 1); S.poly([(x - .05, y - .05), (x + w + .05, y - .05), (x + w + .05, y + h + .05), (x - .05, y + h + .05)], rgb('#7A5230'), .01); [S.block(u, v, u + .1, v + .08, vary(rgb('#8F6238'), .14), .05, .025, .01, .02) for u, v in ((R.uniform(x, x + w - .1), R.uniform(y, y + h - .08)) for _ in range(150))]
    return S
def cuv(n, a, b, c, d): x, y, w, h = CELL[n]; e = .02; f = lambda p, q: ((x + e + (w - 2 * e) * p) / 8, (y + h - e - (h - 2 * e) * q) / 8); return [f(a, b), f(c, b), f(c, d), f(a, d)]   # من يسار أسفل، والارتفاع q من الأسفل

def ptower(far=0):   # برج حمام. نصف قطره 2.1 عند الأرض وارتفاعه 7.4 كما في الخريطة
    P = Piece(); n = 8 if far else 16; J = [1 + R.uniform(-.012, .012) for _ in range(n)]; rg = lambda r, z, l=0: [Vector(((r * J[k] + l) * math.cos(6.28319 * k / n), (r * J[k] + l) * math.sin(6.28319 * k / n), z)) for k in range(n)]
    B = [rg(2.06, 0), rg(2.02, 1.02), rg(2.1, 1.06), rg(2.1, 1.18), rg(1.86, 1.2)]; P.rings(B, [W1, MUDL, MUDL, MUDL], lambda i, k: cuv('base', (k * 4 / n) % 1, 0, (k * 4 / n) % 1 + 4 / n, 1) if i == 0 else None)
    pr = [(1.86, 1.2), (1.74, 2.1), (1.55, 3.4), (1.32, 4.9), (1.12, 6.1), (.98, 6.9), (.9, 7.15)] if not far else [(1.86, 1.2), (1.55, 3.4), (1.12, 6.1), (.9, 7.15)]; z0, z1 = 1.2, 7.15
    P.rings([rg(*p) for p in pr], W1, lambda i, k: cuv('hole', (k * 2 / n) % 1, (pr[i][1] - z0) / (z1 - z0), (k * 2 / n) % 1 + 2 / n, (pr[i + 1][1] - z0) / (z1 - z0)), 1); P.rings([rg(.9, 7.15), rg(.72, 7.3)], MUDL, None, 1); P.q(rg(.72, 7.3), mix(MUD, MUDD, .35))
    l = .08; P.rings([rg(2.06, 0, l), rg(2.02, 1.0, l), rg(2.1, 1.04, l), rg(2.1, 1.18 + l, l), rg(1.86, 1.2, l), rg(1.55, 3.4, l), rg(1.12, 6.1, l), rg(.9, 7.15, l), rg(.72, 7.3 + l, l)], ink=1); P.hull(rg(.72, 7.3 + l, l))
    rad = lambda z: next(a + (b - a) * (z - p) / (q - p) for (a, p), (b, q) in zip(pr, pr[1:]) if p <= z <= q)
    for j, (z, m, up) in enumerate(((2.35, 7, .02), (3.35, 7, .03), (4.3, 6, .04), (5.25, 6, .06), (6.15, 5, .1), (7.0, 5, .5))):
        if far and j % 2 == 0: continue
        for k in range(4 if far else m): a = 6.28319 * (k + (j % 2) * .5 + R.uniform(-.12, .12)) / (4 if far else m); q = rad(min(z, 7.1)); L = R.uniform(.6, .85); d = Vector((math.cos(a), math.sin(a), 0)); beam(P, d * (q - .12) + Vector((0, 0, z)), d * (q + L) + Vector((0, 0, z + L * up)), .06 if far else .052, vary(WOOD3, .08), 0 if far else .035, 1, .5)
    return P, 7.4
def gtower():   # برج القولف: الشكل نفسه بخطوط أسمك وتفاصيل أقل، لأنه يُرى صغيرًا
    P = Piece(); n = 12; rg = lambda r, z, l=0: [Vector(((r + l) * math.cos(6.28319 * k / n), (r + l) * math.sin(6.28319 * k / n), z)) for k in range(n)]; pr = [(1.8, 1.0), (1.6, 2.6), (1.32, 4.4), (1.06, 6.1), (.92, 6.75)]
    P.rings([rg(2.0, 0), rg(2.0, .85), rg(1.8, 1.0)], [MUD2, MUDL])
    P.rings([rg(*p) for p in pr], W1, lambda i, k: cuv('dots', (k * 2 / n) % 1, (pr[i][1] - 1) / 5.75, (k * 2 / n) % 1 + 2 / n, (pr[i + 1][1] - 1) / 5.75), 1); P.rings([rg(.92, 6.75), rg(1.08, 6.85), rg(1.08, 7.2), rg(.8, 7.3)], PLA, None, 0); P.q(rg(.8, 7.3), mix(MUD, MUDD, .3))
    l = .19; P.rings([rg(2.0, 0, l), rg(2.0, .85 + l * .4, l), rg(1.8, 1.05, l), rg(1.32, 4.4, l), rg(.92, 6.6, l), rg(1.08, 6.75, l), rg(1.08, 7.25, l), rg(.8, 7.3 + l, l)], ink=1); P.hull(rg(.8, 7.3 + l, l)); rad = lambda z: next(a + (b - a) * (z - p) / (q - p) for (a, p), (b, q) in zip(pr, pr[1:]) if p <= z <= q)
    for j, z in enumerate((3.1, 4.7, 6.0)):
        for k in range(4): a = 6.28319 * (k + .25 + (j % 2) * .5) / 4; q = rad(z); d = Vector((math.cos(a), math.sin(a), 0)); beam(P, d * (q - .12) + Vector((0, 0, z)), d * (q + .62) + Vector((0, 0, z + .08)), .1, WOOD3, .1, 1, .4)
    return P, 7.4
def link():   # أعواد تصل بين برجين متجاورين. طولها 1 وتُمد في اللعبة
    P = Piece(); [beam(P, (-.5, y, z), (.5, -y * .6, z + .05), .055, vary(WOOD3, .08), .035, 1, .3) for y, z in ((.28, 4.35), (-.3, 5.2), (.18, 6.0), (-.12, 6.75))]; return P, 7
def crenel(P, x0, y0, x1, y1, z, n, c=MUD, s=.34, ink=1):   # شرفات مثلثة مدرّجة على حافة الجدار
    d = Vector((x1 - x0, y1 - y0, 0)); L = d.length; d.normalize(); a = math.atan2(d.y, d.x)
    for k in range(n): t = (k + .5) / n; M = T(x0 + d.x * L * t, y0 + d.y * L * t, z - .02, a); P.box(M, s, .26, s * 1.3, vary(c, .03), .12, .055 if ink else 0)
def home(far=0):   # بيت طين نجدي 8×6×3.6: فتحات مثلثة وشرفات وباب منقوش وعمود دكة
    P = Piece(); w, d, h = 7.9, 5.9, 3.2; clad(P, 0, 0, 0, w, d, 2.2, 'mud', 0, 1, W1, 0, .985); clad(P, 0, 0, 2.2, w * .985, d * .985, 1.0, 'naj', 0, 1, W1, 0, .995, mix(MUD2, MUDD, .2)); e = lambda q, zz, g=0: [Vector((u * (w / 2 * q + g), v * (d / 2 * q + g), zz)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; P.rings([e(1, 0, .08), e(.985, 3.2, .08), e(.96, 3.3, .02)], ink=1)
    a, b = w / 2 * .97, d / 2 * .97; [P.box(T(x, y, 3.2, 0), W, D, .34, MUD, 1, 0) for x, y, W, D in ((0, -b + .1, 2 * a, .3), (0, b - .1, 2 * a, .3), (-a + .1, 0, .3, 2 * b), (a - .1, 0, .3, 2 * b))]
    for x0, y0, x1, y1, n in ((-a, -b + .1, a, -b + .1, 13), (a, b - .1, -a, b - .1, 13), (a - .1, -b, a - .1, b, 9), (-a + .1, b, -a + .1, -b, 9)): crenel(P, x0, y0, x1, y1, 3.52, n if not far else n // 2, MUDL if far else PLA, .34 if not far else .5, not far)
    for x in (-a + .1, a - .1): [P.box(T(x, y, 3.2), .62, .62, 1.05, MUD, .55, .06, None, False, .1) for y in (-b + .1, b - .1)]
    plate(P, side(0, -d / 2, 0, 0), 1.45, 2.0, 'door', .1, .02); [P.box(T(q * .84, -d / 2 - .02, 0), .22, .2, 2.12, PLA, 1, .04) for q in (-1, 1)]; P.box(T(0, -d / 2 - .03, 2.1), 1.95, .24, .2, PLA, 1, .04); P.box(T(0, -d / 2 - .4, 0), 2.1, .75, .14, MUDL, .96, .05)
    for k, x in ((0, -2.6), (0, 2.6), (1, 0), (3, 0), (2, -2), (2, 2)): plate(P, side(*((x, -d / 2 + .02) if k == 0 else (w / 2 - .02, x) if k == 1 else (-w / 2 + .02, x) if k == 3 else (x, d / 2 - .02)), 1.05, k), .85, .85, 'win', .1, .03)
    if not far:
        for x in (-3, -1.4, 1.4, 3): beam(P, (x, -b + .1, 3.05), (x, -b - .55, 2.98), .07, WOOD3, .04, 1, .5)
        P.box(T(-2.6, -d / 2 - .3, 0), 2, .55, .42, MUDL, 1, .05); jar(P, 3.2, -d / 2 - .32, 0, .24); jar(P, 2.7, -d / 2 - .35, 0, .18, rgb('#B5562F'))
    return P, 3.6
def barn():   # جدران المستودع: 15×10.4×4.4 ببابين كما في التصادم
    P = Piece(); h = 4.4
    for x, y, w, d in ((0, 5, 15, .5), (-5, -5, 5, .5), (5, -5, 5, .5), (7.4, 0, .5, 10.4), (-7.4, 3.6, .5, 3.2), (-7.4, -3.6, .5, 3.2)):
        clad(P, x, y, 0, w, d, .5, 'peb', 0, .14, W1, 0, 1, None, .7); L = max(w, d); n = max(1, round(L / 5)); [clad(P, x + ((k + .5) / n - .5) * (w if w > d else 0), y + ((k + .5) / n - .5) * (d if d > w else 0), .5, w / n if w > d else w, d / n if d > w else d, h - .5, 'barn', 0, .96, W1, 0, 1, None, .7) for k in range(n)]
        e = lambda zz, g=.08: [Vector((x + u * (w / 2 + g), y + v * (d / 2 + g), zz)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; P.rings([e(0), e(h + .08)], ink=1); P.hull(e(h + .08)); P.box(T(x, y, h - .28), w + .1, d + .1, .3, CREAM); [P.box(T(x + (q * (w / 2 - .1) if w > d else 0), y + (q * (d / 2 - .1) if d > w else 0), 0), .26 if w > d else d * 0 + .6, .6 if w > d else .26, h - .2, CREAM) for q in (-1, 1)]
    for q in (-1, 1): # درفتا الباب مفتوحتان، وعليهما X أبيض
        M = T(q * 3.9, -5.32, .1); P.box(M, 2.1, .14, 3.4, BARN2, 1, .05); [P.box(T(q * 3.9, -5.42, z), 2.1, .08, .2, CREAM) for z in (.15, 1.7, 3.25)]; [beam(P, (q * 3.9 - .95, -5.43, a), (q * 3.9 + .95, -5.43, b), .08, CREAM, 0, 0) for a, b in ((.3, 1.7), (1.7, .3), (1.9, 3.25), (3.25, 1.9))]
    P.q([(-7.2, -4.9, .03), (7.2, -4.9, .03), (7.2, 4.9, .03), (-7.2, 4.9, .03)], rgb('#C9A05A')); return P, 4.4
def roof():   # سقف المستودع: يختفي إذا دخلته
    P = Piece(); L = 8.3; prof = [(-5.75, 4.05), (-4.4, 5.55), (0, 7.35), (4.4, 5.55), (5.75, 4.05)]
    for i, ((a, z), (b, y)) in enumerate(zip(prof, prof[1:])):
        for k in range(6): x0, x1 = -L + k * L / 3, -L + (k + 1) * L / 3; u = cuv('tin', 0, 0, .99, 1); q = [(x0, a, z), (x1, a, z), (x1, b, y), (x0, b, y)]; P.q(q, W1, u, a=.5); P.q([Vector(v) - Vector((0, 0, .16)) for v in q[::-1]], BARN2)
        q = lambda l: [(-L - l, a, z), (L + l, a, z), (L + l, b, y), (-L - l, b, y)]
    up = lambda l: [[Vector((x, a * (1 + l * .16), z + l)) for a, z in prof] for x in (-L - l, L + l)]; U, V = up(.1); [P.hull([U[k], V[k], V[k + 1], U[k + 1]]) for k in range(4)]; D, E = [[v - Vector((0, 0, .34)) for v in w] for w in (U, V)]
    for A, B, g in ((U, D, 0), (V, E, 1)): [P.hull([A[k], A[k + 1], B[k + 1], B[k]] if g == 0 else [A[k + 1], A[k], B[k], B[k + 1]]) for k in range(4)]
    P.hull([D[0], E[0], V[0], U[0]]); P.hull([E[4], D[4], U[4], V[4]]); P.box(T(0, 0, 7.28), 2 * L + .3, .5, .24, CREAM, 1, .06)
    for q in (-1, 1): # جملون بألواح ونافذة علف
        x = q * 7.42; g = [(x, -5.1, 4.35), (x, 5.1, 4.35), (x, 4.1, 5.55), (x, 0, 7.2), (x, -4.1, 5.55)]; g = g if q > 0 else g[::-1]; P.q(g, BARN); M = T(x + q * .02, 0, 4.9, q * math.pi / 2); P.box(M, 1.5, .1, 1.3, CREAM); P.box(T(x + q * .06, 0, 5.0, q * math.pi / 2), 1.2, .1, 1.1, DARK)
    for x in (-3.4, 3.4): P.box(T(x, 0, 7.4), .7, .7, .5, CREAM, 1, .06); P.box(T(x, 0, 7.9), .95, .95, .3, BARN2, .3, .06)
    return P, 7.6
def green():   # حوضا البيت المحمي 12×4.8: شتلات طماطم على أعواد
    P = Piece(); [clad(P, 0, y, 0, 12, .3, .5, 'peb', 0, .18, W1, .05) for y in (-2.6, 2.6)]
    for y in (-1.75, .0, 1.75):
        P.q([(-5.8, y - .55, .05), (5.8, y - .55, .05), (5.8, y + .55, .05), (-5.8, y + .55, .05)], W1, uv('soil'), a=.6)
        for k in range(8): x = -5.1 + k * 1.46; z = .5; q = R.uniform(.9, 1.1); [P.q([(x + r * math.cos(a), y + r * math.sin(a), .05), (x + r * math.cos(b), y + r * math.sin(b), .05), (x + r * 1.15 * math.cos(b), y + r * 1.15 * math.sin(b), z * q), (x + r * 1.15 * math.cos(a), y + r * 1.15 * math.sin(a), z * q)], (LEAF, LEAF2)[j % 2], None, 0) for r in (.26,) for j in range(5) for a, b in ((6.283 * j / 5, 6.283 * (j + 1) / 5),)]; [P.q([(x + .3 * math.cos(6.283 * j / 5), y + .3 * math.sin(6.283 * j / 5), z * q), (x + .3 * math.cos(6.283 * (j + 1) / 5), y + .3 * math.sin(6.283 * (j + 1) / 5), z * q), (x, y, z * q + .34)], (LEAF2, LEAF)[j % 2]) for j in range(5)]; [P.box(T(x + u, y + v, zz), .13, .13, .13, RED, .8) for u, v, zz in ((.24, -.16, .34), (-.2, -.2, .46))]
    return P, 1
def tractor():
    P = Piece(); c = TRG; P.box(T(0, -.75, .82), 1.05, 2.1, .82, c, .94, .06, None, True, .1); P.box(T(0, .95, .75), 1.45, 1.5, .5, c, 1, .06, None, True, .06); P.box(T(0, .95, 2.9), 1.75, 1.75, .17, CREAM, .94, .06, None, True); [beam(P, (x, y, 1.2), (x, y, 2.95), .05, DARK, .02, 0) for x in (-.72, .72) for y in (.2, 1.65)]
    P.box(T(0, 1.2, 1.25), .75, .6, .18, DARK); P.box(T(0, 1.5, 1.25), .75, .14, .75, DARK); P.box(T(0, -1.82, .9), .8, .06, .62, DARK); [P.box(T(0, -1.86, 1.0 + k * .16), .7, .04, .06, MET) for k in range(3)]; [P.box(T(s * .36, -1.86, 1.52), .2, .08, .2, rgb('#FFE9A8'), 1, .03) for s in (-1, 1)]; P.box(T(.36, -1.1, 1.6), .13, .13, .95, DARK, .9, .03); P.box(T(0, .35, 1.6), .5, .06, .06, DARK)
    for x, y, r, w in ((.98, .95, .95, .44), (-.98, .95, .95, .44), (.76, -1.45, .56, .32), (-.76, -1.45, .56, .32)):
        n = 14; M = T(x, y, r, 0, 0, math.pi / 2); rg = lambda q, z, l=0: [M @ Vector(((q + l) * math.cos(6.28319 * k / n), (q + l) * math.sin(6.28319 * k / n), z)) for k in range(n)]; A = [rg(r * .55, -w / 2), rg(r, -w / 2), rg(r, w / 2), rg(r * .55, w / 2)]
        [P.q(p, (TYRE, mix(TYRE, W1, .12))[i % 2], a=.5) for i in range(1, 2) for k in range(n) for p in ([A[1][k], A[1][(k + 1) % n], A[2][(k + 1) % n], A[2][k]],)]; P.q(rg(r, w / 2), TYRE, a=.5); P.q(rg(r, -w / 2)[::-1], TYRE, a=.5); P.q(rg(r * .56, w / 2 + .03), YEL, a=.3); P.q(rg(r * .56, -w / 2 - .03)[::-1], YEL, a=.3); P.q(rg(r * .2, w / 2 + .05), DARK, a=.2); P.q(rg(r * .2, -w / 2 - .05)[::-1], DARK, a=.2); E = [rg(r, -w / 2 - .05, .06), rg(r, w / 2 + .05, .06)]; P.rings(E, ink=1); P.hull(E[1]); P.hull(E[0][::-1])
    return P, 3.1
def post():   # كشك المراقبة: الألوان نفسها وبلا شعارات
    P = Piece(); P.box(T(0, 0, 0), 4, 3.4, .22, rgb('#B9B2A2'), 1, .06); P.box(T(0, 0, .22), 3.86, 3.26, .55, CREAM); P.box(T(0, 0, .77), 3.9, 3.3, .6, POL); P.box(T(0, 0, 1.37), 3.86, 3.26, 1.63, CREAM); e = lambda z, l: [Vector((u * (1.95 + l), v * (1.65 + l), z)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; P.rings([e(.2, .07), e(3.05, .07)], ink=1)
    P.box(T(0, 0, 3), 4.6, 4, .2, POL2, 1, .07, None, True); P.box(T(0, 0, 3.2), 4.3, 3.7, .34, POL, .8, .07); P.box(T(0, 0, 3.52), .9, .34, .1, DARK); [P.box(T(q * .24, 0, 3.6), .36, .3, .26, (RED, rgb('#5CC2F5'))[q > 0], .85, .04) for q in (-1, 1)]
    P.box(T(-.95, -1.66, .22), .98, .1, 1.95, POL2, 1, .04); P.box(T(-.95, -1.72, 1.3), .5, .06, .6, rgb('#BFE9FA')); P.box(T(-.62, -1.74, 1.05), .09, .08, .16, YEL)
    for M in (T(.9, -1.68, 1.45), T(1.96, 0, 1.45, math.pi / 2), T(-1.96, 0, 1.45, -math.pi / 2)): P.box(M, 1.5, .1, 1.05, CREAM, 1, .04); P.box(M @ T(0, -.05, .1), 1.3, .06, .85, rgb('#BFE9FA')); P.box(M @ T(0, -.08, .1), .07, .05, .85, CREAM); P.box(M @ T(.25, -.075, .55), .3, .03, .1, W1)
    beam(P, (1.6, 1.3, 3.4), (1.6, 1.3, 4.7), .03, DARK, 0, 1); P.box(T(1.9, -1.95, 0), .5, .5, 0.9, rgb('#E8743F'), .15, .05); return P, 3.5
def tent():   # بيت شعر 6.4×5×2.7 مفتوح من الأمام بحزام سدو
    P = Piece(); w, d = 3.2, 2.5; pr = [(-w, 0), (-w * .92, 1.05), (-w * .5, 2.05), (0, 2.7), (w * .5, 2.05), (w * .92, 1.05), (w, 0)]
    for i, ((a, z), (b, y)) in enumerate(zip(pr, pr[1:])):
        for j in range(3): y0, y1 = -d + j * 2 * d / 3, -d + (j + 1) * 2 * d / 3; sg = lambda t: .1 * math.sin(math.pi * t); P.q([(b, y0, y - sg(j / 3)), (b, y1, y - sg((j + 1) / 3)), (a, y1, z - sg((j + 1) / 3)), (a, y0, z - sg(j / 3))][::1], (GOAT, mix(GOAT, W1, .06))[j % 2], None, 0, .5)
        P.q([(b, -d - .02, y), (b, -d + .45, y + .015), (a, -d + .45, z + .015), (a, -d - .02, z)], W1, [cuv('sadu', i / 6, 0, (i + 1) / 6, 1)[k] for k in (1, 2, 3, 0)], a=.2); P.q([(b, d - .45, y + .015), (b, d + .02, y), (a, d + .02, z), (a, d - .45, z + .015)], W1, [cuv('sadu', i / 6, 0, (i + 1) / 6, 1)[k] for k in (1, 2, 3, 0)], a=.2)
        P.q([(a, -d, z - .08), (a, d, z - .08), (b, d, y - .08), (b, -d, y - .08)], mix(GOAT, RED, .25))
    P.q([(x, d - .04, z) for x, z in pr][::-1], mix(GOAT, RED, .12)); P.q([(x, d - .1, z) for x, z in pr], RED, a=.6)
    o = [[Vector((x * 1.03, y, z + .09)) for x, z in pr] for y in (-d - .1, d + .1)]; [P.hull([o[0][k + 1], o[1][k + 1], o[1][k], o[0][k]]) for k in range(6)]; i_ = [[Vector((x * .985, y, z - .1)) for x, z in pr] for y in (-d - .1, d + .1)]; [P.hull([o[0][k], i_[0][k], i_[0][k + 1], o[0][k + 1]]) for k in range(6)]; P.hull([v for v in o[1]][::1])
    [beam(P, (x, -d + .1, 0), (x, -d + .1, z), .05, WOOD3, .025, 0) for x, z in ((-1.6, 1.95), (0, 2.6), (1.6, 1.95))]
    for x in (-1, 1): [(beam(P, (x * w * .92, y, 1.05), (x * (w + .9), y * 1.15, .05), .018, CREAM, 0, 0), P.box(T(x * (w + .9), y * 1.15, 0), .1, .1, .22, WOOD2)) for y in (-d + .1, d - .1)]
    return P, 2.7
def fence():   # وحدة سياج بطول مترين
    P = Piece(); [(P.box(T(x, 0, 0), w, w, 1.42, WOOD2, .9, .05), P.box(T(x, 0, 1.42), w - .02, w - .02, .12, WOOD, .2)) for x, w in ((-1, .22), (1, .205))]
    for z, q in ((.36, .03), (.86, -.04)): M = T(0, -.06, z, 0, 0, q * .5); P.box(M, 2.05, .09, .2, W1, 1, .04, None, True); P.f[-6:] = [(p, vary(WOOD, .06), None, 0, a) for p, c, u, s, a in P.f[-6:]]
    return P, 1.5
def mudwall(far=0):   # وحدة سور طين 6.1×1.9 بشرفات
    P = Piece(); L, h, d = 6.1, 1.55, .66; clad(P, 0, 0, 0, L, d, .65, 'mud', .5, 1, W1, 0, .98); clad(P, 0, 0, .65, L, d * .95, .9, 'naj', .25, 1, W1, 0, .98, MUDL, 1, .05, .95); e = lambda z, l: [Vector((u * L / 2, v * (d / 2 + l), z)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; A, B = e(0, .08), e(h + .07, .08); [P.hull([A[k], A[(k + 1) % 4], B[(k + 1) % 4], B[k]]) for k in (0, 2)]; P.hull(B)
    n = 5 if far else 9; [P.box(T((k + .5) * L / n - L / 2, 0, h - .02), .52 if not far else .8, .3, .46, MUDL if k % 2 else MUD, .12, .05) for k in range(n)]; return P, 1.9
def basin():   # بركة المزرعة 8×6×1: حافة حجر، ومضخة وماسورة وساقي. الماء يتحرك في اللعبة
    P = Piece()
    for x, y, w, d in ((0, -2.8, 8, .4), (0, 2.8, 8, .4), (3.8, 0, .4, 5.2), (-3.8, 0, .4, 5.2)): clad(P, x, y, 0, w, d, .82, 'peb', .1, .26, W1, 0, 1, None, .8); P.box(T(x, y, .8), w + .1, d + .12, .2, MUDL, 1, 0, None, False, .04)
    e = lambda z, l: [Vector((u * (4 + l), v * (3 + l), z)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; P.rings([e(0, .07), e(.78, .07), e(.82, .13), e(1.07, .13)], ink=1); i_ = [Vector((u * 3.55, v * 2.55, 1.05)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; o = e(1.07, .13); [P.hull([o[k], o[(k + 1) % 4], i_[(k + 1) % 4], i_[k]]) for k in range(4)]
    P.q([(-3.6, -2.6, .2), (3.6, -2.6, .2), (3.6, 2.6, .2), (-3.6, 2.6, .2)], rgb('#2B7FA8'), a=.2); [P.box(T(x, y, .12), .5, 1.2, z, MUD2) for x, y, z in ((3.3, 1.6, .55), (2.85, 1.6, .3))]
    P.box(T(-3.1, 2.75, 1.0), 1.0, .8, .62, TRG, .95, .05, None, False, .08); P.box(T(-3.1, 2.75, 1.6), .5, .4, .28, MET, 1, .04); P.box(T(-2.8, 2.9, 1.55), .12, .12, .7, DARK, .9, .02); beam(P, (-2.7, 2.7, 1.32), (-2.0, 2.45, 1.36), .1, MET, .04, 0); beam(P, (-2.0, 2.45, 1.36), (-1.95, 1.95, 1.34), .1, MET, .04, 1); return P, 1.4
def ghalib():   # بئر الدلم: خرزة حجر وبكرة على عمودي طين
    P = Piece(); n = 12; lathe(P, 0, 0, 0, [(.82, 0), (.8, .66)], W1, n, .06, None, lambda i, k: strip('peb', 4.6 + (k * .42) % 1.7, .42)); lathe(P, 0, 0, .64, [(.88, 0), (.88, .12), (.6, .13), (.6, 0)], MUDL, n, .05, rgb('#1E3B4A')); [P.box(T(q * .98, 0, 0), .34, .42, 1.85, MUD, .7, .06, None, False, .08) for q in (-1, 1)]; beam(P, (-1.15, 0, 1.72), (1.15, 0, 1.72), .07, WOOD2, .04); P.box(T(0, 0, 1.58), .26, .3, .28, WOOD, 1, .04, None, True); beam(P, (0, -.02, 1.6), (0, -.02, 1.15), .015, CREAM, 0, 0); lathe(P, 0, 0, .86, [(.13, 0), (.19, .28)], WOOD2, 7, .04, DARK); return P, 1.9
def jal():   # جال طويق: جرف بطبقات أفقية. واجهته عند y=0، طوله 16
    P = Piece(); L = 16; n = 9; r = random.Random(6); X = [-L / 2 + k * L / n for k in range(n + 1)]; Y = [r.uniform(-.7, .7) for _ in X]; H = [r.uniform(5.6, 7.4) for _ in range(n)]; G = rgb('#D9A66A')
    for k in range(n):
        a, b = (X[k], Y[k]), (X[k + 1], Y[k + 1]); h = H[k]; u = lambda q, v0, v1: cuv('jal', q, v0, q + .3, v1); P.q([(a[0], a[1] - 2.0, 0), (b[0], b[1] - 2.0, 0), (b[0], b[1] - .25, h * .42), (a[0], a[1] - .25, h * .42)], vary(G, .05)); P.q([(a[0], a[1] - .25, h * .42), (b[0], b[1] - .25, h * .42), (b[0], b[1], h), (a[0], a[1], h)], W1, u(k * .31 % .68, 0, 1)); P.q([(a[0], a[1], h), (b[0], b[1], h), (b[0], 4, h), (a[0], 4, h)], rgb('#EBC791')); hh = [H[k - 1] if k else 0, H[k + 1] if k < n - 1 else 0]
        for q, (p, o) in enumerate(((a, hh[0]), (b, hh[1]))): v = [(p[0], p[1], min(o, h)), (p[0], 4, min(o, h)), (p[0], 4, h), (p[0], p[1], h)]; o < h and P.q(v[::-1] if q == 0 else v, rgb('#C68A50'))
        e = .1; P.hull([(a[0] - e, a[1] - .1, h + e), (b[0] + e, b[1] - .1, h + e), (b[0] + e, 4, h + e), (a[0] - e, 4, h + e)])
    return P, 7
def dune():
    P = Piece(); n = 12; r = random.Random(4); J = [r.uniform(.85, 1.15) for _ in range(n)]; A = [[Vector((13 * q * J[k] * math.cos(6.28319 * k / n) + (1 - q) * 3, 6 * q * J[k] * math.sin(6.28319 * k / n), z)) for k in range(n)] for q, z in ((1, 0), (.8, 1.9), (.5, 3.8), (.16, 4.9))]; P.rings(A, [rgb('#E3C083'), rgb('#EBCB92'), rgb('#F1D8A4')], None, 1); P.q(A[-1], rgb('#F1D8A4'), None, 1); return P, 5
def pieces():
    for q in (0, 1): R.seed(12); bake('tow%d' % q, *ptower(q), 1.0, True, .8)
    bake('gtow', *gtower(), 1.2, True, .7); R.seed(2); bake('link', *link(), .4, False, .4)
    for q in (0, 1): R.seed(4); bake('home%d' % q, *home(q), 1.2, True, .85)
    R.seed(5); bake('barn', *barn(), 1.4, True, .7); bake('roof', *roof(), 1.2, False, .6); bake('green', *green(), .6, True, .7); bake('trac', *tractor(), .8, True, .8); bake('post', *post(), .9, True, .8); bake('tent', *tent(), 1.0, True, .7); bake('fence', *fence(), .5, True, .7)
    for q in (0, 1): R.seed(8); bake('mud%d' % q, *mudwall(q), .9, True, .8)
    R.seed(9); bake('basin', *basin(), .8, True, .7); bake('well', *ghalib(), .7, True, .8); bake('jal', *jal(), 2, True, .7); bake('dune', *dune(), 2, True, .5)
if __name__ == '__main__': run('dilam', sheet, pieces)
