// The chapter 5 figures, operated through their own controls: each snapshot,
// click and button does what the text and the captions say it does.

import { test } from "node:test";
import assert from "node:assert/strict";
import generals from "../src/figures/bz-generals.ts";
import quorum from "../src/figures/bz-quorum.ts";
import race from "../src/figures/bz-race.ts";
import quality from "../src/figures/bz-quality.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const defaults = (f: Any) => Object.fromEntries(Object.entries(f.params).map(([k, v]) => [k, (v as Any).default]));
const st = (p: Any, w = 660) => ({ p, t: 0, w, uid: "t", lang: "zh" as const });
const snap = (f: Any, k: string) => f.snapshots[k](defaults(f));
const said = (f: Any, p: Any, w = 660) => f.describe(st(p, w), "zh");

test("bz-generals: the default is the first run of the three-general argument", () => {
  const p = defaults(generals);
  assert.deepEqual([p.n, p.protocol, p.traitor, p.order, p.lie], [3, "om", "2", "A", "R"]);
  assert.match(said(generals, p), /副官 1 收到指挥官说进攻、副官 2 说撤退，决定撤退（没有多数，默认撤退）/);
  assert.match(said(generals, p), /IC2 不成立/);
});

test("bz-generals: the commander snapshot gives lieutenant 1 the same messages", () => {
  const c = snap(generals, "commander");
  assert.match(said(generals, c), /副官 1 收到指挥官说进攻、副官 2 说撤退/);
  assert.match(said(generals, c), /IC1 成立/);
  // Without relaying, the same traitor splits the lieutenants.
  assert.match(said(generals, snap(generals, "norelay")), /IC1 不成立：副官 1 进攻，副官 2 撤退/);
});

test("bz-generals: four generals hold, whoever the traitor is", () => {
  assert.match(said(generals, snap(generals, "four")), /IC1 成立：忠诚的副官都进攻。IC2 成立/);
  const fc = said(generals, snap(generals, "fourCommander"));
  assert.match(fc, /IC1 成立：忠诚的副官都撤退/);
  // Every press of "next lie" for the traitorous commander keeps IC1.
  const next = generals.actions!.find((a: Any) => a.label.zh === "叛徒换一种说法")!;
  let p: Any = snap(generals, "fourCommander");
  for (let k = 0; k < 27; k++) { p = next.run(p); assert.match(said(generals, p), /IC1 成立/); }
  assert.equal(p.lie, "ARR");
});

test("bz-generals: signed messages discard the forged report, and expose a lying commander", () => {
  const s = said(generals, snap(generals, "signed"));
  assert.match(s, /副官 2 说撤退（签名不符，丢弃），决定进攻（只有一个命令）/);
  assert.match(generals.render(st(snap(generals, "signed")), "zh"), /data-fig-hit="s0"/);
  assert.match(said(generals, snap(generals, "signedCommander")), /两个命令，默认撤退/);
});

test("bz-generals: a click cycles the traitor's message, and changing the traitor resets the lie", () => {
  const p = defaults(generals);
  const ptr = generals.pointer as Any;
  assert.equal(ptr(p, { phase: "click", target: "s0" }).lie, "-");
  assert.equal(ptr({ ...p, lie: "-" }, { phase: "click", target: "s0" }).lie, "A");
  assert.match(said(generals, { ...p, lie: "A" }), /IC2 成立/);
  assert.equal(generals.update!({ ...p, traitor: "0" } as Any, "traitor").lie, "AR");
  // Three generals have no lieutenant 3: choosing it brings in a fourth general,
  // and going back to three makes lieutenant 2 the traitor.
  const four = generals.update!({ ...p, n: 3, traitor: "3" } as Any, "traitor");
  assert.deepEqual([four.n, four.traitor, four.lie], [4, "3", "RR"]);
  const back = generals.update!({ ...p, n: 3, traitor: "3" } as Any, "n");
  assert.deepEqual([back.n, back.traitor, back.lie], [3, "2", "R"]);
  // The mirror run of the three-general table: L2 holds R and "A", and retreats.
  assert.match(said(generals, snap(generals, "mirror")), /副官 2 收到指挥官说撤退、副官 1 说进攻，决定撤退/);
  // The caption's path to execution 3: choose lieutenant 1 and the order to retreat,
  // in either order, from the default; the traitor then reports "attack".
  const t1 = generals.update!({ ...p, traitor: "1" } as Any, "traitor");
  const viaTraitor = generals.update!({ ...t1, order: "R" } as Any, "order");
  const o1 = generals.update!({ ...p, order: "R" } as Any, "order");
  const viaOrder = generals.update!({ ...o1, traitor: "1" } as Any, "traitor");
  for (const q of [viaTraitor, viaOrder]) assert.deepEqual(q, snap(generals, "mirror"));
  // Without relaying, a traitorous lieutenant sends nothing, and there is no lie to change.
  const nr = generals.update!({ ...p, protocol: "norelay" } as Any, "protocol");
  assert.equal(nr.lie, "");
  assert.equal(generals.actions![0].enabled!(nr), false);
});

