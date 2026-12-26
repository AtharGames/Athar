"""نُقرة | يصنع أصوات الضربة والجدار والخشب والحفرة من تسجيلات CC0 نفسها، مع جسم منخفض مولّد (ضجيج ونزول نغمة قصير) حتى تُسمع قوية في سماعة الجوال.
python3 nuqra/sounds/make.py  ثم يطبع فرق كل صوت عن الخلفية بالديسيبل كما يُسمع في اللعبة."""
import subprocess, numpy as np, pathlib, re
H = pathlib.Path(__file__).resolve().parent; SR = 32000; r = np.random.default_rng(4)
def load(n): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(H / f'{n}.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).copy()
def rate(a, k): i = np.arange(0, len(a) - 1, k); return np.interp(i, np.arange(len(a)), a).astype(np.float32)
def body(f0, f1, d, g=1): t = np.arange(int(d * 2.2 * SR)) / SR; f = f1 + (f0 - f1) * np.exp(-t / (d * .35)); return g * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (d * .42)) * np.minimum(1, t / .0015)
def snap(d, g=1, lo=.35): n = int(d * 3 * SR); x = r.normal(size=n); y = np.zeros(n); q = 0
def noise(d, g=1, k=.5):
    n = int(d * 3 * SR); x = r.normal(size=n); y = np.empty(n); q = 0.
    for i in range(n): q += k * (x[i] - q); y[i] = q
    return g * y * np.exp(-np.arange(n) / SR / d)
def mixd(L, T):
    o = np.zeros(int(T * SR))
    for t, a in L: i = int(t * SR); m = min(len(a), len(o) - i); o[i:i + m] += a[:m]
    f = int(.02 * SR); o[-f:] *= np.linspace(1, 0, f); return o
def save(n, o, top=.89, drive=1.6): # تشبّع خفيف يرفع الجسم دون قص
    o = np.tanh(o / np.abs(o).max() * drive) / np.tanh(drive) * top; subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-b:a', '72k', str(H / f'{n}.mp3')], input=o.astype(np.float32).tobytes(), check=True); return o
if __name__ == '__main__':
    putt, cup, w1, w2 = load('putt'), load('cup'), load('wood1'), load('wood2')
    save('hit', mixd([(0, putt * 1.1), (0, body(420, 190, .075, .62)), (0, body(210, 95, .11, .5)), (0, noise(.006, .5, .8))], .34)) # إطلاق الكرة
    save('wall', mixd([(0, cup * 1.0), (0, rate(putt, 1.25) * .7), (0, body(640, 330, .05, .5)), (0, body(260, 140, .07, .35))], .32)) # خزف بخزف
    save('plank', mixd([(0, w1 * 1.1), (0, rate(w2, .82) * .6), (0, body(300, 150, .085, .75)), (0, body(520, 300, .04, .3))], .34)) # خشب
    c = lambda k, g: rate(cup, k) * g; save('hole', mixd([(0, rate(putt, .8) * .8), (0, body(330, 120, .13, .8)), (.075, c(.86, 1.0)), (.075, body(240, 110, .09, .55)), (.165, c(.98, .62)), (.235, c(1.1, .42)), (.285, c(1.2, .26)), (.32, c(1.28, .16))], .74), drive=1.9) # دخول الحفرة: سقوط ثم ارتجاج داخلها
    js = (H.parent / 'js/snd.js').read_text(); A = float(re.search(r'BED = ([\d.]+)', js)[1]); lv = lambda a: 20 * np.log10(max(np.sqrt((a[i:i + 1600] ** 2).mean()) for i in range(0, max(1, len(a) - 1600), 200)) + 1e-9); bed = lv(load('birds')) + 20 * np.log10(A); print(f'الخلفية (أعلى تغريدة) {bed:.1f} ديسيبل')
    G = dict(re.findall(r"(\w+): \[([\d.]+),", re.search(r'LV = \{(.*?)\};', js, re.S)[1]))
    for n, t in (('hit', 'الإطلاق'), ('wall', 'الجدار'), ('plank', 'الخشب'), ('hole', 'دخول الحفرة')): x = lv(load(n)); lo = float(G[n]); print(f'{t}: أهدأ ضربة أعلى من الخلفية بـ {x + 20 * np.log10(lo) - bed:.0f}، وأقواها بـ {x + 20 * np.log10(float(re.search(n + r": \[[\d.]+, ([\d.]+)", js)[1])) - bed:.0f} ديسيبل')
