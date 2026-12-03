// Cheap proposals in the garbage can model of chapter 19 (src/sim/garbage-can.ts),
// for chapter 26. Nothing here draws, and nothing here changes the model: every
// run is garbage-can.ts's `run` on a configuration written out below.
//
// The 1972 program has no stream of solutions. A flow of solutions enters only
// as the solution coefficient, which scales the decision makers' energy; the
// article says that easier solutions reduce the net energy load (p. 12). So
// there are two ways to put "proposals got cheaper" into the program, and they
// are different claims about the world:
//
//   1. as solutions: a higher coefficient, the same choices and problems
//      (solutionSweep);
//   2. as a heavier load on the same decision makers: in the article's own
//      variable, more energy required per problem (loadPairs); or as more
//      choices and problems (scaledExample, doubled), which this module shows
//      to change the outcome only through ties and lockstep.
//
// Which of the two a cheap pull request is depends on whether evaluating it is
// cheap; the program cannot say. Every function reports the tie counts of the
// runs it uses (see garbage-can.ts on ties), and both readings get the same two
// checks: the comparison restricted to runs without ties (tieFreePairs, and the
// tie-free triples of doubled), and the same runs with the choices numbered in
// reverse (reverseChoices), so that a tie goes to the other end. Reversing the
// numbering relabels the choices and nothing else: a run without ties gives the
// same counts either way.
//
// scaledExample takes chapter 19's worked example (three choices entering in
// periods 1, 2 and 4, four problems in period 1 requiring 1 each, two decision
// makers with energy 1, coefficient 0.5, six periods) and makes k copies of its
// choices and problems on the same two decision makers. All values are
// multiples of 0.5 except the requirement 1.1 of a choice before it enters, so
// the ties in these runs are exact; the program keeps the lowest-numbered
// choice, which makes identical problems all pick the same choice. With
// `blocked`, problem j may attach only to the choices of its own copy.
//
// doubled puts two copies of an article organization's choices and problems
// (the second with the reversed entry orders) on its ten decision makers, and
// compares the run with the sum of the two copies run separately.
// crowding counts, in the doubled runs, the periods in which both copies have an
// active choice and every decision maker at work sits in one copy.

import {
  run, articleConfig, organizations, workedExample, accessStructure, decisionStructure, energyDistribution, entryPeriods,
  CHOICE_ORDERS, PROBLEM_ORDERS, ENTRY_CONDITIONS, PERIODS, REQUIREMENT,
  type GarbageCanConfig, type Level, type Order, type Organization, type Run,
} from "./garbage-can.ts";

export interface Totals {
  runs: number;
  problems: number;
  made: number;
  resolution: number;
  oversight: number;
  flight: number;
  unsolved: number;
  runsWithTies: number;
  ties: number;
}

const empty = (): Totals => ({ runs: 0, problems: 0, made: 0, resolution: 0, oversight: 0, flight: 0, unsolved: 0, runsWithTies: 0, ties: 0 });

export function add(t: Totals, r: Run, problems: number): Totals {
  const ties = r.ties.search + r.ties.decision;
  t.runs++;
  t.problems += problems;
  t.made += r.decisions.length;
  t.resolution += r.styles.resolution;
  t.oversight += r.styles.oversight;
  t.flight += r.styles.flight;
  t.unsolved += r.stats.KW;
  t.ties += ties;
  if (ties) t.runsWithTies++;
  return t;
}

export function totals(cfgs: GarbageCanConfig[]): Totals {
  const t = empty();
  for (const c of cfgs) add(t, run(c), c.problemEntry.length);
  return t;
}

// ---- 1. Solutions as the coefficient -----------------------------------------

const hasTies = (r: Run) => r.ties.search + r.ties.decision > 0;

// The same configuration with its choices numbered in reverse: entry periods,
// and the columns of the access and decision structures. The program settles a
// tie for the lowest-numbered choice, so ties now go to the other end.
export function reverseChoices(c: GarbageCanConfig): GarbageCanConfig {
  const rev = <T,>(a: T[]) => [...a].reverse();
  return { ...c, choiceEntry: rev(c.choiceEntry), access: c.access.map(rev), decision: c.decision.map(rev) };
}

