// Replicas that merge without agreement. Two or three replicas of one data type sit
// side by side; the reader makes updates at any of them and merges any one into any
// other, in any order, and sees which updates each has delivered and whether those
// that delivered the same updates hold the same value (strong convergence). The
// types are the G-Counter, PN-Counter and observed-remove set of the chapter, and two
// naive counters for contrast: one integer merged by maximum, which converges but
// loses increments, and one merged by addition, which is not idempotent. The figure
// opens on the chapter's OR-Set example before its merges; its two snapshots merge
// in the two orders. Every state comes from src/sim/crdt.ts by replaying the log.
//
// Colors: an element of the set carries its value's color (x blue, y orange); the
// replica selected for the next update has a magenta frame, and so do the entries
// the last step changed. Convergence is not a decision, so nothing is seal red. A
// property that fails (strong convergence, or a counter that loses or repeats
// increments) gets the book's verdict mark for a failed check from lib/marks.ts: a
// frame in ink and the shared mark dash, with a magenta cross. No replica is at
// fault: each one followed the rules.
//
// A control that does not apply changes nothing and the readout says why: replica C
// while there are two replicas, merging a replica into itself, the element for a
// counter. Going from three replicas to two removes C's steps, and the readout says
// how many.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { R } from "./lib/roles.ts";
import { failVerdict, MARK_DASH } from "./lib/marks.ts";
import {
  NAMES, TOKEN, WORKED, WORKED_START, elemOf, orLookup, parse, replay, same, sumCounts, tagOf, value, violations,
  type Frame, type GCounter, type Kind, type ORSet, type Payload, type PNCounter,
} from "../sim/crdt.ts";

