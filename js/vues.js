// Écrans. Chaque fonction reçoit l'état et renvoie du HTML, sans rien modifier.
import { CLASSES, PERSOS, OBJETS, SORTS, ECOLES, MAGIES, MODES, QUETES, BOITES, EMPLACEMENTS } from "./donnees.js";
import { TALENTS } from "./talents.js";
import * as m from "./etat.js";
import * as c from "./collection.js";
import { VERSION, PUBLIEE } from "./version.js";
import { PIECE, html, icone, dessin, bouton, onglets } from "./ui.js";
import { actives, blason, imageDe, imageRelique, imageTalent } from "./illustrations.js";
import * as theme from "./theme-local.mjs";

const ROMAINS = "I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI".split(" ");
const des = (n) => `${n} dé${n > 1 ? "s" : ""}`;
export const signe = (n) => (n > 0 ? "+" + n : String(n));
export const mort = (h) => (PERSOS[h.perso].f ? "morte" : "mort");

// Ordre des images : photo du joueur, thème importé, portrait de l'application.
// vue : table (carte), fiche (bannière) ou medaillon.
export function portrait(h, photo, vue) {
  const perso = photo(h.perso);
  const decor = h.perso === h.classe && theme.imageTheme(`${h.classe}-${vue}`); // le thème ne connaît que les héros de base
  const origine = perso ? "photo" : decor ? "decor" : "figure";
  return html`<img class="hq-visuel ${vue} ${origine}" src="${perso || decor || `assets/heros/${h.perso}-${vue}.webp`}" alt="" decoding="sync" />`;
}

const vignette = (src) => (src ? html`<img class="vignette${src.startsWith("assets/icones/") ? " dessin" : ""}" src="${src}" alt="" />` : "");
// Petite image d'un objet ou d'un sort dans un bouton, ou la fiole pour une potion créée à la main.
export const iconeObjet = (o) => (imageDe(o.ref) ? html`<img class="ic dessin" src="${imageDe(o.ref)}" alt="" />` : o.ref ? "" : icone("potion"));
const ruban = (h, balise = "span") => {
  const nom = m.nomDe(h);
  const classe = `hq-nom${nom.length > 12 ? " long" : ""}`;
  return balise === "h1" ? html`<h1 class="${classe}">${nom}</h1>` : balise === "h2" ? html`<h2 class="${classe}">${nom}</h2>` : html`<span class="${classe}">${nom}</span>`;
};
// Valeur actuelle, en rouge dès qu'elle est sous son maximum.
// Face de dé : crâne en attaque, lion en défense, dé rouge en déplacement.
const de = (face, alt = "") => html`<img class="de" src="assets/des/${face}.webp" alt="${alt}" />`;
// « 2 » suivi du dé, lu « 2 dés d’attaque » par VoiceOver.
const jet = (n, face, sens) => html`<span class="jet">${n} ${de(face, `dé${/[2-9]/.test(n) ? "s" : ""} ${sens}`)}</span>`;
// « 50 » suivi de la pièce, lu « 50 PO ».
export const somme = (n) => html`<span class="jet">${n} <img class="piece" src="assets/piece.webp" alt="PO" /></span>`;
export const reste = (n, max) => html`<b class="reste${n < max ? " perdu" : ""}">${n}</b>`;
const segments = (n, plein) =>
  html`<span class="hq-segments" aria-hidden="true">${Array.from({ length: n }, (_, i) => html`<i class="${i < plein ? "plein" : ""}"></i>`)}</span>`;

// Décors posés en haut des fenêtres.
export const entete = (h, photo) =>
  html`<div class="ornement c-${h.classe}" aria-hidden="true">${portrait(h, photo, "medaillon")}${ruban(h)}</div>`;
export const etendard = (n) =>
  html`<span class="etendard" aria-hidden="true"><small>Quête</small><b>${ROMAINS[n - 1]}</b></span>`;

/* ---------- Cadre ---------- */

export const nav = (etat, vue) =>
  [
    ["table", dessin("profil"), "Groupe"],
    ["heros", dessin("heaume"), "Héros"],
    ["lieu", dessin(etat.quete ? "avis" : "ville"), etat.quete ? "Quête" : "Ville"],
    ["carnet", dessin("parchemin"), "Carnet"],
  ].map(([v, i, t]) =>
    html`<button type="button" data-action="vue" data-args="${JSON.stringify({ v })}"${v === vue ? html` aria-current="page"` : ""}>${i}${t}</button>`);

/* ---------- Groupe ---------- */

const pas = (h, cle, d, max, sujet) =>
  bouton(icone(d > 0 ? "plus" : "moins"), cle, { id: h.id, d }, {
    classe: "pas",
    off: h.etat === "mort" || h[cle] + d < 0 || h[cle] + d > max,
    nom: `${m.nomDe(h)}, ${d > 0 ? "rendre" : "retirer"} 1 ${sujet}`,
  });

function alerte(etat, h) {
  const bloc = (texte, ...boutons) =>
    html`<div class="alerte"><p>${icone("crane")}${texte}</p>${boutons.length ? html`<div>${boutons}</div>` : ""}</div>`;
  if (h.etat === "mort")
    return etat.quete ? bloc(`Héros ${mort(h)}`) : bloc(`Héros ${mort(h)}`, bouton("Que faire ?", "mortEnVille", { id: h.id }));
  if (h.etat === "ko")
    return bloc(
      h.crane ? "À l’article de la mort" : "Hors-combat",
      etat.mode === "saga"
        ? bouton("Se relève à 1 PV", "pv", { id: h.id, d: 1 })
        : bouton(h.crane ? "Son tour : mort" : "Début de son tour", "tourKo", { id: h.id }),
      bouton("Soigner", "zero", { id: h.id }),
    );
  if (h.pv === 0 && m.enQuete(etat, h)) return bloc("Tombé à 0 PV", bouton("Décider", "zero", { id: h.id }));
  return "";
}

