// Bargaining between two parties, for the chapter on bargaining
// (zh/preference/11-bargaining.md). Nothing here draws.
//
// A bargaining problem (S, d) follows Nash's model as Roth (1979, Part I sec. B) states
// it: S is a compact convex set of utility pairs the two parties can reach by
// agreement, d in S is what each gets if they do not agree, and some point of S is
// better than d for both. Here S is a convex polygon, its vertices listed
// counter-clockwise. Every solution below works on S+ = { x in S : x >= d }.
//
// The solutions: Nash's (the product of the gains is largest), the solution named after
// Kalai and Smorodinsky (the furthest point of S on the line from d to the ideal point),
// the disagreement solution (always d), the lexicographic dictatorship of one party,
// Roth's symmetric proportional solution (the furthest point of S on the line of equal
// gains), and Roth's equal-gains solution E (the smaller gain as large as possible, then
// the larger). E keeps symmetry, independence of irrelevant alternatives and Pareto
// optimality but not independence of each party's units of utility (Roth 1979, Part II
// sec. C, Theorem 13).
//
// Rubinstein's alternating-offers game (Rubinstein 1982) is solved in closed form, and
// the finite-horizon version by backward induction, to check the closed form against.
// The vote-trading example is the chapter's own construction.

export type Pt = [number, number];
export type Poly = Pt[];

const EPS = 1e-9;

// ---- Polygons ----------------------------------------------------------------------

// Keep the part of a convex polygon where a[0] x + a[1] y <= c (Sutherland-Hodgman).
export function clip(poly: Poly, a: Pt, c: number): Poly {
  const out: Poly = [];
  const f = (p: Pt) => a[0] * p[0] + a[1] * p[1] - c;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const fp = f(p), fq = f(q);
    if (fp <= EPS) out.push(p);
    if ((fp < -EPS && fq > EPS) || (fp > EPS && fq < -EPS)) {
      const t = fp / (fp - fq);
      out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
    }
  }
  return dedupe(out);
}

function dedupe(poly: Poly): Poly {
  const out: Poly = [];
  for (const p of poly) {
    const last = out[out.length - 1];
    if (!last || Math.abs(last[0] - p[0]) > 1e-12 || Math.abs(last[1] - p[1]) > 1e-12) out.push(p);
  }
  if (out.length > 1) {
    const a = out[0], b = out[out.length - 1];
    if (Math.abs(a[0] - b[0]) <= 1e-12 && Math.abs(a[1] - b[1]) <= 1e-12) out.pop();
  }
  return out;
}

// The intersection of two convex polygons: P clipped by every edge of Q.
export function intersect(P: Poly, Q: Poly): Poly {
  let out = P;
  for (let i = 0; i < Q.length && out.length; i++) {
    const a = Q[i], b = Q[(i + 1) % Q.length];
    const n: Pt = [b[1] - a[1], -(b[0] - a[0])];
    out = clip(out, n, n[0] * a[0] + n[1] * a[1]);
  }
  return out;
}

// S+ = { x in S : x1 >= d1, x2 >= d2 }.
export const upper = (S: Poly, d: Pt): Poly => clip(clip(S, [-1, 0], -d[0]), [0, -1], -d[1]);

export function contains(S: Poly, p: Pt, tol = 1e-7): boolean {
  for (let i = 0; i < S.length; i++) {
    const a = S[i], b = S[(i + 1) % S.length];
    const cross = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    if (cross < -tol) return false;
  }
  return true;
}

// The largest t >= 0 with from + t * dir in S (S convex, from in S).
export function reach(S: Poly, from: Pt, dir: Pt): number {
  let t = Infinity;
  for (let i = 0; i < S.length; i++) {
    const a = S[i], b = S[(i + 1) % S.length];
    // Inside means cross(b - a, x - a) >= 0, i.e. n . x <= n . a with n = (ey, -ex).
    const n: Pt = [b[1] - a[1], -(b[0] - a[0])];
    const nd = n[0] * dir[0] + n[1] * dir[1];
    const slack = n[0] * a[0] + n[1] * a[1] - (n[0] * from[0] + n[1] * from[1]);
    if (nd > EPS) t = Math.min(t, slack / nd);
  }
  return Math.max(0, t);
}

// The largest t such that some point of S gives both parties at least t more than x.
// min(y1 - x1, y2 - x2) is concave and piecewise linear in y, so its maximum over S is at
// a vertex of S or where an edge of S crosses the diagonal through x.
export function maxMinGain(S: Poly, x: Pt): number {
  const g = (y: Pt) => Math.min(y[0] - x[0], y[1] - x[1]);
  let t = -Infinity;
  for (let i = 0; i < S.length; i++) {
    const p = S[i], q = S[(i + 1) % S.length];
    t = Math.max(t, g(p));
    const fp = (p[0] - x[0]) - (p[1] - x[1]), fq = (q[0] - x[0]) - (q[1] - x[1]);
    if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) {
      const s = fp / (fp - fq);
      t = Math.max(t, g([p[0] + s * (q[0] - p[0]), p[1] + s * (q[1] - p[1])]));
    }
  }
  return t;
}

