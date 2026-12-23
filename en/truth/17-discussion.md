---
status: done
synopsis: "In discussion, what everyone knows comes up more often than what only one person knows. This is one reason why groups often choose wrongly when the facts that reveal the best option are scattered among members. After like-minded people discuss, they often lean further the same way. Remedies with experimental support act on information exchange and on dissent before discussion."
brief:
  question:
    - "In face-to-face discussion, why does a group often fail to use the information its members each know, and why does it become more extreme?"
  ideas:
    - "The more members know an item of information, the more often it is mentioned. Even if chance alone decides what is mentioned and no one plays favorites, what everyone knows prevails (@sec-ds-why)."
    - "The actual advantage is about half of what chance predicts. When only the members' own information combined reveals the best option (a hidden profile), groups still often choose wrongly, also because of evaluation and memory (@sec-ds-why)."
    - "After like-minded people discuss, their private positions move toward the end they already leaned to, and the gap between two such groups widens (@sec-ds-polarization)."
    - "Groups with genuine dissent before discussion solve hidden profiles more often, and the dissenters need not be right themselves (@sec-ds-dissent)."
  evidence:
    - "**Experiment:** Hidden profile experiments and two meta-analyses: shared information is mentioned more, and the correct alternative is often missed (@sec-ds-hidden)."
    - "**Experiment:** In Colorado, ten like-minded groups discussed three issues, and 87% of the discussions moved members toward their group's political leaning (@sec-ds-polarization)."
    - "**Experiment:** Among 135 three-person groups, groups whose members disagreed before discussion solved the hidden profile more often (@sec-ds-dissent)."
  open:
    - "**Disputed:** Whether polarization occurs only in groups whose members already agree (@sec-ds-limits); the empirical support for groupthink is weak, and this chapter only sketches its history (@sec-ds-groupthink)."
    - "**Limit:** Most of the evidence comes from laboratory groups assembled for the occasion, working on tasks with a correct answer (@sec-ds-limits)."
sources:
  - "Stasser, Titus 1985"
  - "Stasser, Titus 1987"
  - "Stasser, Stewart 1992"
  - "Lu, Yuan, McLeod 2012"
  - "Lightle, Kagel, Arkes 2009"
  - "Reimer, Reimer, Czienskowski 2010"
  - "Mesmer-Magnus, DeChurch 2009"
  - "Greitemeyer, Schulz-Hardt 2003"
  - "Mojzisch, Schulz-Hardt 2010"
  - "Schulz-Hardt et al. 2006"
  - "Sunstein 2000"
  - "Sunstein 2002"
  - "Schkade, Sunstein, Hastie 2007"
  - "Mercier, Sperber 2011"
  - "Janis 1982"
  - "Esser 1998"
  - "Fuller, Aldag 1998"
  - "Kramer 1998"
  - "Whyte 1998"
  - "Wood et al. 1994"
  - "Greitemeyer et al. 2006"
  - "Bang, Frith 2017"
  - "Dalkey, Helmer 1963"
  - "Klein 2007"
  - "Bettin et al. 2022"
  - "Kahneman, Frueh 2022"
---
# Why discussion often falls short: hidden profiles, group polarization, and dissent {#sec-discussion}

A few people meet to make a decision. What they keep coming back to is often what all of them already knew. The one thing that only one person knows may never come up before the meeting ends.

In the previous chapter, what people saw of one another was mostly conclusions: what those ahead of them chose, what number a neighbor estimated (@sec-influence). Face-to-face discussion seems as if it should do better. Everyone can state facts that she knows and others do not, and the information the group holds together is more than any one of its members holds.

Moot is this book's fictional open-source distributed key-value store (@sec-prologue-case). Each of its five maintainers looks after one part of the code, and each has handled different user reports. When they decide which approach the next release adopts, the information available at the meeting is more than any one of them knows. The question is whether this information will be stated at the meeting, and whether, once stated, it will be given the weight it deserves.

Decades of experiments in social psychology show that the answer is often no. This chapter begins with how information enters a discussion, turns next to how discussion changes members' positions, and finally looks at which remedies have evidence behind them. Groupthink is widely known but has weak empirical support, and this chapter only sketches its history.

## Hidden profiles {#sec-ds-hidden}

A group is to choose one of several alternatives, and its members each hold some information about the alternatives. Information that all members know is called **shared information**, and information that only one member knows is called **unshared information**. Suppose the information is distributed so that, on the shared information alone, a worse alternative looks best. Only when all the information is put together and evaluated without bias does another, better alternative emerge. Such a distribution is called a **hidden profile** [@lightle2009information, p. 2].

According to Lightle, Kagel, and Arkes, the first hidden profile experiment was run by Stasser and Titus in 1985 [@lightle2009information, p. 5; @stasser1985pooling]. Lightle et al. replicated this experiment and used some of its profiles. Subjects discussed three candidates for political office, and each subject received information about only some of each candidate's characteristics [@lightle2009information, p. 5].

@tbl-ds-profile is an example that this book constructed to illustrate this structure. Three members, X, Y, and Z, choose one of three alternatives, A, B, and C. Each item of information counts +1 (for) or −1 (against) an alternative, and an alternative's total is the number of items for it minus the number against it. Every item is assumed here to carry the same weight, and the alternative with the highest total is best.

