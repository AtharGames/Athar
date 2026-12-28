# نقوش وقطع مشتركة لحزم الألعاب السريعة: sneak وsalt وpass (تستعملها سكربتاتها، ولا ناتج لها وحدها)
#   كل دالة نقش ترسم خانة في لوحة الألوان: (S اللوحة، الاسم، س، ص، العرض، الارتفاع بوحدات اللوحة)
from forge import *
MUD, MUD2, MUDL, MUDD, PLA = rgb('#D9A66A'), rgb('#C48F55'), rgb('#EBC791'), rgb('#8E6237'), rgb('#FFF3DC'); BLK = rgb('#2F2620'); BRS, BRS2, BRSL = rgb('#E8B93F'), rgb('#B9822A'), rgb('#FBE08A'); LEAF, LEAF2, LEAFD = rgb('#4E9B47'), rgb('#72B955'), rgb('#2F7A3D'); PINK, ORG, BUR = rgb('#E8638F'), rgb('#E08A2C'), rgb('#A5322B'); KRA, KRA2, KRAL = rgb('#D9A566'), rgb('#B97F40'), rgb('#EBC58C'); IRON = rgb('#8E979D')

def flat(S, x, y, w, h, c, z=.005): S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], c, z)
def dia(S, x, y, a, b, c, z): S.poly([(x - a, y), (x, y - b), (x + a, y), (x, y + b)], c, z)
def star(S, x, y, r, c, z, q=.42, n=8, ph=0):   # نجمة بارزة
    P = [(x + (r if k % 2 == 0 else r * q) * math.sin(math.pi * k / n + ph), y - (r if k % 2 == 0 else r * q) * math.cos(math.pi * k / n + ph)) for k in range(n * 2)]
    for k in range(n * 2): S.face([(x, y, z + .05), (*P[k], z), (*P[(k + 1) % (2 * n)], z)], c)
def disc(S, x, y, r, c, z, n=12): S.poly([(x + r * math.cos(6.28319 * k / n), y + r * math.sin(6.28319 * k / n)) for k in range(n)], c, z)
def plaster(S, n, x, y, w, h, c, dens=30, dark=None):   # لياسة بآثار اليد
    cell(n, x, y, w, h); flat(S, x - .02, y - .02, w + .04, h + .04, c)
    for _ in range(int(dens * w * h)):
        a, b = R.uniform(x, x + w), R.uniform(y, y + h); q = R.uniform(.06, .2); d = vary(c, .035); S.poly([(min(x + w, max(x, a + q * R.uniform(.7, 1.3) * 1.5 * math.cos(6.28319 * k / 8))), min(y + h, max(y, b + q * R.uniform(.7, 1.3) * math.sin(6.28319 * k / 8)))) for k in range(8)], d, .011 + R.random() * .004)
    for _ in range(int(5 * w * h)): a, b = R.uniform(x + .03, x + w - .1), R.uniform(y + .03, y + h - .03); l = R.uniform(.03, .08); S.poly([(a, b), (a + l, b + R.uniform(-.02, .02)), (a + l, b + .011)], dark or mix(c, W1, .4), .03)
def planks(S, n, x, y, w, h, c, k, vert=1, gap=.012):   # ألواح بعروقها ومساميرها
    cell(n, x, y, w, h)
    for i in range(k):
        q = vary(c, .08); a, b = i / k, (i + 1) / k; X0, Y0, X1, Y1 = (x + w * a, y, x + w * b, y + h) if vert else (x, y + h * a, x + w, y + h * b); S.block(X0 + gap / 2, Y0 + gap / 2, X1 - gap / 2, Y1 - gap / 2, q, .05, .014); d = mix(q, WOOD2, .3)
        for _ in range(3):   # عروق
            u, v, l = R.random(), R.uniform(.05, .6), R.uniform(.2, .5)
            if vert: a0 = X0 + .02 + (X1 - X0 - .04) * u; S.poly([(a0, Y0 + h * v), (a0 + .012, Y0 + h * v), (a0 + .012, Y0 + min(h * .97, h * (v + l))), (a0, Y0 + min(h * .97, h * (v + l)))], d, .052)
            else: a0 = Y0 + .02 + (Y1 - Y0 - .04) * u; S.poly([(X0 + w * v, a0), (X0 + min(w * .97, w * (v + l)), a0), (X0 + min(w * .97, w * (v + l)), a0 + .012), (X0 + w * v, a0 + .012)], d, .052)
        for e in (.05, .95): disc(S, *(((X0 + X1) / 2, Y0 + h * e) if vert else (X0 + w * (.01 + e * .98), (Y0 + Y1) / 2)), .014, WOOD2, .054, 6)
