// Committee rules on approval ballots and the representation axioms. The numbers
// quoted in zh/preference/12-allocation.md (the worked example and its exercises)
// come from here; Lackner and Skowron's Example 2.1 checks the rules against a
// published hand computation.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  EXAMPLE, add, av, ejrWitness, fmt, formatBallots, frac, harmonic, sub, jrWitness, names, parseBallots, pav, pavScore, seqPhragmen, subsets, type Election,
} from "../src/sim/committees.ts";

const T = (e: Election) => seqPhragmen(e).rounds.map((r) => `${names([r.chosen])}${fmt(r.t[r.chosen]!)}`).join(" ");

test("ballots are read and written back", () => {
  assert.deepEqual(parseBallots("BA - C", 3), [[0, 1], [], [2]]);
  assert.equal(formatBallots(parseBallots("BA - C", 3)), "AB - C");
  assert.throws(() => parseBallots("AZ", 3));
  assert.throws(() => parseBallots("AA", 3));
  assert.equal(fmt(harmonic(3)), "11/6");
  assert.equal([...subsets(6, 4)].length, 15);
});

test("Lackner and Skowron, Example 2.1: AV ties, PAV and Phragmén as published", () => {
  // 3×{a,b}, 3×{a,c}, 2×{a,d}, {b,c,f}, {e}, {f}, {g}; k = 4.
  const e: Election = { m: 7, k: 4, ballots: parseBallots("AB AB AB AC AC AC AD AD BCF E F G", 7) };
  const a = av(e);
  assert.equal(a.tie, true); // ABCD and ABCF both have the top four scores
  assert.deepEqual(a.scores, [8, 4, 4, 2, 1, 2, 1]);
  const p = pav(e);
  assert.equal(names(p.committee), "ABCF");
  assert.equal(fmt(p.score), "83/6");
  // a at 1/8, then b (tied with c at 11/32, broken alphabetically), c at 55/128, d at 5/8.
  assert.equal(T(e), "A1/8 B11/32 C55/128 D5/8");
  assert.equal(seqPhragmen(e).rounds[1].tie, true);
});

test("the chapter's example: AV, PAV and sequential Phragmén elect three different committees, with no ties", () => {
  const e = EXAMPLE;
  assert.equal(formatBallots(e.ballots), "ABC ABC ABC ABC ABD ABD ABD AC DE F F F");
  const a = av(e), p = pav(e), f = seqPhragmen(e);
  assert.deepEqual(a.scores, [8, 7, 5, 4, 1, 3]);
  assert.equal(names(a.committee), "ABCD");
  assert.equal(names(p.committee), "ABDF");
  assert.equal(names(f.committee), "ABCF");
  assert.equal(a.tie || p.tie || f.tie, false);
  // PAV scores of the three committees, as the text adds them up.
  assert.equal(fmt(p.score), "33/2");
  assert.equal(fmt(pavScore(e, [0, 1, 2, 5])), "49/3");
  assert.equal(fmt(pavScore(e, [0, 1, 2, 3])), "46/3");
  assert.equal(names(p.runnerUp!.committee), "ABCF");
  // Phragmén round by round: the loads each candidate would bring its voters to.
  const r = f.rounds.map((x) => x.t.map((t) => (t ? fmt(t) : "-")).join(" "));
  assert.deepEqual(r, [
    "1/8 1/7 1/5 1/4 1 1/3",
    "- 15/56 13/40 11/32 1 1/3",
    "- - 123/280 101/224 1 1/3",
    "- - 123/280 101/224 1 -",
  ]);
  assert.equal(T(e), "A1/8 B15/56 F1/3 C123/280");
  // PAV's marginal gains on top of ABF: C adds 4·1/3 + 1/2, D adds 3·1/3 + 1.
  const abf = pavScore(e, [0, 1, 5]);
  assert.equal(fmt(sub(pavScore(e, [0, 1, 2, 5]), abf)), "11/6");
  assert.equal(fmt(sub(pavScore(e, [0, 1, 3, 5]), abf)), "2");
});

test("the chapter's example: the PAV comparison adds up voter by voter as the text writes it", () => {
  const e = EXAMPLE;
  const per = (w: number[]) => e.ballots.map((b) => harmonic(b.filter((c) => w.includes(c)).length));
  const sum = (xs: ReturnType<typeof harmonic>[]) => xs.reduce((s, x) => add(s, x), frac(0));
  // A, B, C, D: the first eight voters 7·11/6 + 3/2 = 43/3, the D-E voter 1, the F voters 0.
  const abcd = per([0, 1, 2, 3]);
  assert.equal(fmt(sum(abcd.slice(0, 8))), "43/3");
  assert.equal(fmt(abcd[8]), "1");
  assert.equal(fmt(sum(abcd)), "46/3");
  // A, B, C, F: the F voters gain 1 each, the three A-B-D voters lose 1/3 each, the D-E voter loses 1.
  const abcf = per([0, 1, 2, 5]);
  assert.equal(fmt(sum(abcf.slice(9).map((x, i) => sub(x, abcd[9 + i])))), "3");
  assert.equal(fmt(sum(abcf.slice(4, 7).map((x, i) => sub(abcd[4 + i], x)))), "1");
  assert.equal(fmt(sub(abcd[8], abcf[8])), "1");
  assert.equal(fmt(sum(abcf)), "49/3");
  // A, B, D, F: 4·3/2 + 3·11/6 + 1 (A-C) + 1 (D-E) + 3 = 33/2.
  assert.equal(fmt(sum(per([0, 1, 3, 5]))), "33/2");
});

