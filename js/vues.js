// Écrans. Chaque fonction reçoit l'état et renvoie du HTML, sans rien modifier.
import { CLASSES, OBJETS, SORTS, ECOLES, MODES, QUETES, BOITES, EMPLACEMENTS } from "./donnees.js";
import { TALENTS } from "./talents.js";
import * as m from "./etat.js";
import { html, icone, bouton, onglets } from "./ui.js";
import { actif as packActif, blason, imageDe, imageRelique, imageTalent, portraitOfficiel, sceneHeros } from "./illustrations.js";

const RANGS = ["I", "II", "III"];
const des = (n) => `${n} dé${n > 1 ? "s" : ""}`;
export const signe = (n) => (n > 0 ? "+" + n : String(n));

const DESSINS = { berserker: "hache", explorateur: "boussole" };
// Priorité : photo du joueur, portrait officiel importé, scène HQEE, puis dessin de l'app.
export function portrait(h, photo, vue = "buste") {
  const [perso, officiel, scene] = [photo(h.classe), portraitOfficiel(h.classe, vue), sceneHeros(h.classe)];
  const src = perso || officiel || scene || (CLASSES[h.classe].image && `assets/${h.classe}.webp`);
  const genre = perso ? " photo" : officiel ? " photo officiel" : scene ? ` photo scene s-${h.classe}` : "";
  return html`<span class="portrait${genre}">${src ? html`<img src="${src}" alt="" />` : icone(DESSINS[h.classe])}</span>`;
}

const vignette = (src) => (src ? html`<img class="vignette" src="${src}" alt="" />` : "");

/* ---------- Cadre ---------- */

export function tete(etat, annulable, classe) {
  const sous = etat.quete
    ? BOITES[QUETES[etat.quete.ref]?.boite] || "Quête libre"
    : etat.enchaine ? "Pas de halte avant la suite" : "Entre deux quêtes";
  return html`<img class="blason" src="${blason(classe) || "assets/180.png"}" alt="" /><div class="titre"><b>${etat.quete ? etat.quete.titre : etat.enchaine ? "En chemin" : "En ville"}</b><small>${sous}</small></div>${bouton(icone("annuler"), "annuler", {}, { classe: "discret", nom: "Annuler la dernière modification", off: !annulable })}`;
}
export const nav = (etat, vue) =>
  [
    ["table", "table", "Table"],
    ["heros", "heros", "Héros"],
    ["lieu", etat.quete ? "quete" : "ville", etat.quete ? "Quête" : "Ville"],
    ["carnet", "carnet", "Carnet"],
  ].map(([v, i, t]) =>
    html`<button type="button" data-action="vue" data-args="${JSON.stringify({ v })}"${v === vue ? html` aria-current="page"` : ""}>${icone(i)}${t}</button>`);

/* ---------- Table ---------- */

const pips = (h) => {
  const max = m.pvMax(h);
  return html`<span class="pips" aria-hidden="true">${Array.from({ length: max }, (_, i) => html`<i class="${i < h.pv ? "plein" : ""}"></i>`)}</span>`;
};
const pvBoutons = (h) =>
  html`${bouton(icone("moins"), "pv", { id: h.id, d: -1 }, { classe: "pas", off: h.etat === "mort" || h.pv === 0, nom: `${m.nomDe(h)}, retirer 1 PV` })}${bouton(icone("plus"), "pv", { id: h.id, d: 1 }, { classe: "pas", off: h.etat === "mort" || h.pv >= m.pvMax(h), nom: `${m.nomDe(h)}, rendre 1 PV` })}`;

function alerte(etat, h) {
  if (h.etat === "mort")
    return html`<p class="alerte">${icone("crane")}Mort au combat${etat.quete ? "" : bouton("Que faire ?", "mortEnVille", { id: h.id })}</p>`;
  if (h.etat === "ko")
    return html`<p class="alerte">${icone("crane")}${h.crane ? "À l’article de la mort" : "Hors-combat"}${
      etat.mode === "saga"
        ? bouton("Se relève à 1 PV", "pv", { id: h.id, d: 1 })
        : bouton(h.crane ? "Son tour : mort" : "Début de son tour", "tourKo", { id: h.id })
    }${bouton("Soigner", "zero", { id: h.id })}</p>`;
  if (h.pv === 0 && m.enQuete(etat, h))
    return html`<p class="alerte">${icone("crane")}Tombé à 0 PV${bouton("Décider", "zero", { id: h.id })}</p>`;
  return "";
}

