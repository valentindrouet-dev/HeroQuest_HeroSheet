// Hors ligne. Lance « npm run version » après toute modification du site.
/* début généré */
const VERSION = "378b5b96d603";
const FICHIERS = [
  "./",
  "./index.html",
  "./style.css",
  "./manifest.webmanifest",
  "./js/app.js",
  "./js/donnees.js",
  "./js/etat.js",
  "./js/illustrations.js",
  "./js/talents.js",
  "./js/ui.js",
  "./js/vues.js",
  "./assets/180.png",
  "./assets/192.png",
  "./assets/512.png",
  "./assets/barbare.webp",
  "./assets/elfe.webp",
  "./assets/enchanteur.webp",
  "./assets/nain.webp",
  "./assets/polices/aspre-400.woff2",
  "./assets/polices/aspre-500.woff2",
  "./assets/polices/aspre-700.woff2",
  "./assets/velin.webp"
];
/* fin généré */
const PREFIXE = "herosheet-" + self.registration.scope + "-";
const CACHE = PREFIXE + VERSION;

self.addEventListener("install", (e) =>
  // no-cache : évite de mettre en cache une ancienne copie gardée par le navigateur.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: "no-cache" }))))),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((cles) => Promise.all(cles.filter((k) => k.startsWith(PREFIXE) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);
// La nouvelle version attend l'accord du joueur (bouton « Mettre à jour »).
self.addEventListener("message", (e) => e.data === "activer" && self.skipWaiting());
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    caches
      .open(CACHE)
      .then((c) => c.match(e.request, { ignoreSearch: true }))
      .then((r) => r || fetch(e.request)),
  );
});
