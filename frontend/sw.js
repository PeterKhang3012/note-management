const version='nep-shell-v1'
const assets=['/','/css/app.css','/js/ui.js','/js/app.js','/js/storage.js']
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('nep-shell-')&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||url.origin!==location.origin||!assets.includes(url.pathname))return
 e.respondWith((async()=>{
  const c=await caches.open(version)
  try{
   const r=await fetch(e.request)
   if(r.ok)await c.put(url.pathname,r.clone())
   return r
  }catch{return c.match(url.pathname)}
 })())
})
