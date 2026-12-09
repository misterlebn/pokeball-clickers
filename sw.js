/* Appli installable : le jeu passe toujours par le réseau (pas de cache, pour avoir la dernière version). */
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',()=>{});
