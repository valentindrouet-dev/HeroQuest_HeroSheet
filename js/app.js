// État courant, actions des boutons, sauvegarde sur l'appareil.
import { CLASSES, OBJETS, SORTS, MODES, QUETES, BOITES } from "./donnees.js";
import { TALENTS } from "./talents.js";
import * as m from "./etat.js";
import * as c from "./collection.js";
import * as vues from "./vues.js";
import * as illustrations from "./illustrations.js";
import * as theme from "./theme-local.mjs";
import { VERSION } from "./version.js";
import { $, html, PIECE, icone, bouton, onglets, annoncer, ouvrir, fermer } from "./ui.js";

const CLE = "herosheet-v3";
const CLE_UI = "herosheet-ui";
const CLE_COLLECTION = "herosheet-collection";
const clePhoto = (classe) => "herosheet-portrait-" + classe;

/* ---------- Stockage ---------- */

// Le stockage peut manquer ou refuser d'écrire (navigation privée, disque plein).
const lire = (cle) => {
  try {
    return localStorage.getItem(cle);
  } catch {
    return null;
  }
};
const ecrire = (cle, valeur) => {
  try {
    if (valeur === null) localStorage.removeItem(cle);
    else localStorage.setItem(cle, valeur);
    return true;
  } catch {
    return false;
  }
};

let illisible = false;
function demarrer() {
  for (const cle of [CLE, "guilde-v2"]) {
    const brut = lire(cle);
    if (!brut) continue;
    try {
      return m.charger(JSON.parse(brut));
    } catch {
      // Copie gardée de côté : rien n'est perdu si la lecture échoue.
      ecrire(cle + "-illisible", brut);
      illisible = true;
    }
  }
  return m.nouvelEtat();
}

let etat = demarrer();
let ui = { vue: "table", h: etat.groupe[0], onglet: "fiche", voies: {}, boutique: "armurerie", carnet: "campagne", volet: "figurines" };
try {
  const u = JSON.parse(lire(CLE_UI));
  if (["table", "heros", "lieu", "carnet"].includes(u?.vue)) ui.vue = u.vue;
  if (etat.groupe.includes(u?.h)) ui.h = u.h;
  if (["fiche", "sac", "sorts", "talents"].includes(u?.onglet)) ui.onglet = u.onglet;
} catch {
  // Préférences d'affichage absentes : on garde celles de départ.
}

function ouvrirCollection() {
  const brut = lire(CLE_COLLECTION);
  try {
    const lue = brut && c.charger(JSON.parse(brut));
    if (lue) return lue;
  } catch {
    ecrire(CLE_COLLECTION + "-illisible", brut);
  }
  const boites = c.nouvelle(etat.journal);
  ecrire(CLE_COLLECTION, JSON.stringify(boites)); // dès maintenant : les parties suivantes s'ajoutent à ce compte
  return boites;
}
let collection = ouvrirCollection();
const B = (b) => c.trouver(collection, b);

const photos = Object.fromEntries(Object.keys(CLASSES).map((c) => [c, lire(clePhoto(c))]));
const photo = (classe) => photos[classe];
function poserPhoto(classe, url) {
  if (!ecrire(clePhoto(classe), url)) return false;
  photos[classe] = url;
  return true;
}
const photoValide = (u) => typeof u === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(u);

/* ---------- Affichage ---------- */

const H = (id) => m.trouver(etat, id);
const actuel = () => H(ui.h);
const voieDe = (h) => ui.voies[h.classe] ?? Math.floor((TALENTS[h.classe]?.conseil.talents[0] ?? 0) / 3);

// Décors du thème utilisés par style.css. Sans thème, la feuille garde ses fonds dessinés.
function actualiserDecor() {
  for (const cle of ["bandeau", "etendard", "metal", "parchemin"]) {
    const url = theme.imageTheme(cle);
    if (url) document.body.style.setProperty("--hq-" + cle, `url("${url}")`);
    else document.body.style.removeProperty("--hq-" + cle);
  }
  document.body.classList.toggle("theme", theme.actif());
}

function afficher() {
  const vise = document.activeElement?.dataset ?? {};
  if (!etat.groupe.includes(ui.h)) ui.h = etat.groupe[0];
  const h = actuel();
  $("nav").innerHTML = vues.nav(etat, ui.vue).join("");
  $("page").innerHTML = vues[ui.vue](etat, { ...ui, h, voie: voieDe(h), photo, collection });
  if ($("reseau")) $("reseau").textContent = reseau;
  if ($("copie-faite")) $("copie-faite").textContent = copieFaite;
  // L'écran vient d'être réécrit : le bouton utilisé garde le focus (clavier, VoiceOver).
  if (vise.action)
    [...document.querySelectorAll("[data-action]")].find((b) => b.dataset.action === vise.action && b.dataset.args === vise.args)?.focus({ preventScroll: true });
}
function aller(changements) {
  Object.assign(ui, changements);
  ecrire(CLE_UI, JSON.stringify({ vue: ui.vue, h: ui.h, onglet: ui.onglet }));
  fermer();
  afficher();
  scrollTo(0, 0);
}

// Toute modification passe ici : sauvegarde, affichage, annonce pour VoiceOver.
// Rien ne surgit à l'écran et rien ne s'annule : ce qui ne se reprend pas à la main demande d'abord confirmation.
function modifier(libelle, action) {
  const suite = action();
  copieFaite = "";
  fermer();
  afficher();
  annoncer(libelle);
  enregistrer(); // en dernier : son alerte doit rester ouverte
  return suite;
}
function enregistrer() {
  if (ecrire(CLE, JSON.stringify(etat)) && ecrire(CLE_COLLECTION, JSON.stringify(collection))) return;
  ouvrir("Sauvegarde impossible", html`<p>Le stockage de ce téléphone est plein ou bloqué. Exporte ta campagne depuis le Carnet avant de continuer.</p>`);
}

let copieFaite = ""; // affiché sous les boutons de sauvegarde, jusqu'au prochain changement

const confirmer = (titre, texte, oui, action, args, non = "Retour") =>
  ouvrir(titre, html`<p>${texte}</p>${bouton(oui, action, args, { classe: "hq-metal" })}${bouton(non, "fermer", {}, { classe: "large" })}`);
const champ = (nom, valeur, { libelle, min = 0, max = 99, id = nom }) =>
  html`<label>${libelle}<input id="${id}" name="${nom}" type="number" inputmode="numeric" min="${min}" max="${max}" value="${valeur}" required /></label>`;
const vivants = (sauf) => m.groupe(etat).filter((h) => h.etat !== "mort" && h !== sauf && (!etat.quete || m.enQuete(etat, h)));
const choixHeros = (liste, action, args, sous = () => "") =>
  liste.map((h) => bouton(html`${vues.portrait(h, photo, "medaillon")}<b>${m.nomDe(h)}</b><small>${sous(h)}</small>`, action, { ...args, vers: h.id }, { classe: `large choix c-${h.classe}` }));

// Fenêtre d'un héros : son médaillon en haut, son nom lu avec le titre.
const ouvrirPour = (h, titre, contenu) =>
  ouvrir(html`${titre}<span class="lecteur"> : ${m.nomDe(h)}</span>`, contenu, vues.entete(h, photo));

