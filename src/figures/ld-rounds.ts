// How many phases Ben-Or's protocol takes to decide, by the number of
// processes n, under two schedulers: the book's splitting scheduler, which
// reads message contents and orders deliveries so that no process sees a
// majority while it can, and a random scheduler. Inputs are
// split (0, 1, 0, 1, ...). One dot per seed, a bar at the mean, and the
// closed form of the splitting scheduler's mean as a dashed line. The
// splitting scheduler's dots come from the phase-level rule that the tests
// check against single messages; the random scheduler's from single messages.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, linePath, svg, text } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { linear, log } from "bookkit/figures/lib/scale.ts";
import { axis, titledLeft } from "bookkit/figures/lib/axis.ts";
import { rng } from "bookkit/figures/lib/random.ts";
import { FULL, expectedPhasesSplit, init, phasesSplit, randomScheduler, run, type Bit } from "../sim/ld-benor.ts";

export const NS = [3, 5, 7, 9, 11];
export const SEEDS = 60;

const labels = {
  zh: {
    x: "进程数 n", y: "做出决定的轮数",
    split: "拆分调度：每个种子一个点", rand: "随机调度", formula: "拆分调度的期望（公式）", mean: "平均",
    desc: "{f} 时，n = {n} 的平均轮数：拆分调度 {s}，随机调度 {r}（各 {k} 个种子）；拆分调度的期望是 {e} 轮。",
    fmax: "f = (n − 1)/2", fone: "f = 1",
  },
  en: {
    x: "Number of processes n", y: "Phases to decide",
    split: "Split scheduling: one dot per seed", rand: "Random scheduling", formula: "Split scheduling, expectation (formula)", mean: "Mean",
    desc: "With {f}, mean phases at n = {n}: {s} under split scheduling, {r} under random scheduling ({k} seeds each); the expectation under split scheduling is {e}.",
    fmax: "f = (n − 1)/2", fone: "f = 1",
  },
};
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k]));

const params = {
  f: {
    kind: "choice", label: { en: "Faults tolerated", zh: "容忍的故障数" }, default: "max", control: "buttons",
    options: [
      { value: "max", label: { en: "f = (n − 1)/2", zh: "f = (n − 1)/2" } },
      { value: "one", label: { en: "f = 1", zh: "f = 1" } },
    ],
  },
} as const;
type P = { f: string };

const fOf = (mode: string, n: number) => (mode === "one" ? 1 : (n - 1) / 2);
const alternating = (n: number) => Array.from({ length: n }, (_, i) => (i % 2) as Bit);

export interface Column { n: number; f: number; split: number[]; rand: number[]; expected: number }
const cache = new Map<string, Column[]>();
export function columns(mode: string): Column[] {
  let cols = cache.get(mode);
  if (cols) return cols;
  cols = NS.map((n) => {
    const f = fOf(mode, n);
    const r1 = rng(1000 * n + 7), r2 = rng(1000 * n + 11);
    const split = Array.from({ length: SEEDS }, () => phasesSplit(n, f, alternating(n), r1));
    const rand = Array.from({ length: SEEDS }, () => run(init(n, f, alternating(n)), randomScheduler(r2), FULL, () => (r2() < 0.5 ? 0 : 1)).phases!);
    return { n, f, split, rand, expected: expectedPhasesSplit(n, f) };
  });
  cache.set(mode, cols);
  return cols;
}
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const fmt = (v: number) => (v >= 100 ? String(Math.round(v)) : v.toFixed(1));

function describe(st: State<P>, lang: "en" | "zh"): string {
  const L = labels[lang];
  const c = columns(st.p.f)[NS.length - 1];
  return fill(L.desc, { f: st.p.f === "one" ? L.fone : L.fmax, n: c.n, s: fmt(mean(c.split)), r: fmt(mean(c.rand)), k: SEEDS, e: fmt(c.expected) });
}

