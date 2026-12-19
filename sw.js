// The saved copy of the app opens first, so it doesn't wait for the connection, and it works offline.
// Everything the app uses is in this list, except the install screenshots and the catalogue's pictures (see ART).
// VERSION is a fingerprint of these files. After changing, adding or removing any of them run: node tests/sw.test.js --stamp
const VERSION = 'f87974929d';
const NAME = 'my-figures-' + VERSION;
// The pictures of the catalogue are kept from one version to the next. js/pwa.js saves all those in assets/offline.json ahead of time. Raise the number if one changes but keeps its file name.
const ART = 'my-figures-art-1';
const FILES = [
  'index.html',
  'manifest.webmanifest',
  'assets/offline.json',
  'css/app.css',
  'css/home.css',
  'css/lab.css',
  'css/reports.css',
  'js/app.js',
  'js/catalog.js',
  'js/i18n.js',
  'js/known.js',
  'js/lookup.js',
  'js/match.js',
  'js/pages.js',
  'js/picture.js',
  'js/pwa.js',
  'js/reports.js',
  'js/results.js',
  'js/slider.js',
  'js/splash.js',
  'js/stage.js',
  'js/store.js',
  'js/studio.js',
  'js/wheel.js',
  'assets/fonts/amiri/amiri-400-arabic.woff2',
  'assets/fonts/amiri/amiri-400-latin-ext.woff2',
  'assets/fonts/amiri/amiri-400-latin.woff2',
  'assets/fonts/amiri/amiri-700-arabic.woff2',
  'assets/fonts/amiri/amiri-700-latin-ext.woff2',
  'assets/fonts/amiri/amiri-700-latin.woff2',
  'assets/fonts/amiri/amiri.css',
  'assets/fonts/noto-kufi-arabic/noto-kufi-arabic-arabic.woff2',
  'assets/fonts/noto-kufi-arabic/noto-kufi-arabic-latin-ext.woff2',
  'assets/fonts/noto-kufi-arabic/noto-kufi-arabic-latin.woff2',
  'assets/fonts/noto-kufi-arabic/noto-kufi-arabic.css',
  'assets/icons/icon.svg',
  'assets/icons/mogassamaty-192.png',
  'assets/icons/mogassamaty-512.png',
  'assets/vendor/gsap/CustomEase.min.js',
  'assets/vendor/gsap/gsap.min.js',
  'assets/vendor/three/three.min.js',
];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('my-figures-') && k !== NAME && k !== ART).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || e.request.headers.has('x-keep')) return;
  e.respondWith((async () => {
    const page = await caches.open(NAME), hit = await page.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true });
    if (hit) return hit;
    if (!url.pathname.includes('/assets/figures/')) return fetch(e.request);
    const art = await caches.open(ART), kept = await art.match(url.pathname);
    if (kept) return kept;
    const r = await fetch(e.request);
    if (r.status === 200) e.waitUntil(art.put(url.pathname, r.clone()));
    return r;
  })());
});
