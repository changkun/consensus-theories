// Arrow's theorem on profile spaces small enough to search completely: social welfare
// functions written as code, the conditions of the theorem written as checks that run
// over a whole domain of profiles and return a witness when they fail, and the first
// proof in Geanakoplos (2005, section 1) replayed step by step on a concrete rule. The
// chapter on Arrow's theorem (zh/preference/09-arrow.md) quotes these results; its
// figures ar-iia, ar-proof and ar-escape draw them. Nothing here draws.
//
// Rankings may have ties, as in Geanakoplos's statement: a weak order gives each option
// a level, 0 at the top, and options on the same level are tied. Strict rankings are the
// weak orders without ties. A profile lists one weak order per voter (voters are
// numbered from 1 in the text, from 0 here). A social welfare function maps a profile to
// a relation `rel`, where rel[x][y] says that x is socially at least as good as y; it is
// complete by construction, and whether it is transitive is one of the checks.
//
// Strict rankings are written as in src/sim/voting.ts ("BAC": B first); a tie is a group
// in parentheses ("A(BC)": A first, B and C tied below it).

import { LETTERS, isSinglePeaked, options, permutations, type Profile } from "./voting.ts";

export type Weak = number[]; // level of each option; 0 is the top
export type WProfile = Weak[]; // one weak order per voter
export type Rel = boolean[][]; // rel[x][y]: x is at least as good as y
export type Rule = (p: WProfile) => Rel;

// ---- Reading and writing rankings ---------------------------------------------------

export function parseWeak(s: string): Weak {
  const groups: string[] = [];
  for (const m of s.matchAll(/\(([A-H]+)\)|([A-H])/g)) groups.push(m[1] ?? m[2]);
  const opts = groups.join("");
  const k = opts.length;
  if (!k || new Set(opts).size !== k || [...opts].some((ch) => LETTERS.indexOf(ch) >= k)) throw new Error(`bad ranking "${s}"`);
  const w = Array<number>(k).fill(0);
  groups.forEach((g, level) => { for (const ch of g) w[LETTERS.indexOf(ch)] = level; });
  return w;
}
export const parseWProfile = (s: string): WProfile => s.split(/\s+/).filter(Boolean).map(parseWeak);

export function formatWeak(w: Weak): string {
  const top = Math.max(...w);
  let out = "";
  for (let l = 0; l <= top; l++) {
    const g = w.flatMap((lv, o) => (lv === l ? [LETTERS[o]] : [])).join("");
    if (g) out += g.length > 1 ? `(${g})` : g;
  }
  return out;
}
export const formatWProfile = (p: WProfile) => p.map(formatWeak).join(" ");

// Levels renumbered 0, 1, 2, ... with no gaps, so that equal orders compare equal.
export function normalize(w: Weak): Weak {
  const levels = [...new Set(w)].sort((a, b) => a - b);
  return w.map((l) => levels.indexOf(l));
}

// The options from the top down, ties as groups: [[0], [1, 2]] for "A(BC)".
export function groupsOf(w: Weak): number[][] {
  const n = normalize(w);
  const top = Math.max(...n);
  return Array.from({ length: top + 1 }, (_, l) => n.flatMap((lv, o) => (lv === l ? [o] : [])));
}

// ---- Domains ---------------------------------------------------------------------

// Every weak order of m options (13 for m = 3), strict ones first.
export function weakOrders(m: number): Weak[] {
  const out = new Map<string, Weak>();
  const go = (w: number[]) => {
    if (w.length === m) { const n = normalize(w); out.set(n.join(","), n); return; }
    for (let l = 0; l < m; l++) go([...w, l]);
  };
  go([]);
  const all = [...out.values()];
  const strict = (w: Weak) => new Set(w).size === m;
  return [...all.filter(strict), ...all.filter((w) => !strict(w))];
}

