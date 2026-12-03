// The Byzantine generals with three or four generals (src/sim/bz-generals.ts).
// The commander on top; under him one column per lieutenant, listing what that
// lieutenant received and, for a loyal one, the order it obeys. A traitor's
// messages have a dashed frame in the fault color and change on a click (A, R, nothing). The
// verdict under the columns says whether IC1 and IC2 hold in this run.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { cross, FAULT_DASH } from "./lib/marks.ts";
import { COMMANDER, allPatterns, runPattern, traitorSlots, type Protocol, type Run, type Sent, type V } from "../sim/bz-generals.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    commander: "指挥官", lt: "副官 {i}", ltShort: "副官 {i}", traitor: "叛徒",
    order: "下令：{v}", cmdLies: "可以对每位副官说不同的话",
    A: "进攻", R: "撤退", none: "无消息",
    fromC: "指挥官：{v}", fromCShort: "指挥官：{v}", fromL: "副官 {j}：{v}", toL: "对 {j} 说：{v}",
    decide: "决定：{v}", notCounted: "叛徒的决定不计",
    w_major: "多数是{v}", w_tie: "没有多数，默认撤退", w_obey: "照指挥官的话", w_obeyNone: "没收到，默认撤退",
    w_one: "只有一个命令", w_two: "两个命令，默认撤退", w_zero: "没有命令，默认撤退",
    d_said: "{who}说{v}", d_none: "{who}没有消息", d_bad: "（签名不符，丢弃）",
    ic1ok: "IC1 成立：忠诚的副官都{v}。", ic1bad: "IC1 不成立：{list}。",
    ic2ok: "IC2 成立：都服从了忠诚的指挥官。", ic2bad: "IC2 不成立：指挥官忠诚，下令{v}，{who}却{w}。", ic2na: "IC2 不作要求：指挥官是叛徒。",
    legend: "虚线框是叛徒发出的消息，点击它或按“叛徒换一种说法”可以改。", legendSm: "划掉的消息签名对不上，被丢弃。",
    proto_om: "口头消息，OM(1)", proto_norelay: "口头消息，副官不转述", proto_sm: "签名消息，SM(1)",
    noTraitor: "没有叛徒", isTraitor: "{who}是叛徒",
    held: "{who}收到{list}，决定{v}（{why}）。",
    describe: "{n} 位将军，{proto}，{traitor}。{cmd}{each}{ic1}{ic2}",
    cmdLoyal: "指挥官下令{v}。", cmdTraitor: "指挥官{list}。", cmdItem: "对副官 {i} 说{v}",
    cmdName: "指挥官", ic1one: "IC1 自然成立：忠诚的副官只有一位。",
  },
  en: {
    commander: "Commander", lt: "Lieutenant {i}", ltShort: "L{i}", traitor: "traitor",
    order: "orders: {v}", cmdLies: "may tell each lieutenant something different",
    A: "attack", R: "retreat", none: "nothing",
    fromC: "commander: {v}", fromCShort: "cmdr: {v}", fromL: "L{j}: {v}", toL: "to L{j}: {v}",
    decide: "obeys: {v}", notCounted: "a traitor's choice does not count",
    w_major: "majority: {v}", w_tie: "no majority: retreat by default", w_obey: "as the commander said", w_obeyNone: "nothing came: retreat by default",
    w_one: "one order", w_two: "two orders: retreat by default", w_zero: "no order: retreat by default",
    d_said: "{who} says {v}", d_none: "nothing from {who}", d_bad: " (bad signature, discarded)",
    ic1ok: "IC1 holds: every loyal lieutenant will {v}.", ic1bad: "IC1 fails: {list}.",
    ic2ok: "IC2 holds: all obey the loyal commander.", ic2bad: "IC2 fails: the commander is loyal and orders {v}, but {who} will {w}.", ic2na: "IC2 does not apply: the commander is a traitor.",
    legend: "A dashed frame marks a traitor's message; click it, or press \"Next lie\", to change it.", legendSm: "A struck-out message has a signature that does not match and is discarded.",
    proto_om: "oral messages, OM(1)", proto_norelay: "oral messages, lieutenants do not relay", proto_sm: "signed messages, SM(1)",
    noTraitor: "no traitor", isTraitor: "{who} is a traitor",
    held: "{who} received {list}, and will {v} ({why}). ",
    describe: "{n} generals, {proto}, {traitor}. {cmd}{each}{ic1} {ic2}",
    cmdLoyal: "The commander orders {v}. ", cmdTraitor: "The commander tells {list}. ", cmdItem: "L{i} {v}",
    cmdName: "the commander", ic1one: "IC1 holds trivially: there is only one loyal lieutenant.",
  },
};

