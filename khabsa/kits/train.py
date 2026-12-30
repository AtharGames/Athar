# قطع لعبة «القطار جاي»: قاطرة كرتونية وعربتها، وجبل الفيل، وجانبا الوادي بتجاويفهما، ومحطة حجر، ونخل. الناتج train.bin تقرؤه sets/train.js
#   python3 khabsa/kits/train.py [مجلد الإخراج]      QUICK=1 للتجربة السريعة
#   أماكن التجاويف وحدود السكة من games/train.js كما هي: الوادي شكل حولها فقط. وجه القاطرة ترسمه اللعبة (جماد).
#   المحطة على هيئة مباني الحجر القديمة بسقف قرميد، وتفاصيلها تقدير. وجبل الفيل من هيئته المعروفة: ظهر مقوّس وخرطوم يصل الأرض
from duo import *
from nature import palm
OR, OR2, OR3 = rgb('#E59A5C'), rgb('#D88A4E'), rgb('#EDAE76')
def sheet():
    S = new(); strata(S, *cell('rock', 0, 0, 8, 2.2), 8, (.74, .66, .66)); planks(S, *cell('wood', 0, 2.3, 2.4, 1.2), 6, (WOOD, WOOD3, mix(WOOD, WOOD3, .5))); x, y, w, h = cell('leaf', 2.5, 2.3, 1.6, 1.2); leafs(S, x, y, x + w, y + h, 260, .22, (rgb('#2F7A3D'), rgb('#4E9B47'), rgb('#6CB84F')))
    cell('bark', 0, 3.6, 6, 1); S.poly([(-.2, 3.6), (6.2, 3.6), (6.2, 4.6), (-.2, 4.6)], rgb('#7E5430'), .004)
    for r in range(6):
        for k in range(-1, 21): a = k * .3 + (r % 2) * .15; b = 3.6 + r / 6 - .04; c = vary((rgb('#A87443'), rgb('#C49058'))[(k + r) % 2], .1); S.face([(a + .03, b + .05, .03), (a + .27, b + .05, .03), (a + .15, b + .24, .11)], c); S.face([(a + .03, b + .05, .03), (a + .15, b + .24, .11), (a + .15, b + .27, .01), (a, b + .08, .01)], mix(c, rgb('#7E5430'), .5)); S.face([(a + .27, b + .05, .03), (a + .3, b + .08, .01), (a + .15, b + .27, .01), (a + .15, b + .24, .11)], mix(c, rgb('#7E5430'), .5))
    x, y, w, h = cell('stone', 4.2, 2.3, 3.8, 1.2); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], rgb('#A58A66'), .003)
    for r in range(5):
        a = x - .1 - (r % 2) * .2
        while a < x + w: q = R.uniform(.36, .6); S.block(max(x - .02, a), y + r * .24 + .012, min(x + w + .02, a + q - .02), y + (r + 1) * .24 - .012, vary(R.choice((rgb('#E8D3AC'), rgb('#DCC497'), rgb('#F1E0BF'))), .05), .06, .03, 0, .006); a += q
    x, y, w, h = cell('tile', 0, 4.7, 3, 1); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], rgb('#A8412E'), .004); [S.block(x + k * .2 + (r % 2) * .1 - .1, y + r * .2, x + k * .2 + (r % 2) * .1 + .085, y + r * .2 + .22, vary(rgb('#E0654A'), .09), .05 + .02 * (r % 2), .035, 0) for r in range(5) for k in range(16)]
    glass(S, *cell('glass', 3.1, 4.7, 1.2, .9)); sadu(S, *cell('sadu2', 4.4, 4.7, 3, .6), rgb('#8E2C25')); white(7.5, 4.8)
    x, y, w, h = cell('kraft', 0, 5.8, 4, 1); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], KRA, .004); [S.poly([(x, y + v), (x + w, y + v + R.uniform(-.01, .01)), (x + w, y + v + .012), (x, y + v + .012)], c, .008) for v, c in ((R.uniform(0, h - .02), R.choice((mix(KRA, KRA2, .35), mix(KRA, KRA3, .5)))) for _ in range(34))]; ripple(S, *cell('sand', 4.1, 5.8, 3.2, 1.6)); return S
