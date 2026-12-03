// The garbage can model of organizational choice (Cohen, March and Olsen,
// "A Garbage Can Model of Organizational Choice", Administrative Science
// Quarterly 17(1), 1972), re-implemented from the article's own specification:
// the Fortran program "version five" printed in its appendix, and the
// structures, energies and entry times given in its text. Nothing here draws.
//
// The world has choices (occasions on which the organization is expected to
// decide), problems, and decision makers. Each period, in this order:
//
//   1. Choices and problems whose entry period has come become active.
//   2. Each active problem attaches to the accessible active choice that looks
//      closest to being made, judged by the energy deficits left at the end of
//      the previous period (statement 120 of the program).
//   3. Each decision maker does the same among the active choices it may take
//      part in (statement 140).
//   4. A choice's requirement becomes the sum of the requirements of the
//      problems now attached to it; the effective energy of the decision makers
//      attached to it (potential energy times the period's solution
//      coefficient) is added to what it has accumulated (statement 199).
//   5. Every active choice whose accumulated energy has reached its requirement
//      is made, and the problems attached to it are solved (statement 299).
//
// The program's details are kept, including those that a reader of the prose
// would not guess:
//   - a choice that has not yet entered carries a requirement of 1.1 (the
//     program's initial XERC), which is what problems see in its first period;
//   - an unattached problem compares choices without adding its own
//     requirement; an attached one adds it to every choice but its own;
//   - a decision maker attached elsewhere subtracts its own effective energy of
//     the previous period from the deficit of every choice but its own; an
//     unattached one does not;
//   - every search keeps the lowest-numbered choice among equal deficits;
//   - accumulated energy is never reset, and a choice with no problems is made
//     even if nobody works on it.
// The printed listing tests `JF.EQ.1` where it sets up the energy matrix; the
// variable that selects the energy distribution there is JE, and this module
// reads it so. The data cards printed after the listing set the solution
// coefficients 1.0, .9, .7, .3, .1, .1, .3, .7, .9, 1.0 and then 0.6 ten times
// (the varying series of the article's footnote 3); the runs the article
// reports use 0.6 in every period (p. 5), and so does articleConfig.
//
// Ties. The listing keeps the first choice it finds among equal deficits
// (`IF (...) .GE. S) GO TO`), so the rule for equal values is stated. What the
// article does not state is which values its machine found equal: 1.1, 2.2,
// 0.33 and the like have no exact binary form, and two deficits equal in exact
// arithmetic may differ in the last bit of single precision either way. This
// module decides equality in exact arithmetic (doubles with a tolerance of
// 1e-9) and counts every comparison where that decision mattered (Run.ties,
// Summary.ties): a search in which two choices tie for the smallest deficit,
// and a choice whose requirement equals its accumulated energy. Treat any
// result from runs with ties as resting on this convention, and report the
// count with it. Of the 81 organizations, 36 run without ties; 134 of the 324
// runs have some. Unsegmented organizations with equal energy are dominated by
// them (1000-1002: 420 in four runs; 2000-2002: 400).
//
// What is reproduced (test/garbage-can.test.ts). Of the twelve organizations
// of Table 5, seven match the article to its precision. All five that differ
// contain ties, and for each the article's resolution share lies in the range
// reachable by changing only its runs with ties; but neither single precision
// nor IBM hexadecimal arithmetic, tried with truncation and with rounding,
// reproduces them, so the cause is not established. In Table 1, the light-load,
// hierarchical-access cell is 0.61 in the article and 0.48 here; 24 of its 36
// runs have no ties, and even if every run with ties resolved all its choices
// the cell could not exceed 0.597. That difference is unexplained. The other
// eight cells of Table 1 differ by at most 0.04, Table 3 by at most 0.06,
// Table 4 and the choice failures by at most 0.03, and Table 2 by at most 3.0
// (moderate load: 201.3, 66.0, 34.1 against 204.3, 63.8, 32.9).
//
// Decision styles are not computed by the program; the article classifies the
// choices from the histories it prints (pp. 8-9): a choice made with problems
// attached is made by resolution (also when other problems left it earlier:
// "These have been defined as resolution"); one made with no problems attached
// is made by flight if problems were attached to it in an earlier period, and
// by oversight if none ever were. This module classifies so; the rule is this
// book's reading of the article's words.
//
// For later chapters that reuse the model.
//   - Solutions. The article's verbal theory has a stream of solutions; its
//     program has none. The flow of solutions enters only as the solution
//     coefficient of each period, which scales the decision makers' energy;
//     the article itself says that when solutions are easier to find the net
//     energy load is reduced (p. 12). So more solutions means a lighter load
//     here, and mostly more resolution and less flight. Over the 27
//     organizations of each load and the four entry orders, with the
//     coefficient at 0.3, 0.45, 0.6, 0.75, 0.9 in every period, the mean
//     resolution share is 0.32, 0.49, 0.51, 0.54, 0.55 (light load), 0.30,
//     0.37, 0.32, 0.33, 0.50 (moderate) and 0.10, 0.29, 0.36, 0.40, 0.42
//     (heavy); choices made by flight fall from 323 to 181 (light) and from
//     582 to 375 (heavy), and go 419, 385, 442, 402, 287 at moderate load. The
//     effect is not monotone, and most cells carry hundreds to over two
//     thousand ties. A model in which proposals are objects with their own
//     entry, attachment and quality has to extend this module; there is no
//     proposal quality or evaluation here.
//   - articleConfig fixes 20 periods, 20 problems entering two per period in
//     periods 1-10, 10 choices entering one per period in periods 1-10, 10
//     decision makers, coefficient 0.6, and requirements 1.1, 2.2 or 3.3 by
//     load. accessStructure(1) assumes problems = 2 x choices. Each
//     organization has four deterministic runs (the entry orders).
//   - The requirement of a choice that has not entered is 1.1 under every
//     load (the program sets XERC = 1.1 once, before the load loop). Under
//     moderate and heavy load a fresh choice therefore looks cheap, and this is
//     what draws problems and decision makers away from older choices (flight).
//   - The load effect is not monotone: in Table 1's unsegmented column the
//     resolution share is 0.04 at moderate load and 0.35 at heavy load.
//   - A configuration outside the article's design is a GarbageCanConfig
//     written directly: entry periods, requirements, per-period energies and
//     coefficients, access and decision matrices, movement, and if wanted the
//     pending requirement. Keep it to values with exact binary forms (halves,
//     quarters) where ties should not matter, and report Run.ties.

