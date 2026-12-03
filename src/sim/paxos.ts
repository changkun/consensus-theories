// Single-decree Paxos as a pure state machine, for the figures of the Paxos
// chapter and for its tests. Nothing here draws: a World is the state of every
// process and every message in flight, and `step` returns the World after one
// action. Messages are delivered one at a time, in the order the caller picks,
// and may be dropped; processes may crash. That is the asynchronous crash
// model of the chapter, with the adversary's choices handed to the caller.
//
// The protocol is the one of Lamport's "Paxos Made Simple" (2001), section 2:
//
//   Phase 1  A proposer picks a number n and sends prepare(n) to the acceptors.
//            An acceptor that has promised nothing higher promises n: it will
//            accept no proposal numbered below n, and it reports the proposal
//            of the highest number it has accepted, if any.
//   Phase 2  With promises from a majority, the proposer sends accept(n, v),
//            where v is the value of the highest-numbered proposal among the
//            reports, or its own value if there was none. An acceptor accepts
//            it unless it has promised a higher number, and accepting n counts
//            as promising n.
//
// The last clause is not in Lamport's text, where an acceptor that accepts n
// without having seen prepare(n) may still answer a lower prepare. It is how
// the protocol is usually stated (for example by Howard, Malkhi and Spiegelman,
// "Flexible Paxos", section 2) and it keeps an acceptor's accepted number at or
// below its promised number, which the chapter's proof uses.
//
// A value is chosen once a majority of acceptors has accepted one proposal
// (the same number). The safety property the tests check: every chosen value is
// the same, and it is a value some proposer started with.

export type Value = string;

export interface Acceptor {
  id: number; // 1-based, as the text names them: A1, A2, ...
  up: boolean;
  promised: number; // highest prepare number promised; 0 for none
  accN: number; // number of the highest proposal accepted; 0 for none
  accV: Value | null;
}

export interface Proposer {
  id: number; // 1-based: P1, P2, ...
  up: boolean;
  own: Value; // the value it wants
  n: number; // the number of its current proposal; 0 before it starts
  phase: "idle" | "prepare" | "accept" | "learned";
  promises: Array<{ from: number; accN: number; accV: Value | null }>;
  value: Value | null; // the value it sent in phase 2
  accepted: number[]; // acceptors known to have accepted its current proposal
}

export type MsgKind = "prepare" | "promise" | "accept" | "accepted";

export interface Msg {
  id: number;
  kind: MsgKind;
  from: string; // "P1", "A2"
  to: string;
  n: number;
  v?: Value | null; // accept, accepted: the value; promise: the reported value
  accN?: number; // promise: the number of the reported proposal, 0 for none
}

export type Action =
  | { t: "propose"; p: number } // proposer p starts a proposal with a fresh number
  | { t: "deliver"; m: number } // deliver the message with this id
  | { t: "dup"; m: number } // deliver a copy of it; the original stays in flight
  | { t: "drop"; m: number } // lose it
  | { t: "crash"; who: string } // "P1" or "A2": stop a process
  // An acceptor comes back with its state, which is on stable storage. A
  // proposer comes back having abandoned its proposal; all it keeps is the
  // highest number it has used.
  | { t: "recover"; who: string }
  // An acceptor loses its promise and keeps what it accepted: what a restart
  // would do if promises were kept in memory only. Never part of the protocol;
  // an exercise uses it to show why promises go to stable storage.
  | { t: "forget"; who: string };

// What the last action did, for a figure's caption line.
export interface Note {
  kind: "propose" | "promise" | "ignore-prepare" | "phase2" | "accept" | "ignore-accept" | "learn" | "counted" | "drop" | "lost" | "crash" | "recover" | "stale" | "extra" | "forget";
  who: string;
  msg?: Msg;
  n?: number;
  v?: Value | null;
  forced?: boolean; // phase 2 had to take a reported value instead of the proposer's own
}

export interface World {
  acceptors: Acceptor[];
  proposers: Proposer[];
  inflight: Msg[];
  nextMsg: number;
  // Every (number, value) that a majority has accepted, in the order it happened.
  chosen: Array<{ n: number; v: Value }>;
  // For each proposal number, who has accepted it. A later, higher acceptance
  // overwrites an acceptor's state but not this record.
  acceptedBy: Record<number, { v: Value; by: number[] }>;
  note: Note | null;
}

export const majority = (n: number) => Math.floor(n / 2) + 1;

// The two rules that carry safety, each of which a figure may switch off to
// show what it prevents. With `promise` off, an acceptor accepts a proposal
// numbered below one it has promised. With `adopt` off, a proposer sends its
// own value in phase 2 whatever the promises report.
export interface Rules { promise: boolean; adopt: boolean }
export const FULL: Rules = { promise: true, adopt: true };

