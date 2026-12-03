// The ballot lab: a profile of ranked ballots, what each voting rule makes of it, and
// the pairwise majority relation between the options. The reader edits the profile:
// one more or one fewer voter with a ranking, two adjacent places swapped, a ranking
// copied, an option taken off every ballot. Other chapters embed it with their own
// profile (`profile`), names for the options (`names`), their own rules (`rules`) and
// fewer panels (`view`). Every result comes from src/sim/voting.ts.
//
// An option taken off the ballots stays in `profile` and is listed in `removed`; the
// rules run on the profile restricted to the options left, so every option keeps its
// letter, its colour and its name, and the reset button brings it back.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { arrowMarker, el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { OPTIONS, R } from "./lib/roles.ts";
import { MARK_DASH, cycleArrow, cycleMarker, decidedFrame } from "./lib/marks.ts";
import {
  borda, condorcetWinner, copeland, formatProfile, hasMajorityCycle, irv, kemeny, majorityComponents, name, options,
  pairwise, parseProfile, plurality, runoff, voters, type Profile,
} from "../sim/voting.ts";
import { FIVE, MOOT_LABELS } from "../sim/mj-profiles.ts";

type Lang = "en" | "zh";

export const LAB_RULES = ["plurality", "runoff", "irv", "borda", "copeland", "condorcet", "kemeny"] as const;
export type LabRule = (typeof LAB_RULES)[number];
const MAX_GROUPS = 8, MAX_OPTIONS = 5, MAX_COUNT = 99;

const labels = {
  zh: {
    ballots: "选票：每列一种排序，第一名在上，列顶是人数",
    results: "各规则选出的赢家",
    graph: "多数关系：箭头从多数偏好的一方指向另一方",
    matrix: "两两对决：行中选项排在列中选项之前的人数",
    plurality: "相对多数", runoff: "两轮决选", irv: "排序复选", borda: "博尔达计数", copeland: "Copeland", condorcet: "孔多塞赢家", kemeny: "Kemeny 排序",
    tie: "平局", none: "无",
    legend: "{list}",
    removedNote: "已从每张选票上去掉：{list}",
    dRunoffPick: "{tied} 首轮并列，按字母取 {x}",
    dIrvPick: "{tied} 并列最少，淘汰字母在后的 {x}",
    dPlurality: "第一名票数：{s}",
    dRunoffMaj: "{x} 首轮得 {k} 票，过半",
    dRunoff: "{x} 与 {y} 进入第二轮，{a}:{b}",
    dIrv: "依次淘汰 {order}；最后一轮 {s}",
    dIrvNone: "首轮即有选项过半：{s}",
    dIrvTie: "依次淘汰 {order}；剩下的选项第一名票数相同：{s}",
    dBorda: "得分：{s}",
    dCopeland: "两两对决胜场：{s}",
    dCW: "{x} 在两两对决中胜过其余每个选项",
    dNoCycle: "没有：多数关系首尾相接成环",
    dNoTie: "没有：有打平的两两对决",
    dKemeny: "{r}，与选票上 {d} 个两两比较相反",
    noteCW: "朱红框：孔多塞赢家 {x}",
    noteCycle: "品红色的边首尾相接成环",
    noteTie: "虚线：两两打平",
    sep: "、",
    nb: " ", // between an alternative's letter and its name or score
    describe: "{n} 位投票者，{m} 个选项。{rules}。{cw}。",
    describeRemoved: "已去掉 {list}。",
    ruleIs: "{rule}：{w}",
    cwYes: "孔多塞赢家是 {x}", cwNo: "没有孔多塞赢家",
  },
  en: {
    ballots: "Ballots: one ranking per column, first place on top, count above",
    results: "Winner under each rule",
    graph: "Majority relation: each arrow points from the side a majority prefers",
    matrix: "Pairwise contests: voters ranking the row above the column",
    plurality: "Plurality", runoff: "Two-round runoff", irv: "Instant-runoff voting", borda: "Borda count", copeland: "Copeland", condorcet: "Condorcet winner", kemeny: "Kemeny ranking",
    tie: "tie", none: "none",
    legend: "{list}",
    removedNote: "Taken off every ballot: {list}",
    dRunoffPick: "{tied} tie in round one; the earlier letter, {x}, goes through",
    dIrvPick: "{tied} tie for fewest; the later letter, {x}, is eliminated",
    dPlurality: "first places: {s}",
    dRunoffMaj: "{x} has {k} {k:first place/first places}, a majority",
    dRunoff: "{x} and {y} meet in round two, {a}:{b}",
    dIrv: "eliminates {order} in turn; last round {s}",
    dIrvNone: "a majority in the first round: {s}",
    dIrvTie: "eliminates {order} in turn; those left tie in first places: {s}",
    dBorda: "points: {s}",
    dCopeland: "pairwise wins: {s}",
    dCW: "{x} beats every other alternative pairwise",
    dNoCycle: "none: the majorities form a cycle",
    dNoTie: "none: some pairwise contest is tied",
    dKemeny: "{r}, against {d} pairwise comparisons on the ballots",
    noteCW: "Seal-red frame: Condorcet winner {x}",
    noteCycle: "Magenta arrows form a cycle",
    noteTie: "Dashed: a tied pair",
    sep: ", ",
    // A no-break space keeps a letter with its name or score, and a name whole, when a line wraps.
    nb: "\u00a0",
    describe: "{n} {n:voter/voters}, {m} alternatives. {rules}. {cw}.",
    describeRemoved: "{list} taken off. ",
    ruleIs: "{rule}: {w}",
    cwYes: "The Condorcet winner is {x}", cwNo: "There is no Condorcet winner",
  },
};

