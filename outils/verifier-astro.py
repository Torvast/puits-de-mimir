"""Compare astro.js à PyEphem : 10 astres, 5 lieux, 10 dates de 1800 à 2050. Un écart au-dessus de sa limite rend un code d'erreur.

Usage : pip install ephem, puis python3 outils/verifier-astro.py (Node.js requis)
"""
import json, math, os, subprocess, sys
import ephem

ICI = os.path.dirname(os.path.abspath(__file__))
LIEUX = [("Narbonne", 43.184, 3.004), ("Tromsø", 69.649, 18.956), ("Tokyo", 35.677, 139.65), ("Ushuaïa", -54.807, -68.304), ("Nairobi", -1.286, 36.817)]
DATES = ["1800-01-02T03:00:00Z", "1839-08-19T12:00:00Z", "1891-03-15T00:00:00Z", "1944-06-06T03:00:00Z", "1986-04-11T22:00:00Z", "2000-01-01T12:00:00Z", "2026-06-10T21:00:00Z", "2026-12-24T01:28:00Z", "2027-08-02T10:07:00Z", "2049-10-05T03:00:00Z"]
ETOILES = {"Sirius": (101.287, -16.716), "Capella": (79.172, 45.998), "Vega": (279.235, 38.784)}
# en degrés, posées juste au-dessus de l'écart mesuré le 27/12/2026
LIMITES = {"Sun": .01, "Moon": .025, "Mercure": .035, "Vénus": .04, "Mars": .06, "Jupiter": .18, "Saturne": .24, "Sirius": .09, "Capella": .04, "Vega": .04}
NOMS = {"Mercure": "Mercury", "Vénus": "Venus", "Mars": "Mars", "Jupiter": "Jupiter", "Saturne": "Saturn"}
JS = """const A=require(process.argv[1]),[L,D,E]=JSON.parse(process.argv[2]);
console.log(JSON.stringify(L.map(([,la,lo])=>D.map(d=>{const a=A.at(new Date(d),la,lo),o={Sun:a.sun,Moon:a.moon};
for(const p of a.planets)o[p.name]=p;for(const k in E)o[k]=a.altaz(...E[k]);return o}))))"""
sortie = subprocess.run(["node", "-e", JS, os.path.join(ICI, "..", "astro.js"), json.dumps([LIEUX, DATES, ETOILES])],
                        capture_output=True, text=True, check=True).stdout
pire, n = {}, 0
for (_, la, lo), par_date in zip(LIEUX, json.loads(sortie)):
    for d, astres in zip(DATES, par_date):
        obs = ephem.Observer()
        obs.lat, obs.lon, obs.pressure, obs.date = str(la), str(lo), 0, d[:-1].replace("-", "/").replace("T", " ")
        for nom, v in astres.items():
            e = ephem.star(nom) if nom in ETOILES else getattr(ephem, NOMS.get(nom, nom))()
            e.compute(obs)
            ecart = math.degrees(ephem.separation((math.radians(v["az"]), math.radians(v["alt"])), (e.az, e.alt)))
            pire[nom], n = max(pire.get(nom, 0), ecart), n + 1
for nom, e in sorted(pire.items(), key=lambda x: -x[1]):
    print(f"{'ok   ' if e <= LIMITES[nom] else 'ÉCHEC'} {nom:8} {e:.3f}° (limite {LIMITES[nom]}°)")
print(f"{n} positions, écart maximal {max(pire.values()):.3f}°")
sys.exit(any(not e <= LIMITES[nom] for nom, e in pire.items()))
