// Information cascades in the binary model of Bikhchandani, Hirshleifer and
// Welch (1992, sec. II.A and II.C), for the influence chapter
// (zh/truth/16-influence.md, section sec-si-cascade).
//
// The state V is 1 or 0 with prior 1/2 each; adopting costs 1/2 and gains V,
// so a person adopts when P(V = 1 | what she knows) > 1/2. Person i sees a
// private signal, H or L, that points the right way with probability q_i
// (H with probability q_i when V = 1, L with probability q_i when V = 0), and
// the actions of everyone before her, in a known order. The book writes the
// accuracy as q because p is a person's probability of being right in the
// jury chapter; once a person looks at others, her probability of being right
// is no longer q.
//
// Ties: the 1992 paper has an indifferent person adopt or reject with equal
// probability (the "coin" rule); the 2024 survey by the same authors and two
// others has her follow her own signal (the "own" rule). Every function takes
// the rule as a parameter, so each number says which rule it uses.
//
// Everything is computed from Bayes' rule on the public likelihood ratio
// lambda = P(actions so far | V = 1) / P(actions so far | V = 0). The
// shortcut "count adopters minus rejecters" is not used here; a test checks
// that it gives the same decisions.

import { rng } from "bookkit/figures/lib/random.ts";

export type Signal = "H" | "L";
export type Action = "A" | "R"; // adopt, reject
export type TieRule = "coin" | "own";
export type Cascade = "up" | "down" | null;

const TOL = 1e-9;

// Odds that V = 1 after a signal of accuracy q.
const odds = (q: number, s: Signal): number => (s === "H" ? q / (1 - q) : (1 - q) / q);
export const prob = (ratio: number): number => ratio / (1 + ratio);

// Probability of adopting given a signal, from the public ratio: 1, 0, or the
// tie rule's value.
function adoptProb(lambda: number, q: number, s: Signal, rule: TieRule): number {
  const r = lambda * odds(q, s);
  if (r > 1 + TOL) return 1;
  if (r < 1 - TOL) return 0;
  return rule === "coin" ? 0.5 : s === "H" ? 1 : 0;
}

// Whether a person with accuracy q facing public ratio lambda is in a
// cascade: her action does not depend on her signal.
export function cascadeAt(lambda: number, q: number, rule: TieRule): Cascade {
  const h = adoptProb(lambda, q, "H", rule), l = adoptProb(lambda, q, "L", rule);
  if (h === 1 && l === 1) return "up";
  if (h === 0 && l === 0) return "down";
  return null;
}

// The public ratio after an action, given the ratio before it.
export function updateLambda(lambda: number, q: number, rule: TieRule, a: Action): number {
  const h = adoptProb(lambda, q, "H", rule), l = adoptProb(lambda, q, "L", rule);
  const p1 = q * h + (1 - q) * l; // P(adopt | V = 1)
  const p0 = (1 - q) * h + q * l; // P(adopt | V = 0)
  if (Math.abs(p1 - p0) < TOL) return lambda; // uninformative action
  return a === "A" ? (lambda * p1) / p0 : (lambda * (1 - p1)) / (1 - p0);
}

export interface Step {
  signal: Signal;
  q: number;
  publicBefore: number; // P(V = 1 | earlier actions)
  posterior: number; // P(V = 1 | earlier actions and own signal)
  tie: boolean;
  action: Action;
  cascade: Cascade; // whether this person's action ignored her signal
  publicAfter: number;
}

// One sequence of people. qs gives each person's accuracy (a number means the
// same for all); coins gives what the coin shows at each tie, in order (a
// single action means every coin shows it). The own rule ignores coins.
export function trace(
  signals: Signal[], qs: number | number[], rule: TieRule, coins: Action | Action[] = "A",
): Step[] {
  const qOf = (i: number) => (typeof qs === "number" ? qs : qs[i]);
  const coin = (k: number): Action => (typeof coins === "string" ? coins : coins[k % coins.length]);
  let lambda = 1, ties = 0;
  return signals.map((s, i) => {
    const q = qOf(i);
    const r = lambda * odds(q, s);
    const tie = Math.abs(r - 1) <= TOL;
    let action: Action;
    if (r > 1 + TOL) action = "A";
    else if (r < 1 - TOL) action = "R";
    else action = rule === "own" ? (s === "H" ? "A" : "R") : coin(ties++);
    const step: Step = {
      signal: s, q, publicBefore: prob(lambda), posterior: prob(r), tie, action,
      cascade: cascadeAt(lambda, q, rule), publicAfter: 0,
    };
    lambda = updateLambda(lambda, q, rule, action);
    step.publicAfter = prob(lambda);
    return step;
  });
}

