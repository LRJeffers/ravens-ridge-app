const CACHE_NAME = 'ravens-ridge-v2.2';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './assets/images/noir_1.png',
  './assets/images/noir_1.jpg',
  './assets/images/morwyn_shade.png',
  './assets/images/ainsley_final.jpg',
  './assets/images/ainsley_neutral.jpg',
  './assets/images/drake_neutral.png',
  './assets/images/killian_neutral.png',
  './assets/images/cassidy_viva.jpg',
  './assets/images/cassidy_memorial.png',
  './assets/images/eliott_neutral.png',
  './assets/images/eliott_final.png',
  './assets/images/bridget_neutral.png',
  './assets/images/bridget_final.png',
  './assets/images/harlan_neutral.png',
  './assets/images/harlan_final.png',
  './assets/images/fin_cronicas_rr.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
        console.warn('Cache pre-fetch non-critical error:', err);
      });
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('Borrando cache antiguo:', key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Network-First para HTML (siempre busca versión fresca si hay red)
// Cache-First para imágenes y assets multimedia
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const isHtml = event.request.mode === 'navigate' || 
                 (event.request.headers.get('accept') && event.request.headers.get('accept').includes('text/html'));

  if (isHtml) {
    // NETWORK-FIRST para HTML
    event.respondWith(
      fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => {
        return caches.match(event.request).then((cached) => {
          return cached || caches.match('./index.html');
        });
      })
    );
    return;
  }

  // CACHE-FIRST para imágenes, fuentes, estilos y audios
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      return fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      });
    })
  );
});
