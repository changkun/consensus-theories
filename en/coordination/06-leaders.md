---
status: done
synopsis: "Servers that must decide on one value usually choose a leader first. This chapter asks whether they need one. Tossing coins, taking turns, and random sampling weaken or remove the leader, each at a price. Deterministic algorithms rely on guesses about which servers have crashed, and guesses good enough to work contain the information of an eventual leader."
brief:
  question:
    - "Can several machines decide on one value without a leader? If the leader is removed, what must take its place?"
  ideas:
    - "If processes toss coins, they need no assumption about how long messages take and no guess about who has crashed. The price is that a decision is guaranteed only with probability 1 (@sec-ld-benor)."
    - "A failure detector gives hints, possibly wrong, about who has crashed. Any detector with which a deterministic algorithm solves consensus can be transformed into the eventual leader Ω: in the end, all trust the same correct process (@sec-ld-omega)."
    - "Taking turns, ordering only the commands that conflict, and choosing among proposals by random priority all weaken the role of a single leader (@sec-ld-rotate)."
    - "Random meetings or random sampling can also bring a group of processes over to the same value; the guarantees are probabilistic (@sec-ld-dag)."
  evidence:
    - "**Theorem:** With a majority of processes correct and only crash faults, Ben-Or's protocol never decides two values, in any run (@sec-ld-benor)."
    - "**Theorem:** When message delay has no upper bound, every failure detector with which a deterministic algorithm can solve consensus can be transformed into Ω. With a majority of processes correct, Ω also suffices (@sec-ld-omega)."
    - "**Simulation:** An adversary constructed by this book reads message contents and only orders deliveries. For 11 processes, at most 5 of which crash, it raises the expected number of phases to 1,025; the worst case is no less than this (@sec-ld-benor)."
  open:
    - "**Limit:** The theorem about Ω says what information is needed; it does not require a long-lived leader. Protocols that toss coins are outside its model (@sec-ld-limits)."
sources:
  - "Ben-Or 1983"
  - "Aguilera, Toueg 1998"
  - "Aspnes 2003"
  - "Huang, Pettie, Zhu 2022"
  - "Chandra, Hadzilacos, Toueg 1996"
  - "Ongaro, Ousterhout 2014"
  - "Mao, Junqueira, Marzullo 2008"
  - "Moraru, Andersen, Kaminsky 2013"
  - "Tennage et al. 2023"
  - "Ford, Jovanovic, Syta 2020"
  - "Keidar et al. 2021"
  - "Danezis et al. 2022"
  - "Team Rocket et al. 2019"
  - "Angluin, Aspnes, Eisenstat 2008"
---
# Where leaders come from: randomization, rotation, and leaderless protocols {#sec-leaders}

Several servers each keep a copy of the data, and for every write they must all make the same decision about which value to write. This is the problem of consensus. Paxos in @sec-paxos and Raft in @sec-log divide the work in the same way. The protocol itself guarantees safety: two different values are never decided. Whether a decision can be made depends on whether a leader can be chosen, that is, a proposer that the others do not interrupt. Raft chooses it with election timeouts: a server that has heard nothing from the leader for some time starts an election (@sec-rf-election). The length of that time is an estimate about the network, and when the estimate is wrong, the system stalls (@sec-rf-limits). This leads to the question of this chapter: can consensus do without a leader?

By the FLP theorem, when message delay has no upper bound and one process may crash, no deterministic protocol can guarantee a decision. @sec-im-escape lists three ways around the theorem, and this chapter answers along the second and the third. One is to let processes toss coins; the end of @sec-byzantine also mentions protocols of this kind. Ben-Or's protocol in @sec-ld-benor has no leader, uses no timeouts, and needs no hint about crashes at all. The price is that termination holds only with probability 1, and the expected number of phases can grow exponentially with the number of processes. The other is to give processes a failure detector, which hints at who has crashed but may be wrong. @sec-ld-omega presents the theorem of Chandra, Hadzilacos, and Toueg. It concerns asynchronous systems, that is, systems in which message delay has no upper bound. There, every failure detector with which a deterministic algorithm can solve consensus can be transformed into an "eventual leader". This is one correct process that, in the end, all correct processes trust for good.

The protocol has no use for a leader, yet the theorem says that every detector that works contains the information of an eventual leader. The two do not contradict each other: the theorem concerns only deterministic algorithms, and protocols that toss coins are outside its model. The designs in the second half of this chapter (@sec-ld-rotate to @sec-ld-dag) weaken or remove the leader with rotation, conflict detection, random priorities, and random sampling, each at a price. @sec-ld-limits says for each of them whether it lies inside or outside the theorem's model.

## Getting around FLP with coins: Ben-Or's protocol {#sec-ld-benor}

The FLP theorem (@thm-im-flp) is about deterministic processes only, that is, processes that do the same thing whenever they receive the same messages. In 1983 Ben-Or proposed a consensus protocol in which processes toss coins [@benor1983another], and Aspnes's survey calls it the first randomized consensus protocol [@aspnes2003randomized, §3]. The algorithm and the proof in this section follow the account of Aguilera and Toueg [@aguilera1998correctness, §1]. Let there be $n$ processes, at most $f$ of which crash. They point out that, for the case in which processes may crash and $n > 2f$, no proof of this protocol had appeared before. Earlier proofs assume either that $n > 3f$ or that the adversary is weak; the adversary is the party that arranges when messages arrive and picks which processes crash.

**Model.** The system has $n$ processes, with a reliable channel between every two of them, so that no message is lost. There is no upper bound on message delay or on the time a process takes for one step, and at most $f$ processes crash [@aguilera1998correctness, §2]. The model is patterned after the one of FLP, with one addition: a process can toss a fair coin, getting 0 and 1 each with probability 1/2. The paper's adversary (the scheduler of @sec-im-flp) has unbounded computational power and knows every step that has already occurred. This includes the contents of all messages, the internal state of every process, and the result of every earlier coin toss. With this knowledge it decides, at any time, which process takes the next step and which message that process receives, and also which processes crash. It is subject to only two restrictions: every message sent to a correct process is eventually received, and no more than $f$ processes crash. Coins not yet tossed it has no way of knowing.

