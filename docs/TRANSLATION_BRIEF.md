# Translating a page into the English edition

The book is written in Chinese (`zh/`); the English edition (`en/`) follows it page by
page. This brief is for whoever writes `en/<path>.md` from `zh/<path>.md`. The original's
rules (`CONVENTIONS.md`, `GLOSSARY.md`) bind the translation wherever they are not about
Chinese; this file says how they read in English, and what is fixed.

## The model page

`en/coordination/03-paxos.md` is the translation of the book's exemplar chapter. Read it
beside `zh/coordination/03-paxos.md` before translating anything: how a paragraph is
rebuilt as English sentences, how a term the original glosses becomes a bold English
term, how locators, trace tables, captions, box titles and the brief are written, and how
a sentence that names a control of a figure uses the words of the figure's English labels
("select \"proposers ignore reported values\"").

## What a translated page is

- **The same page, written for an English-language reader.** Same path, same front matter
  keys, same headings in the same order with the same ids, the same blocks, figures,
  tables, formulas, cross-references and citations, paragraph for paragraph. A reader of
  either edition who follows a link to `#sec-px-quorum`, paragraph 3, finds the same
  thought.
- **Written, not transposed.** The sentences are English sentences: the order of clauses,
  the choice of verb, the connectives are what a careful English textbook would use. A
  paragraph is the unit that must correspond; within it, sentences may be merged, split or
  reordered when English asks for it. Nothing is added, nothing is dropped, nothing is
  made stronger or weaker.
- **Not a re-verification.** The claims were checked against their sources when the
  original was written (`docs/claims/<stem>.jsonl`). The translation carries them over. It
  does consult the sources for wording (next section).

## Strength is content

This book's value to its reader is that every claim says what kind of claim it is and how
far it holds. A translation damages it most easily here, by smoothing. For every sentence:

- **Every hedge survives at the same strength**: 可能 (may), 往往 (often, tends to), 通常
  (usually), 多数 (most), 在这个模型里 (in this model), 在这些设定下 (under these
  settings), 截至 … (as of …), 原文说 (the article says), 作者认为 (the authors argue),
  没有找到 (found none, with its scope). A conditional stays conditional; "correlates
  with" never becomes "leads to"; "is argued" never becomes "is shown".
- **Every condition of a theorem, model or measurement stays in the sentence that states
  it** (how many options, which network model, which sample, which period, which tool
  version).
- **The kind of each claim stays visible**: theorem, consequence of a stated model,
  measurement, survey, case, a participant's statement, the book's own inference or
  calculation.
- **No verdicts or emphasis that the original lacks.** No "interestingly", "notably",
  "crucially", "of course", "clearly", "it is well known"; no "revolutionary", "powerful",
  "elegant", "striking". No exclamation marks.

## Sources and quotations

- **A quotation from an English source is the source's own words**, never a translation
  back from the Chinese. The ledger row for the sentence (`docs/claims/<stem>.jsonl`:
  `claim` is the Chinese clause, `anchor` up to 25 words of the source, `locator` where)
  finds the passage; `python3 tools/source.py <key> --grep '<words>'` prints it from the
  cached text. Quote exactly, in double quotation marks, with the locator.
- **Where the original's Chinese for a source's term differs from the source's own word**
  (幂律分布 for a source that says "the power function"), use the source's word when the
  sentence reports the source, and the standard English term otherwise.
- **Where the original paraphrases an English source closely**, write the paraphrase with
  the source's own terms (the anchor shows them), so that an English reader who opens the
  source recognizes the passage. Do not turn a paraphrase into a quotation.
- **A quotation from a German or French source** that the original gives in the source
  language with a Chinese rendering: keep the source-language words exactly as the page
  has them and render them into English from the source language, not from the Chinese.
- **A source the cache lacks, or a passage you cannot find**: translate the Chinese
  sentence as a paraphrase, never as a quotation.
