/* Les calculs d'astro.js face à des références gardées ici, sans réseau ni bibliothèque : JPL Horizons, catalogues d'éclipses de la NASA,
   Swiss Ephemeris, ERFA et le livre de Meeus. Chaque mesure a sa limite ; un dépassement est nommé, et le programme rend un code d'erreur.
   Les limites sont posées juste au-dessus de l'écart mesuré le 27/12/2026 : ne pas les relever sans avoir compris pourquoi.
   Usage : node outils/verifier-calculs.cjs [un autre astro.js, pour comparer] */
const path = require('path'), FICHIER = path.resolve(process.argv[2] || path.join(__dirname, '../astro.js')), A = require(FICHIER);
const [H, N, S] = ['horizons', 'eclipses-nasa', 'sphere'].map(f => require(`./references/${f}.json`));
const R = Math.PI / 180, jour = jd => new Date(Math.round((jd - 2440587.5) * 864e5)), tour = x => Math.abs(((x + 540) % 360 + 360) % 360 - 180), iso = t => new Date(t).toISOString().slice(0, 16);
const vec = (az, alt) => [Math.cos(alt * R) * Math.cos(az * R), Math.cos(alt * R) * Math.sin(az * R), Math.sin(alt * R)];
const angle = (a, b) => { const p = vec(...a), q = vec(...b); return 2 * Math.asin(Math.min(1, Math.hypot(...p.map((x, i) => x - q[i])) / 2)) / R; };
let defauts = 0, n = 0;
/* le pire de chaque série, comparé à sa limite ; NaN compte comme un défaut */
function juge(titre, l, limite, unite) {
  n += l.length; const faux = l.filter(([e]) => !(e <= limite)), pire = l.reduce((m, x) => !(x[0] <= m[0]) ? x : m, [-1, 'rien à mesurer']);
  if (!l.length) faux.push(pire); defauts += faux.length;
  console.log(`${faux.length ? 'ÉCHEC ' : 'ok    '}${titre} : ${l.length} mesures, ${(+pire[0]).toFixed(3)} ${unite} au plus (limite ${limite}), ${pire[1]}`);
  faux.slice(0, 5).forEach(([e, ou]) => console.log(`        ${ou} : ${(+e).toFixed(3)} ${unite}`));
}

console.log('— Positions vues du sol, JPL Horizons, de 1800 à 2050');
/* Jupiter et Saturne s'attirent : les éléments moyens de Standish l'ignorent, d'où leur écart */
const LIM = { Soleil: [.006, .006], Lune: [.013], Mercure: [.03, .025], Vénus: [.03, .025], Mars: [.045, .045], Jupiter: [.12, .12], Saturne: [.22, .22], Uranus: [0, .045], Neptune: [0, .025], Pluton: [0, .025] };
for (const [nom, l] of Object.entries(H.astres)) {
  const [la, lo] = H.lieux[H.lieu[nom]], ciel = [], zod = [];
  for (const [jd, az, alt, lon] of l) {
    const d = jour(jd), P = A.at(d, la, lo), o = nom === 'Soleil' ? P.sun : nom === 'Lune' ? P.moon : P.planets.find(p => p.name === nom);
    if (o) ciel.push([angle([az, alt], [o.az, o.alt]), iso(d)]);
    if (nom !== 'Lune') zod.push([tour(A.zodiac(d).find(z => z.name === nom).lon - lon), iso(d)]);
  }
  if (LIM[nom][0]) juge(`${nom}, azimut et hauteur (${H.lieu[nom]})`, ciel, LIM[nom][0], '°');
  if (LIM[nom][1]) juge(`${nom}, longitude`, zod, LIM[nom][1], '°');
}
/* au-delà du présent, personne ne connaît la rotation de la Terre : Horizons garde sa dernière valeur, on ne compare que le passé */
juge('Temps terrestre moins temps universel, 1800 à 2026', H.astres.Soleil.filter(l => l[0] < 2461402).map(l => [Math.abs(A.deltaT(jour(l[0])) - l[5]), iso(jour(l[0]))]), 1.6, 's');

