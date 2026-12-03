// Hong and Page's problem-solver model, for the mechanisms chapter
// (zh/truth/18-mechanisms.md, section sec-mc-diversity).
//
// Their computational experiment (PNAS 2004): a value function on the points
// 0..L-1 of a circle (L = 2000 in the runs they report), each value drawn
// uniformly from [0, 100]. A heuristic is an ordered k-tuple of distinct step
// sizes from 1..l (k = 3, l = 12 or 20). Started at x, an agent checks
// x + phi_1; if that point has a higher value she moves there; either way she
// goes on with the next step size of her tuple, cyclically, from wherever she
// now is; she stops when k checks in a row find nothing higher. Her
// performance is the average value of her stopping points over all L starting
// points. A group works in relay: the first agent searches until she stops,
// the next starts from there, and after the last agent the first searches
// again; the group stops when no agent can improve. Diversity of two
// heuristics: the share of the k positions where they differ.
//
// Smooth landscapes are the book's own construction, not Grim et al.'s
// (their article, which defines their smoothing, was read at abstract level
// only): values are drawn uniformly from [0, 100] at every s-th point and
// linearly interpolated in between, around the circle; s = 1 is the random
// landscape. The chapter writes this step h, because s is the book's letter
// for Slush's threshold.
//
// Thompson's counterexample (Notices AMS 2014, appendix) is in the abstract
// form of the theorem: each agent is a map phi from X to X, phi(x) her
// stopping point from x; a group in relay applies the maps in turn. With a
// value function that is not one to one, a map may move to a point of the same
// value, and the paper's two definitions of a local optimum then come apart
// (see localOptima below).

import { rng } from "bookkit/figures/lib/random.ts";

export type Heuristic = readonly number[];

export function randomLandscape(L: number, seed: number): Float64Array {
  const r = rng(seed);
  const V = new Float64Array(L);
  for (let i = 0; i < L; i++) V[i] = 100 * r();
  return V;
}

export function smoothLandscape(L: number, s: number, seed: number): Float64Array {
  if (s <= 1) return randomLandscape(L, seed);
  const r = rng(seed);
  const anchors = Math.ceil(L / s);
  const A = Array.from({ length: anchors }, () => 100 * r());
  const V = new Float64Array(L);
  for (let i = 0; i < L; i++) {
    const j = Math.floor(i / s), t = (i - j * s) / s;
    const a = A[j], b = A[(j + 1) % anchors];
    // the last segment may be shorter than s: it ends at anchor 0, L points around
    const span = j === anchors - 1 ? L - j * s : s;
    const u = j === anchors - 1 ? (i - j * s) / span : t;
    V[i] = a + (b - a) * u;
  }
  return V;
}

// All ordered k-tuples of distinct step sizes from 1..l: l (l-1) ... (l-k+1).
export function heuristics(l: number, k: number): Heuristic[] {
  const out: number[][] = [];
  const rec = (cur: number[]) => {
    if (cur.length === k) { out.push(cur.slice()); return; }
    for (let v = 1; v <= l; v++) if (!cur.includes(v)) { cur.push(v); rec(cur); cur.pop(); }
  };
  rec([]);
  return out;
}

// The stopping point of heuristic h started at x.
export function stop(V: Float64Array, h: Heuristic, x: number): number {
  const L = V.length, k = h.length;
  let cur = x, i = 0, fails = 0;
  while (fails < k) {
    const nx = (cur + h[i]) % L;
    if (V[nx] > V[cur]) { cur = nx; fails = 0; } else fails++;
    i = (i + 1) % k;
  }
  return cur;
}

// The path of the search from x, for the worked example: the points checked
// and whether each was a move.
export function trace(V: Float64Array, h: Heuristic, x: number): { at: number; check: number; moved: boolean }[] {
  const L = V.length, k = h.length;
  const out: { at: number; check: number; moved: boolean }[] = [];
  let cur = x, i = 0, fails = 0;
  while (fails < k) {
    const nx = (cur + h[i]) % L;
    const moved = V[nx] > V[cur];
    out.push({ at: cur, check: nx, moved });
    if (moved) { cur = nx; fails = 0; } else fails++;
    i = (i + 1) % k;
  }
  return out;
}

export function performance(V: Float64Array, h: Heuristic): number {
  let s = 0;
  for (let x = 0; x < V.length; x++) s += V[stop(V, h, x)];
  return s / V.length;
}

export function groupStop(V: Float64Array, group: readonly Heuristic[], x: number): number {
  let cur = x, changed = true;
  while (changed) {
    changed = false;
    for (const h of group) {
      const nx = stop(V, h, cur);
      if (nx !== cur) { cur = nx; changed = true; }
    }
  }
  return cur;
}

export function groupPerformance(V: Float64Array, group: readonly Heuristic[]): number {
  let s = 0;
  for (let x = 0; x < V.length; x++) s += V[groupStop(V, group, x)];
  return s / V.length;
}

export function diversity(a: Heuristic, b: Heuristic): number {
  let same = 0;
  for (let i = 0; i < a.length; i++) if (a[i] === b[i]) same++;
  return (a.length - same) / a.length;
}

export function meanDiversity(group: readonly Heuristic[]): number {
  let s = 0, n = 0;
  for (let i = 0; i < group.length; i++) for (let j = i + 1; j < group.length; j++) { s += diversity(group[i], group[j]); n++; }
  return n ? s / n : 0;
}

export interface Setting { L: number; l: number; k: number; size: number; s: number }
export const HP_SETTING: Setting = { L: 2000, l: 12, k: 3, size: 10, s: 1 };

