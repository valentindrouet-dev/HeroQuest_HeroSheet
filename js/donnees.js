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
  // Héros des extensions. Les livrets ne donnent pas leurs valeurs : celles-ci viennent de cartes recopiées
  // par des joueurs. aVerifier : elles se corrigent sur la fiche du héros, d'après la vraie carte.
  chevalier: {
    nom: "Chevalier",
    stats: { pv: 7, esprit: 2, atq: 1, def: 2, dep: 2 },
    depart: ["epee-courte", "bouclier"],
    aVerifier: true,
    plates: true, // garde tous ses dés de déplacement en armure
    capacites: [
      ["Défi du chevalier", "Attire sur lui un monstre errant qui visait un autre héros. Une fois par quête."],
      ["Mur de boucliers", "Avec un bouclier, protège un héros adjacent d’une attaque. Une fois par quête."],
      ["Inébranlable", "Avec un bouclier, revient de la mort avec 1 PV. Une fois par quête."],
      ["Habitué à l’armure", "L’armure de plates ne le ralentit pas."],
    ],
  },
  druide: {
    nom: "Druide",
    stats: { pv: 6, esprit: 4, atq: 1, def: 2, dep: 2 },
    depart: ["dague"],
    aVerifier: true,
    capacites: [
      ["Magie de la nature", "Trois sorts à lui, dans l’onglet Sorts."],
      ["Jamais de métal", "Ni casque, ni cotte de mailles, ni armure de plates."],
    ],
  },
  berserker: {
    nom: "Berserker",
    stats: { pv: 7, esprit: 2, atq: 1, def: 2, dep: 2 },
    depart: ["epee-large"],
    aVerifier: true,
    capacites: [
      ["Rage", "Perd jusqu’à 2 PV et attaque avec autant de dés en plus. Une fois par quête."],
      ["Représailles", "À 5 PV ou moins, contre-attaque un monstre adjacent qui vient de le blesser. Une fois par quête."],
      ["Frénésie", "À 5 PV ou moins, une seule attaque frappe tous les monstres autour de lui, diagonales comprises. Une fois par quête."],
      ["Au contact", "Pas d’arme à distance."],
    ],
  },
  explorateur: {
    nom: "Explorateur",
    stats: { pv: 5, esprit: 5, atq: 1, def: 2, dep: 2 },
    depart: ["hachette"],
    aVerifier: true,
    capacites: [
      ["Sens du danger", "Échange une carte de danger piochée contre une autre. Une fois par tour."],
      ["Flair des pièges", "Zargon prévient quand il est à côté d’un piège. Il les désamorce sans trousse."],
      ["Chasseur de trésors", "Trouve plus de trésors en fouillant."],
      ["Jamais de métal", "Ni casque, ni cotte de mailles, ni armure de plates."],
    ],
  },
};

// Personnages à incarner, d'après les cartes de chaque boîte. Une classe peut en avoir plusieurs :
// mêmes règles, autre portrait, et chacun sa progression. f : accord au féminin.
// La clé nomme aussi ses images (assets/heros) et la photo choisie par le joueur.
export const PERSOS = {
  barbare: { nom: "Barbare", classe: "barbare", boites: ["base", "lueurs"] },
  nain: { nom: "Nain", classe: "nain", boites: ["base", "lueurs"] },
  elfe: { nom: "Elfe", classe: "elfe", boites: ["base", "lueurs"], f: true },
  enchanteur: { nom: "Enchanteur", classe: "enchanteur", boites: ["base", "lueurs"] },
  "barbare-glaces": { nom: "Barbare", classe: "barbare", boites: ["glaces"], f: true },
  "elfe-miroir": { nom: "Elfe", classe: "elfe", boites: ["miroir"] },
  "enchanteur-morcar": { nom: "Enchanteresse", classe: "enchanteur", boites: ["morcar"], f: true },
  chevalier: { nom: "Chevalier", classe: "chevalier", boites: ["lune"] },
  druide: { nom: "Druide", classe: "druide", boites: ["ogres"] },
  berserker: { nom: "Berserker", classe: "berserker", boites: ["delthrak"] },
  explorateur: { nom: "Explorateur", classe: "explorateur", boites: ["delthrak"] },
};

