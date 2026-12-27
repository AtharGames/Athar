"""نُقرة | أرض العالم: لوح مقطوع من طبيعة المكان، بارتفاعات حقيقية، ومصطبة مستوية تحت كل حفرة، وطبقات تظهر من الجوانب"""
from pipe import *; from course_art import *
def sm(a, b, x): t = max(0., min(1., (x - a) / (b - a))); return t * t * (3 - 2 * t)
def smax(a, b, k=.6): h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * .25
def super_(rx, ry, n=4, wob=.0, seed=0, k=96): # حد اللوح: مستطيل مدوّر متموج
    P = []
    for i in range(k): a = TAU * i / k; c, s = cos(a), sin(a); r = (abs(c) ** n + abs(s) ** n) ** (-1 / n) * (1 + wob * (sin(a * 3 + seed) * .5 + sin(a * 7 + seed * 2) * .3 + sin(a * 13 + seed) * .2)); P.append((rx * r * c, ry * r * s))
    return P
class Land:
    """natural(x, y) ارتفاع الطبيعة. pads: {رقم الحفرة: فرق أرضها عن مسارها}، وdig(x, y) حفر تحت الأحواض"""
    def __init__(s, holes, outline, natural, pads=None, gz=-.46, margin=.75, blend=2.2, rings=46, dig=None, mat='sand', center=(0, 0), roads=None, cut=(.75, 1.15, 1.0)):
        s.H = holes; s.out = outline; s.nat = natural; s.foot = []; pads = pads or {}
        for i, h in enumerate(holes):
            L = [Polygon(ccw([p[:2] for p in a['pts']])) for a in h.h['art'] if a['t'] == 'floor' and a['g'] == -1 and abs(a['pts'][0][0]) < 45] + [Polygon([r[0][:2] for r in a['P']] + [r[-1][:2] for r in a['P']][::-1]).buffer(0) for a in h.h['art'] if a['t'] == 'patch' and a['g'] == -1 and abs(a['P'][0][0][0]) < 45]
            U = unary_union([q.buffer(.01) for q in L]).buffer(.25); W_ = lambda g: Polygon([tuple((h.M @ Vector((x, y, 0)))[:2]) for x, y in g.exterior.coords]); U = unary_union([W_(g) for g in (U.geoms if hasattr(U, 'geoms') else [U])]); s.foot.append((U, h.h['at'][2] + pads.get(i, gz)))
        R_ = np.array(roads) if roads else None; k = len(outline); cx, cy = center; v = [(cx, cy)]; 
        for r in range(1, rings + 1): t = r / rings; v += [(cx + (x - cx) * t, cy + (y - cy) * t) for x, y in outline]
        def hz(x, y):
            z = natural(x, y); W, Z, S = 1, 0, 0
            for g, pz in s.foot:
                d = g.distance(Point(x, y)) - margin
                if d < blend: w = 1 - sm(0, blend, d); W *= 1 - w; Z += pz * w; S += w
            z = z * W + (Z / S) * (1 - W) if S else z
            if R_ is not None: z = min(z, float((R_[:, 2] - cut[0] + np.maximum(np.hypot(R_[:, 0] - x, R_[:, 1] - y) - cut[1], 0) * cut[2]).min())) # درب محفور في الجبل تحت كل مسار
            return z - (dig(x, y) if dig else 0)
        V = [(x, y, hz(x, y)) for x, y in v]; F = [(0, 1 + i, 1 + (i + 1) % k) for i in range(k)]
        for r in range(rings - 1): a = 1 + r * k; F += [(a + i, a + k + i, a + k + (i + 1) % k, a + (i + 1) % k) for i in range(k)]
        s.edge = V[-k:]; M_ = Mesh(); M_.add(V, F, [mat] * len(F) if isinstance(mat, str) else [mat(*[sum(V[i][c] for i in f) / len(f) for c in range(3)], (Vector(V[f[1]]) - Vector(V[f[0]])).cross(Vector(V[f[2]]) - Vector(V[f[0]])).normalized().z) for f in F]); s.mesh = M_
        tri = [t for f in F for t in ([f] if len(f) == 3 else [(f[0], f[1], f[2]), (f[0], f[2], f[3])])]; s.bvh = BVHTree.FromPolygons([Vector(p) for p in V], tri, all_triangles=True); s.poly = Polygon(outline)
    def z(s, x, y): h = s.bvh.ray_cast(Vector((x, y, 60)), Vector((0, 0, -1))); return h[0].z if h[0] is not None else -.46
    def nz(s, x, y): h = s.bvh.ray_cast(Vector((x, y, 60)), Vector((0, 0, -1))); return h[1].z if h[0] is not None else 1
    def clear(s, x, y, r=.5): return s.poly.buffer(-.4).contains(Point(x, y)) and all(g.distance(Point(x, y)) > r for g, _ in s.foot)
    def sides(s, mats, depths, seed=0, tuck=.0, lo=None):
        """جوانب اللوح: طبقات متموجة. mats من أعلى إلى أسفل، وdepths أعماقها تحت أخفض حافة. lo: ارتفاع يُحسب منه إن قطع الحافةَ وادٍ عميق"""
        m = Mesh(); n = len(s.edge); cutd = lo is not None; lo = min(p[2] for p in s.edge) if lo is None else lo; f0 = lambda k, i: s.edge[i][2] if k == 0 else (lambda x, y: lo - depths[k - 1] + (0 if k == len(mats) else .22 * sin(x * .22 + k * 1.7 + seed) + .17 * sin(y * .31 + k) + .1 * sin(x * .7 - y * .4 + k)) + (s.edge[i][2] - lo) * max(0, .55 - .22 * k))(s.edge[i][0], s.edge[i][1])
        f = (lambda k, i: min(f0(k, i), s.edge[i][2] - .16 * k)) if cutd else f0
        for k, mt in enumerate(mats): q = 1 - .003 * k - tuck * k; g = Mesh(); g.v = [(p[0] * q, p[1] * q, f(k + 1, i)) for i, p in enumerate(s.edge)] + [(p[0] * q, p[1] * q, f(k, i) + (.05 if k else 0)) for i, p in enumerate(s.edge)]; g.f = [(j, (j + 1) % n, (j + 1) % n + n, j + n) for j in range(n)]; g.m = [mt] * n; m.join(g)
        return m
    def trail(s, W, ctrl, w=.55, seed=0, mat='path', stone='stone', chunk='base', bed=()):
        """درب بين الحفر يتبع الأرض، وحصى على أطرافه"""
        r = random.Random(seed); P = []; n = 9
        for i in range(len(ctrl) - 1):
            a, b_, c, d = (Vector((*ctrl[max(0, min(len(ctrl) - 1, i + q))], 0)) for q in (-1, 0, 1, 2))
            for k in range(n): t = k / n; P.append(.5 * ((2 * b_) + (c - a) * t + (2 * a - 5 * b_ + 4 * c - d) * t * t + (3 * b_ - a - 3 * c + d) * t ** 3))
        run = []
        def out():
            if len(run) > 1 and mat: m = Mesh(); m.add([Vector((v.x, v.y, s.z(v.x, v.y) + .012)) for q_ in run for v in q_], [(j * 4 + e, j * 4 + e + 1, j * 4 + e + 5, j * 4 + e + 4) for j in range(len(run) - 1) for e in range(3)], mat); W.decal(chunk, m)
            run.clear()
        for i in range(len(P) - 1):
            d = (P[i + 1] - P[i]).normalized(); s_ = Vector((-d.y, d.x, 0)); k = w * (.8 + .25 * sin(i * .9 + seed) + .12 * sin(i * 2.3)); ok = s.clear(P[i].x, P[i].y, .3 + w)
            if ok: run.append([P[i] + s_ * k, P[i] + s_ * k * .5, P[i] - s_ * k * .5, P[i] - s_ * k])
            else: out()
            for e in ((-1, 1) if not mat else (r.choice((-1, 1)),)) if ok and stone and r.random() < (.85 if not mat else .5) else (): v = P[i] + s_ * e * k * r.uniform(1.0, 1.25); W.inst(stone, v.x, v.y, s.z(v.x, v.y), r.uniform(0, 6), r.uniform(.3, .62) if not mat else r.uniform(.22, .55), r.uniform(-1, 1), 1)
        out()
