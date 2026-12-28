# حارة من جدة التاريخية للعبة «لا يشوفك»: بيت الروشن وبيوت الجيران وسنبوك وفوانيس، والحارس الكرتوني، والصحن وأكله. الناتج sneak.bin
#   python3 khabsa/kits/sneak.py [مجلد الإخراج]      QUICK=1 للتجربة السريعة
# الهيئة العامة من طراز البلد: جدار جيري بأحزمة خشب، ورواشين خرط بارزة على كوابيل، وباب بعقد وزخرفة جص. الترتيب والألوان تقدير، ولا يمثّل بيتًا بعينه.
from zina import *
import nature
TK, TK2, TKL = rgb('#A5673A'), rgb('#6B4326'), rgb('#C98B55'); TL, TL2 = rgb('#3FA79C'), rgb('#256F69'); CRM, PCH = rgb('#FFF6E6'), rgb('#FBDDBB'); BLU = rgb('#4F8FBF'); NTR = rgb('#F6EEE0'); DK = rgb('#241812')
def sheet():
    S = Sheet(); flat(S, -1, -1, 10, 10, CRM, 0)
    plaster(S, 'plas', 0, 0, 4, 2, CRM, 22, rgb('#E9DCC2'))
    lattice(S, 'lat', 4.1, 0, 1.9, 1.9, NTR, rgb('#4A3A30'), 9, 9, .07); carved(S, 'car', 6.05, 0, 1.9, 1.9, rgb('#EADCC6'), W1, 2, 2)
    planks(S, 'wood', 0, 2.05, 4, .95, TK, 9)
    x, y, w, h = cell('door', 4.1, 2, 1.2, 1.9); S.block(x, y, x + w, y + h, TL2, .02, .01)   # باب بدرفتين وحشوات
    for i in range(2):
        for j, (a, b) in enumerate(((.05, .55), (.62, 1.18), (1.25, 1.85))): X = x + .06 + i * .57; S.block(X, y + a, X + .51, y + b, TL, .05, .025, .02); star(S, X + .255, y + (a + b) / 2, .16, (YEL, CREAM, YEL)[j], .075, .42, 8); disc(S, X + .255, y + (a + b) / 2, .04, RED, .13, 7)
    S.block(x + .585, y, x + .615, y + h, TK2, .09, .01)
    x, y, w, h = cell('gyp', 5.4, 2, 2.5, .9); flat(S, x, y, w, h, rgb('#EFE0C6'))   # جص محفور: نجوم وأغصان بين إطارين
    [S.block(x, y + a, x + w, y + b, W1, .06, .02) for a, b in ((0, .08), (.82, .9))]
    for i in range(5): a = x + .25 + i * .5; star(S, a, y + .45, .24, W1, .03, .5, 8); disc(S, a, y + .45, .07, rgb('#E3C79A'), .09, 8); [disc(S, a + .25, y + v, .055, W1, .05, 8) for v in (.25, .45, .65) if i < 4]
    x, y, w, h = cell('str2', 5.4, 3, 2.5, .9); [S.block(x + i * .25, y, x + (i + 1) * .25, y + h, (CREAM, TL)[i % 2], .03, .02) for i in range(10)]
    x, y, w, h = cell('kra', 0, 3.1, 2, 1.45); flat(S, x, y, w, h, KRA)   # وجه كرتون: تضليع خفيف وشريط وختم سهمين
    [flat(S, x, y + k * .0725, w, .012, mix(KRA, KRA2, .28), .008) for k in range(20)]; [S.block(x, y + a, x + w, y + b, KRA2, .02, .01) for a, b in ((0, .03), (1.42, 1.45))]; S.block(x + .8, y, x + 1.2, y + .34, rgb('#F2E3B6'), .02, .01, .01)
    for q in (.0, .26): X = x + 1.48 + q; S.poly([(X, y + 1.18), (X + .09, y + 1.02), (X + .18, y + 1.18)], rgb('#8A5528'), .02); flat(S, X + .055, y + 1.17, .07, .13, rgb('#8A5528'), .02)
    flat(S, x + 1.46, y + 1.32, .5, .025, rgb('#8A5528'), .02); disc(S, x + .32, y + 1.12, .15, rgb('#8A5528'), .02, 14); disc(S, x + .32, y + 1.12, .11, KRA, .024, 14); S.poly([(x + .25, y + 1.12), (x + .32, y + 1.03), (x + .39, y + 1.12), (x + .32, y + 1.21)], rgb('#8A5528'), .03)
    x, y, w, h = cell('stone', 2.1, 3.1, 1.9, 1.45); flat(S, x, y, w, h, rgb('#D8C6A4'), .003)   # حجر منقبي
    for r in range(4):
        a = x
        while a < x + w - .02: q = min(R.uniform(.3, .55), x + w - a); q = x + w - a if x + w - a - q < .15 else q; S.block(a + .012, y + r * .3625 + .012, a + q - .012, y + (r + 1) * .3625 - .012, vary(R.choice((rgb('#EBDDBF'), rgb('#DECBA4'), rgb('#F3E8CF'))), .04), .06, .03, 0, .008); a += q
    sadu(S, 'sadu', 4.1, 4, 3.8, .75, RED, CREAM, BLK, YEL, 9); weave(S, 'weave', 0, 4.65, 2, .75, rgb('#D9B26A'), rgb('#C4703A'))
    leafcell(S, 'leaf', 2.1, 4.65, 1.9, 1.35, (LEAFD, LEAF, LEAF, LEAF2), 80); stripes(S, 'strR', 4.1, 4.85, 1.9, .95, RED, CREAM, 8); cell('trim', 2.1, 4.65, 1.9, 1.35)
    cell('bark', 0, 6.1, 5, .8); flat(S, 0, 6.1, 5, .8, nature.TR2, .004)
    for r in range(5):
        for k in range(17): a = k * .3 + (r % 2) * .15 - .1; b = 6.1 + r * .16 - .03; c = vary((nature.TR, nature.TR3, nature.TR)[(k + r) % 3], .1); S.face([(a + .03, b + .04, .03), (a + .27, b + .04, .03), (a + .15, b + .2, .1)], c); S.face([(a + .03, b + .04, .03), (a + .15, b + .2, .1), (a + .15, b + .22, .01), (a, b + .07, .01)], mix(c, nature.TR2, .5)); S.face([(a + .27, b + .04, .03), (a + .3, b + .07, .01), (a + .15, b + .22, .01), (a + .15, b + .2, .1)], mix(c, nature.TR2, .5))
    x, y, w, h = cell('dish', 5.1, 5.95, 2, 2); a, b = x + 1, y + 1; [disc(S, a, b, r, c, z, 28) for r, c, z in ((1, W1, .02), (.96, BLU, .026), (.9, W1, .032), (.68, rgb('#DDEAF2'), .036), (.64, W1, .04))]
    for k in range(18): t = 6.28319 * k / 18; X, Y = a + .79 * math.cos(t), b + .79 * math.sin(t); dia(S, X, Y, .07, .07, (BLU, RED)[k % 2], .05)
    x, y, w, h = cell('rice', 0, 7, 1, .95); flat(S, x, y, w, h, rgb('#FFE9AE')); [S.block(u, v, u + (.07, .025)[k % 2], v + (.025, .07)[k % 2], (rgb('#FFF8E2'), rgb('#FFF3CF'), ORG, rgb('#FFF8E2'))[k % 4 if k % 9 else 2], .03, .01, .005) for k in range(150) for u, v in ((R.uniform(x, x + .93), R.uniform(y, y + .88)),)]
    planks(S, 'hull', 1.1, 7, 3.9, .95, rgb('#8A5A33'), 6, 0); white(S, 7.5, 7.5); return S

