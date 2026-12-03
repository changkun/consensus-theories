// Hegselmann and Krause's bounded confidence model. Each round every person
// replaces her opinion by the average of the opinions within distance eps of
// her own, herself included, all at once. Top: the opinions round by round
// until nothing changes, from a chosen start (deterministic), with the round
// in which the profile first splits and the final groups. Bottom: the number
// of final groups in fifty runs from random uniform starts of 625 opinions for
// each eps from 0.01 to 0.40 (the paper's design; the counts are the book's
// own simulation, kept in src/sim/opinion.ts and pinned by a test). The
// default is the chapter's hand example: six evenly spaced opinions, eps =
// 0.32. Choosing a start also sets eps to the value the text or the paper uses
// with it.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { curve, frameAxes, type Frame } from "bookkit/figures/lib/plot.ts";
import { axis } from "bookkit/figures/lib/axis.ts";
import { linear, log } from "bookkit/figures/lib/scale.ts";
import { fixed, tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { MARK_DASH } from "./lib/marks.ts";
import { clusters, HK_SWEEP, hkRun, regularProfile, SIX, splitPeriods, sweepHistogram, uniformProfile, type Vec } from "../sim/opinion.ts";

type Lang = "en" | "zh";

const STARTS: Record<string, { eps: number; x0: (seed: number) => Vec }> = {
  six: { eps: 0.32, x0: () => SIX },
  reg50: { eps: 0.2, x0: () => regularProfile(50) },
  reg100: { eps: 0.05, x0: () => regularProfile(100) },
  uni100: { eps: 0.15, x0: (seed) => uniformProfile(100, seed) },
};

const labels = {
  zh: {
    head: "{n} 个意见，ε = {e}。第 {s} 轮之后不再变化，最后剩 {k} 组。",
    split: "第 {t} 轮首次分裂", noSplit: "没有分裂",
    xTitle: "轮次 t", yTitle: "意见",
    group: "{v} ×{c}",
    sweepTitle: "625 个随机意见、每个 ε 各 50 次模拟：最后剩几组",
    sxTitle: "信任界限 ε", syTitle: "组数（对数刻度）",
    at: "ε = {e}：{hist}。", hist: "{r} 次剩 {g} 组", outside: "ε = {e} 不在模拟范围（0.01 至 0.40）内。",
    sep: "，",
    describe: "{n} 个意见，ε = {e}。{split}。第 {s} 轮之后不再变化，最后剩 {k} 组{groups}。{sweep}",
    groupsList: "：{g}",
  },
  en: {
    head: "{n} opinions, ε = {e}. Nothing changes after round {s}; {k} group{k:/s} remain{k:s/}.",
    split: "first split in round {t}", noSplit: "no split",
    xTitle: "round t", yTitle: "opinion",
    group: "{v} ×{c}",
    sweepTitle: "625 random opinions, 50 runs for each ε: how many groups remain",
    sxTitle: "confidence level ε", syTitle: "groups (log scale)",
    at: "ε = {e}: {hist}.", hist: "{r} run{r:/s} end{r:s/} with {g} group{g:/s}", outside: "ε = {e} lies outside the simulated range (0.01 to 0.40).",
    sep: "; ",
    describe: "{n} opinions, ε = {e}; {split}. Nothing changes after round {s}; {k} group{k:/s} remain{k:s/}{groups}. {sweep}",
    groupsList: ": {g}",
  },
};

const params = {
  start: {
    kind: "choice", label: { en: "Start", zh: "起点" }, default: "six", control: "select",
    options: [
      { value: "six", label: { en: "six evenly spaced (text)", zh: "6 个等距意见（正文的例子）" } },
      { value: "reg50", label: { en: "50 evenly spaced (paper, Fig. 4)", zh: "50 个等距意见（原文图 4）" } },
      { value: "reg100", label: { en: "100 evenly spaced (paper, Fig. 7)", zh: "100 个等距意见（原文图 7）" } },
      { value: "uni100", label: { en: "100 random", zh: "100 个随机意见" } },
    ],
  },
  eps: { kind: "range", label: { en: "Confidence level ε", zh: "信任界限 ε" }, min: 0.01, max: 0.5, step: 0.01, default: 0.32 },
  seed: { kind: "range", label: { en: "Random start", zh: "随机起点" }, min: 1, max: 100000, step: 1, default: 1, control: false },
} as const;

export type BoundedParams = { start: string; eps: number; seed: number };
type L = typeof labels.zh;
const lab = (lang: Lang): L => labels[lang] ?? labels.en;

export function facts(p: BoundedParams) {
  const st = STARTS[p.start] ?? STARTS.six;
  const x0 = st.x0(p.seed);
  const run = hkRun(x0, p.eps);
  const fin = run.path[run.path.length - 1];
  const groups = clusters(fin);
  const splits = splitPeriods(run.path, p.eps);
  const row = HK_SWEEP.find(([e]) => Math.abs(e - p.eps) < 1e-9);
  return { x0, run, groups, firstSplit: splits.length ? splits[0] : -1, sweep: row ? sweepHistogram(row) : null };
}

function sweepText(L: L, p: BoundedParams, f: ReturnType<typeof facts>): string {
  if (!f.sweep) return tpl(L.outside, { e: fixed(p.eps, 2) });
  return tpl(L.at, { e: fixed(p.eps, 2), hist: f.sweep.map((h) => tpl(L.hist, { r: h.runs, g: h.groups })).join(L.sep) });
}

function describe(st: State<BoundedParams>, lang: Lang): string {
  const p = st.p, L = lab(lang), f = facts(p);
  const few = f.groups.length <= 10;
  return tpl(L.describe, {
    n: f.x0.length, e: fixed(p.eps, 2),
    split: f.firstSplit >= 0 ? tpl(L.split, { t: f.firstSplit }) : L.noSplit,
    s: f.run.stable, k: f.groups.length,
    groups: few ? tpl(L.groupsList, { g: f.groups.map((c) => tpl(L.group, { v: fixed(c.value, 3), c: c.size })).join(L.sep) }) : "",
    sweep: sweepText(L, p, f),
  });
}

function render(st: State<BoundedParams>, lang: Lang): string {
  const p = st.p, L = lab(lang), f = facts(p);
  const W = st.w, narrow = W < 480;
  const out: string[] = [];
  let y = 18;
  for (const ln of wrapText(tpl(L.head, { n: f.x0.length, e: fixed(p.eps, 2), s: f.run.stable, k: f.groups.length }), W - 24, TYPE.body)) {
    out.push(text(12, y, ln, { "font-size": TYPE.body, fill: C.ink, class: "fig-t-strong" }));
    y += 17;
  }

  // Trajectories.
  // at least rounds 0 to 4, so that the axis ticks fall on whole rounds
  const rounds = Math.max(f.run.path.length, 5);
  const top = y + 14, height = narrow ? 180 : 220;
  const few = f.groups.length <= 12;
  const left = narrow ? 44 : 56, right = W - (few ? (narrow ? 64 : 80) : 14);
  const fr: Frame = { x: linear([0, rounds - 1], [left, right]), y: linear([0, 1], [top + height, top]), left, right, top, bottom: top + height, w: W };
  out.push(frameAxes(fr, { xTitle: L.xTitle, yTitle: L.yTitle, yCount: 5, xFormat: (v) => (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : "") }));
  const ts = Array.from({ length: rounds }, (_, k) => k);
  const n = f.x0.length;
  const at = (t: number, i: number) => f.run.path[Math.min(t, f.run.path.length - 1)][i];
  const width = n <= 10 ? 1.8 : n <= 60 ? 1.1 : 0.8;
  for (let i = 0; i < n; i++) out.push(curve(fr, ts, ts.map((t) => at(t, i)), { stroke: C.ink2, "stroke-width": width, "stroke-opacity": n <= 10 ? 1 : 0.7 }));
  if (n <= 10) for (let i = 0; i < n; i++) out.push(el("circle", { cx: fr.x(0), cy: fr.y(f.x0[i]), r: 3, fill: C.ink }));
  if (f.firstSplit >= 0) {
    const sx = fr.x(f.firstSplit);
    out.push(el("line", { x1: sx, x2: sx, y1: fr.top, y2: fr.bottom, stroke: R.mark, "stroke-width": 1.4, "stroke-dasharray": MARK_DASH }));
    const s = tpl(L.split, { t: f.firstSplit }), lw = labelWidth(s, 6.3, TYPE.small);
    const lx = sx + 4 + lw > W - 4 ? sx - 4 - lw : sx + 4;
    out.push(text(lx, fr.top + 12, s, { "font-size": TYPE.small, fill: R.mark, class: "fig-t-strong fig-t-halo" }));
  }
  if (few) {
    const ends = f.groups.map((c) => ({ c, y: fr.y(c.value) + 4 })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 13) ends[i].y = ends[i - 1].y + 13;
    for (const e of ends) out.push(text(fr.right + 6, e.y, tpl(L.group, { v: fixed(e.c.value, 3), c: e.c.size }), { "font-size": TYPE.small, fill: C.ink }));
  }

  // The sweep: one bubble per (eps, number of groups), area proportional to the runs.
  let y2 = fr.bottom + 52;
  for (const ln of wrapText(L.sweepTitle, W - 24, TYPE.label)) {
    out.push(text(12, y2, ln, { "font-size": TYPE.label, fill: C.ink, class: "fig-t-strong" }));
    y2 += 17;
  }
  const top2 = y2 + 8, h2 = narrow ? 150 : 170;
  const sl = narrow ? 44 : 56, sr = W - 14;
  const sf: Frame = { x: linear([0, 0.41], [sl, sr]), y: log([1, 50], [top2 + h2, top2]), left: sl, right: sr, top: top2, bottom: top2 + h2, w: W };
  // the log axis gets the counts the text quotes as ticks, not only 1 and 10
  out.push(axis({ scale: sf.y, orient: "left", at: sf.left, span: [sf.left, sf.right], title: L.syTitle, ticks: [1, 2, 3, 5, 10, 20, 40], format: (v) => String(v) }));
  out.push(axis({ scale: sf.x, orient: "bottom", at: sf.bottom, span: [sf.top, sf.bottom], title: L.sxTitle, count: W < 480 ? 4 : 5, format: (v) => fixed(v, 2) }));
  const rMax = Math.min(7, ((sr - sl) / 41) * 0.55);
  const bubbles: string[] = [];
  for (const row of HK_SWEEP) for (const h of sweepHistogram(row)) {
    bubbles.push(el("circle", { cx: sf.x(row[0]), cy: sf.y(h.groups), r: Math.max(1.2, rMax * Math.sqrt(h.runs / 50)), fill: C.ink2, "fill-opacity": 0.55, stroke: C.ink2, "stroke-width": 0.6 }));
  }
  out.push(g({}, ...bubbles));
  if (p.eps <= 0.405) out.push(el("line", { x1: sf.x(p.eps), x2: sf.x(p.eps), y1: sf.top, y2: sf.bottom, stroke: R.mark, "stroke-width": 1.4, "stroke-dasharray": MARK_DASH }));
  let y3 = sf.bottom + 44;
  for (const ln of wrapText(sweepText(L, p, f), W - 24, TYPE.small)) {
    out.push(text(12, y3, ln, { "font-size": TYPE.small, fill: C.ink }));
    y3 += 15;
  }
  return svg(W, y3 + 4, describe(st, lang), ...out);
}

export default defineFigure({
  name: "si-bounded",
  title: { en: "Bounded confidence: averaging only with those close by", zh: "有界信任：只和意见相近的人取平均" },
  labels,
  params,
  render: (st, lang) => render(st as State<BoundedParams>, lang),
  describe: (st, lang) => describe(st as State<BoundedParams>, lang),
  update(p, key) {
    if (key === "start") return { ...p, eps: (STARTS[p.start as string] ?? STARTS.six).eps };
    return p;
  },
  actions: [
    {
      label: { en: "New random start", zh: "换一组随机起点" },
      run: (p) => ({ ...p, start: "uni100", seed: p.start === "uni100" ? Number(p.seed) + 1 : Number(p.seed) }),
    },
  ],
  snapshots: {
    wide: (p) => ({ ...p, eps: 0.45 }),
    hk4: (p) => ({ ...p, start: "reg50", eps: 0.2 }),
    hk7: (p) => ({ ...p, start: "reg100", eps: 0.05 }),
    hk8: (p) => ({ ...p, start: "reg100", eps: 0.25 }),
  },
});
