---
status: done
synopsis: "An open-source project receives a flood of proposals, but it has only one main branch. From this come three kinds of decision problem and the thesis of the book: require agreement only on things that many people share and that can have only one version."
sources: ["Simon 1971", "Malone, Crowston 1994"]
---
# Prologue: many proposals, one shared state {#sec-prologue}

Moot is a fictional open-source project, and this book uses it as its running example. It is a distributed key-value store, named after an Old English word for an assembly that meets to deliberate. Its code lives in a public repository, and it has five maintainers and a few hundred contributors. The numbers and events given for it below are set for illustration.

## One main branch, many proposals {#sec-prologue-case}

A year ago, Moot received about thirty pull requests a week. Each of the five maintainers can review about eight a week with care, forty in all, and the queue was mostly empty.

Now it receives ninety a week. The number of contributors has not grown. What changed is the cost of writing a patch. With a language model, an afternoon is enough for a change that used to take a week, tests and a page of explanation included. The time a maintainer needs to review a change has not changed. They still have to understand it, judge whether it is correct, judge whether it conflicts with other changes, and judge whether the project wants it. They review forty a week and ninety arrive, so the queue grows by fifty every week.

This week the maintainers face the following:

- Two patches add the same option to the configuration file; one sets the unit of the timeout to milliseconds, the other to seconds. Either is fine, but the project can have only one.
- On the roadmap, the next release has room for one large piece of work. Some users want geo-replication, others want transactions. Each has people willing to build it, and each has people opposed to building the other first.
- A patch claims to cut write latency by thirty percent without affecting the safety of data after crash recovery. Three of the five maintainers think it is fine; two suspect that it loses data under a rare order of failures.
- A contributor has written a new storage engine. It is large, nobody has time to review it, and its author wants it merged into the main branch.

These matters have one thing in common. The main branch can have only one version: the timeout can have only one unit, the next release only one focus, and the patch is either merged or not. Many people propose changes, each with their own idea, and only one takes effect in the end. This book calls such a thing **shared and exclusive state**: many depend on it, many want to change it, and at any moment it can have only one version. The main branch of a codebase is like this, and so are a law, a budget, a quarterly plan, and a standard.

The fourth matter is different. The new storage engine does not have to enter the main branch. If Moot's storage layer has a stable interface, the engine can live as a plugin in its author's own repository, and users choose for themselves. It does not occupy the thing that can have only one version. Which matters must be decided together and which can be pursued separately is the central question of the second half of this book.

Moot appears in every chapter that follows. In @sec-part-coordination it is a database: how its replicas agree on each write is itself a consensus protocol. From @sec-part-preference on, it is a community. The questions are how maintainers and contributors decide the roadmap, how they judge whether a patch is correct, and what becomes of those who lose a decision. @sec-part-ai returns to the queue of this opening.

## Three kinds of decision problem {#sec-prologue-three}

The first three of these matters all look like "opinions differ, and a decision is needed", yet they are three different problems. The book uses this distinction from beginning to end.

**Coordination problems.** Milliseconds or seconds for the unit of the timeout: either is fine, nobody really cares which, and all that matters is that everyone uses the same one. The difficulty is not disagreement but alignment: how to get everyone onto the same option, and to know that the others are there too.

**Preference aggregation.** Geo-replication first or transactions first: here people care which is chosen. No answer is "right"; different users do want different things. The question is how to combine these different wishes into one collective decision, by a method that itself stands up to scrutiny.

**Seeking the right answer.** Whether the patch loses data has a factual answer, though nobody knows it for certain yet. The maintainers' disagreement is not a conflict of interests but a difference of judgment: each has different information and experience, and each may be wrong. The question is how to combine these fallible judgments into a conclusion more reliable than any one person's. One school of democratic theory, epistemic democracy, asks exactly whether collective decisions can find the right answer; it calls this truth-tracking.

None of the three names is this book's own. Each is the established term of a field of research, and its origin is given in the corresponding part.

