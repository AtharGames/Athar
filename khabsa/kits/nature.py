# الزرع والماء لكل العوالم الكبيرة: نخل وأشجار وسياج وشتلات وعشب وزهور وقمح، وبركة بحجارتها ونافورة. الناتج nature.bin تقرؤه worlds/kit.js
#   python3 khabsa/kits/nature.py [مجلد الإخراج]      QUICK=1 للتجربة السريعة
#   سطح الماء نفسه ورذاذ النافورة يتحركان في اللعبة (worlds/green.js)، وهنا الحجر والزرع فقط
from forge import *
G1, G2, G3, G4 = rgb('#2F7A3D'), rgb('#4E9B47'), rgb('#6CB84F'), rgb('#93D062'); TR, TR2, TR3 = rgb('#A87443'), rgb('#7E5430'), rgb('#C49058'); MAR, MAR2 = rgb('#FBF3E2'), rgb('#E6D6B8'); AQ, NAVY = rgb('#2E9DB5'), rgb('#1F5E8C')

def leafs(S, x0, y0, x1, y1, n, size, pal):   # أوراق متراكبة من الغامق في القاع إلى الفاتح فوق
    S.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], mix(G1, (0, .1, .05), .35), .005)
    for k in range(n):
        q = k / n; x, y = R.uniform(x0, x1), R.uniform(y0, y1); a = R.uniform(-1.1, 1.1) + math.pi / 2; l = size * R.uniform(.75, 1.2); w = l * .42; c = vary(pal[min(len(pal) - 1, int(q * len(pal)))], .08); z = .01 + q * .16; d, e = (math.cos(a), math.sin(a)), (-math.sin(a), math.cos(a))
        P = lambda u, v, h: (min(x1 + .03, max(x0 - .03, x + d[0] * u + e[0] * v)), min(y1 + .03, max(y0 - .03, y + d[1] * u + e[1] * v)), z + h)
        S.face([P(-l * .5, 0, 0), P(-l * .1, -w * .5, .012), P(l * .5, 0, 0), P(0, 0, .035)], c); S.face([P(-l * .5, 0, 0), P(0, 0, .035), P(l * .5, 0, 0), P(-l * .1, w * .5, .012)], mix(c, (1, 1, .7), .12))