def lattice(S, n, x, y, w, h, c, bg, nx, ny, r=.03):   # خرط الروشن: شبكة بعقد مدوّرة
    cell(n, x, y, w, h); flat(S, x, y, w, h, bg)
    for i in range(nx + 1): a = x + w * i / nx; S.block(max(x, a - r * .5), y, min(x + w, a + r * .5), y + h, c, .05, .008, .01)
    for j in range(ny + 1): b = y + h * j / ny; S.block(x, max(y, b - r * .5), x + w, min(y + h, b + r * .5), c, .05, .008, .012)
    for i in range(nx + 1):
        for j in range(ny + 1): a, b = x + w * i / nx, y + h * j / ny; (r < a - x < w - r and r < b - y < h - r) and (disc(S, a, b, r * 1.25, mix(c, W1, .18), .07, 7), disc(S, a, b, r * .5, mix(c, W1, .4), .085, 5))
def carved(S, n, x, y, w, h, c, c2, nx, ny):   # حشوات خشب محفورة: إطار ووردة
    cell(n, x, y, w, h); S.block(x, y, x + w, y + h, c, .03, .01); pw, ph = w / nx, h / ny
    for i in range(nx):
        for j in range(ny):
            a, b = x + i * pw, y + j * ph; m = min(pw, ph); S.block(a + .03, b + .03, a + pw - .03, b + ph - .03, mix(c, WOOD2, .35), .02, .02, .03); S.block(a + .055, b + .055, a + pw - .055, b + ph - .055, c, .035, .02, .035); star(S, a + pw / 2, b + ph / 2, m * .33, c2, .07, .4, 6 if (i + j) % 2 else 8); disc(S, a + pw / 2, b + ph / 2, m * .08, mix(c2, W1, .4), .12, 7)
def sadu(S, n, x, y, w, h, bg=RED, c1=CREAM, c2=BLK, c3=YEL, k=10, rows=7):   # سدو: خطوط ومعيّنات بحواف مدرّجة كنسيج
    cell(n, x, y, w, h); flat(S, x, y, w, h, c2); L = ((.0, .07, c2), (.07, .11, c1), (.11, .17, bg), (.17, .2, c2), (.8, .83, c2), (.83, .89, bg), (.89, .93, c1), (.93, 1, c2), (.2, .8, bg))
    for a, b, c in L: flat(S, x, y + h * a, w, h * (b - a), c, .01)
    u = w / k
    for i in range(k):
        a, m = x + (i + .5) * u, y + h * .5; H = h * .28; s = 6
        for col, q, z in ((c2, 1, .02), (c1 if i % 2 else c3, .72, .026), (bg, .42, .032), (c3 if i % 2 else c1, .18, .038)):   # معيّن مدرّج
            for t in range(-s, s): v = 1 - abs(t + .5) / s; g = max(0, v - (1 - q)); g > 0 and flat(S, a - u * .46 * g, m + H * t / s, u * .92 * g, H / s + .002, col, z)
        for v in (-.24, .24): [S.poly([(a + e * u * .5 - u * .13, m + h * v * 1.12), (a + e * u * .5 + u * .13, m + h * v * 1.12), (a + e * u * .5, m + h * v * .62)], c1, .024) for e in (-1, 1) if x <= a + e * u * .5 - u * .13 and a + e * u * .5 + u * .13 <= x + w]
    for t in range(int(h / .035)): flat(S, x, y + t * .035, w, .006, mix(c2, bg, .3), .0405) if t % 2 else None
