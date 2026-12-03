// Replicated data types that converge without agreement, for the bridge chapter on
// when agreement is not needed (zh/organization/24-no-agreement.md). Plain functions
// read by the text, the figures (src/figures/na-merge.ts, src/figures/na-invariant.ts)
// and the tests (test/crdt.test.ts). Nothing here draws.
//
// The counters follow Shapiro, Preguiça, Baquero and Zawirski, "A comprehensive study
// of Convergent and Commutative Replicated Data Types" (INRIA RR-7506, 2011):
// Specification 6 (G-Counter: a vector with one entry per replica, merge takes the
// entry-wise maximum, the value is the sum) and Specification 7 (PN-Counter: two such
// vectors, P for increments and N for decrements). Section 3.1.2 of the report gives
// the two naive counters kept here for contrast: a single integer merged by maximum
// converges but loses increments, and one merged by addition is not idempotent.
//
// The observed-remove set is the report's Specification 15 (op-based): every add tags
// its element with a unique value, and a remove deletes the tagged pairs its source
// replica has observed, so an add concurrent with a remove survives. The report leaves
// the state-based form as an exercise and suggests building it on U-Set; the form
// below is that construction, the book's: the payload is two grow-only sets of
// (element, tag) pairs, E for those added and R for those removed, merge is the union
// of each, and the value is the elements with a pair in E but not in R. The op-based
// form is here too, so the tests can check that both give the same set.
//
// Two invariants that a merge can break come last: a balance that must not go below
// zero (the report's section 3.1.4, and the threshold invariant of Bailis et al.,
// "Coordination Avoidance in Database Systems", PVLDB 2014, section 5.2), and unique
// record IDs (Bailis et al.'s {Stan:5} and {Mary:5}). So do the two examples of
// Hellerstein and Alvaro's "Keeping CALM" (2020): deadlock detection, whose output only
// grows as edges arrive, and garbage collection, whose output a later edge can retract.

export const NAMES = ["A", "B", "C"] as const;
const letter = (i: number) => NAMES[i].toLowerCase();

// ---- G-Counter (RR-7506, Specification 6) ----

export type GCounter = number[];
export const gInit = (n: number): GCounter => new Array(n).fill(0);
export const gInc = (s: GCounter, i: number): GCounter => s.map((v, k) => (k === i ? v + 1 : v));
export const gMerge = (x: GCounter, y: GCounter): GCounter => x.map((v, k) => Math.max(v, y[k]));
export const gValue = (s: GCounter): number => s.reduce((a, b) => a + b, 0);
export const gLeq = (x: GCounter, y: GCounter): boolean => x.every((v, k) => v <= y[k]);

// ---- PN-Counter (RR-7506, Specification 7) ----

export interface PNCounter { P: number[]; N: number[] }
export const pnInit = (n: number): PNCounter => ({ P: gInit(n), N: gInit(n) });
export const pnInc = (s: PNCounter, i: number): PNCounter => ({ P: gInc(s.P, i), N: s.N });
export const pnDec = (s: PNCounter, i: number): PNCounter => ({ P: s.P, N: gInc(s.N, i) });
export const pnMerge = (x: PNCounter, y: PNCounter): PNCounter => ({ P: gMerge(x.P, y.P), N: gMerge(x.N, y.N) });
export const pnValue = (s: PNCounter): number => gValue(s.P) - gValue(s.N);
export const pnLeq = (x: PNCounter, y: PNCounter): boolean => gLeq(x.P, y.P) && gLeq(x.N, y.N);

// ---- OR-Set, state-based (the book's construction on U-Set, after RR-7506 section 3.3.5) ----