type Lang = "en" | "zh";
const labels = {
  zh: {
    replica: "副本 {r}", got: "已收到的更新", none: "无", val: "值", log: "操作记录",
    added: "E：加入过的对", removed: "R：删除过的对",
    inc: "{r}：+1", dec: "{r}：−1", add: "{r}：加入 {e}", rmv: "{r}：删除 {e}", updN: "，更新 {u}",
    merge: "{r} 并入 {s} 的状态", refused: "{t}（不能执行）", earlier: "（前 {k} 步略）",
    empty: "{ }", same: "所有副本都收到了{u}，状态相同，值都是 {v}。",
    differ: "所有副本都收到了{u}，值却不同（{vs}）：强收敛不成立。",
    lost: "值是 {v}，但一共做过 {k} 次增加：按最大值合并收敛了，却丢了更新。",
    pending: "副本收到的更新还不相同：{miss}。", agree: "互相合并之后才会相同。", mayNot: "按加法合并，互相合并之后值也不一定相同。", miss: "{r} 缺{u}",
    upd: "更新 {u}", upds: "更新 {u}",
    pairSame: "{a} 与 {b} 收到的更新相同，值也相同。", pairDiff: "{a} 与 {b} 收到的更新相同，值却不同：强收敛不成立。",
    start: "还没有操作。", state: "{r} 的值是 {v}", sep: "；", list: "、",
    kinds: "{k}，{n} 个副本。",
    overOwn: "{r} 收到了 {k} 次增加，值却是 {v}：{r} 自己的更新 {u} 随别的副本的状态回来，被计了 {c} 次（按加法合并不是幂等的）。",
    overPath: "{r} 收到了 {k} 次增加，值却是 {v}：更新 {u} 经不止一次合并到达 {r}，被计了 {c} 次（按加法合并不是幂等的）。",
    noAt: "副本 {r} 只在副本数为 3 时存在，现在没有选中副本：更新和合并的按钮不出现。",
    noFrom: "“并入谁的状态”选的是副本 {r}，它只在副本数为 3 时存在：合并的按钮不出现。",
    selfFrom: "“所选副本”和“并入谁的状态”是同一个副本，它不能并入自己：合并的按钮不出现。",
    elemNA: "“元素”只用于 OR-集合；计数器没有元素，所以什么也没有变。",
    dropped: "改成 2 个副本时，涉及 C 的 {k} 步已从操作记录中删去。",
    vDiffer: "强收敛不成立（{a}、{b}）", vOver: "按加法合并：{r} 的值多于收到的增加", vLost: "按最大值合并：丢了增加",
    join: "",
  },
  en: {
    replica: "Replica {r}", got: "Updates delivered", none: "none", val: "value", log: "Log",
    added: "E: pairs added", removed: "R: pairs removed",
    inc: "{r}: +1", dec: "{r}: −1", add: "{r}: add {e}", rmv: "{r}: remove {e}", updN: ", update {u}",
    merge: "{r} merges {s}'s state", refused: "{t} (not possible)", earlier: "({k} earlier steps not shown)",
    empty: "{ }", same: "All replicas have delivered {u} and hold the same state, value {v}.",
    differ: "All replicas have delivered {u}, yet their values differ ({vs}): strong convergence fails.",
    lost: "The value is {v}, but {k} increments were made: merging by maximum converged and lost updates.",
    pending: "The replicas have not delivered the same updates: {miss}.", agree: "They agree once they have merged each other's states.", mayNot: "Merged by addition, their values need not agree even after they have merged each other's states.", miss: "{r} lacks {u}",
    upd: "update {u}", upds: "updates {u}",
    pairSame: "{a} and {b} have delivered the same updates and hold the same value.", pairDiff: "{a} and {b} have delivered the same updates, yet their values differ: strong convergence fails.",
    start: "No step yet.", state: "{r} has value {v}", sep: "; ", list: ", ",
    kinds: "{k}, {n} replicas. ",
    overOwn: "{r} has delivered {k} increment{s}, yet its value is {v}: its own update {u} came back inside another replica's state and is counted {c} times (merging by addition is not idempotent).",
    overPath: "{r} has delivered {k} increment{s}, yet its value is {v}: update {u} reached {r} through more than one merge and is counted {c} times (merging by addition is not idempotent).",
    noAt: "Replica {r} exists only with 3 replicas, so no replica is selected: the update and merge buttons are not shown.",
    noFrom: "\"Merge from\" names replica {r}, which exists only with 3 replicas: the merge button is not shown.",
    selfFrom: "\"Selected replica\" and \"Merge from\" name the same replica, which cannot merge into itself: the merge button is not shown.",
    elemNA: "\"Element\" applies only to the OR-set; a counter has no elements, so nothing changed.",
    dropped: "Going to 2 replicas removed the {k} step{s} that involved C from the log.",
    vDiffer: "Strong convergence fails ({a}, {b})", vOver: "Merging by addition: {r} counts too many", vLost: "Merging by maximum lost increments",
    join: " ",
  },
};
type L = typeof labels.zh;
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));

const KIND_NAMES: Record<Kind, { en: string; zh: string }> = {
  g: { en: "G-counter", zh: "G-计数器" },
  pn: { en: "PN-counter", zh: "PN-计数器" },
  or: { en: "OR-set", zh: "OR-集合" },
  max: { en: "One integer, merged by maximum", zh: "单个整数，按最大值合并" },
  sum: { en: "One integer, merged by addition", zh: "单个整数，按加法合并" },
};
const replicaOptions = NAMES.map((r) => ({ value: r, label: { en: r, zh: r } }));

