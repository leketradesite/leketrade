/* LekeTrade app service worker v198 (Hiro, 18 Dec 2026).
   Fixes stuck-old-app: previous live sw.js was 0 bytes, so no worker ever
   skipWaiting/clients.claim/deleted old caches and phones kept the old app.
   This worker activates immediately, deletes every old cache, and is
   network-first (no-store) for the app page and version.json. */
const CACHE = "leke-app-v198";
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.add("./index.html")).catch(() => {}));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  const isVersion = u.pathname.endsWith("/version.json");
  const isAppPage = e.request.mode === "navigate" || u.pathname.endsWith("/fitness/") || u.pathname.endsWith("/fitness/index.html");
  if (isVersion || isAppPage) {
    e.respondWith(
      fetch(e.request, { cache: "no-store" })
        .then((r) => {
          if (r.ok && isAppPage) {
            const copy = r.clone();
            caches.open(CACHE).then((c) => c.put("./index.html", copy)).catch(() => {});
          }
          return r;
        })
        .catch(() => isVersion
          ? new Response('{"offline":true}', { status: 503, headers: { "Content-Type": "application/json" } })
          : caches.match("./index.html"))
    );
    return;
  }
  e.respondWith(
    fetch(e.request, { cache: "no-cache" })
      .then((r) => {
        if (r.ok) {
          const copy = r.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        return r;
      })
      .catch(() => caches.match(e.request))
  );
});