// Potions et sorts que les alliés debout peuvent donner à un héros hors-combat.
function soinsAllies(h) {
  const offres = vivants(h)
    .filter((a) => a.etat === "ok" && a.pv > 0)
    .flatMap((a) => [
      ...m.potionsDeSoin(a).map((o) => bouton(html`${icone("potion")}${m.nomDe(a)} donne : ${m.infos(o).nom}`, "boire", { id: a.id, o: o.id, vers: h.id }, { classe: "large" })),
      ...m.sortsDeSoin(etat, a).map((s) => bouton(html`${icone("livre")}${m.nomDe(a)} lance ${SORTS[s].nom}`, "soigner", { id: a.id, s, vers: h.id }, { classe: "large" })),
    ]);
  return html`<h3>Par un allié</h3>${offres.length ? html`<p class="aide">Potion : allié adjacent, aucun monstre à côté.</p>${offres}` : html`<p class="vide">Aucun allié n’a de soin disponible.</p>`}`;
}

/* ---------- Actions ---------- */

const actions = {
  fermer,

  /* Navigation */
  vue: ({ v }) => aller({ vue: v }),
  heros: ({ id }) => aller({ h: id }),
  ouvrir: ({ id, o }) => aller({ vue: "heros", h: id, onglet: o }),
  onglet: ({ v }) => aller({ onglet: v }),
  voie({ v }) {
    ui.voies[actuel().classe] = v;
    afficher();
  },
  boutique({ v }) {
    ui.boutique = v;
    afficher();
  },
  carnet({ v }) {
    ui.carnet = v;
    afficher();
  },

  /* Points de vie et états */
  pv({ id, d }) {
    const h = H(id);
    const tombe = modifier(`${m.nomDe(h)} : ${vues.signe(d)} PV`, () => m.changerPv(h, d));
    if (tombe && m.enQuete(etat, h)) actions.zero({ id });
  },
  esprit({ id, d }) {
    const h = H(id);
    modifier(`${m.nomDe(h)} : ${vues.signe(d)} Esprit`, () => m.changerEsprit(h, d));
  },
  zero({ id }) {
    const h = H(id);
    const potions = m.potionsDeSoin(h);
    const sorts = m.sortsDeSoin(etat, h);
    const standard = etat.mode === "standard";
    ouvrirPour(
      h,
      h.etat === "ko" ? "Soigner" : "À 0 PV",
      html`<p>${MODES[etat.mode].texte}</p>${potions.map((o) => bouton(html`${icone("potion")}Boire : ${m.infos(o).nom}`, "boire", { id, o: o.id }, { classe: "large" }))}${sorts.map((s) =>
        bouton(html`${icone("livre")}Lancer ${SORTS[s].nom}${standard ? ", s’il n’a pas encore agi" : ""}`, "soigner", { id, s, vers: id }, { classe: "large" }))}${
        !potions.length && !sorts.length ? html`<p class="vide">Aucune potion ni sort de soin sur sa fiche.</p>` : ""
      }${
        h.etat === "ko" ? soinsAllies(h)
        : standard ? bouton("Mort du héros", "mort", { id }, { classe: "hq-metal" })
        : bouton("Hors-combat", "ko", { id }, { classe: "hq-metal" })
      }`,
    );
  },
  ko({ id }) {
    const h = H(id);
    modifier(`${m.nomDe(h)} est hors-combat`, () => m.mettreHorsCombat(h));
  },
  tourKo({ id }) {
    const h = H(id);
    if (h.crane) return actions.mort({ id });
    ouvrirPour(h, "Début de son tour", html`<p>${m.nomDe(h)} prend un crâne. Sans soin avant son prochain tour, ${m.nomDe(h)} meurt.</p>${bouton("Prendre un crâne", "crane", { id }, { classe: "hq-metal" })}`);
  },
  crane({ id }) {
    const h = H(id);
    modifier(`${m.nomDe(h)} prend un crâne`, () => m.tourHorsCombat(h));
  },
  mort({ id }) {
    const h = H(id);
    ouvrirPour(
      h,
      "Mort au combat",
      html`<p>Un héros présent dans la même pièce peut récupérer son sac${h.or ? ` et ses ${h.or} PO` : ""}.</p>${choixHeros(vivants(h), "mourir", { id }, () => "récupère tout")}${bouton("Personne, un monstre s’en empare", "mourir", { id, perdu: true }, { classe: "large" })}${bouton("Décider plus tard", "mourir", { id }, { classe: "large" })}`,
    );
  },
  mourir({ id, vers, perdu }) {
    const h = H(id);
    modifier(`${m.nomDe(h)} est ${vues.mort(h)}`, () => m.mourir(etat, h, vers ? H(vers) : null, perdu));
  },
  mortEnVille({ id }) {
    const h = H(id);
    ouvrirPour(
      h,
      "Mort au combat",
      html`${h.sac.length || h.or ? html`<p>Ses affaires${h.or ? ` et ses ${h.or} PO` : ""} sont encore sur sa fiche. Transmets-les avant de le remplacer.</p>${bouton("Transmettre ses affaires", "mort", { id }, { classe: "large" })}` : ""}${bouton("Nouveau personnage de la même classe", "remplacer", { id }, { classe: "hq-metal" })}${bouton("Le gracier (règle maison)", "gracier", { id }, { classe: "large" })}`,
    );
  },
  remplacer({ id }) {
    const h = H(id);
    confirmer("Nouveau personnage", `${m.nomDe(h)} quitte le groupe pour de bon${h.sac.length || h.or ? ", avec les affaires restées sur sa fiche" : ""}. Un nouveau héros de la même classe prend sa place au niveau 1.`, "Remplacer", "remplacerOui", { id });
  },
  remplacerOui({ id }) {
    const h = H(id);
    modifier("Un nouveau héros rejoint le groupe", () => m.remplacer(etat, h));
  },
  gracier({ id }) {
    const h = H(id);
    modifier(`${m.nomDe(h)} revient à la vie`, () => m.reposer(h));
  },
  etats({ id }) {
    const h = H(id);
    ouvrirPour(
      h,
      "États",
      html`<ul class="liste">
        <li><div><b>Venin</b><small>Ne se déplace plus, peut agir. Prend fin au bout de son prochain tour.</small></div>${bouton(h.venin ? "Retirer" : "Ajouter", "etat", { id, e: "venin" }, { appuye: h.venin })}</li>
        <li><div><b>Immobilisé</b><small>Pris dans des lianes. Lui ou un héros adjacent dépense une action pour le libérer.</small></div>${bouton(h.immobilise ? "Retirer" : "Ajouter", "etat", { id, e: "immobilise" }, { appuye: h.immobilise })}</li>
        <li><div><b>Rejetons : ${h.rejetons}</b><small>1 PV perdu par rejeton à la fin de son tour, sans défense.</small></div><span class="actions">${bouton(icone("moins"), "rejetons", { id, d: -1 }, { classe: "pas", off: !h.rejetons, nom: "Retirer un rejeton" })}${bouton(icone("plus"), "rejetons", { id, d: 1 }, { classe: "pas", off: h.rejetons > 8, nom: "Ajouter un rejeton" })}</span></li>
      </ul>${h.rejetons ? bouton(`Fin de son tour : perdre ${h.rejetons} PV`, "pv", { id, d: -h.rejetons }, { classe: "hq-metal" }) : ""}`,
    );
  },
  etat({ id, e }) {
    const h = H(id);
    const nom = { venin: "venin", immobilise: "immobilisé" }[e];
    modifier(`${m.nomDe(h)} : ${nom}${h[e] ? " retiré" : ""}`, () => (h[e] = !h[e]));
  },
  rejetons({ id, d }) {
    const h = H(id);
    modifier(`${m.nomDe(h)} : rejetons ×${h.rejetons + d}`, () => (h.rejetons += d));
    actions.etats({ id });
  },

  /* Talents, reliques, sorts */
  talent({ id, k }) {
    const h = H(id);
    modifier(`${h.utilises.includes(k) ? "Rétabli" : "Utilisé"} : ${m.talent(h, k).nom}`, () => (h.utilises = m.basculer(h.utilises, k)));
  },
  relique({ id }) {
    const h = H(id);
    modifier(h.reliqueUtilisee ? "Relique rétablie" : "Relique utilisée", () => (h.reliqueUtilisee = !h.reliqueUtilisee));
  },
  mission({ id }) {
    const h = H(id);
    modifier(h.mission ? "Objectif retiré" : "Objectif rempli", () => (h.mission = !h.mission));
  },
  sort({ id, s }) {
    const h = H(id);
    const x = SORTS[s];
    if (x.soin && !h.lances.includes(s))
      return ouvrir(
        x.nom,
        html`<p>${x.texte} Qui est soigné ?</p>${choixHeros(
          vivants().filter((c) => c.pv < m.pvMax(c) && (c.pv > 0 || c === h || etat.mode !== "standard")),
          "soigner", { id, s }, (c) => `${c.pv} → ${Math.min(c.pv + x.soin, m.pvMax(c))} PV`,
        )}${bouton("Lancer sans changer les PV", "lancer", { id, s }, { classe: "large" })}`,
      );
    actions.lancer({ id, s });
  },
  lancer({ id, s }) {
    const h = H(id);
    modifier(`${h.lances.includes(s) ? "Récupéré" : "Lancé"} : ${SORTS[s].nom}`, () => (h.lances = m.basculer(h.lances, s)));
  },
  soigner({ id, s, vers }) {
    const [h, cible] = [H(id), H(vers)];
    modifier(`${SORTS[s].nom} sur ${m.nomDe(cible)}`, () => {
      h.lances.push(s);
      m.changerPv(cible, SORTS[s].soin);
    });
  },
  apprendre({ id, k }) {
    const h = H(id);
    const t = m.talent(h, k);
    const prix = m.cout(h);
    confirmer(t.nom, `${t.effet} Coûte ${prix.xp} XP${prix.or ? ` et ${prix.or} PO` : ""}. Un seul apprentissage par héros entre deux quêtes.`, "Apprendre", "apprendreOui", { id, k });
  },
  apprendreOui({ id, k }) {
    const h = H(id);
    modifier(`Appris : ${m.talent(h, k).nom}`, () => m.apprendre(etat, h, k));
  },
  preparer({ id, k }) {
    const h = H(id);
    const essai = structuredClone(h);
    if (!m.preparer(etat, essai, k))
      return ouvrir("Maîtrise", html`<p>Un talent de rang III demande un rang I ou II préparé dans la même voie. Change d’abord ta maîtrise ou son prérequis.</p>`);
    modifier(`${h.prepares.includes(k) ? "Retiré" : "Préparé"} : ${m.talent(h, k).nom}`, () => m.preparer(etat, h, k));
  },

  /* Sac et or */
  equiper({ id, o }) {
    const h = H(id);
    const objet = h.sac.find((x) => x.id === o);
    modifier(`${objet.equipe ? "Retiré" : "Équipé"} : ${m.infos(objet).nom}`, () => m.equiper(h, o));
  },
  utiliserObjet({ id, o }) {
    const objet = H(id).sac.find((x) => x.id === o);
    modifier(`${objet.utilise ? "Rétabli" : "Utilisé"} : ${m.infos(objet).nom}`, () => (objet.utilise = !objet.utilise));
  },
  objet({ id, o }) {
    const h = H(id);
    const x = m.infos(h.sac.find((y) => y.id === o));
    const autres = m.groupe(etat).filter((y) => y !== h && y.etat !== "mort");
    ouvrir(
      x.nom,
      html`<p>${vues.description(x) || "Objet libre."}</p>${autres.length ? html`<h3>Donner à</h3>${etat.quete ? html`<p class="aide">En quête : héros adjacents, sans monstre à côté.</p>` : ""}${choixHeros(autres, "donner", { id, o }, (y) => (m.equipable(x) && !m.autorise(y, x) ? "ne pourra pas l’utiliser" : ""))}` : ""}<h3>S’en séparer</h3>${
        x.valeur ? bouton(`Vendre pour ${x.valeur} PO`, "vendre", { id, o }, { classe: "large" }) : ""
      }${bouton("Jeter ou perdre", "jeter", { id, o }, { classe: "large danger" })}`,
    );
  },
  donner({ id, o, vers }) {
    const [h, v] = [H(id), H(vers)];
    const nom = m.infos(h.sac.find((x) => x.id === o)).nom;
    modifier(`${m.nomDe(v)} reçoit : ${nom}`, () => m.donner(h, v, o));
  },
  vendre({ id, o }) {
    const x = m.infos(H(id).sac.find((y) => y.id === o));
    confirmer(x.nom, `Vendre cet objet pour ${x.valeur} PO ?`, "Vendre", "vendreOui", { id, o });
  },
  vendreOui({ id, o }) {
    modifier("Objet vendu", () => m.vendre(H(id), o));
  },
  jeter({ id, o }) {
    confirmer(m.infos(H(id).sac.find((y) => y.id === o)).nom, "Cet objet quitte le sac sans rien rapporter.", "Jeter", "jeterOui", { id, o });
  },
  jeterOui({ id, o }) {
    modifier("Objet retiré du sac", () => m.retirerObjet(H(id), o));
  },
  boire({ id, o, vers = id }) {
    const h = H(id);
    const x = m.infos(h.sac.find((y) => y.id === o));
    const gain = (max) => html`<div class="des-rouges">${Array.from({ length: max }, (_, i) => bouton(i + 1, "boireOui", { id, o, vers, soin: i + 1 }))}</div>`;
    if (x.effet === "de-rouge") return ouvrir(x.nom, html`<p>Lance un dé rouge. Résultat :</p>${gain(6)}`);
    if (x.effet === "sagesse") {
      if (h.sagesse) return ouvrir(x.nom, html`<p>${m.nomDe(h)} a déjà bu une potion de sagesse pendant cette quête.</p>`);
      const choix = [
        ...h.lances.map((s) => [SORTS[s].nom, { sort: s }]),
        ...h.utilises.map((k) => [m.talent(h, k).nom, { talent: k }]),
      ];
      return ouvrir(x.nom, choix.length ? html`<p>Que récupère ${m.nomDe(h)} ?</p>${choix.map(([t, recupere]) => bouton(t, "boireOui", { id, o, recupere }, { classe: "large" }))}` : html`<p>Aucun sort ni talent à récupérer.</p>`);
    }
    if (!x.ref) return ouvrir(x.nom, html`<p>${x.texte || "Applique l’effet de la carte."}</p><p>PV rendus, s’il y en a :</p>${gain(8)}${bouton("Boire, sans soin", "boireOui", { id, o }, { classe: "large" })}`);
    confirmer(x.nom, x.texte, "Boire", "boireOui", { id, o });
  },
  boireOui({ id, o, vers = id, soin, recupere }) {
    const h = H(id);
    const nom = m.infos(h.sac.find((x) => x.id === o)).nom;
    modifier(`Bu : ${nom}`, () => m.boire(h, o, { soin, recupere, cible: H(vers) }));
  },
  trouvaille({ id }) {
    ouvrir(
      "Trouvaille",
      html`<label>Nom de la carte<input id="recherche" type="search" autocomplete="off" maxlength="80" data-input="recherche" placeholder="Ex. Bouclier, potion, artefact" /></label><p class="aide">Les artefacts apparaissent quand tu tapes leur nom, pour ne rien dévoiler.</p><div id="resultats" data-id="${id}"></div>`,
    );
    chercher();
  },
  ramasser({ id, ref }) {
    modifier(`Au sac : ${OBJETS[ref].nom}`, () => m.ajouterObjet(etat, H(id), { ref }));
  },
  objetLibre({ id, nom }) {
    ouvrir(
      "Objet libre",
      html`<form data-submit="objetLibre" data-id="${id}"><label>Nom<input id="o-nom" name="nom" maxlength="80" required value="${nom}" /></label><label>Type<select id="o-type" name="type"><option value="autre">Objet ou artefact</option><option value="protection">Protection</option><option value="arme">Arme</option><option value="potion">Potion</option></select></label><div class="deux">${champ("atq", 0, { libelle: "Dés de l’arme", max: 9, id: "o-atq" })}${champ("bonusAtq", 0, { libelle: "Bonus d’attaque", max: 9, id: "o-bonus" })}${champ("def", 0, { libelle: "Bonus de défense", max: 9, id: "o-def" })}${champ("pvMax", 0, { libelle: "Bonus de PV max", max: 9, id: "o-pv" })}</div><label class="case"><input id="o-dist" type="checkbox" name="distance" />Arme à distance</label><label>Effet<textarea id="o-texte" name="texte" rows="2" maxlength="300"></textarea></label><button class="hq-metal">Ajouter au sac</button></form>`,
    );
  },
  or({ id }) {
    const h = H(id);
    const autres = vivants(h);
    const tresor = theme.imageTheme("tresor");
    ouvrirPour(
      h,
      "Bourse",
      html`<form data-submit="or" data-id="${id}">${tresor ? html`<img class="tresor" src="${tresor}" alt="" />` : ""}<p class="centre">${h.or} PO dans la bourse</p><div class="montant">${bouton(icone("moins"), "montant", { d: -5 }, { classe: "pas", nom: "5 PO de moins" })}<label>${PIECE}<span class="lecteur">Montant</span><input id="or-montant" name="montant" type="number" inputmode="numeric" min="1" max="99999" placeholder="0" required /></label>${bouton(icone("plus"), "montant", { d: 5 }, { classe: "pas", nom: "5 PO de plus" })}</div><p class="erreur centre" id="erreur" role="alert"></p><div class="deux inverse"><button class="hq-metal" value="plus">Ajouter</button><button value="moins">Retirer</button></div>${bouton(html`Ajouter un objet${icone("suite")}`, "trouvaille", { id }, { classe: "lien centre" })}${autres.length ? html`<h3>Donner ce montant à</h3><div class="deux">${autres.map((v) => html`<button value="${v.id}">${m.nomDe(v)}</button>`)}</div>` : ""}</form>`,
    );
  },
  montant({ d }) {
    const el = $("or-montant");
    el.value = Math.max(0, +el.value + d) || "";
  },
  acheter({ id, ref }) {
    const x = OBJETS[ref];
    ouvrir(
      x.nom,
      html`<form data-submit="acheter" data-id="${id}" data-ref="${ref}"><p>${vues.description(x)}</p>${champ("prix", x.prix, { libelle: "Prix (corrige-le si ta carte dit autre chose)", max: 9999, id: "prix" })}<p class="erreur" id="erreur" role="alert"></p><button class="hq-metal">Acheter pour ${m.nomDe(H(id))}</button></form>`,
    );
  },

  /* Quêtes */
  depart({ ref: choisie = m.prochaineQuete(etat) } = {}) {
    if (etat.quete) return;
    const nom = ({ ref, n }) => `${n}${titreConnu(ref) ? ". " + QUETES[ref].titre : ""}${m.reussie(etat, ref) ? " ✓" : ""}`;
    const libres = [...new Set(etat.journal.filter((l) => !c.boiteDe(collection, l.ref)).map((l) => l.titre))];
    // Les boîtes de la campagne, et celle de la quête touchée si elle n'en fait pas encore partie.
    const boites = c.enCampagne(collection, etat.boites);
    const sienne = c.boiteDe(collection, choisie);
    if (sienne && !boites.some((x) => x.id === sienne.id)) boites.push(sienne);
    ouvrir(
      "Partir en quête",
      html`<form data-submit="depart"><div id="q-affiche">${afficheDe(choisie)}</div><label>Changer de quête<select id="q-ref" name="ref" data-change="quete">${boites.map((x) => html`<optgroup label="${BOITES[x.id] ?? x.nom}">${c.listeQuetes(x).map((q) => html`<option value="${q.ref}"${q.ref === choisie ? html` selected` : ""}>Quête ${nom(q)}</option>`)}</optgroup>`)}<option value=""${choisie ? "" : html` selected`}>Autre quête…</option></select></label><label id="q-libre"${choisie ? html` hidden` : ""}>Titre<input id="q-titre" name="titre" maxlength="90" list="q-connus" placeholder="Nom de la quête" /></label><datalist id="q-connus">${libres.map((t) => html`<option value="${t}"></option>`)}</datalist><fieldset><legend>Qui part ?</legend><div class="equipe">${m.groupe(etat).map((h) => html`<label><input id="q-${h.id}" type="checkbox" name="equipe" value="${h.id}"${h.etat === "mort" ? html` disabled` : html` checked`} />${vues.portrait(h, photo, "medaillon")}<b>${m.nomDe(h)}</b><small>${h.etat === "mort" ? vues.mort(h) : html`${vues.reste(h.pv, m.pvMax(h))}/${m.pvMax(h)} PV`}</small></label>`)}</div></fieldset><p class="erreur" id="erreur"></p><button class="hq-action">Commencer la quête</button></form>`,
    );
  },
  bilan() {
    const engages = m.groupe(etat).filter((h) => m.enQuete(etat, h));
    const { n, suite } = QUETES[etat.quete.ref] ?? {};
    ouvrir(
      "Bilan de quête",
      html`<form data-submit="bilan" data-change="bilan"><div class="onglets"><label><input id="b-oui" type="radio" name="res" value="1"${engages.some((h) => h.etat === "ok") ? html` checked` : ""} />Victoire</label><label><input id="b-non" type="radio" name="res" value=""${engages.some((h) => h.etat === "ok") ? "" : html` checked`} />Échec</label></div><ul class="liste">${engages.map((h) => html`<li><label class="case"><input id="b-v-${h.id}" type="checkbox" name="v-${h.id}"${h.etat === "mort" ? "" : html` checked`} /><span>${m.nomDe(h)}<small id="b-x-${h.id}"></small></span></label><label class="gain">Or gagné<input id="b-o-${h.id}" name="o-${h.id}" type="number" inputmode="numeric" min="0" max="99999" value="0" /></label></li>`)}</ul><p class="aide">Décoche un héros mort. N’indique que l’or pas encore ajouté à sa bourse. ${suite ? "Après une victoire, la suite s’enchaîne sans repos." : "Les survivants récupèrent PV, Esprit, sorts et talents."}</p><p class="erreur" id="erreur"></p><button class="hq-metal">Valider le bilan</button>${bouton("Annuler la quête", "annulerQuete", {}, { classe: "large sobre" })}</form>`,
      n ? vues.etendard(n) : "",
    );
    majBilan();
  },
  annulerQuete() {
    const retour = etat.quete.avant
      ? "Les héros retrouvent leur état du départ : PV, Esprit, or, XP, objets, sorts et talents."
      : "Les héros récupèrent PV, Esprit, sorts et talents.";
    confirmer("Annuler la quête ?", `Elle ne sera pas inscrite au carnet et ne comptera pas comme une partie. ${retour}`, "Annuler la quête", "annulerQueteOui", {}, "Continuer la quête");
  },
  annulerQueteOui() {
    modifier("Quête annulée", () => m.annulerQuete(etat));
    aller({ vue: "table" });
  },
  halte() {
    confirmer("Faire halte", "Le groupe récupère PV, Esprit, sorts et talents, et la quête suivante ne s’enchaîne plus.", "Faire halte", "halteOui");
  },
  halteOui() {
    modifier("Le groupe fait halte", () => {
      etat.enchaine = null;
      m.groupe(etat).filter((h) => h.etat !== "mort").forEach(m.reposer);
    });
  },
  repos() {
    confirmer("Repos du groupe", "Les héros en vie récupèrent PV, Esprit, sorts et talents.", "Se reposer", "reposOui");
  },
  reposOui() {
    modifier("Le groupe a récupéré", () => m.groupe(etat).filter((h) => h.etat !== "mort").forEach(m.reposer));
  },

  /* Groupe et fiche */
  composer() {
    const places = Object.keys(CLASSES).map((c) => [c, m.groupe(etat).find((h) => h.classe === c) || etat.heros.findLast((h) => h.classe === c && h.etat !== "mort")]);
    ouvrir(
      "Le groupe",
      html`<form data-submit="composer"><p>Jusqu’à quatre héros, une seule fois chaque classe.</p>${places.map(([c, h]) => html`<label class="case"><input id="g-${c}" type="checkbox" name="classes" value="${c}"${h && etat.groupe.includes(h.id) ? html` checked` : ""} />${h ? m.nomDe(h) : CLASSES[c].nom}<small>${h ? `${CLASSES[c].nom}, niveau ${m.niveau(h)}` : "nouveau, valeurs à recopier de sa carte"}</small></label>`)}<p class="erreur" id="erreur"></p><button class="hq-metal">Valider le groupe</button></form>`,
    );
  },
  modifier({ id }) {
    const h = H(id);
    const s = h.stats;
    ouvrirPour(
      h,
      "Modifier la fiche",
      html`<form data-submit="fiche" data-id="${id}"><label>Nom<input id="f-nom" name="nom" maxlength="24" value="${h.nom}" placeholder="${CLASSES[h.classe].nom}" autocomplete="off" /></label><div class="deux">${champ("or", h.or, { libelle: "Or", max: 999999, id: "f-or" })}${champ("xp", h.xp, { libelle: "XP à dépenser", max: 9999, id: "f-xp" })}</div>${s ? champsStats(s) : ""}<label>Notes<textarea id="f-notes" name="notes" rows="3" maxlength="3000">${h.notes}</textarea></label><button class="hq-metal">Enregistrer</button></form><h3>Portrait</h3><div class="deux">${bouton("Choisir une photo", "photo", { classe: h.classe })}${bouton("Portrait d’origine", "photoOrigine", { classe: h.classe }, { off: !photo(h.classe) })}</div>`,
    );
  },
  photo({ classe }) {
    $("photo").dataset.classe = classe;
    $("photo").click();
  },
  photoOrigine({ classe }) {
    poserPhoto(classe, null);
    fermer();
    afficher();
  },

  /* Carnet */
  campagne({ b }) {
    const x = B(b) ?? { id: b };
    ouvrir(BOITES[b] ?? x.nom, vues.parcours(etat, x));
  },
  boitesCampagne() {
    const dedans = c.enCampagne(collection, etat.boites);
    const boites = [...dedans, ...collection.filter((x) => !dedans.includes(x))];
    ouvrir(
      "Boîtes de la campagne",
      html`<form data-submit="boitesCampagne"><p>Coche celles à jouer dans cette campagne. Décocher une boîte n’efface pas ses quêtes jouées.</p>${boites.map((x) => html`<label class="case choix-boite"><input id="bc-${x.id}" type="checkbox" name="boites" value="${x.id}"${dedans.includes(x) ? html` checked` : ""} />${vues.boite(x, "petite")}<span>${c.nomDe(x)}</span></label>`)}<button class="hq-metal">Valider</button></form>`,
    );
  },
  boite({ b }) {
    ouvrir(c.nomDe(B(b)), vues.ficheBoite(etat, B(b), ui.volet));
  },
  voletBoite({ b, v }) {
    ui.volet = v;
    $("boite-volets").innerHTML = vues.voletsBoite(etat, B(b), v);
  },
  liaisonCampagne({ b }) {
    const dedans = etat.boites.includes(b);
    if (dedans) m.retirerBoite(etat, b);
    else m.ajouterBoite(etat, b);
    $("boite-campagne").innerHTML = vues.liaisonCampagne(etat, B(b));
    suivreCollection(dedans ? "Retirée de la campagne" : "Ajoutée à la campagne");
  },
  peindre(args) {
    const { b, cle, i } = args;
    c.peindre(B(b), cle, i);
    $("boite-volets").innerHTML = vues.voletsBoite(etat, B(b), ui.volet);
    suivreCollection(c.estPeinte(B(b), cle, i) ? "Peinte" : "À peindre");
    [...$("boite-volets").querySelectorAll(".coche")].find((x) => x.dataset.args === JSON.stringify(args))?.focus({ preventScroll: true });
  },
  partie({ b, d }) {
    c.jouer(collection, b, d);
    const n = B(b).parties;
    $("boite-parties").textContent = n;
    $("feuille").querySelector(".compte .pas").disabled = !n;
    suivreCollection(`${n} partie${n > 1 ? "s" : ""}`);
  },
  nouvelleBoite() {
    const absentes = c.absentes(collection);
    ouvrir(
      "Ajouter une boîte",
      html`${absentes.map((b) => bouton(html`<span class="boite petite"><img src="assets/boites/${b}.webp" alt="" /></span><b>${c.nomDe({ id: b })}</b>`, "ajouterBoite", { b }, { classe: "large choix" }))}${absentes.length ? html`<h3>Une autre</h3>` : ""}<form data-submit="boite"><label>Nom<input id="boite-nom" name="nom" maxlength="60" autocomplete="off" required /></label>${champ("quetes", 10, { libelle: "Nombre de quêtes", id: "boite-quetes" })}${vues.champPrix(null)}<button class="hq-metal">Ajouter à ma collection</button></form>`,
    );
  },
  ajouterBoite({ b }) {
    modifier(`${c.nomDe({ id: b })} ajoutée`, () => c.ajouter(collection, { id: b }));
    actions.boite({ b });
  },
  retirerBoite({ b }) {
    confirmer(`Retirer ${c.nomDe(B(b))} ?`, "Son prix, ses parties et ses figurines peintes seront effacés, et elle quitte la campagne. Les quêtes jouées restent au carnet.", "Retirer", "retirerBoiteOui", { b });
  },
  retirerBoiteOui({ b }) {
    modifier("Boîte retirée", () => {
      collection = collection.filter((x) => x.id !== b);
      m.retirerBoite(etat, b);
    });
  },
  compteRendu({ i }) {
    const l = etat.journal[i];
    ouvrir(l.titre, vues.compteRendu(l), QUETES[l.ref] ? vues.etendard(QUETES[l.ref].n) : "");
  },
  reglages() {
    ouvrir(
      "Réglages de campagne",
      html`<h3>Mort d’un héros</h3>${onglets(Object.entries(MODES).map(([v, x]) => [v, x.nom]), etat.mode, "mode")}<p>${MODES[etat.mode].texte}</p><h3>Progression</h3>${bouton("Règles de progression", "regles", {}, { classe: "large" })}${bouton("Repos du groupe", "repos", {}, { classe: "large", off: !!etat.quete })}<h3>Images en plus</h3><p class="aide">Facultatif : l’application est complète sans ces fichiers.</p>${vues.packs()}<h3>Remise à zéro</h3><p class="aide">Efface les héros, l’or et le carnet. L’application demande confirmation.</p>${bouton("Nouvelle campagne", "nouvelle", {}, { classe: "large danger" })}`,
    );
  },
  mode({ v }) {
    if (v === etat.mode) return;
    modifier(`Mode ${MODES[v].nom}`, () => (etat.mode = v));
    actions.reglages();
  },
  regles() {
    ouvrir(
      "Règles de progression",
      html`<div class="hq-recit"><p><b>Expérience.</b> Chaque héros survivant gagne 1 XP à sa première victoire sur une quête. Rejouer ou échouer ne rapporte rien.</p><p><b>Apprendre.</b> Un talent par héros entre deux quêtes : 1 XP au rang I, 3 au rang II, 5 au rang III. Ensuite, 3 XP et 50 PO par talent.</p><p><b>Préparer.</b> Un talent par rang, à changer librement en ville. Le rang III demande un rang I ou II de la même voie.</p><p><b>Utiliser.</b> Une fois par quête, sans dépenser d’action. Un seul talent ou relique par attaque, déplacement ou piège, pour tout le groupe. Un dé ne se relance jamais deux fois.</p><p><b>Dés ratés.</b> En attaque, tout dé sans crâne. En défense, tout dé sans bouclier blanc.</p><p><b>Avec l’iPad.</b> Applique les talents avant d’entrer le résultat dans l’application. Les jets de Zargon ne changent jamais.</p></div>`,
    );
  },
  nouvelle() {
    confirmer("Nouvelle campagne", "Tous les héros, l’or et les quêtes jouées repartent de zéro. Ta collection de boîtes reste. Exporte une copie avant si tu veux garder celle-ci.", "Tout recommencer", "nouvelleOui");
  },
  nouvelleOui() {
    modifier("Nouvelle campagne", () => (etat = { ...m.nouvelEtat(), boites: etat.boites }));
    aller({ vue: "table" });
  },
  exporter: exporterCampagne,
  async copier() {
    try {
      await navigator.clipboard.writeText(texteExport());
      noterExport("Texte de la sauvegarde copié.");
    } catch {
      $("copie").focus();
      $("copie").select();
    }
  },
  importer() {
    $("fichier").click();
  },
  async majApp() {
    try {
      if (maj.prete || (await versionPubliee())) return location.reload();
      direReseau(`HeroSheet ${VERSION} est à jour.`);
    } catch {
      direReseau("Vérification impossible sans réseau.");
    }
  },
  async sansIllustrations() {
    await illustrations.retirer();
    afficher();
    actions.reglages();
  },
  async sansTheme() {
    await theme.retirer();
    actualiserDecor();
    afficher();
    actions.reglages();
  },
  importerOui() {
    const { suivant, portraits, boites } = enAttente;
    modifier("Campagne importée", () => {
      etat = suivant;
      if (boites) collection = boites;
    });
    for (const c of Object.keys(CLASSES)) if (photoValide(portraits?.[c])) poserPhoto(c, portraits[c]);
    aller({ vue: "table", h: etat.groupe[0] });
  },
};

