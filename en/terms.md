---
status: done
synopsis: "What the same word means in each part, which concepts correspond in the chapters' comparison tables, and an alphabetical list of the book's terms."
---
# Terms side by side {#sec-terms}

Each chapter of this book uses the vocabulary of only one discipline, and the same word may mean something else in another part. This page puts the chapters' uses side by side for reference across chapters. It has three parts. The first gives the meanings of one word in each part, and the second the concepts that correspond in the chapters' comparison tables. The third is an alphabetical list of the terms the chapters define. Each item points to the section that gives it and is not defined again here.

## One word, different meanings {#sec-terms-same-word}

@tbl-terms-same-word is arranged by word. Some first cells give several words. These are close in form, or English uses them for meanings that share one word in the original, and each row names the one used there. Each row is one meaning of the word in one part and points to the section that gives this meaning; where one part has two meanings, they take two rows. The table lists only the parts in which the book gives the word a meaning.

::: {.table #tbl-terms-same-word title="The meanings of one word in each part"}
| Word | Its meanings in each part |
|---|---|
| **Consensus** | In @sec-part-coordination, a technical problem: the correct processes agree on a value, satisfying agreement, validity, and termination (@def-im-consensus) |
|  | In @sec-part-organization, several different things: a norm that all those affected could agree to in rational discourse; political principles that different doctrines support, each for its own reasons; and institutions of power sharing. It is also a decision in which every issue has been addressed and that those doing the work actively support, and a proposal that no one in the circle objects to. And it is the conflictual consensus of adversaries, who share only the two principles of liberty and equality (@tbl-mg-meanings). In paraphrasing Fogel, it means that someone proposes that consensus has been reached and no one objects (@sec-vx-fork) |
|  | In @sec-part-ai, the two senses above: which meaning in @tbl-mg-meanings a mediator computes, if any (@tbl-md-meanings); Krum is not consensus in the sense of @def-im-consensus (@sec-pt-byzantine) |
|  | In @sec-part-ai, also Polis's group-aware consensus: the product of the probabilities that a comment wins agreement in each opinion group (@sec-md-bridging) |
| **Coordination** | In the prologue (@sec-prologue-three) and @sec-part-coordination, the coordination problem: the parties want the same outcome, any choice will do, and all that matters is that everyone lands on the same option (@sec-conventions) |
|  | In @sec-part-organization, in the organizational sense, managing dependencies among activities (Malone and Crowston, @sec-na-public), for example the five coordinating mechanisms (@sec-pw-mechanisms) |
|  | In @sec-part-organization, in the machine sense, machines exchanging messages to make sure that all the relevant messages have been received (@def-na-calm) |
|  | In @sec-part-ai, miscoordination: the parties have a mutual and clear objective, yet their behavior does not align (@sec-cp-risks) |
| **Consent**, **unanimity**, **the unanimity principle** | In @sec-part-preference, unanimity: whatever everyone strictly prefers, society strictly prefers too; Geanakoplos calls the Pareto principle unanimity (@sec-ar-setup) |
|  | In @sec-part-truth, unanimity: conviction requires all the jurors to vote to convict (@sec-jt-strategic); and the unanimity principle: a proposition that everyone accepts, the group accepts too (@sec-ja-arrow) |
|  | In @sec-part-organization, consent decision-making, which turns on whether anyone in the circle objects (@sec-mg-consent); and the rules of Buchanan and Tullock, which require a given share of the members to consent to a collective action (@sec-vx-calculus) |
| **Agreement**, **unanimity**, **consistency** | In @sec-part-coordination, agreement: no two correct processes decide different values (@def-im-consensus) |
|  | In @sec-part-preference, unanimity: the voters' preferences are the same; it does not correspond to the agreement of @sec-part-coordination (@sec-of-table) |
|  | In @sec-part-truth, a consistent judgment set: some assignment of truth values makes all the accepted propositions true (@sec-ja-framework) |
|  | In @sec-part-organization, mostly unanimity. @sec-no-agreement takes agreement in a broader sense: a group adopts only one decision on a matter, not necessarily unanimously. The "consistent" of the CALM theorem means that a program is confluent (@def-na-calm) |
| **Validity** | In @sec-part-coordination, a constraint on the decided value: it is the input of some process (@def-im-consensus); stronger conditions are in @sec-validity |
|  | In @sec-part-organization, Habermas's validity claims: claims argued for in discourse, to persuade all the interlocutors to accept them (@sec-mg-deliberative) |
|  | In @sec-part-organization, also the validity of a norm: a norm is valid only if all those affected could agree to it in rational discourse (@sec-mg-deliberative) |
| **Independence** | In @sec-part-coordination, independence of faults: $3f + 1$ counts replicas that fail independently of one another (@sec-bz-motive) |
|  | In @sec-part-truth, the probabilistic independence of opinions, in four kinds by what is conditioned on: PI, CI, SI, and UI (@sec-jt-independence). The independence that looks at each proposition separately is a condition on aggregation rules (@sec-ja-impossibility). In forecasting tournaments, "independent" is the name of an experimental condition, in which forecasters cannot see others' forecasts (@sec-mc-forecasters) |
|  | In @sec-part-ai, the four kinds of @sec-part-truth: repeated samples from the same model satisfy PI and CI, but not SI and UI (@sec-pt-self-consistency) |
|  | In @sec-part-ai, also independence of clones, a requirement on aggregation rules: adding an alternative nearly identical to an existing one does not change which non-clone alternative wins. It is of the same kind as independence of irrelevant alternatives, and not one of the four kinds above (@sec-ac-axioms) |
| **Independence of irrelevant alternatives** | In @sec-part-preference, Arrow's condition: society's ranking of a pair of alternatives depends only on each person's ranking of that pair (@sec-ar-setup) |
|  | In @sec-part-preference, Nash's axiom of the same name: when the feasible set shrinks and the solution is still in it, the solution does not change (@sec-bg-nash) |
| **Diversity** | In @sec-part-truth, three meanings: the spread among estimates (@sec-mc-averaging, @sec-si-experiments); the share of positions at which heuristics differ (Hong and Page, @sec-mc-diversity); and differences in perspective among the people taking part in a decision (Landemore, @sec-jt-epistemic) |
|  | In @sec-part-organization, transient diversity: diversity kept long enough that people do not give up a theory too early, but not so long that it prevents convergence (Zollman, @sec-rv-zollman) |
| **Competence**, **ability** | In @sec-part-truth, competence: the probability of judging correctly (@sec-jt-theorem) |
|  | In @sec-part-truth, ability: the expected value of the point at which a solver stops when searching alone (@sec-mc-diversity) |
| **Leader** | In @sec-part-coordination, the process in a protocol that drives progress, used to save the repeated first phase (@sec-log); it has no interests of its own and can be replaced at any time (@sec-ld-limits) |
|  | In @sec-part-organization, the people who hold positions (@sec-power) |
| **Agenda** | In @sec-part-preference, the order of the votes: which alternatives are put to a vote, and in what order they are voted on two at a time (@sec-mn-agenda) |
|  | In @sec-part-truth, the set of propositions on which judgments are made, closed under negation (@sec-ja-framework) |
|  | In @sec-part-organization, the issues an organization actually attends to over a period (@sec-agenda) |
|  | In @sec-part-ai, the meaning of @sec-part-preference: the model that drafts statements decides which alternatives appear among the candidates (@sec-md-risks) |
| **Fair**, **fairness** | In @sec-part-coordination, fair share: in the proof of the theorem, the number of copies of a value in the sub-multiset $M$ divided by $n - f$ (@sec-vd-false) |
|  | In @sec-part-preference, the intuitive requirement of order fairness: if enough nodes receive one transaction before another, the first should come before the second in the output log (@sec-of-order). Also maximal fairness in selecting the members of a citizens' assembly: subject to the quotas, the probabilities of being selected are made as equal as possible for everyone in the pool (@sec-al-who) |
|  | In @sec-part-organization, the fair share of a budget: increments are divided among agencies roughly by fair shares; it has the same name as the fair share of @sec-part-coordination, but is unrelated to it (@sec-ag-incremental) |
|  | In @sec-part-organization, also people's views of whether an outcome is fair, measured separately from whether the procedure was fair (@sec-lg-justice) |
| **Strongly connected** | In @sec-part-preference, a strongly connected component: a maximal set of vertices of a directed graph that can all reach one another (@sec-of-cycle) |
|  | In @sec-part-truth, a strongly connected agenda: minimally connected and path-connected, a condition on the logical relations among propositions (@sec-ja-arrow) |
|  | In @sec-part-truth, a strongly connected network: following the arrows of influence, one can get from anyone to anyone else (@sec-si-degroot) |
| **Sincere voting**, **strategic voting** | In @sec-part-preference, sincere voting: handing in one's true ranking (@sec-mn-example); under an agenda, voting in each round for the alternative one prefers (@sec-mn-agenda). Misreporting to get a better outcome is called manipulation (@def-mn-manipulation) |
|  | In @sec-part-truth, sincere voting means voting, on one's own signal alone, for the answer that seems more likely to be correct, unlike informative voting, in which the votes pass the signals on in full. Strategic voting means a best response to how the others vote, for the sake of the group choosing correctly, not of self-interest (@sec-jt-strategic) |
| **Rational** | In @sec-part-preference, the rational nodes of the BAR model: self-interested, they deviate from the protocol only when doing so increases their net utility (@sec-of-bar) |
|  | In @sec-part-truth, a profile of voting strategies is rational if it is a Nash equilibrium: nobody can change how they vote and make the group more likely to choose correctly (@sec-jt-strategic) |
| **Social welfare function**, **welfare function** | In @sec-part-preference, the social welfare function: a rule that satisfies universal domain and social ordering, from profiles of rankings to a social ranking (@def-ar-swf) |
|  | In @sec-part-ai, the welfare function: a function from a set of cardinal approvals to a number; Bakker et al. call it a social welfare function (@sec-md-statements) |
| **Candidate**, **slate** | In @sec-part-coordination, candidate: one of the three states of a Raft server (@sec-rf-raft) |
|  | In @sec-part-preference, candidate: in committees and participatory budgeting, an object that can be chosen into the set, each with its own cost (@sec-al-model); the objects that voters rank in the abstract model are called alternatives (@sec-mj-cycle) |
|  | In @sec-part-ai, slate: the $k$ statements chosen, with repetition allowed, which amounts to a committee (@sec-md-generative) |
| **Alternative**, **solution** | In @sec-part-preference, what is put to a vote in the agenda and spatial models (@sec-mn-agenda) |
|  | In @sec-part-organization, in the garbage can model, a ready-made product or practice, which appears only as a solution coefficient (@sec-ag-garbage) |
|  | In @sec-part-ai, the garbage can sense: a cheap proposal can count as a solution, or as a burden on review (@sec-cp-garbage) |
| **Norm**, **normative**, **specification**, **code** | In @sec-part-organization, "normative" asks whether a form of domination deserves to be obeyed, not what people actually believe (@sec-lg-weber). Habermas says that a norm can claim to be valid only if all those affected could agree to it (@sec-mg-deliberative) |
|  | In @sec-part-organization, an interface specification: what the two groups designing adjacent parts must agree on (Conway, @sec-na-modules) |
|  | In @sec-part-organization, also short for the organizational code, the organization's set of beliefs about reality (March, @sec-rv-march) |
| **Fork** | In @sec-part-organization, taking a copy of the source code to start a project that competes with the original (Fogel, @sec-vx-fork). Hard forks are told apart from social forks, and a hard fork is not the same thing as a "hard fork" in a blockchain (@sec-vx-healthy) |
|  | In @sec-part-ai, mostly the social fork of @sec-vx-healthy: a public copy of a repository on a platform, in which changes may stay without a pull request being opened (@sec-cp-hypothesis) |
| **Debate** | In @sec-part-ai, the multiagent debate of Du et al.: several model instances first answer separately, then read the other instances' responses and revise their own (@sec-pt-debate) |
|  | In @sec-part-ai, the debate of Irving et al.: a training scheme in which two agents take turns making statements, and a person judges which side gave the more true and useful information (@sec-pt-debate) |
| **Oligarchy** | In @sec-part-preference, the oligarchic rule: what a group of people unanimously strictly prefer, society strictly prefers, and each of them has a veto (@sec-ar-limits). Mihara sums up the characteristics of an oligarchy: with infinitely many voters, arbitrarily "small" (though still infinite) coalitions can decide the social preference (@sec-ar-infinite). Byzantine oligarchy: whatever the correct nodes give, the faulty nodes can decide the order of any pair of commands; it is unrelated to the oligarchic rule (@sec-of-oligarchy) |
|  | In @sec-part-organization, an organization falling into the hands of a few, unrelated to the two above (@sec-pw-iron-law) |
| **Lock**, **lock-in** | In @sec-part-coordination, lock: a process in a protocol locks a value (@sec-im-escape), and a HotStuff replica locks on a QC (@sec-bz-hotstuff) |
|  | In @sec-part-organization, lock-in: in repeated decisions, the practice adopted first, or the party that gained first, becomes harder and harder to replace (@sec-rv-march). It resembles lock only in the form of the word (lock, lock-in), and the meanings are unrelated |
| **Event** | In the epistemic logic of @sec-part-coordination, the set of worlds in which a fact holds (@sec-cv-common-knowledge) |
|  | In the FLP model of @sec-part-coordination, a step of a process, determined by the process and the message it receives (@sec-im-flp) |
| **Approval**, **acceptance** | In @sec-part-preference, approval in approval voting: a ballot says only whether one approves, not how much (@sec-al-model) |
|  | In @sec-part-organization, Luhmann's "basic acceptance": that state decisions will, as a rule, be accepted (@sec-lg-procedure) |
|  | In @sec-part-ai, a degree of approval: the approval the reward model predicts is a number, not only 0 or 1 (@sec-md-statements) |
| **Conflict** | In @sec-part-coordination, conflicting commands in EPaxos: commands that interfere, so that which is executed first changes the result (@sec-ld-epaxos) |
|  | In @sec-part-organization, concurrent updates that may each be correct but together violate some invariant (@sec-na-crdt-limits) |
|  | In @sec-part-ai, the meaning of @sec-part-organization: two proposals that together violate an invariant or do not merge (@sec-cp-hypothesis) |
|  | In @sec-part-ai, also the conflict of Hammond et al.: in a mixed-motive setting, any outcome that is not Pareto optimal (@sec-cp-risks) |
| **State** | In @sec-part-coordination, the state of a state machine: replicas that execute the same commands in the same order have the same state (@sec-im-replication) |
|  | In @sec-part-truth, the fact to be judged; a person judges correctly when the opinion equals the state (@sec-jt-independence) |
|  | In @sec-part-organization, shared and exclusive state: state that more than one party depends on, and whose concurrent valid changes may violate an invariant when merged (@def-na-shared) |
|  | In @sec-part-ai, both: @sec-cp-hypothesis uses the meaning of @sec-part-organization, and @sec-md-risks that of @sec-part-truth |
| **Correct** | In @sec-part-coordination, a correct process: a process that does not fail in a run, not a person whose opinion is correct (@sec-im-models) |
|  | In @sec-part-truth, judging correctly: the opinion equals the state (@sec-jt-independence) |
|  | In @sec-part-ai, both: the correct workers, as opposed to the Byzantine workers (@sec-pt-byzantine); and a model's answer being correct (@sec-pt-correlated) |
| **Dictator**, **dictatorial** | In @sec-part-preference, the dictator of Arrow's theorem: whenever that person strictly prefers $x$ to $y$, society strictly prefers $x$ to $y$ (@sec-ar-setup) |
|  | In @sec-part-preference, also the node designated in advance for each round in the protocol of Melnyk et al., a role in the protocol, not the dictator of Arrow's theorem (@sec-of-preferential) |
|  | In @sec-part-ai, the dictatorial systems of Zhao et al.: one designated agent decides for all (@sec-pt-rules) |
| **Model** | From @sec-part-coordination to @sec-part-organization, a theoretical model: a stated set of assumptions within which alone the conclusions hold, for example the model of @thm-im-flp |
|  | In @sec-part-ai, also a language model (@sec-cheap-proposals). The "constructed models" fitted in @sec-pt-correlated are of the former kind, and where both are in one sentence, "language model" is written in full |
:::

These meanings cannot be exchanged between chapters. Where the same word appears in the comparison tables of two parts, the next section says, by the grades of those tables, whether its meanings correspond.

## Concepts that correspond {#sec-terms-correspondence}

@tbl-terms-correspondence combines five comparison tables, arranged by grade: @tbl-of-terms, @tbl-na-terms, @tbl-mc-independence, @tbl-rv-terms, and @tbl-pt-compare. The grades follow the wording of @tbl-rv-terms. "Exact" means that in some model of this book the two sides are the same mathematical object. "Similar" means that the structures are close but the conditions differ. "None" means that nothing on the other side matches the concept. @tbl-of-terms and @tbl-na-terms say "some model of this chapter", and @tbl-rv-terms and @tbl-pt-compare say "some model of this book". @tbl-mc-independence has no grades. It states only what is similar and what differs, without saying that the two are the same, and its four rows stand apart at the end of the table. The whole of @tbl-pt-compare is the book's reading. Each row's explanation is taken from the source table, and the parenthesis at the end points to that table, where the basis of each row is given.

::: {.table #tbl-terms-correspondence title="Concepts in the chapters' comparison tables, arranged by grade"}
| The concepts on the two sides | Grade; where the correspondence holds and where it does not (source table) |
|---|---|
| Receive orders and the counts on them (@def-of-receive) ↔ preference profiles and pairwise majorities (@sec-mj-cycle) | Exact: treat each receive order as a ranked ballot, and the count for a pair of transactions is the pairwise majority count; the correspondence ends at the form, since a receive order is not a preference (@tbl-of-terms) |
| The status quo that cannot be displaced under unanimity (@sec-vx-veto) ↔ the Pareto set in a spatial model (@sec-mn-agenda) | Exact: the same spatial model; when the status quo lies in the convex hull of the ideal points, no proposal can displace it (@tbl-rv-terms) |
| The ceiling of the majority is determined by the problems on which the evidence misleads (@sec-jt-correlation) ↔ it is determined by the questions on which the model's most frequent answer is wrong | Exact (the book's reading): with two options, the lure model and the Dirichlet model are @eq-jt-cc and the Beta model; the measured pairwise statistics do not settle this ceiling (@tbl-pt-compare) |
| Byzantine faults (@sec-bz-motive) ↔ Blanchard et al.'s Byzantine workers | Exact (the book's reading): what is compared is the fault assumption, not the problem; the fault assumption is the same, the problems to be solved differ, and Krum is not consensus (@tbl-pt-compare) |
| The decided value (@def-im-consensus) ↔ the social ordering (@def-ar-swf) | Similar: in the model of Melnyk et al. both are rankings; but the protocol's output is not a function of the reported rankings, since Byzantine nodes can report different rankings to different nodes (@tbl-of-terms) |
| Validity (@def-vd-weak) ↔ the Pareto principle (@def-ar-swf) | Similar: Pareto validity is weak validity pair by pair, with the same form as the Pareto principle; but the Pareto principle can always be met, while Pareto validity may be impossible to meet together with agreement (@tbl-of-terms) |
| Quorum (@sec-px-quorum) ↔ majority | Similar: the threshold $\gamma n$ gives a majority relation with a threshold on receive orders; quorums intersect so that later participants learn of decisions already made, and voting has no such need (@tbl-of-terms) |
| Leader, proposer (@sec-rf-log) ↔ an agenda setter (@sec-mn-agenda) | Similar: a leader directly sets the positions of commands, while an agenda only sets the sequence of votes, and the voting is still done by the voters (@tbl-of-terms) |
| Order fairness (@def-of-receive) ↔ independence of irrelevant alternatives and neutrality | Similar (the book's inference): the definition's requirement on a pair of transactions looks only at each node's order of that pair, and every pair uses the same threshold; the output of @alg-of-blocks satisfies neither (@tbl-of-terms) |
| Shared ↔ public matters (Dewey); the boundaries of users and of the resource (Ostrom) | Similar: both settle who is counted in; Dewey's public is only affected by consequences and need not want to change anything, and his criterion needs someone to judge it (@tbl-na-terms) |
| Exclusive ↔ the subtractability of common-pool resources (Ostrom) | Similar: both say that one party's use reduces what is available to others; subtractability is a property of the resource, while being exclusive is relative to an invariant (@tbl-na-terms) |
| Invariant ↔ consequences that need care (Dewey) | Similar: both say what must be preserved; an invariant is a predicate written down in advance, while most of an organization's constraints are not written down (@tbl-na-terms) |
| State that only one party depends on ↔ a module that hides a decision (Parnas) | Similar: both make a decision affect only one party; the division into modules is the designer's judgment (@tbl-na-terms) |
| Designating in advance who makes the changes ↔ a Role's Domains (Holacracy) | Similar: both settle once, in advance, who may change which part; Domains can be changed through the Governance Process (@tbl-na-terms) |
| The data type and way of merging that the replicas choose in advance ↔ an interface specification agreed between groups (Conway) | Similar: both are the part that must be the same before each side goes its own way; Conway himself says his argument may be trivial (@tbl-na-terms) |
| Replicas updating separately ↔ polycentricity | Similar: polycentric centers also have competition, contracts, and central mechanisms between them, and whether they function independently is an empirical question; replicas have only merging between them (@tbl-na-terms) |
| Attention decides what is dealt with first (@sec-ag-attention) ↔ agenda control (@sec-mn-agenda) | Similar: in both, order changes the outcome; on one side because of limited attention, on the other because of majority cycles (@tbl-rv-terms) |
| Leaders in organizations (@sec-power) ↔ the eventual leader Ω, Raft's leader (@sec-leaders) | Similar: both ask whether one can do without a leader; on the protocol side a lower bound in a model, on the organization side a claim generalized from cases. The item-by-item comparison is in @tbl-pw-leader (@tbl-rv-terms) |
| Shared and exclusive state (@def-na-shared) ↔ commands that interfere in EPaxos (@sec-ld-epaxos) | Similar: both require a common order only where changes cannot proceed separately; but commuting is only sufficient for correctness, not necessary; applying this to organizations is the book's inference (@tbl-rv-terms) |
| Append-only amendment (@sec-rv-append) ↔ decided entries do not change (@thm-px-safety) | Similar: in protocols a theorem, in organizations a convention that can be broken (@tbl-rv-terms) |
| Everyone back on the old method (@sec-rv-zollman) ↔ information cascades (@sec-si-cascade) | Similar: in both, once everyone does the same thing, new information stops appearing; in a cascade private signals still exist but are no longer revealed, while in Zollman's model evidence is no longer produced (@tbl-rv-terms) |
| The more complete the connections, the likelier failure (@sec-rv-zollman) ↔ when a network converges to the truth (@sec-si-wise) | Similar: both ask how the structure of a network affects finding the truth; there, information is given at the start, and here, information must be produced by trying (@tbl-rv-terms) |
| Independence of opinions (@sec-jt-independence) ↔ samples from the same model; different models erring on the same option | Similar (the book's reading): in both, common causes make correctness correlated; what goes with the correlation between models comes from a regression, not from a measured cause (@tbl-pt-compare) |
| Discussion favors shared information, and may polarize (@sec-ds-hidden) ↔ debate among models (@sec-pt-debate) | Similar (the book's reading): both ask whether discussion beats combining separate judgments; for hidden profiles and polarization in models, this book has found no measurement (@tbl-pt-compare) |
| Byzantine faults ↔ Lee et al.'s faulty agents | Similar (the book's reading): the number of faults is counted per neighborhood, and the faulty agents follow the protocol and are merely less capable (@tbl-pt-compare) |
| The number of replicas, $3f + 1$ (@sec-bz-motive) ↔ instances of the same model can be copied at will | Similar (the book's reading): copies of people and processes may also err together. Copying a model can bring the correlation of correctness arbitrarily close to 1, and $f$ is no longer the number that may actually fail at the same time (@tbl-pt-compare) |
| Byzantine fault (@sec-bz-problem) ↔ none on the side of preference | None: voters all have preferences, and there is no class whose motives are left out (@tbl-of-terms) |
| None on the side of coordination ↔ manipulation (@sec-manipulation) | None: processes in a protocol have no preferences (@tbl-of-terms) |
| Agreement ↔ unanimity | None: the same word in the original; agreement says that the processes' outputs are the same, unanimity that the voters' preferences are the same (@tbl-of-terms) |
| Independence of faults (@sec-bz-motive) ↔ independence of irrelevant alternatives (@def-ar-swf) | None: independence of faults is a premise of counting $f$, independence of irrelevant alternatives a condition on aggregation rules (@tbl-of-terms) |
| Honest ↔ sincere voting (@sec-mn-example) | None: an honest node is a correct node, and sincere voting is voting by one's own preferences (@tbl-of-terms) |
| Merge function ↔ none on the side of organization theory | None: in the sources in organization theory of @sec-no-agreement, there is no merge rule agreed in advance that is commutative and idempotent (@tbl-na-terms) |
| Coordination (@def-na-calm) ↔ the coordination problem (@sec-prologue-three) | None: the same word; coordination of machines is communicating to make sure that all the relevant messages have been received, and the coordination problem is getting everyone onto the same option (@tbl-na-terms) |
| Legitimacy (@sec-legitimacy) ↔ the values not decided in Paxos (@sec-px-protocol) | None: a protocol does not ask whether processes that proposed other values accept the outcome; an organization's losers can object or leave (@tbl-rv-terms) |
| The meanings of consensus (@sec-meanings) ↔ agreement and validity (@def-im-consensus) | None: processes have no preferences and give no reasons (@tbl-rv-terms) |
| Forking (@sec-vx-fork) ↔ conflicting entries in a follower's log being replaced (@sec-rf-replication) | None: a fork creates a second version; the replaced entries were never committed, and the log still has only one version (@tbl-rv-terms) |
| Motives (@def-mn-manipulation, @sec-mn-limits) ↔ models | None (the book's reading): in the sources this book has read, the model side has no interests of its own that could correspond; whether models have interests, this book does not judge (@tbl-pt-compare) |
| Given the problem, judgments or errors are statistically independent ↔ replicas fail independently of one another | Not graded. What is similar: both require that failures not strike many members at once; the same evidence and the same code both cause common failures. What differs: the theorems of the protocols assume only that at most $f$ replicas fail, and independence is the condition that brings this premise close to reality. The independence of @sec-part-truth is written into the theorem, and the conclusion is a probability (@tbl-mc-independence) |
| Accuracy ↔ validity (@sec-validity) | Not graded. What is similar: both are requirements on the outcome, beyond everyone agreeing. What differs: the protocol itself has no standard of "right", while @sec-part-truth has an external true value (@tbl-mc-independence) |
| Statistical independence ↔ independence of irrelevant alternatives (@sec-ar-setup) | Not graded. What is similar: both are called independence, and both rule out a kind of dependence. What differs: independence of irrelevant alternatives is a requirement on the aggregation rule, while statistical independence is an assumption about the inputs, which no rule can guarantee. The independence of @sec-part-truth that looks at each proposition separately (@sec-judgment) is also a requirement on rules (@tbl-mc-independence) |
| Averaging and the majority treat everyone alike ↔ anonymity (@def-mj-may) | Not graded. What is similar: neither looks at who gave an opinion. What differs: May's theorem takes anonymity as a requirement a rule should meet; in @sec-part-truth, markets weight people by money and forecasting tournaments by results (@tbl-mc-independence) |
:::

Four correspondences in the five tables are graded Exact, and two of them come from @tbl-pt-compare and are the book's reading. No pair of concepts is graded differently in two tables. Some concepts with similar names appear in two tables, but each time beside something different. @tbl-of-terms grades independence of faults and independence of irrelevant alternatives as None. @tbl-mc-independence places statistical independence beside independence of irrelevant alternatives. What is similar is that both are called independence and both rule out a kind of dependence. What differs is that one is a requirement on rules and the other an assumption about inputs. @tbl-of-terms grades Byzantine faults as None on the side of preference, while @tbl-pt-compare grades them and Byzantine workers as Exact.

Some comparison tables are not combined here. @tbl-vd-analogies carries concepts of @sec-part-coordination over to human organizations; every row is only an analogy, and none is graded. @tbl-pw-leader compares leaders in protocols and leaders in organizations item by item with the same grades (three Similar, two None), and the leaders row of @tbl-rv-terms summarizes it. @tbl-cp-modes and @tbl-pt-failures set the failure categories of two reports beside concepts of the earlier parts, and both are the book's reading. In these two tables, one side holds categories of failure, not concepts. The tables also state only what is close and where it does not hold, without grades. So they stay in their own chapters. @tbl-of-two-unanimities and @tbl-md-meanings compare concepts within one part, not across parts.

## The book's terms {#sec-terms-glossary}

The tables below list the terms the chapters define, in alphabetical order and grouped by initial letter; the "See" column points to the section that gives the definition. Each term is written as its chapter prints it or, where the chapter prints no single form, as the book fixes it. Where a source's own word is German, the German follows in brackets. For a word that appears in @tbl-terms-same-word, each row names its part, or its chapter where one part has two meanings. Where such a word has only one row, that row covers only the meaning named, and its use in other parts is in that table.

<!-- terms:begin generated by tools/terms.ts from the chapters of zh/ and en/; not edited by hand: change a definition there, then run node tools/terms.ts -->

### A {#sec-terms-a}

| Term | See |
|---|---|
| ability (@sec-mechanisms) | @sec-mc-diversity |
| accept request | @sec-px-protocol |
| acceptable | @sec-im-escape |
| acceptor | @sec-px-problem |
| accepts | @sec-px-protocol |
| access structure | @sec-ag-garbage |
| Accountabilities | @sec-pw-flat |
| administrative staff (Verwaltungsstab) | @sec-lg-weber |
| admissible | @sec-im-flp |
| adopt | @sec-si-cascade |
| the adoption rule | @sec-px-protocol |
| adversary | @sec-im-models |
| agenda (@sec-part-organization) | @sec-agenda |
| agenda (@sec-part-preference) | @sec-mn-agenda |
| agenda (@sec-part-truth) | @sec-ja-framework |
| agenda control | @sec-mn-agenda |
| agentic pull request | @sec-cp-shift |
| agents | @sec-ld-aae |
| aggregation rule | @sec-ja-framework |
| agonism | @sec-mg-agonism |
| agreement | @sec-im-models |
| Alabama paradox | @sec-al-apportionment |
| alternating offers | @sec-bg-alternating |
| alternative | @sec-majority |
| altruistic | @sec-of-bar |
| Anchor Circle | @sec-pw-flat |
| annotator | @sec-alignment-choice |
| anonymity | @sec-mj-two |
| antagonism | @sec-mg-agonism |
| aperiodic | @sec-si-degroot |
| AppendEntries | @sec-rf-raft |
| apportionment | @sec-al-model |
| approval ballot | @sec-al-model |
| approval voting | @sec-ar-ballots |
| approximate agreement | @sec-vd-approx |
| approximate majority | @sec-ld-aae |
| approximation ratio | @sec-of-preferential |
| architecture decision record (ADR) | @sec-rv-append |
| aspiration level | @sec-ag-attention |
| asynchronous | @sec-im-models |
| at least as up-to-date | @sec-rf-safety |
| attention | @sec-agenda |
| authenticators | @sec-bz-hotstuff |
| autorater | @sec-md-delegates |

### B {#sec-terms-b}

| Term | See |
|---|---|
| backbone protocol | @sec-bz-quality |
| backdoor | @sec-ac-strategic |
| backlog | @sec-cp-queue |
| backward induction | @sec-bg-alternating |
| balanced justified representation (BJR) | @sec-md-generative |
| bargaining | @sec-bg-problem |
| beat | @sec-mj-cycle |
| belief in legitimacy (Legitimitätsglaube) | @sec-lg-weber |
| belief merging | @sec-ja-escape |
| best response | @sec-cv-focal |
| bivalent | @sec-im-flp |
| bivalent | @sec-ld-omega |
| blank | @sec-ld-aae |
| block-order fairness | @sec-of-cycle |
| bogus value | @sec-vd-false |
| Borda count | @sec-mj-borda |
| bounded confidence | @sec-si-bounded |
| bounded rationality | @sec-ag-attention |
| breakdown | @sec-bg-limit |
| bridging | @sec-md-bridging |
| bridging systems | @sec-md-bridging |
| Brier score | @sec-mc-forecasters |
| Byzantine democracy | @sec-of-oligarchy |
| Byzantine fault | @sec-im-models |
| Byzantine oligarchy | @sec-of-oligarchy |
| Byzantine ordered consensus | @sec-of-oligarchy |
| Byzantine resilience | @sec-pt-byzantine |

### C {#sec-terms-c}

| Term | See |
|---|---|
| candidate | @sec-rf-raft |
| cautious | @sec-vd-approx |
| cautious shift | @sec-ds-polarization |
| chain quality | @sec-bz-quality |
| chain-of-thought prompting | @sec-pt-self-consistency |
| chair | @sec-mg-rough |
| choice opportunity | @sec-ag-garbage |
| choice shift | @sec-ds-polarization |
| chosen / decided | @sec-px-problem |
| CI | @sec-jt-independence |
| circle | @sec-mg-consent |
| Circle Lead | @sec-pw-flat |
| Circle Rep | @sec-pw-flat |
| citizens' assembly | @sec-al-who |
| CNC | @sec-ar-cardinal |
| coding agent | @sec-cp-shift |
| collective rationality | @sec-ja-impossibility |
| collectivise reason | @sec-ja-agency |
| collectivist organization | @sec-pw-structureless |
| collusion | @sec-cp-risks |
| commit | @sec-bz-pbft |
| committed | @sec-rf-replication |
| common causes | @sec-jt-correlation |
| common knowledge | @sec-cv-common-knowledge |
| ε-common knowledge | @sec-cv-limits |
| common p-belief | @sec-cv-limits |
| common prefix | @sec-bz-quality |
| common-pool resource | @sec-na-polycentric |
| communication not guaranteed | @sec-cv-lossy |
| commute | @sec-im-replication |
| competence (@sec-jury) | @sec-jt-theorem |
| complete | @sec-ja-framework |
| complete graph | @sec-rv-zollman |
| concern | @sec-pw-flat |
| conclusion-based | @sec-ja-paradox |
| concurrent | @sec-im-replication |
| Condorcet | @sec-mj-rules |
| Condorcet cycle | @sec-mj-cycle |
| Condorcet loser | @sec-mj-borda |
| Condorcet winner | @sec-mj-cycle |
| Condorcet's paradox | @sec-mj-cycle |
| confidence effect | @sec-si-experiments |
| confidence level | @sec-si-bounded |
| configuration | @sec-im-flp |
| configuration | @sec-pw-mechanisms |
| configuration | @sec-rf-membership |
| conflict (@sec-part-ai) | @sec-cp-risks |
| confluent | @sec-na-calm |
| conformity | @sec-si-asch |
| consensus (@sec-part-coordination) | @sec-im-models |
| consensus democracy | @sec-mg-power-sharing |
| consent decision-making | @sec-mg-consent |
| consent round | @sec-mg-consent |
| consistency check | @sec-rf-replication |
| consistent (@sec-part-truth) | @sec-ja-framework |
| consistent broadcast | @sec-vd-external |
| Constitutional AI | @sec-ac-rlhf |
| convention | @sec-cv-convention |
| convex hull | @sec-vx-veto |
| coordination (@sec-part-organization) | @sec-na-calm |
| coordination equilibria | @sec-cv-convention |
| coordination problem | @sec-prologue-three |
| coordinator | @sec-ld-rotate |
| core | @sec-mn-agenda |
| correct | @sec-cv-lossy |
| correct process | @sec-im-models |
| correlated errors | @sec-pt-correlated |
| crash fault | @sec-im-models |
| critical index | @sec-ld-omega |
| CUC | @sec-ar-cardinal |
| cycle | @sec-rv-zollman |

### D {#sec-terms-d}

| Term | See |
|---|---|
| dealer | @sec-vd-external |
| deciding | @sec-im-flp |
| decision difficulty | @sec-ag-garbage |
| decision gadget | @sec-ld-omega |
| decision hygiene | @sec-ds-remedies |
| decision maker activity | @sec-ag-garbage |
| decision structure | @sec-ag-garbage |
| decision-making costs | @sec-vx-calculus |
| deductively closed | @sec-ja-framework |
| default value | @sec-vd-weak |
| delegate | @sec-mediators |
| deliberation | @sec-meanings |
| deliver | @sec-of-cycle |
| dependency graph | @sec-of-cycle |
| depolarization | @sec-ds-polarization |
| devil's advocates | @sec-ds-dissent |
| diameter | @sec-vd-approx |
| dictator | @sec-ar-setup |
| digital representative | @sec-md-delegates |
| direct supervision | @sec-pw-mechanisms |
| Dirichlet model | @sec-pt-correlated |
| Dirichlet-compound-multinomial | @sec-pt-debate |
| disagreement point | @sec-bg-problem |
| disciplinary matrix | @sec-rv-science |
| discount factor | @sec-bg-alternating |
| discount rate | @sec-bg-limit |
| discourse | @sec-mg-deliberative |
| discursive dilemma | @sec-ja-paradox |
| disproportionate information processing | @sec-ag-punctuated |
| dissent | @sec-ds-dissent |
| distinguished proposer | @sec-px-liveness |
| distributional preference learning (DPL) | @sec-ac-pluralistic |
| diverse approval | @sec-md-bridging |
| diversity prediction theorem | @sec-mc-averaging |
| division of cognitive labor | @sec-rv-division |
| divisor method | @sec-al-apportionment |
| do no harm | @sec-al-who |
| doctrinal paradox | @sec-ja-paradox |
| Domains | @sec-pw-flat |
| dominant strategy | @sec-mn-gibbard |
| domination (Herrschaft) | @sec-lg-weber |

### E {#sec-terms-e}

| Term | See |
|---|---|
| easy | @sec-jt-independence |
| echo chamber | @sec-pt-debate |
| efficient markets | @sec-mc-markets |
| election restriction | @sec-rf-safety |
| Election Safety | @sec-rf-raft |
| election timeout | @sec-rf-election |
| electronic mail game | @sec-cv-limits |
| energy distribution | @sec-ag-garbage |
| environment | @sec-ld-omega |
| epistemic democracy | @sec-jt-epistemic |
| epistemic instrumentalism | @sec-lg-tension |
| epistocracy | @sec-jt-epistemic |
| estimate | @sec-ld-benor |
| Euclidean preferences | @sec-mn-agenda |
| event (@sec-conventions) | @sec-cv-common-knowledge |
| event (@sec-impossibility) | @sec-im-flp |
| eventual common knowledge | @sec-cv-limits |
| eventual consistency | @sec-na-sec |
| eventual leader | @sec-ld-omega |
| eventually consistent (EC) | @sec-na-sec |
| eventually weak failure detector | @sec-ld-omega |
| exit | @sec-vx-exit |
| expected payoff | @sec-cv-focal |
| exploitation | @sec-rv-march |
| exploration | @sec-rv-march |
| extended justified representation | @sec-al-jr |
| extends | @sec-cv-lossy |
| external costs | @sec-vx-calculus |
| external network | @sec-of-cycle |
| external validity | @sec-vd-external |

### F {#sec-terms-f}

| Term | See |
|---|---|
| fact | @sec-cv-common-knowledge |
| failure detector | @sec-im-escape |
| failure detector history | @sec-ld-omega |
| failure detector module | @sec-ld-omega |
| failure model | @sec-im-models |
| failure myopia | @sec-rv-myopia |
| failure pattern | @sec-ld-omega |
| failure trap | @sec-rv-myopia |
| fair share | @sec-vd-false |
| false rejection | @sec-cp-queue |
| fast path | @sec-ld-epaxos |
| faulty | @sec-im-flp |
| feasible set | @sec-bg-problem |
| few-shot prompting | @sec-pt-self-consistency |
| first come, first served | @sec-cp-queue |
| the first half | @sec-cp-hypothesis |
| fixed point | @sec-cv-common-knowledge |
| flight | @sec-ag-garbage |
| focal point | @sec-cv-focal |
| follower | @sec-rf-raft |
| fork (@sec-part-organization) | @sec-vx-fork |
| forkability | @sec-vx-fork |
| fragile | @sec-si-cascade |
| free rider problem | @sec-vx-exit |
| free will | @sec-of-oligarchy |

### G {#sec-terms-g}

| Term | See |
|---|---|
| G-counter | @sec-na-types |
| game form | @sec-mn-gibbard |
| garbage can model | @sec-ag-garbage |
| generative social choice | @sec-md-generative |
| global stabilization time (GST) | @sec-im-models |
| goal displacement | @sec-pw-leader |
| greedy decoding | @sec-pt-self-consistency |
| grounded theory | @sec-pt-failures |
| group correction factor | @sec-ds-why |
| group polarization | @sec-ds-polarization |
| group-aware consensus | @sec-md-bridging |
| groupthink | @sec-ds-groupthink |

### H {#sec-terms-h}

| Term | See |
|---|---|
| halting tag | @sec-vd-approx |
| handshake | @sec-im-two-generals |
| happened before | @sec-im-replication |
| hard fork | @sec-vx-healthy |
| hazard ratio | @sec-cp-shift |
| heartbeat | @sec-rf-raft |
| hedging | @sec-ld-random-priority |
| herd behavior | @sec-si-cascade |
| heuristic | @sec-mc-hp |
| hidden context | @sec-ac-borda |
| hidden profile | @sec-ds-hidden |
| history | @sec-cv-lossy |
| Holacracy | @sec-pw-flat |
| homogenization | @sec-md-risks |
| house monotone | @sec-al-apportionment |

### I {#sec-terms-i}

| Term | See |
|---|---|
| I-confluent | @sec-na-invariant |
| I-valid | @sec-na-invariant |
| ideal point | @sec-mn-agenda |
| ideal types (Idealtypen) | @sec-lg-weber |
| ideological amplification | @sec-ds-polarization |
| impartial culture | @sec-mj-cycle-odds |
| impasse | @sec-bg-limit |
| incrementalism | @sec-ag-incremental |
| independence | @sec-ja-impossibility |
| independence | @sec-jt-theorem |
| independence of clones | @sec-ac-axioms |
| independence of equivalent utility representations | @sec-bg-nash |
| independence of irrelevant alternatives (@sec-arrow) | @sec-ar-setup |
| independence of irrelevant alternatives (@sec-bargaining) | @sec-bg-nash |
| independent (@sec-part-truth) | @sec-jt-theorem |
| independent correctness | @sec-pt-correlated |
| index | @sec-rf-log |
| individual monotonicity | @sec-bg-ks |
| individual rationality | @sec-bg-nash |
| influence | @sec-si-degroot |
| information cascade | @sec-si-cascade |
| information sampling model | @sec-ds-why |
| informative voting | @sec-jt-strategic |
| inheritability hypothesis | @sec-mn-agenda-limits |
| initiator | @sec-ld-aae |
| instance | @sec-rf-log |
| instant-runoff voting | @sec-mj-rules |
| institutional friction | @sec-ag-punctuated |
| Integrative Election Process | @sec-pw-flat |
| integrity | @sec-vd-external |
| intentional subject | @sec-ja-agency |
| inter-agent misalignment | @sec-pt-failures |
| inter-rater reliability | @sec-pt-failures |
| interactive consistency | @sec-bz-problem |
| interfere | @sec-ld-epaxos |
| internal knowledge consistency | @sec-cv-limits |
| internal network | @sec-of-cycle |
| interval validity | @sec-vd-approx |
| invariant | @sec-na-invariant |
| inverse majority rule | @sec-mj-two |
| iron law of oligarchy | @sec-pw-iron-law |

### J {#sec-terms-j}

| Term | See |
|---|---|
| jailbreak | @sec-ac-pluralistic |
| join semilattice | @sec-na-conditions |
| joint consensus | @sec-rf-membership |
| joint performance | @sec-mc-hp |
| judgment set | @sec-ja-framework |
| jury theorem | @sec-jury |
| justified representation | @sec-al-jr |

### K {#sec-terms-k}

| Term | See |
|---|---|
| Kendall tau distance | @sec-mj-mle |
| know or guess | @sec-pt-correlated |
| Kuhn-loss | @sec-rv-science |
| kurtosis | @sec-ag-punctuated |

### L {#sec-terms-l}

| Term | See |
|---|---|
| L-kurtosis | @sec-ag-punctuated |
| landscape | @sec-mc-hp |
| language model | @sec-cp-shift |
| largest remainder method | @sec-al-apportionment |
| last call | @sec-mg-rough |
| last come, first served | @sec-cp-queue |
| law of comparative judgment | @sec-ac-pairwise |
| leader (@sec-part-coordination) | @sec-log |
| Leader Append-Only | @sec-rf-raft |
| Leader Completeness | @sec-rf-raft |
| learner | @sec-px-problem |
| least upper bound | @sec-na-conditions |
| legality (Legalität) | @sec-lg-weber |
| legitimacy | @sec-legitimacy |
| leptokurtic | @sec-ag-punctuated |
| lexicographic dictatorship | @sec-bg-nash |
| linear social choice | @sec-ac-axioms |
| linear view change | @sec-bz-hotstuff |
| liquid democracy | @sec-al-who |
| liveness | @sec-im-models |
| local mechanism | @sec-al-who |
| lock (@sec-part-coordination) | @sec-im-escape |
| lock-in (@sec-part-organization) | @sec-rv-march |
| lock-step | @sec-ld-random-priority |
| locked | @sec-ld-benor |
| log entry | @sec-rf-log |
| Log Matching | @sec-rf-raft |
| logical clocks | @sec-im-replication |
| logrolling | @sec-bg-logrolling |
| loyalty | @sec-vx-exit |
| lure model | @sec-pt-correlated |

### M {#sec-terms-m}

| Term | See |
|---|---|
| majority | @sec-px-quorum |
| majority consistency | @sec-ac-axioms |
| majority judgment | @sec-ar-ballots |
| majority rule | @sec-mj-two |
| Mallows model | @sec-mj-mle |
| manipulate | @sec-mn-example |
| maximal fairness | @sec-al-who |
| Mean-Subsequence-Reduced (MSR) | @sec-pt-byzantine |
| median line | @sec-mn-agenda |
| median validity | @sec-vd-approx |
| median voter | @sec-mj-single-peaked |
| mediator | @sec-mediators |
| membership change | @sec-rf-membership |
| merge | @sec-na-sec |
| message buffer | @sec-im-flp |
| Method of Equal Shares | @sec-al-pb |
| minimal liberalism | @sec-ar-liberal |
| minimal winning cabinet | @sec-vx-veto |
| minimally connected | @sec-ja-arrow |
| minority influence | @sec-ds-dissent |
| miscoordination | @sec-cp-risks |
| mixed equilibrium | @sec-cv-focal |
| mixed strategy | @sec-cv-focal |
| monotonic | @sec-na-calm |
| monotonic semilattice | @sec-na-conditions |
| monotonicity | @sec-mj-two |
| multi-agent system | @sec-cp-risks |
| multi-armed bandit | @sec-rv-zollman |
| multi-winner approval voting | @sec-al-committee |
| multi-winner voting | @sec-al-model |
| multiagent debate (@sec-part-ai) | @sec-pt-debate |
| mutual adjustment | @sec-pw-mechanisms |
| mutual knowledge | @sec-cv-common-knowledge |
| myopia | @sec-rv-myopia |

### N {#sec-terms-n}

| Term | See |
|---|---|
| Nash equilibrium | @sec-cv-focal |
| net energy load | @sec-ag-garbage |
| neutrality | @sec-mj-two |
| no-op | @sec-rf-log |
| noise | @sec-ds-remedies |
| nominal group | @sec-mc-delphi |
| non-dictatorship | @sec-ar-setup |
| nonfaulty | @sec-im-flp |
| normal science | @sec-rv-science |
| NP-hard | @sec-mn-hard |
| null step | @sec-im-flp |

### O {#sec-terms-o}

| Term | See |
|---|---|
| obedience (Gehorsam) | @sec-lg-weber |
| Objection | @sec-pw-flat |
| observed-remove set | @sec-na-types |
| odds | @sec-jt-competence |
| OLC | @sec-ar-cardinal |
| oligarchic rule | @sec-ar-limits |
| oligarchy (@sec-part-preference) | @sec-ar-infinite |
| omission fault | @sec-im-models |
| ONC | @sec-ar-cardinal |
| ONC+0 | @sec-ar-cardinal |
| operation-based | @sec-na-conditions |
| opinions | @sec-jt-independence |
| optimistic responsiveness | @sec-bz-hotstuff |
| oral messages | @sec-bz-bound |
| order fairness | @sec-of-order |
| ordering indicator | @sec-of-oligarchy |
| ordering linearizability | @sec-of-oligarchy |
| ordering unanimity | @sec-of-oligarchy |
| organizational code | @sec-rv-march |
| organizational slack | @sec-ag-sequential |
| organized anarchies | @sec-ag-garbage |
| outside option | @sec-bg-outside |
| overlapping consensus | @sec-mg-overlapping |
| oversight | @sec-ag-garbage |

### P {#sec-terms-p}

| Term | See |
|---|---|
| pairwise majority consistency | @sec-ac-axioms |
| paradigm | @sec-rv-science |
| paradox of vote trading | @sec-bg-logrolling |
| parameter server | @sec-pt-byzantine |
| Pareto optimality | @sec-bg-nash |
| Pareto principle | @sec-ar-setup |
| Pareto set | @sec-mn-agenda |
| Pareto validity | @sec-of-preferential |
| partial synchrony | @sec-im-models |
| partially correct | @sec-im-flp |
| participatory budgeting | @sec-al-model |
| partition | @sec-cv-aumann |
| party | @sec-bz-quality |
| path-connected | @sec-ja-arrow |
| payoff | @sec-cv-focal |
| payoff model | @sec-md-delegates |
| peer production | @sec-pw-iron-law |
| perceived procedural fairness | @sec-lg-justice |
| persistent state | @sec-rf-raft |
| persona | @sec-md-delegates |
| persuasive arguments | @sec-ds-polarization |
| phantom voter | @sec-ar-domain |
| phase | @sec-ld-benor |
| Phragmén's sequential rule | @sec-al-committee |
| PI | @sec-jt-independence |
| pivotal | @sec-jt-strategic |
| pluralistic alignment | @sec-ac-pluralistic |
| plurality rule | @sec-mj-borda |
| PN-counter | @sec-na-types |
| poisoning | @sec-ac-strategic |
| policy entrepreneurs | @sec-ag-streams |
| policy window | @sec-ag-streams |
| polynomial time | @sec-mn-hard |
| population monotone | @sec-al-apportionment |
| population protocol | @sec-ld-aae |
| positive gain | @sec-al-who |
| positive responsiveness | @sec-mj-two |
| possible world | @sec-cv-common-knowledge |
| posterior | @sec-cv-aumann |
| pre-prepare | @sec-bz-pbft |
| prediction market | @sec-mc-delphi |
| preference agenda | @sec-ja-arrow |
| preference aggregation | @sec-prologue-three |
| preference aggregation rule | @sec-ar-setup |
| preference learning | @sec-alignment-choice |
| preference model | @sec-ac-rlhf |
| preference profile | @sec-mj-cycle |
| preference-consistent evaluation | @sec-ds-why |
| premise-based | @sec-ja-paradox |
| premortem | @sec-ds-remedies |
| prepare | @sec-bz-pbft |
| prepare request | @sec-px-protocol |
| prepared | @sec-bz-pbft |
| primary | @sec-bz-pbft |
| prior | @sec-cv-aumann |
| private cause | @sec-jt-independence |
| private signal | @sec-jt-strategic |
| probabilistic indistinguishability | @sec-vd-false |
| probabilistic opinion pooling | @sec-ja-limits |
| problem activity | @sec-ag-garbage |
| problem latency | @sec-ag-garbage |
| problem solver | @sec-mc-hp |
| procedural justice | @sec-lg-justice |
| processes | @sec-im-models |
| profile | @sec-ja-framework |
| profile of votes | @sec-mj-two |
| promise | @sec-px-protocol |
| the promise rule | @sec-px-protocol |
| proof of work | @sec-bz-open |
| propensity score | @sec-lg-justice |
| proportional approval voting | @sec-al-committee |
| proportional solution | @sec-bg-units |
| proposal | @sec-px-problem |
| proposer | @sec-px-problem |
| proposition-wise majority | @sec-ja-framework |
| proxy | @sec-lg-losers |
| public event | @sec-cv-common-knowledge |
| pull request limit | @sec-cp-queue |
| punctuated equilibrium | @sec-ag-punctuated |
| pure proceduralism | @sec-lg-tension |
| pure strategy | @sec-cv-focal |
| Purpose | @sec-pw-flat |

### Q {#sec-terms-q}

| Term | See |
|---|---|
| quadratic voting | @sec-ar-ballots |
| Qualitative Validity | @sec-vd-false |
| quality | @sec-vd-quality |
| quasi-resolution of conflict | @sec-ag-sequential |
| quorum | @sec-px-quorum |
| quorum certificate (QC) | @sec-bz-hotstuff |
| quota | @sec-al-apportionment |
| quota method | @sec-al-apportionment |
| quotas | @sec-al-who |

### R {#sec-terms-r}

| Term | See |
|---|---|
| random oracle model | @sec-vd-quality |
| range | @sec-mn-gs |
| range of tolerance | @sec-mg-consent |
| range reduction effect | @sec-si-experiments |
| Ratifiers | @sec-pw-flat |
| rational (@sec-part-preference) | @sec-of-bar |
| rational (@sec-part-truth) | @sec-jt-strategic |
| rational unity | @sec-ja-agency |
| reachable | @sec-im-flp |
| receive-order fairness | @sec-of-cycle |
| reducible | @sec-ld-omega |
| regression discontinuity | @sec-lg-losers |
| reject | @sec-si-cascade |
| reliable broadcast | @sec-ld-dag |
| replica | @sec-im-replication |
| replicated log | @sec-rf-log |
| RequestVote | @sec-rf-raft |
| resolution | @sec-ag-garbage |
| responder | @sec-ld-aae |
| revelation principle | @sec-mn-gibbard |
| reward model | @sec-alignment-choice |
| risky shift | @sec-ds-polarization |
| Role | @sec-pw-flat |
| rough consensus | @sec-mg-rough |
| round | @sec-ld-benor |
| run | @sec-cv-lossy |
| rushing | @sec-bz-quality |

### S {#sec-terms-s}

| Term | See |
|---|---|
| safety | @sec-im-models |
| satisfaction with democracy | @sec-lg-losers |
| satisficing | @sec-ag-attention |
| schedule | @sec-im-flp |
| scheduler | @sec-im-flp |
| scissors effect | @sec-lg-losers |
| scoring rule | @sec-mj-borda |
| screening | @sec-cp-queue |
| the second half | @sec-cp-hypothesis |
| Secretary | @sec-pw-flat |
| selection algorithm | @sec-al-who |
| self-managing work teams | @sec-pw-flat |
| self-play | @sec-pt-debate |
| selfish mining | @sec-bz-quality |
| sequential attention | @sec-ag-sequential |
| sequential equilibrium | @sec-bg-limits |
| servers | @sec-rf-raft |
| shared and exclusive state | @sec-na-invariant |
| shared coin | @sec-ld-benor |
| shared information | @sec-ds-hidden |
| SI | @sec-jt-independence |
| sincere voting (@sec-part-preference) | @sec-mn-example |
| sincere voting (@sec-part-truth) | @sec-jt-strategic |
| single-decree Paxos | @sec-paxos |
| single-peaked preferences | @sec-mj-single-peaked |
| slate | @sec-md-generative |
| slow path | @sec-ld-epaxos |
| social belief | @sec-si-cascade |
| social choice function | @sec-ar-ballots |
| social comparison | @sec-ds-polarization |
| social decision function | @sec-ar-liberal |
| social fork | @sec-vx-healthy |
| social good | @sec-cv-ritual |
| social influence effect | @sec-si-experiments |
| social ordering | @sec-ar-setup |
| social welfare function (@sec-part-preference) | @sec-ar-setup |
| social welfare functional | @sec-ar-cardinal |
| socialization | @sec-rv-march |
| solution coefficient | @sec-ag-garbage |
| solutions (@sec-part-organization) | @sec-ag-garbage |
| sophisticated voting | @sec-mn-agenda |
| sortition | @sec-allocation |
| spatial myopia | @sec-rv-myopia |
| split | @sec-si-bounded |
| split brain | @sec-rf-membership |
| standard agenda | @sec-mn-agenda |
| state (@sec-part-truth) | @sec-jt-independence |
| state machine | @sec-im-replication |
| state machine replication | @sec-im-replication |
| State Machine Safety | @sec-rf-raft |
| state-based | @sec-na-sec |
| staticized group | @sec-mc-delphi |
| stationary strategies | @sec-bg-limits |
| step | @sec-im-flp |
| strategic voting (@sec-part-truth) | @sec-jt-strategic |
| strategy | @sec-cv-focal |
| strategy-proof | @sec-mn-example |
| streams | @sec-ag-streams |
| strength | @sec-ac-pairwise |
| strict | @sec-cv-focal |
| strong eventual consistency | @sec-na-sec |
| strong individual rationality | @sec-bg-units |
| strong Pareto | @sec-ar-cardinal |
| strong Pareto optimality | @sec-bg-nash |
| strong validity | @sec-vd-weak |
| strongly connected (@sec-influence) | @sec-si-degroot |
| strongly connected (@sec-judgment) | @sec-ja-arrow |
| strongly connected component | @sec-of-cycle |
| strongly eventually consistent (SEC) | @sec-na-sec |
| structure-induced equilibrium | @sec-mn-agenda-limits |
| subgame-perfect equilibrium | @sec-bg-alternating |
| success trap | @sec-rv-myopia |
| superforecaster | @sec-mc-forecasters |
| superior group | @sec-rv-march |
| supermajority rule | @sec-mj-two |
| Sybil attack | @sec-bz-open |
| symmetric proportional solution | @sec-bg-units |
| symmetry | @sec-bg-nash |
| synchronous | @sec-im-models |
| system | @sec-cv-lossy |
| system design issues | @sec-pt-failures |
| systematicity | @sec-ja-impossibility |

### T {#sec-terms-t}

| Term | See |
|---|---|
| task verification | @sec-pt-failures |
| temporal myopia | @sec-rv-myopia |
| Tension | @sec-pw-flat |
| termination | @sec-im-models |
| terms | @sec-rf-raft |
| threshold coin | @sec-vd-quality |
| threshold logical clock (TLC) | @sec-ld-random-priority |
| threshold of reasonable doubt | @sec-jt-strategic |
| threshold signatures | @sec-ld-dag |
| ticks | @sec-rf-election |
| tie | @sec-ag-garbage |
| timing model | @sec-im-models |
| top cycle | @sec-mj-cycle-odds |
| totally correct in spite of one fault | @sec-im-flp |
| trace | @sec-of-oligarchy |
| tracking | @sec-mc-forecasters |
| transient diversity | @sec-rv-zollman |
| triple-wise value restriction | @sec-ar-domain |
| trusts | @sec-ld-omega |
| truth-tracking | @sec-prologue-three |
| two generals problem | @sec-im-two-generals |
| two-round runoff | @sec-mj-rules |
| tyranny of structurelessness | @sec-pw-structureless |
| tyranny of the largest minority | @sec-al-pb |

### U {#sec-terms-u}

| Term | See |
|---|---|
| UI | @sec-jt-independence |
| ultrafilter | @sec-ar-infinite |
| unanimity | @sec-jt-strategic |
| unanimity (@sec-part-preference) | @sec-ar-setup |
| unanimity principle (@sec-part-truth) | @sec-ja-arrow |
| univalent | @sec-im-flp |
| universal domain | @sec-mj-two |
| unshared information | @sec-ds-hidden |
| utility | @sec-bg-problem |

### V {#sec-terms-v}

| Term | See |
|---|---|
| valence | @sec-im-flp |
| 0-valent | @sec-im-flp |
| 1-valent | @sec-im-flp |
| validated Byzantine agreement | @sec-vd-external |
| validation data | @sec-vd-external |
| validity (@sec-part-coordination) | @sec-im-models |
| validity claim | @sec-mg-deliberative |
| veto players | @sec-vx-veto |
| veto rule | @sec-mn-hard |
| view change | @sec-bz-pbft |
| views | @sec-bz-pbft |
| voice | @sec-vx-exit |
| vote trading | @sec-bg-logrolling |
| voter | @sec-mj-two |

### W {#sec-terms-w}

| Term | See |
|---|---|
| wave | @sec-ld-dag |
| weak Condorcet winner | @sec-mj-cycle |
| weak liveness | @sec-of-cycle |
| weak validity | @sec-vd-weak |
| weakest | @sec-ld-omega |
| welfare function (@sec-part-ai) | @sec-md-statements |
| wheel | @sec-rv-zollman |
| winner monotonicity | @sec-ac-axioms |
| winner-loser gap | @sec-lg-losers |
| winning | @sec-ja-arrow |
| winset | @sec-vx-veto |
| wisdom of crowds | @sec-si-experiments |
| wise | @sec-si-wise |
| worker | @sec-pt-byzantine |

### Y {#sec-terms-y}

| Term | See |
|---|---|
| yolk | @sec-mn-agenda |

<!-- terms:end -->
