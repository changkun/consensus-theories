// The possible-worlds model behind the conventions chapter: the muddy children,
// the acknowledgement chain, Aumann's example and theorem, and the 2x2 game.
// Every number the chapter quotes from these models is pinned here, and so is
// the answer to each exercise.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  AGENT_A,
  AGENT_B,
  AUMANN,
  AUMANN_EVENT,
  E,
  Ej,
  K,
  ackFrame,
  ackWorld,
  advantage,
  atLeast,
  bestResponse,
  chainToFailure,
  common,
  proposedFact,
  depth,
  expectedPayoff,
  indifferentEverywhere,
  ladder,
  meetProbability,
  mixedEquilibrium,
  muddy,
  muddyFrame,
  popcount,
  posterior,
  posteriorCommon,
  pureEquilibria,
  rung,
  type Frame,
  type Partitioned,
} from "../src/sim/knowledge.ts";
import { rng } from "bookkit/figures/lib/random.ts";

const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-12, `${a} vs ${b}`);

test("depth agrees with applying E again and again", () => {
  for (const frame of [muddyFrame(3), muddyFrame(4), ackFrame(5)]) {
    const r = rng(7);
    for (let trial = 0; trial < 40; trial++) {
      const phi = Array.from({ length: frame.size }, () => r() < 0.85);
      for (let w = 0; w < frame.size; w++) {
        const d = depth(frame, phi, w);
        for (let j = 0; j <= frame.size + 1; j++) assert.equal(Ej(frame, phi, j)[w], j <= d, `world ${w}, j ${j}`);
      }
    }
  }
});

test("K is truthful and E implies K for each agent", () => {
  const frame = muddyFrame(3);
  const phi = atLeast(3, 1);
  for (let i = 0; i < 3; i++) K(frame, i, phi).forEach((k, w) => assert.ok(!k || phi[w]));
  const e = E(frame, phi);
  for (let i = 0; i < 3; i++) e.forEach((x, w) => assert.ok(!x || K(frame, i, phi)[w]));
});

test("muddy children: before the announcement E^(k-1) holds and E^k does not", () => {
  for (let n = 1; n <= 6; n++) {
    const frame = muddyFrame(n);
    const phi = atLeast(n, 1);
    for (let w = 1; w < 1 << n; w++) assert.equal(depth(frame, phi, w), popcount(w) - 1);
  }
});

test("muddy children: with the announcement, k muddy children say yes in round k", () => {
  for (let n = 1; n <= 7; n++)
    for (let w = 1; w < 1 << n; w++) {
      const run = muddy(n, w, 1);
      const k = popcount(w);
      assert.equal(run.yesRound, k, `n ${n}, world ${w}`);
      assert.equal(run.stalled, false);
      const yes = run.rounds[k].answers!;
      // Exactly the muddy children say yes; every earlier answer is no.
      yes.forEach((a, i) => assert.equal(a, (w & (1 << i)) !== 0));
      for (let t = 1; t < k; t++) assert.ok(run.rounds[t].answers!.every((a) => !a));
      // After the announcement "at least one" is common knowledge.
      const live = new Set(run.rounds[0].live);
      assert.ok(!live.has(0));
    }
});

test("muddy children: each no-round rules out the worlds with that many muddy children", () => {
  const run = muddy(3, 0b111, 1);
  assert.deepEqual(run.rounds.map((r) => r.live.length), [7, 4, 1, 1]);
  assert.ok(run.rounds[1].live.every((w) => popcount(w) >= 2));
  assert.ok(run.rounds[2].live.every((w) => popcount(w) >= 3));
});

test("muddy children: without the announcement nobody ever says yes", () => {
  for (let n = 1; n <= 7; n++)
    for (let w = 0; w < 1 << n; w++) {
      const run = muddy(n, w, 0);
      assert.equal(run.yesRound, null);
      // The first round rules nothing out, so every later round is the same round again.
      assert.equal(run.stalled, true);
      assert.equal(run.rounds.length, 2);
      assert.equal(run.rounds[1].live.length, 1 << n);
    }
});

