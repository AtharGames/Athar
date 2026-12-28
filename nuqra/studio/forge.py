"""نُقرة | أدوات الاستوديو في بلندر: مجسمات بالكود، وخامات من look.json، وإضاءة وتصوير.
الأشكال كلها تُبنى بـ from_pydata فلا تعتمد على واجهة بلندر. الوحدة: نصف قطر الكرة 0.1، وz للأعلى."""
import bpy, bmesh, math, random, json, os, pathlib
from mathutils import Vector, Matrix, noise
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent
TAU = math.tau; sin, cos, pi = math.sin, math.cos, math.pi
def hexc(h):  # لون sRGB إلى خطي
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c)
def lerp(a, b, t): return a + (b - a) * t
def mix(a, b, t): return tuple(lerp(x, y, t) for x, y in zip(a, b))

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.unit_settings.system = 'NONE'; s.tool_settings.use_uv_select_sync = True; return s
def coll(name):
    c = bpy.data.collections.get(name)
    if not c: c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c)
    return c

FLIPS = []
class Mesh:
    """يجمع رؤوسًا وأوجهًا بخاماتها ثم يخرج مجسمًا واحدًا"""
    def __init__(s): s.v, s.f, s.m, s.p = [], [], [], []
    def add(s, v, f, mat, M=None):
        o = len(s.v); s.v += [tuple(M @ Vector(p)) for p in v] if M else [tuple(p) for p in v]
        s.f += [tuple(i + o for i in q) for q in f]; s.m += (list(mat) if isinstance(mat, (list, tuple)) else [mat] * len(f)); return s
    def join(s, o, M=None):
        n = len(s.f); k = (max(s.p) + 1) if s.p else 0; s.p += [k] * (n - len(s.p)) if n > len(s.p) else []; k += n > 0; s.add(o.v, o.f, o.m, M); s.p += [k + (o.p[i] if i < len(o.p) else 0) for i in range(len(o.f))]; return s
    def obj(s, name, col='scene', smooth=30, bevel=0, seg=2, mats=None, limit=35):
        me = bpy.data.meshes.new(name); names = []
        for k in s.m:
            if k not in names: names.append(k)
        me.from_pydata(s.v, [], s.f); me.update(); L = len(s.p); q = me.attributes.new('part', 'INT', 'FACE'); q.data.foreach_set('value', s.p + [(s.p[-1] + 1) if L else 0] * (len(s.f) - L))
        if getattr(s, 'dens', None): q = me.attributes.new('dens', 'FLOAT', 'FACE'); q.data.foreach_set('value', (s.dens + [1] * len(s.f))[:len(s.f)])
        for k in names: me.materials.append((mats or MAT)(k))
        idx = {k: i for i, k in enumerate(names)}; me.polygons.foreach_set('material_index', [idx[k] for k in s.m])
        bm = bmesh.new(); bm.from_mesh(me); ly = bm.faces.layers.float_vector.new('n0')
        for f in bm.faces: f[ly] = f.normal
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bad = [f for f in bm.faces if f.calc_area() < 2e-7]; bmesh.ops.delete(bm, geom=bad, context='FACES_ONLY') if bad else None; bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        # الزخرفة والسطح المستوي المفتوح (ريشة مروحة، راية): بلندر يقلب وجهه كيف اتفق، فنرجعه إلى الجهة المكتوبة
        seen = set()
        for f0 in bm.faces:
            if f0 in seen: continue
            isl = [f0]; seen.add(f0); op = False; vote = 0
            for f in isl:
                vote += f.normal.dot(f[ly]) * f.calc_area()
                for e in f.edges:
                    op = op or len(e.link_faces) == 1
                    for g in e.link_faces:
                        if g not in seen: seen.add(g); isl.append(g)
            if name.startswith('d_') and (n_ := sum(f.normal.z * f.calc_area() for f in isl)) and abs(n_) > .3 * sum(f.calc_area() for f in isl): vote = n_ # الزخرفة على الأرض وجهها إلى فوق دائمًا
            if op and vote < 0 and (name.startswith('d_') or all(abs(f.normal.dot(f0.normal)) > .999 for f in isl)): [f.normal_flip() for f in isl]; FLIPS.append((name, sum(f.calc_area() for f in isl), len(isl), tuple(round(v, 2) for v in f0.calc_center_median()), names[f0.material_index]))
        bm.faces.layers.float_vector.remove(ly)
        if bevel:
            e = [x for x in bm.edges if len(x.link_faces) == 2 and x.calc_face_angle(0) > math.radians(limit)]
            bmesh.ops.bevel(bm, geom=e, offset=bevel, segments=seg, profile=.5, affect='EDGES', clamp_overlap=True, material=-1)
        bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth = True
        if smooth: me.set_sharp_from_angle(angle=math.radians(smooth))
        o = bpy.data.objects.new(name, me); coll(col).objects.link(o); return o

