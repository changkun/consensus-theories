// The chapter's worked example of the garbage can model, one period at a time:
// three choices, four problems, two decision makers (src/sim/garbage-can.ts,
// workedExample). Each column is a choice with its requirement and the energy
// spent on it; the strip below is the history. The movement rule can be
// switched off for problems, decision makers, or both, and the same world then
// decides differently.
//
// Marks (lib/marks.ts): problems (squares) and decision makers (circles) are not
// options and are drawn in ink; magenta marks what moved this period. A choice
// once made is framed in seal red on the decided tint, its column and its cell
// in the history, with how it was made written in the cell (解, 忽, 逃). A choice
// that has not entered yet has a dashed outline in the shared mark dash.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { decidedFrame, MARK_DASH } from "./lib/marks.ts";
import { run, workedExample, type Movement, type Run, type Style } from "../sim/garbage-can.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    choice: "决策机会 {c}", enters: "第 {t} 期出现", pending: "尚未出现", open: "待决",
    made: "第 {t} 期做出", need: "需要", spent: "已投入", period: "第 {t} 期", start: "开始之前",
    rest: "休息的决策者", solved: "已解决的问题", restLine: "{rest}：{r}　{solved}：{s}", none: "无", history: "历史", p: "期",
    resolution: "解决", oversight: "忽略", flight: "逃离",
    rS: "解", oS: "忽", fS: "逃",
    m0: "甲", m1: "乙",
    describe: "{when}。{states}",
    st: "{c}：{s}",
    stOpen: "待决，挂着 {k} 个问题，需要 {r}，已投入 {e}",
    stMade: "第 {t} 期以{style}做出",
    stPending: "尚未出现",
    sep: "；",
    summary: "这六期里的决定：{list}。",
    noneMade: "这六期里没有做出任何决定",
    item: "{c} 第 {t} 期{style}",
    unsolved: "{k} 个问题没有解决",
    evEnter: "{c} 出现", evMade: "{c} 以{style}做出", evNone: "没有新的机会，也没有做出决定",
  },
  en: {
    choice: "Choice {c}", enters: "enters in period {t}", pending: "not yet entered", open: "open",
    made: "made in period {t}", need: "required", spent: "expended", period: "Period {t}", start: "Before period 1",
    rest: "Resting", solved: "Resolved problems", restLine: "{rest}: {r}; {solved}: {s}", none: "none", history: "History", p: "period",
    resolution: "resolution", oversight: "oversight", flight: "flight",
    rS: "R", oS: "O", fS: "F",
    m0: "X", m1: "Y",
    describe: "{when}. {states}",
    st: "{c}: {s}",
    stOpen: "open, {k} {k:problem/problems} attached, required {r}, expended {e}",
    stMade: "made by {style} in period {t}",
    stPending: "not yet entered",
    sep: "; ",
    summary: "Decisions in the six periods: {list}.",
    noneMade: "No decision in the six periods",
    item: "{c} in period {t} by {style}",
    unsolved: "{k} {k:problem/problems} unresolved",
    evEnter: "{c} enters", evMade: "{c} made by {style}", evNone: "no choice enters, none is made",
  },
};

const params = {
  movement: {
    kind: "choice", label: { en: "Who moves", zh: "谁会移动" }, default: "both", control: "select",
    options: [
      { value: "both", label: { en: "problems and decision makers", zh: "问题和决策者都会移动" } },
      { value: "makers", label: { en: "decision makers only", zh: "只有决策者移动" } },
      { value: "problems", label: { en: "problems only", zh: "只有问题移动" } },
      { value: "neither", label: { en: "neither", zh: "都不移动" } },
    ],
  },
} as const;

type P = { movement: string };

const NAMES = ["U", "V", "W"];
const LETTER: Record<Style, "rS" | "oS" | "fS"> = { resolution: "rS", oversight: "oS", flight: "fS" };
const cache = new Map<string, Run>();
function history(p: P): Run {
  let r = cache.get(p.movement);
  if (!r) { r = run(workedExample(p.movement as Movement)); cache.set(p.movement, r); }
  return r;
}
const PERIODS = 6;
const at = (t: number) => Math.max(0, Math.min(PERIODS, Math.round(t)));
const fmt = (x: number) => (Math.round(x * 10) / 10).toFixed(1);

function styleName(s: Style, L: typeof labels.zh) { return L[s]; }

function describe(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const r = history(st.p), t = at(st.t);
  const when = t === 0 ? L.start : tpl(L.period, { t });
  if (t === 0) return tpl(L.describe, { when, states: "" }).trim();
  const P = r.periods[t - 1];
  const states = NAMES.map((c, i) => {
    const d = r.decisions.find((x) => x.choice === i && x.period <= t);
    const s = P.choice[i] === 0 ? L.stPending
      : d ? tpl(L.stMade, { t: d.period, style: styleName(d.style, L) })
        : tpl(L.stOpen, { k: P.problem.filter((x) => x === i).length, r: fmt(P.required[i]), e: fmt(P.expended[i]) });
    return tpl(L.st, { c, s });
  }).join(L.sep);
  return tpl(L.describe, { when, states }) + (lang === "zh" ? "。" : ".");
}

