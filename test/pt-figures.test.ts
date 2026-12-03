// The figures of chapter 29 operated through their parameters: the default
// states show what the text quotes, each control changes what it names, every
// pointer action has a control that does the same, and extreme settings stay
// drawable at both widths.

import { test } from "node:test";
import assert from "node:assert/strict";
import calls from "../src/figures/pt-calls.ts";
import ceiling from "../src/figures/pt-ceiling.ts";
import krumFig from "../src/figures/pt-krum.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Fig = { params: Record<string, { default: unknown }>; snapshots?: Record<string, (p: any) => any>; update?: (p: any, k: string) => any; pointer?: (p: any, e: any) => any; render: (s: any, l: "zh" | "en") => string; describe: (s: any, l: "zh" | "en") => string };
const defaults = (f: Fig) => Object.fromEntries(Object.entries(f.params).map(([k, v]) => [k, v.default]));
const state = (p: unknown, w = 660) => ({ p, t: 0, w, uid: "t" });
const drawable = (f: Fig, ps: unknown[]) => {
  for (const p of ps) for (const w of [660, 330]) for (const lang of ["zh", "en"] as const) {
    const svg = f.render(state(p, w), lang);
    assert.ok(svg.startsWith("<svg"));
    assert.doesNotMatch(svg, /NaN|Infinity|undefined/, JSON.stringify(p));
  }
};

// The y tick labels of each panel, in the order drawn: a panel's ticks run
// upward, so a label lower on the page than the one before starts a new panel.
const yTickPanels = (svg: string) => {
  const panels: string[][] = [];
  let lastY = -Infinity;
  for (const m of svg.matchAll(/<text x="[\d.]+" y="([\d.]+)" text-anchor="end" class="fig-t-num fig-t-muted"[^>]*>([^<]+)<\/text>/g)) {
    const y = Number(m[1]);
    if (y > lastY) panels.push([]);
    panels[panels.length - 1].push(m[2]);
    lastY = y;
  }
  return panels;
};

test("pt-ceiling and pt-calls: no panel repeats a y tick label, whatever the state", () => {
  for (const f of [ceiling, calls] as unknown as Fig[]) {
    const p = defaults(f);
    const states = [p, ...Object.values(f.snapshots!).map((g) => g(p))];
    if (f === (ceiling as unknown as Fig)) for (const pbar of [0.5, 0.721, 0.85, 0.93, 0.97]) for (const s of [0.34, 0.6, 0.9]) states.push({ ...p, pbar, s });
    else for (const e of [0.3, 0.5, 0.7]) for (const p2 of [0, 0.4, 0.49]) states.push({ ...p, e, p2 });
    for (const q of states) for (const w of [660, 330]) {
      const panels = yTickPanels(f.render(state(q, w), "zh"));
      assert.ok(panels.length > 0);
      for (const labels of panels) assert.equal(new Set(labels).size, labels.length, `${JSON.stringify(q)} at ${w}: ${labels.join(" ")}`);
    }
  }
});

