# واحة الأحساء لعالمي «حبشة» و«ثلج مويه». الناتج ahsa.bin تقرؤه worlds/kit.js
#   python3 khabsa/kits/ahsa.py [مجلد الإخراج]      QUICK=1 للتجربة السريعة
# من صور حقيقية: أعمدة جبل القارة المطوية (أسفلها فاتح وأعلاها طبقات صدئة بارزة، ومنها ما رأسه كالفطر)، وممر القيصرية بأقواسه ونوافذه العالية ودكاكينه على الجانبين،
#   وسور قصر إبراهيم المسنّن وأبراجه المخروطية بقاعدة مدوّرة، وقبّته البيضاء الكبيرة بقباب صغيرة في أركانها.
# ومن الوصف المكتوب: رواق القيصرية الغربي بأقواس نصف دائرية على أعمدة مستطيلة. والباقي تقدير: العين ودرجها، والقناطر، والورشة، والبسطات، والعربة، وتوزيع البضاعة.
from forge import *
from nature import blob, bloom, blade, tuft, flower, stone as pebble
from dilam import mud
CR, TAN, RUST, RUST2 = rgb('#E9D2AC'), rgb('#DDA66C'), rgb('#C8743F'), rgb('#A9552C'); PL, PL2, PL3 = rgb('#E8CC9A'), rgb('#F3DFB8'), rgb('#C9A46C'); WHT, WHT2 = rgb('#FBF4E4'), rgb('#E9D3BE'); CUT = rgb('#75676B')
P1, P2, P3, P4 = rgb('#1E6A45'), rgb('#2F8B4C'), rgb('#58B04F'), rgb('#B0DA5C'); BK, BK2, BK3 = rgb('#9C6B40'), rgb('#6F4A2C'), rgb('#C29260'); KH, KH2, KH3 = rgb('#E6C67F'), rgb('#C79A4E'), rgb('#A3773A'); CL, CL2, CL3 = rgb('#C8693A'), rgb('#A94F28'), rgb('#E08E58'); PUR = rgb('#7E3F8F'); STN, STN2, STN3 = rgb('#D8CDB4'), rgb('#B9AB8E'), rgb('#94876E'); BL = rgb('#3E6FB8')

# ---------------------------------------------------------------- لوحة الألوان
def strata(S, x0, y0, x1, y1, pal, hh, cr):   # طبقات صخر طويلة متموّجة بارزة بعضها على بعض، من الأعلى إلى الأسفل
    S.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], mix(pal[-1], (.3, .15, .1), .45), .002); y = y0 - .03; N = 26
    while y < y1:
        h = R.uniform(*hh); q = max(0, (y - y0) / (y1 - y0)); c = vary(pal[min(len(pal) - 1, int(q * len(pal) + R.uniform(0, .5)))], .06); t = R.uniform(.03, .1); f, g = R.uniform(1.2, 2.6), R.uniform(0, 6); w = lambda x, d: max(y0, min(y1, y + d + .028 * math.sin(x * f + g) + .012 * math.sin(x * f * 3.1 + g))); X = [x0 + (x1 - x0) * k / N for k in range(N + 1)]; D = [h + R.uniform(-.018, .018) for _ in X]
        for k in range(N): a, b = X[k], X[k + 1]; cc = mix(c, W1, R.uniform(0, .07)); S.face([(a, w(a, .02), t), (b, w(b, .02), t), (b, w(b, D[k + 1] - .02), t), (a, w(a, D[k] - .02), t)], cc); S.face([(a, w(a, 0), 0), (b, w(b, 0), 0), (b, w(b, .02), t), (a, w(a, .02), t)], mix(c, W1, .15)); S.face([(a, w(a, D[k] - .02), t), (b, w(b, D[k + 1] - .02), t), (b, w(b, D[k + 1]), 0), (a, w(a, D[k]), 0)], c)
        y += h
    for _ in range(cr): x, y, l = R.uniform(x0 + .02, x1 - .08), R.uniform(y0, y1 - .3), R.uniform(.12, .42); d = R.uniform(.01, .028); S.poly([(x, y), (x + d, y + l * .3), (x + d * .4, y + l), (x - d * .6, y + l * .5)], mix(pal[-1], (.2, .08, .05), .55), .11)
def shaft(S, x0, y0, x1, y1):   # أسفل الجبل: صخر أملس فاتح بسيول رأسية وخطوط أفقية قليلة
    S.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], CR, .002); H = y1 - y0
    for _ in range(120): x, w, l = R.uniform(x0, x1), R.uniform(.03, .13), R.uniform(.25, .9) * H; y = R.uniform(y0 - .2, y1 - l * .6); c = mix(CR, R.choice((TAN, TAN, STN, W1, RUST)), R.uniform(.15, .5)); S.poly([(min(x1, max(x0, x + w * math.cos(6.28319 * k / 8))), min(y1, max(y0, y + l / 2 + l / 2 * math.sin(6.28319 * k / 8)))) for k in range(8)], c, .003 + R.random() * .004)
    for q, t in ((.0, .09), (.3, .05), (.72, .05)):
        y = y0 + q * H; N = 22
        for k in range(N): a, b = x0 + (x1 - x0) * k / N, x0 + (x1 - x0) * (k + 1) / N; w = lambda x: y + .03 * math.sin(x * 2.1 + q * 9); S.face([(a, w(a), t), (b, w(b), t), (b, w(b) + .07, .008), (a, w(a) + .07, .008)], mix(TAN, CR, .35 + q * .4))
    for _ in range(26): x, y, l = R.uniform(x0 + .03, x1 - .05), R.uniform(y0, y1 - .5), R.uniform(.3, .8); d = R.uniform(.008, .02); S.poly([(x, y), (x + d, y + l * .3), (x + d * .4, y + l), (x - d * .6, y + l * .5)], mix(TAN, BK2, .55), .1)
def shop(S, n, x, y, inside):   # واجهة دكان 2.6×3.2: لياسة وفتحة بإطار خشب ودرفتان، والبضاعة داخلها
    w, h = 1.5, 1.85; cell(n, x, y, w, h); mud(S, x - .02, y - .02, x + w + .02, y + h + .02, PL, 14); a, b, c, d = x + .16, y + .5, x + w - .16, y + h; S.block(a - .05, b - .05, c + .05, d, BK2, .06, .02); S.poly([(a, b), (c, b), (c, d), (a, d)], rgb('#4A3226'), .062)
    for s in (0, 1): u = a - .13 if s == 0 else c + .02; S.block(u, b + .02, u + .11, d, BK, .1, .02); [S.block(u + .02, b + .08 + k * .4, u + .09, b + .4 + k * .4, BK3, .02, .01, .1) for k in range(3)]
    S.block(x + .3, y + .2, x + w - .3, y + .38, BK2, .05, .02); S.block(x + .34, y + .235, x + w - .34, y + .345, KH, .02, .012, .05); [S.poly([(x + .46 + k * .145 - .05, y + .29), (x + .46 + k * .145, y + .25), (x + .46 + k * .145 + .05, y + .29), (x + .46 + k * .145, y + .33)], (RUST, P2)[k % 2], .072) for k in range(5)]
    inside(S, a, b, c, d)
def cloth(S, a, b, c, d):   # بشوت وشمغ وأقمشة
    S.block(a, b + .06, c, b + .09, BK3, .03, .01, .07); L = [rgb('#3A2A22'), WHT, rgb('#8A5A33'), rgb('#B5453B'), rgb('#2E5E7E'), KH, PUR]
    for k in range(6): u = a + .03 + k * (c - a - .06) / 6; w = (c - a) / 6 - .01; l = R.uniform(.5, .72); q = L[k % 7]; S.block(u, b + .08, u + w, b + .08 + l, q, .06, .02, .07); [S.poly([(u + w * j, b + .12), (u + w * j + .012, b + .12), (u + w * j + .02, b + .06 + l), (u + w * j, b + .06 + l)], mix(q, (0, 0, 0), .3), .135) for j in (.3, .66)]; k % 2 and S.block(u + .02, b + .08, u + w - .02, b + .12, YEL, .03, .01, .13)
    for k in range(4): u = a + .02 + k * (c - a - .04) / 4; [S.block(u, d - .1 - j * .075, u + (c - a) / 4 - .02, d - .032 - j * .075, vary(L[(k * 3 + j + 1) % 7], .08), .07, .015, .07) for j in range(3 + k % 2)]
def spice(S, a, b, c, d):   # تمر وبهارات: أكياس بأكوام، ورفوف
    [S.block(a, b + .3 + r * .24, c, b + .33 + r * .24, BK3, .05, .01, .07) for r in range(2)]
    for r in range(2):
        for k in range(6): u = a + .1 + k * (c - a - .1) / 6; S.block(u - .05, b + .14 + r * .24, u + .05, b + .3 + r * .24, (P2, RUST, YEL, CR, PUR, CL3)[(k + r * 2) % 6], .05, .02, .07); S.block(u - .05, b + .12 + r * .24, u + .05, b + .15 + r * .24, WHT, .06, .01, .07)
    for k in range(4):
        u = a + .15 + k * (c - a - .3) / 3; v = d - .2; q = (rgb('#7A3B1E'), YEL, rgb('#C23B22'), rgb('#6E8B3A'))[k]; ring = lambda z, m: [(u + z * math.cos(6.28319 * j / 9) * 1.05, v + z * math.sin(6.28319 * j / 9)) for j in range(9)]; S.poly(ring(.155, 0), KH2, .08); S.poly(ring(.13, 0), mix(q, (0, 0, 0), .25), .1); S.poly(ring(.09, 0), q, .12); S.poly(ring(.045, 0), mix(q, W1, .3), .14)
