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
  heros: "M3 14Q2 4 12 3Q22 4 21 14L19 21 15 22 15 15 19 12 13 13 12 20 11 13 5 12 9 15 9 22 5 21ZM12 3V9",
  carnet: "M5 2H20V22H5Q2 20 5 17H20M4 4V19M8 2V17M14 5L17 9 14 13 11 9ZM9 20H18",
  coeur: "M12 21L3 12C-3 4 7 -1 12 6C17 -1 27 4 21 12Z",
  esprit: "M12 1L21 12 12 23 3 12ZM12 6L7 12 12 18 17 12Z",
  etoile: "M12 2L15 9 22 12 15 15 12 22 9 15 2 12 9 9Z",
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

// Icône peinte, rangée dans assets/icones.
export const dessin = (nom) => html`<img class="ic dessin" src="assets/icones/${nom}.webp" alt="" decoding="sync" />`;

// Bouton relié à une action de app.js. args : valeurs lues par l'action.
// Pièce d'or : partout où l'app montre de l'or.
export const PIECE = html`<img class="piece" src="assets/piece.webp" alt="" />`;
export const bouton = (contenu, action, args = {}, { classe = "", off = false, nom = "", appuye } = {}) =>
  html`<button type="button" class="${classe}" data-action="${action}" data-args="${JSON.stringify(args)}"${off ? html` disabled` : ""}${nom ? html` aria-label="${nom}"` : ""}${appuye === undefined ? "" : html` aria-pressed="${String(!!appuye)}"`}>${contenu}</button>`;

export const onglets = (choix, actif, action, args = {}) =>
  html`<div class="onglets">${choix.map(([v, t]) => bouton(t, action, { ...args, v }, { appuye: v === actif }))}</div>`;

// Dit à VoiceOver ce qui vient de changer, sans rien montrer à l'écran.
export const annoncer = (texte) => ($("annonce").textContent = texte);

// ornement : décor posé à cheval sur le haut de la fenêtre (médaillon, étendard).
export function ouvrir(titre, contenu, ornement = "") {
  const d = $("feuille");
  d.innerHTML = html`<div class="feuille${ornement ? " ornee" : ""}">${bouton(icone("croix"), "fermer", {}, { classe: "discret fermer", nom: "Fermer" })}${ornement}<h2 id="feuille-titre">${titre}</h2><div class="feuille-corps">${contenu}</div></div>`;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
export const fermer = () => $("feuille").open && $("feuille").close();