function summary(r: Run, L: typeof labels.zh): string {
  if (!r.decisions.length) return L.noneMade;
  const list = r.decisions.map((d) => tpl(L.item, { c: NAMES[d.choice], t: d.period, style: styleName(d.style, L) })).join(L.sep);
  const unsolved = r.stats.KW ? L.sep + tpl(L.unsolved, { k: r.stats.KW }) : "";
  return tpl(L.summary, { list: list + unsolved });
}

// What happens in period t: the choices that enter and the decisions made.
function events(r: Run, t: number, L: typeof labels.zh): string {
  const entry = workedExample().choiceEntry;
  const ev = [
    ...NAMES.filter((_, i) => entry[i] === t).map((c) => tpl(L.evEnter, { c })),
    ...r.decisions.filter((d) => d.period === t).map((d) => tpl(L.evMade, { c: NAMES[d.choice], style: styleName(d.style, L) })),
  ];
  return ev.length ? ev.join(L.sep) : L.evNone;
}

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const r = history(st.p), t = at(st.t);
  const W = st.w, narrow = W < 480;
  const pad = narrow ? 8 : 16;
  const cw = (W - 2 * pad) / 3;
  const out: string[] = [];
  const P = t ? r.periods[t - 1] : null;
  const prev = t > 1 ? r.periods[t - 2] : null;
  const fs = narrow ? TYPE.small : TYPE.body;

  out.push(text(pad, 18, t === 0 ? L.start : tpl(L.period, { t }), { "font-size": TYPE.title, class: "fig-t-strong", fill: C.ink }));

  // One column per choice.
  const top = 32, colH = narrow ? 168 : 156;
  for (let i = 0; i < 3; i++) {
    const x0 = pad + i * cw + 3, w = cw - 6;
    const state = P ? P.choice[i] : 0;
    const d = r.decisions.find((x) => x.choice === i && x.period <= t);
    const justMade = d && d.period === t;
    if (d) out.push(decidedFrame(x0, top, w, colH, 6, justMade ? 2.4 : 1.6));
    else out.push(el("rect", { x: x0, y: top, width: w, height: colH, rx: 6, fill: C.panel, stroke: state === 1 ? C.ink2 : C.rule, "stroke-width": 1.2, "stroke-dasharray": state === 0 ? MARK_DASH : undefined }));
    out.push(text(x0 + 8, top + 18, tpl(L.choice, { c: NAMES[i] }), { "font-size": fs, class: "fig-t-strong", fill: C.ink }));
    const entry = workedExample().choiceEntry[i];
    out.push(text(x0 + 8, top + 34, tpl(L.enters, { t: entry }), { "font-size": TYPE.small, class: "fig-t-muted" }));
    // Status line.
    // Status: when a choice was made goes on one line, the style on the next.
    const sLines = state === 0 ? [L.pending] : d ? [tpl(L.made, { t: d.period }), L[d.style]] : [L.open];
    sLines.forEach((ln, k) => out.push(text(x0 + 8, top + 52 + k * 14, ln, { "font-size": TYPE.small, fill: d ? C.ink : C.ink2, class: d ? "fig-t-strong" : "" })));
    if (!P || state === 0) continue;
    // Requirement and energy, on a common scale of 0 to 4.
    const gx = x0 + 8, gw = w - 16, gy = top + 84;
    const sc = (v: number) => (Math.min(v, 4.4) / 4.4) * gw;
    const req = d ? (r.periods[d.period - 1].required[i]) : P.required[i];
    const exp = P.expended[i];
    out.push(text(gx, gy, `${L.need} ${fmt(req)}`, { "font-size": TYPE.small, fill: C.ink2 }));
    out.push(el("rect", { x: gx, y: gy + 4, width: gw, height: 8, fill: C.grid, rx: 2 }));
    if (req > 0) out.push(el("rect", { x: gx, y: gy + 4, width: sc(req), height: 8, fill: "none", stroke: C.ink, "stroke-width": 1.4, rx: 2 }));
    out.push(text(gx, gy + 28, `${L.spent} ${fmt(exp)}`, { "font-size": TYPE.small, fill: C.ink2 }));
    out.push(el("rect", { x: gx, y: gy + 32, width: gw, height: 8, fill: C.grid, rx: 2 }));
    if (exp > 0) out.push(el("rect", { x: gx, y: gy + 32, width: sc(exp), height: 8, fill: C.ink2, rx: 2 }));
    // Who is here this period: decision makers (circles) and problems (squares).
    const yy = top + colH - 18;
    let cx = gx + 9;
    for (let k = 0; k < 2; k++) if (P.maker[k] === i) {
      const moved = prev ? prev.maker[k] !== i : false;
      out.push(el("circle", { cx, cy: yy, r: 9, fill: C.paper, stroke: moved ? R.mark : C.ink, "stroke-width": moved ? 2.2 : 1.2 }));
      out.push(text(cx, yy + 4, L[`m${k}` as "m0"], { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink }));
      cx += 22;
    }
    const solvedHere = d && d.period === t ? d.solved : [];
    for (let j = 0; j < 4; j++) if (P.problem[j] === i || solvedHere.includes(j)) {
      const moved = prev ? prev.problem[j] !== i : false;
      out.push(el("rect", { x: cx - 8, y: yy - 8, width: 16, height: 16, rx: 2, fill: C.paper, stroke: moved ? R.mark : C.ink, "stroke-width": moved ? 2.2 : 1.2 }));
      out.push(text(cx, yy + 4, String(j + 1), { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink }));
      cx += 20;
    }
  }

  // Resting decision makers and solved problems.
  let y = top + colH + 22;
  if (P) {
    const resting = [0, 1].filter((k) => P.maker[k] === -1).map((k) => L[`m${k}` as "m0"]);
    const solved = [0, 1, 2, 3].filter((j) => P.problem[j] === -3).map((j) => String(j + 1));
    const line = tpl(L.restLine, { rest: L.rest, r: resting.join(" ") || L.none, solved: L.solved, s: solved.join(" ") || L.none });
    out.push(text(pad, y, line, { "font-size": TYPE.small, class: "fig-t-muted" }));
  }

  // History strip: rows A, B, C; columns periods 1..6.
  y += 22;
  out.push(text(pad, y, L.history, { "font-size": fs, class: "fig-t-strong", fill: C.ink }));
  const lw = narrow ? 22 : 30, cellW = Math.min(48, (W - 2 * pad - lw) / PERIODS), cellH = 20;
  const gx0 = pad + lw;
  for (let tt = 1; tt <= PERIODS; tt++) out.push(text(gx0 + (tt - 0.5) * cellW, y + 2, String(tt), { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted" }));
  for (let i = 0; i < 3; i++) {
    const yr = y + 8 + i * (cellH + 4);
    out.push(text(pad, yr + 14, NAMES[i], { "font-size": TYPE.small, fill: C.ink }));
    for (let tt = 1; tt <= PERIODS; tt++) {
      const x = gx0 + (tt - 1) * cellW + 1;
      if (tt > t) { out.push(el("rect", { x, y: yr, width: cellW - 2, height: cellH, fill: "none", stroke: C.grid })); continue; }
      const Q = r.periods[tt - 1];
      const d = r.decisions.find((z) => z.choice === i && z.period === tt);
      if (Q.choice[i] === 0) out.push(el("rect", { x, y: yr, width: cellW - 2, height: cellH, fill: "none", stroke: C.grid }));
      else if (d) {
        out.push(`<g class="ag-made">${decidedFrame(x, yr, cellW - 2, cellH, 2.5, 1.6)}${text(x + (cellW - 2) / 2, yr + 14, L[LETTER[d.style]], { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" })}</g>`);
      } else if (Q.choice[i] === 2) out.push(el("rect", { x, y: yr, width: cellW - 2, height: cellH, fill: C.grid, rx: 2 }));
      else {
        const k = Q.problem.filter((z) => z === i).length;
        out.push(el("rect", { x, y: yr, width: cellW - 2, height: cellH, fill: C.panel, stroke: C.ink3, rx: 2 }));
        if (k) out.push(text(x + (cellW - 2) / 2, yr + 14, String(k), { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink }));
      }
    }
  }
  y += 8 + 3 * (cellH + 4) + 6;
  // Legend: a decision made is framed; the letter in it says how.
  let lx = pad;
  for (const s of ["resolution", "oversight", "flight"] as Style[]) {
    out.push(decidedFrame(lx, y, 16, 14, 2.5, 1.4));
    out.push(text(lx + 8, y + 11, L[LETTER[s]], { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));
    out.push(text(lx + 21, y + 11, L[s], { "font-size": TYPE.small, class: "fig-t-muted" }));
    // "resolution" is wider than its Chinese label; keep it clear of the next box
    lx += narrow ? (lang === "zh" ? 74 : 86) : 96;
  }
  y += 30;
  const sumLines = wrapText(summary(r, L), W - 2 * pad, TYPE.small);
  sumLines.forEach((ln, k) => out.push(text(pad, y + k * 16, ln, { "font-size": TYPE.small, fill: C.ink })));
  y += sumLines.length * 16;
  return svg(W, y + 4, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "ag-trace",
  title: { en: "The garbage can model on a small world, one period at a time", zh: "小世界里的垃圾桶模型，逐期推演" },
  labels,
  params,
  timeline: {
    duration: () => PERIODS,
    rate: 0.8,
    discrete: true,
    unit: { symbol: { en: "", zh: "期" }, value: (t, _p, lang) => (lang === "zh" ? String(Math.round(t)) : `period ${Math.round(t)}`) },
    keyframes: (p, lang) => Array.from({ length: PERIODS }, (_, k) => ({ t: k + 1, label: events(history(p as P), k + 1, labels[lang] ?? labels.en) })),
    poster: () => 4,
  },
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    makers: (p) => ({ ...p, movement: "makers" }),
    problems: (p) => ({ ...p, movement: "problems" }),
    neither: (p) => ({ ...p, movement: "neither" }),
  },
});
