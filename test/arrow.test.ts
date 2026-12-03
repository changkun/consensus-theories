// Arrow's theorem on three voters and three options: the conditions checked over whole
// domains, the rules that escape by giving up one premise each, and Geanakoplos's first
// proof replayed on concrete rules. The numbers quoted in zh/preference/09-arrow.md and
// its exercises come from here.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  A, B, BOOK_START, C, ESCAPES, above, audit, auditEscape, borda, bordaByOption, bordaFlips, bordaScores, editBallots, dictator, dictators, formatWProfile, formatWeak,
  imposed, inverseDictator, isUniversal, majority, optionsOf, overruled, parseWProfile, parseWeak, pivotFor, profiles, relToWeak, replay,
  replayFor, side, singlePeakedOrders, strictOrders, toTop, weakOrders, type Frame, type Rel, type WProfile,
} from "../src/sim/arrow.ts";
import { borda as bordaTally, parseProfile } from "../src/sim/voting.ts";
import { FIVE } from "../src/sim/mj-profiles.ts";
import { restrict } from "../src/figures/mj-lab.ts";

const WEAK = profiles(weakOrders(3), 3);
const STRICT = profiles(strictOrders(3), 3);
const isStrict = (p: WProfile) => p.every((w) => new Set(w).size === w.length);
const social = (r: Rel) => { const w = relToWeak(r); return w ? formatWeak(w) : "cycle"; };

test("rankings with ties are read and written back; the domains have the expected sizes", () => {
  assert.deepEqual(parseWeak("A(BC)"), [0, 1, 1]);
  assert.deepEqual(parseWeak("BAC"), [1, 0, 2]);
  assert.equal(formatWeak(parseWeak("(AC)B")), "(AC)B");
  assert.throws(() => parseWeak("AAB"));
  assert.equal(weakOrders(3).length, 13);
  assert.equal(weakOrders(2).length, 3);
  assert.equal(WEAK.length, 2197); // 13^3
  assert.equal(STRICT.length, 216);
  assert.deepEqual(singlePeakedOrders([0, 1, 2]).map(formatWeak), ["ABC", "BAC", "BCA", "CBA"]);
  assert.equal(profiles(singlePeakedOrders([0, 1, 2]), 3).length, 64);
});

test("List's Borda count orders strict profiles as the usual Borda count does", () => {
  for (const p of STRICT) {
    const usual = bordaTally(parseProfile(formatWProfile(p))).scores;
    assert.deepEqual(bordaScores(p), usual.map((s) => s + 3)); // one more point per voter
  }
});

test("each rule of the escape table gives up exactly one premise", () => {
  const verdict = (id: string) => {
    const e = ESCAPES.find((x) => x.id === id)!;
    const a = auditEscape(e), dom = e.domain();
    return {
      three: optionsOf(dom) >= 3, universal: isUniversal(dom), ordering: a.ordering === null, pareto: a.pareto === null,
      iia: a.iia === null, nondictator: a.dictators.length === 0,
    };
  };
  const all = { three: true, universal: true, ordering: true, pareto: true, iia: true, nondictator: true };
  assert.deepEqual(verdict("dictator"), { ...all, nondictator: false });
  assert.deepEqual(verdict("borda"), { ...all, iia: false });
  assert.deepEqual(verdict("majority"), { ...all, ordering: false });
  assert.deepEqual(verdict("imposed"), { ...all, pareto: false });
  assert.deepEqual(verdict("inverse"), { ...all, pareto: false });
  assert.deepEqual(verdict("peaked"), { ...all, universal: false });
  assert.deepEqual(verdict("two"), { ...all, three: false });
  // The single-peaked domain holds 64 of the 2,197 profiles; the two-option domain all 27.
  const dom = (id: string) => ESCAPES.find((x) => x.id === id)!.domain();
  assert.deepEqual([dom("peaked").length, dom("two").length, dom("borda").length], [64, 27, 2197]);
});

