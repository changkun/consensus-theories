// A Raft cluster the reader drives: advance the clocks, send client commands,
// crash and restart servers (by a click or by the chooser and its button),
// cut the leader off with one follower. The strip
// on top shows every server's role and term over the ticks so far, and the
// stretches in which no leader could commit; below are the logs. The cluster
// runs in lockstep (src/sim/raft-play.ts): the network is much faster than a
// tick, as §5.6 of the paper asks. The reader's actions are kept as a string
// and replayed from the start, so the state is a pure function of it.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { el, g, hatch, svg, text } from "bookkit/figures/lib/svg.ts";
import { TOKEN, parseActions, pauses, play, type Note, type Play } from "../sim/raft-play.ts";
import { committedTo, drawLogs, fill, para } from "./lib/raft-view.ts";
import { cross } from "./lib/marks.ts";

const labels = {
  zh: {
    tick: "第 {k} 个周期", idle: "无领导者", leaderKey: "领导者（数字是任期）", candKey: "候选人", follKey: "跟随者",
    none: "还没有经过任何时钟周期。", noLeader: "现在没有能提交的领导者", leads: "S{s} 是任期 {t} 的领导者",
    committed: "已提交到索引 {c}", nothing: "尚无条目提交",
    pauses: "无领导者的时段：{p}。", range: "第 {a}–{b} 个周期", one: "第 {a} 个周期",
    // Notes.
    n_tick: "时钟走了 {k} 个周期。", n_many: "其间服务器一共发起了 {k} 次选举。", n_stood: "{who} 的选举超时到期，进入任期 {t}。", n_won: "{who} 成为任期 {t} 的领导者。",
    n_propose: "客户端命令 {cmd} 到达领导者 S{s}，它把命令追加到日志，复制给跟随者。",
    n_noLeader: "现在没有领导者，客户端命令无处可交。",
    n_crash: "S{s} 崩溃。", n_restart: "S{s} 恢复，任期、投票和日志都还在。",
    n_isolate: "S{a} 和 S{b} 与其余服务器之间的网络断开。", n_heal: "网络恢复。",
  },
  en: {
    tick: "tick {k}", idle: "no leader", leaderKey: "leader (the number is its term)", candKey: "candidate", follKey: "follower",
    none: "No tick has passed yet.", noLeader: "no leader can commit now", leads: "S{s} leads term {t}",
    committed: "committed up to index {c}", nothing: "nothing committed yet",
    pauses: "Without a leader: {p}.", range: "ticks {a}–{b}", one: "tick {a}",
    n_tick: "The clocks advance by {k}.", n_many: "Elections started in that time: {k}.", n_stood: "{who} times out and moves to term {t}.", n_won: "{who} becomes the leader of term {t}.",
    n_propose: "A client command {cmd} reaches the leader S{s}, which appends it to its log and replicates it.",
    n_noLeader: "There is no leader now; a client command has nowhere to go.",
    n_crash: "S{s} crashes.", n_restart: "S{s} recovers with its term, vote and log.",
    n_isolate: "The network between S{a}, S{b} and the other servers is cut.", n_heal: "The network heals.",
  },
};

// The example of the text: S2 leads, takes two commands, and crashes.
const DEFAULT_LOG = "t25 p p t3 c2 t40";
// With equal timeouts the text starts from a quiet cluster: every election is a split vote.
const EQUAL_LOG = "t60";

const params = {
  servers: {
    kind: "choice", label: { en: "Servers", zh: "服务器" }, default: 5, control: "buttons",
    options: [{ value: 3, label: { en: "3", zh: "3 台" } }, { value: 5, label: { en: "5", zh: "5 台" } }],
  },
  timeouts: {
    kind: "choice", label: { en: "Election timeouts", zh: "选举超时" }, default: "random", control: "buttons",
    options: [
      { value: "random", label: { en: "random, 10 to 19 ticks", zh: "随机，10 至 19 个周期" } },
      { value: "equal", label: { en: "all 10 ticks", zh: "全是 10 个周期" } },
    ],
  },
  pick: {
    kind: "choice", label: { en: "Selected server", zh: "选中的服务器" }, default: 1, control: "select",
    options: [1, 2, 3, 4, 5].map((k) => ({ value: k, label: { en: `S${k}`, zh: `S${k}` } })),
  },
  log: {
    kind: "data", label: { en: "Actions so far", zh: "已做的操作" }, default: DEFAULT_LOG,
    validate: (v: string) => (parseActions(v).every((t) => TOKEN.test(t)) ? undefined : "expected actions like t t10 p c3 i h"),
  },
} as const;