def craft(S, a, b, c, d):   # خوص وفخار ودلال
    for k, (u, v, r) in enumerate(((.2, .2, .15), (.55, .2, .13), (.93, .22, .16), (.36, .5, .13), (.76, .52, .13))):
        for j, z in enumerate((1, .74, .48, .22)): S.poly([(a + u + r * z * math.cos(6.28319 * i / 11), b + v + r * z * math.sin(6.28319 * i / 11)) for i in range(11)], ((KH, RUST, KH2, YEL), (KH, P2, KH, PUR))[k % 2][j], .08 + j * .012)
    S.block(a, d - .56, c, d - .52, BK3, .06, .01, .07)
    for k in range(5): u = a + .12 + k * (c - a - .24) / 4; r = .07 + (k % 2) * .02; S.poly([(u - r * .5, d - .02), (u - r, d - .16), (u - r * .75, d - .27), (u - r * .4, d - .32), (u - r * .55, d - .37), (u + r * .55, d - .37), (u + r * .4, d - .32), (u + r * .75, d - .27), (u + r, d - .16), (u + r * .5, d - .02)], (CL, CL3, rgb('#D9A63E'))[k % 3], .09); S.poly([(u - r * .9, d - .17), (u + r * .9, d - .17), (u + r * .85, d - .2), (u - r * .85, d - .2)], (WHT, CL2, CL2)[k % 3], .1)
