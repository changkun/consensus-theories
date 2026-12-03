// The film player on a chapter page, and the bare frame that tools/films.ts
// photographs. This is the book's part of the page script (book.config.ts,
// `client`): bookkit calls mount() once, after the figures mount.
//
// The poster is in the page from the build; pressing it loads the film's
// module and the assembler, puts the drawing in the poster's place, and plays.
// A page without a film loads nothing more.
//
// host.__film = { duration, t, seek, play, pause } for tests and debugging.
// On the frame page (assets/film-frame.html#zh/ch03), window.film = { duration,
// draw, starts, closeAt } and nothing plays by itself.

import { FILMS } from "virtual:film-registry";
import type { Assembled, FilmMeta } from "./assemble.ts";
import type { FilmDef } from "./kit.ts";
import { WORDS } from "./words.ts";

declare global {
  interface HTMLElement { __film?: { duration: number; t: number; seek(t: number): void; play(): void; pause(): void } }
  interface Window { film?: { duration: number; draw(t: number): void; starts: Assembled["starts"]; closeAt: number } }
}

const registry = FILMS as Record<string, () => Promise<{ default: FilmDef }>>;
const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

async function load(name: string, meta: FilmMeta): Promise<Assembled> {
  const [{ assemble }, mod] = await Promise.all([import("./assemble.ts"), registry[name]()]);
  return assemble(mod.default, meta);
}

function button(cls: string, label: string, icon: string): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = cls;
  b.setAttribute("aria-label", label);
  b.innerHTML = icon;
  return b;
}

const ICON = {
  play: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M5 3.5v13l11-6.5z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M5 3.5h3.5v13H5zM11.5 3.5H15v13h-3.5z" fill="currentColor"/></svg>',
  full: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M3 8V3h5M12 3h5v5M17 12v5h-5M8 17H3v-5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
};

async function open(host: HTMLElement) {
  const name = host.dataset.film!;
  const meta = JSON.parse(host.dataset.meta || "{}") as FilmMeta;
  const words = WORDS[meta.lang] ?? WORDS.zh;
  const screen = host.querySelector<HTMLElement>(".film-screen")!;
  screen.dataset.loading = words.loading;
  let film: Assembled;
  try {
    if (!registry[name]) throw new Error(`no film ${name}`);
    film = await load(name, meta);
  } catch (e) {
    delete screen.dataset.loading;
    screen.dataset.error = words.failed(String((e as Error).message));
    console.error(e);
    return;
  }
  delete screen.dataset.loading;
  screen.replaceChildren(film.root);
  host.classList.add("film-on");

  const bar = document.createElement("div");
  bar.className = "film-bar";
  const play = button("film-btn film-play", words.pause, ICON.pause);
  const seek = document.createElement("input");
  seek.type = "range"; seek.className = "film-seek"; seek.min = "0"; seek.max = String(film.duration); seek.step = "0.05"; seek.value = "0";
  seek.setAttribute("aria-label", words.seek);
  const time = document.createElement("span");
  time.className = "film-time";
  const full = button("film-btn film-full", words.fullscreen, ICON.full);
  bar.append(play, seek, time, full);
  screen.after(bar);

  let t = 0, playing = false, last = 0, raf = 0;
  const show = () => {
    film.draw(t);
    seek.value = String(t);
    time.textContent = `${clock(t)} / ${clock(film.duration)}`;
  };
  const frame = (now: number) => {
    if (!playing) return;
    t = Math.min(film.duration, t + (now - last) / 1000);
    last = now;
    show();
    if (t >= film.duration) { pause(); return; }
    raf = requestAnimationFrame(frame);
  };
  const setPlaying = (on: boolean) => {
    playing = on;
    play.innerHTML = on ? ICON.pause : ICON.play;
    play.setAttribute("aria-label", on ? words.pause : words.play);
    host.classList.toggle("film-paused", !on);
  };
  function start() {
    if (t >= film.duration) t = 0;
    setPlaying(true);
    last = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }
  function pause() { setPlaying(false); cancelAnimationFrame(raf); }
  const toggle = () => (playing ? pause() : start());

  play.addEventListener("click", toggle);
  film.root.addEventListener("click", toggle);
  seek.addEventListener("input", () => { t = Number(seek.value); show(); });
  full.addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else host.requestFullscreen?.().catch(() => {});
  });
  host.tabIndex = -1;
  host.addEventListener("keydown", (e) => {
    if (e.target instanceof HTMLInputElement && e.key !== " ") return;
    if (e.key === " " || e.key === "k") { e.preventDefault(); toggle(); }
    else if (e.key === "ArrowRight") { t = Math.min(film.duration, t + 5); show(); }
    else if (e.key === "ArrowLeft") { t = Math.max(0, t - 5); show(); }
  });
  // A film that scrolls out of view pauses.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => { for (const e of entries) if (!e.isIntersecting && playing) pause(); }, { threshold: 0.2 }).observe(host);
  }
  host.__film = { duration: film.duration, get t() { return t; }, seek: (s: number) => { t = s; show(); }, play: start, pause };
  show();
  start();
  play.focus({ preventScroll: true });
}

export function mount() {
  for (const host of document.querySelectorAll<HTMLElement>(".film[data-film]")) {
    const poster = host.querySelector<HTMLButtonElement>(".film-poster");
    poster?.addEventListener("click", () => open(host), { once: true });
  }
  // The frame page: one film in one edition, drawn on demand, for the renderer.
  const frame = document.querySelector<HTMLElement>(".film-frame");
  if (frame) {
    const key = decodeURIComponent(location.hash.slice(1)); // "zh/ch03"
    const name = key.split("/")[1] ?? "";
    const all = JSON.parse(document.getElementById("film-meta")?.textContent || "{}") as Record<string, FilmMeta>;
    if (!registry[name] || !all[key]) { frame.textContent = `no film ${key}`; return; }
    document.documentElement.lang = all[key].lang;
    load(name, all[key]).then((film) => {
      frame.replaceChildren(film.root);
      window.film = { duration: film.duration, draw: film.draw, starts: film.starts, closeAt: film.closeAt };
    });
  }
}
