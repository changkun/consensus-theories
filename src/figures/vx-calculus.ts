// The calculus of consent (src/sim/consent.ts): the expected external costs C(s), the
// expected decision costs D(s) and their sum T(s) over the share s of the group whose
// agreement a decision requires, drawn as Buchanan and Tullock draw them (their
// Figures 1 to 3) from the book's illustrative functional forms. The curves are costs,
// not options, so all three are in ink: C solid, D in the shared mark dash, the sum
// darker and thick; each is also labelled beside its line, at the first place that
// clears the other labels, the curves and the vertical lines.
// The share with the lowest sum is a magenta ring with a dotted drop line: the figure
// points at it, nothing has been decided, so nothing here is seal red. Two grey
// dotted verticals mark a simple majority (s = 1/2) and unanimity (s = 1). The four
// sliders change the curves' shapes; a click on the plot moves a probe whose three
// values the readout gives, and the probe slider does the same from the keyboard. The
// A slider starts at 0.5 so that the chapter's case (A = 0.5) and exercise (A = 20/9,
// about 2.2) can be set.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, labelWidth, linePath, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { clip, frame, frameAxes, hitArea } from "bookkit/figures/lib/plot.ts";
import { R } from "./lib/roles.ts";
import { DOT_DASH, keyRow, MARK_DASH } from "./lib/marks.ts";
import { DEFAULT, MAJORITY, best, decision, external, sample, total, type Curves } from "../sim/consent.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    x: "需要同意的成员比例 s", y: "预期成本（现值）",
    C: "外部成本 C", D: "决策成本 D", T: "两者之和 T", best: "和最小处", probe: "探针",
    majority: "过半数", unanimity: "一致同意",
    describe: "A = {A}，γ = {g}，B = {B}，h = {h}。两者之和在 s = {s} 处最小，T = {T}；过半数时 T = {Tm}，一致同意时 T = {Tu}。",
    atOne: "最小值在一致同意处。",
    probeLine: "s = {p} 时：C = {C}，D = {D}，T = {T}。",
  },
  en: {
    x: "share of members whose consent is required, s", y: "expected costs (present value)",
    C: "external costs C", D: "decision-making costs D", T: "their sum T", best: "lowest sum", probe: "probe",
    majority: "majority", unanimity: "unanimity",
    describe: "A = {A}, γ = {g}, B = {B}, h = {h}. The sum is lowest at s = {s}, T = {T}; under majority T = {Tm}, under unanimity T = {Tu}.",
    atOne: "The minimum is at unanimity.",
    probeLine: "At s = {p}: C = {C}, D = {D}, T = {T}.",
  },
};

const params = {
  A: { kind: "range", label: { en: "Where the external costs start, C(0) = A", zh: "外部成本曲线的起点 C(0) = A" }, min: 0.5, max: 12, step: 0.1, default: DEFAULT.A },
  gamma: { kind: "range", label: { en: "Shape of the external costs γ (below 1: high until near unanimity)", zh: "外部成本的形状 γ（小于 1：接近一致同意前一直很高）" }, min: 0.3, max: 3, step: 0.1, default: DEFAULT.gamma },
  B: { kind: "range", label: { en: "Scale of the decision-making costs B", zh: "决策成本的大小 B" }, min: 0.2, max: 4, step: 0.1, default: DEFAULT.B },
  h: { kind: "range", label: { en: "How late the decision-making costs turn steep h (smaller: steeper near unanimity)", zh: "决策成本变陡的位置 h（越小，越接近一致同意时越陡）" }, min: 0.05, max: 1, step: 0.05, default: DEFAULT.h },
  probe: { kind: "range", label: { en: "Probe at share s", zh: "探针所在的比例 s" }, min: 0, max: 1, step: 0.01, default: MAJORITY },
} as const;

export type VxCalcParams = { A: number; gamma: number; B: number; h: number; probe: number };

type Box = { x0: number; x1: number; y0: number; y1: number };
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const snapTo = (v: number, step: number) => Math.round(v / step) * step;
const f2 = (v: number) => v.toFixed(2);

