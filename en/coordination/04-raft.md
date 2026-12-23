---
status: done
synopsis: "Several servers hold copies of the same data and must execute writes in the same order. How do they agree on that order, and lose no confirmed write when the leading server crashes? This chapter explains how Multi-Paxos and Raft do it, and proves why Raft is correct."
brief:
  question:
    - "How does a set of servers agree on the order of a sequence of commands, so that commands already committed are not lost when the leader crashes and is replaced?"
  ideas:
    - "Each position of the log is decided separately. A long-lived leader completes the first phase once for all positions, and from then on each command takes one round of messages (@sec-rf-log)."
    - "A leader is elected by a majority vote, and each leadership has an increasing number, its term. Servers that hear nothing from the leader for a random length of time start an election (@sec-rf-election)."
    - "With new entries the leader sends the position and term of the entry before them, and a server whose log disagrees rejects them. So logs that match at one place match everywhere before it (@sec-rf-replication)."
    - "Servers do not vote for a candidate whose log is older than their own, and a leader counts copies only for entries of its own term. Together these rules make every new leader hold every committed entry (@sec-rf-safety)."
  evidence:
    - "**Theorem:** If servers can only crash, stored state is never lost, and the membership is fixed, an entry committed by the rules is in the log of every later leader (@sec-rf-safety)."
    - "**Counterexample:** Remove either of these two rules, and some order of messages overwrites a committed entry (@sec-rf-safety)."
    - "**Argument:** Howard and Mortier argue that Paxos and Raft differ only in how the leader is elected, and that neither is significantly easier to understand (@sec-rf-compare)."
  open:
    - "**Limit:** Slow messages never cause a wrong result, but the system pauses while the leader is replaced. How long to wait before giving up on a leader takes an estimate of the network (@sec-rf-limits)."
    - "**Limit:** Switching directly to a new list of servers can produce two majorities with no common member. Changing one server at a time also once had a bug (@sec-rf-membership)."
sources:
  - "Lamport 2001"
  - "Ongaro, Ousterhout 2014"
  - "Ongaro 2014"
  - "Ongaro 2015"
  - "Chandra, Griesemer, Redstone 2007"
  - "Howard, Mortier 2020"
  - "Van Renesse, Altinbuken 2015"
---
# From one value to a log: Multi-Paxos and Raft {#sec-log}

A database keeps the same data on three servers, each called a replica. Writes arrive one after another. Every write has to be executed on every replica, and all replicas must execute the writes in the same order. If two writes change the same key, a different order leaves the replicas holding different values in the end. Moot, this book's fictional open-source distributed key-value store, is such a database (see @sec-prologue-case). @sec-paxos gets a set of processes to agree on one value and guarantees that the decision is never overturned. Moot needs more: agreement on the order of a long sequence of writes.

The most direct approach is to number the writes and run single-decree Paxos once for each number. This is correct, but every write then has to go through both phases. Multi-Paxos and Raft both let one server propose the writes over a long period; it is called the **leader**. This saves the repeated work, and in the normal case each decision takes only one round of messages. The price is that a leader must be elected, and replaced when it crashes, and that no command already decided may be lost in the replacement. Most of this chapter is about how Raft achieves the last of these, and why it is correct.

## Replicated logs and Multi-Paxos {#sec-rf-log}

The standard way to make several servers behave like one is state machine replication (@sec-im-replication). Every server runs the same deterministic state machine: the same command executed in the same state always gives the same result. The servers start from the same initial state and execute the same commands in the same order. What remains to be agreed on is only the order of the commands. Lamport's way is to run a sequence of separate instances of single-decree Paxos, the value decided by the $i$th instance being the $i$th command. Each server plays all the roles, proposer, acceptor, and learner, in each instance [@lamport2001paxos, §3]. The ordered sequence of commands is called the **replicated log**. A command occupies one **log entry** of the log, and the position of the entry is its **index**, starting from 1. An entry of the log that has been decided never changes (@thm-px-safety). To change the value of a key, a new write is decided at a later position. It changes the value in the state machine, not an entry of the log.

If every instance goes through both phases, every command takes two rounds of messages. Lamport's observation is that the value to be proposed is not fixed until phase 2 [@lamport2001paxos, §3]. Phase 1 only obtains promises from a majority of acceptors and learns what they have accepted. It has nothing to do with the value that will be proposed (step 3 of @alg-px-paxos). So a single proposer can complete phase 1 for all instances at once, using one number $b$. An acceptor includes accepted proposals only for the instances in which it has accepted a phase 2 message; for all the other instances, one short reply is enough. From then on, as long as $b$ has not been superseded by a higher number, each new command needs only phase 2. All that a command has to wait for is the phase-2 quorum (@sec-px-flexible).

This proposer, which issues proposals over a long period, is the distinguished proposer mentioned at the end of @sec-px-liveness. Lamport calls it the leader here. In all instances, it is the only proposer that tries to issue proposals. Clients send commands to it, and it decides where in the sequence each command goes [@lamport2001paxos, §3]. Failure of the leader and election of a new one should be rare events, so the effective cost of executing a command is only the cost of phase 2. Chandra et al. call this way of chaining instances together Multi-Paxos [@chandra2007paxos, §4].

When a new leader takes over, the log may have gaps, because a leader can propose the next command without waiting for the previous one to be decided. It can propose command 142 before command 141 has been decided. If all the messages for command 141 are lost and the leader crashes right afterwards, while command 142 has been decided, position 141 stays empty [@lamport2001paxos, §3]. However many commands a leader may run ahead, a gap is at most one less than that number.

::: {.example #ex-rf-gap title="Gaps when a new leader takes over"}
This is Lamport's example [@lamport2001paxos, §3]. The previous leader has just crashed, and the new leader, as a learner, already knows commands 1–134, 138, and 139. It completes phase 1 for instances 135–137 and for every instance after 139. The replies, and what it then does, are as follows.

| Index | What the new leader knew before | Replies in phase 1 | What the new leader proposes in phase 2 |
|---|---|---|---|
| 1–134 | decided commands | not needed | not needed |
| 135 | nothing | some acceptor has accepted a command | that command (adoption rule) |
| 136, 137 | nothing | no accepted proposal | no-op |
| 138, 139 | decided commands | not needed | not needed |
| 140 | nothing | some acceptor has accepted a command | that command (adoption rule) |
| 141 on | nothing | no accepted proposal | new client commands, one after another |

Once command 135 has been decided, the servers can execute commands up to 135. Commands 138–140 cannot be executed until commands 136 and 137 have been decided, since the state machine must execute in order. The leader could put the next two client commands into these two positions. Lamport's way is to fill them at once with a **no-op**, a command that leaves the state unchanged.
:::

If the election goes wrong and several servers are in the leader state at once, they may propose different commands in the same instance. The instance may then go a long time without being decided [@lamport2001paxos, §3]. But no two servers ever reach different conclusions about command $i$; electing a single leader serves only to ensure progress.

The fault-tolerant log that Chandra et al. built for Google's Chubby works the same way [@chandra2007paxos, §3, §4.2]. As long as the leader (the paper calls it the master) does not change, later instances omit the propose messages (the paper's name for the prepare requests of phase 1). Each instance then needs only a single write to disk on each replica.

## How Raft divides the problem {#sec-rf-raft}

