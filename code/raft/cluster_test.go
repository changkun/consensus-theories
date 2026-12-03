package raft

import (
	"fmt"
	"math/rand/v2"
	"strings"
)

// The simulated network every test runs on. A cluster holds N nodes and the
// messages in flight between them, and nothing happens unless a test makes it
// happen: deliver a message, lose it, duplicate it, advance a clock, propose a
// command, crash or restart a node, split the network into groups or heal it.
// After every event the checker (check_test.go) checks the properties of the
// paper's Figure 3, so a test learns of the first event after which one fails.

const (
	electionTimeout   = 10 // ticks; each timeout is drawn from [10, 20)
	heartbeatInterval = 3  // ticks
)

type cluster struct {
	nodes []*Node   // nodes[id] for ids 1..N; nodes[0] is unused
	down  []bool    // down[id]: crashed and not yet restarted
	group []int     // servers in different groups cannot reach each other
	net   []Message // messages in flight, oldest first
	check *checker

	tracing bool
	trace   []string // one line per event, when tracing
	step    int      // the number of the scheduler's current event, for the trace
	cmds    int      // commands proposed so far, to make each command unique
}

// newCluster makes a cluster of n fresh nodes whose election timeouts come
// from a generator seeded with seed.
func newCluster(n int, seed uint64) *cluster {
	return newClusterRand(n, func(id int) Rand { return rand.New(rand.NewPCG(seed, uint64(id))) })
}

func newClusterRand(n int, source func(id int) Rand) *cluster {
	c := &cluster{nodes: make([]*Node, n+1), down: make([]bool, n+1), group: make([]int, n+1)}
	for id := 1; id <= n; id++ {
		c.nodes[id] = NewNode(Config{ID: id, N: n, ElectionTimeout: electionTimeout,
			HeartbeatInterval: heartbeatInterval, Rand: source(id)})
	}
	c.check = newChecker(c)
	return c
}

// newClusterFrom makes a cluster whose nodes recover from the given persistent
// states, as if each had crashed with that state on stable storage. The
// scripted tests use it to start from the logs drawn in the paper's figures.
func newClusterFrom(seed uint64, states ...persistent) *cluster {
	c := newCluster(len(states), seed)
	for i, s := range states {
		c.nodes[i+1].persistent = s
		c.nodes[i+1].Restart()
		c.after(fmt.Sprintf("S%d recovers with term %d and log %v", i+1, s.currentTerm, terms(s.log)), i+1)
	}
	return c
}

func (c *cluster) size() int { return len(c.nodes) - 1 }

// ---- Events ----

// deliver hands the i-th message in flight to its receiver, unless the
// receiver is down or cut off from the sender, in which case it is lost.
func (c *cluster) deliver(i int) {
	m := c.net[i]
	c.net = append(c.net[:i], c.net[i+1:]...)
	if c.down[m.To] || c.group[m.From] != c.group[m.To] {
		c.event("lost " + describe(m))
		return
	}
	c.nodes[m.To].Step(m)
	c.collect(m.To)
	c.after("deliver "+describe(m), m.To)
}

func (c *cluster) drop(i int) {
	c.event("drop " + describe(c.net[i]))
	c.net = append(c.net[:i], c.net[i+1:]...)
}

func (c *cluster) duplicate(i int) {
	c.event("duplicate " + describe(c.net[i]))
	c.net = append(c.net, c.net[i])
}

func (c *cluster) tick(id int) {
	c.nodes[id].Tick()
	c.collect(id)
	c.after(fmt.Sprintf("tick S%d", id), id)
}

// tickAll advances the clocks of all running nodes by one tick.
func (c *cluster) tickAll() {
	var up []int
	for id := 1; id <= c.size(); id++ {
		if !c.down[id] {
			c.nodes[id].Tick()
			c.collect(id)
			up = append(up, id)
		}
	}
	c.after("tick all", up...)
}

// propose hands a command to node id and reports whether it took it.
func (c *cluster) propose(id int, cmd string) bool {
	ok := c.nodes[id].Propose([]byte(cmd))
	c.collect(id)
	c.after(fmt.Sprintf("propose %q at S%d (%v)", cmd, id, ok), id)
	return ok
}

