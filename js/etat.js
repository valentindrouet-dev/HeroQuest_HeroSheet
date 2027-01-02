// Règles et sauvegarde. Aucun accès à la page : tout est testable avec Node.
// Les fonctions modifient l’état reçu. commencer() garde une copie des héros pour
// pouvoir annuler la quête.
import { CLASSES, PERSOS, OBJETS, SORTS, ECOLES, MODES, QUETES, BOITES } from "./donnees.js";
import { TALENTS } from "./talents.js";

export const VERSION = 3;
export const MAX_GROUPE = 4;

const entier = (v, min, max, defaut) =>
  Number.isSafeInteger(v) ? Math.min(max, Math.max(min, v)) : defaut;
const texte = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");
const tableau = (v) => (Array.isArray(v) ? v : []);
const uniques = (v, garder) => [...new Set(tableau(v))].filter(garder);

/* ---------- Création ---------- */

// Boîtes dont les quêtes font partie de la campagne. Celles ajoutées à la main portent un identifiant « perso-1 ».
const BOITES_DEPART = ["base", "delthrak"];

export function nouvelEtat() {
  const etat = {
    version: VERSION,
    mode: "standard",
    ecoleElfe: "terre",
    suivant: 1,
    heros: [],
    groupe: [],
    quete: null,
    enchaine: null,
    journal: [],
    boites: [...BOITES_DEPART],
    exporte: 0,
  };
  for (const classe of ["barbare", "nain", "elfe", "enchanteur"])
    etat.groupe.push(creerHeros(etat, classe).id);
  return etat;
}

const nouvelId = (etat, prefixe) => prefixe + etat.suivant++;

// stats : valeurs corrigées d'après la carte, sinon null pour suivre celles de la classe.
export function creerHeros(etat, perso, stats = null) {
  const { classe } = PERSOS[perso];
  const h = {
    id: nouvelId(etat, "h"),
    classe,
    perso,
    nom: "",
    stats,
    pv: 0,
    esprit: 0,
    or: 0,
    xp: 0,
    victoires: 0,
    gagnees: [],
    talents: [],
    prepares: [null, null, null],
    utilises: [],
    entraine: false,
    sac: [],
    lances: [],
    mission: false,
    relique: false,
    reliqueUtilisee: false,
    sagesse: false,
    etat: "ok", // ok, ko (hors-combat) ou mort
    crane: false,
    venin: false,
    immobilise: false,
    rejetons: 0,
    notes: "",
  };
  for (const ref of CLASSES[classe].depart) ajouterObjet(etat, h, { ref }).equipe = true;
  h.pv = pvMax(h);
  h.esprit = espritMax(h);
  etat.heros.push(h);
  return h;
}

/* ---------- Lecture ---------- */

export const trouver = (etat, id) => etat.heros.find((h) => h.id === id);
export const groupe = (etat) => etat.groupe.map((id) => trouver(etat, id));
export const nomDe = (h) => h.nom || PERSOS[h.perso].nom;
export const statsDe = (h) => h.stats || CLASSES[h.classe].stats;
export const niveau = (h) => 1 + h.talents.length;
export const infos = (o) => ({ ...OBJETS[o.ref], ...o });
export const enQuete = (etat, h) => !!etat.quete?.equipe.includes(h.id);
// Héros du groupe en état de donner, recevoir ou soigner, sans celui qui agit.
export const vivants = (etat, sauf) =>
  groupe(etat).filter((h) => h.etat !== "mort" && h !== sauf && (!etat.quete || enQuete(etat, h)));

const portes = (h) => h.sac.filter((o) => o.equipe).map(infos);
const somme = (liste, cle) => liste.reduce((n, o) => n + (o[cle] || 0), 0);

export const pvMax = (h) => statsDe(h).pv + somme(portes(h), "pvMax");
export const espritMax = (h) => statsDe(h).esprit + somme(portes(h), "espritMax");
// Autour d'un changement d'équipement : un héros indemne le reste, les autres ne font que plafonner.
function ajuster(h, changer) {
  const [pv, esprit] = [h.pv === pvMax(h), h.esprit === espritMax(h)];
  changer();
  h.pv = pv ? pvMax(h) : Math.min(h.pv, pvMax(h));
  h.esprit = esprit ? espritMax(h) : Math.min(h.esprit, espritMax(h));
}