export type Movement = "both" | "makers" | "problems" | "neither"; // the program's NA = 1, 2, 3, 4

export interface GarbageCanConfig {
  periods: number; // NTP
  choiceEntry: number[]; // entry period of each choice, 1-based; 0 = never enters
  problemEntry: number[]; // entry period of each problem, 1-based; 0 = never enters
  problemEnergy: number[]; // energy each problem requires (XERP)
  makerEnergy: number[][]; // potential energy of decision maker k in period t, [k][t-1] (XEA)
  solution: number[]; // solution coefficient of period t, [t-1] (XSC)
  access: number[][]; // access[j][i] = 1 if problem j may attach to choice i (JIA)
  decision: number[][]; // decision[k][i] = 1 if decision maker k may work on choice i (IKA, transposed)
  movement?: Movement; // default "both", as in every run the article reports
  pendingRequirement?: number; // requirement of a choice before it enters; default 1.1
}

export type Style = "resolution" | "oversight" | "flight";

export interface Decision {
  choice: number; // 0-based
  period: number; // 1-based
  style: Style;
  solved: number[]; // problems solved by it, 0-based
}

// State at the end of a period.
export interface Period {
  t: number;
  choice: Array<0 | 1 | 2>; // 0 not yet entered, 1 active, 2 made (ICS)
  maker: number[]; // choice each decision maker works on, -1 for none (KDC - 1)
  problem: number[]; // -2 not entered, -1 active and unattached, i attached to choice i, -3 solved
  required: number[]; // requirement of each choice (XERC)
  expended: number[]; // effective energy accumulated by each choice (XEE)
  made: number[]; // choices made in this period
}

// The program's ten summary statistics, under its names.
export interface Stats {
  KZ: number; // decisions not made by the end
  KY: number; // active choice periods (the article's decision difficulty, or decision time)
  KX: number; // changes by decision makers (decision maker activity)
  KW: number; // problems not solved by the end
  KV: number; // changes by problems
  KU: number; // latent problem periods: active, unattached (problem latency)
  KT: number; // attached problem periods (problem activity)
  KS: number; // periods decision makers rest
  XR: number; // effective energy of decision makers who rest
  XS: number; // effective energy expended beyond requirements at the moment of choice
}

