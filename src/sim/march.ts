// March's model of mutual learning between an organization's code and its
// members (James G. March, "Exploration and Exploitation in Organizational
// Learning", Organization Science 2(1), 1991, pp. 74-75 and note 1),
// written from the article's text as the book's illustration. It follows the
// text on every point the text fixes, yet at the nine points of the chapter's
// table its numbers lie 0.05-0.15 below the article's plot (0.03-0.17 over all
// 27 points of Figure 1), and at fast socialization it reverses one stated
// result (slower code learning best); the cause is not established. Chanda and Miller
// (2019) report, in their abstract, disparities between March's text and his
// program. Nothing here draws.
//
// The article's letters clash with the book's (GLOSSARY.md, 记号), so: the
// number of dimensions of reality m is `d` here, the socialization rate p1 is
// `r1`, the code's learning rate p2 is `r2`, turnover p3 is `r3`, turbulence
// p4 is `r4`. The number of members n keeps its letter.
//
// The state: reality, d values each 1 or -1 with probability 1/2; the code, d
// values each 1, 0 or -1, all 0 at the start; n members, d values each 1, 0
// or -1 with probability 1/3. A belief's knowledge score is the number of
// dimensions on which it equals reality.
//
// The article leaves some details open. This module takes the following
// reading; the chapter's algorithm box states it.
//
//   - Both learning steps of a period start from the states at the start of
//     the period ("At the same time, the organizational code adapts", p. 74).
//   - Socialization: on each dimension where the code is not 0 and a member
//     differs from it, the member takes the code's value with probability r1,
//     independently for each dimension and member.
//   - The superior group: the members whose knowledge score is strictly higher
//     than the code's.
//   - The dominant belief on a dimension: of 1 and -1, the value more members
//     of the superior group hold (0 is the neutral belief the code starts
//     with, p. 75, so it is not a belief the code learns). If the two are
//     tied, or the code already holds the dominant value, the code keeps its
//     value. Otherwise, with
//       k = (members of the group who differ from the code on that dimension)
//           - (members who agree with it),
//     the code keeps its value if k <= 0, and else keeps it with probability
//     (1 - r2)^k and otherwise takes the dominant value (note 1).
//   - Turnover (p. 78): after the two learning steps, each member leaves with
//     probability r3 and is replaced by a newcomer drawn like the first
//     members.
//   - Turbulence (p. 79): after that, each dimension of reality flips with
//     probability r4.
//
// A second reading, `rule: "plurality"`, is kept for the chapter's note: the
// dominant belief is whichever of 1, 0 and -1 the most members of the group
// hold, a tie between two values other than the code's broken by a fair coin.
// Under it the code can keep or take the neutral value, and some runs stop
// with members who still know more than the code and a code that can no
// longer move, which is not the equilibrium the article describes (p. 75:
// "all individuals and the code share the same ... belief"); that is why it
// is not the default.
//
// Without turnover and turbulence a run ends when nothing can change any
// more: every member agrees with the code wherever the code is not 0, and on
// no dimension can the code move. The run stops there; `equilibrium` is that
// period, and `shared` says whether the superior group was then empty (the
// article's equilibrium, in which members and code hold the same beliefs on
// every dimension the code has a belief on).

import { rng } from "bookkit/figures/lib/random.ts";

export type Setting = {
  d: number;            // dimensions of reality (the article's m = 30)
  n: number;            // members (the article's n = 50)
  r1: number | number[]; // socialization rate; an array gives each member its own
  r2: number;           // the code's learning rate
  r3: number;           // turnover per member and period
  r4: number;           // turbulence per dimension and period
  periods: number;      // the most periods to run
  rule?: "signed" | "plurality"; // how the dominant belief is read; "signed" by default
};

export const ARTICLE: Setting = { d: 30, n: 50, r1: 0.5, r2: 0.5, r3: 0, r4: 0, periods: 2000 };

