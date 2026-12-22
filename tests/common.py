import functools, http.server, os, pathlib, re, threading
ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = str(ROOT / 'tests' / 'shots')
GAMES = [m for m in re.findall(r'class="game-card" href="([a-z]+)/"', (ROOT / 'index.html').read_text())]
# الشرح المتحرك يفتح أول مرة فقط: نعلّمه كمشاهَد حتى يبدأ الاختبار من اللعبة نفسها
SEEN = "['%s','bank-2','diwan-2'].forEach(g=>localStorage.setItem('athar-xp-'+g,'1'));" % "','".join(GAMES)
_port = [0]
BASE = lambda: f'http://127.0.0.1:{_port[0]}/'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve():
    os.makedirs(SHOTS, exist_ok=True)
    # منفذ من أربع خانات: خمس خانات تشبه رمز الغرفة المكتوب في الصفحة
    for port in range(8790, 9990):
        try: s = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(H, directory=str(ROOT))); break
        except OSError: continue
    s.daemon_threads = True
    _port[0] = s.server_port; threading.Thread(target=s.serve_forever, daemon=True).start()
