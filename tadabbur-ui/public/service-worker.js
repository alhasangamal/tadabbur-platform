const CACHE_NAME = 'tadabbur-cache-v4';
const SHELL = '/index.html';
const PRECACHE = [SHELL, '/manifest.json', '/favicon.ico', '/logo192.png', '/logo512.png'];
// Build files carry a hash of their content in the name, so a cached copy is never outdated
const HASHED_ASSET = /^\/static\/.+\.[0-9a-f]{8,}\..+$/;
const MAX_ENTRIES = 120;

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(PRECACHE)));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(names => Promise.all(names.filter(name => name !== CACHE_NAME).map(name => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

const isHtml = response => (response.headers.get('content-type') || '').includes('text/html');

async function openPage(event) {
  try {
    const response = await fetch(event.request);
    if (response.ok && isHtml(response)) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(SHELL, copy)));
    }
    return response;
  } catch (error) {
    // Offline: every route is served by the same page
    return (await caches.match(SHELL)) || Response.error();
  }
}

async function openAsset(event) {
  const cached = await caches.match(event.request);
  if (cached) return cached;
  const response = await fetch(event.request);
  // A missing file is answered with the HTML page; never store that as a script
  if (response.ok && !isHtml(response)) {
    const copy = response.clone();
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(event.request, copy);
      const stored = (await cache.keys()).filter(request => HASHED_ASSET.test(new URL(request.url).pathname));
      await Promise.all(stored.slice(0, Math.max(0, stored.length - MAX_ENTRIES)).map(request => cache.delete(request)));
    })());
  }
  return response;
}

// Surahs, topics and graph: fresh when online, the last copy when not
async function openData(event) {
  try {
    const response = await fetch(event.request);
    if (response.ok && !isHtml(response)) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)));
    }
    return response;
  } catch (error) {
    return (await caches.match(event.request)) || Response.error();
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(openPage(event));
  } else if (HASHED_ASSET.test(url.pathname)) {
    event.respondWith(openAsset(event));
  } else if (url.pathname.startsWith('/data/')) {
    event.respondWith(openData(event));
  } else if (PRECACHE.includes(url.pathname)) {
    event.respondWith(fetch(request).catch(async () => (await caches.match(request)) || Response.error()));
  }
});
