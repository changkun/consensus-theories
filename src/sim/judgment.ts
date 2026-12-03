// Judgment aggregation over propositional formulas, for the chapter on judgment
// aggregation (zh/truth/15-judgment.md). Nothing here draws.
//
// The setting follows List and Pettit (2002) and Dietrich and List (2007). An agenda is
// a list of un-negated propositions ("items"), each standing for the pair {φ, ¬φ}, built
// from a few atoms, with an optional background constraint (a legal doctrine, the
// transitivity of a ranking) that every judgment must respect. A complete judgment set
// answers every pair: true accepts φ, false accepts ¬φ. A set is consistent when some
// truth assignment of the atoms satisfies the constraint and makes every accepted member
// true; this is checked by running through the truth table.
//
// List and Pettit write consistency as "never φ and ¬φ together" plus deductive closure
// (their note 3). For complete sets the two formulations agree, and the tests check it.
//
// A collective outcome may accept both members of a pair, or neither, so rules return an
// Outcome: for each item, whether φ is accepted and whether ¬φ is accepted.

export type Formula =
  | { op: "atom"; i: number }
  | { op: "not"; a: Formula }
  | { op: "and" | "or" | "imp" | "iff"; a: Formula; b: Formula };

export const atom = (i: number): Formula => ({ op: "atom", i });
export const not = (a: Formula): Formula => ({ op: "not", a });
export const and = (a: Formula, b: Formula): Formula => ({ op: "and", a, b });
export const or = (a: Formula, b: Formula): Formula => ({ op: "or", a, b });
export const imp = (a: Formula, b: Formula): Formula => ({ op: "imp", a, b });
export const iff = (a: Formula, b: Formula): Formula => ({ op: "iff", a, b });
export const all = (fs: Formula[]): Formula => fs.reduce((x, y) => and(x, y));

// The value of a formula under an assignment: bit i of w is the value of atom i.
export function holds(f: Formula, w: number): boolean {
  switch (f.op) {
    case "atom": return ((w >> f.i) & 1) === 1;
    case "not": return !holds(f.a, w);
    case "and": return holds(f.a, w) && holds(f.b, w);
    case "or": return holds(f.a, w) || holds(f.b, w);
    case "imp": return !holds(f.a, w) || holds(f.b, w);
    case "iff": return holds(f.a, w) === holds(f.b, w);
  }
}

export interface Agenda {
  atoms: number;
  items: Formula[];
  constraint?: Formula;
}

// A judgment on each item: true accepts φ, false accepts ¬φ, null leaves the pair open.
export type Judgment = (boolean | null)[];
// Individuals hold complete judgment sets.
export type Profile = boolean[][];
// What a rule accepts on each pair.
export type Outcome = { pos: boolean; neg: boolean }[];

// ---- Agendas of the chapter ------------------------------------------------------

// The court: P (a valid contract), Q (a breach), and the conclusion written as P∧Q, as
// List and Pettit write it; the doctrine "liable iff both" is folded into the formula.
export const P = atom(0), Q = atom(1);
export const COURT: Agenda = { atoms: 2, items: [P, Q, and(P, Q)] };
// The same agenda with a third atom R for the conclusion and the doctrine as a constraint,
// as the Stanford Encyclopedia entry on belief merging writes it.
export const COURT_R: Agenda = { atoms: 3, items: [P, Q, atom(2)], constraint: iff(and(P, Q), atom(2)) };
// Kornhauser and Sager's criminal appeal (1986): reverse if the confession was coerced or
// the jury improperly selected.
export const APPEAL: Agenda = { atoms: 2, items: [P, Q, or(P, Q)] };
// The workers of List and Pettit's second matrix: serious danger, effective measure,
// bearable loss, and the pay sacrifice that needs all three.
export const WORKERS: Agenda = { atoms: 3, items: [atom(0), atom(1), atom(2), all([atom(0), atom(1), atom(2)])] };
// The premises alone, with no proposition connecting them.
export const PREMISES_ONLY: Agenda = { atoms: 2, items: [P, Q] };
// P, Q and "P if and only if Q". Its minimal inconsistent sets have three members, but
// negating two members of one leaves an inconsistent set again: part (ii) of Dietrich and
// List's minimal connectedness fails.
export const PARITY: Agenda = { atoms: 2, items: [P, Q, iff(P, Q)] };
// The preference agenda for three options x, y, z: atom 0 is "x before y", atom 1 "y
// before z", atom 2 "x before z"; the negation of "x before y" is "y before x", which
// asymmetry and connectedness make equivalent. Transitivity rules out the two cycles.
export const PREFERENCE3: Agenda = {
  atoms: 3,
  items: [atom(0), atom(1), atom(2)],
  constraint: not(or(all([atom(0), atom(1), not(atom(2))]), all([not(atom(0)), not(atom(1)), atom(2)]))),
};

