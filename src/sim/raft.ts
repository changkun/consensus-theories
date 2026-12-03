// Raft as a deterministic state machine, for the figures of the chapter on
// Multi-Paxos and Raft and for its tests. It is a port of the book's Go code
// (code/raft/raft.go and message.go), rule for rule and in the same order, so
// that a scripted run gives the same sequence of messages and states in both:
// the tests compare the TypeScript runs with traces of the Go runs
// (test/fixtures/raft/). The comments name the rule of Figure 2 of Ongaro and
// Ousterhout, "In Search of an Understandable Consensus Algorithm (Extended
// Version)", 2014, that the code below them carries out; raft.go explains each
// choice at greater length.
//
// A Node draws nothing from a clock and has no I/O. Its caller hands it one
// event at a time (step for a message, tick for one unit of time, propose for
// a client command) and collects the messages it produced with messages().
// The only randomness, the election timeout, comes from the `rand` function in
// its Config, so a run is reproducible. Nothing here draws.

export interface Entry {
  term: number; // the term in which a leader received the command
  cmd: string; // "key=value"
}

export type Kind = "RequestVote" | "RequestVoteReply" | "AppendEntries" | "AppendEntriesReply";

// One struct for the four kinds of message, as in message.go: each kind uses
// the fields listed in the comment and leaves the rest zero.
export interface Message {
  kind: Kind;
  from: number;
  to: number;
  term: number; // the sender's currentTerm
  lastLogIndex: number; // RequestVote
  lastLogTerm: number; // RequestVote
  voteGranted: boolean; // RequestVoteReply
  prevLogIndex: number; // AppendEntries; echoed in the reply
  prevLogTerm: number; // AppendEntries
  entries: Entry[]; // AppendEntries; empty for a heartbeat
  leaderCommit: number; // AppendEntries
  success: boolean; // AppendEntriesReply
  matchIndex: number; // AppendEntriesReply, on success
}

export type Role = "follower" | "candidate" | "leader";

// The two rules of §5.4 that make the leader-based log safe. A figure or a
// test may switch either off to show what it prevents.
export interface Rules {
  electionRestriction: boolean; // §5.4.1: vote only for a candidate whose log is at least as up-to-date
  currentTermCommit: boolean; // §5.4.2: count replicas only for an entry of the leader's current term
}
export const SAFE: Rules = { electionRestriction: true, currentTermCommit: true };
export const NO_COMMIT_RULE: Rules = { electionRestriction: true, currentTermCommit: false };
export const NO_ELECTION_RULE: Rules = { electionRestriction: false, currentTermCommit: true };

export interface Config {
  id: number; // 1..n
  n: number; // servers in the cluster
  electionTimeout: number; // the shortest timeout in ticks; each is drawn from [T, 2T)
  heartbeatInterval: number; // ticks between a leader's heartbeats
  rand: (n: number) => number; // an integer in [0, n)
}

function message(kind: Kind, to: number, term: number): Message {
  return { kind, from: 0, to, term, lastLogIndex: 0, lastLogTerm: 0, voteGranted: false, prevLogIndex: 0, prevLogTerm: 0, entries: [], leaderCommit: 0, success: false, matchIndex: 0 };
}

export class Node {
  readonly cfg: Config;
  rules: Rules = { ...SAFE };

  // Persistent state (Figure 2): survives restart.
  currentTerm = 0;
  votedFor = 0;
  log: Entry[] = []; // log[i-1] holds the entry at index i

  // Volatile state: lost on restart.
  role: Role = "follower";
  commitIndex = 0;
  lastApplied = 0;
  kv: Record<string, string> = {};
  nextIndex: number[] = [];
  matchIndex: number[] = [];
  votes: boolean[] = [];
  electionElapsed = 0;
  electionTimeout = 0;
  heartbeatElapsed = 0;
  msgs: Message[] = [];

  constructor(cfg: Config) {
    if (cfg.n < 2 || cfg.id < 1 || cfg.id > cfg.n || cfg.heartbeatInterval < 1 || cfg.electionTimeout <= cfg.heartbeatInterval) {
      throw new Error("raft: invalid Config");
    }
    this.cfg = cfg;
    this.restart();
  }

  // A crash followed by a recovery: keep the persistent state, lose the rest.
  restart() {
    this.role = "follower";
    this.commitIndex = 0;
    this.lastApplied = 0;
    this.kv = {};
    this.nextIndex = [];
    this.matchIndex = [];
    this.votes = [];
    this.electionElapsed = 0;
    this.electionTimeout = 0;
    this.heartbeatElapsed = 0;
    this.msgs = [];
    this.resetElectionTimer();
  }

