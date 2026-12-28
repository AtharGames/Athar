"""نُقرة | يبني شكل الحفرة المفصّل فوق أشكال التصادم: المسار والحواف والقواعد والحفرة والقطع المتحركة"""
from forge import *; from parts import *
from shapely.geometry import Polygon, MultiPolygon, Point, LineString
from shapely.ops import unary_union
CUP = .215
def rings(g):
    if g.is_empty: return []
    gs = g.geoms if hasattr(g, 'geoms') else [g]
    return [([p[:2] for p in list(q.exterior.coords)[:-1]], [[p[:2] for p in list(h.coords)[:-1]] for h in q.interiors]) for q in gs if q.area > 1e-4]
def ccw(p): return p if sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p))) > 0 else p[::-1]
def rim(h=.24, t=.16, d=.1):
    a = t / 2; return [(a, -d), (a, h - .07), (a * .82, h - .025), (a * .42, h), (-a * .42, h), (-a * .82, h - .025), (-a, h - .07), (-a, -d)]
def plane(z): return lambda x, y: z['z'] + z.get('gx', 0) * (x - z.get('x', 0)) + z.get('gy', 0) * (y - z.get('y', 0))
def cap_end(m, x, y, z, h, r, mat, d=.1): m.join(lathe([(r, -d), (r, h - .07), (r * .82, h - .025), (r * .42, h), (.004, h + .002)], 12, mat, cap=False), T(x, y, z))

