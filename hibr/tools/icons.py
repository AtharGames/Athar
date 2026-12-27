"""شعارات فئات «حِبْر»: رسم أصلي بخط حبر ثخين فوق بقعة حبر ملوّنة، ومعه رسوم assets/art (‏CC0).
python3 hibr/tools/icons.py   من جذر المستودع، والناتج hibr/img/cats/<id>.webp"""
import asyncio, base64, pathlib, math, random, sys
from playwright.async_api import async_playwright
R = pathlib.Path(__file__).resolve().parents[2]; ART = R/'assets/art'; OUT = R/'hibr/img/cats'; FLAG = R/'hibr/media/flags'
INK = '#2B1B12'
def A(n, x, y, w, h=None, rot=0, extra=''):
    p = ART/f'{n}.webp'; p = p if p.exists() else R/f'hibr/media/tah/{n}.webp'; h = h or w; d = base64.b64encode(p.read_bytes()).decode()
    return f'<image href="data:image/webp;base64,{d}" x="{x}" y="{y}" width="{w}" height="{h}" transform="rotate({rot} {x+w/2} {y+h/2})" {extra}/>'
def F(c, x, y, w, rot=0):
    d = base64.b64encode((FLAG/f'{c}.webp').read_bytes()).decode(); h = w*.75
    return f'<g transform="rotate({rot} {x+w/2} {y+h/2})"><image href="data:image/webp;base64,{d}" x="{x}" y="{y}" width="{w}" height="{h}"/><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="none" stroke="{INK}" stroke-width="4"/></g>'
P = lambda d, f='none', w=5, x='': f'<path d="{d}" fill="{f}" ' + ('' if 'stroke=' in x else f'stroke="{INK}" ') + f'stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {x}/>'
C = lambda x, y, r, f, w=5: f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" stroke="{INK}" stroke-width="{w}"/>'
Q = lambda x, y, w, h, f, r=6, s=5, rot=0: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" stroke="{INK}" stroke-width="{s}" transform="rotate({rot} {x+w/2} {y+h/2})"/>'
T = lambda t, x, y, s, f=INK, st='none', sw=0, rot=0, fam='Aref Ruqaa', w=700: f'<text x="{x}" y="{y}" font-family="{fam}" font-weight="{w}" font-size="{s}" text-anchor="middle" fill="{f}" stroke="{st}" stroke-width="{sw}" paint-order="stroke" transform="rotate({rot} {x} {y})">{t}</text>'
S = lambda t, x, y, s, f=INK, **k: T(t, x, y, s, f, fam='IBM Plex Sans Arabic', **k)
def blob(c, seed):
    r = random.Random(seed); n = 18; pts = []
    for i in range(n):
        a = i/n*math.tau; q = 82+r.random()*13; pts.append((100+math.cos(a)*q, 102+math.sin(a)*q*.94))
    d = ''; 
    for i in range(n):
        x, y = pts[i]; x2, y2 = pts[(i+1) % n]; mx, my = (x+x2)/2, (y+y2)/2; d += (f'M{mx:.0f} {my:.0f}' if i == 0 else '')
        x3, y3 = pts[(i+2) % n]; d += f'Q{x2:.0f} {y2:.0f} {(x2+x3)/2:.0f} {(y2+y3)/2:.0f}'
    dots = ''.join(f'<circle cx="{100+math.cos(a)*q:.0f}" cy="{100+math.sin(a)*q:.0f}" r="{z:.1f}" fill="{c}"/>' for a, q, z in [(r.random()*6.28, 93+r.random()*5, 2+r.random()*3) for _ in range(5)])
    return f'<path d="{d}Z" fill="{c}"/>{dots}'
# قطع مرسومة
def stand(x=0, y=0, col='#8A5A2B', page='#FFFBEF', edge='#1F7A4D'):
    return f'<g transform="translate({x} {y})">' + P('M42 172L128 108 140 122 62 184Z', col) + P('M158 172L72 108 60 122 138 184Z', col) + P('M100 104Q70 78 24 88L34 132Q74 122 100 140 126 122 166 132L176 88Q130 78 100 104Z', edge) + P('M100 98Q72 72 32 80L40 122Q76 114 100 132 124 114 160 122L168 80Q128 72 100 98Z', page) + P('M100 98V132', w=4) + P('M48 92q22-4 40 10M50 104q20-3 38 9M152 92q-22-4-40 10M150 104q-20-3-38 9', w=3) + '</g>'
def dome(x, y, s, c='#1F7A4D', b='#F3E3BF'):
    return f'<g transform="translate({x} {y}) scale({s})">' + P('M50 0V-16', w=5) + C(50, -20, 5, '#E9B949', 3) + P('M10 60Q4 28 50 2 96 28 90 60Z', c) + P('M6 60H94V74H6Z', '#E9B949') + P('M10 74H90V120H10Z', b) + P('M22 120V98Q30 84 38 98V120M42 120V98Q50 84 58 98V120M62 120V98Q70 84 78 98V120', '#7A4B22', 4) + '</g>'
