# ورشة قطع بلندر المشتركة: يستعملها كل سكربت خريطة في هذا المجلد (rijal وnature وdilam وimam)
#   لوحة الألوان 1024: 8×8 وحدات. التفاصيل تُبنى مجسّمة وتُصوَّر من فوق، ثم تلبسها قطع قليلة المثلثات. كل لوحة فيها خانة white للألوان الصريحة
#   محاور بلندر: z للأعلى والواجهة نحو -y. في اللعبة: y للأعلى والواجهة نحو +z.
#   الحد الأسود (ink) غلاف مقلوب داخل القطعة نفسها، لونه 0,0,0 علامةً عليه، فترسم القطعة بحدّها مرة واحدة.
#   الملف مضغوط gzip وداخله: طول الرأس (uint32)، ثم JSON {img:[بداية, طول], p:{اسم:{k مقياس, v رؤوس, i فهارس, o بداية, h ارتفاع}}}، ثم البيانات:
#   position int16×3 ثم normal int8×3 ثم color uint8×3 (sRGB) ثم uv uint16×2 ثم index uint16، كل كتلة محاذاة إلى 4.
#   QUICK=1 عينات قليلة   NOSHEET=1 بلا إعادة اللوحة   BLEND=ملف.blend يحفظ القطع للفحص
import bpy, bmesh, math, random, struct, json, time, sys, os, gzip
import numpy as np
from mathutils import Vector, Matrix
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__)); TMP = os.environ.get('TMP_KIT', '/tmp/kit-' + os.path.basename(sys.argv[0]).replace('.py', '')); os.makedirs(TMP, exist_ok=True); QUICK = bool(os.environ.get('QUICK'))
R = random.Random(7)
lin = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
def rgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
def vary(c, k=.06): q = 1 + R.uniform(-k, k); return tuple(max(0, min(1, v * q)) for v in c)
def mix(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b))
STONE = [rgb(h) for h in ('#9C8570', '#89766A', '#AC8F72', '#928071', '#B99C7E', '#83736A', '#A28C7A')]; MORT = rgb('#4A3B33'); QZ = [rgb(h) for h in ('#FFF6E3', '#F5EAD4', '#FFFDF4')]
WOOD, WOOD2, WOOD3 = rgb('#9A6238'), rgb('#6E4425'), rgb('#B97F40'); TEAL, RED, YEL, BLUE, GRN = rgb('#35A096'), rgb('#E8593F'), rgb('#F7C94B'), rgb('#3F9FD6'), rgb('#4E9B47'); DARK, CLAY, CREAM = rgb('#35261F'), rgb('#D9B07A'), rgb('#FFF6E3'); W1 = (1, 1, 1)

