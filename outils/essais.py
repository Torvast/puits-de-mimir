"""Banc d'essai : ouvre le puits dans un vrai navigateur, le touche un peu partout et écoute ses sons.
Usage : python3 outils/essais.py [chromium|firefox|webkit]   (pip install playwright, puis playwright install)
Sort en erreur au premier défaut trouvé, après avoir tout essayé. SPDX-License-Identifier: CC-BY-SA-4.0"""
import functools, http.server, json, math, os, pathlib, re, struct, sys, tempfile, threading, time, urllib.parse
from playwright.sync_api import sync_playwright

ICI = pathlib.Path(__file__).resolve().parent.parent
MOTEUR = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
defauts, bons = [], 0


class Muet(http.server.SimpleHTTPRequestHandler):
    # Playwright pose ses questions avec eval, que la page interdit : on l'autorise dans la copie servie aux essais, et le reste de la politique demeure.
    # Avec ?tel-quel, la page part comme en ligne.
    coupe = False  # le réseau tombe
    reste = None  # ou il tombera après ce nombre de demandes
    neuve = False  # une nouvelle version vient d'être mise en ligne : la page et prenoms.js ont changé
    lent = 0  # secondes que la page met à venir
    tardif = 0  # secondes que le service hors ligne met à venir
    renomme = False  # sw.js annonce une nouvelle copie
    vus = []  # les adresses demandées
    plein = False  # au premier message reçu, le téléphone refuse d'ouvrir ses copies (mémoire pleine ou abîmée)

    def do_GET(self):
        if Muet.reste is not None:
            Muet.coupe, Muet.reste = Muet.reste <= 0, max(0, Muet.reste - 1)
        if Muet.coupe:
            return self.connection.close()
        self.path = self.path.replace('/puits-de-mimir/', '/', 1)
        chemin, _, suite = self.path.partition('?')
        Muet.vus.append(self.path)
        if chemin == '/ciel-de-narbonne/':
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.end_headers()
            return self.wfile.write('<!DOCTYPE html><title>Le voisin</title>'.encode())
        if chemin == '/sw.js':
            time.sleep(Muet.tardif)
        if Muet.plein and chemin == '/sw.js':
            mur = "const ouvre = caches.open.bind(caches); let plein = false; caches.open = n => plein ? Promise.reject(new DOMException('plein', 'QuotaExceededError')) : ouvre(n); self.addEventListener('message', e => { plein = true; e.ports[0].postMessage(1) });\n"
            return self.donne(mur + (ICI / 'sw.js').read_text('utf-8'), 'text/javascript')
        if Muet.renomme and chemin == '/sw.js':
            return self.donne(re.sub(r"'puits-\w+'", "'puits-suivante'", (ICI / 'sw.js').read_text('utf-8'), count=1), 'text/javascript')
        if Muet.neuve and chemin == '/prenoms.js':
            return self.donne((ICI / 'prenoms.js').read_text('utf-8') + '\n/* version suivante */', 'text/javascript')
        if chemin != '/' or 'tel-quel' in suite:
            return super().do_GET()
        page = (ICI / 'index.html').read_text('utf-8').replace("script-src 'self'", "script-src 'self' 'unsafe-eval'", 1)
        time.sleep(Muet.lent)
        self.donne(re.sub(r'prenoms\.js\?v=\w+', 'prenoms.js?v=suivante', page) if Muet.neuve else page, 'text/html')

    def donne(self, texte, sorte):
        page = texte.encode()
        self.send_response(200)
        self.send_header('Content-Type', sorte + '; charset=utf-8')
        self.send_header('Content-Length', str(len(page)))
        self.end_headers()
        self.wfile.write(page)

    def log_message(self, *a):
        pass


serveur = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ICI)))
threading.Thread(target=serveur.serve_forever, daemon=True).start()
ADRESSE = f'http://127.0.0.1:{serveur.server_address[1]}/'


# le rayon d'une étoile, refait d'après ciel.json : éclat, distance et température tirée de la couleur (Ballesteros 2012, corrections de Flower 1996).
# À la louche seulement : une erreur d'étoile, d'unité ou de virgule se voit, un désaccord entre deux études non
def rayon(mag, ci, al):
    t = 4600 * (1 / (.92 * ci + 1.7) + 1 / (.92 * ci + .62))
    x = math.log10(t)
    c = (-19053.7291496456, 15514.4866764412, -4212.78819301717, 381.476328422343) if x < 3.7 else (-37051.0203809015, 38567.2629965804, -15065.1486316025, 2617.24637119416, -170.623810323864) if x < 3.9 else (-118115.450538963, 137145.973583929, -63623.3812100225, 14741.2923562646, -1705.87278406872, 78.873172180499)
    lum = 10 ** (.4 * (4.74 - (mag - 5 * math.log10(al / 32.616) + sum(k * x ** i for i, k in enumerate(c)))))
    return math.sqrt(lum) / (t / 5772) ** 2


# les dates et les heures trop étroites pour ce qu'elles affichent : la date était coupée sur un téléphone de 360 pixels
COUPES = """boite => [...document.querySelectorAll(boite + ' input[type=date],' + boite + ' input[type=time]')].map(e => { const large = e.getBoundingClientRect().width, avant = e.style.cssText;
  Object.assign(e.style, { width: 'max-content', minWidth: '0', justifySelf: 'start' }); const voulu = e.getBoundingClientRect().width; e.style.cssText = avant; return voulu > large + 1.5 ? `${e.id} ${large} < ${voulu}` : '' }).filter(Boolean)"""


# l'image des deux ciels, relue point par point. Sous WebKit, la toute première lecture d'une image neuve rend parfois un carré vide
# (16 fois sur 1 436 le 27/12/2026, puis jamais à la deuxième) : on la relit. Une image vraiment vide le reste, et l'essai échoue.
RELUE = """let c, x; for (let n = 0; n < 4; n++) { const i = new Image(); i.src = document.querySelector('#tws').src; await i.decode(); c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight;
  x = c.getContext('2d'); x.drawImage(i, 0, 0); if (x.getImageData(540, 345, 1, 1).data[3]) break; await new Promise(f => setTimeout(f, 100)) }"""


# la rubrique de la divinité : le nombre de divinités si tout concorde avec les signes affichés et le jour de la semaine, 0 sinon
DIEUX = '''() => { const l = document.documentElement.lang, k = 1 + ['fr', 'en', 'es'].indexOf(l), D = document.querySelector('#zdieu'), t = D.textContent, u = x => x.replace(/\\u00a0/g, ' '), r = reading(), s = [...new Set((r.exact ? [0] : [-12, 12]).map(h => Zodiaque.signe(Astro.zodiac(new Date(+r.d + h * 36e5)).find(o => o.name === 'Soleil').lon)[0]))], L = s.map(i => RECITS.dieux.liste[i][k]);
  const j = new Date(Date.UTC(...['#y', '#ym', '#yd'].map((s, i) => document.querySelector(s).value - (i === 1)), 12)).toLocaleDateString(l, { weekday: 'long', timeZone: 'UTC' }).toLowerCase(), h = u([...D.querySelectorAll('.tete strong')].at(-2).textContent).toLowerCase();
  return h.includes(j) && L.every(x => u(D.querySelector('summary').textContent).includes(x[0]) && x.slice(1).every(y => u(t).includes(y))) && D.querySelectorAll('p:not(.n)').length === 2 * L.length + 4 && ['summary', '.embleme'].every(z => D.querySelectorAll(z + ' path').length === L.length) && s.every(i => D.querySelectorAll(`path[d="${RECITS.dieux.emblemes[RECITS.dieux.liste[i][0]]}"]`).length === 2) && !/undefined|null/.test(t) ? L.length : 0 }'''
# les douze divinités de Finnur Magnússon (Den ældre Edda, 1821), une date au milieu de chaque période de son tableau
LISTE_1821 = '''() => Object.entries({ '1990-12-07': 'ullr', '1991-01-06': 'freyr', '1991-02-05': 'vali', '1991-03-06': 'saga', '1991-04-05': 'odin', '1991-05-06': 'skadi', '1991-06-06': 'baldr', '1991-07-07': 'heimdallr', '1991-08-08': 'freyja', '1991-09-07': 'forseti', '1991-10-08': 'njordr', '1991-11-07': 'vidarr' })
  .filter(([j, n]) => RECITS.dieux.liste[Zodiaque.signe(Astro.zodiac(new Date(j + 'T12:00Z')).find(o => o.name === 'Soleil').lon)[0]][0] !== n)'''


def verifie(nom, vrai, detail=''):
    global bons
    if vrai:
        bons += 1
    else:
        defauts.append(nom)
        print('DÉFAUT', nom, detail, flush=True)


# wait_for_function prend une promesse pour un oui : on repose la question jusqu'à une vraie réponse
def attends(q, question, secondes=30):
    fin = time.time() + secondes
    while not (oui := q.evaluate(question)) and time.time() < fin:
        q.wait_for_timeout(200)
    return oui


# les repères de la promenade guidée, refaits d'après ciel.json : une phrase qui dit « tout droit » doit l'être à quelques degrés près
def reperes():
    ciel = {s[6]: s for s in json.loads((ICI / 'ciel.json').read_text(encoding='utf-8'))['stars'] if s[6]}
    r = math.radians
    v = {n: (math.cos(r(s[1])) * math.cos(r(s[0] * PAS)), math.cos(r(s[1])) * math.sin(r(s[0] * PAS)), math.sin(r(s[1]))) for PAS in [15 if max(s[0] for s in ciel.values()) <= 24 else 1] for n, s in ciel.items()}
    v['pôle sud'] = (0, 0, -1)
    prod = lambda a, b: sum(x * y for x, y in zip(a, b))
    vect = lambda a, b: (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])
    unit = lambda a: tuple(x / math.sqrt(prod(a, a)) for x in a)
    loin = lambda a, b: math.degrees(math.acos(max(-1, min(1, prod(v[a], v[b])))))

    def suite(a, b, c):  # écart de c à la ligne a → b, et distance au-delà de b, comptée en longueurs a-b
        n = unit(vect(v[a], v[b]))
        t = unit(vect(n, v[b]))
        return abs(math.degrees(math.asin(prod(n, v[c])))), math.degrees(math.atan2(prod(v[c], t), prod(v[c], v[b]))) / loin(a, b)

    for a, b, c, ecart, bas, haut in [
            ('Alnitak', 'Mintaka', 'Aldébaran', 6, 1, 9), ('Alnitak', 'Mintaka', 'Alcyone', 6, 9, 15), ('Mintaka', 'Alnitak', 'Sirius', 6, 1, 9), ('Rigel', 'Bételgeuse', 'Pollux', 9, 1.5, 2),
            ('Bellatrix', 'Bételgeuse', 'Procyon', 6, 3, 4), ('Merak', 'Dubhe', 'Étoile Polaire', 3, 4.7, 5.5), ('Megrez', 'Phecda', 'Régulus', 4, 5, 11), ('Véga', 'Rasalhague', 'Antarès', 3, 1.1, 1.6),
            ('Scheat', 'Markab', 'Fomalhaut', 3, 2, 4), ('Alpheratz', 'Algenib', 'Diphda', 6, 2, 3), ('Mirach', 'Almach', 'Mirfak', 3, .5, 2), ('Alpha du Centaure', 'Hadar', 'Acrux', 7, 1, 3),
            ('Gacrux', 'Acrux', 'Achernar', 6, 5, 12), ('Canopus', 'Achernar', 'Fomalhaut', 3, .9, 1.1)]:
        e, k = suite(a, b, c)
        verifie(f'repère {a}, {b}, {c}', e < ecart and bas < k < haut, f'{e:.1f}° à côté, {k:.1f} fois')
    for a, b, c, bas, haut in [('Mizar', 'Kochab', 'Thuban', .45, .55), ('Arcturus', 'Véga', 'Alphecca', .28, .38), ('Gacrux', 'Achernar', 'pôle sud', .45, .55), ('Markab', 'Alcyone', 'Hamal', .3, .8), ('Markab', 'Altaïr', 'Enif', .3, .8)]:
        verifie(f'repère entre {a} et {b}', suite(a, b, c)[0] < 6 and bas < loin(a, c) / loin(a, b) < haut, c)
    for cote in [('Véga', 'Altaïr', 'Rasalhague'), ('Achernar', 'Canopus', 'pôle sud')]:
        d = [loin(cote[i], cote[i - 1]) for i in range(3)]
        verifie('triangle presque égal ' + cote[2], max(d) / min(d) < 1.25, str(d))
    verifie('repères voisins', loin('Véga', 'Eltanin') < 16 and loin('Eltanin', 'Étoile Polaire') < loin('Véga', 'Étoile Polaire') and abs(loin('Alnilam', 'Bételgeuse') - loin('Alnilam', 'Rigel')) < 2 and loin('Markab', 'Alpheratz') > max(loin('Markab', 'Scheat'), loin('Markab', 'Algenib')))
    verifie('repères du ciel des Vikings', loin('Kochab', 'Pherkad') < 4 and ciel['Kochab'][2] < ciel['Pherkad'][2] and min(('Véga', 'Deneb', 'Altaïr'), key=lambda n: ciel[n][2]) == 'Véga')
    # l'Étoile Polaire en l'an 1000 : précession de Lieske (UAI 1976), dix siècles en arrière
    zeta, theta = (r((k * -10 + m * 100 - n * 1000) / 3600) for k, m, n in [(2306.2181, .30188, .017998), (2004.3109, -.42665, -.041833)])
    v['pôle en 1000'] = (math.cos(zeta) * math.sin(theta), -math.sin(zeta) * math.sin(theta), math.cos(theta))
    verifie("l'Étoile Polaire des Vikings", 5.7 < loin('Étoile Polaire', 'pôle en 1000') < 6.7, f"{loin('Étoile Polaire', 'pôle en 1000'):.2f}°")
    eclat = lambda con: min((s for s in ciel.values() if s[5] == con), key=lambda s: s[2])[6]
    verifie('repères les plus brillants', [eclat(c) for c in ('Cru', 'Dra', 'CrB')] == ['Acrux', 'Eltanin', 'Alphecca'] and sorted((s for s in ciel.values()), key=lambda s: s[2])[0][6] == 'Sirius' and sorted((s for s in ciel.values()), key=lambda s: s[2])[1][6] == 'Canopus')


reperes()

# joue vingt secondes d'ambiance hors ligne : même calcul qu'en direct, sans dépendre d'une carte son
ECOUTE = """async ([alt, ete, cigales, musique]) => {
  const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new O(2, 44100 * 20, 44100), j = Sons.instrument(c);
  j.scene({ alt, montant: alt > 0 && alt < 12, ete, cigales, eclipse: 0 }); j.musique(musique); j.runes(musique); j.sortie.gain.value = 1; j.ecrire(20); j.goutte(5, 0, 1.5); j.cloche(6, 440);
  const b = await c.startRendering(), r = []; let haut = 0;
  for (let s = 1; s < 20; s++) { let e = 0; for (let v = 0; v < 2; v++) { const x = b.getChannelData(v); for (let i = s * 44100; i < (s + 1) * 44100; i++) { e += x[i] * x[i]; if (!(Math.abs(x[i]) <= haut)) haut = Math.abs(x[i]) } } r.push(10 * Math.log10(e / 88200 + 1e-12)) }
  return { haut, bas: Math.min(...r), fort: Math.max(...r) } }"""

# les voix du puits, hors ligne : deux chuchotements, un chant, puis l'option éteinte, puis les voix seules, sans l'ambiance
CHUCHOTE = """async () => {
  const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, joue = async (oui, f) => {
    const c = new O(2, 32000 * 24, 32000); await Sons.prepare(c); const j = Sons.instrument(c); j.sortie.gain.value = 1; j.esprits(oui); const d = f(j), x = (await c.startRendering()).getChannelData(0);
    let haut = 0, fin = 0, somme = 0; for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (!(v <= haut)) haut = v; if (i < d * 32000) somme += v * v; if (i > (d + 5.5) * 32000 && v > fin) fin = v }
    return { d, haut, fin, db: 10 * Math.log10(somme / d / 32000 + 1e-12) } };
  const seul = oui => j => { j.scene({ alt: -30, montant: false, ete: 0, cigales: false, eclipse: 0 }); j.musique(false); j.nature(false); j.esprits(oui); j.ecrire(24); return 18 }, bandes = Object.values(Sons.PRISES), lignes = Sons.VERS.reduce((a, l) => a + l.length + (l.length >> 1), 1);
  return { sons: [await joue(true, j => j.murmure(.2, 0)), await joue(true, j => j.murmure(.2, 1)), await joue(true, j => j.choeur(.2, 3))], muet: (await joue(false, j => j.choeur(.2, 0))).haut, seules: (await joue(true, seul(true))).haut, rien: (await joue(false, seul(false))).haut,
    table: Sons.PRISES.souffles.length === lignes && Sons.PRISES.chants.length === Sons.CHANTS.length && bandes.every(l => l.every(([a, d], i) => d > .8 && (!i || a > l[i - 1][0] + l[i - 1][1] + .3))),
    vers: [...Sons.VERS.flat(), Sons.REFRAIN, ...Sons.CHANTS.flat().map(l => l[0])] } }"""
