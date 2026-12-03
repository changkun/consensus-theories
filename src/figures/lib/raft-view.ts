// Draws states of the Raft simulation (src/sim/raft-cluster.ts) for the three
// figures of chapter 4: one row per server, with its role and term on the left
// and its log on the right, one box per entry holding the entry's term. An
// entry the server knows to be committed (its index is at most the server's
// commitIndex) is framed in seal red, the book's color for a decided value; no
// other entry is. A crashed server's row has a dashed outline in the fault
// color and a cross; only the servers cut off by a partition are faded. rf-repair steps through Figure 7 event by event, rf-fig8
// through Figure 8 step by step, and rf-cluster lets the reader drive a
// cluster tick by tick.

import { el, g, labelWidth, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { R } from "./roles.ts";
import { cross, decidedFrame, FAULT_DASH, verdict } from "./marks.ts";
import type { Ev, Frame, NodeView } from "../../sim/raft-cluster.ts";
import type { Message } from "../../sim/raft.ts";

export type Lang = "en" | "zh";

const T = {
  zh: {
    leader: "领导者", follower: "跟随者", candidate: "候选人", down: "已崩溃", term: "任期 {t}", index: "索引",
    log: "日志 {x}",
    rv: "请求投票", rvr: "投票回复", ae: "追加条目", aer: "追加回复", hb: "心跳",
    // Events.
    start: "初始状态。",
    ticks: "{s} 的时钟走了 {k} 个周期。", ticksAll: "所有时钟走了 {k} 个周期。",
    stood: "{s} 的选举超时到期：它进入任期 {t}，成为候选人，投票给自己，向其他服务器发出请求投票。",
    beat: "{s} 的心跳间隔到期，它向每个跟随者发出追加条目。",
    rvArrive: "{f} 的请求投票（任期 {t}，最后一条日志在索引 {i}、任期 {lt}）到达 {s}。",
    granted: "{s} 本任期还没有投过票，{f} 的日志至少和自己的一样新：{s} 投票给 {f}。",
    notNewer: "{f} 的日志不如自己的新，{s} 不投票。",
    votedOther: "{s} 在任期 {t} 已经投给了 {v}，不再投票。",
    staleTerm: "请求的任期 {t} 比 {s} 的任期 {u} 小，{s} 不投票。",
    voteArrive: "{f} 的回复到达 {s}：{ok}。", yes: "同意", no: "不同意",
    won: "{s} 得到 {k} 票（含自己的一票），超过半数，成为任期 {t} 的领导者，立即向所有跟随者发出追加条目。",
    aeArrive: "{f} 的{what}（前一条在索引 {pi}、任期 {pt}，带 {k} 条条目）到达 {s}。",
    aeOk: "{s} 在索引 {pi} 的条目任期相符，接受。",
    aeOkZero: "前一条是索引 0，任何日志都与之相符，{s} 接受。",
    aeTrunc: "{s} 从索引 {i} 起的条目与领导者的冲突，删去它们，换上领导者的条目。",
    aeAppend: "{s} 的日志现在到索引 {n}。",
    aeNoEntry: "{s} 在索引 {pi} 没有条目，拒绝。",
    aeWrong: "{s} 在索引 {pi} 的条目任期是 {u}，不是 {pt}，拒绝。",
    aeStale: "请求的任期 {t} 比 {s} 的任期 {u} 小，{s} 拒绝。",
    aeCommit: "{s} 的 commitIndex 随领导者推进到 {c}。",
    okArrive: "{f} 的成功回复到达 {s}：它记下 {f} 的日志与自己的一致到索引 {m}，下一次从索引 {nx} 发起。",
    failArrive: "{f} 的拒绝到达 {s}：它把 {f} 的 nextIndex 减到 {nx}，从更早的一条重发。",
    committed: "索引 {c} 处是当前任期的条目，已存在多数服务器上：{s} 把 commitIndex 推进到 {c}。",
    stepDown: "消息的任期 {t} 比 {s} 的任期大，{s} 转为任期 {t} 的跟随者。",
    staleReply: "{f} 的{what}到达 {s}，{s} 已不是任期 {t} 的领导者，不予处理。",
    lost: "{f} 发给 {s} 的{what}丢失{why}。", lostDown: "（{s} 已崩溃）", lostCut: "（两者之间网络不通）",
    dropped: "{f} 发给 {s} 的{what}丢失。", dup: "{f} 发给 {s} 的{what}被复制了一份。",
    propose: "客户端命令 {cmd} 到达 {s}，{s} 把它追加到自己日志的索引 {i}（任期 {t}），发给各跟随者。",
    proposeNo: "客户端命令 {cmd} 到达 {s}，{s} 不是领导者，不接收。",
    crash: "{s} 崩溃。",
    restart: "{s} 恢复：任期、投票和日志都在（持久状态），commitIndex 归零，它从跟随者开始。",
    partition: "网络分成 {g}，组与组之间的消息全部丢失。", heal: "网络恢复。",
    dropAll: "途中的 {k} 条消息全部丢失。",
    // Status.
    committedTo: "已提交到索引 {c}", nothingCommitted: "尚无条目提交",
    broken: "{p}被破坏",
    LC: "{s} 是任期 {t} 的领导者，日志里却没有在任期 {u} 提交的索引 {i}。",
    SMS: "{s} 在索引 {i} 应用了 {a}，此前在这个索引应用的是 {b}。",
  },
  en: {
    leader: "leader", follower: "follower", candidate: "candidate", down: "crashed", term: "term {t}", index: "index",
    log: "log {x}",
    rv: "RequestVote", rvr: "vote", ae: "AppendEntries", aer: "AppendEntries reply", hb: "heartbeat",
    start: "The start.",
    ticks: "{s}'s clock advances by {k}.", ticksAll: "Every clock advances by {k}.",
    stood: "{s}'s election timeout fires: it moves to term {t}, becomes a candidate, votes for itself and sends RequestVote to the others.",
    beat: "{s}'s heartbeat interval is up; it sends AppendEntries to every follower.",
    rvArrive: "{f}'s RequestVote (term {t}, last entry at index {i}, term {lt}) reaches {s}.",
    granted: "{s} has not voted in this term and {f}'s log is at least as up-to-date as its own: {s} votes for {f}.",
    notNewer: "{f}'s log is less up-to-date than its own; {s} does not vote for it.",
    votedOther: "{s} has already voted for {v} in term {t}.",
    staleTerm: "The request's term {t} is below {s}'s term {u}; {s} does not vote.",
    voteArrive: "{f}'s reply reaches {s}: {ok}.", yes: "granted", no: "rejected",
    won: "{s} has {k} votes, its own included, a majority: it becomes the leader of term {t} and sends AppendEntries to every follower at once.",
    aeArrive: "{f}'s {what} (previous entry at index {pi}, term {pt}; {k} {k:entry/entries} carried) reaches {s}.",
    aeOk: "{s}'s entry at index {pi} has the same term; it accepts.",
    aeOkZero: "The previous entry is index 0, which every log matches; {s} accepts.",
    aeTrunc: "{s}'s entries from index {i} on conflict with the leader's; it deletes them and takes the leader's.",
    aeAppend: "{s}'s log now ends at index {n}.",
    aeNoEntry: "{s} has no entry at index {pi}; it rejects the request.",
    aeWrong: "{s}'s entry at index {pi} is of term {u}, not {pt}; it rejects the request.",
    aeStale: "The request's term {t} is below {s}'s term {u}; {s} rejects it.",
    aeCommit: "{s}'s commitIndex follows the leader's to {c}.",
    okArrive: "{f}'s successful reply reaches {s}: it notes that {f}'s log matches its own up to index {m}, and will send from index {nx} next.",
    failArrive: "{f}'s rejection reaches {s}: it lowers {f}'s nextIndex to {nx} and resends from one entry earlier.",
    committed: "The entry at index {c} is of the current term and stored on a majority: {s} moves its commitIndex to {c}.",
    stepDown: "The message's term {t} is above {s}'s, so {s} becomes a follower in term {t}.",
    staleReply: "{f}'s {what} reaches {s}, which no longer leads term {t} and does nothing with it.",
    lost: "{f}'s {what} to {s} is lost{why}.", lostDown: " ({s} has crashed)", lostCut: " (the network separates them)",
    dropped: "{f}'s {what} to {s} is lost.", dup: "{f}'s {what} to {s} is duplicated.",
    propose: "A client command {cmd} reaches {s}, which appends it to its log at index {i} (term {t}) and sends it to the followers.",
    proposeNo: "A client command {cmd} reaches {s}, which is not a leader and turns it away.",
    crash: "{s} crashes.",
    restart: "{s} recovers: its term, vote and log survive (persistent state), its commitIndex is back to 0, and it starts as a follower.",
    partition: "The network splits into {g}; messages between the groups are lost.", heal: "The network heals.",
    dropAll: "Every message in flight is lost ({k} in all).",
    committedTo: "committed up to index {c}", nothingCommitted: "nothing committed yet",
    broken: "{p} broken",
    LC: "{s} leads term {t} but lacks the entry at index {i} committed in term {u}.",
    SMS: "{s} applied {a} at index {i}, where {b} was applied before.",
  },
} as const;

// {k} substitutes; {k:one/many} picks the form that follows the count k, as the engine's tpl does.
export const fill = (s: string, v: Record<string, string | number | null | undefined>) =>
  s.replace(/\{(\w+)(?::([^}/]*)\/([^}]*))?\}/g, (_, k, one, many) => (one !== undefined ? (Number(v[k]) === 1 ? one : many) : String(v[k] ?? "")));