SIL = [(-3.35, 0), (-3.22, 1.1), (-3.3, 2.2), (-3.28, 3.0), (-3.5, 3.6), (-3.2, 4.5), (-2.4, 5.0), (-1.5, 4.95), (-.75, 4.6), (.3, 4.85), (1.5, 4.8), (2.6, 4.25), (3.4, 3.1), (3.8, 1.7), (3.95, 0), (.62, 0), (.5, 1.2), (.0, 2.05), (-.85, 2.55), (-1.65, 2.42), (-2.15, 1.55), (-2.24, 0)]   # جبل الفيل: رأس وخرطوم رفيع يسارًا، وبينه وبين الجسم فتحة القطار
def feel():   # يُخبز بمقاس اللعبة 1.72 مباشرة
    P = Piece(); k = 1.72; d = 3.2 * k / 2; q = random.Random(4); n = len(SIL); base = [(x * k, y * k) for x, y in SIL]; fine = []
    for i in range(n):   # تقسيم الحواف حتى تتعرّج
        a, b = base[i], base[(i + 1) % n]; L = math.hypot(b[0] - a[0], b[1] - a[1]); m = 1 if (a[1] == 0 and b[1] == 0) else max(1, round(L / 1.5)); fine += [(a[0] + (b[0] - a[0]) * t / m, a[1] + (b[1] - a[1]) * t / m) for t in range(m)]
    J = [q.uniform(-.1, .16) if p[1] > .1 else 0 for p in fine]; pt = offs(fine, .001); f0 = [offs(fine, j)[i] for i, j in enumerate(J)]; S = Sh(); Z = ((-d, .75), (-d + .55, .12), (-d * .3, -.12), (d * .35, -.05), (d - .55, .12), (d, .7)); A = [[Vector((x, y if fine[i][1] > .01 else 0, z)) for i, (x, y) in enumerate(offs(f0, -v))] for z, v in Z]; N = len(fine)
    for i, (a, b) in enumerate(zip(A, A[1:])):
        for j in range(N): m = (j + 1) % N; v = [a[j], a[m], b[m], b[j]]; up = abs(a[j].y - a[m].y) < abs(a[j].x - a[m].x) * .7; S.add(v, mix(OR, W1, .28) if up and a[j].y > 4 else OR2 if i in (0, 4) else OR, None if a[j].y < .1 and a[m].y < .1 else at_('rock', *((v[0].z / 14 + .3, max(.02, v[0].y / 9), v[0].z / 14 + .5, min(.98, v[1].y / 9 + .04)) if not up else (.2, .1, .4, .4))), 0, .9)
    S.add(A[0][::-1], OR2); S.add(A[-1], OR); P_ = Piece(); S.out(P_)
    def face_uv(p): return [((CELL['rock'][0] + .1 + (v.x + 7) / 14 * 7.6) / 8, (CELL['rock'][1] + CELL['rock'][3] * (1 - min(.985, max(.015, v.z / 8.6)))) / 8) for v in p]
    for p, c, u, sm, a in P_.f: P.q(p, c, face_uv(p) if len(p) > 4 else u, sm, a)
    S = Sh(); rings_(S, [[Vector((x, y, z)) for x, y in offs(f0, v)] for z, v in ((-d - .1, .14), (d - .3, .2), (d + .12, -.42))], W1); S.out(P, True)
    for x, y, r in ((-4.05, 5.55, .3),): pass
    for i, (x, z, r, h) in enumerate(((-6.9, 1.6, 1.5, 1.2), (7.3, 1.4, 1.7, 1.5), (-5.6, 3.1, .9, .6), (5.4, 3.0, 1.0, .7))): crag(P, x, z, r, h, OR3, 20 + i, 8, 2, .08, i * .2, .9, .2, .5, .42)
    return P, 8.2
