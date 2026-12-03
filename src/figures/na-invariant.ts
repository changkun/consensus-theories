// An invariant that holds at each replica and breaks under merge. Two replicas, A and
// B, each check the invariant before they act; a third panel shows their merge. Two
// invariants: a balance that must not go below zero, kept in a PN-Counter (the
// non-negative counter of Shapiro et al.'s report, and the threshold invariant of
// Bailis et al.), and unique record IDs (Bailis et al.'s {Stan:5} and {Mary:5}; here
// the IDs start at 1). Three rules decide when a replica may act: on its own copy
// alone; only within its own share (the per-replica credit, or a per-replica part of
// the ID namespace); or after exchanging states with the other replica, which is
// coordination and is counted. The reader withdraws, deposits or inserts at either
// replica and merges in either order; changing the rule replays the same steps under
// it. The figure opens on the report's counterexample before any merge: two replicas
// at 1 each withdraw, each is left at 0, and the third panel shows that their merge
// is -1. Every state comes from src/sim/crdt.ts.
//
// Marks: each panel ends in a verdict pill from lib/marks.ts, neutral when the
// invariant holds and, when a merge breaks it, the frame of a failed check (ink,
// in the shared mark dash) with a magenta cross, always with a word; records
// whose IDs clash get the same frame and cross. Nothing here is a fault: every
// record was written by the rules.
// Magenta frames the selected replica and the entries the last step changed.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { R } from "./lib/roles.ts";
import { failCross, failFrame, failVerdict } from "./lib/marks.ts";
import {
  BALANCE_SETUP, NAMES, NONNEG, clashes, idMerge, idsUnique, parse, pnMerge, pnValue, replayBalance, replayIds,
  type PNCounter, type Rule,
} from "../sim/crdt.ts";

type Lang = "en" | "zh";
const labels = {
  zh: {
    replica: "副本 {r}", merged: "合并后：A ⊔ B", balance: "余额", ok: "满足", bad: "不满足",
    invB: "余额不小于 0", invI: "编号互不相同", log: "操作记录", none: "还没有记录",
    dep: "{r}：存入 1", wd: "{r}：取出 1，{why}，{res}", ins: "{r}：插入 {rec}", merge: "{r} 并入 {s} 的状态",
    insFail: "{r}：没有更多的名字可插入", allowed: "允许", refused: "拒绝",
    seenLocal: "本地余额 {v}", seenOwn: "自己存入减取出 {v}", seenSync: "同步后余额 {v}",
    syncs: "同步次数（每次都要等对方回答）：{k}", stop: "。", lead: "", earlier: "（前 {k} 步略）",
    sum: "{rule}。A：{what}；B：{what2}；合并后：{merged}。",
    whatB: "余额 {v}", whatI: "{v}",
    mergedOk: "{v}，不变量成立", mergedBad: "{v}，不变量被破坏",
    guards: "每一次取出，执行它的副本的检查都通过了。", refusedN: "有 {k} 次取出被拒绝。",
    noRec: "无", list: "、", colon: "：",
    ruleLocal: "规则：各自检查本地副本", ruleOwn: "规则：各自只动自己的份额", ruleSync: "规则：先同步再操作",
  },
  en: {
    replica: "Replica {r}", merged: "Merged: A ⊔ B", balance: "balance", ok: "holds", bad: "broken",
    invB: "balance ≥ 0", invI: "IDs unique", log: "Log", none: "no records yet",
    dep: "{r}: deposit 1", wd: "{r}: withdraw 1, {why}, {res}", ins: "{r}: insert {rec}", merge: "{r} merges {s}'s state",
    insFail: "{r}: no more names to insert", allowed: "allowed", refused: "refused",
    seenLocal: "local balance {v}", seenOwn: "own deposits less withdrawals {v}", seenSync: "balance after syncing {v}",
    syncs: "Syncs (each waits for the other replica): {k}",
    stop: ".", lead: " ", earlier: "({k} earlier steps not shown)",
    sum: "{rule}. A has {what}, B has {what2}; merged, {merged}.",
    whatB: "balance {v}", whatI: "records {v}",
    mergedOk: "{v}, and the invariant holds", mergedBad: "{v}, and the invariant is broken",
    guards: " Each withdrawal passed the check of the replica that made it.", refusedN: " Withdrawals refused: {k}.",
    noRec: "none", list: ", ", colon: ": ",
    ruleLocal: "Rule: each replica checks its own copy", ruleOwn: "Rule: each replica acts only within its own share", ruleSync: "Rule: sync before acting",
  },
};
type L = typeof labels.zh;
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));

