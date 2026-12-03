// The film kit. A film tells one chapter in at most five minutes: a sequence of
// scenes, each a short text in the left column and a drawing on the right. The
// same code plays on the chapter's page and is rendered frame by frame to a
// video by tools/films.ts, so the page and the video never differ.
//
// A film module (src/films/chNN.ts) declares its scenes with film(). Each
// scene's draw(stage, say) builds its marks once and returns update(t), which
// sets every mark for second t of the scene. update must be a pure function of
// t: no clock, no Math.random, nothing carried from one call to the next, so
// any frame can be drawn in any order (the renderer and the scrubber both jump).
//
// Every word a film shows is given per edition, { zh: "…", en: "…" }: the
// column's heading and text, the takeaways, and the labels a drawing writes
// (through say). The original's text is required; another edition's may be
// missing, and then the original's is shown.
//
// The module must not touch the DOM when it is imported: the build imports it
// in Node to check its text and timing and to write the transcript. Only the
// Stage methods create elements, and they run in the browser.

export const W = 1280;
export const H = 720;
// The left column holds the scene's section, heading and text; the drawing
// lives in AREA. Text drawn by a scene must stay inside AREA.
export const COLUMN = { x: 56, y: 112, w: 360 };
export const AREA = { x: 476, y: 64, w: 752, h: 580 };
export const AREA_RIGHT = AREA.x + AREA.w;
export const AREA_BOTTOM = AREA.y + AREA.h;

// ---- Editions ----------------------------------------------------------------

export type Lang = "zh" | "en";
// The edition every film is written in first; the others fall back to it.
export const ORIGINAL: Lang = "zh";
export type Tr = { zh: string; en?: string };

export function pick(t: Tr, lang: Lang): string {
  return t[lang] ?? t.zh;
}

// What a drawing calls to write words in the film's edition: say({ zh, en }).
// Labels that are the same in every edition (A1, P2, (1, X), 3 + 3 > 5) need
// no say and are written as they are.
export type Say = ((t: Tr) => string) & { lang: Lang };
export const sayer = (lang: Lang): Say => Object.assign((t: Tr) => pick(t, lang), { lang });

// ---- Text measurement, shared with the build's checks ----------------------

const CLOSE = new Set([..."，。、；：？！）》」』”’%…,.;:?!)]}"]);
const OPEN = new Set([..."（《「『“‘([{"]);
// A formula's operators: a space beside one does not break a line.
const OPERATOR = new Set([..."=+−×÷<>≤≥≈≠→←↔"]);

// Han characters and the full-width marks set with them: a glyph as wide as
// its size, and a place where a line may break without a space.
const isWide = (ch: string) => {
  const c = ch.codePointAt(0) ?? 0;
  return c >= 0x2e80 || (c >= 0x3000 && c <= 0x303f) || (c >= 0xff00 && c <= 0xffef) || c === 0x2026 || c === 0x2014;
};

// An estimate of a glyph's advance in the book's UI font. It errs wide, so a
// line the estimate fits also fits on the page.
export function charWidth(ch: string, size: number, mono = false): number {
  const wide = isWide(ch);
  if (mono) return (wide ? 1.0 : 0.61) * size;
  if (wide) return size;
  if (ch === " ") return 0.28 * size;
  if ("il.,:;!|'`’".includes(ch)) return 0.3 * size;
  if ("()[]{}/\\".includes(ch)) return 0.38 * size;
  if ("mwMW@".includes(ch)) return 0.88 * size;
  if (/[A-Z0-9%×≤≥≈−+=<>→←↑↓]/.test(ch)) return 0.66 * size;
  return 0.56 * size;
}

export function measure(text: string, size: number, mono = false): number {
  let w = 0;
  for (const ch of text) w += charWidth(ch, size, mono);
  return w;
}

