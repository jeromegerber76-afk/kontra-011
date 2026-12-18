/*
 * KONTRA AG – einfacher Offline-Cache.
 * Seiten (Navigation): zuerst Netz, sonst Cache. Dateien (JS/CSS/Schrift/Bilder/Audio): zuerst Cache.
 * Speichert nur Dateien dieser App vom eigenen Server – keine fremden Anfragen, keine Daten.
 * Beim Build trägt vite.config.ts alle App-Dateien in PRECACHE ein und setzt einen neuen CACHE-Namen,
 * damit schon der erste Besuch über HTTPS die ganze App offline verfügbar macht.
 */
const CACHE = 'kontra011-e5e7b0b45e';
const PRECACHE = ["./","./assets/archivo-latin-ext-wdth-normal-7khWdh9v.woff2","./assets/archivo-latin-wdth-normal-DY7AcnAa.woff2","./assets/archivo-vietnamese-wdth-normal-rJmnGBSt.woff2","./assets/index-B__xh5MA.css","./assets/index-CuVA4x5P.js","./favicon.svg","./index.html","./media/beispiel-garten.svg"];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(PRECACHE))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Range-Anfragen (Audio) nicht abfangen – Browser regeln das selbst.
  if (req.headers.has('range')) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./'))),
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
