'use strict';
const CACHE='mimori-v17';
// Kern: ohne diese Dateien startet das Spiel nicht. Räume kommen einzeln dazu, ein fehlender Raum verhindert die Installation nicht.
const CORE=['./','./index.html','./style.css','./mind.js','./model.js','./household.js','./radio.js','./fallback.js','./tiktok.js','./icon.svg','./manifest.webmanifest','./assets/detail.webp','./assets/props.bin','./js/apps.js','./js/audio.js','./js/engine.js','./js/fx.js','./js/game.js','./js/live.js','./js/look.js','./js/memory.js','./js/mini.js','./js/pet.js','./js/props.js','./js/quatsch.js','./js/room.js','./js/ui.js','./js/wear.js','./js/walk.js','./js/world.js','./vendor/LICENSE.three.txt','./vendor/three.module.min.js','./assets/pets/drachi.bin','./assets/pets/fluffi.bin','./assets/pets/foxi.bin','./assets/pets/nubbi.bin','./assets/audio/denk.mp3','./assets/audio/flitz.mp3','./assets/audio/home.mp3','./assets/audio/labor.mp3','./assets/audio/nacht.mp3','./assets/audio/party.mp3','./assets/audio/sfx.bin','./assets/audio/spass.mp3','./assets/audio/winter.mp3','./assets/voice/drachi.bin','./assets/voice/fluffi.bin','./assets/voice/foxi.bin','./assets/voice/nubbi.bin','../cloud/anmacha-cloud.js','../cloud/anmacha-chatfilter.js','../gamepad.js'];
const ROOMS=['./assets/walk.bin','./assets/voice/hoch.bin','./assets/voice/tief.bin','./assets/rooms/env0d.webp','./assets/rooms/env0n.webp','./assets/rooms/env10d.webp','./assets/rooms/env10n.webp','./assets/rooms/env11d.webp','./assets/rooms/env11n.webp','./assets/rooms/env1d.webp','./assets/rooms/env1n.webp','./assets/rooms/env2d.webp','./assets/rooms/env2n.webp','./assets/rooms/env3d.webp','./assets/rooms/env3n.webp','./assets/rooms/env4d.webp','./assets/rooms/env4n.webp','./assets/rooms/env5d.webp','./assets/rooms/env5n.webp','./assets/rooms/env6d.webp','./assets/rooms/env6n.webp','./assets/rooms/env7d.webp','./assets/rooms/env7n.webp','./assets/rooms/env8d.webp','./assets/rooms/env8n.webp','./assets/rooms/env9d.webp','./assets/rooms/env9n.webp','./assets/rooms/room0.bin','./assets/rooms/room0d.webp','./assets/rooms/room0n.webp','./assets/rooms/room1.bin','./assets/rooms/room10.bin','./assets/rooms/room10d.webp','./assets/rooms/room10n.webp','./assets/rooms/room11.bin','./assets/rooms/room11d.webp','./assets/rooms/room11n.webp','./assets/rooms/room1d.webp','./assets/rooms/room1n.webp','./assets/rooms/room2.bin','./assets/rooms/room2d.webp','./assets/rooms/room2n.webp','./assets/rooms/room3.bin','./assets/rooms/room3d.webp','./assets/rooms/room3n.webp','./assets/rooms/room4.bin','./assets/rooms/room4d.webp','./assets/rooms/room4n.webp','./assets/rooms/room5.bin','./assets/rooms/room5d.webp','./assets/rooms/room5n.webp','./assets/rooms/room6.bin','./assets/rooms/room6d.webp','./assets/rooms/room6n.webp','./assets/rooms/room7.bin','./assets/rooms/room7d.webp','./assets/rooms/room7n.webp','./assets/rooms/room8.bin','./assets/rooms/room8d.webp','./assets/rooms/room8n.webp','./assets/rooms/room9.bin','./assets/rooms/room9d.webp','./assets/rooms/room9n.webp'];
self.addEventListener('install',event=>event.waitUntil(
 caches.open(CACHE).then(cache=>cache.addAll(CORE).then(()=>{Promise.allSettled(ROOMS.map(r=>cache.add(r)))})).then(()=>self.skipWaiting())
));
self.addEventListener('activate',event=>event.waitUntil(
 caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mimori-v')&&k!==CACHE).map(k=>caches.delete(k))))
 .then(()=>self.clients.claim())
));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
 // Große, unveränderliche Dateien zuerst aus dem Speicher, alles andere zuerst aus dem Netz
 const big=/\/mimori\/(assets|vendor)\//.test(event.request.url);
 if(big)return event.respondWith(caches.open(CACHE).then(c=>c.match(event.request).then(hit=>hit||fetch(event.request).then(r=>{if(r.ok&&r.status===200)c.put(event.request,r.clone());return r}))));
 event.respondWith(fetch(event.request).then(response=>{
  const url=new URL(event.request.url);
  if(response.ok&&(url.pathname.includes('/mimori/')||url.pathname.endsWith('/cloud/anmacha-cloud.js'))){
   const clone=response.clone();caches.open(CACHE).then(c=>c.put(event.request,clone)).catch(()=>{});
  }
  return response;
 }).catch(()=>caches.match(event.request)));
});
// Only notifications scheduled by a currently running browser/PWA page are used.
// No background push listener or server is required.
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil((async()=>{
  const url=new URL('./',self.registration.scope).href;
  const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const client of clients){if(client.url.startsWith(url)){await client.focus();return}}
  if(self.clients.openWindow)await self.clients.openWindow(url);
 })());
});