function carteHeros(etat, h, photo) {
  const c = m.combat(h);
  const max = m.pvMax(h);
  const engage = m.enQuete(etat, h);
  const tombe = h.etat === "mort";
  const alarme = tombe && etat.quete ? "" : alerte(etat, h);
  const sorts = m.sortsDe(etat, h).length;
  const prets = h.prepares.filter((k) => k !== null);
  const restants = prets.filter((k) => !h.utilises.includes(k)).length;
  const esprit = reste(h.esprit, m.espritMax(h));
  const puce = (i, t, o, nom) => bouton(html`${i}<span>${t}</span>`, "ouvrir", { id: h.id, o }, { classe: "puce", nom });
  const ressources = [
    puce(dessin("esprit"), sorts || prets.length ? esprit : html`Esprit ${esprit}`, "fiche", `Esprit ${h.esprit} sur ${m.espritMax(h)}`),
    sorts > 0 && puce(dessin("rune"), sorts - h.lances.length, "sorts", `Sorts disponibles : ${sorts - h.lances.length} sur ${sorts}`),
    prets.length > 0 && puce(dessin("talents"), restants, "fiche", `Talents disponibles : ${restants} sur ${prets.length}`),
  ];
  const vie = html`<div class="valeur${max > 9 ? " large-pv" : ""}"><span role="img" aria-label="${h.pv} PV sur ${max}">${icone("coeur")}<span>${reste(h.pv, max)}/${max}</span></span>${segments(max, h.pv)}</div>`;
  return html`<article class="hq-carte c-${h.classe}${(etat.quete && !engage) || tombe || h.etat === "ko" ? " eteint" : ""}">
    ${bouton(portrait(h, photo, "table"), "ouvrir", { id: h.id, o: "fiche" }, { classe: "vers-fiche", nom: `Fiche de ${m.nomDe(h)}` })}
    ${engage && !tombe ? puceEtats(h) : ""}
    ${ruban(h, "h2")}
    ${
      tombe
        ? html`<div class="hq-jauge tombe">${vie}<b>${mort(h).replace("m", "M")}</b></div>`
        : html`<div class="hq-jauge">${pas(h, "pv", -1, max, "PV")}${vie}${pas(h, "pv", 1, max, "PV")}</div>`
    }
    ${
      alarme ||
      html`<div class="hq-des" role="img" aria-label="Attaque ${des(c.atq)}, défense ${des(c.def)}, déplacement ${des(c.dep)}"><span>${de("crane")}${c.atq}</span><span>${de("lion")}${c.def}</span><span>${de("rouge")}${c.dep}${c.cases ? signe(c.cases) : ""}</span></div>
      <div class="ressources">${etat.quete && !engage ? html`<small>Ne participe pas</small>` : ressources}</div>`
    }
  </article>`;
}
function puceEtats(h) {
  const actifs = [h.venin && "Venin", h.immobilise && "Immobilisé", h.rejetons && `Rejetons ×${h.rejetons}`].filter(Boolean);
  return bouton(html`<span>${icone(actifs.length ? "goutte" : "plus")}${actifs.join(", ") || "État"}</span>`, "etats", { id: h.id }, { classe: "etats" + (actifs.length ? " mal" : ""), nom: `États de ${m.nomDe(h)}${actifs.length ? " : " + actifs.join(", ") : ""}` });
}

export function table(etat, { photo }) {
  const g = m.groupe(etat);
  const engages = etat.quete ? g.filter((h) => m.enQuete(etat, h)) : g;
  const debout = engages.filter((h) => h.etat !== "mort").length;
  const perdu = etat.quete && engages.every((h) => h.etat !== "ok");
  const compte = debout === engages.length ? `${debout} héros` : debout ? `${debout} survivant${debout > 1 ? "s" : ""}` : "Aucun survivant";
  return html`<div class="ligne titre-page"><h1 class="hq-titre">La compagnie</h1><small>${compte}<span class="version">v${VERSION}</span></small></div>${
    perdu ? html`<p class="bandeau">Plus aucun héros debout : la quête est perdue.</p>` : ""
  }<div class="hq-groupe">${g.map((h) => carteHeros(etat, h, photo))}</div>${
    etat.quete
      ? bouton("Terminer la quête", "bilan", {}, { classe: "hq-action" })
      : bouton(etat.enchaine ? "Continuer vers la quête suivante" : "Partir en quête", "depart", {}, { classe: "hq-action" })
  }`;
}

/* ---------- Héros ---------- */

const enVie = (h) => html`${icone("coeur")}<span>${reste(h.pv, m.pvMax(h))}/${m.pvMax(h)}</span>`;
export const bande = (etat, actif, photo, sous = enVie, dit = (h) => `${h.pv} PV sur ${m.pvMax(h)}`) =>
  html`<div class="hq-bande">${m.groupe(etat).map((h) =>
    bouton(html`${portrait(h, photo, "medaillon")}<span>${sous(h)}</span>`, "heros", { id: h.id }, { appuye: h.id === actif.id, nom: `${m.nomDe(h)}, ${dit(h)}` }))}</div>`;