::: {.table #tbl-ds-profile title="A hidden profile constructed by this book (numbers constructed for teaching). The column 'shared by all three' and the three 'own' columns give the numbers of items for (+) and against (−); 'what each sees' and 'all items' are totals, the number of items for minus the number against. 'What each sees' is the shared information plus that member's own items. The last row gives the number of items in each column"}
| Alternative | Shared by all three | X's own | Y's own | Z's own | What each sees | All items |
|---|---|---|---|---|---|---|
| A | +3 | −1 | −1 | −1 | +2 | 0 |
| B | −1 | +2 | +2 | +2 | +1 | +5 |
| C | +1, −2 | +1 | +1 | +1 | 0 | +2 |
| Items | 7 | 4 | 4 | 4 | 11 | 19 |
:::

The totals the three members see are the same: for each of them A leads, and each would choose A. With all the information together, B is best, and A is in fact worst. So if the three judge separately and then vote, A wins three to zero. These three votes are not three unrelated pieces of evidence: the three see the same shared information, which pushes each of them the same way. This is exactly the problem of shared evidence in @sec-jt-correlation.

For the group to choose B, someone must state unshared information. When only one member states her own items, the group knows exactly what each member sees, and A still leads. When two do, the totals become +1 for A, +3 for B, and +1 for C, and B leads. In @fig-ds-profile, let the members state their own items one at a time, and the lead moves from A to B when the second member speaks.

```{figure}
//| figure: ds-profile
//| label: fig-ds-profile
//| fig-cap: "The hidden profile of @tbl-ds-profile (numbers constructed for teaching). Each row is an alternative and each square an item of information, filled for an item in favor and hollow for one against; the block on the left is the information shared by all three, and the three blocks on the right are each member's own items, faded with a dashed outline until they are voiced. The number at the right is the total of what the group knows so far; the magenta frame marks the alternative that currently leads, and the green dashed frame the best alternative on all the information. The switches decide which members voice their own items; by default only X does. When no one does, the group knows only the shared information, and A leads by the widest margin; once two have spoken, B leads."
```

In the laboratory, this distribution has led groups to the wrong choice again and again. Lu, Yuan, and McLeod summarized 65 studies that used hidden profiles (101 independent effects, 3,189 groups). What follows rests on the abstract of this meta-analysis. The abstract says that groups mentioned two standard deviations more pieces of shared information than of unshared information. Groups facing a hidden profile were "eight times less likely" to find the solution than groups having full information. The more unshared information was mentioned, the better the decisions; the communication medium affected neither the pooling of unshared information nor the quality of decisions [@lu2012twentyfive, abstract].

A broader meta-analysis is not limited to hidden profiles. Mesmer-Magnus and DeChurch summarized 72 studies (4,795 groups) [@mesmer2009information, p. 535]. Of these, 43 correlations (2,701 groups) show that information sharing is positively related to team performance, with a corrected correlation of 0.42 [@mesmer2009information, pp. 539–540]. When the information shared is information that others do not know, this relation is stronger [@mesmer2009information, p. 539].

These experiments leave one doubt: subjects do not necessarily agree on which characteristics are good and which bad. If they did not choose the "best" candidate, it may be because they never thought it best. Lightle et al. point to the experiment of Stasser and Titus. There the distribution of information should have led everyone to prefer the worse candidate, yet a considerable share of subjects preferred another [@lightle2009information, p. 3]. They controlled preferences with the methods of experimental economics. Each characteristic was marked outright as good, neutral, or bad. For each good characteristic of the chosen candidate, every member received 1 dollar, and for each bad one, 0.5 dollars were deducted [@lightle2009information, p. 9]. With this control, consider the rounds in which the distribution of information was meant to incline everyone toward the same candidate. The share of subjects who preferred the worse candidate before discussion rose from the 67% of Stasser and Titus to 90% (43 of 48). In the later Experiment 2 it was 87% [@lightle2009information, pp. 9, 15]. After 5 minutes of discussion the group voted by secret ballot, and a candidate with 3 of the 4 votes was chosen [@lightle2009information, p. 8]. @tbl-ds-lightle gives the designs and results of the two experiments [@lightle2009information, pp. 6, 11, 13, 15, 16, 24].

::: {.table #tbl-ds-lightle title="The two experiments of Lightle, Kagel, and Arkes, with 4 people per group and 3 candidates. The numbers follow the manuscript they submitted in 2008"}
| | Experiment 1 | Experiment 2 |
|---|---|---|
| Subjects | Two sessions of 12 undergraduates each | 32 undergraduates |
| Characteristics per candidate / seen by each subject | 16 / 10 | 7 / 4 |
| Share of the information subjects recalled correctly before discussion | 33.2% | 84.9% |
| Groups that chose the best candidate (materials not allowed) | 2 of 18 | 14 of 40 |
:::

In Experiment 1, when subjects could bring their materials into the discussion, the groups chose the best candidate all 12 times. When they could not, the share of groups that chose it was significantly lower than random guessing would give [@lightle2009information, p. 11]. Experiment 2 reduced the number of characteristics, and the groups' hit rate was still not significantly different from the 33.3% of random guessing [@lightle2009information, p. 15]. So even with preferences controlled and motives clear, hidden profiles still often go unsolved, and the cause is not disagreement over preferences. Even so, before discussion only 5% of subjects individually favored the best candidate, and the groups did much better than individuals [@lightle2009information, p. 16]. The next section looks at how information enters a discussion and how it is handled there.

## Why shared information prevails {#sec-ds-why}

Shared information is mentioned more often even if no one favors it. The reason is sampling. Suppose that each member who holds a given item mentions it in the discussion with probability $r$, and that members mention it or not independently of one another. An item that only one member holds is then mentioned with probability $r$. An item that all $n$ members hold fails to come up only if no one mentions it, so the probability that it is mentioned at least once is $1 - (1-r)^n$. Reimer, Reimer, and Czienskowski attribute these two expressions to the **information sampling model** that Stasser and Titus proposed in 1987 [@reimer2010decision, p. 124; @stasser1987effects]. The same reasoning gives the probability that an item held by $k$ members is mentioned at least once:

$$
P_k(r) = 1 - (1 - r)^k , \qquad 1 \le k \le n .
$$ {#eq-ds-sampling}

Reimer et al. write out only the two ends, $k = 1$ and $k = n$; Lightle et al. write out the case of an item that everyone in a four-person group holds [@lightle2009information, p. 12]. This book writes out the intermediate values of $k$ by the same reasoning. The example Reimer et al. give is a three-person group in which each member mentions each item with probability 0.30. Such a group can be expected to discuss 30% of the unshared information and 66% of the shared information [@reimer2010decision, p. 125]. @tbl-ds-sampling gives more values.

::: {.table #tbl-ds-sampling title="The probability that an item held by k members is mentioned at least once, computed by @eq-ds-sampling"}
| $r$ | $k = 1$ | $k = 2$ | $k = 3$ |
|---|---|---|---|
| 0.1 | 0.100 | 0.190 | 0.271 |
| 0.2 | 0.200 | 0.360 | 0.488 |
| 0.3 | 0.300 | 0.510 | 0.657 |
| 0.5 | 0.500 | 0.750 | 0.875 |
| 0.7 | 0.700 | 0.910 | 0.973 |
:::

The table shows two things. First, the advantage of shared information does not require anyone to favor it. Everyone treats the two kinds of information alike, and the group is biased toward shared information all the same. Second, the size of the advantage changes with $r$. When $r$ is very small, the ratio of the probabilities that the two kinds of information are mentioned is close to $n$. When $r$ is close to 1, everything is mentioned, and the difference disappears. Drag $r$ in @fig-ds-sampling and watch the difference between an item all members hold and an item one member holds. It first grows and then shrinks, with its maximum somewhere in between (@exr-ds-peak).

```{figure}
//| figure: ds-sampling
//| label: fig-ds-sampling
//| fig-cap: "The probability of being mentioned as r changes, computed by @eq-ds-sampling. The thin gray line is an item only one member holds, the thick solid line an item all n members hold, the dark gray dashed line an item k members hold, and the gray dotted line the difference between all and one. The magenta vertical line and the dots mark the current r. You can change the group size n, the number of holders k, and each member's probability r of mentioning an item, with k at most n; the default n = 3 and r = 0.30 is the example of Reimer et al."
```

Now apply this model to @tbl-ds-profile. Assume that the group judges only on the information mentioned at least once in the discussion, as the idealized model of Lightle et al. does [@lightle2009information, pp. 11–12]. Shared information then also counts only if someone mentions it, unlike in the hand calculation below @tbl-ds-profile.

First, what is each alternative's average total (the book's calculation, `src/sim/sampling-bias.ts`)? Let $r = 0.3$. A's 3 items in favor are shared, so all three members may mention them, and each is mentioned with probability 0.657. Its 3 items against are split among the three, and each is mentioned with probability only 0.3. So A's average total is $3 \times 0.657 - 3 \times 0.3 \approx 1.07$. B is exactly the reverse: its 6 items in favor are all unshared, and its average total is $6 \times 0.3 - 0.657 \approx 1.14$. C's is $0.657 - 2 \times 0.657 + 3 \times 0.3 \approx 0.24$. On all the information B leads A by 5; here it leads by only 0.07. Shared information is more than twice as likely to be mentioned as unshared information, so A's items in favor and B's item against carry more weight.

From this one can also compute exactly the probability that the mentioned information puts each alternative ahead. For B to lead with a probability above one half, each member must mention each item with a probability above about 0.48. When $r$ is small, few items are mentioned, and ties for first place are frequent.

Lightle et al. used the same model to compute a threshold for one round's distribution of information in Experiment 1. For the group to have a better than even chance of discovering the hidden profile, each member must correctly recall at least 58% of the information. This is only a necessary condition [@lightle2009information, p. 12]. Recall in Experiment 2 was much higher, and the model predicts that the groups would discover 78.0% of the hidden profiles [@lightle2009information, p. 16]. The actual results are in @tbl-ds-lightle; the two are far apart.

**The observed advantage is only about half of what the model predicts.** The sampling model gives the bias that a group would show if it sampled at random, and it can serve as a baseline. Reimer et al. compared it with 45 independent effects from 20 publications [@reimer2010decision, p. 121]. On average, groups discussed 54.44% of the shared information and 33.53% of the unshared information, and in all 45 effects without exception the share of shared information was higher [@reimer2010decision, p. 129]. The meta-analysis of Lu et al. also found that shared information is mentioned more (@sec-ds-hidden). What Reimer et al. asked in addition is whether this difference is larger or smaller than the sampling model expects. By the model, computed from the observed share of unshared information, the two should differ on average by 37.86 percentage points. The actual difference is 20.91 percentage points, about half of what is expected [@reimer2010decision, p. 130].

In hidden profile tasks this bias is weaker than in tasks without a hidden profile, but the difference is not significant. The bias is also weaker when discussion lasts less than 30 minutes and when there are only two alternatives [@reimer2010decision, pp. 121, 133]. These are correlational analyses of published studies. Across the studies, discussion time and the number of alternatives are highly correlated, with a correlation coefficient of 0.87, and the authors themselves call these conclusions preliminary [@reimer2010decision, pp. 131–132, 135]. Groups are therefore not passive random samplers: to some extent they counteract the bias that sampling produces. For how they counteract it, Reimer et al. offer only possible explanations, for example that members perceive unshared information as more relevant and therefore mention it more [@reimer2010decision, p. 136].

If the sampling bias is partly counteracted, why do hidden profiles still often go unsolved? The sampling model leaves out several things.

**Preference-consistent evaluation.** According to the abstract of Greitemeyer and Schulz-Hardt, they first gave subjects their own share of the information and then had them read the record of a discussion. In that record all the information had been exchanged, with no interference from any group process. When the individual information was misleading, most subjects still failed to find the correct alternative. A second experiment attributed this to preference-consistent evaluation, that is, people evaluate information according to the preferences they already hold [@greitemeyer2003preference, abstract].

**Misremembered information.** Lightle et al. break down the gap between the model's prediction and the actual results of Experiment 2 into several parts [@lightle2009information, pp. 16, 23–25]. Of the information subjects recalled before discussion, 12.7% was recalled incorrectly. When shared information is misremembered, others can correct it, and such errors were corrected in the discussion 87.9% of the time (124 of 141). When unshared information is misremembered, no one can correct it. In a hidden profile, shared information points to the worse alternative and unshared information to the best one, so the corrective work of discussion helps precisely the worse alternative. They call this the **group correction factor**.

They estimate that if unshared information were corrected at the same rate, the groups' hit rate would rise to 66.8%. A little less than half (48.8%) of the failures to discover the hidden profile in Experiment 2 can be attributed to this factor [@lightle2009information, pp. 24–25]. Comparisons between groups point to it too. During discussion each group filled in a list. Each additional item of incorrect unshared information on it lowered the likelihood of discovering the hidden profile by 10%, a significant effect [@lightle2009information, pp. 24–25]. They also think that the fact that mistakes in shared information are usually corrected could by itself explain why groups spend more time discussing shared information [@lightle2009information, p. 25]. Differences in individual recall, and recall biased toward one's own leaning, both matter much less [@lightle2009information, pp. 20, 22, 28].

Their conclusion is that the limits of memory and the group correction factor have nothing to do with deficiencies in how groups process information, interact, or make decisions. They come from the structure of the hidden profile itself [@lightle2009information, p. 28]. They also state that they do not know exactly how much this factor matters in the large number of other hidden profile experiments [@lightle2009information, p. 25].

**Repetition and social reasons.** The model asks only whether an item is mentioned at least once, not how many times it is repeated afterward. Reimer et al. note that very few studies report the number of repetitions, so their meta-analysis did not analyze it [@reimer2010decision, p. 135]. Bang and Frith also point to a social reason. When someone says what others already know, others tend to like her more and to judge her more competent. Members may therefore talk about shared information to be thought better of in the group [@bang2017making, §5.2.1; @wittenbaum1999mutual].

**How the task is framed.** According to the abstract of Stasser and Stewart, university students read a murder mystery and then discussed in groups who the murderer was. Some groups believed that the evidence was sufficient to determine the guilty suspect (solve), and others believed that it was insufficient (judge). When the critical clues were spread among the members before discussion, 67% of the solve groups identified the murderer, but only 35% of the judge groups. The discussions of the solve groups focused more on the critical clues [@stasser1992discovery, abstract].

## Group polarization {#sec-ds-polarization}

Discussion not only decides which information is stated; it also changes the positions members already hold. Suppose a group of people state their positions on a question on a scale, for example from 1 (disagree very strongly) to 10 (agree very strongly). Before discussion most of them lean toward one end. After discussion, they often move not toward the middle but further toward that end.

::: {.definition #def-ds-polarization title="Group polarization"}
When, after discussion, the members of a deliberating group move to a more extreme point in the direction indicated by their predeliberation tendencies, and the direction of the movement can be predicted in advance, this is called **group polarization** [@sunstein2000deliberative, p. 74].
:::

Sunstein explains that the definition has two layers [@sunstein2000deliberative, p. 74, n. 10]. When a group decision is required, the decision is more extreme in that direction than the median of the judgments before discussion. When everyone is asked anonymously after discussion, the individual judgments also move in the same direction. He calls the first a **choice shift**, and keeps the name group polarization for the second, the movement of private judgments. Ordinarily the two accompany one another [@sunstein2000deliberative, p. 87]. The term is easily misunderstood. It does not mean that members split into two poles, nor does it refer to growing differences between groups. It is a movement within one group: members' differences from one another shrink, and they move together toward a more extreme point [@sunstein2000deliberative, p. 85]. Members who split into several groups that no longer interact are the split of @sec-si-bounded, which is something else. Extreme here is relative to the scale used, and need not mean that the position itself is unreasonable [@sunstein2000deliberative, p. 86, n. 62]. The way of measuring follows from this. Each person states a position privately once before and once after discussion. One then checks whether the second minus the first points the way the group originally leaned. When there is a group decision, one also checks whether it is more extreme than the mean or the median before discussion.

**The classic findings.** According to Sunstein's account, group polarization was first found in experiments on risk-taking [@sunstein2000deliberative, pp. 86–88]. Male graduate students of industrial management answered a set of questions involving risk, and in 12 of the 13 groups the group decision was riskier than before discussion. Individuals' private opinions also moved toward risk; this was called the **risky shift**. Later it was found that some questions reliably produce a **cautious shift**, for example whether to marry, or whether to board a plane despite severe abdominal pain. The direction of the shift seemed to turn on which side of the scale the predeliberation tendency lay, and its size on how extreme that tendency was. The phenomenon has been observed in the United States, England, and France, on questions about economic aid, architecture, political figures, and race, and also on questions of obscure fact.

**Two explanations.** Sunstein says that there are two main explanations, both extensively investigated and supported [@sunstein2000deliberative, p. 88].

The first is **social comparison**. People want other group members to perceive them favorably, and they also want to perceive themselves favorably. What position counts as desirable cannot be known until the positions of others are revealed; once they are known, people adjust their own. The evidence for it: mere exposure to the positions of others, without discussion, also produces a substantial risky shift, about half as large as the one discussion produces [@sunstein2000deliberative, pp. 88–89]. Sunstein also points out that this result does not confirm the social comparison explanation, since the positions of others may themselves be a signal of information [@sunstein2000deliberative, p. 89, n. 77].

The second is the explanation by **persuasive arguments**. A person's position partly depends on which arguments presented in the group seem convincing. A group already inclined toward one side has more arguments in its pool that favor that side, and discussion moves people further in their original direction [@sunstein2000deliberative, pp. 89–90]. The evidence for it: when someone offers new arguments opposite to the original tendency, the group undergoes **depolarization** and moves toward the middle. On familiar issues, where everyone has long heard the arguments on all sides, the group hardly moves [@sunstein2000deliberative, pp. 92–93]. There is also evidence the other way: an experiment on giving up money for the sake of fairness supports social comparison and not the explanation by arguments [@sunstein2000deliberative, p. 90, n. 79].

Sunstein also lists several qualifications. When members see one another as belonging to the same group, the shift is larger; when they do not, it is smaller and sometimes disappears [@sunstein2000deliberative, p. 90]. When members are linked by affective ties, dissent is significantly less frequent [@sunstein2000deliberative, p. 91]. When members' positions are not fixed, a group made of two equally large factions at opposite ends tends to depolarize [@sunstein2000deliberative, p. 90]. When each faction's members have fixed positions and know that they and the other side belong to identifiable groups, such depolarization is less likely, and weaker when it occurs [@sunstein2000deliberative, p. 94].

The movement here is different from the information cascades of @sec-si-cascade. People in a cascade act in turn and see only the choices of those before them, and the choices of those who come later no longer reflect their own signals. Group polarization occurs after members have exchanged positions and arguments, and the whole group moves together.

**Like-minded groups: a deliberation experiment.** Schkade, Sunstein, and Hastie ran an experiment in Colorado [@schkade2007happened, pp. 918–920]. The subjects were 63 adults eligible to vote, recruited by random telephone dialing; each took part in a two-hour session and received 100 dollars. Half came from Boulder County, which gave 67% of its votes to the Democratic candidate in the 2004 presidential election. The other half came from the city of Colorado Springs in El Paso County, which gave 67% of its votes to the Republican candidate. The researchers screened subjects for their general political leaning but not for their views on the particular issues. Each site formed 5 groups of 5 to 7 people each. Each person first rated three statements privately and anonymously, from 1 (disagree very strongly) to 10 (agree very strongly). The three statements concerned signing an international agreement to reduce greenhouse gases, affirmative action, and civil unions for same-sex couples. Each issue was then discussed for 15 minutes, with the group trying to reach a unanimous conclusion, and at the end each person rated the statements privately once more.

@fig-ds-deliberation shows that at both sites the mean ratings on all three issues moved toward the end each site already leaned to. Now take the results group by group and issue by issue: 10 groups each discussed 3 issues. Of these 30 discussions, 26 (87%) moved the members' mean position toward the group's political leaning, liberal in Boulder and conservative in Colorado Springs [@schkade2007happened, p. 922]. The authors call this **ideological amplification** and regard it as a form of group polarization [@schkade2007happened, pp. 926–927]. The groups at the two sites polarized toward opposite ends, so the difference between the two sites' mean positions widened from 4.59 to 6.24 [@schkade2007happened, pp. 922–923]. Disagreement within the groups shrank: 29 of the 30 discussions lowered the standard deviation within the group, and its median fell from 1.17 to 0.69 [@schkade2007happened, p. 923]. A unanimous conclusion was reached in 25 discussions, and 19 of these conclusions were more extreme than the members' mean position before discussion [@schkade2007happened, p. 924].

```{figure}
//| figure: ds-deliberation
//| label: fig-ds-deliberation
//| fig-cap: "The mean private ratings on each issue before and after discussion in the Colorado deliberation experiment; 1 means \"disagree very strongly\", and 10 \"agree very strongly\". A hollow dot or square is the mean before discussion, and the arrow points to the mean after; the solid line is the mean over all members of the five Boulder groups, and the dashed line that of Colorado Springs. The vertical dashed line is the midpoint of the scale. The figure shows only means and does not draw the spread within groups. The data are from Table 2 of Schkade, Sunstein, and Hastie [@schkade2007happened, p. 921]. You can switch to the mean of each site over the three issues."
```

The authors state what the experiment did not do: the safeguards that advocates of deliberation propose, such as balanced materials, were all absent [@schkade2007happened, pp. 918, 935]. The conservative groups moved more, but the authors think this may be only because the liberals already started high on two issues and had little room to move [@schkade2007happened, p. 922]. Their conclusion is a limited one. It concerns political issues, and deliberating groups without an external moderator or independent arguments from outside. The likely result there is the amplification of preexisting views, especially when the groups are asked to reach a group decision [@schkade2007happened, pp. 935–936]. Polarization in itself is not error. When a group leans toward the right answer, polarization may take it straight to the right answer; when it leans toward a wrong one, the error is amplified [@schkade2007happened, p. 936].

Sunstein holds that groups whose members disagree also polarize, so long as there is a determinate tendency before discussion, though like-minded groups move more [@sunstein2000deliberative, p. 94]. Other views on this point are in @sec-ds-limits.

## Groupthink: famous, with weak evidence {#sec-ds-groupthink}

The word **groupthink** became popular through Janis's case studies of the Bay of Pigs invasion and other decisions [@janis1982groupthink; @bang2017making, §5.1]. Bang and Frith point out that the word is used in many different senses. The common theme is that members become less independent, and the whole group behaves like a supersized individual; in statistical terms, individual errors are no longer independent [@bang2017making, §5.1]. They attribute this correlation to two causes. Either the members are too similar to begin with, with similar experience and similar evidence; or they are initially different but adapt to one another through interaction. The second cause is the social influence that @sec-influence discussed.

In 1998, one issue of *Organizational Behavior and Human Decision Processes* carried several articles reviewing 25 years of this hypothesis, and the abstracts of four of them judge it differently. Esser reviewed historical case analyses and laboratory tests. He considers that this research has had considerable heuristic value and that the empirical literature is "small, but growing". Most of the theoretical ideas it stimulated have yet to be tested [@esser1998alive, abstract]. Fuller and Aldag state that they adopt the role of devil's advocate. They hold that there has been remarkably little empirical support for groupthink, yet it is presented as fact in journal articles and textbooks [@fuller1998organizational, abstract]. Starting from the growing body of research that has failed to substantiate the model, Whyte proposes a recasting with collective efficacy at its center [@whyte1998recasting, abstract]. Kramer reexamined the two decisions on which Janis originally relied, the Bay of Pigs and the escalation of the Vietnam War. He considers that much of the newly available archival material, oral histories, and memoirs does not support Janis's characterization. The new evidence suggests that the striving to maintain group cohesiveness mattered less than Janis said. The decisions were more heavily influenced by how Presidents Kennedy and Johnson construed the political consequences of their options [@kramer1998revisiting, abstract].

None of the four abstracts says that groupthink has solid empirical support. This book therefore does not treat it as an established mechanism. For how discussion pushes a group to one side, the experiments of the two preceding sections and of the next give more direct evidence.

## The role of dissent {#sec-ds-dissent}

In this chapter, **dissent** means that members lean in different directions before discussion, or that someone opposes the majority view during discussion.

Schulz-Hardt et al. tested the effect of dissent on hidden profiles directly; what follows rests on the abstract. In their study, 135 three-person groups chose one of 4 applicants, with the information distributed as a hidden profile. Groups whose three members all favored the same worse alternative before discussion hardly ever solved the hidden profile. Groups whose members leaned differently before discussion solved it at a significantly higher rate, even if none of them initially favored the correct alternative. When someone initially favored the correct alternative, the rate was higher still. The magnitude of dissent, that is, whether only one member dissented or all three differed, had no effect. The benefit of dissent worked mainly through more intense discussion, and partly through less discussion bias [@schulzhardt2006group, abstract]. So dissent is useful even when it comes from people who are also wrong; when the dissenter is right, its effect is larger. The abstract says only that the rates were higher, and does not give the solution rates. By this experiment's classification, the three members of @tbl-ds-profile form a group without dissent.

A minority can also change the majority's views, though not necessarily in a way that shows face to face. Wood et al. conducted a meta-analysis of 97 **minority influence** experiments. According to the abstract, minority influence was most marked on measures that were private from the minority and indirectly related to the content of the appeal. It was weaker on direct private measures and on public measures. The authors' explanation is that, under normative pressure, that is, not wanting to stand out, those being persuaded avoided aligning themselves outwardly with a deviant source. Minorities perceived as especially consistent were especially influential [@wood1994minority, abstract]. On this view, looking only at the positions stated openly at a meeting may underestimate the effect of dissent (the book's inference).

Genuine dissent cannot be found whenever it is wanted, so some assign dissent. They ask some members to act as **devil's advocates**, always taking the side opposite the current majority view. Or they ask each person to defend an assigned position regardless of what she thinks. The review of Bang and Frith says that assigned advocacy often has less influence on listeners than genuine advocacy. The reason may be that people argue with less confidence for a position assigned to them [@bang2017making, §8.2.3; @schulzhardt2002productive]. Greitemeyer et al. compared an advocacy procedure with free discussion. The abstract says that groups under the advocacy procedure discussed both more shared and more unshared information, and that with growing experience they mentioned more and more unshared information. But the quality of these groups' decisions did not improve significantly with experience [@greitemeyer2006information, abstract].

## Remedies {#sec-ds-remedies}

@tbl-ds-remedies lists several frequently recommended remedies. Each row states which mechanism the remedy targets and what kind of evidence there is: controlled experiments, meta-analyses, reviews, practitioners' proposals or reports, or none found. That a remedy is often recommended does not mean that its evidence is strong, and the table does not count popularity as evidence. Entries marked "abstract" rest only on a paper's abstract.

::: {.table #tbl-ds-remedies title="Remedies, the mechanisms they target, and the evidence"}
| Remedy | Mechanism targeted | Kind and strength of evidence |
|---|---|---|
| Members judge separately before discussion, without consulting one another, and the judgments are then combined | Mutual influence makes individual judgments correlated (@sec-influence) | Review: once members adapt to one another, their errors are correlated and the benefit of pooling shrinks [@bang2017making, §5.1]; for experiments on estimation tasks, see @sec-si-experiments; without an exchange of information, a hidden profile cannot be solved (@tbl-ds-profile); in forecasting tournaments, forecasters who worked in teams and communicated made individual forecasts that were, on the contrary, more accurate than those of forecasters working alone (@sec-mc-forecasters) |
| Framing the task as solving rather than as judging | Discussion concentrates on shared information | One experiment (abstract, @sec-ds-why) [@stasser1992discovery]; meta-analysis (correlational, 5 effects, from studies that compared solving and judging tasks within the same study): the more demonstrable the task's answer, the more information is shared, corrected correlation 0.45 [@mesmer2009information, pp. 539, 540, 542] |
| Not announcing individual leanings before discussion, and the chair not stating a view first | Knowing others' leanings, members pay less attention to the information exchanged; whoever states a view first has disproportionate influence (@sec-si-cascade) | This book found no experiment that directly tests whether the chair should withhold her view. The closest are four experiments (abstract). In the first three, subjects who were not told the others' leanings solved the hidden profile more often than subjects who received bogus leanings made up by the experimenters; in the third, this held even when another member favored the correct alternative. The fourth replicated this result in face-to-face three-person groups [@mojzisch2010knowing] |
| Structured discussion: requiring that information be shared, and discussing all of it before deciding | Incomplete pooling of information | Meta-analysis (correlational, 13 effects): groups with more structured discussion share more information, corrected correlation 0.41 [@mesmer2009information, pp. 539–540] |
| Keeping genuine dissent that exists before discussion | Too little discussion, bias toward shared information | One experiment (abstract, @sec-ds-dissent) [@schulzhardt2006group] |
| Assigned dissent: devil's advocates, or defense of assigned positions | Information search biased toward existing leanings | One experiment (abstract): more information discussed, decision quality not significantly improved with experience [@greitemeyer2006information]; review: less influential than genuine dissent [@bang2017making, §8.2.3] |
| The Delphi method: anonymous answers in rounds, with controlled feedback between rounds | Face-to-face confrontation | A review says that it outperforms unconstrained discussion on a variety of tasks [@bang2017making, §8.2.4]. This claim rests on a count of a few studies, plus one laboratory experiment; see @sec-mc-delphi |
| Premortem: assume that the plan has already failed, and have each person think up reasons why it failed | People with reservations are reluctant to state them | A practitioner's proposal (based on the first paragraph of the text) [@klein2007performing]; one team's report on its own practice, without a control [@bettin2022identifying, pp. 1515–1516] |
| Decision hygiene: judge dimensions separately and combine them only at the end; keep sources of information as independent of one another as possible | Noise in judgment, redundant information | The proposer's own account: much of it is speculative, untested by research, and supported only indirectly [@kahneman2022try, p. 25] |
:::

The first row of the table and the rows after it address different things. Judging separately first guards against members influencing one another. In a hidden profile, however, each member's judgment already leans toward the worse alternative, and pooling these judgments only repeats the same error. By definition, a hidden profile can be solved only by pooling the members' own information and considering it together [@schulzhardt2006group, abstract].

The last three rows of the table need explanation. The Delphi method comes from Project DELPHI, the RAND Corporation's study of the use of expert opinion [@dalkey1963experimental, p. 1]; it combines judgments without relying on discussion.

The premortem was proposed by Klein in the *Harvard Business Review* [@klein2007performing]. What follows rests on the opening of the summary and on the first paragraph of the text. According to that paragraph, many people are reluctant to state their reservations during the planning phase. Making it safe for dissenters who know the undertaking and are worried about its weaknesses to speak up can improve a project's chances of success [@klein2007performing, para. 1]. This is a practitioner's proposal. Bettin et al. report the practice of a six-person design team. They describe the premortem as an evaluation technique in which team members critique the current plan under the assumption that the project has failed [@bettin2022identifying, p. 1515]. The session was facilitated by someone outside the team and was run twice in a row. Each time, the members first spent two minutes individually thinking up reasons why the system failed. They then stated the reasons in turn and grouped them, and then each thought of solutions [@bettin2022identifying, pp. 1515–1516]. They consider that the method helped them recognize previously unanticipated risks and also improved the team's communication [@bettin2022identifying, p. 1514]. This is a team's report on its own practice; the facilitator is also one of the authors, and there is no control group.

Decision hygiene is a set of procedures proposed by Kahneman and his coauthors, which they hope will reduce **noise** in judgment [@kahneman2021noise; @kahneman2022try, p. 25]. In an interview, the interviewer paraphrased their definition of noise as unwanted variability in judgments that should be identical. An example is different judges handing down very different sentences for the same crime [@kahneman2022try, p. 24]. Kahneman said in this interview that a fair amount of decision hygiene is speculative, has not been tested through research, and is backed up only indirectly [@kahneman2022try, p. 25]. The example with evidence that he gave is the structured interview. The problem is first broken up into dimensions, separate judgments are made on each dimension, and an overall evaluation is made only at the end. It does better than the unstructured interview, although neither predicts job performance well [@kahneman2022try, p. 25]. He said that the deepest principle of decision hygiene is independence: items of information should be as independent of one another as possible. One wants witnesses who do not talk to each other, preferably ones who saw the same event from different perspectives, and information that is not all redundant [@kahneman2022try, p. 26].

::: {.case title="Three maintainers choose a snapshot format"}
The numbers below are constructed for teaching. Moot's next release is to adopt one of three snapshot formats, A, B, and C, and the three maintainers responsible for storage, replication, and the client meet to decide. Suppose their information is exactly that of @tbl-ds-profile: the design notes and benchmark reports that all three have read favor A. From her own module and the user reports she has handled, each also knows a few things the others do not. Taken together these make B best.

First, the meeting is run the usual way: the chair first asks each member for her leaning, all three say A, and then they discuss. Suppose each member mentions each item with probability 0.3. By the calculation of @sec-ds-why, the mentioned information puts B ahead with probability 0.31, A with 0.30, and C with 0.09. The remaining 0.30 is ties; ties that include A make up 0.25. All three opened by saying A, so if every tie that includes A goes to A, the probability that this meeting chooses B is at most 0.36.

Now the meeting is run another way. Before the meeting, each member writes every item she knows into one shared list, and no one, the chair included, states a leaning until the list has been read. Suppose more items get written down than would be recalled and stated at a meeting, each with probability 0.9; the probability that the list puts B ahead is then 0.99. Two things have changed here. First, unshared information is more likely to reach the table. This is close to the condition in Experiment 1 of Lightle et al. in which subjects could bring their materials into the discussion (@sec-ds-hidden). Second, members do not know one another's leanings when discussion begins. This has experimental support (the third row of @tbl-ds-remedies). The list does not guarantee that the three will weigh B's items fairly: those who already lean toward A may discount them according to their leaning (preference-consistent evaluation in @sec-ds-why).
:::

## Limits: groups in the laboratory {#sec-ds-limits}

Most of the evidence in this chapter comes from the laboratory. The groups are assembled for the occasion, mostly from students; they discuss for a few minutes to half an hour, and their tasks have a designed correct answer. Several points call for care when the results are carried over to teams that work together for a long time.

**Hidden profiles are constructed.** The experiments arrange the shared information so that it points to the worse alternative. Lightle et al. point out that information that is not fully shared is not always harmful, but it often will be when a hidden profile is present [@lightle2009information, pp. 2–3]. This book found no measurement of how often shared information misleads in real teams. Reimer et al. also point out that the groups they analyzed all met to make decisions; meetings whose main purpose is to exchange information may pool more unshared information [@reimer2010decision, p. 135].

**Discussion is not always worse.** Mercier and Sperber propose that the function of reasoning is argumentative, and they reinterpret existing evidence from psychology in support of this hypothesis [@mercier2011why, p. 57]. They say that the results of group studies vary widely across kinds of tasks, but are unambiguous on logical tasks and other tasks with demonstrable answers. The dominant scheme is "truth wins": as soon as one member has understood the problem, she can convince the whole group [@mercier2011why, p. 62]. Their example is the Wason selection task: individuals usually get about 10% correct, while in some experiments groups reached 80% [@mercier2011why, pp. 62–63]. This points the same way as Stasser and Stewart's distinction between solving and judging (the book's inference). The summary of Schkade et al. is less optimistic. On questions with a right answer, deliberating groups do about as well as or slightly better than their average member, but not as well as their best members. The exception is problems whose answer is obvious once announced [@schkade2007happened, pp. 936–937].

**Whether polarization occurs only when members agree.** Mercier and Sperber explain polarization with their theory. When everyone agrees with a view, each can find arguments for it, and these arguments are not critically examined; they also give others more reasons to hold the view. Their theory predicts that the group's original view is strengthened as a result [@mercier2011why, pp. 62–63]. But they hold that this result is specific to artificial contexts in which people debate even though they tend to agree; when members disagree, discussion often leads to depolarization [@mercier2011why, p. 63]. They say that this runs against Sunstein's law of group polarization [@sunstein2002law]. Sunstein holds that groups whose members disagree polarize as well, which also differs from their view (@sec-ds-polarization; the book's comparison).

**Polarization is relative to a scale.** It concerns the direction of movement on a specified question and a specified scale. Whether one asks "Do you approve of quotas?" or "Do you believe in remedial steps for traditionally disadvantaged groups?" can matter a great deal [@sunstein2000deliberative, p. 86, n. 62]. Whether polarization carries a group toward the right answer or the wrong one depends on which way the group leaned to begin with (@sec-ds-polarization).

**What this chapter does not discuss.** Ways of combining judgments that do not rely on discussion, such as the Delphi method and prediction markets, are in @sec-mechanisms; conformity and information cascades are in @sec-influence.

::: {.frontier}
**Settled.**

- In discussion, shared information is mentioned more often than unshared information; decades of experiments and two meta-analyses show this (@sec-ds-hidden, @sec-ds-why).
- Sampling alone produces this bias; the bias actually observed is smaller than the sampling model predicts (@eq-ds-sampling, @sec-ds-why).
- After like-minded people discuss, their private positions move toward the end they already leaned to; this has been observed both for risky decisions and on political issues (@sec-ds-polarization).

**Disputed.**

- Whether groupthink describes a mechanism that really exists (@sec-ds-groupthink).
- Whether polarization occurs only in groups whose members already agree (@sec-ds-limits).
- Whether assigned dissent can substitute for genuine dissent (@sec-ds-dissent).
- Whether hidden profiles go unsolved mainly because information is not stated, or because, once stated, it is evaluated by leaning and misremembered (@sec-ds-why).

**Unknown.**

- How many decisions in real organizations face a hidden profile (@sec-ds-limits).
- This book found no controlled study that compares the premortem or decision hygiene with other practices (@sec-ds-remedies).
:::

## Further reading {#sec-ds-reading .unnumbered}

- @lightle2009information uses experiments and an idealized model to break the failure of hidden profiles into several parts that can be estimated.
- @reimer2010decision takes the sampling model as a baseline and compares it, one by one, with the observations of 45 effects.
- @sunstein2000deliberative summarizes the classic findings on group polarization and the two explanations, and discusses what it means for deliberative democracy.
- @schkade2007happened is a polarization experiment with a simple design and complete numbers.
- @bang2017making reviews group decision making from both the statistical and the psychological side, and gives recommendations.

## Exercises {#sec-ds-exercises .unnumbered}

::: {.exercise #exr-ds-five title="A group of five"}
In a group of five, each member mentions each item with probability 0.3. Find the probabilities that an item held by only one member, by two members, and by all members is mentioned at least once, and the difference between all and one.

::: solution
By @eq-ds-sampling, one holder gives $1 - 0.7 = 0.30$, two holders give $1 - 0.7^2 = 0.51$, and five holders give $1 - 0.7^5 = 1 - 0.16807 \approx 0.832$. The difference between all and one is about $0.832 - 0.300 = 0.532$, larger than the difference for a three-person group ($0.657 - 0.300$ in @tbl-ds-sampling).
:::
:::

::: {.exercise #exr-ds-peak title="Where the advantage is largest"}
Let the group have $n \ge 2$ members. (1) Take the probability that an item all members hold is mentioned, and divide it by the same probability for an item one member holds. Show that this ratio tends to $n$ as $r \to 0$ and to 1 as $r \to 1$. (2) Find the $r$ that maximizes their difference $D(r) = 1 - (1-r)^n - r$, and compute its value for $n = 3$.

::: solution
(1) The ratio is $\bigl(1 - (1-r)^n\bigr)/r$. Expanding $(1-r)^n = 1 - nr + O(r^2)$, the ratio equals $n + O(r)$ and tends to $n$. At $r = 1$ the numerator and the denominator are both 1, and the ratio is 1.

(2) $D'(r) = n(1-r)^{n-1} - 1$ decreases monotonically on $(0,1)$, from $n - 1 > 0$ to $-1$, so it has exactly one zero, which is the point of the maximum: $(1-r)^{n-1} = 1/n$, that is, $r^* = 1 - n^{-1/(n-1)}$. For $n = 3$, $r^* = 1 - 1/\sqrt{3} \approx 0.423$, and $D(r^*) = 1 - 3^{-3/2} - r^* \approx 0.385$.
:::
:::

::: {.exercise #exr-ds-absent title="One member missing"}
In @tbl-ds-profile, suppose that Z does not come to the meeting, so that no one there knows Z's own items. (1) When X and Y both state their own items, what are the totals the group knows, and which alternative leads? (2) And when only X states hers? (3) Without a meeting, if the three judge separately and then vote, what is the result?

::: solution
(1) The shared information plus the 4 items each of X and Y: A has $3 - 2 = 1$, B has $-1 + 4 = 3$, C has $1 - 2 + 2 = 1$, and B leads. (2) The shared information plus X's 4 items, the same as what each member sees: A has 2, B has 1, C has 0, and A leads. (3) Each member sees A in the lead, and A wins three to zero.
:::
:::