# ---------- أشكال ----------
def lathe(prof, n=24, mat='clay', cap=True, a0=0, a1=TAU):
    """prof: [(نصف القطر، الارتفاع، [خامة])] من الأسفل إلى الأعلى"""
    m = Mesh(); full = abs(a1 - a0 - TAU) < 1e-6; k = n if full else n + 1
    for r, z, *_ in prof: m.v += [(r * cos(a0 + (a1 - a0) * i / n), r * sin(a0 + (a1 - a0) * i / n), z) for i in range(k)]
    for j in range(len(prof) - 1):
        mt = prof[j][2] if len(prof[j]) > 2 else mat
        for i in range(n): a, b = j * k + i, j * k + (i + 1) % k; m.f.append((a, b, b + k, a + k)); m.m.append(mt)
    if cap and full:
        if prof[0][0] > 1e-4: m.f.append(tuple(range(k))[::-1]); m.m.append(prof[0][2] if len(prof[0]) > 2 else mat)
        t = (len(prof) - 1) * k
        if prof[-1][0] > 1e-4: m.f.append(tuple(range(t, t + k))); m.m.append(prof[-1][2] if len(prof[-1]) > 2 else mat)
    return m
def box(x0, y0, z0, x1, y1, z1, mat):
    v = [(x, y, z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
    return Mesh().add(v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat)
def prism(poly, z0, z1, mat, top=None, holes=()):
    """مضلع مرفوع. z1 رقم أو دالة (x, y)"""
    f1 = z1 if callable(z1) else (lambda x, y: z1); f0 = z0 if callable(z0) else (lambda x, y: z0); n = len(poly); m = Mesh()
    if holes:
        from mathutils.geometry import tessellate_polygon
        L = [list(poly)] + [list(h) for h in holes]; tri = tessellate_polygon([[Vector((p[0], p[1], 0)) for p in l] for l in L]); fl = [p for l in L for p in l]
        m.v = [(p[0], p[1], f0(*p[:2])) for p in fl] + [(p[0], p[1], f1(*p[:2])) for p in fl]; N = len(fl)
        for t in tri:
            a, b, c = t; A = (fl[b][0] - fl[a][0]) * (fl[c][1] - fl[a][1]) - (fl[b][1] - fl[a][1]) * (fl[c][0] - fl[a][0]); t = t if A > 0 else (a, c, b)
            m.f.append(tuple(i + N for i in t)); m.m.append(top or mat); m.f.append(tuple(t[::-1])); m.m.append(mat)
        o = 0
        for l in L:
            for i in range(len(l)): a, b = o + i, o + (i + 1) % len(l); m.f.append((a, b, b + N, a + N)); m.m.append(mat)
            o += len(l)
        return m
    m.v = [(p[0], p[1], f0(*p[:2])) for p in poly] + [(p[0], p[1], f1(*p[:2])) for p in poly]
    m.f = [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]; m.m = [mat, top or mat] + [mat] * n; return m
def tube(pts, r, n=8, mat='wood', cap=True, taper=None):
    """أنبوب على خط نقاط. r رقم، أو taper دالة من 0 إلى 1"""
    P = [Vector(p) for p in pts]; m = Mesh(); up = Vector((0, 0, 1)); prev = None
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
        if prev is None: a = up if abs(d.z) < .9 else Vector((1, 0, 0)); u = d.cross(a).normalized()
        else: u = (prev - d * prev.dot(d)).normalized()
        prev = u; w = d.cross(u); rr = r * (taper(i / (len(P) - 1)) if taper else 1)
        m.v += [tuple(p + (u * cos(TAU * k / n) + w * sin(TAU * k / n)) * rr) for k in range(n)]
    for i in range(len(P) - 1):
        for k in range(n): a, b = i * n + k, i * n + (k + 1) % n; m.f.append((a, b, b + n, a + n)); m.m.append(mat)
    if cap: m.f += [tuple(range(n))[::-1], tuple(range((len(P) - 1) * n, len(P) * n))]; m.m += [mat, mat]
    return m
def sweep(prof, pts, mat, closed=False, mats=None):
    """مقطع [(يمين، أعلى)] يُسحب على خط أفقي [(x, y, z)]"""
    n = len(pts); k = len(prof); m = Mesh()
    for i in range(n):
        a = Vector(pts[(i - 1) % n if closed else max(i - 1, 0)]); b = Vector(pts[i]); c = Vector(pts[(i + 1) % n if closed else min(i + 1, n - 1)])
        u = Vector((b.x - a.x, b.y - a.y)); v = Vector((c.x - b.x, c.y - b.y)); u = u.normalized() if u.length > 1e-6 else v.normalized(); v = v.normalized() if v.length > 1e-6 else u
        nn = Vector((u.y + v.y, -u.x - v.x)); nn = nn.normalized() if nn.length > 1e-6 else Vector((u.y, -u.x)); s = 1 / max(.4, nn.dot(Vector((u.y, -u.x))))
        m.v += [(b.x + nn.x * q[0] * s, b.y + nn.y * q[0] * s, b.z + q[1]) for q in prof]
    for i in range(n if closed else n - 1):
        j = (i + 1) % n
        for q in range(k - 1): m.f.append((i * k + q, j * k + q, j * k + q + 1, i * k + q + 1)); m.m.append(mats[q] if mats else mat)
    if not closed: m.f += [tuple(range(k)), tuple(range((n - 1) * k, n * k))[::-1]]; m.m += [mat, mat]
    return m
def disc(x, y, z, r, n, mat, nrm=(0, 0, 1)):
    q = Vector(nrm).normalized().to_track_quat('Z', 'Y'); return Mesh().add([tuple(Vector((x, y, z)) + q @ Vector((r * cos(TAU * i / n), r * sin(TAU * i / n), 0))) for i in range(n)], [tuple(range(n))], mat)
def T(x=0, y=0, z=0, rz=0, s=1, rx=0, ry=0):
    S = Matrix.Diagonal((s, s, s, 1)) if not isinstance(s, (tuple, list)) else Matrix.Diagonal((*s, 1))
    return Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ S
def rock(r, seed, sub=2, mat='rock', amp=.35, flat=.8, freq=1.1):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); o = Vector((seed * 7.13, seed * 3.7, seed * 1.9))
    for v in bm.verts: d = noise.fractal(v.co * freq + o, 1, 2, 3); v.co *= r * (1 + amp * d); v.co.z *= flat
    m = Mesh(); m.v = [tuple(v.co) for v in bm.verts]; m.f = [tuple(v.index for v in f.verts) for f in bm.faces]; m.m = [mat] * len(m.f); bm.free(); return m

# ---------- خامات ----------
_mk = {}
def MAT(name):
    if name in bpy.data.materials: return bpy.data.materials[name]
    f = _mk.get(name) or _mk.get(name.rstrip('~')); m = bpy.data.materials.new(name); m.use_nodes = True
    if f: f(m)
    return m
def thru(name, of):
    """الخامة نفسها لكن الظل يمر منها: للفوانيس وأعمدتها، فلا يقع ظلها لطخة على الملعب"""
    def mk(m):
        _mk[of](m); nt = m.node_tree; N = nt.nodes; L = nt.links; o = next(n for n in N if n.type == 'OUTPUT_MATERIAL'); src = o.inputs['Surface'].links[0].from_socket; mx = N.new('ShaderNodeMixShader'); lp = N.new('ShaderNodeLightPath'); tr = N.new('ShaderNodeBsdfTransparent')
        L.new(lp.outputs['Is Shadow Ray'], mx.inputs[0]); L.new(src, mx.inputs[1]); L.new(tr.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs['Surface'])
    _mk[name] = mk
def material(name, color, rough=.6, coat=0, coat_rough=.08, bump=0, scale=8, vary=.0, edge=None, metal=0, emit=0, sss=0, sheen=0, tex=None):
    """خامة بلون ونقش خفيف. edge: لون الحواف البارزة (الطلاء يرقّ عندها فيظهر الطين)"""
    def mk(m):
        nt = m.node_tree; N = nt.nodes; L = nt.links; b = N.get('Principled BSDF') or N.new('ShaderNodeBsdfPrincipled'); c = hexc(color) if isinstance(color, str) else color
        b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = coat_rough
        if sheen: b.inputs['Sheen Weight'].default_value = sheen
        if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.12, .05, .03)
        if emit: b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = emit
        rgb = N.new('ShaderNodeRGB'); rgb.outputs[0].default_value = (*c, 1); out = rgb.outputs[0]; geo = N.new('ShaderNodeNewGeometry'); tc = N.new('ShaderNodeTexCoord')
        if vary:
            n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale * .22; n.inputs['Detail'].default_value = 4; L.new(tc.outputs['Object'], n.inputs['Vector'])
            h = N.new('ShaderNodeHueSaturation'); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .3; r.inputs[2].default_value = .7; r.inputs[3].default_value = 1 - vary; r.inputs[4].default_value = 1 + vary
            L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], h.inputs['Value']); L.new(out, h.inputs['Color']); out = h.outputs[0]
        if edge:
            r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .515; r.color_ramp.elements[1].position = .56; mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(geo.outputs['Pointiness'], r.inputs[0]); L.new(r.outputs[0], mx.inputs[0]); L.new(out, mx.inputs[6]); mx.inputs[7].default_value = (*hexc(edge), 1); out = mx.outputs[2]
        L.new(out, b.inputs['Base Color'])
        if bump:
            n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 5; n.inputs['Roughness'].default_value = .62; L.new(tc.outputs['Object'], n.inputs['Vector']); u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .03; L.new(n.outputs[0], u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal'])
            if coat: L.new(u.outputs[0], b.inputs['Coat Normal']) if False else None
    _mk[name] = mk; return name

# ---------- ضوء وتصوير ----------
def sky(top, hor, strength=1.0, ground=None):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; N = w.node_tree.nodes; L = w.node_tree.links; bg = N.get('Background') or N.new('ShaderNodeBackground'); g = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].position = .46; e[0].color = (*hexc(ground or hor), 1); e[1].position = 1; e[1].color = (*hexc(top), 1); q = e.new(.52); q.color = (*hexc(hor), 1); a = N.new('ShaderNodeMapRange'); a.inputs[1].default_value = -1; a.inputs[2].default_value = 1; L.new(g.outputs['Generated'], s.inputs[0]); L.new(s.outputs[2], a.inputs[0]); L.new(a.outputs[0], r.inputs[0]); L.new(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strength; o = N.get('World Output') or N.new('ShaderNodeOutputWorld'); L.new(bg.outputs[0], o.inputs[0]); return w
def sun(az, el, color, power, soft=3):
    d = bpy.data.lights.new('sun', 'SUN'); d.energy = power; d.color = hexc(color); d.angle = math.radians(soft); o = bpy.data.objects.new('sun', d); coll('light').objects.link(o); o.rotation_euler = (math.radians(90 - el), 0, math.radians(az)); return o
def area(p, at, size, color, power):
    d = bpy.data.lights.new('a', 'AREA'); d.energy = power; d.size = size; d.color = hexc(color); o = bpy.data.objects.new('a', d); coll('light').objects.link(o); o.location = p; o.rotation_euler = (Vector(at) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return o
def cam(p, at, fov=35, fstop=0, w=960, h=640):
    s = bpy.context.scene; d = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', d); coll('light').objects.link(o); o.location = p; o.rotation_euler = (Vector(at) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); d.angle = math.radians(fov); d.clip_end = 2000
    if fstop: d.dof.use_dof = True; d.dof.focus_distance = (Vector(at) - Vector(p)).length; d.dof.aperture_fstop = fstop
    s.camera = o; s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100; return o
def shoot(path, spp=48, exposure=0, look='AgX - Punchy', view='AgX'):
    s = bpy.context.scene; s.cycles.samples = spp; s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'; s.cycles.max_bounces = 5; s.cycles.diffuse_bounces = 3; s.cycles.glossy_bounces = 2; s.cycles.caustics_reflective = s.cycles.caustics_refractive = False; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .03
    s.view_settings.view_transform = view
    try: s.view_settings.look = look
    except Exception: pass
    s.view_settings.exposure = exposure; s.render.image_settings.file_format = 'JPEG' if str(path).endswith('jpg') else 'PNG'; s.render.image_settings.quality = 92; s.render.filepath = str(path); bpy.ops.render.render(write_still=True); return path
