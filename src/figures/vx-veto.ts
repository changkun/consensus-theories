// Veto players in a plane (src/sim/veto.ts): three to five ideal points (ink dots
// numbered 1 to 5), the status quo (a square the reader drags, clicks, or sets with two
// sliders, its label placed clear of the players' dots and numbers), each player's indifference circle through the status quo (thin dotted), the
// players' convex hull (chapter 10's Pareto set, an outline in the shared mark dash),
// and the winsets: the points every player prefers to the status quo (unanimity: ink
// hatching with a solid ink edge) and the points a majority prefers (majority: a pale
// grey fill). The two rules are not options, so they differ in pattern, not in an
// option colour. When the unanimity winset is not empty, a magenta
// ring marks the point of the hull nearest to the status quo, which every player
// prefers (the chapter's theorem); it is a pointer, not data. Nothing here is decided,
// so nothing is seal red. The axes carry ticks at 0, 2, ..., 10 so the example's
// coordinates can be read off. The readout gives both areas, including any part of a
// winset beyond the frame. Under unanimity every member is a veto player; under majority
// no single one is, so the menu says "members".

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, hatch, labelWidth, linePath, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { memo } from "bookkit/figures/lib/random.ts";
import { R } from "./lib/roles.ts";
import { DOT_DASH, MARK_DASH } from "./lib/marks.ts";
import {
  NAMES, PLAYERS, STATUS_QUO, area, inHull, majorityQuota, nearestInHull, paretoSet, quotaArea, quotaSets,
  unanimitySet, type Pt,
} from "../sim/veto.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    status: "现状", unan: "一致同意下的胜集", maj: "多数规则下的胜集", hull: "凸包（帕累托集合）", circle: "经过现状的无差异圆", near: "凸包中离现状最近的点",
    describe: "{who}，现状在 ({x}, {y})。{u}{m}",
    who3: "三位成员 1、2、3", who4: "四位成员 1、2、3、4", who5: "五位成员 1 至 5",
    uYes: "一致同意下的胜集面积{a}。", uNo: "现状在凸包内，一致同意下的胜集是空的。",
    mYes: "多数规则（{n} 人中至少 {k} 人）下的胜集面积{a}。", mNo: "多数规则（{n} 人中至少 {k} 人）下的胜集是空的。",
  },
  en: {
    status: "status quo", unan: "winset under unanimity", maj: "winset under majority rule", hull: "convex hull (Pareto set)", circle: "indifference circle through the status quo", near: "point of the hull nearest the status quo",
    describe: "{who}, status quo at ({x}, {y}). {u} {m}",
    who3: "Three members 1, 2, 3", who4: "Four members 1, 2, 3, 4", who5: "Five members 1 to 5",
    uYes: "The winset under unanimity has area {a}.", uNo: "The status quo lies in the hull, so the winset under unanimity is empty.",
    mYes: "Under majority rule (at least {k} of {n}), the winset has area {a}.", mNo: "Under majority rule (at least {k} of {n}), the winset is empty.",
  },
};

const params = {
  players: {
    kind: "choice", label: { en: "Members", zh: "成员" }, default: "3", control: "select",
    options: [
      { value: "3", label: { en: "three: 1, 2, 3", zh: "三位：1、2、3" } },
      { value: "4", label: { en: "four: add 4, inside the triangle", zh: "四位：加上三角形内的 4" } },
      { value: "5", label: { en: "five: also add 5, outside it", zh: "五位：再加上三角形外的 5" } },
    ],
  },
  show: {
    kind: "choice", label: { en: "Winsets shown", zh: "显示的胜集" }, default: "both", control: "select",
    options: [
      { value: "both", label: { en: "unanimity and majority rule", zh: "一致同意和多数规则" } },
      { value: "unanimity", label: { en: "unanimity only", zh: "只显示一致同意" } },
      { value: "majority", label: { en: "majority rule only", zh: "只显示多数规则" } },
    ],
  },
  x: { kind: "range", label: { en: "Status quo, first coordinate", zh: "现状的横坐标" }, min: 0, max: 10, step: 0.1, default: STATUS_QUO[0] },
  y: { kind: "range", label: { en: "Status quo, second coordinate", zh: "现状的纵坐标" }, min: 0, max: 10, step: 0.1, default: STATUS_QUO[1] },
} as const;