// Every strict ranking of m options, as weak orders.
export const strictOrders = (m: number): Weak[] => permutations(m).map(rankingToWeak);
export function rankingToWeak(r: number[]): Weak {
  const w = Array<number>(r.length).fill(0);
  r.forEach((o, i) => { w[o] = i; });
  return w;
}
export const weakToRanking = (w: Weak): number[] => [...w.keys()].sort((a, b) => w[a] - w[b]);

// Every profile of n voters whose rankings come from `orders`.
export function profiles(orders: Weak[], n: number): WProfile[] {
  let out: WProfile[] = [[]];
  for (let i = 0; i < n; i++) out = out.flatMap((p) => orders.map((w) => [...p, w]));
  return out;
}

// The strict rankings of m options that are single-peaked on `axis` (a list of options
// from left to right), using the test of src/sim/voting.ts.
export const singlePeakedOrders = (axis: number[]): Weak[] =>
  permutations(axis.length).filter((r) => isSinglePeaked([{ ranking: r, count: 1 }], axis)).map(rankingToWeak);

// ---- Relations -----------------------------------------------------------------------

export const geq = (w: Weak, x: number, y: number) => w[x] <= w[y]; // voter's weak preference
export const prefers = (w: Weak, x: number, y: number) => w[x] < w[y]; // strict preference
export const relOf = (w: Weak): Rel => w.map((_, x) => w.map((__, y) => w[x] <= w[y]));
export const strictly = (r: Rel, x: number, y: number) => r[x][y] && !r[y][x];
export const tied = (r: Rel, x: number, y: number) => r[x][y] && r[y][x];

// How a relation places x against y: ">" x strictly above, "<" below, "=" tied.
export type Side = ">" | "<" | "=";
export const side = (r: Rel, x: number, y: number): Side => (strictly(r, x, y) ? ">" : strictly(r, y, x) ? "<" : "=");
export const voterSide = (w: Weak, x: number, y: number): Side => (w[x] < w[y] ? ">" : w[x] > w[y] ? "<" : "=");

export function isTransitive(r: Rel): boolean {
  const m = r.length;
  for (let x = 0; x < m; x++) for (let y = 0; y < m; y++) for (let z = 0; z < m; z++) {
    if (r[x][y] && r[y][z] && !r[x][z]) return false;
  }
  return true;
}

// A transitive complete relation as a weak order (levels), or null if it is not one.
export function relToWeak(r: Rel): Weak | null {
  if (!isTransitive(r)) return null;
  // x's level: the number of options strictly above x, compressed.
  return normalize(r.map((_, x) => r.filter((__, y) => strictly(r, y, x)).length));
}

// ---- Rules -----------------------------------------------------------------------

// Voter k's ranking is the social ranking.
export const dictator = (k: number): Rule => (p) => relOf(p[k]);
// Voter k's ranking turned upside down.
export const inverseDictator = (k: number): Rule => (p) => relOf(p[k].map((l) => -l));
// The same social ranking whatever the ballots say.
export const imposed = (w: Weak): Rule => () => relOf(w);

// Borda count in the form List (2022, section 3.3.4) states it for rankings with ties:
// x is socially at least as good as y when the number of pairs (voter, option z) with
// x weakly above z is at least the same count for y. On strict rankings this orders the
// options exactly as voting.ts's borda does (each score is one more per voter).
export function bordaScores(p: WProfile): number[] {
  const m = p[0].length;
  return [...Array(m).keys()].map((x) => p.reduce((s, w) => s + w.filter((_, z) => geq(w, x, z)).length, 0));
}
export const borda: Rule = (p) => {
  const s = bordaScores(p);
  return s.map((sx) => s.map((sy) => sx >= sy));
};

