"""ينزّل تلاوات «من القارئ» من everyayah.com حسب tools/src/qari.txt ويكتب MANIFEST"""
import os, subprocess, urllib.request, time
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = H + '/media/qari'; rows = []; T = '/tmp/qr'; os.makedirs(T, exist_ok=True)
L = [l.strip().split('|') for l in open(H + '/tools/src/qari.txt', encoding='utf8') if l.strip()]
for i, p in enumerate(L):
    u = f'https://everyayah.com/data/{p[1]}/{p[6]}.mp3'; t = f'{T}/{p[1]}_{p[6]}.mp3'; o = f'{D}/q{i:02d}.mp3'
    for k in range(4):
        if os.path.exists(t) and os.path.getsize(t) > 5000: break
        try: open(t, 'wb').write(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'AtharGames/1.0'}), timeout=60).read())
        except Exception as e: print(i, p[1], p[6], e); time.sleep(3)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', t, '-ac', '1', '-ar', '24000', '-b:a', '40k', '-map_metadata', '-1', o], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', o], capture_output=True, text=True).stdout); print(f'{i:02d} {d:.0f}ث', end=' ')
    rows.append(f'| `q{i:02d}` | {u} |')
open(D + '/MANIFEST.md', 'w', encoding='utf8').write('# تلاوات «من القارئ»\n\nآيات كاملة من [EveryAyah](https://everyayah.com)، حُوّلت إلى حجم أخف بلا قصّ ولا مؤثرات (`hibr/tools/qari.py`). اسم القارئ في `hibr/tools/src/qari.txt`.\n\n| الملف | المصدر |\n|---|---|\n' + '\n'.join(rows) + '\n')
