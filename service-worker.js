const CACHE_NAME = "jashwanth-raj-offline-v7";
const APP_SHELL = [
  "./",
  "./index.html",
  "./favicon.ico",
  "./jashwanth-raj-avatar.jpg",
  "./manifest.json",
  "./jashwanth-raj-jashu-raj-jraj-logo.svg",
  "./robots.txt",
  "./sitemap.xml",
  "./llms.txt",
  "./llms-full.txt",
  "./facts/index.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const req = event.request;
  const accept = req.headers.get("accept") || "";
  const isHtml = req.mode === "navigate" || accept.includes("text/html") || req.url.endsWith("/") || req.url.endsWith(".html");

  if (isHtml) {
    event.respondWith(
      fetch(req, { cache: "no-cache" }).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return response;
      }).catch(() => caches.match(req).then((c) => c || caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((response) => {
        if (response.ok || response.type === "opaque") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return response;
      }).catch(() => caches.match("./index.html"));
    })
  );
});
