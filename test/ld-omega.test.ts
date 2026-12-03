// Ω, 𝒲 and the transformation between them on finite histories.

import { test } from "node:test";
import assert from "node:assert/strict";
import { omegaFrom, toW, wFrom } from "../src/sim/ld-omega.ts";

test("Theorem 1's transformation suspects everyone but the trusted process", () => {
  assert.deepEqual(toW(3, 2), [1, 3]);
  assert.deepEqual(toW(4, 4), [1, 2, 3]);
});

test("Ω holds from the first row after which the correct processes agree on a correct process", () => {
  // Processes 1 and 2 are correct, 3 crashes after row 0.
  const rows = [[3, 3, 3], [3, 1, null], [2, 1, null], [2, 2, null]];
  assert.equal(omegaFrom(rows, [1, 2]), 3);
  // Trusting a crashed process forever is not Ω.
  assert.equal(omegaFrom([[3, 3, null]], [1, 2]), null);
  // Agreement that breaks again in the last row is not "forever".
  assert.equal(omegaFrom([[2, 2, null], [1, 2, null]], [1, 2]), null);
});

test("whenever Ω holds, the transformed output satisfies 𝒲 from the same row on", () => {
  // Every history of three processes, two correct, over three rows; the
  // transformed suspects must satisfy 𝒲 no later than Ω stabilizes.
  const n = 3, correct = [1, 2], crashed = [3];
  const choices = [1, 2, 3];
  let checked = 0;
  for (let code = 0; code < 3 ** 6; code++) {
    const digits = Array.from({ length: 6 }, (_, i) => Math.floor(code / 3 ** i) % 3);
    const rows = [0, 1, 2].map((r) => [choices[digits[2 * r]], choices[digits[2 * r + 1]], null]);
    const k = omegaFrom(rows, correct);
    if (k === null) continue;
    const w = wFrom(rows.map((r) => r.map((t) => (t === null ? null : toW(n, t)))), correct, crashed);
    assert.ok(w !== null && w <= k, `rows ${JSON.stringify(rows)}`);
    checked++;
  }
  assert.ok(checked > 0);
});

test("𝒲 allows a correct process to be suspected by everyone forever", () => {
  // Both correct processes suspect 1 and 3 forever: 3 is crashed and suspected,
  // 2 is never suspected, and 1 is correct yet always suspected.
  assert.equal(wFrom([[[1, 3], [1, 3], null]], [1, 2], [3]), 0);
  // If every correct process is suspected by someone forever, 𝒲 fails.
  assert.equal(wFrom([[[2, 3], [1, 3], null]], [1, 2], [3]), null);
});
