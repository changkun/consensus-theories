package raft

import (
	"flag"
	"fmt"
	"math/rand/v2"
	"slices"
	"strings"
	"testing"
)

// Property tests: a seeded random scheduler plays the network and the failures
// against a cluster for thousands of events, and the checker looks at the
// properties of the paper's Figure 3 after every one of them.

var (
	flagSeed   = flag.Uint64("seed", 0, "run the property tests on this seed only, and log its trace")
	flagSeeds  = flag.Int("seeds", 500, "seeds per cluster size in TestSafety")
	flagSteps  = flag.Int("steps", 3000, "events per random run")
	flagSearch = flag.Int("search", 5000, "seeds to search for a violation when a rule of §5.4 is off")
)

// safe is the algorithm as the paper gives it; each of the other two switches
// off one rule of §5.4.
var (
	safe              = rules{electionRestriction: true, currentTermCommit: true}
	noCurrentTermRule = rules{electionRestriction: true, currentTermCommit: false}
	noElectionRule    = rules{electionRestriction: false, currentTermCommit: true}
)

// scheduler plays the adversary: at every event it picks, with these chances
// per thousand,
//
//	550  deliver a message in flight, any one, so messages are delayed and reordered
//	 50  lose a message
//	 20  duplicate a message, to be delivered sooner or later
//	180  advance every running clock by one tick
//	 50  advance one clock alone: clocks drift
//	 50  propose a command, to a leader three times in four; half the time the
//	     leader is then cut off with a minority, so the new entry reaches few
//	     followers, as at the start of the paper's Figure 8
//	 50  crash a node (a leader, half the time) or restart a crashed one
//	 50  heal the network (two times in three) or split it in two at random
//
// With no message in flight, the first three become a tick of all clocks.
type scheduler struct {
	c        *cluster
	rng      *rand.Rand
	restarts int
}

func (s *scheduler) step() {
	c, rng, n := s.c, s.rng, s.c.size()
	pick := func(ids []int) int { return ids[rng.IntN(len(ids))] }
	var up, down, leaders []int
	for id := 1; id <= n; id++ {
		switch {
		case c.down[id]:
			down = append(down, id)
		case c.nodes[id].role == Leader:
			leaders = append(leaders, id)
			up = append(up, id)
		default:
			up = append(up, id)
		}
	}
	switch x := rng.IntN(1000); {
	case x < 550 && len(c.net) > 0:
		c.deliver(rng.IntN(len(c.net)))
	case x < 600 && len(c.net) > 0:
		c.drop(rng.IntN(len(c.net)))
	case x < 620 && len(c.net) > 0:
		c.duplicate(rng.IntN(len(c.net)))
	case x < 800:
		c.tickAll()
	case x < 850:
		c.tick(pick(up))
	case x < 900:
		to := pick(up)
		if len(leaders) > 0 && rng.IntN(4) > 0 {
			to = pick(leaders)
		}
		c.cmds++
		if c.propose(to, fmt.Sprintf("k%d=%d", c.cmds%3, c.cmds)) && rng.IntN(2) == 0 {
			size := 1 + rng.IntN(n/2) // the leader and others, at most n/2 in all
			minority, rest := []int{to}, []int{}
			for _, i := range rng.Perm(n) {
				switch id := i + 1; {
				case id == to:
				case len(minority) < size:
					minority = append(minority, id)
				default:
					rest = append(rest, id)
				}
			}
			c.partition(minority, rest)
		}
	case x < 950:
		// Keep a majority running most of the time, or nothing gets committed.
		if len(down) > 0 && (rng.IntN(2) == 0 || len(up) <= n/2+1) {
			c.restart(pick(down))
			s.restarts++
		} else if len(up) > n/2+1 || rng.IntN(3) == 0 {
			victim := pick(up)
			if len(leaders) > 0 && rng.IntN(2) == 0 {
				victim = pick(leaders)
			}
			c.crash(victim)
		}
	default:
		if rng.IntN(3) > 0 {
			c.heal()
			return
		}
		var a, b []int
		for id := 1; id <= n; id++ {
			if rng.IntN(2) == 0 {
				a = append(a, id)
			} else {
				b = append(b, id)
			}
		}
		c.partition(a, b)
	}
}

