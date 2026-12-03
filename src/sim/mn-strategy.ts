// Manipulation of single-winner rules, for the chapter on manipulation and agenda
// control (zh/preference/10-manipulation.md): the chapter's profiles, an exhaustive
// check of strategy-proofness on small electorates, the rules that escape the
// Gibbard-Satterthwaite theorem when one of its conditions is dropped, approval
// ballots read as a game form, the greedy manipulation of Borda count, randomized
// rules, and amendment agendas. Nothing here draws; the voting rules come from
// ./voting.ts, and every winner that a tie decides is broken toward the earlier
// letter, as there.

import {
  first, irv, LETTERS, name, options, parseProfile, permutations, plurality, runoff, borda, valleyOf, winners,
  type Profile, type Ranking, type RuleName,
} from "./voting.ts";

// ---- The chapter's profiles ------------------------------------------------------------

// Moot's five maintainers rank four designs for the storage plugin interface (a new
// example, constructed for the book). B is the Condorcet winner. Under Borda count
// B wins 11 to A's 10; a maintainer with ABCD who moves B to the bottom (ACDB) makes
// A win 10 to 9. Under two-round runoff A and C reach the final and A wins 3 to 2; a
// maintainer with CBAD who puts B first (BCAD) sends B to the final instead, and B
// beats A 3 to 2. Found by a computer search (no profile of five voters and three
// options has both manipulations without a tie deciding a winner).
export const MOOT_DESIGNS = "2:ABCD BADC 2:CBAD";

// An amendment vote with the same shape of majorities as chapter 8's cycle: A the
// amended proposal, B the proposal, C the status quo. A beats B 3 to 2, B beats C 4
// to 1, C beats A 3 to 2. Constructed for the book.
export const MOOT_AMENDMENT = "2:ABC 2:BCA 1:CAB";
export const AMENDMENT_LABELS = {
  zh: ["修正后的提案", "原提案", "现状"],
  en: ["amended proposal", "proposal", "status quo"],
};

// ---- Ballots and rules as functions -------------------------------------------------------

// One strict ranking per voter, in voter order.
export type Ballots = Ranking[];
// A resolute social choice function: ballots to one winner.
export type Scf = (b: Ballots) => number;

export const toProfile = (b: Ballots): Profile => b.map((ranking) => ({ ranking, count: 1 }));
export const ballotsOf = (s: string): Ballots => parseProfile(s).flatMap((g) => Array.from({ length: g.count }, () => g.ranking));
export const fmt = (r: Ranking) => r.map(name).join("");

// A named rule of ./voting.ts made resolute: ties go to the earlier letter.
export const resolute = (rule: RuleName): Scf => (b) => first(winners(rule, toProfile(b)));

// Whether the winner of `rule` on `b` rests on the tie rule: two options tie for the
// win, or (runoff) for the second place in the final, or (instant runoff) for last place
// when one must be dropped.
export function tieDecides(rule: RuleName, b: Ballots): boolean {
  const p = toProfile(b);
  switch (rule) {
    case "plurality": return plurality(p).winners.length > 1;
    case "borda": return borda(p).winners.length > 1;
    case "runoff": {
      const r = runoff(p);
      if (r.winners.length > 1) return true;
      if (r.second === null) return false;
      const s = [...r.first].sort((x, y) => y - x);
      return s[1] === s[2];
    }
    case "irv": {
      const r = irv(p);
      if (r.winners.length > 1) return true;
      const alive = Array<boolean>(options(p)).fill(true);
      for (const round of r.rounds) {
        if (round.dropped === null) break;
        const low = round.scores[round.dropped];
        if (round.scores.filter((s, o) => alive[o] && s === low).length > 1) return true;
        alive[round.dropped] = false;
      }
      return false;
    }
    default: return winners(rule, p).length > 1;
  }
}

// ---- Strategy-proofness by exhaustion --------------------------------------------------

