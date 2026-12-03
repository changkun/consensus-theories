// The film of chapter 3, Paxos. It tells the chapter in its order: the
// problem and why the two direct answers fail, the intersection of majorities,
// the two phases, the chapter's scripted runs (src/sim/paxos-scenarios.ts, the
// same runs its figures step through), what each rule prevents, the duelling
// proposers, and what the protocol does not promise. The third worked example
// (two reports, the run "retry"), the safety proof and Flexible Paxos are left
// to the page.

import { AREA, beat, clamp01, film, lerp, measure, ramp, stagger, window01, type Chip, type Group, type Lang, type Mark, type PathMark, type Say, type TextMark, type Tone } from "./kit.ts";
import { scenario, SCENARIOS, type ScenarioName } from "../sim/paxos-scenarios.ts";
import { chosenValues, majority, type Msg, type Rules, type World } from "../sim/paxos.ts";
import { msgLabel } from "../figures/lib/paxos-view.ts";

const L = AREA.x + 12; // the drawing's left edge
const R = AREA.x + AREA.w - 12; // and its right edge

// The words of the run view, after the chapter's figure (src/figures/lib/paxos-view.ts).
const WORDS = {
  zh: {
    idle: "尚未提议", down: "已崩溃",
    prep: "收到承诺 {k}/{m}", acc: "请求接受 {v}", accForced: "沿用 {v}", learned: "得知 {v} 已决定",
    promised: "承诺 {n}", noPromise: "未承诺", noAccepted: "未接受",
    undecided: "尚未决定", decided: "已决定：{v}", broken: "{a} 和 {b} 都被决定",
    step: "第 {k} 步", ignored: "不理会 {k} 次", full: "完整的协议", noAdopt: "去掉沿用规则", noPromise2: "去掉承诺规则",
    sep: "　",
  },
  en: {
    idle: "has not proposed", down: "crashed",
    prep: "{k}/{m} promises", acc: "asks to accept {v}", accForced: "adopts {v}", learned: "learned {v} is decided",
    promised: "promised {n}", noPromise: "no promise", noAccepted: "nothing accepted",
    undecided: "nothing decided yet", decided: "decided: {v}", broken: "both {a} and {b} are decided",
    step: "step {k}", ignored: "requests ignored: {k}", full: "the complete protocol", noAdopt: "without the adoption rule", noPromise2: "without the promise rule",
    sep: ", ",
  },
} as const satisfies Record<Lang, Record<string, string>>;
type Word = keyof (typeof WORDS)["zh"];
const fill = (s: string, v: Record<string, string | number | null | undefined> = {}) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));
const word = (say: Say, k: Word, v?: Record<string, string | number | null | undefined>) => fill(WORDS[say.lang][k], v);

// The width of a verdict's sentence, set bold at 19 px, before the chip that follows it.
// measure() estimates regular type, and bold Latin runs wider: the English sentence gets
// a few pixels more. The Chinese one ends in a full-width colon with its own space.
const verdictWidth = (s: string, lang: Lang) => measure(s, 19) + (lang === "zh" ? 0 : 8);

// X is the first option's tone, Y the second's, as in the chapter's figures.
const TONE: Record<string, Tone> = { X: "a", Y: "b" };
const toneOf = (v: string | null | undefined): Tone => (v ? TONE[v] ?? "ink" : "ink3");

// ---- The run view --------------------------------------------------------------
//
// One state of a scripted run, drawn as the chapter's figure draws it: the
// proposers on top, each with its own value beside its name (the figure labels
// it; here the column says it, and the label would crowd the drawing), the
// acceptors below, and between them one lane per
// acceptor with the messages in flight to or from it (solid: a request to the
// acceptor; dashed: its reply). A message names its proposer; its colour is the
// value it carries, grey for a prepare or an empty promise; a lost message is
// dashed in the fault tone and crossed out. Step k of a run
// is drawn over a stretch of time p = 0..1: until CUT the state before it,
// with the message being delivered lit up and leaving, then the state after
// it, with the process that acted outlined and new messages fading in.

const CUT = 0.55;
const PW = 350, PX = [L, R - PW], PY = 76, PH = 80;
const AW = 228, AX = [L, L + (R - L - AW) / 2, R - AW], AY = 436, AH = 100;
const SLOT = (i: number) => 206 + i * 46, PILL_H = 36, SLOTS = 4;
const laneOf = (m: Msg) => Number((m.to[0] === "A" ? m.to : m.from).slice(1)) - 1;

interface Run { worlds: World[]; lines: readonly string[] }
const run = (name: ScenarioName, rules: Partial<Rules> = {}): Run => ({ worlds: scenario(name, { promise: true, adopt: true, ...rules }), lines: SCENARIOS[name] });

interface ProposerBox { rect: Mark; status: TextMark; chip: Chip; cross: PathMark }
interface AcceptorBox { rect: Mark; ring: Mark; down: TextMark; cross: PathMark; promised: TextMark; chip: Chip; accepted: TextMark; none: TextMark }
interface Pill { g: Group; rect: Mark; text: TextMark; cross: PathMark }

class RunView {
  readonly g: Group;
  #say: Say;
  #props: ProposerBox[] = [];
  #accs: AcceptorBox[] = [];
  #pills: Pill[][] = [];
  #step: TextMark; #tag: TextMark;
  #banner: Mark; #status: TextMark; #broken: PathMark; #value: Chip;

