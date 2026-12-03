---
status: done
synopsis: "If a protocol is required to order requests by which one most nodes received first, network delays can make the receive orders form a Condorcet cycle. This chapter covers this impossibility result, the blocks that get around it, and several related models, and ends by setting the vocabularies of coordination and preference side by side."
brief:
  question:
    - "Can a replication protocol order requests by which one most nodes received first?"
  ideas:
    - "A consensus protocol guarantees only that the replicas use the same order, not which order, and the order decides whose request takes effect (@sec-of-order)."
    - "Each node's receive order is a ranking, and network delays suffice to make the majority relation cycle (@sec-of-cycle)."
    - "Transactions that form a cycle go into the same block, and the blocks are still arranged by the majority relation (@sec-of-cycle)."
    - "Byzantine faults come without motives in the model, rational participants pursue their own utility, and the two kinds of model make different assumptions about each kind of node (@sec-of-bar)."
  evidence:
    - "**Theorem:** When the external network is asynchronous or its delays can reach n rounds, and γ ≤ (n−1)/n, liveness and receive-order fairness cannot both hold (@sec-of-cycle)."
    - "**Theorem:** Free will and ordering unanimity cannot both hold (@sec-of-oligarchy)."
    - "**Counterexample:** Theorem 3 of Melnyk et al. says that when the inputs are rankings and f < n/3, a synchronous protocol can reach agreement that satisfies Pareto validity; four cyclic rankings are a counterexample to it (@sec-of-preferential)."
  open:
    - "**Unknown:** What a protocol that both tolerates Byzantine faults and satisfies the axioms of social choice can achieve is still an open problem (@sec-of-limits)."
sources: ["Kelkar, Zhang, Goldfeder, Juels 2020", "Kelkar, Deb, Long, Juels, Kannan 2023", "Zhang, Setty, Chen, Zhou, Alvisi 2020", "Melnyk, Wang, Wattenhofer 2018", "Aiyer et al. 2005", "Abraham, Dolev, Gonen, Halpern 2006", "Daian et al. 2020"]
---
# Bridge: Condorcet inside protocols {#sec-order-fairness}

A booking system has one seat left. Two travelers submit booking requests at almost the same moment; the system passes the requests to several replicas, and the replicas execute them in the same order: the request placed first gets the seat, and the one placed second receives "sold out". The protocols of @sec-part-coordination guarantee that every replica executes the requests in the same order; which order that is, the protocols do not ask. In this example, "which order" means "who gets the seat".

A natural requirement is this: whichever request most replicas receive first goes first. This requirement treats each replica's receive order as a ballot, and the output order as the majority opinion of those ballots. @sec-part-preference has shown that majority opinion can cycle. This chapter shows that network delays suffice to make receive orders cycle, so this requirement cannot be met under general network conditions. It then covers ways around it, Byzantine agreement when the inputs are themselves rankings, and models that contain both faults and motives.

This chapter is the bridge between @sec-part-coordination and @sec-part-preference. Each of the earlier chapters uses the vocabulary of one discipline only; here the two vocabularies appear side by side. Where the same word means different things on the two sides (agreement, validity, independence, agenda, leader, honest), this is explained where the word is used. The last section sets the two vocabularies side by side, row by row, and says whether each correspondence is exact, only similar, or absent.

## Why order becomes a stake {#sec-of-order}

State machine replication (@sec-im-replication) has the replicas start from the same initial state and execute the same sequence of commands in the same order, so they reach the same state. For commands that commute, which goes first makes no difference. The two booking requests do not commute: the one executed first takes effect, and the one executed second fails. Kelkar, Zhang, Goldfeder, and Juels point out that the two properties a consensus protocol must satisfy are agreement and liveness: the former ensures that correct nodes obtain the same log, and the latter dictates when new transactions enter the log. These two properties, however, do not guard against an adversary manipulating the actual ordering of transactions in the log. In leader-based protocols, a malicious leader can directly choose the final ordering [@kelkar2020order, abstract]. This matches the description in @sec-rf-log: the Multi-Paxos leader decides the position of each command. The external validity of @sec-vd-external does not stop this either, because every order passes the same check.

In financial applications, order maps directly to money. The example Kelkar et al. give is this: Bob's balance is 0, transaction tx0 sends 5 dollars from Alice to Bob, and transaction tx1 sends 5 dollars from Bob to Carol. With tx0 first, both are valid; in the opposite order, tx1 is invalid [@kelkar2020order, §1]. On public blockchains, getting ahead of others is profitable in itself. Daian et al. measured arbitrage bots on decentralized exchanges on Ethereum: these bots pay high transaction fees and optimize network latency to get their trades executed ahead of ordinary users' transactions. They competitively bid up fees for early positions, in what the authors call priority gas auctions [@daian2020flash, abstract]. Counting only one kind of arbitrage transaction, which profits unconditionally, they obtain a lower bound on the total revenue of this kind: more than USD 6 million as of the first version of their paper (April 2019) [@daian2020flash, §1].

Zhang et al. say the same thing from the standpoint of permissioned blockchains: in traditional state machine replication, the order of command execution is immaterial to fault tolerance; in permissioned blockchains, nodes have a stake in where transactions are placed [@zhang2020byzantine, abstract].

Hence the intuitive requirement of **order fairness**: if enough nodes receive one transaction before another, the first should come before the second in the output log. Kelkar et al. call it a third property of consensus, and compare it to the validity of single-shot Byzantine agreement: if all correct nodes start with the same value, the decided value should be that value; if all correct nodes hold that tx1 precedes tx2, the log should order them that way too [@kelkar2020order, §1]. The validity here is the weak validity of @def-vd-weak. The word "validity" is not used in @sec-part-preference; the closest thing there is the Pareto principle, and @sec-of-preferential will show a paper that links the two explicitly.

## The Condorcet cycle in receive orders {#sec-of-cycle}

The definitions, theorems, and protocols of this section follow the full version of the paper by Kelkar et al. (August 2020, in the IACR preprint archive, number 2020/269), and the section and item numbers cited are those of the full version.

**Model.** The system is permissioned: the identities of the $n$ nodes are fixed in advance, and during a run the adversary can control at most $f$ nodes. A node never controlled by the adversary is what the paper calls honest, that is, a correct process in the sense of @sec-part-coordination; this chapter writes "correct node". Clients send each transaction to all nodes. The paper distinguishes two networks: the **external network** from clients to nodes, and the **internal network** among the nodes [@kelkar2020order, §2.1, §2.2]. The external network is synchronous if, once any transaction has been received by some node, all nodes receive it within at most $\delta$ rounds, where $\delta$ is known. When it is partially synchronous, this bound exists but is unknown; when it is asynchronous, the only guarantee is that transactions eventually arrive [@kelkar2020order, §2.2]. A node's **receive order** is the sequence in which it receives the transactions from the external network. A node writing a transaction into the log it outputs is said to **deliver** it [@kelkar2020order, §2.3]. The paper calls the order fairness defined by the nodes' order of receipt **receive-order fairness**:

