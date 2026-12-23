"""يولّد ملف المقدّم host.pdf من answers.js: صفحة لكل سؤال برقمه، وفهرس أرقام يُضغط.
   python3 sada/host/make.py <مجلد خطوط ibm-plex-sans-arabic>   (npm pack @fontsource/ibm-plex-sans-arabic)"""
import base64, hashlib, html, json, pathlib, subprocess, sys
from playwright.sync_api import sync_playwright
S = pathlib.Path(__file__).resolve().parents[1]; F = pathlib.Path(sys.argv[1])
B = json.loads(subprocess.check_output(['node', '-e', 'const M=require(process.argv[2]),k=(t)=>M.tokens(t).join(" ");console.log(JSON.stringify(require(process.argv[1]).map(x=>({...x,answers:x.answers.map(a=>{const h=new Set([k(a.t)]);return {...a,syn:a.syn.filter(t=>!h.has(k(t))&&h.add(k(t)))}})}))))', str(S / 'answers.js'), str(S / 'match.js')]))
ar = lambda n: ''.join('٠١٢٣٤٥٦٧٨٩'[int(c)] for c in str(n)); e = html.escape
u = lambda p: 'data:font/woff2;base64,' + base64.b64encode(p.read_bytes()).decode()
face = lambda w: f"@font-face{{font-family:P;font-weight:{w};src:url({u(F / f'ibm-plex-sans-arabic-arabic-{w}-normal.woff2')})}}"
def page(i, x):
    L = sorted(x['answers'], key=lambda a: -a['p'])
    def row(k, a):
        syn = '، '.join(e(t) for t in a['syn'] if t); return f'<li class="{"off" if k >= 7 else ""}"><i>{ar(k + 1) if k < 7 else "–"}</i><div><b>{e(a["t"])}</b>{f"<small>{syn}</small>" if syn else ""}</div><em>{ar(a["p"])}</em></li>'
    out = '<li class="cut">ليس على اللوحة: احسبه غلط</li>' if len(L) > 7 else ''
    return f'<section id="q{i}"><header><span class="n">{ar(i)}</span><h2>{e(x["q"])}</h2></header><ol>{"".join((out if k == 7 else "") + row(k, a) for k, a in enumerate(L))}</ol><footer><a href="#top">كل الأرقام</a>{f"<a href=#q{i + 1}>التالي {ar(i + 1)}</a>" if i < len(B) else ""}</footer></section>'
doc = f'''<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>ملف المقدم - صدى</title><style>{face(500)}{face(700)}@font-face{{font-family:R;src:url({u(S / 'fonts/reem-kufi-700.woff2')})}}
@page{{size:100mm 178mm;margin:0}}*{{box-sizing:border-box;margin:0;padding:0}}body{{font:500 11pt/1.45 P;color:#2A1424;-webkit-print-color-adjust:exact;print-color-adjust:exact}}a{{color:inherit;text-decoration:none}}
section{{width:100mm;height:178mm;padding:6mm 6mm 5mm;break-after:page;display:flex;flex-direction:column;background:#FFF8EC;overflow:hidden}}section:last-child{{break-after:auto}}
#top{{background:#3B1D3B;color:#FFF1DC}}h1{{font:700 34pt/1.1 R;text-align:center}}#top p{{font-size:10.5pt;margin-top:1.5mm}}#top p b{{color:#FFC65C}}.grid{{display:grid;grid-template-columns:repeat(8,1fr);gap:1.3mm;margin-top:auto}}.grid a{{height:8.8mm;display:grid;place-items:center;font-weight:700;font-size:13pt;background:#F3D3A2;color:#3A1719;border-radius:2mm}}
header{{display:flex;gap:3.5mm;align-items:center;padding-bottom:3mm;border-bottom:.7mm solid #A8683F}}.n{{flex:none;min-width:14mm;height:14mm;padding:0 2mm;display:grid;place-items:center;border-radius:3mm;background:#3B1D3B;color:#FFC65C;font-weight:700;font-size:20pt;line-height:1}}h2{{font-size:15pt;line-height:1.35}}
ol{{list-style:none;flex:1;display:flex;flex-direction:column;justify-content:space-evenly}}li{{display:grid;grid-template-columns:8mm 1fr 10mm;gap:2.5mm;align-items:center}}li i{{width:8mm;height:8mm;border-radius:2mm;display:grid;place-items:center;font-style:normal;font-weight:700;font-size:13pt;background:#874A3C;color:#FFF1DC}}li b{{display:block;font-size:14.5pt;line-height:1.3}}li small{{display:block;font-size:9pt;line-height:1.4;color:#6B4A50}}li em{{font-style:normal;font-weight:700;font-size:16pt;text-align:left}}
li.cut{{display:block;font-size:9pt;font-weight:700;color:#A23B2A;border-top:.4mm dashed #A8683F;padding-top:1mm}}li.off{{opacity:.75}}li.off i{{background:none;color:#6B4A50}}
footer{{display:flex;justify-content:space-between;font-weight:700;font-size:11pt;color:#874A3C;padding-top:2mm;border-top:.3mm solid #E3C9A4}}</style>
<section id="top"><h1>صدى</h1><p><b>١.</b> رقم السؤال مكتوب على الشاشة. اضغط الرقم نفسه هنا.</p><p><b>٢.</b> رقم الجواب هنا هو رقم لوحه على الجبل. قالوه؟ اضغط لوحه.</p><p><b>٣.</b> الكلام الصغير تحت الجواب يُقبل أيضًا، وما يشبهه في المعنى حكمه لك.</p><p><b>٤.</b> الألواح تقل مع الجولات: ٧ ثم ٦ ثم ٥ ثم ٤. جواب رقمه أكبر من عدد الألواح يُحسب غلط.</p><div class="grid">{''.join(f'<a href="#q{i}">{ar(i)}</a>' for i in range(1, len(B) + 1))}</div></section>
{''.join(page(i, x) for i, x in enumerate(B, 1))}</html>'''
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--no-sandbox']); q = b.new_page(); q.set_content(doc); q.evaluate('document.fonts.ready'); q.wait_for_timeout(400)
    bad = q.evaluate("[...document.querySelectorAll('section')].filter(s=>s.scrollHeight>s.clientHeight+1||[...s.querySelectorAll('ol')].some(o=>o.scrollHeight>o.clientHeight+1)).map(s=>s.id)"); assert not bad, f'صفحات ضاقت: {bad}'
    q.pdf(path=str(S / 'host.pdf'), prefer_css_page_size=True, print_background=True); b.close()
# الروابط بعنوان الصفحة نفسها لا باسم: تفهمها عارضات الجوال أكثر
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ArrayObject, DictionaryObject, NameObject, NullObject
r = PdfReader(S / 'host.pdf'); D = {k: r.get_destination_page_number(v) for k, v in r.named_destinations.items()}; w = PdfWriter(clone_from=r); n = 0
for g in w.pages:
    for a in g.get('/Annots') or []:
        a = a.get_object(); k = a.get('/Dest')
        if isinstance(k, str): del a['/Dest']; a[NameObject('/A')] = DictionaryObject({NameObject('/S'): NameObject('/GoTo'), NameObject('/D'): ArrayObject([w.pages[D[str(k)]].indirect_reference, NameObject('/Fit')])}); n += 1
assert n >= len(B) * 3 - 1, n
w.write(S / 'host.pdf')
print('host.pdf', len(B) + 1, 'صفحة', (S / 'host.pdf').stat().st_size)
(S / 'host/bank.sha').write_text(hashlib.sha1((S / 'answers.js').read_bytes()).hexdigest()[:12] + '\n')