- **Locators** are rewritten in English form: 第 12 页 → p. 12; 第 151–165 页 →
  pp. 151–165; 第 3 节 → §3; 第 3.2 节 → §3.2; 定理 3.1 → Theorem 3.1; 引理 → Lemma;
  命题 → Proposition; 定义 → Definition; 推论 → Corollary; 算法 → Algorithm; 表 5 →
  Table 5; 图 2 → Figure 2; 式 (4) → Eq. (4); 摘要 → abstract; 引言 → introduction; 附录 B → Appendix B;
  注 3 → n. 3; 第 2 章 → ch. 2; “…”一节 → the section "…". Citation keys never change:
  `[@lamport2001paxos, 第 2.4 节]` becomes `[@lamport2001paxos, §2.4]`. A range of sections is
  §§5.1–5.4. Inside one bracket a semicolon separates citations (`[@a, p. 3; @b]`), so a
  locator never contains one: 第 1.2 节；第 1.4 节，表 I becomes "§1.2, §1.4, Table I".
  In running text: "Section 6 of the paper", "footnote 17 of the paper". A source's own
  names for its numbered items stay as the source prints them (Agenda Proposition 2,
  Result 1, Example 6.1, Conclusion 2); two sections in one locator are "§3, §3.1", whichever way the original joins them, and two
  items of one kind share the plural ("Theorems 1, 2", "Eqs. (1), (6)"); 附录表 3 is
  "appendix, Table 3"; in running text, "Equation (7) of the paper".
  Steps of a proof or procedure keep the original's numerals ("Step 1", "steps 2 to 5").
  第 1 段 is "para. 1"; a footnote marked with a symbol is "footnote §".

## Fixed renderings

`GLOSSARY.md` gives the English of every term the book defines: use exactly that word,
every time. A term is glossed once per chapter where the original glosses it; the original's
form 中文（English）becomes the English term in bold where the original has bold (a
definition), and the parenthesis disappears. Where the original's parenthesis explains a
Chinese rendering or tells two Chinese words apart, write what an English reader needs
(often nothing). Names of people, theorems, systems and models
are as the sources write them. The original writes eight names in Chinese characters
(Condorcet, Borda, Arrow, Pareto, Bayes, Schelling, David Lewis, Byzantine) and cites those
authors in parentheses because of it; English writes every name in Latin letters and may
cite them in the narrative form.

