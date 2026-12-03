// Majority rule in a two-dimensional policy space, for the McKelvey section of the
// chapter on manipulation and agenda control (zh/preference/10-manipulation.md).
// Each voter has an ideal point and Euclidean preferences: of two points, the voter
// prefers the closer one, and is indifferent at equal distance. The number of voters
// is odd. The geometry follows Feld, Grofman and Miller (1989): median lines, the
// yolk, win sets along a line, and the agenda that leads from any status quo to any
// target when no point is unbeaten. Nothing here draws.

export type Pt = readonly [number, number];

const dot = (a: Pt, b: Pt) => a[0] * b[0] + a[1] * b[1];
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
export const dist2 = (a: Pt, b: Pt) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
export const dist = (a: Pt, b: Pt) => Math.sqrt(dist2(a, b));

// How many voters strictly prefer a to b.
export const votesFor = (voters: readonly Pt[], a: Pt, b: Pt) => voters.filter((v) => dist2(v, a) < dist2(v, b)).length;
// a beats b: a strict majority of all voters prefers a.
export const beats = (voters: readonly Pt[], a: Pt, b: Pt) => votesFor(voters, a, b) * 2 > voters.length;

// ---- Median lines ------------------------------------------------------------------------

// A line with unit normal u is the set {y : y·u = t}. It is a median line when at most
// half of the ideal points lie strictly on either side. With an odd number of voters
// there is exactly one median line for each normal: t is the median of the projections.
export function medianOffset(voters: readonly Pt[], u: Pt): number {
  if (voters.length % 2 === 0) throw new Error("an odd number of voters");
  const s = voters.map((v) => dot(v, u)).sort((a, b) => a - b);
  return s[(s.length - 1) / 2];
}

export function isMedianLine(voters: readonly Pt[], u: Pt, t: number, eps = 1e-9): boolean {
  const above = voters.filter((v) => dot(v, u) > t + eps).length;
  const below = voters.filter((v) => dot(v, u) < t - eps).length;
  return above * 2 <= voters.length && below * 2 <= voters.length;
}

// Unit normals: k evenly spaced over half a turn (a normal and its opposite give the same
// line), plus the normals of the lines through each pair of ideal points, where the
// median voter changes.
export function normals(voters: readonly Pt[], k = 360): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < k; i++) { const a = (Math.PI * i) / k; out.push([Math.cos(a), Math.sin(a)]); }
  for (let i = 0; i < voters.length; i++) for (let j = i + 1; j < voters.length; j++) {
    const d = sub(voters[j], voters[i]);
    const len = Math.hypot(d[0], d[1]);
    if (len > 0) out.push([-d[1] / len, d[0] / len]);
  }
  return out;
}

// ---- The yolk ---------------------------------------------------------------------------------

// The yolk is the smallest circle that meets every median line (Feld, Grofman and Miller,
// section 2). Its centre c minimizes the largest distance from c to a median line,
// max_u |t_u - c·u|, a convex function of c; found by nested ternary search over the
// box around the ideal points. Radius 0 means every median line passes through one
// point, which is then unbeaten (their Theorem 1): a core.
export interface Yolk { c: Pt; r: number }
export function yolk(voters: readonly Pt[], k = 360): Yolk {
  const us = normals(voters, k);
  const ts = us.map((u) => medianOffset(voters, u));
  const far = (c: Pt) => us.reduce((m, u, i) => Math.max(m, Math.abs(ts[i] - dot(c, u))), 0);
  const xs = voters.map((v) => v[0]), ys = voters.map((v) => v[1]);
  const tern = (lo: number, hi: number, f: (x: number) => number) => {
    for (let it = 0; it < 60; it++) {
      const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3;
      if (f(a) <= f(b)) hi = b; else lo = a;
    }
    return (lo + hi) / 2;
  };
  const bestY = (x: number) => tern(Math.min(...ys), Math.max(...ys), (y) => far([x, y]));
  const cx = tern(Math.min(...xs), Math.max(...xs), (x) => far([x, bestY(x)]));
  const c: Pt = [cx, bestY(cx)];
  return { c, r: far(c) };
}

export const CORE_EPS = 1e-6;

// ---- The win set along a line --------------------------------------------------------------

// Moving from x along the normal u of the median line {y·u = t}: with a = t - x·u, the
// point y = x + 2λa·u (0 < λ < 1) lies between x and its reflection across the line.
// Every voter on the line or beyond it (at least (n+1)/2 of them) is strictly closer to
// y than to x, so y beats x.
export const stepAlong = (x: Pt, u: Pt, t: number, lambda: number): Pt => {
  const a = t - dot(x, u);
  return [x[0] + 2 * lambda * a * u[0], x[1] + 2 * lambda * a * u[1]];
};

