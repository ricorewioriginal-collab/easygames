/* Ersatz für den alten RicoLife-Service-Worker: löscht die RicoLife-Caches, meldet sich ab und lädt die Seite neu (Weiterleitung zu RicoReWi World). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (/ricolife/.test(k)) await caches.delete(k);
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url);
})()));
