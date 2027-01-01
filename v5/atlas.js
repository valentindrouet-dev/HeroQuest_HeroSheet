"use strict";
const artKey = "guilde-art-v1";
const gearArt = [46, 10, 9, 7, 111, 21, 90, 26, 105, 56, 62, 74, 22];
const magicArt = [23, 49, 37, 113, 51, 59, 108, 89, 86, 54, 114, 18];
const picks = [5, 5, 1, 7],
  order = [
    [1, 4, 7, 3, 6, 9, 2, 5, 8],
    [9, 4, 8, 5, 1, 7, 2, 3, 6],
    [4, 5, 9, 1, 3, 6, 7, 2, 8],
    [1, 5, 9, 2, 3, 7, 4, 6, 8],
  ];
let atlas = null;
function readPack(raw) {
  const x = JSON.parse(raw);
  if (x?.format !== "HQEE-1" || !x.images) throw Error();
  const clean = Object.create(null);
  for (let [k, v] of Object.entries(x.images)) {
    if (
      !/^(c[0-3][1-9]|s[0-3]|t\d{1,3})$/.test(k) ||
      typeof v !== "string" ||
      !/^UklGR[A-Za-z0-9+/]+=*$/.test(v) ||
      atob(v.slice(0, 16)).slice(8) !== "WEBP"
    )
      throw Error();
    clean[k] = "data:image/webp;base64," + v;
  }
  const keys = [...gearArt, ...magicArt, 0, 81, 44, 34, 28].map((n) => "t" + n);
  order.forEach((v, i) => keys.push("s" + i, ...v.map((j) => "c" + i + j)));
  if (!keys.every((k) => clean[k])) throw Error();
  return clean;
}
try {
  let raw = localStorage.getItem(artKey);
  if (raw) atlas = readPack(raw);
} catch {}
const art = (k, c = "thumb") =>
  atlas ? `<img class="${c}" alt="" src="${atlas[k]}">` : "";
const skillArt = (i, k) => "c" + i + order[i][k];
function themes() {
  pop(
    "Illustrations",
    `<p>${atlas ? "Pack HQEE actif · Genseric" : "Thème Livret actif"}</p><p>Choisis le fichier Illustrations-HQEE.json dans Fichiers. Les images restent sur cet appareil, séparées de la sauvegarde. Les portraits personnels sont prioritaires.</p><button class="block primary" onclick="$('themeFile').click()">Importer les illustrations</button>${atlas ? '<button class=block onclick="clearArt()">Revenir au livret</button>' : ""}<small id=hint>Le changement de thème conserve les héros et leur progression.</small>`,
  );
}
function clearArt() {
  localStorage.removeItem(artKey);
  atlas = null;
  hide();
  render();
}
document.getElementById("themeFile").onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  try {
    if (f.size > 2200000) throw Error();
    const raw = await f.text(),
      next = readPack(raw);
    await Promise.all(
      Object.values(next).map((src) => {
        let i = new Image();
        i.src = src;
        return i.decode();
      }),
    );
    localStorage.setItem(artKey, raw);
    atlas = next;
    hide();
    render();
    msg("Illustrations installées");
  } catch {
    if ($("hint"))
      $("hint").textContent =
        "Import impossible. Vérifie le fichier graphique et l’espace disponible.";
  }
};
