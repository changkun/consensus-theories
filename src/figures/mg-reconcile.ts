// Deliberation and majority cycles: Dryzek and List's farm-subsidy orderings (the
// counts are the book's) on the left, one row per strict ordering of the three
// options with a dot per voter, and on the right the pairwise majorities as a
// triangle of arrows from winner to loser. Magenta has two jobs only: a valley on
// the agreed axis and a cycle. A Condorcet winner is framed in seal red on the
// decided tint, as Part II frames it (lib/marks.ts). The row a voter moves from has
// a solid ink frame and the row they move to one in the shared mark dash; a tie is
// an edge in the same dash; the
// frames carry no text, so the static render does not name controls it lacks. The
// reader moves one voter at a time between orderings, switches the agreed axis (the
// valley moves to another bloc), or lets every voter find their peak on it (the
// book's simplified model of deliberation that settles the dimension but not the
// answer). The move button stays visible; when the source row is empty, or source
// and target are the same, it does nothing and the readout says why. All numbers
// come from src/sim/mg-reconcile.ts and src/sim/voting.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { arrowMarker, el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { OPTIONS, R } from "./lib/roles.ts";
import { decidedFrame, MARK_DASH } from "./lib/marks.ts";
import { condorcetWinner, cycle, name, options, pairwise, parseProfile, voters, valleyOf, type Profile, type Ranking } from "../sim/voting.ts";
import { FARM, FARM_LABELS, ORDERINGS, counts, deliberate, moveVoter, proximity } from "../sim/mg-reconcile.ts";

type Lang = "en" | "zh";
const MAX_VOTERS = 15;
const AXES = ["ABC", "ACB", "BAC"] as const;

const labels = {
  zh: {
    orderings: "排序", voters: "人数", majorities: "两两多数",
    valley: "谷：{x}",
    cycle: "循环",
    beats: "{a} 以 {x}:{y} 胜 {b}",
    readCycle: "{n} 位投票者。{pairs}：多数关系成环，没有孔多塞赢家。",
    readWinner: "{n} 位投票者。{pairs}：{w} 是孔多塞赢家。",
    readAxis: "约定的轴 {axis} 上单峰的投票者：{k}/{n}。接近单峰的程度 S\u00a0=\u00a0{m}/{n}。",
    emptyFrom: "移出的排序 {r} 里已经没有投票者，按“移动一位投票者”不会改变什么；请另选一行。",
    sameRow: "移出和移入选的是同一个排序，按“移动一位投票者”不会改变什么。",
    legend: "A 补贴所有农场，B 只补贴家庭农场，C 不补贴。",
    sep: "，",
    describe: "{read} {axis} 各排序的人数：{rows}。",
    row: "{r} {c} 人",
  },
  en: {
    orderings: "Ranking", voters: "Voters", majorities: "Pairwise majorities",
    valley: "valley at {x}",
    cycle: "cycle",
    beats: "{a} beats {b} {x}:{y}",
    readCycle: "{n} voters. {pairs}: the majorities form a cycle, and there is no Condorcet winner.",
    readWinner: "{n} voters. {pairs}: {w} is the Condorcet winner.",
    readAxis: "Single-peaked on the agreed axis {axis}: {k}/{n}. Proximity to single-peakedness S\u00a0=\u00a0{m}/{n}.",
    emptyFrom: "The ranking {r} has no voters left to move; Move one voter does nothing until another row is chosen.",
    sameRow: "From ranking and To ranking are the same; Move one voter does nothing.",
    legend: "A: subsidies for all farms; B: family farms only; C: no subsidies.",
    sep: ", ",
    describe: "{read} {axis} Voters per ranking: {rows}.",
    row: "{r} {c}",
  },
};

const ordName = (r: Ranking) => r.map(name).join(" > ");
const axisOf = (s: string): Ranking => [...s].map((ch) => "ABC".indexOf(ch));
const axisName = (s: string) => [...s].join("–");

function checkProfile(v: string): string | undefined {
  try {
    const p = parseProfile(v);
    if (options(p) !== 3) return "three options";
    const n = voters(p);
    if (n < 1 || n > MAX_VOTERS) return `1 to ${MAX_VOTERS} voters`;
    return undefined;
  } catch (e) {
    return (e as Error).message;
  }
}

const orderingOptions = ORDERINGS.map((r, i) => ({ value: i, label: { en: ordName(r), zh: ordName(r) } }));

