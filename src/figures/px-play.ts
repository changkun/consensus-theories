// Single-decree Paxos with the reader as the network: every message in flight
// can be delivered or lost, in any order, and any process can be crashed. The
// figure replays the reader's actions from the start on every draw, so the
// state is a pure function of the log.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { FULL, init, step, type Action, type Rules, type World } from "../sim/paxos.ts";
import { drawWorld, noteText, statusText } from "./lib/paxos-view.ts";

const labels = { zh: {}, en: {} };

// The log: actions separated by spaces. p1: P1 proposes. d7 / x7 / u7: deliver /
// lose / deliver a copy of message 7. cA2 / rA2: crash / recover A2 (cP1 for a proposer).
const TOKEN = /^(p\d|[dxu]\d+|[cr][AP]\d)$/;
const parse = (log: string): string[] => log.split(/\s+/).filter(Boolean);
function toAction(tok: string): Action {
  if (tok[0] === "p") return { t: "propose", p: Number(tok.slice(1)) };
  if (tok[0] === "d") return { t: "deliver", m: Number(tok.slice(1)) };
  if (tok[0] === "x") return { t: "drop", m: Number(tok.slice(1)) };
  if (tok[0] === "u") return { t: "dup", m: Number(tok.slice(1)) };
  return { t: tok[0] === "c" ? "crash" : "recover", who: tok.slice(1) };
}

const params = {
  acceptors: {
    kind: "choice", label: { en: "Acceptors", zh: "接受者" }, default: 3, control: "buttons",
    options: [{ value: 3, label: { en: "3", zh: "3 个" } }, { value: 5, label: { en: "5", zh: "5 个" } }],
  },
  click: {
    kind: "choice", label: { en: "A click on a message", zh: "点击消息" }, default: "deliver", control: "buttons",
    options: [
      { value: "deliver", label: { en: "delivers it", zh: "送达" } },
      { value: "drop", label: { en: "loses it", zh: "丢失" } },
      { value: "dup", label: { en: "delivers a copy", zh: "重复送达" } },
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
  log: {
    kind: "data", label: { en: "Actions so far", zh: "已做的操作" }, default: "",
    validate: (v: string) => (parse(v).every((t) => TOKEN.test(t)) ? undefined : "expected actions like p1 d3 x4 u5 cA2 rA2"),
  },
} as const;

type P = { acceptors: number; click: string; rules: string; log: string };

const rulesOf = (p: P): Rules => (p.rules === "full" ? FULL : { promise: p.rules !== "no-promise", adopt: p.rules !== "no-adopt" });

function replay(p: P): { w: World; prev: World | null } {
  let w = init(Number(p.acceptors), ["X", "Y"]);
  let prev: World | null = null;
  const rules = rulesOf(p);
  for (const tok of parse(p.log)) { prev = w; w = step(w, toAction(tok), rules); }
  return { w, prev };
}
const add = (p: P, tok: string): P => ({ ...p, log: `${p.log} ${tok}`.trim() });

function describe(st: State<P>, lang: "en" | "zh"): string {
  const { w, prev } = replay(st.p);
  return `${noteText(w, prev, lang)} ${statusText(w, lang)}${lang === "zh" ? "。" : "."}`;
}

export default defineFigure({
  name: "px-play",
  title: { en: "Single-decree Paxos with the reader as the network", zh: "单值 Paxos：由读者充当网络" },
  labels,
  params,
  render: (st, lang) => {
    const s = st as State<P>;
    const { w, prev } = replay(s.p);
    return drawWorld(w, { w: s.w, uid: s.uid, lang, desc: describe(s, lang), prev, hit: true });
  },
  describe: (st, lang) => describe(st as State<P>, lang),
  // Changing the number of acceptors starts over: the log names messages of the old run.
  update: (p, key) => (key === "acceptors" ? { ...p, log: "" } : p),
  pointer(p, e) {
    if (e.phase !== "click" || !e.target) return null;
    const q = p as P;
    if (e.target[0] === "m") return add(q, `${q.click === "drop" ? "x" : q.click === "dup" ? "u" : "d"}${e.target.slice(1)}`);
    const { w } = replay(q);
    const proc = e.target[0] === "P" ? w.proposers[Number(e.target.slice(1)) - 1] : w.acceptors[Number(e.target.slice(1)) - 1];
    return proc ? add(q, `${proc.up ? "c" : "r"}${e.target}`) : null;
  },
  actions: [
    { label: { en: "P1 proposes", zh: "P1 发起提案" }, run: (p) => add(p as P, "p1"), enabled: (p) => replay(p as P).w.proposers[0].up },
    { label: { en: "P2 proposes", zh: "P2 发起提案" }, run: (p) => add(p as P, "p2"), enabled: (p) => replay(p as P).w.proposers[1].up },
    {
      label: { en: "Deliver the oldest message", zh: "送达最早的一条消息" }, primary: true,
      run: (p) => { const w = replay(p as P).w; return w.inflight.length ? add(p as P, `d${Math.min(...w.inflight.map((m) => m.id))}`) : p; },
      enabled: (p) => replay(p as P).w.inflight.length > 0,
    },
    {
      label: { en: "Lose the oldest message", zh: "丢失最早的一条消息" },
      run: (p) => { const w = replay(p as P).w; return w.inflight.length ? add(p as P, `x${Math.min(...w.inflight.map((m) => m.id))}`) : p; },
      enabled: (p) => replay(p as P).w.inflight.length > 0,
    },
    { label: { en: "Undo", zh: "撤销一步" }, run: (p) => ({ ...p, log: parse((p as P).log).slice(0, -1).join(" ") }), enabled: (p) => parse((p as P).log).length > 0 },
  ],
  hint: {
    en: "Start a proposal, then click a message to deliver it, lose it, or deliver a copy of it. Click a process to crash it, and again to bring it back.",
    zh: "先让一个提议者发起提案，再点击一条消息把它送达、让它丢失，或者重复送达。点击一个进程可以让它崩溃，再点一次让它恢复。",
  },
  snapshots: {
    // P1's proposal goes through undisturbed.
    decided: (p) => ({ ...p, log: "p1 d1 d2 d4 d5 d6 d7" }),
  },
});
