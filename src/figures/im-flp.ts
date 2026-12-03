// The reader as the scheduler of the FLP model. Three processes run one of the
// small protocols of src/sim/im-flp.ts; the reader picks every step, and may
// crash one process (in the model, a process that is never scheduled again). Every valence on the picture is computed by
// exhaustive search over all schedules, never written by hand: the strip of
// initial configurations on top (the chain of the paper's Lemma 2), the
// configuration now, and what each possible next step would lead to.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { R } from "./lib/roles.ts";
import { cross, decidedValue, FAULT_DASH, verdict } from "./lib/marks.ts";
import {
  CHAIN, EXAMPLE, apply, decisionValues, events, eventToken, initial, msgId, needed, reach, tokenToEvent, valenceOf,
  type Bit, type Config, type Event, type ProtocolName, type Valence,
} from "../sim/im-flp.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    chain: "初始配置（相邻两格只差一个进程的输入）",
    v0: "0-价", v1: "1-价", vbi: "二价", vnone: "无法决定", vbroken: "冲突",
    proc: "进程 {i}", input: "输入", vote: "投票", heard: "收到", decided: "决定", none: "—", stopped: "已崩溃",
    nextTitle: "下一步可以是（点击执行）：", nextNone: "没有可以执行的事件。",
    start_prop: "进程 {i} 走空步，发出提议 {v}", start_vote: "进程 {i} 走空步，投 {v} 并发出",
    recv_prop: "进程 {to} 收到 {from} 的提议 {v}", recv_vote: "进程 {to} 收到 {from} 的票 {v}",
    blocked: "（进程 {i} 已崩溃）",
    s_decided: "已决定：{v}", s_two: "两个值都被决定了",
    s_val: "当前配置：{val}",
    n_decided: "已有进程决定了 {v}，此后再没有别的值可以被决定。",
    n_two: "一致性被破坏：{who}。",
    n_bi: "0 和 1 都还可能被决定。",
    n_uni: "以后只可能决定 {v}，虽然还没有进程做出决定。",
    n_broken: "从这里出发，有的执行会让两个进程决定不同的值。",
    n_none: "从这里出发，任何执行都做不出决定。",
    n_needed: "只要进程 {i} 此刻崩溃，其余进程就永远无法决定；它们分辨不出进程 {i} 是慢还是已经崩溃。",
    n_stuck: "进程 {i} 已崩溃，其余进程已收到发给它们的全部消息，仍没有决定。此后它们只走空步：这是一次永不决定的容许执行。",
    n_stopped: "进程 {i} 已崩溃。上面每一步的结果按它不再走步来计算。",
    who: "进程 {a} 决定 {x}，进程 {b} 决定 {y}",
    describe: "协议“{p}”，输入 ({x})，已执行 {k} 步。{state}",
    picked: "选中的事件：{e}。",
  },
  en: {
    chain: "Initial configurations (neighbors differ in one process's input)",
    v0: "0-valent", v1: "1-valent", vbi: "bivalent", vnone: "no decision", vbroken: "conflict",
    proc: "Process {i}", input: "input", vote: "vote", heard: "received", decided: "decided", none: "—", stopped: "crashed",
    nextTitle: "Events that can be applied next (click one to apply it):", nextNone: "No event can be applied.",
    start_prop: "process {i}: null step, proposes {v}", start_vote: "process {i}: null step, votes {v}",
    recv_prop: "process {to} receives {from}'s proposal {v}", recv_vote: "process {to} receives {from}'s vote {v}",
    blocked: " (crashed)",
    s_decided: "decided: {v}", s_two: "two values decided",
    s_val: "configuration: {val}",
    n_decided: "A process has decided {v}; no other value can be decided now.",
    n_two: "Agreement is broken: {who}.",
    n_bi: "Both 0 and 1 can still be decided.",
    n_uni: "Only {v} can be decided from here, although no process has decided yet.",
    n_broken: "From here, some runs make two processes decide different values.",
    n_none: "From here, no run decides anything.",
    n_needed: "If process {i} crashes now, the others can never decide; they cannot tell whether process {i} is slow or has crashed.",
    n_stuck: "Process {i} has crashed, and the others have received every message sent to them without deciding. From now on they take only null steps: an admissible run that never decides.",
    n_stopped: "Process {i} has crashed. The result of each event above is computed with it taking no more steps.",
    who: "process {a} decided {x}, process {b} decided {y}",
    describe: "Protocol \"{p}\", inputs ({x}), {k} {k:step/steps} taken. {state}",
    picked: " Selected event: {e}.",
  },
};

