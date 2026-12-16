const C="leke-fitness-v118";
const CORE=["./","./index.html","./manifest.webmanifest","./icon.svg","./install.html","./diag.html"];
const GAMES=["abe-invaders","ava-avantasia","ava-coin-catch","ava-orbit-hop","ava-lantern-crossing","ava-pendulum-post","ava-star-merge","leke-dash","leke-penalties","leke-tower"].flatMap(g=>["./games/"+g+"/","./games/"+g+"/index.html"]);
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(CORE).then(()=>Promise.allSettled(GAMES.map(g=>c.add(g))))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("message",e=>{if(e.data&&e.data.type==="SKIP_WAITING")self.skipWaiting()});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;const u=new URL(e.request.url);if(u.origin!==location.origin)return;
if(u.pathname.endsWith("/version.json")){e.respondWith(fetch(e.request,{cache:"no-store"}).catch(()=>new Response('{"offline":true}',{status:503,headers:{"Content-Type":"application/json"}})));return}
if(e.request.mode==="navigate"||u.pathname.endsWith("/index.html")||u.pathname.endsWith("/fitness/")){
 e.respondWith(fetch(e.request,{cache:"no-store"}).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(u.pathname.includes("/games/")?e.request:"./index.html",c))}return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match("./index.html"))));return}
e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match("./index.html"))))});
