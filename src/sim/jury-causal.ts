// Which kind of independence a causal network supports: Dietrich and
// Spiekermann's four independence conditions for voters' opinions, and their
// Theorem 1 with its corollary, for the jury chapter (zh/truth/14-jury.md,
// section sec-jt-independence).
//
// A network has one state x (the fact the group wants to know), the opinions
// o1, o2, ... and other variables. Arrows are direct causal influence. A
// variable is a cause of another if a directed path leads from it to the
// other. A common cause is a cause of two or more opinions; a private cause, a
// cause of exactly one. The four conditions say the opinions are independent
//
//   UI  unconditionally,
//   SI  given the state x,
//   CI  given all common causes,
//   PI  given the problem: the state together with all common causes.
//
// Theorem 1 (assuming the probabilities satisfy the Markov condition of the
// network and no opinion causes another): CI holds; PI holds if the state is
// not a common effect of opinions or of private causes of different opinions.
// Corollary: SI holds if the state is the only common cause; UI holds if
// there is no common cause. These are sufficient conditions. To show what
// goes wrong without them, the module also puts numbers on each network
// (binary variables, a chosen conditional probability for each) and measures
// by enumeration how far the opinions, and the events that they are correct,
// are from independent under each conditioning.

export type Kind = "state" | "opinion" | "cause";
export interface CausalNode { id: string; kind: Kind }
export interface Network { id: string; nodes: CausalNode[]; edges: [string, string][] }

const node = (id: string, kind: Kind): CausalNode => ({ id, kind });
const X = node("x", "state"), O1 = node("o1", "opinion"), O2 = node("o2", "opinion");

// The networks of Dietrich and Spiekermann's Figures 1, 2, 3, 5, 6a and 6b
// (Figure 4 is left out), with two opinions each.
export const NETWORKS: Record<string, Network> = {
  // Fig. 1: the state is a direct cause of the opinions.
  fig1: { id: "fig1", nodes: [X, O1, O2], edges: [["x", "o1"], ["x", "o2"]] },
  // Fig. 2: a second direct common cause (their example: the weather).
  fig2: { id: "fig2", nodes: [X, node("c", "cause"), O1, O2], edges: [["x", "o1"], ["x", "o2"], ["c", "o1"], ["c", "o2"]] },
  // Fig. 3: the state acts on the opinions only through c (shared evidence).
  fig3: { id: "fig3", nodes: [X, node("c", "cause"), O1, O2], edges: [["x", "c"], ["c", "o1"], ["c", "o2"]] },
  // Fig. 5: c causes the state and the opinions; the state causes no opinion (their cyanide example).
  fig5: { id: "fig5", nodes: [node("c", "cause"), X, O1, O2], edges: [["c", "x"], ["c", "o1"], ["c", "o2"]] },
  // Fig. 6a: the opinions cause the state (a self-fulfilling prediction).
  fig6a: { id: "fig6a", nodes: [O1, O2, X], edges: [["o1", "x"], ["o2", "x"]] },
  // Fig. 6b: private causes of the opinions jointly cause the state (their meeting example).
  fig6b: { id: "fig6b", nodes: [node("c1", "cause"), node("c2", "cause"), O1, O2, X], edges: [["c1", "o1"], ["c1", "x"], ["c2", "o2"], ["c2", "x"]] },
};

const parents = (net: Network, id: string) => net.edges.filter(([, b]) => b === id).map(([a]) => a);
const children = (net: Network, id: string) => net.edges.filter(([a]) => a === id).map(([, b]) => b);

// All variables a directed path leads to from `id`.
export function effects(net: Network, id: string): Set<string> {
  const out = new Set<string>(), stack = [...children(net, id)];
  while (stack.length) {
    const v = stack.pop()!;
    if (out.has(v)) continue;
    out.add(v);
    stack.push(...children(net, v));
  }
  return out;
}

const opinions = (net: Network) => net.nodes.filter((n) => n.kind === "opinion").map((n) => n.id);

// Common causes: causes of two or more opinions.
export function commonCauses(net: Network): string[] {
  const os = opinions(net);
  return net.nodes.map((n) => n.id).filter((v) => [...effects(net, v)].filter((e) => os.includes(e)).length >= 2);
}

// The opinions a variable causes, when it causes exactly one: then it is that opinion's private cause.
function privateCauseOf(net: Network, v: string): string | null {
  const os = opinions(net).filter((o) => effects(net, v).has(o));
  return os.length === 1 ? os[0] : null;
}

// Whether the state is a common effect of opinions or of private causes of
// different opinions (Theorem 1 (b); their footnote 17 lists the three cases).
export function stateIsCommonEffect(net: Network): boolean {
  // Each variable that causes x stands for the opinion it is or privately causes.
  const stands = new Set<string>();
  for (const n of net.nodes) {
    if (!effects(net, n.id).has("x")) continue;
    if (n.kind === "opinion") stands.add(n.id);
    else {
      const o = privateCauseOf(net, n.id);
      if (o) stands.add(o);
    }
  }
  return stands.size >= 2;
}

export type Notion = "UI" | "SI" | "CI" | "PI";
export const NOTIONS: Notion[] = ["UI", "SI", "CI", "PI"];

