// Possible worlds and what agents know in them, for the chapter on conventions
// and common knowledge. Nothing here draws.
//
// A frame is a finite set of worlds, numbered 0..size-1, and for each agent a
// view: what the agent observes at each world. Two worlds with the same view
// are indistinguishable to that agent. A fact is a boolean per world.
//
//   K_i φ   holds at w  iff  φ holds at every world agent i cannot tell from w.
//   E φ     holds at w  iff  K_i φ holds at w for every agent i.
//   E^j φ   is E applied j times; E^0 φ = φ.
//   C φ     holds at w  iff  E^j φ holds at w for every j ≥ 1.
//
// Join two worlds by an edge when some agent cannot tell them apart. Then E^j φ
// holds at w iff φ holds at every world within j edges of w, and C φ holds at w
// iff φ holds at every world reachable from w at all. `depth` uses this: it is
// the largest j with E^j φ at w, found from the distance to the nearest world
// where φ fails. The tests check it against the definition for small frames.
//
// Three models are built on frames: the muddy children (Barwise's version, as
// Halpern and Moses tell it in section 2 of "Knowledge and Common Knowledge in
// a Distributed Environment"), the acknowledgement chain of the coordinated
// attack problem (their section 4), and the four-world example in Aumann's
// "Agreeing to Disagree" (1976). A last part solves the symmetric 2x2
// coordination game of the chapter's first section.

export type Fact = readonly boolean[];

export interface Frame {
  size: number;
  /** views[i][w]: what agent i observes at world w. */
  views: readonly (readonly number[])[];
}

/** Worlds agent i cannot tell from w, w included. */
export function cell(frame: Frame, i: number, w: number): number[] {
  const out: number[] = [];
  const v = frame.views[i][w];
  for (let u = 0; u < frame.size; u++) if (frame.views[i][u] === v) out.push(u);
  return out;
}

export function K(frame: Frame, i: number, phi: Fact): boolean[] {
  return Array.from({ length: frame.size }, (_, w) => cell(frame, i, w).every((u) => phi[u]));
}

export function E(frame: Frame, phi: Fact): boolean[] {
  const ks = frame.views.map((_, i) => K(frame, i, phi));
  return Array.from({ length: frame.size }, (_, w) => ks.every((k) => k[w]));
}

export function Ej(frame: Frame, phi: Fact, j: number): boolean[] {
  let cur: boolean[] = [...phi];
  for (let s = 0; s < j; s++) cur = E(frame, cur);
  return cur;
}

/** K_{seq[0]} K_{seq[1]} ... K_{seq[last]} φ, at every world. */
export function nested(frame: Frame, seq: readonly number[], phi: Fact): boolean[] {
  let cur: boolean[] = [...phi];
  for (let s = seq.length - 1; s >= 0; s--) cur = K(frame, seq[s], cur);
  return cur;
}

export interface Step {
  world: number;
  /** The agent who cannot tell this world from the previous one; -1 for the start. */
  agent: number;
}

/** Breadth-first search from w over the indistinguishability edges. */
export function reach(frame: Frame, w: number): { dist: number[]; prev: Step[] } {
  const dist = new Array<number>(frame.size).fill(Infinity);
  const prev: Step[] = Array.from({ length: frame.size }, () => ({ world: -1, agent: -1 }));
  dist[w] = 0;
  const queue = [w];
  for (let h = 0; h < queue.length; h++) {
    const u = queue[h];
    frame.views.forEach((_, i) => {
      for (const x of cell(frame, i, u)) {
        if (dist[x] !== Infinity) continue;
        dist[x] = dist[u] + 1;
        prev[x] = { world: u, agent: i };
        queue.push(x);
      }
    });
  }
  return { dist, prev };
}

/**
 * The largest j such that E^j φ holds at w: -1 if φ itself fails at w,
 * Infinity if φ is common knowledge at w.
 */
export function depth(frame: Frame, phi: Fact, w: number): number {
  const { dist } = reach(frame, w);
  let nearest = Infinity;
  for (let u = 0; u < frame.size; u++) if (!phi[u]) nearest = Math.min(nearest, dist[u]);
  return nearest - 1;
}

