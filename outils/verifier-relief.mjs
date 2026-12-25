/* Vérifie que les pièces en runes sont imprimables, pour des centaines de prénoms du dictionnaire, le huit des deux puits et des cadrans de tous les pays : maillage fermé, bien orienté, sans triangle plat, cotes tenues.
   Usage : node outils/verifier-relief.mjs [un prénom sur combien, 12 par défaut] */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
globalThis.window = globalThis;
const ici = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
for (const f of ['earcut.js', 'prenoms.js']) vm.runInThisContext(ici(f));
const Relief = vm.runInThisContext(ici('relief.js') + ';Relief');
const noms = [...new Set(ici('prenoms-france.txt').split('\n').map(l => l.split(' ')[0]).filter(Boolean))], un = +process.argv[2] || 12;
let n = 0, defauts = 0; const vus = new Set();
for (const nom of [...noms.filter((_, i) => i % un === 0), 'io', 'marie-antoinette-de-lorraine', ...'futhrkniastbml']) {
  const l = Prenoms.runes(nom), cle = l.join(); if (!l.length || vus.has(cle)) continue; vus.add(cle);
  for (const forme of Object.keys(Relief.FORMES)) {
    const P = Relief.piece(l, forme), A = new Map(), id = p => p.map(x => Math.fround(x)).join(); let plats = 0, volume = 0;
    for (const t of P.tri) {
      const k = t.map(id); if (new Set(k).size < 3) plats++;
      for (let i = 0; i < 3; i++) { const e = k[i] + '|' + k[(i + 1) % 3]; A.set(e, (A.get(e) || 0) + 1); }
      const [a, b, c] = t; volume += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
    }
    let ouvert = 0; for (const [e, k] of A) { const [a, b] = e.split('|'); if (k !== 1 || A.get(b + '|' + a) !== 1) ouvert++; }
    n++; if (ouvert || plats || !(volume > 0) || P.long > Relief.FORMES[forme].max + .01 || P.trait < 1.19) { defauts++; console.log('DÉFAUT', nom, forme, { ouvert, plats, volume: volume.toFixed(0), long: P.long.toFixed(1), trait: P.trait.toFixed(2) }); }
  }
}
/* le cadran solaire, tous les quatre degrés : cadran() refuse lui-même une pièce ouverte */
for (let lat = -88; lat < 90; lat += 4) for (const decal of [0, 1.8]) { n++; try { if (Relief.cadran({ lat, decal }).lignes.length < 5) throw Error('trop peu de lignes'); } catch (e) { defauts++; console.log('DÉFAUT cadran', lat, decal, e.message); } }
/* et au mur, façade par façade ; à moins de trois heures lisibles, la page refuse d'elle-même */
for (let lat = -60; lat <= 72; lat += 12) for (let mur = 0; mur < 360; mur += 20) { n++; try { Relief.cadran({ lat, decal: .8, mur }); } catch (e) { defauts++; console.log('DÉFAUT cadran mural', lat, mur, e.message); } }
/* le huit qui relie deux puits, avec des ciels tirés au hasard, toujours les mêmes : huit() refuse lui-même une pièce ouverte ou des runes trop petites */
{ let g = 5; const h = () => (g = g * 16807 % 2147483647) / 2147483647, points = () => Array.from({ length: 60 }, (_, i) => { const a = h() * 7, r = Math.sqrt(h()) * .97; return { x: r * Math.cos(a), y: r * Math.sin(a), r: 1 - i / 60 }; }), ciel = () => [{ ...points()[0], r: 1, soleil: true }, { ...points()[0], r: 1, lune: true }, ...points()];
  for (const [a, b] of [['Léa', 'Tom'], ['Io', 'Marie-Antoinette'], ['Fatoumata', 'Maximilien'], ['Zoé', 'Ada'], ['Jean-Baptiste', 'Björk'], ['Marguerite', 'Hugo']]) for (const large of [150, 200]) { n++; try { const P = Relief.huit({ noms: [Prenoms.runes(a), Prenoms.runes(b)], astres: [ciel(), ciel()], large }); if (P.long !== large || P.trait < 1.09) throw Error('cotes'); } catch (e) { defauts++; console.log('DÉFAUT huit', a, b, large, e.message); } }
  /* la même figure en veilleuse : façade, boîte et pied, qui doivent aussi s'emboîter */
  for (const large of [150, 200]) for (const quoi of ['facade', 'coque', 'pied']) { n++; try {
    const P = Relief.veilleuse(quoi, { noms: [Prenoms.runes('Léa'), Prenoms.runes('Tom')], astres: [ciel(), ciel()], large }), X = [0, 1, 2].map(k => P.tri.flat().map(p => p[k])), min = X.map(l => l.reduce((a, b) => Math.min(a, b))), max = X.map(l => l.reduce((a, b) => Math.max(a, b)));
    if (Math.abs(min[2]) > 1e-6 || max[0] - min[0] > 210 || (quoi === 'facade' ? max[2] !== P.epais || P.long !== large : quoi === 'coque' ? Math.abs(P.long - large - 4) > 1e-6 : max[2] < 15)) throw Error('cotes');
    if (P.tri.some(t => { const [a, b, c] = t, u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), z = u[0] * w[1] - u[1] * w[0], A = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], z); return z / A < -.75 && Math.min(a[2], b[2], c[2]) > 1e-6; })) throw Error('surplomb');
  } catch (e) { defauts++; console.log('DÉFAUT veilleuse', quoi, large, e.message); } } }
console.log(`${n} pièces, ${defauts} en défaut`); process.exit(defauts ? 1 : 0);