export function combat(h) {
  const stats = statsDe(h);
  const p = portes(h);
  const arme = p.find((o) => o.emplacement === "main");
  return {
    arme,
    atq: (arme?.atq || stats.atq) + (arme?.distance ? 0 : somme(p, "bonusAtq")),
    def: stats.def + somme(p, "def"),
    dep: CLASSES[h.classe].plates ? stats.dep : Math.min(stats.dep, ...p.map((o) => o.des || stats.dep)),
    cases: somme(p, "cases"),
  };
}

export const equipable = (o) =>
  !!(o.emplacement || o.def || o.bonusAtq || o.pvMax || o.espritMax) && o.type !== "potion";
export const autorise = (h, o) => (o.pour ? o.pour === h.classe : !o.sauf?.includes(h.classe));

// Écoles de magie du héros : une pour l'Elfe, les trois autres à l'Enchanteur, la sienne au Druide.
export function ecolesDe(etat, h) {
  if (h.classe === "elfe") return [etat.ecoleElfe];
  if (h.classe === "enchanteur") return Object.keys(ECOLES).filter((e) => e !== etat.ecoleElfe);
  if (h.classe === "druide") return ["nature"];
  return [];
}
export const sortsDe = (etat, h) => {
  const ecoles = ecolesDe(etat, h);
  return Object.keys(SORTS).filter((s) => ecoles.includes(SORTS[s].ecole));
};
export const sortsRestants = (etat, h) => sortsDe(etat, h).filter((s) => !h.lances.includes(s));

/* ---------- Points de vie et états ---------- */

// Renvoie true quand le héros vient de tomber à 0 PV.
export function changerPv(h, delta) {
  if (h.etat === "mort") return false;
  const avant = h.pv;
  h.pv = entier(h.pv + delta, 0, pvMax(h), h.pv);
  if (h.pv > 0 && h.etat === "ko") relever(h);
  return avant > 0 && h.pv === 0;
}
export function changerEsprit(h, delta) {
  h.esprit = entier(h.esprit + delta, 0, espritMax(h), h.esprit);
}
function relever(h) {
  h.etat = "ok";
  h.crane = false;
}
export function mettreHorsCombat(h) {
  h.pv = 0;
  h.etat = "ko";
  h.crane = false;
}
// Début du tour d'un héros hors-combat, mode Héroïque. Renvoie true s'il meurt.
export function tourHorsCombat(h) {
  if (h.crane) return true;
  h.crane = true;
  return false;
}
// heritier : héros présent dans la même pièce. perdu : un monstre prend tout.
export function mourir(etat, h, heritier = null, perdu = false) {
  h.pv = 0;
  h.etat = "mort";
  h.crane = h.venin = h.immobilise = false;
  h.rejetons = 0;
  if (heritier) {
    for (const o of [...h.sac]) donner(h, heritier, o.id);
    heritier.or += h.or;
    h.or = 0;
  } else if (perdu) {
    h.sac = [];
    h.or = 0;
  }
}

export function reposer(h) {
  relever(h);
  h.pv = pvMax(h);
  h.esprit = espritMax(h);
  h.utilises = [];
  h.lances = [];
  h.reliqueUtilisee = h.sagesse = h.venin = h.immobilise = false;
  h.rejetons = 0;
  for (const o of h.sac) delete o.utilise;
}

/* ---------- Sac ---------- */

export function ajouterObjet(etat, h, objet) {
  const o = { ...objet, id: nouvelId(etat, "o"), equipe: false };
  h.sac.push(o);
  return o;
}
const objetDe = (h, id) => h.sac.find((o) => o.id === id);

// Deux objets qui ne se portent pas ensemble.
const gene = (x, y) =>
  (x.emplacement && y.emplacement === x.emplacement) ||
  (x.deuxMains && y.emplacement === "bras") ||
  (x.emplacement === "bras" && y.deuxMains);