export function init(acceptors: number, values: Value[]): World {
  return {
    acceptors: Array.from({ length: acceptors }, (_, i) => ({ id: i + 1, up: true, promised: 0, accN: 0, accV: null })),
    proposers: values.map((own, i) => ({ id: i + 1, up: true, own, n: 0, phase: "idle", promises: [], value: null, accepted: [] })),
    inflight: [],
    nextMsg: 1,
    chosen: [],
    acceptedBy: {},
    note: null,
  };
}

function clone(w: World): World {
  return {
    acceptors: w.acceptors.map((a) => ({ ...a })),
    proposers: w.proposers.map((p) => ({ ...p, promises: p.promises.map((x) => ({ ...x })), accepted: [...p.accepted] })),
    inflight: w.inflight.map((m) => ({ ...m })),
    nextMsg: w.nextMsg,
    chosen: w.chosen.map((c) => ({ ...c })),
    acceptedBy: Object.fromEntries(Object.entries(w.acceptedBy).map(([k, x]) => [k, { v: x.v, by: [...x.by] }])),
    note: null,
  };
}

// Proposal numbers of different proposers never collide: with k proposers,
// proposer i uses the numbers congruent to i modulo k (P1: 1, 3, 5, ...; P2:
// 2, 4, 6, ... when k = 2). A new proposal takes the smallest of its numbers
// above everything the system has used. A real proposer keeps the highest
// number it has used on stable storage and learns of higher ones when its
// requests go unanswered; the simulation simply looks.
function freshNumber(w: World, p: Proposer): number {
  const k = w.proposers.length;
  const top = Math.max(0, ...w.proposers.map((q) => q.n), ...w.acceptors.map((a) => Math.max(a.promised, a.accN)));
  let n = top + 1;
  while ((n - p.id) % k !== 0) n++;
  return n;
}

// A message to a process that is down is never delivered, so it is not queued.
function send(w: World, m: Omit<Msg, "id">) {
  const to = m.to[0] === "P" ? w.proposers[procIndex(m.to)] : w.acceptors[procIndex(m.to)];
  const id = w.nextMsg++;
  if (to && to.up) w.inflight.push({ id, ...m });
}

const procIndex = (name: string) => Number(name.slice(1)) - 1;

export function step(prev: World, a: Action, rules: Rules = FULL): World {
  const w = clone(prev);
  if (a.t === "propose") {
    const p = w.proposers[a.p - 1];
    if (!p || !p.up) return w;
    p.n = freshNumber(w, p);
    p.phase = "prepare";
    p.promises = [];
    p.value = null;
    p.accepted = [];
    for (const acc of w.acceptors) send(w, { kind: "prepare", from: `P${p.id}`, to: `A${acc.id}`, n: p.n });
    w.note = { kind: "propose", who: `P${p.id}`, n: p.n };
    return w;
  }
  if (a.t === "crash") {
    const proc = a.who[0] === "P" ? w.proposers[procIndex(a.who)] : w.acceptors[procIndex(a.who)];
    if (proc) proc.up = false;
    w.note = { kind: "crash", who: a.who };
    return w;
  }
  if (a.t === "recover") {
    if (a.who[0] === "P") {
      const p = w.proposers[procIndex(a.who)];
      if (p) { p.up = true; p.phase = "idle"; p.promises = []; p.value = null; p.accepted = []; }
    } else {
      const acc = w.acceptors[procIndex(a.who)];
      if (acc) acc.up = true;
    }
    w.note = { kind: "recover", who: a.who };
    return w;
  }
  if (a.t === "forget") {
    const acc = w.acceptors[procIndex(a.who)];
    if (acc) acc.promised = acc.accN;
    w.note = { kind: "forget", who: a.who };
    return w;
  }
  const at = w.inflight.findIndex((m) => m.id === a.m);
  if (at < 0) return w;
  const m = a.t === "dup" ? { ...w.inflight[at] } : w.inflight.splice(at, 1)[0];
  if (a.t === "drop") {
    w.note = { kind: "drop", who: m.to, msg: m };
    return w;
  }
  // Deliver.
  if (m.to[0] === "A") {
    const acc = w.acceptors[procIndex(m.to)];
    if (!acc.up) { w.note = { kind: "lost", who: m.to, msg: m }; return w; }
    if (m.kind === "prepare") {
      if (m.n > acc.promised) {
        acc.promised = m.n;
        send(w, { kind: "promise", from: m.to, to: m.from, n: m.n, accN: acc.accN, v: acc.accV });
        w.note = { kind: "promise", who: m.to, msg: m, n: acc.accN, v: acc.accV };
      } else {
        w.note = { kind: "ignore-prepare", who: m.to, msg: m, n: acc.promised };
      }
    } else if (m.kind === "accept") {
      if (m.n >= acc.promised || !rules.promise) {
        acc.promised = Math.max(acc.promised, m.n);
        if (m.n >= acc.accN) { acc.accN = m.n; acc.accV = m.v ?? null; }
        const rec = (w.acceptedBy[m.n] ??= { v: m.v as Value, by: [] });
        if (!rec.by.includes(acc.id)) rec.by.push(acc.id);
        if (rec.by.length === majority(w.acceptors.length)) w.chosen.push({ n: m.n, v: rec.v });
        send(w, { kind: "accepted", from: m.to, to: m.from, n: m.n, v: m.v });
        w.note = { kind: "accept", who: m.to, msg: m, n: m.n, v: m.v };
      } else {
        w.note = { kind: "ignore-accept", who: m.to, msg: m, n: acc.promised };
      }
    }
    return w;
  }
  const p = w.proposers[procIndex(m.to)];
  if (!p.up) { w.note = { kind: "lost", who: m.to, msg: m }; return w; }
  if (m.n !== p.n) { w.note = { kind: "stale", who: m.to, msg: m }; return w; }
  if (m.kind === "promise" && p.phase === "prepare") {
    const from = procIndex(m.from) + 1;
    if (!p.promises.some((x) => x.from === from)) p.promises.push({ from, accN: m.accN ?? 0, accV: m.v ?? null });
    if (p.promises.length === majority(w.acceptors.length)) {
      const best = p.promises.reduce((x, y) => (y.accN > x.accN ? y : x));
      const forced = best.accN > 0 && rules.adopt;
      p.value = forced ? best.accV : p.own;
      p.phase = "accept";
      for (const acc of w.acceptors) send(w, { kind: "accept", from: `P${p.id}`, to: `A${acc.id}`, n: p.n, v: p.value });
      w.note = { kind: "phase2", who: m.to, msg: m, n: p.n, v: p.value, forced };
    } else {
      w.note = { kind: "counted", who: m.to, msg: m };
    }
  } else if (m.kind === "accepted" && (p.phase === "accept" || p.phase === "learned")) {
    const from = procIndex(m.from) + 1;
    if (!p.accepted.includes(from)) p.accepted.push(from);
    if (p.accepted.length >= majority(w.acceptors.length) && p.phase === "accept") {
      p.phase = "learned";
      w.note = { kind: "learn", who: m.to, msg: m, n: p.n, v: p.value };
    } else {
      w.note = { kind: "counted", who: m.to, msg: m };
    }
  } else {
    // A reply to the current proposal that is no longer needed: a promise that
    // arrives after phase 2 began.
    w.note = { kind: "extra", who: m.to, msg: m };
  }
  return w;
}