const PROTOCOL_LABEL = {
  zh: { own: "投自己的输入", first: "投最先收到的提议", hasty: "两票就决定" },
  en: { own: "own input", first: "first proposal", hasty: "two votes" },
} as const;

const params = {
  protocol: {
    kind: "choice", label: { en: "Protocol", zh: "协议" }, default: "first", control: "buttons",
    options: [
      { value: "own", label: { en: PROTOCOL_LABEL.en.own, zh: PROTOCOL_LABEL.zh.own } },
      { value: "first", label: { en: PROTOCOL_LABEL.en.first, zh: PROTOCOL_LABEL.zh.first } },
      { value: "hasty", label: { en: PROTOCOL_LABEL.en.hasty, zh: PROTOCOL_LABEL.zh.hasty } },
    ],
  },
  inputs: {
    kind: "choice", label: { en: "Inputs", zh: "输入" }, default: "011", control: "select",
    options: CHAIN.map((x) => ({ value: x.join(""), label: { en: `(${x.join(", ")})`, zh: `(${x.join(", ")})` } })),
  },
  stopped: {
    kind: "choice", label: { en: "Crashed process", zh: "崩溃的进程" }, default: 0, control: "buttons",
    options: [
      { value: 0, label: { en: "none", zh: "无" } },
      { value: 1, label: { en: "1", zh: "进程 1" } },
      { value: 2, label: { en: "2", zh: "进程 2" } },
      { value: 3, label: { en: "3", zh: "进程 3" } },
    ],
  },
  log: {
    kind: "data", label: { en: "Steps so far", zh: "已执行的步骤" }, default: EXAMPLE.tokens.join(" "),
    validate: (v: string) => (v.split(/\s+/).filter(Boolean).every((t) => /^(s[1-3]|[1-3]>[1-3][pv])$/.test(t)) ? undefined : "expected steps like s1 2>1p 1>3v"),
  },
  // The step highlighted for the keyboard path: "select the next step" moves
  // it, "take the selected step" takes it. Empty when nothing is selected.
  pick: {
    kind: "data", label: { en: "Selected step", zh: "选中的步骤" }, default: "",
    validate: (v: string) => (v === "" || /^(s[1-3]|[1-3]>[1-3][pv])$/.test(v) ? undefined : "expected one step like 2>1p"),
  },
} as const;

type P = { protocol: string; inputs: string; stopped: number; log: string; pick: string };

const tokens = (log: string) => log.split(/\s+/).filter(Boolean);
const bitsOf = (s: string) => [...s].map(Number) as Bit[];
const stoppedOf = (p: P) => (Number(p.stopped) || null);

// Replay the reader's steps. A step that is not possible (a message not in
// the buffer, or a step of the stopped process) ends the replay.
function replay(p: P): { c: Config; k: number } {
  const proto = p.protocol as ProtocolName;
  let c = initial(proto, bitsOf(p.inputs));
  let k = 0;
  for (const t of tokens(p.log)) {
    const e = tokenToEvent(t);
    if (!events(c).some((x) => x.at === e.at && x.msg === e.msg)) break;
    c = apply(proto, c, e);
    k++;
  }
  return { c, k };
}

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

function valLabel(v: Valence, lang: Lang): string {
  const L = labels[lang];
  return v === "0" ? L.v0 : v === "1" ? L.v1 : v === "bivalent" ? L.vbi : v === "none" ? L.vnone : L.vbroken;
}