def weave(S, n, x, y, w, h, c, c2, bands):   # خوص منسوج بخطوط ملوّنة ونقش معيّنات
    cell(n, x, y, w, h); S.poly([(x - .03, y - .03), (x + w + .03, y - .03), (x + w + .03, y + h + .03), (x - .03, y + h + .03)], mix(c2, BK2, .4), .003); g = .1
    for i in range(int(w / g) + 1):
        for j in range(int(h / g) + 1): u, v = x + i * g, y + j * g; q = (i + j) % 2; cc = next((b[2] for b in bands if b[0] <= (v - y) / h < b[1]), None); cc = vary(cc if cc and (i // 2 + j) % 2 == 0 else (c if q else mix(c, c2, .5)), .05); S.block(max(x - .02, u + .004), max(y - .02, v + (.022 if q else .004)), min(x + w + .02, u + g - .004), min(y + h + .02, v + g - (.022 if q else .004)), cc, .03 if q else .016, .012)
def sheet():
    S = Sheet(); S.poly([(-1, -1), (9, -1), (9, 9), (-1, 9)], PL, 0)
    cell('rku', 0, 0, 5, 1.75); strata(S, 0, 0, 5, 1.75, (RUST2, RUST2, RUST, RUST, mix(RUST, TAN, .5), RUST, TAN, mix(TAN, RUST, .25), TAN, TAN), (.055, .15), 40); cell('rkl', 0, 1.8, 5, 1.5); shaft(S, 0, 1.8, 5, 3.3)
    cell('plas', 5.1, 0, 2.9, 1.6); mud(S, 5.1, 0, 8.1, 1.6, PL, 16); [S.block(u - .05, 1.05, u + .05, 1.13, BK2, .12, .01) for u in (5.8, 7.3)]; [S.poly([(u - .045, .5), (u + .045, .5), (u + .045, .62), (u - .045, .62)], BK2, .03) for u in (5.45, 6.55, 7.65)]
    cell('dome', 5.1, 1.65, 2.9, .85); S.poly([(5.05, 1.6), (8.1, 1.6), (8.1, 2.5), (5.05, 2.5)], WHT, .01)
    for _ in range(60): u, v, q = R.uniform(5.1, 8), R.uniform(1.65, 2.5), R.uniform(.05, .17); S.poly([(min(8, max(5.1, u + q * 1.7 * R.uniform(.6, 1.3) * math.cos(6.28319 * k / 8))), min(2.5, max(1.65, v + q * R.uniform(.6, 1.3) * math.sin(6.28319 * k / 8)))) for k in range(8)], mix(WHT, R.choice((WHT2, WHT2, PL2)), R.uniform(.2, .8)), .011 + R.random() * .003)
    cell('beam', 5.1, 2.55, 2.9, .75); mud(S, 5.1, 2.55, 8.05, 3.3, PL3, 10); [S.block(5.1 + k * .29 + .06, 2.5, 5.1 + k * .29 + .2, 3.35, vary(BK, .08), .09, .03) for k in range(10)]
    shop(S, 'shA', 0, 3.35, cloth); shop(S, 'shB', 1.55, 3.35, spice); shop(S, 'shC', 3.1, 3.35, craft)
    weave(S, 'kha', 4.7, 3.35, 1.6, 1.3, KH, KH2, ((.1, .2, RUST), (.42, .58, PUR), (.8, .9, RUST))); weave(S, 'khb', 6.4, 3.35, 1.6, 1.3, rgb('#D9C06A'), P3, ((.2, .32, P1), (.68, .8, P1)))
    cell('saaf', 4.7, 4.7, 1.6, 1); S.poly([(4.68, 4.68), (6.32, 4.68), (6.32, 5.72), (4.68, 5.72)], KH3, .003); [S.poly([(u, v), (u + .03, v - .02), (u + R.uniform(-.06, .1), v + R.uniform(.2, .42)), (u - .02, v + .2)], vary(R.choice((KH, KH2, KH3, rgb('#B9B061'))), .1), .01 + v * .02) for v, u in sorted((R.uniform(4.62, 5.6), R.uniform(4.7, 6.28)) for _ in range(330))]
    cell('wood', 6.4, 4.7, 1.6, .5); [S.block(6.4 + k * .2 + .008, 4.68, 6.4 + k * .2 + .192, 5.22, vary((BK, BK3)[k % 3 == 1], .1), .05, .018) for k in range(8)]
    x, y, w, h = cell('door', 6.4, 5.25, .75, 1); S.block(x, y, x + w, y + h, BK2, .05, .02); [S.block(x + .05 + k * .33, y + .05, x + .37 + k * .33, y + h, BK, .04, .015, .05) for k in range(2)]; [S.block(x + .05, y + .12 + r * .28, x + w - .05, y + .19 + r * .28, BK2, .03, .01, .09) for r in range(3)]; [S.block(x + .1 + k * .11, y + .135 + r * .28, x + .13 + k * .11, y + .165 + r * .28, YEL, .03, .006, .12) for r in range(3) for k in range(6)]
    x, y, w, h = cell('lat', 7.2, 5.25, .8, .75); S.poly([(x - .02, y - .02), (x + w, y - .02), (x + w, y + h), (x - .02, y + h)], rgb('#4A3226'), .003); [S.block(x + k * .13 - .02, y - .02, x + k * .13 + .035, y + h, PL2, .05, .01) for k in range(7)]; [S.block(x - .02, y + k * .13 - .02, x + w, y + k * .13 + .035, PL2, .05, .01) for k in range(6)]
    cell('curb', 0, 5.25, 4, .45); S.courses(5.25, 5.7, 2, .28, .5, [STN, STN2, STN, mix(STN, CR, .5)], 0, .02, (.05, .09), 4.1); cell('stp', 0, 5.75, 4, .45); [S.block(k * .5 + .01, 5.76, k * .5 + .49, 6.19, vary((STN, mix(STN, W1, .4))[k % 2], .04), .05, .03) for k in range(-1, 9)]
    cell('bark', 0, 6.25, 4, .8); S.poly([(-.2, 6.25), (4.1, 6.25), (4.1, 7.05), (-.2, 7.05)], BK2, .004)
    for r in range(5):
        for k in range(-1, 15): a = k * .28 + (r % 2) * .14; b = 6.25 + r / 6.25 - .02; c = vary((BK, BK3)[(k + r) % 2], .1); S.face([(a + .03, b + .04, .03), (a + .25, b + .04, .03), (a + .14, b + .2, .1)], c); S.face([(a + .03, b + .04, .03), (a + .14, b + .2, .1), (a + .14, b + .22, .01), (a, b + .06, .01)], mix(c, BK2, .5)); S.face([(a + .25, b + .04, .03), (a + .28, b + .06, .01), (a + .14, b + .22, .01), (a + .14, b + .2, .1)], mix(c, BK2, .5))
    # طلاء جدار النقطة: طين يعلوه حزام أزرق، وبلاط الساحة حول العين
    cell('pots', 0, 7.1, 3, .8); S.poly([(-.05, 7.1), (3.05, 7.1), (3.05, 7.9), (-.05, 7.9)], CL, .003); [S.poly([(-.05, 7.1 + a), (3.05, 7.1 + a), (3.05, 7.1 + b), (-.05, 7.1 + b)], c, .01) for a, b, c in ((.12, .17, WHT), (.38, .44, CL2), (.5, .54, WHT))]; [S.poly([(k * .2, 7.32), (k * .2 + .1, 7.2), (k * .2 + .2, 7.32), (k * .2 + .1, 7.36)], CL2, .012) for k in range(-1, 16)]
    x, y, w, h = cell('white', 7.4, 7.4, .4, .4); S.poly([(x - .3, y - .3), (x + w + .3, y - .3), (x + w + .3, y + h + .3), (x - .3, y + h + .3)], W1, .3); return S

# ---------------------------------------------------------------- جبل القارة
def crag(P, x, y, pr, n=12, amp=.13, sx=1., sy=1., ink=.075, ph=0., top=None, jit=.045, face=1., rag=.0, rust=0):   # صخرة مطوية: حلقات (نصف قطر، ارتفاع). كل ثلاث زوايا فص بارز وبينها شق، كالأعمدة المتلاصقة. rag تفاوت ارتفاع القمة
    J, Z = [], []
    for k in range(n):
        if k % 3 == 0: e, z = R.uniform(.5, 1), R.uniform(-1, .4)
        J.append(1 - amp * 1.5 * R.uniform(.7, 1.1) if k % 3 == 2 and n > 6 else 1 + amp * e); Z.append(rag * z - (rag * .25 if k % 3 == 2 else 0))
    I = [[1 + R.uniform(-jit, jit) for _ in range(n)] for _ in pr]; zm = pr[-1][1]; z0 = pr[0][1]
    rg = lambda i, l=0: [Vector((x + (pr[i][0] * J[k] * I[i][k] + l) * math.cos(6.28319 * k / n + ph) * sx, y + (pr[i][0] * J[k] * I[i][k] + l) * math.sin(6.28319 * k / n + ph) * sy, pr[i][1] + Z[k] * max(0, (pr[i][1] - z0) / (zm - z0) * 2 - 1))) for k in range(n)]
    for i in range(len(pr) - 1):
        a, b = rg(i), rg(i + 1); lo = pr[i + 1][1] <= 3.35 and not rust; u0, u1 = (0, 3.3) if lo else (z0 - .6, zm) if rust else (3, max(9.5, zm)); v0, v1 = (max(0, min(1, (q[1] - u0) / (u1 - u0))) for q in (pr[i], pr[i + 1]))
        for k in range(n): m = (k + 1) % n; P.q([a[k], a[m], b[m], b[k]], W1, band('rkl' if lo else 'rku', k * 4.97 / n, 4.97 / n, v0, max(v1, v0 + .1)), 0, face)
    t = rg(len(pr) - 1)
    if top == CUT:   # رأس العمود حين يختفي السقف: صخرة مدوّرة بلون أعلى الجبل
        m = sum(t, Vector()) / n; up = lambda k, h: [m + (v - m) * k + Vector((0, 0, h + (.07 if q % 3 else -.05))) for q, v in enumerate(t)]; a, b = up(.8, .24), up(.42, .4); c = [mix(TAN, RUST, .35), mix(TAN, RUST, .7), mix(RUST, TAN, .25)]; X0, Y0, W0, H0 = CELL['rku']; w = lambda q: [((X0 + W0 / 2 + v.x * .5) / 8, (Y0 + H0 / 2 + v.y * .32) / 8) for v in q]
        for A, B, d in ((t, a, 0), (a, b, 1)): [P.q(q, W1 if d else mix(W1, RUST, .1), w(q), 0, .5) for q in ([A[k], A[(k + 1) % n], B[(k + 1) % n], B[k]] for k in range(n))]
        P.q(b, W1, w(b), 0, .5)
    else: P.q(t, top or mix(RUST, TAN, .35), None, 0, face)
    if ink: s = [i for i in range(len(pr)) if i in (0, len(pr) - 1) or len(pr) < 5 or i % 2 == 0]; E = [rg(i, ink) for i in s]; E[-1] = [v + Vector((0, 0, ink)) for v in E[-1]]; P.rings(E, ink=1); P.hull(E[-1])
def pillar(far=0):   # عمود المغارة من الأرض إلى مستوى القص، ونصف قطره 2.2
    P = Piece(); crag(P, 0, 0, [(2.36, 0), (2.12, .5), (2.0, 1.7), (2.06, 2.6), (2.1, 3.2)] if not far else [(2.3, 0), (2.05, 1.5), (2.1, 3.2)], 6 if far else 15, .085, top=CUT)
    if not far: [pebble(P, 2.3 * math.cos(a), 2.3 * math.sin(a), s, a, TAN, 5, random.Random(int(a * 9)), .05) for a, s in ((.7, .34), (3.9, .3))]
    return P, 3.2
def crown(kind):   # ما فوق العمود: يرتفع شقًّا ضيقًا ثم يتسع حتى يلتحم بجاره فيصير سقف المغارة، ويختفي عند دخولها
    P = Piece()
    if kind == 0: crag(P, 0, 0, [(2.0, 3.05), (2.3, 4.6), (2.9, 5.9), (4.0, 7.0), (4.3, 8.6), (4.1, 9.8), (2.9, 10.7)], 15, .1, ph=.2, rag=1.5)
    elif kind == 1: crag(P, 0, 0, [(2.0, 3.05), (2.4, 4.8), (3.2, 6.1), (4.2, 7.2), (4.0, 8.4), (2.7, 9.2)], 15, .1, ph=.5, rag=1.2); crag(P, .5, .3, [(1.6, 8.0), (1.3, 10.2), (1.35, 11.2), (2.2, 11.8), (2.3, 13.2), (1.3, 14)], 9, .1, 1.1, .95)
    else: crag(P, 0, 0, [(2.0, 3.05), (2.45, 4.5), (3.3, 5.7), (4.3, 6.8), (4.2, 8.2), (3.1, 9.1)], 15, .1, ph=.9, rag=1.4); crag(P, -1.4, .5, [(2.2, 8.0), (2.1, 10.6), (2.5, 11.4), (1.3, 12.4)], 9, .12, rag=.8)
    return P, 10
def cliff(far=0):   # جرف من أعمدة متلاصقة: واجهة الجبل خارج الحدود، وعرضه 12
    P = Piece(); L = ((-4.6, .3, 2.2, 9.5), (-1.9, -.8, 2.0, 12.6), (.9, .1, 2.4, 11), (3.6, -.6, 1.9, 13.6), (5.6, .8, 2.0, 9.2)); n = 5 if far else 9
    for k, (x, y, r, h) in enumerate(L):
        crag(P, x, y, [(r * 1.2, 0), (r, 1.6), (r * .96, 3.3), (r * 1.0, h * .62), (r * 1.2, h * .74), (r * 1.18, h * .9), (r * .7, h)] if not far else [(r * 1.2, 0), (r, h * .5), (r * 1.2, h * .8), (r * .7, h)], n, .12, ph=k * .7, ink=.09, rag=.9)
    crag(P, .4, 3.4, [(6, 0), (5.6, 5), (5.2, 10.2), (3, 12)], 7 if far else 9, .08, 1.12, .62, ink=.09, rag=1); return P, 13.6
def spire():   # صخرة برأس كالفطر، قائمة وحدها
    P = Piece(); crag(P, 0, 0, [(1.9, 0), (1.45, .8), (1.15, 2.6), (1.02, 4.2), (1.7, 4.9), (1.9, 6.1), (1.2, 7)], 10, .1); return P, 7
def boulder(): P = Piece(); crag(P, 0, 0, [(1.0, -.05), (1.1, .4), (1.0, .85), (.55, 1.3)], 9, .11, 1.12, .9, ink=.06, rag=.45, rust=1); return P, 1.3

# ---------------------------------------------------------------- قصر إبراهيم
def teeth(P, M, w, n, s=.34, c=PL2, t=.5):   # أسنان مثلثة على حافة السور
    for k in range(n):
        x = (k + .5) * w / n - w / 2; a = w / n * .5; p = [M @ Vector(v) for v in ((x - a, -t / 2, 0), (x + a, -t / 2, 0), (x, -t / 2, s), (x - a, t / 2, 0), (x + a, t / 2, 0), (x, t / 2, s))]; P.q([p[0], p[1], p[2]], c); P.q([p[4], p[3], p[5]], c); P.q([p[1], p[4], p[5], p[2]], c); P.q([p[3], p[0], p[2], p[5]], c)
        l = .06; e = [M @ Vector(v) for v in ((x - a, -t / 2 - l, 0), (x + a, -t / 2 - l, 0), (x, -t / 2 - l, s + l * 2.4), (x - a, t / 2 + l, 0), (x + a, t / 2 + l, 0), (x, t / 2 + l, s + l * 2.4))]; P.hull([e[0], e[1], e[2]]); P.hull([e[4], e[3], e[5]]); P.hull([e[1], e[4], e[5], e[2]]); P.hull([e[3], e[0], e[2], e[5]])
def qwall():   # وحدة سور طولها 4 وارتفاعها 5
    P = Piece(); clad(P, 0, 0, 0, 4, 1.0, 4.6, 'plas', .1, .6, W1, 0, 1, PL2); l = .075; [P.hull([Vector((x * s, -.5 * s - l * s, z)) for x, z in ((-2, 0), (2, 0), (2, 4.6), (-2, 4.6))]) for s in (1, -1)]; P.hull([Vector(v) for v in ((-2, -.5 - l, 4.6 + l), (2, -.5 - l, 4.6 + l), (2, .5 + l, 4.6 + l), (-2, .5 + l, 4.6 + l))]); P.box(T(0, 0, 0), 4.02, 1.3, .5, PL3, .95); teeth(P, T(0, 0, 4.58), 3.96, 7); return P, 5
def qtower(far=0):   # برج مخروطي بقاعدة مدوّرة وفتحات
    P = Piece(); n = 10 if far else 18; rg = lambda r, z, l=0: [Vector(((r + l) * math.cos(6.28319 * k / n), (r + l) * math.sin(6.28319 * k / n), z)) for k in range(n)]; pr = [(2.9, 0), (2.85, .9), (2.5, 1.15), (2.2, 3.4), (1.92, 5.8), (1.86, 6.7)]
    P.rings([rg(*p) for p in pr], [PL3] + [W1] * 5, lambda i, k: band('plas', k * .31, .45, i / 5, (i + 1) / 5) if i else None, 1); P.rings([rg(1.86, 6.7), rg(2.02, 6.74), rg(2.02, 7.1), rg(1.6, 7.1), rg(1.6, 6.7)], [PL2] * 4); P.q(rg(1.6, 6.7), PL3)
    for k in range(6 if far else 9): a = 6.28319 * (k + .5) / (6 if far else 9); teeth(P, T(1.82 * math.cos(a), 1.82 * math.sin(a), 7.08, a + math.pi / 2), 1.1 if not far else 1.4, 1, .42, PL2, .36)
    P.rings([rg(2.9, 0, .08), rg(2.85, .92, .08), rg(2.5, 1.2, .08), rg(2.2, 3.4, .08), rg(1.9, 6.7, .08), rg(2.02, 6.72, .08), rg(2.02, 7.18, .08)], ink=1); P.hull(rg(2.02, 7.18, .08))
    if not far: [P.box(T(2.02 * math.cos(a), 2.02 * math.sin(a), 5.2, a), .3, .34, .44, BK2) for a in (4.2, 5.2, 3.2)]
    return P, 7.5
def qdome():   # القبة البيضاء على قاعدتها، وقباب صغيرة في أركانها، وخلفها المنارة القصيرة
    P = Piece(); n = 20; clad(P, 0, 0, 0, 14, 14, 4.6, 'dome', 0, .2, W1, .1, 1, PL2); P.box(T(0, 0, 4.6), 14.3, 14.3, .35, WHT, 1, .09); clad(P, 0, 0, 4.9, 11.6, 11.6, .9, 'dome', .3, .24, W1, .09, 1, WHT2)
    for k in range(4):
        M = side(*((0, -7), (7, 0), (0, 7), (-7, 0))[k], 1.0, k)
        for j in range(4): u = -4.8 + j * 3.2; a = [M @ Vector((u + 1.05 * math.cos(math.pi * i / 8), 1.7 + 1.05 * math.sin(math.pi * i / 8), .03)) for i in range(9)] + [M @ Vector((u - 1.05, .2, .03)), M @ Vector((u + 1.05, .2, .03))]; P.q(a, mix(PL3, WHT2, .4), a=.4)
    pr = [(5.4, 0), (5.45, .7)] + [(5.3 * math.cos(a), .7 + 5.0 * math.sin(a)) for a in (.2, .45, .72, 1.0, 1.28)] + [(.25, 5.75)]; rg = lambda r, z, l=0: [Vector(((r + l) * math.cos(6.28319 * k / n), (r + l) * math.sin(6.28319 * k / n), 5.8 + z)) for k in range(n)]
    P.rings([rg(*p) for p in pr], W1, lambda i, k: band('dome', k * .4, .6, i / 8, (i + 1) / 8), 1); P.q(rg(*pr[-1]), WHT); E = [rg(r, z + (.1 if i > 5 else 0), .1) for i, (r, z) in enumerate(pr) if i != 1]; P.rings(E, ink=1); P.hull(E[-1]); lathe(P, 0, 0, 11.5, [(.1, 0), (.22, .3), (.06, .55), (.14, .75), (.02, 1.25)], YEL, 6, .05)
    for u, v in ((-4.9, -4.9), (4.9, -4.9), (4.9, 4.9), (-4.9, 4.9)): lathe(P, u, v, 5.7, [(.95, 0), (.92, .35), (.7, .75), (.3, 1.05)], WHT, 9, .08, WHT)
    lathe(P, 9.4, 4, 0, [(1.5, 0), (1.3, 7.6), (1.75, 7.8), (1.75, 9.2), (1.35, 9.3), (1.25, 9.6), (1.0, 11.6), (.5, 12.8), (.1, 13.4)], [W1 and WHT, BK3, BK, BK3, WHT, WHT, WHT, WHT], 12, .09, WHT); return P, 13
def qgate():   # باب السور: عقد وباب خشب. مغلق، زينة فقط
    P = Piece(); P.box(T(0, 0, 0), 4.6, 1.6, 5.4, PL2, .97, .08); teeth(P, T(0, 0, 5.38), 4.3, 6, .36, PL2, 1.2); M = side(0, -.8, 0, 0); a = [M @ Vector((1.35 * math.cos(math.pi * i / 10), 2.5 + 1.35 * math.sin(math.pi * i / 10), .02)) for i in range(11)] + [M @ Vector((-1.35, 0, .02)), M @ Vector((1.35, 0, .02))]; P.q(a, PL3); plate(P, side(0, -.8, .02, 0), 2.1, 3.0, 'door', .1, .03); return P, 5.8

# ---------------------------------------------------------------- القيصرية
def shopm(n, awn):   # وحدة دكان 2.6: الواجهة المرسومة، ودكّة خشب عليها بضاعة، ومظلة خوص أو قماش
    P = Piece(); plate(P, side(0, 0, 0, 0), 2.6, 3.2, n, .02, 0, .5); P.box(T(0, -.2, 0), 2.1, .42, .34, BK, 1, .045); P.box(T(0, -.2, .34), 2.2, .5, .06, BK3)
    if n == 'shA': [P.box(T(x, -.2, .4 + k * .13), .5, .36, .12, c, 1, .03 if k == 0 else 0) for x, cs in ((-.7, (RUST, WHT, PUR)), (-.1, (BL, KH)), (.62, (rgb('#B5453B'), WHT, P2, KH))) for k, c in enumerate(cs)]
    elif n == 'shB': [lathe(P, x, -.2, .4, [(.2, 0), (.26, .24)], KH2, 6, .035, KH2) or lathe(P, x, -.2, .62, [(.22, 0), (.03, .2)], c, 6, 0, c) for x, c in ((-.75, rgb('#7A3B1E')), (-.2, YEL), (.35, rgb('#C23B22')), (.85, rgb('#6E8B3A')))]
    else: [lathe(P, x, -.2, .4, [(r * .6, 0), (r, r * .8), (r * .5, r * 1.8), (r * .65, r * 2.1)], c, 6, .035, DARK) for x, r, c in ((-.7, .18, CL), (.8, .19, CL3))]; lathe(P, .1, -.2, .4, [(.2, 0), (.29, .32)], KH, 7, .035, KH3)
    if awn:
        A = [Vector(v) for v in ((-1.05, -.02, 2.46), (1.05, -.02, 2.46), (1.05, -.82, 2.12), (-1.05, -.82, 2.12))]; u = uv(awn, .05, .1, .95, .5); P.q([A[3], A[2], A[1], A[0]], W1, u); P.q(A, KH3); D = Vector((0, 0, -.16)); P.q([A[3] + D, A[2] + D, A[2], A[3]], W1, uv(awn, .05, .55, .95, .7)); l = .05; e = [Vector(v) for v in ((-1.05 - l, 0, 2.46 + l), (1.05 + l, 0, 2.46 + l), (1.05 + l, -.82 - l, 2.12 + l), (-1.05 - l, -.82 - l, 2.12 + l), (-1.05 - l, -.82 - l, 1.96 - l), (1.05 + l, -.82 - l, 1.96 - l))]; P.hull([e[3], e[2], e[1], e[0]]); P.hull([e[4], e[5], e[2], e[3]]); P.hull([e[4], e[3], e[0]]); P.hull([e[2], e[5], e[1]])
    return P, 3.2
def archw(P, w, t, z0, r, h, c=PL, n=8, rim=PL2):   # جدار عرضه w فيه عقد نصف دائري نصف قطره r ومركزه z0، وأعلاه h
    f, b = -t / 2, t / 2; pt = [(r * math.cos(math.pi * i / n), z0 + r * math.sin(math.pi * i / n)) for i in range(n + 1)]; top = lambda x: max(-w / 2, min(w / 2, x * (w / 2) / r))
    for y, s in ((f, 1), (b, -1)):
        for i in range(n): (x0, q0), (x1, q1) = pt[i], pt[i + 1]; p = [Vector((x0, y, q0)), Vector((top(x0), y, h)), Vector((top(x1), y, h)), Vector((x1, y, q1))]; P.q(p if s > 0 else p[::-1], c)
        for q in (1, -1): p = [Vector((q * r, y, z0)), Vector((q * w / 2, y, z0)), Vector((q * w / 2, y, h))]; P.q(p if s * q > 0 else p[::-1], c); e = [Vector((q * (r - .05), y - .06 * s, z0)), Vector((q * w / 2, y - .06 * s, z0)), Vector((q * w / 2, y - .06 * s, h + .06))]; P.hull(e if s * q > 0 else e[::-1])
        R2 = r + .16; o = [(R2 * math.cos(math.pi * i / n), z0 + R2 * math.sin(math.pi * i / n)) for i in range(n + 1)]; e = y - .05 * s
        for i in range(n): p = [Vector((pt[i][0], e, pt[i][1])), Vector((o[i][0], e, o[i][1])), Vector((o[i + 1][0], e, o[i + 1][1])), Vector((pt[i + 1][0], e, pt[i + 1][1]))]; P.q(p if s > 0 else p[::-1], rim)
    for i in range(n): p = [Vector((pt[i][0], f - .05, pt[i][1])), Vector((pt[i + 1][0], f - .05, pt[i + 1][1])), Vector((pt[i + 1][0], b + .05, pt[i + 1][1])), Vector((pt[i][0], b + .05, pt[i][1]))]; P.q(p, mix(c, PL3, .45))
    P.q([Vector(v) for v in ((-w / 2, f, h), (w / 2, f, h), (w / 2, b, h), (-w / 2, b, h))], rim); l = .06; q = [Vector(v) for v in ((-w / 2, f - l, z0), (w / 2, f - l, z0), (w / 2, f - l, h + l), (-w / 2, f - l, h + l), (-w / 2, b + l, z0), (w / 2, b + l, z0), (w / 2, b + l, h + l), (-w / 2, b + l, h + l))]
    P.hull([q[3], q[2], q[6], q[7]]); s = .05; ip = [((r - s) * math.cos(math.pi * i / n), z0 + (r - s) * math.sin(math.pi * i / n)) for i in range(n + 1)]
    for i in range(n): P.hull([Vector((ip[i][0], f - l - .04, ip[i][1])), Vector((top(pt[i][0]), f - l, h + l)), Vector((top(pt[i + 1][0]), f - l, h + l)), Vector((ip[i + 1][0], f - l - .04, ip[i + 1][1]))]); P.hull([Vector((ip[i + 1][0], b + l + .04, ip[i + 1][1])), Vector((top(pt[i + 1][0]), b + l, h + l)), Vector((top(pt[i][0]), b + l, h + l)), Vector((ip[i][0], b + l + .04, ip[i][1]))])
def bay():   # فتحة من الرواق: عقد نصف دائري بين عمودين، عرضها 3.6 والعمود نصفه في كل فتحة
    P = Piece(); archw(P, 3.6, .7, 2.35, 1.35, 4.35, PL)
    for s in (-1, 1): clad(P, s * 1.575, 0, 0, .45, .8, 2.36, 'plas', .2 + s, .5, W1, 0, 1, None, .7); P.box(T(s * 1.575, 0, 0), .47, .96, .3, PL3); P.box(T(s * 1.575, 0, 2.24), .47, .94, .16, PL2)
    [P.hull([Vector(v) for v in ((s * 1.29, y0, 0), (s * 1.29, y1, 0), (s * 1.29, y1, 2.4), (s * 1.29, y0, 2.4))][::(1 if s > 0 else -1)]) for s, y0, y1 in ((1, .46, -.46), (-1, .46, -.46))]; [P.hull([Vector(v) for v in ((s * 1.8, y, 0), (s * 1.29, y, 0), (s * 1.29, y, 2.4), (s * 1.8, y, 2.4))][::(1 if s * y > 0 else -1)]) for s in (-1, 1) for y in (-.46, .46)]
    P.box(T(0, 0, 4.32), 3.6, .95, .2, PL2, 1, .05); teeth(P, T(0, 0, 4.5), 3.6, 6, .3, PL2, .4); [P.q([Vector((x + u, y, 3.95 + v)) for u, v in ((-.13, -.12), (.13, -.12), (0, .16))][::(1 if y < 0 else -1)], BK2, a=0) for x in (-1.35, 1.35) for y in (-.38, .38)]; return P, 5
def arc():   # عقد داخل الممر: يبقى ظاهرًا إذا اختفى السقف
    P = Piece(); archw(P, 3.2, .5, 2.75, 1.42, 4.5, PL, 8); [P.box(T(s * 1.5, 0, 0), .2, .62, 2.76, PL2) for s in (-1, 1)]; lantern(P, 0, 0, 3.55); return P, 4.5
def lantern(P, x, y, z): beam(P, (x, y, z), (x, y, z + .6), .02, BK2, 0); lathe(P, x, y, z - .34, [(.05, 0), (.13, .06), (.13, .3), (.18, .33), (.04, .44)], [BK2, YEL, BK2, BK2], 6, .035, BK2)
def lamp():   # فانوس على وتد للمغارة
    P = Piece(); beam(P, (0, 0, 0), (0, -.02, 1.5), .045, BK2, .035); beam(P, (0, -.02, 1.45), (0, -.4, 1.55), .03, BK2, .03); lantern(P, 0, -.38, 1.35); return P, 1.6
def cube():   # كتلة دكاكين: صندوق لياسة طوله وعرضه وارتفاعه 1، وأعلاها مقصوص بحافة فاتحة كأعمدة المغارة
    P = Piece(); clad(P, 0, 0, 0, 1, 1, 1, 'plas', .3, 2.4, W1, 0, 1, PL2, .3); q = lambda k: [Vector((x * k, y * k, 1)) for x, y in ((-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5))]; P.f.pop(); P.rings([q(1), q(.9)], PL2, ao=0); P.q(q(.9), mix(PL3, CUT, .55), None, 0, 0); return P, 1
def rtop():   # سطح كتلة الدكاكين 5.2×5.2 فوق 3.2: حافة وملقف هواء وحصير
    P = Piece(); clad(P, 0, 0, 3.15, 5.2, 5.2, .75, 'plas', .1, .5, W1, .07, 1, PL2, 1, 0, .4); P.box(T(0, 0, 3.9), 4.6, 4.6, .02, PL3); [P.box(T(x, y, 3.9), a, b, .28, PL2, 1, .05) for x, y, a, b in ((0, -2.5, 5.2, .2), (0, 2.5, 5.2, .2), (-2.5, 0, .2, 4.8), (2.5, 0, .2, 4.8))]
    clad(P, 1.2, .9, 3.9, 1.1, 1.1, 1.3, 'plas', .7, .5, W1, .06, .94, PL2); plate(P, side(1.2, .34, 4.45, 0), .7, .55, 'lat', .03, 0); plate(P, side(.65, .9, 4.45, 3), .7, .55, 'lat', .03, 0); M = T(-1.0, -.7, 3.93, .3); P.q([M @ Vector(v) for v in ((-1, -.7, 0), (1, -.7, 0), (1, .7, 0), (-1, .7, 0))], W1, uv('kha')); return P, 5.2
def rvault():   # سقف الممر 3.2×3.2: جدار نوافذ مرتفع وفوقه خشب
    P = Piece(); [clad(P, s * 1.65, 0, 3.15, .3, 3.2, 1.55, 'plas', .4, .5, W1, 0, 1, PL2, 1, 0, .5) for s in (-1, 1)]; [plate(P, side(s * 1.8, y, 3.95, 1 if s > 0 else 3), .5, .5, 'lat', .03, 0) for s in (-1, 1) for y in (-.8, .8)]
    A = lambda z, o: [Vector(v) for v in ((-1.95 - o, -1.6, z), (1.95 + o, -1.6, z), (1.95 + o, 1.6, z), (-1.95 - o, 1.6, z))]; P.q(A(4.86, 0), W1, uv('saaf')); P.q(A(4.68, 0)[::-1], W1, uv('beam')); [P.q([A(4.68, 0)[i], A(4.68, 0)[j], A(4.86, 0)[j], A(4.86, 0)[i]], BK) for i, j in ((1, 2), (3, 0))]
    P.hull(A(4.93, .07)); [P.hull([A(4.6, .07)[i], A(4.6, .07)[j], A(4.93, .07)[j], A(4.93, .07)[i]]) for i, j in ((1, 2), (3, 0))]; [beam(P, (s * 1.95, y, 4.62), (s * 2.3, y, 4.62), .06, BK2, .035) for s in (-1, 1) for y in (-1.2, -.4, .4, 1.2)]; return P, 5
def rport():   # سقف الرواق: عمقه 3.4 وطوله 3.6
    P = Piece(); P.box(T(0, 0, 4.1), 3.6, 3.5, .3, PL2, 1, 0, None, True); P.box(T(0, 0, 4.4), 3.6, 3.4, .02, PL3); A = [Vector(v) for v in ((-1.8, -1.7, 4.09), (1.8, -1.7, 4.09), (1.8, 1.7, 4.09), (-1.8, 1.7, 4.09))]; P.q(A[::-1], W1, uv('beam')); return P, 4.5

# ---------------------------------------------------------------- العين والسواقي
def ain():   # حوض العين: ماء نصف قطره 3.2، ودرجتان من الداخل وحافة حجر، وفم قناة، وعتبتان من الخارج
    P = Piece(); n = 24; rg = lambda r, z: [Vector((r * math.cos(6.28319 * k / n), r * math.sin(6.28319 * k / n), z)) for k in range(n)]; w = 6.283 * 3.8 / n
    pr = [(4.3, -.02), (4.3, .2), (3.98, .2), (3.98, .72), (3.5, .72), (3.5, .5), (3.16, .5), (3.16, .3), (2.7, .3), (2.7, .1)]; P.rings([rg(*p) for p in pr], W1, lambda i, k: band(('curb', 'stp')[i % 2], k * w * .5, w * .5) if i < 7 else band('stp', k * .3, .4), 0); P.q(rg(2.7, .1), rgb('#2A8C8C'), a=0); e = .075; P.rings([rg(4.3 + e, -.02), rg(4.3 + e, .2 + e), rg(3.98 + e, .28), rg(3.98 + e, .72 + e), rg(3.46, .78)], ink=1)
    for a in (0, 2.1, 4.2): M = T(3.74 * math.cos(a), 3.74 * math.sin(a), .72, a); clad(P, 3.74 * math.cos(a), 3.74 * math.sin(a), .7, .6, .6, .42, 'curb', a, .5, W1, .05, .9, STN); lathe(P, 3.74 * math.cos(a), 3.74 * math.sin(a), 1.12, [(.2, 0), (.32, .22), (.18, .42), (.22, .5)], CL, 8, .045, CL2)
    return P, 1.6
def curb():   # متران من حافة الساقية: حجر وطين وعشب من جهة البر (+x). تُصفّ الحافتان وحدهما فتُفتح عند التقاء ساقيتين
    P = Piece(); r = random.Random(4); clad(P, 0, 0, 0, .3, 2.0, .34, 'curb', .3, .5, W1, 0, .9, STN, .8); l = .055; q = [Vector(v) for v in ((.15 + l, -1, 0), (.15 + l, 1, 0), (.12 + l, 1, .34 + l), (.12 + l, -1, .34 + l), (-.13 - l, 1, .34 + l), (-.13 - l, -1, .34 + l), (-.15 - l, 1, 0), (-.15 - l, -1, 0))]; [P.hull(f) for f in ([q[0], q[1], q[2], q[3]], [q[3], q[2], q[4], q[5]], [q[5], q[4], q[6], q[7]])]
    for k in range(4): blade(P, .2 + r.random() * .14, -.8 + k * .5 + r.random() * .2, r.random() * 6, .3 + r.random() * .26, .05, .16, P2, P3)
    return P, .4
def terr():   # مصطبة خارج الحدود: جدار حجر وطين قدّامها، وسطحها أخضر. 10×6 وارتفاعها 1.1
    P = Piece(); clad(P, 0, 0, 0, 10, 6, 1.1, 'curb', .1, .25, W1, .07, .98, P2); P.box(T(0, -2.8, 1.08), 9.9, .35, .12, STN); r = random.Random(6)
    for k in range(12): blade(P, -4.8 + k * .85 + r.random() * .3, -2.5 + r.random() * .5, r.random() * 6, .5 + r.random() * .4, .09, .3, P2, P3)
    return P, 1.1
def bridge():   # قنطرة جذوع نخل عرضها 3.2 وطولها فوق الماء 2.6، ودرابزين حبل منخفض
    P = Piece(); 
    for k in range(8): P.box(T(-1.42 + k * .405, 0, -.03), .385, 2.64, .15 + (k % 3) * .012, vary((BK, BK3)[k % 2], .07))
    P.rings([[Vector((x * 1.68, y * 1.38, z)) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z in (-.02, .2)], ink=1)
    [P.box(T(0, s * 1.05, .08), 3.24, .2, .12, BK2, 1, .04) for s in (-1, 1)]
    for s in (-1, 1): [P.box(T(s * 1.6, y, 0), .15, .15, .74, BK, .85, .04) for y in (-1.15, 1.15)]; beam(P, (s * 1.6, -1.2, .6), (s * 1.6, 1.2, .6), .045, KH2, .035)
    return P, .8

# ---------------------------------------------------------------- الزرع
def nakhl(far=0, H=6.2):   # نخلة حساوية: جذع مائل طويل، وسعف كثيف متدلٍّ تلمع أطرافه، وعذوق حمراء. far=1 متوسطة، 2 بعيدة
    P = Piece(); n = (7, 4, 3)[far]; seg = (6, 2, 1)[far]; bx = lambda t: .75 * t * t; rad = lambda t: .25 - .08 * t + .08 * max(0, 1 - t * 7); rg = lambda t, l=0: [Vector((bx(t) + (rad(t) + l) * math.cos(6.28319 * k / n), (rad(t) + l) * math.sin(6.28319 * k / n), t * H)) for k in range(n)]
    P.rings([rg(i / seg) for i in range(seg + 1)], W1, lambda i, k: band('bark', i * .7 + k * .28, .36, 0, 1), 1); far < 2 and P.rings([rg(i / max(1, seg // 2), .05) for i in range(max(1, seg // 2) + 1)], ink=1)
    top = Vector((bx(1), 0, H)); N = (16, 12, 9)[far]; m = (4, 3, 1)[far]
    for f in range(N):
        a = 6.28319 * f / N + R.uniform(-.12, .12); j = f % 3; up = ((.78, .36, -.05), (.7, .3, -.1), (.5, .18, -.16))[far][j] + R.uniform(-.06, .06); L = (2.15, 2.5, 2.2)[j] * (1.04 if far else 1); d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-math.sin(a), math.cos(a), 0)); c0 = (P3, P2, P1)[j]; sp = lambda t: top + d * (L * t * (1 - .14 * t)) + Vector((0, 0, L * (up * t * 1.7 - (.66 + up * .8) * t * t)))
        if far == 2:
            A, B, C = sp(0), sp(.52), sp(1); s = s * 1.35; c0 = mix(c0, P4, .12); [P.q(q, c0, a=.4) for q in ([A, B + s * .42 + Vector((0, 0, -.12)), C, B + Vector((0, 0, .12))], [A, B + Vector((0, 0, .12)), C, B - s * .42 + Vector((0, 0, -.12))])]; P.q([A, B - s * .42 + Vector((0, 0, -.12)), C, B + s * .42 + Vector((0, 0, -.12))], mix(c0, (0, .12, .08), .4), a=.3); continue
        for i in range(m):
            t0, t1 = i / m, (i + 1) / m; A0, A1 = sp(t0), sp(t1); w = (.72 if far else .56) * math.sin(math.pi * min(1, .2 + t0 * .8)) ** .7; c = vary(mix(c0, P4, .06 + .42 * t0 * t0 + .1 * (j == 0)), .05)
            for g in (-1, 1):
                tip = A1 + (A1 - A0) * (.1 if far else .42) + s * g * w + Vector((0, 0, -w * .5)); q = [A0, tip, A1]; nn = (tip - A0).cross(A1 - A0).normalized(); dn = nn * (-.018 if nn.z > 0 else .018); q = q if g < 0 else q[::-1]; P.q(q, c, a=.5); P.q([v + dn * 2 for v in q[::-1]], mix(c, P1, .45), a=.3)
                if not far: e = (tip - A0).normalized() * .05 + s * g * .014; M = [A0 - d * .02 + dn, tip + e + dn, A1 + d * .05 + dn]; M = M if g < 0 else M[::-1]; P.q(M, None); P.q(M[::-1], None)
    if far == 0:
        for k in range(5): a = 6.28 * k / 5 + .4; x, y = top.x + .42 * math.cos(a), .42 * math.sin(a); blob(P, x, y, H - .5, .18, .18, .36, 5, 3, 'white', (rgb('#C9471F'), rgb('#E08A2C'))[k % 2], .12, .045)
        for k in range(6): a = 6.28 * k / 6; d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-math.sin(a), math.cos(a), 0)) * .12; o = Vector((top.x, 0, H - .25)); t = o + d * .75 + Vector((0, 0, -1.25)); q = [o + d * .16 - s * .5, o + d * .16 + s * .5, t + s * .6, t - s * .6]; P.q(q, KH3, a=.6); P.q(q[::-1], KH3, a=.6)
    elif far == 1: blob(P, top.x, 0, H - .4, .42, .42, .34, 5, 2, 'white', rgb('#C96A2A'), 0, 0)
    return P, H + 1.3
def fasil(far=0):   # فسيلة قصيرة: مروحة سعف من الأرض
    P = Piece(); N = 5 if far else 8
    for f in range(N):
        a = 6.28319 * f / N + R.uniform(-.2, .2); L = R.uniform(.95, 1.25); d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-math.sin(a), math.cos(a), 0)); up = R.uniform(.9, 1.25); sp = lambda t: d * (L * t * .8) + Vector((0, 0, L * (up * t * 1.5 - .8 * t * t))); A, B, C = sp(0), sp(.55), sp(1); w = .22; c = (P2, P3)[f % 2]; dn = Vector((0, 0, -.09))
        [P.q(q, x, a=.5) for q, x in (([A, B + s * w + dn, C, B], c), ([A, B, C, B - s * w + dn], mix(c, P4, .25)), ([A, B - s * w + dn, C, B + s * w + dn], mix(c, P1, .5)))]
    return P, 1.3
def rice(far=0):   # حزمة أرز حساوي: أوراق مقوّسة طويلة وسنابل مائلة إلى الحمرة. تغطي من يدخلها
    P = Piece(); r = random.Random(5); N = 6 if far else 14; G, G2 = rgb('#6FB343'), rgb('#C6DC62')
    for k in range(N): a = r.random() * 6.28; q = r.random() * .5; blade(P, q * math.cos(a), q * math.sin(a), a + r.uniform(-.8, .8), 1.2 + r.random() * .42, .1 if far else .055, .5 + r.random() * .3, vary(mix(G, P2, r.random() * .6), .06), G2)
    for k in range(3 if far else 6):
        a = r.random() * 6.28; q = r.random() * .42; d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-math.sin(a), math.cos(a), 0)) * (.1 if far else .065); o = Vector((q * math.cos(a), q * math.sin(a), 0)); h = 1.45 + r.random() * .25; A = o + d * .16 + Vector((0, 0, h)); B = o + d * .42 + Vector((0, 0, h + .02)); C = o + d * .62 + Vector((0, 0, h - .32)); c = (rgb('#CF9A48'), rgb('#B8693A'), rgb('#E2B855'))[k % 3]; u = Vector((0, 0, .05))
        P.q([A, B - s, C, B + s], c, a=.3); P.q([A, B + s, C, B - s], mix(c, BK2, .35), a=.3)
        if not far: P.q([o, A + s * .16, A - s * .16], P3, a=.4); P.q([o, A - s * .16, A + s * .16], P3, a=.4)
    return P, 1.7
