# قطع «سباق العقبات»: ممشى خشب فوق نهر الحديقة في الرياض وقت الغروب، وعقباته، وأبراج مبسّطة، ومناطيد. الناتج race.bin تقرؤه sets/race.js
#   python3 khabsa/kits/race.py [مجلد الإخراج]      QUICK=1 للتجربة السريعة
#   مقاسات العقبات من games/race.js كما هي. والأبراج هيئات مبسّطة من خيالنا بلا أسماء ولا شعارات
from duo import *
from nature import palm, tree, sprig, G1, G2, G3, G4
from lift import hull, deck as hull_deck
PNK, SNDW, BLU, BLU2 = rgb('#F4C9A8'), rgb('#F3DDB4'), rgb('#6FA8C4'), rgb('#4C7F9E')
def sheet():
    S = new(); x, y, w, h = cell('leaf', 0, 0, 2.2, 2.2); leafs(S, x, y, x + w, y + h, 420, .3, (G1, G2, G2, G3, G3, G4)); x, y, w, h = cell('wood', 2.3, 0, 3.2, 1.25); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], WOOD2, .003)   # ألواح الممشى بالعرض
    [S.block(x - .02, y + k * .25 + .012, x + w + .02, y + k * .25 + .238, vary((rgb('#F3DDB4'), rgb('#EBCF9F'), rgb('#F0D6A8'))[k % 3], .03), .05, .02) for k in range(5)]; [S.poly([(x + u, y + v), (x + u + l, y + v + .004), (x + u + l * .6, y + v + .014)], rgb('#CFA96C'), .056) for u, v, l in ((R.uniform(0, w - .5), R.uniform(.03, h - .03), R.uniform(.2, .5)) for _ in range(34))]; [S.poly([(x + u, y + k * .25 + v), (x + u + .03, y + k * .25 + v), (x + u + .03, y + k * .25 + v + .03), (x + u, y + k * .25 + v + .03)], WOOD2, .058) for k in range(5) for v in (.05, .17) for u in (.1, w / 2, w - .13)]
    x, y, w, h = cell('stone', 5.6, 0, 2.4, 1.0); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], rgb('#9C7F5E'), .003)
    for r in range(3):
        a = x - .1 - (r % 2) * .3
        while a < x + w: q = R.uniform(.5, .8); S.block(max(x - .02, a), y + r * .333 + .012, min(x + w + .02, a + q - .02), y + (r + 1) * .333 - .012, vary(R.choice((rgb('#E3C596'), rgb('#D6B582'), rgb('#EBD2A8'))), .05), .06, .035, 0, .006); a += q
    x, y, w, h = cell('pave', 5.6, 1.1, 2.4, 1.1); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], rgb('#C9A77A'), .003); [S.block(x + i * .3 + .01 + (j % 2) * .15 - .15, y + j * .22 + .01, x + i * .3 + .28 + (j % 2) * .15 - .15, y + j * .22 + .21, vary((rgb('#E8CFA6'), rgb('#DDBE90'), rgb('#D9A08A'))[(i + j * 2) % 3], .04), .03, .015) for i in range(9) for j in range(5)]
    cell('bark', 0, 2.3, 6, 1); S.poly([(-.2, 2.3), (6.2, 2.3), (6.2, 3.3), (-.2, 3.3)], rgb('#7E5430'), .004)
    for r in range(6):
        for k in range(-1, 21): a = k * .3 + (r % 2) * .15; b = 2.3 + r / 6 - .04; c = vary((rgb('#A87443'), rgb('#C49058'))[(k + r) % 2], .1); S.face([(a + .03, b + .05, .03), (a + .27, b + .05, .03), (a + .15, b + .24, .11)], c); S.face([(a + .03, b + .05, .03), (a + .15, b + .24, .11), (a + .15, b + .27, .01), (a, b + .08, .01)], mix(c, rgb('#7E5430'), .5)); S.face([(a + .27, b + .05, .03), (a + .3, b + .08, .01), (a + .15, b + .27, .01), (a + .15, b + .24, .11)], mix(c, rgb('#7E5430'), .5))
    # واجهات الأبراج وقت الغروب: نوافذ بعضها مضاء. الأولى لياسة، والثانية زجاج بخطوط
    x, y, w, h = cell('win0', 0, 3.4, 3, 3.2); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], (.93, .84, .8), .003); q = random.Random(4)
    for j in range(8):
        for i in range(6): a, b = x + .06 + i * .49, y + .06 + j * .4; lit = q.random() < .42; S.block(a, b, a + .4, b + .29, (.99, .93, .88), .03, .01); S.poly([(a + .05, b + .04), (a + .35, b + .04), (a + .35, b + .25), (a + .05, b + .25)], rgb('#FFE08A') if lit else rgb('#7E86A8'), .034); S.poly([(a + .05, b + .04), (a + .35, b + .04), (a + .35, b + .1), (a + .05, b + .1)], rgb('#FFF3C4') if lit else rgb('#A7AECB'), .036)
        S.block(x - .02, y + j * .4 + .37, x + w + .02, y + j * .4 + .42, (.99, .92, .88), .05, .012)
    x, y, w, h = cell('win1', 3.1, 3.4, 3, 3.2); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], BLU2, .003)
    for j in range(10):
        for i in range(8): a, b = x + i * .375, y + j * .32; k = q.random(); c = mix(mix(rgb('#8FC0D6'), rgb('#FBC79A'), 1 - j / 9), BLU2, k * .35) if k > .12 else rgb('#FFE8A8'); S.block(a + .012, b + .012, a + .363, b + .3, c, .02, .012)
    [S.block(x + i * .75 - .03, y, x + i * .75 + .03, y + h, CHR, .08, .02) for i in range(5)]
    x, y, w, h = cell('kraft', 0, 6.7, 3, 1); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], KRA, .004); [S.poly([(x, y + v), (x + w, y + v + R.uniform(-.01, .01)), (x + w, y + v + .012), (x, y + v + .012)], c, .008) for v, c in ((R.uniform(0, h - .02), R.choice((mix(KRA, KRA2, .35), mix(KRA, KRA3, .5)))) for _ in range(30))]; planks(S, *cell('plk', 3.1, 6.7, 2.4, 1), 5, (WOOD, WOOD3, mix(WOOD, WOOD3, .5))); sadu(S, *cell('sadu2', 5.6, 6.7, 2.3, .5), rgb('#8E2C25'))
    x, y, w, h = cell('chk', 6.2, 3.4, 1.6, .8); [S.poly([(x + i * .2, y + j * .2), (x + i * .2 + .2, y + j * .2), (x + i * .2 + .2, y + j * .2 + .2), (x + i * .2, y + j * .2 + .2)], (CREAM, DARK)[(i + j) % 2], .01) for i in range(8) for j in range(4)]; white(6.6, 4.6); return S
