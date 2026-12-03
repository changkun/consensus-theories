// What a fork takes along and what becomes of it. Top: a commit history shared up to
// the fork point (ink dots), then two lines of development: the upstream (blue, solid,
// filled dots) and the fork (orange, in the shared mark dash, hollow dots), each labelled at its end, so
// the two differ in line style and label as well as color. The shape after the fork
// follows the outcome chosen in the menu or by clicking a bar: both stay active, one
// stops (a short end bar and the label "stops"), both stop, or the fork merges back.
// Notes at the fork point say what is copied (the code and its history) and what the
// fork must win again (a name, developers, users' attention), after Fogel (2005,
// pp. 63, 150-152) and Zhou et al. (2020, section 2.1). Bottom: the share of each outcome among 220 forks referenced from
// Wikipedia in 2011 (Robles and González-Barahona, as Zhou et al. 2020 report them;
// src/sim/forks.ts); the chosen bar has a magenta outline. Nothing is decided here.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { MARK_DASH } from "./lib/marks.ts";
import { OUTCOMES, ROBLES_SAMPLE, type Outcome } from "../sim/forks.ts";

type Lang = "en" | "zh";

const names: Record<Lang, Record<Outcome, string>> = {
  zh: { branching: "两支都维持下去", "fork-ends": "分叉停止", "upstream-ends": "原项目停止", "both-fail": "两支都停止", merge: "分叉并回原项目" },
  en: { branching: "both continue", "fork-ends": "the fork stops", "upstream-ends": "the original stops", "both-fail": "both stop", merge: "the fork merges back" },
};

const labels = {
  zh: {
    shared: "共享的历史", forkPoint: "分叉点", upstream: "原项目", fork: "分叉", stops: "停止",
    copied: "复制：代码和提交历史", regain: "重新争取：名称、开发者、用户的注意力",
    bars: "220 个分叉的结局（Robles 与 González-Barahona，转引自 Zhou 等人）",
    describe: "结局“{name}”：在 {n} 个分叉中约占 {s}%。",
  },
  en: {
    shared: "shared history", forkPoint: "fork point", upstream: "original", fork: "fork", stops: "stops",
    copied: "copied: the code and its history", regain: "to win again: a name, developers, users' attention",
    bars: "Outcomes of 220 forks (Robles and González-Barahona, as Zhou et al. report)",
    describe: "Outcome \"{name}\": about {s}% of {n} forks.",
  },
};

const params = {
  outcome: {
    kind: "choice", label: { en: "Outcome", zh: "结局" }, default: "branching", control: "select",
    options: OUTCOMES.map((o) => ({ value: o.key, label: { en: names.en[o.key], zh: names.zh[o.key] } })),
  },
} as const;

export type VxForkParams = { outcome: string };
const outcomeOf = (p: VxForkParams): Outcome => (OUTCOMES.some((o) => o.key === p.outcome) ? (p.outcome as Outcome) : "branching");

function describe(st: State<VxForkParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en, k = outcomeOf(st.p);
  return tpl(L.describe, { name: (names[lang] ?? names.en)[k], s: OUTCOMES.find((o) => o.key === k)!.share.toFixed(1), n: ROBLES_SAMPLE });
}