const champsStats = (s = { pv: "", esprit: "", atq: "", def: 2, dep: 2 }) =>
  html`<div class="deux">${champ("s-pv", s.pv, { libelle: "Points de Corps", min: 1, max: 20 })}${champ("s-esprit", s.esprit, { libelle: "Points d’Esprit", max: 20 })}${champ("s-atq", s.atq, { libelle: "Dés d’attaque", min: 1, max: 9 })}${champ("s-def", s.def, { libelle: "Dés de défense", max: 9 })}${champ("s-dep", s.dep, { libelle: "Dés de déplacement", min: 1, max: 4 })}</div>`;
const lireStats = (f) => Object.fromEntries(["pv", "esprit", "atq", "def", "dep"].map((c) => [c, +f.get("s-" + c)]));

// Titre montré seulement pour les quêtes déjà jouées et la prochaine, si elle est certaine (Delthrak laisse choisir son chemin).
const prochaineSure = (ref) => ref === etat.enchaine || (QUETES[ref]?.boite === "base" && ref === m.prochaineQuete(etat));
const titreConnu = (ref) => (prochaineSure(ref) || etat.journal.some((l) => l.ref === ref)) && QUETES[ref]?.titre;
const afficheDe = (ref) => vues.affiche(ref, ref ? titreConnu(ref) || `Quête ${QUETES[ref]?.n}` : "Autre quête", "h2", collection);

