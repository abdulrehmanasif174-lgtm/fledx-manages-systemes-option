const CACHE_NAME = 'fledx-pwa-rider-v8';
const STATIC_PRECACHE = [
  '/offline.html',
  '/rider/icons/rider-192.png',
  '/rider/icons/rider-512.png',
  '/rider/icons/rider.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_PRECACHE))
      .catch(() => {})
      .finally(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((k) => k.startsWith('fledx-pwa-rider-') && k !== CACHE_NAME)
        .map((k) => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept or cache API calls, auth, manifests, service workers, or dev bundler modules
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.endsWith('/sw.js') ||
    url.pathname === '/sw.js' ||
    url.pathname === '/dev-sw.js' ||
    url.pathname.endsWith('.webmanifest') ||
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/node_modules/')
  ) {
    return;
  }

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        return await fetch(req);
      } catch {
        const offline = await caches.match('/offline.html');
        if (offline) return offline;
        return new Response('Offline — Please reconnect to continue.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })());
    return;
  }

  const isStaticAsset =
    url.pathname.includes('/icons/') ||
    url.pathname.startsWith('/assets/') ||
    url.pathname === '/offline.html' ||
    /\.(js|css|png|svg|ico|webp|woff2?)$/i.test(url.pathname);

  if (!isStaticAsset) return;

  event.respondWith((async () => {
    try {
      const networkRes = await fetch(req);
      if (networkRes && networkRes.ok) {
        const cache = await caches.open(CACHE_NAME);
        cache.put(req, networkRes.clone()).catch(() => {});
      }
      return networkRes;
    } catch {
      const cached = await caches.match(req);
      if (cached) return cached;
      return new Response('', { status: 503, statusText: 'Offline asset unavailable' });
    }
  })());
});

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { notification: { title: 'FLEDX Rider', body: event.data ? event.data.text() : '' } };
  }
  const n = payload.notification || payload;
  const title = n.title || 'FLEDX Rider Alert';
  const options = {
    body: n.body || 'You have a new FLEDX notification.',
    icon: '/rider/icons/rider-192.png',
    badge: '/rider/icons/rider-192.png',
    data: { url: (payload.data && payload.data.url) || '/rider/' },
    tag: (payload.data && payload.data.type) || 'fledx-rider-alert',
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/rider/';
  event.waitUntil((async () => {
    const windowClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windowClients) {
      if (client.url.includes('/rider/') && 'focus' in client) {
        return client.focus();
      }
    }
    if (self.clients.openWindow) {
      return self.clients.openWindow(targetUrl);
    }
  })());
});

