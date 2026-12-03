// One proposal through a governance meeting of a Holacracy circle, step by step
// (src/sim/holacracy.ts). The circle, its members and the proposal are the
// chapter's constructed Moot case; the stages, the four objection criteria and
// who decides at each point are the constitution's (5.0, Art. 5). The reader
// answers the Facilitator's four test questions for B's concern, or has B
// claim a violation of the constitution instead, and sees whether the concern
// stands, where it is integrated, and who decides. A toggle shows the same
// proposal in a conventional reporting line, only as far as the chapter's
// sources describe one.
//
// Marks (lib/marks.ts): the proposal is option A (blue) until it is adopted,
// then it is framed in seal red on the decided tint, its text in ink. A concern
// that stands is a dot, one integrated a ring; a concern that is not an
// Objection fails the Facilitator's test and gets the magenta cross of a failed
// check. None of them takes the truth or fault colors: the Facilitator does not
// judge whether a concern is right. Magenta also marks who speaks at this step.
// What is absent or skipped is outlined in the shared mark dash.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { failCross, MARK_DASH } from "./lib/marks.ts";
import { CRITERIA, MEMBERS, run, workedCase, type Claim, type Run, type Step } from "../sim/holacracy.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    A: "甲", B: "乙", C: "丙", D: "丁", E: "戊",
    release: "发布", review: "评审", benchmark: "性能基准", docs: "文档", lead: "圈负责人",
    facilitator: "主持人", secretary: "秘书", absentTag: "缺席",
    circle: "存储引擎圈（Moot，构造）",
    stepOf: "第 {k} 步，共 {n} 步",
    chipPresent: "提案", chipClarify: "澄清", chipReact: "反应", chipAmend: "回应", chipObjection: "反对", chipIntegration: "整合", chipAdopted: "通过",
    present: "提出提案", clarify: "澄清问题", react: "反应轮", amend: "提案人回应", objection: "反对轮", integration: "整合", adopted: "通过",
    basis: "依据：章程第 {a} 条，{s}",
    proposal: "提案", amended: "修改后的提案", adoptedTag: "已通过",
    textV0: "改动磁盘格式的合并请求，须经两位评审批准才能合并。",
    textV1: "改动磁盘格式的合并请求，须经一位评审批准，并通过读取旧格式数据文件的兼容性测试。",
    textV1v: "提案修改到不再违反章程（修改的内容本例不设定）。",
    presentBody: "甲为发布角色提出：张力是这类请求一人批准就能合并；实例是上个版本因此读不出旧的数据文件；说明是第二位评审本会发现格式不兼容。",
    presentWho: "主持人丁：只查三项是否给出，缺一项必须作废提案。",
    presentSec: "Proposal Requirements",
    clarifyBody: "其他人提问，弄清提案和它背后的张力；甲可以回答，也可以不答。",
    clarifyWho: "主持人丁：制止任何反应、意见和讨论。",
    reactBody: "除甲之外，{who}依次说出对提案的反应，每人一次。",
    reactWho: "主持人丁：立即制止插话和相互对话。",
    amendBody: "甲回应各人的反应，可以修改提案；本例不改。",
    amendWho: "只有甲可以发言和修改，修改只为甲自己的张力。",
    testHead: "{m}（{role}）提出顾虑，主持人丁逐条检验：",
    concernB: "两人批准意味着每个请求都要等圈里仅有的两位格式评审都有空。",
    concernC: "合并请求本来就积压，再加要求会更慢。",
    argB1: "格式改动积压，圈发布新版本的能力下降",
    argB2: "评审角色“一周内评审”的职责做不到",
    argB3: "现在一人批准即可，等待是提案带来的",
    argB4: "两人中只要一人不在，请求必然停住",
    argC1: "评审更慢，圈的发布节奏变慢",
    argC2: "性能基准要等合并之后才能测",
    argC4: "积压必然加重",
    noArg: "没有给出论证",
    counts: "四条都有论证：记为反对",
    discarded: "第 {k} 条没有论证：不算反对，不予记录",
    testWho: "主持人丁：只看每条是否给出合乎逻辑的论证，不判断它对不对、重不重要。",
    testSec: "Objection Requirements；Testing Potential Objections",
    violBody: "乙称通过提案会违反章程的一条规则（本例不设定是哪一条）。",
    violYes: "秘书丙解释：会违反。记为反对",
    violNo: "秘书丙解释：不会违反。主持人丁必须驳回",
    violWho: "秘书丙：解释是否违反章程；认为不违反时，主持人必须驳回。",
    violSec: "Objection Requirements；Testing Potential Objections",
    intBody: "大家为{m}的反对找修改办法：{fix}",
    intFix: "第二个批准改由兼容性测试代替。",
    intFixV: "修改到不再违反章程。",
    intWho: "{m}确认修改后不再引起反对，甲确认它仍处理原来的张力；然后回到反对轮。",
    adoptedBody1: "第 {r} 轮反对：没有反对，{which}通过。",
    adoptedWhich0: "原提案", adoptedWhich1: "修改后的提案",
    adoptedWho: "没有人表决：在场的每位成员都没有反对，提案就通过。",
    adoptedAbsent: "戊缺席，视为已有机会提出顾虑；没有法定人数要求。",
    adoptedSec: "Changing Governance；Notice & Duration",
    statusCounts: "反对成立", statusDiscarded: "不算反对", statusResolved: "已整合",
    lineHead: "同一提案在常规汇报线里",
    boss: "上级",
    lineMech: "协调靠直接监督：由上级戊下指令（本书的解释，来源见图题）。",
    linePresent: "提案交给谁、怎样提出：来源没有说明；本例设甲交给上级戊。",
    lineTalk: "要不要、怎样听取其他人：本章的来源没有说明。",
    lineTest: "顾虑由谁判断、按什么标准：来源没有说明。",
    lineIntegration: "要不要为消除顾虑修改提案：来源没有说明。",
    lineAdopted: "按直接监督，由上级戊下指令（本书的解释）。",
    lineAbsent: "戊缺席时怎样决定：来源没有说明。",
    outcome: "这次推演：{concerns}；{which}在第 {r} 轮反对中通过；{absent}",
    oc2: "{n} 项顾虑中 {k} 项算作反对",
    oc0: "{n} 项顾虑都不算反对",
    oc1none: "1 项顾虑不算反对",
    absentOut: "戊缺席。", nobodyAbsent: "无人缺席。",
    describe: "第 {k} 步，{stage}：{what}{line} {outcome}",
    listSep: "、", secSep: "；",
    describeLine: "常规汇报线中，{text}",
    dTest: "主持人检验{m}的顾虑，{verdict}。",
    dViol: "秘书解释{m}所称的违反章程，{verdict}。",
    dCounts: "记为反对", dDiscarded: "不算反对",
    dInt: "整合{m}的反对，提案被修改。",
    dAdopted: "没有反对，提案通过。",
    dOther: "{body}",
  },
  en: {
    A: "A", B: "B", C: "C", D: "D", E: "E",
    release: "Release", review: "Review", benchmark: "Benchmark", docs: "Docs", lead: "Circle Lead",
    facilitator: "Facilitator", secretary: "Secretary", absentTag: "absent",
    circle: "Storage engine Circle (Moot, constructed)",
    stepOf: "Step {k} of {n}",
    chipPresent: "Prop.", chipClarify: "Clar.", chipReact: "React", chipAmend: "Amend", chipObjection: "Obj.", chipIntegration: "Integ.", chipAdopted: "Done",
    present: "Present proposal", clarify: "Clarifying questions", react: "Reaction round", amend: "Option to clarify", objection: "Objection round", integration: "Integration", adopted: "Adopted",
    basis: "Basis: Constitution Art. {a}, {s}",
    proposal: "Proposal", amended: "Amended proposal", adoptedTag: "adopted",
    textV0: "A pull request that changes the on-disk format needs two reviewers' approval.",
    textV1: "A pull request that changes the on-disk format needs one reviewer's approval and a passing test that reads old-format data files.",
    textV1v: "The proposal is amended until it violates no rule (the amendment is not specified here).",
    presentBody: "A proposes for the Release Role. Tension: such requests merge with one approval. Example: the last release could not read old data files. Explanation: a second reviewer would have caught the incompatibility.",
    presentWho: "Facilitator D only checks that the three are given; a proposal lacking one must be discarded.",
    presentSec: "Proposal Requirements",
    clarifyBody: "Others ask questions to understand the proposal and its Tension; A may answer or decline.",
    clarifyWho: "Facilitator D stops any reaction, opinion, or discussion.",
    reactBody: "Everyone but A ({who}) reacts in turn, once each.",
    reactWho: "Facilitator D stops out-of-turn comments and dialogue at once.",
    amendBody: "A responds to the reactions and may amend the proposal; here A does not.",
    amendWho: "Only A speaks and amends, and only for A's own Tension.",
    testHead: "{m} ({role}) raises a concern for Facilitator D to test on each criterion: ",
    concernB: "Two approvals mean every request waits until both of the Circle's two format reviewers are free.",
    concernC: "Pull requests already pile up; another requirement slows them further.",
    argB1: "format changes back up; the Circle releases less",
    argB2: "the Review Role cannot review within a week",
    argB3: "one approval suffices today; the wait is new",
    argB4: "if either reviewer is away, requests stop",
    argC1: "slower reviews slow the Circle's releases",
    argC2: "benchmarks wait until after merging",
    argC4: "the backlog necessarily grows",
    noArg: "no argument given",
    counts: "an argument for all four: captured as an Objection",
    discarded: "no argument for criterion {k}: not an Objection, not captured",
    testWho: "Facilitator D judges only whether a logical argument was given for each criterion, not whether it is accurate or important.",
    testSec: "Objection Requirements; Testing Potential Objections",
    violBody: "B claims that adopting the proposal would violate a rule of the constitution (which rule is not specified here).",
    violYes: "Secretary C rules it would: captured as an Objection",
    violNo: "Secretary C rules it would not: Facilitator D must dismiss it",
    violWho: "Secretary C interprets whether the constitution would be violated; if not, the Facilitator must dismiss.",
    violSec: "Objection Requirements; Testing Potential Objections",
    intBody: "The Circle looks for an amendment that resolves {m}'s Objection: {fix}",
    intFix: "the second approval is replaced by a compatibility test.",
    intFixV: "amended until it violates no rule.",
    intWho: "{m} confirms the amended proposal no longer triggers the Objection, A confirms it still addresses the Tension; then back to the objection round.",
    adoptedBody1: "Objection round {r}: no Objection, so the {which} is adopted.",
    adoptedWhich0: "original proposal", adoptedWhich1: "amended proposal",
    adoptedWho: "Nobody votes: the proposal is adopted when no member present objects.",
    adoptedAbsent: "E is absent and counts as having had a chance to raise concerns; no quorum is required.",
    adoptedSec: "Changing Governance; Notice & Duration",
    statusCounts: "Objection", statusDiscarded: "not an Objection", statusResolved: "integrated",
    lineHead: "The same proposal in a conventional reporting line",
    boss: "manager",
    lineMech: "Coordination by direct supervision: manager E gives instructions (the book's explanation; sources in the caption).",
    linePresent: "To whom and how a proposal is made: the sources do not say; here A takes it to manager E.",
    lineTalk: "Whether and how others are heard: the chapter's sources do not say.",
    lineTest: "Who judges a concern, by what test: the sources do not say.",
    lineIntegration: "Whether the proposal is amended to meet a concern: the sources do not say.",
    lineAdopted: "By direct supervision, manager E gives instructions (the book's explanation).",
    lineAbsent: "How it is decided while E is away: the sources do not say.",
    outcome: "This run: {concerns}; the {which} is adopted in objection round {r}; {absent}",
    oc2: "{k} of {n} concerns counts as an Objection",
    oc0: "none of {n} concerns counts as an Objection",
    oc1none: "1 concern, not an Objection",
    absentOut: "E is absent.", nobodyAbsent: "nobody is absent.",
    describe: "Step {k}, {stage}: {what}{line} {outcome}",
    listSep: ", ", secSep: "; ",
    describeLine: "Reporting line: {text}",
    dTest: "the Facilitator tests {m}'s concern: {verdict}.",
    dViol: "the Secretary interprets {m}'s claimed violation: {verdict}.",
    dCounts: "an Objection", dDiscarded: "not an Objection",
    dInt: "{m}'s Objection is integrated and the proposal amended.",
    dAdopted: "no Objection, the proposal is adopted.",
    dOther: "{body}",
  },
};

