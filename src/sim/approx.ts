// Numbers as inputs, for the chapter on validity: approximate agreement and
// the two validity conditions that look at where a decision lies among the
// correct processes' inputs. Pure functions, no randomness.
//
// Approximate agreement (Dolev, Lynch, Pinter, Stark and Weihl, "Reaching
// Approximate Agreement in the Presence of Faults", J. ACM 33(3), 1986). The
// book writes f for the paper's t (the number of faults tolerated) and keeps
// the paper's functions:
//
//   reduce^f(V)   V without its f smallest and f largest elements (section 2.1)
//   select_f(U)   the smallest element of U and every f-th one after it, that
//                 is u_0, u_f, u_2f, ..., u_jf with j = floor((|U| - 1)/f)
//                 (section 2.2)
//   f_{f,f}(V)    mean(select_f(reduce^f(V))), the synchronous round function
//   c             floor((n - 2f - 1)/f) + 1, the paper's c(n - 2t, t): the
//                 number of elements select_f keeps, and the factor by which
//                 one round of algorithm S0 at least shrinks the range of the
//                 correct processes' values when n >= 3f + 1 (Lemma 6)
//
// For f = 1, select_1 keeps everything, so the round function is the mean of
// the values left after dropping the smallest and the largest.
//
// Algorithm S0 (section 3): in each round every correct process sends its
// value to all, collects one value per process (a default value for a process
// it did not hear from), and applies f_{f,f}. Algorithm S adds termination: in
// the first round each process computes, from the values it received, the
// number of rounds ceil(log_c(delta(V)/eps)) to run (the first included),
// halts at that round, and sends its final value with a halting tag; from then
// on the other processes use that value for it in every round. The paper
// proves the contraction of Lemma 6 for S0; for S it proves only that the
// range never grows (Lemma 7): once a process has halted, the range need not
// shrink (HALTED below is such a run).
//
// Byzantine processes here send, in each round, the value `lo` to the correct
// process that holds the smallest value (the lower number on a tie) and `hi`
// to every other correct process. A missing message counts as DEFAULT, which
// is the same as a Byzantine process sending DEFAULT.
//
// Median validity (Stolz and Wattenhofer, "Byzantine Agreement with Median
// Validity", OPODIS 2015, Definition 1) and interval validity (Melnyk and
// Wattenhofer, "Byzantine Agreement with Interval Validity", SRDS 2018,
// Definition 1) are given here with the book's letters and 1-based positions:
// g_1 <= ... <= g_{n-k} are the correct inputs, k the actual number of
// Byzantine processes and f the number tolerated.
//
//   median validity     g_{h-f} <= x <= g_{h+f}, h = ceil((n - k)/2)
//                       (the paper's G[ceil((n-f)/2) - 1 -+ t], 0-based)
//   interval validity   g_{j - ceil(f/2)} <= x <= g_{j + floor(f/2)} for the
//                       j-th smallest correct input (the paper's S, 1-based,
//                       with n - t correct inputs, so k = f)

export const DEFAULT = 0;

export const sortNum = (xs: readonly number[]): number[] => [...xs].sort((a, b) => a - b);
export const width = (xs: readonly number[]): number => Math.max(...xs) - Math.min(...xs);
export const mean = (xs: readonly number[]): number => xs.reduce((s, x) => s + x, 0) / xs.length;

/** V without its j smallest and j largest elements. */
export function reduce(xs: readonly number[], j: number): number[] {
  if (xs.length <= 2 * j) throw new Error(`reduce^${j} needs more than ${2 * j} values`);
  return sortNum(xs).slice(j, xs.length - j);
}

/** The smallest element and every k-th one after it. */
export function select(xs: readonly number[], k: number): number[] {
  const u = sortNum(xs);
  const out: number[] = [];
  for (let i = 0; i < u.length; i += k) out.push(u[i]);
  return out;
}

/** Dolev et al.'s synchronous round function f_{f,f}. */
export const roundFn = (xs: readonly number[], f: number): number => mean(select(reduce(xs, f), f));

/** The contraction factor c(n - 2f, f) of Lemma 6. */
export const factor = (n: number, f: number): number => Math.floor((n - 2 * f - 1) / f) + 1;

/** Rounds algorithm S runs, the first included, from the values received in the first round. */
export function roundsFor(first: readonly number[], eps: number, c: number): number {
  const d = width(first);
  if (d <= eps) return 1;
  return Math.max(1, Math.ceil(Math.log(d / eps) / Math.log(c) - 1e-12));
}

export type Rule = "dolev" | "mean";

export interface Setup {
  n: number;
  f: number;
  inputs: number[]; // the correct processes' inputs; n - inputs.length processes are Byzantine
  lo: number; // what every Byzantine process sends to the correct process with the smallest value
  hi: number; // and to every other correct process
  rule?: Rule; // "mean": no trimming, the mean of all n values (the cut rule)
}

export interface Round {
  values: number[]; // the correct processes' values after the round (round 0: the inputs)
  received: number[][]; // what each correct process received in the round (empty for round 0)
}

/** Which correct process gets `lo` in a round: the one holding the smallest value. */
export function lowTarget(values: readonly number[]): number {
  let i = 0;
  for (let k = 1; k < values.length; k++) if (values[k] < values[i]) i = k;
  return i;
}

function received(s: Setup, values: readonly number[]): number[][] {
  const k = s.n - s.inputs.length;
  const low = lowTarget(values);
  return values.map((_, p) => [...values, ...Array(k).fill(p === low ? s.lo : s.hi)]);
}

