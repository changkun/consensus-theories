---
status: done
synopsis: "There are always more problems than people have attention for. How do organizations and governments decide which to deal with first? This chapter goes through the classic models, from a search that stops at a good-enough option to the garbage can model and sudden jumps in budgets. They share one point: the agenda comes before the choice."
brief:
  question:
    - "When attention is limited, how do organizations and governments decide which problems to deal with first?"
  ideas:
    - "Decision makers search one alternative at a time and stop when they find one that is good enough; what they see first often decides what they choose (@sec-ag-attention)."
    - "Organizations do not reconcile conflicting goals. They attend to them in turn, and ask of each only that it reach an acceptable level (@sec-ag-sequential)."
    - "In the garbage can model, a decision happens when problems, decision makers, and an occasion for deciding meet in time (@sec-ag-garbage)."
    - "If policy only ever makes small adjustments, big jumps should be very rare. If attention reacts only past a threshold, most changes are tiny and a few are huge (@sec-ag-punctuated)."
  evidence:
    - "**Simulation:** In the 1972 garbage can program, most decisions are made without solving a problem. This book's re-implementation reproduced most of the table values; one cell differs for reasons not found (@sec-ag-garbage)."
    - "**Survey:** In seven countries and two kinds of subnational government, budgets show more tiny changes and more huge ones than a normal distribution allows (@sec-ag-punctuated)."
    - "**Case:** Kingdon interviewed people in US health and transportation policy, and described how problems, proposals, and politics must come together before an issue moves (@sec-ag-streams)."
  open:
    - "**Disputed:** The garbage can program makes its participants move in groups. Whether this contradicts the theory in the article's text is debated (@sec-ag-garbage-critique)."
    - "**Limit:** These models describe how organizations set priorities, not how they should set them (@sec-ag-limits)."
sources:
  - "Simon 1971"
  - "Simon 1978"
  - "March, Simon 1958"
  - "Cyert, March 1963"
  - "Gaba, Joseph 2023"
  - "Lindblom 1959"
  - "Cohen, March, Olsen 1972"
  - "Bendor, Moe, Shotts 2001"
  - "Olsen 2001"
  - "Fioretti, Lomi 2008"
  - "Kingdon 1984"
  - "Cairney, Jones 2016"
  - "Baumgartner 2016"
  - "Baumgartner, Jones 1993"
  - "Jones, Baumgartner 2005"
  - "Jones et al. 2009"
---
# Agendas and conflicting goals: how attention sets priorities {#sec-agenda}

Moot is this book's fictional open-source key-value database (@sec-prologue-case). Together its five maintainers can review forty pull requests a week with care, and they now receive ninety a week. Which fifty go unread this week is not the result of a vote. It depends on who notices what first, which matters happen to come up at the weekly meeting, and which issue is loudest. The voting models of @sec-part-preference all start from a given set of alternatives, and the methods of @sec-part-truth all start from a question that has already been posed. Real organizations rarely have such a starting point. Before choosing among the options on the table, someone has to decide what goes on the table.

This chapter discusses how organizations and governments allocate attention. The **agenda** here means the issues an organization actually attends to over a period of time. It is not the same thing as the order of votes in @sec-mn-agenda. The models of this chapter go from individuals to organizations to governments. They share a starting point: attention cannot be spread over everything, and what is looked at first often decides what is chosen.

## Attention is a scarce resource {#sec-ag-attention}

Theories of choice usually assume that the options are already in front of the chooser. If options take time to find, and the time available is limited, is "choice" still the same thing?

In 1971 Simon wrote that in an information-rich world, what is scarce is what information consumes: the attention of its recipients. In his words, "a wealth of information creates a poverty of attention" [@simon1971designing, pp. 40–41]. He also said that people, like the computers of the time, are essentially serial devices that can attend to only one thing at a time [@simon1971designing, p. 41].

In his 1978 Nobel lecture he summed up the question his research had addressed [@simon1978rational, p. 353]. The classical model of rational choice asks a great deal of the decision maker. It requires knowing all the alternatives, knowing or being able to compute the consequences of each, and comparing all the consequences on one consistent measure of utility. He asked how decisions are actually made when alternatives must be searched for, consequences are only partly known, and there is no consistent utility function. Rationality under these limits is called **bounded rationality**.

His answer has two central concepts: search and **satisficing** [@simon1978rational, p. 356]. Alternatives are not given at the outset. The decision maker has to search for them, so a theory of bounded rationality must incorporate a theory of search. The decision maker forms an **aspiration level** in advance, that is, how good an alternative has to be to count as acceptable. As soon as an alternative meeting the aspiration level turns up, the decision maker stops searching and chooses it. The aspiration level is not fixed: in a benign environment with many good alternatives, aspirations rise; in a harsher environment, they fall.

A small example shows what this changes. Suppose a maintainer looks at candidate fixes in the order they arrive; their scores are, in turn, 6, 4, 8, 9, and 7, and the aspiration level is 7. The maintainer stops at the third (score 8) and never sees the fourth (score 9). If the order of arrival were 6, 4, 9, 8, 7, the maintainer would choose 9. The set of available alternatives is exactly the same; the result depends on what is seen first. In the satisficing model, the order of search becomes part of the choice, and what decides that order is where attention falls.

Simon also lists several ways in which organizations make intractable decision problems tractable [@simon1978rational, pp. 353–354]. One is to look for satisfactory choices instead of optimal ones. Another is to replace abstract, global goals with tangible subgoals whose achievement can be observed and measured. A third is to divide the decision-making task among many specialists and coordinate their work by a structure of communications and authority relations. Replacing global goals with subgoals brings a further phenomenon: people identify with the subgoals they are responsible for. A 1958 study by Dearborn and Simon [@dearborn1958selective] used some data that happened to be available to show how this affects what people see. The account below follows Simon's later summary [@simon1978rational, p. 354]. Business executives read a case about a company, from a business policy casebook, and said what they saw as its principal problems. Their answers were mostly determined by their own business experience. Sales and accounting executives identified a sales problem, and manufacturing executives a problem of internal organization. This is an analysis of material that already existed, not a controlled experiment. But it shows that people in different functions who read the same material see different problems.

March and Simon's *Organizations* of 1958 treats organizations as settings in which individuals and groups with different goals take part in decisions together [@march1958organizations; @gaba2023content, pp. 2–3]. According to Gaba and Joseph's review of 2023, the book says that conflict arises under two conditions. People must need to decide jointly, and they must differ in their goals or in how they perceive reality. The data of Dearborn and Simon show differing perceptions. In an organization, what is scarce is attention rather than alternatives, and the models of the following sections all start from here.

## Sequential attention: how organizations run with conflicting goals {#sec-ag-sequential}

An organization has several goals, and they often conflict: Moot wants a stable main branch, quick review of contributors' patches, and good performance. The economist's approach is to put the goals into one utility function and trade them off by weights. Organization theory offers another description. An organization does not merge its conflicting goals into one; it attends to them in turn.

