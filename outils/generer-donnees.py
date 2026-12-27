"""Régénère ciel.json.

Usage : python3 outils/generer-donnees.py hygdata_v41.csv dossier-data-de-d3-celestial
Sources : HYG Database (la 4.1 est sur https://github.com/astronexus/HYG-Database ; les versions suivantes, sur https://codeberg.org/astronexus/hyg)
et https://github.com/ofrohn/d3-celestial
"""
import csv, json, os, sys

NOMS = {"Barnard's Star": "Étoile de Barnard", "Luyten's Star": "Étoile de Luyten", "Kapteyn's Star": "Étoile de Kapteyn", "Van Maanen's Star": "Étoile de Van Maanen",
        "Betelgeuse": "Bételgeuse", "Vega": "Véga", "Altair": "Altaïr", "Aldebaran": "Aldébaran", "Antares": "Antarès",
        "Regulus": "Régulus", "Polaris": "Étoile Polaire", "Rigil Kentaurus": "Alpha du Centaure"}
GREC = dict(zip("Alp Bet Gam Del Eps Zet Eta The Iot Kap Lam Mu Nu Xi Omi Pi Rho Sig Tau Ups Phi Chi Psi Ome".split(), "αβγδεζηθικλμνξοπρστυφχψω"))


def designation(r):
    """κ¹ Cet, 44 Boo ou, à défaut, HR 1234."""
    lettre, _, rang = r["bayer"].partition("-")
    if lettre in GREC:
        return GREC[lettre] + rang.translate(str.maketrans("123456789", "¹²³⁴⁵⁶⁷⁸⁹")) + " " + r["con"]
    return f'{r["flam"]} {r["con"]}' if r["flam"] else f'HR {r["hr"]}' if r["hr"] else ""


hyg, celestial = sys.argv[1:3]
lire = lambda nom: json.load(open(os.path.join(celestial, nom), encoding="utf-8"))["features"]

con = {c["id"].rstrip("12"): c["properties"]["fr"] for c in lire("constellations.json")}
con["Eri"] = "Éridan"
ES = dict(m.split(":") for m in """And:Andrómeda Ant:Máquina_Neumática Aps:Ave_del_Paraíso Aqr:Acuario Aql:Águila Ara:Altar Ari:Aries Aur:Auriga Boo:Boyero Cae:Cincel Cam:Jirafa
Cnc:Cáncer CVn:Lebreles CMa:Can_Mayor CMi:Can_Menor Cap:Capricornio Car:Quilla Cas:Casiopea Cen:Centauro Cep:Cefeo Cet:Ballena Cha:Camaleón Cir:Compás Col:Paloma
Com:Cabellera_de_Berenice CrA:Corona_Austral CrB:Corona_Boreal Crv:Cuervo Crt:Copa Cru:Cruz_del_Sur Cyg:Cisne Del:Delfín Dor:Dorada Dra:Dragón Equ:Caballo_Menor Eri:Erídano
For:Horno Gem:Géminis Gru:Grulla Her:Hércules Hor:Reloj Hya:Hidra Hyi:Hidra_Austral Ind:Indio Lac:Lagarto Leo:Leo LMi:León_Menor Lep:Liebre Lib:Libra Lup:Lobo Lyn:Lince
Lyr:Lira Men:Mesa Mic:Microscopio Mon:Unicornio Mus:Mosca Nor:Regla Oct:Octante Oph:Ofiuco Ori:Orión Pav:Pavo Peg:Pegaso Per:Perseo Phe:Fénix Pic:Pintor Psc:Piscis
PsA:Pez_Austral Pup:Popa Pyx:Brújula Ret:Retículo Sge:Flecha Sgr:Sagitario Sco:Escorpio Scl:Escultor Sct:Escudo Ser:Serpiente Sex:Sextante Tau:Tauro Tel:Telescopio
Tri:Triángulo TrA:Triángulo_Austral Tuc:Tucán UMa:Osa_Mayor UMi:Osa_Menor Vel:Vela Vir:Virgo Vol:Pez_Volador Vul:Zorra""".split())
ES = {k: v.replace("_", " ") for k, v in ES.items()}
en = {c["id"].rstrip("12"): c["properties"]["en"] for c in lire("constellations.json")}
stars = []
# β Phe : inconnue dans la 4.1, donnée par la 4.4 (56,7 parsecs) ; α Cyg (Deneb) : 622 parsecs, étude de 2026 fondée sur Gaia
DISTANCES = {"β Phe": 184.9, "α Cyg": 2029}
for r in csv.DictReader(open(hyg, encoding="utf-8")):
    if r["id"] == "0" or r["comp_primary"] != r["id"]:
        continue  # ni le Soleil, ni les compagnons d'étoiles doubles
    mag, dec, parsecs = float(r["mag"]), float(r["dec"]), float(r["dist"])
    if mag > 6:
        continue  # invisible à l'œil nu
    al = round(parsecs * 3.26156, 2) if parsecs < 99999 else 0  # 0 : distance inconnue
    stars.append([round(float(r["ra"]) * 15, 3), round(dec, 3), round(mag, 2), round(float(r["ci"] or .5), 2),
                  al, r["con"], NOMS.get(r["proper"], r["proper"]), designation(r)])
# étoiles proches, trop faibles pour l'œil : elles donnent une étoile aux années récentes
near, par_al = [], {}
faibles = [r for r in csv.DictReader(open(hyg, encoding="utf-8"))
           if r["id"] != "0" and r["comp_primary"] == r["id"] and float(r["mag"]) > 6 and float(r["dist"]) * 3.26156 < 42
           and r["gl"] and (r["hip"] or r["proper"])]
for r in sorted(faibles, key=lambda r: float(r["mag"])):
    al = float(r["dist"]) * 3.26156
    par_al[int(al * 2)] = par_al.get(int(al * 2), 0) + 1
    if par_al[int(al * 2)] <= 8:  # les huit plus brillantes par demi-année-lumière
        near.append([round(float(r["ra"]) * 15, 3), round(float(r["dec"]), 3), round(float(r["mag"]), 2), round(float(r["ci"] or 1.5), 2),
                     round(al, 2), r["con"], NOMS.get(r["proper"], r["proper"]), r["gl"].replace("Gl ", "Gliese ")])
for s in stars:
    s[4] = s[4] or DISTANCES.get(s[7], 0)
stars.sort(key=lambda s: s[2])
lines = {}
for f in lire("constellations.lines.json"):
    lines.setdefault(f["id"].rstrip("12"), []).extend(
        [[round(a, 2), round(b, 2)] for a, b in trace] for trace in f["geometry"]["coordinates"])

sortie = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "ciel.json")
# les licences voyagent avec le fichier : le texte de d3-celestial est repris de LICENCES-TIERCES.md
credits = open(os.path.join(os.path.dirname(sortie), "LICENCES-TIERCES.md"), encoding="utf-8").read()
bsd = credits.split("```text\nCopyright (c) 2015, Olaf Frohn")[1].split("\n```")[0]
notice = ["stars, near: adapted from the HYG Database 4.1 by astronexus, https://codeberg.org/astronexus/hyg, CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0/. This file is shared under the same licence.",
          "lines, con, en: from d3-celestial, https://github.com/ofrohn/d3-celestial, BSD 3-Clause:", "Copyright (c) 2015, Olaf Frohn" + bsd]
json.dump({"licences": notice, "stars": stars, "near": near, "lines": lines, "con": con, "en": en, "es": ES}, open(sortie, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(stars), "étoiles,", len(near), "étoiles proches")
