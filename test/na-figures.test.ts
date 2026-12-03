// Chapter 24's two figures: replicas that merge in any order (na-merge) and an
// invariant that each replica keeps and the merge breaks (na-invariant). The tests
// render every state the chapter names at both widths and in both languages, pin
// what the default and each snapshot say, and check that buttons and clicks do what
// their labels say.

import { test } from "node:test";
import assert from "node:assert/strict";
import mg from "../src/figures/na-merge.ts";
import inv from "../src/figures/na-invariant.ts";
import { BALANCE_SETUP, NONNEG, WORKED, WORKED_START, parse, replay } from "../src/sim/crdt.ts";
import { MARK_DASH } from "../src/figures/lib/marks.ts";
import type { AnyFigure, Lang, State } from "bookkit/figures/types.ts";

const defaults = (f: AnyFigure) => Object.fromEntries(Object.entries(f.params).map(([k, s]) => [k, (s as { default: unknown }).default]));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const state = (p: unknown, w = 660) => ({ p, t: 0, w, uid: "t" }) as State<any>;
type MP = { kind: string; n: number; at: string; elem: string; from: string; log: string; note: string };
type IP = { scenario: string; rule: string; at: string; log: string };
const M0 = defaults(mg) as MP;
const I0 = defaults(inv) as IP;
const act = (f: AnyFigure, en: string) => {
  const a = f.actions!.find((x) => x.label.en === en);
  assert.ok(a, `no action ${en}`);
  return a!;
};
const on = (f: AnyFigure, en: string, p: unknown) => act(f, en).enabled?.(p as never) ?? true;

test("both figures render at both widths in both languages, with no NaN or undefined", () => {
  const merges: MP[] = [M0, ...Object.values(mg.snapshots!).map((s) => s(M0) as MP)];
  for (const kind of ["g", "pn", "or", "max", "sum"]) for (const n of [2, 3]) {
    merges.push({ ...M0, kind, n, log: "" });
    merges.push({ ...M0, kind, n, log: n === 3 ? "A+ B- C+x C<A A<C B<A A-x A-y" : "A+ B- A-x A<B B<A A<B" });
  }
  // A long log, which the figure shortens.
  merges.push({ ...M0, kind: "pn", n: 3, log: Array.from({ length: 14 }, (_, k) => ["A+", "B-", "C+", "A<B"][k % 4]).join(" ") });
  const invs: IP[] = [I0, ...Object.values(inv.snapshots!).map((s) => s(I0) as IP)];
  for (const scenario of ["balance", "ids"]) for (const rule of ["local", "own", "sync"]) {
    invs.push({ ...I0, scenario, rule, log: "" });
    invs.push({ ...I0, scenario, rule, log: "A+ A+ A+ A+ B<A B+ B+ B+ B+ A- B- A- B- A<B B<A A- B-" });
  }
  const cases: Array<[AnyFigure, unknown[]]> = [[mg, merges], [inv, invs]];
  for (const [fig, states] of cases) for (const p of states) for (const w of [660, 330]) for (const lang of ["zh", "en"] as Lang[]) {
    const out = fig.render(state(p, w), lang);
    assert.match(out, /^<svg/);
    assert.doesNotMatch(out, /NaN|undefined|Infinity|\{(?![xy]\})\w+\}/, `${fig.name} ${w} ${lang} ${JSON.stringify(p)}`);
    const vb = /viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/.exec(out)!;
    assert.equal(Number(vb[1]), w);
    const d = fig.describe(state(p, w), lang);
    assert.ok(d.length > 10 && !/NaN|undefined|Infinity|\{(?![xy]\})\w+\}/.test(d), `${fig.name} describe ${lang}: ${d}`);
  }
});

// ---- na-merge ----

test("na-merge opens on the chapter's OR-Set example before its two merges", () => {
  assert.equal(M0.kind, "or");
  assert.equal(M0.n, 2);
  assert.equal(M0.log, WORKED_START.or);
  // Both orders of the two merges continue the opening log.
  assert.ok(WORKED.or.startsWith(`${M0.log} `) && WORKED.orOther.startsWith(`${M0.log} `));
  assert.equal(mg.describe(state(M0), "zh"), "OR-集合，2 个副本。A 的值是 { }；B 的值是 {x}。副本收到的更新还不相同：A 缺更新 3；B 缺更新 2。互相合并之后才会相同。");
  const out = mg.render(state(M0), "zh");
  // A holds x·a1 added and removed; B holds x·a1 and x·b1, nothing removed.
  assert.equal(out.match(/na-pair na-E-A/g)?.length, 1);
  assert.equal(out.match(/na-pair na-R-A/g)?.length, 1);
  assert.equal(out.match(/na-pair na-E-B/g)?.length, 2);
  assert.equal(out.match(/na-pair na-R-B/g), null);
  assert.match(out, /4\. B：加入 x，更新 3/);
});

