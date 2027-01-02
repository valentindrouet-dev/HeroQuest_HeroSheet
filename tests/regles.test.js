import test from "node:test";
import assert from "node:assert/strict";
import * as m from "../js/etat.js";
import { QUETES, SORTS, OBJETS, CLASSES, PERSOS, BOITES, MAGIES } from "../js/donnees.js";
import { TALENTS } from "../js/talents.js";

const depart = () => {
  const e = m.nouvelEtat();
  const [barbare, nain, elfe, enchanteur] = m.groupe(e);
  return { e, barbare, nain, elfe, enchanteur };
};
const jouer = (e, ref, { victoire = true, morts = [], or = 0, titre = "" } = {}) => {
  m.commencer(e, ref, titre, [...e.groupe]);
  return m.terminer(e, victoire, e.quete.equipe.map((id) => ({ id, vivant: !morts.includes(id), or })));
};
const mettre = (e, h, ref) => {
  const o = m.ajouterObjet(e, h, { ref });
  return m.equiper(h, o.id) && o;
};

test("valeurs de départ des quatre héros", () => {
  const { e } = depart();
  assert.deepEqual(
    m.groupe(e).map((h) => [h.pv, h.esprit, m.combat(h).atq, m.combat(h).def, m.combat(h).dep]),
    [[8, 2, 3, 2, 2], [7, 3, 2, 2, 2], [6, 4, 2, 2, 2], [4, 6, 1, 2, 2]],
  );
});

test("casque, bouclier et armure s'additionnent, la plate ralentit", () => {
  const { e, barbare } = depart();
  for (const r of ["casque", "bouclier", "armure-de-plates"]) mettre(e, barbare, r);
  assert.equal(m.combat(barbare).def, 6);
  assert.equal(m.combat(barbare).dep, 1);
  mettre(e, barbare, "armure-de-borin");
  assert.equal(m.combat(barbare).def, 6);
  assert.equal(m.combat(barbare).dep, 2);
});

test("une arme à deux mains et un bouclier s'excluent dans les deux sens", () => {
  const { e, barbare } = depart();
  const bouclier = mettre(e, barbare, "bouclier");
  const hache = mettre(e, barbare, "hache-de-combat");
  assert.equal(bouclier.equipe, false);
  assert.equal(m.combat(barbare).atq, 4);
  m.equiper(barbare, bouclier.id);
  assert.equal(hache.equipe, false);
});

test("l'Enchanteur porte la trousse mais pas le casque", () => {
  const { e, enchanteur } = depart();
  enchanteur.or = 1000;
  assert.ok(m.acheter(e, enchanteur, "trousse"));
  assert.equal(m.autorise(enchanteur, OBJETS.trousse), true);
  assert.equal(mettre(e, enchanteur, "casque"), false);
});

test("les artefacts comptent dans les dés et les PV", () => {
  const { e, barbare } = depart();
  mettre(e, barbare, "ceinturon-de-force");
  assert.equal(m.combat(barbare).atq, 4);
  const casque = mettre(e, barbare, "casque");
  const diademe = mettre(e, barbare, "diademe-de-forgebraise");
  assert.equal(casque.equipe, false);
  assert.equal(m.pvMax(barbare), 9);
  m.changerPv(barbare, 1);
  assert.equal(barbare.pv, 9);
  m.equiper(barbare, diademe.id);
  assert.equal(barbare.pv, 8);
  mettre(e, barbare, "arbalete");
  assert.equal(m.combat(barbare).atq, 3, "le ceinturon n'aide pas à distance");
});