// The shortcut for equal accuracies: d = adopters minus rejecters among the
// people whose action revealed something; d >= 2 means everyone adopts, d <= -2
// everyone rejects, d = 1 with L and d = -1 with H is a tie. Used only to test
// that it agrees with the Bayesian trace.
export function traceByCount(signals: Signal[], rule: TieRule, coins: Action | Action[] = "A"): Action[] {
  const coin = (k: number): Action => (typeof coins === "string" ? coins : coins[k % coins.length]);
  let d = 0, ties = 0;
  return signals.map((s) => {
    if (d >= 2) return "A";
    if (d <= -2) return "R";
    const e = d + (s === "H" ? 1 : -1);
    let a: Action;
    if (e > 0) a = "A";
    else if (e < 0) a = "R";
    else a = rule === "own" ? (s === "H" ? "A" : "R") : coin(ties++);
    d += a === "A" ? 1 : -1;
    return a;
  });
}

export interface Outcome { up: number; none: number; down: number }

// Probability, given V, of an up cascade, no cascade, or a down cascade after
// n people: whether person n + 1 (accuracy qNext) would ignore her signal.
// Computed by carrying the distribution of the public ratio forward.
export function cascadeProbs(
  qs: number | number[], n: number, rule: TieRule, v: 0 | 1 = 1, qNext?: number,
): Outcome {
  const qOf = (i: number) => (typeof qs === "number" ? qs : qs[i]);
  let dist = new Map<string, { lambda: number; w: number }>([["1", { lambda: 1, w: 1 }]]);
  for (let i = 0; i < n; i++) {
    const q = qOf(i);
    const next = new Map<string, { lambda: number; w: number }>();
    const add = (lambda: number, w: number) => {
      if (w === 0) return;
      const key = lambda.toPrecision(12);
      const e = next.get(key);
      if (e) e.w += w; else next.set(key, { lambda, w });
    };
    for (const { lambda, w } of dist.values()) {
      const pH = v === 1 ? q : 1 - q;
      const pa = pH * adoptProb(lambda, q, "H", rule) + (1 - pH) * adoptProb(lambda, q, "L", rule);
      add(updateLambda(lambda, q, rule, "A"), w * pa);
      add(updateLambda(lambda, q, rule, "R"), w * (1 - pa));
    }
    dist = next;
  }
  const qn = qNext ?? (typeof qs === "number" ? qs : qs[qs.length - 1]);
  const out: Outcome = { up: 0, none: 0, down: 0 };
  for (const { lambda, w } of dist.values()) {
    const c = cascadeAt(lambda, qn, rule);
    if (c === "up") out.up += w; else if (c === "down") out.down += w; else out.none += w;
  }
  return out;
}

// The same probabilities by listing every signal sequence and, under the coin
// rule, both sides of every coin (each with weight 1/2).
export function cascadeProbsByEnumeration(q: number, n: number, rule: TieRule, v: 0 | 1 = 1): Outcome {
  const out: Outcome = { up: 0, none: 0, down: 0 };
  const walk = (i: number, lambda: number, w: number) => {
    if (i === n) {
      const c = cascadeAt(lambda, q, rule);
      if (c === "up") out.up += w; else if (c === "down") out.down += w; else out.none += w;
      return;
    }
    for (const s of ["H", "L"] as Signal[]) {
      const ws = w * ((s === "H") === (v === 1) ? q : 1 - q);
      const r = lambda * odds(q, s);
      if (Math.abs(r - 1) <= TOL && rule === "coin") {
        walk(i + 1, updateLambda(lambda, q, rule, "A"), ws / 2);
        walk(i + 1, updateLambda(lambda, q, rule, "R"), ws / 2);
      } else {
        const a: Action = r > 1 + TOL ? "A" : r < 1 - TOL ? "R" : s === "H" ? "A" : "R";
        walk(i + 1, updateLambda(lambda, q, rule, a), ws);
      }
    }
  };
  walk(0, 1, 1);
  return out;
}

// Bikhchandani, Hirshleifer and Welch's eq. (3): given V = 1, after an even
// number n of people, the probabilities of an up cascade (the correct one), no
// cascade, and a down cascade, under the coin rule.
export function bhwEq3(q: number, n: number): Outcome {
  const none = Math.pow(q - q * q, n / 2);
  const k = (1 - none) / (2 * (1 - q + q * q));
  return { up: q * (q + 1) * k, none, down: (q - 2) * (q - 1) * k };
}