const params = {
  n: {
    kind: "choice", label: { en: "Generals", zh: "将军人数" }, default: 3, control: "buttons",
    options: [{ value: 3, label: { en: "3", zh: "3" } }, { value: 4, label: { en: "4", zh: "4" } }],
  },
  protocol: {
    kind: "choice", label: { en: "Messages", zh: "消息" }, default: "om", control: "buttons",
    options: [
      { value: "om", label: { en: "oral, OM(1)", zh: "口头，OM(1)" } },
      { value: "norelay", label: { en: "no relay", zh: "不转述" } },
      { value: "sm", label: { en: "signed, SM(1)", zh: "签名，SM(1)" } },
    ],
  },
  traitor: {
    kind: "choice", label: { en: "Traitor", zh: "叛徒" }, default: "2", control: "buttons",
    options: [
      { value: "none", label: { en: "none", zh: "无" } },
      { value: "0", label: { en: "commander", zh: "指挥官" } },
      { value: "1", label: { en: "L1", zh: "副官 1" } },
      { value: "2", label: { en: "L2", zh: "副官 2" } },
      { value: "3", label: { en: "L3", zh: "副官 3" } },
    ],
  },
  order: {
    kind: "choice", label: { en: "Loyal commander's order", zh: "忠诚的指挥官下令" }, default: "A", control: "buttons",
    options: [{ value: "A", label: { en: "attack", zh: "进攻" } }, { value: "R", label: { en: "retreat", zh: "撤退" } }],
  },
  // What the traitor sends, one character per message in the order of the
  // recipients: A, R, or - for nothing (src/sim/bz-generals.ts, patternLie).
  lie: {
    kind: "data", label: { en: "The traitor's messages", zh: "叛徒发出的消息" }, default: "R",
    validate: (v: string) => (/^[AR-]{0,3}$/.test(v) ? undefined : "A, R or - per message, at most 3"),
  },
} as const;

type P = { n: number; protocol: string; traitor: string; order: string; lie: string };

const traitorOf = (p: P): number | null => (p.traitor === "none" ? null : Number(p.traitor));
const slotsOf = (p: P) => { const t = traitorOf(p); return t === null ? [] : traitorSlots(p.n, t, p.protocol as Protocol); };

// The traitor's first lie when it is chosen: a commander gives the lieutenants
// different orders; a lieutenant reports the opposite of what it received.
function defaultLie(p: P): string {
  const t = traitorOf(p);
  const k = slotsOf(p).length;
  if (t === null || k === 0) return "";
  if (t === COMMANDER) return p.n === 3 ? "AR" : "ARR";
  return (p.order === "A" ? "R" : "A").repeat(k);
}

function clampP(p: P): P {
  const t = traitorOf(p);
  const q = { ...p, traitor: t !== null && t >= p.n ? "none" : p.traitor };
  const k = slotsOf(q).length;
  const lie = q.lie.length === k ? q.lie : (q.lie + defaultLie(q)).slice(0, k).padEnd(k, "-");
  return { ...q, lie };
}

const runOf = (p: P): Run => runPattern(p.protocol as Protocol, p.n, traitorOf(p), p.order as V, p.lie);

