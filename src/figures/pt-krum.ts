// The mean against Krum when some workers are Byzantine (chapter 29,
// @fig-pt-krum), on the scenario of src/sim/krum.ts: n workers send
// two-dimensional estimates of a gradient g; the correct ones scatter around g,
// the f Byzantine ones send one vector of their choosing. Under "cluster" they
// all sit at the point the reader picks; under "steer" they send the vector
// that puts the mean exactly there (Blanchard et al.'s Lemma 1). The server
// takes either the mean or Krum's choice.
//
// Marks: the true gradient is the truth (a green dashed line from the origin
// and a dashed ring, labelled in green, as in Part III), the Byzantine workers
// carry the fault mark (a cross in the fault colour), the correct workers are
// ink dots, and the vector Krum chooses is framed in seal red on the decided
// tint, keeping its own mark inside. The mean is a rule's output too, but it is
// not one of the submitted vectors chosen, so it is an ink ring with no frame.
// Points beyond the plane are drawn at its edge with their coordinates.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { hitArea, type Frame } from "bookkit/figures/lib/plot.ts";
import { R } from "./lib/roles.ts";
import { linear } from "bookkit/figures/lib/scale.ts";
import { cross, decidedFrame, keyRow, truthLine, truthRing } from "./lib/marks.ts";
import { eta, krumCondition, scenario, type Attack } from "../sim/krum.ts";

type Lang = "en" | "zh";
export const G = [1.6, 0.8] as const;
const X: [number, number] = [-3, 3], Y: [number, number] = [-2, 2.5];

const labels = {
  zh: {
    head: "{n} 个工作者，其中 {f} 个是拜占庭的。{cond}",
    condOk: "2f + 2 = {v} < n，Krum 的条件成立。",
    condNo: "2f + 2 = {v} ≥ n，Krum 的条件不成立。",
    none: "{n} 个工作者，没有拜占庭的。",
    errs: "平均离真实梯度 {m}，Krum 选中的向量离它 {k}。",
    pickedByz: "Krum 选中的是一个拜占庭工作者的向量。",
    pickedOk: "Krum 选中的是一个正确工作者的向量。",
    spread: "命题 1 对离散程度的要求 η(n, f)·√d·σ < ‖g‖：{lhs} {op} {g}。",
    spreadNa: "条件不成立时命题 1 不适用。",
    truth: "真实梯度 g", correct: "正确的工作者", byz: "拜占庭工作者", mean: "平均", krum: "Krum 的选择",
    times: "×{k}", at: "({x}, {y})",
    describe: "{head}{errs}{picked}{spread}",
  },
  en: {
    head: "{n} workers, {f} of them Byzantine. {cond}",
    condOk: "2f + 2 = {v} < n: Krum's condition holds. ",
    condNo: "2f + 2 = {v} ≥ n: Krum's condition fails. ",
    none: "{n} workers, none of them Byzantine. ",
    errs: "The mean is {m} from the true gradient; the vector Krum chooses is {k} from it. ",
    pickedByz: "Krum chooses a Byzantine worker's vector. ",
    pickedOk: "Krum chooses a correct worker's vector. ",
    spread: "Proposition 1's condition on the spread, η(n, f)·√d·σ < ‖g‖: {lhs} {op} {g}.",
    spreadNa: "With the condition failing, Proposition 1 does not apply.",
    truth: "true gradient g", correct: "correct worker", byz: "Byzantine worker", mean: "mean", krum: "Krum's choice",
    times: "×{k}", at: "({x}, {y})",
    describe: "{head}{errs}{picked}{spread}",
  },
};

const params = {
  n: { kind: "range", label: { en: "Workers n", zh: "工作者 n" }, min: 5, max: 15, step: 1, default: 9 },
  f: { kind: "range", label: { en: "Byzantine workers f", zh: "拜占庭工作者 f" }, min: 0, max: 12, step: 1, default: 2 },
  attack: {
    kind: "choice", label: { en: "Byzantine vectors", zh: "拜占庭向量" }, default: "cluster", control: "buttons",
    options: [
      { value: "cluster", label: { en: "all at the point", zh: "都放在这一点" } },
      { value: "steer", label: { en: "move the mean to the point", zh: "把平均移到这一点" } },
    ],
  },
  tx: { kind: "range", label: { en: "Point x", zh: "点的横坐标" }, min: -3, max: 3, step: 0.1, default: -1.5 },
  ty: { kind: "range", label: { en: "Point y", zh: "点的纵坐标" }, min: -2, max: 2.5, step: 0.1, default: 1.5 },
  sigma: { kind: "range", label: { en: "Spread of correct estimates σ", zh: "正确估计的离散程度 σ" }, min: 0.05, max: 0.6, step: 0.01, default: 0.18 },
  seed: { kind: "range", label: { en: "Random seed", zh: "随机种子" }, min: 1, max: 20, step: 1, default: 7 },
} as const;
type P = { n: number; f: number; attack: Attack; tx: number; ty: number; sigma: number; seed: number };

