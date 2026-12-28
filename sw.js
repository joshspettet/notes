const CACHE = 'notes-aef4cf0a43';
const FILES = ['./', './icon-mc.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('notes-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// Fresh copy when the network answers quickly, saved copy otherwise, so a weak signal never stalls the launch.
self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET') return;
    const saved = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : undefined));
    const fresh = fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; });
    e.waitUntil(fresh.catch(() => {}));
    e.respondWith(new Promise((resolve, reject) => {
        let done = false;
        const use = r => { if (!done && r) { done = true; resolve(r); } };
        const timer = setTimeout(() => saved().then(use), 2000);
        fresh.then(r => { clearTimeout(timer); if (r.ok) use(r); else saved().then(x => use(x || r)); }, err => { clearTimeout(timer); saved().then(x => x ? use(x) : reject(err)); });
    }));
});
