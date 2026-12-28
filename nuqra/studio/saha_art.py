"""نُقرة | يرسم الساحات الكبيرة (saha في js/rihla.js): أرضها المربّعة، وسورها، وحواجزها بأشكال كل عالم.
كل حاجز يغطي شكل التصادم نفسه. والأنماط: bale تبن، mud طين، crate صناديق، fence سياج، stone جرانيت، strata حجر رملي، dry حجر جاف، log جذع نخل، hedge سياج أخضر، tyre كفرات، sadu مساند مجلس"""
from course_art import *
from land import merlons
UP = Vector((0, 0, 1))
def segs(P): # أضلاع الخط: (أ، ب، الطول، الزاوية)
    for a, b in zip(P, P[1:]): a, b = Vector(a), Vector(b); d = b - a; yield a, b, d.length, math.atan2(d.y, d.x)
def cbox(L, w, h, c, mat, z=0, end=None): # صندوق مشطوف الحواف، طوله على س من 0 إلى L
    pr = [(w / 2 - c, 0), (w / 2, c), (w / 2, h - c), (w / 2 - c, h), (-w / 2 + c, h), (-w / 2, h - c), (-w / 2, c), (-w / 2 + c, 0)]; m = Mesh(); X = [(0, .82), (c, 1), (L - c, 1), (L, .82)]; n = 8
    for x, q in X: m.v += [(x, y * q, z + h / 2 + (v - h / 2) * (q + .06 if q < 1 else 1)) for y, v in pr]
    for i in range(3): m.f += [(i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n)[::-1] for j in range(n)]; m.m += [mat] * n
    m.f += [tuple(range(n)), tuple(range(3 * n, 4 * n))[::-1]]; m.m += [end or mat] * 2; return m
def stone(L, w, h, c, mat): # حجر صغير خفيف: شطف من أعلاه فقط، ومن جهتيه (عشرون مثلثًا بدل ستين)
    pr = [(w / 2, 0), (w / 2, h - c), (w / 2 - c, h), (-w / 2 + c, h), (-w / 2, h - c), (-w / 2, 0)]; m = Mesh(); m.v = [(x, y * q, z) for x, q in ((0, .92), (L, .92)) for y, z in pr]; m.v = [((x + (c * .5 if z > h - c * .5 else 0) * (1 if i < 6 else -1)), y, z) for i, (x, y, z) in enumerate(m.v)]
    m.f = [(j, 6 + j, 6 + j + 1, j + 1)[::-1] for j in range(5)] + [tuple(range(6)), tuple(range(6, 12))[::-1]]; m.m = [mat] * 7; return m
def w_bale(m, P, h, t, r, L): # بالات تبن مصفوفة، وعلى كل واحدة حبلان
    for a, b, ln, rz in segs(P):
        n = max(1, round(ln / .92)); q = ln / n
        for i in range(n):
            M_ = Matrix.Translation(a.lerp(b, i / n)) @ Matrix.Rotation(rz, 4, 'Z') @ T(.015, r.uniform(-.012, .012), 0, rz=r.uniform(-.02, .02)); hh = h + r.uniform(.0, .05); m.join(cbox(q - .03, t + .05, hh, .05, L.get('straw', 'straw')), M_)
            for u in (.27, .73): m.join(box(q * u - .018, -t / 2 - .034, .03, q * u + .018, t / 2 + .034, hh + .012, L.get('string', 'red')), M_)
def w_mud(m, P, h, t, r, L): # جدار طين مائل، وفوقه شرفات بيضاء صغيرة
    m.join(sweep([(t / 2 + .03, -.02), (t / 2 + .02, h * .3), (t / 2 - .02, h - .04), (t / 2 - .06, h), (-t / 2 + .06, h), (-t / 2 + .02, h - .04), (-t / 2 - .02, h * .3), (-t / 2 - .03, -.02)], P, L['wall2'])); m.join(sweep([(t / 2 + .045, -.02), (t / 2 + .045, .07), (-t / 2 - .045, .07), (-t / 2 - .045, -.02)], P, L['wall']))
    [m.join(lathe([(t * .62, -.02), (t * .6, h * .5), (t * .5, h + .02), (.004, h + .05)], 10, L['wall2'], cap=False), T(*p[:3])) for p in P]
    for a, b, ln, rz in segs(P):
        n = max(1, int(ln / .42)); M0 = Matrix.Translation(a) @ Matrix.Rotation(rz, 4, 'Z')
        for i in range(n): x = ln * (i + .5) / n; m.join(Mesh().add([(-.09, -t / 2 + .05, h - .02), (.09, -t / 2 + .05, h - .02), (.09, t / 2 - .05, h - .02), (-.09, t / 2 - .05, h - .02), (0, -t / 2 + .07, h + .11), (0, t / 2 - .07, h + .11)], [(0, 1, 4), (2, 3, 5), (1, 2, 5, 4), (3, 0, 4, 5)], L['trim']), M0 @ T(x))
def w_crate(m, P, h, t, r, L): [k_crate(m, Matrix.Translation(a.lerp(b, (i + .5) / n)) @ Matrix.Rotation(rz + r.uniform(-.03, .03), 4, 'Z'), ln / n - .03, t + .04, h, r, L) for a, b, ln, rz in segs(P) for n in [max(1, round(ln / .62))] for i in range(n)]
def w_fence(m, P, h, t, r, L): # سياج خشب: قوائم وثلاث عوارض
    for a, b, ln, rz in segs(P):
        n = max(1, round(ln / .85)); M0 = Matrix.Translation(a) @ Matrix.Rotation(rz, 4, 'Z')
        for i in range(n + 1): m.join(lathe([(.062, -.04), (.056, h + .06), (.02, h + .11), (.002, h + .115)], 7, L['beam'], cap=False), M0 @ T(ln * i / n))
        for z in (.1, .235, .37): m.join(box(-.02, -.03, z - .034, ln + .02, .03, z + .034, L['beam2']), M0)
def courses(m, P, h, t, r, mats, step, k, top=None, amp=.02): # صفوف حجر: كل حجر مشطوف وبلون مختلف
    for a, b, ln, rz in segs(P):
        M0 = Matrix.Translation(a) @ Matrix.Rotation(rz, 4, 'Z')
        for j in range(k):
            n = max(1, round(ln / step)); o = .5 * (j % 2) / n; X = [0] + [min(1, max(0, (i + 1) / n - o + r.uniform(-.12, .12) / n)) for i in range(n)] + [1]; X = sorted(set(round(x, 4) for x in X)); X = [x for i, x in enumerate(X) if i in (0, len(X) - 1) or (x * ln > .08 and (1 - x) * ln > .08)]
            for x0, x1 in zip(X, X[1:]): m.join((stone if step < .4 else cbox)((x1 - x0) * ln - .014, t * (1.02 - .06 * j) + r.uniform(-amp, amp), h / k - .008, .026, mats[r.randrange(len(mats))]), M0 @ T(x0 * ln + .007, r.uniform(-amp, amp) * .5, h * j / k))
        if top: m.join(cbox(ln + .04, t * .86, .06, .02, top), M0 @ T(-.02, 0, h - .005))
def w_stone(m, P, h, t, r, L): courses(m, P, h - .05, t, r, L.get('rock', ('granite', 'granite2', 'granite3')), .46, 2, L['trim'])
def w_dry(m, P, h, t, r, L): courses(m, P, h - .04, t, r, L.get('stones', ('terr', 'terr2')), .34, 3, L.get('trim', 'quartz'), .03)
def w_strata(m, P, h, t, r, L): # حجر رملي: ثلاث طبقات بألوان الوادي
    mt = L.get('strata', ('rock4', 'rock1', 'rock3')); z = -.02
    for q, w, c in ((.3, 1.08, mt[0]), (.36, .96, mt[1]), (.12, 1.1, mt[2]), (.22, .9, mt[1])): hh = h * q; m.join(sweep([(t / 2 * w, z), (t / 2 * w * 1.02, z + hh * .6), (t / 2 * w * .95, z + hh), (-t / 2 * w * .95, z + hh), (-t / 2 * w * 1.02, z + hh * .6), (-t / 2 * w, z)], P, c)); z += hh
    [m.join(lathe([(t * .66, -.02), (t * .62, h * .5, mt[1]), (t * .66, h * .62, mt[2]), (t * .5, h * .7, mt[1]), (t * .4, h + .04, mt[1]), (.004, h + .06)], 9, mt[0], cap=False), T(*p[:3])) for p in P]
def w_log(m, P, h, t, r, L): # جذع نخلة راقد على حجرين
    for a, b, ln, rz in segs(P):
        M0 = Matrix.Translation(a) @ Matrix.Rotation(rz, 4, 'Z'); n = max(3, round(ln / .2)); R = h * .5; pt = []; w = []
        for i in range(n): x0, x1 = ln * i / n, ln * (i + .8) / n; pt += [(x0, 0, R), (x1, 0, R)]; w += [.9, 1.08]
        pt.append((ln, 0, R)); w.append(.92); m.join(tube(pt, R * .96, 9, L.get('trunk', 'trunk'), taper=lambda q, w=w: w[round(q * (len(w) - 1))]), M0); [m.join(tube([(x - .012 * s, 0, R), (x, 0, R)], R * .7, 9, L.get('cutwood', L['beam2'])), M0) for x, s in ((-.004, -1), (ln + .004, 1))]
        for x in (.18, ln - .18): m.join(rock(.17, int(x * 9) + 3, 1, L.get('rock', ('rock4',))[0] if 'rock' in L else 'rock4', .2, .6), M0 @ T(x, 0, .02))
def w_hedge(m, P, h, t, r, L): # سياج أخضر مزهر
    for a, b, ln, rz in segs(P):
        n = max(1, round(ln / .3)); M0 = Matrix.Translation(a) @ Matrix.Rotation(rz, 4, 'Z'); m.join(cbox(ln, t * .8, h * .82, .05, 'leaf2'), M0)
        for i in range(n + 1): m.join(rock(t * .62, r.randrange(99), 1, 'leaf' if i % 2 else 'leaf2', .22, .92), M0 @ T(ln * i / n, r.uniform(-.02, .02), h * .56))
        for i in range(int(ln / .5)): x = r.uniform(0, ln); m.join(rock(.045, i, 1, r.choice(L.get('flowers', ('bloom', 'white'))), .2, .8), M0 @ T(x, r.choice((-1, 1)) * t * .5, r.uniform(h * .5, h * .9)))
def w_tyre(m, P, h, t, r, L): # أكوام كفرات
    for a, b, ln, rz in segs(P):
        n = max(1, round(ln / (t + .1))); M0 = Matrix.Translation(a) @ Matrix.Rotation(rz, 4, 'Z'); R = t / 2 + .05
        for i in range(n):
            for j in range(3): m.join(lathe([(R * .45, 0), (R * .9, 0), (R, h * .07), (R, h * .25), (R * .9, h * .32), (R * .45, h * .32), (R * .45, 0)], 13, ('tyre', 'white', 'red')[(i + j) % 3 if (i + j) % 3 else 0], cap=False), M0 @ T(ln * (i + .5) / n, 0, h * j / 3))
