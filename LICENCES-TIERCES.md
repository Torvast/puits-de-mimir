# Licences tierces

## Étoiles : HYG Database 4.1

Dans `ciel.json`, les listes `stars` et `near` (positions, éclats, couleurs, distances, noms) est adaptée de la
[HYG Database](https://github.com/astronexus/HYG-Database) d'astronexus, sous licence
[Creative Commons Attribution - Partage dans les mêmes conditions 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr).
Modifications : étoiles invisibles à l'œil nu ou compagnes retirées, distances converties en années-lumière,
valeurs arrondies, quelques noms francisés, la distance de β Phoenicis reprise de la version 4.4, et celle de Deneb
d'une [étude de 2026](https://www.mdpi.com/2075-4434/14/5/87) fondée sur le satellite Gaia
(la base est désormais publiée sur [Codeberg](https://codeberg.org/astronexus/hyg), sous la même licence). `ciel.json` est partagé sous cette même licence, et porte lui-même ces deux notices (`licences`).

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

## Lune et planètes vues de près : NASA

Les photos du dossier `astres/` montrent la Lune et les planètes pendant la promenade guidée. Elles viennent de la
[NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/), qui ne réclame en général pas de droits d'auteur sur ses images et demande d'en citer la source ; la NASA ne soutient pas ce projet.
Modifications : fond retiré, taille réduite, format WebP ; la page les retourne comme dans un reflet.

- `lune.webp` : [PIA00405](https://images.nasa.gov/details/PIA00405), sonde Galileo, NASA/JPL/USGS
- `mercure.webp` : [PIA02418](https://images.nasa.gov/details/PIA02418), sonde Mariner 10, NASA/JPL/Northwestern University
- `venus.webp` : [PIA23791](https://images.nasa.gov/details/PIA23791), sonde Mariner 10, NASA/JPL-Caltech
- `mars.webp` : [PIA00407](https://images.nasa.gov/details/PIA00407), sondes Viking, NASA/JPL/USGS
- `jupiter.webp` : [PIA02873](https://images.nasa.gov/details/PIA02873), sonde Cassini, NASA/JPL/University of Arizona
- `saturne.webp` : [PIA11141](https://images.nasa.gov/details/PIA11141), sonde Cassini, NASA/JPL/Space Science Institute

## Lieux : Le ciel de Narbonne et GeoNames

La liste `PLACES`, dans `index.html`, est copiée de `lieux.js`, dans
[Le ciel de Narbonne](https://github.com/Torvast/ciel-de-narbonne) (© 2026 Torvast, licence MIT). Une partie des coordonnées
vient de [GeoNames](https://www.geonames.org/), sous licence
[Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr), arrondies au millième de degré.

## Communes et prénoms : Insee, IGN et Wikidata

`communes.txt` et `prenoms-france.txt` sont produits par les robots du projet (`outils/robots/`) à partir de données publiques, sous
[Licence Ouverte 2.0](https://www.data.gouv.fr/pages/legal/licences/etalab-2.0), compatible avec la licence CC BY-SA 4.0 du puits :

- [Fichier des prénoms](https://www.insee.fr/fr/statistiques/8595130), Insee, édition 2025, paru le 16 juillet 2026 : total des naissances et année de pointe, pour les prénoms donnés au moins 100 fois.
- [Naissances par commune](https://www.insee.fr/fr/statistiques/1893255), Insee, état civil, paru le 9 juillet 2026 : seul le classement des communes est gardé.
- [API Découpage administratif](https://www.data.gouv.fr/dataservices/api-decoupage-administratif-api-geo), Etalab, d'après l'IGN : nom et centre des communes, arrondi au dixième de degré.
- [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing), domaine public ([CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.fr)) : centre des 88 communes des collectivités d'outre-mer, relevé le 24 décembre 2026 pour Le ciel de Narbonne. L'API en plaçait certaines à plus de 100 km de leur île.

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

## Voix du puits : `voix/`

Les chuchotements et les chants viennent de deux voix de synthèse islandaises, Salka et Ugla :

- [Piper TTS (VITS) models for Talrómur1](http://hdl.handle.net/20.500.12537/312), Þorsteinn Daði Gunnarsson, Reykjavík University, 2023, licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Talrómur 1](http://hdl.handle.net/20.500.12537/104), les lectures dont elles sont tirées : Atli Þór Sigurgeirsson, Þorsteinn Daði Gunnarsson, Gunnar Thor Örnólfsson, Ragnheiður Þórhallsdóttir et Eydís Huld Magnúsdóttir, Reykjavík University, 2021, licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

Modifications : les vers ont été dits par ces voix, puis changés en chuchotements et en chants avec le vocodeur WORLD, par `outils/fabriquer-voix.py`. Ni leurs auteurs ni l'université de Reykjavík n'ont participé au puits.

## Valeurs de contrôle : `outils/references/`

Elles servent à mesurer les calculs du puits ; la page ne les charge pas.

- `horizons.json` : positions demandées à [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/)
- `eclipses-nasa.json` : extraits des catalogues d'éclipses de [Lune](https://eclipse.gsfc.nasa.gov/LEcat5/LEcatalog.html) et de [Soleil](https://eclipse.gsfc.nasa.gov/SEcat5/SEcatalog.html), « Eclipse predictions courtesy of Fred Espenak, NASA/Goddard Space Flight Center, from eclipse.gsfc.nasa.gov »
- `sphere.json` : résultats calculés avec la Swiss Ephemeris (Astrodienst) et [ERFA](https://github.com/liberfa/erfa), dont aucun code n'est repris
- `lune-meeus.json` : les 120 termes des tables 47.A et 47.B du livre de Jean Meeus, *Astronomical Algorithms*, relus dans [PyMeeus](https://github.com/architest/pymeeus), dont aucun code n'est repris

## Récits, surnoms des lunes et études : `recits.js`, `histoires-1.js`, `histoires-2.js`

Les textes sont écrits pour le puits, dans ses trois langues, et partagés sous la licence du projet. Aucun passage n'est
recopié : les pages citées sous chaque texte (Star Tales d'Ian Ridpath, NASA, l'Edda, dictionnaires de prénoms, musées, revues) ont servi à vérifier
les faits, et gardent leurs propres droits.

Les tailles des étoiles (« Face au Soleil ») sont des mesures publiées, lues dans les articles et les pages cités sous chaque étape ;
les runes de la pierre du bas de page reprennent deux vers de la Völuspá (domaine public), translittérés et dessinés pour ce site. La pierre au prénom reprend la formule de la pierre de Högby (Ög 81) et les noms de runes
du poème islandais (domaine public) ; ses couleurs suivent les analyses de Nord et al., *Fornvännen* 117 (2022), dont aucun texte n'est recopié. Les contes à colorier sont
dessinés par la page, d'après la Gylfaginning et le Skáldskaparmál (domaine public).

Les six chemins de la promenade guidée suivent des alignements connus de tous les observateurs. Ils sont dits ici avec nos
mots, comparés à Constellation Guide, Star Facts, EarthSky, NASA Night Sky Network, Wikipédia et la société astronomique
d'Afrique australe, puis recalculés d'après `ciel.json` par `outils/essais.py`.