def bx(P, x, y, z, w, h, d, c, ink=.05, u=None, uk=None): soft(P, x, y, z, w, h, d, c, .04, ink)
def deck():   # قطعة ممشى 8×2.5 سطحها عند 0، وحافتاها بلون KEY. تتكرر وتُمد على z
    P = Piece(); P.q([G(v) for v in ((-4, 0, 1.25), (4, 0, 1.25), (4, 0, -1.25), (-4, 0, -1.25))], W1, at_('wood', 0, 0, 1, 1), a=.15); [P.q([G(v) for v in q], rgb('#B98A54'), a=.6) for q in (((-4, -.7, 1.25), (4, -.7, 1.25), (4, 0, 1.25), (-4, 0, 1.25)), ((4, -.7, -1.25), (-4, -.7, -1.25), (-4, 0, -1.25), (4, 0, -1.25)))]
    for s in (-1, 1): P.q([G(v) for v in ((s * 4.02, -.7, s * 1.25), (s * 4.02, -.7, -s * 1.25), (s * 4.02, 0, -s * 1.25), (s * 4.02, 0, s * 1.25))], rgb('#C99A5F'), a=.7); P.hull([G(v) for v in ((s * 4.1, -.78, s * 1.25), (s * 4.1, -.78, -s * 1.25), (s * 4.1, 0, -s * 1.25), (s * 4.1, 0, s * 1.25))])
    for s in (-1, 1):   # رصيف جانبي منحني بشريط فاتح
        pr = [(3.9, 0), (3.9, .17), (3.98, .25), (4.22, .25), (4.3, .17), (4.3, -.12)]; f = lambda l, z: [Vector((s * (x + (l if x > 4.1 else -l)), y + (l if y > .2 else 0), z)) for x, y in pr]; A, B = f(0, 1.25), f(0, -1.25); [P.q([G(v) for v in (A[k], A[k + 1], B[k + 1], B[k])][::s], (KEY, KEY, CREAM, KEY, KEY)[k], a=.3) for k in range(5)]; I, J = f(.06, 1.25), f(.06, -1.25); [P.hull([G(v) for v in (I[k], I[k + 1], J[k + 1], J[k])][::s]) for k in range(5)]
        tube(P, [(s * 3.3, -.7, .0), (s * 3.3, -1.9, .0)], .16, WOOD2, 6, .04, None, None, .6, False)
    return P, 1
