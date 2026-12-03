// Put a film together: the title card (the chapter's question), the scenes
// with their column of text, the section rail along the bottom, and the
// closing card (what to take away, and the next chapter). Browser only.
//
// The cards and the rail are the film's chrome, drawn in the ink tones only:
// seal red stays for a decided value. The title card's one red line is the
// cover's (src/cover.ts): many proposals, one value that holds.

import { AREA, COLUMN, Group, H, RULES, W, clamp01, closeSeconds, measure, pick, ramp, rng, sayer, stagger, wrap, type FilmDef, type Lang, type PathMark, type TextMark } from "./kit.ts";
import { WORDS } from "./words.ts";

// What the build knows about the chapter, in one edition, passed to the page as JSON.
export interface FilmMeta {
  lang: Lang;
  label: string; // "第 3 章"
  title: string; // the chapter title, plain text
  question: string; // the brief's question
  sections: Record<string, { num: string; title: string }>; // "sec-px-quorum" → "3.2", its title
  next?: string; // "第 4 章　Raft：……"
  book: string; // "共识：从协议到制度 · 欧长坤", at the foot of the title card
  site?: string; // "changkun.de/consensus-theories", at the foot of the closing card
}

export interface Assembled {
  root: SVGSVGElement;
  duration: number;
  starts: Array<{ t: number; sec?: string; head: string }>; // where each scene begins
  closeAt: number; // where the closing card begins
  draw(t: number): void;
}

const FADE_IN = 0.45;
const FADE_OUT = 0.3;

interface Built { start: number; end: number; g: Group; update: (t: number) => void }

// The cover in small: threads that bend toward one point and leave it as one
// seal-red line. One stops short (a dropped proposal); one turns away dashed (a fork).
function convergence(g: Group): (t: number) => void {
  const r = rng(20261130);
  const x0 = 872, x1 = 1196, top = 150, joinX = 1034, joinY = 486, bottom = 610;
  const n = 13;
  const threads: Array<{ path: PathMark; at: number }> = [];
  const starts: ReturnType<Group["circle"]>[] = [];
  let end = { x: 0, y: 0 }; // where the dropped proposal stops
  for (let i = 0; i < n; i++) {
    const x = x0 + (i / (n - 1)) * (x1 - x0) + (r() - 0.5) * 8;
    const y = top + (r() - 0.5) * 14;
    const dropped = i === 3, fork = i === 10;
    starts.push(g.circle(x, y, 2.6, { fill: "ink2" }));
    let d: string;
    if (dropped) { d = `M${x} ${y} C${x} ${y + 50} ${x + 12} ${y + 90} ${x + 18} ${y + 120}`; end = { x: x + 18, y: y + 120 }; }
    else if (fork) d = `M${x} ${y} C${x} ${y + 120} ${x - 30} ${y + 160} ${x - 4} ${y + 220} S${x1 + 30} ${y + 300} ${x1 + 46} ${y + 330}`;
    else {
      const c1y = y + 90 + 60 * r(), c2y = joinY - 70 - 30 * r(), c2x = joinX + (x - joinX) * 0.12;
      d = `M${x} ${y} C${x} ${c1y} ${c2x} ${c2y} ${joinX} ${joinY}`;
    }
    const path = g.path(d, { stroke: "ink2", sw: 1 + 0.7 * r(), dash: fork ? "5 4" : undefined });
    path.el.setAttribute("stroke-opacity", (fork ? 0.65 : 0.3 + 0.4 * r()).toFixed(2));
    threads.push({ path, at: 0.3 + 0.12 * i });
  }
  const stop = g.line(end.x - 6, end.y + 4, end.x + 6, end.y + 4, { stroke: "ink2", sw: 1.4 });
  const line = g.line(joinX, joinY, joinX, bottom, { stroke: "decided", sw: 4.4 });
  const seal = g.rect(joinX - 12, joinY - 12, 24, 24, { fill: "decided", r: 4 });
  return (t) => {
    starts.forEach((s, i) => s.show(stagger(t, 0.2, 0.12, i, 0.3)));
    threads.forEach(({ path, at }) => path.show(t > at ? 1 : 0).draw(ramp(t, at, at + 1.4)));
    stop.show(ramp(t, 2.0, 2.3));
    seal.show(ramp(t, 2.6, 3.0)).scale(0.6 + 0.4 * ramp(t, 2.6, 3.0), joinX, joinY);
    line.show(t > 2.9 ? 1 : 0).draw(ramp(t, 2.9, 3.7));
  };
}

