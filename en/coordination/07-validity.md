---
status: done
synopsis: "A consensus protocol guarantees that a decision, once made, is not overturned. It does not guarantee a good decision. It can also ensure that the decision passes a check set by the application, comes with some probability from a process that has not failed, or lies near the inputs of such processes. Each guarantee has a provable limit; the rest must be defined outside the protocol."
brief:
  question:
    - "A protocol can make all correct processes decide the same value and never change it. Can it guarantee that this value is a good one?"
  ideas:
    - "Validity says which values may be decided. Its common form covers only the case where all correct processes have the same input. When the inputs differ, a faulty process's value can be decided (@sec-vd-weak)."
    - "The application can supply a check, and only values that pass it can be decided. This keeps out values that break the rules, but not legal values proposed by faulty processes (@sec-vd-external)."
    - "The decided value can also be required to come from a correct process with a certain probability. When messages can be arbitrarily late, it is known exactly how low the probability of deciding a made-up value can be kept (@sec-vd-false)."
    - "When inputs are numbers, the decided value can be required to lie within the range of the correct inputs or near their median. The price is that the processes' results only come close to one another, or that an error in position remains (@sec-vd-approx)."
  evidence:
    - "**Theorem:** In an asynchronous network of n = 3f + 1 processes with k ≤ f of them faulty, the probability of deciding a made-up value can be kept to at most k/(n − f). No protocol achieves this everywhere and does better somewhere (@sec-vd-false)."
    - "**Theorem:** When messages arrive on time in rounds and n ≥ 3f + 1, every round of approximate agreement keeps the values of the correct processes within their former range. Until some process halts, the gap between the largest and the smallest at least halves in every round (@sec-vd-approx)."
    - "**Theorem:** With up to f faulty processes, no deterministic algorithm, one that tosses no coins, can guarantee a decided value strictly within about f/2 positions of the median of the correct inputs (@sec-vd-approx)."
  open:
    - "**Limit:** These conditions only compare the decided value with the inputs or with a check. Which to choose when people want different things, and which input is right, are left to the next two parts (@sec-vd-outside)."
sources:
  - "Cachin, Kursawe, Petzold, Shoup 2001"
  - "Abraham, Malkhi, Spiegelman 2019"
  - "Goren, Moses, Spiegelman 2021"
  - "Dolev, Lynch, Pinter, Stark, Weihl 1986"
  - "Stolz, Wattenhofer 2016"
  - "Melnyk, Wattenhofer 2018"
---
# Agreement does not mean a good decision: validity conditions and decision quality {#sec-validity}

The replicas of Moot, this book's fictional open-source distributed key-value store (@sec-prologue-case), agree on every write and then execute it. Suppose the decided write is itself wrong, for example forged by a compromised replica. The protocol still has every replica execute it. Protocols such as Paxos, Raft, and PBFT guarantee two things. Correct processes, meaning those that have not failed, decide the same value, and a decision does not change once it is made. Paxos achieves the second through quorum intersection (@sec-px-safety). PBFT achieves it even when some processes behave arbitrarily or maliciously (@sec-bz-pbft). About which value is decided, these protocols require very little. @sec-px-limits points out that in Paxos the order in which messages arrive settles the decision, whatever the value is.

In the definition of consensus, the condition that says which values may be decided is called validity (@def-im-consensus). This chapter asks how far validity can be strengthened and what the strengthening costs. There are three approaches. The first lets the application check the value itself. The second limits the probability of deciding a faulty process's value. The third applies when inputs are numbers, and limits how far the decided value lies from the correct inputs. Each condition is defined as in its source, with its assumptions about the network and the faults. Each also comes with a run that satisfies it and yet decides a value no one would call good.

This is the last chapter of @sec-part-coordination. @sec-vd-outside puts these conditions together and explains which parts of "good" are left outside the protocol. It is also the only place in this part that compares the concepts of protocols with those of organizations.

## What validity conditions guarantee {#sec-vd-weak}

The validity of @def-im-consensus requires the decided value to be the input of some process. When processes only crash, every process's input is a real input, and this condition rules out values that come from nowhere. When processes may be Byzantine, that is, may behave in any way at all (@sec-byzantine), a faulty process can claim any value as its input. "The input of some process" then rules out almost nothing.

Suppose every process has an input and Byzantine faults may occur. The most common form of validity then makes a requirement only when the inputs of the correct processes are all the same [@stolz2016byzantine, §1]. Abraham, Malkhi, and Spiegelman, following Dolev and Strong, call it weak validity [@abraham2019asymptotically, §1, Definition 1]. This chapter cites the first arXiv version of their paper; see @sec-vd-quality.