::: {.definition #def-of-receive title="Receive-order fairness (Kelkar et al.)"}
Let $\tfrac12 < \gamma \le 1$. For any two transactions $x$ and $y$, let $\eta$ be the number of nodes that received both after the warmup time. If at least $\gamma\eta$ of them received $x$ before $y$, then no correct node delivers $y$ before it delivers $x$. The parameter $\gamma$ is called the order-fairness parameter.
:::

The paper calls the two transactions $m$ and $m'$; in this book $m$ is the number of alternatives and $b$ a proposal number, so they are written $x$ and $y$ here [@kelkar2020order, Definition 4.1]. The warmup time is a period after the protocol starts running, before which liveness is not required [@kelkar2020order, §2.3]. In the examples below, every node receives every transaction, and $\eta = n$.

**An example.** Three nodes, 1, 2, and 3, and three transactions. Clients send tx1, tx2, and tx3 at 0, 10, and 20 milliseconds. Every link has a delay of 25 milliseconds, except three that take 50 milliseconds: tx1 to node 2, tx1 to node 3, and tx2 to node 3. These delays are set by the book for illustration; the three receive orders they produce are exactly the three of the paper's Example 4.2 [@kelkar2020order, §4.1]. The paper names the three nodes A, B, and C; in this book capital letters always denote alternatives, so the nodes are numbered.

::: {.example .trace #ex-of-cycle title="Receive orders and the majority relation of three nodes (delays constructed by the book)"}
| Node | tx1 arrives | tx2 arrives | tx3 arrives | Receive order |
|---|---|---|---|---|
| 1 | 25 | 35 | 45 | tx1, tx2, tx3 |
| 2 | 50 | 35 | 45 | tx2, tx3, tx1 |
| 3 | 50 | 60 | 45 | tx3, tx1, tx2 |

| Pair of transactions | Nodes that received the first one earlier | Count |
|---|---|---|
| tx1, tx2 | 1, 3 | 2 |
| tx2, tx3 | 1, 2 | 2 |
| tx3, tx1 | 2, 3 | 2 |

In all three pairs the majority is 2 of 3: tx1 before tx2, tx2 before tx3, and tx3 before tx1.
:::

When $\gamma \le 2/3$, 2 nodes already reach $\gamma\eta$, and the definition requires tx1 before tx2, tx2 before tx3, and tx3 before tx1 in the log; no order can do that [@kelkar2020order, §4.1]. Treat each receive order as a voter's ranking: the three rankings are then the Condorcet cycle of @sec-mj-cycle, and the counts in the table are the pairwise majorities there. This correspondence is exact: the book's figures and tests count these pairs directly with the voting code of @sec-majority. The correspondence ends at the form: a receive order is a fact produced by the network, not a node's preference, and a correct node reports it as it is.

```{figure}
//| figure: of-cycle
//| label: fig-of-cycle
//| fig-cap: "Receive orders and the majority relation for three nodes and three transactions. The delays and sending times are set by the book for illustration, and the default is the delays of @ex-of-cycle. Click a delay to step it through 25, 50, 75, and 100 milliseconds; or pick a link under \"Link\" and use the buttons to make it slower or faster; at the top, γ can be changed to 1. An arrow points from the transaction most nodes received first to the one they received later, and its number is the count of those nodes; it is drawn solid when it meets the requirement of γ, and dashed otherwise. When magenta arrows join head to tail, the majority relation cycles. A seal-red frame in the output row is a delivered block."
```

In @fig-of-cycle, reduce the delay from tx2 to node 3 to 25 milliseconds: node 3's receive order becomes tx2, tx3, tx1, the majority relation becomes the total order tx2, tx3, tx1, and the cycle disappears. Changing a single link is enough to make the cycle appear or disappear. Of the $4^9 = 262{,}144$ delay settings of this model, 14,400 form a cycle; this is a property of this book's delay model, not a statistic of any real network. Change $\gamma$ to 1, and every pair needs all 3 nodes to agree; no pair in the default example reaches that, and only dashed lines remain in the figure: the definition then makes no demand on these three transactions.

The example generalizes to $n$ nodes as the following theorem.

::: {.theorem #thm-of-impossible title="Impossibility of receive-order fairness (Kelkar et al.)"}
Consider any $n$, $f$, and any internal network. Suppose the external network is asynchronous, or synchronous or partially synchronous but with a delay bound $\delta \ge n$ rounds, and suppose $\gamma \le (n-1)/n$. If a protocol satisfies liveness in every environment that meets these conditions, it cannot also satisfy receive-order fairness with parameter $\gamma$.
:::

::: {.proof}
Number the nodes 1 to $n$, and let clients submit $n$ transactions, tx1 to tx$n$. Node 1 receives them in the order tx1, tx2, …, tx$n$; node $i \ne 1$ receives them in the order tx$i$, …, tx$n$, tx1, …, tx$(i-1)$. All nodes except node 2 receive tx1 before tx2, all nodes except node 3 receive tx2 before tx3, and so on; all nodes except node 1 receive tx$n$ before tx1. Every pair has $n-1 \ge \gamma n$ nodes agreeing, so receive-order fairness requires tx1 before tx2, …, tx$(n-1)$ before tx$n$, and tx$n$ before tx1, which is impossible [@kelkar2020order, Theorem 4.3].
:::

The proof uses three things. The first is the condition on the external network: the same transaction can reach different nodes many rounds apart, which the paper considers the primary reason for the impossibility. If the external network is synchronous with $\delta \le 1$, then when a node receives tx1, tx2, tx3 in that order, no node can receive tx3 before tx1, and the cycle cannot arise [@kelkar2020order, §4.2]. The second is liveness: a protocol that never delivers a transaction does not violate the definition, so the theorem holds only for protocols that satisfy liveness. The third is $\gamma \le (n-1)/n$: when $\gamma = 1$, no pair in the proof meets the requirement, and choosing $\gamma = 1$ in @fig-of-cycle shows exactly this case. The proof does not use the adversary: all nodes may be correct, and the paper stresses that this result is independent of the adversary [@kelkar2020order, §4.1].

Setting $\gamma = 1$ does not rescue receive-order fairness. The paper's Theorem 4.4 says, under the same conditions on the external network: as long as $f \ge 1$, a protocol that satisfies agreement and liveness cannot satisfy receive-order fairness for any $\gamma \le 1$. The proof for $\gamma = 1$ reuses the receive orders of @thm-of-impossible and has one controlled node misreport a single pair: node 1 falsely claims to have received tx$n$ before tx1. The other nodes cannot tell this apart from its really having received them that way. In that case all nodes received tx$n$ first, and $\gamma = 1$ also requires tx$n$ before tx1. When node $i$ is controlled and falsely claims to have received tx$(i-1)$ before tx$i$, the reasoning is the same. The other nodes do not know which node is controlled, and these runs cannot be told apart, so the requirements on the pairs again join into a cycle [@kelkar2020order, Theorem 4.4]. In @fig-of-cycle all nodes are correct, so it cannot show this case.

**Block-order fairness.** The paper's way out is to relax "before", which gives **block-order fairness**:

::: {.definition #def-of-block title="Block-order fairness (Kelkar et al.)"}
Let $\tfrac12 < \gamma \le 1$, with $\eta$ as above. If at least $\gamma\eta$ nodes received $x$ before $y$, then every correct node delivers $x$ at a position no later than the position at which it delivers $y$. Transactions delivered at the same time are said to be in the same block.
:::

Receive-order fairness requires $x$ before $y$; block-order fairness requires only that $x$ come no later than $y$, that is, before it or at the same time [@kelkar2020order, §1, §4.3]. The paper stresses that this is not a partial order: agreement still requires all nodes to output the same total order, and the transactions in a block are also arranged in one and the same order; only this order is no longer constrained by the fairness condition [@kelkar2020order, §1].

The paper calls this family of protocols Aequitas [@kelkar2020order, abstract]. They deliver the transactions of a cycle at the same time, putting them in one block [@kelkar2020order, §5.1]. This uses the graph-theoretic notion of a **strongly connected component**: a maximal set of vertices of a directed graph that can all reach one another. Contracting each component to a single vertex gives a graph without cycles. The rule below is the book's simplification of the paper's rule. The paper adds an edge between a pair of transactions when, among the node logs the protocol has selected, enough logs received the first one earlier, with a threshold that depends on $\gamma$ and $f$ [@kelkar2020order, §5.1, §6.1]. This book takes $f = 0$ and uses every node's log, and the condition then becomes "at least $\gamma n$ nodes received the first one earlier".

::: {.algorithm #alg-of-blocks title="Blocks by strongly connected components (the book's simplification of the Aequitas ordering rule)"}
Input: the receive orders of the $n$ nodes, and a parameter $\tfrac12 < \gamma \le 1$.

1. For each pair of transactions $x$ and $y$: if at least $\gamma n$ nodes received $x$ before $y$, add an edge $x \to y$. The condition $\gamma > \tfrac12$ ensures that a pair has an edge in at most one direction.
2. Find the strongly connected components of this graph; each component is a block.
3. Repeatedly take out and deliver a block that has no edge from a block not yet delivered; when more than one block can be taken, take the one containing the lowest-numbered transaction.
4. Within a block, the transactions are arranged by number.
:::

Steps 1 and 2 have the same structure as in the paper, with the threshold of step 1 simplified as described above. The paper calls the graph built in step 1 the dependency graph [@kelkar2020order, §1.1]. Steps 3 and 4 are the book's fixed rule. The paper's protocol runs online: when there is no edge between two blocks, it waits until the two have common successors, decides by the number of successors, and, if those are still equal, decides by a relation given in advance. The order within a block may also be decided by this relation [@kelkar2020order, §6.1].

The sequence in which step 3 takes out blocks is a topological order of the contracted graph: when there is an edge $x \to y$, the block containing $x$ either is the block containing $y$ or is delivered before it. So the output satisfies block-order fairness. When the graph has no cycle, each block holds one transaction, and every pair with an edge is arranged in the direction of the edge, so the output also satisfies receive-order fairness. The book's tests checked both points for all 262,144 delay settings of @ex-of-cycle, and checked that the blocks match the strongly connected components found by another algorithm. The three transactions of @ex-of-cycle form one block.

::: {.example #ex-of-blocks title="Five transactions: a cycle in the middle (numbers constructed for teaching)"}
The receive orders of the three nodes are node 1: tx1, tx2, tx3, tx4, tx5; node 2: tx1, tx3, tx4, tx2, tx5; node 3: tx1, tx4, tx2, tx3, tx5. All three nodes receive tx1 first and tx5 last, so there is an edge from tx1 to every other transaction, and from every other transaction to tx5. Among the middle three, nodes 1 and 3 receive tx2 before tx3, nodes 1 and 2 receive tx3 before tx4, and nodes 2 and 3 receive tx4 before tx2; with $\gamma = 2/3$ they form a cycle. The strongly connected components are {tx1}, {tx2, tx3, tx4}, and {tx5}, and the output is tx1 | tx2 tx3 tx4 | tx5. With $\gamma = 1$ there are no edges among the middle three, each of the five blocks holds one transaction, and the order of tx2, tx3, and tx4 is decided entirely by the fixed rule of step 3.
:::

```{figure}
//| figure: of-blocks
//| label: fig-of-blocks
//| fig-cap: "The receive orders and blocks of @ex-of-blocks. In the dependency graph each column is a block; a gray box is a strongly connected component with more than one transaction, and the magenta arcs inside it are the majority relation among them. In the output row, each seal-red frame is a block, delivered from left to right. Click a transaction to swap it with the one on its right (the last one swaps with the one on its left); or choose a node and two places and press \"Swap the two\". The data are constructed by the book."
```

In @fig-of-blocks, swap places 3 and 4 of node 2: its receive order becomes tx1, tx3, tx2, tx4, tx5, the cycle disappears, and each of the five blocks holds one transaction.

::: {.example #ex-of-iia title="The block rule does not satisfy independence of irrelevant alternatives (the book's calculation)"}
Start from @ex-of-blocks with $\gamma = 2/3$. Node 1 receives tx2 before tx4, and nodes 2 and 3 receive tx4 before tx2. The two are in the same block and arranged by number, so the output puts tx2 before tx4. Now let only node 2 swap tx3 and tx4, so that its receive order becomes tx1, tx4, tx3, tx2, tx5. None of the three nodes has changed its order of tx2 and tx4, yet the output is tx1 | tx4 | tx2 | tx3 | tx5, with tx4 now before tx2. Treating a shared block as a tie gives the same conclusion: before, the two were tied, and now tx4 comes first. All that changed is the position of tx3 in node 2's receive order, and independence of irrelevant alternatives in @def-ar-swf does not allow such a change. Click tx3 in node 2's row in @fig-of-blocks to get this case.
:::

**How many nodes are needed.** With faulty nodes present, the threshold must discount their influence. The paper's synchronous protocol requires $\gamma n - f > n/2$, that is, $n > 2f/(2\gamma - 1)$, since otherwise edges in both directions might be added between a pair of transactions. With $\gamma = 1$ this means that correct nodes are a majority [@kelkar2020order, §6.1]. In the asynchronous protocol, a node enters the agreement stage once it has received a transaction $n - f$ times, and only $n - 2f$ of the selected logs are guaranteed to come from correct nodes; the condition becomes $n > 4f/(2\gamma - 1)$, and with $\gamma = 1$ it still requires $n > 4f$ [@kelkar2020order, §7]. Both protocols guarantee only what the paper calls **weak liveness**: a transaction is guaranteed to be delivered only once some other transaction has been received by all nodes sufficiently later than it. Later transactions push earlier ones out of the system [@kelkar2020order, §2.3].

::: {.table #tbl-of-aequitas title="Conditions of the Aequitas protocols (Kelkar et al., full version, Figure 1)"}
| Protocol | Network | Condition on the number of nodes | Liveness | Order fairness |
|---|---|---|---|---|
| Synchronous, with or without a leader | Internal and external networks both synchronous | $n > 2f/(2\gamma-1)$ | Weak liveness | Block-order fairness |
| Asynchronous, with or without a leader | Any | $n > 4f/(2\gamma-1)$ | Eventual weak liveness | Block-order fairness |
:::

The condition in the asynchronous row comes from the discussion at the start of §7 of the paper; the pseudocode written out in that section takes $\gamma = 1$, and all three of its theorems assume $f < n/4$. For the two leader-based versions, the paper gives only an outline [@kelkar2020order, §7, §8.1].

When the external network is synchronous with $\delta \le 1$, the synchronous protocol also satisfies receive-order fairness, and a modified protocol also satisfies liveness in the usual sense [@kelkar2020order, §6.5, §6.6]. According to the abstract of its paper, Themis, which Kelkar and Juels later proposed with Deb, Long, and Kannan, is designed for permissioned Byzantine consensus with at most $f$ faulty nodes and $n \ge 4f+1$. It enforces the strongest notion of fair ordering proposed up to that paper's publication, and achieves standard liveness rather than the weaker liveness achieved by previous work with the same fairness property [@kelkar2023themis, abstract].

::: {.case title="Three replicas of Moot receive three conflicting writes"}
Moot (this book's fictional open-source distributed key-value store, see @sec-prologue-case) has three replicas. Suppose three clients write three different values, X, Y, and Z, to the same key at almost the same moment, labeled tx1, tx2, and tx3, and the network delays happen to be those of @ex-of-cycle (set for illustration). The receive orders of the three replicas form a cycle. If Moot orders by @alg-of-blocks, the three writes fall into one block and are executed by number within it, and Z, executed last, becomes the value of the key. Z wins not because most replicas received it first: each of the three writes loses 1 to 2 against another. Change the rule within the block, and the final value could be X or Y. All three clients receive "write succeeded", only one client's value remains, and which one remains is decided by this fixed rule.
:::

## Keeping a few nodes from deciding the order {#sec-of-oligarchy}

Kelkar et al. ask how far the output order must follow the receive orders. Zhang, Setty, Chen, Zhou, and Alvisi ask a different question: how far can faulty nodes sway the order? They separate ordering from agreement and call it Byzantine ordered consensus [@zhang2020byzantine, abstract]. They call client requests commands, and this section does the same.

**Model.** The system has $n$ nodes, at most $f$ of which are Byzantine, and nodes both submit and execute commands [@zhang2020byzantine, §2]. Each node attaches to each command it sees an **ordering indicator**, such as a timestamp, and the indicators have a precedence relation. The (indicator, command) pairs given by all correct nodes form the profile of the correct nodes. One deterministic run of the protocol is called a **trace**; under the same profile, different behavior of the faulty nodes and different timing of messages give different traces [@zhang2020byzantine, §3]. In this model, they define three properties.

- **Byzantine oligarchy**: for every profile of the correct nodes and every pair of commands $c_1$ and $c_2$ in it, there is a trace in which the correct nodes' logs put $c_1$ first, and also one in which they put $c_2$ first. That is, whatever indicators the correct nodes give, the faulty nodes can decide the order of any pair. The oligarchy here is unrelated to the oligarchic rule of @sec-ar-limits, which there means a group of voters with decisive power over the social preference.
- **Free will**: (i) for every profile of the correct nodes, there is a trace in which all commands enter the log; (ii) there are two profiles $P_A$ and $P_B$ such that every pair of commands they share has a trace under $P_A$ that orders it one way and a trace under $P_B$ that orders it the opposite way. It rules out arbitrarily refusing commands, and also rules out rules fixed in advance, such as ordering by hash value.
- **Byzantine democracy**: there is a profile of the correct nodes in which, for every pair of commands, both orders can be obtained by some trace. Unlike oligarchy, the faulty nodes sway the order only on some profiles [@zhang2020byzantine, §3].

::: {.theorem #thm-of-democracy title="Free will implies Byzantine democracy (Zhang et al.)"}
In the model of Zhang et al. ($n$ nodes, at most $f$ of them Byzantine), every protocol that satisfies free will admits Byzantine democracy.
:::

::: {.derivation title="The idea of the proof"}
Line up a sequence of $n+1$ profiles from $P_A$ to $P_B$, adjacent ones differing in the proposals of only one node: in the $i$-th profile, the proposals of the first $i-1$ nodes are taken from $P_B$ and the rest from $P_A$. By free will, under the first profile $c_1$ can come first, under the last $c_2$ can come first, and under every profile both commands can enter the log. So somewhere in between the order flips, and at the flip only one node, $i$, has changed its proposals; this node decides the order of $c_1$ and $c_2$. If node $i$ is Byzantine, it can make both orders of $c_1$ and $c_2$ appear on the correct profile formed by the other nodes' proposals, and from this the paper derives Byzantine democracy [@zhang2020byzantine, §3]. This step assumes that node $i$ can be Byzantine, so the proof requires $f \ge 1$ (the book's explanation).
:::

The key step of the proof, replacing voters one at a time to find the one that changes the outcome, is the same as finding the pivotal voter in @sec-ar-theorem (the book's inference).

The second result says that even unanimous correct nodes are not enough. **Ordering unanimity** requires: for two commands $c_1$ and $c_2$ that have entered the log, if every correct node that saw both gave $c_1$ an indicator that precedes the one it gave $c_2$, and there is at least one such node, the log puts $c_1$ first [@zhang2020byzantine, §3].

::: {.theorem #thm-of-unanimity title="Free will and ordering unanimity cannot both hold (Zhang et al.)"}
In the model of Zhang et al. ($n$ nodes, at most $f$ of them Byzantine), no protocol satisfies both free will and ordering unanimity.
:::

The proof sketch uses 4 nodes and $f = 1$. Nodes 1 to 4 order four commands as $c_1c_2c_3c_4$, $c_2c_3c_4c_1$, $c_3c_4c_1c_2$, and $c_4c_1c_2c_3$. For each pair $c_i$, $c_{i+1}$ (subscripts modulo 4), three nodes put the first one first, and the fourth node does the opposite. Any node may be Byzantine, so ordering unanimity applies to every precedence backed by three nodes; these four precedences form a cycle and cannot all hold [@zhang2020byzantine, §3]. This profile is exactly the receive orders of the proof of @thm-of-impossible with $n = 4$ (the book's check). Kelkar et al.'s proof of Theorem 4.4 uses the same argument as this one (the book's summary): when any node may be faulty, the requirement that the correct nodes be unanimous falls on every precedence backed by at least $n-f$ nodes; with $f = 1$ that is $n-1$, and the views of $n-1$ nodes can form a cycle.

**Ordering linearizability.** The property Zhang et al. propose that can be achieved is **ordering linearizability**: let $O_1$ and $O_2$ be all the indicators correct nodes give $c_1$ and $c_2$; if every indicator in $O_1$ precedes every indicator in $O_2$, the log puts $c_1$ first. It avoids the cycle because it expresses preferences through precedence in real time, and that relation cannot itself form a cycle [@zhang2020byzantine, §3].

Their protocol Pompē has $n = 3f + 1$ nodes and uses digital signatures; the network can drop, reorder, and delay messages, and liveness requires a weak form of synchrony [@zhang2020byzantine, §4]. In the ordering phase, a node collects signed timestamps for a command from $2f+1$ nodes and takes their median as the command's timestamp. The consensus phase can use any leader-based Byzantine state machine replication protocol, and the log is ordered by the assigned timestamps, with ties broken by hash value [@zhang2020byzantine, §4.1]. At least $f+1$ of the $2f+1$ timestamps come from correct nodes, and taking the median is the same as dropping $f$ timestamps from each end, so the assigned timestamp lies between timestamps of correct nodes. It follows that if the highest timestamp correct nodes give $c_1$ is lower than the lowest timestamp correct nodes give $c_2$, and both are committed, the correct nodes' logs put $c_1$ before $c_2$ [@zhang2020byzantine, §4.2]. They point out that the protocol of Kelkar et al. needs at least $4f+1$ nodes in the same setting (leader-based, partially synchronous, $\gamma = 1$) [@zhang2020byzantine, §7].

Each of the two papers gives an example of taking the median. Kelkar et al. use theirs to show that ordering by median timestamp is easy to manipulate [@kelkar2020order, §5]; Zhang et al. acknowledge that Pompē has the same case, and say that in the usual case, where correct nodes' clocks are well enough synchronized and network delays are small, the window for manipulation is small [@zhang2020byzantine, §4.3].

::: {.table #tbl-of-median title="Two examples of taking the median (numbers from the papers)"}
| | Example of Kelkar et al. | Example of Zhang et al. |
|---|---|---|
| Nodes | 1 to 5, node 5 faulty | $n = 4$, timestamps of nodes 1 to 3 taken, node 3 faulty |
| Times for the first | 1, 1, 4, 4; node 5 reports 3 | 0, 3; node 3 reports 3 |
| Times for the second | 2, 2, 5, 5; node 5 reports 2 | 1, 4; node 3 reports 2 |
| Medians | 3 and 2 | 3 and 2 |
| Correct nodes | All received the first one earlier | All gave the first one the earlier timestamp |
| Output | The second one first | The second one first |
:::

Node 5 actually received the two at times 2 and 3, and swapped the two times [@kelkar2020order, §5]. In both examples the correct nodes' times put the first one first, yet the output is the reverse, so neither approach satisfies ordering unanimity, in line with @thm-of-unanimity. Neither example violates ordering linearizability. Its premise requires the highest time correct nodes give the first one to be earlier than the lowest time they give the second. Here 4 is not earlier than 2, and 3 is not earlier than 1, so the premise fails and the property makes no demand (the book's inference). Ordering linearizability governs commands that correct nodes separate in time; for commands they do not separate, the order can still be changed by one faulty node.

## Byzantine agreement when the inputs are rankings {#sec-of-preferential}

The receive orders of the previous two sections are facts produced by the network. The inputs Melnyk, Wang, and Wattenhofer study are themselves preferences: each of $n$ nodes has a ranking of three or more alternatives, at most $f < n/3$ of the nodes are Byzantine, and the nodes must agree on a common ranking [@melnyk2018byzantinepreferential, abstract]. The paper writes $t$ for the number of Byzantine nodes; this book writes $f$. This section follows the arXiv version of the paper (March 2018), and the numbers cited are those of that version.

They start from Arrow's theorem [@melnyk2018byzantinepreferential, §2]. A dictatorial rule is unacceptable, because the dictator may be a Byzantine node; so any reasonable Byzantine agreement protocol must give up either independence of irrelevant alternatives or the Pareto principle, which the paper calls weak Pareto. They point out that in the fault model, independence of irrelevant alternatives means that when the correct nodes' inputs do not change, the outcome does not change, however the Byzantine nodes report. This cannot be upheld: in two runs where the correct nodes have the same inputs, a Byzantine node can pose as a correct node and report two different rankings, and the outcomes may then differ [@melnyk2018byzantinepreferential, §2]. They keep the Pareto principle, in the following form.

::: {.definition #def-of-pareto title="Pareto validity (Melnyk, Wang, and Wattenhofer)"}
For any two alternatives $c_i$ and $c_j$: if all correct nodes rank $c_i$ before $c_j$, the agreed ranking also ranks $c_i$ before $c_j$.
:::

They point out that with only two alternatives, this is the familiar validity condition of Byzantine agreement: if all correct nodes have the same input, they all decide that input; with $m$ alternatives, Pareto validity requires this for each of the $\binom{m}{2}$ pairs of alternatives [@melnyk2018byzantinepreferential, §2]. This condition is the weak validity of @def-vd-weak applied pair by pair, and both are on the coordination side. It has the same form as the Pareto principle of @def-ar-swf, with one difference: "every voter" is replaced by "every correct node". This difference decides whether the condition can be met. The Pareto principle concerns all voters and can always be met; a dictatorial rule meets it. The protocol does not know in advance which nodes are correct, and the example below shows that Pareto validity sometimes cannot be met together with agreement. The definition involves two notions that should be kept apart: the ranking the nodes agree on is agreement in the sense of @sec-part-coordination; all correct nodes ranking a pair the same way is unanimity in the sense of @sec-part-preference.

Running binary Byzantine agreement pair by pair does not solve the problem, because the pairwise majorities can cycle [@melnyk2018byzantinepreferential, §2]. Their Algorithm 1 adapts the King algorithm and runs $f+1$ rounds, each with a node designated in advance, which the paper calls the dictator of that round. In each round, every node broadcasts its ranking (step 2); if a pair of alternatives points the same way in at least $n-f$ of the rankings received, the node proposes that precedence (step 4); if it receives the same proposal at least $f+1$ times, the node fixes that pair (step 8) and adjusts its own ranking so that the pair is in it (step 9); the dictator of the round broadcasts its ranking, and nodes whose fixed pairs all agree with it adopt it (step 13) [@melnyk2018byzantinepreferential, §4]. They prove that when $f < n/3$, the precedences proposed by correct nodes contain no Condorcet cycle of three alternatives (Lemma 1). The paper's Lemma 2 says that in step 8 a node can always put the proposed pairs into its own ranking; Theorem 3 says that when the algorithm ends, all nodes have the same ranking, which satisfies Pareto validity [@melnyk2018byzantinepreferential, §4]. The example below shows that with at least 4 alternatives, Lemma 2 and Theorem 3 fail on some inputs.

::: {.example .trace #ex-of-four title="The first round of Algorithm 1 on four cyclic rankings (the book's check)"}
Take $n = 4$ and $f = 1$, with all four nodes correct and four alternatives. The rankings of nodes 1 to 4 are the four of Zhang et al. in the previous section: $c_1c_2c_3c_4$, $c_2c_3c_4c_1$, $c_3c_4c_1c_2$, and $c_4c_1c_2c_3$.

| Step | What each node does |
|---|---|
| Step 2 | Broadcasts its ranking and receives all four |
| Step 4 | $c_1$ before $c_2$, $c_2$ before $c_3$, $c_3$ before $c_4$, and $c_4$ before $c_1$ each appear in 3 rankings, reaching $n - f = 3$, so it proposes these four precedences; $c_1$ against $c_3$ and $c_2$ against $c_4$ are both 2 to 2, and are not proposed |
| Step 8 | Each proposal is received 4 times, at least $f + 1 = 2$, so these four pairs are fixed |
| Step 9 | The four pairs form the cycle $c_1 \to c_2 \to c_3 \to c_4 \to c_1$; no ranking can contain them all, and this step has no result that meets its requirement |
| Step 13 | The dictator's ranking cannot agree with all four pairs either |

The proposed precedences contain no cycle of three alternatives, so Lemma 1 holds.
:::

§2 of the paper defines a Condorcet cycle as the smallest preference profile that produces a cycle, that is, three rankings over three alternatives. After Lemma 1 the paper says that, by Lemma 1, no Condorcet cycle can be proposed in step 4, so all the proposed pairs can be arranged into a ranking; the proof of Lemma 2 orders the alternatives by the proposed relation and uses this [@melnyk2018byzantinepreferential, §2, §4]. In @ex-of-four the proposed pairs contain no cycle of three alternatives but do contain a cycle of length 4, so this inference fails here, and so do Lemma 2 and Theorem 3 (the book's check).

::: {.note title="The scope of this check"}
That Lemma 2 and Theorem 3 fail on the input of @ex-of-four is the book's check, not a published result. The list below says what it rests on, how to test it, and what it leaves untouched.

- **The version read.** This section reads version 1 on arXiv (7 March 2018); as of December 2026 it is the only version there. The paper later appeared in the proceedings of WINE 2018. The book has not read that version and makes no claim about whether its algorithm and proofs are the same as in version 1.
- **How to test it.** Every step of @ex-of-four can be done by hand: the four rankings, the count for each pair, the four pairs proposed in step 4, and the cycle they form. The book's tests check each of these. They also check three more things: the proposed pairs contain no cycle of three alternatives; no ranking holds all four pairs; and when any one node may be Byzantine, Pareto validity demands exactly these four pairs. The tests are in `test/of-chapter.test.ts`.
- **What is not affected.** Lemma 1 holds. The proof of the lower bound on the approximation ratio (Theorem 4) does not use Algorithm 1, and the chapter's account of it stands.
- **What was not found.** As of December 2026 the book has found no paper or correction that points this out, and the authors have not been asked.
:::

This is not just a problem of Algorithm 1. Put Pareto validity side by side with the ordering unanimity of @thm-of-unanimity:

::: {.table #tbl-of-two-unanimities title="Pareto validity and ordering unanimity (the book's comparison)"}
| | Pareto validity (Melnyk et al.) | Ordering unanimity (Zhang et al.) |
|---|---|---|
| Input of a correct node | A ranking of all alternatives | An ordering indicator attached to each command it sees |
| Premise | All correct nodes rank $c_i$ before $c_j$ | Every correct node that saw both gives $c_1$ the earlier indicator, and there is at least one such node |
| Requirement | The agreed ranking ranks $c_i$ before $c_j$ | When both have entered the log, the log puts $c_1$ before $c_2$ |
:::

When every correct node ranks all alternatives and the output also ranks all alternatives, the two premises are the same, and so are the requirements (the book's comparison). So the argument by which Zhang et al. prove @thm-of-unanimity holds here as well: any node may be Byzantine, so the requirement applies to every precedence backed by three nodes, and these four precedences form a cycle [@zhang2020byzantine, §3]. Concretely, if node 2 is Byzantine but runs the protocol as usual with $c_2c_3c_4c_1$, the other three nodes see exactly what they would see if all four nodes were correct, and give the same ranking. These three nodes all rank $c_1$ before $c_2$, and Pareto validity requires their output to do so too. The same reasoning applies to nodes 3, 4, and 1. When all four nodes are correct, by agreement they give the same ranking, and this ranking would have to contain all four precedences, which form a cycle. So with $n = 4$ and at most one Byzantine node, no protocol can satisfy both agreement and Pareto validity in all runs on these inputs. In the run where all four nodes are correct, no pair is 4 to 0, and Pareto validity by itself makes no demand; the contradiction comes from the four other runs, in each of which one node is Byzantine yet runs as usual.

In general, with $m$ alternatives, the $m$ rotated rankings, each assigned to at most $f$ nodes, give the same conclusion; this requires $mf \ge n$. With $m = 3$ this requires $f \ge n/3$, outside the algorithm's assumption, and with three alternatives the only possible cycle is one of three alternatives, so Lemma 1 suffices (the book's inference).

They then use the Kemeny ranking (@def-mj-kemeny) as the rule. With Byzantine nodes present, the Kemeny ranking of the correct nodes cannot be computed exactly, so they measure by the **approximation ratio**: the ratio of a ranking's sum of Kendall tau distances to the correct nodes' rankings to the same sum for the Kemeny ranking [@melnyk2018byzantinepreferential, §5.1]. The lower bound is that there are profiles such that, after the Byzantine nodes change the edge weights, the Kemeny ranking of the resulting profile has an approximation ratio of $n/(n-2f)$; when $f$ is close to $n/3$, this is 3 [@melnyk2018byzantinepreferential, Theorem 4]. The proof of this lower bound reduces to binary agreement on two alternatives and does not use Algorithm 1. Their Algorithm 2 has every node broadcast its ranking and compute the Kemeny ranking of the profile it receives, then runs Algorithm 1 with that as input. The paper's Theorem 6 says that it ends within $f+3$ rounds, sends $O(fn^2 m \log m)$ messages, achieves the lower bound above, and satisfies Pareto validity. The proof uses the fact that Algorithm 1 satisfies Pareto validity [@melnyk2018byzantinepreferential, §5.3]. On the inputs of @ex-of-four, with at most one Byzantine node, no protocol can achieve both agreement and Pareto validity, so the conclusion of Theorem 6 about Pareto validity fails there as well. This algorithm is synchronous. In their conclusion, they say that they do not claim to have chosen the best voting rule, since impossibility results in voting theory show that no such rule exists [@melnyk2018byzantinepreferential, §6].

The results of @sec-part-preference come back here in two ways. One is the cycle: pairwise majorities can cycle, so a protocol cannot decide pair by pair, and @ex-of-four shows that cycles are not only of the three-alternative kind. The other is the Arrow-style conditions. If the protocol's output is viewed as a function of the rankings reported by all nodes, and required to satisfy universal domain, social ordering, the Pareto principle, and independence of irrelevant alternatives, then with at least three alternatives @thm-ar-arrow yields a dictator, and that node may be faulty; this is exactly why Melnyk et al. give up independence of irrelevant alternatives.

## Faults plus motives: the BAR model {#sec-of-bar}

The earlier sections have two kinds of participant. A Byzantine faulty node can do anything; the model only counts such nodes and does not ask why (@sec-bz-motive). The voters of @sec-part-preference have preferences, and misreport their ballots to get outcomes they like better (@sec-manipulation). The model assumes no motive for the former, and the latter pursue their own preferences, so a "deviation" in one model cannot simply be exchanged for a "deviation" in the other. The two models below put both kinds of participant into the same system; they make different assumptions about each kind of participant, and are described separately.

**The BAR model.** Aiyer, Alvisi, Clement, Dahlin, Martin, and Porth consider cooperative services that span multiple administrative domains, for example a group of machines that back up one another's data, each belonging to a different person. They point out that the Byzantine model counts every deviation as a fault and requires the number of faults to be bounded; in such systems all nodes may benefit from selfish behavior, and that bound does not hold [@aiyer2005bar, §1]. The BAR model divides nodes into three kinds [@aiyer2005bar, §2]:

- **Altruistic** nodes follow the protocol exactly, and correspond to correct nodes in the fault-tolerance literature;
- **Rational** nodes are self-interested, maximize their own benefit according to a known utility function, and deviate from the protocol if and only if doing so increases their net utility;
- **Byzantine** nodes may deviate arbitrarily for any reason: they may be faulty, or they may pursue an unknown utility different from that of rational nodes, for example counting damage to the system or its users as a benefit.

Their protocols do not depend on the presence of altruistic nodes: Byzantine nodes make up at most $(n-2)/3$, and all other nodes are rational [@aiyer2005bar, §1]. For the latter two kinds they make further specific assumptions [@aiyer2005bar, §3]: a strong adversary can coordinate the Byzantine nodes arbitrarily; rational nodes benefit from long-term participation and are conservative when estimating the impact of Byzantine nodes, assuming that there are $f$ Byzantine nodes whose behavior minimizes the rational node's utility; if a protocol provides a Nash equilibrium, rational nodes follow it; rational nodes do not collude, and colluding nodes are classified as Byzantine; when deviating and following yield the same benefit, a node follows the protocol. The assumption directly relevant to this chapter is this one: a node's utility depends on the work it must do, not on the order of the work, nor on who requested it. They say the latter two cases can be handled by hiding the contents or the sender of a request until the nodes commit to executing it.

The goals of the protocols also come in two levels. An incentive-compatible Byzantine fault tolerant protocol (IC-BFT) guarantees the specified safety and liveness, and following the protocol is the best choice for rational nodes; a BAR tolerant protocol (BART) guarantees these properties under every deviation of rational nodes; the former are a subset of the latter [@aiyer2005bar, §2]. Their replicated state machine rotates the designated sender, on the grounds that a rational sender has no incentive to submit commands on behalf of remote clients. It needs at least $3f+2$ nodes rather than $3f+1$, also to avoid the sender's conflict of interest. They prove that no node has an incentive to deviate unilaterally [@aiyer2005bar, §5]. This state machine is safe even in an asynchronous network, and liveness is guaranteed only during periods of synchrony [@aiyer2005bar, §3].

**Robust equilibria.** Abraham, Dolev, Gonen, and Halpern start from the game-theoretic side and study secret sharing and multiparty computation. The paper writes $k$ for the size of a coalition and $t$ for the number of players with unexpected utilities, and this section keeps both letters; $t$ means something different from this book's $f$. A joint strategy is $k$-resilient if, for any coalition of at most $k$ players, no member gains even when the whole coalition deviates together; $k = 1$ is a Nash equilibrium (Definition 1). A joint strategy is $t$-immune if the payoffs of the other players do not get worse, whatever at most $t$ players do (Definition 3). They say the utilities of these $t$ players are "unexpected": they may be faulty computers or links, irrational users, or people happy to provide files to others. Together, $k$-resilience and $t$-immunity give $(k, t)$-robustness (Definition 4): a joint strategy is $(k, t)$-robust if, for disjoint $C$ (at most $k$ players) and $T$ (at most $t$ players), whatever $T$ does, the strategy of $C$ is still its best response [@abraham2006distributed, §2, §5]. For example, under their assumptions on utilities, when $3(t+k) < n$, multiparty computation has a practical $(k, t)$-robust mechanism without a mediator, taking 2 rounds in expectation [@abraham2006distributed, Theorem 3]. Cases (c) and (d) of Theorem 3 also assume cryptography and are implemented with the GMW compiler, which they say guards against $t$ arbitrary, even malicious, players [@abraham2006distributed, §5]. All their results depend on a synchronous model [@abraham2006distributed, §1].

::: {.table #tbl-of-bar title="What the two models assume about each kind of participant"}
| | BAR (Aiyer et al.) | $(k, t)$-robust (Abraham et al.) |
|---|---|---|
| Arbitrary behavior, unknown motive | Byzantine nodes, at most $(n-2)/3$, can be coordinated by one adversary | At most $t$ players with unexpected utilities, arbitrary strategies |
| Following the protocol | Altruistic nodes (present in the model; the protocols do not depend on them) | Not a separate class; players not in $C$ or $T$ follow the strategy |
| Pursuing utility | Rational nodes, known utility, no collusion, conservative about Byzantine nodes | All players outside $T$ are rational, and at most $k$ may collude |
| Collusion | Colluders are classified as Byzantine | Coalitions are within the model |
| Guarantee | Following the protocol is a Nash equilibrium (IC-BFT), or every rational deviation is tolerated (BART) | Coalition members do not gain by deviating, and players outside $T$ are not harmed by $T$ |
| Network | Safety does not depend on synchrony; liveness does | All results depend on synchrony |
:::

Both models put "faulty" and "motivated" into different classes, and each bound counts only its own class. Neither model addresses the problem of this chapter's earlier sections. BAR explicitly assumes that rational nodes do not care about the order of the work, while the arbitrage bots of @sec-of-order care precisely about order; the $(k, t)$-robust results target secret sharing and multiparty computation, not the order of a log (the book's inference).

## The two vocabularies side by side {#sec-of-table}

The table below sets the two vocabularies used in this chapter side by side, row by row. "Exact" means that in some model of this chapter the two sides are the same mathematical object; "Similar" means that the structures are close but the conditions differ; "None" means that a concept on one side has no counterpart on the other. The basis for each row is in the last column.

::: {.table #tbl-of-terms title="The vocabularies of coordination and preference side by side"}
| Coordination (@sec-part-coordination) | Preference (@sec-part-preference) | Correspondence | Basis |
|---|---|---|---|
| Receive orders and the counts on them (@def-of-receive) | Preference profiles and pairwise majorities (@sec-mj-cycle) | Exact: treat each receive order as a ranked ballot, and the count for a pair of transactions is the pairwise majority count, with threshold $\gamma n$; the correspondence ends at the form, since a receive order is not a preference | @ex-of-cycle |
| The decided value (@def-im-consensus) | Social ordering (@def-ar-swf) | Similar: in the model of Melnyk et al. both are rankings, the former without ties; but the protocol's output is not a function of the reported rankings, since Byzantine nodes can report different rankings to different nodes, and the outcome also depends on the dictator of each round | @sec-of-preferential |
| Validity (@def-vd-weak) | Pareto principle (@def-ar-swf) | Similar: Pareto validity is weak validity pair by pair, with the same form as the Pareto principle; but the Pareto principle concerns all voters and can always be met, while Pareto validity concerns a set of correct nodes not known in advance, its requirement falls on precedences agreed by any $n-f$ nodes, and it may be impossible to meet together with agreement | @def-of-pareto, @ex-of-four |
| Quorum (@sec-px-quorum) | Majority | Similar: the threshold $\gamma n$ gives a majority relation with a threshold on receive orders; quorums intersect so that later participants learn of decisions already made, and voting has no such need | @ex-of-cycle, @tbl-vd-analogies |
| Leader, proposer (@sec-rf-log) | Agenda setter (@sec-mn-agenda) | Similar: a leader directly sets the positions of commands, while an agenda only sets the sequence of votes, and the voting is still done by the voters; the "dictator" of each round in the algorithm of Melnyk et al. is a role in the protocol, not the dictator of Arrow's theorem | @sec-of-order, @sec-of-preferential |
| Byzantine fault (@sec-bz-problem) | None | None: voters all have preferences, and there is no class whose motives are left out; BAR puts the two in different classes | @sec-of-bar |
| None | Manipulation (@sec-manipulation) | None: processes in a protocol have no preferences | @sec-of-oligarchy |
| Order fairness (@def-of-receive) | Independence of irrelevant alternatives (@def-ar-swf) and neutrality (@def-mj-may) | Similar (the book's inference): the definition's requirement on a pair of transactions looks only at each node's order of that pair, and every pair uses the same threshold, like independence of irrelevant alternatives and neutrality; the output of @alg-of-blocks satisfies neither, since the order of a pair can change with a third transaction, and arranging by number within a block is not neutral either | @ex-of-iia |
| Agreement | Unanimity | None: agreement says that the processes' outputs are the same, unanimity that the voters' preferences are the same | @def-of-pareto |
| Independence of faults (@sec-bz-motive) | Independence of irrelevant alternatives | None: the former is a premise of counting $f$, the latter a condition on aggregation rules | @def-ar-swf |
| Honest (the word of Kelkar et al. and of the proof-of-work literature) | Sincere voting (@sec-mn-example) | None: the former means a correct node, the latter voting by one's own preferences; the altruistic nodes of BAR follow the protocol | @sec-of-cycle, @sec-of-bar |
:::

Zhang et al. also say that non-dictatorship and unanimity in Arrow's theorem inspired their Byzantine oligarchy and ordering unanimity, and that the results of Gibbard and Satterthwaite on manipulation inspired their definition of Byzantine democracy [@zhang2020byzantine, §7]. These are inspirations and similarities, not two statements of the same theorem: Byzantine oligarchy is about whether faulty nodes can decide the order on every profile, while the dictator of Arrow's theorem is a voter who can always decide the social ordering. There is only one exact correspondence: the majority relation of @ex-of-cycle, which, with receive orders treated as rankings, is the same calculation as in @sec-mj-cycle. Pareto validity is weak validity pair by pair, but both are on the coordination side; it shares only its form with the Pareto principle: the Pareto principle can always be met, while on the inputs of @ex-of-four, with at most one Byzantine node, Pareto validity cannot be met together with agreement.

One question of the two parts has not been touched yet: the correct answer. The decided value of @sec-part-coordination only has to satisfy the conditions, and is neither right nor wrong; @sec-part-preference reads votes as estimates of a correct ranking only in @sec-mj-mle, and elsewhere no preference is right or wrong. The ordering linearizability of Zhang et al. is an exception: it states its requirement through precedence in real time; if the commands really have a true order, the nodes' receive orders are noisy observations of it, and ordering by majority becomes estimation (the book's inference). @sec-part-truth starts from here: when is a group's judgment more likely to be correct?

## Limits: where this chapter's models stop {#sec-of-limits}

**Order fairness looks only at receive orders.** Receive-order fairness and block-order fairness both take each node's receive order as a given input. To whom a transaction is sent, and when, is decided by the external network and the sender, outside the definitions. Zhang et al. acknowledge that a strong adversary that controls the whole network can selectively reorder or delay messages among correct nodes to bias the assigned timestamps, and that it appears impossible to curb this completely [@zhang2020byzantine, §8].

**No fairness within a block.** Block-order fairness allows the transactions of a cycle to appear in any order within the same block, and this order is decided by a rule agreed in advance. In Moot's example, which write remains is decided precisely by this rule.

**This chapter's figures and examples have no faulty nodes.** In @fig-of-cycle and @fig-of-blocks all nodes are correct and every node receives every transaction, and @alg-of-blocks is the simplification for $f = 0$; for thresholds and node counts with faults, see @tbl-of-aequitas. The delay model is set by the book for illustration, and the counts are properties of this model.

**Faults plus preferences.** Each of this chapter's models covers one half. The nodes of Kelkar et al. and of Zhang et al. have faults but no preferences; the inputs of Melnyk et al. are preferences, but correct nodes report them truthfully and Byzantine nodes have no motive; BAR and $(k, t)$-robustness have both faults and motives, but BAR assumes that rational nodes do not care about order, and $(k, t)$-robustness does not target the order of a log. When participants may be faulty and may also act strategically for the sake of order, which axioms of social choice a Byzantine protocol can satisfy while guaranteeing agreement is an open problem (@sec-epilogue-open).

## Further reading {#sec-of-reading .unnumbered}

- The full version by Kelkar, Zhang, Goldfeder, and Juels: the definitions and the impossibility results are in [@kelkar2020order, §4], and the three stages of Aequitas in [@kelkar2020order, §5]. Reading the latter shows the parts this chapter simplified away: how nodes exchange logs, and how they settle on which logs to use.
- The definitions of Zhang et al. are short and complete [@zhang2020byzantine, §3]; for the cases in which Pompē can still be influenced by one faulty node, see [@zhang2020byzantine, §4.3].
- Melnyk, Wang, and Wattenhofer explain, condition by condition, how the conditions of May's theorem and Arrow's theorem change once placed in the Byzantine model [@melnyk2018byzantinepreferential, §2].
- The BAR model and all of its assumptions about each kind of node [@aiyer2005bar, §2, §3].
- The three definitions of resilience, immunity, and robustness by Abraham, Dolev, Gonen, and Halpern [@abraham2006distributed, §2, §5]; readers can compare them with the way Byzantine fault tolerance counts.

## Exercises {#sec-of-exercises .unnumbered}

::: {.exercise #exr-of-unanimous}
Take $\gamma = 1$ under the delays of @ex-of-cycle. Which edges does @alg-of-blocks add? What is the output? Does it satisfy receive-order fairness with parameter 1? Of the six orders of the three transactions, how many satisfy it?

::: {.solution}
Every pair has only 2 nodes agreeing, short of 3, so there are no edges. Each of the three strongly connected components holds one transaction, step 3 takes them out by number, and the output is tx1, tx2, tx3. With $\gamma = 1$, receive-order fairness constrains only pairs on which 3 nodes agree; there is no such pair here, so the output satisfies it, and so do all six orders. The definition then makes no demand on these three transactions, and the order is decided entirely by the fixed rule.
:::
:::

::: {.exercise #exr-of-resilience}
Let $f = 1$. By @tbl-of-aequitas, with $\gamma = 1$, at least how many nodes do the synchronous and the asynchronous Aequitas protocols each need? And with $\gamma = 3/4$? Compare with the $n = 3f + 1$ of Pompē.

::: {.solution}
The synchronous protocol needs $n > 2f/(2\gamma-1)$. With $\gamma = 1$, $n > 2$, so at least 3; with $\gamma = 3/4$, $n > 4$, so at least 5. The asynchronous protocol needs $n > 4f/(2\gamma-1)$. With $\gamma = 1$, $n > 4$, so at least 5; with $\gamma = 3/4$, $n > 8$, so at least 9. Pompē uses 4. The closer $\gamma$ is to 1/2, the lower the threshold $\gamma n$ for adding an edge; since it must still exceed half after discounting $f$ faulty nodes, the smaller the share of faulty nodes must be.
:::
:::

::: {.exercise #exr-of-median}
In the left-hand example of @tbl-of-median, what are the median times of the two transactions when node 5 truthfully reports the times 2 and 3 at which it received them? And after the swap? Do the times of the four correct nodes satisfy the premise of ordering linearizability?

::: {.solution}
With a truthful report, the times for tx1 are 1, 1, 2, 4, 4, with median 2, and the times for tx2 are 2, 2, 3, 5, 5, with median 3, so tx1 comes first. After the swap, the times for tx1 are 1, 1, 3, 4, 4, with median 3, and those for tx2 are 2, 2, 2, 5, 5, with median 2, so tx2 comes first. The highest time the four correct nodes give tx1 is 4, and the lowest they give tx2 is 2. Since 4 is not earlier than 2, the premise fails, and ordering linearizability makes no demand on this pair.
:::
:::