// The probability of the wrong cascade when the line of people is long.
export function wrongCascadeLimit(q: number, rule: TieRule): number {
  return rule === "coin"
    ? ((1 - q) * (2 - q)) / (2 * (1 - q + q * q))
    : (1 - q) ** 2 / (q * q + (1 - q) ** 2);
}

// Fragility. After two adoptions (a cascade under either rule, equal
// accuracies q), a public signal L of accuracy q2 is announced. The cascade
// breaks if the next person's action then depends on her signal. The
// threshold for q2 is (1 + q) / 3 under the coin rule and q under the own rule
// (at q2 = q the own rule breaks it: her L leaves her indifferent and she
// follows it).
export function breaksCascade(q: number, q2: number, rule: TieRule): boolean {
  const lambda = updateLambda(updateLambda(1, q, rule, "A"), q, rule, "A");
  return cascadeAt(lambda * ((1 - q2) / q2), q, rule) === null;
}
export const breakThreshold = (q: number, rule: TieRule): number => (rule === "coin" ? (1 + q) / 3 : q);

// The group's verdict when n people speak in turn and the majority of their
// actions decides (n odd), against n people who vote without seeing each
// other. Probabilities given V = 1 (by symmetry the same given V = 0).
export interface Verdict { majorityRight: number; lastRight: number; wrongCascade: number }

export function sequentialVerdict(qs: number[], rule: TieRule): Verdict {
  const n = qs.length;
  let majorityRight = 0, lastRight = 0, wrongCascade = 0;
  const walk = (i: number, lambda: number, w: number, adopts: number, last: Action | null, inWrong: boolean) => {
    if (i === n) {
      if (adopts > n / 2) majorityRight += w;
      if (last === "A") lastRight += w;
      if (inWrong) wrongCascade += w;
      return;
    }
    const q = qs[i];
    const wrongNow = inWrong || cascadeAt(lambda, q, rule) === "down";
    for (const s of ["H", "L"] as Signal[]) {
      const ws = w * (s === "H" ? q : 1 - q);
      const r = lambda * odds(q, s);
      const branches: [Action, number][] =
        Math.abs(r - 1) <= TOL
          ? rule === "coin" ? [["A", 0.5], ["R", 0.5]] : [[s === "H" ? "A" : "R", 1]]
          : [[r > 1 ? "A" : "R", 1]];
      for (const [a, f] of branches) {
        walk(i + 1, updateLambda(lambda, q, rule, a), ws * f, adopts + (a === "A" ? 1 : 0), a, wrongNow);
      }
    }
  };
  walk(0, 1, 1, 0, null, false);
  return { majorityRight, lastRight, wrongCascade };
}

// Majority of independent votes with accuracies qs (n odd), by enumeration.
export function independentMajority(qs: number[]): number {
  const n = qs.length;
  let right = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    let w = 1, k = 0;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) { w *= qs[i]; k++; } else w *= 1 - qs[i];
    }
    if (k > n / 2) right += w;
  }
  return right;
}

// Seeded runs: the fraction of lines of n people (equal accuracy q, V = 1)
// that end in each kind of cascade. Returns counts, not rates.
export function simulate(q: number, n: number, rule: TieRule, runs: number, seed: number): { up: number; none: number; down: number; runs: number } {
  const r = rng(seed);
  const out = { up: 0, none: 0, down: 0, runs };
  for (let k = 0; k < runs; k++) {
    let lambda = 1;
    for (let i = 0; i < n; i++) {
      const s: Signal = r() < q ? "H" : "L";
      const ratio = lambda * odds(q, s);
      let a: Action;
      if (ratio > 1 + TOL) a = "A";
      else if (ratio < 1 - TOL) a = "R";
      else a = rule === "own" ? (s === "H" ? "A" : "R") : r() < 0.5 ? "A" : "R";
      lambda = updateLambda(lambda, q, rule, a);
    }
    const c = cascadeAt(lambda, q, rule);
    if (c === "up") out.up++; else if (c === "down") out.down++; else out.none++;
  }
  return out;
}

// The chapter's worked example: q = 0.7, the true state is V = 0 (adopting is
// wrong), and the signals of five people in order.
export const EXAMPLE = { q: 0.7, v: 0 as 0 | 1, signals: ["H", "H", "L", "L", "L"] as Signal[] };
