// Работа без интернета: файлы приложения сохраняются на устройстве.
// При изменении любого файла приложения увеличь номер версии.
const CACHE = 'uchigrad-v10';
const FILES = ['./', 'index.html', 'app.js', 'math.js', 'math2.js', 'kit.js', 'rus.js', 'world.js', 'read.js', 'eng.js', 'fun.js', 'city.js', 'squad.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Сначала сеть (чтобы приходили обновления), без интернета — сохранённая копия.
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
