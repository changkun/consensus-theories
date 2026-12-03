// Three tiny consensus protocols in the model of Fischer, Lynch and Paterson
// ("Impossibility of Distributed Consensus with One Faulty Process", JACM 1985,
// section 2), explored exhaustively. Nothing here draws.
//
// The model, as the paper has it. A configuration is the internal state of
// every process together with the message buffer. A step is an event (i, μ):
// process i receives message μ from the buffer, or receives nothing (μ = ∅),
// and depending on its state and on what it received it moves to a new state
// and sends finitely many messages. Processes are deterministic, so the event
// alone fixes the next configuration. A crash is not an event: a faulty process
// is one that the schedule stops giving steps to. Valence is defined over every
// configuration reachable by any schedule: C is 0-valent, 1-valent or bivalent
// when the decision values reachable from C are {0}, {1} or {0, 1}.
//
// Three processes, numbered 1 to 3, each with an input bit. Every process sends
// at most one message of each kind to each other process, so the buffer is a
// set, the null event changes a process only once (its first step), and every
// other step removes a message. The reachable graph is therefore finite and
// acyclic, and valence is computed exactly by memoized search.
//
//   own     On its first step a process votes for its own input and sends the
//           vote to the other two. It decides v once it holds two votes for v,
//           its own included.
//   first   On its first step a process sends its input, as a proposal, to the
//           other two. It votes for the first proposal it receives, and sends the
//           vote to the other two. It decides v once it holds two votes for v.
//   hasty   As first, but a process decides as soon as it holds two votes,
//           whatever they are: their common value, or 0 if they differ. It never
//           waits for a third process, and so it can break agreement.
//
// In own and first a value needs two of the three votes, and each process votes
// once, so at most one value can ever be decided: both protocols are partially
// correct in the paper's sense. Both can also be stopped by one crash at the
// right moment, which is what the theorem says of every partially correct
// protocol. hasty always decides, and pays for it with agreement.

export type Bit = 0 | 1;
export type ProtocolName = "own" | "first" | "hasty";
export const N = 3;

export interface Proc {
  started: boolean;
  vote: Bit | null;
  heard: Array<Bit | null>; // heard[j]: the vote received from process j + 1, if any
  decided: Bit | null;
}

export interface Msg {
  from: number; // 1-based
  to: number;
  kind: "prop" | "vote";
  v: Bit;
  seq: number; // when it was sent, for "the oldest message"; not part of the configuration's identity
}

export interface Config {
  inputs: Bit[];
  procs: Proc[];
  buf: Msg[];
  nextSeq: number;
}

// An event: process `at` takes a step, receiving the message `msg` (an index
// into the buffer's identity "from>to:kind") or nothing (msg null).
export interface Event { at: number; msg: string | null }

export const msgId = (m: Pick<Msg, "from" | "to" | "kind">) => `${m.from}>${m.to}:${m.kind}`;

export function initial(protocol: ProtocolName, inputs: Bit[]): Config {
  void protocol;
  return {
    inputs: [...inputs],
    procs: inputs.map(() => ({ started: false, vote: null, heard: Array(N).fill(null), decided: null })),
    buf: [],
    nextSeq: 1,
  };
}

function clone(c: Config): Config {
  return { inputs: c.inputs, procs: c.procs.map((p) => ({ ...p, heard: [...p.heard] })), buf: c.buf.map((m) => ({ ...m })), nextSeq: c.nextSeq };
}

function sendAll(c: Config, from: number, kind: Msg["kind"], v: Bit) {
  for (let to = 1; to <= N; to++) if (to !== from) c.buf.push({ from, to, kind, v, seq: c.nextSeq++ });
}

function votesHeld(p: Proc): Bit[] {
  const out: Bit[] = [];
  if (p.vote !== null) out.push(p.vote);
  for (const h of p.heard) if (h !== null) out.push(h);
  return out;
}

function maybeDecide(protocol: ProtocolName, p: Proc) {
  if (p.decided !== null) return;
  const held = votesHeld(p);
  if (protocol === "hasty") {
    if (held.length >= 2) p.decided = held[0] === held[1] ? held[0] : 0;
    return;
  }
  for (const v of [0, 1] as Bit[]) if (held.filter((x) => x === v).length >= 2) { p.decided = v; return; }
}

