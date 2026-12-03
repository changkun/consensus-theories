# A minimal Raft in Go

The Raft consensus algorithm of Ongaro and Ousterhout, ["In Search of an Understandable
Consensus Algorithm (Extended Version)"](https://raft.github.io/raft.pdf) (2014),
implemented from the paper's Figure 2 and sections 5.1 to 5.4 for the book
共识理论 (Consensus Theories), whose chapter on Raft walks through this code. It uses the
Go standard library only.

A `Node` is a deterministic state machine with no goroutines, timers, or I/O. The caller
drives it with three events and collects what it wants to send:

```go
n := raft.NewNode(raft.Config{ID: 1, N: 5, ElectionTimeout: 10, HeartbeatInterval: 3,
	Rand: rand.New(rand.NewPCG(seed, 1))})
n.Tick()                  // one unit of time passes
n.Step(m)                 // a message arrived
n.Propose([]byte("x=1"))  // a client command; true if this node is the leader
for _, m := range n.Messages() { /* deliver m to node m.To, or not */ }
```

Time is counted in ticks, and the election timeout is the only randomness, drawn from the
source in `Config`, so every run is reproducible from a seed. The state machine is a
key-value map; a command is `key=value`. `example_test.go` drives three nodes by hand.

## Files

| File | What it holds |
|---|---|
| `message.go` | `Entry`, `Message` (the two RPCs as four kinds of message), `Role`, `Config` |
| `raft.go` | `Node`: the persistent and volatile state of Figure 2 and every rule of it |
| `cluster_test.go` | the simulated network: a cluster of nodes and the messages in flight |
| `check_test.go` | the checker of the five properties of Figure 3, run after every event, and a test that breaks properties by hand to see each check fire |
| `safety_test.go` | the random scheduler, the property tests, the rules switched off, determinism |
| `scenario_test.go` | scripted runs: election, split vote, replication, Figures 7 and 8 |
| `liveness_test.go` | a leader and a committed command once the faults stop |
| `example_test.go` | the public API, used by hand |

## Figure 2, rule by rule

Each rule is quoted in a comment above the code that carries it out.

| Figure 2 | Code |
|---|---|
| Persistent state: currentTerm, votedFor, log[] | `persistent` in raft.go; `Restart` keeps it and nothing else |
| Volatile state: commitIndex, lastApplied; on leaders: nextIndex[], matchIndex[] | `volatile` in raft.go; leaders' part set in `becomeLeader` |
| RequestVote arguments and results | `Message`: `Term`, `From` (candidateId), `LastLogIndex`, `LastLogTerm`; reply `Term`, `VoteGranted` |
| RequestVote receiver, steps 1 and 2 | `handleRequestVote`; the up-to-date test of §5.4.1 in `candidateUpToDate` |
| AppendEntries arguments and results | `Message`: `Term`, `From` (leaderId), `PrevLogIndex`, `PrevLogTerm`, `Entries`, `LeaderCommit`; reply `Term`, `Success`, plus `MatchIndex` (see below) |
| AppendEntries receiver, steps 1 to 5 | `handleAppendEntries` |
| All servers: apply while commitIndex > lastApplied | `applyCommitted` |
| All servers: a term T > currentTerm makes a server a follower in T | `Step`, `becomeFollower` |
| Followers: election timeout without hearing from the leader or granting a vote | `Tick`; the timer is reset in `handleAppendEntries` and `handleRequestVote` |
| Candidates: on conversion, increment term, vote for self, reset timer, ask all | `startElection` |
| Candidates: votes from a majority, become leader | `handleRequestVoteReply`, `countVotes`, `becomeLeader` |
| Candidates: AppendEntries from the new leader, become follower | `handleAppendEntries` |
| Candidates: election timeout, start a new election | `Tick` |
| Leaders: heartbeat upon election and during idle periods | `becomeLeader`, `Tick` |
| Leaders: append a client's command to the local log | `Propose` |
| Leaders: send entries starting at nextIndex | `sendAppendEntries`, on every heartbeat, proposal, and rejection |
| Leaders: on success update nextIndex and matchIndex; on failure decrement nextIndex and retry | `handleAppendEntriesReply` |
| Leaders: commit N if a majority has matchIndex ≥ N and log[N].term == currentTerm | `advanceCommitIndex` |

Figure 2 describes RPCs; here the network may lose, delay, reorder, and duplicate every
message, so a few things Figure 2 leaves to the RPC layer are explicit:

- A success reply to AppendEntries carries `MatchIndex`, the index up to which the
  follower's log now matches the leader's (prevLogIndex plus the number of entries); a
  rejection echoes `PrevLogIndex`. The leader ignores replies from an earlier term, never
  moves matchIndex back, and acts on a rejection only if it answers its latest probe.
- A candidate records who voted, so a duplicated vote is not counted twice.
- A crash can only fall between two events, so whatever an event changes in the
  persistent state is on "stable storage" before any message it produced is sent.
- `Propose` returns once the leader has appended the command; it does not wait for the
  command to be applied. A caller watches the state machine.
- A new leader does not append a no-op entry (that is §8, for reads), so entries of
  earlier terms are committed when the leader commits its first entry of its own term.

## Figure 3, property by property

`check_test.go` checks these after every event of every test, scripted or random:

| Figure 3 | Check |
|---|---|
| Election Safety | `electionSafety`: one leader per term over the whole run |
| Leader Append-Only | `logChanges`: a leader's log only grows while it leads |
| Log Matching | `logChanges`, `logMatching`: logs that agree at (index, term) agree before it |
| Leader Completeness | `leaderCompleteness`: every leader holds the entries committed in earlier terms |
| State Machine Safety | `stateMachineSafety`: no two applications differ at one index |

and `persistence`, `restarted`: currentTerm never decreases, a vote cast in a term is never
changed or forgotten, and a restart keeps the persistent state. An entry counts as
committed when a leader moves its commitIndex over it, never by counting replicas.

## Running the tests

```bash
go vet ./... && go test ./...      # everything, about 2 seconds
go test -race ./...                # about 30 seconds
make test-go                       # vet and test, from the root of the book's repository
```

The property tests take flags:

| Flag | Default | Meaning |
|---|---|---|
| `-seeds` | 500 | seeds per cluster size (3 and 5 nodes) in `TestSafety` |
| `-steps` | 3000 | events per random run |
| `-search` | 5000 | seeds to search when a rule of §5.4 is switched off |
| `-seed` | | run one seed only, and log its trace |

For a longer search: `go test -run TestSafety -seeds 20000 -steps 10000`.

### Replaying a failing seed

A failing `TestSafety` names the seed, the event, the property, and the command to replay it:

```text
seed 1234, event 873: Leader Completeness: S2, leader in term 9, lacks the entry ...
replay: go test -run 'TestSafety/N5' -seed 1234 -v
```

With `-seed`, the run logs a trace: one line per event, numbered as in the failure
message, followed by the state of every node: its role (`f`, `c`, `l`, or `x` while
crashed), term, vote, commitIndex, and the terms of its log entries. The same flag works
for `TestWithoutCurrentTermCommitRule` and `TestWithoutElectionRestriction`.

## The random scheduler, and the two rules switched off

The scheduler picks at each event: deliver any message in flight (55%), lose one (5%),
duplicate one (2%), tick all clocks (18%), tick one clock (5%), propose a command (5%;
after half of the proposals that a leader takes, the leader is cut off with a minority,
the start of the paper's Figure 8), crash or restart a node (5%), heal or split the
network (5%).

A check that never fails proves nothing, so the tests switch off each rule of §5.4 and
expect the same scheduler to break a property:

- Without the election restriction (§5.4.1), about 9 in 10 seeds break Leader
  Completeness: a node with a short log wins and overwrites committed entries.
- Without the commit rule (§5.4.2), about 5 in 100 seeds with 3 nodes and 2 in 1000 with
  5 nodes break Leader Completeness, in the pattern of Figure 8. `scenario_test.go` plays
  Figure 8 itself with the rule off and gets both Leader Completeness and State Machine
  Safety violations.

## Left out on purpose

Log compaction and snapshots (§7), cluster membership changes (§6), client sessions and
exactly-once semantics, read-only queries and their optimizations (§8), batching and
pipelining of AppendEntries, and writing the persistent state to a disk.