/* ---------- Formulaires ---------- */

const erreur = (t) => ($("erreur").textContent = t);

const formulaires = {
  depart(f) {
    const ref = f.get("ref") || (f.get("titre").trim() && m.refDeTitre(f.get("titre")));
    const equipe = f.getAll("equipe");
    if (!ref || ref === "libre:") return erreur("Donne un titre à la quête.");
    if (!equipe.length) return erreur("Choisis au moins un héros.");
    const boite = c.boiteDe(collection, ref);
    const titre = boite ? c.listeQuetes(boite).find((q) => q.ref === ref).titre : f.get("titre").trim();
    modifier("Quête commencée", () => m.commencer(etat, ref, titre, equipe, boite?.id));
    aller({ vue: "table" });
  },
  bilan(f) {
    const victoire = !!f.get("res");
    const lignes = etat.quete.equipe.map((id) => ({ id, vivant: f.has("v-" + id), or: +f.get("o-" + id) || 0 }));
    if (victoire && !lignes.some((l) => l.vivant)) return erreur("Une victoire demande au moins un survivant.");
    modifier(victoire ? "Victoire inscrite au carnet" : "Échec inscrit au carnet", () => {
      // Un héros mort mais coché est gracié (règle maison).
      for (const l of lignes) if (l.vivant && H(l.id).etat === "mort") m.reposer(H(l.id));
      c.jouer(collection, c.boiteDe(collection, etat.quete.ref)?.id);
      m.terminer(etat, victoire, lignes);
    });
    aller({ vue: victoire ? "table" : "lieu" });
  },
  acheter(f, { id, ref }) {
    const h = H(id);
    const prix = +f.get("prix");
    if (prix > h.or) return erreur(`Il manque ${prix - h.or} PO.`);
    modifier(`Acheté : ${OBJETS[ref].nom}`, () => m.acheter(etat, h, ref, prix));
  },
  or(f, { id }, choix) {
    const h = H(id);
    const n = +f.get("montant");
    if (choix === "plus") modifier(`+${n} PO`, () => (h.or += n));
    else if (n > h.or) erreur(`${m.nomDe(h)} n’a que ${h.or} PO.`);
    else if (choix === "moins") modifier(`−${n} PO`, () => (h.or -= n));
    else modifier(`${m.nomDe(H(choix))} reçoit ${n} PO`, () => m.donnerOr(h, H(choix), n));
  },
  boitesCampagne(f) {
    const choix = f.getAll("boites");
    modifier("Boîtes de la campagne choisies", () => (etat.boites = [...etat.boites.filter((b) => choix.includes(b)), ...choix.filter((b) => !etat.boites.includes(b))]));
  },
  boite(f) {
    const nom = f.get("nom").trim();
    const prix = c.lirePrix(f.get("prix"));
    if (!nom) return erreur("Donne un nom à la boîte.");
    if (prix === undefined) return erreur("Écris le prix comme ceci : 18,99.");
    modifier(`${nom} ajoutée`, () => c.ajouter(collection, { nom, quetes: +f.get("quetes"), prix }));
  },
  objetLibre(f, { id }) {
    const type = f.get("type");
    const o = { nom: f.get("nom").trim(), type, texte: f.get("texte").trim() };
    if (!o.nom) return;
    if (type !== "potion")
      for (const c of ["atq", "bonusAtq", "def", "pvMax"]) if (+f.get(c)) o[c] = +f.get(c);
    if (type === "arme") {
      o.emplacement = "main";
      o.atq ||= 1;
      if (f.has("distance")) o.distance = true;
    } else delete o.atq;
    modifier(`Au sac : ${o.nom}`, () => m.ajouterObjet(etat, H(id), o));
  },
  fiche(f, { id }) {
    const h = H(id);
    modifier("Fiche enregistrée", () => {
      h.nom = f.get("nom").trim();
      h.or = +f.get("or");
      h.xp = +f.get("xp");
      h.notes = f.get("notes");
      if (h.stats) {
        h.stats = lireStats(f);
        m.changerPv(h, 0);
        m.changerEsprit(h, 0);
      }
    });
  },
  composer(f) {
    const classes = f.getAll("classes");
    if (!classes.length || classes.length > m.MAX_GROUPE) return erreur(`Choisis entre 1 et ${m.MAX_GROUPE} héros.`);
    if (creerManquant(classes)) return;
    modifier("Groupe modifié", () => composerGroupe(classes));
  },
  creer(f, { classe }) {
    const classes = aCreer;
    const fini = !sansFiche(classes.filter((c) => c !== classe));
    modifier(`${CLASSES[classe].nom} créé`, () => {
      m.creerHeros(etat, classe, lireStats(f));
      if (fini) composerGroupe(classes);
    });
    creerManquant(classes);
  },
};
// Classes de Delthrak : leurs valeurs se recopient depuis la carte, l'une après l'autre.
let aCreer = [];
const sansFiche = (classes) => classes.find((c) => !CLASSES[c].stats && !etat.heros.some((h) => h.classe === c && h.etat !== "mort"));
function creerManquant(classes) {
  const neuf = sansFiche(classes);
  if (!neuf) return false;
  aCreer = classes;
  const nom = CLASSES[neuf].nom;
  ouvrir(
    nom,
    html`<form data-submit="creer" data-classe="${neuf}"><p>Recopie les valeurs de sa carte de personnage. Compte l’arme de départ dans les dés d’attaque.</p>${champsStats()}<button class="hq-metal">Créer ${/^[AEIOU]/.test(nom) ? "l’" : "le "}${nom}</button></form>`,
  );
  return true;
}
function composerGroupe(classes) {
  m.composer(
    etat,
    classes.map((c) => {
      const h =
        m.groupe(etat).find((x) => x.classe === c) ||
        etat.heros.findLast((x) => x.classe === c && x.etat !== "mort") ||
        m.creerHeros(etat, c);
      return h.id;
    }),
  );
}

