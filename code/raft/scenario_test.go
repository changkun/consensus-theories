package raft

import (
	"fmt"
	"slices"
	"strings"
	"testing"
)

// Scripted runs of the situations the chapter teaches. Each one names who
// times out and which messages arrive, and checks the state the text describes
// at each point. The checker runs after every event here as in the random
// runs, and requireSafe fails a test on any violation it found.

func requireSafe(t *testing.T, c *cluster) {
	t.Helper()
	if v := c.check.violations; len(v) > 0 {
		t.Fatalf("safety violated:\n%s", strings.Join(v, "\n"))
	}
}

func wantLog(t *testing.T, c *cluster, id int, want ...int) {
	t.Helper()
	if got := terms(c.nodes[id].log); !slices.Equal(got, want) {
		t.Fatalf("S%d's log has terms %v, want %v", id, got, want)
	}
}

func wantRole(t *testing.T, c *cluster, id int, role Role, term int) {
	t.Helper()
	if n := c.nodes[id]; n.role != role || n.currentTerm != term {
		t.Fatalf("S%d is %v in term %d, want %v in term %d", id, n.role, n.currentTerm, role, term)
	}
}

// heartbeat advances a leader's clock, and no other, until it sends heartbeats.
func (c *cluster) heartbeat(id int) {
	for range heartbeatInterval {
		c.tick(id)
	}
}

// TestElection: in a quiet cluster of five, S1's election timer fires first.
func TestElection(t *testing.T) {
	c := newCluster(5, 1)
	c.timeout(1)
	// S1 is a candidate for term 1, has voted for itself, and has asked the
	// other four for their votes.
	wantRole(t, c, 1, Candidate, 1)
	if len(c.net) != 4 || c.net[0].Kind != RequestVote {
		t.Fatalf("in flight: %d messages, want 4 RequestVote", len(c.net))
	}
	for range 4 {
		c.deliver(0) // each of S2..S5 grants its vote and resets its election timer
	}
	c.deliver(0) // S2's vote: S1 has 2 of 5
	wantRole(t, c, 1, Candidate, 1)
	c.deliver(0) // S3's vote: 3 of 5, a majority
	wantRole(t, c, 1, Leader, 1)
	c.deliverAll() // the last two votes, which no longer matter, and the heartbeats
	for id := 2; id <= 5; id++ {
		wantRole(t, c, id, Follower, 1)
		if c.nodes[id].votedFor != 1 {
			t.Errorf("S%d voted for S%d", id, c.nodes[id].votedFor)
		}
	}
	requireSafe(t, c)
}

// rounds runs the cluster in lockstep rounds, every message in flight
// delivered and then every clock ticked, until there is a leader or the
// rounds run out. It returns the number of ticks.
func (c *cluster) rounds(limit int) int {
	for tick := 0; tick < limit; tick++ {
		c.deliverAll()
		if c.leader() != 0 {
			return tick
		}
		c.tickAll()
	}
	return limit
}

// TestSplitVote: all three servers of a cluster time out together, each votes
// for itself, and no one wins term 1. Each candidate has drawn a new random
// timeout; the one with the shortest times out first, alone, and wins.
func TestSplitVote(t *testing.T) {
	c := newCluster(3, 1)
	c.timeout(1)
	c.timeout(2)
	c.timeout(3)
	c.deliverAll()
	for id := 1; id <= 3; id++ {
		wantRole(t, c, id, Candidate, 1) // each holds its own vote only
	}
	timeouts := []int{c.nodes[1].electionTimeout, c.nodes[2].electionTimeout, c.nodes[3].electionTimeout}
	first := 1 + slices.Index(timeouts, slices.Min(timeouts))
	ticks := c.rounds(10 * electionTimeout)
	t.Logf("new timeouts %v; S%d wins term %d after %d ticks", timeouts, c.leader(), c.nodes[c.leader()].currentTerm, ticks)
	wantRole(t, c, first, Leader, 2)
	requireSafe(t, c)
}

