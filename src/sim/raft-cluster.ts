// The simulated network every Raft run of the chapter happens on, ported from
// code/raft/cluster_test.go, and the checker of the five properties of Figure
// 3 of the Raft paper, ported from code/raft/check_test.go. A Cluster holds n
// nodes and the messages in flight between them; nothing happens unless the
// caller makes it happen: deliver a message, lose it, duplicate it, advance a
// clock, propose a command, crash or restart a node, split the network or heal
// it. After every event the checker looks at the properties, so a run learns
// of the first event after which one fails.
//
// A run can record a frame after every event: a plain copy of every node's
// state, the messages in flight, and what the event was. The figures draw
// these frames; the tests read them.

import { Node, SAFE, type Entry, type Message, type Role, type Rules } from "./raft.ts";
import { GO_DRAWS_SEED1 } from "./raft-draws.ts";
import { rng } from "bookkit/figures/lib/random.ts";

export const ELECTION_TIMEOUT = 10; // ticks; each timeout is drawn from [10, 20)
export const HEARTBEAT_INTERVAL = 3; // ticks

// Where the election timeouts come from.
//   "go"     the draws Go's math/rand/v2 makes for seed 1 in the Go tests, so
//            that a scripted run here ticks exactly as it does there;
//   "fixed"  always the shortest timeout: no randomization at all;
//   number   a seeded generator per node, for runs that have no Go twin.
export type Timeouts = "go" | "fixed" | number;

export interface Persistent { currentTerm: number; votedFor: number; log: Entry[] }

// What happened, for a figure's caption line and for the trace.
export type Ev =
  | { t: "deliver" | "lost" | "drop" | "dup"; m: Message }
  | { t: "tick"; id: number }
  | { t: "tickAll"; ids: number[] }
  | { t: "propose"; id: number; cmd: string; ok: boolean }
  | { t: "crash" | "restart" | "forget"; id: number }
  | { t: "recover"; id: number; term: number; log: number[] }
  | { t: "partition"; groups: number[][] }
  | { t: "heal" }
  | { t: "dropAll"; count: number };

export interface NodeView {
  id: number;
  role: Role;
  down: boolean;
  term: number;
  votedFor: number;
  log: Entry[];
  commitIndex: number;
  lastApplied: number;
  electionElapsed: number;
  electionTimeout: number;
  nextIndex: number[];
  matchIndex: number[];
  votes: number[]; // a candidate's: who has granted it a vote
}

export interface Frame {
  ev: Ev | null;
  nodes: NodeView[]; // nodes[0] is S1
  net: Message[];
  group: number[];
  committed: Array<{ entry: Entry; term: number }>; // committed[i-1]: the entry committed at index i, and in which leader's term
  violations: string[];
}

interface Commit { entry: Entry; term: number }

const copyEntry = (e: Entry): Entry => ({ term: e.term, cmd: e.cmd });
const sameEntry = (a: Entry, b: Entry) => a.term === b.term && a.cmd === b.cmd;
const sameLog = (a: Entry[], b: Entry[]) => a.length === b.length && a.every((e, i) => sameEntry(e, b[i]));
export const terms = (log: Entry[]) => log.map((e) => e.term);

function randFor(t: Timeouts, id: number): (n: number) => number {
  if (t === "fixed") return () => 0;
  if (t === "go") {
    const draws = GO_DRAWS_SEED1[id];
    if (!draws) throw new Error(`no recorded Go draws for S${id}`);
    let k = 0;
    return (n) => {
      if (n !== ELECTION_TIMEOUT) throw new Error("the recorded Go draws are of IntN(10)");
      if (k >= draws.length) throw new Error(`S${id} has used all ${draws.length} recorded Go draws`);
      return draws[k++];
    };
  }
  const r = rng(t * 7919 + id);
  return (n) => Math.floor(r() * n);
}

