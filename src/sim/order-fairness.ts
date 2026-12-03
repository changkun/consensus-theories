// Order fairness in state machine replication: the receive orders that link
// delays produce, the majority relation on them, and the grouping of a majority
// cycle into one block. Used by the bridge chapter's figures (of-cycle,
// of-blocks), its worked examples and its exercises. Nothing here draws.
//
// The model is the book's illustration, not a protocol. Clients send
// transactions 0, 1, 2, ... (shown as tx1, tx2, ...) at times 0, SEND_GAP,
// 2·SEND_GAP, ... to every node; the link from a transaction's sender to node i
// adds a delay from DELAYS. All nodes are correct and every node receives every
// transaction. A node's receive order sorts the transactions by arrival time.
// SEND_GAP and DELAYS are chosen so that two arrivals at one node never
// coincide for up to MAX_TX transactions (a test checks this), so every receive
// order is a strict ranking and src/sim/voting.ts tallies it unchanged.
//
// The ordering rule is the book's reduction of the graph rule of Kelkar,
// Zhang, Goldfeder and Juels (Aequitas, full version, Sections 5.1 and 6): with
// no faulty node (f = 0) and every node's order in use, their condition for an
// edge tx -> tx' becomes "at least γn nodes received tx before tx'". Strongly
// connected components of that graph become blocks, delivered in a topological
// order of the condensation. Where two blocks are not connected, Aequitas waits
// for a common descendant and compares descendant counts, with an a priori
// relation for ties; here all transactions are present at once and the block
// holding the lowest-numbered transaction goes first. Inside a block the
// transactions are listed by number, again a fixed rule and not a fairness one.

import { pairwise, type Profile, type Ranking } from "./voting.ts";

export const SEND_GAP = 10; // ms between consecutive sends
export const DELAYS = [25, 50, 75, 100] as const; // ms, the values a link may take
export const MAX_TX = 5;

// γ as a fraction num/den with 1/2 < γ ≤ 1. Comparisons stay in integers.
export interface Gamma { num: number; den: number }
export const TWO_THIRDS: Gamma = { num: 2, den: 3 };
export const ONE: Gamma = { num: 1, den: 1 };

export const txName = (t: number) => `tx${t + 1}`;
// Nodes are numbered from 1, so that letters stay the names of options (chapters 8 to 12).
export const nodeName = (i: number) => String(i + 1);
export const nodeLabel = (i: number, lang: "zh" | "en") => (lang === "zh" ? `节点 ${i + 1}` : `Node ${i + 1}`);

// delays[node][tx] in ms.
export type Delays = number[][];

// Kelkar et al.'s Example 4.2 receive orders (node 1: tx1,tx2,tx3; node 2: tx2,tx3,tx1;
// node 3: tx3,tx1,tx2) come out of these delays: every link 25 ms except tx1 to
// nodes 2 and 3 and tx2 to node 3.
export const CYCLIC: Delays = [
  [25, 25, 25],
  [50, 25, 25],
  [50, 50, 25],
];
// The same, with tx2 reaching node 3 25 ms sooner: node 3 now receives 2,3,1 and the
// majority relation is the order 2,3,1 with no cycle.
export const ACYCLIC: Delays = [
  [25, 25, 25],
  [50, 25, 25],
  [50, 25, 25],
];

export function arrivals(delays: Delays): number[][] {
  return delays.map((row) => row.map((d, t) => t * SEND_GAP + d));
}

// Each node's transactions sorted by arrival. Throws on a tie, which the
// model's constants rule out.
export function receiveOrders(delays: Delays): Ranking[] {
  return arrivals(delays).map((row) => {
    if (new Set(row).size !== row.length) throw new Error("two arrivals coincide");
    return row.map((a, t) => [a, t]).sort((x, y) => x[0] - y[0]).map(([, t]) => t);
  });
}

// One ballot per node, so that voting.ts counts the pairs.
export const profileOf = (orders: Ranking[]): Profile => orders.map((ranking) => ({ ranking, count: 1 }));

// before[a][b]: how many nodes received a before b.
export const before = (orders: Ranking[]): number[][] => pairwise(profileOf(orders));

// edge[a][b]: at least γn nodes received a before b. With γ > 1/2 at most one
// direction of a pair can hold.
export function edges(orders: Ranking[], g: Gamma): boolean[][] {
  if (!(2 * g.num > g.den && g.num <= g.den)) throw new Error("need 1/2 < γ ≤ 1");
  const n = orders.length, b = before(orders);
  return b.map((row, x) => row.map((c, y) => x !== y && c * g.den >= g.num * n));
}

// The least number of nodes that makes an edge: the smallest c with c ≥ γn.
export const threshold = (n: number, g: Gamma) => Math.ceil((g.num * n) / g.den);

