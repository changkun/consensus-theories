// Package raft is a minimal implementation of the Raft consensus algorithm,
// written to be read beside the chapter on Raft of the book Consensus
// Theories. It follows Figure 2 and sections 5.1 to 5.4 of Ongaro and
// Ousterhout, "In Search of an Understandable Consensus Algorithm (Extended
// Version)", 2014; comments of the form "Followers: ..." or "AppendEntries
// receiver, step 3" name the rule of Figure 2 that the code below them carries
// out.
//
// A Node is a deterministic state machine. It has no goroutines, no timers,
// and no I/O. Its caller hands it one event at a time: Step for a message that
// arrived, Tick for one unit of time, Propose for a client command. After each
// event the caller collects the messages the node wants to send with Messages
// and delivers them however it likes: late, out of order, twice, or not at all.
// Time is counted in ticks, and the only randomness, the election timeout,
// comes from the source in Config, so a run is reproducible from a seed. The
// persistent state of Figure 2 (currentTerm, votedFor, log) is kept apart from
// the volatile state, and Restart, which models a crash followed by a
// recovery, keeps only the persistent part. A crash can only fall between two
// events, so whatever an event changes in the persistent state is "on stable
// storage" before any message the event produced leaves the node, as Figure 2
// requires. The state machine is a small key-value map, and a command is a
// string "key=value".
//
// Left out on purpose: log compaction and snapshots (§7), cluster membership
// changes (§6), client sessions and exactly-once semantics, read-only queries
// and their optimizations (§8), batching and pipelining of AppendEntries, and
// writing the persistent state to a disk.
package raft

import "strings"

// Node is one Raft server.
type Node struct {
	cfg   Config
	rules rules

	persistent // survives Restart
	volatile   // lost on Restart
}

// persistent is the "persistent state on all servers" of Figure 2.
type persistent struct {
	currentTerm int     // the latest term this server has seen
	votedFor    int     // the candidate that received this server's vote in currentTerm, or 0
	log         []Entry // log[i-1] holds the entry at index i: in the paper the first index is 1
}

// volatile is everything a crash loses.
type volatile struct {
	role        Role
	commitIndex int               // index of the highest entry known to be committed
	lastApplied int               // index of the highest entry applied to the state machine
	kv          map[string]string // the state machine

	// Leaders only, reinitialized after each election. Indexed by server id.
	nextIndex  []int // the index of the next entry to send to each server
	matchIndex []int // the highest index known to be replicated on each server

	votes []bool // candidates only: votes[id] says whether server id granted its vote

	electionElapsed  int // ticks since the election timer was reset
	electionTimeout  int // drawn anew at each reset
	heartbeatElapsed int // leaders only: ticks since the last heartbeat

	msgs []Message // the outbox, emptied by Messages
}

// rules holds the two rules of §5.4 that make the leader-based log safe. The
// tests switch each off in turn to show that their checks catch what the rule
// prevents; a Node made by NewNode always has both on.
type rules struct {
	electionRestriction bool // §5.4.1: vote only for a candidate whose log is at least as up-to-date
	currentTermCommit   bool // §5.4.2: count replicas only for an entry of the leader's current term
}

// NewNode returns a node that starts as a follower in term 0 with an empty log.
func NewNode(cfg Config) *Node {
	if cfg.N < 2 || cfg.ID < 1 || cfg.ID > cfg.N || cfg.HeartbeatInterval < 1 ||
		cfg.ElectionTimeout <= cfg.HeartbeatInterval || cfg.Rand == nil {
		panic("raft: invalid Config")
	}
	n := &Node{cfg: cfg, rules: rules{electionRestriction: true, currentTermCommit: true}}
	n.Restart()
	return n
}

// Restart models a crash followed by a recovery: the node keeps its persistent
// state and loses the rest. It comes back as a follower knowing nothing to be
// committed, with an empty state machine that it rebuilds by applying the log
// again as it learns the commit index from a leader.
func (n *Node) Restart() {
	n.volatile = volatile{role: Follower, kv: map[string]string{}}
	n.resetElectionTimer()
}