function carteHeros(etat, h, photo) {
  const c = m.combat(h);
  const sorts = m.sortsDe(etat, h).length;
  const prets = h.prepares.filter((k) => k !== null);
  const restants = prets.filter((k) => !h.utilises.includes(k)).length;
  const absent = etat.quete && !m.enQuete(etat, h);
  const puce = (i, t, o, nom) =>
    bouton(html`${icone(i)}${t}`, "ouvrir", { id: h.id, o }, { classe: "puce", nom });
  return html`<article class="heros c-${h.classe}${absent || h.etat === "mort" ? " eteint" : ""}">
    ${bouton(portrait(h, photo), "ouvrir", { id: h.id, o: "fiche" }, { classe: "vers-fiche", nom: `Fiche de ${m.nomDe(h)}` })}
    <div class="heros-corps">
      <div class="ligne"><h2>${m.nomDe(h)}</h2>${
        absent ? html`<small>Absent</small>` : html`<span class="des" role="img" aria-label="Attaque ${des(c.atq)}, défense ${des(c.def)}, déplacement ${des(c.dep)}">${icone("epee")}${c.atq}${icone("bouclier")}${c.def}${icone("botte")}${c.dep}${c.cases ? signe(c.cases) : ""}</span>`
      }</div>
      <div class="ligne"><span class="pv${h.pv <= 2 ? " bas" : ""}"><b>${h.pv}</b><small>/ ${m.pvMax(h)} PV</small>${pips(h)}</span>${pvBoutons(h)}</div>
      ${alerte(etat, h) ||
      html`<div class="puces">${puce("esprit", `${h.esprit}/${m.statsDe(h).esprit}`, "fiche", `Esprit ${h.esprit} sur ${m.statsDe(h).esprit}`)}${
        prets.length ? puce("etoile", `${restants}/${prets.length}`, "fiche", `Talents disponibles : ${restants} sur ${prets.length}`) : ""
      }${sorts ? puce("livre", `${sorts - h.lances.length}/${sorts}`, "sorts", `Sorts disponibles : ${sorts - h.lances.length} sur ${sorts}`) : ""}${
        m.enQuete(etat, h) ? puceEtats(h) : ""
      }</div>`}
    </div>
  </article>`;
}
function puceEtats(h) {
  const actifs = [h.venin && "Venin", h.immobilise && "Immobilisé", h.rejetons && `Rejetons ×${h.rejetons}`].filter(Boolean);
  return bouton(html`${icone(actifs.length ? "goutte" : "plus")}${actifs.join(", ") || "État"}`, "etats", { id: h.id }, { classe: "puce" + (actifs.length ? " mal" : "") });
}

export function table(etat, { photo }) {
  const g = m.groupe(etat);
  const engages = g.filter((h) => m.enQuete(etat, h));
  const perdu = engages.length && engages.every((h) => h.etat !== "ok");
  return html`<h1 class="lecteur">Table</h1>${
    perdu ? html`<p class="bandeau">Plus aucun héros debout : la quête est perdue.${bouton("Faire le bilan", "bilan")}</p>` : ""
  }<div class="groupe">${g.map((h) => carteHeros(etat, h, photo))}</div>${
    etat.quete ? "" : bouton(etat.enchaine ? "Continuer vers la quête suivante" : "Partir en quête", "depart", {}, { classe: "principal large" })
  }`;
}

/* ---------- Héros ---------- */

export const bande = (etat, actif, photo, sous = (h) => `${h.pv}/${m.pvMax(h)} PV`) =>
  html`<div class="bande">${m.groupe(etat).map((h) =>
    bouton(html`${portrait(h, photo, "visage")}<small>${sous(h)}</small>`, "heros", { id: h.id }, { classe: `c-${h.classe}`, appuye: h.id === actif.id, nom: m.nomDe(h) }))}</div>`;

