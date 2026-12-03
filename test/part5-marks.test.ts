// Part V draws its marks the way Parts II to IV do (src/figures/lib/marks.ts).
// Only one figure of the part has a fault, chapter 29's Byzantine workers
// (pt-krum), and it draws them with Part I's cross; no other figure has
// anything in the fault colour or with the fault dash, and every dash is one
// of the shared patterns. Seal red is only
// the frame of a chosen outcome, on the decided tint, with its content after
// it. Answers a rule cannot choose between each get a magenta frame with no
// tint; an average or an estimate nobody decided gets no frame. Option colours
// belong to the figures whose things are alternatives (the responses of
// chapter 27); chapter 26's queue and scope figures have none, and neither do
// chapter 28's drafted statements and rated notes, whose members and camps of
// raters are drawn in ink tones, nor chapter 29's figures; chapter 27's two
// groups of annotators are ink too. Magenta frames only ties in the figures
// that can tie (a reader's selection there is a bold ink border); elsewhere it
// marks the spot to look at, week 8 of the queue and the best n of calls. The
// truth is never a fill, and a value inside a seal-red frame keeps its own
// colour. These tests render all nine Part V figures in their default states,
// their snapshots and along their timelines, at both widths, and check the
// marks.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { DOT_DASH, FAULT_DASH, MARK_DASH } from "../src/figures/lib/marks.ts";
import { R } from "../src/figures/lib/roles.ts";
import { C } from "bookkit/figures/lib/theme.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const defaults = (f: Any) => Object.fromEntries(Object.entries(f.params ?? {}).map(([k, v]) => [k, (v as Any).default]));
const st = (p: Any, w = 660, t = 0) => ({ p, t, w, uid: "t", lang: "zh" as const });

const PART5 = /^(cp|ac|md|pt)-.*\.ts$/;
// The one Part V figure with a fault: the Byzantine workers of chapter 29.
const HAS_FAULT = new Set(["pt-krum.ts"]);
const names = readdirSync(new URL("../src/figures/", import.meta.url)).filter((f) => PART5.test(f));
const load = async (name: string): Promise<Any> => (await import(`../src/figures/${name}.ts`)).default;

// Every state a test can reach without a pointer: defaults, snapshots, and up
// to 40 positions along the timeline, at 660 and 330 pixels.
let cached: Array<{ name: string; svg: string }> | undefined;
async function renders(): Promise<Array<{ name: string; svg: string }>> {
  if (cached) return cached;
  const out: Array<{ name: string; svg: string }> = [];
  for (const file of names) {
    const f: Any = (await import(`../src/figures/${file}`)).default;
    const ps = [defaults(f), ...Object.values(f.snapshots ?? {}).map((s: Any) => s(defaults(f)))];
    for (const p of ps) {
      const ts = f.timeline ? (() => { const d = f.timeline.duration(p); const n = Math.min(40, Math.ceil(d)); return Array.from({ length: n + 1 }, (_, i) => (d * i) / Math.max(1, n)); })() : [0];
      for (const t of ts) for (const w of [660, 330]) out.push({ name: `${file} t=${t} w=${w}`, svg: f.render(st(p, w, t), "zh") });
    }
  }
  cached = out;
  return out;
}

