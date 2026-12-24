/* Le cadran solaire donne-t-il l'heure ? À des dates tirées au hasard, on demande la place du Soleil à Astronomy Engine, on fait passer ses rayons
   par l'aiguille du maillage, et on regarde si le bord de l'ombre tombe sur la ligne de l'heure. On vérifie aussi que chaque pièce est fermée.
   Usage : npm install astronomy-engine, puis node outils/verifier-cadran.cjs [chemin d'une copie de la bibliothèque] */
const { readFileSync } = require('fs'), vm = require('vm'), path = require('path');
const AE = require(process.argv[2] ? path.resolve(process.argv[2]) : 'astronomy-engine'), ici = f => readFileSync(path.join(__dirname, '..', f), 'utf8');
globalThis.window = globalThis; for (const f of ['earcut.js', 'prenoms.js']) vm.runInThisContext(ici(f));
const Relief = require('../relief.js'), Astro = require('../astro.js'), D = Math.PI / 180;
let graine = 7; const hasard = () => (graine = graine * 16807 % 2147483647) / 2147483647;
/* un rayon touche-t-il un triangle ? (Möller et Trumbore) */
const touche = (o, d, [a, b, c]) => { const s = (p, q) => p.map((x, i) => x - q[i]), v = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], n = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], e = s(b, a), f = s(c, a), h = v(d, f), k = n(e, h); if (Math.abs(k) < 1e-12) return false; const g = s(o, a), u = n(g, h) / k, w = v(g, e), z = n(d, w) / k; return u >= 0 && z >= 0 && u + z <= 1 && n(f, w) / k > 1e-6; };
let essais = 0, faux = 0, ouverts = 0, pieces = 0, pire = 0, eq = 0;
for (let i = 0; i < 4000; i++) { /* l'équation du temps d'astro.js */
  const t = new Date(Date.UTC(1950, 0, 1) + hasard() * 100 * 31557600e3), H = AE.HourAngle(AE.Body.Sun, t, new AE.Observer(0, 0, 0)), v = ((H + 12 - (t / 36e5) % 24 + 36) % 24 - 12) * 60; eq = Math.max(eq, Math.abs(v - Astro.equation(t)));
}
/* au sol, puis au mur, façade par façade */
const cas = [];
for (const lat of [-77, -54.8, -34, -23, -20.9, -12.8, -4, 0, 4.6, 14.7, 19.9, 20.1, 28, 37.4, 43.2, 48.9, 58, 64.1, 69.6, 78.2, 89]) for (const decal of [0, .8, 1.84, -.61]) cas.push({ lat, decal });
for (const lat of [-54.8, -34, -20.9, -4, 0, 14.7, 28, 43.2, 48.9, 60, 69.6]) for (let mur = 0; mur < 360; mur += 15) cas.push({ lat, decal: .8, mur });
const bilan = {};
for (const { lat, decal, mur } of cas) {
  const P = Relief.cadran({ lat, decal, mur }), ici = bilan[mur === undefined ? 'au sol' : 'au mur'] ??= { n: 0, pire: 0, vides: 0 }, sud = lat < 0 ? -1 : 1, aiguille = P.tri.filter((t, i) => P.part[i] === 2), bords = new Map(), id = p => p.map(Math.fround).join(); pieces++;
  for (const t of P.tri) for (let i = 0; i < 3; i++) { const k = id(t[i]) + '|' + id(t[(i + 1) % 3]); bords.set(k, (bords.get(k) || 0) + 1); }
  for (const [k, n] of bords) { const [a, b] = k.split('|'); if (n !== 1 || bords.get(b + '|' + a) !== 1) { ouverts++; console.log('mal fermé', lat, decal, k, n, bords.get(b + '|' + a)); break; } }
  if (mur !== undefined && P.lignes.length < 3) { ici.vides++; continue; }
  if (P.lignes.length < (mur === undefined ? 5 : 3)) { faux++; console.log('trop peu de lignes', lat, decal); }
  for (let essai = 0; essai < 60; essai++) {
    const l = P.lignes[Math.floor(hasard() * P.lignes.length)], jour = Date.UTC(2026, 0, 1) + Math.floor(hasard() * 3653) * 864e5;
    /* longitude 0 : la montre lit « h » quand le temps moyen vaut h - decal ; on retire l'équation du temps, comme le dit la page */
    let t = jour + (l.h - decal) * 36e5; for (let k = 0; k < 3; k++) t = jour + (l.h - decal) * 36e5 - Astro.equation(new Date(t)) * 6e4;
    const o = new AE.Observer(lat, 0, 0), q = AE.Equator(AE.Body.Sun, new Date(t), o, true, true), s = AE.Horizon(new Date(t), o, q.ra, q.dec); if (s.altitude < 6) continue;
    const soleil = mur !== undefined ? P.plat([Math.sin(s.azimuth * D) * Math.cos(s.altitude * D), Math.cos(s.azimuth * D) * Math.cos(s.altitude * D), Math.sin(s.altitude * D)]) : [Math.sin(s.azimuth * D) * Math.cos(s.altitude * D) * sud, Math.cos(s.azimuth * D) * Math.cos(s.altitude * D) * sud, Math.sin(s.altitude * D)];
    if (mur !== undefined && soleil[2] < .15) continue; /* le Soleil est derrière le mur, ou le frôle */
    if (P.polaire && soleil[2] - soleil[1] * P.pente < .1) continue; /* trop rasant pour la table */
    /* sur la ligne, assez près de son départ pour que l'aiguille y porte son ombre : de part et d'autre, l'un des deux points est à l'ombre, l'autre au Soleil */
    const [a, b] = [l.a, l.b], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], sol = (x, y) => [x, y, P.socle + (P.pente ? (y + P.haut / 2) * P.pente : 0)];
    /* on garde l'endroit de la ligne où le bord est le plus net : ailleurs, l'ombre peut être celle du bout de l'aiguille */
    let mieux = null;
    for (const part of [.25, .4, .55, .7, .85]) {
      const x = a[0] + u[0] * L * part, y = a[1] + u[1] * L * part, ombre = (e, q = 0) => aiguille.some(t => touche(sol(x - u[1] * e + u[0] * q, y + u[0] * e + u[1] * q), soleil, t)), bas = -2.5, haut = 2.5, g = ombre(bas), d = ombre(haut);
      if (g === d) continue;
      let m = bas, n = haut; for (let k = 0; k < 20; k++) { const z = (m + n) / 2; if (ombre(z) === g) m = z; else n = z; }
      if (ombre(m - .1, 2) !== g || ombre(m + .1, 2) === g) continue; /* ce bord-là coupe la ligne au lieu de la longer : c'est le bout de l'aiguille */
      /* l'écart, converti en minutes par la distance à la ligne voisine */
      const v = P.lignes.reduce((p, q) => q !== l && Math.abs(q.h - l.h) !== 12 && Math.abs(q.h - l.h) < Math.abs(p.h - l.h) ? q : p, { h: 1e9 }), large = Math.abs((v.a[0] + (v.b[0] - v.a[0]) * part - x) * u[1] - (v.a[1] + (v.b[1] - v.a[1]) * part - y) * u[0]) / Math.abs(v.h - l.h), min = Math.abs(m) / large * 60;
      if (mieux === null || min < mieux) mieux = min;
    }
    if (mieux !== null) { essais++; ici.n++; ici.pire = Math.max(ici.pire, mieux); pire = Math.max(pire, mieux); if (mieux > 2) { faux++; if (faux < 12) console.log('écart', lat, decal, mur, l.h, new Date(t).toISOString(), mieux.toFixed(1), 'min'); } }
  }
}
console.log(`équation du temps : ${(eq * 60).toFixed(1)} s d'écart au plus`);
for (const [k, v] of Object.entries(bilan)) console.log(`${k} : ${v.n} heures lues, ${v.pire.toFixed(2)} minute d'écart au plus${v.vides ? `, ${v.vides} façades sans assez de Soleil` : ''}`);
console.log(`${pieces} cadrans, ${ouverts} mal fermés ; ${essais} heures lues sur l'ombre, ${pire.toFixed(2)} minute d'écart au plus, ${faux} en défaut`); process.exit(faux || ouverts ? 1 : 0);
