// Service worker: guarda la app en el teléfono para que abra sin señal.
// Al cambiar index.html, subir el número de versión para que los celulares la actualicen.
const CACHE = 'deposito-v2';
const ARCHIVOS = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Solo archivos propios; las llamadas a Apps Script van directo a la red
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  // Red primero (para tomar versiones nuevas), y si no hay señal, lo guardado
  e.respondWith(
    fetch(e.request)
      .then(r => {
        const copia = r.clone();
        caches.open(CACHE).then(c => c.put(e.request, copia));
        return r;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