test("échange : porté à l'arrivée si la place est libre et la classe autorisée", () => {
  const { e, barbare, nain, enchanteur } = depart();
  const porte = (h) => h.sac.filter((o) => o.equipe).map((o) => o.ref);
  const [epee] = barbare.sac;
  m.echanger(barbare, nain, epee.id);
  assert.deepEqual([porte(barbare), porte(nain)], [[], ["epee-courte"]], "le Nain garde son arme en main");
  m.echanger(nain, barbare, epee.id);
  assert.deepEqual(porte(barbare), ["epee-large"], "un aller-retour ne change rien");
  const hache = mettre(e, barbare, "hache-de-combat");
  const bouclier = m.ajouterObjet(e, nain, { ref: "bouclier" });
  m.echanger(nain, barbare, bouclier.id);
  assert.ok(hache.equipe && !porte(barbare).includes("bouclier"), "deux mains déjà prises");
  m.echanger(barbare, enchanteur, bouclier.id);
  assert.ok(!porte(enchanteur).includes("bouclier"), "interdit à l'Enchanteur");
  const potion = m.ajouterObjet(e, nain, { ref: "guerison" });
  m.echanger(nain, enchanteur, potion.id);
  assert.equal(enchanteur.sac.find((o) => o.id === potion.id).equipe, false);
});

test("revente : moitié du prix arrondie en dessous, rien pour les artefacts", () => {
  const prix = (ref) => m.prixRevente(OBJETS[ref]);
  assert.deepEqual(["epee-longue", "dague", "casque", "eau-benite", "potion-de-rapidite"].map(prix), [175, 12, 62, 200, 100]);
  assert.deepEqual(["guerison", "armure-de-borin", "elixir-de-vie"].map(prix), [0, 0, 0]);
  assert.equal(prix("relique-naine"), 50, "un trésor garde sa valeur");
  assert.equal(m.prixRevente({ nom: "Objet créé à la main" }), 0);
  const { barbare } = depart();
  const or = barbare.or;
  m.vendre(barbare, barbare.sac[0].id);
  assert.deepEqual([barbare.or - or, barbare.sac.length, m.combat(barbare).atq], [125, 0, 1]);
});

test("les seize cartes Équipement de la boîte de base : nom, prix, dés, interdits", () => {
  // nom, prix, dés d'attaque, dés de défense, interdit à l'Enchanteur, exclut le bouclier
  const cartes = {
    "hache-de-combat": ["Hache de combat", 450, 4, 0, true, true],
    "epee-large": ["Épée barbare", 250, 3, 0, true, false],
    "cotte-de-mailles": ["Cotte de mailles", 500, 0, 1, true, false],
    arbalete: ["Arbalète", 350, 3, 0, true, false],
    dague: ["Poignard", 25, 1, 0, false, false],
    hachette: ["Hachette", 200, 2, 0, true, false],
    casque: ["Casque", 125, 0, 1, true, false],
    "eau-benite": ["Eau bénite", 400, 0, 0, false, false],
    "epee-longue": ["Épée longue", 350, 3, 0, true, false],
    "armure-de-plates": ["Armure de plates", 850, 0, 2, true, false],
    "potion-de-rapidite": ["Potion de rapidité", 200, 0, 0, false, false],
    bouclier: ["Bouclier", 150, 0, 1, true, false],
    "epee-courte": ["Épée courte", 150, 2, 0, true, false],
    baton: ["Bâton", 100, 1, 0, false, true],
    trousse: ["Trousse à outils", 250, 0, 0, false, false],
    bracelets: ["Bracelets", 550, 0, 1, false, false],
  };
  assert.equal(Object.keys(cartes).length, 16);
  for (const [ref, [nom, prix, atq, def, interdit, sansBouclier]] of Object.entries(cartes)) {
    const x = OBJETS[ref];
    assert.deepEqual([x.nom, x.prix, x.atq || 0, x.def || 0], [nom, prix, atq, def], ref);
    const { e, nain, enchanteur } = depart();
    assert.equal(m.autorise(enchanteur, x), !interdit, ref);
    const bouclier = mettre(e, nain, "bouclier");
    if (m.equipable(x) && ref !== "bouclier") {
      mettre(e, nain, ref);
      assert.equal(bouclier.equipe, !sansBouclier, ref);
    }
  }
  const { e, enchanteur } = depart();
  mettre(e, enchanteur, "bracelets");
  assert.equal(m.combat(enchanteur).def, 3, "l'Enchanteur peut porter les bracelets");
});

