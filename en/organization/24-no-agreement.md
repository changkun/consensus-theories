---
status: done
synopsis: "Two people can label the same issue at once and merge the labels later. If they put the same version number on different commits, nothing can be merged. This chapter uses three results on distributed systems, and related ideas about organizations, to infer that only state that several parties depend on and cannot merge may need agreement in advance."
brief:
  question:
    - "When can the parties each go their own way and merge afterwards, without first reaching agreement?"
  ideas:
    - "Some data can be designed so that it always merges. Each machine updates its own copy, and copies that have received the same updates are the same, with no ordering (@sec-na-commute)."
    - "When new messages only add conclusions and never overturn one, machines need not wait for each other. To conclude that something is absent, all the relevant messages must be in (@sec-na-calm)."
    - "When every party must be able to act at any time and all must end up the same, only changes that still obey the rules after a merge can go uncoordinated (@sec-na-invariant)."
    - "The book's inference: only state that several parties depend on, and whose changes do not merge, can need agreement in advance; the rest can proceed separately (@sec-na-thesis)."
  evidence:
    - "**Theorem:** If updates only raise the state and a merge ignores order and repetition, copies with the same updates are the same. A second set of conditions requires concurrent updates to commute (@thm-na-cvrdt)."
    - "**Theorem:** In the model of Bailis et al., a database can keep a rule without coordination, while available and convergent, if and only if changes that each obey the rule still obey it once merged (@thm-na-iconf)."
    - "**Counterexample:** Two copies both read a balance of 1 and each withdraw 1. Both checks pass, and the merged balance is −1 (@ex-na-nonneg)."
  open:
    - "**Unknown:** How an organization can recognize in advance the matters that truly conflict; the epilogue lists this as an open question (@sec-na-thesis)."
    - "**Limit:** The three theorems are about ordering and coordination, not consensus; the step from machines to organizations is the book's inference (@sec-na-limits)."
sources:
  - "Shapiro et al. 2011"
  - "Shapiro et al. 2011 (RR-7506)"
  - "Hellerstein, Alvaro 2020"
  - "Ameloot, Neven, Van den Bussche 2013"
  - "Bailis et al. 2014"
  - "Moraru, Andersen, Kaminsky 2013"
  - "Malone, Crowston 1994"
  - "Dewey 1927"
  - "Ostrom 2009"
  - "Parnas 1972"
  - "Conway 1968"
---
# Bridge: when no agreement is needed {#sec-no-agreement}

Moot is the fictional project of the prologue (@sec-prologue-case), and the scenario below is constructed for teaching. Many things happen in it at the same time every day. Two maintainers add labels to the same issue in the issue tracker and remove them. Mirror sites each count downloads. The names of new contributors are added to the acknowledgments list. These things go on separately and are combined afterwards, and nobody feels the need to hold a meeting first. Yet in the same week, two maintainers may also each tag a different commit with the same version number, v2.4.0. That cannot be combined.

The preceding chapters all dealt with things that can have only one version. A veto protects the status quo, a fork creates a second version (@sec-exit), and legitimacy asks why the losers comply with that one version (@sec-legitimacy). This chapter asks about the opposite case: which matters need no agreement at all?

Research on distributed systems has three exact results on which matters can be done separately. First, some data can be designed so that it always merges afterwards (@sec-na-commute). Second, some computations reach conclusions that later messages never overturn, so machines need not wait for each other first (@sec-na-calm). Third, no coordination is needed when the changes of all parties, once merged, still obey the rules (@sec-na-invariant). Organization and political theory has related ideas, but they rest on arguments and cases, not on theorems (@sec-na-public to @sec-na-modules). @sec-na-thesis combines the two sides into the book's thesis, marking which steps come from theorems and which are the book's inference. @sec-na-table sets the two vocabularies side by side, row by row.

For machines, "agreement" in this chapter means the agreement property of @def-im-consensus. For people, it means that a group adopts only one decision on a matter, not necessarily unanimously. Elsewhere in this part the word mostly means unanimity; this chapter uses it in the broader sense.

## Operations that commute need no order {#sec-na-commute}

Two users like the same article at the same moment; whichever is processed first, the count goes up by two. As @sec-im-replication explained, two commands **commute** when the result is the same whichever comes first. The EPaxos of @sec-ld-epaxos imposes a common order only on commands that interfere, that is, commands that do not commute [@moraru2013there, §2.2, §4.1, §4.2]. Shapiro, Preguiça, Baquero, and Zawirski take this observation one step further. If a data type is designed so that replicas accept updates separately and merging afterwards always yields the same state, then no ordering is needed at all. They call such a type a conflict-free replicated data type (CRDT) [@shapiro2011conflict].

### Strong eventual consistency {#sec-na-sec}

Their model is as follows. Processes are connected by an asynchronous network, which can partition and recover. Processes do not act maliciously, but they may crash silently. A crashed process may stay crashed forever, or may recover with its memory intact [@shapiro2011conflict, §2]. Each process holds a replica of the object, and an update is executed at one replica. In the **state-based** style, every replica occasionally sends its whole state to some other replica, and the receiving replica folds it into its own state with a **merge** method [@shapiro2011conflict, §2.1]. The **causal history** of a replica is the set of updates it has delivered. Executing an update adds it to the set, and a merge takes the union of the two causal histories [@shapiro2011conflict, Definition 1]. Two replicas whose states give the same result for every query are said to have **equivalent** states.

