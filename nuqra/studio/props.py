"""نُقرة | مشاهد وقطع مشتركة بين العوالم: جِمال وماعز، وشاحنة، وخيام، وجسر حبال، وفوانيس، وواجهة نبطية، ونقوش، ومزارع.
كل دالة ترجع مجسمًا أصله عند وسط قاعدته. لا ملامح ولا عيون لأي حيوان."""
from land import *
from forge import *
CAMEL = [[(-.5, 0), (-.46, .34), (-.4, .42), (-.2, .46), (-.08, .66), (.06, .64), (.16, .46), (.3, .44), (.42, .62), (.46, .82), (.6, .84), (.64, .78)], [(-.3, .42), (-.34, .0)], [(.2, .44), (.18, 0)], [(.3, .42), (.34, 0)]]
IBEX = [[(-.3, 0), (-.28, .26), (.16, .28), (.18, 0)], [(-.2, .26), (-.16, 0)], [(.08, .26), (.04, 0)], [(.16, .28), (.28, .44), (.36, .4)], [(.28, .44), (.16, .7), (-.02, .74), (-.12, .64)]]
SUN_ = [[(.2 * cos(TAU * i / 10), .3 + .2 * sin(TAU * i / 10)) for i in range(11)]] + [[(.27 * cos(TAU * i / 8), .3 + .27 * sin(TAU * i / 8)), (.4 * cos(TAU * i / 8), .3 + .4 * sin(TAU * i / 8))] for i in range(8)]
PALMG = [[(0, 0), (.02, .55)]] + [[(.02, .55), (.02 + .2 * cos(a), .55 + .16 * sin(a)), (.02 + .34 * cos(a), .55 + .1 * sin(a) - .08)] for a in (.1, .8, 1.57, 2.3, 3.04)]
def ribbon(m, art, M, s=1, mat='jass', w=.03): # رسم بخطوط على لوح مستوٍ (المستوى س ع)
    for L in art:
        for p, q in zip(L, L[1:]): a, b_ = Vector((p[0] * s, 0, p[1] * s)), Vector((q[0] * s, 0, q[1] * s)); d = (b_ - a).normalized() * w * .5; n = Vector((-d.z, 0, d.x)); m.add([tuple(M @ v) for v in (a - d - n, b_ + d - n, b_ + d + n, a - d + n)], [(0, 1, 2, 3)], mat)
def glyphs(size, seed, arts, body='rock4', ink='rock3', w=.06, thick=.42, foot=False):
    """لوح صخر واقف عليه نقوش. arts: [(رسم، س، ع، حجم)]، ووجهه إلى ‎-ص"""
    G = rock(size, seed, 3, body, .16, .95, .7); zr = max(abs(v[2]) for v in G.v); G.v = [(x * k, y * k, z) for x, y, z in G.v for k in [min(2.2, 1 / max(.05, math.sqrt(max(0, 1 - (z / zr) ** 2)))) if foot and z < 0 else 1]]; G.v = [(x * 1.45, max(-.24 * size, y * thick), z) for x, y, z in G.v]; bv = BVHTree.FromPolygons([Vector(v) for v in G.v], G.f); K = Mesh()
    for art, x, z, s in arts:
        g = Mesh(); ribbon(g, art, T(x, -9, z), s, ink, w); g.v = [(q[0], ((h[0].y if (h := bv.ray_cast(Vector((q[0], -9, q[2])), Vector((0, 1, 0))))[0] is not None else 0)) - .03, q[2]) for q in g.v]; K.join(g)
    m = Mesh(); m.join(G, T(0, 0, size * .55)); m.join(K, T(0, 0, size * .55)); return m
