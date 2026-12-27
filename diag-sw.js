const log=[], cas=['direct','clone','copie'];
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const c=await caches.open('neuf'), v=await caches.open('vieux');
  for(const o of ['synth','reseau'])for(const k of cas){const n=`${o}-${k}.txt`;try{
    const r=await v.match(n);
    if(k==='direct')await c.put(n,r);
    if(k==='clone')await c.put(n,r.clone());
    if(k==='copie')await c.put(n,new Response(await r.arrayBuffer(),{headers:r.headers}));
    const a=await c.match(n);log.push([n,'avant suppression',!!a,a&&await a.text()]);
  }catch(x){log.push([n,'erreur',String(x)])}}
  await caches.delete('vieux');
  for(const o of ['synth','reseau'])for(const k of cas){const n=`${o}-${k}.txt`;const a=await c.match(n);log.push([n,'après suppression',!!a,a&&await a.text().catch(String)]);}
  await self.clients.claim();
})().catch(x=>log.push(['fatal',String(x)]))));
self.addEventListener('message',e=>e.ports[0].postMessage(log));