# ---------------------------------------------------------------- لوحة الألوان: 8×8 وحدات، 128 بكسل للوحدة. y من أعلى
CELL = {}
class Sheet:
    def __init__(s): s.v, s.f, s.c = [], [], []
    def face(s, p, c): s.f.append(list(range(len(s.v), len(s.v) + len(p)))); s.v += [(x, 8 - y, z) for x, y, z in p][::-1]; s.c.append(c)
    def block(s, x0, y0, x1, y1, c, t=.06, i=.03, z=0, j=0):   # حجر أو لوح بحواف مشطوفة
        q = lambda: R.uniform(-j, j); i = min(i, (x1 - x0) * .4, (y1 - y0) * .4); B = [(x0 + q(), y0 + q()), (x1 + q(), y0 + q()), (x1 + q(), y1 + q()), (x0 + q(), y1 + q())]; F = [(B[0][0] + i, B[0][1] + i), (B[1][0] - i, B[1][1] + i), (B[2][0] - i, B[2][1] - i), (B[3][0] + i, B[3][1] - i)]
        s.face([(x, y, z + t) for x, y in F], c)
        for k in range(4): m = (k + 1) % 4; s.face([(*B[k], z), (*B[m], z), (*F[m], z + t), (*F[k], z + t)], c)
    def poly(s, p, c, z=.02): s.face([(x, y, z) for x, y in p], c)
    def tri(s, x, y, w, h, c, t=.05, z=0):   # مثلث مرو بارز، قاعدته عند y ورأسه لأعلى
        a, b, d = (x - w / 2, y), (x + w / 2, y), (x, y - h); m = ((a[0] + b[0] + d[0]) / 3, (a[1] + b[1] + d[1]) / 3); F = [(p[0] + (m[0] - p[0]) * .22, p[1] + (m[1] - p[1]) * .22) for p in (d, b, a)]; B = [d, b, a]
        s.face([(*p, z + t) for p in F], c)
        for k in range(3): n = (k + 1) % 3; s.face([(*B[k], z), (*B[n], z), (*F[n], z + t), (*F[k], z + t)], c)
    def courses(s, y0, y1, n, lo, hi, pal, white=.0, gap=.022, t=(.04, .09), x1=8.2):   # مداميك حجر
        h = (y1 - y0) / n
        for r in range(n):
            x = -.3 - R.random() * .3; a, b = y0 + r * h, y0 + (r + 1) * h
            while x < x1:
                q = R.uniform(lo, hi); c = vary(R.choice(QZ if R.random() < white else pal), .07)
                if R.random() < .16 and h > .24: m = a + (b - a) * R.uniform(.42, .58); s.block(x, a + gap / 2, x + q - gap, m - gap / 2, c, R.uniform(*t), .028, 0, .006); s.block(x, m + gap / 2, x + q - gap, b - gap / 2, vary(R.choice(pal), .07), R.uniform(*t), .028, 0, .006)
                else: s.block(x, a + gap / 2, x + q - gap, b - gap / 2, c, R.uniform(*t), .032, 0, .008)
                x += q
def cell(n, x, y, w, h): CELL[n] = (x, y, w, h); return x, y, w, h

def shoot(S):   # تصوير اللوحة من فوق إلى صورة 1024
    C = bpy.context.scene; me = bpy.data.meshes.new('sheet'); me.from_pydata(S.v, [], S.f); a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); a.data.foreach_set('color', np.array([(*map(lin, c), 1) for f, c in zip(S.f, S.c) for _ in f], np.float32).ravel()); C.collection.objects.link(bpy.data.objects.new('sheet', me))
    m = bpy.data.materials.new('sheet'); me.materials.append(m); N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); n = lambda t, **k: [x := N.new('ShaderNode' + t), [setattr(x, q, v) for q, v in k.items()]][0]
    col = n('Attribute', attribute_name='Col'); ao = n('AmbientOcclusion', samples=4 if QUICK else 12); ao.inputs['Distance'].default_value = .16; g = n('NewGeometry'); sep = n('SeparateXYZ'); L.new(g.outputs['Normal'], sep.inputs[0])
    li = n('MapRange'); li.inputs['From Min'].default_value = -1; li.inputs['To Min'].default_value = .62; li.inputs['To Max'].default_value = 1.38; L.new(sep.outputs['Y'], li.inputs['Value'])   # حافة الحجر العليا أفتح والسفلى أغمق
    rm = n('MapRange', interpolation_type='SMOOTHSTEP'); rm.inputs['From Min'].default_value = .2; rm.inputs['From Max'].default_value = .95; rm.inputs['To Min'].default_value = .34; L.new(ao.outputs['AO'], rm.inputs['Value'])
    mu = n('Math', operation='MULTIPLY'); L.new(li.outputs[0], mu.inputs[0]); L.new(rm.outputs[0], mu.inputs[1]); vm = n('VectorMath', operation='SCALE'); L.new(col.outputs['Color'], vm.inputs[0]); L.new(mu.outputs[0], vm.inputs['Scale']); em = n('Emission'); L.new(vm.outputs[0], em.inputs['Color']); o = n('OutputMaterial'); L.new(em.outputs[0], o.inputs['Surface'])
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 8; co = bpy.data.objects.new('c', cam); co.location = (4, 4, 5); C.collection.objects.link(co); C.camera = co; r = C.render; r.resolution_x = r.resolution_y = 1024; r.engine = 'CYCLES'; C.cycles.samples = 12 if QUICK else 64; C.cycles.use_denoising = False; C.view_settings.view_transform = 'Standard'; r.image_settings.file_format = 'PNG'; r.filepath = TMP + '/atlas.png'; t = time.time(); bpy.ops.render.render(write_still=True); print('لوحة الألوان', round(time.time() - t), 'ث', flush=True)
    from PIL import Image
    Image.open(TMP + '/atlas.png').convert('RGB').save(TMP + '/atlas.webp', quality=84, method=6)