export class Cluster {
  nodes: Node[]; // nodes[id] for ids 1..n; nodes[0] is unused
  down: boolean[];
  group: number[];
  net: Message[] = [];
  check: Checker;
  frames: Frame[] | null = null; // recorded when not null
  trace: string[] | null = null; // Go-format trace lines, when not null
  counts: Partial<Record<Ev["t"], number>> = {}; // events of each kind so far, for the tests' coverage checks

  constructor(n: number, timeouts: Timeouts = "go", rules: Rules = SAFE) {
    this.nodes = [undefined as unknown as Node];
    for (let id = 1; id <= n; id++) {
      const node = new Node({ id, n, electionTimeout: ELECTION_TIMEOUT, heartbeatInterval: HEARTBEAT_INTERVAL, rand: randFor(timeouts, id) });
      node.rules = { ...rules };
      this.nodes.push(node);
    }
    this.down = new Array(n + 1).fill(false);
    this.group = new Array(n + 1).fill(0);
    this.check = new Checker(this);
  }

  // A cluster whose nodes recover from the given persistent states, as if each
  // had crashed with that state on stable storage (Go: newClusterFrom).
  static from(states: Persistent[], timeouts: Timeouts = "go", rules: Rules = SAFE, record = false): Cluster {
    const c = new Cluster(states.length, timeouts, rules);
    if (record) c.record();
    states.forEach((s, i) => {
      const node = c.nodes[i + 1];
      node.currentTerm = s.currentTerm;
      node.votedFor = s.votedFor;
      node.log = s.log.map(copyEntry);
      node.restart();
      c.after({ t: "recover", id: i + 1, term: s.currentTerm, log: terms(s.log) }, [i + 1]);
    });
    return c;
  }

  record(): this {
    this.frames = [];
    this.trace = [];
    this.frames.push(this.frame(null));
    return this;
  }

  size(): number { return this.nodes.length - 1; }

  // ---- Events ----

  // Hand the i-th message in flight to its receiver, unless the receiver is
  // down or cut off from the sender, in which case it is lost.
  deliver(i: number) {
    const [m] = this.net.splice(i, 1);
    if (this.down[m.to] || this.group[m.from] !== this.group[m.to]) {
      this.event({ t: "lost", m });
      return;
    }
    this.nodes[m.to].step(m);
    this.collect(m.to);
    this.after({ t: "deliver", m }, [m.to]);
  }

  drop(i: number) {
    const m = this.net[i];
    this.event({ t: "drop", m });
    this.net.splice(i, 1);
  }

  duplicate(i: number) {
    const m = this.net[i];
    this.event({ t: "dup", m });
    this.net.push(m);
  }

  tick(id: number) {
    this.nodes[id].tick();
    this.collect(id);
    this.after({ t: "tick", id }, [id]);
  }

  tickAll() {
    const up: number[] = [];
    for (let id = 1; id <= this.size(); id++) {
      if (!this.down[id]) {
        this.nodes[id].tick();
        this.collect(id);
        up.push(id);
      }
    }
    this.after({ t: "tickAll", ids: up }, up);
  }

  propose(id: number, cmd: string): boolean {
    const ok = this.nodes[id].propose(cmd);
    this.collect(id);
    this.after({ t: "propose", id, cmd, ok }, [id]);
    return ok;
  }

  // Messages a crashed node has sent stay in flight; messages to it are lost.
  crash(id: number) {
    this.down[id] = true;
    this.after({ t: "crash", id }, [id]);
  }

  restart(id: number) {
    const n = this.nodes[id];
    const before: Persistent = { currentTerm: n.currentTerm, votedFor: n.votedFor, log: n.log.map(copyEntry) };
    n.restart();
    this.down[id] = false;
    this.check.restarted(id, before);
    this.after({ t: "restart", id }, [id]);
  }

