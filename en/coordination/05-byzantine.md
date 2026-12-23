---
status: done
synopsis: "Some participants may lie, or one may pose as many. Can the rest still agree? For a fixed list of participants, this chapter shows when their number must exceed three times the number of liars. When anyone may join, it shows how Bitcoin counts votes by computing power instead, and why its guarantee is only a probability."
brief:
  question:
    - "When some processes may lie, or even pose as many participants, can the rest still reach agreement? How many correct processes are enough?"
  ideas:
    - "A traitor can tell different people different things and alter what it relays. Without signatures, one traitor among three generals is enough to make agreement impossible to guarantee (@sec-bz-bound)."
    - "With at most f liars, take 3f+1 replicas and wait for 2f+1 at each step. Any two such groups then share a correct replica. The protocols PBFT and HotStuff both rest on this count (@sec-bz-pbft)."
    - "When anyone may join, one person can pose as many. Bitcoin counts votes by computing power (hash power) rather than by identity, and agreement holds only in a probabilistic sense (@sec-bz-open)."
    - "An adversary that keeps the blocks it finds secret for a while can hold a larger share of the chain than its share of hash power. Chain quality measures this gap (@sec-bz-quality)."
  evidence:
    - "**Theorem:** With messages on time, no signatures, and at least three generals, a solution exists if and only if n ≥ 3f+1, where n counts the generals and f the traitors. With signatures, the problem of one commander escapes this bound (@sec-bz-bound)."
    - "**Theorem:** When all that is known is that message delays have some bound eventually (partial synchrony), n ≥ 3f+1 is needed with or without signatures (@sec-bz-bound)."
    - "**Simulation:** This book reproduces the Bitcoin paper's table of the probability that a payment is taken back. Without the paper's approximation, more blocks must be waited for: against an attacker with 45% of the hash power, 539 instead of 340 (@sec-bz-open)."
  open:
    - "**Limit:** The model does not ask why a participant lies. Participants that pursue their own interests belong to another model, which this chapter does not discuss (@sec-bz-motive)."
sources:
  - "Pease, Shostak, Lamport 1980"
  - "Lamport, Shostak, Pease 1982"
  - "Dolev, Strong 1983"
  - "Dwork, Lynch, Stockmeyer 1988"
  - "Castro, Liskov 1999"
  - "Yin et al. 2019"
  - "Douceur 2002"
  - "Nakamoto 2008"
  - "Garay, Kiayias, Leonardos 2015"
  - "Garay, Kiayias, Leonardos 2024"
  - "Rosenfeld 2014"
  - "Bano et al. 2019"
---
# When processes lie or impersonate others: Byzantine fault tolerance and open networks {#sec-byzantine}

Four servers keep the same ledger, and one of them has been broken into. It tells one server "the payment has arrived" and another "there is no such payment", and it alters what it passes on from the others. How can the remaining three record the same ledger? In the previous three chapters, processes may crash and may be slow, but every message they send follows the protocol. This chapter drops that assumption. Through a software bug, a hardware failure, or an attack, a process may send messages that do not follow the protocol, including saying different things to different processes. A fault of this kind is called a **Byzantine fault**.

The chapter has two halves. In the first, the participating processes form a list fixed in advance, and the question is how many correct processes the list must contain at least. The answer depends on two things: how long messages take, and whether they can be signed. In two cases, the number of processes must exceed three times the number of faults. In the first, delays have a known bound (synchrony), there are no signatures, and there are at least three processes. In the second, all that is known is that delays have some bound eventually (partial synchrony), and signatures make no difference. With synchrony and signatures, the problem of one commander giving an order to the others is no longer subject to this bound. In the second half, anyone may join, and one entity can pose as many participants, so counting votes by the list no longer works. Bitcoin counts votes by hash power instead. The agreement it gives holds only in a probabilistic sense: the chance that a decision is overturned keeps shrinking, but is never zero.

## The Byzantine generals problem {#sec-bz-problem}

Lamport, Shostak, and Pease posed the problem as a story [@lamport1982byzantine, §1]. Several divisions of the Byzantine army are camped around an enemy city, each commanded by its own general, and the generals can communicate with one another only by messenger. Some of the generals are traitors. The loyal generals do what the algorithm says, while the traitors may do anything. Whatever the traitors do, the algorithm must bring the loyal generals to agree on the same plan of action.

They first reduce the problem to how one general sends a value to all the others. Suppose that each general $i$ tells the others its observation $v(i)$, and that everyone then combines these values into a plan by the same method. A traitor can tell different values of $v(i)$ to different generals, so two conditions are required. First, any two loyal generals use the same value of $v(i)$, whether or not general $i$ is loyal. Second, if general $i$ is loyal, the value the loyal generals use is the one it sent. Both conditions concern only one value of one general, so it is enough to study how one commander sends an order to the lieutenants.