export function assemble(def: FilmDef, meta: FilmMeta): Assembled {
  const lang = meta.lang;
  const words = WORDS[lang];
  const say = sayer(lang);
  const root = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  root.setAttribute("viewBox", `0 0 ${W} ${H}`);
  root.setAttribute("class", "fm-svg");
  root.setAttribute("role", "img");
  root.setAttribute("aria-label", words.aria(meta.label, meta.title));
  const base = new Group(root as unknown as SVGGElement);
  base.rect(0, 0, W, H, { fill: "paper" });

  const built: Built[] = [];
  const starts: Assembled["starts"] = [];
  let at = 0, closeAt = 0;

  // The title card: the chapter's question, large, beside the cover's convergence.
  // A question too long for 40 px (English runs longer than the original) is set
  // smaller, so that it and the title end well above the book's line at the foot.
  {
    const g = base.group();
    const label = g.text(96, 168, meta.label, { size: 22, weight: 600, tone: "ink2" });
    const titleLines = wrap(meta.title, 23, 700).length;
    const qSize = [40, 36, 32].find((s) => 236 + wrap(meta.question, s, 700).length * s * 1.34 + 22 + (titleLines - 1) * 23 * 1.45 <= 600) ?? 32;
    const q = g.text(96, 236, meta.question, { size: qSize, weight: 700, width: 700, lh: 1.34 });
    const title = g.text(96, 236 + q.height + 22, meta.title, { size: 23, tone: "ink2", width: 700 });
    const foot = g.text(96, 664, meta.book, { size: 17, tone: "ink3" });
    const art = convergence(g.group());
    built.push({
      start: at, end: at + RULES.open, g,
      update: (t) => {
        label.show(ramp(t, 0.1, 0.6));
        q.show(ramp(t, 0.3, 1.1)).shift(0, 10 * (1 - ramp(t, 0.3, 1.1)));
        title.show(ramp(t, 1.0, 1.7));
        foot.show(ramp(t, 1.4, 2.0));
        art(t);
      },
    });
    at += RULES.open;
  }

  // The scenes.
  const secs = [...new Set(def.scenes.map((s) => s.sec).filter((s): s is string => !!s && !!meta.sections[s]))];
  for (const scene of def.scenes) {
    const g = base.group();
    const col = g.group();
    let y = COLUMN.y;
    let secMark: TextMark | undefined;
    const sec = scene.sec ? meta.sections[scene.sec] : undefined;
    if (sec) {
      secMark = col.text(COLUMN.x, y, `${sec.num}  ${sec.title}`, { size: 16, weight: 600, tone: "ink3", width: COLUMN.w });
      y += secMark.height + 14;
    }
    const headText = pick(scene.head, lang);
    const head = col.text(COLUMN.x, y + 10, headText, { size: RULES.headSize, weight: 700, width: COLUMN.w, lh: 1.25 });
    y += head.height + 22;
    const body = col.text(COLUMN.x, y, pick(scene.text, lang), { size: RULES.textSize, tone: "ink2", width: COLUMN.w, lh: RULES.textLh });
    g.line(AREA.x - 28, 96, AREA.x - 28, 640, { stroke: "rule", sw: 1.2 });
    const art = g.group();
    art.el.classList.add("fm-art");
    const update = scene.draw(art, say);
    starts.push({ t: at, sec: scene.sec, head: headText });
    built.push({
      start: at, end: at + scene.seconds, g,
      update: (t) => {
        secMark?.show(ramp(t, 0, 0.4));
        head.show(ramp(t, 0.05, 0.45));
        body.show(ramp(t, 0.25, 0.75));
        update(t);
      },
    });
    at += scene.seconds;
  }

  // The closing card.
  const takeaways = def.takeaways.map((s) => pick(s, lang));
  const closing = closeSeconds(takeaways);
  {
    const g = base.group();
    const label = g.text(96, 150, words.takeaways, { size: 22, weight: 600, tone: "ink2" });
    let y = 214;
    const items = takeaways.map((s, i) => {
      const num = g.text(96, y, String(i + 1), { size: 30, weight: 700, tone: "ink3" });
      const line = g.text(140, y, s, { size: RULES.takeawaySize, weight: 600, width: RULES.takeawayWidth, lh: 1.38 });
      y += line.height + 22;
      return [num, line] as const;
    });
    const next = meta.next ? g.text(96, 620, words.next(meta.next), { size: 20, tone: "ink2" }) : undefined;
    const foot = meta.site ? g.text(96, 664, meta.site, { size: 17, tone: "ink3" }) : undefined;
    closeAt = at;
    built.push({
      start: at, end: at + closing, g,
      update: (t) => {
        label.show(ramp(t, 0.1, 0.6));
        items.forEach(([n, l], i) => { const v = stagger(t, 0.5, 1.4, i, 0.6); n.show(v); l.show(v).shift(0, 8 * (1 - v)); });
        next?.show(ramp(t, 0.8 + 1.4 * items.length, 1.4 + 1.4 * items.length));
        foot?.show(ramp(t, 1.2, 1.8));
      },
    });
    at += closing;
  }
  const duration = at;

  // What stays through the scenes: the chapter along the bottom left, and the
  // sections the film covers along the bottom right, the current one marked.
  const rail = base.group();
  rail.line(56, 676, W - 56, 676, { stroke: "rule", sw: 1 });
  rail.text(56, 702, `${meta.label}${words.sep}${meta.title}`, { size: 15, tone: "ink3" });
  const chips: Array<{ sec: string; mark: TextMark; bar: ReturnType<Group["rect"]> }> = [];
  let x = W - 56;
  for (const sec of [...secs].reverse()) {
    const num = meta.sections[sec].num;
    const mark = rail.text(x, 702, num, { size: 15, weight: 600, tone: "ink3", anchor: "end" });
    const w = measure(num, 15) * 1.05;
    const bar = rail.rect(x - w, 672, w, 4, { fill: "ink" });
    chips.unshift({ sec, mark, bar });
    x -= w + 22;
  }

  function draw(t: number) {
    t = Math.min(duration, Math.max(0, t));
    let current: string | undefined;
    built.forEach((b, i) => {
      const last = i === built.length - 1;
      const on = t >= b.start && (t < b.end || (last && t <= b.end));
      if (!on) { b.g.hide(); return; }
      const local = t - b.start;
      const fadeIn = i === 0 ? 1 : clamp01(local / FADE_IN);
      const fadeOut = last ? 1 : clamp01((b.end - t) / FADE_OUT);
      b.g.show(Math.min(fadeIn, fadeOut));
      b.update(local);
      const scene = i >= 1 && i <= def.scenes.length ? def.scenes[i - 1] : undefined;
      current = scene?.sec;
    });
    rail.show(t >= RULES.open && t < closeAt ? 1 : 0);
    for (const c of chips) {
      const on = c.sec === current;
      c.mark.fill(on ? "ink" : "ink3");
      c.bar.show(on ? 1 : 0);
    }
  }
  draw(0);
  return { root, duration, starts, closeAt, draw };
}