NICHE = ((-10.6, -7.1), (-3.5, -1.8), (1.8, 3.5), (7.1, 8.2))
def ledge(P, x0, x1, z0, z1, h, c, seed, ink=.08, rows=2):   # كتلة صخر داخل حدودها: أركان مكسورة وطبقتان برفّ وسطح مائل قليلًا
    q = random.Random(seed); w, d = x1 - x0, z1 - z0; k = min(w, d) * .24; g = lambda a, b, L: [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for t in (i / L for i in range(L))]; nx, nz = max(1, round((w - k * 2) / 2.5)), max(1, round((d - k * 2) / 2.5)); j = lambda: k * q.uniform(.55, 1.35)
    c4 = [((x0 + j(), z0), (x1 - j(), z0)), ((x1, z0 + j()), (x1, z1 - j())), ((x1 - j(), z1), (x0 + j(), z1)), ((x0, z1 - j()), (x0, z0 + j()))]; E = []
    for (a, b), n in zip(c4, (nx, nz, nx, nz)): E += g(a, b, n) + [b]
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; J = [q.uniform(0, .34) for _ in E]; tl = (q.uniform(-.09, .09), q.uniform(-.09, .09)); A, C = [], []; n = len(E); hh = [0] + [(i + q.uniform(-.12, .12)) / rows for i in range(1, rows)] + [1]
    f = lambda s, y, i: [Vector((x + (cx - x) * min(.5, (s + J[m]) / max(w, .9) * 1.6), y * (1 + (tl[0] * (x - cx) / w + tl[1] * (z - cz) / d) * 2) + (q.uniform(-.05, .05) if 0 < i else 0), z + (cz - z) * min(.5, (s + J[m]) / max(d, .9) * 1.6))) for m, (x, z) in enumerate(E)]
    for i in range(rows): A += [f(.13 * i, h * hh[i], i), f(.13 * i + .02, h * hh[i + 1], i + 1)]; C += [mix(c, DARK, .12 if i == 0 else 0), mix(c, W1, .12)]
    A.append(f(.13 * rows + .12, h * 1.03, rows)); S = Sh(); o = q.random() * .5; rings_(S, A, C, lambda i, m: (at_('rock', (o + m * .13) % .8, (o + i * .21) % .5, (o + m * .13) % .8 + .19, (o + i * .21) % .5 + .44) if i % 2 == 0 else None), 0, .9, (0, 0)); X_, Y_, W_, H_ = CELL['sand']; S.add(A[-1], mix(c, W1, .13), [((X_ + .05 + (W_ - .1) * min(1, max(0, (v.x - x0) / 5.5))) / 8, (Y_ + .05 + (H_ - .1) * min(1, max(0, (v.z - z0) / 5.5))) / 8) for v in A[-1]]); S.out(P)
    S = Sh(); g = lambda R_, l, y: [Vector((v.x + (1 if v.x > cx else -1) * l * .8, max(0, v.y + y), v.z + (1 if v.z > cz else -1) * l * .8)) for v in R_]; rings_(S, [g(A[0], ink, 0), g(A[1], ink, 0), g(A[-2], ink * 1.2, ink * .3), g(A[-1], ink, ink)], W1); S.out(P, True)
def wadi(s):   # جانب الوادي: s=-1 يسار، 1 يمين. مقاساته من block في اللعبة
    P = Piece(); X = lambda a, b: (a, b) if s > 0 else (-b, -a); q = random.Random(12 + s); cs = (OR3, OR2, OR)
    for i, (a, b) in enumerate(NICHE): ledge(P, *X(2.45, 5.85), a, b, 1.15, cs[(i + (s > 0)) % 3], 30 + i + s, rows=2)
    z = -11.2; i = 0
    while z < 11.2: d = q.uniform(2.3, 3.6); h = q.uniform(1.6, 2.6) + (1.1 if z < -5 else 0); ledge(P, *X(5.75, q.uniform(9.6, 10.8)), z, min(11.6, z + d + .1), h, cs[i % 3], 50 + i * 3 + s); z += d; i += 1
    z = -13
    while z < 12: d = q.uniform(4, 6); ledge(P, *X(10.2, q.uniform(14, 16)), z, z + d, q.uniform(2.8, 5.2) + (1.4 if z < -4 else 0), cs[i % 3], 80 + i * 3 + s, .1, 2); z += d - .2; i += 1
    x0, x1 = X(2.5, 6.1); soft(P, (x0 + x1) / 2, 0, 9.85, 3.6, .9, 2.9, WOOD, .06, .06); P.q([G(v) for v in ((x0 + .06, .915, 11.25), (x1 - .06, .915, 11.25), (x1 - .06, .915, 8.45), (x0 + .06, .915, 8.45))], W1, at_('wood', 0, 0, 1, 1), a=.6); [soft(P, x0 + .3 if s > 0 else x1 - .3, .9, z, .12, .7, .12, WOOD2, .03, .035) for z in ()]
    return P, 6
