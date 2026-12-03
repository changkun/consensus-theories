// Fitting Bradley–Terry strengths to a win–loss table (chapter 27, @fig-ac-fit).
// The table is editable; the strengths are shown after a chosen number of steps
// of the fixed-point iteration (fitStep in src/sim/prefs.ts), next to the trace
// of the first steps and, for each pair, the share of comparisons won against
// the probability the strengths give. The readout says whether every pair was
// compared equally often (then the fit orders the alternatives as their wins
// do) and whether the estimate exists and is unique (estimateOf). Once the fit
// has converged, a unique strongest option is framed in seal red; options tied
// for the top each get a magenta frame with no tint, and the order prints "=".
// Magenta marks only ties: the table's selected cell has a bold ink border.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { OPTIONS, R } from "./lib/roles.ts";
import { decidedFrame } from "./lib/marks.ts";
import { balanced, btFit, rankGroups, tableOfProfile, wins, type Estimate, type Matrix } from "../sim/prefs.ts";
import { name, parseProfile } from "../sim/voting.ts";
import { TWO_GROUPS } from "../sim/prefs.ts";

type Lang = "en" | "zh";
const M = 3;
const MAX_COUNT = 9;
// The six cells in the order the slider and the buttons walk them: A>B, A>C, B>A, B>C, C>A, C>B.
const CELLS: Array<[number, number]> = [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]];

const labels = {
  zh: {
    corner: "胜＼负", wins: "胜场", step: "第 {k} 步", start: "起点",
    strengths: "第 {k} 步的强度 π", converged: "第 {k} 步收敛", pair: "{x} 胜 {y}",
    observed: "表中", model: "模型", trace: "迭代", more: "…",
    balanced: "每一对都比较了 {t} 次：收敛后的顺序与胜场的顺序相同。",
    unbalanced: "各对比较的次数不同：收敛后的顺序不必与胜场的顺序相同。",
    stuck: "有一组选项从未输给其余的选项：有限的极大似然估计不存在，迭代把其余选项的强度压向 0，停下来的数没有意义。",
    loose: "有一个选项从未与其余选项比较：它的强度定不下来，极大似然估计不唯一。",
    order: "收敛后的顺序：{o}。",
    describe: "胜负表 {t}。{s}{state}{order}",
    showing: "显示第 {k} 步，强度 {v}。",
  },
  en: {
    corner: "won\\lost", wins: "wins", step: "step {k}", start: "start",
    strengths: "strengths π after step {k}", converged: "converged at step {k}", pair: "{x} beats {y}",
    observed: "table", model: "model", trace: "iteration", more: "…",
    balanced: "Every pair was compared {t} {t:time/times}: the converged order is the order of wins.",
    unbalanced: "The pairs were compared unequally often: the converged order need not be the order of wins.",
    stuck: "Some set of alternatives never lost to the rest: no finite maximum likelihood estimate exists; the iteration pushes the other strengths toward 0, and the numbers it stops at mean nothing.",
    loose: "An alternative was never compared with the others: its strength is not determined, so the maximum likelihood estimate is not unique.",
    order: "Converged order: {o}. ",
    describe: "Win–loss table {t}. {s} {state}{order}",
    showing: "Step {k}, strengths {v}. ",
  },
};

// "AB:3 AC:3 BA:2 BC:5 CA:2 CB:0": how often the first option beat the second.
const fmtTable = (N: Matrix) => CELLS.map(([x, y]) => `${name(x)}${name(y)}:${N[x][y]}`).join(" ");
function parseTable(s: string): Matrix {
  const N = Array.from({ length: M }, () => Array<number>(M).fill(0));
  const seen = new Set<string>();
  for (const tok of s.trim().split(/\s+/)) {
    const m = /^([ABC])([ABC]):(\d)$/.exec(tok);
    if (!m || m[1] === m[2]) throw new Error(`bad cell "${tok}"`);
    seen.add(m[1] + m[2]);
    N["ABC".indexOf(m[1])]["ABC".indexOf(m[2])] = Number(m[3]);
  }
  if (seen.size !== 6) throw new Error("all six cells are needed");
  return N;
}
const checkTable = (v: string) => { try { parseTable(v); return undefined; } catch (e) { return (e as Error).message; } };

