/* Le carnet des relectures : quels textes comparer à leurs sources, et quand. Même rythme que sur Le ciel de Narbonne.
   node outils/relecture.cjs                    -> où en est la relecture
   node outils/relecture.cjs lot [caractères]   -> les textes à relire maintenant, le plus pressé d'abord
   node outils/relecture.cjs texte clé…         -> ces textes, dans les trois langues, avec leurs sources
   node outils/relecture.cjs confirme clé…      -> sources ouvertes aujourd'hui, texte juste dans les trois langues
   node outils/relecture.cjs confirme clé… --etat partielle --note "ce qui repose sur une seule source"
   node outils/relecture.cjs etats              -> le verdict de chaque histoire de prénom
   node outils/relecture.cjs adresses           -> l'adresse de chaque source, avec les textes qui la citent
   node outils/relecture.cjs verifie            -> le carnet est bien formé et ne cite que des textes qui existent
   Un texte changé n'a plus la même empreinte : ses confirmations tombent, il repasse en tête.
   Le carnet est outils/relecture.json : { clé : [empreinte, jours de vérification, verdict, note] }. Verdict et note sont facultatifs :
   confirmée (les sources citées disent ce que dit le texte, doutes compris), partielle (un passage ne repose que sur une source
   fragile), insuffisante (il manque de quoi conclure), erronée (une source dit le contraire). Une adresse qui s'ouvre ne prouve
   rien : le verdict se donne après avoir lu. Tout verdict autre que « confirmée » demande une note.
   Le principe vient de Le ciel de Narbonne (© 2026 Torvast, licence MIT). SPDX-License-Identifier: CC-BY-SA-4.0 */
const fs = require('fs'), vm = require('vm'), { createHash } = require('crypto');
const D = __dirname + '/../', CARNET = __dirname + '/relecture.json', lit = f => fs.readFileSync(D + f, 'utf8');
const AUJ = process.env.JOUR || new Date().toISOString().slice(0, 10), ecart = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

/* les délais, en jours : deux semaines pour ce qui se périme ou vient d'arriver, six semaines ensuite,
   six mois après trois confirmations étalées sur près de trois mois, un an après cinq */
const VIF = 13, NEUF = 14, COURANT = 42, SUR = 182, ANCIEN = 365, ASSEZ = 3, ETALE = 80;
const PERISSABLE = /^astre:(Jupiter|Saturne|Bételgeuse)$|^etude:sommeil$/; // nombre de lunes, compagnon et éclat, étude de décembre 2026

/* ---------- les textes ---------- */
const tire = (f, nom, fin) => { // la valeur d'une constante, sans exécuter le reste du fichier
  const t = lit(f), i = t.indexOf(`const ${nom} = `), j = t.indexOf(fin, i); if (i < 0 || j < 0) throw Error(`${nom} est introuvable dans ${f} : adapter outils/relecture.cjs`);
  return vm.runInThisContext('(' + t.slice(i + nom.length + 9, j + fin.length - 1) + ')', { filename: f }) };
const TEXTES = tire('textes.js', 'TEXTES', '\n})();'), RECITS = tire('recits.js', 'RECITS', '\n})();'), RACINES = tire('prenoms.js', 'RACINES', '`;');
const { textes: HISTOIRES } = vm.runInNewContext(['histoires.js', ...fs.readdirSync(D).filter(f => /^histoires-\d+\.js$/.test(f))].map(lit).join('\n') + ';HISTOIRES');
const page = lit('index.html'), etudes = /const DOI='([^']+)', ETUDES=(\{[\s\S]*?\]\]\});/.exec(page);
if (!etudes) throw Error('ETUDES est introuvable dans index.html : la page a changé, adapter outils/relecture.cjs');
const ETUDES = vm.runInThisContext(`(DOI=>(${etudes[2]}))('${etudes[1]}')`);

