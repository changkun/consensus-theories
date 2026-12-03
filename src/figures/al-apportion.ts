// Largest remainders against two divisor methods on Balinski and Young's six-state
// example. Each row is a state: a band marks its quota rounded down and up, a thin
// line its exact quota, and three markers the seats each method gives. The reader
// moves the house size; a state that holds fewer seats than at one seat less is
// ringed in magenta with a downward arrow (the Alabama paradox), and a seat count
// outside the quota band is drawn hollow. "Next paradox" jumps to the next house
// size at which largest remainders takes a seat away. Every number comes from
// src/sim/apportionment.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { BY_POP, alabama, apportion, quota, quotaViolations } from "../sim/apportionment.ts";

type Lang = "en" | "zh";
const H_MIN = 6, H_MAX = 60;
type Shown = "hamilton" | "jefferson" | "webster";
export const METHODS: Shown[] = ["hamilton", "jefferson", "webster"];

const labels = {
  zh: {
    state: "州 {i}", seats: "席位", quota: "配额",
    hamilton: "最大余额法", jefferson: "Jefferson", webster: "Webster",
    house: "总席位 {h}",
    lost: "{m}：州 {i} 从 {a} 席降到 {b} 席",
    paradox: "比 {h} 席时少了一席：阿拉巴马悖论",
    outside: "空心：越出配额（{list}）",
    within: "三种方法都在配额之内",
    none: "与 {h} 席时相比，没有州少了席位",
    legendBand: "方框：配额的上下取整",
    sep: "、",
    describe: "总席位 {h}。配额 {q}。最大余额法 {ham}；Jefferson {jef}；Webster {web}。{par}{out}",
    descPar: "与 {h} 席时相比，{list}。",
    descOut: "越出配额的有：{list}。",
    descWithin: "三种方法都在配额之内。",
    item: "{m}{sp}的州 {i}",
  },
  en: {
    state: "State {i}", seats: "seats", quota: "quota",
    hamilton: "Largest remainder", jefferson: "Jefferson", webster: "Webster",
    house: "House size {h}",
    lost: "{m}: state {i} drops from {a} to {b}",
    paradox: "one seat fewer than with {h} seats: the Alabama paradox",
    outside: "hollow: outside the quota ({list})",
    within: "all three methods stay within the quota",
    none: "no state has fewer seats than with {h} seats",
    legendBand: "box: quota rounded down and up",
    sep: ", ",
    describe: "House size {h}. Quotas {q}. Largest remainder {ham}; Jefferson {jef}; Webster {web}. {par}{out}",
    descPar: "Compared with {h} seats, {list}. ",
    descOut: "Outside the quota: {list}.",
    descWithin: "All three methods stay within the quota.",
    item: "state {i} under {m}",
  },
};

const params = {
  h: {
    kind: "range", label: { en: "House size", zh: "总席位" }, min: H_MIN, max: H_MAX, step: 1, default: 36,
    marks: [{ value: 36, label: { en: "36", zh: "36" } }, { value: 38, label: { en: "38", zh: "38" } }],
  },
} as const;

export type ApportionParams = { h: number };

const clampH = (h: number) => Math.max(H_MIN, Math.min(H_MAX, Math.round(Number(h) || 36)));

export interface ApportionFacts {
  h: number;
  quotas: number[];
  seats: Record<Shown, number[]>;
  lost: Array<{ method: Shown; state: number; before: number; after: number }>;
  outside: Array<{ method: Shown; state: number }>;
}

export function facts(p: ApportionParams): ApportionFacts {
  const h = clampH(p.h);
  const seats = Object.fromEntries(METHODS.map((m) => [m, apportion(m, BY_POP, h).seats])) as Record<Shown, number[]>;
  const lost: ApportionFacts["lost"] = [];
  if (h > H_MIN) for (const m of METHODS) for (const x of alabama(m, BY_POP, h - 1, h)) lost.push({ method: m, state: x.state, before: x.before, after: x.after });
  const outside = METHODS.flatMap((m) => quotaViolations(BY_POP, h, seats[m]).map((v) => ({ method: m, state: v.state })));
  return { h, quotas: quota(BY_POP, h).map((q) => q.value), seats, lost, outside };
}

// The next house size above h at which largest remainders takes a seat away, wrapping.
export function nextParadox(h: number): number {
  const hits = alabama("hamilton", BY_POP, H_MIN, H_MAX).map((x) => x.h + 1);
  return hits.find((x) => x > h) ?? hits[0] ?? h;
}

