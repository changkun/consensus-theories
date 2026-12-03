// The Raft simulation behind the chapter's figures: the same scripted runs as
// the Go tests in code/raft, compared with them line by line; the numbers the
// chapter quotes from those runs; and random schedules on which the checker of
// Figure 3 must stay silent, unless a rule of §5.4 is switched off.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Cluster, Scheduler, randomRun, runScript, type ScriptRun } from "../src/sim/raft-cluster.ts";
import { NO_COMMIT_RULE, NO_ELECTION_RULE, SAFE, type Rules } from "../src/sim/raft.ts";
import { ELECTION, REPLICATION, SPLIT_VOTE, figure7, figure8, type Ending } from "../src/sim/raft-scenarios.ts";
import { pauses, play } from "../src/sim/raft-play.ts";
import type { Frame } from "../src/sim/raft-cluster.ts";

// ---- The same runs as the Go tests ------------------------------------------

function goTrace(name: string): string {
  return readFileSync(new URL(`./fixtures/raft/${name}.txt`, import.meta.url), "utf8");
}

// The TypeScript run written as the Go dump writes it (test/fixtures/raft/dump_test.go.txt).
function tsTrace(run: ScriptRun): string {
  const c = run.cluster;
  const lines = c.trace!.map((l) => l.split("\n")[0]).filter((l) => !/^S\d+ recovers/.test(l));
  lines.push("end:" + c.states(), "violations:", ...c.check.violations.map((v) => "  " + v));
  return lines.join("\n") + "\n";
}

const same = (name: string, run: ScriptRun) => assert.equal(tsTrace(run), goTrace(name), `${name}: the TypeScript run differs from the Go run`);

test("TestElection, TestSplitVote, TestReplication: the same events as in Go", () => {
  same("election", runScript(5, ELECTION));
  same("split-vote", runScript(3, SPLIT_VOTE));
  same("replication", runScript(5, REPLICATION));
});

test("TestFigure7: the same events as in Go", () => {
  same("figure7", figure7());
});

test("TestFigure8 and its rules switched off: the same events as in Go", () => {
  const names: Array<[string, Rules]> = [["safe", SAFE], ["no-commit-rule", NO_COMMIT_RULE], ["no-election-rule", NO_ELECTION_RULE]];
  for (const [name, rules] of names) {
    for (const end of ["d", "e"] as const) same(`figure8-${name}-${end}`, figure8(end, rules));
  }
});

// ---- The numbers the chapter quotes from the scripted runs -------------------

// One server as a table cell: role (l, f, c; x when down), term, the terms of
// its log, and its commitIndex when not 0. "l4:124/c3" is a leader of term 4
// whose log holds entries of terms 1, 2 and 4, the first three committed.
const cell = (n: Frame["nodes"][number]) => `${n.down ? "x" : n.role[0]}${n.term}:${n.log.map((e) => e.term).join("")}${n.commitIndex ? "/c" + n.commitIndex : ""}`;
const row = (f: Frame) => f.nodes.map(cell).join(" ");
// The trace lines without the states some of them carry on further lines.
const events = (run: { cluster: Cluster }) => run.cluster.trace!.map((l) => l.split("\n")[0]);
const countLines = (run: { cluster: Cluster }, re: RegExp) => events(run).filter((l) => re.test(l)).length;

test("TestElection and TestSplitVote: who wins, after how many ticks", () => {
  const e = runScript(5, ELECTION);
  assert.equal(countLines(e, /^tick S1$/), 19);
  assert.equal(e.cluster.leader(), 1);
  // S1 wins on the vote of S3, its third of five.
  const won = events(e).findIndex((l) => /RequestVoteReply S3->S1 t1 granted=true/.test(l));
  assert.ok(won > 0 && e.frames.findIndex((f) => f.nodes[0].role === "leader") === won + 1);

  const c = runScript(3, SPLIT_VOTE.slice(0, 4)).cluster;
  assert.deepEqual(c.nodes.slice(1).map((n) => [n.role, n.currentTerm]), [["candidate", 1], ["candidate", 1], ["candidate", 1]]);
  assert.deepEqual(c.nodes.slice(1).map((n) => n.electionTimeout), [11, 16, 16]);
  assert.equal(c.rounds(100), 11);
  assert.equal(c.leader(), 1);
  assert.equal(c.nodes[1].currentTerm, 2);
});

