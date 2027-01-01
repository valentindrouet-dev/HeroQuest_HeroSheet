// Progression maison : 3 voies par classe, 3 rangs par voie.
// Un talent est repéré par son numéro : voie × 3 + rang (0 à 8). Cet ordre est
// enregistré dans les sauvegardes, il ne doit pas changer.
export const TALENTS = {
  barbare: {
    resume: "Un guerrier de première ligne qui peut aussi ouvrir la voie aux autres.",
    conseil: { talents: [0,4,5], texte: "Tu fiabilises la première attaque puis tu tiens une porte pendant que les autres héros frappent." },
    voies: [
      {
        nom: "Ravageur",
        but: "Attaquer au contact",
        talents: [
          ["Frappe brutale", "Après ton attaque au contact, relance jusqu’à 2 dés qui ne montrent pas de crâne."],
          ["Goût du risque", "Avant une attaque au contact, ajoute 2 dés. Lance 1 dé de moins à ta prochaine défense de la quête, avec un minimum de 1."],
          ["Coup de grâce", "Après ton jet au contact contre un monstre déjà blessé, change jusqu’à 2 échecs en crânes."],
        ],
      },
      {
        nom: "Sentinelle",
        but: "Tenir une porte",
        talents: [
          ["Garde haute", "Après ton jet de défense, relance jusqu’à 2 dés qui ne montrent pas de bouclier blanc."],
          ["Tenir le seuil", "Si tu es sur une case qui touche une porte ouverte, ajoute 2 dés avant de te défendre."],
          ["Inébranlable", "Après ta défense, si tu devais perdre au moins 2 PV, réduis cette perte à 1 PV."],
        ],
      },
      {
        nom: "Meneur",
        but: "Aider ses compagnons",
        talents: [
          ["Ralliement", "Après le jet de déplacement d’un autre héros, ajoute 3 à son résultat."],
          ["Ouverture", "Quand un allié attaque un monstre qui t’est adjacent, il peut relancer jusqu’à 3 dés d’attaque ratés."],
          ["Cri de guerre", "Au début de ton tour, désigne deux autres héros. Chacun ajoute 1 dé à sa prochaine attaque avec une arme pendant cette quête."],
        ],
      },
    ],
    mission: {
      nom: "Dernière ligne",
      but: "Subis deux attaques au cours d’un même tour de Zargon et reste debout.",
      relique: "Torque de fer",
      effet: "Après une défense ratée, relance un seul dé de défense.",
    },
  },
  nain: {
    resume: "Un spécialiste des pièges qui peut protéger le groupe ou améliorer ses armes.",
    conseil: { talents: [3,4,5], texte: "Équipe le Nain d’un bouclier avant le rang III. Reste au contact du Barbare pour protéger le duo." },
    voies: [
      {
        nom: "Sapeur",
        but: "Déjouer les pièges",
        talents: [
          ["Pas prudent", "Lorsqu’un piège te blesse, réduis la perte de 1 PV. Applique normalement les autres effets."],
          ["Avertissement", "Quand un piège blesse un autre héros dans ta pièce ou ton couloir, préviens 1 PV de dégâts. Les autres effets restent en jeu."],
          ["Réflexe de survie", "Quand un piège ou une carte Danger te fait perdre des PV, annule jusqu’à 2 PV de dégâts. Le piège et ses autres effets restent en jeu."],
        ],
      },
      {
        nom: "Bastion",
        but: "Protéger à proximité",
        talents: [
          ["Épaule contre épaule", "Avant ta défense, si un héros est adjacent, ajoute 2 dés à ton jet."],
          ["Couvrir un allié", "Après la défense d’un héros adjacent, transforme un de ses dés ratés en bouclier blanc."],
          ["Mur de fer", "Après ton jet de défense, si tu portes un bouclier, change jusqu’à 2 dés ratés en boucliers blancs."],
        ],
      },
      {
        nom: "Forgeron",
        but: "Préparer le matériel",
        talents: [
          ["Pierre à aiguiser", "Avant une attaque avec une arme, ajoute 1 dé à ton jet ou à celui d’un héros adjacent."],
          ["Rivet de secours", "Après un jet de défense de ton choix, le porteur d’un casque peut relancer jusqu’à 3 dés de défense ratés."],
          ["Acier trempé", "Au début de la quête, désigne une arme de mêlée du groupe. Après une attaque avec cette arme, son porteur peut changer un dé raté en crâne."],
        ],
      },
    ],
    mission: {
      nom: "Du travail bien fait",
      but: "Trouve un piège puis désamorce-le sans subir de blessure.",
      relique: "Compas des mines",
      effet: "Relance un jet de désamorçage raté.",
    },
  },
  elfe: {
    resume: "Une combattante mobile qui peut se spécialiser dans la protection ou le tir.",
    conseil: { talents: [0,7,8], texte: "Attribue la Terre à l’Elfe. Elle peut se battre dès le départ et soutenir le groupe sans attendre une arbalète." },
    voies: [
      {
        nom: "Duelliste",
        but: "Combattre à l’épée",
        talents: [
          ["Feinte", "Après une attaque au contact, si tu n’as obtenu aucun crâne, relance tous les dés de cette attaque."],
          ["Parade", "Face à un monstre adjacent, après ta défense, change un dé raté en bouclier blanc si tu tiens une épée."],
          ["Lame solitaire", "Avant une attaque au contact, si aucun autre héros n’est adjacent à ta cible, ajoute 2 dés."],
        ],
      },
      {
        nom: "Éclaireuse",
        but: "Se placer et tirer",
        talents: [
          ["Pas léger", "Après ton jet de déplacement, remplace le plus faible des deux dés rouges par un 6."],
          ["Tir ajusté", "Après une attaque à distance avec une arme de jet ou une arbalète, relance jusqu’à 2 dés ratés."],
          ["À l’affût", "Avant une attaque à distance avec une arme, ajoute 2 dés si tu renonces à tout déplacement pendant ce tour."],
        ],
      },
      {
        nom: "Gardienne",
        but: "Soigner et soutenir",
        talents: [
          ["Baume elfique", "À la fin de ton tour, si tu ne vois aucun monstre, rends 1 PV à un autre héros adjacent."],
          ["Herbes médicinales", "Après un sort ou une potion qui restaure des PV à un héros, ce héros récupère 1 PV de plus."],
          ["Lien vital", "À la fin de ton tour, dépense 1 de tes PV pour en rendre 3 à un autre héros adjacent. Tu dois conserver au moins 1 PV."],
        ],
      },
    ],
    mission: {
      nom: "Entre deux mondes",
      but: "Lance un sort sur un allié et blesse un monstre avec une arme dans la même quête.",
      relique: "Broche des cimes",
      effet: "Après avoir lancé un sort, avance de deux cases libres visibles au maximum. Aucun passage de porte ni saut. Les pièges restent actifs.",
    },
  },
  enchanteur: {
    resume: "Un lanceur de sorts qui agit sur les jets des héros, les soins ou les dégâts reçus.",
    conseil: { talents: [3,7,8], texte: "Laisse le Barbare ouvrir les portes. Garde une ligne de vue sur lui et reste au-dessus de 1 PV pour le sauver." },
    voies: [
      {
        nom: "Pyromancien",
        but: "Exploiter les sorts de feu",
        talents: [
          ["Braise", "Après avoir lancé un sort de feu, conserve une braise. Dépense-la avant une attaque avec une arme d’un héros pour ajouter 1 dé."],
          ["Ardeur", "Après avoir lancé un sort de feu, tu peux rendre 1 PV à un autre héros que tu vois."],
          ["Incandescence", "Juste après avoir lancé un sort de feu, désigne un héros visible. Lors de sa prochaine attaque avec une arme, il peut relancer tous ses dés ratés."],
        ],
      },
      {
        nom: "Devin",
        but: "Corriger les mauvais jets",
        talents: [
          ["Présage", "Après un jet d’attaque ou de défense d’un héros que tu vois, fais-lui relancer 1 dé de ce jet."],
          ["Chemin tracé", "Après le jet de déplacement d’un héros, remplace l’un de ses dés rouges par un 6."],
          ["Destin écrit", "Avant le premier tour de la quête, choisis un crâne ou un bouclier blanc. Après un jet d’un héros, remplace un dé par la face choisie."],
        ],
      },
      {
        nom: "Protecteur",
        but: "Prévenir les blessures",
        talents: [
          ["Voile", "Avant la défense d’un autre héros que tu vois, ajoute 2 dés à son jet."],
          ["Égide", "Quand une attaque te fait perdre des PV, réduis de 1 la perte après ta défense."],
          ["Dernier rempart", "Quand une attaque doit faire tomber un autre héros visible à 0 PV, réduis les dégâts juste assez pour lui laisser 1 PV. Tu perds 1 PV et dois rester en vie."],
        ],
      },
    ],
    mission: {
      nom: "Maître des éléments",
      but: "Lance des sorts de trois écoles différentes pendant une quête.",
      relique: "Sceau de cendre",
      effet: "Après avoir lancé un sort, récupère 1 point d’esprit sans dépasser ton maximum.",
    },
  },
};
