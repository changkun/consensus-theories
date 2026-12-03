// The muddy children puzzle with three children, stepped one question at a
// time. The eight worlds sit in layers by how many children are muddy; an edge
// joins two worlds that one child cannot tell apart and is labelled with that
// child and drawn in that child's line style. The father's announcement and each round of public answers rule out
// worlds; the worlds still in play are what is common knowledge. Every world,
// answer and round comes from muddy() in src/sim/knowledge.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { muddy, popcount } from "../sim/knowledge.ts";

type Lang = "en" | "zh";

const N = 3;
const ALL = Array.from({ length: 1 << N }, (_, w) => w);
// Worlds by layer, in the order they are drawn: bit i set means child i + 1 is muddy.
const LAYERS = [[0b000], [0b001, 0b010, 0b100], [0b011, 0b101, 0b110], [0b111]];
// One line style per child, so that an edge says whose it is without its label.
const DASH: (string | undefined)[] = [undefined, "6 3", "1.6 2.6"];

const labels = {
  zh: {
    legend: "每个世界里的三个点依次是孩子 1、2、3，实心表示有泥；边上的数字和线型表示分辨不出两端的那个孩子。",
    layer: "{k} 个有泥",
    child: "孩子 {i}",
    yes: "能", no: "不能", unasked: "未问",
    kStart: "开始", kSay: "父亲开口", kSilent: "父亲不开口", kRound: "第 {r} 问",
    start: "父亲开口之前，八个世界都还在考虑之中。圈出的是实际的世界。",
    said1: "至少有一个人额头上有泥", said2: "至少有两个人额头上有泥",
    say: "父亲当众说：“{what}。”{x} 个世界被排除，还剩 {m} 个。",
    silent: "父亲什么也没说，没有世界被排除。",
    allNo: "三个孩子都回答“不能”", allYes: "三个孩子都回答“能”",
    mixed: "{yes} 回答“能”，{no} 回答“不能”",
    round: "第 {r} 问：{ans}。",
    removed: "回答会与此不同的 {x} 个世界被排除，还剩 {m} 个。",
    stalled: "这一问没有排除任何世界，此后每一问都和这一问一样，永远没有人回答“能”。",
    know: "有泥的孩子在第 {r} 问知道了自己有泥。",
    list: "孩子 {xs}", list1: "孩子 {xs}", join: "、",
    invalid: "父亲只说真话。现在{k}，他不能说“{what}”。请多选几个有泥的孩子，或者换一句父亲的话。",
    none: "没有孩子有泥", only: "只有 {k} 个孩子有泥",
    describe: "三个孩子，{who}。{status}",
    whoNone: "没有孩子有泥", whoSome: "孩子 {xs} 有泥",
  },
  en: {
    legend: "The three dots of a world are children 1, 2, 3; a filled dot is mud. The number and line style of an edge give the child who cannot tell its ends apart.",
    layer: "{k} muddy",
    child: "child {i}",
    yes: "yes", no: "no", unasked: "not asked",
    kStart: "start", kSay: "father speaks", kSilent: "father is silent", kRound: "question {r}",
    start: "Before the father speaks, all eight worlds are in play. The actual world is ringed.",
    said1: "At least one of you has mud on your head", said2: "At least two of you have mud on your heads",
    say: "The father says aloud: \"{what}.\" Worlds ruled out: {x}; still in play: {m}.",
    silent: "The father says nothing, and no world is ruled out.",
    allNo: "all three children answer no", allYes: "all three children answer yes",
    mixed: "yes from {yes}; no from {no}",
    round: "Question {r}: {ans}. ",
    removed: "{x} {x:world/worlds} in which the answers would differ {x:is/are} ruled out; {m} {m:remains/remain}. ",
    stalled: "This question rules out no world, so every later question is the same one again, and nobody ever answers yes.",
    know: "The muddy children know they are muddy at question {r}.",
    list: "children {xs}", list1: "child {xs}", join: ", ",
    invalid: "The father tells the truth. {k}, so he cannot say \"{what}\". Make more children muddy, or change what he says.",
    none: "No child is muddy", only: "Only {k} child is muddy",
    describe: "Three children, {who}. {status}",
    whoNone: "none muddy", whoSome: "muddy: {xs}",
  },
};