export function heros(etat, { h, onglet, voie, photo }) {
  const choix = [
    ["fiche", html`${dessin("fiche")}Fiche`],
    ["sac", html`${dessin("sac")}Sac`],
    ...(m.ecolesDe(etat, h).length ? [["sorts", html`${dessin("rune")}Sorts`]] : []),
    ["talents", html`${dessin("talents")}${TALENTS[h.classe] ? "Talents" : "Capacités"}`],
  ];
  const o = choix.some(([v]) => v === onglet) ? onglet : "fiche";
  const ecu = blason(h.classe);
  return html`${bande(etat, h, photo)}
    <article class="hq-fiche c-${h.classe}">
      <div class="banniere">${portrait(h, photo, "fiche")}<div class="enseigne">${ruban(h, "h1")}${bouton(icone("plume"), "modifier", { id: h.id }, { classe: "discret", nom: `Modifier la fiche de ${m.nomDe(h)}` })}</div>
        <p class="niveau">${ecu ? html`<img src="${ecu}" alt="" />` : ""}${h.nom ? PERSOS[h.perso].nom + ", niveau\u00a0" : "Niveau\u00a0"}${m.niveau(h)}</p>
        <div class="avoir">${bouton(html`${PIECE}${h.or} PO`, "or", { id: h.id }, { classe: "lien", off: h.etat === "mort", nom: `Bourse, ${h.or} PO` })}${bouton(html`${icone("etoile")}${h.xp} XP`, "onglet", { v: "talents" }, { classe: "lien xp", nom: `${h.xp} XP, voir les talents` })}</div>${m.enQuete(etat, h) && h.etat !== "mort" ? puceEtats(h) : ""}</div>
      ${onglets(choix, o, "onglet")}
      <div class="volet">${{ fiche, sac, sorts, talents }[o](etat, h, voie)}</div>
    </article>`;
}

const jauge = (h, cle, nom, max) =>
  html`<div class="jauge ${cle}"><span>${cle === "pv" ? icone("coeur") : dessin("esprit")}${nom}${segments(max, h[cle])}</span>${pas(h, cle, -1, max, cle === "pv" ? "PV" : "point d’Esprit")}<b role="img" aria-label="${h[cle]} sur ${max}">${reste(h[cle], max)}${cle === "pv" ? ` / ${max}` : ""}</b>${pas(h, cle, 1, max, cle === "pv" ? "PV" : "point d’Esprit")}</div>`;

function tableDes(h) {
  const c = m.combat(h);
  const nombre = (n, face) => html`<dd class="nombre"><b>${n}</b>${de(face, n > 1 ? "dés" : "dé")}</dd>`;
  return html`<dl class="trio"><div><dt>Attaque</dt>${nombre(c.atq, "crane")}</div><div><dt>Défense</dt>${nombre(c.def, "lion")}</div><div><dt>Déplacement</dt>${nombre(c.dep, "rouge")}${c.cases ? html`<dd><small>${signe(c.cases)} cases</small></dd>` : ""}</div></dl>`;
}

const rangee = (titre, texte, actions, classe = "", image) =>
  html`<li class="${classe}">${vignette(image)}<div><b>${titre}</b>${texte ? html`<small>${texte}</small>` : ""}</div><span class="actions">${actions}</span></li>`;

const traits = (arme) => {
  const t = arme?.traits || (arme?.distance ? ["À distance"] : []);
  return t.length ? enPhrase(t) : "";
};
// Ligne à points de conduite qui mène à un onglet.
const conduite = (titre, valeur, v, detail) =>
  html`<li>${bouton(html`<span>${titre}</span><i></i><b>${valeur}${detail ? html`<small>${detail}</small>` : ""}</b>${icone("suite")}`, "onglet", { v })}</li>`;

function fiche(etat, h) {
  const actif = m.enQuete(etat, h) && h.etat !== "mort";
  const prets = h.prepares.filter((k) => k !== null);
  const mission = TALENTS[h.classe]?.mission;
  const { arme } = m.combat(h);
  const sorts = m.sortsDe(etat, h).length;
  const armure = h.sac.filter((o) => o.equipe).map(m.infos).filter((x) => x.emplacement !== "main" && (x.emplacement || x.def)).map((x) => x.nom);
  return html`${jauge(h, "pv", "Corps", m.pvMax(h))}${jauge(h, "esprit", "Esprit", m.espritMax(h))}${alerte(etat, h)}${tableDes(h)}
    <ul class="conduites">${conduite("Arme", arme?.nom || "Mains nues", "sac", traits(arme))}${conduite("Armure", armure.join(", ") || "Aucune", "sac")}${
      sorts ? conduite("Sorts disponibles", sorts - h.lances.length, "sorts") : ""
    }${TALENTS[h.classe] ? conduite("Talents préparés", prets.length, "talents") : conduite("Capacités", CLASSES[h.classe].capacites.length, "talents")}</ul>${
      prets.length || h.relique
        ? html`<ul class="liste">${prets.map((k) => {
            const t = m.talent(h, k);
            const use = h.utilises.includes(k);
            return rangee(t.nom, t.effet, bouton(use ? html`${icone("ok")}Utilisé` : "Utiliser", "talent", { id: h.id, k }, { off: !actif, appuye: use }), use ? "fait" : "", imageTalent(h.classe, k));
          })}${h.relique ? rangee(mission.relique, mission.effet, bouton(h.reliqueUtilisee ? html`${icone("ok")}Utilisée` : "Utiliser", "relique", { id: h.id }, { off: !actif, appuye: h.reliqueUtilisee }), h.reliqueUtilisee ? "fait" : "", imageRelique(h.classe)) : ""}</ul>`
        : ""
    }${h.notes ? html`<h2>Notes</h2><p class="hq-recit notes">${h.notes}</p>` : ""}`;
}

// « Arme, 1 [crâne], peut être lancée »
const enPhrase = (t) => html`${t.map((x, i) => html`${i ? ", " : ""}${i && typeof x === "string" ? x[0].toLowerCase() + x.slice(1) : x}`)}`;

