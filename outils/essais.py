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
with sync_playwright() as p:
    b=getattr(p,sys.argv[1]).launch();q=b.new_context().new_page();q.goto(f'http://localhost:{S.server_port}/page.html')
    q.evaluate("""async()=>{const v=await caches.open('vieux');for(const k of ['direct','clone','copie']){await v.put(`synth-${k}.txt`,new Response('liste gardée'));await v.put(`reseau-${k}.txt`,await fetch(`reseau-${k}.txt`))}}""")
    q.evaluate("navigator.serviceWorker.register('diag-sw.js').then(()=>navigator.serviceWorker.ready).then(()=>0)");q.wait_for_function('navigator.serviceWorker.controller');q.wait_for_timeout(1500)
    for l in q.evaluate("new Promise(ok=>{const t=new MessageChannel();t.port1.onmessage=e=>ok(e.data);navigator.serviceWorker.controller.postMessage(1,[t.port2])})"):print('DIAG',l)
    b.close()