export function equiper(h, id) {
  const o = objetDe(h, id);
  const x = infos(o);
  if (!o.equipe && (!equipable(x) || !autorise(h, x))) return false;
  ajuster(h, () => {
    for (const autre of o.equipe ? [] : h.sac) if (autre.equipe && gene(x, infos(autre))) autre.equipe = false;
    o.equipe = !o.equipe;
  });
  return true;
}
export function retirerObjet(h, id) {
  const o = objetDe(h, id);
  ajuster(h, () => (h.sac = h.sac.filter((x) => x !== o)));
  return o;
}
export function donner(de, vers, id) {
  const o = retirerObjet(de, id);
  vers.sac.push({ ...o, equipe: false });
}
// Échange entre héros : l'objet est porté à l'arrivée quand rien d'autre n'occupe la place.
export function echanger(de, vers, id) {
  donner(de, vers, id);
  const x = infos(objetDe(vers, id));
  if (!portes(vers).some((y) => gene(x, y))) equiper(vers, id);
}
export function donnerOr(de, vers, montant) {
  const n = entier(montant, 0, de.or, 0);
  de.or -= n;
  vers.or += n;
  return n;
}
// Livret du Miroir magique : l'armurerie reprend ce qu'elle vend, à moitié prix arrondi en dessous.
// Un trésor garde sa valeur. Artefacts et potions du livret Delthrak : 0, ils ne se revendent pas.
export const prixRevente = (x) => x.valeur || (x.prix && (!x.boutique || x.reprise) ? Math.floor(x.prix / 2) : 0);
export const enVille = (etat) => !etat.quete && !etat.enchaine;
export function vendre(h, id) {
  h.or += prixRevente(infos(retirerObjet(h, id)));
}
export function acheter(etat, h, ref, prix = OBJETS[ref].prix) {
  if (etat.quete || etat.enchaine || h.etat === "mort" || h.or < prix) return null;
  h.or -= prix;
  return ajouterObjet(etat, h, { ref });
}

// soin : PV rendus par la potion, à cible si un allié la reçoit.
// recupere : { sort } ou { talent } pour la sagesse.
export function boire(h, id, { soin = 0, recupere = null, cible = h } = {}) {
  const x = infos(objetDe(h, id));
  if (x.effet === "sagesse") {
    if (h.sagesse || !recupere) return false;
    if (recupere.sort) h.lances = h.lances.filter((s) => s !== recupere.sort);
    else h.utilises = h.utilises.filter((k) => k !== recupere.talent);
    h.sagesse = true;
  }
  if (x.effet === "venin") h.venin = false;
  if (soin) changerPv(cible, soin);
  retirerObjet(h, id);
  return true;
}
// Élixir de vie : il se consomme, le héros garde ses sorts et talents déjà utilisés.
export function ressusciter(h, id, cible) {
  if (cible.etat !== "mort") return false;
  relever(cible);
  cible.pv = pvMax(cible);
  cible.esprit = espritMax(cible);
  retirerObjet(h, id);
  return true;
}
// Anneau d'incantation : le sort lancé redevient disponible.
export function recharger(h, id, sort) {
  h.lances = h.lances.filter((s) => s !== sort);
  objetDe(h, id).utilise = true;
}
export const potionsDeSoin = (h) =>
  h.sac.filter((o) => {
    const x = infos(o);
    return x.type === "potion" && (x.effet === "de-rouge" || !x.ref);
  });
export const sortsDeSoin = (etat, h) => sortsRestants(etat, h).filter((s) => SORTS[s].soin);

/* ---------- Talents ---------- */

const COUTS = [1, 3, 5];
export const cout = (h) =>
  h.talents.length < 3 ? { xp: COUTS[h.talents.length], or: 0 } : { xp: 3, or: 50 };
const voie = (k) => Math.floor(k / 3);
export const talent = (h, k) => {
  const [nom, effet] = TALENTS[h.classe].voies[voie(k)].talents[k % 3];
  return { nom, effet };
};
// Une maîtrise (rang III) demande un rang I ou II préparé dans la même voie.
export const maitriseValide = ([a, b, c]) =>
  c === null || [a, b].some((k) => k !== null && voie(k) === voie(c));

