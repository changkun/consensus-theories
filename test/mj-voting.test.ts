// What the chapter on majority rule and cycles (zh/preference/08-majority.md) says about
// its profiles, and the results it proves, checked on the voting module: every number
// the text quotes about a profile, Black's theorem and the Condorcet-loser facts on
// random profiles, the exact cycle probabilities against brute force, and the
// exercises' answers.

import { test } from "node:test";
import assert from "node:assert/strict";
import { rng, type Rng } from "bookkit/figures/lib/random.ts";
import {
  bestOptionPosterior, borda, condorcetLoser, condorcetWinner, expand, hasMajorityCycle, irv, kemeny, kendall,
  majorityComponents, mallowsPosterior, medianPeak, name, noCondorcetWinnerExact, noCondorcetWinnerTable, pairwise,
  parseProfile, permutations, plurality, positional, rankingFromIdeal, runoff, singlePeakedAxes, isSinglePeaked,
  valleyOf, voters, type Profile, type Ranking,
} from "../src/sim/voting.ts";
import {
  CONDORCET_60, CONDORCET_60_CYCLE, CONDORCET_81, CONDORCET_THREE, FIVE, KEMENY_SEVEN, MOOT_CYCLE, MOOT_TWO, RELEASE,
} from "../src/sim/mj-profiles.ts";

const names = (os: number[]) => os.map(name).join("");
const near = (a: number, b: number, tol: number) => assert.ok(Math.abs(a - b) < tol, `${a} not within ${tol} of ${b}`);

// ---- Profiles the text quotes ----------------------------------------------------

test("Moot, two options: replication wins 3 to 2", () => {
  const p = parseProfile(MOOT_TWO);
  assert.deepEqual(pairwise(p), [[0, 3], [2, 0]]);
  assert.equal(condorcetWinner(p), 0);
});

test("Moot, three options: every option loses one pairwise vote", () => {
  const p = parseProfile(MOOT_CYCLE);
  const pr = pairwise(p);
  assert.deepEqual([pr[0][1], pr[1][0]], [3, 2]); // A over B
  assert.deepEqual([pr[1][2], pr[2][1]], [4, 1]); // B over C
  assert.deepEqual([pr[2][0], pr[0][2]], [3, 2]); // C over A
  assert.equal(condorcetWinner(p), null);
  assert.deepEqual(majorityComponents(p), [[0, 1, 2]]);
  assert.ok(hasMajorityCycle(p));
  assert.deepEqual(plurality(p).scores, [2, 2, 1]);
  assert.deepEqual(singlePeakedAxes(p), []);
});

test("three voters, three rotations: no axis makes them single-peaked", () => {
  assert.deepEqual(singlePeakedAxes(parseProfile(CONDORCET_THREE)), []);
});

test("Condorcet's 60 voters: the plurality leader loses to both others", () => {
  const p = parseProfile(CONDORCET_60);
  assert.equal(voters(p), 60);
  assert.deepEqual(plurality(p).scores, [23, 19, 18]);
  const pr = pairwise(p);
  assert.deepEqual([pr[1][0], pr[0][1]], [35, 25]); // B over A
  assert.deepEqual([pr[2][0], pr[0][2]], [37, 23]); // C over A
  assert.deepEqual([pr[2][1], pr[1][2]], [41, 19]); // C over B
  assert.equal(condorcetWinner(p), 2);
  assert.equal(condorcetLoser(p), 0); // the plurality winner is the Condorcet loser
});

test("Condorcet's 60 voters: his first-place and pairwise totals fix every ranking", () => {
  // First places A 23, B 19, C 18; B over A 35, C over A 37, C over B 41. Split each first
  // place between its two rankings and keep the splits that give these totals.
  const found: string[] = [];
  for (let abc = 0; abc <= 23; abc++) for (let bac = 0; bac <= 19; bac++) for (let cab = 0; cab <= 18; cab++) {
    const p = parseProfile(`${abc}:ABC ${23 - abc}:ACB ${bac}:BAC ${19 - bac}:BCA ${cab}:CAB ${18 - cab}:CBA`.replace(/\b0:[A-C]+ ?/g, "").trim());
    const pr = pairwise(p);
    if (pr[1][0] === 35 && pr[2][0] === 37 && pr[2][1] === 41) found.push(`${abc} ${bac} ${cab}`);
  }
  assert.deepEqual(found, ["0 0 2"]); // 23 ACB, 19 BCA, 2 CAB, 16 CBA, as in the table
});

