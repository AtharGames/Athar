# قطع «زحلقة الثلج»: جبال اللوز بطبقات صخر ورفوف ثلج، وعرعر مثلج، وبيت شعر عليه ثلج، وكتل جليد، وزلّاجة خشب. الناتج slide.bin تقرؤه sets/slide.js
#   python3 khabsa/kits/slide.py [مجلد الإخراج]      QUICK=1 للتجربة السريعة
from duo import *
import duo
SN, SN2, SN3 = rgb('#FDFEFF'), rgb('#DCEBF7'), rgb('#B9D3EA'); JN, JN2, JN3 = rgb('#2C6B45'), rgb('#3A8455'), rgb('#4E9B66'); ICE, ICE2, ICE3 = rgb('#9FE3F5'), rgb('#6CC9E8'), rgb('#D8F7FF')
def sheet():
    S = new(); strata(S, *cell('rock', 0, 0, 8, 1.7), 8, (.66, .6, .64)); x, y, w, h = cell('leaf', 0, 1.8, 2, 1.3); leafs(S, x, y, x + w, y + h, 260, .24, (JN, JN, JN2, JN2, JN3)); planks(S, *cell('wood', 2.1, 1.8, 2.2, .8), 5, (WOOD, WOOD3, mix(WOOD, WOOD3, .5))); cell('bark', 2.1, 2.7, 2.2, .4); planks(S, 2.1, 2.7, 2.2, .4, 6, (rgb('#7E5430'), rgb('#6B4526')), .03); sadu(S, *cell('sadu', 4.4, 1.8, 3, .9), DARK); sadu(S, *cell('sadu2', 4.4, 2.75, 3, .5), rgb('#8E2C25')); tread(S, *cell('tread', 0, 3.2, 4.9, .4))
    x, y, w, h = cell('grille', 5, 3.3, 2.2, .55); S.poly([(x - .02, y - .02), (x + w + .02, y - .02), (x + w + .02, y + h + .02), (x - .02, y + h + .02)], DARK, .004); [S.block(x + .04, y + .05 + k * .095, x + w - .04, y + .1 + k * .095, CHR, .05, .012) for k in range(5)]; [S.block(x + k * w / 4 - .02, y + .02, x + k * w / 4 + .02, y + h - .02, MET, .07, .01) for k in range(5)]
    glass(S, *cell('glass', 5, 3.95, 1.7, .7)); x, y, w, h = cell('wool', 0, 3.7, 2.2, .8); [S.block(x - .02, y + k * .1, x + w + .02, y + k * .1 + .095, vary(rgb('#3B322C') if k % 4 else rgb('#6A5546'), .08), .02, .02) for k in range(8)]
    x, y, w, h = cell('rug', 2.3, 3.7, 2.6, 1.3); S.block(x, y, x + w, y + h, rgb('#8E2C25'), .02, .01); S.poly([(x + .1, y + .1), (x + w - .1, y + .1), (x + w - .1, y + h - .1), (x + .1, y + h - .1)], CREAM, .024); S.poly([(x + .16, y + .16), (x + w - .16, y + .16), (x + w - .16, y + h - .16), (x + .16, y + h - .16)], RED, .028); [S.poly([(a - q, m), (a, m - v), (a + q, m), (a, m + v)], c, z) for a, m in ((x + .42 + i * .44, y + h / 2) for i in range(5)) for q, v, c, z in ((.21, .42, DARK, .032), (.16, .32, YEL, .036), (.08, .18, TEAL, .04))]
    white(7.4, 4.3); return S