// fixed is a Rand that always returns 0: every election timeout is the same.
type fixed struct{}

func (fixed) IntN(int) int { return 0 }

// TestSplitVoteWithoutRandomTimeouts: with equal timeouts and a network that
// delivers everything at once, the three servers time out together in every
// term, and the votes split forever.
func TestSplitVoteWithoutRandomTimeouts(t *testing.T) {
	c := newClusterRand(3, func(int) Rand { return fixed{} })
	if ticks := c.rounds(50 * electionTimeout); ticks != 50*electionTimeout {
		t.Fatalf("a leader was elected after %d ticks", ticks)
	}
	for id := 1; id <= 3; id++ {
		wantRole(t, c, id, Candidate, 50)
	}
	requireSafe(t, c)
}

// TestReplication: a leader replicates one command and commits it once a
// majority stores it; followers apply it when the next message tells them.
func TestReplication(t *testing.T) {
	c := newCluster(5, 1)
	c.timeout(1)
	c.deliverAll()
	c.propose(1, "x=1")
	wantLog(t, c, 1, 1) // the entry is in S1's log, at index 1, term 1
	// In flight: AppendEntries with prevLogIndex 0 and one entry, to S2..S5.
	c.deliver(0)              // S2 appends the entry
	c.deliver(0)              // S3 too
	c.deliver(len(c.net) - 2) // S2's success reaches S1: stored on 2 of 5
	if c.nodes[1].commitIndex != 0 {
		t.Fatal("committed on 2 of 5")
	}
	c.deliver(len(c.net) - 1) // S3's success: 3 of 5, committed and applied at S1
	if v, _ := c.nodes[1].Get("x"); c.nodes[1].commitIndex != 1 || v != "1" {
		t.Fatalf("S1: commitIndex %d, x=%q", c.nodes[1].commitIndex, v)
	}
	c.deliverAll() // S4 and S5 append; they and S2, S3 do not know it is committed
	for id := 2; id <= 5; id++ {
		wantLog(t, c, id, 1)
		if c.nodes[id].commitIndex != 0 {
			t.Fatalf("S%d learned of the commit too early", id)
		}
	}
	c.heartbeat(1) // the heartbeat carries leaderCommit = 1
	c.deliverAll()
	for id := 2; id <= 5; id++ {
		if v, _ := c.nodes[id].Get("x"); v != "1" {
			t.Fatalf("S%d has not applied x=1", id)
		}
	}
	requireSafe(t, c)
}

// entries builds a log from the terms of its entries, the way the paper's
// figures draw logs. The command of an entry is determined by its index and
// term, so that two logs agree wherever they hold the same entry.
func entries(terms ...int) []Entry {
	log := make([]Entry, len(terms))
	for i, term := range terms {
		log[i] = Entry{Term: term, Command: fmt.Appendf(nil, "x%d=%d", i+1, term)}
	}
	return log
}