export function common(frame: Frame, phi: Fact, w: number): boolean {
  return depth(frame, phi, w) === Infinity;
}

/**
 * A shortest chain of worlds from w to a world where φ fails, each world
 * indistinguishable from the one before to the agent named on it. Empty when
 * φ is common knowledge at w.
 */
export function chainToFailure(frame: Frame, phi: Fact, w: number): Step[] {
  const { dist, prev } = reach(frame, w);
  let target = -1;
  for (let u = 0; u < frame.size; u++) if (!phi[u] && (target < 0 || dist[u] < dist[target])) target = u;
  if (target < 0 || dist[target] === Infinity) return [];
  const path: Step[] = [];
  for (let u = target; u !== w; u = prev[u].world) path.push({ world: u, agent: prev[u].agent });
  path.push({ world: w, agent: -1 });
  return path.reverse();
}

// ---------------------------------------------------------------------------
// The muddy children.
//
// n children; world w is a bit mask, bit i set when child i has mud on the
// forehead. Child i sees every forehead but its own, so it cannot tell w from
// w with bit i flipped. The father may announce "at least t of you have mud"
// (the puzzle's announcement is t = 1; t = 0 means he says nothing), which is
// public: every world with fewer than t muddy children is ruled out, and every
// child knows that every child has ruled it out. Then he asks, round after
// round, "can any of you prove you have mud on your head?" A child answers yes
// exactly when it knows it is muddy. The answers are public too, so after each
// round the worlds in which the children would have answered differently are
// ruled out. The set of worlds still in play is what is common knowledge.

export const popcount = (w: number): number => {
  let c = 0;
  for (let x = w; x; x &= x - 1) c++;
  return c;
};

export function muddyFrame(n: number): Frame {
  const size = 1 << n;
  return {
    size,
    views: Array.from({ length: n }, (_, i) => Array.from({ length: size }, (_, w) => w & ~(1 << i))),
  };
}

/** The fact "at least t children have mud", per world. */
export function atLeast(n: number, t: number): boolean[] {
  return Array.from({ length: 1 << n }, (_, w) => popcount(w) >= t);
}

/** Each child's answer at world w, when the worlds in `live` are still in play. */
export function answersAt(n: number, live: readonly number[], w: number): boolean[] {
  const inPlay = new Set(live);
  return Array.from({ length: n }, (_, i) => {
    const bit = 1 << i;
    // Child i considers w and w with its own bit flipped, if still in play.
    const other = w ^ bit;
    const worlds = [w, ...(inPlay.has(other) ? [other] : [])];
    return worlds.every((u) => (u & bit) !== 0);
  });
}

export interface MuddyRound {
  /** 0 is the moment after the announcement, before the first question. */
  round: number;
  /** Worlds still in play after this round's answers. */
  live: number[];
  /** This round's answers in the actual world; null for round 0. */
  answers: boolean[] | null;
}

export interface MuddyRun {
  n: number;
  actual: number;
  threshold: number;
  rounds: MuddyRound[];
  /** The round in which some child first answers yes, or null. */
  yesRound: number | null;
  /** True when a round of answers ruled nothing out: every later round repeats it. */
  stalled: boolean;
}

export function muddy(n: number, actual: number, threshold: number): MuddyRun {
  if (popcount(actual) < threshold) throw new Error("the father's announcement must be true");
  let live: number[] = [];
  for (let w = 0; w < 1 << n; w++) if (popcount(w) >= threshold) live.push(w);
  const rounds: MuddyRound[] = [{ round: 0, live, answers: null }];
  let yesRound: number | null = null;
  let stalled = false;
  for (let round = 1; round <= (1 << n) + 1; round++) {
    const answers = answersAt(n, live, actual);
    const key = answers.join();
    const next = live.filter((w) => answersAt(n, live, w).join() === key);
    rounds.push({ round, live: next, answers });
    if (answers.some((a) => a)) {
      yesRound = round;
      break;
    }
    if (next.length === live.length) {
      stalled = true;
      break;
    }
    live = next;
  }
  return { n, actual, threshold, rounds, yesRound, stalled };
}

