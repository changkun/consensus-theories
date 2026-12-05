// The glossary of the terms page is generated from the chapters (tools/terms.ts). These tests
// check how the generator reads a definition and files a term (on a small book of their own, since
// the chapters keep changing), that every word it lists once per
// meaning has a row in the same-word table and every word of that table is named by its part in
// the glossary, and that the committed glossary is the one the chapters give today. For the
// English edition's list they check that it has the Chinese list's rows, sorted and filed by the
// English, and that every section it points to is in the English build.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import {
  BEGIN_EN, END, MEANINGS, PAGE, PAGE_EN, ROOT, blockEn, boldTerms, cleanEnglish, compareEn, definedInCell, enInitial, enTerm,
  enKey, englishRows, generate, glossVouched, glossaryEntries, headingTerm, inflected, initial, lines, matchingLine,
  partEnglish, plainEnglish, rows, sameEnglish, sameWordTable, scan, titleTerms, type Row,
} from "../tools/terms.ts";

test("boldTerms: the three written forms of a definition", () => {
  assert.deepEqual(boldTerms("这叫作**群体智慧**（wisdom of crowds）。"), [["群体智慧", "wisdom of crowds"]]);
  assert.deepEqual(boldTerms("网络序列是**明智**的（wise），如果"), [["明智", "wise"]]);
  assert.deepEqual(boldTerms("（$\\varphi$ 是**共同知识**，common knowledge）成立"), [["共同知识", "common knowledge"]]);
});

test("boldTerms: a parenthesis that is not English, a label, or a formula is no definition", () => {
  assert.deepEqual(boldTerms("**承诺过的编号**（开始时没有）"), []);
  assert.deepEqual(boldTerms("**定理：** 结论（@sec-px-safety）"), []);
  assert.deepEqual(boldTerms("**故障至多 $f$ 个**（at most f）"), []);
  assert.deepEqual(boldTerms("**没有异议比同意更重要**（Lack of disagreement is more important than agreement）"), []);
});

test("cleanEnglish: the English stops at a Chinese comma and keeps an abbreviation", () => {
  assert.equal(cleanEnglish("focal point，又称谢林点"), "focal point");
  assert.equal(cleanEnglish("conflict-free replicated data type，CRDT"), "conflict-free replicated data type (CRDT)");
  assert.equal(cleanEnglish("distributional preference learning, DPL"), "distributional preference learning (DPL)");
  assert.equal(cleanEnglish("ε-common knowledge"), "ε-common knowledge");
  assert.equal(cleanEnglish("2006"), undefined);
});

test("sameEnglish: case, a bracketed note, and alternatives do not make English differ", () => {
  assert.ok(sameEnglish("Quorum certificate (QC)", "quorum certificate"));
  assert.ok(sameEnglish("opinion", "opinion, judgment"));
  assert.ok(!sameEnglish("manipulate", "manipulation"));
});

test("glossVouched: GLOSSARY.md's English, or the word it gives in brackets that is not an abbreviation", () => {
  assert.ok(glossVouched("Verwaltungsstab", "administrative staff (Verwaltungsstab)"));
  assert.ok(glossVouched("administrative staff", "administrative staff (Verwaltungsstab)"));
  assert.ok(!glossVouched("GST", "global stabilization time (GST)"));
});

test("inflected: the last word differs only in number or inflection", () => {
  for (const [a, b] of [["beats", "beat"], ["organized anarchy", "organized anarchies"], ["coordination equilibrium", "coordination equilibria"], ["process", "processes"]]) {
    assert.ok(inflected(a, b), `${a} / ${b}`);
  }
  for (const [a, b] of [["accept", "accept request"], ["beat", "beat"], ["manipulation", "manipulate"], ["rule", "rules of thumb"]]) {
    assert.ok(!inflected(a, b), `${a} / ${b}`);
  }
});

test("matchingLine: the same section and the same count of non-blank lines", () => {
  const zh = "# 章 {#sec-x}\n\n甲。\n\n## 节 {#sec-x-a}\n\n乙。\n\n丙。\n";
  const en = "# Chapter {#sec-x}\n\nA.\n\n## Section {#sec-x-a}\n\nB.\n\nC.\n";
  const at = [...lines(zh)].findIndex((l) => l.line === "丙。");
  assert.equal(matchingLine(zh, en, at), "C.");
  assert.equal(matchingLine(zh, "# Chapter {#sec-x}\n\nA.\n\n## Section {#sec-x-a}\n\nB and C.\n", at), undefined);
});

