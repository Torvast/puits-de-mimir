"""Banc d'essai : ouvre le puits dans un vrai navigateur, le touche un peu partout et écoute ses sons.
Usage : python3 outils/essais.py [chromium|firefox|webkit]   (pip install playwright, puis playwright install)
Sort en erreur au premier défaut trouvé, après avoir tout essayé. SPDX-License-Identifier: CC-BY-SA-4.0"""
import functools, http.server, os, pathlib, sys, threading
from playwright.sync_api import sync_playwright

ICI = pathlib.Path(__file__).resolve().parent.parent
MOTEUR = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
defauts, bons = [], 0


class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


serveur = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ICI)))
threading.Thread(target=serveur.serve_forever, daemon=True).start()
ADRESSE = f'http://127.0.0.1:{serveur.server_address[1]}/'


def verifie(nom, vrai, detail=''):
    global bons
    if vrai:
        bons += 1
    else:
        defauts.append(nom)
        print('DÉFAUT', nom, detail, flush=True)


# joue vingt secondes d'ambiance hors ligne : même calcul qu'en direct, sans dépendre d'une carte son
ECOUTE = """async ([alt, ete, cigales, musique]) => {
  const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new O(2, 44100 * 20, 44100), j = Sons.instrument(c);
  j.scene({ alt, montant: alt > 0 && alt < 12, ete, cigales, eclipse: 0 }); j.musique(musique); j.sortie.gain.value = 1; j.ecrire(20); j.goutte(5, 0, 1.5); j.cloche(6, 440);
  const b = await c.startRendering(), r = []; let haut = 0;
  for (let s = 1; s < 20; s++) { let e = 0; for (let v = 0; v < 2; v++) { const x = b.getChannelData(v); for (let i = s * 44100; i < (s + 1) * 44100; i++) { e += x[i] * x[i]; if (!(Math.abs(x[i]) <= haut)) haut = Math.abs(x[i]) } } r.push(10 * Math.log10(e / 88200 + 1e-12)) }
  return { haut, bas: Math.min(...r), fort: Math.max(...r) } }"""

with sync_playwright() as p:
    options = {'args': ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']} if MOTEUR == 'chromium' else {}
    if os.environ.get('CHROME'):
        options['executable_path'] = os.environ['CHROME']
    nav = getattr(p, MOTEUR).launch(**options)
    print(MOTEUR, nav.version, flush=True)

    def ouvre(suite='', largeur=360, hauteur=780, **k):
        c = nav.new_context(viewport={'width': largeur, 'height': hauteur}, service_workers='block', timezone_id='Europe/Paris', accept_downloads=True, **k)
        q = c.new_page()
        q.on('pageerror', lambda e: verifie('erreur de la page', False, f'{suite} {e} {(e.stack or "")[:300]}'))
        q.on('request', lambda r: verifie('adresse extérieure', False, r.url) if not r.url.startswith((ADRESSE, 'data:', 'blob:')) else None)
        q.on('response', lambda r: verifie('fichier absent', False, r.url) if r.status >= 400 else None)
        q.goto(ADRESSE + suite)
        q.wait_for_function("document.querySelector('#near').children.length>3", timeout=60000)
        q.wait_for_timeout(800)
        return c, q

    for l in ('fr', 'en', 'es'):
        c, q = ouvre(f'?lang={l}#narbonne-2026-12-24-2300')
        verifie('langue', q.evaluate('document.documentElement.lang') == l, l)
        verifie('largeur', q.evaluate('document.documentElement.scrollWidth<=innerWidth'), l)
        verifie('lieux', q.locator('#place option').count() == 162, l)
        q.evaluate("document.querySelector('#y').value=1986;document.querySelector('#year button').click()")
        q.wait_for_timeout(300)
        verifie('une année', '1986' in q.inner_text('#say'), q.inner_text('#say'))
        q.locator('#say .links button').first.click()
        q.fill('#word', 'Ñ é ¡')
        with q.expect_download(timeout=30000) as d:
            q.click('#save')
        verifie('carte', pathlib.Path(d.value.path()).read_bytes()[:4] == b'\x89PNG', l)
        q.click('#shut')
        # le son : muet au départ, allumé et coupé par son bouton, sans une erreur
        verifie('bouton du son', q.is_visible('#snd') and not q.is_visible('#mus'), l)
        avant = q.inner_text('#snd')
        q.click('#snd')
        q.wait_for_timeout(2500)
        verifie('son allumé', q.inner_text('#snd') != avant and q.is_visible('#mus'), l)
        q.click('#mus')
        verifie('musique coupée', q.get_attribute('#mus', 'aria-pressed') == 'false', l)
        b = q.locator('#water').bounding_box()
        for i in range(12):
            q.mouse.click(b['x'] + b['width'] * (.3 + .035 * i), b['y'] + b['height'] * (.35 + .03 * (i * 5 % 11)))
        q.click('#snd')
        verifie('son coupé', q.inner_text('#snd') == avant, l)
        c.close()

    c, q = ouvre('#narbonne-2026-12-24-2300')
    for nom, scene in {'nuit d\'hiver': [-40, 0, False, True], 'nuit d\'été': [-20, .67, False, True], 'aube': [4, .45, False, False], 'midi d\'été': [60, .67, True, True]}.items():
        r = q.evaluate(ECOUTE, scene)
        print(f"  {nom} : de {r['bas']:.0f} à {r['fort']:.0f} dB, crête {r['haut']:.2f}", flush=True)
        verifie('on entend ' + nom, -58 < r['bas'] and -40 < r['fort'] < -8 and r['haut'] < 1, str(r))
    c.close()
    c, q = ouvre('#sevilla-2027-07-20-2330', largeur=1280, hauteur=800, reduced_motion='reduce')
    verifie('ordinateur', q.is_visible('#snd'))
    c.close()
    nav.close()
print(bons, 'vérifications réussies,', len(defauts), 'défaut(s)')
sys.exit(bool(defauts))
