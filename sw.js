const CACHE_NAME = "health-hub-pwa-v16";
const APP_SHELL = [
    "./",
    "./index.html",
    "./style.css?v=16",
    "./script.js?v=16",
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png",
    "./apple-touch-icon.png"
];

self.addEventListener("install", function (event) {
    event.waitUntil(
        caches.open(CACHE_NAME).then(function (cache) {
            return cache.addAll(APP_SHELL).catch(function () {});
        })
    );
    self.skipWaiting();
});

self.addEventListener("activate", function (event) {
    event.waitUntil(
        caches.keys().then(function (keys) {
            return Promise.all(
                keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) {
                    return caches.delete(k);
                })
            );
        })
    );
    self.clients.claim();
});

self.addEventListener("fetch", function (event) {
    const req = event.request;
    if (req.method !== "GET") return;

    const url = new URL(req.url);
    // Never cache Supabase API or third-party auth/geocoding requests
    if (url.origin !== self.location.origin) return;

    // Network-first so app updates appear immediately, falling back to cache offline
    event.respondWith(
        fetch(req)
            .then(function (res) {
                if (res && res.status === 200) {
                    const copy = res.clone();
                    caches.open(CACHE_NAME).then(function (cache) {
                        cache.put(req, copy);
                    });
                }
                return res;
            })
            .catch(function () {
                return caches.match(req).then(function (cached) {
                    return cached || caches.match("./index.html");
                });
            })
    );
});
