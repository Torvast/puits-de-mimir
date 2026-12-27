/* Compare les éclipses de Soleil d'astro.js à Astronomy Engine, lieu par lieu, de 1900 à 2050. Un écart trop grand rend un code d'erreur.
   Les deux utilisent le même ΔT, le nôtre : on compare la géométrie, pas deux paris sur la rotation future de la Terre.
   Usage : npm install astronomy-engine, puis node outils/verifier-eclipses-soleil.cjs [chemin d'une copie de la bibliothèque] */
const A = require(process.argv[2] ? require('path').resolve(process.argv[2]) : 'astronomy-engine'), P = require('../astro.js');
A.SetDeltaTFunction(ut => P.deltaT(new Date((ut + 2451545 - 2440587.5) * 864e5)));
const LIEUX = { Narbonne: [43.2, 3], Tromsø: [69.6, 19], Nairobi: [-1.3, 36.8], Sydney: [-33.9, 151.2], 'La Paz': [-16.5, -68.1], Ushuaïa: [-54.8, -68.3] };
const de = +new Date('1900-01-01'), a = +new Date('2050-12-01');
let n = 0, dt = 0, dBord = 0, dObs = 0, nature = 0, rates = [], trop = [], grave = 0;
for (const [nom, [lat, lon]] of Object.entries(LIEUX)) {
  const o = new A.Observer(lat, lon, 0), ref = [];
  let e = A.SearchLocalSolarEclipse(new Date(de), o);
  while (+e.peak.time.date < a) { ref.push(e); e = A.NextLocalSolarEclipse(e.peak.time, o); }
  const moi = []; for (let t = de; ;) { const x = P.nextSolar(new Date(t), lat, lon); if (!x || +x.max > a) break; moi.push(x); t = +x.end + 864e5; }
  for (const r of ref) {
    const x = moi.find(y => Math.abs(y.max - r.peak.time.date) < 36e5);
    if (!x) { /* seules les éclipses minuscules ou au ras de l'horizon peuvent manquer */ rates.push([nom, r.peak.time.date.toISOString().slice(0, 16), 'part cachée ' + r.obscuration.toFixed(3), 'Soleil à ' + r.peak.altitude.toFixed(1) + '°']); if (r.obscuration > .015 && r.peak.altitude > 2) grave++; continue; }
    n++; dt = Math.max(dt, Math.abs(x.max - r.peak.time.date) / 1e3);
    dBord = Math.max(dBord, Math.abs(x.begin - r.partial_begin.time.date) / 1e3, Math.abs(x.end - r.partial_end.time.date) / 1e3);
    const s = P.solar(x.max, lat, lon); dObs = Math.max(dObs, Math.abs(s.obsc - r.obscuration));
    const k = s.total ? 'total' : s.ring ? 'annular' : 'partial'; if (k === r.kind) nature++; else console.log('nature différente', nom, r.peak.time.date.toISOString(), r.kind, k);
  }
  for (const x of moi) if (!ref.some(r => Math.abs(x.max - r.peak.time.date) < 36e5)) trop.push([nom, x.max.toISOString().slice(0, 16), x.mag.toFixed(3)]);
}
console.log(`${n} éclipses locales sur ${Object.keys(LIEUX).length} lieux, ${nature} de même nature`);
console.log(`écarts maximaux : ${dt.toFixed(0)} s sur le maximum, ${dBord.toFixed(0)} s sur le début ou la fin, ${(dObs * 100).toFixed(2)} points sur la part cachée`);
console.log('absentes chez nous :', rates.length ? rates.map(x => x.join(', ')).join(' | ') : 'aucune');
console.log('en trop chez nous :', trop.length ? trop.map(x => x.join(', ')).join(' | ') : 'aucune');
/* deux natures peuvent différer : Tromsø en 1921 et Nairobi en 1948, au bord même de la bande */
const bon = n >= 345 && nature >= n - 2 && dt <= 50 && dBord <= 90 && dObs <= .008 && !trop.length && !grave;
if (!bon) console.log(`ÉCHEC : limites 50 s, 90 s, 0,8 point, deux natures au plus, rien en trop, aucune éclipse nette oubliée (${grave})`); process.exit(bon ? 0 : 1);
