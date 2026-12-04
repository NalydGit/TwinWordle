const V='wordle-v8',F=['./','index.html','app.js','messages.js','words.txt','guesses.txt','greetings.txt','definitions.txt','wrong.txt','quick.txt','win.txt','nicknames1.txt','nicknames2.txt','manifest.json','icon-180.png','icon-192.png','icon-512.png','img/coffee.jpg','img/tea.jpg','img/cat.jpg','img/dog.jpg'];
// Win/loss pictures: saves img/win/1.jpg to 30.jpg and img/loss/1.jpg to 30.jpg. Missing numbers are skipped.
for(let i=1;i<=30;i++){F.push(`img/win/${i}.jpg`,`img/loss/${i}.jpg`)}
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(F.map(f=>c.add(new Request(f,{cache:'reload'})).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Online: fetch the latest file and refresh the saved copy. Offline, or if the site errors or is gone: use the saved copy.
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}return caches.match(e.request).then(c=>c||r)}).catch(()=>caches.match(e.request)))});
