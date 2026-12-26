# قرية رجال ألمع لعالم «ثلج مويه»: القطع كلها تُبنى وتُخبز في بلندر، وتخرج ملفًا واحدًا rijal.bin تقرؤه worlds/kit.js
#   pip install --break-system-packages bpy   ثم   python3 khabsa/kits/rijal.py [مجلد الإخراج]      (بلا برنامج بلندر ولا كرت شاشة، نحو أربع دقائق)
#   QUICK=1 عينات قليلة للتجربة السريعة
# الفكرة: الحجر والمرو والنوافذ تُبنى مجسّمة مرة واحدة وتُصوَّر من فوق إلى لوحة ألوان واحدة 1024 (atlas)، والقطع نفسها قليلة المثلثات وتلبس منها.
#   لكل قطعة نسخة قريبة name0 ونسخة بعيدة خفيفة name1، والظل يُخبز على رؤوسها.
# محاور بلندر: z للأعلى والواجهة نحو -y. في اللعبة: y للأعلى والواجهة نحو +z.
# الحد الأسود (ink) غلاف مقلوب داخل القطعة نفسها، لونه 0,0,0 علامةً عليه، فترسم القطعة بحدّها مرة واحدة.
# الملف مضغوط gzip وداخله: طول الرأس (uint32)، ثم JSON {img:[بداية, طول], p:{اسم:{k مقياس, v رؤوس, i فهارس, o بداية, h ارتفاع}}}، ثم الكتل:
#   position int16×3 ثم normal int8×3 ثم color uint8×3 (sRGB) ثم uv uint16×2 ثم index uint16، كل كتلة محاذاة إلى 4.
import bpy, bmesh, math, random, struct, json, time, sys, os, gzip
import numpy as np
from mathutils import Vector, Matrix
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__)); TMP = os.environ.get('TMP_KIT', '/tmp/rijal'); os.makedirs(TMP, exist_ok=True); QUICK = bool(os.environ.get('QUICK'))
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
def cell(n, x, y, w, h): CELL[n] = (x, y, w, h); return x, y, w, h