type L = typeof labels.zh;

const params = {
  b: {
    kind: "choice", label: { en: "B's concern", zh: "乙的顾虑" }, default: "criteria", control: "select",
    options: [
      { value: "criteria", label: { en: "argued on the four criteria", zh: "按四条标准论证" } },
      { value: "violation-yes", label: { en: "claims a violation; Secretary agrees", zh: "称违反章程，秘书认为违反" } },
      { value: "violation-no", label: { en: "claims a violation; Secretary disagrees", zh: "称违反章程，秘书认为不违反" } },
      { value: "none", label: { en: "no concern", zh: "没有顾虑" } },
    ],
  },
  k1: { kind: "toggle", label: { en: "B argues criterion 1 (the Circle)", zh: "乙论证第 1 条（圈的能力）" }, default: true },
  k2: { kind: "toggle", label: { en: "B argues criterion 2 (B's Role)", zh: "乙论证第 2 条（所代表的角色）" }, default: true },
  k3: { kind: "toggle", label: { en: "B argues criterion 3 (a new Tension)", zh: "乙论证第 3 条（提案造成）" }, default: true },
  k4: { kind: "toggle", label: { en: "B argues criterion 4 (necessary harm)", zh: "乙论证第 4 条（必然或来不及调整）" }, default: true },
  absent: { kind: "toggle", label: { en: "Circle Lead E absent", zh: "圈负责人戊缺席" }, default: true },
  line: { kind: "toggle", label: { en: "Compare a reporting line", zh: "对照常规汇报线" }, default: false },
} as const;