  constructor(parent: Group, say: Say) {
    const g = (this.g = parent.group());
    this.#say = say;
    for (const [i, x] of PX.entries()) {
      const rect = g.rect(x, PY, PW, PH, { fill: "panel", stroke: "rule", sw: 1.4, r: 8 });
      g.text(x + 16, PY + 31, `P${i + 1}`, { size: 20, weight: 700 });
      const chip = g.chip(x + 54, PY + 10, "X", "a", 26);
      const status = g.text(x + 16, PY + 64, "", { size: 17 });
      const cross = g.cross(x + PW - 24, PY + 24, 8);
      this.#props.push({ rect, status, chip, cross });
    }
    for (const [j, x] of AX.entries()) {
      const rect = g.rect(x, AY, AW, AH, { fill: "panel", stroke: "rule", sw: 1.4, r: 8 });
      const ring = g.rect(x - 4, AY - 4, AW + 8, AH + 8, { fill: "none", stroke: "mark", sw: 2.6, r: 10 });
      g.text(x + 14, AY + 29, `A${j + 1}`, { size: 20, weight: 700 });
      const down = g.text(x + 52, AY + 29, word(say, "down"), { size: 17, tone: "fault" });
      const cross = g.cross(x + AW - 22, AY + 22, 8);
      const promised = g.text(x + 14, AY + 57, "", { size: 17 });
      const chip = g.chip(x + 14, AY + 66, "X", "a", 26);
      const accepted = g.text(x + 50, AY + 86, "", { size: 17 });
      const none = g.text(x + 14, AY + 86, word(say, "noAccepted"), { size: 17, tone: "ink3" });
      this.#accs.push({ rect, ring, down, cross, promised, chip, accepted, none });
      const lane: Pill[] = [];
      for (let i = 0; i < SLOTS; i++) {
        const pg = g.group();
        const rect = pg.rect(x + 4, SLOT(i), AW - 8, PILL_H, { fill: "paper", stroke: "a", sw: 1.8, r: PILL_H / 2 });
        const text = pg.text(x + AW / 2, SLOT(i) + 23.5, "", { size: 16, anchor: "middle" });
        const cross = pg.cross(x + AW - 24, SLOT(i) + PILL_H / 2, 7);
        lane.push({ g: pg, rect, text, cross });
      }
      this.#pills.push(lane);
    }
    this.#tag = g.text(R, 188, "", { size: 17, tone: "ink2", anchor: "end" });
    this.#banner = g.rect(L, 568, 200, 40, { fill: "paper", stroke: "rule", sw: 1.6, r: 20 });
    this.#status = g.text(L + 18, 594, "", { size: 19, weight: 700 });
    this.#value = g.chip(L, 575, "X", "a", 26).ring("decided");
    this.#broken = g.cross(L, 588, 8);
    this.#step = g.text(R, 594, "", { size: 17, tone: "ink2", anchor: "end" });
  }

  // Step k of the run at progress p; k = 0 is the start.
  frame(r: Run, k: number, p: number, o: { tag?: string; tagOn?: number; count?: boolean; steps?: boolean } = {}) {
    const say = this.#say;
    const before = r.worlds[Math.max(0, k - 1)]!, after = r.worlds[k]!;
    const late = k === 0 || p >= CUT;
    const w = late ? after : before;
    const note = k > 0 ? after.note : null;
    const moving = !late && note?.msg ? note.msg.id : -1;
    const dropped = note?.kind === "drop" || note?.kind === "lost";
    const fresh = new Set(late && k > 0 ? after.inflight.filter((m) => !before.inflight.some((b) => b.id === m.id)).map((m) => m.id) : []);
    const active = late && k > 0 ? after.note?.who : undefined;
    const m = majority(w.acceptors.length);

    w.proposers.forEach((pr, i) => {
      const v = this.#props[i]!;
      const on = active === `P${pr.id}`;
      v.rect.stroke(on ? "ink" : pr.up ? "rule" : "fault", on ? 2.4 : 1.4).dash(pr.up ? undefined : "6 4");
      v.chip.set(pr.own, toneOf(pr.own));
      let line: string;
      if (!pr.up) line = word(say, "down");
      else if (pr.phase === "idle") line = word(say, "idle");
      else if (pr.phase === "prepare") line = word(say, "prep", { k: pr.promises.length, m });
      else if (pr.phase === "accept") line = word(say, pr.value !== pr.own ? "accForced" : "acc", { v: pr.value });
      else line = word(say, "learned", { v: pr.value });
      v.status.set(line).fill(!pr.up ? "fault" : pr.phase === "idle" ? "ink3" : "ink");
      v.cross.show(pr.up ? 0 : 1);
    });

    // An acceptor whose accepted proposal is decided is outlined in magenta, as in the figure.
    const decidedNs = new Set(w.chosen.map((c) => c.n));
    w.acceptors.forEach((a, j) => {
      const v = this.#accs[j]!;
      const on = active === `A${a.id}`;
      v.rect.stroke(on ? "ink" : a.up ? "rule" : "fault", on ? 2.4 : 1.4).dash(a.up ? undefined : "6 4");
      v.down.show(a.up ? 0 : 1);
      v.cross.show(a.up ? 0 : 1);
      v.promised.set(a.promised ? word(say, "promised", { n: a.promised }) : word(say, "noPromise")).fill(a.promised ? "ink" : "ink3");
      v.chip.set(a.accV ?? "X", toneOf(a.accV)).show(a.accV ? 1 : 0);
      v.accepted.set(a.accV ? `(${a.accN}, ${a.accV})` : "").show(a.accV ? 1 : 0);
      v.none.show(a.accV ? 0 : 1);
      v.ring.show(a.accN > 0 && decidedNs.has(a.accN) ? 1 : 0);
    });

    const lanes: Msg[][] = w.acceptors.map(() => []);
    for (const msg of w.inflight) lanes[laneOf(msg)]!.push(msg);
    lanes.forEach((lane, j) => {
      this.#pills[j]!.forEach((pill, i) => {
        const msg = lane[i];
        if (!msg) { pill.g.hide(); return; }
        const down = msg.to[0] === "A";
        const proposer = down ? msg.from : msg.to;
        const carried = msg.kind === "prepare" ? null : msg.v ?? null;
        const go = msg.id === moving;
        const lost = go && dropped;
        pill.rect.stroke(lost ? "fault" : toneOf(carried), go ? 3 : carried ? 1.8 : 1.3).fill(go && !dropped ? "mark" : "paper").dash(lost ? "6 4" : down ? undefined : "7 4");
        pill.text.set(`${down ? "↓" : "↑"} ${proposer} ${msgLabel(msg, say.lang)}`);
        pill.cross.show(go && dropped ? ramp(p, 0.08, 0.18) : 0);
        // The delivered message nudges toward its receiver and fades; a lost one is crossed out.
        const nudge = go && !dropped ? 6 * ramp(p, 0.05, 0.3) * (down ? 1 : -1) : 0;
        const op = fresh.has(msg.id) ? ramp(p, CUT, CUT + 0.2) : go ? 1 - ramp(p, 0.36, CUT - 0.02) : 1;
        pill.g.show(op).shift(0, nudge);
      });
    });

    this.#tag.set(o.tag ?? "").show(o.tagOn ?? 1);
    const vs = chosenValues(w);
    // The sentence is in ink; a decided value follows it as its chip, ringed in seal red.
    const status = vs.length === 0 ? word(say, "undecided") : vs.length === 1 ? word(say, "decided", { v: "" }) : word(say, "broken", { a: vs[0], b: vs[1] });
    const sw = verdictWidth(status, say.lang);
    const bw = sw + 36 + (vs.length === 1 ? 34 : 0);
    this.#banner.el.setAttribute("width", String(bw));
    this.#banner.fill("paper").stroke(vs.length > 1 ? "fault" : "rule").dash(vs.length > 1 ? "6 4" : undefined);
    this.#status.set(status).fill(vs.length === 0 ? "ink3" : "ink");
    if (vs.length === 1) this.#value.set(vs[0]!, toneOf(vs[0])).show(1).shift(18 + sw + 4, 0);
    else this.#value.hide();
    this.#broken.show(vs.length > 1 ? 1 : 0).shift(bw + 22, 0);
    const ignored = r.worlds.slice(0, r.worlds.indexOf(w) + 1).filter((x) => x.note?.kind === "ignore-accept" || x.note?.kind === "ignore-prepare").length;
    const step = k > 0 && o.steps !== false ? word(say, "step", { k }) : "";
    this.#step.set(o.count ? [step, word(say, "ignored", { k: ignored })].filter(Boolean).join(word(say, "sep")) : step);
  }
}

