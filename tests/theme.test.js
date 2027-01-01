import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { estTheme, lireTheme } from "../js/theme-local.mjs";
import { estPack } from "../js/illustrations.js";

const heros = ["barbare", "nain", "elfe", "enchanteur"].flatMap((c) => ["fiche", "medaillon", "table"].map((v) => `${c}-${v}`));
const CLES = ["bandeau", "base", "delthrak", "depart", "etendard", "fond-tete", "logo", "metal", "note", "parchemin", "tresor", ...heros];
const PNG = btoa("\x89PNG\r\n\x1a\n");
const JPG = btoa("\xff\xd8\xff");
const theme = () => ({ format: "COMPAGNON-1", images: Object.fromEntries(CLES.map((c) => [c, c === "parchemin" ? JPG : PNG])) });

test("le thème et le pack HQEE ne se confondent pas", () => {
  assert.ok(estTheme(theme()) && !estPack(theme()));
  assert.ok(!estTheme({ format: "HQEE-1" }) && !estTheme(null) && !estTheme({ version: 3 }));
});

test("un thème complet est lu, un thème incomplet ou abîmé est refusé", () => {
  assert.equal(lireTheme(theme()).size, 23);
  const sans = theme();
  delete sans.images.logo;
  assert.throws(() => lireTheme(sans));
  assert.throws(() => lireTheme({ ...theme(), images: { ...theme().images, logo: "AAAA" } }));
});

test("aucun fichier privé dans le dépôt", () => {
  const suivis = execFileSync("git", ["ls-files", "-co", "--exclude-standard"], { encoding: "utf8", cwd: new URL("..", import.meta.url) });
  assert.doesNotMatch(suivis, /Theme-|Illustrations-|HQEE|prive\/|references\/|Kit-HeroSheet/);
});