export function heros(etat, { h, onglet, voie, photo }) {
  const choix = [["fiche", "Fiche"], ["sac", "Sac"], ...(m.ecolesDe(etat, h).length ? [["sorts", "Sorts"]] : []), ["talents", "Talents"]];
  const o = choix.some(([v]) => v === onglet) ? onglet : "fiche";
  return html`${bande(etat, h, photo)}
    <div class="banniere">${portrait(h, photo, "scene")}<div><small>${h.nom ? CLASSES[h.classe].nom + ", niveau " : "Niveau "}${m.niveau(h)}</small><h1>${m.nomDe(h)}</h1>${bouton(html`${icone("plume")}Modifier`, "modifier", { id: h.id }, { classe: "lien" })}</div></div>
    ${onglets(choix, o, "onglet")}
    ${{ fiche, sac, sorts, talents }[o](etat, h, voie)}`;
}

const jauge = (h, cle, nom, max, action) => {
  const v = h[cle];
  return html`<div class="jauge jauge-${cle}"><div class="ligne"><span>${nom}</span><b>${v}<small> / ${max}</small></b></div><div class="barre" style="--max:${max || 1}"><i style="width:${max ? (100 * v) / max : 0}%"></i></div><div class="ligne">${[-1, 1].map((d) =>
    bouton(icone(d > 0 ? "plus" : "moins"), action, { id: h.id, d }, { classe: "pas", off: h.etat === "mort" || v + d < 0 || v + d > max, nom: `${nom} ${signe(d)}` }))}</div></div>`;
};

function parchemin(h, avecJauges) {
  const c = m.combat(h);
  return html`<section class="parchemin">${
    avecJauges ? html`<div class="jauges">${jauge(h, "pv", "Corps", m.pvMax(h), "pv")}${jauge(h, "esprit", "Esprit", m.statsDe(h).esprit, "esprit")}</div>` : ""
  }<dl class="trio"><div>${icone("epee")}<dt>Attaque</dt><dd>${des(c.atq)}</dd></div><div>${icone("bouclier")}<dt>Défense</dt><dd>${des(c.def)}</dd></div><div>${icone("botte")}<dt>Déplacement</dt><dd>${des(c.dep)}${c.cases ? html`<small> ${signe(c.cases)} cases</small>` : ""}</dd></div></dl>
  <p class="arme">${c.arme ? html`<b>${c.arme.nom}</b> ${enPhrase(c.arme.traits || [c.arme.distance ? "À distance" : "Corps à corps"])}` : html`<b>À mains nues</b> Corps à corps`}</p></section>`;
}

const rangee = (titre, texte, actions, classe = "", image) =>
  html`<li class="${classe}">${vignette(image)}<div><b>${titre}</b>${texte ? html`<small>${texte}</small>` : ""}</div><span class="actions">${actions}</span></li>`;

function fiche(etat, h) {
  const actif = m.enQuete(etat, h) && h.etat !== "mort";
  const prets = h.prepares.filter((k) => k !== null);
  const mission = TALENTS[h.classe]?.mission;
  return html`${parchemin(h, true)}${alerte(etat, h)}${
    actif ? html`<div class="ligne-etats">${puceEtats(h)}</div>` : ""
  }<h2>Talents préparés</h2>${
    prets.length || h.relique
      ? html`<ul class="liste">${prets.map((k) => {
          const t = m.talent(h, k);
          const use = h.utilises.includes(k);
          return rangee(t.nom, t.effet, bouton(use ? html`${icone("ok")}Utilisé` : "Utiliser", "talent", { id: h.id, k }, { off: !actif, appuye: use }), use ? "fait" : "", imageTalent(h.classe, k));
        })}${h.relique ? rangee(mission.relique, mission.effet, bouton(h.reliqueUtilisee ? html`${icone("ok")}Utilisée` : "Utiliser", "relique", { id: h.id }, { off: !actif, appuye: h.reliqueUtilisee }), h.reliqueUtilisee ? "fait" : "", imageRelique(h.classe)) : ""}</ul>`
      : html`<p class="vide">Aucun talent pour l’instant. ${h.xp ? `${m.nomDe(h)} a ${h.xp} XP à dépenser.` : "Chaque première victoire rapporte 1 XP."}</p>`
  }${h.notes ? html`<h2>Notes</h2><p class="notes">${h.notes}</p>` : ""}`;
}

