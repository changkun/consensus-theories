---
status: done
synopsis: "For several machines to behave like one, they must agree on the order of commands. Two results show where this fails. If messages may be lost, two parties cannot be sure of acting together. If none is lost but any may take arbitrarily long, and one machine may crash, a protocol that uses no chance cannot be sure to decide."
brief:
  question:
    - "When messages can be lost and machines can crash, can a group of machines be guaranteed to give the same answer about the order of commands? Which guarantees can no protocol give?"
  ideas:
    - "Machines that start from the same data and execute the same commands in the same order always hold the same data, provided that no command depends on the local clock or on random numbers. Replication therefore reduces to agreement on the order (@sec-im-replication)."
    - "Consensus has three requirements: all decide the same value, some participant put it forward, and every correct participant eventually decides. If either of the first two is violated, it is violated at some finite moment; the third is not like this (@sec-im-models)."
    - "Two generals who can only exchange messages that may be lost cannot be sure of attacking together. Whoever sends the last message does not know whether it arrives, so it never makes a difference (@sec-im-two-generals)."
    - "The FLP theorem does not need messages to be lost. It rests on two things: there is no upper limit on how long a message takes, and one machine may crash. Then no one can tell a crashed machine from a slow one (@sec-im-flp)."
  evidence:
    - "**Theorem:** When messages may be lost, no deterministic protocol (one that uses no chance) can guarantee that the two generals attack simultaneously, even if every message takes a fixed time and their clocks agree (@sec-im-two-generals)."
    - "**Theorem:** Suppose every message arrives, but with no upper limit on how long it takes, and one process may crash. A deterministic protocol that can decide 0 and can decide 1, but never both in one run, has a run that never decides (@sec-im-flp)."
    - "**Theorem:** Suppose the limit on how long a message takes is unknown, or holds only from some moment on. Then consensus despite crashes needs a majority of machines without faults, and with such a majority it can be achieved (@sec-im-escape)."
  open:
    - "**Limit:** Both results say only that a bad run exists, not that it is common; small changes to the model change the conclusions (@sec-im-limits)."
    - "**Limit:** The processes of this chapter are honest and can only crash; validity does not ask whether the decided value is a good one (@sec-im-limits)."
sources:
  - "Lamport 1978"
  - "Schneider 1990"
  - "Gray 1978"
  - "Halpern, Moses 1990"
  - "Fischer, Lynch, Paterson 1985"
  - "Fischer, Lynch, Merritt 1986"
  - "Dwork, Lynch, Stockmeyer 1988"
---

# Replication, faults, and impossibility: what can be guaranteed when messages are lost and processes crash {#sec-impossibility}

Machines fail, so a database stores the same data on several of them. Some number was 0, and two users change it at almost the same time: one sets it to 5, and the other adds 1. One machine receives the first command first and ends with 6; another receives the second command first and ends with 5. From then on the two copies differ. For several machines to behave toward the outside like one, they must give the same answer to "which command is executed first". This is a coordination problem: any order will do, as long as all of them choose the same one. But machines can only send each other messages. The previous chapter proved that when messages may be lost, no number of acknowledgments can guarantee that two generals attack at the same time (@sec-cv-lossy).

Whether this can be done depends on what can go wrong in the system. The two impossibility results of this chapter rest on different assumptions. The two generals problem says that if messages can be lost, two parties cannot be guaranteed to act simultaneously. This is so even if their clocks are perfectly synchronized and delays are perfectly fixed. The FLP theorem is about a different situation: no message is ever lost, but there is no upper limit on how long a message takes, and one machine may crash. Then a deterministic protocol, that is, one that uses no chance, cannot be guaranteed to reach a decision.

## Why replicate: making several machines behave like one {#sec-im-replication}

The state of a single-machine database is the data it stores, and each write command turns the current state into a new one. If the machine stops, the service stops; if the disk fails, the data are lost. The remedy is to store the data on several machines, each copy being called a **replica**. With several replicas comes a new question: by what rule must the replicas execute the write commands they receive, so that their data are always the same?

Moot is the example that runs through this book, a fictional open-source distributed key-value store (@sec-prologue-case), and it stores every piece of data on three replicas. Consider a very small case. The data are just two registers, $x$ and $y$, both initially 0. Three clients each send one write command:

- ① $x \leftarrow 5$
- ② $x \leftarrow x + 1$
- ③ $y \leftarrow y + 1$

The three commands travel over the network to the three replicas, and the order in which they arrive may differ from replica to replica. Replica 1 executes them in the order ①②③ and ends with $x = 6$ and $y = 1$. Replica 2 executes ②①③ and ends with $x = 5$ and $y = 1$. The two replicas received the same three commands, yet their results differ. Replica 3 executes ③①② and ends with $x = 6$ and $y = 1$, the same as replica 1, even though its order also differs from replica 1's.

```{figure}
//| figure: im-smr
//| label: fig-im-smr
//| fig-cap: "Three replicas execute the same three commands, each in its own order, all starting from x = 0, y = 0. Replica 1's order is fixed at ①②③; the orders of the other two replicas can be chosen. A replica whose final state differs from replica 1's is marked with a dashed frame and a cross. All values are computed directly from the three commands."
```

### State machine replication

In 1978 Lamport proposed a general method: describe the behavior to be coordinated as a **state machine** [@lamport1978time]. It consists of a set of possible commands, a set of possible states, and a function. The function gives the new state after a given command is executed in a given state. Each process independently simulates the execution of this state machine, using the commands issued by all the processes. Schneider's survey calls this the state machine approach and describes it as a general method for implementing fault-tolerant services. The servers are replicated, and client interactions with the server replicas are coordinated [@schneider1990implementing, introduction]. This book calls it **state machine replication**. In Schneider's formulation, a state machine consists of state variables and commands. Each command is implemented by a deterministic program, and the execution of a command is atomic with respect to other commands [@schneider1990implementing, §1].

Write $\delta(s, c)$ for the state after command $c$ is executed in state $s$. "Deterministic" means that the new state depends only on $s$ and $c$. It does not depend on which machine executes the command, or on when.

