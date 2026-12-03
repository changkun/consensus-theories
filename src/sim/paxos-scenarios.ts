// The scripted runs of the Paxos chapter: three acceptors, proposer P1 with
// value X and proposer P2 with value Y. Each line is one action in the notation
// of paxos.ts (parseScript). The chapter's worked examples, its figure, and the
// tests all read these, so the text, the picture, and the checks cannot drift.

import { FULL, parseScript, type Rules, type World } from "./paxos.ts";

export const ACCEPTORS = 3;
export const VALUES = ["X", "Y"];

export const SCENARIOS = {
  // A value is chosen and the proposer that got it chosen crashes before
  // anyone learns. The next proposer, which wanted another value, is made to
  // carry the chosen one forward.
  takeover: [
    "propose P1",
    "prepare 1 A1",
    "prepare 1 A2",
    "promise 1 A1",
    "promise 1 A2",
    "accept 1 A1",
    "accept 1 A2",
    "crash P1",
    "drop prepare 1 A3",
    "drop accept 1 A3",
    "propose P2",
    "prepare 2 A2",
    "prepare 2 A3",
    "promise 2 A2",
    "promise 2 A3",
    "accept 2 A2",
    "accept 2 A3",
    "accepted 2 A2",
    "accepted 2 A3",
  ],
  // P1's accept messages are slow. Meanwhile a majority promises P2's higher
  // number, so the late messages are refused and P2's value is chosen.
  late: [
    "propose P1",
    "prepare 1 A1",
    "prepare 1 A2",
    "promise 1 A1",
    "promise 1 A2",
    "accept 1 A1",
    "propose P2",
    "prepare 2 A2",
    "prepare 2 A3",
    "promise 2 A2",
    "promise 2 A3",
    "accept 1 A2",
    "accept 1 A3",
    "accept 2 A2",
    "accept 2 A3",
    "accepted 2 A2",
    "accepted 2 A3",
  ],
  // The late run, continued: P1 tries again with number 3 and hears from A1,
  // which accepted (1, X), and from A2, which accepted (2, Y). Two reports, two
  // values: it must take the one with the higher number, Y, which is the one
  // that was chosen.
  retry: [
    "propose P1",
    "prepare 1 A1",
    "prepare 1 A2",
    "promise 1 A1",
    "promise 1 A2",
    "accept 1 A1",
    "propose P2",
    "prepare 2 A2",
    "prepare 2 A3",
    "promise 2 A2",
    "promise 2 A3",
    "accept 1 A2",
    "accept 1 A3",
    "accept 2 A2",
    "accept 2 A3",
    "accepted 2 A2",
    "accepted 2 A3",
    "propose P1",
    "prepare 3 A1",
    "prepare 3 A2",
    "promise 3 A1",
    "promise 3 A2",
    "accept 3 A1",
    "accept 3 A2",
    "accepted 3 A1",
    "accepted 3 A2",
  ],
  // Two proposers keep overtaking each other: every accept arrives after a
  // higher prepare, so nothing is ever chosen. A3 is down throughout.
  duel: [
    "crash A3",
    "propose P1",
    "prepare 1 A1",
    "prepare 1 A2",
    "promise 1 A1",
    "promise 1 A2",
    "propose P2",
    "prepare 2 A1",
    "prepare 2 A2",
    "accept 1 A1",
    "accept 1 A2",
    "promise 2 A1",
    "promise 2 A2",
    "propose P1",
    "prepare 3 A1",
    "prepare 3 A2",
    "accept 2 A1",
    "accept 2 A2",
    "promise 3 A1",
    "promise 3 A2",
    "propose P2",
    "prepare 4 A1",
    "prepare 4 A2",
    "accept 3 A1",
    "accept 3 A2",
  ],
} as const;

export type ScenarioName = keyof typeof SCENARIOS;

export function scenario(name: ScenarioName, rules: Rules = FULL): World[] {
  return parseScript([...SCENARIOS[name]], ACCEPTORS, VALUES, rules).worlds;
}