const apply = (s: Setup, v: readonly number[]) => (s.rule === "mean" ? mean(v) : roundFn(v, s.f));

/** Algorithm S0 for `rounds` rounds. */
export function runS0(s: Setup, rounds: number): Round[] {
  if (s.inputs.length < s.n - s.f) throw new Error("more Byzantine processes than f");
  const out: Round[] = [{ values: [...s.inputs], received: [] }];
  for (let r = 1; r <= rounds; r++) {
    const prev = out[r - 1].values;
    const got = received(s, prev);
    out.push({ values: got.map((v) => apply(s, v)), received: got });
  }
  return out;
}

export interface RunS {
  rounds: Round[];
  halt: number[]; // the round at which each correct process halts
}

/**
 * What the Byzantine processes send in round r (1-based): for each correct
 * process, the values it receives from them. `values` are the correct
 * processes' values at the start of the round; a halted process's value is
 * its final one, which its halting tag carries.
 */
export type Strategy = (r: number, values: readonly number[], halted: readonly boolean[]) => number[][];

/**
 * Algorithm S with tolerance eps against any Byzantine strategy. A halted
 * process keeps its value, and the others use that value for it (the halting
 * tag), so it enters every later round's multisets unchanged.
 */
export function runSWith(n: number, f: number, inputs: readonly number[], eps: number, byz: Strategy, rule?: Rule): RunS {
  if (inputs.length < n - f) throw new Error("more Byzantine processes than f");
  const s: Setup = { n, f, inputs: [...inputs], lo: 0, hi: 0, rule };
  const c = factor(n, f);
  const got = (r: number, vals: readonly number[], halted: readonly boolean[]) => {
    const extra = byz(r, vals, halted);
    return vals.map((_, p) => [...vals, ...extra[p]]);
  };
  const first = got(1, inputs, inputs.map(() => false));
  const halt = first.map((v) => roundsFor(v, eps, c));
  const out: Round[] = [{ values: [...inputs], received: [] }];
  const last = Math.max(...halt);
  for (let r = 1; r <= last; r++) {
    const prev = out[r - 1].values;
    const halted = prev.map((_, p) => r > halt[p]);
    const recv = r === 1 ? first : got(r, prev, halted);
    out.push({ values: prev.map((x, p) => (halted[p] ? x : apply(s, recv[p]))), received: recv });
  }
  return { rounds: out, halt };
}

/** Algorithm S with tolerance eps, the Byzantine processes sending `lo` and `hi` as in runS0. */
export function runS(s: Setup, eps: number): RunS {
  const k = s.n - s.inputs.length;
  const byz: Strategy = (_r, values) => {
    const low = lowTarget(values);
    return values.map((_, p) => Array(k).fill(p === low ? s.lo : s.hi));
  };
  return runSWith(s.n, s.f, s.inputs, eps, byz, s.rule);
}

/**
 * A run of S in which the range stops shrinking once a process halts: n = 4,
 * f = 1, eps = 1, inputs 0, 0, 2. Round 1: the Byzantine process sends 0 to
 * process 1 and 5 to processes 2 and 3, so process 1 sees width 2 and halts
 * after one round with 0, and the others see width 5 and run three rounds.
 * Rounds 2 and 3: it sends -100 to process 2 and 5 to process 3.
 */
export const HALTED = {
  n: 4, f: 1, inputs: [0, 0, 2], eps: 1,
  byz: ((r: number) => (r === 1 ? [[0], [5], [5]] : [[0], [-100], [5]])) as Strategy,
};

/** The chapter's worked example: n = 4, f = 1, inputs 10, 12, 18, the Byzantine process sends -1000 and 1000. */
export const WORKED: Setup = { n: 4, f: 1, inputs: [10, 12, 18], lo: -1000, hi: 1000 };

// --- Median and interval validity -------------------------------------------

/** 1-based element of a sorted array. */
const at1 = (g: readonly number[], i: number): number => {
  if (i < 1 || i > g.length) throw new Error(`position ${i} outside 1..${g.length}`);
  return g[i - 1];
};

/** Stolz and Wattenhofer's median of the correct inputs, g_h with h = ceil((n - k)/2). */
export function correctMedian(correct: readonly number[]): number {
  const g = sortNum(correct);
  return at1(g, Math.ceil(g.length / 2));
}

/** Median validity: the interval of valid decisions, Definition 1 of Stolz and Wattenhofer. */
export function medianValid(correct: readonly number[], f: number): [number, number] {
  const g = sortNum(correct);
  const h = Math.ceil(g.length / 2);
  return [at1(g, h - f), at1(g, h + f)];
}

/** Interval validity around the j-th smallest correct input, Definition 1 of Melnyk and Wattenhofer. */
export function intervalValid(correct: readonly number[], f: number, j: number): [number, number] {
  const g = sortNum(correct);
  return [at1(g, j - Math.ceil(f / 2)), at1(g, j + Math.floor(f / 2))];
}

/** The median of an odd number of values, or the lower of the two central ones. */
export function lowerMedian(xs: readonly number[]): number {
  const u = sortNum(xs);
  return u[Math.ceil(u.length / 2) - 1];
}

/** Position (1-based) of x among the sorted correct inputs: the largest i with g_i <= x, 0 if below all. */
export function rankIn(correct: readonly number[], x: number): number {
  return sortNum(correct).filter((g) => g <= x).length;
}
