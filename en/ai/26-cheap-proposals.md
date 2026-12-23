---
status: done
synopsis: "If writing a change becomes cheap, more changes may be waiting for someone to look at them. This chapter tests two things separately: whether reviewers fall further behind, and whether more or fewer matters need agreement in advance. As of December 2026, the evidence cannot yet answer either."
brief:
  question:
    - "Once proposing a solution has become cheap, do reviewers fall further behind? Do more or fewer matters need agreement in advance?"
  ideas:
    - "A platform says that merged pull requests have risen sharply. But in one study the increase disappeared after two months, and in one trial developers were slower. Whether review is tighter has no before-and-after comparison yet (@sec-cp-shift)."
    - "When more proposals arrive each week than can be reviewed, the backlog and the wait keep growing, and only a part is reviewed. Screening first can reduce the backlog, at the cost of rejecting good proposals (@sec-cp-queue)."
    - "The garbage can program of 1972 simulates how organizations decide. Counted as ready solutions, cheap proposals lighten the load; counted as matters to review, they make it heavier (@sec-cp-garbage)."
    - "Two halves are to be tested. Things that can be done separately need no agreement in advance. More proposals compete for things that many depend on and that can have only one version (@sec-cp-hypothesis)."
  evidence:
    - "**Experiment:** In a randomized trial in early 2025, experienced developers took 19% longer to complete tasks when using AI tools, with a 95% confidence interval of +2% to +39% (@sec-cp-shift)."
    - "**Simulation:** In the garbage can program, counting cheap proposals as solutions leaves fewer problems unresolved; counting them as a burden on review leaves more. Leaving out the runs in which the program met a tie does not change the direction (@sec-cp-garbage)."
    - "**Survey:** When pairs of pull requests that one coding agent had open at the same time were merged again, about one pair in five had a textual conflict. There are no human-written requests to compare with (@sec-cp-hypothesis)."
  open:
    - "**Unknown:** Whether cheap proposals are mostly things that can be done separately, or mostly compete for things that can have only one version (@sec-cp-hypothesis)."
    - "**Limit:** The queue is an example this book constructed, and the garbage can is this book's reproduction of the 1972 program with changed settings. Neither is a measurement of a real project (@sec-cp-limits)."
sources:
  - "Simon 1971"
  - "Cohen, March, Olsen 1972"
  - "Becker et al. 2025"
  - "METR 2026"
  - "He et al. 2026"
  - "Li, Zhang, Hassan 2025"
  - "Li, Zhang, Hassan 2026"
  - "Xu, Medappa, Tunc 2026"
  - "Xu, Subramanian, Karthik 2026"
  - "Alam, Mondal, Roy 2026"
  - "Stenberg 2025"
  - "Stenberg 2026"
  - "Moraes, Wolf 2026"
  - "QEMU 2025"
  - "QEMU 2026"
  - "Hammond et al. 2025"
  - "Dafoe et al. 2020"
---
# Cheap proposals: evaluation, attention, and shared state {#sec-cheap-proposals}

On Monday morning, one of Moot's maintainers opens the review queue (the story continues from @sec-prologue-case; the numbers are constructed for teaching). Ninety new pull requests arrived last week. Two of them change the same function, three fix the same issue, and all of them come with neatly written descriptions. This week she can look carefully at about eight. In the prologue, Moot receives ninety pull requests a week, and its five maintainers together can review only forty. @sec-agenda uses this queue to show how an organization with limited attention decides what to look at first. The numbers there are assumptions. This chapter first asks whether they reflect an actual change: whether language models have lowered the cost of writing a change. If they have, it then asks whether the limit of attention is tighter as a result, and whether the range of what needs agreement has grown or shrunk.

The prologue lists "AI makes consensus more important" as a hypothesis to be tested. It also states the opposite: trial and error has become cheap, and many things can be done separately (@sec-prologue-test). The prologue further says that each may hold in a different place; @sec-no-agreement makes this statement more exact and leaves the test to this chapter. This chapter does not decide in advance which is right. It first looks at which costs have fallen and which have not, and whether the capacity to evaluate and attention have become scarcer (@sec-cp-shift). It then uses two models to derive the consequences when proposals exceed review capacity (@sec-cp-queue, @sec-cp-garbage). Next it restates the two claims as two halves that can be tested, and asks for each what evidence it needs and what the existing evidence says (@sec-cp-hypothesis). Finally it turns to the risks that arise when several AI systems act on one another (@sec-cp-risks).

Most of the studies this chapter cites were published in 2025 and 2026, many are preprints, and the tools they measured change quickly. Each piece of evidence is marked with its kind and date: a measurement, a statement by those involved, a consequence of a model, or the book's inference.

## Shifting costs and the capacity to evaluate {#sec-cp-shift}

A change goes through four steps from idea to effect. Someone proposes it. Someone writes the code and tests. Someone evaluates whether it is correct and whether the project wants it. Finally it enters the shared main branch. The usual claim is that what language models lower first is the cost of the first two steps. What follows looks first at how much evidence there is for this, and then at whether the last two steps have become cheaper as well.