test("les quatorze artefacts de la boîte de base, avec les valeurs de leurs cartes", () => {
  const base = Object.values(OBJETS).filter((x) => x.boite === "base");
  assert.equal(base.length, 14);
  assert.ok(Object.values(OBJETS).every((x) => x.type !== "artefact" || x.boite), "chaque artefact a sa boîte");
  const { e, barbare, enchanteur } = depart();
  for (const [ref, atq] of [["epee-longue-de-la-fortune", 3], ["epee-mystique", 3], ["pourfendeuse-d-orcs", 2]]) {
    assert.equal(mettre(e, enchanteur, ref), false, ref);
    mettre(e, barbare, ref);
    assert.equal(m.combat(barbare).atq, atq, ref);
  }
  for (const ref of ["baton-de-l-enchanteur", "cape-de-l-enchanteur"]) {
    assert.equal(mettre(e, barbare, ref), false, ref);
    assert.ok(mettre(e, enchanteur, ref), ref);
  }
  assert.deepEqual([m.combat(enchanteur).atq, m.combat(enchanteur).def], [2, 3]);
  mettre(e, enchanteur, "poignard-spectral");
  assert.equal(m.combat(enchanteur).atq, 1);
});

test("anneau de robustesse et talisman : le maximum monte, sans soigner un blessé", () => {
  const { e, barbare, enchanteur } = depart();
  const anneau = mettre(e, barbare, "anneau-de-robustesse");
  assert.deepEqual([barbare.pv, m.pvMax(barbare)], [9, 9], "indemne, il le reste");
  m.equiper(barbare, anneau.id);
  assert.deepEqual([barbare.pv, m.pvMax(barbare)], [8, 8]);
  m.changerPv(barbare, -3);
  m.equiper(barbare, anneau.id);
  assert.deepEqual([barbare.pv, m.pvMax(barbare)], [5, 9]);
  const talisman = mettre(e, enchanteur, "talisman-de-la-connaissance");
  assert.deepEqual([enchanteur.esprit, m.espritMax(enchanteur)], [7, 7]);
  const relu = m.charger(JSON.parse(JSON.stringify(e)));
  assert.equal(m.trouver(relu, enchanteur.id).esprit, 7, "gardé par la sauvegarde");
  m.donner(enchanteur, barbare, talisman.id);
  assert.equal(enchanteur.esprit, 6);
});

test("élixir de vie et anneau d'incantation", () => {
  const { e, barbare, nain, enchanteur } = depart();
  m.commencer(e, "base-1", "", [...e.groupe]);
  const elixir = m.ajouterObjet(e, barbare, { ref: "elixir-de-vie" });
  assert.equal(m.ressusciter(barbare, elixir.id, nain), false, "personne n'est mort");
  m.changerEsprit(nain, -2);
  m.mourir(e, nain);
  assert.ok(m.ressusciter(barbare, elixir.id, nain));
  assert.deepEqual([nain.etat, nain.pv, nain.esprit, barbare.sac.includes(elixir)], ["ok", 7, 3, false]);

  const anneau = m.ajouterObjet(e, enchanteur, { ref: "anneau-d-incantation" });
  enchanteur.lances = ["genie", "tempete"];
  m.recharger(enchanteur, anneau.id, "genie");
  assert.deepEqual([enchanteur.lances, anneau.utilise], [["tempete"], true]);
  m.reposer(enchanteur);
  assert.equal(anneau.utilise, undefined, "de nouveau prêt après la quête");
});

test("deux exemplaires, échange entre héros, vente", () => {
  const { e, barbare, nain } = depart();
  barbare.or = 100;
  const a = m.acheter(e, barbare, "dague");
  m.acheter(e, barbare, "dague");
  assert.equal(barbare.or, 50);
  m.donner(barbare, nain, a.id);
  assert.equal(barbare.sac.filter((o) => o.ref === "dague").length, 1);
  assert.equal(nain.sac.filter((o) => o.ref === "dague").length, 1);
  assert.equal(m.donnerOr(barbare, nain, 500), 50);
  const relique = m.ajouterObjet(e, nain, { ref: "relique-naine" });
  m.vendre(nain, relique.id);
  assert.equal(nain.or, 100);
});

