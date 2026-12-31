/* Les README et les crédits disent-ils encore vrai ? On recompte tout dans les fichiers, sans réseau :
   1. les nombres annoncés, dans les trois langues ; 2. chaque fichier du projet est présenté dans le README français, chaque fichier cité existe, chaque robot aussi ;
   3. photos, polices et bibliothèques ont leur crédit, chaque crédit a son fichier ; 4. les deux premières rubriques ont autant de lignes dans les trois langues ;
   5. aucune adresse mail n'y est écrite : elle ne figure que dans la page.
   Une phrase devenue fausse ou une nouveauté oubliée partout restent à relire à l'œil.
   Usage : node outils/verifier-lisezmoi.cjs
   Le principe vient de Le ciel de Narbonne (© 2026 Torvast, licence MIT). SPDX-License-Identifier: CC-BY-SA-4.0 */
const fs = require('fs'), vm = require('vm'), D = __dirname + '/../', lit = f => fs.readFileSync(D + f, 'utf8'), P = [];
const README = { fr: lit('README.md'), en: lit('README.en.md'), es: lit('README.es.md') }, credits = lit('LICENCES-TIERCES.md'), guide = lit('CONTRIBUTING.md'), page = lit('index.html');
const valeur = (f, nom) => vm.runInNewContext(lit(f) + ';' + nom);

/* ---------- 1. les nombres : [quoi, compte refait, où le lire dans chaque langue] ---------- */
const N = '(\\d[\\d ,.\\u00a0\\u202f]*|[a-zéèA-ZÉ-]+)', ciel = JSON.parse(lit('ciel.json')), RECITS = valeur('recits.js', 'RECITS');
const MOTS = { fr: 'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf vingt', en: 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty', es: 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte' };
const nombre = (t, l) => /\d/.test(t) ? +t.replace(/\D/g, '') : MOTS[l].split(' ').indexOf(t.toLowerCase());
const lieux = vm.runInNewContext(/const PLACES=(\[[\s\S]*?\n\]\s*\])/.exec(page)[1]).flat(), racines = /const RACINES = `([\s\S]*?)`;/.exec(lit('prenoms.js'))[1].split('\n');
const prenoms = new Set(racines.flatMap(l => l.split('|')[4].split(' ')).map(n => n.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''))).size;
const NOMBRES = [
  ['prénoms expliqués', prenoms, { fr: `pour ${N} prénoms`, en: `for ${N} (?:first )?names`, es: `(?:para|de) ${N} nombres` }],
  ['histoires de prénoms', valeur('histoires.js', 'HISTOIRES').livres.join(' ').split(' ').length, { fr: `${N} histoires pour l'instant`, en: `${N} stories so far`, es: `${N} historias por ahora` }],
  ['communes', lit('communes.txt').trim().split('\n').length - 3, { fr: `des ${N} communes`, en: `of the ${N} towns`, es: `de los ${N} municipios` }],
  ['lieux', lieux.length, { fr: `ou ${N} lieux`, en: `or ${N} places`, es: `o ${N} lugares` }],
  ['étoiles visibles', ciel.stars.length, { fr: `${N} étoiles visibles`, en: `${N} naked-eye stars`,  }],
  ['étoiles proches', ciel.near.length, { fr: `${N} étoiles proches`, en: `${N} fainter nearby stars` }],
  ['questions du jeu', RECITS.jeu.length, { fr: `sort parmi ${N},`, en: `drawn from ${N},`, es: `sacadas de ${N},` }],
  ['chemins de la promenade', RECITS.chemins.length, { fr: `${N} chemins`, en: `${N} paths`, es: `${N} caminos` }],
];
for (const [quoi, vrai, L] of NOMBRES) for (const l in L) {
  const M = [...README[l].matchAll(RegExp(L[l], 'g'))].map(m => nombre(m[1], l)).filter(n => n >= 0);
  if (!M.length) P.push(`README ${l} : le nombre de ${quoi} (${vrai}) n'est plus annoncé ; phrase changée ?`);
  for (const n of M) if (n !== vrai) P.push(`README ${l} : ${n} annoncés pour « ${quoi} », il y en a ${vrai}.`);
}
{ const n = /^Les (\S+) chemins de la promenade/m.exec(credits); if (n && nombre(n[1], 'fr') !== RECITS.chemins.length) P.push(`Crédits : « ${n[1]} chemins » annoncés, il y en a ${RECITS.chemins.length}.`) }

