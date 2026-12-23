---
status: done
synopsis: "Messages get lost and computers crash. How can a group of computers settle on one value that never changes afterwards? This chapter explains the two phases of Paxos and proves why they are enough: each phase waits for a majority to respond, and any two majorities have a member in common."
brief:
  question:
    - "Messages are delayed and lost, and processes crash and recover: how does a set of processes agree on one value and guarantee that the decision is never overturned afterwards?"
  ideas:
    - "If each process may accept only once, no value may ever reach a majority. If it may accept several times, a decision already made may change. This is the difficulty (@sec-px-problem)."
    - "Any two majorities share at least one member. So whichever majority a latecomer asks, it reaches a process that accepted the earlier proposal (@sec-px-quorum)."
    - "The protocol has two phases. First, a majority promises to accept no older proposal and reports what it has accepted. Then it is asked to accept a value, which cannot be picked freely (@sec-px-protocol)."
    - "Majorities are not required. It is enough that any group heard from in the first phase shares a member with any group heard from in the second (@sec-px-flexible)."
  evidence:
    - "**Theorem:** Once a proposal has been accepted by a majority of the processes called acceptors, every proposal with a higher number carries the same value. One condition is that acceptors keep their state through crashes (@sec-px-safety)."
    - "**Counterexample:** If a latecomer ignores a value already accepted, or an acceptor breaks or forgets its promise, some order of messages gets two different values decided (@sec-px-trace)."
  open:
    - "**Limit:** When two processes take turns proposing and keep interrupting each other, the protocol may never decide. A guaranteed decision needs randomness, or an assumption about how fast messages are (@sec-px-liveness)."
    - "**Limit:** The protocol guarantees that the decided value was proposed by some process, not that it is a good one (@sec-px-limits)."
sources: ["Lamport 1998", "Lamport 2001", "Howard, Malkhi, Spiegelman 2017", "Van Renesse, Altinbuken 2015"]
---

# Paxos: how quorum intersection keeps a decision from being overturned {#sec-paxos}

Imagine several computers that each hold a copy of the same data. Two write requests arrive at almost the same time, one writing X and the other Y, and different computers may receive them in different orders. Messages arrive late or get lost; computers crash and come back after a while. Even so, the computers must all settle on the same value, and once it is settled it must not change. This chapter is about a protocol that achieves this: Paxos.

@sec-impossibility ends with a limit. In an asynchronous network, one in which messages may take arbitrarily long, no deterministic consensus protocol can guarantee a decision in every run if even one process may crash (@sec-im-flp). Faced with this limit, the designer of a protocol has to choose what to protect first. Paxos protects safety first: however messages are delayed, lost, or duplicated, and however many processes crash and recover, a value that has been decided never changes. Whether a decision is reached at all depends on a mechanism outside the protocol, and that mechanism is reliable only when the network is stable enough.

This chapter treats only the smallest problem: getting a set of processes to agree on **one** value. This version is called single-decree Paxos. Repeating it for a sequence of values is the subject of @sec-log. Small as the problem is, it already contains the core idea. No process stands guard over a decision that has been made. The decision is not overturned because anyone who later wants to propose a new value must first ask other processes, and is bound to reach one that accepted the old value.

The protocol is due to Lamport. He first wrote it as an archaeological report. On the Greek island of Paxos there was a parliament whose legislators were all part-time and wandered in and out of the chamber. Its messengers were forgetful, and yet its records stayed consistent [@lamport1998part]. Lamport later said that the algorithm had been regarded as difficult to understand, perhaps because the original presentation was Greek to many readers. He rewrote it in plain language and said that it is "among the simplest and most obvious of distributed algorithms" [@lamport2001paxos, §1]. This chapter follows the later paper.

## The problem: agreeing on one value {#sec-px-problem}

First divide the participants into three roles [@lamport2001paxos, §2.1]. A **proposer** proposes values. An **acceptor** responds to the values proposed; almost all of the state that the protocol has to keep for long lives with the acceptors. A **learner** needs to find out which value was decided in the end. One process may play several roles at once; to make each step visible, this chapter shows them separately.

The protocol has to guarantee three things, all of them safety properties:

1. Only a value that has been proposed may be decided.
2. Only one value is decided.
3. A process never learns that a value has been decided unless it actually has been.

Lamport's paper says that a value is "chosen"; this book says **decided** throughout.

The environment assumed here is harsher than that of @sec-im-flp. Processes run at arbitrary speed, may stop, and may restart. A message may take arbitrarily long to arrive, may be duplicated, and may be lost, but its content is never corrupted [@lamport2001paxos, §2.1]. Processes do not lie. That assumption is dropped only in @sec-byzantine.