export interface Run {
  seed: number;
  bestAgent: number; worstAgent: number;
  bestMean: number; randomMean: number; // mean individual performance of the two groups
  bestGroup: number; randomGroup: number; // their joint performance
  bestDiversity: number; randomDiversity: number;
}

// One run: a landscape from `seed`, every heuristic ranked by its own
// performance, the `size` best against `size` drawn independently and
// uniformly (with replacement) from all heuristics.
export function run(set: Setting, seed: number, all = heuristics(set.l, set.k)): Run {
  const V = smoothLandscape(set.L, set.s, seed);
  const perf = all.map((h) => performance(V, h));
  const order = all.map((_, i) => i).sort((a, b) => perf[b] - perf[a] || a - b);
  const best = order.slice(0, set.size).map((i) => all[i]);
  const r = rng(seed * 104729 + 11);
  const pick = Array.from({ length: set.size }, () => Math.floor(r() * all.length));
  const rand = pick.map((i) => all[i]);
  const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  return {
    seed,
    bestAgent: perf[order[0]], worstAgent: perf[order[order.length - 1]],
    bestMean: avg(order.slice(0, set.size).map((i) => perf[i])), randomMean: avg(pick.map((i) => perf[i])),
    bestGroup: groupPerformance(V, best), randomGroup: groupPerformance(V, rand),
    bestDiversity: meanDiversity(best), randomDiversity: meanDiversity(rand),
  };
}

// Thompson's appendix: on the experiment's landscapes, Assumption 2 of the
// theorem (every point but the maximum is moved by some agent) fails. Every
// step size 1..l occurs in some heuristic, and a heuristic stays at x exactly
// when none of its steps finds a higher point, so x is a stopping point of
// every heuristic exactly when none of x + 1, ..., x + l is higher. Returns
// those points other than the maximum.
export function commonStops(V: Float64Array, l: number): number[] {
  const L = V.length;
  let star = 0;
  for (let x = 1; x < L; x++) if (V[x] > V[star]) star = x;
  const out: number[] = [];
  for (let x = 0; x < L; x++) {
    if (x === star) continue;
    let stuck = true;
    for (let d = 1; d <= l && stuck; d++) if (V[(x + d) % L] > V[x]) stuck = false;
    if (stuck) out.push(x);
  }
  return out;
}

// ---------------------------------------------------- the abstract theorem

// The paper defines a problem solver's local optima twice. In its theorem
// section they are the image phi(X); since phi(phi(x)) = phi(x), these are the
// points phi leaves where they are. In its model section a point is a local
// optimum when none of the points the agent considers has a higher value, so a
// point from which the agent moves to an equal value also counts. The two
// differ only when values tie.
export const localOptima = (phi: readonly number[]): number[] => phi.flatMap((y, x) => (y === x ? [x] : []));

// The local optima (theorem-section sense) that every map shares.
export function commonLocalOptima(maps: readonly number[][]): number[] {
  return localOptima(maps[0]).filter((x) => maps.every((phi) => phi[x] === x));
}

// Every point that some sequence of the maps, in any order, leads to from x.
export function reachable(maps: readonly number[][], x: number): number[] {
  const seen = new Set<number>([x]), todo = [x];
  while (todo.length) {
    const y = todo.pop()!;
    for (const phi of maps) if (!seen.has(phi[y])) { seen.add(phi[y]); todo.push(phi[y]); }
  }
  return [...seen].sort((a, b) => a - b);
}

// A relay of maps phi_j : X -> X (arrays of indices) in the given order, that
// stops after a full round in which no agent found a higher value: the
// paper's experiment text ("the search stops only when no agent can locate an
// improvement") read with the model-section local optima. It ends wherever the
// last agent left the search.
export function relayNoImprovement(maps: readonly number[][], V: readonly number[], x: number): number {
  let cur = x, improved = true;
  while (improved) {
    improved = false;
    for (const phi of maps) {
      const nx = phi[cur];
      if (V[nx] > V[cur]) improved = true;
      cur = nx;
    }
  }
  return cur;
}

// A relay of maps in the given order under the theorem section's rule: the
// search stops only at a point that every map leaves where it is (a common
// local optimum). Returns that point, or null when the search from x cycles
// without ever reaching one (the group cannot meet the requirement there).
export function relayCommonOptimum(maps: readonly number[][], x: number): number | null {
  const seen = new Set<string>();
  let cur = x, i = 0;
  while (!maps.every((phi) => phi[cur] === cur)) {
    const key = `${cur},${i}`;
    if (seen.has(key)) return null;
    seen.add(key);
    cur = maps[i][cur];
    i = (i + 1) % maps.length;
  }
  return cur;
}

export const expected = (V: readonly number[], f: (x: number) => number): number =>
  V.reduce((s, _, x) => s + V[f(x)], 0) / V.length;

// Thompson's appendix: X = {a, b, c, d}, V = (1, 2, 2, 3), uniform start.
export const THOMPSON = {
  V: [1, 2, 2, 3],
  phi: [
    [3, 1, 2, 3], // phi1 = (d, b, c, d)
    [2, 2, 2, 3], // phi2 = (c, c, c, d)
    [1, 1, 1, 3], // phi3 = (b, b, b, d)
  ],
};

// Thompson's die (Notices AMS 2014, p. 1026): the probability that `throws`
// throws of a fair die with `faces` faces show every face at least once, by
// inclusion and exclusion over the faces that are missing.
export function allFaces(faces: number, throws: number): number {
  let p = 0, binom = 1;
  for (let j = 0; j <= faces; j++) {
    p += (j % 2 ? -1 : 1) * binom * (1 - j / faces) ** throws;
    binom = (binom * (faces - j)) / (j + 1);
  }
  return p;
}