// emplacement : main (arme), tete, bras (bouclier) ou corps (armure).
// atq : dés lancés avec l'arme. bonusAtq : dés ajoutés au corps à corps.
// des : nombre maximum de dés de déplacement. cases : cases ajoutées au jet.
// sauf : classes exclues. pour : seule classe autorisée. parQuete : sert une fois par quête.
// texte : effet, montré dans les listes. precision : le reste de la carte, montré dans la fenêtre de l’objet.
// reprise : vendu chez l'alchimiste, mais l'armurerie le rachète. unique : quitte le sac une fois utilisé. boite : où trouver la carte d'un artefact.
const SANS_METAL = ["enchanteur", "druide", "explorateur"];
export const OBJETS = {
  // Cartes Équipement de la boîte de base : noms, dés et prix des cartes françaises.
  dague: { nom: "Poignard", prix: 25, type: "arme", emplacement: "main", atq: 1, traits: ["Peut être lancé"], precision: "Perdu une fois lancé." },
  baton: { nom: "Bâton", prix: 100, type: "arme", emplacement: "main", atq: 1, deuxMains: true, traits: ["Diagonale", "Deux mains"] },
  "epee-courte": { nom: "Épée courte", prix: 150, type: "arme", emplacement: "main", atq: 2, sauf: ["enchanteur"] },
  hachette: { nom: "Hachette", prix: 200, type: "arme", emplacement: "main", atq: 2, traits: ["Peut être lancée"], sauf: ["enchanteur"], precision: "Perdue une fois lancée." },
  "epee-large": { nom: "Épée barbare", prix: 250, type: "arme", emplacement: "main", atq: 3, sauf: ["enchanteur"] },
  "epee-longue": { nom: "Épée longue", prix: 350, type: "arme", emplacement: "main", atq: 3, traits: ["Diagonale"], sauf: ["enchanteur"] },
  arbalete: { nom: "Arbalète", prix: 350, type: "arme", emplacement: "main", atq: 3, distance: true, traits: ["À distance"], sauf: ["enchanteur", "berserker"], precision: "Jamais sur une case adjacente." },
  "hache-de-combat": { nom: "Hache de combat", prix: 450, type: "arme", emplacement: "main", atq: 4, deuxMains: true, traits: ["Deux mains"], sauf: ["enchanteur"] },
  casque: { nom: "Casque", prix: 125, type: "protection", emplacement: "tete", def: 1, sauf: SANS_METAL },
  bouclier: { nom: "Bouclier", prix: 150, type: "protection", emplacement: "bras", def: 1, sauf: ["enchanteur"] },
  "cotte-de-mailles": { nom: "Cotte de mailles", prix: 500, type: "protection", emplacement: "corps", def: 1, sauf: SANS_METAL },
  bracelets: { nom: "Bracelets", prix: 550, type: "protection", emplacement: "corps", def: 1, precision: "En cuir. Compatibles avec le casque et le bouclier." },
  "armure-de-plates": { nom: "Armure de plates", prix: 850, type: "protection", emplacement: "corps", def: 2, des: 1, sauf: SANS_METAL },
  trousse: { nom: "Trousse à outils", prix: 250, type: "outil", texte: "Une chance sur deux de désamorcer un piège trouvé.", precision: "Le Nain et l’Explorateur s’en passent." },

  // Boutique de l'alchimiste, livret des Jungles de Delthrak. Rapidité et eau bénite : boîte de base.
  "sang-de-serpent": { nom: "Potion de sang de serpent", prix: 50, type: "potion", boutique: "alchimiste", effet: "venin", texte: "Soigne la paralysie due au venin." },
  "agilite-arachneenne": { nom: "Élixir d’agilité arachnéenne", prix: 100, type: "potion", boutique: "alchimiste", texte: "Traverse oubliettes révélées, terrain difficile, mobilier et monstres. Prend fin à la première blessure." },
  "potion-de-rapidite": { nom: "Potion de rapidité", prix: 200, type: "potion", boutique: "alchimiste", reprise: true, texte: "Lance deux fois plus de dés à ton prochain déplacement. Se boit à tout moment." },
  "eau-benite": { nom: "Eau bénite", prix: 400, type: "outil", boutique: "alchimiste", reprise: true, unique: true, texte: "Au lieu d’attaquer, détruit un squelette, un zombie ou une momie. Ne sert qu’une fois." },
  "sagesse-ancestrale": { nom: "Potion de sagesse ancestrale", prix: 400, type: "potion", boutique: "alchimiste", effet: "sagesse", texte: "Récupère un sort ou un talent déjà utilisé. Une seule par héros et par quête." },
  guerison: { nom: "Potion de guérison", prix: 500, type: "potion", boutique: "alchimiste", effet: "de-rouge", texte: "Lance un dé rouge et récupère autant de PV." },

  // Artefacts. Rangés par boîte dans une liste repliée, pour ne rien dévoiler.
  "anneau-d-incantation": { nom: "Anneau d’incantation", type: "artefact", boite: "base", parQuete: true, effet: "recharge", texte: "Permet de lancer deux fois le même sort, à annoncer au début de la quête." },
  "anneau-de-robustesse": { nom: "Anneau de robustesse", type: "artefact", boite: "base", pvMax: 1 },
  "anneau-du-retour": { nom: "Anneau du retour", type: "artefact", boite: "base", unique: true, texte: "Ramène au départ de la quête tous les héros que tu vois. Ne sert qu’une fois." },
  "baguette-magique": { nom: "Baguette magique", type: "artefact", boite: "base", texte: "Lance deux sorts différents pendant ton tour, au lieu d’un." },
  "baton-de-l-enchanteur": { nom: "Bâton de l’enchanteur", type: "artefact", boite: "base", emplacement: "main", atq: 2, traits: ["Diagonale"], pour: "enchanteur" },
  "cape-de-l-enchanteur": { nom: "Cape de l’enchanteur", type: "artefact", boite: "base", def: 1, pour: "enchanteur" },
  "elixir-de-vie": { nom: "Élixir de vie", type: "artefact", boite: "base", unique: true, effet: "resurrection", texte: "Ressuscite un héros mort, avec tous ses PV et son Esprit. Ne sert qu’une fois." },
  "epee-longue-de-la-fortune": { nom: "Épée longue de la fortune", type: "artefact", boite: "base", emplacement: "main", atq: 3, traits: ["Diagonale"], parQuete: true, sauf: ["enchanteur"], texte: "Une fois par quête, relance un dé d’attaque." },
  "epee-mystique": { nom: "Épée mystique", type: "artefact", boite: "base", emplacement: "main", atq: 3, sauf: ["enchanteur"], texte: "Un dé de plus contre les squelettes, zombies et momies." },
  "poignard-spectral": { nom: "Poignard spectral", type: "artefact", boite: "base", emplacement: "main", atq: 1, parQuete: true, texte: "Une fois par quête, la cible de ton attaque ne peut pas se défendre." },
  "pourfendeuse-d-orcs": { nom: "Pourfendeuse d’orcs", type: "artefact", boite: "base", emplacement: "main", atq: 2, sauf: ["enchanteur"], texte: "Attaque deux fois si la cible est un orc." },
  "sceptre-de-telekinesie": { nom: "Sceptre de télékinésie", type: "artefact", boite: "base", parQuete: true, texte: "Un monstre passe son prochain tour.", precision: "Il résiste s’il obtient un 6 avec un dé rouge par point d’Esprit." },
  "talisman-de-la-connaissance": { nom: "Talisman de la connaissance", type: "artefact", boite: "base", espritMax: 1 },
  "armure-de-borin": { nom: "Armure de Borin", type: "artefact", boite: "base", emplacement: "corps", def: 2, sauf: ["enchanteur"], precision: "Ne ralentit pas. Compatible avec le casque et le bouclier." },
  "diademe-de-forgebraise": { nom: "Diadème de Forgebraise", type: "artefact", boite: "delthrak", emplacement: "tete", def: 1, pvMax: 1, precision: "Incompatible avec le casque." },
  "bracelets-de-la-nature": { nom: "Bracelets de la nature", type: "artefact", boite: "delthrak", emplacement: "corps", def: 1, cases: 2, texte: "Terrain difficile et mobilier se traversent librement.", precision: "Compatible avec le casque et le bouclier." },
  "bracelet-garde-croc": { nom: "Bracelet Garde-croc", type: "artefact", boite: "delthrak", parQuete: true, texte: "Appelle un allié vélociraptor.", precision: "S’il est vaincu, le bracelet revient après deux quêtes réussies sans lui." },
  "crane-de-saphir": { nom: "Crâne de saphir", type: "artefact", boite: "delthrak", emplacement: "main", atq: 2, distance: true, traits: ["À distance"], precision: "Vise un monstre dans ton champ de vision." },
  "ceinturon-de-force": { nom: "Ceinturon de force", type: "artefact", boite: "delthrak", bonusAtq: 1, sauf: ["enchanteur"], precision: "Ne s’applique pas aux attaques à distance." },
  "relique-naine": { nom: "Relique naine ancienne", type: "tresor", valeur: 50 },
  "coeur-d-emeraude": { nom: "Cœur d’émeraude de Delthrak", type: "tresor", valeur: 75 },
};

// Les quatre écoles que l'Elfe et l'Enchanteur se partagent, puis celle du Druide.
export const ECOLES = { terre: "Terre", eau: "Eau", air: "Air", feu: "Feu" };
export const MAGIES = { ...ECOLES, nature: "Nature" };

// soin : PV rendus au maximum. Ajouter à la fin : les sauvegardes V2 comptent sur l'ordre.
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
  "force-vitale": { nom: "Force vitale", ecole: "nature", soin: 4, texte: "Rend jusqu’à 4 PV à un héros, toi compris." },
  lutin: { nom: "Lutin", ecole: "nature", soin: 2, texte: "Au choix : rend jusqu’à 2 PV à un héros, ou révèle les pièges et les portes secrètes que tu vois." },
  metamorphose: { nom: "Métamorphose", ecole: "nature", texte: "Un dé de plus en attaque et en défense, jusqu’à ta prochaine blessure. L’effet revient quand tu retrouves tous tes PV." },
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
