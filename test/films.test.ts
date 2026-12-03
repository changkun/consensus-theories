// The parts of the film kit that are logic rather than drawing: how text is
// measured and wrapped, how much a viewer has to read, the timing helpers,
// the fallback between editions, and what the build checks in a film.

import { test } from "node:test";
import assert from "node:assert/strict";
import { RULES, beat, closeSeconds, film, measure, pick, ramp, readUnits, sayer, stagger, window01, wrap, type FilmDef } from "../src/films/kit.ts";
import { checkFilm, filmBlock, filmDuration, filmName, videoFile, VIDEO_FILE } from "../src/films/registry.ts";
import type { FilmMeta } from "../src/films/assemble.ts";
import { WORDS } from "../src/films/words.ts";

test("wrap: Han text breaks anywhere and every line fits", () => {
  const s = "两个多数派至少有一个公共成员，后来的提议者因此一定会问到参与过先前决定的接受者。";
  const lines = wrap(s, 21, 360);
  assert.equal(lines.join(""), s);
  for (const l of lines) assert.ok(measure(l, 21) <= 360, l);
  assert.ok(lines.length > 1);
});

test("wrap: closing punctuation never starts a line, opening never ends one", () => {
  // Seventeen characters fill a 340 px line at 20 px, so the comma would start the next one.
  const lines = wrap("一二三四五六七八九十一二三四五六七，后面还有字（括号里）。", 20, 340);
  for (const l of lines.slice(1)) assert.ok(!/^[，。）]/.test(l), `line starts with closing punctuation: ${l}`);
  for (const l of lines) assert.ok(!/（$/.test(l), `line ends with an opening bracket: ${l}`);
  assert.equal(lines.join(""), "一二三四五六七八九十一二三四五六七，后面还有字（括号里）。");
});

test("wrap: Latin words and numbers stay whole, and a sign stays with its number", () => {
  const lines = wrap("Paxos keeps a decided value; q1 + q2 > n and −2.5 stay whole", 20, 150);
  const words = lines.join(" ").split(/\s+/);
  assert.ok(words.includes("Paxos") && words.includes("decided") && words.includes("−2.5"));
  assert.deepEqual(wrap("第一行\n第二行", 20, 600), ["第一行", "第二行"]);
});

test("wrap: English keeps a formula, a subscript and a quotation together", () => {
  const s = "With f = 4 the proposition does not apply, since 2f + 2 = 10 is not below p₁ + p₂ > 1; the grades \"strict,\" \"similar,\" and \"none\" are the book's reading.";
  for (let width = 120; width <= 420; width++) {
    const lines = wrap(s, 21, width);
    assert.equal(lines.join(" "), s, `width ${width}`);
    for (const l of lines) {
      assert.ok(!/(^|\s)[=+>]$|^[=+>]\s/.test(l), `width ${width}: a line ends or starts with an operator: ${l}`);
      assert.ok(!/(^|\s)"$/.test(l) && !/^"(\s|$)/.test(l), `width ${width}: a quotation mark is cut from its word: ${l}`);
      assert.ok(!/p$|^[₁₂]/.test(l), `width ${width}: a subscript is cut from its symbol: ${l}`);
    }
  }
});

test("wrap: English keeps a short pair in parentheses on one line", () => {
  const s = "so Krum is (θ, f)-Byzantine resilient, and A2 accepts (1, X) at once";
  for (let width = 100; width <= 400; width++) {
    const lines = wrap(s, 21, width);
    assert.equal(lines.join(" "), s, `width ${width}`);
    for (const l of lines) assert.ok(!/\([^)]*$/.test(l), `width ${width}: a pair is cut: ${l}`);
  }
});

test("wrap: text with Han characters breaks as it always did", () => {
  // Beside Han text a formula may break: the original's films were laid out so.
  assert.deepEqual(wrap("任意两个 3 个成员的集合至少共有 1 个成员，因为 3 + 3 > 5。", 21, 260), ["任意两个 3 个成员的集合至", "少共有 1 个成员，因为 3 +", "3 > 5。"]);
});

test("measure: a Han character is as wide as its size; Latin is narrower", () => {
  assert.equal(measure("接受者", 20), 60);
  assert.ok(measure("abc", 20) < 60);
});

test("readUnits: Han characters and Latin runs count one each, punctuation nothing", () => {
  assert.equal(readUnits("A1 收到 X。"), 4);
  assert.equal(readUnits("(1, X)"), 2);
  assert.equal(readUnits("q1 + q2 > n"), 3);
  assert.equal(readUnits("，。；"), 0);
});

test("timing: ramp, stagger, window01 and beat", () => {
  assert.equal(ramp(0, 1, 2), 0);
  assert.equal(ramp(1.5, 1, 2), 0.5);
  assert.equal(ramp(3, 1, 2), 1);
  assert.equal(ramp(1, 1, 1), 1); // an instant entrance
  assert.equal(stagger(1.25, 1, 0.5, 1, 0.5), 0); // the second entrance starts at 1.5
  assert.equal(stagger(2, 1, 0.5, 1, 0.5), 1);
  assert.equal(window01(5, 0, 10), 1);
  assert.equal(window01(10, 0, 10), 0);
  assert.equal(beat(0.9, 1, 2, 5), 0);
  assert.equal(beat(1, 1, 2, 5), 1);
  assert.equal(beat(2.99, 1, 2, 5), 1);
  assert.equal(beat(3, 1, 2, 5), 2);
  assert.equal(beat(100, 1, 2, 5), 5);
});

