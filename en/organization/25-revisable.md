---
status: done
synopsis: "The sooner everyone learns the same view, the sooner the different views that could correct it disappear. In March's model of organizations and Zollman's model of networks of researchers, fast learning and full communication can leave a group with a worse answer. How are errors corrected after convergence? Decisions already made are not rewritten; later decisions are appended."
brief:
  question:
    - "Once a group has converged on one answer, how are errors still found and corrected?"
  ideas:
    - "March reports that, without turnover, the faster members learn the organization's views, the sooner the differences it could learn from disappear, and the less it knows in the end (@sec-rv-march)."
    - "Learning favors the short run, what is near, and success. So organizations become better and better at what they already do, and seldom try anything else (@sec-rv-myopia)."
    - "In Zollman's model, researchers get evidence only from the practice they choose. A community whose members have few contacts keeps different practices alive longer (@sec-rv-zollman)."
    - "Decisions are not rewritten, only amended by later decisions; in protocols this is a theorem, in organizations a convention that can be broken (@sec-rv-append)."
  evidence:
    - "**Simulation:** March reports that slower-learning members leave more knowledge in the end. The book's program, written from the text, agrees in direction, but all its values are lower, and one result is reversed (@sec-rv-march)."
    - "**Simulation:** Zollman reports that researchers who each see only two neighbors find the better method more often than when all see all, but much more slowly. The book reproduces the proportions, with slower speeds (@sec-rv-zollman)."
    - "**Argument:** In Kitcher's idealized model, scientists who want only the prize spread themselves over the two methods (@sec-rv-division)."
  open:
    - "**Unknown:** When decisions are made repeatedly by the same rule, whether the side that keeps winning holds on to its place (@sec-rv-limits)."
    - "**Disputed:** Having few contacts helps only when the better of two methods is hard to tell. Whether real communities are like this cannot be said with confidence (@sec-rv-zollman)."
sources:
  - "March 1991"
  - "Levinthal, March 1993"
  - "Kitcher 1990"
  - "Zollman 2007"
  - "Zollman 2010"
  - "Rosenstock, Bruner, O'Connor 2017"
  - "Lattimore, Szepesvári 2020"
  - "Kuhn 1962"
  - "Bird 2025"
  - "Oreskes 2019"
  - "Longino 2025"
  - "Chanda, Miller 2019"
  - "Ongaro, Ousterhout 2014"
  - "Nygard 2011"
  - "ICMJE 2026"
---
# Exploration and lock-in: staying revisable after convergence {#sec-revisable}

Moot is the fictional project of the prologue (@sec-prologue-case). Two years ago, its maintainers settled on a storage format, and since then the patches of several hundred contributors have all assumed it. Only once the format was settled could everyone go ahead with their own work. But if it was the wrong choice, how long would it take before someone tried another format? And what would bring the error to light? The faster and more completely a group converges on one answer, the harder these two questions are to answer. So this chapter first asks whether convergence itself makes errors harder to find. It then answers the question at the end of @sec-no-agreement: once a decision that needed agreement has been made, can those who come later still change it (@sec-rv-append)?

This chapter first looks at how organization theory describes this tension. In March's model, the faster members learn what the organization already knows, the less the organization may know in the end. Levinthal and March further argue that organizations lean toward exploiting what they already know, and that the cause lies in learning itself. Philosophy of science asks two related questions with models. Is a community more likely to find the better method the more fully its researchers communicate? Is a community's effort best divided when everyone chooses the most promising direction? Finally the chapter returns to the replicated log of @sec-rf-log, to see how a group can both rely on decisions already made and correct them.

## Exploration and exploitation {#sec-rv-march}

How does an organization divide its effort between the knowledge it has and new possibilities? In 1991, March called the two kinds of activity **exploration** and **exploitation** [@march1991exploration, p. 71]. Exploration includes search, variation, risk taking, experimentation, discovery, and innovation; exploitation includes refinement, choice, production, efficiency, and execution. A system that only explores, he says, bears the costs of experimentation without gaining many of its benefits. A system that only exploits may be trapped in a stable equilibrium that is not the best. The two compete for the same scarce resources. The difficulty is that their returns differ: the returns to exploitation are positive, proximate, and predictable, and those to exploration uncertain, distant, and often negative [@march1991exploration, p. 85]. So adaptive processes tend to substitute exploitation for exploration, and March says that this property of adaptive processes is potentially self-destructive. He illustrates the point with a model of mutual learning.

### The model of mutual learning

The model has an external reality, a group of members, and an **organizational code** [@march1991exploration, pp. 74–75]. The organizational code, below simply "the code", is the organization's set of beliefs about reality. It is not a norm in the sense of @sec-legitimacy and @sec-meanings, and not program code. Members learn from the code, which is called **socialization**; at the same time, the code learns from members who know more than it does. Members do not affect one another directly, and none of them is in direct contact with reality. Knowledge can improve only through two kinds of imitation: the code imitates members who know more than it does, and members imitate the code. False beliefs are imitated in the same way. The article states rules but gives no program; @alg-rv-march is the book's reading.