function render(st: State<P>, lang: "en" | "zh"): string {
  const L = labels[lang];
  const W = st.w;
  const narrow = W < 480;
  const cols = columns(st.p.f);
  const parts: string[] = [];

  // Legend above the plot, one item per line when narrow.
  const items: Array<{ kind: "dot" | "ring" | "dash" | "bar"; label: string }> = [
    { kind: "dot", label: L.split }, { kind: "ring", label: L.rand }, { kind: "dash", label: L.formula }, { kind: "bar", label: L.mean },
  ];
  let lx = 10, ly = 16;
  const swatch = (kind: string, x: number, y: number) => {
    if (kind === "dot") return el("circle", { cx: x + 7, cy: y - 4, r: 3, fill: C.ink2, "fill-opacity": 0.6 });
    if (kind === "ring") return el("circle", { cx: x + 7, cy: y - 4, r: 3, fill: "none", stroke: C.ink, "stroke-width": 1.2 });
    if (kind === "dash") return el("line", { x1: x, x2: x + 16, y1: y - 4, y2: y - 4, stroke: C.ink2, "stroke-width": 1.5, "stroke-dasharray": "5 3" });
    return el("line", { x1: x + 1, x2: x + 15, y1: y - 4, y2: y - 4, stroke: C.ink, "stroke-width": 2.5 });
  };
  for (const it of items) {
    const wItem = 22 + labelWidth(it.label, 6.3, 11) + 14;
    if (lx + wItem > W - 6) { lx = 10; ly += 18; }
    parts.push(swatch(it.kind, lx, ly), text(lx + 22, ly, it.label, { "font-size": TYPE.small, fill: C.ink2 }));
    lx += wItem;
  }

  const top = ly + 16, height = narrow ? 230 : 260;
  const y = log([1, 10000], [top + height, top]);
  const yTicks = { scale: y, ticks: [1, 10, 100, 1000, 10000], format: (v: number) => String(v) };
  // The margin is wide enough that the rotated title clears the tick labels and stays inside
  // the figure.
  const left = titledLeft(yTicks, narrow ? 50 : 60), right = W - 12;
  const x = linear([NS[0] - 1, NS[NS.length - 1] + 1], [left, right]);
  parts.push(axis({ ...yTicks, orient: "left", at: left, span: [left, right], title: L.y }));
  parts.push(axis({ scale: x, orient: "bottom", at: top + height, span: [top, top + height], title: L.x, ticks: NS, format: (v) => String(v), grid: false }));

  // The closed form, drawn over every n between the columns.
  const pts: Array<[number, number]> = [];
  for (let n = NS[0]; n <= NS[NS.length - 1]; n += 2) pts.push([x(n), y(expectedPhasesSplit(n, fOf(st.p.f, n)))]);
  parts.push(el("path", { d: linePath(pts), fill: "none", stroke: C.ink2, "stroke-width": 1.5, "stroke-dasharray": "5 3" }));

  const off = narrow ? 7 : 10;
  const jitter = rng(5);
  for (const c of cols) {
    const cx = x(c.n);
    const strip = (xs: number[], dx: number, ring: boolean) => {
      for (const v of xs) {
        const jx = cx + dx + (jitter() - 0.5) * (narrow ? 6 : 9);
        parts.push(ring
          ? el("circle", { cx: jx, cy: y(v), r: 2.4, fill: "none", stroke: C.ink, "stroke-width": 1, "stroke-opacity": 0.75 })
          : el("circle", { cx: jx, cy: y(v), r: 2.4, fill: C.ink2, "fill-opacity": 0.45 }));
      }
      const m = mean(xs);
      parts.push(el("line", { x1: cx + dx - 8, x2: cx + dx + 8, y1: y(m), y2: y(m), stroke: C.ink, "stroke-width": 2.5 }));
    };
    strip(c.split, -off, false);
    strip(c.rand, off, true);
  }
  const H = top + height + 40;
  return svg(W, H, describe(st, lang), g({}, ...parts));
}

export default defineFigure({
  name: "ld-rounds",
  title: { en: "Phases Ben-Or's protocol takes to decide, under two kinds of scheduling", zh: "Ben-Or 协议做出决定所需的轮数，按调度方式比较" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: { one: (p) => ({ ...p, f: "one" }) },
});