const tags = (svg: string) => [...svg.matchAll(/<(\w+)([^>]*)>/g)].map((m) => ({ tag: m[1], attrs: m[2] }));
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// The engine's plot legend draws its "dash" swatch, an 18 px line, with its own pattern.
const legendSwatch = (attrs: string) => {
  const x1 = /x1="([^"]*)"/.exec(attrs), x2 = /x2="([^"]*)"/.exec(attrs);
  return !!x1 && !!x2 && Math.abs(Number(x2[1]) - Number(x1[1]) - 18) < 1e-6;
};
const framed = (svg: string) => (svg.match(/fill:var\(--fig-decided-fill\);stroke:var\(--fig-c8\)/g) ?? []).length;
const tieFrames = (svg: string) => tags(svg).filter(({ tag, attrs }) => tag === "rect" && /class="(ac|md)-tie"/.test(attrs) && attrs.includes(`fill:none;stroke:${R.mark}`)).length;
const OPTION_COLORS = [R.a, R.b, R.c, R.d, R.e];

test("part 5: no figure draws in the fault color or with the fault dash", async () => {
  assert.equal(names.length, 9, `found ${names.length} Part V figures: ${names.join(", ")}`);
  for (const { name, svg } of (await renders()).filter((x) => !HAS_FAULT.has(x.name.split(" ")[0]))) {
    assert.doesNotMatch(svg, /var\(--fig-bad\)/, `${name}: the fault color`);
    for (const { tag, attrs } of tags(svg)) {
      const dash = /stroke-dasharray="([^"]*)"/.exec(attrs);
      if (dash && !(tag === "line" && legendSwatch(attrs))) assert.notEqual(dash[1], FAULT_DASH, `${name}: ${tag}${attrs}`);
    }
  }
});

test("part 5: every dash is one of the shared patterns", async () => {
  for (const { name, svg } of await renders()) {
    for (const { tag, attrs } of tags(svg)) {
      const dash = /stroke-dasharray="([^"]*)"/.exec(attrs);
      if (!dash || dash[1] === "none" || (tag === "line" && legendSwatch(attrs) && dash[1] === "4 3")) continue;
      assert.ok([MARK_DASH, DOT_DASH].includes(dash[1]), `${name}: a hand-written dash ${dash[1]} on ${tag}${attrs}`);
    }
  }
});

test("part 5: seal red is only the frame of a chosen outcome, on the decided tint, with its content after it", async () => {
  for (const { name, svg } of await renders()) {
    const ts = tags(svg);
    ts.forEach(({ tag, attrs }, i) => {
      if (!/var\(--fig-c8\)/.test(attrs)) return;
      assert.equal(tag, "rect", `${name}: seal red on a ${tag}`);
      assert.match(attrs, /fill:var\(--fig-decided-fill\);stroke:var\(--fig-c8\)/, `${name}: a seal-red frame without the decided tint`);
      const next = ts.slice(i + 1, i + 6).find((t) => t.tag === "text" || t.tag === "circle");
      assert.ok(next && !/fill:var\(--fig-c8\)/.test(next.attrs), `${name}: a seal-red frame with nothing after it`);
    });
  }
});

test("part 5: option colours only where the things are alternatives", async () => {
  for (const { name, svg } of await renders()) {
    const file = name.split(" ")[0];
    if (file.startsWith("cp-") || file.startsWith("md-") || file.startsWith("pt-")) for (const c of OPTION_COLORS) assert.ok(!svg.includes(c), `${name}: ${c}`);
  }
  // The responses of chapter 27 carry their option colours.
  for (const { name, svg } of (await renders()).filter((x) => x.name.startsWith("ac-"))) {
    for (const c of [R.a, R.b, R.c]) assert.ok(svg.includes(c), `${name}: ${c}`);
  }
});

test("ac-fit: a tie is two magenta frames and no seal red; a unique top is one seal-red frame; no estimate, no frame", async () => {
  const f = await load("ac-fit");
  const d = defaults(f);
  for (const w of [660, 330]) {
    const tie = f.render(st(f.snapshots.tie(d), w), "zh");
    assert.equal(framed(tie), 0, `tie at ${w}`);
    assert.equal(tieFrames(tie), 2, `tie at ${w}`);
    const conv = f.render(st(f.snapshots.converged(d), w), "zh");
    assert.equal(framed(conv), 1, `converged at ${w}`);
    assert.equal(tieFrames(conv), 0, `converged at ${w}`);
    const none = f.render(st(f.snapshots["no-estimate"](d), w), "zh");
    assert.equal(framed(none) + tieFrames(none), 0, `no estimate at ${w}`);
    // The table's selected cell has a bold ink border, as chapter 28's tables do;
    // the other five cells keep the thin rule.
    for (const cell of [1, 4, 6]) {
      const cells = tags(f.render(st({ ...d, cell }, w), "zh")).filter(({ tag, attrs }) => tag === "rect" && /data-fig-hit="cell:\d"/.test(attrs));
      assert.equal(cells.length, 6, `cell ${cell} at ${w}`);
      const bold = cells.filter(({ attrs }) => attrs.includes(`stroke:${C.ink};`) && attrs.includes(`stroke-width="2"`));
      assert.equal(bold.length, 1, `cell ${cell} at ${w}`);
      assert.match(bold[0].attrs, new RegExp(`data-fig-hit="cell:${cell}"`), `cell ${cell} at ${w}`);
    }
  }
});