test("pas d'achat en quête ni à crédit", () => {
  const { e, barbare } = depart();
  assert.equal(m.acheter(e, barbare, "dague"), null);
  barbare.or = 100;
  m.commencer(e, "base-1", "", [...e.groupe]);
  assert.equal(m.acheter(e, barbare, "dague"), null);
});

test("0 PV : hors-combat, crâne puis mort en mode Héroïque", () => {
  const { nain } = depart();
  assert.equal(m.changerPv(nain, -6), false);
  assert.equal(m.changerPv(nain, -3), true);
  assert.equal(nain.pv, 0);
  m.mettreHorsCombat(nain);
  assert.equal(m.tourHorsCombat(nain), false);
  assert.equal(m.tourHorsCombat(nain), true);
  m.changerPv(nain, 2);
  assert.deepEqual([nain.etat, nain.crane, nain.pv], ["ok", false, 2]);
});

test("la mort transmet le sac et l'or à l'héritier, ou les perd", () => {
  const { e, barbare, nain, elfe } = depart();
  nain.or = 80;
  m.mourir(e, nain, barbare);
  assert.equal(barbare.or, 80);
  assert.equal(barbare.sac.length, 2);
  assert.equal(barbare.sac[1].equipe, false);
  assert.equal(nain.sac.length, 0);
  m.mourir(e, elfe, null, true);
  assert.equal(elfe.sac.length, 0);
  assert.equal(m.changerPv(elfe, 3), false);
  assert.equal(elfe.pv, 0);
});

test("potions : guérison, venin, sagesse une fois par quête", () => {
  const { e, enchanteur: h } = depart();
  const potion = (ref) => m.ajouterObjet(e, h, { ref }).id;
  h.pv = 1;
  m.boire(h, potion("guerison"), { soin: 2 });
  assert.equal(h.pv, 3);
  h.venin = true;
  m.boire(h, potion("sang-de-serpent"));
  assert.equal(h.venin, false);
  h.lances = ["genie", "sommeil"];
  assert.equal(m.boire(h, potion("sagesse-ancestrale"), { recupere: { sort: "genie" } }), true);
  assert.deepEqual(h.lances, ["sommeil"]);
  const deuxieme = potion("sagesse-ancestrale");
  assert.equal(m.boire(h, deuxieme, { recupere: { sort: "sommeil" } }), false);
  assert.ok(h.sac.some((o) => o.id === deuxieme));
});

test("1 XP par quête et par héros, même rejouée ou mal orthographiée", () => {
  const { e, barbare } = depart();
  jouer(e, "base-1");
  jouer(e, "base-1");
  assert.equal(barbare.xp, 1);
  for (const t of ["Quête 1", "quete 1", "Base · Quête 1", "L'épreuve", "L’Épreuve !"])
    assert.equal(m.refDeTitre(t), "base-1", t);
  const libre = m.refDeTitre("Le Donjon d’Été");
  assert.equal(m.refDeTitre("le donjon d'ete"), libre);
  jouer(e, libre, { titre: "Le Donjon d’Été" });
  jouer(e, libre, { titre: "le donjon d'ete" });
  assert.equal(barbare.xp, 2);
});

test("échec sans XP, mort sans gain, repos des survivants", () => {
  const { e, barbare, nain } = depart();
  barbare.pv = 1;
  barbare.venin = true;
  const l = jouer(e, "base-1", { morts: [nain.id], or: 30 });
  assert.deepEqual([barbare.pv, barbare.venin, barbare.or, barbare.xp], [8, false, 30, 1]);
  assert.deepEqual([nain.etat, nain.or, nain.xp], ["mort", 0, 0]);
  assert.equal(l.lignes[1].vivant, false);
  jouer(e, "base-2", { victoire: false, morts: [nain.id] });
  assert.equal(barbare.xp, 1);
});