// Pairwise majority as List (2022, section 3.1) defines it: x is socially at least as
// good as y when at least as many voters rank x weakly above y as rank y weakly above x.
export const majority: Rule = (p) => {
  const m = p[0].length;
  return [...Array(m).keys()].map((x) => [...Array(m).keys()].map((y) => {
    const xy = p.filter((w) => geq(w, x, y)).length, yx = p.filter((w) => geq(w, y, x)).length;
    return xy >= yx;
  }));
};

// ---- The conditions, checked over a domain -----------------------------------------

const pairs = (m: number) => {
  const out: Array<[number, number]> = [];
  for (let x = 0; x < m; x++) for (let y = 0; y < m; y++) if (x !== y) out.push([x, y]);
  return out;
};

// Social ranking: on every profile the rule gives a complete and transitive relation
// (complete by construction here). Witness: a profile where transitivity fails.
export function orderingWitness(rule: Rule, dom: WProfile[]): WProfile | null {
  return dom.find((p) => !isTransitive(rule(p))) ?? null;
}

// Pareto principle (weak form): if every voter strictly prefers x to y, so does society.
export interface ParetoWitness { profile: WProfile; x: number; y: number }
export function paretoWitness(rule: Rule, dom: WProfile[]): ParetoWitness | null {
  for (const p of dom) {
    const r = rule(p);
    for (const [x, y] of pairs(p[0].length)) if (p.every((w) => prefers(w, x, y)) && !strictly(r, x, y)) return { profile: p, x, y };
  }
  return null;
}

// Independence of irrelevant alternatives: two profiles in which every voter ranks x
// and y the same way get the same social ranking of x and y. Witness: two such profiles
// whose social rankings of x and y differ.
export interface IiaWitness { p: WProfile; q: WProfile; x: number; y: number }
export function iiaWitness(rule: Rule, dom: WProfile[]): IiaWitness | null {
  const m = dom[0][0].length;
  for (let x = 0; x < m; x++) for (let y = x + 1; y < m; y++) {
    const seen = new Map<string, { p: WProfile; s: Side }>();
    for (const p of dom) {
      const key = p.map((w) => voterSide(w, x, y)).join("");
      const s = side(rule(p), x, y);
      const before = seen.get(key);
      if (!before) seen.set(key, { p, s });
      else if (before.s !== s) return { p: before.p, q: p, x, y };
    }
  }
  return null;
}

// The dictators of a rule on a domain: voters d such that on every profile, whenever d
// strictly prefers x to y, society strictly prefers x to y. Non-dictatorship holds when
// the list is empty.
export function dictators(rule: Rule, dom: WProfile[]): number[] {
  const n = dom[0].length;
  const ok = Array<boolean>(n).fill(true);
  for (const p of dom) {
    const r = rule(p);
    for (const [x, y] of pairs(p[0].length)) if (!strictly(r, x, y)) p.forEach((w, d) => { if (prefers(w, x, y)) ok[d] = false; });
    if (!ok.some(Boolean)) break;
  }
  return ok.flatMap((v, d) => (v ? [d] : []));
}

// Does voter d decide the pair (x, y) on the domain: on every profile where d strictly
// prefers x to y, society does too? The count of profiles where it fails.
export function overruled(rule: Rule, dom: WProfile[], d: number, x: number, y: number): { cases: number; failures: number } {
  let cases = 0, failures = 0;
  for (const p of dom) {
    if (!prefers(p[d], x, y)) continue;
    cases++;
    if (!strictly(rule(p), x, y)) failures++;
  }
  return { cases, failures };
}

export interface Audit {
  ordering: WProfile | null;
  pareto: ParetoWitness | null;
  iia: IiaWitness | null;
  dictators: number[];
}
export const audit = (rule: Rule, dom: WProfile[]): Audit => ({
  ordering: orderingWitness(rule, dom),
  pareto: paretoWitness(rule, dom),
  iia: iiaWitness(rule, dom),
  dictators: dictators(rule, dom),
});

// ---- Rules that escape, each by giving up one premise -------------------------------