test("TestReplication: committed on the third success of five", () => {
  const r = runScript(5, REPLICATION);
  const f = r.frames;
  const firstCommit = f.findIndex((x) => x.nodes[0].commitIndex === 1);
  const ev = events(r);
  assert.equal(ev[firstCommit - 1], "deliver AppendEntriesReply S3->S1 t1 success=true prev=0 match=1");
  assert.equal(ev.slice(0, firstCommit).filter((l) => /AppendEntriesReply .* match=1$/.test(l)).length, 2);
  assert.deepEqual(r.cluster.nodes.slice(1).map((n) => n.commitIndex), [1, 1, 1, 1, 1]);
});

test("Figure 7: the votes, the rejections, the one commit", () => {
  const run = figure7();
  const tr = events(run);
  const grants = (ok: boolean) => tr.filter((l) => l.includes(`RequestVoteReply`) && l.endsWith(`granted=${ok}`)).map((l) => l.match(/S(\d)->/)![1]);
  assert.deepEqual(grants(true), ["2", "3", "6", "7"]);
  assert.deepEqual(grants(false), ["4"]); // log (c) is longer than S1's: not up to date
  const rejections: Record<string, number> = {};
  for (const l of tr) {
    const m = l.match(/AppendEntriesReply S(\d)->S1 t8 success=false/);
    if (m) rejections[`S${m[1]}`] = (rejections[`S${m[1]}`] ?? 0) + 1;
  }
  assert.deepEqual(rejections, { S2: 1, S3: 6, S6: 5, S7: 7 });
  assert.deepEqual(run.stepEnds.map((i) => run.frames[i].nodes[0].commitIndex), [0, 0, 0, 0, 11, 11]);
  // Before y=8, every follower that answers holds S1's ten entries, and
  // nothing is committed: no entry of term 8 is stored yet.
  assert.equal(row(run.frames[run.stepEnds[3]]),
    "l8:1114455666 f8:1114455666 f8:1114455666 f8:11144556666 x7:111445566677 f8:1114455666 f8:1114455666");
  assert.equal(row(run.frames.at(-1)!), Array.from({ length: 7 }, (_, i) => `${i ? "f" : "l"}8:11144556668/c11`).join(" "));
  // S5's entries of term 7 are replaced in one AppendEntries.
  assert.ok(tr.some((l) => l === "deliver AppendEntries S1->S5 t8 prev=(10,t6) entries=[8] commit=11"));
});