test("two single-peaked voters can leave majority intransitive; a fixed phantom ballot repairs it", () => {
  // Morreau's example: C, A, B and B, C, A are single-peaked on the axis B, C, A.
  const axis = [B, C, A];
  const peaked = singlePeakedOrders(axis);
  assert.deepEqual(peaked.map(formatWeak).sort(), ["ACB", "BCA", "CAB", "CBA"]);
  const r = majority(parseWProfile("CAB BCA"));
  assert.deepEqual([side(r, A, B), side(r, B, C), side(r, C, A)], ["=", "=", ">"]);
  assert.equal(relToWeak(r), null);
  // Add any one ranking single-peaked on the same axis as a third, fixed voter: majority
  // then orders every two-voter profile, and a unanimous strict preference still wins.
  for (const phantom of peaked) for (const p of profiles(peaked, 2)) {
    const s = majority([...p, phantom]);
    assert.notEqual(relToWeak(s), null);
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) {
      if (p.every((w) => w[x] < w[y])) assert.equal(side(s, x, y), ">");
    }
  }
});

test("the witnesses the table shows", () => {
  const w = (id: string) => auditEscape(ESCAPES.find((x) => x.id === id)!);
  // Borda: the same A-B votes, A above B on one profile and tied with it on the other.
  const iia = w("borda").iia!;
  assert.equal(formatWProfile(iia.p), "ABC ABC BAC");
  assert.equal(formatWProfile(iia.q), "ABC ABC BCA");
  assert.deepEqual([iia.x, iia.y], [A, B]);
  assert.equal(side(borda(iia.p), A, B), ">");
  assert.equal(side(borda(iia.q), A, B), "=");
  // Pairwise majority: Condorcet's cycle.
  assert.equal(formatWProfile(w("majority").ordering!), "ABC CAB BCA");
  // The imposed ranking C, B, A and the inverse dictator overrule a unanimous A over B.
  assert.equal(formatWProfile(w("imposed").pareto!.profile), "ABC ABC ABC");
  assert.equal(formatWProfile(w("inverse").pareto!.profile), "ABC ABC ABC");
  assert.deepEqual(w("dictator").dictators, [1]);
});

test("a dictator satisfies every condition on all 2,197 profiles with ties", () => {
  for (let k = 0; k < 3; k++) {
    const a = audit(dictator(k), WEAK);
    assert.deepEqual(a, { ordering: null, pareto: null, iia: null, dictators: [k] });
  }
});

test("on FIVE, moving C to the bottom of every ballot reverses Borda's D and E, though no ballot does", () => {
  const p = parseProfile(FIVE);
  assert.deepEqual(bordaTally(p).scores, [36, 37, 35, 52, 50]); // D above E, B above A
  // C moved to the bottom of every ballot: the same five options.
  const last = editBallots(p, C, "last");
  assert.deepEqual(last.map((g) => g.ranking.length), [5, 5, 5, 5, 5]);
  assert.deepEqual(bordaByOption(last, 5), [48, 45, 0, 57, 60]); // E above D, A above B
  // Ballot by ballot, every group orders D and E, and A and B, as before.
  const D = 3, E = 4;
  for (const [x, y] of [[D, E], [A, B]]) {
    assert.deepEqual(p.map((g) => g.ranking.indexOf(x) < g.ranking.indexOf(y)), last.map((g) => g.ranking.indexOf(x) < g.ranking.indexOf(y)));
  }
  assert.deepEqual([above(p, D, E), above(p, E, D), above(last, D, E), above(last, E, D)], [9, 12, 9, 12]);
  assert.deepEqual([above(p, A, B), above(p, B, A)], [9, 12]);
  // The pairs whose Borda order changes: D and E first, then B and A.
  assert.deepEqual(bordaFlips(p, C, "last"), [
    { x: D, y: E, voters: [9, 12], before: [52, 50], after: [57, 60] },
    { x: B, y: A, voters: [12, 9], before: [37, 36], after: [45, 48] },
  ]);
  // C taken off every ballot instead: four options left, the same reversals, each score
  // 21 lower (one point per voter), as chapter 8's ballot lab computes it.
  const off = editBallots(p, C, "remove");
  assert.deepEqual(bordaByOption(off, 5), [27, 24, null, 36, 39]);
  const { q, orig } = restrict(p, "C");
  assert.deepEqual(orig, [0, 1, 3, 4]);
  assert.deepEqual(bordaTally(q).scores, [27, 24, 36, 39]);
  assert.deepEqual(bordaFlips(p, C, "remove").map((f) => [f.x, f.y, ...f.after]), [[D, E, 36, 39], [B, A, 24, 27]]);
  // Moving another option to the bottom: A or E changes no pair; B or D reorders A and C.
  assert.deepEqual([0, 1, 3, 4].map((o) => bordaFlips(p, o, "last").map((f) => `${f.x}${f.y}`)), [[], ["02"], ["02"], []]);
});

