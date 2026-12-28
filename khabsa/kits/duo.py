# قطع البر للألعاب السريعة «دوس وأنا ألف» و«دبّوس وبالونة»: وانيت ودبّاب بلا شعار، وجبال وكثبان، وطلح وعرفج، وبيت شعر وجلسة بر. الناتج duo.bin تقرؤه sets/set.js
#   python3 khabsa/kits/duo.py [مجلد الإخراج]      QUICK=1 للتجربة السريعة
#   وفيه أدوات الأشكال المستديرة (soft وprism وturn وtube) التي تستعملها حزم train وlift وgolf وslide
#   الأشكال هنا بمحاور اللعبة (y للأعلى، والواجهة نحو +z). واللون KEY يبدّله المشهد بلون اللاعب (dye في set.js)
from forge import *
from nature import blob, leafs
KEY, KEY2 = (1, 0, 0), (0, 1, 0)   # لون صاحب القطعة، ودرجته الأغمق
RUB, RUB2, MET, MET2, CHR = rgb('#3A3230'), rgb('#554A48'), rgb('#8B8F98'), rgb('#5E626C'), rgb('#E6E9EC')
OLV, OLV2, OLV3 = rgb('#6E8A3C'), rgb('#93A94E'), rgb('#B7C46A')
# ---------------------------------------------------------------- أدوات الأشكال، بمحاور اللعبة
def G(p): return Vector((p[0], -p[2], p[1]))
def MG(x=0, y=0, z=0, ry=0, rx=0, rz=0, s=1): return Matrix.Translation((x, y, z)) @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Scale(s, 4)
class Sh:   # شكل مغلق يصحح اتجاه أوجهه بنفسه
    def __init__(s, M=None): s.f, s.M = [], M or Matrix()
    def add(s, p, c=W1, u=None, sm=0, a=1.): s.f.append(([Vector(k) for k in p], c, u, sm, a))
    def out(s, P, ink=False):
        v = sum(p[0].dot(p[i].cross(p[i + 1])) for p, *_ in s.f for i in range(1, len(p) - 1)); r = -1 if v < 0 else 1
        for p, c, u, sm, a in s.f: q = [G(s.M @ k) for k in p][::r]; P.hull(q) if ink else P.q(q, c, u[::r] if u else None, sm, a)
def rings_(S, A, c, u=None, sm=0, a=1., cap=(1, 1), cc=None):
    for i, (p, q) in enumerate(zip(A, A[1:])):
        n = len(p)
        for k in range(n): m = (k + 1) % n; S.add([p[k], p[m], q[m], q[k]], c[i] if isinstance(c, list) else c, u(i, k) if u else None, sm, a)
    e = cc or ((c[0], c[-1]) if isinstance(c, list) else (c, c)); cap[0] and S.add(A[0][::-1], e[0], None, 0, a); cap[1] and S.add(A[-1], e[1], None, 0, a)
def soft(P, x, y, z, w, h, d, c, r=.1, ink=.055, M=None, top=None, a=1., u=None, tap=1.):   # صندوق بحواف مشطوفة. x وz مركزه، وy قاعدته
    r = min(r, w * .42, h * .42, d * .42); M = (M or Matrix()) @ Matrix.Translation((x, y, z))
    if r <= .042 and not u:   # صغيرة: أربع زوايا بلا شطف
        f = lambda l, yy: [Vector((q * (w / 2 + l), yy, k * (d / 2 + l))) for q, k in ((1, -1), (1, 1), (-1, 1), (-1, -1))]; S = Sh(M); c1 = c[0] if isinstance(c, list) else c; rings_(S, [f(0, 0), f(0, h)], c1, None, 0, a, cc=(c1, top or c1)); S.out(P)
        if ink: S = Sh(M); rings_(S, [f(ink, -ink), f(ink, h + ink)], W1); S.out(P, True)
        return
    def ring(i, yy, l=0., t=1.): W, D = w / 2 * t - i + l, d / 2 * t - i + l; k = r * .75; return [Vector(p) for p in ((W, yy, -D + k), (W, yy, D - k), (W - k, yy, D), (-W + k, yy, D), (-W, yy, D - k), (-W, yy, -D + k), (-W + k, yy, -D), (W - k, yy, -D))]
    S = Sh(M); rings_(S, [ring(r * .8, 0), ring(0, r), ring(0, h - r, 0, tap), ring(r * .8, h, 0, tap)], c, u, 0, a, cc=(c if not isinstance(c, list) else c[0], top or (c if not isinstance(c, list) else c[-1]))); S.out(P)
    if ink: S = Sh(M); rings_(S, [ring(0, -ink, ink), ring(0, h + ink, ink, tap)], W1); S.out(P, True)