def sheet():
    S = Sheet(); S.poly([(-1, -1), (9, -1), (9, 9), (-1, 9)], G1, 0)
    x, y, w, h = cell('leaf', 0, 0, 3, 3); leafs(S, 0, 0, 3, 3, 620, .34, (G1, G2, G2, G3, G3, G4))
    x, y, w, h = cell('trim', 3.1, 0, 3, 1.5); leafs(S, 3.1, 0, 6.1, 1.5, 620, .2, (G1, G2, G2, G3))      # سياج مقصوص بأوراق أصغر
    x, y, w, h = cell('olive', 3.1, 1.6, 3, 1.4); leafs(S, 3.1, 1.6, 6.1, 3, 420, .26, (rgb('#5B7A3C'), rgb('#7F9A4C'), rgb('#A3B860')))
    # جذع النخل: كرب متبادل
    cell('bark', 0, 3.1, 6, 1); S.poly([(-.2, 3.1), (6.2, 3.1), (6.2, 4.1), (-.2, 4.1)], TR2, .004)
    for r in range(6):
        for k in range(-1, 21): a = k * .3 + (r % 2) * .15; b = 3.1 + r / 6 - .04; c = vary((TR, TR3, TR)[(k + r) % 3], .1); S.face([(a + .03, b + .05, .03), (a + .27, b + .05, .03), (a + .15, b + .24, .11)], c); S.face([(a + .03, b + .05, .03), (a + .15, b + .24, .11), (a + .15, b + .27, .01), (a, b + .08, .01)], mix(c, TR2, .5)); S.face([(a + .27, b + .05, .03), (a + .3, b + .08, .01), (a + .15, b + .27, .01), (a + .15, b + .24, .11)], mix(c, TR2, .5))
    # نافورة: حزام فسيفساء بنجوم ثمانية، ورخام بعروق
    cell('mos', 0, 4.2, 8, .5); S.poly([(-.2, 4.2), (8.2, 4.2), (8.2, 4.7), (-.2, 4.7)], MAR2, .004)
    for k in range(17):
        x = k * .5 + .25; y = 4.45
        for a, q, c, z in ((0, .2, NAVY, .03), (.7854, .2, NAVY, .034), (0, .12, AQ, .045), (.7854, .12, YEL, .05)): S.poly([(x + q * math.cos(a + g * math.pi / 2), y + q * math.sin(a + g * math.pi / 2)) for g in range(4)], c, z)
        S.poly([(x + .25 - .05, y), (x + .25, y - .09), (x + .25 + .05, y), (x + .25, y + .09)], AQ, .03); [S.poly([(x + .25 - .05, y + g * .2), (x + .25, y + g * .14), (x + .25 + .05, y + g * .2), (x + .25, y + g * .26)], RED, .03) for g in (-1, 1)]
    S.block(-.2, 4.2, 8.2, 4.225, MAR, .05, .008); S.block(-.2, 4.675, 8.2, 4.7, MAR, .05, .008)
    cell('mar', 0, 4.8, 4, .8); [S.block(k * .8 + .008, 4.8 + r * .4 + .008, k * .8 + .792, 4.8 + r * .4 + .392, vary((MAR, MAR2)[(k + r) % 5 == 0], .025), .04, .016) for k in range(-1, 6) for r in range(2)]
    cell('peb', 4.1, 4.8, 3.9, .8); S.poly([(4.1, 4.8), (8.2, 4.8), (8.2, 5.6), (4.1, 5.6)], MORT, .003)
    for r in range(3):
        a = 4.05
        while a < 8.2: q = R.uniform(.26, .42); S.block(a, 4.8 + r * .267 + .012, a + q - .02, 4.8 + (r + 1) * .267 - .012, vary(R.choice((rgb('#A99C88'), rgb('#8F8472'), rgb('#BDB09A'))), .06), .08, .06, 0, .012); a += q
    # حوض شتلات أسود وتراب
    cell('soil', 0, 5.7, 1.5, .8); S.poly([(0, 5.7), (1.6, 5.7), (1.6, 6.6), (0, 6.6)], rgb('#6E4A2C'), .01); [S.block(u, v, u + .09, v + .07, vary(rgb('#8A6238'), .15), .04, .02, .01, .02) for u, v in ((R.uniform(0, 1.42), R.uniform(5.7, 6.42)) for _ in range(60))]
    x, y, w, h = cell('white', 7.4, 7.4, .4, .4); S.poly([(x - .2, y - .2), (x + w + .2, y - .2), (x + w + .2, y + h + .2), (x - .2, y + h + .2)], W1, .2); return S

def patch(n, w, h):   # قصاصة عشوائية من خانة أوراق
    x, y, a, b = CELL[n]; w, h = min(w, a - .04), min(h, b - .04); u, v = x + .02 + R.random() * (a - .04 - w), y + .02 + R.random() * (b - .04 - h); return [(u / 8, (v + h) / 8), ((u + w) / 8, (v + h) / 8), ((u + w) / 8, v / 8), (u / 8, v / 8)]