const fix = (p: P): P => ({ ...p, f: Math.max(0, Math.min(p.f, p.n - 3)) });
const scen = (p: P) => { const q = fix(p); return scenario({ n: q.n, f: q.f, g: G, sigma: q.sigma, seed: q.seed, attack: q.attack, target: [q.tx, q.ty] }); };
const f3 = (v: number) => v.toFixed(3);
const f1 = (v: number) => v.toFixed(1);

function texts(p: P, L: (typeof labels)[Lang]) {
  const q = fix(p), s = scen(p), ok = krumCondition(q.n, q.f);
  const head = q.f === 0 ? tpl(L.none, { n: q.n }) : tpl(L.head, { n: q.n, f: q.f, cond: tpl(ok ? L.condOk : L.condNo, { v: 2 * q.f + 2 }) });
  const errs = tpl(L.errs, { m: f3(s.meanErr), k: f3(s.krumErr) });
  const picked = s.byz[s.chosen] ? L.pickedByz : L.pickedOk;
  const lhs = eta(q.n, q.f) * Math.SQRT2 * q.sigma, gn = Math.hypot(G[0], G[1]);
  const spread = ok ? tpl(L.spread, { lhs: f3(lhs), op: lhs < gn ? "<" : "≥", g: f3(gn) }) : L.spreadNa;
  return { head, errs, picked, spread };
}