def offs(p, l):   # إزاحة مضلع للخارج
    n = len(p); ar = sum(p[i][0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * p[i][1] for i in range(n)); g = 1 if ar > 0 else -1; o = []
    for i in range(n):
        a, b, c = Vector(p[i - 1]), Vector(p[i]), Vector(p[(i + 1) % n]); u, v = (b - a).normalized(), (c - b).normalized(); m = Vector((u.y + v.y, -u.x - v.x)) * g; L = m.length; m = m / L if L > 1e-6 else Vector((u.y, -u.x)) * g; q = max(.45, L / 2); b = b + m * l / q; o.append((b.x, b.y))
    return o
def prism(P, p, x0, x1, c, b=.05, ink=.055, M=None, side=None, u=None, a=1., axis='x'):   # مقطع جانبي [(z, y)] يمتد على x، أو [(x, y)] يمتد على z
    X = (lambda q, t: Vector((t, q[1], q[0]))) if axis == 'x' else (lambda q, t: Vector((q[0], q[1], t))); i = offs(p, -b) if b else p
    S = Sh(M); A = [[X(q, t) for q in k] for k, t in ((i, x0), (p, x0 + b), (p, x1 - b), (i, x1))] if b else [[X(q, t) for q in p] for t in (x0, x1)]; rings_(S, A, c, u, 0, a, cc=(side or (c if not isinstance(c, list) else c[0]),) * 2); S.out(P)
    if ink: S = Sh(M); o = offs(p, ink); rings_(S, [[X(q, t) for q in o] for t in (x0 - ink, x1 + ink)], W1); S.out(P, True)
def turn(P, M, pr, c, n=12, ink=.05, u=None, sm=1, a=1., il=None):   # جسم دوّار حول y: pr = [(نصف القطر، الارتفاع)]
    R_ = lambda r, y: [Vector((max(r, 0) * math.cos(6.28319 * k / n), y, max(r, 0) * math.sin(6.28319 * k / n))) for k in range(n)]; S = Sh(M); rings_(S, [R_(*q) for q in pr], c, u, sm, a, (pr[0][0] > .001, pr[-1][0] > .001)); S.out(P)
    if ink:
        o = il or pr; d = offs(o + [(-.5, o[-1][1]), (-.5, o[0][1])], ink)[:len(o)]; S = Sh(M); rings_(S, [R_(max(q, 0), y) for q, y in d], W1); S.out(P, True)
def tube(P, p, r, c, n=6, ink=.04, M=None, r2=None, a=1., cap=True):   # أنبوب يمر بالنقاط
    p = [Vector(q) for q in p]; m = len(p); up = Vector((.13, .97, .21)); A, B = [], []
    for i, q in enumerate(p):
        d = ((p[i + 1] - q).normalized() if i < m - 1 else Vector()) + ((q - p[i - 1]).normalized() if i else Vector()); d.normalize(); u = d.cross(up).normalized(); v = d.cross(u); k = r + ((r2 if r2 is not None else r) - r) * i / (m - 1); f = lambda k, o=0.: [q + d * o + (u * math.cos(6.28319 * j / n) + v * math.sin(6.28319 * j / n)) * k for j in range(n)]; A.append(f(k)); B.append(f(k + ink, -ink if i == 0 else ink if i == m - 1 else 0))
    S = Sh(M); rings_(S, A, c, None, 1, a, (cap, cap)); S.out(P)
    if ink: S = Sh(M); rings_(S, B, W1); S.out(P, True)
def at_(n, a, b, c, d): x, y, w, h = CELL[n]; e = .015; f = lambda p, q: ((x + e + (w - 2 * e) * p) / 8, (y + h - e - (h - 2 * e) * q) / 8); return [f(a, b), f(c, b), f(c, d), f(a, d)]   # خانة اللوحة: من يسار أسفل، والارتفاع q من الأسفل
def panel(P, n, x, y, z, w, h, M=None, t=0, c=W1, a=1., uv_=(0, 0, 1, 1)):   # لوح مسطّح وجهه نحو +z يلبس خانة. y قاعدته
    M = M or Matrix(); q = [G(M @ Vector(k)) for k in ((x - w / 2, y, z), (x + w / 2, y, z), (x + w / 2, y + h, z), (x - w / 2, y + h, z))]; P.q(q, c, at_(n, *uv_), a=a)
RX = lambda s=1: Matrix.Rotation(s * math.pi / 2, 4, 'Y')
def wheel(P, x, y, z, r, w, hub, n=16, side=0, spk=5, tr='tread', ink=.05):   # كفر محوره x. side جهة الخارج (0 الجهتان)
    M = MG(x, y, z) @ Matrix.Rotation(-math.pi / 2, 4, 'Z'); q = w / 2; T0 = [(r * .56, -q), (r * .88, -q), (r, -q + .07), (r, q - .07), (r * .88, q), (r * .56, q)]
    turn(P, M, T0, [RUB2, RUB, W1, RUB, RUB2], n, ink, (lambda i, k: at_(tr, k / n * .96, 0, (k + 1) / n * .96, 1) if i == 2 else None), 0, .5, [(r * .9, -q), (r, -q + .05), (r, q - .05), (r * .9, q)])
    for s in ((-1, 1) if not side else (side,)):
        N = M @ Matrix.Translation((0, s * q, 0)) @ (Matrix() if s > 0 else Matrix.Rotation(math.pi, 4, 'X')); S = Sh(N); f = lambda q2, h: [Vector((q2 * math.cos(6.28319 * k / 10), h, q2 * math.sin(6.28319 * k / 10))) for k in range(10)]; A = [f(r * .58, -.01), f(r * .52, .025), f(r * .3, .0), f(r * .2, .05)]; rings_(S, A, [hub, mix(hub, RUB, .12), hub], None, 0, .4, (1, 1)); S.out(P)
        for k in range(spk): b = 6.28319 * k / spk; o = N @ Vector((r * .4 * math.cos(b), .022, r * .4 * math.sin(b))); e = r * .085; nn = (N.to_3x3() @ Vector((0, 1, 0))); u_ = nn.orthogonal().normalized(); v_ = nn.cross(u_); P.q([G(o + (u_ * math.cos(1.2566 * j) + v_ * math.sin(1.2566 * j)) * e) for j in range(5)], RUB, a=.1)
def ell(P, x, y, z, rx, ry, rz, c, n=9, m=5, ink=.055, jit=0.): blob(P, x, -z, y, rx, rz, ry, n, m, 'white', c, jit, ink, .3)   # بيضاوي بمحاور اللعبة
# ---------------------------------------------------------------- اللوحة
def strata(S, x, y, w, h, n=9, bg=(.62, .55, .57)):   # طبقات صخر أفقية متموّجة بشقوق قليلة. فاتحة يصبغها لون القطعة
    S.poly([(x - .1, y - .02), (x + w + .1, y - .02), (x + w + .1, y + h + .02), (x - .1, y + h + .02)], bg, .003); q = [R.uniform(.45, 1.6) for _ in range(n)]; k = h / sum(q); m = int(w / .4); X = [x - .05 + (w + .1) * i / m for i in range(m + 1)]; wob = lambda a: [min(y + h, max(y, a + R.uniform(-.022, .022))) for _ in X]; lo = wob(y); a = y
    for i, v in enumerate(q):
        a += v * k; hi = wob(a); t = R.uniform(.04, .15); c = mix(W1, (.76, .67, .69), R.random() * .85); e = min(.035, v * k * .3)
        for j in range(m): p, r = X[j], X[j + 1]; d = vary(c, .02); S.face([(p, lo[j] + e, t), (r, lo[j + 1] + e, t), (r, hi[j + 1] - e, t), (p, hi[j] - e, t)], d); S.face([(p, lo[j] + .004, 0), (r, lo[j + 1] + .004, 0), (r, lo[j + 1] + e, t), (p, lo[j] + e, t)], d); S.face([(p, hi[j] - e, t), (r, hi[j + 1] - e, t), (r, hi[j + 1] - .004, 0), (p, hi[j] - .004, 0)], d)
        lo = hi
    for _ in range(int(w * 1.7)):   # شقوق قصيرة
        u, v = R.uniform(x, x + w), R.uniform(y + .1, y + h - .35); g = .018
        for _ in range(3): u2, v2 = u + R.uniform(-.05, .05), v + R.uniform(.06, .14); S.poly([(u - g, v), (u + g, v), (u2 + g * .7, v2), (u2 - g * .7, v2)], (.5, .42, .45), .19); u, v, g = u2, v2, g * .8
def sadu(S, x, y, w, h, bg):
    k = h / .9; S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], bg, .01); [S.poly([(x, y + a * k), (x + w, y + a * k), (x + w, y + b * k), (x, y + b * k)], c, .015) for a, b, c in ((0, .12, bg), (.12, .2, CREAM), (.2, .7, RED), (.7, .78, CREAM), (.78, .9, bg))]; n = round(w / (.3 * k)); g = w / n
    for i in range(n): a = x + g * (i + .5); m = y + .45 * k; [S.poly([(a - q, m), (a, m - v), (a + q, m), (a, m + v)], c, z) for q, v, c, z in ((g * .43, .21 * k, (DARK, CREAM)[i % 2], .02), (g * .2, .1 * k, (YEL, RED)[i % 2], .025))]
