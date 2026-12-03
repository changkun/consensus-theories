// Rules for a choice between two options, and May's conditions on them, for the
// section on May's theorem (zh/preference/08-majority.md, sec-mj-two). Nothing here
// draws.
//
// The setting follows List's statement of the theorem (Stanford Encyclopedia of
// Philosophy, "Social Choice Theory", section 2): n voters, each votes +1 for the
// first option or -1 for the second (no abstention); a rule maps every profile of
// votes to +1 (the first option), -1 (the second) or 0 (a tie). A rule is stored as
// a table with one decision per profile, the profile read as a bit pattern: bit i
// set means voter i votes +1.

export type Vote = 1 | -1;
export type Decision = 1 | 0 | -1;
export type RuleTable = Decision[]; // index: the profile's bit pattern

export function profiles(n: number): Vote[][] {
  return Array.from({ length: 1 << n }, (_, s) => Array.from({ length: n }, (_, i) => (((s >> i) & 1) ? 1 : -1) as Vote));
}

export const indexOf = (v: Vote[]) => v.reduce((a, x, i) => a | ((x === 1 ? 1 : 0) << i), 0);
const sum = (v: Vote[]) => v.reduce<number>((a, b) => a + b, 0);
const sign = (x: number): Decision => (x > 0 ? 1 : x < 0 ? -1 : 0);

// A rule given as a function of the votes, turned into its table.
export function tabulate(n: number, f: (v: Vote[]) => Decision): RuleTable {
  return profiles(n).map(f);
}

// ---- Named rules ----------------------------------------------------------------

// Majority rule: the option with more votes, a tie when the counts are equal.
export const majority = (v: Vote[]): Decision => sign(sum(v));
// Voter i alone decides.
export const dictator = (i: number) => (v: Vote[]): Decision => v[i];
// The first option needs at least k votes; otherwise the second (the default) is kept.
export const defaultUnless = (k: number) => (v: Vote[]): Decision => (v.filter((x) => x === 1).length >= k ? 1 : -1);
// Either option needs at least k votes; otherwise nothing is decided (a tie).
export const supermajority = (k: number) => (v: Vote[]): Decision => {
  const yes = v.filter((x) => x === 1).length, no = v.length - yes;
  return yes >= k ? 1 : no >= k ? -1 : 0;
};
// The option a majority voted against.
export const inverseMajority = (v: Vote[]): Decision => sign(-sum(v));
// Always a tie.
export const alwaysTie = (_v: Vote[]): Decision => 0;

// ---- May's conditions ---------------------------------------------------------------

// Anonymity: profiles that are permutations of each other get the same decision.
// With two options, a permutation keeps the number of +1 votes, and the number of +1
// votes is all a permutation keeps.
export function anonymous(n: number, t: RuleTable): boolean {
  const byCount = new Map<number, Decision>();
  return profiles(n).every((v, i) => {
    const k = sum(v);
    if (!byCount.has(k)) byCount.set(k, t[i]);
    return byCount.get(k) === t[i];
  });
}

// Neutrality: reversing every vote reverses the decision.
export function neutral(n: number, t: RuleTable): boolean {
  return profiles(n).every((v, i) => t[indexOf(v.map((x) => -x as Vote))] === -t[i]);
}

// Positive responsiveness, as List states it: if one voter changes a vote from -1 to
// +1 and the others keep theirs, a decision of +1 stays +1 and a tie becomes +1. The
// same holds in the other direction, by the same condition read for the second option.
export function positivelyResponsive(n: number, t: RuleTable): boolean {
  return profiles(n).every((v, i) => v.every((x, k) => {
    const w = v.slice() as Vote[];
    w[k] = -x as Vote;
    const j = indexOf(w);
    if (x === -1 && t[i] >= 0 && t[j] !== 1) return false; // a change toward the first option
    if (x === 1 && t[i] <= 0 && t[j] !== -1) return false; // a change toward the second
    return true;
  }));
}

// The weaker condition, monotonicity: such a change never moves the decision away from
// the option gaining the vote (a win stays a win, a tie stays at least a tie).
export function monotone(n: number, t: RuleTable): boolean {
  return profiles(n).every((v, i) => v.every((x, k) => {
    const w = v.slice() as Vote[];
    w[k] = -x as Vote;
    const j = indexOf(w);
    return x === -1 ? t[j] >= t[i] : t[j] <= t[i];
  }));
}

export interface Conditions { anonymous: boolean; neutral: boolean; positive: boolean; monotone: boolean }
export function conditions(n: number, t: RuleTable): Conditions {
  return { anonymous: anonymous(n, t), neutral: neutral(n, t), positive: positivelyResponsive(n, t), monotone: monotone(n, t) };
}

// Every rule for n voters (3^(2^n) of them; n at most 3), sorted by which of the three
// conditions of the theorem each satisfies. The key spells the conditions met:
// "A" anonymity, "N" neutrality, "P" positive responsiveness, "-" for one not met.
export function census(n: number): { total: number; counts: Record<string, number>; rules: Record<string, RuleTable[]> } {
  if (n > 3) throw new Error("census tries every rule: at most 3 voters");
  const P = 1 << n, total = 3 ** P;
  const counts: Record<string, number> = {}, rules: Record<string, RuleTable[]> = {};
  for (let code = 0; code < total; code++) {
    const t: RuleTable = [];
    let c = code;
    for (let i = 0; i < P; i++) { t.push(((c % 3) - 1) as Decision); c = Math.floor(c / 3); }
    const key = `${anonymous(n, t) ? "A" : "-"}${neutral(n, t) ? "N" : "-"}${positivelyResponsive(n, t) ? "P" : "-"}`;
    counts[key] = (counts[key] ?? 0) + 1;
    if (key !== "---") (rules[key] ??= []).push(t);
  }
  return { total, counts, rules };
}