// ---- The proof, replayed ------------------------------------------------------------

const brief = (fs: Frame[]) => fs.map((f) => `${f.name}${f.tag ? "=" + f.tag : ""} ${formatWProfile(f.profile)} -> ${social(f.social)}`);
const failed = (fs: Frame[]) => fs.flatMap((f) => f.claims.filter((c) => !c.holds).map((c) => `${f.name}:${c.kind}`));

test("the replay under dictator 2: every claim holds and voter 2 is pivotal", () => {
  const fs = replay(dictator(1));
  assert.deepEqual(brief(fs), [
    "L BAC ACB ACB -> ACB",
    "L' BCA CAB CAB -> CAB",
    "P0 ACB CAB ACB -> CAB",
    "P1=I BAC CAB ACB -> CAB",
    "P2=II BAC BCA ACB -> BCA",
    "III BCA ABC CAB -> ABC",
    "III BCA ABC CAB -> ABC",
    "II=II BAC BCA ACB -> BCA",
  ]);
  assert.deepEqual(failed(fs), []);
  assert.equal(fs.at(-1)!.voter, 1);
  assert.deepEqual(fs.find((f) => f.id === "ac")!.claims[0].count, { cases: 845, failures: 0 });
});

test("every dictator is found as the pivotal voter from every strict start", () => {
  const starts = profiles([parseWeak("ACB"), parseWeak("CAB")], 3).map(formatWProfile);
  assert.equal(starts.length, 8);
  for (let k = 0; k < 3; k++) for (const start of starts) {
    const fs = replay(dictator(k), { ...BOOK_START, start });
    assert.deepEqual(failed(fs), [], `dictator ${k + 1}, start ${start}`);
    assert.equal(fs.at(-1)!.voter, k);
  }
});

test("the replay under Borda: the lemma and independence break, voter 2 still moves B", () => {
  const fs = replayFor("borda");
  assert.equal(social(fs[0].social), "A(BC)");
  assert.equal(social(fs[1].social), "C(AB)");
  assert.deepEqual(bordaScores(fs[5].profile), [6, 6, 6]); // III: a three-way tie
  assert.deepEqual(failed(fs), ["L:extreme", "L':same", "L':same", "III:same", "III:same", "III:transitive", "III:decides", "III:decides", "II:decides", "II:decides", "II:dictator"]);
  assert.equal(fs.at(-1)!.voter, 1);
  assert.equal(fs.at(-1)!.claims[0].holds, true); // the pivotal voter for C is voter 2 too
});

test("the replay under pairwise majority: profile III is Condorcet's cycle", () => {
  const fs = replayFor("majority");
  const iii = fs.find((f) => f.id === "III")!;
  assert.equal(formatWProfile(iii.profile), "BCA ABC CAB");
  assert.equal(social(iii.social), "cycle");
  assert.deepEqual([side(iii.social, A, B), side(iii.social, B, C), side(iii.social, C, A)], [">", ">", ">"]);
  assert.deepEqual(failed(fs), ["III:transitive", "III:decides", "III:decides", "II:decides", "II:decides", "II:dictator"]);
});