const LANGUES = ['fr', 'en', 'es'], T = new Map(), dit = o => JSON.stringify(o, (k, v) => typeof v === 'function' ? v.toString() : v, 1);
const met = (cle, o) => { if (T.has(cle)) throw Error('deux textes portent la clé ' + cle); T.set(cle, typeof o === 'string' ? o : dit(o)) };
const trois = f => Object.fromEntries(LANGUES.map(l => [l, f(TEXTES[l])]));
for (const [n, r] of Object.entries(RECITS.astres)) met('astre:' + n, r);
met('lunes', RECITS.lunes);
for (const n of ['essaims', 'vieux', 'tests']) RECITS[n].forEach((r, i) => met(`${n}:${i + 1}`, r));
for (const r of RECITS.aurores) met('aurore:' + r[0], r);
for (const r of RECITS.dieux.liste) met('dieu:' + r[0], [RECITS.dieux.sources, r]);
for (const [n, r] of Object.entries(HISTOIRES)) met('histoire:' + n, r);
RECITS.jeu.forEach((r, i) => met('jeu:' + (i + 1), r));
for (const c of RECITS.chemins) { const { etapes, ...tete } = c; met('chemin:' + c.id, tete); for (const e of etapes) met(`chemin:${c.id}:${e[0]}`, e) }
for (const [n, r] of Object.entries(RECITS.tailles)) met('taille:' + n, r);
for (const n in ETUDES) met('etude:' + n, { sources: ETUDES[n], ...trois(t => t.nous.sujets[n]) });
{ const R = RACINES.split('\n'); for (let i = 0; i < R.length; i += 40) met('prenoms:' + R[i].split('|')[4].split(' ')[0], R.slice(i, i + 40).join('\n')) }
{ let bloc = [], taille = 0; const pose = () => { if (bloc.length) met('page:' + bloc[0], trois(t => Object.fromEntries(bloc.map(k => [k, t[k]])))); bloc = []; taille = 0 };
  for (const k of Object.keys(TEXTES.fr)) { const n = k === 'nous' ? 9e3 : dit(trois(t => t[k])).length; if (taille && taille + n > 6e3) pose(); bloc.push(k); taille += n } pose() }