// crash stops node id. Messages it has sent stay in flight; messages to it are
// lost until it restarts.
func (c *cluster) crash(id int) {
	c.down[id] = true
	c.after(fmt.Sprintf("crash S%d", id), id)
}

func (c *cluster) restart(id int) {
	before := copyPersistent(c.nodes[id].persistent)
	c.nodes[id].Restart()
	c.down[id] = false
	c.check.restarted(id, before)
	c.after(fmt.Sprintf("restart S%d", id), id)
}

// partition splits the network: servers listed together can reach each
// other, and no one else.
func (c *cluster) partition(groups ...[]int) {
	for g, ids := range groups {
		for _, id := range ids {
			c.group[id] = g + 1
		}
	}
	c.event(fmt.Sprintf("partition %v", groups))
}

func (c *cluster) heal() {
	clear(c.group)
	c.event("heal")
}

func (c *cluster) collect(id int) { c.net = append(c.net, c.nodes[id].Messages()...) }

// after runs the safety checks once an event has touched the given nodes.
func (c *cluster) after(what string, touched ...int) {
	c.event(what)
	c.check.after(touched)
}

func (c *cluster) event(what string) {
	if c.tracing {
		c.trace = append(c.trace, fmt.Sprintf("%5d %s%s", c.step, what, c.states()))
	}
}

// ---- Helpers for scripted runs ----

// timeout advances node id's clock, and no other, until it starts an election.
func (c *cluster) timeout(id int) {
	term := c.nodes[id].currentTerm
	for c.nodes[id].currentTerm == term {
		c.tick(id)
	}
}

// deliverAll delivers the messages in flight, oldest first, and the messages
// these produce, until none is left.
func (c *cluster) deliverAll() {
	for i := 0; len(c.net) > 0; i++ {
		if i > 100000 {
			panic("deliverAll: the messages never stop")
		}
		c.deliver(0)
	}
}

// dropAll loses every message in flight.
func (c *cluster) dropAll() {
	c.event(fmt.Sprintf("drop all %d messages in flight", len(c.net)))
	c.net = nil
}

// leader returns the running leader with the highest term, or 0.
func (c *cluster) leader() int {
	best := 0
	for id := 1; id <= c.size(); id++ {
		n := c.nodes[id]
		if !c.down[id] && n.role == Leader && (best == 0 || n.currentTerm > c.nodes[best].currentTerm) {
			best = id
		}
	}
	return best
}

// terms writes a log as the terms of its entries, the way the paper draws it.
func terms(log []Entry) []int {
	t := make([]int, len(log))
	for i, e := range log {
		t[i] = e.Term
	}
	return t
}

func copyPersistent(p persistent) persistent {
	p.log = append([]Entry(nil), p.log...)
	return p
}

// ---- Trace lines ----

func describe(m Message) string {
	s := fmt.Sprintf("%v S%d->S%d t%d", m.Kind, m.From, m.To, m.Term)
	switch m.Kind {
	case RequestVote:
		s += fmt.Sprintf(" last=(%d,t%d)", m.LastLogIndex, m.LastLogTerm)
	case RequestVoteReply:
		s += fmt.Sprintf(" granted=%v", m.VoteGranted)
	case AppendEntries:
		s += fmt.Sprintf(" prev=(%d,t%d) entries=%v commit=%d", m.PrevLogIndex, m.PrevLogTerm, terms(m.Entries), m.LeaderCommit)
	case AppendEntriesReply:
		s += fmt.Sprintf(" success=%v prev=%d match=%d", m.Success, m.PrevLogIndex, m.MatchIndex)
	}
	return s
}

func (c *cluster) states() string {
	var b strings.Builder
	for id := 1; id <= c.size(); id++ {
		n := c.nodes[id]
		state := fmt.Sprintf("%.1s", n.role)
		if c.down[id] {
			state = "x"
		}
		fmt.Fprintf(&b, "\n    S%d %s t%d vote=%d commit=%d log=%v", id, state, n.currentTerm, n.votedFor, n.commitIndex, terms(n.log))
	}
	return b.String()
}
