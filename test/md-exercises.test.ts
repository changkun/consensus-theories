// The exercises of chapter 28 (zh/ai/28-mediators.md, sec-md-exercises): every
// number and conclusion in the three solutions.

import { test } from "node:test";
import assert from "node:assert/strict";
import { EXAMPLE as WELFARE, THETAS, choose, welfare } from "../src/sim/welfare.ts";
import { EXAMPLE, EXAMPLE_ROWS, fit, fitBest, parseMatrix, predict, r2, status } from "../src/sim/bridging.ts";

test("exercise 1: member 5 needs 5 on S1 for every θ to pick S1; at 4 the minimum ties S1 and S3", () => {
  const withU = (u: number) => WELFARE.map((row, k) => (k === 0 ? [...row.slice(0, 4), u] : row.slice()));
  const unique = (u: number) => THETAS.every((th) => { const c = choose(withU(u), th); return c.tied.length === 1 && c.winner === 0; });
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map(unique), [false, false, false, false, true, true, true]);
  // At 5, S1 is at least as high as S2 and S3 for every member, and its minimum beats S4's mean.
  const t5 = withU(5);
  for (const k of [1, 2]) assert.ok(t5[0].every((v, i) => v >= t5[k][i]));
  assert.ok(Math.min(...t5[0]) > t5[3].reduce((s, v) => s + v, 0) / 5);
  assert.equal(t5[3].reduce((s, v) => s + v, 0) / 5, 3.4);
  // At 4: the welfare of S1 for θ = 0, 0.5, 1, 2, 10, and the tie at the minimum.
  const t4 = withU(4);
  assert.deepEqual([0, 0.5, 1, 2, 10].map((th) => welfare(t4[0], th).toFixed(2)), ["6.00", "5.94", "5.88", "5.75", "4.75"]);
  assert.deepEqual([0, 0.5, 1, 2, 10].map((th) => choose(t4, th).winner), [0, 0, 0, 0, 0]);
  assert.deepEqual(choose(t4, Infinity).tied, [0, 2]);
  // At 3 the pick at θ = 10 is S3 again.
  assert.equal(choose(withU(3), 10).winner, 2);
});

test("exercise 2: rater 1 on note 2, and rater 8 adding a helpful rating", () => {
  const f = fitBest(EXAMPLE);
  // (a) 0.17 + 0.21 + 0.22 + 0.41 × 0.92 with the rounded numbers; the factor term is the largest.
  assert.deepEqual([f.mu, f.rho[0], f.eta[1], f.x[0], f.y[1]].map(r2), [0.17, 0.21, 0.22, 0.41, 0.92]);
  assert.equal(r2(0.17 + 0.21 + 0.22 + 0.41 * 0.92), 0.98);
  assert.equal(r2(predict(f, 0, 1)), 0.99);
  assert.equal(r2(f.x[0] * f.y[1]), 0.38);
  assert.ok(f.x[0] * f.y[1] > Math.max(f.mu, f.rho[0], f.eta[1]));
  // (b) Rater 8 (camp B) rates note 2 helpful.
  const rows = EXAMPLE_ROWS.slice();
  rows[7] = rows[7][0] + "1" + rows[7].slice(2);
  const m = parseMatrix(rows);
  const g = fitBest(m);
  assert.deepEqual(g.eta.map(r2), [0.47, 0.25, 0.06, 0.22, -0.18]);
  assert.equal(status(g.eta[1]), "needs-more");
  assert.equal(r2(f.x[7]), -0.4);
  assert.equal(r2(g.x[7]), -0.08);
  // The same with the best of 1,000 single starts.
  let b = fit(m, { seed: 1 });
  for (let s = 2; s <= 1000; s++) { const q = fit(m, { seed: s }); if (q.loss < b.loss - 1e-10) b = q; }
  assert.ok(Math.abs(b.loss - g.loss) < 1e-9);
});

// Balanced justified representation (def-md-bjr) by brute force: some balanced
// assignment of people to the slate admits no group G with |G| ≥ n/k, statement
// j and threshold τ such that everyone in G has u(j) ≥ τ and u(ω(i)) < τ.
function permutations(a: number[]): number[][] {
  if (a.length <= 1) return [a];
  return a.flatMap((v, i) => permutations([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [v, ...p]));
}
function violated(u: number[][], assigned: number[], k: number): boolean {
  const n = u.length, U = u[0].length, taus = [...new Set(u.flat())];
  for (let mask = 1; mask < 1 << n; mask++) {
    const G = [...Array(n).keys()].filter((i) => mask & (1 << i));
    if (G.length < n / k) continue;
    for (let j = 0; j < U; j++) for (const tau of taus)
      if (G.every((i) => u[i][j] >= tau && u[i][assigned[i]] < tau)) return true;
  }
  return false;
}
// With n = k each statement gets exactly one person, so the assignments are the permutations of the slate.
const bjr = (u: number[][], slate: number[]) => permutations(slate).some((w) => !violated(u, w, slate.length));
// Justified representation for 0/1 approvals: every group of at least n/k people
// who all approve some statement has a member who approves a statement on the slate.
function jr(u: number[][], slate: number[]): boolean {
  const n = u.length, k = slate.length;
  for (let mask = 1; mask < 1 << n; mask++) {
    const G = [...Array(n).keys()].filter((i) => mask & (1 << i));
    if (G.length < n / k) continue;
    for (let j = 0; j < u[0].length; j++)
      if (G.every((i) => u[i][j] === 1) && !G.some((i) => slate.some((s) => u[i][s] === 1))) return false;
  }
  return true;
}

test("exercise 3: {j₁, j₂, j₂′} gives justified representation but not BJR; {j₁, j₁′, j₂} satisfies BJR", () => {
  // Columns j₁, j₁′, j₂, j₂′; members 1 and 2 approve j₁ and j₁′, member 3 approves j₂ and j₂′.
  const u = [[1, 1, 0, 0], [1, 1, 0, 0], [0, 0, 1, 1]];
  const [a, a2, b, b2] = [0, 1, 2, 3];
  assert.equal(jr(u, [a, b, b2]), true);
  assert.equal(bjr(u, [a, b, b2]), false);
  assert.equal(bjr(u, [a, a2, b]), true);
  assert.equal(jr(u, [a, a2, b]), true);
  // In every assignment of {j₁, j₂, j₂′}, member 1 or member 2 gets j₂ or j₂′.
  for (const w of permutations([a, b, b2])) assert.ok([w[0], w[1]].some((s) => s === b || s === b2));
});
