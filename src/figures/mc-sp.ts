// The surprisingly popular rule on the book's model population (sec-mc-sp).
// The question has two answers, Yes and No; the truth is No, marked by the
// truth role's dashed green line. A share lambda of the respondents is informed, and an informed
// respondent receives the signal "No" with probability r (the simulation's
// argument q; the chapter writes r because q is the book's letter for a
// quorum); everyone else receives "Yes" (src/sim/crowd.ts states the model). Top: two bars, the actual shares of the votes and the
// average of the respondents' predictions of those shares, in a population
// large enough that the shares are the model's probabilities; the answers the
// majority and the surprisingly popular rule select (the latter framed in
// seal red, the decided frame drawn behind the segment). Bottom: the book's
// simulation, 1,000 panels of 30 respondents (seeds 1 to 1,000) at each
// lambda,
// how many panels each rule answers correctly, with the current lambda
// marked; the curves are computed at the current r. (The parameter is called
// `share`; the chapter writes it lambda because f is the book's letter for a
// number of faults.)

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { curve, dots, frame, frameAxes, legend } from "bookkit/figures/lib/plot.ts";
import { linear } from "bookkit/figures/lib/scale.ts";
import { fixed, pct, tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { decidedFrame, MARK_DASH, truthLine } from "./lib/marks.ts";
import { spCounts, spExact, type Choice } from "../sim/crowd.ts";

type Lang = "en" | "zh";
export const PANEL = 30, PANELS = 1000;
const GRID = Array.from({ length: 21 }, (_, i) => i / 20);

const labels = {
  zh: {
    yes: "是", no: "否",
    pick: "{who}选“{a}”", noPick: "{who}不作选择",
    majWho: "多数", spWho: "surprisingly popular 方法",
    truth: "真实答案：否",
    actual: "实际得票", predicted: "平均预测",
    head: "{m}；{s}。",
    why: "“否”的实际得票 {a}，平均预测 {b}：{cmp}。",
    above: "实际高于预测", below: "实际低于预测", equal: "两者相等，没有 surprisingly popular 的答案",
    plotTitle: "本书的模拟：每个 λ 抽 {n} 个 {m} 人的样本，答对的次数",
    x: "知情者的比例 λ", y: "答对的样本数",
    maj: "多数", spl: "surprisingly popular",
    describe: "知情者的比例 λ = {f}，知情者收到“否”的概率 r = {r}。真实答案是“否”。“否”的实际得票 {a}，平均预测 {b}。{maj}；{sp}。在 {n} 个 {m} 人的样本中，多数答对 {cm} 次，surprisingly popular 方法答对 {cs} 次。",
  },
  en: {
    yes: "Yes", no: "No",
    pick: "{who} picks {a}", noPick: "{who} makes no choice (a tie)",
    majWho: "The majority", spWho: "the surprisingly popular method",
    truth: "true answer: No",
    actual: "actual", predicted: "predicted",
    head: "{m}; {s}.",
    why: "No gets {a} of the votes against an average prediction of {b}: {cmp}.",
    above: "more than predicted", below: "less than predicted", equal: "equal, so no answer is surprisingly popular",
    plotTitle: "The book's simulation: at each λ, {n} samples of {m}, how many answer correctly",
    x: "share informed λ", y: "samples answered correctly",
    maj: "majority", spl: "surprisingly popular",
    describe: "Share informed λ = {f}; an informed respondent receives No with probability r = {r}. The true answer is No. No gets {a} of the votes, and the average prediction is {b}. {maj}; {sp}. Of {n} samples of {m}, the majority answers {cm} correctly and the surprisingly popular method {cs}.",
  },
};

const params = {
  share: { kind: "range", label: { en: "Share informed λ", zh: "知情者的比例 λ" }, min: 0, max: 1, step: 0.01, default: 0.2, percent: true },
  r: { kind: "range", label: { en: "Informed receive No: r", zh: "知情者收到“否”的概率 r" }, min: 0, max: 1, step: 0.01, default: 0.8, percent: true },
} as const;

export type SpParams = { share: number; r: number };
type L = typeof labels.zh;
const lab = (lang: Lang): L => labels[lang] ?? labels.en;

export function facts(p: SpParams) {
  const e = spExact(p.share, p.r);
  const counts = spCounts(p.share, p.r, PANEL, PANELS);
  return { ...e, noActual: 1 - e.actualYes, noPredicted: 1 - e.predictedYes, counts };
}

// "the majority picks Yes", or "... makes no choice" on a tie
const says = (L: L, who: string, c: Choice) => (c === "tie" ? tpl(L.noPick, { who }) : tpl(L.pick, { who, a: c === "yes" ? L.yes : L.no }));
const share = (v: number) => pct(v, 1);

function describe(st: State<SpParams>, lang: Lang): string {
  const L = lab(lang), f = facts(st.p);
  return tpl(L.describe, {
    f: fixed(st.p.share, 2), r: fixed(st.p.r, 2), a: share(f.noActual), b: share(f.noPredicted),
    maj: says(L, L.majWho, f.majority), sp: says(L, L.spWho, f.sp), n: PANELS.toLocaleString("en-US"), m: PANEL, cm: f.counts.majority, cs: f.counts.sp,
  });
}

function render(st: State<SpParams>, lang: Lang): string {
  const p = st.p, L = lab(lang), f = facts(p);
  const W = st.w, narrow = W < 480;
  const out: string[] = [];

  let y = 18;
  const cmp = f.sp === "tie" ? L.equal : f.noActual > f.noPredicted ? L.above : L.below;
  for (const [s, cls, size] of [
    [tpl(L.head, { m: says(L, L.majWho, f.majority), s: says(L, L.spWho, f.sp) }), "fig-t-strong", TYPE.label],
    [tpl(L.why, { a: share(f.noActual), b: share(f.noPredicted), cmp }), "fig-t-muted", TYPE.small],
  ] as const) {
    for (const ln of wrapText(s, W - 24, size)) {
      out.push(text(12, y, ln, { "font-size": size, class: cls }));
      y += size + 5;
    }
  }

  // Two bars: Yes (option A, blue) from the left, No (option B, orange) from the right.
  const labW = narrow ? 64 : 84;
  const bx = linear([0, 1], [12 + labW, W - 14]);
  const bar = (yy: number, yes: number, name: string, mark: Choice | null) => {
    const parts = [text(12, yy + 13, name, { "font-size": TYPE.small, class: "fig-t-muted" })];
    // the selected answer's decided frame, behind its segment and a little larger
    if (mark) parts.push(decidedFrame(bx(mark === "yes" ? 0 : yes) - 3, yy - 3, (mark === "yes" ? bx(yes) - bx(0) : bx(1) - bx(yes)) + 6, 24, 3, 2));
    parts.push(
      el("rect", { x: bx(0), y: yy, width: bx(yes) - bx(0), height: 18, fill: R.a, "fill-opacity": 0.85 }),
      el("rect", { x: bx(yes), y: yy, width: bx(1) - bx(yes), height: 18, fill: R.b, "fill-opacity": 0.85 }),
    );
    // a segment shows its answer and share when they fit, else the share
    // alone, else nothing (labelWidth estimates the 12 px font; labels are 11 px)
    const fit = (name: string, v: number, px: number) =>
      [`${name} ${share(v)}`, share(v)].find((s) => labelWidth(s) * 0.95 + 10 <= px) ?? "";
    const ly = fit(L.yes, yes, bx(yes) - bx(0)), ln = fit(L.no, 1 - yes, bx(1) - bx(yes));
    if (ly) parts.push(text(bx(0) + 4, yy + 13, ly, { "font-size": TYPE.small, fill: C.paper, class: "fig-t-strong" }));
    if (ln) parts.push(text(bx(1) - 4, yy + 13, ln, { "font-size": TYPE.small, fill: C.paper, "text-anchor": "end", class: "fig-t-strong" }));
    return g({}, ...parts);
  };
  // the true answer, No, marked in the truth role over the No end of the
  // actual bar (at least a few pixels wide when No has almost no votes)
  y += 21;
  const noX = Math.min(bx(f.actualYes), bx(1) - 6);
  out.push(truthLine(noX, y - 7, bx(1), y - 7, 2.4));
  out.push(text(bx(1), y - 12, L.truth, { "font-size": TYPE.small, "text-anchor": "end", fill: R.truth, class: "fig-t-strong" }));
  // the surprisingly popular pick is framed in seal red on the actual bar
  out.push(bar(y, f.actualYes, L.actual, f.sp === "tie" ? null : f.sp));
  out.push(bar(y + 26, f.predictedYes, L.predicted, null));
  // the dividing points of the two bars, joined: where the actual No share
  // exceeds the predicted one, No is surprisingly popular
  out.push(el("line", { x1: bx(f.actualYes), x2: bx(f.predictedYes), y1: y + 18, y2: y + 26, stroke: C.ink, "stroke-width": 1.6 }));
  y += 26 + 18 + 20;

  // The simulation: correct panels against f.
  const tl = wrapText(tpl(L.plotTitle, { n: PANELS.toLocaleString("en-US"), m: PANEL }), W - 24, TYPE.small);
  tl.forEach((ln) => { out.push(text(12, y, ln, { "font-size": TYPE.small, class: "fig-t-muted" })); y += 15; });
  const lg = legend(12, y + 4, W - 24, [
    { kind: "dash", color: C.ink3, label: L.maj, width: 2 },
    { kind: "line", color: C.ink, label: L.spl, width: 2.4 },
  ]);
  out.push(lg.svg);
  y += lg.height + 8;
  const fr = frame({ w: W, top: y + 4, height: narrow ? 140 : 170, xDomain: [0, 1], yDomain: [0, PANELS], xTitle: L.x, yTitle: L.y, yCount: 4 });
  out.push(frameAxes(fr, { xTitle: L.x, yTitle: L.y, yCount: 4, xFormat: (v) => fixed(v, 1) }));
  const sweep = GRID.map((fv) => spCounts(fv, p.r, PANEL, PANELS));
  out.push(curve(fr, GRID, sweep.map((c) => c.majority), { stroke: C.ink3, "stroke-width": 2, "stroke-dasharray": "5 3" }));
  out.push(curve(fr, GRID, sweep.map((c) => c.sp), { stroke: C.ink, "stroke-width": 2.4 }));
  out.push(el("line", { x1: fr.x(p.share), x2: fr.x(p.share), y1: fr.top, y2: fr.bottom, stroke: R.mark, "stroke-width": 1.4, "stroke-dasharray": MARK_DASH }));
  out.push(dots(fr, [[p.share, f.counts.majority]], { fill: C.ink3, r: 4 }));
  out.push(dots(fr, [[p.share, f.counts.sp]], { fill: C.ink, r: 4.4 }));
  const right = p.share > 0.6;
  const lx = fr.x(p.share) + (right ? -8 : 8), anchor = right ? "end" : "start";
  const ySp = fr.y(f.counts.sp), yMaj = fr.y(f.counts.majority);
  const apart = Math.abs(ySp - yMaj) < 16;
  out.push(text(lx, ySp + (apart && ySp <= yMaj ? -6 : 4), String(f.counts.sp), { "font-size": TYPE.body, "text-anchor": anchor, class: "fig-t-strong fig-t-halo fig-t-num" }));
  out.push(text(lx, Math.min(yMaj + (apart && ySp <= yMaj ? 14 : 4), fr.bottom - 4), String(f.counts.majority), { "font-size": TYPE.body, "text-anchor": anchor, class: "fig-t-muted fig-t-halo fig-t-num" }));
  return svg(W, fr.bottom + 42, describe(st, lang), ...out);
}

export default defineFigure({
  name: "mc-sp",
  title: { en: "The surprisingly popular method on a model population", zh: "模型人群上的 surprisingly popular 方法" },
  labels,
  params,
  render: (st, lang) => render(st as State<SpParams>, lang),
  describe: (st, lang) => describe(st as State<SpParams>, lang),
  hint: {
    en: "Change the share of informed respondents and how reliable their signal is.",
    zh: "改变知情者的比例和他们的信号有多可靠。",
  },
  snapshots: {
    many: (p) => ({ ...p, share: 0.6 }),
    none: (p) => ({ ...p, share: 0 }),
  },
});
