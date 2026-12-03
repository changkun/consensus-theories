// Repeated averaging of opinions, for the influence chapter
// (zh/truth/16-influence.md, sections sec-si-degroot, sec-si-wise and
// sec-si-bounded).
//
// DeGroot's model: opinions x(t+1) = T x(t) with T a fixed stochastic matrix
// (non-negative, each row sums to 1); T[i][j] is the weight person i gives to
// person j's current opinion. Golub and Jackson's Proposition 1: for a
// strongly connected T, opinions converge for every start if and only if T is
// aperiodic, and then every opinion tends to s . x(0), where s is the unique
// left eigenvector of T for eigenvalue 1 with entries summing to 1 (the
// influence vector). Their Definition 3 calls a growing sequence of networks
// wise when the common limit tends in probability to the truth; Proposition
// 2: wise if and only if the largest influence tends to 0.
//
// Hegselmann and Krause's bounded confidence model: person i averages the
// opinions within distance eps of her own, herself included, all at once.

export type Mat = number[][];
export type Vec = number[];

// ---------------------------------------------------------------- DeGroot

export const step = (T: Mat, x: Vec): Vec => T.map((row) => row.reduce((s, w, j) => s + w * x[j], 0));

export function iterate(T: Mat, x0: Vec, rounds: number): Vec[] {
  const out = [x0.slice()];
  for (let t = 0; t < rounds; t++) out.push(step(T, out[t]));
  return out;
}

export function isStochastic(T: Mat, tol = 1e-12): boolean {
  return T.every((row) => row.length === T.length && row.every((w) => w >= 0) && Math.abs(row.reduce((a, b) => a + b, 0) - 1) < tol);
}

// Nodes reachable from i along edges i -> j with T[i][j] > 0.
function reach(T: Mat, i: number, reverse = false): Set<number> {
  const seen = new Set([i]), stack = [i];
  while (stack.length) {
    const u = stack.pop()!;
    for (let v = 0; v < T.length; v++) {
      const w = reverse ? T[v][u] : T[u][v];
      if (w > 0 && !seen.has(v)) { seen.add(v); stack.push(v); }
    }
  }
  return seen;
}

export const stronglyConnected = (T: Mat): boolean =>
  reach(T, 0).size === T.length && reach(T, 0, true).size === T.length;

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

// The period of a strongly connected T: the gcd of its cycle lengths (equal to
// the gcd of the simple cycle lengths in Golub and Jackson's Definition 2),
// found from breadth-first levels: gcd over edges u -> v of level(u) + 1 -
// level(v). Aperiodic means period 1.
export function period(T: Mat): number {
  const n = T.length, level = new Array<number>(n).fill(-1);
  level[0] = 0;
  const queue = [0];
  while (queue.length) {
    const u = queue.shift()!;
    for (let v = 0; v < n; v++) if (T[u][v] > 0 && level[v] < 0) { level[v] = level[u] + 1; queue.push(v); }
  }
  let g = 0;
  for (let u = 0; u < n; u++) for (let v = 0; v < n; v++) {
    if (T[u][v] > 0 && level[u] >= 0 && level[v] >= 0) g = gcd(g, level[u] + 1 - level[v]);
  }
  return g;
}
export const aperiodic = (T: Mat): boolean => stronglyConnected(T) && period(T) === 1;

// The influence vector: s T = s, sum s = 1, by Gaussian elimination on
// (T^t - I) s = 0 with the last equation replaced by sum s = 1. Unique when T
// is strongly connected.
export function influence(T: Mat): Vec {
  const n = T.length;
  const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => T[j][i] - (i === j ? 1 : 0)));
  const b = new Array<number>(n).fill(0);
  A[n - 1] = new Array<number>(n).fill(1);
  b[n - 1] = 1;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    for (let r = 0; r < n; r++) {
      if (r === c || A[r][c] === 0) continue;
      const f = A[r][c] / A[c][c];
      for (let j = c; j < n; j++) A[r][j] -= f * A[c][j];
      b[r] -= f * b[c];
    }
  }
  return b.map((v, i) => v / A[i][i]);
}

