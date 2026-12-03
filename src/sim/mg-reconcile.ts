// The reconciliation of deliberation with aggregation in the chapter on the meanings
// of consensus (zh/organization/21-meanings.md, sec-mg-reconcile): Dryzek and List's
// farm-subsidy orderings with counts the book chose, the proximity to
// single-peakedness of List, Luskin, Fishkin and McLean, and the book's simplified
// "finding one's peak". Plain functions over the profiles of ./voting.ts.

import { cycle, isSinglePeaked, options, permutations, voters, type Profile, type Ranking } from "./voting.ts";

// Dryzek and List (2003, section 3.3.1): x subsidies for all farms, y for family farms
// only, z no subsidies. Agribusiness ranks x > z > y, family farmers y > x > z,
// taxpayers z > y > x. Here A = x, B = y, C = z. The orderings are theirs; three
// voters in each bloc is the book's choice, so that no bloc holds a majority and
// every two blocs do.
export const FARM = "3:ACB 3:BAC 3:CBA";
// The axis the three groups can agree on: how much is subsidized, from all farms
// through family farms to none.
export const FARM_AXIS: Ranking = [0, 1, 2];
export const FARM_LABELS = {
  zh: ["补贴所有农场", "只补贴家庭农场", "不补贴"],
  en: ["subsidies for all farms", "family farms only", "no subsidies"],
};

// The six strict orderings of three options, in a fixed order (ABC, ACB, BAC, BCA,
// CAB, CBA): the rows of the figure.
export const ORDERINGS: Ranking[] = permutations(3);

const key = (r: Ranking) => r.join(",");

// The counts of the six orderings, in the order of ORDERINGS.
export function counts(p: Profile): number[] {
  const out = ORDERINGS.map(() => 0);
  for (const g of p) out[ORDERINGS.findIndex((r) => key(r) === key(g.ranking))] += g.count;
  return out;
}

// A profile from counts over ORDERINGS, empty orderings left out.
export function fromCounts(c: number[]): Profile {
  return ORDERINGS.flatMap((ranking, i) => (c[i] > 0 ? [{ ranking: ranking.slice(), count: c[i] }] : []));
}

// One voter changes from ordering `from` to ordering `to` (indices into ORDERINGS).
// Unchanged when nobody holds `from`.
export function moveVoter(p: Profile, from: number, to: number): Profile {
  const c = counts(p);
  if (c[from] === 0 || from === to) return p;
  c[from] -= 1;
  c[to] += 1;
  return fromCounts(c);
}

// Proximity to single-peakedness (List et al. 2013, after Niemi 1969 and List 2001):
// S = m/n, where m is the size of the largest set of voters whose orderings are all
// single-peaked on one axis. `axes` lists every axis that reaches m, each counted
// once (an axis and its reverse are one condition).
export function proximity(p: Profile): { s: number; m: number; n: number; axes: Ranking[] } {
  const n = voters(p);
  const axes = permutations(options(p)).filter((a) => a[0] < a[a.length - 1]);
  const size = (a: Ranking) => p.reduce((s, g) => s + (isSinglePeaked([g], a) ? g.count : 0), 0);
  const m = Math.max(...axes.map(size));
  return { s: n ? m / n : 1, m, n, axes: axes.filter((a) => size(a) === m) };
}

// The book's simplification of "finding one's peak" once a group agrees on the axis:
// the voter keeps the first choice and walks outward from it along the axis, taking
// at each step whichever of the two next options (one on each side) the old ordering
// put higher. The result is single-peaked on the axis; an ordering that already was
// stays as it is.
export function findPeak(r: Ranking, axis: Ranking): Ranking {
  const pos = (o: number) => axis.indexOf(o);
  const rank = (o: number) => r.indexOf(o);
  let lo = pos(r[0]), hi = pos(r[0]);
  const out = [r[0]];
  while (out.length < r.length) {
    const left = lo > 0 ? axis[lo - 1] : null, right = hi < axis.length - 1 ? axis[hi + 1] : null;
    const takeLeft = right === null || (left !== null && rank(left) < rank(right));
    if (takeLeft) { out.push(left!); lo -= 1; } else { out.push(right!); hi += 1; }
  }
  return out;
}

// Every voter finds their peak on the axis.
export function deliberate(p: Profile, axis: Ranking): Profile {
  const c = ORDERINGS.map(() => 0);
  for (const g of p) c[ORDERINGS.findIndex((r) => key(r) === key(findPeak(g.ranking, axis)))] += g.count;
  return fromCounts(c);
}

// The fewest one-voter moves between orderings after which no majority cycle is
// left, by breadth-first search over the counts; null if none within `limit` moves.
export function fewestMovesToNoCycle(p: Profile, limit = 4): number | null {
  let frontier = [counts(p)];
  const seen = new Set([frontier[0].join(",")]);
  for (let d = 0; d <= limit; d++) {
    if (frontier.some((c) => cycle(fromCounts(c)) === null)) return d;
    const next: number[][] = [];
    for (const c of frontier) for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
      if (i === j || c[i] === 0) continue;
      const d2 = c.slice();
      d2[i] -= 1;
      d2[j] += 1;
      const k = d2.join(",");
      if (!seen.has(k)) { seen.add(k); next.push(d2); }
    }
    frontier = next;
  }
  return null;
}
