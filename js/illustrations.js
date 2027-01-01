// Illustrations facultatives, importées depuis des fichiers du joueur.
// Elles restent dans ce navigateur, à part de la campagne : jamais exportées ni publiées.
import { CLASSES } from "./donnees.js";

const COFFRE = "herosheet-illustrations";
// Deux packs indépendants : les portraits des héros, et les scènes HQEE pour tout le reste.
const PACKS = {
  heros: { format: "HEROSHEET-HEROS-1", fiche: "heros.json" },
  hqee: { format: "HQEE-1", fiche: "illustrations.json" },
};

/* ---------- Pack HQEE, numéros repris de La Guilde V5 ---------- */

const IMAGES = {
  "epee-large": "t46", "epee-courte": "t10", dague: "t9", baton: "t7", "epee-longue": "t111", "hache-de-combat": "t21",
  arbalete: "t90", casque: "t26", bouclier: "t105", "cotte-de-mailles": "t56", "armure-de-plates": "t62", trousse: "t74", hachette: "t22",
  "guerison-corporelle": "t23", "peau-de-pierre": "t49", "passe-muraille": "t37", "eau-de-guerison": "t113", sommeil: "t51", "voile-de-brume": "t59",
  genie: "t108", "vent-vif": "t89", tempete: "t86", courage: "t54", "boule-de-feu": "t114", "feu-du-courroux": "t18",
};
// talents : image de chaque talent, dans l'ordre de talents.js.
const HEROS = {
  barbare: { n: 0, scene: 5, relique: "t81", talents: [1, 4, 7, 3, 6, 9, 2, 5, 8] },
  nain: { n: 1, scene: 5, relique: "t44", talents: [9, 4, 8, 5, 1, 7, 2, 3, 6] },
  elfe: { n: 2, scene: 1, relique: "t34", talents: [4, 5, 9, 1, 3, 6, 7, 2, 8] },
  enchanteur: { n: 3, scene: 7, relique: "t28", talents: [1, 5, 9, 2, 3, 7, 4, 6, 8] },
};
const ATTENDUES = [
  ...Object.values(IMAGES),
  ...Object.values(HEROS).flatMap((h) => [`s${h.n}`, h.relique, ...h.talents.map((t) => `c${h.n}${t}`)]),
];

/* ---------- Images affichées ---------- */

const poses = { heros: null, hqee: null }; // { t46: "blob:…" }

export const actif = (pack) => !!poses[pack];
export const imageDe = (cle) => poses.hqee?.[IMAGES[cle]];
export const imageTalent = (classe, k) => HEROS[classe] && poses.hqee?.[`c${HEROS[classe].n}${HEROS[classe].talents[k]}`];
export const imageRelique = (classe) => poses.hqee?.[HEROS[classe]?.relique];
export const sceneHeros = (classe) => HEROS[classe] && poses.hqee?.[`c${HEROS[classe].n}${HEROS[classe].scene}`];
export const blason = (classe) => HEROS[classe] && poses.hqee?.[`s${HEROS[classe].n}`];
// Trois cadrages par héros : buste (carte de la Table), visage (bande), scene (bannière).
const VUES = ["buste", "visage", "scene"];
export const portraitOfficiel = (classe, vue) => poses.heros?.[`${classe}-${vue}`];

/* ---------- Lecture et rangement ---------- */

const packDe = (x) => Object.keys(PACKS).find((p) => PACKS[p].format === x?.format);
export const estPack = (x) => !!packDe(x);

const cleValide = {
  hqee: (c) => /^(c[0-3][1-9]|s[0-3]|t\d{1,3})$/.test(c),
  heros: (c) => Object.keys(CLASSES).some((k) => VUES.some((v) => c === `${k}-${v}`)),
};
// Renvoie { clé: octets } ou lève une erreur si le fichier est incomplet ou douteux.
export function lirePack(x) {
  const pack = packDe(x);
  if (!pack || !x.images) throw new Error("format");
  const images = {};
  for (const [cle, texte] of Object.entries(x.images)) {
    if (!cleValide[pack](cle) || typeof texte !== "string") throw new Error("image " + cle);
    const octets = Uint8Array.from(atob(texte), (c) => c.charCodeAt(0));
    if (String.fromCharCode(...octets.slice(0, 4), ...octets.slice(8, 12)) !== "RIFFWEBP") throw new Error("image " + cle);
    images[cle] = octets;
  }
  const attendues = pack === "hqee" ? ATTENDUES : Object.keys(images).flatMap((c) => VUES.map((v) => c.replace(/\w+$/, v)));
  const manque = attendues.find((c) => !images[c]);
  if (manque || !attendues.length) throw new Error("image absente " + manque);
  return images;
}

function poser(pack, images) {
  Object.values(poses[pack] || {}).forEach((u) => URL.revokeObjectURL(u));
  poses[pack] = images && Object.fromEntries(Object.entries(images).map(([c, o]) => [c, URL.createObjectURL(new Blob([o], { type: "image/webp" }))]));
}

export async function installer(x) {
  const images = lirePack(x);
  const pack = packDe(x);
  // Rangées hors de localStorage : elles ne prennent pas la place de la campagne.
  await (await caches.open(COFFRE)).put(PACKS[pack].fiche, new Response(JSON.stringify(x)));
  poser(pack, images);
  return pack;
}
export async function retirer(pack) {
  await (await caches.open(COFFRE)).delete(PACKS[pack].fiche);
  poser(pack, null);
}
export async function retrouver() {
  for (const [pack, { fiche }] of Object.entries(PACKS))
    try {
      const r = await caches.match(fiche, { cacheName: COFFRE });
      if (r) poser(pack, lirePack(await r.json()));
    } catch {
      // Pas de pack lisible : l'app s'affiche sans ces images.
    }
  return actif("heros") || actif("hqee");
}