def station():   # المحطة: حجر وسقف قرميد وعقود ومظلة رصيف. قاعدتها 3.6×2.4
    P = Piece(); u = lambda i, k: at_('stone', 0 if k % 2 else .4, 0, .9 if k % 2 else .7, .95) if i == 1 else None; soft(P, 0, 0, 0, 3.7, .18, 2.5, rgb('#C9AE84'), .05, .05); w, d, h = 3.2, 2.0, 1.95
    for (n, x, z, ry, L) in ((0, 0, d / 2, 0, w), (1, w / 2, 0, math.pi / 2, d), (2, 0, -d / 2, math.pi, w), (3, -w / 2, 0, -math.pi / 2, d)): panel(P, 'stone', 0, .18, 0, L, h, MG(x, 0, z, ry), uv_=(0, 0, L / 3.8, 1))
    S = Sh(); e = [Vector((q * (w / 2 + .055), y, k * (d / 2 + .055))) for y in (.1, h + .2) for q, k in ((1, -1), (1, 1), (-1, 1), (-1, -1))]; rings_(S, [e[:4], e[4:]], W1); S.out(P, True)
    [soft(P, q * (w / 2 - .04), .18, k * (d / 2 - .04), .26, h, .26, rgb('#F1E0BF'), .04, .03) for q in (-1, 1) for k in (-1, 1)]; soft(P, 0, h + .1, 0, w + .3, .16, d + .3, rgb('#F1E0BF'), .04, .045)
    def arch(x, y, z, w2, h2, c, M=None, fr=rgb('#FFF6E3')):
        p = lambda l, zz: [Vector((x - w2 / 2 - l, y - (l if l else 0), zz)), Vector((x + w2 / 2 + l, y - (l if l else 0), zz))] + [Vector((x + (w2 / 2 + l) * math.cos(a), y + h2 - w2 / 2 + (w2 / 2 + l) * math.sin(a), zz)) for a in (math.pi * k / 6 for k in range(7))]; M = M or Matrix(); [P.q([G(M @ v) for v in p(l, zz)], cc, a=.3) for l, zz, cc in ((.15, z + .012, None), (.09, z + .03, fr), (0, z + .04, c))]
    arch(0, .2, d / 2, .72, 1.4, TEAL); [P.q([G(v) for v in ((x - .015, .22, d / 2 + .05), (x + .015, .22, d / 2 + .05), (x + .015, 1.4, d / 2 + .05), (x - .015, 1.4, d / 2 + .05))], DARK, a=.1) for x in (0,)]; [arch(x, .75, d / 2, .48, .86, rgb('#5C4433')) for x in (-1.05, 1.05)]; [arch(z, .8, 0, .46, .8, rgb('#5C4433'), MG(s * w / 2, 0, 0, s * math.pi / 2)) for s in (-1, 1) for z in (-.42, .42)]
    b, t = [Vector((q * (w / 2 + .32), h + .24, k * (d / 2 + .32))) for q, k in ((1, -1), (1, 1), (-1, 1), (-1, -1))], [Vector((q * (w / 2 - .75), h + 1.0, k * .05)) for q, k in ((1, -1), (1, 1), (-1, 1), (-1, -1))]; S = Sh(); rings_(S, [b, t], W1, lambda i, k: at_('tile', 0, 0, .95 if k % 2 else .7, 1), 0, .8, cc=(rgb('#8C3A2C'), rgb('#B94F38'))); S.out(P); S = Sh(); rings_(S, [[v + Vector((.07 if v.x > 0 else -.07, -.06, .07 if v.z > 0 else -.07)) for v in b], [v + Vector((.06 if v.x > 0 else -.06, .09, .1 if v.z > 0 else -.1)) for v in t]], W1); S.out(P, True); soft(P, 0, h + .95, 0, w - 1.4, .12, .2, rgb('#F1E0BF'), .03, .035); soft(P, 1.05, h + .5, -.3, .3, .85, .3, rgb('#DCC497'), .03, .045)
    prism(P, [(1.0, 1.72), (1.75, 1.5), (1.75, 1.42), (1.0, 1.62)], -1.75, 1.75, TEAL, 0, .045); [tube(P, [(x, .1, 1.62), (x, 1.46, 1.62)], .05, WOOD, 6, .03) for x in (-1.6, 1.6)]; soft(P, -.95, .18, 1.25, .8, .26, .3, WOOD3, .03, .04); kart(P, .4, .34, .36, y=.18) if False else None; return P, 3
