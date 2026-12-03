// Voting rules on ranked ballots, for the figures and worked examples of the
// chapters on preference aggregation (and wherever else a profile is tallied).
// Nothing here draws. An option is a number 0..m-1 (shown as A, B, C, ...); a
// ballot ranks all options, best first; a profile is a list of ballots with the
// number of voters who cast each.
//
// Ties are reported, never broken silently: a rule returns every option that
// ties for the win. Where a single winner is needed (to find a manipulation, a
// tie must resolve somehow), `first` breaks ties toward the earlier letter and
// the caller says so.

export type Ranking = number[]; // options, best first
export interface Group { ranking: Ranking; count: number }
export type Profile = Group[];

export const LETTERS = "ABCDEFGH";
export const name = (o: number) => LETTERS[o];
export const first = (os: number[]) => Math.min(...os);

// "3:ABC 2:BCA 2:CAB": three voters rank A over B over C, and so on. A count
// of 1 may be left out ("ABC BCA CAB").
export function parseProfile(s: string): Profile {
  const out: Profile = [];
  for (const tok of s.split(/[\s,]+/).filter(Boolean)) {
    const m = /^(?:(\d+):)?([A-H]+)$/.exec(tok);
    if (!m) throw new Error(`bad ballot "${tok}"`);
    out.push({ count: m[1] ? Number(m[1]) : 1, ranking: [...m[2]].map((ch) => LETTERS.indexOf(ch)) });
  }
  const m = options(out);
  for (const g of out) {
    if (g.ranking.length !== m || new Set(g.ranking).size !== m || g.ranking.some((o) => o >= m)) throw new Error(`every ballot must rank the same ${m} options exactly once`);
  }
  return out;
}

export function formatProfile(p: Profile): string {
  return p.map((g) => `${g.count}:${g.ranking.map(name).join("")}`).join(" ");
}

export const options = (p: Profile) => (p.length ? Math.max(...p.map((g) => g.ranking.length)) : 0);
export const voters = (p: Profile) => p.reduce((s, g) => s + g.count, 0);

// One group per voter, for rules and searches that treat voters one at a time.
export function expand(p: Profile): Ranking[] {
  return p.flatMap((g) => Array.from({ length: g.count }, () => g.ranking));
}

const winnersOf = (scores: number[], alive?: boolean[]) => {
  let best = -Infinity;
  scores.forEach((s, o) => { if ((!alive || alive[o]) && s > best) best = s; });
  return scores.flatMap((s, o) => ((!alive || alive[o]) && s === best ? [o] : []));
};

// ---- Pairwise comparisons ---------------------------------------------------

// pair[a][b]: how many voters rank a above b.
export function pairwise(p: Profile): number[][] {
  const m = options(p);
  const pair = Array.from({ length: m }, () => Array<number>(m).fill(0));
  for (const g of p) {
    for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) pair[g.ranking[i]][g.ranking[j]] += g.count;
  }
  return pair;
}

// beats[a][b]: a strict majority ranks a above b.
export function beats(p: Profile): boolean[][] {
  const pair = pairwise(p);
  return pair.map((row, a) => row.map((x, b) => a !== b && x > pair[b][a]));
}

// The option that beats every other one in pairwise majority votes, or null.
export function condorcetWinner(p: Profile): number | null {
  const b = beats(p);
  const w = b.findIndex((row, a) => row.every((x, o) => o === a || x));
  return w < 0 ? null : w;
}

// A majority cycle among three options, if there is one: [a, b, c] with a
// beating b, b beating c, and c beating a.
export function cycle(p: Profile): [number, number, number] | null {
  const b = beats(p), m = b.length;
  for (let x = 0; x < m; x++) for (let y = 0; y < m; y++) for (let z = 0; z < m; z++) {
    if (x < y && x < z && y !== z && b[x][y] && b[y][z] && b[z][x]) return [x, y, z];
  }
  return null;
}

// The smallest set of options each of which beats every option outside it (the
// top cycle, or Smith set). One member: the Condorcet winner.
export function topCycle(p: Profile): number[] {
  const b = beats(p), m = b.length;
  const wins = b.map((row) => row.filter(Boolean).length);
  const order = [...Array(m).keys()].sort((x, y) => wins[y] - wins[x]);
  for (let k = 1; k <= m; k++) {
    const inside = new Set(order.slice(0, k));
    if ([...inside].every((x) => order.slice(k).every((y) => b[x][y]))) return [...inside].sort((x, y) => x - y);
  }
  return order.sort((x, y) => x - y);
}

