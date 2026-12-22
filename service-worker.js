const CACHE = 'vetcrm-v3';
const ASSETS = [
    './crm.html',
    './receita.html',
    './admin/index.html',
    './manifest.json',
    './css/app.css',
    './js/util.js',
    './js/store.js',
    './js/auth.js',
    './js/financeiro.js',
    './js/ui.js',
    './assets/logo.webp',
    './assets/logo.png',
    './assets/icon-192.png',
    './assets/icon-512.png',
    './assets/icon-maskable-192.png',
    './assets/icon-maskable-512.png'
];

self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE).then((cache) => cache.addAll(ASSETS))
    );
    self.skipWaiting();
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', (e) => {
    if (e.request.method !== 'GET') return;

    const url = new URL(e.request.url);
    if (url.origin !== self.location.origin) return;
    if (url.pathname.endsWith('/service-worker.js')) return;

    // HTML / navegação: network-first com fallback offline
    const isHtml =
        e.request.mode === 'navigate' ||
        url.pathname.endsWith('.html') ||
        url.pathname.endsWith('/');

    if (isHtml) {
        e.respondWith(
            fetch(e.request)
                .then((res) => {
                    if (res && res.ok) {
                        const clone = res.clone();
                        caches.open(CACHE).then((c) => c.put(e.request, clone));
                    }
                    return res;
                })
                .catch(() =>
                    caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./crm.html'))
                )
        );
        return;
    }

    // Demais assets estáticos: cache-first com atualização em background
    e.respondWith(
        caches.match(e.request, { ignoreSearch: true }).then((cached) => {
            const networkFetch = fetch(e.request)
                .then((res) => {
                    if (res && res.ok) {
                        const clone = res.clone();
                        caches.open(CACHE).then((c) => c.put(e.request, clone));
                    }
                    return res;
                })
                .catch(() => cached);
            return cached || networkFetch;
        })
    );
});