// TestFigure7: the logs of the paper's Figure 7. S1 holds the log of the
// leader for term 8; S2..S7 hold the follower logs (a)..(f). S5, with log
// (d), was the leader of term 7 and has crashed. S1 wins term 8 and repairs
// every follower's log through the consistency check of AppendEntries.
//
// The start is a state a run can reach: S5 led term 7 with the votes of
// S1, S2, S3 and its own, four of seven, so those four are in term 7 with
// votedFor 5. S4's log (c) is more up to date than S5's was, so S4 never
// voted for it; S6 and S7 were down.
func TestFigure7(t *testing.T) {
	c := newClusterFrom(1,
		persistent{currentTerm: 7, votedFor: 5, log: entries(1, 1, 1, 4, 4, 5, 5, 6, 6, 6)},       // S1, the leader to be
		persistent{currentTerm: 7, votedFor: 5, log: entries(1, 1, 1, 4, 4, 5, 5, 6, 6)},          // S2 (a)
		persistent{currentTerm: 7, votedFor: 5, log: entries(1, 1, 1, 4)},                         // S3 (b)
		persistent{currentTerm: 6, log: entries(1, 1, 1, 4, 4, 5, 5, 6, 6, 6, 6)},                 // S4 (c)
		persistent{currentTerm: 7, votedFor: 5, log: entries(1, 1, 1, 4, 4, 5, 5, 6, 6, 6, 7, 7)}, // S5 (d)
		persistent{currentTerm: 4, log: entries(1, 1, 1, 4, 4, 4, 4)},                             // S6 (e)
		persistent{currentTerm: 3, log: entries(1, 1, 1, 2, 2, 2, 3, 3, 3, 3, 3)},                 // S7 (f)
	)
	c.crash(5) // the leader of term 7

	// S1 stands for term 8 with lastLogIndex 10, lastLogTerm 6. A majority of
	// seven is four. S4 (c) refuses: its log also ends in term 6 but is
	// longer. S2, S3, S6, S7 grant.
	c.timeout(1)
	granted := map[int]bool{}
	for len(c.net) > 0 && c.nodes[1].role == Candidate {
		if m := c.net[0]; m.Kind == RequestVoteReply {
			granted[m.From] = m.VoteGranted
		}
		c.deliver(0)
	}
	wantRole(t, c, 1, Leader, 8)
	if !granted[2] || !granted[3] || granted[4] || !granted[6] {
		t.Fatalf("votes: %v", granted)
	}

	// The first AppendEntries to each follower has prevLogIndex 10 and no
	// entries. A follower that rejects it makes S1 decrement nextIndex and try
	// again, until the two logs agree at prevLogIndex.
	rejections := make([]int, 8)
	for len(c.net) > 0 {
		if m := c.net[0]; m.Kind == AppendEntriesReply && !m.Success {
			rejections[m.From]++
		}
		c.deliver(0)
	}
	if want := []int{0, 0, 1, 6, 0, 0, 5, 7}; !slices.Equal(rejections, want) {
		t.Fatalf("rejections per server %v, want %v", rejections[1:], want[1:])
	}
	for _, id := range []int{2, 3, 6, 7} { // (a), (b), (e), (f) now hold the leader's log
		wantLog(t, c, id, 1, 1, 1, 4, 4, 5, 5, 6, 6, 6)
	}
	// (c) keeps its extra entry: a heartbeat brings no entry it conflicts with.
	wantLog(t, c, 4, 1, 1, 1, 4, 4, 5, 5, 6, 6, 6, 6)
	// Entry 10 is on six of seven servers, but it is of term 6, not 8: S1
	// cannot count replicas for it (§5.4.2), and nothing is committed yet.
	if c.nodes[1].commitIndex != 0 {
		t.Fatalf("S1 committed up to %d", c.nodes[1].commitIndex)
	}

	// A command of term 8 at index 11 replaces (c)'s extra entry and, once on
	// a majority, commits everything before it.
	c.propose(1, "y=8")
	c.deliverAll()
	wantLog(t, c, 4, 1, 1, 1, 4, 4, 5, 5, 6, 6, 6, 8)
	if c.nodes[1].commitIndex != 11 {
		t.Fatalf("S1 committed up to %d, want 11", c.nodes[1].commitIndex)
	}

	// The old leader comes back in term 7. The next heartbeat carries entry 11
	// of term 8, which conflicts with (d)'s entry 11 of term 7: (d) drops its
	// two entries of term 7.
	c.restart(5)
	c.heartbeat(1)
	c.deliverAll()
	for id := 1; id <= 7; id++ {
		wantLog(t, c, id, 1, 1, 1, 4, 4, 5, 5, 6, 6, 6, 8)
		if v, _ := c.nodes[id].Get("y"); v != "8" {
			t.Fatalf("S%d has not applied y=8", id)
		}
	}
	requireSafe(t, c)
}

