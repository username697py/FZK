const CACHE_NAME = "physik-referat-v2";
const ASSETS = [
  "./",
  "./index.html",
  "./deney.jpeg",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (evt) => {
  evt.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (evt) => {
  evt.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (evt) => {
  if (evt.request.method !== "GET") return;
  const url = new URL(evt.request.url);
  if (url.origin !== self.location.origin) return;

  evt.respondWith(
    fetch(evt.request)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(evt.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(evt.request).then((cached) => {
          if (cached) return cached;
          if (evt.request.mode === "navigate") return caches.match("./index.html");
          return Response.error();
        })
      )
  );
});