// Tick advances the node's clock by one tick.
func (n *Node) Tick() {
	if n.role == Leader {
		// Leaders: send heartbeats during idle periods to prevent election
		// timeouts. A leader has no election timer of its own.
		n.heartbeatElapsed++
		if n.heartbeatElapsed >= n.cfg.HeartbeatInterval {
			n.heartbeatElapsed = 0
			n.broadcastAppendEntries()
		}
		return
	}
	// Followers: if the election timeout elapses without hearing from the
	// current leader or granting a vote, convert to candidate. Candidates: if
	// the election timeout elapses, start a new election.
	n.electionElapsed++
	if n.electionElapsed >= n.electionTimeout {
		n.startElection()
	}
}

// Propose hands the node a client command. If the node is the leader it
// appends the command to its log, starts replicating it, and returns true;
// otherwise it returns false. True does not mean the command will be
// committed: if this leader is deposed first, the entry can be overwritten.
// A caller learns that a command took effect by watching the state machine.
func (n *Node) Propose(cmd []byte) bool {
	if n.role != Leader {
		return false
	}
	// Leaders: if command received from client, append entry to local log.
	n.log = append(n.log, Entry{Term: n.currentTerm, Command: append([]byte(nil), cmd...)})
	n.broadcastAppendEntries()
	return true
}

// Step hands the node a message that arrived from another server.
func (n *Node) Step(m Message) {
	// All Servers: if a request or response contains term T > currentTerm,
	// set currentTerm = T and convert to follower.
	if m.Term > n.currentTerm {
		n.becomeFollower(m.Term)
	}
	switch m.Kind {
	case RequestVote:
		n.handleRequestVote(m)
	case RequestVoteReply:
		n.handleRequestVoteReply(m)
	case AppendEntries:
		n.handleAppendEntries(m)
	case AppendEntriesReply:
		n.handleAppendEntriesReply(m)
	}
	n.applyCommitted()
}

// Messages returns the messages the node has produced since the last call, and
// forgets them.
func (n *Node) Messages() []Message {
	msgs := n.msgs
	n.msgs = nil
	return msgs
}

// Role returns the node's current role.
func (n *Node) Role() Role { return n.role }

// Term returns the node's currentTerm.
func (n *Node) Term() int { return n.currentTerm }

// Get reads a key from the node's state machine.
func (n *Node) Get(key string) (string, bool) {
	v, ok := n.kv[key]
	return v, ok
}

// ---- Leader election (§5.2, §5.4.1) ----

func (n *Node) startElection() {
	// Candidates: on conversion to candidate, increment currentTerm, vote for
	// self, reset the election timer, and send RequestVote to all other
	// servers. The timer is reset with a fresh random timeout, so that
	// candidates whose votes split do not time out together again (§5.2).
	n.role = Candidate
	n.currentTerm++
	n.votedFor = n.cfg.ID
	n.votes = make([]bool, n.cfg.N+1)
	n.votes[n.cfg.ID] = true
	n.resetElectionTimer()
	for id := 1; id <= n.cfg.N; id++ {
		if id != n.cfg.ID {
			n.send(Message{Kind: RequestVote, To: id, Term: n.currentTerm,
				LastLogIndex: n.lastLogIndex(), LastLogTerm: n.termAt(n.lastLogIndex())})
		}
	}
}

func (n *Node) handleRequestVote(m Message) {
	reply := Message{Kind: RequestVoteReply, To: m.From, Term: n.currentTerm}
	// RequestVote receiver, step 1: reply false if term < currentTerm.
	if m.Term < n.currentTerm {
		n.send(reply)
		return
	}
	// Step 2: if votedFor is null or candidateId, and the candidate's log is at
	// least as up-to-date as the receiver's log, grant the vote.
	if (n.votedFor == 0 || n.votedFor == m.From) &&
		(n.candidateUpToDate(m.LastLogIndex, m.LastLogTerm) || !n.rules.electionRestriction) {
		// votedFor is persistent for this reason: a server that forgot its
		// vote in a restart could vote again in the same term for another
		// candidate, and the term could get two leaders.
		n.votedFor = m.From
		// Followers: granting a vote resets the election timer. Refusing one
		// does not: a candidate whose log is too far behind to win must not
		// keep the others from timing out and standing themselves.
		n.resetElectionTimer()
		reply.VoteGranted = true
	}
	n.send(reply)
}