function majBilan() {
  const f = new FormData($("feuille").querySelector("form"));
  const victoire = !!f.get("res");
  for (const id of etat.quete.equipe) {
    const h = H(id);
    const vivant = f.has("v-" + id);
    $("b-x-" + id).textContent = !vivant ? "mort, sans gain"
      : m.gainXp(etat, h, victoire, vivant) ? "+1 XP"
      : victoire ? "déjà réussie" : "0 XP";
    $("b-o-" + id).disabled = !vivant;
  }
}

const changements = {
  ecole: (el) => modifier("École de l’Elfe changée", () => (etat.ecoleElfe = el.value)),
  note(el) {
    etat.quete.note = el.value;
    enregistrer();
  },
  quete(el) {
    $("q-libre").hidden = el.value !== "";
    $("q-affiche").innerHTML = afficheDe(el.value);
  },
  bilan: majBilan,
  recherche: () => chercher(),
  // Gardé à chaque frappe : fermer la fenêtre sans quitter le champ ne perd rien.
  prixBoite(el) {
    const prix = c.lirePrix(el.value);
    erreur(prix === undefined ? "Écris le prix comme ceci : 18,99." : "");
    if (prix === undefined) return;
    B(el.dataset.b).prix = prix;
    suivreCollection();
  },
};
// La fenêtre de la boîte reste ouverte : seul l'écran derrière est réécrit.
function suivreCollection(libelle) {
  copieFaite = "";
  afficher();
  if (libelle) annoncer(libelle);
  enregistrer();
}

