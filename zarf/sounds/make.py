# مؤثرات «الظرف السري»: قصّ ومزج لتسجيلات حقيقية CC0 فقط، بلا توليد ولا موسيقى ولا آلات (المصادر في MANIFEST.md)
# التشغيل: python3 make.py <مجلد sounds/library من مهارة khaam-motion-sounds>   (يحتاج ffmpeg)
import pathlib, re, subprocess, sys
LIB, HERE = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).resolve().parent
R = lambda k: f'asetrate=48000*{k},aresample=48000'
# الاسم: (الملفات، سلسلة الفلاتر)
JOBS = {
    # كسر الشمع: طقّة قصيرة حادة ثم فتات خفيف
    'crack': (['cardboard-tap-1', 'button-click', 'paper-tear', 'cardboard-tap-2'],
              f'[0]aresample=48000,{R(2.1)},volume=1.5[a];[1]aresample=48000,{R(0.72)},adelay=28:all=1,volume=1.1[b];[2]aresample=48000,atrim=0.35:0.5,asetpts=N/SR/TB,highpass=2500,adelay=45:all=1,afade=t=out:st=0.1:d=0.1,volume=0.8[c];[3]aresample=48000,{R(2.7)},adelay=95:all=1,volume=0.6[d];[a][b][c][d]amix=4:normalize=0,afade=t=out:st=0.4:d=0.12'),
    # الورقة تنسحب ببطء من الظرف
    'slip': (['wrapping-paper', 'paper-slide'],
             f'[0]aresample=48000,lowpass=7000,volume=0.7,afade=t=in:d=0.25[a];[1]aresample=48000,{R(0.6)},adelay=1350:all=1[b];[a][b]amix=2:normalize=0:duration=longest,atrim=0:2.45,afade=t=out:st=2.1:d=0.35'),
    # سحب الظرف من خانته
    'pull': (['paper-slide'], f'[0]aresample=48000,{R(1.18)}'),
    # الظرف يحط على الطاولة
    'land': (['sticker-press', 'paper-stack-drop'], f'[0]aresample=48000[a];[1]aresample=48000,{R(1.35)},volume=0.55[b];[a][b]amix=2:normalize=0,afade=t=out:st=0.35:d=0.1'),
}
for name, (files, chain) in JOBS.items():
    src = [x for f in files for x in ('-i', str(LIB / (f + '.flac')))]
    # علوّ واحد لكل الملفات: أعلى نقطة عند −٢ ديسيبل (المقاطع أقصر من أن يقيسها loudnorm)
    probe = subprocess.run(['ffmpeg', '-hide_banner', *src, '-filter_complex', chain + ',volumedetect[o]', '-map', '[o]', '-ac', '1', '-f', 'null', '-'], capture_output=True, text=True, check=True).stderr
    gain = -2 - float(re.search(r'max_volume: (-?[\d.]+)', probe).group(1))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *src, '-filter_complex', chain + f',volume={gain}dB,aresample=44100[o]', '-map', '[o]', '-ac', '1', '-b:a', '80k', str(HERE / (name + '.mp3'))], check=True)
    print(name, (HERE / (name + '.mp3')).stat().st_size // 1024, 'KB')