test("bz-quorum: four replicas pass, three do not, and seven take quorums of five", () => {
  const p = defaults(quorum);
  assert.deepEqual([p.n, p.f, p.q], [4, 1, 3]);
  assert.match(said(quorum, p), /也还剩 1 个正确的副本.*两条都满足的 q：3。/);
  assert.match(said(quorum, snap(quorum, "three")), /共有的副本可能全是拜占庭的.*两条都满足的 q：没有。/);
  assert.match(said(quorum, snap(quorum, "seven")), /仍共有 3 个副本.*两条都满足的 q：5。/);
  // Quorums of four out of four cannot be gathered while one replica is silent.
  assert.match(said(quorum, { ...p, q: 4 }), /其余只有 3 个副本，凑不够 4 票/);
});

test("bz-race: the default and the snapshot quote Nakamoto's numbers and the exact race", () => {
  const p = defaults(race);
  assert.match(said(race, p), /Nakamoto 的公式 0\.0009137，不做泊松近似 0\.0017818/);
  assert.match(said(race, p), /Nakamoto 的公式要等 5 块，不做泊松近似要等 6 块/);
  const t = snap(race, "thirty");
  assert.match(said(race, t), /Nakamoto 的公式要等 24 块，不做泊松近似要等 32 块/);
  // The rings of the printed table appear at 10% and 30% only.
  assert.equal((race.render(st(p), "zh").match(/r="4.2"/g) ?? []).length, 11);
  assert.equal((race.render(st({ ...p, alpha: 0.2 }), "zh").match(/r="4.2"/g) ?? []).length, 0);
  // A click on the plot picks the nearest z.
  assert.equal((race.pointer as Any)(p, { phase: "click", target: "plot", data: { x: 7.4, y: 0.01 } }).z, 7);
});

test("bz-quality: the readout calls its long run one run, and another run changes the seed", () => {
  const p = defaults(quality);
  assert.match(said(quality, p), /这一次长跑 20,000 个区块，它占链的 43\.1%；α\/\(1−α\) = 42\.9%/);
  assert.match(said(quality, snap(quality, "third")), /它占链的 49\.8%/);
  const again = quality.actions![0].run(p as Any);
  assert.equal(again.seed, 2);
});

test("every figure renders every snapshot at both widths in both languages", () => {
  for (const f of [generals, quorum, race, quality] as Any[]) {
    const p = defaults(f);
    const states = [p, ...Object.values(f.snapshots ?? {}).map((s: Any) => s(p))];
    for (const q of states) for (const w of [660, 330]) for (const lang of ["zh", "en"]) {
      const svg = f.render({ ...st(q, w), lang }, lang);
      assert.ok(svg.startsWith("<svg") && svg.length > 1000, `${f.name} ${w} ${lang}`);
      assert.ok(!/NaN|undefined/.test(svg), `${f.name} ${w} ${lang}: NaN or undefined in the markup`);
    }
  }
});
