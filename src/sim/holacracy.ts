// One proposal through a circle's governance meeting under the Holacracy
// Constitution 5.0, for the chapter on structure and power
// (zh/organization/22-power.md). Nothing here draws.
//
// The rules are kept as plain data, each with the article, the section and the
// constitution's own words (holacracy.org/constitution/5-0, as cached for the
// book; Art. 1 Organizational Structure, Art. 5 Governance Process). `zh` is the
// book's translation. The process itself is in `run`:
//
//   present      the Proposer states a Tension, an example and how the Proposal
//                would have reduced it; the Facilitator discards a proposal that
//                lacks one of the three (Proposal Requirements).
//   clarify      others ask questions; the Proposer may answer or decline.
//   react        each participant except the Proposer reacts, one at a time.
//   amend        the Proposer may comment and amend, for their own Tension only.
//   objection    each participant may raise concerns. In this model the
//                Facilitator tests every concern (the constitution also allows
//                capturing a concern without a test; on any Circle Member's
//                request the test is required). A concern counts when the
//                Objector gave an argument for every one of the four criteria;
//                the Facilitator judges only whether an argument was given,
//                never its accuracy or importance. A concern that claims a
//                violation of the constitution goes to the Secretary, and the
//                Facilitator dismisses it if the Secretary rules that adopting
//                the proposal would not violate it.
//   integration  for each Objection, an amendment that the Objector confirms no
//                longer triggers it and the Proposer confirms still addresses the
//                Tension; then a new objection round on the amended proposal.
// The proposal is adopted at the end of an objection round with no Objection.
// Absent Circle Members count as having had their chance; there is no quorum.
//
// Left out (the chapter names them): the Facilitator's good-faith judgments in
// integration (an Objection deemed abandoned, a Proposal deemed dropped, the
// Proposer's counter-argument to an amendment), integration that finds no
// amendment, Process Breakdown and its restoration, time-limit policies, and
// asynchronous processing outside meetings. Elections are not run here; the
// scenario's Facilitator and Secretary are taken as already elected.
//
// The scenario is constructed for the book: a "storage engine" circle of Moot,
// the book's fictional open-source key-value database.

export interface Rule {
  article: number;
  section: string; // section title as on holacracy.org
  text: string; // the constitution's words, verbatim
  zh: string; // the book's translation
}

export type StageId = "present" | "clarify" | "react" | "amend" | "objection" | "integration";

export interface Stage extends Rule { id: StageId; name: string }

// The six steps of the Integrative Decision-Making Process, in order.
export const STAGES: ReadonlyArray<Stage> = [
  {
    id: "present", name: "Present Proposal", article: 5, section: "Integrative Decision-Making Process",
    text: "First, the Proposer may describe the Tension and present a Proposal to address it.",
    zh: "提案人说明张力，提出处理它的提案。",
  },
  {
    id: "clarify", name: "Clarifying Questions", article: 5, section: "Integrative Decision-Making Process",
    text: "Once the Proposer makes a Proposal, others may ask questions to better understand the Proposal or the Tension behind it. The Proposer may answer each question, or may decline to do so.",
    zh: "其他人可以提问，以理解提案和它背后的张力；提案人可以回答，也可以不答。",
  },
  {
    id: "react", name: "Reaction Round", article: 5, section: "Integrative Decision-Making Process",
    text: "Next, each participant except the Proposer may share reactions to the Proposal, one person at a time.",
    zh: "除提案人外，每位参与者依次说出对提案的反应。",
  },
  {
    id: "amend", name: "Option to Clarify", article: 5, section: "Integrative Decision-Making Process",
    text: "Next, the Proposer may share comments in response to the reactions and make amendments to the Proposal. However, the primary intent of any amendments must be to better address the Proposer's Tension, and not Tensions raised by others.",
    zh: "提案人可以回应并修改提案，修改是为了更好地处理提案人自己的张力。",
  },
  {
    id: "objection", name: "Objection Round", article: 5, section: "Integrative Decision-Making Process",
    text: "The Facilitator must either capture these concerns as Objections, or test them to see if they meet the Objection criteria and capture any that do. If there are no Objections, the Proposal is adopted.",
    zh: "每位参与者依次提出顾虑；主持人把顾虑记为反对，或者检验它是否满足标准，只记下满足的。没有反对，提案就通过。",
  },
  {
    id: "integration", name: "Integration", article: 5, section: "Integrative Decision-Making Process",
    text: "The Facilitator marks an Objection resolved once the Objector confirms that the amended Proposal would not trigger the Objection, and the Proposer confirms that it still addresses the Tension.",
    zh: "反对者确认修改后的提案不再引起这项反对，提案人确认它仍然处理原来的张力，这项反对才算解决。",
  },
];