test("na-merge: the two orders of the merges end in the same state, as the trace says", () => {
  const a = mg.snapshots!["a-then-b"](M0) as MP, b = mg.snapshots!["b-then-a"](M0) as MP;
  const fa = replay("or", 2, a.log), fb = replay("or", 2, b.log);
  assert.deepEqual(fa.states, fb.states);
  for (const s of fa.states) assert.deepEqual(s, { E: ["x:a1", "x:b1"], R: ["x:a1"] });
  const said = "OR-集合，2 个副本。A 的值是 {x}；B 的值是 {x}。所有副本都收到了更新 1、2、3，状态相同，值都是 {x}。";
  assert.equal(mg.describe(state(a), "zh"), said);
  assert.equal(mg.describe(state(b), "zh"), said);
});

test("na-merge: the counter snapshots and the two naive counters", () => {
  const d = (k: string) => mg.describe(state(mg.snapshots![k](M0)), "zh");
  assert.equal(d("g-counter"), "G-计数器，2 个副本。A 的值是 3；B 的值是 3。所有副本都收到了更新 1、2、3，状态相同，值都是 3。");
  assert.equal(d("pn-counter"), "PN-计数器，2 个副本。A 的值是 1；B 的值是 1。所有副本都收到了更新 1、2、3，状态相同，值都是 1。");
  assert.equal(d("max-loses"), "单个整数，按最大值合并，2 个副本。A 的值是 1；B 的值是 1。值是 1，但一共做过 2 次增加：按最大值合并收敛了，却丢了更新。");
  assert.equal(d("sum-twice"), "单个整数，按加法合并，2 个副本。A 的值是 3；B 的值是 1。A 收到了 2 次增加，值却是 3：更新 2 经不止一次合并到达 A，被计了 2 次（按加法合并不是幂等的）。副本收到的更新还不相同：B 缺更新 1。按加法合并，互相合并之后值也不一定相同。");
  // Each replica merges the other once: B's own update comes back and is counted
  // twice, and the readout says both that and that the two replicas do not converge.
  assert.equal(d("sum-back"), "单个整数，按加法合并，2 个副本。A 的值是 2；B 的值是 3。B 收到了 2 次增加，值却是 3：B 自己的更新 2 随别的副本的状态回来，被计了 2 次（按加法合并不是幂等的）。所有副本都收到了更新 1、2，值却不同（2、3）：强收敛不成立。");
  assert.equal(d("three-replicas"), "PN-计数器，3 个副本。A 的值是 2；B 的值是 1；C 的值是 1。副本收到的更新还不相同：A 缺更新 3。互相合并之后才会相同。B 与 C 收到的更新相同，值也相同。");
  assert.match(mg.describe(state(mg.snapshots!["three-replicas"](M0)), "en"), /merged each other's states\. B and C have/);
});

test("na-merge: each button is offered only where the type has that update", () => {
  for (const kind of ["g", "pn", "or", "max", "sum"]) {
    const p = { ...M0, kind, log: WORKED_START[kind as keyof typeof WORKED_START] };
    assert.equal(on(mg, "+1", p), kind !== "or", kind);
    assert.equal(on(mg, "−1", p), kind === "pn", kind);
    assert.equal(on(mg, "Add the element", p), kind === "or", kind);
  }
  // Remove needs the element present at the selected replica: x is gone at A, present at B.
  assert.equal(on(mg, "Remove the element", M0), false);
  assert.equal(on(mg, "Remove the element", { ...M0, at: "B" }), true);
  assert.equal(on(mg, "Remove the element", { ...M0, at: "B", elem: "y" }), false);
  // A replica cannot merge itself.
  assert.equal(on(mg, "Merge into the selected replica", M0), true);
  assert.equal(on(mg, "Merge into the selected replica", { ...M0, from: "A" }), false);
  assert.equal(on(mg, "Undo", { ...M0, log: "" }), false);
  assert.equal(on(mg, "Clear", { ...M0, log: "" }), false);
  // The buttons append what their labels say.
  assert.equal(act(mg, "Merge into the selected replica").run(M0).log, `${M0.log} A<B`);
  assert.equal(act(mg, "Add the element").run({ ...M0, elem: "y" }).log, `${M0.log} A+y`);
  assert.equal(act(mg, "Remove the element").run({ ...M0, at: "B" }).log, `${M0.log} B-x`);
  assert.equal(act(mg, "+1").run({ ...M0, kind: "pn", log: "" }).log, "A+");
  assert.equal(act(mg, "−1").run({ ...M0, kind: "pn", at: "C", n: 3, log: "" }).log, "C-");
  assert.equal(act(mg, "Undo").run(M0).log, "A+x B<A A-x");
  assert.equal(act(mg, "Clear").run(M0).log, "");
  // Merging A into B after the opening is the first of the two merges; doing both gives the trace's end.
  const one = act(mg, "Merge into the selected replica").run(M0) as MP;
  const both = act(mg, "Merge into the selected replica").run({ ...one, at: "B", from: "A" }) as MP;
  assert.equal(both.log, WORKED.or);
});

test("na-merge: a step the type cannot take is logged as refused, and changes nothing", () => {
  const p = { ...M0, log: `${M0.log} A-x` };
  assert.deepEqual(replay("or", 2, p.log).states, replay("or", 2, M0.log).states);
  assert.match(mg.render(state(p), "zh"), />5\. A：删除 x（不能执行）</);
  assert.match(mg.render(state(p), "en"), />5\. A: remove x \(not possible\)</);
});

test("na-merge: a click on a replica selects it; changing the type loads its opening steps", () => {
  const b = mg.pointer!(M0, { phase: "click", x: 0, y: 0, w: 660, target: "r1" }) as MP;
  assert.equal(b.at, "B");
  assert.equal(b.from, "A"); // it was B, which cannot merge into itself: the two swap
  assert.equal(mg.pointer!(M0, { phase: "click", x: 0, y: 0, w: 660, target: "r0" }), null);
  assert.equal(mg.pointer!(M0, { phase: "click", x: 0, y: 0, w: 660 }), null);
  assert.equal(mg.pointer!(M0, { phase: "down", x: 0, y: 0, w: 660, target: "r1" }), null);
  // With two replicas there is no C to click.
  assert.equal(mg.pointer!(M0, { phase: "click", x: 0, y: 0, w: 660, target: "r2" }), null);
  for (const kind of ["g", "pn", "or", "max", "sum"] as const) {
    assert.equal((mg.update!({ ...M0, kind }, "kind") as MP).log, WORKED_START[kind]);
  }
  // The selected replica has the magenta frame.
  assert.match(mg.render(state(b), "zh"), /stroke-width="2.4"[^>]*na-panel-B|na-panel-B[^>]*stroke-width="2.4"/);
});

test("na-merge: a control that does not apply changes nothing else, and the readout says why", () => {
  const press = (p: MP) => mg.actions!.filter((a) => a.enabled?.(p as never) ?? true).map((a) => a.label.en);
  // Going to two replicas removes C's steps and says how many; the selection that
  // named C stays as it was, so no button acts on A or B in its place.
  const three = { ...M0, kind: "pn", n: 2, at: "C", from: "C", log: "A+ C- B<C A<B" };
  const two = mg.update!(three, "n") as MP;
  assert.equal(two.log, "A+ A<B");
  assert.equal(two.at, "C");
  assert.equal(two.note, "drop:2");
  assert.deepEqual(press(two), ["Undo", "Clear"]);
  assert.equal(mg.describe(state(two), "zh"), "PN-计数器，2 个副本。A 的值是 1；B 的值是 0。改成 2 个副本时，涉及 C 的 2 步已从操作记录中删去。副本 C 只在副本数为 3 时存在，现在没有选中副本：更新和合并的按钮不出现。副本收到的更新还不相同：B 缺更新 1。互相合并之后才会相同。");
  assert.match(mg.render(state(two, 330), "zh"), /na-note/);
  // "Merge from" naming C leaves the update buttons on A and hides the merge.
  const fromC = { ...M0, kind: "pn", log: "A+", from: "C" };
  assert.deepEqual(press(fromC), ["+1", "−1", "Undo", "Clear"]);
  assert.match(mg.describe(state(fromC), "zh"), /“并入谁的状态”选的是副本 C，它只在副本数为 3 时存在：合并的按钮不出现。/);
  assert.match(mg.describe(state({ ...fromC, from: "A" }), "zh"), /不能并入自己：合并的按钮不出现。/);
  // The element for a counter: nothing changes but the note.
  const g = { ...M0, kind: "g", log: "A+ B<A" };
  const gy = mg.update!({ ...g, elem: "y" }, "elem") as MP;
  assert.equal(gy.log, g.log);
  assert.deepEqual(replay("g", 2, gy.log).states, replay("g", 2, g.log).states);
  assert.match(mg.describe(state(gy), "zh"), /“元素”只用于 OR-集合；计数器没有元素，所以什么也没有变。/);
  assert.equal((mg.update!({ ...M0, elem: "y" }, "elem") as MP).note, "");
  // The reason belongs to that one change: the next step, click or snapshot clears it.
  assert.equal((act(mg, "+1").run(gy) as MP).note, "");
  assert.equal((act(mg, "Undo").run(two) as MP).note, "");
  assert.equal((act(mg, "Clear").run(two) as MP).note, "");
  assert.equal((mg.pointer!(gy, { phase: "click", x: 0, y: 0, w: 660, target: "r1" }) as MP).note, "");
  for (const snap of Object.values(mg.snapshots!)) assert.equal((snap(gy) as MP).note, "");
  assert.equal((mg.update!(two, "kind") as MP).note, "");
  // Going from two to three replicas removes nothing.
  assert.equal((mg.update!({ ...M0, n: 3 }, "n") as MP).note, "");
});

test("na-merge: a broken result is drawn as a failed check, and only then", () => {
  const out = (k: string, w = 660) => mg.render(state(mg.snapshots![k](M0), w), "zh");
  for (const k of ["sum-twice", "sum-back", "max-loses"]) for (const w of [660, 330]) {
    const svg = out(k, w);
    const g = /<g class="na-verdict">([\s\S]*?)<\/g>/.exec(svg);
    assert.ok(g, `${k} ${w}`);
    assert.ok(g![1].includes(`stroke-dasharray="${MARK_DASH}"`), `${k} ${w}: dashed frame`);
  }
  assert.match(out("sum-back"), /强收敛不成立（A、B）/);
  assert.match(out("sum-twice"), /按加法合并：A 的值多于收到的增加/);
  assert.match(out("max-loses"), /按最大值合并：丢了增加/);
  for (const k of ["a-then-b", "b-then-a", "g-counter", "pn-counter", "three-replicas"]) assert.doesNotMatch(out(k), /na-verdict/, k);
  assert.doesNotMatch(mg.render(state(M0), "zh"), /na-verdict/);
});

// ---- na-invariant ----

test("na-invariant opens on the report's counterexample before any merge", () => {
  assert.equal(I0.log, `${NONNEG.setup} ${NONNEG.concurrent}`);
  assert.equal(inv.describe(state(I0), "zh"), "规则：各自检查本地副本。A：余额 0；B：余额 0；合并后：−1，不变量被破坏。每一次取出，执行它的副本的检查都通过了。");
  const out = inv.render(state(I0), "zh");
  // Each panel ends in a verdict: neutral where the invariant holds, the frame of
  // a failed check (dashed) where it is broken, which here is the merge.
  // The merged panel is framed plainly; the only dashes are the failed checks.
  assert.doesNotMatch(/<rect[^>]*na-ipanel-M[^>]*>/.exec(out)![0], /stroke-dasharray/);
  const checks = [...out.matchAll(/<g class="na-check na-check-(\w)">([\s\S]*?)<\/g>/g)].map((m) => [m[1], m[2]] as const);
  assert.deepEqual(checks.map(([k]) => k), ["A", "B", "M"]);
  for (const [k, g] of checks) {
    assert.equal(g.includes(`stroke-dasharray="${MARK_DASH}"`), k === "M", k);
    assert.match(g, k === "M" ? /余额不小于 0：不满足/ : /余额不小于 0：满足/);
  }
  assert.match(out, /余额 = \(1 \+ 0\) − \(1 \+ 1\) = −1/);
});

test("na-invariant: the same steps under the two other rules keep the invariant", () => {
  const d = (k: string) => inv.describe(state(inv.snapshots![k](I0)), "zh");
  assert.equal(d("own"), "规则：各自只动自己的份额。A：余额 0；B：余额 1；合并后：0，不变量成立。有 1 次取出被拒绝。");
  assert.equal(d("sync"), "规则：先同步再操作。A：余额 0；B：余额 0；合并后：0，不变量成立。有 1 次取出被拒绝。同步次数（每次都要等对方回答）：2。");
  assert.equal(d("ids"), "规则：各自检查本地副本。A：Stan:1；B：Mary:1；合并后：Mary:1、Stan:1，不变量被破坏。");
  assert.equal(d("ids-own"), "规则：各自只动自己的份额。A：Stan:A1；B：Mary:B1；合并后：Mary:B1、Stan:A1，不变量成立。");
  // The clashing records of the merge fail the check; under the own-share rule none clash.
  const ids = inv.render(state(inv.snapshots!.ids(I0)), "zh");
  assert.equal(ids.match(new RegExp(`<g class="na-clash na-clash-M">[^]*?stroke-dasharray="${MARK_DASH}"`, "g"))?.length, 2);
  assert.doesNotMatch(inv.render(state(inv.snapshots!["ids-own"](I0)), "zh"), /na-clash/);
  // The snapshots change the rule only; the steps are the opening's.
  assert.equal((inv.snapshots!.own(I0) as IP).log, I0.log);
  assert.equal((inv.snapshots!.sync(I0) as IP).log, I0.log);
  assert.match(inv.render(state(inv.snapshots!.sync(I0)), "zh"), /同步次数（每次都要等对方回答）：2/);
});

test("na-invariant: each button is offered only in its scenario, and start over returns to the setup", () => {
  const ids = inv.snapshots!.ids(I0) as IP;
  for (const en of ["Withdraw 1", "Deposit 1"]) {
    assert.equal(on(inv, en, I0), true);
    assert.equal(on(inv, en, ids), false);
  }
  assert.equal(on(inv, "Insert a record", I0), false);
  assert.equal(on(inv, "Insert a record", ids), true);
  // Each replica has three names to insert.
  assert.equal(on(inv, "Insert a record", { ...ids, log: "A+ A+ A+" }), false);
  assert.equal(on(inv, "Insert a record", { ...ids, log: "A+ A+ A+", at: "B" }), true);
  assert.equal(act(inv, "Withdraw 1").run({ ...I0, at: "B" }).log, `${I0.log} B-`);
  assert.equal(act(inv, "Merge the other replica's state into it").run(I0).log, `${I0.log} A<B`);
  assert.equal(act(inv, "Start over").run(I0).log, BALANCE_SETUP);
  assert.equal(act(inv, "Start over").run(ids).log, "");
  assert.equal(act(inv, "Undo").run(I0).log, "A+ B<A A-");
  // Changing the scenario loads its opening steps; changing the rule keeps the steps.
  assert.equal((inv.update!({ ...I0, scenario: "ids" }, "scenario") as IP).log, "A+ B+");
  assert.equal((inv.update!({ ...I0, scenario: "balance", log: "A+" }, "scenario") as IP).log, I0.log);
  assert.equal((inv.update!({ ...I0, rule: "sync" }, "rule") as IP).log, I0.log);
  // After the merges the counterexample converges to −1 in either order.
  for (const m of [NONNEG.merges, parse(NONNEG.merges).reverse().join(" ")]) {
    assert.match(inv.describe(state({ ...I0, log: `${I0.log} ${m}` }), "zh"), /A：余额 −1；B：余额 −1；合并后：−1，不变量被破坏/);
  }
});

test("na-invariant: a click on a replica panel selects it; the merged panel is not a replica", () => {
  const b = inv.pointer!(I0, { phase: "click", x: 0, y: 0, w: 660, target: "rB" }) as IP;
  assert.equal(b.at, "B");
  assert.equal(inv.pointer!(I0, { phase: "click", x: 0, y: 0, w: 660, target: "rA" }), null);
  assert.equal(inv.pointer!(I0, { phase: "click", x: 0, y: 0, w: 660 }), null);
  const out = inv.render(state(b), "zh");
  assert.match(out, /data-fig-hit="rA"/);
  assert.match(out, /data-fig-hit="rB"/);
  assert.doesNotMatch(out, /data-fig-hit="rM"/);
  assert.match(out, /stroke-width="2.4"[^>]*na-ipanel-B|na-ipanel-B[^>]*stroke-width="2.4"/);
});