const vName = (v: Sent, L: typeof labels.zh) => (v === "A" ? L.A : v === "R" ? L.R : L.none);
const vColor = (v: Sent) => (v === "A" ? R.a : v === "R" ? R.b : C.ink3);

interface Row { text: string; who: string; value: Sent; slot: number | null; rejected: boolean; fromTraitor: boolean }

// A space between a digit and a Chinese character, as in the running text.
const spaced = (s: string, lang: Lang) => (lang === "zh" ? s.replace(/(\d)([\u4e00-\u9fff])/g, "$1 $2").replace(/([\u4e00-\u9fff])(\d)/g, "$1 $2") : s);

// What each lieutenant's column lists.
function columns(p: P, r: Run, L: typeof labels.zh) {
  const t = traitorOf(p);
  const lts = Array.from({ length: p.n - 1 }, (_, i) => i + 1);
  const slots = slotsOf(p);
  return lts.map((i) => {
    const rows: Row[] = [];
    const c = r.msgs.find((m) => m.round === 1 && m.to === i)!;
    rows.push({ text: tpl(L.fromC, { v: vName(c.value, L) }), who: L.commander, value: c.value, slot: t === COMMANDER ? slots.indexOf(i) : null, rejected: false, fromTraitor: t === COMMANDER });
    if (p.protocol !== "norelay") {
      if (i === t) {
        for (const j of lts) if (j !== i) {
          const k = slots.indexOf(j);
          const ch = p.lie[k];
          const v: Sent = ch === "A" || ch === "R" ? ch : null;
          const own = c.value;
          rows.push({ text: tpl(L.toL, { j, v: vName(v, L) }), who: tpl(L.lt, { i: j }), value: v, slot: k, rejected: p.protocol === "sm" && v !== null && v !== own, fromTraitor: true });
        }
      } else {
        for (const j of lts) if (j !== i) {
          const m = r.msgs.find((x) => x.round === 2 && x.from === j && x.to === i);
          const v = m ? m.value : null;
          rows.push({ text: tpl(L.fromL, { j, v: vName(v, L) }), who: tpl(L.lt, { i: j }), value: v, slot: j === t ? slots.indexOf(i) : null, rejected: !!m?.rejected, fromTraitor: j === t });
        }
      }
    }
    const held = r.held.find((h) => h.general === i) ?? null;
    return { i, traitor: i === t, rows, held };
  });
}

function why(p: P, rows: Row[], obeys: V, L: typeof labels.zh): string {
  if (p.protocol === "norelay") return rows[0].value === null ? L.w_obeyNone : L.w_obey;
  if (p.protocol === "sm") {
    const set = new Set(rows.filter((x) => !x.rejected && x.value !== null).map((x) => x.value));
    return set.size === 1 ? L.w_one : set.size === 0 ? L.w_zero : L.w_two;
  }
  const vals = rows.map((x) => x.value ?? "R");
  const a = vals.filter((v) => v === "A").length;
  if (2 * a > vals.length || 2 * (vals.length - a) > vals.length) return tpl(L.w_major, { v: vName(obeys, L) });
  return L.w_tie;
}

function verdicts(p: P, r: Run, lang: Lang): { ic1: string; ic2: string; bad1: boolean; bad2: boolean } {
  const L = labels[lang];
  const ltName = (i: number) => tpl(L.lt, { i });
  const sep = lang === "zh" ? "，" : ", ";
  const ic1 = r.held.length === 1 ? L.ic1one : r.ic1
    ? tpl(L.ic1ok, { v: vName(r.held[0]?.obeys ?? "R", L) })
    : tpl(L.ic1bad, { list: r.held.map((h) => `${ltName(h.general)}${lang === "zh" ? "" : " will "}${vName(h.obeys, L)}`).join(sep) });
  let ic2: string;
  if (r.ic2 === null) ic2 = L.ic2na;
  else if (r.ic2) ic2 = L.ic2ok;
  else {
    const off = r.held.filter((h) => h.obeys !== r.order);
    ic2 = tpl(L.ic2bad, { v: vName(r.order, L), who: off.map((h) => ltName(h.general)).join(lang === "zh" ? "和" : " and "), w: vName(off[0].obeys, L) });
  }
  return { ic1: spaced(ic1, lang), ic2: spaced(ic2, lang), bad1: !r.ic1, bad2: r.ic2 === false };
}