// A pair is written "x:a1": element x, tag a1 (the first add that replica A originated).
export interface ORSet { E: string[]; R: string[] }
export const orInit = (): ORSet => ({ E: [], R: [] });
export const elemOf = (pair: string) => pair.slice(0, pair.indexOf(":"));
export const tagOf = (pair: string) => pair.slice(pair.indexOf(":") + 1);
const union = (x: string[], y: string[]) => [...new Set([...x, ...y])].sort();
export const orLive = (s: ORSet): string[] => s.E.filter((p) => !s.R.includes(p));
export const orLookup = (s: ORSet, e: string): boolean => orLive(s).some((p) => elemOf(p) === e);
// The tag of replica i's next add: its letter and one more than the adds it has
// originated, all of which are in its own E, since E only grows.
export const nextTag = (s: ORSet, i: number): string => `${letter(i)}${s.E.filter((p) => tagOf(p).startsWith(letter(i))).length + 1}`;
export const orAdd = (s: ORSet, i: number, e: string): ORSet => ({ E: union(s.E, [`${e}:${nextTag(s, i)}`]), R: s.R });
// Remove needs the element present at the source (Specification 15's precondition
// lookup(e)); it then removes the pairs of e observed there, and only those.
export function orRemove(s: ORSet, e: string): ORSet | null {
  if (!orLookup(s, e)) return null;
  return { E: s.E, R: union(s.R, orLive(s).filter((p) => elemOf(p) === e)) };
}
export const orMerge = (x: ORSet, y: ORSet): ORSet => ({ E: union(x.E, y.E), R: union(x.R, y.R) });
export const orValue = (s: ORSet): string[] => [...new Set(orLive(s).map(elemOf))].sort();
export const orLeq = (x: ORSet, y: ORSet): boolean => x.E.every((p) => y.E.includes(p)) && x.R.every((p) => y.R.includes(p));

// ---- OR-Set, op-based (RR-7506, Specification 15) ----

export type OrOp = { id: number; kind: "add"; pair: string } | { id: number; kind: "rmv"; pairs: string[] };
// Downstream: add inserts its pair; remove deletes the pairs it observed. The
// precondition, that each observed pair's add was delivered first, is causal delivery.
export function opApply(S: string[], op: OrOp): string[] {
  if (op.kind === "add") return union(S, [op.pair]);
  return S.filter((p) => !op.pairs.includes(p));
}

// ---- Two naive counters (RR-7506, section 3.1.2) ----

// One integer merged by maximum: a semilattice, so it converges, but two concurrent
// increments from 0 converge to 1. One merged by addition: not idempotent, so
// merging the same state twice counts it twice.
export const maxMerge = (x: number, y: number) => Math.max(x, y);
export const sumMerge = (x: number, y: number) => x + y;

// ---- The replicas the figure drives, and the tests replay ----

export type Kind = "g" | "pn" | "or" | "max" | "sum";
export type Payload = GCounter | PNCounter | ORSet | number;

export function init(kind: Kind, n: number): Payload {
  if (kind === "g") return gInit(n);
  if (kind === "pn") return pnInit(n);
  if (kind === "or") return orInit();
  return 0;
}
export function merge(kind: Kind, x: Payload, y: Payload): Payload {
  if (kind === "g") return gMerge(x as GCounter, y as GCounter);
  if (kind === "pn") return pnMerge(x as PNCounter, y as PNCounter);
  if (kind === "or") return orMerge(x as ORSet, y as ORSet);
  if (kind === "max") return maxMerge(x as number, y as number);
  return sumMerge(x as number, y as number);
}
export const same = (x: Payload, y: Payload) => JSON.stringify(x) === JSON.stringify(y);
export function value(kind: Kind, s: Payload): number | string[] {
  if (kind === "g") return gValue(s as GCounter);
  if (kind === "pn") return pnValue(s as PNCounter);
  if (kind === "or") return orValue(s as ORSet);
  return s as number;
}