def alfa(far=0):   # برسيم طويل بزهر بنفسجي
    P = Piece(); c = rgb('#3F9A45'); blob(P, 0, 0, .62, .66, .62, .66, 5 if far else 7, 2 if far else 3, 'white', c, .14, .05); 
    if far: P.q([Vector((-.3, 0, 1.24)), Vector((.0, -.2, 1.3)), Vector((.3, .1, 1.24)), Vector((0, .25, 1.3))], PUR, a=0); return P, 1.4
    blob(P, .22, .12, 1.14, .36, .34, .34, 6, 3, 'white', mix(c, P4, .3), .14, .045); blob(P, -.28, -.1, 1.02, .34, .34, .32, 6, 3, 'white', mix(c, P3, .5), .14, .045); r = random.Random(2)
    for k in range(9): a = 6.283 * k / 9; q = .28 + .34 * r.random(); x, y = q * math.cos(a), q * math.sin(a); z = 1.36 - q * .55; M = T(x, y, z, a, .3); [P.q([M @ Vector(v) for v in f], (PUR, rgb('#A566B5'))[k % 2], a=0) for f in (((-.07, 0, .06), (0, -.07, .06), (.07, 0, .06), (0, 0, .24)), ((.07, 0, .06), (0, .07, .06), (-.07, 0, .06), (0, 0, .24)))]
    return P, 1.5