export interface Run {
  periods: Period[];
  decisions: Decision[];
  stats: Stats;
  styles: Record<Style, number>;
  // Comparisons between quantities equal in exact arithmetic (ties): searches
  // in which two choices tie for the smallest deficit, and choices whose
  // requirement equals their accumulated energy. This module keeps the
  // lowest-numbered choice and makes the choice, as the listing does for
  // values it finds equal; where the values have no exact binary form, the
  // original machine may have found them unequal either way.
  ties: { search: number; decision: number };
}

const EPS = 1e-9;

export function run(cfg: GarbageCanConfig): Run {
  const NTP = cfg.periods, NCH = cfg.choiceEntry.length, NPR = cfg.problemEntry.length, NDM = cfg.makerEnergy.length;
  const NA = cfg.movement ?? "both";
  const problemsMove = NA === "both" || NA === "problems";
  const makersMove = NA === "both" || NA === "makers";
  const ICS: Array<0 | 1 | 2> = new Array(NCH).fill(0);
  const XERC = new Array<number>(NCH).fill(cfg.pendingRequirement ?? 1.1);
  const XEE = new Array<number>(NCH).fill(0);
  const JPS: Array<0 | 1 | 2> = new Array(NPR).fill(0);
  const JF = new Array<number>(NPR).fill(-1); // -1: no choice
  const KDC = new Array<number>(NDM).fill(-1);
  const everAttached = new Array<boolean>(NCH).fill(false);
  const eff = (k: number, t: number) => cfg.makerEnergy[k][t - 1] * cfg.solution[t - 1];
  let XR = 0, XS = 0, KS = 0;
  const ties = { search: 0, decision: 0 };
  const periods: Period[] = [];
  const decisions: Decision[] = [];

  for (let t = 1; t <= NTP; t++) {
    for (let i = 0; i < NCH; i++) if (cfg.choiceEntry[i] === t) ICS[i] = 1;
    for (let j = 0; j < NPR; j++) if (cfg.problemEntry[j] === t) JPS[j] = 1;

    // Problems pick a choice (statement 120), all against last period's deficits.
    const JFF = new Array<number>(NPR).fill(-1);
    for (let j = 0; j < NPR; j++) {
      if (JPS[j] !== 1) continue;
      if (!problemsMove && JF[j] !== -1) { JFF[j] = JF[j]; continue; }
      let S = Infinity, tied = false;
      for (let i = 0; i < NCH; i++) {
        if (ICS[i] !== 1 || !cfg.access[j][i]) continue;
        const d = JF[j] === -1 || JF[j] === i ? XERC[i] - XEE[i] : cfg.problemEnergy[j] + XERC[i] - XEE[i];
        if (d < S - EPS) { S = d; JFF[j] = i; tied = false; } else if (d <= S + EPS) tied = true;
      }
      if (tied) ties.search++;
    }
    for (let j = 0; j < NPR; j++) JF[j] = JFF[j];

    // Decision makers pick a choice (statement 140), still against last period's deficits.
    const prev = t === 1 ? 1 : t - 1; // the program's LTT
    const KDCW = new Array<number>(NDM).fill(-1);
    for (let k = 0; k < NDM; k++) {
      if (!makersMove && KDC[k] !== -1) { KDCW[k] = KDC[k]; continue; }
      let S = Infinity, tied = false;
      for (let i = 0; i < NCH; i++) {
        if (ICS[i] !== 1 || !cfg.decision[k][i]) continue;
        const d = KDC[k] === -1 || KDC[k] === i ? XERC[i] - XEE[i] : XERC[i] - XEE[i] - eff(k, prev);
        if (d < S - EPS) { S = d; KDCW[k] = i; tied = false; } else if (d <= S + EPS) tied = true;
      }
      if (tied) ties.search++;
    }
    for (let k = 0; k < NDM; k++) {
      KDC[k] = KDCW[k];
      if (KDC[k] === -1) { XR += eff(k, t); KS++; }
    }

    // Requirements and energy (statement 199): every choice that has entered.
    for (let i = 0; i < NCH; i++) {
      if (ICS[i] === 0) continue;
      XERC[i] = 0;
      for (let j = 0; j < NPR; j++) if (JPS[j] === 1 && JF[j] === i) XERC[i] += cfg.problemEnergy[j];
      for (let k = 0; k < NDM; k++) if (cfg.decision[k][i] && KDC[k] === i) XEE[i] += eff(k, t);
      if (ICS[i] === 1 && XERC[i] > EPS) everAttached[i] = true;
    }

    // Decisions (statement 299).
    const made: number[] = [];
    for (let i = 0; i < NCH; i++) {
      if (ICS[i] !== 1 || XERC[i] > XEE[i] + EPS) continue;
      if (XERC[i] > EPS && Math.abs(XERC[i] - XEE[i]) <= EPS) ties.decision++;
      XS += XEE[i] - XERC[i];
      ICS[i] = 2;
      made.push(i);
      const solved: number[] = [];
      for (let j = 0; j < NPR; j++) if (JF[j] === i) { JPS[j] = 2; solved.push(j); }
      const style: Style = solved.length ? "resolution" : everAttached[i] ? "flight" : "oversight";
      decisions.push({ choice: i, period: t, style, solved });
    }
    periods.push({
      t,
      choice: [...ICS],
      maker: [...KDC],
      problem: JF.map((f, j) => (JPS[j] === 0 ? -2 : JPS[j] === 2 ? -3 : f)),
      required: [...XERC],
      expended: [...XEE],
      made,
    });
    // When decision makers do not move (NA 3 or 4), the program releases those
    // of a choice just made, after recording where they were (statement 262).
    if (!makersMove) for (let k = 0; k < NDM; k++) if (KDC[k] !== -1 && made.includes(KDC[k])) KDC[k] = -1;
  }

  const stats = summarize(periods, NCH, NPR, NDM, KS, XR, XS);
  const styles: Record<Style, number> = { resolution: 0, oversight: 0, flight: 0 };
  for (const d of decisions) styles[d.style]++;
  return { periods, decisions, stats, styles, ties };
}

