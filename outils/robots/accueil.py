"""Robot d'accueil : une seule tâche, répondre à une proposition de prénom ou de lieu.
Il dit si le puits le connaît déjà et prépare la ligne à ajouter. Il ne modifie aucun fichier du projet.
Ce que les visiteurs écrivent n'est jamais exécuté : il est lu comme du texte, filtré, puis cité.
Usage : GITHUB_EVENT_PATH=… python3 outils/robots/accueil.py reponse.md    SPDX-License-Identifier: CC-BY-SA-4.0"""
import json, os, pathlib, re, sys
from commun import RACINE, dictionnaire, nombre, nu

corps = json.loads(pathlib.Path(os.environ['GITHUB_EVENT_PATH']).read_text('utf-8'))['issue'].get('body') or ''


def champ(debut):
    m = re.search(r'^### ' + re.escape(debut) + r'[^\n]*\n+(.*?)(?=\n### |\Z)', corps.replace('\r', ''), re.S | re.M)
    v = m.group(1).strip().split('\n')[0] if m else ''
    return '' if v == '_No response_' else v[:120]


def propre(t):
    """Des lettres, des espaces et un peu de ponctuation : ni lien, ni mention, ni mise en forme."""
    return re.sub(r'\s+', ' ', ''.join(c for c in t if c.isalpha() or c in " '’-,;")).strip()


prenom, lieu = propre(champ('Prénom'))[:40], propre(champ('Lieu'))[:60]
if nu(prenom):
    livre, cle = dictionnaire(), nu(prenom)
    chiffres = {l.split(' ')[0]: l.split(' ')[1:] for l in (RACINE / 'prenoms-france.txt').read_text('utf-8').split('\n')[1:]}
    combien = f"En France, environ {nombre(int(chiffres[cle][0]))} naissances depuis 1900." if cle in chiffres else 'En France, moins de cent naissances depuis 1900.'
    if cle in livre:
        o, fr, en, es, _ = livre[cle]
        texte = f'''Merci ! Le puits connaît déjà **{prenom}** : « {fr} »{", sens discuté" if o[0] == "?" else ""}. {combien}

Si ce sens te paraît faux, dis-le ici, avec une source : ce sera relu.

*Thank you! The well already knows this name: “{en}”. ¡Gracias! El pozo ya conoce este nombre: «{es}».*'''
    else:
        sens = propre(champ('Son sens')) or 'sens à trouver'
        texte = f'''Merci ! Le puits ne connaissait pas encore **{prenom}**. {combien}

Quelqu'un relira ta proposition avant de l'ajouter. Le puits n'écrit un sens que s'il est vérifié ; sinon, il préfère se taire.

*Thank you! Someone will review it before adding it. ¡Gracias! Alguien lo revisará antes de añadirlo.*

<details><summary>Pour l'ajouter</summary>

Une ligne dans `prenoms.js`, au format `origine|français|anglais|espagnol|prénoms`, avec `?` devant l'origine si elle est discutée :

```text
?xx|{sens}|…|…|{cle}
```

À vérifier d'abord : [Wiktionnaire](https://fr.wiktionary.org/wiki/{prenom.split(" ")[0]}), [Behind the Name](https://www.behindthename.com/name/{cle}).
</details>'''
elif nu(lieu):
    page = (RACINE / 'index.html').read_text('utf-8')
    lieux = {nu(n) for l in re.findall(r"^\['[a-z-]+', .*$", page, re.M) for n in re.findall(r"'((?:[^'\\]|\\.)*)'", l)}
    communes = {nu(l.split(' ', 3)[3]) for l in (RACINE / 'communes.txt').read_text('utf-8').split('\n')[3:]}
    deja = 'dans la liste' if nu(lieu) in lieux else 'dans la recherche des communes de France' if nu(lieu) in communes else ''
    texte = (f'Merci ! Un lieu nommé **{lieu}** est déjà {deja}, derrière « Changer de lieu ». Si tu penses à un autre, dis-le ici.\n\n*Thank you! It is already there, behind “Change place”. ¡Gracias! Ya está, en «Cambiar de lugar».*'
             if deja else f'Merci ! **{lieu}** n\'est pas encore dans le puits. Il faudra son nom dans les trois langues, sa position et son fuseau horaire ; quelqu\'un s\'en occupera.\n\n*Thank you! Someone will look into adding it. ¡Gracias! Alguien lo estudiará.*')
else:
    texte = ''
pathlib.Path(sys.argv[1]).write_text(texte, 'utf-8')
print(texte or "Ce n'est pas une proposition : le robot se tait.")