// Every profile of n ballots drawn from `domain` (all strict rankings of m options by
// default), in a fixed order.
export function* profiles(n: number, domain: Ranking[]): Generator<Ballots> {
  const idx = Array<number>(n).fill(0);
  for (;;) {
    yield idx.map((i) => domain[i]);
    let k = n - 1;
    while (k >= 0 && idx[k] === domain.length - 1) { idx[k] = 0; k--; }
    if (k < 0) return;
    idx[k]++;
  }
}

export interface Witness { ballots: Ballots; voter: number; lie: Ranking; before: number; after: number }

// A profile at which one voter, misreporting within the domain, gets a winner that
// the voter's true ranking puts higher; null when the rule is strategy-proof on the
// domain.
export function manipulationWitness(f: Scf, n: number, domain: Ranking[]): Witness | null {
  for (const b of profiles(n, domain)) {
    const before = f(b);
    for (let v = 0; v < n; v++) {
      const truth = b[v];
      for (const lie of domain) {
        if (lie === truth) continue;
        const q = b.slice();
        q[v] = lie;
        const after = f(q);
        if (truth.indexOf(after) < truth.indexOf(before)) return { ballots: b, voter: v, lie, before, after };
      }
    }
  }
  return null;
}

// The options that win at some profile of the domain.
export function rangeOf(f: Scf, n: number, domain: Ranking[]): number[] {
  const seen = new Set<number>();
  for (const b of profiles(n, domain)) seen.add(f(b));
  return [...seen].sort((a, b) => a - b);
}

// The voters who are dictators over the range: at every profile, the winner is the
// option this voter ranks highest among those that can win.
export function dictatorsOverRange(f: Scf, n: number, domain: Ranking[]): number[] {
  const range = rangeOf(f, n, domain);
  const out: number[] = [];
  for (let v = 0; v < n; v++) {
    let ok = true;
    for (const b of profiles(n, domain)) {
      if (f(b) !== b[v].find((o) => range.includes(o))) { ok = false; break; }
    }
    if (ok) out.push(v);
  }
  return out;
}

// The single-voter swap property behind the proof (Nisan's Proposition 1.6): when one
// voter's ballot change moves the winner from a to a', that voter ranked a above a'
// before the change and a' above a after it. A violating pair of profiles, or null.
export function swapViolation(f: Scf, n: number, domain: Ranking[]): Witness | null {
  for (const b of profiles(n, domain)) {
    const a = f(b);
    for (let v = 0; v < n; v++) {
      for (const lie of domain) {
        const q = b.slice();
        q[v] = lie;
        const a2 = f(q);
        if (a2 === a) continue;
        const before = b[v].indexOf(a) < b[v].indexOf(a2);
        const after = lie.indexOf(a2) < lie.indexOf(a);
        if (!before || !after) return { ballots: b, voter: v, lie, before: a, after: a2 };
      }
    }
  }
  return null;
}

// ---- Rules that escape the theorem -------------------------------------------------------

// The winner of a majority vote between a and b alone (n odd): the range is {a, b}
// whatever the number of options.
export const pairMajority = (a: number, b: number): Scf => (bs) => {
  const forA = bs.filter((r) => r.indexOf(a) < r.indexOf(b)).length;
  return forA * 2 > bs.length ? a : b;
};

// Voter d's first choice; with `range`, d's highest choice among the options in it.
export const dictator = (d: number, range?: number[]): Scf => (bs) => (range ? bs[d].find((o) => range.includes(o))! : bs[d][0]);

// The single-peaked rankings of the options on an axis.
export const singlePeaked = (axis: number[]): Ranking[] => permutations(axis.length).filter((r) => valleyOf(r, axis) === null);