def minaret(x, y, h, c='#F3E3BF'):
    return P(f'M{x} {y+h}V{y+24}H{x+20}V{y+h}Z', c) + P(f'M{x-4} {y+24}H{x+24}V{y+34}H{x-4}Z', '#E9B949') + P(f'M{x+2} {y+24}Q{x+10} {y} {x+18} {y+24}Z', '#1F7A4D') + P(f'M{x+10} {y+6}V{y-6}', w=4) + P(f'M{x+10} {y+50}v14', w=5)
def mabkhara(x=0, y=0):
    return f'<g transform="translate({x} {y})">' + P('M62 40Q50 26 62 14T64-8M84 36Q74 22 86 8T84-14', w=5, x='opacity=".55"') + P('M34 52L46 104H98L110 52 92 62 72 50 52 62Z', '#D9A441') + P('M56 72L72 60 88 72 72 88Z', '#8A4B1F') + P('M60 104L54 134H90L84 104Z', '#8A4B1F') + P('M44 134H100L110 156H34Z', '#D9A441') + '</g>'
def perfume(x, y, w, h, c, cap='#2B1B12', rot=0):
    return f'<g transform="translate({x} {y}) rotate({rot} {w/2} {h/2})">' + Q(w*.34, 0, w*.32, h*.2, cap, 4) + Q(w*.4, h*.18, w*.2, h*.1, '#E9D9B0', 2) + Q(0, h*.27, w, h*.73, '#F7F2E6', 10) + f'<path d="M4 {h*.55}Q{w/2} {h*.48} {w-4} {h*.55}V{h-12}Q{w-4} {h-4} {w-12} {h-4}H12Q4 {h-4} 4 {h-12}Z" fill="{c}"/>' + Q(w*.2, h*.58, w*.6, h*.24, '#FFFBEF', 3, 3) + '</g>'
def bars(cols, nums):
    o = ''
    for i, (c, n) in enumerate(zip(cols, nums)):
        x = 34 if i % 2 else 52; y = 36+i*34; o += Q(x, y, 112, 26, '#FFFBEF', 13) + P(f'M{x+20} {y+9}H{x+62}M{x+20} {y+17}H{x+50}', w=4, x='opacity=".45"') + C(x+99, y+13, 15, c) + S(n, x+99, y+20, 20, '#FFFBEF')
    return o
def tile(t, x, y, c, s=52, f='#2B1B12', rot=0): return Q(x, y, s, s, c, 10, 5, rot) + T(t, x+s/2, y+s*.72, s*.72, f, rot=rot)
def wave(x, y, hs, w=7, g=11, c='#B8322A'): return ''.join(f'<rect x="{x+i*g}" y="{y-h/2}" width="{w}" height="{h}" rx="3.5" fill="{c}" stroke="{INK}" stroke-width="3"/>' for i, h in enumerate(hs))
def hush(shirt, extra=''):
    return extra + P('M34 186Q36 136 78 130H122Q164 136 166 186Z', shirt) + P('M84 118H116V136Q100 148 84 136Z', '#D79A6B') + P('M64 74Q62 32 100 32T136 74Q136 122 100 126 64 122 64 74Z', '#E4AC7E') + P('M62 72Q54 26 100 24T138 72Q128 48 100 48T62 72Z', '#3A2417') + C(84, 78, 4, INK, 1) + C(116, 78, 4, INK, 1) + P('M76 66q8-6 16 0M108 66q8-6 16 0', w=4) + P('M88 104Q100 100 112 104', w=5) + P('M95 100Q95 84 101 84T107 100V138Q122 140 118 158 112 172 98 170 84 168 84 150 84 138 95 136Z', '#E4AC7E') + P('M108 146h10M108 156h9', w=3)