export type VxVetoParams = { players: string; show: string; x: number; y: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const snap = (v: number) => clamp(Math.round(Number(v) * 10) / 10, 0, 10);
const countOf = (p: VxVetoParams) => (p.players === "4" ? 4 : p.players === "5" ? 5 : 3);
const sq = (p: VxVetoParams): Pt => [snap(p.x), snap(p.y)];
// An area to one decimal ("about 11.7"), or "under 0.1" when it is not empty but would round to 0.0.
const small = (a: number, lang: Lang) =>
  a < 0.05 ? (lang === "zh" ? "不到 0.1" : "under 0.1") : `${lang === "zh" ? "约 " : "about "}${a.toFixed(1)}`;
type Box = { x0: number; x1: number; y0: number; y1: number };
// The box a text label occupies, from the shared width estimate.
function boxAt(x: number, y: number, s: string, anchor: "start" | "end", size: number): Box {
  const w = (labelWidth(s) * size) / 12, x0 = anchor === "end" ? x - w : x;
  return { x0, x1: x0 + w, y0: y - size * 0.85, y1: y + size * 0.2 };
}
const meets = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const num = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(1));

// Areas with 360-gons for the discs (the text's numbers, computed with 720-gons by the
// tests, agree to the digit shown).
export const areas = memo((n: number, x: number, y: number) => {
  const P = PLAYERS.slice(0, n), q: Pt = [x, y];
  return { u: area(unanimitySet(P, q, 360)), m: quotaArea(P, q, majorityQuota(n), 360) };
}, 64);
const shapes = memo((n: number, x: number, y: number) => {
  const P = PLAYERS.slice(0, n), q: Pt = [x, y];
  return { U: unanimitySet(P, q, 240), M: quotaSets(P, q, majorityQuota(n), 240) };
}, 16);

function sentences(p: VxVetoParams, lang: Lang) {
  const L = labels[lang] ?? labels.en, n = countOf(p), [x, y] = sq(p), a = areas(n, x, y), k = majorityQuota(n);
  const empty = inHull(PLAYERS.slice(0, n), [x, y]) || a.u < 1e-9;
  return {
    who: n === 3 ? L.who3 : n === 4 ? L.who4 : L.who5,
    u: empty ? L.uNo : tpl(L.uYes, { a: small(a.u, lang) }),
    m: a.m < 1e-9 ? tpl(L.mNo, { n, k }) : tpl(L.mYes, { n, k, a: small(a.m, lang) }),
    x: num(x), y: num(y),
  };
}

function describe(st: State<VxVetoParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  return tpl(L.describe, sentences(st.p, lang));
}