def scrag(P, x, z, r, h, c, seed, n=10, lv=5, snow=.55, ink=.2, u0=0., pw=.75, top=.14):   # جبل: جدران صخر ورفوف ثلج، وما فوق snow أبيض كله
    q = random.Random(seed); J = [1 + q.uniform(-.2, .2) for _ in range(n)]; ph = q.random(); A, C, U = [], [], []
    for i in range(lv + 1):
        t = i / lv; k = (1 - t) ** pw * (1 - top) + top; e = [J[j] * (1 + q.uniform(-.08, .08)) for j in range(n)]; f = lambda m, y, d=0.: [Vector((x + r * m * e[j] * math.cos(6.28319 * (j + ph) / n), y + (q.uniform(-.06, .06) * h / lv if 0 < i < lv else 0) - d * (j % 2), z + r * m * e[j] * math.sin(6.28319 * (j + ph) / n))) for j in range(n)]
        if i: A += [f(k * 1.2, h * t - h / lv * .3, h / lv * .12), f(k * 1.1, h * t)]; C += [SN2, SN]; U += [None, None]
        A.append(f(k, h * t + (h / lv * .05 if i else 0))); C.append(SN2 if t >= snow else mix(c, W1, .1 * t)); U.append(i if t < snow else None)
    S = Sh(); rings_(S, A, C[:len(A) - 1] and [C[i] for i in range(len(A) - 1)], lambda i, j: (at_('rock', (u0 + j * .117) % .8, (U[i] * .17) % .55, (u0 + j * .117) % .8 + .18, (U[i] * .17) % .55 + .42) if U[i] is not None else None), 0, .85, (0, 0)); S.add(A[-1], SN); S.out(P)
    S = Sh(); I = [A[0]] + A[2::3] + [A[-1]]; o = lambda v, k: Vector((x + (v.x - x) * (1 + k / max(.3, math.hypot(v.x - x, v.z - z))), v.y, z + (v.z - z) * (1 + k / max(.3, math.hypot(v.x - x, v.z - z))))); rings_(S, [[o(v, ink * 1.2) + Vector((0, ink if a is I[-1] else 0, 0)) for v in a] for a in I], W1); S.out(P, True)
def jabal(k):
    P = Piece(); c = (rgb('#8F7F7C'), rgb('#9C8F8C'))[k]
    if k: scrag(P, 0, 0, 7.5, 13, c, 5, 10, 5, .55, .2, .1); scrag(P, 6.4, -1, 5, 8.4, mix(c, W1, .1), 9, 9, 4, .6, .2, .4); scrag(P, -5.8, 1, 4.2, 5.4, mix(c, W1, .16), 3, 8, 3, .6, .18, .6)
    else: scrag(P, 0, 0, 8.6, 10, c, 2, 10, 4, .6, .2, .3); scrag(P, -5.6, -.5, 5.6, 13, mix(c, W1, .06), 7, 9, 5, .5, .2); scrag(P, 6.8, 1.5, 4.4, 5, mix(c, W1, .14), 8, 8, 3, .6, .18, .5)
    return P, 13
def arar(k=0):   # عرعر مثلج: طبقات أغصان مسننة وعلى كل طبقة ثلج
    P = Piece(); tube(P, [(0, -.1, 0), (0, .7, 0)], .16, rgb('#6B4526'), 6, .045); n = 14
    for i, (r, y, h) in enumerate(((1.08, .5, .95), (.86, 1.15, .9), (.64, 1.8, .85), (.4, 2.4, .85))):
        f = lambda m, yy, a, l=0.: [Vector(((r * m * (1 if j % 2 else 1 - a) + l) * math.cos(6.28319 * (j + i * .5) / n), yy - (a * .28 * (j % 2)), (r * m * (1 if j % 2 else 1 - a) + l) * math.sin(6.28319 * (j + i * .5) / n))) for j in range(n)]
        A = [f(.35, y + .06, 0), f(1, y + .1, .3), f(.62, y + h * .46, .22), f(.6, y + h * .48, .3), f(.1, y + h, 0)]; S = Sh(); rings_(S, A, [JN, W1, SN2, SN], lambda a, b: at_('leaf', b * .07 % .8, .1 + i * .15, b * .07 % .8 + .2, .5 + i * .15) if a == 1 else None, 0, .8, (0, 1), (JN, SN)); S.out(P); S = Sh(); rings_(S, [f(1, y + .02, .3, .07), f(.64, y + h * .5, .2, .07), f(.1, y + h + .06, 0, .07)], W1); S.out(P, True)
    return P, 3.3