function describe(st: State<P>, lang: Lang): string {
  const p = clampP(st.p);
  const L = labels[lang];
  const r = runOf(p);
  const t = traitorOf(p);
  const proto = L[`proto_${p.protocol}` as "proto_om"];
  const traitor = t === null ? L.noTraitor : tpl(L.isTraitor, { who: t === COMMANDER ? L.cmdName : tpl(L.lt, { i: t }) });
  const sep = lang === "zh" ? "、" : ", ";
  const cmd = t === COMMANDER
    ? tpl(L.cmdTraitor, { list: r.msgs.filter((m) => m.round === 1).map((m) => tpl(L.cmdItem, { i: m.to, v: vName(m.value, L) })).join(lang === "zh" ? "，" : ", ") })
    : tpl(L.cmdLoyal, { v: vName(r.order, L) });
  const each = columns(p, r, L).filter((c) => c.held).map((c) => tpl(L.held, {
    who: tpl(L.lt, { i: c.i }),
    list: c.rows.map((x) => tpl(x.value === null ? L.d_none : L.d_said, { who: x.who, v: vName(x.value, L) }) + (x.rejected ? L.d_bad : "")).join(sep),
    why: why(p, c.rows, c.held!.obeys, L),
    v: vName(c.held!.obeys, L),
  })).join("");
  const v = verdicts(p, r, lang);
  return spaced(tpl(L.describe, { n: p.n, proto, traitor, cmd, each, ic1: v.ic1, ic2: v.ic2 }), lang);
}