  // A restart that loses the vote cast in the current term. Never part of the
  // protocol: an exercise uses it to show why votedFor is persistent, and the
  // checker reports it.
  forget(id: number) {
    const n = this.nodes[id];
    const before: Persistent = { currentTerm: n.currentTerm, votedFor: n.votedFor, log: n.log.map(copyEntry) };
    n.restart();
    n.votedFor = 0;
    this.down[id] = false;
    this.check.restarted(id, before);
    this.after({ t: "forget", id }, [id]);
  }

  // Servers listed together can reach each other, and no one else.
  partition(groups: number[][]) {
    groups.forEach((ids, g) => ids.forEach((id) => (this.group[id] = g + 1)));
    this.event({ t: "partition", groups });
  }

  heal() {
    this.group.fill(0);
    this.event({ t: "heal" });
  }

  private collect(id: number) { this.net.push(...this.nodes[id].messages()); }

  private after(ev: Ev, touched: number[]) {
    this.check.after(touched);
    this.event(ev);
  }

  private event(ev: Ev) {
    this.counts[ev.t] = (this.counts[ev.t] ?? 0) + 1;
    if (this.trace) this.trace.push(`${describeEv(ev)}${this.states()}`);
    if (this.frames) this.frames.push(this.frame(ev));
  }

  // ---- Helpers for scripted runs ----

  // Advance node id's clock, and no other, until it starts an election.
  timeout(id: number) {
    const term = this.nodes[id].currentTerm;
    while (this.nodes[id].currentTerm === term) this.tick(id);
  }

  // Deliver the messages in flight, oldest first, and those they produce, until none is left.
  deliverAll() {
    for (let i = 0; this.net.length > 0; i++) {
      if (i > 100000) throw new Error("deliverAll: the messages never stop");
      this.deliver(0);
    }
  }

  dropAll() {
    this.event({ t: "dropAll", count: this.net.length });
    this.net = [];
  }

  // Advance a leader's clock, and no other, until it sends heartbeats.
  heartbeat(id: number) {
    for (let k = 0; k < HEARTBEAT_INTERVAL; k++) this.tick(id);
  }

  // Lockstep rounds, every message in flight delivered and then every clock
  // ticked, until there is a leader or the rounds run out. Returns the ticks.
  rounds(limit: number): number {
    for (let tick = 0; tick < limit; tick++) {
      this.deliverAll();
      if (this.leader() !== 0) return tick;
      this.tickAll();
    }
    return limit;
  }

  // The running leader with the highest term, or 0.
  leader(): number {
    let best = 0;
    for (let id = 1; id <= this.size(); id++) {
      const n = this.nodes[id];
      if (!this.down[id] && n.role === "leader" && (best === 0 || n.currentTerm > this.nodes[best].currentTerm)) best = id;
    }
    return best;
  }

  // ---- Views ----

  frame(ev: Ev | null): Frame {
    const nodes: NodeView[] = [];
    for (let id = 1; id <= this.size(); id++) {
      const n = this.nodes[id];
      nodes.push({
        id, role: n.role, down: this.down[id], term: n.currentTerm, votedFor: n.votedFor, log: n.log.map(copyEntry),
        commitIndex: n.commitIndex, lastApplied: n.lastApplied, electionElapsed: n.electionElapsed, electionTimeout: n.electionTimeout,
        nextIndex: [...n.nextIndex], matchIndex: [...n.matchIndex],
        votes: n.role === "candidate" ? n.votes.flatMap((v, i) => (v ? [i] : [])) : [],
      });
    }
    return {
      ev, nodes, net: this.net.map((m) => ({ ...m, entries: m.entries.map(copyEntry) })), group: [...this.group],
      committed: this.check.committed.map((c) => ({ entry: copyEntry(c.entry), term: c.term })), violations: [...this.check.violations],
    };
  }

  // The state of every node, as code/raft/cluster_test.go writes it in a trace.
  states(): string {
    let s = "";
    for (let id = 1; id <= this.size(); id++) {
      const n = this.nodes[id];
      const state = this.down[id] ? "x" : n.role[0];
      s += `\n    S${id} ${state} t${n.currentTerm} vote=${n.votedFor} commit=${n.commitIndex} log=${goInts(terms(n.log))}`;
    }
    return s;
  }
}

