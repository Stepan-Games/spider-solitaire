const CACHE='spider-v8';
const ASSETS=['./','./index.html','./style.css','./engine.mjs','./app.mjs','./icon.svg','./manifest.webmanifest','./court-art.webp','./assets/back.svg','./assets/ornament.svg','./assets/club.svg','./assets/diamond.svg','./assets/felt.webp','./assets/heart.svg','./assets/spade.svg','./assets/court-transparent.webp','./assets/paper.webp','./assets/wood.webp'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).catch(()=>caches.match(e.request).then(r=>r|| (e.request.mode==='navigate'?caches.match('./index.html'):Response.error()))))});
