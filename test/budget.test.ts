// Participatory budgeting: greedy by approvals against the Method of Equal Shares.
// Peters, Pierczyński and Skowron's worked example checks the implementation; the
// chapter's example (zh/preference/12-allocation.md) is pinned number by number.

import { test } from "node:test";
import assert from "node:assert/strict";
import { EXAMPLE, approvalCounts, ejrWitnessPB, greedy, mes, rhoFor, spent, total, type Budget } from "../src/sim/budget.ts";
import { fmt, frac, sub } from "../src/sim/committees.ts";

const L = (cs: number[]) => cs.map((c) => "ABCDE"[c]).join("");

test("rho spreads a cost as evenly as the supporters' money allows", () => {
  assert.equal(fmt(rhoFor(frac(24), [frac(5), frac(5), frac(10), frac(10)])!), "7");
  assert.equal(fmt(rhoFor(frac(12), [frac(4), frac(4), frac(4)])!), "4");
  assert.equal(rhoFor(frac(13), [frac(4), frac(4), frac(4)]), null);
});

test("Peters, Pierczyński and Skowron's example: Equal Shares funds projects 3 and 5 and spends 49 of 100", () => {
  const b: Budget = {
    costs: [36, 36, 25, 24, 24],
    L: 100,
    ballots: [[0, 1, 2], [0, 1, 2], [0, 1, 2], [0, 1, 2, 3], [0, 1, 2, 3], [1, 3, 4], [3, 4], [4], [4], []],
  };
  const e = mes(b);
  assert.deepEqual(e.funded, [2, 4]);
  assert.deepEqual(e.steps.map((s) => fmt(s.rho)), ["5", "6"]);
  // First-round rho values as in their pictures: 7.2, 6, 5, 6, 6.
  assert.deepEqual(e.steps[0].rhos.map((r) => (r ? fmt(r) : "-")), ["36/5", "6", "5", "6", "6"]);
  assert.equal(spent(b, e.funded), 49);
});

test("the chapter's example: greedy spends 38 on the majority's three batches and breaks EJR", () => {
  const b = EXAMPLE;
  assert.deepEqual(approvalCounts(b), [7, 6, 5, 3, 2]);
  const g = greedy(b);
  assert.equal(L(g.funded), "ABC");
  assert.equal(spent(b, g.funded), 38);
  assert.equal(g.tie, false);
  assert.deepEqual(g.steps.map((s) => `${"ABCDE"[s.project]}${s.taken ? "+" : "-"}${s.left}`), ["A+24", "B+11", "C+2", "D-2", "E-2"]);
  // The three D voters are 3/10 of the voters; D costs 8, 1/5 of the budget.
  assert.deepEqual(ejrWitnessPB(b, g.funded), { together: [3], voters: [7, 8, 9] });
});

test("the chapter's example: Equal Shares funds C, E, B, D, spends 34 and leaves 6", () => {
  const b = EXAMPLE;
  const e = mes(b);
  assert.equal(L(e.funded), "CEBD");
  assert.equal(e.tie, false);
  assert.deepEqual(e.steps.map((s) => fmt(s.rho)), ["9/5", "2", "13/6", "4"]);
  assert.deepEqual(e.steps.map((s) => s.rhos.map((r) => (r ? fmt(r) : "-")).join(" ")), [
    "16/7 13/6 9/5 8/3 2",
    "5/2 13/6 - 8/3 2",
    "5/2 13/6 - 4 -",
    "- - - 4 -",
  ]);
  assert.equal(spent(b, e.funded), 34);
  assert.equal(fmt(total(e.money)), "6");
  assert.deepEqual(e.money.map(fmt), ["1/30", "1/30", "1/30", "1/30", "1/30", "11/6", "4", "0", "0", "0"]);
  // The minority's batches D and E cost 12, exactly 3/10 of 40.
  assert.equal(b.costs[3] + b.costs[4], 12);
  assert.equal(ejrWitnessPB(b, e.funded), null);
});

