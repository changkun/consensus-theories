package raft_test

import (
	"fmt"
	"math/rand/v2"

	"changkun.de/x/consensus-theories/raft"
)

// Example drives three nodes by hand, through the package's public API only:
// a network that delivers every message at once, and a clock that ticks all
// nodes together.
func Example() {
	nodes := make([]*raft.Node, 4) // nodes[1..3]
	for id := 1; id <= 3; id++ {
		nodes[id] = raft.NewNode(raft.Config{ID: id, N: 3, ElectionTimeout: 10, HeartbeatInterval: 3,
			Rand: rand.New(rand.NewPCG(1, uint64(id)))})
	}
	// deliver hands every message to its receiver until no node has more to send.
	deliver := func() {
		for sent := true; sent; {
			sent = false
			for _, from := range nodes[1:] {
				for _, m := range from.Messages() {
					nodes[m.To].Step(m)
					sent = true
				}
			}
		}
	}

	leader := 0
	for leader == 0 {
		for _, n := range nodes[1:] {
			n.Tick()
		}
		deliver()
		for id := 1; id <= 3; id++ {
			if nodes[id].Role() == raft.Leader {
				leader = id
			}
		}
	}
	fmt.Printf("S%d leads term %d\n", leader, nodes[leader].Term())

	nodes[leader].Propose([]byte("x=1"))
	deliver()
	for range 3 { // until the next heartbeat, which tells the followers x=1 is committed
		nodes[leader].Tick()
	}
	deliver()
	for id := 1; id <= 3; id++ {
		x, _ := nodes[id].Get("x")
		fmt.Printf("S%d: x=%s\n", id, x)
	}
	// Output:
	// S3 leads term 1
	// S1: x=1
	// S2: x=1
	// S3: x=1
}
