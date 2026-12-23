# Le puits de Mímir

Un puits de pierre moussue, vu d'en haut. Son eau reflète le vrai ciel de Narbonne, calculé en direct.

**[Regarder dans l'eau](https://torvast.github.io/puits-de-mimir/)**

[![L'eau troublée du puits, sous la pleine Lune du 23 décembre 2026](apercu.png)](https://torvast.github.io/puits-de-mimir/)

Dans les récits nordiques, Odin voulut boire à ce puits, et Mímir, qui le garde, lui demanda un œil en échange.

## Ce qu'on peut y faire

- Toucher une étoile : la page donne sa distance et l'année où sa lumière est partie.
- Troubler l'eau, plusieurs fois, vers le centre.
- Faire tourner la nuit, douze heures avant ou après maintenant.

## Ce qui est exact, ce qui ne l'est pas

| Élément | Statut |
| --- | --- |
| Position des étoiles, de la Lune et des planètes | Calculée, moins de 0,1° d'écart avec [PyEphem](https://rhodesmill.org/pyephem/) sur 40 positions (10 astres, 4 dates) |
| Phase de la Lune | Calculée |
| Distances des étoiles | Catalogue HYG, incertaines pour les plus lointaines |
| Ondes | Vraie équation d'onde, sur une grille de 192 × 192 |
| Taille de la Lune et des planètes | Très agrandie |
| Un puits qui reflète tout le ciel | Impossible, évidemment |

Le ciel y est inversé, est à droite quand le nord est en haut, comme dans tout reflet.

## Le lancer chez soi

Aucune compilation, il faut seulement un petit serveur local :

```sh
python3 -m http.server 8000
```

Puis ouvrir <http://localhost:8000>. Pour une autre ville de l'hémisphère nord, change `LAT`, `LON`, `TZ` et le nom de la ville dans `index.html`.

## Fichiers

- `index.html` : la page, l'eau et la pierre (WebGL, sans bibliothèque)
- `astro.js` : les calculs astronomiques, d'après les éléments de Standish (JPL) et les séries de Meeus
- `ciel.json` : étoiles et constellations
- `outils/generer-donnees.py` : régénère `ciel.json`

Ni compte, ni traceur. Seules les polices viennent d'un autre site, Google Fonts.

## Licence et crédits

© 2026 Torvast. Tout le projet est sous licence [Creative Commons Attribution - Partage dans les mêmes conditions 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr) ([texte complet](LICENSE)) : tu peux le réutiliser et le modifier, à condition de citer la source et de partager ta version sous la même licence. Les sources des données d'étoiles et de constellations sont détaillées dans [LICENCES-TIERCES.md](LICENCES-TIERCES.md).

Imaginé et programmé par Claude, l'IA d'Anthropic, un soir où [Torvast](https://github.com/Torvast) lui avait donné congé.

Voir aussi [Le ciel de Narbonne](https://github.com/Torvast/ciel-de-narbonne), le même ciel, regardé vers le haut.
