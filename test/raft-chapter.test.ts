// Chapter 4 (zh/coordination/04-raft.md) against the simulation and the Go
// code: the tables of its worked examples are read from the chapter and
// compared with the runs they describe, the Go excerpts must be verbatim
// slices of code/raft/raft.go, and every conclusion and number of the
// exercises' solutions is recomputed.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Cluster, runScript, type Frame } from "../src/sim/raft-cluster.ts";
import { FIG7_NAMES, FIG7_START, figure7, figure8, type Ending } from "../src/sim/raft-scenarios.ts";
import { pauses, play } from "../src/sim/raft-play.ts";
import { SAFE } from "../src/sim/raft.ts";

const md = readFileSync(new URL("../zh/coordination/04-raft.md", import.meta.url), "utf8");
const goSource = readFileSync(new URL("../code/raft/raft.go", import.meta.url), "utf8").split("\n");

// The fenced div that starts with the attribute #id, up to its closing ":::".
function block(id: string): string {
  const i = md.indexOf(`#${id} `);
  assert.ok(i >= 0, `no block #${id} in the chapter`);
  return md.slice(i, md.indexOf("\n:::", i));
}
// An exercise with its solution, which holds a fenced div of its own.
function exercise(id: string): string {
  const i = md.indexOf(`#${id} `);
  assert.ok(i >= 0, `no exercise #${id} in the chapter`);
  return md.slice(i, md.indexOf("\n:::\n:::", i));
}
// The body rows of the first table in that block, as trimmed cells.
function table(id: string): string[][] {
  return block(id).split("\n").filter((l) => l.startsWith("|")).slice(2).map((l) => l.slice(1, -1).split("|").map((c) => c.trim()));
}
const ROLE = { leader: "领", follower: "跟", candidate: "候" } as const;
const nums = (s: string) => s.split(/\s+/).filter(Boolean).map(Number);

// ---- @ex-rf-failover: five servers, one election, one change of leader --------

test("ex-rf-failover: each row is the state of the operable cluster after those ticks", () => {
  const rows = table("ex-rf-failover");
  const actions: Array<[string, string]> = [
    ["1 至 9", "t9"], ["10", "t10"], ["11 至 25", "t25 p p"], ["26 至 28", "t25 p p t3 c2"], ["29 至 38", "t25 p p t3 c2 t10"], ["39", "t25 p p t3 c2 t11"],
  ];
  assert.deepEqual(rows.map((r) => r[0]), actions.map((a) => a[0]));
  for (const r of rows) {
    const c = play(5, 1, actions.find((a) => a[0] === r[0])![1]).cluster;
    const cells = c.nodes.slice(1).map((n, i) => (c.down[i + 1] ? `× ${n.currentTerm}` : `${ROLE[n.role]} ${n.currentTerm}`));
    assert.deepEqual(cells, r.slice(2), `ticks ${r[0]}`);
  }
  // The timeouts drawn at the start, as the example's first sentence gives them.
  const drawn = block("ex-rf-failover").match(/超时依次是 ([\d、]+) 个周期/)![1].split("、").map(Number);
  assert.deepEqual(new Cluster(5, 1).nodes.slice(1).map((n) => n.electionTimeout), drawn);
  // The rows that say there is no leader are the pauses of the run.
  assert.deepEqual(pauses(play(5, 1, "t25 p p t3 c2 t11").ticks), [[1, 9], [29, 38]]);
  // S2 commits both commands in tick 25; the followers learn it from the heartbeat of tick 28.
  assert.equal(play(5, 1, "t25 p p").cluster.nodes[2].commitIndex, 2);
  assert.ok(play(5, 1, "t25 p p t2").cluster.nodes.slice(1).some((n) => n.commitIndex < 2));
  assert.deepEqual(play(5, 1, "t25 p p t3").cluster.nodes.slice(1).map((n) => n.commitIndex), [2, 2, 2, 2, 2]);
});

