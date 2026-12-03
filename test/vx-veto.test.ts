// Veto players in the chapter on veto, exit and forks (zh/organization/23-exit.md):
// the polygons against the definition, the three properties the chapter proves for
// the unanimity winset (it depends only on the hull, a hull that contains another gives a
// winset inside the other's, it is empty exactly when the status quo lies in the hull),
// the counterexamples to the readings and assumptions the chapter rules out, quota
// monotonicity, the areas against a lens formula and a grid count, and the example.

import { test } from "node:test";
import assert from "node:assert/strict";
import { contains } from "../src/sim/bargaining.ts";
import { dist, dist2 } from "../src/sim/spatial.ts";
import {
  PLAYERS, PROPOSAL, STATUS_QUO, area, gridArea, inHull, inMajority, inQuota, inUnanimity, lensArea, majorityQuota,
  nearestInHull, quotaArea, unanimitySet, type Pt,
} from "../src/sim/veto.ts";

function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
}
const pt = (u: () => number, lo = 0, hi = 10): Pt => [lo + (hi - lo) * u(), lo + (hi - lo) * u()];
const pts = (u: () => number, n: number) => Array.from({ length: n }, () => pt(u));
// The smallest margin by which y is closer to a player than q is (negative: someone prefers q).
const margin = (P: readonly Pt[], q: Pt, y: Pt) => Math.min(...P.map((x) => dist(x, q) - dist(x, y)));

test("the unanimity polygon is the set of points every player prefers to the status quo", () => {
  const u = rng(1);
  let inside = 0, checked = 0;
  for (let c = 0; c < 60; c++) {
    const P = pts(u, 2 + (c % 4)), q = pt(u);
    const W = unanimitySet(P, q, 720);
    for (let i = 0; i < 300; i++) {
      const y = pt(u, -5, 15);
      if (Math.abs(margin(P, q, y)) < 1e-3) continue;
      checked++;
      const member = inUnanimity(P, q, y);
      if (member) inside++;
      assert.equal(W.length >= 3 && contains(W, y as [number, number], 0), member);
    }
  }
  assert.ok(inside > 50 && checked > 15000, `${inside} of ${checked}`);
});

test("(1) a player inside the hull of the others changes nothing", () => {
  const u = rng(2);
  for (let c = 0; c < 200; c++) {
    const P = pts(u, 3 + (c % 3)), q = pt(u);
    // A random convex combination of the others.
    const w = P.map(() => u()), s = w.reduce((a, b) => a + b, 0);
    const d: Pt = [P.reduce((a, p, i) => a + (w[i] / s) * p[0], 0), P.reduce((a, p, i) => a + (w[i] / s) * p[1], 0)];
    const Q = [...P, d];
    for (let i = 0; i < 200; i++) {
      const y = pt(u, -5, 15);
      assert.equal(inUnanimity(Q, q, y), inUnanimity(P, q, y));
    }
    assert.ok(Math.abs(area(unanimitySet(Q, q)) - area(unanimitySet(P, q))) < 1e-6);
  }
});

test("(2) a hull that contains another hull has a winset inside the other's winset", () => {
  const u = rng(3);
  let strict = 0;
  for (let c = 0; c < 200; c++) {
    const P = pts(u, 3), q = pt(u);
    // Two ways to enlarge the hull: add players anywhere, or spread every player away
    // from the centroid by a factor above one.
    const added = [...P, ...pts(u, 1 + (c % 2))];
    const g: Pt = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3];
    const f = 1 + u();
    const spread = P.map((p): Pt => [g[0] + f * (p[0] - g[0]), g[1] + f * (p[1] - g[1])]);
    for (const Q of [added, spread]) {
      for (let i = 0; i < 200; i++) {
        const y = pt(u, -5, 15);
        if (inUnanimity(Q, q, y)) assert.ok(inUnanimity(P, q, y));
      }
      const a = area(unanimitySet(P, q)), b = area(unanimitySet(Q, q));
      assert.ok(b <= a + 1e-6);
      if (b < a - 1e-3) strict++;
    }
  }
  assert.ok(strict > 50);
});

test("(3) the unanimity winset is empty exactly when the status quo lies in the hull", () => {
  const u = rng(4);
  let ins = 0, outs = 0;
  for (let c = 0; c < 400; c++) {
    const P = pts(u, 3 + (c % 3)), q = pt(u);
    if (inHull(P, q)) {
      ins++;
      assert.ok(area(unanimitySet(P, q)) < 1e-9);
      for (let i = 0; i < 200; i++) assert.ok(!inUnanimity(P, q, pt(u, -5, 15)));
    } else {
      outs++;
      // The nearest point of the hull beats the status quo unanimously.
      assert.ok(inUnanimity(P, q, nearestInHull(P, q)));
      assert.ok(area(unanimitySet(P, q, 720)) > 0);
    }
  }
  assert.ok(ins > 30 && outs > 30, `${ins} inside, ${outs} outside`);
});