export type Run = {
  code: number[];        // the code's knowledge (share of d) after t periods, t = 0..last
  members: number[];     // the members' average knowledge after t periods
  equilibrium: number | null; // the period at which nothing could change any more
  shared: boolean;       // at that period, no member knew more than the code
};

const score = (b: Int8Array, real: Int8Array) => {
  let s = 0;
  for (let i = 0; i < b.length; i++) if (b[i] === real[i]) s++;
  return s;
};

const draw3 = (r: () => number) => { const u = r(); return u < 1 / 3 ? 1 : u < 2 / 3 ? 0 : -1; };

export function run(set: Setting, seed: number): Run {
  const r = rng(seed);
  const { d, n } = set;
  const rate = (j: number) => (Array.isArray(set.r1) ? set.r1[j] : set.r1);
  const real = new Int8Array(d);
  for (let i = 0; i < d; i++) real[i] = r() < 0.5 ? 1 : -1;
  const code = new Int8Array(d);
  const people = Array.from({ length: n }, () => {
    const b = new Int8Array(d);
    for (let i = 0; i < d; i++) b[i] = draw3(r);
    return b;
  });
  const out: Run = { code: [], members: [], equilibrium: null, shared: false };
  const record = () => {
    out.code.push(score(code, real) / d);
    out.members.push(people.reduce((a, b) => a + score(b, real), 0) / (n * d));
  };
  record();
  const closed = set.r3 === 0 && set.r4 === 0;
  const plurality = set.rule === "plurality";
  for (let t = 1; t <= set.periods; t++) {
    // The superior group, from the start-of-period states.
    const codeScore = score(code, real);
    const superior = people.filter((b) => score(b, real) > codeScore);
    // The code's new values, from the start-of-period states.
    const next = Int8Array.from(code);
    for (let i = 0; i < d; i++) {
      const move = target(code[i], superior, i, plurality, r);
      if (move !== null && r() >= Math.pow(1 - set.r2, move.k)) next[i] = move.v;
    }
    // Socialization, from the start-of-period code.
    for (let j = 0; j < n; j++) {
      const b = people[j], p = rate(j);
      for (let i = 0; i < d; i++) if (code[i] !== 0 && b[i] !== code[i] && r() < p) b[i] = code[i];
    }
    code.set(next);
    // Turnover, then turbulence.
    if (set.r3 > 0) {
      for (let j = 0; j < n; j++) if (r() < set.r3) for (let i = 0; i < d; i++) people[j][i] = draw3(r);
    }
    if (set.r4 > 0) for (let i = 0; i < d; i++) if (r() < set.r4) real[i] = -real[i] as 1 | -1;
    record();
    if (closed && settled(code, people, real, plurality)) {
      out.equilibrium = t;
      const cs = score(code, real);
      out.shared = people.every((b) => score(b, real) <= cs);
      break;
    }
  }
  return out;
}

// Where the code can move on dimension i, and with which k: null when it
// keeps its value for certain. With `r` absent, ties under the plurality
// reading report the first tied value (only whether a move is possible
// matters then).
function target(c: number, group: Int8Array[], i: number, plurality: boolean, r?: () => number): { v: number; k: number } | null {
  if (group.length === 0) return null;
  let plus = 0, zero = 0, minus = 0;
  for (const b of group) { const x = b[i]; if (x === 1) plus++; else if (x === 0) zero++; else minus++; }
  const count = (v: number) => (v === 1 ? plus : v === 0 ? zero : minus);
  let v: number;
  if (plurality) {
    const top = Math.max(plus, zero, minus);
    if (count(c) === top) return null;
    const tied = [-1, 0, 1].filter((x) => count(x) === top);
    v = tied.length === 1 || !r ? tied[0] : tied[r() < 0.5 ? 0 : 1];
  } else {
    if (plus === minus) return null;
    v = plus > minus ? 1 : -1;
    if (v === c) return null;
  }
  const agree = count(c);
  const k = group.length - 2 * agree;
  return k > 0 ? { v, k } : null;
}