function describe(st: State<ApportionParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const f = facts(st.p);
  const sep = L.sep;
  const mName = (m: Shown) => L[m];
  const par = f.lost.length ? tpl(L.descPar, { h: f.h - 1, list: f.lost.map((x) => tpl(L.lost, { m: mName(x.method), i: x.state + 1, a: x.before, b: x.after })).join(sep) }) : "";
  const out = f.outside.length ? tpl(L.descOut, { list: f.outside.map((x) => tpl(L.item, { m: mName(x.method), sp: /[A-Za-z]$/.test(mName(x.method)) ? " " : "", i: x.state + 1 })).join(sep) }) : L.descWithin;
  return tpl(L.describe, {
    h: f.h, q: f.quotas.map((q) => q.toFixed(3)).join(sep),
    ham: f.seats.hamilton.join(sep), jef: f.seats.jefferson.join(sep), web: f.seats.webster.join(sep), par, out,
  }).trim();
}

// The methods are not options, so they take no option color: all three are ink,
// told apart by shape (circle, square, triangle) and by their row within a state.
const COLOR: Record<string, string> = { hamilton: C.ink, jefferson: C.ink, webster: C.ink };

function marker(m: Shown, x: number, y: number, hollow: boolean): string {
  const col = COLOR[m];
  const fill = hollow ? C.paper : col, sw = hollow ? 1.8 : 1;
  if (m === "hamilton") return el("circle", { cx: x, cy: y, r: 4.5, fill, stroke: col, "stroke-width": sw });
  if (m === "jefferson") return el("rect", { x: x - 4.2, y: y - 4.2, width: 8.4, height: 8.4, fill, stroke: col, "stroke-width": sw });
  return el("path", { d: `M${x} ${y - 5.2} L${x + 5} ${y + 3.8} L${x - 5} ${y + 3.8} Z`, fill, stroke: col, "stroke-width": sw });
}

