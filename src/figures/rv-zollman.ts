// Zollman's network model (src/sim/zollman.ts). Top: the chosen network, its
// members coloured by the method each used in the last round of one run, and
// that run's beliefs round by round. Bottom: of 10,000 runs per network and
// size (src/sim/zollman-data.ts), how many end with everyone sure the new
// method is better, and how many rounds runs take on average: by default the
// successful runs only, the measure the article's text gives for its Figure 3;
// a switch shows the mean over all runs instead. At the article's gap, the
// values read off the article's plots sit beside them.
//
// Marks (lib/marks.ts): the old and the new method are the two values of a
// choice and keep the first two option colours. The networks are not options:
// they are in ink, told apart by line pattern (solid, the shared mark dash,
// dotted) and marker (a dot, a square, a diamond); the article's readings are
// rings.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText, linePath } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { frame, frameAxes, legend } from "bookkit/figures/lib/plot.ts";
import { DOT_DASH, keyRow, MARK_DASH } from "./lib/marks.ts";
import { axis } from "bookkit/figures/lib/axis.ts";
import { R } from "./lib/roles.ts";
import { ARTICLE_SHARE, ARTICLE_SPEED, GAPS, MIN_SIZE, NETS, THRESHOLD, allMeanRounds, neighbours, trace, withGap, type Net } from "../sim/zollman.ts";
import { RUNS, TABLE } from "../sim/zollman-data.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    cycle: "环", wheel: "轮图", complete: "完全图",
    netTitle: "{net}，{n} 人", runTitle: "一次运行（第 {seed} 次）：每人认为新方法更好的概率",
    round: "轮", newM: "最后一轮用新方法", oldM: "最后一轮用旧方法",
    shareTitle: "{runs} 次中所有人都确信新方法更好的比例", speedTitle: "成功的运行平均用了几轮", speedTitleAll: "全部运行平均用了几轮（失败的也算）",
    size: "人数", article: "原文图读数", tryNew: "高于 0.5 的人试新方法",
    success: "第 {r} 轮：所有人都确信新方法更好。", failure: "第 {r} 轮：所有人都回到旧方法，此后不再有新的证据。",
    stats: "{net}，{n} 人，两种方法差 {gap}：{runs} 次中 {s} 次所有人都确信新方法更好，平均 {m} 轮；{f} 次所有人都回到旧方法。全部运行平均 {a} 轮。",
    describe: "{stats} 上方是其中一次运行。{end}",
    another: "另一次运行",
  },
  en: {
    cycle: "cycle", wheel: "wheel", complete: "complete graph",
    netTitle: "{n} people, {net}", runTitle: "One run (no. {seed}): each person's probability that the new method is better",
    round: "round", newM: "new method in the last round", oldM: "old method in the last round",
    shareTitle: "Share of {runs} runs ending in success", speedTitle: "Average rounds of the successful runs", speedTitleAll: "Average rounds of all runs (failures too)",
    size: "number of people", article: "read off the article", tryNew: "above 0.5: tries the new method",
    success: "Round {r}: everyone is sure the new method is better.", failure: "Round {r}: everyone is back on the old method; no new evidence can arrive.",
    stats: "{n} people on a {net}, gap {gap}: in {s} of {runs} runs everyone ends sure of the new method, after {m} rounds on average; in {f} everyone returns to the old method. All runs average {a} rounds.",
    describe: "{stats} Above, one of the runs. {end}",
    another: "Another run",
  },
};

const params = {
  net: {
    kind: "choice", label: { en: "Network", zh: "网络" }, control: "buttons", default: "complete",
    options: [
      { value: "cycle", label: { en: "Cycle", zh: "环" } },
      { value: "wheel", label: { en: "Wheel", zh: "轮图" } },
      { value: "complete", label: { en: "Complete", zh: "完全图" } },
    ],
  },
  n: { kind: "range", label: { en: "Number of people", zh: "人数" }, min: 3, max: 11, step: 1, default: 10 },
  gap: {
    kind: "choice", label: { en: "Gap between success rates", zh: "两种方法成功率之差" }, control: "buttons", default: 0.001,
    options: GAPS.map((x) => ({ value: x, label: { en: String(x), zh: String(x) } })),
  },
  speed: {
    kind: "choice", label: { en: "Average rounds over", zh: "平均轮数按" }, control: "buttons", default: "success",
    options: [
      { value: "success", label: { en: "successful runs", zh: "成功的运行" } },
      { value: "all", label: { en: "all runs", zh: "全部运行" } },
    ],
  },
  seed: { kind: "range", label: { en: "Run", zh: "运行" }, min: 1, max: 10000, step: 1, default: 1, control: false },
} as const;