test("Condorcet's 60 voters whose majorities contradict each other", () => {
  const p = parseProfile(CONDORCET_60_CYCLE);
  assert.equal(voters(p), 60);
  const pr = pairwise(p);
  assert.deepEqual([pr[0][1], pr[1][0]], [33, 27]); // A over B
  assert.deepEqual([pr[1][2], pr[2][1]], [42, 18]); // B over C
  assert.deepEqual([pr[2][0], pr[0][2]], [35, 25]); // C over A
  assert.equal(condorcetWinner(p), null);
  assert.ok(hasMajorityCycle(p));
});

test("Condorcet's 81 voters: A beats both, every decreasing weighting elects B", () => {
  const p = parseProfile(CONDORCET_81);
  assert.equal(voters(p), 81);
  const pr = pairwise(p);
  assert.deepEqual([pr[0][1], pr[1][0]], [41, 40]);
  assert.deepEqual([pr[0][2], pr[2][0]], [60, 21]);
  assert.deepEqual([pr[1][2], pr[2][1]], [69, 12]);
  assert.equal(condorcetWinner(p), 0);
  // Places: A is first 31 times, second 39, last 11; B first 39, second 31, last 11.
  assert.deepEqual(positional(p, [1, 0, 0]).scores.slice(0, 2), [31, 39]);
  assert.deepEqual(positional(p, [0, 1, 0]).scores.slice(0, 2), [39, 31]);
  assert.deepEqual(positional(p, [0, 0, 1]).scores.slice(0, 2), [11, 11]);
  assert.deepEqual(borda(p).scores, [101, 109, 33]);
  assert.deepEqual(plurality(p).winners, [1]);
  // 31 + 39 w2 + 11 w3 against 39 + 31 w2 + 11 w3: B leads by 8 (1 - w2) for any w3.
  for (let i = 0; i < 100; i++) for (let j = 0; j <= i; j++) {
    const w2 = i / 100, w3 = j / 100;
    const s = positional(p, [1, w2, w3]).scores;
    near(s[1] - s[0], 8 * (1 - w2), 1e-9);
    assert.deepEqual(positional(p, [1, w2, w3]).winners, [1]);
  }
  // Equal weights for the first two places tie A and B.
  const tie = positional(p, [1, 1, 0]).scores;
  assert.equal(tie[0], tie[1]);
});

test("one profile, five rules, five winners; plurality elects the Condorcet loser", () => {
  const p = parseProfile(FIVE);
  assert.equal(condorcetLoser(p), 0);
  assert.deepEqual(pairwise(p)[0], [0, 9, 9, 9, 9]); // A loses every pairwise vote 9 to 12
  assert.deepEqual(majorityComponents(p), [[4], [3], [1], [2], [0]]); // E > D > B > C > A, transitive
  assert.deepEqual(kemeny(p).rankings.map(names), ["EDBCA"]);
  assert.equal(names(runoff(p).winners), "B");
  assert.equal(names(irv(p).winners), "C");
});

test("Moot's release cadence: single-peaked on one axis, the median peak wins", () => {
  const p = parseProfile(RELEASE.profile);
  assert.equal(voters(p), 5);
  assert.deepEqual(singlePeakedAxes(p), [[0, 1, 2, 3, 4]]);
  assert.deepEqual(expand(p).map((r) => r[0]), [0, 0, 2, 3, 4]); // peaks: 2, 2, 4, 6, 8 weeks
  assert.equal(medianPeak(p, [0, 1, 2, 3, 4]), 2);
  assert.equal(condorcetWinner(p), 2); // 4 weeks
  assert.equal(names(plurality(p).winners), "A"); // 2 weeks
  assert.ok(!hasMajorityCycle(p));
  assert.deepEqual(majorityComponents(p).map((c) => c.length), [1, 1, 1, 1, 1]);
  // The rankings of the 2-, 6- and 8-week voters follow from distance to the peak.
  assert.deepEqual(rankingFromIdeal(2, RELEASE.positions), [0, 1, 2, 3, 4]);
  assert.deepEqual(rankingFromIdeal(6, RELEASE.positions), [3, 2, 4, 1, 0]);
  assert.deepEqual(rankingFromIdeal(8, RELEASE.positions), [4, 3, 2, 1, 0]);
});