test("the replay under the imposed ranking C, B, A stops at P0", () => {
  const fs = replayFor("imposed");
  assert.deepEqual(fs.map((f) => f.name), ["L", "L'", "P0"]);
  assert.deepEqual(failed(fs), ["L:extreme", "L':pareto", "P0:bottom"]);
  assert.equal(pivotFor(imposed(parseWeak("CBA")), parseWProfile(BOOK_START.start), B).voter, null);
});

test("from strict profiles the proof builds only strict profiles", () => {
  // Under each of the three dictators (the rules that meet the premises), from every strict
  // profile with B at an extreme of each ranking as the lemma's L, every strict profile
  // with B at the bottom of each ranking as the start P0, and every strict profile with C
  // at the bottom of each ranking as step 4's start. The last frames' checks run over the
  // strict profiles only; this test looks at the profiles built, not at those checks.
  const extreme = STRICT.filter((p) => p.every((w) => w[B] === 0 || w[B] === 2));
  const bottomB = STRICT.filter((p) => p.every((w) => w[B] === 2));
  const bottomC = STRICT.filter((p) => p.every((w) => w[C] === 2));
  assert.equal(extreme.length, 64);
  assert.equal(bottomB.length, 8);
  assert.equal(bottomC.length, 8);
  let runs = 0;
  for (let k = 0; k < 3; k++) for (const L of extreme) for (const P0 of bottomB) for (const S of bottomC) {
    const fs = replay(dictator(k), { lemma: formatWProfile(L), start: formatWProfile(P0), startC: formatWProfile(S) }, STRICT);
    for (const f of fs) assert.ok(isStrict(f.profile), `dictator ${k + 1}: ${f.name} ${formatWProfile(f.profile)}`);
    runs++;
  }
  assert.equal(runs, 3 * 64 * 8 * 8);
});

test("moving an option to the top keeps the others' order", () => {
  assert.equal(formatWeak(toTop(parseWeak("ACB"), B)), "BAC");
  assert.equal(formatWeak(toTop(parseWeak("A(BC)"), C)), "CAB");
});

// ---- Exercises ---------------------------------------------------------------------

// Borda count, strict rankings: whether some voter's moving the third option can reverse
// the social ranking of a pair (from x above y to y above x) without any voter changing
// their order of x and y.
function bordaReversal(n: number): [WProfile, WProfile] | null {
  const dom = profiles(strictOrders(3), n);
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) {
    if (x === y) continue;
    const byVotes = new Map<string, { up?: WProfile; down?: WProfile }>();
    for (const p of dom) {
      const key = p.map((w) => (w[x] < w[y] ? "x" : "y")).join("");
      const s = side(borda(p), x, y);
      const e = byVotes.get(key) ?? {};
      if (s === ">") e.up ??= p;
      if (s === "<") e.down ??= p;
      byVotes.set(key, e);
      if (e.up && e.down) return [e.up, e.down];
    }
  }
  return null;
}

test("exercise: three voters cannot reverse a Borda ranking through a third option, four can", () => {
  assert.equal(bordaReversal(3), null);
  const r = bordaReversal(4)!;
  assert.ok(r);
  // The book's example: two voters A, B, C and two voters B, C, A against two A, C, B and two B, A, C.
  const p = parseWProfile("ABC ABC BCA BCA"), q = parseWProfile("ACB ACB BAC BAC");
  assert.deepEqual(bordaScores(p), [8, 10, 6]);
  assert.deepEqual(bordaScores(q), [10, 8, 6]);
  // The solution counts 2, 1, 0 points: four voters fewer.
  assert.deepEqual(bordaTally(parseProfile("ABC ABC BCA BCA")).scores, [4, 6, 2]);
  assert.deepEqual(bordaTally(parseProfile("ACB ACB BAC BAC")).scores, [6, 4, 2]);
  assert.equal(side(borda(p), A, B), "<");
  assert.equal(side(borda(q), A, B), ">");
  assert.deepEqual(p.map((w) => w[A] < w[B]), q.map((w) => w[A] < w[B]));
});