export function detailObjet(x) {
  const bonus = [
    x.emplacement && EMPLACEMENTS[x.emplacement],
    x.emplacement === "main" && x.atq && jet(x.atq, "crane", "d’attaque"),
    x.bonusAtq && html`${jet(signe(x.bonusAtq), "crane", "d’attaque")} au contact`,
    x.def && jet(signe(x.def), "lion", "de défense"),
    x.pvMax && `${signe(x.pvMax)} PV max`,
    x.espritMax && `${signe(x.espritMax)} Esprit max`,
    x.cases && `${signe(x.cases)} cases`,
    x.des && html`${jet(x.des, "rouge", "de déplacement")} au plus`,
    ...(x.traits || (x.distance ? ["À distance"] : [])),
    x.pour && `${CLASSES[x.pour].nom} seulement`,
    x.valeur && html`Vaut ${somme(x.valeur)}`,
  ].filter(Boolean);
  return bonus.length ? enPhrase(bonus) : "";
}
// Caractéristiques puis texte de la carte, ou "" pour un objet sans rien.
export function description(x) {
  const detail = detailObjet(x);
  return detail && x.texte ? html`${detail}. ${x.texte}` : detail || x.texte || "";
}

// Bouton d'un pouvoir : une fois par quête, ou une seule fois pour les objets qui se consomment.
function pouvoir(etat, h, o, x) {
  const arg = { id: h.id, o: o.id };
  const inerte = h.etat === "mort" || (x.effet === "resurrection" ? !m.groupe(etat).some((y) => y.etat === "mort") : !m.enQuete(etat, h));
  if (x.unique) return bouton("Utiliser", "utiliserObjet", arg, { off: inerte });
  if (!x.parQuete || (m.equipable(x) && !o.equipe)) return "";
  return bouton(o.utilise ? html`${icone("ok")}Utilisé` : "Utiliser", "utiliserObjet", arg, { off: inerte, appuye: !!o.utilise });
}

// Fenêtre « Trouvaille » : les artefacts de chaque boîte restent repliés tant qu'on ne les demande pas.
const plat = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/’/g, "'").toLowerCase();
export function trouvailles(id, q) {
  const prendre = ([ref, x]) => html`<li>${vignette(imageDe(ref))}<div><b>${x.nom}</b><small>${description(x)}</small></div>${bouton("Prendre", "ramasser", { id, ref }, { nom: `Prendre ${x.nom}` })}</li>`;
  const tous = Object.entries(OBJETS);
  if (q)
    return html`${bouton(html`${icone("plus")}Créer « ${q} »`, "objetLibre", { id, nom: q }, { classe: "large" })}<ul class="liste">${tous.filter(([, x]) => (x.prix || q.length >= 3) && plat(x.nom).includes(plat(q))).map(prendre)}</ul>`;
  const coffres = Object.entries(BOITES)
    .map(([b, nom]) => [nom, tous.filter(([, x]) => x.type === "artefact" && x.boite === b).sort(([, x], [, y]) => x.nom.localeCompare(y.nom, "fr"))])
    .filter(([, l]) => l.length);
  return html`<h3>Artefacts</h3>${coffres.map(([nom, l]) => html`<details><summary>${nom}<small>${l.length} artefacts</small>${icone("suite")}</summary><ul class="liste">${l.map(prendre)}</ul></details>`)}<h3>Équipement et potions</h3><ul class="liste">${tous.filter(([, x]) => x.prix).map(prendre)}</ul>`;
}

function sac(etat, h) {
  const objets = h.sac.map((o) => [o, m.infos(o)]).sort(([a], [b]) => b.equipe - a.equipe);
  return html`${tableDes(h)}<div class="bourse">${PIECE}<b>${h.or}</b> pièces d’or${bouton("Gérer", "or", { id: h.id }, { off: h.etat === "mort" })}</div>${h.etat === "mort" ? "" : html`<div class="cote-a-cote">${m.vivants(etat, h).length ? bouton("Échanger", "echanger", { id: h.id }) : ""}${m.enVille(etat) ? bouton("Revendre", "revendre", { id: h.id }) : ""}</div>`}${
    objets.length
      ? html`<ul class="liste">${objets.map(([o, x]) => {
          const action =
            x.type === "potion" ? bouton("Boire", "boire", { id: h.id, o: o.id }, { off: h.etat === "mort" })
            : m.equipable(x) ? (m.autorise(h, x) ? bouton(o.equipe ? html`${icone("ok")}Équipé` : "Équiper", "equiper", { id: h.id, o: o.id }, { appuye: o.equipe }) : html`<small>Transporte seulement</small>`)
            : "";
          return rangee(x.nom, description(x), html`${action}${pouvoir(etat, h, o, x)}${bouton(icone("suite"), "objet", { id: h.id, o: o.id }, { classe: "discret", nom: `Options pour ${x.nom}` })}`, o.equipe ? "porte" : "", imageDe(o.ref));
        })}</ul>`
      : html`<p class="vide">Le sac est vide.</p>`
  }${bouton(html`${icone("plus")}Ajouter une trouvaille`, "trouvaille", { id: h.id }, { classe: "large" })}`;
}

// Objets d'un héros, ceux qu'il porte en premier ou en dernier.
const rangement = (h, sens) => h.sac.map((o) => [o, m.infos(o)]).sort(([a], [b]) => sens * (a.equipe - b.equipe));
const coche = (o) => (o.equipe ? html` ${icone("ok")}<span class="lecteur">, équipé</span>` : "");

// Fenêtre « Échanger » : les deux sacs côte à côte, un objet touché change de sac.
export function troc(h, v, autres, photo) {
  const cote = (de, vers) => html`<section class="c-${de.classe}"><h3>${m.nomDe(de)}</h3>${
    de.sac.length
      ? rangement(de, -1).map(([o, x]) => bouton(
          html`${o.ref ? iconeObjet(o) : ""}<span><b>${x.nom}${coche(o)}</b><small>${m.equipable(x) && !m.autorise(vers, x) ? `Interdit : ${m.nomDe(vers)}` : detailObjet(x)}</small></span>`,
          "passer", { id: h.id, avec: v.id, de: de.id, vers: vers.id, o: o.id }, { classe: o.equipe ? "porte" : "" }))
      : html`<p class="vide">Sac vide</p>`
  }</section>`;
  return html`${autres.length > 1 ? html`<div class="hq-bande" role="group" aria-label="Échanger avec">${autres.map((a) => bouton(portrait(a, photo, "medaillon"), "echanger", { id: h.id, avec: a.id }, { appuye: a === v, nom: `Avec ${m.nomDe(a)}` }))}</div>` : ""}<p class="aide centre">Touche un objet pour le passer à l’autre.</p><div class="troc">${cote(h, v)}${cote(v, h)}</div>`;
}