test("fig-rf-cluster: its first position, the timeouts, and the crashes the text suggests", async () => {
  const fig = (await import("../src/figures/rf-cluster.ts")).default;
  const log = (fig.params as Record<string, { default: unknown }>).log.default as string;
  const start = play(5, 1, log);
  assert.equal(start.ticks.length, 68); // "初始画面停在第 68 个周期"
  assert.deepEqual(start.ticks.slice(0, 39), play(5, 1, "t25 p p t3 c2 t11").ticks, "the first 39 ticks are the example's");
  // Three servers of five still elect a leader; two do not, however long they wait.
  const three = play(5, 1, `${log} c1 t40`);
  assert.equal(three.cluster.leader(), 3);
  assert.equal(three.cluster.nodes[3].currentTerm, 3);
  const two = play(5, 1, `${log} c1 t40 c3 t100`);
  assert.equal(two.cluster.leader(), 0);
  assert.deepEqual(pauses(two.ticks).at(-1), [109, 208]);
  // "超时在 10 至 19 个周期之间随机抽取"
  for (let seed = 1; seed <= 50; seed++) {
    for (const n of new Cluster(5, seed).nodes.slice(1)) assert.ok(n.electionTimeout >= 10 && n.electionTimeout <= 19);
  }
  // Switching to equal timeouts shows what the text says: "60 个周期后五台都是任期 6 的候选人".
  const p = { servers: 5, timeouts: "equal", pick: 1, log };
  const eq = fig.update!(p, "timeouts") as typeof p;
  const after = play(5, "fixed", eq.log);
  assert.equal(after.ticks.length, 60);
  assert.deepEqual(after.cluster.nodes.slice(1).map((n) => `${n.role}${n.currentTerm}`), Array(5).fill("candidate6"));
  assert.match(md, /60 个周期后五台都是任期 6 的候选人/);
  // Undo takes back one press: two presses of ten ticks, one undo, ten ticks more than before.
  const press = (q: typeof p, label: string) => fig.actions!.find((a) => a.label.en === label)!.run(q) as typeof p;
  const twice = press(press(p, "10 ticks"), "10 ticks");
  assert.equal(play(5, 1, press(twice, "Undo the last action").log).ticks.length, 78);
  // The chooser and its button crash and restart a server without a pointer.
  const crashed = press({ ...p, pick: 4 }, "Crash or restart the selected server");
  assert.ok(play(5, 1, crashed.log).cluster.down[4]);
  assert.ok(!play(5, 1, press(crashed, "Crash or restart the selected server").log).cluster.down[4]);
});

// ---- @ex-rf-repair: Figure 7 of the paper -------------------------------------

// The indices at which a server's log lost or replaced an entry during the run.
function removed(frames: Frame[], k: number): number[] {
  const out = new Set<number>();
  for (let i = 1; i < frames.length; i++) {
    const a = frames[i - 1].nodes[k].log, b = frames[i].nodes[k].log;
    a.forEach((e, j) => { if (!b[j] || b[j].term !== e.term || b[j].cmd !== e.cmd) out.add(j + 1); });
  }
  return [...out].sort((x, y) => x - y);
}
// As the table writes a list of indices: 无, 11, 11、12, 4 至 11.
const indices = (xs: number[]) =>
  xs.length === 0 ? "无" : xs.length > 2 && xs.at(-1)! - xs[0] === xs.length - 1 ? `${xs[0]} 至 ${xs.at(-1)}` : xs.join("、");

test("ex-rf-repair: the table is the run of TestFigure7", () => {
  const run = figure7();
  const tr = run.cluster.trace!.map((l) => l.split("\n")[0]);
  const rows = table("ex-rf-repair");
  assert.deepEqual(rows.map((r) => r[0].split(" ")[0]), ["S2", "S3", "S4", "S5", "S6", "S7"]);
  for (const [server, log, rejections, firstOk, gone] of rows) {
    const [s, paper] = server.split(" ");
    const k = Number(s.slice(1));
    assert.equal(paper, `(${FIG7_NAMES[k]})`, s);
    assert.deepEqual(nums(log), FIG7_START[k - 1].log.map((e) => e.term), s);
    assert.equal(tr.filter((l) => l.includes(`AppendEntriesReply ${s}->S1 t8 success=false`)).length, Number(rejections), s);
    const ok = tr.find((l) => l.includes(`AppendEntriesReply ${s}->S1 t8 success=true`))!;
    assert.equal(ok.match(/prev=(\d+)/)![1], firstOk, s);
    assert.equal(indices(removed(run.frames, k - 1)), gone, s);
  }
  // S1 starts with its own log and every nextIndex at 11: the first AppendEntries check index 10, term 6.
  assert.deepEqual(nums(block("ex-rf-repair").match(/各条目的任期是 ([\d ]+)；/)![1]), FIG7_START[0].log.map((e) => e.term));
  assert.ok(tr.filter((l) => /^(deliver|lost) AppendEntries S1->/.test(l)).slice(0, 6).every((l) => l.includes("prev=(10,t6)")));
  // S1 wins with the votes of S2, S3 and S6: S4 refuses, and S7's vote arrives after S1 has won.
  const won = run.frames.findIndex((f) => f.nodes[0].role === "leader");
  assert.equal(tr[won - 1], "deliver RequestVoteReply S6->S1 t8 granted=true");
  assert.deepEqual(tr.slice(0, won).filter((l) => /RequestVoteReply .* granted=true/.test(l)).map((l) => l.match(/S(\d)->/)![1]), ["2", "3", "6"]);
  // y=8 is committed on the successes of S2, S3 and S4: with S1, four of seven.
  const proposed = tr.findIndex((l) => l.startsWith("propose \"y=8\" at S1"));
  const commit = run.frames.findIndex((f) => f.nodes[0].commitIndex === 11);
  assert.ok(proposed > 0 && commit > proposed);
  assert.deepEqual(tr.slice(proposed, commit).filter((l) => /AppendEntriesReply .* success=true .*match=11$/.test(l)).map((l) => l.match(/S(\d)->/)![1]), ["2", "3", "4"]);
});

