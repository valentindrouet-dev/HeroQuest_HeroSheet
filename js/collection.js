// Collection de boîtes du joueur : prix payé, parties jouées, figurines peintes. Aucun accès à la page.
// Elle vit à part de la campagne : en recommencer une ne l'efface pas.
import { BOITES, QUETES } from "./donnees.js";
import { FIGURINES } from "./figurines.js";
import { refDeTitre } from "./etat.js";

// Boîtes présentes à la première ouverture : boîte, prix payé en centimes, parties déjà jouées.
const DEPART = [
  ["base", 7929, 2], ["morcar", 3099, 0], ["delthrak", 3096, 0], ["ogres", 2739, 0], ["glaces", 2385, 0],
  ["miroir", 2208, 0], ["crypte", 2160, 0], ["lueurs", 1899, 0], ["lune", 1835, 0],
];
const MAX_PRIX = 9999999;
const entier = (v, max) => (Number.isSafeInteger(v) ? Math.min(max, Math.max(0, v)) : 0);
const prixValide = (v) => (Number.isSafeInteger(v) && v >= 0 && v <= MAX_PRIX ? v : null);

// Une quête terminée avant l'arrivée de la collection compte déjà comme une partie.
export const nouvelle = (journal = []) =>
  DEPART.map(([id, prix, parties]) => ({ id, prix, parties: Math.max(parties, journal.filter((l) => QUETES[l.ref]?.boite === id).length) }));

// Renvoie une collection propre, ou null si le texte lu n'en est pas une.
export function charger(brut) {
  if (!Array.isArray(brut)) return null;
  const vus = new Set();
  return brut.flatMap((x) => {
    const perso = /^perso-\d{1,6}$/.test(x?.id) && typeof x.nom === "string" && x.nom.trim();
    if (!(Object.hasOwn(BOITES, x?.id ?? "") || perso) || vus.has(x.id)) return [];
    vus.add(x.id);
    const peintes = lirePeintes(x);
    return [{ id: x.id, prix: prixValide(x.prix), parties: entier(x.parties, 9999), ...(peintes && { peintes }), ...(perso && { nom: x.nom.trim().slice(0, 60), quetes: entier(x.quetes, 99) }) }];
  });
}

export const nomDe = (x) => x.nom || (x.id === "base" ? "HeroQuest" : BOITES[x.id]);
export const quetesDe = (x) => x.quetes ?? Object.values(QUETES).filter((q) => q.boite === x.id).length;
// Quêtes d'une boîte, dans l'ordre : [{ ref, n, titre }]. Celles d'une boîte ajoutée à la main sont des quêtes libres numérotées.
export const listeQuetes = (x) =>
  BOITES[x.id]
    ? Object.entries(QUETES).filter(([, q]) => q.boite === x.id).map(([ref, { n, titre }]) => ({ ref, n, titre }))
    : Array.from({ length: x.quetes }, (_, k) => `${x.nom}, quête ${k + 1}`).map((titre, k) => ({ ref: refDeTitre(titre), n: k + 1, titre }));
export const boiteDe = (boites, ref) => boites.find((x) => listeQuetes(x).some((q) => q.ref === ref)) ?? (QUETES[ref] && { id: QUETES[ref].boite });
// Boîtes de la campagne. Une boîte connue y reste même si elle a quitté la collection.
export const enCampagne = (boites, ids) => ids.map((id) => trouver(boites, id) ?? (BOITES[id] && { id })).filter(Boolean);
export const trouver = (boites, id) => boites.find((x) => x.id === id);
export const absentes = (boites) => Object.keys(BOITES).filter((id) => !trouver(boites, id));

export function ajouter(boites, { id, nom, quetes, prix = null }) {
  const n = Math.max(0, ...boites.map((x) => +/^perso-(\d+)$/.exec(x.id)?.[1] || 0)) + 1;
  const x = id ? { id, prix, parties: 0 } : { id: `perso-${n}`, prix, parties: 0, nom, quetes };
  boites.push(x);
  return x;
}
export function jouer(boites, id, n = 1) {
  const x = trouver(boites, id);
  if (x) x.parties = entier(x.parties + n, 9999);
}
export const totaux = (boites) => ({
  boites: boites.length,
  quetes: boites.reduce((a, x) => a + quetesDe(x), 0),
  parties: boites.reduce((a, x) => a + x.parties, 0),
  prix: boites.reduce((a, x) => a + (x.prix ?? 0), 0),
  figurines: boites.reduce((a, x) => a + figurinesDe(x).total, 0),
  peintes: boites.reduce((a, x) => a + figurinesDe(x).peintes, 0),
});

// « 18,35 » ↔ 1835 centimes. Vide : null. Illisible : undefined.
export function lirePrix(texte) {
  const t = texte.replace(/[\s€]/g, "").replace(",", ".");
  if (!t) return null;
  return /^\d{1,5}(\.\d{0,2})?$/.test(t) ? Math.round(+t * 100) : undefined;
}
export const saisie = (prix) => (prix === null ? "" : (prix / 100).toFixed(2).replace(".", ","));
export const ecrirePrix = (prix) => (prix === null ? "" : `${saisie(prix)}\u00a0€`);

/* Figurines : x.peintes garde, pour chaque modèle, un nombre dont chaque bit est une figurine peinte. */
const modeles = (x) => Object.values(FIGURINES[x.id] ?? {}).flat();
const bits = (n) => n.toString(2).replaceAll("0", "").length;
const combien = (x, liste) => ({
  total: liste.reduce((a, [, , n]) => a + n, 0),
  peintes: liste.reduce((a, [cle]) => a + bits(x.peintes?.[cle] ?? 0), 0),
});
export const figurinesDe = (x) => combien(x, modeles(x));
export const groupesDe = (x) =>
  [["Héros et monstres", "figurines"], ["Décor", "decor"]].map(([titre, g]) => ({ titre, liste: FIGURINES[x.id]?.[g] ?? [], ...combien(x, FIGURINES[x.id]?.[g] ?? []) })).filter((g) => g.total);
export const estPeinte = (x, cle, i) => !!((x.peintes?.[cle] ?? 0) & (1 << i));
export function peindre(x, cle, i) {
  const modele = modeles(x).find(([c]) => c === cle);
  if (!modele || !(i >= 0 && i < modele[2])) return;
  x.peintes = { ...x.peintes, [cle]: (x.peintes?.[cle] ?? 0) ^ (1 << i) };
}
function lirePeintes(x) {
  const lues = modeles(x).map(([cle, , n]) => [cle, (Number.isSafeInteger(x.peintes?.[cle]) ? x.peintes[cle] : 0) & ((1 << n) - 1)]).filter(([, v]) => v);
  return lues.length ? Object.fromEntries(lues) : null;
}