// ---------------------------------------------------------------------------
// The acknowledgement chain of the coordinated attack problem.
//
// General A proposes to attack at dawn and sends B a messenger saying so
// (message 1). Whoever receives a message sends a messenger back to confirm it: B sends
// message 2, A message 3, and so on, odd messages from A to B, even ones from
// B to A. A messenger may be lost, and nobody learns of a loss; after a loss
// nothing more is sent, since each message answers the one before. Here the
// exchange is cut off after `max` messages so the frame is finite.
//
// World 0: A has not proposed an attack, and sends nothing. World d + 1: A has
// proposed it, and exactly the first d messages arrived (d = 0..max). A observes
// whether it proposed and how many messages it received, floor(d / 2); B
// observes how many it received, ceil(d / 2), and in world 0 it received none.

export const AGENT_A = 0;
export const AGENT_B = 1;

export function ackFrame(max: number): Frame {
  const size = max + 2;
  const a = Array.from({ length: size }, (_, w) => (w === 0 ? -1 : Math.floor((w - 1) / 2)));
  const b = Array.from({ length: size }, (_, w) => (w === 0 ? 0 : Math.ceil((w - 1) / 2)));
  return { size, views: [a, b] };
}

/** The world in which A proposed and exactly d messages arrived. */
export const ackWorld = (d: number): number => d + 1;

/** The fact "A has proposed to attack at dawn". */
export function proposedFact(max: number): boolean[] {
  return Array.from({ length: max + 2 }, (_, w) => w !== 0);
}

/** The agents of the j-th rung of the ladder: K_B φ, K_A K_B φ, K_B K_A K_B φ, ... */
export function rung(j: number): number[] {
  return Array.from({ length: j }, (_, s) => ((j - 1 - s) % 2 === 0 ? AGENT_B : AGENT_A));
}

/** Which rungs 1..max+1 hold after d delivered messages. */
export function ladder(max: number, d: number): boolean[] {
  const frame = ackFrame(max);
  const phi = proposedFact(max);
  return Array.from({ length: max + 1 }, (_, s) => nested(frame, rung(s + 1), phi)[ackWorld(d)]);
}

// ---------------------------------------------------------------------------
// Agreeing to disagree.
//
// Two people share a prior over finitely many worlds; each has a partition of
// the worlds and learns which cell holds the true world. A person's posterior
// for an event is the prior of the event within that cell. Aumann's theorem:
// if the two posteriors for an event are common knowledge at a world, they are
// equal. With partitions as views, common knowledge at w means: true on the
// whole component of w (Aumann's "meet").

export interface Partitioned {
  /** The prior of each world, one for everybody. */
  prior: readonly number[];
  /** parts[i][w]: the index of the cell of person i that contains w. */
  parts: readonly (readonly number[])[];
}

export const asFrame = (m: Partitioned): Frame => ({ size: m.prior.length, views: m.parts });

export function posterior(m: Partitioned, i: number, event: Fact, w: number, prior = m.prior): number {
  let inCell = 0;
  let both = 0;
  for (const u of cell(asFrame(m), i, w)) {
    inCell += prior[u];
    if (event[u]) both += prior[u];
  }
  return both / inCell;
}

/** Is "person i's posterior for the event equals its value at w" common knowledge at w? */
export function posteriorCommon(m: Partitioned, i: number, event: Fact, w: number, prior = m.prior): boolean {
  const q = posterior(m, i, event, w, prior);
  const same = Array.from({ length: m.prior.length }, (_, u) => Math.abs(posterior(m, i, event, u, prior) - q) < 1e-12);
  return common(asFrame(m), same, w);
}

/**
 * Aumann's example: four equally likely worlds α, β, γ, δ (0..3); person 1
 * has cells {α, β} and {γ, δ}, person 2 has {α, β, γ} and {δ}; the event is
 * {α, δ} and the true world is α.
 */
