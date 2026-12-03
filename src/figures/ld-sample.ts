// A leaderless agreement the reader drives: the three-state approximate
// majority protocol of Angluin, Aspnes and Eisenstat, or Slush from the
// Avalanche family. The agents sit on a ring. In the three-state protocol the
// reader picks an initiator and then a responder (by clicking, or by number
// and a button), or lets random ordered pairs meet; only the responder
// changes, by the table on the right. In Slush a click makes an agent ask k
// random others and take a color that at least alpha of them hold. The figure
// replays the log of meetings or queries on every draw, so its state is a
// pure function of the parameters. The default log is the chapter's worked
// example: five agents, three x and two y, all x after six meetings.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { arrowMarker, el, g, labelWidth, linePath, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { rng } from "bookkit/figures/lib/random.ts";
import { WORKED, count, interact, meet, pair, query, sample, start, type Token } from "../sim/ld-sampling.ts";
import { R } from "./lib/roles.ts";

const labels = {
  zh: {
    blank: "空", init: "发起者", resp: "响应者", table: "相遇之后响应者的状态",
    counts: "各状态的个数", stepsM: "相遇次数（共 {t} 次）", stepsQ: "抽样次数（共 {t} 次）", xs: "x", ys: "y", es: "空白",
    meetDesc: "第 {t} 次相遇之后：x {x} 个，y {y} 个，空白 {e} 个。",
    lastMeet: "上一次是 {i} 遇到 {j}，{j} 由 {a} 变成 {b}。", lastSame: "上一次是 {i} 遇到 {j}，{j} 不变。",
    queryDesc: "第 {t} 次抽样之后：x {x} 个，y {y} 个。",
    lastQuery: "上一次 {i} 问了 {peers}：{nx} 个 x、{ny} 个 y，门槛 {alpha}，{what}。",
    becomes: "{i} 变成 {c}", keeps: "{i} 不变",
    all: "全部是 {v}，此后不再变化。", picked: "已选发起者 {i}，再点一个响应者。",
    start: "还没有相遇。", startQ: "还没有抽样。", rule: "门槛 s = {alpha}（k = {k}）",
  },
  en: {
    blank: "–", init: "initiator", resp: "responder", table: "Responder's state after a meeting",
    counts: "Agents in each state", stepsM: "meetings ({t} so far)", stepsQ: "queries ({t} so far)", xs: "x", ys: "y", es: "blank",
    meetDesc: "Meetings so far: {t}. Agents: {x} x, {y} y, {e} blank.",
    lastMeet: "Last, {i} met {j}, and {j} went from {a} to {b}.", lastSame: "Last, {i} met {j}, and {j} did not change.",
    queryDesc: "Queries so far: {t}. Agents: {x} x, {y} y.",
    lastQuery: "Last, {i} asked {peers}: {nx} x and {ny} y, threshold {alpha}, so {what}.",
    becomes: "{i} becomes {c}", keeps: "{i} keeps its color",
    all: "All are {v}; nothing changes any more.", picked: "Initiator {i} picked; click a responder.",
    start: "No meeting yet.", startQ: "No query yet.", rule: "threshold s = {alpha} (k = {k})",
  },
};
type L = typeof labels.zh;
// Fill a template; a space left between two Chinese characters (a value
// such as 空白 put between spaces meant for Latin letters) is dropped.
const fill = (s: string, v: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(v[k])).replace(/([\u4e00-\u9fff]) (?=[\u4e00-\u9fff])/g, "$1");

const STARTS: Record<string, [number, number]> = { "5": [WORKED.x, WORKED.y], "12": [7, 5], "24": [12, 12] };
const TOKEN = /^(\d+>\d+|\d+:\d+(,\d+)*)$/;
const parse = (log: string) => log.split(/\s+/).filter(Boolean);