export const L = (lang: Lang) => T[lang];
const S = (id: number) => `S${id}`;
const PROP = {
  zh: { "Election Safety": "选举安全性", "Leader Append-Only": "领导者只追加", "Log Matching": "日志匹配", "Leader Completeness": "领导者完整性", "State Machine Safety": "状态机安全性", persistence: "持久状态" },
  en: { "Election Safety": "Election Safety", "Leader Append-Only": "Leader Append-Only", "Log Matching": "Log Matching", "Leader Completeness": "Leader Completeness", "State Machine Safety": "State Machine Safety", persistence: "persistence" },
} as const;

export function roleText(n: NodeView, lang: Lang): string {
  const t = T[lang];
  return n.down ? t.down : t[n.role];
}

// ---- What an event did ----

function msgName(m: Message, lang: Lang): string {
  const t = T[lang];
  if (m.kind === "RequestVote") return t.rv;
  if (m.kind === "RequestVoteReply") return t.rvr;
  if (m.kind === "AppendEntries") return m.entries.length ? t.ae : t.hb;
  return t.aer;
}

// One to three sentences on what the event from `prev` to `cur` did. Read
// from the two states, never from the protocol's code, so the text says what a
// reader can check in the figure.
export function eventText(ev: Ev | null, prev: Frame | null, cur: Frame, lang: Lang): string {
  const t = T[lang];
  if (!ev || !prev) return t.start;
  const before = (id: number) => prev.nodes[id - 1], after = (id: number) => cur.nodes[id - 1];
  const out: string[] = [];
  const stepDown = (id: number) => {
    if (before(id).role !== "follower" && after(id).role === "follower" && !after(id).down) out.push(fill(t.stepDown, { s: S(id), t: after(id).term }));
  };
  switch (ev.t) {
    case "deliver": {
      const m = ev.m, s = S(m.to), f = S(m.from), b = before(m.to), a = after(m.to);
      if (m.kind === "RequestVote") {
        out.push(fill(t.rvArrive, { f, s, t: m.term, i: m.lastLogIndex, lt: m.lastLogTerm }));
        stepDown(m.to);
        if (m.term < b.term) out.push(fill(t.staleTerm, { s, t: m.term, u: b.term }));
        else if (a.votedFor === m.from) out.push(fill(t.granted, { s, f }));
        else if (a.votedFor !== 0) out.push(fill(t.votedOther, { s, t: a.term, v: S(a.votedFor) }));
        else out.push(fill(t.notNewer, { s, f }));
      } else if (m.kind === "RequestVoteReply") {
        out.push(fill(t.voteArrive, { f, s, ok: m.voteGranted ? t.yes : t.no }));
        if (b.role === "candidate" && a.role === "leader") out.push(fill(t.won, { s, t: a.term, k: b.votes.length + 1 }));
        stepDown(m.to);
      } else if (m.kind === "AppendEntries") {
        out.push(fill(t.aeArrive, { f, s, what: msgName(m, lang), pi: m.prevLogIndex, pt: m.prevLogTerm, k: m.entries.length }));
        stepDown(m.to);
        if (m.term < b.term) out.push(fill(t.aeStale, { s, t: m.term, u: b.term }));
        else {
          const reply = cur.net.findLast((x) => x.kind === "AppendEntriesReply" && x.from === m.to && x.to === m.from);
          if (reply && reply.success) {
            out.push(fill(m.prevLogIndex === 0 ? t.aeOkZero : t.aeOk, { s, pi: m.prevLogIndex }));
            let d = 0;
            while (d < b.log.length && d < a.log.length && b.log[d].term === a.log[d].term && b.log[d].cmd === a.log[d].cmd) d++;
            if (d < b.log.length) out.push(fill(t.aeTrunc, { s, i: d + 1 }));
            if (a.log.length !== b.log.length || d < b.log.length) out.push(fill(t.aeAppend, { s, n: a.log.length }));
          } else if (m.prevLogIndex > b.log.length) out.push(fill(t.aeNoEntry, { s, pi: m.prevLogIndex }));
          else out.push(fill(t.aeWrong, { s, pi: m.prevLogIndex, u: b.log[m.prevLogIndex - 1].term, pt: m.prevLogTerm }));
          if (a.commitIndex > b.commitIndex) out.push(fill(t.aeCommit, { s, c: a.commitIndex }));
        }
      } else {
        stepDown(m.to);
        if (a.role === "leader" && a.term === m.term) {
          if (m.success) out.push(fill(t.okArrive, { f, s, m: a.matchIndex[m.from], nx: a.nextIndex[m.from] }));
          else out.push(fill(t.failArrive, { f, s, nx: a.nextIndex[m.from] }));
          if (a.commitIndex > b.commitIndex) out.push(fill(t.committed, { s, c: a.commitIndex }));
        } else out.push(fill(t.staleReply, { f, s, what: msgName(m, lang), t: m.term }));
      }
      break;
    }
    case "lost": {
      const m = ev.m;
      const why = cur.nodes[m.to - 1].down ? fill(t.lostDown, { s: S(m.to) }) : fill(t.lostCut, {});
      out.push(fill(t.lost, { f: S(m.from), s: S(m.to), what: msgName(m, lang), why }));
      break;
    }
    case "drop": out.push(fill(t.dropped, { f: S(ev.m.from), s: S(ev.m.to), what: msgName(ev.m, lang) })); break;
    case "dup": out.push(fill(t.dup, { f: S(ev.m.from), s: S(ev.m.to), what: msgName(ev.m, lang) })); break;
    case "tick": out.push(tickText([ev.id], 1, prev, cur, lang)); break;
    case "tickAll": out.push(tickText(ev.ids, 1, prev, cur, lang)); break;
    case "propose": {
      const a = after(ev.id);
      out.push(ev.ok ? fill(t.propose, { cmd: ev.cmd, s: S(ev.id), i: a.log.length, t: a.term }) : fill(t.proposeNo, { cmd: ev.cmd, s: S(ev.id) }));
      break;
    }
    case "crash": out.push(fill(t.crash, { s: S(ev.id) })); break;
    case "restart": case "forget": case "recover": out.push(fill(t.restart, { s: S(ev.id) })); break;
    case "partition": out.push(fill(t.partition, { g: ev.groups.map((gr) => `{${gr.map(S).join(lang === "zh" ? "、" : ", ")}}`).join(lang === "zh" ? " 和 " : " and ") })); break;
    case "heal": out.push(t.heal); break;
    case "dropAll": out.push(fill(t.dropAll, { k: ev.count })); break;
  }
  return out.join(lang === "zh" ? "" : " ");
}

