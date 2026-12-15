// Keeps a copy of the page so it opens offline. Online, the newest files always win.
const NAME = 'my-figures-1';
const FILES = [
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'css/home.css',
  'css/lab.css',
  'js/app.js',
  'js/lookup.js',
  'js/match.js',
  'js/pages.js',
  'js/picture.js',
  'js/samples.js',
  'js/sculpt.js',
  'js/slider.js',
  'js/stage.js',
  'js/store.js',
  'js/wheel.js',
  'assets/fonts/markazi-text/markazi-text-arabic.woff2',
  'assets/fonts/markazi-text/markazi-text.css',
  'assets/fonts/noto-sans-arabic/noto-sans-arabic-arabic.woff2',
  'assets/fonts/noto-sans-arabic/noto-sans-arabic.css',
  'assets/fonts/pixelcaps/pixelcaps.woff2',
  'assets/fonts/ui/cormorant-garamond-italic-latin-ext.woff2',
  'assets/fonts/ui/cormorant-garamond-italic-latin.woff2',
  'assets/fonts/ui/cormorant-garamond-latin-ext.woff2',
  'assets/fonts/ui/cormorant-garamond-latin.woff2',
  'assets/fonts/ui/inter-latin-ext.woff2',
  'assets/fonts/ui/inter-latin.woff2',
  'assets/fonts/ui/montserrat-latin-ext.woff2',
  'assets/fonts/ui/montserrat-latin.woff2',
  'assets/fonts/ui/sometype-mono-latin-ext.woff2',
  'assets/fonts/ui/sometype-mono-latin.woff2',
  'assets/fonts/ui/ui.css',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
  'assets/icons/icon.svg',
  'assets/vendor/gsap/CustomEase.min.js',
  'assets/vendor/gsap/gsap.min.js',
  'assets/vendor/three/three.min.js',
];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('my-figures-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(NAME), saved = () => cache.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(e.request.url.split(/[?#]/)[0], r.clone()); return r; });
    net.catch(() => {});
    try { return await Promise.race([net, new Promise((_, no) => setTimeout(no, 3000))]); } catch { return await saved() || net; }   // slow or no connection
  })());
});