const params = {
  proto: {
    kind: "choice", label: { en: "Protocol", zh: "协议" }, default: "aae", control: "buttons",
    options: [
      { value: "aae", label: { en: "three-state approximate majority", zh: "三态近似多数" } },
      { value: "slush", label: { en: "sampling threshold (Slush)", zh: "抽样阈值（Slush）" } },
    ],
  },
  start: {
    kind: "choice", label: { en: "Start", zh: "开始时" }, default: "5", control: "select",
    options: [
      { value: "5", label: { en: "5 agents: 3 x, 2 y", zh: "5 个：3 个 x、2 个 y" } },
      { value: "12", label: { en: "12 agents: 7 x, 5 y", zh: "12 个：7 个 x、5 个 y" } },
      { value: "24", label: { en: "24 agents: 12 x, 12 y", zh: "24 个：12 个 x、12 个 y" } },
    ],
  },
  k: {
    kind: "choice", label: { en: "Slush: sample size k", zh: "Slush：抽样个数 k" }, default: 3, control: "buttons",
    options: [{ value: 3, label: { en: "3", zh: "3" } }, { value: 5, label: { en: "5", zh: "5" } }],
  },
  alpha: {
    kind: "choice", label: { en: "Slush: threshold s", zh: "Slush：门槛 s" }, default: "half", control: "buttons",
    options: [
      { value: "half", label: { en: "more than half of k", zh: "过半" } },
      { value: "all", label: { en: "all k", zh: "全部 k 个" } },
    ],
  },
  a: { kind: "range", label: { en: "Agent number (initiator, or the one that asks)", zh: "编号（发起者，或发问的一个）" }, min: 1, max: 24, step: 1, default: 1 },
  b: { kind: "range", label: { en: "Responder number", zh: "响应者编号" }, min: 1, max: 24, step: 1, default: 2 },
  log: {
    kind: "data", label: { en: "Meetings or queries so far", zh: "已有的相遇或抽样" }, default: WORKED.log,
    validate: (v: string) => (parse(v).every((t) => TOKEN.test(t)) ? undefined : "expected meetings like 1>4 or queries like 3:1,5,7"),
  },
  pick: { kind: "data", label: { en: "Picked initiator", zh: "已选的发起者" }, default: "", validate: (v: string) => (/^\d*$/.test(v) ? undefined : "a number or nothing") },
} as const;

type P = { proto: string; start: string; k: number; alpha: string; a: number; b: number; log: string; pick: string };

const sizeOf = (p: P) => STARTS[p.start][0] + STARTS[p.start][1];
const alphaOf = (p: P) => (p.alpha === "all" ? Number(p.k) : Math.floor(Number(p.k) / 2) + 1);

interface Frame { ts: Token[]; counts: Array<{ x: number; y: number; e: number }>; last: string | null; prev: Token[] | null }
function replay(p: P): Frame {
  const [x0, y0] = STARTS[p.start];
  let ts = start(x0, y0);
  let prev: Token[] | null = null;
  const counts = [count(ts)];
  const toks = parse(p.log);
  for (const tok of toks) {
    prev = ts;
    if (tok.includes(">")) {
      const [i, j] = tok.split(">").map((s) => Number(s) - 1);
      ts = interact(ts, i, j);
    } else {
      const [u, rest] = tok.split(":");
      const peers = rest.split(",").map((s) => Number(s) - 1);
      const cs = ts.map((t) => (t === "y" ? "y" : "x"));
      const next = [...ts];
      next[Number(u) - 1] = query(cs, Number(u) - 1, peers, alphaOf(p));
      ts = next;
    }
    counts.push(count(ts));
  }
  return { ts, counts, last: toks.length ? toks[toks.length - 1] : null, prev };
}

