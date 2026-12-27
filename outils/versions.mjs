/* Les versions de la page, sans rien à compter à la main. Tout se déduit du contenu des fichiers :
   1. chaque « ?v= » d'index.html et de sw.js devient l'empreinte du fichier ; un dossier (pierre/, astres/) n'en a qu'une pour toutes ses images ;
   2. la politique de sécurité (CSP) reçoit l'empreinte de chaque script et de chaque style écrits dans la page : le navigateur refuse tout autre ;
   3. la ligne « preload » nomme les scripts de la page : cette politique arrête leur chargement en avance dans Chrome, et une bonne demi-seconde se perdrait ;
   4. le nom du cache hors ligne change dès qu'un de ses fichiers change.
   Sans mise à jour, la page ne marcherait plus, ou une ancienne copie resterait : la mise en ligne s'arrête avant.
   Usage : node outils/versions.mjs [--ecrire]   SPDX-License-Identifier: CC-BY-SA-4.0 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
const R = new URL('../', import.meta.url), lis = f => readFileSync(new URL(f, R)), defauts = [];
const empreinte = morceaux => { const h = createHash('sha256'); for (const m of morceaux) h.update(m); return h.digest('hex').slice(0, 8) };
const version = f => {
  const dossier = /^(.*\/)[^/]*(\.\w+)$/.exec(f);
  if (dossier) return empreinte(readdirSync(new URL(dossier[1], R)).filter(n => n.endsWith(dossier[2])).sort().flatMap(n => [n, lis(dossier[1] + n)]));
  if (existsSync(new URL(f, R))) return empreinte([lis(f)]);
  defauts.push(`${f} est demandé avec une version, mais n'existe pas`); return '0';
};
const versions = t => t.replace(/((?:[\w./-]|\$\{[^}]*\})+\.\w+)\?v=\w+/g, (_, f) => `${f}?v=${version(f)}`);
const remplace = (t, r, par, quoi) => { if (!r.test(t)) { defauts.push(quoi); return t } return t.replace(r, par) };

const avant = { 'index.html': lis('index.html').toString(), 'sw.js': lis('sw.js').toString() };
let page = versions(avant['index.html']), sw = versions(avant['sw.js']);
page = remplace(page, /^<link rel="preload".*$/m, () => [...page.matchAll(/<script src="([^"]+)"/g)].map(([, u]) => `<link rel="preload" as="script" href="${u}">`).join(''), 'la ligne « preload » a disparu');
const cles = r => [...page.matchAll(r)].map(([, t]) => `'sha256-${createHash('sha256').update(t).digest('base64')}'`).join(' ');
/* la politique entière est écrite ici : l'assouplir demande de changer cette ligne, pas seulement la page */
const regle = ["default-src 'none'", `script-src 'self' ${cles(/<script>([\s\S]*?)<\/script>/g)}`, `style-src ${cles(/<style>([\s\S]*?)<\/style>/g)}`,
  "img-src 'self' blob:", "font-src 'self'", "connect-src 'self'", "manifest-src 'self'", "worker-src 'self'", "base-uri 'none'", "form-action 'none'"].join('; ');
const META = /<meta http-equiv="Content-Security-Policy" content="[^"]*">/;
page = remplace(page, META, () => `<meta http-equiv="Content-Security-Policy" content="${regle}">`, 'la politique de sécurité a disparu de index.html');
if (page.search(META) > page.search(/<(?:script|style|link)\b/)) defauts.push('la politique de sécurité doit venir avant tout script, style ou lien');
const liste = /const FICHIERS = (\[[\s\S]*?\]);\n/.exec(sw), gardes = liste ? vm.runInNewContext(liste[1]) : [];
if (!gardes.length) defauts.push('la liste FICHIERS de sw.js est illisible');
for (const f of gardes) if (f !== './' && !existsSync(new URL(f.split('?')[0], R))) defauts.push(`sw.js garde ${f}, qui n'existe pas`);
if (!defauts.length) sw = remplace(sw, /const CACHE = 'puits-\w+'/, () => `const CACHE = 'puits-${empreinte(gardes.flatMap(f => [f, f === './' ? page : lis(f.split('?')[0])]))}'`, 'le nom du cache a disparu de sw.js');

const apres = { 'index.html': page, 'sw.js': sw }, changes = Object.keys(apres).filter(f => apres[f] !== avant[f]);
if (!defauts.length && changes.length) {
  if (process.argv.includes('--ecrire')) { for (const f of changes) writeFileSync(new URL(f, R), apres[f]); console.log('mis à jour : ' + changes.join(', ')) }
  else defauts.push(`${changes.join(' et ')} : versions en retard sur les fichiers ; lancer node outils/versions.mjs --ecrire`);
}
console.log(`versions et politique de sécurité : ${defauts.length} défaut(s)`);
for (const d of defauts) console.log((process.env.GITHUB_ACTIONS ? '::error::' : ' - ') + d);
process.exit(defauts.length ? 1 : 0);