test("Delthrak : les quêtes enchaînées n'offrent ni repos ni boutique", () => {
  const { e, barbare, enchanteur } = depart();
  barbare.pv = 3;
  barbare.or = 500;
  enchanteur.lances = ["genie"];
  jouer(e, "delthrak-11");
  assert.equal(e.enchaine, "delthrak-12");
  assert.equal(m.prochaineQuete(e), "delthrak-12");
  assert.equal(barbare.pv, 3);
  assert.deepEqual(enchanteur.lances, ["genie"]);
  assert.equal(m.acheter(e, barbare, "dague"), null);
  assert.notEqual(m.obstacle(e, barbare, 0), "");
  jouer(e, "delthrak-12");
  assert.equal(e.enchaine, null);
  assert.equal(barbare.pv, 8);
});

test("talents : ordre des rangs, coût, un achat entre deux quêtes", () => {
  const { e, barbare: h } = depart();
  h.xp = 20;
  h.or = 50;
  assert.match(m.obstacle(e, h, 1), /rang I/);
  assert.ok(m.apprendre(e, h, 0));
  assert.equal(h.xp, 19);
  assert.equal(m.apprendre(e, h, 4), false);
  h.entraine = false;
  assert.ok(m.apprendre(e, h, 4));
  h.entraine = false;
  assert.ok(m.obstacle(e, h, 8), "maîtrise d'une voie jamais étudiée");
  assert.ok(m.apprendre(e, h, 5));
  assert.deepEqual([h.xp, h.or], [11, 50]);
  h.entraine = false;
  assert.ok(m.apprendre(e, h, 1));
  assert.deepEqual([h.xp, h.or], [8, 0]);
  assert.deepEqual(h.prepares, [0, 4, 5], "la maîtrise garde son prérequis");
  assert.equal(m.preparer(e, h, 1), false);
  assert.ok(m.preparer(e, h, 5));
  assert.ok(m.preparer(e, h, 1));
  assert.deepEqual(h.prepares, [0, 1, null]);
});

test("écoles de magie partagées entre l'Elfe et l'Enchanteur", () => {
  const { e, elfe, enchanteur, nain } = depart();
  e.ecoleElfe = "eau";
  assert.deepEqual([m.sortsDe(e, elfe).length, m.sortsDe(e, enchanteur).length, m.sortsDe(e, nain).length], [3, 9, 0]);
  assert.ok(m.sortsDe(e, elfe).includes("eau-de-guerison"));
});

test("l'effectif suit les boîtes possédées et garde la progression de chacun", () => {
  const { e, barbare } = depart();
  const noms = (boites) => m.effectif(e, boites).map((x) => x.perso);
  assert.deepEqual(noms([]), ["barbare", "nain", "elfe", "enchanteur"]);
  assert.deepEqual(noms(["lune", "glaces"]), ["barbare", "nain", "elfe", "enchanteur", "barbare-glaces", "chevalier"]);
  assert.equal(noms(Object.keys(BOITES)).length, 11);
  assert.equal(e.heros.length, 4); // regarder l'effectif ne crée personne

  barbare.or = 120;
  m.recruter(e, ["elfe", "barbare-glaces", "druide", "nain"]);
  assert.deepEqual(m.groupe(e).map((h) => h.perso), ["barbare-glaces", "nain", "elfe", "druide"]);
  assert.deepEqual([m.groupe(e)[0].classe, m.groupe(e)[0].or, m.pvMax(m.groupe(e)[0])], ["barbare", 0, 8]);
  m.groupe(e)[0].or = 30;
  m.recruter(e, ["barbare", "nain", "elfe", "druide"]);
  assert.equal(m.groupe(e)[0], barbare);
  assert.equal(m.groupe(e)[0].or, 120);
  assert.equal(m.effectif(e, []).find((x) => x.perso === "barbare-glaces").h.or, 30); // sa boîte partie, sa fiche reste
  const relu = m.charger(JSON.parse(JSON.stringify(e)));
  assert.deepEqual(relu, e);
  assert.equal(m.remplacer(e, m.groupe(e)[3]).perso, "druide");
});

