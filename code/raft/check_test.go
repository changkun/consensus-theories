package raft

import (
	"bytes"
	"fmt"
	"strings"
	"testing"
)

// checker checks, after every event of a cluster, the five properties that
// Figure 3 of the paper says Raft guarantees at all times, and that a node's
// persistent state is never rolled back. It reads the nodes' unexported state,
// as only a test inside the package can.
//
//	Election Safety      at most one leader can be elected in a given term
//	Leader Append-Only   a leader never overwrites or deletes entries in its log
//	Log Matching         if two logs contain an entry with the same index and
//	                     term, the logs are identical up through that index
//	Leader Completeness  an entry committed in a given term is in the logs of
//	                     the leaders of all higher terms
//	State Machine Safety no two servers apply different entries at one index
//
// An entry counts as committed when a leader moves its commitIndex over it;
// it is committed "in" that leader's term. Replicas are never counted here: an
// entry can be on a majority and not be committed (Figure 8 of the paper).
type checker struct {
	c          *cluster
	violations []string

	leaderOf  map[int]int // term -> the server that was leader in it, over the whole run
	committed []commit    // committed[i-1]: the entry first known committed at index i
	applied   []Entry     // applied[i-1]: the entry first applied at index i

	// Per node, as of the previous check.
	logs       [][]Entry // a copy of its log
	leaderTerm []int     // the term in which it was a running leader, or 0
	completeTo []int     // committed entries already found in its log while leader
	appliedTo  []int     // its lastApplied
	terms      []int     // its currentTerm
	votes      []int     // its votedFor
}

type commit struct {
	entry Entry
	term  int // the term of the leader that committed it
}

func newChecker(c *cluster) *checker {
	n := c.size() + 1
	return &checker{c: c, leaderOf: map[int]int{},
		logs: make([][]Entry, n), leaderTerm: make([]int, n), completeTo: make([]int, n),
		appliedTo: make([]int, n), terms: make([]int, n), votes: make([]int, n)}
}

func (k *checker) fail(format string, args ...any) {
	k.violations = append(k.violations, fmt.Sprintf(format, args...))
}

// after checks the nodes an event touched, then every running leader.
func (k *checker) after(touched []int) {
	for _, id := range touched {
		k.persistence(id)
		k.electionSafety(id)
		k.logChanges(id)
		k.commits(id)
		k.stateMachineSafety(id)
	}
	for id := 1; id <= k.c.size(); id++ {
		k.leaderCompleteness(id)
	}
}

// persistence: currentTerm never decreases, and a vote, once cast in a term,
// is never changed or forgotten in that term, not even across a restart.
func (k *checker) persistence(id int) {
	n := k.c.nodes[id]
	if n.currentTerm < k.terms[id] {
		k.fail("persistence: S%d went back from term %d to term %d", id, k.terms[id], n.currentTerm)
	}
	if n.currentTerm == k.terms[id] && k.votes[id] != 0 && n.votedFor != k.votes[id] {
		k.fail("persistence: S%d changed its vote in term %d from S%d to S%d", id, n.currentTerm, k.votes[id], n.votedFor)
	}
	k.terms[id], k.votes[id] = n.currentTerm, n.votedFor
}

// restarted checks that a restart kept the persistent state as it was.
func (k *checker) restarted(id int, before persistent) {
	n := k.c.nodes[id]
	if n.currentTerm != before.currentTerm || n.votedFor != before.votedFor || !sameLog(n.log, before.log) {
		k.fail("persistence: S%d lost persistent state in a restart", id)
	}
	k.appliedTo[id] = 0 // it applies its log again, from the start
}

func (k *checker) electionSafety(id int) {
	n := k.c.nodes[id]
	if n.role != Leader || k.c.down[id] {
		return
	}
	if other, ok := k.leaderOf[n.currentTerm]; ok && other != id {
		k.fail("Election Safety: S%d and S%d were both leaders in term %d", other, id, n.currentTerm)
	}
	k.leaderOf[n.currentTerm] = id
}

// logChanges finds where a node's log changed since the last check, and checks
// Leader Append-Only and Log Matching for the change.
func (k *checker) logChanges(id int) {
	n, old := k.c.nodes[id], k.logs[id]
	d := 0 // the first position at which old and new differ
	for d < len(old) && d < len(n.log) && sameEntry(old[d], n.log[d]) {
		d++
	}
	term := k.runningLeaderTerm(id)
	if term != 0 && term == k.leaderTerm[id] && d < len(old) {
		k.fail("Leader Append-Only: S%d, leader in term %d, changed or deleted its entry at index %d", id, term, d+1)
	}
	if term != k.leaderTerm[id] {
		k.leaderTerm[id], k.completeTo[id] = term, 0
	}
	if d == len(old) && d == len(n.log) {
		return // no change
	}
	for other := 1; other <= k.c.size(); other++ {
		if other != id {
			if i, ok := logMatching(n.log, k.c.nodes[other].log); !ok {
				k.fail("Log Matching: S%d and S%d both have an entry of term %d at index %d but differ before it",
					id, other, n.log[i-1].Term, i)
			}
		}
	}
	k.logs[id] = append(old[:d], n.log[d:]...)
}