const params = {
  kind: {
    kind: "choice", label: { en: "Data type", zh: "数据类型" }, default: "or", control: "select",
    options: (Object.keys(KIND_NAMES) as Kind[]).map((k) => ({ value: k, label: KIND_NAMES[k] })),
  },
  n: { kind: "choice", label: { en: "Replicas", zh: "副本数" }, default: 2, control: "buttons", options: [{ value: 2, label: { en: "2", zh: "2" } }, { value: 3, label: { en: "3", zh: "3" } }] },
  at: { kind: "choice", label: { en: "Selected replica", zh: "所选副本" }, default: "A", control: "buttons", options: replicaOptions },
  elem: { kind: "choice", label: { en: "Element (OR-set)", zh: "元素（OR-集合）" }, default: "x", control: "buttons", options: [{ value: "x", label: { en: "x", zh: "x" } }, { value: "y", label: { en: "y", zh: "y" } }] },
  from: { kind: "choice", label: { en: "Merge from", zh: "并入谁的状态" }, default: "B", control: "buttons", options: replicaOptions },
  log: {
    kind: "data", label: { en: "Steps so far", zh: "已做的操作" }, default: WORKED_START.or,
    validate: (v: string) => (parse(v).every((t) => TOKEN.test(t)) ? undefined : "expected steps like A+, A-x or A<B"),
  },
  // What the last control change did not do, for the readout: "elem" (the element
  // was changed for a counter) or "drop:k" (going to two replicas removed k steps).
  note: {
    kind: "data", label: { en: "Note", zh: "说明" }, default: "",
    validate: (v: string) => (/^(|elem|drop:\d+)$/.test(v) ? undefined : "expected elem or drop:k"),
  },
} as const;

type P = { kind: string; n: number; at: string; elem: string; from: string; log: string; note: string };
const K = (p: P) => p.kind as Kind;
const idx = (r: string) => NAMES.indexOf(r as "A");

function showValue(kind: Kind, s: Payload, L: L): string {
  const v = value(kind, s);
  if (Array.isArray(v)) return v.length ? `{${v.join(", ")}}` : L.empty;
  return v < 0 ? `−${-v}` : String(v);
}
// The value with its arithmetic, as the text writes it: 2 + 1 = 3.
function showSum(kind: Kind, s: Payload, L: L): string {
  const sum = (xs: number[]) => xs.join(" + ");
  if (kind === "g") return `${sum(s as GCounter)} = ${showValue(kind, s, L)}`;
  if (kind === "pn") { const q = s as PNCounter; return `(${sum(q.P)}) − (${sum(q.N)}) = ${showValue(kind, s, L)}`; }
  return showValue(kind, s, L);
}

function stepText(tok: string, upd: number | undefined, L: L): string {
  const r = tok[0];
  if (tok[1] === "<") return fill(L.merge, { r, s: tok[2] });
  const tail = upd ? fill(L.updN, { u: upd }) : "";
  if (tok.length === 2) return fill(tok[1] === "+" ? L.inc : L.dec, { r }) + tail;
  return fill(tok[1] === "+" ? L.add : L.rmv, { r, e: tok[2] }) + tail;
}

// The first replica whose value counts some update more than once (addition merge
// only), with the update and why.
function overCount(p: P, f: Frame): { i: number; u: number; c: number; own: boolean } | null {
  if (K(p) !== "sum") return null;
  const counts = sumCounts(p.n, p.log);
  for (let i = 0; i < p.n; i++) {
    for (const u of [...counts.per[i].keys()].sort((a, b) => a - b)) {
      const c = counts.per[i].get(u)!;
      if (c > 1) return { i, u, c, own: counts.origin.get(u) === i };
    }
  }
  return null;
}