def blob(P, x, y, z, rx, ry, rz, n=8, m=4, t='leaf', c=W1, jit=.1, ink=.07, dark=.35, a=1.):   # كتلة أوراق: كرة غير منتظمة تلبس خانة الأوراق، وأسفلها أغمق
    J = [[1 + R.uniform(-jit, jit) for _ in range(n)] for _ in range(m + 1)]; ph = R.random()
    pt = lambda i, k, l=0: Vector((x + (rx * J[i][k % n] + l) * abs(math.sin(math.pi * i / m)) ** .78 * math.cos(6.28319 * (k + ph + i * .5) / n), y + (ry * J[i][k % n] + l) * abs(math.sin(math.pi * i / m)) ** .78 * math.sin(6.28319 * (k + ph + i * .5) / n), z - (rz * (J[i][k % n] if 0 < i < m else 1) + l) * math.cos(math.pi * i / m)))
    for i in range(m):
        q = (i + .5) / m; cc = mix(mix(c, tuple(v * k for v, k in zip(c, (.62, .72, .78))), dark * 2 * max(0, .62 - q) / .62), tuple(min(1, v * 1.0) for v in c), .0)
        for k in range(n):
            A, B, C, D = pt(i, k), pt(i, k + 1), pt(i + 1, k + 1), pt(i + 1, k); w = 6.283 * max(rx, ry) / n; h = math.pi * rz / m; u = patch(t, w, h)
            p, uu = ([A, C, D], [u[0], u[2], u[3]]) if i == 0 else ([A, B, C], [u[0], u[1], u[2]]) if i == m - 1 else ([A, B, C, D], u)
            P.q(p, cc, uu, 1, a)
            if ink: E = [pt(i, k, ink), pt(i, k + 1, ink), pt(i + 1, k + 1, ink), pt(i + 1, k, ink)]; P.hull([E[0], E[2], E[3]] if i == 0 else [E[0], E[1], E[2]] if i == m - 1 else E)
def sprig(P, x, y, z, rx, ry, rz, n, l, pal, ink=1):   # أوراق ناتئة تكسر استدارة الكتلة
    for k in range(n):
        a = 6.283 * (k + R.random() * .7) / n; e = R.uniform(-.1, 1.1); d = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))); o = Vector((x + rx * d.x * .93, y + ry * d.y * .93, z + rz * d.z * .93)); s = Vector((-math.sin(a), math.cos(a), 0)) * l * .3; t = o + d * l + Vector((0, 0, l * .15)); c = R.choice(pal); P.q([o - s, o + s, t], c, a=.4); P.q([o + s, o - s, t], c, a=.4)