// The table of the chapter (and the figure ar-escape): each rule with the domain it is
// defined on. Every row satisfies all premises but one. The number of options and whether
// the domain is universal are read off the domain itself (optionsOf, isUniversal).
export type EscapeId = "dictator" | "borda" | "majority" | "imposed" | "inverse" | "peaked" | "two";
export interface Escape { id: EscapeId; rule: Rule; domain: () => WProfile[] }
export const N_VOTERS = 3;
const weakDomain = (m: number) => () => profiles(weakOrders(m), N_VOTERS);
export const ESCAPES: Escape[] = [
  { id: "dictator", rule: dictator(1), domain: weakDomain(3) },
  { id: "borda", rule: borda, domain: weakDomain(3) },
  { id: "majority", rule: majority, domain: weakDomain(3) },
  { id: "imposed", rule: imposed(parseWeak("CBA")), domain: weakDomain(3) },
  { id: "inverse", rule: inverseDictator(1), domain: weakDomain(3) },
  // Strict rankings single-peaked on the axis A, B, C, three voters (an odd number).
  { id: "peaked", rule: majority, domain: () => profiles(singlePeakedOrders([0, 1, 2]), N_VOTERS) },
  { id: "two", rule: majority, domain: weakDomain(2) },
];

// The number of options the profiles of a domain rank.
export const optionsOf = (dom: WProfile[]) => dom[0][0].length;
// Universal domain: every profile of weak orders (ties allowed) of these voters on these
// options is in the domain.
export function isUniversal(dom: WProfile[]): boolean {
  const have = new Set(dom.map(formatWProfile));
  return profiles(weakOrders(optionsOf(dom)), dom[0].length).every((p) => have.has(formatWProfile(p)));
}

// For presentation, a witness found among strict profiles when there is one there.
export function auditEscape(e: Escape): Audit {
  const dom = e.domain();
  const strict = dom.filter((p) => p.every((w) => new Set(w).size === w.length));
  const a = audit(e.rule, dom);
  if (strict.length && strict.length < dom.length) {
    const s = audit(e.rule, strict);
    return { ordering: s.ordering ?? a.ordering, pareto: s.pareto ?? a.pareto, iia: s.iia ?? a.iia, dictators: a.dictators };
  }
  return a;
}

// ---- Geanakoplos's first proof, replayed --------------------------------------------
//
// Options A, B, C (0, 1, 2); B plays the proof's extreme option b, A and C its a and c.
// The replay builds the profiles the proof builds, from the starting rankings given, and
// checks on the chosen rule each property the proof claims of the social ranking there.
// For a rule that satisfies the conditions every claim holds; for one that does not, the
// failing claim names the condition that broke.

export const A = 0, B = 1, C = 2;

// Move option o to the top or the bottom of a ranking, keeping the others' order.
export function toTop(w: Weak, o: number): Weak { return normalize(w.map((l, x) => (x === o ? -1 : l))); }
export function toBottom(w: Weak, o: number): Weak { return normalize(w.map((l, x) => (x === o ? Math.max(...w) + 1 : l))); }
// Move x to just above y (strictly), keeping every other comparison.
export function justAbove(w: Weak, x: number, y: number): Weak {
  const v = w.map((l) => 2 * l);
  v[x] = 2 * w[y] - 1;
  return normalize(v);
}
// Reverse the order of x and y in a strict ranking by swapping their places.
export function swap(w: Weak, x: number, y: number): Weak {
  const v = w.slice();
  [v[x], v[y]] = [w[y], w[x]];
  return v;
}

export type ClaimKind =
  | "extreme" // b strictly at the top or strictly at the bottom of the social ranking
  | "bottom" // b strictly at the bottom
  | "top" // b strictly at the top
  | "same" // the social ranking of a pair is the one in an earlier profile, and strict
  | "pareto" // x strictly above y socially, because every voter has it so
  | "transitive" // x strictly above y, from the two claims before it
  | "decides" // voter d decides x against y on every profile of the domain
  | "pivotSame" // the pivotal voter for option c is the pivotal voter for b
  | "dictator"; // voter d is a dictator on the whole domain