def roshan(P, x, z, w, h, d, c, c2, n=2, base=1):   # روشن صغير للجيران على واجهة y=0
    P.box(T(x, -d / 2, z), w, d, h, c, 1, .05); s = w / n
    for k in range(n): plate(P, side(x - w / 2 + s * (k + .5), -d, z + h * .3, 0), s * .82, h * .62, 'lat', .04, .02); P.f[-5:] = [(p, c, u, m, a) for p, _, u, m, a in P.f[-5:]]; plate(P, side(x - w / 2 + s * (k + .5), -d, z + h * .05, 0), s * .82, h * .2, 'car', .03, .02); P.f[-5:] = [(p, c, u, m, a) for p, _, u, m, a in P.f[-5:]]
    P.box(T(x, -d / 2 - .04, z + h), w + .2, d + .16, .12, c2, 1, .045); P.box(T(x, -d / 2, z + h + .12), w - .1, d - .1, .22, c, .8, .04); base and P.box(T(x, -d / 2 + .06, z - .3), w * .5, d * .6, .3, c2, 1.7, .04); P.box(T(x, -d / 2 - .02, z - .08), w + .12, d + .1, .1, c2, 1, .04)
def leafb(P, x, y, z, k, seed):   # جهنمية متدلية
    r = random.Random(seed)
    for i in range(k): nature.blob(P, x + r.uniform(-.35, .35), y - .1 * r.random(), z - i * .3, .3 - .02 * i, .2, .24, 6, 3, 'leaf', W1, .15, .035); [nature.bloom(P, T(x + r.uniform(-.4, .4), y - .28, z - i * .3 + r.uniform(-.15, .2), 0, 1.35), .12, (PINK, rgb('#F284A8'))[q % 2], 4) for q in range(4)]