function render(st: State<P>, lang: Lang): string {
  const p = clampP(st.p);
  const L = labels[lang];
  const r = runOf(p);
  const t = traitorOf(p);
  const W = st.w, narrow = W < 480;
  const pad = narrow ? 6 : 16;
  const out: string[] = [];

  // The commander.
  const bw = Math.min(W - 2 * pad, 280), bx = (W - bw) / 2, by = 8, bh = 46;
  const ct = t === COMMANDER;
  out.push(el("rect", { x: bx, y: by, width: bw, height: bh, rx: 8, fill: C.panel, stroke: ct ? R.fault : C.ink2, "stroke-width": ct ? 1.8 : 1.2, "stroke-dasharray": ct ? FAULT_DASH : undefined }));
  if (ct) out.push(cross(bx + bw - 13, by + 13, 4.5));
  out.push(text(W / 2, by + 19, ct ? `${L.commander} · ${L.traitor}` : L.commander, { "font-size": TYPE.label, "text-anchor": "middle", class: "fig-t-strong", fill: ct ? R.fault : C.ink }));
  out.push(text(W / 2, by + 37, ct ? L.cmdLies : tpl(L.order, { v: vName(r.order, L) }), { "font-size": TYPE.body, "text-anchor": "middle", fill: ct ? C.ink2 : vColor(r.order), class: ct ? "" : "fig-t-strong" }));

  // One column per lieutenant.
  const cols = columns(p, r, L);
  const k = cols.length;
  const colW = (W - 2 * pad) / k;
  const cx = (j: number) => pad + colW * (j + 0.5);
  const chipW = Math.min(colW - (narrow ? 8 : 14), 150);
  const hy = by + bh + 34; // header baseline
  const rowH = 30;
  const fs = narrow && k === 3 ? TYPE.small : TYPE.body;
  for (let j = 0; j < k; j++) {
    out.push(el("line", { x1: W / 2, y1: by + bh, x2: cx(j), y2: hy - 16, stroke: C.ink3, "stroke-width": 1 }));
  }
  let low = 0; // the lowest baseline of the decisions and their reasons
  cols.forEach((c, j) => {
    const x = cx(j);
    // Three columns at phone width leave no room for "Lieutenant 3 · traitor".
    const name = tpl(narrow && k === 3 ? L.ltShort : L.lt, { i: c.i });
    const head = c.traitor ? `${name} · ${L.traitor}` : name;
    out.push(text(x, hy, head, { "font-size": TYPE.label, "text-anchor": "middle", class: "fig-t-strong", fill: c.traitor ? R.fault : C.ink }));
    if (c.traitor) {
      const hw = labelWidth(head, 7, 13) + 14;
      out.push(el("rect", { x: x - hw / 2, y: hy - 16, width: hw, height: 22, rx: 5, fill: "none", stroke: R.fault, "stroke-width": 1.4, "stroke-dasharray": FAULT_DASH }));
      // The cross sits on the frame's corner, so a narrow column keeps its width.
      out.push(el("circle", { cx: x + hw / 2, cy: hy - 16, r: 5.5, fill: C.paper }), cross(x + hw / 2, hy - 16, 3.5));
    }
    c.rows.forEach((row, ri) => {
      const y = hy + 14 + ri * rowH;
      const parts: string[] = [];
      parts.push(el("rect", { x: x - chipW / 2, y, width: chipW, height: 22, rx: 11, fill: C.paper, stroke: vColor(row.value), "stroke-width": 1.4, "stroke-dasharray": row.value === null ? "2 3" : undefined }));
      if (row.fromTraitor) parts.push(el("rect", { x: x - chipW / 2 - 3, y: y - 3, width: chipW + 6, height: 28, rx: 13, fill: "none", stroke: R.fault, "stroke-width": 1.4, "stroke-dasharray": FAULT_DASH }));
      const chipText = narrow && k === 3 && row.who === L.commander ? tpl(L.fromCShort, { v: vName(row.value, L) }) : row.text;
      parts.push(text(x, y + 15, chipText, { "font-size": fs, "text-anchor": "middle", fill: vColor(row.value), class: row.value ? "fig-t-strong" : "" }));
      if (row.rejected) {
        parts.push(el("line", { x1: x - chipW / 2 + 8, x2: x + chipW / 2 - 8, y1: y + 11, y2: y + 11, stroke: R.fault, "stroke-width": 1.6, "stroke-dasharray": FAULT_DASH }));
        parts.push(cross(x + chipW / 2 - 9, y + 5, 3.2));
      }
      out.push(row.slot !== null && row.slot >= 0 ? g({ "data-fig-hit": `s${row.slot}`, style: "cursor:pointer" }, ...parts) : parts.join(""));
    });
    // The decision, for a loyal lieutenant.
    const yd = hy + 14 + (p.n - 1) * rowH + 6;
    if (c.held) {
      const v = c.held.obeys;
      const why0 = why(p, c.rows, v, L);
      out.push(el("rect", { x: x - chipW / 2, y: yd, width: chipW, height: 24, rx: 6, fill: R.decidedFill, stroke: R.decided, "stroke-width": 1.8 }));
      out.push(text(x, yd + 16, tpl(L.decide, { v: vName(v, L) }), { "font-size": fs, "text-anchor": "middle", fill: vColor(v), class: "fig-t-strong" }));
      wrapText(why0, chipW + 6, TYPE.small).forEach((ln, li) => { out.push(text(x, yd + 40 + li * 14, ln, { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink2 })); low = Math.max(low, yd + 40 + li * 14); });
    } else {
      wrapText(L.notCounted, chipW + 6, TYPE.small).forEach((ln, li) => { out.push(text(x, yd + 16 + li * 14, ln, { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink3 })); low = Math.max(low, yd + 16 + li * 14); });
    }
  });

  // The verdict and the legend follow the columns.
  let y = low + 24;
  const v = verdicts(p, r, lang);
  const tw = W - 2 * pad;
  for (const [line, bad] of [[v.ic1, v.bad1], [v.ic2, v.bad2]] as Array<[string, boolean]>) {
    const lines = wrapText(line, tw - (bad ? 14 : 0), TYPE.body);
    lines.forEach((ln, li) => {
      if (bad && li === 0) out.push(cross(pad + 4, y - 4, 4));
      out.push(text(pad + (bad ? 14 : 0), y, ln, { "font-size": TYPE.body, fill: bad ? R.fault : C.ink, class: bad ? "fig-t-strong" : "" }));
      y += 18;
    });
  }
  if (t !== null && slotsOf(p).length > 0) {
    const legend = p.protocol === "sm" ? `${L.legend}${lang === "zh" ? "" : " "}${L.legendSm}` : L.legend;
    y += 4;
    for (const ln of wrapText(legend, tw, TYPE.small)) { out.push(text(pad, y, ln, { "font-size": TYPE.small, fill: C.ink2 })); y += 15; }
  }
  const minH = hy + 14 + (p.n - 1) * rowH + 6 + 24 + 50 + 4 * 18 + 2 * 15;
  return svg(W, Math.max(y, minH), describe(st, lang), ...out);
}