const FIG8: Record<string, string[]> = {
  "safe-d": [
    "l2:1 f2:1 f2:1 f2:1 f2:1", "l2:12 f2:12 f2:1 f2:1 f2:1", "x2:12 f3:12 f3:1 f3:1 l3:1", "x2:12 f3:12 f3:1 f3:1 l3:13",
    "c3:12 f3:12 f3:1 f3:1 x3:13", "l4:12 f4:12 f4:12 f3:1 x3:13", "l4:124 f4:12 f4:12 f3:1 x3:13",
    "x4:124 f4:12 f4:12 f4:1 c4:13", "x4:124 f5:13 f5:13 f5:13 l5:13", "f5:13 f5:13 f5:13 f5:13 l5:13",
    "f5:135/c3 f5:135/c3 f5:135/c3 f5:135/c3 l5:135/c3",
  ],
  "safe-e": [
    "l2:1 f2:1 f2:1 f2:1 f2:1", "l2:12 f2:12 f2:1 f2:1 f2:1", "x2:12 f3:12 f3:1 f3:1 l3:1", "x2:12 f3:12 f3:1 f3:1 l3:13",
    "c3:12 f3:12 f3:1 f3:1 x3:13", "l4:12 f4:12 f4:12 f3:1 x3:13", "l4:124 f4:12 f4:12 f3:1 x3:13",
    "l4:124/c3 f4:124 f4:124 f3:1 x3:13", "x4:124/c3 f4:124 f4:124 f4:1 c4:13", "x4:124/c3 f5:124 f5:124 f5:1 c5:13",
    "x4:124/c3 l6:124 f6:124 f6:124 f6:124", "x4:124/c3 l6:1246/c4 f6:1246/c4 f6:1246/c4 f6:1246/c4",
  ],
  "no-commit-rule-d": [
    "l2:1/c1 f2:1 f2:1 f2:1 f2:1", "l2:12/c1 f2:12/c1 f2:1 f2:1 f2:1", "x2:12/c1 f3:12/c1 f3:1 f3:1 l3:1/c1", "x2:12/c1 f3:12/c1 f3:1 f3:1 l3:13/c1",
    "c3:12 f3:12/c1 f3:1 f3:1 x3:13/c1", "l4:12/c2 f4:12/c1 f4:12 f3:1 x3:13/c1", "l4:124/c2 f4:12/c1 f4:12 f3:1 x3:13/c1",
    "x4:124/c2 f4:12/c1 f4:12 f4:1 c4:13", "x4:124/c2 f5:13/c1 f5:13 f5:13 l5:13/c2", "f5:13/c2 f5:13/c2 f5:13/c2 f5:13/c2 l5:13/c2",
    "f5:135/c3 f5:135/c3 f5:135/c3 f5:135/c3 l5:135/c3",
  ],
  "no-election-rule-e": [
    "l2:1 f2:1 f2:1 f2:1 f2:1", "l2:12 f2:12 f2:1 f2:1 f2:1", "x2:12 f3:12 f3:1 f3:1 l3:1", "x2:12 f3:12 f3:1 f3:1 l3:13",
    "c3:12 f3:12 f3:1 f3:1 x3:13", "l4:12 f4:12 f4:12 f3:1 x3:13", "l4:124 f4:12 f4:12 f3:1 x3:13",
    "l4:124/c3 f4:124 f4:124 f3:1 x3:13", "x4:124/c3 f4:124 f4:124 f4:1 c4:13", "x4:124/c3 f5:13 f5:13 f5:13 l5:13",
    "x4:124/c3 l6:13 f6:13 f6:13 f6:13", "x4:124/c3 l6:136/c3 f6:136/c3 f6:136/c3 f6:136/c3",
  ],
};

test("Figure 8: the state after every step, as the figure's table shows it", () => {
  const rulesOf: Record<string, Rules> = { safe: SAFE, "no-commit-rule": NO_COMMIT_RULE, "no-election-rule": NO_ELECTION_RULE };
  for (const [key, rows] of Object.entries(FIG8)) {
    const end = key.at(-1) as Ending, rules = rulesOf[key.slice(0, -2)];
    const run = figure8(end, rules);
    assert.deepEqual(run.stepEnds.map((i) => row(run.frames[i])), rows, key);
  }
  // Committed entries, by index and the term of the leader that committed them.
  const committed = (end: Ending, rules: Rules) => figure8(end, rules).frames.at(-1)!.committed.map((c) => `${c.entry.cmd}@${c.term}`);
  assert.deepEqual(committed("d", SAFE), ["x=1@5", "z=3@5", "v=5@5"]);
  assert.deepEqual(committed("e", SAFE), ["x=1@4", "y=2@4", "w=4@4", "u=6@6"]);
  assert.deepEqual(committed("d", NO_COMMIT_RULE), ["x=1@2", "y=2@4", "v=5@5"]);
  // The violations: none with both rules, some with either one switched off.
  const v = (end: Ending, rules: Rules) => figure8(end, rules).frames.at(-1)!.violations.length;
  assert.deepEqual([v("d", SAFE), v("e", SAFE), v("d", NO_COMMIT_RULE), v("e", NO_COMMIT_RULE), v("d", NO_ELECTION_RULE), v("e", NO_ELECTION_RULE)], [0, 0, 6, 0, 0, 12]);
});

