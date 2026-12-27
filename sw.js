/* Hors-ligne : le réseau d'abord, pour avoir toujours la dernière version, et la copie gardée s'il manque ou traîne. */
const CACHE = 'puits-f95b8685';
const FICHIERS = ['./', 'astro.js?v=f33dfd34', 'textes.js?v=569a24c7', 'recits.js?v=3b85bed2', 'sons.js?v=12cfae63', 'zodiaque.js?v=30cb5807', 'prenoms.js?v=a629b4a5', 'histoires.js?v=c61882d1', 'earcut.js?v=7a10682e', 'relief.js?v=a93a80c2', 'ciel.json?v=4717491f', 'manifest.webmanifest', 'icone.svg', 'icone-192.png', 'pierre/relief.webp?v=7bf87968', 'pierre/couleur.webp?v=7bf87968', ...['lune', 'venus', 'mercure', 'mars', 'jupiter', 'saturne'].map(n => `astres/${n}.webp?v=be55c965`),
  ...['metamorphous-latin-400', 'alegreya-latin-400', 'alegreya-latin-600', 'alegreya-greek-400', 'alegreya-greek-600'].map(n => `polices/${n}-normal.woff2`)];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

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
  const cle = page ? './' : e.request;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), garde = await cache.match(cle);
    const reseau = fetch(e.request);
    e.waitUntil(reseau.then(r => r.ok && cache.put(cle, r.clone())).catch(() => {})); /* la copie se termine même si la réponse gardée a été servie avant */
    if (!garde) return reseau;
    const lent = new Promise(ok => setTimeout(() => ok(garde), 2500));
    return Promise.race([reseau.then(r => r.ok ? r : garde), lent]).catch(() => garde);
  })());
  /* sans copie ni réseau, le navigateur affiche son propre message */
});