// candidateUpToDate is the election restriction of §5.4.1: a candidate's log
// is at least as up-to-date as this node's if its last entry has a later term,
// or the same last term and at least the same length. A winner's log is then
// at least as up-to-date as each voter's. That it holds every committed entry
// follows only together with the commit rule of §5.4.2 and Log Matching
// (the argument of §5.4.3).
func (n *Node) candidateUpToDate(lastIndex, lastTerm int) bool {
	myLastTerm := n.termAt(n.lastLogIndex())
	if lastTerm != myLastTerm {
		return lastTerm > myLastTerm
	}
	return lastIndex >= n.lastLogIndex()
}

func (n *Node) handleRequestVoteReply(m Message) {
	// A reply from an earlier election, or one arriving after this election
	// is decided, is stale.
	if n.role != Candidate || m.Term != n.currentTerm || !m.VoteGranted {
		return
	}
	// Remember who voted rather than counting replies: the network may
	// deliver the same reply twice.
	n.votes[m.From] = true
	n.countVotes()
}

func (n *Node) countVotes() {
	granted := 0
	for _, v := range n.votes {
		if v {
			granted++
		}
	}
	// Candidates: if votes are received from a majority of servers, become
	// leader. A server votes once per term, so a term has at most one leader.
	if granted > n.cfg.N/2 {
		n.becomeLeader()
	}
}

func (n *Node) becomeLeader() {
	n.role = Leader
	// Volatile state on leaders, reinitialized after election: nextIndex to
	// the leader's last log index + 1, matchIndex to 0.
	n.nextIndex = make([]int, n.cfg.N+1)
	n.matchIndex = make([]int, n.cfg.N+1)
	for id := range n.nextIndex {
		n.nextIndex[id] = n.lastLogIndex() + 1
	}
	// Leaders: upon election, send initial empty AppendEntries (heartbeat).
	n.heartbeatElapsed = 0
	n.broadcastAppendEntries()
}

// becomeFollower moves the node into a newer term, in which it has not voted.
func (n *Node) becomeFollower(term int) {
	n.currentTerm = term
	n.votedFor = 0
	n.role = Follower
}

func (n *Node) resetElectionTimer() {
	n.electionElapsed = 0
	n.electionTimeout = n.cfg.ElectionTimeout + n.cfg.Rand.IntN(n.cfg.ElectionTimeout)
}

// ---- Log replication (§5.3, §5.4.2) ----

func (n *Node) broadcastAppendEntries() {
	for id := 1; id <= n.cfg.N; id++ {
		if id != n.cfg.ID {
			n.sendAppendEntries(id)
		}
	}
}

func (n *Node) sendAppendEntries(to int) {
	// Leaders: send AppendEntries with the log entries starting at nextIndex
	// (none if the follower is up to date: a heartbeat).
	prev := n.nextIndex[to] - 1
	n.send(Message{Kind: AppendEntries, To: to, Term: n.currentTerm,
		PrevLogIndex: prev, PrevLogTerm: n.termAt(prev),
		// A copy: the message may still be in flight when this log changes.
		Entries:      append([]Entry(nil), n.log[prev:]...),
		LeaderCommit: n.commitIndex})
}