def lamp():   # عمود إنارة الممشى: فانوس وأصيص زهور. قاعدته عند −1.35
    P = Piece(); turn(P, MG(0, -1.4, 0), [(.16, 0), (.16, 1.2), (.24, 1.3), (.24, 1.5), (.1, 1.62), (.075, 2.95), (.13, 3.0), (.13, 3.08)], [rgb('#5B5566')], 7, .045) if False else None; q = rgb('#5B5566'); turn(P, MG(0, -1.4, 0), [(.15, 0), (.17, 1.45), (.1, 1.62), (.075, 2.95)], [q, mix(q, W1, .15), q], 7, .045); turn(P, MG(0, 1.55, 0), [(.12, 0), (.26, .1), (.3, .42), (.24, .5)], [q, rgb('#FFE08A'), rgb('#FFF3C4')], 6, .05, None, 0); turn(P, MG(0, 2.03, 0), [(.36, 0), (.2, .18), (.05, .24), (.05, .36), (0, .4)], q, 6, .045, None, 0); ell(P, 0, .02, 0, .3, .12, .3, G3, 6, 3, .035); [ell(P, .22 * math.cos(a), .1, .22 * math.sin(a), .09, .08, .09, (RED, YEL, rgb('#F49AB1'))[k % 3], 5, 3, .025) for k, a in enumerate((.3, 1.6, 2.9, 4.2, 5.4))]; return P, 2.4
def bank():   # ضفة النهر بطول 10: جدار حجر وممشى مبلّط وسياج كورنيش. جهة الماء عند x=0 نحو −x
    P = Piece(); L = 5
    for k in range(3): z0, z1 = -L + k * 10 / 3, -L + (k + 1) * 10 / 3; P.q([G(v) for v in ((-.02, -.85, z0), (-.02, -.85, z1), (-.02, 0, z1), (-.02, 0, z0))], W1, at_('stone', 0, 0, 1, 1), a=.7)
    for k in range(4): z0, z1 = -L + k * 2.5, -L + (k + 1) * 2.5; P.q([G(v) for v in ((.3, .04, z1), (3.0, .04, z1), (3.0, .04, z0), (.3, .04, z0))], W1, at_('pave', 0, 0, 1, 1), a=.5)
    f = lambda l: [(-.1 - l, 0 - l), (.34 + l, 0 - l), (.34 + l, .16 + l), (-.1 - l, .16 + l)]; q = f(0); [P.q([G((x, y, z)) for (x, y), z in ((q[a], -L), (q[b], -L), (q[b], L), (q[a], L))], SNDW, a=.4) for a, b in ((1, 2), (2, 3), (3, 0))]; q = f(.06); [P.hull([G((x, y, z)) for (x, y), z in ((q[a], -L), (q[b], -L), (q[b], L), (q[a], L))]) for a, b in ((1, 2), (2, 3), (3, 0), (0, 1))]
    for k in range(4): z = -L + 1.25 + k * 2.5; soft(P, .12, .14, z, .2, .72, .2, CREAM, .03, .035); ell(P, .12, .94, z, .13, .13, .13, rgb('#D9A566'), 6, 3, .03)
    for y in (.4, .7): q = [(.08, y), (.16, y), (.16, y + .08), (.08, y + .08)]; [P.q([G((x, yy, z)) for (x, yy), z in ((q[a], -L), (q[b], -L), (q[b], L), (q[a], L))], rgb('#8A6A4E'), a=.2) for a, b in ((0, 1), (1, 2), (2, 3), (3, 0))]
    f = [(3.0, 0), (3.16, 0), (3.16, .14), (3.0, .14)]; [P.q([G((x, y, z)) for (x, y), z in ((f[a], -L), (f[b], -L), (f[b], L), (f[a], L))], SNDW, a=.3) for a, b in ((1, 2), (2, 3), (3, 0))]; return P, 1
