// Draws one state of the Paxos simulation (src/sim/paxos.ts): the proposers on
// top, the acceptors below, and between them one lane per acceptor holding the
// messages in flight to or from it. px-trace steps through a scripted run with
// it; px-play lets the reader pick each action.

import { el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { R } from "./roles.ts";
import { cross, FAULT_DASH, verdict } from "./marks.ts";
import { chosenValues, majority, type Msg, type Note, type World } from "../../sim/paxos.ts";

export type Lang = "en" | "zh";

const T = {
  zh: {
    wants: "自己的值", idle: "尚未提议", down: "已崩溃",
    prep: "提案 {n}：已收到承诺 {k}/{m}", acc: "提案 {n}：请求接受 {v}", accForced: "提案 {n}：沿用 {v}", learned: "提案 {n}：得知 {v} 已决定",
    promised: "承诺 {n}", noPromise: "未承诺", accepted: "已接受 ({n}, {v})", noAccepted: "未接受",
    // Narrow forms, for a lane or a box at 330 px: the Chinese ones fit and are the wide ones.
    prepN: "提案 {n}：已收到承诺 {k}/{m}", accN: "提案 {n}：请求接受 {v}", accForcedN: "提案 {n}：沿用 {v}", learnedN: "提案 {n}：得知 {v} 已决定",
    acceptedN: "已接受 ({n}, {v})", pillN: "{a}{p} {m}",
    prepare: "准备 {n}", promise: "承诺 {n}", promiseHad: "承诺 {n}，曾接受 ({k}, {v})", accept: "接受 ({n}, {v})", acceptedMsg: "已接受 ({n}, {v})",
    undecided: "尚未决定", decided: "已决定：{v}", broken: "安全性被破坏：{a} 和 {b} 都被决定",
    start: "初始状态：两个提议者都还没有提议，三个接受者没有承诺过，也没有接受过任何提案。",
    n_propose: "{who} 选定编号 {n}，向所有接受者发出准备请求。",
    n_promise: "{who} 收到准备请求 {n}，此前没有承诺过更大的编号，于是承诺不再接受编号小于 {n} 的提案。它此前{had}。",
    had_none: "没有接受过任何提案", had_some: "接受过提案 ({k}, {v})，把它报告给提议者",
    n_ignore_prepare: "{who} 已经承诺了编号 {k}，不理会编号不大于它的准备请求 {n}。",
    n_counted: "{who} 记下来自 {from} 的回应，还没有凑够多数。",
    n_phase2_own: "{who} 收到多数接受者的承诺，其中没有人接受过提案，于是用自己的值 {v} 发出接受请求 ({n}, {v})。",
    n_phase2_forced: "{who} 收到多数接受者的承诺。报告的提案中编号最大的是 ({k}, {v})，{who} 必须沿用 {v}，发出接受请求 ({n}, {v})，尽管它自己的值是 {own}。",
    n_phase2_broken: "{who} 收到多数接受者的承诺。规则被去掉了，它不理会报告，照旧用自己的值 {v} 发出接受请求 ({n}, {v})。",
    n_accept: "{who} 没有承诺过比 {n} 更大的编号，接受提案 ({n}, {v})。",
    n_accept_chosen: "{who} 接受提案 ({n}, {v})。至此多数接受者接受了同一个提案：{v} 被决定。",
    n_accept_broken: "{who} 接受提案 ({n}, {v})，尽管它承诺过更大的编号：规则被去掉了。",
    n_ignore_accept: "{who} 已经承诺了编号 {k}，不理会编号较小的接受请求 ({n}, {v})。",
    n_learn: "{who} 得知多数接受者接受了提案 ({n}, {v})：它知道 {v} 已被决定。",
    n_drop: "发往 {who} 的消息“{msg}”丢失。",
    n_lost: "{who} 已崩溃，收不到消息“{msg}”。",
    n_crash: "{who} 崩溃。", n_recover: "{who} 恢复运行，承诺和已接受的提案都还在。",
    n_recover_p: "{who} 恢复运行。它放弃了崩溃前的提案，只记得自己用过的最大编号。",
    n_forget: "{who} 丢失了它的承诺，只记得自己接受过什么。协议不允许这样：承诺必须写在崩溃后仍保留的存储上。",
    n_stale: "{who} 收到一条属于旧提案的消息，不予处理。",
    n_extra: "{who} 已经凑够多数，这条回应用不上了。",
  },
  en: {
    wants: "own value", idle: "has not proposed", down: "crashed",
    prep: "proposal {n}: {k}/{m} promises", acc: "proposal {n}: asks to accept {v}", accForced: "proposal {n}: adopts {v}", learned: "proposal {n}: learned {v} is decided",
    promised: "promised {n}", noPromise: "no promise", accepted: "accepted ({n}, {v})", noAccepted: "nothing accepted",
    // Narrow forms: the proposer's line without its proposal's number (the messages carry it),
    // the acceptor's proposal as the bare pair beside its chip, and a message without its arrow
    // (a solid frame goes to the acceptor, a dashed one comes from it).
    prepN: "{k}/{m} promises", accN: "asks to accept {v}", accForcedN: "adopts {v}", learnedN: "learned {v} is decided",
    acceptedN: "({n}, {v})", pillN: "{p} {m}",
    prepare: "prepare {n}", promise: "promise {n}", promiseHad: "promise {n}, had ({k}, {v})", accept: "accept ({n}, {v})", acceptedMsg: "accepted ({n}, {v})",
    undecided: "nothing decided yet", decided: "decided: {v}", broken: "safety broken: both {a} and {b} are decided",
    start: "The start: neither proposer has proposed, and the three acceptors have promised nothing and accepted nothing.",
    n_propose: "{who} picks number {n} and sends a prepare request to every acceptor.",
    n_promise: "{who} gets prepare request {n}. It has promised no higher number, so it promises to accept no proposal numbered below {n}. Before this it {had}.",
    had_none: "had accepted nothing", had_some: "had accepted proposal ({k}, {v}), which it reports to the proposer",
    n_ignore_prepare: "{who} has already promised number {k} and ignores prepare request {n}, which is not higher.",
    n_counted: "{who} records the reply from {from}; it does not have a majority yet.",
    n_phase2_own: "{who} has promises from a majority, and none of them had accepted a proposal, so it sends the accept request ({n}, {v}) with its own value.",
    n_phase2_forced: "{who} has promises from a majority. The highest-numbered proposal reported is ({k}, {v}), so {who} must adopt {v} and sends the accept request ({n}, {v}), although its own value is {own}.",
    n_phase2_broken: "{who} has promises from a majority. With the rule removed it ignores the reports and sends the accept request ({n}, {v}) with its own value.",
    n_accept: "{who} has promised no number above {n} and accepts proposal ({n}, {v}).",
    n_accept_chosen: "{who} accepts proposal ({n}, {v}). A majority of acceptors has now accepted the same proposal: {v} is decided.",
    n_accept_broken: "{who} accepts proposal ({n}, {v}) although it promised a higher number: the rule is removed.",
    n_ignore_accept: "{who} has promised number {k} and ignores the lower accept request ({n}, {v}).",
    n_learn: "{who} learns that a majority accepted proposal ({n}, {v}): it knows that {v} is decided.",
    n_drop: "The message \"{msg}\" to {who} is lost.",
    n_lost: "{who} has crashed and does not receive \"{msg}\".",
    n_crash: "{who} crashes.", n_recover: "{who} is running again, with its promise and its accepted proposal intact.",
    n_recover_p: "{who} is running again. It has abandoned the proposal it was making and remembers only the highest number it used.",
    n_forget: "{who} has lost its promise and remembers only what it accepted. The protocol forbids this: a promise goes to storage that survives a crash.",
    n_stale: "{who} receives a message of an old proposal and does nothing.",
    n_extra: "{who} already has a majority and has no use for this reply.",
  },
} as const;

type Key = keyof typeof T.en;
const fill = (s: string, v: Record<string, string | number | null | undefined>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

// X is the first option's color, Y the second's, in every Paxos figure.
const VALUE_COLOR: Record<string, string> = { X: R.a, Y: R.b, Z: R.c };
const colorOf = (v: string | null | undefined) => (v ? VALUE_COLOR[v] ?? C.ink : C.ink3);

export function msgLabel(m: Msg, lang: Lang): string {
  const L = T[lang];
  if (m.kind === "prepare") return fill(L.prepare, { n: m.n });
  if (m.kind === "promise") return m.accN ? fill(L.promiseHad, { n: m.n, k: m.accN, v: m.v }) : fill(L.promise, { n: m.n });
  if (m.kind === "accept") return fill(L.accept, { n: m.n, v: m.v });
  return fill(L.acceptedMsg, { n: m.n, v: m.v });
}

// One or two sentences on what the last action did.
export function noteText(w: World, prev: World | null, lang: Lang): string {
  const L = T[lang];
  const nt: Note | null = w.note;
  if (!nt) return L.start;
  const m = nt.msg;
  const base = { who: nt.who, n: m?.n ?? nt.n, v: m?.v ?? nt.v };
  switch (nt.kind) {
    case "propose": return fill(L.n_propose, { who: nt.who, n: nt.n });
    case "promise": return fill(L.n_promise, { who: nt.who, n: m!.n, had: nt.n ? fill(L.had_some, { k: nt.n, v: nt.v }) : L.had_none });
    case "ignore-prepare": return fill(L.n_ignore_prepare, { who: nt.who, n: m!.n, k: nt.n });
    case "counted": return fill(L.n_counted, { who: nt.who, from: m!.from });
    case "phase2": {
      const p = w.proposers[Number(nt.who.slice(1)) - 1];
      const reported = p.promises.some((x) => x.accN > 0);
      const key: Key = nt.forced ? "n_phase2_forced" : reported ? "n_phase2_broken" : "n_phase2_own";
      const k = Math.max(0, ...p.promises.map((x) => x.accN));
      return fill(L[key], { who: nt.who, n: nt.n, v: nt.v, own: p.own, k });
    }
    case "accept": {
      const acc = prev?.acceptors[Number(nt.who.slice(1)) - 1];
      const justChosen = w.chosen.length > (prev?.chosen.length ?? 0);
      const broke = acc ? m!.n < acc.promised : false;
      return fill(L[broke ? "n_accept_broken" : justChosen ? "n_accept_chosen" : "n_accept"], base);
    }
    case "ignore-accept": return fill(L.n_ignore_accept, { ...base, k: nt.n, n: m!.n, v: m!.v });
    case "learn": return fill(L.n_learn, { who: nt.who, n: nt.n, v: nt.v });
    case "drop": return fill(L.n_drop, { who: nt.who, msg: msgLabel(m!, lang) });
    case "lost": return fill(L.n_lost, { who: nt.who, msg: msgLabel(m!, lang) });
    case "crash": return fill(L.n_crash, { who: nt.who });
    case "recover": return fill(nt.who[0] === "P" ? L.n_recover_p : L.n_recover, { who: nt.who });
    case "forget": return fill(L.n_forget, { who: nt.who });
    case "extra": return fill(L.n_extra, { who: nt.who });
    default: return fill(L.n_stale, { who: nt.who });
  }
}

export function statusText(w: World, lang: Lang): string {
  const L = T[lang];
  const vs = chosenValues(w);
  if (!vs.length) return L.undecided;
  if (vs.length === 1) return fill(L.decided, { v: vs[0] });
  return fill(L.broken, { a: vs[0], b: vs[1] });
}

function chip(x: number, y: number, v: string, size = 16): string {
  return el("rect", { x, y, width: size, height: size, rx: 3.5, fill: colorOf(v) })
    + text(x + size / 2, y + size - 4, v, { "font-size": 11, "text-anchor": "middle", fill: C.paper, class: "fig-t-strong" });
}

// A short name for one line of a script (src/sim/paxos.ts, parseScript), for the
// transport's label: "prepare 2 A3" is "准备请求 2 到达 A3".
const STEP = {
  zh: {
    propose: "{p} 发起提案", prepare: "准备请求 {n} 到达 {a}", promise: "{a} 的承诺 {n} 到达提议者", accept: "接受请求 {n} 到达 {a}",
    accepted: "{a} 的通知到达提议者", drop: "发往 {a} 的消息丢失", crash: "{p} 崩溃", recover: "{p} 恢复",
  },
  en: {
    propose: "{p} proposes", prepare: "prepare {n} reaches {a}", promise: "promise {n} of {a} reaches its proposer", accept: "accept {n} reaches {a}",
    accepted: "{a}'s notification reaches its proposer", drop: "a message to {a} is lost", crash: "{p} crashes", recover: "{p} recovers",
  },
} as const;

export function stepLabel(line: string, lang: Lang): string {
  const w = line.trim().split(/\s+/);
  const L = STEP[lang];
  if (w[0] === "propose" || w[0] === "crash" || w[0] === "recover") return fill(L[w[0]], { p: w[1] });
  if (w[0] === "drop") return fill(L.drop, { a: w[3] });
  return fill(L[w[0] as "prepare" | "promise" | "accept" | "accepted"], { n: w[1], a: w[2] });
}

export interface ViewOpts {
  w: number;
  uid: string;
  lang: Lang;
  desc: string;
  prev: World | null; // the state before the last action, to mark what changed
  hit?: boolean; // processes and messages are click targets (px-play)
}

export function drawWorld(world: World, o: ViewOpts): string {
  const L = T[o.lang];
  const W = o.w;
  const narrow = W < 480;
  const nA = world.acceptors.length, nP = world.proposers.length;
  const pad = narrow ? 6 : 10;
  const m = majority(nA);

  // Proposers.
  const pH = 50, pY = 8;
  const pW = (W - pad * (nP + 1)) / nP;
  const pX = (i: number) => pad + i * (pW + pad);
  const procs: string[] = [];
  world.proposers.forEach((p, i) => {
    const x = pX(i);
    const active = world.note?.who === `P${p.id}`;
    let line: string;
    if (!p.up) line = L.down;
    else if (p.phase === "idle") line = L.idle;
    else if (p.phase === "prepare") line = fill(narrow ? L.prepN : L.prep, { n: p.n, k: p.promises.length, m });
    else if (p.phase === "accept") line = fill(p.value !== p.own ? (narrow ? L.accForcedN : L.accForced) : narrow ? L.accN : L.acc, { n: p.n, v: p.value });
    else line = fill(narrow ? L.learnedN : L.learned, { n: p.n, v: p.value });
    procs.push(g(o.hit ? { "data-fig-hit": `P${p.id}` } : {},
      el("rect", { x, y: pY, width: pW, height: pH, rx: 6, fill: C.panel, stroke: !p.up ? R.fault : active ? C.ink : C.rule, "stroke-width": active || !p.up ? 1.6 : 1, "stroke-dasharray": p.up ? undefined : FAULT_DASH }),
      text(x + 10, pY + 20, `P${p.id}`, { "font-size": TYPE.label, class: "fig-t-strong", fill: C.ink }),
      text(x + 36, pY + 20, L.wants, { "font-size": TYPE.small, fill: C.ink2 }),
      chip(x + 36 + labelWidth(L.wants, 6, 11) + 5, pY + 8, p.own),
      text(x + 10, pY + 39, line, { "font-size": TYPE.small, fill: p.up ? C.ink : R.fault, class: "fig-t-num" }),
      !p.up && cross(x + pW - 16, pY + 16, 5),
    ));
  });

  // Lanes of messages in flight, one per acceptor.
  const laneY = pY + pH + 10;
  const aW = (W - pad * (nA + 1)) / nA;
  const aX = (j: number) => pad + j * (aW + pad);
  const pillH = 20, pillGap = 4;
  const lanes: Msg[][] = world.acceptors.map(() => []);
  const laneOf = (msg: Msg) => Number((msg.to[0] === "A" ? msg.to : msg.from).slice(1)) - 1;
  for (const msg of world.inflight) lanes[laneOf(msg)].push(msg);
  // The message the last action lost stays in its lane for this one step,
  // dashed in the fault color and crossed.
  const lost = (world.note?.kind === "drop" || world.note?.kind === "lost") ? world.note.msg : undefined;
  const maxLane = Math.max(3, ...lanes.map((l, j) => l.length + (lost && laneOf(lost) === j ? 1 : 0)));
  const laneH = maxLane * (pillH + pillGap) + 6;
  const pills: string[] = [];
  const fs = 11;
  lanes.forEach((lane, j) => {
    const shown = lost && laneOf(lost) === j ? [...lane, lost] : lane;
    shown.forEach((msg, k) => {
      const gone = msg === lost;
      const down = msg.to[0] === "A";
      const proposer = down ? msg.from : msg.to;
      // The border says which value the message carries (none for a prepare
      // or an empty promise), never which proposer it belongs to: that is in
      // its text.
      const carried = msg.kind === "prepare" ? null : msg.v ?? null;
      const col = carried ? colorOf(carried) : C.ink3;
      const arrow = down ? "↓" : "↑";
      let label = msgLabel(msg, o.lang);
      // A narrow lane holds the short forms: no spaces inside the pair, and a
      // promise's report as the bare pair.
      if (narrow) {
        if (msg.kind === "promise" && msg.accN) label = `${fill(L.promise, { n: msg.n })}(${msg.accN},${msg.v})`;
        label = label.replace(/ \(/g, "(").replace(/, /g, ",");
      }
      const full = narrow ? fill(L.pillN, { a: arrow, p: proposer, m: label }) : `${arrow} ${proposer} ${label}`;
      const y = laneY + 3 + k * (pillH + pillGap);
      const x = aX(j) + 2, wd = aW - 4;
      // A narrow English label a little wider than its pill is set a little closer, by at most
      // 15%; a lane too narrow for that (five acceptors on a phone) is left as it was.
      const lw = labelWidth(full, 6.3 * fs / 12);
      const fit = narrow && o.lang === "en" && lw > wd - 8 && lw * 0.85 <= wd - 8 ? { textLength: wd - 8, lengthAdjust: "spacingAndGlyphs" } : {};
      if (gone) {
        pills.push(g({},
          el("rect", { x, y, width: wd, height: pillH, rx: pillH / 2, fill: C.paper, stroke: R.fault, "stroke-width": 1.4, "stroke-dasharray": FAULT_DASH }),
          text(x + wd / 2, y + 14, full, { "font-size": fs, "text-anchor": "middle", fill: C.ink3, class: "fig-t-num", ...fit }),
          cross(x + wd - 10, y + pillH / 2, 4),
        ));
        return;
      }
      pills.push(g(o.hit ? { "data-fig-hit": `m${msg.id}` } : {},
        el("rect", { x, y, width: wd, height: pillH, rx: pillH / 2, fill: C.paper, stroke: col, "stroke-width": carried ? 1.6 : 1.1, "stroke-dasharray": down ? undefined : "5 2.5" }),
        text(x + wd / 2, y + 14, full, { "font-size": fs, "text-anchor": "middle", fill: C.ink, class: "fig-t-num", ...fit }),
      ));
    });
  });

  // Acceptors.
  const aY = laneY + laneH + 6, aH = 62;
  const inChosenSet = new Set(world.chosen.flatMap((c) => world.acceptedBy[c.n]?.by ?? []));
  world.acceptors.forEach((a, j) => {
    const x = aX(j);
    const active = world.note?.who === `A${a.id}`;
    const inChosen = inChosenSet.has(a.id);
    procs.push(g(o.hit ? { "data-fig-hit": `A${a.id}` } : {},
      el("rect", { x, y: aY, width: aW, height: aH, rx: 6, fill: C.panel, stroke: !a.up ? R.fault : active ? C.ink : C.rule, "stroke-width": active || !a.up ? 1.6 : 1, "stroke-dasharray": a.up ? undefined : FAULT_DASH }),
      text(x + 9, aY + 18, `A${a.id}`, { "font-size": TYPE.label, class: "fig-t-strong", fill: C.ink }),
      !a.up && text(x + 34, aY + 18, L.down, { "font-size": TYPE.small, fill: R.fault }),
      !a.up && cross(x + aW - 14, aY + 14, 5),
      text(x + 9, aY + 36, a.promised ? fill(L.promised, { n: a.promised }) : L.noPromise, { "font-size": TYPE.small, fill: a.promised ? C.ink : C.ink3, class: "fig-t-num" }),
      a.accV
        ? chip(x + 9, aY + 42, a.accV, 15) + text(x + 29, aY + 54, fill(narrow ? L.acceptedN : L.accepted, { n: a.accN, v: a.accV }), { "font-size": TYPE.small, fill: C.ink, class: "fig-t-num" })
        : text(x + 9, aY + 54, L.noAccepted, { "font-size": TYPE.small, fill: C.ink3 }),
      inChosen && el("rect", { x: x + 1.5, y: aY + 1.5, width: aW - 3, height: aH - 3, rx: 5, fill: "none", stroke: R.mark, "stroke-width": 1.6 }),
    ));
  });

  // The verdict, then what the last action did.
  const vs = chosenValues(world);
  const sY = aY + aH + 12;
  const tok = (v: string) => ({ label: v, color: colorOf(v), decided: true });
  const banner = !vs.length
    ? verdict(pad, sY, W - 2 * pad, L.undecided, {}, false, true)
    : vs.length === 1
      ? verdict(pad, sY, W - 2 * pad, L.decided, { v: tok(vs[0]) }, false)
      : verdict(pad, sY, W - 2 * pad, L.broken, { a: tok(vs[0]), b: tok(vs[1]) }, true);
  const lines = wrapText(noteText(world, o.prev, o.lang), W - 2 * pad - 4, 12);
  const nY = sY + 44;
  const note = lines.map((ln, i) => text(pad + 2, nY + i * 18, ln, { "font-size": 12, fill: C.ink })).join("");
  // Room for three lines, so the figure does not change height from step to step.
  const H = nY + Math.max(lines.length, narrow ? 5 : 3) * 18 - 4;
  return svg(W, H, o.desc, pills.join(""), procs.join(""), banner, note);
}