export interface Claim {
  kind: ClaimKind;
  holds: boolean;
  x?: number; y?: number; // the option or pair the claim is about
  ref?: string; // the earlier profile compared with ("L", "I", "II")
  voter?: number;
  count?: { cases: number; failures: number };
}
export type FrameId = "lemma" | "lemma-move" | "start" | "move" | "III" | "ac" | "step4";
export interface Frame {
  id: FrameId;
  name: string; // the profile's name in the text: "L", "L'", "P0", "P1", ..., "III"
  tag?: "I" | "II"; // the proof's profiles I and II among P0, P1, ...
  profile: WProfile;
  social: Rel;
  claims: Claim[];
  moved: Array<[number, number]>; // [voter, option]: the options each voter moved to get here
  voter?: number; // for "move": who moved; from profile II on: the pivotal voter
}

export interface ReplayStart {
  lemma: string; // a profile with B at the top or bottom of every ranking
  start: string; // a profile with B at the bottom of every ranking
  startC: string; // a profile with C at the bottom of every ranking, for step 4
}
// The book's three voters: the profiles of the chapter's worked example.
export const BOOK_START: ReplayStart = { lemma: "BAC ACB ACB", start: "ACB CAB ACB", startC: "ABC BAC ABC" };

const isBottom = (r: Rel, o: number) => r.every((_, y) => y === o || strictly(r, y, o));
const isTop = (r: Rel, o: number) => r.every((_, y) => y === o || strictly(r, o, y));
const isExtreme = (r: Rel, o: number) => isBottom(r, o) || isTop(r, o);

// The pivotal voter for option o: from `start`, voters 1, 2, ... in turn move o from
// the bottom of their ranking to the top; the pivotal voter is the first whose move
// takes o off the bottom of the social ranking. `steps` are the profiles passed through
// (start first). Null if o is not at the social bottom at the start or never leaves it.
export function pivotFor(rule: Rule, start: WProfile, o: number): { voter: number | null; steps: WProfile[] } {
  const steps = [start];
  if (!isBottom(rule(start), o)) return { voter: null, steps };
  let p = start;
  for (let i = 0; i < p.length; i++) {
    p = p.map((w, j) => (j === i ? toTop(w, o) : w));
    steps.push(p);
    if (!isBottom(rule(p), o)) return { voter: i, steps };
  }
  return { voter: null, steps };
}

const decides = (rule: Rule, D: WProfile[], d: number, x: number, y: number): Claim => {
  const count = overruled(rule, D, d, x, y);
  return { kind: "decides", voter: d, x, y, count, holds: count.failures === 0 };
};