function checkProfile(v: string): string | undefined {
  try {
    const p = parseProfile(v);
    const m = options(p);
    if (m < 2 || m > MAX_OPTIONS) return `need 2 to ${MAX_OPTIONS} options`;
    if (p.length > MAX_GROUPS) return `at most ${MAX_GROUPS} rankings`;
    if (p.some((g) => g.count < 1 || g.count > MAX_COUNT)) return `counts from 1 to ${MAX_COUNT}`;
    return undefined;
  } catch (e) {
    return (e as Error).message;
  }
}

// Names for the options, in letter order, separated by commas. Names of at most two
// characters ("T1") take the letters' place everywhere; longer ones go in a legend.
// The word "moot" names Moot's three roadmap items in the page's language (MOOT_LABELS),
// as in mj-peaks, so that a page in either language can use the same parameter.
const nameList = (v: string, lang: Lang = "zh") => (v.trim() === "moot" ? MOOT_LABELS[lang] : v.split(",").map((s) => s.trim()).filter(Boolean));
function checkNames(v: string): string | undefined {
  const ns = nameList(v);
  if (ns.length > MAX_OPTIONS) return `at most ${MAX_OPTIONS} names`;
  return ns.some((x) => x.length > 12) ? "names of at most 12 characters" : undefined;
}
const letterList = (v: string) => v.split(",").map((s) => s.trim().toUpperCase()).filter(Boolean);
function checkRemoved(v: string): string | undefined {
  const ls = letterList(v);
  const bad = ls.find((l) => !/^[A-E]$/.test(l));
  if (bad) return `"${bad}" is not an option letter A to E`;
  return new Set(ls).size === ls.length ? undefined : "a letter listed twice";
}

const ruleList = (v: string) => v.split(",").map((s) => s.trim()).filter(Boolean) as LabRule[];
function checkRules(v: string): string | undefined {
  const rs = ruleList(v);
  if (!rs.length) return "name at least one rule";
  const bad = rs.find((r) => !(LAB_RULES as readonly string[]).includes(r));
  return bad ? `unknown rule "${bad}" (known: ${LAB_RULES.join(", ")})` : undefined;
}

const params = {
  profile: { kind: "data", label: { en: "Ballots", zh: "选票" }, default: FIVE, validate: checkProfile },
  group: { kind: "range", label: { en: "Selected column", zh: "选中的列" }, min: 1, max: MAX_GROUPS, step: 1, default: 1 },
  pos: { kind: "range", label: { en: "Swap places k and k+1", zh: "交换第 k 名与第 k+1 名" }, min: 1, max: MAX_OPTIONS - 1, step: 1, default: 1 },
  // full: ballots, results, majority graph and pairwise table; rules: ballots and results;
  // graph: ballots, majority graph and pairwise table.
  view: {
    kind: "choice", label: { en: "Panels", zh: "面板" }, default: "full", control: false,
    options: [
      { value: "full", label: { en: "everything", zh: "全部" } },
      { value: "rules", label: { en: "ballots and rules", zh: "选票与规则" } },
      { value: "graph", label: { en: "ballots and majorities", zh: "选票与多数关系" } },
    ],
  },
  rules: { kind: "data", label: { en: "Rules shown", zh: "显示的规则" }, default: "plurality,runoff,irv,borda,condorcet", validate: checkRules },
  names: { kind: "data", label: { en: "Names of the alternatives", zh: "选项的名字" }, default: "", validate: checkNames },
  // The option the "take off" button acts on; clicking a circle in the majority graph picks it too.
  drop: {
    kind: "choice", label: { en: "Alternative to take off", zh: "要去掉的选项" }, default: 1, control: "select",
    options: [1, 2, 3, 4, 5].map((v) => ({ value: v, label: { en: String.fromCharCode(64 + v), zh: String.fromCharCode(64 + v) } })),
  },
  removed: { kind: "data", label: { en: "Alternatives taken off", zh: "已去掉的选项" }, default: "", validate: checkRemoved },
} as const;