# ---------------------------------------------------------------- القطع
def uv(n, a=0, b=0, c=1, d=1): x, y, w, h = CELL[n]; e = .012; return [((x + e + (w - 2 * e) * p) / 8, (y + e + (h - 2 * e) * q) / 8) for p, q in ((a, d), (c, d), (c, b), (a, b))]   # يسار أسفل، يمين أسفل، يمين أعلى، يسار أعلى
def strip(n, off, L, y0=0, y1=1): x, y, w, h = CELL[n]; off = min(off, 8 - L - .02); e = .008; a, b = y + h - e - (h - 2 * e) * y0, y + h - e - (h - 2 * e) * y1; return [(off / 8, a / 8), ((off + L) / 8, a / 8), ((off + L) / 8, b / 8), (off / 8, b / 8)]
class Piece:
    def __init__(s): s.f, s.ink = [], []
    def q(s, p, c=W1, u=None, sm=0, a=1.): s.f.append(([Vector(k) for k in p], c, u, sm, a))   # c اللون، u مكانه في اللوحة، a وزن الظل المخبوز
    def hull(s, p): s.ink.append([Vector(k) for k in p])
    def rings(s, A, c=W1, u=None, sm=0, close=True, ink=0, ao=1.):   # حلقات متتالية من أسفل لأعلى
        for i, (a, b) in enumerate(zip(A, A[1:])):
            n = len(a)
            for k in range(n if close else n - 1): m = (k + 1) % n; p = [a[k], a[m], b[m], b[k]]; s.hull(p) if ink else s.q(p, c[i] if isinstance(c, list) else c, u(i, k) if u else None, sm, ao)
    def cap(s, r, c=W1, ink=0): s.hull(r) if ink else s.q(r, c)
    def box(s, M, w, d, h, c=W1, tap=1., ink=0, u=None, bot=False, bev=0, a=1.):   # قاعدته عند أصل M
        ao = a; a, b = w / 2, d / 2; P = lambda A, B, z: [M @ Vector(k) for k in ((-A, -B, z), (A, -B, z), (A, B, z), (-A, B, z))]; lv = [P(a, b, 0), P(a * tap, b * tap, h)] if not bev else [P(a, b, 0), P(a * tap, b * tap, h - bev), P(a * tap - bev, b * tap - bev, h)]
        s.rings(lv, c, (lambda i, k: u(k) if i == 0 else None) if u else None, ao=ao); s.q(lv[-1], c, a=ao)
        if bot: s.q(lv[0][::-1], c)
        if ink: l = ink; e = [P(a + l, b + l, -l if bot else 0), P(a * tap + l, b * tap + l, h + l)]; s.rings(e, ink=1); s.hull(e[-1]); bot and s.hull(e[0][::-1])
def T(x=0, y=0, z=0, rz=0, rx=0, ry=0): return Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(ry, 4, 'Y')
INK = .08