test("ac-fit and ac-hidden: magenta only frames a tie", async () => {
  for (const { name, svg } of (await renders()).filter((x) => x.name.startsWith("ac-"))) {
    for (const { tag, attrs } of tags(svg)) if (attrs.includes(R.mark)) assert.ok(tag === "rect" && /class="ac-tie"/.test(attrs), `${name}: magenta on ${tag}${attrs}`);
  }
});

test("ac-hidden: the expected utility is never framed; the rules frame a unique winner in seal red", async () => {
  const f = await load("ac-hidden");
  for (let i = 0; i <= 20; i++) for (const u1B of [0.05, 0.2, 0.5, 0.75, 0.95]) for (const w of [660, 330]) {
    const svg = f.render(st({ share: i / 20, u1B }, w), "zh");
    // Three rule rows at most, one frame each; no tie on the grid.
    assert.ok(framed(svg) <= 3, `share ${i / 20}, u1B ${u1B}, ${w}`);
    assert.equal(tieFrames(svg), 0, `share ${i / 20}, u1B ${u1B}, ${w}`);
  }
  // At s = 0.8 and B's utility 0.75 the expected utility ties A and B: words, not frames.
  const tie = f.render(st({ share: 0.8, u1B: 0.75 }), "zh");
  assert.equal(framed(tie), 3);
  assert.equal(tieFrames(tie), 0);
  assert.ok(tie.includes("A、B 并列"));
});

test("part 5: nothing that is not data takes a tinted token other than the mark and the decided pair", async () => {
  const NEUTRAL = new Set<string>([C.ink, C.ink2, C.ink3, C.paper, C.panel, C.rule, C.grid, R.mark, R.decided, R.decidedFill]);
  for (const { name, svg } of (await renders()).filter((x) => x.name.startsWith("cp-") || x.name.startsWith("md-") || x.name.startsWith("pt-calls") || x.name.startsWith("pt-ceiling"))) {
    for (const m of svg.matchAll(/var\(--fig-[a-z0-9-]+\)/g)) assert.ok(NEUTRAL.has(m[0]), `${name}: ${m[0]}`);
  }
  // Chapter 27's figures add the colours of the three responses A, B and C, and nothing else.
  const AC = new Set<string>([...NEUTRAL, R.a, R.b, R.c]);
  for (const { name, svg } of (await renders()).filter((x) => x.name.startsWith("ac-"))) {
    for (const m of svg.matchAll(/var\(--fig-[a-z0-9-]+\)/g)) assert.ok(AC.has(m[0]), `${name}: ${m[0]}`);
  }
  // pt-krum adds the truth (the true gradient) and the fault (the Byzantine workers).
  const KRUM = new Set<string>([...NEUTRAL, R.truth, R.fault]);
  for (const { name, svg } of (await renders()).filter((x) => x.name.startsWith("pt-krum"))) {
    for (const m of svg.matchAll(/var\(--fig-[a-z0-9-]+\)/g)) assert.ok(KRUM.has(m[0]), `${name}: ${m[0]}`);
  }
});

