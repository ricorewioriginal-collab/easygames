/* Easygames Train Simulator 3D – Service Worker (erzeugt von source/scripts/build.mjs, nicht von Hand ändern).
   Nach dem ersten Laden offline spielbar. Seite: Netz zuerst, offline aus dem Cache. Bundle (Name mit Prüfsumme): Cache zuerst.
   Eine neue Fassung wartet, bis die Seite EG_SKIP_WAITING schickt (Knopf „Jetzt aktualisieren“). Nur eigene Dateien unter ricorail/. */
const CACHE = 'eg-ricorail-d242d324d3';
const SHELL = ['./', './index.html', './manifest.webmanifest', './favicon.svg', './icons/icon-192.png', './icons/icon-512.png', './assets/ricorail-d242d324d3.js', './assets/tex/asphalt.webp', './assets/tex/ballast.webp', './assets/tex/bark.webp', './assets/tex/bed.webp', './assets/tex/brick.webp', './assets/tex/cobble.webp', './assets/tex/concrete.webp', './assets/tex/crop.webp', './assets/tex/dirt.webp', './assets/tex/forest.webp', './assets/tex/grass.webp', './assets/tex/metal.webp', './assets/tex/plaster.webp', './assets/tex/rock.webp', './assets/tex/sand.webp', './assets/tex/slabs.webp', './assets/tex/snow.webp', './assets/tex/tiles.webp', './assets/tex/wall.webp', './assets/tex/wood.webp', './assets/ui/home.webp', './assets/ui/mode-kinder.webp', './assets/ui/mode-normal.webp', './assets/ui/zug-coast.webp', './assets/ui/zug-double.webp', './assets/ui/zug-fast.webp', './assets/ui/zug-neon.webp', './assets/ui/zug-rack.webp', './assets/ui/zug-sbahn.webp', './assets/ui/zug-steam.webp', './assets/ui/zug-toy.webp', './assets/ui/zug-tram.webp'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL))); });
self.addEventListener('message', (e) => { if (e.data && e.data.type === 'EG_SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('eg-ricorail-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then((x) => x.put('./index.html', c)); } return res; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok && (url.pathname.includes('/assets/') || url.pathname.includes('/icons/'))) { const c = res.clone(); caches.open(CACHE).then((x) => x.put(req, c)); }
    return res;
  })));
});