function chercher() {
  const q = $("recherche").value.trim();
  const plat = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/’/g, "'").toLowerCase();
  const { id } = $("resultats").dataset;
  const trouves = Object.entries(OBJETS).filter(([, x]) => (x.prix || q.length >= 3) && plat(x.nom).includes(plat(q)));
  $("resultats").innerHTML = html`${q ? bouton(html`${icone("plus")}Créer « ${q} »`, "objetLibre", { id, nom: q }, { classe: "large" }) : ""}<ul class="liste">${trouves.map(([ref, x]) => html`<li><div><b>${x.nom}</b><small>${vues.detailObjet(x)}</small></div>${bouton("Prendre", "ramasser", { id, ref }, { nom: `Prendre ${x.nom}` })}</li>`)}</ul>`;
}

/* ---------- Import, export, photos ---------- */

// Tout tient dans un fichier : héros, or, XP, sac, talents, quêtes jouées, réglages, collection et photos.
const texteExport = () =>
  JSON.stringify({ ...etat, exporte: etat.journal.length, collection, portraits: Object.fromEntries(Object.entries(photos).filter(([, u]) => u)) });
function noterExport(texte = "Sauvegarde exportée.") {
  etat.exporte = etat.journal.length;
  copieFaite = texte;
  fermer();
  afficher();
  enregistrer();
}