def bench(): P = Piece(); [soft(P, x, 0, 0, .12, .42, .5, rgb('#5B5566'), .02, .035) for x in (-.7, .7)]; [soft(P, 0, .42, z, 1.8, .08, .16, WOOD3, .02, .03) for z in (-.17, .05, .25)]; [soft(P, 0, y, -.3, 1.8, .16, .07, WOOD3, .02, .03) for y in (.64, .88)]; return P, 1
def bush(): P = Piece(); blob(P, 0, 0, .3, .85, .5, .42, 8, 4, 'leaf', W1, .1, .055, .45); [ell(P, x, y, z, .11, .1, .11, c, 5, 3, .03) for x, y, z, c in ((.3, .68, .2, RED), (-.35, .62, .25, YEL), (.0, .56, .45, rgb('#F49AB1')), (.62, .45, .22, CREAM), (-.62, .42, .2, RED))]; return P, .8
def face4(P, w, d, y0, y1, n, c, uh=1., t=1., tw=0., o=(0, 0)):   # أربع واجهات تلبس نافذة
    f = lambda k, y: [Vector((o[0] + (q * w / 2 * math.cos(a) - g * d / 2 * math.sin(a)) * k, y, o[1] + (q * w / 2 * math.sin(a) + g * d / 2 * math.cos(a)) * k)) for q, g in ((1, -1), (1, 1), (-1, 1), (-1, -1))] if True else 0
    a = 0; A = f(1, y0); a = tw; B = f(t, y1)
    for k in range(4): m = (k + 1) % 4; L = (d, w)[k % 2]; P.q([G(v) for v in (A[m], A[k], B[k], B[m])], c, at_(n, 0, 0, min(1, L / 5.5), min(1, (y1 - y0) / 8) * uh), a=.6)
    return A, B
def roof(P, B, c, h=.25, l=.12):
    m = sum(B, Vector()) / 4; f = lambda k, y: [Vector((m.x + (v.x - m.x) * k, v.y + y, m.z + (v.z - m.z) * k)) for v in B]; w = max((B[0] - B[1]).length, .1); S = Sh(); rings_(S, [f(1 + l / w, 0), f(1 + l / w, h)], c); S.out(P)
def inkbox(P, w, d, y0, y1, l=.1, t=1., tw=0.):
    S = Sh(); f = lambda k, y, a: [Vector(((q * (w / 2 * k + l) * math.cos(a) - g * (d / 2 * k + l) * math.sin(a)), y, (q * (w / 2 * k + l) * math.sin(a) + g * (d / 2 * k + l) * math.cos(a)))) for q, g in ((1, -1), (1, 1), (-1, 1), (-1, -1))]; rings_(S, [f(1, y0, 0), f(t, y1 + l, tw)], W1); S.out(P, True)
def tw(k):   # أبراج الجانبين: قاعدتها الأرض، والارتفاع يُمد في اللعبة
    P = Piece()
    if k == 0:   # عمارة لياسة بشرفات ومثلثات نجدية على رأسها
        A, B = face4(P, 5, 5.6, 0, 8, 'win0', W1); roof(P, B, SNDW, .3, .3); inkbox(P, 5, 5.6, 0, 8.2); [soft(P, q * (2.5 - .3) if g is None else 0, 0, g if g is not None else 0, .1, .1, .1, W1, .01, 0) for q, g in ()]
        for s in (-1, 1): [soft(P, s * 2.62, 1.2 + j * 1.6, z, .36, .3, 1.5, CREAM, .03, .04) for j in range(4) for z in (-1.4, 1.4)]
        [prism(P, [(x - .32, 8.25), (x + .32, 8.25), (x, 8.85)], s * 2.8 - .12, s * 2.8 + .12, SNDW, 0, .04, axis='z') for s in (-1, 1) for x in (-2, -1.2, -.4, .4, 1.2, 2)]; soft(P, 1.0, 8.2, -.6, 1.1, .8, 1.1, CREAM, .05, .05)
    elif k == 1:   # برج زجاج يلتف ويضيق
        n = 5; [face4(P, 4.4 * (1 - .05 * i), 4.4 * (1 - .05 * i), i * 2, i * 2 + 2, 'win1', W1, .8, (1 - .05 * (i + 1)) / (1 - .05 * i)) for i in range(n)]; inkbox(P, 4.4, 4.4, 0, 10, .1, .75); q = [Vector((x * 1.65, 10, z * 1.65)) for x, z in ((1, -1), (1, 1), (-1, 1), (-1, -1))]; roof(P, q, CHR, .3, .2); soft(P, 0, 10.2, 0, 1.6, .7, 1.6, BLU2, .1, .05); tube(P, [(0, 10.8, 0), (0, 13, 0)], .07, CHR, 5, .045, None, .03); [soft(P, x, 0, z, .24, 10.1, .24, CHR, .03, .03, None) for x, z in ()]; soft(P, 0, 0, 0, 5.2, .9, 5.2, SNDW, .1, .06)
    else:   # برج مدرّج بحدائق على رفوفه
        w = 5.4
        for i, (a, b) in enumerate(((0, 4), (4, 7), (7, 9.4))):
            q = w - i * 1.2; A, B = face4(P, q, q, a, b, 'win0', PNK if i % 2 else W1); inkbox(P, q, q, a, b + .1, .1); roof(P, B, CREAM, .22, .2); i < 2 and [blob(P, x, -z, b + .4, .5, .4, .32, 6, 3, 'leaf', W1, .1, .05) for x, z in ((q / 2 - .35, q / 2 - .35), (-q / 2 + .35, q / 2 - .35), (q / 2 - .35, -q / 2 + .35), (-q / 2 + .35, -q / 2 + .35))]
        tube(P, [(.4, 9.5, 0), (.4, 11, 0)], .06, CHR, 5, .04)
    return P, 9
