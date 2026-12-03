// The manipulation finder: five ballots, one rule, and every ballot one voter could
// cast instead to get a winner that voter truly prefers, found by trying every
// ranking (manipulations in src/sim/voting.ts). The reader steps through the lies
// found, edits the ballots, or changes the rule; the readout says when a winner
// rests on the tie rule (ties go to the earlier letter).

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { OPTIONS, R } from "./lib/roles.ts";
import { tokenLine } from "./lib/marks.ts";
import {
  borda, irv, kendall, manipulations, name, options, parseProfile, plurality, runoff, winners, first, expand,
  type Manipulation, type Profile, type Ranking, type RuleName,
} from "../sim/voting.ts";
import { MOOT_DESIGNS, tieDecides } from "../sim/mn-strategy.ts";

type Lang = "en" | "zh";
const MAX_VOTERS = 7;
const RULES = ["borda", "runoff", "irv", "plurality"] as const;

const labels = {
  zh: {
    voter: "投票者 {k}", lie: "谎报", truth: "真实：{r}",
    truthful: "如实投票", after: "谎报之后",
    score: "{x} {s}", firstRound: "第一轮", final: "决选", majority: "过半数",
    round: "第 {k} 轮", drop: "淘汰 {x}",
    elected: "{x} 当选", tie: "（平局，按字母先后）",
    none: "没有人能靠谎报得到更好的结果。",
    found: "找到 {k} 种有利的谎报，投票者 {who} 可以用；其中 {t} 种的结果取决于平局规则。",
    foundClean: "找到 {k} 种有利的谎报，投票者 {who} 可以用，结果都不取决于平局规则。",
    shown: "第 {i} 种：投票者 {v} 真实的排序是 {truth}，谎报 {lie} 后，当选者从 {a} 变成 {b}；按真实的排序，{b} 在 {a} 前面。",
    tieTruth: "如实投票时的结果取决于平局规则。",
    tieLie: "谎报后的结果取决于平局规则。",
    describe: "{rule}，{n} 张选票。如实投票：{a} 当选。{found}{shown}",
    sep: "、",
  },
  en: {
    voter: "voter {k}", lie: "misreport", truth: "true: {r}",
    truthful: "sincere", after: "misreport",
    score: "{x} {s}", firstRound: "round 1", final: "final", majority: "majority",
    round: "round {k}", drop: "drop {x}",
    elected: "{x}\u00a0wins", tie: " (tie, earlier letter)",
    none: "No voter can get a better result by misreporting.",
    found: "{k} profitable misreport{s} found, open to voter{who}; in {t} of them the result depends on the tie rule.",
    foundClean: "{k} profitable misreport{s} found, open to voter{who}; in none does the result depend on the tie rule.",
    shown: "Misreport {i}: voter {v} truly ranks {truth}; casting {lie} changes the winner from {a} to {b}, which the true ranking puts above {a}.",
    tieTruth: "The sincere result depends on the tie rule.",
    tieLie: "The result after the misreport depends on the tie rule.",
    describe: "{rule}, {n} ballots. Sincere: {a} wins. {found}{shown}",
    sep: ", ",
  },
};
const ruleNames = {
  zh: { borda: "博尔达计数", runoff: "两轮决选", irv: "排序复选", plurality: "相对多数" },
  en: { borda: "Borda count", runoff: "Two-round runoff", irv: "Instant-runoff voting", plurality: "Plurality" },
};

const fmt = (r: Ranking) => r.map(name).join("");
const ballotsOf = (s: string) => expand(parseProfile(s));
const toProfile = (b: Ranking[]): Profile => b.map((ranking) => ({ ranking, count: 1 }));
const fmtBallots = (b: Ranking[]) => b.map(fmt).join(" ");

function checkProfile(v: string): string | undefined {
  try {
    const b = ballotsOf(v), m = options(parseProfile(v));
    if (m < 3 || m > 4) return "need 3 or 4 alternatives";
    if (b.length < 3 || b.length > MAX_VOTERS) return `3 to ${MAX_VOTERS} voters`;
    return undefined;
  } catch (e) {
    return (e as Error).message;
  }
}