def planks(S, x, y, w, h, n, pal, gap=.02): q = h / n; [S.block(x - .02, y + i * q + gap / 2, x + w + .02, y + (i + 1) * q - gap / 2, vary(R.choice(pal), .06), .05, .018, 0, .004) for i in range(n)]; [S.poly([(x + u, y + v), (x + u + l, y + v), (x + u + l * .5, y + v + .012)], mix(WOOD2, DARK, .3), .056) for u, v, l in ((R.uniform(0, w - .3), R.uniform(.02, h - .03), R.uniform(.1, .3)) for _ in range(int(w * h * 9)))]
def ripple(S, x, y, w, h):   # موج رمل فاتح
    S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], (.97, .95, .93), .005); n = int(h / .11)
    for i in range(n):
        v = y + (i + .5) * h / n; f = R.random() * 6; m = 22; a = lambda t: v + .025 * math.sin(t * 5 + f) + .02 * math.sin(t * 11 + f * 2); X = [x + w * j / m for j in range(m + 1)]
        for j in range(m): R.random() < .86 and (S.poly([(X[j], a(X[j]) - .012), (X[j + 1], a(X[j + 1]) - .012), (X[j + 1], a(X[j + 1]) + .02), (X[j], a(X[j]) + .02)], (.84, .78, .76), .008), S.poly([(X[j], a(X[j]) - .04), (X[j + 1], a(X[j + 1]) - .04), (X[j + 1], a(X[j + 1]) - .012), (X[j], a(X[j]) - .012)], W1, .009))
def tread(S, x, y, w, h, n=30): S.poly([(x - .02, y - .01), (x + w + .02, y - .01), (x + w + .02, y + h + .01), (x - .02, y + h + .01)], mix(RUB, DARK, .5), .004); g = w / n; [S.block(x + i * g + g * .12 + s * g * .25, y + a * h, x + (i + 1) * g - g * .12 + s * g * .25, y + b * h, vary(RUB2, .08), .06, .012, 0, .003) for i in range(n) for a, b, s in ((.04, .34, 0), (.38, .62, 1), (.66, .96, 0))]
def glass(S, x, y, w, h, c=rgb('#A9DCEF'), n=2): S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], c, .01); S.poly([(x, y + h * .62), (x + w, y + h * .62), (x + w, y + h), (x, y + h)], mix(c, rgb('#5FA9C9'), .55), .012); [S.poly([(x + w * (a + .12), y), (x + w * (a + .12 + b), y), (x + w * (a + b - .1), y + h), (x + w * (a - .1), y + h)], mix(c, W1, .7), .015) for a, b in ((.12, .16), (.38, .06))[:n]]
def white(x, y): S = _S[0]; x, y, w, h = cell('white', x, y, .4, .4); S.poly([(x - .2, y - .2), (x + w + .2, y - .2), (x + w + .2, y + h + .2), (x - .2, y + h + .2)], W1, .2)
_S = [None]
def new(c=(.8, .75, .7)): S = Sheet(); S.poly([(-1, -1), (9, -1), (9, 9), (-1, 9)], c, 0); _S[0] = S; return S
def sheet():
    S = new(); strata(S, *cell('rock', 0, 0, 8, 1.7), 10); ripple(S, *cell('sand', 0, 1.8, 3, 1.3)); x, y, w, h = cell('leaf', 3.1, 1.8, 2.6, 1.3); leafs(S, x, y, x + w, y + h, 420, .22, (rgb('#4F6E2E'), OLV, OLV2, OLV2, OLV3)); planks(S, *cell('wood', 5.8, 1.8, 2.2, .8), 5, (WOOD, WOOD3, mix(WOOD, WOOD3, .5)))
    cell('bark', 5.8, 2.7, 2.2, .4); planks(S, 5.8, 2.7, 2.2, .4, 6, (rgb('#7E5430'), rgb('#6B4526')), .03); sadu(S, *cell('sadu', 0, 3.2, 3, .9), DARK); sadu(S, *cell('sadu2', 0, 4.15, 3, .6), rgb('#8E2C25')); tread(S, *cell('tread', 3.1, 3.2, 4.9, .4))
    # واجهة الوانيت: شبك وأنوار بلا شعار. وباب الصندوق الخلفي
    x, y, w, h = cell('grille', 3.1, 3.7, 2.2, .55); S.poly([(x - .02, y - .02), (x + w + .02, y - .02), (x + w + .02, y + h + .02), (x - .02, y + h + .02)], DARK, .004); [S.block(x + .04, y + .05 + k * .095, x + w - .04, y + .1 + k * .095, CHR, .05, .012) for k in range(5)]; [S.block(x + k * w / 4 - .02, y + .02, x + k * w / 4 + .02, y + h - .02, MET, .07, .01) for k in range(5)]
    glass(S, *cell('glass', 5.4, 3.7, 1.7, .7)); x, y, w, h = cell('wool', 3.1, 4.35, 2.2, .8); [S.block(x - .02, y + k * .1, x + w + .02, y + k * .1 + .095, vary(rgb('#3B322C') if k % 4 else rgb('#6A5546'), .08), .02, .02) for k in range(8)]
    x, y, w, h = cell('rug', 0, 4.85, 2.9, 1.5); S.block(x, y, x + w, y + h, rgb('#8E2C25'), .02, .01); S.poly([(x + .1, y + .1), (x + w - .1, y + .1), (x + w - .1, y + h - .1), (x + .1, y + h - .1)], CREAM, .024); S.poly([(x + .16, y + .16), (x + w - .16, y + .16), (x + w - .16, y + h - .16), (x + .16, y + h - .16)], RED, .028)
    for i in range(5): a = x + .42 + i * .52; m = y + h / 2; [S.poly([(a - q, m), (a, m - v), (a + q, m), (a, m + v)], c, z) for q, v, c, z in ((.25, .5, DARK, .032), (.19, .38, YEL, .036), (.1, .22, TEAL, .04))]
    white(7.4, 4.0); return S