test("a higher quota never enlarges the winset", () => {
  const u = rng(5);
  for (let c = 0; c < 100; c++) {
    const n = 3 + (c % 3), P = pts(u, n), q = pt(u);
    let prev = Infinity;
    for (let k = 1; k <= n; k++) {
      const a = quotaArea(P, q, k, 240);
      assert.ok(a <= prev + 1e-6, `k=${k}`);
      prev = a;
    }
    for (let i = 0; i < 200; i++) {
      const y = pt(u, -5, 15);
      for (let k = 2; k <= n; k++) if (inQuota(P, q, y, k)) assert.ok(inQuota(P, q, y, k - 1));
    }
  }
});

test("areas: polygons against the lens formula and a grid count", () => {
  const u = rng(6);
  for (let c = 0; c < 50; c++) {
    const P = pts(u, 2), q = pt(u);
    const r1 = dist(P[0], q), r2 = dist(P[1], q);
    const exact = lensArea(r1, r2, dist(P[0], P[1]));
    const poly = area(unanimitySet(P, q, 720));
    // Inscribed polygons lie inside the discs; what they miss is a strip along the
    // lens's boundary no wider than the largest sagitta r(1 - cos(pi/m)).
    const strip = 2 * Math.PI * (r1 + r2) * Math.max(r1, r2) * (1 - Math.cos(Math.PI / 720));
    assert.ok(poly <= exact + 1e-9 && exact - poly <= strip, `${poly} vs ${exact}`);
  }
  for (let c = 0; c < 6; c++) {
    const n = 3 + (c % 3), P = pts(u, n), q = pt(u);
    const k = majorityQuota(n);
    const exact = quotaArea(P, q, k, 720);
    const grid = gridArea(P, q, k, [[-15, -15], [25, 25]], 0.05);
    assert.ok(Math.abs(exact - grid) < 0.01 * exact + 0.1, `${exact} vs ${grid}`);
  }
});

test("three players not on a line: majority always has a winset", () => {
  const u = rng(7);
  for (let c = 0; c < 100; c++) {
    const P = pts(u, 3), q = pt(u);
    assert.ok(quotaArea(P, q, 2, 240) > 0);
  }
});

test("the chapter's example", () => {
  const q = STATUS_QUO;
  const U = [3, 4, 5].map((n) => area(unanimitySet(PLAYERS.slice(0, n), q, 720)));
  const M = [3, 4, 5].map((n) => quotaArea(PLAYERS.slice(0, n), q, majorityQuota(n), 720));
  assert.deepEqual(U.map((a) => a.toFixed(1)), ["11.7", "11.7", "3.9"]);
  assert.deepEqual(M.map((a) => a.toFixed(1)), ["81.6", "59.4", "63.1"]);
  // All five as Moot's maintainers: the winset for each quota, 1 to 5 of 5.
  assert.deepEqual([1, 2, 3, 4, 5].map((k) => quotaArea(PLAYERS, q, k, 720).toFixed(1)), ["224.8", "112.3", "63.1", "28.6", "3.9"]);
  // Player 4 lies in the triangle 123; player 5 does not, and the status quo lies outside every hull.
  assert.ok(inHull(PLAYERS.slice(0, 3), PLAYERS[3]));
  assert.ok(!inHull(PLAYERS.slice(0, 4), PLAYERS[4]));
  for (const n of [3, 4, 5]) assert.ok(!inHull(PLAYERS.slice(0, n), q));
  // The nearest point of the triangle is (3.5, 6), on the side 12, and it beats q unanimously:
  // the squared distances fall from 11.25, 29.25, 58.5 to 2.25, 20.25, 22.5.
  assert.deepEqual(nearestInHull(PLAYERS.slice(0, 3), q), [3.5, 6]);
  assert.ok(inUnanimity(PLAYERS.slice(0, 3), q, [3.5, 6]));
  assert.deepEqual(PLAYERS.slice(0, 3).map((a) => dist2(a, q)), [11.25, 29.25, 58.5]);
  assert.deepEqual(PLAYERS.slice(0, 3).map((a) => dist2(a, [3.5, 6])), [2.25, 20.25, 22.5]);
  // Moved into the triangle, the status quo has no unanimity winset but a majority one.
  const inside: Pt = [5, 4];
  assert.ok(inHull(PLAYERS.slice(0, 3), inside));
  assert.equal(area(unanimitySet(PLAYERS.slice(0, 3), inside)), 0);
  assert.equal(quotaArea(PLAYERS.slice(0, 3), inside, 2, 720).toFixed(1), "5.9");
  assert.ok(inMajority(PLAYERS.slice(0, 3), inside, [5, 5]));
});