// ---- Rules ------------------------------------------------------------------

export interface Tally { scores: number[]; winners: number[] }

// Plurality: the option ranked first by the most voters.
export function plurality(p: Profile): Tally {
  const scores = Array<number>(options(p)).fill(0);
  for (const g of p) scores[g.ranking[0]] += g.count;
  return { scores, winners: winnersOf(scores) };
}

// Borda count: with m options, a ballot gives m-1 points to its first choice,
// m-2 to its second, ..., 0 to its last.
export function borda(p: Profile): Tally {
  const m = options(p);
  const scores = Array<number>(m).fill(0);
  for (const g of p) g.ranking.forEach((o, i) => { scores[o] += g.count * (m - 1 - i); });
  return { scores, winners: winnersOf(scores) };
}

// Copeland: one point for each option beaten in a pairwise majority vote, half
// a point for each tied pair.
export function copeland(p: Profile): Tally {
  const pair = pairwise(p);
  const scores = pair.map((row, a) => row.reduce((s, x, b) => s + (a === b ? 0 : x > pair[b][a] ? 1 : x === pair[b][a] ? 0.5 : 0), 0));
  return { scores, winners: winnersOf(scores) };
}

const firstsAmong = (p: Profile, alive: boolean[]) => {
  const scores = Array<number>(alive.length).fill(0);
  for (const g of p) { const top = g.ranking.find((o) => alive[o]); if (top !== undefined) scores[top] += g.count; }
  return scores;
};

// Two-round runoff: if no option has more than half of the first places, the
// two with the most first places meet, and each voter backs the one ranked higher.
export interface RunoffResult { first: number[]; finalists: number[]; second: number[] | null; winners: number[] }
export function runoff(p: Profile): RunoffResult {
  const firstRound = plurality(p).scores;
  const n = voters(p);
  const lead = winnersOf(firstRound);
  if (lead.length === 1 && firstRound[lead[0]] * 2 > n) return { first: firstRound, finalists: lead, second: null, winners: lead };
  const order = [...firstRound.keys()].sort((a, b) => firstRound[b] - firstRound[a] || a - b);
  const finalists = [order[0], order[1]].sort((a, b) => a - b);
  const alive = firstRound.map((_, o) => finalists.includes(o));
  const second = firstsAmong(p, alive);
  return { first: firstRound, finalists, second, winners: winnersOf(second, alive) };
}

// Instant-runoff voting: repeatedly drop the option with the fewest first
// places among those left and move its ballots to their next choice, until one
// option has more than half. A tie for last drops the later letter.
export interface IrvRound { scores: number[]; dropped: number | null }
export function irv(p: Profile): { rounds: IrvRound[]; winners: number[] } {
  const m = options(p), n = voters(p);
  const alive = Array<boolean>(m).fill(true);
  const rounds: IrvRound[] = [];
  for (;;) {
    const scores = firstsAmong(p, alive);
    const lead = winnersOf(scores, alive);
    const left = alive.filter(Boolean).length;
    if (scores[lead[0]] * 2 > n || left <= lead.length) { rounds.push({ scores, dropped: null }); return { rounds, winners: lead }; }
    let low = Infinity;
    scores.forEach((s, o) => { if (alive[o] && s < low) low = s; });
    const dropped = Math.max(...scores.flatMap((s, o) => (alive[o] && s === low ? [o] : [])));
    rounds.push({ scores, dropped });
    alive[dropped] = false;
  }
}

// The Condorcet method as a rule: the Condorcet winner if there is one,
// otherwise every member of the top cycle.
export function condorcet(p: Profile): { winners: number[]; cycle: boolean } {
  const w = condorcetWinner(p);
  return w === null ? { winners: topCycle(p), cycle: true } : { winners: [w], cycle: false };
}

// ---- Kemeny ------------------------------------------------------------------

export function permutations(m: number): Ranking[] {
  const out: Ranking[] = [];
  const go = (cur: number[], rest: number[]) => {
    if (!rest.length) { out.push(cur); return; }
    rest.forEach((o, i) => go([...cur, o], [...rest.slice(0, i), ...rest.slice(i + 1)]));
  };
  go([], [...Array(m).keys()]);
  return out;
}

