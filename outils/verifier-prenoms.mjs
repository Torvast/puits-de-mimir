/* Gardien du dictionnaire : chaque ligne de prenoms.js bien formée et traduite, aucun prénom en double, chaque histoire sourcée et entière dans les trois langues, et des fichiers de données entiers.
   Usage : node outils/verifier-prenoms.mjs    SPDX-License-Identifier: CC-BY-SA-4.0 */
import fs from 'node:fs';
import vm from 'node:vm';
const lis = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const defauts = [], faute = t => defauts.push(t);
const textes = vm.runInNewContext(lis('textes.js') + ';TEXTES'), nu = s => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
const lignes = lis('prenoms.js').match(/const RACINES = `([\s\S]*?)`;/)[1].split('\n'), vus = new Map();
for (const l of lignes) {
  const c = l.split('|');
  if (c.length !== 5 || c.some(x => !x.trim())) { faute('ligne mal formée : ' + l); continue; }
  for (const g of ['fr', 'en', 'es']) if (!textes[g].origines[c[0].replace('?', '')]) faute(`origine inconnue en ${g} : ${c[0]}`);
  if (c.slice(1, 4).some(x => x.length > 90 || /[<>`\\]/.test(x))) faute('sens trop long ou suspect : ' + l);
  for (const n of c[4].split(' ')) { if (!nu(n)) faute('prénom vide : ' + l); if (vus.has(nu(n))) faute(`${n} en double : « ${vus.get(nu(n))} » et « ${c[1]} »`); vus.set(nu(n), c[1]); }
}
const tomes = fs.readdirSync(new URL('../', import.meta.url)).filter(f => /^histoires-\d+\.js$/.test(f)).sort((a, b) => a.match(/\d+/) - b.match(/\d+/));
const livre = vm.runInNewContext(['histoires.js', ...tomes].map(lis).join('\n') + ';HISTOIRES'), histoires = Object.entries(livre.textes);
/* chaque histoire est dans le livre annoncé, et la page comme la copie hors ligne connaissent tous les livres, dans l'ordre */
if (tomes.length !== livre.livres.length) faute(`histoires : ${livre.livres.length} livres annoncés, ${tomes.length} fichiers`);
tomes.forEach((f, i) => { const n = Object.keys(vm.runInNewContext(lis('histoires.js') + lis(f) + ';HISTOIRES').textes).join(' '); if (n !== livre.livres[i]) faute(`${f} : la liste « livres » de histoires.js ne dit pas les mêmes prénoms, ou pas dans le même ordre`); });
for (const [f, r] of [['index.html', /const LIVRES=\[([^\]]*)\]/], ['sw.js', /const FICHIERS = ([\s\S]*?);\n/]]) if ((r.exec(lis(f))?.[1].match(/histoires-\d+\.js/g) || []).join() !== tomes.join()) faute(`${f} ne nomme pas tous les livres d'histoires, dans l'ordre`);
/* un prénom composé, comme Jean-Louis, est connu si ses deux moitiés le sont */
const connu = n => vus.has(n) || [...n].some((_, i) => i > 2 && vus.has(n.slice(0, i)) && vus.has(n.slice(i)));
for (const [n, [sources, ...langues]] of histoires) {
  if (n !== nu(n) || !connu(n)) faute(`histoire de ${n} : prénom absent du dictionnaire`);
  if (new Set(sources.map(s => s[1])).size !== sources.length || sources.length < 2 || sources.some(([t, u]) => !t || !/^https?:\/\/[^\s"<>]+$/.test(u))) faute(`histoire de ${n} : il faut au moins deux sources, avec leur adresse, sans doublon`);
  if (langues.length !== 3 || new Set(langues.map(l => l.length)).size !== 1 || langues[0].length < 2) faute(`histoire de ${n} : trois langues, avec les mêmes paragraphes`);
  for (const [t, p] of langues.flat()) if (!t?.trim() || !p?.trim() || t.length > 60 || p.length > 700 || /[<>`\\—]/.test(t + p)) faute(`histoire de ${n} : paragraphe vide, trop long ou suspect : ${t}`);
}
for (const [n, v] of Object.entries(livre.autres)) if (!livre.textes[v] || livre.textes[n] || !vus.has(n)) faute(`histoires, écriture voisine à revoir : ${n}`);
const cles = Object.keys(textes.fr);
for (const g of ['en', 'es']) { for (const k of cles) if (!(k in textes[g])) faute(`texte absent en ${g} : ${k}`); for (const k in textes[g]) if (!cles.includes(k)) faute(`texte absent en fr : ${k}`); }
const communes = lis('communes.txt').split('\n').slice(3), france = lis('prenoms-france.txt').split('\n').slice(1);
if (communes.length < 34000 || communes.some(l => !/^\d[\dAB]\d{3} -?\d{1,3} -?\d{1,4} \S/.test(l))) faute('communes.txt abîmé');
if (new Set(communes.map(l => l.slice(0, 5))).size !== communes.length) faute('communes.txt : un code en double');
if (france.length < 10000 || france.some(l => !/^[a-z]+ \d+ (19|20)\d\d$/.test(l))) faute('prenoms-france.txt abîmé');
for (const d of defauts) console.log('DÉFAUT', d);
console.log(`${lignes.length} racines, ${vus.size} prénoms, ${histoires.length} histoires, ${communes.length} communes, ${france.length} prénoms comptés : ${defauts.length} défaut(s)`);
process.exit(defauts.length ? 1 : 0);
