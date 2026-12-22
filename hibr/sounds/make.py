"""أصوات «حِبْر»: قصّ ومعالجة تسجيلات CC0 حقيقية (المصادر في MANIFEST.md)، وقطرة حبر مولّدة حسابيًا.
python3 make.py <مجلد sounds/library في khaam-motion-sounds>"""
import subprocess, sys, numpy as np, pathlib
L, O, SR = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent, 44100
def ff(out, *a): subprocess.run(['ffmpeg', '-v', 'error', '-y', *a, '-ac', '1', '-ar', str(SR), '-b:a', '80k', str(O / out)], check=True)
f = lambda n: str(next(L.glob(n + '.*')))
# ريشة تكتب: احتكاك أخف وأحدّ من القلم، بلا قاع
ff('quill1.mp3', '-ss', '0.15', '-t', '0.62', '-i', f('pen-underline'), '-af', 'asetrate=44100*1.22,aresample=44100,highpass=f=900,lowpass=f=9000,afade=t=in:d=0.02,afade=t=out:st=0.4:d=0.1,loudnorm=I=-20:TP=-3')
ff('quill2.mp3', '-ss', '0.95', '-t', '0.6', '-i', f('pen-underline'), '-af', 'asetrate=44100*1.12,aresample=44100,highpass=f=900,lowpass=f=9000,afade=t=in:d=0.02,afade=t=out:st=0.42:d=0.1,loudnorm=I=-20:TP=-3')
ff('quill-long.mp3', '-ss', '0.1', '-t', '2.3', '-i', f('pen-signature'), '-af', 'asetrate=44100*1.16,aresample=44100,highpass=f=800,lowpass=f=9000,afade=t=in:d=0.03,afade=t=out:st=1.7:d=0.25,loudnorm=I=-20:TP=-3')
# خربشة الاستيلاء: حبر ينفرش على الورق
ff('scratch.mp3', '-ss', '0.3', '-t', '0.5', '-i', f('wrapping-paper'), '-ss', '0.1', '-t', '0.5', '-i', f('pen-underline'), '-filter_complex', '[0]highpass=f=500,volume=0.7[a];[1]asetrate=44100*0.9,aresample=44100[b];[a][b]amix=2:normalize=0,afade=t=out:st=0.34:d=0.14,loudnorm=I=-19:TP=-3')
# ضربة الختم: ختم حقيقي فوق ثقل ورق
ff('seal.mp3', '-i', f('stamp-press'), '-i', f('paper-stack-drop'), '-filter_complex', '[0]asetrate=44100*0.82,aresample=44100[a];[1]asetrate=44100*0.8,aresample=44100,volume=1.5[b];[a][b]amix=2:normalize=0,loudnorm=I=-14:TP=-2')
ff('sheet.mp3', '-i', f('paper-slide'), '-af', 'loudnorm=I=-22:TP=-3')
ff('glass.mp3', '-i', f('cup-on-table'), '-af', 'asetrate=44100*1.5,aresample=44100,highpass=f=500,loudnorm=I=-21:TP=-3')
ff('tick.mp3', '-i', f('button-click'), '-af', 'asetrate=44100*0.8,aresample=44100,loudnorm=I=-20:TP=-3')
# قطرة الحبر: فقاعة هواء يرتفع ترددها بسرعة ثم تخمد (طبيعة صوت القطرة، ليست نغمة)
def drop(name, f0, f1, d):
    t = np.arange(int(SR * d)) / SR; fr = f0 + (f1 - f0) * (t / d) ** 0.6; x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 26) * np.minimum(1, t / 0.002)
    n = np.random.default_rng(4).normal(size=len(t)) * np.exp(-t * 240) * 0.25; y = np.concatenate([(x + n) * 0.5, np.zeros(int(SR * 0.05))]).astype('<f4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', str(O / name)], input=y.tobytes(), check=True)
drop('drop1.mp3', 520, 1500, 0.2); drop('drop2.mp3', 420, 1150, 0.22); drop('blot.mp3', 260, 170, 0.24)