def lime(far=0):   # شجرة ليمون وأترنج تحت النخل
    P = Piece(); lathe(P, 0, 0, 0, [(.2, 0), (.13, .3), (.11, 1.2)], BK2, 5 if far else 6, 0 if far else .05, BK2); c = rgb('#2E7F42')
    if far: blob(P, 0, 0, 1.8, 1.05, 1.0, .85, 6, 3, 'white', c, .12, .07); return P, 2.8
    for x, y, z, r, k in ((.05, 0, 2.0, .92, .12), (-.6, -.2, 1.55, .6, 0), (.58, -.25, 1.5, .58, .05), (.1, .6, 1.55, .58, 0)): blob(P, x, y, z, r, r, r * .85, 7, 4, 'white', mix(c, P4, k), .13, .06, .45)
    [ball(P, x, y, z, .12, (YEL, rgb('#F2A32C'))[i % 2]) for i, (x, y, z) in enumerate(((.3, -.85, 2.0), (-.45, -.72, 1.7), (.85, -.2, 1.75), (-.2, -.6, 2.45), (-.95, .1, 1.7), (.4, .8, 2.1), (.62, -.75, 1.45)))]; return P, 2.8

# ---------------------------------------------------------------- الورشة والبسطات والعربة والخوص
def mat(n):   # حصير خوص منشور على عود: عرضه 2.7 وارتفاعه 2.1
    P = Piece(); [beam(P, (s * 1.32, 0, 0), (s * 1.3, 0, 2.12), .06, BK, .04) for s in (-1, 1)]; beam(P, (-1.5, 0, 2.06), (1.5, 0, 2.06), .05, BK3, .04)
    for s in (1, -1): p = [Vector((x, -.05 * s, z)) for x, z in ((-1.2, .16), (1.2, .16), (1.2, 2.04), (-1.2, 2.04))]; P.q(p if s > 0 else p[::-1], W1, uv(n)); e = [Vector((x, -.02 * s, z)) for x, z in ((-1.26, .1), (1.26, .1), (1.26, 2.1), (-1.26, 2.1))]; P.hull(e if s > 0 else e[::-1])
    [P.q([Vector((x - .04, -.055 * s, .16)), Vector((x + .04, -.055 * s, .16)), Vector((x, -.055 * s, .02))][::s], KH2) for x in (-1, -.6, -.2, .2, .6, 1) for s in (1, -1)]; return P, 2.1
