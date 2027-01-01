// Hors ligne. Lance « npm run version » après toute modification du site.
/* début généré */
const VERSION = "726a903d72b7";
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
  "./js/theme-local.mjs",
  "./js/ui.js",
  "./js/version.js",
  "./js/vues.js",
  "./assets/action.png",
  "./assets/heros/barbare-scene.webp",
  "./assets/heros/barbare-visage.webp",
  "./assets/heros/berserker-scene.webp",
  "./assets/heros/berserker-visage.webp",
  "./assets/heros/elfe-scene.webp",
  "./assets/heros/elfe-visage.webp",
  "./assets/heros/enchanteur-scene.webp",
  "./assets/heros/enchanteur-visage.webp",
  "./assets/heros/explorateur-scene.webp",
  "./assets/heros/explorateur-visage.webp",
  "./assets/heros/nain-scene.webp",
  "./assets/heros/nain-visage.webp",
  "./assets/icone-180.png",
  "./assets/icone-192.png",
  "./assets/icone-512.png",
  "./assets/polices/GuildeBastion-Bold.woff2",
  "./assets/polices/GuildeChronique-Bold.woff2",
  "./assets/velin.webp"
];
/* fin généré */
const PREFIXE = "herosheet-" + self.registration.scope + "-";
const CACHE = PREFIXE + VERSION;

// La nouvelle version prend la main dès qu'elle est complète ; la page choisit quand se recharger (js/app.js).
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      // no-cache : évite de mettre en cache une ancienne copie gardée par le navigateur.
      .then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: "no-cache" }))))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((cles) => Promise.all(cles.filter((k) => k.startsWith(PREFIXE) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    caches
      .open(CACHE)
      .then((c) => c.match(e.request, { ignoreSearch: true }))
      .then((r) => r || fetch(e.request)),
  );
});
