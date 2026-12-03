// State machine replication in miniature, for the first figure of the
// impossibility chapter. A replica is a deterministic state machine: a state
// (here two integer registers, x and y) and commands that map a state to a
// state, after Lamport's "Time, Clocks, and the Ordering of Events in a
// Distributed System" (1978). Replicas that start in the same state and
// execute the same commands in the same order end in the same state; replicas
// that execute them in different orders may not, unless the commands commute
// (Schneider, "Implementing Fault-Tolerant Services Using the State Machine
// Approach", 1990, section 3: two requests commute when processing them in
// either order gives the same outputs and final state).

export interface KV { x: number; y: number }
export type Command = { id: string; reg: keyof KV; op: "set" | "add"; arg: number };

export const COMMANDS: Command[] = [
  { id: "c1", reg: "x", op: "set", arg: 5 },
  { id: "c2", reg: "x", op: "add", arg: 1 },
  { id: "c3", reg: "y", op: "add", arg: 1 },
];

export const START: KV = { x: 0, y: 0 };

export function exec(s: KV, c: Command): KV {
  const out = { ...s };
  out[c.reg] = c.op === "set" ? c.arg : s[c.reg] + c.arg;
  return out;
}

// The states a replica passes through when it executes the commands in `order`.
export function trace(order: string[], start: KV = START, cmds: Command[] = COMMANDS): KV[] {
  const byId = new Map(cmds.map((c) => [c.id, c]));
  const out = [start];
  for (const id of order) out.push(exec(out[out.length - 1], byId.get(id)!));
  return out;
}

export const same = (a: KV, b: KV) => a.x === b.x && a.y === b.y;

// Do two commands commute, from every state in a small grid of states?
export function commute(a: Command, b: Command): boolean {
  for (let x = -3; x <= 6; x++) for (let y = -3; y <= 6; y++) {
    const s = { x, y };
    if (!same(exec(exec(s, a), b), exec(exec(s, b), a))) return false;
  }
  return true;
}

// The six orders of three commands.
export const ORDERS: string[][] = [
  ["c1", "c2", "c3"], ["c1", "c3", "c2"], ["c2", "c1", "c3"], ["c2", "c3", "c1"], ["c3", "c1", "c2"], ["c3", "c2", "c1"],
];
