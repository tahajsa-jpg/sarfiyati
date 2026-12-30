const CACHE_NAME = "sarfiyati-offline-v4.5";
const ASSETS = [
  "./",
  "./index.html",
  "./app.js",
  "./manifest.json",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png"
];

self.addEventListener("install", (event) => {
  const precacheTask = caches.open(CACHE_NAME).then(async (cache) => {
    await Promise.all(ASSETS.map(async (asset) => {
      try {
        const resp = await fetch(new Request(asset, { cache: "reload" }));
        if (resp && resp.status === 200) {
          await cache.put(asset, resp.clone());
          if (asset === "./index.html") {
            await cache.put("./", resp.clone());
          }
        }
      } catch (e) {}
    }));
  });

  const tasks = [precacheTask];

  // Static Routing API: bypass SW V8 cold-boot when worker is not running
  if (typeof event.addRoutes === "function") {
    try {
      const p = event.addRoutes([
        {
          condition: { urlPattern: { pathname: "*/version.json" } },
          source: "network"
        },
        {
          condition: { runningStatus: "not-running", urlPattern: { search: "" }, requestMode: "navigate" },
          source: { cacheName: CACHE_NAME }
        },
        {
          condition: { runningStatus: "not-running", urlPattern: { pathname: "*/app.js", search: "" } },
          source: { cacheName: CACHE_NAME }
        },
        {
          condition: { runningStatus: "not-running", requestDestination: "image" },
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

  // Instant Cache-First + Background Revalidation (Stale-While-Revalidate)
  const isDoc = req.mode === "navigate" || req.destination === "document" || url.pathname.endsWith("/") || url.pathname.endsWith(".html");
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const fallbackCached = cached || (isDoc ? caches.match("./index.html") : null);
      const networkFetch = fetch(req).then((resp) => {
        if (resp && resp.status === 200 && (resp.type === "basic" || resp.type === "cors")) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(req, clone.clone());
            if (isDoc) {
              cache.put("./index.html", clone.clone());
              cache.put("./", clone);
            }
          });
        }
        return resp;
      }).catch(() => fallbackCached);

      event.waitUntil(networkFetch.catch(() => {}));
      return fallbackCached ? Promise.resolve(fallbackCached).then((c) => c || networkFetch) : networkFetch;
    })
  );
});
