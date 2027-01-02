// Catalogue du jeu. Les textes sont des résumés : la carte de ta boîte fait foi.
// Les clés (barbare, epee-large, base-1…) sont enregistrées dans les
// sauvegardes : on peut en ajouter, jamais en renommer.

export const CLASSES = {
  barbare: {
    nom: "Barbare",
    stats: { pv: 8, esprit: 2, atq: 1, def: 2, dep: 2 },
    depart: ["epee-large"],
  },
  nain: {
    nom: "Nain",
    stats: { pv: 7, esprit: 3, atq: 1, def: 2, dep: 2 },
    depart: ["epee-courte"],
  },
  elfe: {
    nom: "Elfe",
    stats: { pv: 6, esprit: 4, atq: 1, def: 2, dep: 2 },
    depart: ["epee-courte"],
  },
  enchanteur: {
    nom: "Enchanteur",
    stats: { pv: 4, esprit: 6, atq: 1, def: 2, dep: 2 },
    depart: ["dague"],
  },
  // Delthrak : le livret ne donne pas leurs valeurs, elles sont sur les cartes.
  // stats: null → l'app demande de les recopier à la création.
  berserker: { nom: "Berserker", extension: "delthrak", stats: null, depart: [] },
  explorateur: { nom: "Explorateur", extension: "delthrak", stats: null, depart: [] },
};

export const EMPLACEMENTS = {
  main: "Arme",
  tete: "Tête",
  bras: "Bouclier",
  corps: "Armure",
};

// atq : dés lancés avec l'arme. bonusAtq : dés ajoutés au corps à corps.
// des : nombre maximum de dés de déplacement. cases : cases ajoutées au jet.
export const OBJETS = {
  dague: { nom: "Dague", prix: 25, type: "arme", emplacement: "main", atq: 1, traits: ["Peut être lancée"] },
  baton: { nom: "Bâton", prix: 100, type: "arme", emplacement: "main", atq: 1, deuxMains: true, traits: ["Diagonale", "Deux mains"] },
  "epee-courte": { nom: "Épée courte", prix: 150, type: "arme", emplacement: "main", atq: 2, sauf: ["enchanteur"] },
  hachette: { nom: "Hachette", prix: 150, type: "arme", emplacement: "main", atq: 2, traits: ["Peut être lancée"], sauf: ["enchanteur"] },
  "epee-large": { nom: "Épée large", prix: 250, type: "arme", emplacement: "main", atq: 3, sauf: ["enchanteur"] },
  "epee-longue": { nom: "Épée longue", prix: 350, type: "arme", emplacement: "main", atq: 3, traits: ["Diagonale"], sauf: ["enchanteur"] },
  arbalete: { nom: "Arbalète", prix: 350, type: "arme", emplacement: "main", atq: 3, distance: true, traits: ["À distance"], sauf: ["enchanteur"] },
  "hache-de-combat": { nom: "Hache de combat", prix: 450, type: "arme", emplacement: "main", atq: 4, deuxMains: true, traits: ["Deux mains"], sauf: ["enchanteur"] },
  casque: { nom: "Casque", prix: 125, type: "protection", emplacement: "tete", def: 1, sauf: ["enchanteur"] },
  bouclier: { nom: "Bouclier", prix: 150, type: "protection", emplacement: "bras", def: 1, sauf: ["enchanteur"] },
  "cotte-de-mailles": { nom: "Cotte de mailles", prix: 500, type: "protection", emplacement: "corps", def: 1, sauf: ["enchanteur"] },
  "armure-de-plates": { nom: "Armure de plates", prix: 850, type: "protection", emplacement: "corps", def: 2, des: 1, sauf: ["enchanteur"] },
  trousse: { nom: "Trousse à outils", prix: 250, type: "outil", texte: "Permet de désamorcer les pièges. Le Nain s’en passe." },

  // Boutique de l'alchimiste, livret des Jungles de Delthrak.
  "sang-de-serpent": { nom: "Potion de sang de serpent", prix: 50, type: "potion", boutique: "alchimiste", effet: "venin", texte: "Soigne la paralysie due au venin." },
  "agilite-arachneenne": { nom: "Élixir d’agilité arachnéenne", prix: 100, type: "potion", boutique: "alchimiste", texte: "Traverse oubliettes révélées, terrain difficile, mobilier et monstres. Prend fin à la première blessure." },
  "sagesse-ancestrale": { nom: "Potion de sagesse ancestrale", prix: 400, type: "potion", boutique: "alchimiste", effet: "sagesse", texte: "Récupère un sort ou un talent déjà utilisé. Une seule par héros et par quête." },
  guerison: { nom: "Potion de guérison", prix: 500, type: "potion", boutique: "alchimiste", effet: "de-rouge", texte: "Lance un dé rouge et récupère autant de PV." },

  // Artefacts. Proposés seulement quand on tape leur nom, pour ne rien dévoiler.
  "armure-de-borin": { nom: "Armure de Borin", type: "artefact", emplacement: "corps", def: 2, sauf: ["enchanteur"], texte: "Ne ralentit pas. Compatible avec le casque et le bouclier." },
  "diademe-de-forgebraise": { nom: "Diadème de Forgebraise", type: "artefact", emplacement: "tete", def: 1, pvMax: 1, texte: "Incompatible avec le casque." },
  "bracelets-de-la-nature": { nom: "Bracelets de la nature", type: "artefact", emplacement: "corps", def: 1, cases: 2, texte: "Terrain difficile et mobilier se traversent librement. Compatible avec le casque et le bouclier." },
  "bracelet-garde-croc": { nom: "Bracelet Garde-croc", type: "artefact", parQuete: true, texte: "Appelle un allié vélociraptor. S’il est vaincu, le bracelet revient après deux quêtes réussies sans lui." },
  "crane-de-saphir": { nom: "Crâne de saphir", type: "artefact", emplacement: "main", atq: 2, distance: true, traits: ["À distance"], texte: "Vise un monstre dans ton champ de vision." },
  "ceinturon-de-force": { nom: "Ceinturon de force", type: "artefact", bonusAtq: 1, sauf: ["enchanteur"], texte: "Ne s’applique pas aux attaques à distance." },
  "relique-naine": { nom: "Relique naine ancienne", type: "tresor", valeur: 50 },
  "coeur-d-emeraude": { nom: "Cœur d’émeraude de Delthrak", type: "tresor", valeur: 75 },
};