export function run(acceptors: number, values: Value[], actions: Action[], rules: Rules = FULL): World[] {
  const out = [init(acceptors, values)];
  for (const a of actions) out.push(step(out[out.length - 1], a, rules));
  return out;
}

// The distinct values chosen so far. More than one means safety is broken.
export function chosenValues(w: World): Value[] {
  return [...new Set(w.chosen.map((c) => c.v))];
}

// The value that has been chosen, or null. If two different values were ever
// chosen, safety is broken, and this throws: no schedule may reach that.
export function decided(w: World): Value | null {
  if (!w.chosen.length) return null;
  const v = w.chosen[0].v;
  for (const c of w.chosen) if (c.v !== v) throw new Error(`two values chosen: ${v} (proposal ${w.chosen[0].n}) and ${c.v} (proposal ${c.n})`);
  return v;
}

// ---- Schedules written by naming messages ---------------------------------
//
// A scenario is easier to read, and survives a change of message ids, when it
// names a message by what it is: "prepare 1 A2" is the prepare of proposal 1
// on its way to A2. One line is one action:
//
//   propose P1            P1 starts a proposal
//   prepare 1 A2          deliver prepare(1) to A2
//   promise 1 A2          deliver A2's promise for proposal 1 to its proposer
//   accept 1 A1           deliver accept(1, v) to A1
//   accepted 1 A1         deliver A1's accepted(1, v) to its proposer
//   drop accept 1 A2      lose that message instead of delivering it
//   dup accept 1 A2       deliver a copy of it and leave the original in flight
//   crash P1 / recover A3 / forget A2

export function parseScript(lines: string[], acceptors: number, values: Value[], rules: Rules = FULL): { actions: Action[]; worlds: World[] } {
  const actions: Action[] = [];
  const worlds = [init(acceptors, values)];
  for (const line of lines) {
    const w = worlds[worlds.length - 1];
    const words = line.trim().split(/\s+/);
    let a: Action;
    if (words[0] === "propose") a = { t: "propose", p: Number(words[1].slice(1)) };
    else if (words[0] === "crash" || words[0] === "recover" || words[0] === "forget") a = { t: words[0], who: words[1] };
    else {
      const drop = words[0] === "drop", dup = words[0] === "dup";
      const [kind, n, acc] = drop || dup ? words.slice(1) : words;
      const toAcceptor = kind === "prepare" || kind === "accept";
      const m = w.inflight.find((x) => x.kind === kind && x.n === Number(n) && (toAcceptor ? x.to === acc : x.from === acc));
      if (!m) throw new Error(`script line "${line}": no such message in flight`);
      a = { t: drop ? "drop" : dup ? "dup" : "deliver", m: m.id };
    }
    actions.push(a);
    worlds.push(step(w, a, rules));
  }
  return { actions, worlds };
}