::: {.definition #def-bz-generals title="Byzantine generals problem"}
A commander must send an order to $n - 1$ lieutenants. Of the $n$ generals, at most $f$ are traitors, and the commander may be one of them. Find an algorithm such that:

- **IC1**: all loyal lieutenants obey the same order;
- **IC2**: if the commander is loyal, then every loyal lieutenant obeys the order the commander sends.
:::

The paper calls IC1 and IC2 the interactive consistency conditions, and notes that when the commander is loyal, IC1 follows from IC2 [@lamport1982byzantine, §1]. If each general takes a turn as commander, the original problem is recovered. In a slightly earlier paper, Pease, Shostak, and Lamport study this combined version directly, under the name **interactive consistency**. Each nonfaulty process computes a vector, all of them compute the same vector, and the component that belongs to a nonfaulty process is that process's own value [@pease1980reaching, §1].

In this book's vocabulary, the generals are processes, the loyal generals are correct processes, and the traitors are processes with Byzantine faults. When telling the story of the generals, this chapter keeps the paper's "loyal" and "traitor"; when discussing protocols, it says "correct" and "Byzantine". An order is either "attack" or "retreat", written A and R.

Compared with @def-im-consensus, only the commander has an input here, and IC2 is another form of validity: it requires something only when the commander is loyal. The difficulty is that the lieutenants cannot simply obey. A traitorous commander can tell one lieutenant to attack and another to retreat. The lieutenants then tell one another the order they received, and a traitorous lieutenant can lie about what it received.

## The one-third bound, and what it depends on {#sec-bz-bound}

How much trouble one traitor can cause depends on how much room the message system gives it. Lamport et al. first consider **oral messages**, messages whose contents are completely under the control of the sender, so that a traitorous sender can transmit any possible message [@lamport1982byzantine, §2]. They define them by three assumptions [@lamport1982byzantine, §3]:

- **A1**: every message that is sent is delivered correctly;
- **A2**: the receiver of a message knows who sent it;
- **A3**: the absence of a message can be detected.

A1 and A2 keep a traitor from interfering with the communication between two other generals. A3 keeps a traitor from preventing a decision simply by not sending messages. When a traitorous commander sends no order, the lieutenants obey the default order R, as agreed in advance. Section 6 of the paper explains that A3 can be met only with timeouts, and that these take two assumptions. There is a fixed maximum time for generating and transmitting a message, and the clocks of sender and receiver are synchronized to within a fixed maximum error [@lamport1982byzantine, §6]. In the terms of @sec-im-models, this is the synchronous model.

### Three generals

Take first three generals and one traitor. The most natural algorithm is this: the commander gives the order, the two lieutenants tell each other the order they received, and each then decides. Runs 1 and 2 in the table below are the two runs of Section 2 of the paper [@lamport1982byzantine, §2]; run 3 is added by this book.

::: {.example .trace #ex-bz-three title="Three runs with three generals"}
| Run | Traitor | Commander sends | Lieutenant 1 receives | Lieutenant 2 receives |
|---|---|---|---|---|
| 1 | Lieutenant 2 | A, A | A, "it said R" | A, "it said A" |
| 2 | commander | A, R | A, "it said R" | R, "it said A" |
| 3 | Lieutenant 1 | R, R | R, "it said R" | R, "it said A" |

The column "Commander sends" gives the orders sent to Lieutenants 1 and 2, in that order; the quotation is the commander's order as relayed by the other lieutenant.
:::

In run 1 the commander is loyal, and IC2 requires Lieutenant 1 to attack. Lieutenant 1 receives exactly the same messages in runs 1 and 2, so it attacks in run 2 as well. In the same way, IC2 requires Lieutenant 2 to retreat in run 3. Lieutenant 2 receives the same messages in runs 2 and 3, so it retreats in run 2. So in run 2 the two loyal lieutenants split, one attacking and one retreating, and IC1 is violated. For the half of the argument that involves run 3, the paper says only that "a similar argument" shows it [@lamport1982byzantine, §2].

The paper at once warns the reader to be very suspicious of such nonrigorous reasoning, and refers to the paper of Pease et al. for a rigorous proof [@lamport1982byzantine, §2]. The reasoning above has a hidden premise: a lieutenant's decision depends only on the two messages it receives in this round. Under this premise, a test of this book checked every possibility. A lieutenant's decision rule is a function from two messages to an order, and there are 16 such functions. With each lieutenant taking one of them, every one of the 256 combinations has IC1 or IC2 broken by some traitor with some choice of what to say. This covers only this one pattern of messages; the general proof is @thm-bz-oral below.

```{figure}
//| figure: bz-generals
//| label: fig-bz-generals
//| fig-cap: "The Byzantine generals problem with one traitor. The commander is at the top, and each column shows the messages one lieutenant receives and its decision. A dashed frame is a message sent by the traitor, and clicking it or pressing \"Next lie\" changes what the traitor says. The buttons under \"Generals\", \"Messages\", and \"Traitor\" select the number of generals, the kind of message, and the traitor; selecting L3 makes the generals four. With L1 as the traitor and a loyal commander that orders a retreat, this is run 3. The initial view is run 1 of @ex-bz-three: Lieutenant 1 holds one A and one R, has no majority, retreats by default, and IC2 fails."
```

### Four generals: OM(1)

With one more general, relayed orders give a majority to go by. Below is the oral message algorithm of Section 3 of the paper in the form it takes with one traitor [@lamport1982byzantine, §3]. The paper writes it as the recursive OM($m$), where $m$ is the number of traitors; this book writes the number of traitors $f$, and so writes OM($f$).

::: {.algorithm #alg-bz-om1 title="Oral message algorithm OM(1)"}
1. The commander sends its order to every lieutenant.
2. Each lieutenant $i$ takes as $v_i$ the order it received from the commander, or R if it received none, and sends $v_i$ to the other $n - 2$ lieutenants.
3. For each $j \ne i$, each lieutenant $i$ takes as $v_j$ the order it received from lieutenant $j$, or R if it received none. Lieutenant $i$ obeys $\mathrm{majority}(v_1, \dots, v_{n-1})$: the order held by more than half of them, or R if there is no such order.
:::

::: {.example .trace #ex-bz-four title="Four generals, one traitor"}
| Traitor | Commander sends | Lieutenant 1 | Lieutenant 2 | Lieutenant 3 |
|---|---|---|---|---|
| Lieutenant 3 | A, A, A | (A, A, R) → A | (A, A, R) → A | traitor |
| commander | A, R, R | (A, R, R) → R | (A, R, R) → R | (A, R, R) → R |

The column "Commander sends" gives the orders sent to Lieutenants 1, 2, and 3, in that order. The column of each lieutenant gives the $(v_1, v_2, v_3)$ it holds and the order it obeys. In the first row, the traitor tells both Lieutenants 1 and 2 that it received R.
:::

In the first case, the traitor's vote is outweighed by two true reports. In the second case, all three lieutenants relay truthfully, so all three hold the same vector, however the commander distributes its orders. The proposition below turns these two points into a proof; it is the case $f = 1$ of Theorem 1 of the paper.

::: {.proposition #prp-bz-om1 title="Correctness of OM(1) with one traitor"}
Suppose that $n \ge 4$ generals communicate directly with one another, and that messages satisfy A1, A2, and A3. At most 1 general is a traitor, which may send messages with any content or send none. Then @alg-bz-om1 satisfies IC1 and IC2.
:::

::: {.proof}
Suppose the commander is loyal and sends the order $v$. Every loyal lieutenant receives $v$ in step 1 (A1). In step 2, apart from lieutenant $i$ itself and the traitor, the other $n - 3$ loyal lieutenants all relay $v$ truthfully. A1 and A2 ensure that lieutenant $i$ knows which value came from whom. So of the $n - 1$ values lieutenant $i$ holds, at least $n - 2$ are $v$. Since $n \ge 4$, $n - 2 > (n - 1)/2$, and the majority order is $v$. This proves IC2, and IC1 follows.

Suppose the commander is the traitor. Then all the lieutenants are loyal. Each lieutenant $j$ sends the $v_j$ it received truthfully to the other lieutenants, and A1 and A2 ensure that every lieutenant receives it and knows that it comes from $j$. When the traitor sends no order, A3 ensures that the lieutenant notices and takes $v_j$ as R, and what the other lieutenants receive is that R. So every lieutenant holds the same vector $(v_1, \dots, v_{n-1})$, the majority gives the same order, and IC1 holds. When the commander is not loyal, IC2 requires nothing.
:::

The first case of the proof uses $n \ge 4$, and the second uses "all the lieutenants are loyal". With two traitors at once, the second case fails: a traitorous lieutenant can "confirm" different orders of the commander to different lieutenants. @exr-bz-two gives an example. For general $f$, the paper proves by induction that OM($f$) satisfies IC1 and IC2 when there are more than $3f$ generals [@lamport1982byzantine, §3, Theorem 1]. The cost is in time and messages. A lieutenant may have to wait for a message that started at the commander and was then relayed by $f$ lieutenants, and up to $(n - 1)(n - 2) \cdots (n - f - 1)$ messages must be sent [@lamport1982byzantine, §7].

::: {.theorem #thm-bz-oral title="The one-third bound with oral messages"}
Suppose that $n \ge 3$ processes communicate directly with one another, and that messages satisfy A1, A2, and A3 (so that delays have a known upper bound and clocks are synchronized). At most $f$ processes have Byzantine faults; these may send messages with any content, alter what they relay, or send nothing. The set of values has at least two elements. Then the Byzantine generals problem has a solution if and only if $n \ge 3f + 1$. The same holds for the version of interactive consistency.
:::

The "if" half is OM($f$) [@lamport1982byzantine, §3, Theorem 1], and Pease et al. give an algorithm for interactive consistency under the same bound [@pease1980reaching, §3]. The "only if" half is proved by Pease et al. [@pease1980reaching, §4], and it holds for any number of rounds of exchanging information. With two generals the problem is trivial: the only lieutenant obeys the commander, and IC1 and IC2 both hold. The paper therefore restricts the impossibility to three or more generals [@lamport1982byzantine, §2, n. 1].

::: {.derivation collapsed=true title="'Only if': the idea of the proof of Pease et al."}
Suppose that $3 \le n \le 3f$, and that some algorithm guarantees interactive consistency. Divide the processes into three nonempty groups $A$, $B$, and $C$, each with at most $f$ processes; only with $n \ge 3$ can three nonempty groups be formed. Construct three runs. In $E_1$, $A$ and $C$ are correct, and the value of $C$ is $v$. In $E_2$, $B$ and $C$ are correct, and the value of $C$ is $v'$. In $E_3$, $A$ and $B$ are correct, and $C$ is faulty. The faulty group speaks as it does in another run. In $E_1$, $B$ says what it says in $E_2$. In $E_2$, $A$ says what it says in $E_1$. In $E_3$, $C$ tells $A$ what it says in $E_1$ and tells $B$ what it says in $E_2$. The paper specifies this level by level for every relayed report. So the processes of $A$ hear exactly the same things in $E_1$ and $E_3$, and so do the processes of $B$ in $E_2$ and $E_3$. In $E_1$, $A$ must record $v$ for $C$, and in $E_2$, $B$ must record $v'$; so in $E_3$, the two groups of correct processes record different values, a contradiction [@pease1980reaching, §4]. This is the reasoning of @ex-bz-three, with each general replaced by a group of processes.

For the generals problem, Lamport et al. take another route. Suppose there were an algorithm for $3f$ or fewer generals that copes with $f$ traitors. Let each of three generals simulate at most $f$ of them. The result is an algorithm for three generals that copes with one traitor, which contradicts the result for three generals [@lamport1982byzantine, §2].
:::

Every assumption of the proof is needed. **A traitor can alter what it relays**: remove this, that is, let messages be signed, and the bound for one commander disappears, as shown below. **Synchrony**: A3 needs it; remove it, and the partially synchronous and asynchronous models below apply. **At most $f$ faults, and $n \ge 3f + 1$**: @ex-bz-three is a counterexample with $n = 3$ and $f = 1$. **At least three processes, at least two values**: the proof of "only if" divides the processes into three nonempty groups and gives $C$ two different values. With two generals or only one value, the problem is trivial. The proof does not use what the traitors want: they may act in any way, and no step of the algorithm depends on why they do so.

### Signatures

Pease et al. point out that their impossibility result depends strongly on one assumption [@pease1980reaching, §5]. A faulty process may withhold the values it has received, and may also relay values it has made up. Signatures remove the second possibility. Lamport et al. state this restriction as a fourth assumption [@lamport1982byzantine, §4]:

- **A4**: (a) a loyal general's signature cannot be forged, and any alteration of the contents of a message it has signed can be detected; (b) anyone can verify the authenticity of a general's signature.

In the signed message algorithm SM(1), the commander sends a signed order to every lieutenant. When a lieutenant receives an order for the first time, it adds the order to its set $V$ and passes the signed message on to the other lieutenants. In the end it obeys $\mathrm{choice}(V)$ [@lamport1982byzantine, §4]. The paper requires only two things of this function: if $V$ holds one order, the function gives that order, and if $V$ is empty, it gives R. The figure of this book also gives R when $V$ holds two orders. A traitorous lieutenant can only relay truthfully or not relay at all, since any change to the content would be detected. Suppose a traitorous commander signs different orders for the two lieutenants. Then both lieutenants receive both orders, both know that the commander is a traitor, and both act by the same rule. Theorem 2 of the paper covers any $f$. When there are at most $f$ traitors, the signed message algorithm SM($f$) solves the Byzantine generals problem, however many generals there are. With fewer than $f + 2$ generals, the problem is vacuous [@lamport1982byzantine, §4, Theorem 2].

Signatures remove the requirement on the number of processes, but not the requirement on time. Without signatures, Fischer and Lynch had already shown that at least $f + 1$ rounds are needed. Dolev and Strong generalize their proof to any kind of message, signed messages included [@dolev1983authenticated, §1]. When there are more than $f + 1$ processes, the Byzantine generals problem cannot be solved in $f$ rounds or fewer [@dolev1983authenticated, §3, Theorem 2]. Under the same conditions $f + 1$ rounds are enough, a result they credit to Lamport et al. (Theorem 1 of their paper) [@dolev1983authenticated, §3, Theorem 1]. Their own algorithm also takes $f + 1$ rounds, and the correct processes send only $O(nf)$ messages in total [@dolev1983authenticated, abstract and §4, Theorem 6].

### Other timing models

Dwork, Lynch, and Stockmeyer found the exact bounds in partially synchronous models (@sec-im-models), and consider separately whether it is the communication or the processors that are only partially synchronous. When communication is partially synchronous, a consensus protocol tolerating $f$ Byzantine faults exists, with or without signatures, if and only if $n \ge 3f + 1$. They point out in particular that in this case signatures do not raise the number of faults that can be tolerated [@dwork1988consensus, §1.2]. When the processors are partially synchronous and communication is synchronous, Byzantine faults with signatures need only $n \ge 2f + 1$, while without signatures $3f + 1$ is still needed. Some lower bounds in this column come with slightly stronger conditions on $f$ and $n$ [@dwork1988consensus, §1.2 and §1.4, Table I]. For the asynchronous model the answer came earlier: a deterministic protocol cannot tolerate even one crash (@thm-im-flp), and the asynchronous column of their Table I is infinity throughout [@dwork1988consensus, Table I].

::: {.table #tbl-bz-bounds title="Number of processes needed to tolerate f faults"}
| Timing model and problem | Byzantine faults, no signatures | Byzantine faults, with signatures | Crash faults (for comparison) |
|---|---|---|---|
| Synchronous, one commander | $n \ge 3f + 1$ (when $n \ge 3$) [@lamport1982byzantine, §3, Theorem 1, and §2] | any; when $n > f + 1$, at least $f + 1$ rounds [@lamport1982byzantine, §4, Theorem 2; @dolev1983authenticated, §3, Theorem 2] | not listed |
| Synchronous, every process has an input | $n \ge 3f + 1$ (when $n \ge 3$) [@pease1980reaching, §3, §4] | $n \ge 2f + 1$ [@garay2024bitcoin, §1, n. 1]; any, when the initial values are signed by a distinguished sender [@dwork1988consensus, §1, Table I] | any [@dwork1988consensus, Table I] |
| Communication partially synchronous, every process has an input [@dwork1988consensus, §1.2, Table I] | $n \ge 3f + 1$ | $n \ge 3f + 1$ | $n \ge 2f + 1$ |
| Processors partially synchronous, communication synchronous, every process has an input; some lower bounds have slightly stronger conditions on $f$ and $n$ [@dwork1988consensus, §1.2 and §1.4, Table I] | $n \ge 3f + 1$ | $n \ge 2f + 1$, with the lower bound holding for $n \ge 4$ [@dwork1988consensus, §6.5, Theorem 6.5]; deciding $v$ whenever every input is $v$ requires the initial values to be signed by a distinguished sender | any |
| Asynchronous [@dwork1988consensus, Table I] | impossible for deterministic protocols | impossible for deterministic protocols | impossible for deterministic protocols |
:::

The problem of one commander is the generals problem. Of the problems in which every process has an input, the one with synchrony and no signatures is the interactive consistency of Pease et al. The other rows are the consensus of Dwork et al.: if all inputs are $v$, the decision must be $v$. Their lower bounds hold even for a weaker requirement [@dwork1988consensus, §1]. The column of crash faults is taken from Table I of Dwork et al. and is also about consensus. "Any" means that the number of faults that can be tolerated is not limited by the number of processes. In this cell Table I gives the number of faults itself. With signatures the two problems part ways. A traitor cannot alter an order the commander has signed, so any number of traitors can be tolerated. When every process has an input, fewer than half can be faulty in the traditional cryptographic model with a trusted setup [@garay2024bitcoin, §1, n. 1]. Dwork et al. explain that the synchronous algorithm tolerating any number of faults relies on one assumption: the initial values are signed by a distinguished sender [@dwork1988consensus, §1]. A faulty process can then only present a value that sender has signed, and cannot make up an input of its own (the book's reading).

PBFT, in the next section, gives another account of where the one third comes from: any two quorums must share a correct process.

## PBFT: three phases and quorums of 2f+1 {#sec-bz-pbft}

Castro and Liskov's PBFT (Practical Byzantine Fault Tolerance) applies Byzantine fault tolerance to state machine replication (@sec-im-replication). A group of replicas executes the requests of clients in the same order [@castro1999practical, §4]. Its model is asynchronous, that is, message delays have no upper bound. The network may lose, delay, duplicate, or reorder messages, and a faulty node may behave in any way at all [@castro1999practical, §2]. An adversary can coordinate the faulty nodes and delay communication, but cannot delay correct nodes indefinitely, and cannot break signatures or digests. The paper also assumes that nodes fail independently. It says what this takes in the face of malicious attacks: the nodes run different implementations of the service code and of the operating system, and have different root passwords and different administrators.

Safety does not depend on synchrony. The paper points out that this is exactly why liveness has to depend on it: otherwise this deterministic protocol could implement consensus in an asynchronous system, which @thm-im-flp rules out. The synchrony the paper requires is weak. Let $\mathrm{delay}(t)$ be the time from the moment $t$ at which a message is first sent until it is received, where the sender keeps retransmitting it. This delay does not grow faster than $t$ indefinitely [@castro1999practical, §3]. In plain words, delays may get longer and longer, but they cannot forever grow faster than time itself.

### Why 3f+1

The paper's reason is a count [@castro1999practical, §3]. The protocol must be able to proceed when $f$ replicas have not responded, since these $f$ may be faulty. But the $f$ that did not respond may also be correct and merely slow. Then $f$ of the $n - f$ replicas that did respond may be faulty. The responses of correct replicas must still outnumber those of faulty ones, that is, $n - 2f > f$, so $n > 3f$. The lemma below states this count in the language of quorums.

::: {.lemma #lem-bz-quorum title="Byzantine quorum intersection"}
Suppose that at most $f$ of $n$ replicas are faulty, and that a quorum is any set of $q$ replicas.

1. Any two quorums share at least $2q - n$ replicas, of which at least $2q - n - f$ are correct.
2. If $n = 3f + 1$ and $q = 2f + 1$, any two quorums share at least $f + 1$ replicas, of which at least one is correct. And when $f$ replicas do not respond, the remaining replicas can still make up a quorum.
3. To have both "any two quorums share a correct replica" and "when $f$ replicas do not respond, a quorum can still be made up", $n \ge 3f + 1$ is necessary.
:::

::: {.proof}
(1) Let the two quorums be $Q_1$ and $Q_2$. Their union has at most $n$ replicas, so $|Q_1 \cap Q_2| = |Q_1| + |Q_2| - |Q_1 \cup Q_2| \ge 2q - n$. At most $f$ replicas in the intersection are faulty.

(2) Substituting gives $2(2f + 1) - (3f + 1) = f + 1$, and subtracting $f$ leaves 1. At most $f$ replicas do not respond, so at least $n - f = 2f + 1 = q$ remain.

(3) The second requirement is $q \le n - f$, and the first is $2q - n - f \ge 1$. The larger $q$ is, the easier the first is to meet. Substituting the largest value, $q = n - f$, gives $2(n - f) - n - f \ge 1$, that is, $n \ge 3f + 1$.
:::

Compared with @sec-px-quorum, the difference lies in the replica in the intersection. With crash faults it is enough for two majorities to share one process, since that process will not say different things to the two sides. With Byzantine faults, the shared replica may be exactly the one that lies, so the intersection has to be larger by $f$. This is what the end of @sec-paxos means by "need larger quorums". Item 3 of the lemma constrains only protocols that count votes by quorums; the lower bounds for all protocols are @thm-bz-oral and the results of Dwork et al.

```{figure}
//| figure: bz-quorum
//| label: fig-bz-quorum
//| fig-cap: "Two quorums placed as far apart as possible, with the Byzantine replicas (dashed circles with crosses) put where they do most harm to safety: in the part the two share. Below, the two requirements of @lem-bz-quorum are checked. Change the number of replicas, the number of faults, and the quorum size with \"Replicas n\", \"Byzantine replicas f\", and \"Quorum size q\". The initial view has 4 replicas, 1 fault, and quorums of 3; change the number of replicas to 3, and no quorum size meets both requirements."
```

### The normal case: three phases

Replicas move through a succession of consecutively numbered **views**. In each view one replica is the **primary** and the others are backups; the primary is the replica whose number is the view number modulo $n$ [@castro1999practical, §4]. Below are the steps when the primary works normally, with $n = 3f + 1$ [@castro1999practical, §4.1, §4.2].

::: {.algorithm #alg-bz-pbft title="The normal case of PBFT"}
1. The client sends its request to the primary.
2. **Pre-prepare**: the primary assigns the request a sequence number. It signs a pre-prepare message carrying the view number, the sequence number, and the digest of the request, and sends it to all backups.
3. **Prepare**: a backup accepts this pre-prepare message under three conditions. The signature is correct; the backup is in this view; and it has not accepted in this view a pre-prepare message with the same sequence number and a different digest. The paper also requires the sequence number to lie in a range tied to checkpoints, which this chapter leaves out. Having accepted it, the backup sends a prepare message to all replicas.
4. The request becomes **prepared** at a replica, in this view and at this sequence number, once the replica has logged it, its pre-prepare message, and matching prepare messages from $2f$ different backups. The replica then sends a **commit** message to all replicas.
5. When the request is prepared at a replica and the replica has received $2f + 1$ matching commit messages from different replicas (possibly including its own), the request is **committed locally**. Once all requests with lower sequence numbers have been executed, the replica executes this request and sends the result to the client.
6. When the client receives the same result from $f + 1$ different replicas, it adopts that result.
:::

The "prepare" here has the same name as the prepare of Paxos (@sec-px-protocol) but a different role. It is a vote, within one view, on the order the primary has set, and is closer to phase 2 of Paxos.

::: {.example .trace #ex-bz-pbft title="4 replicas; backup 3 is faulty and sends nothing"}
| Step | Event | Replica 0 (primary) | Replica 1 | Replica 2 |
|---|---|---|---|---|
| 1 | 0 assigns sequence number 1 to request $x$ and sends a pre-prepare | has the pre-prepare | has the pre-prepare | has the pre-prepare |
| 2 | 1 and 2 send prepares; 3 sends none | receives the prepares of 1 and 2 | its own prepare and 2's | its own prepare and 1's |
| 3 | Each of the three has the pre-prepare and $2f = 2$ prepares | prepared, sends a commit | prepared, sends a commit | prepared, sends a commit |
| 4 | Each of the three receives the commits of 0, 1, and 2, $2f + 1 = 3$ in all | committed, executes $x$ | committed, executes $x$ | committed, executes $x$ |
| 5 | The client receives 3 identical results, no fewer than $f + 1 = 2$ | | | |

Figure 1 of the paper uses the same setting: replica 0 is the primary, and replica 3 is faulty.
:::

The paper sums up the roles of the phases as follows. The pre-prepare and prepare phases put the requests of one view in a total order, a single sequence, even if the primary that proposes the order is faulty. The prepare and commit phases make committed requests totally ordered across views as well [@castro1999practical, §4.2].

The reason for the first claim is @lem-bz-quorum. "Prepared" means that $2f + 1$ different replicas have sent a pre-prepare or a prepare for this request, at least $f + 1$ of them correct [@castro1999practical, §4.2]. If another correct replica had another request prepared in the same view at the same sequence number, the two sets of $2f + 1$ replicas would share a correct replica. That replica would have sent two different messages for the same sequence number, which a correct replica does not do. When the primary is faulty and sends different pre-prepare messages to different backups, at most one request can gather $2f$ prepares. The client's waiting for $f + 1$ identical results rests on the same count: $f$ faulty replicas cannot make up $f + 1$.

The second claim needs the **view change**, which replaces the primary [@castro1999practical, §4.4].

::: {.algorithm #alg-bz-vc title="The view change of PBFT"}
1. When a backup has waited for a request until a timeout, it moves to the next view and sends a view-change message to all replicas. The message carries a proof for each request the backup has prepared: the pre-prepare and $2f$ matching prepares, which fix a sequence number, a view, and a request.
2. When the primary of the next view has received $2f$ view-change messages from other replicas, $2f + 1$ with its own, it reissues pre-prepares in the new view. It does so for every sequence number after the latest stable checkpoint (a state that replicas have confirmed and that carries a proof), up to the largest sequence number in these proofs. When a sequence number has several proofs, it takes the request in the one with the highest view number. A sequence number with no proof gets a null request, whose execution is a **no-op**.
3. The backups check these pre-prepares by the same computation, send a prepare for each, and enter the new view; from then on they continue by @alg-bz-pbft.
:::

For example, suppose that the proofs hold request $x$ of view 0 and request $y$ of view 2 for sequence number 1. They hold nothing for sequence number 2, and request $w$ of view 1 for sequence number 3. The new primary then proposes $y$, a null request, and $w$, in that order. The paper notes that Paxos fills gaps in a similar way [@castro1999practical, §4.4]. Taking the proof with the highest view number is the same idea as the adoption rule of Paxos (@sec-px-protocol).

Section 4.5.1 of the paper sketches the safety argument, and the full proof is in a technical report [@castro1999practical, §4.5.1]. When a request is committed locally at some correct replica, at least $f + 1$ correct replicas have had it prepared. The $2f + 1$ view-change messages of the new view and these $f + 1$ replicas together number more than $3f + 1$, so they share at least one replica. That replica is correct, and its message carries the proof for this request. A proof for another request at the same sequence number can only come from an earlier view. In the view in which this request was prepared, no other request can be prepared at the same sequence number (the reason for the first claim). The primaries of all later views reissue this request by step 2. So the proof with the highest view number belongs to this request, and it enters the new view with its original sequence number. The exception is when the messages of the new view include a stable checkpoint with a higher sequence number. Then no replica in the new view accepts a lower sequence number again, and the conclusion holds just the same [@castro1999practical, §4.5.1]. The induction over views is not spelled out in the paper's sketch.

::: {.case title="Do Moot's replicas lie?"}
The three replicas of Moot (this book's fictional distributed key-value store, see @sec-prologue-case) guard against crashes: when one replica stops, the other two go on working. Suppose Moot must also guard against a replica quietly returning wrong data, for instance through silent disk corruption or because the machine has been compromised. By @lem-bz-quorum it then needs 4 replicas and quorums of 3. A client must wait for 2 identical replies. This count has a premise: faults are independent. When the four replicas run the same code, one software bug shows up in all of them at once, and $f$ is no longer 1. This is why the authors of PBFT recommend different implementations and different administrators for the nodes (see the start of this section).
:::

## HotStuff: making the view change the normal path {#sec-bz-hotstuff}

The cost of PBFT is concentrated in its view change. Yin et al. measure communication by the number of **authenticators**, each a signature or a message authentication code. A new primary of PBFT has to relay the information reported by each of $n - f$ replicas, and conveying a new proposal takes $O(n^3)$ authenticators [@yin2019hotstuff, §1]. Yin et al. state that, to their knowledge, HotStuff is the first Byzantine state machine replication protocol to achieve both of the two properties below [@yin2019hotstuff, §1]. Its model is partial synchrony (@sec-im-models): an upper bound $\Delta$ on message delay is known, and holds from an unknown time GST on. The protocol guarantees safety at all times, and progress within a bounded time after GST [@yin2019hotstuff, §3]. Both properties make demands only after GST:

- **Linear view change**: after GST, any correct leader, once designated, needs to send only $O(n)$ authenticators to drive a consensus decision, including when it is a newly installed leader.
- **Optimistic responsiveness**: after GST, any correct leader, once designated, needs to wait only for the first $n - f$ responses. It can then build a proposal that is guaranteed to make progress. This includes the case of a newly installed leader.

The paper first gives an informal definition of responsiveness. A nonfaulty leader, once designated, drives the protocol to consensus in a time that depends only on the actual delays of messages. It does not depend on any known upper bound on how long a message may take. Optimistic responsiveness asks for this only after GST [@yin2019hotstuff, §1].

HotStuff takes $n = 3f + 1$. Replicas vote on the leader's proposal, and the leader combines $n - f$ votes into a **quorum certificate** (QC). With threshold signatures, a QC is a single authenticator [@yin2019hotstuff, §3, §4.4]. A threshold signature scheme combines enough partial signatures into one signature. Each replica also keeps a lock, the QC it most recently locked on (see step 3). Each view has four phases [@yin2019hotstuff, §4.1]:

1. **Prepare**: the new leader collects $n - f$ new-view messages, each carrying the highest prepare QC the sender has seen. It takes the one with the highest view among them and appends its new proposal after it. A replica accepts the proposal if and only if one of two rules holds. Either the proposal extends the proposal it is locked on (the safety rule), or the QC the proposal carries has a higher view than its lock (the liveness rule). If it accepts, it votes.
2. **Pre-commit**: the leader combines $n - f$ votes into a prepare QC and sends it out, and the replicas vote again.
3. **Commit**: the leader combines $n - f$ votes into a pre-commit QC and sends it out. A replica now **locks** on this QC, and then votes.
4. **Decide**: the leader combines $n - f$ votes into a commit QC and sends it out, and the replicas execute the proposal.

In each phase only the leader sends messages to all replicas, and each replica replies once with a partial signature. So each phase takes $O(n)$ authenticators, and the number of phases is constant [@yin2019hotstuff, §4.4].

Counted in rounds of voting, the normal case of PBFT has two rounds (prepare, commit) and HotStuff three (prepare, pre-commit, commit). The decide phase only sends out the commit QC. The paper describes the extra pre-commit round as a small price in latency paid for a much simpler replacement of the leader [@yin2019hotstuff, §1]. Section 4.4 of the paper explains the problem with only two rounds. If replicas lock already on the prepare QC, it can happen that only one correct replica holds the highest QC. The new leader waits for only $n - f$ new-view messages, which may happen to leave out that replica's message. It then makes a proposal that conflicts with that lock, and the replica rejects it. The other $2f$ correct replicas have voted, wait in vain for a decision, and move to the next view. Just then a faulty replica casts a late vote, the leader forms a new prepare QC, and again only one replica votes for it and locks on it. The next view then starts from the same situation, and this can repeat forever [@yin2019hotstuff, §4.4]. The paper points out that this is exactly why Tendermint and Casper add a synchronous wait to their protocols, and so give up responsiveness.

Why one more round is enough is shown by Lemma 3 and Theorem 4 of the paper [@yin2019hotstuff, §4.4, Lemma 3, Theorem 4]. When a correct replica locks, $n - f$ replicas have already voted for the matching prepare QC, at least $f + 1$ of them correct, and all of these hold this QC. These $f + 1$ and the $n - f$ that send new-view messages together number more than $n$. So the highest QC the new leader obtains is no lower than the highest lock among all replicas. The conditions of Theorem 4 are that after GST the leader is correct and all correct replicas remain in the same view long enough. Then the replicas holding the highest lock accept the proposal by the safety rule, and the replicas with older locks accept it by the liveness rule. A decision is reached. Section 4.1 of the paper puts it this way: the QC the leader selects is the highest among $n - f$ replicas, so no higher view can have reached a commit decision.

Since all phases have the same form, the phases of successive views can be overlapped and run as a pipeline; the paper calls this chained HotStuff [@yin2019hotstuff, §1].

## Open networks: identities can be forged {#sec-bz-open}

The protocols so far all count votes: $2f + 1$ prepare messages, $n - f$ new-view messages. Counting votes presupposes a fixed list, on which one name stands for one independent participant. When the list is open and anyone may join, this presupposition no longer holds.

### Sybil attacks

This is the situation Douceur studies [@douceur2002sybil, §1, §2]. His model has a set of entities, each presenting identities to the others. Correct entities follow the protocol; faulty entities may behave in any way, limited only by explicit constraints on their resources. When one entity presents several identities, this is called a **Sybil attack**. He proves a few simple lemmas [@douceur2002sybil, §3]. Count as one unit the resources that are just enough to present one identity. A faulty entity with $\rho$ units can present at least $\lfloor \rho \rfloor$ distinct identities. Identities are validated by having them complete tasks that consume resources, and these tasks must be issued to all identities at the same time. Without simultaneous validation, a single faulty entity can present any number of identities. From this he draws a consequence for a system that can tolerate a fraction $\varphi$ of faulty identities. When each faulty entity presents $g$ identities, it can tolerate only a fraction $\varphi / g$ of faulty entities.

His conclusion is that, without a logically centralized authority, Sybil attacks are always possible. The only exceptions are under extreme and unrealistic assumptions that entities have equal resources and coordinate with one another [@douceur2002sybil, abstract].

For the protocols above, this means that $n \ge 3f + 1$ counts identities, not the entities behind them.

### Counting votes by hash power

Bitcoin's approach is to stop counting votes by identity. Nakamoto writes that if the majority were based on one IP address, one vote, anyone able to allocate many IP addresses could subvert it. Proof of work, by contrast, is essentially "one-CPU-one-vote" [@nakamoto2008bitcoin, §4]. A hash function turns any content into a string of bits of fixed length, and the slightest change of content gives an entirely different result. **Proof of work** means finding a number that makes the hash of a block begin with a certain number of zero bits. The average work required grows exponentially with the number of zero bits, and checking takes a single hash. Each block contains the hash of the previous block, so changing a block means redoing the work of that block and of every block after it.

Nodes collect transactions into blocks, solve the proof of work, and broadcast a block when they find one. A node always takes the longest chain as the correct one and keeps extending it. When two blocks appear at the same time, a node works on the one it received first and waits for the next block to decide which branch is longer [@nakamoto2008bitcoin, §5]. The paper says that the majority decision is represented by the longest chain, which has the most work invested in it. As long as honest nodes control a majority of the hash power, the honest chain grows the fastest [@nakamoto2008bitcoin, §4]. "Honest" here is this literature's word for a node that follows the protocol, what this book calls a correct process.

The agreement obtained this way differs from that of the previous sections. Once a PBFT replica has committed a request locally, the decision does not change under the assumptions of the protocol. A block on the longest chain, by contrast, can always be replaced by a longer chain, though the probability falls as more blocks follow it. So agreement holds only in a probabilistic sense. Nakamoto's own calculation, below, shows how fast the probability falls.

### The double-spend race

Nakamoto considers an attacker that pays a merchant and then secretly prepares another chain without this payment. The attacker hopes to make it longer than the honest chain and so take the money back [@nakamoto2008bitcoin, §11]. Let the attacker's share of the total hash power be $\alpha$. Each new block then independently comes from the attacker with probability $\alpha$ and from the honest nodes with probability $1 - \alpha$ (the paper writes these two probabilities $q$ and $p$). Each block the honest chain grows puts the attacker one more block behind, and each block the attacker finds puts it one block less behind. The gambler's ruin problem asks how likely a gambler who keeps betting is to lose everything in the end. The paper treats the race as a random walk. The probability that the attacker, starting $z$ blocks behind, ever catches up is the result of the gambler's ruin problem (the paper's calculation counts catching up as a successful attack):

$$
a_z =
\begin{cases}
1, & \alpha \ge 1/2, \\
\left(\dfrac{\alpha}{1 - \alpha}\right)^{z}, & \alpha < 1/2.
\end{cases}
$$ {#eq-bz-catchup}

::: {.derivation collapsed=true title="Derivation of @eq-bz-catchup"}
When the attacker is $d$ blocks behind, to catch up it must first get to $d - 1$ blocks behind. This stretch is the same race as catching up from 1 block behind, and the race after it is independent of the race before, so $a_d = a_1^d$. Look at the next block. If it comes from the attacker (probability $\alpha$), the attacker has caught up. If it comes from the honest nodes (probability $1 - \alpha$), the attacker is 2 blocks behind. So $a_1 = \alpha + (1 - \alpha) a_1^2$. The two roots of this equation are $1$ and $\alpha / (1 - \alpha)$. By the standard result for the gambler's ruin problem, the probability sought is the smallest nonnegative root: $\alpha / (1 - \alpha)$ when $\alpha < 1/2$, and 1 otherwise.
:::

After receiving the payment, the merchant waits until the transaction is in a block and $z$ blocks have been linked after it, and only then considers the payment settled. In the meantime the attacker has secretly computed some blocks, and the merchant does not know how many. Nakamoto assumes that the honest blocks each took the average time, so that the attacker's progress follows a Poisson distribution with mean $\lambda = z\alpha/(1 - \alpha)$. With a progress of $k$ blocks, the attacker is still $z - k$ blocks behind, and when $k > z$ it is already ahead. Multiplying the probability of each amount of progress by the probability of catching up from there, and summing, gives the attacker's probability of success [@nakamoto2008bitcoin, §11]:

$$
P(z) = 1 - \sum_{k=0}^{z} \frac{\lambda^k e^{-\lambda}}{k!}\bigl(1 - a_{z-k}\bigr).
$$ {#eq-bz-nakamoto}

Here $a_{z-k}$ is given by @eq-bz-catchup. The paper includes C code that computes this probability, and two tables: $z = 0, 1, \dots, 10$ for $\alpha = 0.1$, and $z = 0, 5, \dots, 50$ for $\alpha = 0.3$. It also lists the smallest $z$ for which $P(z) < 0.1\%$. This book rewrote the function after the paper's code (`src/sim/bz-pow.ts`). The 22 values of the two tables and that list of $z$ are all reproduced digit for digit, and the tests pin each of them. For example, for $\alpha = 0.1$ and $z = 5$, $P = 0.0009137$.

The Poisson step is an approximation. The time the honest chain takes to grow $z$ blocks is itself random. The paper already assumes that each block independently comes from the attacker with probability $\alpha$. Under this assumption, the probability that the attacker has exactly $k$ blocks when the honest chain reaches its $z$th block is $\binom{z + k - 1}{k}(1 - \alpha)^z \alpha^k$, and no approximation is needed. Putting this in place of the Poisson term of @eq-bz-nakamoto gives the value without the approximation. Rosenfeld uses the same negative binomial distribution, and also assumes that the attacker has mined one block in advance [@rosenfeld2014analysis, §4]; the book's calculation does not include this block. At each of the eight depths the paper lists for 0.1%, this value is larger than the paper's. For $\alpha = 0.1$ and $z = 5$ it is $0.0017818$, nearly twice the paper's value. The ratio of the two grows with $z$, to about 53 for $\alpha = 0.3$ and $z = 50$. At $z = 0$ the two are equal, and for very small $z$ the value without the approximation can be smaller (@exr-bz-z1). The table below compares the number of blocks needed under the two calculations to bring the probability of success below 0.1%. This is the book's calculation, not the paper's. This book also simulated 4 cases block by block, with 40,000 races each, and in each case the simulated frequency of success is within 4 standard errors of this formula.

::: {.table #tbl-bz-depth title="Blocks needed for the attacker's probability of success to fall below 0.1%"}
| Attacker's hash power $\alpha$ | 10% | 15% | 20% | 25% | 30% | 35% | 40% | 45% |
|---|---|---|---|---|---|---|---|---|
| The paper (Poisson approximation) | 5 | 8 | 11 | 15 | 24 | 41 | 89 | 340 |
| Without the Poisson approximation (the book's calculation) | 6 | 9 | 13 | 20 | 32 | 58 | 133 | 539 |
:::

The two calculations point the same way. When $\alpha < 1/2$, the probability of success falls quickly as $z$ grows, but is never zero. When $\alpha \ge 1/2$, the attacker catches up sooner or later.

```{figure}
//| figure: bz-race
//| label: fig-bz-race
//| fig-cap: "The attacker's probability of success falls with the number z of blocks the merchant waits (the vertical axis is logarithmic). The solid line is @eq-bz-nakamoto, the dashed line is the same race without the Poisson approximation, and the thin line is the probability of catching up from z blocks behind (@eq-bz-catchup). For α of 10% or 30%, the circles are the values printed in the paper's tables. The horizontal dotted line marks 0.1%, and the vertical dashed line marks the chosen z. Drag \"Attacker's share α\" (up to 40%); click anywhere in the plot, or drag \"Blocks waited z\", to read off the three probabilities there. The initial view is α = 10%, z = 5."
```

## Chain quality: what share of the blocks is honest {#sec-bz-quality}

Garay, Kiayias, and Leonardos extract the core of Bitcoin as the **backbone protocol**. For a fixed number of parties (their word for processes), they prove two of its basic properties, which they call common prefix and chain quality [@garay2015bitcoin, abstract]. The journal version rewrites all the proofs and adds an analysis of adaptive adversaries and of the model with bounded delay [@garay2024bitcoin, §1]; the account below follows the journal version.

**Common prefix** is about agreement. Take the chain an honest party adopts in some round, and remove some blocks from its end. What remains is a prefix of the chain any honest party adopts in the same or a later round [@garay2024bitcoin, §3.2, Definition 3.1]. **Chain quality** is about whom the content of the chain comes from.

::: {.definition #def-bz-quality title="Chain quality"}
The chain quality property has parameters $\mu$ and $\ell$. It says: in the chain any honest party adopts in any round, among any $\ell$ consecutive blocks, the fraction of blocks from honest parties is at least $\mu$.
:::

This is Definition 3.2 of the journal version [@garay2024bitcoin, Definition 3.2]. The conference version uses $\mu$ for the fraction of the adversary's blocks; the journal version changed it to the fraction of honest blocks (footnote 17 of the paper).

Without an adversary, a set of honest parties obtains a fraction of the blocks equal to its fraction of the hash power. The paper calls it ideal chain quality when this holds even with the adversary, that is, $\mu = 1 - f/n$, and shows that the Bitcoin backbone protocol does not achieve it [@garay2024bitcoin, §3.2].

::: {.theorem #thm-bz-quality title="Chain quality of the backbone protocol"}
Suppose that $n$ parties run in rounds on a synchronous network, each party able to compute the same number of hashes per round. The adversary controls $f$ of them. The parties cannot authenticate one another, and the adversary can spoof the source of any message. Let $\gamma$ be the probability that at least one honest party finds a block in a round, and suppose there are $\delta, \varepsilon \in (0, 1]$ such that $f \le (1 - \delta)(n - f)$ and $3\gamma + 3\varepsilon < \delta$. Call an execution typical, roughly, if the number of blocks found in any stretch of at least $r$ rounds is close to its expectation. Then in a typical execution, for every $\ell \ge 2r\gamma$ the chain quality property holds with
$$\mu = 1 - \frac{1 + \gamma}{(1 - \gamma)(1 - \varepsilon)}\cdot\frac{f}{n - f} - \frac{(1 + \gamma)\varepsilon}{1 - \varepsilon}$$
as the lower bound on the fraction of honest blocks.
:::

This is Theorem 4.11 of the paper. The two inequalities are the paper's honest majority assumption, and the paper writes $f$ as $t$, $\gamma$ as $f$, and $r$ as $\lambda$ [@garay2024bitcoin, §4.1 and §4.3, Theorem 4.11]. For the model, see Sections 1 and 2 of the paper. "Close to its expectation" has a precise definition, and Theorem 4.5 of the paper bounds the probability that an execution is not typical [@garay2024bitcoin, §4.1, Definition 4.4, Theorem 4.5]. A small $\gamma$, as the paper explains it, means that the network synchronizes much faster than blocks are found. When $\gamma$ is close to 1, even common prefix may fail [@garay2024bitcoin, §1]. As $\delta$ tends to 0, so do $\gamma$ and $\varepsilon$, since $3\gamma + 3\varepsilon < \delta$, and the lower bound on $\mu$ tends to $(n - 2f)/(n - f)$. So the adversary's fraction of the blocks on the chain is at most about $f/(n - f)$; written with $\alpha = f/n$, this is $\alpha/(1 - \alpha)$. For example, when the adversary has less than a third of the hash power, it has less than half of the blocks on the chain [@garay2024bitcoin, §1].

The paper says that this bound is asymptotically tight under one simplification: when two chains of equal length compete, the adversary's chain always wins. The reason is that the adversary is **rushing**: within a round it can always make its own block arrive first [@garay2024bitcoin, §4.3]. Take this simplification and the conditions of Theorem 4.13 itself. Then there is an adversary that, with high probability, makes every honest party's chain contain $\ell$ consecutive blocks with few honest blocks. Their fraction is at most $1 - (1 - \varepsilon)\,f/(n - f) + 2\varepsilon$ [@garay2024bitcoin, §4.3, Theorem 4.13]. The paper says that the strategy it uses is a type of "selfish mining", a variation of an earlier attack that appears to have been long known in the Bitcoin community. The adversary starts by working on the same chain as the honest parties. Each block it finds it keeps to itself, extending a private chain. Each time an honest party finds a block, the adversary releases one block of the private chain, which makes the two chains equally long. When the private chain runs out, the adversary returns to the public chain. So most of the adversary's blocks each displace an honest block. This book calls this strategy **block withholding**.

This book simulated this strategy in a simplified model (`src/sim/bz-pow.ts`). There is no network delay, and blocks appear one after another, which corresponds to $\gamma$ tending to 0 (the book's reading). Each block independently comes from the adversary with probability $\alpha$, and a tie goes to the adversary's chain. The adversary can only withhold and release its own blocks; it cannot forge blocks of honest parties. Each block the adversary releases displaces an honest block at the same height, so the length of the chain equals the number of blocks the honest parties find. For $\alpha = 30\%$, running 20,000 blocks with each of 100 random seeds, the adversary's share of the chain averages 42.9%, with a minimum of 41.0% and a maximum of 44.8%. Here $\alpha/(1 - \alpha) = 42.9\%$, far above 30%. This is a property of this simulation, which shows only how the strategy works.

```{figure}
//| figure: bz-quality
//| label: fig-bz-quality
//| fig-cap: "An adversary that withholds blocks. At the top is the beginning of the chain in one simulation. Dashed frames with crosses are the adversary's blocks, and the dashed frames above the chain are honest blocks that lost at the same height. Below, the circles give the adversary's share of the chain in one long run of 20,000 blocks for each α, all with the same random seed. They are set against the share its hash power would give, α (dashed line), and against α/(1−α) (solid line). The vertical dashed line and the filled dot mark the chosen α. The share in one long run fluctuates around α/(1−α), and the main text gives the mean and range over 100 seeds. Drag \"Adversary's share α\", or press \"Another run\". The initial view is α = 30%, seed 1."
```

It is not enough that the correct processes decide the same content; chain quality also asks whom that content comes from. The agreement conditions of the previous sections require nothing about this. PBFT and HotStuff guarantee that correct replicas execute requests in the same order, but not how many of those requests come from correct clients. @sec-vd-quality takes up the same question for consensus in which every process has an input and Byzantine faults may occur.

## Limits: the Byzantine model does not ask about motives {#sec-bz-motive}

A Byzantine fault is a worst-case assumption. Lamport et al. say that the traitors may do anything [@lamport1982byzantine, §1], and Castro and Liskov say that faulty nodes may behave arbitrarily [@castro1999practical, §2]. Douceur says that faulty entities may behave in any way, limited only by explicit constraints on their resources [@douceur2002sybil, §2]. The correctness of the protocols does not depend on what caused the faults. The conclusions are therefore strong. As long as the number of faults stays within the bound and the other assumptions of the model hold, the properties of a protocol hold however the faulty processes act. This also marks the limits of this chapter.

**Motives are not in the model.** The model does not tell a failing disk from a carefully calculating attacker, and cannot answer whether a participant acting in its own interest will deviate from the protocol. In Bitcoin, rewards are proportional to the number of blocks a party contributes. Garay et al. point out that their chain quality bound does not guarantee that a party's rewards are proportional to its hash power [@garay2024bitcoin, §1]. Whether block withholding pays for the adversary is a question about incentives. Nakamoto already appeals to incentives. The reward may help keep nodes honest. A greedy attacker with more hash power than all the honest nodes together ought to find following the rules more profitable than undermining the system [@nakamoto2008bitcoin, §6]. Arguments like this lie outside the Byzantine model. Participants that have preferences and weigh gains against losses belong to another model, the subject of @sec-part-preference; attempts to put both kinds of participant into one model are in @sec-of-bar. This chapter does not discuss that model.

**Agreement is not a good decision.** When posing the problem, Lamport et al. also required that a few traitors must not be able to make the loyal generals adopt a bad plan. They said that this condition is hard to formalize, because it requires saying what a bad plan is. Instead of formalizing it, they required everyone to combine the values by the same robust method, such as taking a majority [@lamport1982byzantine, §1]. IC2 protects only the order of a loyal commander. When the commander is a traitor, the loyal lieutenants all retreating together also satisfies the definition. Stronger validity conditions are in @sec-validity.

**Counting presupposes independence.** $3f + 1$ counts replicas that fail independently of one another, which is why PBFT recommends different implementations and administrators for the nodes. In an open network it counts identities, not entities. If either premise fails, $f$ is no longer the number of replicas that can actually fail at the same time.

**The guarantee of an open network is probabilistic.** Agreement on the longest chain rests on an honest majority of hash power, and what it gives is a probability of being overturned, not a guarantee of not being overturned. When the attacker's hash power reaches one half, this probability is 1 (@eq-bz-catchup).

This chapter has not discussed randomized protocols either. Processes that toss coins can reach agreement with probability 1 in an asynchronous network; @sec-ld-benor gives an example.

## Further reading {#sec-bz-reading .unnumbered}

- The first four sections of @lamport1982byzantine are the source of @sec-bz-problem and @sec-bz-bound; Section 6 explains what A1 to A4 mean in real systems, including timeouts and clock synchronization.
- Section 4 of @castro1999practical spells out what this chapter leaves out: checkpoints, garbage collection of the log, and the details of the view change.
- Section 1 of @yin2019hotstuff defines linearity and responsiveness, Section 4 gives the protocol and its proofs, and Table 1 compares the communication cost of several protocols. The section numbers of this chapter follow the extended version on arXiv; the conference version is shorter and lacks the proofs of the appendix.
- @nakamoto2008bitcoin is only 9 pages long, and the calculation of its Section 11 can be compared line by line with the code of this chapter.
- Section 1 of @garay2024bitcoin outlines the three properties of common prefix, chain quality, and chain growth; the proof of Theorem 4.13 gives the block-withholding strategy.
- @bano2019sok is a survey that sorts the consensus protocols of blockchains into classical consensus, proof of work, proofs of other resources, and hybrid protocols. It suits readers who want to know what came after this chapter.

## Exercises {#sec-bz-exercises .unnumbered}

::: {.exercise #exr-bz-two title="Four generals, two traitors"}
In @alg-bz-om1, take $n = 4$, and let both the commander and Lieutenant 3 be traitors. Give a set of messages from the traitors that makes Lieutenants 1 and 2 decide differently. Does this contradict @thm-bz-oral?

::: solution
The commander tells Lieutenant 1 A and Lieutenant 2 R (what it tells Lieutenant 3 does not matter). Lieutenant 3 tells Lieutenant 1 A and Lieutenant 2 R, as if confirming what the commander told each of them. Lieutenants 1 and 2 relay truthfully to each other. So Lieutenant 1 holds $(v_1, v_2, v_3) = (\mathrm{A}, \mathrm{R}, \mathrm{A})$ and obeys A, and Lieutenant 2 holds $(\mathrm{A}, \mathrm{R}, \mathrm{R})$ and obeys R. IC1 is violated. There is no contradiction: for $f = 2$ the theorem requires $n \ge 7$. In the case "the commander is the traitor", the proof of @prp-bz-om1 uses the fact that all the lieutenants are loyal, and that is exactly what fails here.
:::
:::

::: {.exercise #exr-bz-sizes title="One more replica"}
(1) When $n = 3f + 2$, which quorum sizes $q$ meet both requirements of @lem-bz-quorum? (2) What about $n = 6$ and $f = 1$? The answers can be checked in @fig-bz-quorum.

::: solution
The two requirements are $q \le n - f$ and $2q - n - f \ge 1$, that is, $(n + f + 1)/2 \le q \le n - f$.

(1) For $n = 3f + 2$, the lower limit is $(4f + 3)/2 = 2f + 1.5$ and the upper limit is $2f + 2$, so only $q = 2f + 2 = n - f$ works. The extra replica brings no choice; the quorum has to grow with it.

(2) For $n = 6$ and $f = 1$, the lower limit is 4 and the upper limit 5, so both $q = 4$ and $q = 5$ work.
:::
:::

::: {.exercise #exr-bz-z1 title="Waiting one block"}
(1) Using @eq-bz-nakamoto, compute by hand the attacker's probability of success for $\alpha = 0.1$ and $z = 1$. Compare it with 0.2045873 in the paper's table. (2) What is it in the same case without the Poisson approximation?

::: solution
(1) $\lambda = 1 \cdot 0.1/0.9 = 1/9$, $a_1 = 1/9$, and $a_0 = 1$. The term for $k = 0$ is $e^{-1/9}(1 - 1/9)$, and the term for $k = 1$ is $\lambda e^{-1/9}(1 - a_0) = 0$. So $P(1) = 1 - \tfrac{8}{9}e^{-1/9} \approx 0.2045873$, the same as the paper.

(2) Look at the moment when the honest chain has grown this 1 block. Either the attacker has no block yet (probability $1 - \alpha$) and must catch up from 1 block behind, with probability $\alpha/(1 - \alpha)$. Or it already has at least 1 block (probability $\alpha$) and has caught up. Together this is $(1 - \alpha)\cdot\frac{\alpha}{1 - \alpha} + \alpha = 2\alpha = 0.2$. At $z = 1$ the Poisson approximation gives a slightly larger value; at the depths of @tbl-bz-depth, it gives values that are too small.
:::
:::