function castVote(protocol: ProtocolName, c: Config, i: number, v: Bit) {
  const p = c.procs[i - 1];
  p.vote = v;
  sendAll(c, i, "vote", v);
  maybeDecide(protocol, p);
}

// The events that change the configuration. The null event of a process that
// has already started changes nothing and is left out (it is a self-loop).
export function events(c: Config, stopped: number | null = null): Event[] {
  const out: Event[] = [];
  for (let i = 1; i <= N; i++) {
    if (i === stopped) continue;
    if (!c.procs[i - 1].started) out.push({ at: i, msg: null });
  }
  for (const m of [...c.buf].sort((x, y) => x.seq - y.seq)) if (m.to !== stopped) out.push({ at: m.to, msg: msgId(m) });
  return out;
}

export function apply(protocol: ProtocolName, prev: Config, e: Event): Config {
  const c = clone(prev);
  const p = c.procs[e.at - 1];
  if (e.msg === null) {
    if (p.started) return c;
    p.started = true;
    if (protocol === "own") castVote(protocol, c, e.at, c.inputs[e.at - 1]);
    else sendAll(c, e.at, "prop", c.inputs[e.at - 1]);
    return c;
  }
  const k = c.buf.findIndex((m) => msgId(m) === e.msg);
  if (k < 0 || c.buf[k].to !== e.at) throw new Error(`event ${e.at}/${e.msg}: no such message for this process`);
  const m = c.buf.splice(k, 1)[0];
  if (m.kind === "prop") {
    if (p.vote === null) castVote(protocol, c, e.at, m.v);
  } else {
    p.heard[m.from - 1] = m.v;
    maybeDecide(protocol, p);
  }
  return c;
}

// The configuration's identity: process states and the set of messages, not
// the order in which they were sent. Two schedules that reach the same states
// and the same buffer reach the same configuration.
export function key(c: Config): string {
  const ps = c.procs.map((p) => `${+p.started}${p.vote ?? "-"}${p.heard.map((h) => h ?? "-").join("")}${p.decided ?? "-"}`).join("|");
  const bs = c.buf.map((m) => `${msgId(m)}=${m.v}`).sort().join(",");
  return `${c.inputs.join("")}#${ps}#${bs}`;
}

export function decisionValues(c: Config): Bit[] {
  const s = new Set<Bit>();
  for (const p of c.procs) if (p.decided !== null) s.add(p.decided);
  return [...s].sort() as Bit[];
}

// What can still happen from a configuration. `values` are the decision values
// of the configurations reachable from it (the paper's V); `broken` says that
// some reachable configuration has two decision values, which a partially
// correct protocol never allows.
export interface Reach { values: Bit[]; broken: boolean }

export type Valence = "0" | "1" | "bivalent" | "none" | "broken";

export function valenceOf(r: Reach): Valence {
  if (r.broken) return "broken";
  if (r.values.length === 2) return "bivalent";
  if (r.values.length === 1) return r.values[0] === 0 ? "0" : "1";
  return "none";
}

// Reachability with memoization, one cache per protocol and per stopped
// process (null: every process may take steps, which is the paper's valence).
const caches = new Map<string, Map<string, Reach>>();

export function reach(protocol: ProtocolName, c: Config, stopped: number | null = null): Reach {
  const ck = `${protocol}/${stopped ?? "-"}`;
  let memo = caches.get(ck);
  if (!memo) { memo = new Map(); caches.set(ck, memo); }
  const go = (x: Config): Reach => {
    const k = key(x);
    const hit = memo!.get(k);
    if (hit) return hit;
    const here = decisionValues(x);
    let mask = here.reduce<number>((a, v) => a | (1 << v), 0);
    let broken = here.length > 1;
    for (const e of events(x, stopped)) {
      const r = go(apply(protocol, x, e));
      for (const v of r.values) mask |= 1 << v;
      broken ||= r.broken;
    }
    const out: Reach = { values: ([0, 1] as Bit[]).filter((v) => mask & (1 << v)), broken };
    memo!.set(k, out);
    return out;
  };
  return go(c);
}