def jar(P, x, y, z, r, c=rgb('#C8693A'), n=7): lathe(P, x, y, z, [(r * .6, 0), (r, r * .8), (r * .5, r * 1.8), (r * .65, r * 2.1)], c, n, .045)
def lathe(P, x, y, z, pr, c, n=10, ink=0, top=None, u=None, sm=1, ph=0):
    r = lambda q, h: [Vector((x + q * math.cos(6.28319 * k / n + ph), y + q * math.sin(6.28319 * k / n + ph), z + h)) for k in range(n)]; A = [r(*p) for p in pr]; P.rings(A, c, u, sm); P.q(A[-1], top or (c[-1] if isinstance(c, list) else c))
    if ink: A = [r(q + ink, h + (ink if i == len(pr) - 1 else 0)) for i, (q, h) in enumerate(pr)]; P.rings(A, ink=1); P.hull(A[-1])

def ball(P, x, y, z, r, c): A = [[Vector((x + r * q * math.cos(1.0472 * k), y + r * q * math.sin(1.0472 * k), z + r * h)) for k in range(6)] for q, h in ((.7, -.6), (1, 0), (.65, .7))]; P.rings(A, c, sm=1); P.q(A[-1], c, None, 1)
# ---------------------------------------------------------------- الخبز والتصدير
BLOB, HEAD = [], {}
def bake(name, P, top, dist=1.6, ground=True, amt=1., lod=None):   # lod: (اسم النسخة الخفيفة, نسبتها). بطريقة make_lods من EL4CTEO/blender-skills
    C = bpy.context.scene; [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]; WT = uv('white', .3, .3, .7, .7); WT = [(sum(a for a, _ in WT) / 4, sum(b for _, b in WT) / 4)]
    v, f, col, uvs, sm, flag, wt = [], [], [], [], [], [], []
    for p, c, u, s, a in P.f: f.append(list(range(len(v), len(v) + len(p)))); v += [tuple(q) for q in p]; col.append(c or (0, 0, 0)); flag.append(c is None); uvs.append(u or WT * len(p)); sm.append(s); wt.append(a)
    def solid(n, v, f, dist):
        me = bpy.data.meshes.new(n); me.from_pydata(v, [], f); bm = bmesh.new(); L = me.uv_layers.new(name='uv')
        if n == name: L.data.foreach_set('uv', np.array([k for u in uvs for k in u], np.float32).ravel())
        bm.from_mesh(me); I = bm.faces.layers.int.new('ci')
        for i, q in enumerate(bm.faces): q[I] = i; q.smooth = bool(sm[i]) if n == name else False
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=dist); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=.0005); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(n, me); C.collection.objects.link(o); return o
    o = solid(name, v, f, .0008); me = o.data; me.color_attributes.new('ao', 'FLOAT_COLOR', 'CORNER'); me.color_attributes.active_color_index = 0; me.materials.append(bpy.data.materials.new('m'))
    if ground: g = bpy.data.meshes.new('g'); g.from_pydata([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [], [(0, 1, 2, 3)]); C.collection.objects.link(bpy.data.objects.new('g', g))
    if not C.world: C.world = bpy.data.worlds.new('w')
    C.world.light_settings.distance = dist; C.render.engine = 'CYCLES'; C.cycles.samples = 16 if QUICK else 128; bpy.context.view_layer.update(); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    iv = [tuple(q) for p in P.ink for q in p[::-1]]; n = 0; fi = []   # الغلاف بترتيب معكوس: يُرى من خلف القطعة فقط
    for p in P.ink: fi.append(list(range(n, n + len(p)))); n += len(p)
    ink = solid('ink', iv, fi, .002) if iv else None; emit(name, me, ink and ink.data, top, col, flag, wt, WT, amt)
    if lod:
        def light(o, k): m = o.modifiers.new('d', 'DECIMATE'); m.ratio = k; m.use_collapse_triangulate = True; bpy.context.view_layer.update(); return bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        emit(lod[0], light(o, lod[1]), ink and light(ink, max(lod[1], .45)), top, col, flag, wt, WT, amt)
def emit(name, me, ink, top, col, flag, wt, WT, amt):
    n = len(me.loops); ao = np.zeros(n * 4, np.float32); me.color_attributes['ao'].data.foreach_get('color', ao); ao = ao.reshape(-1, 4)[:, 0]; ci = np.repeat([me.attributes['ci'].data[p.index].value for p in me.polygons], 3)
    nor = np.zeros(n * 3, np.float32); me.corner_normals.foreach_get('vector', nor); nor = nor.reshape(-1, 3); vi = np.zeros(n, np.int32); me.loops.foreach_get('vertex_index', vi); co = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); pos = co.reshape(-1, 3)[vi]; tc = np.zeros(n * 2, np.float32); me.uv_layers['uv'].data.foreach_get('uv', tc); tc = tc.reshape(-1, 2)
    base = np.array(col, np.float32)[ci]; k = np.clip((ao - .12) / .75, 0, 1)[:, None]; k = k * k * (3 - 2 * k) * .5 + k * .5; k = 1 - (1 - k) * amt * np.array(wt, np.float32)[ci][:, None]; c = base * (np.array([.46, .38, .44]) * (1 - k) + np.array([1.04, 1.03, 1.0]) * k); c = np.clip(c, 4 / 255, 1); fl = np.array(flag)[ci]; c[fl] = 0; m = 0
    if ink: a = np.array([tuple(ink.vertices[i].co) for p in ink.polygons for i in p.vertices], np.float32); m = len(a); pos = np.concatenate([pos, a]); nor = np.concatenate([nor, np.tile([[0, 0, 1]], (m, 1))]); c = np.concatenate([c, np.zeros((m, 3))]); tc = np.concatenate([tc, np.tile([WT[0]], (m, 1))])
    Y = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1); pos, nor = Y(pos), Y(nor); mx = float(np.abs(pos).max()); row = np.concatenate([np.round(pos / mx * 32767), np.round(nor * 127), np.round(c * 255), np.round(np.clip(tc, 0, 1) * 65535)], 1).astype(np.int32)
    tri = row.reshape(-1, 3, 11); bad = (tri[:, 0, :3] == tri[:, 1, :3]).all(1) | (tri[:, 1, :3] == tri[:, 2, :3]).all(1) | (tri[:, 0, :3] == tri[:, 2, :3]).all(1); row = tri[~bad].reshape(-1, 11); u, inv = np.unique(row, axis=0, return_inverse=True); idx = inv.reshape(-1)
    rk = np.full(len(u), -1); od = []   # رؤوس بترتيب استعمالها: أصغر بعد الضغط
    for i in idx:
        if rk[i] < 0: rk[i] = len(od); od.append(i)
    u = u[od]; idx = rk[idx].astype(np.uint16); pad = lambda b: b + b'\0' * (-len(b) % 4); data = pad(u[:, :3].astype('<i2').tobytes()) + pad(u[:, 3:6].astype(np.int8).tobytes()) + pad(u[:, 6:9].astype(np.uint8).tobytes()) + pad(u[:, 9:].astype('<u2').tobytes()) + pad(idx.astype('<u2').tobytes())
    if os.environ.get('BLEND'): me.use_fake_user = True; me.name = 'SM_' + name
    HEAD[name] = {'k': mx, 'v': len(u), 'i': len(idx), 'o': sum(map(len, BLOB)), 'h': top}; BLOB.append(data); print(f'{name:9} مثلثات {len(idx) // 3:5}  منها حد {m // 3:4}  رؤوس {len(u):5}  {len(gzip.compress(data, 9)) / 1024:.1f}KB', flush=True)
