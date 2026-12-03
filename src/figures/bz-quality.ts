// Chain quality under withholding (src/sim/bz-pow.ts). Top: the first heights
// of one run's chain, the adversary's blocks dashed in the fault color with a cross, and above
// a height the honest block that lost the tie there. Bottom: the adversary's
// share of the chain over one long run, for every adversary share alpha, against
// the share its hashing power would give it (alpha) and the bound of Garay,
// Kiayias and Leonardos (alpha / (1 - alpha)).

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { linear } from "bookkit/figures/lib/scale.ts";
import { axis, titledLeft } from "bookkit/figures/lib/axis.ts";
import { legend } from "bookkit/figures/lib/plot.ts";
import { R } from "./lib/roles.ts";
import { cross as crossMark, FAULT_DASH } from "./lib/marks.ts";
import { adversarialBound, withholding, type Block } from "../sim/bz-pow.ts";

const cross = (cx: number, cy: number, s: number) => crossMark(cx, cy, s, 1.6);

type Lang = "en" | "zh";

const LONG = 20000; // blocks found in the long run behind the plot

const labels = {
  zh: {
    chain: "链的前 {h} 个高度（上方是在同一高度落败的诚实区块）",
    honest: "诚实的区块", adv: "对手的区块", orphan: "落败的诚实区块",
    x: "对手的算力份额 α", y: "对手在链上的份额",
    fair: "按算力应得：α", bound: "α/(1−α)", sim: "一次模拟（20,000 个区块）",
    read: "对手算力 {a}：这一段链上 {s} 个区块里有 {x} 个是它的；这一次长跑 20,000 个区块，它占链的 {l}；α/(1−α) = {b}，按算力应得 {a}。",
    describe: "{read}",
  },
  en: {
    chain: "The first {h} heights of the chain (above: the honest block that lost the tie at that height)",
    honest: "honest block", adv: "adversary's block", orphan: "honest block that lost",
    x: "adversary's share of hash power α", y: "adversary's share of the chain",
    fair: "by hash power: α", bound: "α/(1−α)", sim: "one simulated run (20,000 blocks)",
    read: "Adversary's share {a}: {x} of the {s} blocks shown {x:is/are} its own; in this run of 20,000 blocks it holds {l} of the chain; α/(1−α) = {b}, and its hash power would give {a}.",
    describe: "{read}",
  },
};

const params = {
  alpha: { kind: "range", label: { en: "Adversary's share α", zh: "对手的算力份额 α" }, min: 0, max: 0.45, default: 0.3, step: 0.01, percent: true },
  seed: { kind: "range", label: { en: "Random seed", zh: "随机种子" }, min: 1, max: 999, default: 1, step: 1, control: false },
} as const;

type P = { alpha: number; seed: number };

const round2 = (a: number) => Math.round(a * 100) / 100;
const pct = (v: number, d = 0) => `${(v * 100).toFixed(d)}%`;

function stats(p: P, heights: number) {
  const a = round2(p.alpha);
  const short = withholding(a, Math.ceil(heights / Math.max(0.05, 1 - a)) + 40, p.seed);
  const chain = short.chain.slice(0, heights);
  const long = withholding(a, LONG, p.seed);
  return { a, short, chain, long };
}

function readout(p: P, lang: Lang, heights: number): string {
  const L = labels[lang];
  const s = stats(p, heights);
  return tpl(L.read, {
    a: pct(s.a), s: s.chain.length, x: s.chain.filter((b) => b.by === "a").length, k: LONG,
    l: pct(s.long.adversarialShare, 1), b: pct(adversarialBound(s.a), 1),
  });
}

const heightsFor = (w: number) => (w < 480 ? 14 : 28);

function describe(st: State<P>, lang: Lang): string {
  return tpl(labels[lang].describe, { read: readout(st.p, lang, heightsFor(st.w)) });
}