def palm(far=0, H=4.4):   # نخلة: جذع بكرب، وسعف مقوّس بأوراق مفرّقة، وعذوق تمر
    P = Piece(); n = 5 if far else 8; seg = 3 if far else 7; bx = lambda t: .32 * math.sin(t * 1.5); rad = lambda t: .27 - .09 * t + .07 * max(0, 1 - t * 7)
    rg = lambda t, l=0: [Vector((bx(t) + (rad(t) + l) * math.cos(6.28319 * k / n), (rad(t) + l) * math.sin(6.28319 * k / n), t * H)) for k in range(n)]
    A = []
    for i in range(seg): A += [rg(i / seg), rg((i + 1) / seg - .012, 0 if far else .035)] if not far else [rg(i / seg)]
    A.append(rg(1)); P.rings(A, W1, lambda i, k: strip('bark', (i // (1 if far else 2)) * .37 + k * .2, .45, (i % 3) / 3, (i % 3) / 3 + .33) if i % 2 == 0 or far else strip('bark', 1, .2, .3, .34), 1); P.rings([rg(i / 3, .055) for i in range(4)], ink=1)
    top = Vector((bx(1), 0, H)); N = 9 if far else 12; m = 3 if far else 5
    for f in range(N):
        a = 6.28319 * f / N + R.uniform(-.1, .1); up = (.62, .3, -.02)[f % 3] + R.uniform(-.06, .06); L = (2.0, 2.15, 1.9)[f % 3]; d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-math.sin(a), math.cos(a), 0)); c0 = (G2, G3, mix(G2, G1, .5))[f % 3]
        sp = lambda t: top + d * (L * t * (1 - .12 * t)) + Vector((0, 0, L * (up * t * 1.7 - (.62 + up * .75) * t * t)))
        for i in range(m):
            t0, t1 = i / m, (i + 1) / m; A0, A1 = sp(t0), sp(t1); w = .5 * math.sin(math.pi * min(1, .2 + t0 * .82)) ** .7 * (1.05 if far else 1); c = vary(mix(c0, G4, .12 + .3 * t0), .05)
            for g in (-1, 1):
                tip = A1 + (A1 - A0) * (.15 if far else .4) + s * g * w + Vector((0, 0, -w * .42)); q = [A0, tip, A1]; e = (tip - A0).normalized() * .045 + s * g * .012; nn = (tip - A0).cross(A1 - A0).normalized(); dn = nn * (-.018 if nn.z > 0 else .018); q = q if g < 0 else q[::-1]; P.q(q, c, a=.5); P.q([v + dn * 2 for v in q[::-1]], mix(c, G1, .28), a=.3)
                if not far: M = [A0 - d * .02 + dn, tip + e + dn, A1 + d * .05 + dn]; M = M if g < 0 else M[::-1]; P.q(M, None); P.q(M[::-1], None)
        if not far: r = .035; P.q([sp(0) + s * r + Vector((0, 0, .02)), sp(.5) + s * r * .6 + Vector((0, 0, .025)), sp(.5) - s * r * .6 + Vector((0, 0, .025)), sp(0) - s * r + Vector((0, 0, .02))][::-1], G4, a=.3)
    for k in range(0 if far else 4): a = 6.28 * k / 4 + .5; x, y = top.x + .36 * math.cos(a), .36 * math.sin(a); blob(P, x, y, H - .34, .17, .17, .27, 6, 3, 'white', (rgb('#E08A2C'), rgb('#C96A22'))[k % 2], .12, .045)
    if far: blob(P, top.x, 0, H - .22, .36, .36, .26, 5, 2, 'white', rgb('#D07A26'), 0, 0)
    return P, H + 1.0
def tree(far=0):   # شجرة ظل على الطريق
    P = Piece(); n = 5 if far else 7; tr = lambda z, r, x=0, l=0: [Vector((x + (r + l) * math.cos(6.28319 * k / n), (r + l) * math.sin(6.28319 * k / n), z)) for k in range(n)]
    P.rings([tr(0, .26), tr(.25, .17), tr(1.35, .13, .05)], W1, lambda i, k: strip('bark', k * .3, .4), 1); P.rings([tr(0, .26, 0, .06), tr(.25, .17, 0, .06), tr(1.35, .13, .05, .06)], ink=1)
    if far: blob(P, 0, 0, 2.05, 1.12, 1.08, .92, 7, 4, ink=.08)
    else:
        for x, y, z, r in ((.1, .05, 2.25, .95), (-.62, -.25, 1.75, .66), (.6, -.3, 1.7, .62), (.12, .62, 1.75, .6)): blob(P, x, y, z, r, r, r * .86, 8 if r > .9 else 7, 5 if r > .9 else 4)
        sprig(P, .05, 0, 2.0, 1.12, 1.05, .98, 22, .22, (G3, G4, G2))
    return P, 3.1
def hedge(far=0):   # كتلة سياج يختبئ بينها اللاعب: الارتفاع كما كان
    P = Piece()
    if far: blob(P, 0, 0, .72, .66, .62, .8, 6, 3, 'trim', ink=.06); return P, 1.6
    blob(P, 0, 0, .56, .64, .6, .6, 7, 4, 'trim', ink=.05); blob(P, .24, .08, 1.12, .44, .42, .44, 6, 3, 'trim', ink=.05); blob(P, -.28, -.1, 1.06, .42, .42, .42, 6, 3, 'trim', ink=.05)
    for x, y, z, c in ((.46, -.32, 1.26, rgb('#F49AB1')), (-.4, -.48, .8, rgb('#FFF6E3')), (-.05, -.42, 1.3, rgb('#F49AB1')), (.5, -.42, .72, rgb('#F7C94B'))): bloom(P, T(x, y, z, 0, 1.1), .1, c)
    return P, 1.6
def bloom(P, M, r, c, n=5, back=0):   # زهرة مسطّحة ببتلات وقلب أصفر. وجهها نحو z في M
    for k in range(n): a, b = 6.28319 * k / n, 6.28319 * (k + 1) / n; m = (a + b) / 2; V = [(0, 0), (r * .55 * math.cos(a), r * .55 * math.sin(a)), (r * 1.1 * math.cos(m - .3), r * 1.1 * math.sin(m - .3)), (r * 1.1 * math.cos(m + .3), r * 1.1 * math.sin(m + .3)), (r * .55 * math.cos(b), r * .55 * math.sin(b))]; p = [M @ Vector((*q, (.02, .035, .005, .005, .035)[j])) for j, q in enumerate(V)]; P.q(p, vary(c, .05), a=.25); k = [M @ Vector((q[0] * 1.28, q[1] * 1.28, -.02)) for q in V]; P.q(k, None); back and P.q(k[::-1], None)
    P.q([M @ Vector((r * .3 * math.cos(6.28319 * k / 5), r * .3 * math.sin(6.28319 * k / 5), .055)) for k in range(5)], YEL if c[0] < .96 or c[1] < .75 else rgb('#E08A2C'), a=.2)
def sapling(far=0):   # شتلة في كيسها
    P = Piece(); n = 5 if far else 7; lathe(P, 0, 0, 0, [(.17, 0), (.23, .34)], rgb('#3B322C'), n, 0 if far else .04, rgb('#6E4A2C'))
    if far: blob(P, 0, 0, 1.12, .44, .42, .55, 5, 3, ink=.05); return P, 1.8
    P.box(T(0, 0, .3), .06, .06, .5, TR2); blob(P, 0, 0, 1.02, .45, .43, .42, 7, 4, ink=.05); blob(P, .08, .05, 1.44, .28, .28, .28, 6, 3, ink=.045); sprig(P, 0, 0, 1.15, .45, .45, .5, 9, .16, (G4, G3)); return P, 1.8
def blade(P, x, y, a, h, w, lean, c, c2):   # ورقة عشب: وجهان
    d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-math.sin(a), math.cos(a), 0)) * w; o = Vector((x, y, -.02)); m = o + d * lean * .35 + Vector((0, 0, h * .6)); t = o + d * lean + Vector((0, 0, h)); P.q([o - s, o + s, m + s * .7, m - s * .7][::-1], c, a=.35); P.q([m - s * .7, m + s * .7, t][::-1], c2, a=.2); P.q([o - s, o + s, t], mix(c, G1, .4), a=.35)