const loadConfigs = (load: Level, coefficient: number): GarbageCanConfig[] =>
  organizations().filter((o) => o.load === load).flatMap((o) =>
    ENTRY_CONDITIONS.map(([c, p]) => ({ ...articleConfig(o, c, p), solution: new Array(PERIODS).fill(coefficient) })));

// The 27 organizations of one load, four entry orders each (108 runs), with the
// coefficient fixed at `coefficient` in every period; with `reverse`, the
// choices numbered in reverse.
export function solutionSweep(load: Level, coefficient: number, reverse = false): Totals {
  const cfgs = loadConfigs(load, coefficient);
  return totals(reverse ? cfgs.map(reverseChoices) : cfgs);
}

// The same 108 organizations and entry orders at two coefficients, kept only
// where neither run has a tie.
export interface Paired { pairs: number; from: Totals; to: Totals }

export function tieFreePairs(load: Level, from: number, to: number): Paired {
  const a = loadConfigs(load, from), b = loadConfigs(load, to);
  const out: Paired = { pairs: 0, from: empty(), to: empty() };
  a.forEach((cfg, i) => {
    const ra = run(cfg), rb = run(b[i]);
    if (hasTies(ra) || hasTies(rb)) return;
    out.pairs++;
    add(out.from, ra, 20);
    add(out.to, rb, 20);
  });
  return out;
}

// ---- 2. A heavier load ----------------------------------------------------------

// The article's own variable: the net energy load, set by what each problem
// requires (1.1, 2.2 or 3.3). The same access, decision and energy structures
// and the same entry orders at two loads, kept only where neither run has a tie.
export function loadPairs(from: Level, to: Level): Paired {
  const orgs = organizations();
  const same = (a: Organization, b: Organization) => a.access === b.access && a.decision === b.decision && a.energy === b.energy;
  const out: Paired = { pairs: 0, from: empty(), to: empty() };
  for (const o of orgs.filter((x) => x.load === from)) {
    const q = orgs.find((x) => x.load === to && same(x, o))!;
    for (const [c, p] of ENTRY_CONDITIONS) {
      const ra = run(articleConfig(o, c, p)), rb = run(articleConfig(q, c, p));
      if (hasTies(ra) || hasTies(rb)) continue;
      out.pairs++;
      add(out.from, ra, 20);
      add(out.to, rb, 20);
    }
  }
  return out;
}

// More choices and problems on the same decision makers is another way to add
// load, though not the article's.

export interface ScaledOptions { blocked?: boolean; solution?: number; periods?: number }

export function scaledExample(k: number, o: ScaledOptions = {}): GarbageCanConfig {
  const base = workedExample();
  const periods = o.periods ?? base.periods;
  const NC = base.choiceEntry.length * k, NP = base.problemEntry.length * k;
  return {
    periods,
    // Copy x of choice i is choice i * k + x, so the copies of a choice enter together.
    choiceEntry: Array.from({ length: NC }, (_, i) => base.choiceEntry[Math.floor(i / k)]),
    problemEntry: Array.from({ length: NP }, (_, j) => base.problemEntry[j % base.problemEntry.length]),
    problemEnergy: new Array(NP).fill(1),
    makerEnergy: base.makerEnergy.map(() => new Array(periods).fill(1)),
    solution: new Array(periods).fill(o.solution ?? 0.5),
    access: Array.from({ length: NP }, (_, j) => Array.from({ length: NC }, (_, i) => (o.blocked ? (i % k === j % k ? 1 : 0) : 1))),
    decision: base.makerEnergy.map(() => new Array(NC).fill(1)),
  };
}