test("the operable cluster: the default run and the snapshot of equal timeouts", () => {
  const a = play(5, 1, "t25 p p t3 c2 t40");
  assert.equal(a.ticks.findIndex((t) => t.leader) + 1, 10);
  assert.equal(a.ticks[9].leader, 2);
  assert.deepEqual(pauses(a.ticks), [[1, 9], [29, 38]]);
  assert.equal(a.cluster.leader(), 1);
  assert.equal(a.cluster.nodes[1].currentTerm, 2);
  // Both commands were committed before S2, their leader, crashed.
  assert.ok(a.cluster.down[2]);
  assert.deepEqual(a.cluster.nodes.slice(1).map((n) => n.commitIndex), [2, 2, 2, 2, 2]);
  // The timeouts the five servers draw at the start, and the election after the crash.
  assert.deepEqual(new Cluster(5, 1).nodes.slice(1).map((n) => n.electionTimeout), [11, 10, 15, 12, 12]);
  assert.deepEqual(play(5, 1, "t10").cluster.nodes.slice(1).map((n) => n.votedFor), [2, 2, 2, 2, 2]);
  const second = play(5, 1, "t25 p p t3 c2 t11");
  assert.deepEqual(second.note, { t: "tick", ticks: 11, elections: [{ id: 1, term: 2 }, { id: 4, term: 2 }], won: [{ id: 1, term: 2 }] });
  assert.deepEqual(second.cluster.nodes.slice(1).map((n) => n.votedFor), [1, 2, 1, 4, 1]); // S2's vote is of term 1: it is down
  const f = play(5, "fixed", "t60");
  assert.deepEqual(f.cluster.nodes.slice(1).map((n) => `${n.role}${n.currentTerm}`), Array(5).fill("candidate6"));
  assert.deepEqual(pauses(f.ticks), [[1, 60]]);
});

// ---- Random schedules ---------------------------------------------------------

// The adversary of code/raft/safety_test.go, ported (src/sim/raft-cluster.ts,
// Scheduler): it delivers any message in flight, loses or duplicates messages,
// advances clocks together or one at a time, proposes commands and then often
// cuts the leader off with a minority, crashes and restarts servers, and
// splits and heals the network. It never corrupts a message, and a crash keeps
// the persistent state. The chapter quotes these counts; they are properties
// of this adversary and these seeds, not of Raft. What matters is zero in the
// first line and not zero in the others.
const RUNS = 1000, EVENTS = 3000;
function violations(n: number, rules: Rules) {
  let bad = 0;
  for (let seed = 1; seed <= RUNS; seed++) {
    const r = randomRun(seed, n, EVENTS, rules);
    if (r.violation) {
      bad++;
      assert.match(r.violation, /^Leader Completeness:/, `seed ${seed}`); // the first property to fail
    }
  }
  return bad;
}

test("no random schedule breaks a property of Figure 3 (1000 runs of 3000 events, 3 and 5 servers)", () => {
  for (const n of [3, 5]) {
    let committed = 0, idle = 0, oneLeader = 0, noTruncation = 0;
    for (let seed = 1; seed <= RUNS; seed++) {
      const r = randomRun(seed, n, EVENTS, SAFE);
      assert.equal(r.violation, "", `seed ${seed}, ${n} servers, event ${r.step}`);
      committed += r.committed;
      if (r.committed === 0) idle++;
      if (r.leaders < 2) oneLeader++;
      if (r.truncations === 0) noTruncation++;
      // Every run has every fault the chapter says the adversary uses.
      for (const k of ["lost", "drop", "dup", "crash", "restart", "partition", "heal", "propose"] as const) {
        assert.ok((r.counts[k] ?? 0) > 0, `seed ${seed}, ${n} servers: no ${k}`);
      }
    }
    // The checks are not vacuous: entries are committed, leaders change, and
    // followers' logs are cut back, in almost every run.
    assert.ok(idle < RUNS / 10 && committed > 10 * RUNS, `${n} servers: ${idle} idle runs, ${committed} entries`);
    assert.ok(oneLeader < RUNS / 10, `${n} servers: ${oneLeader} runs with fewer than two leaders`);
    assert.ok(noTruncation < RUNS / 10, `${n} servers: ${noTruncation} runs without a truncated log`);
  }
});

test("with a rule of §5.4 switched off, random schedules break Leader Completeness", () => {
  assert.deepEqual([violations(3, NO_COMMIT_RULE), violations(5, NO_COMMIT_RULE)], [51, 6]);
  assert.deepEqual([violations(3, NO_ELECTION_RULE), violations(5, NO_ELECTION_RULE)], [954, 897]);
});

