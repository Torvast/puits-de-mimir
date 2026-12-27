/* Compare les éclipses d'astro.js à Astronomy Engine, de 1900 à 2050. Un écart trop grand rend un code d'erreur.
   Usage : npm install astronomy-engine, puis node outils/verifier-eclipses.cjs [chemin d'une copie de la bibliothèque] */
const A = require(process.argv[2] ? require('path').resolve(process.argv[2]) : 'astronomy-engine'), P = require('../astro.js');
let e = A.SearchLunarEclipse(new Date('1900-01-01')), n = 0, kinds = 0, dt = 0;
while (e.peak.date < new Date('2050-01-01')) {
  /* cherche le maximum d'astro.js autour de celui de la référence */
  let t = +e.peak.date, best = [t, 9];
  for (let o = -40; o <= 40; o += .5) { const s = P.shadow(new Date(t + o * 6e4)).sep; if (s < best[1]) best = [t + o * 6e4, s]; }
  const u = P.shadow(new Date(best[0])), kind = u.mag >= 1 ? 'total' : u.mag > 0 ? 'partial' : 'penumbral';
  n++; if (kind === e.kind) kinds++; else console.log('nature différente', e.peak.date.toISOString(), e.kind, kind, u.mag.toFixed(3));
  dt = Math.max(dt, Math.abs(best[0] - t) / 6e4);
  e = A.NextLunarEclipse(e.peak);
}
console.log(`${n} éclipses, ${kinds} de même nature, écart maximal sur l'heure du maximum : ${dt.toFixed(1)} min`);
/* une seule nature peut différer : le 29 septembre 2042, la Lune frôle l'ombre à 0,003 diamètre près */
const bon = n === 343 && kinds >= 342 && dt <= 1; if (!bon) console.log('ÉCHEC : on attend 343 éclipses, 342 de même nature au moins et 1 minute au plus'); process.exit(bon ? 0 : 1);