export function curves(p: VxCalcParams): Curves {
  return {
    A: clamp(snapTo(Number(p.A), 0.1), 0.5, 12),
    gamma: clamp(snapTo(Number(p.gamma), 0.1), 0.3, 3),
    B: clamp(snapTo(Number(p.B), 0.1), 0.2, 4),
    h: clamp(snapTo(Number(p.h), 0.05), 0.05, 1),
  };
}
const probeOf = (p: VxCalcParams) => clamp(snapTo(Number(p.probe), 0.01), 0, 1);

function lines(p: VxCalcParams, lang: Lang): string[] {
  const L = labels[lang] ?? labels.en, c = curves(p), b = best(c), s = probeOf(p);
  const head = tpl(L.describe, {
    A: c.A.toFixed(1), g: c.gamma.toFixed(1), B: c.B.toFixed(1), h: c.h.toFixed(2),
    s: f2(b.s), T: f2(b.T), Tm: f2(total(c, MAJORITY)), Tu: f2(total(c, 1)),
  });
  const out = [b.s > 1 - 1e-9 ? `${head}${lang === "zh" ? "" : " "}${L.atOne}` : head];
  out.push(tpl(L.probeLine, { p: f2(s), C: f2(external(c, s)), D: f2(decision(c, s)), T: f2(total(c, s)) }));
  return out;
}

const describe = (st: State<VxCalcParams>, lang: Lang) => lines(st.p, lang).join(lang === "zh" ? "" : " ");