# ---------------------------------------------------------------- الوانيت: المقاس نفسه الذي تحسب عليه اللعبة (2.1 × 4.5)، ومقدمته نحو −z
def arc(cz, cy, r, a, b, n=6): return [(cz + r * math.cos(a + (b - a) * k / n), cy + r * math.sin(a + (b - a) * k / n)) for k in range(n + 1)]
def ute():
    P = Piece(); F, B, cy, ra = -1.45, 1.35, .52, .66; W = 1.04
    low = [(-2.16, .62), (-2.2, 1.02), (2.2, 1.02), (2.17, .6)] + arc(B, cy, ra, .12, math.pi - .12) + arc(F, cy, ra, .12, math.pi - .12); prism(P, low, -W, W, KEY, .06, .06, side=KEY)
    soft(P, 0, .42, -.05, 1.5, .24, 4.1, DARK, .04, 0)   # الشاسي
    hood = [(-2.2, 1.0), (-2.26, 1.22), (-2.05, 1.42), (-.98, 1.5), (-.94, 1.0)]; prism(P, hood, -.99, .99, KEY, .09, .055, side=KEY); soft(P, 0, 1.43, -1.55, .9, .1, .85, KEY2, .04, 0)
    panel(P, 'grille', 0, .8, 0, 1.46, .44, MG(0, 0, -2.27, math.pi)); soft(P, 0, .5, -2.34, 2.24, .24, .2, CHR, .06, .05); [tube(P, [(s * .62, .55, -2.42), (s * .62, 1.12, -2.44), (s * .5, 1.24, -2.42), (0, 1.24, -2.42)], .045, MET2, 6, .03) for s in (-1, 1)]
    for s in (-1, 1):
        turn(P, MG(s * .84, 1.03, -2.2) @ Matrix.Rotation(-math.pi / 2, 4, 'X'), [(.17, 0), (.17, .07), (.12, .1), (0, .12)], [CHR, rgb('#FFE9A8'), rgb('#FFF6D8')], 10, .035); soft(P, s * .86, .78, -2.24, .22, .1, .06, rgb('#F08A3C'), .02, .025)
        prism(P, [(-.98, .98), (-.98, 1.47), (-.86, 1.52), (.3, 1.5), (2.2, 1.5), (2.22, .98)], s * .9 if s > 0 else -1.05, 1.05 if s > 0 else -.9, KEY, .05, .05, side=KEY)
        for cz in (F, B): o = arc(cz, cy, ra + .11, .1, math.pi - .1, 6); i = arc(cz, cy, ra - .02, math.pi - .1, .1, 6); prism(P, o + i, min(s * .98, s * 1.17), max(s * .98, s * 1.17), KEY, 0, .045, side=KEY)
        x = s * 1.062; [P.q([G(q) for q in (((x, y0, -.75), (x, y0, .72), (x, y1, .72), (x, y1, -.75))[::-s])], c, a=.2) for y0, y1, c in ((1.2, 1.29, CREAM), (1.31, 1.35, YEL))]; [P.q([G(q) for q in (((x, y0, 2.12), (x, y0, 2.2), (x, y1, 2.2), (x, y1, 2.12))[::s])], CREAM, a=.2) for y0, y1 in ((1.2, 1.29),)]
        soft(P, x + s * .02, 1.36, -.02, .05, .06, .24, CHR, .015, .02); [P.q([G(q) for q in (((x, .72, a), (x, .72, a + .025), (x, 1.46, a + .025), (x, 1.46, a))[::-s])], KEY2, a=.2) for a in (-.86, .3)]
        soft(P, s * 1.2, 1.5, -.78, .24, .24, .1, KEY2, .04, .035); panel(P, 'glass', s * 1.2, 1.53, -.725, .19, .18); soft(P, s * .9, 1.12, 2.2, .2, .34, .1, RED, .03, .035); soft(P, s * .9, 1.33, 2.215, .16, .1, .1, rgb('#FFD27A'), .02, 0)
        soft(P, s * 1.0, .2, B + .72, .32, .34, .04, RUB, .02, .02)
    soft(P, 0, 1.0, 2.17, 1.62, .5, .12, KEY, .05, .05); soft(P, 0, 1.1, 2.23, 1.3, .28, .04, KEY2, .03, 0); soft(P, 0, 1.36, 2.24, .3, .07, .05, CHR, .02, .02); soft(P, 0, .62, 2.3, 2.0, .2, .16, CHR, .05, .045); soft(P, 0, .84, 2.27, .56, .15, .03, CREAM, .015, .025); soft(P, 0, .5, 2.4, .12, .12, .22, MET2, .03, .03)
    soft(P, 0, 1.0, .36, 1.84, .56, .12, KEY, .04, .045); S = Sh(); [S.add(q, W1, at_('wood', 0, 0, 1, 1), 0, .8) for q in ([(-.9, 1.06, 2.12), (.9, 1.06, 2.12), (.9, 1.06, .42), (-.9, 1.06, .42)],)]; P.q([G(v) for v in S.f[0][0]], W1, at_('wood', 0, 0, 1, 1), a=.8); P.q([G(v) for v in ((-.9, 1.03, .3), (.9, 1.03, .3), (.9, 1.03, -.95), (-.9, 1.03, -.95))], rgb('#5A463C'), a=.7)
    soft(P, 0, 1.02, .2, 1.7, .5, .16, rgb('#7A4B33'), .06, 0)   # ظهر المرتبة
    prism(P, [(-1.02, 1.46), (-.9, 1.46), (-.8, 2.05), (-.9, 2.08)], -.98, .98, KEY2, .02, .045); panel(P, 'glass', 0, 0, 0, 1.76, .5, MG(0, 1.52, -.862, 0, .17), c=W1, a=.2); panel(P, 'glass', 0, 0, 0, 1.76, .5, MG(0, 1.52, -1.0, math.pi, -.17), c=W1, a=.2)
    tube(P, [(-.88, 1.45, .5), (-.88, 1.78, .5), (-.74, 1.9, .5), (.74, 1.9, .5), (.88, 1.78, .5), (.88, 1.45, .5)], .055, MET2, 6, .035); [turn(P, MG(s * .5, 1.98, .5) @ Matrix.Rotation(-math.pi / 2, 4, 'X'), [(.1, -.08), (.13, .06), (.08, .09)], [MET2, rgb('#FFE9A8')], 8, .03) for s in (-1, 1)]
    ring = [(-.48 + .23 * math.cos(6.283 * k / 10), 1.6 + .2 * math.sin(6.283 * k / 10), -.72 - .11 * math.sin(6.283 * k / 10)) for k in range(11)]; tube(P, ring, .035, DARK, 5, .02); tube(P, [(-.48, 1.35, -.9), (-.48, 1.6, -.72)], .04, DARK, 5, 0); return P, 2.1
