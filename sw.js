const CACHE_NAME = "smart-ocr-pro-v1";

const APP_FILES = [
"./",
"./index.html",
"./manifest.json"
];

// Install: app files buufadhu
self.addEventListener("install", (event) => {
event.waitUntil(
caches.open(CACHE_NAME)
.then((cache) => cache.addAll(APP_FILES))
.then(() => self.skipWaiting())
);
});

// Activate: cache dulloome haqi
self.addEventListener("activate", (event) => {
event.waitUntil(
caches.keys().then((cacheNames) =>
Promise.all(
cacheNames
.filter((name) => name !== CACHE_NAME)
.map((name) => caches.delete(name))
)
).then(() => self.clients.claim())
);
});

// Network dursee yaali; yoo internet hin jirre cache fayyadami
self.addEventListener("fetch", (event) => {
const request = event.request;

if (request.method !== "GET") return;

const url = new URL(request.url);

// CDN fi Tesseract/PDF libraries cache hin godhin
if (url.origin !== self.location.origin) return;

event.respondWith(
fetch(request)
.then((response) => {
if (response && response.ok) {
const copy = response.clone();
caches.open(CACHE_NAME).then((cache) => {
cache.put(request, copy);
});
}
return response;
})
.catch(async () => {
const cached = await caches.match(request);
if (cached) return cached;

    if (request.mode === "navigate") {
      const appPage = await caches.match("./index.html");
      if (appPage) return appPage;
    }

    return new Response("Internet hin jiru; fuulli kun cache keessa hin jiru.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" }
    });
  })

);
});