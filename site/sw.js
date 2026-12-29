// Guarda o app para abrir sem internet. O texto da NAA e da NVT nunca é guardado aqui.
const N='avanco-v1',BASE=['./','index.html','app.css','app.js','config.js','plano.json','imagens.json','lugares.json','mapa.json','img/avanco-2027.webp','img/avanco.webp','img/nova-vida-tijuca.webp','fontes/montserrat-latin-wght-normal.woff2','fontes/montserrat-latin-wght-italic.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(N).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==N).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(N).then(x=>x.put(e.request,c)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('index.html'):Response.error()))));
});