// What the readout says about the result: missing updates, convergence (always
// reported when replicas with the same updates differ), and for the two naive
// counters what went wrong and why.
function status(p: P, f: Frame, L: L): string {
  const kind = K(p);
  const n = p.n;
  const ups = f.steps.filter((s) => s.upd).length;
  if (ups === 0) return L.start;
  const out: string[] = [];
  const over = overCount(p, f);
  if (over) out.push(fill(over.own ? L.overOwn : L.overPath, { r: NAMES[over.i], k: f.known[over.i].length, s: f.known[over.i].length === 1 ? "" : "s", v: f.states[over.i] as number, u: over.u, c: over.c }));
  const allSameKnown = f.known.every((k) => k.join() === f.known[0].join());
  const list = (us: number[]) => fill(us.length > 1 ? L.upds : L.upd, { u: us.join(L.list) });
  if (allSameKnown) {
    const vals = f.states.map((s) => showValue(kind, s, L));
    if (vals.every((v) => v === vals[0])) {
      const made = f.steps.filter((s) => s.upd).length;
      if (kind === "max" && Number(value(kind, f.states[0])) < made) out.push(fill(L.lost, { v: vals[0], k: made }));
      else if (!over) out.push(fill(L.same, { u: list(f.known[0]), v: vals[0] }));
    } else out.push(fill(L.differ, { u: list(f.known[0]), vs: vals.join(L.list) }));
    return out.join(L.join);
  }
  const all = [...new Set(f.known.flat())].sort((a, b) => a - b);
  const miss: string[] = [];
  for (let i = 0; i < n; i++) {
    const lack = all.filter((u) => !f.known[i].includes(u));
    if (lack.length) miss.push(fill(L.miss, { r: NAMES[i], u: list(lack) }));
  }
  out.push(fill(L.pending, { miss: miss.join(L.sep) }), kind === "sum" ? L.mayNot : L.agree);
  // Pairs that already delivered the same updates.
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (f.known[i].length && f.known[i].join() === f.known[j].join()) {
      out.push(fill(same(f.states[i], f.states[j]) || showValue(kind, f.states[i], L) === showValue(kind, f.states[j], L) ? L.pairSame : L.pairDiff, { a: NAMES[i], b: NAMES[j] }));
    }
  }
  return out.join(L.join);
}

// Why a control the reader changed did nothing, or what it removed.
function notes(p: P, L: L): string[] {
  const out: string[] = [];
  if (p.note === "elem") out.push(L.elemNA);
  const m = /^drop:(\d+)$/.exec(p.note);
  if (m) out.push(fill(L.dropped, { k: m[1], s: m[1] === "1" ? "" : "s" }));
  if (idx(p.at) >= p.n) out.push(fill(L.noAt, { r: p.at }));
  else if (idx(p.from) >= p.n) out.push(fill(L.noFrom, { r: p.from }));
  else if (p.from === p.at) out.push(L.selfFrom);
  return out;
}

// The failed property for the verdict mark, if any.
function broken(p: P, f: Frame, L: L): string | null {
  const v = violations(K(p), f);
  if (v.length) return fill(L.vDiffer, { a: NAMES[v[0][0]], b: NAMES[v[0][1]] });
  const over = overCount(p, f);
  if (over) return fill(L.vOver, { r: NAMES[over.i] });
  const allSameKnown = f.known.every((k) => k.join() === f.known[0].join());
  const made = f.steps.filter((s) => s.upd).length;
  if (K(p) === "max" && made && allSameKnown && Number(value("max", f.states[0])) < made) return L.vLost;
  return null;
}

function describe(st: State<P>, lang: Lang): string {
  const L = labels[lang] as L;
  const p = st.p;
  const f = replay(K(p), p.n, p.log);
  const head = fill(L.kinds, { k: KIND_NAMES[K(p)][lang], n: p.n });
  const vals = f.states.map((s, i) => fill(L.state, { r: NAMES[i], v: showValue(K(p), s, L) })).join(L.sep);
  const said = [...notes(p, L), status(p, f, L)].join(L.join);
  return `${head}${vals}${lang === "zh" ? "。" : ". "}${said}`;
}

const ELEM_COLOR: Record<string, string> = { x: R.a, y: R.b };

// The changed parts of a replica after the last step: which vector entries, which pairs.
function changed(kind: Kind, before: Payload | undefined, after: Payload): Set<string> {
  const out = new Set<string>();
  if (!before) return out;
  if (kind === "g") (after as GCounter).forEach((v, k) => { if (v !== (before as GCounter)[k]) out.add(`P${k}`); });
  else if (kind === "pn") {
    (["P", "N"] as const).forEach((row) => (after as PNCounter)[row].forEach((v, k) => { if (v !== (before as PNCounter)[row][k]) out.add(`${row}${k}`); }));
  } else if (kind === "or") {
    for (const pr of (after as ORSet).E) if (!(before as ORSet).E.includes(pr)) out.add(`E:${pr}`);
    for (const pr of (after as ORSet).R) if (!(before as ORSet).R.includes(pr)) out.add(`R:${pr}`);
  } else if (after !== before) out.add("v");
  return out;
}

