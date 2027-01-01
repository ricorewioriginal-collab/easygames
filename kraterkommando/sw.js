const CACHE = 'kraterkommando-13';
const SHELL = ['./', './index.html', './ui.css', './game.js', './card.svg', './icon.svg', './logo.svg', './manifest.webmanifest', './schrift/cond.woff2', './schrift/display.woff2', './schrift/text.woff2', './karten/island.webp', './karten/desert.webp', './karten/snow.webp', './karten/volcano.webp', './karten/temple.webp', './karten/wreck.webp', './karten/reef.webp', './karten/swamp.webp', './karten/moon.webp', './karten/neon.webp', './models/props.glb', './models/natur.glb', './models/fig/anubis.glb', './models/fig/artus.glb', './models/fig/beowulf.glb', './models/fig/bewegung.glb', './models/fig/dracula.glb', './models/fig/minotaurus.glb', './models/fig/neonlaeufer.glb', './models/fig/ork.glb', './models/fig/raumfahrerin.glb', './models/fig/robin.glb', './models/fig/samurai.glb', './models/fig/schattenmagier.glb', './models/fig/speerwache.glb', './models/fig/supersoldier.glb', './models/fig/technikerin.glb', './models/fig/wukong.glb', './models/fig/zugriff.glb', './tex/brick_d.jpg', './tex/brick_n.jpg', './tex/cobble_d.jpg', './tex/cobble_n.jpg', './tex/forest_d.jpg', './tex/forest_n.jpg', './tex/grass_d.jpg', './tex/grass_n.jpg', './tex/mud_d.jpg', './tex/mud_n.jpg', './tex/rock_d.jpg', './tex/rock_n.jpg', './tex/sand_d.jpg', './tex/sand_n.jpg', './tex/slate_d.jpg', './tex/slate_n.jpg', './tex/snow_d.jpg', './tex/snow_n.jpg', './tex/stone_d.jpg', './tex/stone_n.jpg', '../vendor/three-r128.min.js', '../vendor/three-r128-gltfloader.js', '../cloud/anmacha-cloud.js'];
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
