"""تلاوات «من القارئ» حسب tools/src/qari.txt: ينزّل المصدر، ويقصّ الآيات كاملة عند موضع الوقف، ويوحّد ارتفاع الصوت، ويكتب MANIFEST.
python3 hibr/tools/qari.py  (يحتاج ffmpeg)"""
import os, re, subprocess, hashlib
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = H + '/media/qari'; T = os.environ.get('QARI_TMP', '/tmp/qr'); os.makedirs(T, exist_ok=True)
L = [l.strip().split('|') for l in open(H + '/tools/src/qari.txt', encoding='utf8') if l.strip() and l[0] != '#']; LUFS = -16
def src(u):
    f = f'{T}/{hashlib.md5(u.encode()).hexdigest()}.mp3'
    if not (os.path.exists(f) and os.path.getsize(f) > 5000): subprocess.run(['curl', '-sSfL', '--retry', '3', '-m', '180', '-A', 'AtharGames/1.0 (https://github.com/AtharGames/Athar)', '-o', f, u], check=True)
    return f
def one(p):
    f, o, w = src(p[7]), f'{D}/{p[1]}.mp3', f'{T}/{p[1]}.wav'; a, b = map(float, p[8].split('-')) if len(p) > 8 else (0, 0)
    cut = f'atrim={a}:{b},asetpts=PTS-STARTPTS,afade=in:d=0.03,afade=out:st={b-a-.2:.2f}:d=0.2,adelay=60,apad=pad_dur=0.15,' if b else ''
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f, '-af', cut + 'aresample=24000', '-ac', '1', w], check=True)
    i = float(re.findall(r'I:\s*(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', w, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', w, '-af', f'volume={LUFS-i:.2f}dB,alimiter=limit=0.89:level=false', '-ac', '1', '-ar', '24000', '-b:a', '40k', '-map_metadata', '-1', o], check=True)
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', o], capture_output=True, text=True).stdout)
with ThreadPoolExecutor(2) as ex: R = list(ex.map(one, L))
for f in os.listdir(D):
    if f.endswith('.mp3') and f[:-4] not in {p[1] for p in L}: print('ملف غير مستعمل', f)
print(len(L), 'مقطعًا، من', round(min(R)), 'إلى', round(max(R)), 'ث')
open(D + '/MANIFEST.md', 'w', encoding='utf8').write('# تلاوات «من القارئ»\n\nآيات كاملة من [EveryAyah](https://everyayah.com) و[المكتبة الصوتية للقرآن الكريم](https://mp3quran.net)، وعيّنات أئمة الرياض من [أئمة التراويح](https://taraweeh.org). قُصّت عند موضع الوقف ووُحّد ارتفاع صوتها فقط، بلا أي مؤثرات (`hibr/tools/qari.py`). اسم القارئ والآيات في `hibr/tools/src/qari.txt`.\n\n| الملف | المصدر |\n|---|---|\n' + '\n'.join(f'| `{p[1]}` | {p[7]} |' for p in L) + '\n')