def bayt():   # بيت الروشن 5.4×9.4×3، وواجهته عند y=0. الروشن مفتوح والدرفتان قطعة وحدهما
    P = Piece(); w, d, h = 5.4, 3, 9.4; Y = d / 2
    clad(P, 0, Y, 0, w, d, 1.0, 'stone', 0, .35, W1); clad(P, 0, Y, 1.0, w, d, 1.95, 'plas', 0, 1, W1, 0, 1, None, .4); clad(P, 0, Y, 2.95, w, d, 4.6, 'plas', .5, 1, W1, 0, 1, None, .15); clad(P, 0, Y, 7.55, w, d, 1.75, 'plas', 1, 1, W1, 0, 1, None, .15, .1, .9); e = lambda z, l: [Vector(p) for p in ((-w / 2 - l, -l, z), (w / 2 + l, -l, z), (w / 2 + l, d + l, z), (-w / 2 - l, d + l, z))]; P.rings([e(0, .075), e(9.3, .075)], ink=1)
    for z in (2.92, 7.5): P.box(T(0, Y, z), w + .1, d + .1, .16, TK, 1, .04); [P.box(T(x, -.1, z + .01), .13, .16, .13, TK2) for x in (-2.4, -1.2, 0, 1.2, 2.4)]
    P.box(T(0, Y, 9.3), w + .34, d + .3, .24, CRM, 1, .06); wallq(P, -2.6, 8.35, 2.6, 9.2, -.03, 'gyp', 2.6, 1); P.box(T(0, -.02, 8.27), 5.3, .1, .08, W1); n = 7
    for k in range(n): x = -w / 2 + .3 + k * (w - .6) / (n - 1); P.box(T(x, .1, 9.54), .62, .3, .22, CRM, 1, .05); P.box(T(x, .1, 9.74), .36, .28, .26, CRM, .5, .05)
    # الأرضي: باب بعقد وزخرفة، ودرج، وشباكان بشبك
    arch(P, 0, 0, 0, 1.34, 1.72, .16, TL2, 8, .24, CRM); plate(P, side(0, -.02, .16, 0), 1.26, 1.62, 'door', .05, .01); [star2(P, 0, -.05, 1.98, .42, k) for k in range(1)]; P.box(T(0, -.3, 0), 2.1, .62, .16, rgb('#E3D2AE'), 1, .05); P.box(T(0, -.55, 0), 2.6, .5, .08, rgb('#D8C6A4'), 1, .04)
    for s in (-1, 1):
        x = s * 1.82; arch(P, x, 0, 1.15, .84, .86, .1, rgb('#4A3A30'), 6, .12, CRM, .04); plate(P, side(x, -.02, 1.17, 0), .8, .84, 'lat', .05, .01); P.f[-5:] = [(p, TKL, u, m, a) for p, _, u, m, a in P.f[-5:]]; P.box(T(x, -.12, 1.02), 1.12, .3, .12, TK, 1, .04)
    # الروشن: كوابيل، وقاعدة محفورة، وعمودان بخرط جانبي، وتاج بشراشف
    z = 5.7
    for x in (-1.4, -.47, .47, 1.4): P.box(T(x, -.32, z - 2.92), .2, .5, .3, TK2, 1.25, .04); P.box(T(x, -.2, z - 3.14), .16, .28, .24, TK, 1.3, .03)
    P.box(T(0, -.42, z - 2.45), 3.5, .92, .95, TK, 1, .06)
    for k in range(4): plate(P, side(-1.29 + k * .86, -.88, z - 2.36, 0), .78, .74, 'car', .05, .02); P.f[-5:] = [(p, TKL, u, m, a) for p, _, u, m, a in P.f[-5:]]
    P.box(T(0, -.55, z - 1.52), 3.95, 1.32, .3, TK2, 1, .06); [P.box(T(-1.75 + k * .5, -1.2, z - 1.46), .3, .06, .18, YEL if k % 2 else TL) for k in range(8)]
    for s in (-1, 1):
        P.box(T(s * 1.63, -.3, z - 1.24), .36, .96, 2.5, TK, 1, .06); plate(P, side(s * 1.63, -.78, z - 1.1, 0), .24, 2.2, 'car', .04, .01); P.f[-5:] = [(p, TKL, u, m, a) for p, _, u, m, a in P.f[-5:]]
        plate(P, side(s * 1.81, -.32, z - .7, 1 if s > 0 else 3), .7, 1.5, 'lat', .03, .01); P.f[-5:] = [(p, TKL, u, m, a) for p, _, u, m, a in P.f[-5:]]
    P.box(T(0, -.3, z + 1.16), 3.6, .96, .34, TK, 1, .06); P.box(T(0, -.52, z + 1.5), 4.3, 1.5, .2, TK2, 1, .06, None, True)
    for k in range(9): x = -1.84 + k * .46; M = side(x, -1.27, z + 1.52, 0); q = lambda a, b, t: M @ Vector((a, b, t)); f = [q(-.2, 0, .05), q(-.2, -.16, .05), q(0, -.36, .05), q(.2, -.16, .05), q(.2, 0, .05)]; P.q(f, TKL if k % 2 else TK); g = [q(-.25, 0, .02), q(-.25, -.2, .02), q(0, -.45, .02), q(.25, -.2, .02), q(.25, 0, .02)]; P.q(g, BLK)
    P.box(T(0, -.36, z + 1.7), 3.5, 1.0, .5, TK, .97, .05); [(plate(P, side(-1.32 + k * .66, -.87, z + 1.75, 0), .58, .4, 'lat', .03, .01), P.f.__setitem__(slice(-5, None), [(p, TKL, u, m, a) for p, _, u, m, a in P.f[-5:]])) for k in range(5)]; P.box(T(0, -.36, z + 2.2), 3.8, 1.2, .12, TK2, 1, .05); P.box(T(0, -.3, z + 2.32), 3.4, .9, .26, TK, .55, .05)
    P.q([(-1.46, -.05, z - 1.25), (1.46, -.05, z - 1.25), (1.46, -.05, z + 1.2), (-1.46, -.05, z + 1.2)], DK, None, 0, 0); [P.box(T(s * 1.28, -.14, z - 1.2), .36, .12, 2.36, BUR, .8) for s in (-1, 1)]
    leafb(P, 2.3, -.05, 8.6, 5, 3); leafb(P, -2.5, -.05, 3.0, 3, 5); return P, 10