// ---- Trace lines, in the format of code/raft/cluster_test.go ----

const goInts = (xs: number[]) => `[${xs.join(" ")}]`;

export function describeMsg(m: Message): string {
  let s = `${m.kind} S${m.from}->S${m.to} t${m.term}`;
  if (m.kind === "RequestVote") s += ` last=(${m.lastLogIndex},t${m.lastLogTerm})`;
  else if (m.kind === "RequestVoteReply") s += ` granted=${m.voteGranted}`;
  else if (m.kind === "AppendEntries") s += ` prev=(${m.prevLogIndex},t${m.prevLogTerm}) entries=${goInts(terms(m.entries))} commit=${m.leaderCommit}`;
  else s += ` success=${m.success} prev=${m.prevLogIndex} match=${m.matchIndex}`;
  return s;
}

export function describeEv(ev: Ev): string {
  switch (ev.t) {
    case "deliver": return `deliver ${describeMsg(ev.m)}`;
    case "lost": return `lost ${describeMsg(ev.m)}`;
    case "drop": return `drop ${describeMsg(ev.m)}`;
    case "dup": return `duplicate ${describeMsg(ev.m)}`;
    case "tick": return `tick S${ev.id}`;
    case "tickAll": return "tick all";
    case "propose": return `propose ${JSON.stringify(ev.cmd)} at S${ev.id} (${ev.ok})`;
    case "crash": return `crash S${ev.id}`;
    case "restart": return `restart S${ev.id}`;
    case "forget": return `restart S${ev.id}, forgetting its vote`;
    case "recover": return `S${ev.id} recovers with term ${ev.term} and log ${goInts(ev.log)}`;
    case "partition": return `partition [${ev.groups.map(goInts).join(" ")}]`;
    case "heal": return "heal";
    case "dropAll": return `drop all ${ev.count} messages in flight`;
  }
}

// ---- The checker ----

// The five properties that Figure 3 of the paper says Raft guarantees at all
// times, checked after every event, and that persistent state is never rolled
// back. An entry counts as committed when a leader moves its commitIndex over
// it, "in" that leader's term; replicas are never counted here.
export class Checker {
  violations: string[] = [];
  leaderOf = new Map<number, number>(); // term -> the server that led it, over the whole run
  truncations = 0; // times a server's log lost or replaced entries
  committed: Commit[] = [];
  applied: Entry[] = [];
  private logs: Entry[][];
  private leaderTerm: number[];
  private completeTo: number[];
  private appliedTo: number[];
  private termsSeen: number[];
  private votesSeen: number[];

  private c: Cluster;

  constructor(c: Cluster) {
    this.c = c;
    const n = c.size() + 1;
    this.logs = Array.from({ length: n }, () => []);
    this.leaderTerm = new Array(n).fill(0);
    this.completeTo = new Array(n).fill(0);
    this.appliedTo = new Array(n).fill(0);
    this.termsSeen = new Array(n).fill(0);
    this.votesSeen = new Array(n).fill(0);
  }

  private fail(s: string) { this.violations.push(s); }

  after(touched: number[]) {
    for (const id of touched) {
      this.persistence(id);
      this.electionSafety(id);
      this.logChanges(id);
      this.commits(id);
      this.stateMachineSafety(id);
    }
    for (let id = 1; id <= this.c.size(); id++) this.leaderCompleteness(id);
  }

  private persistence(id: number) {
    const n = this.c.nodes[id];
    if (n.currentTerm < this.termsSeen[id]) this.fail(`persistence: S${id} went back from term ${this.termsSeen[id]} to term ${n.currentTerm}`);
    if (n.currentTerm === this.termsSeen[id] && this.votesSeen[id] !== 0 && n.votedFor !== this.votesSeen[id]) {
      this.fail(`persistence: S${id} changed its vote in term ${n.currentTerm} from S${this.votesSeen[id]} to S${n.votedFor}`);
    }
    this.termsSeen[id] = n.currentTerm;
    this.votesSeen[id] = n.votedFor;
  }

