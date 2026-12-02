const V='wordle-v3',F=['./','index.html','app.js','messages.js','words.txt','guesses.txt','greetings.txt','nicknames1.txt','nicknames2.txt','manifest.json','icon-180.png','icon-192.png','icon-512.png','img/coffee.jpg','img/tea.jpg','img/cat.jpg','img/dog.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));
