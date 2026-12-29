const CACHE_NAME = "sarfiyati-offline-v3.8";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  const tasks = [
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  ];
  // Chrome 123+ / Safari 27+ Service Worker Static Routing API:
  // Serves cached app shell directly from C++ Cache Storage WITHOUT cold-booting the SW V8 thread!
  if (typeof event.addRoutes === "function") {
    try {
      const p = event.addRoutes([
        {
          condition: { urlPattern: { pathname: "*/version.json" } },
          source: "network"
        },
        {
          condition: { requestMode: "navigate" },
          source: { cacheName: CACHE_NAME }
        },
        {
          condition: { requestDestination: "image" },
          source: { cacheName: CACHE_NAME }
        }
      ]);
      if (p && typeof p.catch === "function") tasks.push(p.catch(() => {}));
    } catch (e) {}
  }
  event.waitUntil(Promise.all(tasks).then(() => self.skipWaiting()));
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

  // Fallback instant Cache-First + Background Revalidation for browsers without Static Routing API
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
