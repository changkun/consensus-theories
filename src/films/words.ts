// The words the film code writes itself, per edition: the title and closing
// cards (assemble.ts), the player's controls (player.ts), and the block on the
// chapter page (registry.ts). A film's own words are in its module.

import type { Lang } from "./kit.ts";

export interface Words {
  aria: (chapter: string, title: string) => string; // the drawing's accessible name
  takeaways: string; // above the closing card's sentences
  next: (chapter: string) => string; // the closing card's line naming the next chapter
  sep: string; // between a chapter's label and its title
  kicker: (duration: string) => string; // above the question on the poster
  playFilm: (duration: string) => string; // the poster's accessible name
  play: string;
  pause: string;
  seek: string;
  fullscreen: string;
  loading: string;
  failed: (why: string) => string;
  caption: (duration: string) => string; // under the film
  download: string;
  script: string; // the transcript's summary
  takeawaysHead: string; // above the takeaways in the transcript
  spoken: (sec: number) => string; // a duration in words: "4 分 50 秒"
}

// Whole seconds, as the player's clock shows them: 296.5 s is "4 分 56 秒", like 4:56.
const parts = (sec: number) => { const t = Math.floor(sec); return [Math.floor(t / 60), t % 60] as const; };

export const WORDS: Record<Lang, Words> = {
  zh: {
    aria: (chapter, title) => `${chapter} ${title} 的视频讲解`,
    takeaways: "这一章带走的几句话",
    next: (c) => `下一章　${c}`,
    sep: "　",
    kicker: (d) => `视频讲解 · ${d}`,
    playFilm: (d) => `播放本章的视频讲解（${d}）`,
    play: "播放",
    pause: "暂停",
    seek: "播放位置",
    fullscreen: "全屏",
    loading: "载入中…",
    failed: (why) => `视频没能载入：${why}`,
    caption: (d) => `本章的视频讲解，${d}，没有声音，文字在画面左侧。`,
    download: "下载视频（MP4）",
    script: "文字稿",
    takeawaysHead: "带走的几句话：",
    spoken: (sec) => { const [m, s] = parts(sec); return !m ? `${s} 秒` : s ? `${m} 分 ${s} 秒` : `${m} 分`; },
  },
  en: {
    aria: (chapter, title) => `${chapter}, ${title}: the chapter's film`,
    takeaways: "What to take from this chapter",
    next: (c) => `Next: ${c}`,
    sep: " · ",
    kicker: (d) => `The chapter's film · ${d}`,
    playFilm: (d) => `Play the chapter's film (${d})`,
    play: "Play",
    pause: "Pause",
    seek: "Position",
    fullscreen: "Full screen",
    loading: "Loading…",
    failed: (why) => `The film did not load: ${why}`,
    caption: (d) => `The chapter's film, ${d}, without sound; its text is on the left of the picture.`,
    download: "Download the video (MP4)",
    script: "Transcript",
    takeawaysHead: "What to take from it:",
    spoken: (sec) => { const [m, s] = parts(sec); return !m ? `${s} s` : s ? `${m} min ${s} s` : `${m} min`; },
  },
};