::: {.definition #def-na-sec title="Eventual consistency and strong eventual consistency (Shapiro et al.)"}
Write $C_i$ for the causal history of replica $i$, $s_i$ for its state, and $s_i \equiv s_j$ for the two states being equivalent. An object is **eventually consistent** (EC) if:

1. **Eventual delivery**: an update delivered at some correct replica is eventually delivered at all correct replicas.
2. **Convergence**: correct replicas that have delivered the same updates eventually reach equivalent states.
3. **Termination**: every method execution terminates.

An eventually consistent object is **strongly eventually consistent** (SEC) if it also satisfies:

4. **Strong convergence**: correct replicas that have delivered the same updates have equivalent states, that is, $C_i = C_j \Rightarrow s_i \equiv s_j$.
:::

These are Definitions 2 and 3 of the paper [@shapiro2011conflict, §2.2]. Convergence says that the states will be the same eventually. Strong convergence says that once the delivered updates are the same, the states are the same at that moment, with no need to wait for a rollback or an arbitration. The authors explain why they require the stronger condition. Several eventually consistent systems execute an update at once, only to discover later that it conflicts with another and roll it back. This in general requires consensus, to ensure that all replicas arbitrate conflicts in the same way [@shapiro2011conflict, §2.2]. "Consistency" here means that the states of the replicas are the same; it is not the agreement property of @def-im-consensus.

### Two sufficient conditions {#sec-na-conditions}

The state-based condition uses a partial order, that is, an order in which some pairs of objects may have no first and second. The happened before relation of @sec-im-replication is one. Suppose the possible states of a replica are partially ordered by $\le$. The **least upper bound** $s \sqcup s'$ of two states $s$ and $s'$ is the least of their upper bounds. When every two states have a least upper bound, the partially ordered set is a **join semilattice**. It follows from the definition that $\sqcup$ is commutative, associative, and idempotent: $s \sqcup s' = s' \sqcup s$, $(s \sqcup s') \sqcup s'' = s \sqcup (s' \sqcup s'')$, and $s \sqcup s = s$ [@shapiro2011conflict, §2.3].

::: {.theorem #thm-na-cvrdt title="CvRDT and CmRDT (Shapiro et al.)"}
In the model above:

1. **State-based.** Suppose a state-based object satisfies: (i) its set of states forms a join semilattice ordered by $\le$; (ii) merging a remote state into the local state yields the least upper bound of the two; (iii) the state after each update is not lower than the state before it. The paper calls these three conditions the **monotonic semilattice** property. Assuming eventual delivery and that method executions terminate, such an object is strongly eventually consistent.
2. **Operation-based.** In the **operation-based** style, an update is prepared at its source replica, and its effect is then sent to all replicas to be executed. An object may specify a delivery precondition for the effects; for example, a removal in an OR-set is delivered only after the additions it has observed. Two updates **commute** if, at every reachable state at which both are enabled, executing either one leaves the other enabled, and the two orders yield equivalent states. The paper's model assumes reliable causal broadcast: every update is delivered to every replica exactly once, in an order consistent with happened before. Assuming that method executions terminate, an operation-based object is strongly eventually consistent if all its concurrent updates commute pairwise and its delivery precondition is satisfied by causal delivery.
:::

(1) is Theorem 1 of the paper, and a type that satisfies it is called a CvRDT. (2) is Theorem 2, and a type that satisfies it is called a CmRDT [@shapiro2011conflict, §2.3, §2.4]. The paper leaves the proofs to a separate technical report [@shapiro2011conflict, §2.3, §2.4]. A longer report from a little earlier gives a convergence proposition for each of the two styles, with a few lines of proof [@shapiro2011comprehensive, §2.3]. In the book's summary, the reason for the state-based condition is this. Merging takes the least upper bound, which is commutative, associative, and idempotent. So the result is the same whatever the order and grouping of the merges, and however often a state is merged again. Updates only raise the state, so a merge never loses the effect of any update. The operation-based style has no idempotence to rely on, so it requires every update to be delivered exactly once. The paper calls the two conditions sufficient for strong eventual consistency [@shapiro2011conflict, §1] and does not say that they are necessary; it also proves that each style can emulate the other [@shapiro2011conflict, §3.2].

The authors go on to point out that a strongly eventually consistent replica can be read and written whatever the network conditions. Any subset of replicas that communicate with one another converges. Such an object tolerates up to $n-1$ simultaneous crashes, and it does not require solving consensus [@shapiro2011conflict, §3.1].

::: {.keyidea}
Suppose the states form a semilattice, merging takes the least upper bound, and every update only raises the state. Then replicas can first update separately and merge afterwards in any order, any number of times. Replicas that have delivered the same updates have the same state, with no need for consensus.
:::

### Counters and sets {#sec-na-types}

A counter that only goes up looks like the simplest case, but it is not. The long report gives two incorrect designs, in both of which the state is one integer. In the first, a merge takes the larger of the two integers. The states form a semilattice and the replicas converge, but when two replicas starting from 0 each increment once, they converge to 1 instead of 2. In the second, a merge takes the sum of the two. It is not idempotent: merging the same state twice counts it twice [@shapiro2011comprehensive, §3.1.2]. The correct design gives each replica a component of its own.

::: {.algorithm #alg-na-counters title="G-counter and PN-counter"}
Let there be $n$ replicas, and let replica $g$ be the one that executes the update.

**G-counter** (increment only). The state is a vector $P$ of $n$ integers, all 0 initially.

1. Increment: $P[g] \gets P[g] + 1$.
2. Value: $\sum_k P[k]$.
3. Order: $X \le Y$ if and only if $X.P[k] \le Y.P[k]$ for every $k$.
4. Merge: take the larger value in each component, $Z.P[k] = \max(X.P[k], Y.P[k])$.

**PN-counter** (increment and decrement). The state is two such vectors, $P$ and $N$.

1. Increment: $P[g] \gets P[g] + 1$; decrement: $N[g] \gets N[g] + 1$.
2. Value: $\sum_k P[k] - \sum_k N[k]$.
3. The order holds when it holds for both vectors; merge takes the larger value in each component of each vector.
:::

These are Specifications 6 and 7 of the long report [@shapiro2011comprehensive, §3.1.2, §3.1.3]. Each component of a G-counter only goes up, and taking the larger value in each component is exactly the least upper bound in this order. So the G-counter satisfies (1) of @thm-na-cvrdt. A PN-counter cannot simply decrement a single vector. That would lower the state, against the third condition of (1), and since merge takes the larger value, a decrement would have no effect. So increments and decrements are each recorded in a vector that only grows [@shapiro2011comprehensive, §3.1.3].

::: {.example .trace #ex-na-counter title="A PN-counter on two replicas"}
Replica A increments twice while replica B decrements once, and then each merges the other's state. The table has A merge B's state first; after the table the order is reversed, with the same result.

| Step | Operation | A's $P$; $N$ | A's value | B's $P$; $N$ | B's value |
|---|---|---|---|---|---|
| 1 | A increments | (1, 0); (0, 0) | 1 | (0, 0); (0, 0) | 0 |
| 2 | A increments | (2, 0); (0, 0) | 2 | (0, 0); (0, 0) | 0 |
| 3 | B decrements | (2, 0); (0, 0) | 2 | (0, 0); (0, 1) | −1 |
| 4 | A merges B's state | (2, 0); (0, 1) | 1 | (0, 0); (0, 1) | −1 |
| 5 | B merges A's state | (2, 0); (0, 1) | 1 | (2, 0); (0, 1) | 1 |

Suppose step 5 is done before step 4. After step 5, B's value is 1 and A's is still 2. After step 4 both are (2, 0); (0, 1), with value 1. Merging the same state once more changes nothing. The G-counter, which has only $P$, follows the same algorithm: if A increments twice and B once, both orders give (2, 1), with value 3.
:::

Removal from a set is harder. When one replica removes an element while another replica adds it at the same time, is the element in the set after the merge? The long report's **observed-remove set** (OR-set) answers: the addition wins.

::: {.algorithm #alg-na-orset title="OR-set (state-based, the book's formulation)"}
Each addition attaches a globally unique tag to the element; for example, the first addition originated at replica A is written a1. The state is two sets that only grow: $E$ holds the (element, tag) pairs that have been added, and $R$ the pairs that have been removed.

1. Add element $v$: generate a new tag $t$, and set $E \gets E \cup \{(v, t)\}$.
2. Remove element $v$: $v$ must be in the set at this moment; add all the pairs of $v$ seen at this moment to $R$, that is, $R \gets R \cup \{(v, t) \in E \setminus R\}$.
3. Value: the elements that have at least one pair in $E \setminus R$.
4. Merge: take the union of $E$ and $E'$, and the union of $R$ and $R'$.
:::

The long report gives the operation-based form (Specification 15). An addition generates a unique tag at the source replica. A removal records all the tags of the element that the source has seen, and downstream only those pairs are removed. When a removal meets a concurrent addition, the removal cannot have seen the addition's tag, so the addition wins [@shapiro2011comprehensive, §3.3.5]. The precondition for executing a removal downstream is that the additions it has seen have been delivered, which causal delivery satisfies [@shapiro2011comprehensive, §3.3.5, Specification 15]. The report leaves the state-based form as an exercise. It suggests that this form could be based on the U-set, a set to which each element is added only once, since every addition is in effect unique [@shapiro2011comprehensive, §3.3.5]. @alg-na-orset is built in this way: it is a U-set whose elements are (element, tag) pairs. The short paper explains that add-only sets, ordered by inclusion and merged by union, form a semilattice, and that the U-set combines two such sets [@shapiro2011conflict, §4.2]. The product of two semilattices is again a semilattice, so @alg-na-orset satisfies (1) of @thm-na-cvrdt (the book's inference). The book's tests check that the two forms give the same set on the same history, and that the operation-based form converges under every causal order of delivery.

::: {.example .trace #ex-na-orset title="An addition and a removal at the same time"}
Replica A adds x, and B merges A's state. Then A removes x while B adds x once more, and the two merge each other's state.

| Step | Operation | A's $E$; $R$ | A's value | B's $E$; $R$ | B's value |
|---|---|---|---|---|---|
| 1 | A adds x | \{x·a1\}; \{ \} | \{x\} | \{ \}; \{ \} | \{ \} |
| 2 | B merges A's state | \{x·a1\}; \{ \} | \{x\} | \{x·a1\}; \{ \} | \{x\} |
| 3 | A removes x | \{x·a1\}; \{x·a1\} | \{ \} | \{x·a1\}; \{ \} | \{x\} |
| 4 | B adds x | \{x·a1\}; \{x·a1\} | \{ \} | \{x·a1, x·b1\}; \{ \} | \{x\} |
| 5 | A merges B's state | \{x·a1, x·b1\}; \{x·a1\} | \{x\} | \{x·a1, x·b1\}; \{ \} | \{x\} |
| 6 | B merges A's state | \{x·a1, x·b1\}; \{x·a1\} | \{x\} | \{x·a1, x·b1\}; \{x·a1\} | \{x\} |

The removal in step 3 saw only a1, so the b1 of step 4 remains. If step 6 is done before step 5, the final state is the same.
:::

```{figure}
//| figure: na-merge
//| label: fig-na-merge
//| fig-cap: "Replicas that merge in any order. Each panel is a replica: the circles at the top are the numbers of the updates it has delivered, and below them are its state and value. In the OR-set, the pairs of element x are blue and those of y orange; pairs in the removed set are drawn in dashed frames, and pairs in the added set that have been removed are struck through. Magenta frames mark the selected replica and the components or pairs that the last step changed. The figure opens on the first four steps of @ex-na-orset and leaves the two merges to the reader, in either order. The menu also offers the G-counter and the PN-counter (@alg-na-counters), and two incorrect designs. One integer merged by maximum loses increments. One integer merged by addition counts an increment again when it arrives by two paths, or when it comes back to its own replica inside another replica's state. When a result is wrong, a dashed frame with a magenta cross below the log says what went wrong. All states in the figure are computed by @alg-na-counters and @alg-na-orset."
```

Finish the two merges of @ex-na-orset in @fig-na-merge: both replicas show updates 1 to 3 as delivered, and both have the value {x}. Switch to "One integer, merged by addition" and let A merge B's state twice: A has delivered two increments, yet its value is 3. Start again and let each merge the other's state once: B's own increment comes back inside A's state and is added again. The two replicas have delivered the same updates, yet their values differ.

### What CRDTs cannot express {#sec-na-crdt-limits}

A CRDT guarantees convergence; it does not guarantee that the state it converges to satisfies the application's constraints. The long report discusses a counter that must not go negative, such as the remaining credit of an avatar in a game. It points out that this is a global invariant, a rule that must always hold for the state of all the replicas taken together. It cannot be evaluated on local information alone. It is not enough for each replica to refuse to decrement when its local value is 0. Two replicas at value 1 may decrement concurrently, and the value converges to −1 [@shapiro2011comprehensive, §3.1.4].

::: {.example .trace #ex-na-nonneg title="A balance that must not go negative: every local check passes, and the merge is negative"}
A PN-counter keeps a balance, and the rule is that a withdrawal is allowed only when the balance is at least 1. A deposits 1 and B merges it, so both replicas have a balance of 1.

| Step | Operation | A's balance | B's balance | Merged balance |
|---|---|---|---|---|
| 1 | A deposits 1, B merges A's state | 1 | 1 | 1 |
| 2 | A reads a balance of 1 and withdraws 1 | 0 | 1 | 0 |
| 3 | B reads a balance of 1 and withdraws 1 | 0 | 0 | −1 |
| 4 | A and B merge each other's state | −1 | −1 | −1 |

Each withdrawal passed the check of the replica that made it, and neither replica is negative on its own; the merge has $P = (1, 0)$ and $N = (1, 1)$, a balance of −1. Whichever replica merges first, this result is the same.
:::

The long report goes on to consider several remedies. One correct approach is to let no replica withdraw more often than it has itself deposited, that is, $P[g] - N[g] \ge 0$. When every replica keeps its own constraint, the global one holds, but the authors say that this may be too strong. The only alternative left is to synchronize. The authors say that this may be needed only occasionally, for example by reserving in advance the right to originate a given number of decrements, as escrow transactions do [@shapiro2011comprehensive, §3.1.4]. In @ex-na-nonneg, under the rule that a replica acts only within its own share, B cannot withdraw even once, although the balance it reads is 1.

The general form of this example is that each replica is legal on its own, while the two together are not. In a footnote, the short paper defines a **conflict** as a combination of concurrent updates that may each be correct on their own but would together violate some invariant [@shapiro2011conflict, §1]. In its conclusion, it lists which classes of invariants a CRDT can support as a question for further research [@shapiro2011conflict, §7]. @sec-na-invariant gives one exact answer to this question.

::: {.case title="Labels merge with additions winning; version numbers do not merge"}
Suppose Moot's issue tracker stores labels as an OR-set. If one maintainer removes "needs discussion" while another adds it back at the same time, the label is still there after the merge (@ex-na-orset). Labels need no order of who goes first, only a merge semantics chosen in advance: additions win, or removals win. The long report also describes the 2P-set, in which removal wins and a removed element can never be added again [@shapiro2011comprehensive, §3.3, §3.3.5]. Which one to choose is a one-time decision; once it is made, no addition or removal of a label needs to be discussed again. The acknowledgments list is only ever added to, the simplest add-only set. Version numbers are different. If two maintainers each put v2.4.0 on a different commit, the union has the same name pointing at two commits, and no legal merge result exists.
:::

## Monotonic computations need no coordination {#sec-na-calm}

CRDTs answer how one data type should be designed. Hellerstein and Alvaro ask a more general question: which computations can reach consistent results in a distributed setting without coordination, and which cannot [@hellerstein2020keeping, §1.4]. **Coordination** here means the messages that machines exchange to make sure that they have received all the relevant messages; @def-na-calm states it precisely.

Both their examples look for paths in a graph spread over several machines. Distributed **deadlock detection** looks for cycles in a waits-for graph: transaction T1 waits for a lock held by T2, and T2 in turn waits for T1. Each machine sees only some of the edges, and the machines can exchange edges. A machine that sees a cycle among the edges it has received can declare a deadlock without coordinating with the others. New edges can only bring more cycles, and a deadlock already found will never be overturned [@hellerstein2020keeping, §1.3.1]. Distributed **garbage collection** looks for objects that cannot be reached from the root, that is, objects the program can no longer use. Here coordination is required. A machine may conclude from incomplete information that an object is unreachable, and an edge that arrives later may show that it is reachable. The earlier "answer" then has to be retracted. To avoid this, a machine must make sure that it has received all the relevant messages before it declares an object unreachable. The only way to know this is to coordinate with all the other machines [@hellerstein2020keeping, §1.3.2]. The difference is that a deadlock is determined by the **existence** of a path, and garbage by the **absence** of one [@hellerstein2020keeping, §1.4].

::: {.example #ex-na-calm title="Edges arriving in different orders"}
The edges of the waits-for graph are T1→T2, T2→T3, T3→T1, and T4→T1. With only the first two there is no cycle. On receiving the third, T1, T2, and T3 are deadlocked. After the fourth it is still these three. In whichever of the 24 orders the edges arrive, no deadlock declared at any moment is ever retracted, and the end result is always {T1, T2, T3}.

The edges of the reference graph are root→a, a→b, c→d, and b→c, and the objects are a, b, c, and d. When the first three have been received, c and d cannot be reached from the root and look like garbage. After the fourth arrives they are both reachable, and the earlier conclusion must be retracted. Once all the edges have arrived, all 24 orders give "no garbage". The conclusions along the way, however, vary with the order.

The graphs and their edges are constructed for teaching.
:::

Formally, they regard a program as a function from a set of inputs to a set of outputs.

::: {.definition #def-na-calm title="Monotonicity, confluence, and coordination (Hellerstein and Alvaro)"}
1. A program $Q$ is **monotonic** if $Q(S) \subseteq Q(S')$ for any input sets $S \subseteq S'$.
2. An operation is **confluent** if it produces the same set of outputs for any order and any batching of a set of inputs. The "consistent" of the CALM theorem means that the program is confluent.
3. A program **involves coordination** if it requires messages to be sent under every way of distributing the data over the machines, including the way that puts all the data on one machine.
:::

(1) is Definition 1 of the paper [@hellerstein2020keeping, §1.4]; (2) and (3) come from §2.1 and §2.2 [@hellerstein2020keeping, §2.1, §2.2]. All the coordination in this chapter is between machines. Here it has the sense of (3): the messages that must be exchanged to make sure that all the relevant messages have been received. @sec-na-invariant uses Definition 5 of Bailis et al., which is worded differently and concerns whether a transaction's progress depends on other, concurrent transactions. Neither has anything to do with the coordination problem of the prologue (@sec-prologue-three), which is about getting everyone onto the same option. When people settle something beforehand, this chapter does not call it coordination; it says that they agree on it, or settle it, in advance.

::: {.theorem #thm-na-calm title="The CALM theorem (Consistency As Logical Monotonicity)"}
A program has a confluent ("consistent" in the paper), coordination-free distributed implementation if and only if it is monotonic.
:::

This is Theorem 1 of the paper [@hellerstein2020keeping, §1.4]. The paper gives only a sketch of the proof. Programs are written as networks of relational transducers, each machine repeatedly receiving messages, running queries, and sending out results. A monotonic program is one in which every machine uses only monotonic relational queries, such as selection, projection, intersection, join, and transitive closure, and no set difference. The direction "monotonic implies a coordination-free implementation" is quite straightforward. The other direction must rule out every scheme for avoiding coordination, and is much harder. The full proof is in the work of Ameloot et al. [@hellerstein2020keeping, §1.4, §2.2; @ameloot2013relational].

What this theorem does not say matters as much as what it does say. First, it is not constructive: it does not help anyone find a monotonic implementation of a program [@hellerstein2020keeping, §4.2]. Second, coordination does not remove nondeterminism; it only controls it across the whole system. Paxos makes the decisions of the machines in one run the same, but another run may give a different result. So the authors concede that defining "consistency" as confluence does not exactly capture the role of coordination in non-monotonic programs [@hellerstein2020keeping, §4.3]. Third, non-monotonic does not mean that one must stop and wait. The authors give an example: a retail website that sells an item must decrement its inventory, which is non-monotonic. The website can do without coordination and compensate when the item turns out to be out of stock, by sending the customer an apology and a coupon [@hellerstein2020keeping, §3.4]. The authors envision raising coordination and compensation into a more general semantic notion, which they call "eventual non-deterministic agreement" [@hellerstein2020keeping, §4.3].

::: {.case title="'Someone approves' and 'no one objects'"}
Suppose Moot's merge rule is "a pull request can be merged once at least one maintainer has approved it". The rule is monotonic: one more approval cannot overturn a conclusion already reached, as long as approvals are not withdrawn. If the rule is "merge once a proposal has been made and nobody objects", which is what Fogel calls consensus (@sec-vx-fork), it is non-monotonic. Like the consent decision-making of @sec-mg-consent, it goes by the absence of objection. A late objection overturns the conclusion "can be merged", so one must know that everyone who should speak has spoken. Suppose Moot rules that "a proposal passes when there is no objection within three days" (the scenario is constructed for teaching). It is then using a span of time in place of "hearing everyone out". This amounts to assuming that any objection will arrive within three days, that is, to putting an upper bound on message delay. The asynchronous model of @sec-im-flp is exactly the one that does not make this assumption (the book's inference). Only the approval step is monotonic. The merge is not: two patches that were each approved may change the same piece of code, and the main branch can accept them only in one order. The main branch is still shared and exclusive (@def-na-shared).
:::

## Which constraints need coordination {#sec-na-invariant}

The CALM theorem goes by "the output of a program". Database users often care about something else: whether the data always satisfy certain constraints, such as no repeated IDs or no negative balance. Bailis, Fekete, Franklin, Ghodsi, Hellerstein, and Stoica ask which constraints can be maintained without coordination [@bailis2014coordination].

In their model, a database state is a set of versions, a transaction turns one state into another, and the merge of two states is their union. An **invariant** $I$ is a predicate on states, that is, a rule that is either true or false of each state. A state that satisfies it is called **I-valid** [@bailis2014coordination, §3]. They require four things to hold at once [@bailis2014coordination, §3]:

- **Global I-validity**: all replicas are always in I-valid states.
- **Transactional availability**: if a client can reach servers that store the data it needs, its transaction eventually commits or aborts. It aborts only if the transaction aborts itself, or if committing would violate a declared invariant.
- **Convergence**: in the absence of new writes and of indefinitely delayed communication, any two servers eventually hold the same versions of the data they both store.
- **Coordination-freedom**: the progress of each transaction depends only on the versions it reads, not on other, concurrent transactions. This is Definition 5 of the paper.

Start from the initial state and carry out some number of transaction executions and merges, whose order may be only partial. If every intermediate state is I-valid, the state obtained in this way is called **I-T-reachable** [@bailis2014coordination, §4.1].

::: {.definition #def-na-iconf title="I-confluence (invariant confluence, Bailis et al.)"}
A set of transactions $T$ is **I-confluent** with respect to an invariant $I$ if, for any two I-T-reachable states $D_i$ and $D_j$ that have a common ancestor, their merge $D_i \sqcup D_j$ is I-valid.
:::

::: {.theorem #thm-na-iconf title="I-confluence and coordination (Bailis et al.)"}
In the model above, a globally I-valid system can execute a set of transactions $T$ with coordination-freedom, transactional availability, and convergence if and only if $T$ is I-confluent with respect to $I$.
:::

These are Definition 6 and Theorem 1 of the paper [@bailis2014coordination, §4.1, §4.2]. The full proof is in the extended version of the paper; the paper itself gives a sketch [@bailis2014coordination, §4.2]. The backwards direction is by construction: each replica checks a transaction's changes locally, and the replicas then merge their independent changes. The forwards direction uses a partitioning argument. It constructs a situation in which the system cannot tell whether a transaction that is not I-confluent should commit, unless it gives up validity or availability, diverges forever, or coordinates. So when the condition fails there are four ways out, not coordination alone.

Using this condition, the authors checked common constraints one by one. Take unique IDs first. Two replicas start from an empty database; one inserts {Stan:5} and the other {Mary:5}. Each is valid on its own, and after the merge the two records have the same ID. So inserting a specified value is not I-confluent. But if the database may choose a unique value on the user's behalf, and each replica takes IDs from a range of its own, the merge is still valid. The difference between the two is "grant this record this specific, unique ID" versus "grant this record some unique ID" [@bailis2014coordination, §5.1]. Next, thresholds on counters. "Greater than some number" is I-confluent for increments but not for decrements; "less than some number" is I-confluent for decrements but not for increments. Direct assignment is I-confluent for both. So in their payroll example, concurrent salary increases can proceed without coordination, and concurrent salary decreases cannot [@bailis2014coordination, §5.2]. @ex-na-nonneg is "greater than −1" meeting decrements.

```{figure}
//| figure: na-invariant
//| label: fig-na-invariant
//| fig-cap: "An invariant that each replica keeps and the merge breaks. The first two panels are replicas A and B, and the third is the result of merging the two. The box at the bottom of each panel says whether the invariant holds: a plain box when it holds; a dashed box followed by a magenta cross when it does not. Two records with the same ID are also drawn in dashed boxes, with a magenta cross at the corner. The figure opens on the first three steps of @ex-na-nonneg: both replicas are at 0, and the merge is at −1. Choosing another rule replays the same operations under it. Under \"within its own share\", B's withdrawal is refused; under \"after syncing\", the second withdrawal reads a balance of 0 and is refused too, and the number of syncs is recorded below the figure. \"Unique IDs\" uses the example of Bailis et al., with IDs starting at 1 instead of the paper's 5; under \"within its own share\", each replica takes IDs from a range of its own. The states in the figure are computed by the book's simulation under these rules."
```

The trade-offs among the three rules in @fig-na-invariant are the ways out that @thm-na-iconf names. "Its own copy allows it" keeps availability and coordination-freedom, and loses the invariant. "Within its own share" rewrites the operation so that it is I-confluent, at the cost of refusing some withdrawals that would have been legal. "After syncing" keeps the invariant, at the cost of coordination: when the other replica does not answer, all one can do is wait.

TPC-C is a benchmark that simulates order processing for a wholesale supplier. Of its twelve constraints, the authors found ten to be I-confluent. The two that are not both concern order numbers. The New-Order transaction must assign unique, sequential order numbers per district, and the Delivery transaction must process orders in sequence. The specification allows Delivery to be run asynchronously and in batch mode within a single warehouse, so they, like others, deal only with New-Order [@bailis2014coordination, §6.1, Table 3]. They defer the actual order number until just before commit, when one server obtains it by an atomic increment. In this way, all coordination between two transactions is confined to this one server, and the other operations do not coordinate. On 200 servers, this prototype processed over 12.7 million New-Order transactions per second. They say that they make use of the application's semantics; to their knowledge, no earlier compliant multi-server implementation had exceeded 500,000 per second [@bailis2014coordination, §1, §6.1, §6.2]. The authors present these numbers as a proof of concept.

I-confluence has its limits too. It protects only the invariants that are declared [@bailis2014coordination, §4.3]; for arbitrary programs, deciding whether something is I-confluent is undecidable [@bailis2014coordination, §5.3]. The authors also compare the conditions of the two preceding sections. Commutativity is often sufficient for correctness but not necessary. CALM and CRDTs guarantee deterministic, convergent outcomes, but not safety; for example, the OR-set by itself does not ensure that no employee belongs to two departments [@bailis2014coordination, §7].

Taken together, the three results say this. CRDTs spare concurrent updates from ordering; CALM says that monotonic programs need no coordination; I-confluence says that operations whose merge still satisfies the declared invariant need no coordination. Changes whose merge would violate the invariant are what the definition below calls "exclusive".

::: {.definition #def-na-shared title="Shared and exclusive state (the book's term)"}
Take a piece of state, the operations that act on it, the invariant it must satisfy, and a way of merging chosen in advance. The state is **shared and exclusive** if:

1. **Shared**: more than one party depends on the same version of it, and more than one party wants to change it, no matter who in the end makes the changes. State that only one party depends on does not count. Nor does state of which each party keeps its own copy without depending on the others' copies. Nor does state that only one party wants to change, such as a plugin in its author's own repository.
2. **Exclusive**: there are two changes that can be made concurrently and are each legal, and merging them in the chosen way violates the invariant, or there is no way of merging them at all. In the terms of @def-na-iconf, these changes are not I-confluent with respect to this invariant. Changes that commute and whose merge does not break the invariant do not count, such as increments of a counter and additions and removals in an OR-set.
:::

The prologue says that shared and exclusive state is state that many depend on and many want to change, and that can have only one version at any moment (@sec-prologue-case). The first condition of @def-na-shared keeps the first two of these; the second states "can have only one version" more exactly: two versions cannot be merged into one legal version. By the first condition, designating one person to make the changes does not make the state any less shared. Even if only one maintainer merges into Moot's main branch, hundreds of contributors still want to change it, and users still depend on the same version of it. Designating who merges is one way for the parties to reach agreement in advance: agreement is reached once, and after that this person rules on each patch. Being exclusive, likewise, is not a property of the state itself but is relative to an invariant and a way of merging. The same counter can be merged freely when it has no lower bound; once "not less than 0" is added, some of its changes are exclusive. Choosing another way of merging or rewriting the operations, as with the ID ranges of Bailis et al., can make the exclusive part smaller.

::: {.case title="Who may release v2.4.0"}
Moot's version numbers must be unique and in sequence: after v2.4.0 comes v2.4.1. Version numbers are shared: users and packagers depend on the same release, and several maintainers may want to make it. They are also exclusive, because this is Bailis et al.'s "grant this record this specific, unique ID", which is not I-confluent. Suppose two maintainers each make a release while the network is split. The merged record of releases then has the same version number for two commits, and there is no legal merge result. By @thm-na-iconf, there are ways out. The maintainers can coordinate. They can give up availability, and make no release while the network is split. Or they can give up validity and compensate afterwards, by withdrawing a version and publishing an erratum (@sec-na-calm). On the human side, the corresponding practice is for the maintainers to agree in advance that only the release manager tags releases. They agree once, and every later release goes through this one person, just as Bailis et al. hand order numbers to one server. Experimental builds can be different. They only require "some unique name", and if each maintainer names them under a prefix of their own, there are no conflicts, and nobody's consent is needed.
:::

## What makes a matter public {#sec-na-public}

The organization and political theory cited in this chapter has no concept of "merging". It does have a related question: which matters are to be decided by everyone together, and which are left to those concerned? The interdisciplinary framework closest to this chapter comes from Malone and Crowston. Their "coordination" is broader: they define it as managing dependencies among activities, and the processes they analyze include managing shared resources [@malone1994interdisciplinary, abstract, p. 90]. Like the five coordinating mechanisms of @sec-pw-mechanisms, this is coordination in the organizational sense, which is not the same thing as coordination in the machine sense of @def-na-calm. Three of those five mechanisms are kinds of standardization, which place coordination before the work begins. This is close to what this chapter calls settling something once in advance and not discussing it again (the book's inference).

In *The Public and Its Problems* of 1927, Dewey starts from the consequences of acts. Consequences, he says, are of two kinds: those that affect the persons directly engaged in a transaction, and those that affect others beyond them. In this distinction lies the germ of the distinction between the private and the public [@dewey1927public, p. 12]. When A and B carry on a conversation, the advantage and injury probably do not extend beyond the two of them, and the act is private. If it is found that the consequences of the conversation reach the welfare of many others, the act acquires a public capacity [@dewey1927public, p. 13]. Some acts have consequences important enough to need control, whether by inhibition or by promotion. His thesis is that the line between private and public is to be drawn by the extent and scope of these consequences [@dewey1927public, p. 15]. A transaction may affect some people indirectly, and so much that it is deemed necessary to have the consequences systematically cared for. All these people make up the public [@dewey1927public, pp. 15–16]. His example is the blood feud. Injury and retaliation were at first a matter between the parties. Once relatives and friends were drawn in, the quarrel implicated many people and lasted for generations. Those indirectly affected formed a public, which used compensation and other means of settlement to keep the trouble local [@dewey1927public, pp. 16–17].

Dewey's grounds are philosophical argument, supported by historical and everyday examples, not an empirical test on some class of matters. Nor is his criterion mechanical: how serious consequences must be before they need care is something that someone has to judge. Half of it is close to "shared" in @def-na-shared. The public consists of those affected by indirect consequences, which corresponds to "more than one party depends on it". But Dewey's public need not want to change anything, and asks only that the consequences be cared for. Once a matter has become public, what the public does is to keep the consequences local, which points in the same direction as shrinking the scope of what is shared. Dewey's criterion has nothing that corresponds to "can have only one version": a matter whose consequences reach others is not necessarily exclusive (the book's inference).

## Polycentric governance {#sec-na-polycentric}

Narrowing the scope of what must be decided jointly yields many decision centers, each in charge of its own piece. In 1961, V. Ostrom, Tiebout, and Warren used "polycentric" to describe the governance of metropolitan areas. In her Nobel lecture of 2009, Elinor Ostrom quoted their definition. "Polycentric" connotes many centers of decision making that are formally independent of each other. Whether they actually function independently, or instead form an interdependent system, is a question of fact in each particular case. They may take each other into account in competition, in contracts, and in cooperation, or turn to central mechanisms to resolve conflicts. They can then interact in a coherent and predictable way, and to that extent they may be said to function as a "system" [@ostrom2009beyond, p. 411].

The lecture summarizes the research that followed. Studies of water in California found that many public and private agencies had found productive ways of organizing water resources at multiple scales, rather than chaos [@ostrom2009beyond, p. 411]. Her conclusion is that, in metropolitan governance, complexity is not the same as chaos [@ostrom2009beyond, p. 412].

She also studied long-enduring common-pool resources. In the lecture's definition, such a resource has two features. What one person uses is no longer available to others; this is called subtractability, and private goods have it too. It is also difficult to exclude others from using it, as with public goods [@ostrom2009beyond, p. 412]. In irrigation systems, fisheries, and other cases sustained over long periods, she found regularities that were absent in the failed cases, and called them "design principles". The lecture gives an updated list, which includes the following. The boundaries of the users and of the resource are clear. The rules fit local conditions. Most of those affected by the rules can take part in modifying them. There are rapid, low-cost local arenas for resolving conflicts. Where the resource is connected to a larger system, governance activities are nested in layers [@ostrom2009beyond, p. 422]. She explains that users such as fishers and irrigators did not necessarily follow these principles consciously. She also says that perhaps she should have called them "best practices" [@ostrom2009beyond, p. 422]. The lecture cites a review of more than one hundred studies that assessed the principles. Two-thirds of them confirm that successful systems have most of the principles and failed ones do not. The studies that found the principles inadequate tended to read them too rigidly [@ostrom2009beyond, pp. 422–423].

These are regularities generalized from comparisons of cases, not theorems. Clear boundaries say which people and which resources are within one decision center, which is close to "shared" in @def-na-shared: both settle who counts as a party. Low-cost arenas for resolving conflicts leave an outlet for the parts that cross boundaries and are exclusive (the book's reading). The lecture itself puts forward no proposition such as "decide jointly only on the exclusive part".

## Modularity and Conway's law {#sec-na-modules}

How an organization divides its work determines who must confer with whom. Two short papers in software engineering discussed this.

In 1972, Parnas asked by what criteria a system should be divided into modules. A module, in his sense, is a responsibility assignment, not a subprogram. One expected benefit of modularization is that separate groups each work on one module, with little need for communication between them [@parnas1972criteria, p. 1054]. He compares two decompositions of a keyword-in-context (KWIC) index system. The first divides it by the steps of processing, and the modules share one storage format; if the way of storing changes, every module must change. The second divides it by "information hiding": each module knows one design decision and hides it from the other modules; the same change then affects only one module [@parnas1972criteria, pp. 1055–1056]. In the first decomposition the interfaces are complex formats and tables, which several development groups must design jointly. In the second they are only function names and parameters, so separate development can begin much earlier [@parnas1972criteria, p. 1056]. His recommendation is to begin with a list of difficult design decisions, or decisions likely to change, and to have each module hide one of them from the others [@parnas1972criteria, p. 1058].

Parnas's grounds are a worked example and his use of the approach in undergraduate class projects. Which decomposition is easier to understand, he says plainly, is his own subjective judgment [@parnas1972criteria, pp. 1054, 1056].

In his article of 1968, Conway proposed that organizations that design systems can only produce designs that copy their own communication structures [@conway1968how, Conclusion]. His argument is a "proof" that he himself put in quotation marks. Each part of the system is designed by some group. If two parts have an interface between them, the two groups designing them must agree on an interface specification. If there is no interface, the two groups have nothing to negotiate. So there is a structure-preserving mapping from the structure of the system to the structure of the organization [@conway1968how, A basic relationship]. In plain words, where the system has a connection, the organization has one in the matching place. In a note, he says that this claim may be trivial, hinging on how meaningful negotiation is defined. He adds that it may also come from an observation. One design group almost never compromises its own design to meet the needs of another unless it is absolutely imperative [@conway1968how, Notes]. He gives an example. A research organization of eight people was to write a COBOL compiler and an ALGOL compiler. Five people were assigned to COBOL and three to ALGOL, and the resulting COBOL compiler ran in five phases, the ALGOL compiler in three [@conway1968how, Systems Image Their Design Groups]. The criterion he draws from this is that design work should be organized according to the need for communication [@conway1968how, Conclusion]. The name "Conway's law", which this section's title uses, does not appear in the article of 1968. Its grounds are an argument and a few experiences, not a systematic empirical test.

Put the two side by side. The interface specification in Conway's "proof" is what the two groups need to agree on. It is shared and exclusive: both groups depend on the same interface, and if each changes it separately, the two sides no longer fit. Parnas's decomposition hides each decision likely to change inside one module. Only that module then depends on the decision, which is no longer shared. What remains shared between modules is only the interfaces (the book's reading). Changing an interface has to be agreed with the groups that depend on it, which is exactly what Conway's "proof" says. Alternatively, the old and new versions can coexist for a while (question 2 of @alg-na-check).

## Conclusion: require agreement only on shared and exclusive state {#sec-na-thesis}

Now gather the threads of the preceding chapters on when agreement is needed, following the four sentences of the prologue's thesis (@sec-prologue-thesis). Each step is marked with its status. It may be a theorem, or a model, description, or evidence of an earlier chapter, which keeps that chapter's qualifications. It may be what a constitution and a handbook say, or what protocols do. The rest are the book's reading, summary, or inference.

1. **Theorem.** In the model of @thm-im-flp, message delays have no upper bound and one process may crash. With inputs 0 or 1, no deterministic protocol solves consensus while tolerating one crash fault (@cor-im-consensus). Aggregating preferences has impossibilities too. With finitely many voters and more than two alternatives, no rule can satisfy Arrow's conditions all at once (@sec-ar-theorem). A rule under which more than two alternatives can win and that always elects a single winner leaves room for misreporting, unless it is a dictatorship (@sec-mn-gs).
2. **A model of an earlier chapter.** In Buchanan and Tullock's framework, a rule requires the consent of a certain share of people. The higher this share, the lower the external costs that a person expects others to impose, and the higher the decision-making costs of reaching agreement (@def-vx-costs). This is an assumption of their model, of which they drew only the shape of the curves; it is not empirical evidence.
3. **A description of an earlier chapter.** Organizations decide what to deal with first under limited attention, and attention is a scarce resource (@sec-ag-attention). The models of that chapter are descriptive: they describe how organizations actually decide, not how they should decide (@sec-ag-limits).
4. **Evidence of an earlier chapter.** In surveys of citizens' dealings with the police and the courts, perceived procedural fairness is closely tied to perceived legitimacy. Whether this association is causal has not been established, and it has not been tested in organizations such as open-source projects (@sec-lg-justice, @sec-lg-limits). Legitimacy answers why the losers accept that one version.
5. **Theorem.** Suppose the states form a monotonic semilattice, or concurrent updates commute pairwise and each is delivered to every replica exactly once in causal order. Then replicas that have delivered the same updates have equivalent states (@thm-na-cvrdt). This chapter reads this as "no ordering needed".
6. **Theorem.** In the model of relational transducers, a program has a confluent, coordination-free implementation if and only if it is monotonic (@thm-na-calm).
7. **Theorem.** In the model of Bailis et al., a globally I-valid system can execute a set of transactions with coordination-freedom, transactional availability, and convergence if and only if they are I-confluent with respect to the invariant. When they are not, the ways out are to coordinate, or to give up validity, availability, or convergence (@thm-na-iconf).
8. **The book's reading.** What steps 5–7 have in common is that each marks out a range within which neither ordering nor coordination is needed. None of the three says that what is needed outside that range is consensus in the sense of @def-im-consensus. Shapiro et al. even state outright that strong eventual consistency does not require solving consensus (@sec-na-conditions). Reserving a quota is a form of synchronization, which the long report says may be needed only occasionally. What is reserved is the right to a given number of decrements, and once it is used up, more must be reserved (@sec-na-crdt-limits).
9. **What a constitution and a handbook say.** The constitution of Holacracy specifies that a Role's Domains are the assets or processes that it may exclusively control (@sec-pw-flat). By @def-na-shared, state that others still want to change is still shared; the constitution only settles in advance who makes the changes. Fogel's handbook says that a fork copies all the code and creates a second version. The name, the developers, and the attention of users, however, have to be won anew (@sec-vx-fork). The code can be kept in two copies; the name cannot.
10. **The book's summary.** Parnas says that when modules are divided by information hiding, all that groups must agree on is the interfaces. Conway says that two groups with no interface between them have nothing to negotiate. Dewey and Ostrom give related distinctions: a matter becomes public only when its consequences extend beyond those concerned, and clear boundaries mark out the scope of a decision center. This book reads the four as pointing in the same direction: draw the boundaries clearly, and fewer matters need to be decided jointly. None of the four gave a theorem, and Dewey and Ostrom did not put forward this proposition (@sec-na-public to @sec-na-modules).
11. **The book's inference.** Only shared and exclusive state can need agreement among the parties in advance (@def-na-shared). Even there, one can still wait, or accept divergence and compensate afterwards (@thm-na-iconf, @sec-na-calm). When agreement is to be reached, the way to reach it is chosen by the type of problem (@sec-prologue-three; for the practices called "consensus", see @sec-meanings). The rest of the state can proceed separately, to be merged afterwards or not merged at all. Steps 5–7 hold only for machine state with a declared invariant and way of merging; organizations rarely write either down explicitly, so this step is an analogy, not a deduction.
12. **The book's inference.** Getting from step 11 to a recommendation takes three more premises. First, requiring agreement has costs: in the model of step 2, the more people whose consent is required, the higher the decision-making costs. Second, agreement may be impossible to guarantee: the theorems of step 1 are limits of exactly this kind. Third, reaching agreement draws on attention, and attention is scarce (step 3). Where nothing requires agreement, these costs buy nothing. So, under these three premises, a good organization requires agreement only on shared and exclusive state. There it chooses the way to reach agreement by the type of problem, as step 11 says. On the rest it lets the parties proceed independently. This recommendation has its limit. Step 4 reports that perceived procedural fairness is closely tied to legitimacy, and that whether this is causal has not been established (@sec-lg-justice). One element of that fairness is whether one has a chance to speak. So the recommendation is about what the state itself requires, not about what legitimacy may require. For a matter that need not be agreed in advance, letting those affected by it take part in the decision may still matter for whether the losers accept the outcome.
13. **What protocols do; the next chapter's question.** Once agreement has been reached, a protocol does not rewrite it, but only appends after it. In the log of @sec-rf-log, an entry already decided never changes; to change the value of a key, a new write is decided later in the log. Whether decisions in an organization can be amended in this way is the question of @sec-revisable.

Steps 11 and 12 correspond to the third sentence of the prologue's thesis. Step 11 is narrower than either "consensus matters" or "consensus does not matter": it says only where agreement in advance is not needed. The recommendation of step 12 holds only when its three premises hold. The first is an assumption of a model, the second is a group of theorems, and the third comes from a descriptive model. The "capacity to evaluate" in the first sentence of the prologue's thesis is not discussed in this chapter; it is left to @sec-cheap-proposals.

From this one can obtain a set of questions for judging whether a matter needs agreement in advance. It is the book's reading of the results above, not a proven rule.

::: {.algorithm #alg-na-check title="Whether a matter needs agreement in advance (the book's reading)"}
For a piece of state, ask in turn:

1. **Is it shared?** Besides the proposer, who else depends on the same version of it and has changes to make to it? If no one does, it needs no agreement in advance.
2. **Can two versions coexist?** Can each party keep a copy of its own, with users choosing for themselves (plugins, forks, experimental branches)? If so, the versions can coexist, at the cost of maintaining two copies and of dividing the users (@sec-vx-healthy).
3. **Do the operations commute, and is the computation monotonic?** If so, the parties can each act separately and merge afterwards (@thm-na-cvrdt, @thm-na-calm).
4. **Will merging break the invariant?** If not, the parties can each act separately (@thm-na-iconf). If it will, one can still see whether the operations or the invariant can be rewritten so that it will not: ranges, reserved quotas, requiring only "some unique value".
5. **Which costs more, waiting or divergence?** What remains is the shared and exclusive part. Reaching agreement in advance means waiting, sometimes for people who do not answer; without agreement in advance, there must be compensation or correction afterwards. When waiting costs more, one can accept divergence and prepare to compensate; when divergence costs more, one can choose a way of reaching agreement by the type of problem (@sec-prologue-three).
:::

::: {.example #ex-na-moot title="Four Moot matters"}
The scenario is constructed for teaching. The column "Questions asked" is numbered by @alg-na-check, leaving out the questions that need not be asked.

| Matter | Questions asked | Conclusion |
|---|---|---|
| The unit of timeouts in the configuration | 1 Shared: users' configurations all depend on this one unit, and several maintainers each want to change it to a different unit. 2 Cannot coexist: an option has only one unit. 3 Do not commute: the order of the two changes determines the result. 4 Will break: changing the unit means converting the existing values along with it, and when two concurrent changes are merged, some value is always read in the wrong unit. | Shared and exclusive; weigh it by question 5. If it is to be agreed in advance, any choice will do: this is a coordination problem (@sec-prologue-three), and a convention or first come, first served is enough |
| An experimental storage engine | 1 Shared once it is in the main branch: many people depend on the main branch and also want to change it. 2 Can coexist: its author keeps it as a plugin in the author's own repository, only the author wants to change it, and those who try it choose for themselves. | The engine itself needs no agreement in advance; the plugin interface is still shared and must be agreed in advance |
| The next release | 1 Shared: users and packagers depend on the same release, and several maintainers want to make it. 2 Cannot coexist: a version number corresponds to only one release. 3 The report "this subsystem is ready" is monotonic; "everything is ready" requires hearing from everyone, and is not monotonic. 4 Will break: version numbers are unique and sequential. | Readiness reports are submitted separately; the release must be agreed in advance, for example by letting only the release manager tag it, or by withdrawing and compensating when something goes wrong |
| The project's name | 1 Shared: users, distributions, and the download page all depend on this name, and those who fork also want to use it. 2 Cannot coexist: a fork can copy the code but not the name (@sec-vx-fork). 4 Will break: a name can refer to only one project. | Shared and exclusive; weigh it by question 5. Who uses the name is often decided outright by the party that holds the trademark or controls the domain |
:::

Once proposals become cheap, will more matters need agreement, or fewer? This set of questions does not say. The prologue raised two opposite judgments, that agreement becomes more important and that many things need not be agreed first. It added that each may hold in a different place (@sec-prologue-test). By step 11, this hypothesis can be stated more exactly. For state that can coexist or be merged, cheap trial and error makes agreement unnecessary; for shared and exclusive state, more proposals compete for it. @sec-cp-hypothesis tests the prologue's hypothesis and its opposite along this distinction, and gives examples of which case a decision falls under. How large a share each case takes in real projects is still unknown.

Another matter is more basic. For Bailis et al., the invariants are written in the database schema and the ways of merging in the code, so I-confluence can be checked item by item. They also caution that this analysis only prevents violations of the invariants given; when an invariant is wrong or missing, the system can still go wrong [@bailis2014coordination, §4.3]. Most of an organization's constraints are not written down in this way, and merging, too, relies on negotiation (the book's inference). On the side of machines, only commands that conflict need ordering, and monotonic computations need no coordination. There is little theory, however, on how an organization can recognize in advance the matters that truly conflict. This is the question of when things must converge, which the epilogue lists (@sec-epilogue-open), and it remains unsolved.

## The two vocabularies side by side {#sec-na-table}

The table below sets the two vocabularies used in this chapter side by side, row by row. The grades follow @tbl-of-terms. "Exact" means that in some model of this chapter the two sides are the same mathematical object. "Similar" means that the structures are close but the conditions differ. "None" means that nothing on the other side matches the concept. The Basis column gives the section of this book that supports each row.

::: {.table #tbl-na-terms title="The vocabularies of distributed systems and organization theory side by side"}
| Distributed systems | Organization and political theory | Correspondence | Basis |
|---|---|---|---|
| Shared: more than one party depends on the same version and wants to change it | Public matters (Dewey); boundaries of users and of the resource (Ostrom) | Similar: both settle who is counted in; Dewey's public is only affected by consequences and need not want to change anything, and his criterion needs someone to judge it | @sec-na-public, @sec-na-polycentric |
| Exclusive: concurrent changes whose merge violates the invariant | Subtractability of common-pool resources (Ostrom) | Similar: both say that one party's use reduces what is available to others; subtractability is a property of the resource, while being exclusive is relative to an invariant | @sec-na-polycentric, @def-na-shared, @ex-na-nonneg |
| Invariant (Bailis et al.) | Consequences that need care (Dewey) | Similar: both say what must be preserved; an invariant is a predicate written down in advance, while most of an organization's constraints are not written down | @sec-na-public |
| State that only one party depends on (not shared) | A module that hides a decision (Parnas) | Similar: both make a decision affect only one party; the division into modules is the designer's judgment | @def-na-shared, @sec-na-modules |
| Designating in advance who makes the changes (still shared); each replica taking IDs from its own range | A Role's Domains (Holacracy) | Similar: both settle once, in advance, who may change which part; Domains can be changed through the Governance Process | @def-na-shared, @sec-na-invariant, @sec-pw-flat |
| The same data type and way of merging, chosen in advance by all replicas | An interface specification agreed between groups (Conway) | Similar: both are the part that must be the same before each side goes its own way; Conway himself says his argument may be trivial | @sec-na-commute, @sec-na-modules, @sec-na-limits |
| Replicas updating separately | Polycentricity: decision centers formally independent of each other | Similar: polycentric centers also have competition, contracts, and central mechanisms between them, and whether they function independently is an empirical question; replicas have only merging between them | @sec-na-polycentric |
| Merge function (union, maximum) | None | None: in this chapter's sources in organization theory, there is no merge rule agreed in advance that is commutative and idempotent | @sec-na-commute, @sec-na-public to @sec-na-modules |
| Coordination (item 3 of @def-na-calm; Definition 5 of Bailis et al.) | The coordination problem (@sec-prologue-three) | None: the same word; coordination between machines is communication to make sure that all the relevant messages have been received, and the coordination problem is getting everyone onto the same option | @def-na-calm, @sec-na-invariant |
:::

No row of the table is "Exact". All three theorems require states, operations, and ways of merging to be written out explicitly, and the corresponding concepts in organization theory have no such form. All this table can show is that the two sides are structurally close.

## Limits {#sec-na-limits}

Each of the chapter's three theorems has its model. The two CRDT theorems assume that processes do not act maliciously and that updates are eventually delivered. The operation-based one also requires every update to be delivered to every replica exactly once, in causal order. They are sufficient conditions. The CALM theorem characterizes programs as relational transducers and defines consistency as confluence, and the authors themselves say that this definition does not fully capture the role of coordination. The I-confluence theorem protects only declared invariants, and takes the merge to be the union of sets of versions. The CRDT theorems say when ordering is unnecessary, and the other two when coordination is unnecessary; none of them says that what is needed is consensus.

The chapter's inferences make two leaps. The first is from machines to organizations: an organization's state rarely has an explicit invariant and way of merging, so applying the theorems to organizations is an analogy. The second is from "no coordination needed" to "no agreement needed". A set can be added to and removed from separately, but the single choice "additions win, or removals win" is still a decision that needs agreement.

::: {.frontier}
**Settled.**

- State-based objects that form a monotonic semilattice, and operation-based objects whose concurrent updates commute and are delivered exactly once in causal order, are strongly eventually consistent (@thm-na-cvrdt).
- In the CALM model, a program has a confluent, coordination-free implementation if and only if it is monotonic (@thm-na-calm).
- In the model of Bailis et al., an invariant can be maintained without coordination, with availability and convergence, if and only if the transactions are I-confluent. With unique IDs, inserting a specified value fails this condition. With a threshold, only one of increments and decrements passes it (@thm-na-iconf).

**Disputed.**

- How strong Conway's claim is: he himself says that it may be trivial, hinging on how meaningful negotiation is defined (@sec-na-modules).
- Whether the design principles explain the success or failure of common-pool resources. Two-thirds of the studies in the review cited by the lecture confirm them; the studies that found them inadequate tended to read them too rigidly (@sec-na-polycentric).

**Unknown.**

- How an organization can recognize shared and exclusive matters in advance; this chapter's set of questions is a reading and has not been tested (@sec-na-thesis).
- Once proposals become cheap, whether separable state or shared and exclusive state makes up the majority (@sec-na-thesis; for the test, see @sec-cp-hypothesis).
- Whether coordination and compensation can be unified into what the authors call "eventual non-deterministic agreement" (@sec-na-calm).
:::

This chapter has separated the state that needs no agreement in advance from the state that may need it. For the part that needs agreement, whether those who come later can still amend a decision once it is made is the question of @sec-revisable.

## Further reading {#sec-na-reading .unnumbered}

- @shapiro2011conflict is short; the definition of SEC and the two sufficient conditions are all in §2. @shapiro2011comprehensive is the earlier long report, with complete specifications of counters, registers, sets, and graphs, and the counter that must not go negative used in this chapter.
- @hellerstein2020keeping is a survey; §1 introduces the problem with the two graph examples, and §2 sketches the proof.
- Table 2 of @bailis2014coordination lists which common constraints and operations are I-confluent, and §6 covers TPC-C.
- @ostrom2009beyond is a Nobel lecture that reviews the research from polycentricity to common-pool resources; the updated list of design principles is on p. 422.
- @parnas1972criteria and @conway1968how are both short. Conway's website has the original of his article, with a note he wrote forty-two years later.

## Exercises {#sec-na-exercises .unnumbered}

::: {.exercise #exr-na-gset title="Why one integer is not enough"}
The counters of two replicas both start at 0. A increments twice and B once, and then they merge each other's state. (1) If the state is one integer and merge takes the larger of the two, what are the final values of the two replicas? (2) If merge takes the sum, and A merges B's state twice and then B merges A's, what is each value? Which condition of @thm-na-cvrdt is violated? (3) Do it again with the G-counter (@alg-na-counters).

::: solution
(1) A is 2 and B is 1; after the merges both are 2, less than the actual 3. Taking the larger gives a semilattice and converges, but the value it converges to has lost B's increment. (2) A is first 2 + 1 = 3, and after one more merge, 4. After B merges A, B is 1 + 4 = 5. The sum is not idempotent and is not a least upper bound, which violates condition (ii). (3) A is (2, 0) and B is (0, 1); merges in any order, any number of times, give (2, 1), with value 3.
:::
:::

::: {.exercise #exr-na-iconf title="Which invariants need no coordination"}
For each pair of invariant and operation below, decide whether it is I-confluent, and say what would happen if Moot did not agree in advance: (1) "every issue has at least one label", with the operation of removing a label; (2) "every patch refers to an existing issue", with the operation of creating a patch; (3) "there are at most five maintainers", with the operation of adding a maintainer.

::: solution
(1) No. Two replicas each remove one of an issue's two labels; each still has one, and after the merge none is left. This has the same form as the example of Bailis et al. in which there must be at least one user. (2) Yes, as long as issues are never deleted. The issues that the patches created on either side refer to all exist, and they still exist after the merge; this is their insertion under a foreign key. If issues may be deleted, and one side deletes an issue while the other creates a patch referring to it, the merge has a dangling reference. (3) No. Two replicas each add a maintainer when there are four. Each then has five, and after the merge there are six. This is a "less than some number" threshold meeting increments.
:::
:::