async function exporterCampagne() {
  const texte = texteExport();
  const d = new Date();
  const nom = `HeroSheet-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}.json`;
  const fichier = new File([texte], nom, { type: "application/json" });
  // Sur iPhone, la feuille de partage permet « Enregistrer dans Fichiers ».
  if (navigator.canShare?.({ files: [fichier] })) {
    try {
      await navigator.share({ files: [fichier] });
      return noterExport();
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(fichier);
  ouvrir(
    "Exporter la sauvegarde",
    html`<p>Télécharge le fichier, ou copie le texte dans une note.</p><a class="bouton hq-metal" href="${url}" download="${nom}">Télécharger ${nom}</a>${bouton("Copier le texte", "copier", {}, { classe: "large" })}<textarea id="copie" rows="4" readonly aria-label="Texte de la sauvegarde">${texte}</textarea>`,
  );
  $("feuille").querySelector("a").addEventListener("click", () => setTimeout(() => noterExport(), 300));
  $("feuille").addEventListener("close", () => setTimeout(() => URL.revokeObjectURL(url), 30000), { once: true });
}

// Les deux habillages sont indépendants et ne touchent jamais à la campagne.
async function habiller(module, pack, refuse) {
  try {
    await module.installer(pack);
    actualiserDecor();
    afficher();
    actions.reglages();
  } catch {
    ouvrir(refuse, html`<p>Le fichier est incomplet, ou ce téléphone manque de place pour le garder. Rien n’a changé.</p>`);
  }
}

let enAttente = null;
$("fichier").addEventListener("change", async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  try {
    const brut = JSON.parse(await f.text());
    if (theme.estTheme(brut)) return await habiller(theme, brut, "Thème refusé");
    if (illustrations.estPack(brut)) return await habiller(illustrations, brut, "Illustrations refusées");
    enAttente = { suivant: m.charger(brut), portraits: brut.portraits, boites: c.charger(brut.collection) };
    const n = enAttente.suivant.journal.length;
    confirmer("Importer cette campagne ?", `${m.groupe(enAttente.suivant).map(m.nomDe).join(", ")}. ${n} quête${n > 1 ? "s" : ""} au carnet. Elle remplace la campagne actuelle${enAttente.boites ? " et ta collection" : ""}. Le thème et les illustrations restent en place.`, "Importer", "importerOui");
  } catch {
    ouvrir("Import impossible", html`<p>Ce fichier n’est ni une sauvegarde, ni un thème, ni un pack d’illustrations lisible. Ta campagne actuelle n’a pas bougé.</p>`);
  }
});

$("photo").addEventListener("change", async (e) => {
  const f = e.target.files[0];
  const { classe } = e.target.dataset;
  e.target.value = "";
  if (!f) return;
  const url = URL.createObjectURL(f);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const cote = Math.min(img.naturalWidth, img.naturalHeight);
    const toile = document.createElement("canvas");
    toile.width = toile.height = 420;
    toile.getContext("2d").drawImage(img, (img.naturalWidth - cote) / 2, (img.naturalHeight - cote) / 2, cote, cote, 0, 0, 420, 420);
    if (!poserPhoto(classe, toile.toDataURL("image/jpeg", 0.85))) throw new Error("stockage");
    fermer();
    afficher();
  } catch {
    ouvrir("Photo refusée", html`<p>L’image est illisible, ou ce téléphone manque de place pour la garder.</p>`);
  } finally {
    URL.revokeObjectURL(url);
  }
});