star8 = lambda x, y, r, c: P('M' + 'L'.join(f'{x+math.cos(i*math.pi/8)*(r if i%2==0 else r*.74):.1f} {y+math.sin(i*math.pi/8)*(r if i%2==0 else r*.74):.1f}' for i in range(16)) + 'Z', c)
crescent = lambda x, y, r, c='#E9B949': P(f'M{x+r*.5} {y-r*.86}A{r} {r} 0 1 0 {x+r*.5} {y+r*.86}A{r*.74} {r*.74} 0 1 1 {x+r*.5} {y-r*.86}Z', c)
qm = lambda x, y, s, c, rot=0: S('؟', x, y, s, c, st=INK, sw=9, rot=rot)
G, B, RD, Y, V, TL, OR = '#CFE3CF', '#CADDEB', '#F0CFC2', '#F3DFA6', '#DDD0EA', '#C6E3E1', '#F5D3AE'
I = {
 # إسلامي
 'islami': (G, dome(48, 58, 1.05) + minaret(150, 40, 130) + minaret(24, 40, 130) + crescent(100, 26, 13)),
 'a01': (Y, stand(0, -14)),
 'amma': (G, stand(0, 8) + T('عمّ', 104, 72, 46, '#1F7A4D', '#FFFBEF', 8)),
 'tabarak': (RD, stand(0, 8, '#6B3A1E', edge='#B8322A') + T('تبارك', 100, 66, 46, '#B8322A', '#FFFBEF', 8)),
 'a02': (OR, Q(44, 34, 92, 132, '#7A4B22', 8, 5, -8) + Q(56, 46, 68, 106, '#8F5A2C', 4, 3, -8) + star8(88, 98, 24, '#E9B949') + A('lens', 96, 92, 88)),
 'qari': (TL, stand(0, 14) + wave(46, 48, [16, 30, 48, 26, 56, 34, 60, 28, 42, 18])),
 'a03': (Y, A('scroll', 18, 18, 158) + T('حدثنا', 98, 84, 32) + P('M58 104H134M58 122H134M58 140H110', w=4, x='opacity=".5"') + crescent(164, 156, 18)),
 'a04': (B, P('M100 20V40', w=5) + P('M72 40H128L142 66H58Z', '#E9B949') + P('M58 66H142L132 146H68Z', '#FFF3C4') + P('M68 146H132L142 168H58Z', '#E9B949') + P('M100 132Q78 112 100 84 122 112 100 132Z', '#E5732A') + P('M84 66L78 146M116 66L122 146', w=4)),
 'a05': (G, P('M100 34V168M66 168H134', w=8) + C(100, 32, 9, '#E9B949') + P('M44 62H156', w=7) + P('M44 62L20 116H68ZM156 62L132 116H180Z', 'none', 4) + P('M16 116H72Q66 142 44 142T16 116ZM128 116H184Q178 142 156 142T128 116Z', '#E9B949')),
 'a06': (G, dome(24, 66, 1) + minaret(132, 34, 150) + A('palm', 138, 96, 66)),
 'a07': (B, P('M22 112H178Q168 164 126 164H74Q32 164 22 112Z', '#8A5A2B') + P('M58 112V82H142V112Z', '#C98B4A') + P('M50 82L100 52 150 82Z', '#B8322A') + P('M100 52V26', w=5) + P('M100 26L130 36 100 46Z', '#1F7A4D') + P('M82 112V94H100V112M30 128H170M40 144H160', w=4) + P('M10 172q14-12 28 0t28 0 28 0 28 0 28 0 28 0', '#6FB0CE', 5)),
 'a08': (RD, P('M50 178V28', w=8) + P('M54 32Q90 14 122 32T176 30V100Q148 120 118 100T54 102Z', '#1F7A4D') + star8(114, 66, 22, '#E9B949') + P('M30 178H72', w=7)),
 'a10': (OR, A('books', 30, 70, 128) + P('M118 76Q124 24 172 16 168 62 128 82Z', '#FFFBEF') + P('M112 92Q130 50 168 20', w=4)),
 'tarteeb_i': (G, star8(100, 100, 86, '#E9B949') + bars(['#1F7A4D', '#B8322A', '#1B5E9E', '#6B3A93'], '٣١٤٢')),
 # السعودية
 'haramain': (Y, minaret(152, 26, 150) + dome(12, 64, .9) + P('M74 100L128 84 180 100V172L128 180 74 172Z', '#1C1B1E') + P('M74 116L128 101 180 116V130L128 116 74 130Z', '#E9B949', 3) + P('M128 84V180', w=3, x='opacity=".5"') + P('M142 180V146L160 142V177Z', '#E9B949', 3)),
 'a13': (G, A('palm', 48, 12, 108) + P('M40 170Q100 156 150 118M160 170Q100 156 50 118', w=9) + P('M42 168Q100 154 148 120M158 168Q100 154 52 120', w=3, x='stroke="#E9B949"')),
 'shiarat_sa': (G, C(70, 72, 40, '#6B3A93') + P('M52 72q18-24 36 0', w=6, x='stroke="#fff"') + Q(92, 34, 74, 74, '#1F7A4D', 12, 5, 8) + A('palm', 100, 40, 58, rot=8) + P('M50 172L74 116H122L146 172Z', '#1B5E9E') + S('ر', 98, 160, 38, '#FFFBEF')),
 'matam': (OR, P('M22 128H178Q172 172 100 172T22 128Z', '#E8E1D2') + P('M34 128Q40 84 100 84T166 128Z', '#F0C24B') + ''.join(C(x, y, 5, '#FFFBEF', 2) for x, y in [(58, 112), (74, 98), (96, 108), (118, 96), (140, 112), (84, 120), (124, 120)]) + P('M80 88Q74 54 102 52 134 52 126 84 112 100 80 88Z', '#A8562A') + P('M122 62L150 40M146 34q10-4 10 6 8 0 4 8', '#FFFBEF', 6) + P('M56 70q-8-12 0-22t0-22M42 78q-8-12 0-22', w=4, x='opacity=".45"')),
 'supermarket': (B, P('M22 88H178L162 172H38Z', '#D13B2E') + P('M50 100L56 160M76 100L79 160M100 100V160M124 100L121 160M150 100L144 160M30 122H170M36 144H164', w=4) + A('banana', 32, 34, 60) + A('milk', 78, 18, 62) + A('apple', 120, 40, 50) + P('M22 88H178', w=9)),
 'hala': (RD, A('cake', 96, 82, 90) + P('M34 78Q18 116 28 160H84Q94 116 78 78Z', '#E9B949') + P('M32 78H80L74 56H38ZM56 56V36M48 36H64', '#E9B949') + P('M78 98Q104 90 116 60M32 100Q8 92 14 134L30 138', w=6) + P('M112 178Q106 146 112 140H140Q146 146 140 178Z', '#FFFBEF') + P('M114 150H138', w=4)),
 'majd': (B, Q(22, 48, 156, 104, '#5B3A20', 14) + Q(36, 60, 112, 80, '#BFE0EE', 8) + C(162, 80, 7, '#E9B949', 3) + C(162, 104, 7, '#E9B949', 3) + P('M66 48L44 18M112 48L140 16M52 152L44 176M148 152L156 176', w=6) + stand(48, 54).replace('translate(48 54)', 'translate(38 46) scale(.55)')),
 # عام
 'a11': (Y, A('openbook', 26, 84, 150) + T('ض', 104, 96, 74, '#B8322A', '#FFFBEF', 9)),
 'nahw': (RD, P('M34 72L80 58M112 46L158 32', w=10, x='stroke="#B8322A"') + P('M34 72L80 58', w=9, x='stroke="#B8322A"') + T('نحو', 98, 142, 78, INK, '#FFFBEF', 9) + T('ُ', 60, 104, 66, '#B8322A') + P('M118 168L164 154', w=9, x='stroke="#1B5E9E"')),
 'shir': (OR, A('scroll', 26, 22, 124) + P('M54 62H84M94 62H122M54 80H84M94 80H122M54 98H84M94 98H122', w=5, x='opacity=".6"') + P('M112 150Q124 72 184 48 178 118 128 144Z', '#1B5E9E') + P('M98 176Q128 112 180 54', w=5)),
 'a12': (B, P('M22 34H140Q150 34 150 44V96Q150 106 140 106H76L48 132V106H22Q12 106 12 96V44Q12 34 22 34Z', '#FFFBEF') + S('«…»', 80, 86, 46, '#B8322A') + P('M70 122H170Q184 122 184 136V164H156L170 184 138 164H76', '#1F7A4D') + qm(128, 158, 32, '#FFFBEF')),
 'a09': (Y, P('M24 172V84H44V68H60V84H76V68H124V84H140V68H156V84H176V172Z', '#D9B36C') + P('M80 172V128Q100 100 120 128V172Z', '#7A4B22') + P('M100 68V24', w=5) + P('M100 24L138 36 100 48Z', '#1F7A4D') + P('M40 104v16M56 104v16M144 104v16M160 104v16', w=6)),
 'a15': (V, A('hourglass', 30, 28, 96, 128) + A('scroll', 98, 72, 92)),
 'man': (B, P('M30 186Q32 134 82 128H112Q162 134 164 186Z', '#FFFBEF') + P('M66 74Q64 36 98 36T130 74Q130 116 98 120 66 116 66 74Z', '#D79A6B') + P('M58 80Q50 26 98 22T140 80L132 122Q136 70 98 62 62 70 66 122Z', '#FFFBEF') + P('M60 60Q98 40 136 60', w=8) + qm(98, 104, 52, '#B8322A') + P('M136 24H182V62H160L150 76V62H136Z', '#E9B949') + S('من؟', 159, 50, 18)),
 'a17': (Y, A('bulb', 22, 20, 110, 150) + qm(140, 150, 84, '#B8322A', 10)),
 'tech': (TL, A('laptop', 14, 48, 136) + Q(126, 66, 48, 96, '#2B3440', 10) + Q(132, 78, 36, 68, '#8AD0E4', 4, 3) + P('M50 40q32-28 64 0M64 52q18-16 36 0', w=6)),
 'a19': (G, A('elephant', 10, 26, 118) + A('lion', 92, 78, 96)),
 'a16': (B, P('M74 26H126M84 26V72L42 152Q36 174 58 174H142Q164 174 158 152L116 72V26', '#FFFBEF') + '<path d="M62 122H138L154 154Q158 170 142 170H58Q42 170 46 154Z" fill="#3FA796"/>' + C(84, 144, 7, '#FFFBEF', 3) + C(112, 134, 5, '#FFFBEF', 3) + C(118, 156, 8, '#FFFBEF', 3) + P('M62 122H138', w=4) + A('leaf', 130, 20, 56) if (ART/'leaf.webp').exists() else P('M74 26H126M84 26V72L42 152Q36 174 58 174H142Q164 174 158 152L116 72V26', '#FFFBEF') + '<path d="M62 122H138L154 154Q158 170 142 170H58Q42 170 46 154Z" fill="#3FA796"/>' + C(84, 144, 7, '#FFFBEF', 3) + C(118, 156, 8, '#FFFBEF', 3)),
 'a20': (G, A('tree', 30, 14, 118, 150) + A('butterfly', 124, 100, 62) + P('M24 172H176', w=6)),
 'apps': (V, Q(52, 16, 96, 168, '#2B3440', 18) + Q(62, 32, 76, 132, '#EAF3F7', 6, 3) + Q(68, 40, 28, 28, '#2FA866', 8, 3) + Q(104, 40, 28, 28, '#E8A02B', 8, 3) + Q(68, 76, 28, 28, '#D13B2E', 8, 3) + Q(104, 76, 28, 28, '#1B7FC4', 8, 3) + Q(68, 112, 28, 28, '#8257E5', 8, 3) + Q(104, 112, 28, 28, '#2B1B12', 8, 3) + P('M75 54l5 5 10-10M112 54h12M118 48v12M76 90h12M110 96l8-12 8 12M82 120v12M76 126h12M112 126h12', w=4, x='stroke="#fff"') + C(100, 174, 4, '#fff', 1)),
 'logos': (RD, C(100, 100, 66, '#6FB0CE') + P('M56 66Q86 60 82 88T60 118Q40 104 42 84ZM116 40Q150 48 160 78L138 90 124 74ZM108 116Q142 110 150 128 132 160 112 162Z', '#5FAE6B', 4) + Q(18, 22, 54, 54, '#E9B949', 12, 5, -10) + P('M32 54l10 8 18-22', w=7) + C(160, 150, 28, '#B8322A') + P('M148 150h24M160 138v24', w=7, x='stroke="#fff"') + P('M130 14L160 26 142 56Z', '#6B3A93')),
 'otoor_ar': (OR, mabkhara(8, 26) + perfume(124, 88, 50, 92, '#A8562A', '#E9B949')),
 'otoor_w': (V, perfume(26, 62, 72, 112, '#E7A6B6', '#E9B949', -6) + perfume(104, 24, 66, 148, '#1B5E9E', '#2B1B12', 7)),
 'cars': (TL, A('car', 14, 66, 172, 110) + P('M12 160H188', w=6) + P('M18 104q-12-4-10-16t16-8M8 126h16', w=5, x='opacity=".5"') + P('M100 20L134 74H66Z', '#E9B949') + P('M100 40V56M100 64v1', w=7)),
 'tarteeb': (B, bars(['#E5732A', '#1B5E9E', '#1F7A4D', '#B8322A'], '٤٢١٣')),
 # دول
 'a14': (B, C(100, 88, 62, '#6FB0CE') + P('M58 56Q88 50 84 78T62 108Q42 94 44 74ZM116 32Q148 40 158 68L138 80 122 64ZM106 104Q138 98 148 116 128 146 110 148Z', '#5FAE6B', 4) + P('M36 40Q14 100 62 148 100 172 146 144M100 162V178M70 180H130', w=7)),
 'awasem': (Y, P('M20 174V104H52V174ZM148 174V92H182V174Z', '#D9B36C') + P('M58 174V70H96V174Z', '#8AA6C1') + P('M100 174V40L121 16 142 40V174Z', '#B8322A') + P('M68 84h18M68 100h18M68 116h18M68 132h18M112 60h18M112 78h18M112 96h18M112 114h18M112 132h18M30 118h12M30 136h12M158 108h14M158 126h14M158 144h14', w=5, x='stroke="#FFF3C4"') + P('M10 174H190', w=6)),
 'flags': (B, P('M8 46Q100 84 192 40', w=4) + F('sa', 20, 58, 66, 8) + F('jp', 106, 60, 66, -8) + P('M8 112Q100 146 192 108', w=4) + F('tr', 22, 122, 62, 7) + F('br', 108, 124, 62, -7)),
 'flagcolor': (RD, Q(24, 34, 120, 88, '#FFFBEF', 4) + P('M24 63H144M24 93H144', w=4) + '<rect x="27" y="37" width="114" height="24" fill="#1F7A4D"/><rect x="27" y="96" width="114" height="24" fill="#D9D3C4"/>' + P('M24 34H144V122H24Z', w=5) + S('؟', 84, 118, 28, '#B8322A') + '<g transform="rotate(38 140 130)">' + Q(130, 70, 18, 66, '#D9A441', 6) + P('M126 136H152L148 168Q139 180 130 168Z', '#B8322A') + '</g>'),
 'maps': (TL, A('map', 14, 30, 160) + A('pin', 98, 14, 72)),
 # تفكير وتمثيل
 'a18': (Y, C(50, 70, 34, '#1B9AAA') + qm(50, 84, 40, '#FFFBEF') + C(118, 104, 58, '#7FB83E') + qm(118, 132, 80, '#FFFBEF') + C(52, 146, 26, '#E8A02B') + qm(52, 157, 30, '#FFFBEF')),
 'mathal': (G, A('puzzle', 18, 74, 88) + P('M74 24H176Q186 24 186 34V88Q186 98 176 98H128L106 122V98H74Q64 98 64 88V34Q64 24 74 24Z', '#FFFBEF') + T('مَثَل', 125, 74, 42, '#B8322A') + A('key', 112, 118, 72)),
 'rakkez': (B, P('M26 178Q30 120 70 112H130Q170 120 174 178Z', '#4B5563') + P('M62 72Q60 34 100 34T138 72Q138 116 100 120 62 116 62 72Z', '#E4AC7E') + P('M60 62Q58 22 100 20T140 62Q124 42 100 42T60 62Z', '#2B1B12') + Q(88, 64, 24, 16, '#5A5A63', 4) + C(72, 76, 24, '#8AD0E4', 7) + C(128, 76, 24, '#8AD0E4', 7) + P('M62 66q6-8 14-8M118 66q6-8 14-8', w=4, x='stroke="#fff"') + P('M90 106Q100 112 110 106', w=5) + P('M36 150Q28 104 54 92L66 100M164 150Q172 104 146 92L134 100', '#E4AC7E')),
 'rebus': (OR, Q(18, 22, 88, 80, '#FFFBEF', 4, 5, -8) + A('horse', 30, 30, 62, rot=-8) + Q(96, 96, 88, 80, '#FFFBEF', 4, 5, 7) + A('wave', 106, 110, 68, rot=7) + P('M78 116H102M90 104V128', w=17) + P('M78 116H102M90 104V128', w=8, x='stroke="#E9B949"')),
 'sound': (TL, P('M22 76H54L98 38V162L54 124H22Z', '#E5732A') + P('M54 76V124', w=5) + P('M118 72Q136 100 118 128M138 54Q166 100 138 146M158 38Q196 100 158 162', w=9)),
 'zoom': (B, A('butterfly', 20, 30, 110) + C(118, 92, 46, 'rgba(190,226,240,.55)', 8) + P('M88 74q8-18 26-20', w=5, x='stroke="#fff"') + P('M150 126L180 164', w=17) + P('M151 128L179 162', w=8, x='stroke="#D9A441"')),
 'rev': (V, wave(44, 100, [18, 34, 60, 40, 70, 46, 62, 30, 44, 20], c='#1B5E9E') + P('M30 74Q50 22 110 26L106 10 142 34 108 56 110 42Q66 38 46 80ZM170 126Q150 178 90 174L94 190 58 166 92 144 90 158Q134 162 154 120Z', '#E9B949')),
 'letters': (OR, tile('س', 74, 70, '#E5732A', 58, '#FFFBEF') + tile('أ', 74, 6, '#FFFBEF', 56) + tile('ح', 136, 70, '#FFFBEF', 56) + tile('ب', 12, 72, '#FFFBEF', 56) + tile('ق', 74, 134, '#FFFBEF', 56)),
 'word': (RD, hush('#F2EFE6', A('fire', 14, 30, 44) + A('key', 142, 36, 46))),
 'wordg': (G, hush('#2B3440', A('umbrella', 6, 26, 56) + A('scissors', 142, 34, 50))),
 'tahaddi': ('#0F6A22', A('poison', 100, 22, 96) + A('kiss', 6, 84, 92) + P('M96 74V110M78 92H114', w=20) + P('M96 74V110M78 92H114', w=10, x='stroke="#fff"')),
}
I.update({   # دواوين «ديوان»: لكل ديوان صورته
 'khulafa': (Y, ''.join(P(f'M{x-19} {y+4}Q{x-22} {y-22} {x} {y-24} {x+22} {y-22} {x+19} {y+4} {x} {y+10} {x-19} {y+4}Z', c) + P(f'M{x-16} {y-6}Q{x} {y-16} {x+16} {y-6}', w=4) for x, y, c in [(56, 78, '#FFFBEF'), (144, 78, '#1F7A4D'), (56, 142, '#B8322A'), (144, 142, '#1B5E9E')]) + star8(100, 106, 20, '#E9B949')),
 'salah': (TL, '<g transform="rotate(-10 100 100)">' + Q(52, 26, 96, 148, '#B8322A', 4) + Q(62, 36, 76, 128, '#1F7A4D', 2, 3) + P('M74 156V88Q74 62 100 48 126 62 126 88V156Z', '#F3E3BF', 4) + star8(100, 100, 15, '#E9B949') + P('M56 26v-10M70 26v-10M84 26v-10M100 26v-10M116 26v-10M130 26v-10M144 26v-10M56 174v10M70 174v10M84 174v10M100 174v10M116 174v10M130 174v10M144 174v10', w=4) + '</g>'),
 'maarik': (RD, P('M36 34L150 158M164 34L50 158', w=13) + P('M36 34L150 158M164 34L50 158', w=5, x='stroke="#D9DDE2"') + P('M128 160L156 134M72 160L44 134', w=9) + C(100, 96, 42, '#8A5A2B') + C(100, 96, 27, '#E9B949') + C(100, 96, 9, '#B8322A')),
 'duwal': (Y, C(84, 100, 60, '#E9B949') + C(84, 100, 46, 'none', 3) + T('دولة', 84, 114, 38) + C(146, 142, 32, '#D9A441') + star8(146, 142, 17, '#FFF3C4') + crescent(150, 44, 20, '#1F7A4D')),
 'ibntaymiyyah': (B, P('M44 176V104Q44 90 58 90H112Q126 90 126 104V176Z', '#1B5E9E') + P('M60 90V74H110V90', '#E9B949') + P('M86 74Q112 20 172 18 166 66 98 84Z', '#FFFBEF') + P('M80 96Q116 52 168 22', w=4) + Q(30, 160, 142, 22, '#8A5A2B', 6) + Q(38, 138, 126, 22, '#B8322A', 6)),
 'sumait': (OR, P('M58 34Q92 20 132 34 152 40 150 62 176 78 156 96 132 128 122 160 104 186 90 158 88 122 72 110 42 108 34 76 38 48 58 34Z', '#1F7A4D') + P('M98 118Q62 92 80 72 94 62 98 78 102 62 116 72 134 92 98 118Z', '#B8322A')),
 'asma': (G, star8(100, 100, 78, '#1F7A4D') + star8(100, 100, 56, '#E9B949') + C(100, 100, 34, '#FFFBEF') + S('٩٩', 100, 114, 38, '#1F7A4D')),
})
I.update({   # الفئات الثماني الجديدة، ديسمبر ٢٠٢٦
 'adhkar': (TL, ''.join(P(f'M{100+math.cos(a)*50:.0f} {70+math.sin(a)*50:.0f}L{100+math.cos(a)*66:.0f} {70+math.sin(a)*66:.0f}', w=8, x='stroke="#E9B949"') for a in [math.pi*(1.08+.12*k) for k in range(4)]) + C(82, 72, 36, '#E9B949') + P('M116 34Q152 40 152 74 152 108 112 110 134 96 132 72 131 48 116 34Z', '#FFFBEF') + star8(166, 48, 10, '#FFFBEF') + P('M100 128Q66 104 26 116L32 172Q72 162 100 180 128 162 168 172L174 116Q134 104 100 128Z', '#1F7A4D') + P('M100 124Q70 100 34 108L40 160Q76 152 100 170 124 152 160 160L166 108Q130 100 100 124Z', '#FFFBEF') + P('M100 124V170', w=4) + P('M52 122q18-2 34 8M54 138q16-2 32 8M148 122q-18-2-34 8M146 138q-16-2-32 8', w=4)),
 'hisba': (B, '<g transform="rotate(-8 84 104)">' + Q(32, 32, 104, 146, '#FFFBEF', 14) + Q(46, 46, 76, 34, '#1F7A4D', 6, 4) + S('٧×٨', 84, 73, 26, '#FFFBEF') + ''.join(Q(46+(k % 3)*27, 92+(k//3)*26, 21, 19, '#E9B949' if k % 3 < 2 else '#B8322A', 5, 3.5) for k in range(9)) + '</g>' + Q(137, 84, 18, 14, '#8A5A2B', 3, 4) + C(146, 132, 38, '#E9B949') + C(146, 132, 28, '#FFFBEF', 4) + P('M146 132V112M146 132L160 140', w=6)),
 'yajma': (G, C(74, 80, 46, 'none', 19) + C(126, 80, 46, 'none', 19) + C(100, 126, 46, 'none', 19) + P('M28 80a46 46 0 1 0 92 0a46 46 0 1 0-92 0', w=10, x='stroke="#E9B949"') + P('M80 80a46 46 0 1 0 92 0a46 46 0 1 0-92 0', w=10, x='stroke="#1B5E9E"') + P('M54 126a46 46 0 1 0 92 0a46 46 0 1 0-92 0', w=10, x='stroke="#B8322A"') + star8(100, 96, 17, '#FFFBEF')),
 'ghalat': (Y, '<g transform="rotate(5 90 100)">' + Q(24, 32, 124, 142, '#FFFBEF', 6) + P('M42 58H130M42 82H92M112 82H130M42 106H130M42 130H102', w=6) + '</g>' + C(110, 84, 40, '#CFE8F2', 9) + P('M92 66L128 102M128 66L92 102', w=17) + P('M92 66L128 102M128 66L92 102', w=9, x='stroke="#B8322A"') + P('M139 113L172 148', w=26) + P('M141 115L171 147', w=14, x='stroke="#8A5A2B"')),
 'aqsa': (B, P('M20 176H180V160H20Z', '#D9C79A') + P('M34 160V112H166V160Z', '#2F86B8') + P('M34 126H166', w=4) + ''.join(P(f'M{x} 160V142Q{x} 132 {x+9} 130 {x+18} 132 {x+18} 142V160Z', '#173F57', 4) for x in (44, 70, 112, 138)) + P('M91 160V140Q91 130 100 127 109 130 109 140V160Z', '#8A5A2B', 4) + Q(62, 90, 76, 22, '#FFFBEF', 2) + P('M74 94v14M88 94v14M100 94v14M112 94v14M126 94v14', w=4) + P('M64 90Q54 44 100 30 146 44 136 90Z', '#E9B949') + P('M82 86Q76 52 100 32M118 86Q124 52 100 32', w=3) + P('M100 30V16', w=5) + '<g transform="rotate(-20 100 12)">' + P('M106 4a9 9 0 1 0 0 15 7 7 0 1 1 0-15Z', '#E9B949', 3) + '</g>'),
 'aklat': (OR, P('M58 184Q46 164 62 148 64 160 72 162 70 142 88 130 88 150 98 156 104 140 116 132 114 152 126 158 136 152 136 142 154 160 142 184Z', '#E4572E') + P('M80 184Q76 170 88 160 92 170 100 168 108 160 112 162 122 172 118 184Z', '#F6C445', 3) + P('M30 82H170Q170 138 140 144H60Q30 138 30 82Z', '#6E7B82') + P('M46 96Q48 124 66 132', w=5, x='stroke="#C7D0D4"') + P('M30 92H14V108M170 92H186V108', w=7) + P('M24 82Q24 72 36 72H164Q176 72 176 82Z', '#4B565C') + P('M44 72Q58 46 100 46 142 46 156 72Z', '#FFFBEF') + P('M60 64l8-6M82 60l6 6M104 56l8 6M126 62l8-5', w=4) + P('M78 38Q70 28 78 18M100 34Q92 24 100 12M122 38Q114 28 122 18', w=6)),
 'barr': ('#C46A2C', C(150, 46, 17, '#FFF3C4', 4) + P('M8 158Q50 134 100 150 150 134 192 156L176 184H24Z', '#E8BE7A', 4) + P('M22 150L84 50 146 150Z', '#7A2F24') + P('M84 50L64 150H104Z', '#2B1B12', 4) + P('M44 116L56 122M36 130L52 137M124 116L112 122M132 130L116 137', w=5, x='stroke="#FFFBEF"') + P('M84 50V38M22 150L10 160M146 150L156 160', w=5) + P('M134 176L176 162M134 162L176 176', w=11) + P('M136 175L174 163M136 163L174 175', w=5, x='stroke="#8A5A2B"') + P('M140 164Q132 146 146 136 148 146 152 144 150 130 160 122 162 138 170 144 178 154 168 166Z', '#E4572E', 4) + P('M150 164Q146 154 155 147 164 154 160 164Z', '#F6C445', 2.5)),
 'english': (RD, '<g transform="rotate(-7 100 100)">' + P('M44 40Q44 26 58 26H150V158H58Q44 158 44 172Z', '#1B5E9E') + P('M44 172Q44 158 58 158H150V182H58Q44 182 44 172Z', '#FFFBEF') + P('M60 170H150', w=3) + P('M62 26V158', w=4) + T('A', 92, 92, 54, '#FFFBEF', INK, 8, fam='IBM Plex Sans Arabic') + T('B', 124, 136, 46, '#E9B949', INK, 8, fam='IBM Plex Sans Arabic') + '</g>' + P('M150 176L132 120 142 116 162 170Z', '#E9B949', 4) + P('M150 176L162 170 160 184Z', '#2B1B12', 3) + P('M132 120L142 116 139 107 129 111Z', '#E58A8A', 4)),
})
async def main():
    font = base64.b64encode((R/'hibr/fonts/aref-ruqaa-700.woff2').read_bytes()).decode()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); q = await b.new_page(viewport={'width': 260, 'height': 260})
        for i, (k, (c, s)) in enumerate(I.items()):
            if len(sys.argv) > 1 and k not in sys.argv[1:]: continue
            await q.set_content(f'''<style>@font-face{{font-family:"Aref Ruqaa";src:url(data:font/woff2;base64,{font})}}body{{margin:0;background:transparent}}</style><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@700&display=swap" rel="stylesheet"><svg id="s" width="240" height="240" viewBox="0 0 200 200" direction="rtl">{blob(c, i+3)}{s}</svg>''')
            await q.evaluate('document.fonts.ready'); await q.wait_for_timeout(60)
            await q.locator('#s').screenshot(path='/tmp/i.png', omit_background=True)
            from PIL import Image; Image.open('/tmp/i.png').save(OUT/f'{k}.webp', quality=84, method=6)
        await b.close()
    print(len(I))
if __name__ == '__main__': asyncio.run(main())
