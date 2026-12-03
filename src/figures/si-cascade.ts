// An information cascade in the binary model of Bikhchandani, Hirshleifer and
// Welch (1992). People decide in turn whether to adopt; each has a private
// signal, H or L, that points the right way with probability q, and sees
// everyone's earlier action. The top panel is the line of people: each one's
// signal, her posterior P(V = 1) given what she saw, her action, and whether
// she is in a cascade (her action does not depend on her signal). The bottom
// panel is the probability of ending in the wrong cascade for a long line,
// against q, under both tie rules. The default is the chapter's worked
// example: q = 0.7, adopting is wrong, signals H H L L L. Clicking a person
// flips her signal; the select and the first button do the same. Every number
// comes from src/sim/cascade.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { curve, dots, frameAxes, legend, type Frame } from "bookkit/figures/lib/plot.ts";
import { linear } from "bookkit/figures/lib/scale.ts";
import { fixed, tpl } from "bookkit/figures/lib/format.ts";
import { rng } from "bookkit/figures/lib/random.ts";
import { R } from "./lib/roles.ts";
import { MARK_DASH, truthRing } from "./lib/marks.ts";
import { trace, wrongCascadeLimit, type Action, type Signal, type TieRule } from "../sim/cascade.ts";

type Lang = "en" | "zh";
const MAX = 10;

const labels = {
  zh: {
    head: "q = {q}。正确的选择是{right}。无差异时{rule}。",
    ruleCoin: "掷硬币（硬币为{coin}）", ruleOwn: "跟随自己的信号",
    adopt: "采纳", reject: "拒绝", adoptShort: "采", rejectShort: "拒",
    rowSignal: "信号", rowPublic: "公共信念", rowPost: "她的后验", rowAction: "行动",
    person: "{i}",
    cascade: "级联：行动与信号无关", tie: "无差异",
    tally: "{k} 个私人信号指向正确答案，{c} 人选对。",
    chartTitle: "队伍很长时，最终陷入错误级联的概率",
    xTitle: "私人信号的准确率 q", yTitle: "错误级联的概率",
    coinLine: "无差异时掷硬币（1992）", ownLine: "无差异时跟随自己的信号（2024）",
    atQ: "q = {q}：{v}",
    publicNote: "公共信念与后验都是 V = 1（采纳正确）的概率。",
    rightNote: "虚线圈：选对的人（正确的选择是{right}）。",
    describe: "q = {q}，正确的选择是{right}，无差异时{rule}。{n} 人依次行动：{acts}。{casc}{tally}队伍很长时，错误级联的概率是 {lim}。",
    cascFrom: "第 {i} 人起进入{dir}级联。", noCasc: "没有人进入级联。", up: "采纳", down: "拒绝",
    sep: "、",
  },
  en: {
    head: "q = {q}. The right choice is to {right}. Ties: {rule}.",
    ruleCoin: "a coin (it shows {coin})", ruleOwn: "follow one's own signal",
    adopt: "adopt", reject: "reject", adoptShort: "A", rejectShort: "R",
    rowSignal: "signal", rowPublic: "social belief", rowPost: "posterior", rowAction: "action",
    person: "{i}",
    cascade: "cascade: action ignores the signal", tie: "tie",
    tally: "{k} private signal{k:/s} point{k:s/} the right way; {c} {c:person chooses/people choose} correctly. ",
    chartTitle: "Probability that a long line ends in the wrong cascade",
    xTitle: "accuracy of a private signal q", yTitle: "P(wrong cascade)",
    coinLine: "ties: coin (1992)", ownLine: "ties: own signal (2024)",
    atQ: "q = {q}: {v}",
    publicNote: "Social belief and posterior are both P(V = 1), the probability that adopting is right.",
    rightNote: "Dashed ring: chose correctly (the right choice is to {right}).",
    describe: "q = {q}; the right choice is to {right}; ties: {rule}. {n} people act in turn: {acts}. {casc}{tally}For a long line the wrong cascade has probability {lim}.",
    cascFrom: "From person {i} on, everyone is in {dir} cascade. ", noCasc: "No one is in a cascade. ", up: "an up", down: "a down",
    sep: ", ",
  },
};

const checkSignals = (v: string): string | undefined => (/^[HL]{2,10}$/.test(v) ? undefined : "2 to 10 letters H or L");