// The rankings that disagree with the fewest pairwise preferences of the
// voters (the Kemeny rankings), by trying every ranking. For up to 7 options.
export function kemeny(p: Profile): { rankings: Ranking[]; disagreements: number } {
  const pair = pairwise(p), m = pair.length;
  if (m > 7) throw new Error("kemeny tries every ranking: at most 7 options");
  let best = Infinity, rankings: Ranking[] = [];
  for (const r of permutations(m)) {
    let d = 0;
    for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) d += pair[r[j]][r[i]]; // voters who put r[j] above r[i]
    if (d < best) { best = d; rankings = [r]; } else if (d === best) rankings.push(r);
  }
  return { rankings, disagreements: best };
}

// ---- Rules by name ------------------------------------------------------------

export type RuleName = "plurality" | "runoff" | "irv" | "borda" | "copeland" | "condorcet";
export const RULES: RuleName[] = ["plurality", "runoff", "irv", "borda", "copeland", "condorcet"];

export function winners(rule: RuleName, p: Profile): number[] {
  switch (rule) {
    case "plurality": return plurality(p).winners;
    case "runoff": return runoff(p).winners;
    case "irv": return irv(p).winners;
    case "borda": return borda(p).winners;
    case "copeland": return copeland(p).winners;
    case "condorcet": return condorcet(p).winners;
  }
}

// ---- Manipulation -------------------------------------------------------------

export interface Manipulation {
  voter: number; // index into expand(p)
  truth: Ranking;
  lie: Ranking;
  before: number; // the winner when everyone is truthful
  after: number; // the winner after the lie, which the voter truly ranks above `before`
}

// Every way one voter can get an outcome it truly prefers by casting another
// ballot, the others' ballots staying as they are. Ties are broken toward the
// earlier letter, which the caller must say. One result per distinct
// (true ranking, lie): voters with the same ballot have the same opportunities.
export function manipulations(rule: RuleName, p: Profile): Manipulation[] {
  const ballots = expand(p);
  const m = options(p);
  const before = first(winners(rule, p));
  const perms = permutations(m);
  const seen = new Set<string>();
  const out: Manipulation[] = [];
  ballots.forEach((truth, v) => {
    const key = truth.join("");
    if (seen.has(key)) return;
    seen.add(key);
    const rank = (o: number) => truth.indexOf(o);
    for (const lie of perms) {
      if (lie.join("") === key) continue;
      const q: Profile = ballots.map((b, i) => ({ ranking: i === v ? lie : b, count: 1 }));
      const after = first(winners(rule, q));
      if (rank(after) < rank(before)) out.push({ voter: v, truth, lie, before, after });
    }
  });
  return out;
}

// ---- How often majorities cycle -------------------------------------------------

// The exact probability that n voters with m options have no Condorcet winner,
// when every voter draws a ranking uniformly and independently (the "impartial
// culture"), by enumerating every profile of ranking counts. Feasible for small
// n and m (n = 3..9 with m = 3; n = 3 with m = 4).
export function noCondorcetWinnerExact(n: number, m: number): number {
  const perms = permutations(m);
  const k = perms.length;
  // Multinomial weights over the counts of each ranking.
  const logFact = [0];
  for (let i = 1; i <= n; i++) logFact.push(logFact[i - 1] + Math.log(i));
  let total = 0, none = 0;
  const counts = Array<number>(k).fill(0);
  const go = (i: number, left: number) => {
    if (i === k - 1) {
      counts[i] = left;
      const w = Math.exp(logFact[n] - counts.reduce((s, c) => s + logFact[c], 0) - n * Math.log(k));
      const p: Profile = counts.flatMap((c, j) => (c ? [{ ranking: perms[j], count: c }] : []));
      total += w;
      if (condorcetWinner(p) === null) none += w;
      return;
    }
    for (let c = 0; c <= left; c++) { counts[i] = c; go(i + 1, left - c); }
  };
  go(0, n);
  return none / total;
}

// ---- Chapter 8: losers, positional weights, single peaks, cycle odds, noise ------
// Added for the chapter on majority rule and cycles (zh/preference/08-majority.md)
// and the chapters after it. Nothing above this line changed.

// The option that loses its pairwise majority vote against every other one, or null.
export function condorcetLoser(p: Profile): number | null {
  const b = beats(p);
  const m = b.length;
  for (let x = 0; x < m; x++) {
    let loses = true;
    for (let y = 0; y < m; y++) if (y !== x && !b[y][x]) loses = false;
    if (loses && m > 1) return x;
  }
  return null;
}