def arpost():   # أعمدة العريش وأرضيته، وعجلة الفخار
    P = Piece(); [beam(P, (x * 4.2, y * 2.4, 0), (x * 4.2, y * 2.4, 2.75), .13, BK, .05) for x in (-1, 1) for y in (-1, 1)]; M = T(-1.6, .1, .025, .1); P.q([M @ Vector(v) for v in ((-1.7, -1.1, 0), (1.7, -1.1, 0), (1.7, 1.1, 0), (-1.7, 1.1, 0))], W1, uv('kha'))
    lathe(P, 2.4, -.2, 0, [(.5, 0), (.5, .16), (.14, .22), (.14, .55), (.46, .6), (.46, .72)], [BK2, BK3, BK, BK3, BK3], 10, .05, BK3); lathe(P, 2.4, -.2, .72, [(.2, 0), (.27, .18), (.16, .36), (.2, .42)], CL3, 9, .04, CL2); P.box(T(3.2, -.2, 0), .5, .5, .4, BK, 1, .045); return P, 2.8
def arroof():   # سقف العريش من سعف، يختفي فوق من يقف تحته
    P = Piece(); X, Y = (-4.8, -1.6, 1.6, 4.8), (-3, 0, 3); z = lambda i, j: 2.86 + (.22 if j == 1 else 0) - (.06 if i in (1, 2) and j != 1 else 0); V3 = lambda i, j, o=0: Vector((X[i], Y[j], z(i, j) + o))
    for i in range(3):
        for j in range(2): q = [V3(i, j, .16), V3(i + 1, j, .16), V3(i + 1, j + 1, .16), V3(i, j + 1, .16)]; P.q(q, W1, uv('saaf')); P.q([v - Vector((0, 0, .16)) for v in q[::-1]], KH3)
    B = [(0, 0), (1, 0), (2, 0), (3, 0), (3, 1), (3, 2), (2, 2), (1, 2), (0, 2), (0, 1)]; l = .07
    for k in range(len(B)):
        a, b = V3(*B[k]), V3(*B[(k + 1) % len(B)]); P.q([a + Vector((0, 0, -.12)), b + Vector((0, 0, -.12)), b + Vector((0, 0, .16)), a + Vector((0, 0, .16))], W1, band('saaf', k * .3, 1.2, 0, .4)); o = lambda v: Vector((v.x + l * (1 if v.x > 0 else -1), v.y + l * (0 if v.y == 0 else 1 if v.y > 0 else -1), v.z)); P.hull([o(a) + Vector((0, 0, -.2)), o(b) + Vector((0, 0, -.2)), o(b) + Vector((0, 0, .16 + l)), o(a) + Vector((0, 0, .16 + l))])
    [beam(P, (x, -3.15, 2.76), (x, 3.15, 2.76), .07, BK, 0) for x in (-4.2, 0, 4.2)]; return P, 3.2
