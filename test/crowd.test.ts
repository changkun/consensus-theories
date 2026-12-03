// Aggregating estimates and answers (src/sim/crowd.ts): the error identity by
// hand on the chapter's Moot table and on sampled estimates, a shared bias
// that averaging keeps, the surprisingly popular rule on McCoy and Prelec's
// footnote example and on the book's model population, and the counts the
// chapter quotes.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  majorityChoice, MOOT_ESTIMATES, MOOT_LEADER_END, MOOT_TRUTH, parts, sampleEstimates, spChoice, spCounts, spExact, spModel, spPanel,
  twoSignals,
} from "../src/sim/crowd.ts";

const near = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, `${a} vs ${b}`);

test("the Moot table by hand: 0.16 = 4.4 - 4.24", () => {
  const p = parts(MOOT_ESTIMATES, MOOT_TRUTH);
  near(p.mean, 10.4);
  // squared errors 16, 4, 0, 1, 1
  near(p.individual, 22 / 5);
  // deviations from the mean 3.6, -2.4, -0.4, -1.4, 0.6; squares sum to 21.2
  near(p.diversity, 21.2 / 5);
  near(p.crowd, 0.16);
  near(p.crowd, p.individual - p.diversity);
  // the opinion leader's end point of chapter 16 is worse than the average member
  near((MOOT_LEADER_END - MOOT_TRUTH) ** 2, 6.25);
  assert.ok((MOOT_LEADER_END - MOOT_TRUTH) ** 2 > p.individual);
  // how many of the five are farther from the truth than the mean (all but none: 0.4 away)
  assert.equal(MOOT_ESTIMATES.filter((x) => Math.abs(x - MOOT_TRUTH) > Math.abs(p.mean - MOOT_TRUTH)).length, 4);
});

test("the identity holds on sampled estimates, whatever the bias and spread", () => {
  for (const [n, bias, sd] of [[5, 0, 1], [50, 3, 2], [1000, -1, 10], [2, 0.5, 0]] as const) {
    for (let seed = 1; seed <= 20; seed++) {
      const xs = sampleEstimates(n, 100, bias, sd, seed);
      const p = parts(xs, 100);
      near(p.crowd, p.individual - p.diversity, 1e-6 * Math.max(1, p.individual));
      assert.ok(p.crowd <= p.individual + 1e-9);
    }
  }
});

test("a shared bias stays in the mean: with many estimators the crowd error tends to bias^2, not 0", () => {
  const big = parts(sampleEstimates(200000, 100, 3, 10, 7), 100);
  near(big.crowd, 9, 0.5);
  const unbiased = parts(sampleEstimates(200000, 100, 0, 10, 7), 100);
  assert.ok(unbiased.crowd < 0.01);
  // the average individual error is bias^2 + sd^2 and does not shrink with n
  near(big.individual, 109, 2);
});

test("McCoy and Prelec's footnote 5: 0.8 and 0.7, uniform prior", () => {
  const t = twoSignals(0.8, 0.7);
  near(t.postA("a"), 0.4 / 0.75); // 0.5333 > 1/2: an a-holder votes A
  near(t.postA("b"), 0.1 / 0.25); // 0.4 < 1/2: a b-holder votes B
  near(t.pred("a"), 0.8 * 0.4 / 0.75 + 0.7 * 0.35 / 0.75); // 0.75333
  near(t.pred("b"), 0.8 * 0.4 + 0.7 * 0.6); // 0.74
  // the world is B: 70% vote A, the majority is wrong; the predicted A share is 0.74933
  near(t.predicted("B"), 0.7 * t.pred("a") + 0.3 * t.pred("b"));
  near(Math.round(t.predicted("B") * 100000) / 100000, 0.74933);
  assert.equal(spChoice(t.actual("B"), t.predicted("B")), "no"); // A less popular than predicted: B
  assert.equal(majorityChoice(t.actual("B")), "yes"); // A has the majority
  // the world is A: 80% vote A, predicted 0.75067, A selected
  near(Math.round(t.predicted("A") * 100000) / 100000, 0.75067);
  assert.equal(spChoice(t.actual("A"), t.predicted("A")), "yes");
  // every prediction lies strictly between aB and aA, so the average does too
  for (const s of ["a", "b"] as const) assert.ok(t.pred(s) > 0.7 && t.pred(s) < 0.8);
});