// figure8 plays the paper's Figure 8 on five servers up to its step (c).
// Every server starts with the same entry at index 1, of term 1. S1 led
// term 1 with the votes of S2, S3 and its own, so those three are in term 1
// with votedFor 1: a start a run can reach.
func figure8(t *testing.T, r rules) *cluster {
	t.Helper()
	start := persistent{currentTerm: 1, log: []Entry{{Term: 1, Command: []byte("x=1")}}}
	voted := persistent{currentTerm: 1, votedFor: 1, log: []Entry{{Term: 1, Command: []byte("x=1")}}}
	c := newClusterFrom(1, voted, copyPersistent(voted), copyPersistent(voted), copyPersistent(start), copyPersistent(start))
	for id := 1; id <= 5; id++ {
		c.nodes[id].rules = r
	}

	// (a) S1 is elected for term 2 and replicates a new entry at index 2 to
	// S2 only: S3, S4 and S5 are cut off.
	c.timeout(1)
	c.deliverAll()
	wantRole(t, c, 1, Leader, 2)
	c.partition([]int{1, 2}, []int{3, 4, 5})
	c.propose(1, "y=2")
	c.deliverAll()
	wantLog(t, c, 1, 1, 2)
	wantLog(t, c, 2, 1, 2)
	wantLog(t, c, 3, 1)

	// (b) S1 crashes. S5 is elected for term 3 with votes from S3, S4 and
	// itself; S2 refuses, its log ending in a later term than S5's. S5 takes
	// a command at index 2 and is cut off before sending it anywhere.
	c.crash(1)
	c.heal()
	c.timeout(5)
	c.deliverAll()
	wantRole(t, c, 5, Leader, 3)
	if c.nodes[2].votedFor == 5 {
		t.Fatal("S2 voted for S5")
	}
	c.partition([]int{5}, []int{1, 2, 3, 4})
	c.propose(5, "z=3")
	c.deliverAll()
	wantLog(t, c, 5, 1, 3)

	// (c) S5 crashes and S1 restarts, still in term 2, while S4 is cut off.
	// S1's first election, for term 3, fails: S3 has voted in term 3 already,
	// for S5. Its second, for term 4, succeeds with S2 and S3. S1 then brings
	// S3's log up to its own, so the entry at index 2 is on S1, S2 and S3,
	// a majority. S1 takes a command of term 4, which gets no further.
	c.crash(5)
	c.heal()
	c.restart(1)
	c.partition([]int{1, 2, 3}, []int{4, 5})
	c.timeout(1)
	c.deliverAll()
	wantRole(t, c, 1, Candidate, 3)
	c.timeout(1)
	c.deliverAll()
	wantRole(t, c, 1, Leader, 4)
	wantLog(t, c, 3, 1, 2)
	c.propose(1, "w=4")
	c.dropAll()
	wantLog(t, c, 1, 1, 2, 4)
	wantLog(t, c, 4, 1)
	return c
}

