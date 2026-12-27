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
            for x0, x1 in zip(X, X[1:]): m.join(cbox((x1 - x0) * ln - .012, t * (1.02 - .06 * j) + r.uniform(-amp, amp), h / k - .008, .026, mats[r.randrange(len(mats))]), M0 @ T(x0 * ln + .006, r.uniform(-amp, amp) * .5, h * j / k))
        if top: m.join(cbox(ln + .04, t * .86, .06, .02, top), M0 @ T(-.02, 0, h - .005))
def w_stone(m, P, h, t, r, L): courses(m, P, h - .05, t, r, L.get('rock', ('granite', 'granite2', 'granite3')), .46, 2, L['trim'])
def w_dry(m, P, h, t, r, L): courses(m, P, h - .04, t, r, L.get('stones', ('terr', 'terr2')), .3, 3, L.get('trim', 'quartz'), .03)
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
        n = max(1, round(ln / 1.1)); q = ln / n; M0 = Matrix.Translation(a) @ Matrix.Rotation(rz, 4, 'Z')
        for i in range(n):
            M_ = M0 @ T(q * i + .012); m.join(cbox(q - .024, t + .02, h, .085, c[0]), M_)
            for u, w, k in ((.1, .05, c[1]), (.17, .03, c[2]), (.5, .12, c[1]), (.83, .03, c[2]), (.9, .05, c[1])): m.join(cbox(q * w, t + .034, h + .012, .086, k), M_ @ T(q * (u - w / 2), 0, -.004))
def k_crate(m, M_, w, d, h, r, L): # صندوق خشب مفتوح فيه ثمر
    for z in range(3): z0 = h * (z / 3 + .02); z1 = h * ((z + 1) / 3 - .02); [m.join(box(-w / 2, s * d / 2 - .02, z0, w / 2, s * d / 2 + .02, z1, L['beam2'] if z % 2 else L['beam']), M_) for s in (-1, 1)]; [m.join(box(s * w / 2 - .02, -d / 2, z0, s * w / 2 + .02, d / 2, z1, L['beam2'] if z % 2 else L['beam']), M_) for s in (-1, 1)]
    [m.join(box(sx * w / 2 - .035, sy * d / 2 - .035, -.02, sx * w / 2 + .035, sy * d / 2 + .035, h + .01, L['beam']), M_) for sx in (-1, 1) for sy in (-1, 1)]; m.join(box(-w / 2, -d / 2, h * .62, w / 2, d / 2, h * .66, L['beam']), M_); nx, ny = max(2, round(w / .2)), max(1, round(d / .2)); c = r.choice(L.get('fruit', ('dates', 'red', 'gold')))
    [m.join(rock(.1, i * 7 + j, 1, c, .12, .8), M_ @ T(-w / 2 + w * (i + .5) / nx, -d / 2 + d * (j + .5) / ny, h * .74)) for i in range(nx) for j in range(ny)]
def k_bale(m, M_, w, d, h, r, L): w_bale(m, [tuple(M_ @ Vector((-w / 2, 0, 0))), tuple(M_ @ Vector((w / 2, 0, 0)))], h, d - .05, r, L)
def k_rock(m, M_, w, d, h, r, L): q = rock(1, r.randrange(99), 2, r.choice(L.get('rock', ('s1', 's2'))), .16, .95, .9); q.v = [(x * w * .56, y * d * .56, max(-.02, h * .42 + z * h * .66)) for x, y, z in q.v]; m.join(q, M_)
def k_basket(m, M_, w, d, h, r, L): # سلّة خوص مليئة
    q = lathe([(.34, 0), (.42, h * .3), (.47, h * .72), (.5, h * .78), (.47, h * .84), (.4, h * .8), (.36, h * .7)], 16, L.get('khos', 'straw'), cap=False); [q.join(lathe([(.4 + .05 * z + .014, h * z), (.4 + .05 * z + .02, h * (z + .05)), (.4 + .05 * z + .014, h * (z + .1))], 16, c, cap=False)) for z, c in ((.18, L['hot']), (.42, L['cool']))]; [q.join(rock(.13, i, 1, r.choice(L.get('fruit', ('red', 'gold'))), .12, .85), T(.24 * cos(i * 1.26), .24 * sin(i * 1.26), h * .82)) for i in range(5)]; q.join(rock(.14, 9, 1, L['gold'], .1, .85), T(0, 0, h * .9)); m.join(q, M_ @ Matrix.Diagonal((w, d, 1, 1)))