// The valence under an initial configuration: "0", "1", or the word, and a
// shorter form when the word is wider than the cell ("0/1" for bivalent, the
// cross of the conflict marks for two values decided, a dash for no decision).
function chainLabel(v: Valence, lang: Lang, bw: number): string {
  const full = valLabel(v, lang).replace("-valent", "");
  if (labelWidth(full, 6.3, 11) <= bw - 4) return full;
  return v === "bivalent" ? "0/1" : v === "broken" ? "×" : "—";
}

function eventLabel(c: Config, e: Event, proto: ProtocolName, lang: Lang): string {
  const L = labels[lang];
  if (e.msg === null) return fill(proto === "own" ? L.start_vote : L.start_prop, { i: e.at, v: c.inputs[e.at - 1] });
  const m = c.buf.find((x) => msgId(x) === e.msg)!;
  return fill(m.kind === "prop" ? L.recv_prop : L.recv_vote, { to: m.to, from: m.from, v: m.v });
}

function eventValue(c: Config, e: Event): Bit {
  if (e.msg === null) return c.inputs[e.at - 1];
  return c.buf.find((x) => msgId(x) === e.msg)!.v;
}

// A short account of the configuration, used by the banner and by describe().
function status(p: P, lang: Lang): { head: string; note: string[]; val: Valence; decided: Bit[] } {
  const L = labels[lang];
  const proto = p.protocol as ProtocolName;
  const { c } = replay(p);
  const s = stoppedOf(p);
  const val = valenceOf(reach(proto, c, s));
  const dv = decisionValues(c);
  const note: string[] = [];
  let head: string;
  if (dv.length === 2) {
    const a = c.procs.findIndex((q) => q.decided === 0) + 1, b = c.procs.findIndex((q) => q.decided === 1) + 1;
    head = L.s_two;
    note.push(fill(L.n_two, { who: fill(L.who, { a, x: 0, b, y: 1 }) }));
  } else if (dv.length === 1) {
    head = fill(L.s_decided, { v: dv[0] });
    note.push(val === "broken" ? L.n_broken : fill(L.n_decided, { v: dv[0] }));
  } else {
    head = fill(L.s_val, { val: valLabel(val, lang) });
    if (s && events(c, s).length === 0 && val === "none") note.push(fill(L.n_stuck, { i: s }));
    else {
      if (s) note.push(fill(L.n_stopped, { i: s }));
      note.push(val === "bivalent" ? L.n_bi : val === "broken" ? L.n_broken : val === "none" ? L.n_none : fill(L.n_uni, { v: val }));
      if (!s) { const nd = needed(proto, c); if (nd.length === 1) note.push(fill(L.n_needed, { i: nd[0] })); }
    }
  }
  return { head, note, val, decided: dv };
}

function describe(st: State<P>, lang: Lang): string {
  const p = st.p;
  const { k } = replay(p);
  const s = status(p, lang);
  const out = fill(labels[lang].describe, { p: PROTOCOL_LABEL[lang][p.protocol as ProtocolName], x: [...p.inputs].join(", "), k, state: `${s.head}${lang === "zh" ? "。" : ". "}${s.note.join(lang === "zh" ? "" : " ")}` });
  if (!pickEnabled(p)) return out;
  const { c } = replay(p);
  return out + fill(labels[lang].picked, { e: eventLabel(c, tokenToEvent(p.pick), p.protocol as ProtocolName, lang) });
}

// Colors: the two values keep the option colors (0 blue, 1 orange); a decided
// value keeps its color inside a seal-red frame; a conflict is the fault color,
// dashed, with a cross.
const VCOL: Record<Bit, string> = { 0: R.a, 1: R.b };

function chip(x: number, y: number, v: Bit, decidedChip = false, size = 15): string {
  if (decidedChip) return decidedValue(x, y, size, size, v, VCOL[v], 11);
  return el("rect", { x, y, width: size, height: size, rx: 3.5, fill: VCOL[v] })
    + text(x + size / 2, y + size - 3.8, String(v), { "font-size": 11, "text-anchor": "middle", fill: C.paper, class: "fig-t-strong" });
}

