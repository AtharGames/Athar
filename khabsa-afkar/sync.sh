#!/bin/bash
# ينسخ من خبصة ما تحتاجه صفحة الأفكار فقط (المحرّك والشخصيات والخط والمؤثرات). بلا Firebase ولا شبكة.
cd "$(dirname "$0")" || exit 1; S=../khabsa
mkdir -p k/lib k/img k/fonts k/sounds
cp $S/{cast,hero,world3d,land,snd}.js k/; cp $S/lib/three.js $S/lib/three-LICENSE.txt k/lib/; cp $S/img/naqsh.webp k/img/; cp $S/fonts/* k/fonts/
for n in lid tap1 tap2 tape thud stamp slide page snip card stick win splash cup cloth wings hit wind pop swing; do cp $S/sounds/$n.mp3 k/sounds/; done
# المؤثرات المنسوخة وحدها تُطلب، وبلا المذيع
python3 - <<'P'
import re
p='k/snd.js'; s=open(p).read(); a=s.index("['lid', 'tap1'"); b=s.index("].forEach((n) =>",a)
s=s[:a]+"['lid','tap1','tap2','tape','thud','stamp','slide','page','snip','card','stick','win','splash','cup','cloth','wings','hit','wind','pop','swing'"+s[b:]
open(p,'w').write(s)
P
[ -f $S/hero-kit.js ] && cp $S/hero-kit.js k/
du -sh . | cut -f1