test("Kemeny on seven voters: the cycle is broken at its weakest link", () => {
  const p = parseProfile(KEMENY_SEVEN);
  const k = kemeny(p);
  assert.deepEqual(k.rankings.map(names), ["ABC"]);
  assert.equal(k.disagreements, 8);
});

test("Moot, three options: the order of the votes decides", () => {
  const pr = pairwise(parseProfile(MOOT_CYCLE));
  const duel = (x: number, y: number) => (pr[x][y] > pr[y][x] ? x : y);
  const agenda = (x: number, y: number, z: number) => duel(duel(x, y), z);
  assert.equal(name(agenda(0, 1, 2)), "C"); // A against B first
  assert.equal(name(agenda(1, 2, 0)), "A"); // B against C first
  assert.equal(name(agenda(0, 2, 1)), "B"); // A against C first
  // The last voter moves B above A (C, B, A): B then beats A 3 to 2 and C 4 to 1.
  const q = parseProfile("2:ABC 2:BCA 1:CBA"), qr = pairwise(q);
  assert.deepEqual([qr[1][0], qr[0][1]], [3, 2]);
  assert.deepEqual([qr[1][2], qr[2][1]], [4, 1]);
  assert.equal(condorcetWinner(q), 1);
  assert.ok(!hasMajorityCycle(q));
});

test("Condorcet's 60 voters: Borda elects C; a runoff between A and B elects B 35 to 25", () => {
  const p = parseProfile(CONDORCET_60);
  assert.deepEqual(borda(p).scores, [48, 54, 78]);
  assert.deepEqual(borda(p).winners, [2]);
  const r = runoff(p);
  assert.deepEqual(r.finalists, [0, 1]);
  assert.deepEqual(r.second!.slice(0, 2), [25, 35]);
  assert.deepEqual(r.winners, [1]);
  // Second places: A 2, B 16, C 23 + 19.
  assert.deepEqual(positional(p, [0, 1, 0]).scores, [2, 16, 42]);
});

test("the five rules worked out: the tallies the example quotes", () => {
  const p = parseProfile(FIVE);
  assert.equal(voters(p), 21);
  assert.deepEqual(plurality(p).scores, [9, 5, 4, 0, 3]);
  assert.deepEqual(plurality(p).winners, [0]);
  const r = runoff(p);
  assert.deepEqual(r.finalists, [0, 1]);
  assert.deepEqual(r.second!.slice(0, 2), [9, 12]);
  // The 9 voters who rank A first are the only ones who rank A above B.
  const rs = expand(p);
  assert.equal(rs.filter((x) => x.indexOf(0) < x.indexOf(1)).length, 9);
  assert.equal(rs.filter((x) => x[0] === 0).length, 9);
  // IRV rounds: D out (no votes), E out (3 to C), B out (5 to C), C 12 to 9.
  const alive = (sc: number[], os: number[]) => os.map((o) => sc[o]);
  const rounds = irv(p).rounds;
  assert.deepEqual(rounds.map((x) => x.dropped), [3, 4, 1, null]);
  assert.deepEqual(alive(rounds[0].scores, [0, 1, 2, 3, 4]), [9, 5, 4, 0, 3]);
  assert.deepEqual(alive(rounds[1].scores, [0, 1, 2, 4]), [9, 5, 4, 3]);
  assert.deepEqual(alive(rounds[2].scores, [0, 1, 2]), [9, 5, 7]);
  assert.deepEqual(alive(rounds[3].scores, [0, 2]), [9, 12]);
  // Borda: D is first 0 times, second 12, third 8, fourth 0, fifth 1.
  const places = [0, 1, 2, 3, 4].map((j) => positional(p, [0, 1, 2, 3, 4].map((k) => (k === j ? 1 : 0))).scores[3]);
  assert.deepEqual(places, [0, 12, 8, 0, 1]);
  assert.deepEqual(borda(p).scores, [36, 37, 35, 52, 50]);
  assert.deepEqual(borda(p).winners, [3]);
  // E beats A 12:9, B 15:6, C 11:10, D 12:9.
  const pr = pairwise(p);
  assert.deepEqual([0, 1, 2, 3].map((y) => [pr[4][y], pr[y][4]]), [[12, 9], [15, 6], [11, 10], [12, 9]]);
  assert.equal(condorcetWinner(p), 4);
  // Each option earlier in E, D, B, C, A beats each later one; D beats B 15:6, B beats C 13:8, C beats A 12:9.
  const order = [4, 3, 1, 2, 0];
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) assert.ok(pr[order[i]][order[j]] > pr[order[j]][order[i]]);
  assert.deepEqual([[pr[3][1], pr[1][3]], [pr[1][2], pr[2][1]], [pr[2][0], pr[0][2]]], [[15, 6], [13, 8], [12, 9]]);
});