// What k ticks of the given clocks did: an election, a heartbeat, or nothing.
export function tickText(ids: number[], k: number, prev: Frame, cur: Frame, lang: Lang): string {
  const t = T[lang];
  const out = [ids.length === 1 ? fill(t.ticks, { s: S(ids[0]), k }) : fill(t.ticksAll, { k })];
  for (const id of ids) {
    const b = prev.nodes[id - 1], a = cur.nodes[id - 1];
    if (a.role === "candidate" && a.term > b.term) out.push(fill(t.stood, { s: S(id), t: a.term }));
    else if (a.role === "leader" && cur.net.some((m) => m.from === id && m.kind === "AppendEntries") && !prev.net.some((m) => m.from === id && m.kind === "AppendEntries")) out.push(fill(t.beat, { s: S(id) }));
  }
  return out.join(lang === "zh" ? "" : " ");
}

// ---- What a group of events changed, server by server ----

const D = {
  zh: { crash: "崩溃", restart: "恢复", leader: "成为任期 {t} 的领导者", candidate: "成为任期 {t} 的候选人", follower: "回到跟随者，任期 {t}",
    replace: "从索引 {i} 起的条目换成任期 {ts} 的", append: "在索引 {i} 追加任期 {ts} 的条目", cut: "删去索引 {i} 起的条目",
    commit: "把 commitIndex 推进到 {c}", none: "各服务器的状态没有变化。", and: "、", sep: "；", end: "。" },
  en: { crash: "crashes", restart: "recovers", leader: "becomes the leader of term {t}", candidate: "becomes a candidate in term {t}", follower: "becomes a follower in term {t}",
    replace: "replaces its {o:entry at/entries from} index {i} with {k:an entry/entries} of {ts}", append: "appends {k:an entry/entries} of {ts} at index {i}", cut: "deletes its {o:entry at/entries from} index {i}",
    commit: "moves its commitIndex to {c}", none: "No server's state changed.", and: ", ", sep: "; ", end: "." },
} as const;

