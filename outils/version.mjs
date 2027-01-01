// Met à jour sw.js : liste des fichiers hors ligne et version du cache.
// La version est une empreinte du contenu : toute modification du site la change.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const racine = new URL("../", import.meta.url);
const ENTREES = ["index.html", "style.css", "manifest.webmanifest", "js", "assets"];

const parcourir = (chemin) =>
  /\.\w+$/.test(chemin)
    ? [chemin]
    : readdirSync(new URL(chemin, racine)).sort().flatMap((f) => parcourir(`${chemin}/${f}`));

export function calculer() {
  const fichiers = ENTREES.flatMap(parcourir).filter((f) => !f.endsWith(".txt"));
  const empreinte = createHash("sha256");
  for (const f of fichiers) empreinte.update(f).update(readFileSync(new URL(f, racine)));
  return { version: empreinte.digest("hex").slice(0, 12), fichiers: ["./", ...fichiers.map((f) => "./" + f)] };
}
export const lireSw = () => readFileSync(new URL("sw.js", racine), "utf8");
export const bloc = ({ version, fichiers }) =>
  `/* début généré */\nconst VERSION = "${version}";\nconst FICHIERS = ${JSON.stringify(fichiers, null, 2)};\n/* fin généré */`;

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const c = calculer();
  writeFileSync(new URL("sw.js", racine), lireSw().replace(/\/\* début généré[\s\S]*fin généré \*\//, bloc(c)));
  console.log(`sw.js : version ${c.version}, ${c.fichiers.length} fichiers`);
}