// ---- Consistency -----------------------------------------------------------------

// The truth assignments that satisfy the constraint and every judgment made.
export function models(ag: Agenda, j: Judgment): number[] {
  const out: number[] = [];
  for (let w = 0; w < 1 << ag.atoms; w++) {
    if (ag.constraint && !holds(ag.constraint, w)) continue;
    if (j.every((v, i) => v === null || holds(ag.items[i], w) === v)) out.push(w);
  }
  return out;
}
export const consistent = (ag: Agenda, j: Judgment) => models(ag, j).length > 0;
export const complete = (j: Judgment) => j.every((v) => v !== null);

// Every complete and consistent judgment set on the agenda, in the order of the bits
// (item 0 is the highest bit, so [true, true, true] comes first).
export function judgmentSets(ag: Agenda): boolean[][] {
  const k = ag.items.length, out: boolean[][] = [];
  for (let s = (1 << k) - 1; s >= 0; s--) {
    const j = Array.from({ length: k }, (_, i) => ((s >> (k - 1 - i)) & 1) === 1);
    if (consistent(ag, j)) out.push(j);
  }
  return out;
}

// Deductive closure inside the agenda: every member entailed by the accepted ones is
// accepted. With the weak consistency of List and Pettit (no pair accepted twice).
export function deductivelyClosed(ag: Agenda, o: Outcome): boolean {
  const ms = modelsOfOutcome(ag, o);
  for (let i = 0; i < ag.items.length; i++) {
    if (ms.every((w) => holds(ag.items[i], w)) && !o[i].pos) return false;
    if (ms.every((w) => !holds(ag.items[i], w)) && !o[i].neg) return false;
  }
  return true;
}
function modelsOfOutcome(ag: Agenda, o: Outcome): number[] {
  const out: number[] = [];
  for (let w = 0; w < 1 << ag.atoms; w++) {
    if (ag.constraint && !holds(ag.constraint, w)) continue;
    if (o.every((x, i) => (!x.pos || holds(ag.items[i], w)) && (!x.neg || !holds(ag.items[i], w)))) out.push(w);
  }
  return out;
}
export const weaklyConsistent = (o: Outcome) => o.every((x) => !(x.pos && x.neg));
export const outcomeComplete = (o: Outcome) => o.every((x) => x.pos || x.neg);
export const outcomeConsistent = (ag: Agenda, o: Outcome) => modelsOfOutcome(ag, o).length > 0;
// Collective rationality: complete and consistent.
export const rational = (ag: Agenda, o: Outcome) => outcomeComplete(o) && outcomeConsistent(ag, o);

export const outcomeOf = (j: Judgment): Outcome => j.map((v) => ({ pos: v === true, neg: v === false }));
export const judgmentOf = (o: Outcome): Judgment | undefined =>
  o.some((x) => x.pos && x.neg) ? undefined : o.map((x) => (x.pos ? true : x.neg ? false : null));

// ---- Aggregation rules -------------------------------------------------------------

// How many individuals accept each item.
export const counts = (pr: Profile): number[] => pr[0].map((_, i) => pr.filter((j) => j[i]).length);

// Proposition-wise majority: a member of a pair is accepted when more than half accept it.
export function majority(pr: Profile): Judgment {
  const n = pr.length;
  return counts(pr).map((c) => (2 * c > n ? true : 2 * c < n ? false : null));
}