test("pt-calls: the default is Chen et al.'s row e = 0.5, p1 = 0.75, p2 = 0.4, best at 7 calls", () => {
  const f = calls as unknown as Fig, p = defaults(f);
  assert.equal(f.describe(state(p), "zh"), "容易问题占 0.50，一次调用在容易问题上正确的概率 0.75，在困难问题上 0.40。从 1 次到 3 次上升：容易问题的比例 e = 0.50 高于门槛 0.339。p₁ + p₂ = 1.15 > 1：先升后降，n = 7 时最好（0.610），此后降向极限 e。n = 7 次调用的多数正确的概率是 0.610（一次调用 0.575）。");
  assert.match(f.describe(state(f.snapshots!.fragile(p)), "zh"), /n = 3 时最好（0\.766）.*一次调用 0\.750/);
  assert.match(f.describe(state(f.snapshots!.symmetric(p)), "zh"), /Dietrich 与 Spiekermann 的情形.*一路上升/);
  assert.match(f.describe(state(f.snapshots!.rising(p)), "zh"), /门槛 0\.447.*p₁ \+ p₂ = 0\.95 < 1：一路上升/);
  assert.match(f.describe(state(f.snapshots!["u-shape"](p)), "zh"), /从 1 次到 3 次下降：容易问题的比例 e = 0\.40 低于门槛 0\.447.*先降后升/);
  // Each control moves what it names.
  assert.match(f.describe(state({ ...p, e: 0.3 }), "zh"), /从 1 次到 3 次下降.*一路下降/);
  assert.match(f.describe(state({ ...p, p1: 0.65 }), "zh"), /n = 15 时最好/);
  assert.match(f.describe(state({ ...p, p2: 0.3 }), "zh"), /n = 3 时最好/);
  assert.match(f.describe(state({ ...p, n: 41 }), "zh"), /n = 41 次调用的多数正确的概率是 0\.548/);
  // Clicking a point picks its n, as the slider does.
  assert.equal(f.pointer!(p, { phase: "click", target: "n:11", x: 0, y: 0, w: 660 }).n, 11);
  assert.equal(f.pointer!(p, { phase: "click", target: undefined, x: 0, y: 0, w: 660 }), null);
  drawable(f, [p, ...Object.values(f.snapshots!).map((g) => g(p)), { ...p, p2: 0 }, { ...p, p1: 0.99, p2: 0.49, e: 0.95 }, { ...p, p1: 0.55, p2: 0.45, e: 0.5 }, { ...p, e: 0.05, n: 61 }]);
});

test("pt-calls: at the threshold the first step is level, never up or down beside a flat curve", () => {
  const f = calls as unknown as Fig, p = defaults(f);
  assert.equal(f.describe(state({ ...p, p2: 0.25 }), "zh"), "容易问题占 0.50，一次调用在容易问题上正确的概率 0.75，在困难问题上 0.25。从 1 次到 3 次不变：容易问题的比例 e = 0.50 等于门槛 0.500。p₁ + p₂ = 1 且 e = 1/2：每一步都不变。n = 7 次调用的多数正确的概率是 0.500（一次调用 0.500）。");
  assert.match(f.describe(state({ ...p, p2: 0.25 }), "en"), /Unchanged from 1 call to 3: .* equals the threshold 0\.500\. p₁ \+ p₂ = 1 and e = 1\/2: no step changes anything\./);
  // Every point of the line p1 + p2 = 1 the sliders reach, at e = 1/2.
  for (let k = 55; k <= 99; k++) {
    const q = { ...p, e: 0.5, p1: k / 100, p2: Math.round(100 - k) / 100 };
    if (q.p2 > 0.49) continue;
    for (const lang of ["zh", "en"] as const) {
      const d = f.describe(state(q), lang);
      assert.match(d, lang === "zh" ? /从 1 次到 3 次不变.*每一步都不变/ : /Unchanged from 1 call to 3.*no step changes anything/, `${lang} ${JSON.stringify(q)}`);
      assert.doesNotMatch(d, lang === "zh" ? /上升：|下降：/ : /^.*(Up|Down) from 1 call to 3/, `${lang} ${JSON.stringify(q)}`);
    }
  }
  drawable(f, [{ ...p, p2: 0.25 }, { ...p, p1: 0.57, p2: 0.43, n: 61 }]);
});