/* ---------- Événements ---------- */

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-action]");
  if (b && !b.disabled) actions[b.dataset.action](JSON.parse(b.dataset.args));
  else if (e.target === $("feuille")) fermer(); // toucher le fond ferme la feuille
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const { submit, ...donnees } = e.target.dataset;
  formulaires[submit]?.(new FormData(e.target), donnees, e.submitter?.value);
});
document.addEventListener("change", (e) => {
  const el = e.target.closest("[data-change]");
  if (el) changements[el.dataset.change](e.target);
});
document.addEventListener("input", (e) => {
  if (e.target.dataset.input) changements[e.target.dataset.input](e.target);
});

// Balayage horizontal sur la fiche : héros suivant ou précédent.
let depart = null;
document.addEventListener("touchstart", (e) => {
  depart = e.touches.length === 1 && ui.vue === "heros" && !$("feuille").open ? e.touches[0] : null;
}, { passive: true });
document.addEventListener("touchend", (e) => {
  if (!depart) return;
  const x = e.changedTouches[0].clientX - depart.clientX;
  const y = e.changedTouches[0].clientY - depart.clientY;
  depart = null;
  if (Math.abs(x) < 70 || Math.abs(x) < 2.5 * Math.abs(y)) return;
  const n = etat.groupe.length;
  actions.heros({ id: etat.groupe[(etat.groupe.indexOf(ui.h) + (x < 0 ? 1 : n - 1)) % n] });
});

/* ---------- Démarrage ---------- */

let reseau = "";
function direReseau(t) {
  reseau = t;
  if ($("reseau")) $("reseau").textContent = t;
}
// Mises à jour automatiques. Le navigateur installe la nouvelle version à chaque lancement ;
// la page se recharge ensuite si personne n'a encore touché l'écran, sinon en passant en arrière-plan.
// Ne pas appeler registration.update() : dans WebKit, recharger ensuite bloque les mises à jour suivantes.
const maj = { touche: false, prete: false };
const libre = () => !$("feuille").open && !document.activeElement?.matches("input, textarea");
// Vrai si le site propose une autre version que celle gardée hors ligne.
async function versionPubliee() {
  const sw = await (await fetch("./sw.js", { cache: "no-store" })).text();
  const v = /VERSION = "(\w+)"/.exec(sw)?.[1];
  return !!v && !(await caches.keys()).some((k) => k.endsWith("-" + v));
}
async function horsLigne() {
  try {
    const sw = navigator.serviceWorker;
    let precedent = sw.controller; // vide à la toute première ouverture : rien à remplacer
    addEventListener("pointerdown", () => (maj.touche = true), { capture: true });
    sw.addEventListener("controllerchange", () => {
      if (precedent) maj.prete = true;
      precedent = sw.controller;
      if (maj.prete && !maj.touche && libre()) location.reload();
      else if (maj.prete) direReseau("Nouvelle version prête. Elle s’ouvrira à ton retour dans l’app.");
    });
    document.addEventListener("visibilitychange", async () => {
      if (document.hidden) return maj.prete && libre() && location.reload();
      // Retour dans l'app : iOS la réaffiche sans la relancer, il faut donc vérifier ici aussi.
      maj.touche = false;
      const autre = maj.prete || (await versionPubliee().catch(() => false));
      if (autre && !maj.touche && libre()) location.reload();
    });
    const reg = await sw.register("./sw.js");
    reg.addEventListener("updatefound", () => sw.controller && direReseau("Mise à jour en cours…"));
    await sw.ready;
    direReseau("Prêt hors ligne.");
  } catch {
    direReseau("Hors ligne indisponible ici.");
  }
}

// L'habillage est relu d'abord, sinon l'écran par défaut apparaîtrait un instant à chaque ouverture.
let montre = false;
function montrer() {
  actualiserDecor();
  afficher();
  montre = true;
}
const delai = setTimeout(montrer, 800);
Promise.all([theme.retrouver(), illustrations.retrouver()]).then(([a, b]) => {
  clearTimeout(delai);
  if (!montre || a || b) montrer();
});
if (illisible) ouvrir("Sauvegarde illisible", html`<p>La campagne enregistrée n’a pas pu être relue. Une copie est gardée sur cet appareil et une campagne vierge est affichée. Importe ta dernière copie depuis le Carnet.</p>`);
navigator.storage?.persist?.().catch(() => {});
if ("serviceWorker" in navigator) horsLigne();
else direReseau("Hors ligne indisponible ici.");