def w_sadu(m, P, h, t, r, L): # مساند مجلس بنقش السدو
    c = L.get('sadu', ('red', 'dark', 'white', 'gold'))
    for a, b, ln, rz in segs(P):
        n = max(1, round(ln / 1.15)); q = ln / n; M0 = Matrix.Translation(a) @ Matrix.Rotation(rz, 4, 'Z') # وسائد مستطيلة منفصلة، ونقشها على طولها من فوق: حلقات عرضية كانت تجعلها كالثعابين
        for i in range(n):
            M_ = M0 @ T(q * i + .03); l = q - .06; m.join(cbox(l, t + .02, h, .03, c[0]), M_); w_ = t * .52
            m.join(box(.07, -w_ / 2, h - .01, l - .07, w_ / 2, h + .004, c[1]), M_); [m.join(box(.05, s_ * (w_ / 2 + .022) - .009, h - .01, l - .05, s_ * (w_ / 2 + .022) + .009, h + .005, c[3]), M_) for s_ in (-1, 1)]
            k = max(1, round((l - .16) / .19)); e = (l - .16) / k
            for j in range(k): x = .08 + e * (j + .5); m.add([tuple(M_ @ Vector(p)) for p in ((x - e * .42, 0, h + .006), (x, -w_ * .36, h + .006), (x + e * .42, 0, h + .006), (x, w_ * .36, h + .006))], [(0, 1, 2, 3)], c[2] if j % 2 else c[0])
            for s_ in (-1, 1): m.join(box(.05, min(s_ * (t / 2 + .006), s_ * (t / 2 + .016)), h * .42, l - .05, max(s_ * (t / 2 + .006), s_ * (t / 2 + .016)), h * .56, c[2]), M_)
def k_crate(m, M_, w, d, h, r, L): # صندوق خشب مفتوح فيه ثمر
    for z in range(2): z0 = h * (z / 2 + .02); z1 = h * ((z + 1) / 2 - .03); [m.join(box(-w / 2, s * d / 2 - .02, z0, w / 2, s * d / 2 + .02, z1, L['beam2'] if z % 2 else L['beam']), M_) for s in (-1, 1)]; [m.join(box(s * w / 2 - .02, -d / 2, z0, s * w / 2 + .02, d / 2, z1, L['beam2'] if z % 2 else L['beam']), M_) for s in (-1, 1)]
    [m.join(box(sx * w / 2 - .035, sy * d / 2 - .035, -.02, sx * w / 2 + .035, sy * d / 2 + .035, h + .01, L['beam']), M_) for sx in (-1, 1) for sy in (-1, 1)]; m.join(box(-w / 2, -d / 2, h * .62, w / 2, d / 2, h * .66, L['beam']), M_); nx, ny = max(2, round(w / .2)), max(1, round(d / .2)); c = r.choice(L.get('fruit', ('dates', 'red', 'gold')))
    [m.join(rock(.1, i * 7 + j, 1, c, .12, .8), M_ @ T(-w / 2 + w * (i + .5) / nx, -d / 2 + d * (j + .5) / ny, h * .74)) for i in range(nx) for j in range(ny)]
def k_bale(m, M_, w, d, h, r, L): w_bale(m, [tuple(M_ @ Vector((-w / 2, 0, 0))), tuple(M_ @ Vector((w / 2, 0, 0)))], h, d - .05, r, L)
def k_rock(m, M_, w, d, h, r, L): q = rock(1, r.randrange(99), 2, r.choice(L.get('rock', ('s1', 's2'))), .16, .95, .9); q.v = [(x * w * .56, y * d * .56, max(-.02, h * .42 + z * h * .66)) for x, y, z in q.v]; m.join(q, M_)
def k_basket(m, M_, w, d, h, r, L): # سلّة خوص مليئة
    q = lathe([(.34, 0), (.42, h * .3), (.47, h * .72), (.5, h * .78), (.47, h * .84), (.4, h * .8), (.36, h * .7)], 16, L['khos'], cap=False); [q.join(lathe([(.4 + .05 * z + .014, h * z), (.4 + .05 * z + .02, h * (z + .05)), (.4 + .05 * z + .014, h * (z + .1))], 16, c, cap=False)) for z, c in ((.18, L['hot']), (.42, L['cool']))]; [q.join(rock(.13, i, 1, r.choice(L.get('fruit', ('red', 'gold'))), .12, .85), T(.24 * cos(i * 1.26), .24 * sin(i * 1.26), h * .82)) for i in range(5)]; q.join(rock(.14, 9, 1, L['gold'], .1, .85), T(0, 0, h * .9)); m.join(q, M_ @ Matrix.Diagonal((w, d, 1, 1)))
def k_sadu(m, M_, w, d, h, r, L): w_sadu(m, [tuple(M_ @ Vector((-w / 2, 0, 0))), tuple(M_ @ Vector((w / 2, 0, 0)))], h, d - .02, r, L)
def p_jar(m, x, y, z, r, h, L): # جرّة فخار
    m.join(lathe([(r * .62, z), (r * .95, z + h * .22), (r * 1.04, z + h * .46), (r * .86, z + h * .72), (r * .52, z + h * .88), (r * .6, z + h), (r * .5, z + h), (r * .42, z + h * .9, L['dark']), (.004, z + h * .86, L['dark'])], 18, L.get('jar', L['wall']), cap=False), T(x, y, 0)); [m.join(lathe([(r * k + .008, z + h * a), (r * k + .016, z + h * (a + .035)), (r * k + .008, z + h * (a + .07))], 18, c, cap=False), T(x, y, 0)) for k, a, c in ((1.02, .4, L['cool']), (.9, .64, L['trim']))]
def ghita(s, M_, r, h): # غطاء خشب بمقبض على فوهة الجرّة: الفوهة السوداء من فوق تبدو كبؤبؤ عين
    if 'ghita' not in s.W.pr: m = lathe([(.1, -.02), (.62, -.02), (.66, .04), (.6, .09), (.004, .11)], 14, s.L['beam2'], cap=False); m.join(box(-.4, -.1, .09, .4, .1, .22, s.L['beam'])); m.join(box(-.56, -.05, .085, .56, .05, .12, s.L['beam'])); s.W.proto('ghita', m, 0)
    p = s.h.M @ (M_ @ Vector((0, 0, h))); s.W.inst('ghita', p.x, p.y, p.z, (p.x * 1.7 + p.y) % 3.1, r, 0, 1)
def p_stump(m, x, y, z, r, h, L): n = 4; [m.join(lathe([(r * .92, z + h * i / n), (r * 1.08, z + h * (i + .8) / n), (r * .92, z + h * (i + 1) / n)], 10, L.get('trunk', 'trunk'), cap=False), T(x, y, 0)) for i in range(n)]; m.join(lathe([(r * .92, z + h), (r * .5, z + h + .02), (.004, z + h + .02)], 10, L['beam2'], cap=False), T(x, y, 0))
def p_rock(m, x, y, z, r, h, L): q = rock(1, int(x * 7 + y * 3) % 97, 2, L.get('rock', ('s1',))[0], .14, .95, .9); q.v = [(a * r * 1.06, b * r * 1.06, max(-.02, h * .42 + c * h * .62)) for a, b, c in q.v]; m.join(q, T(x, y, z))
WALL = dict(bale=w_bale, mud=w_mud, crate=w_crate, fence=w_fence, stone=w_stone, dry=w_dry, strata=w_strata, log=w_log, hedge=w_hedge, tyre=w_tyre, sadu=w_sadu); BOX = dict(bale=k_bale, crate=k_crate, rock=k_rock, basket=k_basket, sadu=k_sadu); POST = dict(jar=p_jar, stump=p_stump, rock=p_rock)
def c_cart(m, w, d, h, L, r): # عربة خشب بعجلات، ومحورها على س
    m.join(box(-w / 2, -d / 2, .16, w / 2, d / 2, .22, L['beam'])); [m.join(box(-w / 2, s * d / 2 - .025, .2, w / 2, s * d / 2 + .025, h, L['beam2'])) for s in (-1, 1)]; [m.join(box(s * w / 2 - .025, -d / 2, .2, s * w / 2 + .025, d / 2, h, L['hot'])) for s in (-1, 1)]; nx, ny = max(2, round(w / .24)), max(2, round(d / .24)); c = L.get('fruit', ('dates', 'red', 'gold')); [m.join(rock(.12, i * 5 + j, 1, c[(i + j) % len(c)], .12, .85), T(-w / 2 + w * (i + .5) / nx, -d / 2 + d * (j + .5) / ny, h - .03)) for i in range(nx) for j in range(ny)]
    [m.join(lathe([(.04, -.035), (.13, -.035), (.155, 0), (.13, .035), (.04, .035)], 12, L.get('belt', 'dark'), cap=False), T(x, y, .15, rx=pi / 2)) for x in (-w * .32, w * .32) for y in (-d / 2 - .04, d / 2 + .04)]; [m.join(lathe([(.05, -.05), (.05, .05), (.004, .055)], 8, L['gold'], cap=False), T(x, y, .15, rx=pi / 2)) for x in (-w * .32, w * .32) for y in (-d / 2 - .04, d / 2 + .04)]
def c_tractor(m, w, d, h, L, r): # جرار مزرعة، مقدمته إلى +س
    R = Matrix.Rotation(pi / 2, 4, 'X'); m.join(prism([(-w * .46, .16), (w * .44, .16), (w * .48, .26), (w * .46, .4), (-.02, .42), (-w * .1, .46), (-w * .44, .46)], -d * .26, d * .26, L['hot']), R); m.join(box(w * .02, -d * .2, .4, w * .4, d * .2, .435, L['trim'])); m.join(box(-w * .42, -d * .3, .86, 0, d * .3, .92, L['hot'])); [m.join(tube([(x, y, .44), (x * .96, y, .88)], .022, 5, L['iron'])) for x in (-w * .38, -w * .03) for y in (-d * .24, d * .24)]; m.join(tube([(w * .3, d * .12, .42), (w * .3, d * .12, .66)], .028, 6, L['dark']))
    for x, q, wd in ((-w * .28, .25, .1), (w * .33, .16, .07)):
        for s in (-1, 1): m.join(lathe([(q * .3, -wd), (q * .86, -wd), (q, -wd * .5), (q, wd * .5), (q * .86, wd), (q * .3, wd)], 14, L['belt'], cap=False), T(x, s * d * .4, q, rx=pi / 2)); m.join(lathe([(.004, -wd * 1.1), (q * .5, -wd * 1.06), (q * .5, wd * 1.06), (.004, wd * 1.1)], 10, L['gold'], cap=False), T(x, s * d * .4, q, rx=pi / 2))
def c_ball(m, w, d, h, L, r): p_rock(m, 0, 0, 0, w / 2, h, L)
def wheel(m, x, y, z, R, w, L, hub='gold', spokes=0): # عجلة محورها على ص
    m.join(lathe([(R * .3, -w), (R * .86, -w), (R, -w * .5), (R, w * .5), (R * .86, w), (R * .3, w)], 14, L.get('belt', 'dark'), cap=False), T(x, y, z, rx=pi / 2)); m.join(lathe([(.004, -w * 1.15), (R * .42, -w * 1.1), (R * .42, w * 1.1), (.004, w * 1.15)], 10, hub, cap=False), T(x, y, z, rx=pi / 2))