test("a seed gives the same run twice", () => {
  const a = new Cluster(5, 7).record(), b = new Cluster(5, 7).record();
  const sa = new Scheduler(a, 7), sb = new Scheduler(b, 7);
  for (let i = 0; i < 2000; i++) { sa.step(); sb.step(); }
  assert.deepEqual(a.trace, b.trace);
});

// ---- The figures --------------------------------------------------------------

test("the three figures render every position in both languages, at the widths of the static renders and a phone", async () => {
  const figs = await Promise.all(["rf-cluster", "rf-repair", "rf-fig8"].map(async (n) => (await import(`../src/figures/${n}.ts`)).default));
  for (const fig of figs) {
    const defaults = Object.fromEntries(Object.entries(fig.params as Record<string, { default: unknown }>).map(([k, v]) => [k, v.default]));
    const states = [defaults, ...Object.values((fig.snapshots ?? {}) as Record<string, (p: unknown) => unknown>).map((s) => s(defaults))];
    for (const p of states) {
      const n = fig.timeline ? fig.timeline.duration(p) : 0;
      for (let t = 0; t <= n; t++) {
        for (const lang of ["zh", "en"] as const) {
          for (const w of [330, 390, 660]) {
            const svg = fig.render({ p, t, w, uid: "u", lang }, lang);
            assert.match(svg, /^<svg[^>]*viewBox/, `${fig.name} t=${t}`);
            assert.doesNotMatch(svg, /undefined|NaN|\{[a-z]+\}/, `${fig.name} t=${t} ${lang}`);
          }
          assert.doesNotMatch(fig.describe({ p, t, w: 660, uid: "u", lang }, lang), /undefined|NaN|\{[a-z]+\}/, `${fig.name} t=${t} ${lang}`);
        }
      }
    }
  }
});

test("rf-cluster: cutting the leader off and healing", async () => {
  const fig = (await import("../src/figures/rf-cluster.ts")).default;
  const p = fig.snapshots!.cut(Object.fromEntries(Object.entries(fig.params).map(([k, v]) => [k, (v as { default: unknown }).default])) as never);
  const r = play(5, 1, p.log);
  const cells = r.cluster.nodes.slice(1).map((n) => `${n.role[0]}${n.currentTerm}:${n.log.map((e) => e.term).join("")}/c${n.commitIndex}`);
  assert.deepEqual(cells, ["f3:113/c3", "f3:113/c3", "f3:113/c3", "l3:113/c3", "f3:113/c3"]);
  assert.deepEqual(r.cluster.check.committed.map((c) => c.entry.cmd), ["k1=1", "k2=2", "k4=4"]); // k3, sent to the cut-off S2, is lost
  // The buttons: cutting off is offered only while the network is whole and a leader runs; healing only while it is split.
  const action = (label: string) => fig.actions!.find((a) => a.label.en === label)!;
  const enabled = (label: string, log: string) => action(label).enabled!({ ...p, log });
  assert.equal(enabled("Cut off the leader and one follower", "t25"), true);
  assert.equal(enabled("Cut off the leader and one follower", "t25 i"), false);
  assert.equal(enabled("Heal the network", "t25 i"), true);
  assert.equal(enabled("Heal the network", "t25 i h"), false);
  assert.equal(enabled("Client command", "t5"), false);
});

test("rf-fig8 names the broken property at the step where it breaks", async () => {
  const fig = (await import("../src/figures/rf-fig8.ts")).default;
  const d = (rules: string, end: string, t: number) => fig.describe({ p: { rules, end }, t, w: 660, uid: "u", lang: "zh" }, "zh");
  assert.match(d("no-commit-rule", "d", 9), /领导者完整性被破坏：S5 是任期 5 的领导者，日志里却没有在任期 4 提交的索引 2/);
  assert.match(d("no-election-rule", "e", 10), /领导者完整性被破坏：S5 是任期 5 的领导者/);
  for (let t = 0; t <= 12; t++) assert.doesNotMatch(d("safe", "e", t), /被破坏/);
});
