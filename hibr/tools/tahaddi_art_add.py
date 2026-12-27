"""إضافة إلى hibr/tools/tahaddi_art.py: ألحق L_ADD بآخر L، و C_ADD بقاموس C.
للتجربة وحدها: python3 tahaddi_art_add.py <مجلد hibr/tools> [مجلد الإخراج]"""
L_ADD = '''honey|292529|s
paint|167518|s
axe|2591|s
rope|213899|s
tractor|171362|s
ink|306656|s'''
def scenes_add(A):
    im, sv, r = A.im, A.sv, A.random.Random(11)
    tree = lambda x, y, w, rot: f'<img src="{A.uri(A.ART/"palm.webp")}" style="left:{x}px;top:{y}px;width:{w}px;transform:rotate({rot}deg);filter:sepia(.75) brightness(.8)">'
    def puff(n, x0, x1, y0, y1, r0, r1, cols): return ''.join(f'<circle cx="{r.uniform(x0, x1):.0f}" cy="{r.uniform(y0, y1):.0f}" r="{r.uniform(r0, r1):.0f}" fill="{r.choice(cols)}"/>' for _ in range(n))
    def dust():   # عاصفة غبار تبتلع المدينة والنخلة
        city = im('city', 0, 96, 420, 0, 'filter:sepia(.9) saturate(1.5) brightness(.72) contrast(1.15);border-radius:0;-webkit-mask-image:linear-gradient(transparent,#000 35%)')
        back = '<rect width="420" height="420" rx="36" fill="#E9BE7C"/><circle cx="318" cy="70" r="30" fill="#FFE9B8" opacity=".85"/>'
        def wall(cs, dy, col, ed): return f'<g stroke="{ed}" stroke-width="13" fill="{ed}">' + ''.join(f'<circle cx="{x}" cy="{y+dy}" r="{q}"/>' for x, y, q in cs) + f'</g><g fill="{col}">' + ''.join(f'<circle cx="{x}" cy="{y+dy}" r="{q}"/>' for x, y, q in cs) + '</g>'
        B = [(20, 96, 62), (92, 120, 50), (146, 176, 46), (60, 190, 80), (30, 290, 90), (176, 246, 50), (120, 290, 80), (228, 312, 48), (190, 370, 80), (284, 360, 44), (60, 390, 90), (330, 400, 44), (384, 410, 40)]
        hi = ''.join(f'<path d="M{x-q*.55:.0f} {y-q*.1:.0f}Q{x-q*.35:.0f} {y-q*.62:.0f} {x+q*.25:.0f} {y-q*.58:.0f}" fill="none" stroke="#F0CB92" stroke-width="9" stroke-linecap="round"/>' for x, y, q in B[:8])
        c = wall(B, 0, '#C98F4A', '#7A4B1C') + wall([(x-34, y+58, q*.86) for x, y, q in B[3:]], 0, '#D9A764', '#A06B31') + hi
        dots = ''.join(f'<circle cx="{r.uniform(180, 410):.0f}" cy="{r.uniform(40, 330):.0f}" r="{r.uniform(2, 5.5):.1f}" fill="#9A6327" opacity=".8"/>' for _ in range(80))
        w = '<g fill="none" stroke="#FFF3DA" stroke-width="9" stroke-linecap="round" opacity=".95"><path d="M214 96H330Q362 92 358 66 350 48 332 57"/><path d="M236 236H372"/></g>'
        cut = '<defs><clipPath id="k"><rect width="420" height="420" rx="36"/></clipPath></defs>'
        return f'<div style="left:0;top:0;width:420px;height:420px;border-radius:36px;overflow:hidden">{sv(back)}{city}{tree(262, 140, 150, 18)}{sv(cut + f"<g clip-path=\"url(#k)\">{c}{dots}{w}</g>")}</div>'.replace('<svg ', '<svg class=q ').replace('<img ', '<img class=q ') + sv('<rect x="4" y="4" width="412" height="412" rx="34" fill="none" stroke="#fff" stroke-width="8"/>')
    def soup():   # صحن حساء يتصاعد منه البخار
        veg = ''.join(f'<rect x="{x}" y="{y}" width="24" height="15" rx="5" fill="{c}" stroke="#7A3A10" stroke-width="2" transform="rotate({a} {x} {y})"/>' for x, y, c, a in ((128, 214, '#F6A13A', 12), (196, 226, '#7DBB3F', -10), (262, 206, '#F6A13A', 24), (226, 196, '#F3E2A0', -20), (158, 236, '#7DBB3F', 30), (290, 226, '#F3E2A0', 8)))
        return sv('<g fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round"><path d="M146 134Q122 104 146 76T146 20"/><path d="M212 122Q188 92 212 64T212 8"/><path d="M278 134Q254 104 278 76T278 20"/></g>'
          '<path d="M24 208H396Q392 318 292 366H128Q28 318 24 208Z" fill="#fff" stroke="#fff" stroke-width="28" stroke-linejoin="round"/><ellipse cx="210" cy="210" rx="198" ry="66" fill="#fff"/><path d="M322 214L398 82" stroke="#fff" stroke-width="42" stroke-linecap="round"/>'
          '<path d="M26 212Q34 316 134 360H286Q386 316 394 212Z" fill="#2F86B8" stroke="#173F57" stroke-width="8" stroke-linejoin="round"/><path d="M52 276Q210 344 368 276" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="20 14"/><ellipse cx="210" cy="212" rx="184" ry="56" fill="#F4F8FA" stroke="#173F57" stroke-width="8"/><ellipse cx="210" cy="216" rx="160" ry="42" fill="#D9601E"/><ellipse cx="196" cy="208" rx="120" ry="26" fill="#EE7F2E"/>'
          + veg + '<path d="M318 220L396 84" stroke="#173F57" stroke-width="24" stroke-linecap="round"/><path d="M318 220L396 84" stroke="#C9D3D8" stroke-width="12" stroke-linecap="round"/><path d="M150 360H270L278 384H142Z" fill="#246C96" stroke="#173F57" stroke-width="8" stroke-linejoin="round"/>')
    def comet():   # مذنّب: رأس متوهج وذيلان في سماء الليل
        st = ''.join(f'<circle cx="{r.uniform(20, 400):.0f}" cy="{r.uniform(20, 400):.0f}" r="{r.uniform(1.4, 4):.1f}" fill="#fff" opacity="{r.uniform(.5, 1):.2f}"/>' for _ in range(52))
        return sv('<defs><linearGradient id="t" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#E8FBFF"/><stop offset=".35" stop-color="#7FD6FF" stop-opacity=".85"/><stop offset="1" stop-color="#2B7BE0" stop-opacity="0"/></linearGradient><linearGradient id="t2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FFF7D6"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></linearGradient><radialGradient id="h"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#D8F6FF"/><stop offset="1" stop-color="#59C2FF"/></radialGradient></defs><rect x="6" y="6" width="408" height="408" rx="38" fill="#0B1433" stroke="#fff" stroke-width="10"/>'
          + st + '<path d="M66 262Q196 142 396 22 300 210 158 354Z" fill="url(#t)"/><path d="M92 274Q250 190 402 120 282 276 150 334Z" fill="url(#t2)" opacity=".85"/><circle cx="112" cy="308" r="66" fill="#59C2FF" opacity=".28"/><circle cx="112" cy="308" r="50" fill="url(#h)" stroke="#fff" stroke-width="5"/>')
    def road():   # طريق معبّد في البر
        return sv('<defs><clipPath id="rc"><rect x="8" y="40" width="404" height="340" rx="34"/></clipPath></defs><rect x="8" y="40" width="404" height="340" rx="34" fill="#fff" stroke="#fff" stroke-width="16"/><g clip-path="url(#rc)"><rect y="40" width="420" height="140" fill="#8FD0FA"/><path d="M0 180L70 112 118 150 190 84 262 150 318 108 420 180Z" fill="#C9A06A" stroke="#7A5526" stroke-width="5" stroke-linejoin="round"/><rect y="176" width="420" height="210" fill="#E9C27F"/><path d="M186 176H234L396 384H24Z" fill="#4A4F55" stroke="#22262A" stroke-width="6" stroke-linejoin="round"/><path d="M194 180L60 384M226 180L360 384" stroke="#fff" stroke-width="7"/><path d="M206 190H214L215 208H205ZM203 224H217L219 254H201ZM199 274H221L224 312H196ZM193 334H227L231 384H189Z" fill="#FFD34D"/></g>')
    def arab():   # أعلام الدول العربية، بلا ما فيه الشهادة أو لفظ الجلالة
        f = 'ae kw qa bh om ye sy jo lb ps eg sd ly tn dz ma mr so dj km'.split()
        return sv('<rect x="2" y="42" width="416" height="270" rx="22" fill="#fff"/>')+''.join(im(n, (10 if k < 20 else 133)+(k % 5)*82, 54+(k//5)*64, 72, css='height:54px;object-fit:cover;border-radius:4px;box-shadow:0 0 0 1.5px #0003') for k, n in enumerate(f))
    return {
     'dust': (420, 420, dust), 'soup': (420, 420, soup), 'comet': (420, 420, comet),
     'road': (420, 420, road), 'arabFlags': (420, 420, arab),
     'feathers': (420, 420, lambda: im('feather', 0, 60, 260, -26)+im('feather', 90, 40, 280, 4, 'filter:hue-rotate(110deg)')+im('feather', 170, 90, 250, 34, 'filter:hue-rotate(230deg)')),
    }
MANIFEST_NAMES = 'dust soup comet feathers road arabFlags'
if __name__ == '__main__':
    import asyncio, sys, pathlib, shutil
    sys.path.insert(0, sys.argv[1]); import tahaddi_art as A
    A.OUT = A.R/'hibr/media/tah'
    if 'scenes' not in sys.argv: [A.one(l) for l in L_ADD.split('\n')]
    A.C = scenes_add(A); asyncio.run(A.scenes())
    out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    for n in [l.split('|')[0] for l in L_ADD.split('\n')] + MANIFEST_NAMES.split(): shutil.copy(A.OUT/f'{n}.webp', out/f'{n}.webp')