def star2(P, x, y, z, r, k):   # مروحة العقد فوق الباب
    M = side(x, y, z - .3, 0); n = 7
    for i in range(n): a, b = math.pi * (i + .12) / n, math.pi * (i + .88) / n; P.q([M @ Vector(p) for p in ((.12 * math.cos((a + b) / 2), .12 * math.sin((a + b) / 2), .07), (r * 1.3 * math.cos(a), r * 1.3 * math.sin(a), .05), (r * 1.3 * math.cos(b), r * 1.3 * math.sin(b), .05))], (YEL, CREAM)[i % 2])
def leaf():   # درفة الروشن: محورها x=0 وتمتد إلى 1.42، ووسطها z=0
    P = Piece(); P.box(T(.71, 0, -1.12), 1.4, .1, 2.24, TL2, 1, .05, None, True)
    for k, y in ((0, -.05), (2, .05)):
        for b, hh, n in ((-1.04, .62, 'car'), (-.34, 1.36, 'lat')): plate(P, side(.71, y, b, k), 1.22, hh, n, .035, .02); P.f[-5:] = [(p, (.36, .78, .73), u, m, a) for p, _, u, m, a in P.f[-5:]]
    ico(P, 1.28, -.12, 0, .07, YEL, 6, 3, .025); return P, 1.1
def dar(c, c2, body, f=5, far=0):   # بيت جار 4×8.6×3 بعمودين من الرواشين
    P = Piece(); w, d, h = 4, 3, 8.6; Y = d / 2; clad(P, 0, Y, 0, w, d, 1.2, 'stone', 0, .4, body); clad(P, 0, Y, 1.2, w, d, h - 1.2, 'plas', .3, 1, body, 0, 1, None, .3); e = lambda z, l: [Vector(p) for p in ((-w / 2 - l, -l, z), (w / 2 + l, -l, z), (w / 2 + l, d + l, z), (-w / 2 - l, d + l, z))]; P.rings([e(0, .08), e(h, .08)], ink=1)
    P.box(T(0, Y, h), w + .3, d + .3, .22, body, 1, .06); [P.box(T(-w / 2 + .3 + k * .68, .1, h + .22), .42, .28, .38, body, .5, .05) for k in range(6)]; [P.box(T(0, Y, z), w + .08, d + .08, .12, c2) for z in (2.6, 5.4)]
    for z in (3.1, 5.85): [roshan(P, x, z, 1.25, 1.75, .55, c, c2) for x in (-.98, .98)]
    arch(P, -.9, 0, 0, .95, 1.3, .1, TL2, 6, .16, CRM, .045); plate(P, side(-.9, -.02, 0, 0), .9, 1.3, 'door', .04, .01); plate(P, side(.95, -.02, 1.1, 0), .95, .95, 'lat', .07, .02); P.f[-5:] = [(p, c, u, m, a) for p, _, u, m, a in P.f[-5:]]
    if not far: M = [[(.2 + i * .42, -.02 - j * .42, 2.5 - j * .22 - (.05 if i % 2 else 0)) for i in range(5)] for j in range(3)]; cloth(P, M, W1, lambda i, j: cuv('strR', i / 4, 1 - j / 2, (i + 1) / 4, .5 - j / 2)); leafb(P, -1.75, -.05, 8.2, 4, 7)
    for s in (-1, 1): plate(P, side(s * 2, Y, 3.4, 1 if s > 0 else 3), 1.1, 1.4, 'lat', .1, .02); P.f[-5:] = [(p, c, u, m, a) for p, _, u, m, a in P.f[-5:]]
    return P, 8.6
