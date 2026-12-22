const CACHE_NAME = "health-hub-offline-v50";
const APP_SHELL = [
    "./",
    "./index.html",
    "./style.css?v=50",
    "./script.js?v=50",
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png",
    "./apple-touch-icon.png",
    "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.min.js",
    "https://cdn.jsdelivr.net/npm/@emailjs/browser@4.4.1/dist/email.min.js"
];

const CACHEABLE_EXTERNAL_HOSTS = [
    "cdn.jsdelivr.net",
    "images.unsplash.com"
];

self.addEventListener("install", function (event) {
    event.waitUntil(
        caches.open(CACHE_NAME).then(function (cache) {
            return Promise.all(
                APP_SHELL.map(function (url) {
                    return cache.add(url).catch(function () {});
                })
            );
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

    // Never intercept Supabase API or Nominatim requests (handled by app offline cache & sync queue)
    if (url.origin !== self.location.origin) {
        const isAllowedExternal = CACHEABLE_EXTERNAL_HOSTS.some(function (h) { return url.hostname === h; });
        if (!isAllowedExternal) return;

        // Cache-first with background refresh for CDN scripts & background images
        event.respondWith(
            caches.match(req).then(function (cached) {
                const netFetch = fetch(req).then(function (res) {
                    const isCdn = url.hostname === "cdn.jsdelivr.net";
                    if (res && (res.status === 200 || (!isCdn && res.type === "opaque"))) {
                        const copy = res.clone();
                        caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
                    }
                    return res;
                }).catch(function () { return cached; });
                return cached || netFetch;
            })
        );
        return;
    }

    // Never intercept OAuth callback redirects (?code=... or ?error=...)
    if (url.searchParams.has("code") || url.searchParams.has("error") || url.searchParams.has("error_description")) {
        return;
    }

    // Same-origin: Network-first with full offline cache fallback
    event.respondWith(
        fetch(req)
            .then(function (res) {
                if (res && res.status === 200) {
                    const copy = res.clone();
                    caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
                }
                return res;
            })
            .catch(function () {
                return caches.match(req, { ignoreSearch: false }).then(function (exact) {
                    if (exact) return exact;
                    return caches.match(req, { ignoreSearch: true }).then(function (loose) {
                        if (loose) return loose;
                        if (req.mode === "navigate") return caches.match("./index.html");
                        return Response.error();
                    });
                });
            })
    );
});