// A valence badge: the label in words, framed in the color of the one value
// that remains, or in both colors for bivalent.
function badge(x: number, y: number, v: Valence, lang: Lang, anchor: "start" | "end" = "start"): { svg: string; w: number } {
  const label = valLabel(v, lang);
  const w = labelWidth(label, 6.3, 11) + (v === "broken" ? 26 : 16);
  const x0 = anchor === "end" ? x - w : x;
  const h = 18;
  const parts: string[] = [];
  if (v === "bivalent") {
    parts.push(el("rect", { x: x0, y, width: w / 2, height: h, rx: 0, fill: R.a, opacity: 0.18 }));
    parts.push(el("rect", { x: x0 + w / 2, y, width: w / 2, height: h, fill: R.b, opacity: 0.18 }));
    parts.push(el("rect", { x: x0, y, width: w, height: h, rx: 4, fill: "none", stroke: C.ink2, "stroke-width": 1 }));
  } else if (v === "0" || v === "1") {
    parts.push(el("rect", { x: x0, y, width: w, height: h, rx: 4, fill: C.paper, stroke: VCOL[Number(v) as Bit], "stroke-width": 1.6 }));
  } else if (v === "none") {
    parts.push(el("rect", { x: x0, y, width: w, height: h, rx: 4, fill: C.paper, stroke: C.ink3, "stroke-width": 1.2, "stroke-dasharray": "3 2" }));
  } else {
    parts.push(el("rect", { x: x0, y, width: w, height: h, rx: 4, fill: C.paper, stroke: R.fault, "stroke-width": 1.4, "stroke-dasharray": FAULT_DASH }));
    parts.push(cross(x0 + w - 9, y + h / 2, 3.5, 1.6));
  }
  parts.push(text(x0 + (v === "broken" ? (w - 10) / 2 : w / 2), y + 13, label, { "font-size": 11, "text-anchor": "middle", fill: v === "none" ? C.ink3 : C.ink, class: "fig-t-strong" }));
  return { svg: parts.join(""), w };
}