// Raison qui empêche d'apprendre le talent, ou "" si c'est possible.
export function obstacle(etat, h, k) {
  const rang = k % 3;
  const appris = h.talents.length;
  const prix = cout(h);
  if (etat.quete) return "En quête";
  if (etat.enchaine) return "Pas de halte avant la prochaine quête";
  if (h.etat === "mort") return "Héros mort";
  if (appris < 3 && rang !== appris) return `Apprends d’abord un rang ${["I", "II", "III"][appris]}`;
  if (rang === 2 && !h.talents.some((a) => voie(a) === voie(k) && a % 3 < 2))
    return "Demande un rang I ou II de cette voie";
  if (h.entraine) return "Après la prochaine quête";
  if (h.xp < prix.xp || h.or < prix.or)
    return `Il faut ${prix.xp} XP${prix.or ? ` et ${prix.or} PO` : ""}`;
  return "";
}
function avecTalent(h, k) {
  const prepares = [...h.prepares];
  prepares[k % 3] = k;
  return prepares;
}
export function apprendre(etat, h, k) {
  if (h.talents.includes(k) || obstacle(etat, h, k)) return false;
  const prix = cout(h);
  h.xp -= prix.xp;
  h.or -= prix.or;
  h.talents.push(k);
  h.entraine = true;
  // Préparé d'office, sauf si cela casse une maîtrise déjà en place.
  const prepares = avecTalent(h, k);
  if (maitriseValide(prepares)) h.prepares = prepares;
  return true;
}
export function preparer(etat, h, k) {
  if (etat.quete || !h.talents.includes(k)) return false;
  const prepares = avecTalent(h, k);
  if (h.prepares[k % 3] === k) prepares[k % 3] = null;
  if (!maitriseValide(prepares)) return false;
  h.prepares = prepares;
  return true;
}
export const basculer = (liste, v) =>
  liste.includes(v) ? liste.filter((x) => x !== v) : [...liste, v];

/* ---------- Groupe ---------- */

export function composer(etat, ids) {
  etat.groupe = ids.slice(0, MAX_GROUPE);
}
// Fiche d'un personnage : celle du groupe, sinon la dernière encore en vie.
const ficheDe = (etat, perso) =>
  groupe(etat).find((h) => h.perso === perso) || etat.heros.findLast((h) => h.perso === perso && h.etat !== "mort");
// Personnages disponibles : ceux du jeu de base, des boîtes possédées, et tous ceux qui ont déjà une fiche.
// neuf : jamais joué, h montre alors ce qu'il aurait au départ.
export const effectif = (etat, boites) =>
  Object.keys(PERSOS).flatMap((perso) => {
    const h = ficheDe(etat, perso);
    if (!h && !PERSOS[perso].boites.some((b) => b === "base" || boites.includes(b))) return [];
    return [{ perso, h: h || creerHeros({ heros: [], suivant: 1 }, perso), neuf: !h, present: !!h && etat.groupe.includes(h.id) }];
  });
// Le groupe garde l'ordre des classes : remplacer un héros par un autre de sa classe ne déplace personne.
export function recruter(etat, persos) {
  const rang = (p) => Object.keys(CLASSES).indexOf(PERSOS[p].classe);
  composer(etat, [...persos].sort((a, b) => rang(a) - rang(b)).map((p) => (ficheDe(etat, p) || creerHeros(etat, p)).id));
}
// Le même personnage reprend la place au niveau 1 ; l'ancien reste en mémoire.
export function remplacer(etat, h) {
  h.etat = "mort";
  h.pv = 0;
  const neuf = creerHeros(etat, h.perso, h.stats);
  etat.groupe = etat.groupe.map((id) => (id === h.id ? neuf.id : id));
  return neuf;
}

/* ---------- Quêtes ---------- */

const simplifier = (t) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const PAR_TITRE = new Map(Object.entries(QUETES).map(([ref, q]) => [simplifier(q.titre), ref]));

// Une quête libre est reconnue à son titre, sans tenir compte des accents ni de la ponctuation.
export function refDeTitre(titre) {
  const t = simplifier(titre);
  const numero = t.match(/^(?:base )?(?:quete )?(\d+)$/);
  if (numero && QUETES["base-" + +numero[1]]) return "base-" + +numero[1];
  return PAR_TITRE.get(t) || "libre:" + t;
}
export const titreDe = (ref, libre = "") => QUETES[ref]?.titre || libre;
export const reussie = (etat, ref) => etat.journal.some((l) => l.victoire && l.ref === ref);

// Première quête non réussie, dans l'ordre des boîtes de la campagne.
export function prochaineQuete(etat) {
  if (etat.enchaine) return etat.enchaine;
  for (const b of etat.boites) {
    const ref = Object.keys(QUETES).find((r) => QUETES[r].boite === b && !reussie(etat, r));
    if (ref) return ref;
  }
  return "";
}

