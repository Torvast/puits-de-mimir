/* La page n'exécute que ses propres scripts : sa politique de sécurité (CSP) donne l'empreinte de chacun, et le navigateur refuse tout le reste.
   Un script ou un style changé dans index.html change son empreinte : sans mise à jour, la page ne marcherait plus. Ce contrôle le voit avant.
   Usage : node outils/verifier-csp.mjs [--ecrire]   (--ecrire recopie les bonnes empreintes dans index.html). SPDX-License-Identifier: CC-BY-SA-4.0 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const F = new URL('../index.html', import.meta.url), page = readFileSync(F, 'utf8');
const empreintes = r => [...page.matchAll(r)].map(([, t]) => `'sha256-${createHash('sha256').update(t).digest('base64')}'`).join(' ');
const regle = [
  "default-src 'none'",
  `script-src 'self' ${empreintes(/<script>([\s\S]*?)<\/script>/g)}`,
  `style-src ${empreintes(/<style>([\s\S]*?)<\/style>/g)}`,
  "img-src 'self' blob:", "font-src 'self'", "connect-src 'self'", "manifest-src 'self'", "worker-src 'self'", "base-uri 'none'", "form-action 'none'"
].join('; ');
const M = /<meta http-equiv="Content-Security-Policy" content="([^"]*)">/, lue = M.exec(page);
const defauts = [];
if (!lue) defauts.push('la politique de sécurité a disparu de index.html');
else {
  if (page.search(M) > page.search(/<(?:script|style|link)\b/)) defauts.push('la politique doit venir avant tout script, style ou lien');
  if (lue[1] !== regle) {
    if (process.argv.includes('--ecrire')) { writeFileSync(F, page.replace(M, () => `<meta http-equiv="Content-Security-Policy" content="${regle}">`)); console.log('empreintes recopiées dans index.html') }
    else defauts.push('un script ou un style a changé : lancer node outils/verifier-csp.mjs --ecrire');
  }
}
console.log(`politique de sécurité : ${defauts.length} défaut(s)`);
for (const d of defauts) console.log((process.env.GITHUB_ACTIONS ? '::error::' : ' - ') + d);
process.exit(defauts.length ? 1 : 0);
