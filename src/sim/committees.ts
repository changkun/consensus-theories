// Committee rules on approval ballots, and the representation axioms that
// judge them (chapter on allocation). Nothing here draws.
//
// A candidate is a number 0..m-1 (shown as A, B, C, ...); a ballot is the set
// of candidates one voter approves; an election is one ballot per voter and a
// committee size k. Arithmetic is exact: sequential Phragmén compares loads as
// fractions, so a tie is a tie and not a rounding accident.
//
// Ties are broken toward the earlier letter and reported, so that a caller can
// say when the outcome depended on the tie-breaking.

export type Ballot = number[];
export interface Election { m: number; k: number; ballots: Ballot[] }

export const LETTERS = "ABCDEFGH";
export const name = (c: number) => LETTERS[c];
export const names = (cs: number[]) => [...cs].sort((a, b) => a - b).map(name).join("");

// "AB AB AC D": one token per voter, the letters it approves; "-" is an empty
// ballot. m is the number of candidates on the ballot paper.
export function parseBallots(s: string, m: number): Ballot[] {
  return s.split(/[\s,]+/).filter(Boolean).map((tok) => {
    if (tok === "-") return [];
    const cs = [...tok].map((ch) => LETTERS.indexOf(ch));
    if (cs.some((c) => c < 0 || c >= m) || new Set(cs).size !== cs.length) throw new Error(`bad ballot "${tok}"`);
    return cs.sort((a, b) => a - b);
  });
}
export const formatBallots = (bs: Ballot[]) => bs.map((b) => (b.length ? names(b) : "-")).join(" ");

// ---- exact fractions ---------------------------------------------------------

export interface Frac { n: bigint; d: bigint } // d > 0, lowest terms
const gcd = (a: bigint, b: bigint): bigint => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
export function frac(n: bigint | number, d: bigint | number = 1n): Frac {
  let N = BigInt(n), D = BigInt(d);
  if (D === 0n) throw new Error("zero denominator");
  if (D < 0n) { N = -N; D = -D; }
  const g = gcd(N, D) || 1n;
  return { n: N / g, d: D / g };
}
export const add = (a: Frac, b: Frac) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Frac, b: Frac) => frac(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Frac, b: Frac) => frac(a.n * b.n, a.d * b.d);
export const div = (a: Frac, b: Frac) => frac(a.n * b.d, a.d * b.n);
export const cmp = (a: Frac, b: Frac) => { const x = a.n * b.d - b.n * a.d; return x < 0n ? -1 : x > 0n ? 1 : 0; };
export const fmt = (a: Frac) => (a.d === 1n ? `${a.n}` : `${a.n}/${a.d}`);
export const toNum = (a: Frac) => Number(a.n) / Number(a.d);

// ---- helpers -----------------------------------------------------------------

export const approvals = (e: Election) => {
  const s = new Array(e.m).fill(0);
  for (const b of e.ballots) for (const c of b) s[c]++;
  return s as number[];
};
export const overlap = (b: Ballot, w: number[]) => b.filter((c) => w.includes(c)).length;

export function* subsets(m: number, k: number, from = 0): Generator<number[]> {
  if (k === 0) { yield []; return; }
  for (let c = from; c <= m - k; c++) for (const rest of subsets(m, k - 1, c + 1)) yield [c, ...rest];
}

export interface Outcome { committee: number[]; tie: boolean }

// ---- approval voting (AV): the k candidates with most approvals ---------------

export function av(e: Election): Outcome & { scores: number[] } {
  const scores = approvals(e);
  const order = [...scores.keys()].sort((a, b) => scores[b] - scores[a] || a - b);
  const committee = order.slice(0, e.k).sort((a, b) => a - b);
  const tie = e.k < e.m && scores[order[e.k - 1]] === scores[order[e.k]];
  return { committee, tie, scores };
}

// ---- proportional approval voting (PAV) ---------------------------------------
// Score of W: sum over voters of 1 + 1/2 + ... + 1/|A_i ∩ W|. Exhaustive over
// all committees of size k, which is fine for the eight candidates a figure has.

export const harmonic = (j: number) => { let h = frac(0); for (let t = 1; t <= j; t++) h = add(h, frac(1, t)); return h; };
export const pavScore = (e: Election, w: number[]) => e.ballots.reduce((s, b) => add(s, harmonic(overlap(b, w))), frac(0));