// Where a run stands at time t when steps from+1 … to are played from `start`,
// one every `every` seconds: [k, p], or [from, 1] before the first.
function at(t: number, start: number, every: number, from: number, to: number): [number, number] {
  const c = beat(t, start, every, to - from);
  if (c === 0) return [from, 1];
  return [from + c, clamp01((t - start - (c - 1) * every) / every)];
}

// ---- Small pieces ----------------------------------------------------------------

// A rounded box with a name in it, centred or `left` px from its left edge.
function box(g: Group, x: number, y: number, w: number, h: number, name: string, o: { size?: number; tone?: Tone; left?: number } = {}) {
  const rect = g.rect(x, y, w, h, { fill: "panel", stroke: "rule", sw: 1.4, r: 8 });
  const ty = y + h / 2 + (o.size ?? 20) * 0.36;
  const text = o.left === undefined
    ? g.text(x + w / 2, ty, name, { size: o.size ?? 20, weight: 700, anchor: "middle", tone: o.tone ?? "ink" })
    : g.text(x + o.left, ty, name, { size: o.size ?? 20, weight: 700, tone: o.tone ?? "ink" });
  return { rect, text };
}

// A verdict in a rounded frame, as under the run view: nothing decided, one
// value decided (the sentence in ink, the value's chip after it ringed in seal
// red), or two (the frame dashed in the fault tone, with a cross).
function verdict(g: Group, x: number, y: number, lang: Lang) {
  const rect = g.rect(x, y, 200, 40, { fill: "paper", stroke: "rule", sw: 1.6, r: 20 });
  const text = g.text(x + 18, y + 26, "", { size: 19, weight: 700 });
  const chip = g.chip(x, y + 7, "X", "a", 26).ring("decided");
  const cross = g.cross(x, y + 20, 8);
  return (s: string, kind: "decided" | "broken" | "none", v = 1, value?: string, tone?: Tone) => {
    const sw = verdictWidth(s, lang);
    const w = sw + 36 + (value ? 34 : 0);
    rect.el.setAttribute("width", String(w));
    rect.fill("paper").stroke(kind === "broken" ? "fault" : "rule").dash(kind === "broken" ? "6 4" : undefined).show(v);
    text.set(s).fill(kind === "none" ? "ink3" : "ink").show(v);
    if (value) chip.set(value, tone ?? toneOf(value)).show(v).shift(18 + sw + 4, 0);
    else chip.hide();
    cross.show(kind === "broken" ? v : 0).shift(w + 22, 0);
  };
}