This description comes from Cyert and March's *A Behavioral Theory of the Firm* of 1963 [@cyert1963behavioral]. What follows about the book draws on the review by Gaba and Joseph, which quotes passages of the book with their page numbers [@gaba2023content]. Cyert and March see an organization as a coalition of members with different goals, in which conflict is always present. In their words: "except at the operational level, there is no internal consensus. The procedures for 'resolving' such conflict do not reduce all goals to a common dimension or even make them internally consistent" [@cyert1963behavioral, p. 117; @gaba2023content].

What keeps an organization running despite the conflict? The review lists three mechanisms, which together make up the **quasi-resolution of conflict** [@gaba2023content]:

- **Decentralized decisions and decentralized attention.** Each unit deals with a limited set of subgoals and has its own local rationality.
- **Sequential attention.** Decision makers switch their attention back and forth among several goals. When performance on one goal is above the aspiration level, they turn to the next goal that calls for action [@cyert1963behavioral, pp. 117–119; @gaba2023content].
- **Organizational slack.** Resources beyond what day-to-day operation requires. When resources are ample, projects with different goals can coexist, and the competition among them is less fierce.

The review cites Greve's summary: sequential attention is a quasi-resolution. Decision makers do not trade the goals off against one another. They treat them as constraints to be satisfied in some order of priority [@gaba2023content]. This saves cognitive effort and political strife, at the cost of decisions that may not be optimal. According to the review, later research tested this hypothesis. Poor performance on a lower-priority goal spurs reactions only when performance on a higher-priority goal meets its aspiration level.

@tbl-ag-sequential constructs an example of sequential attention from Moot's situation a year earlier. At that time about thirty pull requests arrived each week, against a review capacity of forty, so there was some slack (@sec-prologue-case). The rule is this book's, set for illustration. Each month the three goals are checked in a fixed order, and the maintainers' remaining attention goes to the first goal that has not reached its aspiration level.