// An update is "+" (increment), "-" (decrement), "+x" (add x) or "-x" (remove x).
// It returns null where the type has no such update or its precondition fails.
export function update(kind: Kind, s: Payload, i: number, u: string): Payload | null {
  if (kind === "or") {
    if (u.length !== 2) return null;
    return u[0] === "+" ? orAdd(s as ORSet, i, u[1]) : orRemove(s as ORSet, u[1]);
  }
  if (u === "+") {
    if (kind === "g") return gInc(s as GCounter, i);
    if (kind === "pn") return pnInc(s as PNCounter, i);
    return (s as number) + 1;
  }
  if (u === "-" && kind === "pn") return pnDec(s as PNCounter, i);
  return null;
}

// A log is a list of tokens: "A+" (an update at A), "A+x", "A-x", "A-", and "A<B"
// (A merges B's state into its own). Replaying it gives every replica's state and
// the set of updates it has delivered, numbered in the order they were made.
export const TOKEN = /^[ABC](?:[+-][xy]?|<[ABC])$/;
export const parse = (log: string) => log.split(/\s+/).filter(Boolean);

export interface Step { tok: string; ok: boolean; upd?: number }
export interface Frame { states: Payload[]; known: number[][]; steps: Step[] }

export function replay(kind: Kind, n: number, log: string): Frame {
  const states = Array.from({ length: n }, () => init(kind, n));
  const known: number[][] = Array.from({ length: n }, () => []);
  const steps: Step[] = [];
  let made = 0;
  for (const tok of parse(log)) {
    const i = NAMES.indexOf(tok[0] as "A");
    if (i < 0 || i >= n) { steps.push({ tok, ok: false }); continue; }
    if (tok[1] === "<") {
      const j = NAMES.indexOf(tok[2] as "A");
      if (j < 0 || j >= n || j === i) { steps.push({ tok, ok: false }); continue; }
      states[i] = merge(kind, states[i], states[j]);
      known[i] = [...new Set([...known[i], ...known[j]])].sort((a, b) => a - b);
      steps.push({ tok, ok: true });
      continue;
    }
    const next = update(kind, states[i], i, tok.slice(1));
    if (!next) { steps.push({ tok, ok: false }); continue; }
    states[i] = next;
    made += 1;
    known[i] = [...known[i], made];
    steps.push({ tok, ok: true, upd: made });
  }
  return { states, known, steps };
}

// Merging one integer by addition counts an increment once for every path by which
// it reaches a replica: twice when the same state is merged twice, and again when a
// replica's own increment comes back inside another replica's state. sumCounts keeps,
// for each replica, how many times each update is counted in its value (the value is
// their sum) and which replica made each update.
export interface SumCounts { per: Array<Map<number, number>>; origin: Map<number, number> }
export function sumCounts(n: number, log: string): SumCounts {
  const per = Array.from({ length: n }, () => new Map<number, number>());
  const origin = new Map<number, number>();
  const f = replay("sum", n, log);
  f.steps.forEach((s) => {
    if (!s.ok) return;
    const i = NAMES.indexOf(s.tok[0] as "A");
    if (s.tok[1] === "<") {
      const j = NAMES.indexOf(s.tok[2] as "A");
      const add = new Map(per[j]);
      add.forEach((c, u) => per[i].set(u, (per[i].get(u) ?? 0) + c));
      return;
    }
    per[i].set(s.upd!, (per[i].get(s.upd!) ?? 0) + 1);
    origin.set(s.upd!, i);
  });
  return { per, origin };
}

// Strong convergence as Shapiro et al. define it: replicas that have delivered the
// same updates have equivalent state. The pairs (i, j) with equal delivered sets but
// different states; empty for a CRDT.
export function violations(kind: Kind, f: Frame): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (let i = 0; i < f.states.length; i++) for (let j = i + 1; j < f.states.length; j++) {
    const sameKnown = f.known[i].join() === f.known[j].join();
    if (sameKnown && JSON.stringify(value(kind, f.states[i])) !== JSON.stringify(value(kind, f.states[j]))) out.push([i, j]);
  }
  return out;
}

