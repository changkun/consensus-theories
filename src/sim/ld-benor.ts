// Ben-Or's randomized binary consensus for crash faults, as a pure state
// machine at the level of single messages, for the figures of the chapter on
// leaders and for its tests. The protocol is Figure 1 of Aguilera and Toueg,
// "Correctness Proof of Ben-Or's Randomized Consensus Algorithm" (Cornell
// TR98-1682, 1998), with the book's letters: n processes, at most f of them
// crash, n > 2f; the phase number is r.
//
//   x <- input; r <- 0
//   repeat:
//     r <- r + 1
//     send (R, r, x) to all
//     wait for (R, r, *) from n - f processes
//     if more than n/2 of them carry the same v: send (P, r, v) to all
//     else send (P, r, ?) to all
//     wait for (P, r, *) from n - f processes
//     if at least f + 1 of them carry the same v != ?: decide v
//     if at least one carries v != ?: x <- v, else x <- a fair coin
//
// "Send to all" includes the sender; its own message is an ordinary message
// the scheduler delivers like any other. A process takes the first n - f
// messages of a phase and tag in the order they are delivered, and ignores the
// rest. Messages of a later phase are kept until the process gets there. As in
// the report, a process never halts: after deciding it keeps running and keeps
// deciding the same value, so that the others are never left waiting.
//
// The scheduler is the caller. It picks which message to deliver next, and
// when a process crashes; a crash may cut the process's last broadcast short
// (some of its copies are never sent), which is how a broadcast of single
// sends fails. Coins come from a function the caller passes, so a run can be
// replayed with scripted coins or driven by a seeded generator.

export type Bit = 0 | 1;
export type Vote = Bit | "?";
export type Tag = "R" | "P";

export interface Msg {
  id: number;
  from: number; // 1-based process ids, as the text names them
  to: number;
  tag: Tag;
  r: number;
  v: Vote;
}

export interface Proc {
  id: number;
  up: boolean;
  input: Bit;
  x: Bit; // the current estimate
  r: number; // the current phase
  wait: Tag; // which message it waits for in phase r
  got: Record<string, Msg[]>; // received, by `${tag}${r}`, in delivery order
  decided: Bit | null; // the first value it decided
  decidedIn: number | null; // the phase of that first decision
  decisions: Array<{ r: number; v: Bit }>; // every decide(v) it executed
  coins: Array<{ r: number; v: Bit }>; // coins it flipped, by phase
  lastSent: number[]; // ids of its most recent broadcast
}

export interface Rules {
  // How many matching proposals a decision needs: f + 1 in the protocol; the
  // switched-off rule decides on a single one.
  decideOn: "f+1" | "one";
}
export const FULL: Rules = { decideOn: "f+1" };

// What a step changed, for the figures' captions.
export type Note =
  | { kind: "deliver"; m: Msg; stale: boolean; early: boolean }
  | { kind: "crash"; p: number; dropped: number }
  | { kind: "propose"; p: number; r: number; v: Vote; seen: Vote[] }
  | { kind: "end"; p: number; r: number; seen: Vote[]; decided: Bit | null; x: Bit; coin: boolean };

export interface World {
  n: number;
  f: number;
  procs: Proc[];
  net: Msg[]; // in flight
  nextId: number;
  notes: Note[]; // what the last step did
}

export type CoinFn = (p: number, r: number) => Bit;
export type Action = { t: "deliver"; m: number } | { t: "crash"; p: number; drop?: number[] };

const key = (tag: Tag, r: number) => `${tag}${r}`;

export function init(n: number, f: number, inputs: Bit[]): World {
  if (!(n > 2 * f)) throw new Error(`Ben-Or needs n > 2f (n = ${n}, f = ${f})`);
  if (inputs.length !== n) throw new Error("one input per process");
  const w: World = { n, f, procs: [], net: [], nextId: 1, notes: [] };
  for (let i = 1; i <= n; i++) {
    const x = inputs[i - 1];
    w.procs.push({ id: i, up: true, input: x, x, r: 1, wait: "R", got: {}, decided: null, decidedIn: null, decisions: [], coins: [], lastSent: [] });
  }
  for (const p of w.procs) broadcast(w, p, "R", 1, p.x);
  return w;
}

