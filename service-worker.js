const CACHE = 'vetcrm-v2';
const ASSETS = ['./crm.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', e=>{
  const url = e.request.url;

  // Nunca cachear o próprio service-worker
  if(url.endsWith('/service-worker.js')) return;

  // HTML: network-first (para pegar atualizações), fallback para cache offline
  if(e.request.mode === 'navigate' || url.endsWith('/crm.html') || url.endsWith('/')) {
    e.respondWith(
      fetch(e.request).then(res=>{
        const clone = res.clone();
        caches.open(CACHE).then(c=>c.put(e.request, clone));
        return res;
      }).catch(()=> caches.match(e.request).then(r=> r || caches.match('./crm.html')))
    );
    return;
  }

  // Demais assets: cache-first
  e.respondWith(
    caches.match(e.request).then(r=> r || fetch(e.request))
  );
});