// The chapter's worked examples, two replicas each. The figure opens on the OR-Set
// example before its merges; its snapshots merge in the two orders.
export const WORKED = {
  g: "A+ A+ B+ A<B B<A",
  pn: "A+ A+ B- A<B B<A",
  orUpdates: "A+x B<A A-x B+x",
  or: "A+x B<A A-x B+x A<B B<A",
  orOther: "A+x B<A A-x B+x B<A A<B",
  max: "A+ B+ A<B B<A",
  sum: "A+ B+ A<B A<B",
};
// The updates of each worked example before its merges: where the figure starts
// when the reader picks a type, so the merging is left to the reader.
export const WORKED_START: Record<Kind, string> = {
  g: "A+ A+ B+", pn: "A+ A+ B-", or: WORKED.orUpdates, max: "A+ B+", sum: "A+ B+",
};

// ---- Invariants under merge ----

// A balance kept in a PN-Counter, with the invariant value >= 0. A withdrawal is a
// decrement; the rule decides when a replica may make one:
//   local: when its own copy shows at least 1 (the guard RR-7506 shows is not enough);
//   own:   when the replica itself has deposited more than it has withdrawn,
//          P[g] - N[g] >= 1 (the local invariant the report says "may be too strong");
//   sync:  after exchanging states with every other replica, when the merged value
//          is at least 1; the withdrawal is then sent to the others at once. This is
//          coordination: it needs the others to answer.
export type Rule = "local" | "own" | "sync";

export interface BalanceStep { tok: string; ok: boolean; seen?: number; syncs?: number }
export interface BalanceFrame { states: PNCounter[]; steps: BalanceStep[]; syncs: number }

// Tokens: "A+" deposit at A, "A-" withdrawal at A, "A<B" A merges B. The log starts
// from the chapter's setup: one deposit at A, already merged everywhere.
export const BALANCE_SETUP = "A+ B<A";
export function replayBalance(n: number, rule: Rule, log: string): BalanceFrame {
  let states: PNCounter[] = Array.from({ length: n }, () => pnInit(n));
  const steps: BalanceStep[] = [];
  let syncs = 0;
  for (const tok of parse(log)) {
    const i = NAMES.indexOf(tok[0] as "A");
    if (i < 0 || i >= n) { steps.push({ tok, ok: false }); continue; }
    if (tok[1] === "<") {
      const j = NAMES.indexOf(tok[2] as "A");
      if (j < 0 || j >= n || j === i) { steps.push({ tok, ok: false }); continue; }
      states[i] = pnMerge(states[i], states[j]);
      steps.push({ tok, ok: true });
    } else if (tok === `${NAMES[i]}+`) {
      states[i] = pnInc(states[i], i);
      steps.push({ tok, ok: true });
    } else if (tok === `${NAMES[i]}-`) {
      if (rule === "sync") {
        const all = states.reduce(pnMerge);
        syncs += 1;
        if (pnValue(all) >= 1) {
          const after = pnDec(all, i);
          states = states.map(() => after);
          steps.push({ tok, ok: true, seen: pnValue(all), syncs: 1 });
        } else {
          states = states.map(() => all);
          steps.push({ tok, ok: false, seen: pnValue(all), syncs: 1 });
        }
        continue;
      }
      const seen = pnValue(states[i]);
      const allowed = rule === "local" ? seen >= 1 : states[i].P[i] - states[i].N[i] >= 1;
      if (allowed) states[i] = pnDec(states[i], i);
      steps.push({ tok, ok: allowed, seen });
    } else steps.push({ tok, ok: false });
  }
  return { states, steps, syncs };
}

// The report's counterexample: two replicas at 1 each withdraw once; each guard
// passes; the merged value is -1 whichever replica merges first.
export const NONNEG = { setup: BALANCE_SETUP, concurrent: "A- B-", merges: "A<B B<A" };