export const AUMANN: Partitioned = {
  prior: [1 / 4, 1 / 4, 1 / 4, 1 / 4],
  parts: [
    [0, 0, 1, 1],
    [0, 0, 0, 1],
  ],
};
export const AUMANN_EVENT: Fact = [true, false, false, true];

// ---------------------------------------------------------------------------
// The symmetric 2x2 coordination game.
//
// Two players each pick X or Y. Both X: each gets x. Both Y: each gets y.
// Different picks: each gets z. A mixed strategy is the probability s of
// picking X. Against s, picking X earns s x + (1 - s) z and picking Y earns
// s z + (1 - s) y; the difference is linear in s, from z - y at s = 0 to
// x - z at s = 1.

export interface Game {
  x: number;
  y: number;
  z: number;
}

export type Pick = "X" | "Y";

export function payoff(g: Game, mine: Pick, theirs: Pick): number {
  if (mine !== theirs) return g.z;
  return mine === "X" ? g.x : g.y;
}

/** Advantage of X over Y against an opponent who picks X with probability s. */
export const advantage = (g: Game, s: number): number => s * (g.x - g.z) + (1 - s) * (g.z - g.y);

/** Pure strategy pairs (row, column) from which neither player gains by switching alone. */
export function pureEquilibria(g: Game): [Pick, Pick][] {
  const picks: Pick[] = ["X", "Y"];
  const out: [Pick, Pick][] = [];
  for (const r of picks)
    for (const c of picks) {
      const rOther: Pick = r === "X" ? "Y" : "X";
      const cOther: Pick = c === "X" ? "Y" : "X";
      if (payoff(g, r, c) >= payoff(g, rOther, c) && payoff(g, c, r) >= payoff(g, cOther, r)) out.push([r, c]);
    }
  return out;
}

/**
 * The probability s strictly between 0 and 1 that makes the other player
 * indifferent, if there is exactly one; null otherwise. When both players use
 * it, the pair is the mixed equilibrium. When x = y = z every s works, and
 * the function returns null; `indifferentEverywhere` says so.
 */
export function mixedEquilibrium(g: Game): number | null {
  const a = g.x - g.z;
  const c = g.y - g.z;
  if (a + c === 0) return null;
  const s = c / (a + c);
  return s > 0 && s < 1 ? s : null;
}

export const indifferentEverywhere = (g: Game): boolean => g.x === g.z && g.y === g.z;

/** Probability that the two players pick the same place when both pick X with probability s. */
export const meetProbability = (s: number): number => s * s + (1 - s) * (1 - s);

/** Expected payoff of each player when both pick X with probability s. */
export const expectedPayoff = (g: Game, s: number): number =>
  s * s * g.x + (1 - s) * (1 - s) * g.y + 2 * s * (1 - s) * g.z;

/**
 * The best-response set of one player as a polyline in the unit square, with
 * the opponent's probability s on the first axis and the player's probability
 * of X on the second. A vertical piece sits where the player is indifferent.
 * Returns null when the player is indifferent everywhere.
 */
export function bestResponse(g: Game): [number, number][] | null {
  const d0 = g.z - g.y;
  const d1 = g.x - g.z;
  if (d0 === 0 && d1 === 0) return null;
  const at = (d: number): number => (d > 0 ? 1 : 0);
  if (Math.sign(d0) === Math.sign(d1) || d0 === 0 || d1 === 0) {
    // No sign change strictly inside: a horizontal line, with a vertical piece at an end where
    // the advantage is zero.
    const level = at(d0 !== 0 ? d0 : d1);
    const pts: [number, number][] = [];
    if (d0 === 0) pts.push([0, 1 - level]);
    pts.push([0, level], [1, level]);
    if (d1 === 0) pts.push([1, 1 - level]);
    return pts;
  }
  const s = d0 / (d0 - d1);
  return [
    [0, at(d0)],
    [s, at(d0)],
    [s, at(d1)],
    [1, at(d1)],
  ];
}
