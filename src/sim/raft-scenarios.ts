// The scripted Raft runs of the chapter, as plain data in the script language
// of raft-cluster.ts. Each is the run of a Go test in code/raft/scenario_test.go,
// event for event: test/raft.test.ts replays every script and compares its
// trace with the trace of the Go run (test/fixtures/raft/). The chapter's
// tables, its figures, and the tests all read these lists.
//
// A step is a group of lines that the text and the figures treat as one thing
// happening; its label says what is done, never what results, because the
// same steps run with a rule of §5.4 switched off and then end otherwise.

import { entries, runScript, type Persistent, type ScriptRun } from "./raft-cluster.ts";
import { SAFE, type Rules } from "./raft.ts";

export interface Step {
  lines: string[];
  phase?: string; // Figure 8's (a) to (e)
  zh: string;
  en: string;
}

// ---- TestElection, TestSplitVote, TestReplication ----

// In a quiet cluster of five, S1's election timer fires first. Its four
// RequestVote messages arrive, then the votes of S2 and S3: three of five.
export const ELECTION = ["timeout S1", "deliver", "deliver", "deliver", "deliver", "deliver", "deliver", "deliverAll"];

// All three servers of a cluster time out together; each votes for itself and
// no one wins term 1. Lockstep rounds then run until a leader appears.
export const SPLIT_VOTE = ["timeout S1", "timeout S2", "timeout S3", "deliverAll", "rounds 100"];

// S1 leads and replicates one command; it is committed once S3's success
// arrives (three of five), and the followers apply it after the next heartbeat.
export const REPLICATION = [
  "timeout S1", "deliverAll", "propose S1 x=1", "deliver", "deliver", "deliver -2", "deliver -1", "deliverAll", "heartbeat S1", "deliverAll",
];

// ---- Figure 7 of the paper ----

// S1 holds the log of the leader for term 8; S2..S7 hold the follower logs
// (a)..(f) of the paper's Figure 7. S5, with log (d), led term 7 with the
// votes of S1, S2, S3 and its own, so those four are in term 7 with votedFor
// 5: a state a run can reach. S4's log is newer than S5's was, so it never
// voted for S5; S6 and S7 were down.
export const FIG7_START: Persistent[] = [
  { currentTerm: 7, votedFor: 5, log: entries(1, 1, 1, 4, 4, 5, 5, 6, 6, 6) },
  { currentTerm: 7, votedFor: 5, log: entries(1, 1, 1, 4, 4, 5, 5, 6, 6) },
  { currentTerm: 7, votedFor: 5, log: entries(1, 1, 1, 4) },
  { currentTerm: 6, votedFor: 0, log: entries(1, 1, 1, 4, 4, 5, 5, 6, 6, 6, 6) },
  { currentTerm: 7, votedFor: 5, log: entries(1, 1, 1, 4, 4, 5, 5, 6, 6, 6, 7, 7) },
  { currentTerm: 4, votedFor: 0, log: entries(1, 1, 1, 4, 4, 4, 4) },
  { currentTerm: 3, votedFor: 0, log: entries(1, 1, 1, 2, 2, 2, 3, 3, 3, 3, 3) },
];
// The paper's names of the follower logs, by server.
export const FIG7_NAMES = ["", "", "a", "b", "c", "d", "e", "f"];

export const FIG7: Step[] = [
  { lines: ["crash S5"], zh: "S5（日志 d，任期 7 的领导者）崩溃", en: "S5 (log d, the leader of term 7) crashes" },
  { lines: ["timeout S1"], zh: "S1 的选举超时到期，它发起任期 8 的选举", en: "S1 times out and becomes a candidate in term 8" },
  { lines: ["votes S1"], zh: "请求投票和回复逐条送达，直到 S1 不再是候选人", en: "votes are delivered one by one until S1 is no longer a candidate" },
  { lines: ["deliverAll"], zh: "S1 的追加条目和各跟随者的回复逐条送达", en: "S1's AppendEntries and the replies are delivered one by one" },
  { lines: ["propose S1 y=8", "deliverAll"], zh: "客户端命令 y=8 到达 S1，复制到各跟随者", en: "a client command y=8 reaches S1 and is replicated" },
  { lines: ["restart S5", "heartbeat S1", "deliverAll"], zh: "S5 恢复，收到 S1 的下一次心跳", en: "S5 recovers and gets S1's next heartbeat" },
];

// ---- Figure 8 of the paper ----

// Five servers, each with the same entry at index 1, of term 1. S1 led term 1
// with the votes of S2, S3 and its own, so those three have votedFor 1.
export const FIG8_START: Persistent[] = Array.from({ length: 5 }, (_, i) => ({ currentTerm: 1, votedFor: i < 3 ? 1 : 0, log: [{ term: 1, cmd: "x=1" }] }));

