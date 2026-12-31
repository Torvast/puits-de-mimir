"""Robot des prénoms : une seule tâche, comparer le dictionnaire du puits au fichier des prénoms de l'INSEE.
Il met à jour prenoms-france.txt (combien de naissances, année de pointe) et dresse la liste des prénoms courants dont le
puits ignore encore le sens, puis choisit ceux dont l'histoire est à écrire dans la semaine. Il n'invente jamais un sens ni une histoire : c'est un travail de lecture, avec des sources.
Usage : python3 outils/robots/prenoms.py    SPDX-License-Identifier: CC-BY-SA-4.0"""
import collections, datetime, hashlib, re
from urllib.parse import quote
from commun import RACINE, connu, dernier_millesime, dictionnaire, nombre, nu

SEUIL = 100
an, lignes = dernier_millesime('https://www.insee.fr/fr/statistiques/fichier/8595130/prenoms-{a}-nat_csv.zip')
assert lignes[0].split(';')[:4] == ['sexe', 'prenom', 'periode', 'valeur'], lignes[0]
annees, formes, sexes = (collections.defaultdict(collections.Counter) for _ in range(3))
for l in lignes[1:]:
    sexe, nom, periode, valeur, *_ = l.split(';')
    if nu(nom) and periode.isdigit():
        annees[nu(nom)][int(periode)] += int(valeur)
        formes[nu(nom)][nom] += int(valeur)
        sexes[nu(nom)][sexe] += int(valeur)
total = {k: sum(c.values()) for k, c in annees.items()}
recents = {k: sum(v for a, v in c.items() if a > an - 10) for k, c in annees.items()}

# Des garde-fous : une source abîmée ne doit jamais arriver jusqu'au site.
assert 80_000_000 < sum(total.values()) < 110_000_000, sum(total.values())
assert max(annees['kevin'], key=annees['kevin'].get) in range(1989, 1994), 'la pointe de Kévin a bougé'

garde = sorted((k for k in total if total[k] >= SEUIL), key=lambda k: (-total[k], k))
texte = [f'# Prénoms donnés au moins {SEUIL} fois en France depuis 1900, avec leur total et leur année de pointe. Insee, fichier des prénoms, édition {an}. Licence Ouverte 2.0.']
texte += [f'{k} {total[k]} {min(annees[k], key=lambda a: (-annees[k][a], a))}' for k in garde]
(RACINE / 'prenoms-france.txt').write_text('\n'.join(texte), 'utf-8')

livre = dictionnaire()
beau = {k: '-'.join(m.capitalize() for m in formes[k].most_common(1)[0][0].split('-')) for k in garde}
part = lambda t: 100 * sum(v for k, v in t.items() if connu(formes[k].most_common(1)[0][0], livre)) / sum(t.values())
manque = [k for k in garde if not connu(beau[k], livre)]
def liste(t, n, noms=manque):
    return '\n'.join(f'- [ ] **{beau[k]}** : {nombre(t[k])} naissances ([Wiktionnaire](https://fr.wiktionary.org/wiki/{quote(beau[k])}))' for k in sorted(noms, key=lambda k: -t[k])[:n])
# les histoires : celles que le livre raconte déjà, et les prénoms expliqués les plus portés qui attendent la leur
recit = '\n'.join(f.read_text('utf-8') for f in sorted(RACINE.glob('histoires*.js')))
racontes = set(re.findall(r'^    ([a-z]+): \[\[\[', recit, re.M))
assert len(racontes) >= 11, 'histoires.js ne se lit plus'
voisins = set(re.findall(r'([a-z]+): \'[a-z]+\'', recit.split('const autres = {')[1].split('};')[0]))
faits = racontes | voisins
attendent = [k for k in garde if k not in faits and connu(beau[k], livre)]