test("exercise: the inverse dictator keeps independence and fails the Pareto principle at P0", () => {
  const rule = inverseDictator(1);
  const a = audit(rule, WEAK);
  assert.equal(a.ordering, null);
  assert.equal(a.iia, null);
  assert.ok(a.pareto);
  assert.deepEqual(a.dictators, []);
  const fs = replay(rule);
  assert.deepEqual(fs.map((f) => f.name), ["L", "L'", "P0"]);
  assert.equal(social(fs[2].social), "BAC"); // voter 2's C, A, B upside down
  assert.deepEqual(failed(fs), ["L':pareto", "P0:bottom"]);
});

// Sen's example: x, person 1 (the prude) reads the book; y, person 2 reads it; z, no one.
// The rights: person 1 decides x against z, person 2 decides y against z.
const senForced = (p1: string, p2: string) => {
  const [x, y, z] = [0, 1, 2];
  const r1 = parseWeak(p1), r2 = parseWeak(p2);
  const forced: Array<[number, number]> = [];
  forced.push(r1[x] < r1[z] ? [x, z] : [z, x]);
  forced.push(r2[y] < r2[z] ? [y, z] : [z, y]);
  for (const [a, b] of [[x, y], [y, x], [x, z], [z, x], [y, z], [z, y]]) {
    if (r1[a] < r1[b] && r2[a] < r2[b] && !forced.some(([u, v]) => u === a && v === b)) forced.push([a, b]);
  }
  return forced;
};

test("Sen's example: every option is beaten; if person 2 wants the book himself, nothing forces a cycle", () => {
  const [x, y, z] = [0, 1, 2];
  // Person 1 ranks z, x, y; person 2 ranks x, y, z.
  const forced = senForced("CAB", "ABC");
  assert.deepEqual(forced, [[z, x], [y, z], [x, y]]);
  for (const o of [x, y, z]) assert.ok(forced.some(([, b]) => b === o), `option ${o} is beaten`);
  // Exercise: person 2 ranks y, x, z. The rights still give z over x and y over z, the two
  // disagree on every other pair, and the ranking y, z, x meets every requirement.
  const ex = senForced("CAB", "BAC");
  assert.deepEqual(ex, [[z, x], [y, z]]);
  const ranking = parseWeak("BCA");
  for (const [a, b] of ex) assert.ok(ranking[a] < ranking[b]);
});

test("the dictators found by overruled counts agree with dictators()", () => {
  for (const rule of [dictator(0), borda, majority]) {
    const ds = dictators(rule, WEAK);
    for (let d = 0; d < 3; d++) {
      const ok = [[A, B], [B, A], [A, C], [C, A], [B, C], [C, B]].every(([x, y]) => overruled(rule, WEAK, d, x, y).failures === 0);
      assert.equal(ok, ds.includes(d));
    }
  }
});

// Pacuit's grading example (five voters, grades 0 to 4), quoted in the section on ballots.
test("grades: the mean, the median and the Condorcet winner disagree; one voter moves the median winner", () => {
  const grades = [[4, 3, 1], [4, 3, 2], [2, 0, 3], [2, 3, 4], [1, 0, 2]]; // A, B, C per voter
  const stats = (gs: number[][]) => [A, B, C].map((c) => {
    const v = gs.map((r) => r[c]).sort((a, b) => a - b);
    return { mean: v.reduce((s, x) => s + x, 0) / v.length, median: v[(v.length - 1) / 2] };
  });
  assert.deepEqual(stats(grades).map((s) => s.mean), [2.6, 1.8, 2.4]);
  assert.deepEqual(stats(grades).map((s) => s.median), [2, 3, 2]);
  const beats = (x: number, y: number) => grades.filter((r) => r[x] > r[y]).length;
  assert.deepEqual([beats(C, A), beats(C, B)], [3, 3]); // C is the Condorcet winner
  // The third voter grades A, B, C as 2, 0, 3 and switches to 4, 0, 3: A's median rises to 4.
  const moved = grades.map((r, i) => (i === 2 ? [4, 0, 3] : r));
  assert.deepEqual(stats(moved).map((s) => s.median), [4, 3, 2]);
});