test("editions: a missing translation falls back to the original", () => {
  assert.equal(pick({ zh: "接受者", en: "acceptor" }, "en"), "acceptor");
  assert.equal(pick({ zh: "接受者" }, "en"), "接受者");
  const say = sayer("en");
  assert.equal(say.lang, "en");
  assert.equal(say({ zh: "提议者", en: "proposer" }), "proposer");
});

test("names: a chapter's film and its video in each edition", () => {
  assert.equal(filmName("3"), "ch03");
  assert.equal(filmName("12"), "ch12");
  assert.equal(filmName("A"), undefined);
  assert.equal(videoFile("ch03", "zh"), "ch03.mp4");
  assert.equal(videoFile("ch03", "en"), "ch03.en.mp4");
  assert.ok(VIDEO_FILE.test("ch03.mp4") && VIDEO_FILE.test("ch03.en.mp4") && !VIDEO_FILE.test("ch03-sheet.png"));
});

// A small film and the meta the build would give it.
const meta: FilmMeta = {
  lang: "zh", label: "第 3 章", title: "Paxos", question: "怎样对一个值达成一致？",
  sections: { "sec-px-quorum": { num: "3.2", title: "法定人数相交" } }, book: "共识：从协议到制度 · 欧长坤",
};
const noop = () => () => {};
const ok: FilmDef = film({
  chapter: "ch03",
  scenes: [{ sec: "sec-px-quorum", head: { zh: "两个多数派" }, text: { zh: "任意两个多数派至少有一个公共成员。" }, seconds: 8, draw: noop }],
  takeaways: [{ zh: "任意两个多数派必有公共成员。" }, { zh: "安全性不依赖时间。" }],
});

test("checkFilm: a film within the rules passes", () => {
  assert.deepEqual(checkFilm(ok, meta), []);
});

test("checkFilm: names what breaks a rule", () => {
  const bad = film({
    chapter: "ch03",
    scenes: [
      { sec: "sec-px-nowhere", head: { zh: "一个长得放不进两行也放不进十六个字宽度的标题，再长一点" }, text: { zh: "你看！".repeat(3) }, seconds: 2, draw: noop },
      { head: { zh: "太长的一幕" }, text: { zh: "文字。" }, seconds: 40, draw: noop },
      { head: { zh: "放不下的文字" }, text: { zh: "多数派。".repeat(80) }, seconds: 30, draw: noop },
    ],
    takeaways: [{ zh: "只有一句，而且这一句长得在结尾卡上要占三行以上：法定人数相交，承诺规则，沿用规则，对决的提议者，终止要靠协议以外的时序假设或随机性，而协议本身只保证已决定的值不被改写。" }],
  });
  const errs = checkFilm(bad, meta).join("\n");
  assert.match(errs, /sec-px-nowhere is not a numbered section/);
  assert.match(errs, /longer than 480 px/);
  assert.match(errs, /too short to read/);
  assert.match(errs, /addresses the reader/);
  assert.match(errs, /exclamation/);
  assert.match(errs, /40 s; split a scene/);
  assert.match(errs, /text takes \d+ lines in the column/);
  assert.match(errs, /1 takeaways; give 2 to 4/);
  assert.match(errs, /takes \d lines on the closing card/);
});

test("checkFilm: an edition without its own text is checked in the original's", () => {
  assert.deepEqual(checkFilm(ok, { ...meta, lang: "en", label: "Chapter 3" }), []);
});

test("duration: title card, scenes, and closing card; at most five minutes", () => {
  const closing = closeSeconds(ok.takeaways.map((t) => t.zh));
  assert.equal(closing, 8); // short takeaways keep the closing card's minimum
  assert.equal(filmDuration(ok, "zh"), RULES.open + 8 + closing);
  const long = film({ ...ok, scenes: Array.from({ length: 10 }, () => ({ ...ok.scenes[0], seconds: 30 })) });
  assert.match(checkFilm(long, meta).join("\n"), /at most 300 s/);
});

test("filmBlock: poster, caption, transcript, and the video link only when there is one", () => {
  const html = filmBlock(ok, meta);
  assert.match(html, /data-film="ch03"/);
  assert.match(html, /视频讲解 · \d+ 秒/);
  assert.match(html, /<span class="film-script-sec">3\.2<\/span>/);
  assert.doesNotMatch(html, /download/);
  assert.match(filmBlock(ok, meta, "@@ROOT@@films/ch03.mp4?v=abc"), /href="@@ROOT@@films\/ch03\.mp4\?v=abc" download/);
});

test("words: a duration in words agrees with the player's clock", () => {
  assert.equal(WORDS.zh.spoken(296.5), "4 分 56 秒");
  assert.equal(WORDS.zh.spoken(299.9), "4 分 59 秒");
  assert.equal(WORDS.zh.spoken(240), "4 分");
  assert.equal(WORDS.en.spoken(42.2), "42 s");
});