def sanbuk():   # سنبوك بشراع مثلث. طوله نحو 5
    P = Piece(); X = [-2.3, -1.6, -.6, .5, 1.5, 2.3, 2.9]; W = [.42, .62, .75, .74, .55, .26, .03]; Z = [1.35, 1.05, .9, .92, 1.08, 1.35, 1.75]; K = [.35, .06, 0, 0, .1, .5, 1.15]; TK_ = rgb('#8A5A33')
    for l, ink in ((0, 0), (.07, 1)):
        L = [[Vector((x - (l if i == 0 else 0), -(w + l), z + l)), Vector((x, -(w * .78 + l), (z + k) / 2)), Vector((x, 0, k - l)), Vector((x, w * .78 + l, (z + k) / 2)), Vector((x, w + l, z + l))] for i, (x, w, z, k) in enumerate(zip(X, W, Z, K))]
        for i in range(6):
            for j in range(4): q = [L[i][j], L[i][j + 1], L[i + 1][j + 1], L[i + 1][j]][::-1]; P.hull(q) if ink else P.q(q, W1, cuv('hull', i / 6, .5 if j in (0, 3) else 0, (i + 1) / 6, 1 if j in (0, 3) else .5), 1)
        b = [L[0][0], L[0][4], L[0][3], L[0][2], L[0][1]]; P.hull(b) if ink else P.q(b, W1, None) if 0 else P.q(b, TK_)
    P.q([(x, -w * .92, z - .16) for x, w, z in zip(X, W, Z)] + [(x, w * .92, z - .16) for x, w, z in list(zip(X, W, Z))[::-1]], rgb('#C99A62')); [beam(P, (X[i], s * W[i], Z[i] + .02), (X[i + 1], s * W[i + 1], Z[i + 1] + .02), .05, (YEL, TL)[i % 2], 0, 0) for i in range(6) for s in (-1, 1)]
    beam(P, (.1, 0, .6), (.35, 0, 4.5), .07, TK, .035); beam(P, (-1.7, 0, 1.9), (1.9, 0, 4.9), .05, TKL, .03); A, B, C = Vector((-1.65, 0, 1.95)), Vector((1.85, 0, 4.85)), Vector((-1.5, -.35, 1.5)); D = Vector((2.0, -.25, 1.9)); g = [[A.lerp(B, i / 4).lerp(A.lerp(D, i / 4), j / 3) + Vector((0, -.38 * math.sin(math.pi * i / 4) * math.sin(math.pi * j / 3 * .8), 0)) for i in range(5)] for j in range(4)]; cloth(P, g, CREAM, None, .3); [cloth(P, [[p + Vector((0, -.015, 0)) for p in r] for r in ([g[1][1:4], g[2][1:4]])], RED, None, .3)]
    P.box(T(-1.5, 0, .9), .9, .8, .5, TK, 1, .04); P.box(T(-1.5, 0, 1.4), 1.1, 1, .1, TL, 1, .04); jar(P, .9, .2, .8, .18); return P, 5
def fanos():   # عمود إنارة بفانوس نحاس، ارتفاعه 3
    P = Piece(); lathe(P, 0, 0, 0, [(.3, 0), (.3, .12), (.16, .2), (.12, .5)], [TK2, TK2, TK], 8, .05); beam(P, (0, 0, .4), (0, 0, 2.5), .06, TK2, .04); lathe(P, 0, 0, 2.42, [(.06, 0), (.18, .08), (.18, .12)], BRS2, 6, .03); lantern(P, 0, 0, 2.52, 1.0); beam(P, (0, 0, 2.2), (.42, 0, 2.34), .025, BRS2); return P, 3.3