// What a proposal must carry (Proposal Requirements).
export const PROPOSAL_REQUIREMENTS: ReadonlyArray<Rule> = [
  { article: 5, section: "Proposal Requirements", text: "describe a Tension that the Proposal would address for one of the Proposer's Roles", zh: "说明提案要为提案人的某个角色处理的张力" },
  { article: 5, section: "Proposal Requirements", text: "share an example of an actual past or present situation illustrating that Tension", zh: "举出一个过去或现在实际发生的情形" },
  { article: 5, section: "Proposal Requirements", text: "give a reasonable explanation of how the Proposal would have reduced the Tension in that example", zh: "合理地说明提案在那个情形里会怎样减轻张力" },
];

export interface Criterion extends Rule { n: 1 | 2 | 3 | 4; question: string }

// The four criteria of an Objection (Objection Requirements). A concern counts
// only with a reasonable argument for all four. `question` is what the figure's
// Facilitator asks for each.
export const CRITERIA: ReadonlyArray<Criterion> = [
  {
    n: 1, article: 5, section: "Objection Requirements",
    text: "The Proposal would reduce the capacity of the Circle to enact its Purpose or Accountabilities.",
    zh: "提案会削弱圈实现其目的或职责的能力。",
    question: "提案会怎样削弱圈的能力？",
  },
  {
    n: 2, article: 5, section: "Objection Requirements",
    text: "The Proposal would limit the Objector's capacity to enact the Purpose or an Accountability of a Role the Objector represents in the Circle",
    zh: "提案会限制反对者为他在圈里代表的角色实现目的或某项职责的能力。",
    question: "它怎样限制你代表的角色？",
  },
  {
    n: 3, article: 5, section: "Objection Requirements",
    text: "The concern does not already exist even in the absence of the Proposal. Thus, a new Tension would be created specifically by adopting the Proposal.",
    zh: "没有这项提案时问题并不存在，新的张力正是通过提案造成的。",
    question: "为什么问题是提案造成的？",
  },
  {
    n: 4, article: 5, section: "Objection Requirements",
    text: "The Proposal would necessarily cause the impact, or, if it might cause the impact, the Circle wouldn't have an adequate opportunity to adapt before significant harm could result.",
    zh: "提案必然造成这一影响；如果只是可能造成，圈来不及在重大损害发生之前调整。",
    question: "影响是必然的，或来不及调整？",
  },
];

