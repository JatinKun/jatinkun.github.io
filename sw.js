const C="reloop-v5",SHELL=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).catch(()=>{}));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Opens instantly from the saved copy, then refreshes it quietly. Only Reloop's own files are cached;
// Supabase data, photos and fonts always use the network.
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin)return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(saved=>{
    const net=fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>saved||caches.match("./index.html"));
    return saved||net;
  }));
});
async function refreshShell(){const c=await caches.open(C);await Promise.all(SHELL.map(u=>fetch(u,{cache:"no-store"}).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))}
// Background sync: when the phone comes back online, refresh the saved app files.
self.addEventListener("sync",e=>{if(e.tag==="reloop-sync")e.waitUntil(refreshShell())});
// Periodic sync: keep the saved app files fresh about once a day (when the browser allows it).
self.addEventListener("periodicsync",e=>{if(e.tag==="reloop-refresh")e.waitUntil(refreshShell())});
// Push notifications: ready for when a push server is added. Nothing is sent until then.
self.addEventListener("push",e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){d={body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.title||"Reloop",{body:d.body||"You have a new update",icon:"icon-192.png",badge:"icon-192.png",data:{url:d.url||"./"}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.url)||"./";
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{for(const c of cs){if("focus" in c)return c.focus()}return clients.openWindow(u)}))});
