# Le puits de Mímir

Un puits de pierre moussue, vu d'en haut. Son eau reflète le vrai ciel de Narbonne, calculé en direct.

**[Regarder dans l'eau](https://torvast.github.io/puits-de-mimir/)**

[![L'eau calme du puits, sous la pleine Lune du 23 décembre 2026](partage.jpg)](https://torvast.github.io/puits-de-mimir/)

Dans les récits nordiques, Odin voulut boire à ce puits, et Mímir, qui le garde, lui demanda un œil en échange.

## Ce qu'on peut y faire

- Toucher une étoile : la page donne sa distance et l'année où sa lumière est partie.
- **Donner une année au puits**, celle d'une naissance ou d'une rencontre : il montre une étoile dont la lumière est partie cette année-là et n'arrive que maintenant. S'il le faut, il fait tourner la nuit jusqu'à elle. Un bouton copie le lien, par exemple [1969](https://torvast.github.io/puits-de-mimir/#annee-1969).
- Troubler l'eau, plusieurs fois, vers le centre.
- Faire tourner la nuit, changer de date (de 1800 à 2050) ou de lieu : douze villes, de Tromsø à Ushuaïa, ou ta position.
- Attendre une étoile filante. Elles sont plus fréquentes les nuits de Perséides, de Géminides et des autres grands essaims.

## Ce qui est exact, ce qui ne l'est pas

| Élément | Statut |
| --- | --- |
| Position des étoiles, de la Lune et des planètes | Calculée, au plus 0,16° d'écart avec [PyEphem](https://rhodesmill.org/pyephem/) sur 240 positions (10 astres, 4 lieux, 6 dates) |
| Phase de la Lune | Calculée |
| Années de départ de la lumière | Fiables à un an près environ jusqu'à 60 années-lumière, approximatives au-delà de 100 |
| Voie lactée, étoiles filantes | Stylisées, sur le vrai plan galactique et depuis les vrais radiants |
| Ondes | Vraie équation d'onde, sur une grille de 192 × 192 |
| Taille de la Lune et des planètes | Très agrandie |
| Un puits qui reflète tout le ciel | Impossible, évidemment |

Le ciel y est inversé, est à droite quand le nord est en haut, comme dans tout reflet.

## Le lancer chez soi

Aucune compilation, il faut seulement un petit serveur local :

```sh
python3 -m http.server 8000
```

Puis ouvrir <http://localhost:8000>. Pour ajouter une ville, complète la liste `PLACES` dans `index.html`.

Sans accélération graphique, la page dessine une version plus simple du puits.

## Fichiers

- `index.html` : la page, l'eau et la pierre (WebGL, sans bibliothèque)
- `astro.js` : les calculs astronomiques, d'après les éléments de Standish (JPL) et les séries de Meeus
- `ciel.json` : 5 042 étoiles, jusqu'à la limite de l'œil nu, et les constellations
- `polices/` : Metamorphous et Alegreya
- `outils/generer-donnees.py` : régénère `ciel.json`
- `outils/verifier-astro.py` : refait la comparaison avec PyEphem

## Vie privée

Ni compte, ni traceur, ni ressource chargée depuis un autre site. Ta position, si tu la donnes, est arrondie au dixième de degré et reste dans ton navigateur. L'année que tu cherches n'est écrite que dans le lien, si tu le copies.

## Licence et crédits

© 2026 Torvast. Tout le projet est sous licence [Creative Commons Attribution - Partage dans les mêmes conditions 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr) ([texte complet](LICENSE)) : tu peux le réutiliser et le modifier, à condition de citer la source et de partager ta version sous la même licence. Les polices gardent leur licence, l'Open Font License. Les sources des données et des polices sont détaillées dans [LICENCES-TIERCES.md](LICENCES-TIERCES.md).

Imaginé et programmé par Claude, l'IA d'Anthropic, un soir où [Torvast](https://github.com/Torvast) lui avait donné congé.

Voir aussi [Le ciel de Narbonne](https://github.com/Torvast/ciel-de-narbonne), le même ciel, regardé vers le haut.