function clone(w: World): World {
  return {
    ...w,
    procs: w.procs.map((p) => ({
      ...p,
      got: Object.fromEntries(Object.entries(p.got).map(([k, v]) => [k, [...v]])),
      decisions: [...p.decisions],
      coins: [...p.coins],
      lastSent: [...p.lastSent],
    })),
    net: [...w.net],
    notes: [],
  };
}

function broadcast(w: World, p: Proc, tag: Tag, r: number, v: Vote) {
  p.lastSent = [];
  for (let to = 1; to <= w.n; to++) {
    const m: Msg = { id: w.nextId++, from: p.id, to, tag, r, v };
    w.net.push(m);
    p.lastSent.push(m.id);
  }
}

const decideThreshold = (w: World, rules: Rules) => (rules.decideOn === "one" ? 1 : w.f + 1);

// Run p forward while the message it waits for is there.
function advance(w: World, p: Proc, rules: Rules, coin: CoinFn) {
  const need = w.n - w.f;
  for (;;) {
    const got = (p.got[key(p.wait, p.r)] ?? []).slice(0, need);
    if (got.length < need) return;
    const seen = got.map((m) => m.v);
    if (p.wait === "R") {
      let v: Vote = "?";
      for (const b of [0, 1] as Bit[]) if (seen.filter((s) => s === b).length > w.n / 2) v = b;
      broadcast(w, p, "P", p.r, v);
      delete p.got[key("R", p.r)];
      p.wait = "P";
      w.notes.push({ kind: "propose", p: p.id, r: p.r, v, seen });
      continue;
    }
    let decided: Bit | null = null;
    for (const b of [0, 1] as Bit[]) if (seen.filter((s) => s === b).length >= decideThreshold(w, rules)) decided = b;
    if (decided !== null) {
      p.decisions.push({ r: p.r, v: decided });
      if (p.decided === null) { p.decided = decided; p.decidedIn = p.r; }
    }
    const firm = seen.find((s) => s !== "?");
    let flipped = false;
    if (firm !== undefined) p.x = firm as Bit;
    else { p.x = coin(p.id, p.r); p.coins.push({ r: p.r, v: p.x }); flipped = true; }
    w.notes.push({ kind: "end", p: p.id, r: p.r, seen, decided, x: p.x, coin: flipped });
    delete p.got[key("P", p.r)];
    p.r += 1;
    p.wait = "R";
    broadcast(w, p, "R", p.r, p.x);
  }
}

export const step = (w0: World, a: Action, rules: Rules, coin: CoinFn): World => apply(clone(w0), a, rules, coin);

// The step in place, for long runs.
function apply(w: World, a: Action, rules: Rules, coin: CoinFn): World {
  w.notes = [];
  if (a.t === "crash") {
    const p = w.procs[a.p - 1];
    if (!p || !p.up) throw new Error(`process ${a.p} is not up`);
    const drop = new Set((a.drop ?? []).filter((id) => p.lastSent.includes(id)));
    w.net = w.net.filter((m) => !drop.has(m.id));
    p.up = false;
    w.notes.push({ kind: "crash", p: p.id, dropped: drop.size });
    return w;
  }
  const i = w.net.findIndex((m) => m.id === a.m);
  if (i < 0) throw new Error(`message ${a.m} is not in flight`);
  const m = w.net[i];
  const p = w.procs[m.to - 1];
  if (!p.up) throw new Error(`process ${m.to} has crashed`);
  w.net.splice(i, 1);
  const stale = m.r < p.r || (m.r === p.r && m.tag === "R" && p.wait === "P");
  const early = m.r > p.r || (m.r === p.r && m.tag === "P" && p.wait === "R");
  // A stale message can no longer count for anything; it is not kept.
  if (!stale) (p.got[key(m.tag, m.r)] ??= []).push(m);
  w.notes.push({ kind: "deliver", m, stale, early });
  advance(w, p, rules, coin);
  return w;
}

export const deliverable = (w: World): Msg[] => w.net.filter((m) => w.procs[m.to - 1].up);
export const crashed = (w: World) => w.procs.filter((p) => !p.up).length;

// Every value any process decided, crashed ones included: uniform agreement
// asks that there be at most one.
export const decidedValues = (w: World): Bit[] =>
  [...new Set(w.procs.flatMap((p) => p.decisions.map((d) => d.v)))].sort() as Bit[];

