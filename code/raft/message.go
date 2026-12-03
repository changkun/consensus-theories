package raft

// Entry is one entry of the log: a command for the state machine and the term
// in which a leader received it (Figure 2, "log[]").
type Entry struct {
	Term    int
	Command []byte
}

// MessageKind says which of the two RPCs of Figure 2 a message belongs to, and
// whether it is the request or the reply.
type MessageKind int

// The four kinds of message.
const (
	RequestVote        MessageKind = iota // a candidate asks for a vote (§5.2)
	RequestVoteReply                      // the answer to RequestVote
	AppendEntries                         // a leader replicates entries; with none, a heartbeat (§5.3)
	AppendEntriesReply                    // the answer to AppendEntries
)

// String returns the name of the kind, as the paper writes it.
func (k MessageKind) String() string {
	return [...]string{"RequestVote", "RequestVoteReply", "AppendEntries", "AppendEntriesReply"}[k]
}

// Message is a request or a reply of one of the two RPCs of Figure 2. The RPCs
// become plain messages here: the network may lose, delay, reorder, or
// duplicate them, so a reply carries what its receiver needs to make sense of
// it without knowing which request it answers. One struct serves all four
// kinds; each kind uses the fields listed under it and leaves the rest zero.
type Message struct {
	Kind     MessageKind
	From, To int // server ids; in AppendEntries, From is the paper's leaderId
	Term     int // the sender's currentTerm, in requests and replies alike

	// RequestVote
	LastLogIndex int // index of the candidate's last log entry (§5.4)
	LastLogTerm  int // term of the candidate's last log entry (§5.4)

	// RequestVoteReply
	VoteGranted bool // true means the candidate received the vote

	// AppendEntries
	PrevLogIndex int     // index of the entry just before the new ones; echoed in the reply
	PrevLogTerm  int     // term of the entry at PrevLogIndex
	Entries      []Entry // the entries to store; empty for a heartbeat
	LeaderCommit int     // the leader's commitIndex

	// AppendEntriesReply
	Success    bool // the follower had an entry matching PrevLogIndex and PrevLogTerm
	MatchIndex int  // on success, the index up to which the follower's log now matches the leader's
}

// Role is the state of a server in Figure 4 of the paper.
type Role int

// The three roles.
const (
	Follower Role = iota
	Candidate
	Leader
)

// String returns "follower", "candidate", or "leader".
func (r Role) String() string { return [...]string{"follower", "candidate", "leader"}[r] }

// Config describes a node and its cluster. It does not change while the node
// runs.
type Config struct {
	ID int // this server's id, from 1 to N
	N  int // the number of servers, at least 2; their ids are 1, 2, ..., N

	// ElectionTimeout is the shortest election timeout in ticks. Every time a
	// node resets its election timer it draws a new timeout uniformly from
	// [ElectionTimeout, 2*ElectionTimeout), as §5.2 suggests.
	ElectionTimeout int

	// HeartbeatInterval is the number of ticks between a leader's heartbeats.
	// It must be well below ElectionTimeout (§5.6).
	HeartbeatInterval int

	// Rand is the only source of randomness in a node. A *rand.Rand from
	// math/rand/v2 will do; a seeded one makes every run reproducible.
	Rand Rand
}

// Rand draws the randomized election timeouts: IntN returns a number in [0, n).
type Rand interface {
	IntN(n int) int
}
