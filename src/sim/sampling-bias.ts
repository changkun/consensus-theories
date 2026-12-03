// The sampling advantage of shared information and a constructed hidden
// profile, for the discussion chapter (zh/truth/17-discussion.md, sections
// sec-ds-hidden and sec-ds-why).
//
// Sampling model. Each member who holds an item mentions it during the
// discussion with probability r, and members mention independently of one
// another. An item held by k members then comes up at least once with
// probability 1 - (1 - r)^k. Reimer, Reimer and Czienskowski (2010, eqs. 3-4)
// state the two ends of this as Stasser and Titus's (1987) model: an item held
// by one member is mentioned with probability r, an item held by all n with
// probability 1 - (1 - r)^n. The k-of-n form in between is the book's
// generalization.
//
// Constructed hidden profile. Three members, three options (A, B, C), and
// items that each count +1 (a point for the option) or -1 (a point against
// it). Shared items are held by all three members; each unshared item is held
// by exactly one. The numbers are made up for the book: each member's own
// items favour A, while all the items together favour B. The tally of an
// option is the number of points for it minus the number against it.

/** Probability that an item held by k members is mentioned at least once. */
export function mentionProb(k: number, r: number): number {
  if (!(k >= 0) || !Number.isInteger(k)) throw new Error(`k must be a whole number >= 0, not ${k}`);
  if (!(r >= 0 && r <= 1)) throw new Error(`r must lie in [0, 1], not ${r}`);
  return 1 - (1 - r) ** k;
}

/** Shared (k = n) against unshared (k = 1): the probabilities and their difference. */
export function advantage(n: number, r: number) {
  const shared = mentionProb(n, r), unshared = mentionProb(1, r);
  return { shared, unshared, diff: shared - unshared, ratio: unshared > 0 ? shared / unshared : n };
}

/** The table printed in the chapter: rows r, columns k. */
export const TABLE_R = [0.1, 0.2, 0.3, 0.5, 0.7] as const;
export const TABLE_K = [1, 2, 3] as const;
export function table(): number[][] {
  return TABLE_R.map((r) => TABLE_K.map((k) => mentionProb(k, r)));
}

// ---------------------------------------------------------------------------
// The constructed profile.

export type Option = "A" | "B" | "C";
export const OPTIONS: Option[] = ["A", "B", "C"];
export const MEMBERS = [0, 1, 2] as const;

export interface Item {
  id: string;
  option: Option;
  sign: 1 | -1;
  /** The members who hold it: all three for a shared item, one for an unshared item. */
  holders: number[];
}

const ALL = [0, 1, 2];
function shared(option: Option, sign: 1 | -1, count: number): Item[] {
  return Array.from({ length: count }, (_, i) => ({ id: `${option}${sign > 0 ? "+" : "-"}s${i + 1}`, option, sign, holders: ALL }));
}
function unshared(option: Option, sign: 1 | -1, perMember: number): Item[] {
  const out: Item[] = [];
  for (const m of ALL) for (let i = 0; i < perMember; i++) {
    out.push({ id: `${option}${sign > 0 ? "+" : "-"}m${m + 1}${perMember > 1 ? String.fromCharCode(97 + i) : ""}`, option, sign, holders: [m] });
  }
  return out;
}

/**
 * A: 3 shared points for, 3 unshared points against (one per member).
 * B: 1 shared point against, 6 unshared points for (two per member).
 * C: 1 shared point for, 2 shared points against, 3 unshared points for (one per member).
 */
export const PROFILE: Item[] = [
  ...shared("A", 1, 3), ...unshared("A", -1, 1),
  ...shared("B", -1, 1), ...unshared("B", 1, 2),
  ...shared("C", 1, 1), ...shared("C", -1, 2), ...unshared("C", 1, 1),
];

export const isShared = (it: Item) => it.holders.length === MEMBERS.length;

/** Tally of each option over the items that pass `keep`. */
export function tally(items: Item[], keep: (it: Item) => boolean = () => true): Record<Option, number> {
  const t: Record<Option, number> = { A: 0, B: 0, C: 0 };
  for (const it of items) if (keep(it)) t[it.option] += it.sign;
  return t;
}

/** What one member sees: the shared items and that member's own unshared items. */
export function memberTally(m: number, items: Item[] = PROFILE) {
  return tally(items, (it) => it.holders.includes(m));
}