def tuft():   # خصلة عشب
    P = Piece(); [blade(P, math.cos(a) * .07, math.sin(a) * .07, a, h, .045, .17, mix(G2, G3, k % 2 * .6), G4) for k, (a, h) in enumerate(((.2, .34), (1.5, .46), (2.7, .3), (3.9, .42), (5.2, .36)))]; return P, .5
def flower(c, c2=None):   # زهرتان وأوراق. c2 لون الثانية
    P = Piece(); [blade(P, math.cos(a) * .06, math.sin(a) * .06, a, h, .05, .2, G2, G3) for a, h in ((.6, .26), (2.8, .22), (4.6, .28))]
    for x, y, h, r, a in ((0, 0, .56, .17, .5), (.2, .13, .36, .12, .35)): P.box(T(x, y, -.02), .035, .035, h, G2, .8); bloom(P, T(x, y, h, .6, a), r, c2 if x and c2 else c, 5, 1)
    return P, .7
def bush(c, c2):   # حوض زهور كثيف للحدائق بلونين وأبيض، قطعة واحدة لنداء رسم واحد
    P = Piece(); blob(P, 0, 0, .2, .5, .46, .3, 7, 3, 'trim', ink=.05)
    for k in range(7): a = 6.283 * k / 7; q = .36 if k else 0; bloom(P, T(q * math.cos(a), q * math.sin(a), .43 if k else .52, a + 1.57, .5 if k else 0), .11, (CREAM, c, c2)[k % 3])
    return P, .6