test("pt-ceiling: the default is Kim et al.'s Helm numbers, four models and four ceilings", () => {
  const f = ceiling as unknown as Fig, p = defaults(f);
  assert.equal(f.describe(state(p), "zh"), "平均正确率 0.721，s = 0.60。上限：诱饵模型 0.905，Dirichlet 模型 0.933，对错独立 1.000，知道或猜测 0.535。11 个模型的相对多数正确的概率：0.904、0.887、0.972、0.731。两个模型答案相同的比例：0.637、0.617、0.567、0.710。");
  assert.match(f.describe(state(f.snapshots!.chance(p)), "zh"), /s = 0\.34。上限：诱饵模型 0\.998，Dirichlet 模型 1\.000，对错独立 1\.000，知道或猜测 1\.000/);
  assert.match(f.describe(state(f.snapshots!["know-nothing"](p)), "zh"), /知道或猜测 0\.721。.*0\.721。两个模型答案相同的比例：.*0\.888/);
  assert.match(f.describe(state(f.snapshots!["third-number"](p)), "zh"), /知道或猜测 1\.000。.*答案相同的比例：.*0\.688/);
  assert.match(f.describe(state(f.snapshots!.accurate(p)), "zh"), /平均正确率 0\.850.*诱饵模型 0\.978/);
  assert.match(f.describe(state({ ...p, s: 0.8 }), "zh"), /s = 0\.80/);
  drawable(f, [p, ...Object.values(f.snapshots!).map((g) => g(p)), { ...p, s: 0.95 }, { ...p, pbar: 0.55, p2: 0.54 }, { ...p, pbar: 0.9, s: 0.95, p2: 0 }]);
});

test("pt-krum: the default keeps a correct vector; the snapshots show the cluster winning and the mean moved", () => {
  const f = krumFig as unknown as Fig, p = defaults(f);
  assert.equal(f.describe(state(p), "zh"), "9 个工作者，其中 2 个是拜占庭的。2f + 2 = 6 < n，Krum 的条件成立。平均离真实梯度 0.686，Krum 选中的向量离它 0.039。Krum 选中的是一个正确工作者的向量。命题 1 对离散程度的要求 η(n, f)·√d·σ < ‖g‖：1.541 < 1.789。");
  assert.match(f.describe(state(f.snapshots!["too-many"](p)), "zh"), /2f \+ 2 = 10 ≥ n.*Krum 选中的向量离它 3\.178。Krum 选中的是一个拜占庭工作者的向量/);
  assert.match(f.describe(state(f.snapshots!.inside(p)), "zh"), /平均离真实梯度 0\.102，Krum 选中的向量离它 0\.141。Krum 选中的是一个拜占庭/);
  assert.match(f.describe(state(f.snapshots!.steer(p)), "zh"), /平均离真实梯度 1\.789/);
  assert.match(f.describe(state(f.snapshots!["no-byzantine"](p)), "zh"), /没有拜占庭的。平均离真实梯度 0\.082，Krum 选中的向量离它 0\.132/);
  // f is kept at most n - 3, so that Krum's n - f - 2 neighbours exist.
  assert.equal(f.update!({ ...p, n: 5, f: 4 }, "n").f, 2);
  // Clicking the plane moves the point, as the two sliders do.
  const q = f.pointer!(p, { phase: "click", target: "plane", x: 0, y: 0, w: 660, data: { x: 0.43, y: -1.26 } });
  assert.equal(q.tx, 0.4); assert.equal(q.ty, -1.3);
  assert.equal(f.pointer!(p, { phase: "click", target: undefined, x: 0, y: 0, w: 660 }), null);
  drawable(f, [p, ...Object.values(f.snapshots!).map((g) => g(p)), { ...p, n: 15, f: 12 }, { ...p, n: 5, f: 2, attack: "steer", tx: 3, ty: 2.5 }, { ...p, sigma: 0.6, seed: 20 }]);
});