const params = {
  profile: { kind: "data", label: { en: "Rankings", zh: "排序" }, default: FARM, validate: checkProfile },
  from: { kind: "choice", label: { en: "From ranking", zh: "从这个排序移出一人" }, default: 1, control: "select", options: orderingOptions },
  to: { kind: "choice", label: { en: "To ranking", zh: "移入这个排序" }, default: 0, control: "select", options: orderingOptions },
  axis: {
    kind: "choice", label: { en: "Agreed axis", zh: "约定的轴" }, default: "ABC", control: "buttons",
    options: AXES.map((a) => ({ value: a, label: { en: axisName(a), zh: axisName(a) } })),
  },
} as const;

export type ReconcileParams = { profile: string; from: number; to: number; axis: string };

const prof = (p: ReconcileParams): Profile => parseProfile(p.profile);
const fmt = (p: Profile) => p.map((gr) => `${gr.count}:${gr.ranking.map(name).join("")}`).join(" ");

export const canMove = (p: ReconcileParams) => p.from !== p.to && counts(prof(p))[p.from] > 0;
export const move = (p: ReconcileParams): ReconcileParams => (canMove(p) ? { ...p, profile: fmt(moveVoter(prof(p), p.from, p.to)) } : p);
export const findPeaks = (p: ReconcileParams): ReconcileParams => ({ ...p, profile: fmt(deliberate(prof(p), axisOf(p.axis))) });

// What the readout says; also used by describe and the tests.
export interface ReconcileFacts {
  n: number;
  pr: number[][];
  cycle: [number, number, number] | null;
  winner: number | null;
  onAxis: number; // voters single-peaked on the agreed axis
  m: number; // the largest number single-peaked on one axis
  rows: number[];
}
export function facts(p: ReconcileParams): ReconcileFacts {
  const q = prof(p), ax = axisOf(p.axis);
  const rows = counts(q);
  return {
    n: voters(q), pr: pairwise(q), cycle: cycle(q), winner: condorcetWinner(q),
    onAxis: ORDERINGS.reduce((s, r, i) => s + (valleyOf(r, ax) === null ? rows[i] : 0), 0),
    m: proximity(q).m, rows,
  };
}

function pairsText(f: ReconcileFacts, L: typeof labels.zh): string {
  // The three pairwise results, winner first; around the cycle when there is one.
  const order: Array<[number, number]> = f.cycle ? [[f.cycle[0], f.cycle[1]], [f.cycle[1], f.cycle[2]], [f.cycle[2], f.cycle[0]]] : [[0, 1], [1, 2], [0, 2]];
  return order.map(([a, b]) => {
    const [w, l] = f.pr[a][b] >= f.pr[b][a] ? [a, b] : [b, a];
    return tpl(L.beats, { a: name(w), b: name(l), x: f.pr[w][l], y: f.pr[l][w] });
  }).join(L.sep);
}

function readout(p: ReconcileParams, lang: Lang): string[] {
  const L = labels[lang], f = facts(p);
  const first = f.winner === null
    ? tpl(L.readCycle, { n: f.n, pairs: pairsText(f, L) })
    : tpl(L.readWinner, { n: f.n, pairs: pairsText(f, L), w: name(f.winner) });
  const out = [first, tpl(L.readAxis, { axis: axisName(p.axis), k: f.onAxis, m: f.m, n: f.n })];
  if (p.from === p.to) out.push(L.sameRow);
  else if (f.rows[p.from] === 0) out.push(tpl(L.emptyFrom, { r: ordName(ORDERINGS[p.from]) }));
  return out;
}

