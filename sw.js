// sw.js - App Shell caching + version.json-based cache name
self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    self.skipWaiting();
    let version = "0";
    try {
      // cache-bust para evitar que el navegador entregue version.json viejo
      const res = await fetch("./version.json?cb=" + Date.now(), { cache: "no-store" });
      const j = await res.json();
      version = j.version || "0";
    } catch (e) {
      // si falla, usa versión 0
    }

    const cacheName = "pwa-suelo-" + version;

    const assets = [
      "./",
      "./index.html",
      "./manifest.json",
      "./version.json",
      "./sw.js",
      "./icons/icon-192.png",
      "./icons/icon-512.png",
      "./js/app.js",
      "./js/db.js",
      "./js/export.js",
      "./js/utils.js",
      "./schemas/suelo.js",
    ];

    const cache = await caches.open(cacheName);
    await cache.addAll(assets);
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    let version = "0";
    try {
      const res = await fetch("./version.json?cb=" + Date.now(), { cache: "no-store" });
      const j = await res.json();
      version = j.version || "0";
    } catch (e) {}

    const keep = "pwa-suelo-" + version;
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => (k === keep ? Promise.resolve() : caches.delete(k))));
    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  event.respondWith((async () => {
    // Cache-first para app shell, con fallback a red
    const cached = await caches.match(event.request, { ignoreSearch: true });
    if (cached) return cached;
    try {
      return await fetch(event.request);
    } catch (e) {
      // fallback simple: si piden un documento, intenta devolver index
      if (event.request.mode === "navigate") {
        const idx = await caches.match("./index.html");
        if (idx) return idx;
      }
      throw e;
    }
  })());
});