type P = { servers: number; timeouts: string; pick: number; log: string };

const memo = new Map<string, Play>();
function replay(p: P): Play {
  const key = `${p.servers}/${p.timeouts}/${p.log}`;
  let r = memo.get(key);
  if (!r) {
    r = play(Number(p.servers), p.timeouts === "equal" ? "fixed" : 1, p.log);
    if (memo.size > 64) memo.clear();
    memo.set(key, r);
  }
  return r;
}
// One token per press, so that Undo takes back exactly one press.
const add = (p: P, tok: string): P => ({ ...p, log: [...parseActions(p.log), tok].join(" ") });

function noteText(n: Note | null, lang: "en" | "zh"): string {
  const L = labels[lang];
  if (!n) return L.none;
  switch (n.t) {
    case "tick": {
      const out = [fill(L.n_tick, { k: n.ticks })];
      if (n.elections.length > 3) out.push(fill(L.n_many, { k: n.elections.length }));
      else for (const e of n.elections) out.push(fill(L.n_stood, { who: `S${e.id}`, t: e.term }));
      for (const w of n.won) out.push(fill(L.n_won, { who: `S${w.id}`, t: w.term }));
      return out.join(lang === "zh" ? "" : " ");
    }
    case "propose": return fill(L.n_propose, { cmd: n.cmd, s: n.id });
    case "noLeader": return L.n_noLeader;
    case "crash": return fill(L.n_crash, { s: n.id });
    case "restart": return fill(L.n_restart, { s: n.id });
    case "isolate": return fill(L.n_isolate, { a: n.ids[0], b: n.ids[1] });
    case "heal": return L.n_heal;
  }
}

function statusLine(r: Play, lang: "en" | "zh"): string {
  const L = labels[lang];
  const last = r.ticks[r.ticks.length - 1];
  const who = last?.leader ? fill(L.leads, { s: last.leader, t: last.leaderTerm }) : L.noLeader;
  const c = r.cluster.check.committed.length;
  return `${who}${lang === "zh" ? "，" : "; "}${c ? fill(L.committed, { c }) : L.nothing}`;
}

function pausesText(r: Play, lang: "en" | "zh"): string {
  const L = labels[lang];
  const ps = pauses(r.ticks);
  if (!ps.length) return "";
  return fill(L.pauses, { p: ps.map(([a, b]) => (a === b ? fill(L.one, { a }) : fill(L.range, { a, b }))).join(lang === "zh" ? "、" : ", ") });
}

function describe(st: State<P>, lang: "en" | "zh"): string {
  const r = replay(st.p), L = labels[lang];
  const head = r.ticks.length ? `${fill(L.tick, { k: r.ticks.length })}${lang === "zh" ? "。" : ". "}` : "";
  return `${head}${noteText(r.note, lang)} ${statusLine(r, lang)}${lang === "zh" ? "。" : "."} ${pausesText(r, lang)}`.trim();
}