def ufuq():   # أفق المدينة البعيد: أبراج متلاصقة، منها برج بفتحة في رأسه وبرج هرمي بكرة
    P = Piece(); q = random.Random(6)
    def tower(x, z, w, d, h, n, c, t=1., tw_=0.): A, B = face4(P, w, d, 0, h, n, c, 1, t, tw_, (x, z)); roof(P, B, CHR if n == 'win1' else SNDW, .2, .1); S = Sh(); f = lambda k, y: [Vector((x + a * (w / 2 * k + .11), y, z + b * (d / 2 * k + .11))) for a, b in ((1, -1), (1, 1), (-1, 1), (-1, -1))]; rings_(S, [f(1, 0), f(t, h + .28)], W1); S.out(P, True)
    prism(P, [(-1.15, 0), (-1.3, 4), (-1.2, 7.4), (-.9, 9.8), (-.58, 9.8), (-.66, 8.6), (0, 7.5), (.66, 8.6), (.58, 9.8), (.9, 9.8), (1.2, 7.4), (1.3, 4), (1.15, 0)], -.5, .5, rgb('#8DBFD3'), .06, .11, side=rgb('#9CCADB'), axis='z'); soft(P, 0, 9.55, 0, 1.6, .2, .7, CHR, .05, .06); [P.q([G(v) for v in ((-1.1, y, .515), (1.1, y, .515), (1.1, y + .12, .515), (-1.1, y + .12, .515))], CHR, a=.1) for y in (1, 2.2, 3.4, 4.6, 5.8)]
    S = Sh(); f = lambda r, y: [Vector((5 + r * a, y, -.6 + r * b)) for a, b in ((1, -1), (1, 1), (-1, 1), (-1, -1))]; rings_(S, [f(1.15, 0), f(.5, 5), f(.06, 8.2)], BLU, None, 0, .5); S.out(P); S = Sh(); rings_(S, [f(1.27, 0), f(.62, 5), f(.16, 8.3)], W1); S.out(P, True); ell(P, 5, 6.1, -.6, .42, .42, .42, rgb('#F2C94C'), 8, 5, .07); [prism(P, [(5 - 1.0 + y * .13, y), (5 + 1.0 - y * .13, y), (5 + 1.0 - y * .13, y + .13), (5 - 1.0 + y * .13, y + .13)], .62 - y * .13 - .02 if False else -.6 + 1.16 - y * .13, -.6 + 1.2 - y * .13, CHR, 0, 0, axis='z') for y in (1.2, 2.6, 4)]
    for x, w, h, n, c, t in ((-3.4, 1.9, 6.2, 'win1', W1, .85), (-5.6, 1.7, 4.4, 'win0', PNK, 1), (2.7, 1.5, 4.6, 'win0', W1, 1), (7.6, 1.8, 5.6, 'win1', W1, .7), (-1.9, 1.3, 3.4, 'win0', W1, 1), (9.7, 1.9, 4.0, 'win0', PNK, 1), (-7.9, 1.9, 5.2, 'win1', W1, .9), (12, 1.6, 5.0, 'win1', W1, .8), (-10, 1.8, 3.6, 'win0', W1, 1), (-12.2, 1.6, 4.6, 'win1', PNK, .8), (14.2, 1.9, 3.2, 'win0', W1, 1)): tower(x, -1.2 - q.random() * 1.6, w, w * .9, h, n, c, t)
    return P, 10
