/* v2.7.3b — الصفحة بتيجي من النت الأول، والكاش للطوارئ بس.
   يعني أي تحديث بيرفع index.html بيظهر من أول فتحة، من غير ما ترفع sw.js تاني. */
const C='sitefiles-2.7.3b';
const A=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const c=await caches.open(C);
  await Promise.all(A.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})));
  await self.skipWaiting();
})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const ks=await caches.keys();
  await Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)));
  await self.clients.claim();
})())});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  if(r.mode==='navigate'){
    e.respondWith((async()=>{
      try{
        const net=await Promise.race([fetch(r,{cache:'reload'}),new Promise((_,rej)=>setTimeout(()=>rej(new Error('slow')),4000))]);
        if(net&&net.ok){const c=await caches.open(C);c.put(r,net.clone());return net}
        throw new Error('bad');
      }catch(err){
        const c=await caches.match(r,{ignoreSearch:true})||await caches.match('./index.html',{ignoreSearch:true})||await caches.match('./');
        return c||fetch(r);
      }
    })());
    return;
  }
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>{
    const net=fetch(r).then(res=>{if(res.ok&&new URL(r.url).origin===location.origin){caches.open(C).then(c=>c.put(r,res.clone()))}return res}).catch(()=>hit);
    return hit||net;
  }));
});
