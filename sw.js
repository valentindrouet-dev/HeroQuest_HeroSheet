// Hors ligne. Lance « npm run version » après toute modification du site.
/* début généré */
const VERSION = "676a4651c473";
const FICHIERS = [
  "./",
  "./index.html",
  "./style.css",
  "./manifest.webmanifest",
  "./js/app.js",
  "./js/collection.js",
  "./js/donnees.js",
  "./js/etat.js",
  "./js/figurines.js",
  "./js/illustrations.js",
  "./js/talents.js",
  "./js/theme-local.mjs",
  "./js/ui.js",
  "./js/version.js",
  "./js/vues.js",
  "./assets/action.png",
  "./assets/boites/base.webp",
  "./assets/boites/crypte.webp",
  "./assets/boites/delthrak.webp",
  "./assets/boites/glaces.webp",
  "./assets/boites/lueurs.webp",
  "./assets/boites/lune.webp",
  "./assets/boites/miroir.webp",
  "./assets/boites/morcar.webp",
  "./assets/boites/ogres.webp",
  "./assets/campagnes/base.webp",
  "./assets/campagnes/crypte.webp",
  "./assets/campagnes/delthrak.webp",
  "./assets/campagnes/glaces.webp",
  "./assets/campagnes/lueurs.webp",
  "./assets/campagnes/lune.webp",
  "./assets/campagnes/miroir.webp",
  "./assets/campagnes/morcar.webp",
  "./assets/campagnes/ogres.webp",
  "./assets/des/crane.webp",
  "./assets/des/lion.webp",
  "./assets/des/rouge.webp",
  "./assets/heros/barbare-fiche.webp",
  "./assets/heros/barbare-glaces-fiche.webp",
  "./assets/heros/barbare-glaces-medaillon.webp",
  "./assets/heros/barbare-glaces-table.webp",
  "./assets/heros/barbare-medaillon.webp",
  "./assets/heros/barbare-table.webp",
  "./assets/heros/berserker-fiche.webp",
  "./assets/heros/berserker-medaillon.webp",
  "./assets/heros/berserker-table.webp",
  "./assets/heros/chevalier-fiche.webp",
  "./assets/heros/chevalier-medaillon.webp",
  "./assets/heros/chevalier-table.webp",
  "./assets/heros/druide-fiche.webp",
  "./assets/heros/druide-medaillon.webp",
  "./assets/heros/druide-table.webp",
  "./assets/heros/elfe-fiche.webp",
  "./assets/heros/elfe-medaillon.webp",
  "./assets/heros/elfe-miroir-fiche.webp",
  "./assets/heros/elfe-miroir-medaillon.webp",
  "./assets/heros/elfe-miroir-table.webp",
  "./assets/heros/elfe-table.webp",
  "./assets/heros/enchanteur-fiche.webp",
  "./assets/heros/enchanteur-medaillon.webp",
  "./assets/heros/enchanteur-morcar-fiche.webp",
  "./assets/heros/enchanteur-morcar-medaillon.webp",
  "./assets/heros/enchanteur-morcar-table.webp",
  "./assets/heros/enchanteur-table.webp",
  "./assets/heros/explorateur-fiche.webp",
  "./assets/heros/explorateur-medaillon.webp",
  "./assets/heros/explorateur-table.webp",
  "./assets/heros/nain-fiche.webp",
  "./assets/heros/nain-medaillon.webp",
  "./assets/heros/nain-table.webp",
  "./assets/icone-180.png",
  "./assets/icone-192.png",
  "./assets/icone-512.png",
  "./assets/icones/agilite-arachneenne.webp",
  "./assets/icones/anneau-d-incantation.webp",
  "./assets/icones/anneau-de-robustesse.webp",
  "./assets/icones/anneau-du-retour.webp",
  "./assets/icones/arbalete.webp",
  "./assets/icones/armure-de-borin.webp",
  "./assets/icones/armure-de-plates.webp",
  "./assets/icones/baguette-magique.webp",
  "./assets/icones/baton-de-l-enchanteur.webp",
  "./assets/icones/baton.webp",
  "./assets/icones/bouclier.webp",
  "./assets/icones/bracelet-garde-croc.webp",
  "./assets/icones/bracelets-de-la-nature.webp",
  "./assets/icones/bracelets.webp",
  "./assets/icones/cape-de-l-enchanteur.webp",
  "./assets/icones/casque.webp",
  "./assets/icones/ceinturon-de-force.webp",
  "./assets/icones/cotte-de-mailles.webp",
  "./assets/icones/crane-de-saphir.webp",
  "./assets/icones/dague.webp",
  "./assets/icones/diademe-de-forgebraise.webp",
  "./assets/icones/eau-benite.webp",
  "./assets/icones/elixir-de-vie.webp",
  "./assets/icones/epee-courte.webp",
  "./assets/icones/epee-large.webp",
  "./assets/icones/epee-longue-de-la-fortune.webp",
  "./assets/icones/epee-longue.webp",
  "./assets/icones/epee-mystique.webp",
  "./assets/icones/fiche.webp",
  "./assets/icones/guerison.webp",
  "./assets/icones/hache-de-combat.webp",
  "./assets/icones/hachette.webp",
  "./assets/icones/poignard-spectral.webp",
  "./assets/icones/potion-de-rapidite.webp",
  "./assets/icones/pourfendeuse-d-orcs.webp",
  "./assets/icones/profil.webp",
  "./assets/icones/sac.webp",
  "./assets/icones/sagesse-ancestrale.webp",
  "./assets/icones/sang-de-serpent.webp",
  "./assets/icones/sceptre-de-telekinesie.webp",
  "./assets/icones/talents.webp",
  "./assets/icones/talisman-de-la-connaissance.webp",
  "./assets/icones/trousse.webp",
  "./assets/piece.webp",
  "./assets/polices/GuildeBastion-Bold.woff2",
  "./assets/polices/GuildeChronique-Bold.woff2",
  "./assets/ruban.webp",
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