// « Arme, 1 dé d’attaque, peut être lancée »
const enPhrase = (t) => t.map((x, i) => (i ? x[0].toLowerCase() + x.slice(1) : x)).join(", ");

export function detailObjet(x) {
  const bonus = [
    x.emplacement && EMPLACEMENTS[x.emplacement],
    x.emplacement === "main" && x.atq && `${des(x.atq)} d’attaque`,
    x.bonusAtq && `${signe(x.bonusAtq)} en attaque au contact`,
    x.def && `${signe(x.def)} en défense`,
    x.pvMax && `${signe(x.pvMax)} PV max`,
    x.cases && `${signe(x.cases)} cases`,
    ...(x.traits || (x.distance ? ["À distance"] : [])),
    x.valeur && `Vaut ${x.valeur} PO`,
  ].filter(Boolean);
  return enPhrase(bonus);
}

function sac(etat, h) {
  const objets = h.sac.map((o) => [o, m.infos(o)]).sort(([a], [b]) => b.equipe - a.equipe);
  return html`${parchemin(h)}<div class="bourse">${icone("piece")}<b>${h.or}</b> pièces d’or${bouton("Gérer", "or", { id: h.id }, { off: h.etat === "mort" })}</div>${
    objets.length
      ? html`<ul class="liste">${objets.map(([o, x]) => {
          const action =
            x.type === "potion" ? bouton("Boire", "boire", { id: h.id, o: o.id }, { off: h.etat === "mort" })
            : x.parQuete ? bouton(o.utilise ? html`${icone("ok")}Utilisé` : "Utiliser", "utiliserObjet", { id: h.id, o: o.id }, { off: !m.enQuete(etat, h), appuye: o.utilise })
            : m.equipable(x) ? (m.autorise(h, x) ? bouton(o.equipe ? html`${icone("ok")}Équipé` : "Équiper", "equiper", { id: h.id, o: o.id }, { appuye: o.equipe }) : html`<small>Transporte seulement</small>`)
            : "";
          return rangee(x.nom, [detailObjet(x), x.texte].filter(Boolean).join(". "), html`${action}${bouton(icone("suite"), "objet", { id: h.id, o: o.id }, { classe: "discret", nom: `Options pour ${x.nom}` })}`, o.equipe ? "porte" : "", imageDe(o.ref));
        })}</ul>`
      : html`<p class="vide">Le sac est vide.</p>`
  }${bouton(html`${icone("plus")}Ajouter une trouvaille`, "trouvaille", { id: h.id }, { classe: "large" })}`;
}

function sorts(etat, h) {
  const actif = m.enQuete(etat, h) && h.etat !== "mort";
  return html`${m.ecolesDe(etat, h).map((e) => html`<h2 class="ecole-${e}">${ECOLES[e]}</h2><ul class="liste">${Object.keys(SORTS).filter((s) => SORTS[s].ecole === e).map((s) => {
    const fait = h.lances.includes(s);
    return rangee(SORTS[s].nom, SORTS[s].texte, bouton(fait ? html`${icone("ok")}Lancé` : "Lancer", "sort", { id: h.id, s }, { off: !actif, appuye: fait }), fait ? "fait" : "", imageDe(s));
  })}</ul>`)}<p class="aide">${etat.quete ? "Chaque sort se lance une fois par quête. La carte fait foi pour le détail." : "L’école de l’Elfe se choisit en ville, avant le départ."}</p>`;
}

