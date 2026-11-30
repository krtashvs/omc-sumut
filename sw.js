// Simpan aplikasi di HP biar bisa kebuka tanpa sinyal.
const CACHE = 'omc-sumut-v10';
const ASET = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASET))); self.skipWaiting() });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim() });
const simpan = (req, res) => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)) } return res };
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.searchParams.has('cek')) return;
  if (req.mode === 'navigate') { e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => simpan(req, res)).catch(() => caches.match(req).then(m => m || caches.match('./index.html')))); return }
  if (url.origin === location.origin || url.hostname.endsWith('fonts.googleapis.com') || url.hostname.endsWith('fonts.gstatic.com')) {
    e.respondWith(caches.match(req).then(m => m || fetch(req).then(res => simpan(req, res))));
  }
});
