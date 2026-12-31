# Contribuer au puits

*English and Spanish speakers are welcome: write in your own language. / Escribe en tu idioma, sin problema.*

## Proposer un prénom ou un lieu

Le plus simple : [un prénom](https://github.com/Torvast/puits-de-mimir/issues/new?template=prenom.yml) ou [un lieu](https://github.com/Torvast/puits-de-mimir/issues/new?template=lieu.yml). Un robot répond, puis quelqu'un relit.

Sans compte GitHub, une adresse mail a été ajoutée en bas de la page : « Proposer un prénom, un lieu, une idée » ouvre un message déjà préparé, à compléter avec le prénom, son sens, son origine, et où tu l'as lu.

Les pages de GitHub sont **publiques**. Dans tous les cas, n'écris ni nom de famille, ni date de naissance, ni adresse, et rien sur un enfant.

## Ajouter soi-même un prénom

Une ligne par racine, dans `prenoms.js` :

```text
origine|français|anglais|espagnol|prénoms séparés par des espaces
```

- un `?` devant l'origine quand les spécialistes ne sont pas d'accord ;
- une source sérieuse dans la demande : un dictionnaire, un livre, pas seulement un site de prénoms ;
- si personne ne sait, on n'écrit rien : le puits préfère se taire ;
- puis `node outils/verifier-prenoms.mjs`, qui signale les doublons et les oublis.

## Raconter l'histoire d'un prénom

Les histoires sont dans `histoires-1.js`, `histoires-2.js`… (les nouvelles dans le dernier, et leur prénom dans la liste `livres` de `histoires.js`) : les sources, puis les mêmes paragraphes en français, en anglais et en espagnol.

- trois ou quatre paragraphes courts, en mots simples : le sens, la trace la plus ancienne, une légende ou une personne d'autrefois, la fête ;
- au moins deux sources sérieuses, vraiment lues, et chaque fait relié à l'une d'elles ;
- une légende est dite légende, et un doute est dit ;
- rien sur une personne privée ;
- puis `node outils/verifier-prenoms.mjs` et `node outils/versions.mjs --ecrire`.

## Relire une traduction

L'anglais et l'espagnol ont été écrits puis relus par Claude, une IA, jamais par quelqu'un dont c'est la langue. Une tournure sonne faux ? [Dis-le](https://github.com/Torvast/puits-de-mimir/issues/new), même en une ligne : la phrase de la page, et celle que tu dirais.

*Native speaker of English? The English text was written and proofread by an AI. If a sentence sounds off, [tell us](https://github.com/Torvast/puits-de-mimir/issues/new): the sentence on the page, and what you would say instead.*

*¿El español es tu lengua? El texto lo ha escrito y revisado una IA. Si una frase suena rara, [dínoslo](https://github.com/Torvast/puits-de-mimir/issues/new): la frase de la página, y la que dirías tú.*

## Modifier la page

1. `python3 -m http.server 8000`, puis <http://localhost:8000>.
2. Chaque texte existe en français, en anglais et en espagnol, dans `textes.js`.
3. Rien ne se charge depuis un autre site, et rien de ce que le visiteur écrit ne quitte la page sans son geste.
4. Ajoute une version en tête de `CHANGEMENTS.md`, en français, en anglais et en espagnol : dernier chiffre pour une correction ou un texte, celui du milieu pour une nouveauté.
5. `node outils/versions.mjs --ecrire` recopie ce numéro en bas de page et met à jour les numéros `?v=`, le nom du cache et la politique de sécurité. Sans lui, la mise en ligne s'arrête.
6. `node outils/avant-envoi.mjs` fait les vérifications rapides, en deux secondes.
7. `python3 outils/essais.py` ouvre la page dans un vrai navigateur ; GitHub le refait dans trois moteurs à chaque demande.

## Licence

En contribuant, tu acceptes que ton apport soit partagé sous [CC BY-SA 4.0](LICENSE), comme le reste du projet.