// The other rules the run applies, by what they settle.
export const RULES = {
  violation: { article: 5, section: "Objection Requirements", text: "regardless of the above criteria, a concern always counts as an Objection if adopting the Proposal would violate a rule in this Constitution.", zh: "不论上述标准，通过提案会违反章程的某条规则时，顾虑总算作反对。" },
  testOnly: { article: 5, section: "Testing Potential Objections", text: "the Facilitator may only judge whether the Objector presented arguments for each criteria using logical reasoning.", zh: "主持人只能判断反对者是否以合乎逻辑的推理就每条标准给出了论证。" },
  notMerit: { article: 5, section: "Testing Potential Objections", text: "The Facilitator may not judge on the basis of an argument's accuracy or the importance of addressing it.", zh: "主持人不能根据论证是否准确、处理它是否重要来判断。" },
  secretary: { article: 5, section: "Testing Potential Objections", text: "When an Objection is claimed because adopting a Proposal would violate this Constitution, the Facilitator may ask the Circle's Secretary to interpret if that's true. If the Secretary rules that it is not, the Facilitator must then dismiss the Objection.", zh: "主持人可以请秘书解释是否违反章程；秘书认为不违反，主持人必须驳回。" },
  mustTest: { article: 5, section: "Rules of Integration", text: "The Facilitator must test an Objection if requested by any Circle Member. If it fails to meet the required criteria, the Facilitator must discard it.", zh: "任何圈成员要求时，主持人必须检验一项反对；不满足标准的，必须驳回。" },
  represent: { article: 5, section: "Changing Governance", text: "a Circle Member may only represent the Roles in the Circle that they either fill as Role Lead or represent as Circle Rep.", zh: "提出提案或反对时，圈成员只能代表自己担任的角色，或自己作为圈代表所代表的角色。" },
  backToRound: { article: 5, section: "Integrative Decision-Making Process", text: "Once all Objections are resolved, the Facilitator moves back to the Objection round with the amended Proposal.", zh: "所有反对都解决后，主持人带着修改后的提案回到反对轮。" },
  adopted: { article: 5, section: "Changing Governance", text: "Once each Circle Member confirms they have no Objections to a Proposal, it is adopted and amends the Circle's Governance.", zh: "每位圈成员都确认没有反对，提案就通过，成为圈的治理的一部分。" },
  absent: { article: 5, section: "Notice & Duration", text: "Any Circle Member who misses part or all of a Governance Meeting counts as having had a chance to raise concerns about any Proposals made therein.", zh: "缺席会议的圈成员视为已有机会对会上的提案提出顾虑。" },
  quorum: { article: 5, section: "Notice & Duration", text: "there is no quorum required for a Circle to conduct a Governance Meeting, unless a Policy specifies one.", zh: "除非政策另有规定，治理会议没有法定人数的要求。" },
  elected: { article: 5, section: "Facilitator & Secretary", text: "The Circle must use the Integrative Election Process defined herein to select a Facilitator or Secretary.", zh: "圈必须用整合选举程序选出主持人和秘书。" },
  assigns: { article: 1, section: "Assigning Roles", text: "A Circle Lead controls the Circle's Role assignments and may assign any Role within the Circle to anyone willing to fill it", zh: "圈负责人掌握圈里的角色分派。" },
} as const satisfies Record<string, Rule>;

// ---- the model ----

export type RoleId = "release" | "review" | "benchmark" | "docs" | "lead";

export interface Member {
  id: string;
  role: RoleId; // the role the member represents in this meeting
  facilitator?: boolean; // elected
  secretary?: boolean; // elected
}

// What a concern brings to the test. There is deliberately no field for
// whether an argument is accurate or how much it matters: the Facilitator may
// not judge on those.
export type Claim =
  | { kind: "criteria"; argued: readonly [boolean, boolean, boolean, boolean] }
  | { kind: "violation"; secretaryRules: boolean }; // the Secretary's reading: would adoption violate the constitution?

export interface Concern { member: string; claim: Claim }

export interface Scenario {
  members: ReadonlyArray<Member>;
  absent: ReadonlyArray<string>;
  proposer: string;
  concerns: ReadonlyArray<Concern>; // raised in the first objection round, in speaking order
}

export type Verdict = "counts" | "discarded";

export interface TestResult {
  member: string;
  claim: Claim;
  verdict: Verdict;
  decidedBy: "facilitator" | "secretary";
  missing: number[]; // criteria (1 to 4) with no argument given
}