Ongaro and Ousterhout see two drawbacks in Paxos: it is difficult to understand, and it is not a good foundation for building implementations. One reason for the second is that there is no widely agreed-upon algorithm for Multi-Paxos; Lamport only sketched approaches to many values [@ongaro2014search, §3]. The section and figure numbers of this paper given in this chapter all follow its extended version. In designing Raft they made understandability their most important goal, and used two techniques [@ongaro2014search, §4]. One is to decompose the problem into leader election, log replication, safety, and membership changes, handled separately. The other is to reduce the state space to be considered, for instance by not allowing logs to have holes. Gaps like those of @ex-rf-gap do not occur in Raft.

Raft calls the processes that take part in consensus **servers**; each holds a log and a state machine, that is, a replica. At any given time a server is in one of three states: leader, **follower**, or **candidate** [@ongaro2014search, §5.1]. In normal operation there is exactly one leader and all the other servers are followers. Followers only respond to leaders and candidates, the leader handles all client requests, and candidate is a transitional state used to elect a new leader.

Time is divided into **terms** of arbitrary length, numbered with consecutive integers [@ongaro2014search, §5.1]. Each term begins with an election. If a candidate wins the election, it serves as leader for the rest of the term. If the votes are split and no one wins, the term ends with no leader. Each server stores the latest term it knows of, currentTerm, which only ever increases. Every message between servers carries the sender's term. A server that receives a larger term updates its own to that value. A leader or candidate that finds its term out of date immediately reverts to follower. A server that receives a request with a smaller term rejects it. To **reject** a request here is to reply false, with the receiver's term in the reply. Unlike an acceptor in @sec-paxos, which ignores a request, a server that rejects lets the out-of-date sender learn the larger term.

Terms play the role of the proposal numbers $b$ of @sec-paxos. They order the leaders that appear one after another, and they let a receiver recognize messages from an out-of-date leader. How each of the two algorithms ensures that a number has at most one leader is shown in @sec-rf-compare.

Raft's basic algorithm needs only two kinds of message [@ongaro2014search, §5.1]. **RequestVote** is sent by candidates during elections. **AppendEntries** is sent by the leader to replicate log entries; when it carries no entries, it serves as a **heartbeat**. The paper writes both as remote procedure calls. The simulation and the Go implementation of this chapter write them as two kinds of request and two kinds of reply. The network may lose, delay, duplicate, or reorder any of these messages.

Each server has three pieces of **persistent state**, which survives a crash [@ongaro2014search, Figure 2]. They are currentTerm; the candidate it voted for in the current term, written votedFor, which may be null; and the log. The paper requires them to be updated on stable storage before the server responds to requests. Everything else is state that may be lost in a crash: commitIndex, the highest index known to be committed, and lastApplied, the highest index applied to the state machine. A leader also keeps, for each follower, nextIndex, the index of the next entry to send to it, and matchIndex, the highest index known to be replicated on it.

Raft guarantees that each of the five properties of @tbl-rf-properties is true at all times [@ongaro2014search, Figure 3]. Election Safety is proved in @sec-rf-election, Leader Append-Only and Log Matching in @sec-rf-replication, and the last two in @sec-rf-safety.

