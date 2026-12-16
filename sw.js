// The saved copy of the app opens first, so it doesn't wait for the connection, and it works offline.
// Everything the app uses is in this list; only the install screenshots are left out.
// VERSION is a fingerprint of these files. After changing, adding or removing any of them run: node tests/sw.test.js --stamp
const VERSION = 'fdefebaacb';
const NAME = 'my-figures-' + VERSION;
const FILES = [
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'css/home.css',
  'css/lab.css',
  'js/app.js',
  'js/known.js',
  'js/lookup.js',
  'js/match.js',
  'js/pages.js',
  'js/picture.js',
  'js/pwa.js',
  'js/samples.js',
  'js/sculpt.js',
  'js/slider.js',
  'js/splash.js',
  'js/stage.js',
  'js/store.js',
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
  .then(ks => Promise.all(ks.filter(k => k.startsWith('my-figures-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const page = await caches.open(NAME);
    return await page.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true }) || fetch(e.request);
  })());
});
