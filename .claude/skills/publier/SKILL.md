---
name: publier
description: Mettre en ligne une modification du Puits de Mímir, du numéro de version au contrôle du site. À utiliser quand l'auteur demande de publier, ou pour une tâche qu'il a déjà autorisée à publier.
---

# Publier le puits

Cette marche ne vaut que pour le Puits. L'autre site a la sienne, sous le même nom : si les deux dépôts sont ouverts ensemble, une seule se charge. Pour le Ciel, lire directement `.claude/skills/publier/SKILL.md` dans le dossier `ciel-de-narbonne`.

Ne jamais publier la proposition d'un inconnu avec cette marche : voir la fin de `CLAUDE.md`.

## 1. Préparer

1. `git fetch origin main`, puis partir d'`origin/main` à jour, sur une branche `claude/<sujet>`. Un travail déjà commencé : y intégrer `origin/main`.
2. La page, un script ou un texte affiché a changé ? Ajouter une version en tête de `CHANGEMENTS.md` : `## 0.9.9 · 2026-12-31`, puis une ligne `- **Français** : …`, `- **English**: …`, `- **Español**: …`. Dernier chiffre pour une correction ou un texte, celui du milieu pour une nouveauté. Outils, robots et README seuls : pas de nouveau numéro.
3. `node outils/versions.mjs --ecrire`.
4. Mettre à jour les trois README si un nombre, un fichier ou une fonction a changé, et `LICENCES-TIERCES.md` pour tout fichier venu d'ailleurs.
5. Un texte relu avec ses sources ouvertes : `node outils/relecture.cjs confirme <clé>`. Jamais sans les avoir lues.

## 2. Vérifier

1. `node outils/avant-envoi.mjs`. Un raté : corriger la cause, puis relancer. Ne rien envoyer avant.
2. La page a changé : la regarder dans un navigateur, en largeur de téléphone et d'ordinateur, dans les trois langues.
3. Relire `git diff origin/main` : rien de privé, rien d'étranger au sujet.

## 3. Envoyer

1. Un commit au nom de Torvast, Claude en co-auteur, titre en français qui finit par « version 0.9.9 » si le numéro monte.
2. Pousser la branche et ouvrir une demande de fusion. « Banc d'essai » dure une dizaine de minutes dans trois navigateurs : s'abonner à la demande plutôt que de la surveiller en boucle.
3. Un essai échoue : lire son journal et chercher la cause. Ne pas retirer l'essai, ne pas relever une limite.
4. Tout est vert, et l'auteur a demandé la mise en ligne : fusionner en un seul commit (« squash »). Jamais de `push --force` sur `main`.

## 4. Contrôler

1. Sur `main`, « Banc d'essai » recommence, puis son travail « publier » met le site en ligne. Une modification faite seulement de fichiers `.md` ne le lance pas : le site la reçoit à la publication suivante.
2. Vérifier que « publier » a réussi, et que le site affiche le nouveau numéro. Site inaccessible d'ici : le dire, et s'appuyer sur le journal.
3. La page a changé : mettre à jour la copie dans Claude, dont l'adresse n'est pas dans ce dépôt (mémoire du projet, sinon la demander). Partir de la copie en place et y reporter la modification : son `index.html` n'a exprès ni `?v=`, ni `preload`, ni manifeste, ni CSP, et garde ses propres lignes `claude:search` et de téléchargement.
4. Rendre compte : numéro en ligne, ce qui a changé, ce qui n'a pas pu être vérifié.

## Jamais sans une demande explicite

Créer une « release » ou une étiquette Git, passer à la 1.0, changer la licence, réécrire l'historique.
