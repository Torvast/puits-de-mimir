/* Hors-ligne : le réseau d'abord, pour avoir toujours la dernière version, et la copie gardée s'il manque ou traîne. */
const CACHE = 'puits-30';
const FICHIERS = ['./', 'astro.js?v=7', 'textes.js?v=28', 'recits.js?v=3', 'sons.js?v=3', 'zodiaque.js?v=2', 'prenoms.js?v=4', 'earcut.js?v=1', 'relief.js?v=3', 'ciel.json?v=5', 'manifest.webmanifest', 'icone.svg', 'icone-192.png', 'pierre/relief.webp?v=1', 'pierre/couleur.webp?v=1', ...['lune', 'venus', 'mercure', 'mars', 'jupiter', 'saturne'].map(n => `astres/${n}.webp?v=1`),
  ...['metamorphous-latin-400', 'alegreya-latin-400', 'alegreya-latin-600', 'alegreya-greek-400', 'alegreya-greek-600'].map(n => `polices/${n}-normal.woff2`)];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

/* « Le ciel de Narbonne » partage la même origine : on ne touche qu'à nos propres caches */
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('puits-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const page = e.request.mode === 'navigate', cle = page ? './' : e.request;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), garde = await cache.match(cle);
    const reseau = fetch(e.request).then(r => { if (r.ok) cache.put(cle, r.clone()); return r; });
    if (!garde) return reseau;
    const lent = new Promise(ok => setTimeout(() => ok(garde), 2500));
    return Promise.race([reseau.then(r => r.ok ? r : garde), lent]).catch(() => garde);
  })());
  /* sans copie ni réseau, le navigateur affiche son propre message */
});
