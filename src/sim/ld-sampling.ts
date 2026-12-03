// Two leaderless ways to agree on one of two values by local, random contact,
// for the chapter on leaders: no process collects votes, and nobody is in
// charge. Pure functions; randomness comes from a generator the caller passes.
//
// The three-state approximate majority protocol of Angluin, Aspnes and
// Eisenstat ("A Simple Population Protocol for Fast Robust Approximate
// Majority", Distributed Computing 2008). Each of n agents holds x, y, or
// blank (written "e" here; the paper writes b, a letter the book keeps for
// ballots). In each step an ordered pair of distinct agents is drawn uniformly
// at random; the first is the initiator, the second the responder, and only
// the responder may change (the table in section 3 of the paper):
//
//                   responder
//                   x     e     y
//   initiator  x    x     x     e
//              e    x     e     y
//              y    e     y     y
//
// One unit of parallel time is n steps. The paper proves that from any
// configuration with some x or y the population reaches all-x or all-y in
// O(n log n) steps with high probability, and that the value it reaches is
// the initial majority with high probability when the initial margin is
// omega(sqrt(n) log n).
//
// Slush, the first protocol of the Avalanche family (Team Rocket et al.,
// arXiv 1906.08936, Figure 4): a node picks k other nodes uniformly at random,
// asks for their colors, and if at least alpha of the k answers name one
// color (alpha > floor(k/2)), it takes that color. The paper's nodes repeat
// this for m rounds and then accept their color; here a step is one query by
// one node, which the caller picks, and the run ends when all nodes agree.

export type Token = "x" | "y" | "e";

// The responder's new state when `a` initiates and `b` responds.
export function meet(a: Token, b: Token): Token {
  if (a === "e") return b;
  if (b === "e") return a;
  return a === b ? b : "e";
}

export interface Counts { x: number; y: number; e: number }
export const count = (ts: Token[]): Counts => ({
  x: ts.filter((t) => t === "x").length,
  y: ts.filter((t) => t === "y").length,
  e: ts.filter((t) => t === "e").length,
});

export const start = (x: number, y: number, e = 0): Token[] =>
  [...Array(x).fill("x"), ...Array(y).fill("y"), ...Array(e).fill("e")] as Token[];

// An ordered pair of distinct agents, uniformly at random (0-based).
export function pair(n: number, rnd: () => number): [number, number] {
  const i = Math.floor(rnd() * n);
  let j = Math.floor(rnd() * (n - 1));
  if (j >= i) j++;
  return [i, j];
}

export function interact(ts: Token[], i: number, j: number): Token[] {
  const out = [...ts];
  out[j] = meet(ts[i], ts[j]);
  return out;
}

export const settled = (c: Counts, n: number): "x" | "y" | null => (c.x === n ? "x" : c.y === n ? "y" : null);

// Steps until all-x or all-y (or the cap), working in counts only: the chance
// of each kind of meeting depends on the counts alone.
export function runAAE(x0: number, y0: number, rnd: () => number, cap = 1e8): { steps: number; winner: "x" | "y" | null } {
  const n = x0 + y0;
  let x = x0, y = y0, steps = 0;
  const pairs = n * (n - 1);
  while (x !== n && y !== n && steps < cap) {
    steps++;
    const e = n - x - y;
    // Draw the ordered pair by its kinds: initiator kind, then responder kind.
    let u = rnd() * pairs;
    const xy = x * y, xe = x * e, ye = y * e;
    if ((u -= xy) < 0) y--; // x meets y: y becomes blank
    else if ((u -= xy) < 0) x--; // y meets x: x becomes blank
    else if ((u -= xe) < 0) x++; // x meets blank
    else if ((u -= ye) < 0) y++; // y meets blank
    // every other meeting changes nothing
  }
  return { steps, winner: x === n ? "x" : y === n ? "y" : null };
}

// ---- Slush ------------------------------------------------------------------

export type Color = "x" | "y";

// k distinct nodes other than u, uniformly at random (0-based).
export function sample(n: number, u: number, k: number, rnd: () => number): number[] {
  const others = Array.from({ length: n }, (_, i) => i).filter((i) => i !== u);
  for (let i = 0; i < k; i++) {
    const j = i + Math.floor(rnd() * (others.length - i));
    [others[i], others[j]] = [others[j], others[i]];
  }
  return others.slice(0, k).sort((a, b) => a - b);
}

// Node u's color after it queries the nodes `peers`.
export function query(cs: Color[], u: number, peers: number[], alpha: number): Color {
  const xs = peers.filter((v) => cs[v] === "x").length;
  if (xs >= alpha) return "x";
  if (peers.length - xs >= alpha) return "y";
  return cs[u];
}

export function slushStep(cs: Color[], u: number, peers: number[], alpha: number): Color[] {
  const out = [...cs];
  out[u] = query(cs, u, peers, alpha);
  return out;
}

// Queries until every node has one color (or the cap), each by a node drawn
// uniformly at random.
export function runSlush(x0: number, y0: number, k: number, alpha: number, rnd: () => number, cap = 1e7): { steps: number; winner: Color | null } {
  if (!(alpha > Math.floor(k / 2) && alpha <= k)) throw new Error(`need floor(k/2) < alpha <= k (k = ${k}, alpha = ${alpha})`);
  const n = x0 + y0;
  let cs = [...Array(x0).fill("x"), ...Array(y0).fill("y")] as Color[];
  let x = x0, steps = 0;
  while (x !== 0 && x !== n && steps < cap) {
    steps++;
    const u = Math.floor(rnd() * n);
    const before = cs[u];
    cs = slushStep(cs, u, sample(n, u, k, rnd), alpha);
    if (cs[u] !== before) x += cs[u] === "x" ? 1 : -1;
  }
  return { steps, winner: x === n ? "x" : x === 0 ? "y" : null };
}

// ---- The chapter's worked example ------------------------------------------
//
// Five agents, three x and two y; meetings written initiator>responder with
// 1-based numbers. Agent 4 is blanked by an x, agent 2 by a y; an x restores 2,
// agent 5 is blanked, and two x's fill the two blanks: all x after 6 meetings.
export const WORKED = { x: 3, y: 2, log: "1>4 5>2 3>2 1>5 2>4 3>5" };

export function replay(ts0: Token[], log: string): Token[][] {
  const out = [ts0];
  let ts = ts0;
  for (const tok of log.split(/\s+/).filter(Boolean)) {
    const [i, j] = tok.split(">").map((s) => Number(s) - 1);
    ts = interact(ts, i, j);
    out.push(ts);
  }
  return out;
}