function render(st: State<ReconcileParams>, lang: Lang): string {
  const p = st.p, L = labels[lang], f = facts(p), ax = axisOf(p.axis);
  const W = st.w, narrow = W < 480;
  const out: string[] = [];
  const mk = `${st.uid}-mg-arr`, mkMark = `${st.uid}-mg-arr-m`;
  out.push(el("defs", {}, arrowMarker(mk, C.ink2, 7), arrowMarker(mkMark, R.mark, 7)));

  // ---- Rows: one per ordering ----
  const rowH = 26, top = 34, x0 = 10;
  const chip = 18, chipGap = 7;
  const chipX = x0 + 6, dotsX = chipX + 3 * chip + 2 * chipGap + 12;
  const dotStep = narrow ? 10 : 11;
  const nMax = Math.max(9, ...f.rows);
  const countX = dotsX + nMax * dotStep + 4;
  const valleyX = countX + 20;
  const tableW = narrow ? W - 2 * x0 : Math.min(W * 0.6, valleyX + 92);
  out.push(text(chipX, top - 12, L.orderings, { "font-size": TYPE.small, class: "fig-t-muted" }));
  out.push(text(dotsX, top - 12, L.voters, { "font-size": TYPE.small, class: "fig-t-muted" }));
  ORDERINGS.forEach((r, i) => {
    const y = top + i * rowH, cy = y + rowH / 2;
    const isFrom = i === p.from, isTo = i === p.to && p.to !== p.from;
    out.push(el("rect", {
      x: x0 - 4, y: y + 1, width: tableW + 4, height: rowH - 2, rx: 4,
      fill: isFrom || isTo ? C.panel : "transparent", stroke: isFrom ? C.ink : isTo ? C.ink3 : "none",
      "stroke-width": isFrom ? 1.4 : 1, "stroke-dasharray": isTo ? MARK_DASH : "none", "data-fig-hit": `row:${i}`,
    }));
    r.forEach((o, k) => {
      const cx = chipX + k * (chip + chipGap);
      out.push(el("rect", { x: cx, y: cy - chip / 2, width: chip, height: chip, rx: 3, fill: OPTIONS[o], "fill-opacity": 0.16, stroke: OPTIONS[o], "stroke-width": 1.3 }));
      out.push(text(cx + chip / 2, cy + 4, name(o), { "font-size": TYPE.body, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));
      if (k < 2) out.push(text(cx + chip + chipGap / 2, cy + 4, "›", { "font-size": TYPE.body, "text-anchor": "middle", class: "fig-t-muted" }));
    });
    for (let k = 0; k < f.rows[i]; k++) out.push(el("circle", { cx: dotsX + k * dotStep + 4, cy, r: 3.8, fill: C.ink2 }));
    out.push(text(countX, cy + 4, f.rows[i], { "font-size": TYPE.body, fill: f.rows[i] ? C.ink : C.ink3, class: "fig-t-num" }));
    const v = valleyOf(r, ax);
    if (v !== null && f.rows[i] > 0) out.push(text(valleyX, cy + 4, tpl(L.valley, { x: name(v) }), { "font-size": TYPE.small, fill: R.mark, class: "fig-t-strong" }));
  });
  const tableBottom = top + 6 * rowH;

  // ---- Triangle of pairwise majorities ----
  const rad = narrow ? 52 : 58;
  const tcx = narrow ? W / 2 : (tableW + 10 + W) / 2;
  const tTop = narrow ? tableBottom + 30 : top + 4;
  const tcy = tTop + rad + 14;
  out.push(text(tcx, tTop - 4, L.majorities, { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted" }));
  // A at bottom left, B at the top, C at bottom right: the default axis reads left to right.
  const pos: Array<[number, number]> = [[tcx - rad, tcy + rad * 0.55], [tcx, tcy - rad * 0.6], [tcx + rad, tcy + rad * 0.55]];
  const nodeR = 14;
  const onCycle = (a: number, b: number) => f.cycle !== null && [0, 1, 2].some((k) => f.cycle![k] === a && f.cycle![(k + 1) % 3] === b);
  const gx = (pos[0][0] + pos[1][0] + pos[2][0]) / 3, gy = (pos[0][1] + pos[1][1] + pos[2][1]) / 3;
  for (const [a, b] of [[0, 1], [1, 2], [0, 2]] as const) {
    const [w, l] = f.pr[a][b] > f.pr[b][a] ? [a, b] : f.pr[b][a] > f.pr[a][b] ? [b, a] : [-1, -1];
    const [p1, p2] = w < 0 ? [pos[a], pos[b]] : [pos[w], pos[l]];
    const dx = p2[0] - p1[0], dy = p2[1] - p1[1], len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len, s = nodeR + 3;
    const mark = w >= 0 && onCycle(w, l);
    out.push(el("line", {
      x1: p1[0] + ux * s, y1: p1[1] + uy * s, x2: p2[0] - ux * (s + 2), y2: p2[1] - uy * (s + 2),
      stroke: mark ? R.mark : C.ink2, "stroke-width": mark ? 2.2 : 1.6, "stroke-dasharray": w < 0 ? MARK_DASH : "none",
      "marker-end": w < 0 ? undefined : `url(#${mark ? mkMark : mk})`,
    }));
    // The margin, outside the triangle next to the edge's midpoint.
    const mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
    const ox = mx - gx, oy = my - gy, ol = Math.hypot(ox, oy) || 1;
    const lx = mx + (ox / ol) * 16, ly = my + (oy / ol) * 16 + 4;
    const lbl = w < 0 ? `${f.pr[a][b]}:${f.pr[b][a]}` : `${f.pr[w][l]}:${f.pr[l][w]}`;
    out.push(text(lx, ly, lbl, { "font-size": TYPE.small, "text-anchor": "middle", fill: mark ? R.mark : C.ink2, class: "fig-t-num fig-t-halo" }));
  }
  [0, 1, 2].forEach((o) => {
    const [x, y] = pos[o];
    // The Condorcet winner is framed like every chosen outcome, behind its node.
    if (o === f.winner) out.push(decidedFrame(x - nodeR - 5, y - nodeR - 5, 2 * nodeR + 10, 2 * nodeR + 10, 7));
    out.push(el("circle", { cx: x, cy: y, r: nodeR, fill: C.paper }));
    out.push(el("circle", { cx: x, cy: y, r: nodeR, fill: OPTIONS[o], "fill-opacity": 0.16, stroke: OPTIONS[o], "stroke-width": 1.5 }));
    out.push(text(x, y + 4.5, name(o), { "font-size": TYPE.label, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));
  });
  if (f.cycle) out.push(text(gx, gy + 6, L.cycle, { "font-size": TYPE.small, "text-anchor": "middle", fill: R.mark, class: "fig-t-strong" }));
  const triBottom = tcy + rad * 0.55 + nodeR + 10;

  // ---- Readout ----
  let y = Math.max(tableBottom, triBottom) + 20;
  // The readout in ink, the key to the letters in ink2: every line of the key, when it wraps.
  const lines = [...readout(p, lang).map((s) => ({ s, fill: C.ink })), { s: L.legend, fill: C.ink2 }]
    .flatMap(({ s, fill }) => wrapText(s, W - 24, 12).map((ln) => ({ ln, fill })));
  lines.forEach(({ ln, fill }, i) => out.push(text(12, y + i * 17, ln, { "font-size": 12, fill })));
  y += lines.length * 17;
  return svg(W, y, describe(st, lang), g({}, ...out));
}

function describe(st: State<ReconcileParams>, lang: Lang): string {
  const p = st.p, L = labels[lang], f = facts(p);
  const [read, axis, ...rest] = readout(p, lang);
  const rows = ORDERINGS.flatMap((r, i) => (f.rows[i] ? [tpl(L.row, { r: r.map(name).join(""), c: f.rows[i] })] : [])).join(L.sep);
  return [tpl(L.describe, { read, axis, rows }), ...rest].join(" ");
}

export default defineFigure({
  name: "mg-reconcile",
  title: { en: "Finding one's peak and the majority cycle", zh: "找到自己的峰与多数循环" },
  labels,
  params,
  render: (st, lang) => render(st as State<ReconcileParams>, lang),
  describe: (st, lang) => describe(st as State<ReconcileParams>, lang),
  pointer(p, e) {
    if (e.phase !== "click" || !e.target?.startsWith("row:")) return null;
    return { ...(p as ReconcileParams), from: Number(e.target.slice(4)) };
  },
  actions: [
    { label: { en: "Move one voter", zh: "移动一位投票者" }, primary: true, run: (p) => move(p as ReconcileParams) },
    { label: { en: "Everyone finds their peak on the axis", zh: "每个人沿约定的轴找到自己的峰" }, run: (p) => findPeaks(p as ReconcileParams) },
  ],
  // The states the text quotes: the cycle, one and two agribusiness voters moved to
  // A > B > C, the two other axes before anyone moves (the valley lands on another
  // bloc), and everyone finding their peak on each of the three axes.
  snapshots: {
    "cycle": (p) => ({ ...(p as ReconcileParams) }),
    "one-moved": (p) => move(p as ReconcileParams),
    "two-moved": (p) => move(move(p as ReconcileParams)),
    "axis-acb": (p) => ({ ...(p as ReconcileParams), axis: "ACB" }),
    "axis-bac": (p) => ({ ...(p as ReconcileParams), axis: "BAC" }),
    "peaks-abc": (p) => findPeaks(p as ReconcileParams),
    "peaks-acb": (p) => findPeaks({ ...(p as ReconcileParams), axis: "ACB" }),
    "peaks-bac": (p) => findPeaks({ ...(p as ReconcileParams), axis: "BAC" }),
  },
  hint: {
    en: "Pick a ranking to move a voter from (or click its row) and one to move them to, then press Move one voter. The axis buttons switch the agreed axis; the second button lets every voter find their peak on it; Reset returns to the starting profile.",
    zh: "选一个移出的排序（也可以点击那一行）和一个移入的排序，再按“移动一位投票者”。“约定的轴”的按钮换一条轴；第二个按钮让每位投票者沿约定的轴找到自己的峰；“重置”回到初始的组合。",
  },
});