type runResult struct {
	violation string // the first property that failed, or ""
	step      int    // the event after which it failed
	committed int    // entries committed by the end of the run
	leaders   int    // terms that had a leader
	restarts  int
	trace     []string
}

// randomRun plays one random schedule of steps events on a cluster of n nodes
// that follow the given rules. Everything in it follows from the seed, so a
// failing run can be replayed.
func randomRun(seed uint64, n, steps int, r rules, tracing bool) runResult {
	c := newCluster(n, seed)
	c.tracing = tracing
	for id := 1; id <= n; id++ {
		c.nodes[id].rules = r
	}
	s := &scheduler{c: c, rng: rand.New(rand.NewPCG(seed, 0))}
	res := runResult{}
	for res.step < steps && len(c.check.violations) == 0 {
		res.step++
		c.step = res.step
		s.step()
	}
	if v := c.check.violations; len(v) > 0 {
		res.violation = v[0]
	}
	res.committed = len(c.check.committed)
	res.leaders = len(c.check.leaderOf)
	res.restarts = s.restarts
	res.trace = c.trace
	return res
}

func seeds(count int) []uint64 {
	if *flagSeed != 0 {
		return []uint64{*flagSeed}
	}
	s := make([]uint64, count)
	for i := range s {
		s[i] = uint64(i + 1)
	}
	return s
}

func logTrace(t *testing.T, r runResult) {
	if *flagSeed != 0 {
		t.Logf("trace of seed %d:\n%s", *flagSeed, strings.Join(r.trace, "\n"))
	}
}

// TestSafety runs the algorithm as the paper gives it on random schedules, and
// fails at the first event after which a property of Figure 3 does not hold.
func TestSafety(t *testing.T) {
	for _, n := range []int{3, 5} {
		t.Run(fmt.Sprintf("N%d", n), func(t *testing.T) {
			runs, committed, leaders, restarts, idle := 0, 0, 0, 0, 0
			for _, seed := range seeds(*flagSeeds) {
				r := randomRun(seed, n, *flagSteps, safe, *flagSeed != 0)
				logTrace(t, r)
				if r.violation != "" {
					t.Fatalf("seed %d, event %d: %s\nreplay: go test -run 'TestSafety/N%d' -seed %d -v",
						seed, r.step, r.violation, n, seed)
				}
				runs++
				committed += r.committed
				leaders += r.leaders
				restarts += r.restarts
				if r.committed == 0 {
					idle++
				}
			}
			t.Logf("%d runs of %d events: %d entries committed, %d terms with a leader, %d restarts; %d runs committed nothing",
				runs, *flagSteps, committed, leaders, restarts, idle)
			// The checks are not vacuous: leaders are elected and replaced, and
			// most runs commit entries.
			if *flagSeed == 0 && (idle > runs/10 || leaders < 3*runs) {
				t.Errorf("too little happened: %d of %d runs committed nothing, %d leaders in all", idle, runs, leaders)
			}
		})
	}
}

// A check that never fails proves nothing. With either rule of §5.4 switched
// off, the same scheduler must lead to a violation. Each test searches seeds in
// order and stops at the first one that breaks a property.

func TestWithoutCurrentTermCommitRule(t *testing.T) { expectViolation(t, noCurrentTermRule) }

func TestWithoutElectionRestriction(t *testing.T) { expectViolation(t, noElectionRule) }

func expectViolation(t *testing.T, r rules) {
	for _, n := range []int{3, 5} {
		t.Run(fmt.Sprintf("N%d", n), func(t *testing.T) {
			for _, seed := range seeds(*flagSearch) {
				res := randomRun(seed, n, *flagSteps, r, *flagSeed != 0)
				logTrace(t, res)
				if res.violation != "" {
					t.Logf("seed %d, event %d: %s", seed, res.step, res.violation)
					return
				}
			}
			t.Errorf("no violation found in %d seeds", len(seeds(*flagSearch)))
		})
	}
}

// TestDeterminism replays a seed and expects the very same run: no map order,
// clock, or goroutine leaks into a node.
func TestDeterminism(t *testing.T) {
	a := randomRun(7, 5, 2000, safe, true)
	b := randomRun(7, 5, 2000, safe, true)
	if len(a.trace) == 0 || !slices.Equal(a.trace, b.trace) {
		t.Fatal("two runs of seed 7 differ")
	}
}
