import test from "node:test";
import assert from "node:assert/strict";
import * as c from "../js/collection.js";
import * as m from "../js/etat.js";
import * as vues from "../js/vues.js";
import { FIGURINES } from "../js/figurines.js";

const texte = (x) => String(x).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

test("collection de départ : neuf boîtes, cent quêtes", () => {
  const boites = c.nouvelle();
  assert.deepEqual(c.totaux(boites), { boites: 9, quetes: 100, parties: 2, prix: 27350, figurines: 225, peintes: 0 });
  const quetes = Object.fromEntries(boites.map((x) => [x.id, c.quetesDe(x)]));
  assert.deepEqual(quetes, { base: 14, morcar: 10, delthrak: 16, ogres: 10, glaces: 10, miroir: 10, crypte: 10, lueurs: 10, lune: 10 });
});
test("les quêtes déjà au journal ne sont pas comptées deux fois", () => {
  const joue = (ref, n) => Array.from({ length: n }, () => ({ ref }));
  const parties = (journal, id) => c.trouver(c.nouvelle(journal), id).parties;
  assert.equal(parties(joue("base-1", 1), "base"), 2);
  assert.equal(parties(joue("base-1", 3), "base"), 3);
  assert.equal(parties(joue("delthrak-2", 1), "delthrak"), 1);
});
test("prix : saisie, lecture et refus", () => {
  for (const [t, v] of [["18,35", 1835], ["18.9", 1890], [" 79 € ", 7900], ["12,", 1200], ["", null], ["abc", undefined], ["1,234", undefined], ["-3", undefined]])
    assert.equal(c.lirePrix(t), v, t);
  assert.equal(c.saisie(1899), "18,99");
  assert.equal(c.ecrirePrix(null), "");
});
test("ajouter, jouer, retirer, relire", () => {
  let boites = c.nouvelle().filter((x) => x.id !== "lune");
  assert.deepEqual(c.absentes(boites), ["lune"]);
  c.ajouter(boites, { id: "lune" });
  const a = c.ajouter(boites, { nom: "Boîte <maison>", quetes: 7, prix: 500 });
  const b = c.ajouter(boites, { nom: "Autre", quetes: 3 });
  assert.deepEqual([a.id, b.id], ["perso-1", "perso-2"]);
  c.jouer(boites, "perso-1");
  c.jouer(boites, "base", -5);
  c.jouer(boites, undefined);
  assert.equal(a.parties, 1);
  assert.equal(c.trouver(boites, "base").parties, 0);
  assert.deepEqual(c.charger(JSON.parse(JSON.stringify(boites))), boites);
  assert.match(String(vues.carnet(m.nouvelEtat(), { carnet: "collection", collection: boites })), /Boîte &#60;maison&#62;/);
});
test("une collection abîmée est nettoyée, une absence ne remplace rien", () => {
  assert.equal(c.charger(undefined), null);
  assert.equal(c.charger({}), null);
  assert.deepEqual(
    c.charger([null, { id: "toString" }, { id: "base", prix: -2, parties: 1.5 }, { id: "base" }, { id: "perso-1" }, { id: "perso-2", nom: " X ", quetes: 400 }]),
    [{ id: "base", prix: null, parties: 0 }, { id: "perso-2", prix: null, parties: 0, nom: "X", quetes: 99 }],
  );
});
test("une extension se joue par numéro et rapporte de l'expérience", () => {
  const etat = m.nouvelEtat();
  m.commencer(etat, "glaces-3", "", etat.groupe);
  assert.match(texte(vues.lieu(etat, {})), /Quête 3 L’Horreur des Glaces 10 quêtes/);
  m.terminer(etat, true, etat.groupe.map((id) => ({ id, vivant: true, or: 0 })));
  assert.equal(m.groupe(etat)[0].xp, 1);
  assert.equal(etat.journal[0].titre, "L’Horreur des Glaces, quête 3");
  assert.deepEqual(m.charger(JSON.parse(JSON.stringify(etat))).journal, etat.journal);
  assert.match(texte(vues.carnet(etat)), /L’Horreur des Glaces 1 \/ 10/);
  assert.doesNotMatch(texte(vues.carnet(m.nouvelEtat())), /Horreur/);
  assert.equal(m.prochaineQuete(etat), "base-1");
});
test("figurines : les totaux sont ceux annoncés par Hasbro", () => {
  // [total, figurines sans le décor] ; la base compte 31 monstres, 4 héros et 15 meubles.
  const attendu = { base: [50, 35], morcar: [27, 24], delthrak: [29, 23], ogres: [28, 21], glaces: [23, 21], miroir: [33, 17], crypte: [1, 1], lueurs: [5, 5], lune: [29, 21] };
  for (const x of c.nouvelle()) assert.deepEqual([c.figurinesDe(x).total, c.groupesDe(x)[0].total], attendu[x.id], x.id);
  for (const [id, { figurines, decor }] of Object.entries(FIGURINES)) {
    const cles = [...figurines, ...decor].map(([cle]) => cle);
    assert.equal(new Set(cles).size, cles.length, id);
  }
});
test("figurines : cocher, décocher, relire", () => {
  const boites = c.nouvelle();
  const x = c.trouver(boites, "base");
  c.peindre(x, "orc", 0);
  c.peindre(x, "orc", 7);
  c.peindre(x, "trone", 0);
  c.peindre(x, "orc", 8); // il n'y en a que huit
  c.peindre(x, "dragon", 0);
  assert.equal(c.figurinesDe(x).peintes, 3);
  assert.deepEqual(c.groupesDe(x).map((g) => g.peintes), [2, 1]);
  c.peindre(x, "orc", 0);
  assert.equal(c.estPeinte(x, "orc", 0), false);
  assert.equal(c.estPeinte(x, "orc", 7), true);
  assert.equal(c.totaux(c.charger(JSON.parse(JSON.stringify(boites)))).peintes, 2);
  assert.match(texte(vues.ficheBoite(m.nouvelEtat(), x, "figurines")), /50 figurines 2 peintes .*Héros et monstres 1 \/ 35 .*Orc ×8/);
  const [sale] = c.charger([{ id: "crypte", peintes: { dragon: 255, orc: 3, x: "y" } }]);
  assert.deepEqual(sale.peintes, { dragon: 1 });
});
test("toute boîte de la collection peut entrer dans la campagne, même ajoutée à la main", () => {
  const etat = m.nouvelEtat();
  const boites = c.nouvelle();
  const x = c.ajouter(boites, { nom: "Le Donjon d’Ana", quetes: 3 });
  const cartes = () => [...String(vues.carnet(etat, { collection: boites })).matchAll(/class="hq-campagne[^"]*"[^>]*aria-label="([^"]*)"/g)].map(([, t]) => t);
  assert.deepEqual(cartes(), ["Boîte de base, 0 quêtes réussies sur 14", "Les Jungles de Delthrak, 0 quêtes réussies sur 16"]);
  m.ajouterBoite(etat, "morcar");
  m.ajouterBoite(etat, x.id);
  m.ajouterBoite(etat, "morcar");
  m.retirerBoite(etat, "delthrak");
  const [, q] = c.listeQuetes(x);
  assert.equal(c.boiteDe(boites, q.ref), x);
  m.commencer(etat, q.ref, q.titre, etat.groupe, x.id);
  assert.match(texte(vues.lieu(etat, { collection: boites })), /Quête 2 Le Donjon d’Ana/);
  m.terminer(etat, true, etat.groupe.map((id) => ({ id, vivant: true, or: 0 })));
  const relu = m.charger(JSON.parse(JSON.stringify(etat)));
  assert.deepEqual(relu.boites, ["base", "morcar", x.id]);
  assert.match(cartes().join("|"), /^Boîte de base.*\|Les Sorciers de Morcar, 0 .*\|Le Donjon d’Ana, 1 quêtes réussies sur 3$/);
});