test("héros des extensions : valeurs, équipement de départ et interdits", () => {
  const etat = m.nouvelEtat();
  const vu = (p) => {
    const h = m.creerHeros(etat, p);
    const c = m.combat(h);
    return [h.pv, h.esprit, c.atq, c.def, c.dep];
  };
  assert.deepEqual(vu("chevalier"), [7, 2, 2, 3, 2]);
  assert.deepEqual(vu("druide"), [6, 4, 1, 2, 2]);
  assert.deepEqual(vu("berserker"), [7, 2, 3, 2, 2]);
  assert.deepEqual(vu("explorateur"), [5, 5, 2, 2, 2]);
  const avec = (p) => etat.heros.find((h) => h.perso === p);
  for (const p of ["druide", "explorateur"]) {
    assert.ok(!m.autorise(avec(p), OBJETS.casque) && !m.autorise(avec(p), OBJETS["cotte-de-mailles"]) && m.autorise(avec(p), OBJETS.bouclier), p);
  }
  assert.ok(!m.autorise(avec("berserker"), OBJETS.arbalete) && m.autorise(avec("berserker"), OBJETS["armure-de-plates"]));
  for (const [p, des] of [["chevalier", 2], ["berserker", 1]]) {
    m.equiper(avec(p), m.ajouterObjet(etat, avec(p), { ref: "armure-de-plates" }).id);
    assert.equal(m.combat(avec(p)).dep, des, p);
  }
  assert.deepEqual(m.sortsDe(etat, avec("druide")), ["force-vitale", "lutin", "metamorphose"]);
});

test("une fiche d'avant l'effectif garde son personnage et ses valeurs recopiées", () => {
  const { e } = depart();
  m.recruter(e, ["nain", "elfe", "enchanteur", "berserker"]);
  const brut = JSON.parse(JSON.stringify(e));
  for (const h of brut.heros) delete h.perso;
  Object.assign(brut.heros[4], { stats: { pv: 9, esprit: 1, atq: 3, def: 2, dep: 2 }, pv: 9, sac: [] });
  brut.heros[0].stats = { pv: 20 }; // les quatre héros de base suivent toujours la règle
  const relu = m.charger(brut);
  assert.deepEqual(relu.heros.map((h) => h.perso), ["barbare", "nain", "elfe", "enchanteur", "berserker"]);
  assert.deepEqual([m.pvMax(relu.heros[4]), relu.heros[4].pv, m.combat(relu.heros[4]).atq, m.pvMax(relu.heros[0])], [9, 9, 3, 8]);
  brut.heros[1].perso = "elfe-miroir"; // mauvaise classe
  brut.heros[2].perso = "elfe-miroir";
  brut.heros[3].perso = "constructor";
  assert.deepEqual(m.charger(brut).heros.map((h) => h.perso), ["barbare", "nain", "elfe-miroir", "enchanteur", "berserker"]);
});

test("un héros Delthrak se crée avec les valeurs de sa carte", () => {
  const { e, barbare } = depart();
  const h = m.creerHeros(e, "berserker", { pv: 7, esprit: 2, atq: 3, def: 2, dep: 2 });
  m.composer(e, [h.id, ...e.groupe.filter((id) => id !== barbare.id)]);
  assert.deepEqual([h.pv, m.combat(h).atq], [7, 3]);
  const relu = m.charger(JSON.parse(JSON.stringify(e)));
  assert.equal(m.pvMax(m.trouver(relu, h.id)), 7);
});

test("remplacer un mort garde son histoire", () => {
  const { e, nain } = depart();
  nain.nom = "Durgin";
  const neuf = m.remplacer(e, nain);
  assert.ok(e.groupe.includes(neuf.id) && !e.groupe.includes(nain.id));
  assert.equal(m.trouver(e, nain.id).nom, "Durgin");
  assert.equal(neuf.pv, 7);
});