export const allCorrectDecided = (w: World) => w.procs.every((p) => !p.up || p.decided !== null);

// ---- Schedulers -------------------------------------------------------------

export type Scheduler = (w: World) => Action | null;

// Content-blind: each message in flight to a live process is equally likely to
// go next; with probability crashP a live process crashes instead (while fewer
// than f have), losing a random part of its last broadcast.
export function randomScheduler(rnd: () => number, crashP = 0): Scheduler {
  return (w) => {
    if (crashP > 0 && crashed(w) < w.f && rnd() < crashP) {
      const live = w.procs.filter((p) => p.up);
      const p = live[Math.floor(rnd() * live.length)];
      const pending = new Set(w.net.map((m) => m.id));
      const drop = p.lastSent.filter((id) => pending.has(id) && rnd() < 0.5);
      return { t: "crash", p: p.id, drop };
    }
    const ms = deliverable(w);
    if (!ms.length) return null;
    return { t: "deliver", m: ms[Math.floor(rnd() * ms.length)].id };
  };
}

// The book's splitting scheduler (not from the literature). It reads message
// contents, crashes nobody, and only orders deliveries: it lets each process
// collect the reports of a phase in the order that keeps the two values as
// even as it can, so that if possible no process sees more than n/2 equal
// reports, every process proposes ?, and every process flips a coin. Messages
// a process does not wait for yet are held back; stale ones go any time.
// It shows how many phases an adversary that sees contents can force by
// ordering alone; a stronger adversary (crashes, partial adoption) can do
// at least as well, so its counts are a floor, not Ben-Or's worst case.
export const splitScheduler: Scheduler = (w) => {
  let best: { m: Msg; rank: number } | null = null;
  for (const m of deliverable(w)) {
    const p = w.procs[m.to - 1];
    let rank: number;
    if (m.r < p.r || (m.r === p.r && m.tag === "R" && p.wait === "P")) rank = 0; // stale
    else if (m.r === p.r && m.tag === p.wait) {
      // Deliver the value it has seen least of, ? first among proposals; a
      // copy that would give it a majority (or f + 1 equal proposals) only
      // when nothing else can go.
      const same = (p.got[key(m.tag, m.r)] ?? []).filter((g) => g.v === m.v).length;
      const tips = m.tag === "R" ? same + 1 > w.n / 2 : m.v !== "?" && same + 1 > w.f;
      rank = (tips ? 1e6 : 1) + (m.v === "?" ? 0 : 1 + same);
    } else rank = 1e9; // early: hold back
    if (!best || rank < best.rank || (rank === best.rank && m.id < best.m.id)) best = { m, rank };
  }
  return best ? { t: "deliver", m: best.m.id } : null;
};

export interface RunResult {
  w: World;
  steps: number;
  phases: number | null; // the phase in which the last correct process first decided
  values: Bit[];
}

export function run(w0: World, sched: Scheduler, rules: Rules, coin: CoinFn, maxSteps = 2000000): RunResult {
  const w = clone(w0);
  let steps = 0;
  while (!allCorrectDecided(w) && steps < maxSteps) {
    const a = sched(w);
    if (!a) break;
    apply(w, a, rules, coin);
    steps++;
  }
  const done = allCorrectDecided(w);
  const phases = done ? Math.max(...w.procs.filter((p) => p.up).map((p) => p.decidedIn!)) : null;
  return { w, steps, phases, values: decidedValues(w) };
}

// ---- The phase-level shortcut for the splitting scheduler -------------------
//
// With no crashes every process sees all n reports of a phase in some order.
// If the rarer value is carried by c of them, the splitting scheduler can keep
// every process below a majority exactly when c >= ceil(n/2) - f (it needs
// n - f reports with neither value above floor(n/2)). Then everyone flips a
// coin. Otherwise every process sees more than n/2 copies of the common value,
// proposes it, and decides it in that phase. The tests check this against the
// message-level run for every coin outcome of small n.

export const splitHolds = (n: number, f: number, ones: number) => Math.min(ones, n - ones) >= Math.ceil(n / 2) - f;