// Weak Pareto optimality: no point of S is better for both.
export function weaklyPareto(S: Poly, p: Pt, tol = 1e-7): boolean {
  return maxMinGain(S, p) <= tol;
}

// The image of a polygon and a point under x_i -> a_i x_i + b_i with a_i > 0.
export type Affine = { a: Pt; b: Pt };
export const mapPt = (m: Affine, p: Pt): Pt => [m.a[0] * p[0] + m.b[0], m.a[1] * p[1] + m.b[1]];
export const mapPoly = (m: Affine, S: Poly): Poly => S.map((p) => mapPt(m, p));
// Exchange the two parties. The order of the vertices is reversed to stay counter-clockwise.
export const swapPt = (p: Pt): Pt => [p[1], p[0]];
export const swapPoly = (S: Poly): Poly => S.map(swapPt).reverse();

// ---- Solutions ---------------------------------------------------------------------

export type Solution = (S: Poly, d: Pt) => Pt;

export const nashProduct = (x: Pt, d: Pt) => (x[0] - d[0]) * (x[1] - d[1]);

// Nash's solution: the point of S+ where (x1 - d1)(x2 - d2) is largest. The product is
// a quadratic along each edge of S+, so the maximum over an edge is at an end or at the
// stationary point; the best of these over all edges is the maximum over S+.
export const nash: Solution = (S, d) => weightedNash(S, d, 1, 1);

// The weighted (asymmetric) form, (x1 - d1)^w1 (x2 - d2)^w2, which Roth (Theorem 3)
// obtains by dropping symmetry. Along an edge the logarithm is concave, so a ternary
// search finds its maximum; for w1 = w2 the closed form above is used.
export function weightedNash(S: Poly, d: Pt, w1: number, w2: number): Pt {
  const P = upper(S, d);
  if (P.length === 0) return d;
  const val = (x: Pt) => {
    const g1 = x[0] - d[0], g2 = x[1] - d[1];
    return g1 <= 0 || g2 <= 0 ? -Infinity : w1 * Math.log(g1) + w2 * Math.log(g2);
  };
  let best: Pt = d, bestV = -Infinity;
  const consider = (x: Pt) => { const v = val(x); if (v > bestV + 1e-12) { best = x; bestV = v; } };
  for (let i = 0; i < P.length; i++) {
    const p = P[i], q = P[(i + 1) % P.length];
    consider(p);
    const at = (t: number): Pt => [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])];
    if (w1 === w2) {
      // (a1 + t b1)(a2 + t b2) has its stationary point at t = -(a1 b2 + a2 b1) / (2 b1 b2).
      const a1 = p[0] - d[0], a2 = p[1] - d[1], b1 = q[0] - p[0], b2 = q[1] - p[1];
      if (Math.abs(b1 * b2) > EPS) {
        const t = -(a1 * b2 + a2 * b1) / (2 * b1 * b2);
        if (t > 0 && t < 1) consider(at(t));
      }
    } else {
      let lo = 0, hi = 1;
      for (let k = 0; k < 200; k++) {
        const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3;
        if (val(at(m1)) < val(at(m2))) lo = m1; else hi = m2;
      }
      consider(at((lo + hi) / 2));
    }
  }
  return best;
}

// The ideal point: the most each party can get in S+.
export function ideal(S: Poly, d: Pt): Pt {
  const P = upper(S, d);
  return [Math.max(...P.map((p) => p[0])), Math.max(...P.map((p) => p[1]))];
}

// Kalai and Smorodinsky's solution (Roth 1979, Part II sec. D): the furthest point of S
// on the segment from d towards the ideal point.
export const kalaiSmorodinsky: Solution = (S, d) => {
  const m = ideal(S, d);
  const dir: Pt = [m[0] - d[0], m[1] - d[1]];
  const t = Math.min(1, reach(S, d, dir));
  return [d[0] + t * dir[0], d[1] + t * dir[1]];
};

// The disagreement solution: nobody gains (Roth, Theorem 2).
export const disagreement: Solution = (_S, d) => d;