  restarted(id: number, before: Persistent) {
    const n = this.c.nodes[id];
    if (n.currentTerm !== before.currentTerm || n.votedFor !== before.votedFor || !sameLog(n.log, before.log)) {
      this.fail(`persistence: S${id} lost persistent state in a restart`);
    }
    this.appliedTo[id] = 0;
  }

  private electionSafety(id: number) {
    const n = this.c.nodes[id];
    if (n.role !== "leader" || this.c.down[id]) return;
    const other = this.leaderOf.get(n.currentTerm);
    if (other !== undefined && other !== id) this.fail(`Election Safety: S${other} and S${id} were both leaders in term ${n.currentTerm}`);
    this.leaderOf.set(n.currentTerm, id);
  }

  private logChanges(id: number) {
    const n = this.c.nodes[id], old = this.logs[id];
    let d = 0;
    while (d < old.length && d < n.log.length && sameEntry(old[d], n.log[d])) d++;
    const term = this.runningLeaderTerm(id);
    if (term !== 0 && term === this.leaderTerm[id] && d < old.length) {
      this.fail(`Leader Append-Only: S${id}, leader in term ${term}, changed or deleted its entry at index ${d + 1}`);
    }
    if (d < old.length) this.truncations++;
    if (term !== this.leaderTerm[id]) { this.leaderTerm[id] = term; this.completeTo[id] = 0; }
    if (d === old.length && d === n.log.length) return;
    for (let other = 1; other <= this.c.size(); other++) {
      if (other === id) continue;
      const [i, ok] = logMatching(n.log, this.c.nodes[other].log);
      if (!ok) this.fail(`Log Matching: S${id} and S${other} both have an entry of term ${n.log[i - 1].term} at index ${i} but differ before it`);
    }
    this.logs[id] = [...old.slice(0, d), ...n.log.slice(d).map(copyEntry)];
  }

  private commits(id: number) {
    const n = this.c.nodes[id];
    if (this.runningLeaderTerm(id) === 0) return;
    for (let i = this.committed.length + 1; i <= n.commitIndex; i++) this.committed.push({ entry: copyEntry(n.log[i - 1]), term: n.currentTerm });
  }

  private leaderCompleteness(id: number) {
    const term = this.runningLeaderTerm(id);
    if (term === 0 || term !== this.leaderTerm[id]) return;
    const log = this.c.nodes[id].log;
    for (let i = this.completeTo[id]; i < this.committed.length; i++) {
      const c = this.committed[i];
      if (c.term < term && (i >= log.length || !sameEntry(log[i], c.entry))) {
        this.fail(`Leader Completeness: S${id}, leader in term ${term}, lacks the entry at index ${i + 1} committed in term ${c.term}`);
      }
    }
    this.completeTo[id] = this.committed.length;
  }

  private stateMachineSafety(id: number) {
    const n = this.c.nodes[id];
    for (let i = this.appliedTo[id] + 1; i <= n.lastApplied; i++) {
      const e = n.log[i - 1];
      if (i > this.applied.length) this.applied.push(copyEntry(e));
      else if (!sameEntry(this.applied[i - 1], e)) {
        const a = this.applied[i - 1];
        this.fail(`State Machine Safety: S${id} applied ${JSON.stringify(e.cmd)} (term ${e.term}) at index ${i}, where ${JSON.stringify(a.cmd)} (term ${a.term}) was applied before`);
      }
    }
    this.appliedTo[id] = n.lastApplied;
  }

  private runningLeaderTerm(id: number): number {
    const n = this.c.nodes[id];
    return n.role === "leader" && !this.c.down[id] ? n.currentTerm : 0;
  }
}