def mintad():   # منطاد بلون KEY وأبيض، وسلته كرتونة
    P = Piece(); n = 12; pr = [(.34, 0), (.95, .75), (1.5, 1.7), (1.62, 2.5), (1.35, 3.35), (.75, 3.95), (0, 4.15)]; Rg = lambda r, y, l=0.: [Vector(((r + l) * math.cos(6.28319 * k / n), y, (r + l) * math.sin(6.28319 * k / n))) for k in range(n)]; A = [Rg(*p) for p in pr]
    [P.q([G(v) for v in (a[(k + 1) % n], a[k], b[k], b[(k + 1) % n])], (KEY, CREAM, KEY, YEL)[k % 4], None, 1, .5) for a, b in zip(A, A[1:]) for k in range(n)]; B = [Rg(r, y + (.1 if r < .1 else 0), .1 if r else 0) for r, y in pr]; [P.hull([G(v) for v in (a[(k + 1) % n], a[k], b[k], b[(k + 1) % n])]) for a, b in zip(B, B[1:]) for k in range(n)]
    [tube(P, [(x * .28, -.75, z * .28), (x * .3, .05, z * .3)], .025, DARK, 4, 0) for x in (-1, 1) for z in (-1, 1)]; soft(P, 0, -1.35, 0, .72, .6, .72, [KRA2, KRA, KRA3], .06, .06); return P, 4.2
def qarib():   # قارب نزهة صغير بمظلة، بلون KEY
    P = Piece(); D = hull(P, 3.0, 1.3, .62, .3, KEY, KEY2, 7, .06, 'white', .8); [tube(P, [(a[0], a[2] + .02, s * a[1]) for a in D], .05, CREAM, 4, .03) for s in (-1, 1)]; hull_deck(P, D, .3, W1, 'plk'); [soft(P, x, .3, 0, .3, .16, .9, WOOD3, .03, .03) for x in (-.7, .2)]; [tube(P, [(x, .4, z), (x, 1.55, z)], .035, CREAM, 5, .025) for x in (-.95, .5) for z in (-.42, .42)]; prism(P, [(-1.15, 1.5), (.7, 1.5), (.5, 1.74), (-.95, 1.74)], -.62, .62, CREAM, .03, .045, axis='z'); return P, 1.8
# ---------------------------------------------------------------- العقبات، بالمقاسات نفسها
def hgate():   # إطار المطرقة: عمودان عند ±4.55 وعارضة عند 6
    P = Piece()
    for s in (-1, 1): x = s * 4.55; soft(P, x, -.1, 0, .46, 6.3, .46, WOOD3, .06, .06); soft(P, x, -.05, 0, .8, .5, .8, RED, .08, .055); [soft(P, x, y, 0, .54, .2, .54, CREAM, .03, .03) for y in (2.2, 4.3)]; tube(P, [(x, 4.7, 0), (x - s * 1.1, 5.85, 0)], .12, WOOD, 6, .045)
    soft(P, 0, 5.74, 0, 9.9, .54, .6, WOOD3, .07, .06); soft(P, 0, 5.62, 0, 1.6, .78, .74, RED, .1, .05); [soft(P, x, 5.72, 0, .22, .58, .64, CREAM, .03, .02) for x in (-3.2, -1.7, 1.7, 3.2)]; return P, 6.3
def hammer():   # المطرقة: رأس برميل خشب بأطواق، والوجه ترسمه اللعبة (جماد)
    P = Piece(); soft(P, 0, -3.8, 0, .36, 3.7, .36, WOOD, .05, .05); M = MG(0, -4.2, 0) @ Matrix.Rotation(-math.pi / 2, 4, 'Z'); turn(P, M, [(.8, -1.05), (.85, -.7), (.87, 0), (.85, .7), (.8, 1.05)], KRA, 14, 0, lambda i, k: at_('kraft', k / 14 * .9, 0, (k + 1) / 14 * .9, 1)); [turn(P, M, [(.9, a), (.95, a + .06), (.95, b - .06), (.9, b)], RED, 14, 0, None, 0) for a, b in ((-1.27, -.72), (.72, 1.27))]
    for s in (-1, 1): N = M @ Matrix.Translation((0, s * 1.28, 0)); f = lambda r, y: [Vector((r * math.cos(6.283 * k / 14), s * y, r * math.sin(6.283 * k / 14))) for k in range(14)]; S = Sh(N); rings_(S, [f(.9, -.02), f(.7, .04), f(.35, .05)], [RED, CREAM], cc=(RED, RED)); S.out(P)
    S = Sh(M); f = lambda r, y: [Vector((r * math.cos(6.283 * k / 14), y, r * math.sin(6.283 * k / 14))) for k in range(14)]; rings_(S, [f(.94, -1.4), f(1.03, -1.3), f(1.03, 1.3), f(.94, 1.4)], W1); S.out(P, True); return P, 1
