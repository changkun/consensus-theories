// The run of Figure 8 of the Raft paper, step by step, with either rule of
// §5.4 switched off. The phases (a) to (c) are common; ending (d) lets S5 win
// term 5 and replace the entry of term 2 that S1 had copied to a majority,
// ending (e) lets S1 first copy an entry of its own term 4 to a majority.
// Every run is a Go test of code/raft (TestFigure8 and the tests with a rule
// switched off), event for event; test/raft.test.ts compares the traces and
// pins every row the figure draws.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { svg, text } from "bookkit/figures/lib/svg.ts";
import { NO_COMMIT_RULE, NO_ELECTION_RULE, SAFE, type Rules } from "../sim/raft.ts";
import type { Frame } from "../sim/raft-cluster.ts";
import { figure8, type Ending, type StepRun } from "../sim/raft-scenarios.ts";
import { banner, diffText, drawLogs, para, violationText } from "./lib/raft-view.ts";

const labels = {
  zh: {
    step: "第 {i} 步，共 {n} 步。", start: "开始时五台服务器的日志都只有索引 1 处任期 1 的一条。",
    phase: "（{p}）", net: "网络：", whole: "连通", sep: " 与 ",
  },
  en: {
    step: "Step {i} of {n}.", start: "At the start each of the five servers holds one entry, of term 1, at index 1.",
    phase: "({p}) ", net: "Network: ", whole: "connected", sep: " | ",
  },
};

const params = {
  rules: {
    kind: "choice", label: { en: "Protocol", zh: "协议" }, default: "safe", control: "select",
    options: [
      { value: "safe", label: { en: "complete", zh: "完整的协议" } },
      { value: "no-commit-rule", label: { en: "without the commit rule", zh: "去掉提交规则" } },
      { value: "no-election-rule", label: { en: "without the election restriction", zh: "去掉选举限制" } },
    ],
  },
  end: {
    kind: "choice", label: { en: "Ending", zh: "结局" }, default: "d", control: "buttons",
    options: [
      { value: "d", label: { en: "(d) S5 is elected", zh: "（d）S5 当选" } },
      { value: "e", label: { en: "(e) S1 commits first", zh: "（e）S1 先提交" } },
    ],
  },
} as const;

type P = { rules: string; end: string };
const RULES: Record<string, Rules> = { safe: SAFE, "no-commit-rule": NO_COMMIT_RULE, "no-election-rule": NO_ELECTION_RULE };
const cache = new Map<string, StepRun>();
function run(p: P): StepRun {
  const key = `${p.rules}/${p.end}`;
  let r = cache.get(key);
  if (!r) { r = figure8(p.end as Ending, RULES[p.rules] ?? SAFE); cache.set(key, r); }
  return r;
}
const START = 5; // frames[5] follows the five recoveries
const at = (p: P, t: number) => Math.max(0, Math.min(run(p).steps.length, Math.round(t)));
const frameAt = (r: StepRun, i: number): Frame => r.frames[i === 0 ? START : r.stepEnds[i - 1]];

function netText(f: Frame, lang: "en" | "zh"): string {
  const L = labels[lang];
  const groups = new Map<number, number[]>();
  f.group.slice(1).forEach((gr, k) => groups.set(gr, [...(groups.get(gr) ?? []), k + 1]));
  if (groups.size < 2) return L.net + L.whole;
  return L.net + [...groups.values()].map((ids) => `{${ids.map((id) => `S${id}`).join(lang === "zh" ? "、" : ", ")}}`).join(L.sep);
}

function stepText(p: P, i: number, lang: "en" | "zh"): string {
  const r = run(p);
  if (i === 0) return labels[lang].start;
  const s = r.steps[i - 1];
  return `${labels[lang].phase.replace("{p}", s.phase ?? "")}${lang === "zh" ? s.zh : s.en}${lang === "zh" ? "。" : "."}`;
}

// The violations that appear in step i, the first of them spelled out.
function newViolation(p: P, i: number, lang: "en" | "zh"): string {
  if (i === 0) return "";
  const r = run(p);
  const before = frameAt(r, i - 1).violations.length, now = frameAt(r, i).violations;
  return now.length > before ? violationText(now[before], lang) : "";
}

function describe(st: State<P>, lang: "en" | "zh"): string {
  const r = run(st.p), i = at(st.p, st.t);
  const f = frameAt(r, i);
  const head = labels[lang].step.replace("{i}", String(i)).replace("{n}", String(r.steps.length));
  const logs = f.nodes.map((n) => `S${n.id} ${n.down ? "x" : n.role[0]}${n.term} [${n.log.map((e) => e.term).join(",")}]`).join("; ");
  const what = i === 0 ? "" : `${diffText(frameAt(r, i - 1).nodes, f.nodes, lang)} ${newViolation(st.p, i, lang)}`;
  return `${head} ${stepText(st.p, i, lang)} ${what} ${logs}.`.replace(/\s+/g, " ").trim();
}

function render(st: State<P>, lang: "en" | "zh"): string {
  const W = st.w, narrow = W < 480, pad = narrow ? 6 : 10;
  const r = run(st.p), i = at(st.p, st.t);
  const f = frameAt(r, i), prev = i ? frameAt(r, i - 1) : null;
  let y = 14;
  const net = text(pad + 2, y, netText(f, lang), { "font-size": TYPE.small, fill: C.ink2 });
  y += 8;
  // Entries that are new in this step are outlined in the mark color.
  const logs = drawLogs(f.nodes, { x: pad + 4, y, w: W - 2 * pad - 8, lang, cols: 4, prev: prev?.nodes });
  y += logs.h + 10;
  const b = banner(f, pad, y, W - 2 * pad - 24, lang);
  y += 34;
  const what = i === 0 ? labels[lang].start : `${diffText(prev!.nodes, f.nodes, lang)} ${newViolation(st.p, i, lang)}`.trim();
  const v = para(what, pad + 2, y + 10, W - 2 * pad - 4, narrow ? 5 : 3);
  return svg(W, y + v.h + 2, describe(st, lang), net, logs.svg, b, v.svg);
}

// The step each pair of settings is about: S5 elected in term 5 for ending
// (d), S2 elected in term 6 for ending (e).
const POSTER: Record<string, number> = { d: 9, e: 11 };

export default defineFigure({
  name: "rf-fig8",
  title: { en: "Figure 8 of the Raft paper, step by step", zh: "Raft 论文图 8 的一次执行，逐步进行" },
  labels: { en: {}, zh: {} },
  params,
  timeline: {
    duration: (p) => run(p as P).steps.length,
    rate: 0.7,
    discrete: true,
    keyframes: (p, lang) => run(p as P).steps.map((s, k) => ({ t: k + 1, label: `${labels[lang].phase.replace("{p}", s.phase ?? "")}${lang === "zh" ? s.zh : s.en}` })),
    poster: (p) => POSTER[(p as P).end] ?? 0,
  },
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    "no-commit-rule": (p) => ({ ...p, rules: "no-commit-rule" }),
    "no-election-rule-e": (p) => ({ ...p, rules: "no-election-rule", end: "e" }),
  },
});