def whl(): P = Piece(); wheel(P, 0, 0, 0, .54, .42, CREAM, 14); return P, .54
def quad():   # الدبّاب: مقاسه ومكان الدبوس كما كانا
    P = Piece(); prism(P, [(-.78, .5), (-.82, .72), (-.4, .82), (.3, .8), (.55, .92), (.84, .74), (.8, .5)], -.29, .29, KEY, .06, .055, side=KEY)
    for z, q in ((.6, 1), (-.6, -1)): prism(P, [(z - .42, .66), (z - .36, .8), (z - .12, .92), (z + .12, .92), (z + .36, .8), (z + .42, .66), (z + .34, .66), (z + .1, .82), (z - .1, .82), (z - .34, .66)], -.78, -.3, KEY, 0, .045); prism(P, [(z - .42, .66), (z - .36, .8), (z - .12, .92), (z + .12, .92), (z + .36, .8), (z + .42, .66), (z + .34, .66), (z + .1, .82), (z - .1, .82), (z - .34, .66)], .3, .78, KEY, 0, .045)
    [wheel(P, x, .38, z, .38, .36, CREAM, 12, 1 if x > 0 else -1, 0) for x in (-.6, .6) for z in (-.6, .6)]; soft(P, 0, .8, -.3, .46, .2, .84, rgb('#4A3B38'), .08, .045); [soft(P, 0, 1.0, z, .47, .015, .03, CREAM, .005, 0) for z in (-.12, -.42)]
    soft(P, 0, .44, 0, 1.04, .07, .62, MET2, .02, .035); tube(P, [(0, .85, .56), (0, 1.12, .44)], .06, MET2, 6, .035); tube(P, [(-.5, 1.24, .3), (-.26, 1.16, .44), (.26, 1.16, .44), (.5, 1.24, .3)], .045, MET2, 6, .035); [tube(P, [(s * .34, 1.185, .395), (s * .54, 1.25, .28)], .07, RED, 6, .025) for s in (-1, 1)]
    [turn(P, MG(s * .27, .8, .84) @ Matrix.Rotation(math.pi / 2, 4, 'X'), [(.11, 0), (.12, .06), (.07, .1)], [CHR, rgb('#FFE9A8')], 9, .035) for s in (-1, 1)]; tube(P, [(-.3, .5, .84), (-.3, .62, .98), (.3, .62, .98), (.3, .5, .84)], .045, MET2, 6, .03)
    [tube(P, [(x, .96, -.98), (x, .96, -.5)], .03, MET2, 5, .02) for x in (-.24, .24)]; tube(P, [(-.34, .96, -.98), (.34, .96, -.98)], .035, MET2, 5, .025); [soft(P, s * .3, .7, -.9, .16, .1, .06, RED, .02, .025) for s in (-1, 1)]
    turn(P, MG(0, .62, .84) @ Matrix.Rotation(math.pi / 2, 4, 'X'), [(0, -.2), (.16, -.14), (.22, 0), (.16, .14), (.13, .2)], RED, 10, .05); turn(P, MG(0, .62, .96) @ Matrix.Rotation(math.pi / 2, 4, 'X'), [(.13, 0), (.09, .3), (.05, .66), (0, .9)], [CHR, W1, CHR], 9, .05); return P, 1.4
def tyres(c):   # كفران فوق بعض
    P = Piece()
    for i, q in enumerate((RUB, c)):
        y = i * .4 + .01; M = MG(0, y, 0); col = lambda k: mix(q, W1, .1) if i else RUB2; turn(P, M, [(.34, .02), (.54, 0), (.63, .07), (.63, .32), (.54, .38), (.34, .37), (.3, .3)], [q, q, W1 if not i or c == RUB else q, mix(q, W1, .08), mix(q, W1, .16), DARK], 14, 0, (lambda a, k: at_('tread', k / 14 * .9, 0, (k + 1) / 14 * .9, 1) if a == 2 and (not i or c == RUB) else None), 0, .7)
        S = Sh(M); f = lambda r, h: [Vector((r * math.cos(6.28319 * k / 14), h, r * math.sin(6.28319 * k / 14))) for k in range(14)]; rings_(S, [f(.6, -.02), f(.7, .05), f(.7, .35), f(.58, .45 if i else .39)], W1); S.out(P, True)
    if c != RUB: [P.q([G((r * math.cos(b) , .795, r * math.sin(b))) for r, b in ((.36, a), (.52, a), (.52, a + .35), (.36, a + .35))][::-1], CREAM, a=.2) for a in (k * 6.28319 / 6 for k in range(6))]
    return P, .8
# ---------------------------------------------------------------- الطبيعة
def crag(P, x, z, r, h, c, seed, n=11, lv=6, ink=.14, u0=0., sq=1., rough=.16, pw=.82, top=.1):   # جبل بطبقات: جدار ثم رفّ، وكل طبقة أصغر مما تحتها
    q = random.Random(seed); J = [1 + q.uniform(-rough, rough) for _ in range(n)]; ph = q.random(); A, C, U = [], [], []
    for i in range(lv + 1):
        t = i / lv; k = (1 - t ** (1 / pw) if pw < .7 else (1 - t) ** pw) * (1 - top) + top; e = [J[j] * (1 + q.uniform(-.07, .07)) for j in range(n)]; f = lambda m, y: [Vector((x + r * m * e[j] * math.cos(6.28319 * (j + ph) / n) * (1 + .12 * t * math.cos(j)), y + (q.uniform(-.05, .05) * h / lv if 0 < i < lv else 0) * 1, z + r * sq * m * e[j] * math.sin(6.28319 * (j + ph) / n))) for j in range(n)]
        if i: A.append(f(k * 1.13, h * t - h / lv * .12)); C.append(mix(c, W1, .10 + .12 * t)); U.append(None)
        A.append(f(k, h * t)); C.append(mix(mix(c, DARK, .16), c, min(1, t * 1.6 + .2))); U.append(i)
    S = Sh(); w = 6.28319 / n * .22; rings_(S, A, C, lambda i, j: (at_('rock', (u0 + j * .117) % .8, (i * .13) % .6, (u0 + j * .117) % .8 + .18, (i * .13) % .6 + .36) if i % 2 == 0 else None), 0, .9, (0, 1)); S.out(P)
    if ink: S = Sh(); I = A[::2] + [A[-1]]; rings_(S, [[Vector((x + (v.x - x) * (1 + ink / max(.3, (v - Vector((x, v.y, z))).length) * 1.25), v.y + (ink if a is I[-1] else 0), z + (v.z - z) * (1 + ink / max(.3, (v - Vector((x, v.y, z))).length) * 1.25))) for v in a] for a in I], W1); S.out(P, True)
def jabal(k):
    P = Piece(); c = (rgb('#CF938A'), rgb('#BE8079'))[k]
    if k: crag(P, 0, 0, 8, 15, c, 5, 10, 5, .24, .1, 1, .2, .75, .16); crag(P, 7, -1.5, 5.4, 9.5, mix(c, W1, .08), 9, 9, 4, .22, .4, 1, .2, .8, .2); crag(P, -6.4, 1, 4.4, 6, mix(c, W1, .14), 3, 8, 3, .2, .6, 1, .2, .8, .3)
    else: crag(P, 0, 0, 9.5, 10, c, 2, 11, 4, .24, .3, .8, .2, .7, .3); crag(P, -6, -.5, 6, 14, mix(c, W1, .06), 7, 9, 5, .24, .0, 1, .2, .75, .16); crag(P, 7.5, 1.5, 4.6, 5.4, mix(c, W1, .14), 8, 8, 3, .2, .5, 1, .2, .8, .3)
    return P, 14
def rock(k):   # صخرة على الدرب
    P = Piece(); c = rgb('#C39474'); crag(P, 0, 0, 1.0, .95, c, 11 + k, 8, 2, .07, .2, .9, .2, .5, .42); crag(P, .8, .35, .52, .5, mix(c, W1, .12), 15 + k, 7, 2, .06, .5, 1, .2, .5, .45); return P, 1
