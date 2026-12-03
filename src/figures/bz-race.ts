// The double-spending race (src/sim/bz-pow.ts). For an attacker with a share
// alpha of the hashing power, three curves over the number of blocks z the
// merchant waits: Nakamoto's success probability with his Poisson step, the
// same race without that step, and the plain catch-up probability from z behind.
// At alpha = 10% and 30% the values printed in his paper sit on his curve as
// rings. The vertical marker is the z the reader picked (a click on the plot,
// or the slider); the readout gives the three numbers there and the depth each
// curve needs to get below 0.1%.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { log as logScale, linear } from "bookkit/figures/lib/scale.ts";
import { axis, titledLeft } from "bookkit/figures/lib/axis.ts";
import { hitArea, legend } from "bookkit/figures/lib/plot.ts";
import { R } from "./lib/roles.ts";
import { attackerSuccess, blocksNeeded, catchUp, exactRace } from "../sim/bz-pow.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    x: "商家等待的区块数 z", y: "攻击者成功的概率",
    nak: "Nakamoto 的公式", exact: "不做泊松近似", catch: "从落后 z 块追平", printed: "原文印出的数值",
    at: "攻击者算力 {a}，等 z = {z} 块：Nakamoto 的公式 {n}，不做泊松近似 {e}，从落后 {z} 块追平 {c}。",
    need: "要把概率压到 0.1% 以下，Nakamoto 的公式要等 {zn} 块，不做泊松近似要等 {ze} 块。",
    describe: "{at}{need}",
  },
  en: {
    x: "blocks the merchant waits, z", y: "attacker's success probability",
    nak: "Nakamoto's formula", exact: "without the Poisson step", catch: "catch up from z blocks behind", printed: "values printed in the paper",
    at: "Attacker's share {a}, waiting z = {z} {z:block/blocks}: Nakamoto's formula {n}, without the Poisson step {e}, catching up from {z} {z:block/blocks} behind {c}.",
    need: "To get below 0.1%, Nakamoto's formula needs {zn} blocks, the race without the Poisson step {ze}.",
    describe: "{at} {need}",
  },
};

const params = {
  alpha: { kind: "range", label: { en: "Attacker's share α", zh: "攻击者的算力份额 α" }, min: 0.05, max: 0.4, default: 0.1, step: 0.01, percent: true },
  z: { kind: "range", label: { en: "Blocks waited z", zh: "等待的区块数 z" }, min: 0, max: 160, default: 5, step: 1 },
} as const;

type P = { alpha: number; z: number };

// Nakamoto's printed values (section 11), for the rings.
const PRINTED: Record<string, Array<[number, number]>> = {
  "0.1": [[0, 1], [1, 0.2045873], [2, 0.0509779], [3, 0.0131722], [4, 0.0034552], [5, 0.0009137], [6, 0.0002428], [7, 0.0000647], [8, 0.0000173], [9, 0.0000046], [10, 0.0000012]],
  "0.3": [[0, 1], [5, 0.1773523], [10, 0.0416605], [15, 0.0101008], [20, 0.0024804], [25, 0.0006132], [30, 0.0001522], [35, 0.0000379], [40, 0.0000095], [45, 0.0000024], [50, 0.0000006]],
};

const round2 = (a: number) => Math.round(a * 100) / 100;
const fmtP = (v: number) => (v < 5e-8 ? "< 0.0000001" : v.toFixed(7));
const pctA = (a: number) => `${Math.round(a * 100)}%`;

function xMax(alpha: number): number {
  const ze = blocksNeeded(exactRace, alpha) ?? 160;
  return Math.min(160, Math.max(10, Math.ceil((ze * 1.2) / 5) * 5));
}

function readout(p: P, lang: Lang) {
  const L = labels[lang];
  const a = round2(p.alpha);
  return {
    at: tpl(L.at, { a: pctA(a), z: p.z, n: fmtP(attackerSuccess(a, p.z)), e: fmtP(exactRace(a, p.z)), c: fmtP(catchUp(a, p.z)) }),
    need: tpl(L.need, { zn: blocksNeeded(attackerSuccess, a) ?? "-", ze: blocksNeeded(exactRace, a) ?? "-" }),
  };
}

function describe(st: State<P>, lang: Lang): string {
  const r = readout(st.p, lang);
  return tpl(labels[lang].describe, r);
}

