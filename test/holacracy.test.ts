// The governance process of chapter 22 (zh/organization/22-power.md): each stage
// and each objection criterion pinned to the Holacracy Constitution's wording,
// the Facilitator's test reading nothing but whether an argument was given, and
// the worked case's numbers as the chapter states them.

import { test } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import {
  ALL_ARGUED, CRITERIA, MEMBERS, PROPOSAL_REQUIREMENTS, RULES, STAGES,
  run, test as check, workedCase, type Claim,
} from "../src/sim/holacracy.ts";

test("the six stages, in the constitution's order and words", () => {
  assert.deepEqual(STAGES.map((s) => s.name), [
    "Present Proposal", "Clarifying Questions", "Reaction Round", "Option to Clarify", "Objection Round", "Integration",
  ]);
  for (const s of STAGES) { assert.equal(s.article, 5); assert.equal(s.section, "Integrative Decision-Making Process"); }
  const words: Record<string, RegExp> = {
    present: /^First, the Proposer may describe the Tension and present a Proposal/,
    clarify: /The Proposer may answer each question, or may decline to do so\.$/,
    react: /each participant except the Proposer may share reactions to the Proposal, one person at a time/,
    amend: /to better address the Proposer's Tension, and not Tensions raised by others/,
    objection: /capture these concerns as Objections, or test them .* If there are no Objections, the Proposal is adopted\.$/,
    integration: /once the Objector confirms that the amended Proposal would not trigger the Objection, and the Proposer confirms that it still addresses the Tension/,
  };
  for (const s of STAGES) assert.match(s.text, words[s.id], s.id);
});