def lathe_x(P, x, y, z, pr, c, n, ink=.055, u=None): turn(P, MG(x, y, z) @ Matrix.Rotation(-math.pi / 2, 4, 'Z'), pr, c, n, ink, u, 1)
def loco():   # القاطرة: مقدمتها عند z=0 نحو +z، وقرص الوجه أملس عند −0.1 وعليه يُرسم الوجه في اللعبة
    P = Piece(); BR, BR2 = rgb('#F0C04A'), rgb('#C98F2C'); Zm = lambda x, y, z: MG(x, y, z) @ Matrix.Rotation(math.pi / 2, 4, 'X')   # محور الجسم نحو +z
    soft(P, 0, .68, -2.55, 2.5, .46, 4.9, rgb('#7A4B33'), .08, .06); turn(P, Zm(0, 2.15, -3.3), [(1.1, 0), (1.12, .3), (1.12, 2.9), (1.1, 2.95)], KRA, 18, .06, lambda i, k: at_('kraft', k / 18 * .9, 0, (k + 1) / 18 * .9, 1) if i == 1 else None)
    for z in (-.62, -1.55, -2.5): turn(P, Zm(0, 2.15, z), [(1.18, 0), (1.18, .22)], TAPE, 18, .03, None, 0)
    turn(P, Zm(0, 2.15, -.42), [(1.18, 0), (1.34, .05), (1.36, .22), (1.27, .31), (1.2, .30), (0, .32)], [KRA2, KRA2, KRA2, KRA3, KRA3], 24, .06, None, 0); [turn(P, Zm(1.28 * math.cos(a), 2.15 + 1.28 * math.sin(a), -.12), [(.06, 0), (.0, .06)], BR, 4, 0, None, 0) for a in (6.28319 * k / 8 + .4 for k in range(8))]
    soft(P, 0, .66, -.05, 3.3, .5, .42, RED, .07, .06); [turn(P, Zm(x, .92, .14), [(.13, 0), (.13, .16), (.27, .18), (.27, .28), (.2, .32)], [MET2, MET2, CHR, CREAM], 10, .045, None, 0) for x in (-1.15, 1.15)]
    for k in range(7):   # كاسحة
        x = (k - 3) * .4; tube(P, [(x * .7, .82, .2), (x * 1.08, .12, .62 - abs(k - 3) * .08)], .085, YEL if k % 2 == 0 else CREAM, 5, .04)
    tube(P, [(-1.35, .12, .36), (-.7, .1, .52), (0, .1, .6), (.7, .1, .52), (1.35, .12, .36)], .07, YEL, 6, .04)
    turn(P, MG(0, 3.18, -.95), [(.3, 0), (.26, .3), (.34, .62), (.52, .86), (.56, .9), (.56, 1.02), (.4, 1.04), (.36, .92)], [RED, RED, RED, BR2, BR, BR, DARK], 14, .055, None, 0); turn(P, MG(0, 3.2, -1.95), [(.42, -.06), (.42, .12), (.36, .3), (.2, .42), (0, .46)], [BR2, BR, BR, BR], 12, .05); tube(P, [(0, 3.6, -1.95), (0, 3.86, -1.95)], .07, BR2, 6, .035); turn(P, MG(-.5, 3.05, -2.65), [(.1, 0), (.12, .28), (.16, .32), (.08, .5)], BR, 8, .035, None, 0)
    turn(P, Zm(0, 3.52, -.34), [(.2, -.12), (.26, 0), (.28, .22), (.2, .24)], [BR2, BR, rgb('#FFF3C4')], 12, .045, None, 0); soft(P, 0, 3.2, -.42, .16, .2, .16, BR2, .03, .03)
    # الكبينة: نوافذ وسقف مقوّس
    for s in (-1, 1): prism(P, [(-4.85, 1.1), (-3.2, 1.1), (-3.2, 2.1), (-3.42, 2.2), (-3.42, 2.95), (-3.2, 3.05), (-3.2, 3.42), (-4.85, 3.42), (-4.85, 3.05), (-4.62, 2.95), (-4.62, 2.2), (-4.85, 2.1)], min(s * 1.2, s * 1.38), max(s * 1.2, s * 1.38), KRA, .03, .05, side=KRA); panel(P, 'glass', 0, 2.2, 0, 1.2, .8, MG(s * 1.28, 0, -4.02, s * math.pi / 2)); soft(P, s * 1.4, 1.35, -4.02, .05, .5, 1.1, RED, .02, .03); tube(P, [(s * 1.5, 1.0, -3.12), (s * 1.5, 2.3, -3.12)], .04, BR, 5, .025)
    soft(P, 0, 1.1, -3.3, 2.5, 2.32, .16, KRA, .05, .045); [turn(P, Zm(x, 2.75, -3.22), [(.3, 0), (.3, .05), (.22, .07), (0, .075)], [BR, BR, rgb('#A9DCEF')], 10, .035, None, 0) for x in (-.72, .72)]; soft(P, 0, 1.1, -4.8, 2.5, 1.1, .14, KRA2, .04, .045)
    rf = [(1.62 * math.sin(a), 2.62 + 1.12 * math.cos(a)) for a in (-1.18 + 2.36 * k / 7 for k in range(8))]; prism(P, rf + [(x * .93, y - .15) for x, y in rf[::-1]], -5.05, -2.95, RED, .03, .06, axis='z'); soft(P, 0, 3.7, -4.0, .7, .16, .9, mix(RED, DARK, .2), .04, .04)
    # العجلات وذراع الدفع
    for s in (-1, 1):
        for z, r in ((-1.15, .5), (-2.55, .62), (-4.05, .62)):
            lathe_x(P, s * 1.42, r + .02, z, [(r, -.13), (r, .13)], RED, 14); N = MG(s * 1.56, r + .02, z, 0) @ (RX(s)); 
            [P.q([G(N @ Vector((q * math.cos(6.283 * k / 12), q * math.sin(6.283 * k / 12), h))) for k in range(12)], c, a=.3) for q, h, c in ((r * .72, .0, mix(RED, DARK, .35)), (r * .3, .03, BR))]; [P.q([G(N @ Vector(v)) for v in ((r * .2 * math.cos(a) - .05 * math.sin(a), r * .2 * math.sin(a) + .05 * math.cos(a), .02), (r * .2 * math.cos(a) + .05 * math.sin(a), r * .2 * math.sin(a) - .05 * math.cos(a), .02), (r * .76 * math.cos(a) + .05 * math.sin(a), r * .76 * math.sin(a) - .05 * math.cos(a), .02), (r * .76 * math.cos(a) - .05 * math.sin(a), r * .76 * math.sin(a) + .05 * math.cos(a), .02))], CREAM, a=.2) for a in (6.283 * k / 6 for k in range(6))]
        soft(P, s * 1.66, .5, -3.3, .1, .16, 1.75, BR, .03, .035); turn(P, Zm(s * 1.5, .74, -1.5), [(.2, 0), (.22, .1), (.22, .7), (.2, .8)], MET, 10, .045, None, 0); soft(P, s * 1.62, .66, -1.95, .07, .08, 1.0, CHR, .02, .025)
    return P, 4.3