test("muddy children: with two muddy children, E holds before the father speaks and C does not", () => {
  // This is why a private telling adds nothing when k >= 2: every child already
  // knows that someone is muddy, yet it is not common knowledge.
  const n = 3;
  const frame = muddyFrame(n);
  const phi = atLeast(n, 1);
  assert.ok(E(frame, phi)[0b011]);
  assert.ok(!common(frame, phi, 0b011));
});

test("exercise: announcing 'at least two' makes k >= 2 muddy children say yes in round k - 1", () => {
  for (let n = 2; n <= 7; n++)
    for (let w = 0; w < 1 << n; w++) {
      const k = popcount(w);
      if (k < 2) continue;
      assert.equal(muddy(n, w, 2).yesRound, k - 1);
    }
});

test("acknowledgements: after d delivered messages E^d holds and E^(d+1) does not", () => {
  for (const max of [1, 2, 6, 12]) {
    const frame = ackFrame(max);
    const phi = proposedFact(max);
    for (let d = 0; d <= max; d++) {
      assert.equal(depth(frame, phi, ackWorld(d)), d);
      assert.ok(!common(frame, phi, ackWorld(d)));
    }
  }
});

test("acknowledgements: the ladder K_B, K_A K_B, ... holds up to rung d", () => {
  assert.deepEqual(rung(1), [AGENT_B]);
  assert.deepEqual(rung(2), [AGENT_A, AGENT_B]);
  assert.deepEqual(rung(3), [AGENT_B, AGENT_A, AGENT_B]);
  const max = 6;
  for (let d = 0; d <= max; d++)
    ladder(max, d).forEach((holds, s) => assert.equal(holds, s + 1 <= d, `d ${d}, rung ${s + 1}`));
});

test("acknowledgements: the chain back to the world where A never proposed", () => {
  const max = 6;
  const frame: Frame = ackFrame(max);
  const chain = chainToFailure(frame, proposedFact(max), ackWorld(3));
  // From (proposed, 3) to (proposed, 2) A cannot tell, to (proposed, 1) B cannot,
  // to (proposed, 0) A cannot, to "never proposed" B cannot.
  assert.deepEqual(chain.map((s) => s.world), [4, 3, 2, 1, 0]);
  assert.deepEqual(chain.slice(1).map((s) => s.agent), [AGENT_A, AGENT_B, AGENT_A, AGENT_B]);
});

test("exercise: message 4 lost: K_B K_A K_B holds, K_A K_B K_A K_B does not", () => {
  const rungs = ladder(6, 3);
  assert.equal(rungs[2], true);
  assert.equal(rungs[3], false);
});

test("Aumann's example: posteriors 1/2 and 1/3, each known to the other, not common knowledge", () => {
  const alpha = 0;
  close(posterior(AUMANN, 0, AUMANN_EVENT, alpha), 1 / 2);
  close(posterior(AUMANN, 1, AUMANN_EVENT, alpha), 1 / 3);
  // Person 1's cell {α, β}: person 2's posterior is 1/3 in both, so 1 knows it.
  close(posterior(AUMANN, 1, AUMANN_EVENT, 1), 1 / 3);
  // Person 2's cell {α, β, γ}: person 1's posterior is 1/2 in all three.
  for (const w of [0, 1, 2]) close(posterior(AUMANN, 0, AUMANN_EVENT, w), 1 / 2);
  // At γ person 1 cannot tell γ from δ, where person 2's posterior is 1/3 and 1.
  close(posterior(AUMANN, 1, AUMANN_EVENT, 2), 1 / 3);
  close(posterior(AUMANN, 1, AUMANN_EVENT, 3), 1);
  assert.equal(posteriorCommon(AUMANN, 1, AUMANN_EVENT, alpha), false);
});