// The chapter's worked example: one period with d = 4 and three members.
export const EXAMPLE = {
  reality: [1, 1, -1, 1],
  code: [1, 0, 0, -1],
  members: { A: [1, 1, -1, 1], B: [-1, 1, 0, 1], C: [1, -1, 1, -1] } as Record<string, number[]>,
};

// The knowledge score of a belief against reality, and where the code can
// move on each dimension given a superior group (the default reading).
export const scoreOf = (b: number[], real: number[]) => b.filter((x, i) => x === real[i]).length;
export function moves(code: number[], group: number[][]): ({ v: number; k: number } | null)[] {
  const g = group.map((b) => Int8Array.from(b));
  return code.map((c, i) => target(c, g, i, false));
}

// Nothing can change: members agree with the code wherever it has a belief,
// so socialization is idle and the superior group is fixed, and on no
// dimension can the code move.
function settled(code: Int8Array, people: Int8Array[], real: Int8Array, plurality: boolean): boolean {
  for (const b of people) for (let i = 0; i < code.length; i++) if (code[i] !== 0 && b[i] !== code[i]) return false;
  const cs = score(code, real);
  const superior = people.filter((b) => score(b, real) > cs);
  for (let i = 0; i < code.length; i++) if (target(code[i], superior, i, plurality) !== null) return false;
  return true;
}

// The code's knowledge after `t` periods; a run that stopped earlier stays at
// its last value.
export const at = (xs: number[], t: number) => xs[Math.min(t, xs.length - 1)];

// Runs with seeds first..first+runs-1, the article's 80 by default.
export function runs(set: Setting, count = 80, first = 1): Run[] {
  return Array.from({ length: count }, (_, i) => run(set, first + i));
}

export const mean = (xs: number[]) => xs.reduce((a, x) => a + x, 0) / xs.length;

// The article's Figure 1 (equilibrium knowledge, m = 30, n = 50, 80 runs) and
// Figure 4 (period-20 code knowledge, p2 = 0.5). The article prints no
// numbers: these were read off the plotted lines at each tick, to about
// +-0.005, from page images of the article. Rows by p2 (Figure 1)
// or p1 (Figure 4); columns by p1 = 0.1..0.9 (Figure 1) or p3 = 0..1 in steps
// of 0.1 (Figure 4).
export const ARTICLE_FIG1: Record<string, number[]> = {
  "0.9": [0.977, 0.949, 0.911, 0.887, 0.853, 0.803, 0.769, 0.743, 0.750],
  "0.5": [0.954, 0.918, 0.873, 0.835, 0.795, 0.777, 0.780, 0.752, 0.744],
  "0.1": [0.857, 0.813, 0.803, 0.787, 0.800, 0.815, 0.804, 0.802, 0.793],
};
export const ARTICLE_FIG4: Record<string, number[]> = {
  "0.9": [0.715, 0.813, 0.850, 0.850, 0.852, 0.840, 0.807, 0.767, 0.745, 0.676, 0.595],
  "0.1": [0.762, 0.733, 0.675, 0.646, 0.643, 0.615, 0.610, 0.616, 0.618, 0.613, 0.609],
};
// The article's Figure 2 (equilibrium knowledge, p2 = 0.5, members at p1 = 0.1
// or 0.9 against a uniform p1 with the same average), read off the same way at
// average p1 = 0.2..0.8, to about +-0.005. The homogeneous line repeats Figure
// 1's p2 = 0.5 row within that precision.
export const ARTICLE_FIG2: Record<"heterogeneous" | "homogeneous", number[]> = {
  heterogeneous: [0.935, 0.925, 0.92, 0.9, 0.89, 0.855, 0.815],
  homogeneous: [0.92, 0.875, 0.835, 0.795, 0.78, 0.78, 0.755],
};