// Party i's lexicographic dictatorship (Roth, Part I sec. B): the most party i can get
// in S+, and among those points the most for the other.
export const dictator = (i: 0 | 1): Solution => (S, d) => {
  const P = upper(S, d);
  const j = 1 - i;
  const top = Math.max(...P.map((p) => p[i]));
  const best: Pt = [0, 0];
  best[i] = top;
  best[j] = -Infinity;
  for (let k = 0; k < P.length; k++) {
    const p = P[k], q = P[(k + 1) % P.length];
    for (const x of [p, q]) if (x[i] >= top - 1e-9 && x[j] > best[j]) best[j] = x[j];
  }
  return best;
};

// Roth's symmetric proportional solution (1979, Part II sec. C): the furthest point of S
// on the diagonal line from d, where both gain the same. It compares the parties' gains
// in their own units, and Roth's example shows that it can stop short of the Pareto
// frontier.
export const symmetricProportional: Solution = (S, d) => {
  const t = reach(S, d, [1, 1]);
  return [d[0] + t, d[1] + t];
};

// Roth's equal-gains solution E (1979, Part II sec. C, Theorem 13 and footnote 15, which
// calls it a lexicographic maximin): the smaller gain as large as possible; then, keeping
// it, the larger gain as large as possible. It gives both equal gains whenever a strongly
// Pareto optimal point does; otherwise it takes the strongly Pareto optimal point closest
// to equal gains.
// min(g1, g2) is concave and piecewise linear, so its maximum over S+ is at a vertex of
// S+ or where an edge crosses the diagonal g1 = g2.
export const equalGainsE: Solution = (S, d) => {
  const P = upper(S, d);
  if (P.length === 0) return d;
  const t = Math.max(0, maxMinGain(P, d));
  // Points of S+ where both gains are at least t. Each has one gain equal to t, and by
  // convexity they all lie on one side: along g2 = t or along g1 = t.
  const floor: Pt = [d[0] + t, d[1] + t];
  const Q = clip(clip(P, [-1, 0], -floor[0] + 1e-9), [0, -1], -floor[1] + 1e-9);
  if (Q.length === 0) return floor;
  const right = Math.max(...Q.map((p) => p[0])), up = Math.max(...Q.map((p) => p[1]));
  if (right - floor[0] >= up - floor[1]) return [right, Math.max(...Q.filter((p) => p[0] >= right - 1e-9).map((p) => p[1]))];
  return [Math.max(...Q.filter((p) => p[1] >= up - 1e-9).map((p) => p[0])), up];
};

// The convex hull of a set of points, counter-clockwise (Andrew's monotone chain).
export function hull(points: Pt[]): Poly {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (pts.length < 3) return pts;
  const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Pt[] = [], upperH: Pt[] = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upperH.length >= 2 && cross(upperH[upperH.length - 2], upperH[upperH.length - 1], p) <= 0) upperH.pop();
    upperH.push(p);
  }
  return lower.slice(0, -1).concat(upperH.slice(0, -1));
}

// ---- The chapter's worked example (constructed for teaching) ----------------------
//
// Two lines of work share 12 review days in the next cycle. r days go to the
// replication line, 12 - r to the transactions line. The replication maintainer's
// utility is 2r up to r = 4 (the core patch series needs four days) and r + 4 after;
// the transactions maintainer's utility is 12 - r. Days can also be left unused, so S is
// everything on or below the frontier (0,12)-(8,8)-(16,0) with both utilities >= 0.

export const MOOT_DAYS = 12;
export const mootU1 = (r: number) => (r <= 4 ? 2 * r : r + 4);
export const mootU2 = (r: number) => MOOT_DAYS - r;
export const mootDaysFromU1 = (u1: number) => (u1 <= 8 ? u1 / 2 : u1 - 4);

export const MOOT: Poly = [[0, 0], [16, 0], [8, 8], [0, 12]];
// The replication line capped at 7 days (u1 <= 11).
export const MOOT_CAPPED: Poly = clip(MOOT, [1, 0], 11);
// The default queue gives each line 3 days: u = (6, 3).
export const MOOT_D: Pt = [mootU1(3), mootU2(9)];

// ---- Outside options ---------------------------------------------------------------
//
// Binmore, Rubinstein and Wolinsky (1986, sec. 4, after Proposition 6) and Binmore,
// Osborne and Rubinstein (1992, sec. 3.1, in the limit of short periods): the
// disagreement point stays the impasse point d; the outside option e, the pair both get
// when either leaves, only constrains the solution to x >= e.
export function nashWithOutside(S: Poly, d: Pt, e: Pt): Pt {
  const P = clip(clip(upper(S, d), [-1, 0], -e[0]), [0, -1], -e[1]);
  if (P.length === 0) return d;
  // The product of the gains over d on the constrained set.
  return nash(P, d);
}

