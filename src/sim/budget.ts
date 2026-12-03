// Participatory budgeting on approval ballots (chapter on allocation). Nothing
// here draws. Projects have integer costs, the budget is L, each voter approves
// a set of projects and counts each funded approved project as one unit of
// satisfaction. Arithmetic is exact (fractions from committees.ts).

import { type Ballot, type Frac, frac, add, sub, div, cmp, subsets } from "./committees.ts";

export interface Budget { costs: number[]; L: number; ballots: Ballot[] }

export const supporters = (b: Budget, c: number) => b.ballots.map((x, i) => (x.includes(c) ? i : -1)).filter((i) => i >= 0);
export const approvalCounts = (b: Budget) => b.costs.map((_, c) => supporters(b, c).length);
export const spent = (b: Budget, w: number[]) => w.reduce((s, c) => s + b.costs[c], 0);

// Greedy by approvals: take projects in decreasing order of approvals (ties to
// the earlier project), skip any that no longer fits, until none is left.
export interface GreedyStep { project: number; approvals: number; taken: boolean; left: number }
export function greedy(b: Budget): { funded: number[]; steps: GreedyStep[]; tie: boolean } {
  const cnt = approvalCounts(b);
  const order = cnt.map((_, c) => c).sort((x, y) => cnt[y] - cnt[x] || x - y);
  let left = b.L;
  const funded: number[] = [], steps: GreedyStep[] = [];
  let tie = false;
  for (let j = 0; j < order.length; j++) {
    const c = order[j];
    const taken = b.costs[c] <= left;
    if (taken) { left -= b.costs[c]; funded.push(c); }
    // A tie in approvals matters only if the two projects would not both be
    // taken (or both skipped) whichever came first; report any tie among
    // projects whose fate differs.
    steps.push({ project: c, approvals: cnt[c], taken, left });
  }
  for (let j = 0; j + 1 < steps.length; j++) {
    if (steps[j].approvals === steps[j + 1].approvals && steps[j].taken !== steps[j + 1].taken) tie = true;
  }
  return { funded, steps, tie };
}

// The Method of Equal Shares with approval utilities (Peters, Pierczyński and
// Skowron 2021, Definition 1 and its approval special case): every voter
// starts with L/n; a project is rho-affordable if its supporters, each paying
// rho or all they have left if that is less, cover its cost exactly; the
// project affordable for the smallest rho is funded, until none is affordable.
export interface MesStep { project: number; rho: Frac; pay: Frac[]; tie: boolean; rhos: (Frac | null)[] }

export function rhoFor(cost: Frac, money: Frac[]): Frac | null {
  // money: what each supporter has left. Smallest rho with sum min(m_i, rho) = cost.
  const ms = [...money].sort(cmp);
  let paid = frac(0);
  for (let j = 0; j < ms.length; j++) {
    const rest = ms.length - j;
    const rho = div(sub(cost, paid), frac(rest));
    if (cmp(rho, ms[j]) <= 0) return rho;
    paid = add(paid, ms[j]);
  }
  return null; // the supporters together cannot afford it
}

export function mes(b: Budget): { funded: number[]; steps: MesStep[]; money: Frac[]; tie: boolean } {
  const n = b.ballots.length;
  let money: Frac[] = b.ballots.map(() => frac(b.L, n));
  const funded: number[] = [], steps: MesStep[] = [];
  let tie = false;
  for (;;) {
    const rhos = b.costs.map((cost, c) => {
      if (funded.includes(c)) return null;
      const sup = supporters(b, c);
      return sup.length ? rhoFor(frac(cost), sup.map((i) => money[i])) : null;
    });
    let best = -1, stepTie = false;
    rhos.forEach((r, c) => {
      if (!r) return;
      if (best < 0) { best = c; return; }
      const x = cmp(r, rhos[best] as Frac);
      if (x < 0) { best = c; stepTie = false; } else if (x === 0) stepTie = true;
    });
    if (best < 0) break;
    const rho = rhos[best] as Frac;
    const pay = money.map((m, i) => (b.ballots[i].includes(best) ? (cmp(m, rho) < 0 ? m : rho) : frac(0)));
    money = money.map((m, i) => sub(m, pay[i]));
    funded.push(best);
    tie ||= stepTie;
    steps.push({ project: best, rho, pay, tie: stepTie, rhos });
  }
  return { funded, steps, money, tie };
}

// EJR for approval-based PB (Peters, Pierczyński and Skowron 2021, Definition
// 3): a group S is T-cohesive if |S|/n >= cost(T)/L and all of S approve all
// of T; then some voter in S must have at least |T| funded approved projects.
// The voters who approve all of T and have fewer than |T| funded approvals
// form the largest group that could break it, so checking them is exact.
export interface PbWitness { together: number[]; voters: number[] }
export function ejrWitnessPB(b: Budget, w: number[]): PbWitness | null {
  const n = b.ballots.length, m = b.costs.length;
  for (let size = 1; size <= m; size++) {
    for (const t of subsets(m, size)) {
      const voters = b.ballots.map((x, i) => (t.every((c) => x.includes(c)) && x.filter((c) => w.includes(c)).length < size ? i : -1)).filter((i) => i >= 0);
      if (voters.length && voters.length * b.L >= spent(b, t) * n) return { together: t, voters };
    }
  }
  return null;
}

export const share = (b: Budget) => frac(b.L, b.ballots.length);
export const total = (fs: Frac[]) => fs.reduce((s, x) => add(s, x), frac(0));

// The chapter's worked example, constructed for teaching: a week of 40 reviews,
// five batches of requests A-E costing 16, 13, 9, 8 and 4 reviews, and ten
// voters. Seven want the storage work (A, B, C); three want D and E.
export const EXAMPLE: Budget = {
  costs: [16, 13, 9, 8, 4],
  L: 40,
  ballots: [[0, 1, 2], [0, 1, 2], [0, 1, 2], [0, 1, 2], [0, 1, 2], [0, 1], [0], [3, 4], [3, 4], [3]],
};