def write(name):
    img = open(TMP + '/atlas.webp', 'rb').read(); geo = b''.join(BLOB); img += b'\0' * (-len(img) % 4); h = json.dumps({'img': [len(geo), len(img)], 'p': HEAD}, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); raw = struct.pack('<I', len(h)) + h + geo + img; z = gzip.compress(raw, 9, mtime=0); open(os.path.join(OUT, name + '.bin'), 'wb').write(z); print('الملف', round(len(z) / 1024), 'KB، منها اللوحة', round(len(img) / 1024), 'KB')

def plate(P, M, w, h, n, t=.08, i=.03, a=1., back=False):   # لوح يلبس خانة من اللوحة: x عرض وy ارتفاع وz للخارج في M، ومركز قاعدته الأصل
    q = lambda l, z: [M @ Vector(k) for k in ((-w / 2 + l, l, z), (w / 2 - l, l, z), (w / 2 - l, h - l, z), (-w / 2 + l, h - l, z))]; A, B = q(0, -.03), q(i, t); P.q(B, W1, uv(n), a=a)
    if t > .02: [P.q([A[k], A[(k + 1) % 4], B[(k + 1) % 4], B[k]], W1, [uv(n)[k], uv(n)[(k + 1) % 4], uv(n)[(k + 1) % 4], uv(n)[k]], a=a) for k in range(4)]
