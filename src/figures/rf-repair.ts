// The run of Figure 7 of the Raft paper, one event at a time: S1 is elected
// leader of term 8 with the paper's top log, and brings the six follower logs
// (a) to (f) into line with its own by the consistency check of AppendEntries.
// The run is TestFigure7 of code/raft/scenario_test.go, event for event
// (src/sim/raft-scenarios.ts, FIG7; test/raft.test.ts compares the traces).
// Runs of clock ticks are one position of the timeline.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { el, svg, text } from "bookkit/figures/lib/svg.ts";
import type { Frame } from "../sim/raft-cluster.ts";
import { FIG7, FIG7_NAMES, figure7 } from "../sim/raft-scenarios.ts";
import { banner, drawLogs, eventText, para, tickText } from "./lib/raft-view.ts";

const labels = {
  zh: {
    step: "第 {i} 个事件，共 {n} 个。",
    start: "开始时 S1 持有论文图 7 顶上那份日志，S2 至 S7 持有跟随者的日志 (a) 至 (f)。S5（日志 d）曾是任期 7 的领导者，S1、S2、S3 在任期 7 投给了它；它已经崩溃。",
    next: "S1 下一次发给这台服务器的索引（nextIndex）",
  },
  en: {
    step: "Event {i} of {n}.",
    start: "At the start S1 holds the top log of the paper's Figure 7 and S2 to S7 hold the follower logs (a) to (f). S5 (log d) was the leader of term 7, elected with the votes of S1, S2 and S3; it has crashed.",
    next: "the index S1 will send this server next (nextIndex)",
  },
};

// The positions of the timeline: indices into the run's frames, a run of
// ticks of one clock merged into one position.
interface Pos { frame: number; prev: number; ticks: number } // prev: the frame before the position's first event
const RUN = figure7();
// The run's first event crashes S5, the leader of term 7; the figure starts
// after it, so S5 is down from the first position on.
const START = RUN.stepEnds[0];
const POS: Pos[] = (() => {
  const out: Pos[] = [{ frame: START, prev: START, ticks: 0 }];
  const f = RUN.frames;
  for (let i = START + 1; i < f.length; i++) {
    const ev = f[i].ev!;
    const last = out[out.length - 1];
    const prevEv = f[last.frame].ev;
    if (ev.t === "tick" && prevEv?.t === "tick" && prevEv.id === ev.id && last.ticks > 0) { last.frame = i; last.ticks++; continue; }
    out.push({ frame: i, prev: i - 1, ticks: ev.t === "tick" ? 1 : 0 });
  }
  return out;
})();

// The first position of each step of FIG7 after the crash.
const STEP_AT = RUN.stepEnds.map((_, k) => (k === 0 ? 0 : POS.findIndex((p) => p.frame > RUN.stepEnds[k - 1])));

// The poster: S6 has just accepted at index 5, S3 and S7 are still being
// probed, so the carets stand at different places.
const POSTER = POS.findIndex((p) => {
  const ev = RUN.frames[p.frame].ev;
  return ev?.t === "deliver" && ev.m.kind === "AppendEntriesReply" && ev.m.from === 6 && ev.m.success;
});

type P = Record<string, never>;
const at = (t: number) => Math.max(0, Math.min(POS.length - 1, Math.round(t)));

function note(i: number, lang: "en" | "zh"): string {
  const p = POS[i], f: Frame[] = RUN.frames;
  if (i === 0) return labels[lang].start;
  const ev = f[p.frame].ev!;
  if (ev.t === "tick") return tickText([ev.id], p.ticks, f[p.prev], f[p.frame], lang);
  return eventText(ev, f[p.prev], f[p.frame], lang);
}

function describe(st: State<P>, lang: "en" | "zh"): string {
  const i = at(st.t);
  const step = labels[lang].step.replace("{i}", String(i)).replace("{n}", String(POS.length - 1));
  return `${step} ${note(i, lang)}`;
}

function touched(i: number): Set<number> {
  const ev = RUN.frames[POS[i].frame].ev;
  if (!ev || i === 0) return new Set();
  if ("m" in ev) return new Set([ev.m.to]);
  if ("id" in ev) return new Set([ev.id]);
  return new Set();
}

function render(st: State<P>, lang: "en" | "zh"): string {
  const W = st.w, narrow = W < 480, pad = narrow ? 6 : 10;
  const i = at(st.t);
  const f = RUN.frames[POS[i].frame];
  const logs = drawLogs(f.nodes, { x: pad + 4, y: 6, w: W - 2 * pad - 8, lang, cols: 12, names: FIG7_NAMES, next: true, active: touched(i) });
  let y = 6 + logs.h + 10;
  const key = el("path", { d: `M${pad + 8},${y - 4}l-4,5h8z`, fill: C.ink }) + text(pad + 18, y + 1, labels[lang].next, { "font-size": TYPE.small, fill: C.ink2 });
  y += 14;
  const b = banner(f, pad, y, W - 2 * pad, lang);
  y += 36;
  const n = para(note(i, lang), pad + 2, y + 12, W - 2 * pad - 4, narrow ? 6 : 3);
  return svg(W, y + n.h + 2, describe(st, lang), logs.svg, key, b, n.svg);
}

export default defineFigure({
  name: "rf-repair",
  title: { en: "Figure 7 of the Raft paper, run event by event", zh: "Raft 论文图 7 的一次执行，逐个事件" },
  labels: { en: {}, zh: {} },
  params: {},
  timeline: {
    duration: () => POS.length - 1,
    rate: 2,
    discrete: true,
    keyframes: (_p, lang) => FIG7.slice(1).map((s, k) => ({ t: STEP_AT[k + 1], label: lang === "zh" ? s.zh : s.en })),
    poster: () => POSTER,
  },
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
});