def wheat(far=0):   # حزمة قمح: سيقان وسنابل مائلة. ارتفاعها كما كان فتغطي من يدخلها
    P = Piece(); Y1, Y2, Y3 = rgb('#C99430'), rgb('#E2B244'), rgb('#F6D36B'); r = random.Random(3); N = 5 if far else 10
    for k in range(N):
        x, y = (r.random() - .5) * 1.25, (r.random() - .5) * 1.25; h = 1.42 + r.random() * .5; lx, ly = (r.random() - .5) * .42, (r.random() - .5) * .42; w = .07 if far else .03; a = r.random() * 6.28; s = Vector((math.cos(a), math.sin(a), 0)) * w; o = Vector((x, y, 0)); t = Vector((x + lx, y + ly, h)); c = (Y1, Y2)[k % 2]; P.q([o - s, o + s, t], c, a=.7); P.q([o + s, o - s, t], c, a=.7)
        if not far: a += 1.5; s = Vector((math.cos(a), math.sin(a), 0)) * w; q = o.lerp(t, .45); e = q + Vector((s.x * 7, s.y * 7, .32)); P.q([q, q + Vector((0, 0, .1)), e], Y2, a=.4); P.q([q + Vector((0, 0, .1)), q, e], Y2, a=.4)
        d = (t - o).normalized(); u = d.orthogonal().normalized(); v = d.cross(u); R1 = .1 if far else .062; L = .46; n = 3; m = t + d * L * .35; ring = lambda l=0: [m + (u * math.cos(6.28319 * j / n) + v * math.sin(6.28319 * j / n)) * (R1 + l) for j in range(n)]; A = ring()
        for j in range(n): P.q([t - d * .03, A[(j + 1) % n], A[j]], Y2, a=.3); P.q([A[j], A[(j + 1) % n], t + d * L], Y3 if j % 2 else Y2, a=.3)
        if not far: B = ring(.03); [(P.hull([t - d * .07, B[(j + 1) % n], B[j]]), P.hull([B[j], B[(j + 1) % n], t + d * (L + .05)])) for j in range(n)]
    return P, 1.9
def pond(far=0):   # بركة طبيعية: حجارة متلاصقة وقصب وزنابق. نصف قطر الماء 2.4 كما كان
    P = Piece(); N = 16; r = random.Random(8)
    for k in range(N):
        a = 6.28319 * k / N + r.uniform(-.05, .05); q = 2.45 + r.uniform(-.05, .06); s = r.uniform(.36, .5); c = (rgb('#A99C88'), rgb('#8F8472'), rgb('#BDB09A'))[k % 3]; stone(P, math.cos(a) * q, math.sin(a) * q, s, a, c, 5 if far else 6, r, 0 if far else .055)
    for a, m in (() if far else ((.5, 6), (2.6, 5))):
        for j in range(m): x, y = math.cos(a + j * .07) * (2.12 + (j % 2) * .16), math.sin(a + j * .07) * (2.12 + (j % 2) * .16); h = .8 + r.random() * .5; blade(P, x, y, a + j * 1.1, h, .035, .16, G2, G3); j % 2 or lathe(P, x + .03, y + .03, h * .8, [(.045, 0), (.05, .22)], TR2, 5, 0, TR2)
    for x, y, q in ((.9, -.7, .3), (.5, -1.05, .22), (-1.0, .9, .27)):
        p = [Vector((x + q * math.cos(b), y + q * math.sin(b), .255)) for b in (.4 + 5.5 * j / 7 for j in range(8))]; P.q([Vector((x, y, .255))] + p, G3, a=0); P.q([Vector((x, y, .245))] + [Vector((x + (v.x - x) * 1.16, y + (v.y - y) * 1.16, .245)) for v in p], None)
        if q > .28: bloom(P, T(x, y, .3), .13, rgb('#F49AB1'))
    return P, 1.2
def stone(P, x, y, s, a, c, n, r, ink):
    J = [r.uniform(.85, 1.15) for _ in range(n)]; rg = lambda q, z, l=0: [Vector((x + (s * q * J[k] + l) * math.cos(a + 6.28319 * k / n) * 1.1, y + (s * q * J[k] + l) * math.sin(a + 6.28319 * k / n), z)) for k in range(n)]; A = [rg(1, -.05), rg(1.02, s * .5), rg(.62, s * .95)]
    P.rings(A, [mix(c, MORT, .2), c]); P.q(A[-1], mix(c, W1, .25)); ink and (P.rings([rg(1, -.05, ink), rg(1.02, s * .5, ink), rg(.62, s * .95 + ink, ink)], ink=1), P.hull(rg(.62, s * .95 + ink, ink)))
