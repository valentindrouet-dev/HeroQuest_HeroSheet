import test from "node:test";
import assert from "node:assert/strict";
import * as c from "../js/collection.js";
import * as m from "../js/etat.js";
import * as vues from "../js/vues.js";

const texte = (x) => String(x).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

test("collection de départ : neuf boîtes, cent quêtes", () => {
  const boites = c.nouvelle();
  assert.deepEqual(c.totaux(boites), { boites: 9, quetes: 100, parties: 2, prix: 27350 });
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