def ellipsoid(rx, ry, rz_, mat, n=12, k=7): m = lathe([(max(.001, sin(pi * j / k)), -cos(pi * j / k)) for j in range(k + 1)], n, mat, cap=False); q = Mesh(); q.join(m, Matrix.Diagonal((rx, ry, rz_, 1))); return q
def camel(coat='sand', cloth='red', trim='gold', step=0, sit=False):
    """جمل واقف أو بارك، طوله على المحور x ورأسه إلى ‎+x. بلا عيون ولا فم"""
    m = Mesh(); z = 1.06 if not sit else .42; m.join(ellipsoid(.66, .29, .33, coat, 12, 7), T(0, 0, z + .12)); m.join(ellipsoid(.3, .2, .34, coat, 10, 6), T(-.04, 0, z + .42)); m.join(ellipsoid(.34, .27, .32, coat, 10, 6), T(-.42, 0, z + .1)); m.join(ellipsoid(.3, .25, .33, coat, 10, 6), T(.42, 0, z + .08))
    m.join(tube([(.52, 0, z + .08), (.82, 0, z - .02), (1.02, 0, z + .28), (1.08, 0, z + .72), (1.16, 0, z + .86)], .13, 8, coat, taper=lambda t: 1.35 - .75 * t)); m.join(ellipsoid(.23, .1, .105, coat, 9, 6), T(1.3, 0, z + .88, ry=.22)); [m.join(lathe([(.035, 0), (.03, .06), (.004, .1)], 6, coat, cap=False), T(1.13, s * .07, z + .95, rx=-s * .5)) for s in (-1, 1)]
    if sit: [m.join(tube([(x, s * .2, z - .02), (x + .22, s * .3, .16), (x - .26, s * .3, .07)], .085, 6, coat)) for x in (-.38, .36) for s in (-1, 1)]
    else:
        for i, (x, s) in enumerate(((-.44, -1), (-.44, 1), (.4, -1), (.4, 1))): sw = .16 * (1 if (i in (0, 3)) == (step % 2 == 0) else -1) * (1 if step else 0); m.join(tube([(x, s * .17, z - .02), (x + sw * .5 + (.05 if x > 0 else -.05), s * .18, z * .52), (x + sw, s * .18, .05)], .095, 7, coat, taper=lambda t: 1.25 - .62 * t)); m.join(lathe([(.09, 0), (.1, .05), (.06, .1)], 8, 'trunk', cap=False), T(x + sw + .02, s * .18, 0))
    m.join(tube([(-.72, 0, z + .2), (-.84, 0, z - .02), (-.86, 0, z - .26)], .035, 5, coat)); m.join(lathe([(.06, 0), (.045, .1), (.003, .16)], 6, 'trunk', cap=False), T(-.86, 0, z - .4))
    if cloth: # بردعة مخططة وخُرج بشراشيب
        n = 9; W_ = [(.42, 0)]; pr = [(.36 * cos(a), .40 * sin(a)) for a in [pi * (i / n) for i in range(n + 1)]]; V = []; F = []; Mt = []
        for j, x in enumerate((-.42, -.3, -.1, .1, .26, .36)):
            for y, h in pr: V.append((x, y * (1.02 if abs(x) < .35 else .98), z + .1 + h * (1.62 if x < .12 and x > -.2 else 1.12)))
        for j in range(5):
            for i in range(n): F.append((j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1)); Mt.append(trim if j in (0, 4) else cloth)
        m.add(V, F, Mt); [m.join(box(-.26, s * .34 - .07, z - .3, .2, s * .34 + .07, z + .14, cloth)) for s in (-1, 1)]; [m.join(box(-.27, s * .34 - .078, z - .12 + .12 * k, .21, s * .34 + .078, z - .08 + .12 * k, trim if k else 'white')) for s in (-1, 1) for k in (0, 1)]
        [m.join(lathe([(.03, 0), (.018, .1)], 5, trim, cap=False), T(-.2 + .13 * k, s * .34, z - .4)) for s in (-1, 1) for k in range(4)]; m.join(tube([(1.02, .09, z + .74), (1.1, 0, z + .6), (1.02, -.09, z + .74), (1.0, 0, z + .82), (1.02, .09, z + .74)], .022, 5, cloth))
    return m