// English needs the plural verb when several servers did the same thing
// ("S2 and S3 replace their entries"); Chinese has one form for both.
const D_EN_PLURAL: Partial<Record<keyof typeof D.en, string>> = {
  crash: "crash", restart: "recover", candidate: "become candidates in term {t}", follower: "become followers in term {t}",
  replace: "replace their {o:entry at/entries from} index {i} with {k:an entry/entries} of {ts}", append: "append {k:an entry/entries} of {ts} at index {i}",
  cut: "delete their {o:entry at/entries from} index {i}", commit: "move their commitIndex to {c}",
};
const namesEn = (ids: number[]) => {
  const s = ids.map((id) => `S${id}`);
  return s.length < 3 ? s.join(" and ") : `${s.slice(0, -1).join(", ")}, and ${s[s.length - 1]}`;
};

export function diffText(prev: NodeView[], cur: NodeView[], lang: Lang): string {
  const d = D[lang];
  type Key = keyof typeof D.en;
  const groups = new Map<string, { plural: string; ids: number[] }>();
  const add = (key: Key, v: Record<string, string | number>, id: number) => {
    const s = fill(d[key], v);
    const plural = lang === "en" && D_EN_PLURAL[key] ? fill(D_EN_PLURAL[key]!, v) : s;
    const gr = groups.get(s) ?? { plural, ids: [] };
    gr.ids.push(id);
    groups.set(s, gr);
  };
  cur.forEach((a, k) => {
    const b = prev[k];
    if (a.down !== b.down) add(a.down ? "crash" : "restart", {}, a.id);
    if (!a.down && (a.role !== b.role || a.term !== b.term) && (a.role !== "follower" || b.role !== "follower")) add(a.role, { t: a.term }, a.id);
    let i = 0;
    while (i < b.log.length && i < a.log.length && b.log[i].term === a.log[i].term && b.log[i].cmd === a.log[i].cmd) i++;
    const terms = a.log.slice(i).map((e) => e.term).filter((t, j, xs) => xs.indexOf(t) === j);
    const ts = lang === "en"
      ? (terms.length === 1 ? `term ${terms[0]}` : `terms ${terms.slice(0, -1).join(", ")}${terms.length > 2 ? "," : ""} and ${terms[terms.length - 1]}`)
      : terms.join(d.and);
    // o entries are removed and k written from index i + 1 on.
    const o = b.log.length - i, k2 = a.log.length - i;
    if (i < b.log.length) add(i < a.log.length ? "replace" : "cut", { i: i + 1, ts, o, k: k2 }, a.id);
    else if (i < a.log.length) add("append", { i: i + 1, ts, k: k2 }, a.id);
    if (!a.down && a.commitIndex > b.commitIndex) add("commit", { c: a.commitIndex }, a.id);
  });
  if (!groups.size) return d.none;
  const parts = [...groups].map(([s, gr]) =>
    lang === "en" ? `${namesEn(gr.ids)} ${gr.ids.length > 1 ? gr.plural : s}` : `${gr.ids.map((id) => `S${id}`).join(d.and)} ${s}`);
  return parts.join(d.sep) + d.end;
}