test("the ballot lab's suggested edit: swapping D and E for the 4 voters of column 3 makes Borda agree with Condorcet", () => {
  const p = parseProfile("8:AEDBC 5:BDCEA 4:CEDBA 3:EDCBA 1:ACBED");
  assert.deepEqual(borda(p).scores.slice(3), [48, 54]);
  assert.deepEqual(borda(p).winners, [4]);
  assert.deepEqual(plurality(p).winners, [0]);
  assert.deepEqual(runoff(p).winners, [1]);
  assert.deepEqual(irv(p).winners, [2]);
  assert.equal(condorcetWinner(p), 4);
});

test("Moot's release cadence: 4 weeks beats 2, 3 and 6 weeks 3 to 2, and 8 weeks 4 to 1", () => {
  const pr = pairwise(parseProfile(RELEASE.profile));
  assert.deepEqual([0, 1, 3, 4].map((y) => [pr[2][y], pr[y][2]]), [[3, 2], [3, 2], [3, 2], [4, 1]]);
  // The voter who likes 4 weeks best puts 6 weeks before 2 weeks.
  const third = expand(parseProfile(RELEASE.profile))[2];
  assert.ok(third.indexOf(3) < third.indexOf(0));
  // Moving the 8-week voter's peak to 3 weeks: peaks 2, 2, 3, 4, 6; 3 weeks wins; plurality stays at 2 weeks.
  const moved = parseProfile(`2:ABCDE CBDAE DCEBA ${names(rankingFromIdeal(3, RELEASE.positions))}`);
  assert.equal(names(rankingFromIdeal(3, RELEASE.positions)), "BACDE");
  assert.deepEqual(expand(moved).map((r) => RELEASE.positions[r[0]]).sort((a, b) => a - b), [2, 2, 3, 4, 6]);
  assert.equal(medianPeak(moved, [0, 1, 2, 3, 4]), 1);
  assert.equal(condorcetWinner(moved), 1);
  assert.deepEqual(plurality(moved).winners, [0]);
});

test("Kemeny on seven voters: the disagreements of all six rankings", () => {
  const p = parseProfile(KEMENY_SEVEN);
  const pr = pairwise(p);
  assert.deepEqual([pr[0][1], pr[1][0]], [5, 2]);
  assert.deepEqual([pr[1][2], pr[2][1]], [5, 2]);
  assert.deepEqual([pr[2][0], pr[0][2]], [4, 3]);
  const cost = (u: string) => {
    const r = [...u].map((c) => c.charCodeAt(0) - 65);
    let s = 0;
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) s += pr[r[j]][r[i]];
    return s;
  };
  assert.deepEqual(["ABC", "BCA", "CAB", "ACB", "BAC", "CBA"].map(cost), [8, 10, 10, 11, 11, 13]);
  // The sum over voters of the Kendall distance equals the count over pairs.
  for (const r of permutations(3)) assert.equal(expand(p).reduce((s, v) => s + kendall(v, r), 0), cost(names(r)));
});