function render(st: State<P>, lang: Lang): string {
  const p = st.p;
  const L = labels[lang];
  const proto = p.protocol as ProtocolName;
  const W = st.w, narrow = W < 480;
  const pad = narrow ? 8 : 12;
  const { c } = replay(p);
  const s = stoppedOf(p);
  const out: string[] = [];

  // 1. The chain of initial configurations, each with its computed valence.
  let y = 16;
  out.push(text(pad, y, L.chain, { "font-size": TYPE.small, fill: C.ink2 }));
  y += 8;
  const gap = narrow ? 3 : 6;
  const bw = (W - 2 * pad - gap * 7) / 8;
  CHAIN.forEach((x, k) => {
    const bx = pad + k * (bw + gap);
    const here = x.join("") === p.inputs;
    const v = valenceOf(reach(proto, initial(proto, x)));
    const col = v === "0" ? R.a : v === "1" ? R.b : v === "broken" ? R.fault : C.ink2;
    out.push(g({ "data-fig-hit": `i${x.join("")}` },
      el("rect", { x: bx, y, width: bw, height: 42, rx: 5, fill: C.panel, stroke: here ? C.ink : C.rule, "stroke-width": here ? 2 : 1 }),
      text(bx + bw / 2, y + 16, x.join(""), { "font-size": TYPE.body, "text-anchor": "middle", fill: C.ink, class: here ? "fig-t-strong fig-t-num" : "fig-t-num" }),
      v === "bivalent"
        ? el("rect", { x: bx + 4, y: y + 23, width: (bw - 8) / 2, height: 4, fill: R.a }) + el("rect", { x: bx + 4 + (bw - 8) / 2, y: y + 23, width: (bw - 8) / 2, height: 4, fill: R.b })
        : v === "broken"
          ? el("line", { x1: bx + 4, y1: y + 25, x2: bx + bw - 4, y2: y + 25, stroke: R.fault, "stroke-width": 4, "stroke-dasharray": FAULT_DASH })
          : el("rect", { x: bx + 4, y: y + 23, width: bw - 8, height: 4, fill: col, opacity: v === "none" ? 0.4 : 1 }),
      text(bx + bw / 2, y + 38, chainLabel(v, lang, bw), { "font-size": 11, "text-anchor": "middle", fill: C.ink }),
    ));
  });
  y += 42 + 14;

  // 2. The three processes. When the name and the input do not fit on one
  // line (English on a phone), the input gets a row of its own under the name.
  const pw = (W - 2 * pad - 2 * gap) / 3;
  const nameW = labelWidth(fill(L.proc, { i: 1 }), 7.4, 13);
  const stack = 8 + nameW + 4 + labelWidth(L.input, 6.3, 11) + 27 > pw;
  const r0 = stack ? 18 : 0;
  const ph = 80 + r0;
  c.procs.forEach((q, k) => {
    const i = k + 1;
    const x = pad + k * (pw + gap);
    const down = s === i;
    const heard = q.heard.filter((h): h is Bit => h !== null);
    const hx = x + 8 + labelWidth(L.heard, 6.3, 11) + 6;
    const parts: string[] = [
      el("rect", { x, y, width: pw, height: ph, rx: 6, fill: C.panel, stroke: down ? R.fault : C.rule, "stroke-width": down ? 1.4 : 1, "stroke-dasharray": down ? FAULT_DASH : undefined }),
      text(x + 8, y + 17, fill(L.proc, { i }), { "font-size": TYPE.label, class: "fig-t-strong", fill: C.ink }),
      ...(stack
        ? [text(x + 8, y + 36, `${L.input} `, { "font-size": 11, fill: C.ink2 }), chip(x + 8 + labelWidth(L.input, 6.3, 11) + 6, y + 25, c.inputs[k], false, 14)]
        : [text(x + pw - 27, y + 16, L.input, { "font-size": 11, "text-anchor": "end", fill: C.ink2 }), chip(x + pw - 23, y + 5, c.inputs[k])]),
      text(x + 8, y + r0 + 36, `${L.vote} `, { "font-size": 11, fill: C.ink2 }),
      q.vote === null ? text(x + 8 + labelWidth(L.vote, 6.3, 11) + 6, y + r0 + 36, L.none, { "font-size": 11, fill: C.ink3 }) : chip(x + 8 + labelWidth(L.vote, 6.3, 11) + 6, y + r0 + 25, q.vote, false, 14),
      text(x + 8, y + r0 + 54, `${L.heard} `, { "font-size": 11, fill: C.ink2 }),
      heard.length ? heard.map((h, j) => chip(hx + j * 18, y + r0 + 43, h, false, 14)).join("") : text(hx, y + r0 + 54, L.none, { "font-size": 11, fill: C.ink3 }),
      text(x + 8, y + r0 + 72, `${L.decided} `, { "font-size": 11, fill: C.ink2 }),
      q.decided === null ? text(x + 8 + labelWidth(L.decided, 6.3, 11) + 6, y + r0 + 72, L.none, { "font-size": 11, fill: C.ink3 }) : chip(x + 8 + labelWidth(L.decided, 6.3, 11) + 6, y + r0 + 61, q.decided, true, 14),
    ];
    if (down) {
      parts.push(cross(x + pw - 12, y + ph - 12, 5));
      if (!narrow) parts.push(text(x + pw - 24, y + ph - 8, L.stopped, { "font-size": 11, "text-anchor": "end", fill: R.fault }));
    }
    out.push(g({ "data-fig-hit": `p${i}` }, ...parts));
  });
  y += ph + 20;

  // 3. The possible next steps, each with the valence it would lead to.
  out.push(text(pad, y, L.nextTitle, { "font-size": TYPE.small, fill: C.ink2 }));
  y += 8;
  const all = events(c);
  const rowH = 24;
  if (!all.length) {
    out.push(text(pad, y + 16, L.nextNone, { "font-size": TYPE.body, fill: C.ink3 }));
  }
  all.forEach((e, k) => {
    const ry = y + k * rowH;
    const blocked = e.at === s;
    const label = eventLabel(c, e, proto, lang);
    const v = eventValue(c, e);
    const picked = !blocked && eventToken(e) === p.pick;
    const parts: string[] = [
      el("rect", { x: pad, y: ry, width: W - 2 * pad, height: rowH - 4, rx: 4, fill: blocked ? "none" : C.panel, stroke: picked ? R.mark : C.rule, "stroke-width": picked ? 2 : 1, "stroke-dasharray": blocked ? "3 3" : undefined }),
      el("rect", { x: pad + 6, y: ry + 6, width: 8, height: 8, rx: 2, fill: VCOL[v] }),
      text(pad + 20, ry + 14.5, label + (blocked ? fill(L.blocked, { i: s! }) : ""), { "font-size": TYPE.small, fill: blocked ? C.ink3 : C.ink }),
    ];
    if (!blocked) {
      const next = valenceOf(reach(proto, apply(proto, c, e), s));
      parts.push(badge(W - pad - 3, ry + 1, next, lang, "end").svg);
    }
    out.push(g(blocked ? {} : { "data-fig-hit": `e${eventToken(e)}` }, ...parts));
  });
  // Room for six rows, so the picture keeps its height over most steps.
  y += Math.max(all.length, 6) * rowH + 8;

  // 4. The verdict on the configuration now.
  const stt = status(p, lang);
  const isDecided = stt.decided.length === 1, isTwo = stt.decided.length === 2;
  if (isDecided) {
    const v = stt.decided[0];
    out.push(verdict(pad, y, W - 2 * pad, L.s_decided, { v: { label: String(v), color: VCOL[v], decided: true } }, false));
  } else if (isTwo || stt.val === "broken") {
    out.push(verdict(pad, y, W - 2 * pad, stt.head, {}, true));
  } else {
    // An undecided configuration: the frame in the color of the one value that
    // remains, neutral when both remain, dotted when none can be decided.
    const hw = Math.min(W - 2 * pad, labelWidth(stt.head, 6.6, 12.5) + 28);
    const col = stt.val === "0" ? R.a : stt.val === "1" ? R.b : stt.val === "none" ? C.ink3 : C.ink2;
    out.push(el("rect", { x: pad, y, width: hw, height: 24, rx: 12, fill: C.paper, stroke: col, "stroke-width": 1.6, "stroke-dasharray": stt.val === "none" ? "2 3" : undefined }));
    out.push(text(pad + 14, y + 16.5, stt.head, { "font-size": 12.5, fill: C.ink, class: "fig-t-strong" }));
  }
  y += 42;
  const lines = wrapText(stt.note.join(lang === "zh" ? "" : " "), W - 2 * pad - 4, 12);
  lines.forEach((ln, k) => out.push(text(pad + 2, y + k * 18, ln, { "font-size": 12, fill: C.ink })));
  const H = y + Math.max(lines.length, narrow ? 5 : 3) * 18 - 4;
  return svg(W, H, describe(st, lang), ...out);
}

