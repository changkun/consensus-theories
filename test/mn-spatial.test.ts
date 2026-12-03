// Majority rule in the plane (src/sim/spatial.ts), for the McKelvey section of the
// chapter on manipulation and agenda control: median lines, the yolk, the agenda
// construction (every step wins its vote, the last step reaches the target), and the
// two configurations with a core, where every winning proposal is closer to the core.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CONFIGS, CORE_EPS, agenda, beats, dist, isMedianLine, medianOffset, normals, stepAlong, votesFor, yolk, type Pt,
} from "../src/sim/spatial.ts";
import { rng } from "bookkit/figures/lib/random.ts";

const checkAgenda = (voters: Pt[], start: Pt, target: Pt) => {
  const a = agenda(voters, start, target);
  assert.ok(a.reached, `not reached: ${JSON.stringify({ voters, start, target, reason: a.reason })}`);
  assert.deepEqual(a.points[0], start);
  assert.deepEqual(a.points[a.points.length - 1], target);
  assert.equal(a.steps.length, a.points.length - 1);
  for (let i = 1; i < a.points.length; i++) {
    assert.ok(beats(voters, a.points[i], a.points[i - 1]), `step ${i} does not win`);
    assert.equal(a.steps[i - 1].votes, votesFor(voters, a.points[i], a.points[i - 1]));
  }
  // Every step but the last moves farther from the yolk's centre, and no step moves
  // more than 2r outward (Feld, Grofman and Miller, Agenda Proposition 5).
  for (let i = 1; i < a.points.length - 1; i++) assert.ok(dist(a.points[i], a.yolk.c) > dist(a.points[i - 1], a.yolk.c));
  for (let i = 1; i < a.points.length; i++) assert.ok(dist(a.points[i], a.yolk.c) <= dist(a.points[i - 1], a.yolk.c) + 2 * a.yolk.r + 1e-6);
  return a;
};

test("every normal has one median line, and it is a median line", () => {
  for (const c of Object.values(CONFIGS)) for (const u of normals(c.voters, 90)) assert.ok(isMedianLine(c.voters, u, medianOffset(c.voters, u)));
});

test("a step toward the median line and short of the reflection wins with the voters on the line or beyond", () => {
  const { voters } = CONFIGS.five;
  const r = rng(3);
  for (let k = 0; k < 500; k++) {
    const x: Pt = [r() * 16 - 8, r() * 16 - 8];
    const a = Math.PI * r();
    const u: Pt = [Math.cos(a), Math.sin(a)];
    const t = medianOffset(voters, u);
    if (Math.abs(t - (x[0] * u[0] + x[1] * u[1])) < 1e-6) continue;
    const y = stepAlong(x, u, t, 0.1 + 0.8 * r());
    const side = Math.sign(t - (x[0] * u[0] + x[1] * u[1]));
    const far = voters.filter((v) => side * (v[0] * u[0] + v[1] * u[1] - t) >= 0);
    assert.ok(far.length * 2 > voters.length);
    for (const v of far) assert.ok(dist(v, y) < dist(v, x));
    assert.ok(beats(voters, y, x));
  }
});

test("the yolk of three voters is the incircle of their triangle", () => {
  const Y = yolk(CONFIGS.three.voters);
  // Triangle (-3,-2), (3,-2), (0,3): area 15, half perimeter 3 + sqrt(34).
  const r = 15 / (3 + Math.sqrt(34));
  assert.ok(Math.abs(Y.r - r) < 1e-3, `${Y.r} vs ${r}`);
  assert.ok(Math.abs(Y.c[0]) < 1e-3 && Math.abs(Y.c[1] - (-2 + r)) < 1e-3);
});

test("the figure's two configurations without a core: five steps each, every step wins, the target is reached", () => {
  const three = checkAgenda(CONFIGS.three.voters, CONFIGS.three.start, CONFIGS.three.target);
  assert.equal(three.points.length - 1, 5);
  assert.deepEqual(three.steps.map((s) => s.votes), [2, 2, 2, 2, 2]);
  const five = checkAgenda(CONFIGS.five.voters, CONFIGS.five.start, CONFIGS.five.target);
  assert.equal(five.points.length - 1, 5);
  assert.deepEqual(five.steps.map((s) => s.votes), [3, 3, 3, 3, 3]);
  // The target of the three-voter case lies outside the triangle of ideal points: every
  // voter prefers some point of the triangle to it (the projection onto the nearest side).
  const [a, b, c] = CONFIGS.three.voters;
  const g = CONFIGS.three.target;
  const cross = (p: Pt, q: Pt, s: Pt) => (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]);
  const inside = [cross(a, b, g), cross(b, c, g), cross(c, a, g)].every((x) => x > 0);
  assert.equal(inside, false);
});

