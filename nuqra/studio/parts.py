"""نُقرة | قطع مشتركة بين العوالم: برج الحمام، والنخلة، والحافة، والعَلَم…"""
from forge import *

def tower(h=5.4, r=1.0, seed=0, holes=True, n=28, mat='mud', dark='dark', pot='pot', wood='wood', cap=False):
    """برج حمام الدلم: مخروط طيني محدّب، وفتحات فخار في مثلثات ومعيّنات، وأعواد خشب ناتئة (من صور الأبراج الحقيقية)"""
    rnd = random.Random(seed); prof = []
    R = lambda t: r * (1 - .40 * t ** 1.25 - .02 * sin(t * 9 + seed)) # جدار يميل للداخل
    for i in range(13): t = i / 12; prof.append((R(t), h * t))
    prof += [(R(1) * .93, h + .07), (R(1) * .78, h + .06), (R(1) * .74, h - .25), (.02, h - .32, dark)]
    m = lathe(prof, n, mat, cap=False)
    def at(a, z): t = z / h; q = R(t); return (q * cos(a), q * sin(a), z)
    def hole(a, z, s=.085):
        t = z / h; q = R(t); sl = (R(min(1, t + .02)) - R(t - .02)) / (.04 * h); nv = Vector((cos(a), sin(a), -sl)).normalized(); p = Vector((q * cos(a), q * sin(a), z)); Q_ = nv.to_track_quat('Z', 'Y').to_matrix().to_4x4(); M = Matrix.Translation(p) @ Q_
        m.join(lathe([(s * 1.32, -.03), (s * 1.22, .022), (s, .026), (s * .9, .008), (s * .86, .006, dark), (.001, .006, dark)], 8, pot, cap=False), M)
    if holes:
        for f in range(4):
            a0 = TAU * f / 4 + .4 + seed * .7; dz = .27; da = .2
            for band, z0 in ((0, h * .24), (1, h * .55)):
                if (f + band + seed) % 2: rows = [3, 2, 1] if band else [1, 2, 3, 2, 1]
                else: rows = [2, 3, 2, 3] if band else [1, 2, 3]
                for i, k in enumerate(rows):
                    z = z0 + i * dz * .92; q = da / (R(z / h) / r)
                    for j in range(k): hole(a0 + (j - (k - 1) / 2) * q, z)
    for ring in range(7):
        z = h * (.16 + .13 * ring); k = 6
        for j in range(k):
            a = TAU * (j + (ring % 2) * .5) / k + seed; L = .2 + rnd.random() * .16; p = Vector(at(a, z)); d = Vector((cos(a), sin(a), rnd.uniform(-.06, .06)))
            m.join(tube([p - d * .1, p + d * L], .028, 6, wood))
    if cap: m.join(lathe([(R(1) * 1.02, h + .02), (R(1) * .55, h + .32), (.03, h + .62)], 14, 'white', cap=False)); m.join(tube([(0, 0, h + .5), (0, 0, h + .95)], .02, 6, wood))
    return m

def palm(h=3.2, seed=0, mat='trunk', leaf='leaf', dates='dates', n=11, size=1.0, detail=5):
    """نخلة: جذع بحلقات الكرب، وسعف مقوّس مثني من وسطه، وعذوق"""
    rnd = random.Random(seed); m = Mesh(); lean = rnd.uniform(-.25, .25); la = rnd.uniform(0, TAU); ax = lambda t: Vector((cos(la) * lean * t * t, sin(la) * lean * t * t, h * t)); k = max(5, int(h * 3.2)); r0 = .15 * size
    P = []; W = []
    for i in range(k):
        t = i / k; q = r0 * (1.25 - .45 * t); P += [ax(t), ax(t + .72 / k), ax(t + .86 / k)]; W += [q * .84, q * 1.12, q * .82]
    P.append(ax(1)); W.append(r0 * .8); m.join(tube(P, 1, 9, mat, taper=lambda t: W[round(t * (len(W) - 1))])); top = ax(1)
    for i in range(n):
        for lay, (el, ln) in enumerate(((.75, 1.5), (.12, 1.65))):
            if lay and i % 2: continue
            a = TAU * (i + lay * .5) / n + rnd.uniform(-.12, .12); L = ln * size * rnd.uniform(.9, 1.1); e = el + rnd.uniform(-.1, .1); d = Vector((cos(a), sin(a), 0)); s = Vector((-sin(a), cos(a), 0)); v = []; f = []
            for j in range(detail + 1):
                t = j / detail; ang = e - 1.75 * t; c = top + d * (L * (sin(e) - sin(ang)) / 1.75 * 1.15 + .02) + Vector((0, 0, L * (cos(ang) - cos(e)) / 1.75 * 1.0 + .04)); w = .30 * size * (sin(pi * min(1, t * .86 + .13)) ** .8) + .012; up = Vector((0, 0, 1)) * cos(ang) - d * sin(ang)
                v += [c + s * w - up * w * .55, c + up * .02, c - s * w - up * w * .55]
            for j in range(detail): q = j * 3; f += [(q, q + 3, q + 4, q + 1), (q + 1, q + 4, q + 5, q + 2)]
            m.add(v, f, leaf)
    if dates:
        for i in range(4): a = TAU * i / 4 + seed; p = top + Vector((cos(a) * .2, sin(a) * .2, -.12)) * size; m.join(tube([top, p + Vector((cos(a) * .08, sin(a) * .08, .06)) * size, p + Vector((cos(a) * .1, sin(a) * .1, -.18)) * size], .05 * size, 6, dates, taper=lambda t: .35 + 1.5 * t))
    return m

CURB = [(-.08, -.36), (-.08, .2), (-.055, .245), (.055, .245), (.08, .2), (.08, -.36)]
def flag(h=1.7, color='flag'):
    m = tube([(0, 0, 0), (0, 0, h)], .022, 8, 'pole'); v = []; f = []; n = 8
    for i in range(n + 1): t = i / n; y = .07 * sin(t * 5.2) * t; v += [(t * .62, y, h - .04 - .06 * t), (t * .62, y, h - .42 + .1 * t)]
    f = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)]; return m.add(v, f, color)