def spinbar():   # الذراع الدوّارة: 8 قطع مخططة ومحور أصفر
    P = Piece(); turn(P, MG(), [(.52, 0), (.42, .3), (.42, 1.45), (.3, 1.6)], [YEL, YEL, mix(YEL, W1, .3)], 10, .055); ell(P, 0, 1.72, 0, .36, .34, .36, RED, 8, 5, .055)
    for i in range(8): x = -3.3 + i * .943; soft(P, x, .29, 0, .95, .42, .42, CREAM if i % 2 else RED, .08, 0)
    [soft(P, s * 3.82, .24, 0, .14, .52, .52, DARK, .05, .03) for s in (-1, 1)]; S = Sh(); f = lambda x: [Vector((x, .5 + a * .285, b * .285)) for a, b in ((1, .6), (.6, 1), (-.6, 1), (-1, .6), (-1, -.6), (-.6, -1), (.6, -1), (1, -.6))]; rings_(S, [f(-3.86), f(3.86)], W1); S.out(P, True); return P, 2
def spinbase(): P = Piece(); turn(P, MG(), [(.95, 0), (.9, .16), (.7, .3)], [MET2, MET], 14, .05, None, 0); [ell(P, .8 * math.cos(a), .2, .8 * math.sin(a), .06, .05, .06, YEL, 5, 2, 0) for a in (6.283 * k / 8 for k in range(8))]; return P, .3
def raft():   # عوّامة تتحرك: 1×1 تُمد على العرض والطول. سطحها عند 0
    P = Piece(); P.q([G(v) for v in ((-.5, 0, .5), (.5, 0, .5), (.5, 0, -.5), (-.5, 0, -.5))], W1, at_('plk', 0, 0, 1, 1), a=.2); S = Sh(); f = lambda l, y: [Vector((q * (.5 + l), y, k * (.5 + l))) for q, k in ((1, -1), (1, 1), (-1, 1), (-1, -1))]; rings_(S, [f(0, -.34), f(0, -.002)], WOOD2); S.out(P); S = Sh(); rings_(S, [f(.022, -.42), f(.022, 0)], W1); S.out(P, True); [soft(P, s * .455, 0, 0, .07, .07, 1.0, YEL, .01, .012) for s in (-1, 1)]; return P, 1
def barrel():   # برميل يتدحرج: محوره x ونصف قطره .62
    P = Piece(); M = Matrix.Rotation(-math.pi / 2, 4, 'Z'); turn(P, M, [(.5, -.9), (.58, -.55), (.62, 0), (.58, .55), (.5, .9)], W1, 12, .06, lambda i, k: at_('plk', k / 12 * .9, 0, (k + 1) / 12 * .9, .5), 1, .4); [turn(P, M, [(r, a), (r + .02, a + .06), (r, a + .12)], MET2, 12, 0, None, 0) for r, a in ((.57, -.7), (.62, -.32), (.62, .2), (.57, .58))]
    for s in (-1, 1): N = M @ Matrix.Translation((0, s * .905, 0)); P.q([G(N @ Vector((.42 * math.cos(6.283 * k / 10), 0, .42 * math.sin(6.283 * k / 10)))) for k in range(10)][::1 if s < 0 else -1], WOOD, a=.3); soft(P, 0, -.015, 0, .5, .03, .12, YEL, .01, 0, N)
    return P, 1