test("pt-krum: the Byzantine workers carry Part I's fault cross and nothing else in the fault colour; the truth is a dashed green line and ring, never a fill, with a green label", async () => {
  for (const { name, svg } of (await renders()).filter((x) => x.name.startsWith("pt-krum"))) {
    for (const { tag, attrs } of tags(svg)) {
      if (!attrs.includes(R.fault)) continue;
      assert.equal(tag, "path", `${name}: the fault colour on a ${tag}`);
      assert.match(attrs, /d="M[^"]*L[^"]*M[^"]*L[^"]*"/, `${name}: a fault mark that is not a cross`);
      assert.match(attrs, /fill:none/);
    }
    // The truth, as in Part III: a green MARK_DASH line and ring, never a fill;
    // only its label is written in green.
    let lines = 0, rings = 0;
    for (const { tag, attrs } of tags(svg)) {
      if (!attrs.includes(R.truth)) continue;
      if (tag === "text") { assert.match(attrs, new RegExp(`fill:${esc(R.truth)}`), `${name}: the truth's label`); continue; }
      assert.ok(["line", "circle"].includes(tag), `${name}: the truth on a ${tag}`);
      assert.doesNotMatch(attrs, new RegExp(`fill:${esc(R.truth)}`), `${name}: the truth as a fill on a ${tag}`);
      assert.match(attrs, new RegExp(`stroke:${esc(R.truth)}`), `${name}: ${tag}${attrs}`);
      assert.ok(attrs.includes(`stroke-dasharray="${MARK_DASH}"`), `${name}: the truth not in the mark dash: ${tag}${attrs}`);
      if (tag === "line") lines++; else rings++;
    }
    // One line in the plane and one in the key; one ring around g.
    assert.equal(lines, 2, `${name}: truth lines`);
    assert.equal(rings, 1, `${name}: truth rings`);
    const label = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].find((m) => m[1] === "真实梯度 g" && m[0].includes(`fill:${R.truth}`));
    assert.ok(label, `${name}: the label of g is not in the truth colour`);
  }
  // With f Byzantine workers there is a cross in the plane and one in the key; with none, only the key's.
  const f = await load("pt-krum");
  const crosses = (p: Any) => tags(f.render(st(p), "zh")).filter(({ tag, attrs }) => tag === "path" && attrs.includes(R.fault)).length;
  assert.equal(crosses(defaults(f)), 2);
  assert.equal(crosses(f.snapshots["no-byzantine"](defaults(f))), 1);
});

test("pt-krum: Krum's choice is the one seal-red frame in the plane; the mean is never framed", async () => {
  const f = await load("pt-krum");
  for (const p of [defaults(f), ...Object.values(f.snapshots).map((s: Any) => s(defaults(f)))]) for (const w of [660, 330]) {
    // One in the plane, one in the key.
    assert.equal(framed(f.render(st(p, w), "zh")), 2);
  }
});

test("md-welfare: a tie under the minimum is two magenta frames and no seal red; a unique pick is one seal-red frame", async () => {
  const f = await load("md-welfare");
  const d = defaults(f);
  const tied = { ...d, table: "7,7,6,6,4;6,6,5,5,3;4,4,4,4,5;2,2,3,3,7", theta: "inf" };
  for (const w of [660, 330]) {
    const tie = f.render(st(tied, w), "zh");
    assert.equal(framed(tie), 0, `tie at ${w}`);
    assert.equal(tieFrames(tie), 2, `tie at ${w}`);
    for (const theta of ["0", "1", "inf"]) {
      const one = f.render(st({ ...d, theta }, w), "zh");
      assert.equal(framed(one), 1, `θ ${theta} at ${w}`);
      assert.equal(tieFrames(one), 0, `θ ${theta} at ${w}`);
    }
  }
});