console.log('— Lune, le même calcul que dans le livre de Meeus');
/* les 120 termes, un par un : l'exemple 47.a ne voit pas une faute sur le dernier chiffre, ni l'oubli de certaines lignes. L'ordre ne compte pas, un doublon si */
{ const src = require('fs').readFileSync(FICHIER, 'utf8'), livre = require('./references/lune-meeus.json');
  for (const [nom, titre, table] of [['ML', 'longitude et distance', livre.longitude_distance], ['MB', 'latitude', livre.latitude]]) {
    const ici = JSON.parse(new RegExp(`const ${nom} = (\\[\\[[\\s\\S]*?\\]\\]);`).exec(src)[1]).map(String), la = table.map(String);
    juge(`Table de la Lune, ${titre}, terme à terme`, [...la.map(t => [ici.filter(x => x === t).length === 1 ? 0 : 1, `terme du livre ${t}`]), ...ici.map(t => [la.includes(t) ? 0 : 1, `terme d'astro.js ${t}`])], 0, 'erreur');
  } }
/* Astronomical Algorithms, exemple 47.a : le 12 avril 1992 à 0 h TD */
{ const t = jour(2448724.5 - A.deltaT(jour(2448724.5)) / 86400), z = A.zodiac(t).find(x => x.name === 'Lune');
  juge('Longitude et latitude de l\'exemple 47.a', [[tour(z.lon - 133.162655), 'longitude'], [Math.abs(z.lat + 3.229126), 'latitude']], .0001, '°');
  juge('Distance de l\'exemple 47.a', [[Math.abs(A.at(t, 0, 0).moon.dist - 368409.7), 'distance']], .1, 'km'); }
juge('Prochaines éclipses vues de Narbonne', [[Math.abs(A.nextSolar(new Date('2026-12-26'), 43.184, 3.005).max - Date.parse('2027-08-02T09:00Z')) / 6e4, 'Soleil, 2 août 2027'], [Math.abs(A.nextEclipse(new Date('2026-12-26'), 43.184, 3.005).peak - Date.parse('2028-01-12T04:13Z')) / 6e4, 'Lune, 12 janvier 2028']], 2, 'min');

console.log('— Étoiles et angles du thème');
juge('Précession, jusqu\'aux étoiles polaires', S.etoiles.map(([jd, nom, ra, dec, az, alt]) => { const h = A.at(jour(jd), 43.184, 3.004).altaz(ra, dec); return [angle([az, alt], [h.az, h.alt]), `${nom} ${iso(jour(jd))}`]; }), .001, '°');
const ang = S.angles.map(([t, la, lo, asc, mc]) => ({ q: A.angles(new Date(t), la, lo), t, la, lo, asc, mc }));
/* au-delà de 66°, l'ascendant court très vite à certaines heures : le même petit écart d'heure y compte davantage */
juge('Ascendant entre les cercles polaires', ang.filter(x => Math.abs(x.la) < 66).map(x => [tour(x.q.asc - x.asc), `${iso(x.t)} à ${x.la}°`]), .06, '°');
juge('Ascendant au-delà des cercles polaires', ang.filter(x => Math.abs(x.la) > 66).map(x => [tour(x.q.asc - x.asc), `${iso(x.t)} à ${x.la}°`]), .06, '°');
juge('Milieu du ciel', ang.map(x => [tour(x.q.mc - x.mc), iso(x.t)]), .01, '°');
juge('L\'ascendant est à l\'est, sur l\'horizon', ang.map(x => { const h = A.at(new Date(x.t), x.la, x.lo).ecliptic(x.q.asc); return [h.az > 180 ? 180 : Math.abs(h.alt), `${iso(x.t)} à ${x.la}°`]; }), .001, '°');

