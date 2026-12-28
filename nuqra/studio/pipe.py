"""نُقرة | خط الإنتاج: مجسمات العالم ← فرد الإضاءة ← خبزها في Cycles ← ملفات صغيرة للجوال.
كل عالم ملف (dilam.py …) يملأ World ثم ينادي run(). QUICK=1 تجربة سريعة بإضاءة خشنة."""
from forge import *; import numpy as np, subprocess, sys, time, re, hashlib
from mathutils.bvhtree import BVHTree
LOOK = json.loads((ROOT / 'look.json').read_text()); QUICK = bool(os.environ.get('QUICK')); ONLY = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else None
LMAX = 1.7; GRAIN = {'wood', 'straw', 'leaf'}
def webp(f, a, q): # أبطأ ضغطًا وأصغر حجمًا
    from PIL import Image
    Image.fromarray(a if a.ndim == 2 else a[:, :, 2::-1]).convert('RGB').save(str(f), 'WEBP', quality=q, method=6)

def half(a, on): # ظلال القمر ناعمة أصلًا: نصف الدقة يكفيها، والملف ثلثه
    import cv2; return cv2.resize(a, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA) if on else a
def flood(a, m, dark=False):
    """يملأ ما بين جزر الإضاءة: نقطتان بلون أقرب جزيرة فلا يتسرب سواد إلى حواف الأوجه، وما وراءهما تدرّج ناعم يصغر به الملف. dark: وراءهما ظل تام (لصور الشمس، وهو فيها أصغر)"""
    import cv2; from scipy import ndimage
    if m.all() or not m.any(): return a
    d, i = ndimage.distance_transform_edt(~m, return_indices=True)
    if dark: return np.where((d <= 3.2) if a.ndim == 2 else (d <= 3.2)[:, :, None], a[i[0], i[1]], 0).astype(a.dtype)
    f = a.astype(np.float32); w = m.astype(np.float32); L_ = [(f * (w if f.ndim == 2 else w[:, :, None]), w)]
    while min(L_[-1][1].shape) > 2: c, w = L_[-1]; z = (max(1, w.shape[1] // 2), max(1, w.shape[0] // 2)); L_.append((cv2.resize(c, z, interpolation=cv2.INTER_AREA), cv2.resize(w, z, interpolation=cv2.INTER_AREA)))
    o = None
    for c, w in L_[::-1]:
        q = w if c.ndim == 2 else w[:, :, None]; v = c / np.maximum(q, 1e-4); up = v if o is None else cv2.resize(o, w.shape[::-1], interpolation=cv2.INTER_LINEAR); k = np.clip(q * 4, 0, 1); o = v * k + up * (1 - k)
    n = f[i[0], i[1]]; r = np.where((d <= 2.6) if f.ndim == 2 else (d <= 2.6)[:, :, None], n, o); r = np.where(m if f.ndim == 2 else m[:, :, None], f, r); return r.astype(a.dtype) if a.dtype != np.uint8 else np.clip(r + .5, 0, 255).astype(np.uint8)
def calm(a):
    """يمحو حبيبات الخبز ويبقي حدود الظل: شبكة Intel Open Image Denoise المخصصة لصور الإضاءة (pip install pyoidn). الأرض ملساء، والملف أصغر، والعينات أقل"""
    import pyoidn; f = pyoidn.denoise if callable(pyoidn.denoise) else pyoidn.denoise.denoise; g = a.ndim == 2; return np.maximum(f(np.ascontiguousarray(np.repeat(a[:, :, None], 3, 2) if g else a[:, :, :3], np.float32), hdr=True, filter_type='RTLightmap'), 0)[:, :, 0 if g else slice(None)]
def brighten(im, sn):
    """ضوء الأرض: ما بلغ العتمة (تحت الحفر، وشقوق حواف الأودية) يُملأ بلون ما حوله"""
    import cv2; m = im.max(2); dk = cv2.dilate((m < .42 * np.median(m)).astype(np.uint8), np.ones((5, 5), np.uint8)); d2 = cv2.resize(dk, sn.shape[::-1], interpolation=cv2.INTER_NEAREST); return cv2.inpaint(im, dk, 4, cv2.INPAINT_TELEA), cv2.inpaint(sn, d2, 4, cv2.INPAINT_TELEA)

def fine(m, step=.36):
    """يقسّم الأشرطة المرسومة الطويلة قطعًا قصيرة، فتأخذ كل قطعة ضوء البلاطة التي تحتها هي، لا ضوء بلاطة واحدة على طولها"""
    n = Mesh(); n.v = list(m.v)
    for i, f in enumerate(m.f):
        p = m.p[i] if i < len(m.p) else 0; q = [Vector(m.v[k]) for k in f]; nu = nv = 1
        if len(f) == 4: nu = math.ceil(max((q[1] - q[0]).length, (q[2] - q[3]).length) / step); nv = math.ceil(max((q[2] - q[1]).length, (q[3] - q[0]).length) / step)
        if nu * nv < 2: n.f.append(tuple(f)); n.m.append(m.m[i]); n.p.append(p); continue
        o = len(n.v); n.v += [tuple(q[0].lerp(q[1], a / nu).lerp(q[3].lerp(q[2], a / nu), b / nv)) for b in range(nv + 1) for a in range(nu + 1)]; w = nu + 1
        for b in range(nv):
            for a in range(nu): k = o + b * w + a; n.f.append((k, k + 1, k + w + 1, k + w)); n.m.append(m.m[i]); n.p.append(p)
    return n
def heal(a, S, im, sun, small=44., big=44., far=.3, tri=9):
    """رقعة أصغر من أربع نقاط في صورة الضوء (شرفة برج، أو حافة صندوق) تختلط بجارتها في الصورة، وجارتها قد تكون بطن جدار أسود.
    فنعطي كل مثلث فيها ضوء أقرب وجه واضح يشبهه اتجاهًا. S عرض صورة الشمس (sun) بالنقاط، وim صورة الضوء المنعكس: بها نعرف الأسطح المدفونة
    تحت غيرها (لا يصلها شيء) فلا نأخذ منها"""
    from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    vb = np.array(a['vb']); ib = np.array(a['ib']).astype(np.int64).reshape(-1, 3); P = vb[:, :6].copy().view('<u2').reshape(-1, 3) * (float(a['ex']) / 65535); U = vb[:, 16:20].copy().view('<u2').reshape(-1, 2) / 65536 * S; T = U[ib]; e1, e2 = T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]; ar = np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]) / 2
    # الرقعة: كل المثلثات المتصلة في صورة الضوء (رؤوس بالموضع نفسه فيها)
    key = np.unique(np.concatenate([vb[:, :6], vb[:, 16:20]], 1), axis=0, return_inverse=True)[1].ravel(); t = key[ib]; nk = key.max() + 1; g = coo_matrix((np.ones(len(t) * 2), (np.concatenate([t[:, 0], t[:, 1]]), np.concatenate([t[:, 1], t[:, 2]]))), shape=(nk, nk)); lb = connected_components(g, directed=False)[1][t[:, 0]]; A = np.bincount(lb, ar)[lb]
    bad = np.where(A < small)[0]; good = np.where((A >= big) & (ar > tri))[0]
    if not len(bad) or not len(good): return a, 0
    Q = P[ib]; N = np.cross(Q[:, 1] - Q[:, 0], Q[:, 2] - Q[:, 0]); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12; C = Q.mean(1)
    # رقعة صغيرة مجتمعة (طوق كأس، أو وجه جرّة) تأخذ كلها ضوء نقطة واحدة، فلا تظهر قطعًا فاتحة وداكنة
    u_, li = np.unique(lb[bad], return_inverse=True); li = li.ravel(); lo_ = np.full((len(u_), 3), 1e9); hi_ = -lo_; np.minimum.at(lo_, li, Q[bad].min(1)); np.maximum.at(hi_, li, Q[bad].max(1)); one = (np.linalg.norm(hi_ - lo_, axis=1) < .9)[li]; cs = np.zeros((len(u_), 3)); ns = np.zeros((len(u_), 3)); np.add.at(cs, li, C[bad]); np.add.at(ns, li, N[bad]); cs /= np.bincount(li)[:, None]; ln = np.linalg.norm(ns, axis=1)[:, None]; one &= (ln[:, 0] / np.bincount(li) > .8)[li]; C[bad[one]] = cs[li[one]]; N[bad[one]] = (ns / (ln + 1e-12))[li[one]]
    # الوجه الكبير (أرض الساحة) يُؤخذ ضوؤه من أقرب نقطة فيه، لا من وسطه البعيد: نوزّع على كل وجه نقاطًا كل ثلث متر
    ed = np.linalg.norm(Q[good] - np.roll(Q[good], 1, 1), axis=2).max(1); nn = np.clip(np.ceil(ed / .34), 1, 24).astype(int); XP, XU, XN = [], [], []
    for n in np.unique(nn):
        L = [((i + 1 / 3) / n, (j + 1 / 3) / n) for i in range(n) for j in range(n - i)] + [((i + 2 / 3) / n, (j + 2 / 3) / n) for i in range(n - 1) for j in range(n - 1 - i)]; B = np.array([(1 - u - v, u, v) for u, v in L]); G = good[nn == n]
        XP.append(np.einsum('bk,tkc->tbc', B, Q[G]).reshape(-1, 3)); XU.append(np.einsum('bk,tkc->tbc', B, T[G]).reshape(-1, 2)); XN.append(np.repeat(N[G], len(B), 0))
    XP, XU, XN = map(np.concatenate, (XP, XU, XN)); D, J = cKDTree(XP).query(C[bad], k=min(96, len(XP))); near = (XN[J] * N[bad][:, None]).sum(2)
    g = im.max(2) if im.ndim == 3 else im; k = g.shape[0] / S; lum = g[np.clip((XU[:, 1] * k).astype(int), 0, g.shape[0] - 1), np.clip((XU[:, 0] * k).astype(int), 0, g.shape[1] - 1)].astype(np.float32)[J]; like = np.where(near > .72, lum, 0.); lit = like >= .55 * np.sort(like, 1)[:, -8:-7]; sc = near - far * D - (~lit) * 9.
    # من أقرب تسع نقاط نأخذ الوسطى ضوءًا، فلا تأخذ القطعة ظلًا صغيرًا مرّ بجانبها
    R_ = np.arange(len(bad)); nk = min(9, J.shape[1]); o = np.argsort(-sc, 1)[:, :nk]; n_ = np.clip(lit.sum(1), 1, nk); tot = lum + sun[np.clip(XU[:, 1].astype(int), 0, S - 1), np.clip(XU[:, 0].astype(int), 0, S - 1)].astype(np.float32)[J]; tv = np.take_along_axis(tot, o, 1); tv[np.arange(nk)[None] >= n_[:, None]] = 1e9; at = XU[J[R_, o[R_, np.argsort(tv, 1)[R_, (n_ - 1) // 2]]]]
    nv = vb[ib[bad].ravel()].copy(); uv = np.clip(np.round(at / S * 65536), 0, 65535).astype('<u2'); nv[:, 16:20] = np.repeat(uv, 3, 0).view(np.uint8).reshape(-1, 4); ib = ib.copy(); ib[bad] = np.arange(len(vb), len(vb) + 3 * len(bad)).reshape(-1, 3); r = dict(a); r['vb'] = np.concatenate([vb, nv]); r['ib'] = ib.ravel().astype(np.uint32); return r, len(bad)

def healed(a, S, im, sn):
    """المرور الأول يأخذ الضوء من الأوجه الواسعة. ومطبّ كله أوجه صغيرة لا يجد حوله إلا الأرض المدفونة تحته، فتسودّ حلقته:
    ما بقي مظلمًا من الأوجه الناظرة إلى أعلى نأخذ له من الأوجه الأصغر إن كانت أضوأ بوضوح"""
    A, n = heal(a, S, im, sn)
    if not n: return a, 0
    B, _ = heal(a, S, im, sn, tri=3); v0 = len(a['vb']); g = im.max(2) if im.ndim == 3 else im; k = g.shape[0]; lum = lambda q: (lambda uv: g[np.clip((uv[:, 1] * k).astype(int), 0, k - 1), np.clip((uv[:, 0] * k).astype(int), 0, k - 1)].astype(np.float32))(q['vb'][v0::3, 16:20].copy().view('<u2').reshape(-1, 2) / 65536)
    P = A['vb'][v0:, :6].copy().view('<u2').reshape(-1, 3, 3).astype(np.float64); N = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); up = N[:, 2] > .6 * (np.linalg.norm(N, axis=1) + 1e-9); la, lb = lum(A), lum(B); w = np.repeat(up & (la < 85) & (lb > 1.6 * np.maximum(la, 20)), 3)
    A['vb'][v0:][w, 16:20] = B['vb'][v0:][w, 16:20]; return A, n
class World:
    def __init__(s, wid):
        s.id = wid; s.L = LOOK['worlds'][wid]; s.names = [k for k in s.L['mats'] if k != '_']; s.idx = {k + t: i for i, k in enumerate(s.names) for t in ('', '~')}; # الاسم~ : الخامة نفسها بلا ظل
        s.ch = {}; s.size = {}; s.pr = {}; s.ins = []; s.mv = []; s.area = {}; s.lamps = []; s.dc = {}
        js = f'/tmp/{wid}.json'; subprocess.run(['node', str(HERE / 'export.js'), wid, js], check=True); s.D = json.load(open(js)); s.scene = reset()
        for k in s.names: c = s.L['mats'][k]; material(k, c[0], .8, emit=c[6] if len(c) > 6 else 0); thru(k + '~', k)
    def chunk(s, name, size=1024, dens=1): s.size.setdefault(name, size); return s.ch.setdefault(name, Mesh())
    def put(s, name, mesh, M=None, dens=1): m = s.chunk(name); n = len(m.f); m.join(mesh, M); d = s.area.setdefault(name, []); d += [1] * (n - len(d)); d += [dens] * len(mesh.f) # dens: دقة الظل في هذه القطعة
    def decal(s, name, mesh, M=None): # زخرفة ملتصقة بالسطح: لا ترمي ظلًا، وتأخذ ضوء ما تحتها. وتنقطع الخطوط عند طوق الكأس فلا تعبر فوق الحفرة
        n = Mesh(); n.join(mesh, M); q = re.match(r'h(\d+)$', name)
        if q: H = s.D['holes'][int(q[1]) - 1]; c = T(*H['at'], rz=math.radians(H['rot'])) @ Vector(H['cup']); k = [i for i, f in enumerate(n.f) if not any(math.hypot(n.v[j][0] - c.x, n.v[j][1] - c.y) < .3 and abs(n.v[j][2] - c.z) < .06 for j in f)]; n.f, n.m, n.p = [n.f[i] for i in k], [n.m[i] for i in k], [n.p[i] for i in k if i < len(n.p)]
        s.dc.setdefault(name, Mesh()).join(n)
    def stick(s, name, z):
        """ضوء الزخرفة من الملف المخبوز نفسه (z)، فتتغيّر الزخارف دون إعادة الخبز"""
        o = fine(s.dc[name]).obj('d_' + name, 'decals'); o.hide_render = True; vb = z['vb']; q = vb[:, 0:6].copy().view('<u2').reshape(-1, 3).astype(np.float64) / 65535 * float(z['ex']) + np.array(z['lo']); uv = vb[:, 16:20].copy().view('<u2').reshape(-1, 2) / 65536.; V = [Vector(p) for p in q.tolist()]; L = z['ib'].reshape(-1, 3).tolist(); T_ = BVHTree.FromPolygons(V, L, all_triangles=True); me = o.data; U = me.uv_layers.new(name='lm'); from mathutils.geometry import barycentric_transform as bt, closest_point_on_tri
        if name == 'base': # العشب والدروب تُفرد على الأرض كما بُنيت فعلًا، فلا تغوص حوافها فيها
            for v in me.vertices:
                h = T_.ray_cast(Vector((v.co.x, v.co.y, v.co.z + .16)), Vector((0, 0, -1)), .34)
                if h[0] is not None and h[1].z > .5: v.co.z = h[0].z + .02
            me.update()
        for f in me.polygons:
            c = f.center; n = f.normal; h = T_.ray_cast(c + n * .003, -n, .2)
            if h[0] is None: h = T_.find_nearest(c)
            a, b_, d = (V[i] for i in L[h[2]]); w = [Vector((uv[i][0], 1 - uv[i][1], 0)) for i in L[h[2]]]
            for li in f.loop_indices:
                p = me.vertices[me.loops[li].vertex_index].co; r = bt(p, a, b_, d, *w); g = T_.ray_cast(p + n * .003, -n, .2)
                if g[0] is not None and g[2] != h[2]: # فوق السطوح المقوّسة يقع الامتداد في رقعة ضوء أخرى فتظهر قطعة سوداء: نقف عند حافة المثلث
                    q_ = [V[i] for i in L[g[2]]]; e = bt(g[0], *q_, *[Vector((uv[i][0], 1 - uv[i][1], 0)) for i in L[g[2]]])
                    if (e - r).length > .004: r = bt(closest_point_on_tri(p, a, b_, d), a, b_, d, *w)
                U.data[li].uv = (r.x, r.y)
        return o
    def proto(s, name, mesh, sway=0): s.pr[name] = (mesh, sway)
    def inst(s, name, x, y, z=0, rz=0, k=1, tint=0, far=0): s.ins.append((name, x, y, z, rz, k, tint, far))
    def mover(s, hole, i, mesh): s.mv.append((hole, i, mesh))
    def water(s, shapes, z, band=.26, mat='teal'):
        """سطح ماء مستوٍ: ao = البعد عن الضفة (0 عندها، 1 في الوسط) لترسم اللعبة الرغوة"""
        from mathutils.geometry import tessellate_polygon
        v, a, f = s.wt = getattr(s, 'wt', ([], [], []))
        def fill(L, val): # L: حلقات، وval قيمة كل حلقة
            tri = tessellate_polygon([[Vector((*p, 0)) for p in l] for l in L]); fl = [(p, q) for l, q in zip(L, val) for p in l]; o = len(v); v.extend([(p[0], p[1], z) for p, _ in fl]); a.extend([q for _, q in fl])
            for t in tri: A = (fl[t[1]][0][0] - fl[t[0]][0][0]) * (fl[t[2]][0][1] - fl[t[0]][0][1]) - (fl[t[1]][0][1] - fl[t[0]][0][1]) * (fl[t[2]][0][0] - fl[t[0]][0][0]); f.append(tuple(o + i for i in (t if A > 0 else (t[0], t[2], t[1]))))
        for g in (shapes.geoms if hasattr(shapes, 'geoms') else [shapes]):
            ring = lambda r: [p[:2] for p in list(r.coords)[:-1]]; inn = g.buffer(-band, join_style=2); inn = [q for q in (inn.geoms if hasattr(inn, 'geoms') else [inn]) if not q.is_empty]
            fill([ring(g.exterior)] + [ring(h) for h in g.interiors] + [ring(q.exterior) for q in inn], [0] * (1 + len(g.interiors)) + [1] * len(inn)); [fill([ring(q.exterior)] + [ring(h) for h in q.interiors], [1] * (1 + len(q.interiors))) for q in inn]

    # ---------- مشهد بلندر ----------
    def build(s):
        s.o = {}
        for k, m in s.ch.items(): s.o[k] = m.obj('c_' + k, 'chunks')
        for k, o in s.o.items(): # الأسقف التي تختفي أثناء اللعب لا ترمي ظلًا على ما تحتها
            if k.endswith('x'): o.visible_shadow = o.visible_diffuse = False
        s.po = {k: m.obj('p_' + k, 'protos', smooth=40) for k, (m, _) in s.pr.items()}; s.io = []
        for (n, x, y, z, rz, k, *_r) in s.ins: o = bpy.data.objects.new('i', s.po[n].data); coll('insts').objects.link(o); o.matrix_world = T(x, y, z, rz, k); s.io.append(o)
        for o in s.po.values(): o.hide_render = True
        s.mo = []
        for h, i, m in s.mv: o = m.obj(f'm_{h}_{i}', 'movers'); H = s.D['holes'][h]; o.matrix_world = T(*H['at'], rz=math.radians(H['rot'])); o.hide_render = True; s.mo.append(o)
        sk = s.L.get('light', s.L['sky']); sky(sk[0], sk[1], s.L['amb'], sk[2]); q = s.L['sun']; s.sun = sun(q['az'], q['el'], q['color'], q['power'], q['soft'])
        # يستثنى من الإضاءة: القطع المتحركة، والنسخ الأصلية
        c = s.scene.cycles; c.max_bounces = 4; c.diffuse_bounces = 3; c.glossy_bounces = 0; c.transmission_bounces = 0; c.use_denoising = False; c.use_adaptive_sampling = False
        s.scene.view_settings.view_transform = 'Standard'
    def prune(s, far=6, cut=True):
        """يحذف الأوجه التي لا تُرى من أي مكان فوق الأرض: قاع الصناديق، وما التصق بالجدار، وما بين الألواح. الملف أخف، ودقة الظل تذهب إلى ما يُرى.
        الشعاع يخرج من الوجه نحو كل موضع ممكن للكاميرا، ولا يحجبه إلا سطح وجهه إليها. الغرف الداخلية والأسقف التي تُرفع مستثناة"""
        import bmesh; V, F = [], []; KS = [k for k in s.o if not re.search(r'(in|x)$', k)]; n0 = n1 = 0
        for k in KS: b = len(V); me = s.o[k].data; V += [tuple(v.co) for v in me.vertices]; F += [tuple(b + i for i in p.vertices) for p in me.polygons]
        T_ = BVHTree.FromPolygons(V, F); ry = lambda el, az: Vector((cos(az) * cos(el), sin(az) * cos(el), sin(el))); A = [ry(e, TAU * (i / 8 + j * .06)) for j, e in enumerate((.55, 1.1, .16, 1.45)) for i in range(8)]; r = random.Random(3); B = [ry(r.uniform(.1, 1.5), r.uniform(0, TAU)) for _ in range(56)]
        def free(p, d):
            q = p; left = far
            for _ in range(5):
                h = T_.ray_cast(q, d, left)
                if h[0] is None: return True
                if h[1].dot(d) > 0: return False # سطح يقابل الكاميرا فيحجب
                left -= h[3] + .002; q = h[0] + d * .002
                if left <= 0: return True
            return False
        for k in KS:
            me = s.o[k].data; dead = []; vs = me.vertices; me.calc_loop_triangles(); tr = {}
            for t in me.loop_triangles: tr.setdefault(t.polygon_index, []).append(t)
            for p in me.polygons:
                n = p.normal; c = p.center + n * .002; P = [c] + [c.lerp(vs[i].co + n * .002, .84) for i in list(p.vertices)[:6]]
                for t in tr[p.index] if p.area > .06 else (): # السطح الكبير قد يظهر منه طرف: نقاط أكثر بقدر مساحته
                    a, b, e = (vs[i].co for i in t.vertices)
                    for i in range(min(260, int(t.area * 22) + 1)): u, v = (i * .754878 + .3) % 1, (i * .569840 + .7) % 1; u, v = (u, v) if u + v < 1 else (1 - u, 1 - v); P.append(a + (b - a) * u + (e - a) * v + n * .002)
                ok = n.z > -.985 and (any(free(c, d) for d in A if n.dot(d) > .03) or any(free(q, d) for q in P[1:] for d in A[:24] if n.dot(d) > .03) or any(free(q, d) for q in P[:3] for d in B if n.dot(d) > .03))
                if not ok: dead.append(p.index)
            if k == 'base': # الأرض: ما لامس مربعًا ظاهرًا يبقى، فلا تنفتح شقوق عند أسفل الجدران
                gone = set(dead); keep = {i for p in me.polygons if p.index not in gone for i in p.vertices}; dead = [i for i in dead if not any(v in keep for v in me.polygons[i].vertices)]
            n0 += len(me.polygons); n1 += len(dead)
            s.gone = {**getattr(s, 'gone', {}), k: dead}
            if dead and cut: bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[i] for i in dead], context='FACES'); bm.to_mesh(me); bm.free(); me.update()
        return n0, n1
    def sundir(s): q = s.L['sun']; az, el = math.radians(q['az']), math.radians(q['el']); return Vector((sin(az) * cos(el), -cos(az) * cos(el), sin(el)))

    def only(s, room=None):
        """الغرف المخفية (h3in …) قد تقع فوق الأرض الواسعة: لا ترمي ظلًا على العالم، ولا يضيئها إلا مصابيحها"""
        if not hasattr(s, 'own'):
            s.own = {}; bpy.context.view_layer.update()
            for k in [k for k in s.o if k.endswith('in')]: B = [s.o[k].matrix_world @ Vector(c) for c in s.o[k].bound_box]; x0, x1, y0, y1 = min(p.x for p in B), max(p.x for p in B), min(p.y for p in B), max(p.y for p in B); s.own[k] = ((x0, x1, y0, y1), [l for l in s.lamps if x0 - 1 < l.location.x < x1 + 1 and y0 - 1 < l.location.y < y1 + 1])
        for k, o in s.o.items(): o.hide_render = (k != room) if room else k in s.own
        for o in s.io: o.hide_render = bool(room)
        for l in s.lamps: l.hide_render = (l not in s.own[room][1]) if room else any(l in v for _, v in s.own.values())
    def mark(s, near=7):
        """بصمة كل قطعة: مجسمها وما حولها إلى سبعة أمتار. ما لم يتغيّر حوله شيء لا يُعاد خبزه، فتعديل حفرة يعيد خبزها وجاراتها فقط (والأرض معها)"""
        import hashlib; md = lambda *q: hashlib.md5(b''.join(x if isinstance(x, bytes) else repr(x).encode() for x in q)).hexdigest(); s.only()
        gl = md((4, QUICK, s.L['sun'], s.L['amb'], s.L.get('light', s.L['sky']), [s.L['mats'][k][0] for k in s.names])); V = {k: np.array([tuple(v) for v in m.v], np.float32).reshape(-1, 3) for k, m in s.ch.items()}; pr = {k: md(np.array([tuple(v) for v in m.v], np.float32).tobytes(), (m.f, m.m)) for k, (m, _) in s.pr.items()}; out = {}
        for k, m in s.ch.items():
            lo, hi = V[k].min(0)[:2] - near, V[k].max(0)[:2] + near; box = lambda x, y: lo[0] < x < hi[0] and lo[1] < y < hi[1]; q = [gl, k, s.size[k], V[k].tobytes(), (m.f, m.m, s.area.get(k)), [(tuple(l.location), l.data.energy) for l in s.lamps if box(*l.location[:2])]]
            if k not in s.own: q += [V[j][((V[j][:, :2] > lo) & (V[j][:, :2] < hi)).all(1)].tobytes() for j in s.ch if j != k and j not in s.own] + [(pr[i[0]], i[1:6]) for i in s.ins if box(i[1], i[2])]
            out[k] = md(*q)
        return out
    def room(s, p): return next((k for k, ((x0, x1, y0, y1), _) in s.own.items() if x0 < p[0] < x1 and y0 < p[1] < y1), None)

    # ---------- فرد الإضاءة ----------
    def unwrap(s, name):
        o = s.o[name]; me = o.data; vl = bpy.context.view_layer; [x.select_set(False) for x in bpy.context.selected_objects]; o.select_set(True); vl.objects.active = o
        uv = me.uv_layers.new(name='lm'); me.uv_layers.active = uv
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.uv.smart_project(angle_limit=math.radians(50), island_margin=0, area_weight=.3, correct_aspect=False, scale_to_bounds=False); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
        # كثافة أعلى للمسار، وأقل لما لا يُرى من قريب
        d = me.attributes.get('dens'); n = len(me.loops); a = np.empty(n * 2, np.float32); me.uv_layers['lm'].data.foreach_get('uv', a); a = a.reshape(-1, 2)
        if d: fd = np.empty(len(me.polygons), np.float32); d.data.foreach_get('value', fd); lt = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('loop_total', lt); a *= np.repeat(fd, lt)[:, None]
        me.uv_layers['lm'].data.foreach_set('uv', a.ravel()); S = s.size[name] // (2 if QUICK else 1)
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='ADD', margin=1.6 / S, shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT')
    def bake(s, name, spp):
        o = s.o[name]; S = s.size[name] // (2 if QUICK else 1); out = []; vl = bpy.context.view_layer; [x.select_set(False) for x in bpy.context.selected_objects]; o.select_set(True); vl.objects.active = o; W = s.scene.world.node_tree.nodes['Background']
        for kind, n in (('all', spp), ("sun", max(4, spp // 4))):
            im = bpy.data.images.new(f'{name}_{kind}', S, S, alpha=False, float_buffer=True); im.colorspace_settings.name = 'Non-Color'
            for sl in o.material_slots:
                nt = sl.material.node_tree; t = nt.nodes.get('bk') or nt.nodes.new('ShaderNodeTexImage'); t.name = 'bk'; t.image = im; nt.nodes.active = t; t.select = True
            s.scene.cycles.samples = n; W.inputs[1].default_value = 0 if kind == 'sun' else s.L['amb']; hid = [l for l in s.lamps if kind == 'sun' and not l.hide_render]; [setattr(l, 'hide_render', True) for l in hid]
            bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT'} if kind == 'sun' else {'DIRECT', 'INDIRECT'}, target='IMAGE_TEXTURES', use_clear=True, margin=3, margin_type='EXTEND', uv_layer='lm'); [setattr(l, 'hide_render', False) for l in hid]
            a = np.empty(S * S * 4, np.float32); im.pixels.foreach_get(a); out.append(a.reshape(S, S, 4)[::-1, :, :3].copy()); bpy.data.images.remove(im)
        W.inputs[1].default_value = s.L['amb']; return out
    # ---------- تصدير ----------
    def arrays(s, o, lm=True, ao=None):
        me = o.data; me.calc_loop_triangles(); nl = len(me.loops); nv = len(me.vertices); nf = len(me.polygons); g = lambda c, k, n, t=np.float32: (lambda a: (c.foreach_get(k, a), a)[1])(np.empty(n, t))
        co = g(me.vertices, 'co', nv * 3).reshape(-1, 3); lv = g(me.loops, 'vertex_index', nl, np.int32); no = np.empty(nl * 3, np.float32); me.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3); fn = g(me.polygons, 'normal', nf * 3).reshape(-1, 3); fm = g(me.polygons, 'material_index', nf, np.int32); ft = g(me.polygons, 'loop_total', nf, np.int32); lf = np.repeat(np.arange(nf), ft)
        slot = np.array([s.idx[x.material.name] for x in o.material_slots] or [0]); mat = slot[fm[lf]]
        # حواف بارزة: كم ينثني السطح عند كل رأس
        ev = g(me.edges, 'vertices', len(me.edges) * 2, np.int32).reshape(-1, 2); le = g(me.loops, 'edge_index', nl, np.int32); od = np.argsort(le, kind='stable'); ce = np.bincount(le, minlength=len(ev)); st = np.concatenate([[0], np.cumsum(ce)[:-1]]); two = np.where(ce == 2)[0]; f1 = lf[od[st[two]]]; f2 = lf[od[st[two] + 1]]; fc = g(me.polygons, 'center', nf * 3).reshape(-1, 3) if hasattr(me.polygons[0], 'center') else None
        cosv = np.clip((fn[f1] * fn[f2]).sum(1), -1, 1); conv = ((fc[f2] - fc[f1]) * fn[f1]).sum(1) < -1e-6; an = np.where(conv, np.arccos(cosv), 0); w = np.zeros(nv, np.float32); np.maximum.at(w, ev[two, 0], an); np.maximum.at(w, ev[two, 1], an); w = np.clip((w - .25) / .8, 0, 1)
        # نقش السطح: إسقاط على أقرب محور، ومع العروق للخشب والسعف
        P = co[lv]; ax = np.abs(fn[lf]).argmax(1); uv0 = np.where((ax == 2)[:, None], P[:, [0, 1]], np.where((ax == 0)[:, None], P[:, [1, 2]], P[:, [0, 2]])); pa = me.attributes.get('part'); det = [s.L['mats'][x.material.name.rstrip('~')][3] for x in o.material_slots]; gr = np.array([d in GRAIN for d in det] or [0])[fm]
        if pa and gr.any():
            fp = np.empty(nf, np.int32); pa.data.foreach_get('value', fp); lp = fp[lf]; lg = gr[lf]; q = np.where(lg)[0]; q = q[np.argsort(lp[q], kind='stable')]; b = np.concatenate([[0], np.where(np.diff(lp[q]))[0] + 1, [len(q)]])
            for i in range(len(b) - 1):
                k = q[b[i]:b[i + 1]]; X = P[k] - P[k].mean(0); C = X.T @ X; d = np.linalg.eigh(C)[1][:, 2]; d = d / (np.linalg.norm(d) + 1e-9); n = fn[lf[k]]; v = np.cross(n, d); v /= np.linalg.norm(v, axis=1)[:, None] + 1e-6; uv0[k] = np.stack([X @ d + lp[k] * .37, (X * v).sum(1) + lp[k] * .61], 1)
        lo, hi = co.min(0), co.max(0); ex = max(.0015 * 65535, float((hi - lo).max()) * 1.0001); q = np.round((P - lo) / ex * 65535).astype(np.int64)
        n1 = no / (np.abs(no).sum(1)[:, None] + 1e-9); oc = np.where(n1[:, 2:3] < 0, (1 - np.abs(n1[:, [1, 0]])) * np.where(n1[:, :2] >= 0, 1, -1), n1[:, :2]); oc = np.round(oc * 127).astype(np.int64)
        u0 = (np.round(uv0 * 64) * 8).astype(np.int64); u0 -= np.round(u0.mean(0) / 16384).astype(np.int64) * 16384; u0 = ((u0 + 32768) % 65536) - 32768
        if lm: a = np.empty(nl * 2, np.float32); me.uv_layers['lm'].data.foreach_get('uv', a); a = a.reshape(-1, 2); a[:, 1] = 1 - a[:, 1]; u1 = np.minimum(np.round(np.clip(a, 0, 1) * 4096) * 16, 65535).astype(np.int64)
        else: u1 = np.zeros((nl, 2), np.int64)
        A = np.round((ao[lv] if ao is not None else np.ones(nl)) * 255).astype(np.int64); row = np.concatenate([q, mat[:, None], oc, np.round(w[lv] * 255).astype(np.int64)[:, None], A[:, None], u0, u1], 1); uq, inv = np.unique(row, axis=0, return_inverse=True); inv = inv.ravel()
        tr = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('loops', tr); ix = inv[tr].astype(np.uint32); V = len(uq); buf = np.zeros((V, 20), np.uint8)
        buf[:, 0:6] = uq[:, 0:3].astype('<u2').view(np.uint8).reshape(V, 6); buf[:, 6] = uq[:, 3]; buf[:, 7] = uq[:, 7]; buf[:, 8:10] = uq[:, 4:6].astype(np.int8).view(np.uint8).reshape(V, 2); buf[:, 10] = uq[:, 6]; buf[:, 12:16] = uq[:, 8:10].astype('<i2').view(np.uint8).reshape(V, 4); buf[:, 16:20] = uq[:, 10:12].astype('<u2').view(np.uint8).reshape(V, 4)
        return dict(lo=[float(x) for x in lo], ex=float(ex), vb=buf, ib=ix, hi=[float(x) for x in hi])
    def aobake(s, o, others=True):
        """عتمة الزوايا على الرؤوس (للقطع المتحركة والمكررة)"""
        me = o.data; a = me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = a; [x.select_set(False) for x in bpy.context.selected_objects]; was = o.hide_render; o.hide_render = False; o.hide_set(False); o.select_set(True); bpy.context.view_layer.objects.active = o; s.scene.cycles.samples = 24 if QUICK else 96; s.scene.world.light_settings.distance = 1.6
        bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); b = np.empty(len(me.vertices) * 4, np.float32); a.data.foreach_get('color', b); r = np.clip(b.reshape(-1, 4)[:, 0], 0, 1)
        # رأس مغروس في قطعة أخرى (طرف لوح داخل عمود) لا يرى شيئًا، فيسودّ اللوح كله: نقيس من وجه اللوح نفسه، بعيدًا عن طرفه
        bad = np.where(r < .15)[0]
        if len(bad):
            who = set(bad.tolist()); V, F, K, W_ = [], [], [], []
            for p in me.polygons:
                n = p.normal; c = p.center; t = n.orthogonal().normalized() * .008; u = n.cross(t)
                for vi in p.vertices:
                    if vi in who: q = me.vertices[vi].co.lerp(c, .38) + n * .004; k = len(V); V += [tuple(q), tuple(q + t), tuple(q + u)]; F.append((k, k + 1, k + 2)); K.append(vi); W_.append(p.area)
            if not F: o.hide_render = was; return r # رؤوس معتمة لا يستعملها وجه
            m2 = bpy.data.meshes.new('ao2'); m2.from_pydata(V, [], F); m2.update(); o2 = bpy.data.objects.new('ao2', m2); (o.users_collection[0] if o.users_collection else s.scene.collection).objects.link(o2); o2.matrix_world = o.matrix_world.copy(); a2 = m2.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); m2.color_attributes.active_color = a2; o.select_set(False); o2.select_set(True); bpy.context.view_layer.objects.active = o2; m2.materials.append(me.materials[0])
            bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); b2 = np.empty(len(V) * 4, np.float32); a2.data.foreach_get('color', b2); g = np.clip(b2.reshape(-1, 4)[:, 0], 0, 1).reshape(-1, 3).mean(1); K = np.array(K); W_ = np.array(W_) * (g > .02) + 1e-9; top = np.zeros(len(r)); sw = np.zeros(len(r)); np.add.at(top, K, g * W_); np.add.at(sw, K, W_); r[bad] = np.maximum(r[bad], (top / np.maximum(sw, 1e-9))[bad]); bpy.data.objects.remove(o2); bpy.data.meshes.remove(m2)
        o.hide_render = was; return r
    def lit(s):
        """ضوء كل نسخة مكررة: كم ترى من الشمس، وكم ترى من السماء"""
        V, F = [], []; at = [] # at: من أي وجه إلى أي وجه تقع كل نسخة
        for o in [o for k, o in s.o.items() if not k.endswith('in')] + s.io: f0 = len(F); M = np.array(o.matrix_world); me = o.data; c = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', c); c = c.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]; b = len(V); V += c.tolist(); me.calc_loop_triangles(); t = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', t); F += (t.reshape(-1, 3) + b).tolist(); at.append((f0, len(F)))
        at = at[-len(s.io):] if s.io else []; T_ = BVHTree.FromPolygons(V, F, all_triangles=True); sd = s.sundir(); out = []; dirs = [Vector((cos(TAU * i / 7 + j) * cos(e), sin(TAU * i / 7 + j) * cos(e), sin(e))) for j, e in enumerate((.35, .9)) for i in range(7)] + [Vector((0, 0, 1))]
        def free(p, own, soft): # ترى الشمس؟ جسمها هي لا يحجبها عن نفسها (تظليله في اتجاه وجهه)، وورق الشجر يخفّف قليلًا
            w = 1.
            for _ in range(14):
                q = T_.ray_cast(p, sd)
                if q[0] is None: return max(w, .55)
                if not own[0] <= q[2] < own[1]: return 0.
                p = q[0] + sd * .02; w *= .9 if soft else 1.
            return .55
        for (n, x, y, z, rz, k, *_r), o, own in zip(s.ins, s.io, at):
            bb = o.data.vertices; h = max(v.co.z for v in bb) * k if len(bb) < 4000 else 2 * k; sv = 0; sk_ = 0
            for q in (.35, .7, 1.02): p = Vector((x, y, z + h * q)) + sd * (.35 * k + .1); sv += free(p, own, s.pr[n][1] > 0)
            p = Vector((x, y, z + h * 1.02 + .05)); sk_ = sum(T_.ray_cast(p, d)[0] is None for d in dirs) / len(dirs); out.append((sv / 3, .35 + .65 * sk_))
        return out

    def run(s, out=None):
        t0 = time.time(); out = pathlib.Path(out or os.environ.get('OUT') or ROOT / 'worlds' / s.id); out.mkdir(parents=True, exist_ok=True); tmp = pathlib.Path(f'/tmp/raw_{s.id}' + ('_q' if QUICK else '')); tmp.mkdir(exist_ok=True)
        for k, m in s.ch.items(): # الكثافة والأجزاء تُحفظ كصفات على الأوجه
            d = s.area[k]; m.dens = d + [1] * (len(m.f) - len(d))
        s.build(); hid = s.prune() if not os.environ.get('CHECK') else 0; say = lambda *a: print(f'[{time.time() - t0:.0f}s]', *a, flush=True); say('مثلثات', {k: sum(len(p.vertices) - 2 for p in o.data.polygons) for k, o in s.o.items()}, 'نسخ', len(s.ins), 'أوجه لا تُرى حُذفت', hid); meshes = []
        # خامة غير موجودة في look.json تُكشف هنا في ثانية، لا بعد دقائق من الخبز
        lost = {x.material.name for o in [*s.o.values(), *s.mo, *s.po.values()] for x in o.material_slots if x.material.name not in s.idx}
        if lost: raise SystemExit(f'خامات ليست في look.json: {sorted(lost)}')
        if os.environ.get('CHECK'): return say('الخامات كلها موجودة', len(s.idx), {k: v[:6] for k, v in s.mark().items()})
        import cv2, shutil; mk = s.mark(); sf = tmp / 'done.json'; dn = json.loads(sf.read_text()) if sf.exists() else {}; s.only()
        for k in s.o:
            ok = (tmp / f'{k}.npz').exists() and (tmp / f'{k}_i.png').exists()
            if ok and (dn.get(k) == mk[k] or (ONLY and k not in ONLY)): say('جاهز', k); continue
            s.only(k if k in s.own else None)
            s.unwrap(k); al, su = s.bake(k, 16 if QUICK else 32); mk_ = al.max(2) > 0; ind = calm(flood(np.maximum(al - su, 0), mk_)); su = calm(flood(su, mk_, True)); sm = su.max(2) / (s.L['sun']['power'] / pi * max(hexc(s.L['sun']['color']))); S = ind.shape[0]
            lum = np.clip(ind / LMAX, 0, 1) ** (1 / 2.2); im = (cv2.resize(lum, (S // 2, S // 2), interpolation=cv2.INTER_AREA) * 255 + .5).astype(np.uint8); sn = (np.clip(sm, 0, 1) ** (1 / 1.6) * 255 + .5).astype(np.uint8)
            if k == 'base': im, sn = brighten(im, sn) # تحت الحفر وعند حواف الأودية عتمة تامة، فنكمل لون الأرض حتى لا تظهر بقع سوداء
            cv2.imwrite(str(tmp / f'{k}_i.png'), im[:, :, ::-1]); cv2.imwrite(str(tmp / f'{k}_s.png'), sn); a = s.arrays(s.o[k]); np.savez(tmp / f'{k}.npz', **{q: np.array(v) for q, v in a.items()}); dn[k] = mk[k]; sf.write_text(json.dumps(dn)); say('خُبز', k, S, 'رؤوس', len(a['vb']), 'مثلثات', len(a['ib']) // 3)
        fixed_ = 0
        for k in s.dc: np.savez(tmp / f'{k}_d.npz', **{q: np.array(v) for q, v in s.arrays(s.stick(k, np.load(tmp / f'{k}.npz'))).items()})
        for k in [q for k in s.o for q in ([k, k + '_d'] if k in s.dc else [k])]: z = np.load(tmp / f'{k}.npz'); a_ = {q: z[q] for q in z.files}; a_, nh = (a_, 0) if k.endswith('_d') else healed(a_, s.size[k] // (2 if QUICK else 1), cv2.imread(str(tmp / f'{k}_i.png')), cv2.imread(str(tmp / f'{k}_s.png'), cv2.IMREAD_GRAYSCALE)); fixed_ += nh; meshes.append(dict(n=k, kind='chunk', a=a_))
        say('رقع صغيرة أُعطيت ضوء جارتها', fixed_)
        ak = hashlib.md5(repr(sorted(mk.items())).encode() + b''.join(np.array([c for v in o.data.vertices for c in v.co], np.float32).tobytes() + np.array(o.matrix_world, np.float32).tobytes() for o in [*s.mo, *s.po.values()])).hexdigest(); cf = tmp / 'ao.npz'; ca = dict(np.load(cf)) if cf.exists() else {}; ca = ca if str(ca.get('key')) == ak else {'key': np.array(ak)}
        def kept(k, f):
            if k not in ca: ca[k] = np.asarray(f())
            return ca[k]
        def iso(o): s.only(s.room(sum((o.matrix_world @ Vector(c) for c in o.bound_box), Vector()) / 8)); return s.aobake(o) # القطعة تُظلَّل بما حولها في مكانها
        for (h, i, m), o in zip(s.mv, s.mo): meshes.append(dict(n=f'm{h}_{i}', kind='mover', hole=h, mv=i, a=s.arrays(o, False, None if getattr(m, 'noao', 0) else kept(f'm{h}_{i}', lambda: iso(o)))))
        [setattr(o, 'hide_render', True) for o in list(s.o.values()) + s.io] # النسخ الأصلية تُظلَّل وحدها
        for k, o in s.po.items(): meshes.append(dict(n=k, kind='proto', sway=s.pr[k][1], a=s.arrays(o, False, kept('p_' + k, lambda: s.aobake(o))))); o.hide_render = True
        np.savez(cf, **ca)
        if getattr(s, 'wt', None): m = Mesh(); m.add(s.wt[0], s.wt[2], 'teal'); v = np.array(s.wt[0]); lo = v.min(0); ex = max(.0015 * 65535, float((v.max(0) - lo).max()) * 1.0001); buf = np.zeros((len(v), 20), np.uint8); buf[:, 0:6] = np.round((v - lo) / ex * 65535).astype('<u2').view(np.uint8).reshape(-1, 6); buf[:, 7] = np.array(s.wt[1]) * 255; buf[:, 8:10] = 0; meshes.append(dict(n='water', kind='water', a=dict(lo=lo, hi=v.max(0), ex=ex, vb=buf, ib=np.array(s.wt[2], np.uint32).ravel())))
        li = s.lit(); names = list(s.po); I = np.array([[names.index(q[0]), *q[1:8], a, b] for q, (a, b) in zip(s.ins, li)], np.float32) if s.ins else np.zeros((0, 10), np.float32)
        raw = open(tmp / 'raw.bin', 'wb'); H = dict(id=s.id, grain=[s.L['mats'][k][3] in GRAIN for k in s.names], lmax=LMAX, sun=[*s.sundir()], meshes=[], inst=len(I)); off = 0
        def w(b): nonlocal off; raw.write(b); o = off; off += len(b); return [o, len(b)]
        for m in meshes: a = m['a']; H['meshes'].append(dict(n=m['n'], kind=m['kind'], hole=m.get('hole'), mv=m.get('mv'), sway=m.get('sway', 0), lo=[float(x) for x in a['lo']], hi=[float(x) for x in a['hi']], ex=float(a['ex']), v=w(a['vb'].tobytes()), i=w(a['ib'].astype('<u4').tobytes())))
        H['ins'] = w(I.astype('<f4').tobytes()); raw.close(); [webp(out / f'{k}_{q}.webp', half(cv2.imread(str(tmp / f'{k}_{q}.png'), cv2.IMREAD_UNCHANGED), q == 's' and s.L.get('night')), 62 if q == 'i' or s.L.get('night') else 38) for k in s.o for q in 'is']; (tmp / 'raw.json').write_text(json.dumps(H)); subprocess.run(['node', str(HERE / 'pack.js'), str(tmp), str(out)], check=True)
        try: r_ = subprocess.run([sys.executable, str(HERE / 'zop.py'), str(out)], capture_output=True, text=True); say(r_.stdout.strip() or r_.stderr.strip()[-200:])
        except OSError as e: say('بلا ضغط إضافي', e)
        say('تم', f"{sum(f.stat().st_size for f in out.iterdir()) / 1048576:.2f} م.ب")
