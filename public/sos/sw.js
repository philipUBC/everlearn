// Bump the version whenever the static shell changes.
const prefix = 'everlearn-sos-' + self.registration.scope + '-';
const current = prefix + 'v5';
const files = [
  './index.html', './practice.html', './sos.css', './ui.js', './words.js',
  './live.js', './practice.js', './manifest.webmanifest', './icons.svg',
  './icon-192.png', './icon-512.png', './harbour.webp', './qr.png'
];
const absolute = file => new URL(file, self.registration.scope).href;
const allowed = new Set(files.map(absolute));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(current).then(cache => cache.addAll(
    [...allowed].map(url => new Request(url, {credentials:'omit', cache:'reload', redirect:'error'}))
  )));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== current)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  // SVG symbols and language links can carry fragments even when offline.
  const resource = new URL(event.request.url);
  resource.hash = '';
  const url = resource.href === self.registration.scope ? absolute('./index.html') : resource.href;
  if (!allowed.has(url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(current);
    return await cache.match(url) || fetch(event.request);
  })());
});
