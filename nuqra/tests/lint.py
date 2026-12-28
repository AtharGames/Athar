"""هل ابتلع تعليقٌ كودًا بعده في السطر نفسه؟ python3 nuqra/tests/lint.py
الأسطر هنا طويلة، فتعليق // في وسط السطر يُسقط ما بعده بصمت. نبحث عن تعليق فيه ما يشبه الكود"""
import re, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent; bad = 0
for f in [*sorted((R / 'js').rglob('*.js')), R / 'explain.js', R / 'studio/pack.js', *sorted((R / 'tests').glob('*.js'))]:
    if 'lib' in f.parts: continue
    for n, l in enumerate(f.read_text().split('\n'), 1):
        q = None; i = 0
        while i < len(l) - 1: # أول // خارج النصوص والتعابير
            c = l[i]
            if q: i += 2 if c == '\\' else 1; q = None if c == q else q; continue
            if c in '\'"`': q = c
            elif l[i:i + 2] == '/*': j = l.find('*/', i); i = j + 2 if j >= 0 else len(l); continue
            elif l[i:i + 2] == '//' and l[i - 1:i] != ':' and l[i - 1:i] != '\\': break
            i += 1
        else: continue
        t = l[i + 2:]
        if l[:i].strip() and re.search(r';\s*[\w}(\[]|\breturn\b|\bconst\b|\blet\b|\)\s*;', t): bad += 1; print(f'{f.relative_to(R)}:{n}: …{l[max(0, i - 40):i]}//{t[:140]}')
print('✗ تعليقات تبتلع كودًا:' if bad else '✓ لا تعليق يبتلع كودًا', bad or ''); sys.exit(bool(bad))