test("md-welfare and md-bridging: members, camps and rings are drawn in ink tones; magenta only frames a tie", async () => {
  const INK: string[] = [C.ink, C.ink2, C.ink3];
  const welfare = await load("md-welfare");
  const tied = { ...defaults(welfare), table: "7,7,6,6,4;6,6,5,5,3;4,4,4,4,5;2,2,3,3,7", theta: "inf" };
  const extra = [660, 330].map((w) => ({ name: `md-welfare tie w=${w}`, svg: welfare.render(st(tied, w), "zh") as string }));
  let circles = 0;
  for (const { name, svg } of [...(await renders()).filter((x) => x.name.startsWith("md-")), ...extra]) {
    for (const { tag, attrs } of tags(svg)) {
      // Camp marks (filled circles and squares beside the raters) and the least-satisfied ring.
      if (tag === "circle") {
        circles++;
        const paint = /fill:none/.test(attrs) ? /stroke:([^;"]+)/.exec(attrs)?.[1] : /fill:([^;"]+)/.exec(attrs)?.[1];
        assert.ok(paint && INK.includes(paint), `${name}: circle in ${paint}`);
      }
      if (attrs.includes(R.mark)) assert.ok(tag === "rect" && /class="md-tie(-key)?"/.test(attrs), `${name}: magenta on ${tag}${attrs}`);
    }
  }
  assert.ok(circles > 0);
});

test("part 5: the truth is never a fill, in any figure", async () => {
  for (const { name, svg } of await renders()) {
    for (const { tag, attrs } of tags(svg)) {
      if (!attrs.includes(R.truth) || tag === "text") continue;
      assert.doesNotMatch(attrs, new RegExp(`fill:${esc(R.truth)}`), `${name}: the truth as a fill on a ${tag}`);
    }
  }
});

test("ac-hidden: the two groups of annotators are ink, a light tint and a hatch, never an option colour", async () => {
  const f = await load("ac-hidden");
  for (const share of [0.05, 0.6, 0.95]) for (const w of [660, 330]) {
    const svg = f.render(st({ ...defaults(f), share }, w), "zh");
    const strip = tags(svg).filter(({ tag, attrs }) => tag === "rect" && attrs.includes(`data-fig-hit="strip"`));
    assert.equal(strip.length, 2, `share ${share} at ${w}`);
    assert.match(strip[0].attrs, new RegExp(`fill:${esc(C.ink2)};stroke:${esc(C.ink2)}`), `group 1 at ${share}, ${w}`);
    assert.match(strip[1].attrs, new RegExp(`fill:url\\(#t-g2\\);stroke:${esc(C.ink3)}`), `group 2 at ${share}, ${w}`);
    // The hatch of group 2 is drawn in ink.
    const pattern = /<pattern[^>]*id="t-g2"[^>]*>([\s\S]*?)<\/pattern>/.exec(svg);
    assert.ok(pattern, `the hatch at ${share}, ${w}`);
    for (const c of [R.a, R.b, R.c, R.d, R.e, R.mark]) assert.ok(!pattern![1].includes(c), `the hatch in ${c}`);
    assert.ok(pattern![1].includes(C.ink3), `the hatch at ${share}, ${w}`);
  }
});