// The next random meeting or query depends only on the log so far.
function randomTok(p: P, salt = 0): string {
  const n = sizeOf(p);
  const r = rng(7919 * (parse(p.log).length + 1) + 31 * n + salt + (p.proto === "slush" ? 104729 : 0));
  if (p.proto === "aae") { const [i, j] = pair(n, r); return `${i + 1}>${j + 1}`; }
  const u = Math.floor(r() * n);
  return queryTok(p, u, r);
}
function queryTok(p: P, u: number, r: () => number): string {
  return `${u + 1}:${sample(sizeOf(p), u, Number(p.k), r).map((v) => v + 1).join(",")}`;
}
const add = (p: P, tok: string): P => ({ ...p, log: `${p.log} ${tok}`.trim(), pick: "" });

function settledTo(ts: Token[]): "x" | "y" | null {
  return ts.every((t) => t === "x") ? "x" : ts.every((t) => t === "y") ? "y" : null;
}

function describe(st: State<P>, lang: "en" | "zh"): string {
  const L = labels[lang] as L;
  const p = st.p;
  const f = replay(p);
  const c = count(f.ts);
  const t = f.counts.length - 1;
  const show = (s: Token) => (s === "e" ? (lang === "zh" ? "空白" : "blank") : s);
  // Sentences follow one another: run together in Chinese, a space apart in English.
  const s = [p.proto === "aae" ? fill(L.meetDesc, { t, ...c }) : fill(L.queryDesc, { t, x: c.x, y: c.y })];
  if (f.last && f.prev) {
    if (f.last.includes(">")) {
      const [i, j] = f.last.split(">").map(Number);
      s.push(f.prev[j - 1] === f.ts[j - 1] ? fill(L.lastSame, { i, j }) : fill(L.lastMeet, { i, j, a: show(f.prev[j - 1]), b: show(f.ts[j - 1]) }));
    } else {
      const [u, rest] = f.last.split(":");
      const peers = rest.split(",").map(Number);
      const nx = peers.filter((v) => f.prev![v - 1] !== "y").length;
      const what = f.prev[Number(u) - 1] === f.ts[Number(u) - 1] ? fill(L.keeps, { i: u }) : fill(L.becomes, { i: u, c: f.ts[Number(u) - 1] });
      s.push(fill(L.lastQuery, { i: u, peers: peers.join(lang === "zh" ? "、" : ", "), nx, ny: peers.length - nx, alpha: alphaOf(p), what }));
    }
  } else s.push(p.proto === "aae" ? L.start : L.startQ);
  const v = settledTo(f.ts);
  if (v) s.push(fill(L.all, { v }));
  if (p.pick) s.push(fill(L.picked, { i: p.pick }));
  return s.join(lang === "zh" ? "" : " ");
}

const colorOf = (t: Token) => (t === "x" ? R.a : t === "y" ? R.b : C.ink3);