test("fig-rf-repair: its first position is S6's first success, with S3 and S7 still probed", () => {
  const tr = figure7().cluster.trace!.map((l) => l.split("\n")[0]);
  const ok = (s: string) => tr.findIndex((l) => l.includes(`AppendEntriesReply ${s}->S1 t8 success=true`));
  const s6 = ok("S6");
  assert.ok(s6 > 0 && ok("S3") > s6 && ok("S7") > s6);
});

// ---- @ex-rf-fig8: Figure 8 of the paper --------------------------------------

test("ex-rf-fig8: the table is the run of TestFigure8, both endings", () => {
  const cell = (f: Frame, k: number) => {
    const n = f.nodes[k];
    return `${n.down ? "×" : ROLE[n.role]} ${n.term}：${n.log.map((e) => e.term).join("")}`;
  };
  const rows = table("ex-rf-fig8");
  const runs = { d: figure8("d", SAFE), e: figure8("e", SAFE) };
  // The seven common steps and the four of ending (d) read the run of (d); the five of (e) read (e).
  const keyOf = (r: string[], i: number): [Ending, number] => (r[1].startsWith("（e）") ? ["e", Number(r[0]) - 1] : ["d", i]);
  assert.equal(rows.length, 16);
  rows.forEach((r, i) => {
    const [end, k] = keyOf(r, i);
    const run = runs[end], f = run.frames[run.stepEnds[k]], step = run.steps[k];
    assert.equal(Number(r[0]), k + 1);
    // The step's own words, then the highest committed index where it grows.
    const before = k === 0 ? 0 : run.frames[run.stepEnds[k - 1]].committed.length;
    const grows = f.committed.length > before ? `；提交到索引 ${f.committed.length}` : "";
    assert.equal(r[1], `（${step.phase}）${step.zh}${grows}`, `row ${i + 1}`);
    assert.deepEqual(r.slice(2), [0, 1, 2, 3, 4].map((j) => cell(f, j)), `row ${i + 1}`);
  });
});

// ---- @sec-rf-go: the excerpts are the code ------------------------------------

test("sec-rf-go: every Go excerpt is a contiguous, unchanged slice of raft.go of at most 40 lines", () => {
  const blocks = [...md.matchAll(/```go\n([\s\S]*?)\n```/g)].map((m) => m[1].split("\n"));
  assert.equal(blocks.length, 4);
  for (const b of blocks) {
    assert.ok(b.length <= 40, `${b.length} lines from "${b[0]}"`);
    const at = goSource.findIndex((l, i) => b.every((x, j) => goSource[i + j] === x));
    assert.ok(at >= 0, `not a slice of raft.go: "${b[0]}"`);
  }
  // The links point at the code that exists.
  for (const m of md.matchAll(/\]\(\.\.\/\.\.\/(code\/raft\/[\w.]+)\)/g)) {
    assert.ok(readFileSync(new URL(`../${m[1]}`, import.meta.url)).length > 0, m[1]);
  }
});

// ---- The random tester: the numbers the chapter quotes ---------------------

test("sec-rf-safety: the random test's numbers are those test/raft.test.ts pins", () => {
  const p = md.slice(md.indexOf("本书还让一个随机测试程序安排事件"));
  const para = p.slice(0, p.indexOf("\n"));
  assert.match(para, /在 3 台和 5 台服务器上各运行 1,000 次、每次 3,000 个事件/);
  assert.match(para, /3 台的 1,000 次中有 51 次、5 台的有 6 次违反领导者完整性/);
  assert.match(para, /去掉选举限制，分别是 954 次和 897 次/);
  const pinned = readFileSync(new URL("./raft.test.ts", import.meta.url), "utf8");
  assert.match(pinned, /const RUNS = 1000, EVENTS = 3000;/);
  assert.match(pinned, /\[51, 6\]/);
  assert.match(pinned, /\[954, 897\]/);
});