::: {.proposition #prp-im-smr title="Same start, same order, same state"}
Suppose every command of the state machine is deterministic. If two replicas start from the same initial state and execute the same sequence of commands $c_1, c_2, \dots, c_\ell$ in the same order, then after each command the two replicas are in the same state.
:::

::: {.proof}
By induction on the number of commands executed. Before any command is executed, both are in the initial state. Suppose that after some number of commands both are in state $s$. The next command is the same command $c$ for both, so the new state of both is $\delta(s, c)$.
:::

Apart from the same start and the same order, the proof uses only determinism. If a command reads the local clock or generates a random number, two replicas executing it may end in different states, and the proposition no longer holds. Schneider calls the condition this proposition requires Replica Coordination: all replicas receive and process the same sequence of requests [@schneider1990implementing, §3]. He decomposes it into two requirements. Every nonfaulty replica receives every request (which he calls Agreement). Every nonfaulty replica processes the requests it receives in the same relative order (Order).

The converse of the proposition does not hold: different orders can give the same result, as replica 3 shows. Schneider also gives the precise condition. Two requests are said to **commute** if processing them in either order yields the same sequence of outputs and the same final state of the state machine. No order between them then needs to be fixed. In the example above, ③ commutes with ① and also with ②. ① and ② do not commute, since ① then ② gives $x = 6$, while ② then ① gives $x = 5$. In @fig-im-smr you can try all the other orders: a replica's final state is the same as replica 1's if and only if it, too, executes ① before ②. Ordering only the commands that do not commute is the starting point of the protocol presented in @sec-ld-epaxos.

Replication therefore reduces to getting all replicas to agree on **the order of a sequence of commands**. For each position in the order, all replicas must give the same answer to which command goes there. @sec-paxos explains how to agree on one position, and @sec-log how to extend this to the whole sequence.

### Ordering without a global clock

The most direct idea is to order by time: each command carries the time at which it was issued, and all replicas execute commands in order of time. The difficulty is that machines spread over different places have no common clock. Lamport starts from the order relation between events [@lamport1978time]. He defines the **happened before** relation, written $\to$, as the smallest relation satisfying three conditions. Within one process, an earlier event happened before a later one. The sending of a message happened before its receipt. If $e_1 \to e_2$ and $e_2 \to e_3$, then $e_1 \to e_3$. Two distinct events neither of which happened before the other are called **concurrent**. He assumes that no event happened before itself, so $\to$ is an irreflexive partial ordering on the set of all events.

Lamport then uses **logical clocks** to extend this partial ordering to a total ordering, and has each process execute commands in this total order [@lamport1978time]. The method needs no central coordinator, but Lamport states its cost explicitly. Each process must know all the commands issued by the other processes. So if a single process fails, no other process can execute state machine commands any longer, and the whole system halts. He also says that the concept of failure is only meaningful in the context of physical time. Without physical time, a failed process cannot be distinguished from one that is just pausing between events. The FLP theorem of this chapter can be seen as a precise version of this remark (the book's inference).

## Faults and time: two vocabularies for describing a system {#sec-im-models}

Whether replicas can agree on the order of commands depends on what can go wrong in the system and on how much is known about time. The vocabulary for these two things comes first; only with it can "this cannot be done" be stated as a precise proposition.

### How processes can fail

A system consists of $n$ **processes**, which communicate only by messages; any two processes can send messages to each other directly. Each process runs its own program. A **failure model** specifies what a faulty process can do. Dwork, Lynch, and Stockmeyer list several types of increasingly destructive faulty behavior [@dwork1988consensus, §2.2], three of which this book uses:

- **Crash fault**: the process executes its program correctly, but can stop at any time, and once stopped it never restarts. They call this kind of fault fail-stop.
- **Omission fault**: the process follows its program, but a message it sends may not reach the other side's buffer. Of the messages delivered to it, it may receive only some.
- **Byzantine fault**: arbitrary behavior, including sending messages that do not follow the program. Faults of this kind are discussed from @sec-byzantine on; this chapter does not deal with them.

::: {.pitfall}
The term fail-stop has two uses in the literature. Dwork et al. use it for the crash fault above. Schneider's survey uses it for a different fault, one that is easier to handle. When a component fails, it first changes to a state that permits other components to **detect** that a failure has occurred, and only then stops [@schneider1990implementing, §2]. The difference between the two is exactly what the second result of this chapter turns on: whether a crash can be detected. This book says only "crash", and means the kind that cannot be detected.
:::

A process that does not fail in a run is called a **correct process**. When a protocol is designed, it must state an upper bound on the number of faulty processes it can tolerate; this bound is written $f$.

Message loss and process failure are different things. The network may drop a message while sender and receiver both keep running normally. Dwork et al. deliberately do not count a late or lost message as a fault of its sender or receiver [@dwork1988consensus, §1.2]. If a channel guarantees that every message sent to a correct process is eventually delivered, without alteration or duplication, this book calls it **reliable**; otherwise the channel loses messages.

### How much is known about time

A **timing model** specifies whether message delays and process speeds have upper bounds, and whether the protocol knows those bounds. The synchronous model of Dwork et al. is this. There is a fixed upper bound $\Delta$ on message delivery time and a fixed upper bound on the ratio of the processes' speeds. Both are known in advance, so that they can be written into the protocol [@dwork1988consensus, §1.1]. In the synchronous model a protocol can use timeouts: if a reply has not arrived after waiting long enough, the other side can be judged to have crashed.

The **asynchronous** model lies at the other end. The model of Fischer, Lynch, and Paterson makes no assumptions about the relative speeds of processes or about the delay in delivering messages. Processes have no synchronized clocks, so algorithms based on timeouts cannot be used [@fischer1985impossibility, §1]. Nor does their model assume that the crash of a process can be detected, so a process cannot tell whether another process has crashed or is just running very slowly.

Between the two lies **partial synchrony**. Dwork et al. propose two forms of it [@dwork1988consensus, §1.2]. In the first, the bound $\Delta$ exists, but the protocol does not know what it is. In the second, the protocol knows $\Delta$, but the bound holds only from some point in time on; before then, messages may arrive late or be lost. This point in time is called the **global stabilization time** (GST); every run has one, but the processes do not know when it is. The cases differ in what is fixed first and what afterwards. For synchrony and the two forms of partial synchrony, the paper describes this as a game in which a protocol designer and an adversary take turns choosing [@dwork1988consensus, §2.3]. The adversary is the party that picks delays so as to make the protocol fail. The row for asynchrony is added by this book in the same manner. @tbl-im-timing puts the four models side by side.

::: {.table #tbl-im-timing title="What four timing models assume about message delay"}
| Model | Message delay | What is fixed first, and what afterwards |
|---|---|---|
| Synchronous | bounded by $\Delta$, which the protocol knows | for each $\Delta$, there is a protocol |
| Partially synchronous: unknown bound | bounded by $\Delta$, which the protocol does not know | there is one protocol, correct for every $\Delta$ |
| Partially synchronous: bound holds eventually | the protocol knows $\Delta$, but it holds only from GST on; before then, messages may arrive late or be lost | for each $\Delta$, there is a protocol, correct for every GST |
| Asynchronous | no bound | there is one protocol, correct for any delays |
:::

The failure model and the timing model are two independent dimensions. Each of the two results in the next two sections takes an extreme. In the two generals problem, time is synchronous and the channel loses messages. In the FLP theorem, the channel is reliable, time is asynchronous, one process may crash, and the protocol is deterministic.

### Consensus

With this vocabulary, the central problem of @sec-part-coordination can be defined.

::: {.definition #def-im-consensus title="Consensus"}
Each of $n$ processes has an **input** value. Each process may **decide** a value, at most once, and cannot change it after deciding. A protocol **solves consensus tolerating $f$ faults** under a given failure model if, in every run with at most $f$ faulty processes, the following three properties hold:

1. **Agreement**: no two correct processes decide different values.
2. **Validity**: the decided value is the input of some process.
3. **Termination**: every correct process eventually decides.
:::

Validity rules out trivial protocols. Without it, "every process always decides 0" would satisfy both agreement and termination. Fischer et al. rule out such protocols in another way: they stipulate that both 0 and 1 are possible decision values [@fischer1985impossibility, §1]. Validity can also be stated in other ways, which guarantee different things; @sec-vd-weak is devoted to them.

### Safety and liveness

The three properties fall into two classes. Agreement and validity say that "something bad never happens"; properties of this kind are called **safety** properties. Termination says that "something good eventually happens"; properties of this kind are called **liveness** properties.

The two classes are violated in different ways. If a safety property is violated, it is violated at some finite point in time. This is the step in which a second, different value is decided, or in which a value that is no process's input is decided. Whatever happens after that step, the violation cannot be undone. A liveness property, by contrast, has not been violated at any finite point in time. A process that has not decided yet may still decide later. So to show that a protocol violates safety, a finite run is enough; the counterexamples of @sec-paxos are all of this kind. To show that it violates liveness, one must construct an infinite run in which some correct process never decides.

Dwork et al. also divide the requirements of consensus along this line [@dwork1988consensus, §1.2]. The safety conditions are that correct processes never disagree, and that no correct process ever makes a decision contrary to the validity conditions. Termination requires that each correct process eventually make a decision. @sec-im-escape will show that, once the requirements are divided in this way, safety can hold under any timing, and only termination needs an assumption about timing.

## The two generals problem: a channel that loses messages {#sec-im-two-generals}

First consider the case with message loss and no other difficulty. This problem is often called the **two generals problem**; it is the coordinated attack problem of @sec-cv-lossy, first introduced by Gray [@gray1978notes]. In the formulation of Halpern and Moses [@halpern1990knowledge, §4], two generals, A and B, each command a division. If both divisions attack simultaneously they win, and if only one attacks it is defeated. The generals can communicate only by messenger, and a messenger may be captured by the enemy on the way. @sec-cv-lossy used common knowledge to prove that when the channel does not guarantee delivery, a simultaneous attack cannot be guaranteed, however many rounds of acknowledgment are exchanged. This section proves it another way, without mentioning knowledge. It argues directly by induction on the number of messages delivered, and lists one by one the assumptions the proof uses.

### The handshake protocol

The most natural attempt is to acknowledge back and forth. Halpern and Moses point out that the generals are then essentially running a handshake protocol [@halpern1990knowledge, §4]. Below, this class of protocols is written as an algorithm.

::: {.algorithm #alg-im-handshake title="A handshake of k messages"}
Assume that each message is either delivered exactly one hour later or lost, and that the two generals share one clock. The protocol has three parameters: the number of messages $k \ge 1$, and two thresholds $\theta_A$ and $\theta_B$.

1. At hour 0, A sends message 1 to B: "attack at dawn".
2. When a general receives message $u$ ($u < k$), he immediately sends message $u + 1$, acknowledging receipt of message $u$. So odd-numbered messages go from A to B and even-numbered ones from B to A; message $u$, if it is delivered, is delivered at hour $u$.
3. At hour $k$, A attacks if he has received at least $\theta_A$ messages and otherwise does not attack; B attacks if he has received at least $\theta_B$ messages and otherwise does not attack. The two attack at the same time.
:::

Once a message is lost, no later message is sent. So a run of this protocol is completely determined by which message is the first to be lost. Together with the run in which no message is lost, there are $k + 1$ runs.

::: {.example .trace #ex-im-handshake title="A handshake of four messages, with each general waiting for all the messages sent to him"}
$k = 4$ and $\theta_A = \theta_B = 2$. Messages 1 and 3 go to B, and messages 2 and 4 go to A. Each general attacks only after receiving both of the messages sent to him. The table lists all 5 runs (a protocol constructed for teaching).

| Run | Messages delivered | A received | B received | A | B |
|---|---|---|---|---|---|
| All delivered | 1, 2, 3, 4 | 2 | 2 | attacks | attacks |
| Message 1 lost | none | 0 | 0 | does not attack | does not attack |
| Message 2 lost | 1 | 0 | 1 | does not attack | does not attack |
| Message 3 lost | 1, 2 | 1 | 1 | does not attack | does not attack |
| Message 4 lost | 1, 2, 3 | 1 | 2 | does not attack | **attacks** |
:::

The trouble is in the last row. Compare the runs "all delivered" and "message 4 lost". In both runs, B receives messages 1 and 3 and sends messages 2 and 4; B has no means of learning whether message 4 arrived. So B necessarily acts the same way in both runs. A's situation is different: in one run he receives two messages, in the other one. B has only two choices. If he attacks in both runs, then when message 4 is lost he attacks alone. If he attacks in neither, then the two do not attack together even when every message is delivered.

The initial view of @fig-im-generals is this run. Set "A attacks after receiving" to 1. A no longer waits for message 4, and whether message 4 is lost no longer matters. But the row of the table in which the generals disagree moves to message 3. However the number of messages and the two thresholds are set, one of the following three things always happens. When every message is delivered, the two do not attack together; when no message at all is received, someone attacks; or when some message is lost, the two act differently.

```{figure}
//| figure: im-generals
//| label: fig-im-generals
//| fig-cap: "A handshake of k messages (@alg-im-handshake). The timing diagram shows the selected run: solid arrows are messages delivered, the dashed line ending in a cross is the first message lost, dotted lines are the messages therefore never sent, and the generals' actions are shown below. The table lists every run of this protocol. You can change the number of messages and the number of messages each general needs before attacking; click a row of the table, or drag \"First message lost\", to see that run. The initial view is the run of @ex-im-handshake in which message 4 is lost. The protocol and the numbers are set for illustration."
```

### The theorem and its proof

The handshake is only one class of protocols. The following theorem holds for every deterministic protocol.

::: {.theorem #thm-im-generals title="The impossibility of coordinated attack"}
Generals A and B each run a deterministic protocol: which messages a general sends in each hour, and whether he attacks, are completely determined by which messages he has received up to that hour and when he received them. The two share one clock, and each sends only finitely many messages per hour. Each message is either delivered exactly one hour later or lost, and any message may be lost, independently of whether other messages are delivered. Suppose the protocol satisfies:

- (N) in a run in which no message is delivered, neither general attacks;
- (C) in every run, if one general attacks in some hour, the other attacks in the same hour.

Then in every run, neither general attacks. Hence no protocol can also satisfy (L): when all messages are delivered, the two attack.
:::

::: {.proof}
Let $D(r, t)$ be the number of messages delivered in run $r$ up to and including hour $t$. Since only finitely many messages are sent per hour, it is a natural number. The proof is by induction on $d$ that if $D(r, t) = d$, then in $r$ neither general attacks at hour $t$.

$d = 0$: up to hour $t$, the two have received nothing. Let $r_\varnothing$ be the run in which every message is lost. Up to hour $t$, each general receives the same messages in $r$ as in $r_\varnothing$, namely none. So by determinism his action at hour $t$ is the same in both runs. By (N), he does not attack in $r_\varnothing$, so he does not attack in $r$ either.

From $d$ to $d + 1$: suppose $D(r, t) = d + 1$. Let $t' \le t$ be the last hour, up to and including hour $t$, at which some message is delivered in $r$. Let $\mu$ be a message delivered at hour $t'$, sent by general $Y$ to general $X$. Take another run $r'$ that differs from $r$ in only two respects: $\mu$ is lost, and every message sent at hour $t'$ or later is lost. By assumption any message may be lost, so $r'$ is a legitimate run.

Compare the two runs. Up to hour $t' - 1$, the two generals receive the same messages in $r'$ as in $r$, and so send the same messages up to that hour. The messages delivered at hour $t'$ were all sent at hour $t' - 1$. In them the two runs differ only by the one message $\mu$, and $\mu$ goes to $X$. After hour $t'$ and up to hour $t$, no message is delivered in $r$, because $t'$ is the last such hour. Nor is any delivered in $r'$: the only messages that could be delivered in that period are those sent at hour $t'$ or later, and in $r'$ they are all lost. So the messages $Y$ receives up to hour $t$ are exactly the same in $r$ and in $r'$, and $D(r', t) = d$.

By the induction hypothesis, $Y$ does not attack at hour $t$ in $r'$. By determinism, $Y$ does not attack at hour $t$ in $r$ either. By (C), $X$ does not attack at hour $t$ in $r$ either.
:::

Halpern and Moses sketch a proof by the same induction in their §4 [@halpern1990knowledge, §4]. Their formal proof goes by way of common knowledge [@halpern1990knowledge, §7, §8]; it is the proof of @sec-cv-lossy.

The proof uses four things. **Any message may be lost**: this is used to construct $r'$, and it is the only place where the proof uses a property of the channel. When the channel is reliable, a weaker requirement can be met, as shown below. **Determinism**: $Y$, receiving the same messages, does the same thing. (N) is used only when $d = 0$; without it, "both always attack" satisfies (C) and (L). (C) is used at every step of the induction, and what it uses is "in the same hour". The proof does **not** use asynchrony: the delay is exactly one hour, and the two share a clock. Nor does it limit the total number of messages or their content; it requires only finitely many per hour, and a message may say anything. Determinism is used only to keep the presentation simple. Halpern and Moses say that their definitions and results can be extended to probabilistic protocols in a straightforward way [@halpern1990knowledge, §5]. So a coin-tossing protocol cannot guarantee a simultaneous attack either (@sec-cv-lossy). The coin tosses of @sec-im-escape get around the FLP theorem, not this conclusion.

### Loss and delay

The theorem needs only message loss: it holds with fixed delays and synchronized clocks, so it does not depend on asynchrony. When there is delay but no loss, the conclusion depends on whether what is required is "simultaneous" or "eventual".

First, "simultaneous". When delivery is guaranteed but delivery time has no upper bound, communication again does not bring common knowledge (@sec-cv-limits), and a simultaneous attack requires common knowledge (@prop-cv-attack). So on such a channel, as long as neither general attacks when no message has arrived, a simultaneous attack cannot be guaranteed either (the book's inference).

Next, "eventual": relax the simultaneous attack to "if one general attacks, the other eventually attacks too". When the channel loses messages, even this cannot be done. As long as neither general attacks when no message is delivered, any protocol that guarantees it can only be a protocol in which neither attacks (@sec-cv-limits). If the channel is reliable, so that every message is eventually delivered and only the delay is unbounded, the relaxed requirement is easy to meet. A sends "attack" and attacks once he has received B's acknowledgment. B attacks as soon as he receives "attack" and immediately sends the acknowledgment. This protocol meets all three requirements (the book's construction). When no message is delivered, neither attacks. If B has attacked, he has received the message and sent the acknowledgment, which will eventually be delivered, so A eventually attacks. If A has attacked, the acknowledgment has been delivered, so B has already attacked. When all messages are delivered, both attack.

So when messages can be lost, not even "eventually acting together" can be guaranteed; when messages are never lost but can be delayed, what cannot be done is "simultaneously". The FLP theorem in the next section uses the second kind of channel, and requires only that the processes eventually reach the same decision.

::: {.case title="Did the write succeed?"}
A client of Moot sends a replica the write request "$x \leftarrow x + 1$". The replica executes the command, but the acknowledgment it sends back is lost. Without an acknowledgment, the client cannot know whether the write has been executed. Losing one acknowledgment is enough to create this uncertainty. The argument of @thm-im-generals shows further that no number of additional rounds of acknowledgment can remove it, since every message between the two sides may be lost. So Moot does not add rounds of acknowledgment; it makes the uncertainty harmless instead. The client attaches a unique number to each request and, if no acknowledgment arrives, resends the request with the same number. The replica records the numbers it has executed; when a request is a duplicate, it does not execute it again but only sends back the previous result. Without this number, a single resend could add 1 to $x$ twice.
:::

## The FLP theorem: an asynchronous network plus one crash {#sec-im-flp}

Now take message loss away: every message is eventually delivered, but delays have no upper bound, and neither do process speeds. In addition, allow at most one process to crash partway through a run. In such a system, can a group of processes running a deterministic protocol be guaranteed to agree on one bit? Fischer, Lynch, and Paterson proved that they cannot [@fischer1985impossibility]. The result is usually called the FLP theorem, after the initials of the three authors' surnames.

### The model

The range within which the theorem holds is determined by the model. The model is written out below as in the paper, with the notation adapted to this book's conventions [@fischer1985impossibility, §2].

::: {.definition #def-im-flp title="The FLP model"}
**Processes.** The system has $n \ge 2$ processes. Each process has an input, 0 or 1, and an output, initially empty. Once the output has been written as 0 or 1, it cannot be changed, and the process is then said to have **decided** that value. Processes are deterministic automata, possibly with infinitely many states.

**Messages and steps.** Messages that have been sent but not yet delivered are kept in a **message buffer**. A **step** of process $i$ has two parts. In the first, it takes from the buffer a message $\mu$ addressed to it, or takes nothing (written $\mu = \varnothing$; such a step is called a **null step**). In the second, depending on its state and on what it took, it enters a new state and sends finitely many messages. Since processes are deterministic, the step is completely determined by the pair $e = (i, \mu)$, and $e$ is called an **event**. This is not the same thing as the events made up of worlds in @sec-cv-common-knowledge. A null step can always occur.

**Configurations and schedules.** The states of all the processes, together with the contents of the buffer, are called a **configuration**. In an initial configuration the buffer is empty and each process is in its initial state; initial configurations differ from one another only in the inputs. A sequence of events that can be applied in turn starting from configuration $C$ is called a **schedule**. The configuration resulting from a finite schedule $\sigma$ is written $\sigma(C)$, and is said to be **reachable** from $C$.

**The message system.** The buffer is subject to only one constraint: if a process attempts to receive infinitely many times, every message sent to it is eventually received by it. Apart from this, messages can be delayed arbitrarily long and delivered out of order. Even when the buffer holds a message for some process, it may answer "no message" to that process a finite number of times.

**Faults.** A process that takes infinitely many steps in a run is **nonfaulty**, and otherwise **faulty**: a crash means taking no more steps from some step on. A run is called **admissible** if at most one process is faulty and every message sent to a nonfaulty process is eventually received by it. A run in which some process makes a decision is called a **deciding** run.
:::

A configuration in which some process has decided $v$ is said to have decision value $v$. The paper's requirements on a protocol come in two levels [@fischer1985impossibility, §2]. A protocol is **partially correct** if (1) no configuration reachable from an initial configuration has more than one decision value, and (2) for each of $v = 0$ and $v = 1$, some configuration reachable from an initial configuration has decision value $v$. A protocol is **totally correct in spite of one fault** if it is partially correct and every admissible run is a deciding run.

::: {.theorem #thm-im-flp title="The FLP theorem"}
Let the system be as described in @def-im-flp: $n \ge 2$ deterministic processes, with no upper bound on message delays or process speeds, but every message sent to a process that keeps running is eventually delivered. Processes have no clocks, at most one process may crash, at any time, and a crash cannot be detected. Then no protocol is totally correct in spite of one fault. That is, every partially correct protocol has an admissible run in which no process makes a decision.
:::

This is Theorem 1 in §3 of the paper [@fischer1985impossibility, §3]. Its termination requirement is only that **some** process make a decision, which is much weaker than the termination property of consensus. The paper explains that this is required only for the purpose of the proof [@fischer1985impossibility, §1]. Condition (1) counts the decisions of all processes. But in this model any finite run can be extended to a run in which no process crashes. So the condition is equivalent to agreement (see the proof of the corollary below). The less that is required, the stronger the conclusion that it cannot be done.

::: {.corollary #cor-im-consensus title="Consensus in the asynchronous model"}
In the model of @thm-im-flp, with inputs 0 or 1, no deterministic protocol solves consensus (@def-im-consensus) tolerating one crash fault.
:::

The reason for the corollary is this. In this model, a protocol that solves consensus tolerating one crash fault is necessarily totally correct in spite of one fault, and the theorem says that no such protocol exists.

::: {.proof collapsed=true}
Suppose protocol $P$ solves consensus tolerating one crash fault; it is shown below to be totally correct in spite of one fault, contradicting @thm-im-flp. In this model, a crash means taking no more steps from some step on, so the nonfaulty processes are exactly the correct processes.

First, a continuation that is always possible. From any configuration, let all the processes take steps in turn, each step taking the earliest message addressed to that process, or a null step if there is none. In such a run every process takes infinitely many steps and receives every message sent to it, and no process crashes.

Condition (1) of partial correctness: suppose that in some reachable configuration one process has decided 0 and another 1. Extend the run that reaches this configuration in the way just described. Both processes are correct, decisions cannot be changed, and agreement is violated. Condition (2): start from the initial configuration in which every input is $v$ and run in the same way. By termination every process eventually decides, and by validity the decided value is $v$.

Finally, total correctness. In any admissible run at most one process is faulty, and the others are correct. Since $n \ge 2$, there is at least one correct process; by termination it eventually makes a decision, so the run is a deciding run.
:::

### Valence: when the decision is already settled

The central concept of the proof is the **valence** of a configuration [@fischer1985impossibility, §3].

::: {.definition #def-im-valence title="Valence"}
Let $V$ be the set of decision values of all configurations reachable from configuration $C$. If $V = \{0, 1\}$, $C$ is called **bivalent**; if $V$ has only one element, $C$ is called **univalent**, and, according to that element, **0-valent** or **1-valent**.
:::

Valence describes a fact about the system as a whole, not something that any one process knows. A configuration can be 0-valent while no process has yet made a decision, and no process knows that the outcome is already settled. Bivalence says that the outcome is not yet settled: from here, both values can still be decided.

Valence can be computed for a concrete protocol. Take three processes, with inputs 0 or 1; the following protocol is constructed for this section.

::: {.algorithm #alg-im-first title="Vote for the first proposal received"}
1. When a process takes its first null step, it sends its own input as a **proposal** to the other two processes.
2. When a process receives a proposal from another process and has not yet voted, it votes for the value of that proposal. It records this vote and sends it to the other two processes. A process that has voted ignores proposals it receives later.
3. When a process holds two votes for the same value $v$ (its own vote included), it decides $v$.
:::

This protocol is partially correct. Each process votes at most once, and a value needs two votes to be decided. Among three votes there cannot be two for 0 and also two for 1, so condition (1) holds. When every input is $v$, every proposal and every vote is $v$, so condition (2) holds. When no process crashes, the protocol decides in every run. All three processes vote, two of the three votes are always the same, and every process eventually receives all three votes. An exhaustive check over all 8 initial configurations and every configuration reachable from them confirms each of these points. The valences in this section were all obtained by such exhaustive search; for inputs $(0, 1, 1)$, for example, there are 5,008 reachable configurations.

::: {.example .trace #ex-im-flp title="A run with inputs (0, 1, 1), bivalent after every step"}
In the table, "voted 1, got 0" means that the process voted 1 and has received another process's vote for 0. The last column is the valence of the whole configuration after each step.

| Step | Event | Process 1 | Process 2 | Process 3 | Valence |
|---|---|---|---|---|---|
| 0 | initial configuration | – | – | – | bivalent |
| 1 | process 1 takes a null step, sends proposal 0 | – | – | – | bivalent |
| 2 | process 2 takes a null step, sends proposal 1 | – | – | – | bivalent |
| 3 | process 1 receives 2's proposal 1, votes 1 | voted 1 | – | – | bivalent |
| 4 | process 2 receives 1's proposal 0, votes 0 | voted 1 | voted 0 | – | bivalent |
| 5 | process 1 receives 2's vote | voted 1, got 0 | voted 0 | – | bivalent |
| 6 | process 2 receives 1's vote | voted 1, got 0 | voted 0, got 1 | – | bivalent |
| 7 | process 3 takes a null step, sends proposal 1 | voted 1, got 0 | voted 0, got 1 | – | bivalent |
| 8 | process 1 receives 3's proposal, ignores it | voted 1, got 0 | voted 0, got 1 | – | bivalent |
| 9 | process 2 receives 3's proposal, ignores it | voted 1, got 0 | voted 0, got 1 | – | bivalent |
:::

After step 9, four messages remain in the buffer, all addressed to process 3. They are process 1's proposal 0, process 2's proposal 1, process 1's vote for 1, and process 2's vote for 0. Whichever event is applied next, the process taking the step is process 3. If process 3 receives proposal 0 first, the configuration becomes 0-valent; if it receives proposal 1 first, 1-valent; whichever vote it receives first, the configuration stays bivalent. The outcome depends on which proposal process 3 receives first. Once it has received a proposal it casts its vote, and the outcome is settled at that moment, while no process has yet made a decision.

Suppose process 3 crashes at this point. Processes 1 and 2 have received all the messages sent to them, and each holds one vote for 0 and one for 1. From now on they can take only null steps, and they never decide. Only process 3 has crashed, and the other two processes have received all the messages sent to them, so this is an admissible run, yet it does not decide. Processes 1 and 2 cannot tell whether process 3 has crashed or is just slow: in both cases what they see is "no message". In the run of the table, every configuration from the initial one until process 3 casts its vote is like this. If process 3 crashes at that point, the other two processes can never decide.

The asynchronous model does not fix which process takes the next step or which message it takes; the party that makes these choices is called the **scheduler**. What the FLP proof has to do is find an arrangement for the scheduler that keeps the protocol from ever deciding. A scheduler making its choices for this purpose is the adversary of @sec-im-models.

```{figure}
//| figure: im-flp
//| label: fig-im-flp
//| fig-cap: "The reader acts as the scheduler. The top row shows all 8 initial configurations, neighbors differing in one process's input. The middle shows the states of the three processes. Below are the events that can be applied next, each with the valence of the configuration that applying it leads to. Blue stands for the value 0 and orange for the value 1; a value already decided keeps its color, with a seal-red frame added. A crashed process is drawn with a dashed frame and a cross. Click an event to apply it; without a mouse, use the two buttons \"Select the next event\" and \"Apply the selected event\". You can crash a process, and change the protocol and the inputs. After a process has crashed, each event shows which values can still be decided if that process takes no more steps. All valences are obtained by exhaustive search of the reachable configurations. The initial view is step 9 of @ex-im-flp; \"Reset\" returns to this view, and \"Back to the initial configuration\" returns to step 0. With the first two protocols in the figure, once some process is missing, a decision may never be reached; when no process crashes, bivalence lasts at most a finite number of steps. So their runs that never decide depend on a well-timed crash. The run the proof constructs, bivalent forever and with no crash, cannot be seen in the figure. All three protocols are constructed for illustration."
```

In @fig-im-flp, crash process 3 with the "Crashed process" buttons, and the figure shows that the other processes have received all their messages and still have not decided. Restore process 3, then press "Step, staying bivalent" twice. Process 3 first takes the two votes, and the configuration is still bivalent. After that, the two remaining events are both process 3 receiving a proposal; whichever is applied, the outcome is settled, and the button disappears. At this point the scheduler has only one way left to keep the protocol from deciding: crash process 3.

So this protocol is not totally correct in spite of one fault. The figure has two more protocols, used below to show at which step the proof needs total correctness. **Own input**: when a process takes its first null step, it votes for its own input and sends the vote to the other two processes. The decision rule is the same as in @alg-im-first. **Two votes**: the same as @alg-im-first, except that a process decides as soon as it holds two votes. If the two are the same it decides that value, and if they differ it decides 0.

### The skeleton of the proof

The paper's idea has two steps. First show that there is some initial configuration in which the outcome is not already predetermined. Then construct an admissible run that avoids ever taking a step that would commit the system to a particular outcome [@fischer1985impossibility, §3]. The proof is by contradiction: assume that protocol $P$ is totally correct in spite of one fault. Below, "configuration" always means a configuration reachable from some initial configuration. From any configuration there are admissible runs, and they all decide, so $V$ is nonempty for every configuration.

::: {.lemma #lem-im-commute title="Schedules that do not interact commute"}
Schedules $\sigma_1$ and $\sigma_2$ can both be applied starting from configuration $C$. If no process takes steps both in $\sigma_1$ and in $\sigma_2$, then $\sigma_2$ can be applied to $\sigma_1(C)$, $\sigma_1$ can be applied to $\sigma_2(C)$, and both lead to the same configuration.
:::

::: {.proof}
A step reads and writes only the state of the process taking it, takes only a message addressed to that process, and only adds messages to the buffer. The processes taking steps in the two schedules are different. So the schedules do not interfere with each other, and the order in which they are applied does not affect the result.
:::

::: {.lemma #lem-im-bivalent title="There is a bivalent initial configuration"}
If $P$ is totally correct in spite of one fault, then it has a bivalent initial configuration.
:::

::: {.derivation collapsed=true title="A bivalent initial configuration exists: the idea of the proof"}
Suppose every initial configuration is univalent. By condition (2) of partial correctness, there are both 0-valent and 1-valent initial configurations. Arrange the initial configurations in a row, each differing from the next in one process's input, like the top row of @fig-im-flp. Somewhere in the row a 0-valent configuration $I_0$ must be next to a 1-valent configuration $I_1$; suppose they differ only in the input of process $i$.

By total correctness, there is an admissible deciding run from $I_0$ in which process $i$ takes no steps at all: treat $i$ as the process that crashed. Apply the same schedule to $I_1$. Since $i$ takes no steps, its input cannot affect the other processes. Corresponding configurations of the two runs differ only in the state of $i$, so the two runs decide the same value. If this value is 1, $I_0$ is not 0-valent; if it is 0, $I_1$ is not 1-valent. A contradiction. The full proof is Lemma 2 in §3 of @fischer1985impossibility.
:::

The proof needs a run in which some process takes no steps at all and a decision is made. In the figure, choose the protocol "own input". All 8 initial configurations are univalent, and the valence is the majority of the inputs. For example, 001 is 0-valent and 011 is 1-valent, and the two differ only in process 2's input. This protocol lacks the run the proof needs. From 001, when process 2 takes no steps, processes 1 and 3 each hold one vote for 0 and one for 1, and can never collect two equal votes. Choose inputs 001 and crash process 2, and the figure shows this.

::: {.lemma #lem-im-stay title="Bivalence can be preserved"}
Suppose $P$ is totally correct in spite of one fault, $C$ is one of its bivalent configurations, and $e = (i, \mu)$ is an event that can be applied to $C$. Let $\mathcal{C}$ be the set of configurations reachable from $C$ without applying $e$, and $\mathcal{D}$ the set of configurations obtained by applying $e$ to each configuration in $\mathcal{C}$. Then $\mathcal{D}$ contains a bivalent configuration.
:::

::: {.derivation collapsed=true title="Bivalence can be preserved: the idea of the proof"}
Messages can be delayed arbitrarily, so $e$ can be postponed indefinitely: $e$ can still be applied to every configuration in $\mathcal{C}$.

Suppose $\mathcal{D}$ contains no bivalent configuration. First, $\mathcal{D}$ contains both 0-valent and 1-valent configurations. Since $C$ is bivalent, for $v = 0$ and $v = 1$ a $v$-valent configuration $E_v$ can be reached from $C$. If $e$ is not applied on the path to $E_v$, apply $e$ after $E_v$; if it is, take the configuration on the path just after $e$ is applied. Either way, this gives a configuration in $\mathcal{D}$, and of it and $E_v$, one is reachable from the other. Since it is univalent, it is $v$-valent.

$e(C)$ belongs to $\mathcal{D}$ and is univalent; say it is 0-valent. $\mathcal{D}$ also contains a 1-valent configuration $e(E)$, where $E \in \mathcal{C}$. Take the path from $C$ to $E$ on which $e$ is not applied, and apply $e$ to each configuration on it. The starting point gives a 0-valent configuration and the end point a 1-valent one. So there are two neighboring configurations $C_0$ and $C_1$ on the path such that $e(C_0)$ is 0-valent and $e(C_1)$ is 1-valent. Here $C_1$ is obtained from $C_0$ by an event $e' = (j, \mu')$.

If $j \ne i$: by @lem-im-commute, $e(C_1) = e(e'(C_0)) = e'(e(C_0))$, which is a successor of the 0-valent configuration $e(C_0)$ and so can only be 0-valent, contradicting its being 1-valent.

If $j = i$: $e$ and $e'$ are steps of the same process and cannot be swapped. $C_0$ is also reachable from an initial configuration. So by total correctness there is a finite deciding run from $C_0$ in which process $i$ takes no steps. Let its schedule be $\sigma$, reaching configuration $C^*$. Since $\sigma$ contains no step of process $i$, by @lem-im-commute $\sigma$ can also be applied after $e(C_0)$ and after $e(C_1)$. The first gives a 0-valent configuration and the second a 1-valent one. By the same lemma, both can also be reached from $C^*$: the first by applying $e$, the second by applying $e'$ and then $e$. So $C^*$ is bivalent. But the run reaching $C^*$ has already decided, so $C^*$ can only be univalent. A contradiction. The full proof is Lemma 3 in §3 of @fischer1985impossibility.
:::

This lemma, too, needs total correctness at one point. When the two events belong to the same process, there must be a run in which that process takes no steps and a decision is made. Step 9 of @ex-im-flp is exactly this case. Take $C$ to be the configuration after step 9 and $e$ to be process 3 receiving proposal 0. Among the configurations reachable without applying $e$, none is bivalent after $e$ is applied, and there are both 0-valent and 1-valent ones. Applying $e$ directly gives a 0-valent configuration. If process 3 first receives proposal 1 (call this $e'$) and then $e$ is applied, process 3 has already voted and ignores proposal 0, giving a 1-valent configuration. Both $e$ and $e'$ are steps of process 3, and this protocol has no run in which process 3 takes no steps and a decision is made.

Finally, the two lemmas are put together [@fischer1985impossibility, §3]. Any deciding run from a bivalent initial configuration must, at some step, go from bivalent to univalent; that step settles the outcome. Construct a run that avoids such steps forever. Put the processes in a queue, and order the messages in the buffer by when they were sent. The run proceeds in stages. At the end of each stage, the process $i$ at the head of the queue takes a step. It takes the earliest message $\mu$ addressed to it (or a null step if there is none). It then moves to the back of the queue. By @lem-im-bivalent, start from a bivalent initial configuration. Suppose configuration $C$ at the start of some stage is bivalent, and let $e = (i, \mu)$. By @lem-im-stay, a bivalent configuration can be reached from $C$ by a schedule ending in $e$, and this schedule makes up the stage. Every stage ends in a bivalent configuration, so every stage can be carried out. After infinitely many stages, every process has taken infinitely many steps and received every message sent to it. The run is admissible, yet it never decides. This contradicts total correctness.

The theorem guarantees only that there is an admissible run that never decides. This run may contain a crash, as with the two protocols of this chapter. The run constructed above is bivalent forever and has no crash; it is derived from the assumption of total correctness. A close look at the derivations of the two lemmas shows that total correctness appears in only one form. From every configuration, for every process, there is a run in which that process takes no steps and a decision is made. Call this property (*). Every partially correct protocol therefore falls into one of two cases (the book's inference). Without (*), crashing some process at some configuration leaves the other processes unable ever to decide, and this is an admissible run that never decides. The first two protocols in the figure are of this kind. With (*), the derivations of the two lemmas still go through, and the scheduler, by delays alone, can keep the configuration bivalent forever, with no process crashing in the run.

### What the proof uses

Consider the assumptions of the theorem one by one, and what happens when each is removed.

- **Asynchrony.** @lem-im-stay requires that event $e$ can be postponed indefinitely. Both lemmas require that the other processes cannot tell a run in which "some process takes no steps" from one in which that process is just slow. With assumptions about timing, neither holds any longer; @sec-im-escape discusses this way out.
- **Determinism.** "Applying the same schedule to another configuration", in @lem-im-commute and @lem-im-bivalent, depends on it. When processes can toss coins, this dependence no longer holds; @sec-im-escape discusses this way out as well.
- **A process may crash partway through a run.** This enters the proof through "total correctness". If a process can only fail to run from the start, the conclusion is different. In §4 the paper gives a protocol in which all nonfaulty processes always decide. It needs two conditions: no process crashes during the run, and a strict majority of the processes are running at the start [@fischer1985impossibility, §4, Theorem 2]. So what matters is a crash in the middle of a run.
- **Condition (2) of partial correctness.** Without it, "always decide 0" satisfies everything else.
- **Agreement.** Without it, termination is easy. The figure's protocol "two votes" decides in every admissible run, at the cost that in some runs two processes decide different values. Choose this protocol and inputs 011, and apply these events in turn. Processes 1 and 2 take their null steps and then receive each other's proposals. Process 3 receives 2's proposal, process 1 receives 2's vote, and process 3 receives 1's vote. After these 7 steps, process 1 decides 0 and process 3 decides 1.
- **Termination.** The theorem is aimed at this property alone. Keeping agreement and validity and giving up "always terminates" is the choice made in @sec-paxos.

The proof does not use message loss: every message in the model is eventually delivered. Nor does it use Byzantine faults, which the paper explicitly does not consider [@fischer1985impossibility, §1].

The paper's introduction points out that the asynchronous commit protocols then in use all seemed to have a "window of vulnerability" [@fischer1985impossibility, §1]. This is an interval of time during a run in which the delay or inaccessibility of a single process can cause the entire algorithm to wait indefinitely. The paper goes on to say that it follows from the theorem that every commit protocol has such a window. In @ex-im-flp, the stretch from the initial configuration until just before process 3 votes is process 3's window.

## Three ways around the impossibility {#sec-im-escape}

By @cor-im-consensus, in the asynchronous model in which one process may crash, a deterministic protocol cannot guarantee agreement, validity, and termination all at once. In its conclusion the paper says that these results do not show that such problems cannot be "solved" in practice [@fischer1985impossibility, §5]. What they show is the need for models of process and communication timing that are closer to reality, and for less stringent requirements on the solution. There are three ways around it. One can add timing assumptions to the model (partial synchrony) or let processes toss coins (randomization). Or one can give processes a hint, which may be wrong, about who has crashed (failure detectors). The first and the third add information to the model; the second gives up determinism and at the same time relaxes the requirement on termination.

### Timing assumptions: partial synchrony

The first way is to add timing assumptions to the model, but not ones as strong as synchrony. The two forms of partial synchrony of Dwork, Lynch, and Stockmeyer in @sec-im-models were proposed for this purpose. Their starting point is the division at the end of @sec-im-models. The safety requirements must hold under any timing, and termination is required only when the bound eventually holds. They point out that a protocol that is correct in the model where "the bound holds from GST on" cannot possibly violate safety, even if the message system is completely asynchronous [@dwork1988consensus, §1.2]. A safety violation must occur at some finite point in time, and before GST anything can happen. So a finite run, however chaotic, can be the beginning of some legitimate run. If the protocol preserves safety in that legitimate run, it has also preserved it in this finite run.

So for a protocol under partial synchrony, safety does not depend on any timing; timing is used only to guarantee that a decision is eventually made.

How many faults can be tolerated? Dwork et al. answer this for both models of partially synchronous communication, and for both crash faults and omission faults. A consensus protocol tolerating $f$ faults exists if and only if $n \ge 2f + 1$ [@dwork1988consensus, §1.2] (the paper writes the number of processes and the number of faults as $N$ and $t$). The bounds for other types of fault are left to @sec-bz-bound. The proof of the "only if" half is short and is given below.

::: {.proposition #prp-im-half title="Partial synchrony requires a majority of correct processes"}
Suppose that processes are synchronous, communication is partially synchronous (the bound is unknown, or holds from GST on), faults are crash faults, and inputs are 0 or 1. If $2 \le n \le 2f$, then no protocol tolerating $f$ faults can guarantee agreement, termination, and the following: when all processes are correct and all inputs are $v$, the decided value is $v$.
:::

::: {.proof}
This is the proof of Theorem 4.3 of Dwork et al. [@dwork1988consensus, §4.3]. Divide the processes into two groups $G_1$ and $G_2$, each with at least 1 and at most $f$ processes. Since $n \le 2f$, such a division is possible. Suppose there is a protocol that meets the requirements.

First case: all inputs are 0, the processes in $G_2$ crash at the start, and messages within $G_1$ are all delivered after exactly 1 unit of time. $G_2$ has no more than $f$ processes, so the processes in $G_1$ must decide before some finite time $t_1$. The decided value must be 0. If it were 1, change the case so that the processes in $G_2$ are all running, but all their messages to $G_1$ are delivered after $t_1$. Everything the processes in $G_1$ see is the same as before, so they still decide 1. But now all processes are correct and all inputs are 0, contradicting the requirement.

Second case: symmetric to the first; all inputs are 1, $G_1$ crashes at the start, and the processes in $G_2$ decide 1 before some finite time $t_2$.

Third case: the inputs in $G_1$ are all 0, those in $G_2$ are all 1, and all processes are running. Messages within a group are delivered after exactly 1 unit of time. Messages between the groups are all delivered after the larger of $t_1$ and $t_2$. Partial synchrony allows such delays. When the bound is unknown, this is just a very large bound; when the bound holds from GST on, it suffices to place GST after this point. The processes in $G_1$ see the same as in the first case and decide 0; the processes in $G_2$ see the same as in the second case and decide 1. All processes are correct, and agreement is violated.
:::

This proof uses the same technique as the proof of @thm-im-flp. A group of processes cannot distinguish "the other group has crashed" from "the other group's messages are still on the way". The difference is that here each group has at most $f$ processes, so the protocol must decide without the other group. A single delay is then enough, and no infinitely long construction is needed.

When $n \ge 2f + 1$, Dwork et al. give a protocol [@dwork1988consensus, §3.2.1]. It runs on a model that proceeds in rounds [@dwork1988consensus, §3.1]. In rounds before GST, messages may be lost. From the GST round on, messages between correct processes are all delivered in the round in which they are sent. The processes do not know which round GST is.

In the protocol a process can **lock** a value; a value is **acceptable** to a process if that process does not have a lock on any other value [@dwork1988consensus, §3.2.1]. Safety rests on counting. When a value $v$ is decided for the first time, at least $f + 1$ processes have locked it. The paper proves that these processes stay locked on $v$ from then on. For any other value to be proposed, $n - f$ processes must find it acceptable, that is, must not have locked any other value. Together the two groups make $(f + 1) + (n - f) = n + 1$ processes, more than the total, so after $v$ no other value is decided. This part does not depend on any timing. Termination rests on GST. The bound the paper gives is that all correct processes decide by round $\mathrm{GST} + 4(n + 1)$ at the latest.

::: {.derivation collapsed=true title="The idea of Algorithm 1 of Dwork et al."}
In later sections the paper shows that both models of partial synchrony can simulate the round-based model above [@dwork1988consensus, §3]. Algorithm 1 runs on the round-based model. The rounds are divided into phases, which belong to the processes in turn. The remainder of the phase number divided by $n$ determines which process a phase belongs to. When a process locks a value, it records the phase number at which it locked it. In a phase belonging to process $i$, the processes first report to $i$ the values they find acceptable (the paper also uses another set to guarantee validity, omitted here). If $i$ learns that some value $v$ is acceptable to at least $n - f$ processes, it asks everyone to lock $v$. A process receiving the request locks $v$ and replies with an acknowledgment. If $i$ receives at least $f + 1$ acknowledgments, it decides $v$. There is also a kind of phase devoted to releasing locks. A process may learn that another process has locked a different value with a phase number no smaller than its own; it then releases its own lock [@dwork1988consensus, §3.2.1].

After GST, in the first suitable phase belonging to some correct process, that process can find an acceptable value and collect enough acknowledgments.
:::

The counting of two groups that "intersect" is the same idea as the argument in @sec-px-quorum that majorities intersect. The Paxos of @sec-paxos also takes this way. Its safety holds when messages can be lost, duplicated, and arbitrarily delayed. Whether it decides depends on conditions outside the protocol; @sec-px-liveness explains what they are.

::: {.case title="What to answer after a timeout"}
A Moot client sends a write request and waits for a while without receiving a result, and the client library must give the caller an answer. It cannot answer "failed". A timeout says only that the client has not yet received a result. The write may already have been decided and executed, with the reply still on the way or lost. Or it may not yet have been decided and may still be decided later, for example when the network is only temporarily slow and GST has not yet come. So on a timeout Moot's client library answers "result unknown" and has the caller retry with the same request number (see the box at the end of @sec-im-two-generals). The replica then tells it whether the write was executed in the end. In the same way, replicas use timeouts to suspect that other replicas have crashed. Making the timeout longer or shorter affects only how quickly a decision can be made. The protocol must guarantee that even if a replica is wrongly suspected, no two different values are decided.
:::

### Randomization

The second way is to give up determinism. When processes can toss coins, the steps of the FLP proof that depend on determinism no longer hold. The price is that termination is required only with probability 1: runs that do not terminate may exist, as long as they occur with probability zero. The paper's conclusion mentions this relaxation [@fischer1985impossibility, §5], and @sec-ld-benor presents a specific protocol.

### Failure detectors

The third way is to give processes a hint about who has crashed. It may be wrong but must satisfy certain conditions; this is called a **failure detector**. In the FLP model, a process cannot tell whether another process has crashed or is just slow. This is also Lamport's remark at the end of @sec-im-replication. A failure detector makes this ability to distinguish a separate component of the model, and specifies how it may be wrong. @sec-ld-omega discusses this way out, and the least that consensus needs from a failure detector.

## Limits: what the impossibility results say and what they do not {#sec-im-limits}

Both results are about the worst case: there **exists** a bad run. The bad run of the two generals problem loses exactly the right message. The FLP theorem says only that a bad run exists; with this chapter's protocol, it is a crash of process 3 within the window of vulnerability. Neither result says that bad runs are common: the protocol of @ex-im-flp always decides when no process crashes.

But the results still determine how protocols must be designed. Since bad runs cannot be ruled out, the design of a protocol must settle in advance which property to preserve in the bad runs. In the two generals problem, what cannot be preserved is "simultaneously", and Moot's response is to make retries harmless. In the FLP theorem, what a deterministic protocol cannot preserve is "always terminates". The response of partially synchronous protocols and of Paxos is to preserve safety at all times and to guarantee termination only after the network has stabilized.

These conclusions are all tied to the model. Fischer, Lynch, and Merritt gave a set of impossibility proofs for Byzantine faults. They point out that many of the results are sensitive to small differences in underlying assumptions, such as communication delay and the behaviors of faulty nodes [@fischer1986easy, §1]. This chapter has three examples. First, take a single crash and at least 3 processes. A crash at the start and a crash partway through a run lead to opposite conclusions (@thm-im-flp and Theorem 2 of the paper). Second, take "eventually acting together". It cannot be done when the channel loses messages, while one round trip does it when the channel only delays them (@sec-im-two-generals). Third, take crash faults. Under synchronous timing any number of them can be tolerated; under partial synchrony, fewer than half; under asynchrony, for deterministic protocols, not even one [@dwork1988consensus, §1.1, §1.2]. For the last two cases, see @sec-im-escape and @thm-im-flp. An impossibility result holds only in its own model.

The model of this chapter also stops short in three places. First, processes are honest: a faulty process only crashes or omits messages, and never sends messages that do not follow the protocol. When processes may lie or impersonate others, @sec-byzantine gives new bounds. Second, validity only requires that the decided value be the input of some process, and does not ask whether it is a good value. @sec-validity discusses stronger validity conditions and the quality of decisions. Third, this chapter only discusses agreeing on one value. Agreeing on a whole sequence of commands, and making this run efficiently in a real system, is the subject of @sec-log.

## Further reading {#sec-im-reading .unnumbered}

- @fischer1985impossibility is short; the model of §2 and the proof of §3 can be compared point by point with this chapter, and the protocol of §4 shows why "crashing at the start" falls outside the scope of the theorem.
- @halpern1990knowledge discusses the coordinated attack problem in §4, gives the formal proof using common knowledge in §7 and §8, and in §11 discusses weaker requirements such as "eventually acting together". It and @sec-cv-lossy complement each other.
- @dwork1988consensus explains in §1.2 the motivation for the two forms of partial synchrony and the division into safety and termination; its Table I summarizes the number of processes needed under the various fault types and timing models.
- @schneider1990implementing is a survey of state machine replication, going from the definition of a state machine to how to implement it under Byzantine faults and fail-stop faults (in Schneider's sense, see @sec-im-models); it suits readers who plan to build a replicated service themselves.
- @lamport1978time defines the happened before relation and logical clocks; the paper is short, and ends with a discussion of physical clocks.

## Exercises {#sec-im-exercises .unnumbered}

::: {.exercise #exr-im-five title="A handshake of five messages"}
In @alg-im-handshake take $k = 5$, $\theta_A = 2$, and $\theta_B = 3$, so that each general waits for all the messages sent to him. (1) List all the runs. Point out the one in which the two act differently, and who attacks alone. (2) Change $\theta_B$ to 2, so that B no longer waits for message 5. Has the disagreement disappeared? You can check this in @fig-im-generals.

::: solution
(1) Messages 1, 3, and 5 go to B, and messages 2 and 4 go to A. When all are delivered, A receives 2 messages and B receives 3, and both attack. When the first message lost is one of messages 1 to 4, B receives at most 2 messages and A at most 1, and neither attacks. When message 5 is lost, A receives 2 messages and attacks; B receives only 2 and does not attack. So only this run has a disagreement, and A attacks alone. A is the sender of message 5 and cannot see whether it was delivered. So A acts the same in this run as in the run in which everything is delivered.

(2) When $\theta_B = 2$, whether message 5 is lost no longer matters: when message 5 is lost, A and B each receive 2 messages, and both attack. But the disagreement moves to message 4. When message 4 is lost, A receives 1 message and does not attack, while B receives 2 and attacks. This is exactly the step in the proof of @thm-im-generals: remove the effect of one message, and the disagreement moves to the message before it.
:::
:::

::: {.exercise #exr-im-own title="Own input"}
Consider the protocol "own input" in the figure. (1) What is the valence of each of the 8 initial configurations? (2) Find all the pairs of initial configurations that differ only in the input of one process but have different valences, and say which process each pair differs in. (3) For each pair, explain why the proof of @lem-im-bivalent cannot go through here.

::: solution
(1) The valence of each configuration is the majority of the three inputs: 000, 001, 010, and 100 are 0-valent, 011, 101, 110, and 111 are 1-valent, and there is no bivalent initial configuration.

(2) There are 6 pairs: 001 and 011, and 100 and 110, differ in process 2; 001 and 101, and 010 and 110, differ in process 1; 010 and 011, and 100 and 101, differ in process 3. Each pair sets two 0s and a 1 against two 1s and a 0.

(3) The proof needs a run that starts from the 0-valent configuration of the pair and makes a decision, while the process where the two differ takes no steps at all. In each pair, the inputs of the other two processes are one 0 and one 1. The two votes they cast differ, each of them holds one 0 and one 1, and they can never collect two equal votes. So no such run exists. Conversely, crashing this process from the very start gives an admissible run that never decides. This protocol is therefore not totally correct in spite of one fault, and does not satisfy the premise of the lemma.
:::
:::

::: {.exercise #exr-im-orders title="Six orders"}
The three commands in @fig-im-smr can be executed in 6 orders. How many of the orders give the same final state as ①②③? How many final states are there in all?

::: solution
③ commutes with both of the other commands, so the final state depends only on the order of ① and ②. The orders with ① before ② are ①②③, ①③②, and ③①②, and their final state is always $x = 6$, $y = 1$. The orders with ② before ① are ②①③, ②③①, and ③②①, and their final state is always $x = 5$, $y = 1$. So 3 orders give the same final state as ①②③, and there are 2 final states in all.
:::
:::
