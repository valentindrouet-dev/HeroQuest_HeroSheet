import { existsSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as m from "../js/etat.js";
import * as vues from "../js/vues.js";
import { CLASSES, OBJETS, QUETES, SORTS } from "../js/donnees.js";
import { TALENTS } from "../js/talents.js";
import { imageDe, imageTalent } from "../js/illustrations.js";

const ui = (etat, plus = {}) => ({ h: m.groupe(etat)[0], onglet: "fiche", voie: 0, boutique: "armurerie", photo: () => null, ...plus });
const table = (etat) => String(vues.table(etat, ui(etat)));
const compter = (texte, motif) => texte.split(motif).length - 1;

test("le Groupe montre les quatre héros, leurs PV et une seule action principale", () => {
  const t = table(m.nouvelEtat());
  assert.equal(compter(t, "<article"), 4);
  for (const pv of ["8 PV sur 8", "7 PV sur 7", "6 PV sur 6", "4 PV sur 4"]) assert.ok(t.includes(pv), pv);
  assert.equal(compter(t, "hq-action"), 1);
  assert.match(t, /Partir en quête/);
});

test("en quête : un mort n'a plus de boutons, un hors-combat garde les siens", () => {
  const etat = m.nouvelEtat();
  etat.mode = "heroique";
  m.commencer(etat, "base-1", "", etat.groupe);
  const [barbare, nain, elfe] = m.groupe(etat);
  m.changerPv(elfe, -6);
  m.mourir(etat, elfe);
  m.changerPv(nain, -7);
  m.mettreHorsCombat(nain);
  const t = table(etat);
  assert.match(t, /Morte/);
  assert.ok(!t.includes("Elfe, retirer 1 PV"));
  assert.match(t, /Début de son tour/);
  assert.match(t, /3 survivants/);
  assert.match(t, /Terminer la quête/);
  assert.ok(t.includes(`${m.nomDe(barbare)}, retirer 1 PV`));
});

test("PV et Esprit entamés passent en rouge, sur le Groupe et sur la fiche", () => {
  const etat = m.nouvelEtat();
  const [barbare] = m.groupe(etat);
  for (const vue of ["table", "heros"]) assert.ok(!String(vues[vue](etat, ui(etat))).includes("perdu"), vue);
  m.changerPv(barbare, -3);
  m.changerEsprit(barbare, -1);
  for (const vue of ["table", "heros"]) {
    const t = String(vues[vue](etat, ui(etat)));
    assert.ok(t.includes('perdu">5<') && t.includes('perdu">1<'), vue);
  }
});

test("ni annulation, ni message surgissant, ni texte sous l'heure", () => {
  const lire = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
  for (const f of ["js/app.js", "js/vues.js", "js/ui.js", "index.html"]) assert.doesNotMatch(lire(f), /"annuler"|Annuler(?! la quête)|bulle|id="tete"/, f);
});

test("talents : nom et rang sur une ligne, coche verte pour un talent préparé, rond vide sinon", () => {
  const etat = m.nouvelEtat();
  const [h] = m.groupe(etat);
  h.xp = 1;
  const vue = () => String(vues.heros(etat, ui(etat, { onglet: "talents" })));
  assert.ok(!vue().includes("coche"));
  m.apprendre(etat, h, 0);
  assert.match(vue(), /Frappe brutale<small> - Rang I<\/small>/);
  assert.match(vue(), /class="coche"[^>]*aria-pressed="true"/);
  m.preparer(etat, h, 0);
  assert.match(vue(), /class="coche"[^>]*aria-pressed="false"/);
  assert.doesNotMatch(vue(), /Parcours conseillé|Entraînement fait|Préparer</);
});

test("objets : les dés sont dessinés, pas écrits", () => {
  const lu = (ref) => String(vues.description(OBJETS[ref])).replace(/<img[^>]*des\/(\w+)\.webp" alt="([^"]*)" \/>/g, "[$1|$2]").replace(/<[^>]+>/g, "");
  assert.equal(lu("dague"), "1 [crane|dé d’attaque], peut être lancé");
  assert.equal(lu("epee-courte"), "2 [crane|dés d’attaque]");
  assert.equal(lu("casque"), "+1 [lion|dé de défense]");
  assert.equal(lu("armure-de-plates"), "+2 [lion|dés de défense], 1 [rouge|dé de déplacement] au plus");
  assert.equal(lu("bracelets"), "+1 [lion|dé de défense]");
  assert.equal(lu("epee-mystique"), "3 [crane|dés d’attaque]. Un dé de plus contre les squelettes, zombies et momies.");
  for (const [ref, x] of Object.entries(OBJETS)) {
    assert.ok(lu(ref), `${ref} : rien dans la liste`);
    if (x.precision) assert.ok(!lu(ref).includes(x.precision) && String(vues.carteObjet(x)).endsWith(x.precision), ref);
  }
  assert.match(String(vues.carteObjet(OBJETS["baton-de-l-enchanteur"])), /diagonale\. Enchanteur seulement\.$/);
  assert.equal(String(vues.description({ nom: "Caillou" })), "");
  assert.equal(String(vues.description({ texte: "<b>" })), "<b>"); // échappé par l'écran qui l'affiche
  const etat = m.nouvelEtat();
  assert.doesNotMatch(String(vues.lieu(etat, ui(etat))).replace(/<[^>]+>/g, ""), /\dés? (d’attaque|de défense|de déplacement)|en défense/);
});

test("Esprit, sorts et talents s'affichent sans leur maximum, les PV avec", () => {
  const etat = m.nouvelEtat();
  const h = m.groupe(etat)[3];
  h.xp = 1;
  m.apprendre(etat, h, 0);
  m.commencer(etat, "base-1", "", etat.groupe);
  h.lances = ["genie"];
  const lu = (vue) => String(vues[vue](etat, ui(etat, { h }))).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  assert.match(lu("table"), /4 \/4/);
  assert.match(lu("table"), /Enchanteur .*4 \/4 .* 6 8 1 /);
  assert.match(lu("heros"), /Esprit 6 Attaque/);
  assert.match(lu("heros"), /Sorts disponibles 8 Talents préparés 1 /);
  // Seuls les PV gardent leur maximum : quatre cartes, puis quatre médaillons et la jauge Corps.
  assert.equal(lu("table").split("/").length - 1, 4);
  assert.equal(lu("heros").split("/").length - 1, 5);
});

test("la Ville ne lance pas de quête et affiche ses prix avec la pièce d'or", () => {
  const etat = m.nouvelEtat();
  for (const boutique of ["armurerie", "alchimiste"]) {
    const t = String(vues.lieu(etat, ui(etat, { boutique })));
    assert.doesNotMatch(t, /Partir en quête|École de l’Elfe/);
    assert.match(t, /<span class="jet or">\d+ <img class="piece"[^>]*\/><\/span><\/button>/);
    assert.doesNotMatch(t.replace(/<[^>]+>/g, " "), /\d PO/);
    assert.match(t, /aria-label="Acheter [^"]+ pour \d+ PO"/);
  }
});

test("les écoles de magie se choisissent sur les fiches de l'Elfe et de l'Enchanteur, hors quête", () => {
  const etat = m.nouvelEtat();
  const sorts = (h) => String(vues.heros(etat, ui(etat, { h, onglet: "sorts" })));
  const allumees = (t) => [...t.matchAll(/data-action="ecole" data-args="([^"]+)"( disabled)? aria-pressed="true"/g)].length;
  const [, , elfe, enchanteur] = m.groupe(etat);
  assert.deepEqual([elfe, enchanteur].map((h) => [compter(sorts(h), 'data-action="ecole"'), allumees(sorts(h))]), [[4, 1], [4, 3]]);
  m.recruter(etat, ["elfe", "enchanteur", "druide"]);
  assert.ok(!sorts(m.groupe(etat)[2]).includes('data-action="ecole"'));
  assert.match(sorts(m.groupe(etat)[2]), /Force vitale/);
  m.commencer(etat, "base-1", "", etat.groupe);
  assert.ok(!sorts(elfe).includes('data-action="ecole"'));
});

test("l'effectif montre portrait, valeurs et équipement de chaque personnage", () => {
  const etat = m.nouvelEtat();
  const boites = [{ id: "base" }, { id: "miroir" }, { id: "lune" }];
  const t = vues.effectif(etat, boites, () => null).map(String);
  assert.equal(t.length, 6);
  assert.equal(t.filter((x) => x.includes(" checked")).length, 4);
  const lu = (x) => x.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  assert.match(lu(t[5]), /^Chevalier La lune[^7]*7 2 2 3 2 Épée courte, Bouclier$/i);
  assert.match(t[4], /assets\/heros\/elfe-miroir-table\.webp/);
  assert.match(lu(t[0]), /^Barbare Niveau 1, HeroQuest 8 2 3 2 2 Épée barbare$/);
});

test("aucun titre de quête à venir dans le Carnet ni dans le détail d'une campagne", () => {
  const etat = m.nouvelEtat();
  const t = String(vues.carnet(etat)) + vues.parcours(etat, "base") + vues.parcours(etat, "delthrak");
  for (const q of Object.values(QUETES)) assert.ok(!t.includes(q.titre), q.titre);
});

test("les noms saisis sont échappés sur tous les écrans", () => {
  const etat = m.nouvelEtat();
  m.groupe(etat)[0].nom = "<img src=x>";
  for (const vue of ["table", "heros", "lieu", "carnet"]) assert.ok(!String(vues[vue](etat, ui(etat))).includes("<img src=x>"), vue);
});

test("chaque bouton des écrans a une action dans app.js", () => {
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const etat = m.nouvelEtat();
  const quete = structuredClone(etat);
  m.commencer(quete, "base-1", "", quete.groupe);
  let t = "";
  for (const e of [etat, quete])
    for (const vue of ["table", "heros", "lieu", "carnet"])
      for (const onglet of ["fiche", "sac", "sorts", "talents"]) t += vues[vue](e, ui(e, { onglet, h: m.groupe(e)[2] }));
  for (const [, action] of t.matchAll(/data-action="(\w+)"/g)) assert.match(app, new RegExp(`\\n  (async )?${action}[(:,]`), action);
});

test("app installée : la page occupe tout l'écran, sinon iOS laisse un vide sous les onglets", () => {
  const css = readFileSync(new URL("../style.css", import.meta.url), "utf8");
  assert.match(css, /@media \(display-mode: standalone\) \{ html, body \{ min-height: 100vh; \} \}/);
  assert.ok(css.indexOf("display-mode: standalone") > css.indexOf("min-height: 100dvh"), "la règle doit passer après 100dvh");
});

test("la fiche porte l'étiquette des états sur l'image du héros, en quête seulement", () => {
  const etat = m.nouvelEtat();
  const [h] = m.groupe(etat);
  const parts = (onglet = "fiche") => String(vues.heros(etat, ui(etat, { onglet }))).split('class="volet"');
  assert.ok(!parts().join("").includes('data-action="etats"'), "rien en ville");
  m.commencer(etat, "base-1", "", etat.groupe);
  for (const o of ["fiche", "sac", "talents"]) {
    const [tete, volet] = parts(o);
    assert.equal(compter(tete, 'data-action="etats"'), 1, o);
    assert.ok(!volet.includes('data-action="etats"'), o);
  }
  h.venin = true;
  h.rejetons = 2;
  assert.match(parts()[0], /Venin, Rejetons ×2/);
  m.mourir(etat, h);
  assert.ok(!parts().join("").includes('data-action="etats"'), "rien sur un mort");
});

test("les trouvailles rangent les artefacts par boîte, repliés", () => {
  const t = String(vues.trouvailles("h1", ""));
  assert.equal(compter(t, "<details>"), 2, "aucune boîte ouverte d'avance");
  assert.match(t, /Boîte de base<small>14 artefacts/);
  const visible = t.replace(/<details>.*?<\/details>/gs, "");
  for (const x of Object.values(OBJETS)) if (x.type === "artefact") assert.ok(!visible.includes(x.nom), x.nom);
  assert.match(String(vues.trouvailles("h1", "elixir de vie")), /Prendre Élixir de vie/);
});

test("eau bénite et potion de rapidité : en vente, dans les trouvailles, un seul bouton dans le sac", () => {
  const etat = m.nouvelEtat();
  const [h] = m.groupe(etat);
  for (const nom of ["Bracelets", "Eau bénite", "Potion de rapidité"]) assert.match(String(vues.trouvailles(h.id, "")), new RegExp(`Prendre ${nom}"`));
  h.sac = [];
  m.ajouterObjet(etat, h, { ref: "eau-benite" });
  m.ajouterObjet(etat, h, { ref: "potion-de-rapidite" });
  m.commencer(etat, "base-1", "", etat.groupe);
  const t = String(vues.heros(etat, ui(etat, { onglet: "sac" })));
  assert.deepEqual([compter(t, 'data-action="utiliserObjet"'), compter(t, 'data-action="boire"')], [1, 1]);
});

test("le sac propose le pouvoir d'un artefact au bon moment", () => {
  const etat = m.nouvelEtat();
  const [h, nain] = m.groupe(etat);
  const sac = () => String(vues.heros(etat, ui(etat, { onglet: "sac" })));
  const pouvoirs = () => [...sac().matchAll(/<button[^>]*data-action="utiliserObjet"[^>]*>/g)].map(([b]) => !b.includes("disabled"));
  const epee = m.ajouterObjet(etat, h, { ref: "epee-longue-de-la-fortune" });
  assert.deepEqual(pouvoirs(), [], "rien tant que l'épée est rangée");
  m.equiper(h, epee.id);
  assert.deepEqual(pouvoirs(), [false], "inerte en ville");
  m.commencer(etat, "base-1", "", etat.groupe);
  assert.deepEqual(pouvoirs(), [true]);
  m.retirerObjet(h, epee.id);
  m.ajouterObjet(etat, h, { ref: "elixir-de-vie" });
  assert.deepEqual(pouvoirs(), [false], "aucun mort à ressusciter");
  m.mourir(etat, nain);
  assert.deepEqual(pouvoirs(), [true]);
});

test("tableau des dés : le chiffre, puis le dé", () => {
  const etat = m.nouvelEtat();
  const t = String(vues.heros(etat, ui(etat)));
  assert.match(t, /<dt>Attaque<\/dt><dd class="nombre"><b>3<\/b><img class="de" src="assets\/des\/crane\.webp" alt="dés" \/><\/dd>/);
  assert.doesNotMatch(t.replace(/<[^>]+>/g, " "), /\d dés?/);
});

test("sac : une coche pour l'objet équipé, tout le reste derrière la flèche", () => {
  const etat = m.nouvelEtat();
  const [h] = m.groupe(etat);
  const sac = () => String(vues.heros(etat, ui(etat, { onglet: "sac" })));
  assert.doesNotMatch(sac(), />Équipé<|Échanger|Revendre/);
  assert.match(sac(), /class="coche"[^>]*aria-pressed="true"[^>]*aria-label="Épée barbare, équipé"|aria-label="Épée barbare, équipé"[^>]*aria-pressed="true"/);
  assert.equal(compter(sac(), 'data-action="objet"'), h.sac.length);
  m.equiper(h, h.sac[0].id);
  assert.match(sac(), />Équiper<\/button>/);
  m.ajouterObjet(etat, h, { ref: "elixir-de-vie" });
  const t = String(vues.lieu(etat, ui(etat, { boutique: "revente" })));
  assert.deepEqual([compter(t, 'data-action="vendre"'), /Revendre Épée barbare pour 125 PO/.test(t), t.includes("Élixir de vie")], [1, true, false]);
});

test("l'or : la pièce et un montant doré, jamais « PO » ni « pièces d'or » à l'écran", () => {
  const etat = m.nouvelEtat();
  const [h] = m.groupe(etat);
  Object.assign(h, { or: 120, xp: 3, talents: [0, 1, 2] });
  const ecrans = ["fiche", "sac", "talents"].map((onglet) => String(vues.heros(etat, ui(etat, { onglet }))));
  for (const t of [...ecrans, String(vues.lieu(etat, ui(etat, { boutique: "revente" })))]) {
    assert.match(t, /<img class="piece"[^>]*\/><b class="or">120<\/b>/);
    assert.doesNotMatch(t.replace(/<[^>]+>/g, " "), /\bPO\b|pièces? d’or/);
  }
  assert.equal(String(vues.enPieces("Il faut 3 XP et 50 PO.")).replace(/<img[^>]*>/, "*").replace(/<[^>]+>/g, ""), "Il faut 3 XP et 50 *.");
  assert.equal(String(vues.enPieces("<b>")), "&#60;b&#62;");
});

test("icônes peintes : navigation, objets, sorts, talents et capacités ont la leur, et chaque fichier existe", () => {
  const etat = m.nouvelEtat();
  const [h] = m.groupe(etat);
  const existe = (f, qui) => assert.ok(f && existsSync(new URL(`../${f}`, import.meta.url)), `${qui} : ${f}`);
  for (const cle of [...Object.keys(OBJETS), ...Object.keys(SORTS)]) existe(imageDe(cle), cle);
  for (const [classe, c] of Object.entries(CLASSES)) {
    const n = TALENTS[classe] ? 9 : c.capacites.length;
    for (let k = 0; k < n; k++) existe(imageTalent(classe, k), `${classe} ${k}`);
    assert.equal(imageTalent(classe, n), undefined, `${classe} : une image de trop`);
  }
  const ville = String(vues.nav(etat, "table"));
  m.commencer(etat, "base-1", "", etat.groupe);
  const quete = String(vues.nav(etat, "table"));
  const ecrans = [ville, quete, String(vues.heros(etat, ui(etat))), String(vues.trouvailles(h.id, ""))].join("");
  for (const [f] of ecrans.matchAll(/assets\/icones\/[\w-]+\.webp/g)) existe(f, "écran");
  for (const [nom, titre, barre] of [["profil", "Groupe", ville], ["heaume", "Héros", ville], ["ville", "Ville", ville], ["avis", "Quête", quete], ["parchemin", "Carnet", quete]])
    assert.match(barre, new RegExp(`icones/${nom}\\.webp"[^>]*>${titre}`));
});