// A positional (scoring) rule: a ballot gives weights[i] points to the option it
// ranks i-th. Borda's count is weights m-1, m-2, ..., 0; plurality is 1, 0, ..., 0.
export function positional(p: Profile, weights: number[]): Tally {
  const m = options(p);
  if (weights.length !== m) throw new Error(`need ${m} weights, one per rank`);
  const scores = Array<number>(m).fill(0);
  for (const g of p) g.ranking.forEach((o, i) => { scores[o] += g.count * weights[i]; });
  return { scores, winners: winnersOf(scores) };
}

// The strongly connected components of the strict majority relation, in an order
// where every option of an earlier component beats every option of a later one
// (ties between components are possible with an even number of voters). An option
// that lies on a majority cycle shares its component with the rest of the cycle.
export function majorityComponents(p: Profile): number[][] {
  const b = beats(p), m = b.length;
  // reach[x][y]: y can be reached from x along strict majority edges.
  const reach = b.map((row, x) => row.map((v, y) => v || x === y));
  for (let k = 0; k < m; k++) for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) if (reach[i][k] && reach[k][j]) reach[i][j] = true;
  const seen = Array<boolean>(m).fill(false);
  const comps: number[][] = [];
  for (let x = 0; x < m; x++) {
    if (seen[x]) continue;
    const c = [...Array(m).keys()].filter((y) => reach[x][y] && reach[y][x]);
    c.forEach((y) => { seen[y] = true; });
    comps.push(c);
  }
  // Order: a component that reaches another reaches strictly more options, so
  // sorting by the number of options reached puts it first.
  const reached = (c: number[]) => reach[c[0]].filter(Boolean).length;
  return comps.sort((c1, c2) => reached(c2) - reached(c1) || c1[0] - c2[0]);
}

// True when some majority cycle exists (of any length).
export function hasMajorityCycle(p: Profile): boolean {
  return majorityComponents(p).some((c) => c.length > 1);
}

// ---- Single-peaked preferences ------------------------------------------------------

// An axis lists the options from left to right. A ranking is single-peaked on it
// when no option x lies between two options y and z that the ranking both puts
// above x (no "valley" at x). Returns such an x (the leftmost), or null.
export function valleyOf(r: Ranking, axis: number[]): number | null {
  const rank = (o: number) => r.indexOf(o);
  for (let j = 1; j < axis.length - 1; j++) {
    const x = axis[j];
    const leftBetter = axis.slice(0, j).some((y) => rank(y) < rank(x));
    const rightBetter = axis.slice(j + 1).some((z) => rank(z) < rank(x));
    if (leftBetter && rightBetter) return x;
  }
  return null;
}

export function isSinglePeaked(p: Profile, axis: number[]): boolean {
  return p.every((g) => valleyOf(g.ranking, axis) === null);
}

// Every axis on which the profile is single-peaked, each counted once (an axis and
// its reverse are the same condition; the one listed starts with the smaller option).
export function singlePeakedAxes(p: Profile): number[][] {
  return permutations(options(p)).filter((a) => a[0] < a[a.length - 1] && isSinglePeaked(p, a));
}

// With an odd number of voters, the option at the median position on the axis
// among the voters' first choices (their peaks). Null for an even number of voters.
export function medianPeak(p: Profile, axis: number[]): number | null {
  const n = voters(p);
  if (n % 2 === 0) return null;
  const at = (o: number) => axis.indexOf(o);
  const peaks = expand(p).map((r) => at(r[0])).sort((a, b) => a - b);
  return axis[peaks[(n - 1) / 2]];
}

// A single-peaked ranking from an ideal point on a numeric scale: options closer
// to the ideal rank higher; at equal distance the one further left ranks higher.
export function rankingFromIdeal(ideal: number, positions: number[]): Ranking {
  return [...positions.keys()].sort((a, b) => Math.abs(positions[a] - ideal) - Math.abs(positions[b] - ideal) || positions[a] - positions[b]);
}

// ---- How often there is no Condorcet winner: an exact table -------------------------