// Onglet « Revendre » : ce que l'armurerie reprend au héros.
function revente(h) {
  const reprises = rangement(h, 1).filter(([, x]) => m.prixRevente(x));
  return html`<p class="aide">Moitié du prix d’achat. Les artefacts et les potions de Delthrak ne se revendent pas.</p>${
    reprises.length
      ? html`<ul class="liste">${reprises.map(([o, x]) => rangee(html`${x.nom}${coche(o)}`, description(x), bouton(html`${m.prixRevente(x)} ${PIECE}`, "vendre", { id: h.id, o: o.id }, { off: h.etat === "mort", nom: `Revendre ${x.nom} pour ${m.prixRevente(x)} PO` }), "", imageDe(o.ref)))}</ul>`
      : html`<p class="vide">${m.nomDe(h)} n’a rien à revendre.</p>`
  }`;
}

// L'Elfe prend une école, l'Enchanteur garde les trois autres : le choix se fait chez l'un comme chez l'autre.
function choixEcole(etat, h) {
  const elfe = h.classe === "elfe";
  if (etat.quete || etat.enchaine || !(elfe || h.classe === "enchanteur")) return "";
  const miennes = m.ecolesDe(etat, h);
  return html`<div class="onglets" role="group" aria-label="Écoles de magie">${Object.entries(ECOLES).map(([e, nom]) => bouton(nom, "ecole", { e }, { appuye: miennes.includes(e), off: !elfe && !miennes.includes(e) }))}</div><p class="aide">${elfe ? "Touche ton école de magie. L’Enchanteur prend les trois autres." : "Tes trois écoles sont en rouge. Touche celle que tu laisses à l’Elfe."}</p>`;
}

function sorts(etat, h) {
  const actif = m.enQuete(etat, h) && h.etat !== "mort";
  return html`${choixEcole(etat, h)}${m.ecolesDe(etat, h).map((e) => html`<h2 class="ecole-${e}">${MAGIES[e]}</h2><ul class="liste">${Object.keys(SORTS).filter((s) => SORTS[s].ecole === e).map((s) => {
    const fait = h.lances.includes(s);
    return rangee(SORTS[s].nom, SORTS[s].texte, bouton(fait ? html`${icone("ok")}Lancé` : "Lancer", "sort", { id: h.id, s }, { off: !actif, appuye: fait }), fait ? "fait" : "", imageDe(s));
  })}</ul>`)}<p class="aide">Chaque sort se lance une fois par quête. La carte fait foi pour le détail.</p>`;
}

function talents(etat, h, voie) {
  const T = TALENTS[h.classe];
  if (!T) return html`<h2>Capacités de sa carte</h2><ul class="liste">${CLASSES[h.classe].capacites.map(([nom, texte], k) => rangee(nom, texte, "", "", imageTalent(h.classe, k)))}</ul><p class="aide">Ses talents maison restent à écrire. Ses XP sont comptés en attendant.</p>`;
  const prix = m.cout(h);
  const v = T.voies[voie];
  return html`<p class="bourse">${icone("etoile")}<b>${h.xp}</b> XP à dépenser</p>
    ${onglets(T.voies.map((x, i) => [i, x.nom]), voie, "voie")}
    <h2>${v.but}</h2><div class="cartes">${v.talents.map(([nom, effet], r) => {
      const k = voie * 3 + r;
      const appris = h.talents.includes(k);
      const pret = h.prepares[r] === k;
      const frein = appris ? "" : m.obstacle(etat, h, k);
      return html`<article class="carte${pret ? " prete" : ""}${appris || !frein ? "" : " fermee"}">${vignette(imageTalent(h.classe, k))}<h3>${nom}<small> - Rang ${ROMAINS[r]}</small></h3><p>${effet}</p>${
        appris ? bouton(pret ? icone("ok") : html`<i></i>`, "preparer", { id: h.id, k }, { classe: "coche", off: !!etat.quete, appuye: pret, nom: `${nom}, préparé` })
        : frein ? html`<small class="frein">${icone("cadenas")}${frein}</small>`
        : bouton(`Apprendre pour ${prix.xp} XP${prix.or ? ` et ${prix.or} PO` : ""}`, "apprendre", { id: h.id, k }, { classe: "appel" })
      }</article>`;
    })}</div>${missionDe(etat, h)}`;
}

function missionDe(etat, h) {
  const q = TALENTS[h.classe]?.mission;
  if (!q) return "";
  const possible = m.enQuete(etat, h) && h.etat !== "mort" && h.talents.length > 0;
  return html`<article class="mission">${vignette(imageRelique(h.classe))}<small>Quête de classe, ${m.nomDe(h)}</small><h3>${q.nom}</h3><p>${q.but} Il faut aussi remporter la quête en vie.</p><p><b>${q.relique}</b>. ${q.effet}</p>${
    h.relique ? html`<small>${icone("ok")} Relique obtenue</small>`
    : possible ? bouton(h.mission ? html`${icone("ok")}Objectif rempli` : "Valider l’objectif", "mission", { id: h.id }, { appuye: h.mission })
    : html`<small>${h.talents.length ? "À valider pendant une quête." : "Ouverte après le premier talent."}</small>`
  }</article>`;
}

/* ---------- Ville et quête ---------- */

export function lieu(etat, ui) {
  return etat.quete ? quete(etat, ui) : ville(etat, ui);
}

