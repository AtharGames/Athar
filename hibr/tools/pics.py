"""صور «حِبْر» الفوتوغرافية (PD12M، ملكية عامة): من مجلد التنزيل PH إلى media/pic ومعها MANIFEST"""
import json, os
from PIL import Image
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PH = os.environ.get('PH', '/home/claude/ph'); D = H + '/media/pic'; os.makedirs(D, exist_ok=True)
M = json.load(open(PH + '/pd.json')); rows = []; R = []; cat = q = ''; n = 0
for l in open(H + '/tools/src/pics.txt', encoding='utf8'):
    l = l.strip()
    if not l or l[0] == '#': continue
    if l[0] == '@': cat = l[1:]; continue
    if l[0] == '?': q = l[1:].strip(); continue
    p = l.split('|'); k, i = p[1].rsplit('_', 1); x = M[k][int(i)]; im = Image.open(f'{PH}/p/{p[1]}.jpg'); im.thumbnail((720, 540)); im.save(f'{D}/p{n:02d}.webp', quality=80)
    rows.append(f"| `p{n:02d}` | {p[2]} | {x['license']} | {x['url']} |"); R.append(dict(cat=cat, lv=p[0], q=q, m=f'pic/p{n:02d}', o=p[2:6])); n += 1
open(D + '/MANIFEST.md', 'w', encoding='utf8').write('# صور فوتوغرافية\n\nمن مجموعة [PD12M](https://huggingface.co/datasets/Spawning/PD12M) للصور ذات الملكية العامة.\n\n| الملف | الصورة | الرخصة | المصدر |\n|---|---|---|---|\n' + '\n'.join(rows) + '\n')
json.dump(R, open(H + '/tools/src/pics.json', 'w'), ensure_ascii=False, indent=0); print(n)