// The strip: one row per server, a cell per tick, and a row for the stretches
// without a leader. Shows the last ticks that fit.
function strip(r: Play, x0: number, y0: number, W: number, uid: string, lang: "en" | "zh"): { svg: string; h: number } {
  const L = labels[lang];
  const n = Number(r.cluster.size());
  const lab = lang === "zh" ? 50 : 56, cw = W < 480 ? 4 : 7;
  const fit = Math.floor((W - lab) / cw);
  const from = Math.max(0, r.ticks.length - fit);
  const shown = r.ticks.slice(from);
  const rowH = 13, gap = 4;
  const parts: string[] = [];
  const pat = `${uid}-cand`;
  parts.push(el("defs", {}, hatch(pat, C.ink2, 4, 1.1)));
  const X = (k: number) => x0 + lab + (k - from) * cw;
  for (let id = 1; id <= n; id++) {
    const y = y0 + (id - 1) * (rowH + gap);
    parts.push(text(x0, y + 10.5, `S${id}`, { "font-size": TYPE.small, fill: C.ink2, class: "fig-t-strong" }));
    parts.push(el("line", { x1: x0 + lab, x2: x0 + lab + fit * cw, y1: y + rowH / 2, y2: y + rowH / 2, stroke: C.grid, "stroke-width": 1 }));
    // Segments of equal role and term.
    let k = from;
    while (k < r.ticks.length) {
      const role = r.ticks[k].roles[id - 1], term = r.ticks[k].terms[id - 1];
      let e = k;
      while (e + 1 < r.ticks.length && r.ticks[e + 1].roles[id - 1] === role && r.ticks[e + 1].terms[id - 1] === term) e++;
      const x = X(k), w = (e - k + 1) * cw;
      if (role === "leader") {
        parts.push(el("rect", { x, y, width: w, height: rowH, fill: C.ink2 }));
        if (w >= String(term).length * 7 + 5) parts.push(text(x + 2.5, y + 10.5, term, { "font-size": TYPE.small, fill: C.paper, class: "fig-t-num" }));
      } else if (role === "candidate") {
        parts.push(el("rect", { x, y: y + 1, width: w, height: rowH - 2, fill: `url(#${pat})`, stroke: C.ink2, "stroke-width": 0.8 }));
      } else if (role === "follower") {
        parts.push(el("rect", { x, y: y + rowH / 2 - 1.5, width: w, height: 3, fill: C.ink3 }));
      } else if (k === 0 || r.ticks[k - 1].roles[id - 1] !== "down") {
        parts.push(cross(x + 4, y + rowH / 2, 3.5));
      }
      k = e + 1;
    }
  }
  // The stretches without a leader that can commit: data, so drawn in ink.
  const yP = y0 + n * (rowH + gap) + 2;
  parts.push(text(x0, yP + 10.5, L.idle, { "font-size": TYPE.small, fill: C.ink2 }));
  for (const [a, b] of pauses(r.ticks)) {
    const s = Math.max(a - 1, from), e = b - 1;
    if (e < from) continue;
    parts.push(el("rect", { x: X(s), y: yP + 2, width: (e - s + 1) * cw, height: rowH - 4, rx: 2, fill: C.ink3 }));
  }
  // A tick axis: every tenth tick.
  const yA = yP + rowH + 12;
  for (let k = Math.ceil((from + 1) / 10) * 10; k <= from + fit; k += 10) {
    parts.push(el("line", { x1: X(k - 1) + cw, x2: X(k - 1) + cw, y1: yA - 10, y2: yA - 6, stroke: C.ink3, "stroke-width": 1 }));
    parts.push(text(X(k - 1) + cw, yA + 3, k, { "font-size": TYPE.small, fill: C.ink3, "text-anchor": "middle", class: "fig-t-num" }));
  }
  // The key.
  const yK = yA + 16;
  let x = x0;
  const key = (sw: string, label: string) => {
    parts.push(sw, text(x + 16, yK + 9, label, { "font-size": TYPE.small, fill: C.ink2 }));
    x += 16 + label.length * (lang === "zh" ? 11.5 : 6.2) + 14;
  };
  key(el("rect", { x, y: yK + 1, width: 12, height: 10, fill: C.ink2 }), L.leaderKey);
  if (W < 480) { x = x0; }
  const yK2 = W < 480 ? yK + 16 : yK;
  const keyAt = (sw: (x: number, y: number) => string, label: string) => {
    parts.push(sw(x, yK2), text(x + 16, yK2 + 9, label, { "font-size": TYPE.small, fill: C.ink2 }));
    x += 16 + label.length * (lang === "zh" ? 11.5 : 6.2) + 14;
  };
  keyAt((x, y) => el("rect", { x, y: y + 2, width: 12, height: 8, fill: `url(#${pat})`, stroke: C.ink2, "stroke-width": 0.8 }), L.candKey);
  keyAt((x, y) => el("rect", { x, y: y + 4.5, width: 12, height: 3, fill: C.ink3 }), L.follKey);
  return { svg: parts.join(""), h: yK2 + 14 - y0 };
}