::: {.table #tbl-ag-sequential title="The goals Moot's maintainers attended to in turn, over six months a year earlier (numbers constructed for teaching). Aspiration levels: no more than 2 build failures a week on the main branch; a median wait of no more than 3 days for pull requests awaiting review; benchmark throughput of a new release no lower than that of the previous release. ✓ marks a goal that meets its aspiration level."}
| Month | Build failures (per week) | Review wait (days) | Throughput change | Goal attended to this month |
|---|---|---|---|---|
| 1 | 5 | 5 | +1% ✓ | build stability |
| 2 | 1 ✓ | 7 | +1% ✓ | review wait |
| 3 | 2 ✓ | 2 ✓ | −3% | performance |
| 4 | 4 | 4 | −2% | build stability |
| 5 | 1 ✓ | 6 | −2% | review wait |
| 6 | 2 ✓ | 2 ✓ | −1% | performance |
:::

No step in the table weighs "one build failure fewer" against "two days less waiting for review". In month 4 the review wait already exceeds its aspiration level and performance is declining. But the higher-priority constraint on build failures is not met, so the other two goals have to wait. Performance is attended to only in months 3 and 6, because only in those months are the first two constraints both met. This approach needs no common measure that everyone agrees on, which is why it is workable when goals are disputed. The cost is that a goal further down the order gets its turn only once all those before it are met.

Slack acts here as a buffer. If the maintainers' review capacity far exceeded the arrivals, all three goals could be looked after at once, and the order would not matter. The order matters because attention is not enough to look after all the goals at the same time.

::: {.case title="The review queue grows in the months the build breaks"}
By the time of the prologue, a review capacity of forty a week faces arrivals of ninety. The queue grows by fifty every week, and there is no slack. Suppose the maintainers still put build stability ahead of review wait, as in @tbl-ag-sequential. In months when the build has problems, they spend half their review time fixing it. In those months they can review only twenty a week, and the queue grows by seventy a week instead of fifty. The median review wait therefore jumps in those months instead of changing smoothly. For a contributor, how long a patch waits is decided by whether the main branch is stable this month, not by how good the patch is.
:::

## Incrementalism {#sec-ag-incremental}

Sequential attention answers what to do when there are several goals at once. How, then, does a government decide budgets and policies when no one can compare all the alternatives comprehensively?

One source of this line of thought is Lindblom's 1959 article "The Science of 'Muddling Through'" [@lindblom1959science]. What follows draws on the summary of this tradition by Jones and Baumgartner in 2005 [@jones2005model, p. 326].

**Incrementalism** means that a policy choice at one point in time is a small adjustment of the previous choice. The model has been applied with particular success in the study of public budgets. Each year's budget takes the previous allocation as its "base", and any increment is divided among agencies roughly according to a "fair share". Budgets therefore drift from year to year rather than shifting abruptly. Researchers gave three reasons why participants adopt incremental rules. First, mistakes are relatively easy to reverse after small changes. Second, in a complex and uncertain environment, participants want stable expectations. Third, the overlapping and conflicting institutions of American politics push participants toward compromise.

Jones and Baumgartner derive a testable conclusion from this model [@jones2005model, pp. 326–328]. Their argument has three steps:

1. Incrementalism in its pure form means that today's decision is an adjustment of yesterday's. The decision path is therefore a random walk: each step starts from the last position.
2. Researchers do not know how each adjustment is made, and commonly assume that it is random. They say that the central limit theorem is a strong buttress for assuming that changes follow a normal distribution, the bell curve. By the theorem, if many terms are each drawn from some distribution with finite variance, their sum is approximately normally distributed. The paper does not say which quantities the theorem acts on. For it to apply to each year's change, a year's change has to be seen as the sum of many small adjustments (the book's inference).
3. So under incrementalism the distribution of policy changes should be normal. When budgets rise as a whole with economic growth, the conclusion still holds in terms of percentage changes. The center of the distribution moves to a positive number, and its shape stays the same.

From this they hold that there is no need to argue any further over how large a change must be to count as "incremental". It is enough to look at the distribution of all the changes: if it is not normal, incrementalism cannot be the only decision process. The central limit theorem used in step 2 has its conditions, which they mention at different places in the paper [@jones2005model, pp. 327, 332, 336]. The terms must be independent, have finite variance, and be sufficiently many, and no handful of them may far outweigh the rest. The way the test is done requires one more condition: the changes pooled for comparison come from the same distribution. @sec-ag-punctuated tests this conclusion with budget data and discusses where these conditions fail.

## The garbage can model {#sec-ag-garbage}

The organizations of the last two sections at least know what they want; they simply have many goals and little attention. Some organizations are less orderly. Their goals are unclear, their ways of working are unclear, and people come and go. How are decisions made there?

### Organized anarchies

In 1972 Cohen, March, and Olsen called organizations or decision situations with three properties **organized anarchies** [@cohen1972garbage, p. 1]. The first is problematic preferences. The organization operates on a variety of inconsistent and ill-defined preferences, and often discovers what it wants through action. The second is unclear technology. The organization's own processes are not understood by its members, who work by trial and error and from past experience. The third is fluid participation. Participants vary in the time and effort they devote to different domains, and this changes over time. They say that these properties are present in any organization in part, part of the time, and are particularly conspicuous in public, educational, and illegitimate organizations. The model is based heavily on seven earlier studies of universities [@cohen1972garbage, p. 2].

A **choice opportunity** is an occasion when an organization is expected to produce a decision. They liken it to a garbage can into which participants dump various kinds of problems and solutions [@cohen1972garbage, pp. 2–3]. In such an organization four things are looking for one another. Choices look for problems. Issues and feelings look for decision situations in which they might be aired. Solutions look for issues to which they might be an answer, and decision makers look for work. A decision does not come from listing alternatives, assessing their consequences, and then choosing. It comes about when several relatively independent streams meet at some moment. The model considers four streams:

- **Choice opportunities**: for example, signing contracts, hiring people, spending money, assigning responsibilities.
- **Problems**: the concerns of people inside and outside the organization; each problem requires a certain amount of energy to be solved.
- **Solutions**: ready-made products or practices. In the simulation, solutions do not appear on their own. They enter only as a **solution coefficient** for each period, which determines how much of the participants' energy turns into effective capacity to solve problems.
- **Participants**: each participant can devote a certain amount of energy in each period.

### The simulation program

The three authors wrote the model as a Fortran program, printed as an appendix to the article [@cohen1972garbage, Appendix]. This book re-implemented it from that program (`src/sim/garbage-can.ts`). The algorithm box below describes what the program actually does, including some details that are in the program but not in the text.

::: {.algorithm #alg-ag-garbage title="One period of the garbage can model"}
Each choice opportunity has an energy **requirement** and an amount of energy **expended** on it. The **deficit** of a choice is its requirement minus the energy expended. Each period proceeds in the following order.

1. **Entry.** Choices and problems whose entry time has come become active.
2. **Problems choose choices.** Each active problem looks at the active choices it has access to. It goes to the one with the smallest deficit at the end of the previous period, that is, the one that seems closest to being made. For a problem already attached to some choice, the deficits of the other choices include its own requirement, since it would take that requirement with it. A choice that has just entered and that no one has touched yet counts, as the program sets it, as requiring 1.1, whatever the load.
3. **Decision makers choose choices.** Each decision maker likewise goes to the choice with the smallest deficit at the end of the previous period, among the active choices it can take part in. For a decision maker already working on some choice, the deficits of the other choices are reduced by its own effective energy of the previous period, since it would put that energy in.
4. **Bookkeeping.** Each choice's requirement equals the sum of the requirements of the problems attached to it. The effective energy of the decision makers working on it (potential energy times the period's solution coefficient) is added to the energy expended. The energy expended is never reset.
5. **Decision.** An active choice whose energy expended is at least its requirement is made, and this resolves the problems attached to it. A choice with no problems attached has a requirement of zero, and so is made at once.

In steps 2 and 3, when deficits are equal, the choice with the smaller number is taken.
:::

The program itself does not record how decisions are made. The article defines three styles in words [@cohen1972garbage, p. 8], and this book classifies each decision from the history of a run by these definitions:

- **Resolution**: problems are attached to the choice, and they are resolved in the decision.
- **Oversight**: when the choice comes up, the problems are all attached to other choices, and it is made quickly without any problems.
- **Flight**: problems were attached to a choice for some time without being resolved, and then moved to a choice that seemed more promising. The empty choice left behind is then made, but resolves no problem.

When some of the problems on a choice leave and the rest are resolved, the article counts it as resolution. It notes that this slightly exaggerates the share of decisions made by resolution. The classification rule is the book's reading of this text. A choice with problems attached when it is made counts as resolution. One with no problems attached counts as flight if problems were attached earlier, and as oversight if none ever were.

The example below is constructed by this book. It is small enough to follow on paper, yet contains all three styles of making decisions.

::: {.example .trace #ex-ag-trace title="Three choice opportunities, four problems, two decision makers"}
Choice opportunities U, V, and W enter in periods 1, 2, and 4. Problems 1 to 4 all enter in period 1, and each requires 1 unit of energy. Decision makers X and Y each have a potential energy of 1 per period, and the solution coefficient is 0.5, so each contributes 0.5 units of effective energy per period. Any problem can enter any choice, and any decision maker can take part in any choice. In the table, "required / expended" gives the values at the end of each period.

| Period | What happens | Problems at | X, Y at | U | V | W |
|---|---|---|---|---|---|---|
| 1 | U enters and is the only active choice | U | U | 4 / 1 | not entered | not entered |
| 2 | V enters. The problems compare: staying at U leaves a deficit of 4 − 1 = 3, going to V gives 1 + 1.1 = 2.1, so all go to V. The decision makers compare: staying at U is 3, going to V is 1.1 − 0.5 = 0.6, so they go to V as well. U has no problems left, and its requirement is 0: **U is made by flight** | V | V | 0 / 1 | 4 / 1 | not entered |
| 3 | Only V is active | V | V | made | 4 / 2 | not entered |
| 4 | W enters. The problems compare: staying at V is 4 − 2 = 2, going to W is 2.1, so they stay. The decision makers compare: staying at V is 2, going to W is 0.6, so they go to W. W has no problems: **W is made by oversight** | V | W | made | 4 / 2 | 0 / 1 |
| 5 | Only V is active, and the decision makers return to V | V | V | made | 4 / 3 | made |
| 6 | **V is made by resolution**, and all four problems are resolved | resolved | V | made | 4 / 4 | made |
:::

How is U made in period 2? In that period the problems and the decision makers have already left, and U is made on the energy left from period 1. W in period 4 is the same: it is made in the period in which it enters, without dealing with any problem. Both decisions are "made", and they will appear in the organization's records, but they resolve nothing.

The general cause of flight lies in the comparison of period 2. A choice that has just entered counts as requiring 1.1, while an old choice with several problems attached has a much larger deficit. So whenever a new choice enters, the problems may move to it, and the old choice, left without problems, is made on the energy already expended. The 1.1 does not vary with the load. The heavier the load, the more each problem requires, and the cheaper a new choice therefore looks.

@fig-ag-trace shows the example period by period. In the figure you can change who moves, which is an option of the program itself. The runs the article reports all let both problems and decision makers move [@cohen1972garbage, p. 17]. When only decision makers move, the problems stay at U. Then U is made by resolution in period 6, V and W are both made by oversight, and there is no flight. When only problems move, U and V are made by flight one after the other. W is still not made at the end of period 6, and none of the four problems is resolved. When neither moves, U resolves all the problems in period 4, two periods earlier than in the example. In this example, then, flight comes from the movement of problems, and the choices that newly enter delay the actual resolution.

```{figure}
//| figure: ag-trace
//| label: fig-ag-trace
//| fig-cap: "A period-by-period trace of @ex-ag-trace. Each column is a choice opportunity; the bars are the energy required and the energy expended, circles are decision makers, squares are problems, and a magenta border marks what has just moved in this period. A decision that has been made is framed in seal red, both in the columns above and in the cells of the history below. The letter in a cell gives the style: R (resolution), O (oversight), F (flight). \"Who moves\" can let only problems or only decision makers move. The numbers of the example are constructed for teaching, and the rules are taken from the program of Cohen, March, and Olsen."
movement: both
```

### The article's conclusions

The article uses the program to compare 81 kinds of organization, obtained by combining three values on each of four dimensions:

- **Net energy load**: the difference between the energy required to solve all problems and the effective energy available. Each problem requires 1.1 units of energy under light load, 2.2 under moderate load, and 3.3 under heavy load. The decision makers' effective energy over the 20 periods totals 66 units. Under light load, solving all 20 problems requires only 22 units; under heavy load it requires 66, exactly all of it [@cohen1972garbage, p. 5].
- **Access structure**: which problems can enter which choices. Under unsegmented access any problem can enter any choice. Under specialized access each problem can enter only one designated choice. Hierarchical access lies between the two.
- **Decision structure**: which decision makers can take part in which choices, likewise of three kinds; under specialized decisions each decision maker can take part in only one choice [@cohen1972garbage, p. 6].
- **Energy distribution**: important decision makers have less energy, all have equal energy, or important decision makers have more.

Each kind of organization was run once under each of the four combinations of two orders of choice entry and two orders of problem entry, 324 runs in all [@cohen1972garbage, p. 8]. Choices enter one per period and problems two per period, all within the first 10 periods; each order was generated at random and then fixed. Every run has 20 periods, 10 choice opportunities, 10 decision makers, and 20 problems. The solution coefficient is 0.6 in every period, and all the decision makers together have a potential energy of 5.5 per period [@cohen1972garbage, pp. 4–7].

The article describes the course of a run with several statistics [@cohen1972garbage, pp. 8–9]. **Problem activity** is the number of periods in which a problem is unresolved and attached to some choice. **Problem latency** is the number of periods in which a problem is unresolved but attached to no choice. Both are summed over all problems. **Decision maker activity** is the number of times a decision maker shifts from one choice to another. **Decision difficulty** is the number of periods in which a choice is active, summed over all choices.

The article draws eight properties from the histories of the runs [@cohen1972garbage, pp. 9–11]. Those relevant to this chapter are these:

- Resolution is not the most common style, except where flight is severely restricted (for instance, under specialized access) or in a few cases under light load. Over all runs, on average 1.0 choice per run was not made, but 12.3 problems were not resolved.
- The whole process is very sensitive to load. As load increases, problem activity, decision maker activity, and decision difficulty generally rise, and more decisions are generally made by flight and oversight. But the rise is not steady. By Table 2 of the article, the share made by flight or oversight is highest under moderate load (0.70) and slightly lower under heavy load (0.64). The article also describes an organization with unsegmented access and specialized decisions. It stays quite stable as load changes, makes virtually all decisions, and solves virtually no problems.
- Decision makers and problems tend to move together from one choice to another. Decision makers would feel that they are always working on the same problems in different settings, mostly without result.
- Important problems are more likely to be resolved than unimportant ones, and early problems more likely than late ones. Important choices, on the other hand, are less often made by resolution. There is one exception in the article's Table 3, which counts only hierarchical access. Among early problems, the share of important ones resolved (0.46) is slightly lower than that of unimportant ones (0.48).

### How far the reproduction goes

To what extent does this book's re-implementation reproduce these results? One circumstance must be explained first. When the program compares deficits and two are equal, it takes the choice with the smaller number, and this rule is explicit. But numbers such as 1.1, 2.2, and 0.33 can be represented in a computer only approximately. Two deficits that are equal in exact arithmetic may differ in the last digit on the original machine. Which one is smaller then depends on rounding, and the article does not say how these comparisons were decided. This book calls such a comparison a **tie** and always decides it by exact arithmetic, which is an arbitrary convention. For organizations with many ties, the results depend on this convention, so every simulation result cited in this chapter says whether its runs contain ties. The example above has only one: in period 6 the energy expended on V exactly equals its requirement. Multiples of 0.5 are exact in a computer, so rounding does not affect it.

@tbl-ag-replication sets Table 1 of the article beside this book's results. Of the 324 runs, 134 contain ties.

::: {.table #tbl-ag-replication title="Share of decisions made by resolution, by load and access structure; each cell is the mean of the shares over the group's 36 runs. Each cell reads 'article / this book': the article is Table 1 of Cohen, March, and Olsen, and this book is the re-implemented program on the same 324 runs."}
| Load | Unsegmented | Hierarchical | Specialized |
|---|---|---|---|
| Light | 0.38 / 0.41 | 0.61 / 0.48 | 0.65 / 0.65 |
| Moderate | 0.04 / 0.06 | 0.27 / 0.31 | 0.60 / 0.59 |
| Heavy | 0.35 / 0.35 | 0.23 / 0.23 | 0.50 / 0.50 |
:::

The heavy-load row agrees exactly. The other cells differ by no more than 0.04, except the cell for light load and hierarchical access, which differs by 0.13. The difference in this cell cannot be explained by ties, and its cause has not been found. The properties listed above are all reproduced by this book's program; the checks are in `test/garbage-can.test.ts`.

::: {.note title="Details of the reproduction"}
- **That cell of Table 1.** Of the 36 runs with light load and hierarchical access, 24 contain no ties. Even if every decision in the other 12 were made by resolution, the cell would reach at most 0.597, not 0.61. The article's 0.55 in the "All" column is the average of the three cells of this row and agrees with 0.61, so the cell is unlikely to be a misprint. Whether the difference comes from some point where this book's program differs from the original, or from the way the article computed this cell, has not been found. The other eight cells are all within what ties can explain.
- **Table 5.** The article gives detailed statistics for 12 kinds of organization, and this book agrees with 7 of them to the article's precision. The 5 that disagree all contain ties. The article's shares of resolution for them all fall within the range that changing only the runs with ties could reach. The differences may come from how the original machine decided these comparisons. But this is only a guess: the book tried single-precision floating point and IBM hexadecimal floating point (with both truncation and rounding), and none of these reproduced the 5.
- **Other statistics.** The mean number of unresolved problems per run is 12.3 in the article and 12.01 in this book. This book's values for Tables 2, 3, and 4 differ little from the article's. The largest difference is problem activity under moderate load: 204.3 in the article and 201.3 in this book.
:::

@fig-ag-garbage lets you work with these 81 kinds of organization. It starts with an organization that has moderate load, unsegmented access, specialized decisions (each decision maker can take part in only one choice), and equal energy. Its runs contain no ties. Over the four entry orders it makes 36 decisions in all, every one of them by flight, and not one of the 20 problems is resolved. This is exactly the kind of organization that the article says stays quite stable as load changes [@cohen1972garbage, p. 9]. Switch the load to light, and the runs again contain no ties. Still no problem is resolved, but 16 of the decisions are now made by oversight instead.

Switch the access structure to specialized, and flight disappears. Of the 28 decisions made, 15 are made by resolution, and the mean number of unresolved problems per run falls from 20 to 12.75. The cost is that problem latency goes from 0 to a mean of 127.25 periods per run. This organization is in Table 5 of the article, this book's results agree with the article's, and its runs also contain no ties. The reason can be read directly from the rules: under this structure each problem can enter only one choice. Once a problem is attached, it has nowhere else to go, and flight cannot happen. The cost is that problems must wait for the one choice they can enter to appear.

```{figure}
//| figure: ag-garbage
//| label: fig-ag-garbage
//| fig-cap: "The garbage can model of Cohen, March, and Olsen, run with the settings of the article. The grid is the history of one run. Each cell is the state of one choice opportunity in one period. The number in the cell is the number of problems attached to the choice, and a dot means that decision makers are working on it. A cell framed in seal red is the period in which the decision is made, and the letter in it gives the style. Below are statistics for this kind of organization. They give the styles of the decisions and the number of ties over the four entry orders together, and each statistic's value in the run shown and its mean over the four runs. For the 12 kinds of organization in Table 5 of the article, the article's values are listed alongside. Choices and problems each have two entry orders, labeled a and b, and the grid shows one combination of them. You can change the load, the access structure, the decision structure, and the energy distribution."
load: 1
access: 0
decision: 2
energy: 1
entry: aa
```

### Criticism of the simulation program {#sec-ag-garbage-critique}

Switch the decision structure in the figure to unsegmented, and another phenomenon appears. In every period all the decision makers at work crowd onto the same choice, and the problems also move as a body. Bendor, Moe, and Shotts reran the program in 2001. Their abstract reports that the program's agents move in lockstep, in a way strikingly different from the spirit of the theory. It says that the simulation and the theory are incompatible [@bendor2001recycling]. What follows draws on the account of Fioretti and Lomi [@fioretti2008agent, paras. 3.14–3.17]. The rule of choosing the smallest deficit makes all participants and all problems move in a block to the same choice. When flight occurs, the problems and the participants all leave in the same period. The choice is then made with neither problems nor participants, only because its requirement has become zero while the energy expended remains. U in period 2 of @ex-ag-trace is exactly this case.

This book tested the claim of lockstep on its re-implemented program. In all 108 runs with unsegmented decisions, in every period all the decision makers at work are on the same choice, without exception. Of these 108 runs, 78 contain ties, and the 30 without ties behave the same way. The deficits the decision makers see differ only by the energy each of them subtracts, and in these runs that never changes the ranking. The organization the figure switches to (moderate load, unsegmented access and decisions, equal energy) has 420 ties. How its decisions are made depends on the convention described above, so it is used here only to show the lockstep.

Olsen replied in the same issue of the journal [@olsen2001garbage]. According to Fioretti and Lomi, his argument was that this structure captures something real. Members of an organization move through one choice opportunity after another, meeting the same problems again and again without ever solving them [@fioretti2008agent, para. 3.15]. Fioretti and Lomi hold that this phenomenon should emerge from the model, not be prescribed by design. They rewrote the model so that participants and problems each act on their own. Most parameters are 10 times those of the original model, and choice opportunities are no longer selected by a deterministic rule [@fioretti2008agent, para. 6.4]. They arranged the conclusions of the original article into eight properties and tested each in the new model [@fioretti2008agent, paras. 6.1, 6.5]. Five are confirmed:

- only a few decisions solve problems;
- the efficiency of the organization depends on the difficulty of the problems;
- some problems stay unsolved for a long time;
- participants and problems chase one another across choice opportunities;
- the most important choice opportunities are least often made by resolution.

Three are not, among them that the most important problems are solved first. That participants meet the same problems again and again emerges spontaneously in their model and is not prescribed by design [@fioretti2008agent, para. 6.33]. Their model also does not confirm the article's claim about organizations with unsegmented access and specialized decisions [@fioretti2008agent, para. 6.16].

::: {.case title="Which issues may be raised at which of Moot's meetings"}
Think of Moot's weekly meeting, release review meeting, and storage design review meeting as choice opportunities. Think of the new storage engine from the prologue, which no one has time to review, as a problem. Suppose each maintainer is responsible for only one kind of meeting (specialized decisions), while any issue can be raised at any meeting (unsegmented access). The model then gives a history like that of the starting state of @fig-ag-garbage. Issues are always carried to the latest meeting, and each meeting makes its decision after the issues have been carried away. These decisions are all made by flight and resolve nothing.

If each kind of issue can be raised only at a designated meeting (specialized access), the storage engine can go only to the storage design review. It has nowhere to flee to: either it is resolved there, or it keeps waiting. In the model, flight then disappears and some problems are resolved, at the cost of problems queuing for the one meeting they can enter (the specialized access state of @fig-ag-garbage). This is a property of the model, not a prediction about Moot. It shows that rules on which problems may enter which arenas change the way decisions are made as well as their efficiency.
:::

## Multiple streams and policy windows {#sec-ag-streams}

The garbage can model is about the inside of one organization. The government of a country faces far more issues: in a given year, why does this issue rather than that one get onto the agenda of policymakers?

Kingdon's *Agendas, Alternatives, and Public Policies* of 1984 borrowed the garbage can model to study the US political system [@kingdon1984agendas; @cairney2016kingdon]. What follows draws on two later texts of 2016: a review by Cairney and Jones, and Baumgartner's retrospective on Kingdon's research methods.

As Cairney and Jones summarize it, Kingdon holds that for policy to change markedly, three **streams** must come together at the same time [@cairney2016kingdon, accepted manuscript, pp. 6–7]. The three streams develop independently, and they come together during a brief **policy window** (also called a window of opportunity):

- **The problem stream**: attention lurches suddenly to a policy problem. Very few problems receive the attention of policymakers. Getting it is itself a major achievement, and it must be acted upon before attention shifts elsewhere. A shift of attention may come from a focusing event, or from the sense that a well-thought-out solution already exists.
- **The policy stream**: a solution to the problem already exists. While attention lurches quickly from issue to issue, viable solutions take a long time to develop. Solutions are proposed, discussed, and revised in policy communities, and gradually gain acceptance.
- **The politics stream**: policymakers have the motive and the opportunity to turn a solution into policy. This depends on their own beliefs, the national mood, and the feedback from interest groups and political parties. In many cases a change of government provides both motive and opportunity.

Solutions take shape slowly, while attention lurches quickly. The gap between the two is filled by **policy entrepreneurs**. They develop solutions in advance, wait for the right moment, and use a relevant problem to draw attention to their solution [@cairney2016kingdon, accepted manuscript, p. 6]. Cairney and Jones sum this up as "solutions chasing problems". It is the same idea as the solutions looking for problems in the garbage can model.

Putting these points together shows how a window opens and closes. A focusing event draws attention, or a change of government brings in people willing to act, and the window opens; once attention moves on, it closes. The window stays open only briefly, and only those who already have a solution in hand have time to push it onto the agenda (the book's inference).

::: {.case title="A window opened by data loss"}
Suppose a Moot user reports losing data after an upgrade, caused by a design flaw in the old storage layer. This is a focusing event: the maintainers' attention suddenly shifts to the storage layer. The author of the new storage engine had written the design and prepared the tests long ago, and now proposes the engine as the direction for the fix. The engine, which had waited months without review, is reviewed this week. In the language of multiple streams, the problem (the data loss), the solution (the ready engine), and maintainers willing to touch the storage layer come together this week. Had the author not been prepared, the window would have closed when attention turned elsewhere. This situation is constructed to illustrate the framework; it is not a prediction derived from the model.
:::

What is the evidence for this theory? Kingdon studied one country (the US), one period (from the postwar years up to the 1980s), and a few policy areas (health and transportation) [@cairney2016kingdon, accepted manuscript, p. 3]. His methods were mainly interviews and documentary analysis, with 240 interviews [@cairney2016kingdon, accepted manuscript, p. 13]. According to Baumgartner's retrospective, the interviewees were the health and transportation policy communities in Washington, and the interviews were conversations [@baumgartner2016kingdon, p. 61]. The questionnaire had only seven questions. The first asked what major problems the interviewee and others in the field had been most concerned with recently, and after that Kingdon probed only as necessary. So multiple streams is a framework drawn from cases and interviews. It is not a statistically tested model. Of the 41 studies applying multiple streams that Cairney and Jones examined, 22 followed the same method of interviews and documentary analysis [@cairney2016kingdon, accepted manuscript, p. 13].

Baumgartner also points out that Kingdon distinguished between "essential" and "residual" randomness [@baumgartner2016kingdon, p. 59]. For Kingdon, institutions and other factors do give structure to the setting of agendas. Elections occur at regular intervals, the national mood changes only slowly, and policy entrepreneurs look for windows that are open only for certain periods. Once these structures have done their work, residual randomness remains. The window may close unexpectedly, and an election may yield an unexpected winner. So Kingdon spoke of probabilities of outcomes rather than of definite predictions.

Multiple streams and the garbage can model both treat solutions as an independent stream. In the 1972 simulation program, solutions appear only as a coefficient (@sec-ag-garbage). What happens when solutions become cheap and pour in without end is the question of @sec-cp-garbage.

## Punctuated equilibrium {#sec-ag-punctuated}

The previous sections all describe how attention is allocated. If attention shifts in jumps, what record do government decisions leave? This question can be answered with data, and @sec-ag-incremental has already given a prediction: if decision-making is incremental, the distribution of budget changes should be normal.

### The distribution of budget changes

Baumgartner and Jones's *Agendas and Instability in American Politics* of 1993 proposed **punctuated equilibrium** in policy. Policy is stable for long periods, and is occasionally interrupted by short spells of drastic change [@baumgartner1993agendas]. What would budgets look like under this model? Mostly tiny changes, and now and then a burst of rapid change, Jones and Baumgartner wrote in 2005: a distribution called leptokurtic, explained below [@jones2005model, p. 329].

Their evidence is the changes in US congressional budget authority [@jones2005model, pp. 328–329]. The Office of Management and Budget (OMB) divides the budget into subfunctions. They pooled the inflation-adjusted annual percentage changes of all of them for fiscal years 1947 through 2003, and plotted how often each size of change occurs. A normal distribution with about the same standard deviation, overlaid for comparison, shows that the distribution is clearly not normal. This shape is called **leptokurtic**. Compared with a normal distribution with the same standard deviation, it has more small changes close to zero and more very large changes, and fewer changes of moderate size. One statistic that measures it is **kurtosis**: the fourth central moment divided by the square of the variance. The kurtosis of a normal distribution is 3, and that of a leptokurtic distribution is greater than 3. They also list studies that found the same distribution elsewhere, among them in US municipalities, in British and German national budgets, and in Danish local budgets. They conclude that public budgeting is not incremental.

In 2009, 13 authors including Jones and Baumgartner extended this test to the central governments of seven countries and to two kinds of subnational government (US states and Danish local governments) [@jones2009general]. The article reports that budget changes in many Western democracies follow a distribution that is not normal, a power law, in which very large changes are far less rare than in a normal one. This implies that budgets are highly incremental most of the time, but are occasionally punctuated by large changes. The pattern holds whether the system is parliamentary or presidential, and at every level of government [@jones2009general, abstract].

Institutional friction is the resistance that political institutions put up against change. They rank the seven countries by it with a rough index of four parts [@jones2009general, p. 869]. The parts are the share of time in which a single-party majority government ruled, the dominance of the executive over the legislature, federalism, and bicameralism. This ranking is strongly correlated with how leptokurtic the budget changes are (Spearman's rank correlation 0.75), and they describe this as preliminary work. Leptokurtosis is measured by **L-kurtosis**, a standardized measure of kurtosis that corrects the oversensitivity of ordinary kurtosis to extreme values [@jones2009general, p. 860].

These surveys cover several countries and decades of budget records, and what they reject is the claim that pure incrementalism is the only decision process. By the argument of @sec-ag-incremental, a normal distribution comes from the sum of many small, independent adjustments with finite variance. If the observed distribution is not normal, some condition fails. The test, however, also relies on the condition stated at the end of that section: the pooled changes come from the same distribution. Pooling series with different variances by itself makes a distribution leptokurtic, even if each series' own changes are normal (the book's inference). For example, let half the changes come from a normal distribution with standard deviation 1 and half from one with standard deviation 3. The kurtosis of the pooled changes is then about 4.9 (the book's calculation). The 2009 article also analyzes two single long series, US outlays from 1800 to 2005 and French outlays from 1820 to 2002. These too are quite leptokurtic [@jones2009general, pp. 859–860]. But the article also says that, at least until the recent financial crisis, the volatility of the budget series declined over time. A series whose volatility gradually shrinks has different variances in its earlier and later parts, which is again a mixture (the book's inference).

### Disproportionate information processing

Jones and Baumgartner's explanation is **disproportionate information processing** [@jones2005model, p. 335]. In monitoring the world, decision makers in effect rely on a basket of indicators. But their attention fixes on a few of them, which the article calls indicator lock. The weights of the indicators are therefore unequal, probably severely so. The authors ran a simple simulation. They generated 10,000 random numbers for each of five non-normally distributed variables, gave one variable a weight of 0.8 and each of the other four 0.05, and summed. The resulting distribution has a kurtosis of 5.65 and is clearly leptokurtic. They say that this cannot have resulted from the non-normality of the indicators, only from the weights. When the weights differ greatly, the central limit theorem no longer guarantees that the sum tends to normal. However, the variable with the largest weight was a cube, which is itself highly non-normal [@jones2005model, p. 335, n. 6]. On the next page the article also says that if the indicators were all normal, the weighted sum would be closer to normal [@jones2005model, p. 336]. So the simulation shows something narrower. When the weights are very unequal, the sum keeps the shape of the few dominant indicators. It does not become normal just because a few terms are added (the book's inference). This violates exactly the last condition listed in @sec-ag-incremental: one indicator far outweighs the rest.

The second source is **institutional friction** [@jones2005model, pp. 345–347]. Political institutions impose costs on action, so a signal must be strong enough to cross a threshold before it provokes a response. Pressure that provokes no response does not vanish. It accumulates, until it is released all at once. With Stimson they designed a dynamic simulation to test this idea. The simulation has four components: an input signal, a friction mechanism, error accumulation, and a response. The input signal in each period is drawn from the standard normal distribution. Friction is represented by a threshold $C$: below the threshold the system responds only partially, and the extent of the response is set by an efficiency parameter $\lambda$. The part of the signal that receives no response accumulates and is added to the next period's signal strength. There is also an amplification parameter $\beta$, which is 1 in their example. The accumulated pressure may also "blow over". When a signal has the opposite sign to the accumulated pressure, the model lets the whole situation subside.

The article does not spell out every detail. The formula in a footnote distinguishes only two cases: when $s_t + S_{0,k} > C$, the response is $\beta s_t$, and otherwise it is $\lambda\beta s_t$ [@jones2005model, p. 346, n. 11]. Here $s_t$ is the signal of the period, and the footnote does not define $S_{0,k}$. The text, however, says that the accumulated delay implies overresponse when a response finally does occur [@jones2005model, p. 345]. Read literally, the formula's response contains only the current signal. The accumulated pressure is then not released by a response, and there can be no overresponse (the book's inference). The program was written by Stimson, and the article says that it is available from the authors at policyagendas.org [@jones2005model, p. 345, n. 10]. The program itself was not published with the article.

This book therefore does not try to recover their simulation, but builds an illustrative model on the idea they describe (`src/sim/friction.ts`). It keeps the standard normal input, the threshold $C$, the share $\lambda$ of the response below the threshold, and the amplification parameter $\beta$. It also keeps the accumulation of the part not responded to, and an optional blow-over rule. The three points below are this book's own choices:

- **The threshold is symmetric.** What is checked is whether the absolute value of the pressure exceeds $C$, since budgets are cut as well as increased; the footnote's formula gives only the positive side.
- **Crossing the threshold releases all the pressure and resets the accumulation to zero.** Only this gives the overresponse that the article's text speaks of.
- **The blow-over rule is off by default.** With it off, nothing is lost: with $\beta = 1$, the sum of all responses plus the pressure still accumulated at the end equals the sum of all signals.

::: {.algorithm #alg-ag-friction title="A threshold model of attention (the book's illustration)"}
Parameters: the threshold $C \ge 0$, the share of response below the threshold $\lambda \in [0, 1]$, and the amplification parameter $\beta$ (set to 1). The accumulated pressure starts at $z = 0$. In each period:

1. Draw a signal $s_t$ from the standard normal distribution.
2. The pressure is $x_t = z + s_t$.
3. If $|x_t| > C$: the response is $r_t = \beta x_t$, all the pressure is released, and $z = 0$.
4. Otherwise: the response is $r_t = \lambda \beta s_t$, and the part not responded to accumulates, $z \leftarrow z + (1 - \lambda) s_t$.

Optional blow-over rule: before step 2, if $s_t$ and $z$ have opposite signs, set $z = 0$. This rule is off by default.
:::

So friction does not change how much response there is in the long run; it changes when the responses happen. With $\lambda = 1$, the response in step 4 is the signal itself and the accumulation is always zero. However high the threshold, the response then equals the signal.

::: {.example .trace #ex-ag-friction title="Four periods traced"}
Take $C = 1$, $\lambda = 0.5$, and $\beta = 1$, with the signals 0.4, 0.4, 0.8, −0.2 in turn.

| Period | Signal $s$ | Pressure $x$ | Crosses $C$ | Response $r$ | Accum. $z$ |
|---|---|---|---|---|---|
| 1 | 0.4 | 0.4 | no | 0.5 × 0.4 = 0.2 | 0.2 |
| 2 | 0.4 | 0.2 + 0.4 = 0.6 | no | 0.2 | 0.4 |
| 3 | 0.8 | 0.4 + 0.8 = 1.2 | yes | 1.2 | 0 |
| 4 | −0.2 | −0.2 | no | −0.1 | −0.1 |

The signals of the four periods sum to 1.4 and the responses to 1.5. Adding the −0.1 still accumulated gives exactly 1.4. If $\lambda = 0$, the responses in the first two periods are both 0, period 3 releases 1.6 at once, and the response in period 4 is 0.
:::

@fig-ag-friction starts at $C = 3$ and $\lambda = 0.4$, the setting that Jones and Baumgartner compare with the budget data [@jones2005model, p. 347, n. 13]. The illustrative model was run for 100,000 periods with each of 5 random seeds. The mean kurtosis of the responses is 15.6 (the 5 seeds give values between 15.4 and 15.7). Over these 500,000 periods, 16.4% of the responses are within 0.1 standard deviations of 0, against 8.0% for a normal distribution with the same standard deviation. And 4.47% are beyond 3 standard deviations, against 0.27% for the normal. The peak is sharper, the tails are fatter, and the middle is emptier. These are properties of the illustrative model, pinned down by the tests.

```{figure}
//| figure: ag-friction
//| label: fig-ag-friction
//| fig-cap: "A threshold model of attention, the book's illustration (@alg-ag-friction). Top: the first periods of one run. In each period the pale gray bar on the left is the input signal, the solid bar on the right is the system's response, and a dot means that the pressure crossed the threshold. Bottom: the distribution of 100,000 responses in units of standard deviation. The dashed line is the normal distribution with the same standard deviation. The three numbers in the figure all come from the same random seed; the text cites the mean over 5 seeds. You can change the threshold C and the sub-threshold response λ, and turn on \"Pressure may blow over\". The model is built on the idea Jones and Baumgartner describe and does not reproduce their numbers."
threshold: 3
leakage: 0.4
blowOver: false
```

Jones and Baumgartner report several conclusions of their simulation [@jones2005model, p. 347]. When friction is large enough, the output distributions are always leptokurtic; a footnote says that this holds for $C \ge 1$. The higher the threshold, the larger the kurtosis. With $\lambda = 1$ the threshold has no effect, and the kurtosis equals the 3 of the normal input. The illustrative model shows all three, and they can be seen in the figure. Pull $\lambda$ up to 1 and the distribution coincides with the normal curve. Lower $C$ from 3 to 1 and the kurtosis falls from about 15 to about 4. At $C = 0$ every period crosses the threshold, and the response is the signal. The book's tests check every combination of $C = 1, 2, 3$ and $\lambda = 0, 0.2, 0.4, 0.6, 0.8$ on 5 seeds: the kurtosis is always above 3, and rises with the threshold.

There are two things the illustrative model does not reproduce.

- **The numbers.** At the same setting, their Figure 7 prints a kurtosis of 370.89 [@jones2005model, p. 348, Figure 7], against 15.6 for the illustrative model, a difference of more than twentyfold.
- **The direction of change with $\lambda$.** In their Figure 8, at every threshold the kurtosis falls as $\lambda$ increases. The text says that kurtosis is exceptionally large when the threshold is high and little response leaks past it [@jones2005model, pp. 347, 349]. In the illustrative model at $C = 3$, as $\lambda$ increases from 0 to about 0.3 the kurtosis rises instead, and only then falls. The mean over 5 seeds goes from 14.3 to 16.6. In the figure, pulling $\lambda$ from 0.4 down to 0 makes the kurtosis smaller.

The article itself says that the simulated distribution is not as leptokurtic as the actual budget data, which have both a more concentrated central peak and fatter tails [@jones2005model, p. 347]. Their judgment is that institutional friction, at least as they have modeled it, cannot fully account for the budget distributions. They hold that this is almost certainly because the model considers only friction, with no positive feedback and cascades, and assumes that cognitive costs do not matter. So both their simulation and the book's illustration show that one mechanism can produce this shape. Neither shows that this mechanism is what produced the shape of the budgets.

## Limits {#sec-ag-limits}

The models of this chapter are all descriptive. They describe how organizations and governments actually decide what to deal with first, not how they should decide. Satisficing, sequential attention, and incrementalism are all described as workable under limited attention, but "workable" does not mean "good". The goal ranked last in @tbl-ag-sequential waits a long time, and in the garbage can model many decisions resolve no problem at all.

Nor does this chapter give a mathematical model of priorities. @sec-allocation models priorities as the allocation of a budget. Given a total, a vote decides which projects to fund. A group making up some share of the voters should be able to decide roughly that share of the outcome. This model captures "how much". But priorities also involve order and dependencies (@sec-al-limits). The sequential attention and policy windows of this chapter are about order: which goal is looked at first, rather than how much attention each receives. Priorities can be modeled as budget allocation, but they are not only budget allocation.

Most of these models took shape in an era when solutions were scarce and proposing one took great effort. The garbage can program does not even have separate solutions, only a coefficient. The article says that when solutions are easier to find, the net energy load falls [@cohen1972garbage, p. 12]. In the original program, then, more solutions can show up only as a larger solution coefficient, with the same effect as a lighter load. Which conclusions need revising once solutions become cheap is the question of @sec-cheap-proposals. That chapter reuses this chapter's garbage can simulation. It also adds cheap proposals as a burden on review to see how the program's results change (@sec-cp-garbage). Whether repeated choice leads to the lock-in of a practice that keeps being adopted is left to @sec-revisable.

::: {.frontier}
**Settled.**

- The distribution of budget changes is not normal. From US congressional budget authority to the budgets of seven countries and two kinds of subnational government, the changes are leptokurtic. Pure incrementalism cannot by itself explain these data (@sec-ag-punctuated).
- In the program of Cohen, March, and Olsen, most decisions are made by flight or oversight, and the results are very sensitive to load. This is a property of the program. This book's re-implementation reproduced the qualitative conclusions this book checked and most of the table values; one cell of Table 1 differs for reasons not found (@sec-ag-garbage).

**Disputed.**

- Whether the garbage can program agrees with its verbal theory. Bendor, Moe, and Shotts hold that the participants in the program move in lockstep, in a way incompatible with the theory. According to Fioretti and Lomi, Olsen holds that this expresses exactly what the theory means. When Fioretti and Lomi let participants and problems each act on their own, five of the eight conclusions of the original article held and three did not (@sec-ag-garbage-critique).
- What makes budgets leptokurtic. Existing simulations can only show that some mechanism can produce this shape. They cannot show how much of it is due to institutional friction, to attention fixed on a few indicators, or to positive feedback. The pooled data also mix series with different variances. The cross-national ranking that links institutional friction to leptokurtosis covers only seven countries, and its authors call it preliminary work (@sec-ag-punctuated).
- Whether the three streams are really independent of one another, and whether policy windows can be identified in advance. The framework comes from interviews and cases, and most studies applying it also rely on interviews and documentary analysis (@sec-ag-streams).

**Unknown.**

- Whether these descriptions still hold when the number and cost of solutions change drastically. None of the models of this chapter treats the supply of solutions as a variable to study (@sec-cheap-proposals).
- What determines the order of sequential attention itself, and how long the goals ranked last are delayed in an organization without slack. The studies cited in this chapter do not answer these two questions.
:::

## Further reading {#sec-ag-reading .unnumbered}

- @simon1978rational is Simon's Nobel lecture, in plain language. It reviews the origins of bounded rationality, search, and satisficing and the early field studies that supported them.
- @gaba2023content is an open-access review and a way into the content of Cyert and March's book. It summarizes what the book said about conflict, quasi-resolution, sequential attention, and organizational slack, and the later tests of it.
- @fioretti2008agent restates the garbage can model against the Fortran statements of the original program and discusses the criticism of Bendor, Moe, and Shotts. It also gives a version written in NetLogo in which each participant acts on its own, with public code.
- @cairney2016kingdon summarizes the elements of multiple streams and examines which methods 41 studies applying it used.
- @jones2005model starts from what incrementalism implies for distributions. Static and dynamic simulations then show how disproportionate information processing produces leptokurtic budget changes. It is the main basis of @sec-ag-incremental and @sec-ag-punctuated in this chapter.
- @jones2009general is a cross-national comparison of the distributions of budget changes, whose appendix describes the source of each country's budget data.

## Exercises {#sec-ag-exercises .unnumbered}

::: {.exercise #exr-ag-earlier title="A choice opportunity that enters one period earlier"}
Change one thing in @ex-ag-trace: choice opportunity W enters in period 3 instead of period 4, and everything else stays the same. Trace the example period by period, and say in which period and by which style each of the three choices is made. You can compare with the original example in @fig-ag-trace.

::: solution
Periods 1 and 2 are as in the original example. U is made by flight in period 2, the problems and the decision makers have all gone to V, and V has a requirement of 4 and 1 expended. In period 3 W enters. The problems compare: staying at V leaves a deficit of 4 − 1 = 3, going to W gives 1 + 1.1 = 2.1, so all four problems go to W. The decision makers compare: staying at V is 3, going to W is 1.1 − 0.5 = 0.6, so they go to W as well. V has no problems left: **V is made by flight in period 3**. W has a requirement of 4 and 1 expended. From then on only W is active and gains 1 each period, and **W is made by resolution in period 6**, with all four problems resolved. In the original example, when W entered in period 4, V's deficit had already fallen to 2, less than 2.1, and the problems stayed. When W enters a period earlier, V's deficit is still 3, and the problems leave. With the same choice entering at a different time, V goes from "made by resolution" to "made by flight".
:::
:::

::: {.exercise #exr-ag-gridlock title="No response and partial response"}
Use @alg-ag-friction with $C = 2$ and the signals 0.5, 0.9, 0.8, −0.3, −1.2, −0.9 in turn, without the blow-over rule. Compute the responses over the six periods for $\lambda = 0$ and for $\lambda = 0.5$, and check whether the sum of the responses plus the final accumulation equals the sum of the signals. Which sequence looks more like what punctuated equilibrium describes?

::: solution
$\lambda = 0$: in periods 1 and 2 the pressure is 0.5 and 1.4, neither crosses the threshold, and the response is 0. In period 3 the pressure of 2.2 crosses it, and the response is 2.2. In periods 4 and 5 the pressure is −0.3 and −1.5, and the response is 0. In period 6 the pressure is −2.4, and the response is −2.4. The responses are 0, 0, 2.2, 0, 0, −2.4, the final accumulation is 0, and the sum of the responses, −0.2, equals the sum of the signals.
$\lambda = 0.5$: the pressure is 0.5, 1.15, 1.5, 0.8, −0.25, −0.55 in turn, never crossing the threshold. The responses are 0.25, 0.45, 0.4, −0.15, −0.6, −0.45, which sum to −0.1; the final accumulation is −0.1, for a total of −0.2, which also equals the sum of the signals.
The first sequence has long stretches without movement and occasional large changes, more like punctuated equilibrium. The second has a small change in every period, more like incrementalism. In both, the responses plus the pressure still accumulated equal the sum of the signals; with $\lambda = 0.5$, −0.1 has not yet been responded to. The difference lies in when the responses happen.
:::
:::