Simon pointed out that where information is rich, what is scarce is what information consumes, namely the attention of its recipients [@simon1971designing, pp. 40–41]. @sec-ag-attention discussed this argument. He also pointed out that people, like the computers of the time, are essentially serial devices that can attend to only one thing at a time [@simon1971designing, p. 41]. A proposal, too, is information that someone has to understand and judge. When proposing becomes cheap and the cost of evaluating stays the same, then by this argument what is scarce is the attention of those who evaluate (the book's inference). The inference has two premises: that proposing has in fact become cheap, and that the cost of evaluating has not changed. So the evidence comes first.

On the cost of producing changes, the existing evidence does not point in one direction (@tbl-cp-shift). The agents in the table and below are coding agents, that is, language model programs that can modify code, run tests, and open pull requests on their own.

::: {.table #tbl-cp-shift title="Several pieces of evidence on the cost of producing changes (as of December 2026)"}
| Source | Kind and date | Result | Conditions |
|---|---|---|---|
| A GitHub blog post [@moraes2026how] | The platform's statement, June 2026 | Pull requests merged per month across the site rose from about 25 million in January 2023 to more than 90 million | No counting method given; the post also says that more people are building in the open than at any time before |
| Li, Zhang, and Hassan [@li2025rise, p. 3] | Preprint, July 2025 | One developer submitted 164 agent-written pull requests in 3 days, against 176 written by hand over the previous 3 years | One example, not a rate |
| He et al. [@he2026speed, pp. 2, 8] | Peer-reviewed conference paper, 2026; most repositories adopted between August 2024 and March 2025 | 806 repositories that adopted Cursor against 1,380 matched repositories: lines of code added rose by 281.3% in the first month, and the gain disappeared after two months; static analysis warnings rose by 30.3% and code complexity by 41.6%, and both increases persisted | Observational data; difference-in-differences, that is, comparing the change over time in the two groups of repositories |
| Becker et al. [@becker2025measuring, pp. 1–2] | Randomized controlled trial, preprint, July 2025 | 16 experienced open-source developers worked on 246 tasks; when tools of early 2025 were allowed (mainly Cursor Pro and Claude 3.5/3.7 Sonnet), completion time was 19% longer, 95% confidence interval +2% to +39% [@metr2026uplift] | Mature projects, on average about 23,000 stars and 1.1 million lines of code [@becker2025measuring, p. 4]; the developers had worked on them for 5 years on average |
| METR's update [@metr2026uplift] | A research organization's statement, February 2026 | A second experiment, begun in August 2025 (57 developers), was affected by selection effects, and its data are unreliable. Change in completion time: −18% for developers from the original study (95% confidence interval −38% to +9%), −4% for the newly recruited (−15% to +9%). From conversations with participants, METR believes it likely that the effect in early 2026 is more favorable than its estimate for early 2025, but its own data are only very weak evidence for the size of the change | Quite a few developers did not wish to work without AI, and so did not take part or did not submit some tasks; pay was cut from 150 dollars an hour to 50 dollars; for developers using several agents at once, the timing is unreliable |
:::

More submissions do not mean more that are worth merging. In repositories with at least 500 stars, Li, Zhang, and Hassan measured acceptance rates of 64% for pull requests from OpenAI Codex, 49% for Devin, and 35% for GitHub Copilot. The authors say that this is 15 to 40 percentage points below human-written pull requests [@li2025rise, p. 9]; in their Table 5, 76.8% of human-written requests were accepted [@li2025rise, p. 12]. The human-written requests used for comparison were created in 2025 in the same repositories and not opened by any of the five agents the paper studies [@li2025rise, p. 6]. Some of them may also have been written with the help of AI. The authors caution that when the data were collected, many of these agents had been publicly released for only two months. The acceptance rate is not quality. But it suggests that the share worth merging, $g$ in the next section's model, may vary with where a proposal comes from (the book's inference).

Becker et al. include a table of claims for which they say they do not provide evidence. One is that "AI systems do not currently speed up many or most software developers". Another is that "AI systems in the near future will not speed up developers in our exact setting" [@becker2025measuring, p. 17]. He et al. call quality assurance a major bottleneck for early Cursor adopters [@he2026speed, p. 1]; this is the authors' interpretation of their data. So the three pieces of evidence point in different directions. The platform says that pull requests merged across the site are increasing. In the observational study, the gain in lines of code disappeared after two months. In the randomized trial of early 2025, experienced developers familiar with mature projects were slower instead.

Has the capacity to evaluate kept up? That is, has reviewing a change also become cheaper? This book found no study that measures, year by year, the time needed to review a change. What exists is mostly statements, plus one observational study. The same GitHub blog post says that a pull request has never been easier to create. Reviewing one, it says, still takes a human about as long as it ever did [@moraes2026how]. Stenberg, the lead developer of curl, wrote in July 2025 that the project's security team has seven members. Every security report, he wrote, engages three or four of them, perhaps for half an hour each, sometimes up to an hour or three. He also wrote that about 20% of the reports in 2025 were low-quality reports generated by AI. By early July, only about 5% had turned out to be genuine vulnerabilities [@stenberg2025death].

In January 2026, Stenberg announced that the bug bounty would stop on January 31, saying that this was to remove the incentive to submit made-up reports [@stenberg2026end]. In the next section's model, this reduces arrivals at the entrance (the book's reading). He wrote that the volume of reports curl received had risen sharply over the past four quarters. The other open-source projects with bounties used for comparison, such as Ruby, Node, and Rails, had stayed mostly flat or declined slightly. He believes curl is affected more than the average open-source project [@stenberg2026end]. These are one maintainer's account of one project's security reports, not of pull requests. He also says that pull requests are not a problem for curl, at least not yet. Patches whose quality is not good enough to pass 200 continuous integration jobs need take no human time [@stenberg2026end].

On the evaluation side, this book found only one controlled comparison. A preprint by Xu, Medappa, and Tunc (November 2026) analyzes 3,937 Python repositories. Copilot Reviewer is a tool GitHub introduced in February 2025 that reviews pull requests with AI. The authors treat a maintainer's adoption of it as the intervention in a natural experiment, and compare these repositories with ones that did not use it [@xu2026does, §4.1]. After maintainers started using it, pull requests submitted by people rose markedly in the first month and then fell below the control group. Pull requests from bot accounts rose steadily [@xu2026does, §5]. Among requests reviewed by Copilot Reviewer, those submitted by people were merged faster, with a hazard ratio of 1.042. This means that at any moment, a request not yet merged was about 4.2% more likely to be merged. Those submitted by bots were merged more slowly, with a hazard ratio of 0.785 [@xu2026does, p. 17]. The maintainers themselves chose whether to use the tool. Most of the bot accounts in the sample generate pull requests by fixed rules. Of 119 bot accounts, only 13 can be classed as agents, and they account for 1.7% of all pull requests [@xu2026does, p. 8, n. 3].