export type LabParams = { profile: string; group: number; pos: number; view: string; rules: string; names: string; drop: number; removed: string };

// ---- The options left, and what to call them ------------------------------------------

// The profile restricted to the options not taken off, relabelled 0..k-1, and for each
// new index the option's original index.
export function restrict(full: Profile, removed: string): { q: Profile; orig: number[] } {
  const m = options(full);
  const gone = new Set(letterList(removed).map((l) => l.charCodeAt(0) - 65));
  const orig = [...Array(m).keys()].filter((o) => !gone.has(o));
  const idx = new Map(orig.map((o, j) => [o, j]));
  return { q: full.map((g) => ({ count: g.count, ranking: g.ranking.filter((o) => idx.has(o)).map((o) => idx.get(o)!) })), orig };
}

interface Names { short: (o: number) => string; long: (o: number) => string; legend: string }
// o is an original option index.
function namesOf(p: LabParams, lang: Lang): Names {
  const ns = nameList(p.names ?? "", lang);
  const short = ns.length > 0 && ns.every((x) => x.length <= 2);
  const nb = labels[lang].nb, whole = (x: string) => x.replace(/ /g, nb);
  return {
    short: (o) => (short && ns[o] ? ns[o] : name(o)),
    long: (o) => (ns[o] ? (short ? ns[o] : `${name(o)}${nb}${whole(ns[o])}`) : name(o)),
    legend: !short && ns.length ? ns.map((x, o) => `${name(o)}${nb}${whole(x)}`).join(" · ") : "",
  };
}

// ---- Editing the profile ------------------------------------------------------------

const clampSel = (p: LabParams): LabParams => {
  const full = parseProfile(p.profile);
  const m = options(full);
  const keep = letterList(p.removed ?? "").filter((l) => l.charCodeAt(0) - 65 < m);
  const removed = keep.slice(0, Math.max(0, m - 2)).join(",");
  const left = m - letterList(removed).length;
  return {
    ...p, removed, names: p.names ?? "", drop: Math.max(1, Math.min(Number(p.drop ?? 1), m)),
    group: Math.max(1, Math.min(p.group, full.length)), pos: Math.max(1, Math.min(p.pos, left - 1)),
  };
};
const edit = (p: LabParams, f: (q: Profile, i: number) => Profile): LabParams => {
  const s = clampSel(p);
  const q = parseProfile(s.profile).map((g) => ({ count: g.count, ranking: g.ranking.slice() }));
  return clampSel({ ...s, profile: formatProfile(f(q, s.group - 1)) });
};
export const addVoter = (p: LabParams) => edit(p, (q, i) => { q[i].count = Math.min(MAX_COUNT, q[i].count + 1); return q; });
export const removeVoter = (p: LabParams) => edit(p, (q, i) => {
  if (q[i].count > 1) q[i].count--;
  else if (q.length > 1) q.splice(i, 1);
  return q;
});
// Places k and k+1 of the ballot as shown, that is, among the options left.
export const swapPlaces = (p: LabParams) => edit(p, (q, i) => {
  const s = clampSel(p), k = s.pos - 1, r = q[i].ranking;
  const gone = new Set(letterList(s.removed).map((l) => l.charCodeAt(0) - 65));
  const shown = r.filter((o) => !gone.has(o));
  const a = r.indexOf(shown[k]), b = r.indexOf(shown[k + 1]);
  [r[a], r[b]] = [r[b], r[a]];
  return q;
});
// Take the option `drop` off every ballot (it stays in the profile, listed in `removed`).
export const canRemove = (p: LabParams) => {
  const s = clampSel(p), m = options(parseProfile(s.profile));
  const ls = letterList(s.removed);
  return m - ls.length > 2 && !ls.includes(name(s.drop - 1));
};
export const removeOption = (p: LabParams): LabParams => {
  if (!canRemove(p)) return clampSel(p);
  const s = clampSel(p);
  const removed = [...letterList(s.removed), name(s.drop - 1)].sort();
  // Move the selection to the first option still on the ballots, so the button stays usable.
  const m = options(parseProfile(s.profile));
  let drop = 1;
  while (drop < m && removed.includes(name(drop - 1))) drop++;
  return clampSel({ ...s, removed: removed.join(","), drop });
};
export const copyColumn = (p: LabParams) => {
  const s = clampSel(p);
  const q = parseProfile(s.profile);
  if (q.length >= MAX_GROUPS) return s;
  q.push({ count: 1, ranking: q[s.group - 1].ranking.slice() });
  return { ...s, profile: formatProfile(q), group: q.length };
};