function render(st: State<P>, lang: "en" | "zh"): string {
  const W = st.w, narrow = W < 480, pad = narrow ? 6 : 10;
  const r = replay(st.p);
  const s = strip(r, pad, 8, W - 2 * pad, st.uid, lang);
  let y = 8 + s.h + 12;
  const f = r.cluster.frame(null);
  const maxLen = Math.max(1, ...f.nodes.map((n) => n.log.length));
  const cols = Math.max(6, Math.min(maxLen, narrow ? 10 : 16));
  const first = Math.max(1, maxLen - cols + 1);
  const minority = new Set<number>();
  if (f.group.slice(1).some((x) => x !== f.group[1])) {
    for (const n of f.nodes) {
      const same = f.nodes.filter((m) => !m.down && f.group[m.id] === f.group[n.id]).length;
      if (same <= f.nodes.length / 2) minority.add(n.id);
    }
  }
  const logs = drawLogs(f.nodes, { x: pad + 4, y, w: W - 2 * pad - 8, lang, cols, first, hit: true, dim: minority });
  y += logs.h + 10;
  const status = text(pad + 2, y + 6, statusLine(r, lang), { "font-size": 12.5, fill: committedTo(f) ? C.ink : C.ink2, class: "fig-t-strong" });
  y += 16;
  const n = para(noteText(r.note, lang), pad + 2, y + 10, W - 2 * pad - 4, narrow ? 3 : 2);
  return svg(W, y + n.h + 2, describe(st, lang), s.svg, logs.svg, status, n.svg);
}

export default defineFigure({
  name: "rf-cluster",
  title: { en: "A Raft cluster the reader drives", zh: "由读者驱动的 Raft 集群" },
  labels: { en: {}, zh: {} },
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  // Another number of servers starts over. Switching the timeouts starts
  // over too: equal timeouts from a quiet cluster, random ones from the
  // text's example.
  update: (p, key) => {
    if (key === "servers") return { ...p, log: "", pick: Math.min(Number(p.pick), Number(p.servers)) };
    if (key === "timeouts") return { ...p, log: p.timeouts === "equal" ? EQUAL_LOG : Number(p.servers) === 5 ? DEFAULT_LOG : "" };
    return p;
  },
  // A click on a server crashes or restarts it and selects it in the chooser.
  pointer(p, e) {
    if (e.phase !== "click" || !e.target || e.target[0] !== "s") return null;
    const id = Number(e.target.slice(1));
    return { ...add(p as P, `c${id}`), pick: id };
  },
  actions: [
    { label: { en: "1 tick", zh: "前进 1 个周期" }, run: (p) => add(p as P, "t") },
    { label: { en: "10 ticks", zh: "前进 10 个周期" }, primary: true, run: (p) => add(p as P, "t10") },
    { label: { en: "Client command", zh: "客户端命令" }, run: (p) => add(p as P, "p"), enabled: (p) => replay(p as P).cluster.leader() > 0 },
    {
      label: { en: "Cut off the leader and one follower", zh: "隔开领导者和一个跟随者" }, run: (p) => add(p as P, "i"),
      enabled: (p) => { const c = replay(p as P).cluster; return c.leader() > 0 && c.group.every((x) => x === 0); },
    },
    { label: { en: "Heal the network", zh: "恢复网络" }, run: (p) => add(p as P, "h"), enabled: (p) => replay(p as P).cluster.group.some((x) => x !== 0) },
    {
      label: { en: "Crash or restart the selected server", zh: "让选中的服务器崩溃或恢复" }, run: (p) => add(p as P, `c${(p as P).pick}`),
      enabled: (p) => Number((p as P).pick) <= Number((p as P).servers),
    },
    { label: { en: "Undo the last action", zh: "撤销上一次操作" }, run: (p) => ({ ...(p as P), log: parseActions((p as P).log).slice(0, -1).join(" ") }), enabled: (p) => parseActions((p as P).log).length > 0 },
  ],
  hint: {
    en: "Advance the clocks and send commands. To crash a server, click it, or select it under Selected server and press the button; do the same again to bring it back.",
    zh: "推进时钟，发送客户端命令。点击一台服务器，或在“选中的服务器”里选它再按按钮，让它崩溃；再做一次让它恢复。",
  },
  snapshots: {
    // Equal timeouts: every election is a split vote.
    equal: (p) => ({ ...p, timeouts: "equal", log: EQUAL_LOG }),
    // The leader S2 is cut off with S3 and takes one more command; the other
    // three elect S4 in term 3 and commit a command of their own; after the
    // network heals, S2's uncommitted entry is replaced.
    cut: (p) => ({ ...p, log: "t25 p p t3 i p t40 p h t3" }),
  },
});
