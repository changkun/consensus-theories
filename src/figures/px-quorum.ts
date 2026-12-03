// Two quorums over n acceptors, placed as far apart as they can be: the first
// takes acceptors from the left, the second from the right. If they still
// share a member, every pair of quorums of those sizes does. With both sizes a
// majority this is the ordinary Paxos argument; with unequal sizes it is the
// Flexible Paxos condition q1 + q2 > n.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { cross } from "./lib/marks.ts";

const labels = {
  zh: {
    q1: "第一阶段的法定人数", q2: "第二阶段的法定人数", qa: "一个法定人数", qb: "另一个法定人数", size: "{name}：{k}",
    overlap: "两个集合即使尽量错开，仍有 {k} 个公共成员：{q1} + {q2} = {s} > {n}。",
    gap: "两个集合可以完全错开：{q1} + {q2} = {s} ≤ {n}。它们各自做出的决定互不知情。",
    describe: "{n} 个接受者，两个法定人数的大小分别是 {q1} 和 {q2}。{verdict}",
  },
  en: {
    q1: "phase 1 quorum", q2: "phase 2 quorum", qa: "one quorum", qb: "another quorum", size: "{name}: {k}",
    overlap: "Placed as far apart as possible, the two sets still share {k} {k:acceptor/acceptors}: {q1} + {q2} = {s} > {n}.",
    gap: "The two sets can miss each other: {q1} + {q2} = {s} ≤ {n}. Each can decide without the other knowing.",
    describe: "{n} acceptors and two quorums of sizes {q1} and {q2}. {verdict}",
  },
};

const params = {
  n: { kind: "range", label: { en: "Acceptors n", zh: "接受者数 n" }, min: 3, max: 9, default: 5, step: 1 },
  q1: { kind: "range", label: { en: "First quorum", zh: "第一个法定人数" }, min: 1, max: 9, default: 3, step: 1 },
  q2: { kind: "range", label: { en: "Second quorum", zh: "第二个法定人数" }, min: 1, max: 9, default: 3, step: 1 },
  // phases: label the quorums as those of phase 1 and phase 2 (the Flexible Paxos section).
  view: {
    kind: "choice", label: { en: "View", zh: "视图" }, default: "plain", control: false,
    options: [{ value: "plain", label: { en: "two quorums", zh: "两个法定人数" } }, { value: "phases", label: { en: "by phase", zh: "按阶段" } }],
  },
} as const;

type P = { n: number; q1: number; q2: number; view: string };

const clampP = (p: P): P => ({ ...p, q1: Math.min(p.q1, p.n), q2: Math.min(p.q2, p.n) });

function verdict(p: P, lang: "en" | "zh"): string {
  const L = labels[lang] ?? labels.en;
  const s = p.q1 + p.q2, k = s - p.n;
  return tpl(k > 0 ? L.overlap : L.gap, { k, q1: p.q1, q2: p.q2, s, n: p.n });
}

function describe(st: State<P>, lang: "en" | "zh"): string {
  const p = clampP(st.p);
  return tpl((labels[lang] ?? labels.en).describe, { n: p.n, q1: p.q1, q2: p.q2, verdict: verdict(p, lang) });
}

function render(st: State<P>, lang: "en" | "zh"): string {
  const p = clampP(st.p);
  const L = labels[lang] ?? labels.en;
  const W = st.w, narrow = W < 480;
  const pad = narrow ? 14 : 40;
  const gap = (W - 2 * pad) / p.n;
  const rad = Math.min(narrow ? 13 : 17, gap * 0.36);
  const cx = (i: number) => pad + gap * (i + 0.5);
  const yTop = 34, yDots = 86, yBot = 138;
  const inA = (i: number) => i < p.q1, inB = (i: number) => i >= p.n - p.q2;
  const k = p.q1 + p.q2 - p.n;
  const out: string[] = [];
  // Brackets: the first quorum above the row, from the left; the second below,
  // from the right, dashed. Both are in ink: blue and orange are values in this
  // chapter's other figures, and a quorum is not a value.
  const bracket = (from: number, to: number, y: number, up: boolean, color: string, label: string, dash?: string) => {
    const x1 = cx(from) - rad - 4, x2 = cx(to) + rad + 4, tick = up ? 9 : -9;
    return el("path", { d: `M${x1},${y + tick}V${y}H${x2}V${y + tick}`, fill: "none", stroke: color, "stroke-width": 1.8, "stroke-dasharray": dash })
      + text((x1 + x2) / 2, up ? y - 8 : y + 18, label, { "font-size": TYPE.body, "text-anchor": "middle", fill: color, class: "fig-t-strong" });
  };
  out.push(bracket(0, p.q1 - 1, yTop + 14, true, C.ink2, tpl(L.size, { name: p.view === "phases" ? L.q1 : L.qa, k: p.q1 })));
  out.push(bracket(p.n - p.q2, p.n - 1, yBot - 14, false, C.ink2, tpl(L.size, { name: p.view === "phases" ? L.q2 : L.qb, k: p.q2 }), "6 3"));
  for (let i = 0; i < p.n; i++) {
    const both = inA(i) && inB(i);
    // A shared member is drawn with a double ring in the mark color: the thing the figure points at.
    out.push(el("circle", { cx: cx(i), cy: yDots, r: rad, fill: C.panel, stroke: both ? R.mark : inA(i) || inB(i) ? C.ink2 : C.rule, "stroke-width": both ? 2.4 : 1.4, "stroke-dasharray": !both && inB(i) && !inA(i) ? "6 3" : undefined }));
    if (both) out.push(el("circle", { cx: cx(i), cy: yDots, r: rad + 4, fill: "none", stroke: R.mark, "stroke-width": 1.2 }));
    out.push(text(cx(i), yDots + 4, `A${i + 1}`, { "font-size": narrow ? 11 : TYPE.body, "text-anchor": "middle", fill: C.ink, class: both ? "fig-t-strong" : "" }));
  }
  const lines = wrapText(verdict(p, lang), W - 2 * pad, 12.5);
  const yNote = yBot + 34;
  lines.forEach((ln, i) => out.push(text(W / 2, yNote + i * 18, ln, { "font-size": 12.5, "text-anchor": "middle", fill: k > 0 ? C.ink : R.fault, class: k > 0 ? "" : "fig-t-strong" })));
  // No shared member: the verdict is in the fault color, so it carries a cross.
  if (k <= 0) out.push(cross(W / 2 - labelWidth(lines[0], 6.6, 12.5) / 2 - 10, yNote - 4, 4));
  return svg(W, yNote + Math.max(lines.length, narrow ? 3 : 2) * 18 - 4, describe(st, lang), ...out);
}

export default defineFigure({
  name: "px-quorum",
  title: { en: "Two quorums placed as far apart as possible", zh: "两个尽量错开的法定人数" },
  labels,
  params,
  update: (p) => clampP(p as P),
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
});