const couverture = (boite) => `assets/campagnes/${boite}.webp`;
// Affiche d'une quête : décor de la campagne, étendard au numéro de la quête, titre.
export function affiche(ref, titre, balise = "h2", boites = []) {
  const q = QUETES[ref];
  const maison = !q && c.boiteDe(boites, ref); // boîte ajoutée à la main
  if (q?.sansTitre) titre = `Quête ${q.n}`;
  if (maison) titre = `Quête ${c.listeQuetes(maison).find((x) => x.ref === ref).n}`;
  const decor = q?.sansTitre ? "" : theme.imageTheme(q?.boite === "delthrak" ? "delthrak" : "depart");
  return html`<div class="affiche"><img src="${decor || couverture(q?.boite ?? "base")}" alt="" />${q && !q.sansTitre ? etendard(q.n) : ""}</div><div class="hq-recit">${balise === "h1" ? html`<h1>${titre}</h1>` : html`<h2>${titre}</h2>`}</div><p class="campagne">${q ? BOITES[q.boite] : maison ? maison.nom : "Quête libre"}${q ? html`<small>${q.sansTitre ? `${toutes(q.boite).length} quêtes` : `Quête ${q.n} sur ${toutes(q.boite).length}`}</small>` : ""}</p>`;
}
const toutes = (boite) => Object.entries(QUETES).filter(([, q]) => q.boite === boite);

function quete(etat, { collection: boites } = {}) {
  const q = QUETES[etat.quete.ref];
  const engages = m.groupe(etat).filter((h) => m.enQuete(etat, h));
  const note = theme.imageTheme("note");
  return html`<article class="hq-fiche volet">${affiche(etat.quete.ref, etat.quete.titre, "h1", boites)}${q?.suite ? html`<p class="aide centre">La suite s’enchaîne sans repos ni boutiques.</p>` : ""}
    ${bouton("Terminer la quête", "bilan", {}, { classe: "hq-action" })}${bouton("Annuler la quête", "annulerQuete", {}, { classe: "large sobre" })}</article>
    <h2>Effets en attente</h2>${note ? html`<img class="note" src="${note}" alt="" />` : ""}<p class="aide">Effacés à la fin de la quête.</p>
    <textarea id="note" class="hq-recit" rows="3" maxlength="2000" data-change="note" aria-label="Effets en attente" placeholder="Ex. Barbare : 1 dé de moins à la prochaine défense">${etat.quete.note}</textarea>
    <h2>Mode ${MODES[etat.mode].nom}</h2><p>${MODES[etat.mode].texte}</p>
    ${engages.some((h) => h.talents.length) ? html`<h2>Quêtes de classe</h2>${engages.filter((h) => h.talents.length).map((h) => missionDe(etat, h))}` : ""}`;
}

function ville(etat, { h, boutique, photo }) {
  if (etat.enchaine)
    return html`<h1 class="hq-titre">En chemin</h1><p>La quête ${QUETES[etat.enchaine].n} suit directement : pas de repos, pas de boutique, pas d’entraînement. Les PV, les sorts et les talents restent dans l’état où ils sont.</p>${bouton("Continuer", "depart", {}, { classe: "hq-action" })}${bouton("Faire halte quand même", "halte", {}, { classe: "large" })}`;
  const articles = Object.entries(OBJETS).filter(([, x]) => x.prix && (x.boutique || "armurerie") === boutique);
  return html`<h1 class="hq-titre">La halte</h1>
    <h2>Le groupe</h2><div class="ligne"><p>${m.groupe(etat).map(m.nomDe).join(", ")}</p>${bouton("Changer", "composer")}</div>
    <h2>Les boutiques</h2>${bande(etat, h, photo, (x) => html`${PIECE}${x.or}`, (x) => `${x.or} PO`)}
    <article class="hq-fiche c-${h.classe}">${onglets([["armurerie", "Armurerie"], ["alchimiste", "Alchimiste"], ["revente", "Revendre"]], boutique, "boutique")}
    ${boutique === "revente" ? html`<div class="volet">${revente(h)}</div>` : html`<ul class="liste volet">${articles.map(([ref, x]) => {
      const interdit = !m.autorise(h, x);
      return rangee(x.nom, interdit ? `Interdit : ${PERSOS[h.perso].nom}` : description(x), bouton(html`${x.prix} ${PIECE}`, "acheter", { id: h.id, ref }, { off: interdit || h.etat === "mort" || h.or < x.prix, nom: `Acheter ${x.nom} pour ${x.prix} PO` }), interdit ? "fait" : "", imageDe(ref));
    })}</ul>`}</article>`;
}

// Tous les personnages des boîtes possédées, avec ce qu'ils portent. Cochés : ceux du groupe.
export const effectif = (etat, boites, photo) =>
  m.effectif(etat, boites.map((x) => x.id)).map(({ perso, h, neuf, present }) => {
    const p = PERSOS[perso];
    const j = m.combat(h);
    const pv = m.pvMax(h);
    const esprit = m.espritMax(h);
    const boite = c.nomDe({ id: p.boites.find((b) => c.trouver(boites, b)) ?? p.boites[0] });
    const etatCivil = [h.nom && p.nom, h.etat === "mort" ? mort(h) : !neuf && `niveau ${m.niveau(h)}`, boite].filter(Boolean).join(", ");
    return html`<label class="perso c-${h.classe}"><input type="checkbox" name="persos" value="${perso}" data-classe="${h.classe}" data-change="effectif"${present ? html` checked` : ""} />${portrait(h, photo, "table")}<span class="qui"><b>${m.nomDe(h)}</b><small>${etatCivil[0].toUpperCase() + etatCivil.slice(1)}</small><span class="valeurs" role="img" aria-label="${pv} PV, ${esprit} Esprit, attaque ${des(j.atq)}, défense ${des(j.def)}, déplacement ${des(j.dep)}"><i>${icone("coeur")}${pv}</i><i>${dessin("esprit")}${esprit}</i><i>${de("crane")}${j.atq}</i><i>${de("lion")}${j.def}</i><i>${de("rouge")}${j.dep}</i></span><small>${h.sac.filter((o) => o.equipe).map((o) => m.infos(o).nom).join(", ") || "Mains nues"}</small></span>${icone("ok")}</label>`;
  });

