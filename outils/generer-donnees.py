"""Régénère ciel.json.

Usage : python3 outils/generer-donnees.py hygdata_v41.csv dossier-data-de-d3-celestial
Sources : https://github.com/astronexus/HYG-Database et https://github.com/ofrohn/d3-celestial
"""
import csv, json, os, sys

NOMS = {"Betelgeuse": "Bételgeuse", "Vega": "Véga", "Altair": "Altaïr", "Aldebaran": "Aldébaran",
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
stars = []
for r in csv.DictReader(open(hyg, encoding="utf-8")):
    if r["id"] == "0" or r["comp_primary"] != r["id"]:
        continue  # ni le Soleil, ni les compagnons d'étoiles doubles
    mag, dec, parsecs = float(r["mag"]), float(r["dec"]), float(r["dist"])
    if mag > 6:
        continue  # invisible à l'œil nu
    al = round(parsecs * 3.26156, 1) if parsecs < 99999 else 0  # 0 : distance inconnue
    stars.append([round(float(r["ra"]) * 15, 3), round(dec, 3), round(mag, 2), round(float(r["ci"] or .5), 2),
                  al, r["con"], NOMS.get(r["proper"], r["proper"]), designation(r)])
stars.sort(key=lambda s: s[2])
lines = {}
for f in lire("constellations.lines.json"):
    lines.setdefault(f["id"].rstrip("12"), []).extend(
        [[round(a, 2), round(b, 2)] for a, b in trace] for trace in f["geometry"]["coordinates"])

sortie = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "ciel.json")
json.dump({"stars": stars, "lines": lines, "con": con}, open(sortie, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(stars), "étoiles")