def dune():   # كثيب بحرف حاد: وجه مضيء ووجه ظل
    P = Piece(); n = 15; A = []; w = 8; f = lambda t: math.sin(math.pi * t) ** 1.25
    cr = [Vector((-w + 2 * w * k / n, 3.2 * f(k / n) + .02, -.6 + 1.5 * math.sin(k / n * math.pi * 1.6 + .4) * f(k / n))) for k in range(n + 1)]; S = Sh()
    def row(s, q, y): return [Vector((v.x * (1 + .06 * q), v.y * y - .15 * (q == 1), v.z + s * (3.9 if s > 0 else 2.7) * q * (f(k / n) * .8 + .2))) for k, v in enumerate(cr)]
    R_ = [row(1, 1, 0), row(1, .72, .2), row(1, .38, .58), cr, row(-1, .45, .5), row(-1, 1, 0)]; C = [rgb('#EDB870'), rgb('#F3C685'), rgb('#F8D298'), rgb('#DB9F5C'), rgb('#D09150')]
    for i in range(5):
        for k in range(n): p = [R_[i][k], R_[i][k + 1], R_[i + 1][k + 1], R_[i + 1][k]]; q = [G(v) for v in p]; nn = (q[1] - q[0]).cross(q[3] - q[0]); P.q(q if nn.z > 0 or True and nn.dot(Vector((0, 0, 1))) > 0 else q[::-1], C[i], at_('sand', k / n * .9, i / 5 * .7, (k + 1) / n * .9, i / 5 * .7 + .28), 1, .6)
    o = [G(v + Vector((0, .12, 0))) for v in cr]; e = [G(v + Vector((0, .12, -.25))) for v in cr]; return P, 3.2
def talh():   # طلحة: جذع متفرّع وخيمة أوراق مسطّحة
    P = Piece(); B_ = rgb('#7A5434'); tube(P, [(0, -.05, 0), (.06, .5, 0), (-.05, .95, .03)], .17, B_, 7, .045, None, .11); [tube(P, [(-.05, .9, .03), q, r], .1, B_, 6, .04, None, .055) for q, r in (((.45, 1.3, .1), (.95, 1.62, .15)), ((-.5, 1.35, -.05), (-.95, 1.66, -.2)), ((.02, 1.4, -.3), (.1, 1.8, -.55)))]
    for x, y, z, r, h in ((0, 1.95, -.1, 1.05, .3), (1.0, 1.72, .15, .72, .24), (-1.05, 1.76, -.15, .78, .25), (.1, 1.7, .72, .66, .22)): blob(P, x, -z, y, r, r * .9, h, 9, 4, 'leaf', W1, .12, .06, .4)
    return P, 2.3
def arfaj():   # عرفج: شجيرة بر بأغصان رفيعة وزهر أصفر
    P = Piece(); q = random.Random(3); blob(P, 0, 0, .17, .36, .34, .24, 7, 3, 'leaf', W1, .16, .045, .5)
    for k in range(11):
        a = 6.28319 * k / 11 + q.uniform(-.2, .2); e = q.uniform(.5, 1.2); L = q.uniform(.5, .72); d = Vector((math.cos(a) * math.cos(e), math.sin(e), math.sin(a) * math.cos(e))); s = Vector((-math.sin(a), 0, math.cos(a))) * .075; o = d * .2; t = d * L; m = d * L * .62 + s * 1.1; c = (OLV, OLV2, OLV3)[k % 3]; f = [G(v) for v in (o - s * .5, o + s * .5, m, t, m - s * 2.2)]; P.q(f, c, a=.4); P.q(f[::-1], c, a=.4)
        k % 3 == 0 and ell(P, *(t * .96), .07, .07, .07, YEL, 5, 3, .03)
    return P, .7
def camel():   # بعير بلا ملامح: رحل سدو وعقال
    P = Piece(); c, c2 = rgb('#D2A05F'), rgb('#B98649'); ell(P, 0, 1.5, 0, .98, .52, .46, c, 9, 5, .06); ell(P, -.02, 1.98, 0, .5, .46, .34, c, 7, 4, .06)
    for x, z in ((-.66, -.24), (-.62, .26), (.62, -.26), (.66, .24)): tube(P, [(x, 1.3, z), (x + .03, .72, z), (x - .02, .1, z)], .15, c, 5, .05, None, .085); soft(P, x + .02, 0, z, .28, .14, .24, c2, .04, .035)
    tube(P, [(.8, 1.52, 0), (1.18, 1.42, 0), (1.42, 1.75, 0), (1.48, 2.25, 0), (1.6, 2.52, 0)], .27, c, 8, .055, None, .17); ell(P, 1.78, 2.56, 0, .36, .19, .18, c, 8, 5, .05); ell(P, 2.06, 2.5, 0, .16, .13, .14, c2, 7, 4, .045); [ell(P, 1.58, 2.74, s * .13, .06, .11, .045, c2, 5, 3, .03) for s in (-1, 1)]; tube(P, [(-.94, 1.62, 0), (-1.12, 1.3, 0), (-1.1, .98, 0)], .05, c2, 5, .035)
    S = [(-.5, 1.84), (-.42, 2.1), (-.2, 2.42), (.18, 2.42), (.4, 2.1), (.48, 1.84), (.42, 1.4), (-.44, 1.4)]
    for s in (-1, 1): prism(P, [(-.42, 1.32), (.42, 1.32), (.36, 1.98), (-.36, 1.98)], .40 if s > 0 else -.52, .52 if s > 0 else -.40, RED, .02, .035, axis='z'); q = [G(v) for v in ((-.4, 1.38, s * .535), (.4, 1.38, s * .535), (.35, 1.94, s * .535), (-.35, 1.94, s * .535))][::s]; P.q(q, W1, at_('sadu', 0, .05, .4, .95)[::s], a=.2)
    soft(P, 0, 2.36, 0, .5, .16, .46, rgb('#8E2C25'), .06, .04); [soft(P, x, 2.3, 0, .1, .4, .34, WOOD, .04, .035) for x in (-.3, .28)]; tube(P, [(1.98, 2.62, .15), (1.98, 2.36, .15), (1.5, 2.0, .2)], .025, RED, 4, 0); return P, 2.9