export const dot = (a: Vec, b: Vec): number => a.reduce((s, v, i) => s + v * b[i], 0);
export const mean = (x: Vec): number => x.reduce((a, b) => a + b, 0) / x.length;

// Standard deviation of the common limit s . x(0) when each x_i(0) has
// standard deviation sigma and they are independent: sigma sqrt(sum s_i^2).
export const limitSd = (s: Vec, sigma = 1): number => sigma * Math.sqrt(s.reduce((a, v) => a + v * v, 0));

// Undirected network with equal weights (Golub and Jackson, sec. II.C): each
// person splits her attention equally among her neighbours, herself included
// when selfLoops is true. edges are pairs of 0-based indices.
export function equalWeights(n: number, edges: [number, number][], selfLoops = true): Mat {
  const G = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j): number => (selfLoops && i === j ? 1 : 0)));
  for (const [i, j] of edges) { G[i][j] = 1; G[j][i] = 1; }
  return G.map((row) => { const d = row.reduce((a, b) => a + b, 0); return row.map((g) => g / d); });
}
export const degrees = (n: number, edges: [number, number][], selfLoops = true): number[] => {
  const d = new Array<number>(n).fill(selfLoops ? 1 : 0);
  for (const [i, j] of edges) { d[i]++; d[j]++; }
  return d;
};

export const starEdges = (n: number): [number, number][] => Array.from({ length: n - 1 }, (_, k) => [0, k + 1]);
export const ringEdges = (n: number): [number, number][] => Array.from({ length: n }, (_, k) => [k, (k + 1) % n]);
export const completeEdges = (n: number): [number, number][] => {
  const e: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) e.push([i, j]);
  return e;
};
// A star whose leaves also form a ring (an exercise).
export const starRingEdges = (n: number): [number, number][] => [
  ...starEdges(n),
  ...Array.from({ length: n - 1 }, (_, k): [number, number] => [k + 1, ((k + 1) % (n - 1)) + 1]),
];

// Influence of the centre of a star with self-loops: n / (3n - 2); of the
// centre when the leaves also form a ring: n / (5n - 4).
export const starCentre = (n: number): number => n / (3 * n - 2);
export const starRingCentre = (n: number): number => n / (5 * n - 4);

// Golub and Jackson's Example 3, with their epsilon renamed eta (the chapter
// keeps epsilon for the bound of confidence): the centre keeps 1 - delta and
// spreads delta over the others; each other person gives 1 - eta to the centre
// and keeps eta. Influence of the centre: (1 - eta) / (1 - eta + delta).
export function gjExample3(n: number, delta: number, eta: number): Mat {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => {
    if (i === 0) return j === 0 ? 1 - delta : delta / (n - 1);
    return j === 0 ? 1 - eta : j === i ? eta : 0;
  }));
}
export const gjExample3Centre = (delta: number, eta: number): number => (1 - eta) / (1 - eta + delta);

// Golub and Jackson's Examples 1 and 2, and the periodic variant of Example 2.
export const GJ_EXAMPLE1: Mat = [[0, 1], [1, 0]];
export const GJ_EXAMPLE2: Mat = [[0, 1 / 2, 1 / 2], [1, 0, 0], [0, 1, 0]];
export const GJ_EXAMPLE2_PERIODIC: Mat = [[0, 1 / 2, 1 / 2], [1, 0, 0], [1, 0, 0]];
// Hegselmann and Krause's four-agent example after Result 2: two groups that
// listen only to themselves.
export const HK_BLOCKS: Mat = [[1 / 2, 1 / 2, 0, 0], [1 / 3, 2 / 3, 0, 0], [0, 0, 1 / 4, 3 / 4], [0, 0, 1 / 2, 1 / 2]];

// The chapter's four-person example (constructed for teaching): person 1 is
// linked to 2, 3 and 4, and 2 to 3; equal weights with self-loops.
export const EXAMPLE_EDGES: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2]];
export const EXAMPLE_T: Mat = equalWeights(4, EXAMPLE_EDGES);
export const EXAMPLE_X0: Vec = [6, 12, 9, 18];