const DEFAULTS: Record<string, string> = {
  balance: `${NONNEG.setup} ${NONNEG.concurrent}`,
  ids: "A+ B+",
};

const params = {
  scenario: {
    kind: "choice", label: { en: "Invariant", zh: "不变量" }, default: "balance", control: "buttons",
    options: [
      { value: "balance", label: { en: "balance not below 0", zh: "余额不为负" } },
      { value: "ids", label: { en: "unique IDs", zh: "编号唯一" } },
    ],
  },
  rule: {
    kind: "choice", label: { en: "When a replica may act", zh: "副本何时可以操作" }, default: "local", control: "buttons",
    options: [
      { value: "local", label: { en: "its own copy allows it", zh: "本地副本允许" } },
      { value: "own", label: { en: "within its own share", zh: "只动自己的份额" } },
      { value: "sync", label: { en: "after syncing", zh: "先同步" } },
    ],
  },
  at: { kind: "choice", label: { en: "Replica", zh: "副本" }, default: "A", control: "buttons", options: [{ value: "A", label: { en: "A", zh: "A" } }, { value: "B", label: { en: "B", zh: "B" } }] },
  log: {
    kind: "data", label: { en: "Steps so far", zh: "已做的操作" }, default: DEFAULTS.balance,
    validate: (v: string) => (parse(v).every((t) => /^[AB](?:[+-]|<[AB])$/.test(t)) ? undefined : "expected steps like A+, B- or A<B"),
  },
} as const;

type P = { scenario: string; rule: string; at: string; log: string };
const rule = (p: P) => p.rule as Rule;

interface View {
  states: Array<PNCounter | string[]>;
  merged: PNCounter | string[];
  lines: string[];
  syncs: number;
  ok: boolean[]; // A, B, merged
  refusedN: number;
  changed: Set<string>;
}

function showNum(v: number) { return v < 0 ? `−${-v}` : String(v); }

function view(p: P, L: L): View {
  const toks = parse(p.log);
  if (p.scenario === "balance") {
    const f = replayBalance(2, rule(p), p.log);
    const prev = toks.length ? replayBalance(2, rule(p), toks.slice(0, -1).join(" ")).states : f.states;
    const merged = pnMerge(f.states[0], f.states[1]);
    const lines = f.steps.map((s) => {
      const r = s.tok[0];
      if (s.tok[1] === "<") return fill(L.merge, { r, s: s.tok[2] });
      if (s.tok[1] === "+") return fill(L.dep, { r });
      const why = fill(rule(p) === "local" ? L.seenLocal : rule(p) === "own" ? L.seenOwn : L.seenSync, { v: showNum(s.seen ?? 0) });
      return fill(L.wd, { r, why, res: s.ok ? L.allowed : L.refused });
    });
    // The "own" rule's number is the replica's own deposits less withdrawals, before the step.
    if (rule(p) === "own") {
      f.steps.forEach((s, k) => {
        if (s.tok[1] !== "-") return;
        const i = NAMES.indexOf(s.tok[0] as "A");
        const st = replayBalance(2, "own", toks.slice(0, k).join(" ")).states[i];
        lines[k] = fill(L.wd, { r: s.tok[0], why: fill(L.seenOwn, { v: showNum(st.P[i] - st.N[i]) }), res: s.ok ? L.allowed : L.refused });
      });
    }
    const changed = new Set<string>();
    f.states.forEach((st, i) => (["P", "N"] as const).forEach((row) => st[row].forEach((v, k) => { if (v !== prev[i][row][k]) changed.add(`${NAMES[i]}${row}${k}`); })));
    return {
      states: f.states, merged, lines, syncs: f.syncs,
      ok: [...f.states.map((s) => pnValue(s) >= 0), pnValue(merged) >= 0],
      refusedN: f.steps.filter((s) => s.tok[1] === "-" && !s.ok).length,
      changed,
    };
  }
  const f = replayIds(2, rule(p), p.log);
  const prev = toks.length ? replayIds(2, rule(p), toks.slice(0, -1).join(" ")).states : f.states;
  const merged = idMerge(f.states[0], f.states[1]);
  const lines = f.steps.map((s) => {
    const r = s.tok[0];
    if (s.tok[1] === "<") return fill(L.merge, { r, s: s.tok[2] });
    return s.ok ? fill(L.ins, { r, rec: s.rec! }) : fill(L.insFail, { r });
  });
  const changed = new Set<string>();
  f.states.forEach((st, i) => st.forEach((rec) => { if (!prev[i].includes(rec)) changed.add(`${NAMES[i]}:${rec}`); }));
  return { states: f.states, merged, lines, syncs: f.syncs, ok: [...f.states.map(idsUnique), idsUnique(merged)], refusedN: 0, changed };
}

