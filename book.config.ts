// What this book tells bookkit, the engine in a checkout beside this repository
// (../bookkit; its README documents every key). The structure of each edition is
// <lang>/book.yml; this file holds the rest.

import { defineBook } from "bookkit/config.ts";
import { briefLabels, films, footerAuthor, head, lines } from "./src/hooks.ts";

export default defineBook({
  bookkit: "716ef7d1ad06ba473e1a6e6ace50d7f9c2fdae01",
  // The Chinese edition is the original; the English one follows it.
  editions: ["zh", "en"],
  // A comma, a full stop or a parenthesis stays on the line of the formula it touches.
  math: { mark: 24 },
  original: "zh",
  cover: "src/cover.ts",
  // The styles this book adds, and those of its chapter films.
  css: ["src/styles/book-extra.css", "src/styles/films.css"],
  // The film player, in the page script; a film itself loads when it is played.
  client: "src/films/player.ts",
  // A brief opens with the one question the page answers; it needs no pointer.
  // The other rows are maps into the page, so each bullet points at a section.
  brief: { rows: ["question", "ideas", "evidence", "open"], unpointed: ["question"] },
  callouts: {
    // The running case: the open-source project whose main branch is the shared state.
    case: { label: "The running case" },
  },
  titleNumber: true,
  i18n: {
    zh: {
      callout: { case: "回到 Moot", frontier: "确定的、有争议的、未知的", aside: "深入一步", code: "代码" },
      brief: { head: "本章导读", rows: { question: "本章问题", ideas: "要点", evidence: "依据", open: "未决" } },
    },
    en: {
      callout: { case: "Back to Moot", frontier: "Settled, disputed, unknown", aside: "Going deeper", code: "Code" },
      brief: { head: "This chapter in brief", rows: { question: "The question", ideas: "Key points", evidence: "Evidence", open: "Open" } },
    },
  },
  checks: { status: true },
  // A link from a chapter to a file of this repository (the Go code under code/)
  // becomes a page of the site showing the file.
  sources: true,
  // The seal red of a decided value; everything else stays in the ink ladder.
  // In figures the same red marks a decided value (src/figures/lib/roles.ts).
  theme: {
    accent: "#a3311f", "accent-ink": "#862617", "accent-soft": "#f8eeeb",
    "fig-c8": "#a3311f", "fig-decided-fill": "rgba(163, 49, 31, 0.13)",
    dark: { accent: "#f0957f", "accent-ink": "#f5b3a3", "accent-soft": "#3a2420", "fig-c8": "#f0957f", "fig-decided-fill": "rgba(240, 149, 127, 0.18)" },
  },
  header: { logo: "src/styles/logo.svg", repo: false },
  footer: {
    author: { name: "欧长坤", url: "https://changkun.de" },
    org: { name: "Latere AI", url: "https://latere.ai", mark: "src/styles/latere-mark.svg" },
    source: false,
  },
  // The footer names the author as each edition writes the name; `head` is given what a
  // search result or a link preview says about a page that has no synopsis.
  hooks: [briefLabels(), films(), footerAuthor({ en: "Changkun Ou" }), lines(), head({
    zh: "群体如何在分歧中形成一致并继续前进：协议、投票、集体判断、组织，以及 AI 改变了什么。",
    en: "How groups reach agreement amid disagreement and keep moving: protocols, voting, collective judgment, organizations, and what AI changes.",
  })],
});