test("Moot's rewrite: three of five prefer it, and the unanimity winset is not empty", () => {
  const q = STATUS_QUO, y = PROPOSAL;
  // Exactly maintainers 2, 3 and 4 prefer the proposed rewrite; 1 and 5 do not.
  assert.deepEqual(PLAYERS.map((a) => dist2(a, y) < dist2(a, q)), [false, true, true, true, false]);
  assert.ok(inQuota(PLAYERS, q, y, 3));
  assert.ok(!inQuota(PLAYERS, q, y, 4));
  assert.ok(!inUnanimity(PLAYERS, q, y));
  // Yet the unanimity winset of all five is not empty: about 3.9, and it holds the nearest
  // point of their hull, about (4.4, 7.1).
  assert.equal(area(unanimitySet(PLAYERS, q, 720)).toFixed(1), "3.9");
  const p = nearestInHull(PLAYERS, q);
  assert.deepEqual(p.map((v) => v.toFixed(1)), ["4.4", "7.1"]);
  assert.ok(inUnanimity(PLAYERS, q, p));
});

test("(2) needs the new hull to contain the old one: a longer hull can have a larger winset", () => {
  // Two veto players at (0, 0) and (1, 0), status quo (5, 0): the winset is the second
  // player's disc, radius 4, area 16 pi. Move the second to (-2, 0): the two are farther
  // apart and the hull is longer, but it no longer contains the old one, and the winset
  // is the first player's disc, radius 5, area 25 pi.
  const q: Pt = [5, 0];
  const before: Pt[] = [[0, 0], [1, 0]], after: Pt[] = [[0, 0], [-2, 0]];
  assert.ok(dist(after[0], after[1]) > dist(before[0], before[1]));
  assert.ok(!inHull(after, before[1]));
  const a = area(unanimitySet(before, q, 4000)), b = area(unanimitySet(after, q, 4000));
  assert.ok(Math.abs(a / Math.PI - 16) < 0.01, `${a / Math.PI}`);
  assert.ok(Math.abs(b / Math.PI - 25) < 0.01, `${b / Math.PI}`);
  assert.ok(b > a);
  // A point the new pair prefers that the old pair does not.
  assert.ok(inUnanimity(after, q, [-0.5, 4.5]) && !inUnanimity(before, q, [-0.5, 4.5]));
});

test("the assumptions of the proof: drop one and its conclusion fails", () => {
  // Same distance for everyone. Two players at (0, 0) and (2, 0) with Euclidean preferences;
  // a third at (1, 0), on the segment between them, who counts horizontal distance nine
  // times. With x = (1, 3) both of the first two prefer y = (2.5, 0) and the third does not:
  // he lies in their hull and still shrinks the winset.
  const x: Pt = [1, 3], y: Pt = [2.5, 0];
  const two: Pt[] = [[0, 0], [2, 0]];
  assert.deepEqual(two.map((a) => [dist2(a, y), dist2(a, x)]), [[6.25, 10], [0.25, 10]]);
  assert.ok(inUnanimity(two, x, y));
  const w = (z: Pt) => 9 * (z[0] - 1) ** 2 + z[1] ** 2;
  assert.deepEqual([w(x), w(y)], [9, 20.25]);
  assert.ok(w(y) > w(x));
  assert.ok(inHull(two, [1, 0]));
  // Strict preference. With "no worse than the status quo", x itself would be in every
  // winset, also when it lies in the hull, and (3) would fail: x is no worse than x.
  const tri: Pt[] = PLAYERS.slice(0, 3), inside: Pt = [5, 4];
  assert.ok(tri.every((a) => dist2(a, inside) <= dist2(a, inside)));
  assert.ok(!inUnanimity(tri, inside, inside));
  // The rule. Player 4 lies in the triangle 123; under majority it shrinks the winset.
  assert.equal(quotaArea(PLAYERS.slice(0, 3), STATUS_QUO, 2, 720).toFixed(1), "81.6");
  assert.equal(quotaArea(PLAYERS.slice(0, 4), STATUS_QUO, 3, 720).toFixed(1), "59.4");
});
