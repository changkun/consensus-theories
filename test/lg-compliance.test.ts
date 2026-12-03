// The legitimacy chapter's numbers (zh/organization/20-legitimacy.md): the closed
// forms of the loser's two values against period-by-period sums, the worked
// example and its variations, each comparative statement the text makes about the
// threshold, and the exercise's answer. The winner-loser gaps are in lg-gap.test.ts.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  EXAMPLE, accept, acceptSum, accepts, rStar, subvert, subvertSum, wStar, type Stakes,
} from "../src/sim/lg-compliance.ts";

const close = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);

function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
}

function randomStakes(u: () => number): Stakes {
  const G = 1 + 19 * u();
  return { w: u(), G, L: G * u(), c: 10 * u(), r: u(), delta: 0.95 * u() };
}

test("closed forms equal the period-by-period sums", () => {
  const u = rng(20);
  for (let i = 0; i < 500; i++) {
    const s = randomStakes(u);
    close(accept(s), acceptSum(s, 2000), 1e-6);
    close(subvert(s), subvertSum(s, 2000), 1e-6);
    // The threshold separates the two choices.
    assert.equal(accepts(s), s.r <= rStar(s) + 1e-12);
  }
});

test("the worked example and its variations", () => {
  const s = EXAMPLE;
  close(accept(s), 61.6);
  close(subvert(s), 28);
  close(rStar(s), 0.636);
  assert.ok(accepts(s));
  // Nothing left to the loser and little chance of winning: subvert.
  const bare = { ...s, L: 0, w: 0.1 };
  close(accept(bare), 9);
  assert.ok(!accepts(bare));
  close(rStar(bare), 0.11);
  // Nothing left, but a fair chance of winning: accept.
  const fair = { ...s, L: 0 };
  close(accept(fair), 36);
  assert.ok(accepts(fair));
  // With L = 4 the loser accepts even with no chance of winning.
  close(accept({ ...s, w: 0 }), 40);
  assert.ok(accepts({ ...s, w: 0 }));
  // Strong odds of subversion: subvert.
  close(subvert({ ...s, r: 0.7 }), 68);
  assert.ok(!accepts({ ...s, r: 0.7 }));
});

test("exercise: with L = 0 the loser accepts from w = 28/90 on", () => {
  const s = { ...EXAMPLE, L: 0 };
  close(wStar(s), 28 / 90);
  assert.equal(Math.round(wStar(s) * 1000) / 1000, 0.311);
  assert.ok(accepts({ ...s, w: 0.32 }));
  assert.ok(!accepts({ ...s, w: 0.3 }));
  // With L = 4 no chance of winning is needed.
  assert.equal(wStar(EXAMPLE), 0);
  // With r = 1 and L = 0 no w is enough.
  assert.equal(wStar({ ...s, r: 1 }), Infinity);
});

test("the threshold moves as the text says", () => {
  const u = rng(7);
  const h = 1e-4;
  for (let i = 0; i < 500; i++) {
    const s = randomStakes(u);
    if (s.G - s.L < 1e-3 || s.delta < 1e-3) continue;
    // Rises with the chance of winning, with what a loser keeps, with the cost of subverting.
    assert.ok(rStar({ ...s, w: s.w + h }) > rStar(s));
    assert.ok(rStar({ ...s, L: s.L + h }) > rStar(s));
    assert.ok(rStar({ ...s, c: s.c + h }) > rStar(s));
    // Falls as a period in office is worth more, what a loser keeps held fixed.
    if (s.L * (1 - s.delta * s.w) + (1 - s.delta) * s.c > 1e-3) assert.ok(rStar({ ...s, G: s.G + h }) < rStar(s));
    // With L and c both 0, r* = delta w whatever G is.
    close(rStar({ ...s, L: 0, c: 0 }), s.delta * s.w);
    close(rStar({ ...s, L: 0, c: 0, G: s.G + 3 }), s.delta * s.w);
    // Patience helps accepting exactly when w (G - L) > c.
    const up = rStar({ ...s, delta: s.delta + h }) - rStar(s);
    if (Math.abs(s.w * (s.G - s.L) - s.c) > 1e-3) assert.equal(up > 0, s.w * (s.G - s.L) > s.c);
  }
  // In the example w (G - L) = 2.4 > c = 2: more patience, higher threshold.
  assert.ok(rStar({ ...EXAMPLE, delta: 0.95 }) > rStar(EXAMPLE));
  // With c = 5 it reverses.
  assert.ok(rStar({ ...EXAMPLE, c: 5, delta: 0.95 }) < rStar({ ...EXAMPLE, c: 5 }));
});

test("with no patience the chance of winning plays no part; with nothing at stake the loser always accepts", () => {
  for (const w of [0, 0.3, 1]) close(rStar({ ...EXAMPLE, w, delta: 0 }), 0.6);
  for (const delta of [0, 0.5, 0.9]) assert.ok(rStar({ ...EXAMPLE, L: EXAMPLE.G, delta }) >= 1);
  assert.ok(accepts({ ...EXAMPLE, L: 10, r: 1 }));
});