// The probability that a phase of fresh fair coins ends the run.
export function endChance(n: number, f: number): number {
  let q = 0, c = 1; // c = binomial(n, k)
  for (let k = 0; k <= n; k++) {
    if (!splitHolds(n, f, k)) q += c;
    c = (c * (n - k)) / (k + 1);
  }
  return q / 2 ** n;
}

// Phases until a decision when the inputs are split (the first phase cannot
// end the run) and every later phase starts from n fresh coins.
export const expectedPhasesSplit = (n: number, f: number) => 1 + 1 / endChance(n, f);

export function phasesSplit(n: number, f: number, inputs: Bit[], rnd: () => number, cap = 1e7): number {
  let ones = inputs.filter((b) => b === 1).length;
  for (let r = 1; r <= cap; r++) {
    if (!splitHolds(n, f, ones)) return r;
    ones = 0;
    for (let i = 0; i < n; i++) if (rnd() < 0.5) ones++;
  }
  return Infinity;
}

// ---- Scripted runs ----------------------------------------------------------
//
// A script names deliveries as `R1:2>3` (the report of phase 1 from process 2
// to process 3) or `P2:1>1`, and crashes as `x3`. Coins are a table
// `{ "2:1": 1 }` (process 2, phase 1, gives 1).

export function parseScript(w0: World, script: string, rules: Rules, coin: CoinFn): World[] {
  const ws = [w0];
  let w = w0;
  for (const tok of script.split(/\s+/).filter(Boolean)) {
    let a: Action;
    const crash = /^x(\d+)$/.exec(tok);
    if (crash) a = { t: "crash", p: Number(crash[1]) };
    else {
      const d = /^([RP])(\d+):(\d+)>(\d+)$/.exec(tok);
      if (!d) throw new Error(`bad token ${tok}`);
      const m = w.net.find((x) => x.tag === d[1] && x.r === Number(d[2]) && x.from === Number(d[3]) && x.to === Number(d[4]));
      if (!m) throw new Error(`${tok} is not in flight`);
      a = { t: "deliver", m: m.id };
    }
    w = step(w, a, rules, coin);
    ws.push(w);
  }
  return ws;
}

export const scriptedCoins = (table: Record<string, Bit>): CoinFn => (p, r) => {
  const v = table[`${p}:${r}`];
  if (v === undefined) throw new Error(`no coin scripted for process ${p} in phase ${r}`);
  return v;
};

// The chapter's worked run: n = 3, f = 1, inputs 0, 0, 1. In phase 1 only
// process 1 sees two equal reports; it proposes 0, the others propose ?.
// Process 1 then sees one 0 among its proposals and adopts 0; processes 2 and
// 3 see only ? and flip coins, which come up 1. In phase 2 processes 2 and 3
// propose 1 and everyone decides 1. With the decision rule cut to a single
// proposal, process 1 decides 0 in phase 1 on the same schedule, and the
// others still decide 1: two values.
export const WORKED = {
  n: 3,
  f: 1,
  inputs: [0, 0, 1] as Bit[],
  coins: { "2:1": 1, "3:1": 1 } as Record<string, Bit>,
  script: [
    "R1:1>1 R1:2>1", // 1 sees 0, 0: proposes 0
    "R1:2>2 R1:3>2", // 2 sees 0, 1: proposes ?
    "R1:3>3 R1:1>3", // 3 sees 1, 0: proposes ?
    "P1:1>1 P1:2>1", // 1 sees 0, ?: adopts 0 (one 0 is not f + 1 = 2)
    "P1:2>2 P1:3>2", // 2 sees ?, ?: coin 1
    "P1:3>3 P1:2>3", // 3 sees ?, ?: coin 1
    "R2:2>2 R2:3>2", // 2 sees 1, 1: proposes 1
    "R2:3>3 R2:2>3", // 3 sees 1, 1: proposes 1
    "R2:1>1 R2:2>1", // 1 sees 0, 1: proposes ?
    "P2:2>2 P2:3>2", // 2 sees 1, 1: decides 1
    "P2:3>3 P2:2>3", // 3 sees 1, 1: decides 1
    "P2:2>1 P2:3>1", // 1 sees 1, 1: decides 1
  ].join(" "),
};

export function workedRun(rules: Rules = FULL): World[] {
  const w0 = init(WORKED.n, WORKED.f, WORKED.inputs);
  return parseScript(w0, WORKED.script, rules, scriptedCoins(WORKED.coins));
}