// logMatching finds the highest index at which both logs hold an entry of the
// same term, and reports whether the logs are identical up through it.
func logMatching(a, b []Entry) (int, bool) {
	i := min(len(a), len(b))
	for i > 0 && a[i-1].Term != b[i-1].Term {
		i--
	}
	return i, sameLog(a[:i], b[:i])
}

// commits records the entries a leader has just committed.
func (k *checker) commits(id int) {
	n := k.c.nodes[id]
	if k.runningLeaderTerm(id) == 0 {
		return
	}
	for i := len(k.committed) + 1; i <= n.commitIndex; i++ {
		k.committed = append(k.committed, commit{n.log[i-1], n.currentTerm})
	}
}

// leaderCompleteness checks that a running leader holds every entry committed
// in an earlier term. Its log only grows while it leads (Leader Append-Only),
// so each committed entry needs checking once per leader and term.
func (k *checker) leaderCompleteness(id int) {
	term := k.runningLeaderTerm(id)
	if term == 0 || term != k.leaderTerm[id] {
		return
	}
	log := k.c.nodes[id].log
	for i := k.completeTo[id]; i < len(k.committed); i++ {
		c := k.committed[i]
		if c.term < term && (i >= len(log) || !sameEntry(log[i], c.entry)) {
			k.fail("Leader Completeness: S%d, leader in term %d, lacks the entry at index %d committed in term %d",
				id, term, i+1, c.term)
		}
	}
	k.completeTo[id] = len(k.committed)
}

// stateMachineSafety checks the entries a node has applied since the last
// check against what every other node applied at the same index.
func (k *checker) stateMachineSafety(id int) {
	n := k.c.nodes[id]
	for i := k.appliedTo[id] + 1; i <= n.lastApplied; i++ {
		e := n.log[i-1]
		if i > len(k.applied) {
			k.applied = append(k.applied, e)
		} else if !sameEntry(k.applied[i-1], e) {
			k.fail("State Machine Safety: S%d applied %q (term %d) at index %d, where %q (term %d) was applied before",
				id, e.Command, e.Term, i, k.applied[i-1].Command, k.applied[i-1].Term)
		}
	}
	k.appliedTo[id] = n.lastApplied
}

func (k *checker) runningLeaderTerm(id int) int {
	if n := k.c.nodes[id]; n.role == Leader && !k.c.down[id] {
		return n.currentTerm
	}
	return 0
}

func sameEntry(a, b Entry) bool { return a.Term == b.Term && bytes.Equal(a.Command, b.Command) }

func sameLog(a, b []Entry) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if !sameEntry(a[i], b[i]) {
			return false
		}
	}
	return true
}

// TestCheckerCatches breaks properties by hand and expects the checker to say
// so. No run of the algorithm, not even with a rule of §5.4 switched off,
// breaks these four; without this test their checks would never have been
// seen to fail.
func TestCheckerCatches(t *testing.T) {
	elected := func() *cluster { // S1 leads term 1 and has committed x=1
		c := newCluster(3, 1)
		c.timeout(1)
		c.deliverAll()
		c.propose(1, "x=1")
		c.deliverAll()
		requireSafe(t, c)
		return c
	}
	for _, tc := range []struct {
		property string
		broken   func() *cluster
	}{
		{"Election Safety", func() *cluster {
			c := elected()
			c.nodes[2].role = Leader // a second leader in term 1
			c.after("S2 leads term 1 too", 2)
			return c
		}},
		{"Leader Append-Only", func() *cluster {
			c := elected()
			c.nodes[1].log = nil
			c.after("S1 drops its log", 1)
			return c
		}},
		{"Log Matching", func() *cluster { // the same entry (2, term 2) after different entries
			return newClusterFrom(1,
				persistent{currentTerm: 2, log: []Entry{{1, []byte("a=1")}, {2, []byte("b=2")}}},
				persistent{currentTerm: 2, log: []Entry{{1, []byte("a=9")}, {2, []byte("b=2")}}})
		}},
		{"persistence", func() *cluster {
			c := elected()
			c.nodes[2].votedFor = 3 // S2 voted for S1 in term 1
			c.after("S2 changes its vote", 2)
			return c
		}},
	} {
		v := tc.broken().check.violations
		if len(v) == 0 || !strings.HasPrefix(v[0], tc.property+":") {
			t.Errorf("%s: the checker reported %q", tc.property, v)
		}
	}
}