def goat(coat='white', horn='trunk', up=0):
    m = Mesh(); M_ = T(0, 0, 0, ry=-up) if up else None; b = Mesh(); b.join(ellipsoid(.3, .14, .16, coat, 10, 6), T(0, 0, .42)); b.join(tube([(.22, 0, .48), (.34, 0, .62)], .08, 7, coat)); b.join(ellipsoid(.13, .062, .068, coat, 8, 5), T(.42, 0, .65, ry=.4)); [b.join(tube([(.35, s * .035, .7), (.3, s * .05, .82), (.2, s * .07, .86)], .022, 5, horn, taper=lambda t: 1.2 - .9 * t)) for s in (-1, 1)]
    [b.join(tube([(x, s * .08, .36), (x + .01, s * .08, .02)], .036, 6, coat, taper=lambda t: 1.2 - .5 * t)) for x in (-.18, .19) for s in (-1, 1)]; b.join(tube([(-.28, 0, .5), (-.36, 0, .58)], .03, 5, coat)); m.join(b, M_); return m
def truck(c='white', c2='red', load='melon', k=1.0):
    """شاحنة صغيرة بصندوق مكشوف: طولها 3.4 على المحور x"""
    m = Mesh(); R = Matrix.Rotation(pi / 2, 4, 'X'); m.join(prism([(-1.7, .42), (1.62, .42), (1.7, .62), (1.66, .86), (.86, .94), (-1.7, .94)], -.72, .72, c), R); m.join(prism([(.9, .92), (.56, 1.5), (-.32, 1.5), (-.4, .92)], -.66, .66, c), R); m.join(prism([(.82, .97), (.53, 1.42), (-.24, 1.42), (-.3, .97)], -.675, .675, 'dark'), R); m.join(box(.6, -.56, .98, .84, .56, 1.38, 'dark'), T(-.0, 0, 0)) if False else None
    m.join(box(-1.66, -.68, .94, -.46, -.6, 1.24, c)); m.join(box(-1.66, .6, .94, -.46, .68, 1.24, c)); m.join(box(-1.72, -.68, .94, -1.62, .68, 1.24, c2)); m.join(box(-.52, -.68, .94, -.44, .68, 1.24, c)); m.join(box(-1.74, -.74, .6, 1.72, .74, .68, c2)); m.join(box(1.6, -.74, .4, 1.8, .74, .54, 'metal')); m.join(box(-1.8, -.74, .4, -1.66, .74, .54, 'metal'))
    for x in (-1.06, 1.06):
        for y in (-.7, .7): m.join(lathe([(.1, -.13), (.3, -.14), (.38, -.08), (.38, .08), (.3, .14), (.1, .13)], 14, 'tyre', cap=False), T(x, y, .38, rx=pi / 2)); m.join(lathe([(.004, -.15), (.18, -.15), (.18, .15), (.004, .15)], 9, 'metal', cap=False), T(x, y, .38, rx=pi / 2))
    [m.join(lathe([(.1, 0), (.09, .05), (.004, .06)], 10, 'glow', cap=False), T(1.68, y, .74, ry=pi / 2)) for y in (-.5, .5)]; [m.join(box(-1.76, y - .08, .7, -1.7, y + .08, .86, 'red')) for y in (-.58, .58)]
    r = random.Random(5)
    if load == 'melon': [m.join(ellipsoid(.2, .17, .16, 'leaf' if k_ % 3 else 'leaf2', 9, 6), T(-1.42 + .27 * (k_ % 4) + r.uniform(-.03, .03), -.42 + .28 * (k_ // 4 % 4), 1.1 + .2 * (k_ // 16), rz=r.uniform(0, 3))) for k_ in range(26)]
    elif load == 'bags': [m.join(ellipsoid(.3, .22, .17, ('red', 'gold', 'teal', 'white')[k_ % 4], 10, 6), T(-1.3 + .42 * (k_ % 3), -.34 + .34 * (k_ // 3 % 3), 1.12 + .22 * (k_ // 9), rz=r.uniform(-.4, .4))) for k_ in range(13)]
    q = Mesh(); q.join(m, Matrix.Diagonal((k, k, k, 1))); return q
def domet(c='red', c2='white', r=1.1): # خيمة رحلات مقبّبة
    n = 16; m = Mesh(); V = []; F = []; Mt = []; K = 6
    for j in range(K + 1):
        a = pi / 2 * j / K
        for i in range(n): b = TAU * i / n; q = r * cos(a) * (1 - .06 * abs(sin(2 * b))); V.append((q * cos(b), q * sin(b), r * .82 * sin(a)))
    for j in range(K):
        for i in range(n): F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i)); Mt.append(c2 if (i // 2) % 2 else c)
    m.add(V, F, Mt); m.join(prism([(-.34, 0), (.34, 0), (.22, .5), (0, .66), (-.22, .5)], -.02, .05, 'dark'), T(0, -r * .985, .02, rx=pi / 2 - .16)); [m.join(tube([(r * .98 * cos(a) * (1 - .06), r * .98 * sin(a) * .94, .05), (r * .72 * cos(a), r * .72 * sin(a), r * .58), (0, 0, r * .84)], .025, 5, 'rim')) for a in (pi / 4, 3 * pi / 4, 5 * pi / 4, 7 * pi / 4)]
    [m.join(tube([(r * .9 * cos(a), r * .9 * sin(a), .3), (r * 1.5 * cos(a), r * 1.5 * sin(a), 0)], .012, 4, 'white')) for a in (.5, 2.6, 3.7, 5.8)]; return m
def fire(M=None): # نار بحجارة وحطب
    m = Mesh(); [m.join(rock(.15, k, 1, 'rock4', .3, .8), T(.54 * cos(TAU * k / 8), .54 * sin(TAU * k / 8), .04)) for k in range(8)]; m.join(lathe([(.42, .05), (.004, .14)], 12, 'ember', cap=False)); [m.join(tube([(.44 * cos(a), .44 * sin(a), .06), (-.12 * cos(a), -.12 * sin(a), .4)], .045, 6, 'wood')) for a in (0, 1.26, 2.5, 3.8, 5.0)]; return m
def lamps(p, q, sag=.5, n=7, cols=('red', 'gold', 'teal', 'white'), r=.09): # حبل فوانيس بين نقطتين
    p, q = Vector(p), Vector(q); C = lambda t: p.lerp(q, t) - Vector((0, 0, sag * 4 * t * (1 - t))); m = tube([tuple(C(i / 12)) for i in range(13)], .016, 4, 'rim')
    for i in range(n): c = C((i + .5) / n); m.join(lathe([(.004, -r * 1.5), (r * .7, -r), (r, 0), (r * .7, r), (.004, r * 1.3)], 8, cols[i % len(cols)] if i % 2 else 'glow', cap=False), T(*(c - Vector((0, 0, r * 1.5)))))
    return m
def ropebridge(p, q, sag=.9, w=.52, wood=('wood', 'wood2'), rope='rope'):
    """جسر حبال معلّق بين صخرتين"""
    p, q = Vector(p), Vector(q); L = (q - p).length; n = max(6, round(L / .34)); d = (q - p).normalized(); s_ = Vector((-d.y, d.x, 0)).normalized(); C = lambda t: p.lerp(q, t) - Vector((0, 0, sag * 4 * t * (1 - t))); m = Mesh()
    for i in range(n): t = (i + .5) / n; c = C(t); e = (C(min(1, t + .02)) - C(max(0, t - .02))).normalized() * (L / n * .42); u = Vector((0, 0, .03)); a = [c - e - s_ * w, c + e - s_ * w, c + e + s_ * w, c - e + s_ * w]; m.add([tuple(v - u) for v in a] + [tuple(v + u) for v in a], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], wood[i % 3 == 1])
    for s in (-1, 1): m.join(tube([tuple(C(i / 14) + s_ * s * w + Vector((0, 0, .62 + .16 * (2 * i / 14 - 1) ** 2))) for i in range(15)], .03, 5, rope)); [m.join(tube([tuple(C(t) + s_ * s * w), tuple(C(t) + s_ * s * w + Vector((0, 0, .63 + .16 * (2 * t - 1) ** 2)))], .016, 4, rope)) for t in [(i + .5) / (n // 2) for i in range(n // 2)]]
    for e in (p, q): [m.join(tube([tuple(e + s_ * s * w - Vector((0, 0, .6))), tuple(e + s_ * s * w + Vector((0, 0, .95)))], .06, 6, wood[0])) for s in (-1, 1)]
    return m
def nabat(w=4.6, h=6.4, face='rock3', dark='dark', trim='rock2'):
    """واجهة منحوتة كواجهات الأنباط: باب بين عمودين، وإفريز، ودرجتان متقابلتان في الأعلى. وجهها إلى ‎-ص، وعمقها داخل الصخر"""
    m = Mesh(); H_ = w / 2; m.join(box(-H_, -.1, 0, H_, .9, h * .8, face)); y = -.1
    for s in (-1, 1): # عمودان بتاجين
        x = s * (H_ - .42); m.join(box(x - .3, y - .22, 0, x + .3, y + .1, .3, trim)); m.join(box(x - .23, y - .16, .3, x + .23, y + .1, h * .52, face)); m.join(prism([(x - .24, 0), (x + .24, 0), (x + .4, .34), (x - .4, .34)], -.24 + y, y + .1, trim), T(0, 0, h * .52) @ Matrix.Rotation(pi / 2, 4, 'X') @ Matrix.Scale(-1, 4, (0, 0, 1)))
    for z, d, hh, mt in ((h * .52 + .34, .3, .2, trim), (h * .52 + .54, .16, .5, face), (h * .52 + 1.04, .34, .16, trim), (h * .52 + 1.2, .26, .1, face)): m.join(box(-H_ - d * .3, y - d, z, H_ + d * .3, y + .1, z + hh, mt))
    zt = h * .52 + 1.3; n = 4; st = (h - zt) / n # درجتان متقابلتان تنزلان إلى الوسط
    for s in (-1, 1):
        for k in range(n): x0 = H_ * (k * .235); m.join(box(min(s * x0, s * H_), y - .02 * k, zt + st * k, max(s * x0, s * H_), y + 1.0, zt + st * (k + 1), face if k % 2 else trim)) if k else m.join(box(min(0, s * H_), y - .02, zt, max(0, s * H_), y + 1.0, zt + st, trim))
    dw, dh = w * .16, h * .3; m.join(box(-dw, y - .03, 0, dw, y + .02, dh, dark)); m.join(box(-dw - .16, y - .12, 0, -dw, y + .05, dh + .02, trim)); m.join(box(dw, y - .12, 0, dw + .16, y + .05, dh + .02, trim)); m.join(box(-dw - .22, y - .16, dh, dw + .22, y + .05, dh + .16, trim)); m.join(prism([(-dw - .28, 0), (dw + .28, 0), (0, .46)], -y - .1, -y + .14, trim), T(0, 0, dh + .16) @ Matrix.Rotation(pi / 2, 4, 'X'))
    for k in range(3): m.join(box(-w * .34 - .16 * k, y - .4 - .3 * k, -.16 * (k + 1), w * .34 + .16 * k, y + .1, -.16 * k, trim))
    return m
def plots(nx=3, ny=3, a=1.5, crop=('leaf', 'leaf2', 'bloom'), edge='rock2', soil='bed', gap=.34, seed=0):
    """أحواض زرع متجاورة بينها سواقٍ"""
    m = Mesh(); r = random.Random(seed)
    for i in range(nx):
        for j in range(ny):
            x, y = (i - (nx - 1) / 2) * (a + gap), (j - (ny - 1) / 2) * (a + gap); m.join(prism([(x - a / 2, y - a / 2), (x + a / 2, y - a / 2), (x + a / 2, y + a / 2), (x - a / 2, y + a / 2)], -.3, .07, edge, soil)); c = crop[(i * 2 + j) % len(crop)]; k = 4
            for p in range(k):
                for q in range(k): m.join(rock(r.uniform(.12, .17), p * 7 + q, 1, c if (p + q) % 4 or c != 'bloom' else 'leaf', .3, 1.0), T(x - a / 2 + a * (p + .5) / k, y - a / 2 + a * (q + .5) / k, .15))
    return m