test("Aumann's theorem on random models: common-knowledge posteriors under a common prior are equal", () => {
  const r = rng(1976);
  let commonCases = 0;
  for (let trial = 0; trial < 4000; trial++) {
    const size = 2 + Math.floor(r() * 5);
    const prior = Array.from({ length: size }, () => 0.05 + r());
    const total = prior.reduce((a, b) => a + b, 0);
    const m: Partitioned = {
      prior: prior.map((x) => x / total),
      parts: [0, 1].map(() => Array.from({ length: size }, () => Math.floor(r() * 3))),
    };
    const event = Array.from({ length: size }, () => r() < 0.5);
    for (let w = 0; w < size; w++) {
      if (!posteriorCommon(m, 0, event, w) || !posteriorCommon(m, 1, event, w)) continue;
      commonCases++;
      close(posterior(m, 0, event, w), posterior(m, 1, event, w));
    }
  }
  assert.ok(commonCases > 1000, `only ${commonCases} cases`);
});

test("Aumann's theorem needs the common prior", () => {
  // Two worlds, nobody learns anything; person 1 puts 1/2 on the event, person 2 puts 1/4.
  const m: Partitioned = { prior: [1 / 2, 1 / 2], parts: [[0, 0], [0, 0]] };
  const event = [true, false];
  const other = [1 / 4, 3 / 4];
  assert.ok(posteriorCommon(m, 0, event, 0));
  assert.ok(posteriorCommon(m, 1, event, 0, other));
  close(posterior(m, 0, event, 0), 1 / 2);
  close(posterior(m, 1, event, 0, other), 1 / 4);
});

test("pure coordination (x = y = 1, z = 0): two pure equilibria and a mixed one at 1/2", () => {
  const g = { x: 1, y: 1, z: 0 };
  assert.deepEqual(pureEquilibria(g), [["X", "X"], ["Y", "Y"]]);
  const s = mixedEquilibrium(g)!;
  close(s, 1 / 2);
  close(meetProbability(s), 1 / 2);
  close(expectedPayoff(g, s), 1 / 2);
  close(advantage(g, s), 0);
});

test("exercise: x = 2, y = 1, z = 0: mixed equilibrium 1/3, meeting probability 5/9, payoff 2/3", () => {
  const g = { x: 2, y: 1, z: 0 };
  assert.deepEqual(pureEquilibria(g), [["X", "X"], ["Y", "Y"]]);
  const s = mixedEquilibrium(g)!;
  close(s, 1 / 3);
  close(meetProbability(s), 5 / 9);
  close(expectedPayoff(g, s), 2 / 3);
});

test("the mixed equilibrium is an equilibrium and the pure ones are best replies", () => {
  for (let x = -3; x <= 3; x++)
    for (let y = -3; y <= 3; y++)
      for (let z = -3; z <= 3; z++) {
        const g = { x, y, z };
        const s = mixedEquilibrium(g);
        if (s !== null) close(advantage(g, s), 0);
        if (indifferentEverywhere(g)) assert.equal(pureEquilibria(g).length, 4);
        // The best-response line stays in the unit square and only jumps between 0 and 1.
        const br = bestResponse(g);
        if (br === null) assert.ok(indifferentEverywhere(g));
        else for (const [p, q] of br) assert.ok(p >= 0 && p <= 1 && (q === 0 || q === 1));
        // There is always an equilibrium.
        assert.ok(pureEquilibria(g).length > 0 || s !== null);
      }
});

// Segments of a polyline, each [x1, y1, x2, y2]; consecutive repeated points dropped.
function segments(pts: [number, number][]): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = pts[i], [c, d] = pts[i + 1];
    if (Math.abs(a - c) > 1e-12 || Math.abs(b - d) > 1e-12) out.push([a, b, c, d]);
  }
  return out;
}

const eps = 1e-9;
const within = (v: number, a: number, b: number) => v >= Math.min(a, b) - eps && v <= Math.max(a, b) + eps;

// The values of q that the drawn line takes at abscissa p.
function lineAt(pts: [number, number][], p: number): { lo: number; hi: number } {
  let lo = Infinity, hi = -Infinity;
  for (const [a, b, c, d] of segments(pts))
    if (within(p, a, c)) {
      const ys = Math.abs(a - c) < eps ? [b, d] : [b + ((d - b) * (p - a)) / (c - a)];
      for (const y of ys) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
    }
  return { lo, hi };
}