def merlons(pts, z, step=.46, t=.16, mat='mud', cap='jass', closed=False, w=.3, h=.17):
    """شرفات مدرّجة على رأس الجدار، وطرفها جص أبيض"""
    m = Mesh(); P = [Vector((p[0], p[1], 0)) for p in pts]; P = P + P[:1] if closed else P
    for a, b in zip(P, P[1:]):
        L = (b - a).length; n = max(1, round(L / step)); d = (b - a) / L; rz = math.atan2(d.y, d.x)
        for i in range(n): c = a + d * (L * (i + .5) / n); q = box(-w / 2, -t / 2, 0, w / 2, t / 2, h, mat); q.join(box(-w * .22, -t / 2, h, w * .22, t / 2, h * 2, cap)); m.join(q, T(c.x, c.y, z, rz=rz))
    return m
def mudwall(pts, z0, h, t=.3, mat='mud', closed=False, taper=.14): return sweep([(t / 2 + taper, 0), (t / 2, h), (-t / 2, h), (-t / 2 - taper, 0)], [(p[0], p[1], z0) for p in pts], mat, closed=closed)
def dolab(top, R, rmax): # حزوز الدولاب وخطوط الطلاء عليه، وقطرات طلاء سائلة على حافته
    m = Mesh(); r = R + 1.6; k = 0
    while r < rmax - 1: # تتباعد الحزوز كلما ابتعدنا
        w = .5 if k % 3 == 1 else .16; m.join(lathe([(r + w, top + .02), (r + w * .5, top + .05), (r, top + .02)], 120, ('rim', 'gold', 'lane')[k % 3], cap=False)); r += 2.3 + .5 * k; k += 1
    rn = random.Random(int(R * 7)); n = 64; H = [.5 + 1.5 * rn.random() ** 2 for _ in range(n)]
    for i in range(n): # القطرة: لسان طلاء ينزل على الحافة
        a = TAU * (i + .5 * rn.random()) / n; w = .55 + .9 * rn.random(); h = H[i]; m.join(box(-w / 2, -.14, -h, w / 2, .16, .1, 'rim'), T(rmax * cos(a), rmax * sin(a), top - .5, rz=a + pi / 2))
    return m
