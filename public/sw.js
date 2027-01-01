/* Success Point School — Teacher & Student Portal Service Worker */
const SW_VERSION = 'v1';
const STATIC_CACHE = `sps-pwa-static-${SW_VERSION}`;
const ASSET_CACHE = `sps-pwa-assets-${SW_VERSION}`;

const PRECACHE_URLS = [
  '/offline',
  '/images/logo.jpeg',
  '/icons/student/icon-192x192.png',
  '/icons/student/icon-512x512.png',
  '/icons/teacher/icon-192x192.png',
  '/icons/teacher/icon-512x512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            cache.add(new Request(url, { cache: 'reload' })).catch(() => null)
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const validCaches = new Set([STATIC_CACHE, ASSET_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (!validCaches.has(key)) {
              return caches.delete(key);
            }
            return Promise.resolve();
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (!event.data || typeof event.data !== 'object') return;

  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  if (event.data.type === 'CLEAR_RUNTIME_CACHE') {
    event.waitUntil(caches.delete(ASSET_CACHE));
  }
});

function isPortalNavigationPath(pathname) {
  return (
    pathname.startsWith('/teacher') ||
    pathname.startsWith('/student') ||
    pathname === '/login' ||
    pathname === '/offline'
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Only handle GET requests
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Ignore cross-origin requests (Cloudinary, Google Translate, YouTube, etc.)
  if (url.origin !== self.location.origin) return;

  // Strict security rule: NEVER cache API or Admin routes
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/admin')) {
    return;
  }

  // 1. Next.js immutable static bundles (/_next/static/*) -> Cache-First
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.open(ASSET_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response && response.ok && response.type === 'basic') {
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      })
    );
    return;
  }

  // 2. PWA Icons & School Static Images (/icons/*, /images/*) -> Stale-While-Revalidate
  if (url.pathname.startsWith('/icons/') || url.pathname.startsWith('/images/')) {
    event.respondWith(
      caches.open(ASSET_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((response) => {
            if (response && response.ok && response.type === 'basic') {
              cache.put(request, response.clone()).catch(() => {});
            }
            return response;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(networkPromise);
          return cached;
        }
        const fresh = await networkPromise;
        return fresh || new Response('', { status: 404 });
      })
    );
    return;
  }

  // 3. Portal Page Navigations (/teacher/*, /student/*, /login) -> Network-First with Offline Fallback
  if (request.mode === 'navigate' && isPortalNavigationPath(url.pathname)) {
    event.respondWith(
      fetch(request).catch(async () => {
        const offlinePage = await caches.match('/offline');
        if (offlinePage) return offlinePage;
        return new Response(
          '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline | Success Point School</title></head><body style="font-family:system-ui,sans-serif;background:#0f172a;color:#fff;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center"><div><h1 style="margin:0 0 8px">You are offline</h1><p style="color:#94a3b8;margin:0 0 20px">Please check your internet connection and try again.</p><button onclick="location.reload()" style="background:#10b981;color:#fff;border:0;padding:12px 24px;border-radius:12px;font-weight:700;cursor:pointer">Retry</button></div></body></html>',
          {
            status: 503,
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
          }
        );
      })
    );
  }
});