test("initial: pinyin of the first character, with the readings the collator gets wrong", () => {
  const cases: Array<[string, string]> = [
    ["阿罗定理", "A"], ["拜占庭故障", "B"], ["策略", "C"], ["重叠共识", "C"], ["调解者", "T"],
    ["单峰偏好", "D"], ["共识", "G"], ["合流", "H"], ["孔多塞赢家", "K"], ["帕累托原则", "P"],
    ["如实投票", "R"], ["协调问题", "X"], ["行政班子", "X"], ["议程", "Y"], ["中位选民", "Z"],
  ];
  for (const [t, l] of cases) assert.equal(initial(t), l, t);
});

test("initial: a term that starts with a letter, a digit, or a bracket", () => {
  const cases: Array<[string, string]> = [
    ["Nash 均衡", "N"], ["BAR 容错", "B"], ["I-合流", "I"], ["ε-共同知识", "E"], ["0-价", "J"], ["(k, t)-稳健", "K"],
  ];
  for (const [t, l] of cases) assert.equal(initial(t), l, t);
});

test("lines: front matter, code, reading lists, and exercises are skipped", () => {
  const text = "---\nsynopsis: \"**甲**（alpha）\"\n---\n# 章 {#sec-x}\n\n**乙**（beta）\n\n```\n**丙**（gamma）\n```\n\n## 练习 {#sec-x-exercises .unnumbered}\n\n**丁**（delta）\n";
  const got = [...lines(text)].flatMap(({ line, sec }) => boldTerms(line).map(([zh]) => `${zh}@${sec}`));
  assert.deepEqual(got, ["乙@sec-x"]);
});

test("titleTerms: a definition box names its title whole and each piece of it", () => {
  assert.deepEqual(titleTerms("共识"), [["共识", undefined]]);
  assert.deepEqual(titleTerms("可能世界、知道与共同知识"), [
    ["可能世界、知道与共同知识", undefined], ["可能世界", undefined], ["知道与共同知识", undefined], ["知道", undefined], ["共同知识", undefined],
  ]);
  assert.deepEqual(titleTerms("I-合流（invariant confluence，Bailis 等人）"), [["I-合流", "invariant confluence"]]);
});

test("definedInCell and headingTerm: a cell or a heading that names the term", () => {
  assert.equal(definedInCell("PI：给定问题（状态和全部共同原因）独立"), "PI");
  assert.equal(definedInCell("事前验尸：假定计划已经失败"), "事前验尸");
  assert.equal(definedInCell("有上界 $\\Delta$，协议知道"), undefined);
  assert.deepEqual(headingTerm("## 粗略共识 {#sec-mg-rough}"), ["粗略共识", "sec-mg-rough", undefined]);
  assert.deepEqual(headingTerm("## 生成式社会选择（generative social choice） {#sec-md-generative}"), ["生成式社会选择", "sec-md-generative", "generative social choice"]);
  assert.equal(headingTerm("## 延伸阅读 {#sec-md-reading .unnumbered}"), undefined);
});

test("plainEnglish and partEnglish: GLOSSARY.md's English for the part a definition is in", () => {
  assert.equal(plainEnglish("trust（Ω 的输出：trusts）"), "trust");
  assert.equal(plainEnglish("manipulation；动词 manipulate"), "manipulation");
  assert.equal(plainEnglish("—"), undefined);
  const es = [{ en: "player", part: "preference", row: 1 }, { en: "participant", part: "truth", row: 2 }];
  assert.equal(partEnglish(es, "preference"), "player");
  assert.equal(partEnglish(es, "organization"), undefined);
  assert.equal(partEnglish(es, null), undefined, "two senses and no part to choose between them");
  assert.equal(partEnglish([{ en: "chosen", part: "coordination", row: 3 }, { en: "decided", part: "coordination", row: 3 }], "coordination"), "chosen / decided");
});