/** What the group knows when the members in `voiced` say all their unshared items (shared items are known to all). */
export function groupTally(voiced: number[], items: Item[] = PROFILE) {
  return tally(items, (it) => isShared(it) || it.holders.some((h) => voiced.includes(h)));
}

/** The option with the strictly highest tally, or null on a tie at the top. */
export function winner(t: Record<Option, number>): Option | null {
  const best = Math.max(...OPTIONS.map((o) => t[o]));
  const top = OPTIONS.filter((o) => t[o] === best);
  return top.length === 1 ? top[0] : null;
}

export function counts(items: Item[] = PROFILE) {
  const sh = items.filter(isShared).length;
  return { total: items.length, shared: sh, unshared: items.length - sh, perMember: MEMBERS.map((m) => items.filter((it) => it.holders.includes(m)).length) };
}

// ---------------------------------------------------------------------------
// Which option the mentioned items favour, when each holder mentions each item
// with probability r. The group is taken to weigh every item mentioned at
// least once, and nothing else (the idealization Lightle, Kagel and Arkes use
// for their reference-point model). Items belong to one option each, so the
// three tallies are independent and their distributions can be convolved.

type Dist = Map<number, number>;

function optionDist(option: Option, r: number, items: Item[]): Dist {
  let d: Dist = new Map([[0, 1]]);
  for (const it of items) {
    if (it.option !== option) continue;
    const q = mentionProb(it.holders.length, r);
    const next: Dist = new Map();
    for (const [v, p] of d) {
      next.set(v, (next.get(v) ?? 0) + p * (1 - q));
      next.set(v + it.sign, (next.get(v + it.sign) ?? 0) + p * q);
    }
    d = next;
  }
  return d;
}

/** Probability that each option has the strictly highest tally of mentioned items, and of a tie at the top. */
export function mentionedWinner(r: number, items: Item[] = PROFILE): Record<Option | "tie", number> {
  const D = Object.fromEntries(OPTIONS.map((o) => [o, optionDist(o, r, items)])) as Record<Option, Dist>;
  const below = (d: Dist, v: number) => { let s = 0; for (const [x, p] of d) if (x < v) s += p; return s; };
  const out: Record<Option | "tie", number> = { A: 0, B: 0, C: 0, tie: 0 };
  for (const o of OPTIONS) {
    const others = OPTIONS.filter((x) => x !== o);
    for (const [v, p] of D[o]) out[o] += p * others.reduce((acc, x) => acc * below(D[x], v), 1);
  }
  out.tie = Math.max(0, 1 - out.A - out.B - out.C);
  return out;
}

/** Probability of a tie at the top of the mentioned tally that includes the given option. */
export function tieWith(option: Option, r: number, items: Item[] = PROFILE): number {
  const D = Object.fromEntries(OPTIONS.map((o) => [o, optionDist(o, r, items)])) as Record<Option, Dist>;
  const below = (d: Dist, v: number) => { let s = 0; for (const [x, p] of d) if (x < v) s += p; return s; };
  const atMost = (d: Dist, v: number) => { let s = 0; for (const [x, p] of d) if (x <= v) s += p; return s; };
  const others = OPTIONS.filter((x) => x !== option);
  let s = 0;
  for (const [v, p] of D[option]) {
    // The others all at most v, and not all strictly below v: at least one ties at v.
    s += p * (others.reduce((acc, x) => acc * atMost(D[x], v), 1) - others.reduce((acc, x) => acc * below(D[x], v), 1));
  }
  return s;
}

/** The smallest r (to 1e-6) at which the mentioned items favour B with probability above one half. */
export function halfwayR(items: Item[] = PROFILE): number {
  let lo = 0, hi = 1;
  if (mentionedWinner(hi, items).B <= 0.5) return NaN;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (mentionedWinner(mid, items).B > 0.5) hi = mid; else lo = mid;
  }
  return hi;
}

/** Expected tally of the mentioned items: each item counts its sign times the chance it is mentioned at least once. */
export function expectedTally(r: number, items: Item[] = PROFILE): Record<Option, number> {
  const out: Record<Option, number> = { A: 0, B: 0, C: 0 };
  for (const it of items) out[it.option] += it.sign * mentionProb(it.holders.length, r);
  return out;
}