const params = {
  q: { kind: "range", label: { en: "Accuracy of a private signal q", zh: "私人信号的准确率 q" }, min: 0.55, max: 0.95, step: 0.01, default: 0.7 },
  v: {
    kind: "choice", label: { en: "The right choice", zh: "正确的选择" }, default: 0, control: "buttons",
    options: [{ value: 1, label: { en: "adopt (V = 1)", zh: "采纳（V = 1）" } }, { value: 0, label: { en: "reject (V = 0)", zh: "拒绝（V = 0）" } }],
  },
  rule: {
    kind: "choice", label: { en: "At a tie", zh: "无差异时" }, default: "coin", control: "buttons",
    options: [{ value: "coin", label: { en: "coin (1992)", zh: "掷硬币（1992）" } }, { value: "own", label: { en: "own signal (2024)", zh: "跟随自己的信号（2024）" } }],
  },
  coin: {
    kind: "choice", label: { en: "The coin shows", zh: "硬币的结果" }, default: "A", control: "buttons",
    options: [{ value: "A", label: { en: "adopt", zh: "采纳" } }, { value: "R", label: { en: "reject", zh: "拒绝" } }],
  },
  n: { kind: "range", label: { en: "People", zh: "人数" }, min: 2, max: MAX, step: 1, default: 5 },
  person: {
    kind: "choice", label: { en: "Person", zh: "选中的人" }, default: 3, control: "select",
    options: Array.from({ length: MAX }, (_, k) => ({ value: k + 1, label: { en: String(k + 1), zh: `第 ${k + 1} 人` } })),
  },
  signals: { kind: "data", label: { en: "Signals in order", zh: "依次的信号" }, default: "HHLLL", validate: checkSignals },
  seed: { kind: "range", label: { en: "Seed", zh: "种子" }, min: 1, max: 100000, step: 1, default: 1, control: false },
} as const;

export type CascadeParams = { q: number; v: number; rule: string; coin: string; n: number; person: number; signals: string; seed: number };
type L = typeof labels.zh;
const lab = (lang: Lang): L => labels[lang] ?? labels.en;

// A signal drawn for person k from the seed: right with probability q.
function draw(p: CascadeParams, k: number): Signal {
  const r = rng(p.seed * 131 + k * 7919 + 17);
  r();
  const right = r() < p.q;
  const good: Signal = p.v === 1 ? "H" : "L";
  return right ? good : good === "H" ? "L" : "H";
}

export function facts(p: CascadeParams) {
  const sig = p.signals.split("") as Signal[];
  const steps = trace(sig, p.q, p.rule as TieRule, p.coin as Action);
  const right: Action = p.v === 1 ? "A" : "R";
  const good: Signal = p.v === 1 ? "H" : "L";
  const firstCascade = steps.findIndex((s) => s.cascade !== null);
  return {
    sig, steps, right,
    goodSignals: sig.filter((s) => s === good).length,
    rightActions: steps.filter((s) => s.action === right).length,
    firstCascade,
    limit: wrongCascadeLimit(p.q, p.rule as TieRule),
  };
}

export function flip(p: CascadeParams, i: number): CascadeParams {
  if (i < 1 || i > p.signals.length) return p;
  const s = p.signals.split("");
  s[i - 1] = s[i - 1] === "H" ? "L" : "H";
  return { ...p, signals: s.join(""), person: i };
}

function describe(st: State<CascadeParams>, lang: Lang): string {
  const p = st.p, L = lab(lang), f = facts(p);
  const rule = p.rule === "coin" ? tpl(L.ruleCoin, { coin: p.coin === "A" ? L.adopt : L.reject }) : L.ruleOwn;
  const acts = f.steps.map((s) => (s.action === "A" ? L.adopt : L.reject)).join(L.sep);
  const casc = f.firstCascade >= 0
    ? tpl(L.cascFrom, { i: f.firstCascade + 1, dir: f.steps[f.firstCascade].cascade === "up" ? L.up : L.down })
    : L.noCasc;
  return tpl(L.describe, {
    q: fixed(p.q, 2), right: f.right === "A" ? L.adopt : L.reject, rule, n: f.sig.length, acts, casc,
    tally: tpl(L.tally, { k: f.goodSignals, c: f.rightActions }), lim: fixed(f.limit, 3),
  });
}