::: {.algorithm #alg-ld-benor title="Ben-Or's protocol (crash faults)"}
$n$ processes, at most $f$ of which crash, $n > 2f$. Each process's input is 0 or 1. A process keeps an **estimate** $u$, initially equal to its input, and a phase number $r$, initially 0. "Send to all processes" includes the sender itself. A process repeats the following four steps; each pass through them is called a **phase**.

1. **Report.** Increase $r$ by one, and send the report $(r, u)$ to all processes.
2. **Propose.** Wait until reports of phase $r$ have arrived from $n - f$ distinct processes. If more than $n/2$ of them carry the same value $v$, send the proposal $(r, v)$ to all processes; otherwise send the proposal $(r, ?)$.
3. **Decide.** Wait until proposals of phase $r$ have arrived from $n - f$ distinct processes. If at least $f + 1$ of them carry the same value $v \ne ?$, decide $v$.
4. **Update the estimate.** If at least one of these proposals carries a value $v \ne ?$, set $u = v$; otherwise toss a fair coin and set $u$ to the result. Go back to step 1.
:::

This is Figure 1 of Aguilera and Toueg with only the letters changed. The paper uses another letter for the phase number and writes the estimate as $x$; in this chapter x is reserved for a value in @sec-ld-aae. In the paper, each phase consists of two asynchronous rounds [@aguilera1998correctness, §4]. A process waits for $n - f$ messages rather than $n$, because up to $f$ processes may already have crashed, and their messages will never come. Steps 2 and 3 use the first $n - f$ messages of the phase to arrive. Messages of the same phase that arrive later are not used, and messages of a later phase are kept until that phase. This is how the book's simulation implements it. The algorithm has no halt statement: after deciding, a process keeps running and decides the same value again in every later phase. The paper says that it can be changed so that every process decides at most once and halts after running at most one more phase. By @def-im-consensus, a process counts only the value it decides first, and the theorem below shows that what it decides in later phases is this same value.

The example below is constructed for teaching: $n = 3$, $f = 1$, each process waits for 2 messages, and "more than $n/2$" means at least 2. The inputs of processes 1 and 2 are 0, and the input of process 3 is 1. No process crashes; the adversary orders the deliveries, as the table shows.

::: {.example .trace #ex-ld-benor title="Three processes: coins in phase 1, a decision in phase 2"}
In the table, each process's state is its estimate $u$; "decided" means that it has decided this value.

| Step | What happens | Process 1 | Process 2 | Process 3 |
|---|---|---|---|---|
| 1–2 | Phase 1. Process 1 receives the reports 0, 0 of processes 1 and 2: 0 has more than half, so it proposes 0 | 0 | 0 | 1 |
| 3–4 | Process 2 receives the reports 0, 1 of processes 2 and 3: no value has more than half, so it proposes ? | 0 | 0 | 1 |
| 5–6 | Process 3 receives the reports 1, 0 of processes 3 and 1: it proposes ? | 0 | 0 | 1 |
| 7–8 | Process 1 receives the proposals 0, ? of processes 1 and 2: there is only one 0, fewer than $f + 1 = 2$, so it does not decide; there is a 0, so it adopts 0 | 0 | 0 | 1 |
| 9–10 | Process 2 receives the proposals ?, ? of processes 2 and 3: it tosses a coin and gets 1 | 0 | 1 | 1 |
| 11–12 | Process 3 receives the proposals ?, ? of processes 3 and 2: it tosses a coin and gets 1 | 0 | 1 | 1 |
| 13–18 | Phase 2. Processes 2 and 3 each receive the reports 1, 1 of processes 2 and 3, and both propose 1; process 1 receives the reports 0, 1 of processes 1 and 2 and proposes ? | 0 | 1 | 1 |
| 19–22 | Processes 2 and 3 each receive the proposals 1, 1 of processes 2 and 3: two 1s, so they decide 1 | 0 | 1 decided | 1 decided |
| 23–24 | Process 1 receives the proposals 1, 1 of processes 2 and 3: it decides 1 | 1 decided | 1 decided | 1 decided |
:::

Steps 7–8 are the key. Process 1 has received a proposal of 0 but cannot decide: from the messages it has received, it cannot tell whether the other processes also received a 0. In fact neither process 2 nor process 3 received one; both tossed a 1, and the value finally decided is 1. The proof below explains why a decision needs $f + 1$ proposals of the same value.

```{figure}
//| figure: ld-benor
//| label: fig-ld-benor
//| fig-cap: "The run of @ex-ld-benor, step by step. Each process has a card with two lines per phase: the upper line holds the reports it received and the proposal it sent in response, and the lower line the proposals it received and the outcome (it adopts a value, tosses a coin, or decides). Blue is 0, orange is 1, a dashed frame is ?, and the message just received has a magenta border; a decided value keeps its color and gains a seal-red frame. The initial view is step 8, where process 1 does not decide and adopts 0. Use the buttons above to step forward or back; under \"Decision rule\", choose \"1 proposal (rule removed)\" to change the rule, and the order of messages and the coins stay the same."
```

**What happens without $f + 1$.** In @fig-ld-benor, change the decision rule to 1 proposal and play from the start. At step 8, process 1 decides 0 on a single 0; processes 2 and 3 still toss 1s and decide 1 in phase 2. Both values are decided, and agreement is violated. Violating it does not take a specially chosen order. The book's simulation takes $n = 5$, $f = 2$, and random inputs, and delivers messages in random order. This book calls this way of delivering messages **random scheduling**: it is not an adversary, only a typical order of delivery. Scheduling here means a rule that arranges the order of delivery, not a schedule in the sense of @sec-im-flp, which is a sequence of events. In addition, at each step a process crashes with probability 0.02 (at most $f$ of them). With the rule changed, 114 of 2,000 runs decided two values.

With the original rule, the same random scheduling was run 300 times on each of seven pairs $(n, f)$, with $n$ from 3 to 7. All 2,100 runs decided only one value, and it was the input of some process. A simulation covers only finitely many runs; a proof follows.

::: {.theorem #thm-ld-benor-safety title="Safety of Ben-Or's protocol"}
Consider any run of @alg-ld-benor in which $n > 2f$; processes only crash, and until they crash they follow the algorithm exactly; messages are neither altered nor forged. Then (1) no two processes, including processes that later crash, decide different values. This is stronger than the agreement of @def-im-consensus, which constrains only correct processes. And (2) the value decided is the input of some process. How the coins fall, and how messages are delayed and ordered, affects neither of these.
:::

::: {.proof}
The proof follows Lemmas 1–3 and Corollaries 2 and 3 of Aguilera and Toueg [@aguilera1998correctness, §5]. If every process that starts phase $r$ starts it with estimate $v$, phase $r$ is said to be **locked on** $v$. (The paper says that $v$ is locked, and puts the number of the phase in front of the word.) This describes only the estimates with which the phase starts; no process takes a lock.

**Lemma 1: in the same phase, no process proposes 0 while another proposes 1.** Proposing $v$ requires more than $n/2$ reports of $v$. If one process proposed 0 and another proposed 1, each set of reports would come from more than $n/2$ senders. Some process would then have reported both 0 and 1 in this phase. But each process sends reports of only one value per phase.

**Lemma 2: if some process decides $v$ in phase $r$, then phase $r + 1$ is locked on $v$.** Suppose process $i$ decides $v$ in phase $r$; it has received at least $f + 1$ proposals of $v$. Any process $j$ that enters phase $r + 1$ has received proposals from $n - f$ distinct processes in phase $r$. Since $(f + 1) + (n - f) > n$, the two sets of senders have at least one member in common (for the same reason as in @lem-px-intersect). So $j$ has received at least one proposal of $v$, and by Lemma 1 it cannot have received a proposal of the other value. By step 4, $j$ sets $u = v$.

**Lemma 3: if phase $r$ is locked on $v$, then every process that collects $n - f$ proposals in phase $r$ decides $v$ in that phase.** All the reports of this phase are $v$. From $n > 2f$ it follows that $n - f > n/2$. A process that has collected its reports sees $n - f$ values, all of them $v$ and more than $n/2$ in number, so it proposes $v$. There is no other proposal in this phase. The $n - f$ proposals a process collects are therefore all $v$, and since $n - f \ge f + 1$ (again by $n > 2f$), it decides $v$.

**Agreement.** Suppose process $i$ decides $v$ in phase $r$ and process $j$ decides $v'$ in phase $r'$, and without loss of generality $r \le r'$. If $r = r'$, both decided a value proposed in this phase, and by Lemma 1, $v = v'$. If $r < r'$, then by Lemma 2, phase $r + 1$ is locked on $v$. By Lemma 3, the processes that collect their proposals in that phase all decide $v$. The proposals they receive are all $v$, so by step 4 they all set $u = v$, and phase $r + 2$ is also locked on $v$. Continuing in this way up to phase $r'$, $j$ decides $v$.

**Validity.** If the inputs are not all the same, both 0 and 1 are the input of some process. If all the inputs are $w$, then phase 1 is locked on $w$. Whatever phase a process decides in, it has already collected its proposals in phase 1. By Lemma 3 it decided $w$ in phase 1, and by agreement every value it decides is $w$.
:::

Each thing the proof uses causes trouble when it is removed:

- Deciding requires $f + 1$ proposals of the same value: the count in Lemma 2. Without it, the run of @fig-ld-benor decides two values.
- $n > 2f$: Lemma 3. The paper points out that this condition is necessary for any algorithm that solves consensus, even if processes can toss coins [@aguilera1998correctness, §4].
- Proposing requires more than $n/2$ reports of the same value, each process reports only one value per phase, and messages are not forged: Lemma 1. A Byzantine process can report different values to different processes, and then Lemma 1 no longer holds; see the end of this section.
- A process waits for messages from $n - f$ **distinct** processes: the count in Lemma 2. Suppose one process's proposal could be counted twice. Process 1 at step 8 of @fig-ld-benor would then count its own 0 as two, reach $f + 1$, and decide 0, and this run too would end with two values.

The proof does not use the coins. A coin is used only when a process has received no proposal with $v \ne ?$, and by Lemma 2 this cannot happen in the phase after some process decides. Nor does the proof use the delays or the order of messages, or the fact that no more than $f$ processes crash. However strong the adversary, it cannot break safety; all it can affect is when a decision is made.

**Termination with probability 1.** The termination of consensus requires correct processes to decide in every run (@def-im-consensus). Randomized protocols relax it: for every adversary, the probability that all correct processes decide is 1. The probability comes only from the coins, and the adversary is fixed in advance [@aspnes2003randomized, §4]. Agreement and validity are still required in every run. For these two, "with probability 1" and "in every run" are no different. A violation, if it happens, must happen at some step after finitely many coin tosses, and so it occurs with nonzero probability. For termination the requirement really is weaker: runs that never terminate still exist, but they occur with probability zero [@aspnes2003randomized, §3]. In @ex-ld-benor, as long as the coins of every phase fall so that the adversary can split the processes again, the run continues forever.

Why is the probability 1? Aguilera and Toueg group pairs of adjacent phases into epochs [@aguilera1998correctness, §5]. For each coin toss in an epoch, a "favorable" outcome can be defined from what has happened before it. If every coin toss in an epoch gets its favorable outcome, the epoch is called "lucky". They prove that, whatever the adversary does, if an epoch is lucky, then the second phase of the epoch, or the phase right after it, is locked on some value. Correct processes are never blocked waiting forever, because at least $n - f$ processes are correct and their messages always arrive; by Lemma 3, all correct processes decide in that phase. Each phase has at most $n$ coin tosses, so the probability that an epoch is lucky is at least $2^{-2n}$. The coins of different epochs are independent, so with probability 1 some epoch is lucky sooner or later. From this the paper concludes that the expected number of rounds to termination is $O(2^{2n})$, and the same holds when it is counted in phases.

That this bound is so large is not merely the result of a coarse proof. Aspnes points out that the probability that this protocol terminates in any given phase may be exponentially small as a function of the number of processes, requiring exponentially many phases. This holds whether or not the adversary can see message contents [@aspnes2003randomized, §5.1]. This book constructed an adversary to see this, called **split scheduling**. It reads message contents, lets no process crash, and only arranges the order of delivery. In each phase, whenever it can, it makes sure that among the $n - f$ reports each process collects, neither value appears more than $n/2$ times. Then every process proposes ?, and every process tosses a coin. Suppose that at the start of a phase the less common value is held by $c$ processes. Among the reports a process collects, this value can appear at most $c$ times. The other value, if it is not to appear more than $n/2$ times, can appear at most $\lfloor n/2 \rfloor$ times. So splitting is possible if and only if $c + \lfloor n/2 \rfloor \ge n - f$, that is,

$$
c \ge \lceil n/2 \rceil - f .
$$

When splitting is impossible, $c + \lfloor n/2 \rfloor < n - f$, and among the reports each process collects, the value held by more processes appears at least $\lfloor n/2 \rfloor + 1$ times, more than $n/2$. So all processes propose this value, the $n - f \ge f + 1$ proposals each process collects are all this value, and the phase decides.

When $n$ is odd and $f = (n-1)/2$, the right-hand side is 1: as long as the $n$ coins are not all the same, the next phase can be split again. The probability that all $n$ coins are the same is $2/2^n$. Start from inputs that alternate 0 and 1: the less common value is held by $(n-1)/2$ processes, so phase 1 can be split. The expected number of phases is then $1 + 2^{n-1}$, which for $n = 11$ is 1,025 phases. @fig-ld-rounds compares it with random scheduling, using 60 seeds for each $n$. For $n = 11$, split scheduling takes 1,043 phases on average and random scheduling 11.5. That random scheduling takes fewer phases does not show that hiding message contents makes the protocol faster. What Aspnes says above holds just as well for an adversary that cannot see contents. With $f = 1$, splitting requires the two values to be nearly balanced, and the expectation for $n = 11$ drops to 2.8 phases; the average over 60 seeds is 2.9. Split scheduling uses only ordering and crashes no process, so what it gives is a lower bound on the worst-case expected number of phases, not the worst case itself.

```{figure}
//| figure: ld-rounds
//| label: fig-ld-rounds
//| fig-cap: "The number of phases Ben-Or's protocol needs to decide. The vertical axis is logarithmic, with the same scale in both settings so that they can be compared. Inputs alternate 0 and 1, and no process crashes. Filled dots are split scheduling and open circles random scheduling, 60 seeds for each n; a short thick bar is the mean, and the dashed line is the expectation under split scheduling, 1 + 1/P, where P is the probability that, after the coin tosses of a phase, splitting is no longer possible. Above, switch f between f = (n − 1)/2 and f = 1. Split scheduling is the book's construction, and the numbers come from the book's simulation. The dots of split scheduling are computed phase by phase, and for n ≤ 7 the tests check this computation, case by case, against a simulation of single messages."
```

**Byzantine faults.** A Byzantine process does not follow the protocol and can report different values to different processes. Lemma 1 then no longer holds, and the thresholds must be designed differently. This paragraph follows the summary table of Huang, Pettie, and Zhu [@huang2022byzantine, §1, Table 1]. The table's model is asynchronous and uses no cryptography, and the adversary can choose during the run which processes to control. Ben-Or's 1983 protocol [@benor1983another] tolerates fewer than $n/5$ Byzantine processes, with an expected number of rounds exponential in $n$. When there are only $O(\sqrt{n})$ Byzantine processes, the expected number of rounds is constant. Bracha's 1984 protocol [@bracha1984asynchronous] raises the number tolerated to fewer than $n/3$, and its expected number of rounds is still exponential in $n$. With $f \ge n/3$ the problem is impossible even with randomization. Later in the paper they explain that in these two protocols each process tosses its own independent coin, and the expected number of iterations is at most $2^{\Theta(n)}$. A **shared coin** is a coin of which all correct processes that toss it see the same result. If processes could see the same roughly unbiased shared coin, the expected number of iterations would be constant [@huang2022byzantine, §2.1.2]. The one-third bound is discussed in @sec-bz-bound.

## The weakest failure detector: the eventual leader {#sec-ld-omega}

The third way of @sec-im-escape is to give processes a crash hint that may be wrong. Raft's election timeout can be read this way (the book's reading): a follower that hears nothing from the leader within the timeout treats it as crashed (@sec-rf-election). Record whom each replica suspects at each moment, and the result is a list that changes over time. When the network is slow, the list includes leaders that have not crashed. With no hint at all, a deterministic algorithm cannot reach consensus (@thm-im-flp); with a proposer that is not interrupted, Paxos can (@sec-px-liveness). Between the two, what is the least information about crashes that is needed? Chandra, Hadzilacos, and Toueg give an exact answer [@chandra1996weakest]. This section follows the paper's 1994 Cornell technical report version, and the numbers of theorems and sections are those of that version.

**Model.** The model is written out below as the paper gives it [@chandra1996weakest, §2]. The system has $n$ processes, with a reliable channel between every two of them. A message can be delayed for an arbitrarily long (but finite) time and can be delivered out of order. To simplify the presentation, there is a global clock, which the processes cannot see. Processes only crash, and do not recover after crashing. An algorithm is $n$ deterministic automata, one for each process. A step of a process does three things atomically, that is, without interruption. First it takes from the message buffer one message addressed to it, or nothing. Then it queries its failure detector module and obtains a value. Finally, based on its former state, the message received, and the value obtained, it changes state and sends messages to all processes. In a run, correct processes take infinitely many steps, and every message sent to a correct process is eventually received.

::: {.definition #def-ld-fd title="Failure detector"}
A **failure pattern** $F$ gives, for each time $t$, the set $F(t)$ of processes that have crashed by then; this set never shrinks. A process that never crashes in $F$ is correct; only patterns $F$ with at least one correct process are considered. Each process has a **failure detector module**, whose output to process $i$ at time $t$ is written $H(i, t)$; the function $H$ is called a **failure detector history**. A **failure detector** $D$ specifies, for each failure pattern $F$, a set $D(F)$ of histories, and the history that actually occurs in a run is one of them. An **environment** $\mathcal{E}$ is a set of failure patterns that may occur, for example all the failure patterns in which "at most $f$ processes crash".
:::

The output need not be a list of suspected processes; it can be any information about failures [@chandra1996weakest, §1.3]. The same failure pattern allows several histories, because an implementation of the detector can also use other information, such as when messages arrive [@chandra1996weakest, §2.2].

This section has two failure detectors. The **eventually weak failure detector** $\mathcal{W}$ outputs a set of processes suspected to have crashed, and satisfies two properties:

1. There is a time after which every process that crashes is always suspected by some correct process.
2. There is a time after which some correct process is never suspected by any correct process.

An earlier paper of Chandra and Toueg denotes it $\Diamond\mathcal{W}$ [@chandra1996weakest, §1.1]. The paper stresses that the two properties say only "eventually", and that $\mathcal{W}$ can make an infinite number of mistakes. It can forever add and then remove some correct processes from the list of suspects. Some correct processes may even be erroneously suspected to have crashed by all the other processes throughout the entire run.

The **eventual leader** Ω gives each process the name of one process. The paper says that the process **trusts** the one named, that is, it currently considers that one to be correct. Ω has only one requirement: there is a time after which all the correct processes always trust the same correct process [@chandra1996weakest, §5]. Before that, the output may change at any time, and different processes may trust different processes. The paper refers to it only by this letter, gives it no name, and does not use the word "leader"; this book calls it the eventual leader.

The list of suspects of $\mathcal{W}$ can be obtained from Ω in one line. Each process periodically sets its list of suspects to all processes except the process $\ell$ that it trusts [@chandra1996weakest, §5]. @ex-ld-omega goes through it one moment at a time.

::: {.example .trace #ex-ld-omega title="Transforming Ω into 𝒲"}
Three processes; process 3 crashes at time 2, and the outputs of Ω are constructed for teaching. In the table, each process's state is written as "trusted process / processes suspected as a result", and × means crashed. The last row does not change afterward.

| Time | What happens | Process 1 | Process 2 | Process 3 |
|---|---|---|---|---|
| 1 | All trust process 3 | 3 / 1, 2 | 3 / 1, 2 | 3 / 1, 2 |
| 2 | Process 3 crashes; process 1 still trusts it, and process 2 switches to trusting process 1 | 3 / 1, 2 | 1 / 2, 3 | × |
| 3 | Process 1 switches to trusting process 2; the two correct processes trust different processes | 2 / 1, 3 | 1 / 2, 3 | × |
| 4 and later | Process 2 switches to trusting itself | 2 / 1, 3 | 2 / 1, 3 | × |
:::

From time 4 on, both correct processes trust process 2, and the requirement of Ω holds. Before that, Ω makes two kinds of mistake. At time 2, process 1 trusts a process that has already crashed, and at time 3 the two correct processes trust different processes. From time 4 on, the transformed lists of suspects satisfy both properties of $\mathcal{W}$. The crashed process 3 is suspected by both correct processes, and process 2 is suspected by no correct process. Process 1 is correct yet suspected all along, which $\mathcal{W}$ allows; a process that lists itself among its suspects does not violate either property.

**Weak and strong.** Which of two failure detectors contains more information? The paper compares them by asking whether one can be transformed into the other [@chandra1996weakest, §4]. Suppose a distributed algorithm $T$ uses $D$ to maintain an output variable at each process. Suppose also that in every run in environment $\mathcal{E}$, the histories of these variables are histories that $D'$ allows. Then $T$ is said to transform $D$ into $D'$ in $\mathcal{E}$. In that case $D'$ is **reducible** to $D$, written $D \succeq_{\mathcal{E}} D'$; $D'$ is also said to be weaker than $D$. The one line above from Ω to $\mathcal{W}$ is such a $T$. Whatever can then be done with $D'$ can also be done with $D$. Run $T$ alongside, and whenever the original algorithm would query $D'$, have it read the output variables of $T$ instead. This relation is transitive. Suppose $D^*$ can be used to solve consensus in $\mathcal{E}$. If every $D$ that can be so used satisfies $D \succeq_{\mathcal{E}} D^*$, then $D^*$ is called the **weakest** failure detector that can be used to solve consensus in $\mathcal{E}$. The requirements of consensus are those of @def-im-consensus, with inputs 0 or 1, and a decision must not change once it is made [@chandra1996weakest, §3].

::: {.theorem #thm-ld-cht title="Weakest failure detector theorem (Chandra, Hadzilacos, Toueg)"}
Let the system be as above. The $n$ processes are deterministic automata that communicate over reliable channels, with no upper bound on message delay. Processes only crash, and do not recover. In each step a process receives one message or none, queries its failure detector, and then changes state and sends messages. Let $\mathcal{E}$ be any environment.

1. If a failure detector $D$ can be used to solve consensus in $\mathcal{E}$, then $D \succeq_{\mathcal{E}} \Omega$ (Theorem 2 of the paper).
2. $\Omega \succeq_{\mathcal{E}} \mathcal{W}$ (Theorem 1 of the paper); hence the $D$ of item 1 also satisfies $D \succeq_{\mathcal{E}} \mathcal{W}$ (Corollary 3 of the paper).
3. If every failure pattern in $\mathcal{E}$ has at most $f$ processes crashing, and $n > 2f$, then $\mathcal{W}$ is the weakest failure detector that can be used to solve consensus in $\mathcal{E}$ (Theorem 4 of the paper). If $\mathcal{E}$ contains all the failure patterns with at most $f$ processes crashing, and $n \le 2f$, then every failure detector that can be used to solve consensus is strictly stronger than $\mathcal{W}$.
:::

Item 3 also uses an earlier result of Chandra and Toueg: when at most $f$ processes may crash, $\mathcal{W}$ suffices to solve consensus if and only if $n > 2f$. Section 1.3 of the paper cites this result, and the two sentences of item 3 also come from there [@chandra1996weakest, §1.3]. The theorem directly yields a corollary that the paper does not state separately.

::: {.corollary #cor-ld-omega-w title="When n > 2f, Ω and 𝒲 are equivalent"}
In the environments of item 3 of the theorem, $\Omega \succeq_{\mathcal{E}} \mathcal{W}$ and $\mathcal{W} \succeq_{\mathcal{E}} \Omega$.
:::

::: {.proof}
The first half is item 2 of the theorem. In such an environment $\mathcal{W}$ can be used to solve consensus, and applying item 1 of the theorem with $D = \mathcal{W}$ gives the second half.
:::

So in an asynchronous system with a majority of correct processes, the weakest failure detector that can solve consensus can be called either $\mathcal{W}$ or Ω.

::: {.derivation collapsed=true title="Item 1 of the theorem: the idea of the proof"}
The full proof is in Section 6 of the paper; only the idea is given here. Suppose algorithm $A$ solves consensus using $D$. Each process periodically queries $D$, records "which process saw which value after what" as a directed acyclic graph, and sends the graph to all processes. By merging the graphs it receives, every correct process obtains ever larger finite parts of the same infinite graph [@chandra1996weakest, §6.1]. A path in the graph can be used to simulate a run of $A$. The processes take steps in the order along the path, and see the values that $D$ actually gave. The paper takes $n + 1$ initial configurations; configuration $i$ gives input 1 to processes 1 to $i$ and input 0 to the rest. The simulated runs from each initial configuration form a tree [@chandra1996weakest, §6.2].

By validity, the root of tree 0 is 0-valent, meaning that only 0 can be decided from it. The root of tree $n$ is 1-valent, meaning that only 1 can. So there is a **critical index** $i$, of one of two kinds. In the first, the root of tree $i - 1$ is 0-valent while the root of tree $i$ is 1-valent, and then process $i$ must be correct. In the second, the root of tree $i$ is bivalent, meaning that both 0 and 1 can still be decided. Then a **decision gadget** can be found in tree $i$. From a bivalent configuration, the same process takes two different steps, or takes or does not take some step before another step, and the decision value differs. The process that takes this step must be correct. The paper explains why: if it crashed, no process could figure out whether it had taken the step that determines the decision value, and so no process could decide [@chandra1996weakest, §§6.3–6.4]. Each process runs this extraction again and again on its own finite part, and eventually always picks the same correct process, which is exactly the output of Ω. Critical index and decision gadget are the paper's own terms.
:::

**What the theorem uses.** Items 1 and 2 hold in every environment; $n > 2f$ is used only for item 3. The validity of consensus is used in only one place [@chandra1996weakest, §7.3]. It ensures that the root of tree 0 is 0-valent and the root of tree $n$ is 1-valent, so that a critical index exists. In the theorem's model, algorithms are deterministic automata. The protocol of @sec-ld-benor tosses coins and is outside this model; it terminates with probability 1 without any failure detector, which does not contradict the theorem.

**How to implement Ω.** The paper points out that, by the FLP theorem, a failure detector that can solve consensus cannot be implemented in a completely asynchronous system [@chandra1996weakest, §7.2]. Suppose correct processes have accurate timers, and message delay has an upper bound that is unknown. Then "eventually no correct process is suspected" can be implemented with ever longer timeouts: once the timeout grows beyond the unknown bound, correct processes are no longer suspected. Crashed processes no longer answer and in the end are always suspected. If each process then trusts the lowest-numbered process that it does not suspect, the result is Ω (the book's derivation). The election timeout of @sec-rf-election also suspects by timeout, but it is drawn at random from a fixed interval [@ongaro2014search, §5.2] and is never lengthened. When the bound is unknown, it need not ever exceed the bound.

::: {.case title="When timeouts are shorter than delays, change the timeout, not the algorithm"}
The replicas of Moot (this book's fictional open-source distributed key-value store, see @sec-prologue-case) judge whether another replica has crashed as follows. A replica sends it a message, and suspects it if no answer comes within 1 second. On this basis the replicas then elect a leader in Raft's way (@sec-rf-election); the detection method and the numbers are set for illustration. Suppose the network develops a fault, and every message between replicas takes 2 seconds to arrive, 4 seconds for a round trip. Every replica suspects all the others all the time, a newly elected leader is immediately suspected again, and writes stall. If the delays are bad only for a while and then recover, the requirement of Ω is not violated, and the theorem says nothing about this stall. If the delay stays at 2 seconds, these suspicions do not depend on who has crashed and cannot provide "eventually, the same correct replica is always trusted". These suspicions are all the information Moot has about crashes, and Ω cannot be obtained from them by any transformation. By item 1 of @thm-ld-cht, replacing Raft with another deterministic algorithm will then not solve consensus either (the book's inference). What must change is the detector itself, that is, the timeout: as soon as a late answer appears, lengthen the timeout. Once delays settle below some bound, the timeout sooner or later exceeds the time a round trip takes, and correct replicas are no longer suspected. The other thing to do is to ensure that nothing goes wrong during the stall: a write already acknowledged does not change because the leader changes (@sec-rf-safety).
:::

## Rotation: Mencius {#sec-ld-rotate}

In Multi-Paxos every command passes through the same leader. Mencius, by Mao, Junqueira, and Marzullo, has the servers take turns as leader [@mao2008mencius, §4.2]. The log is a numbered list of positions, each of which holds one command. The positions are assigned in advance to the $n$ servers in turn by number. At each position, the server assigned to it acts as the **coordinator**, and the other servers can propose only no-op there, a command that does nothing. Positions must be committed in order, so with turn-taking alone, requests are committed at the rate of the slowest server [@mao2008mencius, §4.3]. So a server that sees another server propose at a later position proposes no-op at its own earlier unused positions (the paper calls this SKIP). A crashed server cannot send SKIP, so a server that suspects it of having crashed runs full Paxos at its positions on its behalf and takes these positions back. Even so, a server must hear from all other servers before it commits a command, so the whole system still runs at the speed of the slowest server. If one server fails to respond, no other server can make progress until it is suspected [@moraru2013there, §3]. The authors of Mencius also point out that its commit latency is limited by the slowest server [@mao2008mencius, §9]. There is one more cost: Mencius still needs a failure detector, and requires that eventually all faulty servers and only faulty servers are suspected. But it relies on the failure detector only for liveness, that is, for continuing to make progress; mistakes of the detector do not affect safety [@mao2008mencius, §4.1].

## Ordering only the commands that conflict: EPaxos {#sec-ld-epaxos}

EPaxos, by Moraru, Andersen, and Kaminsky, has no designated leader: a client can send a command to any replica, and that replica is the command leader for that command [@moraru2013there, §1, §2.2]. EPaxos relies on the observation that commands that do not interfere with each other need no common order. The paper notes that generic broadcast algorithms and Generalized Paxos made this observation before. Two commands **interfere** if, after some sequence of commands, which of the two is executed first changes the state or the values read [@moraru2013there, §4.1]. In other words, the two do not commute; below they are also said to conflict. Two commands that write different keys do not interfere. The command leader sends the command to the other replicas, together with its dependencies (the commands that interfere with it) and a sequence number used for ordering. The other replicas update these two from their own records and reply. Suppose replies arrive from a fast-path quorum (a set of replicas of the required size), and the dependencies and sequence numbers in them are all the same. Then the command commits after one round trip; this is called the fast path. Otherwise one more round, the Paxos accept phase, follows; this is called the slow path [@moraru2013there, §4.3]. The price is that conflicting commands proposed at the same time may take the slow path. In Figure 1 of the paper, one of the two conflicting commands does [@moraru2013there, Figure 1]. Before execution, commands must also be ordered by their dependencies [@moraru2013there, §4.3]. The idea that only conflicting commands need a common order comes up again in @sec-no-agreement.

## Random priorities: Que Sera Consensus and QuePaxa {#sec-ld-random-priority}

The coins of Ben-Or's protocol change a process's own estimate; another use is to let a coin decide whose proposal is adopted. Que Sera Consensus (QSC), by Ford, Jovanovic, and Syta, does this; it exists only as a preprint on arXiv. Each node uses private randomness to give its own proposal a priority, then picks the proposal with the highest priority among those it receives [@ford2020que, §4.2]. It uses only private coins at each node, and needs no leader election, no view changes (the steps that replace a leader), and no common-coin setup [@ford2020que, §1]. QSC assumes that nodes broadcast synchronously in lock-step, that is, all advance one step at a time together. An asynchronous network offers no such synchrony, and the paper implements it with a threshold logical clock (TLC) [@ford2020que, abstract, §1]. A node ignores real time and enters the next step only when it has received enough messages of the current one. On one TLC implementation (TLCB), with $n \ge 3f$ and at most $f$ nodes crashing, each round commits with probability at least 1/3, so three rounds are expected. Another implementation (TLCF) suffices with $n = 2f + 1$, with probability at least 1/2 per round and two rounds expected [@ford2020que, §1]. The price is that nodes may fail only by crashing cleanly, sending nothing after the crash [@ford2020que, §2.1]. Messages between nodes must also be private and delivered in order, for example over TLS-encrypted TCP connections [@ford2020que, §1]. Privacy serves to hide the priorities: the liveness of QSC depends on the network scheduling message delivery independently of the contents of proposals [@ford2020que, §4.3.2]. The paper also allows assuming directly that the adversary that schedules messages cannot see their contents [@ford2020que, §2.1].

QuePaxa, by Tennage et al., also uses random priorities [@tennage2023quepaxa, §4.1]. Replicas exchange sets of prioritized proposals in three broadcasts, each time waiting only for replies from a majority of replicas. The third broadcast gives each replica a set that the paper calls the universal set, which can be understood as the proposals the replica knows for certain have reached everyone. The paper's theorem is that this abstract QuePaxa terminates with probability 1, in less than two rounds in expectation. The idea of the proof is this: if the unique highest-priority proposal of a round appears in a replica's universal set, that replica decides in that round. The adversary does not know which proposal has the highest priority, so each replica sees it appear in that set with probability at least 1/2 [@tennage2023quepaxa, §4.1]. This rests on an assumption: the adversary that schedules messages cannot see their contents and so does not know the priorities. The paper suggests encrypting communication between replicas with TLS [@tennage2023quepaxa, §3.2]. QuePaxa does not remove the leader; what it removes is the reliance of liveness on timeouts [@tennage2023quepaxa, §3.5]. The first round in each log position is led by a leader, and under normal network conditions it commits after one round trip. Even if the adversary makes the first round fail every time, the later rounds have no leader, and each succeeds with probability at least 1/2. Other proposers do not use timeouts to judge whether the leader has failed. Instead they follow a **hedging** schedule, proposing only if they have waited a while and seen no progress. Simultaneous proposers do not destructively interfere, and the only costs are redundant work and a lower chance that the fast path succeeds. The price is that under asynchrony communication reverts to the worst-case $O(n^2)$ [@tennage2023quepaxa, §5.2], and that only crash faults are considered [@tennage2023quepaxa, §3.1].

## Hiding the collection of replies in a graph, or removing it: DAG protocols, Avalanche, and population protocols {#sec-ld-dag}

The designs so far all have a step that collects replies: some process waits for $n - f$ reports, or for replies from a quorum. The three designs of this section hide this step in a graph, or remove it altogether.

**DAG protocols.** DAG-Rider, by Keidar et al., targets Byzantine faults and takes $n = 3f + 1$ (for where this number comes from, see @sec-bz-bound) [@keidar2021all, §2]. It is built on **reliable broadcast**, so that a process that lies cannot get different messages delivered to different processes. Reliable broadcast guarantees three things [@keidar2021all, §2]. If a correct process delivers the message of some process for round $r$, every other correct process eventually delivers the same message, with probability 1. A correct process delivers at most one message per process per round. A message broadcast by a correct process is eventually delivered by every correct process, with probability 1. In each round, each process uses reliable broadcast to send one vertex, which holds transactions and refers to at least $2f + 1$ vertices of the previous round. In this way the correct processes gradually obtain the same directed acyclic graph (DAG) [@keidar2021all, §4]. Every 4 rounds form a **wave**. When a wave ends, the processes use a shared coin (the paper's "global perfect coin") to elect a process retrospectively. Its vertex in the first round of the wave is taken as the leader of the wave. The leader is committed when at least $2f + 1$ vertices in the fourth round of the wave can reach it by following only such references to the previous round. The vertices before it are then put in order according to the references in the graph. In each wave the probability of committing the leader is at least 2/3, and the analysis also subtracts a negligible probability that comes from the coin described below [@keidar2021all, §5]. According to the paper's abstract, processes locally observe their graphs and totally order all proposals with no extra communication. The coin can be implemented with a public key infrastructure (PKI) and **threshold signatures**, which can be assembled only when a required number of processes each contribute a share. Until enough processes call the coin, its result is indistinguishable from a random value, except with negligible probability [@keidar2021all, §2]. So protocols of this kind are not without a leader: each wave has one, only it is chosen after the fact. Danezis et al. extended DAG-Rider, on top of their Narwhal, into a practical system called Tusk, and describe it as a zero-message overhead asynchronous consensus protocol [@danezis2022narwhal, abstract, §1].

### Three-state approximate majority {#sec-ld-aae}

Population protocols push local interaction to the extreme [@angluin2008simple, §2]. $n$ **agents** are each in one of finitely many states. At each step, an ordered pair is drawn uniformly at random from all ordered pairs of agents. The first is called the **initiator** and the second the **responder**, and both change state according to a fixed table. The paper counts $n$ steps as one unit of parallel time, because on average each agent initiates one meeting per unit of time. No agent collects votes; an agent sees only the state of the agent it meets. The three-state **approximate majority** protocol of Angluin, Aspnes, and Eisenstat uses three states to reach agreement between two values x and y [@angluin2008simple, §3].

::: {.algorithm #alg-ld-aae title="Three-state approximate majority"}
Each agent's state is x, y, or **blank**. At the start, the agents may not all be blank. At each step, two distinct agents are drawn uniformly at random, an initiator $i$ and a responder $j$; only $j$ may change state.

1. $i$ is x or y, and $j$ is blank: $j$ takes the value of $i$.
2. $i$ is x and $j$ is y, or $i$ is y and $j$ is x: $j$ becomes blank.
3. In every other case, that is, when the two are the same or $i$ is blank: nothing changes.
:::

The paper writes the blank state as b. In this book b is a proposal number, so the state is written out as "blank", and as "–" in the table below and in the figure. Once all agents are x or all are y, nothing changes any more. From a state that is not all blank, the all-blank state can never be reached: when only one agent is not blank, no meeting can turn it blank. The paper also thinks of the process as two competing epidemics, x's and y's, with the ability to reverse each other's progress.

::: {.example .trace #ex-ld-aae title="Five agents: the minority y is eliminated"}
Agents 1 to 3 hold x, and agents 4 and 5 hold y. The order of meetings is constructed for teaching. "1 → 4" means that 1 initiates and 4 responds; "–" is blank.

| No. | Meeting | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| 0 | Start | x | x | x | y | y |
| 1 | 1 → 4: x meets y, and 4 becomes blank | x | x | x | – | y |
| 2 | 5 → 2: y meets x, and 2 becomes blank | x | – | x | – | y |
| 3 | 3 → 2: x meets blank, and 2 becomes x | x | x | x | – | y |
| 4 | 1 → 5: x meets y, and 5 becomes blank | x | x | x | – | – |
| 5 | 2 → 4: 4 becomes x | x | x | x | x | – |
| 6 | 3 → 5: 5 becomes x, and all are x | x | x | x | x | x |
:::

Meeting 2 shows that y can also turn an x blank. The two values cancel each other out, and the blanks are then absorbed by whichever side meets them. The majority side meets blanks more often, so it is more often the side that pulls the whole group over.

```{figure}
//| figure: ld-sample
//| label: fig-ld-sample
//| fig-cap: "Three-state approximate majority and Slush, operated by the reader. The agents are arranged in a circle: blue is x, orange is y, and a dashed circle is blank; the arrow is the last meeting. The cell of the transition table just used has a magenta frame; the lines show how many agents are in each state as the meetings go on, with x solid, y dashed, and blank dotted. The initial view is after the six meetings of @ex-ld-aae. Click one agent as the initiator and then another as the responder to carry out a meeting; or choose the initiator and the responder with the two number sliders and press \"Step by the numbers above\". \"One random step\" and \"n random steps\" use uniformly random pairs, and \"Undo\" and \"Clear\" go back. Under \"Start\", 12 or 24 agents can be chosen. With \"Protocol\" set to Slush, click an agent, or choose it with the number slider and press the button: it queries k other agents at random, and if at least s of them have the same color, it switches to that color; here k can only be 3 or 5, smaller than in the simulation in the text. The random numbers are determined by the meetings so far, so the same button in the same state gives the same result."
```

::: {.theorem #thm-ld-aae title="Convergence of the three-state protocol (Angluin, Aspnes, Eisenstat)"}
Suppose that at each step the initiator and the responder are drawn uniformly at random from all ordered pairs of the $n$ agents, independently of the past, and that the agents change state according to @alg-ld-aae. (1) From any state that is not all blank, all x or all y is reached within $O(n \log n)$ steps with high probability. (2) If at the start the majority exceeds the minority by $\omega(\sqrt{n} \log n)$, that is, by a margin that grows faster with $n$ than $\sqrt{n} \log n$, then with high probability the value reached is that of the majority.
:::

These are Theorems 1 and 2 of the paper [@angluin2008simple, §§4–5]. Theorem 1 gives explicit constants, which also show what "with high probability" means. For any fixed $a > 0$ (the paper writes $c$) and sufficiently large $n$, the probability that the number of steps exceeds $(6769 + 6773a)\, n \log n + 2552\, n$ is at most $5n^{-a}$. The authors warn that these constants are in many cases gross overestimates. They simulated two challenging families of initial configurations, and the expected number of steps seems to be less than $4n \log n$ [@angluin2008simple, §4].

The book's simulation agrees with this. With $n = 1000$ and 500 each of x and y, 400 runs took 20,703 steps on average to reach all x or all y. That is about 20.7 units of parallel time, or $3.0\, n \ln n$. The paper does not say what base its logarithm has; with base $e$ or base 2 this number is below $4n \log n$. @tbl-ld-aae gives the number of runs that end all x for different initial margins. Theorem 2 says only what margin is sufficient when $n$ is large. Every margin in the table is smaller than $\sqrt{n} \log n$ (for $n = 1000$, about 218 with base $e$ and about 315 with base 2). The table is only the result of this simulation at one $n$.

::: {.table #tbl-ld-aae title="1,000 agents: runs that end all x, by how many more x than y there are at the start (1,000 runs per column, the book's simulation)"}
| x exceeds y by | 0 | 30 | 100 |
|---|---|---|---|
| Runs that end all x | 488 | 814 | 998 |
:::

There are two costs. First, the result is approximate: when the margin is small, the value of the minority may take over the whole population, which is exactly what the name "approximate majority" means. Second, both guarantees depend on meetings being uniformly random. If an adversary chose who meets whom, it could keep the protocol from ever converging. For example, start from x, y, blank, blank. Let x meet a blank and then let y meet an x, and the state is back where it started; repeat this forever (the book's example). In Ben-Or's protocol the processes toss coins, and an adversary arranges the messages. Here what is random is who meets whom, and there is no adversary.

**Avalanche.** The Avalanche family of protocols, by Team Rocket et al., exists only as a preprint on arXiv; it has nodes sample actively [@teamrocket2019scalable, §3.1]. The simplest, Slush, tolerates only crash faults. The value of each node is represented by a color. A node samples $k$ nodes uniformly at random from the network and asks for their colors. If at least $s$ of the answers have the same color ($s > \lfloor k/2 \rfloor$; the paper writes α), it switches to that color. After repeating this for some number of rounds, it decides its current color. The later Snowflake and Snowball add counters to cope with Byzantine nodes. Their safety is probabilistic and allows error with a very small probability $\varepsilon$. To guarantee liveness the protocols are synchronous. Message delays are assumed to follow an exponential distribution, and the adversary cannot schedule communication between correct nodes [@teamrocket2019scalable, §2]. In @fig-ld-sample, set the protocol to Slush to operate it. The book's simulation takes 100 nodes, starting with 55 x and 45 y, picks a random node to query at each step, and runs each setting 200 times. The simulation sets no limit on the number of rounds and keeps sampling until all 100 nodes have the same color. The numbers of runs that end all x are 155 with $k = 5$, $s = 3$; 186 with $k = 5$, $s = 4$; and 197 with $k = 10$, $s = 8$.

## Limits: no leader does not mean no price {#sec-ld-limits}

@tbl-ld-designs summarizes what each design of this chapter uses in place of a long-lived leader, and what it pays.

::: {.table #tbl-ld-designs title="Ways to replace a long-lived leader, and their costs"}
| Design | What takes the leader's place | Cost or additional assumptions |
|---|---|---|
| Multi-Paxos, Raft (@sec-log) | For comparison: a long-lived leader chosen by timeouts | Timeouts are estimates about the network; the system stalls while the leader changes |
| Ben-Or (@sec-ld-benor) | A private coin at each process | Termination holds only with probability 1, and the expected number of phases can be exponential in $n$ |
| Mencius (@sec-ld-rotate) | Servers take turns as coordinator | A commit waits for every server to respond and is limited by the slowest server; a failure detector is still needed |
| EPaxos (@sec-ld-epaxos) | Each command is led by the replica that receives it | Conflicting commands proposed at the same time may take the slow path, and execution must first order commands by their dependencies; liveness as in Paxos, by timeouts |
| QSC, QuePaxa (@sec-ld-random-priority) | Random priorities (in QuePaxa the first round is still led by a leader) | Termination only with probability 1; the adversary cannot see contents; under asynchrony QuePaxa's communication is $O(n^2)$ |
| DAG-Rider, Tusk (@sec-ld-dag) | A wave leader chosen after the fact by a shared coin | DAG-Rider terminates only with probability 1 and needs reliable broadcast; the coin needs a setup such as threshold signatures |
| Three-state protocol (@sec-ld-aae), Slush (@sec-ld-dag) | Random meetings or random sampling | The result is approximate, or safety is probabilistic; depends on random scheduling |
:::

Putting @thm-ld-cht beside this table, the question for each design is whether it lies inside or outside the theorem's model (this division is the book's reading). The theorem's model has three assumptions that matter. Algorithms are deterministic. Message delay has no upper bound, and the order of messages can be arbitrary. Consensus requires termination in every run [@chandra1996weakest, §3]. What the theorem says is that, in this model, every failure detector that can be used to solve consensus contains at least as much information as Ω. The theorem does not say that an algorithm must have a leader, or that some process must do the work of coordination for a long time. What Ω requires is only that correct processes eventually trust the same correct process; before that its output can be wrong in any way. How an algorithm uses this information is not the theorem's concern. The paper mentions an algorithm, by Chandra and Toueg, that solves consensus with $\mathcal{W}$. It has the processes take turns as coordinator, and consensus is reached as soon as a correct coordinator is reached and no process suspects it while it is coordinating [@chandra1996weakest, §1.1].

Multi-Paxos, Raft, Mencius, and EPaxos make progress through timeouts or failure detectors, and there are no coins in their protocol steps. The randomness of Raft lies only in the length of its timeouts, which this book counts on the side of the detector. Their timing assumptions also lie in the timeouts, and are likewise counted on the side of the detector (the book's reading). Treat the timeouts as a failure detector, and consider only the case in which crashed processes do not recover. Then, as long as this detector lets them solve consensus, item 1 of the theorem applies. The information about crashes that they use can always be transformed into Ω (the book's inference). Mencius itself also allows servers to recover after crashing, and that part is already outside the theorem's model [@mao2008mencius, §4.1]. EPaxos has no designated leader, but the paper says that its liveness is the same as that of Paxos. Suppose fewer than half the replicas are faulty, and messages eventually go through before recipients time out. Then commands are eventually committed by every non-faulty replica; the paper notes that this holds with high probability [@moraru2013there, §4.2].

Ben-Or's protocol, QSC, QuePaxa, and DAG-Rider are all asynchronous protocols [@aguilera1998correctness, §2; @ford2020que, §1; @tennage2023quepaxa, abstract; @keidar2021all, abstract], and as far as timing goes they are the same as the theorem's model. They are outside the model because they make progress through randomness and terminate only with probability 1; Tusk also relies on a random coin and is likewise outside. The three-state protocol and Slush make progress through random meetings or random sampling, and their guarantees also hold only with high probability or in a probabilistic sense. The three-state protocol further assumes that meetings are uniformly random, whereas the theorem allows any order; Slush assumes a synchronous network for liveness [@teamrocket2019scalable, §2]. So they are not in the model either. QuePaxa keeps a leader for speed (the fast path of the first round), and DAG-Rider for ordering (the leader of each wave). Neither is there because the theorem requires it.

::: {.keyidea}
Every failure detector with which a deterministic algorithm can solve consensus contains the information of Ω. This is a statement about solvability: it does not require a long-lived leader, and it does not concern protocols that toss coins.
:::

The models of this chapter leave three things uncovered. First, most results of this chapter assume that processes only crash; for processes that lie, see @sec-byzantine. The exceptions are the Byzantine version of Ben-Or's protocol, the DAG protocols, and Snowflake and Snowball. Second, the costs in the table are the costs of the mechanisms as each paper gives them; this book did not measure their performance in a common environment. Third, a leader in a protocol has no interests of its own and can be replaced at any time; a leader in an organization is different, see @sec-power.

This chapter has asked only whether a decision can be made, not whether the value decided is a good one; that is the question of @sec-validity.

## Further reading {#sec-ld-reading .unnumbered}

- @aguilera1998correctness is only 7 pages long and gives a complete proof of Ben-Or's protocol for crash faults with $n > 2f$, including the termination part that this chapter only outlines.
- @aspnes2003randomized is a survey of randomized consensus; it covers the strengths of adversaries, what termination with probability 1 means, and how shared coins shorten the expected number of rounds.
- Section 1.2 of @chandra1996weakest uses two examples to show why "weakest" needs a precise definition and can be read first; Section 6 is the proof.
- Section 3 of @moraru2013there compares how Multi-Paxos, Mencius, and other protocols use leaders, and can be read alongside @tbl-ld-designs.
- The protocol and the intuitive explanation in Section 3 of @angluin2008simple take less than a page; Section 7 discusses the case in which Byzantine agents are mixed in.

## Exercises {#sec-ld-exercises .unnumbered}

::: {.exercise #exr-ld-same title="All inputs equal"}
In @alg-ld-benor, suppose all processes have input $v$ and at most $f$ processes crash. Can the adversary make some correct process decide only after phase 1?

::: solution
No. Phase 1 is locked on $v$. By Lemma 3, every process that collects $n - f$ proposals in phase 1 decides $v$ in phase 1. A correct process can always collect them, because at least $n - f$ processes are correct and their reports and proposals always arrive. The adversary can only delay these messages, not change their contents.
:::
:::

::: {.exercise #exr-ld-split title="Five processes under split scheduling"}
Let $n = 5$, and take $f = 2$ and $f = 1$ in turn. After the processes have tossed their coins, what is the probability that split scheduling can no longer split? Starting from the inputs 0, 1, 0, 1, 0, how many phases are expected before a decision?

::: solution
Use $c \ge \lceil n/2 \rceil - f$. With $f = 2$ this requires $c \ge 1$, so splitting is impossible only when all 5 coins are the same, with probability $2/32 = 1/16$, and $1 + 16 = 17$ phases are expected. With $f = 1$ it requires $c \ge 2$, that is, the number of 1s among the 5 coins is 2 or 3, with probability $20/32$. So the probability that splitting is impossible is $12/32 = 3/8$, and $1 + 8/3 = 11/3$ phases, about 3.7, are expected. Among the initial inputs the less common value is held by 2 processes, so phase 1 can be split in both cases. The more crashes are tolerated, the fewer reports each process waits for, and the easier it is for the adversary to split.
:::
:::

::: {.exercise #exr-ld-aae title="How many meetings until all agents hold the minority's value"}
Go back to the five agents at the start of @ex-ld-aae: three x and two y. What is the least number of meetings after which all are y? After which all are x?

::: solution
A meeting changes only one agent, the responder, and moves it only one place along the order x, blank, y. When y meets x, it can only turn the x blank, not directly into y. For all to become y, each of the three x needs two meetings, so at least 6 are needed; for example, agent 4 initiates meetings with 1, 1, 2, 2, 3, and 3. For all to become x, each of the two y needs two meetings, so at least 4. @ex-ld-aae uses 6; the two extra meetings are agent 2 being turned blank by a y and then turned back by an x.
:::
:::