export default film({
  chapter: "ch03",
  scenes: [
    // ---- 1. The problem ----------------------------------------------------------
    {
      sec: "sec-px-problem",
      head: { zh: "对一个值达成一致", en: "Agreeing on one value" },
      text: {
        zh: "提议者提出值，接受者对提出的值表态，学习者需要得知最后决定的是哪个值。进程可能崩溃又恢复，消息可能延迟、重复或丢失。要保证：只有被提出过的值才可能被决定，并且只有一个值被决定。",
        en: "Proposers propose values, acceptors respond to the values proposed, and learners need to find out which value was decided in the end. Processes may crash and recover; messages may be delayed, duplicated, or lost. The protocol must guarantee that only a value that has been proposed may be decided, and that only one value is decided.",
      },
      seconds: 21.5,
      draw(g, say) {
        const rows = [{ y: 92, t: { zh: "提议者", en: "proposers" } }, { y: 292, t: { zh: "接受者", en: "acceptors" } }, { y: 492, t: { zh: "学习者", en: "learners" } }];
        const labels = rows.map((r) => g.text(L, r.y + 34, say(r.t), { size: 17, tone: "ink3" }));
        const pc = [760, 1000], ac = [700, 880, 1060], lc = 880;
        const props = pc.map((x, i) => ({ ...box(g, x - 80, 92, 160, 56, `P${i + 1}`, { left: 36 }), c: g.chip(x + 8, 106, i ? "Y" : "X", i ? "b" : "a", 28) }));
        const sends = pc.flatMap((x) => ac.map((y) => g.arrow(x, 148, y, 292, { stroke: "ink3", sw: 1.4, head: 8 })));
        const accs = ac.map((x, j) => box(g, x - 70, 292, 140, 56, `A${j + 1}`));
        const tells = ac.map((x) => g.arrow(x, 348, lc, 492, { stroke: "ink3", sw: 1.4, head: 8 }));
        const learner = box(g, lc - 70, 492, 140, 56, "?", { tone: "ink3" });
        // What the environment may do: a crash and a recovery, a lost message, a late one.
        const crash = g.cross(1060, 320, 12);
        // Under A3, clear of its arrow to the learner: a longer word sits further right.
        const sx = say.lang === "zh" ? 1060 : 1104;
        const crashText = g.text(sx, 378, say({ zh: "崩溃", en: "crashed" }), { size: 17, tone: "fault", anchor: "middle" });
        const upText = g.text(sx, 378, say({ zh: "恢复", en: "recovered" }), { size: 17, tone: "ink2", anchor: "middle" });
        const lost = g.cross(940, 220, 9);
        const lostText = g.text(956, 226, say({ zh: "丢失", en: "lost" }), { size: 17, tone: "ink2" });
        const slow = g.circle(0, 0, 7, { fill: "a" });
        const slowText = g.text(706, 226, say({ zh: "延迟", en: "delayed" }), { size: 17, tone: "ink2", anchor: "end" });
        return (t) => {
          labels.forEach((l, i) => l.show(stagger(t, 0.4, 2.2, i, 0.5)));
          props.forEach((p) => { p.rect.show(ramp(t, 0.4, 0.9)); p.text.show(ramp(t, 0.4, 0.9)); p.c.show(ramp(t, 0.6, 1.1)); });
          sends.forEach((a, i) => a.show(t > 1.6 ? 1 : 0).draw(ramp(t, 1.6 + i * 0.12, 2.4 + i * 0.12)));
          accs.forEach((b, j) => { const v = stagger(t, 2.4, 0.15, j); b.rect.show(v); b.text.show(v); });
          tells.forEach((a, i) => a.show(t > 4.4 ? 1 : 0).draw(ramp(t, 4.4 + i * 0.15, 5.2 + i * 0.15)));
          learner.rect.show(ramp(t, 4.6, 5.2)); learner.text.show(ramp(t, 5.0, 5.6));
          // A3 crashes at 8.5 s and is back at 11.5 s.
          const down = t >= 8.5 && t < 11.5;
          accs[2]!.rect.dash(down ? "6 4" : undefined).stroke(down ? "fault" : "rule");
          crash.show(down ? ramp(t, 8.5, 8.8) : 0);
          crashText.show(window01(t, 8.6, 11.5, 0.3));
          upText.show(window01(t, 11.6, 15.5, 0.3));
          // P2's message to A2 is lost.
          sends[4]!.dash(t >= 10 ? "6 5" : undefined);
          lost.show(ramp(t, 10, 10.3));
          lostText.show(ramp(t, 10.2, 10.6));
          // P1's message to A1 is late: a dot creeps along it.
          const v = clamp01((t - 12.5) / 6);
          slow.show(t >= 12.5 && t < 18.8 ? 1 : 0).shift(lerp(760, 700, v), lerp(148, 292, v));
          slowText.show(ramp(t, 12.6, 13.0));
        };
      },
    },

    // ---- 2. Accept only the first ---------------------------------------------
    {
      sec: "sec-px-problem",
      head: { zh: "只接受第一个，会卡住", en: "Accepting only once gets stuck" },
      text: {
        zh: "只设一个接受者，它一崩溃，系统就无法再做出决定。设三个接受者，每个只接受第一个值：A1 先收到 X，A2 先收到 Y，A3 崩溃了。X 和 Y 各有一个接受者，谁也凑不成多数。",
        en: "With a single acceptor, once it crashes the system can never decide again. Take three acceptors, each accepting only the first value it receives: A1 receives X first, A2 receives Y first, and A3 has crashed. X and Y have one acceptor each, and neither can reach a majority.",
      },
      seconds: 21.5,
      draw(g, say) {
        // One acceptor.
        const one = g.group();
        one.text(L, 100, say({ zh: "一个接受者", en: "one acceptor" }), { size: 17, tone: "ink3" });
        const a = box(one, 760, 120, 180, 64, "A", { left: 34 });
        const aChip = one.chip(850, 138, "X", "a", 28);
        const aCross = one.cross(912, 152, 12);
        const aText = one.text(850, 222, say({ zh: "无法再做出决定", en: "can never decide again" }), { size: 17, tone: "ink2", anchor: "middle" });
        // Three acceptors that each take only the first value.
        const three = g.group();
        three.text(L, 290, say({ zh: "三个接受者", en: "three acceptors" }), { size: 17, tone: "ink3" });
        const ac = [640, 850, 1060];
        box(three, 560, 310, 120, 52, "P1", { left: 18 }); box(three, 1020, 310, 120, 52, "P2", { left: 18 });
        three.chip(630, 322, "X", "a", 28); three.chip(1090, 322, "Y", "b", 28);
        const accs = ac.map((x, j) => box(three, x - 80, 450, 160, 60, `A${j + 1}`, { left: 22 }));
        const got = [three.chip(ac[0]! + 12, 466, "X", "a", 28), three.chip(ac[1]! + 12, 466, "Y", "b", 28)];
        const first = [three.arrow(620, 362, 640, 450, { stroke: "a", sw: 2, head: 9 }), three.arrow(1080, 362, 850, 450, { stroke: "b", sw: 2, head: 9 })];
        const later = [three.arrow(640, 362, 850, 448, { stroke: "a", sw: 1.6, head: 8, dash: "6 5" }), three.arrow(1060, 362, 660, 448, { stroke: "b", sw: 1.6, head: 8, dash: "6 5" })];
        const ignored = [three.cross(818, 435, 8), three.cross(720, 435, 8)];
        const a3 = three.cross(1060, 480, 14);
        const tally = three.text(L, 590, say({ zh: "X 和 Y 各有一个接受者，凑不成多数", en: "X and Y have one acceptor each: no majority" }), { size: 20, weight: 700 });
        return (t) => {
          one.show(ramp(t, 0.2, 0.7));
          aChip.show(ramp(t, 1.2, 1.6));
          aCross.show(ramp(t, 3.4, 3.7)).draw(ramp(t, 3.4, 3.9));
          a.rect.dash(t >= 3.4 ? "6 4" : undefined).stroke(t >= 3.4 ? "fault" : "rule");
          aText.show(ramp(t, 4.2, 4.7));
          three.show(ramp(t, 6.5, 7.0));
          first.forEach((f, i) => f.show(t >= 8 + i * 1.4 ? 1 : 0).draw(ramp(t, 8 + i * 1.4, 8.8 + i * 1.4)));
          got.forEach((c, i) => c.show(ramp(t, 8.8 + i * 1.4, 9.1 + i * 1.4)));
          a3.show(ramp(t, 11.2, 11.5)).draw(ramp(t, 11.2, 11.7));
          accs[2]!.rect.dash(t >= 11.2 ? "6 4" : undefined).stroke(t >= 11.2 ? "fault" : "rule");
          tally.show(ramp(t, 13, 13.5));
          // Later messages arrive and are turned away: each acceptor has used its one chance.
          later.forEach((f, i) => f.show(t >= 15 + i * 0.8 ? 1 : 0).draw(ramp(t, 15 + i * 0.8, 15.8 + i * 0.8)));
          ignored.forEach((c, i) => c.show(ramp(t, 15.8 + i * 0.8, 16.1 + i * 0.8)));
        };
      },
    },

    // ---- 3. Accepting again can overwrite ---------------------------------------
    {
      sec: "sec-px-problem",
      head: { zh: "能再次接受，就可能改写", en: "Accepting again can overwrite" },
      text: {
        zh: "因此接受者必须能接受多个提案。提案写成（编号，值）；多数接受者接受了同一个提案，值就被决定。可是 X 被决定后，接受者若改为接受 (2, Y)，Y 也被决定。所以：一个值被决定之后，提议者发出的所有编号更大的提案都必须带有同一个值。",
        en: "So an acceptor must be able to accept more than one proposal. A proposal is written (number, value); when a majority of acceptors has accepted the same proposal, its value is decided. But if acceptors go on to accept (2, Y) after X is decided, Y is decided too. So after a value is decided, every higher-numbered proposal a proposer issues must carry that same value.",
      },
      seconds: 25.5,
      draw(g, say) {
        const ax = [L, L + 254, L + 508], aw = 220;
        const accs = ax.map((x, j) => {
          const rect = g.rect(x, 366, aw, 92, { fill: "panel", stroke: "rule", sw: 1.4, r: 8 });
          const ring = g.rect(x - 4, 362, aw + 8, 100, { fill: "none", stroke: "mark", sw: 2.6, r: 10 });
          const name = g.text(x + 14, 396, `A${j + 1}`, { size: 20, weight: 700 });
          const chip = g.chip(x + 14, 410, "X", "a", 26);
          const line = g.text(x + 50, 430, "", { size: 17 });
          const none = g.text(x + 14, 430, say({ zh: "未接受", en: "nothing accepted" }), { size: 17, tone: "ink3" });
          return { rect, ring, name, chip, line, none };
        });
        const prop = (x: number, n: number, v: string, tone: Tone) => {
          const pg = g.group();
          const r = pg.rect(x, 140, 150, 44, { fill: "paper", stroke: tone, sw: 2, r: 22 });
          const c = pg.chip(x + 14, 149, v, tone, 26);
          const tx = pg.text(x + 50, 169, `(${n}, ${v})`, { size: 19, weight: 600 });
          return { g: pg, r, c, tx };
        };
        const one = prop(ax[0]! + 120, 1, "X", "a");
        const two = prop(ax[2]! - 20, 2, "Y", "b");
        const toA = [g.arrow(ax[0]! + 170, 186, ax[0]! + 110, 362, { stroke: "a", sw: 1.8, head: 9 }), g.arrow(ax[0]! + 220, 186, ax[1]! + 110, 362, { stroke: "a", sw: 1.8, head: 9 })];
        const toB = [g.arrow(ax[2]! + 30, 186, ax[1]! + 130, 362, { stroke: "b", sw: 1.8, head: 9 }), g.arrow(ax[2]! + 80, 186, ax[2]! + 110, 362, { stroke: "b", sw: 1.8, head: 9 })];
        const def = g.text(L, 580, say({ zh: "多数接受者接受了同一个提案：值被决定", en: "a majority accepted the same proposal: its value is decided" }), { size: 18, tone: "ink2" });
        const show = verdict(g, L, 490, say.lang);
        const note = g.text(L, 580, say({ zh: "改变的只是编号，值还是原来的", en: "only the number changes; the value stays what it was" }), { size: 18, tone: "ink2" });
        return (t) => {
          // (1, X) is accepted by A1 and A2: X is decided. Then (2, Y) by A2 and A3.
          // At the end (2, Y) becomes (2, X): a higher proposal carries the decided value.
          const fix = ramp(t, 16.5, 17.3);
          const yv = fix >= 0.5 ? "X" : "Y", yt: Tone = fix >= 0.5 ? "a" : "b";
          one.g.show(ramp(t, 1, 1.5));
          toA.forEach((a, i) => a.show(t >= 2 ? 1 : 0).draw(ramp(t, 2 + i * 0.5, 2.8 + i * 0.5)));
          two.g.show(ramp(t, 8.5, 9));
          two.r.stroke(yt); two.c.set(yv, yt); two.tx.set(`(2, ${yv})`);
          toB.forEach((a, i) => a.show(t >= 9.5 ? 1 : 0).draw(ramp(t, 9.5 + i * 0.5, 10.3 + i * 0.5)).tone(yt));
          const has = [
            t >= 3 ? { n: 1, v: "X" } : null,
            t >= 11 ? { n: 2, v: yv } : t >= 3.5 ? { n: 1, v: "X" } : null,
            t >= 11.5 ? { n: 2, v: yv } : null,
          ];
          const decided1 = t >= 3.5, decided2 = t >= 11.5;
          accs.forEach((a, j) => {
            const h = has[j];
            const v = stagger(t, 0.2, 0.15, j);
            a.rect.show(v); a.name.show(v);
            a.chip.set(h?.v ?? "X", toneOf(h?.v)).show(h ? 1 : 0);
            a.line.set(h ? `(${h.n}, ${h.v})` : "").show(h ? 1 : 0);
            a.none.show(h ? 0 : v);
            a.ring.show(h && ((h.n === 1 && decided1) || (h.n === 2 && decided2)) ? 1 : 0);
          });
          def.show(window01(t, 4, 8.3, 0.4));
          if (decided2 && yv === "Y") show(word(say, "broken", { a: "X", b: "Y" }), "broken");
          else if (decided1) show(word(say, "decided", { v: "" }), "decided", 1, "X");
          else show(word(say, "undecided"), "none", ramp(t, 0.5, 1));
          note.show(ramp(t, 18.5, 19));
        };
      },
    },

    // ---- 4. Two majorities share a member -----------------------------------------
    {
      sec: "sec-px-quorum",
      head: { zh: "两个多数派必有公共成员", en: "Two majorities share a member" },
      text: {
        zh: "后来的提议者要知道已决定的值，但不能等所有接受者都回复。5 个接受者中，任意两个 3 个成员的集合至少共有 1 个成员，因为 3 + 3 > 5。所以收到任意一个多数派的回复，回复者中就至少有一个接受过这个值。",
        en: "A later proposer has to know the decided value, but it cannot wait for every acceptor to reply. Among 5 acceptors, any two sets of 3 members share at least 1 member, since 3 + 3 > 5. So whichever majority replies, at least one of the acceptors that reply has accepted the value.",
      },
      seconds: 24,
      draw(g, say) {
        const n = 5, bw = 116, gap = 24, x0 = AREA.x + (AREA.w - (n * bw + (n - 1) * gap)) / 2, y0 = 250, bh = 88;
        const xs = Array.from({ length: n }, (_, i) => x0 + i * (bw + gap));
        // Majorities are drawn in ink: blue and orange are values in this film.
        const asked = xs.map((x) => g.rect(x - 7, y0 - 7, bw + 14, bh + 14, { fill: "none", stroke: "ink2", sw: 2.4, r: 12, dash: "7 5" }));
        const boxes = xs.map((x, i) => {
          const rect = g.rect(x, y0, bw, bh, { fill: "panel", stroke: "rule", sw: 1.4, r: 8 });
          const name = g.text(x + 14, y0 + 30, `A${i + 1}`, { size: 20, weight: 700 });
          const chip = i < 3 ? g.chip(x + 14, y0 + 46, "X", "a", 26) : undefined;
          const acc = i < 3 ? g.text(x + 48, y0 + 66, "(1, X)", { size: 16 }) : undefined;
          return { rect, name, chip, acc };
        });
        // The majority that accepted (1, X), bracketed above.
        const top = y0 - 26, right = xs[2]! + bw;
        const bracket = g.path(`M${xs[0]} ${top + 10}V${top}H${right}V${top + 10}`, { stroke: "ink2", sw: 2, fill: "none" });
        const bText = g.text(xs[0]!, top - 14, say({ zh: "接受了 (1, X) 的多数派", en: "the majority that accepted (1, X)" }), { size: 17, tone: "ink2" });
        const legend = g.rect(L, 452, 36, 24, { fill: "none", stroke: "ink2", sw: 2.4, r: 8, dash: "7 5" });
        const legendText = g.text(L + 48, 471, say({ zh: "回复后来的提议者的多数派", en: "a majority that replies to the later proposer" }), { size: 17, tone: "ink2" });
        const common = g.text(0, 0, say({ zh: "公共成员", en: "common member" }), { size: 17, weight: 700, anchor: "middle" });
        const commonMark = g.path(`M0 ${y0 + bh + 26}l-7 10h14z`, { fill: "ink", stroke: "none", sw: 0 });
        const sum = g.text(L, 552, "3 + 3 > 5", { size: 34, weight: 700 });
        // Majorities the later proposer might ask, as far from the first as they go.
        const asks = [[2, 3, 4], [0, 3, 4], [1, 3, 4], [2, 3, 4]];
        const t0 = 6, each = 3.2;
        return (t) => {
          boxes.forEach((b, i) => {
            const v = stagger(t, 0.3, 0.12, i);
            b.rect.show(v); b.name.show(v);
            b.chip?.show(ramp(t, 1.6, 2.0)).ring("decided", ramp(t, 2.6, 3.0));
            b.acc?.show(ramp(t, 1.6, 2.0));
          });
          bracket.show(t >= 2.2 ? 1 : 0).draw(ramp(t, 2.2, 2.8));
          bText.show(ramp(t, 2.6, 3.0));
          legend.show(ramp(t, t0 - 0.5, t0)); legendText.show(ramp(t, t0 - 0.5, t0));
          const k = Math.min(asks.length - 1, Math.max(0, Math.floor((t - t0) / each)));
          const into = t < t0 ? 0 : ramp(t, t0 + k * each, t0 + k * each + 0.4);
          const set = asks[k]!, prev = asks[Math.max(0, k - 1)]!;
          asked.forEach((a, i) => {
            const on = set.includes(i) ? 1 : 0, was = k > 0 && prev.includes(i) ? 1 : 0;
            a.show(t < t0 ? 0 : k === 0 ? on * into : lerp(was, on, into));
          });
          const c = set.find((i) => i < 3)!;
          const cx = xs[c]! + bw / 2;
          common.show(t < t0 ? 0 : into).shift(cx, y0 + bh + 60);
          commonMark.show(t < t0 ? 0 : into).shift(cx, 0);
          sum.show(ramp(t, 15.5, 16));
        };
      },
    },

    // ---- 5. The two phases -------------------------------------------------------
    {
      sec: "sec-px-protocol",
      head: { zh: "两个阶段：准备与接受", en: "Prepare, then accept" },
      text: {
        zh: "第一阶段：提议者选编号 b，发出准备请求。b 大于承诺过的编号时，接受者承诺不再接受编号小于 b 的提案，并附上接受过的编号最大的提案。第二阶段：收到多数承诺后，v 取其中编号最大的提案的值，没有就用自己的值，发出 (b, v)。b 不小于承诺过的编号，接受者就接受，否则不理会。",
        en: "Phase 1: a proposer picks a number b and sends a prepare request. An acceptor that promised less than b promises to accept nothing below b and includes its highest-numbered accepted proposal. Phase 2: once a majority promise, v is the value of the highest-numbered proposal included, or else the proposer's own. It sends the accept request (b, v); an acceptor accepts unless it promised a higher number.",
      },
      seconds: 31,
      draw(g, say) {
        const px = 600, ax = 1080, mid = (px + ax) / 2;
        const p = box(g, px - 80, 76, 160, 48, say({ zh: "提议者", en: "proposer" }), { size: 18 });
        const a = box(g, ax - 100, 76, 200, 48, say({ zh: "多数接受者", en: "majority of acceptors" }), { size: 18 });
        const lifeP = g.line(px, 124, px, 604, { stroke: "rule", sw: 1.6, dash: "5 5" });
        const lifeA = g.line(ax, 124, ax, 604, { stroke: "rule", sw: 1.6, dash: "5 5" });
        const h1 = g.text(mid, 158, say({ zh: "第一阶段：准备", en: "Phase 1: prepare" }), { size: 18, weight: 700, anchor: "middle" });
        const prep = g.arrow(px, 204, ax, 204, { stroke: "ink", sw: 2, head: 10 });
        const prepT = g.text(mid, 194, say({ zh: "准备 b", en: "prepare b" }), { size: 17, anchor: "middle" });
        const prom = g.arrow(ax, 262, px, 262, { stroke: "ink", sw: 2, head: 10, dash: "8 5" });
        const promT = g.text(mid, 252, say({ zh: "承诺 b，附上接受过的提案", en: "promise b, with its accepted proposal" }), { size: 17, anchor: "middle" });
        const rule1 = g.text(ax + 14, 237, say({ zh: "承诺规则", en: "promise rule" }), { size: 16, weight: 600, tone: "ink2" });
        const divider = g.line(L, 300, R, 300, { stroke: "rule", sw: 1.2 });
        const pick = g.rect(px - 112, 322, 364, 44, { fill: "mark", stroke: "none", sw: 0, r: 8 });
        const pickT = g.text(px - 98, 350, say({ zh: "v：取回复中编号最大的提案的值", en: "v: highest-numbered proposal's value" }), { size: 17 });
        const rule2 = g.text(px + 266, 350, say({ zh: "沿用规则", en: "adoption rule" }), { size: 16, weight: 600, tone: "ink2" });
        const h2 = g.text(mid, 428, say({ zh: "第二阶段：接受", en: "Phase 2: accept" }), { size: 18, weight: 700, anchor: "middle" });
        const acc = g.arrow(px, 474, ax, 474, { stroke: "ink", sw: 2, head: 10 });
        const accT = g.text(mid, 464, say({ zh: "接受 (b, v)", en: "accept (b, v)" }), { size: 17, anchor: "middle" });
        const show = verdict(g, mid - 60, 540, say.lang);
        return (t) => {
          p.rect.show(ramp(t, 0.2, 0.6)); p.text.show(ramp(t, 0.2, 0.6));
          a.rect.show(ramp(t, 0.4, 0.8)); a.text.show(ramp(t, 0.4, 0.8));
          lifeP.show(ramp(t, 0.6, 1)); lifeA.show(ramp(t, 0.6, 1));
          h1.show(ramp(t, 1, 1.4));
          prep.show(t >= 2 ? 1 : 0).draw(ramp(t, 2, 2.8)); prepT.show(ramp(t, 2.4, 2.8));
          prom.show(t >= 5.5 ? 1 : 0).draw(ramp(t, 5.5, 6.3)); promT.show(ramp(t, 5.9, 6.3));
          rule1.show(ramp(t, 7.5, 8));
          divider.show(ramp(t, 11, 11.4)); h2.show(ramp(t, 11, 11.4));
          pick.show(ramp(t, 13, 13.5)); pickT.show(ramp(t, 13, 13.5));
          rule2.show(ramp(t, 15, 15.5));
          acc.show(t >= 18 ? 1 : 0).draw(ramp(t, 18, 18.8)); accT.show(ramp(t, 18.4, 18.8));
          show(say({ zh: "被决定的值：", en: "decided value:" }), "decided", ramp(t, 22.5, 23), "v", "ink");
        };
      },
    },

    // ---- 6. The takeover run, first half ------------------------------------------
    {
      sec: "sec-px-trace",
      head: { zh: "X 已被决定，无人知道", en: "X is decided; no one knows" },
      text: {
        zh: "P1 自己的值是 X，P2 自己的值是 Y，多数是 2 个。P1 取得 A1、A2 的承诺，用自己的值发出 (1, X)。第 7 步，A1、A2 接受：X 被决定。随后 P1 崩溃，它发给 A3 的消息丢失。此刻没有任何进程知道 X 已被决定。",
        en: "P1's own value is X, P2's own value is Y, and a majority is 2. P1 obtains promises from A1 and A2 and issues (1, X) with its own value. At step 7, A1 and A2 accept: X is decided. Then P1 crashes, and its messages to A3 are lost. At this moment no process knows that X has been decided.",
      },
      seconds: 25.5,
      draw(g, say) {
        const v = new RunView(g, say);
        const r = run("takeover");
        return (t) => {
          v.g.show(ramp(t, 0, 0.4));
          const [k, p] = at(t, 1.2, 1.9, 0, 10);
          v.frame(r, k, p);
        };
      },
    },

    // ---- 7. The takeover run, second half -----------------------------------------
    {
      sec: "sec-px-trace",
      head: { zh: "P2 必须沿用 X", en: "P2 must adopt X" },
      text: {
        zh: "P2 选编号 2，回复它的是 A2 和 A3。A2 附上 (1, X)。P2 自己的值是 Y，但必须沿用 X，发出 (2, X)；A2、A3 接受。回复 P2 的是哪两个接受者并不重要：任何两个里都至少有一个接受过提案 1。",
        en: "P2 picks number 2, and A2 and A3 reply. A2 includes (1, X). P2's own value is Y, but it must adopt X, and it issues (2, X); A2 and A3 accept. Which two acceptors reply to P2 does not matter: any two include at least one that has accepted proposal 1.",
      },
      seconds: 25,
      draw(g, say) {
        const v = new RunView(g, say);
        const r = run("takeover");
        return (t) => {
          const [k, p] = at(t, 1, 2, 10, 19);
          v.frame(r, k, p);
        };
      },
    },

    // ---- 8. Without the adoption rule ---------------------------------------------
    {
      sec: "sec-px-trace",
      head: { zh: "去掉沿用规则", en: "Without the adoption rule" },
      text: {
        zh: "同样的消息顺序，前 14 步完全相同。第 15 步，P2 不理会 A2 附上的提案，发出 (2, Y)。A2、A3 承诺过的编号都是 2，于是接受。提案 1 的值是 X，提案 2 的值是 Y，各被多数接受：两个值都被决定。",
        en: "The same order of messages: the first 14 steps are exactly the same. At step 15, P2 ignores the proposal that A2 included and issues (2, Y). A2 and A3 have both promised number 2, so they accept. Proposal 1 has value X and proposal 2 has value Y, and each has been accepted by a majority: both values are decided.",
      },
      seconds: 26,
      draw(g, say) {
        const v = new RunView(g, say);
        const r = run("takeover", { adopt: false });
        return (t) => {
          const [k, p] = at(t, 2, 3.2, 13, 17);
          v.frame(r, k, p, { tag: word(say, "noAdopt") });
        };
      },
    },

    // ---- 9. Without the promise rule ----------------------------------------------
    {
      sec: "sec-px-trace",
      head: { zh: "去掉承诺规则", en: "Without the promise rule" },
      text: {
        zh: "另一次执行：P1 的 (1, X) 在网络中滞留，A2、A3 先承诺了 P2 的编号 2。迟到的 (1, X) 到达，两者不理会，最后 Y 被决定。去掉承诺规则，A2 接受迟到的 (1, X)，X 被决定；随后 A2、A3 又接受 (2, Y)，Y 也被决定。",
        en: "Another run: P1's (1, X) is held up in the network, and A2 and A3 first promise P2's number 2. The late (1, X) arrives, both ignore it, and in the end Y is decided. Without the promise rule, A2 accepts the late (1, X), and X is decided; then A2 and A3 go on to accept (2, Y), and Y is decided as well.",
      },
      seconds: 27,
      draw(g, say) {
        const v = new RunView(g, say);
        const full = run("late"), broken = run("late", { promise: false });
        const swap = 14.2;
        return (t) => {
          v.g.show(1 - 0.85 * window01(t, swap - 0.5, swap + 0.5, 0.5));
          if (t < swap) {
            // From the state where (1, X) is stuck; Y is decided about 2 s before the switch.
            const [k, p] = at(t, 0.6, 1.3, 6, 15);
            v.frame(full, k, p, { tag: word(say, "full"), steps: false });
          } else {
            // The tag marks the switch to the broken run; the heading names it after that.
            const [k, p] = at(t, swap + 0.8, 1.9, 11, 15);
            v.frame(broken, k, p, { tag: word(say, "noPromise2"), tagOn: 1 - ramp(t, swap + 3.4, swap + 3.8), steps: false });
          }
        };
      },
    },

    // ---- 10. Duelling proposers ---------------------------------------------------
    {
      sec: "sec-px-liveness",
      head: { zh: "相互打断的提议者", en: "Dueling proposers" },
      text: {
        zh: "安全性是无条件的，活性不是。(1, X) 到达之前，P2 的准备请求 2 先到，A1、A2 不理会 (1, X)。P1 换编号 3 重新开始，又打断了 P2，如此往复。消息一条也没有丢，却没有任何提案被接受。",
        en: "The safety of Paxos is unconditional; its liveness is not. Before (1, X) arrives, P2's prepare request 2 arrives first, and A1 and A2 ignore (1, X). P1 picks number 3 and starts again, interrupting P2 in turn, and so on. Not one message is lost, yet no proposal is accepted.",
      },
      seconds: 23.5,
      draw(g, say) {
        const v = new RunView(g, say);
        const r = run("duel");
        return (t) => {
          const [k, p] = at(t, 1, 0.78, 0, 25);
          v.frame(r, k, p, { count: true });
        };
      },
    },

    // ---- 11. What Paxos does not promise ------------------------------------------
    {
      sec: "sec-px-limits",
      head: { zh: "保证的和不保证的", en: "What is and is not guaranteed" },
      text: {
        zh: "进程不说谎时，无论网络多么不可靠，被决定的值至多一个。Paxos 不保证活性，也不问值的好坏：前面两次执行，一次决定了 X，一次决定了 Y，起决定作用的是消息到达的先后。",
        en: "When processes do not lie, at most one value is decided, however unreliable the network. Paxos does not guarantee liveness and is indifferent to how good the value is: of the two runs above, one decided X and the other Y, and the order in which messages arrived decided between them.",
      },
      seconds: 23.5,
      draw(g, say) {
        const cw = 350;
        const card = (x: number, title: string, items: string[]) => {
          const cg = g.group();
          cg.rect(x, 84, cw, 236, { fill: "paper", stroke: "rule", sw: 1.6, r: 10 });
          cg.text(x + 22, 124, title, { size: 20, weight: 700 });
          const rows = items.map((s, i) => {
            const rg = cg.group();
            rg.circle(x + 28, 166 + i * 44, 4, { fill: "ink2" });
            rg.text(x + 44, 172 + i * 44, s, { size: 18 });
            return rg;
          });
          return { cg, rows };
        };
        const yes = card(L, say({ zh: "保证的", en: "Guaranteed" }), [say({ zh: "被决定的值至多一个", en: "at most one value is decided" }), say({ zh: "它是某个提议者自己的值", en: "some proposer's own value" }), say({ zh: "不依赖任何时序假设", en: "no timing assumption" })]);
        const no = card(R - cw, say({ zh: "不保证的", en: "Not guaranteed" }), [say({ zh: "最终做出决定（活性）", en: "reaching a decision (liveness)" }), say({ zh: "值的好坏", en: "how good the value is" })]);
        const outcome = (x: number, name: string, v: string) => {
          const og = g.group();
          og.rect(x, 380, cw, 120, { fill: "panel", stroke: "rule", sw: 1.4, r: 10 });
          og.text(x + 22, 418, name, { size: 18, tone: "ink2" });
          const c = og.chip(x + 22, 438, v, toneOf(v), 36);
          og.text(x + 74, 464, word(say, "decided", { v }), { size: 19, weight: 700 });
          return { og, c };
        };
        const a = outcome(L, say({ zh: "崩溃后接手", en: "Takeover after a crash" }), "X");
        const b = outcome(R - cw, say({ zh: "迟到的消息", en: "A late message" }), "Y");
        return (t) => {
          yes.cg.show(ramp(t, 0.3, 0.8));
          yes.rows.forEach((r, i) => r.show(stagger(t, 1.5, 2.2, i)));
          no.cg.show(ramp(t, 8, 8.5));
          no.rows.forEach((r, i) => r.show(stagger(t, 8.6, 1.4, i)));
          a.og.show(ramp(t, 12, 12.5)); a.c.ring("decided", ramp(t, 12.6, 13));
          b.og.show(ramp(t, 14, 14.5)); b.c.ring("decided", ramp(t, 14.6, 15));
        };
      },
    },
  ],
  takeaways: [
    { zh: "一个提案被多数接受者接受，它的值就被决定，此后编号更大的提案都带这个值。", en: "A proposal accepted by a majority of acceptors is decided, and every higher-numbered proposal carries its value." },
    { zh: "两个多数派必有公共成员，后来的提议者因此一定会收到接受过先前提案的接受者的回复。", en: "Two majorities share a member, so a later proposer always hears from an acceptor that accepted the earlier proposal." },
    { zh: "去掉沿用规则或承诺规则，同样的消息顺序会决定出两个值。", en: "Without the adoption rule or the promise rule, the same order of messages decides two values." },
    { zh: "安全性是无条件的，活性不是。", en: "Safety is unconditional; liveness is not." },
  ],
});