const params = {
  profile: { kind: "data", label: { en: "Ballots", zh: "选票" }, default: ballotsOf(MOOT_DESIGNS).map(fmt).join(" "), validate: checkProfile },
  rule: {
    kind: "choice", label: { en: "Rule", zh: "规则" }, default: "borda", control: "buttons",
    options: RULES.map((r) => ({ value: r, label: { en: ruleNames.en[r], zh: ruleNames.zh[r] } })),
  },
  // Five ballots of four options give at most 5 × 23 lies; clamp() keeps pick within the count.
  pick: { kind: "range", label: { en: "Misreport shown (0: none)", zh: "显示第几种谎报（0：不显示）" }, min: 0, max: 115, step: 1, default: 1 },
  voter: { kind: "range", label: { en: "Ballot to edit", zh: "要修改的选票" }, min: 1, max: MAX_VOTERS, step: 1, default: 1 },
  pos: { kind: "range", label: { en: "Swap places k and k+1", zh: "交换第 k 名与第 k+1 名" }, min: 1, max: 3, step: 1, default: 1 },
} as const;

export type FinderParams = { profile: string; rule: string; pick: number; voter: number; pos: number };

// The profitable lies, those no tie decides first, then by how far the lie is from the
// truth (pairs of options in the other order), then in the order found.
export interface Lie extends Manipulation { tied: boolean; distance: number }
export function lies(p: FinderParams): Lie[] {
  const b = ballotsOf(p.profile), rule = p.rule as RuleName;
  return manipulations(rule, toProfile(b))
    .map((x, i) => ({ ...x, i, tied: tieDecides(rule, b.map((r, j) => (j === x.voter ? x.lie : r))), distance: kendall(x.truth, x.lie) }))
    .sort((x, y) => Number(x.tied) - Number(y.tied) || x.distance - y.distance || x.i - y.i);
}

const clamp = (p: FinderParams): FinderParams => {
  const b = ballotsOf(p.profile), m = b[0].length;
  return { ...p, voter: Math.max(1, Math.min(p.voter, b.length)), pos: Math.max(1, Math.min(p.pos, m - 1)), pick: Math.max(0, Math.min(p.pick, lies(p).length)) };
};

export function swapPlaces(p: FinderParams): FinderParams {
  const q = clamp(p), b = ballotsOf(q.profile);
  const r = b[q.voter - 1].slice();
  [r[q.pos - 1], r[q.pos]] = [r[q.pos], r[q.pos - 1]];
  b[q.voter - 1] = r;
  return clamp({ ...q, profile: fmtBallots(b), pick: 0 });
}
export const nextLie = (p: FinderParams): FinderParams => {
  const k = lies(p).length;
  return { ...p, pick: k ? (p.pick % k) + 1 : 0 };
};

// What one tally row shows: a label per option and the winner.
interface Tally { cells: string[]; note: string; winner: number; tied: boolean }
function tally(rule: RuleName, b: Ranking[], lang: Lang): Tally {
  const L = labels[lang], p = toProfile(b), m = b[0].length;
  const winner = first(winners(rule, p)), tied = tieDecides(rule, b);
  if (rule === "borda") {
    const s = borda(p).scores;
    return { cells: s.map((x, o) => tpl(L.score, { x: name(o), s: x })), note: "", winner, tied };
  }
  if (rule === "plurality") {
    const s = plurality(p).scores;
    return { cells: s.map((x, o) => tpl(L.score, { x: name(o), s: x })), note: "", winner, tied };
  }
  if (rule === "runoff") {
    const r = runoff(p);
    const cells = r.first.map((x, o) => tpl(L.score, { x: name(o), s: x }));
    const note = r.second === null ? L.majority : `${L.final} ${r.finalists.map((o) => `${name(o)} ${r.second![o]}`).join(" : ")}`;
    return { cells, note, winner, tied };
  }
  const r = irv(p);
  const cells = r.rounds[0].scores.map((x, o) => tpl(L.score, { x: name(o), s: x }));
  const drops = r.rounds.filter((x) => x.dropped !== null).map((x) => name(x.dropped!));
  void m;
  return { cells, note: drops.length ? tpl(L.drop, { x: drops.join(L.sep) }) : L.majority, winner, tied };
}