# les vers tels que les donne Guðni Jónsson (heimskringla.no, pages lues le 28 décembre 2026) : Völuspá 1, 28, 44, 46, 53, Hávamál 142, 144, Sigrdrífumál 14
NORROIS = """Hljóðs bið ek allar helgar kindir, | Ein sat hon úti, þá er inn aldni kom yggjungr ása ok í augu leit. Hvers fregnið mik? Hví freistið mín? Allt veit ek, Óðinn, hvar þú auga falt, í inum mæra Mímisbrunni.
 Drekkr mjöð Mímir morgun hverjan af veði Valföðrs. Vituð ér enn - eða hvat? | fjölð veit ek fræða, fram sé ek lengra um ragna rök römm sigtíva. | hátt blæss Heimdallr, horn er á lofti, mælir Óðinn við Míms höfuð. | er Óðinn ferr við ulf vega,
 | Rúnar munt þú finna ok ráðna stafi, mjök stóra stafi, mjök stinna stafi, | Veistu, hvé rísta skal? Veistu, hvé ráða skal? | þá mælti Mímis höfuð fróðligt it fyrsta orð ok sagði sanna stafi."""

# une voix de l'appareil jouée à blanc : les navigateurs d'essai n'en ont pas toujours ; __enligne la fait passer pour une voix distante
VOIX = """(() => { const dit = window.__dit = []; let attente = [];
  const s = { getVoices: () => ['fr-FR', 'en-GB', 'es-ES'].map(lang => ({ lang, name: lang, localService: !window.__enligne })), addEventListener() {},
    speak(u) { dit.push([u.voice.lang, u.text]); attente.push(setTimeout(() => u.onend?.({}), 1)) }, cancel() { attente.forEach(clearTimeout); attente = [] } };
  Object.defineProperty(window, 'speechSynthesis', { value: s, configurable: true }); window.SpeechSynthesisUtterance = function (t) { this.text = t } })()"""
# « À toi de lire » : vingt tirages, chaque réponse annoncée juste est refaite à partir des positions
QUESTIONS = """() => { const X = TEXTES[document.documentElement.lang], Q = X.ecole.essai, r = reading(), nom = o => X.noms[o.name] || o.name, faux = [];
  for (let t = 0; t < 20; t++) {
    const q = [...document.querySelectorAll('#zessai .q')], bonne = q.map(e => { e.querySelector('.choix button').click(); return [...e.querySelectorAll('.juste')].map(b => b.textContent).join('|') });
    const dans = e => { const p = e.querySelector('p').textContent; return r.list.filter(o => p.replace(/[?:,]/g, ' ').split(/\\s+/).includes(nom(o))) };
    const [a] = dans(q[0]); if (q.length !== 3 || bonne[0] !== X.signes[Zodiaque.signe(a.lon)[0]]) faux.push(['signe', nom(a), bonne[0]]);
    if (r.a) { const [b] = dans(q[1]); if (bonne[1] !== Q.cotes[(r.a.asc - b.lon + 360) % 360 < 180 ? 0 : 1]) faux.push(['horizon', nom(b), bonne[1]]) }
    const [c, d] = dans(q[2]); if (bonne[2] !== Q.liens[Zodiaque.aspect(c.lon, d.lon) || 'rien']) faux.push(['lien', nom(c), nom(d), bonne[2]]);
    if (/undefined|NaN/.test(document.querySelector('#zessai').innerText)) faux.push('texte');
    document.querySelector('#zessai > button').click();
  }
  return faux }"""

# une oreille au bout du son vivant : ce qui part vraiment vers la carte son, en décibels, et combien de moteurs jouent
OREILLE = """(() => { if (!window.AudioContext) return; const branche = AudioNode.prototype.connect, L = new Map(); window.__moteurs = () => [...L.keys()].map(c => c.state);
  AudioNode.prototype.connect = function (vers, ...a) { const r = branche.call(this, vers, ...a); if (vers instanceof AudioDestinationNode && !(this.context instanceof OfflineAudioContext)) {
    if (!L.has(this.context)) { const n = this.context.createAnalyser(); n.fftSize = 32768; L.set(this.context, n) } branche.call(this, L.get(this.context)) } return r };
  window.__niveau = () => { let e = 0; for (const [c, n] of L) if (c.state === 'running') { const x = new Float32Array(n.fftSize); n.getFloatTimeDomainData(x); e += x.reduce((s, v) => s + v * v, 0) / x.length } return 10 * Math.log10(e + 1e-20) } })()"""

# un appareil lent : la page apprend d'un seul coup que l'eau est sortie de l'écran, puis revenue
LENT = """{ const Vrai = IntersectionObserver;
  window.IntersectionObserver = class extends Vrai { constructor(f, o) { super(f, o); this.suite = f }
    observe(e) { super.observe(e); if (e.id === 'stage') window.__lent = () => this.suite([{ isIntersecting: false }, { isIntersecting: true }], this) } } }"""

