// Flex of the Bloodline — Offline-First Service Worker (Cache-First for Local App Shell & Assets)

const CACHE_NAME = 'flex-bloodline-v12';

const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './manifest.webmanifest',
  './src/main.js',
  './src/sfx.js',
  './src/audio.js',
  './src/haptics.js',
  './src/trophyCard.js',
  './src/bloodline.js',
  './src/cards.js',
  './src/combat.js',
  './src/enemies.js',
  './src/portrait.js',
  './src/world.js',
  // Banners
  './assets/banners/iron-anchor-gym-header.jpg',
  // Tiered Arenas
  './assets/arenas/corner-store.jpg',
  './assets/arenas/graffiti-alley.jpg',
  './assets/arenas/kumite-floor.jpg',
  './assets/arenas/midnight-mall-carpark.jpg',
  // Playable Heirs
  './assets/heirs/aerobics-crusher.jpg',
  './assets/heirs/farmhand.jpg',
  './assets/heirs/gym-rat.jpg',
  './assets/heirs/pub-bouncer.jpg',
  './assets/heirs/street-scrapper.jpg',
  // Tier 1 Street Mobs
  './assets/enemies/tier1/crowbar-heavy.jpg',
  './assets/enemies/tier1/grease-monkey.jpg',
  './assets/enemies/tier1/punk-chain-swinger.jpg',
  './assets/enemies/tier1/skate-punk.jpg',
  './assets/enemies/tier1/switchblade-mugger.jpg',
  './assets/enemies/tier1/varsity-slugger.jpg',
  // Tier 2 Lieutenants
  './assets/enemies/tier2/boris-romanov.jpg',
  './assets/enemies/tier2/mad-dog-murdock.jpg',
  './assets/enemies/tier2/roxy-valdez.jpg',
  './assets/enemies/tier2/steel-jaw-vance.jpg',
  './assets/enemies/tier2/viper-lee.jpg',
  // Tier 3 Overlords
  './assets/enemies/tier3/baron-von-fume.jpg',
  './assets/enemies/tier3/big-daddy-suede.jpg',
  './assets/enemies/tier3/brutus-velvet-sultan.jpg',
  './assets/enemies/tier3/colonel-iron-lats.jpg',
  './assets/enemies/tier3/kazuma-chrome-flexer.jpg',
  // Rare Encounters
  './assets/enemies/rare/commissioner-sterling.jpg',
  // Merchants
  './assets/merchants/barbs-pawn.jpg',
  './assets/merchants/big-kev.jpg',
  './assets/merchants/old-man-iron.jpg',
  './assets/merchants/shady-sal.jpg',
  './assets/merchants/synth-wave-stevie.jpg',
  // Key Card Artworks
  './assets/cards/bob-and-weave.jpg',
  './assets/cards/folding-chair.jpg',
  './assets/cards/pre-workout.jpg',
  './assets/cards/slap-of-disrespect.jpg',
  './assets/cards/trolley-charge.jpg',
  './assets/cards/whats-that-behind-you.jpg',
  // PWA App Icons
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