type P = { net: string; n: number; gap: number; speed: string; seed: number };

// A cycle needs 4 scientists and a wheel 5: a smaller size is raised to the
// network's least.
const fit = <Q extends { net: string; n: number }>(p: Q): Q => ({ ...p, n: Math.max(p.n, MIN_SIZE[p.net as Net]) });

const row = (gap: number, net: Net, n: number) => TABLE.find((x) => x.gap === gap && x.net === net && x.n === n)!;
const fmt = (x: number) => x.toLocaleString("en-US");
const lo = (b: number) => Math.log(b / (1 - b));

const traces = new Map<string, ReturnType<typeof trace>>();
function sample(p: P) {
  const k = `${p.net}/${p.n}/${p.gap}/${p.seed}`;
  let t = traces.get(k);
  if (!t) {
    t = trace(p.net as Net, p.n, p.seed, withGap(p.gap));
    if (traces.size > 20) traces.clear();
    traces.set(k, t);
  }
  return t;
}

function statsText(p: P, lang: Lang) {
  const L = labels[lang] ?? labels.en;
  const r = row(p.gap, p.net as Net, p.n);
  return tpl(L.stats, {
    net: L[p.net as Net], n: p.n, gap: p.gap, runs: fmt(RUNS), s: fmt(r.successes), f: fmt(RUNS - r.successes),
    m: Math.round(r.meanRounds), a: Math.round(allMeanRounds(r, RUNS)),
  });
}

function endText(p: P, lang: Lang) {
  const L = labels[lang] ?? labels.en;
  const t = sample(p);
  return tpl(t.success ? L.success : L.failure, { r: t.rounds });
}

function describe(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const p = fit(st.p);
  return tpl(L.describe, { stats: statsText(p, lang), end: endText(p, lang) });
}