function describe(st: State<P>, lang: Lang): string {
  const L = labels[lang] as L;
  const p = st.p;
  const v = view(p, L);
  const show = (s: PNCounter | string[]) => p.scenario === "balance" ? fill(L.whatB, { v: showNum(pnValue(s as PNCounter)) }) : fill(L.whatI, { v: (s as string[]).length ? (s as string[]).join(L.list) : L.noRec });
  const mergedText = fill(v.ok[2] ? L.mergedOk : L.mergedBad, { v: p.scenario === "balance" ? showNum(pnValue(v.merged as PNCounter)) : ((v.merged as string[]).join(L.list) || L.noRec) });
  let s = fill(L.sum, { rule: rule(p) === "local" ? L.ruleLocal : rule(p) === "own" ? L.ruleOwn : L.ruleSync, what: show(v.states[0]), what2: show(v.states[1]), merged: mergedText });
  if (p.scenario === "balance") {
    const wds = parse(p.log).filter((t) => t[1] === "-").length;
    if (wds && v.refusedN === 0) s += L.guards;
    if (v.refusedN) s += fill(L.refusedN, { k: v.refusedN });
  }
  if (v.syncs) s += L.lead + fill(L.syncs, { k: v.syncs }) + L.stop;
  return s;
}

function panel(p: P, L: L, title: string, key: string, s: PNCounter | string[], ok: boolean, changed: Set<string>, x: number, y: number, w: number, h: number): string[] {
  // The replica panels are clickable and the selected one has a magenta frame; the merge is not a replica.
  const sel = key === p.at;
  const out: string[] = [el("rect", {
    // The merge sits on the page colour in a plain ink frame: dashes are kept for faults.
    x, y, width: w, height: h, rx: 6, fill: key === "M" ? C.paper : C.panel, stroke: key === "M" ? C.ink3 : sel ? R.mark : C.grid, "stroke-width": sel ? 2.4 : key === "M" ? 1.4 : 1,
    "data-fig-hit": key === "M" ? undefined : `r${key}`, style: key === "M" ? undefined : "cursor:pointer",
    class: `na-ipanel na-ipanel-${key}`,
  })];
  out.push(text(x + 10, y + 22, title, { "font-size": TYPE.title, fill: C.ink, class: "fig-t-strong" }));
  let yy = y + 32;
  if (p.scenario === "balance") {
    const q = s as PNCounter;
    const cell = 30, ch = 22;
    (["P", "N"] as const).forEach((row, r) => {
      const ry = yy + r * (ch + 6) + 12;
      if (r === 0) NAMES.slice(0, 2).forEach((nm, k) => out.push(text(x + 28 + k * (cell + 4) + cell / 2, yy + 8, nm, { "text-anchor": "middle", "font-size": TYPE.small, fill: C.ink3 })));
      out.push(text(x + 10, ry + 15, row, { "font-size": TYPE.body, fill: C.ink2, class: "fig-t-strong" }));
      q[row].forEach((v, k) => {
        const hit = changed.has(`${key}${row}${k}`);
        out.push(el("rect", { x: x + 28 + k * (cell + 4), y: ry, width: cell, height: ch, rx: 3, fill: C.paper, stroke: hit ? R.mark : C.rule, "stroke-width": hit ? 2.2 : 1 }));
        out.push(text(x + 28 + k * (cell + 4) + cell / 2, ry + 15, v, { "text-anchor": "middle", "font-size": TYPE.label, fill: C.ink, class: "fig-t-num" }));
      });
    });
    yy += 12 + 2 * (ch + 6) + 4;
    const sum = (xs: number[]) => xs.join(" + ");
    out.push(text(x + 10, yy + 14, `${L.balance} = (${sum(q.P)}) − (${sum(q.N)}) = ${showNum(pnValue(q))}`, { "font-size": TYPE.label, fill: C.ink, class: `fig-t-strong na-bal na-bal-${key}` }));
    yy += 24;
  } else {
    const recs = s as string[];
    const bad = clashes(recs);
    const chipW = 66, chipH = 22;
    const per = Math.max(1, Math.floor((w - 16) / (chipW + 6)));
    if (!recs.length) out.push(text(x + 10, yy + 16, L.noRec, { "font-size": TYPE.body, fill: C.ink3 }));
    recs.forEach((rec, k) => {
      const cx = x + 10 + (k % per) * (chipW + 6), cy = yy + 4 + Math.floor(k / per) * (chipH + 6);
      const clash = bad.includes(rec);
      const hit = changed.has(`${key}:${rec}`);
      // A clashing record fails the check: the dashed ink frame and a magenta cross
      // in its corner; one the last step brought also has the magenta frame around it.
      if (hit) out.push(el("rect", { x: cx - 2.5, y: cy - 2.5, width: chipW + 5, height: chipH + 5, rx: 5.5, fill: "none", stroke: R.mark, "stroke-width": 2 }));
      out.push(clash
        ? `<g class="na-clash na-clash-${key}">${failFrame(cx, cy, chipW, chipH, 4, C.paper, 1.6)}${failCross(cx + chipW - 1, cy + 1, 3.2, 1.8)}</g>`
        : el("rect", { x: cx, y: cy, width: chipW, height: chipH, rx: 4, fill: C.paper, stroke: C.rule, "stroke-width": 1 }));
      out.push(text(cx + chipW / 2, cy + 15, rec, { "text-anchor": "middle", "font-size": TYPE.body, fill: C.ink, class: "fig-t-num" }));
    });
    yy += Math.max(1, Math.ceil(recs.length / per)) * (chipH + 6) + 8;
  }
  const inv = p.scenario === "balance" ? L.invB : L.invI;
  out.push(`<g class="na-check na-check-${key}">${failVerdict(x + 10, yy + 2, w - 20, `${inv}${L.colon}${ok ? L.ok : L.bad}`, {}, !ok)}</g>`);
  return out;
}