with sync_playwright() as p:
    options = {'args': ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=document-user-activation-required']} if MOTEUR == 'chromium' else {}
    if os.environ.get('CHROME'):
        options['executable_path'] = os.environ['CHROME']
    nav = getattr(p, MOTEUR).launch(**options)
    print(MOTEUR, nav.version, flush=True)

    def ouvre(suite='', largeur=360, hauteur=780, **k):
        c = nav.new_context(viewport={'width': largeur, 'height': hauteur}, service_workers='block', timezone_id='Europe/Paris', accept_downloads=True, **k)
        c.add_init_script(VOIX)
        c.add_init_script(LENT)
        c.add_init_script("addEventListener('securitypolicyviolation', e => (window.__refus ||= []).push(e.violatedDirective + ' ' + (e.blockedURI || e.sourceFile)))")
        q = c.new_page()
        q.on('pageerror', lambda e: verifie('erreur de la page', False, f'{suite} {e} {(e.stack or "")[:300]}'))
        q.on('request', lambda r: verifie('adresse extérieure', False, r.url) if not r.url.startswith((ADRESSE, 'data:', 'blob:')) else None)
        q.on('response', lambda r: verifie('fichier absent', False, r.url) if r.status >= 400 else None)
        q.goto(ADRESSE + suite)
        q.wait_for_function("document.querySelector('#near').children.length>3", timeout=60000)
        q.wait_for_timeout(800)
        ferme = c.close

        def fin():  # tout ce que la politique de sécurité a refusé pendant ces essais serait une fonction cassée en ligne
            refus = [r for o in c.pages for r in o.evaluate('window.__refus || []') if 'pirate' not in suite]
            verifie('rien de refusé par la politique de sécurité', not refus, f'{suite} {refus}')
            ferme()
        c.close = fin
        return c, q

    for l in ('fr', 'en', 'es'):
        c, q = ouvre(f'?lang={l}#narbonne-2026-12-24-2300')
        verifie('langue', q.evaluate('document.documentElement.lang') == l, l)
        verifie('largeur', q.evaluate('document.documentElement.scrollWidth<=innerWidth'), l)
        verifie('lieux', q.locator('#place option').count() == 162, l)
        q.evaluate("document.querySelector('#y').value=1986;document.querySelector('#zast').click()")
        q.wait_for_timeout(300)
        verifie('une année', '1986' in q.inner_text('#say'), q.inner_text('#say'))
        q.locator('#say .links button').first.click()
        q.fill('#word', 'Ñ é ¡')
        with q.expect_download(timeout=30000) as d:
            q.click('#save')
        verifie('carte', pathlib.Path(d.value.path()).read_bytes()[:4] == b'\x89PNG', l)
        q.click('#shut')
        # les gestes précédents ont réveillé l'ambiance ; sur une machine sans carte son, elle peut rester en attente
        verifie('bouton du son', q.is_visible('#snd'), l)
        debut = time.time()
        while not q.is_visible('#mus') and time.time() - debut < 10:
            q.wait_for_timeout(100)
        print(f'  {l} : son réveillé {time.time() - debut:.1f} s après les gestes' if q.is_visible('#mus') else f'  {l} : son en attente', flush=True)
        if q.is_visible('#mus'):
            verifie('réglages du son', [q.get_attribute(b, 'aria-pressed') for b in ('#nat', '#mus', '#voi', '#run')] == ['true', 'true', 'true', 'false'], l)
            q.click('#mus')
            q.click('#run')
            q.click('#voi')
            q.click('#nat')
            verifie('voix et ambiance coupées à part', q.get_attribute('#voi', 'aria-pressed') == q.get_attribute('#nat', 'aria-pressed') == 'false' and q.evaluate("[localStorage['puits-voix'], localStorage['puits-nature']]") == ['non', 'non'], l)
            verifie('son réglé', q.get_attribute('#mus', 'aria-pressed') == 'false' and q.get_attribute('#run', 'aria-pressed') == 'true', l)
        else:
            verifie('son réveillé par un geste', not os.environ.get('CI'), l)
        b = q.locator('#water').bounding_box()
        for i in range(12):
            q.mouse.click(b['x'] + b['width'] * (.3 + .035 * i), b['y'] + b['height'] * (.35 + .03 * (i * 5 % 11)))
        if q.is_visible('#mus'):
            q.click('#snd')
            verifie('son coupé', not any(q.is_visible(b) for b in ('#nat', '#mus', '#run', '#voi')) and q.evaluate("localStorage['puits-son']") == 'non', l)
        verifie('paroles des voix', q.evaluate("(() => { const s = document.querySelector('#scenes'), t = s.textContent; return s.querySelectorAll('h3').length === 6 && s.querySelectorAll('p').length === 15 && !/undefined|null/.test(t) && [...Sons.VERS.flat(), Sons.REFRAIN].every(v => t.includes(v)) })()"), l)
        # pleines lunes : l'année, les rouges, les mémorables, et le saut vers l'une d'elles
        q.click('#moons')
        verifie('treize pleines lunes en 2026', q.locator('#mrows .row').count() == 13, l)
        q.locator('#mtabs button').nth(1).click()
        verifie('neuf lunes rouges de 2020 à 2029', q.locator('#mrows .row').count() == 9, l)
        q.locator('#mtabs button').nth(2).click()
        q.locator('#mrows .row').nth(6).click()
        q.wait_for_timeout(300)
        verifie('éclipse de 2018', '2018' in q.inner_text('#when') and '406' in q.inner_text('#say'), q.inner_text('#say'))
        # la Lune et nous : l'état des marées ce jour-là, neuf sujets avec leur avis, et des liens vers les études
        q.goto(ADRESSE + f'?lang={l}#narbonne-2026-12-25-2300')
        q.wait_for_timeout(800)
        q.click('#nousb')
        q.wait_for_timeout(300)
        verifie('marées du 25 décembre 2026', q.evaluate("document.querySelector('#maree').innerText.replaceAll('\u00a0', ' ').includes(TEXTES[document.documentElement.lang].nous.eau[0])") and q.locator('#maree .onde').count() == 1, q.inner_text('#maree'))
        verifie('neuf sujets, chacun son avis', q.locator('#sujets details').count() == 9 and q.locator('#sujets .avis').count() == 9, l)
        for i in range(9):
            q.locator('#sujets summary').nth(i).click()
        verifie('la Lune et nous, les textes', q.locator('#sujets a[href^="https://"][rel=noopener]').count() == 31 and 'undefined' not in q.inner_text('#nous') and q.evaluate("document.querySelector('#nous').scrollWidth <= document.querySelector('#nous').clientWidth"), l)
        # écouter : tout se dit dans la langue de la page, dans l'ordre, puis le bouton revient ; une voix en ligne ne sert jamais
        q.click('#ndire .voix')
        q.wait_for_function("!document.querySelector('.lu') && window.__dit.length > 60", timeout=60000)
        verifie('écouter la Lune', q.evaluate('''() => { const l = document.documentElement.lang, N = TEXTES[l].nous, d = window.__dit, net = t => t.replace(/[\\s\\u00a0]/g, ''), tout = net(d.map(x => x[1]).join(''));
          return d.every(x => x[0].startsWith(l)) && Object.values(N.sujets).every(([, ...t]) => t.every(p => tout.includes(net(p)))) && tout.endsWith(net(N.sante)) && document.querySelector('#ndire .voix').textContent === TEXTES[l].ecoute.tout }'''), l)
        q.evaluate('window.__enligne = true')
        q.evaluate('document.querySelector("#nous").close()')
        q.click('#nousb')
        verifie('aucune voix en ligne', q.locator('.voix:visible').count() == 0, l)
        q.evaluate('window.__enligne = false')
        # la feuille : deux pages, un PDF bien formé, et les groupes autour de la vraie pleine lune du 22 janvier 2027
        verifie('trente nuits', q.evaluate("lunaison().map(n => n.pleine ? 'P' : n.nouvelle ? 'N' : n.groupe).join('')") == 'BBBBCCCCCCCCCNCCCCCCCCCAAAAAPB', q.evaluate("lunaison().map(n => n.pleine ? 'P' : n.nouvelle ? 'N' : n.groupe).join('')"))
        with q.expect_download() as f:
            q.click('#nfeuille')
        d = pathlib.Path(f.value.path()).read_bytes()
        verifie('feuille en PDF', d.startswith(b'%PDF-1.4') and d.endswith(b'%%EOF') and b'/Count 2' in d and d[int(d.split(b'startxref')[1].split()[0]):].startswith(b'xref') and len(d) > 150000 and f.value.suggested_filename.endswith('-2026-12-25.pdf'), f'{len(d)} {f.value.suggested_filename}')
        # la feuille des petits : trois pages, et les mêmes trente nuits
        with q.expect_download() as f:
            q.click('#npetits')
        d = pathlib.Path(f.value.path()).read_bytes()
        verifie('feuille des petits', d.startswith(b'%PDF-1.4') and d.endswith(b'%%EOF') and b'/Count 3' in d and len(d) > 200000 and q.evaluate("TEXTES[document.documentElement.lang].nous.petits.fichier") in f.value.suggested_filename, f'{len(d)} {f.value.suggested_filename}')
        # les contes à colorier : le loup, Thor, une pierre ; trois pages dessinées, sans texte trop long pour sa place
        with q.expect_download() as f:
            q.click('#ncontes')
        d = pathlib.Path(f.value.path()).read_bytes()
        verifie('contes à colorier', d.startswith(b'%PDF-1.4') and d.endswith(b'%%EOF') and b'/Count 3' in d and len(d) > 300000 and q.evaluate("TEXTES[document.documentElement.lang].nous.contes.fichier") in f.value.suggested_filename, f'{len(d)} {f.value.suggested_filename}')
        # le cadre commence à 44 mm : au-dessus, la ligne 42 mm doit rester blanche
        verifie('texte des contes à sa place', q.evaluate("feuillesContes().every(c => c.getContext('2d').getImageData(0, Math.round(42 * 1654 / 210), 1654, 8).data.every(v => v === 255))"), l)
        q.click('#nous [data-close]')
        # vrai ou conte ? : dix idées différentes, chacune avec sa réponse et sa source ; l'erreur montre la bonne réponse
        verifie('le jeu dans « La Lune et nous »', not q.is_visible('#jeub'), l)
        q.click('#nousb')
        q.click('#jeub')
        vues = set()
        for i in range(10):
            vues.add(q.inner_text('#jq .enonce'))
            bon = q.evaluate("t => RECITS.jeu.find(j => j.slice(2).some(x => x[0].replace(/\\s/g, '') === t.replace(/\\s/g, '')))[0]", q.inner_text('#jq .enonce'))
            q.locator('#jq .choix button').nth(bon if i % 2 else 1 - bon).click()
            verifie('vrai ou conte', q.locator('#jq .choix button').nth(1 - bon).evaluate("e => e.classList.contains('juste') && e.disabled") and q.locator('#jq .faux').count() == i % 2 and len(q.inner_text('#jq [role=status]')) > 30 and q.locator('#jq a[href^=http][rel=noopener]').count() >= 1, f'{l} {i}')
            if i < 9:
                q.click('#jq .go')
        verifie('dix idées différentes', len(vues) == 10 and 'undefined' not in q.inner_text('#jeu') and q.evaluate("document.querySelector('#jeu').scrollWidth <= document.querySelector('#jeu').clientWidth"), l)
        q.click('#jq .go')
        verifie('le jeu recommence', q.locator('#jq .juste').count() == 0 and q.is_visible('#jeu'), l)
        q.click('#jeu [data-close]')
        # le récit d'un astre : fermé d'abord, il reste ouvert d'un astre à l'autre, et s'écoute
        q.evaluate("pick({name: 'Sirius', ly: 8.6, con: 'CMa', mag: -1.44, ci: 0, x: .5, y: .5})")
        verifie('récit fermé d\'abord', q.locator('#say .lire').count() == 1 and not q.evaluate("document.querySelector('#say .lire').open"), l)
        q.click('#say .lire summary')
        q.evaluate('window.__dit.length = 0')
        q.click('#say .lire .voix')
        q.wait_for_function("window.__dit.length >= 2 && !document.querySelector('.lu')", timeout=30000)
        verifie('écouter Sirius', q.evaluate("(() => { const l = document.documentElement.lang, net = t => t.replace(/[\\s\\u00a0]/g, ''); return net(window.__dit.map(x => x[1]).join('')) === net(RECITS.astres.Sirius[1 + ['fr', 'en', 'es'].indexOf(l)]) })()"), l)
        q.evaluate("pick({name: 'Lune', lit: .9, waxing: false, alt: 30, az: 100, x: .5, y: .5})")
        verifie('récit suivant', q.locator('#say .lire').count() == 1 and 'Mundilfari' in q.inner_text('#say .lire'), q.inner_text('#say'))
        # la promenade guidée : le bon chemin, chaque étape avec son astre et son récit, une voix qui mène jusqu'au bout, une sortie nette
        q.click('#baladeb')
        n = q.evaluate("+document.querySelector('#bcorps').innerText.match(/\\d+/g).at(-2)")
        titre = q.inner_text('#bcorps b')
        verifie('départ de la promenade', n >= 6 and not q.is_visible('#say') and q.evaluate("RECITS.chemins.some(c => c.noms.includes(document.querySelector('#bcorps b').textContent))"), q.inner_text('#balade'))
        vues = []
        for _ in range(n):
            q.evaluate("document.querySelector('#bacts .go').click()")  # sans attendre la fin de chaque défilement
            vues.append(q.inner_text('#bcorps'))
        verifie('étapes de la promenade', len({x.split('\n')[0] for x in vues}) == n and all(len(x) > 120 and '°' in x for x in vues) and 'undefined' not in ''.join(vues) and q.inner_text('#btitre').endswith(str(n)) and q.evaluate('document.documentElement.scrollWidth<=innerWidth'), str(vues))
        q.locator('#bacts .pas').first.click()
        verifie('étape précédente', q.inner_text('#bcorps') == vues[-2], q.inner_text('#bcorps'))
        q.evaluate('window.__dit.length = 0')
        q.click('#bacts .voix')
        q.wait_for_function("!document.querySelector('.lu') && window.__dit.length > 6", timeout=30000)
        verifie('écouter la promenade', q.evaluate("(vues) => { const net = t => t.replace(/[\\s\\u00a0.]/g, ''), d = net(window.__dit.map(x => x[1]).join('')), X = TEXTES[document.documentElement.lang].balade; return vues.every(v => d.includes(net(v))) && d.endsWith(net(X.finDit)) }", vues[-2:]) and q.locator('#bautres .plain').count() >= 1, l)
        q.locator('#bautres .plain').first.click()
        verifie('une autre promenade', q.is_visible('#balade') and q.inner_text('#bcorps b') != titre, titre)
        q.locator('#bacts .go').click()
        q.evaluate("pick({name: 'Sirius', ly: 8.6, con: 'CMa', mag: -1.44, ci: 0, x: .5, y: .5})")
        verifie('toucher une étoile quitte la promenade', q.is_visible('#say') and not q.is_visible('#balade') and q.locator('#say .lire').count() == 1, l)
        q.evaluate('window.__enligne = true')
        q.click('#baladeb')
        q.locator('#bacts .go').click()
        verifie('promenade sans voix', q.is_visible('#bcorps') and not q.is_visible('#bacts .voix') and q.is_visible('#bacts .go'), l)
        q.evaluate('window.__enligne = false')
        q.click('#bquit')
        verifie('promenade quittée', q.is_visible('#say') and not q.is_visible('#balade'), l)
        # les textes à déplier : surnoms des lunes, vieux textes, études sur le zodiaque
        verifie('textes à déplier', q.evaluate("['mnoms', 'vieux', 'ztests'].map(i => document.querySelectorAll('#' + i + ' > p:not(.n)').length).join()") == '16,6,3' and not q.evaluate("['mnoms', 'vieux', 'ztests'].some(i => /undefined|null/.test(document.getElementById(i).textContent))"), l)
        # les aurores : neuf récits étiquetés et sourcés, l'écoute, le lien vers le ciel, et l'adresse #aurores que le ciel emploie
        q.click('#aurb')
        for i in range(q.locator('#arecits summary').count()):
            q.locator('#arecits summary').nth(i).click()
        verifie('les aurores', q.evaluate('''() => { const A = document.querySelector('#aur'), l = document.documentElement.lang, k = 3 + ['fr', 'en', 'es'].indexOf(l), D = [...A.querySelectorAll('#arecits details')];
          return D.length === 9 && D.every((d, i) => d.querySelectorAll('p:not(.n)').length === RECITS.aurores[i][k].length - 1 && d.querySelector('.n a[href^="https://"][rel=noopener]') && d.querySelector('.avis').textContent === TEXTES[l].aurores.genres[RECITS.aurores[i][1]])
            && !/undefined|null/.test(A.textContent) && A.scrollWidth <= A.clientWidth && document.querySelector('#aciel').href.endsWith('?voir=aurores&lang=' + l) }'''), l)
        q.click('#audire .voix')
        q.wait_for_function("window.__dit.length > 9", timeout=60000)
        q.click('#aur [data-close]')
        q.wait_for_timeout(300)
        dits = q.evaluate('window.__dit.length')
        q.wait_for_timeout(400)
        verifie('aurores fermées, voix arrêtée', not q.is_visible('#aur') and not q.locator('.lu').count() and q.evaluate('window.__dit.length') == dits, l)
        q.goto(ADRESSE + f'?lang={l}#aurores')
        q.wait_for_selector('#aur[open]')
        verifie('lien vers les aurores', q.locator('#arecits details').count() == 9 and q.inner_text('#say b') != '', l)
        q.click('#aur [data-close]')
        # le zodiaque passe avant les autres boutons de l'accueil
        verifie('zodiaque en tête', q.evaluate("document.querySelector('.duo button').id") == 'zodiac' and q.evaluate("document.querySelector('#zodiac').getBoundingClientRect().top + scrollY") < 1000, l)
        # l'accueil en deux familles, et le mode d'emploi en tête de « Comment marche le puits », avec le vrai nom du curseur et de la promenade
        verifie('accueil rangé', q.evaluate('''() => { const t = TEXTES[document.documentElement.lang], g = document.querySelector('[data-t="gestes"]'), r = [...document.querySelectorAll('.duo:not(.phare) > *')].map(e => e.id || e.dataset.t).join();
          return r === 'decouvrir,baladeb,eveb,moons,nousb,aurb,offrir,dialb,share,twinb' && g === g.parentNode.querySelector('p') && g.textContent.includes(t.nuit) && g.textContent.toLowerCase().includes(t.balade.titre.toLowerCase().split(' ').pop()) }'''), l)
        verifie('une icône par rubrique', q.evaluate("[...document.querySelectorAll('.duo button')].filter(b => !b.querySelector('svg')).map(b => b.id).join()") == '', l)
        # son halo : une lueur et une vague ; seules la transparence et la rotation bougent, sans quoi il faudrait redessiner à chaque image
        verifie('halo du zodiaque', q.evaluate('''() => { const p = document.querySelector('.phare'), c = p.getBoundingClientRect(), v = p.querySelector('.houle').getBoundingClientRect();
          const bouge = n => document.getAnimations().filter(a => a.animationName === n).map(a => a.effect.getKeyframes().map(k => Object.keys(k).filter(n => !['offset', 'computedOffset', 'easing', 'composite'].includes(n)).join()).join()).join(' ');
          return bouge('aurore') === 'opacity,opacity' && bouge('houle') === 'transform,transform' && [c.left - v.left, v.right - c.right, c.top - v.top, v.bottom - c.bottom].every(e => Math.abs(e - 18) < 1) && document.documentElement.scrollWidth <= innerWidth }'''), l)
        # le zodiaque de l'instant : toujours visible sur sa carte, le même que celui qui s'ouvre, sans déborder, et muet hors des années sûres
        verifie("zodiaque de l'instant", q.evaluate('''() => { drawSky(); const z = document.querySelector('#zvif'), dit = [...z.querySelectorAll('strong')].map(e => e.textContent), r = reading();
          const attendu = [...['Soleil', 'Lune'].map(n => r.list.find(o => o.name === n).lon), r.a.asc].map(v => TEXTES[document.documentElement.lang].signes[Math.floor(v / 30)] + ' ' + Math.floor(v % 30) + '°'), avant = z.textContent;
          zodiaqueVif(new Date(+r.d + 864e5), false, '12:00'); const change = z.textContent !== avant && z.querySelectorAll('strong').length === 3;
          zodiaqueVif(new Date(Date.UTC(1700, 5, 1)), false, '12:00'); const muet = !z.childNodes.length; drawSky();
          return dit.length === 3 && dit.join() === attendu.join() && change && muet && z.textContent === avant && !/undefined|NaN/.test(avant) && z.scrollWidth <= z.clientWidth }'''), l)
        # zodiaque : 22 juillet 1984, le Soleil passe du Cancer au Lion dans la journée
        q.click('#zodiac')
        # le lieu de naissance est obligatoire : la liste s'ouvre vide, et rien ne se lit sans lui
        verifie('naissance en premier, lieu à choisir', q.is_visible('#yd') and q.input_value('#zp') == '' and q.evaluate("document.querySelector('#znee').compareDocumentPosition(document.querySelector('#sign')) & 4"), l)
        q.fill('#y', '1984')
        q.click('#zod2 .go')
        verifie("l'année seule ne lit pas un ciel, et la page dit quoi faire", q.is_visible('#zlist') and q.inner_text('#zmanque').replace('\u00a0', ' ') == q.evaluate('TEXTES[document.documentElement.lang].zManque.jour') and not q.is_visible('#zetoile'), l)
        q.fill('#yd', '22')
        q.select_option('#ym', '7')
        for bouton in ('#zod2 .go', '#zgo'):
            q.click(bouton)
            verifie('lieu de naissance manquant ' + bouton, q.is_visible('#zlist') and q.is_visible('#zmanque') and q.evaluate("document.activeElement.id") == 'zp' and '1984' not in q.inner_text('#sign'), l)
        q.select_option('#zp', 'sevilla')
        q.click('#zod2 .go')
        verifie('le lieu de naissance se lit', q.evaluate("document.querySelector('#zp').selectedOptions[0].textContent") in q.inner_text('#sign') and not q.is_visible('#yd') and q.input_value('#place') != 'sevilla', q.inner_text('#sign'))
        verifie('deux signes sans l\'heure', q.locator('#sign svg').count() == 2 and q.locator('#zrows .row').count() == 10, l)
        verifie('deux divinités sans l\'heure', q.evaluate(DIEUX) == 2, f"{l} {q.inner_text('#zdieu')}")
        faux = q.evaluate(QUESTIONS)
        verifie('à toi de lire, sans l\'heure', not faux, f'{l} {faux[:3]}')
        q.click('#zns')
        verifie('le lieu reste choisi', q.input_value('#zp') == 'sevilla', l)
        q.fill('#zh', '23:15')
        q.click('#zod2 .go')
        verifie('un signe et l\'ascendant avec l\'heure', q.locator('#sign svg').count() == 1 and q.locator('#zrows .row').count() == 14, l)
        # la divinité du mois : celle du signe du Soleil, repliée, trois étiquettes, puis ce qu'il faut en croire ; et la liste entière, relevée à part dans le livre de 1821
        q.click('#zdieu summary')
        verifie('une divinité pour ce mois', q.evaluate(DIEUX) == 1 and q.locator('#zdieu .avis').count() == 3 and q.is_visible('#zdieu .n a') and q.evaluate("document.querySelector('#zlist').scrollWidth <= document.querySelector('#zlist').clientWidth"), f"{l} {q.inner_text('#zdieu')[:300]}")
        verifie('les divinités de 1821', q.evaluate(LISTE_1821) == [], f'{l} {q.evaluate(LISTE_1821)}')
        q.click('#zdieu summary')
        # l'onglet pour débuter : trois mots, cinq étapes, une planète au choix ; il s'ouvre en premier
        verifie('zodiaque pour débuter', q.is_visible('#zlearn') and not q.is_visible('#wheel') and q.locator('.mot').count() == 3 and 'undefined' not in q.inner_text('#zlearn') and q.evaluate("TEXTES[document.documentElement.lang].signes[(Zodiaque.signe(reading().a.asc)[0] + 6) % 12]") in q.locator('.mot').last.inner_text(), l)
        for _ in range(4):
            q.locator('#zstep .when button').last.click()
        verifie('la roue en cinq étapes', '5' in q.inner_text('#zstep .when') and q.locator('#zstep .when button').last.is_disabled() and q.locator('#zstep path[stroke-dasharray]').count() > 0, q.inner_text('#zstep'))
        q.click('.astres [data-n="Saturne"]')
        verifie('lire une planète', q.locator('.dit dd').count() == 3 and '°' in q.inner_text('#zlearn > div:not([class]):not([id])'), q.inner_text('.dit'))
        faux = q.evaluate(QUESTIONS)
        verifie('à toi de lire', not faux, f'{l} {faux[:3]}')
        # la leçon dite à voix haute déroule les cinq étapes de la roue, et changer d'onglet la fait taire
        q.evaluate('window.__dit.length = 0')
        q.click('#zlearn .voix')
        q.wait_for_function("!document.querySelector('.lu') && window.__dit.length > 60", timeout=60000)
        verifie('écouter la leçon', q.evaluate("(() => { const E = TEXTES[document.documentElement.lang].ecole, d = window.__dit.map(x => x[1]).join(' '); return ['l1', 'l2', 'l3', 'l4', 'l5'].every(k => d.includes(E[k])) && !/undefined/.test(d) })()"), l)
        # l'onglet expert : le détail, et un mot souligné qui s'explique puis se referme
        q.locator('#ztabs button').last.click()
        verifie('zodiaque expert', q.is_visible('#wheel') and q.is_visible('#zrows') and not q.is_visible('#zlearn') and q.evaluate("localStorage['puits-zodiaque-vue']") == 'expert', l)
        mots = q.locator('#zrows .sens')
        for i in range(mots.count()):
            mots.nth(i).click()
            if q.locator('#zrows .row').filter(has=q.locator('.sens[aria-expanded=true]')).locator('.def').count() < 1 or 'undefined' in q.inner_text('#zrows'):
                verifie('mot souligné ' + str(i), False, l)
        mots.first.click()
        n = q.locator('#zrows .row').first.locator('.def').count()
        mots.first.click()
        verifie('un mot souligné s\'ouvre et se ferme', mots.count() > 25 and n + q.locator('#zrows .row').first.locator('.def').count() == 1, l + ' ' + str(mots.count()))
        # la liste des aspects : les mêmes que les traits de la roue, du plus précis au plus large
        verifie('les aspects de la roue', q.evaluate('''() => { const L = Astro.zodiac(reading().d), n = k => document.querySelectorAll(`#zasp .row[data-k=${k}]`).length, v = { accord: 0, tension: 0 };
          L.forEach((x, i) => L.slice(0, i).forEach(y => { const k = Zodiaque.aspect(x.lon, y.lon); if (k) v[k]++ }));
          return v.accord + v.tension > 5 && n('accord') === v.accord && n('tension') === v.tension && n('tension') === document.querySelectorAll('#wheel path[stroke-dasharray]').length }''') and 'undefined' not in q.inner_text('#zasp'), l)
        # le ciel du jour autour de la naissance : dix pastilles de plus, et les mêmes angles refaits ici, à 2° près
        ronds = q.locator('#wheel circle[r="11.5"]').count()
        q.click('#zjour button')
        verifie('le ciel du jour', ronds == 10 and q.locator('#wheel circle[r="11.5"]').count() == 20 and q.evaluate('''() => { const N = reading().list, J = Astro.zodiac(new Date()); let n = 0;
          for (const j of J) for (const o of N) { const g = Math.abs((j.lon - o.lon + 540) % 360 - 180); if ([0, 60, 90, 120, 180].some(v => Math.abs(g - v) <= 2)) n++ }
          return Math.abs(document.querySelectorAll('#zjour .row').length - n) < 2 }''') and 'undefined' not in q.inner_text('#zjour'), l)
        verifie('le zodiaque ne déborde pas', q.evaluate("document.querySelector('#zlist').scrollWidth <= document.querySelector('#zlist').clientWidth"), l)
        q.click('#zjour button')
        verifie('le ciel du jour se retire', q.locator('#wheel circle[r="11.5"]').count() == 10 and q.locator('#zjour .row').count() == 0, l)
        q.click('#zgo')
        verifie('ciel de naissance', '1984' in q.inner_text('#when'), q.inner_text('#when'))
        # la date complète sous le puits, puis la carte et le lien de ce ciel
        q.click('#zodiac')
        q.click('#zback')
        verifie('le formulaire repart de zéro', q.is_visible('#yd') and q.input_value('#y') == '' and q.input_value('#zp') == '', l)

        def donne(**champs):  # la date se donne dans le zodiaque ; le bouton de l'étoile n'exige que l'année
            if not q.is_visible('#zlist'):
                q.click('#zodiac')
            if not q.is_visible('#yd'):
                q.click('#zns')
            for k, v in champs.items():
                (q.select_option if k == 'ym' else q.fill)('#' + k, v)
            q.click('#zast')
        affiche = q.evaluate("document.querySelector('#place').value")
        donne(yd='22', ym='7', y='1984', zh='23:15', zn='Mickaël')
        verifie("l'étoile ramène le puits à aujourd'hui", not q.is_visible('#zlist') and '1984' not in q.inner_text('#when') and "1984" in q.inner_text('#say') and q.locator('#say .links button').count() >= 3, q.inner_text('#when'))
        verifie('étoile et ciel de naissance', q.locator('#say .zs').count() == 1 and '1984' in q.inner_text('#say'), q.inner_text('#say'))
        # le lieu de naissance de l'accueil : facultatif, une commune possible, et le lieu affiché ne bouge pas
        verifie('lieu facultatif', q.evaluate('reading().p.id') == affiche, q.evaluate('reading().p.id'))
        verifie('« autre commune » en tête des lieux', q.evaluate("[['#zp', 1], ['#place', 0]].every(([s, i]) => [...document.querySelectorAll(s + ' option')].map(o => o.value).filter(v => v !== 'ici')[i] === 'autre')"))
        etoile = q.inner_text('#say b')
        q.click('#zodiac')
        verifie("la lecture nomme l'étoile de l'année, la même que dans le puits", '1984' in q.inner_text('#zetoile') and etoile in q.inner_text('#zetoile'), etoile + q.inner_text('#zetoile'))
        q.select_option('#zp', 'autre')
        q.fill('#cq', 'coursan')
        q.locator('#hits button').first.click(timeout=30000)
        q.click('#zast')
        verifie('naissance dans une commune', q.evaluate('reading().p.id') == 'c11106' and 'Coursan' in q.inner_text('#say .zs') and q.evaluate("document.querySelector('#place').value") == affiche, q.inner_text('#say'))
        q.click('#zodiac')
        q.click('#zback')
        donne(yd='22', ym='7', y='1984', zh='23:15', zn='Mickaël')
        q.locator('#say .links button').last.click()
        verifie('la roue', q.locator('#wheel svg path').count() > 40, l)
        q.click('#zcard')
        with q.expect_download(timeout=30000) as d:
            q.click('#save')
        verifie('carte du ciel', d.value.suggested_filename == 'puits-de-mimir-story.png' and pathlib.Path(d.value.path()).read_bytes()[:4] == b'\x89PNG', l)
        q.click('#shut')
        garde = q.evaluate('JSON.stringify(localStorage)')
        verifie('rien de la naissance n\'est gardé', '1984' not in garde and 'Micka' not in garde, garde)
        verifie('prénom', q.locator('#who > svg path').count() == 6 and 'Mickaël' in q.evaluate("document.querySelector('#who').textContent"), l)
        # l'image reprend le prénom, son sens, les signes et l'étoile, sans lieu ni lecture du ciel ; chaque case retire le sien
        donne(zn='Zoé')
        q.click('#share')
        attend = lambda t, oui=True: q.wait_for_function('([t, oui]) => { const a = document.querySelector("#shot").alt; return a !== "" && a.includes(t) === oui }', arg=[t, oui], timeout=30000)
        attend('Zoé')
        image = q.get_attribute('#shot', 'alt')
        verifie('image complète', all(t in image for t in ('Zoé', '1984')) and q.locator('#opts label:visible').count() >= 4, image)
        verifie('le prénom ne part pas dans le lien', 'Zo' not in q.get_attribute('#tw', 'href'), l)
        verifie('adulte : la date est cochée, et un mot de prudence', q.is_checked('#showdate') and q.is_visible('#care') and q.locator('#care a').count() == 0, l)
        for case in ('#oname', '#osense', '#ostar', '#showdate'):
            q.uncheck(case)
        attend('Zoé', False)
        attend('1984', False)
        verifie('image sans prénom ni date', len(q.get_attribute('#shot', 'alt')) > 20, l)
        for case in ('#oname', '#osense', '#ostar', '#showdate'):
            q.check(case)
        q.click('#shut')
        # un enfant : la date et le lieu ne partent pas d'eux-mêmes, et la page dit pourquoi
        donne(y=str(time.localtime().tm_year - 6))
        q.click('#share')
        attend('Zoé')
        image = q.get_attribute('#shot', 'alt')
        verifie('enfant : date et lieu décochés', not q.is_checked('#showdate') and q.locator('#care a').count() == 1 and 'Narbon' not in image and 'Tokyo' not in image and str(time.localtime().tm_year - 6) not in image, image)
        q.check('#showdate')
        attend(str(time.localtime().tm_year - 6))
        q.click('#shut')
        q.click('#share')
        attend('Zoé')
        verifie('le choix de la personne est respecté', q.is_checked('#showdate'), l)
        q.click('#shut')
        donne(y='1984')
        q.click('#share')
        attend('1984')
        q.click('#shut')
        # les trois formats d'image, à la bonne taille, depuis le bouton de partage
        q.click('#share')
        for i, (nom, taille) in enumerate({'story': (1080, 1920), 'post': (1080, 1350), 'wide': (1600, 900)}.items()):
            q.locator('#cfmt button').nth(i).click()
            with q.expect_download(timeout=30000) as d:
                q.click('#save')
            octets = pathlib.Path(d.value.path()).read_bytes()
            verifie('format ' + nom, nom in d.value.suggested_filename and struct.unpack('>II', octets[16:24]) == taille, d.value.suggested_filename)
        verifie('liens de partage', 'facebook.com/sharer' in q.get_attribute('#fb', 'href') and 'x.com/intent' in q.get_attribute('#tw', 'href') and '1984' not in q.get_attribute('#tw', 'href'), l)
        q.click('#shut')
        # le lieu : une petite commune, retrouvée par son nom et son département, puis retenue
        q.click('#where')
        q.fill('#cq', 'st pierre la mer')
        q.wait_for_selector('#hits > *', timeout=30000)
        q.fill('#cq', 'coursan 11')
        q.wait_for_function("document.querySelectorAll('#hits button').length===1", timeout=30000)
        q.locator('#hits button').click()
        verifie('une commune', 'Coursan' in q.inner_text('#when') and q.evaluate("localStorage['puits-lieu']").startswith('c11106|') and not q.is_visible('#plc'), q.inner_text('#when'))
        q.click('#where')
        q.select_option('#pick', 'tokyo')
        verifie('un lieu de la liste', q.input_value('#place') == 'tokyo' and not q.is_visible('#plc'), l)
        git = [a.get_attribute('href') for a in q.locator('.sug[data-g]').all()]
        verifie('proposer sur GitHub', [h.split('issues/new')[1] for h in git] == ['?template=prenom.yml', '?template=lieu.yml', ''], str(git))
        mails = [urllib.parse.unquote(a.get_attribute('href')) for a in q.locator('.sug[data-m]').all()]
        verifie('proposer par courriel', len(mails) == 3 and all(re.match(r'mailto:[^@?\s]+@[^@?\s]+\.[a-z]+\?subject=', m) and '&body=' in m and '\r\n' in m and 'undefined' not in m and 'null' not in m for m in mails), str(mails))
        q.click('#zodiac')
        # une naissance donnée sur l'accueil : le lieu de l'accueil est proposé, et la page le dit
        verifie('lieu repris de l\'accueil', q.is_visible('#yd') and q.input_value('#zp') == q.evaluate('reading().p.id') and q.evaluate("document.querySelector('#zp').selectedOptions[0].textContent") in q.inner_text('#zaide'), q.inner_text('#zaide'))
        q.fill('#zn', 'Kevin')
        q.click('#zod2 .go')
        q.wait_for_function("document.querySelector('#who > .n').textContent.includes('1991')", timeout=30000)
        q.click('#zlist [data-close]')
        donne(yd='31', ym='2')
        verifie('31 février refusé', q.is_visible('#zlist') and q.evaluate("document.querySelector('#zmanque').textContent.startsWith(TEXTES[document.documentElement.lang].dateFausse[0])"), q.inner_text('#zmanque'))
        q.click('#zlist [data-close]')
        # un prénom seul se lit aussi, puis se retrouve sous le puits
        q.click('#zodiac')
        q.click('#zback')
        q.fill('#zn', 'Freyja')
        q.click('#zod2 .go')
        q.click('#zgo')
        verifie('un prénom sans date', q.inner_text('#say b') == 'Freyja' and q.locator('#say .links button').count() == 1, q.inner_text('#say'))
        c.close()

    # la France à deux heures : en zone libre, une heure de moins qu'à Paris jusqu'au 5 mai 1941, puis du 6 octobre 1941 au 9 mars 1942
    c, q = ouvre('?lang=fr#ciel-1941-01-15-0500-narbonne')
    lues = q.evaluate('''() => [['narbonne', '1940-06-01'], ['narbonne', '1941-01-15'], ['c2A004', '1941-05-04'], ['narbonne', '1941-05-06'], ['c11106', '1941-10-07'], ['toulouse', '1942-03-08'], ['narbonne', '1942-03-10'], ['narbonne', '1943-01-15'], ['paris', '1941-01-15'], ['bordeaux', '1941-01-15'], ['c03190', '1941-01-15'], ['narbonne', '2026-07-01']]
      .map(([id, j]) => 8 - newBirth(j, '08:00', { id, tz: 'Europe/Paris', fr: id, la: 43, lo: 3 }).date.getUTCHours())''')
    verifie("heure de la zone libre", lues == [1, 1, 1, 2, 1, 1, 2, 1, 2, 2, 2, 2], str(lues))
    verifie('zone libre, dite', q.is_visible('#zheure') and 'Narbonne était en zone libre' in q.inner_text('#zheure') and q.locator('#zheure button').count() == 0 and '05' in q.inner_text('#sign'), q.inner_text('#zheure') + q.inner_text('#sign'))
    c.close()
    c, q = ouvre('?lang=fr#ciel-1941-01-15-0500-c03190')
    q.wait_for_selector('#zheure', state='visible', timeout=30000)
    asc = "reading().a.asc"
    paris, dit = q.evaluate(asc), q.inner_text('#zheure')
    q.click('#zheure button')
    verifie('ligne de démarcation, au choix', 'occupée' in dit and 'zone libre, une heure de moins' in q.inner_text('#zheure') and 5 < (q.evaluate(asc) - paris) % 360 < 40 and '05' in q.inner_text('#sign'), dit + q.inner_text('#zheure'))
    c.close()
    c, q = ouvre('?lang=fr#ciel-1941-01-15-0500-c03190-libre')
    q.wait_for_selector('#zheure', state='visible', timeout=30000)
    verifie('zone libre gardée dans le lien', 'zone libre, une heure de moins' in q.inner_text('#zheure'), q.inner_text('#zheure'))
    c.close()
    # avant l'heure nationale : l'horloge suit le Soleil de la ville, et le cadran solaire jusqu'en 1839 ; attendu = temps universel, à une minute près
    c, q = ouvre('?lang=fr#ciel-1885-06-01-0300-brest')
    faux = q.evaluate('''() => { const L = { brest: ['Europe/Paris', -4.486], strasbourg: ['Europe/Paris', 7.752], paris: ['Europe/Paris', 2.352], sevilla: ['Europe/Madrid', -5.984], 'new-york': ['America/New_York', -74.006] };
      return [['brest', '1885-06-01', '12:18'], ['strasbourg', '1885-06-01', '11:29'], ['paris', '1885-06-01', '11:51'], ['brest', '1891-03-15', '12:18'], ['brest', '1891-03-17', '11:51'], ['strasbourg', '1838-11-03', '11:13'], ['strasbourg', '1839-11-03', '11:29'], ['paris', '1820-02-11', '12:06'], ['paris', '1830-02-11', '11:51'], ['sevilla', '1899-05-01', '12:24'], ['sevilla', '1901-05-01', '12:00'], ['new-york', '1880-05-01', '16:56'], ['new-york', '1884-05-01', '17:00'], ['brest', '1905-05-01', '11:51'], ['brest', '2026-12-25', '11:00']]
        .map(([id, j, u]) => { const p = { id, tz: L[id][0], lo: L[id][1], la: 45, fr: id }, b = newBirth(j, '12:00', p), e = (b.date - Date.parse(j + 'T' + u + 'Z')) / 6e4; return Math.abs(e) <= 1 && wall(b.date, p) === j + ' 12:00' ? '' : [id, j, b.date.toISOString(), wall(b.date, p)].join(' ') }).filter(Boolean) }''')
    verifie('heure du Soleil de chaque ville', not faux, str(faux))
    asc = 'reading().a.asc'
    avant, dit = q.evaluate(asc), q.inner_text('#zheure')
    verifie("l'heure du Soleil, dite", '27 minutes de retard sur Paris' in dit and '03' in q.inner_text('#sign') and q.get_attribute('#zheure a', 'href').startswith('https://journals.openedition.org/'), dit)
    q.click('#zheure button')
    verifie("l'heure de Paris, au choix", "l'heure de Paris" in q.inner_text('#zheure') and 2 < (avant - q.evaluate(asc)) % 360 < 20 and q.evaluate("document.querySelector('#zlist').scrollWidth <= document.querySelector('#zlist').clientWidth"), q.inner_text('#zheure'))
    c.close()
    c, q = ouvre('?lang=en#ciel-1885-06-01-0300-brest-paris')
    verifie("l'heure de Paris gardée dans le lien", 'the well reads Paris time' in q.inner_text('#zheure'), q.inner_text('#zheure'))
    c.close()
    c, q = ouvre('#ciel-1984-07-22-2315-sevilla')
    verifie('lien d\'un ciel', q.is_visible('#zlist') and '1984' in q.inner_text('#sign') and q.input_value('#place') == 'sevilla')
    c.close()
    c, q = ouvre('#ciel-1986-03-14-2300-c98714')
    q.wait_for_selector('#zlist', state='visible', timeout=30000)
    verifie('lien vers une commune lointaine', 'Bora-Bora' in q.inner_text('#sign') and '23' in q.inner_text('#sign') and q.input_value('#place') == 'c98714', q.inner_text('#sign'))
    c.close()
    # une commune nommée par son code Insee, comme dans le ciel : le puits y va, et « Lever les yeux » la renvoie
    c, q = ouvre('?lang=fr#c11106-2026-12-26-2200')
    q.wait_for_function("document.querySelector('#place').value==='c11106'", timeout=30000)
    verifie('lien de commune', all(x in q.inner_text('#when') for x in ('Coursan', '26 décembre', '22')) and q.get_attribute('#up', 'href').endswith('ciel-de-narbonne/?lang=fr#c11106-2026-12-26-2200'), q.inner_text('#when') + q.get_attribute('#up', 'href'))
    q.evaluate("location.hash='#c11262-2026-12-27-0130'")  # Narbonne est aussi l'un des 161 lieux
    q.wait_for_function("document.querySelector('#place').value==='narbonne'", timeout=30000)
    verifie('commune déjà dans la liste, après minuit', '28 décembre' in q.inner_text('#when') and q.get_attribute('#up', 'href').endswith('#narbonne-2026-12-27-0130'), q.inner_text('#when') + q.get_attribute('#up', 'href'))
    q.evaluate("location.hash='#c98719-2026-12-26-2200'")  # les Gambier ont leur propre heure
    q.wait_for_function("document.querySelector('#place').value==='c98719'", timeout=30000)
    verifie('commune du bout du monde', '22' in q.inner_text('#when') and q.get_attribute('#up', 'href').endswith('#c98719-2026-12-26-2200'), q.inner_text('#when'))
    q.evaluate("location.hash='#c99999-2026-12-26-2200'")
    q.wait_for_timeout(500)
    verifie('commune inconnue', q.input_value('#place') == 'c98719' and q.inner_text('#say').strip() != '')
    # un lieu retenu avant la correction des centres d'outre-mer se remet à sa place
    q.evaluate("localStorage['puits-lieu']='c98728|Maupiti|-16.8|-153.9|Pacific/Tahiti'")
    q.goto(ADRESSE + '?lang=fr')
    q.wait_for_function("localStorage['puits-lieu']==='c98728|Maupiti|-16.4|-152.3|Pacific/Tahiti'", timeout=30000)
    verifie('Maupiti à sa place', q.input_value('#place') == 'c98728' and 'Maupiti' in q.inner_text('#when'), q.inner_text('#when'))
    c.close()
    # l'éclipse de Soleil : la prochaine à Narbonne, puis la nuit en plein midi à Reims
    c, q = ouvre('?lang=fr#narbonne-2027-03-01-2300')
    q.evaluate("document.querySelector('#sol').closest('details').open=true")
    q.click('#sol')
    q.wait_for_timeout(400)
    dit = q.inner_text('#say')
    verifie('éclipse de Soleil, date', '2 août 2027' in q.inner_text('#when') and '74' in dit, q.inner_text('#when') + dit)
    verifie('éclipse de Soleil, prudence', 'ISO 12312-2' in dit and 'reflet' in dit)
    # la fiche à imprimer, et ses heures : comparées, pour Montpellier, à celles que publie timeanddate.com (11 h 01 min 13 s, fin 12 h 12 min 05 s, lues le 25 décembre 2026)
    with q.expect_download() as f:
        q.get_by_role('button', name='La fiche à imprimer').click()
    verifie("fiche de l'éclipse", f.value.suggested_filename == 'eclipse-2027-08-02.pdf' and pathlib.Path(f.value.path()).read_bytes()[:5] == b'%PDF-' and pathlib.Path(f.value.path()).stat().st_size > 60000, f.value.suggested_filename)
    ecarts = q.evaluate("(() => { const e = Astro.nextSolar(new Date('2027-07-20'), 43.61, 3.877); return [(+e.max - Date.parse('2027-08-02T09:01:13Z')) / 1e3, (+e.end - Date.parse('2027-08-02T10:12:05Z')) / 1e3, Astro.solar(e.max, 43.61, 3.877).obsc] })()")
    verifie("heures de l'éclipse", abs(ecarts[0]) < 60 and abs(ecarts[1]) < 60 and abs(ecarts[2] - .7186) < .005, str(ecarts))
    clair = q.evaluate("getComputedStyle(document.documentElement).colorScheme")
    q.evaluate("location.hash='#reims-1999-08-11-1226'")
    q.wait_for_timeout(600)
    verifie('totalité, il fait nuit', clair == 'light' and q.evaluate("getComputedStyle(document.documentElement).colorScheme") == 'dark')
    c.close()

    # toutes les histoires s'ouvrent, avec leurs sources, sans déborder ; une écriture voisine raconte la même
    c, q = ouvre('?lang=fr#narbonne-2026-12-24-2300')
    q.click('#zodiac')
    q.fill('#zn', 'Cyrille')
    q.click('#zod2 .go')
    q.wait_for_selector('#who > .histoire summary')
    verifie('écriture voisine', 'Constantin' in (q.text_content('#who > .histoire') or '') and 'Cyrille' in q.inner_text('#who > .histoire summary'))
    demandes = q.evaluate("[...document.scripts].map(s => (s.src.match(/histoires[^?]*/) || [''])[0]).filter(Boolean).join()")
    verifie('seul le livre du prénom est demandé', demandes == 'histoires.js,histoires-1.js', demandes)
    titres = q.evaluate("['Yannick', 'Yves', 'Henri', 'Harry', 'Aveline', 'Pierre'].map(TEXTES.fr.prenomHistoire).join()")
    verifie("« de Yannick », mais « d'Yves »", titres == "L'histoire de Yannick,L'histoire d'Yves,L'histoire d'Henri,L'histoire de Harry,L'histoire d'Aveline,L'histoire de Pierre", titres)
    faux = q.evaluate('''async () => { const faux = [], tour = () => new Promise(ok => setTimeout(ok)); for (const n of HISTOIRES.livres.join(' ').split(' ')) { await loadHistoire(n); document.querySelector('#zn').value = n; document.querySelector('#zod2 .go').click(); await tour();
      const h = document.querySelector('#who > .histoire'), [sources, texte] = HISTOIRES.textes[n]; if (h) h.open = true;
      if (!h || !h.textContent.includes(n) || h.querySelectorAll('strong').length !== texte.length || h.querySelectorAll('a').length !== sources.length || getComputedStyle(h.querySelector('a')).color === 'rgb(0, 0, 238)' || h.scrollWidth > h.clientWidth + 1 || document.documentElement.scrollWidth > innerWidth) faux.push(n) } return faux }''')
    verifie('toutes les histoires', faux == [], str(faux))
    c.close()

    # l'histoire d'un prénom : dépliée sous son sens, avec ses sources, dans les trois langues, et seulement quand elle existe
    for l in ('fr', 'en', 'es'):
        c, q = ouvre(f'?lang={l}#narbonne-2026-12-24-2300')
        q.click('#zodiac')
        q.fill('#zn', 'Aveline')
        q.click('#zod2 .go')
        q.wait_for_selector('#who > .histoire summary') # le livre des histoires arrive un instant après
        verifie('la divinité sous l\'histoire du prénom', q.evaluate("(() => { const h = document.querySelector('#who > .histoire'), d = document.querySelector('#zdieu'); return h.nextElementSibling === d && d.getBoundingClientRect().top >= h.getBoundingClientRect().bottom && d.querySelector('details').open === false })()"), l)
        q.click('#who > .histoire summary')
        verifie('histoire d\'un prénom', q.locator('#who > .histoire strong').count() == 6 and 'Aveline' in q.inner_text('#who > .histoire summary') and all(x in q.inner_text('#who > .histoire') for x in ('1393', '29')) and 'undefined' not in q.inner_text('#who') and q.locator('#who > .histoire a').count() == 21 and q.evaluate('document.documentElement.scrollWidth<=innerWidth'), l)
        c.close()
    c, q = ouvre('?lang=fr#narbonne-2026-12-24-2300')
    q.click('#zodiac')
    q.fill('#zn', 'Paul')
    q.click('#zod2 .go')
    q.wait_for_function("typeof HISTOIRES !== 'undefined'")
    verifie('une seule divinité', q.locator('#zdieu').count() == 1 and q.locator('#zdieu details').count() == 1)
    verifie('pas d\'histoire inventée', q.locator('#who b').count() == 1 and q.locator('#who > .histoire').count() == 0)
    c.close()

    # un prénom à imprimer : le fichier contient bien le nombre de triangles annoncé
    c, q = ouvre('?lang=fr#narbonne-2026-12-24-2300')
    q.click('#zodiac')
    q.fill('#zn', 'Freyja')
    q.click('#zod2 .go')
    q.click('#who > button')
    q.wait_for_function("!document.querySelector('#stg').disabled", timeout=20000)
    with q.expect_download() as d:
        q.click('#stg')
    b = pathlib.Path(d.value.path()).read_bytes()
    verifie('fichier STL', len(b) == 84 + 50 * struct.unpack('<I', b[80:84])[0] and len(b) > 20000 and d.value.suggested_filename == 'runes-freyja-porte-cles.stl', d.value.suggested_filename)
    q.click('#stl [data-close]')
    q.click('#zlist [data-close]')

    # le cadran solaire, réglé pour le lieu, et le rappel d'agenda
    q.click('#dialb')
    q.wait_for_function("!document.querySelector('#stg').disabled", timeout=20000)
    with q.expect_download() as d:
        q.click('#stg')
    b = pathlib.Path(d.value.path()).read_bytes()
    verifie('cadran STL', len(b) == 84 + 50 * struct.unpack('<I', b[80:84])[0] and len(b) > 200000 and d.value.suggested_filename == 'cadran-solaire-narbonne-heure-legale.stl', d.value.suggested_filename)
    verifie('cadran, trois heures', q.locator('#stt button').count() == 3 and 'Narbonne' in q.inner_text('#sti'))
    q.click('#stw button:nth-child(2)')
    q.evaluate("()=>{const i=document.querySelector('#stm input');i.value=135;i.dispatchEvent(new Event('input'));i.dispatchEvent(new Event('change'))}")
    q.wait_for_function("!document.querySelector('#stg').disabled&&document.querySelector('#sti').textContent.includes('37,2')", timeout=20000)
    with q.expect_download() as d:
        q.click('#stg')
    b = pathlib.Path(d.value.path()).read_bytes()
    verifie('cadran mural STL', len(b) == 84 + 50 * struct.unpack('<I', b[80:84])[0] and len(b) > 200000 and d.value.suggested_filename == 'cadran-solaire-narbonne-mur-135-heure-legale.stl', d.value.suggested_filename)
    verifie('cadran mural, façade', 'sud-est (135°)' in q.inner_text('#stm') and 'dos au mur' in q.inner_text('#sth') and 'avant de percer' in q.inner_text('#sth'))
    q.click('#stm button:last-child')
    verifie('cadran mural, un degré de plus', '(136°)' in q.inner_text('#stm'))
    q.click('#stw button:nth-child(1)')
    q.wait_for_function("!document.querySelector('#stg').disabled", timeout=20000)
    verifie('cadran, retour au sol', not q.is_visible('#stm'))
    q.click('#stl [data-close]')
    q.evaluate("document.querySelector('#sol').closest('details').open=true")
    q.click('#sol')
    q.wait_for_timeout(400)
    with q.expect_download() as d:
        q.click('#say .links button')
    ics = pathlib.Path(d.value.path()).read_bytes().decode()
    verifie('rappel', ics.startswith('BEGIN:VCALENDAR\r\n') and 'DTSTART:' in ics and ics.count('BEGIN:VALARM') == 2 and max(len(x.encode()) for x in ics.split('\r\n')) <= 75)
    q.click('#now')
    q.wait_for_timeout(300)

    # ce soir dans le puits : les heures d'une nuit connue, et le puits va où l'on touche
    q.evaluate("location.hash='#narbonne-2026-12-14-2100'")
    q.wait_for_timeout(500)
    q.click('#eveb')
    dit = q.inner_text('#evr').replace('\u00a0', ' ')
    verifie('ce soir, horaires', '17 h 13' in dit and '8 h 13' in dit and 'Géminides' in dit and q.inner_text('#evd') == 'Du lundi 14 au mardi 15 décembre', dit)
    verifie('ce soir, planètes', all(x in dit for x in ('Saturne', 'Jupiter', 'Mars', 'Vénus')) and 'Mercure' in q.inner_text('#evno'))
    q.click('#evn')
    verifie('ce soir, nuit suivante', q.inner_text('#evd') == 'Du mardi 15 au mercredi 16 décembre')
    q.click('#evp')
    q.locator('#evr .row', has_text='Jupiter').click()
    q.wait_for_timeout(400)
    verifie('ce soir, aller voir', 'Jupiter' in q.inner_text('#say') and not q.is_visible('#eve'), q.inner_text('#say'))
    # une planète à l'opposé du Soleil est annoncée à sa date, et seulement autour d'elle (dates : Astronomy Engine)
    for nuit, attendu in (('2027-02-11', ['Jupiter 11 février']), ('2027-02-16', ['Jupiter 11 février', 'Mars 19 février']), ('2027-01-15', []), ('2028-10-30', ['Saturne 30 octobre'])):
        q.evaluate("n=>{document.querySelector('#eve').close();location.hash='#narbonne-'+n+'-2100'}", nuit)
        q.wait_for_timeout(500)
        q.click('#eveb')
        vu = sorted(e.split(' ')[0].split('\n')[0] + ' ' + m[1] for e in q.locator('#evr .row').all_inner_texts() if (m := re.search(r'Opposition vers le (.+?)\s:', e)))
        verifie('ce soir, opposition ' + nuit, vu == attendu, str(vu))
    q.evaluate("document.querySelector('#eve').close()")
    # une pleine lune à demi éclipsée ne répète pas son pourcentage
    q.evaluate("(()=>{const f=Astro.fullMoons(new Date('2026-08-20'),new Date('2026-09-05'))[0],{name,tags}=describe(f,[f]);showMoon(f,name,tags)})()")
    q.wait_for_timeout(300)
    dit = q.inner_text('#say')
    verifie('éclipse partielle dite une fois', dit.lower().count('partielle') == 1, dit)
    q.click('#now')
    q.wait_for_timeout(300)

    # deux ciels : une image, des faits, et le puits revient exactement où il était
    avant = q.inner_text('#when')  # au présent : « Maintenant » est éteint ; l'heure, elle, peut changer de minute pendant l'essai
    q.click('#twinb')
    coupes = q.evaluate(COUPES, '#twin')
    verifie('deux ciels, dates entières', not coupes, coupes)
    q.click('#twf .go')
    verifie('deux ciels, dates manquantes', 'date' in q.inner_text('#twe'))
    q.fill('#p1d', '1988-03-14')
    q.fill('#p1h', '04:20')
    q.fill('#p2d', '1991-10-02')
    q.click('#twf .go')
    verifie('deux ciels, lieu manquant', q.evaluate("document.activeElement.id") == 'p1p' and not q.is_visible('#twr'))
    q.select_option('#p1p', 'narbonne')
    q.select_option('#p2p', 'sevilla')
    q.fill('#p1n', 'Léa')
    q.fill('#p2n', 'Tom')
    pierre = '''() => { const s = document.querySelector('#stone'), c = document.createElement('canvas'); c.width = c.height = 60; const x = c.getContext('2d'); x.drawImage(s, 0, 0, 60, 60); return [...x.getImageData(0, 0, 60, 60).data] }'''
    # une fenêtre ouverte juste après « Maintenant » peut laisser à l'écran la pierre de l'instant d'avant : on la redessine pour comparer deux états à jour
    vieille = q.evaluate(pierre)
    q.evaluate('stones()')
    fond = "(() => { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--bg'); x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data] })()"
    avant_pierre, avant_fond = q.evaluate(pierre), q.evaluate(fond)
    q.click('#twf .go')
    q.wait_for_function("document.querySelector('#tws').naturalWidth===1080", timeout=20000)
    verifie('deux ciels, écart', '3 ans, 6 mois et 18 jours' in q.inner_text('#twl'), q.inner_text('#twl'))
    verifie('deux ciels, le puits ne bouge pas', q.is_disabled('#now') and q.inner_text('#when')[:-7] == avant[:-7] and '1988' not in q.url, avant + ' | ' + q.inner_text('#when'))
    # le huit de pierre : l'image est de nuit, le ruban passe au milieu, les deux margelles ne sont pas la même image, et la page garde sa lumière
    huit = q.evaluate('async () => { ' + RELUE + '''
      const F = { x: [270, 810], y: 345, R: 136 }, m = (a, b, r) => { const d = x.getImageData(a - r, b - r, 2 * r, 2 * r).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += (d[i] + d[i + 1] + d[i + 2]) / 3; return s / (d.length / 4) };
      const anneau = k => Array.from({ length: 48 }, (_, i) => m(F.x[k] + 1.19 * F.R * Math.cos(i * Math.PI / 24), F.y + 1.19 * F.R * Math.sin(i * Math.PI / 24), 3)), [a, b] = [anneau(0), anneau(1)];
      return { coin: m(20, 20, 8), noeud: m(540, F.y, 14), ecart: a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / 48 } }''')
    verifie('deux puits reliés, jamais la même pierre', huit['coin'] < 40 and huit['noeud'] > 70 and huit['ecart'] > 6, str(huit))
    # la couleur du halo : la boucle de gauche passe du jade au rose, celle de droite ne change pas
    # on relit l'adresse dans une image neuve : juste après un changement, Firefox peut encore dessiner l'ancienne
    teinte = 'async () => { ' + RELUE + ''' return [22, 1058].map(a => [...x.getImageData(a - 6, 339, 12, 12).data].reduce((s, v, k) => (s[k % 4] += v / 144, s), [0, 0, 0, 0]).slice(0, 3)) }'''
    jade, or1 = q.evaluate(teinte)
    image = q.get_attribute('#tws', 'src')
    q.locator('#twh .halo').first.locator('button').nth(2).click()
    q.wait_for_function("s => document.querySelector('#tws').getAttribute('src') !== s", arg=image, timeout=20000)
    rose, or2 = q.evaluate(teinte)
    verifie('halo choisi', jade[1] > jade[0] and rose[0] > rose[1] and all(abs(a - b) < 3 for a, b in zip(or1, or2)) and q.locator('#twh [aria-pressed=true]').count() == 2 and 'Rose' in q.evaluate("document.activeElement.getAttribute('aria-label')"), str([jade, rose, or1, or2]))
    # les deux ciels en musique : un cercle chacun, puis on arrête
    q.click('#twair')
    verifie('les deux ciels en musique', q.is_visible('#air') and q.evaluate("document.querySelector('#airc').height") == 440 and 'undefined' not in q.inner_text('#air'), q.inner_text('#air'))
    q.click('#air [data-close]')
    # le même huit en relief : deux tailles, un fichier fermé, les prénoms dans son nom
    q.click('#tw3')
    q.wait_for_function("!document.querySelector('#stg').disabled", timeout=30000)
    verifie('huit en 3D', q.inner_text('#sti').startswith('150 ×') and q.locator('#stt button').count() == 2 and 'undefined' not in q.inner_text('#stl') and q.evaluate("document.querySelector('#stl').scrollWidth <= document.querySelector('#stl').clientWidth"), q.inner_text('#sti'))
    with q.expect_download() as f:
        q.click('#stg')
    octets = pathlib.Path(f.value.path()).read_bytes()
    verifie('STL du huit', f.value.suggested_filename == 'huit-lea-tom-petite.stl' and len(octets) == 84 + 50 * struct.unpack('<I', octets[80:84])[0] > 400000, f'{f.value.suggested_filename} {len(octets)}')
    q.locator('#stt button').nth(1).click()
    q.wait_for_function("!document.querySelector('#stg').disabled && document.querySelector('#sti').textContent.startsWith('200')", timeout=30000)
    # et en veilleuse : trois pièces de plus, chacune avec son fichier et son mot de prudence
    for i, piece in ((1, 'facade'), (2, 'boite'), (3, 'pied')):
        q.locator('#stw button').nth(i).click()
        q.wait_for_function("!document.querySelector('#stg').disabled", timeout=30000)
        with q.expect_download() as f:
            q.click('#stg')
        octets = pathlib.Path(f.value.path()).read_bytes()
        verifie('veilleuse, ' + piece, f.value.suggested_filename == f'huit-lea-tom-{piece}-grande.stl' and len(octets) == 84 + 50 * struct.unpack('<I', octets[80:84])[0] and '60' in q.inner_text('#sth') and 'undefined' not in q.inner_text('#stl') and q.evaluate("document.querySelector('#stl').scrollWidth <= document.querySelector('#stl').clientWidth"), f.value.suggested_filename + ' ' + q.inner_text('#stl'))
    q.locator('#stw button').nth(0).click()
    q.click('#stl [data-close]')
    apres = q.evaluate(pierre)
    ecart = sum(abs(a - b) for a, b in zip(avant_pierre, apres)) / len(apres)
    # à l'aube et au crépuscule, le vrai Soleil change un peu la couleur de la page d'une minute à l'autre : on ne refuse qu'un vrai changement de lumière
    apres_fond = q.evaluate(fond)
    verifie('la page garde sa lumière et sa margelle', ecart < 2 and max(abs(a - b) for a, b in zip(avant_fond, apres_fond)) < 6, f'{ecart:.1f} ; {avant_fond} {apres_fond} ; avant de redessiner : {sum(abs(a - b) for a, b in zip(vieille, apres)) / len(apres):.1f}')
    q.fill('#p2d', '2020-05-05')
    q.click('#twf .go')
    q.wait_for_timeout(500)
    verifie('deux ciels, un enfant : date décochée', not q.is_checked('#twd') and q.locator('#twc a').count() == 1)
    c.close()

    # la position : accordée, elle ne laisse que le mot « ici » ; refusée, la page le dit
    c, q = ouvre('#narbonne-2026-12-24-2300')
    q.click('#where')
    q.click('#me')
    q.wait_for_function("!document.querySelector('#me').disabled", timeout=30000)
    verifie('position refusée', q.is_visible('#plc') and len(q.inner_text('#mehelp')) > 40, q.inner_text('#mehelp'))
    c.close()
    c, q = ouvre('#narbonne-2026-12-24-2300', geolocation={'latitude': 43.1234, 'longitude': 3.1234}, permissions=['geolocation'])
    q.click('#where')
    q.click('#me')
    q.wait_for_selector('#plc', state='hidden', timeout=30000)
    garde = q.evaluate('JSON.stringify(localStorage)')
    verifie('position jamais écrite', '"puits-lieu":"ici"' in garde and '43.1' not in garde, garde)
    c.close()
    c, q = ouvre('#narbonne-2026-12-24-2300')
    r = q.evaluate(CHUCHOTE); lettres = lambda t: re.sub(r'[^a-zà-öø-ÿ]+', ' ', t.lower()).strip()
    verifie('voix du puits', all(.01 < x['haut'] < .4 and -56 < x['db'] < -30 and 5 < x['d'] < 30 and x['fin'] < .003 for x in r['sons']), r['sons'])
    verifie('voix du puits éteintes', r['muet'] == 0 and r['rien'] < 1e-6, r)
    verifie('voix du puits seules', .01 < r['seules'] < .4, r['seules'])
    verifie('vers en vieux norrois', r['table'] and len(r['vers']) == 36 and all(lettres(v) in lettres(NORROIS) for v in r['vers']), [v for v in r['vers'] if lettres(v) not in lettres(NORROIS)])
    for nom, scene in {'nuit d\'hiver': [-40, 0, False, True], 'nuit d\'été': [-20, .67, False, True], 'aube': [4, .45, False, False], 'midi d\'été': [60, .67, True, True]}.items():
        r = q.evaluate(ECOUTE, scene)
        print(f"  {nom} : de {r['bas']:.0f} à {r['fort']:.0f} dB, crête {r['haut']:.2f}", flush=True)
        verifie('on entend ' + nom, -58 < r['bas'] and -40 < r['fort'] < -8 and r['haut'] < 1, str(r))
    # le mois viking : les exemples de Svante Janson, l'année 2026-2027 d'un autre calendrier, et les jours de l'almanach d'Islande pour chaque mois, de 1800 à 2050
    r = q.evaluate('''() => { const f = j => { const m = moisNordique(j); return [m.i, m.jour, m.semaine, m.hiver].join() }, R = {};
      const faux = Object.entries({ '2009-11-24': '7,2,5,true', '2010-01-11': '8,20,12,true', '2026-10-24': '6,1,1,true', '2026-11-23': '7,1,5,true', '2026-12-25': '8,3,9,true', '2027-01-22': '9,1,13,true', '2027-02-21': '10,1,18,true', '2027-03-23': '11,1,22,true',
        '2027-04-22': '0,1,1,false', '2027-05-22': '1,1,5,false', '2027-06-21': '2,1,9,false', '2027-07-24': '12,4,14,false', '2027-07-25': '3,1,14,false', '2027-08-24': '4,1,18,false', '2027-09-23': '5,1,23,false' }).filter(([j, v]) => f(j) !== v).map(([j]) => j + ' ' + f(j));
      let trous = 0; for (let t = Date.UTC(1800, 0, 1); t < Date.UTC(2051, 0, 1); t += 864e5) { const j = new Date(t).toISOString().slice(5, 10), m = moisNordique(new Date(t).toISOString().slice(0, 10)); if (!(m.jour >= 1 && m.jour <= (m.i === 12 ? 11 : 30))) trous++; if (m.jour === 1) { const k = R[m.i] ||= [j, j]; if (j < k[0]) k[0] = j; if (j > k[1]) k[1] = j } }
      return { faux, trous, bornes: Object.values(R).map(k => k.join(' ')).join(', ') } }''')
    verifie('mois viking, calendrier', not r['faux'] and not r['trous'] and r['bornes'] == '04-19 04-25, 05-19 05-25, 06-18 06-24, 07-23 07-30, 08-22 08-29, 09-21 09-28, 10-21 10-28, 11-20 11-27, 12-20 12-27, 01-19 01-26, 02-18 02-25, 03-20 03-26, 07-18 07-24', str(r))
    q.click('#vikb')
    verifie('mois viking, fenêtre', 'Mörsugur' in q.inner_text('#viks') and q.locator('#vikr text[data-i]').count() == 12 and q.locator('#vikc a').count() == 5 and 'undefined' not in q.inner_text('#vik'), q.inner_text('#vik'))
    # un vrai appui au milieu du nom : sous WebKit, Playwright vise à côté des textes d'un SVG mis à l'échelle
    q.mouse.click(*q.evaluate('''() => { const e = document.querySelector('#vikr text[data-i="0"]'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] }'''))
    verifie('mois viking, un mois touché', 'Harpa' in q.inner_text('#viks') and q.evaluate("(() => { const s = document.querySelector('#vikr svg').getBoundingClientRect(); return [...document.querySelectorAll('#vikr text')].every(e => { const r = e.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1 }) })()") and q.evaluate("document.querySelector('#vik').scrollWidth <= document.querySelector('#vik').clientWidth"), q.inner_text('#viks'))
    # le calendrier à imprimer : les lunes de 2027 à deux minutes de la table de Fred Espenak (astropixels.com), l'éclipse du 2 août vue de Narbonne, treize pages, et toutes les années sans erreur
    r = q.evaluate('''() => { const T = 'N01-07T20:24 P01-22T12:17 N02-06T15:56 P02-20T23:24 N03-08T09:29 P03-22T10:44 N04-06T23:51 P04-20T22:27 N05-06T10:59 P05-20T10:59 N06-04T19:40 P06-19T00:44 N07-04T03:02 P07-18T15:45 N08-02T10:05 P08-17T07:29 N08-31T17:41 P09-15T23:04 N09-30T02:36 P10-15T13:47 N10-29T13:36 P11-14T03:26 N11-28T03:24 P12-13T16:09 N12-27T20:12'.split(' ');
      const l = [...phasesDe(2027).values()].sort((a, b) => a.date - b.date), vides = []; for (let y = 1800; y <= 2050; y += 10) { const n = phasesDe(y).size; if (n < 24 || n > 26) vides.push(y + ' ' + n) }
      return { lunes: l.length === 25 && l.every((p, i) => T[i][0] === (p.pleine ? 'P' : 'N') && Math.abs(p.date - Date.parse('2027-' + T[i].slice(1) + 'Z')) <= 12e4), vides, ecl: eclipsesDe(2027).map(e => [e.lune, e.jour, e.part, e.total].join()).join(' '), ecl2: eclipsesDe(2028).length, pages: feuillesCalendrier(2027).length,
        dessine: [1800, 2027, 2050].every(y => { const c = feuillesCalendrier(y)[7](); return c.width === 1654 && c.height === 2339 }) } }''')
    verifie('calendrier viking, calculs', r['lunes'] and not r['vides'] and r['ecl'] == 'false,2027-08-02,74,false' and r['ecl2'] == 3 and r['pages'] == 13 and r['dessine'], str(r))
    with q.expect_download(timeout=60000) as d:
        q.click('#vikp')
    f = open(d.value.path(), 'rb').read()
    verifie('calendrier viking, fichier', re.fullmatch(r'viking-calendar-20\d\d\.pdf', d.value.suggested_filename) and f.startswith(b'%PDF-1.4') and f.count(b'/MediaBox[0 0 595.28 841.89]') == 13 and 'ready' in q.inner_text('#vikf'), d.value.suggested_filename + ' ' + str(len(f)))
    q.click('#vik [data-close]')
    # la mélodie d'un ciel : la même à chaque fois, dans la gamme, ni muette ni trop forte ; le fichier se garde ; fermer arrête tout
    r = q.evaluate('''async () => { const o = (iso, la, lo, nom) => ({ d: new Date(iso), p: { la, lo, tz: 'Europe/Paris' }, nom, exact: true }), L = o('1988-07-14T20:30:00Z', 43.611, 3.877, 'Léa'), T = o('1986-02-03T21:00:00Z', 43.605, 1.444, 'Tom');
      const p = l => Sons.partition(l.map(cielSonore)), un = p([L]), b = await Sons.compose(un), w = Sons.wav(b), v = new DataView(await w.arrayBuffer()), x = b.getChannelData(0); let haut = 0; const db = [];
      for (let s = 0; s < un.fin; s++) { let e = 0; for (let i = s * 44100; i < (s + 1) * 44100; i++) { e += x[i] * x[i]; haut = Math.max(haut, Math.abs(x[i])) } db.push(10 * Math.log10(e / 44100 + 1e-12)) }
      const demi = f => 12 * Math.log2(f / 293.66), juste = f => Math.abs(demi(f) - Math.round(demi(f))) < .02;
      return { meme: JSON.stringify(un) === JSON.stringify(p([L])), autre: JSON.stringify(un.notes) !== JSON.stringify(p([T]).notes), duo: new Set(p([L, T]).notes.filter(n => n.astre !== undefined).map(n => Math.sign(n.pan) + '/' + n.ciel)).size, runes: un.notes.filter(n => n.rune !== undefined).length,
        justes: un.notes.every(n => juste(n.f) && n.t >= un.debut && n.t < un.duree), haut, bas: Math.min(...db.slice(3)), fort: Math.max(...db), duree: b.duration, taille: w.size === 44 + b.length * 4 && v.getUint32(0) === 0x52494646 && v.getUint32(24, true) === 44100 && w.type === 'audio/wav' } }''')
    print(f"  mélodie de Léa : {r['duree']:.0f} s, de {r['bas']:.0f} à {r['fort']:.0f} dB, crête {r['haut']:.2f}", flush=True)
    verifie("la mélodie d'un ciel", r['meme'] and r['autre'] and r['justes'] and r['taille'] and r['duo'] == 2 and r['runes'] == 3 and 25 < r['duree'] < 45 and -45 < r['bas'] and -24 < r['fort'] < -8 and r['haut'] < 1, str(r))
    q.evaluate("openAir([{ d: new Date('1988-07-14T20:30:00Z'), p: { la: 43.611, lo: 3.877, tz: 'Europe/Paris' }, nom: 'Léa', exact: false }])")
    verifie('fenêtre de la mélodie', q.inner_text('#air0') == 'The melody of Léa' and q.inner_text('#airg') == 'Stop' and q.evaluate("(a => a.scrollWidth <= a.clientWidth)(document.querySelector('#air'))"), q.inner_text('#air'))
    with q.expect_download(timeout=60000) as d:
        q.click('#airs')
    verifie('garder la mélodie', d.value.suggested_filename == 'melody-lea.wav' and '10' in q.inner_text('#airi'), d.value.suggested_filename + q.inner_text('#airi'))
    # la bande à perforer : quinze lignes, huit millimètres entre deux trous d'une même dent, jamais de trou à cheval sur une coupe, le nom des notes gardé, une rune par trou
    r = q.evaluate('''() => { const D = 'CDEFGAB', nom = f => ['C', 0, 'D', 0, 'E', 'F', 0, 'G', 0, 'A', 0, 'B'][((Math.round(69 + 12 * Math.log2(f / 440)) % 12) + 12) % 12]; let faux = 0, muettes = 0, trous = 0;
      for (let i = 0; i < 60; i++) { const p = { la: -50 + i * 1.9, lo: i * 5.7 - 170, tz: 'Europe/Paris' }, c = cielSonore({ d: new Date(Date.UTC(1870 + i * 3, i % 12, 1 + i % 28, i % 24)), p, nom: ['Léa', 'Zoé Ada', 'Éléonore', 'Tom'][i % 4], exact: true }), P = Sons.partition([c]), B = Sons.bande(P), noms = new Set(P.notes.map(n => nom(n.f)));
        for (const [k, t] of B.trous.entries()) if (!(t.dent >= 0 && t.dent < 15) || t.x < B.debut || t.x > B.long - 10 || t.x % 4 || !noms.has(D[t.dent % 7]) || B.trous.some((u, j) => j !== k && u.dent === t.dent && Math.abs(u.x - t.x) < 8)) faux++;
        if (B.trous.filter(t => t.rune !== undefined).length !== c.runes.filter(r => r !== ' ').length) faux++; muettes = Math.max(muettes, B.muettes); trous += B.trous.length }
      return { faux, muettes, trous } }''')
    verifie('bande à perforer, mesures', r['faux'] == 0 and r['muettes'] < 9 and r['trous'] > 2000, str(r))
    q.locator('#air details').nth(1).locator('summary').click()
    with q.expect_download(timeout=60000) as d:
        q.click('#airp')
    verifie('bande à perforer, fichier', d.value.suggested_filename == 'strip-lea.pdf' and open(d.value.path(), 'rb').read(8) == b'%PDF-1.4' and 'holes' in q.inner_text('#airb') and q.locator('#airq a').count() == 2 and q.evaluate("(a => a.scrollWidth <= a.clientWidth)(document.querySelector('#air'))"), d.value.suggested_filename + q.inner_text('#airb'))
    q.click('#air [data-close]')
    q.wait_for_function("document.querySelector('#airg').textContent === 'Listen'", timeout=5000)
    verifie('fermer arrête la mélodie', not q.is_visible('#air') and q.evaluate("document.querySelector('#airg').textContent") == 'Listen', q.evaluate("document.querySelector('#airg').textContent"))
    verifie('la mélodie ne garde rien', 'Léa' not in q.evaluate('JSON.stringify(localStorage)') and 'Léa' not in q.url, q.url)
    # les chemins : trois langues, des étapes et des repères connus du catalogue, une page lue pour chacun
    faux = q.evaluate('''async () => { const noms = new Set((await (await fetch('ciel.json')).json()).stars.map(s => s[6]));
      return RECITS.chemins.flatMap(c => [...c.noms.length === 3 && new Set(c.etapes.map(e => e[0])).size === c.etapes.length ? [] : [c.id], ...c.etapes.filter(([n, r, lu, ...t]) => !RECITS.astres[n] || ![n, ...r].every(x => noms.has(x)) || t.length !== 3 || !t.every(x => x.length > 30 && x.length < 220) || !lu.length || !lu.every(([a, h]) => a && /^https:\\/\\//.test(h))).map(e => e[0])]) }''')
    verifie('chemins complets', faux == [], str(faux))
    # un chemin à thème : un mot d'entrée, et pour chaque étape son titre et son propre récit, avec les pages lues
    faux = q.evaluate('''() => RECITS.chemins.filter(c => c.theme).flatMap(c => [...c.mot.length === 3 && c.lu.length ? [] : [c.id], ...c.etapes.map(e => e[0]).filter(n => { const [s, a, b, d, titres] = c.recits[n] || []; return !s?.length || !s.every(([x, h]) => x && /^https:\\/\\//.test(h)) || ![a, b, d].every(x => x?.length > 60 && x.length < 420) || titres?.length !== 3 || !titres.every(Boolean) }), ...Object.keys(c.recits).length === c.etapes.length ? [] : ['récits en trop']])''')
    verifie('ciel des Vikings complet', faux == [] and q.evaluate("RECITS.chemins.filter(c => c.theme).length") == 1, str(faux))
    # chaque récit appartient à un astre du puits, dans les trois langues, avec une page à lire ; chaque idée du jeu a sa source
    faux = q.evaluate('''async () => { const d = await (await fetch('ciel.json')).json(), noms = new Set([...d.stars.map(s => s[6]), 'Lune', 'Mercure', 'Vénus', 'Mars', 'Jupiter', 'Saturne']), page = ([n, h]) => n && /^https?:\\/\\//.test(h);
      return [...Object.entries(RECITS.astres).filter(([n, [s, ...t]]) => !noms.has(n) || t.length !== 3 || !t.every(x => x.length > 60 && x.length < 420) || !s.length || !s.every(page)).map(([n]) => n),
        ...RECITS.jeu.filter(([v, s, ...t]) => ![0, 1].includes(v) || t.length !== 3 || !t.every(x => x.length === 2 && x[0] && x[1]) || !(typeof s === 'string' ? TEXTES.fr.nous.sujets[s] : page(s))).map(q => q[2][0]), ...RECITS.essaims.length === TEXTES.fr.essaims.length && RECITS.essaims.every(e => e.length === 3) ? [] : ['essaims'],
        ...d.stars.find(s => s[7] === 'β Phe')[4] === 184.9 ? [] : ['β Phe']] }''')
    verifie('récits complets', faux == [], str(faux))
    # « Face au Soleil » : chaque étoile de la promenade a sa taille, plausible, et la page où elle a été lue
    tailles, etoiles, marche = q.evaluate("(async () => [RECITS.tailles, (await (await fetch('ciel.json')).json()).stars, [...new Set(RECITS.chemins.flatMap(c => c.etapes.map(e => e[0])))]])()")
    par = {s[6]: s for s in etoiles if s[6]}
    faux = [n for n in marche if n not in tailles or not tailles[n][1][1].startswith('https://') or not 1 / 2.6 < rayon(*par[n][2:5]) / tailles[n][0] < 2.6]
    verifie('taille des étoiles', faux == [] and len(marche) == len(tailles) - 1, str(faux))
    dit = q.evaluate("['fr', 'en', 'es'].map(l => { const B = TEXTES[l].balade; return ['Lune', 'Mercure', 'Vénus', 'Mars', 'Jupiter', 'Saturne'].every(n => B.tailles[n]) })")
    verifie('taille des planètes', dit == [True] * 3 and 'Mercury, Venus, Earth and Mars' in q.evaluate("tailleDe('Antarès')") and '2.7 times' in q.evaluate("tailleDe('Véga')"), q.evaluate("tailleDe('Antarès')"))
    noms = q.evaluate("['Marie','Jean','Louise','Gabriel','Mohamed','Lucía','Emily'].filter(n=>!Prenoms.cherche(n)[0].fr)")
    verifie('prénoms courants', noms == [], str(noms))
    c.close()
    # la vue de près : on s'approche de l'astre, il vient au milieu de l'eau, puis tout revient à sa place
    c, q = ouvre('?lang=fr#narbonne-2026-12-25-2230')
    zoom = "1 / (versCiel([1, .5])[0] - versCiel([0, .5])[0])"
    q.click('#baladeb')
    verifie('pas de loupe avant de partir', not q.is_visible('#loupeb') and q.locator('#bautres .plain').first.inner_text() == 'Le ciel des Vikings', q.inner_text('#bautres'))
    q.locator('#bautres .plain').first.click()
    verifie("l'entrée du ciel des Vikings", 'aucune carte du ciel' in q.inner_text('#bcorps') and q.locator('#bsources a').count() == 2, q.inner_text('#balade'))
    q.locator('#bacts .go').click()
    # le puits s'adapte à l'écran : au-dessus du texte s'il est haut, à côté et sur toute la hauteur s'il est large ; jamais plus petit que sur l'accueil
    taille = q.viewport_size
    for w, h in ((1920, 950), (1366, 650), (852, 393), (820, 1180), (393, 852)):
        q.set_viewport_size({'width': w, 'height': h})
        q.evaluate("document.querySelector('#balade').scrollIntoView()")
        q.wait_for_timeout(250)
        s, b, e = q.evaluate("['#stage', '#balade'].map(i => { const r = document.querySelector(i).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom] }).concat(document.documentElement.scrollWidth - innerWidth)")
        cote, accueil = min(s[2] - s[0], s[3] - s[1]), min(w, .72 * h, 720)
        verifie(f'le puits de la promenade sur un écran de {w} sur {h}', e <= 0 and abs(s[1]) < 12 and (s[2] <= b[0] and cote >= min(h, w * .56) - 1 and cote > accueil if w > h else s[3] <= b[1] and cote >= min(w, .46 * h) - 1), f'{s} {b} {e}')
    q.set_viewport_size(taille)
    verifie("d'abord à sa place", q.is_visible('#loupeb') and q.evaluate(zoom) == 1 and "char de l'homme" in q.inner_text('#bou em') and 'Torekarl' in q.inner_text('#brecit'), q.inner_text('#bcorps'))
    q.wait_for_function(f'{zoom} > 8', timeout=20000)
    verifie("on s'approche tout seul", q.evaluate("document.querySelector('#loupeb').title === TEXTES.fr.balade.loin"))
    # face au Soleil : les deux globes à la même échelle, puis l'étoile reprend toute la place
    verifie('pas encore de Soleil', q.is_visible('#soleilb') and not q.is_visible('#csol') and 'Soleil' in q.inner_text('#btaille'), q.inner_text('#btaille'))
    q.click('#soleilb')
    q.wait_for_selector('#csol', state='visible', timeout=20000)
    verifie('face au Soleil', q.get_attribute('#soleilb', 'aria-pressed') == 'true' and q.inner_text('#csol') == 'Soleil')
    q.click('#soleilb')
    q.wait_for_selector('#csol', state='hidden', timeout=20000)
    verifie("l'étoile seule", q.get_attribute('#soleilb', 'aria-pressed') == 'false' and q.evaluate(zoom) > 8)
    q.locator('#bacts .go').click()
    q.wait_for_function(f'{zoom} === 1', timeout=20000)
    q.evaluate('__lent()')
    q.click('#loupeb')
    q.wait_for_timeout(1000)
    verifie("l'eau bouge encore après un retour à l'écran sur un appareil lent", q.evaluate(zoom) > 1, q.evaluate(zoom))
    q.wait_for_function(f'{zoom} > 8', timeout=20000)
    q.click('#water', position={'x': 180, 'y': 170})
    q.wait_for_function(f'{zoom} === 1', timeout=20000)
    verifie("toucher l'eau fait reculer sans quitter la promenade", q.is_visible('#balade') and q.inner_text('#btitre').endswith('sur 12'), q.inner_text('#btitre'))
    q.click('#loupeb')
    q.locator('#langs button').first.click()
    verifie('la loupe traduite', q.evaluate("document.querySelector('#loupeb').title === TEXTES.en.balade.loin") and 'wagon' in q.inner_text('#bou em, #brecit') or 'guid' in q.inner_text('#bou em'), q.inner_text('#bcorps'))
    q.click('#bquit')
    q.wait_for_function(f'{zoom} === 1', timeout=20000)
    verifie('quitter remet le ciel en place', not q.is_visible('#loupeb') and not q.is_visible('#balade'))
    c.close()
    # chaque photo de la Lune et des planètes se charge, et son nom de fichier est celui que garde l'appareil hors ligne
    c, q = ouvre('?lang=es#narbonne-2026-12-25-2230', reduced_motion='reduce')
    verifie('halo immobile si moins d\'animations', q.evaluate("document.getAnimations().filter(a => ['aurore', 'houle'].includes(a.animationName)).length") == 0 and not q.is_visible('.houle') and q.evaluate("+getComputedStyle(document.querySelector('.phare'), '::before').opacity") == .6)
    faux = q.evaluate("(async () => { const sw = await (await fetch('sw.js')).text(), l = []; for (const n of ['Lune', 'Vénus', 'Mercure', 'Mars', 'Jupiter', 'Saturne']) { const i = photo(n); try { await i.decode() } catch { l.push(n) } if (i.naturalWidth < 400 || !sw.includes(\"'\" + i.src.match(/astres.(\\w+)/)[1] + \"'\")) l.push(n) } return l })()")
    verifie('photos de la NASA', faux == [], str(faux))
    q.click('#baladeb')
    q.evaluate("while (!/^(Luna)$/.test(document.querySelector('#bou b')?.textContent)) document.querySelector('#bacts .go').click()")
    q.click('#loupeb')
    q.wait_for_function(f'{zoom} > 5', timeout=20000)
    verifie('la Lune de près', not q.is_visible('#soleilb') and 'Tierra' in q.inner_text('#btaille') and 'images.nasa.gov' in q.locator('#bsources').inner_html(), q.locator('#bsources').inner_html())
    c.close()
    # les bonnes dates, à une horloge choisie : en soirée, après minuit, au Nouvel An, un soir de pleine lune
    c, q = ouvre('?lang=fr#narbonne-2026-12-24-2300')
    q.evaluate("window.__a = t => { const D = window.__D ||= Date, o = +new D(t) - D.now(); window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + o) } static now() { return D.now() + o } }; document.querySelector('#now').disabled = false; document.querySelector('#now').click() }")
    champ = lambda: q.evaluate("document.querySelector('#d').value")
    lisible = lambda s: q.inner_text(s).replace('\u00a0', ' ')
    for heure, titre, nuit, jour, ici in (('2026-12-25T18:30+01:00', 'Ce soir', 'Du vendredi 25 au samedi 26 décembre', '2026-12-25', 'vendredi 25 décembre, 20 h'), ('2026-12-26T02:00+01:00', 'Cette nuit', 'Du vendredi 25 au samedi 26 décembre', '2026-12-26', 'samedi 26 décembre, 02 h 00'), ('2026-12-31T18:00+01:00', 'Ce soir', 'Du jeudi 31 décembre au vendredi 1er janvier', '2027-01-01', '1er janvier 2027, 03 h')):
        q.evaluate('t => __a(t)', heure)
        verifie('champ de la date, au présent', champ() == heure[:10], heure + ' ' + champ())
        q.click('#eveb')
        lune = q.locator('#evr .row', has_text='La Lune').first
        verifie('la nuit et ses dates', q.inner_text('#ev0') == titre + ' dans le puits' and q.inner_text('#evd') == nuit, q.inner_text('#eve')[:200])
        verifie('un coucher de Lune avant la nuit ne compte pas', heure[:10] != '2026-12-31' or 'se couche' not in lune.inner_text(), lune.inner_text())
        lune.click()
        verifie('la Lune du soir', champ() == jour and ici in lisible('#when') and 'La Lune' in q.inner_text('#say'), lisible('#when') + ' | ' + champ())
        q.evaluate("document.querySelector('#now').click()")
        q.click('#moons')
        verifie('la prochaine pleine lune, même au bout de l\'année', q.locator('#mrows .next').count() == 1 and '22 janvier' in q.inner_text('#mrows .next'), q.inner_text('#mspan'))
        q.keyboard.press('Escape')
    q.locator('summary[data-t=ailleurs]').click()
    q.fill('#d', '2027-03-20')
    q.locator('#d').dispatch_event('change')
    verifie('choisir une date', champ() == '2027-03-20' and '20 mars 2027, 18 h 00' in lisible('#when'), lisible('#when'))
    for heure, dit in (('2027-01-22T18:30+01:00', 'cette nuit'), ('2027-01-23T03:00+01:00', 'cette nuit'), ('2027-01-23T10:00+01:00', 'février')):
        q.evaluate('t => __a(t)', heure)
        verifie('annonce de la pleine lune', dit in q.inner_text('#nextmoon'), heure + ' ' + q.inner_text('#nextmoon'))
    c.close()
    # le bas de page : la pierre et les noms restent en vue, le reste est replié ; chaque rune du serpent a son tracé
    for l, theme in (('fr', '2300'), ('en', '2300'), ('es', '2300')):
        c, q = ouvre(f'?lang={l}#narbonne-2026-12-24-{theme}')
        q.locator('#stele').scroll_into_view_if_needed()
        verifie('la pierre et les noms', q.is_visible('#stele p') and 'Odin' in q.inner_text('#stele p').replace('í', 'i') and 'Torvast' in q.inner_text('.tale small') and 'Claude' in q.inner_text('.tale small') and q.locator('.tale small').count() == 1, l)
        verifie('numéro de version', q.is_visible('#numero') and re.fullmatch({'fr': r'Version bêta', 'en': r'Beta version', 'es': r'Versión beta'}[l] + r' \d+\.\d+\.\d+', q.inner_text('#numero')) and q.evaluate("decodeURIComponent(lettre('idee')).includes(document.querySelector('#numero').textContent)"), l)
        verifie('le cœur de soutien', q.is_visible('#soutien') and q.get_attribute('#soutien', 'href') == 'https://github.com/sponsors/Torvast' and q.get_attribute('#soutien', 'target') == '_blank' and q.inner_text('#soutien').strip() == {'fr': 'Soutenir le puits', 'en': 'Support the well', 'es': 'Apoyar el pozo'}[l], l + ' ' + q.inner_text('#soutien'))
        verifie('le reste replié', q.locator('.tale details').count() == 6 and q.locator('.tale details[open]').count() == 0 and not q.is_visible('[data-t=notes]'), l)
        q.wait_for_function("document.querySelector('#stele canvas').height !== 150")  # la pierre se dessine à son approche
        verifie('la pierre est gravée', q.evaluate("(() => { const c = document.querySelector('#stele canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let rouge = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 110 && d[i] - d[i + 1] > 60) rouge++; return rouge })()") > 800, l)
        clair = "(() => { const c = document.querySelector('#stele canvas'), d = c.getContext('2d').getImageData(c.width * .3 | 0, c.height * .6 | 0, c.width * .4 | 0, 20).data; let t = 0; for (let i = 0; i < d.length; i += 4) t += d[i]; return t / d.length * 4 })()"
        avant, halo = q.evaluate(clair), q.evaluate("+document.documentElement.style.getPropertyValue('--nuit')")
        q.evaluate("autre => { goTo(new Date(autre)); moved() }", '2026-07-01T00:00Z' if halo < .5 else '2026-07-01T11:00Z')
        q.wait_for_timeout(700)
        verifie('la pierre suit le jour et la nuit', (halo < .5) != (q.evaluate("+document.documentElement.style.getPropertyValue('--nuit')") < .5) and abs(q.evaluate(clair) - avant) > 5, f'{l} {avant} {q.evaluate(clair)}')
        # graver un prénom : quatre couleurs, une image à enregistrer, chaque rune expliquée, rien de gardé
        q.click('#gravb')
        cache = q.evaluate("(() => { const g = document.querySelector('#gquand'), h = g.hidden; g.hidden = false; return h })()")
        coupes = q.evaluate(COUPES, '#graver')
        verifie('pierre, date entière', not coupes, f'{l} {coupes}')
        q.evaluate("h => { document.querySelector('#gquand').hidden = h }", cache)
        verifie('pierre sans prénom', q.is_visible('#gdit') and not q.is_visible('#gimg') and q.is_disabled('#gsave') and not q.is_visible('#gsigne'), l)
        q.fill('#gnom', 'Michaël')
        q.wait_for_function("!document.querySelector('#gsave').disabled")
        verifie('runes du prénom', q.locator('#grunes li').count() == 5 and 'maðr' in q.inner_text('#grunes') and q.locator('#gsrc a').count() == 5 and 'undefined' not in q.inner_text('#graver'), q.inner_text('#grunes'))
        images = set()
        for i in range(4):
            q.locator('#gcoul button').nth(i).click()
            q.wait_for_function("!document.querySelector('#gsave').disabled")
            images.add(q.get_attribute('#gimg', 'src'))
            verifie('couleur choisie', q.locator('#gcoul button').nth(i).get_attribute('aria-pressed') == 'true' and q.locator('#gcoul [aria-pressed=true]').count() == 1 and len(q.inner_text('#gdit')) > 30, f'{l} {i}')
        q.wait_for_function("document.querySelector('#gimg').naturalWidth === 1080")
        with q.expect_download() as f:
            q.click('#gsave')
        d = pathlib.Path(f.value.path()).read_bytes()
        verifie('pierre enregistrée', len(images) == 4 and d.startswith(b'\x89PNG') and len(d) > 200000 and f.value.suggested_filename.endswith('-michael.png'), f'{len(d)} {f.value.suggested_filename}')
        # deux prénoms sur la même pierre : la formule à deux graveurs, sans signe, avec son explication
        verifie('un seul prénom', not q.is_visible('#gdeux'), l)
        q.fill('#gnom2', 'Inès')
        q.wait_for_function("document.querySelector('#gimg').alt.includes('Inès') && !document.querySelector('#gsave').disabled")
        lien = {'fr': 'Michaël et Inès', 'en': 'Michaël and Inès', 'es': 'Michaël e Inès'}[l]
        verifie('deux prénoms', lien in q.get_attribute('#gimg', 'alt') and q.is_visible('#gdeux') and 'iuku' in q.inner_text('#gdeux') and not q.is_visible('#gsigne') and q.locator('#grunes li').count() == 7, q.get_attribute('#gimg', 'alt') + ' ' + q.inner_text('#grunes'))
        with q.expect_download() as f:
            q.click('#gsave')
        verifie('pierre à deux', pathlib.Path(f.value.path()).stat().st_size > 200000 and all(m in f.value.suggested_filename for m in ('-michael-', '-ines.png')), f.value.suggested_filename)
        # le vrai ciel : une date, une heure ; une naissance récente ne s'écrit pas toute seule ; en plein jour, on le dit
        verifie('vrai ciel au départ', q.is_visible('#gquand') and q.locator('#gciel [aria-pressed=true]').count() == 1 and q.input_value('#gjour') == '2026-07-01' and not q.is_checked('#gecrit'), q.input_value('#gjour'))
        avant = q.get_attribute('#gimg', 'src')
        q.fill('#gheure', '13:00')
        q.fill('#gjour', '2015-06-21')
        q.dispatch_event('#gjour', 'change')
        q.wait_for_function("s => document.querySelector('#gimg').src !== s && !document.querySelector('#gsave').disabled", arg=avant)
        verifie('ciel de plein jour et prudence', not q.is_checked('#gecrit') and len(q.inner_text('#gou')) > 200 and 'undefined' not in q.inner_text('#gou'), q.inner_text('#gou'))
        # la direction choisie montre la Lune de Noël 2026, presque pleine près de Pollux ; et la projection garde l'est à gauche quand on regarde le sud
        verifie('projection du ciel', q.evaluate("(() => { const v = regard(180), a = v({alt: 30, az: 120}), b = v({alt: 30, az: 240}), z = v({alt: 60, az: 180}), h = v({alt: 0, az: 180}); return a[0] < 540 && b[0] > 540 && Math.abs(a[0] + b[0] - 1080) < 1e-6 && z[1] < a[1] && h[1] > 1000 && h[1] < 1062 })()"), l)
        q.locator('#gciel button').nth(1).click()
        verifie('ciel imaginé', not q.is_visible('#gquand'), l)
        # la pierre en volume : deux tailles, un socle, un fichier STL
        q.click('#g3d')
        q.wait_for_function("!document.querySelector('#stg').disabled", timeout=30000)
        verifie('pierre en 3D', q.inner_text('#sti').startswith('96 ×') and q.locator('#stt button').count() == 3 and 'undefined' not in q.inner_text('#stl') and q.evaluate("document.querySelector('#stl').scrollWidth <= document.querySelector('#stl').clientWidth"), q.inner_text('#sti'))
        with q.expect_download() as f:
            q.click('#stg')
        octets = pathlib.Path(f.value.path()).read_bytes()
        verifie('STL de la pierre', f.value.suggested_filename.endswith('.stl') and len(octets) == 84 + 50 * struct.unpack('<I', octets[80:84])[0] > 200000, f'{f.value.suggested_filename} {len(octets)}')
        q.locator('#stt button').nth(2).click()
        q.wait_for_function("!document.querySelector('#stg').disabled && !document.querySelector('#sti').textContent.startsWith('96')")
        verifie('socle', q.inner_text('#sti').replace(',', '.').startswith('118.7 ×'), q.inner_text('#sti'))
        if l == 'fr':  # des dizaines de pierres : pierre() refuse d'elle-même une pièce ouverte
            rates = q.evaluate('''() => { const rates = [], N = ['Io', 'Léa', 'Tom', 'Michaël', 'Marguerite', 'Maximilien', 'Zoé', 'Marie-Antoinette', 'Jean-Baptiste', 'Hugo', 'Fatoumata', 'Björk'];
              N.forEach((n, i) => { for (const noms of [[n], [n, N[(i + 5) % N.length]]]) for (const large of [96, 140]) for (const motif of i % 2 ? ['oeil', 'soleil'] : ['lune', 'etoile']) {
                try { const P = Relief.pierre({ ...tracer(400, 440, { ...gravure(noms), motif, taille: noms.length > 1 ? 1.3 : 1.6, corps: 48 }), large });
                  let v = 0; for (const [a, b, c] of P.tri) v += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
                  if (!Relief.ferme(P.tri) || v < large * large * 5 || P.trait < 1.09) rates.push([noms.join('+'), large, motif, Math.round(v)].join(' ')) } catch (e) { rates.push([noms.join('+'), large, motif, e.message].join(' ')) } } }); return rates }''')
            verifie('pierres fermées', not rates, str(rates[:5]))
        q.click('#stl [data-close]')
        q.fill('#gnom2', '')
        q.wait_for_function("document.querySelector('#gdeux').hidden")
        verifie('lettres prêtes sans rien de saisi', q.evaluate("['prenom', 'lieu', 'idee'].every(k => !/micha|in[eè]s/i.test(decodeURIComponent(lettre(k))))"), l)
        q.fill('#gnom', '李')
        q.wait_for_function("document.querySelector('#gimg').hidden")
        verifie('nom sans rune', q.is_disabled('#gsave') and not q.is_visible('#gtout') and len(q.inner_text('#gdit')) > 30, q.inner_text('#gdit'))
        verifie('prénoms composés', q.evaluate("[motsDe('Jean-Baptiste').length, motsDe('  Anne  Marie ').length, motsDe(\"D'Artagnan\").length, motsDe('12 !').length].join()") == '2,2,1,0' and q.evaluate("['rouge', 'bleu', 'ocre', 'blanc'].every(k => imagePierre(['Anne-Marguerite Bartholoméa Zoé'], k, 3).width === 1080 && imagePierre(['Anne-Marguerite Bartholoméa Zoé', 'Jean-Christophe Maximilien'], k, null).width === 1080)"), l)
        verifie('prénom oublié', q.evaluate("!Object.values(localStorage).join().toLowerCase().includes('micha') && !location.href.toLowerCase().includes('micha')") and q.evaluate("document.querySelector('#graver').scrollWidth <= document.querySelector('#graver').clientWidth"), l)
        q.click('#graver [data-close]')
        for i in range(6):
            q.locator('.tale summary').nth(i).click()
        verifie('replis lisibles', q.evaluate("[...document.querySelectorAll('.tale details')].every(d => d.innerText.length > 80 && !/undefined/.test(d.innerText)) && document.documentElement.scrollWidth <= innerWidth"), l)
        c.close()
    # la promenade de jour, au sud, puis sous le soleil de minuit
    c, q = ouvre('?lang=fr#narbonne-2026-12-24-2300')
    q.evaluate("goTo(new Date('2026-12-25T11:00Z')); moved()")
    q.click('#baladeb')
    verifie('promenade en plein jour', 'encore jour' in q.inner_text('#bcorps') and '18' in q.inner_text('#when'), q.inner_text('#bcorps'))
    q.locator('#bacts .go').click()
    q.locator('#langs button').first.click()
    verifie('promenade traduite', q.is_visible('#balade') and q.inner_text('#btitre').startswith('The Great Square') and 'above the horizon' in q.inner_text('#bcorps'), q.inner_text('#balade'))
    q.evaluate("while (/\\d/.test(document.querySelector('#btitre').textContent)) document.querySelector('#bacts .go').click()")
    q.locator('#langs button', has_text='Español').click()
    verifie('fin de la promenade traduite', q.evaluate("document.querySelector('#bcorps b').textContent === TEXTES.es.balade.fin"), q.inner_text('#balade'))
    c.close()
    c, q = ouvre('?lang=fr#noumea-2026-05-10-2000')
    q.click('#baladeb')
    verifie('promenade au sud', q.inner_text('#bcorps b') == 'Les étoiles du Sud', q.inner_text('#bcorps'))
    c.close()
    c, q = ouvre('?lang=fr#narbonne-2026-06-21-2330')
    q.evaluate("(p => { p.value = 'tromso'; p.dispatchEvent(new Event('change')) })(document.querySelector('#place'))")
    q.click('#baladeb')
    verifie('promenade sans nuit', not q.is_visible('#balade') and 'Pas de vraie nuit' in q.inner_text('#say'), q.inner_text('#say'))
    c.close()
    c, q = ouvre('#sevilla-2027-07-20-2330', largeur=1280, hauteur=800, reduced_motion='reduce')
    verifie('ordinateur', q.is_visible('#snd'))
    c.close()
    # la politique de sécurité : un script glissé dans la page ne s'exécute pas, et rien ne part ailleurs
    c, q = ouvre('?lang=fr&pirate#narbonne-2026-12-24-2300')
    q.evaluate('''() => { const s = document.createElement('script'); s.textContent = 'window.__pirate = 1'; document.body.append(s);
        const d = document.createElement('div'); d.innerHTML = '<img src="data:," onerror="window.__pirate = 2">'; document.body.append(d) }''')
    q.wait_for_timeout(500)
    verifie('script étranger refusé', q.evaluate('window.__pirate === undefined && window.__refus.length > 1'), q.evaluate('window.__refus'))
    verifie('envoi ailleurs refusé', q.evaluate("fetch('https://example.org/').then(() => 'parti', () => 'refusé')") == 'refusé' and any('connect-src' in r for r in q.evaluate('window.__refus || []')))
    c.close()
    # la page telle qu'elle est en ligne, sans la dérogation des essais
    c = nav.new_context(service_workers='block')
    q = c.new_page()
    messages = []
    q.on('console', lambda m: messages.append(m.text) if m.type == 'error' else None)
    q.on('pageerror', lambda e: messages.append(str(e)))
    demandes = []
    q.on('request', lambda r: demandes.append(r.url))
    q.goto(ADRESSE + '?tel-quel&lang=en#narbonne-2026-12-24-2300')
    q.locator('#near > *').nth(4).wait_for(state='attached', timeout=60000)
    verifie('page telle quelle', q.title() == "Mímir's well" and not messages, messages)
    # l'icône de l'onglet à part : c'est le navigateur qui la demande, parfois deux fois, pas la page
    # ce qu'entend un lecteur d'écran : les astres dans l'eau, et l'heure, pas un nombre de minutes, sur le curseur
    lus = q.evaluate("[document.querySelector('#water').getAttribute('aria-label'), document.querySelector('#near').firstChild.textContent, document.querySelector('#t').getAttribute('aria-valuetext'), document.querySelector('#when').textContent]")
    verifie("l'eau et le curseur se lisent à voix haute", lus[1] in lus[0] and lus[2] == lus[3], lus)
    doubles = sorted({u for u in demandes if demandes.count(u) > 1 and not u.endswith('/icone.svg')})
    verifie('chaque fichier chargé une seule fois', len(demandes) > 10 and not doubles, doubles)
    c.close()
    # le son tel qu'il sort : rien avant un geste, puis chaque bouton coupe et rend vraiment sa piste
    c = nav.new_context(viewport={'width': 360, 'height': 780}, service_workers='block')
    c.add_init_script(OREILLE)
    q, mp3 = c.new_page(), []
    q.on('request', lambda r: mp3.append(r.url) if '.mp3' in r.url else None)
    q.goto(ADRESSE + '?lang=fr')
    q.wait_for_timeout(2500)
    muet = q.evaluate("!__moteurs().includes('running')")
    verifie('rien ne sonne avant un geste', muet or MOTEUR != 'chromium', q.evaluate('__moteurs()'))
    verifie('avant le son, ni réglages ni voix téléchargées', not muet or not mp3 and not any(q.is_visible(b) for b in ('#nat', '#mus', '#run', '#voi')), mp3)
    q.click('#water')

    def entend(quoi, oui=True):
        try:
            q.wait_for_function('oui => oui ? __niveau() > -65 : __niveau() < -95', arg=oui, timeout=25000, polling=200)
            verifie(quoi, True)
        except Exception:
            verifie(quoi, False, f"{q.evaluate('__niveau()'):.0f} dB, {q.evaluate('__moteurs()')}")
    if q.evaluate("__moteurs().includes('running')") or os.environ.get('CI'):
        entend('le premier geste réveille le puits')
        for b in ('#mus', '#nat', '#voi'):
            q.click(b)
        entend('tout éteint : silence complet', False)
        for b in ('#mus', '#run', '#nat', '#voi'):
            q.click(b)
            entend(f'{b} seul se fait entendre')
            q.click(b)
            entend(f'{b} coupé se tait', False)
        for b in ('#mus', '#nat', '#voi') + ('#snd',) * 10:
            q.click(b)
        entend('après dix appuis, le puits joue encore')
        verifie('un seul moteur de son', len(q.evaluate('__moteurs()')) == 1, q.evaluate('__moteurs()'))
        verifie('chaque fichier de voix demandé une fois', len(mp3) == len(set(mp3)) == 2, mp3)
        q.click('#snd')
        verifie('« Couper le son » endort le moteur', attends(q, "__moteurs().join() === 'suspended'"), q.evaluate('__moteurs()'))
    c.close()
    # hors ligne, à côté du voisin : les deux sites partagent la même origine, comme en ligne.
    # Un profil sur le disque, comme chez un visiteur : en navigation éphémère, WebKit vide les copies dès qu'on change de page
    profil = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
    c = getattr(p, MOTEUR).launch_persistent_context(profil.name, **options)
    q = c.new_page()
    base = ADRESSE.replace('127.0.0.1', 'localhost')
    puits, voisin = base + 'puits-de-mimir/', base + 'ciel-de-narbonne/'
    q.goto(voisin)
    q.evaluate("Promise.all(['ciel-1', 'puits-ancien'].map(k => caches.open(k))).then(l => l[1].put('/puits-de-mimir/communes.txt', new Response('liste gardée')))")
    q.goto(puits)
    q.evaluate('navigator.serviceWorker.ready.then(() => 0)')
    q.wait_for_function('navigator.serviceWorker.controller', timeout=30000)
    attends(q, "caches.keys().then(l => !l.includes('puits-ancien'))")
    noms = q.evaluate('caches.keys()')
    verifie('anciennes copies jetées, celles du voisin gardées', 'ciel-1' in noms and sum(n.startswith('puits-') for n in noms) == 1, noms)
    sienne = "(await caches.open((await caches.keys()).find(k => k.startsWith('puits-'))))"
    verifie('la liste des communes déjà chargée passe à la copie suivante', q.evaluate(f"(async () => (await {sienne}.match('communes.txt'))?.text())()") == 'liste gardée')
    # pendant une mise en ligne, le serveur peut donner un fichier d'une autre version : on le sert, on ne le garde pas
    tri = q.evaluate('''async () => { const c = %s, vrai = [...document.scripts].find(s => s.src.includes('astro.js')).src, faux = vrai.replace(/v=.*/, 'v=0badc0de'); await c.delete(vrai);
      const servis = [(await fetch(vrai)).ok, (await fetch(faux)).ok]; for (let i = 0; i < 50 && !await c.match(vrai); i++) await new Promise(f => setTimeout(f, 100)); await new Promise(f => setTimeout(f, 500));
      return [...servis, !!await c.match(vrai), !!await c.match(faux)] }''' % sienne)
    verifie('un fichier d’une autre version est servi, jamais gardé', tri == [True, True, True, False], tri)
    for u in (puits + 'partage.jpg', voisin, puits + '?lang=en'):
        q.goto(u)
        q.wait_for_timeout(500)
    gardes = q.evaluate("caches.keys().then(async l => (await (await caches.open(l.find(k => k.startsWith('puits-')))).keys()).map(r => r.url))")
    verifie('rien du voisin dans la copie du puits', len(gardes) > 20 and all(u.startswith(puits) for u in gardes), [u for u in gardes if not u.startswith(puits)])
    Muet.coupe = True
    q.goto(puits + '?lang=en#narbonne-2026-12-24-2300')
    q.wait_for_function("document.querySelector('#near').children.length > 3", timeout=60000)
    verifie('page et étoiles sans réseau', q.title() == "Mímir's well", q.title())
    muets = q.evaluate("(async () => { const muets = []; for (const l of (await loadHistoire('aveline'), HISTOIRES.livres)) if (!await loadHistoire(l.split(' ')[0]).catch(() => 0)) muets.push(l); return muets })()")
    verifie('les livres d’histoires sans réseau', muets == [], muets)
    # la page traîne : l'ancienne s'affiche, et ses scripts ne sont pas ceux de la nouvelle
    Muet.coupe, Muet.neuve, Muet.lent = False, True, 5
    q.goto(puits + '?lang=en&essai=lent')
    adresse = q.evaluate("[...document.scripts].find(s => s.src.includes('prenoms.js')).src")
    texte = q.evaluate('u => fetch(u).then(r => r.text())', adresse)
    verifie('réseau lent : jamais un script d’une autre version', ('suivante' in adresse) == ('version suivante' in texte), adresse)
    Muet.lent = 0
    # une nouvelle version, et le réseau tombe aussitôt, ou un peu plus tard : l'ancienne copie reste entière
    pannes = []
    q.on('pageerror', lambda e: pannes.append(str(e)[:120]))
    for n in (1, 4, 20):
        Muet.coupe, Muet.neuve, Muet.reste = False, True, n
        q.goto(puits + f'?lang=fr&essai={n}', wait_until='commit')
        q.wait_for_timeout(2500)
        Muet.coupe, Muet.reste = True, None
        pannes.clear()
        q.goto(puits + f'?lang=en&essai={n}#narbonne-2026-12-24-2300')
        try:
            q.wait_for_function("document.querySelector('#near').children.length > 3 && !!window.Prenoms", timeout=15000)
            vue = True
        except Exception:
            vue = False
        verifie('mise à jour coupée en route : la page marche encore sans réseau', vue and not pannes, f'après {n} demande(s) {pannes}')
    # une vraie mise à jour : seul ce qui a changé est demandé, et la nouvelle copie est entière
    Muet.coupe, Muet.neuve, Muet.renomme = False, False, True
    Muet.vus = []
    q.goto(puits)
    # le navigateur relit sw.js quand il veut, dans Chromium parfois bien plus tard : l'essai le lui demande. La page, elle, est toujours à jour
    attends(q, "navigator.serviceWorker.getRegistration().then(r => r.update()).catch(() => 0).then(() => caches.keys()).then(l => l.filter(k => k.startsWith('puits-')).join() === 'puits-suivante')")
    # les voix du puits ne font pas partie de l'installation : la page les demande quand le son s'éveille, parfois pour la première fois ici
    noms, lus = q.evaluate('caches.keys()'), [u for u in Muet.vus if '?v=' in u and not u.startswith('/voix/')]
    verifie('mise à jour : les fichiers inchangés ne sont pas retéléchargés', 'puits-suivante' in noms and '/' in Muet.vus and not lus, [noms, Muet.vus])
    Muet.coupe, Muet.renomme = True, False
    q.goto(puits + '?lang=en#narbonne-2026-12-24-2300')
    q.wait_for_function("document.querySelector('#near').children.length > 3", timeout=30000)
    manque = q.evaluate("(async () => { const c = await caches.open('puits-suivante'); return [(await c.keys()).length, (await (await c.match('communes.txt'))?.text())?.length > 5] })()")
    verifie('après la mise à jour, tout est encore là sans réseau', manque[0] >= 27 and manque[1], manque)
    c.close()
    # première visite : les voix et une liste arrivent avant le service hors ligne, qui ne les a pas vues passer ; elles sont gardées quand même
    Muet.coupe, Muet.renomme, Muet.neuve, Muet.tardif = False, False, False, 4
    profil = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
    c = getattr(p, MOTEUR).launch_persistent_context(profil.name, **options)
    q = c.new_page()
    q.goto(puits)
    tot = q.evaluate("(async () => { const tot = !navigator.serviceWorker.controller; for (const f of [...Sons.fichiers, 'communes.txt']) await (await fetch(f)).arrayBuffer(); return tot && !navigator.serviceWorker.controller })()")
    verifie('les voix sont arrivées avant le service hors ligne', tot)
    gardees = attends(q, "(async () => { const k = (await caches.keys()).find(k => k.startsWith('puits-')); if (!k) return false; const c = await caches.open(k); return (await Promise.all([...Sons.fichiers, 'communes.txt'].map(f => c.match(f)))).every(Boolean) })()")
    verifie('première visite : voix et liste gardées pour le hors-ligne', gardees)
    Muet.tardif = 0
    c.close()
    # les copies ne s'ouvrent plus, le réseau marche : la page doit venir quand même
    Muet.coupe, Muet.plein = False, True
    c = nav.new_context()
    q = c.new_page()
    q.goto(puits)
    q.wait_for_function('navigator.serviceWorker.controller', timeout=30000)
    q.evaluate("new Promise(ok => { const t = new MessageChannel(); t.port1.onmessage = ok; navigator.serviceWorker.controller.postMessage(1, [t.port2]) }).then(() => 0)")
    try:
        q.goto(puits + '?lang=es#narbonne-2026-12-24-2300')
        q.wait_for_function("document.querySelector('#near').children.length > 3", timeout=20000)
        vue = q.title()
    except Exception as e:
        vue = str(e)[:150]
    verifie('copies illisibles : la page vient du réseau', 'Mímir' in vue and 'rror' not in vue, vue)
    Muet.plein = False
    c.close()
    nav.close()
print(bons, 'vérifications réussies,', len(defauts), 'défaut(s)')
sys.exit(bool(defauts))