// The median of the reported peaks and of fixed phantom peaks (axis slots), as an
// option. With no phantoms and n odd it is the median voter rule; Moulin's rules use
// n + 1 phantoms for n voters.
export const medianRule = (axis: number[], phantoms: number[] = []): Scf => (bs) => {
  const slots = [...bs.map((r) => axis.indexOf(r[0])), ...phantoms].sort((x, y) => x - y);
  if (slots.length % 2 === 0) throw new Error("the median needs an odd number of peaks");
  return axis[slots[(slots.length - 1) / 2]];
};

// ---- Approval ballots as a game form -----------------------------------------------------

// A ballot approves a set of options. The option with the most approvals wins; a tie
// goes to the earlier letter (a game form must name one outcome for every play).
export function approvalWinner(counts: number[]): number {
  let best = 0;
  counts.forEach((c, o) => { if (c > counts[best]) best = o; });
  return best;
}

export const subsets = (m: number): number[][] =>
  Array.from({ length: 1 << m }, (_, s) => [...Array(m).keys()].filter((o) => s & (1 << o)));

const add = (counts: number[], ballot: number[]) => counts.map((c, o) => c + (ballot.includes(o) ? 1 : 0));

// Every approval count the k other voters can produce: each option independently 0..k,
// since each voter approves or not each option on its own.
export function* otherCounts(k: number, m: number): Generator<number[]> {
  const c = Array<number>(m).fill(0);
  for (;;) {
    yield c.slice();
    let i = m - 1;
    while (i >= 0 && c[i] === k) { c[i] = 0; i--; }
    if (i < 0) return;
    c[i]++;
  }
}

// A ballot that is dominant for a voter with ranking `truth` against k other voters:
// whatever they approve, it gives an outcome at least as good as any other ballot.
// Null if there is none.
export function dominantApproval(truth: Ranking, k: number): number[] | null {
  const m = truth.length;
  const ballots = subsets(m);
  const rank = (o: number) => truth.indexOf(o);
  for (const s of ballots) {
    let dominant = true;
    for (const c of otherCounts(k, m)) {
      const mine = rank(approvalWinner(add(c, s)));
      if (ballots.some((t) => rank(approvalWinner(add(c, t))) < mine)) { dominant = false; break; }
    }
    if (dominant) return s;
  }
  return null;
}

export const approvalOutcome = (others: number[], ballot: number[]) => approvalWinner(add(others, ballot));

// ---- Greedy manipulation of Borda count -------------------------------------------------

export function bordaScores(b: Ballots, m: number): number[] {
  const s = Array<number>(m).fill(0);
  for (const r of b) r.forEach((o, i) => { s[o] += m - 1 - i; });
  return s;
}

// The greedy algorithm of Bartholdi, Tovey and Trick, as the handbook describes it
// (section 6.4.1): put the target first, then fill each next place, from the top, with
// a remaining option that can stand there while the target still wins. Here "still
// wins" is strict (the option's score stays below the target's), so the result never
// rests on the tie rule; options are tried in letter order. Returns the ballot and
// the trace of tries, or null for the ballot when some place cannot be filled.
export interface GreedyTry { place: number; option: number; score: number; accepted: boolean }
export function greedyBorda(others: Ballots, target: number, m: number): { ballot: Ranking | null; tries: GreedyTry[]; base: number[] } {
  const base = bordaScores(others, m);
  const top = base[target] + (m - 1);
  const ballot: Ranking = [target];
  const tries: GreedyTry[] = [];
  for (let place = 1; place < m; place++) {
    const pts = m - 1 - place;
    let placed = false;
    for (let o = 0; o < m && !placed; o++) {
      if (ballot.includes(o)) continue;
      const score = base[o] + pts;
      const accepted = score < top;
      tries.push({ place, option: o, score, accepted });
      if (accepted) { ballot.push(o); placed = true; }
    }
    if (!placed) return { ballot: null, tries, base };
  }
  return { ballot, tries, base };
}

// ---- Randomized rules ------------------------------------------------------------------

// A lottery: the probability of each option.
export type Lottery = number[];
export type RandomRule = (b: Ballots, m: number) => Lottery;