export const ECOLES = { terre: "Terre", eau: "Eau", air: "Air", feu: "Feu" };

// soin : PV rendus au maximum.
export const SORTS = {
  "guerison-corporelle": { nom: "Guérison corporelle", ecole: "terre", soin: 4, texte: "Rend jusqu’à 4 PV à un héros, toi compris." },
  "peau-de-pierre": { nom: "Peau de pierre", ecole: "terre", texte: "Renforce la défense d’un héros jusqu’à sa prochaine blessure." },
  "passe-muraille": { nom: "Passe-muraille", ecole: "terre", texte: "Un héros traverse les murs pendant son prochain déplacement." },
  "eau-de-guerison": { nom: "Eau de guérison", ecole: "eau", soin: 4, texte: "Rend jusqu’à 4 PV à un héros, toi compris." },
  sommeil: { nom: "Sommeil", ecole: "eau", texte: "Endort un monstre. Il se réveille s’il obtient un 6 avec un dé rouge par point d’Esprit. Sans effet sur momies, zombies et squelettes." },
  "voile-de-brume": { nom: "Voile de brume", ecole: "eau", texte: "Un héros passe à travers les monstres pendant son prochain déplacement." },
  genie: { nom: "Génie", ecole: "air", texte: "Ouvre une porte, ou attaque un monstre visible avec 5 dés." },
  "vent-vif": { nom: "Vent vif", ecole: "air", texte: "Un héros lance deux fois plus de dés à son prochain déplacement." },
  tempete: { nom: "Tempête", ecole: "air", texte: "Fait perdre son prochain tour à un monstre." },
  courage: { nom: "Courage", ecole: "feu", texte: "Renforce les attaques d’un héros tant qu’il voit un monstre." },
  "boule-de-feu": { nom: "Boule de feu", ecole: "feu", texte: "Inflige 2 PV. Le monstre lance 2 dés rouges et annule 1 PV par 5 ou 6." },
  "feu-du-courroux": { nom: "Feu du courroux", ecole: "feu", texte: "Blesse un monstre où qu’il soit, sauf s’il résiste." },
};