// ---- An agenda from a status quo to a target --------------------------------------------------

export interface Step { from: Pt; to: Pt; u: Pt; t: number; lambda: number; votes: number }
export interface Agenda {
  points: Pt[]; // the status quo, then each proposal in the order voted
  steps: Array<Step | { from: Pt; to: Pt; votes: number; final: true }>;
  reached: boolean;
  yolk: Yolk;
  // Why the target was not reached: a core (every winning proposal is closer to it), or
  // the step limit.
  reason?: "core" | "limit";
}

// The book's construction after Feld, Grofman and Miller (their Theorem 3 and Agenda
// Proposition 4). Repeat:
//   1. if a majority strictly prefers the target to the current point x, propose the
//      target and stop;
//   2. otherwise, over the median lines, pick the one along whose normal a step past
//      x's projection takes x farthest from the yolk's centre while staying between x
//      and its reflection (so it beats x), and propose that point.
// With a yolk of positive radius the construction ends (the chapter's argument): some
// median line tangent to the yolk has x on the centre's side, at distance r + s (s >= 0),
// and the step along its normal raises the squared distance from the centre by at least
// (2s + 1.6r)·1.6r >= 2.56r²; once x is more than 2r farther out than the target, the
// target beats x (Feld, Grofman and Miller, Corollary 5.1). With radius 0 there is a core,
// and every proposal that beats x is closer to it, so no outward step exists. The yolk can
// be passed in when many agendas share one configuration.
export function agenda(voters: readonly Pt[], start: Pt, target: Pt, maxSteps = 60, Y: Yolk = yolk(voters)): Agenda {
  const points: Pt[] = [start];
  const steps: Agenda["steps"] = [];
  let x = start;
  const us = normals(voters);
  const ts = us.map((u) => medianOffset(voters, u));
  for (let k = 0; k <= maxSteps; k++) {
    if (beats(voters, target, x)) {
      steps.push({ from: x, to: target, votes: votesFor(voters, target, x), final: true });
      points.push(target);
      return { points, steps, reached: true, yolk: Y };
    }
    if (Y.r < CORE_EPS) return { points, steps, reached: false, yolk: Y, reason: "core" };
    if (k === maxSteps) break;
    let best: { y: Pt; u: Pt; t: number; lambda: number; gain: number } | null = null;
    us.forEach((u, i) => {
      const t = ts[i], a = t - dot(x, u);
      if (Math.abs(a) < 1e-9) return;
      // Distance from the centre grows by 4λa((x - c)·u + λa) = 4a²λ(λ - λ0).
      const lambda0 = -dot(sub(x, Y.c), u) / a;
      if (lambda0 >= 1) return;
      const lo = Math.max(lambda0, 0);
      const lambda = lo + 0.8 * (1 - lo);
      const y = stepAlong(x, u, t, lambda);
      const gain = dist2(y, Y.c) - dist2(x, Y.c);
      if (gain > 0 && (!best || gain > best.gain)) best = { y, u, t, lambda, gain };
    });
    if (!best) break;
    const b: { y: Pt; u: Pt; t: number; lambda: number } = best;
    steps.push({ from: x, to: b.y, u: b.u, t: b.t, lambda: b.lambda, votes: votesFor(voters, b.y, x) });
    points.push(b.y);
    x = b.y;
  }
  return { points, steps, reached: false, yolk: Y, reason: "limit" };
}

// ---- Configurations for the figure and the text --------------------------------------------

export interface Config { voters: Pt[]; start: Pt; target: Pt }
export const CONFIGS: Record<string, Config> = {
  // Three voters at the corners of a triangle; the status quo near the middle; the
  // target outside the triangle (outside the Pareto set). Constructed for the book.
  three: { voters: [[-3, -2], [3, -2], [0, 3]], start: [0, -0.5], target: [6, 5] },
  // Five voters spread around the plane.
  five: { voters: [[-4, -1], [-1, -4], [3, -3], [4, 2], [-1, 4]], start: [0, 0], target: [-6, 5] },
  // Three voters on a line: the middle one's ideal point is a core.
  line: { voters: [[-4, -2], [0, 0], [4, 2]], start: [1, -2], target: [6, 5] },
  // Five voters, one at the centre of two symmetric pairs: the centre is a core.
  symmetric: { voters: [[0, 0], [-4, -1], [4, 1], [-1, 4], [1, -4]], start: [1, -2], target: [6, 5] },
};