function render(st: State<CascadeParams>, lang: Lang): string {
  const p = st.p, L = lab(lang), f = facts(p);
  const W = st.w, narrow = W < 480;
  const out: string[] = [];
  const optColor = (a: Action) => (a === "A" ? R.a : R.b);
  const sigColor = (s: Signal) => (s === "H" ? R.a : R.b);
  const rule = p.rule === "coin" ? tpl(L.ruleCoin, { coin: p.coin === "A" ? L.adopt : L.reject }) : L.ruleOwn;

  let y = 18;
  for (const ln of wrapText(tpl(L.head, { q: fixed(p.q, 2), right: f.right === "A" ? L.adopt : L.reject, rule }), W - 24, TYPE.body)) {
    out.push(text(12, y, ln, { "font-size": TYPE.body, fill: C.ink }));
    y += 17;
  }

  // The line of people. Row labels on the left, one column per person.
  const n = f.sig.length;
  const labW = Math.max(...[L.rowSignal, L.rowPublic, L.rowPost, L.rowAction].map((s) => labelWidth(s, 6.3, TYPE.small))) + 10;
  const x0 = 10 + labW, colW = Math.min(narrow ? 40 : 58, (W - x0 - 8) / n);
  const cx = (k: number) => x0 + colW * (k + 0.5);
  const rowY = { num: y + 12, sig: y + 36, pub: y + 64, post: y + 84, act: y + 114 };
  const rowLabel = (yy: number, s: string) => out.push(text(10, yy + 4, s, { "font-size": TYPE.small, class: "fig-t-muted" }));
  rowLabel(rowY.sig, L.rowSignal); rowLabel(rowY.pub, L.rowPublic); rowLabel(rowY.post, L.rowPost); rowLabel(rowY.act, L.rowAction);

  // three decimals, as in the text's table, where a column has room for them
  const digits = colW >= 38 ? 3 : 2;
  f.steps.forEach((s, k) => {
    const x = cx(k), sel = p.person === k + 1;
    const cell: string[] = [];
    cell.push(text(x, rowY.num, tpl(L.person, { i: k + 1 }), { "font-size": TYPE.small, "text-anchor": "middle", fill: sel ? R.mark : C.ink2, class: sel ? "fig-t-strong" : "" }));
    // the signal: a square outlined in the colour of the action it points to
    cell.push(el("rect", { x: x - 11, y: rowY.sig - 12, width: 22, height: 22, rx: 3, fill: C.paper, stroke: sigColor(s.signal), "stroke-width": 2 }));
    cell.push(text(x, rowY.sig + 4, s.signal, { "font-size": TYPE.label, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));
    cell.push(text(x, rowY.pub + 4, fixed(s.publicBefore, digits), { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted" }));
    cell.push(text(x, rowY.post + 4, fixed(s.posterior, digits), { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink }));
    // the action: a filled disc in the option's colour, with its initial
    cell.push(el("circle", { cx: x, cy: rowY.act, r: 12, fill: optColor(s.action), stroke: C.paper, "stroke-width": 1.5 }));
    cell.push(text(x, rowY.act + 4, s.action === "A" ? L.adoptShort : L.rejectShort, { "font-size": TYPE.small, "text-anchor": "middle", fill: C.paper, class: "fig-t-strong" }));
    // a dashed ring in the truth role around an action that is right
    if (s.action === f.right) cell.push(g({ class: "si-right" }, truthRing(x, rowY.act, 15.5, 1.8)));
    if (s.tie) cell.push(text(x, rowY.act + 28, L.tie, { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted" }));
    if (sel) cell.push(el("rect", { x: x - colW / 2 + 2, y: rowY.num - 12, width: colW - 4, height: rowY.act - rowY.num + 28, rx: 4, fill: "none", stroke: R.mark, "stroke-width": 1.2, "stroke-dasharray": MARK_DASH }));
    out.push(g({ "data-fig-hit": `person:${k + 1}`, style: "cursor:pointer" },
      el("rect", { x: x - colW / 2, y: rowY.num - 14, width: colW, height: rowY.act - rowY.num + 32, fill: "transparent" }), ...cell));
  });

  // The cascade bracket under the people whose action ignored their signal.
  let yb = rowY.act + 40;
  if (f.firstCascade >= 0) {
    const a = cx(f.firstCascade) - 12, b = cx(n - 1) + 12;
    out.push(el("path", { d: `M${a},${yb - 6} L${a},${yb} L${b},${yb} L${b},${yb - 6}`, fill: "none", stroke: R.mark, "stroke-width": 1.6 }));
    const lbl = L.cascade, lw = labelWidth(lbl, 6.3, TYPE.small);
    const lx = Math.min(Math.max((a + b) / 2, 10 + lw / 2), W - 10 - lw / 2);
    out.push(text(lx, yb + 15, lbl, { "font-size": TYPE.small, "text-anchor": "middle", fill: R.mark, class: "fig-t-strong" }));
    yb += 22;
  }
  yb += 10;
  for (const ln of wrapText(tpl(L.tally, { k: f.goodSignals, c: f.rightActions }), W - 24, TYPE.body)) {
    out.push(text(12, yb, ln, { "font-size": TYPE.body, fill: C.ink, class: "fig-t-strong" }));
    yb += 17;
  }
  out.push(truthRing(18, yb - 4, 6, 1.6));
  for (const ln of wrapText(tpl(L.rightNote, { right: f.right === "A" ? L.adopt : L.reject }), W - 44, TYPE.small)) {
    out.push(text(30, yb, ln, { "font-size": TYPE.small, fill: R.truth, class: "fig-t-strong" }));
    yb += 15;
  }
  for (const ln of wrapText(L.publicNote, W - 24, TYPE.small)) {
    out.push(text(12, yb, ln, { "font-size": TYPE.small, class: "fig-t-muted" }));
    yb += 15;
  }

  // The probability of the wrong cascade against q.
  const top = yb + 30, height = narrow ? 150 : 170;
  out.push(text(12, top - 14, L.chartTitle, { "font-size": TYPE.label, fill: C.ink, class: "fig-t-strong" }));
  const left = narrow ? 48 : 60, right = W - 14;
  const fr: Frame = { x: linear([0.5, 1], [left, right]), y: linear([0, 0.5], [top + height, top]), left, right, top, bottom: top + height, w: W };
  out.push(frameAxes(fr, { xTitle: L.xTitle, yTitle: L.yTitle, yCount: 5 }));
  const qs = Array.from({ length: 99 }, (_, k) => 0.505 + k * 0.005);
  out.push(curve(fr, qs, qs.map((q) => wrongCascadeLimit(q, "coin")), { stroke: C.ink, "stroke-width": 2.2 }));
  out.push(curve(fr, qs, qs.map((q) => wrongCascadeLimit(q, "own")), { stroke: C.ink2, "stroke-width": 1.8, "stroke-dasharray": "6 3" }));
  const cur = wrongCascadeLimit(p.q, p.rule as TieRule);
  out.push(el("line", { x1: fr.x(p.q), x2: fr.x(p.q), y1: fr.top, y2: fr.bottom, stroke: R.mark, "stroke-width": 1.2, "stroke-dasharray": MARK_DASH }));
  out.push(dots(fr, [[p.q, cur]], { fill: R.mark, r: 4.5 }));
  const lbl = tpl(L.atQ, { q: fixed(p.q, 2), v: fixed(cur, 3) }), lw = labelWidth(lbl, 6.3, TYPE.small);
  const lx = fr.x(p.q) + 8 + lw > fr.right ? fr.x(p.q) - 8 - lw : fr.x(p.q) + 8;
  out.push(text(lx, fr.y(cur) - 8, lbl, { "font-size": TYPE.small, fill: R.mark, class: "fig-t-strong fig-t-halo" }));
  const leg = legend(fr.left, fr.bottom + 46, fr.right - fr.left, [
    { kind: "line", color: C.ink, label: L.coinLine, width: 2.2 },
    { kind: "dash", color: C.ink2, label: L.ownLine, width: 1.8 },
  ]);
  out.push(leg.svg);
  return svg(W, fr.bottom + 46 + leg.height, describe(st, lang), ...out);
}

export default defineFigure({
  name: "si-cascade",
  title: { en: "An information cascade: people deciding in turn", zh: "信息级联：依次做决定的人" },
  labels,
  params,
  render: (st, lang) => render(st as State<CascadeParams>, lang),
  describe: (st, lang) => describe(st as State<CascadeParams>, lang),
  update(p, key) {
    const q = p as CascadeParams;
    if (key === "n") {
      let s = q.signals.slice(0, q.n);
      for (let k = s.length; k < q.n; k++) s += draw(q, k);
      return { ...q, signals: s, person: Math.min(q.person, q.n) };
    }
    return q;
  },
  actions: [
    { label: { en: "Flip this person's signal", zh: "改变这个人的信号" }, primary: true, run: (p) => flip(p as CascadeParams, Number(p.person)) },
    {
      label: { en: "Draw new signals", zh: "抽一组新信号" },
      run: (p) => {
        const q = { ...(p as CascadeParams), seed: Number(p.seed) + 1 };
        return { ...q, signals: Array.from({ length: q.n }, (_, k) => draw(q, k)).join("") };
      },
    },
  ],
  pointer(p, e) {
    if (e.phase !== "click" || !e.target?.startsWith("person:")) return null;
    return flip(p as CascadeParams, Number(e.target.split(":")[1]));
  },
  hint: {
    en: "Click a person to flip her signal, or pick a person and press the button.",
    zh: "点击一个人可以改变她的信号；也可以先选中一个人，再按按钮。",
  },
  snapshots: {
    // Person 2's L meets person 1's adoption: a tie, and the coin decides what follows.
    tie: (p) => ({ ...p, signals: "HLLLL" }),
    own: (p) => ({ ...p, rule: "own" }),
    // The first signal points the right way: a correct cascade from person 5.
    correct: (p) => ({ ...p, signals: "LHLLL" }),
  },
});