const params = {
  c1: { kind: "toggle", label: { en: "Child 1 muddy", zh: "孩子 1 有泥" }, default: true },
  c2: { kind: "toggle", label: { en: "Child 2 muddy", zh: "孩子 2 有泥" }, default: true },
  c3: { kind: "toggle", label: { en: "Child 3 muddy", zh: "孩子 3 有泥" }, default: false },
  say: {
    kind: "choice", label: { en: "The father says", zh: "父亲说" }, default: 1, control: "buttons",
    options: [
      { value: 0, label: { en: "nothing", zh: "什么也不说" } },
      { value: 1, label: { en: "at least one", zh: "至少一个" } },
      { value: 2, label: { en: "at least two", zh: "至少两个" } },
    ],
  },
} as const;

type P = { c1: boolean; c2: boolean; c3: boolean; say: number };

interface Step {
  kind: "start" | "say" | "round";
  round: number;
  live: number[];
  before: number[];
  answers: boolean[] | null;
}

interface Plan {
  actual: number;
  threshold: number;
  /** False when the father's announcement would be false: nothing is run. */
  ok: boolean;
  steps: Step[];
  yesRound: number | null;
  stalled: boolean;
}

const actualOf = (p: P): number => (p.c1 ? 1 : 0) | (p.c2 ? 2 : 0) | (p.c3 ? 4 : 0);

function plan(p: P): Plan {
  const actual = actualOf(p);
  const threshold = Number(p.say) || 0;
  const start: Step = { kind: "start", round: 0, live: ALL, before: ALL, answers: null };
  if (popcount(actual) < threshold) return { actual, threshold, ok: false, steps: [start], yesRound: null, stalled: false };
  const run = muddy(N, actual, threshold);
  const steps: Step[] = [start, { kind: "say", round: 0, live: run.rounds[0].live, before: ALL, answers: null }];
  for (let r = 1; r < run.rounds.length; r++)
    steps.push({ kind: "round", round: r, live: run.rounds[r].live, before: run.rounds[r - 1].live, answers: run.rounds[r].answers });
  return { actual, threshold, ok: true, steps, yesRound: run.yesRound, stalled: run.stalled };
}

const at = (pl: Plan, t: number): number => Math.max(0, Math.min(pl.steps.length - 1, Math.round(t)));

function children(xs: number[], lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  return tpl(xs.length === 1 ? L.list1 : L.list, { xs: xs.map((i) => i + 1).join(L.join) });
}

function status(pl: Plan, t: number, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const said = pl.threshold === 2 ? L.said2 : L.said1;
  if (!pl.ok) {
    const k = popcount(pl.actual);
    return tpl(L.invalid, { k: k ? tpl(L.only, { k }) : L.none, what: said });
  }
  const st = pl.steps[at(pl, t)];
  if (st.kind === "start") return L.start;
  if (st.kind === "say") return pl.threshold === 0 ? L.silent : tpl(L.say, { what: said, x: st.before.length - st.live.length, m: st.live.length });
  const a = st.answers!;
  const yes = a.flatMap((v, i) => (v ? [i] : [])), no = a.flatMap((v, i) => (v ? [] : [i]));
  const ans = !yes.length ? L.allNo : !no.length ? L.allYes : tpl(L.mixed, { yes: children(yes, lang), no: children(no, lang) });
  let s = tpl(L.round, { r: st.round, ans });
  const x = st.before.length - st.live.length;
  // A round that rules nothing out and gets no yes is the stall: every later round repeats it.
  if (yes.length) s += (x ? tpl(L.removed, { x, m: st.live.length }) : "") + tpl(L.know, { r: st.round });
  else s += x === 0 ? L.stalled : tpl(L.removed, { x, m: st.live.length });
  return s.trim();
}