// ---- Results the chapter proves, on random profiles ------------------------------

const randomProfile = (r: Rng, n: number, m: number): Profile => {
  const perms = permutations(m);
  return Array.from({ length: n }, () => ({ ranking: perms[Math.floor(r() * perms.length)], count: 1 }));
};

// IRV can end with every remaining option tied in first places (three options left
// with one first place each, say); it then reports the tie, and the property is about
// a single winner.
test("Borda never elects a Condorcet loser; runoff and a single IRV winner never are one with an odd number of voters", () => {
  const r = rng(8);
  let losers = 0, pluralityElects = 0;
  for (let t = 0; t < 3000; t++) {
    const m = 3 + (t % 3), n = 3 + 2 * Math.floor(r() * 8);
    const p = randomProfile(r, n, m);
    const l = condorcetLoser(p);
    if (l === null) continue;
    losers++;
    assert.ok(!borda(p).winners.includes(l));
    assert.equal(runoff(p).winners.length, 1);
    assert.ok(!runoff(p).winners.includes(l));
    const w = irv(p).winners;
    assert.ok(w.length > 1 || w[0] !== l);
    if (plurality(p).winners.includes(l)) pluralityElects++;
  }
  assert.ok(losers > 500); // the property was exercised
  assert.ok(pluralityElects > 0); // and plurality does elect Condorcet losers
});

// A random ranking single-peaked on the axis 0, 1, ..., m-1: a random peak, then each
// next place goes to the nearer unranked neighbour on the left or on the right.
const randomSinglePeaked = (r: Rng, m: number): Ranking => {
  let lo = Math.floor(r() * m), hi = lo;
  const out = [lo];
  while (out.length < m) {
    if (lo > 0 && (hi === m - 1 || r() < 0.5)) out.push(--lo);
    else out.push(++hi);
  }
  return out;
};

test("Black: on single-peaked profiles with an odd number of voters, the median peak beats every option and majorities do not cycle", () => {
  const r = rng(58);
  for (let t = 0; t < 2000; t++) {
    const m = 3 + (t % 4), n = 1 + 2 * Math.floor(r() * 7);
    const axis = [...Array(m).keys()];
    const p: Profile = Array.from({ length: n }, () => ({ ranking: randomSinglePeaked(r, m), count: 1 }));
    assert.ok(isSinglePeaked(p, axis));
    assert.equal(condorcetWinner(p), medianPeak(p, axis));
    assert.ok(!hasMajorityCycle(p));
  }
});

test("single-peakedness: on an axis of three options, a ranking fails exactly when it puts the middle option last", () => {
  assert.equal(valleyOf([0, 2, 1], [0, 1, 2]), 1); // A first, C second: B sits low between them
  assert.equal(valleyOf([1, 0, 2], [0, 1, 2]), null);
  // On an axis of three options, the one in the middle must not be ranked last.
  for (const r of permutations(3)) assert.equal(valleyOf(r, [0, 1, 2]) === null, r[2] !== 1);
});

// ---- How often there is no Condorcet winner ----------------------------------------

test("the exact table agrees with brute-force enumeration", () => {
  const t3 = noCondorcetWinnerTable(3, 9), t4 = noCondorcetWinnerTable(4, 5), t5 = noCondorcetWinnerTable(5, 3);
  for (let n = 1; n <= 9; n++) near(t3[n], noCondorcetWinnerExact(n, 3), 1e-12);
  for (let n = 1; n <= 5; n++) near(t4[n], noCondorcetWinnerExact(n, 4), 1e-12);
  near(t5[3], noCondorcetWinnerExact(3, 5), 1e-12);
});