// A small book: a prologue, one chapter of Part I and one of Part IV, and their GLOSSARY.md.
const BOOK: Record<string, string> = {
  "zh/book.yml": "front:\n  - index.md\n  - prologue.md\nparts:\n  - id: coordination\n    chapters:\n      - coordination/01-a.md\n  - id: organization\n    chapters:\n      - organization/19-b.md\n",
  "zh/prologue.md": "# 序章 {#sec-prologue}\n\n本书讲共识。\n",
  "zh/coordination/01-a.md": [
    "# 甲 {#sec-a}", "",
    "## 模型 {#sec-a-models}", "",
    "::: {.definition #def-a title=\"共识\"}", "所有正确的进程决定同一个值。", ":::", "",
    "延迟有三种模型。**异步**时没有上界；介于两者之间的是**部分同步**。多数构成法定人数（quorum）。可能世界（possible world）留到后面。", "",
    "| 模型 | 延迟 |", "|---|---|", "| 同步 | 有上界 |", "| 异步 | 没有上界 |", "| 部分同步 | 最终有上界 |", "",
    "**事前验尸：** 见下表。", "",
    "## 条件 {#sec-a-conditions}", "",
    "| 条件 | 甲 | 乙 |", "|---|---|---|", "| **以问题为条件** | PI：给定问题独立 | 事前验尸：假定计划已经失败 |", "| 交集 | 法定人数：任意两个多数相交 | — |", "",
    "**沿用规则：取编号最大的已接受提案的值。** 提议者照此行事。", "",
    "## 提案 {#sec-a-proposals}", "",
    "一个值**被决定**，结果就**没有**再变。链也可能**分叉**。证明里用到了**沿用规则**。", "",
    "::: {.definition #def-a-worlds title=\"可能世界与知道\"}", "……", ":::", "",
  ].join("\n"),
  "zh/organization/19-b.md": [
    "# 乙 {#sec-b}", "",
    "## 粗略共识 {#sec-b-rough}", "", "正文。", "",
    "## 生成式社会选择（generative social choice） {#sec-b-generative}", "", "正文。", "",
    "## 垃圾桶 {#sec-b-garbage}", "", "四股流里有**方案**。不满的成员可以**分叉**。", "",
    "## 对照 {#sec-b-table}", "",
    "| 机器 | 组织 | 出处 |", "|---|---|---|", "| 副本 | 多中心：许多决策中心 | @sec-b-garbage |", "",
    "## 韦伯 {#sec-b-weber}", "",
    "出发点是**支配**（Herrschaft）。统治者与行政班子（Verwaltungsstab）之间的联系。List 与 Pettit 以群体能动性（group agency）为题写了一本书。", "",
  ].join("\n"),
  "GLOSSARY.md": [
    "## 3 协调", "", "| 中文 | English | 备注 |", "|---|---|---|",
    "| 共识 | consensus | |", "| 同步 | synchronous | |", "| 异步 | asynchronous | |", "| 部分同步 | partially synchronous | |",
    "| 法定人数 | quorum | |", "| 被决定 | chosen / decided | |", "| 以问题为条件的独立 | PI | |", "| 事前验尸 | premortem | |",
    "| 可能世界 | possible world | |", "| 方案 | alternative | |", "| 沿用规则 | the adoption rule | |", "",
    "## 6 组织", "", "| 中文 | English | 备注 |", "|---|---|---|",
    "| 共识（Fogel） | consensus | |", "| 粗略共识 | rough consensus | |", "| 多中心 | polycentric | |", "| 分叉 | fork | |",
    "| 支配 / 行政班子 | domination (Herrschaft) / administrative staff (Verwaltungsstab) | |", "| 群体能动性 | group agency | |", "",
    "## 10 新译名", "", "| English | 中文 | 首次确定于 |", "|---|---|---|", "| generative social choice | 生成式社会选择 | |", "",
  ].join("\n"),
};