function render(st: State<P>, lang: "en" | "zh"): string {
  const L = labels[lang] as L;
  const p = st.p;
  const W = st.w;
  const narrow = W < 480;
  const n = sizeOf(p);
  const f = replay(p);
  const parts: string[] = [el("defs", {}, arrowMarker(`${st.uid}-arr`, R.mark, 7))];

  // The ring of agents.
  const ringW = narrow ? W : 300;
  const ringH = narrow ? 250 : 290;
  const cx = ringW / 2, cy = ringH / 2;
  const rr = n <= 5 ? 22 : n <= 12 ? 16 : narrow ? 11 : 12;
  const R0 = Math.min(ringW, ringH) / 2 - rr - 18;
  const pos = (i: number): [number, number] => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [cx + R0 * Math.cos(a), cy + R0 * Math.sin(a)];
  };
  // The last meeting as an arrow from initiator to responder; a query as
  // lines from the agent to each agent it asked.
  if (f.last) {
    if (f.last.includes(">")) {
      const [i, j] = f.last.split(">").map((s) => Number(s) - 1);
      const [x1, y1] = pos(i), [x2, y2] = pos(j);
      const d = Math.hypot(x2 - x1, y2 - y1);
      const ux = (x2 - x1) / d, uy = (y2 - y1) / d;
      parts.push(el("line", { x1: x1 + ux * (rr + 2), y1: y1 + uy * (rr + 2), x2: x2 - ux * (rr + 4), y2: y2 - uy * (rr + 4), stroke: R.mark, "stroke-width": 2, "marker-end": `url(#${st.uid}-arr)` }));
    } else {
      const [u, rest] = f.last.split(":");
      const [x1, y1] = pos(Number(u) - 1);
      for (const v of rest.split(",")) {
        const [x2, y2] = pos(Number(v) - 1);
        parts.push(el("line", { x1, y1, x2, y2, stroke: R.mark, "stroke-width": 1.4, "stroke-dasharray": "4 3" }));
      }
    }
  }
  const lastJ = f.last ? Number(f.last.includes(">") ? f.last.split(">")[1] : f.last.split(":")[0]) - 1 : -1;
  f.ts.forEach((t, i) => {
    const [x, y] = pos(i);
    const picked = p.pick === String(i + 1);
    const col = colorOf(t);
    const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
    parts.push(g({ "data-fig-hit": `g${i + 1}`, style: "cursor:pointer" },
      el("circle", { cx: x, cy: y, r: rr, fill: C.paper }),
      el("circle", { cx: x, cy: y, r: rr, fill: t === "e" ? C.paper : col, "fill-opacity": t === "e" ? 1 : 0.2, stroke: picked || i === lastJ ? R.mark : col, "stroke-width": picked ? 3 : i === lastJ ? 2.2 : 1.4, "stroke-dasharray": t === "e" ? "3 2" : undefined }),
      text(x, y + (rr >= 16 ? 5 : 4), t === "e" ? L.blank : t, { "text-anchor": "middle", "font-size": rr >= 16 ? 15 : 12, class: "fig-t-strong", fill: t === "e" ? C.ink3 : col }),
      text(cx + (R0 + rr + 9) * Math.cos(ang), cy + (R0 + rr + 9) * Math.sin(ang) + 4, i + 1, { "text-anchor": "middle", "font-size": TYPE.small, fill: C.ink3, class: "fig-t-num" }),
    ));
  });

  // The side panel: the rule, then the counts over time.
  const px = narrow ? 8 : ringW + 14;
  let py = narrow ? ringH + 8 : 10;
  const pw = narrow ? W - 16 : W - ringW - 22;
  if (p.proto === "aae") {
    parts.push(text(px, py + 12, L.table, { "font-size": TYPE.small, fill: C.ink2 }));
    py += 20;
    const order: Token[] = ["x", "e", "y"];
    // A column of row labels headed by "initiator", then the three responder columns.
    const cw = 34, ch = 24, lw = labelWidth(L.init, 6.3, 11) + 12, hx = px + lw;
    parts.push(text(hx + (3 * cw) / 2, py + 10, L.resp, { "text-anchor": "middle", "font-size": TYPE.small, fill: C.ink3 }));
    parts.push(text(px + lw / 2 - 6, py + 28, L.init, { "text-anchor": "middle", "font-size": TYPE.small, fill: C.ink3 }));
    order.forEach((b, k) => parts.push(text(hx + k * cw + cw / 2, py + 28, b === "e" ? L.blank : b, { "text-anchor": "middle", "font-size": TYPE.body, fill: colorOf(b), class: "fig-t-strong" })));
    let used: [Token, Token] | null = null;
    if (f.last && f.last.includes(">") && f.prev) {
      const [i, j] = f.last.split(">").map((s) => Number(s) - 1);
      used = [f.prev[i], f.prev[j]];
    }
    order.forEach((a, r) => {
      const y = py + 34 + r * ch;
      parts.push(text(px + lw / 2 - 6, y + 16, a === "e" ? L.blank : a, { "text-anchor": "middle", "font-size": TYPE.body, fill: colorOf(a), class: "fig-t-strong" }));
      order.forEach((b, k) => {
        const out = meet(a, b);
        const hit = !!used && used[0] === a && used[1] === b;
        parts.push(el("rect", { x: hx + k * cw + 1, y: y + 1, width: cw - 2, height: ch - 2, rx: 3, fill: out !== b ? C.panel : C.paper, stroke: hit ? R.mark : C.grid, "stroke-width": hit ? 2.2 : 1 }));
        parts.push(text(hx + k * cw + cw / 2, y + 16, out === "e" ? L.blank : out, { "text-anchor": "middle", "font-size": TYPE.body, fill: colorOf(out), class: out !== b ? "fig-t-strong" : undefined }));
      });
    });
    py += 34 + 3 * ch + 14;
  } else {
    parts.push(text(px, py + 12, fill(L.rule, { alpha: alphaOf(p), k: p.k }), { "font-size": TYPE.small, fill: C.ink2 }));
    py += 24;
  }

  // Counts over the meetings so far: x solid, y dashed, blank dotted.
  const plotH = narrow ? 110 : 120;
  const left = px + 26, right = px + pw - 34;
  const T = Math.max(6, f.counts.length - 1);
  const X = (t: number) => left + ((right - left) * t) / T;
  parts.push(text(px, py + 4, L.counts, { "font-size": TYPE.small, fill: C.ink2 }));
  py += 12;
  const Y2 = (v: number) => py + plotH - (plotH * v) / n;
  parts.push(el("line", { x1: left, x2: right, y1: Y2(0), y2: Y2(0), stroke: C.rule }));
  parts.push(el("line", { x1: left, x2: left, y1: Y2(0), y2: Y2(n), stroke: C.rule }));
  parts.push(text(left - 5, Y2(0) + 4, 0, { "text-anchor": "end", "font-size": TYPE.small, fill: C.ink3, class: "fig-t-num" }));
  parts.push(text(left - 5, Y2(n) + 4, n, { "text-anchor": "end", "font-size": TYPE.small, fill: C.ink3, class: "fig-t-num" }));
  parts.push(text((left + right) / 2, Y2(0) + 30, fill(p.proto === "aae" ? L.stepsM : L.stepsQ, { t: f.counts.length - 1 }), { "text-anchor": "middle", "font-size": TYPE.small, fill: C.ink3 }));
  const series: Array<[keyof typeof f.counts[0], string, string | undefined, string]> = [["x", R.a, undefined, L.xs], ["y", R.b, "6 3", L.ys]];
  if (p.proto === "aae") series.push(["e", C.ink3, "2 3", L.es]);
  const ends: Array<[number, string, string]> = [];
  for (const [k, col, dash, name] of series) {
    // step lines: hold each count until the next meeting
    const stepPts: Array<[number, number]> = [];
    f.counts.forEach((c, t) => { if (t > 0) stepPts.push([X(t), Y2(f.counts[t - 1][k as "x"])]); stepPts.push([X(t), Y2(c[k as "x"])]); });
    parts.push(el("path", { d: linePath(stepPts.length > 1 ? stepPts : [...stepPts, [right, stepPts[0][1]]]), fill: "none", stroke: col, "stroke-width": 2, "stroke-dasharray": dash }));
    ends.push([Y2(f.counts[f.counts.length - 1][k as "x"]), name, col]);
  }
  // End labels, nudged apart upward from the lowest, so none drops below the
  // axis into the step count when two series end at 0.
  ends.sort((a, b) => b[0] - a[0]);
  for (let i = 1; i < ends.length; i++) if (ends[i - 1][0] - ends[i][0] < 14) ends[i][0] = ends[i - 1][0] - 14;
  const lastX = X(f.counts.length - 1);
  for (const [y, name, col] of ends) parts.push(text(lastX + 5, y + 4, name, { "font-size": TYPE.small, fill: col, class: "fig-t-strong" }));
  py += plotH + 50;

  // The status in words.
  const lines = wrapText(describe(st, lang), (narrow ? W : W) - 16, TYPE.small);
  const sy = Math.max(py, narrow ? py : ringH + 8);
  lines.forEach((s, k) => parts.push(text(8, sy + k * 16, s, { "font-size": TYPE.small, fill: C.ink })));
  return svg(W, sy + lines.length * 16, describe(st, lang), ...parts);
}