export function ajouterBoite(etat, b) {
  if (b && !etat.boites.includes(b)) etat.boites.push(b);
}
export function retirerBoite(etat, b) {
  etat.boites = etat.boites.filter((x) => x !== b);
}

// avant : copie des héros au départ, pour pouvoir annuler la quête sans conséquence.
export function commencer(etat, ref, titre, equipe, boite = QUETES[ref]?.boite) {
  const { heros, groupe, enchaine, boites } = etat;
  const avant = structuredClone({ heros, groupe, enchaine, boites });
  etat.quete = { ref, titre: titreDe(ref, titre), equipe, note: "", avant };
  etat.enchaine = null;
  ajouterBoite(etat, boite);
}

// La quête n'a jamais eu lieu : rien au journal, et les héros redeviennent ce qu'ils étaient au départ.
// Seuls leur nom et leurs notes, qui ne dépendent pas de la partie, gardent leur dernière version.
export function annulerQuete(etat) {
  const { ref, avant, equipe } = etat.quete;
  etat.quete = null;
  if (avant) {
    for (const h of avant.heros) {
      const actuel = trouver(etat, h.id);
      if (actuel) Object.assign(h, { nom: actuel.nom, notes: actuel.notes });
    }
    Object.assign(etat, avant);
    return;
  }
  // Quête commencée avant la version 1.14 : pas de copie, le groupe se repose comme en ville.
  const [derniere] = etat.journal;
  if (derniere?.victoire && QUETES[derniere.ref]?.suite === ref) etat.enchaine = ref;
  else equipe.map((id) => trouver(etat, id)).forEach(reposer);
}

export const gainXp = (etat, h, victoire, vivant) =>
  +(victoire && vivant && !h.gagnees.includes(etat.quete.ref));

// lignes : [{ id, vivant, or }]. Renvoie l'entrée ajoutée au journal.
export function terminer(etat, victoire, lignes, date = new Date()) {
  const { ref, titre } = etat.quete;
  const suite = (victoire && QUETES[ref]?.suite) || null;
  const jour = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
  const entree = { ref, titre, date: jour, victoire, lignes: [] };
  for (const { id, vivant, or } of lignes) {
    const h = trouver(etat, id);
    const xp = gainXp(etat, h, victoire, vivant);
    const gain = vivant ? entier(or, 0, 99999, 0) : 0;
    entree.lignes.push({ id, nom: nomDe(h), xp, or: gain, vivant });
    h.entraine = false;
    if (victoire && vivant && h.mission) h.relique = true;
    h.mission = false;
    if (!vivant) {
      if (h.etat !== "mort") mourir(etat, h);
      continue;
    }
    h.or += gain;
    h.xp += xp;
    if (xp) {
      h.gagnees.push(ref);
      h.victoires++;
    }
    if (suite) {
      // Pas de repos : un héros à terre repart quand même avec 1 PV.
      relever(h);
      h.pv = Math.max(1, h.pv);
    } else reposer(h);
  }
  etat.journal.unshift(entree);
  etat.quete = null;
  etat.enchaine = suite;
  return entree;
}

/* ---------- Sauvegarde ---------- */

const CLASSES_V2 = ["barbare", "nain", "elfe", "enchanteur"];
const OBJETS_V2 = [
  "epee-large", "epee-courte", "dague", "baton", "epee-longue", "hache-de-combat", "arbalete",
  "casque", "bouclier", "cotte-de-mailles", "armure-de-plates", "trousse", "hachette",
];
const ECOLES_V2 = ["terre", "eau", "air", "feu"];
const SORTS_V2 = Object.keys(SORTS); // même ordre que dans la V2

