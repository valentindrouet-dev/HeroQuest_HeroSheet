import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { estPack, lirePack } from "../js/illustrations.js";
import { CLASSES } from "../js/donnees.js";

const webp = readFileSync(new URL("../assets/heros/nain-visage.webp", import.meta.url)).toString("base64");
const complet = () => {
  const images = {};
  for (let c = 0; c < 4; c++) {
    images["s" + c] = webp;
    for (let n = 1; n < 10; n++) images[`c${c}${n}`] = webp;
  }
  for (let n = 0; n < 120; n++) images["t" + n] = webp;
  return { format: "HQEE-1", images };
};

test("le pack d'illustrations est reconnu et lu", () => {
  const pack = complet();
  assert.ok(estPack(pack));
  assert.ok(!estPack({ version: 3 }) && !estPack(null));
  assert.equal(lirePack(pack).t46[0], 0x52);
});
test("chaque classe a ses trois portraits", () => {
  for (const c of Object.keys(CLASSES))
    for (const v of ["buste", "visage", "scene"]) assert.ok(existsSync(new URL(`../assets/heros/${c}-${v}.webp`, import.meta.url)), `${c}-${v}`);
});
test("un pack incomplet ou douteux est refusé en entier", () => {
  const sans = complet();
  delete sans.images.t46;
  assert.throws(() => lirePack(sans), /t46/);
  const faux = complet();
  faux.images.t46 = Buffer.from("<svg onload=alert(1)>").toString("base64");
  assert.throws(() => lirePack(faux), /t46/);
  const cle = complet();
  cle.images["../x"] = webp;
  assert.throws(() => lirePack(cle));
});