// ---- What each rule makes of the profile ---------------------------------------------

export interface RuleResult { rule: LabRule; winners: number[]; detail: string }

// `nm` names an option of p (p's own indices); by default its letter.
export function ruleResult(rule: LabRule, p: Profile, lang: Lang, nm: (o: number) => string = name): RuleResult {
  const L = labels[lang];
  const scoreList = (scores: number[], alive: (o: number) => boolean = () => true) =>
    scores.flatMap((s, o) => (alive(o) ? [`${nm(o)}${L.nb}${Number.isInteger(s) ? s : s.toFixed(1)}`] : [])).join(" · ");
  const list = (os: number[]) => os.map(nm).join(L.sep);
  switch (rule) {
    case "plurality": {
      const t = plurality(p);
      return { rule, winners: t.winners, detail: tpl(L.dPlurality, { s: scoreList(t.scores) }) };
    }
    case "runoff": {
      const r = runoff(p);
      if (!r.second) return { rule, winners: r.winners, detail: tpl(L.dRunoffMaj, { x: nm(r.winners[0]), k: r.first[r.winners[0]] }) };
      const [x, y] = r.finalists;
      let detail = tpl(L.dRunoff, { x: nm(x), y: nm(y), a: r.second[x], b: r.second[y] });
      // Did the letter rule pick a finalist? Then say which options tied.
      const low = Math.min(r.first[x], r.first[y]);
      const tied = r.first.flatMap((s, o) => (s === low ? [o] : []));
      const picked = r.finalists.filter((o) => r.first[o] === low);
      if (tied.length > picked.length) detail += (lang === "zh" ? "；" : "; ") + tpl(L.dRunoffPick, { tied: list(tied), x: list(picked) });
      return { rule, winners: r.winners, detail };
    }
    case "irv": {
      const t = irv(p);
      const dropped = t.rounds.flatMap((x) => (x.dropped === null ? [] : [x.dropped]));
      const last = t.rounds[t.rounds.length - 1].scores;
      const s = scoreList(last, (o) => !dropped.includes(o));
      const order = list(dropped);
      let detail = !dropped.length ? tpl(L.dIrvNone, { s }) : t.winners.length > 1 ? tpl(L.dIrvTie, { order, s }) : tpl(L.dIrv, { order, s });
      // Each round in which the letter rule chose what to drop.
      t.rounds.forEach((round, i) => {
        if (round.dropped === null) return;
        const out = new Set(dropped.slice(0, i));
        const tied = round.scores.flatMap((v, o) => (!out.has(o) && v === round.scores[round.dropped!] ? [o] : []));
        if (tied.length > 1) detail += (lang === "zh" ? "；" : "; ") + tpl(L.dIrvPick, { tied: list(tied), x: nm(round.dropped) });
      });
      return { rule, winners: t.winners, detail };
    }
    case "borda": {
      const t = borda(p);
      return { rule, winners: t.winners, detail: tpl(L.dBorda, { s: scoreList(t.scores) }) };
    }
    case "copeland": {
      const t = copeland(p);
      return { rule, winners: t.winners, detail: tpl(L.dCopeland, { s: scoreList(t.scores) }) };
    }
    case "condorcet": {
      const w = condorcetWinner(p);
      if (w !== null) return { rule, winners: [w], detail: tpl(L.dCW, { x: nm(w) }) };
      return { rule, winners: [], detail: hasMajorityCycle(p) ? L.dNoCycle : L.dNoTie };
    }
    case "kemeny": {
      const k = kemeny(p);
      const firsts = [...new Set(k.rankings.map((r) => r[0]))].sort((a, b) => a - b);
      const word = (r: number[]) => r.map(nm).join(r.every((o) => nm(o).length === 1) ? "" : " ");
      const shown = k.rankings.slice(0, 3).map(word).join(L.sep) + (k.rankings.length > 3 ? "…" : "");
      return { rule, winners: firsts, detail: tpl(L.dKemeny, { r: shown, d: k.disagreements }) };
    }
  }
}

