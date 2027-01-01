const CACHE = 'kraterkommando-12';
const SHELL = ['./', './index.html', './style.css', './controls.css', './game.js', './console.css', './konsole.css', './card.svg', './icon.svg', './logo.svg', './models/props.glb', './models/natur.glb', './tex/grass_d.jpg', './tex/grass_n.jpg', './tex/rock_d.jpg', './tex/rock_n.jpg', './tex/sand_d.jpg', './tex/sand_n.jpg', './tex/snow_d.jpg', './tex/snow_n.jpg', './tex/mud_d.jpg', './tex/mud_n.jpg', './tex/brick_d.jpg', './tex/brick_n.jpg', './tex/cobble_d.jpg', './tex/cobble_n.jpg', './tex/forest_d.jpg', './tex/forest_n.jpg', './tex/stone_d.jpg', './tex/stone_n.jpg', './tex/slate_d.jpg', './tex/slate_n.jpg', './models/cat.glb', './models/ninja.glb', './models/chicken.glb', './models/pigeon.glb', './models/orc.glb', './models/alien.glb', './models/yeti.glb', './models/wizard.glb', './manifest.webmanifest', '../vendor/three-r128.min.js', '../vendor/three-r128-gltfloader.js', '../cloud/anmacha-cloud.js'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('kraterkommando-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).then(response => {
    if (response.ok && response.type === 'basic') {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(event.request, copy));
    }
    return response;
  }).catch(() => caches.match(event.request)));
});