  tick() {
    if (this.role === "leader") {
      // Leaders: send heartbeats during idle periods.
      this.heartbeatElapsed++;
      if (this.heartbeatElapsed >= this.cfg.heartbeatInterval) {
        this.heartbeatElapsed = 0;
        this.broadcastAppendEntries();
      }
      return;
    }
    // Followers and candidates: if the election timeout elapses, start an election.
    this.electionElapsed++;
    if (this.electionElapsed >= this.electionTimeout) this.startElection();
  }

  propose(cmd: string): boolean {
    if (this.role !== "leader") return false;
    // Leaders: append the client's command to the local log.
    this.log.push({ term: this.currentTerm, cmd });
    this.broadcastAppendEntries();
    return true;
  }

  step(m: Message) {
    // All servers: a term T > currentTerm makes this server a follower in T.
    if (m.term > this.currentTerm) this.becomeFollower(m.term);
    if (m.kind === "RequestVote") this.handleRequestVote(m);
    else if (m.kind === "RequestVoteReply") this.handleRequestVoteReply(m);
    else if (m.kind === "AppendEntries") this.handleAppendEntries(m);
    else this.handleAppendEntriesReply(m);
    this.applyCommitted();
  }

  messages(): Message[] {
    const out = this.msgs;
    this.msgs = [];
    return out;
  }

  get(key: string): string | undefined {
    return this.kv[key];
  }

  // ---- Leader election (§5.2, §5.4.1) ----

  private startElection() {
    // Candidates: increment currentTerm, vote for self, reset the election
    // timer, and send RequestVote to all other servers.
    this.role = "candidate";
    this.currentTerm++;
    this.votedFor = this.cfg.id;
    this.votes = new Array(this.cfg.n + 1).fill(false);
    this.votes[this.cfg.id] = true;
    this.resetElectionTimer();
    for (let id = 1; id <= this.cfg.n; id++) {
      if (id !== this.cfg.id) {
        const m = message("RequestVote", id, this.currentTerm);
        m.lastLogIndex = this.lastLogIndex();
        m.lastLogTerm = this.termAt(this.lastLogIndex());
        this.send(m);
      }
    }
  }

  private handleRequestVote(m: Message) {
    const reply = message("RequestVoteReply", m.from, this.currentTerm);
    // Receiver, step 1: reply false if term < currentTerm.
    if (m.term < this.currentTerm) { this.send(reply); return; }
    // Step 2: grant the vote if votedFor is null or the candidate, and the
    // candidate's log is at least as up-to-date as this one.
    if ((this.votedFor === 0 || this.votedFor === m.from) &&
        (this.candidateUpToDate(m.lastLogIndex, m.lastLogTerm) || !this.rules.electionRestriction)) {
      this.votedFor = m.from;
      this.resetElectionTimer(); // granting a vote resets the timer; refusing one does not
      reply.voteGranted = true;
    }
    this.send(reply);
  }

  // The election restriction of §5.4.1: a later last term wins; with the same
  // last term, the longer log.
  candidateUpToDate(lastIndex: number, lastTerm: number): boolean {
    const myLastTerm = this.termAt(this.lastLogIndex());
    if (lastTerm !== myLastTerm) return lastTerm > myLastTerm;
    return lastIndex >= this.lastLogIndex();
  }

  private handleRequestVoteReply(m: Message) {
    if (this.role !== "candidate" || m.term !== this.currentTerm || !m.voteGranted) return;
    this.votes[m.from] = true; // who voted, not how many replies: a reply may arrive twice
    this.countVotes();
  }

  private countVotes() {
    const granted = this.votes.filter(Boolean).length;
    // Candidates: votes from a majority of servers make a leader.
    if (granted > Math.floor(this.cfg.n / 2)) this.becomeLeader();
  }

  private becomeLeader() {
    this.role = "leader";
    this.nextIndex = new Array(this.cfg.n + 1).fill(this.lastLogIndex() + 1);
    this.matchIndex = new Array(this.cfg.n + 1).fill(0);
    // Leaders: upon election, send initial empty AppendEntries (heartbeat).
    this.heartbeatElapsed = 0;
    this.broadcastAppendEntries();
  }

  private becomeFollower(term: number) {
    this.currentTerm = term;
    this.votedFor = 0;
    this.role = "follower";
  }

  private resetElectionTimer() {
    this.electionElapsed = 0;
    this.electionTimeout = this.cfg.electionTimeout + this.cfg.rand(this.cfg.electionTimeout);
  }

