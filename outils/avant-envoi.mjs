/* Les vérifications rapides, toutes d'un coup, avant d'envoyer une modification : les mêmes que chez GitHub, sans navigateur ni bibliothèque à installer.
   Un oubli se voit ainsi en deux secondes, et non après une dizaine de minutes d'essais.
   Il se lance à la main, rien ne le déclenche tout seul. Il ne change aucun fichier et n'envoie rien.
   Il exécute le code du dossier où il se trouve : ne jamais le lancer sur la proposition d'un inconnu avant de l'avoir lue.
   Usage : node outils/avant-envoi.mjs [--complet]   (--complet ajoute les pièces à imprimer, une demi-minute)   SPDX-License-Identifier: CC-BY-SA-4.0 */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const R = fileURLToPath(new URL('../', import.meta.url)), complet = process.argv.includes('--complet');
/* [ce qu'on vérifie, commande, ce qui reste un défaut même quand l'outil dit que tout va bien] */
const VERIFICATIONS = [
  ['versions, politique de sécurité et numéro', ['outils/versions.mjs'], /version en ligne illisible/],
  ['prénoms, histoires et traductions', ['outils/verifier-prenoms.mjs']],
  ['README et crédits', ['outils/verifier-lisezmoi.cjs']],
  ['carnet des relectures', ['outils/relecture.cjs', 'verifie']],
  ['calculs du ciel', ['outils/verifier-calculs.cjs']],
  ...complet ? [['pièces à imprimer', ['outils/verifier-relief.mjs', '40']]] : [],
];
const lance = ([nom, args, doute]) => new Promise(fini => {
  let dit = '';
  const p = spawn(process.execPath, args, { cwd: R });
  for (const s of [p.stdout, p.stderr]) s.setEncoding('utf8').on('data', t => dit += t);
  p.on('error', e => fini({ nom, args, bon: false, dit: e.message }));
  p.on('close', code => fini({ nom, args, bon: code === 0 && !doute?.test(dit), dit: dit.trim() }));
});
const resultats = await Promise.all(VERIFICATIONS.map(lance)), rates = resultats.filter(r => !r.bon);
for (const { nom, args, bon, dit } of resultats) {
  console.log(`${bon ? 'ok   ' : 'RATÉ '} ${nom}`);
  if (!bon) console.log(`      node ${args.join(' ')}\n` + dit.split('\n').slice(-15).map(l => '      ' + l).join('\n'));
}
if (rates.some(r => /version en ligne illisible/.test(r.dit))) console.log('La version en ligne manque pour comparer : lancer « git fetch origin main ».');
console.log(rates.length ? `${rates.length} vérification(s) ratée(s) sur ${resultats.length} : ne rien envoyer.` : `${resultats.length} vérifications réussies. Restent les essais dans les trois navigateurs, chez GitHub.`);
process.exit(rates.length ? 1 : 0);