type P = { b: string; k1: boolean; k2: boolean; k3: boolean; k4: boolean; absent: boolean; line: boolean };

function claimOf(p: P): Claim | null {
  if (p.b === "none") return null;
  if (p.b === "violation-yes") return { kind: "violation", secretaryRules: true };
  if (p.b === "violation-no") return { kind: "violation", secretaryRules: false };
  return { kind: "criteria", argued: [p.k1, p.k2, p.k3, p.k4] };
}

const cache = new Map<string, Run>();
function history(p: P): Run {
  const key = [p.b, p.k1, p.k2, p.k3, p.k4, p.absent].join();
  let r = cache.get(key);
  if (!r) { r = run(workedCase({ b: claimOf(p), absent: p.absent })); cache.set(key, r); }
  return r;
}
const at = (r: Run, t: number) => Math.max(0, Math.min(r.steps.length - 1, Math.round(t)));

const CHIPS = ["present", "clarify", "react", "amend", "objection", "integration", "adopted"] as const;
const CHIP_KEY: Record<(typeof CHIPS)[number], keyof L> = {
  present: "chipPresent", clarify: "chipClarify", react: "chipReact", amend: "chipAmend",
  objection: "chipObjection", integration: "chipIntegration", adopted: "chipAdopted",
};

const name = (id: string, L: L) => L[id as "A"];
const roleOf = (id: string, L: L) => L[MEMBERS.find((m) => m.id === id)!.role];