function render(st: State<VxCalcParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en, c = curves(st.p), W = st.w, narrow = W < 480;
  const yMax = 12;
  const fr = frame({ w: W, top: 22, height: narrow ? 220 : 270, xDomain: [0, 1], yDomain: [0, yMax], xTitle: L.x, yTitle: L.y, yCount: 4 });
  const cid = `${st.uid}-vx-calc-clip`;
  const out: string[] = [el("defs", {}, clip(fr, cid))];
  out.push(frameAxes(fr, { xTitle: L.x, yTitle: L.y, yCount: 4 }));
  // Reference lines for a simple majority and for unanimity.
  for (const [s, name] of [[MAJORITY, L.majority], [1, L.unanimity]] as const) {
    out.push(el("line", { x1: fr.x(s), x2: fr.x(s), y1: fr.top, y2: fr.bottom, stroke: C.ink3, "stroke-width": 1.2, "stroke-dasharray": DOT_DASH }));
    out.push(text(fr.x(s) + (s === 1 ? -3 : 0), fr.top - 7, name, { "font-size": TYPE.small, "text-anchor": s === 1 ? "end" : "middle", class: "fig-t-muted fig-t-halo" }));
  }
  const pts = sample(c, 400);
  const path = (key: "C" | "D" | "T") => linePath(pts.map((q) => [fr.x(q.s), fr.y(Math.min(q[key], yMax * 1.5))] as [number, number]));
  out.push(el("g", { "clip-path": `url(#${cid})` },
    el("path", { class: "vx-c", d: path("C"), fill: "none", stroke: C.ink2, "stroke-width": 2 }),
    el("path", { class: "vx-d", d: path("D"), fill: "none", stroke: C.ink2, "stroke-width": 2, "stroke-dasharray": MARK_DASH }),
    el("path", { class: "vx-t", d: path("T"), fill: "none", stroke: C.ink, "stroke-width": 3 }),
  ));
  // Labels. Each one tries a list of places and takes the first that stays inside the
  // plot and clear of the labels already placed, of the curves and of the vertical lines;
  // failing that, the place that crosses least, unless that still crosses too much (see
  // place). The lowest point's label goes first, then C, D and T.
  const b = best(c);
  const fs = TYPE.small;
  const inPlot = (q: { s: number; v: number }) => q.v <= yMax;
  const curvePts = (["C", "D", "T"] as const).flatMap((key) => pts.filter((q) => inPlot({ s: q.s, v: q[key] })).map((q) => [fr.x(q.s), fr.y(q[key])] as const));
  const vlines = [...new Set([fr.x(MAJORITY), fr.x(1), fr.x(probeOf(st.p))])];
  const placed: Box[] = [];
  // Each curve point stands for the curve's run over one sample step, in pixels.
  const step = (fr.right - fr.left) / (pts.length - 1);
  // The best place for one text: the first candidate with nothing in the way, or else the
  // one that crosses least. Another label counts 1000; a curve counts its run inside the
  // label in pixels, plus 500 once the run reaches 16 px, where the label would read as
  // naming that curve; a vertical line counts 60.
  const fit = (s: string, cands: Array<[number, number, "start" | "end"]>) => {
    let bestC: { s: string; x: number; y: number; an: "start" | "end"; score: number; box: Box } | null = null;
    for (const [x, y, an] of cands) {
      const w = (labelWidth(s) * fs) / 12, x0 = an === "end" ? x - w : x;
      const box = { x0, x1: x0 + w, y0: y - fs * 0.85, y1: y + fs * 0.2 };
      if (box.x0 < fr.left + 2 || box.x1 > fr.right - 2 || box.y0 < fr.top + 1 || box.y1 > fr.bottom - 2) continue;
      let score = 0;
      if (placed.some((o) => box.x0 < o.x1 + 3 && o.x0 < box.x1 + 3 && box.y0 < o.y1 + 2 && o.y0 < box.y1 + 2)) score += 1000;
      const run = step * curvePts.filter(([px, py]) => px > box.x0 - 2 && px < box.x1 + 2 && py > box.y0 - 2 && py < box.y1 + 2).length;
      score += run + (run >= 16 ? 500 : 0);
      score += 60 * vlines.filter((vx) => vx > box.x0 - 4 && vx < box.x1 + 6).length; // bold text and its halo run past the estimate
      if (!bestC || score < bestC.score) bestC = { s, x, y, an, score, box };
      if (score === 0) break;
    }
    return bestC;
  };
  // Place a label, trying its texts in order (a shorter one when the full text has no
  // clear place). A label that would sit on another label or along a curve is left to the
  // legend, which names every curve; one that only crosses a thin line keeps its halo.
  const place = (texts: string[], color: string, cands: Array<[number, number, "start" | "end"]>) => {
    let pick: ReturnType<typeof fit> = null;
    for (const t of texts) {
      const f = fit(t, cands);
      if (f && (!pick || f.score < pick.score)) pick = f;
      if (pick && pick.score === 0) break;
    }
    if (!pick || pick.score >= 500) return;
    placed.push(pick.box);
    out.push(text(pick.x, pick.y, pick.s, { "font-size": fs, fill: color, "text-anchor": pick.an, class: "fig-t-strong fig-t-halo" }));
  };
  // The lowest point of the sum: a ring with a dotted drop line, its label beside it.
  if (b.T <= yMax) {
    const bx = fr.x(b.s), by = fr.y(b.T);
    out.push(el("line", { x1: bx, x2: bx, y1: by, y2: fr.bottom, stroke: R.mark, "stroke-width": 1.4, "stroke-dasharray": DOT_DASH }));
    out.push(el("circle", { class: "vx-best", cx: bx, cy: by, r: 6, fill: C.paper, stroke: R.mark, "stroke-width": 2.4 }));
    const cands: Array<[number, number, "start" | "end"]> = [];
    for (const dy of [18, 32, -12, -26, 46, 60]) cands.push([bx + 9, by + dy, "start"], [bx - 9, by + dy, "end"]);
    place([`${L.best} s = ${f2(b.s)}`, L.best], R.mark, cands);
  }
  // C above or below its curve near the left end, else just right of the majority line;
  // D left of where it leaves the plot or
  // near its right end; T above or below its curve between s = 0.1 and 0.45.
  // Places above and below a curve at the given shares, where the curve is inside the plot.
  const along = (f: (s: number) => number, ss: number[], dx: number, an: "start" | "end") =>
    ss.filter((s) => s >= 0 && s <= 1 && f(s) <= yMax).flatMap((s): Array<[number, number, "start" | "end"]> => {
      const y = fr.y(f(s));
      return [[fr.x(s) + dx, y - 7, an], [fr.x(s) + dx, y + 15, an]];
    });
  place([L.C], C.ink2, along((s) => external(c, s), [0.01, 0.06, 0.12, 0.2, 0.3, 0.4, 0.55, 0.65], 4, "start"));
  const exitD = pts.find((q) => q.D >= yMax * 0.92);
  const dEnd = exitD ? exitD.s : 1;
  const D = (s: number) => decision(c, s), T = (s: number) => total(c, s);
  place([L.D], C.ink2, [
    ...along(D, [dEnd, dEnd - 0.04, dEnd - 0.1, dEnd - 0.18, dEnd - 0.28].filter((s) => s > 0.3), -6, "end"),
    ...along(D, [0.7, 0.6, 0.5, 0.4], 4, "start"),
  ]);
  place([L.T], C.ink, [
    ...along(T, [0.25, 0.15, 0.35, 0.1, 0.45, 0.05], 4, "start"),
    ...along(T, [0.55, 0.65, 0.75], 4, "start"),
  ]);
  // The probe.
  const s = probeOf(st.p), Tp = total(c, s);
  out.push(el("line", { x1: fr.x(s), x2: fr.x(s), y1: fr.top, y2: fr.bottom, stroke: C.ink2, "stroke-width": 1 }));
  if (Tp <= yMax) out.push(el("circle", { class: "vx-probe", cx: fr.x(s), cy: fr.y(Tp), r: 4, fill: C.ink, stroke: C.paper, "stroke-width": 1.5 }));
  out.push(hitArea(fr));
  let y = fr.bottom + 46;
  const lg = keyRow(12, y, W - 24, [
    { label: L.C, color: C.ink2 },
    { label: L.D, color: C.ink2, dash: MARK_DASH },
    { label: L.T, color: C.ink, width: 3 },
    { label: L.best, swatch: (x, yy) => el("circle", { cx: x + 9, cy: yy - 1, r: 3.6, fill: C.paper, stroke: R.mark, "stroke-width": 1.8 }) },
  ]);
  out.push(lg.svg);
  y += lg.height + 8;
  for (const ln of lines(st.p, lang).flatMap((t) => wrapText(t, W - 24, TYPE.body))) {
    out.push(text(12, y, ln, { "font-size": TYPE.body, fill: C.ink }));
    y += 18;
  }
  return svg(W, y + 4, describe(st, lang), ...out);
}