# Le programme de la semaine : deux séances de cinq, trois prénoms courants, un nordique, un rare ou un ancien.
# Une famille, c'est une ligne de prenoms.js (Éric, Érik, Erika) : jamais deux fois la même dans la semaine.
famille = lambda k: livre[k][4]
membres = {f: [k for k in map(nu, f.split(' ')) if k in total] for f in {famille(k) for k in livre}}
semaine = '-'.join(map(str, (datetime.date.today() + datetime.timedelta(1)).isocalendar()[:2]))  # le dimanche prépare déjà la semaine suivante
hasard = lambda k: hashlib.sha256((semaine + k).encode()).hexdigest()  # change chaque semaine, le même toute la semaine
neuves = [k for k in attendent if k in livre and not faits & set(map(nu, famille(k).split(' ')))]
tete = [k for k in neuves if total[k] == max(total[m] for m in membres[famille(k)])]  # l'écriture la plus portée de sa famille
nordiques = [k for k in tete if livre[k][0].strip('?') == 'no']
autres = [k for k in tete if k not in nordiques]
rares = sorted((k for k in autres if sum(total[m] for m in membres[famille(k)]) < 5000), key=hasard)
anciens = sorted((k for k in autres if total[k] >= 500 and max(annees[k], key=annees[k].get) <= 1930 and sum(recents[m] for m in membres[famille(k)]) < 100), key=hasard)
def courants(sexe, t):
    return sorted((k for k in attendent if k in livre and k not in nordiques and sexes[k].most_common(1)[0][0] == sexe), key=lambda k: -t[k])
rayons = {'fille, aujourd\'hui': courants('2', recents), 'garçon, depuis 1900': courants('1', total), 'garçon, aujourd\'hui': courants('1', recents),
          'fille, depuis 1900': courants('2', total), 'nordique': nordiques, 'rare': rares, 'ancien': anciens}
seances = {'Mardi': ['fille, aujourd\'hui', 'garçon, depuis 1900', 'fille, depuis 1900', 'nordique', 'rare'],
           'Vendredi': ['garçon, aujourd\'hui', 'fille, depuis 1900', 'garçon, depuis 1900', 'nordique', 'ancien']}
prises = set()
def prends(rayon):
    k = next((k for k in rayons[rayon] if famille(k) not in prises), None)
    if k:
        prises.add(famille(k))
        return f'**{beau[k]}** ({rayon}, {nombre(total[k])} naissances)'
def seance(jour):
    return '\n'.join(f'- [ ] {p}' for p in map(prends, seances[jour]) if p)
programme = '\n\n'.join(f'**{jour}**\n\n{seance(jour)}' for jour in seances)
reserve = ', '.join(p for r in rayons for p in (prends(r), prends(r)) if p)
assert len(prises) >= 10, 'le programme de la semaine est incomplet'
# la page annonce ces parts, arrondies à l'unité en dessous : le robot dit quand elles ne sont plus à jour
affiche = {k: int(v) for k, v in re.findall(r'(tous|recents|depuis): (\d+)', (RACINE / 'prenoms.js').read_text('utf-8').split('part: {')[1].split('}')[0])}
vrai = {'tous': int(part(total)), 'recents': int(part(recents)), 'depuis': an - 9}
retard = '' if affiche == vrai else f"\n\n**À corriger** : la page annonce encore {affiche}. Dans `prenoms.js`, écrire `part: {{ tous: {vrai['tous']}, recents: {vrai['recents']}, depuis: {vrai['depuis']} }}`, puis lancer `node outils/versions.mjs --ecrire`."
print(f'''Le robot des prénoms a comparé le dictionnaire du puits au fichier de l'Insee, édition {an}.

Le puits connaît le sens du prénom de **{str(round(part(total), 1)).replace('.', ',')} %** des enfants comptés par l'Insee depuis 1900, et de **{str(round(part(recents), 1)).replace('.', ',')} %** depuis {an - 9}. L'Insee ne publie pas les prénoms donnés une ou deux fois dans l'année : ces enfants-là ne sont pas dans le calcul.{retard}

### Les prénoms d'aujourd'hui qui lui manquent le plus, naissances {an - 9}-{an}

{liste(recents, 40)}

### Et depuis 1900

{liste(total, 20)}

### Les histoires de la semaine

Le puits raconte l'histoire de {len(racontes)} prénoms ; {nombre(len(attendent))} autres, déjà expliqués, attendent la leur. Voici les dix de la semaine, cinq par séance. Un prénom demandé par quelqu'un passe devant ; un prénom sans sources solides cède sa place à la réserve.

{programme}

**En réserve** : {reserve}.

Pour ajouter un sens : une ligne dans `prenoms.js`, et une source vérifiée. Si les spécialistes hésitent, un `?` devant l'origine. Si personne ne sait, le puits préfère se taire.''')