function stageTitle(s: Step, L: L, r: Run): string {
  if (s.stage === "objection") return `${L.objection} ${s.round}`;
  if (s.stage === "adopted") return r.outcome.rounds > 1 ? `${L.objection} ${s.round} · ${L.adopted}` : `${L.objection} 1 · ${L.adopted}`;
  return L[s.stage];
}

function outcomeLine(r: Run, L: L): string {
  const o = r.outcome, n = o.objections + o.discarded;
  const concerns = o.objections ? tpl(L.oc2, { n, k: o.objections }) : n === 1 ? L.oc1none : tpl(L.oc0, { n });
  return tpl(L.outcome, {
    concerns, which: o.version ? L.adoptedWhich1 : L.adoptedWhich0, r: o.rounds,
    absent: o.absent.length ? L.absentOut : L.nobodyAbsent,
  });
}

// What the step shows: a body text, the decider line, the basis, and for a test
// the four questions with their answers.
interface View { body: string; who: string; sec: string; article: number; rows?: Array<[string, string, boolean]>; verdict?: string }

function viewOf(s: Step, p: P, L: L): View {
  const ex = "Integrative Decision-Making Process";
  switch (s.stage) {
    case "present": return { body: L.presentBody, who: L.presentWho, sec: `${ex}${L.secSep}${L.presentSec}`, article: 5 };
    case "clarify": return { body: L.clarifyBody, who: L.clarifyWho, sec: ex, article: 5 };
    case "react": return { body: tpl(L.reactBody, { who: s.speakers.map((id) => name(id, L)).join(L.listSep) }), who: L.reactWho, sec: ex, article: 5 };
    case "amend": return { body: L.amendBody, who: L.amendWho, sec: ex, article: 5 };
    case "objection": {
      const t = s.test;
      const m = name(t.member, L);
      if (t.claim.kind === "violation") {
        return { body: L.violBody, who: L.violWho, sec: L.violSec, article: 5, verdict: t.verdict === "counts" ? L.violYes : L.violNo };
      }
      const argued = t.claim.argued;
      const args = t.member === "B" ? [L.argB1, L.argB2, L.argB3, L.argB4] : [L.argC1, L.argC2, "", L.argC4];
      const rows: Array<[string, string, boolean]> = CRITERIA.map((c, i) => [`${c.n}. ${labels.zh === L ? c.question : EN_Q[i]}`, argued[i] ? args[i] : L.noArg, argued[i]]);
      return {
        body: `${tpl(L.testHead, { m, role: roleOf(t.member, L) })}${t.member === "B" ? L.concernB : L.concernC}`,
        who: L.testWho, sec: L.testSec, article: 5, rows,
        verdict: t.verdict === "counts" ? L.counts : tpl(L.discarded, { k: t.missing[0] }),
      };
    }
    case "integration": {
      const viol = claimOf(p)?.kind === "violation";
      return { body: tpl(L.intBody, { m: name(s.objector, L), fix: viol ? L.intFixV : L.intFix }), who: tpl(L.intWho, { m: name(s.objector, L) }), sec: ex, article: 5 };
    }
    case "adopted": {
      const body = tpl(L.adoptedBody1, { r: s.round, which: s.version ? L.adoptedWhich1 : L.adoptedWhich0 });
      return { body, who: s.silent.length ? `${L.adoptedWho}${L === labels.zh ? "" : " "}${L.adoptedAbsent}` : L.adoptedWho, sec: L.adoptedSec, article: 5 };
    }
  }
}

