/* NTPC Maps service worker – caches the app shell so the app opens instantly and works as an installable app.
   Map tiles and routing are NOT cached (they need a live connection and belong to other servers). */
const CACHE = "ntpc-maps-v1";
const SHELL = ["/", "/manifest.webmanifest", "/icons/icon-192.png", "/images/ntpc-logo.webp"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return; // ignore tiles, OSRM, fonts

  if (req.mode === "navigate") {
    // pages: network first, fall back to cached app shell when offline
    e.respondWith(fetch(req).catch(() => caches.match("/")));
    return;
  }
  // static files: serve cache instantly, refresh in background
  e.respondWith(
    caches.match(req).then((cached) => {
      const fresh = fetch(req).then((res) => {
        if (res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone()));
        return res;
      }).catch(() => cached);
      return cached || fresh;
    }),
  );
});