// Statements 310-380: the summary statistics, from the histories.
function summarize(P: Period[], NCH: number, NPR: number, NDM: number, KS: number, XR: number, XS: number): Stats {
  const NTP = P.length;
  let KZ = 0, KY = 0, KX = 0, KW = 0, KV = 0, KU = 0, KT = 0;
  for (let t = 0; t < NTP; t++) for (let i = 0; i < NCH; i++) if (P[t].choice[i] === 1) { KY++; if (t === NTP - 1) KZ++; }
  for (let t = 1; t < NTP; t++) for (let k = 0; k < NDM; k++) if (P[t].maker[k] !== P[t - 1].maker[k]) KX++;
  for (let t = 0; t < NTP; t++) for (let j = 0; j < NPR; j++) {
    const x = P[t].problem[j];
    if (x === -1) KU++;
    else if (x >= 0) KT++;
    else if (x === -3 && t === NTP - 1) KW++;
  }
  KW = NPR - KW;
  for (let t = 1; t < NTP; t++) for (let j = 0; j < NPR; j++) if (P[t].problem[j] !== P[t - 1].problem[j]) KV++;
  return { KZ, KY, KX, KW, KV, KU, KT, KS, XR, XS };
}

// ---- The article's organizations ------------------------------------------------

export type Level = 0 | 1 | 2;

// An organization in the article's notation: net energy load, access structure,
// decision structure, energy distribution, each 0, 1 or 2 (Table 5 writes them
// as one four-digit code in this order: "0200" is light load, specialized
// access, unsegmented decisions, important people with less energy).
export interface Organization { load: Level; access: Level; decision: Level; energy: Level }

// The two entry sequences of each kind (p. 5): the order in which choices enter,
// one per period, and problems enter, two per period, over the first ten periods.
export const CHOICE_ORDERS = {
  a: [10, 7, 9, 5, 2, 3, 4, 1, 6, 8],
  b: [6, 5, 2, 10, 8, 9, 7, 4, 1, 3],
} as const;
export const PROBLEM_ORDERS = {
  a: [8, 20, 14, 16, 6, 7, 15, 17, 2, 13, 11, 19, 4, 9, 3, 12, 1, 10, 5, 18],
  b: [4, 14, 11, 20, 3, 5, 2, 12, 1, 6, 8, 19, 7, 15, 16, 17, 10, 18, 9, 13],
} as const;
export type Order = keyof typeof CHOICE_ORDERS;

