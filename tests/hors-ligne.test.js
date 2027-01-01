import test from "node:test";
import assert from "node:assert/strict";
import { bloc, calculer, lireSw } from "../outils/version.mjs";

test("sw.js est à jour (sinon : npm run version)", () => {
  assert.ok(lireSw().includes(bloc(calculer())));
});