def sheet():
    S = Sheet()
    def courses(y0, y1, n, lo, hi, pal, white=.0, gap=.022, t=(.04, .09), x1=8.2):   # مداميك حجر
        h = (y1 - y0) / n
        for r in range(n):
            x = -.3 - R.random() * .3; a, b = y0 + r * h, y0 + (r + 1) * h
            while x < x1:
                q = R.uniform(lo, hi); c = vary(R.choice(QZ if R.random() < white else pal), .07)
                if R.random() < .16 and h > .24: m = a + (b - a) * R.uniform(.42, .58); S.block(x, a + gap / 2, x + q - gap, m - gap / 2, c, R.uniform(*t), .028, 0, .006); S.block(x, m + gap / 2, x + q - gap, b - gap / 2, vary(R.choice(pal), .07), R.uniform(*t), .028, 0, .006)
                else: S.block(x, a + gap / 2, x + q - gap, b - gap / 2, c, R.uniform(*t), .032, 0, .008)
                x += q
    S.poly([(-1, -1), (9, -1), (9, 9), (-1, 9)], MORT, 0)
    cell('s1', 0, 0, 8, 1.25); courses(0, 1.25, 5, .42, .98, STONE, .025)
    cell('s2', 0, 1.25, 8, 1.25); courses(1.25, 2.5, 5, .38, .9, STONE[::-1], .025)
    cell('s3', 0, 2.5, 8, 1); courses(2.5, 3.5, 2, .62, 1.15, [mix(c, rgb('#6E5F56'), .3) for c in STONE], 0, .03, (.06, .11))
    cell('q1', 0, 3.5, 8, .25); courses(3.5, 3.75, 1, .3, .52, QZ, 0, .024, (.05, .08))
    # حزام المثلثات: مرو أبيض على حجر داكن، علامة بيوت رجال ألمع
    cell('q2', 0, 3.75, 8, .5); S.poly([(-1, 3.75), (9, 3.75), (9, 4.25), (-1, 4.25)], rgb('#5B4C45'), .004)
    for k in range(-1, 22):
        x = k * .4 + .2; S.tri(x, 4.215, .36, .36, R.choice(QZ), .06); S.block(x + .15, 3.79, x + .25, 3.89, R.choice(QZ), .05, .025)
        S.poly([(x + .2 - .05, 4.04), (x + .2, 3.97), (x + .2 + .05, 4.04), (x + .2, 4.11)], (RED, YEL, TEAL)[k % 3], .012)
    cell('wood', 0, 4.25, 8, .5)
    for r in range(3):
        x = -R.random()
        while x < 8: q = R.uniform(1.6, 2.6); y = 4.25 + r / 6; S.block(x, y + .008, x + q - .016, y + 1 / 6 - .008, vary(WOOD, .09), .03, .016); S.poly([(x + .2, y + .07), (x + q * .6, y + .06), (x + q * .6, y + .072), (x + .2, y + .084)], WOOD2, .032); x += q
    cell('cloth', 0, 4.75, 8, .25)
    for k in range(20): S.poly([(k * .4, 4.75), (k * .4 + .4, 4.75), (k * .4 + .4, 5), (k * .4, 5)], (RED, CREAM)[k % 2], .01)
    # النوافذ: 1×1.25، إطار مرو حولها ومثلث فوقها
    courses(5, 6.25, 5, .38, .9, STONE, 0, .022, (.015, .03)); courses(6.25, 7.35, 4, .34, .78, STONE, 0, .022, (.015, .03), 3.0)
    def surround(x, y, w, h, ox, oy, ow, oh, tri=True):
        n = max(2, round(oh / .2))
        for k in range(n): a = oy + k * oh / n; [S.block(p, a + .012, p + .13, a + oh / n - .012, QZ[(k + g) % 3], .06, .025) for g, p in enumerate((ox - .15, ox + ow + .02))]
        n = max(3, round((ow + .34) / .2)); [S.block(ox - .17 + k * (ow + .34) / n + .01, oy + oh + .02, ox - .17 + (k + 1) * (ow + .34) / n - .01, oy + oh + .13, QZ[k % 3], .06, .025) for k in range(n)]; [S.block(ox - .17 + k * (ow + .34) / n + .01, oy - .14, ox - .17 + (k + 1) * (ow + .34) / n - .01, oy - .02, QZ[(k + 1) % 3], .06, .025) for k in range(n)]
        if tri: m = ox + ow / 2; k = min(5, round((ow + .3) / .15)); [S.block(m + (g - (k - 1 - v) / 2) * .15 - .045, oy - .225 - v * .075, m + (g - (k - 1 - v) / 2) * .15 + .045, oy - .16 - v * .075, QZ[(g + v) % 3], .055, .018) for v in range(3) for g in range(k - v)]
    def pane(ox, oy, ow, oh, c, c2, nb):   # نافذة مفتوحة: ظلمة وقضبان خشب ملوّنة
        S.block(ox, oy, ox + ow, oy + oh, c, .09, .02); S.poly([(ox + .07, oy + .07), (ox + ow - .07, oy + .07), (ox + ow - .07, oy + oh - .07), (ox + .07, oy + oh - .07)], DARK, .092)
        for k in range(1, nb): a = ox + .07 + k * (ow - .14) / nb; S.block(a - .016, oy + .06, a + .016, oy + oh - .06, c, .03, .008, .09)
        S.block(ox + .05, oy + oh * .5 - .018, ox + ow - .05, oy + oh * .5 + .018, c2, .035, .008, .09)
    def leaf(x, y, w, h, c, c2, c3):   # درفة خشب بنقش هندسي
        S.block(x, y, x + w, y + h, c, .07, .02); m = x + w / 2
        for k, (yy, a) in enumerate(((.27, .3), (.73, .3))): q = y + h * yy; d = min(w * .34, h * .17); S.poly([(m - d, q), (m, q - d * 1.25), (m + d, q), (m, q + d * 1.25)], c2, .074); S.poly([(m - d * .5, q), (m, q - d * .62), (m + d * .5, q), (m, q + d * .62)], c3, .077)
        S.poly([(x + .04, y + h * .485), (x + w - .04, y + h * .485), (x + w - .04, y + h * .515), (x + .04, y + h * .515)], c2, .074)
    PAL = [(TEAL, YEL, RED), (RED, YEL, CREAM), (YEL, RED, TEAL), (BLUE, CREAM, YEL)]
    for k in range(8):
        x, y, w, h = cell('w%d' % k, k, 5, 1, 1.25)
        if k < 4: surround(x, y, w, h, x + .2, y + .4, .6, .7); pane(x + .2, y + .4, .6, .7, *PAL[k][:2], 3)
        elif k < 7: c = PAL[(k, 0, 3, 1)[k - 3]] if k > 3 else 0; surround(x, y, w, h, x + .2, y + .4, .6, .7); leaf(x + .2, y + .4, .295, .7, *c); leaf(x + .505, y + .4, .295, .7, *c)
        else: surround(x, y, w, h, x + .36, y + .5, .28, .52); pane(x + .36, y + .5, .28, .52, WOOD, WOOD2, 1)
    x, y, w, h = cell('door', 0, 6.25, 1.5, 1.75); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], MORT, .034)
    for k in range(7): [S.block(p, y + .3 + k * .208, p + .19, y + .3 + (k + 1) * .208 - .02, QZ[(k + g) % 3], .07, .03) for g, p in enumerate((x + .03, x + w - .22))]
    for k in range(6): S.block(x + .05 + k * .235, y + .03, x + .05 + (k + 1) * .235 - .02, y + .16, QZ[k % 3], .07, .03)
    S.block(x + .24, y + .18, x + w - .24, y + .46, TEAL, .05, .015); [S.tri(x + .24 + (k + .5) * 1.02 / 6, y + .44, .16, .2, (YEL, RED, CREAM)[k % 3], .02, .05) for k in range(6)]
    S.block(x + .24, y + .48, x + w - .24, y + h, WOOD2, .03, .01)
    for g in (0, 1):
        a = x + .28 + g * .48; S.block(a, y + .52, a + .46, y + h - .01, WOOD, .06, .02)
        for q in range(3): S.block(a + .07, y + .58 + q * .39, a + .39, y + .58 + q * .39 + .3, (WOOD3, WOOD2)[(q + g) % 2], .035, .05, .06)
    S.block(x + .7, y + 1.05, x + .75, y + 1.22, YEL, .06, .015, .06); S.block(x + .77, y + 1.05, x + .82, y + 1.22, YEL, .06, .015, .06)
    x, y, w, h = cell('wide', 1.5, 6.25, 2, 1.1); surround(x, y, w, h, x + .2, y + .3, 1.6, .62, False)
    for k in range(4): pane(x + .2 + k * .4, y + .3, .4, .62, (BLUE, TEAL)[k % 2], YEL, 2)
    for k, c in enumerate((PAL[0], PAL[2], PAL[3], PAL[1])): x, y, w, h = cell('l%d' % k, 1.5 + k * .4, 7.4, .3, .6); leaf(x, y, w, h, *c)
    for k in range(2):   # سجاد ومفارش بنقش عسيري هندسي
        x, y, w, h = cell('rug%d' % k, 3.55 + k * 1.05, 6.25, 1, 1.6); c = ((RED, YEL, CREAM, TEAL), (BLUE, CREAM, RED, YEL))[k]; S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], DARK, .004); S.poly([(x + .03, y + .03), (x + w - .03, y + .03), (x + w - .03, y + h - .03), (x + .03, y + h - .03)], c[0], .006)
        for r in range(5):
            a = y + .1 + r * .29
            if r % 2: [S.poly([(x + .06 + q * .22, a + .2), (x + .17 + q * .22, a + .02), (x + .28 + q * .22, a + .2)], c[1 + q % 3], .01) for q in range(4)]
            else: S.poly([(x + .03, a), (x + w - .03, a), (x + w - .03, a + .22), (x + .03, a + .22)], c[3], .008); [S.poly([(x + .17 + q * .22 - .09, a + .11), (x + .17 + q * .22, a + .02), (x + .17 + q * .22 + .09, a + .11), (x + .17 + q * .22, a + .2)], c[1 + (q + r) % 2], .01) for q in range(4)]
    x, y, w, h = cell('white', 5.8, 6.4, .3, .3); S.poly([(x - .15, y - .15), (x + w + .15, y - .15), (x + w + .15, y + h + .15), (x - .15, y + h + .15)], W1, .12)
    # أرض المدرّج: صفوف زرع
    for k, (a, b) in enumerate(((rgb('#79BE5A'), rgb('#5FA548')), (rgb('#B9CF5C'), rgb('#9DB94A')), (rgb('#8ECB67'), rgb('#73B451')))):
        x, y, w, h = cell('crop%d' % k, 6.4 + 0 * k, 6.25 + k * .58, 1.6, .56); S.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], b, .02)
        for r in range(4):
            q = -.05
            while q < w: e = R.uniform(.1, .2); S.block(max(x, x + q), y + .02 + r * .14, min(x + w, x + q + e), y + .02 + r * .14 + .095, vary(a, .07), .05, .03, .02); q += e + .015
    return S
def shoot_sheet():
    S = sheet(); C = bpy.context.scene; me = bpy.data.meshes.new('sheet'); me.from_pydata(S.v, [], S.f); a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); a.data.foreach_set('color', np.array([(*map(lin, c), 1) for f, c in zip(S.f, S.c) for _ in f], np.float32).ravel()); C.collection.objects.link(bpy.data.objects.new('sheet', me))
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

