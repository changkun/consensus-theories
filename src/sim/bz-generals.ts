// The Byzantine generals of chapter 5, as Lamport, Shostak and Pease state the
// problem (1982): a commander sends an order to n - 1 lieutenants, some of whom,
// the commander included, may be traitors.
//
//   IC1  All loyal lieutenants obey the same order.
//   IC2  If the commander is loyal, every loyal lieutenant obeys the order he sends.
//
// Two message systems. Oral messages (their A1-A3): every message is delivered,
// the receiver knows who sent it, and a missing message is noticed; a traitor
// may say anything. Signed messages add A4: a loyal general's signature cannot
// be forged, so a traitor can pass an order on or keep it back, but cannot
// change what a loyal commander signed.
//
// Algorithms. OM(m) (their section 3), recursive: the commander sends his value
// to every lieutenant; for m > 0 each lieutenant passes the value it received on
// to the others with OM(m - 1), and each then takes the majority of the values it
// holds (RETREAT when there is none, and for a missing message). SM(1) (their
// section 4, m = 1): each lieutenant passes the commander's signed order on once
// and obeys choice(V) of the set V of orders it holds, where choice of one order
// is that order and anything else is RETREAT. "No relay" is OM(0): every
// lieutenant obeys the commander's message, which is the rule the chapter
// switches off.
//
// Nothing here draws. A run is a list of messages and, for each loyal
// lieutenant, the values it held and the order it obeys.

export type V = "A" | "R"; // attack, retreat
export type Sent = V | null; // null: no message, which the receiver notices (A3)

export const RETREAT: V = "R";

// A traitor's behaviour: for a message the traitor sends, given the path the
// value came along (commander first, the traitor last) and the recipient, what
// it sends instead of the honest value. Returning `honest` is telling the truth.
export type Lie = (path: number[], to: number, honest: Sent) => Sent;

export interface Msg {
  round: number; // 1: from the commander; 2: passed on by a lieutenant; ...
  from: number;
  to: number;
  path: number[]; // the generals the value passed through, sender last
  value: Sent; // what arrived
  honest: Sent; // what the sender would have sent had it followed the algorithm
  rejected?: boolean; // signed messages only: a forged signature, which the receiver discards
}

export interface Held {
  general: number;
  values: Array<{ path: number[]; value: V }>; // the values the decision used, in the order of the algorithm
  obeys: V;
}

export interface Run {
  n: number;
  traitors: number[];
  order: V; // the loyal commander's order (ignored when the commander is a traitor)
  msgs: Msg[];
  held: Held[]; // loyal lieutenants only
  ic1: boolean;
  ic2: boolean | null; // null when the commander is a traitor
}

export type Protocol = "om" | "norelay" | "sm";

export const COMMANDER = 0;

export function majority(vals: V[]): V {
  const a = vals.filter((v) => v === "A").length;
  if (2 * a > vals.length) return "A";
  if (2 * (vals.length - a) > vals.length) return "R";
  return RETREAT;
}

export function choice(set: Set<V>): V {
  return set.size === 1 ? [...set][0] : RETREAT;
}

const truth: Lie = (_p, _t, honest) => honest;

function verdict(n: number, traitors: number[], order: V, held: Held[]): { ic1: boolean; ic2: boolean | null } {
  const obeys = held.map((h) => h.obeys);
  const ic1 = obeys.every((v) => v === obeys[0]);
  const ic2 = traitors.includes(COMMANDER) ? null : obeys.every((v) => v === order);
  return { ic1, ic2 };
}

