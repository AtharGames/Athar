"""لقطات من كاميرا اللاعب: python3 nuqra/tests/shot.py <عالم> <رقم الحفرة|all|wide> [مجلد]  (جوال 390×844 وشاشة 1280×720)"""
import sys, json, subprocess, time, pathlib, math
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent; ARGS = ['--no-sandbox', '--no-proxy-server', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist']
def server(port=8131):
    p = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.7); return p, f'http://127.0.0.1:{port}'
def shots(world, jobs, out='/tmp/shots', tier=4):
    """jobs: [(اسم، (عرض، ارتفاع)، إعدادات shot)]"""
    pathlib.Path(out).mkdir(parents=True, exist_ok=True); srv, base = server(); res = []
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS); pg = b.new_page(viewport={'width': 640, 'height': 400}, device_scale_factor=2); er = []
            pg.on('pageerror', lambda e: er.append(str(e)[:400])); pg.on('console', lambda m: er.append(m.text[:400]) if m.type == 'error' and 'holes/' not in m.text and '404' not in m.text else None)
            pg.goto(f'{base}/nuqra/tests/view.html?w={world}&tier={tier}'); pg.set_default_timeout(180000)
            try: pg.evaluate('window.ready')
            except Exception as e: print('!', str(e)[:600])
            for name, (w, h), o in jobs:
                pg.set_viewport_size({'width': w, 'height': h}); t = time.time(); st = pg.evaluate('(o)=>shot(o)', o); f = f'{out}/{name}.jpg'; pg.screenshot(path=f, type='jpeg', quality=88, scale=o.pop('px', 'css')); res.append(f); print(name, st, round(time.time() - t, 1), 'ث')
            for e in dict.fromkeys(er): print('!', e)
            b.close()
    finally: srv.terminate()
    return res
if __name__ == '__main__':
    J = [('a', (390, 844), dict(hole=0, local=True, eye=[0, -3.6, 2.5], at=[0, 2.2, .1], ghost=True)), ('b', (1280, 720), dict(hole=0, local=True, eye=[2.6, -3.4, 2.7], at=[.2, 3.6, 0])), ('wide', (1280, 720), dict(hole=0, wide=True, eye=[-34, -52, 40], at=[0, -2, -1], fov=36))]
    shots(sys.argv[1] if len(sys.argv) > 1 else 'dilam', J)