function cycle(ch: string): string {
  return ch === "A" ? "R" : ch === "R" ? "-" : "A";
}

export default defineFigure({
  name: "bz-generals",
  title: { en: "The Byzantine generals with three or four generals", zh: "三位或四位将军中有一个叛徒" },
  labels,
  params,
  update: (p, key) => {
    const q = p as P;
    if (key === "lie") return clampP(q);
    // Lieutenant 3 exists only among four generals: choosing it brings in the
    // fourth general, and going back to three hands the part to lieutenant 2.
    const t = traitorOf(q);
    const fixed = t !== null && t >= q.n
      ? (key === "traitor" ? { ...q, n: t + 1 } : { ...q, traitor: String(q.n - 1) })
      : q;
    return clampP({ ...fixed, lie: defaultLie(fixed) });
  },
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  pointer(p, e) {
    if (e.phase !== "click" || !e.target || e.target[0] !== "s") return null;
    const q = clampP(p as P);
    const k = Number(e.target.slice(1));
    if (!(k >= 0 && k < q.lie.length)) return null;
    return { ...q, lie: q.lie.slice(0, k) + cycle(q.lie[k]) + q.lie.slice(k + 1) };
  },
  actions: [
    {
      label: { en: "Next lie", zh: "叛徒换一种说法" },
      enabled: (p) => slotsOf(clampP(p as P)).length > 0,
      run: (p) => {
        const q = clampP(p as P);
        const all = allPatterns(q.lie.length);
        return { ...q, lie: all[(all.indexOf(q.lie) + 1) % all.length] };
      },
    },
  ],
  hint: { en: "Click a message in a dashed frame to change what the traitor says, or press \"Next lie\".", zh: "点击虚线框里的消息，改变叛徒说的话；也可以按“叛徒换一种说法”。" },
  snapshots: {
    // The other run of the argument: the commander is the traitor and L2 is loyal.
    commander: (p) => ({ ...p, traitor: "0", lie: "AR" }),
    // The mirror run: the commander orders R, the traitor L1 tells L2 that it was A.
    mirror: (p) => ({ ...p, traitor: "1", order: "R", lie: "A" }),
    // Without relaying, a traitorous commander splits the lieutenants.
    norelay: (p) => ({ ...p, protocol: "norelay", traitor: "0", lie: "AR" }),
    // Four generals, the traitor the last lieutenant.
    four: (p) => ({ ...p, n: 4, traitor: "3", lie: "RR" }),
    // Four generals, the traitor the commander.
    fourCommander: (p) => ({ ...p, n: 4, traitor: "0", lie: "ARR" }),
    // Signed messages: L2's forged report is discarded.
    signed: (p) => ({ ...p, protocol: "sm" }),
    // Signed messages, the commander the traitor: both lieutenants see two signed orders.
    signedCommander: (p) => ({ ...p, protocol: "sm", traitor: "0", lie: "AR" }),
  },
});
