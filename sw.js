/* Hors-ligne : le réseau d'abord, pour avoir toujours la dernière version, et la copie gardée s'il manque ou traîne. */
const CACHE = 'puits-dc965a95';
const FICHIERS = ['./', 'astro.js?v=f33dfd34', 'textes.js?v=fb059391', 'recits.js?v=416849e1', 'sons.js?v=b160e394', 'zodiaque.js?v=30cb5807', 'prenoms.js?v=1a1e7a3f', 'histoires.js?v=89bde616', 'histoires-1.js?v=40c8a3d1', 'histoires-2.js?v=a47c4da9', 'earcut.js?v=7a10682e', 'relief.js?v=a93a80c2', 'ciel.json?v=4717491f', 'manifest.webmanifest', 'icone.svg', 'icone-192.png', 'pierre/relief.webp?v=7bf87968', 'pierre/couleur.webp?v=7bf87968', ...['lune', 'venus', 'mercure', 'mars', 'jupiter', 'saturne'].map(n => `astres/${n}.webp?v=be55c965`),
  ...['metamorphous-latin-400', 'alegreya-latin-400', 'alegreya-latin-600', 'alegreya-greek-400', 'alegreya-greek-600'].map(n => `polices/${n}-normal.woff2`)];

/* Tout ou rien. Pendant une mise en ligne, le serveur peut donner la nouvelle page et un ancien fichier : « ?v= » est l'empreinte du fichier, on la refait ici.
   Un désaccord, et l'installation est abandonnée : la copie d'avant reste, la prochaine visite recommence */
const empreinte = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 8);
const annoncee = f => /^[\w-]+\.\w+\?v=(\w+)$/.exec(f)?.[1];
const saine = async (f, r) => !annoncee(f) || await empreinte(r.clone()) === annoncee(f);
self.addEventListener('install', e => e.waitUntil((async () => {
  /* un fichier déjà gardé sous la même empreinte n'est pas retéléchargé : une histoire de plus ne coûte pas deux mégaoctets */
  const c = await caches.open(CACHE), copies = (await caches.keys()).filter(k => k.startsWith('puits-')), aPrendre = [];
  for (const f of FICHIERS) {
    let r; if (f.includes('?v=')) for (const k of copies) { r = await (await caches.open(k)).match(f); if (r && await saine(f, r)) break; r = null; }
    if (r) await c.put(f, r); else aPrendre.push(new Request(f, { cache: 'reload' }));
  }
  await c.addAll(aPrendre);
  const page = await (await c.match('./')).text();
  for (const f of FICHIERS) if (annoncee(f) && !(page.includes(f) && await saine(f, await c.match(f)))) throw new Error(f + ' : autre version');
  await self.skipWaiting();
})()));

/* « Le ciel de Narbonne » partage la même origine : on ne touche qu'à nos propres caches.
   Les listes et les voix chargées à la demande passent dans la nouvelle copie : sinon chaque mise à jour les ferait perdre hors ligne */
const LISTES = ['communes.txt', 'prenoms-france.txt', 'voix/souffles.mp3?v=3434fc2c', 'voix/chants.mp3?v=3434fc2c'];
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  for (const k of (await caches.keys()).filter(k => k.startsWith('puits-') && k !== CACHE)) {
    try { const vieux = await caches.open(k); for (const f of LISTES) { const r = await vieux.match(f); if (r && !await c.match(f)) await c.put(f, r); } } catch { /* tant pis : elles se rechargent avec le réseau */ }
    await caches.delete(k);
  }
  await self.clients.claim();
})()));

/* la page elle-même, avec ou sans ?lang= ; une image ou un texte du site ouvert dans un onglet n'est pas la page, et ne doit pas prendre sa place */
const RACINE = new URL('./', location).pathname, PAGE = [RACINE, RACINE + 'index.html'];

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const page = PAGE.includes(url.pathname);
  if (e.request.mode === 'navigate' && !page) return;
  const cle = page ? './' : e.request, fige = !page && url.searchParams.has('v'), nom = url.pathname.slice(RACINE.length) + url.search;
  e.respondWith((async () => {
    /* mémoire pleine ou abîmée : la copie manque, mais la page doit venir du réseau comme si de rien n'était */
    const cache = await caches.open(CACHE).catch(() => null), garde = await cache?.match(cle).catch(() => undefined);
    if (garde && fige) return garde; /* l'empreinte est dans l'adresse : ce fichier ne change pas, et une ancienne page ne reçoit pas un nouveau script */
    const reseau = fetch(e.request);
    /* la page n'est gardée qu'à l'installation, avec tous ses fichiers : seule, elle demanderait hors ligne des fichiers qui n'y sont pas.
       Pour le reste, la copie se termine même si la réponse gardée a été servie avant ; un fichier qui n'a pas l'empreinte annoncée est servi, jamais gardé */
    if (!page && cache) e.waitUntil(reseau.then(async r => { if (!r.ok) return; const copie = r.clone(); if (await saine(nom, r)) await cache.put(cle, copie); }).catch(() => {}));
    if (!garde) return reseau;
    const lent = new Promise(ok => setTimeout(() => ok(garde), 2500));
    return Promise.race([reseau.then(r => r.ok ? r : garde), lent]).catch(() => garde);
  })());
  /* sans copie ni réseau, le navigateur affiche son propre message */
});