def habl():   # حبل بثلاثة فوانيس وأعلام صغيرة بين بيتين: من (0,8) إلى (4.6,8.1)
    P = Piece(); f = lambda u: Vector((u * 4.6, -.5 * u, 8 - math.sin(u * math.pi) * 1.2 + u * .1)); N = 12; [beam(P, f(i / N), f((i + 1) / N), .022, BLK, 0, 0) for i in range(N)]
    for i in (3, 6, 9): p = f(i / N); lantern(P, p.x, p.y, p.z - .78, .82, hang=.1)
    for i in range(N):
        if i % 3: p, q = f(i / N - .02), f(i / N + .045); m = (p + q) / 2 - Vector((0, .02, .34)); c = (RED, YEL, TL, CREAM)[i % 4]; P.q([p, m, q], c, a=.2); o = Vector((0, .02, 0)); P.q([q + o, m + o, p + o], c, a=.2)
    return P, 8.2
def barrel():
    P = Piece(); lathe(P, 0, 0, 0, [(.36, 0), (.43, .25), (.45, .48), (.43, .72), (.36, .96)], W1, 10, .05, rgb('#8A5A33'), lambda i, k: cuv('wood', (k * .1) % .9, i / 4, (k * .1) % .9 + .1, (i + 1) / 4)); [lathe(P, 0, 0, z, [(.44, 0), (.445, .07)], IRON, 10) for z in (.2, .68)]; return P, 1
def stall():   # بسطة صغيرة تحت مظلة: بهار وفواكه. 2.6 عرضًا
    P = Piece(); P.box(T(0, 0, 0), 2.6, 1.0, .72, W1, 1, .05, lambda q: cuv('wood', 0, 0, (.65, .25)[q % 2], .8)); P.box(T(0, 0, .72), 2.75, 1.15, .08, TKL, 1, .045)
    for k, c in enumerate((rgb('#D9382E'), YEL, rgb('#7A4A24'), LEAF)): basket(P, -.96 + k * .64, -.12, .78, .28, .2, [c, mix(c, W1, .15)], 8, .13, 4, k)
    [beam(P, (x, y, 0), (x, y, z), .045, TK2, .03) for x in (-1.3, 1.3) for y, z in ((-.62, 2.0), (.5, 2.45))]; g = [[(-1.45 + i * .58, .6 - j * .48, 2.52 - j * .17 - .06 * (i % 2)) for i in range(6)] for j in range(4)]; cloth(P, g, W1, lambda i, j: cuv('str2', i / 5, 1 - j / 3, (i + 1) / 5, 1 - (j + 1) / 3)); [P.q([(-1.45 + i * .58, -.85, 2.0), (-1.45 + (i + 1) * .58, -.85, 2.0), (-1.45 + (i + .5) * .58, -.87, 1.76)][::-1] if 0 else [(-1.45 + i * .58, -.85, 2.02), (-1.45 + (i + .5) * .58, -.87, 1.76), (-1.45 + (i + 1) * .58, -.85, 2.02)], (TL, CREAM)[i % 2], a=.3) for i in range(5)]; return P, 2.5
def quay():   # حافة الرصيف: وحدة 6 أمتار بحجر وعمود رسو
    P = Piece(); clad(P, 0, 0, 0, 6, .8, .5, 'stone', 0, .33, W1, 0, 1, rgb('#EFE3C8'), 1, 0, .6); e = lambda z: [Vector(p) for p in ((-3, -.46, z), (3, -.46, z), (3, .46, z), (-3, .46, z))]; A, B = e(0), e(.57); P.hull([A[0], A[1], B[1], B[0]]); P.hull(B); lathe(P, 1.6, 0, .5, [(.2, 0), (.16, .3), (.24, .36), (.24, .46)], TK2, 8, .045); return P, 1
def guard():   # الحارس: كرتونة كبيرة مفتوحة من فوق، وسطها عند الأصل. 2.1×1.15×1.5
    P = Piece(); w, d, h = 2.1, 1.15, 1.5; t = .07; M = T(0, 0, -h / 2); F = [((-w / 2, -d / 2), (w / 2, -d / 2)), ((w / 2, -d / 2), (w / 2, d / 2)), ((w / 2, d / 2), (-w / 2, d / 2)), ((-w / 2, d / 2), (-w / 2, -d / 2))]; z0, z1 = -h / 2, h / 2; a, b = w / 2 - t, d / 2 - t
    for k, (p, q) in enumerate(F): P.q([(*p, z0), (*q, z0), (*q, z1), (*p, z1)], W1, cuv('kra', *((0, 0, 1, 1) if k in (0, 2) else (.02, .3, .38, 1))))
    R1 = [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)]; R2 = [(-a, -b), (a, -b), (a, b), (-a, b)]
    for k in range(4): m = (k + 1) % 4; P.q([(*R1[k], z1), (*R1[m], z1), (*R2[m], z1), (*R2[k], z1)], KRAL); P.q([(*R2[k], z1), (*R2[m], z1), (*R2[m], z1 - .5), (*R2[k], z1 - .5)], KRA2)
    P.q([(*p, z1 - .5) for p in R2], DK); P.q([(*p, z0) for p in R1[::-1]], KRA2); l = .075; o = lambda z, g: [Vector((x + math.copysign(g, x), y + math.copysign(g, y), z)) for x, y in R1]; P.rings([o(z0 - l, l), o(z1 + .03, l)], ink=1); P.hull(o(z0 - l, l)[::-1]); [P.hull([o(z1 + .03, l)[k], o(z1 + .03, l)[(k + 1) % 4], Vector((*R2[(k + 1) % 4], z1 + .03)), Vector((*R2[k], z1 + .03))]) for k in range(4)]; return P, .75