def k_sadu(m, M_, w, d, h, r, L): w_sadu(m, [tuple(M_ @ Vector((-w / 2, 0, 0))), tuple(M_ @ Vector((w / 2, 0, 0)))], h, d - .02, r, L)
def p_jar(m, x, y, z, r, h, L): # جرّة فخار
    m.join(lathe([(r * .62, z), (r * .95, z + h * .22), (r * 1.04, z + h * .46), (r * .86, z + h * .72), (r * .52, z + h * .88), (r * .6, z + h), (r * .5, z + h), (r * .42, z + h * .9, L['dark']), (.004, z + h * .86, L['dark'])], 18, L.get('jar', L['wall']), cap=False), T(x, y, 0)); [m.join(lathe([(r * k + .008, z + h * a), (r * k + .016, z + h * (a + .035)), (r * k + .008, z + h * (a + .07))], 18, c, cap=False), T(x, y, 0)) for k, a, c in ((1.02, .4, L['cool']), (.9, .64, L['trim']))]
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
CART = dict(cart=c_cart, tractor=c_tractor, rock=c_ball)

def draw(s):
    """يرسم كل ما في ساحات الحفرة: s رحلة (Journey)"""
    h, L, m, d = s.h, s.L, s.fix, s.dec; r = random.Random(s.i * 17 + 3); base = L.get('hajiz', 'mud')
    for a in s.my:
        k = a.get('skin') or a.get('kind')
        if a['g'] >= 0: continue
        if k == 'hajiz': WALL.get(a.get('tag') or base, w_mud)(m, a['pts'], a['h'], a['th'], r, L)
        elif k == 'kutla': P = [Vector((*p, a['z'])) for p in a['pts']]; c = sum(P, Vector()) / 4; e = P[1] - P[0]; f = P[2] - P[1]; BOX.get(a.get('tag') or L.get('kutla', 'crate'), k_crate)(m, Matrix.Translation(c) @ Matrix.Rotation(math.atan2(e.y, e.x), 4, 'Z'), e.length, f.length, a['h'], r, L)
        elif k == 'amud': POST.get(a.get('tag') or L.get('amud', 'jar'), p_jar)(m, a['x'], a['y'], a['z0'], a['r'], a['z1'] - a['z0'], L)
        elif k == 'sayaj': w_fence(m, a['pts'], a['h'] - .02, a['th'], r, L)
        elif k == 'tall': h.fix, q = m, h.fix; h.mound(a, L.get('tall', L['slide']), ring=L['mark']); h.fix = q
        elif k == 'saha': court(s, a)
    for i in range(len(h.mt)): # المتحركات
        A = [a for a in s.my if a['g'] == i]
        if not A: continue
        k = A[0]['skin']; q = h.mt[i]; mv = s.d['movers'][i]
        if k == 'jisr': lift(s, q, A[0])
        elif k == 'laff': turnstile(s, q, A, r, base)
        elif k == 'araba': slider(s, q, A[0], mv, r)
def face(m, ex, ho, z, mat): # وجه مستوٍ بفتحاته، ووجهه إلى أعلى
    from mathutils.geometry import tessellate_polygon
    RS = [ccw(ex)] + [ccw(q)[::-1] for q in ho]; fl = [p for l in RS for p in l]
    if not ho and len(ex) < 5: m.add([(p[0], p[1], z) for p in RS[0]], [tuple(range(len(ex)))], mat); return
    F = []
    for t in tessellate_polygon([[Vector((p[0], p[1], 0)) for p in l] for l in RS]): a, b, c = (fl[i] for i in t); k = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); F.append(tuple(t) if k > 0 else (t[0], t[2], t[1])) if abs(k) > 1e-7 else None
    m.add([(p[0], p[1], z) for p in fl], F, mat)
def cells(a, U, step=1.25): # رقعة مربعات الساحة: (مضلع، فتحاته، لونه)
    o = Vector(a['o']); X, Y = Vector((*a['x'], 0)), Vector((*a['y'], 0)); w, l = a['W'], a['L']; nx, ny = max(2, round(w / step)), max(2, round(l / step)); V = lambda u, v: tuple(round(c, 5) for c in (o + X * u + Y * v)[:2])
    for i in range(nx):
        for j in range(ny):
            c = Polygon([V(-w / 2 + w * (i + e) / nx, l * (j + f) / ny) for e, f in ((0, 0), (1, 0), (1, 1), (0, 1))]).intersection(U)
            for ex, ho in rings(c): yield ex, ho, 'court2' if (i + j) % 2 else 'court'