function render(st: State<VxForkParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en, N = names[lang] ?? names.en, W = st.w, narrow = W < 480;
  const k = outcomeOf(st.p);
  const out: string[] = [];
  const x0 = 16, x1 = W - (narrow ? 58 : 76);
  const xf = x0 + (x1 - x0) * 0.32; // the fork point
  const yUp = 66, yFork = 118;
  const X = (t: number) => x0 + (x1 - x0) * t; // t in [0, 1]
  const stopUp = k === "upstream-ends" || k === "both-fail" ? 0.7 : 1;
  const stopFork = k === "fork-ends" || k === "both-fail" ? 0.62 : k === "merge" ? 0.74 : 1;
  // Shared history.
  out.push(el("line", { x1: x0, x2: xf, y1: yUp, y2: yUp, stroke: C.ink, "stroke-width": 2.4 }));
  for (let t = 0.03; t < 0.32; t += 0.07) out.push(el("circle", { cx: X(t), cy: yUp, r: 4, fill: C.ink, stroke: C.paper, "stroke-width": 1.4 }));
  out.push(text(x0, yUp - 14, L.shared, { "font-size": TYPE.small, class: "fig-t-muted" }));
  // Upstream after the fork.
  out.push(el("line", { class: "vx-up", x1: xf, x2: X(stopUp), y1: yUp, y2: yUp, stroke: R.a, "stroke-width": 2.4 }));
  for (let t = 0.39; t < stopUp - 0.02; t += 0.07) out.push(el("circle", { cx: X(t), cy: yUp, r: 4, fill: R.a, stroke: C.paper, "stroke-width": 1.4 }));
  // The fork: a bend down from the fork point, then its own line.
  const xBend = X(0.4);
  out.push(el("path", { class: "vx-fk", d: `M${xf},${yUp}C${xf + 22},${yUp} ${xBend - 22},${yFork} ${xBend},${yFork}L${X(stopFork)},${yFork}`, fill: "none", stroke: R.b, "stroke-width": 2.4, "stroke-dasharray": MARK_DASH }));
  for (let t = 0.46; t < stopFork - 0.02; t += 0.07) out.push(el("circle", { cx: X(t), cy: yFork, r: 4, fill: C.paper, stroke: R.b, "stroke-width": 2 }));
  if (k === "merge") {
    // The fork's work joins the upstream.
    out.push(el("path", { class: "vx-merge", d: `M${X(stopFork)},${yFork}C${X(stopFork) + 22},${yFork} ${X(0.82) - 22},${yUp} ${X(0.82)},${yUp}`, fill: "none", stroke: R.b, "stroke-width": 2.4, "stroke-dasharray": MARK_DASH }));
  }
  // End marks and labels.
  const endBar = (x: number, y: number, color: string) => el("line", { x1: x, x2: x, y1: y - 8, y2: y + 8, stroke: color, "stroke-width": 2.6 });
  const endLabel = (x: number, y: number, s: string, color: string) => text(x + 7, y + 4, s, { "font-size": TYPE.small, fill: color, class: "fig-t-strong fig-t-halo" });
  if (stopUp < 1) {
    out.push(endBar(X(stopUp), yUp, R.a), endLabel(X(stopUp), yUp, `${L.upstream} ${L.stops}`, R.a));
  } else out.push(endLabel(X(1), yUp, L.upstream, R.a));
  if (k === "merge") out.push(text(X(0.82) + 6, yUp + 18, `${L.fork} →`, { "font-size": TYPE.small, fill: R.b, class: "fig-t-halo" }));
  else if (stopFork < 1) out.push(endBar(X(stopFork), yFork, R.b), endLabel(X(stopFork), yFork, `${L.fork} ${L.stops}`, R.b));
  else out.push(endLabel(X(1), yFork, L.fork, R.b));
  // The fork point and what the fork takes along.
  out.push(el("circle", { cx: xf, cy: yUp, r: 6, fill: C.paper, stroke: C.ink, "stroke-width": 2 }));
  // Centred over the point, unless that would run into the "shared history" label
  // on a narrow figure; then it starts just after that label.
  const fpStart = Math.max(xf - labelWidth(L.forkPoint) / 2, x0 + labelWidth(L.shared) + 8);
  out.push(text(fpStart, yUp - 14, L.forkPoint, { "font-size": TYPE.small, class: "fig-t-halo" }));
  let y = yFork + 34;
  for (const s of [L.copied, L.regain]) for (const ln of wrapText(s, W - 24, TYPE.small)) {
    out.push(text(x0, y, ln, { "font-size": TYPE.small, fill: C.ink2 }));
    y += 16;
  }
  // The shares, one bar per outcome.
  y += 14;
  for (const ln of wrapText(L.bars, W - 24, TYPE.body)) { out.push(text(x0, y, ln, { "font-size": TYPE.body, class: "fig-t-strong" })); y += 18; }
  y += 4;
  const labW = Math.max(...OUTCOMES.map((o) => labelWidth(N[o.key]))) + 10;
  const bx0 = x0 + labW, bx1 = W - 56;
  const sx = (v: number) => bx0 + (v / 50) * (bx1 - bx0);
  for (const o of OUTCOMES) {
    const on = o.key === k;
    out.push(text(x0, y + 12, N[o.key], { "font-size": TYPE.small, fill: on ? C.ink : C.ink2, class: on ? "fig-t-strong" : undefined }));
    out.push(el("rect", { class: on ? "vx-bar-on" : "vx-bar", x: bx0, y, width: Math.max(sx(o.share) - bx0, 1), height: 16, fill: C.ink3, opacity: on ? 0.9 : 0.5, stroke: on ? R.mark : "none", "stroke-width": 2.4 }));
    out.push(text(sx(o.share) + 5, y + 12, `${o.share.toFixed(1)}%`, { "font-size": TYPE.small, fill: C.ink }));
    out.push(el("rect", { x: x0, y: y - 3, width: W - 2 * x0, height: 22, fill: "transparent", "data-fig-hit": `o:${o.key}` }));
    y += 24;
  }
  y += 8;
  for (const ln of wrapText(describe(st, lang), W - 24, TYPE.body)) { out.push(text(x0, y, ln, { "font-size": TYPE.body, fill: C.ink })); y += 18; }
  return svg(W, y, describe(st, lang), ...out);
}

export default defineFigure({
  name: "vx-fork",
  title: { en: "A fork: shared history, then two lines", zh: "分叉：共享的历史，之后的两条线" },
  labels,
  params,
  render: (st, lang) => render(st as State<VxForkParams>, lang),
  describe: (st, lang) => describe(st as State<VxForkParams>, lang),
  pointer(p, e) {
    if (e.phase !== "click" || !e.target?.startsWith("o:")) return null;
    return { ...(p as VxForkParams), outcome: e.target.slice(2) };
  },
  hint: { en: "Choose an outcome in the menu or click its bar.", zh: "在菜单里选一种结局，或点击它的横条。" },
  snapshots: {
    "fork-ends": (p) => ({ ...p, outcome: "fork-ends" }),
    merge: (p) => ({ ...p, outcome: "merge" }),
  },
});
