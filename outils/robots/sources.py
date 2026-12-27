"""Robot des sources : une seule tâche, ouvrir l'adresse de chaque source citée par le puits et dire lesquelles ont disparu.
Il ne corrige rien, et une page qui s'ouvre ne prouve pas que le texte dit vrai : cela, c'est le travail de la relecture.
Un site qui refuse les robots, ou qui tarde, n'est pas compté comme disparu : seulement les pages absentes (404, 410) et
les sites introuvables, quatre fois de suite en huit minutes. Même alors, ouvrir la page à la main avant de remplacer la
source : le 27/12/2026, un livre bien présent sur archive.org répondait « absent » par moments.
Le journal garde l'état de chaque adresse : ce que le site a répondu, où il mène, le titre de la page.
Usage : python3 outils/robots/sources.py    SPDX-License-Identifier: CC-BY-SA-4.0"""
import collections, concurrent.futures, html, re, socket, subprocess, sys, time, urllib.error, urllib.request
from urllib.parse import quote, urlsplit
from commun import DEPOT, RACINE

sortie = subprocess.run(['node', 'outils/relecture.cjs', 'adresses'], cwd=RACINE, capture_output=True, text=True, check=True).stdout
ou = dict(l.split('\t') for l in sortie.splitlines())
assert len(ou) > 100, f'seulement {len(ou)} sources : les textes ne se lisent plus'


def visite(url):
    """('ok', 'ailleurs', 'absente' ou 'muette', ce qu'on a vu). Muette : refus, lenteur, panne, on ne conclut pas.
    Ailleurs : la page s'ouvre, mais c'est l'accueil du site ou une page qui dit elle-même « introuvable »."""
    try:
        r = urllib.request.Request(quote(url, safe=":/?#[]@!$&'()*+,;=%~"), headers={'User-Agent': f'puits-de-mimir (+{DEPOT})'})
        with urllib.request.urlopen(r, timeout=30) as f:
            debut, arrivee = f.read(60000).decode('utf-8', 'replace'), f.geturl()
        titre = re.search(r'<title[^>]*>(.*?)</title>', debut, re.S | re.I)
        titre = ' '.join(html.unescape(titre.group(1)).split())[:120] if titre else ''
        accueil = urlsplit(arrivee).path.strip('/') == '' and urlsplit(url).path.strip('/') != '' and not urlsplit(arrivee).query
        perdue = accueil or re.search(r'\b404\b|not found|introuvable|non trouvée|no encontrada', titre, re.I)
        return 'ailleurs' if perdue else 'ok', f'{arrivee if arrivee != r.full_url else "="} | {titre}'
    except urllib.error.HTTPError as e:
        return 'absente' if e.code in (404, 410) else 'muette', str(e.code)
    except urllib.error.URLError as e:
        return 'absente' if isinstance(e.reason, socket.gaierror) else 'muette', str(e.reason)
    except Exception as e:
        return 'muette', type(e).__name__


def site(urls):
    """Un site à la fois, sans le bousculer."""
    vues = {}
    for u in urls:
        vues[u] = visite(u)
        time.sleep(1)
    for attente in (20, 120, 340):
        doute = [u for u in urls if vues[u][0] == 'absente']
        if doute:
            time.sleep(attente)
        for u in doute:
            vues[u] = visite(u)
    return vues


sites = collections.defaultdict(list)
for u in sorted(ou):
    sites[urlsplit(u).netloc].append(u)
vues = {}
with concurrent.futures.ThreadPoolExecutor(12) as e:
    for r in e.map(site, sites.values()):
        vues.update(r)
for u in sorted(vues):
    print(*vues[u], u, sep='\t', file=sys.stderr)
par = collections.defaultdict(list)
for u in sorted(vues):
    par[vues[u][0]].append(u)
liste = lambda etat, case='- [ ] ': '\n'.join(f'{case}{u} (textes : {ou[u]})' for u in par[etat])
print(f'''
### Les sources

{len(vues)} adresses essayées : {len(par['ok'])} s'ouvrent, {len(par['muette'])} ne répondent pas aux robots, {len(par['ailleurs'])} mènent ailleurs, {len(par['absente'])} semblent avoir disparu. Une page qui s'ouvre n'est pas une preuve : seule la relecture dit si elle soutient le texte.
''')
if par['absente']:
    print(f"**Semblent disparues** (à ouvrir à la main avant de les remplacer)\n\n{liste('absente')}\n")
if par['ailleurs']:
    print(f"**Mènent ailleurs**\n\n{liste('ailleurs')}\n")
if par['muette']:
    print(f"<details><summary>Ne répondent pas aux robots : à ouvrir à la main pendant la relecture</summary>\n\n{liste('muette', '- ')}\n\n</details>")