// ---- Status: what is committed, and whether a property of Figure 3 broke ----

export function violationText(v: string, lang: Lang): string {
  const t = T[lang];
  const prop = v.slice(0, v.indexOf(":")) as keyof typeof PROP.en;
  const name = PROP[lang][prop] ?? prop;
  let m = v.match(/^Leader Completeness: S(\d+), leader in term (\d+), lacks the entry at index (\d+) committed in term (\d+)/);
  if (m) return `${fill(t.broken, { p: name })}${lang === "zh" ? "：" : ": "}${fill(t.LC, { s: `S${m[1]}`, t: m[2], i: m[3], u: m[4] })}`;
  m = v.match(/^State Machine Safety: S(\d+) applied "([^"]*)" \(term \d+\) at index (\d+), where "([^"]*)"/);
  if (m) return `${fill(t.broken, { p: name })}${lang === "zh" ? "：" : ": "}${fill(t.SMS, { s: `S${m[1]}`, a: m[2], i: m[3], b: m[4] })}`;
  return lang === "zh" ? `${fill(t.broken, { p: name })}。` : v;
}

// The highest index committed by any leader so far, from the checker's record.
export const committedTo = (f: Frame) => f.committed.length;

export function statusText(f: Frame, lang: Lang): string {
  const t = T[lang];
  if (f.violations.length) return fill(t.broken, { p: PROP[lang][f.violations[0].slice(0, f.violations[0].indexOf(":")) as keyof typeof PROP.en] ?? "" });
  const c = committedTo(f);
  return c ? fill(t.committedTo, { c }) : t.nothingCommitted;
}