def side(x, y, z, k): return T(x, y, z, k * math.pi / 2) @ Matrix.Rotation(math.pi / 2, 4, 'X')   # واجهة رأسية: k=0 أمام (-y)، 1 يمين، 2 خلف، 3 يسار
def band(n, off, L, v0=0, v1=1):   # شريط من خانة مهما كان مكانها: L طوله بوحدات اللوحة، ويلتف داخل الخانة
    x, y, w, h = CELL[n]; e = .012; L = min(L, w - 2 * e); off = x + e + off % max(.001, w - 2 * e - L + .001); a, b = y + h - e - (h - 2 * e) * v0, y + h - e - (h - 2 * e) * v1; return [(off / 8, a / 8), ((off + L) / 8, a / 8), ((off + L) / 8, b / 8), (off / 8, b / 8)]
def clad(P, x, y, z, w, d, h, n, off=0, k=1., c=W1, ink=0, tap=1., top=None, a=1., v0=0, v1=1):   # صندوق تلبس جوانبه شريطًا من اللوحة. k كثافة النقش أفقيًا
    P.box(T(x, y, z), w, d, h, c, tap, 0, lambda q: band(n, off + q * 1.37, (w, d)[q % 2] * k, v0, v1), a=a)
    if top: P.f[-1] = (P.f[-1][0], top, None, 0, a)
    if ink: l = ink; e = lambda q, zz, g=0: [Vector((x + u * (w / 2 * q + g), y + v * (d / 2 * q + g), z + zz)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; E = [e(1, 0, l), e(tap, h + l, l)]; P.rings(E, ink=1); P.hull(E[-1])
def beam(P, a, b, r, c, ink=0, end=1, aw=1.):   # عود بين نقطتين
    a, b = Vector(a), Vector(b); d = (b - a).normalized(); u = d.cross(Vector((0, 0, 1))); u = (u if u.length > .1 else d.orthogonal()).normalized() * r; v = d.cross(u).normalized() * r; sq = lambda o, k=1.: [o - u * k - v * k, o + u * k - v * k, o + u * k + v * k, o - u * k + v * k]; A, B = sq(a), sq(b); P.rings([A, B][::-1] if False else [A, B], [c], sm=0, ao=aw); end and P.q(B, mix(c, W1, .25), a=aw)
    if ink: k = 1 + ink / r; C = sq(b + d * ink, k); P.rings([sq(a, k), C], ink=1); P.hull(C)
def run(name, sheet, pieces):   # القطع كلها: اللوحة ثم الخبز ثم الملف
    t = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); S = sheet(); os.environ.get('NOSHEET') or shoot(S); R.seed(21); pieces(); write(name)
    if os.environ.get('BLEND'):
        [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]; [bpy.context.scene.collection.objects.link(bpy.data.objects.new(m.name, m)) for m in bpy.data.meshes if m.name.startswith('SM_')]; bpy.ops.wm.save_as_mainfile(filepath=os.environ['BLEND'])
    print('الوقت', round(time.time() - t), 'ث')