// Strongly connected components (Tarjan). Each component lists its members in
// increasing order; components come in the order Tarjan finishes them.
export function scc(adj: boolean[][]): number[][] {
  const m = adj.length;
  const index = Array<number>(m).fill(-1), low = Array<number>(m).fill(0), on = Array<boolean>(m).fill(false);
  const stack: number[] = [], out: number[][] = [];
  let next = 0;
  const visit = (v: number) => {
    index[v] = low[v] = next++;
    stack.push(v); on[v] = true;
    for (let w = 0; w < m; w++) {
      if (!adj[v][w]) continue;
      if (index[w] < 0) { visit(w); low[v] = Math.min(low[v], low[w]); }
      else if (on[w]) low[v] = Math.min(low[v], index[w]);
    }
    if (low[v] === index[v]) {
      const c: number[] = [];
      let w: number;
      do { w = stack.pop()!; on[w] = false; c.push(w); } while (w !== v);
      out.push(c.sort((x, y) => x - y));
    }
  };
  for (let v = 0; v < m; v++) if (index[v] < 0) visit(v);
  return out;
}

// The blocks in delivery order: components of the graph, each delivered once
// no undelivered component has an edge into it; among those ready, the one
// with the lowest-numbered transaction first.
export function blocks(adj: boolean[][]): number[][] {
  const comps = scc(adj);
  const of = Array<number>(adj.length);
  comps.forEach((c, k) => c.forEach((t) => { of[t] = k; }));
  const done = Array<boolean>(comps.length).fill(false), out: number[][] = [];
  while (out.length < comps.length) {
    const ready = comps
      .map((c, k) => k)
      .filter((k) => !done[k] && !adj.some((row, x) => !done[of[x]] && of[x] !== k && comps[k].some((y) => row[y])));
    const k = ready.reduce((a, b) => (comps[a][0] < comps[b][0] ? a : b));
    done[k] = true;
    out.push(comps[k]);
  }
  return out;
}

export const flatten = (bs: number[][]) => bs.flat();

export interface Outcome {
  orders: Ranking[];
  before: number[][];
  edges: boolean[][];
  blocks: number[][];
  log: number[];
  cyclic: boolean; // some block has more than one transaction
}

export function outcome(orders: Ranking[], g: Gamma): Outcome {
  const e = edges(orders, g), bs = blocks(e);
  return { orders, before: before(orders), edges: e, blocks: bs, log: flatten(bs), cyclic: bs.some((b) => b.length > 1) };
}

export const fromDelays = (delays: Delays, g: Gamma) => outcome(receiveOrders(delays), g);

// Pairs (a, b) whose fairness condition holds (at least γn nodes received a
// before b), with the property each one asks of an output. Receive-order
// fairness: a is delivered before b. Block-order fairness: a is not delivered
// in a later block than b (Kelkar et al., Definitions 4.1 and 4.7, with every
// node correct and holding both transactions).
export function receiveFair(orders: Ranking[], g: Gamma, log: number[]): boolean {
  const e = edges(orders, g), pos = (t: number) => log.indexOf(t);
  return e.every((row, a) => row.every((v, b) => !v || pos(a) < pos(b)));
}
export function blockFair(orders: Ranking[], g: Gamma, bs: number[][]): boolean {
  const e = edges(orders, g), at = (t: number) => bs.findIndex((b) => b.includes(t));
  return e.every((row, a) => row.every((v, b) => !v || at(a) <= at(b)));
}

// Receive orders written as digit strings, one per node: "123 231 312".
export function parseOrders(s: string): Ranking[] {
  const rows = s.trim().split(/\s+/).map((tok) => [...tok].map((ch) => Number(ch) - 1));
  const m = rows[0]?.length ?? 0;
  for (const r of rows) {
    if (r.length !== m || new Set(r).size !== m || r.some((t) => !(t >= 0 && t < m))) throw new Error(`bad receive orders "${s}"`);
  }
  return rows;
}
export const formatOrders = (orders: Ranking[]) => orders.map((r) => r.map((t) => t + 1).join("")).join(" ");

// Five transactions at three nodes: tx1 first and tx5 last everywhere, and
// tx2, tx3, tx4 in a majority cycle. Constructed for the book.
export const FIVE = "12345 13425 14235";

// ---- Median timestamps -------------------------------------------------------

// The median of an odd number of timestamps.
export function median(xs: number[]): number {
  if (xs.length % 2 !== 1) throw new Error("odd count expected");
  return [...xs].sort((a, b) => a - b)[(xs.length - 1) / 2];
}

// The premise of ordering linearizability (Zhang et al., Section 3): every
// timestamp correct nodes gave the first command is lower than every one they
// gave the second.
export const linearizabilityPremise = (correct1: number[], correct2: number[]) => Math.max(...correct1) < Math.min(...correct2);

// Kelkar et al.'s strawman (Section 5): five nodes 1..5, node 5 faulty. Receive
// rounds of tx1 and tx2, first as received, then with node 5's two swapped.
export const KELKAR_ROUNDS = { tx1: [1, 1, 4, 4, 2], tx2: [2, 2, 5, 5, 3], faulty: 4 };
// Zhang et al.'s Pompē example (Section 4.3): n = 4, f ≤ 1, timestamps from
// nodes 1, 2, 3 (N1, N2, N3 in the paper), node 3 faulty.
export const POMPE_STAMPS = { c1: [0, 3, 3], c2: [1, 4, 2], faulty: 2 };
