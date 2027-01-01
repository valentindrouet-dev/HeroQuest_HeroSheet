// Nom, prix, emplacement, dés, propriété
const items = [
  ["Épée large", 250, "Main", 3],
  ["Épée courte", 150, "Main", 2],
  ["Dague", 25, "Main", 1, "Jetable"],
  ["Bâton", 100, "Main", 1, "Diagonale · deux mains"],
  ["Épée longue", 350, "Main", 3, "Diagonale"],
  ["Hache de combat", 450, "Main", 4, "Deux mains"],
  ["Arbalète", 350, "Main", 3, "À distance"],
  ["Casque", 125, "Tête", 1],
  ["Bouclier", 150, "Bras", 1],
  ["Cotte de mailles", 500, "Corps", 1],
  ["Armure de plates", 850, "Corps", 2, "1 dé de mouvement"],
  ["Trousse à outils", 250, "Sac", 0, "Désamorçage"],
  ["Hachette", 150, "Main", 2, "Jetable"],
];
const schools = ["Terre", "Eau", "Air", "Feu"];
const spells = [
  "Guérison corporelle",
  "Peau de pierre",
  "Passe-muraille",
  "Eau de guérison",
  "Sommeil",
  "Voile de brume",
  "Génie",
  "Vent vif",
  "Tempête",
  "Courage",
  "Boule de feu",
  "Feu du courroux",
];
const missions = [
  [
    "Dernière ligne",
    "Subis deux attaques au cours d’un même tour de Zargon et reste debout.",
    "Torque de fer",
    "Après une défense ratée, relance un seul dé de défense.",
  ],
  [
    "Du travail bien fait",
    "Trouve un piège puis désamorce-le sans subir de blessure.",
    "Compas des mines",
    "Relance un jet de désamorçage raté.",
  ],
  [
    "Entre deux mondes",
    "Lance un sort sur un allié et blesse un monstre avec une arme dans la même quête.",
    "Broche des cimes",
    "Après avoir lancé un sort, avance de deux cases libres visibles au maximum. Aucun passage de porte ni saut. Les pièges restent actifs.",
  ],
  [
    "Maître des éléments",
    "Lance des sorts de trois écoles différentes pendant une quête.",
    "Sceau de cendre",
    "Après avoir lancé un sort, récupère 1 point d’esprit sans dépasser ton maximum.",
  ],
];
const life = [8, 7, 6, 4],
  mind = [2, 3, 4, 6],
  starter = [0, 1, 1, 2];
function base(i) {
  return {
    hp: life[i],
    mp: mind[i],
    dead: false,
    bag: [starter[i]],
    wear: [starter[i]],
    loot: [],
    cast: [],
    mark: false,
    unlocked: false,
    spent: false,
  };
}
function extras(o) {
  const int = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
  return (
    int(o.school, 4) &&
    Array.isArray(o.h) &&
    o.h.every(
      (h, i) =>
        h &&
        int(h.hp, life[i] + 1) &&
        int(h.mp, mind[i] + 1) &&
        ["dead", "mark", "unlocked", "spent"].every(
          (k) => typeof h[k] === "boolean",
        ) &&
        ["bag", "wear", "cast", "loot"].every((k) => Array.isArray(h[k])) &&
        h.bag.every((x) => int(x, items.length)) &&
        h.wear.every((x) => h.bag.includes(x)) &&
        h.cast.every((x) => int(x, 12)) &&
        h.loot.every((x) => typeof x === "string"),
    )
  );
}