def tent():   # بيت شعر وعلى ظهره ثلج يتدلى
    P, h = bait(3.0, 1.9, 2.5); w, d = 3.0, 1.9; pr = [(-w * .9, 1.0), (-w * .5, h * .78), (0, h), (w * .5, h * .78), (w * .9, 1.0)]; q = random.Random(3); m = 5; X = [(x + (0 if k in (0, 4) else 0), y) for k, (x, y) in enumerate(pr)]; low = [q.uniform(-.1, .35) for _ in range(m + 1)]; up = lambda i, j, l: Vector((X[i][0] * (1.02 if i in (0, 4) else 1), X[i][1] + l - (low[j] if i in (0, 4) else 0) * .5, (d - .25) - j * (2 * d - .4) / m))
    for i in range(4):
        for j in range(m): P.q([G(v) for v in (up(i, j, .24), up(i + 1, j, .24), up(i + 1, j + 1, .24), up(i, j + 1, .24))], SN, None, 1, .2)
        P.q([G(v) for v in (up(i, 0, -.02) + Vector((0, 0, .04)), up(i + 1, 0, -.02) + Vector((0, 0, .04)), up(i + 1, 0, .24), up(i, 0, .24))], SN2, a=.2); P.hull([G(v) for v in (up(i, 0, -.09) + Vector((0, 0, .1)), up(i + 1, 0, -.09) + Vector((0, 0, .1)), up(i + 1, 0, .31) + Vector((0, 0, .1)), up(i, 0, .31) + Vector((0, 0, .1)))])
    for j in range(m): [P.hull([G(v) for v in (up(i, j, .31), up(i + 1, j, .31), up(i + 1, j + 1, .31), up(i, j + 1, .31))]) for i in range(4)]
    for i in range(4): P.hull([G(v) for v in (up(i + 1, m, -.4) - Vector((0, 0, .08)), up(i, m, -.4) - Vector((0, 0, .08)), up(i, m, .36) - Vector((0, 0, .08)), up(i + 1, m, .36) - Vector((0, 0, .08)))])
    for i, s in ((0, -1), (4, 1)):
        for j in range(m): q = [up(i, j, -.12) + Vector((s * .09, 0, 0)), up(i, j + 1, -.12) + Vector((s * .09, 0, 0)), up(i, j + 1, .33) + Vector((s * .09, 0, 0)), up(i, j, .33) + Vector((s * .09, 0, 0))]; P.hull([G(v) for v in q][::s]); q = [up(i, j, -.02), up(i, j + 1, -.02), up(i, j + 1, .24), up(i, j, .24)]; P.q([G(v) for v in q][::s], SN2, a=.2)
    return P, h
def drift(k):   # كومة ثلج ناعمة بظل أزرق عند قاعدتها
    P = Piece(); q = random.Random(5 + k); n = 13; J = [q.uniform(.86, 1.12) for _ in range(n)]; f = lambda m, y, l=0.: [Vector((2.0 * (m * J[j] + l * .5) * math.cos(6.28319 * j / n) + (1 - m) * (.3 if k else -.2), y * (1 + .1 * math.cos(j * 1.3 + k)), 1.35 * (m * J[j] + l * .7) * math.sin(6.28319 * j / n))) for j in range(n)]; A = [f(1, -.1), f(.97, .2), f(.8, .6), f(.5, .9), f(.16, 1.04)]; S = Sh(); rings_(S, A, [SN3, SN2, SN, SN], None, 1, .7, (0, 1)); S.out(P); S = Sh(); rings_(S, [f(1, -.1, .1), f(.97, .22, .1), f(.8, .68, .08), f(.5, .98, .06), f(.16, 1.12, .04)], W1); S.out(P, True); return P, 1
def berg():   # كتلة بلّورات جليد
    P = Piece()
    for x, z, r, h, a, b in ((0, 0, .42, 1.5, .08, 0), (.5, .15, .3, 1.0, -.3, .1), (-.45, .1, .28, .85, .35, .1), (.1, .42, .24, .6, 0, .4), (-.1, -.4, .3, 1.1, .1, -.25)):
        M = MG(x, -.1, z, 0, b, a); n = 5; f = lambda k, y: [Vector((r * k * math.cos(6.28319 * j / n + x * 5), y, r * k * math.sin(6.28319 * j / n + x * 5))) for j in range(n)]; S = Sh(M); rings_(S, [f(1, 0), f(.92, h * .72), f(.1, h)], [ICE2, ICE3], None, 0, .7, (0, 1), (ICE, ICE3)); S.out(P); P.f[-n * 2 - 1:] = [(p, mix(cc, W1, .25 * (i % 2)) if cc else cc, u, s, w) for i, (p, cc, u, s, w) in enumerate(P.f[-n * 2 - 1:])]; S = Sh(M); rings_(S, [f(1.2, -.05), f(1.1, h * .73), f(.25, h * 1.05)], W1); S.out(P, True)
    return P, 1.5