test("the four objection criteria and the three proposal requirements, word for word", () => {
  assert.deepEqual(CRITERIA.map((c) => c.n), [1, 2, 3, 4]);
  assert.match(CRITERIA[0].text, /^The Proposal would reduce the capacity of the Circle to enact its Purpose or Accountabilities\.$/);
  assert.match(CRITERIA[1].text, /^The Proposal would limit the Objector's capacity to enact the Purpose or an Accountability of a Role the Objector represents in the Circle$/);
  assert.match(CRITERIA[2].text, /^The concern does not already exist even in the absence of the Proposal\. Thus, a new Tension would be created specifically by adopting the Proposal\.$/);
  assert.match(CRITERIA[3].text, /^The Proposal would necessarily cause the impact, or, if it might cause the impact, the Circle wouldn't have an adequate opportunity to adapt before significant harm could result\.$/);
  // Each question the figure's Facilitator asks is about its own criterion.
  const topic = [/圈的能力/, /你代表的角色/, /提案造成/, /必然.*来不及调整/];
  CRITERIA.forEach((c, i) => assert.match(c.question, topic[i], `criterion ${c.n}`));
  for (const c of CRITERIA) assert.equal(c.section, "Objection Requirements");
  assert.deepEqual(PROPOSAL_REQUIREMENTS.map((r) => r.text.split(" ")[0]), ["describe", "share", "give"]);
  assert.match(RULES.testOnly.text, /only judge whether the Objector presented arguments for each criteria using logical reasoning/);
  assert.match(RULES.notMerit.text, /may not judge on the basis of an argument's accuracy or the importance of addressing it/);
  assert.match(RULES.absent.text, /counts as having had a chance to raise concerns/);
});

// Every quoted rule appears in the constitution as cached for the book. The cache
// is not in the repository; without it this test is skipped.
function cachedConstitution(): string | undefined {
  try {
    const common = execSync("git rev-parse --git-common-dir", { cwd: import.meta.dirname, encoding: "utf8" }).trim();
    const dir = process.env.SOURCES ?? join(dirname(resolve(import.meta.dirname, common)), ".cache", "src");
    const file = join(dir, "holacracy2021constitution.txt");
    return existsSync(file) ? readFileSync(file, "utf8") : undefined;
  } catch { return undefined; }
}
const norm = (s: string) => s.normalize("NFKC").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ");
const source = cachedConstitution();

test("each quoted rule is in the cached constitution", { skip: source ? false : "source cache not found" }, () => {
  const text = norm(source!);
  const rules = [...STAGES, ...PROPOSAL_REQUIREMENTS, ...CRITERIA, ...Object.values(RULES)];
  for (const r of rules) assert.ok(text.includes(norm(r.text)), r.text.slice(0, 60));
});

test("a concern counts exactly when every criterion has an argument", () => {
  for (let mask = 0; mask < 16; mask++) {
    const argued = [0, 1, 2, 3].map((k) => Boolean(mask & (1 << k))) as unknown as readonly [boolean, boolean, boolean, boolean];
    const r = check({ member: "B", claim: { kind: "criteria", argued } });
    assert.equal(r.verdict, mask === 15 ? "counts" : "discarded");
    assert.equal(r.decidedBy, "facilitator");
    assert.deepEqual(r.missing, [1, 2, 3, 4].filter((n) => !argued[n - 1]));
  }
});

test("the test reads no accuracy or importance", () => {
  // The same arguments with any opinion of their merit attached: same verdict.
  const claim = { kind: "criteria", argued: [true, true, false, true] } as const;
  const base = check({ member: "C", claim });
  for (const merit of [{ accurate: true, important: true }, { accurate: false, important: false }]) {
    const withMerit = check({ member: "C", claim: { ...claim, ...merit } as unknown as Claim });
    assert.equal(withMerit.verdict, base.verdict);
    assert.deepEqual(withMerit.missing, base.missing);
  }
});

test("a claimed violation of the constitution goes to the Secretary", () => {
  assert.deepEqual(
    [true, false].map((secretaryRules) => check({ member: "B", claim: { kind: "violation", secretaryRules } })).map((r) => [r.verdict, r.decidedBy]),
    [["counts", "secretary"], ["discarded", "secretary"]],
  );
});

test("the worked case: five members, one absent, two concerns, one objection, two rounds, adopted as amended", () => {
  assert.equal(MEMBERS.length, 5);
  assert.equal(MEMBERS.filter((m) => m.facilitator).map((m) => m.id).join(), "D");
  assert.equal(MEMBERS.filter((m) => m.secretary).map((m) => m.id).join(), "C");
  const r = run(workedCase());
  assert.deepEqual(r.steps.map((s) => s.stage), ["present", "clarify", "react", "amend", "objection", "objection", "integration", "adopted"]);
  assert.deepEqual(r.outcome, { adopted: true, version: 1, objections: 1, discarded: 1, rounds: 2, absent: ["E"] });
  const tests = r.steps.flatMap((s) => (s.stage === "objection" ? [s.test] : []));
  assert.deepEqual(tests.map((t) => [t.member, t.verdict, t.missing]), [["B", "counts", []], ["C", "discarded", [3]]]);
  // The reaction round: everyone present except the proposer.
  const react = r.steps[2];
  assert.ok(react.stage === "react");
  assert.deepEqual(react.speakers, ["B", "C", "D"]);
});

test("variations: B's concern discarded, no concern, a violation claim, nobody absent", () => {
  for (const k of [0, 1, 2, 3]) {
    const argued = ALL_ARGUED.map((a, i) => a && i !== k) as unknown as readonly [boolean, boolean, boolean, boolean];
    const r = run(workedCase({ b: { kind: "criteria", argued } }));
    assert.deepEqual(r.steps.map((s) => s.stage), ["present", "clarify", "react", "amend", "objection", "objection", "adopted"]);
    assert.deepEqual(r.outcome, { adopted: true, version: 0, objections: 0, discarded: 2, rounds: 1, absent: ["E"] });
  }
  const none = run(workedCase({ b: null }));
  assert.equal(none.steps.length, 6);
  assert.equal(none.outcome.rounds, 1);
  const upheld = run(workedCase({ b: { kind: "violation", secretaryRules: true } }));
  assert.equal(upheld.outcome.objections, 1);
  assert.equal(upheld.outcome.rounds, 2);
  const dismissed = run(workedCase({ b: { kind: "violation", secretaryRules: false } }));
  assert.equal(dismissed.outcome.objections, 0);
  const full = run(workedCase({ absent: false }));
  assert.deepEqual(full.outcome.absent, []);
  const react = full.steps[2];
  assert.ok(react.stage === "react");
  assert.deepEqual(react.speakers, ["B", "C", "D", "E"]);
  // Absence never changes whether the proposal passes.
  assert.equal(full.outcome.adopted, run(workedCase()).outcome.adopted);
  // The test step is the fifth in every variation, so the figure's poster can sit there.
  for (const s of [workedCase(), workedCase({ b: null }), workedCase({ b: { kind: "violation", secretaryRules: false } })])
    assert.equal(run(s).steps[4].stage, "objection");
});

test("a concern from someone not taking part is an error", () => {
  assert.throws(() => run({ ...workedCase(), concerns: [{ member: "E", claim: { kind: "criteria", argued: ALL_ARGUED } }] }));
});