| Original | English |
|---|---|
| 本书 | this book (never "we", "I", "the author") |
| 本书的推断 | the book's inference |
| 本书的计算 | the book's calculation |
| 本书的推导 | the book's derivation |
| 本书的读法、解读、理解 | the book's reading |
| 本书的构造 | the book's construction |
| 本书的归纳、概括、整理 | the book's summary |
| 本书的对照 | the book's comparison |
| 本书的示意 | the book's illustration |
| 本书的解释、说明 / 例子 / 模拟 | the book's explanation / example / simulation |
| 本书的测试 / 本书的检查、核对 | the book's tests / the book's check |
| 为说明而设 / 为说明而构造 | set for illustration / constructed for illustration |
| 通知 (a learner's) / 沿用 | notification / adopt (the adoption rule) |
| 本书的精确计算 | the book's exact computation (`parity.py` counts the words "the book's calculation": use them only for 本书的计算) |
| 本书的译法 (a note on a Chinese rendering) | drop the note, or say whose term the English word is ("the paper's own term") |
| 示意程序 | illustrative program |
| 复现 | reproduction; reproduce |
| 重新实现 | re-implementation |
| 另设 | a separate scenario |
| 为教学构造的数据 | numbers constructed for teaching |
| 截至 2026 年 12 月 | as of December 2026 |
| 回到 Moot (the case box) | set by the build; the box's title is translated |
| 确定的。有争议的。未知的。 (closing box) | **Settled.** **Disputed.** **Unknown.** |
| 延伸阅读 / 练习 / 边界 | Further reading / Exercises / Limits |
| 共享且互斥的状态 | shared and exclusive state |
| 事先一致 | agreement in advance |
| the seven meanings of 共识 in chapter 21's table | deliberative consensus (Habermas), overlapping consensus (Rawls), consensus democracy (Lijphart), rough consensus (RFC 7282), consent decision-making (sociocracy), conflictual consensus (Mouffe), the consensus of Part I |
| 支配 (Weber's Herrschaft) | domination |
| 一致同意 / 主持人 / 顾虑 / 反对 | unanimity / the chair / concern / objection |
| 桥接章 | bridge chapter |
| 预测竞赛 | forecasting tournament |
| 过半数 / 多数规则 | majority (simple majority where the source says so) / majority rule |
| 本书的整理 (a table's provenance) / 本书的写法 | the book's arrangement / the book's presentation |
| 代理人 / 调解者自身的倾向 | delegate / the mediator's own leaning |
| 题 (a test item, chapter 29) / 问题 (chapter 14) | question / problem |
| 平均正确率 | average accuracy |
| 本书的计数 | the book's count |
| 最大最小规则 | maximin rule |
| 按定理的（3） | item 3 of the theorem |
| 第 N 条 / 序言 (of a constitution) | Art. N / Preamble |
| 一致 (the property) / 共识 (the problem, the practice) | agreement / consensus |
| 提案、提议者、接受者 | proposal, proposer, acceptor |
| 维护者、贡献者、合并请求、主分支 | maintainer, contributor, pull request, main branch |
| 法定人数 | quorum |
| 被决定 (Paxos, Part I) | decided (the book's word; Lamport's "chosen" is mentioned once, where the original mentions it) |
| 沿用规则 / 承诺规则 | the adoption rule / the promise rule |
| 推演 (a `.trace` example) | trace |
| 执行 (of a protocol) | run (the word of the impossibility and common-knowledge literature; "admissible run", "deciding run") |
| 提交规则 / 指挥官 / 长期不变的领导者 | commit rule / commander / long-lived leader |
| 朱红框 (the frame of a decided or chosen outcome) | seal-red frame |
| 品红 (what a figure points at; a failed check) | magenta |
| 正确进程 / 故障进程 | correct process / faulty process ("nonfaulty" where a source's own term is reported, one spelling throughout) |
| 算力 / 对手 / 攻击者 | hash power / adversary / attacker (the last only where the original says 攻击者) |
| 原文 (a source just cited) | the paper, the article, the book: whichever it is |
| unnamed parties in an example | roles where the original has roles; Alice and Bob for an unnamed pair of people in a story with no other names |
| 甲、乙、丙 (labels of people in an example) | letters the page uses for nothing else, X, Y, Z by default ("X's first proposal"), or R, S, T where X, Y, Z are taken |
| 加权的 Nash 讨价还价解 | asymmetric Nash bargaining solution (weighted solutions for Roth's family) |
| 谈判破裂点 / 收益 | disagreement point / gains (payoff for what a player gets at disagreement or breakdown) |
| 评审日 | review days |
| 选项、候选者 | alternative (social choice, and wherever the chapter's sources say so, as in the hidden-profile literature), option (elsewhere); candidate |
| 真值 | the true value (in a theorem or a model); the truth (in a summary) |
| amounts of money | "100 dollars", "USD 6 million": a dollar sign starts a formula |
| 谎报、操纵 | misreport, manipulate |

Evidence labels of a brief (in bold, with a colon, as in the original): 定理 Theorem,
边界 Limit, 反例 Counterexample, 有争议 Disputed, 未知 Unknown, 调查 Survey, 模拟
Simulation, 实验 Experiment, 论证 Argument, 案例 Case, 测量 Measurement, 陈述 Statement,
模型 Model. `tools/parity.py` counts these and the three "the book's …" labels against the
original.

## Voice and form in English

- **Plain expository prose**, the register of a good English-language textbook: short
  declarative sentences, concrete verbs, active voice where an agent exists. American
  spelling. Present tense for what a protocol, theorem or model does; past tense for what
  a study found.
- **No first person.** "This book" for the book's position. "We" only where the original
  uses 我们 to derive something together with the reader, and no more often. "You" only
  where the original addresses the reader (instructions for operating a figure).
- **Processes are not people** in the protocol chapters: a process receives, stores and
  sends; it does not want, believe, or change its mind. "Knows" is the technical term the
  first chapter defines.
- **No dashes as punctuation** (no em dash, no spaced en dash). Use a comma, a colon,
  parentheses, or two sentences. An en dash joins number ranges (pp. 151–165) and the items of a figure's own label where the label has one (the axis "A–B–C").
- **Punctuation and type**: ASCII punctuation; double quotation marks, single inside
  double; a comma or period goes outside the closing quotation mark unless it belongs to
  the quoted words (`calls it "chosen"; this book says`); titles of books and journals in italics, titles of articles in quotation marks
  only where the original names a title; the Oxford comma; numerals for every quantity
  the original writes in numerals, with the same precision and unit ("71%", "2 percentage
  points", "90 requests a week"); small counts the original writes in Chinese numerals may
  be spelled out. No Chinese characters and no full-width punctuation anywhere on the
  page, the front matter and captions included, with no exception: the terms page and its
  generated list of terms are English only.
- **Ranges of steps, pages and chapters** take an en dash without spaces (steps 2–3,
  chapters 8–12), where the original writes 至.
- **Headings** in sentence case ("Why a decision is never overturned"), with the
  original's `{#id}` and classes unchanged.
- **Moot** is fictional; a chapter says so where the original does. Roles, not names.
- **The book's own gloss in quotation marks** (the original puts a paraphrase in “ ”) reads in
  English like a quotation from the source, above all before a citation: write it without
  quotation marks, or make plain whose words they are.
- **Sentences the original keeps short stay short.** A sentence of more than about 35
  words is split, except the statement of a theorem or a definition whose list of conditions
  belongs in one sentence.

## Markup

Everything that is not prose is copied unchanged: front matter keys and `status`; the
`sources:` list; `{#id}` and classes; fenced blocks `:::` with their kinds, ids and
options (the `title="…"` is prose: translate it, and use single quotation marks inside a title, since a double one ends it); figure blocks (` ```{figure} `: the
`figure`, `label` and parameter lines unchanged, `fig-cap` translated, with `\"` for a
quotation mark inside the caption; a parameter line whose value is Chinese text cannot be
copied: give the module a keyword for that value, use the keyword in both editions, and
report it); formulas (only
Chinese words inside `\text{…}` are translated, and they may change places as English
asks); code blocks (comments in the code are
translated only where the original's comments are Chinese); table structure (cells
translated); `@sec-…`, `@fig-…`, `@thm-…` references (the build writes "Section 3.2",
"Figure 3.1" in their place, so the sentence around a reference is written for that:
"@sec-px-quorum shows …", "(@fig-px-trace)"); citations `[@key, locator]`. A cross-reference
at the start of a sentence is fine.

The interface of a figure (labels, buttons, descriptions) comes from the figure module's
`en` block, not from the page. When a caption or a sentence names a control or a label of
a figure, use the words of that block (`src/figures/<name>.ts`); if the block's English is
wrong or unidiomatic, correct it there, in a separate commit, and say so.

## Checks and commits

    python3 tools/parity.py <part>/<file>.md        # must report no error; read the notes
    node node_modules/bookkit/bin/bookkit.ts build --lenient --out .cache/site
    CHROME=… node node_modules/bookkit/bin/bookkit.ts shots --site .cache/site --shots .cache/shots [--fig <name>] en/<part>/<file>.html

`--fig` goes before the page path; after it, it is ignored without a word.

**The check serves the page, never the reverse.** Do not bend a sentence to make a count
come out: write "loses its only point", not "loses the only 1 point", and name a thing
where English would name it instead of repeating its symbol. The check reports as errors
only what must match (ids, blocks, figures, which formulas and which references and
citations occur, paragraphs per section, the fixed labels) and as notes what may differ
for a reason (how often a formula, a reference or a number occurs); each note should
have a reason that fits in one line.

`parity.py` notes numbers that only one side has. Some are expected: "phase 1" and "phase 2" where the original spells the ordinal in Chinese, a
small count spelled out in English, "Lemma 1" where the original numbers a lemma in
Chinese numerals, a number that the original repeats inside a gloss. Any other difference
in numbers is a mistake until shown otherwise.

Look at the page at both widths and at each figure with its snapshots: English labels are
longer than Chinese ones, and a label that overlaps or is clipped is fixed in the figure
module (a shorter word in its `en` block, or the layout), with the figure's tests still
passing (`npm test`, `npx tsc --noEmit`).

Two numbered items in one locator are joined with a comma ("Definition 1, Lemma 2").
A header cell of a trace table may be shortened when the full English overflows the text
column at 1280 px (the columns after the second do not wrap).

A chapter film (`src/films/chNN.ts`) reads some figure and simulation modules. Changing
one of them, or the film's English words, makes the rendered video stale: find the films
that import a file before changing it (`grep -l "<module>" src/films/*.ts`) and render
them again afterwards.

Check a figure's English step or time readout ("round 2", "t = 2", never "2 round").

A label in a figure's `en` block has to fit where the Chinese label sat: prefer the short
word, and look at the figure at 390 px after changing one. A wide table that scrolls
sideways inside its frame at 390 px is acceptable.

Commit each page on its own (`en: chapter 3`, a blank line, a body that says what the
commit holds).