test("pt-krum: the labels of the mean and of Krum's choice never overlap", () => {
  const f = krumFig as unknown as Fig, p = defaults(f);
  // The box of a plane label (the first <text> with this content), 11 px type.
  const box = (svg: string, s: string) => {
    const m = svg.match(new RegExp(`<text x="([\\d.-]+)" y="([\\d.-]+)" font-size="11"( text-anchor="(\\w+)")? class="fig-t-halo"[^>]*>(${s}[^<]*)</text>`));
    assert.ok(m, s);
    const x = +m[1], y = +m[2], w = [...m[5]].reduce((a, ch) => a + (/[⺀-鿿]/.test(ch) ? 11 : 5.8), 0);
    const x0 = m[4] === "end" ? x - w : x;
    return [x0, y - 9, x0 + w, y + 2];
  };
  const cases = [p, ...Object.values(f.snapshots!).map((g) => g(p))];
  for (let tx = -3; tx <= 3; tx += 0.5) for (let ty = -2; ty <= 2.5; ty += 0.5) for (const attack of ["cluster", "steer"]) cases.push({ ...p, tx, ty, attack });
  for (const q of cases) for (const w of [660, 330]) for (const lang of ["zh", "en"] as const) {
    const svg = f.render(state(q, w), lang);
    const a = box(svg, lang === "zh" ? "平均" : "mean"), b = box(svg, "Krum");
    const apart = a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1];
    assert.ok(apart, `${JSON.stringify(q)} at ${w} ${lang}: ${a} vs ${b}`);
  }
});

test("pt-ceiling: limit markers that coincide are spread so each stays visible, inside the column and clear of the curves and of its label", () => {
  const f = ceiling as unknown as Fig, p = defaults(f);
  // The box of every marker (stroke 1.8) and of the column's label "∞".
  const boxes = (svg: string) => [...svg.matchAll(/<(circle|rect|path) ([^>]*stroke-width="1\.8"[^>]*)>/g)].map((m) => {
    const a = (k: string) => +(m[2].match(new RegExp(`\\b${k}="([\\d.-]+)"`)) ?? [0, NaN])[1];
    if (m[1] === "circle") return [a("cx") - a("r"), a("cy") - a("r"), a("cx") + a("r"), a("cy") + a("r")];
    if (m[1] === "rect") return [a("x"), a("y"), a("x") + a("width"), a("y") + a("height")];
    const xy = [...m[2].match(/d="([^"]*)"/)![1].matchAll(/([\d.-]+),([\d.-]+)/g)].map((q) => [+q[1], +q[2]]);
    return [Math.min(...xy.map((q) => q[0])), Math.min(...xy.map((q) => q[1])), Math.max(...xy.map((q) => q[0])), Math.max(...xy.map((q) => q[1]))];
  });
  const apart = (a: number[], b: number[]) => a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1];
  const cases: unknown[] = [p, ...Object.values(f.snapshots!).map((g) => g(p))];
  for (const s of [0.34, 0.4, 0.5, 0.6, 0.8, 0.95]) for (const p2 of [0, 0.43, 0.54]) for (const pbar of [0.55, 0.721, 0.9]) cases.push({ ...p, s, p2, pbar });
  let four = 0;
  for (const q of cases) for (const w of [660, 330]) {
    const svg = f.render(state(q, w), "zh");
    const lab = svg.match(/<text x="([\d.-]+)" y="([\d.-]+)"[^>]*>∞<\/text>/);
    assert.ok(lab, "the column's label");
    const cx = +lab[1], ly = +lab[2], half = w < 480 ? 28 : 32;
    const all = boxes(svg), col = all.filter((b) => Math.abs((b[0] + b[2]) / 2 - cx) <= half - 4 && b[3] < ly);
    assert.equal(col.length, 4, `${JSON.stringify(q)} at ${w}`);
    for (const b of col) {
      assert.ok(b[0] >= cx - half && b[2] <= cx + half, `inside the column: ${JSON.stringify(q)} at ${w}`);
      assert.ok(apart(b, [cx - 6, ly - 9, cx + 6, ly + 2]), `clear of the label: ${JSON.stringify(q)} at ${w}`);
      for (const o of all) if (o !== b) assert.ok(apart(b, o), `${b} overlaps ${o}: ${JSON.stringify(q)} at ${w}`);
    }
    const ys = col.map((b) => (b[1] + b[3]) / 2);
    if (Math.max(...ys) - Math.min(...ys) < 2) four++;
  }
  // The chance snapshot and others put all four limits at one height.
  assert.ok(four >= 2, `cases with all four limits together: ${four}`);
});