def wagon():   # عربة ركاب كرتون: مقدمتها عند z=0
    P = Piece(); soft(P, 0, .72, -2.4, 2.6, .42, 4.4, rgb('#7A4B33'), .07, .06); soft(P, 0, .78, .3, .4, .2, .9, MET2, .04, .04)
    for (x, z, ry, L) in ((0, -.3, 0, 2.7), (1.35, -2.4, math.pi / 2, 4.2), (0, -4.5, math.pi, 2.7), (-1.35, -2.4, -math.pi / 2, 4.2)): panel(P, 'kraft', 0, 1.14, 0, L, 2.0, MG(x, 0, z, ry), uv_=(0, 0, L / 4.4, 1)); panel(P, 'sadu2', 0, 1.22, .012, L, .34, MG(x, 0, z, ry), a=.4)
    S = Sh(); f = lambda y: [Vector((q * 1.41, y, -2.4 + k * 2.16)) for q, k in ((1, -1), (1, 1), (-1, 1), (-1, -1))]; rings_(S, [f(1.05), f(3.16)], W1); S.out(P, True)
    for s in (-1, 1):
        for z in (-1.1, -2.4, -3.7): M = MG(s * 1.36, 0, z, s * math.pi / 2); soft(P, 0, 1.82, .0, .98, .98, .06, CREAM, .03, .035, M); panel(P, 'glass', 0, 1.9, .04, .82, .82, M, a=.3); prism(P, [(-.52, 2.92), (.52, 2.92), (.44, 2.72), (-.44, 2.72)], .0, .34, RED, 0, .03, M, axis='z')
        for z in (-1.2, -3.6): lathe_x(P, s * 1.4, .5, z, [(.44, -.13), (.48, -.09), (.48, .09), (.44, .13)], RED, 12); N = MG(s * 1.54, .5, z) @ RX(s); P.q([G(N @ Vector((.3 * math.cos(6.283 * k / 10), .3 * math.sin(6.283 * k / 10), .0))) for k in range(10)], CREAM, a=.3)
    rf = [(1.62 * math.sin(a), 2.42 + 1.12 * math.cos(a)) for a in (-1.12 + 2.24 * k / 7 for k in range(8))]; prism(P, rf + [(x * .94, y - .14) for x, y in rf[::-1]], -4.75, -.05, TEAL, .03, .06, axis='z'); [kart_(P, x, 3.5, z, w, h, d) for x, z, w, h, d in ((0, -1.3, 1.0, .55, .8), (-.1, -2.6, 1.2, .42, .9))]; soft(P, 0, 3.5, -3.7, 1.3, .3, .5, rgb('#8E2C25'), .1, .045); return P, 3.7
