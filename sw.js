// N3 Home: menyimpan tampilan aplikasi di HP supaya terbuka cepat dan tetap bisa dibuka tanpa internet.
// Data kamar tidak disimpan di sini; data selalu diambil dari server.
const CACHE = "n3home-1.2.0";
const FILES = ["./", "index.html", "config.js", "demo.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // Halaman dan pengaturan: ambil yang terbaru dulu, kalau tidak ada internet pakai simpanan.
  const fresh = req.mode === "navigate" || /\/(index\.html|config\.js|demo\.js)?$/.test(new URL(req.url).pathname) || /config\.js|demo\.js/.test(req.url);
  if (fresh) {
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(req.mode === "navigate" ? "index.html" : req, copy)); return res;
    }).catch(() => caches.match(req.mode === "navigate" ? "index.html" : req).then(r => r || caches.match("./"))));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req)));
});