::: {.table #tbl-rf-properties title="The five properties of Raft (Figure 3 of the paper)"}
| Property | Statement |
|---|---|
| Election Safety | at most one leader can be elected in a given term |
| Leader Append-Only | a leader never overwrites or deletes entries in its log; it only appends new entries |
| Log Matching | if two logs contain an entry with the same index and term, then the logs are identical in all entries up through that index |
| Leader Completeness | if an entry is committed in a given term, then it is present in the logs of the leaders of all later terms |
| State Machine Safety | if a server has applied an entry at a given index to its state machine, no other server applies a different entry at that index |
:::

## Leader election: terms, heartbeats, and timeouts {#sec-rf-election}

Leaders crash, and Raft detects this with heartbeats. When servers start up, they are all followers [@ongaro2014search, §5.2, Figure 2]. The leader sends periodic heartbeats to all followers. A follower waits at most for a period of time called the **election timeout**. If in that time it neither hears from the current leader nor grants a vote, it starts an election. The timeout is drawn at random from a fixed interval; the paper's example is 150–300 ms.

@alg-rf-election states the rules of election as this book's Go implementation (@sec-rf-go) has them. Time is counted in **ticks**. Each time a server restarts its timer, it draws a new timeout from the integers between `ElectionTimeout` and twice that value (excluding twice the value). In this chapter's examples `ElectionTimeout` is 10 ticks, and the leader sends a heartbeat every 3 ticks.

::: {.algorithm #alg-rf-election title="Leader election"}
Each server stores currentTerm and votedFor (persistent), and an election timer. $n$ is the total number of servers.

1. **Update the term.** When a server receives any message whose term is greater than currentTerm, it first sets currentTerm to that term, clears votedFor, and becomes a follower. It then handles the message by the rules below.
2. **Timeout.** The timer of a follower or candidate goes up by one each tick. When the count reaches the timeout drawn this time, the server starts an election. It becomes a candidate, increments currentTerm, sets votedFor to itself, draws a new timeout, and counts again from zero. It then sends RequestVote to every other server, with the index and term of the last entry of its log.
3. **Vote.** When a server receives RequestVote whose term is less than currentTerm, it rejects it. Otherwise it checks two things: votedFor is null or is this candidate, and the candidate's log is at least as up-to-date as its own (@def-rf-uptodate). If both hold, it sets votedFor to this candidate, resets its timer to zero, and replies granting the vote. If not, it rejects the request, and its timer is left as it is.
4. **Count.** When a candidate receives a reply granting a vote, and it is still a candidate and the reply's term equals currentTerm, it records which server voted. Once the servers recorded (itself included) number more than $n/2$, it becomes the leader. It sets each follower's nextIndex to its own last index plus one and matchIndex to 0, and immediately sends AppendEntries to all servers. All other replies are ignored.
5. **Heartbeat.** A leader has no election timer. Every fixed number of ticks it sends AppendEntries to all servers; when there are no new entries to send, this is the heartbeat.
6. **Recognize the leader.** When a server receives AppendEntries whose term is not less than currentTerm, it becomes a follower, so a candidate gives up its election. It resets its timer to zero, and then handles the message by @alg-rf-replication. AppendEntries with a smaller term is rejected, and the timer is left as it is.
:::

These are the rules of Figure 2 of the paper that concern elections. Messages may be lost and duplicated, so a candidate records who voted for it rather than counting replies. A reply with a different term belongs to another election and is ignored. The "at least as up-to-date" of step 3 is the subject of @sec-rf-safety; this section takes it to hold always.

Step 3 ensures that a server votes at most once in a term, and this gives the first property.

::: {.lemma #lem-rf-election-safety title="Election Safety"}
Consider any run of @alg-rf-election that satisfies the following assumptions. Servers can only crash and do nothing outside the algorithm. currentTerm and votedFor survive crashes, and any change an event makes to them is saved before any message sent by that event leaves the server. The content of messages is not corrupted. Then in each term at most one server becomes leader.
:::

::: {.proof}
If a server becomes the leader of term $t$, then by step 4 it has recorded more than $n/2$ servers that voted for it in term $t$. The other servers replied granting their votes in step 3, with replies of term $t$, and it voted for itself in step 2, when it entered term $t$.

A server votes at most once in a term. Its votedFor is written only in steps 2 and 3. Step 3 writes it only when it is null or already the same candidate. When step 2 writes it, the server has just entered a term it has never been in before (currentTerm only increases and survives crashes). The variable is cleared only in step 1, on entering a larger term. It is saved before the reply granting the vote leaves the server, and survives crashes, so a restart cannot let the server vote a second time in the same term.

Suppose two servers both became leaders of term $t$. By @lem-px-intersect, the two majorities that voted for them have at least one member in common. That member voted twice in term $t$, a contradiction.
:::

Below is a concrete run, taken from the default state of @fig-rf-cluster.

::: {.example .trace #ex-rf-failover title="Five servers: one election, one replacement"}
The five servers run on one clock, and in each tick the network delivers every message in transit. At the start the five draw timeouts of 11, 10, 15, 12, and 12 ticks (computed from the simulation's random seed). In the table, each server's state is written "role term", where L, F, and C stand for leader, follower, and candidate, and × marks a crash.

| Tick | What happens | S1 | S2 | S3 | S4 | S5 |
|---|---|---|---|---|---|---|
| 1–9 | No server's timeout expires; there is no leader | F 0 | F 0 | F 0 | F 0 | F 0 |
| 10 | S2's timeout expires first; it enters term 1 and starts an election; the other four all vote for it, and it is elected | F 1 | L 1 | F 1 | F 1 | F 1 |
| 11–25 | S2 sends a heartbeat every 3 ticks. At the end of tick 25, two client commands reach S2 and are replicated to every follower, and S2 commits up to index 2 | F 1 | L 1 | F 1 | F 1 | F 1 |
| 26–28 | The heartbeat of tick 28 tells the followers how far entries are committed; then S2 crashes | F 1 | × 1 | F 1 | F 1 | F 1 |
| 29–38 | The followers each wait for their timeouts; there is no leader | F 1 | × 1 | F 1 | F 1 | F 1 |
| 39 | The timeouts of S1 and S4 expire together, and both enter term 2; S3 and S5 vote for S1, and S1 is elected; S4 receives S1's heartbeat and becomes a follower | L 2 | × 1 | F 2 | F 2 | F 2 |
:::

Each of the two stretches without a leader is about as long as an election timeout. S2's last heartbeat is at tick 28. The followers stand for election only after a newly drawn timeout has run out in full; the shortest, those of S1 and S4, are 11 ticks. As the paper puts it, when the leader crashes, the system is unavailable for roughly the election timeout [@ongaro2014search, §5.6].

```{figure}
//| figure: rf-cluster
//| label: fig-rf-cluster
//| fig-cap: "Five Raft servers operated by the reader, running on one clock. The strip at the top shows each server's role and term in every tick: a solid bar is a leader (the number is its term), hatching is a candidate, a thin line is a follower, and a cross is a crash; gray bars in the row \"no leader\" mark the stretches without a leader that can commit. Below are the servers' logs, where an entry with a seal-red frame is committed; the row of a crashed server is drawn as a dashed frame with a cross, and when the network is cut, the servers on the minority side are drawn paler. The initial view stops at tick 68, and the first 39 ticks are the example in the text. You can advance the clock, send client commands, crash a server or bring it back (click it, or select it under \"Selected server\" and press the button), and cut off the leader and one follower; you can also switch to 3 servers or make all election timeouts equal, and either change starts the run over. Timeouts are drawn at random between 10 and 19 ticks, with a fixed random seed."
```

In @fig-rf-cluster, crash two more servers: the two that remain are not a majority, and however long they wait, they cannot elect a leader.

When several servers time out at the same time, each first votes for itself, and possibly none of them gets a majority of the votes [@ongaro2014search, §5.2]. That term has no leader, and the candidates wait for their timeouts to expire again and start over in the next term. Without extra measures, such split votes could repeat indefinitely. Raft's measure is the randomized timeout: in most cases only a single server times out first, wins the election, and sends heartbeats before any other server times out. A candidate draws a new timeout at the start of each election. In @fig-rf-cluster, change the election timeouts to "all 10 ticks". On one clock, the five servers time out together and request votes together every time, and the votes are split completely every time. After 60 ticks all five are candidates in term 6.

The paper measured this on five servers, with the leader crashed at a random moment within its heartbeat interval (half of the minimum election timeout) [@ongaro2014search, §9.3]. With the election timeout fixed at 150 ms, votes were split again and again, and elections always took longer than 10 seconds. With the timeout drawn at random between 150 and 155 ms, the median downtime fell to 287 ms.

## Log replication and Log Matching {#sec-rf-replication}

The leader appends a client's command to its log as a new entry and sends AppendEntries to the other servers in parallel. Once the entry has been safely replicated, it applies the entry to its state machine and returns the result to the client [@ongaro2014search, §5.3]. A follower's log may differ from the leader's: it may be missing some entries, or it may still hold entries that a former leader wrote and that were never committed.

Each entry records the term of the leader that created it. When the leader sends new entries, it includes the index and term of the entry that immediately precedes them, written prevLogIndex and prevLogTerm. If the follower's log has no entry with the same term at that index, the follower rejects them [@ongaro2014search, §5.3]. This is the **consistency check**. A leader that is rejected decrements nextIndex and tries again, until it reaches a point where the two logs match. Once the check passes, the follower deletes the entries after that point that conflict with the leader's and appends the leader's entries.

This book says that an entry is **committed** when some leader has advanced commitIndex to its index or beyond by step 5 of @alg-rf-replication. Step 5 counts replicas only for entries of the current term [@ongaro2014search, §5.4.2]; this book calls this rule the **commit rule**.
The paper puts it this way: an entry is committed once the leader that created it has replicated it on a majority of the servers. It is then safe to apply it to the state machine [@ongaro2014search, §5.3]. The words "the leader that created it" carry the condition of the current term. Why the commit rule is needed is shown in @sec-rf-safety.

::: {.algorithm #alg-rf-replication title="Log replication"}
The leader keeps nextIndex[$j$] and matchIndex[$j$] for each follower $j$, initialized as in step 4 of @alg-rf-election. Every server keeps commitIndex and lastApplied, both 0 at the start. Every log has, at index 0, an empty entry of term 0.

1. **Append.** When the leader receives a client command, it appends the command, together with its currentTerm, as a new entry at the end of its log. It then sends AppendEntries to each follower. The leader never deletes or rewrites entries in its own log.
2. **Send.** The AppendEntries sent to follower $j$ carries the leader's term and its commitIndex. It carries prevLogIndex, which is nextIndex[$j$] − 1, and prevLogTerm, the term of the leader's log at that index. And it carries all entries of the leader's log from nextIndex[$j$] to the end (possibly none).
3. **Check and receive.** A follower handles AppendEntries (after step 6 of @alg-rf-election) as follows. If its log has no entry of term prevLogTerm at prevLogIndex, it rejects the message, with prevLogIndex in the reply. Otherwise it goes through the entries of the message one by one. If its log already has an entry of the same term at that index, it skips the entry. If the term differs, there is a conflict: it deletes this entry and all that follow it, and appends the remaining entries of the message. If its log has come to an end, it simply appends them. Only a conflict deletes entries. Then, if the leader's commitIndex is greater than its own, it sets commitIndex to the smaller of that and prevLogIndex plus the number of entries in the message. It replies with success, giving prevLogIndex plus the number of entries in the message, the highest index known to match the leader's log.
4. **Handle the reply.** The leader handles a reply only if it is still leader and the reply's term equals currentTerm. On success, if the index in the reply is greater than matchIndex[$j$], it sets matchIndex[$j$] to that index and nextIndex[$j$] to that index plus one; then it does step 5. On a rejection, it checks whether this is the reply to its latest probe: the prevLogIndex in the reply equals nextIndex[$j$] − 1 and is greater than matchIndex[$j$]. If so, it decrements nextIndex[$j$] and resends by step 2.
5. **Commit.** The leader looks for an index $i$ greater than commitIndex that meets two conditions. The entry at $i$ in its log has a term equal to currentTerm, and more than $n/2$ servers, the leader included, have a matchIndex not less than $i$. If there is one, it sets commitIndex to the largest such $i$.
6. **Apply.** Each server applies the entries after lastApplied up to commitIndex to its state machine, one at a time in index order.
:::

Messages here may arrive late, be duplicated, and be reordered. So step 4 never lets matchIndex move back, and lets nextIndex move back only on a rejection of the latest probe. The "only a conflict deletes entries" of step 3 is how Figure 2 has it, and here it is necessary. If a passing check replaced everything after prevLogIndex, a late, old message could delete entries that the leader may already have counted toward a commit.

The last sentence of step 1 is **Leader Append-Only**: no term has a second leader (@lem-rf-election-safety), and the deletions of step 3 happen only at followers. Log Matching follows from it and from the consistency check.

::: {.lemma #lem-rf-log-matching title="Log Matching"}
Make the assumptions of @lem-rf-election-safety, and assume also that logs survive crashes. Consider any run of @alg-rf-election and @alg-rf-replication. Take two logs, of different servers or of the same server at different times. If both have an entry of term $t$ at index $i$, then the two entries are the same entry, and the two logs are identical in all entries from index 1 to $i$. Moreover, in each log the terms of the entries never decrease from front to back.
:::

::: {.proof}
First, where entries of term $t$ come from. They are created only by the leader of term $t$, in step 1, and by @lem-rf-election-safety there is at most one such leader. It only appends at the end and never deletes its own entries, and after leaving term $t$ it creates no more of them. So at most one entry of term $t$ is ever created at each index. All other entries are copied unchanged from messages in step 3. So the entries of term $t$ at one index are all copies of the same entry.

The next claim is that any two logs that have ever existed, if they have entries with the same term at some index, are identical up to that index. The proof is by induction on every change of a log in the run. At the start every log is empty. A log changes in only two ways; a restart does not change it.

- The leader appends an entry of term $t$ at index $i$ in step 1. By the previous paragraph, no log has had an entry of term $t$ at index $i$ before, and the part below index $i$ has not changed. The property is preserved.
- A follower changes its log in step 3. Let $L$ be the leader's log when the leader sent the message, and let $i_0$ be the message's prevLogIndex. The message carries the entries of $L$ from $i_0 + 1$ to $i_1$. The check passed, so the follower's log has an entry at index $i_0$ with the same term as $L$'s. By the induction hypothesis the two are identical from 1 to $i_0$ (when $i_0 = 0$, the two share only the empty entry at index 0). After $i_0$, the entries the follower skips have the same terms as those of $L$, and by the induction hypothesis they are the same as $L$'s as well. At a conflict, or at the end of its log, it cuts off the rest and appends the entries of $L$. So whenever the log changes, the new log is exactly the first $i_1$ entries of $L$, a prefix of a log that has existed. The property is preserved.

That terms never decrease is also proved by induction on the changes of a log. No entry in a log has a term greater than the server's currentTerm, because a follower accepts only AppendEntries with a term not less than its currentTerm. So a leader appending at currentTerm does not break the order. A follower's changed log is a prefix of $L$.
:::

The key step of the induction is the consistency check: matching at one place implies matching at every place before it [@ongaro2014search, §5.3].

When a new leader is elected, a follower's log may differ from its own in several ways. Figure 7 of the paper shows six possibilities: missing entries (a, b), extra uncommitted entries (c, d), or both (e, f) [@ongaro2014search, Figure 7]. The example below puts them all into one run.

::: {.example .trace #ex-rf-repair title="Figure 7 of the paper: a new leader repairs six logs"}
Seven servers; a majority is 4. S1 holds the log at the top of Figure 7 of the paper, whose entries have the terms 1 1 1 4 4 5 5 6 6 6. S2 to S7 hold the follower logs (a) to (f), in that order. S5 was the leader of term 7 (S1, S2, and S3 voted for it in term 7), and it crashes first. S1's election timeout then expires; it starts an election for term 8, gets the votes of S2, S3, and S6, 4 votes with its own, and is elected. S4 does not vote for it, for the reason given in @sec-rf-safety. Once elected, S1 sets every nextIndex to 11, so its first AppendEntries all have prevLogIndex 10 and prevLogTerm 6. In the table, each server is followed by its label in Figure 7 of the paper, and logs list the terms of their entries. "Rejected" is the number of times S1's AppendEntries was rejected, "Passed at" is the prevLogIndex at which the check first passed, and "Deleted" gives the indices of the entries deleted.

| Server | Log at the start | Rejected | Passed at | Deleted |
|---|---|---|---|---|
| S2 (a) | 1 1 1 4 4 5 5 6 6 | 1 | 9 | none |
| S3 (b) | 1 1 1 4 | 6 | 4 | none |
| S4 (c) | 1 1 1 4 4 5 5 6 6 6 6 | 0 | 10 | 11 |
| S5 (d) | 1 1 1 4 4 5 5 6 6 6 7 7 | 0 | 10 | 11, 12 |
| S6 (e) | 1 1 1 4 4 4 4 | 5 | 5 | 6, 7 |
| S7 (f) | 1 1 1 2 2 2 3 3 3 3 3 | 7 | 3 | 4–11 |

S4's check passes the first time, yet its extra entry at index 11 is not deleted: a heartbeat carries no entries, and without a conflict nothing is deleted. When the client command y=8 arrives, S1 appends it at index 11 as an entry of term 8. S4, on receiving it, finds a conflict and replaces its entry with the new one. The successful replies of S2, S3, and S4 arrive one after another; together with S1 itself, that makes four of the seven, and S1 commits up to index 11. Then S5 recovers and receives S1's next AppendEntries, which carries y=8. The check passes at index 10, and S5's entries at indices 11 and 12, which conflict with the new entry, are deleted. In the end all seven logs are 1 1 1 4 4 5 5 6 6 6 8, committed up to index 11.
:::

```{figure}
//| figure: rf-repair
//| label: fig-rf-repair
//| fig-cap: "The run of @ex-rf-repair, one event at a time. Each row is a server's log; the number in a box is the entry's term, a box with a seal-red frame is a committed entry, and a triangle marks the nextIndex that S1 keeps for that server. At the start S5 has already crashed (dashed frame with a cross). The initial view is the step at which S6's successful reply has just reached S1, while S3 and S7 are still being moved back one entry at a time. This run is the same, event for event, as TestFigure7, a test of the book's Go implementation."
```

In @fig-rf-repair, S7's triangle has to move back 7 times. The paper mentions an optimization that skips a whole term at once [@ongaro2014search, §5.3]; this book's implementation does not make it.

## Safety: who may be elected, and what counts as committed {#sec-rf-safety}

Log Matching guarantees only that two logs that match at one place match at every place before it; it does not guarantee that the leader's log contains every committed entry. If a server that had missed committed entries were elected, it would overwrite those entries with new ones, and different state machines would execute different command sequences [@ongaro2014search, §5.4]. Raft rules this out with two rules: one restricts who may be elected, and the other determines when a leader may conclude that an entry is committed.

### The election restriction

The paper's reasoning is this: a candidate must get the votes of a majority of the servers, and every committed entry is present on some majority [@ongaro2014search, §5.4.1]. So as long as voters do not vote for a candidate whose log is older than their own, the winner will have every committed entry. This is not yet a proof. What the rule gives directly is only that the winner's log is at least as up-to-date as each voter's. To conclude that it has every committed entry also takes the commit rule and Log Matching. Ending (d) of @ex-rf-fig8 is an example in which this rule alone is not enough. What "older" means is defined as follows.

::: {.definition #def-rf-uptodate title="At least as up-to-date"}
Compare the last entries of two logs. If their terms differ, the log whose last entry has the later term is more up-to-date. If the terms are the same, the longer log is more up-to-date. Log $X$ is **at least as up-to-date as** log $Y$ if $Y$ is not more up-to-date than $X$ [@ongaro2014search, §5.4.1].
:::

Step 3 of @alg-rf-election uses exactly this comparison, which is why RequestVote carries the index and term of the candidate's last entry. The paper calls this rule the **election restriction**. It is why S4 rejects S1 in @ex-rf-repair: both last entries are of term 6, and S4's log is one entry longer.

### The commit rule

A leader knows that an entry from its current term is committed once that entry is stored on a majority of the servers [@ongaro2014search, §5.4.2]. For an entry from an earlier term, the leader cannot conclude that it is committed just because it is stored on a majority. Figure 8 of the paper gives a run, which @ex-rf-fig8 spells out as a concrete order of messages.

::: {.example .trace #ex-rf-fig8 title="Figure 8 of the paper: an old entry stored on a majority is overwritten"}
Five servers; at the start each log holds only one entry, of term 1 at index 1. Each row is the state after one step. A cell is written "role term: the terms of the entries", and × marks a crash. When the highest committed index grows, it is given at the end of "What happens". Steps 1–7 are (a) to (c) of Figure 8 of the paper; the run then splits into two endings, and each numbers its steps on from step 7. Both rules are in force.

| Step | What happens | S1 | S2 | S3 | S4 | S5 |
|---|---|---|---|---|---|---|
| 1 | (a) S1's election timeout expires first; every message is delivered | L 2: 1 | F 2: 1 | F 2: 1 | F 2: 1 | F 2: 1 |
| 2 | (a) S3, S4, and S5 are cut off; the command y=2 reaches S1 | L 2: 12 | F 2: 12 | F 2: 1 | F 2: 1 | F 2: 1 |
| 3 | (b) S1 crashes and the network heals; S5's election timeout expires | × 2: 12 | F 3: 12 | F 3: 1 | F 3: 1 | L 3: 1 |
| 4 | (b) S5 is cut off; the command z=3 reaches S5 | × 2: 12 | F 3: 12 | F 3: 1 | F 3: 1 | L 3: 13 |
| 5 | (c) S5 crashes, S1 recovers, and S4 is cut off; S1's election timeout expires | C 3: 12 | F 3: 12 | F 3: 1 | F 3: 1 | × 3: 13 |
| 6 | (c) S1's election timeout expires again | L 4: 12 | F 4: 12 | F 4: 12 | F 3: 1 | × 3: 13 |
| 7 | (c) The command w=4 reaches S1; every message it sends is lost | L 4: 124 | F 4: 12 | F 4: 12 | F 3: 1 | × 3: 13 |
| 8 | (d) S1 crashes, S5 recovers, and the network heals; S5's election timeout expires | × 4: 124 | F 4: 12 | F 4: 12 | F 4: 1 | C 4: 13 |
| 9 | (d) S5's election timeout expires again | × 4: 124 | F 5: 13 | F 5: 13 | F 5: 13 | L 5: 13 |
| 10 | (d) S1 recovers; S5 sends heartbeats | F 5: 13 | F 5: 13 | F 5: 13 | F 5: 13 | L 5: 13 |
| 11 | (d) The command v=5 reaches S5; then another heartbeat; committed up to index 3 | F 5: 135 | F 5: 135 | F 5: 135 | F 5: 135 | L 5: 135 |
| 8 | (e) S1 sends heartbeats, carrying w=4; committed up to index 3 | L 4: 124 | F 4: 124 | F 4: 124 | F 3: 1 | × 3: 13 |
| 9 | (e) S1 crashes, S5 recovers, and the network heals; S5's election timeout expires | × 4: 124 | F 4: 124 | F 4: 124 | F 4: 1 | C 4: 13 |
| 10 | (e) S5's election timeout expires again | × 4: 124 | F 5: 124 | F 5: 124 | F 5: 1 | C 5: 13 |
| 11 | (e) S2's election timeout expires | × 4: 124 | L 6: 124 | F 6: 124 | F 6: 124 | F 6: 124 |
| 12 | (e) The command u=6 reaches S2; then another heartbeat; committed up to index 4 | × 4: 124 | L 6: 1246 | F 6: 1246 | F 6: 1246 | F 6: 1246 |
:::

After step 6, y=2 of term 2 is on S1, S2, and S3, a majority. But S1's current term is 4, so by the commit rule it does not commit the entry. Ending (d) shows why this is necessary. S5's last entry (term 3) is more up-to-date than those of S2, S3, and S4, so S5 gets the votes of all three at step 9. Once elected, it overwrites y=2, which was never committed, with z=3. Without the commit rule, S1 would have committed y=2 at step 6, and this overwrite would delete a committed entry. Nor is the election restriction alone enough: S2 and S3, which vote for S5, both have y=2, and S5's log is more up-to-date than theirs yet lacks y=2.

In ending (e), S1 replicates w=4 of term 4 to S2 and S3 before it crashes (step 8). This commits w=4, and with it, indirectly, the y=2 before it, by Log Matching [@ongaro2014search, §5.4.2]. From then on the logs of S2 and S3 are more up-to-date than S5's, so they do not vote for it, and S2 is elected. Without the election restriction, S5 could be elected at step 10 and overwrite these two committed entries.

```{figure}
//| figure: rf-fig8
//| label: fig-rf-fig8
//| fig-cap: "The run of @ex-rf-fig8, step by step. Each row is a server's log; the number in a box is the entry's term, a magenta frame marks an entry that is new in this step, a box with a seal-red frame is a committed entry, and the row of a crashed server is drawn as a dashed frame with a cross; the top line says whether the network is cut. Under \"Protocol\" the commit rule or the election restriction can be removed, and under \"Ending\" either (d) or (e) can be selected. Without the commit rule, ending (d) deletes a committed entry at step 9; without the election restriction, ending (e) deletes two at step 10; the other four combinations delete no committed entry. The run of each combination is the same, event for event, as the same run in the book's Go implementation."
```

The commit rule is needed because log entries keep their original term numbers when a leader replicates entries from earlier terms [@ongaro2014search, §5.4.2]; @sec-rf-compare shows that Paxos does this differently.

### Committed entries are not lost

Together the two rules give Leader Completeness; the proof follows the paper's argument [@ongaro2014search, §5.4.3]. "Election step 3" means step 3 of @alg-rf-election, "replication step 5" means step 5 of @alg-rf-replication, and so on.

::: {.theorem #thm-rf-completeness title="Leader Completeness"}
Consider any run of @alg-rf-election and @alg-rf-replication that satisfies four assumptions. Servers can only crash, continue by the algorithm after they recover, and do nothing outside the algorithm. currentTerm, votedFor, and the log survive crashes, and any change an event makes to them is saved before any message sent by that event leaves the server. Messages may be delayed, lost, duplicated, and reordered, but their content is not corrupted. The set of servers is fixed, $n$ in all. Suppose that the leader of term $t$ commits the entry $e$ at index $i$ by step 5 of @alg-rf-replication, where $e$ has term $t$. Then every leader of a term greater than $t$ has $e$ in its log when it is elected.
:::

::: {.proof}
Suppose the conclusion fails. Let $t'$ be the smallest term greater than $t$ whose leader does not have $e$ in its log when elected, and call this leader $R$.

1. When the leader of term $t$ commits $e$, more than $n/2$ servers, the leader included, have a matchIndex not less than $i$ (replication step 5). The matchIndex values come from successful replies in term $t$ (replication step 4), and such a reply says that the server's log matches the leader's up to that index. So every server in the set $A$ of these servers has held $e$: the leader created it, and the others held it when they replied.
2. When $R$ is elected, more than $n/2$ servers have voted for it in term $t'$ (election step 4); call this set $W$. By @lem-px-intersect, $A$ and $W$ have a common member; call it $s$.
3. $s$ held $e$ first and voted for $R$ afterwards. If $s$ is itself the leader of term $t$, it created $e$ in term $t$, and voted only after entering term $t'$. Otherwise, when $s$ voted, its currentTerm was already $t'$ and never decreased afterwards. After that it would reject AppendEntries of term $t < t'$ (election step 6) and would not reply with success to the leader of term $t$.
4. $s$ still had $e$ in its log when it voted. In between, $s$'s log could lose entries only through a conflict in replication step 3; a restart does not change the log. The AppendEntries that $s$ received in this period came from the leaders of terms $t$ to $t' - 1$ (the leader of term $t'$ sends only after $R$ is elected). Their entries were taken from the leader's log at the time of sending. Messages that the leader of term $t$ sent before creating $e$ reach only up to index $i - 1$. When any other message was sent, its leader already had $e$. The leader of term $t$ had created it; every other leader had it when elected, by the minimality of $t'$, and only appends. By Log Matching (@lem-rf-log-matching), both kinds of message agree with $s$'s log up to and including index $i$, and do not delete $e$.
5. $s$ voted for $R$, so by election step 3 $R$'s log is at least as up-to-date as $s$'s (@def-rf-uptodate). Comparing their last entries leaves only two cases, and each of the next two steps derives a contradiction.
6. The last entries have the same term, call it $t''$, and $R$'s log is not shorter than $s$'s. Entries of term $t''$ are all appended in index order by the leader of term $t''$. When it created the last entry of $R$'s log, its own log already had the last entry of $s$'s. By Log Matching, $R$'s log is identical first to that leader's log and then to $s$'s, up to and including the last index of $s$'s log. So it has $e$. A contradiction.
7. The term $t''$ of $R$'s last entry is greater than that of $s$'s. $s$'s log has $e$, of term $t$, and in a log the terms never decrease from front to back (@lem-rf-log-matching). So the last entry of $s$'s log has a term of at least $t$, and hence $t'' > t$. When $R$ was elected its log held only entries of earlier terms, so $t'' < t'$. By the minimality of $t'$, the leader of term $t''$ has $e$, and it appended $R$'s last entry after $e$. By Log Matching, $R$'s log also has $e$. A contradiction.

So no such $t'$ exists.
:::

The proof uses both rules. The commit rule guarantees that the term of $e$ is the term $t$ in which it was committed, and step 7 uses this. Without it, ending (d) of @ex-rf-fig8 deletes a committed entry. The election restriction is used in step 5; without it, ending (e) deletes two. None of the four assumptions can be dropped either. For servers that do not follow the algorithm or that corrupt messages, see @sec-byzantine. A server that forgets votedFor or currentTerm, or that saves votedFor only after sending its vote, may vote twice in one term and get two leaders elected (@exr-rf-forget). The two can commit different entries at the same index. Losing the log also breaks the theorem. With three servers, S1 replicates x=1 to S2 in term 1 and commits it, S2 loses its log in a restart, and S1 crashes. S3 then stands for election with an empty log, gets S2's vote, and is elected without x=1. Under membership changes, majorities of the old and the new configuration can be disjoint (@sec-rf-membership). The proof uses no timing assumption. How slow messages are, how many are lost, which server crashes and when: none of this affects the argument.

The theorem together with Log Matching also covers entries committed indirectly (such as y=2 in ending (e)), and gives State Machine Safety.

::: {.corollary #cor-rf-state-machine title="State Machine Safety"}
Under the assumptions of @thm-rf-completeness, once a server has applied the entry at index $i$ to its state machine, no server ever applies a different entry at index $i$.
:::

::: {.derivation title="State Machine Safety: the idea of the proof"}
When a server applies an entry, the entry is committed, and the server's log is identical to the leader's up through that entry [@ongaro2014search, §5.4.3]. Take the smallest term in which any server applies index $i$. By @thm-rf-completeness, the leaders of all later terms have this entry, and any server that applies index $i$ later applies the same entry. The authors have also written a complete informal proof [@ongaro2014search, §9.2].
:::

This book also had a random test program arrange the events: 1,000 runs each on 3 servers and on 5 servers, with 3,000 events in each run. Each event, picked at random, delivers, drops, or duplicates a message, advances a clock, submits a command, crashes or recovers a server, or cuts the network. Messages are not corrupted, and a crash keeps the persistent state. The five properties were checked after every event, and none was ever violated. Without the commit rule, Leader Completeness was violated in 51 of the 1,000 runs on 3 servers and in 6 of those on 5. Without the election restriction, the counts were 954 and 897. These counts are properties only of this random test program and these random seeds, and random testing cannot take the place of a proof.

::: {.case title="Can Moot's old leader still answer a client?"}
Suppose Moot's three replicas are organized with Raft. S1 is the leader of term 4. The network between it and the other two is cut, and S2 and S3 elect a leader of term 5 and go on accepting writes. A client still connected to S1 writes x=2. S1 appends it to its log but cannot reach a majority, so it cannot commit it. A leader answers a client only after the entry has been applied to the state machine [@ongaro2014search, Figure 2], in line with Moot's rule for answering in @sec-px-safety. So this client gets no answer. After the network heals, x=2 is overwritten; it was never committed, so this does not violate @thm-rf-completeness.

Reads go wrong more easily: if S1 answered from its own state machine directly, it might return an old value that term 5 has already rewritten. The paper's remedy is that a leader commits a no-op entry at the start of its term, so that it can find out which entries are committed [@ongaro2014search, §8]. Before answering a read-only request, it first exchanges heartbeats with a majority of the servers to confirm that it has not been deposed. For Moot this means that even a read waits for one round of replies from a majority of replicas.
:::

## A minimal Go implementation {#sec-rf-go}

The two algorithm boxes of the previous sections agree with the minimal Raft implementation that comes with this book. Its code is in [code/raft/raft.go](../../code/raft/raft.go); it uses only the Go standard library and implements Figure 2 and §§5.1–5.4 of the paper. A server is a `Node`, a deterministic state machine with no goroutines, timers, or input and output. The caller hands it one event at a time: `Step` delivers a message, `Tick` advances time by one tick, and `Propose` delivers a client command. The caller then uses `Messages` to collect the messages the node wants to send, and decides whether they are delivered, when, and how many times. The election timeout is the only source of randomness, taken from the random source given in `Config`, so a run can be reproduced in full from its seed.

As in Figure 2 of the paper, the server's state is divided into a persistent part and a volatile part:

```go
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
```

`Restart` simulates a crash and recovery: it keeps `persistent` and discards `volatile`. The server comes back as a follower, with a state machine that starts empty and applies the log again once the server learns how far entries are committed. A crash can fall only between two events. So a change that an event makes to the persistent state is already "on stable storage" before any message the event produces leaves the server. This is how the assumption of @thm-rf-completeness about persistent state is met here.

Voting (step 3 of @alg-rf-election) and the comparison of @def-rf-uptodate:

```go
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
```

A follower handles AppendEntries (step 3 of @alg-rf-replication). Before this point, a message with a smaller term has already been rejected, and the timer has been reset to zero (step 6 of @alg-rf-election). The code below starts from the consistency check:

```go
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
```

The leader advances its commitIndex (step 5 of @alg-rf-replication):

```go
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
```

The two switches in `rules` are only for the tests; a server created by `NewNode` has both rules switched on.

The implementation leaves out §§6–8 of the paper (membership changes; log compaction; clients and read-only requests). It does not actually write the persistent state to disk, and its new leaders do not append a no-op entry.

The tests run on a simulated network. [check_test.go](../../code/raft/check_test.go) checks the five properties after every event, and [safety_test.go](../../code/raft/safety_test.go) is the random test program. [scenario_test.go](../../code/raft/scenario_test.go) replays Figures 7 and 8, and [liveness_test.go](../../code/raft/liveness_test.go) checks that commands can be committed once the network heals. The figures of this chapter use a TypeScript port of this design, which agrees with the Go tests event for event.

## Membership changes {#sec-rf-membership}

Up to this point the set of servers has been fixed, which is one of the assumptions of @thm-rf-completeness. A real system has to replace servers when they fail, and to change the degree of replication [@ongaro2014search, §6]. The paper calls the set of servers that take part in consensus the cluster's **configuration**, and writes the old and the new configuration $C_{\text{old}}$ and $C_{\text{new}}$.

Switching directly from the old configuration to the new one is unsafe [@ongaro2014search, §6]. The servers cannot all switch at the same moment, and during the transition the cluster can split into two disjoint majorities, each making its own decisions. The example of Figure 10 of the paper grows a cluster from three servers to five. At one point in time, two leaders can be elected for the same term, one with a majority of $C_{\text{old}}$ and one with a majority of $C_{\text{new}}$ [@ongaro2014search, Figure 10]. For example, S1 and S2 still count votes by $C_{\text{old}} = \{S1, S2, S3\}$, in which two servers are a majority. S3, S4, and S5 already count by $C_{\text{new}} = \{S1, \dots, S5\}$, in which three are a majority. The two groups have no member in common. Two proofs then fail to find a common voter: that of @lem-rf-election-safety in its last step, and that of @thm-rf-completeness in step 2.

The paper's approach is a two-phase **joint consensus** [@ongaro2014search, §6]. The cluster first switches to a transitional configuration $C_{\text{old,new}}$. Log entries are replicated to all servers in both configurations, and any server from either configuration may serve as leader. Elections and commitment both require separate majorities from $C_{\text{old}}$ and from $C_{\text{new}}$. Configurations are written into the replicated log as special entries. Once a server adds a new configuration entry to its log, it uses that configuration for all its future decisions, whether or not the entry has been committed. After $C_{\text{old,new}}$ has been committed, the leader appends an entry for $C_{\text{new}}$.

Ongaro's dissertation later adopts a simpler approach, which disallows changes that could result in disjoint majorities. Only one server may be added or removed at a time, and more complex changes are implemented as a series of such changes [@ongaro2014consensus, §4.1]. When a single server is added or removed, any majority of the old configuration overlaps with any majority of the new one (@exr-rf-members), so it is safe to switch directly. The new configuration is still written into the log as an entry, and each server counts votes by it as soon as it has added it to its log. The leader begins the next change only after the entry of the previous change has been committed.

This approach was later found to have a bug. In 2015 Ongaro published on the raft-dev mailing list a counterexample that Huanchen Zhang had found in a class project [@ongaro2015bug]. The bug shows up across term boundaries: two concurrent, competing changes may each obtain quorums that do not overlap with each other. Three conditions have to hold together: the cluster starts from an even number of servers, several different changes are requested concurrently, and the leader changes. Then data loss and a permanent split brain can occur. Split brain means that two groups of servers whose quorums do not intersect each make their own decisions. Joint consensus is not affected. The fix he proposed is that a leader may not append a new configuration entry until it has committed an entry from its current term. The reasoning is akin to that of the commit rule. Once a leader has committed an entry of its own term, it knows that it has the latest committed configuration. No uncommitted configuration left behind by an earlier leader can be committed anymore.

::: {.case title="How Moot grows from three replicas to five"}
Suppose Moot is to grow from three replicas to five, so as to tolerate two crashed replicas at the same time. With single-server changes this takes two steps: from three servers to four, and then, once that configuration entry has been committed, to five. With four servers a majority is three, so, just as with three, only one crash can be tolerated. Four is also an even number, which is exactly the first condition of the bug above. So before appending the entry that changes four servers to five, the leader must first commit an entry of its current term. A new server's log is empty. The paper's approach is to have it join first as a non-voting member, to which the leader replicates log entries but which is not counted for majorities. The configuration is changed only after it has caught up, since otherwise it might not be possible to commit new entries until it does [@ongaro2014search, §6]. This book's Go implementation does not include membership changes.
:::

## How different are Raft and Multi-Paxos? {#sec-rf-compare}

The Raft paper says that Raft is as efficient as Paxos and more understandable than Paxos [@ongaro2014search, abstract]. Howard and Mortier surveyed published descriptions to write a simplified Multi-Paxos, and described it in the style of the Raft paper. It has a single role, the server; it has terms, RequestVote, and AppendEntries; and log entries are replicated and decided in order [@howard2020paxos, §1, §5]. They assume that there are no Byzantine faults, and do not assume synchrony, but do assume that messages are delivered reliably and in order. They do not compare garbage collection, log compaction, reads, or membership changes [@howard2020paxos, §2, §3].

In this style, the two differ only in leader election, at three points [@howard2020paxos, §3.3, §6]:

1. Paxos divides terms between the servers, and a server may be a candidate only in the terms allotted to it. Servers are numbered from 0, and the term modulo the number of servers equals the server's number. Raft allows any follower to become a candidate in any term, and each follower votes for only one candidate per term.
2. Paxos followers vote for any candidate; Raft followers vote only for a candidate whose log is at least as up-to-date as their own.
3. When a leader's log has uncommitted entries from earlier terms, Paxos rewrites them with the current term before replicating them, and Raft keeps their original terms.

Point 2 is the election restriction, and point 3 is where the commit rule comes from. In their Paxos, a reply granting a vote includes every entry of the follower's log after the candidate's commit index. For each index the candidate takes the entry from the greatest term and writes it into its log with its own new term, and only then becomes leader [@howard2020paxos, §3.3]. This is the adoption rule of @sec-px-protocol, applied once for each position. With every entry moved to the current term, no commit rule is needed. The cost is that log entries are sent during elections, whereas a Raft election sends no entries at all [@howard2020paxos, §4].

The Raft paper says that Raft is easier to understand. They conclude the opposite ("On the contrary"): the two algorithms are not "significantly" different in understandability, though Raft's leader election is "surprisingly lightweight" compared with that of Paxos [@howard2020paxos, §6]. The abstract says that they "surmise" that much of Raft's understandability comes from the paper's clear presentation rather than from the algorithm itself [@howard2020paxos, abstract]. Section 6, for its part, says that they have "demonstrated" that much of Raft's understandability comes from its pragmatic abstraction and excellent presentation [@howard2020paxos, §6]. This is an argument. It rests on describing both algorithms in the same style and comparing them item by item; no readers were measured.

The Raft paper also reports an experiment [@ongaro2014search, §9.1]. In it, 43 students at two universities learned both algorithms, one after the other, and took a quiz on each. About half of them learned Paxos first. Out of a possible 60 points, the mean Raft score was 25.7 and the mean Paxos score was 20.8. The authors point out that the experiment favored Paxos in two ways: 15 participants reported prior experience with Paxos, and the Paxos video was 14% longer. In the introduction the authors say that 33 of the 43 answered questions about Raft better than questions about Paxos. They say that Raft is "significantly" easier to understand than Paxos [@ongaro2014search, §1]. The two studies answer different questions: this experiment compares two lectures, while Howard and Mortier compare two algorithms described in the same style.

## Limits: the cost of a leader {#sec-rf-limits}

**What a leader brings.** In the normal case a new entry can be replicated with a single round of messages to a majority of the servers [@ongaro2014search, §5.3]. This is the "phase 2 only" of @sec-rf-log.

**What it requires.** First, after the leader crashes, the system pauses for about one election timeout (@ex-rf-failover). Second, choosing the length of the timeout takes an estimate of the network and of failures. The timing requirement that the paper gives is

$$
\text{broadcastTime} \ll \text{electionTimeout} \ll \text{MTBF},
$$ {#eq-rf-timing}

where broadcastTime is the average time it takes a server to send requests in parallel to every server and receive their responses. MTBF is the average time between failures for a single server [@ongaro2014search, §5.6]. The broadcast time should be an order of magnitude less than the election timeout, and the election timeout a few orders of magnitude less than MTBF. Depending on storage technology, the broadcast time ranges from about 0.5 to 20 ms, so the election timeout is likely to be somewhere between 10 and 500 ms. Safety does not depend on timing; availability inevitably does. When @eq-rf-timing does not hold, Raft still does not produce wrong results, but it may be unable to elect a stable leader, or to keep one.

Third, some optimizations hand safety over to timing as well. A lease is an agreed length of time in which no other server will replace the one that holds it. A leader can treat its heartbeats as a lease and answer reads directly while the lease lasts, but this assumes bounded clock skew [@ongaro2014search, §8]. Fourth, the replacement itself can become a problem. Chandra et al. point out that when there are intermittent network outages, the optimization of @sec-rf-log that omits propose messages has a stability problem [@chandra2007paxos, §5.2]. In that paper the master is the leader, and the sequence number is the proposal number. When the master temporarily disconnects, the other replicas elect a new master. If the old master connects to another replica and increases its sequence number, it may replace the new master again, and the cycle can repeat. Their remedy is to have the master periodically run a full round of Paxos, which boosts its own sequence number.


**What this chapter's model does not answer.** In both algorithms the leader serves only to ensure progress (@sec-rf-log). To solve consensus in an asynchronous system, a deterministic algorithm needs a component that tells it who may have crashed, called a failure detector. @sec-ld-omega answers precisely what this component must provide at the least. Ways of making progress without relying on a leader are in @sec-leaders. This chapter assumes that servers only crash; for servers that lie, see @sec-byzantine. Raft guarantees that the servers execute the same sequence of commands in the same order, but it does not judge whether a command should be executed. Whether a committed write is a good one is a question for @sec-validity.

## Further reading {#sec-rf-reading .unnumbered}

- @ongaro2014search is the basis of this chapter. Its Figure 2 condenses the algorithm (excluding membership changes and log compaction) into a single figure, and §5 explains it rule by rule. Going through Figure 2 after this chapter is a way to check that no rule has been missed.
- @ongaro2014consensus is Ongaro's dissertation, whose chapter on membership changes switches to single-server changes. Read it together with @ongaro2015bug, which gives the counterexample to the bug and the proposed fix.
- @howard2020paxos describes Multi-Paxos in the style of Raft; its Table 1 summarizes the differences between the two.
- @vanrenesse2015paxos gives complete pseudocode for multi-decree Paxos with membership changes and explains it through invariants. @sec-rf-log gives only a sketch; readers who want the complete algorithm can find it there.
- @chandra2007paxos reports the problems met in turning Paxos into a production system. One of the authors' conclusions is that there are significant gaps between the description of the Paxos algorithm and the needs of a real-world system [@chandra2007paxos, §9].

## Exercises {#sec-rf-exercises .unnumbered}

::: {.exercise #exr-rf-vote title="Who can be elected"}
Return to the seven logs at the start of @ex-rf-repair. Suppose S1 and S5 have both crashed, the other five are running, and none of them has voted in a new term yet. Suppose also that every candidate, when it starts an election, has a term greater than the currentTerm of every other server. Which of S2, S3, S4, S6, and S7 can be elected? For each of them, count how many of the running servers would vote for it (itself included).

::: solution
A majority of seven is 4. Compare the last entries (index, term) by @def-rf-uptodate: S2 (a) has (9, 6), S3 (b) (4, 4), S4 (c) (11, 6), S6 (e) (7, 4), and S7 (f) (11, 3). S4's log is at least as up-to-date as every other, so S4 gets 5 votes and can be elected. S2 is less up-to-date than S4: both end in term 6, and S2's log is shorter. It is more up-to-date than the other three, so it gets 4 votes and can also be elected. S6 is more up-to-date only than S3 (both end in term 4, and S6's log is longer) and S7 (S6's last term is greater), and gets 3 votes. S3 is more up-to-date only than S7, and gets 2 votes. S7 has only its own vote. S6, S3, and S7 cannot be elected. Note that S7's log is as long as S4's, and none of the five running servers has a longer one, yet it is the least up-to-date. The comparison looks first at the term of the last entry.
:::
:::

::: {.exercise #exr-rf-forget title="A server that forgets its vote"}
Suppose a server keeps votedFor only in memory, so that it is lost in a restart, while currentTerm and the log are still persistent. Construct a run on three servers in which one term has two leaders.

::: solution
S1 times out, enters term 1, and requests votes from S2 and S3. The request reaches S2, S2 votes for S1, the reply arrives, and S1, with two votes, becomes the leader of term 1. S1's RequestVote to S3 and the two AppendEntries it sends after being elected are all lost. S2 crashes and restarts; its currentTerm is still 1, but its votedFor is now null. S3's timeout expires, and it moves from term 0 to term 1 and requests S2's vote. S2 has no record of a vote in term 1, so it votes for S3. S3 also has two votes, and term 1 has two leaders, which violates Election Safety. This is the step at which the proof of @lem-rf-election-safety uses "votedFor survives crashes".
:::
:::

::: {.exercise #exr-rf-members title="One server at a time"}
(1) A cluster grows from three servers to five: the old configuration is $\{S1, S2, S3\}$ and the new one $\{S1, \dots, S5\}$. Find a majority of the old configuration and a majority of the new one that have no member in common. (2) Prove that when one server is added to $n$, any majority of the old configuration intersects any majority of the new one. Removing a server is symmetric.

::: solution
(1) $\{S1, S2\}$ is a majority of the old configuration and $\{S3, S4, S5\}$ a majority of the new one. The two are disjoint; this is the example of @sec-rf-membership. (2) A majority of the old configuration has at least $\lfloor n/2 \rfloor + 1$ servers, and a majority of the new one at least $\lfloor (n+1)/2 \rfloor + 1$. Since $\lfloor n/2 \rfloor + \lfloor (n+1)/2 \rfloor = n$, their sizes add up to at least $n + 2$. Both are subsets of the $n + 1$ servers of the new configuration, and the sum exceeds $n + 1$. So by the argument of @lem-px-intersect they have a common member. When two servers are added and $n$ is odd, the sum may be only $n + 2$, equal to the size of the new configuration, and the guarantee is gone. (1) is the case $n = 3$.
:::
:::