// The highest index at which both logs hold an entry of the same term, and
// whether the logs are identical up through it.
export function logMatching(a: Entry[], b: Entry[]): [number, boolean] {
  let i = Math.min(a.length, b.length);
  while (i > 0 && a[i - 1].term !== b[i - 1].term) i--;
  return [i, sameLog(a.slice(0, i), b.slice(0, i))];
}

// A log written as the terms of its entries, the way the paper draws logs. The
// command of an entry is fixed by its index and term, so two logs agree
// wherever they hold the same entry (Go: entries in scenario_test.go).
export function entries(...ts: number[]): Entry[] {
  return ts.map((term, i) => ({ term, cmd: `x${i + 1}=${term}` }));
}

// ---- Scripts ----
//
// A scripted run is a list of lines, one action each, so that the chapter's
// tables, its figures, and the tests read the same run:
//
//   timeout S1            S1's clock alone advances until it starts an election
//   heartbeat S1          S1's clock alone advances until it sends heartbeats
//   deliver               the oldest message in flight is delivered (or lost)
//   deliver -2            the second newest one is (an index from the end)
//   deliverAll            messages are delivered, oldest first, until none is left
//   votes S1              messages are delivered, oldest first, while S1 is a candidate
//   dropAll               every message in flight is lost
//   propose S1 y=2        a client command reaches S1
//   crash S1 / restart S1
//   partition 1,2 3,4,5   two groups that cannot reach each other
//   heal
//   rounds 100            until there is a leader, at most 100 times: deliver
//                         everything in flight, then tick every running clock
//   forget S2             S2 loses its vote in a restart: never part of the
//                         protocol; an exercise uses it to show why the vote
//                         is persistent

export function runLine(c: Cluster, line: string) {
  const w = line.trim().split(/\s+/);
  const id = () => Number(w[1].replace(/^S/, ""));
  switch (w[0]) {
    case "timeout": c.timeout(id()); break;
    case "heartbeat": c.heartbeat(id()); break;
    case "deliver": { const k = w[1] ? Number(w[1]) : 0; c.deliver(k < 0 ? c.net.length + k : k); break; }
    case "deliverAll": c.deliverAll(); break;
    case "votes": { const s = id(); while (c.net.length > 0 && c.nodes[s].role === "candidate") c.deliver(0); break; }
    case "dropAll": c.dropAll(); break;
    case "propose": c.propose(id(), w[2]); break;
    case "crash": c.crash(id()); break;
    case "restart": c.restart(id()); break;
    case "partition": c.partition(w.slice(1).map((g) => g.split(",").map(Number))); break;
    case "heal": c.heal(); break;
    case "rounds": c.rounds(Number(w[1])); break;
    case "forget": c.forget(id()); break;
    default: throw new Error(`script line "${line}": unknown action`);
  }
}

export interface ScriptRun {
  cluster: Cluster;
  frames: Frame[]; // after every event
  lineEnds: number[]; // lineEnds[k]: the index of the last frame of line k
}

export function runScript(start: Persistent[] | number, lines: readonly string[], rules: Rules = SAFE, timeouts: Timeouts = "go"): ScriptRun {
  const c = typeof start === "number" ? new Cluster(start, timeouts, rules).record() : Cluster.from(start, timeouts, rules, true);
  const lineEnds: number[] = [];
  for (const line of lines) {
    runLine(c, line);
    lineEnds.push(c.frames!.length - 1);
  }
  return { cluster: c, frames: c.frames!, lineEnds };
}

// ---- The random scheduler ----
//
// A port of the scheduler of code/raft/safety_test.go. At every event it picks,
// with these chances per thousand,
//
//   550  deliver a message in flight, any one, so messages are delayed and reordered
//    50  lose a message
//    20  duplicate a message, to be delivered sooner or later
//   180  advance every running clock by one tick
//    50  advance one clock alone: clocks drift
//    50  propose a command, to a leader three times in four; half the time the
//        leader is then cut off with a minority, so the new entry reaches few
//        followers, as at the start of the paper's Figure 8
//    50  crash a node (a leader, half the time) or restart a crashed one
//    50  heal the network (two times in three) or split it in two at random
//
// With no message in flight, the first three become a tick of all clocks. The
// draws come from a seeded generator, so a run is reproducible; they are not
// the Go test's draws, so the counts differ from Go's.
export class Scheduler {
  private r: () => number;
  private cmds = 0;
  restarts = 0;
  readonly c: Cluster;