func (n *Node) handleAppendEntries(m Message) {
	reply := Message{Kind: AppendEntriesReply, To: m.From, Term: n.currentTerm, PrevLogIndex: m.PrevLogIndex}
	// AppendEntries receiver, step 1: reply false if term < currentTerm.
	if m.Term < n.currentTerm {
		n.send(reply)
		return
	}
	// The message is from the leader of the current term. Candidates: if
	// AppendEntries is received from the new leader, convert to follower.
	n.role = Follower
	// Followers: hearing from the current leader resets the election timer,
	// even if the consistency check below fails, since the leader is alive.
	// A message with a stale term (step 1) does not: a deposed leader must not
	// hold off the election of its successor.
	n.resetElectionTimer()
	// Step 2: reply false if the log has no entry at prevLogIndex whose term
	// matches prevLogTerm. This consistency check is the induction step of the
	// Log Matching Property.
	if m.PrevLogIndex > n.lastLogIndex() || n.termAt(m.PrevLogIndex) != m.PrevLogTerm {
		n.send(reply)
		return
	}
	// Step 3: if an existing entry conflicts with a new one (same index,
	// different terms), delete it and all that follow. Step 4: append any new
	// entries not already in the log. Only a conflict deletes anything. A
	// delayed or duplicated message carries a prefix of entries the log
	// already has; cutting the log after its last entry would delete entries
	// that a later message added and the leader may already have counted
	// toward a commit.
	for i, e := range m.Entries {
		index := m.PrevLogIndex + 1 + i
		if index <= n.lastLogIndex() {
			if n.termAt(index) == e.Term {
				continue // already in the log
			}
			n.log = n.log[:index-1] // step 3: a conflict
		}
		n.log = append(n.log, m.Entries[i:]...) // step 4
		break
	}
	// Step 5: if leaderCommit > commitIndex, set commitIndex = min(leaderCommit,
	// index of last new entry). The log is known to match the leader's only up
	// to that entry; anything after it may be left over from another term.
	// (This leader always sends its log to the end, so here the minimum is
	// leaderCommit. It matters where a message carries part of the log.)
	lastNew := m.PrevLogIndex + len(m.Entries)
	if m.LeaderCommit > n.commitIndex {
		n.commitIndex = min(m.LeaderCommit, lastNew)
	}
	reply.Success, reply.MatchIndex = true, lastNew
	n.send(reply)
}

func (n *Node) handleAppendEntriesReply(m Message) {
	// A reply to a request of an earlier term speaks about the log this node
	// had as leader then, which it may no longer have: ignore it.
	if n.role != Leader || m.Term != n.currentTerm {
		return
	}
	id := m.From
	if m.Success {
		// Leaders: if successful, update nextIndex and matchIndex for the
		// follower. Replies arrive out of order; matchIndex never moves back.
		if m.MatchIndex > n.matchIndex[id] {
			n.matchIndex[id] = m.MatchIndex
			n.nextIndex[id] = m.MatchIndex + 1
		}
		n.advanceCommitIndex()
		return
	}
	// Leaders: if AppendEntries fails because of log inconsistency, decrement
	// nextIndex and retry. Only a rejection of the latest probe counts: one
	// for an older probe, or for an index the follower has since been shown
	// to match, would walk nextIndex back for nothing.
	if m.PrevLogIndex == n.nextIndex[id]-1 && m.PrevLogIndex > n.matchIndex[id] {
		n.nextIndex[id]--
		n.sendAppendEntries(id)
	}
}

func (n *Node) advanceCommitIndex() {
	// Leaders: if there exists an N such that N > commitIndex, a majority of
	// matchIndex[i] >= N, and log[N].term == currentTerm, set commitIndex = N.
	for N := n.lastLogIndex(); N > n.commitIndex; N-- {
		// §5.4.2: count replicas only for an entry of the current term. An
		// entry of an earlier term can be stored on a majority and still be
		// overwritten by a later leader (Figure 8 of the paper). It becomes
		// committed only with a later entry of the current term, by the Log
		// Matching Property.
		if n.rules.currentTermCommit && n.termAt(N) != n.currentTerm {
			continue
		}
		replicas := 1 // the leader's own log
		for id := 1; id <= n.cfg.N; id++ {
			if id != n.cfg.ID && n.matchIndex[id] >= N {
				replicas++
			}
		}
		if replicas > n.cfg.N/2 {
			n.commitIndex = N
			return
		}
	}
}

// applyCommitted carries out the rule for all servers: if commitIndex >
// lastApplied, increment lastApplied and apply log[lastApplied] to the state
// machine. Entries are applied one by one, in log order.
func (n *Node) applyCommitted() {
	for n.lastApplied < n.commitIndex {
		n.lastApplied++
		key, value, _ := strings.Cut(string(n.log[n.lastApplied-1].Command), "=")
		n.kv[key] = value
	}
}

// ---- Helpers ----

func (n *Node) send(m Message) {
	m.From = n.cfg.ID
	n.msgs = append(n.msgs, m)
}

func (n *Node) lastLogIndex() int { return len(n.log) }

// termAt returns the term of the entry at index i, and 0 for index 0, the
// empty prefix that every log shares.
func (n *Node) termAt(i int) int {
	if i == 0 {
		return 0
	}
	return n.log[i-1].Term
}