def flap():   # لسان علوي: محوره x=0، ويمتد 0.8
    P = Piece(); P.box(T(.42, 0, -.035), .84, 1.08, .07, KRAL, 1, .055, None, True); P.q([(.02, -.5, .037), (.82, -.5, .037), (.82, .5, .037), (.02, .5, .037)], W1, cuv('kra', .02, .3, .36, .75), a=.4); P.box(T(.5, 0, .037), .66, .3, .012, rgb('#F2E3B6')); return P, .1
def hand():   # كف كرتوني يمسك الحافة
    P = Piece(); P.box(T(0, 0, -.18), .5, .56, .34, KRA, .92, .055, None, True, .07); [P.box(T(-.15 + k * .15, -.3, -.2), .125, .14, .26, KRAL, .95, .03, None, True, .03) for k in range(3)]; return P, .2
def dish(rim):   # صحن خزف: نصف قطره 1.02
    P = Piece(); n = 20; rr = lambda r, z: ring(0, 0, z, r, n); u = lambda q: [((CELL['dish'][0] + 1 + q * .98 * math.cos(6.28319 * k / n)) / 8, (CELL['dish'][1] + 1 - q * .98 * math.sin(6.28319 * k / n)) / 8) for k in range(n)]; A, B, C = rr(1.02, .15), rr(.72, .09), rr(.02, .09); UA, UB, UC = u(1), u(.7), u(.02)
    P.rings([rr(.62, 0), rr(1.02, .15)], rim)
    for k in range(n): m = (k + 1) % n; P.q([A[k], A[m], B[m], B[k]], rim, [UA[k], UA[m], UB[m], UB[k]], 0, .5); P.q([B[k], B[m], C[m], C[k]], rim, [UB[k], UB[m], UC[m], UC[k]], 0, .5)
    P.rings([ring(0, 0, -.02, .68, n), ring(0, 0, .16, 1.09, n), ring(0, 0, .2, 1.08, n), ring(0, 0, .17, .97, n)], ink=1); return P, .2
def samb():   # سمبوسة
    P = Piece(); c = rgb('#E2A445'); F = [Vector(p) for p in ((-.3, -.13, .0), (.3, -.13, .0), (0, -.02, .42))]; G = [Vector(p) for p in ((-.3, .15, 0), (.3, .15, 0), (0, .06, .42))]; M = Vector((0, -.2, .13)); [P.q([F[k], F[(k + 1) % 3], M], (c, mix(c, W1, .2), c)[k]) for k in range(3)]; P.q([G[1], G[0], G[2]], mix(c, WOOD, .3)); [P.q([F[(k + 1) % 3], F[k], G[k], G[(k + 1) % 3]][::-1] if 0 else [F[k], G[k], G[(k + 1) % 3], F[(k + 1) % 3]], mix(c, WOOD, .2)) for k in range(3)]
    f = lambda V, y: [Vector((p.x * 1.2, y, p.z * 1.16 - .03)) for p in V]; A, B = f(F, -.18), f(G, .2); P.hull(A); P.hull(B[::-1]); [P.hull([A[k], B[k], B[(k + 1) % 3], A[(k + 1) % 3]]) for k in range(3)]; [P.box(T(x, -.17, z), .03, .02, .03, rgb('#FFF1C9')) for x, z in ((-.1, .1), (.08, .16), (.0, .27), (.14, .06))]; return P, .4
def date():
    P = Piece(); A = [ring(0, 0, 0, r, 6) for r in (.09, .16, .16, .08)]; c = rgb('#7A3F1E'); Yv = (-.24, -.1, .12, .24); A = [[Vector((v.x, y, .13 + v.y * .85)) for v in q] for q, y in zip(A, Yv)]; A = [q[::-1] for q in A]; P.rings(A, [c, mix(c, W1, .12), c], None, 1); P.q(A[-1], c); P.q(A[0][::-1], YEL); B = [[Vector((v.x * 1.28, v.y * 1.18, .13 + (v.z - .13) * 1.28)) for v in q] for q in A]; P.rings(B, ink=1); P.hull(B[-1]); P.hull(B[0][::-1]); P.box(T(-.03, -.02, .25), .05, .22, .03, mix(c, W1, .5)); return P, .3