export const valence = (protocol: ProtocolName, c: Config, stopped: number | null = null): Valence => valenceOf(reach(protocol, c, stopped));

// Every configuration reachable from c (every process may step), by key.
export function reachable(protocol: ProtocolName, c: Config): Map<string, Config> {
  const seen = new Map<string, Config>();
  const stack = [c];
  while (stack.length) {
    const x = stack.pop()!;
    const k = key(x);
    if (seen.has(k)) continue;
    seen.set(k, x);
    for (const e of events(x)) stack.push(apply(protocol, x, e));
  }
  return seen;
}

// A configuration is terminal for the processes other than `stopped` when
// each of them has taken its first step and no message to any of them is
// waiting. From there the run in which `stopped` never moves again and the
// others take only null steps forever is admissible in the paper's sense: at
// most one process (`stopped`) takes finitely many steps, and every message to
// the others has been received.
export function terminalFor(c: Config, stopped: number | null): boolean {
  return events(c, stopped).length === 0;
}

// An admissible run that never decides, if the protocol has one: a schedule to
// a configuration that is terminal for every process but `stopped` and has no
// decision value. null if every admissible run decides.
export function nonDeciding(protocol: ProtocolName, inputs: Bit[]): { stopped: number | null; config: Config } | null {
  const all = reachable(protocol, initial(protocol, inputs));
  for (const stopped of [null, 1, 2, 3]) {
    for (const c of all.values()) if (terminalFor(c, stopped) && decisionValues(c).length === 0) return { stopped, config: c };
  }
  return null;
}

// The processes whose steps are needed for any decision: with that process
// stopped, nothing can be decided any more, though something still could be
// if it moved. The other processes cannot tell whether it is slow or stopped.
export function needed(protocol: ProtocolName, c: Config): number[] {
  if (reach(protocol, c).values.length === 0 || decisionValues(c).length) return [];
  const out: number[] = [];
  for (let i = 1; i <= N; i++) if (reach(protocol, c, i).values.length === 0) out.push(i);
  return out;
}

// ---- Schedules in words ------------------------------------------------------
//
// One token per event: "s2" is process 2's first step (it receives nothing);
// "1>3p" delivers process 1's proposal to process 3; "2>1v" delivers process
// 2's vote to process 1.

export function eventToken(e: Event): string {
  if (e.msg === null) return `s${e.at}`;
  const [fromTo, kind] = e.msg.split(":");
  return `${fromTo}${kind === "prop" ? "p" : "v"}`;
}

export function tokenToEvent(tok: string): Event {
  if (tok[0] === "s") return { at: Number(tok.slice(1)), msg: null };
  const m = /^(\d)>(\d)([pv])$/.exec(tok);
  if (!m) throw new Error(`bad event token ${tok}`);
  return { at: Number(m[2]), msg: `${m[1]}>${m[2]}:${m[3] === "p" ? "prop" : "vote"}` };
}

export function runTokens(protocol: ProtocolName, inputs: Bit[], tokens: string[]): Config[] {
  const out = [initial(protocol, inputs)];
  for (const t of tokens) out.push(apply(protocol, out[out.length - 1], tokenToEvent(t)));
  return out;
}

// The initial configurations in an order in which neighbours differ in the
// input of one process (a Gray code), as in the proof of the paper's Lemma 2.
export const CHAIN: Bit[][] = [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1], [1, 0, 0]];

// The chapter's worked example: protocol first, inputs (0, 1, 1). Processes 1
// and 2 start and each votes for the other's proposal, so their votes split;
// they exchange votes; process 3 starts and its proposal reaches 1 and 2, who
// have already voted. Every event left belongs to process 3.
export const EXAMPLE = { protocol: "first" as ProtocolName, inputs: [0, 1, 1] as Bit[], tokens: ["s1", "s2", "2>1p", "1>2p", "2>1v", "1>2v", "s3", "3>1p", "3>2p"] };