function render(st: State<P>, lang: Lang): string {
  const p = st.p;
  const L = labels[lang];
  const W = st.w, narrow = W < 480;
  const pad = narrow ? 10 : 16;
  const H = heightsFor(W);
  const s = stats(p, H);
  const out: string[] = [];

  // The chain strip.
  let y = 16;
  for (const ln of wrapText(tpl(L.chain, { h: H }), W - 2 * pad, TYPE.small)) { out.push(text(pad, y, ln, { "font-size": TYPE.small, fill: C.ink2 })); y += 15; }
  const cell = (W - 2 * pad) / H;
  const bs = Math.min(18, cell - 4);
  const yOrph = y + 6, yChain = yOrph + bs + 14;
  const lost = new Map<number, Block>();
  for (const b of s.short.blocks) if (b.by === "h" && !b.inChain && b.height < H) lost.set(b.height, b);
  s.chain.forEach((b, i) => {
    const x = pad + cell * (i + 0.5) - bs / 2;
    if (i > 0) out.push(el("line", { x1: x - (cell - bs), x2: x, y1: yChain + bs / 2, y2: yChain + bs / 2, stroke: C.ink3, "stroke-width": 1.2 }));
    if (b.by === "a") {
      out.push(el("rect", { x, y: yChain, width: bs, height: bs, rx: 3, fill: C.paper, stroke: R.fault, "stroke-width": 1.6, "stroke-dasharray": FAULT_DASH }));
      out.push(cross(x + bs / 2, yChain + bs / 2, bs * 0.22));
    } else {
      out.push(el("rect", { x, y: yChain, width: bs, height: bs, rx: 3, fill: C.panel, stroke: C.ink2, "stroke-width": 1.4 }));
    }
    const o = lost.get(i);
    if (o) {
      out.push(el("line", { x1: x + bs / 2, x2: x + bs / 2, y1: yOrph + bs, y2: yChain, stroke: C.ink3, "stroke-width": 1, "stroke-dasharray": "2 2" }));
      out.push(el("rect", { x, y: yOrph, width: bs, height: bs, rx: 3, fill: C.paper, stroke: C.ink3, "stroke-width": 1.2, "stroke-dasharray": "2 2" }));
    }
  });
  // The strip's legend, with the same squares as the strip.
  y = yChain + bs + 24;
  let lx = pad;
  const swatches: Array<[string, (x: number, y: number) => string]> = [
    [L.honest, (x, yy) => el("rect", { x, y: yy, width: 12, height: 12, rx: 2, fill: C.panel, stroke: C.ink2, "stroke-width": 1.4 })],
    [L.adv, (x, yy) => el("rect", { x, y: yy, width: 12, height: 12, rx: 2, fill: C.paper, stroke: R.fault, "stroke-width": 1.4, "stroke-dasharray": FAULT_DASH }) + cross(x + 6, yy + 6, 2.6)],
    [L.orphan, (x, yy) => el("rect", { x, y: yy, width: 12, height: 12, rx: 2, fill: C.paper, stroke: C.ink3, "stroke-width": 1.2, "stroke-dasharray": "2 2" })],
  ];
  for (const [label, sw] of swatches) {
    const tw = labelWidth(label) + 30;
    if (lx + tw > W - pad && lx > pad) { lx = pad; y += 18; }
    out.push(sw(lx, y - 10), text(lx + 18, y, label, { "font-size": TYPE.small, class: "fig-t-muted" }));
    lx += tw;
  }
  y += 26;

  // The plot of the adversary's share.
  const top = y, height = narrow ? 170 : 190;
  const ys = linear([0, 1], [top + height, top]);
  const left = titledLeft({ scale: ys, count: 5, format: (v) => pct(v) }, narrow ? 50 : 58), right = W - 12;
  const xs = linear([0, 0.5], [left, right]);
  out.push(axis({ scale: ys, orient: "left", at: left, span: [left, right], title: L.y, count: 5, format: (v) => pct(v) }));
  out.push(axis({ scale: xs, orient: "bottom", at: top + height, span: [top, top + height], title: L.x, count: 5, format: (v) => pct(v) }));
  const grid = Array.from({ length: 46 }, (_, i) => i / 100);
  out.push(el("path", { d: grid.map((a, i) => `${i ? "L" : "M"}${xs(a).toFixed(1)},${ys(a).toFixed(1)}`).join(""), fill: "none", stroke: C.ink3, "stroke-width": 1.4, "stroke-dasharray": "5 3" }));
  out.push(el("path", { d: grid.map((a, i) => `${i ? "L" : "M"}${xs(a).toFixed(1)},${ys(adversarialBound(a)).toFixed(1)}`).join(""), fill: "none", stroke: C.ink, "stroke-width": 1.8 }));
  const pts = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45].map((a) => [a, withholding(a, LONG, p.seed).adversarialShare] as const);
  out.push(g({}, ...pts.map(([a, v]) => el("circle", { cx: xs(a), cy: ys(v), r: 3.6, fill: C.paper, stroke: C.ink2, "stroke-width": 1.6 }))));
  out.push(el("line", { x1: xs(s.a), x2: xs(s.a), y1: top, y2: top + height, stroke: R.mark, "stroke-width": 1.5, "stroke-dasharray": "4 3" }));
  out.push(el("circle", { cx: xs(s.a), cy: ys(s.long.adversarialShare), r: 4.4, fill: R.mark, stroke: C.paper, "stroke-width": 1.4 }));
  y = top + height + 48;
  const lg2 = legend(pad, y, W - 2 * pad, [
    { kind: "dash", color: C.ink3, label: L.fair },
    { kind: "line", color: C.ink, label: L.bound },
    { kind: "ring", color: C.ink2, label: tpl(L.sim, { k: LONG }) },
  ]);
  out.push(lg2.svg);
  y += lg2.height + 8;
  for (const ln of wrapText(readout(p, lang, H), W - 2 * pad, TYPE.body)) { out.push(text(pad, y, ln, { "font-size": TYPE.body, fill: C.ink })); y += 18; }
  return svg(W, y, describe(st, lang), ...out);
}

export default defineFigure({
  name: "bz-quality",
  title: { en: "Chain quality when the adversary withholds blocks", zh: "对手扣住区块时链的质量" },
  labels,
  params,
  update: (p) => ({ ...(p as P), alpha: round2((p as P).alpha) }),
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  actions: [
    { label: { en: "Another run", zh: "换一组随机数" }, run: (p) => ({ ...(p as P), seed: ((p as P).seed % 999) + 1 }) },
  ],
  snapshots: {
    // A third of the hashing power: about half the chain.
    third: (p) => ({ ...p, alpha: 0.33 }),
  },
});