export const DEFAULT_TABLE = fmtTable(tableOfProfile(parseProfile(TWO_GROUPS)));
// Three clicks from the default (A>B, A>C, B>C): wins 8, 8, 2, an exact tie of A and B.
export const TIE_TABLE = "AB:4 AC:4 BA:2 BC:6 CA:2 CB:0";
// C never wins: no finite estimate, and the iteration stops at step 19 with pi(C) = 0.
export const NO_ESTIMATE_TABLE = "AB:3 AC:3 BA:2 BC:5 CA:0 CB:0";

const params = {
  table: { kind: "data", label: { en: "Win–loss table", zh: "胜负表" }, default: DEFAULT_TABLE, validate: checkTable },
  step: { kind: "range", label: { en: "Step shown", zh: "显示第几步" }, min: 0, max: 60, step: 1, default: 2 },
  cell: { kind: "range", label: { en: "Cell to edit (1–6)", zh: "要改的格子（1–6）" }, min: 1, max: 6, step: 1, default: 1 },
} as const;
export type FitParams = { table: string; step: number; cell: number };

export interface View {
  N: Matrix; trace: number[][]; shown: number[]; k: number; converged: boolean; stoppedAt: number; balanced: boolean;
  estimate: Estimate; ranks: number[][];
}
// Displayed values round to three places, so the iteration stops once no
// strength moves by more than 5e-5 in a step; "Run to convergence" goes there.
// It has converged only if the estimate exists and is unique. The order and its
// ties come from a fit run much closer to the fixed point.
export function view(p: FitParams): View {
  const N = parseTable(p.table);
  const fit = btFit(N, { tol: 5e-5, maxSteps: 60 });
  const stoppedAt = fit.stopped ? fit.steps : 60;
  const k = Math.max(0, Math.min(p.step, fit.trace.length - 1));
  const converged = fit.converged && k === fit.steps;
  const ranks = converged ? rankGroups(btFit(N, { tol: 1e-12, maxSteps: 20_000 }).pi, 1e-7) : [];
  return { N, trace: fit.trace, shown: fit.trace[k], k, converged, stoppedAt, balanced: balanced(N), estimate: fit.estimate, ranks };
}

export function bump(p: FitParams, by: number): FitParams {
  const N = parseTable(p.table), [x, y] = CELLS[p.cell - 1];
  N[x][y] = (N[x][y] + by + MAX_COUNT + 1) % (MAX_COUNT + 1);
  return { ...p, table: fmtTable(N) };
}
export const toEnd = (p: FitParams): FitParams => ({ ...p, step: view({ ...p, step: 60 }).stoppedAt });

const f3 = (v: number) => v.toFixed(3);
// "A = B > C": tied options joined by "=".
export const orderText = (ranks: number[][]) => ranks.map((r) => r.map(name).join(" = ")).join(" > ");
// The readout under the figure: whether an estimate exists, and whether the pairs were balanced.
const noteOf = (v: View, L: (typeof labels)[Lang]) =>
  v.estimate === "none" ? L.stuck : v.estimate === "not-unique" ? L.loose : v.balanced ? tpl(L.balanced, { t: v.N[0][1] + v.N[1][0] }) : L.unbalanced;