export default defineFigure({
  name: "vx-calculus",
  title: { en: "How many must agree: the two cost curves", zh: "要多少人同意：两条成本曲线" },
  labels,
  params,
  update: (p) => {
    const q = p as VxCalcParams, c = curves(q);
    return { ...q, A: c.A, gamma: c.gamma, B: c.B, h: c.h, probe: probeOf(q) };
  },
  render: (st, lang) => render(st as State<VxCalcParams>, lang),
  describe: (st, lang) => describe(st as State<VxCalcParams>, lang),
  pointer(p, e) {
    if (e.phase === "up" || e.target !== "plot" || !e.data) return null;
    return { ...(p as VxCalcParams), probe: clamp(snapTo(e.data.x, 0.01), 0, 1) };
  },
  hint: { en: "Move the sliders to change the curves; click or drag on the plot (or use the probe slider) to read the costs at a share.", zh: "拖动滑块改变曲线；在图上点击或拖动（或用探针滑块）读出某个比例上的成本。" },
  snapshots: {
    protective: (p) => ({ ...p, gamma: 0.5 }),
    "costly-decisions": (p) => ({ ...p, B: 2.5 }),
    "steep-near-unanimity": (p) => ({ ...p, h: 0.05 }),
    "costly-externalities": (p) => ({ ...p, A: 12 }),
  },
});
