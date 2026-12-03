// How often there is no Condorcet winner when every voter draws a ranking uniformly at
// random (the impartial culture): exact probabilities for 3, 4 and 5 options and an
// odd number of voters from 3 to 51, from noCondorcetWinnerTable in src/sim/voting.ts.
// The reader moves the number of voters and reads the three values.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { pct, tpl } from "bookkit/figures/lib/format.ts";
import { curve, frame, frameAxes } from "bookkit/figures/lib/plot.ts";
import { R } from "./lib/roles.ts";
import { MARK_DASH } from "./lib/marks.ts";
import { noCondorcetWinnerTable } from "../sim/voting.ts";

type Lang = "en" | "zh";
export const N_MAX = 51;
export const OPTION_COUNTS = [3, 4, 5] as const;

// Computed once per page (about a third of a second for five options), then reused.
let tables: Record<number, number[]> | null = null;
export function cycleTables(): Record<number, number[]> {
  if (!tables) tables = Object.fromEntries(OPTION_COUNTS.map((m) => [m, noCondorcetWinnerTable(m, N_MAX)]));
  return tables;
}

const labels = {
  zh: {
    x: "投票者人数 n（奇数）", y: "没有孔多塞赢家的概率",
    series: "{m} 个选项",
    readout: "n = {n}：{vals}",
    item: "{m} 个选项 {v}",
    describe: "每位投票者独立、等可能地取一种排序时，没有孔多塞赢家的概率。n = {n} 时：{vals}。",
  },
  en: {
    x: "voters n (odd)", y: "probability of no Condorcet winner",
    series: "{m} alternatives",
    readout: "n = {n}: {vals}",
    item: "{m} alternatives {v}",
    describe: "The probability of no Condorcet winner when each voter draws a ranking uniformly and independently. At n = {n}: {vals}.",
  },
};

const params = {
  n: { kind: "range", label: { en: "Voters n", zh: "投票者人数 n" }, min: 3, max: N_MAX, step: 2, default: 7 },
} as const;

type P = { n: number };
const DASH: Record<number, string | undefined> = { 3: "2 3", 4: "7 4", 5: undefined };
const odd = [...Array((N_MAX - 1) / 2).keys()].map((i) => 3 + 2 * i);

const values = (n: number, lang: Lang) =>
  OPTION_COUNTS.map((m) => tpl(labels[lang].item, { m, v: pct(cycleTables()[m][n], 1) })).join(lang === "zh" ? "，" : ", ");

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang], W = st.w, narrow = W < 480;
  const n = Math.max(3, Math.min(N_MAX, st.p.n | 1));
  const t = cycleTables();
  const f = frame({ w: W, top: 28, height: narrow ? 190 : 220, yDomain: [0, 0.3], xDomain: [1, N_MAX], yTitle: L.y, xTitle: L.x, yFormat: (v) => pct(v, 0), right: W - (lang === "en" ? (narrow ? 92 : 104) : (narrow ? 66 : 84)) });
  const out: string[] = [frameAxes(f, { xTitle: L.x, yTitle: L.y, yFormat: (v) => pct(v, 0) })];
  for (const m of OPTION_COUNTS) {
    out.push(curve(f, odd, odd.map((k) => t[m][k]), { stroke: C.ink, "stroke-width": m === 5 ? 2.2 : 1.8, "stroke-dasharray": DASH[m] ?? "none" }));
    out.push(text(f.right + 6, f.y(t[m][N_MAX]) + 4, tpl(L.series, { m }), { "font-size": TYPE.small, fill: C.ink }));
  }
  // The selected n: a marker line and the three values.
  const px = f.x(n);
  out.push(el("line", { x1: px, x2: px, y1: f.top, y2: f.bottom, stroke: R.mark, "stroke-width": 1.4, "stroke-dasharray": MARK_DASH }));
  for (const m of OPTION_COUNTS) out.push(el("circle", { cx: px, cy: f.y(t[m][n]), r: 4, fill: R.mark, stroke: C.paper, "stroke-width": 1.5 }));
  const lines = narrow
    ? [tpl(L.readout, { n, vals: "" }).trim(), ...OPTION_COUNTS.map((m) => tpl(L.item, { m, v: pct(t[m][n], 1) }))]
    : [tpl(L.readout, { n, vals: values(n, lang) })];
  const y0 = f.bottom + 50;
  lines.forEach((ln, i) => out.push(text(narrow ? 12 : f.left, y0 + i * 16, ln, { "font-size": 12, fill: C.ink, class: "fig-t-num" })));
  return svg(W, y0 + lines.length * 16, describe(st, lang), g({}, ...out));
}

function describe(st: State<P>, lang: Lang): string {
  const n = Math.max(3, Math.min(N_MAX, st.p.n | 1));
  return tpl(labels[lang].describe, { n, vals: values(n, lang) });
}

export default defineFigure({
  name: "mj-cycles",
  title: { en: "How often there is no Condorcet winner", zh: "没有孔多塞赢家的概率" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
});