  // ---- Log replication (§5.3, §5.4.2) ----

  private broadcastAppendEntries() {
    for (let id = 1; id <= this.cfg.n; id++) if (id !== this.cfg.id) this.sendAppendEntries(id);
  }

  private sendAppendEntries(to: number) {
    // Leaders: send AppendEntries with the log entries starting at nextIndex.
    const prev = this.nextIndex[to] - 1;
    const m = message("AppendEntries", to, this.currentTerm);
    m.prevLogIndex = prev;
    m.prevLogTerm = this.termAt(prev);
    m.entries = this.log.slice(prev).map((e) => ({ ...e }));
    m.leaderCommit = this.commitIndex;
    this.send(m);
  }

  private handleAppendEntries(m: Message) {
    const reply = message("AppendEntriesReply", m.from, this.currentTerm);
    reply.prevLogIndex = m.prevLogIndex;
    // Receiver, step 1: reply false if term < currentTerm.
    if (m.term < this.currentTerm) { this.send(reply); return; }
    // From the leader of the current term: a candidate becomes a follower, and
    // the election timer is reset even if the check below fails.
    this.role = "follower";
    this.resetElectionTimer();
    // Step 2: the consistency check.
    if (m.prevLogIndex > this.lastLogIndex() || this.termAt(m.prevLogIndex) !== m.prevLogTerm) {
      this.send(reply);
      return;
    }
    // Steps 3 and 4: delete a conflicting entry and all that follow it, then
    // append the new entries not already in the log. Only a conflict deletes.
    for (let i = 0; i < m.entries.length; i++) {
      const index = m.prevLogIndex + 1 + i;
      if (index <= this.lastLogIndex()) {
        if (this.termAt(index) === m.entries[i].term) continue;
        this.log = this.log.slice(0, index - 1); // step 3
      }
      this.log.push(...m.entries.slice(i).map((e) => ({ ...e }))); // step 4
      break;
    }
    // Step 5: commitIndex = min(leaderCommit, index of last new entry).
    const lastNew = m.prevLogIndex + m.entries.length;
    if (m.leaderCommit > this.commitIndex) this.commitIndex = Math.min(m.leaderCommit, lastNew);
    reply.success = true;
    reply.matchIndex = lastNew;
    this.send(reply);
  }

  private handleAppendEntriesReply(m: Message) {
    if (this.role !== "leader" || m.term !== this.currentTerm) return;
    const id = m.from;
    if (m.success) {
      // Leaders: on success update nextIndex and matchIndex; matchIndex never moves back.
      if (m.matchIndex > this.matchIndex[id]) {
        this.matchIndex[id] = m.matchIndex;
        this.nextIndex[id] = m.matchIndex + 1;
      }
      this.advanceCommitIndex();
      return;
    }
    // Leaders: on a rejection of the latest probe, decrement nextIndex and retry.
    if (m.prevLogIndex === this.nextIndex[id] - 1 && m.prevLogIndex > this.matchIndex[id]) {
      this.nextIndex[id]--;
      this.sendAppendEntries(id);
    }
  }

  private advanceCommitIndex() {
    // Leaders: commit N if N > commitIndex, a majority has matchIndex >= N,
    // and log[N].term == currentTerm (§5.4.2: only an entry of the current
    // term is committed by counting replicas).
    for (let N = this.lastLogIndex(); N > this.commitIndex; N--) {
      if (this.rules.currentTermCommit && this.termAt(N) !== this.currentTerm) continue;
      let replicas = 1;
      for (let id = 1; id <= this.cfg.n; id++) if (id !== this.cfg.id && this.matchIndex[id] >= N) replicas++;
      if (replicas > Math.floor(this.cfg.n / 2)) { this.commitIndex = N; return; }
    }
  }

  // All servers: apply committed entries one by one, in log order.
  private applyCommitted() {
    while (this.lastApplied < this.commitIndex) {
      this.lastApplied++;
      const cmd = this.log[this.lastApplied - 1].cmd;
      const at = cmd.indexOf("=");
      if (at < 0) this.kv[cmd] = "";
      else this.kv[cmd.slice(0, at)] = cmd.slice(at + 1);
    }
  }

  // ---- Helpers ----

  private send(m: Message) {
    m.from = this.cfg.id;
    this.msgs.push(m);
  }

  lastLogIndex(): number { return this.log.length; }

  // The term of the entry at index i, and 0 for index 0, the empty prefix.
  termAt(i: number): number { return i === 0 ? 0 : this.log[i - 1].term; }
}
