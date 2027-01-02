// Illustrations facultatives, importées depuis un fichier du joueur (format HQEE-1).
// Elles restent dans ce navigateur, à part de la campagne : jamais exportées ni publiées.

import { OBJETS } from "./donnees.js";

const COFFRE = "herosheet-illustrations";
const FICHE = "illustrations.json";

// Numéros des images du pack, repris de La Guilde V5.
const IMAGES = {
  "epee-large": "t46", "epee-courte": "t10", dague: "t9", baton: "t7", "epee-longue": "t111", "hache-de-combat": "t21",
  arbalete: "t90", casque: "t26", bouclier: "t105", "cotte-de-mailles": "t56", "armure-de-plates": "t62", trousse: "t74", hachette: "t22",
  "guerison-corporelle": "t23", "peau-de-pierre": "t49", "passe-muraille": "t37", "eau-de-guerison": "t113", sommeil: "t51", "voile-de-brume": "t59",
  genie: "t108", "vent-vif": "t89", tempete: "t86", courage: "t54", "boule-de-feu": "t114", "feu-du-courroux": "t18",
};
// talents : image de chaque talent, dans l'ordre de talents.js.
const HEROS = {
  barbare: { n: 0, relique: "t81", talents: [1, 4, 7, 3, 6, 9, 2, 5, 8] },
  nain: { n: 1, relique: "t44", talents: [9, 4, 8, 5, 1, 7, 2, 3, 6] },
  elfe: { n: 2, relique: "t34", talents: [4, 5, 9, 1, 3, 6, 7, 2, 8] },
  enchanteur: { n: 3, relique: "t28", talents: [1, 5, 9, 2, 3, 7, 4, 6, 8] },
};
const ATTENDUES = [
  ...Object.values(IMAGES),
  ...Object.values(HEROS).flatMap((h) => [`s${h.n}`, h.relique, ...h.talents.map((t) => `c${h.n}${t}`)]),
];

// Icônes fournies avec l'application (assets/icones). Un objet porte la sienne sous sa propre clé.
const PEINTES = {
  "relique-naine": "rune", "coeur-d-emeraude": "coeur-vert",
  "guerison-corporelle": "coeur", "peau-de-pierre": "roche", "passe-muraille": "portail",
  "eau-de-guerison": "orbe-d-eau", sommeil: "lune", "voile-de-brume": "spectre",
  genie: "esprit", "vent-vif": "botte-ailee", tempete: "tornade",
  courage: "flamme", "boule-de-feu": "boule-de-feu", "feu-du-courroux": "crane-en-feu",
  "force-vitale": "feuille", lutin: "fees", metamorphose: "griffe",
};
// Dans l'ordre de talents.js, ou des capacités de donnees.js pour les classes sans talents.
const PEINTES_TALENTS = {
  barbare: ["hache-sanglante", "torse", "tete-de-mort", "ecu", "lances", "ancre", "banniere", "viseur", "aigle"],
  nain: ["pieux", "ondes", "pieu-sanglant", "ecu", "bouclier-perce", "bouclier", "filon", "heaume", "acier"],
  elfe: ["lame-noire", "epee-claire", "lame-vive", "sandale-ailee", "cible", "viseur", "feuille", "branche", "coeur"],
  enchanteur: ["braises", "goutte-de-feu", "explosion", "constellation", "sandale-ailee", "parchemin", "dome", "ecu", "bouclier-perce"],
  chevalier: ["banniere", "bouclier-perce", "ancre", "armure-de-plates"],
  druide: ["branche", "cotte-de-mailles"],
  berserker: ["hache-sanglante", "poing", "double-hache", "epee-large"],
  explorateur: ["tete-de-mort", "pieux", "filon", "cotte-de-mailles"],
};
const peinte = (nom) => nom && `assets/icones/${nom}.webp`;

let pack = null; // { t46: "blob:…" }

export const actives = () => !!pack;
// Les images importées par le joueur passent avant les icônes de l'application.
export const imageDe = (cle) => pack?.[IMAGES[cle]] ?? peinte(PEINTES[cle] ?? (OBJETS[cle] && cle));
export const imageTalent = (classe, k) => (HEROS[classe] && pack?.[`c${HEROS[classe].n}${HEROS[classe].talents[k]}`]) ?? peinte(PEINTES_TALENTS[classe]?.[k]);
export const imageRelique = (classe) => pack?.[HEROS[classe]?.relique];
export const blason = (classe) => HEROS[classe] && pack?.[`s${HEROS[classe].n}`];

export const estPack = (x) => x?.format === "HQEE-1";

// Renvoie { clé: octets } ou lève une erreur si le fichier est incomplet ou douteux.
export function lirePack(x) {
  if (!estPack(x) || !x.images) throw new Error("format");
  const images = {};
  for (const [cle, texte] of Object.entries(x.images)) {
    if (!/^(c[0-3][1-9]|s[0-3]|t\d{1,3})$/.test(cle) || typeof texte !== "string") throw new Error("image " + cle);
    const octets = Uint8Array.from(atob(texte), (c) => c.charCodeAt(0));
    if (String.fromCharCode(...octets.slice(0, 4), ...octets.slice(8, 12)) !== "RIFFWEBP") throw new Error("image " + cle);
    images[cle] = octets;
  }
  const manque = ATTENDUES.find((c) => !images[c]);
  if (manque) throw new Error("image absente " + manque);
  return images;
}

function poser(images) {
  if (pack) Object.values(pack).forEach((u) => URL.revokeObjectURL(u));
  pack = images && Object.fromEntries(Object.entries(images).map(([c, o]) => [c, URL.createObjectURL(new Blob([o], { type: "image/webp" }))]));
}

export async function installer(x) {
  const images = lirePack(x);
  // Rangées hors de localStorage : elles ne prennent pas la place de la campagne.
  await (await caches.open(COFFRE)).put(FICHE, new Response(JSON.stringify(x)));
  poser(images);
}
export async function retirer() {
  await caches.delete(COFFRE);
  poser(null);
}
export async function retrouver() {
  try {
    const r = await caches.match(FICHE, { cacheName: COFFRE });
    if (r) poser(lirePack(await r.json()));
  } catch {
    // Pas de pack lisible : l'app s'affiche sans illustrations.
  }
  return actives();
}
