const CACHE_NAME = "sarfiyati-offline-v3.7";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const req = event.request;
  const url = new URL(req.url);

  // Never cache version.json — always check network live for updates
  if (url.pathname.endsWith("/version.json") || url.pathname.endsWith("version.json")) {
    event.respondWith(fetch(req, { cache: "no-store" }));
    return;
  }

  // Instant Cache-First + Background Revalidation (Stale-While-Revalidate) for HTML & assets
  // Eliminates the slow PWA splash screen wait when launching the app!
  const isDoc = req.mode === "navigate" || req.destination === "document" || url.pathname.endsWith("/") || url.pathname.endsWith(".html");
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const fallbackCached = cached || (isDoc ? caches.match("./index.html") : null);
      const networkFetch = fetch(req).then((resp) => {
        if (resp && resp.status === 200 && (resp.type === "basic" || resp.type === "cors")) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(req, clone.clone());
            if (isDoc) cache.put("./index.html", clone);
          });
        }
        return resp;
      }).catch(() => fallbackCached);

      event.waitUntil(networkFetch.catch(() => {}));
      return fallbackCached ? Promise.resolve(fallbackCached).then((c) => c || networkFetch) : networkFetch;
    })
  );
});