def kiln():   # فرن فخار: قبة طين سوداء الفم وفتحة دخان
    P = Piece(); lathe(P, 0, 0, 0, [(1.66, 0), (1.62, .7), (1.36, 1.5), (.86, 2.1), (.42, 2.36), (.42, 2.6)], [PL3, PL, PL, PL, mix(PL3, BK2, .5)], 14, .08, DARK); M = side(0, -1.56, 0, 0); a = lambda r, h, z: [M @ Vector((r * math.cos(math.pi * i / 6), h + r * math.sin(math.pi * i / 6), z)) for i in range(7)] + [M @ Vector((-r, 0, z)), M @ Vector((r, 0, z))]; P.q(a(.62, .5, .12), mix(PL2, BK2, .2)); P.q(a(.46, .42, .15), rgb('#3A2018')); P.q(a(.26, .16, .18), RUST); P.q(a(.13, .08, .21), YEL)
    [beam(P, (.9 + k * .16, -1.9, .1 + (k % 2) * .14), (1.7 + k * .1, -1.6, .1 + (k % 2) * .14), .08, BK2, .035) for k in range(4)]; return P, 2.6
def rack():   # رفّان خشب عليهما جرار وأزيار بأحجام. 4.4×0.9
    P = Piece(); [P.box(T(0, 0, z), 4.4, .8, .1, BK3, 1, .045) for z in (.32, 1.1)]; [P.box(T(x, y, 0), .12, .12, 1.12, BK2) for x in (-2.1, 0, 2.1) for y in (-.32, .32)]
    for z, L in ((.42, ((-1.75, .26, CL), (-1.1, .2, CL3), (-.55, .24, CL), (.5, .25, CL3), (1.1, .2, CL), (1.7, .26, CL))), (1.2, ((-1.7, .2, CL3), (-1.05, .26, CL), (-.35, .18, WHT2), (.3, .27, CL), (1.0, .2, CL3), (1.65, .24, CL)))):
        for x, r, c in L: lathe(P, x, 0, z, [(r * .55, 0), (r, r * .95), (r * .45, r * 1.75), (r * .62, r * 2.05)], [c, W1 if c is CL else CL2, c], 6, .035, DARK, (lambda i, k: band('pots', k * .4, .3, .3, .75) if i == 1 else None) if c is CL else None)
    return P, 1.8
def stall(k):   # بسطة 3.4×1.6 بمظلة خوص: 0 تمور، 1 خوص وسلال
    P = Piece(); P.box(T(0, 0, 0), 3.2, 1.2, .62, BK, 1, .05, lambda q: band('wood', q * .3, 1.5)); P.box(T(0, 0, .62), 3.4, 1.4, .08, BK3, 1, .045); [beam(P, (x, .6, .6), (x, .62, 2.5), .06, BK2, .04) for x in (-1.55, 1.55)]; [beam(P, (x, -.62, .6), (x, -.66, 2.2), .05, BK2, .04) for x in (-1.55, 1.55)]
    A = [Vector(v) for v in ((-1.85, -1.0, 2.16), (1.85, -1.0, 2.16), (1.85, .85, 2.6), (-1.85, .85, 2.6))]; P.q(A, W1, uv('khb' if k else 'kha')); P.q(A[::-1], KH3); l = .06; e = [v + Vector((l * (1 if v.x > 0 else -1), l * (1 if v.y > 0 else -1), l)) for v in A]; b = [v - Vector((0, 0, .16)) for v in e]; P.hull(e); [P.hull([b[i], b[(i + 1) % 4], e[(i + 1) % 4], e[i]]) for i in range(4)]
    if k == 0:
        for i in range(4): x = -1.2 + i * .8; c = (rgb('#7A3B1E'), rgb('#D98A2B'), rgb('#4A2618'), rgb('#B5562E'))[i]; lathe(P, x, -.15, .7, [(.27, 0), (.36, .2), (.34, .24)], KH2, 8, .04, c); lathe(P, x, -.15, .9, [(.31, 0), (.2, .16), (.03, .24)], c, 8, 0, c)
    else:
        for x, r, h in ((-1.2, .32, .5), (-.45, .24, .34), (.3, .34, .42), (1.1, .28, .58)): lathe(P, x, -.1, .7, [(r * .75, 0), (r, h * .6), (r * .96, h), (r * .82, h)], [KH, W1, KH3], 9, .04, KH3, lambda i, q: band('kha', q * .15, .25, .35, .65) if i == 1 else None)
        [P.q([Vector((x + .3 * math.cos(6.283 * j / 9), .5, 1.75 + .3 * math.sin(6.283 * j / 9))) for j in range(9)], c) for x, c in ((-.8, KH), (0, RUST), (.8, KH))]; [P.q([Vector((x + .17 * math.cos(6.283 * j / 9), .48, 1.75 + .17 * math.sin(6.283 * j / 9))) for j in range(9)], c) for x, c in ((-.8, PUR), (0, KH), (.8, P2))]
    return P, 2.7
