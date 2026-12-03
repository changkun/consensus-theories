// The two generals (coordinated attack) problem, computed. Two parts: the
// figure, the chapter's example and its exercise read the first; the second
// is a check of the theorem in a small model, read only by the tests.
//
// 1. A handshake of k messages. Message 1 goes from A to B, message 2 from B
//    to A, and so on; each is sent only when the one before it has arrived.
//    Any message may be lost, so a run is fixed by the first message that is
//    lost (or by none being lost). The delay is known and the generals share a
//    clock: every message that arrives takes exactly one hour, and both decide
//    at an agreed hour after the last message would have arrived. General A
//    attacks if it has received at least `a` messages, B if at least `b`.
//
// 2. Every deterministic rule at once, in a small synchronous model: H rounds;
//    in each round each general sends the other everything it has received so
//    far, and each of the 2H messages may be lost. After the last round each
//    general decides from what it has received. A rule is a pair of functions
//    from a general's history to attack / stay. The requirements, after Halpern
//    and Moses's formulation ("Knowledge and Common Knowledge in a Distributed
//    Environment", JACM 1990, section 7):
//      N  in the run where every message is lost, neither attacks;
//      C  in every run, both attack or neither does;
//      L  in the run where no message is lost, both attack.
//    Two histories that occur in the same run must get the same decision
//    (by C), so a rule satisfying C is constant on each connected component of
//    the graph that joins A's and B's histories when they occur in one run.

export type Outcome = "both" | "neither" | "onlyA" | "onlyB";

export interface ChainRun {
  lost: number; // the first message lost, 1..k; 0 when none is
  sent: number; // messages sent
  delivered: number; // messages delivered: 1..delivered arrived
  aGot: number; // messages A received (the even-numbered ones that arrived)
  bGot: number; // messages B received (the odd-numbered ones)
  a: boolean; // A attacks
  b: boolean; // B attacks
  outcome: Outcome;
}

export const senderOf = (i: number) => (i % 2 === 1 ? "A" : "B");

export function chainRun(k: number, lost: number, a: number, b: number): ChainRun {
  const delivered = lost === 0 ? k : lost - 1;
  const sent = lost === 0 ? k : lost;
  let aGot = 0, bGot = 0;
  for (let i = 1; i <= delivered; i++) if (senderOf(i) === "A") bGot++; else aGot++;
  const atA = aGot >= a, atB = bGot >= b;
  const outcome: Outcome = atA && atB ? "both" : !atA && !atB ? "neither" : atA ? "onlyA" : "onlyB";
  return { lost, sent, delivered, aGot, bGot, a: atA, b: atB, outcome };
}

// Every run of the handshake: none lost, then first lost = 1, ..., k.
export function chainRuns(k: number, a: number, b: number): ChainRun[] {
  return Array.from({ length: k + 1 }, (_, j) => chainRun(k, j, a, b));
}

export interface Verdict {
  attacksWhenAllArrive: boolean; // L
  quietWhenNothingArrives: boolean; // N: the run in which message 1 is lost
  disagreements: number[]; // the runs (by first lost message) in which only one attacks
}

export function verdict(k: number, a: number, b: number): Verdict {
  const runs = chainRuns(k, a, b);
  const none = runs[0], first = runs[1];
  return {
    attacksWhenAllArrive: none.outcome === "both",
    quietWhenNothingArrives: first.outcome === "neither",
    disagreements: runs.filter((r) => r.outcome === "onlyA" || r.outcome === "onlyB").map((r) => r.lost),
  };
}

// The default rule of the figure: each general attacks once it has every
// message the handshake sends it.
export const fullRule = (k: number) => ({ a: Math.floor(k / 2), b: Math.ceil(k / 2) });

// ---- Every rule in the flooding model -------------------------------------

// A general's history is what it received in each round: "-" for nothing, or
// the other general's history at the start of that round, in brackets.
export interface FloodRun { lost: boolean[]; hA: string; hB: string }

// Message order in `lost`: round 1 A->B, round 1 B->A, round 2 A->B, ...
export function floodRun(H: number, lost: boolean[]): FloodRun {
  let hA: string[] = [], hB: string[] = [];
  for (let r = 0; r < H; r++) {
    const sA = hA.join(""), sB = hB.join("");
    const toB = lost[2 * r] ? "-" : `[${sA}]`;
    const toA = lost[2 * r + 1] ? "-" : `[${sB}]`;
    hA = [...hA, toA];
    hB = [...hB, toB];
  }
  return { lost, hA: hA.join(""), hB: hB.join("") };
}

export function floodRuns(H: number): FloodRun[] {
  const n = 2 * H;
  return Array.from({ length: 1 << n }, (_, mask) => floodRun(H, Array.from({ length: n }, (_, i) => Boolean(mask & (1 << i)))));
}

export interface FloodCensus {
  historiesA: string[];
  historiesB: string[];
  components: number; // connected components of the co-occurrence graph
  sameComponent: boolean; // the all-lost run and the no-loss run are in one component
}

export function floodCensus(H: number): FloodCensus {
  const runs = floodRuns(H);
  const hsA = [...new Set(runs.map((r) => r.hA))].sort();
  const hsB = [...new Set(runs.map((r) => r.hB))].sort();
  // Union-find over A's histories (0..) and B's histories (offset).
  const id = new Map<string, number>();
  hsA.forEach((h, i) => id.set(`A${h}`, i));
  hsB.forEach((h, i) => id.set(`B${h}`, hsA.length + i));
  const parent = Array.from({ length: hsA.length + hsB.length }, (_, i) => i);
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  for (const r of runs) parent[find(id.get(`A${r.hA}`)!)] = find(id.get(`B${r.hB}`)!);
  const roots = new Set(parent.map((_, i) => find(i)));
  const allLost = runs[runs.length - 1], noLoss = runs[0];
  return {
    historiesA: hsA,
    historiesB: hsB,
    components: roots.size,
    sameComponent: find(id.get(`A${allLost.hA}`)!) === find(id.get(`A${noLoss.hA}`)!),
  };
}

// Brute force over every pair of decision rules (feasible for H = 2): how many
// satisfy N and C, how many of those attack in some run, how many satisfy all three.
export function floodBruteForce(H: number): { rules: number; NC: number; NCattackSomewhere: number; NCL: number } {
  const runs = floodRuns(H);
  const { historiesA, historiesB } = floodCensus(H);
  const ia = new Map(historiesA.map((h, i) => [h, i]));
  const ib = new Map(historiesB.map((h, i) => [h, i]));
  const allLost = runs[runs.length - 1], noLoss = runs[0];
  let NC = 0, NCattack = 0, NCL = 0;
  const nA = 1 << historiesA.length, nB = 1 << historiesB.length;
  for (let fa = 0; fa < nA; fa++) {
    for (let fb = 0; fb < nB; fb++) {
      const A = (h: string) => Boolean(fa & (1 << ia.get(h)!));
      const B = (h: string) => Boolean(fb & (1 << ib.get(h)!));
      if (A(allLost.hA) || B(allLost.hB)) continue; // N
      if (!runs.every((r) => A(r.hA) === B(r.hB))) continue; // C
      NC++;
      if (runs.some((r) => A(r.hA))) NCattack++;
      if (A(noLoss.hA) && B(noLoss.hB)) NCL++;
    }
  }
  return { rules: nA * nB, NC, NCattackSomewhere: NCattack, NCL };
}