// Sauvegardes de La Guilde, V1 (sans PV ni sac) et V2.
function depuisV2(v) {
  const etat = nouvelEtat();
  etat.ecoleElfe = ECOLES_V2[v.school] || "terre";
  if (!Array.isArray(v.h) || v.h.length !== 4) throw new Error("fiches manquantes");
  v.h.forEach((a, i) => {
    const h = etat.heros[i];
    const xp = tableau(a.won).map((t) => refDeTitre(String(t)));
    Object.assign(h, {
      nom: a.name, or: a.g, xp: a.xp, victoires: a.v, gagnees: xp, talents: a.got,
      prepares: a.eq, utilises: a.used, entraine: a.bought, notes: a.notes,
    });
    if (v.version === 1) return;
    h.pv = a.hp;
    h.esprit = a.mp;
    h.etat = a.dead ? "mort" : "ok";
    h.lances = tableau(a.cast).map((k) => SORTS_V2[k]);
    h.mission = a.mark;
    h.relique = a.unlocked;
    h.reliqueUtilisee = a.spent;
    h.sac = [];
    for (const k of tableau(a.bag))
      if (OBJETS_V2[k])
        ajouterObjet(etat, h, { ref: OBJETS_V2[k] }).equipe = tableau(a.wear).includes(k);
    for (const nom of tableau(a.loot))
      ajouterObjet(etat, h, {
        nom,
        type: /potion|[ée]lixir|breuvage/i.test(nom) ? "potion" : "autre",
      });
  });
  const ids = etat.heros.map((h) => h.id);
  etat.journal = tableau(v.log).map((l) => ({
    ref: refDeTitre(String(l.t)),
    titre: l.t,
    date: "",
    victoire: l.win,
    lignes: tableau(l.rows).map((a) => ({
      id: ids[a.i], nom: a.name, xp: a.xp, or: a.g, vivant: a.alive,
    })),
  }));
  if (v.q)
    etat.quete = {
      ref: refDeTitre(String(v.q.t)), titre: v.q.t, note: v.q.note,
      equipe: tableau(v.q.team).map((i) => ids[i]),
    };
  return etat;
}

const CHAMPS_LIBRES = ["atq", "def", "bonusAtq", "pvMax", "valeur"];
function nettoyerObjet(o) {
  const propre = { id: texte(o?.id, 20), equipe: o?.equipe === true };
  if (!propre.id) return null;
  if (o.utilise === true) propre.utilise = true;
  if (o.ref !== undefined) return OBJETS[o.ref] ? { ...propre, ref: o.ref } : null;
  propre.nom = texte(o.nom, 80).trim();
  if (!propre.nom) return null;
  propre.type = ["arme", "protection", "potion"].includes(o.type) ? o.type : "autre";
  if (propre.type === "arme") propre.emplacement = "main";
  propre.texte = texte(o.texte, 300);
  if (o.distance === true) propre.distance = true;
  for (const c of CHAMPS_LIBRES) if (o[c]) propre[c] = entier(o[c], 0, c === "valeur" ? 9999 : 9, 0);
  return propre;
}

function nettoyerHeros(h, sauts) {
  const classe = h?.classe;
  const id = texte(h?.id, 20);
  if (!CLASSES[classe] || !id || sauts.has(id)) throw new Error("fiche illisible");
  sauts.add(id);
  const perso = Object.hasOwn(PERSOS, h.perso ?? "") && PERSOS[h.perso].classe === classe ? h.perso : classe;
  const s = h.stats;
  const stats = !s || !CLASSES[classe].aVerifier
    ? null
    : {
        pv: entier(s.pv, 1, 20, 6), esprit: entier(s.esprit, 0, 20, 2), atq: entier(s.atq, 1, 9, 1),
        def: entier(s.def, 0, 9, 2), dep: entier(s.dep, 1, 4, 2),
      };
  const talents = uniques(h.talents, (k) => Number.isInteger(k) && k >= 0 && k < 9 && TALENTS[classe]);
  let prepares = [0, 1, 2].map((r) => {
    const k = tableau(h.prepares)[r];
    return talents.includes(k) && k % 3 === r ? k : null;
  });
  if (!maitriseValide(prepares)) prepares[2] = null;
  const propre = {
    id, classe, perso, stats,
    nom: texte(h.nom, 24).trim(),
    pv: 0,
    esprit: 0,
    or: entier(h.or, 0, 999999, 0),
    xp: entier(h.xp, 0, 9999, 0),
    victoires: entier(h.victoires, 0, 9999, 0),
    gagnees: uniques(h.gagnees, (r) => typeof r === "string"),
    talents, prepares,
    utilises: uniques(h.utilises, (k) => prepares.includes(k)),
    entraine: h.entraine === true,
    sac: tableau(h.sac).map(nettoyerObjet).filter(Boolean),
    lances: uniques(h.lances, (k) => SORTS[k]),
    etat: ["ok", "ko", "mort"].includes(h.etat) ? h.etat : "ok",
    rejetons: entier(h.rejetons, 0, 9, 0),
    notes: texte(h.notes, 3000),
  };
  for (const c of ["mission", "relique", "reliqueUtilisee", "sagesse", "crane", "venin", "immobilise"])
    propre[c] = h[c] === true;
  propre.pv = entier(h.pv, 0, pvMax(propre), pvMax(propre));
  propre.esprit = entier(h.esprit, 0, espritMax(propre), espritMax(propre));
  return propre;
}