::: {.algorithm #alg-rv-march title="March's model of mutual learning (the book's reading)"}
Reality has $d$ dimensions, each with the value 1 or −1, set independently with probability 1/2 each and fixed thereafter. The code holds 1, 0, or −1 on each dimension, all 0 at the start. Each of the $n$ members also holds 1, 0, or −1 on each dimension, each with probability 1/3. The **knowledge** of a set of beliefs is the proportion of dimensions on which it matches reality. Each period proceeds in the following order, and steps 1–3 all start from the state at the beginning of the period.

1. **Superior group.** The members whose knowledge is strictly higher than the code's form the **superior group**.
2. **The code learns.** On each dimension, count the members of the superior group who hold 1 and those who hold −1; the value held by more of them is the dominant belief. If the two counts are equal, or the code already holds the dominant belief, the code does not change. Otherwise let $k$ be the number of members of the group who differ from the code minus the number who agree with it. When $k \le 0$ the code does not change; when $k > 0$ the code changes to the dominant belief with probability $1 - (1 - r_2)^k$.
3. **Socialization.** On each dimension on which the code is not 0, a member who differs from the code changes to the code's value with probability $r_1$, independently across dimensions and members.
4. **Turnover.** Each member leaves with probability $r_3$ and is replaced by a new member whose beliefs are drawn as at the start.
5. **Equilibrium.** Without turnover, the run stops when every member agrees with the code on every dimension on which the code is not 0, and the code can no longer change on any dimension.
:::

The article writes $r_1$, $r_2$, and $r_3$ as $p_1$, $p_2$, and $p_3$, and the number of dimensions as $m$. This book changes the letters because $p$ and $m$ have other fixed meanings in it. The $k$ of step 2 comes from footnote 1 of the article. When the code differs from the majority view in the superior group, the probability that it stays unchanged in a period is $(1 - p_2)^k$ [@march1991exploration, p. 74].

::: {.example .trace #ex-rv-march title="One period with four dimensions and three members"}
Numbers constructed for teaching. $d = 4$, and reality is (1, 1, −1, 1). The code is (1, 0, 0, −1); it matches reality only on dimension 1, so its knowledge is 1/4. Member A matches reality on 4 dimensions, B on 2, and C on 1, so A and B form the superior group. C matches on as many dimensions as the code and is not in it. $r_2 = 0.5$.

| Dimension | Reality | Code | A | B | C | 1 vs. −1 in the group | $k$ | Code this period |
|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 1 | −1 | 1 | 1 vs. 1 | none | Unchanged: a tie |
| 2 | 1 | 0 | 1 | 1 | −1 | 2 vs. 0 | 2 − 0 = 2 | Changes to 1 with 0.75 |
| 3 | −1 | 0 | −1 | 0 | 1 | 0 vs. 1 | 1 − 1 = 0 | Unchanged: $k = 0$ |
| 4 | 1 | −1 | 1 | 1 | −1 | 2 vs. 0 | 2 − 0 = 2 | Changes to 1 with 0.75 |

Here 0.75 is $1 - (1 - 0.5)^2$. On dimension 3, B's 0 agrees with the code and cancels A's −1. Socialization happens only on dimensions 1 and 4, where the code is not 0. On dimension 1, B changes to the correct 1 with probability $r_1$. On dimension 4 the code is wrong, and A and B each change to the wrong −1 with probability $r_1$.
:::

Dimension 4 is the point of this model. The probability that the code fails to learn the correct value in this period is 0.25, and the probability that A and B are both pulled to −1 is $r_1^2$. The probability that both happen is 0.25 × 0.01 = 0.0025 when $r_1 = 0.1$, and 0.25 × 0.81 = 0.2025 when $r_1 = 0.9$. Once this happens, all three members hold −1 on dimension 4. Without turnover, members only move toward the code, and the code only learns from members, so the correct value on this dimension never appears again. In his conclusion, March says that a major threat of mutual learning is that members adjust to the code before the code can learn from them [@march1991exploration, p. 85].

### What the article reports and the book's illustrative program

March reports averages over 80 repeated runs, with 30 dimensions of reality and 50 members. He says that the numbers depend on these two settings, while the qualitative results do not [@march1991exploration, p. 75]. According to his report, without turnover the beliefs of the members and of the code gradually converge and finally reach a stable equilibrium. All members and the code then hold the same belief on every dimension, not necessarily a correct one. The higher the learning rates, the earlier the equilibrium comes [@march1991exploration, p. 75]. March's explanation is that rapid adaptation to the code benefits the individual, since the code is in general closer to reality than the average member. But the code can learn only from those who deviate from it. When members learn slowly, the differences last longer, and this provides the exploration that lets the code improve [@march1991exploration, p. 76].

From this March draws two conclusions about organizational arrangements. The first concerns mixing. In his Figure 2, $r_2 = 0.5$, and each member's $r_1$ is either 0.1 or 0.9. For the same average rate of socialization, an organization that mixes fast and slow members always has higher knowledge at equilibrium. Yet in an organization where everyone else learns fast, an individual has no obvious reason to learn slowly. If individuals choose their learning rates voluntarily, the proportion that is best for the code may be difficult to reach [@march1991exploration, p. 77]. The second concerns turnover. In his Figure 4 (at period 20, $r_2 = 0.5$), when socialization is slow, turnover lowers the code's knowledge; when socialization is fast, moderate turnover raises it. New members know less on average than those they replace, and the gain comes from their differences [@march1991exploration, pp. 78–79].

This book wrote an illustrative program following @alg-rv-march (`src/sim/march.ts`), also with 30 dimensions and 50 members, running each setting once with each of the seeds 1 to 80. The default state of @fig-rv-march is $r_1 = 0.1$ and $r_2 = 0.5$. There, in this program, the 80 runs reach equilibrium at period 88.2 on average, at period 65 at the earliest and at period 128 at the latest. With $r_1$ set to 0.9, they reach equilibrium at period 6.4 on average, and at period 10 at the latest. The fast-socializing organization leads at first (0.668 against 0.642 at period 5), but from period 9 on it is overtaken by the slow one. It stops at 0.670, while the slow one is at 0.834 at equilibrium.

```{figure}
//| figure: rv-march
//| label: fig-rv-march
//| fig-cap: "How the code's knowledge changes over time, and where it stops. On the left, the horizontal axis is the period and the vertical axis the code's knowledge: thin lines are single runs, the thick line is the average of the 80 runs, and the dashed line is the members' average. On the right, bars count how many of the 80 runs end with the code's knowledge at each level, taken at period 20 when there is turnover. The solid horizontal line on the right is the illustrative program's average. The dotted line with a circle is the value read off the article's Figure 1 or Figure 4, and it is absent for settings the article does not plot. This is the book's illustrative program written from March's text, not a reproduction of the original program: 30 dimensions, 50 members, seeds 1 to 80. Of the results the article reports, this program obtains four: slower socialization gives more knowledge; with slow socialization, a faster-learning code is better; mixing fast and slow is better; and turnover helps fast-socializing organizations and hurts slow-socializing ones. For the result that with fast socialization a slower-learning code is better, it obtains the reverse order ($r_2 = 0.9$, 0.5, and 0.1 give 0.696, 0.670, and 0.645 in turn; the article 0.750, 0.744, and 0.793). Every cell of the table is 0.05 to 0.15 below the article (@tbl-rv-march). All three rates can be changed."
r1: 0.1
r2: 0.5
r3: 0
```

@tbl-rv-march sets the article's Figure 1 beside the results of the illustrative program. The article has only figures, no numbers; all the article's numbers cited in this section were read off its figures by this book, to a precision of about ±0.005.

::: {.table #tbl-rv-march title="Knowledge of the code at equilibrium, each cell written as 'article / illustrative program'. The article's values are read off March's Figure 1; the illustrative program's are averages over seeds 1 to 80."}
| Learning rate of the code | $r_1 = 0.1$ | $r_1 = 0.5$ | $r_1 = 0.9$ |
|---|---|---|---|
| $r_2 = 0.9$ | 0.977 / 0.862 | 0.853 / 0.772 | 0.750 / 0.696 |
| $r_2 = 0.5$ | 0.954 / 0.834 | 0.795 / 0.727 | 0.744 / 0.670 |
| $r_2 = 0.1$ | 0.857 / 0.741 | 0.800 / 0.653 | 0.793 / 0.645 |
:::

For Figure 1 (with the same $r_1$ for all members), March states four results [@march1991exploration, p. 75]. Below, each is compared with the illustrative program; the bold text is the article's statement (taken at equilibrium without turnover, and at period 20 for Figure 4):

- **Equilibrium is reached, and the faster the learning, the earlier.** Every run of the illustrative program reaches the equilibrium the article describes, and fast socialization reaches it earlier (period 6.4 against period 88.2, as given above). The article gives no periods.
- **The slower the socialization, the more knowledge at equilibrium, especially when the code learns fast.** Article: the $r_2 = 0.9$ row falls from 0.977 to 0.750, and the $r_2 = 0.1$ row from 0.857 to 0.793; the differences between the ends are 0.227 against 0.064. In the illustrative program, $r_1$ rises from 0.1 in steps of 0.1. The $r_2 = 0.9$ and 0.5 rows fall at every step, from 0.862 to 0.696 and from 0.834 to 0.670. The $r_2 = 0.1$ row goes from 0.741 to 0.645, and rises only as $r_1$ goes from 0.8 to 0.9, by 0.002. The differences between the ends are 0.166 against 0.096. The direction agrees.
- **With slow socialization, the faster the code learns, the better.** In the $r_1 = 0.1$ column, the article has 0.977, 0.954, and 0.857, and the illustrative program 0.862, 0.834, and 0.741. The direction agrees.
- **With fast socialization, the slower the code learns, the better.** In the $r_1 = 0.9$ column, the article has $r_2 = 0.1$ highest, 0.793 against 0.750 and 0.744. The illustrative program obtains the reverse order: $r_2 = 0.9$, 0.5, and 0.1 give 0.696, 0.670, and 0.645 in turn, and the slowest-learning code is lowest.
- **The highest knowledge occurs when the code learns fast and members socialize slowly.** Both are highest at $r_1 = 0.1$, $r_2 = 0.9$: the article 0.977, the illustrative program 0.862.
- **Mixing fast and slow is better.** With an average socialization rate of 0.5, the mixed organization in the article's Figure 2 is at about 0.90 and the single-rate one at about 0.795. The illustrative program (25 of the 50 members with $r_1 = 0.9$, the rest with $r_1 = 0.1$) gives 0.784 against 0.727. With 10 or 40 fast members, the mixed organization is also higher in the illustrative program, 0.806 against 0.777, and 0.733 against 0.686.
- **Turnover helps fast-socializing organizations and hurts slow-socializing ones.** With fast socialization, the code's knowledge at period 20 in the article is about 0.715 without turnover. It rises to about 0.852 at a turnover rate of 0.4, and falls to about 0.595 at a turnover rate of 1. The illustrative program gives 0.670, 0.805, and 0.690. With slow socialization, the article falls from about 0.762 to about 0.615 (turnover rate 0.5) and about 0.609 (turnover rate 1); the illustrative program gives 0.750, 0.706, and 0.690. The direction agrees.

None of the numbers match: in every cell of @tbl-rv-march, the illustrative program is 0.05 to 0.15 below the article. The cause has not been found. Wherever the article's text is explicit, this program does as the text says; it makes a choice only at the two places the article leaves unstated (see the note below). Chanda and Miller have redone March's model; their abstract says that they found disparities between the article's text and the program code that produced its results [@chanda2019replicating, abstract]. This may be the source of the gap. But this book has read only the abstract and does not know where the disparities lie, so it cannot settle the matter (the book's inference). This program is therefore only an illustration written from the article's text, not a reproduction of the original program. The conclusions of March cited in this chapter all rest on the article.

::: {.note title="Two places the article leaves unstated"}
- **Whether 0 counts as a belief.** The article says that the code adjusts to the "dominant belief" in the superior group, without saying whether the 0s held by members take part in the count. The book's reading is that they do not, since 0 is the neutral belief with which the code starts [@march1991exploration, p. 75]. The other reading takes whichever of 1, 0, and −1 has the most holders, tossing a coin on ties. There are 2,160 runs behind the table (27 settings, 80 runs each). Under that reading, 57 of them stop in a state in which some members still know more than the code, yet the code cannot change on any dimension. This is not the equilibrium the article describes, so this book does not adopt that reading. Its numbers are also below the article (0.903 at $r_1 = 0.1$, $r_2 = 0.9$). At $r_1 = 0.9$ the row in which the code learns slowly (0.660) is still below the row in which it learns fast (0.716).
- **The order of the two steps.** The article says that the code's adjustment and socialization happen at the same time [@march1991exploration, p. 74]; this book lets both steps start from the state at the beginning of the period.
:::

::: {.case title="How fast new reviewers learn the review guide"}
The scenario below is constructed for teaching. Moot has a review guide that says which patches should be sent back and which can be merged. The maintainers revise it once a quarter from the review records: where some reviewers' judgments later proved more accurate than the guide, the guide moves toward their practice. This is the code learning from the superior group in March's model. If new reviewers are required from their first week to cite the guide point by point in their comments, their judgments soon match the guide, and $r_1$ is high. If they first write comments by their own judgment and check them against the guide only before merging, the differences last longer, and $r_1$ is low.

By the results March reports, the first practice makes new reviewers more accurate in their first few months, but the differences the guide can learn from are used up sooner. In the $r_2 = 0.5$ row of his Figure 1, the knowledge at equilibrium is about 0.744 against about 0.954 (@tbl-rv-march). This is a property of the model, not a prediction about Moot. Moot's reviewers also learn from one another, and the clauses of the guide are not separate dimensions, each simply right or wrong.
:::

### Lock-in in repeated decisions

@sec-al-limits and @sec-ag-limits left the same question open: when allocations or choices are made repeatedly by the same rule, does the practice adopted first stay ahead for good? This book uses **lock-in** for the state in which, in repeated decisions, a practice adopted first, or a side that gained first, becomes harder and harder to replace. March's model can explain only part of this: a practice that has been adopted can become impossible to replace. Without turnover, an equilibrium once reached is never left. No one then knows more than the code, and neither the code nor the members change again. Once dimension 4 of @ex-rv-march loses the last member who holds the correct value, that value never comes back. Which practice remains, and how far lock-in goes, depend on how long the differences lasted before the code learned from them. Which belief was adopted first plays no part (the book's inference). Turnover brings in new differences and lets the code improve again.

There are also several things the model does not explain. The model has no resources, and no winners whose advantages accumulate. The code learns from members only by how much they know, and does not favor a belief because it was adopted in the past. Nor do members gain power over the code by agreeing with it. A proposal that gets resources first produces more evidence in its favor, and its supporters gain more say. Such positive feedback lies outside the model. Levinthal and March's argument about it is in @sec-rv-myopia; what happens when evidence comes only from the practices chosen is in @sec-rv-zollman.

## The myopia of learning {#sec-rv-myopia}

In March's model, differences disappear because of the rules. Why do real organizations also lean toward exploitation? Levinthal and March argued in 1993 that the bias comes from learning itself: the same mechanisms of learning that lead to improvement also limit it [@levinthal1993myopia, p. 101]. The article synthesizes earlier research and examples, with no new model or data. Their starting point is that organizations cope with confusing experience through simplification and specialization [@levinthal1993myopia, p. 95]. This makes learning improve an organization's performance on average, and also produces three forms of **myopia** [@levinthal1993myopia, p. 101]:

- **Temporal myopia.** Learning favors the short run. Strategies that let an organization survive in the short run often make it more vulnerable in the long run, and yet an organization must first survive each short run [@levinthal1993myopia, p. 110].
- **Spatial myopia.** Learning favors effects that occur near the learner. Successful exploration brings new technologies, products, and ways of managing, which spread among organizations and are public goods. The risks and costs of exploration, however, are borne by the organizations that explore. So the best strategy for each organization is often to exploit the exploration of others. If everyone does this, there are no innovations to imitate, and the system as a whole underinvests in exploration [@levinthal1993myopia, pp. 103–104, 110].
- **Failure myopia.** Learning oversamples successes and undersamples failures. Organizations promote successful people, and the outcomes that successful people have experienced are, on average, better than those they can expect in the future. Learning does not easily correct this bias. They add that the overconfidence produced in this way may be just what is needed to offset the pressure toward exploitation, and may in fact help to sustain exploration [@levinthal1993myopia, p. 110]. Success also tends to launch the managers associated with it into positions of power, and this power tends to linger [@levinthal1993myopia, p. 99].

The three forms of myopia affect the balance between exploration and exploitation, and produce two traps [@levinthal1993myopia, pp. 105–106]. In the **failure trap**, exploration drives out exploitation. Most new ideas are bad, new practices perform poorly before experience with them accumulates, and aspirations adjust downward slowly. So failure leads to search and change, and change in turn leads to failure. In the **success trap**, exploitation drives out exploration. The returns to exploitation are more certain and closer. The more an organization exploits in one domain, the more efficient the next exploitation there becomes, so it does more and more of it. The opportunity cost of exploration, that is, the returns given up in order to explore, keeps rising too. These distortions, they say, are not perverse; they stem from the same adaptive processes that match organizational behavior to the environment [@levinthal1993myopia, p. 105]. Their conclusion is that the flaws of learning are no reason to give up on improving it. They do suggest a certain conservatism in what is expected of it [@levinthal1993myopia, p. 110].

The point about failure myopia helps with the question at the end of @sec-rv-march. In this argument, the side that keeps winning holds on to its place in two ways. One is the power that success brings; the other is the bias in the experience of the successful (the book's inference). Neither is in March's model, and here too there is only an argument, no model.

## Sparse networks preserve transient diversity {#sec-rv-zollman}

March's members do not choose what to learn. Researchers have to choose what to do, and get evidence only from what they themselves do. This situation has a standard form, the **multi-armed bandit** problem. Lattimore and Szepesvári's textbook introduces it with an example. A machine has two arms, and each has been pulled five times. The left arm has paid 4 dollars on average and the right arm 2 dollars, and ten more pulls are left. One can explore an option that looks worse, or exploit the one that looks best for now. Finding the right balance between the two, they say, is at the heart of all bandit problems [@lattimore2020bandit, ch. 1]. Zollman asks about a group of researchers, each of whom faces such a choice and can see the results of some of the others. The question is how the pattern of who sees whose results affects whether the community finds the better method.

### Four researchers

Zollman introduces the problem with an example [@zollman2007communication, §2]. Four medical researchers face a new treatment, which may be better or worse than the current one. The current treatment has been thoroughly studied, and studying it further gives no information about the new one. The probabilities that A, B, C, and D give to the new treatment being better are, in this order, 0.33, 0.49, 0.51, and 0.66. Each pursues the treatment she thinks better: C and D try the new treatment, and A and B use the old one. Suppose the new treatment really is better, but C's and D's results both come out slightly against it. A result like this occurs with probability 0.4 if the new treatment is better and 0.6 if it is worse. The four share their results and update by Bayes' rule. Their probabilities, in the same order, are now 0.1796, 0.2992, 0.3163, and 0.4632, all below 1/2. After this no one tries the new treatment again, and the better treatment is lost for good. Given that the new treatment is better, the probability that both results are this unfavorable is 0.16.

Suppose D had not seen C's result and had updated only on her own. By the numbers above, her probability would be 0.5641 (the book's calculation; the author's manuscript that this book read gives 0.5621 in a footnote). She would then run another round of experiments, with a chance to correct this misleading start. Zollman says that no general lesson can be drawn from this example. For the situation to arise, two conditions are needed. Researchers gather evidence by choosing what to do themselves, and are not passive observers. And studying the old treatment does nothing to help judge the new one.

::: {.algorithm #alg-rv-zollman title="Zollman's network model"}
Researchers are placed on a network, and each sees her own results and those of her neighbors. The old method succeeds with probability 0.5 whatever the state of the world, so trying it gives no information. The new method succeeds with probability 0.501 in one state and 0.499 in the other; the actual state is the first, so the new method is better. Each researcher's initial probability that the new method is better is drawn uniformly at random between 0 and 1. In each round:

1. Those whose probability that the new method is better exceeds 1/2 try the new method 1,000 times; the others use the old method.
2. Each updates by Bayes' rule on all the results that she and her neighbors obtained with the new method in this round.
3. When everyone uses the old method, no new evidence can arrive, and the run ends in failure. When everyone's probability that the new method is better exceeds 0.9999, the run ends in success.
:::

The stopping rule, the uniform initial beliefs, and the networks come from the article [@zollman2007communication, §3.1]. The article does not state the success probabilities of the two methods or the number of trials per round. The success probabilities are 0.5 for the old method and 0.501 or 0.499 for the new. They and the 1,000 trials per round are taken from Rosenstock, Bruner, and O'Connor's account of Zollman's settings [@rosenstock2017epistemic, pp. 241, 243]. There are three networks. In the **cycle**, each person sees only the neighbors on either side. The **wheel** is a cycle plus one person connected to everyone. In the **complete graph**, each person sees everyone.

### Results and reproduction

The article runs each network at each size 10,000 times [@zollman2007communication, §3.1]. At all the sizes studied, the cycle reaches correct beliefs in a higher proportion of runs than the wheel, and both do better than the complete graph. The complete graph, on the other hand, is much faster: its successful runs take far fewer rounds on average than the cycle's, with the wheel in between. Zollman says that the absolute values of the proportions should not be taken too seriously, since changing the payoffs of the two methods can change them. What matters is the relation between the networks. From this he proposes that there is a robust trade-off between the reliability of a community and the speed with which it reaches a correct conclusion [@zollman2007communication, abstract]. He also says that where speed is very important, or where the initial estimates are likely to be close to the truth, more connected groups are more reliable [@zollman2007communication, §5]. He also ran a regression over all the networks of 6 people. The graph statistic that best predicts success is density, the proportion of possible connections that are present. Beyond density, only the clustering coefficient significantly improves the prediction; it measures how far a person's neighbors are connected to each other. Lower is better for both. How unequal the numbers of connections are (the variance of degree) is not correlated with success. This suggests that the wheel is less reliable than the cycle because of its many connections, not because it has a center. Zollman's explanation is that sparsely connected networks are more robust to an occasional string of bad results. Such a string stays in a small region and does not reach everyone in the network [@zollman2007communication, §3.2].

This book has re-implemented this model (`src/sim/zollman.ts`), also running each network at each size 10,000 times. The proportions are reproduced. At every size they differ from the readings of the article's figure by at most 0.006. At sizes 5 to 11 the order of the three networks agrees with the article. The speeds depend on how the average is taken. @tbl-rv-zollman gives the results for 10 people, and @fig-rv-zollman plots the proportions and the rounds at every size. The curve of the cycle is on top in both plots: it succeeds most often and takes the most rounds.

::: {.table #tbl-rv-zollman title="10 researchers, 10,000 runs per network. This book read the article's numbers off Zollman's Figures 2 and 3."}
| Network | Share of successful runs: book / article | Average rounds: successful runs only / all runs / article's figure |
|---|---|---|
| Cycle | 0.9720 / about 0.968 | 1,075.6 / 1,049.0 / about 1,040 |
| Wheel | 0.9595 / about 0.957 | 600.6 / 580.9 / about 580 |
| Complete graph | 0.8971 / about 0.898 | 181.8 / 171.0 / about 170 |
:::

According to the article's text, Figure 3 shows the average number of rounds taken by the runs that reached correct beliefs [@zollman2007communication, §3.1]. Counted this way, the book's rounds exceed the readings of the article's figure at every size, most of all for the complete graph of 3 people, 476.2 against about 330. If the failed runs are counted too, each of the 24 points of the article's figure differs from the book's average by less than 12 rounds. For the complete graph of 3 people the average is then 324 rounds. The article's figure may have been computed over all runs. But the text says that only successful runs were counted, and this book cannot tell which it is (the book's inference).

Failed runs end early: with 10 people, the failed runs in the cycle, the wheel, and the complete graph take only 126.6, 114.9, and 77.3 rounds on average.

```{figure}
//| figure: rv-zollman
//| label: fig-rv-zollman
//| fig-cap: "The book's re-implementation of Zollman's model: networks with fewer connections succeed more often and more slowly. Top left, the network, each person colored by the method used in the last round, orange for the new method and blue for the old. Top right, one of the runs: the horizontal axis is the round, and each line is one person's probability that the new method is better. The vertical axis is drawn in log odds, with probability 0.5 in the middle (dashed line), stretched more the closer it gets to 0 or 1; the dotted line above is 0.9999. In the two plots below, the horizontal axis is the number of people, and the vertical axes are the share of successful runs among 10,000 and the average number of rounds. The cycle is a solid line with dots, the wheel a dashed line with squares, and the complete graph a dotted line with diamonds; the chosen network is drawn thicker, and the magenta vertical line marks the chosen number of people. By default the rounds count only successful runs, which is the quantity the article's text gives for Figure 3; with \"all runs\" chosen, failed runs are counted too. The circles are values read off the article's Figures 2 and 3 (shown only when the two methods differ by 0.001), and the same circles appear with either kind of rounds. The network, the number of people, the gap between the two methods' success rates, and the way the rounds are averaged can all be chosen, and the \"Another run\" button shows another run."
net: complete
n: 10
gap: 0.001
```

### Transient diversity

In 2010, Zollman turned to a more general model: both methods may succeed, and researchers are uncertain about the success rates of both [@zollman2010epistemic, §3]. The order is still cycle, wheel, complete graph. His explanation is that initially suggestive results lead everyone to adopt the same method, and once it is adopted no one learns about the other any more. If the evidence researchers get did not depend on their own choices, this problem could not arise.

He illustrates this situation with the history of research on peptic ulcers [@zollman2010epistemic, §1]. In the first half of the 20th century, both the bacterial hypothesis and the acid hypothesis had researchers working on them. In 1954, a prominent gastroenterologist examined biopsies from over 1,000 patients, saw no colonizing bacteria, and concluded that all earlier observations of bacteria had come from contamination. The bacterial hypothesis was then widely abandoned, and was not seriously investigated again until the late 1970s. Zollman holds that the scientists of the time can hardly be blamed for what they each did. What they read was a carefully done, convincing study. The problem was that it was too influential. His summary is that 30 years were wasted by pursuing a suboptimal treatment [@zollman2010epistemic, §5].

Another way to preserve diversity is to give researchers more extreme initial beliefs, which the first evidence moves less easily [@zollman2010epistemic, §4]. On the three networks of 7 people, the more extreme the initial beliefs, the closer the order of the three networks comes to being reversed. With very extreme beliefs the complete graph is best, while the cycle has too little information to overcome the bias within the time limit of the simulation. His conclusion is that at the heart of these models lies **transient diversity**. Diversity has to last long enough that people do not discard a theory too soon, but not so long that it prevents convergence [@zollman2010epistemic, §5]. Both restricted information and extreme initial beliefs can produce it; when both are present, diversity becomes too stable, and the result is worse than with either one alone.

### How robust the conclusions are

In a footnote, Zollman says that changing the difference between the payoffs of the two methods leaves the relation among the three networks the same, for every setting of the parameters [@zollman2007communication, §3.1, n. 7]. Rosenstock, Bruner, and O'Connor redid these simulations over a wider range of parameters. They found that the advantage of sparse networks appears only where learning is difficult. That is where the success rates of the two methods are close, the community is small, and little data is gathered per round [@rosenstock2017epistemic, p. 248]. When the new method's success rate is 0.51, the cycle and the complete graph differ by less than 2% in the share of successful runs. At 0.525 or above, the difference is 0 [@rosenstock2017epistemic, p. 242]. They also say that the effect never reversed in their simulations, so it may still hold, only to a degree too slight to detect under their computational conditions [@rosenstock2017epistemic, p. 243]. With 100 people, 99.12% of the runs on the complete graph succeed, converging at round 20 on average. On the cycle 100% succeed, at round 1,977 on average [@rosenstock2017epistemic, p. 245]. This book checked the first point with 10 people. When the two methods differ by 0.01, the cycle succeeds 9,941 times and the complete graph 9,763 times, a difference of less than 2 percentage points. When they differ by 0.025, the counts are 9,983 against 9,980.

They therefore regard such models as "how-potentially" models: they point to phenomena that might occur in real communities, and suggest further research [@rosenstock2017epistemic, p. 235]. They say that one cannot confidently expect real scientific communities in general to lie in the region of parameters where this effect appears [@rosenstock2017epistemic, p. 250]. That transient diversity is necessary for good science holds in all the models they discuss [@rosenstock2017epistemic, p. 251].

This does not contradict the conclusion of @sec-si-wise, but the conditions there must be seen clearly first. There, each person starts with an independent estimate, and the network only averages them repeatedly. As the number of people grows, the final opinions tend to the true value as long as no one's influence stays large (@thm-si-wise). Networks that do this as they grow are called wise there. How many connections there are is not one of the conditions: a star whose center is connected to everyone is not wise (@tbl-si-families). The cycle meets the condition. In the complete graph each person weights everyone equally, so by symmetry each person's influence is also $1/n$, and it meets the condition as well. Yet here the cycle beats the complete graph. The difference lies in where the information comes from. Here the information is not given at the start; it arises only when someone tries. The more complete the connections, the faster an early unfavorable result persuades everyone. Everyone stops trying at once, and new evidence stops too (the book's inference).

## The division of cognitive labor {#sec-rv-division}

Zollman's researchers do only what they think most promising, and diversity is sustained by a poor flow of information. Kitcher's article of 1990 discusses the **division of cognitive labor**: how a community distributes its workers among different methods. He asks two questions. Suppose each scientist does what is rational for one person seeking the truth; could they still serve the community's search for knowledge badly? Might those with baser motives actually do more for the community [@kitcher1990division, p. 6]?

His model is as follows [@kitcher1990division, pp. 11–12]. There are $n$ scientists divided between two methods, $a$ of whom use method I. The probability that a method gives the correct answer when $a$ people work on it is called its return function. It rises monotonically with the number of people, starts from 0, and tends to an upper limit, the intrinsic prospects of the method. To simplify the algebra, Kitcher assumes that the two methods cannot both give the answer. So the probability that the community gets the answer is the sum of the two methods' probabilities. The first return function he discusses is

$$
g_i(a) = c_i \left(1 - e^{-\lambda a}\right),
$$

where $c_i$ is the intrinsic prospects of method $i$, and $\lambda$ expresses how quickly the method responds to the workers put into it. The article's $N$, $n$, $p$, and $k$ are written here as $n$, $a$, $c$, and $\lambda$, to avoid a clash with the book's fixed $n$ and $p$. If every scientist judges only by the prospects of the methods themselves, regardless of what others are doing, all will choose the method with the larger prospects. They do so even when it would be better for the community if some of them took the other method [@kitcher1990division, pp. 13–14].

Kitcher then imagines a community that wants only prizes: whoever settles the answer wins a much-coveted prize. He assumes that when a method succeeds, everyone using it has an equal chance of the prize. Choosing a method is then like buying a lottery ticket. The chance of the prize is the probability that the method succeeds, divided by the number of people using it [@kitcher1990division, p. 15]. A distribution is stable when no one can increase their own chance by switching to the other method. He points out that, for the return function above, when $\lambda$ is large and $c_{\mathrm{I}} > c_{\mathrm{II}}$, there is a stable distribution near

$$
a^* = \frac{c_{\mathrm{I}}\, n}{c_{\mathrm{I}} + c_{\mathrm{II}}}
$$

which can be reached from any distribution (this also requires that $c_{\mathrm{II}}$ not be too small). When the prospects of the two methods do not differ much, it gives a probability of community success close to the optimum [@kitcher1990division, p. 16].

::: {.example .trace #ex-rv-division title="Nine scientists"}
Numbers constructed for teaching. $n = 9$, $c_{\mathrm{I}} = 0.6$, $c_{\mathrm{II}} = 0.3$, $\lambda = 2$. With one person, method I succeeds with probability 0.519 and method II with 0.259, so nine people choosing separately all choose method I, and the community succeeds with probability 0.600. From here, people who want only the prize switch methods one at a time, as long as switching gives them a better chance.

| Distribution (I, II) | Probability of community success | Each person's chance on I | Each person's chance on II | Chance after one person switches from I to II |
|---|---|---|---|---|
| (9, 0) | 0.600 | 0.067 | no one | 0.259 |
| (8, 1) | 0.859 | 0.075 | 0.259 | 0.147 |
| (7, 2) | 0.895 | 0.086 | 0.147 | 0.100 |
| (6, 3) | 0.899 | 0.100 | 0.100 | 0.075 |

At (6, 3), a person on I would get only 0.075 by switching, and a person on II only 0.086 by switching to I, so no one switches any more. This is $a^* = 0.6 \times 9 / 0.9 = 6$. The best distribution for the community is (5, 4), with a success probability of 0.900, less than 0.001 away from (6, 3).
:::

This conclusion has conditions. Kitcher's second return function is S-shaped: a method progresses very slowly until the number of workers reaches a critical mass [@kitcher1990division, p. 13]. In that case, under certain conditions, a stable optimal distribution still exists. But the community may get stuck at the extreme where everyone uses method I. This happens especially when method II's prospects are too small or the community is too large, because a single person who leaves cannot make method II profitable [@kitcher1990division, p. 17]. The remedy he proposes is a certain amount of local autocracy: when a lab director decides to switch, the graduate students switch too. Only when several people switch together can method II become profitable. In discussing theory choice, he uses another motive: scientists wish to be singled out by posterity as early champions of the accepted theory. He obtains a stable distribution of the same form. These cases, he says, are highly idealized [@kitcher1990division, p. 21]. He also says that analysis of what is optimal for the community need not breed optimism. It would be highly surprising if such analysis could show the existing social structures of science to be optimal [@kitcher1990division, p. 22].

Zollman sets the two ways out side by side [@zollman2007communication, §5]. In Kitcher's approach, scientists pursue a theory they believe incorrect, in the hope of a big reward should it turn out right. Zollman says that this is incompatible with theories of how an individual should seek knowledge. In Zollman's approach, scientists all do what they believe most likely to succeed, and the division of labor is maintained for a while by limiting the information each receives. Kitcher's approach changes motives. Zollman's changes the flow of information, and does not require individuals to do what they believe incorrect. In 2010 he further pointed out that restricted information and extreme initial beliefs share a drawback: judged as an individual seeker of knowledge, each person looks less than optimal [@zollman2010epistemic, §5].

## How science both converges and stays revisable {#sec-rv-science}

Philosophy of science has two kinds of answer about actual scientific communities: how science actually changes, and why we should trust its conclusions.

**Kuhn's description.** The view Kuhn put forward in his book of 1962 [@kuhn1962structure] is summarized below following Bird's entry in the *Stanford Encyclopedia of Philosophy* [@bird2025thomas, §2]. The development of science has two kinds of phase, normal and revolutionary. **Normal science** is puzzle-solving: the puzzle-solver expects to have a reasonable chance of solving the puzzle, so normal science can expect to keep accumulating solutions. Normal science can make progress only if the community has a strong commitment to its shared theoretical beliefs, values, instruments, and techniques. In one place Kuhn calls this set of commitments the **disciplinary matrix**, and elsewhere he often uses **paradigm**. In normal science, scientists neither test nor seek to confirm the theories that guide them, and anomalous results are ignored or explained away if at all possible. Only when particularly troublesome anomalies accumulate, making it hard to continue normal research with confidence, does a crisis arise. The most interesting response to a crisis is the search for a revised disciplinary matrix, and this is a scientific revolution. On Kuhn's view, neither the decision to revise nor the particular choice of revision is rationally compelled. Nor does a revolution preserve all the achievements of the preceding period. Later science may be unable to explain phenomena that were earlier taken to be explained, which has become known as **Kuhn-loss**.

In this description, convergence rests on the community's commitments and revision on the accumulation of anomalies, and neither is any one person's choice (the book's inference). The description has also been challenged. As Bird summarizes it, some critics hold that revision in science is far more common than Kuhn supposed, and correspondingly less dramatic. It occurs, they say, in normal science as well [@bird2025thomas, §7.1].

**Oreskes's reasons.** Oreskes asks why we should trust science; the account here draws on an adapted excerpt [@oreskes2019whyshould] from her book of 2019 [@oreskes2019why]. She gives two reasons: science's sustained engagement with the world, and its social character. Peer review subjects scientific claims to critical interrogation; tenure review decides who becomes a recognized expert in a field. What matters in these practices is their social and institutional character. It ensures that the judgments and opinions of no one person dominate, and that no one person's value preferences and biases are in control. In her view, the widespread character of practices of inclusion suggests that many scientific communities have recognized that diversity serves the goal of knowing. She stresses that this is not faith: scientists, like plumbers, are to be judged by their track record.

Taken together, the two outline an institution that both converges and stays revisable. The commitments Kuhn describes let the community converge in normal periods. The social procedures Oreskes describes keep converged conclusions always open to interrogation by others (the book's inference). Whether discussion can bring out overlooked information is the subject of @sec-discussion; how mutual influence weakens independence, of @sec-influence.

## Not rewritten, only appended {#sec-rv-append}

The preceding sections were about how not to converge too early. But a group must converge sooner or later: contributors have to write code on the same storage format, and researchers have to build on results already obtained. After convergence, how can errors be corrected without taking away the footing of those who rely on what was decided?

Protocols do it by appending only. Two things never happen in a protocol: a decided entry changing, and another entry being decided in the same position (@thm-px-safety). To change the value of a key, a new write is decided in a later position. It changes the value in the state machine, not the entry in the log (@sec-rf-log). A decision already made is not rewritten, but can be amended by a later decision. In a protocol this is a theorem, with four premises. Acceptors reply and accept only according to the rules of the algorithm. Their promised numbers and accepted proposals survive crashes. Each number is used for at most one proposal. The content of messages is not corrupted. When these four hold, no run whatsoever can rewrite a decided value.

This does not mean that every entry is kept forever. A log cannot grow without bound, and the Raft paper compacts it with snapshots. The entire current state is written to stable storage, and then the whole log up to that point is discarded. Each server takes snapshots independently, covering only committed entries [@ongaro2014search, §7]. The implementation of @sec-rf-go leaves this step out. A snapshot deletes history, and the decisions already made do not change. The effects of the discarded entries are all in the snapshot's state, and no position has had another entry put in its place (the book's inference).

Law, organizations, and science have related practices; @tbl-rv-append lists several.

::: {.table #tbl-rv-append title="Correction without rewriting: what is appended, what is kept, and what it costs"}
| Practice | What is appended | What is kept | Cost |
|---|---|---|---|
| Replicated log (@sec-rf-log) | A new write in a later position | Decided entries do not change, and no other entry is decided in the same position; entries before a snapshot can be discarded, keeping only their effects | Compaction is needed periodically, and after it only the effects of earlier history remain |
| Amendment | A new decision that changes the original provision | The record of every amendment; the current text may be rewritten into one consolidated version | To know what was in force at a given time, one must trace back through the record |
| Correction | A correction notice that states what was changed and cites the original; a new, corrected version | Earlier versions archived (which may be provided only on request), with a prominent note that there is a newer version | To know what was originally written, one must look in the archive |
| Retraction | A prominently labeled retraction notice, linked in both directions with the original | The original remains public, marked as retracted in all its forms | Articles that have already cited it do not change with it |
| Superseded decision record | A new record | The text of the old record; only its status is changed to superseded, with a pointer to the new record; numbers are not reused | Records keep piling up |
| Deprecation | A deprecation notice and a replacement interface | The old interface remains usable as before for a while, and can be removed afterward | Both have to be maintained during that time |
:::

The replicated-log row rests on @sec-rf-log and the Raft paper cited above. The first three columns of the correction and retraction rows rest on the ICMJE's recommendations for medical journals [@icmje2026recommendations, §III.A, §III.B]. Those of the decision-record row rest on Nygard's article, which proposed the **architecture decision record** (ADR) [@nygard2011documenting]. The amendment and deprecation rows, and the cost column of every row, are the book's summary (the book's inference). By the ICMJE's recommendations, honest errors are to be corrected as soon as they are detected. The errors that need correction are errors of fact that should have been detected at publication. Under the same recommendations, matters of debate and evolving science and methods are not errors; they are handled with letters, discussion, or new papers. Handling them this way is also appending: a new paper does not delete an old one (the book's inference).

These practices keep two things. The first is the footing: those who act on an old decision can look up what was decided at the time. The second is the reasons: those who come later can see why it was changed (the book's inference). Nygard proposed decision records precisely for the reasons. A newcomer who cannot see the rationale and consequences of a decision can only accept it blindly or change it blindly. Accepting it blindly may not be good when circumstances have changed. Changing it blindly may damage the project without anyone realizing it [@nygard2011documenting]. In his format, a record is first "proposed", and becomes "accepted" only once the stakeholders agree. A new record that supersedes an old one must also be proposed and accepted in this way. So the amendment itself becomes a decision that goes through the same procedure as the original (the book's inference).

The two sides differ in the nature of the guarantee. Not rewriting in a protocol is a theorem, derived from the quorum intersection, the adoption rule, and the promise rule of Paxos (@sec-paxos). As long as the theorem's assumptions hold, no run can violate it. Not rewriting in an organization is a convention: maintainers can rewrite the history of the repository, records can be edited directly, and articles can be quietly taken down. A convention can be broken; its value depends on members keeping it, and also on whether breaking it is detected (the book's inference).

::: {.case title="The storage-format decision superseded"}
The scenario below continues the situation imagined in @sec-vx-exit, in which the rewrite of the storage layer has been merged into the main branch (the scenario is constructed for teaching). Two years ago, Moot's maintainers accepted decision record no. 7: key-value pairs are appended to segment files in the order in which they are written. Every later patch assumed this format. Later it turned out to waste space under many small writes, and someone proposed rewriting the storage layer and changing the on-disk format (@sec-exit). When the rewrite was merged, the maintainers accepted record no. 19, which switches to another format. Record no. 7 was not rewritten; only its status field was marked "superseded by no. 19". The read interface for the old format was first marked deprecated, and was removed only after being kept for two releases.

The benefit is concrete. After record no. 19 has passed, a contributor opens a patch from a year and a half earlier. She can still see that it relied on record no. 7 at the time, and what reasons that record gave. She need not guess whether the patch has to change. The cost is concrete too: in those two releases, the reading code has to support both formats, which is the cost of deprecation. Rewriting record no. 7 directly would not save this cost, and would only take away the footing of the patch from a year and a half earlier. Removing the old format at once would save it, but would catch those still using the old format unprepared.
:::

## Limits and correspondences {#sec-rv-limits}

### Limits of this chapter's models

The chapter's three models are all idealized, and their conclusions depend on their settings. March says that the qualitative results do not vary with the number of dimensions or of people [@march1991exploration, p. 75]. The book's illustrative program, written from his text, gives lower numbers, and reverses the direction of the result for fast socialization (@sec-rv-march). Zollman's effect appears only in the region of parameters where learning is difficult (@sec-rv-zollman). Kitcher's conclusions depend on three things. They are the shape of the return function, the assumption that the two methods cannot both succeed, and everyone being able to compute their own chance after switching methods. With an S-shaped return function and too large a community, even those who want only the prize may get stuck at the extreme where everyone does the same thing (@sec-rv-division). None of the three models has power or strategy: no one can win a position from which to influence the organizational code, and no one conceals results.

One of the open questions of the epilogue (@sec-epilogue-open) is about leaders chosen, or priorities allocated, over and over. How can the side that keeps winning be prevented from holding on to its place? This chapter offers two mechanisms: differences disappear before they are exploited (March), and evidence comes only from the practices chosen (Zollman). Levinthal and March point out that the power that success brings tends to linger, but that is an argument, without a model. This chapter's sources do not put these into one model of repeated decisions and give the conditions under which lock-in occurs, and the question remains open.

### This part and the first three parts

This section is also the comparison section of @sec-part-organization. @tbl-rv-terms sets concepts of this part beside related concepts from @sec-part-coordination to @sec-part-truth. The grades follow @tbl-of-terms. "Exact" means that in some model of this book the two sides are the same mathematical object. "Similar" means that the structures are close but the conditions differ. "None" means that nothing on the other side matches the concept. The Basis column gives the section of this book that supports each row.

::: {.table #tbl-rv-terms title="Concepts of organization and society beside those of the first three parts"}
| This part | The first three parts | Correspondence | Basis |
|---|---|---|---|
| The status quo that cannot be displaced under unanimity (@sec-vx-veto) | The Pareto set in a spatial model (@sec-mn-agenda) | Exact: the same spatial model; when the status quo lies in the convex hull of the ideal points, no proposal can displace it | @sec-vx-veto |
| Attention decides what is dealt with first (@sec-ag-attention) | Agenda control: the order of votes decides the winner (@sec-mn-agenda) | Similar: in both, order changes the outcome; on one side because of limited attention, on the other because of majority cycles | @sec-agenda |
| Legitimacy: why the losers stay (@sec-legitimacy) | The values not decided in Paxos (@sec-px-protocol) | None: a protocol does not ask whether processes that proposed other values accept the outcome; an organization's losers can object or leave | @sec-lg-problem |
| The meanings of consensus (@sec-meanings) | Agreement and validity (@def-im-consensus) | None: processes have no preferences and give no reasons, so nothing in protocols matches these meanings of consensus | @tbl-mg-meanings |
| Leaders in organizations (@sec-power) | The eventual leader Ω, Raft's leader (@sec-leaders) | Similar: both ask whether one can do without a leader; on one side a lower bound in a model, on the other a claim generalized from cases | @tbl-pw-leader |
| Forking: exit that takes all the state with it (@sec-vx-fork) | Conflicting entries in a follower's log being replaced (@sec-rf-replication) | None: a fork creates a second version; the replaced entries were never committed, and the log still has only one version | @sec-vx-fork |
| Shared and exclusive state (@def-na-shared) | Commands that interfere: EPaxos orders only these, and commands that do not interfere need no common order (@sec-im-replication, @sec-ld-epaxos) | Similar: both require a common order only where changes cannot proceed separately; but commuting is only sufficient for correctness, not necessary, and changes that do not commute may still be merged without violating the invariant (@sec-na-invariant); applying this to organizations is the book's inference | @sec-na-limits |
| Append-only amendment (@sec-rv-append) | Decided entries do not change, and later entries change the state (@thm-px-safety, @sec-rf-log) | Similar: in protocols a theorem, in organizations a convention that can be broken | @tbl-rv-append |
| Everyone back on the old method (@sec-rv-zollman) | Information cascades (@sec-si-cascade) | Similar: in both, once everyone does the same thing, new information stops appearing; in a cascade private signals still exist but are no longer revealed, while in Zollman's model evidence is no longer produced | @sec-rv-zollman |
| The more complete the connections, the likelier failure (@sec-rv-zollman) | When a network converges to the truth (@sec-si-wise) | Similar: both ask how the structure of a network affects finding the truth; there, information is given at the start, and both the cycle and the complete graph with equal weights are wise; here, information must be produced by trying, and the cycle beats the complete graph | @thm-si-wise |
:::

Only the first row is graded Exact, and its two sides are, to begin with, two conclusions within one and the same model. What the other rows can show is that a question appears in different places with a similar structure, under different conditions.

### Questions left for the next part

@sec-part-ai asks what remains of the conclusions of the first four parts once proposing becomes cheap and the proposer may be a model. This chapter's models leave it one question: in March's and Zollman's models, the source of exploration is the differences among members. @sec-md-risks discusses homogenization: how opinions become more and more alike when many people use the same model. By this chapter's models, homogenization not only harms the statistical independence of judgments (@sec-jt-independence). It may also cut transient diversity short (the book's inference). That section takes up this point as well. Correlated errors among models are left to @sec-pt-correlated.

::: {.frontier}
**Settled.**

- March reports that, without turnover, the slower the socialization, the more knowledge the code has at equilibrium. With slow socialization a faster-learning code is better, and with fast socialization a slower-learning one. Mixing fast and slow is better. Moderate turnover helps fast-socializing organizations and hurts slow-socializing ones (@sec-rv-march).
- The book's illustrative program, written from the text, agrees in direction with the article on several results. Slower socialization gives more knowledge (the $r_2 = 0.5$ row from 0.834 to 0.670, the article from 0.954 to 0.744). With slow socialization a faster-learning code is better. Mixing is better (0.784 against 0.727, the article about 0.90 against 0.795). Turnover has its two effects. For the result on fast socialization its order is reversed ($r_2 = 0.9$, 0.5, and 0.1 give 0.696, 0.670, and 0.645 in turn, the article 0.750, 0.744, and 0.793). Every cell of the table is 0.05 to 0.15 below the article (@tbl-rv-march).
- In the settings of Zollman 2007, the cycle finds the better method in a higher proportion of runs than the wheel, and the wheel than the complete graph. The order of speed is the reverse. This book reproduces the proportions to within 0.006. By the quantity the article's text names (successful runs only), the book's runs take more rounds (476 against about 330 for the complete graph of 3 people). Counting failed runs too, they differ from the points of the article's figure by less than 12 rounds (@sec-rv-zollman).
- Take Kitcher's first return function, with $\lambda$ large and $c_{\mathrm{II}}$ not too small. Scientists who want only the prize then have a stable distribution that can be reached from any distribution (@sec-rv-division).
- Under the assumptions of @thm-px-safety, a protocol does not rewrite a decided value; the corresponding practices of organizations are conventions (@sec-rv-append).

**Disputed.**

- The advantage of sparse networks appears only in the region of parameters where learning is difficult. Whether real scientific communities lie there cannot be said with confidence, according to Rosenstock et al. (@sec-rv-zollman).
- Whether revision in science is rare and dramatic, or common and gradual (@sec-rv-science).

**Unknown.**

- When decisions are made repeatedly by the same rule, whether the side that keeps winning holds on to its place. This chapter has only two mechanisms and an argument, no model (@sec-rv-limits).
- Whether March's program can be reconstructed from the article's text. The program this book wrote from the text gives lower numbers and reverses the order for fast socialization. Chanda and Miller's abstract says that the text and the program differ; this book has not read where (@sec-rv-march).
- Whether Zollman's Figure 3 counts only successful runs or all runs (@sec-rv-zollman).
:::

## Further reading {#sec-rv-reading .unnumbered}

- @march1991exploration gives the model of mutual learning and five figures in §2; its last section explains why the returns to exploitation and exploration are asymmetric.
- @levinthal1993myopia lists the three forms of myopia on p. 101, and sums up the whole article on p. 110.
- @zollman2007communication gives the example of the four researchers in §2. @rosenstock2017epistemic redoes the simulations over a much wider range of parameters, and its §3 explains under which parameters the effect disappears.
- @lattimore2020bandit introduces bandit problems with a two-armed example in ch. 1; the later chapters give their mathematics.
- @longino2025social surveys in §5 the models of Kitcher, Zollman, and others, and the criticisms of them. The entry says that Zollman "proves" his thesis with the mathematics of network theory, whereas Zollman's results actually come from computer simulations (@sec-rv-zollman). The entry also describes the wheel as a star whose other nodes are connected only to the center.

## Exercises {#sec-rv-exercises .unnumbered}

::: {.exercise #exr-rv-fast-code title="When the code learns fast"}
In @ex-rv-march, change $r_2$ to 0.9 and leave everything else as it is. (1) What is the probability that the code changes in this period on dimension 2, and on dimension 4? (2) With $r_1 = 0.1$, what is the probability that the correct value of dimension 4 is lost for good after this period? Compare it with $r_2 = 0.5$. (3) If B held −1 on dimension 3 instead of 0, what would happen on dimension 3?

::: solution
(1) Both are $1 - (1 - 0.9)^2 = 0.99$. (2) The probability that the code fails to learn in this period is 0.01, and the probability that A and B are both pulled to −1 is $0.1^2 = 0.01$. The product is 0.0001. With $r_2 = 0.5$ it is 0.25 × 0.01 = 0.0025. When the code learns fast, differences are more likely to be learned before they disappear. This agrees in direction with what March reports: with slow socialization, the faster the code learns, the more knowledge at equilibrium (@sec-rv-march). But this is only a comparison for one dimension and one period. (3) B then matches reality on 3 dimensions, and is still in the superior group. A and B both hold −1 while the code holds 0, so $k = 2 - 0 = 2$, and the code changes to the correct −1 with probability 0.99.
:::
:::

::: {.exercise #exr-rv-convention title="Making a rewrite detectable"}
@sec-rv-append says that not rewriting in an organization is a convention, whose value depends on whether breaking it is detected. In Moot, by what means can others discover that a decision record has been rewritten, or that the history of the main branch has been forcibly rewritten? On whose behavior, and on what behavior, do these means rely?

::: solution
Key points: decision records are in the repository, and editing one directly still leaves a commit; discovering it relies on someone reviewing the commits. The history of the main branch exists as a copy in the local clone of each of many contributors. After a forced rewrite, they will see that the histories disagree when they sync, provided that they sync and notice. The hosting platform can forbid force pushes, but the platform's administrators can still lift the ban. None of the three means is a theorem: they make rewriting easier to see, not impossible.
:::
:::