export function pav(e: Election): Outcome & { score: Frac; runnerUp: { committee: number[]; score: Frac } | null } {
  let best: number[] = [], bestS: Frac | null = null, second: { committee: number[]; score: Frac } | null = null, tie = false;
  for (const w of subsets(e.m, e.k)) {
    const s = pavScore(e, w);
    if (!bestS || cmp(s, bestS) > 0) { if (bestS) second = { committee: best, score: bestS }; best = w; bestS = s; tie = false; }
    else {
      if (cmp(s, bestS) === 0) tie = true;
      if (!second || cmp(s, second.score) > 0) second = { committee: w, score: s };
    }
  }
  return { committee: best, tie, score: bestS ?? frac(0), runnerUp: second };
}

// ---- sequential Phragmén --------------------------------------------------------
// Each elected candidate is a unit of load shared by its approvers. In round r,
// candidate c would bring its approvers V(c) to the common load
//     t(c) = (1 + sum of current loads in V(c)) / |V(c)|,
// and the candidate with the smallest t(c) is elected; its approvers' loads all
// become t(c) (Lackner and Skowron, Rule 9). A candidate nobody approves has no
// t(c); it is elected only when nothing else is left, and the round says so.

export interface PhragmenRound { t: (Frac | null)[]; chosen: number; tie: boolean; loads: Frac[] }

export function seqPhragmen(e: Election): Outcome & { rounds: PhragmenRound[] } {
  const n = e.ballots.length;
  let loads: Frac[] = new Array(n).fill(null).map(() => frac(0));
  const committee: number[] = [];
  const rounds: PhragmenRound[] = [];
  let anyTie = false;
  while (committee.length < Math.min(e.k, e.m)) {
    const t: (Frac | null)[] = [];
    for (let c = 0; c < e.m; c++) {
      if (committee.includes(c)) { t.push(null); continue; }
      const sup = e.ballots.map((b, i) => (b.includes(c) ? i : -1)).filter((i) => i >= 0);
      t.push(sup.length ? div(sup.reduce((s, i) => add(s, loads[i]), frac(1)), frac(sup.length)) : null);
    }
    let chosen = -1, tie = false;
    for (let c = 0; c < e.m; c++) {
      const tc = t[c];
      if (tc === null) continue;
      if (chosen < 0) { chosen = c; continue; }
      const x = cmp(tc, t[chosen] as Frac);
      if (x < 0) { chosen = c; tie = false; } else if (x === 0) tie = true;
    }
    if (chosen < 0) { // only unapproved candidates are left
      chosen = [...Array(e.m).keys()].find((c) => !committee.includes(c)) as number;
      tie = e.m - committee.length > 1;
    } else {
      const tc = t[chosen] as Frac;
      loads = loads.map((y, i) => (e.ballots[i].includes(chosen) ? tc : y));
    }
    committee.push(chosen);
    anyTie ||= tie;
    rounds.push({ t, chosen, tie, loads });
  }
  return { committee: [...committee].sort((a, b) => a - b), tie: anyTie, rounds };
}

// ---- the representation axioms (Aziz et al. 2017) ------------------------------
// JR fails iff some candidate is approved by at least n/k voters none of whom
// approves anyone in W (Aziz et al., Theorem 2 rests on this count). EJR fails
// iff for some l and some l candidates T, the voters who approve all of T and
// have fewer than l approved members of W number at least l·n/k: those voters
// are themselves a group the definition forbids, and any forbidden group lies
// inside them.

export interface Witness { ell: number; together: number[]; voters: number[] }

export function jrWitness(e: Election, w: number[]): Witness | null {
  const n = e.ballots.length;
  for (let c = 0; c < e.m; c++) {
    const voters = e.ballots.map((b, i) => (b.includes(c) && overlap(b, w) === 0 ? i : -1)).filter((i) => i >= 0);
    if (voters.length * e.k >= n && voters.length > 0) return { ell: 1, together: [c], voters };
  }
  return null;
}

export function ejrWitness(e: Election, w: number[]): Witness | null {
  const n = e.ballots.length;
  for (let ell = 1; ell <= e.k; ell++) {
    for (const t of subsets(e.m, ell)) {
      const voters = e.ballots.map((b, i) => (t.every((c) => b.includes(c)) && overlap(b, w) < ell ? i : -1)).filter((i) => i >= 0);
      if (voters.length > 0 && voters.length * e.k >= ell * n) return { ell, together: t, voters };
    }
  }
  return null;
}

// ---- the chapter's worked example ----------------------------------------------
// Constructed for teaching: twelve voters, six candidates, a committee of four.
// Seven voters share A and B and split between C and D; three approve only F.
// AV elects ABCD and leaves the three F voters (n/k of them) with nobody; PAV
// elects ABDF and sequential Phragmén ABCF, with no ties anywhere.

export const EXAMPLE_BALLOTS = "ABC ABC ABC ABC ABD ABD ABD AC DE F F F";
export const EXAMPLE: Election = { m: 6, k: 4, ballots: parseBallots(EXAMPLE_BALLOTS, 6) };