// A quota rule: a member is accepted when more than q·n individuals accept it.
export function quota(pr: Profile, q: number): Judgment {
  const n = pr.length;
  return counts(pr).map((c) => (c > q * n ? true : n - c > q * n ? false : null));
}

// Unanimity rule: a member is accepted when everyone accepts it.
export const unanimity = (pr: Profile): Judgment => counts(pr).map((c) => (c === pr.length ? true : c === 0 ? false : null));

// The dictatorship of individual i.
export const dictatorship = (i: number) => (pr: Profile): Judgment => pr[i].slice();
// The inverse dictatorship of individual i: each of i's judgments, negated.
export const inverseDictatorship = (i: number) => (pr: Profile): Judgment => pr[i].map((v) => !v);
// Accept an item when an odd number of the individuals in m accept it (Dietrich and List,
// note 10). With m of odd size, exactly one of an item and its negation has odd support.
export const parity = (m: number[]) => (pr: Profile): Judgment => pr[0].map((_, i) => m.filter((k) => pr[k][i]).length % 2 === 1);

// Premise-based: majority on the premises, then every other item is decided if the
// premises' majority judgments (with the constraint) settle it, and left open otherwise.
export function premiseBased(ag: Agenda, pr: Profile, premises: number[]): Judgment {
  const maj = majority(pr);
  const base: Judgment = ag.items.map((_, i) => (premises.includes(i) ? maj[i] : null));
  const ms = models(ag, base);
  return ag.items.map((f, i) => {
    if (premises.includes(i)) return base[i];
    if (ms.length && ms.every((w) => holds(f, w))) return true;
    if (ms.length && ms.every((w) => !holds(f, w))) return false;
    return null;
  });
}

// Conclusion-based: majority on the conclusions only; every other pair is left open.
export function conclusionBased(pr: Profile, conclusions: number[]): Judgment {
  const maj = majority(pr);
  return maj.map((v, i) => (conclusions.includes(i) ? v : null));
}

// A rule that treats a proposition and its negation differently: an un-negated item is
// accepted only if everyone accepts it, otherwise its negation is accepted. It is
// independent (each pair decided from that pair's column) but not systematic.
export const unanimousOrNegation = (pr: Profile): Judgment => counts(pr).map((c) => c === pr.length);

// An anonymous and systematic rule is a function of how many accept a member: member φ
// is accepted iff g[c] is true, where c individuals accept φ (and n − c accept ¬φ).
export function countRule(g: boolean[]) {
  return (pr: Profile): Outcome => {
    const n = pr.length;
    return counts(pr).map((c) => ({ pos: g[c], neg: g[n - c] }));
  };
}

// ---- Distance-based aggregation ----------------------------------------------------

// On how many pairs two complete judgment sets give different answers.
export const hamming = (a: boolean[], b: boolean[]) => a.reduce((s, v, i) => s + (v !== b[i] ? 1 : 0), 0);

export interface Candidate { set: boolean[]; consistent: boolean; perVoter: number[]; total: number }

// Every complete judgment set, consistent or not, with its distance to each individual
// and the total; in the order of judgmentSets (item 0 is the highest bit).
export function distanceTable(ag: Agenda, pr: Profile): Candidate[] {
  const k = ag.items.length, out: Candidate[] = [];
  for (let s = (1 << k) - 1; s >= 0; s--) {
    const set = Array.from({ length: k }, (_, i) => ((s >> (k - 1 - i)) & 1) === 1);
    const perVoter = pr.map((j) => hamming(set, j));
    out.push({ set, consistent: consistent(ag, set), perVoter, total: perVoter.reduce((a, b) => a + b, 0) });
  }
  return out;
}

// The minisum (Hamming) rule: the consistent complete sets with the least total distance.
// It may return several sets (a tie); a tie-breaking rule must then pick one.
export function distanceBased(ag: Agenda, pr: Profile): boolean[][] {
  const cs = distanceTable(ag, pr).filter((c) => c.consistent);
  const best = Math.min(...cs.map((c) => c.total));
  return cs.filter((c) => c.total === best).map((c) => c.set);
}