// ---- Drawing ----

export interface LogOpts {
  x: number; // left edge
  y: number; // top edge
  w: number; // width available
  lang: Lang;
  cols: number; // log indices shown: first .. first+cols-1
  first?: number; // the first index shown, 1 unless the logs are long
  names?: string[]; // a second label per server ("a" for log (a) of Figure 7), by id
  next?: boolean; // mark each follower's nextIndex as the leader holds it
  active?: Set<number>; // servers the last event touched: outlined
  hit?: boolean; // rows are click targets "s<id>" (rf-cluster)
  dim?: Set<number>; // servers on the minority side of a partition, by id
  prev?: NodeView[]; // the state before: entries that differ from it are outlined in the mark color
}

// Rows of servers with their logs. Returns the markup and the height used.
export function drawLogs(nodes: NodeView[], o: LogOpts): { svg: string; h: number } {
  const t = T[o.lang];
  const narrow = o.w < 480;
  // The English role line ("candidate · term 12") is longer than the Chinese one.
  const labelW = narrow ? (o.lang === "en" ? 114 : 92) : o.names ? 196 : 150;
  const box = Math.min(34, Math.floor((o.w - labelW - 4) / o.cols));
  const rowH = narrow ? 36 : 30, bh = 20;
  const leader = nodes.find((n) => n.role === "leader" && !n.down && nodes.every((m) => m.down || m.role !== "leader" || m.term <= n.term));
  const parts: string[] = [];
  const first = o.first ?? 1;
  // The header: index numbers.
  const hy = o.y + 11;
  parts.push(text(o.x, hy, t.index, { "font-size": TYPE.small, fill: C.ink3 }));
  for (let i = 1; i <= o.cols; i++) parts.push(text(o.x + labelW + (i - 0.5) * box, hy, first + i - 1, { "font-size": TYPE.small, fill: C.ink3, "text-anchor": "middle", class: "fig-t-num" }));
  const top = o.y + 18;
  nodes.forEach((n, k) => {
    const y = top + k * rowH;
    const by = y + (rowH - bh) / 2;
    const row: string[] = [];
    const isLeader = !n.down && n.role === "leader";
    const name = o.names?.[n.id] ? ` · ${fill(t.log, { x: o.names[n.id] })}` : "";
    const roleLine = `${roleText(n, o.lang)} · ${fill(t.term, { t: n.term })}`;
    if (narrow) {
      row.push(text(o.x, y + 14, `S${n.id}`, { "font-size": TYPE.label, class: "fig-t-strong", fill: C.ink }));
      if (name) row.push(text(o.x + 24, y + 14, name.slice(3), { "font-size": TYPE.small, fill: C.ink3 }));
      row.push(text(o.x, y + 29, roleLine, { "font-size": TYPE.small, fill: n.down ? R.fault : isLeader ? C.ink : C.ink2, class: isLeader ? "fig-t-strong" : undefined }));
    } else {
      row.push(text(o.x, y + 19, `S${n.id}`, { "font-size": TYPE.label, class: "fig-t-strong", fill: C.ink }));
      row.push(text(o.x + 26, y + 19, roleLine, { "font-size": TYPE.small, fill: n.down ? R.fault : isLeader ? C.ink : C.ink2, class: isLeader ? "fig-t-strong" : undefined }));
      if (name) row.push(text(o.x + 26 + labelWidth(roleLine, 6.2, 11) + 2, y + 19, name.slice(1), { "font-size": TYPE.small, fill: C.ink3 }));
    }
    const lx = o.x + labelW;
    for (let c = 1; c <= o.cols; c++) {
      const i = first + c - 1;
      const e = n.log[i - 1];
      const x = lx + (c - 1) * box + 1;
      if (!e) {
        row.push(el("rect", { x, y: by, width: box - 2, height: bh, rx: 3, fill: "none", stroke: C.grid, "stroke-width": 0.8 }));
        continue;
      }
      const done = i <= n.commitIndex;
      const was = o.prev?.[n.id - 1]?.log[i - 1];
      const fresh = o.prev !== undefined && (!was || was.term !== e.term || was.cmd !== e.cmd);
      row.push(done ? decidedFrame(x, by, box - 2, bh, 3, 1.5) : el("rect", { x, y: by, width: box - 2, height: bh, rx: 3, fill: C.panel, stroke: C.ink3, "stroke-width": 0.9 }));
      if (fresh) row.push(el("rect", { x: x - 1.5, y: by - 1.5, width: box + 1, height: bh + 3, rx: 4, fill: "none", stroke: R.mark, "stroke-width": 1.6 }));
      row.push(text(x + (box - 2) / 2, by + 14, e.term, { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink, class: done ? "fig-t-num fig-t-strong" : "fig-t-num" }));
    }
    // The leader's nextIndex for this follower: a caret under the box it will send next.
    if (o.next && leader && n.id !== leader.id) {
      const nx = leader.nextIndex[n.id] - first + 1;
      if (nx >= 1 && nx <= o.cols) {
        const cx = lx + (nx - 0.5) * box, cy = by + bh + 1;
        row.push(el("path", { d: `M${cx},${cy}l-4,5h8z`, fill: C.ink }));
      }
    }
    // Fading means cut off by a partition, and nothing else.
    const fade = !n.down && o.dim?.has(n.id);
    const outline = o.active?.has(n.id);
    parts.push(g({ ...(o.hit ? { "data-fig-hit": `s${n.id}` } : {}), opacity: fade ? 0.55 : undefined },
      o.hit && el("rect", { x: o.x - 4, y: y + 1, width: o.w + 2, height: rowH - 2, rx: 5, fill: "transparent" }),
      ...row,
      // Narrow rows put the role on a second line that reaches the boxes, so the cross goes on the first.
      n.down && (narrow ? cross(o.x + labelW - 10, y + 10, 4.5) : cross(o.x + labelW - 14, y + rowH / 2, 4.5)),
    ));
    if (outline || n.down) {
      parts.push(el("rect", { x: o.x - 4, y: y + 1, width: o.w + 2, height: rowH - 2, rx: 5, fill: "none", stroke: n.down ? R.fault : C.ink, "stroke-width": outline ? 1.5 : 1, "stroke-dasharray": n.down ? FAULT_DASH : undefined }));
    }
  });
  return { svg: parts.join(""), h: 18 + nodes.length * rowH };
}

// A pill with the status in ink: how far entries are committed (the entries
// themselves carry the seal red), or the broken property (a dashed fault
// outline with a cross).
export function banner(f: Frame, x: number, y: number, maxW: number, lang: Lang): string {
  const broken = f.violations.length > 0, some = committedTo(f) > 0;
  return verdict(x, y, maxW, statusText(f, lang), {}, broken, !broken && !some);
}

// Wrapped lines of text from y on; returns the markup and the height used.
export function para(s: string, x: number, y: number, w: number, minLines = 0, size = 12): { svg: string; h: number } {
  const lines = wrapText(s, w, size);
  return { svg: lines.map((ln, i) => text(x, y + i * 18, ln, { "font-size": size, fill: C.ink })).join(""), h: Math.max(lines.length, minLines) * 18 };
}