/* ---------- 2. les fichiers et les robots ---------- */
const fichiers = require('child_process').execFileSync('git', ['-c', 'core.quotepath=off', 'ls-files', '-co', '--exclude-standard'], { cwd: D, encoding: 'utf8' }).trim().split('\n').filter(f => fs.existsSync(D + f) && !/__pycache__/.test(f));
const evidents = /^(README|LICENSE|icone|astres\/|pierre\/|polices\/|voix\/|outils\/robots\/|\.github\/ISSUE_TEMPLATE\/|\.git\w+$|\.nojekyll)/;
for (const l in README) {
  if (l === 'fr') for (const f of fichiers) if (!evidents.test(f) && !README[l].includes(f.replace('.github/workflows/', 'actions/workflows/'))) P.push(`README ${l} : ${f} n'est présenté nulle part.`);
  for (const [, f] of [...README[l].matchAll(/`([\w./-]+\.(?:html|js|cjs|mjs|py|sh|yml|json|txt|webmanifest))`/g), ...README[l].matchAll(/`([\w-]+\/)`/g), ...README[l].matchAll(/\]\((?!http|#)([^)#\s]+)[^)]*\)/g)])
    if (!fs.existsSync(D + f) && f !== 'lieux.js') P.push(`README ${l} : ${f} est cité mais n'existe pas.`);
  for (const [, f] of README[l].matchAll(/actions\/workflows\/([\w-]+\.yml)/g)) if (!fs.existsSync(D + '.github/workflows/' + f)) P.push(`README ${l} : le robot ${f} n'existe plus.`);
}

/* ---------- 3. les crédits ---------- */
for (const f of fichiers.filter(f => /^astres\/.*\.webp$/.test(f))) if (!RegExp('^- `' + f.slice(7).replace('.', '\\.') + '` : \\[[^\\]]+\\]\\(http[^)]+\\), .+', 'm').test(credits)) P.push(`Crédits : la photo ${f} n'a pas sa ligne avec source et auteur.`);
for (const [, f] of credits.matchAll(/^- `([\w-]+\.webp)`/gm)) if (!fichiers.includes('astres/' + f)) P.push(`Crédits : ${f} est crédité mais n'est plus là.`);
for (const f of fichiers.filter(f => /^polices\/.*\.woff2?$/.test(f))) { const nom = /^polices\/([A-Za-z]+)/.exec(f)[1]; if (!RegExp(nom, 'i').test(credits)) P.push(`Crédits : la police ${f} n'est pas citée.`) }
for (const [, f] of credits.matchAll(/\]\((polices\/[^)]+)\)/g)) if (!fichiers.includes(f)) P.push(`Crédits : ${f} est cité mais n'existe pas.`);
{ const v = /earcut v?(\d+\.\d+\.\d+)/i.exec(lit('earcut.js').slice(0, 400)), c = /earcut (\d+\.\d+\.\d+)/.exec(credits); if (v && c && v[1] !== c[1]) P.push(`Crédits : earcut ${c[1]} annoncé, ${v[1]} utilisé.`) }

/* ---------- 4. « Ce qu'on peut y faire » et « Ce qui est exact » : autant de lignes dans les trois langues ---------- */
const lignes = t => t.split(/^## /m).slice(1, 3).map(s => (s.match(/^(?:- |\| )/gm) || []).length), F = lignes(README.fr);
for (const l of ['en', 'es']) lignes(README[l]).forEach((n, i) => { if (n !== F[i]) P.push(`README ${l}, rubrique ${i + 1} : ${n} lignes, contre ${F[i]} en français.`) });

/* ---------- 5. l'adresse mail reste dans la page ---------- */
for (const f of fichiers.filter(f => /\.(md|yml|py|cjs|mjs|js|sh|json)$/.test(f))) for (const [a] of lit(f).matchAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/g)) if (!/noreply\.github\.com$|@example\./.test(a)) P.push(`${f} : une adresse mail y est écrite.`);

console.log(`${NOMBRES.length} nombres recomptés, ${fichiers.length} fichiers, ${F.join(' et ')} lignes comparées entre les langues : ${P.length} écart(s).`);
for (const p of P) console.log((process.env.GITHUB_ACTIONS ? '::error::' : ' - ') + p);
process.exit(P.length ? 1 : 0);
