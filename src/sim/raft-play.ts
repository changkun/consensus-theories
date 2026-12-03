// A Raft cluster in lockstep time, for the figure in which the reader crashes
// servers and splits the network. One tick of the figure is one tick of every
// running clock followed by the delivery of every message in flight, and of
// the messages these produce: the network is much faster than a tick, as the
// paper's timing requirement asks (broadcastTime ≪ electionTimeout). The
// reader's actions are kept as a string and replayed from the start, so the
// state is a pure function of the string.
//
//   t     one tick              t12   twelve ticks
//   p     a client command reaches the leader (the running leader of the
//         highest term), which replicates it at once
//   c3    S3 crashes, or restarts if it is down
//   i     the leader and one follower are cut off from the other servers
//   h     the network heals

import { Cluster, type Timeouts } from "./raft-cluster.ts";
import type { Role } from "./raft.ts";

export const TOKEN = /^(t\d*|p|c\d|i|h)$/;
export const parseActions = (s: string): string[] => s.split(/\s+/).filter(Boolean);

export interface Tick {
  roles: Array<Role | "down">; // roles[0] is S1
  terms: number[];
  leader: number; // a running leader on the side of a majority, or 0
  leaderTerm: number;
}

export interface Play {
  cluster: Cluster;
  ticks: Tick[]; // one record per tick, after it
  note: Note | null; // what the last action did
  commands: number; // commands proposed so far
}

export type Note =
  | { t: "tick"; ticks: number; elections: Array<{ id: number; term: number }>; won: Array<{ id: number; term: number }> }
  | { t: "propose"; id: number; cmd: string }
  | { t: "noLeader" }
  | { t: "crash" | "restart"; id: number }
  | { t: "isolate"; ids: number[] }
  | { t: "heal" };

// The running leader of the highest term among those that can reach a
// majority of the servers, or 0: the leader that can commit.
export function effectiveLeader(c: Cluster): number {
  const n = c.size();
  let best = 0;
  for (let id = 1; id <= n; id++) {
    if (c.down[id] || c.nodes[id].role !== "leader") continue;
    let reach = 0;
    for (let j = 1; j <= n; j++) if (!c.down[j] && c.group[j] === c.group[id]) reach++;
    if (reach > Math.floor(n / 2) && (best === 0 || c.nodes[id].currentTerm > c.nodes[best].currentTerm)) best = id;
  }
  return best;
}

function record(c: Cluster): Tick {
  const roles: Array<Role | "down"> = [], terms: number[] = [];
  for (let id = 1; id <= c.size(); id++) {
    roles.push(c.down[id] ? "down" : c.nodes[id].role);
    terms.push(c.nodes[id].currentTerm);
  }
  const leader = effectiveLeader(c);
  return { roles, terms, leader, leaderTerm: leader ? c.nodes[leader].currentTerm : 0 };
}

export function play(n: number, timeouts: Timeouts, actions: string): Play {
  const c = new Cluster(n, timeouts);
  const ticks: Tick[] = [];
  let note: Note | null = null, commands = 0;
  for (const tok of parseActions(actions)) {
    if (tok[0] === "t") {
      const k = tok.length > 1 ? Number(tok.slice(1)) : 1;
      const elections: Array<{ id: number; term: number }> = [], won: Array<{ id: number; term: number }> = [];
      for (let i = 0; i < k; i++) {
        const before = c.nodes.map((x) => (x ? { role: x.role, term: x.currentTerm } : null));
        c.tickAll();
        for (let id = 1; id <= n; id++) {
          if (c.nodes[id].role === "candidate" && before[id]!.term !== c.nodes[id].currentTerm) elections.push({ id, term: c.nodes[id].currentTerm });
        }
        c.deliverAll();
        for (let id = 1; id <= n; id++) {
          if (c.nodes[id].role === "leader" && (before[id]!.role !== "leader" || before[id]!.term !== c.nodes[id].currentTerm)) won.push({ id, term: c.nodes[id].currentTerm });
        }
        ticks.push(record(c));
      }
      note = { t: "tick", ticks: k, elections, won };
    } else if (tok === "p") {
      const id = c.leader();
      if (!id) { note = { t: "noLeader" }; continue; }
      commands++;
      const cmd = `k${commands}=${commands}`;
      c.propose(id, cmd);
      c.deliverAll();
      note = { t: "propose", id, cmd };
    } else if (tok[0] === "c") {
      const id = Number(tok.slice(1));
      if (id < 1 || id > n) continue;
      if (c.down[id]) { c.restart(id); note = { t: "restart", id }; } else { c.crash(id); note = { t: "crash", id }; }
    } else if (tok === "i") {
      const id = c.leader();
      if (!id) { note = { t: "noLeader" }; continue; }
      const other = id === n ? 1 : id + 1;
      const rest: number[] = [];
      for (let j = 1; j <= n; j++) if (j !== id && j !== other) rest.push(j);
      c.partition([[id, other], rest]);
      note = { t: "isolate", ids: [id, other] };
    } else if (tok === "h") {
      c.heal();
      note = { t: "heal" };
    }
  }
  return { cluster: c, ticks, note, commands };
}

// The stretches of ticks without a leader that can commit: [first, last] tick
// numbers, counted from 1.
export function pauses(ticks: Tick[]): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  let start = 0;
  ticks.forEach((t, i) => {
    if (!t.leader && !start) start = i + 1;
    if (t.leader && start) { out.push([start, i]); start = 0; }
  });
  if (start) out.push([start, ticks.length]);
  return out;
}