console.log('— Éclipses de Lune, catalogue de la NASA');
/* la NASA donne le temps terrestre : on retire notre propre ΔT, pour ne juger que la géométrie */
const L = N.lune.map(([td, , nature, pen, mag]) => { const t = Date.parse(td) - A.deltaT(new Date(td)) * 1e3, f = A.fullMoons(new Date(t - 2 * 864e5), new Date(t + 2 * 864e5))[0]; return { td, nature, pen, mag, t, f }; });
juge('Heure du maximum', L.map(x => [Math.abs(x.f.peak - x.t) / 1e3, x.td]), 55, 's');
juge('Part du diamètre dans l\'ombre', L.map(x => [Math.abs(x.f.mag - x.mag), x.td]), .009, 'diamètre');
juge('Part du diamètre dans la pénombre', L.map(x => [Math.abs(x.f.pen - x.pen), x.td]), .01, 'diamètre');
/* tout près d'une limite, la réponse dépend de la convention choisie pour le bord flou de l'ombre */
const nat = L.filter(x => Math.min(Math.abs(x.mag), Math.abs(x.mag - 1)) > .007).map(x => [(x.f.mag >= 1 ? 'T' : x.f.mag > 0 ? 'P' : 'N') === x.nature ? 0 : 1, x.td]);
juge(`Nature (${L.length - nat.length} cas à moins de 0,007 d'une limite mis à part)`, nat, 0, 'erreur');

console.log('— Éclipses de Soleil, catalogue de la NASA');
/* le lieu de la NASA est arrondi au degré : on cherche l'axe de l'ombre tout près */
const loin = (t, a, b) => { const q = A.solar(new Date(t), a, b); return q.sep * R * 1737.9 / Math.sin(q.rm * R); };
const E = N.soleil.map(([td, , nature, rapport, la0, lo0, duree]) => {
  const t = Date.parse(td) - A.deltaT(new Date(td)) * 1e3, k = 1 / Math.max(.05, Math.cos(la0 * R)), f = (a, b) => A.solar(new Date(t), a, b).sep; let la = la0, lo = lo0, v = f(la, lo);
  for (let pas = .5, i = 0; pas > 1e-4 && i < 80; i++) { let mieux = false; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = Math.max(-89.99, Math.min(89.99, la + x * pas)), b = lo + y * pas * k, w = f(a, b); if (w < v) { v = w; la = a; lo = b; mieux = true; } } if (!mieux) pas /= 2; }
  const q = A.solar(new Date(t), la, lo), dans = x => { const z = A.solar(new Date(x), la, lo); return z.total || z.ring; };
  const bord = s => { let u = 0, w = 9e5; for (let i = 0; i < 22; i++) { const m = (u + w) / 2; if (dans(t + s * m)) u = m; else w = m; } return u; };
  return { td, nature, rapport, duree, loin: loin(t, la0, lo0), q, dit: q.total ? 'T' : q.ring ? 'A' : 'P', d: (bord(1) + bord(-1)) / 1e3 };
});
/* un demi-degré d'arrondi dans chaque sens fait déjà 79 km ; on mesure en travers de l'axe, car un Soleil bas étire l'ombre au sol */
juge('Distance entre l\'axe de l\'ombre et le lieu arrondi de la NASA', E.map(x => [x.loin, x.td]), 90, 'km');
juge('Rapport des diamètres', E.map(x => [Math.abs(x.q.rm / x.q.rs - x.rapport), x.td]), .002, '');
juge('Durée au centre', E.filter(x => Math.abs(x.rapport - 1) > .002).map(x => [Math.abs(x.d - x.duree), x.td]), 5, 's');
const nets = E.filter(x => x.nature !== 'H' && Math.abs(x.rapport - 1) > .0005);
juge(`Totale ou annulaire (${E.length - nets.length} éclipses mixtes ou à la limite mises à part)`, nets.map(x => [x.dit === x.nature ? 0 : 1, x.td]), 0, 'erreur');

console.log('— Hors du domaine annoncé (1800 à 2050) : la page le refuse, mais le calcul ne doit jamais casser');
const nombres = o => Object.values(o).every(v => typeof v === 'number' ? isFinite(v) : v && typeof v === 'object' && !(v instanceof Date) ? nombres(v) : true);
juge('Que des nombres', [-1e13, -6.5e12, 2.6e12, 5e12].flatMap(t => [[90, 0], [-90, 0], [0, 180]].map(([la, lo]) => [nombres(A.at(new Date(t), la, lo)) && nombres(A.zodiac(new Date(t))) && nombres(A.angles(new Date(t), la, lo)) ? 0 : 1, `${iso(t)} à ${la}°`])), 0, 'erreur');

console.log(`${n} mesures, ${defauts} au-delà de leur limite`);
process.exit(defauts ? 1 : 0);