test("une sauvegarde relue est identique", () => {
  const { e, barbare } = depart();
  mettre(e, barbare, "casque");
  m.ajouterObjet(e, barbare, { nom: "Épée runique", type: "arme", emplacement: "main", atq: 4, texte: "" });
  jouer(e, "base-1", { or: 10 });
  m.commencer(e, "libre:donjon", "Donjon", [...e.groupe]);
  assert.deepEqual(m.charger(JSON.parse(JSON.stringify(e))), e);
});

test("import V2 : sac, sorts, morts, quête en cours et doublons d'XP", () => {
  const fiche = (x) => ({
    hp: 4, mp: 2, dead: false, bag: [0, 7], wear: [0, 7], loot: ["Potion bleue", "Clé"], cast: [],
    mark: false, unlocked: true, spent: false, name: "", xp: 2, g: 40, v: 2, got: [0],
    eq: [0, null, null], used: [], won: ["l’épreuve", "quete 1"], bought: true, notes: "n", ...x,
  });
  const v2 = {
    version: 2, school: 3,
    h: [fiche({}), fiche({ dead: true, hp: 0 }), fiche({ cast: [9] }), fiche({ bag: [2], wear: [2] })],
    q: { t: "Le sauvetage de Sir Ragnar", team: [0, 2], note: "ok" },
    log: [{ t: "L’Épreuve", win: true, rows: [{ i: 0, name: "Barbare", xp: 1, g: 5, alive: true }] }],
  };
  const e = m.charger(v2);
  const [b, n, elfe] = m.groupe(e);
  assert.deepEqual([b.pv, b.or, m.combat(b).def, b.sac.length, b.relique], [4, 40, 3, 4, true]);
  assert.equal(b.sac[2].type, "potion");
  assert.deepEqual(b.gagnees, ["base-1"]);
  assert.equal(n.etat, "mort");
  assert.deepEqual([e.ecoleElfe, elfe.lances[0]], ["feu", "courage"]);
  assert.deepEqual([e.quete.ref, e.quete.equipe.length], ["base-2", 2]);
  assert.equal(m.reussie(e, "base-1"), true);
});

test("import V1 : PV et sac reviennent aux valeurs de départ", () => {
  const h = { name: "Rogar", xp: 1, g: 5, v: 1, got: [], eq: [null, null, null], used: [], won: ["l’épreuve"], bought: false, notes: "" };
  const e = m.charger({ version: 1, h: [h, h, h, h], q: null, log: [] });
  const [b] = m.groupe(e);
  assert.deepEqual([b.nom, b.pv, b.xp, b.sac[0].ref], ["Rogar", 8, 1, "epee-large"]);
});

test("une sauvegarde abîmée est refusée ou ramenée à des valeurs saines", () => {
  for (const x of [null, {}, { version: 9 }, { version: 3 }, { version: 2, h: [] }, { version: 3, heros: [{ classe: "dragon", id: "h1" }], groupe: ["h1"] }])
    assert.throws(() => m.charger(x));
  const { e } = depart();
  const brut = JSON.parse(JSON.stringify(e));
  Object.assign(brut.heros[0], { pv: 999, or: -5, talents: [0, 0, 42, "x"], sac: [{ id: "o1", ref: "excalibur" }, null] });
  brut.journal = [{ ref: "<b>", lignes: 3 }];
  const sain = m.charger(brut);
  const h = sain.heros[0];
  assert.deepEqual([h.pv, h.or, h.talents, h.sac], [8, 0, [0], []]);
  assert.deepEqual(sain.journal, []);
});

