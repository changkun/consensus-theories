// The conventions chapter's figures, operated the way a reader operates them:
// every control setting renders at both static widths, the pointer does what
// the hint says, the timeline steps through the rounds the chapter describes,
// and each snapshot shows the case it is named for.

import { test } from "node:test";
import assert from "node:assert/strict";
import game from "../src/figures/cv-game.ts";
import acks from "../src/figures/cv-acks.ts";
import muddy from "../src/figures/cv-muddy.ts";

type Lang = "en" | "zh";
const WIDTHS = [660, 330];
const LANGS: Lang[] = ["zh", "en"];

function draw(fig: any, p: Record<string, unknown>, t = 0, w = 660, lang: Lang = "zh"): string {
  return fig.render({ p, t, w, uid: "u", lang }, lang);
}
const say = (fig: any, p: Record<string, unknown>, t = 0, lang: Lang = "zh"): string => fig.describe({ p, t, w: 660, uid: "u", lang }, lang);

function wellFormed(svg: string, where: string) {
  assert.ok(svg.startsWith("<svg"), where);
  assert.ok(!/NaN|undefined|Infinity/.test(svg), `${where}: ${svg.match(/.{40}(NaN|undefined|Infinity).{20}/)?.[0]}`);
  for (const m of svg.matchAll(/font-size(?:=|:)"?(\d+(?:\.\d+)?)/g)) assert.ok(Number(m[1]) >= 11, `${where}: font-size ${m[1]}`);
}

test("cv-game: every payoff setting renders at both widths in both languages", () => {
  for (let x = -3; x <= 3; x++)
    for (let y = -3; y <= 3; y++)
      for (let z = -3; z <= 3; z++)
        for (const w of WIDTHS)
          for (const lang of LANGS) wellFormed(draw(game, { x, y, z }, 0, w, lang), `x ${x} y ${y} z ${z} w ${w} ${lang}`);
});

test("cv-game: the default and the exercise give the numbers the chapter quotes", () => {
  const d = say(game, { x: 1, y: 1, z: 0 });
  assert.match(d, /（X，X）、（Y，Y）/);
  assert.match(d, /s\* = 1\/2/);
  assert.match(d, /碰上的概率是 1\/2/);
  const e = say(game, { x: 2, y: 1, z: 0 });
  assert.match(e, /s\* = 1\/3/);
  assert.match(e, /碰上的概率是 5\/9/);
  assert.match(e, /期望收益是 2\/3/);
});

test("cv-game: each snapshot shows the case it is named for", () => {
  const base = { x: 1, y: 1, z: 0 };
  const s = game.snapshots!;
  // z above x and y: the equilibria move to the corners where they miss each other.
  assert.match(say(game, s.apart(base)), /纯策略均衡：（X，Y）、（Y，X）。混合均衡/);
  assert.match(say(game, s.flat(base)), /每一组策略都是均衡/);
  assert.match(say(game, s.shared(base)), /重合/);
  assert.match(say(game, s.dominant(base)), /纯策略均衡：（X，X）。.*没有混合均衡/);
});

test("cv-acks: every lost message renders, and the ladder stops at the lost one", () => {
  for (let lost = 1; lost <= 7; lost++) {
    for (const w of WIDTHS) for (const lang of LANGS) wellFormed(draw(acks, { lost }, 0, w, lang), `lost ${lost} w ${w} ${lang}`);
    const d = lost - 1;
    const text = say(acks, { lost });
    if (d === 0) assert.match(text, /E\^1 φ 不成立/);
    else assert.match(text, new RegExp(`E\\^${d} φ 成立，E\\^${d + 1} φ 不成立`));
    assert.match(text, d === 0 ? /一步/ : new RegExp(`${d + 1} 步`));
    const svg = draw(acks, { lost });
    assert.equal((svg.match(/✓/g) ?? []).length, d, `lost ${lost}: rungs that hold`);
  }
});

test("cv-acks: clicking a messenger loses it", () => {
  assert.deepEqual(acks.pointer!({ lost: 3 }, { phase: "click", x: 0, y: 0, w: 660, target: "m5" }), { lost: 5 });
  assert.equal(acks.pointer!({ lost: 3 }, { phase: "move", x: 0, y: 0, w: 660, target: "m5" }), null);
  assert.equal(acks.pointer!({ lost: 3 }, { phase: "click", x: 0, y: 0, w: 660 }), null);
  assert.equal(acks.snapshots!.first({ lost: 3 }).lost, 1);
  assert.equal(acks.snapshots!.all({ lost: 3 }).lost, 7);
});

test("cv-muddy: every world, announcement and step renders at both widths", () => {
  for (let w = 0; w < 8; w++)
    for (const s of [0, 1, 2]) {
      const p = { c1: (w & 1) !== 0, c2: (w & 2) !== 0, c3: (w & 4) !== 0, say: s };
      const d = muddy.timeline!.duration(p);
      for (let t = 0; t <= d; t++)
        for (const width of WIDTHS) for (const lang of LANGS) wellFormed(draw(muddy, p, t, width, lang), `world ${w} say ${s} t ${t} w ${width} ${lang}`);
    }
});

test("cv-muddy: the default is the chapter's example, step by step", () => {
  const p = { c1: true, c2: true, c3: false, say: 1 };
  const tl = muddy.timeline!;
  assert.equal(tl.duration(p), 3);
  assert.equal(tl.poster(p), 3);
  assert.deepEqual(tl.keyframes(p, "zh").map((k) => k.label), ["开始", "父亲开口", "第 1 问", "第 2 问"]);
  assert.match(say(muddy, p, 1), /1 个世界被排除，还剩 7 个/);
  assert.match(say(muddy, p, 2), /三个孩子都回答“不能”。.*3 个世界被排除，还剩 4 个/);
  assert.match(say(muddy, p, 3), /孩子 1、2 回答“能”，孩子 3 回答“不能”.*还剩 1 个/);
});

test("cv-muddy: silence stalls, an untrue announcement is refused, 'at least two' saves a round", () => {
  const p = { c1: true, c2: true, c3: false, say: 1 };
  const s = muddy.snapshots!;
  const silent = s.silent(p);
  assert.equal(muddy.timeline!.duration(silent), 2);
  assert.match(say(muddy, silent, 2), /永远没有人回答“能”/);
  const untrue = s.untrue(p);
  assert.equal(muddy.timeline!.duration(untrue), 0);
  assert.match(say(muddy, untrue, 0), /父亲只说真话/);
  // All three muddy: yes at question 3 after "at least one", at question 2 after "at least two".
  const all = { ...p, c3: true };
  assert.match(say(muddy, all, muddy.timeline!.duration(all)), /第 3 问：三个孩子都回答“能”/);
  const two = s.two(p);
  assert.match(say(muddy, two, muddy.timeline!.duration(two)), /第 2 问：三个孩子都回答“能”/);
});

test("cv-muddy: clicking a world makes it the actual one", () => {
  const p = { c1: true, c2: true, c3: false, say: 1 };
  assert.deepEqual(muddy.pointer!(p, { phase: "click", x: 0, y: 0, w: 660, target: "w5" }), { ...p, c1: true, c2: false, c3: true });
  assert.equal(muddy.pointer!(p, { phase: "click", x: 0, y: 0, w: 660, target: "w9" }), null);
});