// TestFigure8: the old entry at index 2 is on a majority in (c) but is not
// committed, and it does not need to be: in (d) a later leader overwrites it,
// which is safe because no server ever applied it. In (e), S1 instead gets its
// own entry of term 4 onto a majority before crashing, which commits both, and
// S5 can no longer be elected.
func TestFigure8(t *testing.T) {
	t.Run("c", func(t *testing.T) {
		c := figure8(t, safe)
		// Only an entry of the current term is committed by counting replicas.
		if got := c.nodes[1].commitIndex; got != 0 {
			t.Fatalf("S1 committed up to %d in (c)", got)
		}
		requireSafe(t, c)
	})

	t.Run("d", func(t *testing.T) {
		c := figure8(t, safe)
		// S1 crashes; S5 restarts in term 3. Its election for term 4 fails
		// (S2 and S3 have voted for S1 in term 4); for term 5 it wins with S2,
		// S3 and S4, whose logs end in terms 2, 2 and 1, earlier than its 3.
		c.crash(1)
		c.heal()
		c.restart(5)
		c.timeout(5)
		c.deliverAll()
		wantRole(t, c, 5, Candidate, 4)
		c.timeout(5)
		c.deliverAll()
		wantRole(t, c, 5, Leader, 5)
		// It overwrites index 2 on S2, S3 and S4 with its own entry of term 3,
		// and on S1 too once S1 is back.
		c.restart(1)
		c.heartbeat(5)
		c.deliverAll()
		for id := 1; id <= 5; id++ {
			wantLog(t, c, id, 1, 3)
		}
		if c.nodes[5].commitIndex != 0 {
			t.Fatal("S5 committed an entry of term 3 by counting replicas")
		}
		// An entry of term 5 commits everything up to it.
		c.propose(5, "v=5")
		c.deliverAll()
		c.heartbeat(5)
		c.deliverAll()
		for id := 1; id <= 5; id++ {
			if y, _ := c.nodes[id].Get("y"); c.nodes[id].lastApplied != 3 || y != "" {
				t.Fatalf("S%d applied %d entries, y=%q", id, c.nodes[id].lastApplied, y)
			}
		}
		requireSafe(t, c)
	})

	t.Run("e", func(t *testing.T) {
		c := figure8(t, safe)
		// S1's entry of term 4 reaches S2 and S3 with the next heartbeat; on a
		// majority, it is committed, and the entry at index 2 with it.
		c.heartbeat(1)
		c.deliverAll()
		if c.nodes[1].commitIndex != 3 {
			t.Fatalf("S1 committed up to %d, want 3", c.nodes[1].commitIndex)
		}
		// S1 crashes. S5 cannot win. For term 4, S2 and S3 have voted (for
		// S1); for term 5, they refuse because their logs end in term 4, later
		// than S5's term 3. S4's vote and its own are two of five.
		c.crash(1)
		c.heal()
		c.restart(5)
		c.timeout(5)
		c.deliverAll()
		c.timeout(5)
		c.deliverAll()
		wantRole(t, c, 5, Candidate, 5)
		if c.nodes[2].votedFor != 0 || c.nodes[3].votedFor != 0 || c.nodes[4].votedFor != 5 {
			t.Fatal("votes in term 5 are not S4's alone")
		}
		// S2 wins term 6, and its first entry brings everyone to its log.
		c.timeout(2)
		c.deliverAll()
		wantRole(t, c, 2, Leader, 6)
		c.propose(2, "u=6")
		c.deliverAll()
		c.heartbeat(2)
		c.deliverAll()
		for id := 2; id <= 5; id++ {
			if y, _ := c.nodes[id].Get("y"); y != "2" {
				t.Fatalf("S%d: y=%q, want 2", id, y)
			}
		}
		requireSafe(t, c)
	})
}

// TestFigure8WithoutCurrentTermCommitRule replays Figure 8 with the rule of
// §5.4.2 switched off. S1 now commits the entry at index 2 in (c), by counting
// it on S1, S2 and S3, and applies it. In (d), S5 is still elected, and
// overwrites it: the checker reports that the leader of term 5 lacks an entry
// committed in term 4, and then that S5 applies a different command at index 2.
func TestFigure8WithoutCurrentTermCommitRule(t *testing.T) {
	c := figure8(t, noCurrentTermRule)
	if y, _ := c.nodes[1].Get("y"); c.nodes[1].commitIndex != 2 || y != "2" {
		t.Fatalf("S1 in (c): commitIndex %d, y=%q", c.nodes[1].commitIndex, y)
	}
	requireSafe(t, c)
	c.crash(1)
	c.heal()
	c.restart(5)
	c.timeout(5)
	c.deliverAll()
	c.timeout(5)
	c.deliverAll()
	wantRole(t, c, 5, Leader, 5)
	want := []string{
		"Leader Completeness: S5, leader in term 5, lacks the entry at index 2 committed in term 4",
		`State Machine Safety: S5 applied "z=3" (term 3) at index 2, where "y=2" (term 2) was applied before`,
	}
	if !slices.Equal(c.check.violations, want) {
		t.Fatalf("violations:\n%s\nwant:\n%s", strings.Join(c.check.violations, "\n"), strings.Join(want, "\n"))
	}
}
