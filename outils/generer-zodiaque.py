#!/usr/bin/env python3
"""Régénère la table VRAI de zodiaque.js : quelle constellation (limites officielles de l'UAI) se trouve le long de l'écliptique.
Une ligne par demi-degré de latitude, de -9 à 9 ; chaque entrée : longitude J2000 où commence la constellation.
Usage : pip install ephem, puis python3 outils/generer-zodiaque.py"""
import math, pathlib, re, ephem

E = math.radians(23.4392911)
def quoi(lon, lat):
    l, b = math.radians(lon), math.radians(lat)
    d = math.asin(math.sin(b) * math.cos(E) + math.cos(b) * math.sin(E) * math.sin(l))
    a = math.atan2(math.sin(l) * math.cos(E) - math.tan(b) * math.sin(E), math.cos(l)) % (2 * math.pi)
    return ephem.constellation((a, d))[0]

lignes = []
for i in range(37):
    lat, avant, ligne = -9 + i / 2, None, []
    for j in range(3600):
        c = quoi(j / 10 + .05, lat)
        if c != avant: ligne.append(f'{c}{j / 10:g}'); avant = c
    lignes.append(' '.join(ligne))
f = pathlib.Path(__file__).resolve().parent.parent / 'zodiaque.js'
s = f.read_text()
f.write_text(re.sub(r'const VRAI = `[^`]*`', 'const VRAI = `' + '\n'.join(lignes) + '`', s))
print(len('\n'.join(lignes)), 'caractères ; sur l\'écliptique :', lignes[18])
