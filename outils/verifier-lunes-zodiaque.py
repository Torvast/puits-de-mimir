#!/usr/bin/env python3
"""Compare les pleines lunes, le zodiaque et l'ascendant d'astro.js à la Swiss Ephemeris, de 1800 à 2050.
Usage : pip install pyswisseph, puis python3 outils/verifier-lunes-zodiaque.py (demande aussi node)"""
import json, pathlib, subprocess, random
import swisseph as swe

ICI = pathlib.Path(__file__).resolve().parent.parent
random.seed(7)
dates = [random.uniform(-5364662400, 2556057600) for _ in range(1500)]
lieux = [(43.184, 3.004), (-20.879, 55.448), (64.147, -21.94), (4.61, -74.082)]
js = """const A=require('./astro.js'),[D,L]=JSON.parse(require('fs').readFileSync(0));
console.log(JSON.stringify({p:A.fullMoons(new Date('1800-01-01'),new Date('2051-01-01')).map(f=>[+f.date/1e3,f.dist,f.close,f.mag]),z:D.map(t=>A.zodiac(new Date(t*1e3))),a:D.map((t,i)=>A.angles(new Date(t*1e3),...L[i%L.length]))}))"""
r = json.loads(subprocess.run(['node', '-e', js], input=json.dumps([dates, lieux]), capture_output=True, text=True, check=True, cwd=ICI).stdout)
jd = lambda t: t / 86400 + 2440587.5
ecart = lambda a, b: abs((a - b + 180) % 360 - 180)
F = swe.FLG_MOSEPH | swe.FLG_SPEED

dt = dd = 0
for t, dist, _, _ in r['p']:
    j = jd(t)
    for _ in range(5):
        j -= ((swe.calc_ut(j, swe.MOON, F)[0][0] - swe.calc_ut(j, swe.SUN, F)[0][0]) % 360 - 180) / 12.19
    dt = max(dt, abs(j - jd(t)) * 1440); dd = max(dd, abs(swe.calc_ut(j, swe.MOON, F)[0][2] * 149597870.7 - dist))
print(f"{len(r['p'])} pleines lunes : heure à {dt:.1f} min près, distance à {dd:.0f} km près")
corps = dict(Soleil=swe.SUN, Lune=swe.MOON, Mercure=swe.MERCURY, Vénus=swe.VENUS, Mars=swe.MARS, Jupiter=swe.JUPITER, Saturne=swe.SATURN, Uranus=swe.URANUS, Neptune=swe.NEPTUNE, Pluton=swe.PLUTO)
for n, b in corps.items():
    e = signe = recul = 0
    for t, z in zip(dates, r['z']):
        v = swe.calc_ut(jd(t), b, F)[0]; w = next(x for x in z if x['name'] == n)
        e = max(e, ecart(v[0], w['lon'])); signe += int(v[0] // 30) != int(w['lon'] // 30); recul += (v[3] < 0) != w['back']
    print(f'{n:8} écart maximal {e:.3f}°, signe différent {signe} fois sur {len(dates)}, sens de marche {recul}')
for nom, k, cle in (('Ascendant', 0, 'asc'), ('Milieu du ciel', 1, 'mc')):
    e = signe = 0
    for i, t in enumerate(dates):
        v = swe.houses(jd(t), *lieux[i % 4], b'W')[1][k]; w = r['a'][i][cle]
        e = max(e, ecart(v, w)); signe += int(v // 30) != int(w // 30)
    print(f'{nom} : écart maximal {e:.3f}°, signe différent {signe} fois')