test("catalogue cohérent", () => {
  assert.equal(Object.keys(QUETES).length, 100);
  for (const q of Object.values(QUETES)) if (q.suite) assert.ok(QUETES[q.suite]);
  // Les douze sorts de la V2 restent en tête, dans leur ordre : ses sauvegardes les désignent par leur rang.
  assert.deepEqual(Object.values(SORTS).map((s) => s.ecole), ["terre", "eau", "air", "feu", "nature"].flatMap((e) => [e, e, e]));
  assert.ok(Object.values(SORTS).every((s) => MAGIES[s.ecole]));
  for (const [cle, p] of Object.entries(PERSOS)) assert.ok(CLASSES[p.classe] && p.nom && p.boites.length && p.boites.every((b) => BOITES[b]), cle);
  for (const [cle, x] of Object.entries(CLASSES)) assert.ok(PERSOS[cle].classe === cle && (TALENTS[cle] || x.capacites.length), cle);
  for (const c of Object.values(CLASSES)) for (const r of c.depart) assert.ok(OBJETS[r]);
  for (const t of Object.values(TALENTS)) {
    assert.deepEqual(t.voies.map((v) => v.talents.length), [3, 3, 3]);
    assert.ok(m.maitriseValide(t.conseil.talents));
  }
});

test("annuler une quête : rien au journal, et chaque héros redevient ce qu'il était", () => {
  const e = m.nouvelEtat();
  const [a, b] = m.groupe(e);
  a.or = 50;
  const avant = structuredClone({ heros: e.heros, groupe: e.groupe, boites: e.boites, journal: e.journal });
  m.commencer(e, "morcar-1", "", [...e.groupe]);
  assert.deepEqual(e.boites, ["base", "delthrak", "morcar"]);
  a.pv = 1;
  a.or = 300;
  a.sac = [];
  a.nom = "Conan";
  m.mourir(e, b);
  m.annulerQuete(e);
  assert.equal(e.quete, null);
  avant.heros[0].nom = "Conan"; // le nom choisi pendant la quête reste
  assert.deepEqual({ heros: e.heros, groupe: e.groupe, boites: e.boites, journal: e.journal }, avant);
});
test("annuler une quête après un rechargement, et dans une suite de quêtes", () => {
  const relire = (e) => m.charger(JSON.parse(JSON.stringify(e)));
  let e = m.nouvelEtat();
  m.commencer(e, "delthrak-11", "", [...e.groupe]);
  m.terminer(e, true, e.groupe.map((id) => ({ id, vivant: true, or: 0 })));
  m.groupe(e)[0].pv = 3;
  m.commencer(e, "delthrak-12", "", [...e.groupe]);
  m.groupe(e)[0].pv = 1;
  e = relire(e);
  m.annulerQuete(e);
  assert.equal(e.enchaine, "delthrak-12");
  assert.equal(m.groupe(e)[0].pv, 3);
  assert.equal(e.journal.length, 1);
});
test("annuler une quête commencée avant la 1.14, sans copie du départ", () => {
  const e = m.nouvelEtat();
  m.commencer(e, "base-1", "", [...e.groupe]);
  delete e.quete.avant;
  delete e.boites;
  const lu = m.charger(JSON.parse(JSON.stringify(e)));
  assert.deepEqual(lu.boites, ["base", "delthrak"]);
  m.groupe(lu)[0].pv = 2;
  m.annulerQuete(lu);
  assert.equal(lu.quete, null);
  assert.equal(m.groupe(lu)[0].pv, 8);
  assert.equal(lu.journal.length, 0);
});
test("une copie du départ illisible ne gêne pas la quête en cours", () => {
  const e = m.nouvelEtat();
  m.commencer(e, "base-1", "", [...e.groupe]);
  for (const avant of [null, 4, { heros: [{}] }, { heros: [], groupe: [] }]) {
    const lu = m.charger(JSON.parse(JSON.stringify({ ...e, quete: { ...e.quete, avant } })));
    assert.equal(lu.quete.ref, "base-1");
    assert.equal(lu.quete.avant, undefined);
  }
});
test("la quête suivante suit l'ordre des boîtes de la campagne", () => {
  const e = m.nouvelEtat();
  e.boites = ["glaces", "base"];
  assert.equal(m.prochaineQuete(e), "glaces-1");
  e.boites = [];
  assert.equal(m.prochaineQuete(e), "");
});
