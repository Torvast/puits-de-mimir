import functools, http.server, re, threading, time, collections
from playwright.sync_api import sync_playwright
class S(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
    def do_GET(s):
        if s.path.split('?')[0] in ('/', '/index.html'):
            t = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>', '', open('index.html', encoding='utf-8').read()).encode()
            s.send_response(200); s.send_header('Content-Type', 'text/html; charset=utf-8'); s.send_header('Content-Length', str(len(t))); s.end_headers(); s.wfile.write(t)
        else: super().do_GET()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), S); threading.Thread(target=srv.serve_forever, daemon=True).start()
RELUE = re.search(r'^RELUE = """(.*?)"""', open('outils/essais.py', encoding='utf-8').read(), re.S | re.M).group(1)
LIT = "async () => { let tours = 0; " + RELUE.replace('n++) {', 'n++) { tours = n + 1;') + " return [tours, x.getImageData(540, 345, 1, 1).data[3]] }"
R = collections.Counter(); debut = time.time()
with sync_playwright() as p:
    b = p.webkit.launch(); print(b.version, flush=True)
    while time.time() - debut < 900:
        for ordre in (0,):
            c = b.new_context(viewport={'width': 360, 'height': 780}, timezone_id='Europe/Paris', service_workers='block'); q = c.new_page()
            q.goto(f'http://127.0.0.1:{srv.server_port}/'); q.wait_for_function("document.querySelector('#near').children.length>3", timeout=60000)
            q.click('#twinb'); q.fill('#p1d', '1988-03-14'); q.fill('#p2d', '1991-10-02'); q.select_option('#p1p', 'narbonne'); q.select_option('#p2p', 'sevilla'); q.fill('#p1n', 'Léa'); q.fill('#p2n', 'Tom')
            q.click('#twf .go'); q.wait_for_function("document.querySelector('#tws').naturalWidth===1080", timeout=20000)
            t, a = q.evaluate(LIT); R['lectures', t, 'bonne' if a else 'VIDE'] += 1
            c.close()
for k, v in sorted(R.items()): print('MESURE', *k, v)