::: {.definition #def-vd-weak title="Weak validity"}
If all correct processes have input $v$, then every correct process that decides decides $v$.
:::

The paper speaks of honest parties. This is what this literature calls correct processes. This chapter writes "correct" throughout, but keeps the paper's noun "party", which simply means a process. Cachin et al. use the same form in their definition of binary Byzantine agreement [@cachin2001secure, §2.2, Definition 2]. Abraham et al. go on to point out that when the inputs of the correct processes differ, this condition requires nothing. A protocol may return a default value $\bot$ indicating that no agreement was reached, or it may agree on a value proposed by a corrupted process [@abraham2019asymptotically, §1].

Stolz and Wattenhofer give an example [@stolz2016byzantine, §1]. Four altimeters on an airplane report 995, 1002, 1004, and 5000 meters. The paper says that even though the correct altitude is roughly 1000 meters, existing algorithms for Byzantine agreement might choose 5000. Suppose the one reporting 5000 is the faulty one. The other three correct inputs all differ, so weak validity makes no requirement of this run, and deciding 5000 does not violate it.

A stronger form requires the decided value to be the input of some **correct** process; this chapter calls it strong validity. Melnyk and Wattenhofer call it Correct-Input validity [@melnyk2018byzantine, §III].

::: {.definition #def-vd-strong title="Strong validity"}
The decided value is the input of some correct process.
:::

Strong validity implies weak validity: when the correct processes all have input $v$, $v$ is the only input of a correct process. But sometimes it cannot be achieved. Melnyk and Wattenhofer say that when inputs can take many values and all processes have different inputs, this condition cannot be satisfied. The reason is that a Byzantine process that follows the protocol using its own input cannot be told apart from a correct one [@melnyk2018byzantine, §III]. Change the altimeter readings to 995, 1002, 1004, and 1010, and let one of the meters be faulty but follow the protocol as usual. Suppose the protocol decides one of the readings, and compare two cases. In one, the meter that reported this reading is the faulty one. In the other, that meter is correct and another one is faulty. The correct processes see exactly the same run in both cases, so they decide the same value, and in the first case strong validity is violated.

When there are only finitely many possible inputs, strong validity can be achieved, at the cost of more processes. Stolz and Wattenhofer report two results [@stolz2016byzantine, §2, §3]. One was proved by Neiger. When inputs come from a finite set $D$ and $f$ faults must be tolerated, the number of processes $n$ must be at least $|D| \cdot f$ (the paper writes $|D| \cdot t$). The other is by Fitzi and Garay. When inputs are real numbers, such validity cannot be achieved. When inputs come from a finite set, the number of faults that can be tolerated decreases linearly with the size of the set.

Strong validity still looks only at whom a value comes from. A write passed on by a correct replica may itself violate the application's rules. Weak validity allows the values of faulty processes, and strong validity cannot be achieved when inputs are diverse. Each condition in the sections that follow constrains the decided value from one side, and none of them requires strong validity. @sec-vd-external checks the value itself. @sec-vd-quality and @sec-vd-false look at the probability that the value comes from a correct process. @sec-vd-approx looks at where the value lies when inputs are numbers.

## External validity: a check given by the application {#sec-vd-external}

Atomic broadcast delivers the same messages to all processes in the same order. When Cachin, Kursawe, Petzold, and Shoup designed an agreement protocol for it that is multi-valued, not limited to two possible inputs, they introduced **external validity**. They say that earlier protocols for multi-valued agreement could decide on illegal values, and that external validity corrects this drawback [@cachin2001secure, §1].

**Model.** The network is asynchronous: there is no upper bound on how long a message takes. The adversary is a polynomial-time Turing machine that schedules and delivers all messages and controls $f$ parties (the paper writes $t$). With its computing steps limited in this way, it cannot break the cryptography in use. Which parties it controls must be decided independently of how the run proceeds, which the paper calls a static adversary. Before the run, a trusted dealer distributes keys to the parties [@cachin2001secure, §2.1.1]. Their multi-valued protocol uses two components. One is a binary validated Byzantine agreement protocol. The other is a consistent broadcast, which ensures that correct processes never receive different contents from the same sender. The protocol works when $n > 3f$ [@cachin2001secure, §4.3, Theorem 8].

::: {.definition #def-vd-external title="External validity (Cachin et al.)"}
The application that uses the agreement protocol supplies a predicate $Q$, a check whose result is true or false. All processes know it and can compute it in polynomial time. Each process proposes a value $v$ together with validation data $\pi$. Except with negligible probability:

- **External validity**: whatever value $v$ a correct process decides, the $\pi$ that comes with it satisfies $Q(v, \pi)$.
- **Integrity**: if all processes follow the protocol, and some process decides $v$ validated by $\pi$, then some process proposed $v$ validated by $\pi$.
:::

These are the two conditions of Definition 6 of the paper that constrain the decided value; the other three are agreement, liveness, and efficiency [@cachin2001secure, §4.1]. The validation data is typically a digital signature that all processes can verify. When the predicate is always true, external validity rules out nothing, and even a protocol that always decides one fixed value satisfies it. Integrity serves to rule out such trivial protocols.

External validity hands the question of which values are acceptable to the application. The protocol only has to make the correct processes decide the same one among the acceptable values. The paper goes on to say that the correct processes may propose all different values. The decided value may also have been proposed by a corrupted process, as long as the correct processes can verify its validation data during the protocol [@cachin2001secure, §4.1]. They describe external validity as a weaker condition, which relaxes the standard validity condition [@cachin2001secure, §4]. Even if the correct processes all start with 0, they may still decide 1 if they obtain the validation data for 1 during the protocol [@cachin2001secure, §2.2].

Goren, Moses, and Spiegelman, on the other hand, say that neither of external validity and weak validity implies the other [@goren2021probabilistic, §5]. (This chapter cites the full arXiv version of their paper; see @sec-vd-false.) With external validity a protocol never decides $\bot$, so every slot of state machine replication can reach a meaningful decision. But even if the inputs of the correct processes were all the same beforehand, they may agree on a value proposed by a faulty process. Suppose that of four processes the three correct ones all propose $v_1$ and the faulty one proposes $v_2$, both satisfying $Q$. Deciding $v_2$ satisfies external validity and violates weak validity. Suppose instead that the three correct processes propose different values. Weak validity then requires nothing, and deciding $\bot$ satisfies it. It does not satisfy external validity, because $\bot$ is not a value that satisfies $Q$. Calling external validity weaker looks at the first kind of run; saying that neither implies the other also counts the second kind (the book's explanation).

::: {.case title="The predicate stops forged writes, but not the choice among legal ones"}
The situation below is set for illustration. Suppose that Moot, following the box at the end of @sec-bz-pbft, has moved to four replicas to guard against one Byzantine replica. Each log position runs one instance of the agreement protocol, and each replica proposes a client write it has received. The application has two rules. Every write must carry the signature of a client entitled to write the key, and keys such as quotas cannot be set to a negative number. Suppose there is only weak validity, and the four replicas propose different writes. The protocol may then decide `quota/team-a = -5`, which the compromised replica made up and which carries no client's signature. Write the two rules as a predicate $Q$: the signature is valid, the signer is entitled to write the key, and the quota is not negative. External validity guarantees that such a write is never decided. The replicas need not check signatures and quotas again before they execute a decided write. $Q$ cannot stop two things. A write signed with a client's key after the key has been stolen carries a valid signature; this is a question of what a predicate can express. And the compromised replica can propose whichever legal write it likes, say one from a particular client. That write then has a chance of being decided, which is the question of @sec-vd-quality.
:::

## Quality: the probability that the decided value comes from a correct process {#sec-vd-quality}

External validity does not rule out that the decided value comes from a faulty process. Beyond external validity, Abraham, Malkhi, and Spiegelman therefore explicitly require **quality**, meant to capture whether the decided value is "fair". They note that the protocol of Cachin et al. already satisfies it [@abraham2019asymptotically, §2.2]. The account below follows the first arXiv version, with its section and definition numbers; the title of that version differs from that of the conference version.

**Model.** The network is asynchronous, and messages are delivered by the adversary: it can see all messages and decides when to deliver which one. Messages are authenticated, so a receiver knows who sent them. The adversary controls at most $f < n/3$ parties and can choose whom to control at any time during the run, which the paper calls an adaptive adversary. A party, once corrupted, stays faulty. Before the run, a trusted dealer generates the initial states of the parties, and the adversary cannot obtain the state of a correct party at any time during the run. The number of computational steps of the adversary is bounded by a polynomial in a security parameter, so it cannot break the cryptography [@abraham2019asymptotically, §2]. The protocol is built on the random oracle model, which treats the hash function in use as a truly random function [@abraham2019asymptotically, §1]. The dealer also gives each party the private functions needed for two tools [@abraham2019asymptotically, §2.1]. One is a threshold signature, which only enough parties together can produce. The other is a threshold coin, which only enough parties together can toss, and whose outcome nobody can guess beforehand. The shared coin below (see @sec-ld-benor) is tossed in this way.

::: {.definition #def-vd-quality title="Quality (Abraham, Malkhi, and Spiegelman)"}
Except with negligible probability, the probability that the decided value was proposed by a correct party is at least 1/2.
:::

Together with external validity, agreement, termination, and efficiency, this condition makes up Definition 4 of the paper [@abraham2019asymptotically, §2.2]. The name of the definition contains the words "chain quality", but the quality here is not the same thing as @def-bz-quality. Chain quality counts the share of honest blocks among any $\ell$ consecutive blocks of a chain, which is a property of many decisions taken together. The quality here is the probability of a single decision. Take a sequence of instances, each run on its own and each with probability at least 1/2. On average, at least half of them decide a value proposed by a correct party (the book's inference).

**How the protocol achieves it.** The protocol proceeds in views, each of which is one attempt. In each view, all parties broadcast their values at the same time and wait until $2f + 1$ broadcasts have completed. They then use the shared coin to choose a leader uniformly at random. If the chosen leader's broadcast has completed, its value can be decided. Otherwise the parties adopt a value according to the rules and move to the next view [@abraham2019asymptotically, §3.3.1]. The paper says that the probability of choosing a completed broadcast is greater than 2/3, so the expected number of views is less than 3/2. In the paper's words, the leader is elected in hindsight [@abraham2019asymptotically, §1]. The coin is tossed only after the broadcasts have completed. When the adversary decides whose broadcast to let complete first, it does not yet know whom the coin will choose (this last point is the book's explanation). The first arXiv version contains no proof of quality. The next section gives the calculation of the probability, which comes from the appendix of Goren et al.

What does quality allow? By definition, the probability that a legal value proposed by a faulty process is decided can be as high as 1/2. Take the legal write that the compromised replica proposes in the Moot of @sec-vd-external. Quality guarantees only that at each position it is decided with probability no more than one half. Nor is a value from a correct process necessarily good: a write passed on by a correct replica may be wrong to begin with. Quality looks only at whom the value comes from.

## The probability of deciding a bogus value {#sec-vd-false}

Can the 1/2 that quality requires be raised? Goren, Moses, and Spiegelman say that Abraham et al. claim in their paper that no algorithm provides a stronger quality guarantee in the worst case, but provide no proof. The claim is very intuitive, they say. But it is not obvious how to prove it without a tool such as probabilistic indistinguishability (introduced below) [@goren2021probabilistic, §5]. The main text of the first arXiv version of Abraham et al. does not contain this sentence. What Goren et al. limit is the probability of deciding a bogus value [@goren2021probabilistic, §6]. A bogus value, in this section, is a value that no party has as its input, so only a faulty party can have proposed it. Their bound varies with the actual number of faults [@goren2021probabilistic, §5.1]. It is tight: some algorithm achieves it, and no algorithm improves it across the board, in a sense made precise after the theorem. The section and theorem numbers below are those of the full version of the paper on arXiv.

**Model.** The network is asynchronous; every message is eventually delivered exactly once, in an order the adversary arranges [@goren2021probabilistic, §3]. The adversary is computationally bounded and controls at most $f$ of the $n$ parties, with $n = 3f + 1$ (the paper writes $f$ as $t$). Let $k \le f$ be the number of parties actually corrupted (the paper writes $f$). Precisely, it is the largest number of corrupted parties in any run once the adversary has fixed a strategy. Let $V_{\mathrm{in}}$ be the multiset of the inputs of all parties, that is, a set in which the same value can occur several times. It includes the inputs of corrupted parties. Adversaries are weak or strong: a weak one does not observe the local states of correct parties, and a strong one does. They are also static or adaptive. A static one knows the inputs of the parties but must determine which parties to corrupt at the start of the run. An adaptive one may corrupt parties at any time during the run [@goren2021probabilistic, §5.1]. In the theorem below, the item saying that no algorithm can do better assumes only a weak and static adversary. The item saying that some algorithm succeeds holds against a strong and adaptive one. Let $\mathrm{mult}(v)$ be the number of times $v$ occurs in $V_{\mathrm{in}}$.

::: {.definition #def-vd-qv title="Qualitative Validity (Goren, Moses, and Spiegelman)"}
If $\max_v \mathrm{mult}(v) - k \ge 2f + 1$, then the correct processes that decide all decide values in $V_{\mathrm{in}}$. Otherwise, the probability that they decide a value in $V_{\mathrm{in}}$ is at least
$$1 - \frac{k}{n - f}.$$
:::

The paper calls this condition Qualitative Validity [@goren2021probabilistic, §5.1]. The premise of the first clause says that some value is the input of at least $2f + 1$ correct processes even after the $k$ that corrupted parties might hold are removed. The paper points out three things. Without faults ($k = 0$) only a value among the inputs can be decided. The protocol never decides a predefined $\bot$. And the bound on the probability depends on the number of faults that actually occur. By the formula above, the probability of deciding a bogus value is at most $k/(n - f)$, proportional to $k$.

::: {.theorem #thm-vd-qv title="Qualitative Validity is the strongest validity achievable"}
The network is asynchronous, $n = 3f + 1$, and the adversary is computationally bounded.

1. Even against a weak and static adversary, no algorithm that satisfies agreement and terminates with probability 1 satisfies a validity condition strictly stronger than Qualitative Validity.
2. There is an algorithm that satisfies agreement, terminates with probability 1, and satisfies Qualitative Validity against a strong and adaptive adversary.
:::

These are Theorems 4 and 5 of the paper [@goren2021probabilistic, §5.2]. "Strictly stronger" has a precise meaning. The condition must satisfy both clauses of Qualitative Validity for all $k \le f$ and all $V_{\mathrm{in}}$. In addition, it must do better somewhere. For some $k$ and some $V_{\mathrm{in}}$ that does not meet the premise of the first clause, the probability of deciding a value in $V_{\mathrm{in}}$ must be strictly greater than $1 - k/(n - f)$, whatever the adversary does. So "tight" means that improving the bound in one case requires loosening it in another.

Some numbers (the book's calculation): with $n = 4$ and $f = 1$, the bound for $k = 1$ is 2/3; with $n = 7$ and $f = 2$, it is 4/5 for $k = 1$ and 3/5 for $k = 2$. In general, for $k = f$ the bound is $(f + 1)/(2f + 1)$, which is greater than 1/2 and tends to 1/2 as $f$ grows. The 1/2 in the definition of Abraham et al. is the limit of this bound for large $f$; as shown below, their protocol in fact achieves this bound. When there are fewer actual faults than $f$, Qualitative Validity requires more.

**Tools of the proof.** Proofs that something is impossible for algorithms without coin tosses often use indistinguishability. If a correct process sees the same local states in two runs, it acts the same in both; the proof of @sec-im-flp works this way. With randomized algorithms this reasoning fails. Two runs that are indistinguishable to a process up to some time do not guarantee that its next step is the same. Nor does a single run give any probability at all. Goren et al. first fix the adversary's strategy. The only uncertainty left then comes from coin tosses. All the possible runs form a tree with probabilities, which the paper calls an ensemble [@goren2021probabilistic, §4.1]. What a process sees of an ensemble is a tree of its own local states, its local ensemble (for process $i$, the paper says $i$-local ensemble). If two ensembles give process $i$ the same local ensemble, they are called **probabilistically indistinguishable** to $i$; every action of $i$ then occurs with the same probability in both [@goren2021probabilistic, §4.2, Definition 1, Lemma 2].

::: {.derivation collapsed=true title="Theorem 4: the idea of the proof"}
This follows Section 5.2 of the paper. Take some $k$ and some $V_{\mathrm{in}}$ that does not meet the premise of the first clause. Suppose an algorithm then decides a value in the inputs with probability greater than $1 - k/(n - f)$. Lemma 3 of the paper says that $V_{\mathrm{in}}$ then contains a sub-multiset $M$ of $n - f - k$ values in which no value occurs more than $f$ times.

In the first ensemble, the adversary arranges things as follows. Besides the processes holding $M$, there are $f$ further processes (the set $T$) whose messages are delayed until the processes holding $M$ have all decided. The adversary also corrupts $k$ processes (the set $F$), which pretend to be correct processes whose input is a value $v_F$ that is not in $V_{\mathrm{in}}$. In the second ensemble, the processes in $F$ really are correct, with input $v_F$. The corrupted processes are those of $T$, which send no messages. The two ensembles are probabilistically indistinguishable to the processes holding $M$. In the second, these processes decide with probability 1, and by Lemma 2 they do so in the first as well.

In the first ensemble, one of two cases must hold. In one, some value $u$ in $M$ is decided with probability greater than its fair share $\mathrm{mult}(u, M)/(n - f)$. In the other, some value that is neither in $M$ nor $v_F$ is decided with positive probability. The reason is as follows. Recall that $v_F$ is not in $V_{\mathrm{in}}$. If neither case held, the probability of deciding a value in $V_{\mathrm{in}}$ would be at most the sum of the fair shares of the values in $M$. That sum is $|M|/(n - f) = 1 - k/(n - f)$, which contradicts the assumption. Take the first case, and let $P_u$ be the processes in $M$ with input $u$, at most $f$ of them. Construct a third ensemble. The processes in $F$ are correct with input $v_F$, and the other processes that had input $u$ use other values instead. The adversary corrupts only $P_u$, which pretend that their input is $u$, so that $u$ is no longer the real input of any process. The other processes of $M$ see the same as in the first ensemble, and $u$ is still decided with probability greater than $|P_u|/(n - f)$. This violates the bound for $|P_u|$ corrupted processes. In the second case, construct an ensemble with no faults at all, in which that value is decided with positive probability. It is no process's input, so this violates the requirement for $k = 0$. Both cases lead to a contradiction.
:::

The algorithm for item 2 of the theorem joins two existing protocols [@goren2021probabilistic, §5.2 and Appendix C]. It first runs the protocol of Mostéfaoui and Raynal, which Goren et al. call RM; the description here follows their Appendix C. RM satisfies weak validity and decides only values among the inputs or $\bot$, which the paper calls non-intrusion. The paper says that a slight modification of its proof of weak validity yields the first clause of Qualitative Validity. If RM decides something other than $\bot$, that decision is adopted. Otherwise the parties pass their inputs to the protocol of Abraham et al. and adopt its decision. The first half never decides a bogus value, so a bogus value can come only from the second half. The composition tolerates $f < n/3$, with a constant expected number of rounds and $O(n^2)$ communication. What mainly has to be proved is that the second half satisfies the second clause. Lemma 7 in Appendix C of the paper does this by refining the 1/2 of the previous section.

::: {.derivation collapsed=true title="The protocol of Abraham et al. decides a bogus value with probability at most k/(n − f)"}
Suppose $a_r$ broadcasts complete in view $r$; by the protocol, $a_r \ge n - f$. For an upper bound, assume that the broadcasts of the $k$ corrupted parties complete in every view, and that once one of them is chosen, its value is decided. Until a faulty process's broadcast is chosen for the first time, the correct parties broadcast only values proposed by correct processes. So a bogus value can come only from that choice. The leader is chosen uniformly at random among the $n$ parties. With probability $k/n$ a faulty process is chosen. With probability $(n - a_r)/n$ an incomplete broadcast is chosen, and the next view begins. With $a = \min_r a_r$, the probability of deciding a bogus value is
$$P \le \frac{k}{n}\sum_{r=1}^{\infty}\Bigl(\frac{n - a}{n}\Bigr)^{r-1} = \frac{k}{n}\cdot\frac{n}{a} = \frac{k}{a} \le \frac{k}{n - f}.$$
:::

Qualitative Validity also allows bad decisions; it only bounds their probability. With $n = 4$ and $k = 1$, a protocol that satisfies it may still decide a bogus value with probability one third. By @thm-vd-qv, a protocol that satisfies Qualitative Validity cannot guarantee a lower probability in this case against every adversary.

@tbl-vd-conditions puts the conditions of this chapter so far side by side. The column "Bad decisions allowed" lists runs that satisfy the condition and yet no one would call good. Strong validity implies weak validity; neither of weak validity and external validity implies the other. Goren et al. say that Qualitative Validity promises progress and is stronger than each of the two [@goren2021probabilistic, §5, §6]. In Appendix D they prove that it is strictly stronger than weak validity. About external validity, what they say is that Qualitative Validity likewise never decides $\bot$ and so promises progress. Qualitative Validity itself carries no application predicate (the book's explanation). The costs of the conditions are not in the table. Strong validity cannot be achieved when the inputs all differ, and when inputs come from a finite set $D$ it requires $n \ge |D| \cdot f$ (as reported by Stolz and Wattenhofer). The bound of Qualitative Validity cannot be improved (@thm-vd-qv).

::: {.table #tbl-vd-conditions title="Validity conditions"}
| Condition | Source and model | Requirement | Bad decisions allowed |
|---|---|---|---|
| Validity (@def-im-consensus) | Crash faults | The decided value is the input of some process | With Byzantine processes, any value a faulty process claims |
| Weak validity (@def-vd-weak) | As written by Abraham et al.; common to many papers | When the inputs of the correct processes are all $v$, decide $v$ | When inputs differ, deciding $\bot$ or a faulty process's value, such as the altimeter's 5000 |
| Strong validity (@def-vd-strong) | As written by Melnyk and Wattenhofer | The decided value is the input of some correct process | The input of a correct process is itself wrong, such as a write passed on by a correct replica that violates the application's rules |
| External validity (@def-vd-external) | Cachin et al.; asynchrony, static adversary, $n > 3f$ | The decided value satisfies the application's predicate | A legal value proposed by a faulty process, even when the inputs of the correct processes are all the same |
| Quality (@def-vd-quality) | Abraham et al.; asynchrony, adaptive adversary, $f < n/3$ | It comes from a correct process with probability at least 1/2 | Deciding a faulty process's value with probability up to 1/2 |
| Qualitative Validity (@def-vd-qv) | Goren et al.; asynchrony, $n = 3f + 1$ | A value among the inputs is decided with probability at least $1 - k/(n - f)$ | Deciding a bogus value with probability up to $k/(n - f)$ |
:::

## When inputs are numbers: approximate agreement, the median, and intervals {#sec-vd-approx}

Altimeters, clocks, and sensors give numbers. Numbers can be compared, and the distances between them measured, so validity can be stated more finely. Instead of asking whom the decided value comes from, it asks how far the value lies from the correct inputs. Of the conditions in this section, the approximate agreement of Dolev et al. came first. They say that it can be used, for example, for clock synchronization and for stabilizing the input from sensors [@dolev1986reaching, §1].

**Model.** The system is synchronous: processes run in rounds, and in each round every process sends messages to all processes (including itself). Communication is reliable, and the receiver of a message can identify its sender [@dolev1986reaching, §3]. At most $f$ of the $n$ processes are faulty (the paper writes $t$), and the behavior of faulty processes is completely arbitrary [@dolev1986reaching, §1]. They can send any values, send different values to different processes, or send nothing. Each process has a real number as its input, and $\varepsilon > 0$ is given in advance.

::: {.definition #def-vd-approx title="Approximate agreement (Dolev et al.)"}
Every correct process eventually halts and outputs a value:

- **Agreement**: the outputs of any two correct processes differ by at most $\varepsilon$.
- **Validity**: the output of every correct process is no less than the smallest input of the correct processes and no greater than the largest.
:::

This is the definition in Section 3 of the paper [@dolev1986reaching, §3]. When the correct processes all have the same input, validity requires the output to be that value, the same as weak validity. The paper points out that under synchrony exact agreement is also possible. One first runs $n$ executions of a Byzantine Generals algorithm, so that the correct processes obtain the same set of values, and then computes the result with the same function. But the approximate agreement algorithm is simpler, and extends to asynchronous networks, where exact agreement is impossible.

**Notation.** The diameter $\delta(V)$ of a multiset $V$ is its largest value minus its smallest. The multiset $\mathrm{reduce}^f(V)$ is what remains of $V$ after its $f$ smallest and $f$ largest values are removed. To obtain $\mathrm{select}_f(V)$, sort $V$ in increasing order and take the smallest value and every $f$th value after it. These are the values in positions 1, $f + 1$, $2f + 1$, and so on [@dolev1986reaching, §2]. Out of $n - 2f$ values, $\mathrm{select}_f$ takes $c$,
$$c = \Bigl\lfloor \frac{n - 2f - 1}{f} \Bigr\rfloor + 1 .$$

::: {.algorithm #alg-vd-approx title="Synchronous approximate agreement (Dolev et al.)"}
$n \ge 3f + 1$. Each correct process starts with its input as its current value.

**Algorithm $S_0$.** In each round:

1. Send the current value to all processes, including itself.
2. Collect the values sent to it in this round, one per process; if no value arrives from some process, pick an arbitrary default value to stand for that process. The multiset $V$ obtained in this way has exactly $n$ values.
3. The new current value is the mean of $\mathrm{select}_f(\mathrm{reduce}^f(V))$.

**Algorithm $S$.** $S_0$ with a halting rule added. In round 1, a process computes from the $V$ it received the total number of rounds it will run, $\lceil \log_c(\delta(V)/\varepsilon) \rceil$ (round 1 included). When it reaches that round, it outputs its current value and halts. From then on its value carries a halting tag, and the processes that receive it use this value to stand for it in every later round.
:::

These are Algorithms $S_0$ and $S$ of the paper [@dolev1986reaching, §3]. With $f = 1$, $\mathrm{select}_1$ keeps all the values, and step 3 simply removes the smallest and the largest value and averages the rest. With $f \ge 2$, the remaining values are not averaged directly. The paper says that a correct process receives at most $f$ values from faulty processes, so $f$ values are removed at each end. The values received by two correct processes differ in at most $f$ places, so taking every $f$th value suffices for convergence [@dolev1986reaching, §3]. An earlier version used a different function, and the present one was adopted only after a lower bound on the rate of convergence had been found [@dolev1986reaching, §5]. An example (the book's calculation): $n = 7$, $f = 2$, $c = 2$, and the five correct processes hold 0, 0, 0, 1, 1, so the diameter is 1. The Byzantine processes send two $-1$s to one correct process and two 7s to another. After the ends are removed, the first has 0, 0, 0 left and the second 0, 1, 1. Averaging directly gives 0 and 2/3; taking the smallest and the largest and averaging them gives 0 and 1/2.

The example below is constructed for illustration: $n = 4$, $f = 1$, $c = 2$, $\varepsilon = 1$. Processes 1, 2, and 3 are correct, with inputs 10, 12, and 18; process 4 is Byzantine. In every round it sends $-1000$ to the correct process with the smallest current value and $1000$ to the other two. This keeps the three values as far apart as possible. All three processes compute that they will run 10 rounds (see after the table). No process halts in the three rounds shown, so Algorithm $S$ is the same as $S_0$ here.

::: {.example .trace #ex-vd-approx title="One Byzantine process, three rounds"}
| Round | Process 1: received, ends removed, mean | Processes 2 and 3: likewise | Three values | Diameter |
|---|---|---|---|---|
| 0 | Input 10 | Inputs 12, 18 | 10, 12, 18 | 8 |
| 1 | −1000, 10, 12, 18 → 10, 12 → 11 | 10, 12, 18, 1000 → 12, 18 → 15 | 11, 15, 15 | 4 |
| 2 | −1000, 11, 15, 15 → 11, 15 → 13 | 11, 15, 15, 1000 → 15, 15 → 15 | 13, 15, 15 | 2 |
| 3 | −1000, 13, 15, 15 → 13, 15 → 14 | 13, 15, 15, 1000 → 15, 15 → 15 | 14, 15, 15 | 1 |
:::

In every round the diameter is exactly halved, which is just the bound of the theorem below. However extreme the Byzantine process's values, they pull no correct process out of [10, 18]. What it can do is cause delay. In round 1, the $V$ received by process 1 has diameter 1018, and the one received by processes 2 and 3 has diameter 990. So all three compute that they will run 10 rounds. Had it sent values between 10 and 18, the diameter of $V$ would have been 8, requiring only 3 rounds. In the example the diameter is indeed already 1 after 3 rounds. In its closing section, the paper says that what faulty processes do in round 1 can make the range of values the correct processes receive arbitrarily large. The time to convergence can then be arbitrarily long. The paper adds that some ideas of another paper, it appears, can also be used to improve round 1 and remove this possibility [@dolev1986reaching, §7].

::: {.theorem #thm-vd-approx title="One round of approximate agreement"}
Synchrony, reliable communication, senders identifiable by receivers, at most $f$ faulty processes, and $n \ge 3f + 1$. Let $U$ be the multiset of the values of the correct processes at the start of some round, and $U'$ the multiset at its end.

1. In every round of Algorithm $S$, every value in $U'$ lies between the smallest and the largest value of $U$.
2. In every round of Algorithm $S_0$, moreover, $\delta(U') \le \delta(U)/c$, where $c \ge 2$.

Hence Algorithm $S$ satisfies the agreement and the validity of approximate agreement.
:::

These are Lemma 6 (for $S_0$), Lemma 7 (for $S$), and Theorem 1 of the paper [@dolev1986reaching, §3]; $c \ge 2$ follows from $n \ge 3f + 1$. A round of Algorithm $S$ in which no process has halted yet is a round of $S_0$. Once some process has halted, the paper guarantees only that the range of the correct processes' values is never increased, and can no longer guarantee that it decreases [@dolev1986reaching, §3].

::: {.proof}
**Validity, for general $f$.** In the $V$ that a correct process receives, the values from correct processes are the values of $U$. The rest, at most $f$ of them, come from faulty processes, including the default values that stand in for missing messages. Values smaller than $\min U$ can come only from faulty processes, so there are at most $f$ of them. They are all removed when the $f$ smallest values are removed. If some values of correct processes are among those removed, what remains is still no less than $\min U$. Likewise, the remaining values are all no greater than $\max U$. So every value of $\mathrm{reduce}^f(V)$ lies in $[\min U, \max U]$, and so does the mean of any part of it. This is the argument of Lemmas 3 and 4 of the paper [@dolev1986reaching, §2]. A process that has halted no longer changes its value, which also lies in this range. Continuing round by round, the outputs all lie within the range of the inputs of the correct processes.

**Contraction, Algorithm $S_0$, $f = 1$.** When no process is faulty, the correct processes receive the same $V$, and their new values are the same. Suppose one process is faulty. The other $n - 1$ processes are correct and hold $z_1 \le z_2 \le \cdots \le z_{n-1}$ at the start of the round, and the faulty process sends $w_i$ to correct process $i$. After $i$ removes the smallest and the largest value: if $w_i \le z_1$, what remains is $z_1, \dots, z_{n-2}$; if $w_i \ge z_{n-1}$, it is $z_2, \dots, z_{n-1}$; otherwise it is $z_2, \dots, z_{n-2}$ and $w_i$. The three cases can be written as one. What remains is the $n - 3$ values $z_2, \dots, z_{n-2}$ plus one value $y_i$, which is $w_i$ moved to the nearest point of $[z_1, z_{n-1}]$. Since $\mathrm{select}_1$ keeps everything, the new value of $i$ is
$$\frac{z_2 + \cdots + z_{n-2} + y_i}{n - 2} .$$
The new values of two correct processes $i$ and $i'$ differ by $(y_i - y_{i'})/(n - 2)$. Both $y_i$ and $y_{i'}$ lie in $[z_1, z_{n-1}]$, so the difference is at most $\delta(U)/(n - 2)$, and with $f = 1$, $c = n - 2$. So, as far as contraction goes, this is the worst the faulty process can do. It sends some correct processes numbers no greater than $z_1$, and the others numbers no less than $z_{n-1}$. The diameter then shrinks to exactly $1/(n - 2)$ of what it was. How far away the numbers are affects only the number of rounds computed in round 1.

**Contraction, Algorithm $S_0$, general $f$.** Lemma 5 of the paper compares the multisets $V$ and $W$ received by two correct processes. The two differ in at most $f$ values. Sort $\mathrm{select}_f(\mathrm{reduce}^f(V))$ and $\mathrm{select}_f(\mathrm{reduce}^f(W))$ each in increasing order; each has $c$ values. The lemma proves by counting that the two sequences interleave. That is, the value at each position of one is no greater than the value at the next position of the other. So when the difference of the two means is canceled term by term, what remains is at most the difference between a largest and a smallest value, divided by $c$. This is no more than $\delta(U)/c$ [@dolev1986reaching, §2.2].

**Agreement, Algorithm $S$.** The $V$ received in round 1 contains all the inputs of the correct processes. The number of rounds computed from it is therefore enough to shrink the diameter of the correct inputs to within $\varepsilon$. The process that computed the fewest rounds halts first. Before it halts, every round is a round of $S_0$, in which the diameter shrinks to at most $1/c$ of what it was. So when this process halts, the diameter is already at most $\varepsilon$. The values of later rounds all stay within the range at that time (item 1, Lemma 7 of the paper). So the outputs of the processes that halt later are also within $\varepsilon$.
:::

Item 2 is about $S_0$ only: in $S$, once a process has halted, the diameter can indeed stop shrinking. The run below is constructed for illustration: $n = 4$, $f = 1$, $\varepsilon = 1$, and the inputs of the correct processes are 0, 0, 2. In round 1, the Byzantine process sends 0 to process 1 and 5 to processes 2 and 3. The $V$ that process 1 receives has diameter 2, so it computes that it will run only 1 round, and halts with 0. Processes 2 and 3 receive diameter 5, compute 3 rounds, and both get the new value 1. In round 2, the other processes use process 1's 0, which carries the halting tag, to stand for it. The Byzantine process sends $-100$ to process 2 and 5 to process 3. Process 2 receives 0, 1, 1, $-100$, which leaves 0, 1 once the ends are removed, and its new value is 0.5. Process 3 receives 0, 1, 1, 5, which leaves 1, 1, and its new value is 1. The three values go from 0, 1, 1 to 0, 0.5, 1: the diameter stays at 1 instead of halving. Agreement is not affected. When process 1 halted, the diameter was already at most $\varepsilon$, and later values all stay within [0, 1]; after round 3 they are 0, 0.25, 0.75.

Each assumption the proof uses, and what happens without it:

- **Removing $f$ values at each end**: the validity argument. Averaging all four values directly, round 1 of the example already gives −240, 260, 260, outside [10, 18], and from then on the diameter stays at 500.
- **Senders identifiable by receivers**: the validity argument counts on "at most $f$ values come from faulty processes". If a Byzantine process could send values in the name of correct processes, there could be more than $f$ wrong values. Removing $f$ at each end would then not be enough.
- **The halting tag**: the agreement argument requires the value of a halted process to keep representing it in later rounds. Without the tag, the other processes could only fill in a default value for it. With $f = 1$, one halted correct process plus one Byzantine process would then make two wrong values.
- **$\mathrm{select}_f$ when $f \ge 2$**: contraction in the general case rests on it and on Lemma 5 of the paper. Averaging $\mathrm{reduce}^f(V)$ directly, in the example above with $n = 7$ and $f = 2$, shrinks the diameter only to 2/3.
- **$n \ge 3f + 1$**: this gives $c \ge 2$. With $n = 3$ and $f = 1$, $c = 1$, and the diameter may never shrink (@exr-vd-three). The paper says that under synchrony $3f + 1$ processes are necessary for approximate agreement, with the proof in another paper [@dolev1986reaching, §7].
- **Synchrony**: in every round all $n$ values can be gathered, with default values filling the gaps. Under asynchrony a process can only wait for $n - f$ values. The paper's asynchronous algorithm needs $n \ge 5f + 1$, and its function, after removing $f$ values at each end, takes every $2f$th value [@dolev1986reaching, §4, Theorem 2]. The paper says that this number of processes is not optimal. With a more complicated algorithm that converges more slowly, it seems that it can be lowered to $3f + 1$ [@dolev1986reaching, §7].

The proof uses no signatures and no upper or lower bound on the values, and it does not require a Byzantine process to send the same value to every process.

The paper also proves that no round can contract faster. Consider algorithms that in each round broadcast once and then apply a cautious function to the values received. A function is cautious if its result lies within the range of the correct values as long as no more than $f$ values are wrong. Among such algorithms, looking at one round alone, shrinking to $1/c$ is already the fastest [@dolev1986reaching, §5.1, Theorem 3]. The paper also explains that faulty processes may not be able to cause the worst case in every round. So this result does not rule out functions of another kind, which contract faster and faster as the rounds go on [@dolev1986reaching, §5].

```{figure}
//| figure: vd-approx
//| label: fig-vd-approx
//| fig-cap: "Algorithm S0 of @alg-vd-approx, without the halting rule, round by round, with n = 4 and f = 1. Each row is a round: black dots are the values of the three correct processes, the light bar is their range, and the crosses are the two values the Byzantine process sends in that round; a value beyond the axis is drawn at its end and labeled with its number. A value of a correct process beyond the axis is drawn as an open circle; the two dashed lines mark the range of the inputs. The initial view is round 3 of @ex-vd-approx. You can drag the three inputs, and the values the Byzantine process sends to the process with the smallest value and to the other two. The buttons above step forward or back one round at a time; under \"Each round\" you can change the rule to averaging all four values. S0 has no halting rule, and none of the values in the figure has been output yet."
```

Set the two Byzantine values in @fig-vd-approx to the same number, and the correct processes receive the same set of values and are identical after one round. Now pull the value sent to the process with the smallest value below 10, and the value sent to the other two above 18. However far they are pulled, the values in every round are the same as in @ex-vd-approx. The validity of approximate agreement also allows bad decisions. If the Byzantine process sends $-1000$ to every process in every round, all three processes hold 11 after one round, right next to the smallest correct input. If that 10 came from a sensor that reads low but otherwise works normally, the result has been pulled over to its side.

::: {.case title="Agreeing on a baseline for timeouts"}
The numbers below are set for illustration. The Moot at the end of @sec-ld-omega adjusts its timeouts by round-trip times. Suppose four replicas must agree on a common baseline, and one of them may be Byzantine. The round-trip times measured by the three correct replicas are 10, 12, and 18 milliseconds. Suppose further that during the agreement the replicas can exchange reports in rounds, each of a fixed, sufficiently conservative length that does not depend on the baseline being agreed on. This is the synchronous model of @alg-vd-approx. It is a different assumption from that of the box in @sec-ld-omega, where the bound on delay is not known in advance. Whatever the Byzantine replica reports, the baseline each correct replica obtains then lies between 10 and 18 milliseconds, and the baselines differ by at most $\varepsilon$. If it reports $\pm 1000$ milliseconds, $\varepsilon = 1$ millisecond takes 10 rounds; the more outlandish its reports, the more rounds, growing with the logarithm of the diameter. If the replicas averaged the four reports directly, that replica could report 1000 milliseconds to all of them, and the baseline would become 260 milliseconds. Under this assumption, Moot can use the agreed result directly as the baseline for its timeouts, without a separate check to filter out abnormal reports. If reports cannot be exchanged in rounds, each replica can only wait for $n - f$ reports. With the asynchronous algorithm of Dolev et al., tolerating one Byzantine replica takes six replicas. The paper says that with a more complicated algorithm that converges more slowly, four seem to suffice; this chapter does not cover that algorithm.
:::

**Median validity.** The validity of approximate agreement allows any value within the range of the correct inputs. Stolz and Wattenhofer require the decided value to be close to the median of the correct inputs, and also require exact agreement [@stolz2016byzantine, §1, §2]. Their model is synchronous as well: the network is reliable, and the links are isolated from each other. Byzantine processes can send different messages to different processes. The adversary is adaptive, controls at most $f$ processes (the paper writes $t$), and actually controls $k \le f$ (the paper writes $f$) [@stolz2016byzantine, §3]. Let the inputs of the correct processes in increasing order be $g_1 \le \cdots \le g_{n-k}$, and let $h = \lceil (n - k)/2 \rceil$. Then $g_h$ is their median, the smaller of the two middle values when their number is even.

::: {.definition #def-vd-median title="Median validity (Stolz and Wattenhofer)"}
The decided value $x$ satisfies $g_{h-f} \le x \le g_{h+f}$.
:::

The paper numbers from 0, and in this chapter's letters it writes $G[\lceil (n-k)/2 \rceil - 1 \mp f]$; here the numbering starts from 1 [@stolz2016byzantine, §3, Definition 1]. With no faults and no fault tolerance required, only the median itself qualifies. With $n = 3f + 1$ and $k = f$, the whole range of the correct inputs qualifies, which in the altimeter example is [995, 1004]. The decided value need not be the input of any correct process. Their Jack algorithm is deterministic, reaches agreement within $O(f + 1)$ rounds, and satisfies median validity. It requires $n \ge 3f + 1$, and this condition is necessary [@stolz2016byzantine, §1 and §4.2, Theorem 4].

::: {.theorem #thm-vd-median title="How close to the median"}
Synchrony, $n \ge 3f + 1$, and the notation above.

1. No deterministic algorithm can guarantee, for all inputs and every set of Byzantine processes, that the decided value $x$ satisfies $g_{h - \lfloor f/2 \rfloor} < x < g_{h + \lceil f/2 \rceil}$.
2. If interactive consistency is first used to give every correct process the same $n$ values, and their median is then taken, the decided value satisfies $g_{h - 1 - \lfloor f/2 \rfloor} \le x \le g_{h + 1 + \lceil f/2 \rceil}$.
:::

These are Theorems 13 and 14 of the paper, again renumbered to start from 1 [@stolz2016byzantine, §5]. In the proof of item 1, the Byzantine processes only choose their inputs and then follow the protocol. Take $n = 7$ and $f = k = 2$. In one run the correct inputs are 1 to 5, and the inputs of the Byzantine processes are 6 and 7. In another the correct inputs are 3 to 7, and the inputs of the Byzantine processes are 1 and 2. Every process sees exactly the same thing in the two runs, so a deterministic algorithm decides the same value in both. With $h = 3$, the first run requires $2 < x < 4$ and the second $4 < x < 6$, and no value satisfies both. The two closed intervals meet only at 4, and 4 is exactly the median of the seven values. The proof of item 2 says that $f$ Byzantine processes can move the median by at most $\lceil f/2 \rceil$ positions. A footnote of the paper points out that two values, one smaller and one larger than the median, do not move it. By this proof the range is in fact narrower: $g_{h - \lceil f/2 \rceil} \le x \le g_{h + \lceil f/2 \rceil}$ (worked out by this book from the proof, taking the smaller median). With $n = 7$ and $f = 2$, this is $g_2$ to $g_4$, which is what @fig-vd-median shows; the range the theorem states is $g_1$ to $g_5$. From this the paper concludes that the Jack algorithm is a 2-approximation with respect to the index distance. That is, it is at most twice as many positions from the median as the optimum. Interactive consistency can get closer. But the authors say that they know of no algorithm that achieves it efficiently for real-valued inputs, and the algorithm they cite uses messages of exponential size.

**Interval validity.** Melnyk and Wattenhofer generalize the target from the median to the $j$th smallest correct input [@melnyk2018byzantine, §III]. Their model is synchronous with $f < n/3$. The adversary decides what the Byzantine processes send after it knows all the messages the correct processes send in that round, which is the rushing of @sec-bz-quality. Suppose there are exactly $f$ Byzantine processes, and the inputs of the correct processes in increasing order are $s_1 \le \cdots \le s_{n-f}$.

::: {.definition #def-vd-interval title="Interval validity (Melnyk and Wattenhofer)"}
For a given $j$, the decided value $x$ satisfies $s_{j - \lceil f/2 \rceil} \le x \le s_{j + \lfloor f/2 \rfloor}$.
:::

This is Definition 1 of the paper [@melnyk2018byzantine, §III]. For $j$ between $\lceil f/2 \rceil + 1$ and $n - \lfloor 3f/2 \rfloor$, no deterministic algorithm can get closer than $\lceil f/2 \rceil$ positions. For $j$ outside this range, any deterministic algorithm may be forced to deviate by more than $\lceil f/2 \rceil$ positions, but by at most $f$ [@melnyk2018byzantine, §IV, Theorems 1, 2]. Their algorithm builds on the King algorithm of Berman et al., an algorithm for Byzantine agreement. It satisfies interval validity, finishes within $O(f + 1)$ rounds, uses $O((f + 1)n^2)$ messages, and has optimal error [@melnyk2018byzantine, §V, Theorems 3, 4]. They also point out that finding the $j$th smallest value with interactive consistency is optimal as well. But this needs either an exponential number of messages or, with the King algorithm, $O(n^4)$ messages [@melnyk2018byzantine, §VI].

```{figure}
//| figure: vd-median
//| label: fig-vd-median
//| fig-cap: "With n = 7 and f = 2, every correct process obtains the same seven values: five correct inputs (black dots) and the values of the two Byzantine processes (crosses); a Byzantine value beyond the axis is drawn at its end and labeled with its number, and two values at the same end are merged into one cross. The three rows below give the values produced by three rules for combining them. The first is the median of the seven values. The second is the value of the function of one round of approximate agreement: remove 2 at each end, then average the smallest and the largest of the remaining three. The third is the mean of the seven values. The dashed lines mark the range of the correct inputs, which with n = 3f + 1 and k = f is also the range median validity allows. The solid line is interval validity around the third smallest input. In the initial view the two Byzantine values are 150 and 200. You can drag these two values, or use the buttons to put both lowest, both highest, or one low and one high; above, a more skewed set of correct inputs can be chosen."
```

In @fig-vd-median, the median stays within [20, 40] wherever the two Byzantine values are placed. The value of one round of approximate agreement always stays within the range of the correct inputs. The mean can be pushed out of that range: in the initial view it is 71.4, whereas no correct input exceeds 50. Now take the more skewed inputs 10, 20, 30, 40, 90. The value of one round of approximate agreement is then 60, within the range but not within the [20, 40] of interval validity.

Median validity and interval validity also allow bad decisions. They look only at the correct inputs, not at whether those inputs are right. Suppose the three correct altimeters had the same wrong calibration and all reported around 1100 meters. The decided value would satisfy both conditions, and the altitude would still be off by 100 meters. Which input is close to the true altitude is a question for @sec-part-truth.

## Limits: "good" lies outside the protocol {#sec-vd-outside}

Putting the conditions of this chapter together, what a protocol can guarantee is this. The correct processes decide the same value, or values within $\varepsilon$ of one another, and a decision is not overturned. Beyond that, the decided value stands in some relation to the inputs or to a check given in advance. There are three such relations. The value satisfies the application's predicate; it comes from a correct process with a certain probability; or it lies, as a number, within some range of the correct inputs. Each relation has a proved limit. Strong validity cannot be achieved when inputs are diverse (@sec-vd-weak). Take an asynchronous network with $n = 3f + 1$ and a computationally bounded adversary. Consider a protocol that satisfies agreement, terminates with probability 1, and satisfies Qualitative Validity in every case. Take any case where the premise of the first clause fails. The protocol cannot guarantee a probability of deciding a bogus value lower than $k/(n - f)$, even against a weak and static adversary (@thm-vd-qv). A deterministic algorithm cannot guarantee an error from the median smaller than about $f/2$ positions (@thm-vd-median).

::: {.keyidea}
A protocol can guarantee that the decided value is not overturned, and that it stands in some provable relation to the inputs or to a check given in advance. Which input ought to be chosen, and which input is right, are not part of these conditions.
:::

All these conditions take the inputs of the correct processes as given, and the model stops there. They cannot answer two questions. First, when correct processes propose different values, each of them legal, which should be chosen? In a protocol this is settled by the order of messages, by coins, or by the leader, whatever the values are (@sec-px-limits). If the inputs are outcomes that the participants each want, this becomes the question of how to combine different preferences into one decision, the subject of @sec-part-preference. Second, which input is right? Median validity can bring the decided value near the middle of the correct inputs. But the correct inputs may all be wrong together, like the altimeters at the end of @sec-vd-approx. When the inputs are judgments about a fact, how to make a group's decision more likely to be right is the subject of @sec-part-truth. The model of this chapter also assumes that the number of faults has an upper bound and that faults are independent of one another. Neither need hold in an open network or among replicas that run the same code (@sec-bz-motive).

The bound of @sec-vd-false says how low, in an asynchronous network, the guaranteed probability of deciding a bogus value can be. Is there a corresponding bound in human organizations? For example, how low can one hold the probability that a committee's decision comes from a proposal of an untrustworthy member? As of December 2026, this book has found no such formalization, and the epilogue lists it as one of the open problems (@sec-epilogue-open).

This section is also the comparison section of @sec-part-coordination. @tbl-vd-analogies places several concepts of this part beside the closest concepts in organizations. Every row is only an analogy, and the last column says where it fails.

::: {.table #tbl-vd-analogies title="Concepts of this part and the closest concepts in organizations"}
| Concept in the protocols | Closest concept in organizations (an analogy) | Where the analogy fails |
|---|---|---|
| Agreement and irreversibility (@def-im-consensus, @sec-px-safety) | An institution gives the outside world only one decision, and does not change it once announced | A protocol rules out two decisions mathematically as long as the number of faults stays within the bound; whether an organization's decision can be changed depends on its own procedures |
| Quorum (@sec-px-quorum) | The quorum of a meeting | The quorum of a meeting sets how many people must at least be present for a decision; the quorum of a protocol exists so that any two intersect and a later proposer can learn of a decision already made |
| Byzantine fault (@sec-byzantine) | Unreliable or malicious members | The model only counts faults and does not ask about motives; participants that weigh gains against losses belong to another model (@sec-bz-motive) |
| Leader (@sec-leaders) | A chair, or the person in charge | A leader in a protocol serves only to make progress, can be replaced at any time, and has no interests of its own (@sec-ld-limits) |
| Validity (@sec-vd-weak) | Choosing only among the proposals that were submitted | Processes do not modify or merge proposals; the conditions look only at a value's source or position, not at its content |
| External validity (@def-vd-external) | A formal review fixed in advance, such as of format, signatures, or spending limits | A predicate is a function that every process can compute, with a determinate result; rules that need interpretation cannot be written as such a predicate |
| Quality (@def-vd-quality, @def-vd-qv) | Whose proposals the decisions come from | Only sources are counted, not content; a "correct process" is one that follows the protocol, not a person whose opinion is correct |
| Approximate agreement, median validity (@sec-vd-approx) | Taking the middle opinion as a compromise; the median voter (@sec-mj-single-peaked) | The median is taken so that a few wrong values cannot push the result far, not because preferences have some structure; inputs must be orderable, and distances must be meaningful |
:::

@sec-part-preference changes the kind of participant. They are no longer processes that only follow the protocol or fail. Each participant has its own preferences over the alternatives, and "which one to choose" is itself the question. That part begins with majority rule between two alternatives; the median in the last row of the table reappears in @sec-mj-single-peaked in the form of the median peak. @sec-part-truth then adds a right answer, and asks how a group can become more likely to find it.

## Further reading {#sec-vd-reading .unnumbered}

- Sections 2 and 3 of @dolev1986reaching are short and contain the two functions, the interleaving argument of Lemma 5, and the synchronous algorithm; they can be read alongside @alg-vd-approx.
- In the full arXiv version of @goren2021probabilistic, Section 4 defines ensembles and probabilistic indistinguishability, and Section 5 gives the full proof of @thm-vd-qv.
- Section 4 of @cachin2001secure explains why atomic broadcast needs external validity, and how the validation data is given by signatures.
- Section 1 of @stolz2016byzantine has the altimeter example, and the two theorems of its Section 5, with their proofs, take less than two pages.
- Section VII of @melnyk2018byzantine extends interval validity to multidimensional inputs.

## Exercises {#sec-vd-exercises .unnumbered}

::: {.exercise #exr-vd-qv title="Qualitative Validity with seven parties"}
Let $n = 7$ and $f = 2$. (1) Let the number $k$ of parties actually corrupted be 0, 1, and 2 in turn. What probability of deciding a value among the inputs does Qualitative Validity then require at least? (2) In the protocol of Abraham et al., suppose that exactly 5 broadcasts complete in every view and that $k = 2$. By the calculation after @thm-vd-qv, what is the largest possible probability of deciding a bogus value?

::: solution
(1) The bound is $1 - k/(n - f) = 1 - k/5$. In the three cases it is 1, 4/5, and 3/5, never less than the 1/2 of Abraham et al. (2) Here $a = 5$, and the upper bound is $k/a = 2/5$, so the probability of deciding a value among the inputs is at least 3/5. This is the same as the bound for $k = 2$ in (1). The protocol guarantees $a \ge n - f = 5$, and when exactly 5 broadcasts complete, the calculation gives exactly $k/(n - f)$.
:::
:::

::: {.exercise #exr-vd-three title="Three processes, one of them Byzantine"}
Use the rules of @alg-vd-approx with $n = 3$ and $f = 1$. The inputs of the two correct processes are 0 and 10. In every round the Byzantine process sends $-1000$ to the process with the smaller value and $1000$ to the other. What are the values of the two correct processes after each round? What is $c$? Does validity still hold?

::: solution
The process with the smaller value receives $-1000$, 0, 10, and after the ends are removed only 0 is left. The other receives 0, 10, 1000, and only 10 is left. After every round the values are still 0 and 10, and the diameter stays at 10. So with $\varepsilon < 10$ agreement is never reached. Here $c = \lfloor (3 - 2 - 1)/1 \rfloor + 1 = 1$, and a round guarantees no contraction at all. Validity still holds, since both values lie in [0, 10]. The argument for removing the ends does not need $n \ge 3f + 1$; only contraction does.
:::
:::

::: {.exercise #exr-vd-altimeter title="One round with the altimeters"}
Go back to the four altimeters of Stolz and Wattenhofer: $n = 4$, $f = 1$, the three correct readings are 995, 1002, and 1004, and the faulty meter reports 5000 to every process. If one round of @alg-vd-approx is run, what does each correct process obtain? What does averaging the four values directly give? Which values does median validity allow here?

::: solution
Each correct process receives 995, 1002, 1004, 5000; removing the ends leaves 1002 and 1004, whose mean is 1003. All three processes obtain the same value, so agreement is reached in one round. The direct average is 2000.25. There are 3 correct inputs, so $h = \lceil 3/2 \rceil = 2$, and median validity allows $g_1 \le x \le g_3$, that is, [995, 1004]; 1003 lies in it, and 2000.25 does not.
:::
:::