// OM(m) with n generals; general 0 is the commander, 1..n-1 the lieutenants.
export function om(n: number, m: number, traitors: number[], order: V, lie: Lie = truth): Run {
  const bad = new Set(traitors);
  const msgs: Msg[] = [];
  // Returns, for each lieutenant in `lts`, the value it obtains from this
  // invocation, and records the values each loyal lieutenant combined.
  const used = new Map<number, Array<{ path: number[]; value: V }>>();
  function call(level: number, commander: number, lts: number[], value: Sent, path: number[], round: number, top: boolean): Map<number, V> {
    const got = new Map<number, V>();
    for (const i of lts) {
      const sent = bad.has(commander) ? lie(path, i, value) : value;
      msgs.push({ round, from: commander, to: i, path, value: sent, honest: value });
      got.set(i, sent ?? RETREAT);
    }
    if (level === 0) return got;
    const sub = new Map<number, Map<number, V>>();
    for (const j of lts) sub.set(j, call(level - 1, j, lts.filter((x) => x !== j), got.get(j)!, [...path, j], round + 1, false));
    const out = new Map<number, V>();
    for (const i of lts) {
      const vals: Array<{ path: number[]; value: V }> = lts.map((j) => (j === i ? { path, value: got.get(i)! } : { path: [...path, j], value: sub.get(j)!.get(i)! }));
      out.set(i, majority(vals.map((x) => x.value)));
      if (top) used.set(i, vals);
    }
    return out;
  }
  const lts = Array.from({ length: n - 1 }, (_, i) => i + 1);
  const res = call(m, COMMANDER, lts, order, [COMMANDER], 1, true);
  const held: Held[] = lts.filter((i) => !bad.has(i)).map((i) => ({
    general: i,
    values: used.get(i) ?? [{ path: [COMMANDER], value: res.get(i)! }],
    obeys: res.get(i)!,
  }));
  return { n, traitors: [...traitors].sort(), order, msgs, held, ...verdict(n, traitors, order, held) };
}

// SM(1): signed messages, one round of passing on. It is meant for at most one
// traitor (SM(m) copes with m), and the model here covers only that case.
export function sm1(n: number, traitors: number[], order: V, lie: Lie = truth): Run {
  if (traitors.length > 1) throw new Error("sm1 models at most one traitor");
  const bad = new Set(traitors);
  const msgs: Msg[] = [];
  const lts = Array.from({ length: n - 1 }, (_, i) => i + 1);
  const fromC = new Map<number, Sent>();
  for (const i of lts) {
    const sent = bad.has(COMMANDER) ? lie([COMMANDER], i, order) : order;
    msgs.push({ round: 1, from: COMMANDER, to: i, path: [COMMANDER], value: sent, honest: order });
    fromC.set(i, sent);
  }
  // Each lieutenant passes on the signed order it received (if any) to the
  // others. A traitorous lieutenant may keep it back; any other order it sends
  // would need the loyal commander's signature, which it cannot forge, so a
  // loyal receiver discards it.
  const relayed = new Map<number, Array<{ path: number[]; value: V }>>();
  for (const i of lts) relayed.set(i, []);
  for (const j of lts) {
    const own = fromC.get(j) ?? null;
    if (own === null && !bad.has(j)) continue;
    for (const i of lts) {
      if (i === j) continue;
      let sent: Sent = own;
      let rejected = false;
      if (bad.has(j)) {
        sent = lie([COMMANDER, j], i, own);
        if (sent !== null && sent !== own) rejected = true;
      }
      if (sent === null) continue;
      msgs.push({ round: 2, from: j, to: i, path: [COMMANDER, j], value: sent, honest: own, rejected: rejected || undefined });
      if (!rejected) relayed.get(i)!.push({ path: [COMMANDER, j], value: sent });
    }
  }
  const held: Held[] = lts.filter((i) => !bad.has(i)).map((i) => {
    const vals: Array<{ path: number[]; value: V }> = [];
    const c = fromC.get(i);
    if (c) vals.push({ path: [COMMANDER], value: c });
    vals.push(...relayed.get(i)!);
    return { general: i, values: vals, obeys: choice(new Set(vals.map((x) => x.value))) };
  });
  return { n, traitors: [...traitors].sort(), order, msgs, held, ...verdict(n, traitors, order, held) };
}

export function run(protocol: Protocol, n: number, traitors: number[], order: V, lie: Lie = truth): Run {
  if (protocol === "sm") return sm1(n, traitors, order, lie);
  return om(n, protocol === "norelay" ? 0 : 1, traitors, order, lie);
}

// ---- One traitor, its messages listed ------------------------------------------
//
// With one traitor and the one-round protocols above, the traitor's messages are
// few: the commander's n - 1 orders, or a lieutenant's n - 2 messages passing the
// order on. A pattern is a string with one character per such message, in the
// order of the recipients: "A", "R", or "-" (no message). This is how the figure
// and the chapter's examples write a traitor's behaviour.