// The networks are not options: one ink, told apart by line pattern and marker.
const STYLE: Record<Net, { dash?: string; marker: "dot" | "square" | "diamond" }> = {
  cycle: { marker: "dot" },
  wheel: { dash: MARK_DASH, marker: "square" },
  complete: { dash: DOT_DASH, marker: "diamond" },
};
const marker = (kind: "dot" | "square" | "diamond", x: number, y: number, r: number, color: string) =>
  kind === "dot" ? el("circle", { cx: x, cy: y, r, fill: color })
    : kind === "square" ? el("rect", { x: x - r * 0.9, y: y - r * 0.9, width: r * 1.8, height: r * 1.8, fill: color })
      : el("path", { d: `M${x},${y - r * 1.25}L${x + r * 1.25},${y}L${x},${y + r * 1.25}L${x - r * 1.25},${y}Z`, fill: color });

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const p = fit(st.p), W = st.w, narrow = W < 480, net = p.net as Net;
  const t = sample(p);
  const out: string[] = [];
  const pad = narrow ? 6 : 12;

  // The network.
  const netW = narrow ? W - 2 * pad : 170;
  out.push(text(pad, 16, tpl(L.netTitle, { net: L[net], n: p.n }), { "font-size": TYPE.body, class: "fig-t-strong", fill: C.ink }));
  const cx = pad + netW / 2, cy = 28 + (narrow ? 70 : 76), rad = narrow ? 58 : 64;
  const pos: Array<[number, number]> = [];
  if (net === "wheel") {
    pos.push([cx, cy]);
    for (let i = 0; i < p.n - 1; i++) { const a = -Math.PI / 2 + (2 * Math.PI * i) / (p.n - 1); pos.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]); }
  } else {
    for (let i = 0; i < p.n; i++) { const a = -Math.PI / 2 + (2 * Math.PI * i) / p.n; pos.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]); }
  }
  const adj = neighbours(net, p.n);
  adj.forEach((xs, a) => xs.forEach((b) => { if (a < b) out.push(el("line", { x1: pos[a][0], y1: pos[a][1], x2: pos[b][0], y2: pos[b][1], stroke: C.ink3, "stroke-width": 1 })); }));
  const last = t.beliefs[t.beliefs.length - 1];
  pos.forEach(([x, y], i) => out.push(el("circle", { cx: x, cy: y, r: 7, fill: last[i] > 0.5 ? R.b : R.a, stroke: C.paper, "stroke-width": 1.5 })));
  let below = cy + rad + 20;
  const lg0 = legend(pad, below, netW, [{ kind: "dot", color: R.b, label: L.newM }, { kind: "dot", color: R.a, label: L.oldM }]);
  out.push(lg0.svg);
  below += lg0.height;

  // The run: beliefs on a log-odds scale, labelled as probabilities.
  const rx = narrow ? pad : pad + netW + 16;
  const rH = narrow ? 170 : 190;
  const titleLines = wrapText(tpl(L.runTitle, { seed: p.seed }), W - rx - pad, TYPE.body);
  const t0 = narrow ? below + 12 : 16;
  titleLines.forEach((ln, k) => out.push(text(rx, t0 + k * 15, ln, { "font-size": TYPE.body, class: "fig-t-strong", fill: C.ink })));
  const top0 = t0 + (titleLines.length - 1) * 15 + 14;
  const YL = lo(THRESHOLD) + 1;
  const fr = frame({ w: W, top: top0, height: rH, yDomain: [-YL, YL], xDomain: [0, Math.max(1, t.rounds)], left: rx + 46, right: W - pad });
  // Probabilities placed on the log-odds scale; the left axis labels them as probabilities.
  const probs = [0.0001, 0.01, 0.5, 0.99, 0.9999];
  out.push(axis({ scale: fr.y, orient: "left", at: fr.left, span: [fr.left, fr.right], ticks: probs.map(lo), format: (v) => String(probs[probs.map(lo).findIndex((u) => Math.abs(u - v) < 1e-9)]) }));
  out.push(axis({ scale: fr.x, orient: "bottom", at: fr.bottom, span: [fr.top, fr.bottom], title: L.round, count: fr.w < 480 ? 4 : 5 }));
  out.push(el("line", { x1: fr.left, x2: fr.right, y1: fr.y(0), y2: fr.y(0), stroke: C.ink3, "stroke-dasharray": MARK_DASH }));
  out.push(text(fr.right - 2, fr.y(0) - 4, L.tryNew, { "font-size": TYPE.small, "text-anchor": "end", class: "fig-t-muted fig-t-halo" }));
  out.push(el("line", { x1: fr.left, x2: fr.right, y1: fr.y(lo(THRESHOLD)), y2: fr.y(lo(THRESHOLD)), stroke: C.ink3, "stroke-dasharray": DOT_DASH }));
  const stride = Math.max(1, Math.floor(t.rounds / 400));
  for (let i = 0; i < p.n; i++) {
    const pts: Array<[number, number]> = [];
    for (let k = 0; k < t.beliefs.length; k += stride) pts.push([fr.x(k), fr.y(Math.max(-YL, Math.min(YL, lo(t.beliefs[k][i]))))]);
    const k = t.beliefs.length - 1;
    pts.push([fr.x(k), fr.y(Math.max(-YL, Math.min(YL, lo(t.beliefs[k][i]))))]);
    out.push(el("path", { d: linePath(pts), fill: "none", stroke: last[i] > 0.5 ? R.b : R.a, "stroke-width": 1.3, opacity: 0.85 }));
  }
  // Below the axis title, whose baseline is 32 px under the axis.
  let y = fr.bottom + 54;
  const endLines = wrapText(endText(p, lang), W - rx - pad, TYPE.body);
  endLines.forEach((ln, k) => out.push(text(rx, y + k * 16, ln, { "font-size": TYPE.body, fill: C.ink })));
  y = Math.max(y + endLines.length * 16, below) + 18;

  // The table: share and speed by size.
  const panelW = narrow ? W - 2 * pad : (W - 2 * pad - 24) / 2;
  const sizes = Array.from({ length: 9 }, (_, i) => i + 3);
  const lineFor = (fr2: ReturnType<typeof frame>, nt: Net, val: (n: number) => number) => {
    const pts: Array<[number, number]> = [];
    for (let n = MIN_SIZE[nt]; n <= 11; n++) pts.push([fr2.x(n), fr2.y(val(n))]);
    const s = STYLE[nt], color = nt === net ? C.ink : C.ink2;
    return g({},
      el("path", { d: linePath(pts), fill: "none", stroke: color, "stroke-width": nt === net ? 2.8 : 1.6, "stroke-dasharray": s.dash }),
      ...pts.map(([x, yy]) => marker(s.marker, x, yy, nt === net ? 3.2 : 2.6, color)),
    );
  };
  const shares = NETS.flatMap((nt) => sizes.filter((n) => n >= MIN_SIZE[nt]).map((n) => row(p.gap, nt, n).successes / RUNS));
  const article = p.gap === 0.001;
  const sLo = Math.min(...shares, ...(article ? [0.64] : [])), sHi = 1;
  const yLo = Math.max(0, Math.floor(sLo * 20) / 20 - 0.05);
  const allRuns = p.speed === "all";
  const speedOf = (nt: Net, n: number) => (allRuns ? allMeanRounds(row(p.gap, nt, n), RUNS) : row(p.gap, nt, n).meanRounds);
  const rounds = NETS.flatMap((nt) => sizes.filter((n) => n >= MIN_SIZE[nt]).map((n) => speedOf(nt, n)));
  const rHi = Math.max(...rounds, ...(article ? [1110] : [])) * 1.08;
  const panels = [
    { title: tpl(L.shareTitle, { runs: fmt(RUNS) }), dom: [yLo, sHi] as [number, number], val: (nt: Net, n: number) => row(p.gap, nt, n).successes / RUNS, art: ARTICLE_SHARE, fmt: (v: number) => v.toFixed(2) },
    { title: allRuns ? L.speedTitleAll : L.speedTitle, dom: [0, rHi] as [number, number], val: speedOf, art: ARTICLE_SPEED, fmt: (v: number) => String(Math.round(v)) },
  ];
  let bottom = y;
  panels.forEach((pn, k) => {
    const px = narrow ? pad : pad + k * (panelW + 24);
    const py = narrow ? y + k * 250 : y;
    const tl = wrapText(pn.title, panelW, TYPE.body);
    tl.forEach((ln, j) => out.push(text(px, py + j * 15, ln, { "font-size": TYPE.body, class: "fig-t-strong", fill: C.ink })));
    const fr2 = frame({ w: W, top: py + tl.length * 15 + 8, height: 170, yDomain: pn.dom, xDomain: [2.5, 11.5], xTitle: L.size, left: px + 40, right: px + panelW });
    out.push(frameAxes(fr2, { xTitle: L.size, yCount: 4, yFormat: pn.fmt }));
    const xSel = fr2.x(p.n);
    out.push(el("line", { x1: xSel, x2: xSel, y1: fr2.top, y2: fr2.bottom, stroke: R.mark, "stroke-width": 1.2, "stroke-dasharray": DOT_DASH }));
    for (const nt of NETS) out.push(lineFor(fr2, nt, (n) => pn.val(nt, n)));
    if (article) for (const nt of NETS) sizes.forEach((n) => {
      const a = pn.art[nt][n - 3];
      if (a !== null) out.push(el("circle", { cx: fr2.x(n), cy: fr2.y(a), r: 4.6, fill: "none", stroke: C.ink, "stroke-width": 1.4 }));
    });
    bottom = Math.max(bottom, fr2.bottom + 42);
  });
  const lg = keyRow(pad, bottom + 8, W - 2 * pad, [
    ...NETS.map((nt) => ({ label: L[nt], swatch: (x: number, yy: number) => el("line", { x1: x, x2: x + 18, y1: yy - 1, y2: yy - 1, stroke: C.ink2, "stroke-width": 1.6, "stroke-dasharray": STYLE[nt].dash }) + marker(STYLE[nt].marker, x + 9, yy - 1, 2.8, C.ink2) })),
    ...(article ? [{ label: L.article, swatch: (x: number, yy: number) => el("circle", { cx: x + 9, cy: yy - 1, r: 4.2, fill: "none", stroke: C.ink, "stroke-width": 1.4 }) }] : []),
  ]);
  out.push(lg.svg);
  let yy = bottom + 8 + lg.height + 4;
  const sl = wrapText(statsText(p, lang), W - 2 * pad, TYPE.body);
  sl.forEach((ln, k) => out.push(text(pad, yy + k * 17, ln, { "font-size": TYPE.body, fill: C.ink })));
  yy += sl.length * 17;
  return svg(W, yy, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "rv-zollman",
  title: { en: "Scientists learning on a network", zh: "网络上的科学家如何学习" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  update: (p) => fit(p),
  actions: [
    { label: { en: "Another run", zh: "另一次运行" }, primary: true, run: (p) => ({ ...p, seed: (Number(p.seed) % 10000) + 1 }) },
  ],
  snapshots: {
    cycle: (p) => ({ ...p, net: "cycle" }),
    wheel: (p) => ({ ...p, net: "wheel", n: 6 }),
    "gap-0.01": (p) => ({ ...p, gap: 0.01 }),
    "all-runs": (p) => ({ ...p, speed: "all" }),
    "complete-3": (p) => ({ ...p, n: 3 }),
  },
});