class Hole:
    """h: وصف الحفرة من export.js. يخرج s.fix (ثابت، بإحداثيات الحفرة) و s.mv[i] (متحرك)"""
    def __init__(s, h, ground=-.46): s.trip = [a for a in h['art'] if a.get('trip')]; s.k0 = max([a['g'] for a in s.trip] + [-1]) + 1; s.h = {**h, 'art': [{**a, 'g': a['g'] - s.k0 if a['g'] >= 0 else -1} for a in h['art'] if not a.get('trip')], 'movers': h['movers'][s.k0:]}; s.mt = [Mesh() for _ in range(s.k0)]; s.fix = Mesh(); s.dec = Mesh(); s.mv = [Mesh() for _ in s.h['movers']]; s.ground = ground; s.done = set(); s.M = T(*h['at'], rz=math.radians(h['rot']))
    def arts(s, **k): return [a for a in s.h['art'] if all(a.get(q) == v for q, v in k.items())]
    def lanes(s, skins=('lane',), top='lane', ped='ped', tags=None, base=None):
        """أرضيات مستوية: سطح أملس، وتحتها قاعدة طين واحدة متصلة"""
        c = s.h['cup']; by = {}
        for a in s.h['art']:
            if a['t'] != 'floor' or a['g'] != -1 or a['skin'] not in skins or (tags and a.get('tag') not in tags): continue
            z = plane(a['z']); P = Polygon(ccw(a['pts']), a['holes'])
            if P.contains(Point(c[0], c[1])) and abs(z(c[0], c[1]) - c[2]) < .05: P = P.difference(Point(c[0], c[1]).buffer(CUP + .046, 24)); s.cup() # الأرض تبدأ من تحت الطوق الذهبي، فلا يعتم ما حوله
            for ex, ho in rings(P): s.fix.join(prism(ex, lambda x, y: z(x, y) - .05, z, top, top, ho))
            if ped: by.setdefault(json.dumps(a['z'], sort_keys=True), []).append(Polygon(ccw(a['pts']), a['holes']))
        for zk, L in by.items():
            zq = plane(json.loads(zk)); up1 = lambda x, y: zq(x, y) - .05; up2 = lambda x, y: zq(x, y) - .012
            U = unary_union([p.buffer(.004) for p in L]).buffer(.172, join_style=1, quad_segs=3).simplify(.004); U = U.difference(Point(c[0], c[1]).buffer(CUP + .02, 24)) if U.contains(Point(c[0], c[1])) and abs(zq(c[0], c[1]) - c[2]) < .05 else U; g = s.ground if base is None else base
            for ex, ho in rings(U):
                s.fix.join(prism(ex, up1, up2, ped, ped, ho)); q = rings(Polygon(ex, ho).buffer(-.035)); [s.fix.join(prism(e, g, up1, ped, ped, hh)) for e, hh in q]
        return s
    def cup(s):
        x, y, z = s.h['cup']; s.fix.join(lathe([(CUP + .055, z + .001, 'gold'), (CUP + .05, z + .006, 'gold'), (CUP, z + .006, 'gold'), (CUP - .003, z - .05, 'cup'), (CUP - .003, z - .34, 'cup'), (.002, z - .34, 'cup')], 36, 'cup', cap=False), T(x, y, 0)); return s
    def open(s):
        """الكأس مفتوح دائمًا: أي سطح يمر داخله (سقف البيت الذي تحته مثلًا) يُقص منه قرص"""
        from mathutils.geometry import tessellate_polygon
        x, y, z = s.h['cup']; D = Point(x, y).buffer(CUP + .02, 6); m = s.fix; F, K = [], []; cut = 0
        for f, mt in zip(m.f, m.m):
            P = [m.v[i] for i in f]; lo, hi = min(p[2] for p in P), max(p[2] for p in P); box_ = min(p[0] for p in P) < x + .2 and max(p[0] for p in P) > x - .2 and min(p[1] for p in P) < y + .2 and max(p[1] for p in P) > y - .2
            A = Polygon([(p[0], p[1]) for p in P]) if box_ and mt not in ('cup', 'gold') and hi > z - .336 and lo < z - .012 else None
            if A is None or not A.is_valid or A.area < 1e-5 or not A.intersects(D): F.append(f); K.append(mt); continue
            n = Vector((0, 0, 0)); [n.__iadd__(Vector(P[i - 1]).cross(Vector(P[i]))) for i in range(len(P))]; o = Vector(P[0]); at = lambda a, b: o.z - (n.x * (a - o.x) + n.y * (b - o.y)) / n.z; cut += 1
            for ex, ho in rings(A.difference(D)):
                L = [ex] + ho; fl = [q for l in L for q in l]; b = len(m.v); m.v.extend([(q[0], q[1], at(*q)) for q in fl])
                for t in tessellate_polygon([[Vector((q[0], q[1], 0)) for q in l] for l in L]):
                    i, j, k = t; up = (fl[j][0] - fl[i][0]) * (fl[k][1] - fl[i][1]) - (fl[j][1] - fl[i][1]) * (fl[k][0] - fl[i][0]) > 0; F.append(tuple(b + q for q in (t if up == (n.z > 0) else t[::-1]))); K.append(mt)
        m.f, m.m = F, K; return cut
    def rims(s, mat='rim', skins=('wall',), inlay='inlay', g=-1, d=.1):
        """الحواف: مقطع مدوّر ملوّن، وخط زخرفة رفيع بجانبه على المسار المستوي (لا على خشب المقافز والأدراج)"""
        m = s.fix if g < 0 else s.mv[g]
        for a in s.h['art']:
            if a['t'] != 'wall' or a['g'] != g or a['skin'] not in skins: continue
            m.join(sweep(rim(a['h'], a['th'], d), a['pts'], mat, closed=a['closed']))
            if not a['closed']: [cap_end(m, *a['pts'][i], a['h'], a['th'] / 2, mat, d) for i in (0, -1)]
            if inlay and a.get('inn') and max(p[2] for p in a['pts']) - min(p[2] for p in a['pts']) < .12: e = -(a['th'] / 2 + .13) * a['inn']; (s.dec if g < 0 else m).join(sweep([(e + .022, .003), (e - .022, .003)], a['pts'], inlay, closed=a['closed']))
        return s
    def tee(s, a='inlay', b='gold'):
        x, y, z = s.h['tee']; m = s.dec
        for i in range(8): # نجمة ثمانية عند نقطة البداية
            A = TAU * i / 8; p = [(cos(A - .2) * .2, sin(A - .2) * .2), (cos(A) * .36, sin(A) * .36), (cos(A + .2) * .2, sin(A + .2) * .2)]; m.add([(x + q[0], y + q[1], z + .003) for q in p], [(0, 1, 2)], a if i % 2 == 0 else b)
        m.join(lathe([(.455, .003), (.42, .003)], 40, a, cap=False), T(x, y, z)); return s
    def planks(s, a, mat='wood2', legs='wood', step=.26, th=.055, over=.05):
        """جسر أو لوح قفز: ألواح خشب منفصلة تتبع السطح"""
        P = a['P']; mid = [(Vector(r[0]) + Vector(r[-1])) / 2 for r in P]; wd = [(Vector(r[-1]) - Vector(r[0])) for r in P]; L = [0]
        for i in range(1, len(mid)): L.append(L[-1] + (mid[i] - mid[i - 1]).length)
        n = max(1, round(L[-1] / step)); at = lambda u: next(((mid[i - 1].lerp(mid[i], (u - L[i - 1]) / (L[i] - L[i - 1])), wd[i - 1].lerp(wd[i], (u - L[i - 1]) / (L[i] - L[i - 1]))) for i in range(1, len(L)) if u <= L[i] + 1e-6), (mid[-1], wd[-1]))
        m = s.fix if a['g'] < 0 else s.mv[a['g']]; rnd = random.Random(3)
        for k in range(n):
            c0, w0 = at(L[-1] * k / n + .012); c1, w1 = at(L[-1] * (k + 1) / n - .012); e = over + rnd.uniform(-.03, .03); f = lambda c, w, q: c + w * q * (.5 + e / w.length); A, B, C_, D = f(c0, w0, -1), f(c0, w0, 1), f(c1, w1, 1), f(c1, w1, -1); d = Vector((0, 0, -th))
            m.add([A + d, B + d, C_ + d, D + d, A, B, C_, D], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat if k % 3 else 'wood')
        q_ = len(P[0]); F = [tuple(Vector(p) + Vector((0, 0, -th - .006))) for r in P for p in r]; f_ = [(i * q_ + j, (i + 1) * q_ + j, (i + 1) * q_ + j + 1, i * q_ + j + 1) for i in range(len(P) - 1) for j in range(q_ - 1)]; n_ = (Vector(F[f_[0][1]]) - Vector(F[f_[0][0]])).cross(Vector(F[f_[0][3]]) - Vector(F[f_[0][0]])).z
        m.add(F, f_ if n_ > 0 else [t[::-1] for t in f_], 'wood') # فرش تحت الألواح: لا يظهر بينها فراغ
        for q in (-.3, .3) if legs else (): m.join(tube([tuple(mid[i] + wd[i] * q + Vector((0, 0, -th - .05))) for i in range(len(mid))], .05, 6, legs))
        if legs:
            for i in (len(mid) // 2, len(mid) - 1):
                for q in (-.36, .36):
                    c = mid[i] + wd[i] * q
                    if c.z - s.ground > .3: m.join(tube([(c.x, c.y, s.ground), (c.x, c.y, c.z - .06)], .05, 7, legs))
        return s

    def deck(s, a, top='lane', side='ped', base=None, edge=None, th=None):
        """سطح ممر منحنٍ (path/patch): وجه أملس، وجانباه نازلان إلى الأرض أو بسماكة محددة"""
        P = a['P']; m = s.fix if a['g'] < 0 else s.mv[a['g']]; n = len(P); k = len(P[0]); up = (P[1][0][0] - P[0][0][0]) * (P[0][1][1] - P[0][0][1]) - (P[1][0][1] - P[0][0][1]) * (P[0][1][0] - P[0][0][0]) > 0; g = s.ground if base is None else base; v = [p for r in P for p in r]
        f = [(i * k + j, (i + 1) * k + j, (i + 1) * k + j + 1, i * k + j + 1) if up else (i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j) for i in range(n - 1) for j in range(k - 1)]; m.add(v, f, top if isinstance(top, str) else [top(*[sum(v[q][c] for q in t) / 4 for c in range(3)]) for t in f]); lo = (lambda p: p[2] - th) if th else (lambda p: g)
        def skirt(L, flip):
            q = []; [q.extend([(p[0], p[1], p[2]), (p[0], p[1], min(p[2] - .02, lo(p)))]) for p in L]; m.add(q, [((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) if flip else (2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1)) for i in range(len(L) - 1)], side)
        E = edge or 'abcd'
        if 'a' in E: skirt([r[0] for r in P], up)
        if 'b' in E: skirt([r[-1] for r in P], not up)
        if 'c' in E: skirt(P[0], not up)
        if 'd' in E: skirt(P[-1], up)
        if th: m.add([(p[0], p[1], p[2] - th) for p in v], [t[::-1] for t in f], side)
        return s
    def mound(s, a, mat='lane', n=28, k=6, ring='gold'):
        """مطب بيضوي مرسوم على المسار: من ارتفاعات التصادم نفسها، وحدّه بيضوي لا مربع"""
        P = a['P']; R0, C0 = len(P), len(P[0]); p00, p10, p01 = Vector(P[0][0]), Vector(P[-1][0]), Vector(P[0][-1]); X, Y = p10 - p00, p01 - p00; m = s.fix if a['g'] < 0 else s.mv[a['g']]
        def at(u, v): i, j = min(R0 - 2, max(0, int(u * (R0 - 1)))), min(C0 - 2, max(0, int(v * (C0 - 1)))); a_, b_ = u * (R0 - 1) - i, v * (C0 - 1) - j; return (P[i][j][2] * (1 - a_) + P[i + 1][j][2] * a_) * (1 - b_) + (P[i][j + 1][2] * (1 - a_) + P[i + 1][j + 1][2] * a_) * b_
        V = []; 
        for r in range(k + 1):
            for q in range(n): t = r / k; u, v = .5 + .5 * t * cos(TAU * q / n), .5 + .5 * t * sin(TAU * q / n); w = p00 + X * u + Y * v; V.append((w.x, w.y, at(u, v) + (.004 if r < k else .001)))
        up = X.x * Y.y - X.y * Y.x > 0; F = [((r * n + q, (r + 1) * n + q, (r + 1) * n + (q + 1) % n, r * n + (q + 1) % n) if up else (r * n + q, r * n + (q + 1) % n, (r + 1) * n + (q + 1) % n, (r + 1) * n + q)) for r in range(k) for q in range(n)]; m.add(V, F, mat); [m.add([(x, y, z + .003) for r in (t, t - .06) for q in range(n) for u, v in [(.5 + .5 * r * cos(TAU * q / n), .5 + .5 * r * sin(TAU * q / n))] for x, y, z in [((p00 + X * u + Y * v).x, (p00 + X * u + Y * v).y, at(u, v) + .004)]], [((q, (q + 1) % n, n + (q + 1) % n, n + q) if up else (q, n + q, n + (q + 1) % n, (q + 1) % n)) for q in range(n)], ring) for t in (.97, .66)] if ring else None; return s
    def slab(s, a, top, side='wood', th=.12, lines=None):
        """أرضية مستوية أو مائلة بسماكة، من شكل التصادم مباشرة (للقطع المتحركة والعلية)"""
        z = plane(a['z']); m = s.fix if a['g'] < 0 else s.mv[a['g']]; c = s.h['cup']; P = Polygon(ccw(a['pts']), a['holes']); hit = a['g'] < 0 and P.contains(Point(c[0], c[1])) and abs(z(c[0], c[1]) - c[2]) < .05
        if hit: P = P.difference(Point(c[0], c[1]).buffer(CUP + .046, 24)); s.cup() # الأرض تبدأ من تحت الطوق الذهبي، فلا يعتم ما حوله
        for ex, ho in rings(P): m.join(prism(ex, lambda x, y: z(x, y) - th, z, side, top, ho))
        return s