test("pt-calls and cp-queue: magenta marks only the spot to look at, the best n and week 8", async () => {
  const calls = await load("pt-calls");
  const d = defaults(calls);
  // Rise then fall (best 7), fall from one call on (best 1), rise all the way and
  // level (no best), and the snapshots.
  const states = [d, { ...d, e: 0.3 }, { ...d, p2: 0.25 }, { ...d, p2: 0.1, e: 0.6, p1: 0.85 }, ...Object.values(calls.snapshots).map((s: Any) => s(d))];
  for (const p of states) for (const w of [660, 330]) {
    const svg: string = calls.render(st(p, w), "zh");
    const ts = tags(svg);
    const magenta = ts.filter(({ attrs }) => attrs.includes(R.mark));
    const best = /n = (\d+) 时最好/.exec(calls.describe(st(p, w), "zh"))?.[1] ?? (/一路下降/.test(calls.describe(st(p, w), "zh")) ? "1" : undefined);
    if (best === undefined) { assert.equal(magenta.length, 0, `${JSON.stringify(p)} at ${w}`); continue; }
    // One ring around the best n's point, and its label.
    assert.equal(magenta.length, 2, `${JSON.stringify(p)} at ${w}`);
    const ring = magenta.find(({ tag }) => tag === "circle");
    const point = ts.find(({ tag, attrs }) => tag === "circle" && attrs.includes(`data-fig-hit="n:${best}"`));
    assert.ok(ring && point, `${JSON.stringify(p)} at ${w}`);
    const at = (a: string) => [/cx="([^"]*)"/.exec(a)![1], /cy="([^"]*)"/.exec(a)![1]].map(Number);
    assert.deepEqual(at(ring!.attrs), at(point!.attrs), `the ring is not on n = ${best}`);
    assert.match(ring!.attrs, /fill:none/);
    assert.ok(svg.includes(`>最好 n = ${best}</text>`), `${JSON.stringify(p)} at ${w}`);
    // The n the reader picks is a larger ink dot, never magenta.
    const picked = ts.filter(({ tag, attrs }) => tag === "circle" && /r="5"/.test(attrs));
    assert.equal(picked.length, 1);
    assert.match(picked[0].attrs, new RegExp(`fill:${esc(C.ink)};`));
  }
  const queue = await load("cp-queue");
  for (const { name, svg } of (await renders()).filter((x) => x.name.startsWith("cp-"))) {
    const magenta = tags(svg).filter(({ attrs }) => attrs.includes(R.mark));
    if (name.startsWith("cp-scope")) { assert.equal(magenta.length, 0, name); continue; }
    // The dot on week 8 of the wait curve, where there is one.
    assert.ok(magenta.length <= 1 && magenta.every(({ tag }) => tag === "circle"), name);
  }
  assert.equal(tags(queue.render(st(defaults(queue)), "zh")).filter(({ attrs }) => attrs.includes(R.mark)).length, 1);
});

test("part 5: a value inside a seal-red frame keeps its own colour", async () => {
  // ac-fit and ac-hidden: the framed letter is in its option colour.
  const OPTION = new RegExp(`fill:(${[R.a, R.b, R.c].map(esc).join("|")})`);
  for (const { name, svg } of (await renders()).filter((x) => x.name.startsWith("ac-"))) {
    const ts = tags(svg);
    ts.forEach(({ attrs }, i) => {
      if (!attrs.includes("fill:var(--fig-decided-fill);stroke:var(--fig-c8)")) return;
      const next = ts.slice(i + 1).find((t) => t.tag === "text");
      assert.match(next!.attrs, OPTION, `${name}: the framed letter`);
    });
  }
  const fit = await load("ac-fit");
  const conv = fit.render(st(fit.snapshots.converged(defaults(fit))), "zh");
  const i = tags(conv).findIndex(({ attrs }) => attrs.includes("fill:var(--fig-decided-fill)"));
  // B is the strongest in the chapter's table.
  assert.match(tags(conv).slice(i + 1).find((t) => t.tag === "text")!.attrs, new RegExp(`fill:${esc(R.b)}`));
  // pt-krum: when Krum picks the Byzantine vector, the cross inside the frame keeps the fault colour.
  const krum = await load("pt-krum");
  for (const w of [660, 330]) {
    const ts = tags(krum.render(st(krum.snapshots.inside(defaults(krum)), w), "zh"));
    const frame = ts.find(({ attrs }) => attrs.includes("fill:var(--fig-decided-fill)"))!.attrs;
    const [fx, fy, fw, fh] = ["x", "y", "width", "height"].map((k) => Number(new RegExp(` ${k}="([^"]*)"`).exec(frame)![1]));
    const crosses = ts.filter(({ tag, attrs }) => tag === "path" && attrs.includes(R.fault));
    const inside = crosses.filter(({ attrs }) => {
      const [x, y] = /d="M([\d.-]+),([\d.-]+)/.exec(attrs)!.slice(1).map(Number);
      return x >= fx && x <= fx + fw && y >= fy && y <= fy + fh;
    });
    assert.equal(inside.length, 1, `the Byzantine cross inside Krum's frame at ${w}`);
  }
});
