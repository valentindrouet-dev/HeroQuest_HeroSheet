// Extension facultative de présentation. Ne touche jamais à la campagne ni à HQEE.
const CACHE = "herosheet-theme-local-v1";
const FICHIER = new URL("../theme-compagnon.json", import.meta.url).href;
const noms = [
  "bandeau","base","delthrak","depart","etendard","fond-tete","logo","metal","note","parchemin","tresor",
  ...["barbare","nain","elfe","enchanteur"].flatMap(c => ["fiche","medaillon","table"].map(v => c+"-"+v))
];
let urls = new Map();
export const estTheme = p => p?.format === "COMPAGNON-1";
export const imageTheme = id => urls.get(id);
export const actif = () => urls.size > 0;
export function lireTheme(p) {
  if (!estTheme(p) || !p.images || Object.keys(p.images).length !== noms.length) throw Error("Thème incomplet");
  const images = new Map();
  for (const id of noms) {
    const s = p.images[id];
    if (typeof s !== "string" || s.length > 1000000) throw Error("Fichier invalide · "+id);
    const b = Uint8Array.from(atob(s), c => c.charCodeAt(0));
    const jpg = id === "parchemin";
    const signature = jpg ? [255,216,255] : [137,80,78,71,13,10,26,10];
    if (!signature.every((v,i)=>b[i]===v)) throw Error("Image invalide · "+id);
    images.set(id, new Blob([b], {type: jpg ? "image/jpeg" : "image/png"}));
  }
  return images;
}
function liberer(liste) { for (const u of liste.values()) URL.revokeObjectURL(u); }
function appliquer(liste) { liberer(urls); urls = liste; }
async function preparer(p) {
  const liste = new Map();
  try {
    for (const [k,b] of lireTheme(p)) {
      const u = URL.createObjectURL(b);
      liste.set(k,u);
      const img = new Image();
      img.src = u;
      await img.decode();
      if (img.naturalWidth*img.naturalHeight > 8000000) throw Error("Image trop grande");
    }
    return liste;
  } catch(e) { liberer(liste); throw e; }
}
export async function installer(p) {
  const liste = await preparer(p);
  try {
    await (await caches.open(CACHE)).put(FICHIER, new Response(JSON.stringify(p)));
  } catch(e) { liberer(liste); throw e; }
  appliquer(liste);
}
export async function retrouver() {
  try {
    const r = await caches.match(FICHIER,{cacheName:CACHE});
    if (r) appliquer(await preparer(await r.json()));
  } catch { /* L'interface reste utilisable avec les ressources du dépôt. */ }
  return actif();
}
export async function retirer() {
  await caches.delete(CACHE);
  appliquer(new Map());
}