def cart():   # عربة خشب بعجلتين وعليها قفف وسعف. ذراعاها نحو الأمام
    P = Piece(); P.box(T(0, .75, .62), 1.35, 2.1, .12, BK3, 1, .05, None, True); [P.box(T(s * .65, .75, .74), .08, 2.1, .3, BK, 1, .04) for s in (-1, 1)]; P.box(T(0, 1.78, .74), 1.35, .08, .3, BK, 1, .04); [beam(P, (s * .5, -.2, .68), (s * .4, -1.9, .72), .045, BK, .035) for s in (-1, 1)]
    for s in (-1, 1):
        rg = lambda r, x: [Vector((x, .75 + r * math.cos(6.283 * k / 12), .56 + r * math.sin(6.283 * k / 12))) for k in range(12)]; x0, x1 = s * .74, s * .88; A = [rg(.4, x1), rg(.54, x1), rg(.54, x0), rg(.4, x0)]; A = A if s > 0 else [q[::-1] for q in A]; P.rings(A, [BK2, DARK, BK2]); [beam(P, (s * .81, .75 - .44 * math.cos(a), .56 - .44 * math.sin(a)), (s * .81, .75 + .44 * math.cos(a), .56 + .44 * math.sin(a)), .035, BK3, 0) for a in (0, 1.05, 2.1)]; E = [rg(.6, x0 - s * .04), rg(.6, x1 + s * .04)]; E = E if s < 0 else [q[::-1] for q in E]; P.rings(E, ink=1)
    lathe(P, -.28, .3, .74, [(.24, 0), (.32, .3), (.3, .34)], KH2, 8, .04, rgb('#7A3B1E')); lathe(P, .3, .35, .74, [(.22, 0), (.3, .28), (.28, .32)], KH, 8, .04, rgb('#D98A2B')); [beam(P, (x, .75, .86 + abs(x) * .1), (x * 1.5, 2.3, 1.05), .07, (P2, P3)[i % 2], .035) for i, x in enumerate((-.35, 0, .35))]; return P, 1.4
def donkey():   # حمار بلا ملامح، على ظهره سرج خوص
    P = Piece(); G, G2, D = rgb('#A89C90'), rgb('#C9BFB2'), rgb('#5E544C'); blob(P, 0, .1, .98, .34, .72, .36, 8, 4, 'white', G, 0, .06, .2); [P.box(T(x, y, 0), .16, .18, .74, G2, 1.1, .045) for x in (-.2, .2) for y in (-.36, .56)]; [P.box(T(x, y, 0), .17, .19, .12, D) for x in (-.2, .2) for y in (-.36, .56)]
    n0, n1 = Vector((0, -.42, 1.1)), Vector((0, -.78, 1.5)); beam(P, n0, n1, .17, G, .05); blob(P, 0, -.98, 1.52, .15, .33, .17, 7, 4, 'white', G, 0, .055, .2); blob(P, 0, -1.24, 1.46, .125, .13, .13, 6, 3, 'white', G2, 0, .05, .2); [beam(P, (s * .1, -.8, 1.62), (s * .17, -.74, 1.98), .05, G, .035) for s in (-1, 1)]; beam(P, (0, -.5, 1.34), (0, -.84, 1.74), .045, D, .03); beam(P, (0, .8, 1.05), (0, .95, .5), .035, D, .03)
    A = [Vector((.41 * math.cos(a), y, .98 + .43 * math.sin(a))) for a in (0, .8, 1.57, 2.34, 3.14) for y in (-.18, .5)]; [P.q([A[2 * i], A[2 * i + 1], A[2 * i + 3], A[2 * i + 2]][::-1], W1, uv('kha', i / 4, .2, (i + 1) / 4, .8)) for i in range(4)]; return P, 2
def nqta():   # نقطة الشرطة: غرفة طين بحزام أزرق وأسنان. 3.6×3
    P = Piece(); clad(P, 0, 0, 0, 3.6, 3, 3, 'plas', .3, .5, W1, .07, .97, PL3); P.box(T(0, 0, .8), 3.66, 3.06, .55, BL, .992); P.box(T(0, 0, 2.95), 3.75, 3.15, .2, PL2, 1, .06); [teeth(P, side(0, 0, 0, k) @ Matrix.Identity(4) if 0 else T(*((0, -1.45), (1.75, 0), (0, 1.45), (-1.75, 0))[k], 3.14, k * math.pi / 2), (3.5, 2.9)[k % 2], 5, .32, PL2, .22) for k in range(4)]
    plate(P, side(-.8, -1.48, 0, 0), 1.0, 2.0, 'door', .07, .02); plate(P, side(.85, -1.5, 1.45, 0), .85, .8, 'lat', .06, .02); lathe(P, 0, 0, 3.15, [(.2, 0), (.2, .24), (.08, .34)], RED, 8, .045, RED); return P, 3.5
def dakka():   # دكّة مدوّرة حول نخلة الساحة
    P = Piece(); lathe(P, 0, 0, 0, [(1.4, 0), (1.4, .5), (1.46, .5), (1.46, .64), (.9, .64), (.9, .56)], [W1, STN, STN, WHT, BK2], 14, .06, rgb('#6E4A2C'), lambda i, k: band('curb', k * .4, .3) if i == 0 else None, 0); return P, .7
def edge():   # سور البستان: طين منخفض وفوقه سعف مغروس. طوله 5
    P = Piece(); clad(P, 0, 0, 0, 5.02, .55, 1.0, 'plas', .2, .5, W1, .07, .9, PL2, .8, 0, .5); r = random.Random(3)
    for k in range(9): x = -2.3 + k * .575; h = 1.75 + r.random() * .5; q = [Vector((x - .3, r.uniform(-.06, .06), .95)), Vector((x + .3, 0, .95)), Vector((x + .22 + r.uniform(-.1, .1), 0, h)), Vector((x - .2, 0, h - .15))]; P.q(q, W1, band('saaf', k * .2, .5, 0, 1)); P.q(q[::-1], W1, band('saaf', k * .2, .5, 0, 1)); o = Vector((0, .012, 0)); e = [q[0], q[1], q[2] + Vector((.06, 0, .07)), q[3] + Vector((-.06, 0, .07))]; P.q([v + o for v in e], None)
    return P, 2

def pieces():
    B = lambda n, s, p, d=1.2, g=True, a=.85, **k: (R.seed(s), bake(n, *p(), d, g, a, **k))
    B('pil0', 3, pillar, 1.4); B('pil1', 3, lambda: pillar(1), 1.4); [B('top' + str(k), 5 + k, lambda k=k: crown(k), 2.4, False, .8) for k in range(3)]; B('crag0', 9, cliff, 3); B('crag1', 9, lambda: cliff(1), 3); B('spire', 11, spire, 1.6); B('boul', 12, boulder, .8)
    B('qwall', 1, qwall, 1.4, True, .7); B('qtow', 1, qtower, 1.6, True, .7); B('qdome', 1, qdome, 2.4, True, .7); B('qgate', 1, qgate, 1.4, True, .7)
    B('shA', 1, lambda: shopm('shA', 'kha'), .7); B('shB', 1, lambda: shopm('shB', None), .7); B('shC', 1, lambda: shopm('shC', 'khb'), .7); B('bay', 1, bay, 1.2, True, .8); B('arc', 1, arc, 1.0, True, .7); B('cube', 1, cube, .4, False, .3); B('rtop', 1, rtop, 1.0, False, .8); B('vault', 1, rvault, .9, False, .7); B('port', 1, rport, .5, False, .3); B('lamp', 1, lamp, .4)
    B('ain', 1, ain, 1.0, True, .8); B('curb', 1, curb, .5); B('terr', 1, terr, .8); B('brg', 1, bridge, .6)
    B('nkl0', 4, nakhl, 1.3, True, .8); B('nkl1', 4, lambda: nakhl(1), 1.3, True, .8); B('nkl2', 4, lambda: nakhl(2), 1.3, True, .8); B('fsl0', 6, fasil, .7); B('rice0', 1, rice, .8, True, .8); B('rice1', 1, lambda: rice(1), .8, True, .8); B('alf0', 2, alfa, .7); B('alf1', 2, lambda: alfa(1), .7)
    B('lime0', 2, lime, .8); B('lime1', 2, lambda: lime(1), .8); B('tuft', 7, tuft, .3); B('flo0', 8, lambda: flower(rgb('#A566B5'), YEL), .3)
    B('mata', 1, lambda: mat('kha'), .7); B('matb', 1, lambda: mat('khb'), .7); B('arpost', 1, arpost, .8); B('arroof', 1, arroof, .8, False, .7); B('kiln', 1, kiln, 1.0); B('rack', 1, rack, .6); B('stall0', 1, lambda: stall(0), .9); B('stall1', 1, lambda: stall(1), .9); B('cart', 1, cart, .7); B('donk', 1, donkey, .7); B('nqta', 1, nqta, 1.2, True, .7); B('dakka', 1, dakka, .7); B('edge', 1, edge, .8, True, .8)
if __name__ == '__main__': run('ahsa', sheet, pieces)