// Entry periods from an order of 1-based indices entering `perPeriod` at a time.
export function entryPeriods(order: readonly number[], perPeriod: number): number[] {
  const out = new Array<number>(order.length).fill(0);
  order.forEach((idx, pos) => { out[idx - 1] = Math.floor(pos / perPeriod) + 1; });
  return out;
}

// The access arrays A0, A1, A2 (p. 5-6), as the program builds them: problem j
// (1-based) reaches choice i in A1 when j - i <= floor(j / 2), and in A2 when
// it is problem 2i - 1 or 2i.
export function accessStructure(level: Level, problems = 20, choices = 10): number[][] {
  return Array.from({ length: problems }, (_, jj) => Array.from({ length: choices }, (_, ii) => {
    const j = jj + 1, i = ii + 1;
    if (level === 0) return 1;
    if (level === 1) return j - i > Math.floor(j / 2) ? 0 : 1;
    return j === 2 * i || j === 2 * i - 1 ? 1 : 0;
  }));
}

// The decision arrays D0, D1, D2 (p. 6-7): decision maker k (1-based) may work
// on choice i in D1 when i >= k, and in D2 when i = k.
export function decisionStructure(level: Level, makers = 10, choices = 10): number[][] {
  return Array.from({ length: makers }, (_, kk) => Array.from({ length: choices }, (_, ii) => {
    const k = kk + 1, i = ii + 1;
    if (level === 0) return 1;
    if (level === 1) return i >= k ? 1 : 0;
    return i === k ? 1 : 0;
  }));
}

// The energy distributions E0, E1, E2 (p. 7): potential energy per period of
// decision maker k (1-based). Each sums to 5.5.
export function energyDistribution(level: Level, makers = 10): number[] {
  return Array.from({ length: makers }, (_, kk) => (level === 1 ? 0.55 : level === 0 ? (kk + 1) / 10 : (11 - (kk + 1)) / 10));
}

// Twenty periods, ten choices, ten decision makers, twenty problems, solution
// coefficient 0.6 in every period, problem requirement 1.1, 2.2 or 3.3 by load
// (pp. 4-5).
export const PERIODS = 20;
export const SOLUTION = 0.6;
export const REQUIREMENT = [1.1, 2.2, 3.3] as const;

export function articleConfig(org: Organization, choices: Order = "a", problems: Order = "a"): GarbageCanConfig {
  const e = energyDistribution(org.energy);
  return {
    periods: PERIODS,
    choiceEntry: entryPeriods(CHOICE_ORDERS[choices], 1),
    problemEntry: entryPeriods(PROBLEM_ORDERS[problems], 2),
    problemEnergy: new Array(20).fill(REQUIREMENT[org.load]),
    makerEnergy: e.map((x) => new Array(PERIODS).fill(x)),
    solution: new Array(PERIODS).fill(SOLUTION),
    access: accessStructure(org.access),
    decision: decisionStructure(org.decision),
  };
}

export const code = (o: Organization) => `${o.load}${o.access}${o.decision}${o.energy}`;
export function parseCode(s: string): Organization {
  const [load, access, decision, energy] = [...s].map(Number) as Level[];
  return { load, access, decision, energy };
}

// All 81 organizations, in the program's loop order (load outermost).
export function organizations(): Organization[] {
  const out: Organization[] = [];
  for (const load of [0, 1, 2] as Level[]) for (const access of [0, 1, 2] as Level[]) for (const decision of [0, 1, 2] as Level[]) for (const energy of [0, 1, 2] as Level[]) out.push({ load, access, decision, energy });
  return out;
}

export const ENTRY_CONDITIONS: Array<[Order, Order]> = [["a", "a"], ["a", "b"], ["b", "a"], ["b", "b"]];

