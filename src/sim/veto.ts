// Veto players in a two-dimensional policy space, for the chapter on veto, exit and
// forks (zh/organization/23-exit.md). Nothing here draws.
//
// Each player i has an ideal point a_i and Euclidean preferences, as in chapter 10's
// spatial model (src/sim/spatial.ts, whose distance and vote count this module reuses):
// of two points a player strictly prefers the closer one. A proposal y beats the status
// quo x under a quota k when at least k of the n players strictly prefer y. The winset
// W_k(x) is the set of such y. Under unanimity (k = n) it is the intersection of the n
// open discs centred on the ideal points whose boundaries pass through x; under majority
// (k = floor(n/2) + 1) it is the union, over coalitions of k players, of the
// intersections of their discs. (In the code the status quo is the argument q.)
//
// The chapter proves three properties of the unanimity winset from one fact: for fixed
// y and x the function g(z) = |y - z|^2 - |x - z|^2 is affine in z, so if it is negative
// at every ideal point it is negative on their convex hull. Hence
//   (1) W_n(x) depends on the ideal points only through their convex hull, and a player
//       whose ideal point lies in the hull of the others changes nothing (absorption);
//   (2) if the hull of one set of players contains the hull of another, its winset is
//       contained in the other's;
//   (3) W_n(x) is empty exactly when x lies in the hull; otherwise the point of the
//       hull nearest to x is in W_n(x).
// The tests (test/vx-veto.test.ts) check these over random configurations, the polygon
// areas against the two-disc lens formula and a grid count, quota monotonicity, and the
// chapter's example.

import { dist2, votesFor, type Pt } from "./spatial.ts";
import { hull as hullOf, intersect, type Poly } from "./bargaining.ts";

export type { Pt, Poly };

// How many players strictly prefer y to the status quo q.
export const supporters = (players: readonly Pt[], q: Pt, y: Pt) => votesFor(players, y, q);
export const majorityQuota = (n: number) => Math.floor(n / 2) + 1;
export const inQuota = (players: readonly Pt[], q: Pt, y: Pt, k: number) => supporters(players, q, y) >= k;
export const inUnanimity = (players: readonly Pt[], q: Pt, y: Pt) => inQuota(players, q, y, players.length);
export const inMajority = (players: readonly Pt[], q: Pt, y: Pt) => inQuota(players, q, y, majorityQuota(players.length));

// ---- Polygons for the winsets -------------------------------------------------------------

// The regular m-gon inscribed in the circle of centre c and radius r, counter-clockwise.
export function disc(c: Pt, r: number, m = 360): Poly {
  return Array.from({ length: m }, (_, i): [number, number] => {
    const a = (2 * Math.PI * i) / m;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  });
}

// The points every member of a coalition prefers to q: the intersection of their discs.
export function coalitionSet(members: readonly Pt[], q: Pt, m = 360): Poly {
  let out: Poly | null = null;
  for (const x of members) {
    const d = disc(x, Math.sqrt(dist2(x, q)), m);
    out = out === null ? d : intersect(out, d);
    if (out.length < 3) return [];
  }
  return out ?? [];
}

export const unanimitySet = (players: readonly Pt[], q: Pt, m = 360) => coalitionSet(players, q, m);

export function area(P: Poly): number {
  let s = 0;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length];
    s += a[0] * b[1] - a[1] * b[0];
  }
  return Math.abs(s) / 2;
}

// All coalitions of exactly k players, as bit masks over the players' indices.
export function coalitions(n: number, k: number): number[] {
  const out: number[] = [];
  for (let mask = 1; mask < 1 << n; mask++) if (popcount(mask) === k) out.push(mask);
  return out;
}
const popcount = (x: number) => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
const pick = (players: readonly Pt[], mask: number) => players.filter((_, i) => mask & (1 << i));

// The sets of the minimal coalitions under quota k; their union is W_k(q).
export const quotaSets = (players: readonly Pt[], q: Pt, k: number, m = 360): Poly[] =>
  coalitions(players.length, k).map((mask) => coalitionSet(pick(players, mask), q, m)).filter((P) => P.length >= 3);

const binom = (a: number, b: number) => { let r = 1; for (let i = 1; i <= b; i++) r = (r * (a - b + i)) / i; return r; };