def fountain(far=0):   # نافورة: حوض مثمّن بحزام نجوم، ووسطه طاستان من رخام. نصف قطر الماء 1.7
    P = Piece(); n = 8 if far else 16; r0 = 1.7; e = .06; O = lambda q, z, m=n: [Vector((q * math.cos(6.28319 * (k + .5) / m), q * math.sin(6.28319 * (k + .5) / m), z)) for k in range(m)]; k8 = 1 / math.cos(math.pi / n)
    A = [O((r0 + .26) * k8, 0), O((r0 + .26) * k8, .1), O((r0 + .19) * k8, .14), O((r0 + .19) * k8, .5), O((r0 + .27) * k8, .54), O((r0 + .27) * k8, .66), O((r0 + .02) * k8, .66), O((r0 + .02) * k8, .36)]; w = 6.283 * r0 / n
    P.rings(A, [MAR2, MAR2, W1, MAR, MAR, W1, AQ], lambda i, k: strip('mos', k * w % 6.5, min(w, 1.2)) if i == 2 else strip('mar', k * .5 % 3, w if w < .9 else .9) if i == 5 else None); P.q(A[-1], NAVY, a=.3); P.rings([O((r0 + .26) * k8 + e, 0), O((r0 + .26) * k8 + e, .13), O((r0 + .27) * k8 + e, .5), O((r0 + .27) * k8 + e, .66 + e)], ink=1); far or P.rings([O((r0 + .27) * k8 + e, .66 + e), O((r0 - .02) * k8, .7)], ink=1)
    N = 7 if far else 12; prof = [(.34, .36), (.3, .62), (.15, .74), (.13, 1.02), (.3, 1.12), (.72, 1.24), (.78, 1.36)]; lathe(P, 0, 0, 0, prof, [MAR2, MAR2, MAR, MAR2, MAR, MAR, MAR2], N, 0 if far else .05, AQ)
    lathe(P, 0, 0, 0, [(.1, 1.3), (.08, 1.62), (.16, 1.68), (.38, 1.75), (.41, 1.84)], [MAR, MAR, MAR, MAR2, MAR2], N, 0 if far else .045, AQ); lathe(P, 0, 0, 1.8, [(.05, 0), (.09, .1), (.03, .2)], YEL, 6, 0 if far else .035, YEL); return P, 2.1
def pieces():
    R.seed(3); bake('palm0', *palm(), 1.2, True, .8); R.seed(3); bake('palm1', *palm(1), 1.2, True, .8); R.seed(9); bake('tree0', *tree(), 1.0, True, .8); R.seed(9); bake('tree1', *tree(1), 1.0, True, .8)
    R.seed(5); bake('hedge0', *hedge(), .7, True, .9); R.seed(5); bake('hedge1', *hedge(1), .7, True, .9); R.seed(6); bake('sap0', *sapling(), .6, True, .8); R.seed(6); bake('sap1', *sapling(1), .6, True, .8)
    R.seed(7); bake('tuft', *tuft(), .3); [(R.seed(8), bake('flo' + str(k), *flower(c), .3)) for k, c in enumerate((rgb('#F0604A'), rgb('#F7C94B')))]; bake('flo2', *flower(rgb('#F49AB1'), rgb('#F7C94B')), .3); R.seed(8); bake('bush', *bush(rgb('#F49AB1'), rgb('#F7C94B')), .4)
    bake('wheat0', *wheat(), .9, True, .9); bake('wheat1', *wheat(1), .9, True, .9); bake('pond0', *pond(), .7); bake('pond1', *pond(1), .7); bake('fount0', *fountain(), .8, True, .8); bake('fount1', *fountain(1), .8, True, .8)
if __name__ == '__main__': run('nature', sheet, pieces)