interface Readout { tieTruth: string; found: string; shown: string; tieLie: string; lie: Lie | null }
function readout(p: FinderParams, lang: Lang): Readout {
  const L = labels[lang], q = clamp(p), all = lies(q), b = ballotsOf(q.profile), rule = q.rule as RuleName;
  const r: Readout = { tieTruth: tieDecides(rule, b) ? L.tieTruth : "", found: L.none, shown: "", tieLie: "", lie: null };
  if (all.length) {
    // manipulations() reports each (true ballot, lie) once; every voter with that ballot can use it.
    const truths = new Set(all.map((x) => fmt(x.truth)));
    const ids = b.flatMap((r, i) => (truths.has(fmt(r)) ? [i + 1] : []));
    const who = lang === "en" && ids.length > 1 ? `s ${ids.join(L.sep)}` : (lang === "en" ? " " : "") + ids.join(L.sep);
    const t = all.filter((x) => x.tied).length;
    const s = all.length === 1 ? "" : "s";
    r.found = t ? tpl(L.found, { k: all.length, s, who, t }) : tpl(L.foundClean, { k: all.length, s, who });
  }
  const lie = q.pick > 0 ? all[q.pick - 1] : null;
  if (lie) {
    r.lie = lie;
    r.shown = tpl(L.shown, { i: q.pick, v: lie.voter + 1, truth: fmt(lie.truth), lie: fmt(lie.lie), a: name(lie.before), b: name(lie.after) });
    if (lie.tied) r.tieLie = L.tieLie;
  }
  return r;
}
const join = (parts: string[], lang: Lang) => parts.filter(Boolean).join(lang === "zh" ? "" : " ");

