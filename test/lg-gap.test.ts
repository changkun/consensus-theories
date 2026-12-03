// The winner-loser gap the chapter computes from Nadeau et al.'s Table 1
// (zh/organization/20-legitimacy.md, @tbl-lg-gap and @fig-lg-gap): each group's
// effect at the mean and one standard deviation either side, the gap, the index
// at which losers are as satisfied as non-voters, and the spread across elections.

import { test } from "node:test";
import assert from "node:assert/strict";
import { NADEAU, NADEAU_MODEL1, X_RANGE, fixed, gapAt, loserAt, loserParity, spread, winnerAt } from "../src/sim/lg-gap.ts";

const close = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);

test("each group's effect and the gap at the mean and one SD either side (the table's rows)", () => {
  const rows: Array<[number, string, string, string]> = [
    [0.68, "0.324", "-0.001", "0.325"],
    [0.82, "0.262", "0.052", "0.210"],
    [0.96, "0.200", "0.104", "0.096"],
  ];
  for (const [x, w, l, g] of rows) {
    assert.equal(fixed(winnerAt(x)), w, `winner at ${x}`);
    assert.equal(fixed(loserAt(x)), l, `loser at ${x}`);
    assert.equal(fixed(gapAt(x)), g, `gap at ${x}`);
  }
  // The rows are the mean and one standard deviation either side.
  close(NADEAU.mean - NADEAU.sd, 0.68);
  close(NADEAU.mean + NADEAU.sd, 0.96);
  // Rounded to two places, the gap falls from 0.33 to 0.10.
  assert.equal(fixed(gapAt(0.68), 2), "0.33");
  assert.equal(fixed(gapAt(0.82), 2), "0.21");
  assert.equal(fixed(gapAt(0.96), 2), "0.10");
});

test("winners gain less and losers more as the index rises; losers cross non-voters near 0.68", () => {
  for (let x = X_RANGE[0]; x <= X_RANGE[1]; x += 0.01) {
    assert.ok(winnerAt(x + 0.01) < winnerAt(x));
    assert.ok(loserAt(x + 0.01) > loserAt(x));
    assert.ok(gapAt(x) > 0);
  }
  close(loserParity(), 0.256 / 0.375);
  assert.equal(fixed(loserParity(), 2), "0.68");
  close(loserAt(loserParity()), 0);
  assert.ok(loserAt(0.67) < 0 && loserAt(0.69) > 0);
  // The gap's slope: 0.882 at x = 0, falling 0.819 per unit of the index.
  close(gapAt(0), 0.882);
  close(gapAt(1) - gapAt(0), -0.819);
});

test("Model 1 and the spread across elections", () => {
  // Model 1: winners 0.244 and losers 0.049 above non-voters, a gap of about 0.2.
  assert.equal(fixed(NADEAU_MODEL1.winner - NADEAU_MODEL1.loser, 1), "0.2");
  assert.ok(NADEAU_MODEL1.winner / NADEAU_MODEL1.loser > 4.9 && NADEAU_MODEL1.winner / NADEAU_MODEL1.loser < 5.1);
  // One SD of each group's effect across elections, from the printed variances.
  assert.equal(fixed(spread.winner, 2), "0.21");
  assert.equal(fixed(spread.loser, 2), "0.15");
  // The drawn range: two SD below the mean to the top of the index.
  close(X_RANGE[0], 0.54);
  assert.equal(X_RANGE[1], 1);
});
