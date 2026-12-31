"""Le gardien : la page répond-elle, est-ce bien la dernière version, et les autres robots démarrent-ils encore seuls ?
Il réveille un robot endormi et relance la mise en ligne si elle a pris du retard. Un ticket ne s'ouvre que si cette relance n'a pas suffi. Il n'écrit rien dans le projet.
Usage : python3 outils/robots/gardien.py    SPDX-License-Identifier: CC-BY-SA-4.0"""
import http.client, json, pathlib, sys, time, urllib.request

from alerte import DEPOT, ROBOTS, fermer, gh, jours, note, ticket

RACINE = pathlib.Path(__file__).resolve().parent.parent.parent
SITE = 'https://torvast.github.io/puits-de-mimir/'
PANNE = 'Le puits en ligne n\'est pas à jour'
MUET = 'Un robot ne démarre plus seul'
FICHIERS = ['index.html', 'sw.js', 'textes.js', 'recits.js', *sorted(f.name for f in RACINE.glob('histoires*.js')), 'prenoms.js', 'astro.js', 'sons.js', 'zodiaque.js', 'relief.js', 'earcut.js', 'ciel.json', 'communes.txt', 'prenoms-france.txt', 'manifest.webmanifest', 'voix/souffles.mp3', 'voix/chants.mp3']


def en_ligne(f):
    try:
        r = urllib.request.Request(f'{SITE}{f}?gardien={RACINE.joinpath(f).stat().st_size}', headers={'User-Agent': f'puits-de-mimir (+https://github.com/{DEPOT})', 'Cache-Control': 'no-cache'})
        with urllib.request.urlopen(r, timeout=20) as x:
            return x.read()
    except (OSError, http.client.HTTPException) as e:
        return f'{e}'


def site():
    """Compare le site au dépôt, octet par octet. Rend la liste des écarts."""
    def different(f):
        vu = en_ligne(f)
        return isinstance(vu, str) or vu != RACINE.joinpath(f).read_bytes()

    # GitHub répond parfois « 503 » pendant quelques secondes : on ne garde que ce qui va encore mal une minute plus tard
    doutes = [f for f in FICHIERS if different(f)]
    if doutes:
        note('À revoir dans une minute : ' + ', '.join(doutes) + '.')
        time.sleep(75)
    ecarts = []
    for f in doutes:
        vu = en_ligne(f)
        if isinstance(vu, str):
            ecarts.append(f'`{f}` ne répond pas ({vu[:80]})')
        elif vu != RACINE.joinpath(f).read_bytes():
            ecarts.append(f'`{f}` est une ancienne version')
    return ecarts


def robots():
    """Réveille les robots endormis. Rend ceux qui ne démarrent plus à l'heure."""
    muets = []
    for fichier, (nom, attente) in ROBOTS.items():
        base = f'repos/{DEPOT}/actions/workflows/{fichier}'
        w = json.loads(gh(base, '--jq', '{state,created_at}') or '{}')
        if not w or w['state'] == 'disabled_manually':
            note(f'{nom} : ' + ('arrêté à la main, rien à faire.' if w else 'GitHub n\'a pas répondu.'))
            continue
        if w['state'] != 'active':
            gh('-X', 'PUT', base + '/enable', '--silent')
            note(f'{nom} : endormi par GitHub, réveillé.')
        if not attente:
            continue
        seul = gh(f'{base}/runs?per_page=1&event=schedule', '--jq', '.workflow_runs[0].created_at // "aucun"')
        if not seul:
            continue
        # jamais parti seul : on compte depuis que son horloge est dans le projet, c'est-à-dire sa dernière modification
        age = jours(seul if seul != 'aucun' else gh(f'repos/{DEPOT}/commits?path=.github/workflows/{fichier}&per_page=1', '--jq', '.[0].commit.committer.date') or w['created_at'])
        note(f'{nom} : ' + ('pas encore démarré seul' if seul == 'aucun' else f'démarré seul il y a {age * 24:.0f} h') + (', trop long.' if age > attente else '.'))
        if age > attente:
            muets.append(f'**{nom}**, depuis {age:.0f} jour(s)')
            gh(f'{base}/dispatches', '-f', 'ref=main', '--silent')
    return muets


ecarts, ok = site(), True
if not ecarts:
    note(f'{len(FICHIERS)} fichiers en ligne, identiques au dépôt.')
    fermer(PANNE, 'Le site est de nouveau à jour.')
else:
    dernier = json.loads(gh(f'repos/{DEPOT}/actions/workflows/essais.yml/runs?branch=main&per_page=1', '--jq', '.workflow_runs[0]|{status,conclusion,created_at,event}') or '{}')
    age = jours(dernier['created_at']) if dernier else 9
    for e in ecarts:
        note(e)
    if dernier and dernier['status'] != 'completed' and age < .1 or age < .02:
        note('Une mise en ligne est en cours : le prochain passage dira si elle a suffi.')
    elif dernier and dernier['event'] == 'workflow_dispatch' and age < .8:
        # déjà relancé au passage précédent, et cela n'a pas suffi : là seulement, on dérange quelqu'un
        ok = ticket(PANNE, 'le site ne montre pas la dernière version du projet :\n\n' + '\n'.join('- ' + e for e in ecarts) + '\n\nLe banc d\'essai a déjà été relancé, sans effet. Il le sera encore demain ; ce ticket se ferme seul dès que le site est à jour.')
    else:
        note('Banc d\'essai relancé : s\'il réussit, il remet le site à jour.')
        gh(f'repos/{DEPOT}/actions/workflows/essais.yml/dispatches', '-f', 'ref=main', '--silent')
muets = robots()
if muets:
    ok = ticket(MUET, 'le planificateur de GitHub en oublie :\n\n' + '\n'.join('- ' + m for m in muets) + '\n\nIls viennent d\'être relancés. Ce ticket se fermera seul quand ils repartiront à l\'heure.') and ok
else:
    fermer(MUET, 'Les robots démarrent de nouveau seuls.')
if not ok:
    sys.exit('Une alerte n\'est pas partie : ce passage échoue exprès, pour que GitHub envoie son courriel d\'échec.')