// figure8() of scenario_test.go: the phases (a) to (c).
export const FIG8_BASE: Step[] = [
  { phase: "a", lines: ["timeout S1", "deliverAll"], zh: "S1 的选举超时先到期，消息全部送达", en: "S1 times out first; every message is delivered" },
  { phase: "a", lines: ["partition 1,2 3,4,5", "propose S1 y=2", "deliverAll"], zh: "S3、S4、S5 被隔开；命令 y=2 到达 S1", en: "S3, S4, S5 are cut off; the command y=2 reaches S1" },
  { phase: "b", lines: ["crash S1", "heal", "timeout S5", "deliverAll"], zh: "S1 崩溃，网络恢复；S5 的选举超时到期", en: "S1 crashes, the network heals; S5 times out" },
  { phase: "b", lines: ["partition 5 1,2,3,4", "propose S5 z=3", "deliverAll"], zh: "S5 被隔开；命令 z=3 到达 S5", en: "S5 is cut off; the command z=3 reaches S5" },
  { phase: "c", lines: ["crash S5", "heal", "restart S1", "partition 1,2,3 4,5", "timeout S1", "deliverAll"], zh: "S5 崩溃，S1 恢复，S4 被隔开；S1 的选举超时到期", en: "S5 crashes, S1 recovers, S4 is cut off; S1 times out" },
  { phase: "c", lines: ["timeout S1", "deliverAll"], zh: "S1 的选举超时再次到期", en: "S1 times out again" },
  { phase: "c", lines: ["propose S1 w=4", "dropAll"], zh: "命令 w=4 到达 S1，它发出的消息全部丢失", en: "the command w=4 reaches S1; every message it sends is lost" },
];

// The subtest (d) of TestFigure8, and TestFigure8WithoutCurrentTermCommitRule,
// which is its first two steps.
export const FIG8_D: Step[] = [
  { phase: "d", lines: ["crash S1", "heal", "restart S5", "timeout S5", "deliverAll"], zh: "S1 崩溃，S5 恢复，网络恢复；S5 的选举超时到期", en: "S1 crashes, S5 recovers, the network heals; S5 times out" },
  { phase: "d", lines: ["timeout S5", "deliverAll"], zh: "S5 的选举超时再次到期", en: "S5 times out again" },
  { phase: "d", lines: ["restart S1", "heartbeat S5", "deliverAll"], zh: "S1 恢复；S5 发出心跳", en: "S1 recovers; S5 sends heartbeats" },
  { phase: "d", lines: ["propose S5 v=5", "deliverAll", "heartbeat S5", "deliverAll"], zh: "命令 v=5 到达 S5；之后又一次心跳", en: "the command v=5 reaches S5; then another heartbeat" },
];

// The subtest (e) of TestFigure8.
export const FIG8_E: Step[] = [
  { phase: "e", lines: ["heartbeat S1", "deliverAll"], zh: "S1 发出心跳，带着 w=4", en: "S1 sends heartbeats, carrying w=4" },
  { phase: "e", lines: ["crash S1", "heal", "restart S5", "timeout S5", "deliverAll"], zh: "S1 崩溃，S5 恢复，网络恢复；S5 的选举超时到期", en: "S1 crashes, S5 recovers, the network heals; S5 times out" },
  { phase: "e", lines: ["timeout S5", "deliverAll"], zh: "S5 的选举超时再次到期", en: "S5 times out again" },
  { phase: "e", lines: ["timeout S2", "deliverAll"], zh: "S2 的选举超时到期", en: "S2 times out" },
  { phase: "e", lines: ["propose S2 u=6", "deliverAll", "heartbeat S2", "deliverAll"], zh: "命令 u=6 到达 S2；之后又一次心跳", en: "the command u=6 reaches S2; then another heartbeat" },
];

export type Ending = "d" | "e";
export const fig8Steps = (end: Ending): Step[] => [...FIG8_BASE, ...(end === "d" ? FIG8_D : FIG8_E)];

// ---- Running a list of steps ----

export interface StepRun extends ScriptRun {
  steps: Step[];
  stepEnds: number[]; // stepEnds[k]: the index of the frame after step k
}

export function runSteps(start: Persistent[], steps: Step[], rules: Rules = SAFE): StepRun {
  const lines = steps.flatMap((s) => s.lines);
  const run = runScript(start, lines, rules);
  const stepEnds: number[] = [];
  let k = 0;
  for (const s of steps) {
    k += s.lines.length;
    stepEnds.push(run.lineEnds[k - 1]);
  }
  return { ...run, steps, stepEnds };
}

export const figure7 = (rules: Rules = SAFE) => runSteps(FIG7_START, FIG7, rules);
export const figure8 = (end: Ending, rules: Rules = SAFE) => runSteps(FIG8_START, fig8Steps(end), rules);