// What Theorem 1 and its corollary guarantee for a network.
export function guaranteed(net: Network): Record<Notion, boolean> {
  const os = opinions(net);
  if (os.some((o) => [...effects(net, o)].some((e) => os.includes(e)))) throw new Error("an opinion causes another opinion");
  const cc = commonCauses(net);
  return {
    UI: cc.length === 0,
    SI: cc.length === 1 && cc[0] === "x",
    CI: true,
    PI: !stateIsCommonEffect(net),
  };
}

// The variables each notion conditions on.
export function conditioningSet(net: Network, notion: Notion): string[] {
  const cc = commonCauses(net);
  if (notion === "UI") return [];
  if (notion === "SI") return ["x"];
  if (notion === "CI") return cc;
  return [...new Set(["x", ...cc])];
}

// ---- Numbers on a network -------------------------------------------------------------

// The probability that a binary variable is 1, given its parents' values.
export type Cpt = (parentValues: Record<string, number>) => number;
export type Model = Record<string, Cpt>;

// The joint distribution over all binary variables, by the chain rule over a
// topological order (the Markov condition of the network).
export function joint(net: Network, model: Model): { assign: Record<string, number>; pr: number }[] {
  const order: string[] = [];
  const seen = new Set<string>();
  const visit = (v: string) => {
    if (seen.has(v)) return;
    seen.add(v);
    parents(net, v).forEach(visit);
    order.push(v);
  };
  net.nodes.forEach((n) => visit(n.id));
  const out: { assign: Record<string, number>; pr: number }[] = [];
  for (let mask = 0; mask < 1 << order.length; mask++) {
    const assign: Record<string, number> = {};
    order.forEach((v, i) => { assign[v] = (mask >> i) & 1; });
    let pr = 1;
    for (const v of order) {
      const pv: Record<string, number> = {};
      parents(net, v).forEach((u) => { pv[u] = assign[u]; });
      const p1 = model[v](pv);
      pr *= assign[v] ? p1 : 1 - p1;
    }
    out.push({ assign, pr });
  }
  return out;
}

// The largest gap, over the values of the conditioning variables that occur,
// between P(A and B | C) and P(A | C) P(B | C) for two events.
export function dependence(
  dist: { assign: Record<string, number>; pr: number }[], cond: string[],
  a: (s: Record<string, number>) => boolean, b: (s: Record<string, number>) => boolean,
): number {
  const groups = new Map<string, { pc: number; pa: number; pb: number; pab: number }>();
  for (const { assign, pr } of dist) {
    const key = cond.map((v) => assign[v]).join(",");
    const g = groups.get(key) ?? { pc: 0, pa: 0, pb: 0, pab: 0 };
    const A = a(assign), B = b(assign);
    g.pc += pr;
    if (A) g.pa += pr;
    if (B) g.pb += pr;
    if (A && B) g.pab += pr;
    groups.set(key, g);
  }
  let worst = 0;
  for (const g of groups.values()) {
    if (g.pc < 1e-15) continue;
    worst = Math.max(worst, Math.abs(g.pab / g.pc - (g.pa / g.pc) * (g.pb / g.pc)));
  }
  return worst;
}

// For each notion, how far the two opinions are from independent given that
// notion's conditioning set, and how far the events that they are correct
// (o_i = x) are.
export function measure(net: Network, model: Model): Record<Notion, { opinions: number; correct: number }> {
  const dist = joint(net, model);
  const o1 = (s: Record<string, number>) => s.o1 === 1, o2 = (s: Record<string, number>) => s.o2 === 1;
  const r1 = (s: Record<string, number>) => s.o1 === s.x, r2 = (s: Record<string, number>) => s.o2 === s.x;
  const out = {} as Record<Notion, { opinions: number; correct: number }>;
  for (const n of NOTIONS) {
    const c = conditioningSet(net, n);
    out[n] = { opinions: dependence(dist, c, o1, o2), correct: dependence(dist, c, r1, r2) };
  }
  return out;
}

// Generic numbers for each network: every variable is noisy, so a dependence
// the network allows shows up. A cause that pushes an opinion makes it more
// likely 1; the state follows its causes. In 6a the state is 1 exactly when
// both opinions are 1, Dietrich and Spiekermann's own example of
// independent opinions with dependent correctness.
const noisy = (p1: number, p0: number): Cpt => (pv) => (Object.values(pv).reduce((s, v) => s + v, 0) > 0 ? p1 : p0);
const sumTo = (table: number[]): Cpt => (pv) => table[Object.values(pv).reduce((s, v) => s + v, 0)];

export const EXAMPLE_MODELS: Record<string, Model> = {
  fig1: { x: () => 0.5, o1: noisy(0.8, 0.2), o2: noisy(0.8, 0.2) },
  fig2: { x: () => 0.5, c: () => 0.5, o1: sumTo([0.1, 0.5, 0.9]), o2: sumTo([0.1, 0.5, 0.9]) },
  fig3: { x: () => 0.5, c: noisy(0.85, 0.15), o1: noisy(0.8, 0.2), o2: noisy(0.8, 0.2) },
  fig5: { c: () => 0.5, x: noisy(0.8, 0.2), o1: noisy(0.85, 0.15), o2: noisy(0.85, 0.15) },
  fig6a: { o1: () => 0.5, o2: () => 0.5, x: (pv) => (pv.o1 === 1 && pv.o2 === 1 ? 1 : 0) },
  fig6b: { c1: () => 0.5, c2: () => 0.5, o1: noisy(0.85, 0.15), o2: noisy(0.85, 0.15), x: (pv) => (pv.c1 === 1 && pv.c2 === 1 ? 1 : 0) },
};
