// Flex of the Bloodline — Offline-First Service Worker (Cache-First for Local App Shell & Assets)

const CACHE_NAME = 'flex-bloodline-v6';

const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './manifest.webmanifest',
  './src/main.js',
  './src/audio.js',
  './src/haptics.js',
  './src/trophyCard.js',
  './src/bloodline.js',
  './src/cards.js',
  './src/combat.js',
  './src/enemies.js',
  './src/portrait.js',
  './src/world.js',
  './assets/varek.jpg',
  './assets/overlord_sultan.jpg',
  './assets/overlord_chrome.jpg',
  './assets/overlord_skull.jpg',
  './assets/goblins.jpg',
  './assets/bram.jpg',
  './assets/snively.jpg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          CORE_ASSETS.map((url) =>
            cache.add(new Request(url, { cache: 'reload' }))
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never cache Nominatim reverse-geocoding; let app's graceful offline GPS fallback handle errors
  if (url.hostname.includes('openstreetmap.org')) {
    return;
  }

  // Cache-first for all same-origin app shell files, scripts, styles, and artwork
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response && response.ok && response.type === 'basic') {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => {
            if (request.mode === 'navigate') {
              return caches.match('./index.html');
            }
            return Response.error();
          });
      })
    );
    return;
  }

  // Cache-first with silent fallback for Google Fonts so typography works offline once cached
  if (url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com')) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached || Response.error());
      })
    );
  }
});