test("no Condorcet winner: the values the text and the figure quote", () => {
  const t3 = noCondorcetWinnerTable(3, 51), t4 = noCondorcetWinnerTable(4, 51), t5 = noCondorcetWinnerTable(5, 51);
  near(t3[3], 1 / 18, 1e-12); // 12 of 216
  near(t3[51], 0.0861, 5e-5);
  near(t4[3], 1 / 9, 1e-12);
  near(t4[51], 0.1721, 5e-5);
  near(t5[3], 0.16, 1e-12);
  near(t3[7], 0.075, 5e-4); // the table's 7.5%, 15.0%, 21.5% for seven voters
  near(t4[7], 0.150, 5e-4);
  near(t5[7], 0.2153, 5e-5); // Pacuit's 21.5 percent for five candidates and seven voters
  near(t5[51], 0.2466, 5e-5);
  // Over odd n the probability rises with the number of voters, and with the number of options.
  for (let n = 5; n <= 51; n += 2) {
    assert.ok(t3[n] > t3[n - 2] && t4[n] > t4[n - 2] && t5[n] > t5[n - 2], `n = ${n}`);
    assert.ok(t3[n] < t4[n] && t4[n] < t5[n], `n = ${n}`);
  }
});

test("three voters, three options: 12 of the 216 profiles have no Condorcet winner, all of them cycles", () => {
  const perms = permutations(3);
  let none = 0, cyclic = 0;
  for (const a of perms) for (const b of perms) for (const c of perms) {
    const p: Profile = [a, b, c].map((ranking) => ({ ranking, count: 1 }));
    if (condorcetWinner(p) === null) none++;
    if (hasMajorityCycle(p)) cyclic++;
  }
  assert.equal(none, 12);
  assert.equal(cyclic, 12);
});

// ---- Rankings as estimates -----------------------------------------------------------

test("Mallows: the most probable ranking is the Kemeny ranking; posteriors sum to 1", () => {
  assert.equal(kendall([0, 1, 2], [2, 1, 0]), 3);
  assert.equal(kendall([0, 1, 2], [1, 0, 2]), 1);
  for (const s of [KEMENY_SEVEN, CONDORCET_81, MOOT_CYCLE, CONDORCET_60_CYCLE]) {
    const p = parseProfile(s);
    for (const phi of [0.2, 0.6, 0.95]) {
      const post = mallowsPosterior(p, phi);
      near(post.reduce((a, b) => a + b.prob, 0), 1, 1e-12);
      const top = Math.max(...post.map((x) => x.prob));
      const best = post.filter((x) => Math.abs(x.prob - top) < 1e-12).map((x) => names(x.ranking)).sort();
      assert.deepEqual(best, kemeny(p).rankings.map(names).sort(), `${s} at ${phi}`);
    }
  }
});

test("Condorcet's 81 voters as an estimate: A heads the likeliest ranking, but B is likelier best when voters are barely better than chance", () => {
  const p = parseProfile(CONDORCET_81);
  assert.deepEqual(kemeny(p).rankings.map(names), ["ABC"]);
  const best = (acc: number) => bestOptionPosterior(p, (1 - acc) / acc);
  assert.ok(best(0.51)[1] > best(0.51)[0]);
  assert.ok(best(0.52)[0] > best(0.52)[1]);
  near(best(0.51)[1], 0.50, 0.005); // "about 50%" for B first at p = 0.51
  near(best(0.51)[0], 0.48, 0.005); // "about 48%" for A first
  // For every p in (1/2, 1) the likeliest ranking is A, B, C.
  for (let acc = 0.505; acc < 1; acc += 0.01) {
    const post = mallowsPosterior(p, (1 - acc) / acc);
    const top = post.reduce((a, b) => (b.prob > a.prob ? b : a));
    assert.equal(names(top.ranking), "ABC", `p = ${acc}`);
  }
  // Below the crossover B is likelier best, above it A, all the way to p = 1.
  for (let acc = 0.501; acc < 0.5145; acc += 0.001) assert.ok(best(acc)[1] > best(acc)[0], `p = ${acc}`);
  for (let acc = 0.516; acc < 1; acc += 0.002) assert.ok(best(acc)[0] > best(acc)[1], `p = ${acc}`);
  // The crossover, by bisection: about 0.515.
  let lo = 0.501, hi = 0.6;
  for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (best(mid)[1] > best(mid)[0]) lo = mid; else hi = mid; }
  near(lo, 0.515, 5e-4);
});

// ---- Exercises -----------------------------------------------------------------------