test("scan: where a term without English beside it is placed, and with which English", () => {
  const root = mkdtempSync(join(tmpdir(), "terms-"));
  try {
    for (const [file, text] of Object.entries(BOOK)) {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      writeFileSync(join(root, file), text);
    }
    assert.equal(glossaryEntries(root).get("共识")?.length, 2);
    const s = scan(root);
    const at = (zh: string) => {
      const o = s.found.find((x) => x.zh === zh);
      return o && `${o.en} @${o.sec}`;
    };
    // A definition box; GLOSSARY.md's English, of the part the box is in.
    assert.equal(at("共识"), "consensus @sec-a-models");
    // The bold terms of a section, and the first cell of a table that lists their family.
    assert.equal(at("异步"), "asynchronous @sec-a-models");
    assert.equal(at("部分同步"), "partially synchronous @sec-a-models");
    assert.equal(at("同步"), "synchronous @sec-a-models");
    // A cell that defines an abbreviation, or names a term and defines it; a bold label is neither.
    assert.equal(at("以问题为条件的独立"), "PI @sec-a-conditions");
    assert.equal(at("事前验尸"), "premortem @sec-a-conditions");
    // A bold that names a term and says what it is comes before the term in bold.
    assert.equal(at("沿用规则"), "the adoption rule @sec-a-conditions");
    // A gloss with the word GLOSSARY.md gives in brackets; a gloss that names a book's subject is none.
    assert.equal(at("行政班子"), "Verwaltungsstab @sec-b-weber");
    assert.equal(at("支配"), "Herrschaft @sec-b-weber");
    assert.equal(at("群体能动性"), undefined);
    // A plain gloss before a defining cell is the definition; a box after a plain gloss is.
    assert.equal(at("法定人数"), "quorum @sec-a-models");
    assert.equal(at("可能世界"), "possible world @sec-a-proposals");
    // One row of GLOSSARY.md that gives two words.
    assert.equal(at("被决定"), "chosen / decided @sec-a-proposals");
    // A heading that is the term, with or without English.
    assert.equal(at("粗略共识"), "rough consensus @sec-b-rough");
    assert.equal(at("生成式社会选择"), "generative social choice @sec-b-generative");
    // A bold in a part GLOSSARY.md gives no English for is passed over for a later one.
    assert.equal(at("分叉"), "fork @sec-b-garbage");
    // An emphasis is no term; Part I's English is not Part IV's; a row that recaps is no definition.
    assert.equal(at("没有"), undefined);
    assert.equal(at("方案"), undefined);
    assert.equal(at("多中心"), undefined);
    assert.deepEqual(s.boldNoEnglish.map((b) => b.zh).filter((zh) => ["方案", "没有"].includes(zh)).sort(), ["方案", "没有"].sort());
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// A chapter in both editions, for the English list's English.
const BOOK_EN: Record<string, string> = {
  "zh/book.yml": "front:\n  - index.md\nparts:\n  - id: organization\n    chapters:\n      - organization/19-b.md\n",
  "zh/organization/19-b.md": [
    "# 乙 {#sec-b}", "",
    "## 韦伯 {#sec-b-weber}", "",
    "出发点是**支配**（Herrschaft）。", "",
    "若多数人这样排，称 $x$ **多数胜**（beats）$y$。", "",
    "**进程**（process）是机器。它发出**接受请求**（accept）。", "",
    "## 别处 {#sec-b-other}", "",
    "第一句。", "", "副本的**视图**（view）。", "",
  ].join("\n"),
  "en/organization/19-b.md": [
    "# B {#sec-b}", "",
    "## Weber {#sec-b-weber}", "",
    "It starts from **domination** (Herrschaft).", "",
    "If a majority ranks so, $x$ is said to **beat** $y$ by majority.", "",
    "**Processes** are machines. One sends an **accept request**.", "",
    "## Elsewhere {#sec-b-other}", "",
    "The first sentence and the replicas' **views**.", "",
  ].join("\n"),
  "GLOSSARY.md": "## 6 组织\n\n| 中文 | English | 备注 |\n|---|---|---|\n| 支配 | domination (Herrschaft) | |\n",
};

test("englishRows: the English chapter's term with the German, and its number and inflection", () => {
  const root = mkdtempSync(join(tmpdir(), "terms-en-"));
  try {
    for (const [file, text] of Object.entries(BOOK_EN)) {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      writeFileSync(join(root, file), text);
    }
    const rs = rows(scan(root).found);
    const en = new Map(englishRows(rs, root).map((r) => [r.zh, r.en]));
    // The Chinese list keeps the original's gloss.
    assert.equal(rs.find((r) => r.zh === "支配")?.en, "Herrschaft");
    assert.equal(en.get("支配"), "domination (Herrschaft)");
    assert.equal(en.get("多数胜"), "beat");
    // A capital that starts a sentence is not the term's.
    assert.equal(en.get("进程"), "processes");
    // More than inflection, or a section whose lines do not match, keeps the row's English.
    assert.equal(en.get("接受请求"), "accept");
    assert.equal(en.get("视图"), "view");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the core terms of the chapters are in the glossary with GLOSSARY.md's English", () => {
  const { rows } = generate();
  const en = (zh: string) => rows.filter((r) => r.term.replace(/（@[^）]*）$/, "") === zh).map((r) => r.en);
  for (const [zh, e] of [["共识", "consensus"], ["协调", "coordination"], ["同步", "synchronous"], ["异步", "asynchronous"]]) {
    assert.ok(en(zh).some((x) => sameEnglish(x, e)), `${zh}: ${en(zh).join(", ") || "no row"}`);
  }
  assert.ok(!rows.some((r) => ["没有", "存在", "一个", "某一个"].includes(r.term)), "an emphasis in bold is a row");
});

test("every word given one row per meaning has a row in the same-word table", () => {
  const words = sameWordTable(readFileSync(join(ROOT, PAGE), "utf8"));
  for (const w of MEANINGS) assert.ok(words.includes(w), `${w} is not in the same-word table of ${PAGE}`);
});

test("every glossary row of a word in the same-word table names its part or chapter", () => {
  const { page, rows } = generate();
  const words = sameWordTable(page);
  for (const r of rows) {
    const bare = r.term.replace(/（@[^）]*）$/, "");
    if (words.includes(bare)) assert.notEqual(bare, r.term, `${r.term} has no part or chapter`);
  }
  const ability = rows.filter((r) => r.term.startsWith("能力（"));
  assert.deepEqual(ability.map((r) => r.en).sort(), ["ability", "competence"]);
});

test("the glossary in zh/terms.md is the one the chapters give (node tools/terms.ts --check)", () => {
  const { page, fresh, rows } = generate();
  assert.ok(rows.length > 300, `only ${rows.length} rows`);
  assert.equal(page, fresh, `${PAGE}: the glossary is stale; run node tools/terms.ts`);
});

test("enKey and enInitial: the English list files by the first Latin letter after a leading \"the\"", () => {
  const cases: Array<[string, string, string]> = [
    ["the adoption rule", "adoption rule", "A"], ["ε-common knowledge", "common knowledge", "C"],
    ["0-valent", "valent", "V"], ["(k, t)-robust", "k, t)-robust", "K"], ["Borda count", "Borda count", "B"],
    ["PI", "PI", "P"], ["theorem", "theorem", "T"],
  ];
  for (const [en, key, l] of cases) {
    assert.equal(enKey(en), key, en);
    assert.equal(enInitial(en), l, en);
  }
});

test("blockEn: rows sorted by English without case, grouped by letter, the part or chapter carried over, no Chinese", () => {
  const rs: Row[] = [
    { term: "议程（@sec-part-truth）", zh: "议程", label: "sec-part-truth", en: "agenda", sec: "sec-ja-framework" },
    { term: "沿用规则", zh: "沿用规则", en: "the adoption rule", sec: "sec-px-protocol" },
    { term: "博尔达计数", zh: "博尔达计数", en: "Borda count", sec: "sec-mj-borda" },
    { term: "合流的", zh: "合流的", en: "confluent", sec: "sec-na-calm" },
    { term: "ε-共同知识", zh: "ε-共同知识", en: "ε-common knowledge", sec: "sec-cv-limits" },
    { term: "议程（@sec-part-preference）", zh: "议程", label: "sec-part-preference", en: "agenda", sec: "sec-mn-agenda" },
    { term: "最优反应", zh: "最优反应", en: "best response", sec: "sec-cv-focal" },
    { term: "合流", zh: "合流", en: "confluent", sec: "sec-na-calm" },
  ];
  assert.deepEqual(blockEn(rs).split("\n"), [
    BEGIN_EN, "",
    "### A {#sec-terms-a}", "", "| Term | See |", "|---|---|",
    "| the adoption rule | @sec-px-protocol |",
    "| agenda (@sec-part-preference) | @sec-mn-agenda |",
    "| agenda (@sec-part-truth) | @sec-ja-framework |", "",
    "### B {#sec-terms-b}", "", "| Term | See |", "|---|---|",
    "| best response | @sec-cv-focal |",
    "| Borda count | @sec-mj-borda |", "",
    // Two forms of one word of the original, with one English and one section, print as one row.
    "### C {#sec-terms-c}", "", "| Term | See |", "|---|---|",
    "| ε-common knowledge | @sec-cv-limits |",
    "| confluent | @sec-na-calm |", "",
    END,
  ]);
});

// The ids of the English build: an English page's own, and a Chinese page's where the English
// edition has no such page yet (the build then uses the Chinese one).
function englishIds(): Set<string> {
  const ids = new Set<string>();
  const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true })
    .flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : d.name.endsWith(".md") ? [join(dir, d.name)] : []));
  const add = (file: string) => { for (const m of readFileSync(file, "utf8").matchAll(/\{#([\w-]+)/g)) ids.add(m[1]); };
  for (const f of walk(join(ROOT, "en"))) add(f);
  for (const f of walk(join(ROOT, "zh"))) if (!existsSync(join(ROOT, "en", relative(join(ROOT, "zh"), f)))) add(f);
  return ids;
}

test("the English list has the Chinese list's rows, sorted by their English, and every reference is in the build", () => {
  const { rowsEn: rows } = generate();
  const blk = blockEn(rows);
  const listed = blk.split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("| Term"));
  const zh = readFileSync(join(ROOT, PAGE), "utf8");
  const zhBlock = zh.slice(zh.indexOf("<!-- terms:begin"), zh.indexOf(END));
  const zhListed = zhBlock.split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("| 术语"));
  // Every row of the Chinese list; two that print alike in English are one line.
  assert.equal(rows.length, zhListed.length, "the English rows and the Chinese list differ in length");
  assert.equal(listed.length, new Set(rows.map((r) => `${enTerm(r)} @${r.sec}`)).size);
  const sorted = [...rows].sort(compareEn);
  for (let i = 1; i < sorted.length; i++) assert.ok(compareEn(sorted[i - 1], sorted[i]) < 0, `${sorted[i - 1].en} / ${sorted[i].en}`);
  // The list as written: each row under the letter of its English, in order of the English
  // without case, a leading "the", or a leading symbol.
  const base = new Intl.Collator("en", { sensitivity: "base", numeric: true });
  let letter = "", previous = "";
  for (const l of blk.split("\n")) {
    const h = /^### (\S+) \{#sec-terms-/.exec(l);
    if (h) { letter = h[1]; previous = ""; continue; }
    if (!l.startsWith("| ") || l.startsWith("| Term")) continue;
    const en = l.slice(2, l.indexOf(" | ")).replace(/ \(@[\w-]+\)$/, "");
    assert.equal(enInitial(en), letter, `${en} is under ${letter}`);
    assert.ok(base.compare(enKey(previous), enKey(en)) <= 0, `${previous} comes before ${en}`);
    previous = en;
  }
  const groups = [...blk.matchAll(/^### (\S+) \{#sec-terms-(\S+)\}$/gm)].map((m) => m[1]);
  assert.deepEqual(groups, [...groups].sort(), "the letters are out of order");
  const ids = englishIds();
  for (const l of listed) {
    for (const m of l.matchAll(/@([\w-]+)/g)) assert.ok(ids.has(m[1]), `${l}: @${m[1]} is not in the English build`);
  }
});

test("the glossary in en/terms.md is the one the chapters give (node tools/terms.ts --check)", (t) => {
  const { pageEn, freshEn } = generate();
  if (pageEn === undefined) return t.skip(`${PAGE_EN} is not written yet`);
  assert.equal(pageEn, freshEn, `${PAGE_EN}: the glossary is stale; run node tools/terms.ts`);
});