// Copie des héros prise au départ de la quête. Illisible ou absente : null, sans gêner la partie en cours.
function avantQuete(v, boite) {
  try {
    const vus = new Set();
    const heros = v.heros.map((h) => nettoyerHeros(h, vus));
    const groupe = uniques(v.groupe, (id) => vus.has(id)).slice(0, MAX_GROUPE);
    return groupe.length ? { heros, groupe, enchaine: QUETES[v.enchaine] ? v.enchaine : null, boites: uniques(v.boites, boite) } : null;
  } catch {
    return null;
  }
}

// Accepte toute sauvegarde connue et la rend au format actuel. Lève une erreur
// si elle est illisible : l'appelant garde alors la campagne en cours.
export function charger(brut) {
  if (!brut || ![1, 2, 3].includes(brut.version)) throw new Error("version inconnue");
  const v = brut.version < 3 ? depuisV2(brut) : brut;
  const vus = new Set();
  const heros = tableau(v.heros).map((h) => nettoyerHeros(h, vus));
  const connus = (ids) => uniques(ids, (id) => vus.has(id));
  const ref = (r) => (typeof r === "string" && (QUETES[r] || r.startsWith("libre:")) ? r : null);
  const etat = {
    version: VERSION,
    mode: MODES[v.mode] ? v.mode : "standard",
    ecoleElfe: ECOLES[v.ecoleElfe] ? v.ecoleElfe : "terre",
    suivant: 1,
    heros,
    groupe: connus(v.groupe).slice(0, MAX_GROUPE),
    boites: [],
    quete: null,
    enchaine: QUETES[v.enchaine] ? v.enchaine : null,
    journal: tableau(v.journal)
      .filter((l) => ref(l?.ref))
      .map((l) => ({
        ref: l.ref,
        titre: titreDe(l.ref, texte(l.titre, 90)),
        date: /^\d{4}-\d\d-\d\d$/.test(l.date) ? l.date : "",
        victoire: l.victoire === true,
        lignes: tableau(l.lignes).map((a) => ({
          id: texte(a?.id, 20),
          nom: texte(a?.nom, 24),
          xp: entier(a?.xp, 0, 99, 0),
          or: entier(a?.or, 0, 99999, 0),
          vivant: a?.vivant === true,
        })),
      })),
    exporte: entier(v.exporte, 0, 99999, 0),
  };
  if (!etat.groupe.length) throw new Error("groupe vide");
  // Avant la version 1.14 : base, Delthrak et toute extension déjà commencée.
  const boite = (b) => typeof b === "string" && (Object.hasOwn(BOITES, b) || /^perso-\d{1,6}$/.test(b));
  const entamees = [...etat.journal].reverse().concat(v.quete ?? []).map((l) => QUETES[l.ref]?.boite);
  etat.boites = uniques(Array.isArray(v.boites) ? v.boites : [...BOITES_DEPART, ...entamees], boite);
  const equipe = connus(v.quete?.equipe);
  if (ref(v.quete?.ref) && equipe.length) {
    etat.quete = {
      ref: v.quete.ref,
      titre: titreDe(v.quete.ref, texte(v.quete.titre, 90)),
      equipe,
      note: texte(v.quete.note, 2000),
    };
    const avant = avantQuete(v.quete.avant, boite);
    if (avant) etat.quete.avant = avant;
  }
  const tous = [...heros, ...(etat.quete?.avant?.heros ?? [])];
  const numeros = tous.flatMap((h) => [h.id, ...h.sac.map((o) => o.id)]).map(
    (id) => +id.replace(/\D/g, "") || 0,
  );
  etat.suivant = Math.max(0, ...numeros) + 1;
  return etat;
}