function render(st: State<FitParams>, lang: Lang): string {
  const p = st.p, L = labels[lang], W = st.w, narrow = W < 560, v = view(p), out: string[] = [];
  const W_ = wins(v.N);
  // The table: rows are winners, columns losers.
  const cw = 36, ch = 26, tx = 12, ty = 22;
  out.push(text(tx, ty + 16, L.corner, { "font-size": TYPE.small, class: "fig-t-muted" }));
  for (let y = 0; y < M; y++) out.push(text(tx + 52 + y * cw + cw / 2, ty + 16, name(y), { "font-size": TYPE.body, "text-anchor": "middle", fill: OPTIONS[y], class: "fig-t-strong" }));
  out.push(text(tx + 52 + M * cw + 24, ty + 16, L.wins, { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted" }));
  const [sx, sy] = CELLS[p.cell - 1];
  for (let x = 0; x < M; x++) {
    const ry = ty + 24 + x * ch;
    out.push(text(tx + 20, ry + 17, name(x), { "font-size": TYPE.body, "text-anchor": "middle", fill: OPTIONS[x], class: "fig-t-strong" }));
    for (let y = 0; y < M; y++) {
      const cx = tx + 52 + y * cw;
      if (x === y) { out.push(text(cx + cw / 2, ry + 17, "–", { "font-size": TYPE.body, "text-anchor": "middle", class: "fig-t-muted" })); continue; }
      const i = CELLS.findIndex(([a, b]) => a === x && b === y);
      // The selected cell has a bold ink border, as in chapter 28's tables.
      const on = x === sx && y === sy;
      out.push(el("rect", { x: cx + 2, y: ry + 2, width: cw - 4, height: ch - 4, rx: 3, fill: C.panel, stroke: on ? C.ink : C.rule, "stroke-width": on ? 2 : 1, "data-fig-hit": `cell:${i + 1}` }));
      out.push(text(cx + cw / 2, ry + 17, v.N[x][y], { "font-size": TYPE.body, "text-anchor": "middle", fill: C.ink, class: "fig-t-num" }));
    }
    out.push(text(tx + 52 + M * cw + 24, ry + 17, W_[x], { "font-size": TYPE.body, "text-anchor": "middle", fill: C.ink, class: "fig-t-num" }));
  }
  // The iteration trace: the start, the first steps, and the step shown.
  let ly = ty + 24 + M * ch + 22;
  out.push(text(tx, ly, L.trace, { "font-size": TYPE.small, class: "fig-t-muted" }));
  const rows = v.k <= 4 ? v.trace.slice(0, v.k + 1).map((t, i) => [i, t] as const) : [...v.trace.slice(0, 3).map((t, i) => [i, t] as const), [-1, []] as const, [v.k, v.trace[v.k]] as const];
  for (let x = 0; x < M; x++) out.push(text(tx + 92 + x * 52, ly, name(x), { "font-size": TYPE.small, "text-anchor": "end", fill: OPTIONS[x], class: "fig-t-strong" }));
  for (const [i, t] of rows) {
    ly += 17;
    if (i < 0) { out.push(text(tx, ly, L.more, { "font-size": TYPE.small, class: "fig-t-muted" })); continue; }
    out.push(text(tx, ly, i === 0 ? L.start : tpl(L.step, { k: i }), { "font-size": TYPE.small, class: i === v.k ? "fig-t-strong" : "fig-t-muted" }));
    (t as number[]).forEach((val, x) => out.push(text(tx + 92 + x * 52, ly, f3(val), { "font-size": TYPE.small, "text-anchor": "end", fill: C.ink, class: "fig-t-num" })));
  }
  const leftH = ly + 8;
  // Strengths at the step shown, and the pairs.
  const rx0 = narrow ? 12 : 290, rw = narrow ? W - 24 : W - 302;
  let y0 = narrow ? leftH + 14 : ty;
  out.push(text(rx0, y0 + 10, v.converged ? tpl(L.converged, { k: v.k }) : tpl(L.strengths, { k: v.k }), { "font-size": TYPE.small, class: "fig-t-muted" }));
  const scale = Math.max(1.6, ...v.shown), barW = rw - 96;
  const first = v.ranks[0] ?? [];
  v.shown.forEach((val, x) => {
    const yy = y0 + 22 + x * 24;
    if (first.length === 1 && first[0] === x) out.push(decidedFrame(rx0, yy - 1, 22, 20));
    if (first.length > 1 && first.includes(x)) out.push(el("rect", { x: rx0, y: yy - 1, width: 22, height: 20, rx: 3.5, fill: "none", stroke: R.mark, "stroke-width": 1.6, class: "ac-tie" }));
    out.push(text(rx0 + 11, yy + 14, name(x), { "font-size": TYPE.body, "text-anchor": "middle", fill: OPTIONS[x], class: "fig-t-strong" }));
    out.push(el("rect", { x: rx0 + 28, y: yy + 3, width: Math.max(1, (barW * val) / scale), height: 13, rx: 2, fill: OPTIONS[x], "fill-opacity": 0.75 }));
    out.push(text(rx0 + 34 + (barW * val) / scale, yy + 14, f3(val), { "font-size": TYPE.small, fill: C.ink, class: "fig-t-num" }));
  });
  y0 += 22 + M * 24 + 14;
  out.push(text(rx0, y0, `${L.observed} / ${L.model}`, { "font-size": TYPE.small, class: "fig-t-muted" }));
  for (const [x, y] of [[0, 1], [0, 2], [1, 2]] as const) {
    y0 += 17;
    // Two strengths both at 0 (a table with no estimate) give the model no probability.
    const tot = v.N[x][y] + v.N[y][x], den = v.shown[x] + v.shown[y], pm = den > 0 ? f3(v.shown[x] / den) : "–";
    const obs = tot ? `${v.N[x][y]}/${tot}` : "–";
    out.push(text(rx0, y0, tpl(L.pair, { x: name(x), y: name(y) }), { "font-size": TYPE.small, fill: C.ink }));
    out.push(text(rx0 + 92, y0, obs, { "font-size": TYPE.small, "text-anchor": "end", fill: C.ink, class: "fig-t-num" }));
    out.push(text(rx0 + 146, y0, pm, { "font-size": TYPE.small, "text-anchor": "end", fill: C.ink, class: "fig-t-num" }));
  }
  let yb = Math.max(narrow ? 0 : leftH, y0 + 10) + 12;
  const notes = [noteOf(v, L)];
  if (v.converged) notes.push(tpl(L.order, { o: orderText(v.ranks) }).trim());
  for (const ln of notes.flatMap((s) => wrapText(s, W - 24, 12))) { out.push(text(12, yb, ln, { "font-size": 12, fill: C.ink })); yb += 17; }
  return svg(W, yb + 2, describe(st, lang), g({}, ...out));
}

function describe(st: State<FitParams>, lang: Lang): string {
  const L = labels[lang], v = view(st.p);
  return tpl(L.describe, {
    t: fmtTable(v.N), s: noteOf(v, L),
    state: tpl(L.showing, { k: v.k, v: v.shown.map((x, i) => `${name(i)} ${f3(x)}`).join(lang === "zh" ? "，" : ", ") }),
    order: v.converged ? tpl(L.order, { o: orderText(v.ranks) }) : "",
  }).trim();
}

export default defineFigure({
  name: "ac-fit",
  title: { en: "Fitting strengths to a win–loss table", zh: "从胜负表拟合强度" },
  labels,
  params,
  update: (p, key) => (key === "table" ? { ...(p as FitParams), step: Math.min((p as FitParams).step, 60) } : (p as FitParams)),
  render: (st, lang) => render(st as State<FitParams>, lang),
  describe: (st, lang) => describe(st as State<FitParams>, lang),
  pointer(p, e) {
    if (e.phase !== "click" || !e.target) return null;
    const [kind, i] = e.target.split(":");
    if (kind !== "cell") return null;
    return bump({ ...(p as FitParams), cell: Number(i) }, 1);
  },
  actions: [
    { label: { en: "Next step", zh: "下一步" }, primary: true, run: (p) => ({ ...(p as FitParams), step: Math.min((p as FitParams).step + 1, 60) }) },
    { label: { en: "Run to convergence", zh: "跑到收敛" }, run: (p) => toEnd(p as FitParams) },
    { label: { en: "Back to the start", zh: "回到起点" }, run: (p) => ({ ...(p as FitParams), step: 0 }) },
    { label: { en: "Cell +1", zh: "这一格加一" }, run: (p) => bump(p as FitParams, 1) },
    { label: { en: "Cell −1", zh: "这一格减一" }, run: (p) => bump(p as FitParams, -1) },
  ],
  snapshots: {
    converged: (p) => toEnd(p as FitParams),
    unbalanced: (p) => toEnd({ ...(p as FitParams), table: "AB:3 AC:3 BA:2 BC:3 CA:2 CB:0" }),
    tie: (p) => toEnd({ ...(p as FitParams), table: TIE_TABLE }),
    "no-estimate": (p) => toEnd({ ...(p as FitParams), table: NO_ESTIMATE_TABLE }),
  },
  hint: {
    en: "Click a cell of the table to add one win (9 wraps to 0). From the keyboard, pick the cell with the slider and use the +1 and −1 buttons (−1 at 0 gives 9).",
    zh: "点击表中的一格，这一格加一（9 之后回到 0）。用键盘时，用滑块选中格子，再按“这一格加一”或“这一格减一”（0 减一得 9）。",
  },
});
