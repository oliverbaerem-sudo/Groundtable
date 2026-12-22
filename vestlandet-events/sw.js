const CACHE = "groundtable-v100";
const FILES = ["./", "index.html", "styles.css", "premium.css", "sporty.css", "road.css", "motion.css", "motion.js", "vendor/gsap.min.js", "vendor/lenis.min.js", "img/sq-lastebil.png", "img/sz-pansret.png", "img/sq-jeep.png", "app.js", "season.js", "reveal.js", "data.js", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Nettverk først (får nye versjoner), cache som reserve når du er offline.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then((r) => r || caches.match("index.html")))
  );
});
