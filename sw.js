const CACHE = "eigo-v1";
const FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/style.css",
  "./js/state.js",
  "./js/home.js",
  "./js/study.js",
  "./js/io.js",
  "./js/edit.js",
  "./js/main.js",
  "./data/preset_chu1.js",
  "./data/preset_chu2.js",
  "./data/preset_chu3.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-512-maskable.png",
  "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) =>
        Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
      ),
  );
  self.clients.claim();
});
// self.addEventListener("fetch", (e) => {
//   if (e.request.method !== "GET") return;
//   e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
// });
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request)),
  );
});