function render(st: State<VxVetoParams>, lang: Lang): string {
  const p = st.p, L = labels[lang] ?? labels.en, W = st.w, narrow = W < 480;
  const n = countOf(p), P = PLAYERS.slice(0, n), q = sq(p);
  // Room on the left and below the plane for the tick labels.
  const pad = 22, size = Math.min(W - 24 - pad, narrow ? 306 : 400);
  const left = (W - size + pad) / 2, top = 8, lo = -0.5, hi = 10.5;
  const X = (v: number) => left + ((v - lo) / (hi - lo)) * size;
  const Y = (v: number) => top + size - ((v - lo) / (hi - lo)) * size;
  const per = size / (hi - lo);
  const poly = (Q: Array<readonly [number, number]>) => linePath(Q.map((z) => [X(z[0]), Y(z[1])] as [number, number])) + "Z";
  const pat = `${st.uid}-vx-unan`, cid = `${st.uid}-vx-clip`;
  const out: string[] = [el("defs", {}, hatch(pat, C.ink2, 5, 1.4), el("clipPath", { id: cid }, el("rect", { x: left, y: top, width: size, height: size })))];
  out.push(el("rect", { x: left, y: top, width: size, height: size, fill: "none", stroke: C.rule }));
  for (let v = 0; v <= 10; v += 2) {
    out.push(el("line", { x1: X(v), x2: X(v), y1: top, y2: top + size, stroke: C.grid, "stroke-width": 0.8 }));
    out.push(el("line", { x1: left, x2: left + size, y1: Y(v), y2: Y(v), stroke: C.grid, "stroke-width": 0.8 }));
    out.push(text(X(v), top + size + 14, String(v), { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted" }));
    out.push(text(left - 5, Y(v) + 4, String(v), { "font-size": TYPE.small, "text-anchor": "end", class: "fig-t-muted" }));
  }
  const sh = shapes(n, q[0], q[1]);
  const body: string[] = [];
  // Majority winset: the union of the coalitions' sets, filled at group opacity so that
  // overlaps do not darken.
  if (p.show !== "unanimity" && sh.M.length) body.push(g({ class: "vx-maj", opacity: 0.32 }, ...sh.M.map((Q) => el("path", { d: poly(Q), fill: C.ink3, stroke: C.ink3, "stroke-width": 0.6 }))));
  // Indifference circles through the status quo.
  for (const a of P) {
    const r = Math.hypot(a[0] - q[0], a[1] - q[1]) * per;
    body.push(el("circle", { cx: X(a[0]), cy: Y(a[1]), r, fill: "none", stroke: C.ink3, "stroke-width": 0.9, "stroke-dasharray": DOT_DASH }));
  }
  // Unanimity winset.
  if (p.show !== "majority" && sh.U.length >= 3) body.push(el("path", { class: "vx-unan", d: poly(sh.U), fill: `url(#${pat})`, stroke: C.ink, "stroke-width": 1.8 }));
  out.push(el("g", { "clip-path": `url(#${cid})` }, ...body));
  // The Pareto set.
  const H = paretoSet(P);
  out.push(el("path", { class: "vx-hull", d: poly(H), fill: "none", stroke: C.ink2, "stroke-width": 1.2, "stroke-dasharray": MARK_DASH }));
  // The nearest point of the hull, when the unanimity winset is not empty.
  if (p.show !== "majority" && !inHull(P, q)) {
    const z = nearestInHull(P, q);
    out.push(el("line", { x1: X(q[0]), y1: Y(q[1]), x2: X(z[0]), y2: Y(z[1]), stroke: R.mark, "stroke-width": 1.2, "stroke-dasharray": DOT_DASH }));
    out.push(el("circle", { class: "vx-near", cx: X(z[0]), cy: Y(z[1]), r: 5, fill: C.paper, stroke: R.mark, "stroke-width": 2 }));
  }
  // Players: a dot and its number below right.
  const taken: Box[] = [];
  P.forEach((a, i) => {
    out.push(el("circle", { cx: X(a[0]), cy: Y(a[1]), r: 4.5, fill: C.ink, stroke: C.paper, "stroke-width": 1.5 }));
    out.push(text(X(a[0]) + 7, Y(a[1]) + 14, NAMES[i], { "font-size": TYPE.label, class: "fig-t-strong fig-t-halo" }));
    taken.push({ x0: X(a[0]) - 6, x1: X(a[0]) + 6, y0: Y(a[1]) - 6, y1: Y(a[1]) + 6 });
    taken.push(boxAt(X(a[0]) + 7, Y(a[1]) + 14, NAMES[i], "start", TYPE.label));
  });
  if (p.show !== "majority" && !inHull(P, q)) {
    const z = nearestInHull(P, q);
    taken.push({ x0: X(z[0]) - 6, x1: X(z[0]) + 6, y0: Y(z[1]) - 6, y1: Y(z[1]) + 6 });
  }
  // Status quo, its label on the first side clear of the players' dots and numbers and
  // inside the plane.
  out.push(el("rect", { class: "vx-sq", x: X(q[0]) - 5, y: Y(q[1]) - 5, width: 10, height: 10, fill: C.paper, stroke: C.ink, "stroke-width": 1.8 }));
  const cands: Array<[number, number, "start" | "end"]> = [[9, -8, "start"], [-9, -8, "end"], [9, 18, "start"], [-9, 18, "end"]];
  const frameBox = { x0: left, x1: left + size, y0: top, y1: top + size };
  const fits = (b: Box) => b.x0 >= frameBox.x0 && b.x1 <= frameBox.x1 && b.y0 >= frameBox.y0 && b.y1 <= frameBox.y1;
  const [dx, dy, anchor] = cands.find(([dx, dy, an]) => {
    const b = boxAt(X(q[0]) + dx, Y(q[1]) + dy, L.status, an, TYPE.small);
    return fits(b) && !taken.some((t) => meets(b, t));
  }) ?? cands.find(([dx, dy, an]) => fits(boxAt(X(q[0]) + dx, Y(q[1]) + dy, L.status, an, TYPE.small))) ?? cands[0];
  out.push(text(X(q[0]) + dx, Y(q[1]) + dy, L.status, { "font-size": TYPE.small, "text-anchor": anchor, class: "fig-t-halo" }));
  const map = [left, left + size, lo, hi, top + size, top, lo, hi].join(",");
  out.push(el("rect", { x: left, y: top, width: size, height: size, fill: "transparent", "data-fig-hit": "plot", "data-fig-map": map }));
  // Legend, drawn as the plane draws each thing.
  let y = top + size + 38;
  const items: Array<[string, string]> = [];
  if (p.show !== "majority") items.push([el("rect", { x: 0, y: -9, width: 18, height: 12, fill: `url(#${pat})`, stroke: C.ink, "stroke-width": 1.4 }), L.unan]);
  if (p.show !== "unanimity") items.push([el("rect", { x: 0, y: -9, width: 18, height: 12, fill: C.ink3, opacity: 0.4, stroke: C.ink3, "stroke-width": 0.8 }), L.maj]);
  items.push([el("rect", { x: 1, y: -8, width: 16, height: 10, fill: "none", stroke: C.ink2, "stroke-width": 1.2, "stroke-dasharray": MARK_DASH }), L.hull]);
  items.push([el("circle", { cx: 9, cy: -3, r: 6, fill: "none", stroke: C.ink3, "stroke-width": 0.9, "stroke-dasharray": DOT_DASH }), L.circle]);
  if (p.show !== "majority") items.push([el("circle", { cx: 9, cy: -3, r: 4.5, fill: C.paper, stroke: R.mark, "stroke-width": 2 }), L.near]);
  let lx = 12;
  for (const [sw, name] of items) {
    const tw = labelWidth(name) + 34;
    if (lx + tw > W - 12 && lx > 12) { lx = 12; y += 18; }
    out.push(el("g", { transform: `translate(${lx},${y})` }, sw), text(lx + 24, y + 1, name, { "font-size": TYPE.small, class: "fig-t-muted" }));
    lx += tw;
  }
  y += 26;
  const s = sentences(p, lang);
  for (const ln of [s.u, s.m].flatMap((t) => wrapText(t, W - 24, TYPE.body))) {
    out.push(text(12, y, ln, { "font-size": TYPE.body, fill: C.ink }));
    y += 18;
  }
  return svg(W, y, describe(st, lang), ...out);
}

export default defineFigure({
  name: "vx-veto",
  title: { en: "Veto players and the proposals that beat the status quo", zh: "否决者与胜过现状的方案" },
  labels,
  params,
  update: (p) => {
    const q = p as VxVetoParams;
    return { ...q, x: snap(q.x), y: snap(q.y) };
  },
  render: (st, lang) => render(st as State<VxVetoParams>, lang),
  describe: (st, lang) => describe(st as State<VxVetoParams>, lang),
  pointer(p, e) {
    if (e.phase === "up" || e.target !== "plot" || !e.data) return null;
    return { ...(p as VxVetoParams), x: snap(e.data.x), y: snap(e.data.y) };
  },
  hint: { en: "Drag or click on the plane to move the status quo, or use the two sliders; the menus add members and choose the winsets shown.", zh: "在平面上拖动或点击移动现状，也可以用两个滑块；菜单可以增加成员、选择显示哪种胜集。" },
  snapshots: {
    absorbed: (p) => ({ ...p, players: "4" }),
    "outside-player": (p) => ({ ...p, players: "5" }),
    "inside-hull": (p) => ({ ...p, x: 5, y: 4 }),
  },
});