// Two copies of an organization's choices and problems on the same decision
// makers: copy 1 enters in `orders[0]`, copy 2 in `orders[1]`; a problem may
// attach only to choices of its own copy, as its access structure allows; a
// decision maker may work on choice i of either copy if it may work on choice i.
export function copies(org: Organization, orders: Array<[Order, Order]>): GarbageCanConfig {
  const k = orders.length;
  const A = accessStructure(org.access), D = decisionStructure(org.decision);
  const choiceEntry: number[] = [], problemEntry: number[] = [];
  for (const [c, p] of orders) {
    choiceEntry.push(...entryPeriods(CHOICE_ORDERS[c], 1));
    problemEntry.push(...entryPeriods(PROBLEM_ORDERS[p], 2));
  }
  const NC = 10 * k, NP = 20 * k;
  return {
    periods: PERIODS,
    choiceEntry,
    problemEntry,
    problemEnergy: new Array(NP).fill(REQUIREMENT[org.load]),
    makerEnergy: energyDistribution(org.energy).map((x) => new Array(PERIODS).fill(x)),
    solution: new Array(PERIODS).fill(0.6),
    access: Array.from({ length: NP }, (_, j) => Array.from({ length: NC }, (_, i) => (Math.floor(j / 20) === Math.floor(i / 10) ? A[j % 20][i % 10] : 0))),
    decision: Array.from({ length: 10 }, (_, m) => Array.from({ length: NC }, (_, i) => D[m][i % 10])),
  };
}

const reversed = (i: number) => ENTRY_CONDITIONS[ENTRY_CONDITIONS.length - 1 - i];

export interface Doubled {
  doubled: Totals; // the 108 runs with two copies on the same decision makers
  halves: Totals; // the 216 runs of the copies alone, summed in pairs
  tieFree: number; // pairs in which none of the three runs has a tie
  tieFreeAdditive: number; // of those, pairs whose doubled run equals the sum of its halves
  tieFreeDelta: { resolution: number; oversight: number; flight: number; unsolved: number }; // doubled minus halves, summed over those pairs
}

export function doubled(load: Level, reverse = false): Doubled {
  const out: Doubled = { doubled: empty(), halves: empty(), tieFree: 0, tieFreeAdditive: 0, tieFreeDelta: { resolution: 0, oversight: 0, flight: 0, unsolved: 0 } };
  const R = (c: GarbageCanConfig) => (reverse ? reverseChoices(c) : c);
  for (const o of organizations().filter((x) => x.load === load)) ENTRY_CONDITIONS.forEach(([c, p], i) => {
    const second = reversed(i);
    const a = run(R(articleConfig(o, c, p))), b = run(R(articleConfig(o, ...second))), d = run(R(copies(o, [[c, p], second])));
    add(out.doubled, d, 40);
    add(out.halves, a, 20);
    add(out.halves, b, 20);
    const free = [a, b, d].every((r) => r.ties.search + r.ties.decision === 0);
    if (!free) return;
    out.tieFree++;
    for (const s of ["resolution", "oversight", "flight"] as const) out.tieFreeDelta[s] += d.styles[s] - a.styles[s] - b.styles[s];
    out.tieFreeDelta.unsolved += d.stats.KW - a.stats.KW - b.stats.KW;
    const same = (["resolution", "oversight", "flight"] as const).every((s) => d.styles[s] === a.styles[s] + b.styles[s]) && d.stats.KW === a.stats.KW + b.stats.KW;
    if (same) out.tieFreeAdditive++;
  });
  return out;
}

export interface Crowding { periods: number; oneCopy: number }

// Periods of the doubled runs in which both copies have an active choice, and
// of those, the periods in which every decision maker at work is in one copy;
// separately for runs with ties and runs without.
export function crowding(load: Level): { withTies: Crowding; tieFree: Crowding } {
  const out = { withTies: { periods: 0, oneCopy: 0 }, tieFree: { periods: 0, oneCopy: 0 } };
  for (const o of organizations().filter((x) => x.load === load)) ENTRY_CONDITIONS.forEach(([c, p], i) => {
    const r = run(copies(o, [[c, p], reversed(i)]));
    const acc = hasTies(r) ? out.withTies : out.tieFree;
    for (const per of r.periods) {
      const active = per.choice.flatMap((s, j) => (s === 1 ? [j] : []));
      if (!active.some((j) => j < 10) || !active.some((j) => j >= 10)) continue;
      const at = per.maker.filter((m) => m >= 0);
      if (at.length === 0) continue;
      acc.periods++;
      if (new Set(at.map((m) => (m < 10 ? 0 : 1))).size === 1) acc.oneCopy++;
    }
  });
  return out;
}
