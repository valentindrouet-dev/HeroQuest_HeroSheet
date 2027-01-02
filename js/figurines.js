// Figurines en plastique de chaque boîte, d'après la page « Contenu » des livrets de Hasbro.
// [clé, nom, quantité]. La clé sert à retrouver ce qui est peint : ne pas la renommer.
// Le décor est compté à part ; les éléments en carton et les supports de miroir ne sont pas comptés.
export const FIGURINES = {
  base: {
    figurines: [
      ["barbare", "Barbare", 1], ["nain", "Nain", 1], ["elfe", "Elfe", 1], ["enchanteur", "Enchanteur", 1],
      ["orc", "Orc", 8], ["gobelin", "Gobelin", 6], ["squelette", "Squelette", 4], ["zombie", "Zombie", 2], ["momie", "Momie", 2],
      ["abomination", "Abomination", 3], ["guerrier-terreur", "Guerrier de la Terreur", 4], ["gargouille", "Gargouille", 1], ["sorcier-terreur", "Sorcier de la Terreur", 1],
    ],
    decor: [
      ["table", "Table", 2], ["coffre", "Coffre", 3], ["bibliotheque", "Bibliothèque", 2], ["trone", "Trône", 1], ["tombe", "Tombe", 1], ["placard", "Placard", 1], ["cheminee", "Cheminée", 1],
      ["etabli", "Établi d’alchimiste", 1], ["bureau", "Bureau d’ensorceleur", 1], ["ratelier", "Râtelier d’armes", 1], ["torture", "Table de torture", 1],
    ],
  },
  delthrak: {
    figurines: [
      ["berserker", "Berserker", 2], ["explorateur", "Explorateur", 2], ["allie-velociraptor", "Allié vélociraptor", 1], ["allie-crocs", "Allié crocs de sabre", 1],
      ["singe", "Singe géant", 1], ["serpent", "Serpent géant", 1], ["araignee", "Araignée infectée", 1], ["horreur", "Horreur corrompue", 3], ["tisseur", "Tisseur de corruption", 4],
      ["velociraptor", "Vélociraptor", 2], ["occultiste", "Occultiste gobelin", 1], ["archer-gobelin", "Archer gobelin", 2], ["archer-squelette", "Archer squelette", 2],
    ],
    decor: [["cristaux", "Amas de cristaux", 1], ["cercle", "Cercle de pierres", 2], ["feu", "Feu", 1], ["statue", "Statue", 1], ["reserve", "Réserve", 1]],
  },
  ogres: {
    figurines: [
      ["druide", "Druide", 2], ["loup", "Loup", 1], ["seigneur", "Seigneur ogre", 1], ["commandant", "Commandant ogre", 1], ["champion", "Champion ogre", 1], ["guerrier", "Guerrier ogre", 4],
      ["archer-orc", "Archer orc", 4], ["archer-gobelin", "Archer gobelin", 4], ["archer-squelette", "Archer squelette", 3],
    ],
    decor: [["porte-pierre", "Porte de pierre", 4], ["double-porte", "Double porte", 2], ["trone", "Trône", 1]],
  },
  glaces: {
    figurines: [
      ["barbare", "Barbare", 1], ["horreur", "Horreur des Glaces", 1], ["ours", "Ours de guerre polaire", 2], ["yeti", "Yéti", 2], ["gremlin", "Gremlin des glaces", 3],
      ["hallebardier", "Hallebardier", 3], ["arbaletrier", "Arbalétrier", 3], ["eclaireur", "Éclaireur", 3], ["epeiste", "Épéiste", 3],
    ],
    decor: [["porte-fer", "Porte en fer", 1], ["porte-bois", "Porte en bois", 1]],
  },
  miroir: {
    figurines: [["heros", "Héros elfe", 1], ["archimage", "Archimage elfe", 1], ["guerrier", "Guerrier elfe", 4], ["archer", "Archer elfe", 4], ["loup", "Loup géant", 3], ["ogre", "Ogre", 4]],
    decor: [
      ["herse", "Herse", 4], ["porte-fer", "Porte en fer", 1], ["porte-bois", "Porte en bois", 1], ["coffre", "Coffre", 3], ["bibliotheque", "Bibliothèque", 2], ["trone", "Trône", 1],
      ["ratelier", "Râtelier d’armes", 1], ["cheminee", "Cheminée", 1], ["etabli", "Établi d’alchimiste", 1], ["tombe", "Tombe", 1],
    ],
  },
  lune: {
    figurines: [
      ["chevalier", "Chevalier", 1], ["mercenaire", "Mercenaire elfe", 4], ["spectre", "Spectre", 3], ["esprit", "Esprit de la Terreur", 1], ["cultiste", "Cultiste de la Terreur", 4],
      ["garde", "Garde Magus", 2], ["assassin", "Assassin", 2], ["guerrier", "Guerrier elfe", 2], ["archer", "Archer elfe", 2],
    ],
    decor: [
      ["statue", "Statue", 2], ["porte-bois", "Porte de sortie en bois", 1], ["porte-fer", "Porte d’entrée en fer", 1], ["torture", "Table de torture", 1],
      ["bureau", "Bureau d’ensorceleur", 1], ["placard", "Placard", 1], ["table", "Table", 1],
    ],
  },
  morcar: {
    figurines: [
      ["enchanteresse", "Héros enchanteur", 1], ["tempetes", "Maître des tempêtes", 1], ["guerre", "Mage de guerre", 1], ["necromancien", "Nécromancien", 1], ["haut-mage", "Haut mage", 1],
      ["artificier", "Artificier", 1], ["ragnar", "Sire Ragnar", 1], ["eclaireur", "Éclaireur", 3], ["hallebardier", "Hallebardier", 3], ["arbaletrier", "Arbalétrier", 3], ["epeiste", "Épéiste", 3],
      ["minotaure", "Minotaure", 1], ["golem", "Golem", 2], ["metamorphe", "Métamorphe de la Terreur", 2],
    ],
    decor: [["barriere", "Barrière magique", 3]],
  },
  crypte: { figurines: [["dragon", "Dragon noir", 1]], decor: [] },
  lueurs: { figurines: [["barbare", "Barbare", 1], ["nain", "Nain", 1], ["elfe", "Elfe", 1], ["enchanteur", "Enchanteur", 1], ["dragon", "Dragon", 1]], decor: [] },
};
