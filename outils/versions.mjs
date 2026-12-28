/* Les versions de la page, sans rien à compter à la main. Tout se déduit du contenu des fichiers :
   1. chaque « ?v= » d'index.html et de sw.js devient l'empreinte du fichier ; un dossier (pierre/, astres/) n'en a qu'une pour toutes ses images ;
   2. la politique de sécurité (CSP) reçoit l'empreinte de chaque script et de chaque style écrits dans la page : le navigateur refuse tout autre ;
   3. la ligne « preload » nomme les scripts de la page : cette politique arrête leur chargement en avance dans Chrome, et une bonne demi-seconde se perdrait ;
   4. le nom du cache hors ligne change dès qu'un de ses fichiers change ;
   5. le numéro du bas de page est le premier de CHANGEMENTS.md. Si le puits a changé depuis la version en ligne, ce numéro doit avoir monté.
   Sans mise à jour, la page ne marcherait plus, ou une ancienne copie resterait : la mise en ligne s'arrête avant.
   Usage : [BASE=commit] node outils/versions.mjs [--ecrire] ; chez GitHub, on compare au site lui-même, ailleurs à BASE ou à origin/main   SPDX-License-Identifier: CC-BY-SA-4.0 */
import { execFileSync } from 'node:child_process';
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
/* le numéro : une entrée par version, datée, dans les trois langues, la plus récente en tête */
const NUMERO = /(<a id="numero"[^>]*><span[^>]*>[^<]*<\/span> )(\d+\.\d+\.\d+)(?=<\/a>)/, rang = v => v.split('.').reduce((a, n) => a * 1e4 + +n, 0);
const journal = lis('CHANGEMENTS.md').toString().split(/^## /m).slice(1).map(t => ({ v: /^(\d+\.\d+\.\d+) · \d{4}-\d\d-\d\d\n/.exec(t)?.[1], t })), numero = journal[0]?.v;
for (const [i, { v, t }] of journal.entries()) {
  if (!v) defauts.push(`CHANGEMENTS.md : titre illisible, « ## 0.9.1 · 2026-12-31 » attendu : ${t.split('\n')[0]}`);
  else if (['Français', 'English', 'Español'].some(l => !new RegExp(`^- \\*\\*${l}\\*\\* ?: .{15}`, 'm').test(t))) defauts.push(`CHANGEMENTS.md : la version ${v} doit être racontée en français, en anglais et en espagnol`);
  else if (journal[i + 1]?.v && rang(v) <= rang(journal[i + 1].v)) defauts.push(`CHANGEMENTS.md : ${v} doit dépasser ${journal[i + 1].v}`);
}
if (numero) page = remplace(page, NUMERO, (_, a) => a + numero, 'le numéro de version a disparu du bas de page');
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
/* l'oubli : un puits changé sous un numéro déjà en ligne */
const cache = t => /const CACHE = '(puits-\w+)'/.exec(t)?.[1];
try {
  const chez = !!process.env.GITHUB_ACTIONS, git = f => execFileSync('git', ['show', `${process.env.BASE || 'origin/main'}:${f}`], { cwd: R, maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
  const ligne = async f => { const r = await fetch(`https://torvast.github.io/puits-de-mimir/${f}?numero=${Date.now()}`, { signal: AbortSignal.timeout(3e4) }); if (!r.ok) throw Error(`${f} : ${r.status}`); return r.text() };
  const [vSw, vPage] = await Promise.all(['sw.js', 'index.html'].map(async f => chez ? ligne(f) : git(f))), vieux = NUMERO.exec(vPage)?.[2];
  if (numero && vieux && (rang(numero) < rang(vieux) || numero === vieux && cache(vSw) !== cache(sw)))
    defauts.push(`le puits a changé, mais son numéro est resté ${numero} : ajouter une version en tête de CHANGEMENTS.md (français, anglais, espagnol), puis lancer node outils/versions.mjs --ecrire`);
} catch (e) { console.log((process.env.GITHUB_ACTIONS ? '::warning::' : ' - ') + `version en ligne illisible, le numéro n'est pas comparé : ${e.message.split('\n')[0]}`) }
console.log(`versions et politique de sécurité : ${defauts.length} défaut(s)`);
for (const d of defauts) console.log((process.env.GITHUB_ACTIONS ? '::error::' : ' - ') + d);
process.exit(defauts.length ? 1 : 0);