interface Box { h: number; draw: (x: number, y: number, hh?: number) => string[] }

function panel(p: P, i: number, f: Frame, prev: Payload | undefined, L: L, uidHatch: string, w: number): Box {
  const kind = K(p);
  const s = f.states[i];
  const diff = changed(kind, prev, s);
  const sel = p.at === NAMES[i];
  const cell = 30, ch = 22;
  const n = p.n;
  // Rows of the state, each with its own height.
  const rows: Array<{ h: number; draw: (x: number, y: number, w: number) => string[] }> = [];
  const vecRow = (label: string, vec: number[], row: string) => ({
    h: (label ? 0 : 0) + ch + 16,
    draw: (x: number, y: number) => {
      const out: string[] = [];
      if (label) out.push(text(x, y + 30, label, { "font-size": TYPE.body, fill: C.ink2, class: "fig-t-strong" }));
      const x0 = x + (label ? 18 : 0);
      vec.forEach((v, k) => {
        const cx = x0 + k * (cell + 4);
        out.push(text(cx + cell / 2, y + 10, NAMES[k], { "text-anchor": "middle", "font-size": TYPE.small, fill: C.ink3 }));
        const hit = diff.has(`${row}${k}`);
        out.push(el("rect", { x: cx, y: y + 14, width: cell, height: ch, rx: 3, fill: C.paper, stroke: hit ? R.mark : C.rule, "stroke-width": hit ? 2.2 : 1, class: `na-cell na-${row}${k}-${NAMES[i]}` }));
        out.push(text(cx + cell / 2, y + 14 + 15, v, { "text-anchor": "middle", "font-size": TYPE.label, fill: C.ink, class: "fig-t-num" }));
      });
      return out;
    },
  });
  if (kind === "g") rows.push(vecRow("", s as GCounter, "P"));
  else if (kind === "pn") { rows.push(vecRow("P", (s as PNCounter).P, "P")); rows.push(vecRow("N", (s as PNCounter).N, "N")); }
  else if (kind === "max" || kind === "sum") {
    rows.push({
      h: ch + 6,
      draw: (x, y) => {
        const hit = diff.has("v");
        return [
          el("rect", { x, y: y + 2, width: cell + 10, height: ch, rx: 3, fill: C.paper, stroke: hit ? R.mark : C.rule, "stroke-width": hit ? 2.2 : 1, class: `na-cell na-v-${NAMES[i]}` }),
          text(x + (cell + 10) / 2, y + 2 + 15, s as number, { "text-anchor": "middle", "font-size": TYPE.label, fill: C.ink, class: "fig-t-num" }),
        ];
      },
    });
  } else {
    const o = s as ORSet;
    const chipW = 40, chipH = 20;
    const chipRow = (label: string, pairs: string[], which: "E" | "R") => ({
      h: 16 + chipH + 8,
      draw: (x: number, y: number, w: number) => {
        const out: string[] = [text(x, y + 10, label, { "font-size": TYPE.small, fill: C.ink3 })];
        if (!pairs.length) out.push(text(x, y + 16 + 14, L.empty, { "font-size": TYPE.body, fill: C.ink3 }));
        const per = Math.max(1, Math.floor((w + 4) / (chipW + 4)));
        pairs.forEach((pr, k) => {
          const cx = x + (k % per) * (chipW + 4), cy = y + 16 + Math.floor(k / per) * (chipH + 4);
          const col = ELEM_COLOR[elemOf(pr)] ?? C.ink;
          const dead = which === "E" && o.R.includes(pr);
          const hit = diff.has(`${which}:${pr}`);
          out.push(el("rect", { x: cx, y: cy, width: chipW, height: chipH, rx: 10, fill: which === "R" ? `url(#${uidHatch})` : C.paper, stroke: hit ? R.mark : col, "stroke-width": hit ? 2.2 : 1.3, "stroke-dasharray": which === "R" ? MARK_DASH : undefined, class: `na-pair na-${which}-${NAMES[i]}` }));
          out.push(text(cx + chipW / 2, cy + 14, `${elemOf(pr)}·${tagOf(pr)}`, { "text-anchor": "middle", "font-size": TYPE.small, fill: col, class: "fig-t-strong" }));
          if (dead) out.push(el("line", { x1: cx + 4, x2: cx + chipW - 4, y1: cy + chipH / 2, y2: cy + chipH / 2, stroke: C.ink2, "stroke-width": 1.3 }));
        });
        return out;
      },
    });
    // A row of chips wraps to as many lines as the panel's width needs.
    const per = Math.max(1, Math.floor((w - 20 + 4) / (chipW + 4)));
    const extra = (k: number) => Math.max(0, Math.ceil(k / per) - 1) * (chipH + 4);
    const a = chipRow(L.added, o.E, "E"); a.h += extra(o.E.length);
    const r = chipRow(L.removed, o.R, "R"); r.h += extra(o.R.length);
    rows.push(a, r);
  }
  // The delivered updates as numbered dots, wrapped to the panel's width.
  const gx0 = 14 + labelWidth(L.got, 6.3, 12) * (TYPE.small / 12);
  const perDots = Math.max(1, Math.floor((w - gx0 - 10) / 19));
  const dotLines = Math.max(1, Math.ceil(f.known[i].length / perDots));
  const head = 22, gotH = 8 + 18 * dotLines, valH = 22;
  const h = 10 + head + gotH + rows.reduce((a, r) => a + r.h, 0) + valH + 8;
  return {
    h,
    draw: (x, y, hh = h) => {
      const out: string[] = [];
      out.push(el("rect", { x, y, width: w, height: hh, rx: 6, fill: C.panel, stroke: sel ? R.mark : C.grid, "stroke-width": sel ? 2.4 : 1, "data-fig-hit": `r${i}`, style: "cursor:pointer", class: `na-panel na-panel-${NAMES[i]}` }));
      let yy = y + 10;
      out.push(text(x + 10, yy + 13, fill(L.replica, { r: NAMES[i] }), { "font-size": TYPE.title, fill: C.ink, class: "fig-t-strong" }));
      yy += head;
      // The updates this replica has delivered, as numbered dots.
      out.push(text(x + 10, yy + 12, L.got, { "font-size": TYPE.small, fill: C.ink3 }));
      const gx = x + gx0;
      if (!f.known[i].length) out.push(text(gx, yy + 12, L.none, { "font-size": TYPE.small, fill: C.ink3 }));
      f.known[i].forEach((u, k) => {
        const cx = gx + 8 + (k % perDots) * 19, cy = yy + 8 + Math.floor(k / perDots) * 18;
        out.push(el("circle", { cx, cy, r: 8, fill: C.paper, stroke: C.ink2, "stroke-width": 1, class: `na-got na-got-${NAMES[i]}` }));
        out.push(text(cx, cy + 4, u, { "text-anchor": "middle", "font-size": TYPE.small, fill: C.ink, class: "fig-t-num" }));
      });
      yy += gotH;
      for (const r of rows) { out.push(...r.draw(x + 10, yy, w - 20)); yy += r.h; }
      out.push(text(x + 10, yy + 14, `${L.val} = ${showSum(K(p), s, L)}`, { "font-size": TYPE.label, fill: C.ink, class: `fig-t-strong na-value na-value-${NAMES[i]}` }));
      return out;
    },
  };
}

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang] as L;
  const p = st.p;
  const W = st.w;
  const narrow = W < 480;
  const kind = K(p);
  const f = replay(kind, p.n, p.log);
  const toks = parse(p.log);
  const before = toks.length ? replay(kind, p.n, toks.slice(0, -1).join(" ")) : null;
  const hatchId = `${st.uid}-rm`;
  const parts: string[] = [el("defs", {}, el("pattern", { id: hatchId, width: 5, height: 5, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, el("line", { x1: 0, y1: 0, x2: 0, y2: 5, stroke: C.grid, "stroke-width": 1.4 })))];

  const gap = 12;
  const pw = narrow ? W - 16 : (W - 16 - (p.n - 1) * gap) / p.n;
  const boxes = f.states.map((_, i) => panel(p, i, f, before?.states[i], L, hatchId, pw));
  let y = 6;
  if (narrow) {
    boxes.forEach((b) => { parts.push(...b.draw(8, y)); y += b.h + gap; });
  } else {
    // Panels in a row share the tallest one's height.
    const h = Math.max(...boxes.map((b) => b.h));
    boxes.forEach((b, i) => parts.push(...b.draw(8 + i * (pw + gap), y, h)));
    y += h + gap;
  }

  // The log, newest last; at most ten lines.
  parts.push(text(8, y + 12, L.log, { "font-size": TYPE.small, fill: C.ink2, class: "fig-t-strong" }));
  y += 18;
  const lines = f.steps.map((s, k) => `${k + 1}. ${s.ok ? stepText(s.tok, s.upd, L) : fill(L.refused, { t: stepText(s.tok, undefined, L) })}`);
  const maxLines = narrow ? 8 : 10;
  const shown = lines.length > maxLines ? [fill(L.earlier, { k: lines.length - maxLines + 1 }), ...lines.slice(-(maxLines - 1))] : lines;
  if (!shown.length) shown.push(L.start);
  const cols = narrow || shown.length <= 4 ? 1 : 2;
  const per = Math.ceil(shown.length / cols);
  shown.forEach((s, k) => {
    const c = Math.floor(k / per), r = k % per;
    const last = k === shown.length - 1 && lines.length > 0;
    parts.push(text(8 + c * ((W - 16) / cols), y + 12 + r * 16, s, { "font-size": TYPE.small, fill: last ? C.ink : C.ink2, class: last ? "fig-t-strong na-last" : undefined }));
  });
  y += per * 16 + 10;

  // A failed property: the verdict mark of a failed check, a dashed frame and a cross.
  const bad = broken(p, f, L);
  if (bad) {
    parts.push(`<g class="na-verdict">${failVerdict(8, y, W - 16, bad, {}, true)}</g>`);
    y += 32;
  }
  // Why a control did nothing, then what the replicas show.
  for (const note of notes(p, L)) {
    const ws = wrapText(note, W - 16, TYPE.small);
    ws.forEach((s, k) => parts.push(text(8, y + 12 + k * 16, s, { "font-size": TYPE.small, fill: C.ink, class: k === 0 ? "fig-t-strong na-note" : "fig-t-strong" })));
    y += ws.length * 16 + 4;
  }
  const words = wrapText(status(p, f, L), W - 16, TYPE.small);
  words.forEach((s, k) => parts.push(text(8, y + 12 + k * 16, s, { "font-size": TYPE.small, fill: C.ink, class: k === 0 ? "na-status" : undefined })));
  y += words.length * 16 + 8;
  return svg(W, y, describe(st, lang), ...parts);
}

