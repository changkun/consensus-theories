// Part III draws its marks the way Part II does (src/figures/lib/marks.ts) and
// adds one for the truth: where a problem has a correct answer it is a green
// line, ring or frame in the mark dash, never a fill. The answer a group or a
// method selects is framed in seal red on the decided tint; an average nobody
// decided is not. A set of judgments that cannot all hold fails a check: a
// dashed ink frame and a magenta cross. No figure of the part has a fault, so
// the fault color and the fault dash do not appear, and things that are not
// options (two cities) take no option color. These tests render every Part III
// figure in its default state, its snapshots and along its timeline, at both
// widths, and check the marks.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { FAULT_DASH, MARK_DASH } from "../src/figures/lib/marks.ts";
import { R } from "../src/figures/lib/roles.ts";
import { C } from "bookkit/figures/lib/theme.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const defaults = (f: Any) => Object.fromEntries(Object.entries(f.params ?? {}).map(([k, v]) => [k, (v as Any).default]));
const st = (p: Any, w = 660, t = 0) => ({ p, t, w, uid: "t", lang: "zh" as const });

const PART3 = /^(jt|ja|si|ds|mc)-.*\.ts$/;
const names = readdirSync(new URL("../src/figures/", import.meta.url)).filter((f) => PART3.test(f));
const load = async (name: string): Promise<Any> => (await import(`../src/figures/${name}.ts`)).default;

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
const esc = (s: string) => s.replace(/[()]/g, "\\$&");
// The engine's plot legend draws its "dash" swatch, an 18 px line, with its own pattern.
const legendSwatch = (attrs: string) => {
  const x1 = /x1="([^"]*)"/.exec(attrs), x2 = /x2="([^"]*)"/.exec(attrs);
  return !!x1 && !!x2 && Math.abs(Number(x2[1]) - Number(x1[1]) - 18) < 1e-6;
};
const framed = (svg: string) => (svg.match(/fill:var\(--fig-decided-fill\);stroke:var\(--fig-c8\)/g) ?? []).length;
const magentaCross = (svg: string) => new RegExp(`<path d="M[^"]*"[^>]*stroke:${esc(R.mark)}`).test(svg);
const failFrames = (svg: string) => tags(svg).filter(({ tag, attrs }) => tag === "rect" && attrs.includes(`stroke:${C.ink2}`) && attrs.includes(`stroke-dasharray="${MARK_DASH}"`)).length;

test("part 3: no figure draws in the fault color or with the fault dash", async () => {
  assert.ok(names.length >= 15, `found ${names.length} Part III figures`);
  for (const { name, svg } of await renders()) {
    assert.doesNotMatch(svg, /var\(--fig-bad\)/, `${name}: the fault color`);
    for (const { tag, attrs } of tags(svg)) {
      const dash = /stroke-dasharray="([^"]*)"/.exec(attrs);
      if (dash && !(tag === "line" && legendSwatch(attrs))) assert.notEqual(dash[1], FAULT_DASH, `${name}: ${tag}${attrs}`);
    }
  }
});

test("part 3: the truth is a dashed green line, ring or frame, never a fill", async () => {
  const drawn = new Set<string>();
  for (const { name, svg } of await renders()) {
    for (const { tag, attrs } of tags(svg)) {
      if (!attrs.includes(R.truth)) continue;
      if (tag === "text") continue; // the label next to the mark
      drawn.add(name.split(" ")[0]);
      assert.ok(["line", "circle", "rect", "path"].includes(tag), `${name}: the truth on a ${tag}`);
      assert.doesNotMatch(attrs, new RegExp(`fill:${esc(R.truth)}`), `${name}: the truth as a fill on a ${tag}`);
      assert.match(attrs, new RegExp(`stroke:${esc(R.truth)}`), `${name}: ${tag}${attrs}`);
      assert.ok(attrs.includes(`stroke-dasharray="${MARK_DASH}"`), `${name}: the truth not in the mark dash: ${tag}${attrs}`);
    }
  }
  // the figures whose problem has a correct answer draw it
  for (const f of ["jt-causal.ts", "si-cascade.ts", "ds-profile.ts", "mc-error.ts", "mc-sp.ts"]) assert.ok(drawn.has(f), `${f} draws no truth`);
});