class House:
    """جسم بيت يضيق لأعلى. far النسخة البعيدة: بلا بروز، والنوافذ مرسومة على لوح واحد"""
    def __init__(s, P, w, d, H, tp, far, x=0, y=0, z=0): s.P, s.w, s.d, s.H, s.tp, s.far, s.x, s.y, s.z, s.c = P, w, d, H, tp, far, x, y, z, 0 if far else .16
    def S(s, z): return 1 - s.tp * z / s.H
    def ring(s, z, l=0, zz=None):
        a, b, c = s.w / 2 * s.S(z) + l, s.d / 2 * s.S(z) + l, s.c + l * .5; z = s.z + (z if zz is None else zz); p = [(-a + c, -b), (a - c, -b), (a, -b + c), (a, b - c), (a - c, b), (-a + c, b), (-a, b - c), (-a, -b + c)] if s.c else [(-a, -b), (a, -b), (a, b), (-a, b)]; return [Vector((s.x + u, s.y + v, z)) for u, v in p]
    def face(s, si, u, z, o=0):   # مكان على وجه الجدار: x عرض، y ارتفاع، z للخارج
        off = (s.d if si % 2 == 0 else s.w) / 2; lean = math.atan(off * s.tp / s.H); return Matrix.Translation((s.x, s.y, s.z)) @ Matrix.Rotation(si * math.pi / 2, 4, 'Z') @ Matrix.Translation((u, -off * s.S(z), z)) @ Matrix.Rotation(math.pi / 2 - lean, 4, 'X') @ Matrix.Translation((0, 0, o))
    def floors(s, hs, st):
        z = 0; n = 8 if s.c else 4
        for i, h in enumerate(hs):
            A, B = s.ring(z), s.ring(z + h)
            for k in range(n):
                a, b, c, d = A[k], A[(k + 1) % n], B[(k + 1) % n], B[k]; L = (b - a).length; m = 1 if s.far or L < 1 else 2; o = (R.random() * (8 - L - .1)); q = CELL[st[i]][3]; y1 = min(1, h / q); v = [0, 1] if s.far or h < .4 else [0, .16 / h, 1 - .16 / h, 1]
                for g in range(m):
                    for v0, v1 in zip(v, v[1:]): e, f = g / m, (g + 1) / m; w = strip(st[i], o + L * e, L / m, y1 * v0, y1 * v1); s.P.q([a.lerp(b, e).lerp(d.lerp(c, e), v0), a.lerp(b, f).lerp(d.lerp(c, f), v0), a.lerp(b, f).lerp(d.lerp(c, f), v1), a.lerp(b, e).lerp(d.lerp(c, e), v1)], W1, w, a=.3 if s.far else .85)
            z += h
    def band(s, z, h, n='q1', l=.07):   # حزام مرو بارز يلف البيت
        l = .035 if s.far else l; A, B, a, b = s.ring(z, l), s.ring(z + h, l), s.ring(z), s.ring(z + h); m = len(A); o = R.random() * 2
        for k in range(m):
            j = (k + 1) % m; L = (A[j] - A[k]).length; s.P.q([A[k], A[j], B[j], B[k]], W1, strip(n, o, min(L, 5.8)), a=.5); o = (o + 1.7) % 3
            if not s.far: s.P.q([B[k], B[j], b[j], b[k]], QZ[1]); s.P.q([a[k], a[j], A[j], A[k]], mix(STONE[1], QZ[1], .3))
    def plate(s, M, w, h, n, t=.08, i=.03):   # لوح يلبس خانة من اللوحة
        if s.far: t = .04
        a, b = w / 2, h / 2; F = [M @ Vector((x, y, t)) for x, y in ((-a + i, -b + i), (a - i, -b + i), (a - i, b - i), (-a + i, b - i))]; s.P.q(F, W1, uv(n), a=.25)
        if not s.far: B = [M @ Vector((x, y, -.03)) for x, y in ((-a, -b), (a, -b), (a, b), (-a, b))]; [s.P.q([B[k], B[(k + 1) % 4], F[(k + 1) % 4], F[k]], mix(MORT, STONE[0], .75)) for k in range(4)]
    def window(s, si, u, z, n, sh=None, k=1., pot=0):
        M = s.face(si, u, z); s.plate(M, 1.0 * k, 1.25 * k, 'w%d' % n)
        if s.far: return
        s.P.box(M @ T(0, -.52 * k, .02) @ T(0, 0, 0, 0, -math.pi / 2), .78 * k, .2, .09, WOOD, bot=True) if n < 7 else 0   # عتبة خشب
        if sh is not None:   # درفتان مفتوحتان
            for g in (-1, 1):
                H = M @ Matrix.Translation((g * .3 * k, -.125 * k, .08)) @ Matrix.Rotation(-g * R.uniform(.5, .95), 4, 'Y'); w, h = .3 * k * g, .35 * k; F = [H @ Vector(p) for p in ((0, -h, .04), (w, -h, .04), (w, h, .04), (0, h, .04))]; B = [H @ Vector(p) for p in ((0, -h, 0), (w, -h, 0), (w, h, 0), (0, h, 0))]; e = uv('l%d' % sh); f = (0, 1, 2, 3) if g > 0 else (1, 0, 3, 2)
                s.P.q([F[j] for j in f], W1, e); s.P.q([B[j] for j in f][::-1], W1, e[::-1]); [s.P.q([B[a], B[b], F[b], F[a]] if g > 0 else [B[b], B[a], F[a], F[b]], WOOD2) for a, b in ((0, 1), (1, 2), (2, 3))]
        if pot: # أصيص ريحان على العتبة
            G = M @ T(R.choice((-.2, .2)) * k, -.43 * k, .13) @ T(0, 0, 0, 0, -math.pi / 2); s.P.box(G, .2, .18, .15, rgb('#C8693A'), 1.15); c = [G @ Vector((.17 * math.cos(q * 1.2566), .15 * math.sin(q * 1.2566), .2)) for q in range(5)]; t = G @ Vector((0, 0, .42)); b = G @ Vector((0, 0, .12)); [(s.P.q([c[q], c[(q + 1) % 5], t], (GRN, rgb('#72B955'), RED if pot == 1 else YEL)[q % 3]), s.P.q([c[(q + 1) % 5], c[q], b], GRN)) for q in range(5)]
    def slit(s, si, u, z, k=1.): s.plate(s.face(si, u, z), 1.0 * k, 1.25 * k, 'w7', .05)
    def door(s, u=0, k=1.):
        s.plate(s.face(0, u, .875 * k), 1.5 * k, 1.75 * k, 'door', .12, .04)
        if not s.far: y = s.y - s.d / 2; s.P.box(T(s.x + u, y - .1, s.z), 1.5, .34, .09, mix(STONE[4], QZ[1], .3), bev=.03); s.P.box(T(s.x + u, y - .03, s.z), 1.2, .3, .17, mix(STONE[4], QZ[1], .15), bev=.03)
    def rug(s, si, u, z, n, w=.8, h=1.2): # مفرش منشور على الجدار
        M = s.face(si, u, z, .03 if s.far else .1); s.P.q([M @ Vector(p) for p in ((-w / 2, -h, .02), (w / 2, -h, .02), (w / 2, 0, .06), (-w / 2, 0, .06))], W1, uv('rug%d' % n))
        if not s.far: s.P.q([M @ Vector(p) for p in ((-w / 2, 0, .06), (w / 2, 0, .06), (w / 2, .02, -.3), (-w / 2, .02, -.3))], RED if n == 0 else BLUE)
    def crown(s, ph=.44, horn=.8, mer=1): # سطح وجدار سترة بغطاء مرو وقرون
        H = s.H; t = .24; A, B, I, J = s.ring(H), s.ring(H, 0, H + ph), s.ring(H, -t, H), s.ring(H, -t, H + ph); n = len(A); o = R.random() * 2
        for k in range(n): j = (k + 1) % n; L = (A[j] - A[k]).length; s.P.q([A[k], A[j], B[j], B[k]], W1, strip('s2', o, min(L, 5.9), 0, ph / 1.25), a=.5); s.P.q([I[j], I[k], J[k], J[j]], STONE[2])
        s.P.q(I, CLAY, a=.35); e = .05 if not s.far else .03; C, D, G = s.ring(H, e, H + ph), s.ring(H, e, H + ph + .13), s.ring(H, -t - .03, H + ph + .13)
        for k in range(n):
            j = (k + 1) % n; s.P.q([C[k], C[j], D[j], D[k]], W1, strip('q1', (k * 1.3) % 2, min((C[j] - C[k]).length, 5.9)), a=.4); s.P.q([D[k], D[j], G[j], G[k]], QZ[0], a=.12)
            if not s.far: s.P.q([G[k], G[j], J[j], J[k]], QZ[1])
        a, b = s.w / 2 * s.S(H) - t / 2, s.d / 2 * s.S(H) - t / 2; z = s.z + H + ph + .12; X, Y = s.x, s.y
        for sx in (-1, 1):
            for sy in (-1, 1): s.horn(X + sx * (a - .05), Y + sy * (b - .05), z, .46, horn)
        for si, L in ((0, a), (1, b), (2, a), (3, b)): # شرفات مثلثة بين الأركان
            m = mer if not s.far else (1 if mer else 0); M = Matrix.Translation((X, Y, z)) @ Matrix.Rotation(si * math.pi / 2, 4, 'Z'); q = [((k + .5) / m * 2 - 1) * (L - .35) for k in range(m)]
            for u in q: s.horn(0, 0, 0, .3, .32, M @ Matrix.Translation((u, -(b if si % 2 == 0 else a), 0)), 0)
        E = s.ring(0, INK, 0) if not s.z else s.ring(0, INK, -.02); s.P.rings([E, s.ring(H, INK + e, H + ph + .13 + INK * .7)], ink=1); g = s.ring(H, INK + e, H + ph + .13 + INK * .7), s.ring(H, -t - .03 - INK * .6, H + ph + .13 + INK * .7); s.P.rings(list(g), ink=1)
    def horn(s, x, y, z, w, h, M=None, ink=1): # قرن ركن مدرّج
        M = M or Matrix.Translation((x, y, z)); r = lambda q, k: [M @ Vector((a * q, b * q, k)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; a = w / 2; lv = [r(a, 0), r(a * .92, h * .34), r(a * .56, h * .4), r(a * .5, h * .66)] if ink and not s.far else [r(a, 0), r(a * .6, h * .5)]
        s.P.rings(lv, QZ[0]); t = M @ Vector((0, 0, h)); e = lv[-1]; [s.P.q([e[k], e[(k + 1) % 4], t], QZ[0]) for k in range(4)]
        if ink: l = INK * .85; lv = [r(a + l, 0), r(a * .92 + l, h * .36 + l * .3), r(a * .53 + l, h * .66)] if not s.far else [r(a + l, 0), r(a * .6 + l, h * .5)]; s.P.rings(lv, ink=1); t = M @ Vector((0, 0, h + l * 2)); e = lv[-1]; [s.P.hull([e[k], e[(k + 1) % 4], t]) for k in range(4)]
def roofroom(P, x, y, z, w, d, h, far, c=RED):
    M = T(x, y, z); o = R.random() * 4; P.box(M, w, d, h, W1, .95, INK, lambda k: strip('s1', o + k * .3, (w, d)[k % 2], 0, min(1, h / 1.25))); P.box(T(x, y, z + h - .03), w * .95 + .1, d * .95 + .1, .16, QZ[0], ink=INK * .8, bot=True); a, b = w * .475 - .1, d * .475 - .1; P.q([(x - a, y - b, z + h + .134), (x + a, y - b, z + h + .134), (x + a, y + b, z + h + .134), (x - a, y + b, z + h + .134)], CLAY, a=.2)
    if not far: P.box(T(x, y - d / 2 + .02, z), .56, .12, .86, c); P.box(T(x, y - d / 2 - .02, z + .1), .1, .12, .1, YEL)
def jar(P, x, y, z, r, c=rgb('#C8693A'), n=7): lathe(P, x, y, z, [(r * .6, 0), (r, r * .8), (r * .5, r * 1.8), (r * .65, r * 2.1)], c, n, .045)
def lathe(P, x, y, z, pr, c, n=10, ink=0, top=None, u=None, sm=1, ph=0):
    r = lambda q, h: [Vector((x + q * math.cos(6.28319 * k / n + ph), y + q * math.sin(6.28319 * k / n + ph), z + h)) for k in range(n)]; A = [r(*p) for p in pr]; P.rings(A, c, u, sm); P.q(A[-1], top or (c[-1] if isinstance(c, list) else c))
    if ink: A = [r(q + ink, h + (ink if i == len(pr) - 1 else 0)) for i, (q, h) in enumerate(pr)]; P.rings(A, ink=1); P.hull(A[-1])

def houseA(far=0): # الحصن: برج عالٍ ضيّق الفتحات، حزام مثلثات وتاج شرفات
    P = Piece(); H = 6.85; h = House(P, 4.7, 4.3, H, .15, far); fl = [1.5, 1.3, 1.3, 1.3, 1.45]; h.floors([1.0, .5, 1.25, 1.25, 1.25, .5, 1.1], ['s3', 's1', 's2', 's1', 's2', 'q2', 's1']);
    for z in (1.4, 2.66, 3.92): h.band(z, .18)
    h.band(5.22, .1, l=.06); h.band(5.76, .1, l=.06)
    h.door(-.55 if not far else -.55, .98); h.slit(0, 1.25, .95, .8)
    for si in range(4):
        L = 1.05 if si % 2 == 0 else .95
        for i, z in enumerate((2.12, 3.38)):
            if i == 0: [h.slit(si, u, z, .95) for u in ((-L, L) if si % 2 == 0 else (0,))]
            else: [h.window(si, u, z, (0, 4, 3)[(si + j) % 3], (0, None, 2)[(si + j) % 3], .98) for j, u in enumerate((-L, L) if si % 2 == 0 else (-.8, .8))]
        for j, u in enumerate((-L, L) if si % 2 else (-1.12, 0, 1.12)): h.window(si, u, 4.6, (3, 0, 4, 5)[(si + j) % 4], (2, 0, None, None)[(si + j) % 4], .98, 1 if (si + j) % 4 == 0 else 0)
    h.rug(0, .95, 6.55, 0, .75, 1.0); h.crown(.46, .85, 3); roofroom(P, -.72, .55, H, 1.5, 1.45, 1.0, far, TEAL)
    if not far: jar(P, 1.05, -.6, H, .24); jar(P, .55, -1.05, H, .17, rgb('#A85A34')); mazareeb(P, h, H)
    return P, 7.5
def mazareeb(P, h, H): # مزاريب خشب
    for si in (0, 2):
        for u in (-1.3, 1.3): M = h.face(si, u, H - .1); P.box(M @ T(0, 0, -.05), .13, .13, .42, WOOD2, ink=.035)
def houseB(far=0): # بيت العائلة: نوافذ ملوّنة كثيرة ومجلس بنافذة عريضة، ومفارش على السطح
    P = Piece(); H = 5.95; h = House(P, 4.7, 4.3, H, .11, far); h.floors([1.0, .5, 1.25, .2, 1.25, .5, 1.25], ['s3', 's2', 's1', 's2', 's2', 'q2', 's1'])
    for z in (1.4, 2.85): h.band(z, .18)
    h.band(4.18, .1, l=.06); h.band(4.69, .1, l=.06); h.door(.0, 1)
    for si in range(4):
        L = 1.12 if si % 2 == 0 else 1.0
        h.window(si, -L, 2.2, (1, 2, 5, 0)[si], (1, 3, None, 1)[si], 1.08, 2 if si == 0 else 0); h.window(si, L, 2.2, (3, 6, 1, 4)[si], (0, None, 3, None)[si], 1.08)
        h.window(si, -L, 3.6, (0, 4, 2, 3)[si], (2, None, 1, 2)[si], 1.02); h.window(si, L, 3.6, (2, 1, 6, 0)[si], (3, 0, None, 1)[si], 1.02, 1 if si == 0 else 0)
        if si == 0:
            M = h.face(0, 0, 5.32); h.plate(M, 2.3, 1.2, 'wide', .1)
            if not far: P.box(M @ T(0, -.5, .05) @ T(0, 0, 0, 0, -math.pi / 2), 2.1, .3, .1, WOOD, bot=True)
        else: [h.window(si, u, 5.36, (6, 0, 5)[(si + j) % 3], None, .98) for j, u in enumerate((-.95, .95))]
    [h.slit(si, 1.3 * g, .85, .72) for si in (0, 2) for g in ((-1, 1) if si else (1.12,))]
    h.crown(.4, .72, 2); h.rug(1, -.6, H + .5, 1); h.rug(3, .7, H + .5, 0, .9, 1.35); roofroom(P, .72, .5, H, 1.75, 1.55, 1.05, far)
    if not far: jar(P, -1.3, -.95, H, .27); jar(P, -.8, -1.2, H, .19, rgb('#A85A34')); mazareeb(P, h, H)
    return P, 6.5
def houseC(far=0): # بيت مدرّج: جناح واطئ بسطح ومظلة خشب، وجناح عالٍ
    P = Piece(); H = 2.95; h = House(P, 4.7, 4.3, H, .05, far); h.floors([1.0, .5, 1.25, .2], ['s3', 's1', 's2', 's1']); h.band(1.4, .18); h.door(-1.05, 1); h.window(0, .95, 2.27, 0, 0, 1.06, 1); h.slit(0, .75, .85, .75)
    [h.window(si, u, 2.27, (2, 5, 1, 3)[(si + j) % 4], (1, None, 3, 2)[(si + j) % 4], 1.06) for si in (1, 2, 3) for j, u in enumerate((-1.05, 1.05))]; h.window(0, -.62, 2.27, 3, 2, 1.06)
    h.crown(.34, .5, 2); g = House(P, 2.75, 3.3, 2.15, .07, far, -.72, .25, H - .04); g.floors([.3, 1.25, .5, .1], ['s2', 's1', 'q2', 's1']); g.band(1.5, .09, l=.05)
    [g.window(si, u, .92, (1, 4, 2, 0, 3)[(si + j) % 5], (3, None, 1, 1, 0)[(si + j) % 5], .98) for si in range(4) for j, u in enumerate((-.62, .62))]; g.crown(.3, .62, 1); g.rug(1, .1, 2.35, 1, .8, 1.15)
    x, y = 1.42, -.25 # المظلة
    if not far:
        for a in (-.6, .6):
            for b in (-1.35, 1.35): P.box(T(x + a, y + b, H), .12, .12, 1.35, WOOD2, ink=.04)
        for b in (-1.35, 1.35): P.box(T(x, y + b, H + 1.32), 1.6, .15, .15, WOOD, ink=.04, bot=True)
        for k in range(5): P.box(T(x, y - 1.3 + k * .65, H + 1.45, 0), 1.7, .5, .07, (CREAM, RED)[k % 2], ink=.03 if k in (0, 4) else 0, bot=True)
        jar(P, 1.75, -1.35, H, .2)
    else: P.box(T(x, y, H + 1.35), 1.6, 2.9, .14, mix(RED, CREAM, .45), ink=.05, bot=True)
    return P, 5.5
def juniper(h=3.3): # عرعر: طبقات تتدلى أطرافها
    P = Piece(); BK = rgb('#7A4E2D'); lathe(P, 0, 0, 0, [(.3, 0), (.17, .3), (.13, 1.0)], BK, 7, .05)
    [P.box(T(.24 * math.cos(t), .24 * math.sin(t), 0, t), .34, .13, .12, BK, .7) for t in (.4, 1.9, 3.3, 4.8)]
    G0, G1 = rgb('#24603E'), rgb('#6FBF60'); L = 5; r0 = random.Random(3)
    for i in range(L):
        k = i / (L - 1); r = 1.02 * (1 - k) ** .8 + .26; z = .62 + k * (h - 1.62); hh = 1.0 - .2 * k; n = (13, 12, 11, 9, 7)[i]; n += n % 2; ph = r0.random() * 6; dx, dy = r0.uniform(-.07, .07), r0.uniform(-.07, .07)
        def ring(l):
            o = []
            for j in range(n): q = j % 2; a = ph + 6.28319 * j / n; rr = r * (1 if q else .72) + l; dz = (-.17 - .07 * math.sin(j * 2.3 + i) if q else .1); o.append((Vector((dx + rr * math.cos(a), dy + rr * math.sin(a), z + dz - l * .7)), Vector((dx + rr * .58 * math.cos(a), dy + rr * .58 * math.sin(a), z + hh * .44 + l * .5))))
            return o
        lo, hi = mix(G0, G1, .1 + .5 * k), mix(G0, G1, .45 + .5 * k); O = ring(0); t = Vector((dx, dy, z + hh)); u = Vector((dx, dy, z + .16))
        for j in range(n):
            a, b = O[j], O[(j + 1) % n]; P.q([a[0], b[0], b[1], a[1]], vary(lo, .08) if j % 2 else mix(lo, hi, .35)); P.q([a[1], b[1], t], hi if j % 3 else mix(hi, G1, .5))
            P.q([b[0], a[0], u], tuple(v * .55 for v in lo))
        O = ring(.065); t = t + Vector((0, 0, .13))
        for j in range(n): a, b = O[j], O[(j + 1) % n]; P.hull([a[0], b[0], b[1], a[1]]); P.hull([a[1], b[1], t]); P.hull([b[0], a[0], u])
    return P, h
def speck(): # عرعر السفوح البعيدة
    P = Piece(); rg = lambda q, z, l=0: [Vector(((q + l) * math.cos(1.0472 * k), (q + l) * math.sin(1.0472 * k), z - l)) for k in range(6)]
    for q, z, h, c in ((1.15, .5, 1.7, '#3B8250'), (.8, 1.5, 1.7, '#5BA85A')):
        a = rg(q, z); t = Vector((0, 0, z + h)); b = rg(q, z, .1); [(P.q([a[k], a[(k + 1) % 6], t], vary(rgb(c), .1)), P.hull([b[k], b[(k + 1) % 6], t + Vector((0, 0, .2))])) for k in range(6)]
    return P, 3.2
def drywall(L, h, d, far=0, n=3): # جدار حجر بغطاء مرو غير متساوٍ
    P = Piece(); a, b = L / 2, d / 2; hb = h - .16; o = [.4, 4.2] if L > 3 else [1.1, 5.3]
    for s in (1, -1):
        for k in range(1 if far else n):
            m = 1 if far else n; x0, x1 = -a + L * k / m, -a + L * (k + 1) / m; q = [(x0, -b, 0), (x1, -b, 0), (x1, -b * .82, hb), (x0, -b * .82, hb)]; u = strip('s1' if s > 0 else 's2', o[s < 0] + L * k / m, L / m, 0, min(1, hb / 1.25)); P.q([(x * s, y * s, z) for x, y, z in q], W1, u)
    for s in (-1, 1): q = [(s * a, -b * s, 0), (s * a, b * s, 0), (s * a, b * s * .82, hb), (s * a, -b * s * .82, hb)]; P.q(q, W1, strip('s2', 6.6, d, 0, min(1, hb / 1.25)))
    x = -a; r = random.Random(int(L * 10) + 5)
    if far: P.box(T(0, 0, hb), L, d * .95, .17, QZ[0], .96)
    else:
        while x < a - .01:
            q = r.uniform(.5, .85); q = a - x if a - x - q < .4 else q; w = q - .03; P.box(T(x + q / 2, r.uniform(-.03, .03), hb - .03, r.uniform(-.03, .03), 0, r.uniform(-.03, .03)), w, d * r.uniform(.92, 1.08), .2 + r.uniform(-.03, .05), r.choice(QZ + [mix(QZ[1], STONE[4], .3)]), .9, bev=.05); x += q
        for k in range(2 if L > 3 else 1): x = r.uniform(-a + .4, a - .4); s = r.choice((-1, 1)); P.box(T(x, s * (b + .08), 0, r.random()), .32, .26, .2, r.choice(STONE), .7) # حصى عند القدم
    l = .07; e = .09; A = [Vector(k) for k in ((-a - l * .3, -b - l, 0), (a + l * .3, -b - l, 0), (a + l * .3, b + l, 0), (-a - l * .3, b + l, 0))]; t = h + .05 if far else h + .09; P.rings([A, [Vector((v.x, v.y * .98, t)) for v in A]], ink=1); P.hull([Vector((v.x, v.y * .98, t)) for v in A]); return P, h
def well(): # بئر: خرزة حجر بحافة مرو، وقائمان وبكرة ودلو
    P = Piece(); n = 12; ring = lambda q, z: [Vector((q * math.cos(6.28319 * k / n), q * math.sin(6.28319 * k / n), z)) for k in range(n)]
    P.rings([ring(.86, 0), ring(.8, .62)], u=lambda i, k: strip('s1', .4 + k * .46, .45, 0, .56)); P.rings([ring(.8, .62), ring(.88, .64), ring(.86, .8), ring(.6, .8), ring(.58, .5)], [QZ[1], W1, QZ[0], mix(STONE[1], DARK, .4)], lambda i, k: strip('q1', .1 + k * .46, .45) if i == 1 else None); P.q(ring(.58, .5), rgb('#3E93BE'), a=.4)
    r = lambda q, h: [Vector((q * math.cos(6.28319 * k / n), q * math.sin(6.28319 * k / n), h)) for k in range(n)]; P.rings([r(.94, 0), r(.94, .87), r(.53, .87)], ink=1)
    for s in (-1, 1): P.box(T(s * .84, 0, 0, 0, 0, -s * .05), .16, .16, 1.75, WOOD2, .85, .05); P.box(T(s * .8, 0, 1.68, 0, 0, s * .5), .1, .09, .3, WOOD2, .8, .04)
    M = T(-1.02, 0, 1.68) @ Matrix.Rotation(math.pi / 2, 4, 'Y'); rr = lambda q, h: [M @ Vector((q * math.cos(1.0472 * k + .3), q * math.sin(1.0472 * k + .3), h)) for k in range(6)]; P.rings([rr(.08, 0), rr(.08, .78), rr(.15, .8), rr(.15, 1.24), rr(.08, 1.26), rr(.08, 2.04)], [WOOD, WOOD, CLAY, WOOD, WOOD], sm=1); P.q(rr(.08, 0)[::-1], WOOD3); P.q(rr(.08, 2.04), WOOD3); P.rings([rr(.13, -.05), rr(.13, .74), rr(.2, .76), rr(.2, 1.28), rr(.13, 1.3), rr(.13, 2.09)], ink=1); P.hull(rr(.13, -.05)[::-1]); P.hull(rr(.13, 2.09))
    P.box(T(0, -.1, 1.06), .035, .035, .5, CLAY); lathe(P, 0, -.1, .84, [(.15, 0), (.2, .26)], WOOD3, 8, .04, DARK); P.box(T(.62, -.92, 0, .5), .5, .36, .2, STONE[4], .85, .05, bev=.04); P.box(T(-.72, -.86, 0, -.4), .34, .3, .14, STONE[2], .85, .04, bev=.03); return P, 1.9
def rock(far=0): # صخور متلاصقة بعروق مرو وطحلب
    P = Piece(); r = random.Random(11)
    for i, (x, y, k, sz) in enumerate(((0, .05, 1.0, .95), (.78, -.28, .6, .62), (-.7, .1, .68, .72))):
        n = (5 if i else 6) if far else (7 if i else 9); ph = r.random() * 6; J = [r.uniform(.84, 1.12) for _ in range(n)]; ax, ay = x + r.uniform(-.06, .06), y + r.uniform(-.06, .06)
        rg = lambda q, z, l=0: [Vector((ax + (q * k * J[j] + l) * math.cos(ph + 6.28319 * j / n), ay + (q * k * J[j] * .92 + l) * math.sin(ph + 6.28319 * j / n), z)) for j in range(n)]; c = (mix(STONE[3], rgb('#A09A92'), .6), STONE[5], STONE[2])[i]
        A = [rg(1.0, 0), rg(.98, sz * .5), rg(.62, sz * 1.02)]; P.rings(A[:2], [vary(c, .03)]); cc = [vary(c, .1) for _ in range(n)]
        for j in range(n): m = (j + 1) % n; P.q([A[1][j], A[1][m], A[2][m], A[2][j]], mix(cc[j], rgb('#FFFFFF'), .12))
        P.q(A[2], mix(c, rgb('#7FA85C'), .5 if i != 1 else .1)); P.rings([rg(1.0, 0, .08), rg(.98, sz * .52, .085), rg(.62, sz * 1.02 + .08, .06)], ink=1); P.hull(rg(.62, sz * 1.02 + .08, .06))
        if not far and i == 0: # عرق مرو
            for j in (1, 2): a, b = A[1][j].lerp(A[2][j], .3), A[1][j + 1].lerp(A[2][j + 1], .45); o = (a + b).normalized(); P.q([a - o * .015, b - o * .015, b + o * .02 + Vector((0, 0, .1)), a + o * .02 + Vector((0, 0, .13))], QZ[0])
    return P, 1.4
def stall(far=0): # بسطة سوق: مظلة مقلّمة، وسلال وعسل وعصائب ورد
    P = Piece(); u = lambda k: strip('wood', 1 + k * .7, (3.4, 1.2)[k % 2]); P.box(T(0, 0, .0), 3.3, 1.15, .84, W1, 1, .07, u, a=.45); P.box(T(0, -.02, .82), 3.5, 1.34, .1, WOOD3, 1, .055)
    for x in (-1.6, 1.6):
        P.box(T(x, .55, 0), .13, .13, 2.55, WOOD2, 1, .045); P.box(T(x, -.62, 0), .13, .13, 2.15, WOOD2, 1, .045)
    N = 9; w = 3.7 / N # المظلة: مقوّسة ومقلّمة بأطراف متدلية
    pr = [(.95, 2.62), (.1, 2.62), (-.62, 2.4), (-1.0, 2.16), (-1.02, 1.92)]
    for k in range(N):
        x0, x1 = -1.85 + k * w, -1.85 + (k + 1) * w; c = (RED, CREAM)[k % 2]
        for (ya, za), (yb, zb) in zip(pr, pr[1:-1]): P.q([(x0, yb, zb), (x1, yb, zb), (x1, ya, za), (x0, ya, za)], c); far or P.q([(x0, ya, za - .04), (x1, ya, za - .04), (x1, yb, zb - .04), (x0, yb, zb - .04)], tuple(v * .72 for v in c))
        m = (x0 + x1) / 2; y, z = pr[3]; P.q([(x0, y, z), (x0, y - .02, z - .15), (m, y - .02, z - .27), (x1, y - .02, z - .15), (x1, y, z)], c)
    l = .06; I = lambda s, e: [Vector((s * (1.85 + l), y + (l if i == 0 else -l if i == 3 else 0), z + e)) for i, (y, z) in enumerate(pr[:4])]; up, dn = I(1, l), I(-1, l); lu, ld = I(1, -.1), I(-1, -.1)
    for k in range(3): P.hull([dn[k + 1], up[k + 1], up[k], dn[k]]); P.hull([up[k + 1], lu[k + 1], lu[k], up[k]]); P.hull([dn[k], ld[k], ld[k + 1], dn[k + 1]]); P.hull([ld[k], lu[k], lu[k + 1], ld[k + 1]])
    P.hull([ld[3], lu[3], up[3], dn[3]]); P.hull([lu[0], ld[0], dn[0], up[0]])
    def basket(x, y, c, r=.32): lathe(P, x, y, .92, [(r * .75, 0), (r, .2)] + ([(r * .5, .34)] if far else []), [CLAY, c], 6 if far else 9, 0 if far else .04, c if far else WOOD2); far or [ball(P, x + a * r * .5, y + b * r * .5, 1.12 + e, .13, vary(c, .08)) for a, b, e in ((-.9, -.4, 0), (.8, -.6, .012), (0, .7, .024), (0, -.2, .04))]
    basket(-1.15, -.1, rgb('#E08A2C')); basket(-.35, -.18, RED);
    for k in range(3): lathe(P, .3 + k * .3, .1 - k % 2 * .28, .92, [(.11, 0), (.12, .2), (.08, .24)], rgb('#E9A92B'), 5 if far else 7, 0 if far else .035, RED) # جرار عسل
    for x in (.35, .95, 1.4): garland(P, x, -.6, 1.62, .2, far) # عصائب الورد
    P.box(T(1.3, .1, .92, .3), .5, .36, .22, GRN, .8, .04); return P, 2.65
def ball(P, x, y, z, r, c): A = [[Vector((x + r * q * math.cos(1.0472 * k), y + r * q * math.sin(1.0472 * k), z + r * h)) for k in range(6)] for q, h in ((.7, -.6), (1, 0), (.65, .7))]; P.rings(A, c, sm=1); P.q(A[-1], c, None, 1)
def garland(P, x, y, z, r, far=0): # عصبة ورد معلّقة
    n = 5 if far else 9
    for k in range(n): a = 6.28319 * k / n; X, Z = x + r * math.cos(a), z + r * math.sin(a); s = .13 if far else .085; c = (RED, YEL, CREAM, GRN)[k % 4]; Y = y - .014 * (k % 2); p = [Vector((X + s * u, Y, Z + s * v)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; m = sum(p, Vector()) / 4; f = [q.lerp(m, .25) + Vector((0, -.08, 0)) for q in p]; P.q(f, c); far or [P.q([p[j], p[(j + 1) % 4], f[(j + 1) % 4], f[j]], c) for j in range(4)]
    P.box(T(x, y - .03, z + r - .05), .03, .03, 2.43 - z - r, WOOD2)
def terrace(): # مدرّج زراعي: خمس درجات بجدران حجر وأطراف متموّجة. مقدمته عند y=0 ويصعد نحو +y
    P = Piece(); L = 13; n = 6; ys = [0, 3.4, 6.8, 10.3, 14, 22]; zs = [1.0, 1.95, 3.0, 4.3, 5.9]; r = random.Random(5)
    ph = [r.random() * 6 for _ in range(6)]; front = lambda s, k: ys[s] + .7 * math.sin(ph[s] + k * .9) + .35 * math.sin(k * 2.1 + s)
    for s in range(5):
        z0 = zs[s - 1] - .06 if s else 0; z1 = zs[s]; hh = z1 - z0
        for k in range(n):
            x0, x1 = -L / 2 + k * L / n, -L / 2 + (k + 1) * L / n; a, b = front(s, k), front(s, k + 1); w = x1 - x0; o = (k * 2.17 + s * 1.3) % 5.6; c = mix(W1, rgb('#CFE0C0'), .3 * s / 4)
            P.q([(x0, a, z0), (x1, b, z0), (x1, b + .1, z1), (x0, a + .1, z1)], c, strip('s1' if (s + k) % 2 else 's2', o, w, 0, min(1, hh / 1.25))); P.q([(x0, a - .03, z1 - .05), (x1, b - .03, z1 - .05), (x1, b - .03, z1 + .1), (x0, a - .03, z1 + .1)], None) # خط حبر على حافة الجدار
            m0, m1 = (front(s + 1, k), front(s + 1, k + 1)) if s < 4 else (ys[5], ys[5]); q = CELL['crop%d' % ((s * 2 + (k > 2)) % 3)]; e = .02; u0, u1 = (q[0] + e) / 8, (q[0] + q[2] - e) / 8; v0, v1 = (q[1] + q[3] - e) / 8, (q[1] + e) / 8; P.q([(x0, a - .03, z1 + .08), (x1, b - .03, z1 + .08), (x1, m1 + .2, z1 + .08), (x0, m0 + .2, z1 + .08)], W1, [(u0, v0), (u1, v0), (u1, v1), (u0, v1)], a=.45)
    for g in (-1, 1): # جانباه حتى لا يبان جوفه
        for s in range(5): k = 0 if g < 0 else n; x = g * L / 2; a = front(s, k); b = zs[s - 1] if s else 0; q = [(x, a, b), (x, ys[5], b), (x, ys[5], zs[s]), (x, a, zs[s])]; P.q(q if g > 0 else q[::-1], mix(STONE[0], GRN, .35))
    return P, 6
def ridge(): # كتلة جبل: سفح أخضر مدرّج يعلوه صخر
    P = Piece(); n = 11; r = random.Random(9); J = [r.uniform(.82, 1.16) for _ in range(n)]; lv = [(1.0, 0), (.86, .14), (.84, .17), (.7, .31), (.68, .345), (.52, .5), (.4, .66), (.17, .92)]; W = [[r.uniform(-.045, .045) if i else 0 for _ in range(n)] for i in range(len(lv))]
    G, G2, K1, K2 = rgb('#6FA25C'), rgb('#5C8F52'), rgb('#9AA08D'), rgb('#7E8478'); ST = mix(STONE[2], G2, .55); C = [G, ST, mix(G, G2, .5), ST, G2, mix(G2, K1, .55), K1, K1]
    rg = lambda i, l=0: [Vector(((lv[i][0] * (J[j] + W[i][j]) + l) * math.cos(6.28319 * j / n), (lv[i][0] * (J[j] + W[i][j]) + l) * math.sin(6.28319 * j / n), lv[i][1] + W[i][j] * (.5 if i > 4 else .12) + l * .6)) for j in range(n)]; A = [rg(i) for i in range(len(lv))]
    for i in range(len(lv) - 1):
        for j in range(n): m = (j + 1) % n; P.q([A[i][j], A[i][m], A[i + 1][m], A[i + 1][j]], vary(C[i] if (j * 2 + i) % 5 > 1 else mix(C[i], (K2, mix(K2, STONE[2], .35))[j % 2] if i > 3 else G2, .5), .07))
    t = Vector((0, .02, 1.0)); [P.q([A[-1][j], A[-1][(j + 1) % n], t], K1 if j % 2 else mix(K1, K2, .4)) for j in range(n)]
    B = [rg(i, .009) for i in (0, 1, 3, 5, 6, 7)]; P.rings(B, ink=1); [P.hull([B[-1][j], B[-1][(j + 1) % n], t + Vector((0, 0, .02))]) for j in range(n)]; return P, 1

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
def write():
    img = open(TMP + '/atlas.webp', 'rb').read(); geo = b''.join(BLOB); img += b'\0' * (-len(img) % 4); h = json.dumps({'img': [len(geo), len(img)], 'p': HEAD}, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); raw = struct.pack('<I', len(h)) + h + geo + img; z = gzip.compress(raw, 9, mtime=0); open(os.path.join(OUT, 'rijal.bin'), 'wb').write(z); print('الملف', round(len(z) / 1024), 'KB، منها اللوحة', round(len(img) / 1024), 'KB')

if __name__ == '__main__':
    t = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); sheet() if os.environ.get('NOSHEET') else shoot_sheet(); R.seed(21)
    for n, f in (('a', houseA), ('b', houseB), ('c', houseC)):
        for q in (0, 1): R.seed(31 + ord(n)); bake(n + str(q), *f(q), 1.1)
    R.seed(4); bake('tree0', *juniper(), 1.0, lod=('tree1', .4))
    R.seed(6); bake('speck', *speck(), 1.0); bake('wall0', *drywall(2, 1.15, .7, 0, 2), .7); bake('wall1', *drywall(2, 1.15, .7, 1), .7); bake('edge0', *drywall(4.1, 1.7, .8, 0, 4), .9); bake('edge1', *drywall(4.1, 1.7, .8, 1), .9)
    bake('well0', *well(), .7, lod=('well1', .4)); bake('rock0', *rock(0), .9); bake('rock1', *rock(1), .9); bake('stall0', *stall(), .8, True, .7); bake('stall1', *stall(1), .8, True, .7); bake('terr', *terrace(), 2.2, True, .8); bake('ridge', *ridge(), .25, True, .7); write()
    if os.environ.get('BLEND'):
        [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]; [bpy.context.scene.collection.objects.link(bpy.data.objects.new(m.name, m)) for m in bpy.data.meshes if m.name.startswith('SM_')]; bpy.ops.wm.save_as_mainfile(filepath=os.environ['BLEND'])
    print('الوقت', round(time.time() - t), 'ث')