::: {.table #tbl-prologue-three title="Three kinds of decision problem"}
| | Coordination | Preference | Truth |
|---|---|---|---|
| Do participants care which option is chosen? | No, as long as all choose the same | Yes, and differently | They care about choosing correctly |
| Is there a right answer? | No | No | Yes |
| Disagreement comes from | No way to confer, or unreliable messages | Different interests and wishes | Different information and judgment |
| Moot's example | The unit of the timeout | The order of the roadmap | Whether the patch loses data |
| Typical mechanisms | Conventions, protocols | Voting, bargaining | Pooling independent judgments |
| Part | @sec-part-coordination | @sec-part-preference | @sec-part-truth |
:::

Telling them apart is of practical use, because each kind needs a different mechanism, and using the wrong one has specific consequences.

Deciding a matter of fact by vote can leave the majority wrong. Three maintainers thinking the patch is fine does not make it fine. Under which conditions a majority is more reliable than an individual, and under which it is worse, is the subject of @sec-part-truth.

Deciding a matter of preference by authority or expert judgment puts one person's wishes in place of everyone's. The maintainer who knows storage best can judge which plan is technically feasible, but which feature users need more is not a technical question.

Arguing at length over a coordination problem spends time on a question where any answer would do. What is needed then is a method everyone accepts for settling on one quickly, and how good the method is matters little.

Real decisions are often mixtures of the three. The order of the roadmap is a matter of preference, but "how long will transactions take to build" is a matter of fact. When it is argued inside the other question, neither gets settled. Separating the three components of a decision and handing each to a suitable mechanism is often the most useful first step.

## The thesis {#sec-prologue-thesis}

The thesis of this book comes in four sentences. Each is argued in chapters of its own later on; here it is stated once in full.

**First, once proposals are cheap, what is scarce is the capacity to evaluate, attention, and shared state that can have only one version.** Moot's queue is an instance of this sentence. An organization never compares all the options side by side; it decides, with limited attention, what to look at first (@sec-agenda). Whether this limit is tighter once the cost of proposing has fallen is tested in @sec-cheap-proposals.

**Second, agreement itself has costs, and in some situations it cannot be had.** As for costs: in Buchanan and Tullock's model, the more people whose consent is required, the more time and effort it takes to obtain it (@sec-vx-calculus). As for what cannot be had: some guarantees have been proved to be beyond any mechanism. Take machines first. Suppose there is no upper limit on how long a message takes, and machines may crash. Then no protocol that leaves nothing to chance can guarantee that the machines always reach a decision (@sec-im-flp). Now take voting. With finitely many voters and more than two options, no rule for aggregating preferences satisfies at once several requirements that each look quite reasonable (@sec-ar-theorem). Nor can lying be ruled out. Suppose that preferences are unrestricted, that a rule always elects a single winner, and that more than two options can win. Then, unless the rule always elects whichever of those options one fixed person likes best, there is some situation in which somebody gains by misreporting a preference (@sec-mn-gs). These are not signs that the technology is not yet good enough; they are properties of the problems themselves.

**Third, a good organization therefore chooses its decision mechanism by the type of problem, requires agreement only on shared and exclusive state, and lets the parties proceed independently on the rest.** This sentence is the book's inference, with the first two as its premises. Agreement has costs, is sometimes unattainable, and draws on scarce attention. Where nothing requires agreement, these costs buy nothing (@sec-na-thesis). It is about what the state itself requires. Letting those affected by a decision take part may affect whether the losers accept the outcome (@sec-lg-justice), and that is a different question. Many matters that seem to need everyone's consent can in fact be taken apart, like the storage engine that can be made a plugin. Different people then each do their own part without getting in each other's way. Which matters can be taken apart in this way has a fairly exact answer in research on distributed systems; organization theory has related ideas, but no theorems (@sec-no-agreement).

**Fourth, a decision once made is not rewritten, but it can be amended by a later decision.** For a group to keep moving, its members must be able to rely on decisions already made. For a group not to make mistakes beyond repair, it must also be able to correct them. Both requirements can be met at once: in a protocol a decided value never changes, and a later value can override its effect (@sec-paxos, @sec-rf-log). Laws are often changed by amendment, not by altering the original text (@sec-rv-append). But in law and in organizations, not rewriting is a rule that can be broken, not a theorem (the book's inference).

This thesis does not say that consensus is unimportant, nor that everything should be decided separately. It says that consensus is a means that has costs, is sometimes unattainable, and draws on attention. Under these premises it should be used where the state itself leaves no alternative, and obtained there in the right way (the book's inference).

## A hypothesis to be tested {#sec-prologue-test}

The first sentence of the thesis hides a judgment that is easily taken for a premise: AI has made consensus more important. The reasoning sounds convincing. There are more proposers and more proposals, while there is still only one shared state, so more proposals compete for it, and deciding which one takes effect is harder.

The opposite judgment is just as plausible. Trial and error has become cheap, and many things that once had to be agreed before work began can now be built separately and compared afterwards. It used to be necessary to argue first over which of two designs was better, because implementing one took a month. Now both can be built within a week and the tests run before anything is argued. On this line of thought, the range of what must be agreed in advance has shrunk, not grown.

This book does not decide in advance which is right. Each may hold in a different place: for state that can be separated, cheap trial and error makes agreement unnecessary; for shared and exclusive state, competition increases. @sec-no-agreement makes this statement more exact, and @sec-cheap-proposals tests it. Nowhere does the book use "AI makes consensus more important" as an established conclusion.

## This book and existing work {#sec-prologue-related}

Every field this book discusses has textbooks of its own, and the "Further reading" at the end of each chapter recommends some that are accessible. This book does not set out to replace any of them. What it does is place several fields side by side, because they study different sides of the same problem and are usually taught apart.

The idea that attention, not information, is the scarce resource comes from Simon. Information consumes the attention of its recipients, so the more abundant information is, the scarcer attention becomes [@simon1971designing, pp. 40–41]. The first sentence of this book's thesis extends that idea to the time after proposals became cheap.

Others have studied "coordination" across computer science, economics, and organization theory before. Malone and Crowston propose that coordination can be seen as managing dependencies among activities. They arrange the results of the various disciplines by type of dependency (shared resources, producer/consumer relationships, simultaneity constraints, task/subtask dependencies) [@malone1994interdisciplinary]. This book differs from theirs in two ways. Its scope is narrower: it discusses only how a common decision is formed, not cooperation and division of labor in general. Its organization is also different: it is divided by type of decision problem, because the type of problem determines which theorems apply and which mechanisms are available.

## How to read this book {#sec-prologue-routes}

The book has five parts. The first three each treat one kind of decision problem. @sec-part-organization treats what is new when these problems unfold over time in organizations and societies. Its subjects are attention, legitimacy, the several meanings of "consensus", power, exit, which matters need no agreement, and how a decision is amended once made. @sec-part-ai treats which premises AI has changed.

**Each chapter uses the vocabulary of one discipline.** Words such as "consensus", "agreement", "validity", and "independence" mean different things in different fields, and mixing them leads a reader to think they refer to the same thing. So a chapter on distributed protocols uses only the terms of distributed computing, and a chapter on voting only those of social choice theory. The correspondences between the vocabularies are gathered in three places. The first is a pair of bridge chapters, @sec-order-fairness and @sec-no-agreement. The second is the comparison section at the end of the last chapter of each part. The third is @sec-terms at the end of the book.

**The book need not be read from start to finish.** Every term is explained again where it first appears in a chapter, and cross-references point to where it is treated in detail.

- Readers who want to understand distributed consensus read @sec-part-coordination in order.
- Readers concerned with how teams and communities decide can start with @sec-part-organization and look back when a reference calls for it.
- Readers concerned with AI can read @sec-part-ai first; it gives the source of every theorem it uses.

The book can also be read with a question in mind. @tbl-prologue-routes lists some common questions and the chapters that discuss them.

::: {.table #tbl-prologue-routes title="Reading with a question in mind"}
| Question | Main chapters |
|---|---|
| Resources are limited: how to set priorities | @sec-allocation, @sec-agenda, @sec-revisable |
| What to do when the parties' priorities conflict | @sec-majority, @sec-arrow, @sec-manipulation, @sec-bargaining, @sec-exit, @sec-no-agreement |
| How a group makes more accurate judgments | @sec-jury, @sec-discussion, @sec-mechanisms |
| How to reach agreement and keep moving | @sec-paxos, @sec-log, @sec-meanings |
| How to replace people and change direction without breaking up | @sec-leaders, @sec-legitimacy, @sec-power, @sec-revisable |
| What AI has changed | @sec-cheap-proposals, @sec-alignment-choice, @sec-mediators, @sec-participants |
:::

**The figures can be operated.** Most places that present an algorithm come with an example worked by hand and an interactive figure whose initial state is the example in the text. The reader can change parameters, step through the example, or remove a rule and see what goes wrong. Figures with a play button move forward and back one step at a time. On a phone, a figure opens large when tapped.

**Proofs can be skipped.** The statement of a theorem and its conditions should be read; the proof sits in a box of its own and can be passed over on a first reading. But this book gives short proofs wherever it can, because knowing why a theorem holds often helps more than knowing what it says when one judges where it applies.

**Every conclusion has a source.** Citations in the text can be opened, and complete reference lists are at the end of each chapter and of the book. Experimental results are given with the conditions of the experiment, and where something is disputed both sides are set out.