test("the chapter's example: each voter's load after each round of sequential Phragmén", () => {
  // Voter groups: A-B-C ×4 (voters 1-4), A-B-D ×3 (5-7), A-C (8), D-E (9), F ×3 (10-12).
  const groups = [0, 4, 7, 8, 9];
  const r = seqPhragmen(EXAMPLE).rounds.map((x) => groups.map((i) => fmt(x.loads[i])).join(" "));
  assert.deepEqual(r, [
    "1/8 1/8 1/8 0 0",
    "15/56 15/56 1/8 0 0",
    "15/56 15/56 1/8 0 1/3",
    "123/280 15/56 123/280 0 1/3",
  ]);
  // Why C beats D in round 4: the loads its supporters already carry.
  const y = seqPhragmen(EXAMPLE).rounds[2].loads;
  const carried = (c: number) => EXAMPLE.ballots.reduce((s, b, i) => (b.includes(c) ? add(s, y[i]) : s), frac(0));
  assert.equal(fmt(carried(2)), "67/56"); // 4·15/56 + 1/8 = 15/14 + 1/8
  assert.equal(fmt(add(frac(15, 14), frac(1, 8))), "67/56");
  assert.equal(fmt(carried(3)), "45/56"); // 3·15/56 + 0
});

test("the chapter's example at other committee sizes: k = 3 and k = 5", () => {
  const at = (k: number) => ({ ...EXAMPLE, k });
  assert.equal(names(av(at(3)).committee), "ABC");
  assert.equal(jrWitness(at(3), av(at(3)).committee), null); // 3 F voters < n/k = 4
  assert.equal(names(pav(at(3)).committee), "ABF");
  assert.equal(names(seqPhragmen(at(3)).committee), "ABF");
  for (const rule of [av, pav, seqPhragmen]) assert.equal(names(rule(at(5)).committee), "ABCDF");
  for (const k of [3, 5]) assert.equal(av(at(k)).tie || pav(at(k)).tie || seqPhragmen(at(k)).tie, false);
});

test("the chapter's example: AV breaks JR through the three F voters; PAV and Phragmén satisfy EJR", () => {
  const e = EXAMPLE;
  const w = jrWitness(e, av(e).committee);
  assert.deepEqual(w, { ell: 1, together: [5], voters: [9, 10, 11] });
  assert.equal(jrWitness(e, pav(e).committee), null);
  assert.equal(ejrWitness(e, pav(e).committee), null);
  assert.equal(ejrWitness(e, seqPhragmen(e).committee), null);
});

// Every group of voters, checked against the definitions as Aziz et al. state
// them, to confirm that the witness search is exact.
function ejrBrute(e: Election, w: number[], maxEll = e.k): boolean {
  const n = e.ballots.length;
  for (let mask = 1; mask < 1 << n; mask++) {
    const g = e.ballots.filter((_, i) => mask & (1 << i));
    const common = [...Array(e.m).keys()].filter((c) => g.every((b) => b.includes(c))).length;
    for (let ell = 1; ell <= maxEll; ell++) {
      if (g.length * e.k >= ell * n && common >= ell && g.every((b) => b.filter((c) => w.includes(c)).length < ell)) return false;
    }
  }
  return true;
}

function randomElection(seed: number, n: number, m: number, k: number): Election {
  let s = seed;
  const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const ballots = Array.from({ length: n }, () => [...Array(m).keys()].filter(() => rnd() < 0.35));
  return { m, k, ballots };
}

test("the JR and EJR checks agree with the definitions on random elections", () => {
  for (let seed = 1; seed <= 150; seed++) {
    const e = randomElection(seed, 8, 5, 1 + (seed % 3) + 1);
    for (const w of subsets(e.m, e.k)) {
      assert.equal(jrWitness(e, w) === null, ejrBrute(e, w, 1), `JR seed ${seed} ${names(w)}`);
      assert.equal(ejrWitness(e, w) === null, ejrBrute(e, w), `EJR seed ${seed} ${names(w)}`);
    }
  }
});

test("PAV satisfies EJR and sequential Phragmén satisfies JR on random elections", () => {
  for (let seed = 1; seed <= 300; seed++) {
    const e = randomElection(seed * 7, 9 + (seed % 4), 6, 2 + (seed % 3));
    assert.equal(ejrWitness(e, pav(e).committee), null, `PAV seed ${seed}`);
    assert.equal(jrWitness(e, seqPhragmen(e).committee), null, `Phragmén seed ${seed}`);
  }
});

test("exercise: the voter who approves D and E switches to E alone", () => {
  const e: Election = { ...EXAMPLE, ballots: parseBallots("ABC ABC ABC ABC ABD ABD ABD AC E F F F", 6) };
  assert.equal(names(av(e).committee), "ABCD");
  assert.equal(names(pav(e).committee), "ABCF");
  assert.equal(pav(e).tie, false);
  assert.equal(names(seqPhragmen(e).committee), "ABCF");
  assert.equal(fmt(pavScore(e, [0, 1, 2, 5])), "49/3");
  assert.equal(fmt(pavScore(e, [0, 1, 3, 5])), "31/2");
});

test("exercise: AV ties D and F after the switch; Phragmén's third-round load for D", () => {
  const e: Election = { ...EXAMPLE, ballots: parseBallots("ABC ABC ABC ABC ABD ABD ABD AC E F F F", 6) };
  const a = av(e);
  assert.deepEqual(a.scores, [8, 7, 5, 3, 1, 3]);
  assert.equal(a.tie, true);
  assert.equal(fmt(seqPhragmen(e).rounds[2].t[3]!), "101/168");
  assert.equal(fmt(sub(pavScore(e, [0, 1, 2, 5]), pavScore(e, [0, 1, 5]))), "11/6");
  assert.equal(fmt(sub(pavScore(e, [0, 1, 3, 5]), pavScore(e, [0, 1, 5]))), "1");
});