// The area of W_k(q), exactly up to the polygons' approximation of the discs. With N(y)
// the number of supporters of y, 1[N >= k] = sum over coalitions U with |U| = j >= k of
// (-1)^(j-k) C(j-1, k-1) times the indicator that every member of U supports y; and the
// points every member of U supports form the convex set coalitionSet(U).
export function quotaArea(players: readonly Pt[], q: Pt, k: number, m = 360): number {
  let s = 0;
  for (let j = k; j <= players.length; j++) {
    const c = (j - k) % 2 === 0 ? binom(j - 1, k - 1) : -binom(j - 1, k - 1);
    for (const mask of coalitions(players.length, j)) s += c * area(coalitionSet(pick(players, mask), q, m));
  }
  return s;
}

// The same area by counting the centres of a grid of square cells inside a box.
export function gridArea(players: readonly Pt[], q: Pt, k: number, box: [Pt, Pt], step: number): number {
  let count = 0;
  for (let x = box[0][0] + step / 2; x < box[1][0]; x += step)
    for (let y = box[0][1] + step / 2; y < box[1][1]; y += step)
      if (inQuota(players, q, [x, y], k)) count++;
  return count * step * step;
}

// The area of the lens where two discs overlap (for checking the polygons).
export function lensArea(r1: number, r2: number, d: number): number {
  if (d >= r1 + r2) return 0;
  if (d <= Math.abs(r1 - r2)) return Math.PI * Math.min(r1, r2) ** 2;
  const a1 = Math.acos((d * d + r1 * r1 - r2 * r2) / (2 * d * r1));
  const a2 = Math.acos((d * d + r2 * r2 - r1 * r1) / (2 * d * r2));
  return r1 * r1 * (a1 - Math.sin(2 * a1) / 2) + r2 * r2 * (a2 - Math.sin(2 * a2) / 2);
}

// ---- The convex hull of the ideal points (chapter 10's Pareto set) ---------------------------

export const paretoSet = (players: readonly Pt[]): Poly => hullOf(players.map((p): [number, number] => [p[0], p[1]]));

// The point of segment ab nearest to p.
function nearestOnSegment(p: Pt, a: Pt, b: Pt): Pt {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
  const t = L === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L));
  return [a[0] + t * dx, a[1] + t * dy];
}

export function inHull(players: readonly Pt[], p: Pt, tol = 1e-9): boolean {
  return dist2(nearestInHull(players, p), p) <= tol * tol;
}

// The point of the hull nearest to p (p itself when it lies inside).
export function nearestInHull(players: readonly Pt[], p: Pt): Pt {
  const H = paretoSet(players);
  if (H.length === 1) return H[0];
  if (H.length >= 3) {
    let inside = true;
    for (let i = 0; i < H.length; i++) {
      const a = H[i], b = H[(i + 1) % H.length];
      if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) < 0) { inside = false; break; }
    }
    if (inside) return p;
  }
  let best: Pt = H[0], d = Infinity;
  for (let i = 0; i < H.length; i++) {
    const c = nearestOnSegment(p, H[i], H[(i + 1) % H.length]);
    const e = dist2(c, p);
    if (e < d) { d = e; best = c; }
  }
  return best;
}

// ---- The chapter's example (constructed for teaching) ----------------------------------------
//
// Five players on a 10 x 10 policy plane, numbered 1 to 5 as the chapter's a_i are
// (letters would clash with the cost curves' A, B, C, D). Players 1, 2 and 3 form a
// triangle; 4 lies inside it, so adding 4 changes nothing (absorption); 5 lies outside
// it, on the side facing the default status quo, so adding 5 shrinks the unanimity
// winset. PROPOSAL is the rewrite of the chapter's Moot case: exactly players 2, 3 and 4
// prefer it to the status quo, so it passes 3 of 5 and fails 4 of 5 and unanimity.

export const PLAYERS: Pt[] = [[2, 6], [8, 6], [5, 1.5], [5, 4.5], [7.5, 8.5]];
export const NAMES = ["1", "2", "3", "4", "5"];
export const STATUS_QUO: Pt = [3.5, 9];
export const PROPOSAL: Pt = [6, 4];