// The probability that n voters with m options have no Condorcet winner (no option
// beats each other one by a strict majority), for every n from 0 to nMax, when each
// voter draws a ranking uniformly and independently from all m! rankings (the
// "impartial culture"). Exact up to rounding: by symmetry the answer is
// 1 - m * Pr(option 0 is the Condorcet winner), and Pr(option 0 wins) follows the
// counts c_j of voters who put option 0 above option j, voter by voter. A voter puts
// option 0 in each of the m places with probability 1/m, and given the place, the
// set of options below it is uniform among sets of that size. Counts are capped at
// floor(nMax/2) + 1 and kept sorted (the c_j are exchangeable), so the state space
// stays small. Index n of the result is the probability for n voters; with an even
// n, a tied pair also leaves no Condorcet winner.
export function noCondorcetWinnerTable(m: number, nMax: number): number[] {
  if (m < 2) throw new Error("need at least two options");
  const k = m - 1, cap = Math.floor(nMax / 2) + 1, B = cap + 1;
  const binom = (a: number, b: number) => { let r = 1; for (let i = 0; i < b; i++) r = (r * (a - i)) / (i + 1); return r; };
  const masks: number[][] = [], weights: number[] = [];
  for (let s = 0; s < 1 << k; s++) {
    const bits = [...Array(k).keys()].map((j) => (s >> j) & 1);
    masks.push(bits);
    weights.push(1 / m / binom(k, bits.reduce((a, b) => a + b, 0)));
  }
  const decode = (key: number, out: number[]) => { for (let j = k - 1; j >= 0; j--) { out[j] = key % B; key = Math.floor(key / B); } };
  let cur = new Map<number, number>([[0, 1]]);
  const table = [0];
  const c = Array<number>(k).fill(0), d = Array<number>(k).fill(0);
  for (let t = 1; t <= nMax; t++) {
    const next = new Map<number, number>();
    for (const [key, pr] of cur) {
      decode(key, c);
      for (let s = 0; s < masks.length; s++) {
        for (let j = 0; j < k; j++) d[j] = Math.min(cap, c[j] + masks[s][j]);
        // insertion sort, descending
        for (let a = 1; a < k; a++) { const v = d[a]; let b = a - 1; while (b >= 0 && d[b] < v) { d[b + 1] = d[b]; b--; } d[b + 1] = v; }
        let e = 0;
        for (let j = 0; j < k; j++) e = e * B + d[j];
        next.set(e, (next.get(e) ?? 0) + pr * weights[s]);
      }
    }
    cur = next;
    const need = Math.floor(t / 2) + 1;
    let win = 0;
    for (const [key, pr] of cur) { decode(key, c); if (c[k - 1] >= need) win += pr; } // sorted: the last is the smallest
    table.push(Math.max(0, 1 - m * win));
  }
  return table;
}

// ---- Condorcet's noise model: rankings as estimates ---------------------------------

// Kendall's tau distance: the number of pairs of options two rankings order differently.
export function kendall(a: Ranking, b: Ranking): number {
  const pos = (r: Ranking) => { const out: number[] = []; r.forEach((o, i) => { out[o] = i; }); return out; };
  const pa = pos(a), pb = pos(b);
  let d = 0;
  for (let x = 0; x < a.length; x++) for (let y = x + 1; y < a.length; y++) if ((pa[x] - pa[y]) * (pb[x] - pb[y]) < 0) d++;
  return d;
}

// The posterior probability of each ranking being the true one, given the profile,
// when every ranking is equally likely beforehand and each voter's ranking v arises
// from the true ranking u with probability proportional to phi^d(v, u), where d is
// Kendall's distance and phi = (1 - p) / p for a pairwise accuracy p > 1/2 (the
// Mallows model; Young's reading of Condorcet). For up to 7 options.
export function mallowsPosterior(p: Profile, phi: number): Array<{ ranking: Ranking; prob: number; disagreements: number }> {
  const pair = pairwise(p), m = pair.length;
  if (m > 7) throw new Error("mallowsPosterior tries every ranking: at most 7 options");
  const rows = permutations(m).map((r) => {
    let d = 0;
    for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) d += pair[r[j]][r[i]];
    return { ranking: r, disagreements: d };
  });
  const dMin = Math.min(...rows.map((r) => r.disagreements));
  const w = rows.map((r) => phi ** (r.disagreements - dMin));
  const z = w.reduce((a, b) => a + b, 0);
  return rows.map((r, i) => ({ ...r, prob: w[i] / z }));
}

// Under the same model, the probability that each option is first in the true ranking.
export function bestOptionPosterior(p: Profile, phi: number): number[] {
  const out = Array<number>(options(p)).fill(0);
  for (const r of mallowsPosterior(p, phi)) out[r.ranking[0]] += r.prob;
  return out;
}