test("the book's model population: SP picks No whenever fq > 0; the majority only when fq > 1/2", () => {
  for (const f of [0.05, 0.2, 0.4, 0.6, 0.9]) for (const q of [0.3, 0.7, 1]) {
    const e = spExact(f, q);
    assert.equal(e.sp, "no", `f ${f} q ${q}`);
    assert.equal(e.majority, f * q > 0.5 ? "no" : "yes", `f ${f} q ${q}`);
    // in world Yes everyone votes Yes and SP keeps Yes
    assert.equal(spExact(f, q, "yes").sp, "yes");
  }
  // nobody informed (or an uninformative signal): actual equals predicted, nothing is selected
  assert.equal(spExact(0, 0.8).sp, "tie");
  assert.equal(spExact(0.3, 0).sp, "tie");
  // the chapter's default: f = 0.2, q = 0.8
  const d = spExact(0.2, 0.8);
  near(d.actualYes, 0.84);
  near(spModel(0.2, 0.8).predY, (1 + 0.84 ** 2) / 1.84);
  near(d.predictedYes, 0.84 * (1 + 0.84 ** 2) / 1.84 + 0.16 * 0.84);
});

test("sampled panels: the counts the chapter quotes", () => {
  const c = spCounts(0.2, 0.8, 30, 1000);
  assert.deepEqual(c, { sp: c.sp, majority: c.majority, panels: 1000 });
  assert.ok(c.majority < 50, `majority ${c.majority}`);
  assert.ok(c.sp > 600, `sp ${c.sp}`);
});

test("sampled panels at lambda = 0.2, q = 0.8: the rule errs exactly when fewer than 3 of 30 receive No", () => {
  let wrong = 0;
  for (let seed = 1; seed <= 1000; seed++) {
    const p = spPanel(0.2, 0.8, 30, seed);
    const no = Math.round((1 - p.actualYes) * 30);
    assert.equal(p.sp === "no", no >= 3, `seed ${seed}: ${no} receive No`);
    if (p.sp !== "no") { wrong++; assert.equal(p.sp, "yes"); assert.ok(p.actualYes > p.predictedYes); }
    assert.equal(p.majority, "yes");
  }
  assert.equal(wrong, 1000 - 855);
  assert.deepEqual(spCounts(0.6, 0.8, 30, 1000), { sp: 994, majority: 346, panels: 1000 });
});

test("exercise: the identity on 7, 9, 13, 15 with true value 10, and after a shared shift of 2", () => {
  const a = parts([7, 9, 13, 15], 10);
  assert.deepEqual([a.mean, a.crowd, a.individual, a.diversity], [11, 1, 11, 10]);
  const b = parts([9, 11, 15, 17], 10);
  assert.deepEqual([b.mean, b.crowd, b.individual, b.diversity], [13, 9, 19, 10]);
});

test("exercise: alpha = 0.9, beta = 0.6, uniform prior; the rule picks the true world, the majority picks A", () => {
  const t = twoSignals(0.9, 0.6);
  near(t.postA("a"), 0.6, 1e-12);
  near(t.postA("b"), 0.2, 1e-12);
  near(t.pred("a"), 0.78, 1e-12);
  near(t.pred("b"), 0.66, 1e-12);
  near(t.predicted("B"), 0.732, 1e-12);
  near(t.actual("B") - t.predicted("B"), 0.3 * (0 - 0.44), 1e-12);
  assert.equal(spChoice(t.actual("B"), t.predicted("B")), "no"); // A is less popular than predicted: pick B
  assert.equal(majorityChoice(t.actual("B")), "yes"); // 60% vote A
  near(t.predicted("A"), 0.768, 1e-12);
  near(t.actual("A") - t.predicted("A"), 0.3 * (1 - 0.56), 1e-12);
  assert.equal(spChoice(t.actual("A"), t.predicted("A")), "yes");
});
