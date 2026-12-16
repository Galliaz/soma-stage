// Only cache this subsite. Never handle SOMA, uploads, API requests, or video ranges.
const root = new URL(self.registration.scope);
const version = 'chroma-studio-5e43c9d2811a';
const entry = root.href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    try {
      const res=await fetch(entry,{cache:'only-if-cached',mode:'same-origin'});
      if(res.ok&&res.headers.get('content-type')?.includes('text/html')&&
          (await res.clone().text()).includes('name="chroma-release"')){
        await (await caches.open(version)).put(entry,res);
      }
    } catch {}
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith('chroma-studio-')&&k!==version).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==root.origin||!url.pathname.startsWith(root.pathname)||req.headers.has('range'))return;
  const path=url.pathname.slice(root.pathname.length);
  const page=req.mode==='navigate'&&(path===''||path==='index.html');
  const art=/^assets\/fast\/[\w-]+\.(webp|woff2)$/.test(path);
  if(!page&&!art)return;
  const key=page?entry:new URL(path,entry).href;
  const cache=caches.open(version);
  const saved=cache.then(c=>c.match(key)).catch(()=>null);
  // Revalidate the page each time. A recent visit keeps navigation responsive
  // if the CDN stalls, and a version change invalidates saved artwork.
  let eventCacheWrite;
  const network=(async()=>{
    if(art){
      const found=await saved;
      if(found)return found;
    }
    const res=await fetch(req);
    const mime=res.headers.get('content-type')||'';
    if(res.ok&&res.status===200&&!res.redirected&&
       (page?mime.includes('text/html'):/^(image\/webp|font\/woff2|application\/font-woff2)/i.test(mime))){
      const copy=res.clone();
      eventCacheWrite=(async()=>{
        if(page&&!(await copy.clone().text()).includes('name="chroma-release"'))return;
        await (await cache).put(key,copy);
      })().catch(()=>{});
    }
    if(!res.ok&&page&&await saved)return saved;
    return res;
  })();
  event.waitUntil(network.then(()=>eventCacheWrite).catch(()=>{}));
  event.respondWith((async()=>{
    if(page&&!url.search){
      const old=await saved;
      if(old)return Promise.race([network.catch(()=>old),new Promise(resolve=>setTimeout(()=>resolve(old),1400))]);
    }
    try{return await network}catch(error){
      const old=await saved;
      if(old)return old;
      throw error;
    }
  })());
});