// ---- Profiles ----------------------------------------------------------------------

// Every n-tuple of complete consistent judgment sets.
export function allProfiles(ag: Agenda, n: number): Profile[] {
  const sets = judgmentSets(ag);
  let out: Profile[] = [[]];
  for (let i = 0; i < n; i++) out = out.flatMap((pr) => sets.map((s) => [...pr, s]));
  return out;
}

// A profile from counts of judgment sets: [[3, [true, false, false]], ...].
export const fromCounts = (groups: [number, boolean[]][]): Profile => groups.flatMap(([c, s]) => Array.from({ length: c }, () => s.slice()));

// The profile in List and Pettit's proof (appendix, Table 3) on the court agenda
// [P, Q, P∧Q]: individual 1 accepts P and Q, 2 accepts P only, 3 accepts Q only; beyond
// the third, an even-numbered individual accepts P and Q and an odd-numbered one neither.
export function listPettitProfile(n: number): Profile {
  return Array.from({ length: n }, (_, k) => {
    const i = k + 1;
    if (i === 1) return [true, true, true];
    if (i === 2) return [true, false, false];
    if (i === 3) return [false, true, false];
    return i % 2 === 0 ? [true, true, true] : [false, false, false];
  });
}

// Unidimensional alignment: the individuals can be ordered so that, for each item, those
// accepting it all lie to one side of those rejecting it.
export function aligned(pr: Profile): boolean {
  const n = pr.length;
  const perms = (xs: number[]): number[][] => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r])));
  return perms([...Array(n).keys()]).some((ord) =>
    pr[0].every((_, i) => {
      const col = ord.map((v) => pr[v][i]);
      let changes = 0;
      for (let t = 1; t < n; t++) if (col[t] !== col[t - 1]) changes++;
      return changes <= 1;
    }),
  );
}

// ---- Conditions on a rule, checked over every profile of n individuals ------------

export type Rule = (pr: Profile) => Outcome;
export const asRule = (f: (pr: Profile) => Judgment): Rule => (pr) => outcomeOf(f(pr));

const key = (o: Outcome) => o.map((x) => `${+x.pos}${+x.neg}`).join("");

export function anonymous(ag: Agenda, rule: Rule, n: number): boolean {
  // Swapping two neighbours generates every permutation.
  return allProfiles(ag, n).every((pr) => {
    const base = key(rule(pr));
    for (let i = 0; i + 1 < n; i++) {
      const q = pr.slice();
      [q[i], q[i + 1]] = [q[i + 1], q[i]];
      if (key(rule(q)) !== base) return false;
    }
    return true;
  });
}

// Independence (keyed by the member) and systematicity (one table for every member):
// the collective verdict on a member depends only on who accepts it.
function patternCheck(ag: Agenda, rule: Rule, n: number, perMember: boolean): boolean {
  const seen = new Map<string, boolean>();
  for (const pr of allProfiles(ag, n)) {
    const o = rule(pr);
    for (let i = 0; i < ag.items.length; i++)
      for (const sign of [true, false]) {
        const pattern = pr.map((j) => (j[i] === sign ? "1" : "0")).join("");
        const k = (perMember ? `${i}${sign ? "+" : "-"}:` : "") + pattern;
        const v = sign ? o[i].pos : o[i].neg;
        if (seen.has(k) && seen.get(k) !== v) return false;
        seen.set(k, v);
      }
  }
  return true;
}
export const independent = (ag: Agenda, rule: Rule, n: number) => patternCheck(ag, rule, n, true);
export const systematic = (ag: Agenda, rule: Rule, n: number) => patternCheck(ag, rule, n, false);
// Rational on every profile in the universal domain.
export const alwaysRational = (ag: Agenda, rule: Rule, n: number) => allProfiles(ag, n).every((pr) => rational(ag, rule(pr)));
export const alwaysConsistent = (ag: Agenda, rule: Rule, n: number) => allProfiles(ag, n).every((pr) => outcomeConsistent(ag, rule(pr)));
// The unanimity principle: a member that everyone accepts is collectively accepted.
export const unanimityPrinciple = (ag: Agenda, rule: Rule, n: number) =>
  allProfiles(ag, n).every((pr) => {
    const o = rule(pr);
    return counts(pr).every((c, i) => (c < n || o[i].pos) && (c > 0 || o[i].neg));
  });
