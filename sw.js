/* Hors-ligne : le réseau d'abord, pour avoir toujours la dernière version, et la copie gardée s'il manque ou traîne. */
const CACHE = 'puits-63e3d075';
const FICHIERS = ['./', 'astro.js?v=f33dfd34', 'textes.js?v=569a24c7', 'recits.js?v=3b85bed2', 'sons.js?v=12cfae63', 'zodiaque.js?v=30cb5807', 'prenoms.js?v=b3cd0357', 'histoires.js?v=5ad531f3', 'earcut.js?v=7a10682e', 'relief.js?v=a93a80c2', 'ciel.json?v=4717491f', 'manifest.webmanifest', 'icone.svg', 'icone-192.png', 'pierre/relief.webp?v=7bf87968', 'pierre/couleur.webp?v=7bf87968', ...['lune', 'venus', 'mercure', 'mars', 'jupiter', 'saturne'].map(n => `astres/${n}.webp?v=be55c965`),
  ...['metamorphous-latin-400', 'alegreya-latin-400', 'alegreya-latin-600', 'alegreya-greek-400', 'alegreya-greek-600'].map(n => `polices/${n}-normal.woff2`)];

/* Tout ou rien. Pendant une mise en ligne, le serveur peut donner la nouvelle page et un ancien fichier : « ?v= » est l'empreinte du fichier, on la refait ici.
   Un désaccord, et l'installation est abandonnée : la copie d'avant reste, la prochaine visite recommence */
const empreinte = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 8);
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE); await c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })));
  const page = await (await c.match('./')).text();
  for (const f of FICHIERS) { const v = /^[\w-]+\.\w+\?v=(\w+)$/.exec(f)?.[1]; if (v && !(page.includes(f) && await empreinte(await c.match(f)) === v)) throw new Error(f + ' : autre version'); }
  await self.skipWaiting();
})()));

/* « Le ciel de Narbonne » partage la même origine : on ne touche qu'à nos propres caches */
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('puits-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

/* la page elle-même, avec ou sans ?lang= ; une image ou un texte du site ouvert dans un onglet n'est pas la page, et ne doit pas prendre sa place */
const RACINE = new URL('./', location).pathname, PAGE = [RACINE, RACINE + 'index.html'];

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const page = PAGE.includes(url.pathname);
  if (e.request.mode === 'navigate' && !page) return;
  const cle = page ? './' : e.request, fige = !page && url.searchParams.has('v');
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), garde = await cache.match(cle);
    if (garde && fige) return garde; /* l'empreinte est dans l'adresse : ce fichier ne change pas, et une ancienne page ne reçoit pas un nouveau script */
    const reseau = fetch(e.request);
    /* la page n'est gardée qu'à l'installation, avec tous ses fichiers : seule, elle demanderait hors ligne des fichiers qui n'y sont pas.
       Pour le reste, la copie se termine même si la réponse gardée a été servie avant */
    if (!page) e.waitUntil(reseau.then(r => r.ok && cache.put(cle, r.clone())).catch(() => {}));
    if (!garde) return reseau;
    const lent = new Promise(ok => setTimeout(() => ok(garde), 2500));
    return Promise.race([reseau.then(r => r.ok ? r : garde), lent]).catch(() => garde);
  })());
  /* sans copie ni réseau, le navigateur affiche son propre message */
});