test("the chapter's example: every voter's money after each step of Equal Shares", () => {
  // Voter groups: A-B-C ×5 (voters 1-5), A-B (6), A (7), D-E ×2 (8-9), D (10).
  const groups = [0, 5, 6, 7, 9];
  const e = mes(EXAMPLE);
  let money = EXAMPLE.ballots.map(() => frac(4));
  const rows: string[] = [];
  for (const s of e.steps) {
    money = money.map((m, i) => sub(m, s.pay[i]));
    rows.push(`${"ABCDE"[s.project]}: ${groups.map((i) => fmt(money[i])).join(" ")}`);
  }
  assert.deepEqual(rows, [
    "C: 11/5 4 4 4 4",
    "E: 11/5 4 4 2 4",
    "B: 1/30 11/6 4 2 4",
    "D: 1/30 11/6 4 0 0",
  ]);
  // After D, A's seven supporters hold 5·1/30 + 11/6 + 4 = 6 < 16.
  assert.equal(fmt(total(e.money.filter((_, i) => EXAMPLE.ballots[i].includes(0)))), "6");
});

test("Equal Shares is not monotone in the number of slots: 37 slots fund C, E, A; 40 fund C, E, B, D", () => {
  const at = (L: number) => mes({ ...EXAMPLE, L });
  const e37 = at(37);
  assert.equal(L(e37.funded), "CEA");
  assert.equal(e37.tie, false);
  assert.equal(spent(EXAMPLE, e37.funded), 29);
  // Round 3: rho(A) = 13/4 against rho(B) = 7/2; D is unaffordable.
  assert.deepEqual(e37.steps[2].rhos.map((r) => (r ? fmt(r) : "-")), ["13/4", "7/2", "-", "-", "-"]);
  assert.equal(L(at(40).funded), "CEBD");
  // 38 slots would not do: A and B tie at rho = 3 in round 3.
  assert.equal(at(38).tie, true);
  assert.equal(fmt(at(38).steps[2].rhos[0]!), "3");
  assert.equal(fmt(at(38).steps[2].rhos[1]!), "3");
});

test("completion by varying the budget leaves C, E, B, D: the outcome is already exhaustive", () => {
  const w = mes(EXAMPLE).funded;
  // Nothing unfunded fits into the 6 slots left.
  for (let c = 0; c < 5; c++) if (!w.includes(c)) assert.ok(spent(EXAMPLE, [...w, c]) > EXAMPLE.L);
  // Raising the pretend budget one slot at a time: C, E, B, D through 54, then A joins at 55 (cost 50 > 40).
  for (let b = 41; b <= 54; b++) assert.equal(L(mes({ ...EXAMPLE, L: b }).funded), "CEBD", `budget ${b}`);
  const f55 = mes({ ...EXAMPLE, L: 55 }).funded;
  assert.ok(f55.includes(0));
  assert.equal(spent(EXAMPLE, f55), 50);
});

function randomBudget(seed: number): Budget {
  let s = seed;
  const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const m = 5, n = 6 + Math.floor(rnd() * 6);
  return {
    costs: Array.from({ length: m }, () => 1 + Math.floor(rnd() * 20)),
    L: 20 + Math.floor(rnd() * 30),
    ballots: Array.from({ length: n }, () => [...Array(m).keys()].filter(() => rnd() < 0.4)),
  };
}

test("on random instances Equal Shares stays within the budget and satisfies EJR; greedy stays within the budget", () => {
  let greedyFails = 0;
  for (let seed = 1; seed <= 400; seed++) {
    const b = randomBudget(seed);
    const e = mes(b), g = greedy(b);
    assert.ok(spent(b, e.funded) <= b.L, `MES budget seed ${seed}`);
    assert.ok(spent(b, g.funded) <= b.L, `greedy budget seed ${seed}`);
    assert.equal(ejrWitnessPB(b, e.funded), null, `MES EJR seed ${seed}`);
    if (ejrWitnessPB(b, g.funded)) greedyFails++;
    assert.ok(e.money.every((x) => x.n >= 0n), `MES money seed ${seed}`);
  }
  assert.ok(greedyFails > 0);
});

test("exercise: greedy's EJR violations on the chapter's example are T = {D} and T = {E} only", () => {
  const b = EXAMPLE, w = greedy(b).funded, n = b.ballots.length;
  const hits: string[] = [];
  for (let mask = 1; mask < 1 << b.costs.length; mask++) {
    const t = b.costs.map((_, c) => c).filter((c) => mask & (1 << c));
    const voters = b.ballots.filter((x) => t.every((c) => x.includes(c)) && x.filter((c) => w.includes(c)).length < t.length);
    if (voters.length && voters.length * b.L >= spent(b, t) * n) hits.push(L(t));
  }
  assert.deepEqual(hits, ["D", "E"]);
  // D and E together: two voters, 2/10 < 12/40.
  assert.equal(b.ballots.filter((x) => x.includes(3) && x.includes(4)).length, 2);
});
