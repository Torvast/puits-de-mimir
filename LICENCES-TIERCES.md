# Licences tierces

## Étoiles : HYG Database 4.1

Dans `ciel.json`, les listes `stars` et `near` (positions, éclats, couleurs, distances, noms) est adaptée de la
[HYG Database](https://github.com/astronexus/HYG-Database) d'astronexus, sous licence
[Creative Commons Attribution - Partage dans les mêmes conditions 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr).
Modifications : étoiles invisibles à l'œil nu ou compagnes retirées, distances converties en années-lumière,
valeurs arrondies, quelques noms francisés. `ciel.json` est partagé sous cette même licence.

## Constellations : d3-celestial

Toujours dans `ciel.json`, les tracés (`lines`) et les noms français et anglais (`con`, `en`) viennent de
[d3-celestial](https://github.com/ofrohn/d3-celestial) :

```text
Copyright (c) 2015, Olaf Frohn
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

Les noms espagnols (`es`) ont été écrits pour ce projet.

## Lieux : Le ciel de Narbonne et GeoNames

La liste `PLACES`, dans `index.html`, est copiée de `lieux.js`, dans
[Le ciel de Narbonne](https://github.com/Torvast/ciel-de-narbonne) (© 2026 Torvast, licence MIT). Une partie des coordonnées
vient de [GeoNames](https://www.geonames.org/), sous licence
[Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr), arrondies au millième de degré.

## Communes et prénoms : Insee, IGN et OpenStreetMap

`communes.txt` et `prenoms-france.txt` sont produits par les robots du projet (`outils/robots/`) à partir de données publiques, sous
[Licence Ouverte 2.0](https://www.data.gouv.fr/pages/legal/licences/etalab-2.0), compatible avec la licence CC BY-SA 4.0 du puits :

- [Fichier des prénoms](https://www.insee.fr/fr/statistiques/8595130), Insee, édition 2025, paru le 16 juillet 2026 : total des naissances et année de pointe, pour les prénoms donnés au moins 100 fois.
- [Naissances par commune](https://www.insee.fr/fr/statistiques/1893255), Insee, état civil, paru le 9 juillet 2026 : seul le classement des communes est gardé.
- [API Découpage administratif](https://www.data.gouv.fr/dataservices/api-decoupage-administratif-api-geo), Etalab, d'après l'IGN : nom et centre des communes, arrondi au dixième de degré. Pour les 88 communes des collectivités d'outre-mer, les contours viennent d'[OpenStreetMap](https://www.openstreetmap.org/copyright), © les contributeurs d'OpenStreetMap, licence ODbL.

Ni l'Insee, ni l'IGN n'ont relu ce projet. Le sens des prénoms (`prenoms.js`) n'en vient pas : il a été écrit pour le puits.

## Polices

Dans `polices/`, sous [SIL Open Font License 1.1](https://openfontlicense.org) :

- Metamorphous, de Sorkin Type : [texte de la licence](polices/OFL-Metamorphous.txt)
- Alegreya, de Juan Pablo del Peral (Huerta Tipográfica) : [texte de la licence](polices/OFL-Alegreya.txt)

## Triangles : earcut 3.3.0

`earcut.js` est la version minifiée d'[earcut](https://github.com/mapbox/earcut), sans autre changement qu'une ligne de commentaire en tête :

```text
ISC License

Copyright (c) 2026, Mapbox

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.
```