def bgate():   # بيت البراميل: ثلاث فتحات
    P = Piece(); [soft(P, s * 4.3, -.05, 0, .66, 4.5, 1.6, KRA, .08, .06) for s in (-1, 1)]; [soft(P, s * 4.3, 1.2 + k * 1.5, 0, .7, .24, 1.64, RED, .03, .02) for s in (-1, 1) for k in (0, 1)]; soft(P, 0, 3.95, 0, 9.3, 1.55, 1.8, KRA3, .12, .06); [turn(P, MG(x, 4.68, .86) @ Matrix.Rotation(math.pi / 2, 4, 'X'), [(.84, 0), (.84, .1), (.7, .12), (.7, .06)], [YEL, YEL, DARK, rgb('#3A2418')], 14, .05, None, 0) for x in (-2.4, 0, 2.4)]
    prism(P, [(-5.0, 5.46), (5.0, 5.46), (4.4, 6.1), (-4.4, 6.1)], -1.05, 1.05, RED, .05, .06, axis='z'); [soft(P, x, 5.44, 0, .4, .07, 2.14, CREAM, .02, 0) for x in ()]; return P, 6
def crw():   # كرتون الجدار 1.72×1.2×.8
    P = Piece(); kart(P, 1.72, 1.2, .8, TAPE, .055, 0, .07); return P, 1.2
def lintel(): P = Piece(); soft(P, 0, 0, 0, 8.6, .34, 1.0, RED, .08, .06); [soft(P, x, -.01, 0, .3, .36, 1.03, CREAM, .03, 0) for x in (-3, -1, 1, 3)]; return P, .4
def crt(): P = Piece(); kart(P, 1, 1, 1, RED, .05, 0, .05); return P, 1
def fin():   # بوابة النهاية: أعمدة كراتين ولوحة صفراء وشريط مربعات. اللوحة المكتوبة من اللعبة عند 5.6
    P = Piece()
    for s in (-1, 1): x = s * 4.55; [(P.f.extend(Q.f), P.ink.extend(Q.ink)) for y, w, h, c, a in ((0, 1.75, 1.7, YEL, .05), (1.72, 1.55, 1.6, RED, -.08), (3.34, 1.35, 1.5, YEL, .06)) for Q in (kshift(w, h, c, x, y, a),)]; turn(P, MG(x, 6.35, 0), [(.3, 0), (.34, .14), (.08, .3), (.06, .9)], [RED, YEL, WOOD], 8, .05, None, 0)
    soft(P, 0, 4.86, 0, 10.7, 1.5, 1.2, YEL, .12, .07, None, None, .12); [P.q([G(v) for v in ((-5.3, y, .612), (5.3, y, .612), (5.3, y + .2, .612), (-5.3, y + .2, .612))], W1, at_('chk', 0, 0, 1, .5), a=.1) for y in (4.92, 6.1)]; [soft(P, x, 6.3, 0, .5, .3, .5, RED if k % 2 else CREAM, .08, .045) for k, x in enumerate((-3.2, -1.6, 0, 1.6, 3.2))]; return P, 7
def kshift(w, h, c, x, y, a):
    Q = Piece(); kart(Q, w, h, w, c, .06, 0, .08); M = Matrix.Translation(G((x, y, 0))) @ Matrix.Rotation(a, 4, 'Z'); Q.f = [([M @ v for v in p], cc, u, s, b) for p, cc, u, s, b in Q.f]; Q.ink = [[M @ v for v in p] for p in Q.ink]; return Q
def pieces():
    slim(58); R.seed(2); bake('deck', *deck(), .5, False, .5); bake('lamp', *lamp(), .4, False, .6); bake('bank', *bank(), .6, False, .7); bake('bench', *bench(), .4, True, .7); R.seed(4); bake('bush', *bush(), .4, True, .8)
    for k in range(3): R.seed(5); bake('tw%d' % k, *tw(k), 1.6, True, .8)
    bake('ufuq', *ufuq(), 1.8, True, .6); bake('mintad', *mintad(), .6, False, .5); bake('qarib', *qarib(), .5, False, .7); bake('hgate', *hgate(), .5, True, .6); bake('ham', *hammer(), .4, False, .5); bake('bar', *spinbar(), .4, True, .6); bake('base', *spinbase(), .3, True, .6); bake('raft', *raft(), .3, False, .3); bake('brl', *barrel(), .4, False, .5); bake('bgate', *bgate(), .6, True, .6); bake('crw', *crw(), .5, False, .5); bake('lin', *lintel(), .4, False, .4); bake('crt', *crt(), .4, False, .5); bake('fin', *fin(), .6, True, .6)
    R.seed(3); bake('palm', *palm(0, 4.4), 1.2, True, .8); R.seed(9); bake('tree', *tree(), 1.0, True, .8)
if __name__ == '__main__': run('race', sheet, pieces)