def court(s, a):
    """زوايا الساحة: أعمدة صغيرة برؤوس ذهبية"""
    L = s.L; o = Vector(a['o']); X, Y = Vector((*a['x'], 0)), Vector((*a['y'], 0)); w, l = a['W'], a['L']; V = lambda u, v: tuple((o + X * u + Y * v)[:2])
    for u, v in ((-w / 2 - .08, -.08), (w / 2 + .08, -.08), (w / 2 + .08, l + .08), (-w / 2 - .08, l + .08)): s.fix.join(lathe([(.17, o.z - .1), (.17, o.z + .44), (.2, o.z + .46), (.2, o.z + .52), (.1, o.z + .56, L['gold']), (.13, o.z + .64, L['gold']), (.1, o.z + .72, L['gold']), (.004, o.z + .78, L['gold'])], 12, L['rim'], cap=False), T(*V(u, v), 0))
def lift(s, q, a): # جسر يغوص ويطلع: ألواح، وأربعة أعمدة بحبال
    L = s.L; z = plane(a['z']); P = [Vector((*p, z(*p))) for p in a['pts']]; ln = (P[3] - P[0]).length; n = max(3, round(ln / .24)); s.h.mt[a['g']].join(prism(ccw([tuple(p[:2]) for p in P]), P[0].z - .16, P[0].z - .05, L['cool'], L['cool']))
    for i in range(n): t0, t1 = (i + .03) / n, (i + .97) / n; A = [P[0].lerp(P[3], t0), P[1].lerp(P[2], t0), P[1].lerp(P[2], t1), P[0].lerp(P[3], t1)]; q.add([tuple(v - UP * .06) for v in A] + [tuple(v) for v in A], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], L['trim'] if i in (0, n - 1) else L['beam2'] if i % 2 else L['beam'])
    c = sum(P, Vector()) / 4
    for p in P: e = (p - c); e.z = 0; w = p + e.normalized() * .16; s.fix.join(lathe([(.07, -.5), (.06, .5), (.09, .52), (.09, .58), (.004, .64)], 8, L['hot'], cap=False), T(w.x, w.y, p.z))
def turnstile(s, q, A, r, base): # حاجز يلف بعد كل ضربة: قوسه مرسوم على الأرض
    L = s.L; w = next(a for a in A if a['t'] == 'wall'); p = next(a for a in A if a['t'] == 'post'); WALL.get(w.get('tag') or 'fence', w_fence)(q, w['pts'], w['h'], w['th'], r, L); x, y, z = p['x'], p['y'], p['z0']; q.join(lathe([(.2, z - .02), (.2, z + .46), (.23, z + .48), (.2, z + .54), (.004, z + .58)], 12, L['gold'], cap=False), T(x, y, 0)); R = max(math.hypot(v[0] - x, v[1] - y) for v in w['pts']); s.dec.join(lathe([(R + .05, .005), (R, .005)], 48, L['mark'], cap=False), T(x, y, z))
def slider(s, q, a, mv, r): # عربة تروح وتجي، وسكّتها على الأرض
    L = s.L; P = [Vector((*p, a['z'] - .02)) for p in a['pts']]; c = sum(P, Vector()) / 4; e, f = P[1] - P[0], P[2] - P[1]; g = Vector(mv['mov']).normalized(); amp = mv['by']['sin']; al = abs(e.normalized().dot(g)) > .7; w, d = (e.length, f.length) if al else (f.length, e.length); M_ = Matrix.Translation(c) @ Matrix.Rotation(math.atan2(g.y, g.x), 4, 'Z'); o = Mesh(); CART.get(a.get('tag') or L.get('araba', 'cart'), c_cart)(o, w, d, a['h'], L, r); q.join(o, M_)
    u = Vector((-g.y, g.x, 0)); R = amp + w / 2 + .1; [s.dec.join(sweep([(.03, .005), (-.03, .005)], [tuple(c - g * R + u * k * d * .36), tuple(c + g * R + u * k * d * .36)], L['mark'])) for k in (-1, 1)]; [s.dec.join(sweep([(.03, .005), (-.03, .005)], [tuple(c + g * R * k - u * d * .36), tuple(c + g * R * k + u * d * .36)], L['mark'])) for k in (-1, 1)]