// The Facilitator's questions in English (the Chinese ones are in the sim).
const EN_Q = ["How would it reduce the Circle's capacity?", "How would it limit your Role?", "Why is the problem created by it?", "Is the harm necessary, or too fast to adapt?"];

function lineFor(s: Step, p: P, L: L): string {
  switch (s.stage) {
    case "present": return L.linePresent;
    case "clarify": case "react": case "amend": return L.lineTalk;
    case "objection": return L.lineTest;
    case "integration": return L.lineIntegration;
    case "adopted": return p.absent ? L.lineAbsent : L.lineAdopted;
  }
}

// Each member's concern as of step k.
function statusAt(r: Run, k: number, id: string): "counts" | "discarded" | "resolved" | undefined {
  let st: "counts" | "discarded" | "resolved" | undefined;
  r.steps.slice(0, k + 1).forEach((s) => {
    if (s.stage === "objection" && s.test.member === id) st = s.test.verdict;
    if (s.stage === "integration" && s.objector === id) st = "resolved";
  });
  return st;
}

function speakers(s: Step, r: Run): string[] {
  switch (s.stage) {
    case "present": case "amend": return [r.steps[0].stage === "present" ? r.steps[0].proposer : "A"];
    case "react": return s.speakers;
    case "objection": return [s.test.member];
    case "integration": return [s.objector, "A"];
    default: return [];
  }
}