// Random dictatorship: a voter drawn uniformly picks the outcome (a mixture of
// unilateral rules).
export const randomDictatorship: RandomRule = (b, m) => {
  const p = Array<number>(m).fill(0);
  for (const r of b) p[r[0]] += 1 / b.length;
  return p;
};

// A pair of options drawn uniformly, then a majority vote between them (n odd): a
// mixture of duple rules.
export const randomPair: RandomRule = (b, m) => {
  const p = Array<number>(m).fill(0);
  const pairs: Array<[number, number]> = [];
  for (let x = 0; x < m; x++) for (let y = x + 1; y < m; y++) pairs.push([x, y]);
  for (const [x, y] of pairs) p[pairMajority(x, y)(b)] += 1 / pairs.length;
  return p;
};

// Borda count with ties broken by a fair draw among the tied options: not a mixture of
// unilateral and duple rules.
export const bordaFairTies: RandomRule = (b, m) => {
  const s = bordaScores(b, m);
  const best = Math.max(...s);
  const tied = s.flatMap((x, o) => (x === best ? [o] : []));
  return s.map((x) => (x === best ? 1 / tied.length : 0));
};

// Whether lottery p is at least as good as q for every utility consistent with the
// ranking (first-order stochastic dominance): every top segment of the ranking gets at
// least as much probability under p.
export function dominatesFor(ranking: Ranking, p: Lottery, q: Lottery, eps = 1e-12): boolean {
  let sp = 0, sq = 0;
  for (const o of ranking) {
    sp += p[o]; sq += q[o];
    if (sp < sq - eps) return false;
  }
  return true;
}

// A profile at which some voter's truthful lottery fails to dominate the lottery of
// some lie; null when the rule is strategy-proof in this sense.
export function lotteryWitness(rule: RandomRule, n: number, m: number): { ballots: Ballots; voter: number; lie: Ranking } | null {
  const domain = permutations(m);
  for (const b of profiles(n, domain)) {
    const truthful = rule(b, m);
    for (let v = 0; v < n; v++) for (const lie of domain) {
      const q = b.slice();
      q[v] = lie;
      if (!dominatesFor(b[v], truthful, rule(q, m))) return { ballots: b, voter: v, lie };
    }
  }
  return null;
}

// ---- Amendment agendas --------------------------------------------------------------------

// The majority winner between x and y (n odd).
export const pairWinner = (b: Ballots, x: number, y: number) => pairMajority(x, y)(b);

// Three options voted in the order [x, y, z]: first x against y, then the winner against z.
// Sincere voters vote their ranking at each vote. Sophisticated voters vote sincerely at
// the last vote and, at the first, between the outcomes each side would lead to
// (backward induction).
export function amendment(b: Ballots, order: [number, number, number], sophisticated: boolean): number {
  const [x, y, z] = order;
  if (!sophisticated) return pairWinner(b, pairWinner(b, x, y), z);
  const ox = pairWinner(b, x, z), oy = pairWinner(b, y, z);
  return ox === oy ? ox : pairWinner(b, ox, oy);
}

// Each voter's ballot at the first vote of the order [x, y, z]: the option of the pair
// {x, y} the voter supports. A sincere voter supports the one ranked higher; a
// sophisticated voter supports the side whose outcome at the last vote he ranks higher
// (and the sincere choice when both sides lead to the same outcome).
export function firstRound(b: Ballots, order: [number, number, number], sophisticated: boolean): number[] {
  const [x, y, z] = order;
  const ox = sophisticated ? pairWinner(b, x, z) : x, oy = sophisticated ? pairWinner(b, y, z) : y;
  return b.map((r) => {
    const [px, py] = ox === oy ? [r.indexOf(x), r.indexOf(y)] : [r.indexOf(ox), r.indexOf(oy)];
    return px < py ? x : y;
  });
}

export const letters = (s: string) => [...s].map((ch) => LETTERS.indexOf(ch));
export { options };