// The Facilitator's test of one concern. It reads only whether an argument was
// given for each criterion, or the Secretary's reading of a claimed violation.
export function test(c: Concern): TestResult {
  if (c.claim.kind === "violation") {
    return { member: c.member, claim: c.claim, verdict: c.claim.secretaryRules ? "counts" : "discarded", decidedBy: "secretary", missing: [] };
  }
  const missing = c.claim.argued.flatMap((a, i) => (a ? [] : [i + 1]));
  return { member: c.member, claim: c.claim, verdict: missing.length ? "discarded" : "counts", decidedBy: "facilitator", missing };
}

export type Step =
  | { stage: "present"; round: 0; proposer: string; version: 0 }
  | { stage: "clarify"; round: 0; version: 0 }
  | { stage: "react"; round: 0; speakers: string[]; version: 0 }
  | { stage: "amend"; round: 0; version: 0 }
  | { stage: "objection"; round: number; test: TestResult; version: number }
  | { stage: "integration"; round: number; objector: string; version: number }
  | { stage: "adopted"; round: number; version: number; silent: string[] };

export interface Outcome {
  adopted: boolean;
  version: number; // 0 the proposal as presented, k after k amendments in integration
  objections: number; // concerns that counted
  discarded: number; // concerns that did not
  rounds: number; // objection rounds held
  absent: string[];
}

export interface Run { steps: Step[]; outcome: Outcome }

export function participants(s: Scenario): Member[] {
  return s.members.filter((m) => !s.absent.includes(m.id));
}

export function run(s: Scenario): Run {
  const here = participants(s);
  const ids = here.map((m) => m.id);
  for (const c of s.concerns) if (!ids.includes(c.member)) throw new Error(`concern from ${c.member}, who is not taking part`);
  if (!ids.includes(s.proposer)) throw new Error("the proposer is not taking part");
  const steps: Step[] = [
    { stage: "present", round: 0, proposer: s.proposer, version: 0 },
    { stage: "clarify", round: 0, version: 0 },
    { stage: "react", round: 0, speakers: ids.filter((id) => id !== s.proposer), version: 0 },
    { stage: "amend", round: 0, version: 0 },
  ];
  // First objection round: every concern is tested as it is raised.
  const tests = s.concerns.map(test);
  for (const t of tests) steps.push({ stage: "objection", round: 1, test: t, version: 0 });
  const standing = tests.filter((t) => t.verdict === "counts");
  let version = 0, rounds = 1;
  if (standing.length) {
    // Integration, one Objection at a time; each ends with an amendment both
    // the Objector and the Proposer confirm. Then a second round, in which
    // nobody objects to the amended proposal.
    for (const t of standing) { version += 1; steps.push({ stage: "integration", round: 1, objector: t.member, version }); }
    rounds = 2;
  }
  steps.push({ stage: "adopted", round: rounds, version, silent: [...s.absent] });
  return {
    steps,
    outcome: { adopted: true, version, objections: standing.length, discarded: tests.length - standing.length, rounds, absent: [...s.absent] },
  };
}

// ---- the chapter's worked case ----

export const MEMBERS: ReadonlyArray<Member> = [
  { id: "A", role: "release" },
  { id: "B", role: "review" },
  { id: "C", role: "benchmark", secretary: true },
  { id: "D", role: "docs", facilitator: true },
  { id: "E", role: "lead" },
];

export const ALL_ARGUED = [true, true, true, true] as const;

// A (release) proposes; B (review) argues all four criteria; C (benchmark, the
// Secretary) gives no argument that the problem is new (criterion 3); D (docs)
// facilitates; E, the Circle Lead, is absent.
export function workedCase(over: { b?: Claim | null; absent?: boolean } = {}): Scenario {
  const b = over.b === undefined ? { kind: "criteria", argued: ALL_ARGUED } as Claim : over.b;
  const concerns: Concern[] = [];
  if (b) concerns.push({ member: "B", claim: b });
  concerns.push({ member: "C", claim: { kind: "criteria", argued: [true, true, false, true] } });
  return { members: MEMBERS, absent: over.absent === false ? [] : ["E"], proposer: "A", concerns };
}