for (const f of ['README.md', 'README.en.md', 'README.es.md', 'LICENCES-TIERCES.md', 'CONTRIBUTING.md']) for (const s of lit(f).split(/^(?=## )/m)) met(`${f}:${(/^#+ (.*)/.exec(s) || [])[1] || 'début'}`, s);

/* ---------- le carnet ---------- */
const VERDICTS = ['confirmée', 'partielle', 'insuffisante', 'erronée'];
const empreinte = t => createHash('sha256').update(t).digest('hex').slice(0, 10), R = fs.existsSync(CARNET) ? JSON.parse(fs.readFileSync(CARNET, 'utf8')) : {};
function etat(cle) { // ce qu'on sait d'un texte ; dans : jours avant la prochaine relecture, négatif s'il est en retard
  const r = R[cle], J = r && r[0] === empreinte(T.get(cle)) ? r[1] : [], n = J.length; if (!n) return { n, dans: -9999, sorte: r ? 'modifié' : 'nouveau' };
  const vif = PERISSABLE.test(cle), sur = n >= ASSEZ && ecart(J[0], J[n - 1]) >= ETALE;
  const [sorte, delai] = vif ? ['périssable', VIF] : sur ? ['sûr', n >= ASSEZ + 2 ? ANCIEN : SUR] : n === 1 ? ['récent', NEUF] : ['en cours', COURANT];
  return { n, dans: delai - ecart(J[n - 1], AUJ), sorte };
}
const ecrit = () => fs.writeFileSync(CARNET, '{\n' + [...T.keys()].sort().filter(k => R[k]).map(k => `${JSON.stringify(k)}: ${JSON.stringify(R[k])}`).join(',\n') + '\n}\n');
const ORDRE = ['modifié', 'périssable', 'nouveau', 'récent', 'en cours', 'sûr'], [ordre, ...reste] = process.argv.slice(2), inconnu = k => { console.error('inconnu : ' + k); process.exitCode = 1 };
if (ordre === 'lot') {
  const max = +reste[0] || 90000; let c = 0;
  const L = [...T.keys()].map(k => ({ k, ...etat(k), t: T.get(k).length })).filter(x => x.dans <= 0).sort((a, b) => ORDRE.indexOf(a.sorte) - ORDRE.indexOf(b.sorte) || a.dans - b.dans);
  for (const x of L) { if (c && c + x.t > max) continue; c += x.t; console.log([x.k, x.sorte, x.n + ' confirmation(s)', x.t].join('\t')) }
} else if (ordre === 'texte') for (const k of reste) T.has(k) ? console.log(`=== ${k}\n${T.get(k)}`) : inconnu(k);
else if (ordre === 'adresses') {
  const A = new Map(); // dans un texte JSON, l'adresse est entre guillemets ; dans un README, entre parenthèses
  for (const [k, t] of T) for (const [, a, b] of t.matchAll(/"(https?:\/\/[^\s"\\]+)"|\]\((https?:\/\/[^\s)]+)\)/g)) { const u = a || b; A.set(u, (A.get(u) || new Set()).add(k)) }
  for (const [u, k] of [...A].sort()) console.log(u + '\t' + [...k].join(', '));
} else if (ordre === 'confirme') {
  const option = n => { const i = reste.indexOf('--' + n); return i < 0 ? undefined : reste.splice(i, 2)[1] }, v = option('etat'), note = option('note');
  if (v !== undefined && !VERDICTS.includes(v)) { console.error('verdict inconnu, choisir entre : ' + VERDICTS.join(', ')); process.exit(1) }
  if (v && v !== 'confirmée' && !note || note && !v) { console.error('un verdict autre que « confirmée » et une note vont ensemble'); process.exit(1) }
  for (const k of reste) { if (!T.has(k)) { inconnu(k); continue } const e = empreinte(T.get(k)); if (!R[k] || R[k][0] !== e) R[k] = [e, []]; if (R[k][1].at(-1) !== AUJ) R[k][1] = [...R[k][1], AUJ].slice(-8); if (v) R[k] = [...R[k].slice(0, 2), v, ...(note ? [note] : [])] } ecrit();
} else if (ordre === 'etats') {
  for (const k of T.keys()) if (k.startsWith('histoire:')) { const { n } = etat(k), r = R[k]; console.log([k.slice(9), n && r[2] || 'à relire', n ? r[1].at(-1) : '', n && r[3] || ''].join('\t').trimEnd()) }
} else if (ordre === 'verifie') {
  const P = []; for (const [k, r] of Object.entries(R)) { if (!T.has(k)) P.push(`${k} : ce texte n'existe plus`); if (!/^[0-9a-f]{10}$/.test(r?.[0]) || !r[1]?.length || r[1].some((j, i, J) => !/^\d{4}-\d\d-\d\d$/.test(j) || j > AUJ || i && j <= J[i - 1])) P.push(`${k} : ligne mal formée`); if (r?.length > 2 && !(VERDICTS.includes(r[2]) && r.length < 5 && (r[2] === 'confirmée' ? r.length === 3 || !!r[3] : !!r[3]))) P.push(`${k} : verdict inconnu ou sans note`) }
  console.log(`${Object.keys(R).length} textes au carnet, ${P.length} défaut(s).`); P.forEach(p => console.log(' - ' + p)); process.exitCode = P.length ? 1 : 0;
} else { const N = {}; let retard = 0, c = 0; for (const k of T.keys()) { const x = etat(k); N[x.sorte] = (N[x.sorte] || 0) + 1; c += T.get(k).length; if (x.dans <= 0) retard++ }
  console.log(`${T.size} textes, ${Math.round(c / 1000)} 000 caractères ; ${retard} à relire. ` + ORDRE.filter(s => N[s]).map(s => `${s} : ${N[s]}`).join(', ') + '.') }