test("part 3: seal red is only the frame of a selected answer, on the decided tint, with its content after it", async () => {
  for (const { name, svg } of await renders()) {
    const ts = tags(svg);
    ts.forEach(({ tag, attrs }, i) => {
      if (!/var\(--fig-c8\)/.test(attrs)) return;
      assert.equal(tag, "rect", `${name}: seal red on a ${tag}`);
      assert.match(attrs, /fill:var\(--fig-decided-fill\);stroke:var\(--fig-c8\)/, `${name}: a seal-red frame without the decided tint`);
      const next = ts.slice(i + 1, i + 5).find((t) => t.tag === "text" || t.tag === "circle");
      assert.ok(next && !/fill:var\(--fig-c8\)/.test(next.attrs), `${name}: a seal-red frame with nothing after it`);
    });
  }
});

test("part 3: the answers a procedure or a rule selects are framed; averages and leads are not", async () => {
  // Chapter 15: each procedure's verdict, and the distance rule's unique winner (not a tie).
  const court = await load("ja-court");
  const dist = await load("ja-distance");
  for (const w of [660, 330]) {
    assert.equal(framed(court.render(st(defaults(court), w), "zh")), 2, `ja-court at ${w}`);
    assert.equal(framed(dist.render(st(dist.snapshots.seven(defaults(dist)), w), "zh")), 1, `ja-distance seven at ${w}`);
    const tie = dist.render(st(defaults(dist), w), "zh");
    assert.equal(framed(tie), 0, `ja-distance tie at ${w}`);
    // the tied answers are framed in magenta instead, with no tint
    assert.ok(tags(tie).filter(({ tag, attrs }) => tag === "rect" && attrs.includes(`fill:none;stroke:${R.mark}`)).length >= 2, `ja-distance tie frames at ${w}`);
  }
  // Chapter 18: the surprisingly popular answer is framed; the mean of the estimates is not.
  const sp = await load("mc-sp");
  const err = await load("mc-error");
  for (const w of [660, 330]) {
    assert.equal(framed(sp.render(st(defaults(sp), w), "zh")), 1, `mc-sp at ${w}`);
    assert.equal(framed(err.render(st(defaults(err), w), "zh")), 0, `mc-error at ${w}`);
  }
  // Chapter 17: leading the known tally is not a decision.
  const profile = await load("ds-profile");
  assert.equal(framed(profile.render(st(defaults(profile)), "zh")), 0);
});

test("part 3: a set of judgments that cannot all hold fails a check, as in Part II", async () => {
  const court = await load("ja-court");
  const inconsistent = court.render(st(defaults(court)), "zh");
  assert.ok(magentaCross(inconsistent));
  assert.equal(failFrames(inconsistent), 1);
  const agree = court.render(st(court.snapshots.agree(defaults(court))), "zh");
  assert.ok(!magentaCross(agree));
  assert.equal(failFrames(agree), 0);
  const dist = await load("ja-distance");
  const d = dist.render(st(defaults(dist)), "zh");
  assert.ok(magentaCross(d));
  assert.ok(failFrames(d) > 0);
});

test("ds-deliberation: the two cities are not options and take no option color", async () => {
  const f = await load("ds-deliberation");
  const ps = [defaults(f), ...Object.values(f.snapshots ?? {}).map((s: Any) => s(defaults(f)))];
  for (const p of ps) for (const w of [660, 330]) {
    const svg = f.render(st({ ...p, view: "issues" }, w), "zh") + f.render(st({ ...p, view: "overall" }, w), "zh");
    for (const c of [R.a, R.b, R.c, R.d, R.e]) assert.ok(!svg.includes(c), `${c} at ${w}`);
  }
});