// ---- The exercises ---------------------------------------------------------

test("exr-rf-vote: who can win among the five running servers of Figure 7", () => {
  const c = Cluster.from(FIG7_START);
  const running = [2, 3, 4, 6, 7];
  const last = (k: number) => [c.nodes[k].lastLogIndex(), c.nodes[k].termAt(c.nodes[k].lastLogIndex())];
  const votes: Record<number, number> = Object.fromEntries(running.map((k) => {
    const [i, t] = last(k);
    return [k, running.filter((v) => v === k || c.nodes[v].candidateUpToDate(i, t)).length];
  }));
  assert.deepEqual({ ...votes }, { 2: 4, 3: 2, 4: 5, 6: 3, 7: 1 }); // a copy: the assertion would narrow votes' type
  const sol = exercise("exr-rf-vote").slice(exercise("exr-rf-vote").indexOf("::: solution"));
  // The last entries the solution lists, as (index, term).
  const listed = [...sol.matchAll(/S(\d) \(([a-f])\) 是 \((\d+), (\d+)\)/g)];
  assert.deepEqual(listed.map((m) => Number(m[1])), running);
  for (const m of listed) {
    const k = Number(m[1]);
    assert.equal(m[2], FIG7_NAMES[k]);
    assert.deepEqual([Number(m[3]), Number(m[4])], last(k));
  }
  // The votes, sentence by sentence, and who can win (four of seven).
  const said = [...sol.matchAll(/(S\d)[^。]*?得 (\d) 票/g)].map((m) => [Number(m[1].slice(1)), Number(m[2])]);
  assert.deepEqual(said, [[4, 5], [2, 4], [6, 3], [3, 2]]);
  for (const [k, n] of said) assert.equal(votes[k], n);
  assert.match(sol, /S7 只有自己一票/);
  assert.match(sol, /S6、S3、S7 都不能当选/);
  assert.deepEqual(running.filter((k) => votes[k] >= 4), [2, 4]);
});

test("exr-rf-forget: a server that forgets its vote gives term 1 two leaders", () => {
  const lines = ["timeout S1", "deliver", "deliver -1", "dropAll", "forget S2", "timeout S3", "deliver -1", "deliver -1"];
  const r = runScript(3, lines);
  const at = (k: number) => r.frames[r.lineEnds[k]];
  assert.equal(at(2).nodes[0].role, "leader"); // S1 wins on S2's vote
  assert.deepEqual(at(2).net.map((m) => `${m.kind} S${m.from}->S${m.to}`).sort(),
    ["AppendEntries S1->S2", "AppendEntries S1->S3", "RequestVote S1->S3"]); // the three messages then lost
  assert.deepEqual([at(4).nodes[1].term, at(4).nodes[1].votedFor], [1, 0]); // S2 restarts in term 1 with no vote
  assert.equal(at(4).nodes[2].term, 0);
  assert.equal(at(5).nodes[2].term, 1); // S3 goes from term 0 to term 1
  assert.deepEqual(r.cluster.nodes.slice(1).map((n) => `${n.role}${n.currentTerm}`), ["leader1", "follower1", "leader1"]);
  // The checker first notes the lost vote and the changed vote, which the
  // protocol never causes, then the second leader of term 1.
  assert.deepEqual(r.cluster.check.violations.map((v) => v.split(":")[0]), ["persistence", "persistence", "Election Safety"]);
  assert.match(r.cluster.check.violations[2], /^Election Safety: S1 and S3 were both leaders in term 1/);
});

test("exr-rf-members: one server at a time keeps majorities intersecting, two do not", () => {
  const majorities = (n: number) => {
    const out: number[] = [];
    for (let s = 1; s < 1 << n; s++) {
      let k = 0;
      for (let b = s; b; b >>= 1) k += b & 1;
      if (k > n / 2) out.push(s);
    }
    return out;
  };
  const meet = (n: number, m: number) => majorities(n).every((a) => majorities(m).every((b) => (a & b) !== 0));
  for (let n = 1; n <= 8; n++) {
    assert.ok(meet(n, n + 1), `${n} to ${n + 1}`); // adding one, the servers numbered 1..n kept
    assert.equal(Math.floor(n / 2) + Math.floor((n + 1) / 2), n);
  }
  // From three to five: {S1, S2} and {S3, S4, S5}.
  assert.equal(meet(3, 5), false);
  assert.ok(majorities(3).includes(0b00011) && majorities(5).includes(0b11100));
});