def weave(S, n, x, y, w, h, c, c2, q=.12):   # خوص منسوج
    cell(n, x, y, w, h); flat(S, x, y, w, h, mix(c, WOOD2, .6)); nx, ny = max(2, round(w / q)), max(2, round(h / q * 1.6))
    for j in range(ny):
        for i in range(nx):
            d = vary(c2 if (i // 2 + j // 2) % 5 == 0 else c, .07); a, b = x + i * w / nx, y + j * h / ny
            if (i + j) % 2: S.block(a, b + .004, a + w / nx, b + h / ny - .004, d, .05, .02)
            else: S.block(a + w / nx * .2, b, a + w / nx * .8, b + h / ny, mix(d, WOOD2, .22), .025, .012)
def stripes(S, n, x, y, w, h, c1, c2, k):   # قماش مظلة مخطط
    cell(n, x, y, w, h)
    for i in range(k): S.block(x + i * w / k - .004, y - .01, x + (i + 1) * w / k + .004, y + h + .01, c1 if i % 2 else c2, .03, .02)
def gyps(S, n, x, y, w, h, c=MUD, p=PLA, k=8):   # شريط جص نجدي: مثلثات ودوائر ومعيّنات بارزة على الطين
    plaster(S, n, x, y, w, h, c, 14); u = w / k; [S.block(x, y + h * a, x + w, y + h * b, p, .06, .015) for a, b in ((.02, .07), (.93, .98), (.60, .635))]
    for i in range(k):
        a = x + (i + .5) * u; S.tri(a, y + h * .57, u * .84, h * .42, p, .05, .01); S.tri(a, y + h * .54, u * .4, h * .2, mix(c, MUDD, .45), .012, .062)
        star(S, a, y + h * .78, h * .115, p, .03, .45, 8); (i < k - 1) and disc(S, a + u / 2, y + h * .78, h * .035, p, .03, 8); (i < k - 1) and disc(S, a + u / 2, y + h * .2, h * .06, p, .04, 10); (i < k - 1) and disc(S, a + u / 2, y + h * .2, h * .028, mix(c, MUDD, .4), .05, 8)
def leafcell(S, n, x, y, w, h, pal, dens=70, size=.26):
    from nature import leafs
    cell(n, x, y, w, h); leafs(S, x, y, x + w, y + h, int(dens * w * h), size, pal)
def white(S, x, y, w=.4): cell('white', x, y, w, w); flat(S, x - .1, y - .1, w + .2, w + .2, W1, .3)

# ---------------------------------------------------------------- قطع عامة
def ring(x, y, z, r, n, ph=0, sx=1, sy=1): return [Vector((x + sx * r * math.cos(6.28319 * k / n + ph), y + sy * r * math.sin(6.28319 * k / n + ph), z)) for k in range(n)]
def ico(P, x, y, z, r, c, n=7, m=4, ink=.04, sz=1., cs=None, a=1.):   # كرة قليلة الأضلاع بحدّها
    A = [ring(x, y, z - r * sz * math.cos(math.pi * i / m), r * math.sin(math.pi * i / m), n, i * .2) for i in range(1, m)]; P.rings(A, cs or c, None, 1, True, 0, a); P.q(A[-1], c, None, 1, a); P.q(A[0][::-1], c, None, 1, a)
    if ink: k = 1 + ink / r; B = [ring(x, y, z - (r * sz + ink) * math.cos(math.pi * i / m), (r + ink) * math.sin(math.pi * i / m), n, i * .2) for i in range(1, m)]; P.rings(B, ink=1); P.hull(B[-1]); P.hull(B[0][::-1])
def arch(P, x, y, z, w, h, d, c, n=8, frame=.14, fc=PLA, ink=.05, u=None, k=0, ho=0):   # عقد نصف دائري على واجهة (الجهة k): إطار بارز ولوح داخله. h ارتفاع القائم قبل العقد
    M = side(x, y, z, k); r = w / 2; arc = lambda q, zz: [M @ Vector((-q, ho, zz)), M @ Vector((-q, h, zz))] + [M @ Vector((-q * math.cos(math.pi * i / n), h + q * math.sin(math.pi * i / n), zz)) for i in range(1, n)] + [M @ Vector((q, h, zz)), M @ Vector((q, ho, zz))]
    I0, I1, O1, O0 = arc(r, .005), arc(r, d), arc(r + frame, d), arc(r + frame, -.02); m = len(I0)
    P.q(arc(r, .012)[::-1], c); [(P.q([O1[i], I1[i], I1[i + 1], O1[i + 1]], fc), P.q([I0[i], I0[i + 1], I1[i + 1], I1[i]], mix(fc, MUDD, .25)), P.q([O0[i], O1[i], O1[i + 1], O0[i + 1]], fc)) for i in range(m - 1)]
    if ink: A, B = arc(r + frame + ink, -.02), arc(r + frame + ink, d + ink * .6); C = arc(r - ink * .7, d + ink * .6); [(P.hull([A[i], B[i], B[i + 1], A[i + 1]]), P.hull([B[i], C[i], C[i + 1], B[i + 1]])) for i in range(m - 1)]
def lantern(P, x, y, z, s=1., c=rgb('#C9702F'), hang=0):   # فانوس معلّق أو قائم: قاعدته عند z
    q = lambda r, h: ring(x, y, z + h * s, r * s, 6); P.rings([q(.2, 0), q(.24, .06), q(.18, .1)], [BRS2, BRS]); P.rings([q(.18, .1), q(.22, .42)], rgb('#FFE08A'), None, 0, True, 0, .15); P.rings([q(.26, .42), q(.26, .48), q(.08, .7), q(.05, .78)], [BRS, BRS2, BRS]); P.q(q(.05, .78), BRS); [beam(P, (x + .19 * s * math.cos(1.0472 * k), y + .19 * s * math.sin(1.0472 * k), z + .08 * s), (x + .23 * s * math.cos(1.0472 * k), y + .23 * s * math.sin(1.0472 * k), z + .44 * s), .018 * s, BRS2, 0, 0) for k in range(6)]
    l = .045; e = lambda r, h: ring(x, y, z + h * s, r * s + l, 6); P.rings([e(.2, -.02), e(.24, .08), e(.2, .4), e(.26, .42), e(.26, .52), e(.06, .8)], ink=1); P.hull(e(.06, .8)); hang and beam(P, (x, y, z + .76 * s), (x, y, z + .76 * s + hang), .015, BLK, 0, 0)
def basket(P, x, y, z, r, h, fill, n=12, fr=.17, k=8, seed=1, u='weave', ink=.05):   # زبيل خوص مليان
    A = [ring(x, y, z, r * .76, n), ring(x, y, z + h, r, n)]; P.rings(A, W1, lambda i, q: band(u, q * .31, 6.283 * r / n * .8), 1); P.rings([ring(x, y, z + h, r * 1.04, n), ring(x, y, z + h + .06, r * 1.04, n), ring(x, y, z + h + .05, r * .86, n)], [KRA2, KRAL]); P.q(ring(x, y, z + h - .02, r * .88, n), mix(fill[0], BLK, .45)); P.rings([ring(x, y, z, r * .76 + ink, n), ring(x, y, z + h, r + ink + .02, n), ring(x, y, z + h + .07 + ink * .5, r * 1.04 + ink, n)], ink=1); q = random.Random(seed)
    for i in range(k): a = 2.39996 * i; d = r * .72 * math.sqrt((i + .4) / k); ico(P, x + d * math.cos(a), y + d * math.sin(a), z + h + fr * .35 + (1 - d / r) * fr * .9, fr * q.uniform(.92, 1.1), vary(fill[i % len(fill)], .05), 6, 4, .03)
def cloth(P, pts, c, u=None, a=.6, th=.025):   # قماش من شبكة نقاط بوجهين: pts[صف][عمود]. الوجه الآخر مزاح قليلًا حتى لا يُدمج مع الأول
    for j in range(len(pts) - 1):
        for i in range(len(pts[0]) - 1):
            q = [Vector(p) for p in (pts[j][i], pts[j][i + 1], pts[j + 1][i + 1], pts[j + 1][i])]; v = u(i, j) if u else None; n = (q[1] - q[0]).cross(q[3] - q[0]).normalized() * th; P.q(q, c, v, 1, a); P.q([p - n for p in q[::-1]], mix(c, BLK, .18) if c != W1 else (.78, .74, .74), v[::-1] if v else None, 1, a)
def cuv(n, a, b, c, d): x, y, w, h = CELL[n]; e = .02; f = lambda p, q: ((x + e + (w - 2 * e) * p) / 8, (y + h - e - (h - 2 * e) * q) / 8); return [f(a, b), f(c, b), f(c, d), f(a, d)]   # من يسار أسفل، والارتفاع من الأسفل
def wallq(P, x0, z0, x1, z1, y, n, du=1., ny=1, k=1, nx=None, c=W1, a=1.):   # واجهة أمامية (نحو -y) تلبس خانة مكررة: كل بلاطة عرضها du
    nx = nx or max(1, round((x1 - x0) / du))
    for i in range(nx):
        for j in range(ny): a0, a1 = x0 + (x1 - x0) * i / nx, x0 + (x1 - x0) * (i + 1) / nx; b0, b1 = z0 + (z1 - z0) * j / ny, z0 + (z1 - z0) * (j + 1) / ny; q = (i * .37 + j * .21) % (1 - k + .001) if k < 1 else 0; P.q([(a0, y, b0), (a1, y, b0), (a1, y, b1), (a0, y, b1)], c, cuv(n, q, 0, q + k, 1), 0, a)
def hullbox(P, x0, y0, z0, x1, y1, z1, l=.07, top=1): e = lambda z: [Vector(p) for p in ((x0 - l, y0 - l, z), (x1 + l, y0 - l, z), (x1 + l, y1 + l, z), (x0 - l, y1 + l, z))]; A, B = e(z0), e(z1 + l); P.rings([A, B], ink=1); top and P.hull(B)
def make(name, sheet, pieces, q=72, drop=()):   # مثل run، وبلوحة أصغر حجمًا. drop خانات لا تستعملها هذه الحزمة فتُصمت لتصغر
    import forge; from PIL import Image, ImageDraw; old = forge.shoot
    def shoot(S):
        old(S); I = Image.open(TMP + '/atlas.png').convert('RGB'); d = ImageDraw.Draw(I)
        for n in drop: x, y, w, h = CELL[n]; d.rectangle([x * 128, y * 128, (x + w) * 128 - 1, (y + h) * 128 - 1], fill=(200, 160, 110))
        I.save(TMP + '/atlas.webp', quality=q, method=6)
    forge.shoot = shoot; forge.run(name, sheet, pieces)
def pt(P, M, w, h, n, c=W1, t=.04, i=.02, a=1.):   # لوح ملوّن
    m = len(P.f); plate(P, M, w, h, n, t, i, a); P.f[m:] = [(p, c, u, s, q) for p, _, u, s, q in P.f[m:]]
def dallah(P, x, y, z, s=1., n=12, ink=.045, c=BRS, ry=0):   # دلة نجدية: بطن وخصر ومنقار هلالي ومقبض
    L = [(.36, 0), (.44, .06), (.47, .24), (.38, .48), (.22, .72), (.2, .8), (.27, .96), (.3, 1.06)]; lathe(P, x, y, z, [(r * s, h * s) for r, h in L], [mix(c, BRS2, .5), c, mix(c, BRSL, .3), c, mix(c, BRS2, .35), c, c], n, ink * min(1, s + .3), mix(c, BRSL, .5)); lathe(P, x, y, z + 1.06 * s, [(.3 * s, 0), (.2 * s, .12 * s), (.05 * s, .3 * s), (.07 * s, .36 * s), (.02 * s, .5 * s)], [c, mix(c, BRSL, .4), c, c], max(6, n - 4), ink * .7)
    d = Vector((math.cos(ry), math.sin(ry), 0)); o = Vector((x, y, z)); pts = [o + d * (.2 * s) + Vector((0, 0, .62 * s)), o + d * (.52 * s) + Vector((0, 0, .82 * s)), o + d * (.78 * s) + Vector((0, 0, .98 * s)), o + d * (.86 * s) + Vector((0, 0, .86 * s))]; [beam(P, p, q, r * s, c, ink * .6 if n > 9 else 0, 1) for p, q, r in zip(pts, pts[1:], (.085, .06, .04))]
    pts = [o - d * (.2 * s) + Vector((0, 0, .92 * s)), o - d * (.55 * s) + Vector((0, 0, .9 * s)), o - d * (.62 * s) + Vector((0, 0, .5 * s)), o - d * (.42 * s) + Vector((0, 0, .26 * s))]; [beam(P, p, q, .045 * s, mix(c, BLK, .55), ink * .5 if n > 9 else 0, 0) for p, q in zip(pts, pts[1:])]
def crate(P, M, w, d, h, u='crt', ink=.05, top=None):   # صندوق خشب بألواح
    P.box(M, w, d, h, W1, 1, ink, lambda q: cuv(u, 0, 0, 1 if q % 2 == 0 else .7, 1)); P.f[-1] = (P.f[-1][0], top or WOOD2, None, 0, 1)
def tbox(P, M, w, d, h, u, top, tap=1., ink=0, bev=0, a=1., bot=False):   # صندوق جوانبه من اللوحة وسطحه بلون صريح
    m = len(P.f); P.box(M, w, d, h, W1, tap, ink, u, bot, bev, a); P.f[m:] = [(p, top if q is None else c, q, s, t) for p, c, q, s, t in P.f[m:]]