// The example with person 1's self-weight set to w and the rest of her
// attention split equally among 2, 3 and 4 (the figure's slider).
export function exampleWithSelfWeight(w: number): Mat {
  const T = EXAMPLE_T.map((r) => r.slice());
  T[0] = [w, (1 - w) / 3, (1 - w) / 3, (1 - w) / 3];
  return T;
}

// Largest change in the opinions' spread: max - min.
export const spread = (x: Vec): number => Math.max(...x) - Math.min(...x);

// Hegselmann and Krause's sufficient condition (Result 1, first part): every
// two people put positive weight on some common third. The contraction factor
// 1 - gamma, gamma = min over pairs of sum_k min(T_ik, T_jk), bounds how much
// the spread shrinks each round.
export function overlap(T: Mat): number {
  let g = Infinity;
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
    g = Math.min(g, T[i].reduce((s, w, k) => s + Math.min(w, T[j][k]), 0));
  }
  return g;
}

// ----------------------------------------------------- bounded confidence

const HK_TOL = 1e-12; // a distance within this of eps counts as within reach

// One round of the bounded confidence model with all updates at once. The
// opinions are sorted first, so that each person's circle is a window and the
// round takes linear time; the result is returned in the original order.
export function hkStep(x: Vec, eps: number): Vec {
  const n = x.length;
  const idx = x.map((_, i) => i).sort((a, b) => x[a] - x[b]);
  const v = idx.map((i) => x[i]);
  const pre = new Float64Array(n + 1);
  for (let k = 0; k < n; k++) pre[k + 1] = pre[k] + v[k];
  const out = new Array<number>(n);
  let lo = 0, hi = 0;
  for (let k = 0; k < n; k++) {
    while (v[k] - v[lo] > eps + HK_TOL) lo++;
    if (hi < k) hi = k;
    while (hi + 1 < n && v[hi + 1] - v[k] <= eps + HK_TOL) hi++;
    out[idx[k]] = (pre[hi + 1] - pre[lo]) / (hi + 1 - lo);
  }
  return out;
}

export interface HkRun { path: Vec[]; stable: number } // stable: first period after which nothing changes

export function hkRun(x0: Vec, eps: number, maxRounds = 1000): HkRun {
  const path = [x0.slice()];
  for (let t = 0; t < maxRounds; t++) {
    const next = hkStep(path[t], eps);
    const moved = next.some((v, i) => Math.abs(v - path[t][i]) > 1e-12);
    if (!moved) return { path, stable: t };
    path.push(next);
  }
  return { path, stable: maxRounds };
}

// Groups of equal final opinions (within tol), as [value, size] sorted.
export function clusters(x: Vec, tol = 1e-6): { value: number; size: number }[] {
  const v = x.slice().sort((a, b) => a - b);
  const out: { value: number; size: number }[] = [];
  for (const y of v) {
    const last = out[out.length - 1];
    if (last && y - last.value <= tol) last.size++;
    else out.push({ value: y, size: 1 });
  }
  return out;
}

// The first period in which the profile has a gap larger than eps between
// neighbouring opinions (a split). -1 if it never does.
export function splitPeriods(path: Vec[], eps: number): number[] {
  let prev = 0;
  const out: number[] = [];
  path.forEach((x, t) => {
    const v = x.slice().sort((a, b) => a - b);
    let gaps = 0;
    for (let k = 1; k < v.length; k++) if (v[k] - v[k - 1] > eps + HK_TOL) gaps++;
    for (let g = prev; g < gaps; g++) out.push(t);
    prev = Math.max(prev, gaps);
  });
  return out;
}

// A regular profile: n opinions evenly spaced on [0, 1], ends included.
export const regularProfile = (n: number): Vec => Array.from({ length: n }, (_, i) => i / (n - 1));

// n opinions drawn uniformly on [0, 1] from a seeded generator (mulberry32,
// as in bookkit's random helpers, inlined so that this module has no drawing
// dependency).
export function uniformProfile(n: number, seed: number): Vec {
  let a = (Math.floor(seed) >>> 0) || 0x9e3779b9;
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Array.from({ length: n }, () => r());
}