def kart_(P, x, y, z, w, h, d): soft(P, x, y, z, w, h, d, [KRA2, KRA, KRA], .05, .045, None, KRA3); P.q([G(v) for v in ((x - w / 2, y + h + .01, z + d * .13), (x + w / 2, y + h + .01, z + d * .13), (x + w / 2, y + h + .01, z - d * .13), (x - w / 2, y + h + .01, z - d * .13))], TAPE, a=.2)
def lid():   # صندوق خشب يسدّ التجويف: سطحه عند 0.65، ولوحة X من اللعبة
    P = Piece(); soft(P, 0, -.65, 0, 3.24, 1.3, 3.36, WOOD, .08, .06); [soft(P, x, -.6, z, .3, 1.26, .3, WOOD2, .04, .04) for x in (-1.52, 1.52) for z in (-1.58, 1.58)]; return P, 1.3
def signal(): P = Piece(); tube(P, [(0, 0, 0), (0, 1.35, 0)], .09, MET2, 7, .045); soft(P, 0, 0, 0, .42, .14, .42, rgb('#C9AE84'), .04, .04); soft(P, 0, 1.3, 0, .66, .34, .42, RUB, .06, .045); soft(P, 0, 1.6, .1, .9, .08, .8, RUB2, .03, .03) if False else None; return P, 1.6
def gate2(): P = Piece(); [soft(P, 0, 0, (k - 2.5) * .57, .18, .8, .5, (YEL, RED)[k % 2], .03, .04) for k in range(6)]; soft(P, 0, .3, 0, .24, .16, 3.42, CREAM, .03, .035); return P, .8
def nakhl(): return palm(0, 4.4)
def shib():   # عشبة صحراء
    P, h = arfaj(); return P, h
def pieces():
    slim(54); R.seed(3); bake('loco', *loco(), .7, True, .8); bake('wagon', *wagon(), .7, True, .8); bake('feel', *feel(), 1.8, True, .9); R.seed(5); bake('wadi0', *wadi(-1), 1.3, True, .95); bake('wadi1', *wadi(1), 1.3, True, .95); bake('station', *station(), .7, True, .8); bake('lid', *lid(), .4, False, .5); bake('signal', *signal(), .4, True, .6); bake('gate', *gate2(), .3, False, .4)
    R.seed(3); bake('palm', *nakhl(), 1.2, True, .8); R.seed(8); bake('arfaj', *shib(), .35, True, .7); R.seed(6); bake('rock0', *rock(0), .7, True, .9)
if __name__ == '__main__': run('train', sheet, pieces)