  constructor(c: Cluster, seed: number) {
    this.c = c;
    this.r = rng(seed * 104729 + 17);
  }

  private intN(n: number): number { return Math.floor(this.r() * n); }
  private pick(ids: number[]): number { return ids[this.intN(ids.length)]; }
  private perm(n: number): number[] {
    const p = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = this.intN(i + 1); [p[i], p[j]] = [p[j], p[i]]; }
    return p;
  }

  step() {
    const c = this.c, n = c.size();
    const up: number[] = [], down: number[] = [], leaders: number[] = [];
    for (let id = 1; id <= n; id++) {
      if (c.down[id]) down.push(id);
      else { up.push(id); if (c.nodes[id].role === "leader") leaders.push(id); }
    }
    const x = this.intN(1000);
    if (x < 550 && c.net.length > 0) c.deliver(this.intN(c.net.length));
    else if (x < 600 && c.net.length > 0) c.drop(this.intN(c.net.length));
    else if (x < 620 && c.net.length > 0) c.duplicate(this.intN(c.net.length));
    else if (x < 800) c.tickAll();
    else if (x < 850) c.tick(this.pick(up));
    else if (x < 900) {
      let to = this.pick(up);
      if (leaders.length > 0 && this.intN(4) > 0) to = this.pick(leaders);
      this.cmds++;
      if (c.propose(to, `k${this.cmds % 3}=${this.cmds}`) && this.intN(2) === 0) {
        const size = 1 + this.intN(Math.floor(n / 2)); // the leader and others, at most n/2 in all
        const minority = [to], rest: number[] = [];
        for (const i of this.perm(n)) {
          const id = i + 1;
          if (id === to) continue;
          if (minority.length < size) minority.push(id);
          else rest.push(id);
        }
        c.partition([minority, rest]);
      }
    } else if (x < 950) {
      // Keep a majority running most of the time, or nothing gets committed.
      if (down.length > 0 && (this.intN(2) === 0 || up.length <= Math.floor(n / 2) + 1)) {
        c.restart(this.pick(down));
        this.restarts++;
      } else if (up.length > Math.floor(n / 2) + 1 || this.intN(3) === 0) {
        let victim = this.pick(up);
        if (leaders.length > 0 && this.intN(2) === 0) victim = this.pick(leaders);
        c.crash(victim);
      }
    } else {
      if (this.intN(3) > 0) { c.heal(); return; }
      const a: number[] = [], b: number[] = [];
      for (let id = 1; id <= n; id++) (this.intN(2) === 0 ? a : b).push(id);
      c.partition([a, b]);
    }
  }
}

export interface RandomRun {
  violation: string; // the first property that failed, or ""
  step: number; // the event after which it failed, or the number of events
  committed: number; // entries committed by the end
  leaders: number; // terms that had a leader
  truncations: number; // times a server's log lost or replaced entries
  counts: Cluster["counts"]; // events of each kind
}

// One random schedule of `steps` events on a cluster of n nodes that follow the
// given rules. Election timeouts come from the same seed.
export function randomRun(seed: number, n: number, steps: number, rules: Rules = SAFE): RandomRun {
  const c = new Cluster(n, seed, rules);
  const s = new Scheduler(c, seed);
  let step = 0;
  while (step < steps && c.check.violations.length === 0) { step++; s.step(); }
  return { violation: c.check.violations[0] ?? "", step, committed: c.check.committed.length, leaders: c.check.leaderOf.size, truncations: c.check.truncations, counts: c.counts };
}