// ---- Drawing ----------------------------------------------------------------------------

// q is the profile on the options left; orig maps its indices to the original options.
interface Ctx { p: LabParams; q: Profile; orig: number[]; N: Names; m: number; lang: Lang; narrow: boolean; uid: string }
interface Panel { svg: string; h: number }

// o is an original option index: it fixes the colour; s is what the chip says.
const chip = (cx: number, cy: number, o: number, s: string, w: number, h: number, hit?: string) =>
  g({ "data-fig-hit": hit },
    el("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 4, fill: OPTIONS[o], "fill-opacity": 0.16, stroke: OPTIONS[o], "stroke-width": 1.5 }),
    text(cx, cy + 4, s, { "font-size": TYPE.body, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));

// The frame of what a rule elects, drawn behind its chip.
const elected = (cx: number, cy: number, w: number, h: number) => decidedFrame(cx - w / 2 - 3, cy - h / 2 - 3, w + 6, h + 6, 6);

function title(x: number, y: number, w: number, s: string): Panel {
  const lines = wrapText(s, w, TYPE.small);
  return { svg: g({}, ...lines.map((ln, i) => text(x, y + 11 + i * 14, ln, { "font-size": TYPE.small, class: "fig-t-muted" }))), h: lines.length * 14 + 6 };
}

function ballotsPanel(c: Ctx, x: number, y: number, w: number): Panel {
  const t = title(x, y, w, labels[c.lang].ballots);
  const k = c.q.length;
  const colW = Math.min(52, w / k), chipW = Math.min(30, colW - 10), chipH = 22, rowH = 27;
  const x0 = x + (w - k * colW) / 2;
  const top = y + t.h + 4;
  const sel = c.p.group - 1, pos = c.p.pos - 1;
  const out: string[] = [t.svg];
  // The selection is drawn in ink; magenta is kept for the cycle in the majority graph.
  c.q.forEach((grp, i) => {
    const cx = x0 + colW * (i + 0.5);
    if (i === sel) {
      out.push(el("rect", { x: cx - colW / 2 + 2, y: top - 2, width: colW - 4, height: 22 + c.m * rowH + 4, rx: 6, fill: "none", stroke: C.ink2, "stroke-width": 1.4 }));
    }
    out.push(g({ "data-fig-hit": `col:${i}` },
      el("rect", { x: cx - colW / 2 + 2, y: top, width: colW - 4, height: 20, fill: "transparent" }),
      text(cx, top + 14, grp.count, { "font-size": TYPE.label, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong fig-t-num" })));
    grp.ranking.forEach((o, r) => {
      const cy = top + 22 + r * rowH + rowH / 2;
      out.push(chip(cx, cy, c.orig[o], c.N.short(c.orig[o]), chipW, chipH, `chip:${i}:${r}`));
      if (i === sel && (r === pos || r === pos + 1)) {
        out.push(el("rect", { x: cx - chipW / 2 - 3, y: cy - chipH / 2 - 3, width: chipW + 6, height: chipH + 6, rx: 6, fill: "none", stroke: C.ink2, "stroke-width": 1.2, "stroke-dasharray": "3 2" }));
      }
    });
  });
  let h = t.h + 4 + 22 + c.m * rowH + 6;
  const L = labels[c.lang];
  const removed = letterList(c.p.removed).map((l) => c.N.long(l.charCodeAt(0) - 65));
  const notes = [c.N.legend, removed.length ? tpl(L.removedNote, { list: removed.join(L.sep) }) : ""].filter(Boolean);
  for (const note of notes) {
    const lines = wrapText(note, w, TYPE.small);
    lines.forEach((ln, i) => out.push(text(x + w / 2, y + h + 8 + i * 14, ln, { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted" })));
    h += lines.length * 14 + 4;
  }
  return { svg: g({}, ...out), h: h + (notes.length ? 6 : 0) };
}

function rulesPanel(c: Ctx, x: number, y: number, w: number): Panel {
  const L = labels[c.lang];
  const t = title(x, y, w, L.results);
  const rules = ruleList(c.p.rules);
  const nameW = Math.max(...rules.map((r) => labelWidth(L[r]))) + 12;
  const chipW = 24, chipH = 20;
  const out: string[] = [t.svg];
  let cy = y + t.h + 4;
  for (const rule of rules) {
    const res = ruleResult(rule, c.q, c.lang, (o) => c.N.short(c.orig[o]));
    const midY = cy + 13;
    out.push(text(x, midY + 4, L[rule], { "font-size": TYPE.body, fill: C.ink }));
    let cx = x + nameW + chipW / 2 + 3;
    if (!res.winners.length) out.push(text(x + nameW, midY + 4, L.none, { "font-size": TYPE.body, fill: C.ink2, class: "fig-t-strong" }));
    for (const o of res.winners) {
      if (res.winners.length === 1) out.push(elected(cx, midY, chipW, chipH));
      out.push(chip(cx, midY, c.orig[o], c.N.short(c.orig[o]), chipW, chipH));
      cx += chipW + 8;
    }
    if (res.winners.length > 1) out.push(text(cx - 2, midY + 4, L.tie, { "font-size": TYPE.small, fill: C.ink2 }));
    const lines = wrapText(res.detail, w - nameW, TYPE.small);
    lines.forEach((ln, i) => out.push(text(x + nameW, cy + 40 + i * 14, ln, { "font-size": TYPE.small, class: "fig-t-muted" })));
    cy += 30 + lines.length * 14 + 6;
  }
  return { svg: g({}, ...out), h: cy - y };
}

function graphPanel(c: Ctx, x: number, y: number, w: number): Panel {
  const L = labels[c.lang];
  const t = title(x, y, w, L.graph);
  const pr = pairwise(c.q), m = c.m;
  const rad = 15, Rg = Math.min(c.narrow ? 74 : 84, w / 2 - rad - 24);
  const cx0 = x + w / 2, cy0 = y + t.h + 14 + Rg;
  const pos = [...Array(m).keys()].map((i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / m + (m === 2 ? Math.PI / 2 : 0);
    return [cx0 + Rg * Math.cos(a), cy0 + Rg * Math.sin(a)] as [number, number];
  });
  const comp = majorityComponents(c.q);
  const compOf = Array<number>(m).fill(0);
  comp.forEach((cs, k) => cs.forEach((o) => { compOf[o] = k; }));
  const inCycle = (a: number, b: number) => compOf[a] === compOf[b] && comp[compOf[a]].length > 1;
  const cw = condorcetWinner(c.q);
  const idInk = `${c.uid}-mj-arrow-ink`, idMark = `${c.uid}-mj-arrow-mark`;
  const out: string[] = [t.svg, el("defs", {}, arrowMarker(idInk, C.ink3, 7), cycleMarker(idMark, 7))];
  const labelsOut: string[] = [];
  let ties = false;
  for (let a = 0; a < m; a++) for (let b = a + 1; b < m; b++) {
    const tie = pr[a][b] === pr[b][a];
    const [from, to] = pr[a][b] >= pr[b][a] ? [a, b] : [b, a];
    const [x1, y1] = pos[from], [x2, y2] = pos[to];
    const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    const s = [x1 + ux * (rad + 3), y1 + uy * (rad + 3)], e = [x2 - ux * (rad + 4), y2 - uy * (rad + 4)];
    const cyc = !tie && inCycle(a, b);
    if (tie) ties = true;
    out.push(cyc ? cycleArrow(s[0], s[1], e[0], e[1], idMark) : el("line", {
      x1: s[0], y1: s[1], x2: e[0], y2: e[1], stroke: C.ink3, "stroke-width": 1.4,
      "stroke-dasharray": tie ? MARK_DASH : undefined, "marker-end": tie ? undefined : `url(#${idInk})`,
    }));
    // Margins on the edges when they cannot collide: sides at the middle, diagonals of a
    // square a third of the way from the winner. Five options: see the table.
    if (m <= 4) {
      const side = m < 4 || (b - a) % 2 === 1;
      const f = side ? 0.5 : 0.34;
      const lx = x1 + (x2 - x1) * f, ly = y1 + (y2 - y1) * f;
      const lbl = `${pr[from][to]}:${pr[to][from]}`, lw = labelWidth(lbl, 6.3 * TYPE.small / 12) + 6;
      // A paper patch under the margin, so the edge does not run through the digits.
      labelsOut.push(el("rect", { x: lx - lw / 2, y: ly - 7, width: lw, height: 14, rx: 3, fill: C.paper }));
      labelsOut.push(text(lx, ly + 4, lbl, { "font-size": TYPE.small, "text-anchor": "middle", fill: cyc ? R.mark : C.ink2, class: "fig-t-num" }));
    }
  }
  out.push(...labelsOut);
  pos.forEach(([px, py], o) => {
    const oo = c.orig[o];
    // The Condorcet winner is framed like every chosen outcome, behind its node.
    if (o === cw) out.push(decidedFrame(px - rad - 5, py - rad - 5, 2 * rad + 10, 2 * rad + 10, 7));
    out.push(g({ "data-fig-hit": `node:${oo}` },
      el("circle", { cx: px, cy: py, r: rad, fill: C.paper }),
      el("circle", { cx: px, cy: py, r: rad, fill: OPTIONS[oo], "fill-opacity": 0.16, stroke: OPTIONS[oo], "stroke-width": 1.6 }),
      text(px, py + 4.5, c.N.short(oo), { "font-size": TYPE.label, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" })));
  });
  const notes = [cw !== null ? tpl(L.noteCW, { x: c.N.short(c.orig[cw]) }) : "", hasMajorityCycle(c.q) ? L.noteCycle : "", ties ? L.noteTie : ""].filter(Boolean);
  const ny = cy0 + Rg + rad + 18;
  notes.forEach((s, i) => out.push(text(cx0, ny + i * 14, s, { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted" })));
  return { svg: g({}, ...out), h: ny - y + (notes.length - 1) * 14 + 6 };
}

function matrixPanel(c: Ctx, x: number, y: number, w: number): Panel {
  const L = labels[c.lang];
  const t = title(x, y, w, L.matrix);
  const pr = pairwise(c.q), m = c.m;
  const cellW = Math.min(44, (w - 34) / m), cellH = 24;
  const x0 = x + (w - 34 - m * cellW) / 2 + 34, top = y + t.h + 4;
  const out: string[] = [t.svg];
  for (let b = 0; b < m; b++) out.push(chip(x0 + cellW * (b + 0.5), top + cellH / 2, c.orig[b], c.N.short(c.orig[b]), 22, 18));
  for (let a = 0; a < m; a++) {
    const cy = top + cellH * (a + 1.5);
    out.push(chip(x0 - 18, cy, c.orig[a], c.N.short(c.orig[a]), 22, 18));
    for (let b = 0; b < m; b++) {
      const cx = x0 + cellW * (b + 0.5);
      if (a === b) { out.push(text(cx, cy + 4, "·", { "font-size": TYPE.body, "text-anchor": "middle", fill: C.ink3 })); continue; }
      const win = pr[a][b] > pr[b][a], tie = pr[a][b] === pr[b][a];
      out.push(text(cx, cy + 4, pr[a][b], { "font-size": TYPE.body, "text-anchor": "middle", fill: win ? C.ink : tie ? C.ink2 : C.ink3, class: win ? "fig-t-strong fig-t-num" : "fig-t-num" }));
    }
  }
  return { svg: g({}, ...out), h: t.h + 4 + cellH * (m + 1) + 6 };
}

function layout(st: State<LabParams>, lang: Lang): { svg: string; h: number } {
  const p = clampSel(st.p);
  const { q, orig } = restrict(parseProfile(p.profile), p.removed);
  const W = st.w, narrow = W < 480, pad = 12, gap = 22;
  const c: Ctx = { p, q, orig, N: namesOf(p, lang), m: options(q), lang, narrow, uid: st.uid };
  const panels: Array<(x: number, y: number, w: number) => Panel> = [(x, y, w) => ballotsPanel(c, x, y, w)];
  if (p.view !== "graph") panels.push((x, y, w) => rulesPanel(c, x, y, w));
  if (p.view !== "rules") panels.push((x, y, w) => graphPanel(c, x, y, w), (x, y, w) => matrixPanel(c, x, y, w));
  const out: string[] = [];
  let y = 8;
  if (narrow) {
    for (const f of panels) { const r = f(pad, y, W - 2 * pad); out.push(r.svg); y += r.h + gap; }
  } else {
    const colW = (W - 2 * pad - gap) / 2;
    for (let i = 0; i < panels.length; i += 2) {
      const a = panels[i](pad, y, colW);
      const b = panels[i + 1]?.(pad + colW + gap, y, colW);
      out.push(a.svg, b?.svg ?? "");
      y += Math.max(a.h, b?.h ?? 0) + gap;
    }
  }
  return { svg: out.join(""), h: y - gap + 8 };
}

function describe(st: State<LabParams>, lang: Lang): string {
  const L = labels[lang];
  const p = clampSel(st.p);
  const { q, orig } = restrict(parseProfile(p.profile), p.removed);
  const N = namesOf(p, lang), nm = (o: number) => N.long(orig[o]);
  const rules = ruleList(p.rules).map((rule) => {
    const res = ruleResult(rule, q, lang, (o) => N.short(orig[o]));
    const w = res.winners.length ? res.winners.map(nm).join(L.sep) + (res.winners.length > 1 ? `（${L.tie}）` : "") : L.none;
    return tpl(L.ruleIs, { rule: L[rule], w: lang === "en" ? w.replace("（", " (").replace("）", ")") : w });
  }).join(lang === "zh" ? "；" : "; ");
  const cw = condorcetWinner(q);
  const gone = letterList(p.removed).map((l) => N.long(l.charCodeAt(0) - 65));
  return (gone.length ? tpl(L.describeRemoved, { list: gone.join(L.sep) }) : "")
    + tpl(L.describe, { n: voters(q), m: options(q), rules, cw: cw === null ? L.cwNo : tpl(L.cwYes, { x: nm(cw) }) });
}

export default defineFigure({
  name: "mj-lab",
  title: { en: "Ballot lab: one profile, several rules", zh: "选票实验台：同一组选票，不同的规则" },
  labels,
  params,
  render: (st, lang) => {
    const s = st as State<LabParams>;
    const r = layout(s, lang);
    return svg(s.w, r.h, describe(s, lang), r.svg);
  },
  describe: (st, lang) => describe(st as State<LabParams>, lang),
  update: (p) => clampSel(p as LabParams),
  pointer(p, e) {
    if (e.phase !== "click" || !e.target) return null;
    const q = p as LabParams;
    const [kind, i, r] = e.target.split(":");
    if (kind === "col") return clampSel({ ...q, group: Number(i) + 1 });
    if (kind === "node") return clampSel({ ...q, drop: Number(i) + 1 });
    if (kind === "chip") {
      const k = Number(r);
      const sel = clampSel({ ...q, group: Number(i) + 1, pos: Math.max(1, k) });
      return k >= 1 ? swapPlaces(sel) : sel;
    }
    return null;
  },
  actions: [
    { label: { en: "One more voter", zh: "这一列加一人" }, run: (p) => addVoter(p as LabParams) },
    { label: { en: "One voter fewer", zh: "这一列减一人" }, run: (p) => removeVoter(p as LabParams), enabled: (p) => voters(parseProfile((p as LabParams).profile)) > 1 },
    { label: { en: "Swap the two places", zh: "交换这两个名次" }, primary: true, run: (p) => swapPlaces(p as LabParams) },
    { label: { en: "Copy the column", zh: "复制这一列" }, run: (p) => copyColumn(p as LabParams), enabled: (p) => parseProfile((p as LabParams).profile).length < MAX_GROUPS },
    { label: { en: "Take the alternative off every ballot", zh: "从每张选票上去掉这个选项" }, run: (p) => removeOption(p as LabParams), enabled: (p) => canRemove(p as LabParams) },
  ],
  // The edit the chapter suggests on each block: places 2 and 3 of the selected column.
  snapshots: {
    "swap-2-3": (p) => swapPlaces({ ...(p as LabParams), pos: 2 }),
    "remove-d": (p) => removeOption({ ...(p as LabParams), drop: 4 }),
  },
  hint: {
    en: "Click a count to select its column; click a letter to move it up one place on that ballot; click a circle in the majority graph to pick the alternative to take off. The sliders, the menu, and the buttons do the same from the keyboard.",
    zh: "点击列顶的人数选中这一列；点击一个字母，它在这张选票上上移一位；点击多数关系图中的圆圈，选中要去掉的选项。用滑块、下拉菜单和按钮也可以做同样的修改。",
  },
});