// Break text into lines no wider than width. Han characters break anywhere,
// Latin words and numbers stay whole, closing punctuation never starts a
// line, opening punctuation never ends one, and "\n" forces a break.
//
// Text without Han characters (an edition other than the original) breaks
// only at a space, so a symbol stays with its subscript (p₁), a straight
// quotation mark with its word, and a bracket with what it holds, and not at
// a space beside an operator, so a formula ("2f + 2 = 10") stays on one line.
// Text with Han characters keeps the rule the original's films were laid
// out with: it may break between any two pieces.
export function wrap(text: string, size: number, width: number, mono = false): string[] {
  const out: string[] = [];
  const han = /\p{Script=Han}/u.test(text);
  for (const para of text.split("\n")) {
    // A sign stays with its number: "+50", "−2.1", "≤ 3" do not break after the sign.
    const parts = para.match(/(?:[+−±≈~<>≤≥$-](?=[0-9]))?[A-Za-z0-9][A-Za-z0-9.,%+\-−_/'’:×]*|\s+|./gsu) ?? [];
    // Without Han characters, join the pieces between which a line may not break; a space
    // stays with what it follows.
    const space = (s: string | undefined) => s !== undefined && /^\s+$/.test(s);
    // A short pair in parentheses, "(1, X)" or "(θ, f)", stays on one line.
    const inPair = (i: number) => {
      let j = i - 1, k = i;
      while (j >= 0 && !parts[j]!.includes("(") && !parts[j]!.includes(")")) j--;
      while (k < parts.length && !parts[k]!.includes(")") && !parts[k]!.includes("(")) k++;
      return j >= 0 && parts[j]!.includes("(") && k < parts.length && parts[k]!.includes(")") && parts.slice(j, k + 1).join("").length <= 10;
    };
    const tokens: string[] = han ? parts : [];
    if (!han) parts.forEach((p, i) => {
      const prev = parts[i - 1];
      const breaks = i > 0 && !space(p) && (space(prev)
        ? !OPERATOR.has(parts[i - 2] ?? "") && !OPERATOR.has(p) && !inPair(i)
        : isWide([...prev!].at(-1)!) || isWide([...p][0]!));
      if (i === 0 || breaks) tokens.push(p); else tokens[tokens.length - 1] += p;
    });
    let line = "";
    for (const tok of tokens) {
      const next = line + tok;
      if (line.trim() && measure(next.trimEnd(), size, mono) > width && !CLOSE.has(tok[0])) {
        let carry = "";
        const last = [...line].at(-1) ?? "";
        if (OPEN.has(last)) { carry = last; line = line.slice(0, -last.length); }
        out.push(line.trimEnd());
        line = (carry + tok).trimStart();
      } else {
        line = next;
      }
    }
    out.push(line.trimEnd());
  }
  return out;
}

// How much there is to read: a Han character counts one, and so does a run
// of Latin letters or digits (a word, a number, "A1"). Punctuation counts
// nothing. The same measure serves both editions. tools/films.ts counts the
// text of a drawn frame the same way, inside the page.
export const READ_UNIT = /\p{Script=Han}|[A-Za-z0-9][A-Za-z0-9.,%+\-−_/'’:×]*/gu;
export const readUnits = (s: string) => s.match(READ_UNIT)?.length ?? 0;

// ---- Time ------------------------------------------------------------------

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, v: number) => a + (b - a) * v;
export const ease = (v: number) => { v = clamp01(v); return v * v * (3 - 2 * v); };
// 0 before a, 1 after b, eased between: the usual way to time an entrance.
export const ramp = (t: number, a: number, b: number) => (b <= a ? (t >= a ? 1 : 0) : ease((t - a) / (b - a)));
// The i-th of several entrances, each `each` seconds after the last.
export const stagger = (t: number, start: number, each: number, i: number, dur = 0.5) => ramp(t, start + i * each, start + i * each + dur);
// In between a and b, then out again: 0 → 1 → 0.
export const window01 = (t: number, a: number, b: number, fade = 0.4) => Math.min(ramp(t, a, a + fade), 1 - ramp(t, b - fade, b));
// How many of `count` events, the first at `start` and one every `every`
// seconds after it, have happened by t: 0 before the first, count after the
// last. For a scripted run shown one action at a time.
export function beat(t: number, start: number, every: number, count: number): number {
  if (t < start) return 0;
  return Math.min(count, Math.floor((t - start) / every + 1e-9) + 1);
}

// A seeded generator, for layouts that should look scattered but be the same
// every time (mulberry32).
export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- Tones -----------------------------------------------------------------

// Colors by the job they do, as in the book's figures (src/figures/lib/roles.ts).
// Each is a film token (--fm-* in src/styles/films.css) that names one of the
// figure tokens, so a film follows the reader's theme on the page and renders
// light for the video.
//
//   ink ink2 ink3     text, from strongest to faintest; processes that behave
//   paper panel rule  the background, a quiet fill, lines
//   decided           seal red: a value that has been decided, a winner, the
//                     chosen outcome. Nothing else in a film is seal red, not
//                     even the film's own chrome. decidedSoft is its fill.
//   a b c d           the identity of an option or a proposal: the first is
//                     blue, the second orange, then aqua, violet and ochre, in every
//                     film as in every figure. aSoft … eSoft are their fills.
//   truth             the correct answer, where there is one (green, dashed)
//   fault             a crash, a lost message, a broken rule. Always with a
//                     shape (a cross, a dashed line): it is close to seal red.
//   mark              a neutral highlighter behind text or a row of code
//   point             what the drawing points at (magenta), as in the figures:
//                     a cycle, a cascade, the step being explained
export type Tone =
  | "ink" | "ink2" | "ink3" | "paper" | "panel" | "rule"
  | "decided" | "decidedSoft"
  | "a" | "aSoft" | "b" | "bSoft" | "c" | "cSoft" | "d" | "dSoft" | "e" | "eSoft"
  | "truth" | "fault" | "mark" | "point" | "none";

export const color = (t: Tone) => (t === "none" ? "none" : `var(--fm-${t})`);
// The option tones in order, for a film that numbers its options.
export const OPTIONS = ["a", "b", "c", "d", "e"] as const satisfies readonly Tone[];
export const soft = (t: (typeof OPTIONS)[number]): Tone => `${t}Soft` as Tone;

// ---- Marks -----------------------------------------------------------------

const NS = "http://www.w3.org/2000/svg";

function make<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent: Element): SVGElementTagNameMap[K] {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  parent.append(el);
  return el;
}

const r2 = (v: number) => Math.round(v * 100) / 100;

// A drawn thing. Its transform is relative to where it was drawn: shift(0, 0)
// puts it back.
export class Mark<E extends SVGElement = SVGElement> {
  readonly el: E;
  #x = 0; #y = 0; #kx = 1; #ky = 1; #ox = 0; #oy = 0; #deg = 0;
  constructor(el: E) { this.el = el; }
  // Opacity 0..1; at 0 the mark is not drawn at all.
  show(v = 1): this {
    const o = clamp01(v);
    this.el.setAttribute("opacity", String(r2(o)));
    this.el.setAttribute("display", o <= 0.004 ? "none" : "inline");
    return this;
  }
  hide(): this { return this.show(0); }
  shift(x: number, y: number): this { this.#x = x; this.#y = y; return this.#apply(); }
  scale(k: number, ox = this.#ox, oy = this.#oy): this { return this.stretch(k, k, ox, oy); }
  // Scale differently across and down, about (ox, oy): stretch(v, 1, x0) grows a bar from its left end.
  stretch(kx: number, ky: number, ox = this.#ox, oy = this.#oy): this { this.#kx = kx; this.#ky = ky; this.#ox = ox; this.#oy = oy; return this.#apply(); }
  rotate(deg: number, ox = this.#ox, oy = this.#oy): this { this.#deg = deg; this.#ox = ox; this.#oy = oy; return this.#apply(); }
  fill(t: Tone): this { this.el.style.fill = color(t); return this; }
  stroke(t: Tone, width?: number): this { this.el.style.stroke = color(t); if (width !== undefined) this.el.setAttribute("stroke-width", String(width)); return this; }
  // A dashed outline, or a solid one with dash(undefined).
  dash(d?: string): this { if (d) this.el.setAttribute("stroke-dasharray", d); else this.el.removeAttribute("stroke-dasharray"); return this; }
  #apply(): this {
    const parts = [];
    if (this.#x || this.#y) parts.push(`translate(${r2(this.#x)} ${r2(this.#y)})`);
    if (this.#kx !== 1 || this.#ky !== 1 || this.#deg) parts.push(`translate(${r2(this.#ox)} ${r2(this.#oy)})`, `scale(${r2(this.#kx * 1000) / 1000} ${r2(this.#ky * 1000) / 1000})`, `rotate(${r2(this.#deg)})`, `translate(${r2(-this.#ox)} ${r2(-this.#oy)})`);
    if (parts.length) this.el.setAttribute("transform", parts.join(" "));
    else this.el.removeAttribute("transform");
    return this;
  }
}

export interface TextOpts {
  size?: number; // px, default 20; a drawing writes nothing smaller than RULES.minText
  weight?: 400 | 500 | 600 | 700;
  tone?: Tone;
  anchor?: "start" | "middle" | "end";
  width?: number; // wrap to this width; without it the text is one line
  lh?: number; // line height as a multiple of size, default 1.45
  mono?: boolean;
}

type FullTextOpts = Required<Omit<TextOpts, "width">> & { width?: number };

// Text whose y is the baseline of its first line.
export class TextMark extends Mark<SVGTextElement> {
  #x: number; #o: FullTextOpts; #text = "";
  lines: string[] = [];
  constructor(el: SVGTextElement, x: number, o: FullTextOpts) { super(el); this.#x = x; this.#o = o; }
  set(text: string): this {
    if (text === this.#text && this.lines.length) return this;
    this.#text = text;
    const o = this.#o;
    this.lines = o.width ? wrap(text, o.size, o.width, o.mono) : text.split("\n");
    this.el.replaceChildren();
    this.lines.forEach((line, i) => {
      const span = document.createElementNS(NS, "tspan");
      span.setAttribute("x", String(this.#x));
      span.setAttribute("dy", i === 0 ? "0" : String(r2(o.size * o.lh)));
      span.textContent = line || " ";
      this.el.append(span);
    });
    return this;
  }
  // The first round(v × length) characters, as if being written.
  typed(text: string, v: number): this { const chars = [...text]; return this.set(chars.slice(0, Math.round(clamp01(v) * chars.length)).join("")); }
  get height(): number { return this.lines.length * this.#o.size * this.#o.lh; }
}

export class PathMark extends Mark<SVGGeometryElement> {
  // Draw the stroke from its start: 0 nothing, 1 all of it. A dashed line is
  // drawn solid while it grows and gets its dashes back when it is complete.
  draw(v: number): this {
    v = clamp01(v);
    const dash = this.el.dataset.dash;
    if (v >= 1) {
      this.el.removeAttribute("pathLength");
      this.el.removeAttribute("stroke-dashoffset");
      if (dash) this.el.setAttribute("stroke-dasharray", dash); else this.el.removeAttribute("stroke-dasharray");
      return this;
    }
    this.el.setAttribute("pathLength", "1");
    this.el.setAttribute("stroke-dasharray", "1 1");
    this.el.setAttribute("stroke-dashoffset", String(r2(1 - v)));
    return this;
  }
}

export interface ShapeOpts { fill?: Tone; stroke?: Tone; sw?: number; dash?: string; r?: number }

function paint(el: SVGElement, o: ShapeOpts, fill: Tone, stroke: Tone) {
  el.style.fill = color(o.fill ?? fill);
  el.style.stroke = color(o.stroke ?? stroke);
  el.setAttribute("stroke-width", String(o.sw ?? 1.6));
  if (o.dash) { el.setAttribute("stroke-dasharray", o.dash); el.dataset.dash = o.dash; }
}

// A value or an option as a token: a rounded square in the option's tone with
// its name on it. ring() draws an outline just outside it, in seal red when
// the value is decided.
export class Chip extends Mark<SVGGElement> {
  readonly box: Mark<SVGRectElement>;
  readonly label: TextMark;
  readonly halo: Mark<SVGRectElement>;
  constructor(el: SVGGElement, x: number, y: number, size: number, name: string, tone: Tone) {
    super(el);
    this.halo = new Mark(make("rect", { x: x - 4, y: y - 4, width: size + 8, height: size + 8, rx: size * 0.2 + 3 }, el));
    paint(this.halo.el, { fill: "none", stroke: "decided", sw: 2.6 }, "none", "decided");
    this.halo.hide();
    this.box = new Mark(make("rect", { x, y, width: size, height: size, rx: size * 0.2 }, el));
    paint(this.box.el, { fill: tone, stroke: "none", sw: 0 }, tone, "none");
    const t = make("text", { x: x + size / 2, y: y + size * 0.72, "font-size": r2(size * 0.62), "font-weight": 700, "text-anchor": "middle", class: "fm-text" }, el);
    t.style.fill = color("paper");
    this.label = new TextMark(t, x + size / 2, { size: r2(size * 0.62), weight: 700, tone: "paper", anchor: "middle", lh: 1.2, mono: false }).set(name);
  }
  set(name: string, tone: Tone): this { this.label.set(name); this.box.fill(tone); return this; }
  ring(tone: Tone | "none", v = 1): this { if (tone === "none") this.halo.hide(); else this.halo.stroke(tone).show(v); return this; }
}

export class CodeMark extends Mark<SVGGElement> {
  readonly rows: TextMark[] = [];
  readonly bands: Mark<SVGRectElement>[] = [];
  // Highlight row i with a band behind it, or clear it with "none".
  mark(i: number, tone: Tone, v = 1): this { this.bands[i].fill(tone).show(tone === "none" ? 0 : v); return this; }
}

export interface PlotOpts {
  x: number; y: number; w: number; h: number;
  xr: [number, number]; yr: [number, number];
  xticks?: number[]; yticks?: number[];
  fx?: (v: number) => string; fy?: (v: number) => string;
  xlabel?: string; ylabel?: string;
}

export class Plot {
  readonly g: Group; readonly o: PlotOpts;
  constructor(g: Group, o: PlotOpts) { this.g = g; this.o = o; }
  px(v: number) { const { x, w, xr } = this.o; return x + ((v - xr[0]) / (xr[1] - xr[0])) * w; }
  py(v: number) { const { y, h, yr } = this.o; return y + h - ((v - yr[0]) / (yr[1] - yr[0])) * h; }
  // A polyline through data points; draw(v) reveals it from the left.
  curve(points: Array<[number, number]>, o: ShapeOpts = {}): PathMark {
    const d = points.map(([a, b], i) => `${i ? "L" : "M"}${r2(this.px(a))} ${r2(this.py(b))}`).join("");
    return this.g.path(d, { stroke: "ink", sw: 2.4, ...o });
  }
  dot(a: number, b: number, o: ShapeOpts & { size?: number } = {}): Mark<SVGCircleElement> { return this.g.circle(this.px(a), this.py(b), o.size ?? 5, { fill: "ink", stroke: "paper", sw: 1.5, ...o }); }
  vline(a: number, o: ShapeOpts = {}) { return this.g.line(this.px(a), this.o.y, this.px(a), this.o.y + this.o.h, { stroke: "ink3", sw: 1.2, dash: "4 4", ...o }); }
  hline(b: number, o: ShapeOpts = {}) { return this.g.line(this.o.x, this.py(b), this.o.x + this.o.w, this.py(b), { stroke: "ink3", sw: 1.2, dash: "4 4", ...o }); }
}

export interface BarItem { label: string; value: number; tone?: Tone; text?: string }

export class Bars {
  readonly bars: Mark<SVGRectElement>[] = [];
  readonly values: TextMark[] = [];
  readonly labels: TextMark[] = [];
  #items: BarItem[]; #base: number; #scale: number; #fmt: (v: number) => string;
  constructor(items: BarItem[], base: number, scale: number, fmtv: (v: number) => string) { this.#items = items; this.#base = base; this.#scale = scale; this.#fmt = fmtv; }
  // Grow every bar to v of its height; one bar with i.
  grow(v: number, i?: number): this {
    this.#items.forEach((it, k) => {
      if (i !== undefined && k !== i) return;
      const h = it.value * this.#scale * clamp01(v);
      this.bars[k].el.setAttribute("y", String(r2(this.#base - h)));
      this.bars[k].el.setAttribute("height", String(r2(Math.max(0, h))));
      this.values[k].el.setAttribute("y", String(r2(this.#base - h - 8)));
      // The label shows the bar's own value only, never a number on the way to it, and
      // fades in over the second half of the growth.
      this.values[k].set(it.text ?? this.#fmt(it.value)).show(clamp01((v - 0.5) * 2));
    });
    return this;
  }
}

// A group of marks that moves and fades together, and draws more marks.
export class Group extends Mark<SVGGElement> {
  group(): Group { return new Group(make("g", {}, this.el)); }

  text(x: number, y: number, text: string, o: TextOpts = {}): TextMark {
    const opts: FullTextOpts = { size: 20, weight: 400, tone: "ink", anchor: "start", lh: 1.45, mono: false, ...o };
    const el = make("text", { x, y, "font-size": opts.size, "font-weight": opts.weight, "text-anchor": opts.anchor, class: opts.mono ? "fm-mono" : "fm-text" }, this.el);
    el.style.fill = color(opts.tone);
    return new TextMark(el, x, opts).set(text);
  }
  rect(x: number, y: number, w: number, h: number, o: ShapeOpts = {}): Mark<SVGRectElement> {
    const el = make("rect", { x, y, width: Math.max(0, w), height: Math.max(0, h), rx: o.r ?? 0 }, this.el);
    paint(el, o, "panel", "none");
    return new Mark(el);
  }
  circle(cx: number, cy: number, r: number, o: ShapeOpts = {}): Mark<SVGCircleElement> {
    const el = make("circle", { cx, cy, r }, this.el);
    paint(el, o, "ink2", "none");
    return new Mark(el);
  }
  line(x1: number, y1: number, x2: number, y2: number, o: ShapeOpts = {}): PathMark {
    const el = make("line", { x1, y1, x2, y2, "stroke-linecap": "round" }, this.el);
    paint(el, { fill: "none", ...o }, "none", "ink2");
    return new PathMark(el);
  }
  path(d: string, o: ShapeOpts = {}): PathMark {
    const el = make("path", { d, "stroke-linecap": "round", "stroke-linejoin": "round" }, this.el);
    paint(el, o, "none", "ink2");
    return new PathMark(el);
  }
  // A cross centred on (cx, cy): a crash or a lost message, in the fault tone by default.
  cross(cx: number, cy: number, s = 8, o: ShapeOpts = {}): PathMark {
    return this.path(`M${cx - s} ${cy - s}L${cx + s} ${cy + s}M${cx + s} ${cy - s}L${cx - s} ${cy + s}`, { stroke: "fault", sw: 2.6, ...o });
  }
  // A line with a head at (x2, y2). draw(v) on the returned group grows it.
  arrow(x1: number, y1: number, x2: number, y2: number, o: ShapeOpts & { head?: number } = {}): Arrow {
    const g = new Arrow(make("g", {}, this.el), x1, y1, x2, y2, o);
    return g.draw(1);
  }
  // A value or an option as a token, `size` px square, its top left at (x, y).
  chip(x: number, y: number, name: string, tone: Tone, size = 28): Chip {
    return new Chip(make("g", {}, this.el), x, y, size, name, tone);
  }
  // A code listing. Rows are text, monospaced; bands sit behind them for mark().
  code(x: number, y: number, rows: string[], o: { size?: number; width?: number; numbers?: number | false; lh?: number; tone?: Tone } = {}): CodeMark {
    const size = o.size ?? 15, lh = o.lh ?? 1.6, step = size * lh, width = o.width ?? 520;
    const g = new CodeMark(make("g", {}, this.el));
    const grp = new Group(g.el);
    rows.forEach((row, i) => {
      g.bands.push(grp.rect(x - 8, y + i * step - size * 1.05, width + 16, step, { fill: "mark", r: 3 }).hide());
      if (o.numbers !== false) grp.text(x, y + i * step, String((o.numbers ?? 1) + i).padStart(3, " "), { size, mono: true, tone: "ink3" });
      g.rows.push(grp.text(x + (o.numbers === false ? 0 : size * 2.6), y + i * step, row, { size, mono: true, tone: o.tone ?? "ink" }));
    });
    return g;
  }
  // A card: a rounded panel with a bold title and wrapped body text.
  card(x: number, y: number, w: number, h: number, o: { title?: string; body?: string; tone?: Tone; fill?: Tone; size?: number } = {}): Group {
    const g = this.group();
    g.rect(x, y, w, h, { fill: o.fill ?? "paper", stroke: o.tone ?? "rule", sw: 1.6, r: 8 });
    const size = o.size ?? 17;
    let ty = y + 30;
    if (o.title) { g.text(x + 16, ty, o.title, { size: size + 2, weight: 700, tone: o.tone && o.tone !== "rule" ? o.tone : "ink", width: w - 32 }); ty += (size + 2) * 1.45 + 6; }
    if (o.body) g.text(x + 16, ty, o.body, { size, tone: "ink2", width: w - 32, lh: 1.5 });
    return g;
  }
  plot(o: PlotOpts): Plot {
    const g = this.group();
    const p = new Plot(g, o);
    g.line(o.x, o.y + o.h, o.x + o.w, o.y + o.h, { stroke: "ink3", sw: 1.2 });
    g.line(o.x, o.y, o.x, o.y + o.h, { stroke: "ink3", sw: 1.2 });
    for (const v of o.xticks ?? []) g.text(p.px(v), o.y + o.h + 22, (o.fx ?? String)(v), { size: 15, tone: "ink3", anchor: "middle" });
    for (const v of o.yticks ?? []) {
      g.text(o.x - 10, p.py(v) + 5, (o.fy ?? String)(v), { size: 15, tone: "ink3", anchor: "end" });
      g.line(o.x, p.py(v), o.x + o.w, p.py(v), { stroke: "rule", sw: 1 });
    }
    if (o.xlabel) g.text(o.x + o.w / 2, o.y + o.h + 48, o.xlabel, { size: 15, tone: "ink2", anchor: "middle" });
    if (o.ylabel) g.text(o.x, o.y - 16, o.ylabel, { size: 15, tone: "ink2" });
    return p;
  }
  // Vertical bars on a common baseline; heights are value × scale px.
  bars(x: number, base: number, items: BarItem[], o: { width?: number; gap?: number; max: number; height: number; fmt?: (v: number) => string; size?: number }): Bars {
    const width = o.width ?? 64, gap = o.gap ?? 36, scale = o.height / o.max;
    const b = new Bars(items, base, scale, o.fmt ?? ((v) => String(v)));
    this.line(x - 12, base, x + items.length * (width + gap) - gap + 12, base, { stroke: "ink3", sw: 1.2 });
    items.forEach((it, k) => {
      const bx = x + k * (width + gap);
      b.bars.push(this.rect(bx, base, width, 0, { fill: it.tone ?? "ink3" }));
      b.values.push(this.text(bx + width / 2, base - 8, "", { size: o.size ?? 17, weight: 600, anchor: "middle" }));
      b.labels.push(this.text(bx + width / 2, base + 24, it.label, { size: (o.size ?? 17) - 2, tone: "ink2", anchor: "middle", width: width + gap - 6 }));
    });
    return b.grow(1);
  }
}

export class Arrow extends Group {
  #x1: number; #y1: number; #x2: number; #y2: number; #line: PathMark; #head: Mark<SVGPathElement>; #size: number;
  constructor(el: SVGGElement, x1: number, y1: number, x2: number, y2: number, o: ShapeOpts & { head?: number }) {
    super(el);
    this.#x1 = x1; this.#y1 = y1; this.#x2 = x2; this.#y2 = y2; this.#size = o.head ?? 10;
    this.#line = this.line(x1, y1, x2, y2, { stroke: "ink2", sw: 1.8, ...o });
    const headEl = make("path", { d: "" }, this.el);
    paint(headEl, { fill: o.stroke ?? "ink2" }, "ink2", "none");
    this.#head = new Mark(headEl);
  }
  draw(v: number): this {
    v = clamp01(v);
    const x = lerp(this.#x1, this.#x2, v), y = lerp(this.#y1, this.#y2, v);
    this.#line.el.setAttribute("x2", String(r2(x)));
    this.#line.el.setAttribute("y2", String(r2(y)));
    // A line of no length still draws its round cap as a dot.
    this.#line.el.setAttribute("display", v > 0.02 ? "inline" : "none");
    const a = Math.atan2(this.#y2 - this.#y1, this.#x2 - this.#x1), s = this.#size;
    const p = (ang: number) => `${r2(x - s * Math.cos(a + ang))} ${r2(y - s * Math.sin(a + ang))}`;
    this.#head.el.setAttribute("d", v > 0.02 ? `M${r2(x)} ${r2(y)}L${p(0.42)}L${p(-0.42)}Z` : "");
    return this;
  }
  tone(t: Tone): this { this.#line.stroke(t); this.#head.fill(t); return this; }
}

export type Stage = Group;

// ---- Films -----------------------------------------------------------------

export interface Scene {
  // The id of the chapter section this scene explains ("sec-px-quorum"). The
  // film shows its number and title as the chapter has them, in either edition.
  sec?: string;
  head: Tr; // a short heading: at most two lines in the column, RULES.headWidth wide
  text: Tr; // what the scene says, in the left column
  seconds: number;
  draw(stage: Stage, say: Say): (t: number) => void;
}

export interface FilmDef {
  chapter: string; // the file name: "ch03"
  scenes: Scene[];
  takeaways: Tr[]; // two to four sentences for the closing card
}

export const film = (def: FilmDef): FilmDef => def;

// Timing and size rules. The build checks what it can without drawing
// (registry.ts, checkFilm); tools/films.ts --check draws every quarter second
// and checks the rest.
export const RULES = {
  maxTotal: 300, // seconds, title and closing cards included
  open: 6.5, // the title card
  headSize: 30, headLines: 2,
  headWidth: 16 * 30, // sixteen Han characters at the heading's size
  textSize: 21, textLh: 1.62,
  textLines: 13, // what fits under a one-line heading in the column; a two-line heading leaves one fewer
  // A scene stays up long enough to read its column while the drawing moves:
  // 2.5 seconds, plus one for every 7 units (readUnits).
  minSeconds: (units: number) => 2.5 + units / 7,
  maxSeconds: 32,
  // The fuller rule, checked by tools/films.ts --check on the frame near the end of each
  // scene, counts the drawing too: a viewer reads the column and then what the drawing
  // says, at the most it says at any moment of the scene.
  readSeconds: (column: number, figure: number) => 3 + column / 6 + figure / 12,
  figureMax: 90, // what the drawing may say at once, in units
  minText: 15, // px: the smallest text a drawing writes
  takeawaySize: 30, takeawayWidth: 900, takeawayLines: 2, takeaways: [2, 4] as const,
};

// The closing card stays up long enough to read its takeaways: 3 seconds, plus one for every 7 units.
export const closeSeconds = (takeaways: string[]) => Math.max(8, 3 + takeaways.reduce((a, s) => a + readUnits(s), 0) / 7);