// Unique IDs (Bailis et al., section 5.1). The payload is a grow-only set of records
// "name:id", merged by union. A replica inserts the next name of its list with an ID
// chosen by the rule:
//   local: one more than the largest ID it can see (two replicas pick the same one);
//   own:   a number within its own part of the namespace, "A1", "B1" (their Claim 4);
//   sync:  one more than the largest ID after exchanging states with the others.
export const ID_NAMES = [["Stan", "Ann", "Eve"], ["Mary", "Bob", "Joe"], ["Lee", "Kim", "Uma"]];
export interface IdFrame { states: string[][]; steps: Array<{ tok: string; ok: boolean; rec?: string }>; syncs: number }
export const idOf = (rec: string) => rec.slice(rec.indexOf(":") + 1);
export function idsUnique(s: string[]): boolean {
  const ids = s.map(idOf);
  return new Set(ids).size === ids.length;
}
// The records that share an ID with another record.
export const clashes = (s: string[]) => s.filter((r) => s.some((q) => q !== r && idOf(q) === idOf(r)));

export function replayIds(n: number, rule: Rule, log: string): IdFrame {
  let states: string[][] = Array.from({ length: n }, () => []);
  const made = new Array(n).fill(0);
  const steps: IdFrame["steps"] = [];
  let syncs = 0;
  const maxId = (s: string[]) => s.reduce((m, r) => Math.max(m, Number(idOf(r)) || 0), 0);
  for (const tok of parse(log)) {
    const i = NAMES.indexOf(tok[0] as "A");
    if (i < 0 || i >= n) { steps.push({ tok, ok: false }); continue; }
    if (tok[1] === "<") {
      const j = NAMES.indexOf(tok[2] as "A");
      if (j < 0 || j >= n || j === i) { steps.push({ tok, ok: false }); continue; }
      states[i] = union(states[i], states[j]);
      steps.push({ tok, ok: true });
      continue;
    }
    if (tok !== `${NAMES[i]}+` || made[i] >= ID_NAMES[i].length) { steps.push({ tok, ok: false }); continue; }
    const name = ID_NAMES[i][made[i]];
    made[i] += 1;
    if (rule === "sync") {
      const all = states.reduce(union);
      syncs += 1;
      const rec = `${name}:${maxId(all) + 1}`;
      const after = union(all, [rec]);
      states = states.map(() => after);
      steps.push({ tok, ok: true, rec });
      continue;
    }
    const id = rule === "own" ? `${NAMES[i]}${states[i].filter((r) => idOf(r).startsWith(NAMES[i])).length + 1}` : String(maxId(states[i]) + 1);
    const rec = `${name}:${id}`;
    states[i] = union(states[i], [rec]);
    steps.push({ tok, ok: true, rec });
  }
  return { states, steps, syncs };
}
export const idMerge = union;

// ---- Hellerstein and Alvaro's two examples ----

// Edges "p>q": p waits for q (deadlock detection) or p references q (garbage
// collection). Deadlock detection outputs the nodes on a waits-for cycle; more edges
// can only add cycles, so the output only grows. Garbage collection outputs the
// objects not reachable from the root; a later edge can make one reachable again.
const reach = (edges: string[], from: string): Set<string> => {
  const seen = new Set<string>();
  const stack = edges.filter((e) => e.split(">")[0] === from).map((e) => e.split(">")[1]);
  while (stack.length) {
    const v = stack.pop()!;
    if (seen.has(v)) continue;
    seen.add(v);
    for (const e of edges) if (e.split(">")[0] === v) stack.push(e.split(">")[1]);
  }
  return seen;
};
export function deadlocked(edges: string[]): string[] {
  const nodes = [...new Set(edges.flatMap((e) => e.split(">")))];
  return nodes.filter((v) => reach(edges, v).has(v)).sort();
}
export function garbage(edges: string[], root: string, objects: string[]): string[] {
  const live = reach(edges, root);
  return objects.filter((o) => o !== root && !live.has(o)).sort();
}
// The chapter's CALM example: edges as they arrive at one node.
export const CALM = {
  waits: ["t1>t2", "t2>t3", "t3>t1", "t4>t1"],
  refs: ["root>a", "a>b", "c>d", "b>c"],
  objects: ["root", "a", "b", "c", "d"],
};