# ---------------------------------------------------------------- المخيم والدرب
def bait(w=3.2, d=2.0, h=2.7, open_=1):   # بيت شعر: ظهره صوف مخطط، وحزام سدو على الواجهة، وأوتاد وحبال
    P = Piece(); pr = [(-w, 0), (-w * .9, 1.0), (-w * .5, h * .78), (0, h), (w * .5, h * .78), (w * .9, 1.0), (w, 0)]; m = 4
    for i, ((a, y0), (b, y1)) in enumerate(zip(pr, pr[1:])):
        for j in range(m): z0, z1 = d - j * 2 * d / m, d - (j + 1) * 2 * d / m; sg = lambda t: .13 * math.sin(math.pi * t) * (1 if 0 < i < 5 else .4); p = [(a, y0 - sg(j / m), z0), (b, y1 - sg(j / m), z0), (b, y1 - sg((j + 1) / m), z1), (a, y0 - sg((j + 1) / m), z1)]; P.q([G(v) for v in p], W1, at_('wool', i / 6, j / m, (i + 1) / 6, (j + 1) / m), 0, .5); P.q([G((x, y - .09, z)) for x, y, z in p[::-1]], rgb('#8E2C25'), None, 0, .8)
        P.q([G(v) for v in ((a, y0 + .02, d + .02), (b, y1 + .02, d + .02), (b, y1 + .02, d - .5), (a, y0 + .02, d - .5))], W1, [at_('sadu', i / 6, 0, (i + 1) / 6, 1)[k] for k in (0, 1, 2, 3)], a=.2)
    bk = [(x, y) for x, y in pr]; P.q([G((x, y, -d + .05)) for x, y in bk][::1], rgb('#5A4438'), a=.9); P.q([G((x, y, -d + .1)) for x, y in bk][::-1], RED, a=1.)
    for q in range(3): y = .5 + q * .62; k = w * .86 - q * .55; P.q([G(v) for v in ((-k, y, -d + .13), (k, y, -d + .13), (k, y + .24, -d + .13), (-k, y + .24, -d + .13))], W1, at_('sadu2', 0, 0, 1, 1), a=.7)
    o = [[Vector((x * 1.03, y + .09, z)) for x, y in pr] for z in (d + .1, -d - .1)]; [P.hull([G(v) for v in (o[0][k], o[0][k + 1], o[1][k + 1], o[1][k])]) for k in range(6)]; i_ = [Vector((x * .985, y - .13, d + .1)) for x, y in pr]; [P.hull([G(v) for v in (i_[k], i_[k + 1], o[0][k + 1], o[0][k])]) for k in range(6)]
    [tube(P, [(x, 0, d - .12), (x, y, d - .12)], .06, WOOD3, 5, .03) for x, y in ((-w * .5, h * .75), (0, h - .06), (w * .5, h * .75))]
    for s in (-1, 1):
        for z in (d - .1, -d + .1): tube(P, [(s * w * .9, 1.0, z), (s * (w + .85), .06, z * 1.2)], .022, CREAM, 4, 0); soft(P, s * (w + .85), -.02, z * 1.2, .1, .26, .1, WOOD2, .02, .025)
    S = [soft(P, x, 0, -d + .55, 1.3, .22, .6, c, .08, .04) for x, c in ((-1.5, RED), (0, TEAL), (1.5, RED))]; [soft(P, x, .2, -d + .32, 1.2, .42, .2, c, .07, .04) for x, c in ((-1.5, YEL), (0, CREAM), (1.5, YEL))]
    P.q([G(v) for v in ((-2.2, .03, d + .5), (2.2, .03, d + .5), (2.2, .03, -d + .4), (-2.2, .03, -d + .4))], W1, at_('rug', 0, 0, 1, 1), a=.8); return P, h
def dallah():   # صينية دلة وفناجين بلا نار
    P = Piece(); Au, Au2 = rgb('#E8B93F'), rgb('#C08A2A'); turn(P, MG(), [(.72, 0), (.78, .08), (.7, .1)], [Au2, Au], 16, .04, None, 0); turn(P, MG(-.12, .1, 0), [(.26, 0), (.32, .12), (.27, .36), (.13, .56), (.16, .72), (.19, .78)], [Au, W1 and Au, Au2, Au, Au2], 12, .045); turn(P, MG(-.12, .88, 0), [(.19, 0), (.1, .16), (.03, .26), (.05, .32), (0, .36)], Au, 10, .035); tube(P, [(.1, .62, 0), (.3, .72, 0), (.46, .92, 0), (.58, .9, 0)], .07, Au, 6, .035, None, .035); tube(P, [(-.3, .8, 0), (-.56, .78, 0), (-.6, .5, 0), (-.4, .32, 0)], .045, DARK, 5, .025); [turn(P, MG(x, .1, z), [(.07, 0), (.12, .17)], CREAM, 8, .03, None, 0) for x, z in ((.42, .28), (.2, .46), (.48, -.12))]; return P, 1.2
def gate():   # بوابة الوصول: أعمدة خشب بحبال وحزام سدو. اللوحة نفسها من اللعبة
    P = Piece()
    for s in (-1, 1):
        x = s * 3.3; tube(P, [(x, -.3, 0), (x, 4.35, 0)], .16, WOOD, 8, .055); [tube(P, [(x - .02, y, 0), (x + .02, y + .24, 0)], .185, CREAM, 8, .03) for y in (.9, 2.6)]; turn(P, MG(x, 4.35, 0), [(.24, 0), (.26, .12), (0, .42)], [RED, YEL], 8, .045, None, 0); crag(P, x, 0, .62, .5, rgb('#C39474'), 4 + s, 7, 2, .06, .3, 1, .2, .5, .4)
        tube(P, [(x, 2.85, -.16), (x - s * .9, 3.98, -.16)], .09, WOOD3, 6, .04)
    tube(P, [(-3.75, 4.18, 0), (3.75, 4.18, 0)], .13, WOOD3, 7, .05); soft(P, 0, 3.02, 0, 6.3, 1.12, .14, RED, .05, .06); [P.q([G(v) for v in ((-3.05, y, .085), (3.05, y, .085), (3.05, y + .16, .085), (-3.05, y + .16, .085))], W1, at_('sadu2', 0, .2, 1, .8), a=.2) for y in ()]
    for k in range(9): x = -2.8 + k * .7; P.q([G(v) for v in ((x - .24, 3.0, .04), (x + .24, 3.0, .04), (x, 2.55, .04))][::-1], (YEL, CREAM, TEAL)[k % 3], a=.2); P.q([G(v) for v in ((x - .24, 3.0, .04), (x + .24, 3.0, .04), (x, 2.55, .04))], (YEL, CREAM, TEAL)[k % 3], a=.2); q = [G(v) for v in ((x - .31, 3.02, .0), (x + .31, 3.02, .0), (x, 2.45, .0))]; P.q(q, None); P.q(q[::-1], None)
    return P, 4.7
def board():   # لوحة طريق خشب: وجهها بلون KEY
    P = Piece(); tube(P, [(0, -.1, 0), (0, 2.1, 0)], .085, WOOD2, 6, .035); soft(P, 0, 1.44, .06, 1.96, 1.04, .12, KEY, .06, .06); crag(P, 0, 0, .3, .24, rgb('#C39474'), 6, 7, 2, .045, .3); return P, 2.6
def pole():   # عمود لمبات المخيم: كشاف في رأسه وقاعدة رمل
    P = Piece(); tube(P, [(0, -.1, 0), (.03, 4.6, 0)], .13, WOOD, 7, .05, None, .1); [tube(P, [(0, y, 0), (0, y + .16, 0)], .15, CREAM, 7, .025) for y in (1.2, 3.9)]; soft(P, 0, 0, 0, .5, .24, .5, rgb('#B98A5A'), .08, .045); soft(P, .02, 4.55, 0, .3, .22, .3, WOOD2, .06, .04); return P, 4.7