// Hegselmann and Krause's design for their Figure 3: for eps = 0.01, 0.02,
// ..., 0.40, fifty runs from fresh uniform starts of 625 opinions, each run
// until nothing changes. The book counts the final groups of each run (the
// paper plots average frequencies instead, so the counts are the book's own).
export interface SweepRow { eps: number; groups: number[]; consensus: number; largeGroups: number[] }

export function hkSweep(epsList: number[], n = 625, runs = 50, seed0 = 1): SweepRow[] {
  return epsList.map((eps) => {
    const groups: number[] = [], largeGroups: number[] = [];
    let consensus = 0;
    for (let k = 0; k < runs; k++) {
      const run = hkRun(uniformProfile(n, seed0 + k), eps);
      const c = clusters(run.path[run.path.length - 1]);
      groups.push(c.length);
      largeGroups.push(c.filter((g) => g.size >= n / 10).length);
      if (c.length === 1) consensus++;
    }
    return { eps, groups, consensus, largeGroups };
  });
}
export const SWEEP_EPS: number[] = Array.from({ length: 40 }, (_, k) => (k + 1) / 100);

// hkSweep(SWEEP_EPS) computed once and kept here for the figure, which would
// otherwise spend about a second on it in the reader's browser; a test checks
// that the two agree. Each row: eps, then "groups:runs" for the 50 runs.
export const HK_SWEEP: [number, string][] = [
  [0.01, "33:1 34:4 35:2 36:5 37:4 38:11 39:12 40:8 41:3"],
  [0.02, "16:1 17:2 18:11 19:11 20:14 21:9 22:1 23:1"],
  [0.03, "10:1 11:6 12:10 13:20 14:9 15:3 17:1"],
  [0.04, "8:4 9:11 10:20 11:10 12:5"],
  [0.05, "6:4 7:17 8:14 9:8 10:4 11:3"],
  [0.06, "5:2 6:19 7:23 8:6"],
  [0.07, "4:1 5:15 6:30 7:4"],
  [0.08, "4:12 5:27 6:11"],
  [0.09, "3:3 4:24 5:20 6:3"],
  [0.10, "3:11 4:35 5:4"],
  [0.11, "3:25 4:24 5:1"],
  [0.12, "3:36 4:14"],
  [0.13, "2:1 3:45 4:4"],
  [0.14, "2:9 3:38 4:3"],
  [0.15, "2:22 3:27 4:1"],
  [0.16, "2:41 3:9"],
  [0.17, "2:47 3:3"],
  [0.18, "2:48 3:2"],
  [0.19, "1:1 2:48 3:1"],
  [0.20, "1:3 2:47"],
  [0.21, "1:17 2:33"],
  [0.22, "1:26 2:24"],
  [0.23, "1:42 2:8"],
  [0.24, "1:49 2:1"],
  [0.25, "1:50"],
  [0.26, "1:50"],
  [0.27, "1:50"],
  [0.28, "1:50"],
  [0.29, "1:50"],
  [0.30, "1:50"],
  [0.31, "1:50"],
  [0.32, "1:50"],
  [0.33, "1:50"],
  [0.34, "1:50"],
  [0.35, "1:50"],
  [0.36, "1:50"],
  [0.37, "1:50"],
  [0.38, "1:50"],
  [0.39, "1:50"],
  [0.40, "1:50"],

];

export function sweepHistogram(row: [number, string]): { groups: number; runs: number }[] {
  return row[1].split(" ").map((kv) => { const [g, r] = kv.split(":").map(Number); return { groups: g, runs: r }; });
}

// The chapter's hand example for bounded confidence (constructed for
// teaching): six evenly spaced opinions; with eps = 0.32 they split into two
// groups in round 2, with eps = 0.45 they meet at 0.5. No distance in either
// run comes within 0.01 of eps, so no result rests on how a tie is read.
export const SIX: Vec = [0, 0.2, 0.4, 0.6, 0.8, 1];