function talents(etat, h, voie) {
  const T = TALENTS[h.classe];
  if (!T) return html`<p class="vide">Les talents du ${CLASSES[h.classe].nom} restent à écrire. Ses XP sont comptés en attendant.</p>`;
  const prix = m.cout(h);
  const v = T.voies[voie];
  return html`<p class="bourse">${icone("etoile")}<b>${h.xp}</b> XP à dépenser${bouton("Parcours conseillé", "conseil", { id: h.id })}</p>
    <p class="aide">${h.talents.length === 9 ? "Toutes les voies sont maîtrisées." : h.entraine ? "Entraînement fait. Le prochain sera possible après une quête." : `Prochain talent : ${prix.xp} XP${prix.or ? ` et ${prix.or} PO` : ""}.`}</p>
    ${onglets(T.voies.map((x, i) => [i, x.nom]), voie, "voie")}
    <h2>${v.but}</h2><div class="cartes">${v.talents.map(([nom, effet], r) => {
      const k = voie * 3 + r;
      const appris = h.talents.includes(k);
      const pret = h.prepares[r] === k;
      const frein = appris ? "" : m.obstacle(etat, h, k);
      return html`<article class="carte${pret ? " prete" : ""}${appris || !frein ? "" : " fermee"}">${vignette(imageTalent(h.classe, k))}<small>Rang ${RANGS[r]}${T.conseil.talents.includes(k) ? " · Conseillé" : ""}</small><h3>${nom}</h3><p>${effet}</p>${
        appris ? bouton(pret ? html`${icone("ok")}Préparé` : "Préparer", "preparer", { id: h.id, k }, { off: !!etat.quete, appuye: pret })
        : frein ? html`<small class="frein">${icone("cadenas")}${frein}</small>`
        : bouton(`Apprendre pour ${prix.xp} XP${prix.or ? ` et ${prix.or} PO` : ""}`, "apprendre", { id: h.id, k }, { classe: "principal" })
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
  return etat.quete ? quete(etat) : ville(etat, ui);
}

function quete(etat) {
  const q = QUETES[etat.quete.ref];
  const engages = m.groupe(etat).filter((h) => m.enQuete(etat, h));
  return html`<h1>${etat.quete.titre}</h1><p class="aide">${q ? `${BOITES[q.boite]}, quête ${q.n}.` : "Quête libre."} ${q?.suite ? "La suite s’enchaîne sans repos ni boutiques." : ""}</p>
    ${bouton("Terminer la quête", "bilan", {}, { classe: "principal large" })}
    <h2>Effets en attente</h2><p class="aide">Effacés à la fin de la quête.</p>
    <textarea id="note" rows="3" maxlength="2000" data-change="note" aria-label="Effets en attente" placeholder="Ex. Barbare : 1 dé de moins à la prochaine défense">${etat.quete.note}</textarea>
    <h2>Mode ${MODES[etat.mode].nom}</h2><p>${MODES[etat.mode].texte}</p>
    ${engages.some((h) => h.talents.length) ? html`<h2>Quêtes de classe</h2>${engages.filter((h) => h.talents.length).map((h) => missionDe(etat, h))}` : ""}`;
}

function ville(etat, { h, boutique, photo }) {
  if (etat.enchaine)
    return html`<h1>En chemin</h1><p>La quête ${QUETES[etat.enchaine].n} suit directement : pas de repos, pas de boutique, pas d’entraînement. Les PV, les sorts et les talents restent dans l’état où ils sont.</p>${bouton("Continuer", "depart", {}, { classe: "principal large" })}${bouton("Faire halte quand même", "halte", {}, { classe: "large" })}`;
  const articles = Object.entries(OBJETS).filter(([, x]) => x.prix && (x.boutique || "armurerie") === boutique);
  return html`<h1>La halte</h1>${bouton("Partir en quête", "depart", {}, { classe: "principal large" })}
    <h2>Le groupe</h2><div class="ligne"><p>${m.groupe(etat).map(m.nomDe).join(", ")}</p>${bouton("Changer", "composer")}</div>
    ${m.groupe(etat).some((x) => x.classe === "elfe") ? html`<label class="ligne"><span>École de l’Elfe</span><select id="ecole" data-change="ecole">${Object.entries(ECOLES).map(([e, n]) => html`<option value="${e}"${e === etat.ecoleElfe ? html` selected` : ""}>${n}</option>`)}</select></label>` : ""}
    <h2>Les boutiques</h2>${bande(etat, h, photo, (x) => `${x.or} PO`)}
    ${onglets([["armurerie", "Armurerie"], ["alchimiste", "Alchimiste"]], boutique, "boutique")}
    <ul class="liste">${articles.map(([ref, x]) => {
      const interdit = !m.autorise(h, x);
      return rangee(x.nom, interdit ? `Interdit : ${CLASSES[h.classe].nom}` : [detailObjet(x), x.texte].filter(Boolean).join(". "), bouton(`${x.prix} PO`, "acheter", { id: h.id, ref }, { off: interdit || h.etat === "mort" || h.or < x.prix, nom: `Acheter ${x.nom} pour ${x.prix} PO` }), interdit ? "fait" : "", imageDe(ref));
    })}</ul>`;
}

/* ---------- Carnet ---------- */

const jourLisible = (d) =>
  d ? new Date(d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "";

export function carnet(etat) {
  const tombes = etat.heros.filter((h) => h.etat === "mort" && !etat.groupe.includes(h.id));
  const retard = etat.journal.length - etat.exporte;
  return html`<h1>Carnet de campagne</h1>${Object.entries(BOITES).map(([b, nom]) => {
      const q = Object.entries(QUETES).filter(([, x]) => x.boite === b);
      const n = q.filter(([ref]) => m.reussie(etat, ref)).length;
      return html`<div class="ligne avancee"><h2>${nom}</h2><small>${n} sur ${q.length}</small></div><ol class="parcours" aria-label="${nom}, quêtes réussies">${q.map(([ref, x]) => html`<li class="${m.reussie(etat, ref) ? "ok" : ""}">${x.n}</li>`)}</ol>`;
    })}
    <h2>Quêtes jouées</h2>${
      etat.journal.length
        ? html`<ul class="journal">${etat.journal.map((l) => html`<li><div class="ligne"><b>${l.titre}</b><small class="${l.victoire ? "gagne" : ""}">${l.victoire ? "Victoire" : "Échec"}</small></div><small>${[QUETES[l.ref] && `Quête ${QUETES[l.ref].n}`, jourLisible(l.date)].filter(Boolean).join(", ")}</small><p>${l.lignes.map((a) => html`<span>${a.nom} ${a.vivant ? [a.xp && `+${a.xp} XP`, a.or && `+${a.or} PO`].filter(Boolean).join(", ") || "en vie" : "tombé"}</span>`)}</p></li>`)}</ul>`
        : html`<p class="vide">Les bilans de quête s’écriront ici.</p>`
    }${tombes.length ? html`<h2>Tombés au combat</h2><ul class="liste">${tombes.map((h) => rangee(m.nomDe(h), `${CLASSES[h.classe].nom}, niveau ${m.niveau(h)}, ${h.victoires} victoire${h.victoires > 1 ? "s" : ""}`, ""))}</ul>` : ""}
    <h2>Sauvegarde</h2><p>La campagne vit dans ce téléphone. ${retard > 0 ? `${retard} quête${retard > 1 ? "s" : ""} jouée${retard > 1 ? "s" : ""} depuis la dernière copie.` : ""}</p>
    ${bouton("Exporter une copie", "exporter", {}, { classe: `large${retard > 0 ? " principal" : ""}` })}${bouton("Importer une sauvegarde", "importer", {}, { classe: "large" })}
    <h2>Illustrations</h2><p>Choisis un pack dans Fichiers. Les images restent sur ce téléphone, à part des copies de sauvegarde. Tes photos restent prioritaires.</p><ul class="liste">${[
      ["heros", "Portraits des héros", "Aventuriers du jeu"],
      ["hqee", "Pack HQEE", "Objets, sorts et talents, par Genseric"],
    ].map(([p, nom, quoi]) => rangee(nom, packActif(p) ? `${quoi}. Installé.` : `${quoi}. Absent.`, packActif(p) ? bouton("Retirer", "sansIllustrations", { pack: p }, { nom: `Retirer : ${nom}` }) : ""))}</ul>${bouton("Importer des illustrations", "importer", {}, { classe: "large" })}
    <h2>Mort d’un héros</h2>${onglets(Object.entries(MODES).map(([v, x]) => [v, x.nom]), etat.mode, "mode")}<p>${MODES[etat.mode].texte}</p>
    <h2>Campagne</h2>${bouton("Règles de progression", "regles", {}, { classe: "large" })}${bouton("Repos du groupe", "repos", {}, { classe: "large", off: !!etat.quete })}${bouton("Nouvelle campagne", "nouvelle", {}, { classe: "large danger" })}
    <p class="aide centre" id="reseau"></p><p class="aide centre">Compagnon indépendant, sans lien avec l’éditeur du jeu.</p>`;
}