def c_midfa(m, w, d, h, L, r): # مدفع قديم على عربة خشب
    [m.join(box(-w * .46, s * d * .22 - .05, .14, w * .3, s * d * .22 + .05, .34, L['beam'])) for s in (-1, 1)]; m.join(box(-w * .3, -d * .22, .2, -w * .2, d * .22, .3, L['beam2'])); m.join(box(w * .1, -d * .22, .2, w * .2, d * .22, .3, L['beam2'])); [wheel(m, x, s * d * .4, .2, .2, .05, L) for x in (-w * .3, w * .2) for s in (-1, 1)]
    B = lathe([(.004, -.62), (.07, -.6), (.05, -.54), (.15, -.5), (.17, -.36), (.15, -.3), (.145, 0), (.16, .03), (.13, .08), (.115, .5), (.15, .54), (.15, .62), (.09, .63), (.085, .4, L['dark']), (.004, .4, L['dark'])], 14, L.get('bronze', L['iron']), cap=False); m.join(B, T(0, 0, .44) @ Matrix.Rotation(pi / 2 - .12, 4, 'Y')); [m.join(lathe([(.162, -.02), (.172, 0), (.162, .02)], 14, L['gold'], cap=False), T(0, 0, .44) @ Matrix.Rotation(pi / 2 - .12, 4, 'Y') @ T(0, 0, q)) for q in (-.4, .28)]
    [m.join(lathe([(.004, -.07), (.06, -.04), (.07, 0), (.06, .04), (.004, .07)], 8, L['dark'], cap=False), T(-w * .38 + .13 * (i % 2), (i // 2 - .5) * .15, .4)) for i in range(4)]
def c_hadaf(m, w, d, h, L, r): # هدف رماية بحلقات، على عربة
    m.join(box(-w / 2, -d * .3, .1, w / 2, d * .3, .2, L['beam'])); [wheel(m, x, s * d * .36, .13, .13, .045, L) for x in (-w * .34, w * .34) for s in (-1, 1)]; [m.join(tube([(x, 0, .18), (x * .55, 0, .62)], .04, 6, L['beam2'])) for x in (-w * .4, w * .4)]
    for sd in (-1, 1): [m.join(lathe([(.004, .05 + .012 * i), (R, .05 + .012 * i), (R, 0)], 24, c, cap=False), T(0, 0, .72) @ Matrix.Rotation(-sd * pi / 2, 4, 'X')) for i, (R, c) in enumerate(((.5, L['beam2']), (.45, 'white'), (.35, L['hot']), (.24, 'white'), (.13, L['gold'])))]
def c_dallah(m, w, d, h, L, r): # صينية عليها دلة ذهبية وفناجيل
    m.join(lathe([(.004, .16), (d * .62, .16), (d * .74, .2), (d * .76, .27), (d * .7, .27), (d * .66, .22), (.004, .21)], 24, L['gold'], cap=False), Matrix.Diagonal((w / d * .86, 1, 1, 1))); [wheel(m, x, s * d * .34, .09, .09, .04, L) for x in (-w * .26, w * .26) for s in (-1, 1)]
    m.join(lathe([(.1, .2), (.17, .24), (.19, .34), (.15, .46), (.085, .54), (.075, .6), (.13, .68), (.125, .72), (.05, .8), (.03, .84), (.045, .88), (.004, .93)], 18, L['gold'], cap=False), T(-.08, 0, 0)); m.join(tube([(.07, 0, .38), (.2, 0, .46), (.27, 0, .62), (.34, 0, .63)], .04, 7, L['gold'], taper=lambda t: 1 - .6 * t)); m.join(tube([(-.24, 0, .34), (-.38, 0, .42), (-.36, 0, .62), (-.18, 0, .66)], .024, 6, L['gold'])); m.join(lathe([(.194, .3), (.2, .33), (.194, .36)], 18, L['hot'], cap=False), T(-.08, 0, 0))
    [m.join(lathe([(.03, .21), (.05, .22), (.062, .3), (.052, .3), (.035, .25, L['beam'])], 10, 'white', cap=False), T(.26 + .03 * abs(i), .13 * i, 0)) for i in (-1, 0, 1)]
def sled(m, w, d, L): # لوح على أربع عجلات، تحت كل حمولة
    m.join(box(-w / 2, -d / 2, .14, w / 2, d / 2, .21, L['beam'])); [m.join(box(-w / 2, s * d / 2 - .03, .19, w / 2, s * d / 2 + .03, .27, L['hot'])) for s in (-1, 1)]; [wheel(m, x, s * (d / 2 + .02), .13, .13, .035, L) for x in (-w * .32, w * .32) for s in (-1, 1)]
def c_kais(m, w, d, h, L, r): # أكياس خيش مربوطة الأعناق، رؤوسها مطوية مغلقة (كانت غائرة فتبدو من فوق جرارًا مفتوحة)
    sled(m, w, d, L); n = max(2, round(w / .36))
    for i in range(n):
        for s in (-1, 1): q = .94 + .1 * ((i * 2 + s) % 3) / 2; m.join(lathe([(.004, 0), (.15, 0), (.195, .05), (.21, .17), (.18, .31), (.09, .39), (.055, .42), (.085, .47), (.075, .51), (.03, .54), (.004, .545)], 12, L['khos'], cap=False), T(-w / 2 + w * (i + .5) / n, s * d * .25, .2, rz=i + s, s=q)); m.join(lathe([(.062, .395), (.078, .415), (.062, .435)], 10, L['hot'], cap=False), T(-w / 2 + w * (i + .5) / n, s * d * .25, .2, s=q))
def c_nahl(m, w, d, h, L, r): # خلايا نحل بلدية: جذوع مرصوصة، أطرافها مسدودة بالشمع
    sled(m, w, d, L); q = .17; n = max(2, int(w / (2 * q + .02))); X = [(-(n - 1) / 2 + i) * (2 * q + .02) for i in range(n)]
    for k, (x, z) in enumerate([(x, .21 + q) for x in X] + [((a + b) / 2, .21 + q * 2.72) for a, b in zip(X, X[1:])]): M_ = T(x, 0, z, rx=pi / 2); m.join(lathe([(q * .8, -d * .5), (q, -d * .47), (q, d * .47), (q * .8, d * .5)], 12, L['beam2'] if k % 2 else L['beam'], cap=False), M_); [m.join(lathe([(q * .8, 0), (.004, .02)], 12, L.get('wax2', L['khos']), cap=False), T(x, s * d * .5, z, rx=-s * pi / 2)) for s in (-1, 1)]; [m.join(lathe([(q + .004, v - .025), (q + .016, v), (q + .004, v + .025)], 12, L['khos'], cap=False), M_) for v in (-d * .3, d * .3)]
def c_hatab(m, w, d, h, L, r): # حمل حطب مربوط بحبلين
    sled(m, w, d, L); q = .1; n = max(3, int(d / (2 * q + .012))); Y = [(-(n - 1) / 2 + i) * (2 * q + .012) for i in range(n)]
    for lv in range(3):
        for k, y in enumerate([sum(Y[i:i + lv + 1]) / (lv + 1) for i in range(n - lv)]): z = .21 + q * (1 + 1.74 * lv); e = .04 * ((k * 3 + lv) % 3) - .04; M_ = T(e, y, z, ry=pi / 2); m.join(lathe([(q * .86, -w * .5), (q, -w * .48), (q, w * .48), (q * .86, w * .5)], 9, 'trunk' if (k + lv) % 3 == 0 else L['beam'], cap=False), M_); [m.join(lathe([(q * .87, 0), (.004, .008)], 9, L['beam2'], cap=False), M_ @ T(0, 0, s * w * .5, rx=0 if s > 0 else pi)) for s in (-1, 1)]
    H = .21 + q * (1 + 1.74 * 2) + q; [m.join(tube([(x, -d * .46, .24), (x, -d * .4, H * .62), (x, -d * .1, H + .015), (x, d * .1, H + .015), (x, d * .4, H * .62), (x, d * .46, .24)], .022, 5, L['khos'])) for x in (-w * .26, w * .26)]
def c_tibn(m, w, d, h, L, r): sled(m, w, d, L); k_bale(m, T(0, 0, .2), w * .94, d * .94, .34, r, L); k_bale(m, T(.04, 0, .55), w * .6, d * .62, .24, r, L) # بالتا تبن
CART = dict(kais=c_kais, nahl=c_nahl, hatab=c_hatab, tibn=c_tibn, cart=c_cart, tractor=c_tractor, rock=c_ball, midfa=c_midfa, hadaf=c_hadaf, dallah=c_dallah)
def p_nar(m, x, y, z, r, h, L): # موقد الضيافة: حلقة حجارة وجمر، وحطب متساند، وألسنة لهب مائلة بأطوال مختلفة. (كان فوقه قدر أسود الجوف، فيبدو من فوق كعين)
    M_ = T(x, y, z); n = max(8, round(r * 11)); [m.join(rock(.2 + .03 * (k % 3), k, 2, L.get('rock', ('s1', 's2'))[k % len(L.get('rock', ('s1', 's2')))], .2, .86), M_ @ T((r - .17) * cos(TAU * k / n), (r - .17) * sin(TAU * k / n), .1)) for k in range(n)]; m.join(lathe([(r - .24, .06), (r * .5, .13), (.004, .17)], 16, 'ember', cap=False), M_)
    for k, a in enumerate((.2, 1.1, 2.25, 3.3, 4.2, 5.35)): e = r * (.66 - .05 * (k % 2)); m.join(tube([(e * cos(a), e * sin(a), .1), (.1 * cos(a + .7), .1 * sin(a + .7), .52 + .07 * (k % 3))], .062, 7, L['beam'] if k % 2 else L.get('beam2', L['beam'])), M_) # حطب متساند
    def tongue(a, q, H, w, mt): # لسان لهب: يتسع ثم يستدق ويميل طرفه
        C_ = [(q * cos(a) + lean * cos(a + .8), q * sin(a) + lean * sin(a + .8), .12 + H * t) for t, lean in ((0, 0), (.22, .01), (.5, .05), (.78, .13), (1, .25))]; W_ = (w * .7, w, w * .78, w * .4, .006); V = [(c[0] + b * cos(TAU * k / 6 + a), c[1] + b * sin(TAU * k / 6 + a), c[2]) for c, b in zip(C_, W_) for k in range(6)]
        m.join(Mesh().add(V, [(6 * i + k, 6 * i + (k + 1) % 6, 6 * i + 6 + (k + 1) % 6, 6 * i + 6 + k) for i in range(4) for k in range(6)], mt), M_)
    fl = L.get('flame', 'glow') # الديسة: glow فيها أزرق البلّور
    for a, q, H, w, mt in ((.5, .1, 1.12, .2, fl), (2.7, .16, .94, .18, 'ember'), (4.6, .15, .82, .17, fl), (1.6, .34, .7, .15, 'ember'), (3.7, .36, .64, .14, fl), (5.6, .34, .74, .15, 'ember'), (.1, .4, .46, .11, fl), (2.1, .46, .42, .1, fl), (4.1, .47, .4, .1, 'ember')): tongue(a, q * min(1, r / .8), H * (1 if r > 1 else .84), w, mt)
def p_amud(m, x, y, z, r, h, L): # عمود حجر بقاعدة وتاج
    c = L.get('stone', L['wall']); m.join(lathe([(r * 1.16, -.02), (r * 1.16, .09), (r * 1.02, .13), (r * .94, h * .5), (r * .88, h * 1.7), (r * 1.0, h * 1.8), (r * 1.2, h * 1.95), (r * 1.2, h * 2.08), (.004, h * 2.12)], 20, c, cap=False), T(x, y, z)); [m.join(lathe([(r * k + .004, h * q), (r * k + .018, h * (q + .04)), (r * k + .004, h * (q + .08))], 20, L['trim'], cap=False), T(x, y, z)) for k, q in ((1.0, .26), (.9, 1.6))]; m.join(lathe([(.09, h * 2.1), (.12, h * 2.2), (.09, h * 2.32), (.004, h * 2.4)], 12, c, cap=False), T(x, y, z)) # رأسه بلون الحجر: كان ذهبيًا، فعمودان متجاوران من فوق كعينين
def p_burj(m, x, y, z, r, h, L): # برج مدوّر بشرفات، وتحتها إفريز مثلثات متصل بين خطين. لا فتحات متفرقة على بدنه: كانت تبدو كملامح
    H = h * 1.5; R_ = lambda q: r * (1.02 - .18 * q); m.join(lathe([(r * 1.06, -.02), (r * 1.02, .14), (r * .84, H), (r * .92, H + .04), (r * .92, H + .12), (r * .7, H + .12), (r * .7, H + .02), (.004, H + .02)], 22, L['wall'], cap=False), T(x, y, z)); n = 11
    for q in (.58, .9): m.join(lathe([(R_(q) + .004, H * q - .02), (R_(q) + .022, H * q - .014), (R_(q) + .022, H * q + .014), (R_(q) + .004, H * q + .02)], 22, L['trim'], cap=False), T(x, y, z))
    for k in range(n): a = TAU * k / n; M_ = T(x, y, z) @ Matrix.Rotation(a, 4, 'Z') @ T(r * .82, 0, H + .1); m.join(Mesh().add([(-.07, -.1, 0), (.07, -.1, 0), (.07, .1, 0), (-.07, .1, 0), (-.05, 0, .17), (.05, 0, .17)], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)], L['trim']), M_)
    nz = max(12, round(TAU * r / .17)); z0, z1 = H * .58 + .02, H * .9 - .02
    for k in range(nz): a0, a1, am = TAU * k / nz, TAU * (k + 1) / nz, TAU * (k + .5) / nz; q0, q1 = R_(.6) + .012, R_(.88) + .012; m.join(Mesh().add([(q0 * cos(a0), q0 * sin(a0), z0), (q0 * cos(a1), q0 * sin(a1), z0), (q1 * cos(am), q1 * sin(am), z1)], [(0, 1, 2)], L['trim']), T(x, y, z))
POST.update(nar=p_nar, amud=p_amud, burj=p_burj)
def i_tyres(m, P, z, h, peak, L): # جزيرة كفرات ملوّنة في وسطها راية
    c = sum((Vector((*p, 0)) for p in P), Vector()) / len(P); R = (Vector((*P[0], 0)) - c).length; M_ = T(c.x, c.y, z); n = round(TAU * (R - .22) / .5)
    for j in range(2):
        for k in range(n): a = TAU * (k + .5 * j) / n; m.join(lathe([(.11, 0), (.21, 0), (.235, .04), (.235, .13), (.21, .17), (.11, .17), (.11, 0)], 12, ('tyre', 'white', 'red')[k % 3], cap=False), M_ @ T((R - .24) * cos(a), (R - .24) * sin(a), h * .5 * j))
    m.join(lathe([(R - .42, .02), (R - .5, h * .8), (R * .4, h + peak * .9), (.004, h + peak)], 24, L.get('soil', L['wall2']), cap=False), M_); m.join(tube([(0, 0, h), (0, 0, h + 1.5)], .035, 6, L['trim']), M_); m.join(Mesh().add([(0, 0, h + 1.46), (.62, .05, h + 1.32), (.6, .0, h + 1.12), (0, 0, h + 1.02)], [(0, 1, 2, 3), (3, 2, 1, 0)], L['hot']), M_)
    zq = lambda q: lerp(h * .8, h + peak * .9, (R - .5 - q) / (R * .6 - .5)) + .014 # حزام مربّعات الرالي، وكفرتان حول السارية. (كانت ثلاث نبتات متباعدة، فيبدو القرص وجهًا)
    for k in range(22): a0, a1 = TAU * k / 22, TAU * (k + 1) / 22; m.join(Mesh().add([(q * cos(a), q * sin(a), zq(q)) for q, a in ((R * .67, a0), (R * .67, a1), (R * .53, a1), (R * .53, a0))], [(0, 1, 2, 3)], 'white' if k % 2 else 'tyre'), M_)
    for j, c_ in enumerate(('red', 'tyre')): m.join(lathe([(.11, 0), (.23 - .03 * j, 0), (.26 - .03 * j, .04), (.26 - .03 * j, .12), (.23 - .03 * j, .16), (.11, .16)], 14, c_, cap=False), M_ @ T(0, 0, h + peak * .96 + .15 * j))
def i_plant(m, P, z, h, peak, L): # حوض مزروع بحافة حجر
    m.join(prism(ccw(P), z - .02, z + h * .86, L['wall'], L['wall'])); q = rings(Polygon(P).buffer(-.1, join_style=2)); [m.join(prism(e, z + h * .8, z + h, L.get('soil', L['wall2']), L.get('soil', L['wall2']))) for e, _ in q]; c = sum((Vector((*p, 0)) for p in P), Vector()) / len(P); R = (Vector((*P[0], 0)) - c).length
    for k in range(max(5, round(R * 7))): a, d = k * 2.4, (R - .28) * math.sqrt((k + .5) / max(5, round(R * 7))); m.join(rock(.2, k, 1, ('leaf', 'leaf2')[k % 2], .3, .8), T(c.x + d * cos(a), c.y + d * sin(a), z + h + .05)); m.join(rock(.06, k, 1, L.get('flower', L['hot']), .1, .9), T(c.x + d * cos(a) + .05, c.y + d * sin(a), z + h + .2)) if k % 3 == 0 else None
ISLE = dict(tyres=i_tyres, plant=i_plant)
def w_sham(m, P, h, t, r, L): # جدار شمع: عيون سداسية
    for a, b, ln, rz in segs(P):
        M0 = Matrix.Translation(a) @ Matrix.Rotation(rz, 4, 'Z'); m.join(cbox(ln, t, h, .06, L.get('wax', 'wax')), M0); n = max(1, int(ln / .25)); R = .1
        for i in range(n):
            for j in range(2 if h > .3 else 1):
                x = ln * (i + .5 + .5 * (j % 2)) / n
                if x > ln - .1: continue
                for sd in (-1, 1): m.join(lathe([(R, 0), (R, .014), (R * .74, .014), (R * .74, .004, L.get('honey', 'honey')), (.004, .004, L.get('honey', 'honey'))], 6, L.get('wax2', 'wax2'), cap=False), M0 @ T(x, sd * t / 2, .12 + .175 * j) @ Matrix.Rotation(-sd * pi / 2, 4, 'X'))
def p_shajar(m, x, y, z, r, h, L): # شجيرة في حوض حجر مدوّر
    st = L.get('stones', L.get('rock', ('s1', 's2'))); n = max(7, round(r * 19)); [m.join(box(-TAU * r / n * .46, -.07, -.02, TAU * r / n * .46, .0, .2 + .03 * (k % 2), st[k % len(st)]), T(x + r * cos(TAU * k / n), y + r * sin(TAU * k / n), z, rz=TAU * k / n + pi / 2)) for k in range(n)]; m.join(lathe([(r - .05, .14), (.004, .16)], 14, L.get('soil', 'terr'), cap=False), T(x, y, z)); m.join(tube([(0, 0, .1), (.03, .02, .55), (-.02, 0, .95)], .06, 7, L.get('trunk', 'trunk'), taper=lambda t: 1 - .5 * t), T(x, y, z))
    for k in range(9): a = k * 2.4; d = .34 * math.sqrt((k + .3) / 9); hh = .95 + .34 * (1 - (d / .34) ** 2) - .05 * (k % 2); m.join(rock(.27 - .03 * (k % 3), k + int(x * 3), 1, ('leaf', 'leaf2')[k % 2], .22, .85), T(x + d * cos(a), y + d * sin(a), z + hh)); m.join(rock(.045, k, 1, L.get('berry', L['hot']), .1, .95), T(x + (d + .2) * cos(a + .7), y + (d + .2) * sin(a + .7), z + hh - .02))
def p_finjan(m, x, y, z, r, h, L): # فنجان قهوة كبير على صحنه
    P_ = L.get('porcelain', 'white'); c = L.get('qahwa', L['dark']); k_ = L.get('karaz', L['hot']); # حافة كرزية عريضة وقهوة شقراء: الأبيض حول البني من فوق كان كعين
    m.join(lathe([(r * 1.02, .0), (r * 1.02, .03), (r * .8, .06), (r * .5, .07), (r * .52, .12), (r * .78, h * .5), (r * .94, h * 1.15), (r * 1.0, h * 1.5, k_), (r * .95, h * 1.52, k_), (r * .88, h * 1.3, k_), (r * .86, h * 1.24, c), (.004, h * 1.24, c)], 26, P_, cap=False), T(x, y, z)); [m.join(lathe([(r * k + .006, h * q), (r * (k + .035) + .006, h * (q + .1)), (r * k + .02, h * (q + .1))], 26, cc, cap=False), T(x, y, z)) for k, q, cc in ((.885, .9, L['cool']), (.93, 1.08, L['gold']))]
    for k in range(9): a = TAU * k / 9; m.join(Mesh().add([(0, -.05, 0), (0, .05, 0), (0, 0, .13)], [(0, 1, 2)], L['cool']), T(x, y, z) @ Matrix.Rotation(a, 4, 'Z') @ T(r * .8 + .03, 0, h * .56) @ Matrix.Rotation(.3, 4, 'Y'))
def fanus(m, M_, k=1, L=None): # فانوس معدني بزجاج مضيء
    c = L['hot']; m.join(lathe([(.004, .0), (.13 * k, .0), (.15 * k, .04 * k), (.11 * k, .07 * k), (.105 * k, .09 * k, 'glow'), (.12 * k, .2 * k, 'glow'), (.105 * k, .32 * k, 'glow'), (.12 * k, .34 * k, c), (.15 * k, .37 * k, c), (.09 * k, .46 * k, c), (.03 * k, .5 * k, L['gold']), (.004, .54 * k, L['gold'])], 8, c, cap=False), M_); [m.join(tube([(.118 * k * cos(a), .118 * k * sin(a), .07 * k), (.132 * k * cos(a), .132 * k * sin(a), .2 * k), (.118 * k * cos(a), .118 * k * sin(a), .34 * k)], .012 * k, 4, L['gold']), M_) for a in (TAU * j / 8 for j in range(8))]
def p_fanus(m, x, y, z, r, h, L): # عمود فانوس
    m.join(lathe([(r * 1.05, -.02), (r * 1.05, .1), (r * .8, .14), (r * .34, .2), (r * .26, .3), (r * .24, 1.0), (r * .4, 1.04), (r * .5, 1.1), (.004, 1.1)], 14, L.get('stone', L['wall']), cap=False), T(x, y, z)); m.join(lathe([(r * .82, .125), (r * .86, .15), (r * .7, .165)], 14, L['gold'], cap=False), T(x, y, z)); fanus(m, T(x, y, z + 1.1), 1.35, L)
def c_sallah(m, w, d, h, L, r): # سلّة خوص على عجل
    k_basket(m, T(0, 0, .1), w * .98, d * 1.1, h * .9, r, L); [wheel(m, x, s * d * .42, .1, .1, .04, L) for x in (-w * .28, w * .28) for s in (-1, 1)]
def c_fanus(m, w, d, h, L, r): # فانوس كبير على قاعدة تنزلق
    k = min(w, d); m.join(lathe([(w * .5, .02), (w * .5, .12), (w * .42, .17), (.004, .17)], 14, L['beam'], cap=False)) # زجاجه أسطوانة واحدة متصلة، بلا ألواح تشبه العيون
    m.join(lathe([(k * .4, .17), (k * .43, .2), (k * .36, .24, 'glow'), (k * .4, .24 + k * .34, 'glow'), (k * .36, .24 + k * .68, 'glow'), (k * .45, .25 + k * .7, L['hot']), (k * .4, .25 + k * .82, L['hot']), (k * .16, .25 + k * 1.0, L['hot']), (k * .1, .25 + k * 1.08, L['gold']), (.004, .25 + k * 1.14, L['gold'])], 16, L['gold'], cap=False))
    [m.join(lathe([(q * k + .004, z_ - .012), (q * k + .016, z_), (q * k + .004, z_ + .012)], 16, L['gold'], cap=False)) for q, z_ in ((.385, .24 + k * .17), (.4, .24 + k * .34), (.385, .24 + k * .51))]
def m_sakhra(m, P, z, h, r, L): # كتلة جبل: طبقات حجر متعرّجة تضيق إلى الأعلى
    mt = L.get('mass', L.get('strata', ('rock4', 'rock1', 'rock3', 'rock2', 'rock1'))); Q = Polygon(ccw(P)); H = h * 1.7; n = 6; z0 = z - .03; sm_ = Q.buffer(-.12, join_style=2).buffer(.1, quad_segs=2)
    zs = [0]; [zs.append(zs[-1] + (1 + r.uniform(-.35, .35)) / n) for _ in range(n)]; zs = [q / zs[-1] for q in zs]
    for j in range(n):
        g = sm_.buffer(-.02 - .05 * j - (.05 if j % 2 else 0) - r.uniform(0, .03), quad_segs=2)
        for ex, _ in rings(g): v = [(x + .025 * sin(7 * y + j), y + .025 * cos(6 * x + j * 2)) for x, y in ex]; m.join(prism(ccw(v), z0 + H * zs[j] - .015, z0 + H * zs[j + 1], mt[j % len(mt)], L.get('cap', mt[-1]) if j == n - 1 else mt[j % len(mt)]))
    b = Q.exterior; k = max(5, round(b.length / 1.1)) # حجارة ساقطة عند القدم من داخل الحد
    for i in range(k): p = sm_.buffer(-.1).exterior.interpolate((i + r.uniform(.1, .9)) / k, normalized=True) if not sm_.buffer(-.1).is_empty and sm_.buffer(-.1).geom_type == 'Polygon' else b.interpolate(i / k, normalized=True); m.join(rock(r.uniform(.1, .17), r.randrange(99), 1, mt[i % len(mt)], .25, .7), T(p.x, p.y, z + H * r.choice((.0, .0, zs[2], zs[4]))))
    t = sm_.buffer(-.42)
    for g in (t.geoms if hasattr(t, 'geoms') else [t]):
        if g.is_empty: continue
        for i in range(max(1, round(g.area / 2.2))): c = g.representative_point() if i == 0 else g.exterior.interpolate(r.random(), normalized=True); m.join(rock(r.uniform(.13, .22), i, 1, L.get('scrub', 'leaf'), .3, .75), T(c.x, c.y, z0 + H + .03))
POST.update(shajar=p_shajar, finjan=p_finjan, fanus=p_fanus); CART.update(sallah=c_sallah, fanus=c_fanus); WALL.update(sham=w_sham)

def draw(s):
    """يرسم كل ما في ساحات الحفرة: s رحلة (Journey)"""
    h, L, m, d = s.h, s.L, s.fix, s.dec; r = random.Random(s.i * 17 + 3); base = L.get('hajiz', 'mud')
    for a in s.my:
        k = a.get('skin') or a.get('kind')
        if a['g'] >= 0: continue
        if k == 'hajiz': WALL.get(a.get('tag') or base, w_mud)(m, a['pts'], a['h'], a['th'], r, L)
        elif k == 'kutla': P = [Vector((*p, a['z'])) for p in a['pts']]; c = sum(P, Vector()) / 4; e = P[1] - P[0]; f = P[2] - P[1]; BOX.get(a.get('tag') or L.get('kutla', 'crate'), k_crate)(m, Matrix.Translation(c) @ Matrix.Rotation(math.atan2(e.y, e.x), 4, 'Z'), e.length, f.length, a['h'], r, L)
        elif k == 'amud':
            f_ = POST.get(a.get('tag') or L.get('amud', 'jar'), p_jar); f_(m, a['x'], a['y'], a['z0'], a['r'], a['z1'] - a['z0'], L); (ghita(s, T(a['x'], a['y'], a['z0']), a['r'], a['z1'] - a['z0']) if f_ is p_jar and a['g'] < 0 else None)
        elif k == 'sakhra': m_sakhra(m, a['pts'], a['z'], a['h'], r, L)
        elif k == 'biir': well(s, a)
        elif k == 'jazira2': ISLE.get(a.get('tag') or L.get('jazira', 'plant'), i_plant)(m, a['pts'], a['z'], a['h'], a.get('peak', .25), L)
        elif k == 'sayaj': w_fence(m, a['pts'], a['h'] - .02, a['th'], r, L)
        elif k == 'tall': h.fix, q = m, h.fix; h.mound(a, L.get('tall', L['slide']), ring=L['mark']); h.fix = q
        elif k == 'saha': court(s, a); deco(s, a)
        elif k == 'buqa': buqa(s, a)
        elif k == 'jura': # ثلاثة أسهم تكبر نحو الحافة: من هنا تطير الكرة
            p, f = Vector(a['p']), Vector((*a['d'], 0)); n = Vector((-f.y, f.x, 0))
            for i in range(3):
                c = p + f * (.44 * i) + Vector((0, 0, .004)); w = .26 + .07 * i
                for e in (-1, 1): V = [c + f * .12, c + f * .32, c + n * (w * e), c + n * (w * e) - f * .2]; d.add([tuple(q) for q in V], [(0, 1, 2, 3)] if e < 0 else [(3, 2, 1, 0)], L.get('mark', 'inlay'))
    for i in range(len(h.mt)): # المتحركات
        A = [a for a in s.my if a['g'] == i]
        if not A: continue
        k = A[0]['skin']; q = h.mt[i]; mv = s.d['movers'][i]
        if k == 'jisr': lift(s, q, A[0])
        elif k == 'laff': turnstile(s, q, A, r, base, mv)
        elif k == 'araba': slider(s, q, A[0], mv, r)
        elif k == 'daira': orbit(s, q, A, mv, r)
        elif k == 'mashi': walker(s, q, A[0], mv)
def face(m, ex, ho, z, mat): # وجه مستوٍ بفتحاته، ووجهه إلى أعلى
    from mathutils.geometry import tessellate_polygon
    RS = [ccw(ex)] + [ccw(q)[::-1] for q in ho]; fl = [p for l in RS for p in l]
    if not ho and len(ex) < 5: m.add([(p[0], p[1], z) for p in RS[0]], [tuple(range(len(ex)))], mat); return
    F = []
    for t in tessellate_polygon([[Vector((p[0], p[1], 0)) for p in l] for l in RS]): a, b, c = (fl[i] for i in t); k = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); F.append(tuple(t) if k > 0 else (t[0], t[2], t[1])) if abs(k) > 1e-7 else None
    m.add([(p[0], p[1], z) for p in fl], F, mat)
# نقش أرض كل ساحة (بمعرّف الحفرة، ساحة بعد ساحة): لكل ساحة أرضها، بلونين من ألوان العالم نفسه
# والاسم بعد النقطتين خامة الأرض من look.json (تبن وطين وخوص وماء…)، وبلا اسم: لون العالم المعتاد
NAQSH = dict(saqiya='ring:tibn', pivot='band:maa', towers='brick:tin', basins='dia', sawani='check:tibn ring', houses='brick:khos check:tin', barn='dia:maa', qantara='dia:tin check', ain='frame:khos band:maa',
    nar='ring:sadu', aswar='brick:hajar', mihras='dia:ghurub', rally='check:raml', jubbah='tri', mubayyat='band:raml check', manjaniq='brick:hajar ring:ghurub', mamsha='check:raml dia:hajar', airif='tri brick:ghurub frame:sadu',
    maabar='tri:sakhr', sayl='band:maa', jalameed='ring:sakhr', mizan='check', ballur='hex:ballur', amidah='frame dia:sakhr', shallal='band:maa check:nabat', muallaq='tri:sakhr brick', infiraj='dia:sakhr frame check:nabat',
    madraj='band:bunn', sallah='dia', finjan='brick:khashab', khaliyah='hex:shama', ghuyum='check:sahab band:sahab', fawanis='frame:marw tri:bunn', hisn='ring dia:marw', qurs='check:khashab brick', qimmah='tri:bunn band:sahab frame:marw')
def cells(a, U, kind='check', step=1.25): # رقعة أرض الساحة: (مضلع، فتحاته، لونه)
    o = Vector(a['o']); X, Y = Vector((*a['x'], 0)), Vector((*a['y'], 0)); w, l = a['W'], a['L']; V = lambda u, v: tuple(round(c, 5) for c in (o + X * u + Y * v)[:2]); kind, _, th = kind.partition(':'); C = (th + '1', th + '2') if th else ('court', 'court2')
    def out(P, k): # P بإحداثيات الساحة
        c = Polygon([V(u, v) for u, v in P]).intersection(U)
        for ex, ho in rings(c): yield ex, ho, C[k % 2]
    if kind == 'dia': # معيّنات
        q = step * 1.02; R = lambda i, j: ((i - j) * q * .7071, (i + j) * q * .7071); n = int((w + l) / q) + 2
        for i in range(-n, n):
            for j in range(-n, n):
                P = [R(i, j), R(i + 1, j), R(i + 1, j + 1), R(i, j + 1)]
                if max(p[0] for p in P) > -w / 2 and min(p[0] for p in P) < w / 2 and max(p[1] for p in P) > 0 and min(p[1] for p in P) < l: yield from out(P, i + j)
    elif kind == 'brick': # طوب متداخل
        ny = max(2, round(l / 1.1)); bw = 2.2; h = l / ny
        for j in range(ny):
            u = -w / 2 - (bw / 2 if j % 2 else 0); k = 0
            while u < w / 2: yield from out([(max(u, -w / 2), j * h), (min(u + bw, w / 2), j * h), (min(u + bw, w / 2), (j + 1) * h), (max(u, -w / 2), (j + 1) * h)], k + j // 2); u += bw; k += 1
    elif kind == 'band': # أشرطة بعرض الساحة
        n = max(3, round(l / 1.05)); n += 1 - n % 2
        for j in range(n): yield from out([(-w / 2, l * j / n), (w / 2, l * j / n), (w / 2, l * (j + 1) / n), (-w / 2, l * (j + 1) / n)], j)
    elif kind == 'tri': # مثلثات
        n = max(3, round(l / 1.35)); h = l / n; b = 1.6; m = int(w / b) + 2
        for j in range(n):
            for i in range(-m, m):
                u = i * b + (b / 2 if j % 2 else 0); yield from out([(u, j * h), (u + b, j * h), (u + b / 2, (j + 1) * h)], 0); yield from out([(u + b, j * h), (u + b * 1.5, (j + 1) * h), (u + b / 2, (j + 1) * h)], 1)
    elif kind == 'hex': # خلايا
        r = .82; dx, dy = r * 1.5, r * 1.7320508
        for i in range(-int(w / dx) - 1, int(w / dx) + 2):
            for j in range(-1, int(l / dy) + 2):
                cx, cy = i * dx, j * dy + (dy / 2 if i % 2 else 0); yield from out([(cx + r * cos(TAU * k / 6), cy + r * sin(TAU * k / 6)) for k in range(6)], 1 if (j + (i % 2 and 2) + (i // 2) * 0) % 3 == 0 else 0)
    elif kind == 'ring': # حلقات حول الوسط
        c = l / 2; r1 = math.hypot(w / 2, c) if not a.get('round') else max(w, l) / 2 + .2; st = 1.3; k = 0; r = .75; ng = lambda r, n: Polygon([(r * cos(TAU * q / n), c + r * sin(TAU * q / n)) for q in range(n)]); B = ng(r, 24); yield from out(list(B.exterior.coords)[:-1], 1)
        while r < r1: # كل حلقة تُقطع بحد الحلقة التي داخلها نفسه، فلا يبقى بينهما شق
            n = 2 * max(3, round(r * 2.2 + 1.5)); e = min(r + st, r1 + .3); B2 = ng(e, n * 3)
            for q in range(n):
                A = [TAU * (q + t / 3) / n for t in range(4)]; g = Polygon([(0, c)] + [(e * 1.3 * cos(x), c + e * 1.3 * sin(x)) for x in A]).intersection(B2).difference(B)
                for ex, _ in rings(g): yield from out(ex, q + k)
            B = B2; r += st; k += 1
    elif kind == 'frame': # سجادة: إطار، ثم معيّنات صغيرة على حافتها، ووسط مربعات
        b = 1.05; X0, X1, Y0, Y1 = -w / 2, w / 2, 0, l; from shapely.geometry import box as sbox; from shapely.affinity import affine_transform as af; I = sbox(X0 + b, Y0 + b, X1 - b, Y1 - b); G = lambda P: af(P, [X.x, Y.x, X.y, Y.y, o.x, o.y])
        for ex, ho in rings(G(sbox(X0, Y0, X1, Y1).difference(I)).intersection(U)): yield ex, ho, C[1]
        T_ = []; sp = .95
        for (x0, y0, x1, y1, nx_, ny_) in ((X0 + b, Y0 + b, X1 - b, Y0 + b, 0, 1), (X1 - b, Y0 + b, X1 - b, Y1 - b, -1, 0), (X1 - b, Y1 - b, X0 + b, Y1 - b, 0, -1), (X0 + b, Y1 - b, X0 + b, Y0 + b, 1, 0)):
            L_ = math.hypot(x1 - x0, y1 - y0); n = max(2, round(L_ / sp)); [T_.append(Polygon([(lerp(x0, x1, q / n), lerp(y0, y1, q / n)), (lerp(x0, x1, (q + 1) / n), lerp(y0, y1, (q + 1) / n)), (lerp(x0, x1, (q + .5) / n) + nx_ * .5, lerp(y0, y1, (q + .5) / n) + ny_ * .5)])) for q in range(n)]
        TT = unary_union(T_).buffer(0); mq = min(2.3, w / 2 - b - .85); mr = 1.35 if mq == 2.3 else mq * .587; M_ = Polygon([(0, l / 2 - mq), (mq, l / 2), (0, l / 2 + mq), (-mq, l / 2)]); m_ = Polygon([(0, l / 2 - mr), (mr, l / 2), (0, l / 2 + mr), (-mr, l / 2)]) # المعيّن لا يلامس مثلثات الحافة، فلا تبقى نقطة سوداء عند زاويته
        for P, c in ((TT, C[1]), (M_.difference(m_), C[1]), (m_.union(I.difference(TT).difference(M_)), C[0])):
            for ex, ho in rings(G(P.intersection(I)).intersection(U)): yield ex, ho, c
    else:
        nx, ny = max(2, round(w / step)), max(2, round(l / step))
        for i in range(nx):
            for j in range(ny): yield from out([(-w / 2 + w * (i + e) / nx, l * (j + f) / ny) for e, f in ((0, 0), (1, 0), (1, 1), (0, 1))], i + j)
def buqa(s, a):
    """بقعة يختلف إحساسها: تبن، ورمل بتموّجاته، وحصى، وطحلب، وحبوب بن تُجفَّف، ووحل، وبلّور مصقول. تفاصيلها أخفض من سنتيمترين فلا تغطي الكرة"""
    L = s.L; k = a.get('tag') or 'raml'; P = Polygon(ccw([p[:2] for p in a['pts']])); z = a['z']['z'] if isinstance(a['z'], dict) else a['z']; m, d = s.fix, s.dec; r = random.Random(int(P.centroid.x * 13 + P.centroid.y * 7)); x0, y0, x1, y1 = P.bounds; A = P.area
    def pts(n, pad=.06): # نقاط موزّعة داخل البقعة
        out = []; Q = P.buffer(-pad); t = 0
        while len(out) < n and t < n * 30:
            t += 1; p = Point(r.uniform(x0, x1), r.uniform(y0, y1))
            if Q.contains(p): out.append((p.x, p.y))
        return out
    def base(c1, c2=None, e=.1): # الأرض، وحافتها بلون ثانٍ
        for ex, ho in rings(P): face(m, ex, ho, z, c2 or c1)
        if c2: [face(m, ex, ho, z + .003, c1) for ex, ho in rings(P.buffer(-e))]
    def lump(x, y, R, h, c, n=6): m.join(lathe([(R, z), (R * .72, z + h * .8), (.002, z + h)], n, c, cap=False), T(x, y, 0, rz=r.uniform(0, 3)))
    if k == 'tibn': # قش مبعثر
        base('straw', L.get('tibn2', 'tibn2')); [m.join(box(-l / 2, -.009, 0, l / 2, .009, .012, r.choice(('straw', 'tibn2', 'crop3'))), T(x, y, z + .002 + r.uniform(0, .012), rz=r.uniform(0, 3.14), ry=r.uniform(-.05, .05))) for (x, y), l in ((p, r.uniform(.14, .34)) for p in pts(int(A * 30)))]
        for x, y in [(p.x, p.y) for p in (P.exterior.interpolate(i / 26, normalized=True) for i in range(26))]: m.join(box(-.13, -.009, 0, .13, .009, .012, 'straw'), T(x + r.uniform(-.1, .1), y + r.uniform(-.1, .1), z + .003, rz=r.uniform(0, 3.14)))
    elif k in ('raml', 'wahl'): # تموّجات الريح، أو أخاديد الوحل
        c1, c2 = (L.get('raml', 'sand'), L.get('raml2', 'path')) if k == 'raml' else ('mud2', 'mud'); base(c1, c2); g = .27 if k == 'raml' else .36; n = int((y1 - y0) / g) + 2; f = r.uniform(0, 6); Q = P.buffer(-.14)
        if k == 'wahl': # وحل: برك ماء صغيرة لامعة بحواف أفتح، لا أخاديد كألواح الخشب
            C_ = []
            for x, y in pts(60, .3):
                R = r.uniform(.16, .36)
                if len(C_) > 7 or any(math.hypot(x - u, y - v) < R + q + .1 for u, v, q in C_): continue
                C_.append((x, y, R)); f_ = r.uniform(0, 6); B_ = lambda e: Polygon([(x + (R + e) * (1 + .16 * sin(2 * a_ + f_) + .09 * sin(3 * a_ + 2 * f_)) * cos(a_), y + (R + e) * .8 * (1 + .16 * sin(2 * a_ + f_) + .09 * sin(3 * a_ + 2 * f_)) * sin(a_)) for a_ in [TAU * i / 18 for i in range(18)]]).buffer(0).intersection(P.buffer(-.06))
                for e, cc, dz in ((.06, 'mud', .004), (0, L['cool'], .007)): [face(m, ex, ho, z + dz, cc) for ex, ho in rings(B_(e))]
            n = 0
        for j in range(n): # تموّجات قصيرة متقطعة مرسومة على الرمل، بلا بروز يرمي ظلًا أسود
            ln = [(x0 + (x1 - x0) * i / 26, y0 + j * g + .07 * sin(i * .55 + j * .7 + f) + .04 * sin(i * 1.3 + f)) for i in range(27)]; i = r.randrange(3)
            while i < 25:
                e = min(26, i + r.randrange(3, 8)); c = Q.intersection(LineString(ln[i:e + 1])); i = e + r.randrange(1, 3)
                for q in (c.geoms if hasattr(c, 'geoms') else [c]):
                    if q.length > .2: d.join(sweep([(.022, .004), (-.022, .004)], [(x, y, z) for x, y in q.coords], c2))
        if k == 'raml': [lump(x, y, r.uniform(.02, .045), r.uniform(.012, .02), r.choice(L.get('rock', ('s1', 's2'))[:2]), 5) for x, y in pts(int(A * 5))]
    elif k == 'hasa': # حصى مرصوص
        base(L.get('soil', 'path'), L.get('rock', ('s1',))[0], .06); RK = L.get('rock', ('s1', 's2')); [lump(x, y, r.uniform(.045, .1), r.uniform(.012, .022), r.choice(RK), r.choice((5, 6))) for x, y in pts(int(A * 26))]
    elif k == 'tuhlub': # طحلب بأزهار صغيرة
        base('moss', 'leaf', .05); [lump(x, y, r.uniform(.06, .14), r.uniform(.014, .024), r.choice(('moss', 'leaf', 'leaf3', 'moss')), 6) for x, y in pts(int(A * 20))]; [lump(x, y, .022, .03, r.choice(('white', 'bloom')), 5) for x, y in pts(int(A * 3))]
    elif k == 'bunn': # منشر البن: حصير مستطيل فيه ثلاثة أحواض، من الثمر الأحمر إلى الحب الجاف، في سطور مستقيمة
        O = Vector(a['pts'][0][:2]); X = Vector(a['pts'][1][:2]) - O; Y = Vector(a['pts'][3][:2]) - O; W_, L_ = X.length, Y.length; X /= W_; Y /= L_; at = lambda u, v: tuple(O + X * u + Y * v); base('rope', 'wood2', .06); m3 = W_ / 3
        for i in (1, 2): q = [at(i * m3 - .03, .06), at(i * m3 + .03, .06), at(i * m3 + .03, L_ - .06), at(i * m3 - .03, L_ - .06)]; face(m, q, [], z + .012, 'wood2')
        for b in range(3):
            c = ('red', 'karaz', 'qahwa')[b]; nu, nv = int((m3 - .14) / .108), int((L_ - .18) / .122)
            for i in range(nu + 1):
                for j in range(nv + 1): lump(*at(b * m3 + .07 + (m3 - .14) * i / nu + r.uniform(-.008, .008), .09 + (L_ - .18) * j / nv + r.uniform(-.008, .008)), (.054, .05, .046)[b], .026, c, 4)
    elif k == 'ballur': # بلّور مصقول: كِسر كبيرة لامعة بينها عروق فاتحة
        from shapely.ops import voronoi_diagram; from shapely.geometry import MultiPoint
        base('white', 'crystal2', .06); V = [(p.x, p.y) for p in (P.exterior.interpolate(i / 7, normalized=True) for i in range(7))]; c = P.centroid; G = voronoi_diagram(MultiPoint([(c.x + (x - c.x) * f + r.uniform(-.2, .2), c.y + (y - c.y) * f + r.uniform(-.2, .2)) for f in (.3, .78) for x, y in V]), envelope=P.buffer(1))
        for i, g in enumerate(sorted(G.geoms, key=lambda g: (round(g.centroid.x, 3), g.centroid.y))): [face(m, ex, ho, z + .006, ('ballur', 'crystal2', 'ballur', 'crystal', 'crystal2')[i % 5]) for ex, ho in rings(g.intersection(P.buffer(-.09)).buffer(-.022))]
def tier(s, a, z, nq):
    """لون لكل درجة: كلما نزلت الدرجة غمق لونها، فتُعرف المدرّجات من أول نظرة (بنّ، ثم bunnb، ثم bunnc في look.json)"""
    lv = a.get('lev') or []; i = next((k for k, (_, h) in enumerate(lv) if abs(z - a['o'][2] - (h - lv[0][1])) < .05), 0); t = nq + '_bc'[min(i, 2)] if i else nq
    return t if ':' in nq and t.split(':')[1] + '1' in s.W.L['mats'] else nq
def darj(s, a, U, z):
    """حافة تنزل: اللاعب ينظر من فوقها فلا يرى أنها درجة. نرسم وجهها أسفلها مباشرة، وتحته أسهم صغيرة إلى النزول"""
    L = s.L; o = Vector(a['o']); X, Y = Vector((*a['x'], 0)), Vector((*a['y'], 0)); w = a['W'] / 2; V = lambda u, v: tuple(round(c, 5) for c in (o + X * u + Y * v)[:2]); lv = a.get('lev') or []; U = U.buffer(-.03)
    put = lambda P, k, q: [face(s.dec, ex, ho, z + q, k) for ex, ho in rings(Polygon([V(u, v) for u, v in P]).intersection(U))]
    for (_, h0), (y, h1) in zip(lv, lv[1:]):
        if h1 >= h0 or abs(z - o.z - (h1 - lv[0][1])) > .05: continue
        put([(-w, y - .1), (w, y - .1), (w, y + .17), (-w, y + .17)], L['under'], .004); put([(-w, y + .17), (w, y + .17), (w, y + .21), (-w, y + .21)], L['dark'], .004); n = round(2 * w / .8)
        for k in range(n): u = -w + 2 * w * (k + .5) / n; put([(u - .13, y + .32), (u + .13, y + .32), (u, y + .47)], L['under'], .005)
def court(s, a):
    """زوايا الساحة: أعمدة صغيرة برؤوس ذهبية"""
    L = s.L; o = Vector(a['o']); X, Y = Vector((*a['x'], 0)), Vector((*a['y'], 0)); w, l = a['W'], a['L']; V = lambda u, v: tuple((o + X * u + Y * v)[:2]); lv = a.get('lev') or [[0, 0]]; dz = lambda v: [h for q, h in lv if v >= q - .2][-1] - lv[0][1]
    if a.get('round') or (ATRAF.get(s.h.h['id'], '-').split() + ['-'] * 3)[a['n'] - 1] == 'burj': return
    for u, v in ((-w / 2 - .08, -.08), (w / 2 + .08, -.08), (w / 2 + .08, l + .08), (-w / 2 - .08, l + .08)): z_ = o.z + dz(v); s.fix.join(lathe([(.17, z_ - .1), (.17, z_ + .44), (.2, z_ + .46), (.2, z_ + .52), (.1, z_ + .56, L['gold']), (.13, z_ + .64, L['gold']), (.1, z_ + .72, L['gold']), (.004, z_ + .78, L['gold'])], 12, L['rim'], cap=False), T(*V(u, v), 0))
# ما حول كل ساحة: شرفة تخرج من سورها وعليها ما يدل على المكان، أو أبراج على أركانها. (ساحة بعد ساحة، و - بلا إضافة)
ATRAF = dict(towers='burj', basins='sahar', sawani='tibn -', houses='sahar jarra', barn='tibn', qantara='jarra sahar', ain='souq sahar',
    aswar='burj', mihras='souq', rally='atar', jubbah='-', mubayyat='- sahar', manjaniq='burj atar', mamsha='sahar burj', airif='- burj burj',
    maabar='jarra', sayl='sahar', mizan='jarra', amidah='jarra burj', shallal='- sahar', muallaq='- jarra', infiraj='- souq sahar',
    madraj='sahar', sallah='jarra', finjan='jarra', ghuyum='- jarra', fawanis='souq sahar', hisn='- burj', qurs='sahar jarra', qimmah='- - souq')
def stall(L, r, c): # دكان: مظلة مخططة على أربع قوائم، وطاولة عليها بضاعة. ص إلى الخارج
    m = Mesh(); w, d = 1.62, 1.0
    for x in (-w / 2, w / 2): m.join(box(x - .035, .06, 0, x + .035, .13, 1.2, L['beam'])); m.join(box(x - .035, d - .1, 0, x + .035, d - .03, .96, L['beam']))
    n = 7
    for i in range(n): x0, x1 = -w / 2 - .1 + (w + .2) * i / n, -w / 2 - .1 + (w + .2) * (i + 1) / n; q = [(x0, -.06, 1.2), (x1, -.06, 1.2), (x1, d + .1, .96), (x0, d + .1, .96)]; m.add(q + [(x, y, z - .035) for x, y, z in q], [(0, 1, 2, 3), (7, 6, 5, 4), (4, 5, 1, 0), (6, 7, 3, 2), (5, 6, 2, 1), (7, 4, 0, 3)], c[i % 2]); m.add([(x0, -.075, 1.19), (x1, -.075, 1.19), ((x0 + x1) / 2, -.085, 1.03)], [(0, 2, 1), (0, 1, 2)], c[i % 2]) # وحاشية مثلثة
    m.join(box(-w / 2 + .12, .3, 0, w / 2 - .12, d - .16, .4, L['beam2'])); m.join(box(-w / 2 + .06, .26, .4, w / 2 - .06, d - .12, .45, L['beam'])); F = L.get('fruit', ('red', 'gold'))
    for i in range(4): k = r.choice(F); x = -w / 2 + .32 + i * (w - .64) / 3; [m.join(rock(.075, i * 5 + j, 1, k, .1, .9), T(x + .09 * cos(j * 2.1), .54 + .1 * sin(j * 2.1), .5 + (.07 if j == 3 else 0))) for j in range(4)]
    return m
def deco(s, a):
    k = (ATRAF.get(s.h.h['id'], '-').split() + ['-'] * 3)[a['n'] - 1]
    if k == '-' or a.get('round') or not s.R: return
    L = s.L; o = Vector(a['o']); X, Y = Vector((*a['x'], 0)), Vector((*a['y'], 0)); w, l = a['W'], a['L']; V = lambda u, v: o + X * u + Y * v; lv = a.get('lev') or [[0, 0]]; dz = lambda v: [h for q, h in lv if max(0, v) >= q - .2][-1] - lv[0][1]; r = random.Random(a['n'] * 7 + len(s.h.h['id'])); fx = s.fix
    WP = lambda P: Polygon([tuple((s.h.M @ Vector((p.x, p.y, 0)))[:2]) for p in P]); own = WP([V(-w / 2, 0), V(w / 2, 0), V(w / 2, l), V(-w / 2, l)]); oth = unary_union([s.R.low] + [q for q, z in s.R.tk]).difference(own.buffer(.3)) # بقية الحفر ودروبها
    if k == 'burj': # أربعة أبراج صغيرة تحمل الأركان
        for u, v in ((-w / 2 - .22, -.22), (w / 2 + .22, -.22), (w / 2 + .22, l + .22), (-w / 2 - .22, l + .22)):
            P = V(u, v); q = s.h.M @ Vector((P.x, P.y, 0)); z_ = o.z + dz(v)
            if oth.distance(Point(q.x, q.y)) < .55: continue
            s.R.low = s.R.low.union(Point(q.x, q.y).buffer(.6)) # حتى لا تُزرع فيه نخلة أو صخرة
            fx.join(lathe([(.1, z_ - 1.5), (.3, z_ - 1.1), (.5, z_ - .5), (.5, z_ + .0)], 16, L['wall'], cap=False), T(P.x, P.y, 0)); p_burj(fx, P.x, P.y, z_, .47, .78, L)
        return
    C = [(L['hot'], L['trim']), (L['cool'], L['trim']), (L['gold'], L['trim'])]; n = max(2, int((l - 1) // 2.3)); g = 0
    for sd in (1, -1):
        for i in range(n):
            v = l * (i + .5) / n; u0 = w / 2 + .15; Q = [V(sd * u0, v - 1.0), V(sd * (u0 + 1.25), v - 1.0), V(sd * (u0 + 1.25), v + 1.0), V(sd * u0, v + 1.0)]
            if WP(Q).buffer(.18).intersects(oth) or (k != 'souq' and (i + (sd < 0)) % 2): continue
            s.R.low = s.R.low.union(WP(Q)); z_ = o.z + dz(v); P = V(sd * u0, v); D = X * sd; M_ = Matrix.Translation((P.x, P.y, z_)) @ Matrix.Rotation(math.atan2(D.y, D.x) - pi / 2, 4, 'Z'); g += 1
            fx.join(box(-.98, -.02, -.14, .98, 1.22, 0, L['plinth']), M_); fx.join(box(-1.02, 1.18, -.17, 1.02, 1.27, .03, L['trim']), M_)
            for x in (-.72, 0, .72): fx.join(Mesh().add([(x - .06, 0, -.14), (x + .06, 0, -.14), (x + .06, 0, -.8), (x - .06, 0, -.8), (x - .06, 1.05, -.14), (x + .06, 1.05, -.14)], [(0, 3, 4), (1, 5, 2), (3, 2, 5, 4)], L['beam']), M_) # كتائف تحمل الشرفة
            if k == 'souq': fx.join(stall(L, r, C[(g - 1) % 3]), M_)
            elif k == 'tibn': [k_bale(fx, M_ @ T(x, y, z, rz=q), .82, .5, .36, r, L) for x, y, z, q in ((-.46, .5, 0, .05), (.46, .56, 0, -.08), (.0, .52, .36, .03))]
            elif k == 'jarra': [(p_jar_at(fx, M_ @ T(x, y, 0), rr, hh, L), ghita(s, M_ @ T(x, y, 0), rr, hh)) for x, y, rr, hh in ((-.55, .62, .27, .62), (.08, .5, .33, .8), (.62, .66, .23, .5))]
            elif k == 'sahar': k_crate(fx, M_ @ T(-.45, .55, 0, rz=.1), .74, .5, .34, r, L); k_crate(fx, M_ @ T(-.4, .57, .36, rz=-.12), .62, .44, .3, r, L); k_basket(fx, M_ @ T(.5, .55, 0), .62, .62, .42, r, L)
            elif k == 'atar': [fx.join(lathe([(.13, 0), (.27, 0), (.3, .035), (.3, .12), (.27, .155), (.13, .155), (.13, 0)], 14, ('tyre', 'white', 'red')[(j + q) % 3], cap=False), M_ @ T(x, .55, j * .155)) for q, (x, c_) in enumerate(((-.6, 4), (.0, 3), (.6, 5))) for j in range(c_)]
def p_jar_at(m, M_, r, h, L): q = Mesh(); p_jar(q, 0, 0, 0, r, h, L); m.join(q, M_)
def lift(s, q, a): # جسر يغوص ويطلع: ألواح، وأربعة أعمدة بحبال
    L = s.L; z = plane(a['z']); P = [Vector((*p, z(*p))) for p in a['pts']]; ln = (P[3] - P[0]).length; n = max(3, round(ln / .24)); s.h.mt[a['g']].join(prism(ccw([tuple(p[:2]) for p in P]), P[0].z - .16, P[0].z - .05, L['cool'], L['cool']))
    for i in range(n): t0, t1 = (i + .03) / n, (i + .97) / n; A = [P[0].lerp(P[3], t0), P[1].lerp(P[2], t0), P[1].lerp(P[2], t1), P[0].lerp(P[3], t1)]; q.add([tuple(v - UP * .06) for v in A] + [tuple(v) for v in A], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], L['trim'] if i in (0, n - 1) else L['beam2'] if i % 2 else L['beam'])
    c = sum(P, Vector()) / 4
    for p in P: e = (p - c); e.z = 0; w = p + e.normalized() * .16; s.fix.join(lathe([(.07, -.5), (.06, .5), (.09, .52), (.09, .58), (.004, .64)], 8, L['hot'], cap=False), T(w.x, w.y, p.z))
def turnstile(s, q, A, r, base, mv): # حاجز (أو أكثر) يلف بعد كل ضربة: دائرته مرسومة على الأرض
    L = s.L; Ws = [a for a in A if a['t'] == 'wall']; p = next((a for a in A if a['t'] == 'post'), None); [WALL.get(w.get('tag') or L.get('laff', 'fence'), w_fence)(q, w['pts'], w['h'], w['th'], r, L) for w in Ws]; x, y, z = mv['piv']; R = max(math.hypot(v[0] - x, v[1] - y) for w in Ws for v in w['pts']); s.dec.join(lathe([(R + .05, .005), (R, .005)], 48, L['mark'], cap=False), T(x, y, z))
    if not p: return
    if len(Ws) > 1: q.join(lathe([(p['r'], z - .02), (p['r'], z + .4), (p['r'] + .05, z + .44), (p['r'] + .05, z + .52), (p['r'] * .7, z + .58, L['gold']), (p['r'] * .4, z + .76, L['gold']), (.004, z + .8, L['gold'])], 18, L['hot'], cap=False), T(x, y, 0)); return
    q.join(lathe([(.2, z - .02), (.2, z + .46), (.23, z + .48), (.2, z + .54), (.004, z + .58)], 12, L['gold'], cap=False), T(x, y, 0));
def well(s, a): # بئر في وسط الساحة: حلقة حجر على الأرض وجوف مظلم
    L = s.L; x, y, z = a['p']; r = a['r']; s.dec.join(lathe([(r - .04, .006), (.004, .006)], 32, L['dark'], cap=False), T(x, y, z)); [s.dec.join(lathe([(r * q, .008), (r * (q - .07), .008)], 32, L['cool'], cap=False), T(x, y, z)) for q in (.72, .42)]; n = 14; st = L.get('stones', L.get('rock', ('s1', 's2')))
    for k in range(n): a0, a1 = TAU * (k + .06) / n, TAU * (k + .94) / n; q = [(rr * cos(an), rr * sin(an), .01) for rr, an in ((r - .05, a0), (r + .16, a0), (r + .16, a1), (r - .05, a1))]; s.dec.add([(x + p[0], y + p[1], z + p[2]) for p in q], [(0, 1, 2, 3)], L['gold'] if k % 2 else L['hot'])
def orbit(s, q, A, mv, r): # مركبة تدور حول نقطة، ودربها مرسوم على الأرض. النقاط: خلف يمين، أمام يمين، أمام يسار، خلف يسار
    L = s.L; c0 = Vector(mv['piv']); d = 1
    for a in A:
        P = [Vector((*p, a['z'] - .02)) for p in a['pts']]; c = sum(P, Vector()) / 4; e, f = P[1] - P[0], P[2] - P[1]; al = e.length > f.length; g = e if al else f; w, d = max(e.length, f.length), min(e.length, f.length); t = Vector((-(c - c0).y, (c - c0).x, 0)) * (1 if mv['rot'].get('spin', 1) > 0 else -1); g = g if g.dot(t) > 0 else -g; o = Mesh(); CART.get(a.get('tag') or L.get('araba', 'cart'), c_cart)(o, w, d, a['h'], L, r); q.join(o, Matrix.Translation(c) @ Matrix.Rotation(math.atan2(g.y, g.x), 4, 'Z'))
    R = (c - c0).xy.length; [s.dec.join(lathe([(R + k * d * .4 + .025, .005), (R + k * d * .4 - .025, .005)], 56, L['mark'], cap=False), T(c0.x, c0.y, c0.z)) for k in (-1, 1)]
def walker(s, q, a, mv): # جسر يمشي: ألواح، وحافتان مخططتان. أو سحابة
    L = s.L; z = plane(a['z']); P = [Vector((*p, z(*p))) for p in a['pts']]
    if a.get('tag') == 'sahab': # سحابة مسطّحة: وجه أملس وحولها نفث
        c = sum(P, Vector()) / 4; q.join(prism(ccw([tuple(p[:2]) for p in P]), P[0].z - .2, P[0].z, 'cloud2', 'cloud')); E = Polygon([tuple(p[:2]) for p in P]).exterior; n = max(12, round(E.length / .42))
        for i in range(n): p = E.interpolate(i / n, normalized=True); o_ = (Vector((p.x, p.y, 0)) - Vector((c.x, c.y, 0))).normalized() * .0; q.join(rock(.27 + .05 * (i % 3), i, 2, 'cloud' if i % 3 else 'cloud2', .08, .8), T(p.x - o_.x, p.y - o_.y, P[0].z - .235))
        for i in range(5): t = Vector((lerp(P[0].x, P[2].x, .2 + .15 * i), lerp(P[0].y, P[2].y, .5 + .22 * (-1) ** i), P[0].z + .004)); s.h.mt[a['g']].join(lathe([(.16, 0), (.12, .001)], 14, 'cloud2', cap=False), T(*t))
        return
    ln = (P[3] - P[0]).length; n = max(3, round(ln / .24)); s.h.mt[a['g']].join(prism(ccw([tuple(p[:2]) for p in P]), P[0].z - .18, P[0].z - .05, L['cool'], L['cool']))
    for i in range(n): t0, t1 = (i + .03) / n, (i + .97) / n; A = [P[0].lerp(P[3], t0), P[1].lerp(P[2], t0), P[1].lerp(P[2], t1), P[0].lerp(P[3], t1)]; q.add([tuple(v - UP * .06) for v in A] + [tuple(v) for v in A], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], L['beam2'] if i % 2 else L['beam'])
    for k in (0, 1): # شريط تحذير على جانبي الحركة
        A, B = (P[0], P[3]) if k == 0 else (P[1], P[2]); u = ((P[1] - P[0]) if k == 0 else (P[0] - P[1])).normalized() * .13; m_ = max(4, round(ln / .22))
        for i in range(m_): t0, t1 = i / m_, (i + 1) / m_; w = [A.lerp(B, t0), A.lerp(B, t1), A.lerp(B, t1) + u, A.lerp(B, t0) + u]; c = (w[1] - w[0]).cross(w[2] - w[0]).z; q.add([tuple(v + UP * .004) for v in (w if c > 0 else w[::-1])], [(0, 1, 2, 3)], L['gold'] if i % 2 else L['dark'])
def slider(s, q, a, mv, r): # عربة تروح وتجي، وسكّتها على الأرض
    L = s.L; P = [Vector((*p, a['z'] - .02)) for p in a['pts']]; c = sum(P, Vector()) / 4; e, f = P[1] - P[0], P[2] - P[1]; g = Vector(mv['mov']).normalized(); amp = mv['by']['sin']; al = abs(e.normalized().dot(g)) > .7; w, d = (e.length, f.length) if al else (f.length, e.length); M_ = Matrix.Translation(c) @ Matrix.Rotation(math.atan2(g.y, g.x), 4, 'Z'); o = Mesh(); CART.get(a.get('tag') or L.get('araba', 'cart'), c_cart)(o, w, d, a['h'], L, r); q.join(o, M_)
    u = Vector((-g.y, g.x, 0)); R = amp + w / 2 + .1; [s.dec.join(sweep([(.03, .005), (-.03, .005)], [tuple(c - g * R + u * k * d * .36), tuple(c + g * R + u * k * d * .36)], L['mark'])) for k in (-1, 1)]; [s.dec.join(sweep([(.03, .005), (-.03, .005)], [tuple(c + g * R * k - u * d * .36), tuple(c + g * R * k + u * d * .36)], L['mark'])) for k in (-1, 1)]
