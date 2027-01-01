// Petits outils d'affichage, sans règle de jeu.

export const $ = (id) => document.getElementById(id);

const proteger = (v) =>
  String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
class Brut {
  constructor(t) {
    this.t = t;
  }
  toString() {
    return this.t;
  }
}
const rendre = (v) =>
  v === null || v === undefined || v === false
    ? ""
    : Array.isArray(v)
      ? v.map(rendre).join("")
      : v instanceof Brut
        ? v.t
        : proteger(v);
// html`…` échappe toute valeur, sauf les morceaux déjà produits par html`…`.
export const html = (morceaux, ...valeurs) =>
  new Brut(morceaux.reduce((a, m, i) => a + rendre(valeurs[i - 1]) + m));

const TRACES = {
  table: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  heros: "M12 2l8 3.5-1.5 10L12 22l-6.5-6.5L4 5.5zM12 6v10M8.5 10h7",
  ville: "M3 21V5h3v3h3V5h6v3h3V5h3v16zM9.5 21v-5a2.5 2.5 0 0 1 5 0v5",
  quete: "M5 22V3M5 4c5-3 8 3 15 0v10c-7 3-10-3-15 0",
  carnet: "M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 3v18M11 8h5M11 12h5",
  epee: "M3 3L8 4 20 16 16 20 4 8ZM14 21L21 14M18 18L22 22M3 21L8 16M16 8L21 3 20 8 17 11M3 14L10 21",
  bouclier: "M12 3l8 2.5c0 7-2 12-8 15.5-6-3.5-8-8.5-8-15.5z",
  botte: "M4 13Q1 3 6 3T9 13ZM5 16H10V19Q6 23 5 16M14 10Q11 1 17 1T20 10ZM14 13H19Q18 20 14 16Z",
  coeur: "M12 20S4 15 4 9a4 4 0 0 1 8-1.5A4 4 0 0 1 20 9c0 6-8 11-8 11z",
  esprit: "M12 3l6 9-6 9-6-9zM12 8l2.5 4-2.5 4-2.5-4z",
  etoile: "M12 3l2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3z",
  livre: "M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14",
  piece: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8l3 4-3 4-3-4z",
  potion: "M9 3h6M10 3v6l-5 8a2.5 2.5 0 0 0 2 4h10a2.5 2.5 0 0 0 2-4l-5-8V3M7.5 14h9",
  annuler: "M8 5L3 10l5 5M3 10h11a5.5 5.5 0 0 1 0 11h-4",
  plus: "M12 5v14M5 12h14",
  moins: "M5 12h14",
  croix: "M6 6l12 12M18 6L6 18",
  ok: "M4 12l6 6L20 6",
  cadenas: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  crane: "M12 3a8 8 0 0 0-5 14v3h10v-3a8 8 0 0 0-5-14zM9 11v1M15 11v1M12 14v1.5M10.5 20v-2M13.5 20v-2",
  plume: "M4 20l1.5-5L16 4.5l3.5 3.5L9 18.5zM13.5 7l3.5 3.5",
  suite: "M9 5l7 7-7 7",
  goutte: "M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z",
  etat: "M12 4v9M12 17v1.5M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z",
  hache: "M12 3v18M12 5C9 3 6 3.5 4.5 5c1 2.5 1 5.5 0 8 1.5 1.5 4.5 2 7.5 0M12 5c3-2 6-1.5 7.5 0-1 2.5-1 5.5 0 8-1.5 1.5-4.5 2-7.5 0",
  boussole: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z",
};
export const icone = (nom) =>
  html`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRACES[nom]}" /></svg>`;

// Bouton relié à une action de app.js. args : valeurs lues par l'action.
export const bouton = (contenu, action, args = {}, { classe = "", off = false, nom = "", appuye } = {}) =>
  html`<button type="button" class="${classe}" data-action="${action}" data-args="${JSON.stringify(args)}"${off ? html` disabled` : ""}${nom ? html` aria-label="${nom}"` : ""}${appuye === undefined ? "" : html` aria-pressed="${!!appuye}"`}>${contenu}</button>`;

export const onglets = (choix, actif, action, args = {}) =>
  html`<div class="onglets">${choix.map(([v, t]) => bouton(t, action, { ...args, v }, { appuye: v === actif }))}</div>`;

let minuteur;
export function bulle(texte, annulable = false) {
  $("bulle").innerHTML = html`<span>${texte}</span>${annulable ? bouton("Annuler", "annuler") : ""}`;
  clearTimeout(minuteur);
  minuteur = setTimeout(() => ($("bulle").innerHTML = ""), 3500);
}

export function ouvrir(titre, contenu) {
  const d = $("feuille");
  d.innerHTML = html`<div class="feuille-tete"><h2 id="feuille-titre">${titre}</h2>${bouton(icone("croix"), "fermer", {}, { classe: "discret", nom: "Fermer" })}</div><div class="feuille-corps">${contenu}</div>`;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
export const fermer = () => $("feuille").open && $("feuille").close();