test("the drawn best-response line is the best response at every probability", () => {
  // Checked against the payoffs directly, not against the code that draws the line.
  for (let x = -3; x <= 3; x++)
    for (let y = -3; y <= 3; y++)
      for (let z = -3; z <= 3; z++) {
        const g = { x, y, z };
        const br = bestResponse(g);
        if (br === null) continue;
        const mixed = mixedEquilibrium(g);
        const ps = [0, 0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9, 1, ...(mixed === null ? [] : [mixed])];
        for (const p of ps) {
          // The other player goes to the station with probability p; going there pays
          // p x + (1 - p) z, the square pays p z + (1 - p) y.
          const gain = p * x + (1 - p) * z - (p * z + (1 - p) * y);
          const { lo, hi } = lineAt(br, p);
          const want = Math.abs(gain) < eps ? { lo: 0, hi: 1 } : gain > 0 ? { lo: 1, hi: 1 } : { lo: 0, hi: 0 };
          assert.ok(Math.abs(lo - want.lo) < eps && Math.abs(hi - want.hi) < eps, `x ${x}, y ${y}, z ${z}, p ${p}: line [${lo}, ${hi}]`);
        }
      }
});

test("the two drawn lines cross exactly at the computed equilibria", () => {
  let games = 0;
  for (let x = -3; x <= 3; x++)
    for (let y = -3; y <= 3; y++)
      for (let z = -3; z <= 3; z++) {
        const g = { x, y, z };
        // Where a payoff difference is zero the lines share whole segments; only isolated crossings here.
        if (x === z || y === z) continue;
        games++;
        const yi = bestResponse(g)!; // 乙's line, (甲's probability, 乙's probability)
        const jia = yi.map(([a, b]) => [b, a] as [number, number]); // 甲's line, mirrored
        const found: [number, number][] = [];
        for (const [a, b, c, d] of segments(yi))
          for (const [e, f, h, k] of segments(jia)) {
            // Both are axis-parallel; try each corner-free crossing and each shared end.
            const cands: [number, number][] = [[a, f], [e, b], [a, b], [c, d], [e, f], [h, k]];
            for (const [px, py] of cands)
              if (within(px, a, c) && within(py, b, d) && within(px, e, h) && within(py, f, k)
                && !found.some(([u, v]) => Math.abs(u - px) < eps && Math.abs(v - py) < eps)) found.push([px, py]);
          }
        const want: [number, number][] = pureEquilibria(g).map(([p, q]) => [p === "X" ? 1 : 0, q === "X" ? 1 : 0]);
        const s = mixedEquilibrium(g);
        if (s !== null) want.push([s, s]);
        const key = (pts: [number, number][]) => pts.map(([u, v]) => `${u.toFixed(9)},${v.toFixed(9)}`).sort();
        assert.deepEqual(key(found), key(want), `x ${x}, y ${y}, z ${z}`);
      }
  assert.ok(games > 200);
});

test("coin example: a uniform prior gives (a + 1)/(a + b + 2) for heads next after a heads and b tails", () => {
  // Posterior predictive by numerical integration of p^a (1 - p)^b against the uniform prior.
  const integral = (f: (p: number) => number) => {
    const n = 2000; // Simpson's rule
    let sum = f(0) + f(1);
    for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(i / n);
    return sum / (3 * n);
  };
  const next = (a: number, b: number) => integral((p) => p ** (a + 1) * (1 - p) ** b) / integral((p) => p ** a * (1 - p) ** b);
  for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1], [3, 2]]) close(next(a, b), (a + 1) / (a + b + 2));
  // One head seen: 2/3; one tail: 1/3; one of each: 1/2.
  close(next(1, 0), 2 / 3);
  close(next(0, 1), 1 / 3);
  close(next(1, 1), 1 / 2);
});