function render(st: State<P>, lang: Lang): string {
  const p = st.p;
  const L = labels[lang];
  const a = round2(p.alpha);
  const W = st.w, narrow = W < 480;
  const zmax = xMax(a);
  const top = 14, height = narrow ? 190 : 220;
  const yDom: [number, number] = [1e-7, 1];
  const y = logScale(yDom, [top + height, top]);
  const yTicks = [1, 1e-2, 1e-4, 1e-6];
  const yFmt = (v: number) => (v === 1 ? "100%" : `${Number((v * 100).toPrecision(1))}%`);
  const left = titledLeft({ scale: y, ticks: yTicks, format: yFmt }, narrow ? 62 : 70), right = W - 12;
  const x = linear([0, zmax], [left, right]);
  const fr = { x, y, left, right, top, bottom: top + height, w: W };
  const out: string[] = [];
  out.push(el("clipPath", { id: `${st.uid}-clip` }, el("rect", { x: left, y: top - 2, width: right - left, height: height + 4 })));
  out.push(axis({ scale: y, orient: "left", at: left, span: [left, right], title: L.y, ticks: yTicks, format: yFmt }));
  out.push(axis({ scale: x, orient: "bottom", at: top + height, span: [top, top + height], title: L.x, count: narrow ? 4 : 6 }));
  const zs = Array.from({ length: zmax + 1 }, (_, z) => z);
  const path = (f: (a: number, z: number) => number) => zs.map((z, i) => `${i ? "L" : "M"}${x(z).toFixed(1)},${y(Math.max(f(a, z), 1e-9)).toFixed(1)}`).join("");
  // 0.1% line.
  out.push(el("line", { x1: left, x2: right, y1: y(1e-3), y2: y(1e-3), stroke: C.ink3, "stroke-width": 1.2, "stroke-dasharray": "2 3" }));
  out.push(text(right - 2, y(1e-3) - 5, "0.1%", { "font-size": TYPE.small, "text-anchor": "end", fill: C.ink2, class: "fig-t-halo" }));
  out.push(g({ "clip-path": `url(#${st.uid}-clip)` },
    el("path", { d: path(catchUp), fill: "none", stroke: C.ink3, "stroke-width": 1.4 }),
    el("path", { d: path(exactRace), fill: "none", stroke: R.b, "stroke-width": 2, "stroke-dasharray": "6 3" }),
    el("path", { d: path(attackerSuccess), fill: "none", stroke: R.a, "stroke-width": 2 }),
  ));
  const printed = PRINTED[String(a)];
  if (printed) for (const [z, v] of printed) if (z <= zmax) out.push(el("circle", { cx: x(z), cy: y(v), r: 4.2, fill: C.paper, stroke: C.ink, "stroke-width": 1.4 }));
  // The picked z.
  const zc = Math.min(p.z, zmax);
  out.push(el("line", { x1: x(zc), x2: x(zc), y1: top, y2: top + height, stroke: R.mark, "stroke-width": 1.5, "stroke-dasharray": "4 3" }));
  for (const [f, col] of [[attackerSuccess, R.a], [exactRace, R.b]] as const) {
    const v = f(a, zc);
    if (v >= yDom[0]) out.push(el("circle", { cx: x(zc), cy: y(v), r: 3.6, fill: col, stroke: C.paper, "stroke-width": 1.4 }));
  }
  out.push(hitArea(fr));
  // Legend and readout.
  let yy = top + height + 48;
  const items = [
    { kind: "line" as const, color: R.a, label: L.nak },
    { kind: "dash" as const, color: R.b, label: L.exact },
    { kind: "line" as const, color: C.ink3, label: L.catch, width: 1.4 },
    ...(printed ? [{ kind: "ring" as const, color: C.ink, label: L.printed }] : []),
  ];
  const lg = legend(left - (narrow ? 50 : 40), yy, W - left + (narrow ? 50 : 40) - 12, items);
  out.push(lg.svg);
  yy += lg.height + 8;
  const r = readout({ ...p, z: zc }, lang);
  for (const line of [r.at, r.need]) for (const ln of wrapText(line, W - 24, TYPE.body)) { out.push(text(12, yy, ln, { "font-size": TYPE.body, fill: C.ink })); yy += 18; }
  return svg(W, Math.max(yy, top + height + 48 + 36 + 8 + (narrow ? 7 : 3) * 18), describe({ ...st, p: { ...p, z: zc } }, lang), ...out);
}

export default defineFigure({
  name: "bz-race",
  title: { en: "How likely a double spend succeeds after z blocks", zh: "等 z 个区块之后，双花成功的概率" },
  labels,
  params,
  update: (p, key) => {
    const q = p as P;
    if (key === "alpha") return { ...q, alpha: round2(q.alpha), z: Math.min(q.z, xMax(round2(q.alpha))) };
    return { ...q, z: Math.min(q.z, xMax(round2(q.alpha))) };
  },
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  pointer(p, e) {
    if (e.phase !== "click" || e.target !== "plot" || !e.data) return null;
    const q = p as P;
    return { ...q, z: Math.max(0, Math.min(xMax(round2(q.alpha)), Math.round(e.data.x))) };
  },
  hint: { en: "Click the plot, or move \"Blocks waited z\", to read off the three probabilities.", zh: "点击图中任一处，或拖动“等待的区块数 z”，读出该处的三个概率。" },
  snapshots: {
    // Nakamoto's second table: alpha = 30%, z = 24 (his depth for 0.1%).
    thirty: (p) => ({ ...p, alpha: 0.3, z: 24 }),
  },
});
