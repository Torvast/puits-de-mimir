"""Robot des communes : une seule tâche, tenir communes.txt à jour.
Toutes les communes de France, rangées par nombre de naissances sur dix ans (INSEE, état civil), avec leur centre
(API Découpage administratif ; Wikidata pour les collectivités d'outre-mer). Il écrit le fichier ; il ne le publie pas.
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

# L'API place mal des communes des collectivités d'outre-mer, faites d'îles éloignées : Maupiti et les Gambier à plus de 170 km.
# Leurs centres viennent donc de Wikidata (CC0), propriétés P374 et P625, relevés le 24 décembre 2026 pour « Le ciel de Narbonne »,
# qui garde la même table dans outils/rafraichir-communes.py.
OUTREMER = {
    '97501': (47.1, -56.4), '97502': (46.8, -56.2), '97701': (17.9, -62.8), '97801': (18.1, -63.1), '98611': (-14.3, -178.1), '98612': (-14.3, -178.2),
    '98613': (-13.3, -176.2), '98711': (-17.4, -145.5), '98712': (-17.5, -149.5), '98713': (-15.3, -146.9), '98714': (-16.5, -151.7), '98715': (-17.6, -149.6),
    '98716': (-16.3, -145.6), '98717': (-15.8, -140.9), '98718': (-10.5, -138.6), '98719': (-23.1, -134.9), '98720': (-18.3, -140.9), '98721': (-17.6, -142.6),
    '98722': (-17.6, -149.3), '98723': (-9.8, -139), '98724': (-16.8, -151), '98725': (-17.5, -149.5), '98726': (-16.6, -143.7), '98727': (-14.4, -146),
    '98728': (-16.4, -152.3), '98729': (-17.5, -149.8), '98730': (-14.2, -141.2), '98731': (-8.9, -140.1), '98732': (-19.3, -138.8), '98733': (-17.7, -149.6),
    '98734': (-17.8, -149.5), '98735': (-17.5, -149.6), '98736': (-17.5, -149.5), '98737': (-14.8, -138.8), '98738': (-17.6, -149.6), '98739': (-23.9, -147.6),
    '98740': (-15.3, -147.3), '98741': (-27.6, -144.3), '98742': (-18.5, -136.4), '98743': (-22.7, -152.8), '98744': (-22.5, -151.3), '98745': (-16.6, -151.5),
    '98746': (-10, -139.1), '98747': (-17.7, -149.3), '98748': (-17.8, -149.3), '98749': (-14.5, -145), '98750': (-16.8, -151.4), '98751': (-17.3, -138.4),
    '98752': (-17.8, -149.4), '98753': (-23.4, -149.5), '98754': (-16.9, -151.5), '98755': (-20.8, -138.5), '98756': (-8.9, -139.6), '98757': (-9.4, -140.1),
    '98758': (-16.7, -151.5), '98801': (-19.7, 163.7), '98802': (-21.9, 166.1), '98803': (-21.6, 165.5), '98804': (-21.5, 165.9), '98805': (-22.1, 166.4),
    '98806': (-21.7, 165.8), '98807': (-20.7, 164.9), '98808': (-21.3, 165.6), '98809': (-22.7, 167.5), '98810': (-20.7, 164.4), '98811': (-21.1, 164.9),
    '98812': (-20.6, 164.3), '98813': (-21.7, 165.8), '98814': (-20.9, 167.3), '98815': (-21.5, 168), '98816': (-21.7, 165.7), '98817': (-22.3, 166.6),
    '98818': (-22.3, 166.4), '98819': (-20.4, 164.4), '98820': (-20.4, 166.6), '98821': (-22.1, 166.4), '98822': (-20.9, 165.3), '98823': (-21.1, 165.4),
    '98824': (-20.4, 164.6), '98825': (-21.1, 164.9), '98826': (-20.2, 164), '98827': (-21.4, 165.2), '98828': (-21.6, 165.7), '98829': (-21.6, 166.2),
    '98830': (-20.8, 165.2), '98831': (-21, 164.7), '98832': (-22.2, 166.9), '98833': (-21.4, 165.8),
}

# les terres australes et Clipperton n'ont pas d'habitants
communes = [c for c in telecharge_json('https://geo.api.gouv.fr/communes?fields=nom,code,centre&format=json') if c.get('centre') and c['code'][:3] not in ('984', '989')]
COLLECTIVITES = {'975': 'Saint-Pierre-et-Miquelon', '977': 'Saint-Barthélemy', '978': 'Saint-Martin', '986': 'Wallis-et-Futuna', '987': 'Polynésie française', '988': 'Nouvelle-Calédonie'}
departements = sorted({**{d['code']: d['nom'] for d in telecharge_json('https://geo.api.gouv.fr/departements')}, **COLLECTIVITES}.items())
perdues = [f"{c['nom']} ({c['code']})" for c in communes if c['code'][:3] in COLLECTIVITES and c['code'] not in OUTREMER]
assert not perdues, f'il leur faut un centre dans OUTREMER : {perdues}'
for c in communes:
    if c['code'] in OUTREMER:
        c['centre'] = {'coordinates': OUTREMER[c['code']][::-1]}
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

texte = [f'# Communes de France, des plus nombreuses naissances aux plus rares ({an - 9}-{an}). Insee, état civil ; centres : API Découpage administratif (IGN). Licence Ouverte 2.0. Collectivités d’outre-mer : centres d’après Wikidata (CC0).',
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