const add = (p: P, tok: string): P => ({ ...p, note: "", log: `${p.log} ${tok}`.trim() });
const valid = (p: P) => idx(p.at) < p.n;
const canMerge = (p: P) => p.at !== p.from && idx(p.at) < p.n && idx(p.from) < p.n;
function canRemove(p: P): boolean {
  if (K(p) !== "or" || !valid(p)) return false;
  const f = replay("or", p.n, p.log);
  return orLookup(f.states[idx(p.at)] as ORSet, p.elem);
}

export default defineFigure({
  name: "na-merge",
  title: { en: "Replicas that merge in any order", zh: "以任意顺序合并的副本" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  // A change of type loads that type's opening steps; going to two replicas removes
  // C's steps and says so; the element changes nothing for a counter and says so. A
  // selection that names no replica is left as it is: the buttons that would act on
  // it are hidden and the readout says why, so nothing acts on another replica.
  update: (p, key) => {
    const q = { ...(p as P), note: "" };
    if (key === "kind") q.log = WORKED_START[K(q)];
    if (key === "n" && q.n === 2) {
      const toks = parse(q.log);
      const keep = toks.filter((t) => !t.includes("C"));
      if (keep.length < toks.length) q.note = `drop:${toks.length - keep.length}`;
      q.log = keep.join(" ");
    }
    if (key === "elem" && K(q) !== "or") q.note = "elem";
    return q as typeof p;
  },
  pointer(p, e) {
    if (e.phase !== "click" || !e.target || e.target[0] !== "r") return null;
    const q = p as P;
    const at = NAMES[Number(e.target.slice(1))];
    if (!at || at === q.at || idx(at) >= q.n) return null;
    // Clicking the replica that "Merge from" names swaps the two, visibly.
    const from = q.from === at ? q.at : q.from;
    return { ...q, at, from, note: "" } as typeof p;
  },
  actions: [
    { label: { en: "+1", zh: "+1" }, primary: true, run: (p) => add(p as P, `${(p as P).at}+`) as typeof p, enabled: (p) => K(p as P) !== "or" && valid(p as P) },
    { label: { en: "−1", zh: "−1" }, run: (p) => add(p as P, `${(p as P).at}-`) as typeof p, enabled: (p) => K(p as P) === "pn" && valid(p as P) },
    { label: { en: "Add the element", zh: "加入所选元素" }, run: (p) => add(p as P, `${(p as P).at}+${(p as P).elem}`) as typeof p, enabled: (p) => K(p as P) === "or" && valid(p as P) },
    { label: { en: "Remove the element", zh: "删除所选元素" }, run: (p) => add(p as P, `${(p as P).at}-${(p as P).elem}`) as typeof p, enabled: (p) => canRemove(p as P) },
    { label: { en: "Merge into the selected replica", zh: "并入所选副本" }, run: (p) => add(p as P, `${(p as P).at}<${(p as P).from}`) as typeof p, enabled: (p) => canMerge(p as P) },
    { label: { en: "Undo", zh: "撤销一步" }, run: (p) => ({ ...(p as P), note: "", log: parse((p as P).log).slice(0, -1).join(" ") }) as typeof p, enabled: (p) => parse((p as P).log).length > 0 },
    { label: { en: "Clear", zh: "清空" }, run: (p) => ({ ...(p as P), note: "", log: "" }) as typeof p, enabled: (p) => parse((p as P).log).length > 0 },
  ],
  hint: {
    en: "Select a replica (or click it) and make an update there; to merge, pick whose state to merge and press the merge button. Merge in any order.",
    zh: "选一个副本（也可以直接点击它），在它上面做更新；要合并时，选好并入谁的状态，再按“并入所选副本”。合并的先后随意。",
  },
  snapshots: {
    // The chapter's OR-Set example, merged A first, then B; and B first, then A.
    "a-then-b": (p) => ({ ...(p as P), note: "", kind: "or", n: 2, log: WORKED.or }) as typeof p,
    "b-then-a": (p) => ({ ...(p as P), note: "", kind: "or", n: 2, log: WORKED.orOther }) as typeof p,
    "g-counter": (p) => ({ ...(p as P), note: "", kind: "g", n: 2, log: WORKED.g }) as typeof p,
    "pn-counter": (p) => ({ ...(p as P), note: "", kind: "pn", n: 2, log: WORKED.pn }) as typeof p,
    "max-loses": (p) => ({ ...(p as P), note: "", kind: "max", n: 2, log: WORKED.max }) as typeof p,
    "sum-twice": (p) => ({ ...(p as P), note: "", kind: "sum", n: 2, log: WORKED.sum }) as typeof p,
    // Each replica merges the other's state: B's own increment comes back inside A's
    // state and is counted again, and the two replicas, with the same updates, differ.
    "sum-back": (p) => ({ ...(p as P), note: "", kind: "sum", n: 2, at: "B", from: "A", log: WORKED.max }) as typeof p,
    "three-replicas": (p) => ({ ...(p as P), note: "", kind: "pn", n: 3, at: "C", from: "B", log: "A+ B+ C- A<B C<A B<C" }) as typeof p,
  },
});
