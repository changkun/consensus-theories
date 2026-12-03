package raft

import (
	"fmt"
	"math/rand/v2"
	"testing"
)

// TestLiveness is a smoke test of progress, which Raft promises only when the
// network behaves (§5.6). Each run starts with a stretch of the random
// scheduler's faults. Then the faults stop: the network heals, every crashed
// node restarts, and the cluster runs in rounds in which every message in
// flight is delivered and then every clock ticks. Within a bounded number of
// ticks there must be a leader that every node follows, and a command proposed
// to it must be applied on every node.
func TestLiveness(t *testing.T) {
	const faults, bound = 1000, 20 * electionTimeout
	for _, n := range []int{3, 5} {
		t.Run(fmt.Sprintf("N%d", n), func(t *testing.T) {
			worstElect, worstApply := 0, 0
			for seed := uint64(1); seed <= 100; seed++ {
				c := newCluster(n, seed)
				s := &scheduler{c: c, rng: rand.New(rand.NewPCG(seed, 0))}
				for range faults {
					s.step()
				}
				c.heal()
				for id := 1; id <= n; id++ {
					if c.down[id] {
						c.restart(id)
					}
				}
				elect := 0
				for ; !c.settled(); elect++ {
					if elect == bound {
						t.Fatalf("seed %d: no settled leader after %d ticks", seed, bound)
					}
					c.tickAll()
					c.deliverAll()
				}
				leader := c.leader()
				c.propose(leader, "live=yes")
				apply := 0
				for ; !c.appliedEverywhere("live", "yes"); apply++ {
					if apply == bound {
						t.Fatalf("seed %d: live=yes not applied everywhere after %d ticks", seed, bound)
					}
					c.tickAll()
					c.deliverAll()
				}
				requireSafe(t, c)
				worstElect, worstApply = max(worstElect, elect), max(worstApply, apply)
			}
			t.Logf("100 seeds: a settled leader within %d ticks, the command applied everywhere %d ticks later at most",
				worstElect, worstApply)
		})
	}
}

// settled reports whether exactly one node leads and every node is in its term.
func (c *cluster) settled() bool {
	leader := c.leader()
	if leader == 0 {
		return false
	}
	for id := 1; id <= c.size(); id++ {
		n := c.nodes[id]
		if n.currentTerm != c.nodes[leader].currentTerm || (id != leader && n.role == Leader) {
			return false
		}
	}
	return true
}

func (c *cluster) appliedEverywhere(key, value string) bool {
	for id := 1; id <= c.size(); id++ {
		if v, _ := c.nodes[id].Get(key); v != value {
			return false
		}
	}
	return true
}