def jalsa():   # جلسة بر: زولية ومراكي حول الدلة
    P = Piece(); P.q([G(v) for v in ((-1.9, .04, 1.05), (1.9, .04, 1.05), (1.9, .04, -1.05), (-1.9, .04, -1.05))], W1, at_('rug', 0, 0, 1, 1), a=.8); P.q([G(v) for v in ((-1.98, .02, 1.13), (1.98, .02, 1.13), (1.98, .02, -1.13), (-1.98, .02, -1.13))], None)
    for x, z, ry in ((-1.3, -.8, 0), (1.3, -.8, 0), (-1.75, .3, 1.57), (1.75, .3, -1.57)): M = MG(x, 0, z, ry); soft(P, 0, .02, 0, 1.0, .2, .5, RED, .07, .04, M); soft(P, 0, .2, -.17, .96, .34, .18, TEAL, .07, .04, M); panel(P, 'sadu2', 0, .24, -.075, .84, .24, M, a=.3)
    return P, .6
def slim(q=60): from PIL import Image; Image.open(TMP + '/atlas.png').convert('RGB').save(TMP + '/atlas.webp', quality=q, method=6)   # لوحة أخف للألعاب السريعة
KRA, KRA2, KRA3, TAPE = rgb('#D9A566'), rgb('#B97F40'), rgb('#E9BF85'), rgb('#F2E3B6')
def kart(P, w, h, d, tape=TAPE, ink=.05, y=0, r=.05):   # كرتون مقفول: طيّات وشريط وسهمان «هذا الوجه لأعلى»
    soft(P, 0, y, 0, w, h, d, [KRA2, KRA, mix(KRA, KRA3, .4)], r, ink, None, KRA3, .5); t = min(w, d) * .26; T_ = y + h
    f = lambda pts, c: P.q([G(v) for v in pts], c, a=.25); e = .006
    f([(-w / 2 + r, T_ + e, .012), (w / 2 - r, T_ + e, .012), (w / 2 - r, T_ + e, -.012), (-w / 2 + r, T_ + e, -.012)], KRA2); f([(-w / 2 + r, T_ + e * 2, t / 2), (w / 2 - r, T_ + e * 2, t / 2), (w / 2 - r, T_ + e * 2, -t / 2), (-w / 2 + r, T_ + e * 2, -t / 2)], tape)
    for s in (-1, 1):
        x = s * (w / 2 + e); f([(x, T_ - h * .36, t / 2), (x, T_ - h * .36, -t / 2), (x, T_ - r, -t / 2), (x, T_ - r, t / 2)][::s], tape); z = s * (d / 2 + e)
        for q in (-1, 1):
            a = q * w * .24; k = h * .13; g = lambda pts: f([(a + u * k * s, y + h * .3 + v * k, z) for u, v in pts][::1], DARK); g([(-.9, .8), (.9, .8), (0, 2.1)]); g([(-.32, -.6), (.32, -.6), (.32, .8), (-.32, .8)])
def box_(): P = Piece(); kart(P, .74, .5, .56); return P, .5
def zol():   # زولية ملفوفة بشرابات
    P = Piece(); M = Matrix.Rotation(-math.pi / 2, 4, 'Z'); turn(P, M, [(.2, -.72), (.215, -.4), (.215, .4), (.2, .72)], [KEY, KEY, KEY], 10, .045, None, 1); [turn(P, M, [(.225, x - .05), (.23, x), (.225, x + .05)], CREAM, 10, 0) for x in (-.42, 0, .42)]
    for s in (-1, 1): N = M @ Matrix.Translation((0, s * .725, 0)); [P.q([G(N @ Vector((r * math.cos(6.283 * k / 9 * s), s * z, r * math.sin(6.283 * k / 9 * s)))) for k in range(9)][::-1], c, a=.3) for r, z, c in ((.17, .004, CREAM), (.115, .01, KEY2), (.055, .016, CREAM))]; [tube(P, [(s * .72, y, z), (s * .84, y * 1.15, z * 1.15)], .022, CREAM, 4, 0) for y, z in ((.15, .1), (-.15, .1), (.15, -.1), (-.15, -.1), (0, .19), (0, -.19))]
    return P, .4
def goat():   # تيس بلا ملامح: قرون وأذنان متدلّيتان ولحية، وجهته −z
    P = Piece(); c, c2, c3 = rgb('#F7F1E6'), rgb('#8A5A3C'), rgb('#6E5B48'); soft(P, 0, .36, .02, .5, .5, .92, c, .14, .05); soft(P, 0, .5, .3, .52, .38, .4, c2, .12, 0)
    [soft(P, x, 0, z, .13, .42, .13, c if z < 0 else c2, .02, .035) for x in (-.16, .16) for z in (-.3, .32)]; prism(P, [(-.28, .72), (-.4, 1.06), (-.62, 1.12), (-.6, .74), (-.44, .6)], -.13, .13, c, .04, .04); soft(P, 0, .92, -.62, .3, .3, .44, c, .08, .045); soft(P, 0, .93, -.84, .21, .17, .1, rgb('#E4CDB4'), .05, .03)
    turn(P, MG(0, .94, -.66) @ Matrix.Rotation(math.pi, 4, 'X'), [(.08, 0), (.05, .16), (0, .28)], c2, 6, .025)
    for s in (-1, 1): tube(P, [(s * .09, 1.2, -.52), (s * .15, 1.42, -.42), (s * .24, 1.46, -.22)], .055, c3, 6, .03, None, .02); prism(P, [(s * .14, 1.14), (s * .36, 1.02), (s * .4, .84), (s * .2, 1.0)], -.56, -.46, c2, 0, .03, axis='z')
    tube(P, [(0, .8, .46), (0, .98, .6)], .05, c2, 5, .03, None, .02); return P, 1.4
def pieces():
    slim()
    R.seed(2); bake('ute', *ute(), .7, True, .85); bake('whl', *whl(), .3, False, .5); bake('quad', *quad(), .5, True, .8); bake('tyr0', *tyres(RUB), .4, True, .8); bake('tyr1', *tyres(RED), .4, True, .8)
    for k in (0, 1): R.seed(4); bake('jab%d' % k, *jabal(k), 3, True, .9)
    for k in (0, 1): R.seed(6); bake('rock%d' % k, *rock(k), .7, True, .9)
    bake('dune', *dune(), 2, False, .3); R.seed(8); bake('talh', *talh(), .9, True, .85); R.seed(8); bake('arfaj', *arfaj(), .35, True, .7); R.seed(9); bake('camel', *camel(), .7, True, .8); bake('bait', *bait(), 1.2, True, .8); bake('dallah', *dallah(), .4, True, .8); bake('gate', *gate(), .6, True, .7); bake('board', *board(), .5, True, .7); bake('pole', *pole(), .4, True, .6); bake('jalsa', *jalsa(), .5, True, .8)
    bake('kart', *box_(), .4, False, .5); bake('zol', *zol(), .3, False, .5); bake('goat', *goat(), .5, True, .8)
if __name__ == '__main__': run('duo', sheet, pieces)
