/* Aby nástroje na mslanec.cz fungovaly i bez internetu.
   S připojením se vždycky bere čerstvá verze, bez něj uložená kopie. */
const SKLAD='mslanec-8';
const SOUBORY=['/','/kalkulacka.html','/prevodnik.html','/zdravi.html','/bodytracker.html','/bim-a-ai.html','/reporty.html','/roi-kalkulator.html','/kondice.html','/hra.html','/tracker.css','/tracker.js','/instalace.js','/statistika.js',
 '/martin-slanec.jpg','/fonts/archivo-latin.woff2','/fonts/archivo-latin-ext.woff2'];
const klic=u=>{const p=new URL(u,location.origin).pathname;return p==='/index.html'?'/':p};
self.addEventListener('install',e=>{self.skipWaiting();
  e.waitUntil(caches.open(SKLAD).then(c=>Promise.all(SOUBORY.map(async f=>{const r=await fetch(f,{cache:'reload'});if(!r.ok)throw new Error(f);await c.put(f,r)}))))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('mslanec-')&&k!==SKLAD)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||u.pathname==='/sw.js')return;
  e.respondWith((async()=>{
    const c=await caches.open(SKLAD),k=klic(r.url),ulozene=await c.match(k);
    if(ulozene&&/\.(woff2|jpg|png)$/.test(k))return ulozene;
    const sit=fetch(r.url,{cache:'no-cache'}).then(o=>{
      if(o.redirected&&r.mode==='navigate')return Response.redirect(o.url);
      if(o.ok&&(ulozene||SOUBORY.includes(k)))e.waitUntil(c.put(k,o.clone()));
      return o});
    if(!ulozene)return sit.catch(async x=>{if(r.mode==='navigate')return c.match('/');throw x});
    /* slabý signál: po třech vteřinách se ukáže uložená kopie */
    return Promise.race([sit.catch(()=>ulozene),new Promise(h=>setTimeout(()=>h(ulozene),3000))]);
  })());
});