function render(st: State<ApportionParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const f = facts(st.p);
  const W = st.w, narrow = W < 480;
  const pad = narrow ? 10 : 20;
  const out: string[] = [];
  const labW = narrow ? 40 : 92, numW = narrow ? 72 : 120;
  const ax0 = pad + labW, ax1 = W - pad - numW - 8;
  const maxSeat = Math.max(...METHODS.flatMap((m) => f.seats[m]), ...f.quotas.map(Math.ceil)) + 1;
  const sx = (a: number) => ax0 + ((ax1 - ax0) * a) / maxSeat;
  const rowH = 34;
  let y = 16;

  // Header: house size, and the method columns of the number table, headed by the
  // same marker the method has on the axis (the legend below names them).
  out.push(text(pad, y, tpl(L.house, { h: f.h }), { "font-size": TYPE.title, fill: C.ink, class: "fig-t-strong" }));
  const colX = (j: number) => ax1 + 8 + (numW / 3) * (j + 0.5);
  METHODS.forEach((m, j) => out.push(marker(m, colX(j), y + 10, false)));
  y += 18;

  // Seat axis: a title in the label column, then the ticks.
  out.push(text(pad, y - 3, L.seats, { "font-size": TYPE.small, fill: C.ink3 }));
  const step = maxSeat > 12 ? 5 : maxSeat > 6 ? 2 : 1;
  for (let a = 0; a <= maxSeat; a += step) {
    out.push(el("line", { x1: sx(a), y1: y, x2: sx(a), y2: y + rowH * BY_POP.length, stroke: C.grid, "stroke-width": 1 }));
    out.push(text(sx(a), y - 3, String(a), { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink3, class: "fig-t-num" }));
  }
  y += 4;
  const lostKey = new Set(f.lost.map((x) => `${x.method}:${x.state}`));
  const outKey = new Set(f.outside.map((x) => `${x.method}:${x.state}`));
  BY_POP.forEach((pop, i) => {
    const top = y + rowH * i, mid = top + rowH / 2;
    out.push(text(pad, mid - (narrow ? 0 : 3), tpl(L.state, { i: i + 1 }), { "font-size": TYPE.label, fill: C.ink }));
    if (!narrow) out.push(text(pad, mid + 11, pop.toLocaleString("en-US"), { "font-size": TYPE.small, fill: C.ink3, class: "fig-t-num" }));
    // Quota band [floor, ceil] and the exact quota.
    const q = f.quotas[i];
    out.push(el("rect", { x: sx(Math.floor(q)), y: top + 5, width: Math.max(2, sx(Math.ceil(q)) - sx(Math.floor(q))), height: rowH - 10, rx: 3, fill: C.panel, stroke: C.rule, "stroke-width": 0.8 }));
    out.push(el("line", { x1: sx(q), y1: top + 3, x2: sx(q), y2: top + rowH - 3, stroke: C.ink2, "stroke-width": 1.2 }));
    METHODS.forEach((m, j) => {
      const a = f.seats[m][i];
      const my = top + 9 + j * 8;
      const key = `${m}:${i}`;
      out.push(marker(m, sx(a), my, outKey.has(key)));
      if (lostKey.has(key)) {
        out.push(el("circle", { cx: sx(a), cy: my, r: 8, fill: "none", stroke: R.mark, "stroke-width": 1.8 }));
        out.push(el("path", { d: `M${sx(a) + 11} ${my - 5} l0 9 m-3 -3 l3 3 l3 -3`, fill: "none", stroke: R.mark, "stroke-width": 1.6 }));
      }
      const nx = colX(j);
      out.push(text(nx, mid + 4, String(a), {
        "font-size": TYPE.label, "text-anchor": "middle", fill: lostKey.has(key) ? R.mark : C.ink, class: lostKey.has(key) ? "fig-t-strong fig-t-num" : "fig-t-num",
      }));
    });
    out.push(el("line", { x1: pad, y1: top + rowH, x2: W - pad, y2: top + rowH, stroke: C.grid, "stroke-width": 0.6 }));
  });
  y += rowH * BY_POP.length + 18;

  // Notes: the paradox, the quota, the legend.
  const notes: Array<{ s: string; strong: boolean; color: string }> = [];
  if (f.lost.length) {
    for (const x of f.lost) notes.push({ s: tpl(L.lost, { m: L[x.method], i: x.state + 1, a: x.before, b: x.after }), strong: true, color: R.mark });
    notes.push({ s: tpl(L.paradox, { h: f.h - 1 }), strong: false, color: C.ink2 });
  } else if (f.h > H_MIN) notes.push({ s: tpl(L.none, { h: f.h - 1 }), strong: false, color: C.ink2 });
  notes.push({
    s: f.outside.length ? tpl(L.outside, { list: f.outside.map((x) => tpl(L.item, { m: L[x.method], sp: /[A-Za-z]$/.test(L[x.method]) ? " " : "", i: x.state + 1 })).join(L.sep) }) : L.within,
    strong: false, color: C.ink2,
  });
  notes.push({ s: L.legendBand, strong: false, color: C.ink3 });
  for (const n of notes) {
    for (const line of wrapText(n.s, W - 2 * pad, n.strong ? TYPE.label : TYPE.small)) {
      out.push(text(pad, y, line, { "font-size": n.strong ? TYPE.label : TYPE.small, fill: n.color, class: n.strong ? "fig-t-strong" : "" }));
      y += n.strong ? 17 : 15;
    }
  }
  // Method legend.
  y += 4;
  let lx = pad;
  for (const m of METHODS) {
    out.push(marker(m, lx + 5, y - 4, false));
    out.push(text(lx + 14, y, L[m], { "font-size": TYPE.small, fill: C.ink }));
    lx += 28 + [...L[m]].reduce((s, ch) => s + (/[　-鿿＀-￯]/.test(ch) ? 12 : 6.5), 0);
  }
  return svg(W, y + 10, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "al-apportion",
  title: { en: "Apportionment on six states", zh: "六个州的议席分配" },
  labels,
  params,
  render: (st, lang) => render(st as State<ApportionParams>, lang),
  describe: (st, lang) => describe(st as State<ApportionParams>, lang),
  actions: [
    { label: { en: "Next paradox", zh: "下一次悖论" }, primary: true, run: (p) => ({ ...p, h: nextParadox(clampH((p as ApportionParams).h)) }) },
  ],
  snapshots: {
    paradox: (p) => ({ ...p, h: 38 }),
  },
  hint: {
    en: "Move the house size, or jump to the next house size at which the largest remainder method takes a seat away.",
    zh: "拖动总席位；也可以跳到最大余额法下一次让某个州少一席的总席位。",
  },
});
