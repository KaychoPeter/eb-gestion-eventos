/* ===== EB Eventos — service worker (funcionamiento sin conexión) ===== */
const CACHE = 'eb-eventos-v2';
const ARCHIVOS = [
  './',
  'index.html',
  'css/styles.css',
  'js/vendor/chart.umd.min.js',
  'js/db.js',
  'js/app.js',
  'js/views.js',
  'js/panel.js',
  'js/mas.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then(claves => Promise.all(claves.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* caché primero; si no está, red (y se guarda para la próxima) */
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(res =>
      res || fetch(e.request).then(resRed => {
        const copia = resRed.clone();
        if (resRed.ok && e.request.url.startsWith(self.location.origin)) {
          caches.open(CACHE).then(c => c.put(e.request, copia));
        }
        return resRed;
      })
    )
  );
});
