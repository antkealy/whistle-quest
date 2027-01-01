// Whistle Quest Offline Service Worker (GitHub Pages & iPad Safari compatible)
const CACHE_NAME = 'whistle-quest-offline-v2';

const APP_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  './js/notes.js',
  './js/audio.js',
  './js/pitch.js',
  './js/songs.js',
  './js/whistle-svg.js',
  './js/staff.js',
  './js/forest.js',
  './js/rewards.js',
  './js/games.js',
  './js/party.js',
  './js/book-builder.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Network-first for same-origin app assets so updates arrive automatically when online,
// with instant offline cache fallback when disconnected!
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) {
    // External resources (like optional Google Fonts): try network, fail softly when offline
    event.respondWith(fetch(event.request).catch(() => new Response('', { status: 204 })));
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request, { ignoreSearch: true }).then((cached) => {
          if (cached) return cached;
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return new Response('Offline', { status: 503 });
        })
      )
  );
});