const clampAB = (p: P): P => {
  const n = sizeOf(p);
  const a = Math.min(Math.max(1, Math.round(p.a)), n);
  let b = Math.min(Math.max(1, Math.round(p.b)), n);
  if (b === a) b = a === n ? 1 : a + 1;
  return { ...p, a, b };
};

export default defineFigure({
  name: "ld-sample",
  title: { en: "Agreement without a leader: random meetings and random samples", zh: "没有领导者的一致：随机相遇与随机抽样" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  update: (p, key) => {
    const q = p as P;
    if (key === "proto" || key === "start" || key === "k" || key === "alpha") return clampAB({ ...q, log: "", pick: "" }) as typeof p;
    if (key === "a" || key === "b") return { ...q, a: Math.min(Math.max(1, Math.round(q.a)), sizeOf(q)), b: Math.min(Math.max(1, Math.round(q.b)), sizeOf(q)) } as typeof p;
    return p;
  },
  pointer(p, e) {
    if (e.phase !== "click" || !e.target || e.target[0] !== "g") return null;
    const q = p as P;
    const i = Number(e.target.slice(1));
    if (q.proto === "slush") {
      const r = rng(7919 * (parse(q.log).length + 1) + 13 * i);
      return add(q, queryTok(q, i - 1, r)) as typeof p;
    }
    if (!q.pick) return { ...q, pick: String(i) } as typeof p;
    if (q.pick === String(i)) return { ...q, pick: "" } as typeof p;
    return add(q, `${q.pick}>${i}`) as typeof p;
  },
  actions: [
    { label: { en: "One random step", zh: "随机一次" }, primary: true, run: (p) => add(p as P, randomTok(p as P)) as typeof p },
    {
      label: { en: "n random steps", zh: "随机 n 次" },
      run: (p) => { let q = p as P; for (let s = 0; s < sizeOf(q); s++) q = add(q, randomTok(q)); return q as typeof p; },
    },
    {
      label: { en: "Step by the numbers above", zh: "按上面的编号进行一次" },
      run: (p) => {
        const q = clampAB(p as P);
        if (q.proto === "slush") return add(q, queryTok(q, q.a - 1, rng(7919 * (parse(q.log).length + 1) + 13 * q.a))) as typeof p;
        return add(q, `${q.a}>${q.b}`) as typeof p;
      },
    },
    { label: { en: "Undo", zh: "撤销一步" }, run: (p) => ({ ...(p as P), log: parse((p as P).log).slice(0, -1).join(" "), pick: "" }) as typeof p, enabled: (p) => parse((p as P).log).length > 0 },
    { label: { en: "Clear", zh: "清空" }, run: (p) => ({ ...(p as P), log: "", pick: "" }) as typeof p, enabled: (p) => parse((p as P).log).length > 0 },
  ],
  hint: {
    en: "Three-state protocol: click an initiator, then a responder, or set the numbers and use the button. Slush: click an agent to make it ask k random others.",
    zh: "三态协议：先点发起者，再点响应者；也可以设好编号后按按钮。Slush：点击一个个体，它随机问 k 个别的个体。",
  },
  snapshots: {
    // Twenty-four agents split evenly, after 48 random meetings (two units of parallel time).
    even: (p) => { let q = { ...(p as P), start: "24", log: "", pick: "" }; for (let s = 0; s < 48; s++) q = add(q, randomTok(q)); return q as typeof p; },
    slush: (p) => { let q = { ...(p as P), proto: "slush", start: "12", log: "", pick: "" }; for (let s = 0; s < 12; s++) q = add(q, randomTok(q)); return q as typeof p; },
  },
});