function panelHeight(p: P, s: PNCounter | string[], w: number): number {
  if (p.scenario === "balance") return 32 + 12 + 2 * 28 + 4 + 24 + 34;
  const per = Math.max(1, Math.floor((w - 16) / 72));
  return 32 + Math.max(1, Math.ceil((s as string[]).length / per)) * 28 + 8 + 34;
}

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang] as L;
  const p = st.p;
  const W = st.w;
  const narrow = W < 480;
  const v = view(p, L);
  const parts: string[] = [];
  const gap = 10;
  const items: Array<[string, string, PNCounter | string[], boolean]> = [
    [fill(L.replica, { r: "A" }), "A", v.states[0], v.ok[0]],
    [fill(L.replica, { r: "B" }), "B", v.states[1], v.ok[1]],
    [L.merged, "M", v.merged, v.ok[2]],
  ];
  let y = 6;
  if (narrow) {
    const pw = W - 16;
    for (const [title, key, s, ok] of items) {
      const h = panelHeight(p, s, pw);
      parts.push(...panel(p, L, title, key, s, ok, v.changed, 8, y, pw, h));
      y += h + gap;
    }
  } else {
    const pw = (W - 16 - 2 * gap) / 3;
    const h = Math.max(...items.map(([, , s]) => panelHeight(p, s, pw)));
    items.forEach(([title, key, s, ok], k) => parts.push(...panel(p, L, title, key, s, ok, v.changed, 8 + k * (pw + gap), y, pw, h)));
    y += h + gap;
  }
  parts.push(text(8, y + 12, fill(L.log, {}), { "font-size": TYPE.small, fill: C.ink2, class: "fig-t-strong" }));
  y += 18;
  const maxLines = 9;
  let lines = v.lines.map((s, k) => `${k + 1}. ${s}`);
  if (lines.length > maxLines) lines = [fill(L.earlier, { k: lines.length - maxLines + 1 }), ...lines.slice(-(maxLines - 1))];
  if (!lines.length) lines = [L.none];
  const wrapped = lines.flatMap((s, k) => wrapText(s, W - 16, TYPE.small).map((t) => [t, k === lines.length - 1] as const));
  wrapped.forEach(([s, last], k) => parts.push(text(8, y + 12 + k * 16, s, { "font-size": TYPE.small, fill: last ? C.ink : C.ink2, class: last ? "fig-t-strong" : undefined })));
  y += wrapped.length * 16 + 8;
  if (v.syncs) {
    parts.push(text(8, y + 12, fill(L.syncs, { k: v.syncs }), { "font-size": TYPE.small, fill: C.ink, class: "na-syncs" }));
    y += 20;
  }
  return svg(W, y + 4, describe(st, lang), ...parts);
}