// The profiles of the proof and, for each, what the proof claims of the social ranking
// there, checked on `rule`. The "decides" and "dictator" claims are checked on every
// profile of `dom` (by default all 2,197 profiles of three voters' weak orders).
export function replay(rule: Rule, start: ReplayStart = BOOK_START, dom?: WProfile[]): Frame[] {
  const D = dom ?? profiles(weakOrders(3), 3);
  const frames: Frame[] = [];

  // Step 1, the lemma: B at an extreme of every ranking puts it at an extreme socially.
  const L = parseWProfile(start.lemma);
  const rL = rule(L);
  frames.push({ id: "lemma", name: "L", profile: L, social: rL, moved: [], claims: [{ kind: "extreme", holds: isExtreme(rL, B), x: B }] });
  // The argument: suppose society had a at least as high as B and B at least as high as
  // c. Every voter moves c just above a; B stays where it was. (If society has B at an
  // extreme the supposition fails, and the move just shows what independence keeps.)
  const [a, c] = rL[C][B] && rL[B][A] && !(rL[A][B] && rL[B][C]) ? [C, A] : [A, C];
  const L2 = L.map((w) => justAbove(w, c, a));
  const rL2 = rule(L2);
  frames.push({
    id: "lemma-move", name: "L'", profile: L2, social: rL2,
    moved: L.flatMap((w, i) => (formatWeak(w) === formatWeak(L2[i]) ? [] : [[i, c] as [number, number]])),
    claims: [
      { kind: "same", holds: side(rL2, a, B) === side(rL, a, B), x: a, y: B, ref: "L" },
      { kind: "same", holds: side(rL2, B, c) === side(rL, B, c), x: B, y: c, ref: "L" },
      { kind: "pareto", holds: strictly(rL2, c, a), x: c, y: a },
    ],
  });

  // Step 2: B at the bottom of every ranking, then each voter in turn moves it to the top.
  const P0 = parseWProfile(start.start);
  const { voter: k, steps } = pivotFor(rule, P0, B);
  const P0frame: Frame = { id: "start", name: "P0", profile: P0, social: rule(P0), moved: [], claims: [{ kind: "bottom", holds: isBottom(rule(P0), B), x: B }] };
  frames.push(P0frame);
  for (let i = 1; i < steps.length; i++) {
    const r = rule(steps[i]);
    const isII = k !== null && i === k + 1;
    const claims: Claim[] = [{ kind: "extreme", holds: isExtreme(r, B), x: B }];
    if (isII || i === steps[0].length) claims.push({ kind: "top", holds: isTop(r, B), x: B });
    frames.push({ id: "move", name: `P${i}`, profile: steps[i], social: r, moved: [[i - 1, B]], voter: i - 1, claims, ...(isII ? { tag: "II" as const } : {}) });
  }
  if (k === null) return frames;
  frames[frames.length - 2].tag = "I";
  const I = steps[k], II = steps[k + 1];
  const rI = rule(I), rII = rule(II);

  // Step 3: profile III. The pivotal voter moves A just above B; every other voter
  // reverses A and C (any rearrangement of A and C would do), leaving B where it was.
  const III = II.map((w, i) => (i === k ? justAbove(w, A, B) : swap(w, A, C)));
  const rIII = rule(III);
  frames.push({
    id: "III", name: "III", profile: III, social: rIII, voter: k,
    moved: III.flatMap((_, i) => (i === k ? [[i, A] as [number, number]] : [[i, A] as [number, number], [i, C] as [number, number]])),
    claims: [
      { kind: "same", holds: side(rIII, A, B) === side(rI, A, B) && strictly(rIII, A, B), x: A, y: B, ref: "I" },
      { kind: "same", holds: side(rIII, B, C) === side(rII, B, C) && strictly(rIII, B, C), x: B, y: C, ref: "II" },
      { kind: "transitive", holds: strictly(rIII, A, C), x: A, y: C },
    ],
  });
  // So, by independence, the pivotal voter decides A against C on every profile, and by
  // the same argument with A and C exchanged, C against A.
  frames.push({ id: "ac", name: "III", profile: III, social: rIII, moved: [], voter: k, claims: [decides(rule, D, k, A, C), decides(rule, D, k, C, A)] });

  // Step 4: the pivotal voter for C, found the same way, decides every pair without C,
  // A and B among them; only the voter k changes the social ranking of A and B between
  // profiles I and II, so that voter is k, and k decides every pair.
  const kc = pivotFor(rule, parseWProfile(start.startC), C).voter;
  frames.push({
    id: "step4", name: "II", tag: "II", profile: II, social: rII, moved: [], voter: k,
    claims: [
      { kind: "pivotSame", holds: kc === k, voter: kc ?? undefined },
      decides(rule, D, k, A, B),
      decides(rule, D, k, B, A),
      { kind: "dictator", voter: k, holds: dictators(rule, D).includes(k) },
    ],
  });
  return frames;
}

// ---- The rules of the stepper figure ------------------------------------------------

