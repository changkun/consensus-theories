// Part I draws each fault and each decision one way (src/figures/lib/marks.ts):
// a crashed or lying process is a dashed outline in the fault color with a
// cross, a lost message is dashed and crossed, fading means only "cut off by a
// partition", and seal red frames a decided value written in its own color.
// These tests render every Part I figure in its default state, its snapshots
// and along its timeline, at both widths, and check the marks.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { FAULT_DASH } from "../src/figures/lib/marks.ts";
import { drawLogs } from "../src/figures/lib/raft-view.ts";
import type { NodeView } from "../src/sim/raft-cluster.ts";
import pxPlay from "../src/figures/px-play.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const defaults = (f: Any) => Object.fromEntries(Object.entries(f.params ?? {}).map(([k, v]) => [k, (v as Any).default]));
const st = (p: Any, w = 660, t = 0) => ({ p, t, w, uid: "t", lang: "zh" as const });

const PART1 = /^(cv|im|px|rf|bz|ld|vd)-.*\.ts$/;
const names = readdirSync(new URL("../src/figures/", import.meta.url)).filter((f) => PART1.test(f));

// Every state a test can reach without a pointer: defaults, snapshots, and up
// to 40 positions along the timeline, at 660 and 330 pixels.
async function renders(): Promise<Array<{ name: string; svg: string }>> {
  const out: Array<{ name: string; svg: string }> = [];
  for (const file of names) {
    const f: Any = (await import(`../src/figures/${file}`)).default;
    const ps = [defaults(f), ...Object.values(f.snapshots ?? {}).map((s: Any) => s(defaults(f)))];
    for (const p of ps) {
      const ts = f.timeline ? (() => { const d = f.timeline.duration(p); const n = Math.min(40, Math.ceil(d)); return Array.from({ length: n + 1 }, (_, i) => (d * i) / Math.max(1, n)); })() : [0];
      for (const t of ts) for (const w of [660, 330]) out.push({ name: `${file} t=${t} w=${w}`, svg: f.render(st(p, w, t), "zh") });
    }
  }
  return out;
}

const tags = (svg: string) => [...svg.matchAll(/<(\w+)([^>]*)>/g)].map((m) => ({ tag: m[1], attrs: m[2] }));

test("part 1: a dashed mark in the fault color always uses the one fault dash", async () => {
  for (const { name, svg } of await renders()) {
    for (const { attrs } of tags(svg)) {
      if (!/stroke:var\(--fig-bad\)/.test(attrs)) continue;
      const dash = /stroke-dasharray="([^"]*)"/.exec(attrs);
      if (dash) assert.equal(dash[1], FAULT_DASH, `${name}: ${attrs}`);
    }
  }
});

test("part 1: seal red is only the frame of a decided value, with the value inside in its own color", async () => {
  for (const { name, svg } of await renders()) {
    const ts = tags(svg);
    ts.forEach(({ tag, attrs }, i) => {
      if (!/var\(--fig-c8\)/.test(attrs)) return;
      assert.equal(tag, "rect", `${name}: seal red on a ${tag}`);
      assert.match(attrs, /fill:var\(--fig-decided-fill\)/, `${name}: a seal-red frame without the decided fill`);
      // The value follows (after at most a magenta outline marking a change), never in seal red itself.
      const next = ts.slice(i + 1, i + 3).find((t) => t.tag === "text");
      assert.ok(next && !/fill:var\(--fig-c8\)/.test(next.attrs), `${name}: a seal-red frame not followed by its value`);
    });
  }
});

test("px-play: a crashed acceptor is a dashed fault outline with a cross, and messages to it are not faded", () => {
  const p = { ...defaults(pxPlay), log: "p1 cA3" };
  const svg = pxPlay.render(st(p), "zh");
  assert.match(svg, /stroke-dasharray="4 3"[^>]*stroke:var\(--fig-bad\)/);
  assert.match(svg, /<path d="M[^"]*"[^>]*stroke:var\(--fig-bad\)/);
  assert.doesNotMatch(svg, /opacity="0\.45"/);
});

test("px-play: a lost message stays in its lane for one step, dashed and crossed", () => {
  const p = { ...defaults(pxPlay), log: "p1 x3" };
  const svg = pxPlay.render(st(p), "zh");
  const pill = /<g><rect[^>]*rx="10"[^>]*stroke-dasharray="4 3"[^>]*stroke:var\(--fig-bad\)[^>]*\/><text[^>]*>[^<]*准备 1<\/text><path/.exec(svg);
  assert.ok(pill, "the dropped prepare is drawn crossed out");
});

test("px-play: once X is decided, the verdict frames X in seal red and the deciding acceptors are ringed in magenta", () => {
  const p = (pxPlay.snapshots as Any).decided(defaults(pxPlay));
  const svg = pxPlay.render(st(p), "zh");
  assert.match(svg, /已决定：<\/text><rect[^>]*stroke:var\(--fig-c8\);"\/><text[^>]*fill:var\(--fig-c1\);">X<\/text>/);
  assert.match(svg, /rx="5"[^>]*fill:none;stroke:var\(--fig-c5\)/);
});

test("raft-view: a crashed server is outlined and crossed, not faded; a partitioned one is faded", () => {
  const node = (id: number, down: boolean): NodeView => ({ id, role: "follower", down, term: 1, votedFor: 0, log: [{ term: 1, cmd: "x" } as Any], commitIndex: 1, lastApplied: 1, electionElapsed: 0, electionTimeout: 10, nextIndex: [], matchIndex: [], votes: [] });
  const { svg } = drawLogs([node(1, false), node(2, true), node(3, false)], { x: 0, y: 0, w: 640, lang: "zh", cols: 4, dim: new Set([3]) });
  const faded = [...svg.matchAll(/<g( opacity="[^"]*")?>/g)].map((m) => m[1] !== undefined);
  assert.deepEqual(faded, [false, false, true]);
  assert.match(svg, /stroke-dasharray="4 3"[^>]*stroke:var\(--fig-bad\)/);
  // A committed entry: its term in ink inside a seal-red frame.
  assert.match(svg, /stroke:var\(--fig-c8\);"\/><text[^>]*fill:var\(--fig-ink\);">1<\/text>/);
});
