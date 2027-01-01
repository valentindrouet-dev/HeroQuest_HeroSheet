const prefix = "guilde-" + self.registration.scope + "-",
  cache = prefix + "5";
const files = [
  "./",
  "./index.html",
  "./style.css",
  "./livre.css",
  "./assets/GuildeRune-Regular.woff2","./assets/GuildeRune-Bold.woff2","./rune.css",
  "./assets/aspre-400.woff2","./assets/aspre-500.woff2","./assets/aspre-700.woff2",
  "./assets/velin.webp",
  "./world.js",
  "./mentor.js",
  "./app.js",
  "./atlas.css",
  "./atlas.js",
  "./manifest.webmanifest",
  ...[0, 1, 2, 3].map((i) => "./assets/" + i + ".webp"),
  ...[180, 192, 512].map((i) => "./assets/" + i + ".png"),
];
self.addEventListener("install", (e) =>
  e.waitUntil(caches.open(cache).then((c) => c.addAll(files))),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(prefix) && k !== cache)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method === "GET" &&
    e.request.url.startsWith(self.registration.scope)
  )
    e.respondWith(
      caches
        .open(cache)
        .then(
          async (c) =>
            (await c.match(e.request, { ignoreSearch: true })) ||
            fetch(e.request),
        ),
    );
});