const add = (p: P, tok: string): P => ({ ...p, log: `${tokens(p.log).slice(0, replay(p).k).join(" ")} ${tok}`.trim(), pick: "" });

// The keyboard path through the list of steps: the steps that can be taken now,
// in the order the list shows them, and the one after the current selection.
function enabledTokens(p: P): string[] {
  return events(replay(p).c, stoppedOf(p)).map(eventToken);
}

function nextPick(p: P): string | null {
  const ts = enabledTokens(p);
  if (!ts.length) return null;
  return ts[(ts.indexOf(p.pick) + 1) % ts.length];
}

const pickEnabled = (p: P) => p.pick !== "" && enabledTokens(p).includes(p.pick);

// The first possible step whose result keeps both values open: the adversary's move.
function keepBivalent(p: P): string | null {
  const proto = p.protocol as ProtocolName;
  const { c } = replay(p);
  const s = stoppedOf(p);
  for (const e of events(c, s)) if (valenceOf(reach(proto, apply(proto, c, e), s)) === "bivalent") return eventToken(e);
  return null;
}

function inOrder(p: P): string | null {
  const { c } = replay(p);
  const es = events(c, stoppedOf(p));
  return es.length ? eventToken(es[0]) : null;
}

export default defineFigure({
  name: "im-flp",
  title: { en: "The reader as the scheduler of the FLP model", zh: "读者充当 FLP 模型中的调度者" },
  labels,
  params,
  update: (p, key) => (key === "protocol" || key === "inputs" ? { ...(p as P), log: "", stopped: 0, pick: "" } : key === "stopped" ? { ...(p as P), pick: "" } : p),
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  pointer(p, e) {
    if (e.phase !== "click" || !e.target) return null;
    const q = p as P;
    if (e.target[0] === "e") return add(q, e.target.slice(1));
    if (e.target[0] === "p") { const i = Number(e.target.slice(1)); return { ...q, stopped: Number(q.stopped) === i ? 0 : i, pick: "" }; }
    if (e.target[0] === "i") return { ...q, inputs: e.target.slice(1), log: "", stopped: 0, pick: "" };
    return null;
  },
  actions: [
    { label: { en: "Step, staying bivalent", zh: "保持二价，走一步" }, primary: true, run: (p) => { const t = keepBivalent(p as P); return t ? add(p as P, t) : p; }, enabled: (p) => keepBivalent(p as P) !== null },
    { label: { en: "Step in sending order", zh: "按发送顺序走一步" }, run: (p) => { const t = inOrder(p as P); return t ? add(p as P, t) : p; }, enabled: (p) => inOrder(p as P) !== null },
    { label: { en: "Select the next event", zh: "选中下一个事件" }, run: (p) => { const t = nextPick(p as P); return t ? { ...(p as P), pick: t } : p; }, enabled: (p) => nextPick(p as P) !== null },
    { label: { en: "Apply the selected event", zh: "执行选中的事件" }, run: (p) => (pickEnabled(p as P) ? add(p as P, (p as P).pick) : p), enabled: (p) => pickEnabled(p as P) },
    { label: { en: "Undo", zh: "撤销一步" }, run: (p) => ({ ...(p as P), log: tokens((p as P).log).slice(0, replay(p as P).k - 1).join(" "), pick: "" }), enabled: (p) => replay(p as P).k > 0 },
    { label: { en: "Back to the initial configuration", zh: "回到初始配置" }, run: (p) => ({ ...(p as P), log: "", stopped: 0, pick: "" }), enabled: (p) => tokens((p as P).log).length > 0 },
  ],
  hint: {
    en: "Click an event to apply it, or use \"Select the next event\" and \"Apply the selected event\". Click a process, or use the buttons above, to crash it; click it again to bring it back. \"Reset\" returns to step 9 of the example.",
    zh: "点击一个事件就执行它，也可以用“选中下一个事件”和“执行选中的事件”两个按钮。点击一个进程（或用上面的按钮）让它崩溃，再点一次让它恢复。“重置”回到例子的第 9 步。",
  },
  snapshots: {
    // The worked example with process 3 stopped: the run that never decides.
    stop3: (p) => ({ ...p, stopped: 3 }),
    // Lemma 2's failure for the protocol that votes its own input.
    own001: (p) => ({ ...p, protocol: "own", inputs: "001", log: "", stopped: 2 }),
    // The fast protocol, run to a conflict.
    hasty: (p) => ({ ...p, protocol: "hasty", inputs: "011", log: "s1 s2 2>1p 1>2p 2>3p 2>1v 1>3v", stopped: 0 }),
  },
});