function describe(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const r = history(st.p), k = at(r, st.t), s = r.steps[k];
  let what: string;
  if (s.stage === "objection") {
    const verdict = s.test.verdict === "counts" ? L.dCounts : L.dDiscarded;
    what = tpl(s.test.claim.kind === "violation" ? L.dViol : L.dTest, { m: name(s.test.member, L), verdict });
  } else if (s.stage === "integration") what = tpl(L.dInt, { m: name(s.objector, L) });
  else if (s.stage === "adopted") what = L.dAdopted;
  else what = viewOf(s, st.p, L).body;
  const line = st.p.line ? ` ${tpl(L.describeLine, { text: lineFor(s, st.p, L) })}` : "";
  return tpl(L.describe, { k: k + 1, stage: stageTitle(s, L, r), what, line, outcome: outcomeLine(r, L) });
}

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const p = st.p, r = history(p), k = at(r, st.t), s = r.steps[k];
  const W = st.w, narrow = W < 480, pad = narrow ? 8 : 12;
  const out: string[] = [];
  const zh = lang === "zh";

  // Title and step count.
  out.push(text(pad, 18, stageTitle(s, L, r), { "font-size": TYPE.title, class: "fig-t-strong", fill: C.ink }));
  out.push(text(W - pad, 18, tpl(L.stepOf, { k: k + 1, n: r.steps.length }), { "font-size": TYPE.small, "text-anchor": "end", class: "fig-t-muted" }));

  // The stage strip: the process's stages, the current one marked.
  const stripY = 28, chipH = 22, gap = 4;
  const chipW = (W - 2 * pad - gap * (CHIPS.length - 1)) / CHIPS.length;
  const hasIntegration = r.steps.some((x) => x.stage === "integration");
  const curStage = s.stage;
  const reached = new Set(r.steps.slice(0, k + 1).map((x) => x.stage));
  CHIPS.forEach((c, i) => {
    const x = pad + i * (chipW + gap);
    const skipped = c === "integration" && !hasIntegration;
    const isCur = c === curStage;
    const done = reached.has(c) && !isCur;
    out.push(el("rect", {
      x, y: stripY, width: chipW, height: chipH, rx: 4,
      fill: c === "adopted" && isCur ? R.decidedFill : done ? C.panel : C.paper,
      stroke: isCur ? (c === "adopted" ? R.decided : R.mark) : skipped ? C.rule : C.ink3,
      "stroke-width": isCur ? 2 : 1, "stroke-dasharray": skipped ? MARK_DASH : undefined,
      class: isCur ? "pw-chip-current" : undefined,
    }));
    out.push(text(x + chipW / 2, stripY + 15, L[CHIP_KEY[c]], {
      "font-size": TYPE.small, "text-anchor": "middle",
      fill: skipped ? C.ink3 : isCur ? C.ink : C.ink2, class: isCur ? "fig-t-strong" : undefined,
    }));
  });

  // Members panel.
  const top = stripY + chipH + 12;
  const memW = narrow ? W - 2 * pad : 232;
  const rowH = 22;
  const here = new Set(speakers(s, r));
  out.push(text(pad, top + 12, L.circle, { "font-size": TYPE.small, class: "fig-t-muted" }));
  MEMBERS.forEach((m, i) => {
    const y = top + 20 + i * rowH;
    const absent = p.absent && m.id === "E";
    const speaking = here.has(m.id);
    out.push(el("rect", {
      x: pad, y, width: memW, height: rowH - 3, rx: 3,
      fill: absent ? "none" : C.panel,
      stroke: speaking ? R.mark : absent ? C.ink3 : "none", "stroke-width": speaking ? 1.6 : 1,
      "stroke-dasharray": absent ? MARK_DASH : undefined,
      class: speaking ? "pw-speaking" : undefined,
    }));
    const ty = y + 14;
    out.push(text(pad + 6, ty, name(m.id, L), { "font-size": TYPE.body, class: "fig-t-strong", fill: absent ? C.ink3 : C.ink }));
    const tags = [L[m.role], m.facilitator ? L.facilitator : "", m.secretary ? L.secretary : "", absent ? L.absentTag : ""].filter(Boolean).join(zh ? "·" : " · ");
    out.push(text(pad + 26, ty, tags, { "font-size": TYPE.small, fill: absent ? C.ink3 : C.ink2 }));
    const stt = statusAt(r, k, m.id);
    if (stt) {
      const sx = pad + memW - 8;
      const lbl = stt === "counts" ? L.statusCounts : stt === "discarded" ? L.statusDiscarded : L.statusResolved;
      out.push(text(sx - 12, ty, lbl, { "font-size": TYPE.small, "text-anchor": "end", fill: stt === "discarded" ? C.ink3 : C.ink, class: `pw-status-${stt}` }));
      // Shape: filled dot for an Objection that stands, ring for one integrated, the cross of a failed check for a concern that is not an Objection.
      if (stt === "counts") out.push(el("circle", { cx: sx - 4, cy: ty - 4, r: 4, fill: C.ink }));
      else if (stt === "resolved") out.push(el("circle", { cx: sx - 4, cy: ty - 4, r: 4, fill: "none", stroke: C.ink, "stroke-width": 1.4 }));
      else out.push(failCross(sx - 4, ty - 4, 3.6, 1.8));
    }
  });
  const memBottom = top + 20 + MEMBERS.length * rowH;

  // Step panel.
  const sx0 = narrow ? pad : pad + memW + 14;
  const sw = narrow ? W - 2 * pad : W - pad - sx0;
  let y = narrow ? memBottom + 14 : top + 4;
  const v = viewOf(s, p, L);
  // The proposal as it stands at this step.
  const adopted = s.stage === "adopted";
  const viol = claimOf(p)?.kind === "violation";
  const ptext = s.version === 0 ? L.textV0 : viol ? L.textV1v : L.textV1;
  const plines = wrapText(ptext, sw - 16, TYPE.small);
  const ph = 22 + plines.length * 15;
  out.push(el("rect", {
    x: sx0, y, width: sw, height: ph, rx: 4,
    fill: adopted ? R.decidedFill : C.paper, stroke: adopted ? R.decided : R.a, "stroke-width": adopted ? 2 : 1.4,
    class: adopted ? "pw-proposal-adopted" : "pw-proposal",
  }));
  out.push(text(sx0 + 8, y + 15, `${s.version ? L.amended : L.proposal}${adopted ? (zh ? "（" + L.adoptedTag + "）" : ` (${L.adoptedTag})`) : ""}`, {
    "font-size": TYPE.small, class: "fig-t-strong", fill: adopted ? C.ink : R.a,
  }));
  plines.forEach((ln, i) => out.push(text(sx0 + 8, y + 30 + i * 15, ln, { "font-size": TYPE.small, fill: C.ink })));
  y += ph + 14;

  const lh = 15;
  for (const ln of wrapText(v.body, sw, TYPE.small)) { out.push(text(sx0, y, ln, { "font-size": TYPE.small, fill: C.ink })); y += lh; }
  if (v.rows) {
    y += 4;
    const qW = narrow ? sw : Math.min(170, sw * 0.44);
    for (const [q, a, ok] of v.rows) {
      const qLines = narrow ? [q] : wrapText(q, qW - 4, TYPE.small);
      const aX = narrow ? sx0 + 14 : sx0 + qW;
      const aLines = wrapText(a, narrow ? sw - 14 : sw - qW, TYPE.small);
      qLines.forEach((ln, i) => out.push(text(sx0, y + i * lh, ln, { "font-size": TYPE.small, fill: C.ink2 })));
      const ay = narrow ? y + qLines.length * lh : y;
      aLines.forEach((ln, i) => out.push(text(aX, ay + i * lh, ln, { "font-size": TYPE.small, fill: ok ? C.ink : C.ink3, class: ok ? "pw-argued" : "pw-unargued" })));
      y += narrow ? (qLines.length + aLines.length) * lh + 3 : Math.max(qLines.length, aLines.length) * lh + 3;
    }
  }
  if (v.verdict) {
    y += 4;
    for (const ln of wrapText(v.verdict, sw, TYPE.body)) { out.push(text(sx0, y + 2, ln, { "font-size": TYPE.body, class: "fig-t-strong pw-verdict", fill: C.ink })); y += 17; }
  }
  // Who decides at this point.
  y += 6;
  out.push(el("line", { x1: sx0, y1: y - 8, x2: sx0 + sw, y2: y - 8, stroke: C.rule }));
  for (const ln of wrapText(v.who, sw, TYPE.small)) { out.push(text(sx0, y + 4, ln, { "font-size": TYPE.small, fill: C.ink, class: "pw-who" })); y += lh; }
  for (const ln of wrapText(tpl(L.basis, { a: v.article, s: v.sec }), sw, TYPE.small)) { out.push(text(sx0, y + 4, ln, { "font-size": TYPE.small, class: "fig-t-muted" })); y += lh; }
  y += 6;

  let bottom = Math.max(memBottom, y);

  // The same proposal in a conventional reporting line.
  if (p.line) {
    let ly = bottom + 18;
    out.push(el("line", { x1: pad, y1: ly - 12, x2: W - pad, y2: ly - 12, stroke: C.rule }));
    out.push(text(pad, ly + 2, L.lineHead, { "font-size": TYPE.body, class: "fig-t-strong", fill: C.ink }));
    ly += 14;
    // A small tree: E, the manager, on top, the four others below.
    const treeW = narrow ? W - 2 * pad : 230;
    const bx = pad + treeW / 2, by = ly + 12;
    const others = MEMBERS.filter((m) => m.id !== "E");
    const step = treeW / others.length;
    out.push(el("rect", { x: bx - 28, y: by - 10, width: 56, height: 20, rx: 3, fill: C.panel, stroke: p.absent ? C.ink3 : C.ink2, "stroke-dasharray": p.absent ? MARK_DASH : undefined }));
    out.push(text(bx, by + 4, `${name("E", L)} ${L.boss}`, { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink }));
    others.forEach((m, i) => {
      const cx = pad + step * (i + 0.5), cy = by + 40;
      out.push(el("line", { x1: bx, y1: by + 10, x2: cx, y2: cy - 9, stroke: C.ink3 }));
      out.push(el("circle", { cx, cy, r: 9, fill: C.paper, stroke: C.ink2 }));
      out.push(text(cx, cy + 4, name(m.id, L), { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink }));
    });
    const tx = narrow ? pad : pad + treeW + 16, tw = narrow ? W - 2 * pad : W - pad - tx;
    let ty = narrow ? by + 66 : ly + 6;
    for (const ln of wrapText(L.lineMech, tw, TYPE.small)) { out.push(text(tx, ty, ln, { "font-size": TYPE.small, fill: C.ink2 })); ty += lh; }
    ty += 2;
    for (const ln of wrapText(lineFor(s, p, L), tw, TYPE.small)) { out.push(text(tx, ty, ln, { "font-size": TYPE.small, fill: C.ink, class: "pw-line-step" })); ty += lh; }
    bottom = Math.max(by + 54, ty);
  }

  // The run's outcome, in every frame.
  let oy = bottom + 18;
  out.push(el("line", { x1: pad, y1: oy - 12, x2: W - pad, y2: oy - 12, stroke: C.rule }));
  for (const ln of wrapText(outcomeLine(r, L), W - 2 * pad, TYPE.small)) { out.push(text(pad, oy, ln, { "font-size": TYPE.small, class: "fig-t-muted pw-outcome" })); oy += lh; }
  return svg(W, oy, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "pw-governance",
  title: { en: "One proposal through a Holacracy governance meeting, step by step", zh: "一项提案在合弄制治理会议里的逐步处理" },
  labels,
  params,
  timeline: {
    duration: (p) => history(p as P).steps.length - 1,
    rate: 0.6,
    discrete: true,
    // Counted from one, as the panel's "step k of n" counts.
    unit: { symbol: { en: "", zh: "" }, value: (t, _p, lang) => (lang === "zh" ? `第 ${Math.round(t) + 1} 步` : `step ${Math.round(t) + 1}`) },
    keyframes: (p, lang) => {
      const L = labels[lang] ?? labels.en, r = history(p as P);
      const sep = lang === "zh" ? "：" : ": ";
      return r.steps.map((s, i) => ({ t: i, label: s.stage === "objection" ? `${stageTitle(s, L, r)}${sep}${name(s.test.member, L)}` : stageTitle(s, L, r) }));
    },
    // The fifth step, where the Facilitator tests the first concern raised; the
    // sim's tests check that it is a test in every variation.
    poster: () => 4,
  },
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    "no-argument-3": (p) => ({ ...p, k3: false }),
    "violation-dismissed": (p) => ({ ...p, b: "violation-no" }),
    "nobody-absent": (p) => ({ ...p, absent: false }),
    "reporting-line": (p) => ({ ...p, line: true }),
  },
});
