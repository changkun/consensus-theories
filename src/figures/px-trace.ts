// A scripted run of single-decree Paxos, stepped one action at a time. The
// runs are the chapter's worked examples (src/sim/paxos-scenarios.ts): a
// proposer that takes over after a crash and must carry the chosen value on, a
// late accept request ignored because of a promise, a proposer that gets two
// different reports, and two proposers that keep overtaking each other. Either safety rule can be switched off; the same
// script then ends with two values chosen.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { FULL, type Rules, type World } from "../sim/paxos.ts";
import { SCENARIOS, scenario, type ScenarioName } from "../sim/paxos-scenarios.ts";
import { drawWorld, noteText, statusText, stepLabel } from "./lib/paxos-view.ts";

const labels = {
  zh: { step: "第 {i} 步，共 {n} 步。" },
  en: { step: "Step {i} of {n}." },
};

const params = {
  run: {
    kind: "choice", label: { en: "Trace", zh: "推演" }, default: "takeover", control: "buttons",
    options: [
      { value: "takeover", label: { en: "Takeover after a crash", zh: "崩溃后接手" } },
      { value: "late", label: { en: "A late message", zh: "迟到的消息" } },
      { value: "retry", label: { en: "Two reports", zh: "两份报告" } },
      { value: "duel", label: { en: "Dueling proposers", zh: "相互打断" } },
    ],
  },
  rules: {
    kind: "choice", label: { en: "Protocol", zh: "协议" }, default: "full", control: "select",
    options: [
      { value: "full", label: { en: "complete", zh: "完整的协议" } },
      { value: "no-adopt", label: { en: "proposers ignore reported values", zh: "提议者不沿用已接受的值" } },
      { value: "no-promise", label: { en: "acceptors break their promises", zh: "接受者不遵守承诺" } },
    ],
  },
} as const;

type P = { run: string; rules: string };

const rulesOf = (p: P): Rules => ({ promise: p.rules !== "no-promise", adopt: p.rules !== "no-adopt" });
const cache = new Map<string, World[]>();
function worlds(p: P): World[] {
  const key = `${p.run}/${p.rules}`;
  let ws = cache.get(key);
  if (!ws) { ws = scenario(p.run as ScenarioName, p.rules === "full" ? FULL : rulesOf(p)); cache.set(key, ws); }
  return ws;
}
const at = (p: P, t: number) => { const ws = worlds(p); return Math.max(0, Math.min(ws.length - 1, Math.round(t))); };

function describe(st: State<P>, lang: "en" | "zh"): string {
  const ws = worlds(st.p);
  const i = at(st.p, st.t);
  const L = labels[lang] ?? labels.en;
  return `${L.step.replace("{i}", String(i)).replace("{n}", String(ws.length - 1))} ${noteText(ws[i], i ? ws[i - 1] : null, lang)} ${statusText(ws[i], lang)}${lang === "zh" ? "。" : "."}`;
}

function render(st: State<P>, lang: "en" | "zh"): string {
  const ws = worlds(st.p);
  const i = at(st.p, st.t);
  return drawWorld(ws[i], { w: st.w, uid: st.uid, lang, desc: describe(st, lang), prev: i ? ws[i - 1] : null });
}

// The step each run is about: the forced phase 2, the accept request that
// comes too late, the choice between two reports, the first request ignored.
const POSTER: Record<string, number> = { takeover: 15, late: 12, retry: 22, duel: 10 };

export default defineFigure({
  name: "px-trace",
  title: { en: "A trace of single-decree Paxos, one action at a time", zh: "单值 Paxos 的一次推演，逐步进行" },
  labels,
  params,
  timeline: {
    duration: (p) => worlds(p as P).length - 1,
    rate: 0.8,
    discrete: true,
    keyframes: (p, lang) => SCENARIOS[(p as P).run as ScenarioName].map((line, k) => ({ t: k + 1, label: stepLabel(line, lang) })),
    poster: (p) => POSTER[(p as P).run] ?? 0,
  },
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
});