function describe(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  return tpl(L.describe, texts(st.p, L)).trim();
}

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const p = fix(st.p), W = st.w, narrow = W < 480, pad = narrow ? 8 : 12, out: string[] = [];
  const s = scen(p), t = texts(p, L);
  let y = 16;
  for (const ln of wrapText(t.head, W - 2 * pad, TYPE.body)) { out.push(text(pad, y, ln, { "font-size": TYPE.body, fill: C.ink, class: "fig-t-strong" })); y += 17; }

  // The plane, with equal units on both axes.
  const top = y + 8, maxH = narrow ? 250 : 300;
  const unit = Math.min((W - 2 * pad) / (X[1] - X[0]), maxH / (Y[1] - Y[0]));
  const pw = unit * (X[1] - X[0]), ph = unit * (Y[1] - Y[0]), left = (W - pw) / 2;
  const fr: Frame = { x: linear(X, [left, left + pw]), y: linear(Y, [top + ph, top]), left, right: left + pw, top, bottom: top + ph, w: W };
  out.push(el("rect", { x: left, y: top, width: pw, height: ph, fill: C.panel, stroke: C.rule }));
  for (let v = Math.ceil(X[0]); v <= X[1]; v++) out.push(el("line", { x1: fr.x(v), x2: fr.x(v), y1: top, y2: top + ph, stroke: v === 0 ? C.rule : C.grid, "stroke-width": 1 }));
  for (let v = Math.ceil(Y[0]); v <= Y[1]; v++) out.push(el("line", { x1: left, x2: left + pw, y1: fr.y(v), y2: fr.y(v), stroke: v === 0 ? C.rule : C.grid, "stroke-width": 1 }));
  out.push(hitArea(fr, "plane"));
  const inside = (v: readonly number[]) => v[0] >= X[0] && v[0] <= X[1] && v[1] >= Y[0] && v[1] <= Y[1];
  const at = (v: readonly number[]): [number, number] => [fr.x(Math.max(X[0], Math.min(X[1], v[0]))), fr.y(Math.max(Y[0], Math.min(Y[1], v[1])))];

  // The truth: from the origin to g.
  out.push(truthLine(fr.x(0), fr.y(0), fr.x(G[0]), fr.y(G[1]), 1.8));
  out.push(truthRing(fr.x(G[0]), fr.y(G[1]), 9));
  // The label ends inside the plane: a longer label (in English) moves left.
  const truthW = Math.ceil(L.truth.length * TYPE.small * (lang === "zh" ? 0.75 : 0.58));
  const truthX = Math.min(fr.x(G[0]) + 12, fr.right - 4 - truthW);
  out.push(text(truthX, fr.y(G[1]) + 22, L.truth, { "font-size": TYPE.small, fill: R.truth, class: "fig-t-strong fig-t-halo" }));

  // Krum's choice, framed first so that the point is drawn over the tint.
  const chosen = s.vs[s.chosen], [kx, ky] = at(chosen);
  out.push(decidedFrame(kx - 8, ky - 8, 16, 16, 3.5, 1.6));
  // Correct workers.
  s.vs.forEach((v, i) => { if (!s.byz[i]) { const [x, yy] = at(v); out.push(el("circle", { cx: x, cy: yy, r: 3.4, fill: C.ink2, stroke: C.paper, "stroke-width": 1 })); } });
  // The Byzantine workers send one vector between them.
  const nb = s.byz.filter(Boolean).length;
  if (nb > 0) {
    const b = s.vs[s.vs.length - 1], [bx, by] = at(b);
    out.push(cross(bx, by, 5, 2.2));
    const tag = (nb > 1 ? tpl(L.times, { k: nb }) + " " : "") + (inside(b) ? "" : tpl(L.at, { x: f1(b[0]), y: f1(b[1]) }));
    if (tag.trim()) out.push(text(Math.min(bx + 8, left + pw - 4), by + (by < top + 14 ? 16 : -8), tag.trim(), { "font-size": TYPE.small, fill: C.ink, "text-anchor": bx + 8 > left + pw - 60 ? "end" : "start", class: "fig-t-halo" }));
  }
  // The mean. It and Krum's choice are labelled level with their marks, each on
  // the side facing away from the other, so the two labels cannot meet when
  // the points are close; a label that would leave the drawing takes the other
  // side.
  const [mx, my] = at(s.mean);
  out.push(el("circle", { cx: mx, cy: my, r: 6, fill: "none", stroke: C.ink, "stroke-width": 2 }));
  const side = (x: number, gap: number, s2: string, left: boolean) => {
    const w = labelWidth(s2) * TYPE.small / 12;
    if (left && x - gap - w < 2) left = false;
    else if (!left && x + gap + w > W - 2) left = true;
    return { x: left ? x - gap : x + gap, anchor: left ? "end" : "start" };
  };
  const meanTag = L.mean + (inside(s.mean) ? "" : " " + tpl(L.at, { x: f1(s.mean[0]), y: f1(s.mean[1]) }));
  const ml = side(mx, 9, meanTag, mx < kx), kl = side(kx, 11, "Krum", mx >= kx);
  out.push(text(ml.x, my + 4, meanTag, { "font-size": TYPE.small, fill: C.ink, "text-anchor": ml.anchor, class: "fig-t-halo" }));
  out.push(text(kl.x, ky + 4, "Krum", { "font-size": TYPE.small, fill: C.ink, "text-anchor": kl.anchor, class: "fig-t-halo" }));
  y = top + ph + 22;

  const key = keyRow(pad, y, W - 2 * pad, [
    { label: L.truth, swatch: (x, yy) => truthLine(x, yy - 1, x + 18, yy - 1, 1.8) },
    { label: L.correct, swatch: (x, yy) => el("circle", { cx: x + 9, cy: yy - 1, r: 3.4, fill: C.ink2 }) },
    { label: L.byz, swatch: (x, yy) => cross(x + 9, yy - 1, 4.5, 2) },
    { label: L.mean, swatch: (x, yy) => el("circle", { cx: x + 9, cy: yy - 1, r: 5, fill: "none", stroke: C.ink, "stroke-width": 2 }) },
    { label: L.krum, swatch: (x, yy) => decidedFrame(x + 2, yy - 8, 14, 14, 3, 1.4) },
  ]);
  out.push(key.svg);
  y += key.height + 8;
  for (const s2 of [t.errs, t.picked, t.spread]) for (const ln of wrapText(s2.trim(), W - 2 * pad, TYPE.body)) {
    out.push(text(pad, y, ln, { "font-size": TYPE.body, fill: C.ink }));
    y += 17;
  }
  return svg(W, y, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "pt-krum",
  title: { en: "The mean and Krum under Byzantine workers", zh: "拜占庭工作者面前的平均与 Krum" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  update: (p) => fix(p as P),
  pointer(p, e) {
    if (e.phase !== "click" || e.target !== "plane" || !e.data) return null;
    const r1 = (v: number) => Math.round(v * 10) / 10;
    return { ...(p as P), tx: Math.max(-3, Math.min(3, r1(e.data.x))), ty: Math.max(-2, Math.min(2.5, r1(e.data.y))) };
  },
  hint: {
    en: "Click the plane to move the point the Byzantine workers use; from the keyboard, use the two sliders for the point.",
    zh: "点击平面，移动拜占庭工作者所用的那一点；用键盘时用“点的横坐标”和“点的纵坐标”两个滑块。",
  },
  snapshots: {
    "too-many": (p) => ({ ...p, f: 4 }),
    inside: (p) => ({ ...p, tx: 1.7, ty: 0.9 }),
    steer: (p) => ({ ...p, f: 1, attack: "steer", tx: 0, ty: 0 }),
    "no-byzantine": (p) => ({ ...p, f: 0 }),
  },
});