::: {.case title="Two writes to the same position"}
Moot is the example that runs through this book, a fictional open-source distributed key-value store (@sec-prologue-case). It keeps every piece of data on three replicas. Suppose two clients send write requests at almost the same moment, one setting a key to X and the other setting it to Y. The two requests reach different replicas. The three replicas must arrive at the same answer to "which write is this one", or their data differ from then on. Either answer, X or Y, will do. This is a coordination problem: any choice is fine as long as every replica makes the same one.
:::

The two most direct approaches both fail. Seeing why they fail shows what the protocol has to satisfy.

**A single acceptor.** It accepts the first value it receives, and the problem is solved. But once this acceptor crashes, the system can never decide anything again [@lamport2001paxos, §2.2]. So there must be several acceptors, and the protocol cannot require all of them to be present: it requires only a majority. A value is decided, by definition, when **a majority of acceptors has accepted it**.

**Several acceptors, each accepting only the first value it receives.** Take three acceptors A1, A2, and A3. A1 receives X first, A2 receives Y first, and A3 has crashed. Now X and Y have one acceptor each, neither can reach a majority, and A1 and A2 have both used up their only chance. Even if the network works perfectly from here on, the system can never decide.

So an acceptor must be able to accept more than once. To tell earlier from later, every value that a proposer puts forward carries a number. Together they are called a **proposal**, written (number, value). Different proposals have different numbers. The exact definition of a decided value becomes: **a majority of acceptors has accepted the same proposal**.

But once acceptors may accept new proposals, a new danger appears. Suppose X has been accepted by a majority of acceptors, which means it is decided. Then a proposal with a higher number arrives carrying Y, the acceptors accept it instead, and Y is decided as well. Two values decided one after the other is exactly the case to be ruled out.

To rule it out, it is enough to guarantee this: after a value is decided, every decided proposal with a higher number carries the same value. Lamport strengthens the requirement by one step. When a value is decided, there may still be an acceptor that has received no message at all. Such an acceptor has no information. Whatever value a new proposal carries, it cannot tell whether to accept. So the restriction cannot rest on the acceptors alone. It has to rest on which proposals a proposer may issue [@lamport2001paxos, §2.2]:

**After a value is decided, every proposal with a higher number that a proposer issues must carry that same value.**

Then an acceptor that moves to a new proposal changes only the number; the value stays what it was. Both phases of Paxos exist to make this sentence true.

## Quorum intersection {#sec-px-quorum}

For a later proposal to carry the decided value, the later proposer first has to know that value. It can ask all the acceptors, but it cannot wait for all of them to reply: some may have crashed, and waiting for them would mean waiting forever. It has to go on after receiving some of the replies.

How many replies are enough? The protocol calls a set of acceptors that is large enough to go on to the next step a **quorum**. The most common quorum is a **majority**: with $n$ acceptors in all, a majority is any set of more than $n/2$ of them. Counting shows that any two majorities **intersect**, that is, have a member in common.