export const MODES = {
  standard: {
    nom: "Standard",
    texte: "À 0 PV, le héros meurt, sauf s’il boit aussitôt sa propre potion ou lance un soin sans avoir encore agi.",
  },
  heroique: {
    nom: "Héroïque",
    texte: "À 0 PV, le héros est hors-combat. Il prend un crâne au début de son tour, puis meurt au suivant s’il n’est pas soigné.",
  },
  saga: {
    nom: "Saga",
    texte: "À 0 PV, le héros est hors-combat, sans crâne. Il regagne 1 PV dès que Zargon n’a plus de monstre actif et qu’un héros tient debout.",
  },
};

// suite : la quête suivante s'enchaîne sans repos ni boutiques (livret Delthrak).
const delthrak = [
  "Bienvenue dans la jungle", "Avant-poste de Durlan", "La descente", "Les tumulus corrompus",
  "Sauvez Festeracine !", "Les caveaux de Kadum-Thrak", "Péril en la demeure", "Le temple en ruine",
  "La nécropole", "La sorcière du destin", "La caverne des crânes scintillants", "La fissure corrompue",
  "Le cimetière", "Le Scion de la putréfaction", "La traversée", "Le couronnement",
];
// Titres traduits du livret italien fourni par Hasbro, sauf les deux premiers.
const base = [
  "L’Épreuve", "Le sauvetage de Sir Ragnar", "Le repaire du chef orque", "L’or du prince Magnus",
  "Le labyrinthe de Melar", "L’héritage du chef orque", "Le magicien perdu", "Le mage du feu",
  "Course contre la montre", "Le château mystérieux", "Le bastion de la Terreur",
  "Barak Tor, la tombe du seigneur des sorciers", "À la recherche de la lame des esprits", "Retour à Barak Tor",
];
const liste = (boite, titres, suites = {}) =>
  Object.fromEntries(
    titres.map((titre, k) => [
      `${boite}-${k + 1}`,
      { boite, n: k + 1, titre, ...(suites[k + 1] && { suite: `${boite}-${suites[k + 1]}` }) },
    ]),
  );

export const BOITES = {
  base: "Boîte de base",
  delthrak: "Les Jungles de Delthrak",
  lueurs: "Premières Lueurs",
  glaces: "L’Horreur des Glaces",
  miroir: "Le Mage du Miroir",
  lune: "La Lune de la Terreur",
  ogres: "La Horde des Ogres",
  morcar: "Les Sorciers de Morcar",
  crypte: "La Crypte de l’Obscurité Éternelle",
};
// Ces livrets ne sont pas recopiés ici : leurs quêtes ne portent qu'un numéro (sansTitre).
// Nombre de quêtes : pages produit de Hasbro.
const numerotees = (boite, n) =>
  Object.fromEntries(Object.entries(liste(boite, Array.from({ length: n }, (_, k) => `${BOITES[boite]}, quête ${k + 1}`))).map(([ref, q]) => [ref, { ...q, sansTitre: true }]));
export const QUETES = {
  ...liste("base", base),
  ...liste("delthrak", delthrak, { 11: 12, 13: 14, 15: 16 }),
  ...numerotees("lueurs", 10),
  ...numerotees("glaces", 10),
  ...numerotees("miroir", 10),
  ...numerotees("lune", 10),
  ...numerotees("ogres", 10),
  ...numerotees("morcar", 10),
  ...numerotees("crypte", 10),
};