def sled():   # زلّاجة خشب عليها كراتين
    P = Piece()
    for s in (-1, 1): tube(P, [(s * .5, .08, 1.1), (s * .5, .08, -.9), (s * .5, .3, -1.35), (s * .5, .62, -1.35)], .06, RED, 6, .035); [soft(P, s * .5, .08, z, .09, .3, .09, WOOD2, .02, .03) for z in (-.6, .6)]
    [soft(P, x, .36, 0, .26, .07, 2.1, WOOD3, .02, .03) for x in (-.42, 0, .42)]; soft(P, 0, .43, .35, .85, .62, .8, [KRA2, KRA, KRA], .05, .045, None, KRA3); soft(P, .05, .43, -.5, .7, .42, .6, [KRA2, KRA, KRA], .05, .045, None, KRA3); ell(P, 0, 1.06, .35, .4, .1, .38, SN, 8, 3, .04); ell(P, .05, .86, -.5, .32, .08, .28, SN, 8, 3, .04); tube(P, [(-.5, .55, -1.35), (0, .5, -1.7), (.5, .55, -1.35)], .03, CREAM, 4, .02); return P, 1.2
def crate(): P = Piece(); kart(P, 1.5, 1.1, 1.3, TAPE, .06, 0, .06); ell(P, 0, 1.1, 0, .82, .2, .72, SN, 10, 4, .05); return P, 1.3
def logs():   # كومة حطب وجذع للجلوس
    P = Piece(); [turn(P, MG(x, y, 0) @ Matrix.Rotation(math.pi / 2, 4, 'X'), [(.15, -.6), (.16, .6)], [rgb('#7A4B2A')], 7, .04, None, 0, 1.) for x, y in ((-.34, .15), (0, .15), (.34, .15), (-.17, .43), (.17, .43), (0, .7))]; [P.q([G((x + .12 * math.cos(6.283 * k / 7), y + .12 * math.sin(6.283 * k / 7), .612)) for k in range(7)], rgb('#E3B679'), a=.2) for x, y in ((-.34, .15), (0, .15), (.34, .15), (-.17, .43), (.17, .43), (0, .7))]; ell(P, 0, .88, 0, .34, .1, .5, SN, 7, 3, .035); return P, 1
def fanus():   # فانوس على عمود خشب عليه ثلج
    P = Piece(); tube(P, [(0, -.1, 0), (0, 2.7, 0)], .09, WOOD2, 6, .04); tube(P, [(0, 2.5, 0), (.5, 2.6, 0)], .05, WOOD2, 5, .035); turn(P, MG(.5, 2.0, 0), [(.1, 0), (.17, .06), (.17, .36), (.08, .46)], [DARK, rgb('#FFE08A'), DARK], 6, .04, None, 0); ell(P, 0, 2.72, 0, .17, .09, .17, SN, 6, 3, .03); return P, 2.8
def pieces():
    slim(56)
    for k in (0, 1): R.seed(4); bake('jab%d' % k, *jabal(k), 3, True, .8); bake('drift%d' % k, *drift(k), .8, True, .3)
    R.seed(5); bake('arar', *arar(), .6, True, .8); bake('tent', *tent(), 1.1, True, .8); bake('berg', *berg(), .5, True, .6); bake('sled', *sled(), .5, True, .7); bake('crate', *crate(), .4, True, .6); bake('logs', *logs(), .4, True, .7); bake('fanus', *fanus(), .4, True, .6); bake('dallah', *dallah(), .4, True, .8); bake('jalsa', *jalsa(), .5, True, .8)
    R.seed(2); bake('ute', *ute(), .7, True, .85); bake('whl', *whl(), .3, False, .5)
if __name__ == '__main__': run('slide', sheet, pieces)