const add = (p: P, tok: string): P => ({ ...p, log: `${p.log} ${tok}`.trim() });
const other = (r: string) => (r === "A" ? "B" : "A");

export default defineFigure({
  name: "na-invariant",
  title: { en: "An invariant that each replica keeps and the merge breaks", zh: "各副本都守住、合并后却被破坏的不变量" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  update: (p, key) => {
    const q = p as P;
    if (key === "scenario") return { ...q, log: DEFAULTS[q.scenario] } as typeof p;
    return p;
  },
  pointer(p, e) {
    if (e.phase !== "click" || !e.target || e.target[0] !== "r") return null;
    const at = e.target.slice(1);
    if ((at !== "A" && at !== "B") || at === (p as P).at) return null;
    return { ...(p as P), at } as typeof p;
  },
  actions: [
    { label: { en: "Withdraw 1", zh: "取出 1" }, primary: true, run: (p) => add(p as P, `${(p as P).at}-`) as typeof p, enabled: (p) => (p as P).scenario === "balance" },
    { label: { en: "Deposit 1", zh: "存入 1" }, run: (p) => add(p as P, `${(p as P).at}+`) as typeof p, enabled: (p) => (p as P).scenario === "balance" },
    { label: { en: "Insert a record", zh: "插入一条记录" }, run: (p) => add(p as P, `${(p as P).at}+`) as typeof p, enabled: (p) => (p as P).scenario === "ids" && parse((p as P).log).filter((t) => t === `${(p as P).at}+`).length < 3 },
    { label: { en: "Merge the other replica's state into it", zh: "把另一个副本的状态并入它" }, run: (p) => add(p as P, `${(p as P).at}<${other((p as P).at)}`) as typeof p },
    { label: { en: "Undo", zh: "撤销一步" }, run: (p) => ({ ...(p as P), log: parse((p as P).log).slice(0, -1).join(" ") }) as typeof p, enabled: (p) => parse((p as P).log).length > 0 },
    {
      label: { en: "Start over", zh: "从头开始" },
      run: (p) => ({ ...(p as P), log: (p as P).scenario === "balance" ? BALANCE_SETUP : "" }) as typeof p,
    },
  ],
  hint: {
    en: "Pick a replica (or click it) and withdraw, deposit, or insert there; merge in either order. Changing the rule replays the same steps under it. Start over: the balance begins from one deposit both replicas have, the IDs from an empty table.",
    zh: "选一个副本（也可以直接点击它），在它上面取出、存入或插入；合并的先后随意。换一条规则，同样的操作按新规则重放。“从头开始”：余额从一次两个副本都已收到的存入开始，编号从空表开始。",
  },
  snapshots: {
    // The same steps under the two other rules, and the IDs example.
    own: (p) => ({ ...(p as P), rule: "own" }) as typeof p,
    sync: (p) => ({ ...(p as P), rule: "sync" }) as typeof p,
    ids: (p) => ({ ...(p as P), scenario: "ids", log: DEFAULTS.ids }) as typeof p,
    "ids-own": (p) => ({ ...(p as P), scenario: "ids", rule: "own", log: DEFAULTS.ids }) as typeof p,
  },
});