::: {.lemma #lem-px-intersect title="Majorities intersect"}
Any two majorities of $n$ acceptors have at least one member in common.
:::

::: {.proof}
Let the two majorities have $a$ and $c$ members, both more than $n/2$, so that $a + c > n$. If they had no member in common, together they would contain $a + c$ distinct acceptors, more than the total $n$, which is impossible.
:::

@fig-px-quorum pushes two sets as far apart as they will go: one takes acceptors from the left, the other from the right. Among 5 acceptors, two sets of 3 members share at least 1 member however far apart they are pushed. Shrink one of them to 2 members and they can be completely disjoint.

```{figure}
//| figure: px-quorum
//| label: fig-px-quorum
//| fig-cap: "Two sets pushed as far apart as possible: one takes acceptors from the left (solid bracket above), the other from the right (dashed bracket below). When their sizes add up to more than the number of acceptors, they must share a member (double ring). The number of acceptors and the sizes of both sets can be changed."
n: 5
q1: 3
q2: 3
```

This is just the property the protocol needs. Suppose a proposal has been accepted by some majority and is therefore decided. If a later proposer receives replies from **any** majority, at least one of those who replied has accepted the proposal. The proposer does not need to know which majority accepted it. A majority accepted, a majority replied, and one acceptor is always in both groups.

A majority is not the only usable quorum; @sec-px-flexible returns to this point.

Intersection alone is not enough. Two things are still missing. First, the common acceptor must tell the proposer what it has accepted, and the proposer must act on it. Second, between the moment the proposer receives the replies and the moment it issues its proposal, the situation must not change. The two phases of the next section deal with these two things in turn.

## Two phases: prepare and accept {#sec-px-protocol}

Every proposal has a number, written $b$. Numbers must be distinct and comparable. This is easy to arrange: with two proposers, for example, one uses only odd numbers and the other only even ones.

::: {.algorithm #alg-px-paxos title="Single-decree Paxos"}
Each acceptor stores two things: **the number it has promised** (none at the start) and **the highest-numbered proposal it has accepted** (none at the start).

**Phase 1: prepare.**

1. A proposer picks a number $b$ that it has not used and sends a **prepare request** $b$ to all acceptors.
2. When an acceptor receives a prepare request $b$, it checks whether $b$ is greater than the number it has promised. If so, it sets its promised number to $b$ and replies with a **promise**: from now on it will not accept any proposal numbered less than $b$. The reply includes the highest-numbered proposal it has accepted, or says that there is none. Otherwise it ignores the request.

**Phase 2: accept.**

3. When the proposer has received promises for $b$ from a majority of acceptors, it fixes the value $v$ of its proposal. If the replies include accepted proposals, $v$ is the value of the highest-numbered one among them. If they include none, $v$ is the proposer's own value. It then sends an **accept request** $(b, v)$ to all acceptors. This is what it means to **issue** the proposal $(b, v)$.
4. When an acceptor receives an accept request $(b, v)$ and $b$ is not less than the number it has promised, it **accepts** the proposal. That is, it sets its highest-numbered accepted proposal to $(b, v)$, sets its promised number to $b$, and notifies the learners. Otherwise it ignores the request.

When a proposal has been accepted by a majority of acceptors, its value is **decided**. A learner that receives notifications from a majority of acceptors for the same proposal learns that the value has been decided.
:::

This is the algorithm of §2.2 of @lamport2001paxos, written differently in one place. The clause "sets its promised number to $b$" in step 4 is not in Lamport's paper; later presentations usually include it (for example §2 of @howard2017flexible). With it, the number of any proposal an acceptor has accepted never exceeds the number it has promised, which shortens the proof below.

A learner draws its conclusion only after receiving notifications from a majority of acceptors for the same proposal, so the third safety property holds. The first is also easy to check. By step 3, the value of every proposal is either the proposer's own value or the value of some earlier proposal. Tracing this back always ends at some proposer's own value. The hard one is the second. Two rules within the four steps guarantee it; the rest is only passing messages and counting. This book gives each of the two rules a name.

**The adoption rule: "the value of the highest-numbered accepted proposal" in step 3.** What the proposer's own value is does not matter. As long as some acceptor in the majority that replied has accepted a proposal, the proposer must take the value of the highest-numbered such proposal. The previous section said that two things were missing, and this is the first: the common acceptor reports what it has accepted, and the proposer acts on it. Only when none of the acceptors that replied has accepted any proposal does the proposer use its own value.

**The promise rule: the promise of step 2 and the "not less than" of step 4.** This is the second. The proposer fixes its value in step 3 from the replies, but the replies describe the past. If an acceptor went on, after replying, to accept an old proposal with a lower number, the facts the proposer relied on would be out of date. The promise rules this out: after replying, the acceptor accepts no proposal numbered less than $b$. As Lamport puts it, predicting future acceptances is hard. So the proposer does not try to predict the future; it controls it by extracting a promise from the acceptors [@lamport2001paxos, §2.2].

An acceptor that ignores a request sends nothing. A proposer that does not hear from a majority of acceptors picks a higher number and starts again from phase 1. Lamport suggests an optimization that does not affect correctness: an acceptor that ignores a request tells the proposer so, so that it gives up sooner [@lamport2001paxos, §2.2].

Some things have to be kept in storage that survives a crash, such as a disk. An acceptor's promise and the proposal it has accepted must be written to such storage **before** it sends its reply. A proposer must keep, in the same way, the highest number it has used, and use a higher one when it starts again [@lamport2001paxos, §2.5]. Apart from that a proposer needs to keep nothing: it may abandon a proposal at any time, and it may crash and start over. The examples of the next section use this.

## Traces: three acceptors and two competing proposers {#sec-px-trace}

Take three acceptors A1, A2, and A3 and two proposers P1 and P2. P1's own value is X and it uses odd numbers; P2's own value is Y and it uses even numbers. A majority is 2. The three examples below are all legal runs: some messages are slow, some are lost, and processes crash, but no process violates the protocol. In the tables, the state of each acceptor is written "promised number / highest-numbered accepted proposal", and "–" means none.

::: {.example .trace #ex-px-takeover title="A proposer crashes, and a later proposer adopts the decided value"}
| Step | What happens | A1 | A2 | A3 |
|---|---|---|---|---|
| 1 | P1 picks number 1 and sends a prepare request to the three acceptors | – / – | – / – | – / – |
| 2–3 | Prepare request 1 reaches A1 and A2; both promise | 1 / – | 1 / – | – / – |
| 4–5 | P1 receives two promises, a majority; they include no accepted proposal, so P1 uses its own value and issues (1, X) | 1 / – | 1 / – | – / – |
| 6–7 | (1, X) reaches A1 and A2; both accept. **X is decided** | 1 / (1, X) | 1 / (1, X) | – / – |
| 8–10 | P1 crashes; its two messages to A3 are lost | 1 / (1, X) | 1 / (1, X) | – / – |
| 11 | P2 picks number 2 and sends a prepare request | 1 / (1, X) | 1 / (1, X) | – / – |
| 12–13 | Prepare request 2 reaches A2 and A3; both promise; A2 includes (1, X), A3 has nothing to include | 1 / (1, X) | 2 / (1, X) | 2 / – |
| 14–15 | P2 receives two promises, one of which includes an accepted proposal with value X. P2's own value is Y, but it must adopt X, and it issues (2, X) | 1 / (1, X) | 2 / (1, X) | 2 / – |
| 16–17 | (2, X) reaches A2 and A3; both accept | 1 / (1, X) | 2 / (2, X) | 2 / (2, X) |
| 18–19 | Two notifications reach P2: it learns that X has been decided | 1 / (1, X) | 2 / (2, X) | 2 / (2, X) |
:::

The state after step 7 is: X is decided. This is a fact about the state of the system as a whole, in which two of the three acceptors have accepted proposal 1. Yet at this moment no process knows the fact. A1 knows only that it has accepted, A2 knows only that it has accepted, and P1, which would have learned it, crashes right away. Lamport points out this case: because of message loss, a value could be decided with no learner ever finding out [@lamport2001paxos, §2.3].

Then P2 starts a proposal. It has received no message about proposal 1, and its own value is Y. The acceptors that reply to it are A3, which has accepted nothing, and A2, which has accepted proposal 1. The one proposal that A2 includes is enough to make P2 give up its own value. Which two acceptors reply to P2 does not matter: by @lem-px-intersect, any two acceptors include at least one that has accepted proposal 1.

@fig-px-trace shows this run step by step. The figure opens at step 15, the step at which P2 adopts X. The buttons below it move one step forward or back.

```{figure}
//| figure: px-trace
//| label: fig-px-trace
//| fig-cap: "Four traces of single-decree Paxos, step by step. Proposers are in the top row and acceptors in the bottom row; above each acceptor, in the middle, are the messages in transit to and from it: a solid frame is a request to the acceptor, a dashed frame is the acceptor's reply, and the color of the frame shows which value the message carries. A decided value keeps its color and gains a seal-red frame; the majority of acceptors that accepted the decided proposal carry a magenta frame. A crashed process is drawn as a dashed frame with a cross; a lost message stays where it was at the step in which it is lost, drawn as a dashed frame with a cross. Under \"Protocol\" one rule can be removed: without the adoption rule, the traces \"Takeover after a crash\" and \"Two reports\" each decide two values; without the promise rule, the traces \"A late message\", \"Two reports\", and \"Dueling proposers\" each decide two values."
run: takeover
```

**Without the adoption rule.** Under "Protocol" in @fig-px-trace, select "proposers ignore reported values" and play from the start. The first 14 steps are exactly the same. At step 15, P2 ignores the proposal that A2 included and issues (2, Y). A2 and A3 have both promised number 2, so they accept. Proposal 1 has been accepted by A1 and A2, with value X; proposal 2 has been accepted by A2 and A3, with value Y. Both values are decided, and safety is violated.

The second example shows what the promise rule does.

::: {.example .trace #ex-px-late title="Acceptors ignore a late accept request"}
| Step | What happens | A1 | A2 | A3 |
|---|---|---|---|---|
| 1–5 | As in the previous example: P1 obtains promises from A1 and A2 and issues (1, X) | 1 / – | 1 / – | – / – |
| 6 | (1, X) reaches A1, and A1 accepts; the two copies sent to A2 and A3 are held up in the network | 1 / (1, X) | 1 / – | – / – |
| 7 | P2 picks number 2 and sends a prepare request | 1 / (1, X) | 1 / – | – / – |
| 8–9 | Prepare request 2 reaches A2 and A3; both promise, and neither has a proposal to include | 1 / (1, X) | 2 / – | 2 / – |
| 10–11 | P2 receives two promises that include no accepted proposal; P2 uses its own value and issues (2, Y) | 1 / (1, X) | 2 / – | 2 / – |
| 12–13 | The delayed (1, X) reaches A2 and A3. Both have promised number 2 and ignore it | 1 / (1, X) | 2 / – | 2 / – |
| 14–15 | (2, Y) reaches A2 and A3; both accept. **Y is decided** | 1 / (1, X) | 2 / (2, Y) | 2 / (2, Y) |
| 16–17 | Two notifications reach P2: it learns that Y has been decided | 1 / (1, X) | 2 / (2, Y) | 2 / (2, Y) |
:::

This time Y is decided. When P2 received the replies from A2 and A3, neither of these acceptors had in fact accepted a proposal. X had in fact not been decided either, so P2 could use its own value. P1's accept request was not lost; it only arrived late. In @fig-px-trace, select "A late message" and play to step 12, the step at which (1, X) reaches A2.

**Without the promise rule.** Select "acceptors break their promises" and play from the start. At step 12, A2 accepts the late (1, X). Now A1 and A2 have both accepted proposal 1: X is decided. At steps 14 and 15, A2 and A3 go on to accept (2, Y): Y is decided as well. At step 11, P2 relied on a fact: neither A2 nor A3, which replied to it, had accepted a proposal. That fact held at that moment and stopped holding one step later. The promise keeps it true after the proposer has acted on it.

In the first two examples, the replies a proposer received included at most one accepted proposal. The third example continues the second and shows what the words "highest-numbered" in the adoption rule are for.

::: {.example .trace #ex-px-retry title="Two different reports"}
| Step | What happens | A1 | A2 | A3 |
|---|---|---|---|---|
| 1–17 | As in the previous example; Y has been decided | 1 / (1, X) | 2 / (2, Y) | 2 / (2, Y) |
| 18 | P1 never receives notifications from a majority of acceptors, picks number 3 and starts again | 1 / (1, X) | 2 / (2, Y) | 2 / (2, Y) |
| 19–20 | Prepare request 3 reaches A1 and A2; both promise; A1 includes (1, X) and A2 includes (2, Y) | 3 / (1, X) | 3 / (2, Y) | 2 / (2, Y) |
| 21–22 | P1 receives two promises, and the two proposals they include have different values. It takes the value of the higher-numbered one, (2, Y), and issues (3, Y) | 3 / (1, X) | 3 / (2, Y) | 2 / (2, Y) |
| 23–24 | (3, Y) reaches A1 and A2; both accept | 3 / (3, Y) | 3 / (3, Y) | 2 / (2, Y) |
:::

P1's own value is X, and the proposal that A1 includes also has value X, yet P1 must issue Y. The reason lies in the numbers: proposal 2 has a higher number than proposal 1, and yet it carries Y. So no acceptor in the majority that promised number 2 had accepted proposal 1; otherwise, by the adoption rule, proposal 2 would carry X. Having promised, those acceptors will not accept proposal 1 later either. The acceptors that remain are too few for a majority, so proposal 1 has not been decided and never will be. Of the two reports, only the one with the higher number can correspond to a decision already made. Had P1 taken X, A1 and A2 would have accepted (3, X), and X would have been decided after Y. In @fig-px-trace, select "Two reports" and then remove the adoption rule to see exactly this outcome.

Together the three examples show what each rule guards against. The adoption rule guarantees that a proposer does not disregard a proposal that has already been accepted. The promise rule guarantees that the facts a proposer relies on do not change before it issues its proposal. The proof in the next section uses each of them once.

@fig-px-play has no message order written in advance: the reader plays the network.

```{figure}
//| figure: px-play
//| label: fig-px-play
//| fig-cap: "Single-decree Paxos with the reader as the network. Every message in transit can be delivered, lost, or delivered again, in any order; every process can crash and recover. The drawing is the same as in @fig-px-trace. Under the complete protocol, no sequence of actions produces two decided values."
```

Try to break it first. Get P1's proposal accepted by two acceptors, then try to get Y decided as well. Shuffle the order of the messages, and drop or duplicate some of them. Crash acceptors and bring them back. Have the two proposers start new proposals again and again. Under the complete protocol it cannot be done.

This book also let a program play the network. At each step it does one thing at random. It has a proposer start a proposal; or it delivers, duplicates, or drops a message in transit; or it crashes or recovers an acceptor or a proposer. It ran 3,000 times, 160 steps each, with 3 or 5 acceptors and 2 or 3 proposers. Under the complete protocol, not one run produced two decided values, and 2,865 runs decided a value. Without the promise rule, 180 of the 3,000 runs produced two decided values; without the adoption rule, 1,857 did. These numbers say only how easily this random test program finds a counterexample; they are not properties of the protocol. Random testing, moreover, can only raise confidence: 3,000 runs without an error do not mean that no error can occur. To be sure that no run goes wrong, a proof is needed.

## Why a decision is never overturned {#sec-px-safety}

@sec-px-problem stated the property to be guaranteed: after a value is decided, every proposal with a higher number that a proposer issues carries the same value. The task now is to prove that @alg-px-paxos achieves this. The line of argument comes from §2.2 of @lamport2001paxos.

::: {.theorem #thm-px-safety title="Safety of Paxos"}
Consider any run of @alg-px-paxos that satisfies the following. Acceptors reply and accept only according to the rules of the algorithm, and their promised numbers and accepted proposals survive crashes. Each number is used for at most one proposal. The content of messages is not corrupted. If a proposal $(b, v)$ has been accepted by every acceptor in some majority $C$, then every proposal that is issued with a number greater than $b$ has value $v$.
:::

::: {.proof}
By induction on the number. Let $(b', u)$ be an issued proposal with $b' > b$, and assume the claim holds for every proposal with a number greater than $b$ and less than $b'$. To show: $u = v$.

Before issuing $(b', u)$, the proposer received a promise for $b'$ from every acceptor in some majority $S$. By @lem-px-intersect, $S$ and $C$ have a common member; call it $a$.

Since $a$ belongs to $C$, it accepted $(b, v)$. Since $a$ belongs to $S$, it promised $b'$. Which came first? If the promise came first, then $a$'s promised number was at least $b'$ from then on. Since $b < b'$, by step 4 it would not have accepted $(b, v)$ afterwards. So $a$ first accepted $(b, v)$ and then promised $b'$. This uses the **promise rule**, and it uses the fact that $a$'s state survives crashes.

So when $a$ replied with its promise, it included a proposal with a number not less than $b$. Now consider all the proposals included in the replies the proposer received, and let the highest-numbered one be $(b'', w)$; then $b'' \ge b$. On the other hand $b'' < b'$. When an acceptor replies to prepare request $b'$, its promised number is less than $b'$. And the number of any proposal it has accepted does not exceed its promised number.

By the **adoption rule**, $u = w$. It remains to show $w = v$. If $b'' = b$, then, since each number is used for at most one proposal, $(b'', w)$ is $(b, v)$, so $w = v$. If $b'' > b$, then $(b'', w)$ is an issued proposal with a number between $b$ and $b'$, and $w = v$ by the induction hypothesis. In both cases $u = v$.
:::

That only one value is decided follows at once from the theorem. Suppose $(b, v)$ and $(b', u)$ have both been accepted by a majority of acceptors, with $b < b'$ (if $b = b'$ they are the same proposal). Then $(b', u)$ was issued, and $u = v$ by the theorem.

Looking back, the proof used the following. Without any one of the first four, some run goes wrong:

- Quorum intersection, which gives the common member $a$. @fig-px-quorum shows what happens when two sets do not intersect.
- The promise rule, which establishes that $a$ accepted first and promised second. Without it, the message order of @ex-px-late decides two values.
- The adoption rule, which turns the proposal that $a$ included into the value of the new proposal. Without it, the message orders of @ex-px-takeover and @ex-px-retry each decide two values.
- The acceptors' state survives crashes. @exr-px-forget gives a run without this.
- Each number is used for at most one proposal; messages are not corrupted; acceptors reply truthfully. What happens when the last of these fails is discussed in @sec-byzantine.

The proof uses no assumption about time. How slow messages are, how many are lost or duplicated, which process crashes and when: none of this affects the argument. Neither does the number of proposers, or whether they crash.

The proof also explains a point in @ex-px-takeover. When P2 adopts X, it does not know whether X has been decided. The proposal that A2 includes says only that A2 has accepted X. Perhaps other acceptors have accepted it too, and X has been decided; perhaps only A2 has, and X has not. P2 cannot tell the two cases apart, so the protocol adopts in both. Sometimes this leads to a value being decided that had not been decided before. That does no harm. The protocol requires only that the decided value be unique; it does not prescribe which value to pick while nothing is decided.

::: {.case title="When Moot may answer the client"}
In Moot, each of the three replicas plays all three roles at once: proposer, acceptor, and learner. This is also the implementation that §2.5 of @lamport2001paxos has in mind. The replica that receives a write request acts as the proposer. When may it tell the client that the write succeeded? Not when it has itself accepted the proposal: in @ex-px-late, A1 accepted (1, X), and the value decided in the end was Y. Only after it has learned that a majority of replicas accepted the same proposal can the value no longer change, and only then may it answer. A majority of three replicas is two, so Moot can still complete a write when one replica has crashed and cannot when two have. But however many crash, a write that has been acknowledged is never changed. The request that lost has to wait for the next write; how one write after another is arranged into a sequence is the subject of @sec-log.
:::

## Liveness: dueling proposers {#sec-px-liveness}

Safety says that what should not happen does not happen. **Liveness** says that what should happen eventually does, which here means that a decision is eventually reached (@sec-im-models defines both). The safety of Paxos does not depend on how fast messages travel; its liveness does. §2.4 of @lamport2001paxos gives a run that never decides, and @fig-px-duel shows how it begins:

1. P1 obtains promises from A1 and A2 with number 1 and issues (1, X).
2. Before (1, X) arrives, P2's prepare request 2 arrives first. The promised number of A1 and A2 becomes 2.
3. (1, X) arrives, and A1 and A2 ignore it. P2 collects its promises and issues (2, Y).
4. P1 receives no notifications, picks number 3 and starts again. Its prepare request again arrives before (2, Y); the promised number of A1 and A2 becomes 3, and (2, Y), arriving afterwards, is ignored.
5. P2 picks number 4 and starts again, and so on.

```{figure}
//| figure: px-trace
//| label: fig-px-duel
//| fig-cap: "Dueling proposers. A3 has been crashed from the start, and A1 and A2 each time promise the other proposer's higher number before the accept request arrives. Four proposals, six ignored requests, and no value decided. The figure opens at the first ignored request."
run: duel
```

In the figure A3 is crashed throughout. That does not matter: two of three acceptors are running, and two are a majority. Every other process follows the protocol and not one message between them is lost, yet no proposal is accepted.

The FLP theorem of @sec-im-flp concerns every deterministic protocol that satisfies agreement and validity in an asynchronous network. It says that each of them has a run in which at most one process crashes, every message is eventually delivered, and no decision is ever reached. In Paxos, proposers interrupting each other is such a run. Conversely, suppose a majority of acceptors is running, messages are eventually delivered, and only one proposer keeps trying, waiting long enough each time. Then a proposal it starts with a high enough number is accepted.

This points to the remedy: keep proposers from interrupting each other. Lamport's way is to select a distinguished proposer, the only one that starts proposals. He also notes that, by the FLP theorem, a reliable algorithm for electing such a proposer must use either randomness or real time (timeouts, for example). Safety is ensured whether the election succeeds or fails [@lamport2001paxos, §2.4].

That passage raises the questions of the next two chapters. The distinguished proposer is the leader of @sec-log. @sec-leaders asks what is the least that is needed to elect one, and whether a protocol can do without. The division of labor here is this. Safety is guaranteed by the protocol itself, with no assumption about time. Liveness is handed to a mechanism that may fail. When it fails, a decision is long in coming, but no wrong decision is made.

## Flexible Paxos: only intersection is needed {#sec-px-flexible}

The proof of @thm-px-safety uses quorum intersection exactly once. The set $S$ that replied with promises must have a common member with the set $C$ that accepted the proposal. $S$ is a phase-1 quorum and $C$ is a phase-2 quorum. The proof does not require two phase-1 quorums to intersect, nor two phase-2 quorums.

Howard, Malkhi, and Spiegelman pointed this out and called the resulting protocol Flexible Paxos. It is enough that every phase-1 quorum intersects every phase-2 quorum; requiring majorities in both phases is stronger than necessary [@howard2017flexible, §3]. If a quorum is defined by its size alone, not by which members it has, with $q_1$ acceptors required in phase 1 and $q_2$ in phase 2, the condition is

$$
q_1 + q_2 > n .
$$ {#eq-px-flexible}

Taking majorities for both $q_1$ and $q_2$ is one way to satisfy @eq-px-flexible, not the only one.

```{figure}
//| figure: px-quorum
//| label: fig-px-flexible
//| fig-cap: "4 acceptors, with 3 required in phase 1 and only 2 in phase 2: 3 + 2 > 4, so the quorums of the two phases must intersect. Reduce phase 1 to 2 as well, and intersection is no longer guaranteed."
n: 4
q1: 3
q2: 2
view: phases
```

@fig-px-flexible is one of the paper's examples. With 4 acceptors, a majority is 3; Flexible Paxos allows phase 2 to use only 2 while phase 1 still uses 3 [@howard2017flexible, §4.1]. When the number of acceptors is even, this costs nothing.

Shrinking the phase-2 quorum further does have a cost. The paper's example has 10 acceptors: if phase 2 requires only 3, phase 1 requires 8 [@howard2017flexible, §1]. The smaller the phase-2 quorum, the fewer acceptors have to be waited for to decide a value. The phase-1 quorum grows accordingly, and a new proposer needs more acceptors running when it starts a proposal. The authors accept this price because in a system that uses the protocol for a sequence of values (@sec-log), phase 2 runs far more often than phase 1 [@howard2017flexible, §3].

Looking back at @lem-px-intersect, majorities have a single role in the protocol: they guarantee that the quorums of the two phases intersect.

## Limits: what Paxos guarantees and what it does not {#sec-px-limits}

**What it guarantees.** Under the assumptions of @thm-px-safety, however unreliable the network, at most one value is decided, and it is some proposer's own value. This guarantee depends on no timing assumption.

**It does not guarantee liveness.** Reaching a decision requires that proposers stop interrupting each other, and that depends on a mechanism outside the protocol (@sec-px-liveness).

**It is indifferent to how good the value is.** The first safety property says only that the decided value must have been proposed. In @ex-px-takeover the decided value is X; in @ex-px-late it is Y. The order in which messages arrive settles which, and what X and Y are plays no part. For Moot's two writes this is exactly right, since it never mattered which came first. But if one value is better than the other, this protocol cannot tell: it can give every process the same value, and it cannot make that value the better one. @sec-validity discusses the most a protocol can do in this respect.

**It decides one value only.** A real system has to decide a long sequence of values; the next chapter shows how to do that without running both phases every time.

**It assumes that processes do not lie.** An acceptor that goes on accepting old proposals after promising is the case of @fig-px-trace with the promise rule removed. Protocols that tolerate such behavior need larger quorums; see @sec-byzantine.

## Further reading {#sec-px-reading .unnumbered}

- @lamport2001paxos is the basis of this chapter, 11 pages of text. It starts from the property to be guaranteed and derives the algorithm step by step; this chapter gives the algorithm first and then proves that it has the property. The two can be read side by side.
- @lamport1998part is the original paper, written as an archaeological report on the parliament of the island of Paxos. It contains the complete protocol for many values and is easier to read after the next chapter.
- @howard2017flexible is short; besides the condition presented here, it discusses quorums that are not defined by size, such as grids.
- @vanrenesse2015paxos gives pseudocode for complete, reconfigurable multi-decree Paxos and explains it through invariants; it suits readers who intend to implement the protocol themselves.

## Exercises {#sec-px-exercises .unnumbered}

::: {.exercise #exr-px-one-acceptor title="Only one acceptor has accepted"}
Change @ex-px-takeover in one place: before P1 crashes, only A1 has accepted (1, X), and A2 has not received the accept request. P2 then starts a proposal with number 2. Which acceptors may reply to P2? Which proposal does it issue in each case? If that proposal is then accepted by a majority of acceptors, what is decided? Is safety violated? The answer can be checked in @fig-px-play.

::: solution
Two promises give P2 a majority, so what matters is the first two replies to arrive, and there are three possibilities. From A1 and A2, or from A1 and A3: A1 includes (1, X), P2 adopts X and issues (2, X), and X is decided. From A2 and A3: no proposal is included, P2 issues (2, Y), and Y is decided. A1 still holds (1, X), but X was never accepted by a majority of acceptors. In all three cases only one value is decided. X had not been decided when P2 started its proposal. Whether it is decided in the end depends on which two replies arrive first, and the protocol makes no demand on that.
:::
:::

::: {.exercise #exr-px-forget title="An acceptor that forgets its promise"}
Suppose an acceptor keeps its promised number only in memory, so that it is lost in a crash and restart, while its accepted proposal is kept on disk. Starting from @ex-px-late, construct a run in which both values are decided.

::: solution
The first 11 steps are those of @ex-px-late. At this point A2's promised number is 2, and P2's accept request (2, Y) has been sent. Let A2 crash and restart; it loses its promise. The late (1, X) reaches A2, and A2 accepts: A1 and A2 have both accepted proposal 1, and X is decided. Then (2, Y) reaches A2 and A3, both accept, and Y is decided. The outcome is the same as in @fig-px-trace with the promise rule removed. So a promise, like an accepted proposal, must be written to storage that survives a crash before the reply is sent.
:::
:::

::: {.exercise #exr-px-six title="Quorums for six acceptors"}
There are 6 acceptors, and a quorum is defined by its size alone. Among all choices that satisfy @eq-px-flexible with $q_1 \ge q_2$, list those with the smallest $q_1 + q_2$. For each, say how many acceptors may crash with phase 2 still able to proceed, and how many may crash with a new proposer still able to complete phase 1.

::: solution
The requirement is $q_1 + q_2 > 6$, so the smallest sum is 7: $(q_1, q_2)$ is (4, 3), (5, 2), or (6, 1). Phase 2 needs $q_2$ acceptors running and tolerates $6 - q_2$ crashes: 3, 4, and 5 in turn. Phase 1 needs $q_1$ running and tolerates $6 - q_1$ crashes: 2, 1, and 0 in turn. With majorities in both phases the choice is (4, 4), and both phases tolerate only 2. The choice (6, 1) is an extreme. A single acceptor is enough to decide a value, but the crash of any one acceptor keeps a new proposer from completing phase 1.
:::
:::