// ---- Rubinstein's alternating offers -----------------------------------------------
//
// A pie of size 1; player 1 proposes at t = 0, 2, 4, ..., player 2 at t = 1, 3, ...;
// a share x agreed at time t is worth x d1^t to player 1 and (1 - x) d2^t to player 2.
// The unique subgame-perfect equilibrium (Rubinstein 1982, Conclusion 2) has player 1
// propose x* = (1 - d2) / (1 - d1 d2), player 2 accept at once; when player 2 proposes
// he offers player 1 y* = d1 x*.

export function rubinstein(d1: number, d2: number): { x: number; y: number } {
  if (!(d1 >= 0 && d1 <= 1 && d2 >= 0 && d2 <= 1) || (d1 === 1 && d2 === 1) || (d1 === 0 && d2 === 0)) {
    throw new Error("needs one discount factor below 1 and one above 0");
  }
  const x = (1 - d2) / (1 - d1 * d2);
  return { x, y: d1 * x };
}

// The game cut off after T offers (if the last offer is refused, both get 0), solved
// backwards: the proposer in the last round takes everything.
export function finiteHorizon(d1: number, d2: number, T: number): number {
  // v = the proposer's share in the current round, counted from the end.
  let share = 1; // last round
  for (let k = T - 1; k >= 1; k--) {
    // Proposer in round k gives the responder what the responder would get as the
    // proposer in round k + 1, discounted once. Rounds alternate: round 1 is player 1's.
    const responderIs1 = k % 2 === 0;
    const dResp = responderIs1 ? d1 : d2;
    share = 1 - dResp * share;
  }
  return share; // player 1's share in round 1
}

// Shaked and Sutton's argument (as Binmore, Osborne and Rubinstein 1992, sec. 2.1,
// give it): the best and worst equilibrium shares of player 1 as proposer, hi and lo,
// satisfy lo >= 1 - d2 (1 - d1 lo) and hi <= 1 - d2 (1 - d1 hi). Iterating the bounds
// from [0, 1] squeezes them to x*.
export function squeeze(d1: number, d2: number, steps: number): { lo: number; hi: number } {
  const g = (z: number) => 1 - d2 * (1 - d1 * z);
  let lo = 0, hi = 1;
  for (let k = 0; k < steps; k++) { lo = g(lo); hi = g(hi); }
  return { lo, hi };
}

// Short periods: d_i = exp(-rho_i tau). As tau -> 0 player 1's share tends to
// rho2 / (rho1 + rho2) (Binmore, Osborne and Rubinstein 1992, sec. 2.3).
export const periodShare = (rho1: number, rho2: number, tau: number) =>
  rubinstein(Math.exp(-rho1 * tau), Math.exp(-rho2 * tau)).x;
export const limitShare = (rho1: number, rho2: number) => rho2 / (rho1 + rho2);

// ---- Vote trading (constructed for teaching) ----------------------------------------
//
// Three voters, six bills, a bill passes with two votes of three. For each pair (i, j)
// there are two bills: one worth +4 to i, -1 to j and -4 to the third; the other worth
// +4 to j, -1 to i and -4 to the third. Voting sincerely, each bill has one supporter
// and fails. A trade between i and j: each votes for the other's bill, both pass.

export type Bill = { pair: [number, number]; gains: [number, number, number] };

export function bills(): Bill[] {
  const out: Bill[] = [];
  const pairs: Array<[number, number]> = [[0, 1], [1, 2], [0, 2]];
  for (const [i, j] of pairs) {
    const k = 3 - i - j;
    for (const [win, lose] of [[i, j], [j, i]] as const) {
      const g: [number, number, number] = [0, 0, 0];
      g[win] = 4; g[lose] = -1; g[k] = -4;
      out.push({ pair: [i, j], gains: g });
    }
  }
  return out;
}

// The bills that pass when the given pairs have traded: a bill passes when two of the
// three vote for it. A voter votes for a bill that helps him, or for the partner's bill
// in a pair he has traded in.
export function outcome(traded: Array<[number, number]>): { passed: boolean[]; payoff: [number, number, number] } {
  const B = bills();
  const has = (i: number, j: number) => traded.some(([a, b]) => (a === i && b === j) || (a === j && b === i));
  const passed = B.map((b) => {
    let yes = 0;
    for (let v = 0; v < 3; v++) {
      const helps = b.gains[v] > 0;
      const partner = b.pair.includes(v) && has(b.pair[0], b.pair[1]);
      if (helps || partner) yes++;
    }
    return yes >= 2;
  });
  const payoff: [number, number, number] = [0, 0, 0];
  B.forEach((b, k) => { if (passed[k]) for (let v = 0; v < 3; v++) payoff[v] += b.gains[v]; });
  return { passed, payoff };
}