function describe(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const pl = plan(st.p);
  const muddyKids = [0, 1, 2].filter((i) => pl.actual & (1 << i));
  const who = muddyKids.length ? tpl(L.whoSome, { xs: muddyKids.map((i) => i + 1).join(L.join) }) : L.whoNone;
  return tpl(L.describe, { who, status: status(pl, st.t, lang) });
}

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const pl = plan(st.p);
  const step = pl.steps[at(pl, st.t)];
  const live = new Set(step.live), before = new Set(step.before);
  const W = st.w, narrow = W < 480;
  const pad = narrow ? 14 : 24;
  const out: string[] = [];

  // --- Legend.
  let y = 16;
  for (const line of wrapText(L.legend, W - 2 * pad, TYPE.small)) {
    out.push(text(pad, y, line, { "font-size": TYPE.small, fill: C.ink2 }));
    y += 16;
  }
  // One sample line per child.
  const kw = (W - 2 * pad) / N;
  for (let i = 0; i < N; i++) {
    const x = pad + kw * i;
    out.push(el("line", { x1: x, y1: y - 4, x2: x + 26, y2: y - 4, stroke: C.ink2, "stroke-width": 1.6, "stroke-dasharray": DASH[i] }));
    out.push(text(x + 32, y, tpl(L.child, { i: i + 1 }), { "font-size": TYPE.small, fill: C.ink2 }));
  }
  y += 18;

  // --- Where each world sits: layers left to right when wide, top to bottom when narrow.
  const nodeW = 54, nodeH = 24;
  const top = y + (narrow ? 22 : 30);
  const colW = (W - 2 * pad) / 4, rowGap = 50;
  const head = 44, rowH = 62, span = W - 2 * pad - head;
  const pos = (w: number): [number, number] => {
    const L_ = popcount(w), idx = LAYERS[L_].indexOf(w), one = LAYERS[L_].length === 1;
    if (!narrow) return [pad + colW * (L_ + 0.5), top + 20 + rowGap * (one ? 1 : idx)];
    return [pad + head + span * (one ? 0.5 : (idx + 0.5) / 3), top + rowH * L_];
  };
  LAYERS.forEach((ws, k) => {
    const lab = tpl(L.layer, { k });
    if (!narrow) out.push(text(pad + colW * (k + 0.5), top - 6, lab, { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink3 }));
    else out.push(text(pad, top + rowH * k + 4, lab, { "font-size": TYPE.small, fill: C.ink3 }));
  });

  // --- Edges: w and w with bit i flipped look the same to child i + 1.
  for (const w of ALL)
    for (let i = 0; i < N; i++) {
      const u = w | (1 << i);
      if (u === w) continue;
      const [x1, y1] = pos(w), [x2, y2] = pos(u);
      const on = live.has(w) && live.has(u);
      out.push(el("line", { x1, y1, x2, y2, stroke: on ? C.ink3 : C.grid, "stroke-width": on ? 1.6 : 1.2, "stroke-dasharray": DASH[i] }));
      // Diagonals between the middle layers cross halfway, so their labels sit nearer the lower layer.
      const lw = popcount(w), diag = lw === 1 && LAYERS[1].indexOf(w) !== LAYERS[2].indexOf(u);
      const f = diag ? 0.27 : 0.5;
      const lx = x1 + (x2 - x1) * f, ly = y1 + (y2 - y1) * f;
      out.push(text(lx, ly + 4, String(i + 1), { "font-size": TYPE.small, "text-anchor": "middle", fill: on ? C.ink2 : C.ink3, class: "fig-t-halo fig-t-num", opacity: on ? undefined : 0.6 }));
    }

  // --- Worlds.
  for (const w of ALL) {
    const [cx, cy] = pos(w);
    const isLive = live.has(w), justOut = !isLive && before.has(w);
    const parts: string[] = [];
    if (w === pl.actual) parts.push(el("rect", { x: cx - nodeW / 2 - 5, y: cy - nodeH / 2 - 5, width: nodeW + 10, height: nodeH + 10, rx: 17, fill: "none", stroke: R.mark, "stroke-width": 2.2 }));
    parts.push(el("rect", {
      x: cx - nodeW / 2, y: cy - nodeH / 2, width: nodeW, height: nodeH, rx: 12, fill: C.panel,
      stroke: isLive ? C.ink2 : C.rule, "stroke-width": isLive ? 1.4 : 1, "stroke-dasharray": isLive ? undefined : "3 3",
    }));
    for (let i = 0; i < N; i++) {
      const m = (w & (1 << i)) !== 0;
      parts.push(el("circle", { cx: cx + (i - 1) * 14, cy, r: 4.6, fill: m ? C.ink2 : C.paper, stroke: m ? C.ink2 : C.ink3, "stroke-width": 1.2 }));
    }
    // A world ruled out by this very step is struck through; older ones are only faded.
    if (justOut) parts.push(el("line", { x1: cx - nodeW / 2 + 3, y1: cy + nodeH / 2 - 3, x2: cx + nodeW / 2 - 3, y2: cy - nodeH / 2 + 3, stroke: C.ink2, "stroke-width": 1.6 }));
    out.push(g({ "data-fig-hit": `w${w}`, opacity: isLive ? undefined : justOut ? 0.6 : 0.4 }, ...parts));
  }
  const graphBottom = narrow ? top + rowH * 3 + nodeH / 2 : top + 20 + rowGap * 2 + nodeH / 2;

  // --- The children and this round's answers.
  y = graphBottom + (narrow ? 30 : 34);
  const cw = (W - 2 * pad) / N;
  for (let i = 0; i < N; i++) {
    const x = pad + cw * i;
    const m = (pl.actual & (1 << i)) !== 0;
    const a = step.answers ? step.answers[i] : null;
    out.push(el("circle", { cx: x + 6, cy: y - 4, r: 5, fill: m ? C.ink2 : C.paper, stroke: m ? C.ink2 : C.ink3, "stroke-width": 1.2 }));
    out.push(text(x + 16, y, tpl(L.child, { i: i + 1 }), { "font-size": TYPE.body, fill: C.ink2 }));
    const ans = a === null ? L.unasked : a ? L.yes : L.no;
    const ax = narrow ? x + 16 : x + 16 + (lang === "zh" ? 52 : 50);
    const ay = narrow ? y + 18 : y;
    out.push(text(ax, ay, ans, { "font-size": TYPE.label, fill: a ? C.ink : C.ink3, class: a ? "fig-t-strong" : "" }));
  }
  y += narrow ? 46 : 32;

  // --- What this step did.
  for (const line of wrapText(status(pl, st.t, lang), W - 2 * pad, TYPE.body)) {
    out.push(text(pad, y, line, { "font-size": TYPE.body, fill: C.ink }));
    y += 18;
  }
  return svg(W, y - 4, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "cv-muddy",
  title: { en: "The muddy children, one question at a time", zh: "泥孩子谜题，一问一问地看" },
  labels,
  params,
  timeline: {
    duration: (p) => plan(p as P).steps.length - 1,
    rate: 0.7,
    discrete: true,
    keyframes: (p, lang) => {
      const L = labels[lang] ?? labels.en;
      const pl = plan(p as P);
      return pl.steps.map((s, t) => ({
        t,
        label: s.kind === "start" ? L.kStart : s.kind === "say" ? (pl.threshold === 0 ? L.kSilent : L.kSay) : tpl(L.kRound, { r: s.round }),
      }));
    },
    // The step the puzzle is about: the last one, where somebody answers yes or nothing more can happen.
    poster: (p) => plan(p as P).steps.length - 1,
  },
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    // Nobody ever answers yes: the first question rules nothing out.
    silent: (p) => ({ ...p, say: 0 }),
    // An announcement that would be false is refused.
    untrue: (p) => ({ ...p, c1: false, c2: false, c3: false }),
    // "At least two" with all three muddy: yes at question 2.
    two: (p) => ({ ...p, c3: true, say: 2 }),
  },
  // Clicking a world makes it the actual one.
  pointer(p, e) {
    if (e.phase !== "click" || !e.target || e.target[0] !== "w") return null;
    const w = Number(e.target.slice(1));
    if (!(w >= 0 && w < 1 << N)) return null;
    return { ...(p as P), c1: (w & 1) !== 0, c2: (w & 2) !== 0, c3: (w & 4) !== 0 };
  },
  hint: {
    en: "Play to go one question at a time. Click a world to make it the actual one.",
    zh: "播放后一问一问地看。点击一个世界，可以把它设为实际的世界。",
  },
});