test("exercise: a sixth maintainer who wants 8 weeks leaves 4 and 6 weeks tied, with no strict Condorcet winner", () => {
  const p = parseProfile(`${RELEASE.profile} EDCBA`);
  assert.equal(voters(p), 6);
  assert.ok(isSinglePeaked(p, [0, 1, 2, 3, 4]));
  assert.equal(condorcetWinner(p), null);
  const pr = pairwise(p);
  assert.deepEqual([pr[2][3], pr[3][2]], [3, 3]); // 4 weeks against 6 weeks
  // Each of the two medians is beaten by no option.
  for (const x of [2, 3]) for (let y = 0; y < 5; y++) if (y !== x) assert.ok(pr[x][y] >= pr[y][x]);
  // Every other option loses to one of them.
  for (const y of [0, 1, 4]) assert.ok(pr[2][y] > pr[y][2] || pr[3][y] > pr[y][3]);
  assert.equal(medianPeak(p, [0, 1, 2, 3, 4]), null);
  // The solution's tallies: 4 weeks beats 2, 3 and 8 weeks 4 to 2; 6 weeks beats 2 and 8
  // weeks 4 to 2 and ties 3 weeks 3 to 3.
  assert.deepEqual([0, 1, 4].map((y) => [pr[2][y], pr[y][2]]), [[4, 2], [4, 2], [4, 2]]);
  assert.deepEqual([0, 4, 1].map((y) => [pr[3][y], pr[y][3]]), [[4, 2], [4, 2], [3, 3]]);
  assert.deepEqual(expand(p).map((r) => RELEASE.positions[r[0]]), [2, 2, 4, 6, 8, 8]);
});

// ---- The tie conventions the algorithms state ---------------------------------------

test("instant runoff and the runoff: a tie for last drops the later letter, a tie for second keeps the earlier", () => {
  // A 3, B 2, C 2 of 7. IRV drops C (not B); C's 2 ballots go to B, and B wins 4 to 3.
  // Dropping B instead would move 2 ballots to A and elect A.
  const p = parseProfile("3:ABC 2:BAC 2:CBA");
  const t = irv(p);
  assert.deepEqual(t.rounds.map((x) => x.dropped), [2, null]);
  assert.deepEqual(t.rounds[1].scores, [3, 4, 0]);
  assert.deepEqual(t.winners, [1]);
  // The runoff takes B, the earlier letter, into round two (with C, A would win 5 to 2), and B wins 4 to 3.
  const r = runoff(p);
  assert.deepEqual(r.finalists, [0, 1]);
  assert.deepEqual(r.second!.slice(0, 2), [3, 4]);
  assert.deepEqual(r.winners, [1]);
});

test("more than n/2 is needed: exactly half is not a majority, and an even split is reported as a tie", () => {
  // A has 2 of 4 first places. Neither rule elects A at once; both end in a tie of A and B.
  const p = parseProfile("2:ABC 1:BCA 1:CBA");
  const r = runoff(p);
  assert.notEqual(r.second, null);
  assert.deepEqual(r.finalists, [0, 1]);
  assert.deepEqual(r.second!.slice(0, 2), [2, 2]);
  assert.deepEqual(r.winners, [0, 1]);
  const t = irv(p);
  assert.deepEqual(t.rounds.map((x) => x.dropped), [2, null]);
  assert.deepEqual(t.winners, [0, 1]);
});

test("a Condorcet loser loses every pairwise vote strictly: ties do not count", () => {
  // A ties B and C 1 to 1; B beats C 2 to 0. C loses or ties everything but is not a Condorcet loser.
  assert.equal(condorcetLoser(parseProfile("1:ABC 1:BCA")), null);
  assert.equal(condorcetLoser(parseProfile(FIVE)), 0);
});

test("not single-peaked does not mean a cycle: the 21 and the 81 voters have no axis, yet a Condorcet winner", () => {
  for (const [s, w] of [[FIVE, 4], [CONDORCET_81, 0]] as const) {
    const p = parseProfile(s);
    assert.deepEqual(singlePeakedAxes(p), []);
    assert.equal(condorcetWinner(p), w);
  }
  assert.deepEqual(singlePeakedAxes(parseProfile(MOOT_CYCLE)), []);
});