function render(st: State<FinderParams>, lang: Lang): string {
  const p = clamp(st.p), L = labels[lang], W = st.w, narrow = W < 480;
  const b = ballotsOf(p.profile), n = b.length, m = b[0].length, rule = p.rule as RuleName;
  const ro = readout(p, lang), shown = ro.lie;
  const lines = [ro.tieTruth, ro.found, ro.shown, ro.tieLie].filter(Boolean);
  const shownBallots = shown ? b.map((r, i) => (i === shown.voter ? shown.lie : r)) : b;
  const out: string[] = [];
  // Ballot columns.
  const colW = Math.min(narrow ? 52 : 78, (W - 24) / n);
  const x0 = (W - colW * n) / 2;
  const top = 26, chipH = 22, gap = 4;
  for (let v = 0; v < n; v++) {
    const cx = x0 + colW * v + colW / 2;
    const isLiar = shown?.voter === v;
    out.push(text(cx, top - 10, narrow ? String(v + 1) : tpl(L.voter, { k: v + 1 }), { "font-size": TYPE.small, "text-anchor": "middle", class: v === p.voter - 1 ? "fig-t-strong" : "fig-t-muted" }));
    const r = shownBallots[v];
    r.forEach((o, i) => {
      const y = top + i * (chipH + gap);
      out.push(el("rect", { x: cx - 13, y, width: 26, height: chipH, rx: 4, fill: OPTIONS[o], "fill-opacity": 0.16, stroke: OPTIONS[o], "stroke-width": 1.5, "data-fig-hit": `chip:${v}:${i}` }));
      out.push(text(cx, y + 15, name(o), { "font-size": TYPE.body, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));
    });
    // The two places the sliders select on the ballot being edited, so that the keyboard
    // path shows what "swap" will exchange (only on the sincere ballots, which it edits).
    if (!shown && v === p.voter - 1) {
      out.push(el("rect", { x: cx - 17, y: top + (p.pos - 1) * (chipH + gap) - 3, width: 34, height: 2 * chipH + gap + 6, rx: 6, fill: "none", stroke: R.mark, "stroke-width": 2 }));
    }
    if (isLiar) {
      const h = m * (chipH + gap) - gap;
      out.push(el("rect", { x: cx - 18, y: top - 4, width: 36, height: h + 8, rx: 6, fill: "none", stroke: R.mark, "stroke-width": 2, "stroke-dasharray": "5 3" }));
      out.push(text(cx, top + h + 16, L.lie, { "font-size": TYPE.small, "text-anchor": "middle", fill: R.mark, class: "fig-t-strong" }));
      out.push(text(cx, top + h + 30, tpl(L.truth, { r: fmt(shown!.truth) }), { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted" }));
    }
  }
  // Tally rows: sincere, and after the lie.
  let y = top + m * (chipH + gap) + (shown ? 50 : 18);
  const rows: Array<{ label: string; t: Tally }> = [{ label: L.truthful, t: tally(rule, b, lang) }];
  if (shown) rows.push({ label: L.after, t: tally(rule, shownBallots, lang) });
  const labelW = narrow ? 64 : 84;
  for (const row of rows) {
    out.push(text(12, y + 4, row.label, { "font-size": TYPE.small, class: "fig-t-muted" }));
    const cellW = narrow ? (W - 24 - labelW) / m : 52;
    row.t.cells.forEach((c, o) => {
      const cx = 12 + labelW + o * cellW;
      if (o === row.t.winner) out.push(el("rect", { x: cx - 4, y: y - 10, width: cellW - 6, height: 20, rx: 4, fill: R.decidedFill, stroke: R.decided, "stroke-width": 1.5 }));
      out.push(text(cx, y + 4, c, { "font-size": TYPE.body, fill: C.ink, class: "fig-t-num" }));
    });
    let ny = y;
    if (row.t.note) {
      ny = y + 18;
      out.push(text(12 + labelW, ny + 4, row.t.note, { "font-size": TYPE.small, class: "fig-t-muted" }));
    }
    // The verdict is ink with the winner framed in seal red, as a decided value is.
    // In the narrow layout it goes on its own line under the row label, not under
    // the first option's cell, where it would read as that option's.
    const vx = narrow ? 12 : 12 + labelW + m * 52 + 8;
    const vy = narrow ? ny + 18 : y;
    const winner = { label: name(row.t.winner), color: OPTIONS[row.t.winner], decided: true };
    out.push(tokenLine(vx, vy + 4, L.elected + (row.t.tied ? L.tie : ""), { x: winner }, TYPE.body).svg);
    // The next row starts below a row's note line (the final round of a runoff or of
    // instant-runoff voting) on a wide figure too.
    y = Math.max(vy, ny) + 28;
  }
  // Readout.
  const text_ = lines.flatMap((s) => wrapText(s, W - 24, 12));
  text_.forEach((ln, i) => out.push(text(12, y + i * 17, ln, { "font-size": 12, fill: C.ink })));
  return svg(W, y + text_.length * 17 + 4, describe(st, lang), g({}, ...out));
}

function describe(st: State<FinderParams>, lang: Lang): string {
  const p = clamp(st.p), L = labels[lang], b = ballotsOf(p.profile), ro = readout(p, lang);
  const a = name(first(winners(p.rule as RuleName, toProfile(b))));
  return tpl(L.describe, {
    rule: ruleNames[lang][p.rule as keyof typeof ruleNames.zh], n: b.length, a,
    found: join([ro.tieTruth, ro.found], lang), shown: (lang === "zh" ? "" : " ") + join([ro.shown, ro.tieLie], lang),
  }).trim();
}

export default defineFigure({
  name: "mn-finder",
  title: { en: "Manipulation finder", zh: "操纵查找器" },
  labels,
  params,
  // Choosing a ballot or a place with the sliders returns to the sincere ballots, where the
  // selection is drawn and the swap applies.
  update: (p, key) => clamp(key === "voter" || key === "pos" ? { ...(p as FinderParams), pick: 0 } : (p as FinderParams)),
  render: (st, lang) => render(st as State<FinderParams>, lang),
  describe: (st, lang) => describe(st as State<FinderParams>, lang),
  pointer(p, e) {
    if (e.phase !== "click" || !e.target) return null;
    const [kind, v, i] = e.target.split(":");
    if (kind !== "chip") return null;
    const q = clamp(p as FinderParams);
    if (q.pick > 0) return { ...q, pick: 0 }; // a click while a lie is shown returns to the sincere ballots
    const pos = Number(i);
    if (pos === 0) return { ...q, voter: Number(v) + 1 };
    return swapPlaces({ ...q, voter: Number(v) + 1, pos });
  },
  actions: [
    { label: { en: "Next misreport", zh: "下一种谎报" }, primary: true, run: (p) => nextLie(clamp(p as FinderParams)), enabled: (p) => lies(p as FinderParams).length > 0 },
    { label: { en: "Everyone sincere", zh: "所有人如实投票" }, run: (p) => ({ ...(p as FinderParams), pick: 0 }), enabled: (p) => (p as FinderParams).pick > 0 },
    { label: { en: "Swap the two places", zh: "交换这两个名次" }, run: (p) => swapPlaces(p as FinderParams) },
  ],
  // The chapter's two lies: under runoff, a CBAD voter's BCAD (the lie closest to the truth).
  snapshots: {
    runoff: (p) => clamp({ ...(p as FinderParams), rule: "runoff", pick: 1 }),
    sincere: (p) => ({ ...(p as FinderParams), pick: 0 }),
  },
  hint: {
    en: "While a misreport is shown, a click on any ballot returns to the sincere ballots; with the sincere ballots shown, a click on an alternative on a ballot moves it up one place. You can also select a ballot and a place with the sliders and press \"Swap the two places\".",
    zh: "显示谎报时，点击任一选票回到如实投票；如实投票时，点击选票上的一个选项，它会上移一位。也可以用滑块选中选票和名次，再按“交换这两个名次”。",
  },
});