// The article's Table 5: for twelve named organizations, the resolution share,
// problem activity (KT), problem latency (KU), decision maker activity (KX) and
// decision difficulty (KY), each the mean over the four entry orders.
export const ARTICLE_TABLE5: Record<string, { resolution: number; KT: number; KU: number; KX: number; KY: number }> = {
  "0200": { resolution: 0.68, KT: 0, KU: 154, KX: 100, KY: 0 },
  "1110": { resolution: 0.21, KT: 210, KU: 23, KX: 58, KY: 34 },
  "0111": { resolution: 0.65, KT: 57, KU: 60, KX: 66, KY: 14 },
  "1112": { resolution: 0.38, KT: 210, KU: 25, KX: 66, KY: 31 },
  "2112": { resolution: 0.24, KT: 248, KU: 32, KX: 55, KY: 38 },
  "1111": { resolution: 0.31, KT: 200, KU: 30, KX: 58, KY: 28 },
  "0002": { resolution: 1.0, KT: 0, KU: 0, KX: 100, KY: 0 },
  "1002": { resolution: 0.0, KT: 310, KU: 0, KX: 90, KY: 20 },
  "0001": { resolution: 1.0, KT: 0, KU: 0, KX: 100, KY: 0 },
  "1221": { resolution: 0.54, KT: 158, KU: 127, KX: 15, KY: 83 },
  "2211": { resolution: 0.61, KT: 101, KU: 148, KX: 73, KY: 52 },
  "1211": { resolution: 0.62, KT: 78, KU: 151, KX: 76, KY: 39 },
};

// The article's Table 1: resolution share by load (rows) and access structure
// (columns), the mean over the 36 runs of each cell.
export const ARTICLE_TABLE1 = [[0.38, 0.61, 0.65], [0.04, 0.27, 0.6], [0.35, 0.23, 0.5]] as const;

// The share of completed choices made by resolution in one run (the article's
// "decision style proportion resolution"); NaN if no choice was made.
export function resolutionShare(r: Run): number {
  const n = r.decisions.length;
  return n ? r.styles.resolution / n : NaN;
}

// An organization's behavior over the article's four combinations of entry
// sequences: the styles counted over all completed choices, the mean of the
// per-run resolution shares (the article's measure), and the mean of each
// summary statistic.
export interface Summary {
  runs: Run[];
  decisions: number;
  styles: Record<Style, number>;
  resolution: number;
  stats: Stats;
  ties: { search: number; decision: number };
}

export function averageOverEntries(org: Organization): Summary {
  const runs = ENTRY_CONDITIONS.map(([c, p]) => run(articleConfig(org, c, p)));
  const styles: Record<Style, number> = { resolution: 0, oversight: 0, flight: 0 };
  const ties = { search: 0, decision: 0 };
  let decisions = 0;
  for (const r of runs) {
    decisions += r.decisions.length;
    for (const s of ["resolution", "oversight", "flight"] as Style[]) styles[s] += r.styles[s];
    ties.search += r.ties.search;
    ties.decision += r.ties.decision;
  }
  const shares = runs.map(resolutionShare).filter((x) => !Number.isNaN(x));
  const resolution = shares.reduce((a, b) => a + b, 0) / shares.length;
  const keys = Object.keys(runs[0].stats) as Array<keyof Stats>;
  const stats = Object.fromEntries(keys.map((k) => [k, runs.reduce((a, r) => a + r.stats[k], 0) / runs.length])) as unknown as Stats;
  return { runs, decisions, styles, resolution, stats, ties };
}

// ---- The worked example of the chapter -------------------------------------
//
// Three choices U, V, W entering in periods 1, 2 and 4; four problems, all in
// period 1, each requiring 1; two decision makers with potential energy 1 per
// period; solution coefficient 0.5, so each contributes 0.5 per period; every
// problem may reach every choice and every decision maker may work on every
// choice. Six periods. Every quantity is a multiple of 0.5 and exact in binary
// arithmetic; the run has one tie (V's requirement equals its energy, 4 = 4,
// when it is made), and no machine would decide it differently.
export function workedExample(movement: Movement = "both"): GarbageCanConfig {
  const periods = 6;
  return {
    periods,
    choiceEntry: [1, 2, 4],
    problemEntry: [1, 1, 1, 1],
    problemEnergy: [1, 1, 1, 1],
    makerEnergy: [1, 1].map((x) => new Array(periods).fill(x)),
    solution: new Array(periods).fill(0.5),
    access: [0, 1, 2, 3].map(() => [1, 1, 1]),
    decision: [0, 1].map(() => [1, 1, 1]),
    movement,
  };
}