// A dictatorship: some individual whose judgment set is the outcome on every profile.
export function dictatorial(ag: Agenda, rule: Rule, n: number): boolean {
  const prs = allProfiles(ag, n);
  return [...Array(n).keys()].some((d) => prs.every((pr) => key(rule(pr)) === key(outcomeOf(pr[d]))));
}

// ---- Agenda conditions of Dietrich and List (2007) -----------------------------------

// A member of the agenda: item i, un-negated (true) or negated (false).
export type Member = [number, boolean];
const members = (ag: Agenda): Member[] => ag.items.flatMap((_, i) => [[i, true], [i, false]] as Member[]);
function setConsistent(ag: Agenda, ms: Member[]): boolean {
  const j: Judgment = ag.items.map(() => null);
  for (const [i, s] of ms) {
    if (j[i] !== null && j[i] !== s) return false;
    j[i] = s;
  }
  return consistent(ag, j);
}
const subsets = <T>(xs: T[]): T[][] => xs.reduce<T[][]>((acc, x) => acc.concat(acc.map((s) => [...s, x])), [[]]);

export function minimalInconsistent(ag: Agenda): Member[][] {
  return subsets(members(ag)).filter((y) => !setConsistent(ag, y) && y.every((_, t) => setConsistent(ag, y.filter((_, u) => u !== t))));
}

// Minimal connectedness: (i) a minimal inconsistent subset of size at least 3, and (ii) a
// minimal inconsistent subset Y that negating an even-sized part Z of makes consistent.
export function minimallyConnected(ag: Agenda): boolean {
  const mis = minimalInconsistent(ag);
  const one = mis.some((y) => y.length >= 3);
  const two = mis.some((y) => subsets(y.map((_, t) => t)).some((z) =>
    z.length % 2 === 0 && z.length > 0 && setConsistent(ag, y.map(([i, s], t) => [i, z.includes(t) ? !s : s] as Member))));
  return one && two;
}

// p conditionally entails q with the help of Y: {p} ∪ Y and {¬q} ∪ Y are consistent and
// {p, ¬q} ∪ Y is not.
export function entailsGiven(ag: Agenda, p: Member, q: Member, y: Member[]): boolean {
  const nq: Member = [q[0], !q[1]];
  return setConsistent(ag, [p, ...y]) && setConsistent(ag, [nq, ...y]) && !setConsistent(ag, [p, nq, ...y]);
}
// p conditionally entails q: with the help of some subset Y of the agenda.
export const conditionallyEntails = (ag: Agenda, p: Member, q: Member) =>
  subsets(members(ag)).some((y) => entailsGiven(ag, p, q, y));
// The members other than p itself that p conditionally entails.
export const entailedBy = (ag: Agenda, p: Member): Member[] =>
  members(ag).filter((q) => !(q[0] === p[0] && q[1] === p[1]) && conditionallyEntails(ag, p, q));

// Path-connected: every contingent member reaches every other by conditional entailments.
export function pathConnected(ag: Agenda): boolean {
  const ms = members(ag).filter((m) => setConsistent(ag, [m]) && setConsistent(ag, [[m[0], !m[1]]]));
  const entails = (p: Member, q: Member) => conditionallyEntails(ag, p, q);
  const id = (m: Member) => ms.findIndex((x) => x[0] === m[0] && x[1] === m[1]);
  const reach = ms.map((p) => ms.map((q) => entails(p, q)));
  for (let k = 0; k < ms.length; k++)
    for (let a = 0; a < ms.length; a++) for (let b = 0; b < ms.length; b++) if (reach[a][k] && reach[k][b]) reach[a][b] = true;
  return ms.every((p) => ms.every((q) => id(p) === id(q) || reach[id(p)][id(q)]));
}