export type ReplayRuleId = "dict1" | "dict2" | "dict3" | "borda" | "majority" | "imposed";
export const REPLAY_RULES: ReplayRuleId[] = ["dict1", "dict2", "dict3", "borda", "majority", "imposed"];
export const IMPOSED_ORDER = "CBA";
export function replayRule(id: ReplayRuleId): Rule {
  switch (id) {
    case "dict1": return dictator(0);
    case "dict2": return dictator(1);
    case "dict3": return dictator(2);
    case "borda": return borda;
    case "majority": return majority;
    case "imposed": return imposed(parseWeak(IMPOSED_ORDER));
  }
}
const replayCache = new Map<ReplayRuleId, Frame[]>();
export function replayFor(id: ReplayRuleId): Frame[] {
  let f = replayCache.get(id);
  if (!f) { f = replay(replayRule(id)); replayCache.set(id, f); }
  return f;
}

// ---- Borda count with one option moved to the bottom or taken off -------------------
//
// The section on the setup (and the figure ar-iia) compares Borda count on the 21 ballots
// of chapter 8 (FIVE in src/sim/mj-profiles.ts) with Borda count on the same ballots
// after one option is moved to the bottom of every ballot, or taken off every ballot.
// Moving it keeps the set of options, so two profiles on the same options are compared,
// as independence of irrelevant alternatives requires; taking it off leaves fewer
// options, which is not the comparison the condition makes. Ballots here are strict
// rankings in voting.ts's form; options keep their numbers after an edit.

export type BallotEdit = "last" | "remove";
export function editBallots(p: Profile, o: number, edit: BallotEdit): Profile {
  return p.map((g) => {
    const rest = g.ranking.filter((x) => x !== o);
    return { count: g.count, ranking: edit === "last" ? [...rest, o] : rest };
  });
}

// Borda scores by option number (k-1 points for first place down to 0 for last, k the
// options on the ballot); an option on no ballot scores null.
export function bordaByOption(p: Profile, m: number): Array<number | null> {
  const s: Array<number | null> = Array(m).fill(null);
  for (const g of p) g.ranking.forEach((o, i) => { s[o] = (s[o] ?? 0) + g.count * (g.ranking.length - 1 - i); });
  return s;
}

// How many voters rank x above y.
export const above = (p: Profile, x: number, y: number) =>
  p.reduce((n, g) => n + (g.ranking.indexOf(x) < g.ranking.indexOf(y) ? g.count : 0), 0);

// A pair of options, both still on the ballots, that every ballot orders the same way
// before and after the edit while Borda count orders it differently. x is the option
// Borda put ahead before the edit; voters[0] rank x above y, voters[1] the reverse.
export interface BordaFlip { x: number; y: number; voters: [number, number]; before: [number, number]; after: [number, number] }
export function bordaFlips(p: Profile, o: number, edit: BallotEdit): BordaFlip[] {
  const m = options(p), q = editBallots(p, o, edit);
  const b = bordaByOption(p, m), a = bordaByOption(q, m);
  const out: BordaFlip[] = [];
  for (let u = 0; u < m; u++) for (let w = u + 1; w < m; w++) {
    if (u === o || w === o) continue;
    const same = p.every((g, i) => (g.ranking.indexOf(u) < g.ranking.indexOf(w)) === (q[i].ranking.indexOf(u) < q[i].ranking.indexOf(w)));
    if (!same || Math.sign(b[u]! - b[w]!) === Math.sign(a[u]! - a[w]!)) continue;
    const [x, y] = b[u]! >= b[w]! ? [u, w] : [w, u];
    out.push({ x, y, voters: [above(p, x, y), above(p, y, x)], before: [b[x]!, b[y]!], after: [a[x]!, a[y]!] });
  }
  // The pair nearest the top of Borda's ranking first.
  return out.sort((f, g) => g.before[0] - f.before[0]);
}