The first sentence of the prologue's thesis leaves it to this chapter to test whether the limit of attention is tighter (@sec-prologue-thesis). "Tighter" has to come down to observable quantities. For a project there are at least four. The first is the number of proposals waiting for review, and the second is the time from a proposal's submission to a decision. The third is the share of proposals that someone has reviewed, and the fourth is the time it takes to review one proposal. If the limit is tighter, the number should grow, the time to a decision lengthen, and the share shrink. The time to review one proposal should stay the same or lengthen (the book's inference). @tbl-cp-tighter lists the existing evidence.

::: {.table #tbl-cp-tighter title="Is the limit of attention tighter? Four observable quantities (as of December 2026)"}
| Observable quantity | If tighter | Existing evidence | What the evidence does not show |
|---|---|---|---|
| Proposals waiting for review | More | No year-by-year measurement found; when GitHub introduced pull request limits it quoted maintainers [@moraes2026how], which are statements | Whether the backlog is getting longer |
| Time from submission to a decision | Longer | In repositories with at least 500 stars, median time from submission to closing for accepted pull requests: OpenAI Codex 0.3 hours, GitHub Copilot 17.2 hours, human-written 3.9 hours [@li2025rise, pp. 12–13] | A comparison of sources in the same period, not a before-and-after comparison; the two agents point in opposite directions |
| Share reviewed | Smaller | In the same repositories, pull requests with no explicit review record: 75.3% of human-written ones, 58.2% of agent-written ones [@li2025rise, p. 13] | The opposite of tighter: more agent-written requests have a review record, partly from bot reviews (20.1% against 10.0%); a comparison of sources in the same period; no explicit review record does not mean that nobody looked |
| Time to review one proposal | Same or longer | GitHub says about as long as before [@moraes2026how]; at curl, each security report takes three or four people, perhaps half an hour each, sometimes up to an hour or three [@stenberg2025death]; both are statements | No measurement |
:::

Li et al. themselves caution that closing fast is not necessarily reviewing well: agentic pull requests that close quickly may indicate superficial review rather than genuine confidence [@li2025rise, p. 13]. These measurements are all comparisons between agent-written and human-written pull requests in the same period. Their directions also differ: OpenAI Codex's requests closed faster than human-written ones, GitHub Copilot's accepted requests waited longer, and agent-written requests more often, not less often, had a review record. That more requests are merged across the site likewise says nothing about whether review is tighter in any one project. More merges may mean more review, or shallower review (the book's inference). As of December 2026, none of the four quantities has a comparison from before and after proposals became cheap. So this book can treat a tighter limit of attention only as a claim still to be tested.

@tbl-cp-steps sets the steps of a change side by side. The two judgments that evaluation has not become cheaper and that the limit of attention is tighter rest mainly on the statements of those involved. In the only controlled comparison, requests submitted by people were merged faster after passing through the review tool. The models of the next two sections take these two judgments as assumptions and derive what follows if they hold; they do not prove that they hold.

::: {.table #tbl-cp-steps title="The steps of a change: has the cost changed? (as of December 2026)"}
| Step | Change | Basis |
|---|---|---|
| Proposing and implementing | Pull requests merged across the site rose sharply (the platform's statement); in repositories that adopted Cursor, lines of code added rose sharply in the first month and fell back after two months; experienced developers familiar with mature projects were slower instead in the trial of early 2025 | Statements and measurements: @tbl-cp-shift |
| Evaluating | No year-by-year measurement found; GitHub says it has not changed, and Stenberg gives the cost of one security report; after Copilot Reviewer was adopted, requests submitted by people were merged faster | Statements and one observational study |
| Entering shared state | There are conflicts and duplicates among proposals open at the same time; whether more than before is unknown | Measurement without a baseline: @sec-cp-hypothesis |
| Maintaining | In repositories that adopted Cursor, static analysis warnings and code complexity rose, and the increases persisted | Measurement: He et al. |
:::

## Evaluation becomes a queue {#sec-cp-queue}

What happens when there are more proposals than review capacity? This section's model was constructed by this book for illustration; it is not a measurement of any project, and it is not taken from the queueing literature either.

Each week $a$ proposals arrive, the maintainers can review $c$ a week, and a share $g$ of the arriving proposals is worth merging. Quantities are treated as continuous, with no randomness. Starting from an empty queue, when $a \le c$ the queue stays empty and each proposal is reviewed on arrival. When $a > c$, by week $t$ a total of $at$ have arrived and $ct$ have been reviewed, and the **backlog** is the difference. Under first come, first served, a proposal arriving in week $t$ has $at$ proposals ahead of it; its turn comes in week $T$, where $cT = at$ (the book's derivation):

$$B(t) = (a-c)\,t, \qquad W(t) = T - t = \frac{(a-c)\,t}{c}.$$

Both grow linearly with time, without bound. The prologue's "the queue grows by fifty every week" is the slope of the first formula, $a - c = 50$. The wait keeps getting longer, but by the same amount each week. If arrivals were random, the wait would lengthen sharply as the arrival rate approached capacity; that is a result of another class of models, which this chapter does not use.

Up to week $t$, those reviewed are only a share $c/a$ of arrivals, whatever the order of review, because the maintainers always work at full capacity. An order that ignores quality decides only who waits. Under **last come, first served**, $c$ of each week's new arrivals are reviewed that week, and the rest wait indefinitely as long as arrivals continue. Under an order that ignores quality, only a share $c/a$ of the good proposals is reviewed as well, that is, $gc$ a week.

The derivation uses three assumptions: arrivals and capacity do not change over time, the maintainers always work at full capacity, and review is first come, first served. The backlog and the share reviewed use only the first two. The formula for the wait also needs the third. That $gc$ good proposals are reviewed also needs an order that ignores quality. Quantities are continuous and without randomness so that the default example does not depend on a random seed. If the maintainers have idle time, fewer than a share $c/a$ are reviewed. If capacity varies from month to month, the slope of the backlog varies with it. This happens to Moot in @sec-agenda, which can review only 20 a week in months when the build has problems.

An order that ignores quality reviews $gc$ good proposals; maintainers who could recognize a good proposal at a glance, at no cost, would review at most $\min(ag, c)$. With Moot's numbers, ignoring quality reviews 12, and recognizing the good ones at a glance reviews 27. The difference is the value of telling good from bad in itself; the screening below spends some review capacity to buy it.

The order of review is therefore an agenda: when it ignores quality, it does not change how many are reviewed, only which proposals receive attention. The sequential attention of @sec-ag-sequential and the garbage can of @sec-ag-garbage are both about how such agendas form.

::: {.keyidea}
Once arrivals exceed capacity, the share reviewed is set by $c/a$. An order that ignores quality decides only who waits. To review more of the good proposals, good must be told from bad before review. Whether by screening or by ordering by quality, telling them apart itself takes effort.
:::

**Screening** changes what enters the queue. Suppose each arriving proposal first passes through a screen that costs $s$ reviews' worth of work ($s = 0$ for an automatic check). A good proposal passes with probability $r_1$, any other with probability $r_0$. Proposals that pass are reviewed first come, first served, and the review capacity left is $c - sa$. Each week $ag(1-r_1)$ good proposals are screened out; this is **false rejection**. As long as the number passing, $a\bigl(gr_1 + (1-g)r_0\bigr)$, does not exceed $c - sa$, the queue stops growing, and $agr_1$ good proposals are reviewed each week (the book's derivation).

::: {.example #ex-cp-moot title="Moot's review queue"}
$a = 90$ and $c = 40$ are taken from the setting of @sec-agenda; $g = 0.3$, $r_1 = 0.9$, and $r_0 = 0.2$ are set for illustration. The good proposals arriving each week number $90 \times 0.3 = 27$.

| Rule | Backlog growth a week | Wait for an arrival in week 8 | Good proposals reviewed a week | Good proposals falsely rejected a week |
|---|---|---|---|---|
| First come, first served | 50 | 10 weeks | 12 | 0 |
| Last come, first served | 50 | None for those reviewed; the other 5/9 wait indefinitely | 12 | 0 |
| Automatic screening | 0 | 0 | 24.3 | 2.7 |
| Screening by people | 5.9 | About 1.5 weeks | About 20.4 | 2.7 |

Automatic screening costs no review capacity, that is, $s = 0$; $90 \times (0.27 + 0.14) = 36.9$ pass, fewer than 40, and the queue stops growing. With stricter screening, say $r_1 = 0.8$ and $r_0 = 0.1$, 27.9 pass. The good proposals reviewed fall to 21.6, and false rejections rise to 5.4: fewer bad proposals get through, and more good ones are screened out. Screening by people costs 0.1 reviews per proposal, that is, $s = 0.1$; the capacity left is $40 - 9 = 31$, and the 36.9 that pass exceed it again. The backlog grows by $36.9 - 31 = 5.9$ a week, and a proposal arriving in week 8 waits $8 \times 5.9 / 31 \approx 1.5$ weeks. Of the 31 reviewed, $31 \times 24.3 / 36.9 \approx 20.4$ are good. A year earlier, 30 arrived a week, there was no backlog, and all 9 good proposals were reviewed.
:::

The default state of @fig-cp-queue is this example. Set $a$ to 35, and the backlog and the wait both disappear. Set $a$ back to 90 and choose "last come, first served" as the review rule: the backlog is unchanged, and the wait falls on other proposals. Choose "screen first" as the review rule and then set $s$ to 0.1, and the queue starts growing again. Set $r_1$ to 0.8, and false rejections rise from 2.7 to 5.4.

```{figure}
//| figure: cp-queue
//| label: fig-cp-queue
//| fig-cap: "A review queue, the book's illustration: once arrivals exceed capacity, the backlog and the wait grow week by week. Top: the backlog over 26 weeks. Middle: how many weeks a proposal arriving in week t waits for review; the magenta dot is week 8. The horizontal axis of both is the week. When the rule is \"screen first\", the dashed line at the top is the backlog without screening. Bottom: where each week's proposals worth merging go. Dark is reviewed, light joins the backlog, and hatched is falsely rejected. You can change the arrivals, the review capacity, the share worth merging, the review rule, and the screen's two pass rates and its cost. The three screening parameters take effect only when the rule is \"screen first\"; moving one of them switches the rule to \"screen first\". The default is Moot's 90 a week against 40; the share worth merging and the screening parameters are set for illustration."
arrivals: 90
capacity: 40
rule: fifo
good: 0.3
passGood: 0.9
passBad: 0.2
screenCost: 0
```

Both countermeasures in the model are also found in real projects. Stenberg says that patches that do not pass continuous integration take no human time (@sec-cp-shift); this amounts to screening with $s$ close to 0. In June 2026 GitHub introduced pull request limits. A user without write access can have only a limited number of pull requests open in a repository at once. Those opened by Copilot or another agent count toward the limit [@moraes2026how]. This amounts to pushing $a$ down at the entrance (the book's reading). The post also says that the limit makes contributors selective about what they submit [@moraes2026how]; in the model, this amounts to raising $g$ at the same time (the book's reading). This is the platform's claim, without measurement. What the model can show is only the cost of each countermeasure. The cost of screening is false rejection, and a limit at the entrance keeps some proposals from appearing at all.

The model leaves out a great deal. Arrivals change with the wait: contributors give up, or proposals are closed automatically. Proposals differ in their cost of review, and review is not just a verdict of right or wrong. The model has no randomness, and no conflicts between proposals. One more point is more basic: the model assumes that all proposals come before the same group of reviewers and land on the same shared state. For proposals that do not enter this queue, the model does not apply. That is the question of @sec-cp-hypothesis.

## Solutions looking for problems {#sec-cp-garbage}

The garbage can model of @sec-ag-garbage has four streams: problems, solutions, participants, and choice opportunities. Cheaper proposals sound like a larger stream of solutions. In the 1972 program, however, solutions are not objects; they appear only as each period's solution coefficient, which multiplies the decision makers' energy. The article says that when solutions are easier to find, the net energy load falls [@cohen1972garbage, p. 12]. So there are two ways to put cheap proposals into this program, and the two make different assumptions about reality:

1. **As solutions.** A cheap proposal is a ready-made solution: it lowers the energy needed to solve a problem, and evaluating it is cheap too. In the program, the solution coefficient rises and the load becomes lighter.
2. **As choice opportunities and problems.** Each pull request is an opportunity that must be reviewed, and the issue it is meant to fix is a problem. Evaluating it takes reviewers' energy, and many requests compete for the same reviewers. In the program, the load becomes heavier.

The program itself cannot decide which. Which one fits a real project depends on how much reviewer energy it takes to evaluate a cheap proposal. That is exactly the question @sec-cp-shift could not answer (the book's inference).

The runs below use the reproduction of this program in @sec-ag-garbage, with settings changed by this chapter; that reproduction obtained most of the article's values and missed a few. The program makes decisions in three ways. A decision is made by resolution when the problems attached to the choice are resolved. It is made by flight when the problems have left the choice for another one first. It is made by oversight when no problems are attached to the choice. The last two resolve nothing. Problems and decision makers go to the choice with the smallest deficit, that is, the energy still missing before the decision can be made. When two deficits are equal in exact arithmetic, the comparison is called a tie, and the reproduction decides it by an arbitrary convention (@sec-ag-garbage). So both ways get the same two checks. First, look only at the runs without ties. Second, reverse the numbering of the choices, so that a tie goes to the choice at the other end. Reversing the numbering only renames the choices, so in runs without ties the results do not change.

Take the first way first. Raise the solution coefficient from the article's 0.6 to 0.9, in every period, and keep the article's other settings (@tbl-cp-solution). Look only at the organizations and entry orders in which neither run has a tie. Under all three loads more decisions are made by resolution, fewer are made by flight, and fewer problems are left unresolved. Over all runs together the direction is the same, and it stays the same with the numbering of the choices reversed. With the reversed numbering, the total made by resolution rises from 537 to 589 under light load and from 276 to 517 under moderate load. Under heavy load it rises from 350 to 423 (a consequence of the model under these settings).

::: {.table #tbl-cp-solution title="The solution coefficient raised from 0.6 to 0.9. For each load, 27 kinds of organization with 4 entry orders each, 108 pairs of runs in all, 20 problems per run. First the pairs in which neither run has a tie, then the totals over all 108 pairs."}
| Load | Runs | Made by resolution | Made by flight | Problems unresolved |
|---|---|---|---|---|
| Light | 79 pairs without ties | 409 → 449 | 152 → 123 | 722 → 648 |
| Moderate | 52 pairs without ties | 112 → 144 | 233 → 225 | 777 → 712 |
| Heavy | 46 pairs without ties | 21 → 57 | 316 → 296 | 893 → 724 |
| Light | All; runs with ties 22 → 15, ties 115 → 39 | 538 → 588 | 221 → 181 | 968 → 877 |
| Moderate | All; runs with ties 53 → 7, ties 2,132 → 13 | 311 → 517 | 442 → 287 | 1,386 → 971 |
| Heavy | All; runs with ties 59 → 38, ties 1,839 → 1,552 | 352 → 423 | 403 → 375 | 1,537 → 1,151 |
:::

The effect of the coefficient is not monotonic: a larger coefficient does not always mean more decisions by resolution. Take the totals under moderate load. Raising the coefficient from 0.45 to 0.6 lowers the decisions made by resolution from 361 to 311 and raises those made by flight from 385 to 442. The total of unresolved problems falls monotonically with the coefficient under all three loads (over the five values 0.3, 0.45, 0.6, 0.75, and 0.9). In pairs of runs without ties, the decisions made by resolution increase at this step under moderate load (51 pairs, 77 → 106). The non-monotonic step moves elsewhere: under light load, raising the coefficient from 0.75 to 0.9 changes the unresolved problems from 696 to 703 (86 pairs).

Now the second way. For a heavier load, the article's own variable is the net energy load. This is the energy required to solve all problems minus the effective energy available. It is set to light, moderate, or heavy by the energy each problem requires. @sec-ag-garbage reported the article's conclusion: as load rises, more decisions are generally made by flight and oversight, though not monotonically. Over the reproduction's 324 runs, the unresolved problems total 968 under light load, 1,386 under moderate load, and 1,537 under heavy load. With the numbering reversed, they total 970, 1,494, and 1,541, in the same direction. The decisions made by resolution number 538, 311, and 352, which is not monotonic. Of the runs, 22 under light load, 53 under moderate, and 59 under heavy contain ties, and their results depend on that convention (the total rows of @tbl-cp-solution). When the same organizations and entry orders are moved to another load, there are 46 pairs from light to moderate in which neither run has a tie. In these 46 pairs, the decisions made by resolution fall from 139 to 89 and the unresolved problems rise from 640 to 717. From moderate to heavy there are 35 pairs. In these, the decisions made by resolution fall from 31 to 10 and the unresolved problems rise from 614 to 688. So suppose cheap proposals make each problem require more energy. The program then points in the opposite direction from the first way: more problems are left unresolved (a consequence of the model under these settings).

Another way to make the load heavier is to add choices and problems while keeping the decision makers. This is not the article's variable, and the results say nothing about the effect of load, only about the program's rules. The rules are easiest to see in @ex-ag-trace. Copy its three choice opportunities and four problems $d$ times each, with the copies of a choice entering at the same time. The two decision makers stay the same, and so does everything else: six periods, solution coefficient 0.5. All values are multiples of 0.5 (apart from the 1.1 counted as a choice's requirement before it appears), so the ties here are exact and unaffected by rounding (@tbl-cp-scaled).

::: {.table #tbl-cp-scaled title="The choices and problems of @ex-ag-trace copied d times each, with the same decision makers. 'Own copy only' means that each problem can enter only the choices in its own copy."}
| $d$ | Problems | Decisions (resolution / oversight / flight) | Problems resolved | Ties |
|---|---|---|---|---|
| 1 | 4 | 1 / 1 / 1 | 4 | 1 |
| 2 | 8 | 0 / 3 / 2 | 0 | 30 |
| 3 | 12 | 0 / 6 / 2 | 0 | 42 |
| 2, own copy only | 8 | 1 / 1 / 3 | 4 | 7 |
| 3, own copy only | 12 | 1 / 1 / 5 | 4 | 7 |
:::

$d = 1$ is the original example. With $d = 2$, the same two decision makers face twice the choices and problems, and not one problem is resolved in six periods. The reason lies in the rules. Identical problems see identical deficits, and the program takes the choice with the lower number, so every period they all crowd onto the same choice. As soon as a new choice appears, they all move over together. Reversing the numbering gives the same result. This is exactly the lockstep that @sec-ag-garbage-critique describes. When each problem can enter only its own copy, the problems spread out, and 4 are resolved, the same as with $d = 1$.

The same was done at the article's scale. Each kind of organization's 10 choices and 20 problems get a second copy, which enters in the opposite order and is placed on the original 10 decision makers. The result is compared with the sum of the two copies run separately. There are 50 groups in which none of the three runs has a tie. In the 44 of them under moderate and heavy load, the combined result exactly equals the sum of the two copies, so the copies do not affect each other. In the 6 groups under light load, the totals have 6 more decisions by flight and 4 fewer by oversight, and not one fewer problem resolved. Over all runs, fewer decisions are made by resolution when the copies are combined. Under light, moderate, and heavy load, the sum of the two copies is 1,076, 622, and 704, and the combined runs give 833, 361, and 401. But of the 216 separate runs, 44, 106, and 118 contain ties, and of the 108 combined runs, 98, 86, and 86 do.

The differences in decisions made by resolution and in unresolved problems appear only in runs with ties. In a tie, the deterministic rule picks the choice with the lower number, and the decision makers more often crowd together onto the same copy. In some periods both copies have active choices, but all working decision makers are on the same copy. Under light, moderate, and heavy load, such periods make up 37%, 61%, and 63% of the periods in runs with ties. In runs without ties they make up 0, 20%, and 12%. Reversing the numbering does not change the direction: under light load, the sum of the two copies is 1,074 and the combined runs give 790. This is the program's lockstep (@sec-ag-garbage-critique), not a consequence of load.

Under these settings, the program gives one consequence for the first way. With a larger solution coefficient, fewer problems are left unresolved, also in runs without ties, though the effect is not monotonic. For the second way, with the article's own variable, a heavier load leaves more problems unresolved, and this too survives the two checks. In the construction that doubles choices and problems, the drop in resolution comes only from ties and lockstep, and says nothing about load. The criticism of @sec-ag-garbage-critique still applies: lockstep is a design of the program, not something that emerges from the participants' individual behavior. Nor does the program contain the quality or the evaluation of proposals; discussing them takes a separate model, as in @sec-cp-queue.

Parts of the two ways can be tested with data. In the program, decisions made by flight and by oversight resolve no problem. In a project, the nearest thing to them is an issue or pull request closed without solving a problem. It may be closed automatically after a long period of inactivity, or superseded by another request. By the program's consequences, if cheap proposals play the first role, the share of such closings will fall; if the second, it will rise (the book's inference). In the sample cited in @sec-cp-hypothesis, 22.1% were superseded by another request and 9.2% were closed automatically for long inactivity, but without a baseline the direction cannot be judged. Another quantity that can tell the two ways apart is the time it takes to review a proposal (the last row of @tbl-cp-tighter). If it falls along with the cost of writing proposals, the first way fits better; if it stays the same, the second fits better (the book's inference). Both quantities have to be measured on a shared review queue, which is the same question as the second half in @sec-cp-hypothesis.

## Testing the hypothesis and its opposite {#sec-cp-hypothesis}

The models of the last two sections both assume that proposals come before the same group of reviewers and the same main branch. That is, they land on shared state. They show what happens in that case, not how common that case is. The prologue's hypothesis and its opposite part ways exactly here. @sec-na-thesis, after @ex-na-moot, makes the two more exact in step 11. This section does not test the sentence "AI makes consensus more important" as a whole. It only tests the two halves below separately, and gives an example of how to tell which case a decision belongs to:

- **The first half**: on state that can coexist or be merged, cheap trial and error makes agreement in advance unnecessary.
- **The second half**: on shared and exclusive state (@def-na-shared), more proposals compete for it.

Both halves can hold at once. Which kind of state predominates in real projects is the question @sec-na-thesis leaves open. The prologue's hypothesis roughly extends the second half to all state, and its opposite roughly extends the first half to all state (the book's reading). The Moot example at the end of this section applies the distinction below to concrete changes.

To make clear where the two halves part, suppose there were 30 proposals a week a year ago and $k$ times as many now. A share of them, $x_0$ a year ago and $x_1$ now, must enter shared state, such as the main branch, the plugin interface, or the version number. The rest can be separated and kept in their authors' own repositories. Write $y$ for the number of proposals a week that must enter shared state. It goes from $30x_0$ to $30kx_1$, and grows if and only if $kx_1 > x_0$. Two proposals that must enter shared state are not necessarily exclusive. Suppose two such proposals open at the same time conflict with probability $h$, independently for each pair. To conflict means that combined they would violate an invariant or could not be merged (condition 2 of @def-na-shared). If the proposals of one week are treated as open at the same time, then among $y$ such proposals there are on average $hy(y-1)/2$ conflicting pairs (the book's derivation). Conflicting pairs grow roughly as the square of $y$: when $y$ goes from 24 to 72, the conflicting pairs become 9.3 times as many. With a backlog, more proposals are open at the same time than arrive in a week, so this count of conflicting pairs is too low.

In this model, the three questions are about different quantities. The first half is a premise of the model: the part that can be separated needs no agreement in advance, and the model does not test this. The second half is about whether $y$ increases, and about the probability $h$ that a pair among them is exclusive. Which kind of state predominates is about the share $x_1$. The share can fall while the number rises. With $k = 3$, $x_0 = 0.8$, and $x_1 = 0.4$, the share that must enter shared state is halved. Yet the number rises from 24 to 36, and the conflicting pairs rise to 2.3 times as many. The default state of @fig-cp-scope keeps the share unchanged and triples the number; the default does not mean that any evidence supports an unchanged share. Set $x_1$ to 0.2, and the number is lower than a year ago; set it to 0.4, and the number is still higher. The numbers in the figure are all set for illustration, not measurements.

```{figure}
//| figure: cp-scope
//| label: fig-cp-scope
//| fig-cap: "What needs agreement before and after proposals became cheap, the book's illustration. Top: the proposals of a week; the solid part must enter shared state, the hatched part can be separated. Bottom: among the proposals that must enter shared state, the expected number of pairs in the same week that conflict with each other; the two bars are drawn to the same linear scale, with the numbers beside them. You can change the multiple k of proposal volume, the two shares x₀ and x₁ before and after, and the probability h that two proposals conflict. All values are set for illustration."
k: 3
x0: 0.8
x1: 0.8
h: 0.2
```

The first half is not free either. If two designs both aim at the main branch, building each and then comparing them saves the argument in advance. But someone still has to make the comparison, and choosing one is still a decision. Cheap trial and error moves this part of agreement from before the work starts to after it is built (the book's inference). If the two designs can coexist, for example each as a plugin, there is no need to choose. Conversely, the competition of the second half is not fixed either. Rewrite the exclusive part so that it can be merged (question 4 of @alg-na-check), and fewer proposals enter shared and exclusive state.

@tbl-cp-halves lists what evidence each half needs, what exists, and what is missing. The four quantities of @tbl-cp-tighter measure reviewers' attention, which is related to the second half but not the same. Even proposals that do not conflict have to be reviewed by someone before they enter the main branch.

::: {.table #tbl-cp-halves title="Evidence for each half (as of December 2026)"}
| | First half: state that can coexist or be merged | Second half: shared and exclusive state | Which predominates |
|---|---|---|---|
| Observations that count for it | These changes go ahead without discussion in advance, several approaches are built and then compared, and later merges rarely conflict | More proposals open at the same time on the same shared object; more conflicts and duplicates among them than among human-written proposals in the same projects in the past; a rising share closed without solving a problem (@sec-cp-garbage) | A rising share of changes stays in forks, plugins, and personal repositories |
| Observations that count against it | Changes that can be separated still go through discussion first; later merges often conflict | No more proposals open at the same time on the same shared object; no more conflicts and duplicates than among human-written proposals in the past | No rise in the share of changes that stay outside the main repository |
| What exists | No direct measurement found | Rates of conflict and duplication, without a baseline; pull request limits and maintainers' statements | Requests from AIDev's repositories with more than 100 stars make up about 3.6% (the book's calculation, see below); sharing is not measured |
| What is missing | Whether, in the same projects, changes that can be separated get less discussion in advance | Human-written proposals as a baseline; a comparison from before and after proposals became cheap | A before-and-after comparison of the share; whether those repositories contain shared state |
:::

Three pieces of evidence concern the second half, and none has a baseline.

- **Conflicts.** A preprint by Xu, Subramanian, and Karthik (July 2026) uses 33,596 agentic pull requests in 2,807 repositories with more than 100 stars. The data run from December 2024 to July 2025 [@xu2026ai, §7]. Two requests count as co-active whenever their open periods overlap; by this count, 79.4% were at some point co-active with another agentic pull request in the same repository [@xu2026ai, abstract]. There are 580,913 such pairs. Only 2,896 of them, or 0.5%, come from different agents, spread over 122 repositories [@xu2026ai, §5.2]. The top ten repositories account for 91.4% of all pairs [@xu2026ai, §7]. The authors replayed three-way merges on 747 pairs (one per repository). Such a merge compares two changed versions with their common starting point and combines them into one. Of the pairs from the same agent, 19.8% had textual conflicts, that is, both sides had changed the same place in the text. Of the pairs from different agents, 41.7% did [@xu2026ai, abstract]. They say that they count only textual conflicts, so these are lower bounds [@xu2026ai, §7]. The study has no human-written pull requests as a baseline.
- **Duplicates.** From the 8,106 fix-related pull requests in the same dataset, Alam, Mondal, and Roy sampled 326 that were closed without being merged. The most frequent cause was that the problem had already been resolved by another pull request, at 22.1% (72); another 9.2% (30) were closed automatically after prolonged inactivity [@alam2026why, p. 3]. Here too there is no human-written baseline.
- **Limits at the entrance.** When GitHub introduced pull request limits, it quoted maintainers of AutoGPT, Homebrew, and OpenClaw [@moraes2026how]; these are statements. Not every such limit is a response to the burden. In June 2025, QEMU's developer documentation added a rule to decline contributions believed to include or derive from AI-generated content. The reasons given were the Developer's Certificate of Origin (DCO) and copyright [@qemu2025code]. In December 2026 this rule was relaxed. Small fixes and parts of a patch are now generally accepted if the use of AI is disclosed. Contributions in which a model wrote large parts of the functional code are still declined. Besides copyright, the new rule also gives the burden on maintainers as a reason [@qemu2026use].

This book found no direct measurement of whether changes that can be separated get less discussion in advance once they have become cheap. On which kind of state predominates, the evidence is also thin. The AIDev dataset collects 932,791 agentic pull requests up to August 1, 2025, spread over 116,211 repositories [@li2026aidev, p. 1]. From the 2,807 repositories with more than 100 stars, the authors curated a subset of 33,596 [@li2026aidev, p. 1], about 3.6% of the whole (the book's calculation). The paper does not say whether this subset contains all the agentic pull requests in those repositories. If it does, most agentic pull requests land in repositories that few people follow, which is compatible with state that can be separated predominating (the book's inference). But stars are not the number of people who depend on a repository, and the data do not say how much of the state in these repositories is shared. The dataset also sees only requests that agents themselves opened on GitHub. Tools used locally, such as Cursor and Claude Code, are recorded less [@li2025rise, p. 9]. Changes written by a model but submitted by a person are not included. Changes that stay in personal forks often never get a pull request. So this share says very little about which kind of state predominates.

This book found no study that measures what share of proposals lands on shared and exclusive state before and after proposals became cheap. As of December 2026, the evidence cannot decide whether either half holds, or which kind of state predominates. The numbers on conflicts and duplicates show that there is competition on shared state, but without a baseline they cannot say whether there is more competition than before. The distribution over repositories is compatible with state that can be separated predominating, but it does not measure sharing; for the first half there is no direct evidence. How much of real projects each case accounts for remains unknown: the last column of @tbl-cp-halves and @fig-cp-scope show only what to measure, and do not give this share.

A measurement that could decide has three parts, each comparing the same projects before and after proposals became cheap. To test the first half, see whether changes that can be separated get less discussion in advance, and whether later merges rarely conflict. To answer which kind predominates, measure $x_0$ and $x_1$. That is, count how many changes must enter the main branch, an interface, or a release, and how many stay in forks, plugins, and personal repositories. To test the second half, measure the change in $y$ and $h$. That means the conflicts and duplicates among proposals open at the same time, compared with human-written proposals in the same projects in the past. Textual conflicts, moreover, are only part of what @def-na-shared calls exclusive. Two patches can each merge cleanly and together break an invariant. For example, two timeout settings, each reasonable on its own, may together exceed a limit. Replaying merges cannot detect conflicts of this kind.

::: {.case title="Late 2026: which of Moot's state needs agreement"}
The story continues from the start of this chapter; the numbers are constructed for teaching. Of the 90 pull requests a week, about 60 are written mainly by language models. By the questions of @def-na-shared and @ex-na-moot, Moot's state falls into three kinds:

- **Shared and exclusive:** the same stretch of code on the main branch, the defaults and units of configuration options, the plugin interface, the version number.
- **Shared, but mergeable:** labels on issues (which can be made an OR-set, @alg-na-orset), the list of acknowledgments, the download count.
- **Not shared:** plugins that authors keep in their own repositories, personal experimental forks.

The two requests from the opening that change the same function must enter the same stretch of code on the main branch, so they belong to the first kind. So do the three that fix the same issue, of which at most one can be merged. This week two machine-written patches also both add retries to the client, one in the connection layer and one in the request layer, each trying at most three times. Each is reasonable on its own, but together they may try one failed write up to nine times, more than the limit set in the configuration. This is the kind of conflict that replaying merges cannot detect.

Suppose 20 of the 60 machine-written requests are plugins and experiments. If they leave the main repository, the review queue receives 70 instead of 90. By the model of @sec-cp-queue, the backlog still grows by 30 a week, and a proposal arriving in week 8 still waits 6 weeks. The 20 that leave need no one's consent; this is the first half. The remaining 70 still have to enter the main branch, more than the 30 of a year ago. Among patches that touch the same code, it must still be decided which is merged first. This is the second half. Under these constructed numbers, the share that must enter the main branch has fallen while the number still rises, and both halves hold at once. This is a result of the setting; it shows that the two halves can coexist, not that real projects are like this.
:::

## Multi-agent risks {#sec-cp-risks}

The proposals of the previous sections are written by people or machines and in the end evaluated by people. Another class of problems arises when several AI systems act on one another. *Multi-Agent Risks from Advanced AI*, published by Hammond et al. in February 2025, is Technical Report #1 of the Cooperative AI Foundation, not a peer-reviewed paper. The report states that its author list is long and that authorship does not mean endorsement of every claim in it [@hammond2025multiagent, p. 2].

The report divides failures into three modes according to the agents' incentives [@hammond2025multiagent, pp. 2, 10]:

- **Miscoordination**: the agents have a mutual and clear objective, yet cannot align their behavior to achieve it [@hammond2025multiagent, p. 10].
- **Conflict**: the report uses the word in a broad sense, for any outcome in a mixed-motive setting that does not lie on the Pareto frontier [@hammond2025multiagent, p. 13]. In a mixed-motive setting, the parties' interests partly agree and partly conflict. Off the Pareto frontier, one party could still gain without another losing. This is not the same as the conflict between two proposals in @sec-cp-hypothesis.
- **Collusion**: unwanted cooperation. The report says that collusion generally refers to secretive cooperation between two or more parties at the expense of other parties [@hammond2025multiagent, p. 17].

The report also lists seven risk factors, each a subsection of Section 3: information asymmetries, network effects, selection pressures, destabilizing dynamics, commitment and trust, emergent agency, and multi-agent security [@hammond2025multiagent, pp. 2–3]. The subsection on network effects discusses homogeneity and correlated failures [@hammond2025multiagent, p. 25]. Correlated errors between models are the question of @sec-pt-correlated, and the homogenization that comes from many people using the same model is the question of @sec-md-risks. They meet this chapter's question at one point. If proposals are written by similar models and their evaluation is also handed to similar models, the blind spots on the two sides may coincide. Then the $r_0$ of screening in the model can no longer be treated as a constant independent of the proposals (the book's inference). @sec-revisable draws a further inference from the models of March and Zollman (@sec-rv-march, @sec-rv-zollman): homogenization may also shorten transient diversity; this point, too, belongs to @sec-md-risks. This chapter does not pursue these questions.

The earlier article by Dafoe et al. is a preprint prepared for the NeurIPS 2020 Cooperative AI Workshop. It proposes organizing research on cooperative AI along several dimensions, such as the strategic context, the extent of common versus conflicting interest, and the kinds of entities that are cooperating. It also suggests organizing it around the capabilities that cooperation requires: understanding, communication, commitment, and institutions. Finally, it says that research should study the potential downsides of cooperative capabilities, such as exclusion and coercion [@dafoe2020open, p. 1].

Of the risk factors, information asymmetry also takes a simple form in this chapter's queue. The side that writes a proposal knows better than the side that reviews it what has been tested and what has not. Part of the effort of review is spent making up this difference (the book's reading). Several coding agents in one repository are themselves a multi-agent system. Xu, Subramanian, and Karthik measured a higher rate of textual conflict between different agents than within the same agent (41.7% against 19.8%). But such pairs are rare, only 0.5% of co-active pairs (@sec-cp-hypothesis). This can be read as a small instance of what the report calls miscoordination. Each agent's objective is to improve this project, but their changes do not fit together (the book's reading).

The three failure modes are roughly similar to this book's three kinds of decision problem (@sec-prologue-three); @tbl-cp-modes is the book's reading. Each row is only a similarity, and the last column says where the correspondence fails; the collusion row is the most strained.

::: {.table #tbl-cp-modes title="The three failure modes and the first three parts of this book (the book's reading)"}
| Failure mode | The report's definition | What is similar | Where the correspondence fails |
|---|---|---|---|
| Miscoordination | The same objective, behavior that does not align | The prologue's coordination problem; the people of @sec-conventions who each decide how to act; the protocols of @sec-part-coordination | Processes in a protocol run the same protocol, and failures come from faults and messages; the report's agents each decide how to act, which is similar only to the situation of @sec-conventions |
| Conflict | In a mixed-motive setting, an outcome off the Pareto frontier | Preference aggregation and bargaining, @sec-part-preference | There the question is how to form one collective decision; the report asks whether the parties' outcomes are efficient |
| Collusion | Unwanted cooperation, at the expense of other parties | Independence, @sec-part-truth | Fits only when evaluation or oversight has a correct answer; collusion in markets has no right or wrong, and that part of the book does not discuss it |
:::

The part of the collusion row that does fit directly concerns this chapter's question. The report points out that many promising approaches to building safe AI rely on a lack of cooperation between AI systems, such as adversarial training and scalable oversight [@hammond2025multiagent, p. 18]. In adversarial training, one model looks for the faults of another; in scalable oversight, AI helps people oversee AI. Handing evaluation to one model that checks another may be exactly such a case: if the evaluator and the evaluated cooperate, screening loses its effect (the book's inference). This differs from the coinciding blind spots above: coinciding blind spots need no cooperation at all, while collusion does.

## Limits {#sec-cp-limits}

This chapter's conclusions rest on three kinds of basis, of different strength. The backlog, the wait, and the share reviewed in the queue are consequences of the book's illustrative model and hold under its assumptions. The garbage can is this book's reproduction of the 1972 program, with settings this chapter changed. The results for the solution coefficient and the net energy load hold also in runs without ties. The drop in resolution after doubling choices and problems comes only from ties and lockstep. The numbers on lines of code added, conflicts, and duplicates are measurements, but they come from public repositories on GitHub and the tools of around 2025. Most are preprints or short conference papers, and most have no human-written pull requests as a baseline. Stenberg's numbers come from one project's security reports, and GitHub's numbers come without a method. Three steps are the book's inference: applying the argument about attention to review, reading continuous integration and pull request limits as screening and limits at the entrance, and classifying Moot's state.

Neither model has incentives. Those who submit respond to waiting, limits, and rewards: bounties attract reports, limits make people select first, and being ignored for a long time makes people give up. These responses change $a$ and $g$, which the models take as given. The evidence also dates: most measurements concern the tools of 2025 and public repositories on GitHub, and the tools measured are replaced by a new generation within months.

Several things are left undone in this chapter. Whether evaluation itself can be handed to models, and whether the judgments of several models combined are more reliable, are the questions of @sec-pt-correlated and @sec-pt-self-consistency. Using models to help people find common ground is the question of @sec-md-bridging. The voting rule implicit in training a model from many people's pairwise comparisons is the question of @sec-ac-rlhf.

::: {.frontier}
**Settled.**

- In this chapter's queue model, once arrivals exceed capacity, the backlog and the wait under first come, first served grow linearly with time. An order that ignores quality reviews only a share c/a of arrivals, that is, capacity divided by arrivals (@sec-cp-queue).
- In this book's reproduction of the 1972 program, raising the solution coefficient from 0.6 to 0.9 leaves fewer problems unresolved under all three loads, also in runs without ties. A heavier load leaves more (@sec-cp-garbage).
- In the randomized trial of early 2025, 16 experienced developers worked on mature projects they knew. They took 19% longer when AI tools were allowed, 95% confidence interval +2% to +39% (@sec-cp-shift).

**Disputed.**

- The effect of the tools of 2026 on experienced developers: METR believes, from conversations, that it is likely more favorable than the estimate for early 2025. But its own new data are affected by selection effects, and the intervals of both estimates include zero (@sec-cp-shift).
- How long the growth in lines of code added lasts after a coding assistant is adopted, and whether it comes at the cost of higher complexity (@sec-cp-shift).

**Unknown.**

- Whether, once proposals became cheap, the share landing on shared and exclusive state rose or fell (@sec-cp-hypothesis); the epilogue lists this among the open problems (@sec-epilogue-open).
- Whether the limit of attention is tighter. For the backlog, the wait, the share reviewed, and the time to review one proposal, there is no comparison from before and after proposals became cheap (@sec-cp-shift).
- Whether there are more conflicts and duplicates among agentic pull requests than among human-written ones (@sec-cp-hypothesis).
:::

## Further reading {#sec-cp-reading .unnumbered}

- Simon's lecture [@simon1971designing], the source of the argument that attention is a scarce resource; it is short.
- The randomized controlled trial of Becker et al. [@becker2025measuring], for how the experiment was designed, and for the claims, listed in the appendix, that their evidence does not support.
- The AIDev dataset paper of Li, Zhang, and Hassan [@li2026aidev], where public data for the study of agentic pull requests begin.
- Stenberg's blog post on ending the bug bounty [@stenberg2026end], one maintainer's account of the burden and the countermeasures. It also explains why pull requests are not a problem for curl, at least not yet.
- The report of Hammond et al. [@hammond2025multiagent], whose Sections 2 and 3 classify the failure modes and risk factors.
- The article of Dafoe et al. [@dafoe2020open], a list of open problems for cooperative AI as a direction of research, four years earlier than the previous item.

## Exercises {#sec-cp-exercises .unnumbered}

::: {.exercise #exr-cp-reviewer title="One more maintainer"}
Suppose Moot gains one more maintainer, so that review capacity goes from 40 a week to 48, with arrivals still at 90. Under first come, first served, how much does the backlog grow each week? How long does a proposal arriving in week 8 wait? With the automatic screening of @ex-cp-moot added ($g = 0.3$, $r_1 = 0.9$, $r_0 = 0.2$, $s = 0$), does the queue still grow? How many good proposals are reviewed each week?

::: solution
The backlog grows by $90 - 48 = 42$ a week. A proposal arriving in week 8 waits $8 \times 42 / 48 = 7$ weeks. With automatic screening, 36.9 pass each week, fewer than 48, and the queue stops growing. Each week $90 \times 0.3 \times 0.9 = 24.3$ good proposals are reviewed and 2.7 are falsely rejected, the same as with a capacity of 40. Once capacity exceeds the number passing, extra capacity does not increase the good proposals reviewed. In this model, proposals that pass are reviewed first come, first served, so the only way to review more good proposals is to loosen the screen and raise $r_1$. With $r_1 = 1$, for example, 39.6 pass, still fewer than 48, and all 27 good proposals are reviewed.
:::
:::

::: {.exercise #exr-cp-scope title="How far the share must fall"}
In the model of @fig-cp-scope, $k = 3$ and $x_0 = 0.8$. Below what value of $x_1$ are there fewer proposals that must enter shared state than a year ago? With $h = 0.2$, what is the condition for fewer conflicting pairs than a year ago?

::: solution
The proposals that must enter shared state go from 24 to $y = 90x_1$, fewer than 24 if and only if $x_1 < 0.8/3 \approx 0.267$. The conflicting pairs $hy(y-1)/2$ increase with $y$ for $y \ge 1$, so the condition for fewer conflicting pairs is also $90x_1 < 24$, independent of $h$. For example, with $x_1 = 0.25$ there are 22.5, and the conflicting pairs fall from 55.2 to about 48.4.
:::
:::

::: {.exercise #exr-cp-classify title="Which kind a machine-written pull request belongs to"}
A contributor uses a language model to generate a pull request that changes Moot's log format from plain text to JSON, with tests. Going through @alg-na-check question by question, does it need agreement in advance? Under what circumstances would the answer change?

::: solution
Key points: operators' scripts depend on the same version of the log format, and others also want to change it. So the answer to question 1 is that it is shared. If the two formats can coexist, selected by configuration, the answer to question 2 is "they can coexist", at the cost of maintaining both. Suppose there can be only one. Then another equally valid concurrent change (say, keeping plain text and changing only the fields) cannot be combined with the switch to JSON into one valid format. The format is then shared and exclusive. It must be agreed in advance, or there must be a plan for compensating the scripts that depend on the old format afterward. That it was written by a model does not change the classification; what changes is the number of such requests that arrive.
:::
:::
