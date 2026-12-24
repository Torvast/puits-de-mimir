"""Robot des communes : une seule tâche, tenir communes.txt à jour.
Toutes les communes de France, rangées par nombre de naissances sur dix ans (INSEE, état civil), avec leur centre
(API Découpage administratif). Il écrit le fichier ; il ne le publie pas.
Usage : python3 outils/robots/communes.py    SPDX-License-Identifier: CC-BY-SA-4.0"""
import collections, csv
from commun import RACINE, dernier_millesime, nombre, telecharge_json

NAISSANCES = 'https://api.insee.fr/melodi/file/DS_ETAT_CIVIL_NAIS_COMMUNES_{a}/DS_ETAT_CIVIL_NAIS_COMMUNES_{a}_CSV_FR'
an, lignes = dernier_millesime(NAISSANCES)
total, derniere = collections.Counter(), 0
for l in csv.DictReader(lignes, delimiter=';'):
    if l['GEO_OBJECT'] == 'COM' and l['EC_MEASURE'] == 'LVB' and l['OBS_VALUE'] and int(l['TIME_PERIOD']) > an - 10:
        total[l['GEO']] += float(l['OBS_VALUE'])
        derniere += float(l['OBS_VALUE']) if int(l['TIME_PERIOD']) == an else 0

# les terres australes et Clipperton n'ont pas d'habitants
communes = [c for c in telecharge_json('https://geo.api.gouv.fr/communes?fields=nom,code,centre&format=json') if c.get('centre') and c['code'][:3] not in ('984', '989')]
COLLECTIVITES = {'975': 'Saint-Pierre-et-Miquelon', '977': 'Saint-Barthélemy', '978': 'Saint-Martin', '986': 'Wallis-et-Futuna', '987': 'Polynésie française', '988': 'Nouvelle-Calédonie'}
departements = sorted({**{d['code']: d['nom'] for d in telecharge_json('https://geo.api.gouv.fr/departements')}, **COLLECTIVITES}.items())
communes.sort(key=lambda c: (-total[c['code']], c['code']))

# Des garde-fous : une source abîmée ne doit jamais arriver jusqu'au site.
par_code = {c['code']: c for c in communes}
lon, lat = par_code['11262']['centre']['coordinates']
sans = [c['nom'] for c in communes if c['code'] not in total]
assert 34000 < len(communes) < 36000, f'{len(communes)} communes'
assert 500_000 < derniere < 900_000, f'{derniere} naissances en {an}'
assert abs(lat - 43.2) < .2 and abs(lon - 3) < .2, 'Narbonne a bougé'
assert communes[0]['nom'] == 'Paris', communes[0]['nom']
assert len(sans) < 400, f'{len(sans)} communes sans chiffre : les codes ont dû changer'
assert {c['code'][:3 if c['code'][:2] in ('97', '98') else 2] for c in communes} <= {c for c, _ in departements}, 'un territoire inconnu : il lui faut un nom, et un fuseau dans index.html'
assert not any('|' in c['nom'] or '\n' in c['nom'] for c in communes)

texte = [f'# Communes de France, des plus nombreuses naissances aux plus rares ({an - 9}-{an}). Insee, état civil ; centres : API Découpage administratif (IGN ; collectivités d’outre-mer : © les contributeurs d’OpenStreetMap). Licence Ouverte 2.0.',
         '# code, latitude et longitude en dixièmes de degré, nom',
         '|'.join(f'{c} {n}' for c, n in departements)]
for c in communes:
    lon, lat = c['centre']['coordinates']
    texte.append(f"{c['code']} {round(lat * 10)} {round(lon * 10)} {c['nom']}")
avant = (RACINE / 'communes.txt').read_text('utf-8').split('\n') if (RACINE / 'communes.txt').exists() else []
(RACINE / 'communes.txt').write_text('\n'.join(texte), 'utf-8')

noms = lambda t: {l.split(' ', 3)[0]: l.split(' ', 3)[3] for l in t[3:]}
vieux, neuf = noms(avant), noms(texte)
liste = lambda codes, t: ', '.join(t[c] for c in sorted(codes)[:40]) or 'aucune'
print(f'''Le robot des communes a relu les sources : Insee, naissances {an - 9}-{an}, et API Découpage administratif.

- {nombre(len(neuf))} communes, {nombre(round(derniere))} naissances en {an}
- Apparues : {liste(neuf.keys() - vieux.keys(), neuf) if vieux else 'première version'}
- Disparues, le plus souvent par fusion : {liste(vieux.keys() - neuf.keys(), vieux)}
- Renommées : {liste({c for c in neuf.keys() & vieux.keys() if neuf[c] != vieux[c]}, neuf)}
- En tête : {', '.join(c['nom'] for c in communes[:10])}''')