/* ---------- Carnet ---------- */

const jourLisible = (d) =>
  d ? new Date(d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "";
const reussies = (etat, x) => c.listeQuetes(x).filter((q) => m.reussie(etat, q.ref)).length;

// Détail d'une campagne : les numéros seulement, les titres se découvrent en jouant.
export const parcours = (etat, x) =>
  html`<p class="centre">${reussies(etat, x)} quête${reussies(etat, x) > 1 ? "s" : ""} réussie${reussies(etat, x) > 1 ? "s" : ""} sur ${c.quetesDe(x)}</p><div class="parcours">${c.listeQuetes(x).map((q) => {
    const ok = m.reussie(etat, q.ref);
    return bouton(q.n, "depart", { ref: q.ref }, { classe: ok ? "ok" : "", off: !!etat.quete || !!etat.enchaine, nom: `Quête ${q.n}${ok ? ", réussie" : ""}` });
  })}</div><p class="aide">${etat.quete ? "Une quête est en cours." : etat.enchaine ? "La quête suivante s’enchaîne directement." : "Touche un numéro pour préparer cette quête."}</p>`;

export const compteRendu = (l) =>
  html`<p class="centre campagne">${l.victoire ? "Victoire" : "Échec"}<small>${[QUETES[l.ref]?.sansTitre ? "" : QUETES[l.ref] ? `${BOITES[QUETES[l.ref].boite]}, quête ${QUETES[l.ref].n}` : "Quête libre", jourLisible(l.date)].filter(Boolean).join(" · ")}</small></p><ul class="liste">${l.lignes.map((a) => html`<li><div><b>${a.nom}</b></div><span>${a.vivant ? [a.xp && `+${a.xp} XP`, a.or && `+${a.or} PO`].filter(Boolean).join(", ") || "En vie" : "Tombé au combat"}</span></li>`)}</ul>`;

export function carnet(etat, { carnet: partie = "campagne", collection: boites = [] } = {}) {
  return html`<h1 class="hq-titre">Carnet</h1><div class="parties">${onglets([["campagne", "Campagne"], ["collection", "Collection"]], partie, "carnet")}</div>${partie === "collection" ? collection(boites) : campagnes(etat, boites)}`;
}

// Les boîtes de la campagne, dans l’ordre où elles ont été ajoutées.
function campagnes(etat, boites) {
  const tombes = etat.heros.filter((h) => h.etat === "mort" && !etat.groupe.includes(h.id));
  const retard = etat.journal.length - etat.exporte;
  return html`${c.enCampagne(boites, etat.boites).map((x) => {
      const nom = BOITES[x.id] ?? x.nom;
      const n = reussies(etat, x);
      const total = c.quetesDe(x);
      return bouton(html`${BOITES[x.id] ? html`<img src="${theme.imageTheme(x.id) || couverture(x.id)}" alt="" />` : ""}<span class="ligne"><b>${nom}</b><b>${n} / ${total}</b></span>${segments(total, n)}`, "campagne", { b: x.id }, { classe: `hq-campagne${BOITES[x.id] ? "" : " vierge"}`, nom: `${nom}, ${n} quêtes réussies sur ${total}` });
    })}${bouton(html`${icone("plus")}Ajouter des boîtes à la campagne`, "boitesCampagne", {}, { classe: "large" })}
    <h2>Sauvegarde</h2><p class="aide">Un seul fichier avec tout : héros, or, XP, équipement, talents, quêtes jouées, photos et collection.${retard > 0 ? ` ${retard} quête${retard > 1 ? "s" : ""} depuis la dernière copie.` : ""}</p>
    ${bouton(html`${icone("exporter")}Exporter ma sauvegarde`, "exporter", {}, { classe: "large copie" })}${bouton(html`${icone("importer")}Importer une sauvegarde`, "importer", {}, { classe: "large copie" })}<p class="aide centre" id="copie-faite" role="status"></p>
    <h2>Quêtes jouées</h2>${
      etat.journal.length
        ? html`<ul class="journal">${etat.journal.map((l, i) => html`<li>${bouton(html`${icone(l.victoire ? "ok" : "croix")}<b>${l.titre}</b><small>${l.victoire ? "Victoire" : "Échec"}</small>${icone("suite")}`, "compteRendu", { i }, { classe: l.victoire ? "gagne" : "" })}</li>`)}</ul>`
        : html`<p class="vide">Les bilans de quête s’écriront ici.</p>`
    }${tombes.length ? html`<h2>Tombés au combat</h2><ul class="liste">${tombes.map((h) => rangee(m.nomDe(h), `${PERSOS[h.perso].nom}, niveau ${m.niveau(h)}, ${h.victoires} victoire${h.victoires > 1 ? "s" : ""}`, ""))}</ul>` : ""}
    ${bouton(html`${icone("reglages")}<b>Réglages de campagne</b>${icone("suite")}`, "reglages", {}, { classe: "reglages" })}
    <h2>Version</h2><p class="aide">HeroSheet ${VERSION}, du ${PUBLIEE}. Les mises à jour s’installent seules quand il y a du réseau.</p>${bouton("Chercher une mise à jour", "majApp", {}, { classe: "large" })}
    <p class="aide centre" id="reseau"></p><p class="aide centre">Compagnon indépendant, sans lien avec l’éditeur du jeu. Illustrations : HeroQuest, © Hasbro.</p>`;
}

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;
export const boite = (x, classe) =>
  BOITES[x.id] ? html`<span class="boite ${classe}"><img src="assets/boites/${x.id}.webp" alt="" /></span>` : html`<span class="boite ${classe} vierge">${icone("carnet")}</span>`;

// « 28 figurines, 3 peintes »
const peinture = (x) => {
  const { total, peintes } = c.figurinesDe(x);
  return total ? html`<small>${pluriel(total, "figurine")}, ${pluriel(peintes, "peinte")}</small>` : "";
};

function collection(boites) {
  const t = c.totaux(boites);
  const total = (n, mot, valeur = n) => html`<div><dt>${mot}${n > 1 ? "s" : ""}</dt><dd>${valeur}</dd></div>`;
  return html`<dl class="trio totaux">${total(t.boites, "Boîte")}${total(t.quetes, "Quête")}${total(t.parties, "Partie")}${total(t.figurines, "Figurine")}${total(2, "Peinte", t.peintes)}${total(0, "Payé", c.ecrirePrix(t.prix))}</dl>${
    boites.length
      ? html`<ul class="journal boites">${boites.map((x) => html`<li>${bouton(html`${boite(x, "petite")}<span><b>${c.nomDe(x)}</b><small>${pluriel(c.quetesDe(x), "quête")}, ${pluriel(x.parties, "partie")}</small>${peinture(x)}</span><b class="prix">${c.ecrirePrix(x.prix)}</b>${icone("suite")}`, "boite", { b: x.id })}</li>`)}</ul>`
      : html`<p class="vide">Aucune boîte dans la collection.</p>`
  }${bouton(html`${icone("plus")}Ajouter une boîte`, "nouvelleBoite", {}, { classe: "large" })}`;
}

// Une pastille à cocher par figurine.
const figurines = (x) =>
  html`<p class="ligne total"><b>${pluriel(c.figurinesDe(x).total, "figurine")}</b><b>${pluriel(c.figurinesDe(x).peintes, "peinte")}</b></p>${c.groupesDe(x).map(
    (g, _, groupes) => html`${groupes.length > 1 ? html`<h3 class="ligne"><span>${g.titre}</span><small>${g.peintes} / ${g.total}</small></h3>` : ""}<ul class="liste peinture">${g.liste.map(
      ([cle, nom, n]) => html`<li><div><b>${nom}</b>${n > 1 ? html`<small>×${n}</small>` : ""}</div><span class="pastilles">${Array.from({ length: n }, (_, i) => {
        const peinte = c.estPeinte(x, cle, i);
        return bouton(peinte ? icone("ok") : html`<i></i>`, "peindre", { b: x.id, cle, i }, { classe: "coche", appuye: peinte, nom: `${nom}${n > 1 ? ` ${i + 1} sur ${n}` : ""}, peinte` });
      })}</span></li>`,
    )}</ul>`,
  )}`;
export const voletsBoite = (etat, x, volet) =>
  c.figurinesDe(x).total
    ? html`${onglets([["figurines", "Figurines"], ["quetes", "Quêtes"]], volet, "voletBoite", { b: x.id })}${volet === "quetes" ? parcours(etat, x) : figurines(x)}`
    : html`<h3>${pluriel(c.quetesDe(x), "quête")}</h3>${parcours(etat, x)}`;
export const liaisonCampagne = (etat, x) =>
  etat.boites.includes(x.id)
    ? bouton(html`${icone("ok")}Dans la campagne`, "liaisonCampagne", { b: x.id }, { classe: "large", appuye: true })
    : bouton(html`${icone("plus")}Ajouter à la campagne`, "liaisonCampagne", { b: x.id }, { classe: "large", appuye: false });

// Fenêtre d'une boîte : couverture, parties, prix, figurines et quêtes.
export const champPrix = (prix, suivi = "") =>
  html`<label class="ligne"><span>Prix payé</span><span class="euros"><input id="boite-prix" name="prix" inputmode="decimal" autocomplete="off" maxlength="9" placeholder="0,00" value="${c.saisie(prix)}"${suivi ? html` data-input="prixBoite" data-b="${suivi}"` : ""} />€</span></label><p class="erreur" id="erreur" role="alert"></p>`;
export const ficheBoite = (etat, x, volet) =>
  html`${boite(x, "grande")}<div class="ligne"><span>Parties jouées</span><span class="compte">${bouton(icone("moins"), "partie", { b: x.id, d: -1 }, { classe: "pas", off: !x.parties, nom: "Une partie de moins" })}<b id="boite-parties">${x.parties}</b>${bouton(icone("plus"), "partie", { b: x.id, d: 1 }, { classe: "pas", nom: "Une partie de plus" })}</span></div><p class="aide">Chaque quête terminée dans l’app ajoute une partie.</p>${champPrix(x.prix, x.id)}<div id="boite-campagne">${liaisonCampagne(etat, x)}</div><div id="boite-volets">${voletsBoite(etat, x, volet)}</div>${bouton("Retirer de ma collection", "retirerBoite", { b: x.id }, { classe: "large danger" })}`;

// Images facultatives du joueur : deux fichiers indépendants, gardés sur l'appareil.
export const packs = () =>
  html`<div class="pack"><p>Illustrations HQEE<small>${actives() ? "Installées : objets, sorts et talents, par Genseric." : "Une image par objet, sort et talent, par Genseric."}</small></p>${actives() ? bouton("Retirer", "sansIllustrations", {}, { nom: "Retirer les illustrations" }) : bouton("Importer", "importer", {}, { nom: "Importer les illustrations" })}</div>
    <div class="pack"><p>Thème Compagnon<small>${theme.actif() ? "Installé : autres décors et portraits." : "Autres décors et portraits."}</small></p>${theme.actif() ? bouton("Retirer", "sansTheme", {}, { nom: "Retirer le thème" }) : bouton("Importer", "importer", {}, { nom: "Importer le thème" })}</div>`;
