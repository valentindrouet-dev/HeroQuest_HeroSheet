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

// Tracés du kit graphique, complétés par ceux d’origine (à partir de potion).
const TRACES = {
  table: "M3 4H10V11H3ZM14 4H21V11H14ZM3 15H10V22H3ZM14 15H21V22H14Z",
  heros: "M3 14Q2 4 12 3Q22 4 21 14L19 21 15 22 15 15 19 12 13 13 12 20 11 13 5 12 9 15 9 22 5 21ZM12 3V9",
  ville: "M2 21V5H5V8H8V5H10V11H14V5H16V8H19V5H22V21ZM10 21V17Q12 13 14 17V21M5 12V14M19 12V14",
  quete: "M4 20L6 17M9 13Q13 8 16 13T20 7M3 4L9 10M3 10L9 4",
  carnet: "M5 2H20V22H5Q2 20 5 17H20M4 4V19M8 2V17M14 5L17 9 14 13 11 9ZM9 20H18",
  epee: "M2 2L7 3 19 16 16 19 3 7ZM14 20L20 14M18 18L22 22M2 22L6 18M4 14L10 20M5 16L9 12M8 19L12 15M12 9L17 3 22 2 21 7 15 12",
  bouclier: "M12 2Q17 5 21 5Q21 17 12 22Q3 17 3 5Q7 5 12 2ZM12 6V18M8 10H16",
  botte: "M10 4L17 6 14 14 16 17 16 21 12 21 12 19 10 21H2V18L8 15ZM17 7L23 4 22 7 17 10M17 11L21 9 20 12 16 14",
  coeur: "M12 21L3 12C-3 4 7 -1 12 6C17 -1 27 4 21 12Z",
  esprit: "M12 1L21 12 12 23 3 12ZM12 6L7 12 12 18 17 12Z",
  etoile: "M12 2L15 9 22 12 15 15 12 22 9 15 2 12 9 9Z",
  livre: "M12 5Q8 2 2 4V19Q8 17 12 21Q16 17 22 19V4Q16 2 12 5ZM12 5V21M5 8L9 9M15 9L19 8",
  piece: "M12 2A10 10 0 1 1 11.99 2ZM12 6L16 12 12 18 8 12Z",
  annuler: "M9 5L3 11 9 17M3 11H15Q22 11 21 18",
  ok: "M4 12L9 17 20 6",
  plume: "M3 22L18 6M6 17L7 10Q12 2 22 2L20 10 15 11 18 13 12 17Z",
  suite: "M9 5L16 12 9 19",
  reglages: "M3 6H21M3 17H21M8 3V9M16 14V20",
  exporter: "M12 2V15M6 10L12 16 18 10M3 16V21H21V16",
  importer: "M12 16V3M6 9L12 3 18 9M3 16V21H21V16",
  potion: "M9 3h6M10 3v6l-5 8a2.5 2.5 0 0 0 2 4h10a2.5 2.5 0 0 0 2-4l-5-8V3M7.5 14h9",
  plus: "M12 5v14M5 12h14",
  moins: "M5 12h14",
  croix: "M6 6l12 12M18 6L6 18",
  cadenas: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  crane: "M12 3a8 8 0 0 0-5 14v3h10v-3a8 8 0 0 0-5-14zM9 11v1M15 11v1M12 14v1.5M10.5 20v-2M13.5 20v-2",
  goutte: "M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z",
};
const PLEINES = ["coeur", "esprit", "etoile"];
export const icone = (nom) =>
  html`<svg class="ic${PLEINES.includes(nom) ? " pleine" : ""}" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRACES[nom]}" /></svg>`;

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

// ornement : décor posé à cheval sur le haut de la fenêtre (médaillon, étendard).
export function ouvrir(titre, contenu, ornement = "") {
  const d = $("feuille");
  d.innerHTML = html`<div class="feuille${ornement ? " ornee" : ""}">${bouton(icone("croix"), "fermer", {}, { classe: "discret fermer", nom: "Fermer" })}${ornement}<h2 id="feuille-titre">${titre}</h2><div class="feuille-corps">${contenu}</div></div>`;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
export const fermer = () => $("feuille").open && $("feuille").close();
