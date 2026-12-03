---
status: done
synopsis: "The different meanings of one word in each part, the concepts that correspond in the chapters' comparison tables, and the book's terms in English and Chinese."
---
# Terms side by side {#sec-terms}

Each chapter of this book uses the vocabulary of only one discipline, and the same word may mean something else in another part. This page puts the chapters' uses side by side for reference across chapters. It has three parts: the meanings of one word in each part, the concepts that correspond in the chapters' comparison tables, and the book's terms in English and Chinese. Each item points to the section that gives it and is not defined again here.

## One word, different meanings {#sec-terms-same-word}

@tbl-terms-same-word is arranged by word, each given in English with the Chinese of the original; where English uses different words for its meanings, each row names the one used there. Each row is one meaning of the word in one part and points to the section that gives this meaning; where one part has two meanings, they take two rows. The table lists only the parts in which the book gives the word a meaning.

::: {.table #tbl-terms-same-word title="The meanings of one word in each part"}
| Word | Its meanings in each part |
|---|---|
| **Consensus** (共识) | In @sec-part-coordination, a technical problem: the correct processes agree on a value, satisfying agreement, validity, and termination (@def-im-consensus) |
|  | In @sec-part-organization, several different things: a norm that all those affected could agree to in rational discourse; political principles that different doctrines support, each for its own reasons; and institutions of power sharing. It is also a decision in which every issue has been addressed and that those doing the work actively support, and a proposal that no one in the circle objects to. And it is the conflictual consensus of adversaries, who share only the two principles of liberty and equality (@tbl-mg-meanings). In paraphrasing Fogel, it means that someone proposes that consensus has been reached and no one objects (@sec-vx-fork) |
|  | In @sec-part-ai, the two senses above: which meaning in @tbl-mg-meanings a mediator computes, if any (@tbl-md-meanings); Krum is not consensus in the sense of @def-im-consensus (@sec-pt-byzantine) |
|  | In @sec-part-ai, also Polis's group-aware consensus: the product of the probabilities that a comment wins agreement in each opinion group (@sec-md-bridging) |
| **Coordination** (协调) | In the prologue (@sec-prologue-three) and @sec-part-coordination, the coordination problem: the parties want the same outcome, any choice will do, and all that matters is that everyone lands on the same option (@sec-conventions) |
|  | In @sec-part-organization, in the organizational sense, managing dependencies among activities (Malone and Crowston, @sec-na-public), for example the five coordinating mechanisms (@sec-pw-mechanisms) |
|  | In @sec-part-organization, in the machine sense, machines exchanging messages to make sure that all the relevant messages have been received (@def-na-calm) |
|  | In @sec-part-ai, miscoordination: the parties have a mutual and clear objective, yet their behavior does not align (@sec-cp-risks) |
| **Consent**, **unanimity** (同意, 一致同意), **the unanimity principle** (一致同意原则); 同意 alone is **agree** where Part IV compares the meanings of consensus, and **consent** in consent decision-making and for Buchanan and Tullock | In @sec-part-preference, unanimity: whatever everyone strictly prefers, society strictly prefers too; Geanakoplos calls the Pareto principle unanimity (@sec-ar-setup) |
|  | In @sec-part-truth, unanimity: conviction requires all the jurors to vote to convict (@sec-jt-strategic); and the unanimity principle: a proposition that everyone accepts, the group accepts too (@sec-ja-arrow) |
|  | In @sec-part-organization, consent decision-making, which turns on whether anyone in the circle objects (@sec-mg-consent); and the rules of Buchanan and Tullock, which require a given share of the members to consent to a collective action (@sec-vx-calculus) |
| **Agreement**, **unanimity**, **consistency** (一致) | In @sec-part-coordination, agreement: no two correct processes decide different values (@def-im-consensus) |
|  | In @sec-part-preference, unanimity: the voters' preferences are the same; it has no counterpart in the agreement of @sec-part-coordination (@sec-of-table) |
|  | In @sec-part-truth, a consistent judgment set: some assignment of truth values makes all the accepted propositions true (@sec-ja-framework) |
|  | In @sec-part-organization, mostly unanimity. @sec-no-agreement takes agreement in a broader sense: a group adopts only one decision on a matter, not necessarily unanimously. The "consistent" of the CALM theorem means that a program is confluent (@def-na-calm) |
| **Validity** (有效性) | In @sec-part-coordination, a constraint on the decided value: it is the input of some process (@def-im-consensus); stronger conditions are in @sec-validity |
|  | In @sec-part-organization, Habermas's validity claims: claims argued for in discourse, to persuade all the interlocutors to accept them (@sec-mg-deliberative) |
|  | In @sec-part-organization, also the validity of a norm: a norm is valid only if all those affected could agree to it in rational discourse (@sec-mg-deliberative) |
| **Independence** (独立) | In @sec-part-coordination, independence of faults: $3f + 1$ counts replicas that fail independently of one another (@sec-bz-motive) |
|  | In @sec-part-truth, the probabilistic independence of opinions, in four kinds by what is conditioned on: PI, CI, SI, and UI (@sec-jt-independence). The independence that looks at each proposition separately is a condition on aggregation rules (@sec-ja-impossibility). In forecasting tournaments, "independent" is the name of an experimental condition, in which forecasters cannot see others' forecasts (@sec-mc-forecasters) |
|  | In @sec-part-ai, the four kinds of @sec-part-truth: repeated samples from the same model satisfy PI and CI, but not SI and UI (@sec-pt-self-consistency) |
|  | In @sec-part-ai, also independence of clones, a requirement on aggregation rules: adding an alternative nearly identical to an existing one does not change which non-clone alternative wins. It is of the same kind as independence of irrelevant alternatives, and not one of the four kinds above (@sec-ac-axioms) |
| **Independence of irrelevant alternatives** (无关选项独立) | In @sec-part-preference, Arrow's condition: society's ranking of a pair of alternatives depends only on each person's ranking of that pair (@sec-ar-setup) |
|  | In @sec-part-preference, Nash's axiom of the same name: when the feasible set shrinks and the solution is still in it, the solution does not change (@sec-bg-nash) |
| **Diversity** (多样性) | In @sec-part-truth, three meanings: the spread among estimates (@sec-mc-averaging, @sec-si-experiments); the share of positions at which heuristics differ (Hong and Page, @sec-mc-diversity); and differences in perspective among the people taking part in a decision (Landemore, @sec-jt-epistemic) |
|  | In @sec-part-organization, transient diversity: diversity kept long enough that people do not give up a theory too early, but not so long that it prevents convergence (Zollman, @sec-rv-zollman) |
| **Competence**, **ability** (能力) | In @sec-part-truth, competence: the probability of judging correctly (@sec-jt-theorem) |
|  | In @sec-part-truth, ability: the expected value of the point at which a solver stops when searching alone (@sec-mc-diversity) |
| **Leader** (领导者) | In @sec-part-coordination, the process in a protocol that drives progress, used to save the repeated first phase (@sec-log); it has no interests of its own and can be replaced at any time (@sec-ld-limits) |
|  | In @sec-part-organization, the people who hold positions (@sec-power) |
| **Agenda** (议程) | In @sec-part-preference, the order of the votes: which alternatives are put to a vote, and in what order they are voted on two at a time (@sec-mn-agenda) |
|  | In @sec-part-truth, the set of propositions on which judgments are made, closed under negation (@sec-ja-framework) |
|  | In @sec-part-organization, the issues an organization actually attends to over a period (@sec-agenda) |
|  | In @sec-part-ai, the meaning of @sec-part-preference: the model that drafts statements decides which alternatives appear among the candidates (@sec-md-risks) |
| **Fair**, **fairness** (公平) | In @sec-part-coordination, fair share: in the proof of the theorem, the number of copies of a value in the sub-multiset $M$ divided by $n - f$ (@sec-vd-false) |
|  | In @sec-part-preference, the intuitive requirement of order fairness: if enough nodes receive one transaction before another, the first should come before the second in the output log (@sec-of-order). Also maximal fairness in selecting the members of a citizens' assembly: subject to the quotas, the probabilities of being selected are made as equal as possible for everyone in the pool (@sec-al-who) |
|  | In @sec-part-organization, the fair share of a budget: increments are divided among agencies roughly by fair shares; it has the same name as the fair share of @sec-part-coordination, but is unrelated to it (@sec-ag-incremental) |
|  | In @sec-part-organization, also people's views of whether an outcome is fair, measured separately from whether the procedure was fair (@sec-lg-justice) |
| **Strongly connected** (强连通) | In @sec-part-preference, a strongly connected component: a maximal set of vertices of a directed graph that can all reach one another (@sec-of-cycle) |
|  | In @sec-part-truth, a strongly connected agenda: minimally connected and path-connected, a condition on the logical relations among propositions (@sec-ja-arrow) |
|  | In @sec-part-truth, a strongly connected network: following the arrows of influence, one can get from anyone to anyone else (@sec-si-degroot) |
| **Sincere voting** (如实投票), **strategic voting** (策略性投票); 如实 alone is **truthful** for reporting, relaying, or filling in a ballot (Parts I to III), and **sincere** for voting or stating one's views | In @sec-part-preference, sincere voting: handing in one's true ranking (@sec-mn-example); under an agenda, voting in each round for the alternative one prefers (@sec-mn-agenda). Misreporting to get a better outcome is called manipulation (@def-mn-manipulation) |
|  | In @sec-part-truth, sincere voting means voting, on one's own signal alone, for the answer that seems more likely to be correct, unlike informative voting, in which the votes pass the signals on in full. Strategic voting means a best response to how the others vote, for the sake of the group choosing correctly, not of self-interest (@sec-jt-strategic) |
| **Rational** (理性的) | In @sec-part-preference, the rational nodes of the BAR model: self-interested, they deviate from the protocol only when doing so increases their net utility (@sec-of-bar) |
|  | In @sec-part-truth, a profile of voting strategies is rational if it is a Nash equilibrium: nobody can change how they vote and make the group more likely to choose correctly (@sec-jt-strategic) |
| **Social welfare function** (社会福利函数), **welfare function** (福利函数) | In @sec-part-preference, the social welfare function: a rule that satisfies universal domain and social ordering, from profiles of rankings to a social ranking (@def-ar-swf) |
|  | In @sec-part-ai, the welfare function: a function from a set of cardinal approvals to a number; Bakker et al. call it a social welfare function (@sec-md-statements) |
| **Candidate**, **slate** (候选) | In @sec-part-coordination, candidate: one of the three states of a Raft server (@sec-rf-raft) |
|  | In @sec-part-preference, candidate: in committees and participatory budgeting, an object that can be chosen into the set, each with its own cost (@sec-al-model); the objects that voters rank in the abstract model are called alternatives (@sec-mj-cycle) |
|  | In @sec-part-ai, slate: the $k$ statements chosen, with repetition allowed, which amounts to a committee (@sec-md-generative) |
| **Alternative**, **solution** (方案) | In @sec-part-preference, what is put to a vote in the agenda and spatial models (@sec-mn-agenda) |
|  | In @sec-part-organization, in the garbage can model, a ready-made product or practice, which appears only as a solution coefficient (@sec-ag-garbage) |
|  | In @sec-part-ai, the garbage can sense: a cheap proposal can count as a solution, or as a burden on review (@sec-cp-garbage) |
| **Norm**, **normative**, **specification**, **code** (规范) | In @sec-part-organization, "normative" asks whether a form of domination deserves to be obeyed, not what people actually believe (@sec-lg-weber). Habermas says that a norm can claim to be valid only if all those affected could agree to it (@sec-mg-deliberative) |
|  | In @sec-part-organization, an interface specification: what the two groups designing adjacent parts must agree on (Conway, @sec-na-modules) |
|  | In @sec-part-organization, also short for the organizational code, the organization's set of beliefs about reality (March, @sec-rv-march) |
| **Fork** (分叉) | In @sec-part-organization, taking a copy of the source code to start a project that competes with the original (Fogel, @sec-vx-fork). Hard forks are told apart from social forks, and a hard fork is not the same thing as a "hard fork" in a blockchain (@sec-vx-healthy) |
|  | In @sec-part-ai, mostly the social fork of @sec-vx-healthy: a public copy of a repository on a platform, in which changes may stay without a pull request being opened (@sec-cp-hypothesis) |
| **Debate** (辩论) | In @sec-part-ai, the multiagent debate of Du et al.: several model instances first answer separately, then read the other instances' responses and revise their own (@sec-pt-debate) |
|  | In @sec-part-ai, the debate of Irving et al.: a training scheme in which two agents take turns making statements, and a person judges which side gave the more true and useful information (@sec-pt-debate) |
| **Oligarchy** (寡头) | In @sec-part-preference, the oligarchic rule: what a group of people unanimously strictly prefer, society strictly prefers, and each of them has a veto (@sec-ar-limits). Mihara sums up the characteristics of an oligarchy: with infinitely many voters, arbitrarily "small" (though still infinite) coalitions can decide the social preference (@sec-ar-infinite). Byzantine oligarchy: whatever the correct nodes give, the faulty nodes can decide the order of any pair of commands; it is unrelated to the oligarchic rule (@sec-of-oligarchy) |
|  | In @sec-part-organization, an organization falling into the hands of a few, unrelated to the two above (@sec-pw-iron-law) |
| **Lock** (锁定), **lock-in** (固化) | In @sec-part-coordination, lock: a process in a protocol locks a value (@sec-im-escape), and a HotStuff replica locks on a QC (@sec-bz-hotstuff) |
|  | In @sec-part-organization, lock-in: in repeated decisions, the practice adopted first, or the party that gained first, becomes harder and harder to replace (@sec-rv-march). It is close to lock only in the English (lock, lock-in), and the meanings are unrelated |
| **Event** (事件) | In the epistemic logic of @sec-part-coordination, the set of worlds in which a fact holds (@sec-cv-common-knowledge) |
|  | In the FLP model of @sec-part-coordination, a step of a process, determined by the process and the message it receives (@sec-im-flp) |
| **Approval**, **acceptance** (认可) | In @sec-part-preference, approval in approval voting: a ballot says only whether one approves, not how much (@sec-al-model) |
|  | In @sec-part-organization, Luhmann's "basic acceptance": that state decisions will, as a rule, be accepted (@sec-lg-procedure) |
|  | In @sec-part-ai, a degree of approval: the approval the reward model predicts is a number, not only 0 or 1 (@sec-md-statements) |
| **Conflict** (冲突) | In @sec-part-coordination, conflicting commands in EPaxos: commands that interfere, so that which is executed first changes the result (@sec-ld-epaxos) |
|  | In @sec-part-organization, concurrent updates that may each be correct but together violate some invariant (@sec-na-crdt-limits) |
|  | In @sec-part-ai, the meaning of @sec-part-organization: two proposals that together violate an invariant or do not merge (@sec-cp-hypothesis) |
|  | In @sec-part-ai, also the conflict of Hammond et al.: in a mixed-motive setting, any outcome that is not Pareto optimal (@sec-cp-risks) |
| **State** (状态) | In @sec-part-coordination, the state of a state machine: replicas that execute the same commands in the same order have the same state (@sec-im-replication) |
|  | In @sec-part-truth, the fact to be judged; a person judges correctly when the opinion equals the state (@sec-jt-independence) |
|  | In @sec-part-organization, shared and exclusive state: state that more than one party depends on, and whose concurrent valid changes may violate an invariant when merged (@def-na-shared) |
|  | In @sec-part-ai, both: @sec-cp-hypothesis uses the meaning of @sec-part-organization, and @sec-md-risks that of @sec-part-truth |
| **Correct** (正确) | In @sec-part-coordination, a correct process: a process that does not fail in a run, not a person whose opinion is correct (@sec-im-models) |
|  | In @sec-part-truth, judging correctly: the opinion equals the state (@sec-jt-independence) |
|  | In @sec-part-ai, both: the correct workers, as opposed to the Byzantine workers (@sec-pt-byzantine); and a model's answer being correct (@sec-pt-correlated) |
| **Dictator**, **dictatorial** (独裁) | In @sec-part-preference, the dictator of Arrow's theorem: whenever that person strictly prefers $x$ to $y$, society strictly prefers $x$ to $y$ (@sec-ar-setup) |
|  | In @sec-part-preference, also the node designated in advance for each round in the protocol of Melnyk et al., a role in the protocol, not the dictator of Arrow's theorem (@sec-of-preferential) |
|  | In @sec-part-ai, the dictatorial systems of Zhao et al.: one designated agent decides for all (@sec-pt-rules) |
| **Model** (模型) | From @sec-part-coordination to @sec-part-organization, a theoretical model: a stated set of assumptions within which alone the conclusions hold, for example the model of @thm-im-flp |
|  | In @sec-part-ai, also a language model (@sec-cheap-proposals). The "constructed models" fitted in @sec-pt-correlated are of the former kind, and where both are in one sentence, "language model" is written in full |
:::

These meanings cannot be exchanged between chapters. Where the same word appears in the comparison tables of two parts, the next section says, by the grades of those tables, whether its meanings correspond.

## Concepts that correspond {#sec-terms-correspondence}

@tbl-terms-correspondence combines five comparison tables, arranged by grade: @tbl-of-terms, @tbl-na-terms, @tbl-mc-independence, @tbl-rv-terms, and @tbl-pt-compare. The grades follow the wording of @tbl-rv-terms: "Exact" means that in some model of this book the two sides are the same mathematical object; "Similar" means that the structures are close but the conditions differ; "None" means that a concept on one side has no counterpart on the other. @tbl-of-terms and @tbl-na-terms say "some model of this chapter", and @tbl-rv-terms and @tbl-pt-compare say "some model of this book". @tbl-mc-independence has no grades. It states only what is similar and what differs, without saying that the two are the same, and its four rows stand apart at the end of the table. The whole of @tbl-pt-compare is the book's reading. Each row's explanation is taken from the source table, and the parenthesis at the end points to that table, where the basis of each row is given.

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
| Agreement ↔ unanimity | None: the same word in the original (一致); agreement says that the processes' outputs are the same, unanimity that the voters' preferences are the same (@tbl-of-terms) |
| Independence of faults (@sec-bz-motive) ↔ independence of irrelevant alternatives (@def-ar-swf) | None: the former is a premise of counting $f$, the latter a condition on aggregation rules (@tbl-of-terms) |
| Honest ↔ sincere voting (@sec-mn-example) | None: the former means a correct node, the latter voting by one's own preferences (@tbl-of-terms) |
| Merge function ↔ none on the side of organization theory | None: in the sources in organization theory of @sec-no-agreement, there is no merge rule agreed in advance that is commutative and idempotent (@tbl-na-terms) |
| Coordination (@def-na-calm) ↔ the coordination problem (@sec-prologue-three) | None: the same word; the former is machines communicating to make sure that all the relevant messages have been received, the latter is getting everyone onto the same option (@tbl-na-terms) |
| Legitimacy (@sec-legitimacy) ↔ the values not decided in Paxos (@sec-px-protocol) | None: a protocol does not ask whether processes that proposed other values accept the outcome; an organization's losers can object or leave (@tbl-rv-terms) |
| The meanings of consensus (@sec-meanings) ↔ agreement and validity (@def-im-consensus) | None: processes have no preferences and give no reasons (@tbl-rv-terms) |
| Forking (@sec-vx-fork) ↔ conflicting entries in a follower's log being replaced (@sec-rf-replication) | None: a fork creates a second version; the replaced entries were never committed, and the log still has only one version (@tbl-rv-terms) |
| Motives (@def-mn-manipulation, @sec-mn-limits) ↔ models | None (the book's reading): in the sources this book has read, the model side has no interests of its own that could correspond; whether models have interests, this book does not judge (@tbl-pt-compare) |
| Given the problem, judgments or errors are statistically independent ↔ replicas fail independently of one another | Not graded. What is similar: both require that failures not strike many members at once; the same evidence and the same code both cause common failures. What differs: the theorems of the protocols assume only that at most $f$ replicas fail, and independence is the condition that brings this premise close to reality. The independence of @sec-part-truth is written into the theorem, and the conclusion is a probability (@tbl-mc-independence) |
| Accuracy ↔ validity (@sec-validity) | Not graded. What is similar: both are requirements on the outcome, beyond everyone agreeing. What differs: the protocol itself has no standard of "right", while @sec-part-truth has an external true value (@tbl-mc-independence) |
| Statistical independence ↔ independence of irrelevant alternatives (@sec-ar-setup) | Not graded. What is similar: both are called independence, and both rule out a kind of dependence. What differs: independence of irrelevant alternatives is a requirement on the aggregation rule, while statistical independence is an assumption about the inputs, which no rule can guarantee. The independence of @sec-part-truth that looks at each proposition separately (@sec-judgment) is also a requirement on rules (@tbl-mc-independence) |
| Averaging and the majority treat everyone alike ↔ anonymity (@def-mj-may) | Not graded. What is similar: neither looks at who gave an opinion. What differs: May's theorem takes anonymity as a requirement a rule should meet; in @sec-part-truth, markets weight people by money and forecasting tournaments by results (@tbl-mc-independence) |
:::

Four correspondences in the five tables are graded Exact, and two of them come from @tbl-pt-compare and are the book's reading. No pair of concepts is graded differently in two tables. Some concepts with similar names appear in two tables, but each time beside something different. @tbl-of-terms grades independence of faults and independence of irrelevant alternatives as None. @tbl-mc-independence places statistical independence beside independence of irrelevant alternatives. What is similar is that both are called independence and both rule out a kind of dependence; what differs is that one is a requirement on rules and the other an assumption about inputs. @tbl-of-terms grades Byzantine faults as having no counterpart on the side of preference, while @tbl-pt-compare grades them as the exact counterpart of Byzantine workers.

Some comparison tables are not combined here. @tbl-vd-analogies carries concepts of @sec-part-coordination over to human organizations; every row is only an analogy, and none is graded. @tbl-pw-leader compares leaders in protocols and leaders in organizations item by item with the same grades (three Similar, two None), and the leaders row of @tbl-rv-terms summarizes it. @tbl-cp-modes and @tbl-pt-failures set the failure categories of two reports beside concepts of the earlier parts, and both are the book's reading. One side holds categories of failure, not concepts, and the tables state only what is close and where it does not hold, without grades, so they stay in their own chapters. @tbl-of-two-unanimities and @tbl-md-meanings compare concepts within one part, not across parts.

## Terms in English and Chinese {#sec-terms-glossary}

The table below lists the terms the chapters define, sorted by their English and grouped by initial letter; the "See" column points to the section that gives the definition. The English is the original name each chapter gives, in the form the English chapter prints, with a German name in brackets after the English; where a chapter gives no English, it is the book's fixed rendering. For a word that appears in @tbl-terms-same-word, each row names its part, or its chapter where one part has two meanings. Where such a word has only one row, its English matches only the meaning named, and its use in other parts is in that table.

<!-- terms:begin generated by tools/terms.ts from the chapters of zh/ and en/; not edited by hand: change a definition there, then run node tools/terms.ts -->

### A {#sec-terms-a}

| Term | Chinese | See |
|---|---|---|
| ability (@sec-mechanisms) | 能力 | @sec-mc-diversity |
| accept request | 接受请求 | @sec-px-protocol |
| acceptable | 可接受的 | @sec-im-escape |
| acceptor | 接受者 | @sec-px-problem |
| accepts | 接受 | @sec-px-protocol |
| access structure | 访问结构 | @sec-ag-garbage |
| Accountabilities | 职责 | @sec-pw-flat |
| administrative staff (Verwaltungsstab) | 行政班子 | @sec-lg-weber |
| admissible | 容许的 | @sec-im-flp |
| adopt | 采纳 | @sec-si-cascade |
| the adoption rule | 沿用规则 | @sec-px-protocol |
| adversary | 对手 | @sec-im-models |
| agenda (@sec-part-organization) | 议程 | @sec-agenda |
| agenda (@sec-part-preference) | 议程 | @sec-mn-agenda |
| agenda (@sec-part-truth) | 议程 | @sec-ja-framework |
| agenda control | 议程控制 | @sec-mn-agenda |
| agentic pull request | 智能体合并请求 | @sec-cp-shift |
| agents | 个体 | @sec-ld-aae |
| aggregation rule | 聚合规则 | @sec-ja-framework |
| agonism | 争胜 | @sec-mg-agonism |
| agreement | 一致性 | @sec-im-models |
| Alabama paradox | 阿拉巴马悖论 | @sec-al-apportionment |
| alternating offers | 轮流出价 | @sec-bg-alternating |
| alternative | 选项 | @sec-majority |
| altruistic | 利他的 | @sec-of-bar |
| Anchor Circle | 锚圈 | @sec-pw-flat |
| annotator | 标注者 | @sec-alignment-choice |
| anonymity | 匿名性 | @sec-mj-two |
| antagonism | 对抗 | @sec-mg-agonism |
| aperiodic | 非周期 | @sec-si-degroot |
| AppendEntries | 追加条目 | @sec-rf-raft |
| apportionment | 议席分配 | @sec-al-model |
| approval ballot | 认可选票 | @sec-al-model |
| approval voting | 认可投票 | @sec-ar-ballots |
| approximate agreement | 近似一致 | @sec-vd-approx |
| approximate majority | 近似多数 | @sec-ld-aae |
| approximation ratio | 近似比 | @sec-of-preferential |
| architecture decision record (ADR) | 架构决策记录 | @sec-rv-append |
| aspiration level | 期望水平 | @sec-ag-attention |
| asynchronous | 异步 | @sec-im-models |
| at least as up-to-date | 日志至少一样新 | @sec-rf-safety |
| attention | 注意力 | @sec-agenda |
| authenticators | 认证子 | @sec-bz-hotstuff |
| autorater | 自动评分者 | @sec-md-delegates |

### B {#sec-terms-b}

| Term | Chinese | See |
|---|---|---|
| backbone protocol | 骨干协议 | @sec-bz-quality |
| backdoor | 后门 | @sec-ac-strategic |
| backlog | 积压 | @sec-cp-queue |
| backward induction | 逆向归纳 | @sec-bg-alternating |
| balanced justified representation (BJR) | 平衡合理代表性 | @sec-md-generative |
| bargaining | 讨价还价 | @sec-bg-problem |
| beat | 多数胜 | @sec-mj-cycle |
| belief in legitimacy (Legitimitätsglaube) | 合法性信念 | @sec-lg-weber |
| belief merging | 信念合并 | @sec-ja-escape |
| best response | 最优反应 | @sec-cv-focal |
| bivalent | 二价的 | @sec-im-flp |
| bivalent | 二价 | @sec-ld-omega |
| blank | 空白 | @sec-ld-aae |
| block withholding | 扣住区块 | @sec-bz-quality |
| block-order fairness | 区块顺序公平 | @sec-of-cycle |
| bogus value | 虚假的值 | @sec-vd-false |
| Borda count | 博尔达计数 | @sec-mj-borda |
| bounded confidence | 有界信任 | @sec-si-bounded |
| bounded rationality | 有限理性 | @sec-ag-attention |
| breakdown | 中断 | @sec-bg-limit |
| bridging | 桥接 | @sec-md-bridging |
| bridging systems | 桥接系统 | @sec-md-bridging |
| Brier score | Brier 分数 | @sec-mc-forecasters |
| Byzantine democracy | 拜占庭民主 | @sec-of-oligarchy |
| Byzantine fault | 拜占庭故障 | @sec-im-models |
| Byzantine oligarchy | 拜占庭寡头 | @sec-of-oligarchy |
| Byzantine ordered consensus | 拜占庭有序共识 | @sec-of-oligarchy |
| Byzantine resilience | 拜占庭弹性 | @sec-pt-byzantine |

### C {#sec-terms-c}

| Term | Chinese | See |
|---|---|---|
| candidate | 候选人 | @sec-rf-raft |
| cautious | 谨慎的 | @sec-vd-approx |
| cautious shift | 谨慎转移 | @sec-ds-polarization |
| chain quality | 链质量 | @sec-bz-quality |
| chain-of-thought prompting | 思维链提示 | @sec-pt-self-consistency |
| chair | 主持人 | @sec-mg-rough |
| choice opportunity | 决策机会 | @sec-ag-garbage |
| choice shift | 选择转移 | @sec-ds-polarization |
| chosen / decided | 被决定 | @sec-px-problem |
| CI | 以共同原因为条件的独立 | @sec-jt-independence |
| circle | 圈 | @sec-mg-consent |
| Circle Lead | 圈负责人 | @sec-pw-flat |
| Circle Rep | 圈代表 | @sec-pw-flat |
| citizens' assembly | 公民大会 | @sec-al-who |
| CNC | 基数、不可比 | @sec-ar-cardinal |
| coding agent | 编程智能体 | @sec-cp-shift |
| collective rationality | 集体理性 | @sec-ja-impossibility |
| collectivise reason | 让理性集体化 | @sec-ja-agency |
| collectivist organization | 集体主义组织 | @sec-pw-structureless |
| collusion | 合谋 | @sec-cp-risks |
| commit | 提交 | @sec-bz-pbft |
| committed | 已提交 | @sec-rf-replication |
| common causes | 共同原因 | @sec-jt-correlation |
| common knowledge | 共同知识 | @sec-cv-common-knowledge |
| ε-common knowledge | ε-共同知识 | @sec-cv-limits |
| common p-belief | 共同的 p-信念 | @sec-cv-limits |
| common prefix | 共同前缀 | @sec-bz-quality |
| common-pool resource | 公共资源 | @sec-na-polycentric |
| communication not guaranteed | 不保证送达 | @sec-cv-lossy |
| commute | 可交换 | @sec-im-replication |
| competence (@sec-jury) | 能力 | @sec-jt-theorem |
| complete | 完备 | @sec-ja-framework |
| complete graph | 完全图 | @sec-rv-zollman |
| concern | 顾虑 | @sec-pw-flat |
| conclusion-based | 结论优先 | @sec-ja-paradox |
| concurrent | 并发的 | @sec-im-replication |
| Condorcet | 孔多塞 | @sec-mj-rules |
| Condorcet cycle | 孔多塞循环 | @sec-mj-cycle |
| Condorcet loser | 孔多塞输家 | @sec-mj-borda |
| Condorcet winner | 孔多塞赢家 | @sec-mj-cycle |
| Condorcet's paradox | 孔多塞悖论 | @sec-mj-cycle |
| confidence effect | 信心效应 | @sec-si-experiments |
| confidence level | 信任界限 | @sec-si-bounded |
| configuration | 配置 | @sec-im-flp |
| configuration | 构型 | @sec-pw-mechanisms |
| configuration | 成员配置 | @sec-rf-membership |
| conflict (@sec-part-ai) | 冲突 | @sec-cp-risks |
| confluent | 合流 | @sec-na-calm |
| confluent | 合流的 | @sec-na-calm |
| conformity | 从众 | @sec-si-asch |
| consensus (@sec-part-coordination) | 共识 | @sec-im-models |
| consensus democracy | 共识民主 | @sec-mg-power-sharing |
| consent decision-making | 同意决策 | @sec-mg-consent |
| consent round | 同意轮 | @sec-mg-consent |
| consistency check | 一致性检查 | @sec-rf-replication |
| consistent (@sec-part-truth) | 一致 | @sec-ja-framework |
| consistent broadcast | 一致广播 | @sec-vd-external |
| Constitutional AI | 宪法 AI | @sec-ac-rlhf |
| convention | 惯例 | @sec-cv-convention |
| convex hull | 凸包 | @sec-vx-veto |
| coordination (@sec-part-organization) | 协调 | @sec-na-calm |
| coordination equilibria | 协调均衡 | @sec-cv-convention |
| coordination problem | 协调问题 | @sec-prologue-three |
| coordinator | 协调者 | @sec-ld-rotate |
| core | 核心 | @sec-mn-agenda |
| correct | 正确的 | @sec-cv-lossy |
| correct process | 正确的进程 | @sec-im-models |
| correlated errors | 相关误差 | @sec-pt-correlated |
| crash fault | 崩溃故障 | @sec-im-models |
| critical index | 关键下标 | @sec-ld-omega |
| CUC | 基数、单位可比 | @sec-ar-cardinal |
| cycle | 环 | @sec-rv-zollman |

### D {#sec-terms-d}

| Term | Chinese | See |
|---|---|---|
| dealer | 分发者 | @sec-vd-external |
| deciding | 做出决定的 | @sec-im-flp |
| decision difficulty | 决策难度 | @sec-ag-garbage |
| decision gadget | 决策装置 | @sec-ld-omega |
| decision hygiene | 决策卫生 | @sec-ds-remedies |
| decision maker activity | 决策者活跃度 | @sec-ag-garbage |
| decision structure | 决策结构 | @sec-ag-garbage |
| decision-making costs | 决策成本 | @sec-vx-calculus |
| deductively closed | 演绎封闭 | @sec-ja-framework |
| default value | 默认值 | @sec-vd-weak |
| delegate | 代理人 | @sec-mediators |
| deliberation | 审议 | @sec-meanings |
| deliver | 交付 | @sec-of-cycle |
| dependency graph | 依赖图 | @sec-of-cycle |
| depolarization | 去极化 | @sec-ds-polarization |
| devil's advocates | 唱反调 | @sec-ds-dissent |
| diameter | 宽度 | @sec-vd-approx |
| dictator | 独裁者 | @sec-ar-setup |
| digital representative | 数字代表 | @sec-md-delegates |
| direct supervision | 直接监督 | @sec-pw-mechanisms |
| Dirichlet model | Dirichlet 模型 | @sec-pt-correlated |
| Dirichlet-compound-multinomial | Dirichlet 复合多项分布 | @sec-pt-debate |
| disagreement point | 谈判破裂点 | @sec-bg-problem |
| disciplinary matrix | 学科基质 | @sec-rv-science |
| discount factor | 贴现因子 | @sec-bg-alternating |
| discount rate | 贴现率 | @sec-bg-limit |
| discourse | 商谈 | @sec-mg-deliberative |
| discursive dilemma | 话语困境 | @sec-ja-paradox |
| disproportionate information processing | 不成比例的信息处理 | @sec-ag-punctuated |
| dissent | 异见 | @sec-ds-dissent |
| distinguished proposer | 指定的提议者 | @sec-px-liveness |
| distributional preference learning (DPL) | 分布型偏好学习 | @sec-ac-pluralistic |
| diverse approval | 多元认可 | @sec-md-bridging |
| diversity prediction theorem | 多样性预测定理 | @sec-mc-averaging |
| division of cognitive labor | 认知分工 | @sec-rv-division |
| divisor method | 除数法 | @sec-al-apportionment |
| do no harm | 无害 | @sec-al-who |
| doctrinal paradox | 教义悖论 | @sec-ja-paradox |
| Domains | 领域 | @sec-pw-flat |
| dominant strategy | 占优策略 | @sec-mn-gibbard |
| domination (Herrschaft) | 支配 | @sec-lg-weber |

### E {#sec-terms-e}

| Term | Chinese | See |
|---|---|---|
| easy | 容易的 | @sec-jt-independence |
| echo chamber | 回声室 | @sec-pt-debate |
| efficient markets | 有效市场 | @sec-mc-markets |
| election restriction | 选举限制 | @sec-rf-safety |
| Election Safety | 选举安全性 | @sec-rf-raft |
| election timeout | 选举超时 | @sec-rf-election |
| electronic mail game | 电子邮件博弈 | @sec-cv-limits |
| energy distribution | 精力分布 | @sec-ag-garbage |
| environment | 环境 | @sec-ld-omega |
| epistemic democracy | 认知民主 | @sec-jt-epistemic |
| epistemic instrumentalism | 认知工具主义 | @sec-lg-tension |
| epistocracy | 知识精英统治 | @sec-jt-epistemic |
| estimate | 估计值 | @sec-ld-benor |
| Euclidean preferences | 欧氏偏好 | @sec-mn-agenda |
| event (@sec-conventions) | 事件 | @sec-cv-common-knowledge |
| event (@sec-impossibility) | 事件 | @sec-im-flp |
| eventual common knowledge | 最终共同知识 | @sec-cv-limits |
| eventual consistency | 最终一致 | @sec-na-sec |
| eventual leader | 最终领导者 | @sec-ld-omega |
| eventually consistent (EC) | 最终一致的 | @sec-na-sec |
| eventually weak failure detector | 最终弱失效检测器 | @sec-ld-omega |
| exit | 退出 | @sec-vx-exit |
| expected payoff | 期望收益 | @sec-cv-focal |
| exploitation | 利用 | @sec-rv-march |
| exploration | 探索 | @sec-rv-march |
| extended justified representation | 扩展合理代表性 | @sec-al-jr |
| extends | 延续 | @sec-cv-lossy |
| external costs | 外部成本 | @sec-vx-calculus |
| external network | 外部网络 | @sec-of-cycle |
| external validity | 外部有效性 | @sec-vd-external |

### F {#sec-terms-f}

| Term | Chinese | See |
|---|---|---|
| fact | 事实 | @sec-cv-common-knowledge |
| failure detector | 失效检测器 | @sec-im-escape |
| failure detector history | 失效检测器历史 | @sec-ld-omega |
| failure detector module | 失效检测器模块 | @sec-ld-omega |
| failure model | 故障模型 | @sec-im-models |
| failure myopia | 忽视失败 | @sec-rv-myopia |
| failure pattern | 故障模式 | @sec-ld-omega |
| failure trap | 失败陷阱 | @sec-rv-myopia |
| fair share | 公平份额 | @sec-vd-false |
| false rejection | 误拒 | @sec-cp-queue |
| fast path | 快路径 | @sec-ld-epaxos |
| faulty | 有故障的 | @sec-im-flp |
| feasible set | 可行集 | @sec-bg-problem |
| few-shot prompting | 少样本提示 | @sec-pt-self-consistency |
| first come, first served | 先到先审 | @sec-cp-queue |
| the first half | 前一半 | @sec-cp-hypothesis |
| fixed point | 不动点 | @sec-cv-common-knowledge |
| flight | 逃离 | @sec-ag-garbage |
| focal point | 聚焦点 | @sec-cv-focal |
| follower | 跟随者 | @sec-rf-raft |
| fork (@sec-part-organization) | 分叉 | @sec-vx-fork |
| forkability | 可分叉性 | @sec-vx-fork |
| fragile | 脆弱 | @sec-si-cascade |
| free rider problem | 搭便车问题 | @sec-vx-exit |
| free will | 自由意志 | @sec-of-oligarchy |

### G {#sec-terms-g}

| Term | Chinese | See |
|---|---|---|
| G-counter | G-计数器 | @sec-na-types |
| game form | 博弈形式 | @sec-mn-gibbard |
| garbage can model | 垃圾桶模型 | @sec-ag-garbage |
| generative social choice | 生成式社会选择 | @sec-md-generative |
| global stabilization time (GST) | 全局稳定时间 | @sec-im-models |
| goal displacement | 目标置换 | @sec-pw-leader |
| greedy decoding | 贪心解码 | @sec-pt-self-consistency |
| grounded theory | 扎根理论 | @sec-pt-failures |
| group correction factor | 群体纠错因素 | @sec-ds-why |
| group polarization | 群体极化 | @sec-ds-polarization |
| group-aware consensus | 群体感知的共识 | @sec-md-bridging |
| groupthink | 群体思维 | @sec-ds-groupthink |

### H {#sec-terms-h}

| Term | Chinese | See |
|---|---|---|
| halting tag | 停止的标记 | @sec-vd-approx |
| handshake | 握手 | @sec-im-two-generals |
| happened before | 先于 | @sec-im-replication |
| hard fork | 硬分叉 | @sec-vx-healthy |
| heartbeat | 心跳 | @sec-rf-raft |
| hedging | 对冲 | @sec-ld-random-priority |
| herd behavior | 羊群行为 | @sec-si-cascade |
| heuristic | 启发式 | @sec-mc-hp |
| hidden context | 隐藏语境 | @sec-ac-borda |
| hidden profile | 隐藏剖面 | @sec-ds-hidden |
| history | 经历 | @sec-cv-lossy |
| Holacracy | 合弄制 | @sec-pw-flat |
| homogenization | 同质化 | @sec-md-risks |
| house monotone | 议席单调 | @sec-al-apportionment |

### I {#sec-terms-i}

| Term | Chinese | See |
|---|---|---|
| I-confluent | I-合流 | @sec-na-invariant |
| I-valid | I-有效 | @sec-na-invariant |
| ideal point | 理想点 | @sec-mn-agenda |
| ideal types (Idealtypen) | 理想类型 | @sec-lg-weber |
| ideological amplification | 意识形态放大 | @sec-ds-polarization |
| impartial culture | 无偏文化 | @sec-mj-cycle-odds |
| impasse | 僵持 | @sec-bg-limit |
| incrementalism | 渐进调整 | @sec-ag-incremental |
| independence | 逐命题独立 | @sec-ja-impossibility |
| independence | 独立性 | @sec-jt-theorem |
| independence of clones | 克隆独立 | @sec-ac-axioms |
| independence of equivalent utility representations | 效用表示无关 | @sec-bg-nash |
| independence of irrelevant alternatives (@sec-arrow) | 无关选项独立 | @sec-ar-setup |
| independence of irrelevant alternatives (@sec-bargaining) | 无关选项独立 | @sec-bg-nash |
| independent (@sec-part-truth) | 独立 | @sec-jt-theorem |
| independent correctness | 对错独立 | @sec-pt-correlated |
| index | 索引 | @sec-rf-log |
| individual monotonicity | 个体单调性 | @sec-bg-ks |
| individual rationality | 个体理性 | @sec-bg-nash |
| influence | 影响力 | @sec-si-degroot |
| information cascade | 信息级联 | @sec-si-cascade |
| information sampling model | 信息抽样模型 | @sec-ds-why |
| informative voting | 信息性投票 | @sec-jt-strategic |
| inheritability hypothesis | 可继承性假说 | @sec-mn-agenda-limits |
| initiator | 发起者 | @sec-ld-aae |
| instance | 实例 | @sec-rf-log |
| instant-runoff voting | 排序复选 | @sec-mj-rules |
| institutional friction | 制度摩擦 | @sec-ag-punctuated |
| Integrative Election Process | 整合选举程序 | @sec-pw-flat |
| integrity | 完整性 | @sec-vd-external |
| intentional subject | 有意向的主体 | @sec-ja-agency |
| inter-agent misalignment | 智能体之间未对齐 | @sec-pt-failures |
| inter-rater reliability | 评分者间信度 | @sec-pt-failures |
| interfere | 相互干扰 | @sec-ld-epaxos |
| internal knowledge consistency | 内部的知识相容性 | @sec-cv-limits |
| internal network | 内部网络 | @sec-of-cycle |
| interval validity | 区间有效性 | @sec-vd-approx |
| invariant | 不变量 | @sec-na-invariant |
| inverse majority rule | 反多数规则 | @sec-mj-two |
| iron law of oligarchy | 寡头铁律 | @sec-pw-iron-law |

### J {#sec-terms-j}

| Term | Chinese | See |
|---|---|---|
| jailbreak | 越狱 | @sec-ac-pluralistic |
| join semilattice | 并半格 | @sec-na-conditions |
| joint consensus | 联合共识 | @sec-rf-membership |
| joint performance | 共同表现 | @sec-mc-hp |
| judgment set | 判断集 | @sec-ja-framework |
| jury theorem | 陪审团定理 | @sec-jury |
| justified representation | 合理代表性 | @sec-al-jr |

### K {#sec-terms-k}

| Term | Chinese | See |
|---|---|---|
| Kendall tau distance | Kendall 距离 | @sec-mj-mle |
| know or guess | 知道或猜测 | @sec-pt-correlated |
| Kuhn-loss | Kuhn 损失 | @sec-rv-science |
| kurtosis | 峰度 | @sec-ag-punctuated |

### L {#sec-terms-l}

| Term | Chinese | See |
|---|---|---|
| L-kurtosis | L 峰度 | @sec-ag-punctuated |
| landscape | 地形 | @sec-mc-hp |
| language model | 语言模型 | @sec-cp-shift |
| largest remainder method | 最大余额法 | @sec-al-apportionment |
| last call | 最后征求意见 | @sec-mg-rough |
| last come, first served | 后到先审 | @sec-cp-queue |
| law of comparative judgment | 比较判断律 | @sec-ac-pairwise |
| leader (@sec-part-coordination) | 领导者 | @sec-log |
| Leader Append-Only | 领导者只追加 | @sec-rf-raft |
| Leader Completeness | 领导者完整性 | @sec-rf-raft |
| learner | 学习者 | @sec-px-problem |
| least upper bound | 最小上界 | @sec-na-conditions |
| legality (Legalität) | 合法律性 | @sec-lg-weber |
| legitimacy | 合法性 | @sec-legitimacy |
| leptokurtic | 尖峰厚尾 | @sec-ag-punctuated |
| lexicographic dictatorship | 字典序独裁 | @sec-bg-nash |
| linear social choice | 线性社会选择 | @sec-ac-axioms |
| linear view change | 线性视图切换 | @sec-bz-hotstuff |
| liquid democracy | 流动民主 | @sec-al-who |
| liveness | 活性 | @sec-im-models |
| local mechanism | 局部机制 | @sec-al-who |
| lock (@sec-part-coordination) | 锁定 | @sec-im-escape |
| lock-in (@sec-part-organization) | 固化 | @sec-rv-march |
| lock-step | 锁步 | @sec-ld-random-priority |
| locked | 统一于 | @sec-ld-benor |
| log entry | 日志条目 | @sec-rf-log |
| Log Matching | 日志匹配 | @sec-rf-raft |
| logical clocks | 逻辑时钟 | @sec-im-replication |
| logrolling | 互投赞成票 | @sec-bg-logrolling |
| loyalty | 忠诚 | @sec-vx-exit |
| lure model | 诱饵模型 | @sec-pt-correlated |

### M {#sec-terms-m}

| Term | Chinese | See |
|---|---|---|
| majority | 多数派 | @sec-px-quorum |
| majority consistency | 多数一致 | @sec-ac-axioms |
| majority judgment | 多数判断 | @sec-ar-ballots |
| majority rule | 多数规则 | @sec-mj-two |
| Mallows model | Mallows 模型 | @sec-mj-mle |
| manipulate | 操纵 | @sec-mn-example |
| maximal fairness | 最大公平 | @sec-al-who |
| Mean-Subsequence-Reduced (MSR) | 均值子序列削减 | @sec-pt-byzantine |
| median line | 中位线 | @sec-mn-agenda |
| median validity | 中位数有效性 | @sec-vd-approx |
| median voter | 中位选民 | @sec-mj-single-peaked |
| mediator | 调解者 | @sec-mediators |
| membership change | 成员变更 | @sec-rf-membership |
| merge | 合并 | @sec-na-sec |
| message buffer | 消息缓冲区 | @sec-im-flp |
| Method of Equal Shares | 等额份额法 | @sec-al-pb |
| minimal liberalism | 最小自由 | @sec-ar-liberal |
| minimal winning cabinet | 最小获胜内阁 | @sec-vx-veto |
| minimally connected | 极小连通 | @sec-ja-arrow |
| minority influence | 少数派影响 | @sec-ds-dissent |
| miscoordination | 协调失败 | @sec-cp-risks |
| mixed equilibrium | 混合均衡 | @sec-cv-focal |
| mixed strategy | 混合策略 | @sec-cv-focal |
| monotonic | 单调 | @sec-na-calm |
| monotonic semilattice | 单调半格 | @sec-na-conditions |
| monotonicity | 单调性 | @sec-mj-two |
| multi-agent system | 多智能体系统 | @sec-cp-risks |
| multi-armed bandit | 多臂老虎机 | @sec-rv-zollman |
| multi-winner approval voting | 多胜者认可投票 | @sec-al-committee |
| multi-winner voting | 多胜者投票 | @sec-al-model |
| multiagent debate (@sec-part-ai) | 辩论 | @sec-pt-debate |
| mutual adjustment | 相互调整 | @sec-pw-mechanisms |
| mutual knowledge | 相互知识 | @sec-cv-common-knowledge |
| myopia | 短视 | @sec-rv-myopia |

### N {#sec-terms-n}

| Term | Chinese | See |
|---|---|---|
| Nash equilibrium | Nash 均衡 | @sec-cv-focal |
| net energy load | 负荷 | @sec-ag-garbage |
| neutrality | 中立性 | @sec-mj-two |
| no-op | 空操作 | @sec-rf-log |
| noise | 噪声 | @sec-ds-remedies |
| nominal group | 名义小组 | @sec-mc-delphi |
| non-dictatorship | 非独裁 | @sec-ar-setup |
| nonfaulty | 无故障的 | @sec-im-flp |
| normal science | 常规科学 | @sec-rv-science |
| NP-hard | NP 难 | @sec-mn-hard |
| null step | 空步 | @sec-im-flp |

### O {#sec-terms-o}

| Term | Chinese | See |
|---|---|---|
| obedience (Gehorsam) | 服从 | @sec-lg-weber |
| Objection | 反对 | @sec-pw-flat |
| observed-remove set | 观察删除集合 | @sec-na-types |
| odds | 几率 | @sec-jt-competence |
| OLC | 序数、水平可比 | @sec-ar-cardinal |
| oligarchic rule | 寡头规则 | @sec-ar-limits |
| oligarchy (@sec-part-preference) | 寡头 | @sec-ar-infinite |
| omission fault | 遗漏故障 | @sec-im-models |
| ONC | 序数、不可比 | @sec-ar-cardinal |
| ONC+0 | 序数、零点可比 | @sec-ar-cardinal |
| operation-based | 操作型 | @sec-na-conditions |
| opinions | 判断 | @sec-jt-independence |
| optimistic responsiveness | 乐观响应性 | @sec-bz-hotstuff |
| oral messages | 口头消息 | @sec-bz-bound |
| order fairness | 顺序公平 | @sec-of-order |
| ordering indicator | 排序指标 | @sec-of-oligarchy |
| ordering linearizability | 排序线性化 | @sec-of-oligarchy |
| ordering unanimity | 排序的一致同意 | @sec-of-oligarchy |
| organizational code | 组织规范 | @sec-rv-march |
| organizational slack | 组织冗余 | @sec-ag-sequential |
| organized anarchies | 有组织的无政府状态 | @sec-ag-garbage |
| outside option | 外部选项 | @sec-bg-outside |
| overlapping consensus | 重叠共识 | @sec-mg-overlapping |
| oversight | 忽略 | @sec-ag-garbage |

### P {#sec-terms-p}

| Term | Chinese | See |
|---|---|---|
| pairwise majority consistency | 成对多数一致 | @sec-ac-axioms |
| paradigm | 范式 | @sec-rv-science |
| paradox of vote trading | 选票交易悖论 | @sec-bg-logrolling |
| parameter server | 参数服务器 | @sec-pt-byzantine |
| Pareto optimality | 帕累托最优 | @sec-bg-nash |
| Pareto principle | 帕累托原则 | @sec-ar-setup |
| Pareto set | 帕累托集合 | @sec-mn-agenda |
| Pareto validity | 帕累托有效性 | @sec-of-preferential |
| partial synchrony | 部分同步 | @sec-im-models |
| partially correct | 部分正确的 | @sec-im-flp |
| participatory budgeting | 参与式预算 | @sec-al-model |
| partition | 划分 | @sec-cv-aumann |
| party | 参与方 | @sec-bz-quality |
| path-connected | 路径连通 | @sec-ja-arrow |
| payoff | 收益 | @sec-cv-focal |
| payoff model | 收益模型 | @sec-md-delegates |
| peer production | 对等生产 | @sec-pw-iron-law |
| perceived procedural fairness | 程序公正 | @sec-lg-justice |
| persistent state | 持久状态 | @sec-rf-raft |
| persona | 人设 | @sec-md-delegates |
| persuasive arguments | 说服性论据 | @sec-ds-polarization |
| phantom voter | 虚拟投票者 | @sec-ar-domain |
| phase | 轮 | @sec-ld-benor |
| Phragmén's sequential rule | 顺序 Phragmén 规则 | @sec-al-committee |
| PI | 以问题为条件的独立 | @sec-jt-independence |
| pivotal | 关键 | @sec-jt-strategic |
| pluralistic alignment | 多元对齐 | @sec-ac-pluralistic |
| plurality rule | 相对多数规则 | @sec-mj-borda |
| PN-counter | PN-计数器 | @sec-na-types |
| poisoning | 投毒 | @sec-ac-strategic |
| policy entrepreneurs | 政策企业家 | @sec-ag-streams |
| policy window | 政策窗口 | @sec-ag-streams |
| polynomial time | 多项式时间 | @sec-mn-hard |
| population monotone | 人口单调 | @sec-al-apportionment |
| population protocol | 种群协议 | @sec-ld-aae |
| positive gain | 正向收益 | @sec-al-who |
| positive responsiveness | 正向回应性 | @sec-mj-two |
| possible world | 可能世界 | @sec-cv-common-knowledge |
| posterior | 后验 | @sec-cv-aumann |
| pre-prepare | 预准备 | @sec-bz-pbft |
| prediction market | 预测市场 | @sec-mc-delphi |
| preference agenda | 偏好议程 | @sec-ja-arrow |
| preference aggregation | 偏好聚合 | @sec-prologue-three |
| preference aggregation rule | 偏好聚合规则 | @sec-ar-setup |
| preference learning | 偏好学习 | @sec-alignment-choice |
| preference model | 偏好模型 | @sec-ac-rlhf |
| preference profile | 偏好组合 | @sec-mj-cycle |
| preference-consistent evaluation | 偏好一致的评价 | @sec-ds-why |
| premise-based | 前提优先 | @sec-ja-paradox |
| premortem | 事前验尸 | @sec-ds-remedies |
| prepare | 准备 | @sec-bz-pbft |
| prepare request | 准备请求 | @sec-px-protocol |
| prepared | 已准备 | @sec-bz-pbft |
| primary | 主节点 | @sec-bz-pbft |
| prior | 先验 | @sec-cv-aumann |
| private cause | 私有原因 | @sec-jt-independence |
| private signal | 私人信号 | @sec-jt-strategic |
| probabilistic indistinguishability | 概率不可区分 | @sec-vd-false |
| probabilistic opinion pooling | 概率意见的汇集 | @sec-ja-limits |
| problem activity | 问题活跃度 | @sec-ag-garbage |
| problem latency | 问题潜伏 | @sec-ag-garbage |
| problem solver | 求解者 | @sec-mc-hp |
| procedural justice | 程序正义 | @sec-lg-justice |
| processes | 进程 | @sec-im-models |
| profile | 判断组合 | @sec-ja-framework |
| profile of votes | 投票组合 | @sec-mj-two |
| promise | 承诺 | @sec-px-protocol |
| the promise rule | 承诺规则 | @sec-px-protocol |
| proof of work | 工作量证明 | @sec-bz-open |
| propensity score | 倾向得分 | @sec-lg-justice |
| proportional approval voting | 比例认可投票 | @sec-al-committee |
| proportional solution | 比例解 | @sec-bg-units |
| proposer | 提议者 | @sec-px-problem |
| proposition-wise majority | 逐命题多数 | @sec-ja-framework |
| proxy | 代理变量 | @sec-lg-losers |
| public event | 公开的事件 | @sec-cv-common-knowledge |
| pull request limit | 合并请求上限 | @sec-cp-queue |
| punctuated equilibrium | 间断均衡 | @sec-ag-punctuated |
| pure proceduralism | 纯程序主义 | @sec-lg-tension |
| pure strategy | 纯策略 | @sec-cv-focal |
| Purpose | 目的 | @sec-pw-flat |

### Q {#sec-terms-q}

| Term | Chinese | See |
|---|---|---|
| quadratic voting | 二次投票 | @sec-ar-ballots |
| Qualitative Validity | 质量有效性 | @sec-vd-false |
| quality | 质量 | @sec-vd-quality |
| quasi-resolution of conflict | 准解决 | @sec-ag-sequential |
| quorum | 法定人数 | @sec-px-quorum |
| quorum certificate (QC) | 法定人数证书 | @sec-bz-hotstuff |
| quota | 配额 | @sec-al-apportionment |
| quota method | 配额法 | @sec-al-apportionment |
| quotas | 名额要求 | @sec-al-who |

### R {#sec-terms-r}

| Term | Chinese | See |
|---|---|---|
| random oracle model | 随机预言机模型 | @sec-vd-quality |
| range | 值域 | @sec-mn-gs |
| range of tolerance | 容忍范围 | @sec-mg-consent |
| range reduction effect | 范围缩小效应 | @sec-si-experiments |
| Ratifiers | 批准者 | @sec-pw-flat |
| rational (@sec-part-preference) | 理性的 | @sec-of-bar |
| rational (@sec-part-truth) | 理性的 | @sec-jt-strategic |
| rational unity | 理性的统一 | @sec-ja-agency |
| reachable | 可达 | @sec-im-flp |
| receive-order fairness | 接收顺序公平 | @sec-of-cycle |
| reducible | 可归约 | @sec-ld-omega |
| regression discontinuity | 断点回归 | @sec-lg-losers |
| reject | 拒绝 | @sec-si-cascade |
| reliable broadcast | 可靠广播 | @sec-ld-dag |
| replica | 副本 | @sec-im-replication |
| replicated log | 复制日志 | @sec-rf-log |
| RequestVote | 请求投票 | @sec-rf-raft |
| resolution | 解决 | @sec-ag-garbage |
| responder | 响应者 | @sec-ld-aae |
| revelation principle | 显示原理 | @sec-mn-gibbard |
| reward model | 奖励模型 | @sec-alignment-choice |
| risky shift | 冒险转移 | @sec-ds-polarization |
| Role | 角色 | @sec-pw-flat |
| rough consensus | 粗略共识 | @sec-mg-rough |
| round | 回合 | @sec-ld-benor |
| run | 运行 | @sec-cv-lossy |
| rushing | 抢先发送 | @sec-bz-quality |

### S {#sec-terms-s}

| Term | Chinese | See |
|---|---|---|
| safety | 安全性 | @sec-im-models |
| satisfaction with democracy | 对民主运作的满意程度 | @sec-lg-losers |
| satisficing | 满意即止 | @sec-ag-attention |
| schedule | 调度 | @sec-im-flp |
| scheduler | 调度者 | @sec-im-flp |
| scissors effect | 剪刀效应 | @sec-lg-losers |
| scoring rule | 计分规则 | @sec-mj-borda |
| screening | 筛选 | @sec-cp-queue |
| the second half | 后一半 | @sec-cp-hypothesis |
| Secretary | 秘书 | @sec-pw-flat |
| selection algorithm | 选拔算法 | @sec-al-who |
| self-managing work teams | 自我管理工作团队 | @sec-pw-flat |
| self-play | 自我对弈 | @sec-pt-debate |
| sequential attention | 依次关注 | @sec-ag-sequential |
| sequential equilibrium | 序贯均衡 | @sec-bg-limits |
| servers | 服务器 | @sec-rf-raft |
| shared and exclusive state | 共享且互斥的状态 | @sec-na-invariant |
| shared coin | 共享硬币 | @sec-ld-benor |
| shared information | 共享信息 | @sec-ds-hidden |
| SI | 以状态为条件的独立 | @sec-jt-independence |
| sincere voting (@sec-part-preference) | 如实投票 | @sec-mn-example |
| sincere voting (@sec-part-truth) | 如实投票 | @sec-jt-strategic |
| single-decree Paxos | 单值 Paxos | @sec-paxos |
| single-peaked preferences | 单峰偏好 | @sec-mj-single-peaked |
| slate | 候选组 | @sec-md-generative |
| slow path | 慢路径 | @sec-ld-epaxos |
| social belief | 公共信念 | @sec-si-cascade |
| social choice function | 社会选择函数 | @sec-ar-ballots |
| social comparison | 社会比较 | @sec-ds-polarization |
| social decision function | 社会决策函数 | @sec-ar-liberal |
| social fork | 社交分叉 | @sec-vx-healthy |
| social good | 社会性商品 | @sec-cv-ritual |
| social influence effect | 社会影响效应 | @sec-si-experiments |
| social ordering | 社会排序 | @sec-ar-setup |
| social welfare function (@sec-part-preference) | 社会福利函数 | @sec-ar-setup |
| social welfare functional | 社会福利泛函 | @sec-ar-cardinal |
| socialization | 社会化 | @sec-rv-march |
| solution coefficient | 方案系数 | @sec-ag-garbage |
| solutions (@sec-part-organization) | 方案 | @sec-ag-garbage |
| sophisticated voting | 老练投票 | @sec-mn-agenda |
| sortition | 抽签 | @sec-allocation |
| spatial myopia | 忽视全局 | @sec-rv-myopia |
| split | 分裂 | @sec-si-bounded |
| split brain | 脑裂 | @sec-rf-membership |
| standard agenda | 标准议程 | @sec-mn-agenda |
| state (@sec-part-truth) | 状态 | @sec-jt-independence |
| state machine | 状态机 | @sec-im-replication |
| state machine replication | 状态机复制 | @sec-im-replication |
| State Machine Safety | 状态机安全性 | @sec-rf-raft |
| state-based | 状态型 | @sec-na-sec |
| stationary strategies | 平稳策略 | @sec-bg-limits |
| step | 步 | @sec-im-flp |
| strategic voting (@sec-part-truth) | 策略性投票 | @sec-jt-strategic |
| strategy | 策略 | @sec-cv-focal |
| strategy-proof | 防策略 | @sec-mn-example |
| streams | 源流 | @sec-ag-streams |
| strength | 强度 | @sec-ac-pairwise |
| strict | 严格的 | @sec-cv-focal |
| strong eventual consistency | 强最终一致 | @sec-na-sec |
| strong individual rationality | 强个体理性 | @sec-bg-units |
| strong Pareto | 强帕累托 | @sec-ar-cardinal |
| strong Pareto optimality | 强帕累托最优 | @sec-bg-nash |
| strong validity | 强有效性 | @sec-vd-weak |
| strongly connected (@sec-influence) | 强连通 | @sec-si-degroot |
| strongly connected (@sec-judgment) | 强连通 | @sec-ja-arrow |
| strongly connected component | 强连通分量 | @sec-of-cycle |
| strongly eventually consistent (SEC) | 强最终一致的 | @sec-na-sec |
| structure-induced equilibrium | 结构诱导均衡 | @sec-mn-agenda-limits |
| subgame-perfect equilibrium | 子博弈完美均衡 | @sec-bg-alternating |
| success trap | 成功陷阱 | @sec-rv-myopia |
| superforecaster | 超级预测者 | @sec-mc-forecasters |
| superior group | 优势群体 | @sec-rv-march |
| supermajority rule | 超多数规则 | @sec-mj-two |
| Sybil attack | 女巫攻击 | @sec-bz-open |
| symmetric proportional solution | 对称比例解 | @sec-bg-units |
| symmetry | 对称性 | @sec-bg-nash |
| synchronous | 同步 | @sec-im-models |
| system | 系统 | @sec-cv-lossy |
| system design issues | 系统设计问题 | @sec-pt-failures |
| systematicity | 系统性 | @sec-ja-impossibility |

### T {#sec-terms-t}

| Term | Chinese | See |
|---|---|---|
| task verification | 任务验证 | @sec-pt-failures |
| temporal myopia | 忽视长远 | @sec-rv-myopia |
| Tension | 张力 | @sec-pw-flat |
| termination | 终止性 | @sec-im-models |
| terms | 任期 | @sec-rf-raft |
| threshold coin | 门限硬币 | @sec-vd-quality |
| threshold logical clock (TLC) | 门限逻辑时钟 | @sec-ld-random-priority |
| threshold of reasonable doubt | 合理怀疑的门槛 | @sec-jt-strategic |
| threshold signatures | 门限签名 | @sec-ld-dag |
| ticks | 周期 | @sec-rf-election |
| tie | 相等比较 | @sec-ag-garbage |
| timing model | 时序模型 | @sec-im-models |
| top cycle | 顶端循环 | @sec-mj-cycle-odds |
| totally correct in spite of one fault | 容忍一个故障完全正确的 | @sec-im-flp |
| trace | 轨迹 | @sec-of-oligarchy |
| tracking | 分层 | @sec-mc-forecasters |
| transient diversity | 暂时的多样性 | @sec-rv-zollman |
| treatment | 处理 | @sec-cp-shift |
| triple-wise value restriction | 三元值限制 | @sec-ar-domain |
| trusts | 信任 | @sec-ld-omega |
| truth-tracking | 寻求正确答案 | @sec-prologue-three |
| two generals problem | 两将军问题 | @sec-im-two-generals |
| two-round runoff | 两轮决选 | @sec-mj-rules |
| tyranny of structurelessness | 无结构的暴政 | @sec-pw-structureless |
| tyranny of the largest minority | 最大少数的暴政 | @sec-al-pb |

### U {#sec-terms-u}

| Term | Chinese | See |
|---|---|---|
| UI | 无条件的独立 | @sec-jt-independence |
| ultrafilter | 超滤子 | @sec-ar-infinite |
| unanimity | 一致同意 | @sec-jt-strategic |
| unanimity (@sec-part-preference) | 一致同意原则 | @sec-ar-setup |
| unanimity principle (@sec-part-truth) | 一致同意原则 | @sec-ja-arrow |
| univalent | 单价的 | @sec-im-flp |
| universal domain | 全域 | @sec-mj-two |
| unshared information | 非共享信息 | @sec-ds-hidden |
| utility | 效用 | @sec-bg-problem |

### V {#sec-terms-v}

| Term | Chinese | See |
|---|---|---|
| valence | 价 | @sec-im-flp |
| 0-valent | 0-价 | @sec-im-flp |
| 1-valent | 1-价 | @sec-im-flp |
| validated Byzantine agreement | 验证拜占庭一致 | @sec-vd-external |
| validation data | 验证数据 | @sec-vd-external |
| validity (@sec-part-coordination) | 有效性 | @sec-im-models |
| validity claim | 有效性主张 | @sec-mg-deliberative |
| veto players | 否决者 | @sec-vx-veto |
| veto rule | 否决规则 | @sec-mn-hard |
| view change | 视图切换 | @sec-bz-pbft |
| views | 视图 | @sec-bz-pbft |
| voice | 发声 | @sec-vx-exit |
| vote trading | 选票交易 | @sec-bg-logrolling |
| voter | 投票者 | @sec-mj-two |

### W {#sec-terms-w}

| Term | Chinese | See |
|---|---|---|
| wave | 波次 | @sec-ld-dag |
| weak Condorcet winner | 弱孔多塞赢家 | @sec-mj-cycle |
| weak liveness | 弱活性 | @sec-of-cycle |
| weak validity | 弱有效性 | @sec-vd-weak |
| weakest | 最弱 | @sec-ld-omega |
| welfare function (@sec-part-ai) | 福利函数 | @sec-md-statements |
| wheel | 轮图 | @sec-rv-zollman |
| winner monotonicity | 赢家单调 | @sec-ac-axioms |
| winner-loser gap | 赢家与输家的差距 | @sec-lg-losers |
| winning | 获胜 | @sec-ja-arrow |
| winset | 胜集 | @sec-vx-veto |
| wisdom of crowds | 群体智慧 | @sec-si-experiments |
| wise | 明智 | @sec-si-wise |
| worker | 工作者 | @sec-pt-byzantine |

### Y {#sec-terms-y}

| Term | Chinese | See |
|---|---|---|
| yolk | 蛋黄 | @sec-mn-agenda |

<!-- terms:end -->
