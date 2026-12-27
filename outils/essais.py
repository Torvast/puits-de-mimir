import sys,http.server,threading
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        if s.path.startswith('/reseau') or s.path=='/page.html':
            b='<!DOCTYPE html><title>x</title>' if 'page' in s.path else 'du réseau'
            b=b.encode();s.send_response(200);s.send_header('Content-Type','text/html' if 'page' in s.path else 'text/plain; charset=utf-8');s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
        else:super().do_GET()
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=S.serve_forever,daemon=True).start()
import tempfile
POSE="caches.open('vieux').then(c=>c.put('/liste.txt',new Response('liste gardée')))"
LIT="(async()=>{const l=await caches.keys(),c=await caches.open('vieux');return [l,(await c.keys()).length,await (await c.match('/liste.txt'))?.text()]})()"
A=f'http://localhost:{S.server_port}/page.html'
with sync_playwright() as p:
    m=getattr(p,sys.argv[1])
    for sorte in ('éphémère','sur disque'):
        if sorte=='éphémère':b=m.launch();c=b.new_context()
        else:c=m.launch_persistent_context(tempfile.mkdtemp())
        q=c.new_page();q.goto(A);q.evaluate(POSE+'.then(()=>0)');print('DIAG',sorte,'même page',q.evaluate(LIT))
        for attente in (0,3000):
            q.goto(A+'?b=%d'%attente);q.wait_for_timeout(attente);print('DIAG',sorte,'page suivante, attente',attente,q.evaluate(LIT))
        q.evaluate(POSE+'.then(()=>0)');t=c.new_page();t.goto(A);t.evaluate("caches.open('vieux').then(c=>{window.garde=c;return 0})")
        q.goto(A+'?c');q.wait_for_timeout(3000);print('DIAG',sorte,'page suivante, un autre onglet tient la copie',q.evaluate(LIT))
        c.close()