test("random configurations of three, five and seven voters: the construction ends, as the chapter argues", () => {
  // The chapter's termination argument: some median line tangent to the yolk has x on the
  // centre's side, and step 3 along it raises the squared distance from the centre by at
  // least (2s + 1.6r)·1.6r >= 2.56r²; once x is more than 2r farther out than the target,
  // the target beats x (Feld, Grofman and Miller, Corollary 5.1). So every step but the last
  // gains at least 2.56r², and the steps are at most 1 + ceil(((D + 2r)² - d0²) / 2.56r²).
  // The chapter quotes the count of 1,400 pairs.
  const r = rng(21);
  let pairs = 0;
  for (const n of [3, 5, 7]) for (let k = 0; k < 20; k++) {
    const voters: Pt[] = Array.from({ length: n }, () => [r() * 10 - 5, r() * 10 - 5] as Pt);
    const Y = yolk(voters);
    if (Y.r < 0.2) continue;
    for (let j = 0; j < 25; j++) {
      const start: Pt = [r() * 16 - 8, r() * 16 - 8], target: Pt = [r() * 16 - 8, r() * 16 - 8];
      const a = agenda(voters, start, target, 200, Y);
      assert.ok(a.reached, JSON.stringify({ voters, start, target }));
      const steps = a.points.length - 1;
      for (let i = 1; i < steps; i++) {
        assert.ok(beats(voters, a.points[i], a.points[i - 1]));
        assert.ok(dist(a.points[i], Y.c) ** 2 - dist(a.points[i - 1], Y.c) ** 2 >= 2.56 * Y.r * Y.r - 1e-9);
      }
      const bound = 1 + Math.max(0, Math.ceil(((dist(target, Y.c) + 2 * Y.r) ** 2 - dist(start, Y.c) ** 2) / (2.56 * Y.r * Y.r)));
      assert.ok(steps <= bound, `${steps} > ${bound}`);
      pairs++;
    }
  }
  assert.equal(pairs, 1400);
});

test("a smaller yolk needs a longer agenda to the same target", () => {
  // The chapter's table quotes these: radii about 1.24, 0.71, 0.37; at least 4, 6, 12
  // steps by Agenda Proposition 6 (k >= (D - d0) / 2r); 5, 10, 16 steps taken.
  const runs = [3, 1.5, 0.75].map((h) => {
    const voters: Pt[] = [[-3, -2], [3, -2], [0, -2 + h]];
    const Y = yolk(voters);
    const least = Math.ceil((dist([6, 5], Y.c) - dist([0, -1.5], Y.c)) / (2 * Y.r));
    return { r: Y.r, least, a: checkAgenda(voters, [0, -1.5], [6, 5]) };
  });
  assert.deepEqual(runs.map((x) => x.r.toFixed(2)), ["1.24", "0.71", "0.37"]);
  assert.deepEqual(runs.map((x) => x.least), [4, 6, 12]);
  assert.deepEqual(runs.map((x) => x.a.points.length - 1), [5, 10, 16]);
});

test("the default agenda: from 0.2 to 8.0 units from the yolk's centre, at least 3 steps by Agenda Proposition 6, 5 taken", () => {
  const { voters, start, target } = CONFIGS.three;
  const Y = yolk(voters);
  const a = agenda(voters, start, target);
  const d = a.points.map((q) => dist(q, Y.c));
  assert.deepEqual([d[0].toFixed(1), d[d.length - 1].toFixed(1), Math.max(...d).toFixed(1), Y.r.toFixed(2)], ["0.2", "8.0", "9.6", "1.70"]);
  assert.equal(Math.max(...d), d[4]);
  assert.equal(Math.ceil((d[d.length - 1] - d[0]) / (2 * Y.r)), 3);
  assert.equal(a.points.length - 1, 5);
});

test("with a core (three voters on a line, or a centre with symmetric pairs) every winning proposal is closer to it", () => {
  for (const key of ["line", "symmetric"]) {
    const c = CONFIGS[key];
    const Y = yolk(c.voters);
    assert.ok(Y.r < CORE_EPS, `${key}: radius ${Y.r}`);
    const core: Pt = key === "line" ? [0, 0] : [0, 0];
    assert.ok(dist(Y.c, core) < 1e-4);
    const a = agenda(c.voters, c.start, c.target);
    assert.equal(a.reached, false);
    assert.equal(a.reason, "core");
    const r = rng(11);
    let wins = 0;
    for (let k = 0; k < 4000; k++) {
      const x: Pt = [r() * 16 - 8, r() * 16 - 8], y: Pt = [r() * 16 - 8, r() * 16 - 8];
      if (beats(c.voters, y, x)) { wins++; assert.ok(dist(y, core) < dist(x, core)); }
    }
    assert.ok(wins > 1000);
    // The target is farther from the core than the status quo, so no agenda reaches it.
    assert.ok(dist(c.target, core) > dist(c.start, core));
    // Nothing beats the core.
    for (let k = 0; k < 1000; k++) assert.equal(beats(c.voters, [r() * 16 - 8, r() * 16 - 8], core), false);
  }
});
