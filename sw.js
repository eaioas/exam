/* Работа без интернета. Страница: сначала из сети, без связи или при медленной сети — сохранённая.
   Картинки: имя файла — отпечаток содержимого, поэтому сохранённая копия не устаревает. */
const SHELL='patan-7480dcd523',IMG='patan-img',FILES=['./','patfiz.html','farma.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('patan-')&&k!==SHELL&&k!==IMG).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const first=async(name,req)=>{const c=await caches.open(name),hit=await c.match(req);if(hit)return hit;const r=await fetch(req);if(r.ok)c.put(req,r.clone());return r};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.includes('/img/'))return e.respondWith(first(IMG,e.request));
 if(e.request.mode!=='navigate')return e.respondWith(first(SHELL,e.request));
 const key=/\/(index\.html)?$/.test(u.pathname)?'./':u.pathname;
 const net=fetch(e.request).then(async r=>{if(r.ok&&!r.redirected)await(await caches.open(SHELL)).put(key,r.clone());return r});
 e.waitUntil(net.catch(()=>{}));
 e.respondWith((async()=>{const c=await caches.open(SHELL),saved=await c.match(key)||await c.match('./');if(!saved)return net;
  return Promise.race([net,new Promise(ok=>setTimeout(ok,3000,saved))]).catch(()=>saved)})())});