export function traitorSlots(n: number, traitor: number, protocol: Protocol): number[] {
  const lts = Array.from({ length: n - 1 }, (_, i) => i + 1);
  if (traitor === COMMANDER) return lts;
  if (protocol === "norelay") return [];
  return lts.filter((i) => i !== traitor);
}

export function patternLie(n: number, traitor: number, protocol: Protocol, pattern: string): Lie {
  const slots = traitorSlots(n, traitor, protocol);
  return (path, to, honest) => {
    if (path[path.length - 1] !== traitor) return honest;
    const k = slots.indexOf(to);
    const ch = k >= 0 ? pattern[k] : undefined;
    if (ch === "A" || ch === "R") return ch;
    if (ch === "-") return null;
    return honest;
  };
}

export function runPattern(protocol: Protocol, n: number, traitor: number | null, order: V, pattern: string): Run {
  if (traitor === null) return run(protocol, n, [], order);
  return run(protocol, n, [traitor], order, patternLie(n, traitor, protocol, pattern));
}

// Every pattern of a traitor's messages over the given alphabet.
export function allPatterns(len: number, alphabet = "AR-"): string[] {
  let out = [""];
  for (let k = 0; k < len; k++) out = out.flatMap((s) => [...alphabet].map((c) => s + c));
  return out;
}

// What one loyal lieutenant sees in a run: the messages addressed to it. Two
// runs a lieutenant cannot tell apart give it the same view.
export function viewOf(r: Run, general: number): string {
  return r.msgs.filter((m) => m.to === general && !m.rejected).map((m) => `${m.path.join(">")}:${m.value ?? "-"}`).sort().join(" ");
}

// ---- Three generals: every decision rule fails ------------------------------------
//
// With three generals and the message pattern of OM(1) (one order from the
// commander, then each lieutenant tells the other what it received), a
// lieutenant's decision can depend only on the two values it holds. A decision
// rule is a function of those two values: 16 of them. For every pair of rules,
// some single-traitor behaviour breaks IC1 or IC2. This covers that message
// pattern only; the general impossibility is the theorem of Pease, Shostak and
// Lamport (1980).

export type Rule = (fromCommander: V, fromOther: V) => V;

export function allRules(): Rule[] {
  const vs: V[] = ["A", "R"];
  const out: Rule[] = [];
  for (let bits = 0; bits < 16; bits++) {
    const table = new Map<string, V>();
    let k = 0;
    for (const a of vs) for (const b of vs) table.set(a + b, bits & (1 << k++) ? "A" : "R");
    out.push((a, b) => table.get(a + b)!);
  }
  return out;
}

// The first single-traitor behaviour (oral messages, values A or R) that breaks
// IC1 or IC2 for this pair of rules, or null if none does.
export function breakThree(rule1: Rule, rule2: Rule): string | null {
  const vs: V[] = ["A", "R"];
  const rules = [rule1, rule2];
  // A loyal commander with order o; lieutenant t is the traitor and tells the other any value.
  for (const o of vs) for (const t of [1, 2]) for (const said of vs) {
    const loyal = 3 - t;
    if (rules[loyal - 1](o, said) !== o) return `loyal commander ${o}, L${t} says ${said}: L${loyal} disobeys (IC2)`;
  }
  // A traitorous commander sends a1 to L1 and a2 to L2; the lieutenants report truthfully.
  for (const a1 of vs) for (const a2 of vs) {
    if (rule1(a1, a2) !== rule2(a2, a1)) return `traitorous commander ${a1}/${a2}: L1 and L2 differ (IC1)`;
  }
  return null;
}

// ---- Quorums among 3f + 1 replicas ---------------------------------------------------

// Two quorums of q out of n replicas share at least 2q - n of them.
export const minShared = (n: number, q: number) => Math.max(0, 2 * q - n);
// Of those, at most f are faulty: at least this many are correct.
export const minCorrectShared = (n: number, q: number, f: number) => Math.max(0, 2 * q - n - f);
// A quorum can be gathered while f replicas stay silent only if q <= n - f.
export const reachable = (n: number, q: number, f: number) => q <= n - f;
// The quorum sizes that are both reachable and share a correct replica.
export function goodQuorums(n: number, f: number): number[] {
  const out: number[] = [];
  for (let q = 1; q <= n; q++) if (reachable(n, q, f) && minCorrectShared(n, q, f) >= 1) out.push(q);
  return out;
}