def tomato(): P = Piece(); ico(P, 0, 0, .15, .17, rgb('#E8453A'), 8, 5, .04, .88); [P.q([(0, 0, .33), (.13 * math.cos(a - .35), .13 * math.sin(a - .35), .285), (.17 * math.cos(a), .17 * math.sin(a), .27), (.13 * math.cos(a + .35), .13 * math.sin(a + .35), .285)], LEAF) for a in (0, 1.257, 2.513, 3.77, 5.027)]; return P, .3
def rice():   # قبة أرز بزبيب ولوز: نصف قطرها 0.74
    P = Piece(); n = 14; pr = ((.74, 0), (.72, .16), (.58, .36), (.34, .5), (.1, .56)); r = random.Random(4); J = [[1 + r.uniform(-.05, .05) for _ in range(n)] for _ in pr]; A = [[Vector((q * j[k] * math.cos(6.28319 * k / n), q * j[k] * math.sin(6.28319 * k / n), z)) for k in range(n)] for (q, z), j in zip(pr, J)]; P.rings(A, W1, lambda i, k: cuv('rice', (k * .23) % .7, .1, (k * .23) % .7 + .3, .5), 1); P.q(A[-1], rgb('#FFF3CF'), None, 1); P.rings([ring(0, 0, -.02, .8, n), ring(0, 0, .18, .79, n), ring(0, 0, .42, .62, n), ring(0, 0, .57, .36, n), ring(0, 0, .62, .1, n)], ink=1); P.hull(ring(0, 0, .62, .1, n))
    for k in range(11): a = 2.4 * k; q = .16 + (k % 4) * .13; z = .56 - q * q * .75; P.box(T(q * math.cos(a), q * math.sin(a), z - .02, a, .3), .13, .07, .06, (ORG, rgb('#8A4B25'), rgb('#FFF6E3'))[k % 3], .7, .015)
    return P, .56
def seat(c):   # مجلس بسدو: 1.85×1.5×0.52
    P = Piece(); P.box(T(0, 0, 0), 1.85, 1.5, .5, c, .97, .06, None, False, .07); P.q([(-.8, -.62, .505), (.8, -.62, .505), (.8, .62, .505), (-.8, .62, .505)], mix(c, W1, .16), a=.6); plate(P, side(0, -.745, .08, 0), 1.74, .3, 'sadu', .02, .01); return P, .5
def pieces():
    R.seed(1); bake('bayt', *bayt(), 1.0, True, .8); bake('leaf', *leaf(), .3, False, .6); R.seed(2); bake('dar0', *dar(TKL, TK2, CRM), 1.0, True, .8); R.seed(2); bake('dar2', *dar(rgb('#6FB0DC'), rgb('#2F6E97'), rgb('#FFFDF6'), far=1), 1.0, True, .8)
    bake('boat', *sanbuk(), .7, False, .6); R.seed(3); bake('palm', *nature.palm(), 1.2, True, .8); bake('fan', *fanos(), .5, True, .7); bake('habl', *habl(), .4, False, .5); bake('brm', *barrel(), .5, True, .8); R.seed(4); bake('bsta', *stall(), .8, True, .8); bake('quay', *quay(), .7, True, .7)
    R.seed(5); P = Piece(); basket(P, 0, 0, 0, .66, .5, [rgb('#E8593F'), rgb('#F0705A')], 12, .19, 9, 2); bake('zb0', P, 1, .5, True, .8); P = Piece(); basket(P, 0, 0, 0, .66, .5, [YEL, rgb('#F2B632')], 12, .19, 9, 3); bake('zb1', P, 1, .5, True, .8)
    bake('krt', *guard(), .6, False, .7); bake('lsn', *flap(), .3, False, .4); bake('kff', *hand(), .3, False, .6)
    bake('shn0', *dish(W1), .4, True, .5); bake('shn1', *dish(rgb('#FFE08A')), .4, True, .5); bake('smb', *samb(), .3, True, .5); bake('tmr', *date(), .3, True, .5); bake('tmt', *tomato(), .3, True, .5); bake('rz', *rice(), .4, True, .6)
    [bake('mj%d' % k, *seat(rgb(c)), .5, True, .7) for k, c in enumerate(('#C8473A', '#3E7F9C', '#8C5BA8', '#4F9B47', '#F7C94B'))]
if __name__ == '__main__': make('sneak', sheet, pieces)
