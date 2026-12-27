"""Robot des sources : une seule tâche, ouvrir l'adresse de chaque source citée par le puits et dire lesquelles ont disparu.
Il ne corrige rien. Un site qui refuse les robots, ou qui tarde, n'est pas compté comme disparu : seulement les pages
absentes (404, 410) et les sites introuvables, deux fois de suite.
Usage : python3 outils/robots/sources.py    SPDX-License-Identifier: CC-BY-SA-4.0"""
import collections, concurrent.futures, socket, subprocess, time, urllib.error, urllib.request
from urllib.parse import quote, urlsplit
from commun import DEPOT, RACINE

sortie = subprocess.run(['node', 'outils/relecture.cjs', 'adresses'], cwd=RACINE, capture_output=True, text=True, check=True).stdout
ou = dict(l.split('\t') for l in sortie.splitlines())
assert len(ou) > 100, f'seulement {len(ou)} sources : les textes ne se lisent plus'


def visite(url):
    """'ok', 'absente' ou 'muette' (refus, lenteur, panne : on ne conclut pas)."""
    try:
        r = urllib.request.Request(quote(url, safe=":/?#[]@!$&'()*+,;=%~"), headers={'User-Agent': f'puits-de-mimir (+{DEPOT})'})
        with urllib.request.urlopen(r, timeout=30) as f:
            f.read(1)
        return 'ok'
    except urllib.error.HTTPError as e:
        return 'absente' if e.code in (404, 410) else 'muette'
    except urllib.error.URLError as e:
        return 'absente' if isinstance(e.reason, socket.gaierror) else 'muette'
    except Exception:
        return 'muette'


def site(urls):
    """Un site à la fois, sans le bousculer."""
    etats = {}
    for u in urls:
        etats[u] = visite(u)
        time.sleep(1)
    for u in [u for u in urls if etats[u] == 'absente']:
        time.sleep(20)
        etats[u] = visite(u)
    return etats


sites = collections.defaultdict(list)
for u in sorted(ou):
    sites[urlsplit(u).netloc].append(u)
etats = {}
with concurrent.futures.ThreadPoolExecutor(12) as e:
    for r in e.map(site, sites.values()):
        etats.update(r)
compte = collections.Counter(etats.values())
absentes = [u for u in sorted(etats) if etats[u] == 'absente']
print(f'''
### Les sources

{len(etats)} adresses essayées : {compte['ok']} s'ouvrent, {compte['muette']} ne répondent pas aux robots (à ouvrir à la main pendant la relecture), {len(absentes)} ont disparu.
''')
print('\n'.join(f'- [ ] {u} (textes : {ou[u]})' for u in absentes))
