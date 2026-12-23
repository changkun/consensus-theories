---
status: done
synopsis: "Fully rational people who act in turn may all follow a wrong start. A group that keeps averaging one another's numbers usually settles at an average of the initial opinions, weighted by influence. Under conditions such as independent and unbiased opinions, it tends to the truth as the group grows if and only if the largest influence shrinks to zero."
brief:
  question:
    - "Once people see one another's judgments, is a group more likely to find the right answer, or more likely to go wrong together?"
  ideas:
    - "People act in turn and see only earlier choices. Once one side leads by two, later people, if rational, stop using their own information. A wrong run does not correct itself, but one piece of public news can break it (@sec-si-cascade)."
    - "If everyone keeps replacing their number by an average of the numbers they hear, the group usually settles at one number: an average of the initial opinions, weighted by influence (@sec-si-degroot)."
    - "Under conditions such as independent and unbiased initial opinions, this number tends to the true value as the group grows if and only if even the largest influence shrinks to zero (@sec-si-wise)."
    - "When people average only with those of similar opinion, the group may break into groups that no longer interact. In simulations, the smaller the gap people accept, the more groups remain, by and large (@sec-si-bounded)."
  evidence:
    - "**Theorem:** Each person's information is right 70% of the time, and the line is long. The later people all go wrong with probability about one quarter if the undecided toss a coin, and about one sixth if they follow their own information (@sec-si-cascade)."
    - "**Theorem:** Golub and Jackson prove the statement about influence above. Its conditions also include bounded opinions, and initial errors that do not shrink to zero for anyone (@sec-si-wise)."
    - "**Experiment:** Does a group become more accurate after seeing others' estimates? The experiments of Lorenz et al. and of Becker et al. reach different conclusions (@sec-si-experiments)."
  open:
    - "**Disputed:** The two sets of experiments differ in scale, form of comparison, task, presentation, measures, and pay; which of these differences produces the different conclusions is unsettled (@sec-si-experiments)."
    - "**Limit:** In this chapter's models people exchange only conclusions or numbers, not reasons (@sec-si-limits)."
sources: ["Asch 1955", "Asch 1956", "Franzen, Mader 2023", "Bikhchandani, Hirshleifer, Welch 1992", "Banerjee 1992", "Bikhchandani, Hirshleifer, Tamuz, Welch 2024", "DeGroot 1974", "Kemeny, Snell 1960", "Golub, Jackson 2010", "Hegselmann, Krause 2002", "Castellano, Fortunato, Loreto 2009", "Lorenz et al. 2011", "Becker, Brackbill, Centola 2017", "Olfati-Saber, Fax, Murray 2007", "Boyd et al. 2006"]
---
# Conformity, cascades, and networks: when social influence helps in finding the truth {#sec-influence}

Five maintainers review a patch in one discussion thread. The first two say it can be merged. The third has found a problem herself, but she has already read what the others wrote: should she trust herself, or them? Moot is this book's fictional distributed key-value store (@sec-prologue-case), and this is how its maintainers work. It is the same when they estimate how many days a data migration will take: each of them sees the others' numbers and then revises her own. @sec-jury assumed something else: five reviewers judge separately and do not see one another's conclusions. The jury theorem requires the events of each person's being right or wrong to be independent (@sec-jt-independence). Not consulting one another does not guarantee this, and the shared evidence of @sec-jt-correlation is enough to break it. @sec-judgment asked whether the majority is logically consistent; this chapter returns to a single yes-or-no question. Is a group whose members see one another's judgments more likely to be right than a group whose members judge separately, or more likely to be wrong?

The chapter answers in four steps. The first is Asch's experiments: how one person answers when facing a unanimous majority in person. The second is what happens when a group of fully rational people act in turn. The third is DeGroot's repeated averaging, in which a group repeatedly takes one another's numbers into account. It raises two questions. Is the final number close to the true value? Does the group split when people listen only to opinions close to their own? The fourth step sets side by side two sets of experiments that tested the same question and reached different conclusions. The three models give different answers too, depending on what people see, in what order they see it, and whom they listen to.

## Conformity experiments {#sec-si-asch}

The most direct social influence comes from a unanimous majority met face to face. In the 1950s Asch ran a series of experiments with a task of judging the lengths of lines [@asch1955opinions; @asch1956studies]. The design and numbers below follow Franzen and Mader's account of the 1955 article [@franzen2023power, §2]. In the laboratory were 6 to 8 confederates, instructed beforehand to give wrong answers, and one naive real subject. The task was to pick, out of three lines, the one as long as a standard line. Everyone gave their answer aloud, and the real subject answered after the next-to-last confederate. In the critical trials, in which the confederates all gave the same wrong answer, the mean error rate of the 123 real subjects was 36.8%. Franzen and Mader also cite a meta-analysis: 44 strict replications, with an average error rate of 25%, whose subjects were mostly male university students in the US.

Franzen and Mader repeated the experiment at the University of Bern in 2021 [@franzen2023power, §3, §4]. They recruited 210 people on campus; after 8 were excluded, 202 valid cases remained. Each group had 5 confederates and 1 real subject, who sat in seat 5 of 6, and everyone called out their answer in seat order. Of the 10 judgments, the confederates gave the correct answer in the 1st, 2nd, 4th, and 8th, and the same wrong answer in the other 6. When the confederates answered correctly, almost no real subject answered wrongly. Over the 6 critical trials, the group without extra pay had a mean error rate of 33%. In the other group, each correct answer earned an extra 1 Swiss franc, and the error rate fell to 25% (the two groups had 99 and 103 people). This difference of 8 percentage points was significant in only 2 of the 6 critical trials. Counted as wrong answers per person, the mean fell from 1.97 to 1.47, a significant difference (p = 0.03 in a two-sided test). Then came 5 political questions. The proportion of real subjects answering "yes" differed on average by 38 percentage points between two cases: all confederates answering "yes", and all answering "no". The authors list several limitations. The subjects were all students and strangers to one another, the pay was small, and the political questions used were fairly moderate and general [@franzen2023power, §5].

What such experiments measure is **conformity**: facing a unanimous majority, an individual's answers move toward the majority. On a task whose answers are mostly obvious, about a third of the answers in the critical trials followed the wrong majority. What is reported here is only the error rate of answers given in public. That alone cannot tell whether the subjects changed their view or only went along in what they said. Nor, when the answer is obvious, is following the majority easily explained as a way of reaching a more accurate judgment (both points are the book's inference). The next section turns to another situation: people follow others precisely because others' choices carry information they themselves lack, and doing so is entirely rational.

## Information cascades {#sec-si-cascade}

When Moot's maintainers decide whether to merge a patch, they often state their positions in turn in the discussion thread, writing only for or against. Those who speak later can see the earlier conclusions. If everyone is fully rational and wants only to choose correctly, what use are the earlier conclusions to her, and what harm can they do?

Bikhchandani, Hirshleifer, and Welch answer this question with a very simple model [@bikhchandani1992theory, §II.A]. A line of people decide in turn whether to **adopt** or **reject** something. The gain $V$ from adopting is 1 or 0, each with prior probability one half. The cost of adopting is 1/2, so adopting is right when $V = 1$, and rejecting is right when $V = 0$. Each person privately receives a signal, H or L, called a **private signal**. When $V = 1$ the signal is H with probability $q$, and when $V = 0$ it is L with the same probability $q$, where $q > 1/2$. Given $V$, people's signals are independent. Everyone sees the actions of all those ahead of her but not their signals; the order of the line is fixed and known to all. The paper writes the accuracy of the signal as $p$, and this book writes $q$. The $p$ of @sec-jury is the probability that a person judges correctly. Here, someone who has seen others' actions chooses correctly with a probability that is no longer the accuracy of her signal.

The probability that $V = 1$, computed only from the actions of those ahead, is called the **social belief**; any outside observer can compute it [@bikhchandani2024information, §2.1].

::: {.algorithm #alg-si-cascade title="Sequential decisions (binary signal model)"}
When it is person $i$'s turn:

1. From the actions of the $i - 1$ people ahead of her, she computes the social belief by Bayes' rule.
2. She adds her private signal and computes the posterior probability that $V = 1$.
3. If the posterior is above 1/2 she adopts, and if it is below 1/2 she rejects. If it is exactly 1/2 she is indifferent, and she decides by tossing a fair coin.
:::

The coin of step 3 is the paper's convention [@bikhchandani1992theory, §II.A]. Banerjee analyzed sequential decisions in the same period. The paper's abstract reports that the decision rules of optimizing individuals will be characterized by herd behavior: people do what others are doing rather than using their own information. The resulting equilibrium is inefficient [@banerjee1992simple].

::: {.definition #def-si-cascade title="Information cascade"}
A person is in an **information cascade** if it is optimal for her to choose an action that does not depend on her private signal. Whether her signal is H or L, she adopts (an up cascade), or in both cases she rejects (a down cascade) [@bikhchandani2024information, Definition 1].
:::

::: {.example .trace #ex-si-cascade title="Five people, three signals pointing to the right answer"}
| Person | What happens | Signal | Social belief | Her posterior | Action |
|---|---|---|---|---|---|
| 1 | Only her own signal, which her action reveals | H | 0.500 | 0.700 | adopt |
| 2 | Two H's add up; with L she would toss a coin | H | 0.700 | 0.845 | adopt |
| 3 | The social belief outweighs one L; a cascade starts | L | 0.753 | 0.567 | adopt (cascade) |
| 4 | Actions no longer reveal signals; the social belief stays put | L | 0.753 | 0.567 | adopt (cascade) |
| 5 | As above | L | 0.753 | 0.567 | adopt (cascade) |
:::

In the example $q = 0.7$ and $V = 0$, so rejecting is right. The sequence of signals is constructed for teaching, and three of the five signals point to the right answer. Person 1 has only her own signal; H makes her posterior 0.7, and she adopts. She adopts if and only if her signal is H, so an observer reads her signal from her action, and the social belief becomes 0.7. Person 2's signal is also H; her posterior is $0.49 / (0.49 + 0.09) = 0.845$, and she adopts. Had her signal been L, the two signals would have cancelled, her posterior would have been exactly 1/2, and she would have tossed a coin. So an observer who sees her adopt learns only that her signal was H, or L together with the coin:

$$
\begin{aligned}
\Pr(\text{adopt} \mid V = 1) &= q + \tfrac12 (1 - q) = 0.85 , \\
\Pr(\text{adopt} \mid V = 0) &= (1 - q) + \tfrac12 q = 0.65 .
\end{aligned}
$$

The calculation is easiest in odds, the ratio of the probabilities of $V = 1$ and $V = 0$. The odds start at 1, and each new thing learned multiplies them by the ratio of its probabilities under $V = 1$ and under $V = 0$. Person 1's adoption contributes $q/(1-q) = 7/3$. Person 2's adoption contributes the ratio of the two probabilities above, $17/13$. So the odds of the social belief are $\tfrac{7}{3} \times \tfrac{17}{13} = \tfrac{119}{39}$, and the social belief is $119/158 = 0.753$. Person 3's signal is L, which multiplies the odds by $3/7$ and gives $17/13$. Her posterior is $17/30 = 0.567$, still above 1/2, so she adopts; with an H signal she would adopt as well. She has entered an up cascade. Her adoption does not depend on her signal, so an observer can read nothing from it. The social belief stays at 0.753, and persons 4 and 5 are in exactly her position. All five adopt, and all five are wrong. Had the five pooled their signals, two pairs of H and L would have cancelled and one L would have remained, and they would have rejected.

The default state of @fig-si-cascade is this example. Change person 2's signal to L, and she is indifferent. If the coin falls on adopt, the three people after her, all with signal L, still all adopt. If it falls on reject, everyone after her rejects. Four of the five signals are L, and the outcome is decided by person 2's coin.

```{figure}
//| figure: si-cascade
//| label: fig-si-cascade
//| fig-cap: "People acting in turn. Above: each person's signal, the social belief before she acts, her posterior after adding her own signal, and her action; a dashed ring marks those who choose correctly, and a bracket marks those in a cascade. Clicking a person flips her signal; you can also pick her under \"Person\" and press \"Flip this person's signal\". The controls change q, the right choice, the number of people, the rule at a tie, and what the coin shows. A dashed box marks the selected person. Below: the probability of a wrong cascade in a long line as q changes; the solid line is the coin rule, the dashed line the rule of following one's own signal, and the vertical dashed line and the dots mark the current q. The values above are computed by Bayes' rule as in @alg-si-cascade, and those below by @thm-si-wrong and @eq-si-own."
```

In general, let $d$ be the number of earlier adoptions minus the number of earlier rejections. When $d = 0$ the social belief is 1/2, and the next person acts on her own signal. When $d = 1$ the social belief is the same as after person 1's action: a person with signal H adopts, and one with signal L is indifferent. Once $d$ reaches 2, the next person adopts even with L, and a cascade starts; at $d = -2$ a down cascade starts. Actions in a cascade do not change the social belief, so without new information from outside, a cascade that has started never ends. From this the paper computes the probabilities of cascades.

::: {.theorem #thm-si-wrong title="The probability of a wrong cascade (Bikhchandani, Hirshleifer, and Welch)"}
In the model of @alg-si-cascade, suppose that every person's signal has the same accuracy $q$, with $1/2 < q < 1$, and that, given $V$, people's signals are independent. Everyone sees the actions of all those ahead of her but not their signals. A person who is indifferent tosses a fair coin. The model and the order are known to all. Given $V = 1$ and an even $n$, let the first $n$ people act. Then the probabilities that person $n + 1$ is in an up cascade, in no cascade, and in a down cascade are

$$
\begin{aligned}
\text{up cascade:}\ & k_n\, q (1 + q) , \\
\text{no cascade:}\ & (q - q^2)^{n/2} , \\
\text{down cascade:}\ & k_n\, (1 - q)(2 - q) ,
\end{aligned}
$$

where $k_n = \dfrac{1 - (q - q^2)^{n/2}}{2(1 - q + q^2)}$. As $n \to \infty$, the probability of ending in the wrong cascade tends to $\dfrac{(1-q)(2-q)}{2(1 - q + q^2)}$. Given $V = 0$, the two kinds of cascade change places.
:::

::: {.proof}
Group the people in pairs, and look at one pair starting from $d = 0$. The first acts on her signal. If the second's signal is the same as the first's, so is her action. If it is the opposite, she is indifferent, and the coin makes her follow the first with probability 1/2. If the two act alike, $d = \pm 2$ and a cascade starts. If they act differently, $d$ returns to 0, and the social belief returns to 1/2. This is because the second person's rejection has probability ratio $\frac{(1-q)/2}{q/2} = \frac{1-q}{q}$ under $V = 1$ and $V = 0$. It exactly cancels the $\frac{q}{1-q}$ that the first person's adoption brings. The next pair is then in the same position as the first. Given $V = 1$, the probabilities that a pair ends in an up cascade, in a down cascade, and back at 0 are

$$
\begin{aligned}
a_+ &= q \bigl(q + \tfrac12 (1-q)\bigr) = \tfrac12 q (1+q) , \\
a_- &= (1-q) \bigl((1-q) + \tfrac12 q\bigr) = \tfrac12 (1-q)(2-q) , \\
a_0 &= \tfrac12 q (1-q) + \tfrac12 (1-q) q = q - q^2 .
\end{aligned}
$$

When a pair starts from $d = 0$, its outcome depends only on the two signals and the coin of that pair. Given $V$, these are independent of the signals and coins of the earlier pairs. The probability that the first $n/2$ pairs all return to 0 is $a_0^{n/2}$. The probability that an up cascade starts in pair $j + 1$ is $a_0^j a_+$. Summing over $j = 0, \ldots, n/2 - 1$ gives $a_+ (1 - a_0^{n/2}) / (1 - a_0)$, where $1 - a_0 = 1 - q + q^2$. The down cascade is handled in the same way. Since $a_0 \le 1/4$, $a_0^{n/2} \to 0$.
:::

Equation (3) of the paper gives exactly these three probabilities, with the coefficient of the last one written as $(q-2)(q-1)$, which equals $(1-q)(2-q)$ [@bikhchandani1992theory, p. 998]. The paper points out that even for very informative signals the probability of the wrong cascade is "remarkably high". This book ran 10,000 random simulations of the same model ($q = 0.7$, $V = 1$, 20 people each). Of these, 2,471 ended in a down cascade, and every run had entered a cascade within its 20 people. The simulation is only a check; the theorem gives 0.247. Compare @ex-jt-three and @thm-jt-condorcet: when equally accurate people vote independently, the probability that the majority is right tends to 1 as their number grows. Here, however long the line, there is a chance of about one quarter that everyone after the start of the cascade chooses wrongly.

The proof uses the following:

- Every person has the same accuracy. Then the second person of a pair is exactly indifferent when her signal is the opposite of the first's, and the analysis of one pair can be reused. For what happens when accuracies differ, see Result 1 below.
- An indifferent person tosses a coin. This supplies the 1/2 in $a_+$, $a_-$, and $a_0$; below it is replaced.
- Actions are seen, signals are not. The paper compares the case in which people can see their predecessors' signals. There, a long enough series of opposing signals eventually causes people's behavior to switch; when only actions are seen, a cascade once started is never reversed [@bikhchandani1992theory, p. 999].
- Signals are independent given $V$; only then can the odds be multiplied factor by factor.
- Everyone knows the model, the order, and $q$; only then is the social belief one number that everyone can compute.

The 2024 survey (by the paper's three authors and Tamuz) instead has an indifferent person follow her own signal [@bikhchandani2024information, §2.1]. It says that the qualitative properties of the model are robust to this change of rule [@bikhchandani2024information, n. 5]. Then $a_+ = q^2$, $a_- = (1-q)^2$, and $a_0 = 2q(1-q)$, and the limit of the probability of the wrong cascade becomes

$$
\frac{(1-q)^2}{q^2 + (1-q)^2} ,
$$ {#eq-si-own}

which adds up to 1 with the probability of a correct cascade, $q^2 / \bigl(q^2 + (1-q)^2\bigr)$, that footnote 9 of the survey gives [@bikhchandani2024information, n. 9]. @tbl-si-limits sets the two rules side by side: with the own-signal rule wrong cascades are somewhat rarer, but at $q = 0.7$ their probability is still 0.155. @exr-si-own derives @eq-si-own.

The proof uses no sanctions on deviants, no positive payoff from doing what others do, and no preference for conformity. The paper opens by listing four mechanisms that explain why people's behavior converges, and the first three are exactly these [@bikhchandani1992theory, §I]. People in a cascade follow their predecessors only because their predecessors' actions carry information.

::: {.table #tbl-si-limits title="The probability of ending in a wrong cascade in a long line"}
| Signal accuracy $q$ | 0.6 | 0.7 | 0.8 | 0.9 |
|---|---|---|---|---|
| Coin (1992) | 0.368 | 0.247 | 0.143 | 0.060 |
| Own signal (2024) | 0.308 | 0.155 | 0.059 | 0.012 |
:::

### The fragility of cascades

However many people a cascade holds, the social belief stays where it was when the cascade started: the 300th follower faces the same social belief as the 3rd. The paper therefore calls such conformity "brittle": a little new information can shatter a cascade [@bikhchandani1992theory, §III]. Their Result 3 is about releasing a small amount of public information, a signal less informative than the private signal of a single individual. Even this can shatter a long-lasting cascade [@bikhchandani1992theory, §III.A].

Work it through in @ex-si-cascade. Suppose an L signal with accuracy $q'$ is made public before person 3 acts. If person 3's signal is L, the odds become $\tfrac{17}{13} \cdot \tfrac{1 - q'}{q'}$, which is less than 1 if and only if $q' > 17/30$. In general the threshold is $(1+q)/3$, which at $q = 0.7$ is 0.567, below the 0.7 of a private signal. Suppose $q'$ is above this threshold and does not exceed a ceiling. Then her action again depends on her signal: she adopts with H and rejects with L, and the cascade is broken. The ceiling comes from the case in which her signal is H. The odds are then $\tfrac{119}{39} \cdot \tfrac73 \cdot \tfrac{1-q'}{q'}$, which is less than 1 if and only if $q' > 833/950 \approx 0.877$. Above it, the public L alone makes her reject. A weak signal suffices because person 2's adoption may have come from an L together with the coin. Under the rule of following one's own signal, the adoptions of the first two show that both received H. The public signal then has to be as accurate as a private signal to break the cascade (@exr-si-own). The survey makes this a definition. Suppose a signal with the same distribution as the private signal of a single person is made public once. A cascade is **fragile** if this would, with positive probability, make the next person's action depend on her signal. In the binary model, a cascade once started remains fragile [@bikhchandani2024information, Definition 3].

### Who speaks first

When accuracies differ, the order matters more. The paper's Result 1 has two parts [@bikhchandani1992theory, §II.C]. First, if the person with the most accurate signal decides first, everyone after her follows her. Second, suppose everyone from person 2 on has the same accuracy. Then everyone from person 3 on is better off when person 1's accuracy is slightly lower than theirs rather than slightly higher. When person 1 is slightly more accurate, a single opposite signal of person 2 cannot outweigh her, and a cascade starts with person 2. When she is slightly less accurate, person 2 acts on her own signal, and those after her get one more signal. The paper goes on to consider a person of high accuracy placed later in the line. She is more inclined than those before her to use her own information, and may shatter an earlier cascade. The possibility that a cascade is reversed lets more information be aggregated, and decisions tend to improve as a result. From this the paper suggests that, from a social point of view, it may be desirable to order decision makers from the least to the most accurate. Such an order, though, does not easily arise spontaneously [@bikhchandani1992theory, §II.C]. The paper also says that its prediction that the first individual is entirely decisive is often unrealistic. Under more general information structures, what can be obtained is a weaker conclusion: the first individual is disproportionately influential [@bikhchandani1992theory, n. 19]. The 2024 survey mentions that according to the Talmud, the judges of the Sanhedrin, the ancient Hebrew high court, voted in inverse order of seniority [@bikhchandani2024information, §4.4].

::: {.case title="Submitting review conclusions separately first"}
The numbers below are constructed for teaching. Moot's five maintainers review a patch and decide by the majority of the positions they state whether to merge it. Each one's private judgment has accuracy 0.7, and given whether the patch is good, their judgments are independent. If the five first submit their conclusions separately, and these are made public together once all are in, the majority is right with probability 0.837, as in @ex-jt-three. Suppose instead that they state their positions in turn in the discussion thread. Each takes the earlier conclusions into account as in this section's model, and treats her own statement as the decision itself, without considering whether she is pivotal. The probability that the majority is right then falls to 0.751 (with a coin when indifferent) or 0.819 (following one's own signal). When the first two reach the same conclusion, for example, the last three stop heeding their own judgments. Suppose further that the senior maintainer's accuracy is 0.72, while the other four remain at 0.7. If she states her position first, the other four all follow her, and the majority is right with her own probability, 0.720. If she states it last, the probability is 0.752 (with a coin when indifferent) or 0.823 (following one's own signal); if all five submit separately, 0.842. Under these assumptions, a review in which conclusions are submitted separately first and made public only once all are in is the most reliable. When positions can only be stated in turn, the senior maintainer does better to state hers last than first.
:::

In a cascade people see only others' choices, and each chooses once. Estimating a number is different: each person reports a number, revises it after seeing others' numbers, and may revise it many times.

## The DeGroot model: repeated averaging {#sec-si-degroot}

Moot is to migrate its data to a new storage format, and four of the maintainers each estimate how many days it will take. After seeing her colleagues' numbers, each replaces her own number by the average of it and the numbers she has seen. In the next round she does the same again. Will the numbers come to rest? Where?

Models of repeated averaging of this kind come from DeGroot [@degroot1974reaching]; the presentation below follows Golub and Jackson [@golub2010naive, §I]. There are $n$ people, and the opinion of person $i$ in round $t$ is a real number $x_i(t)$. The weight matrix $T$ is a nonnegative $n \times n$ matrix whose rows each sum to 1. Its entry $T_{ij}$ is the weight that $i$ gives to $j$'s opinion, and $T_{ij} > 0$ means that $i$ listens to $j$.

::: {.algorithm #alg-si-degroot title="Repeated averaging"}
In each round, everyone simultaneously:

1. reads the opinions, in this round, of the people she listens to;
2. replaces her opinion by the weighted average $x_i(t+1) = \sum_j T_{ij}\, x_j(t)$.

In matrix form, $x(t+1) = T x(t)$, so $x(t) = T^t x(0)$.
:::

::: {.example .trace #ex-si-degroot title="Four people estimate how many days a migration takes"}
| Round $t$ | What happens | Person 1 | Person 2 | Person 3 | Person 4 |
|---|---|---|---|---|---|
| 0 | Each one's initial estimate | 6 | 12 | 9 | 18 |
| 1 | Each takes the weighted average of the numbers of round 0 by her own row of weights | 11.25 | 9 | 9 | 12 |
| 2 | The same weights, applied to the numbers of round 1 | 10.3125 | 9.75 | 9.75 | 11.625 |
| Limit | Repeated round after round | 10.25 | 10.25 | 10.25 | 10.25 |
:::

The example's numbers are constructed for teaching. Person 1 talks with all three others, and persons 2 and 3 also talk with each other; each person weights herself and those she talks with equally. So person 1's row is four times 1/4. The rows of persons 2 and 3 give 1/3 each to persons 1, 2, and 3. Person 4's row gives 1/2 each to person 1 and herself. In round 1, person 1's opinion is $(6 + 12 + 9 + 18)/4 = 11.25$, and person 4's is $(6 + 18)/2 = 12$. By round 2 the four numbers are already less than 2 apart. In the end they all tend to 10.25, not to 11.25, the average of the four initial numbers.

Why 10.25? Let the row vector $s$ satisfy $sT = s$, with entries summing to 1. Then $s \cdot x(t+1) = sT x(t) = s \cdot x(t)$: this weighted sum does not change from round to round. In this example $s = (1/3, 1/4, 1/4, 1/6)$, which can be checked column by column; the 4th column, for example, gives $\tfrac13 \cdot \tfrac14 + \tfrac16 \cdot \tfrac12 = \tfrac16$. If the four tend to a common value $x^*$, then $x^* = s \cdot x(0) = 2 + 3 + 2.25 + 3 = 10.25$. Person 1 talks with the most people and has the largest share in this weighted sum. Person 4, who started at 18, has the smallest share, and so the result is below the plain average. Golub and Jackson call $s_i$ the **influence** of person $i$ [@golub2010naive, §II.B]. In general, suppose that communication is reciprocal and that each person weights herself and those she talks with equally. Then the influence of person $i$ is her degree $\deg_i$ (the number of people she talks with, herself included) divided by the sum of the degrees [@golub2010naive, §II.C]. In this example it is $(4, 3, 3, 2)/12$.

::: {.theorem #thm-si-degroot title="The limit of repeated averaging"}
Let $T$ be a nonnegative matrix whose rows each sum to 1, the same in every round, and **strongly connected**: following the arrows with $T_{ij} > 0$, one can get from anyone to anyone else. (This is strong connectedness in the sense of graph theory, unrelated to the strong connectedness of agendas in @thm-ja-dl.) Then:

1. $x(t)$ converges for every vector of initial opinions $x(0)$ if and only if $T$ is **aperiodic**. A simple cycle is a path that follows the arrows from a person back to herself without passing through anyone twice. Aperiodic means that the greatest common divisor of the lengths of the simple cycles of $T$ is 1.
2. In that case everyone's opinion tends to the same value $s \cdot x(0) = \sum_i s_i\, x_i(0)$, where $s$ is the unique row vector with $sT = s$ whose entries sum to 1.

$s$ is the influence vector [@golub2010naive, Proposition 1].
:::

::: {.derivation title="Idea of the proof"}
Golub and Jackson point out that this is a known result of the theory of Markov chains; for the full proof they cite the book of Kemeny and Snell [@golub2010naive, §II.B; @kemeny1960finite]. Two things are proved here.

**The value of the limit.** As seen above, $s \cdot x(t)$ does not change from round to round and always equals $s \cdot x(0)$. When everyone tends to the same value $x^*$, $s \cdot x(t)$ tends to $\sum_i s_i x^* = x^*$, so $x^* = s \cdot x(0)$.

**Convergence under a sufficient condition.** Write $\overline{x}(t)$ and $\underline{x}(t)$ for the largest and the smallest opinion in round $t$. For any two people $i$ and $j$, let $\gamma_{ij} = \sum_k \min(T_{ik}, T_{jk})$. Subtracting the common part $\min(T_{ik}, T_{jk})$ from each of the two rows leaves nonnegative coefficients that each sum to $1 - \gamma_{ij}$, so

$$
\begin{aligned}
&x_i(t+1) - x_j(t+1) \\
&\quad = \sum_k \bigl(T_{ik} - \min(T_{ik}, T_{jk})\bigr) x_k(t) \\
&\qquad - \sum_k \bigl(T_{jk} - \min(T_{ik}, T_{jk})\bigr) x_k(t) \\
&\quad \le (1 - \gamma_{ij}) \bigl(\overline{x}(t) - \underline{x}(t)\bigr) .
\end{aligned}
$$

With $\gamma = \min_{i,j} \gamma_{ij}$, this gives $\overline{x}(t+1) - \underline{x}(t+1) \le (1 - \gamma)(\overline{x}(t) - \underline{x}(t))$. Suppose any two people jointly put positive weight on some person $k$, who may be one of the two. Then $\gamma > 0$, and the range of the opinions tends to 0 geometrically. This is exactly the sufficient condition in Result 1 of Hegselmann and Krause [@hegselmann2002opinion, §3.A], who attribute it to DeGroot [@hegselmann2002opinion, Appendix A]. In this example $\gamma = 1/3$.
:::

The proof and the theorem use the following:

- Strong connectedness. Without it, groups may come to rest at different values. Hegselmann and Krause's four-person example splits into two subgroups that listen only within themselves, and each subgroup tends to its own weighted average [@hegselmann2002opinion, §3.A]. Choose "two separate groups" in @fig-si-degroot, and from the same 6, 12, 9, and 18 the two groups come to rest at 9.6 and 14.4.
- Aperiodicity. When two people each listen only to the other (Golub and Jackson's Example 1), the opinions (6, 12) become (12, 6) and then switch back, and they never converge [@golub2010naive, §II.A]. As soon as one person puts positive weight on herself, there is a cycle of length 1 and the problem disappears. But aperiodicity does not require anyone to put weight on herself; see @exr-si-gj2.
- $T$ is the same in every round, and everyone updates simultaneously. Both $x(t) = T^t x(0)$ and the invariance of the weighted sum use this.
- The convergence argument above holds only when $\gamma > 0$. A strongly connected, aperiodic network need not satisfy this, and the network of @exr-si-gj2 does not, so the argument covers only some of the cases of the theorem.

The theorem makes no use of the truth. It says where opinions go, not whether that place is right.

The default state of @fig-si-degroot is round 2 of @ex-si-degroot. Raise person 1's weight on herself above 1/4, and her influence grows and the limit moves toward her 6.

```{figure}
//| figure: si-degroot
//| label: fig-si-degroot
//| fig-cap: "Repeated averaging on a network. In the network, the area of each circle is proportional to influence (the smallest circles keep room for the number; in a network without a unique influence, all circles are the same size), and beside each circle is the current round's opinion. A dashed link means that only one of the two listens to the other. The line chart shows each person's opinion round by round; the vertical line is the current round, the horizontal dashed line the limit s·x(0), and the dotted line the plain average. You can play the 12 rounds, change the network under \"Network\", adjust person 1's weight on herself, and press \"New starting opinions\" or \"The network's own weights\" (which leaves the starting opinions unchanged). The networks \"two who listen only to each other\" and \"two separate groups\" each remove one condition of @thm-si-degroot. The values are computed by @alg-si-degroot, and influence is solved from sT = s."
```

## When a network converges to the truth {#sec-si-wise}

How many days the migration actually takes has a definite answer. How far from it is the four people's final 10.25 in @ex-si-degroot? Golub and Jackson pose this question for ever larger networks [@golub2010naive, §III.A]. The true value $\theta$ lies between 0 and 1. In the $n$th network $T(n)$, the initial opinions $x_i(0)$ of the $n$ people are independent and take values in $[0, 1]$. All have mean $\theta$ and a variance of at least some $\sigma^2 > 0$. The lower bound on the variance rules out people who know the true value almost for certain. If there were such a person, the final number could be very accurate even when her influence was large, and the "only if" direction of the theorem below would fail.

::: {.definition #def-si-wise title="A wise sequence of networks"}
A sequence of networks $T(1), T(2), \ldots$ is **wise** if, as $n$ grows, the largest deviation of anyone's limiting opinion from $\theta$ tends to 0 in probability. That is, for every $r > 0$ the probability that the largest deviation exceeds $r$ tends to 0:

$$
\operatorname*{plim}_{n \to \infty} \max_{i \le n} \bigl| x_i^{(\infty)}(n) - \theta \bigr| = 0 .
$$

Here $x_i^{(\infty)}(n)$ is the limit of person $i$'s opinion in the $n$th network [@golub2010naive, Definition 3].
:::

Wisdom is a limiting property of a sequence of networks: when there are enough people, the final opinions are, with probability close to 1, very close to the true value. It says nothing about any network of a fixed size.

::: {.theorem #thm-si-wise title="Wise if and only if no one's influence stays large (Golub and Jackson)"}
Let each $T(n)$ be strongly connected and aperiodic, with influence vector $s(n)$, and let the true value be $\theta \in [0, 1]$. For each $n$ let the initial opinions $x_1(0), \ldots, x_n(0)$ be independent and take values in $[0, 1]$. Let them all have mean $\theta$ and a variance of at least the same $\sigma^2 > 0$. Then the sequence of networks is wise if and only if $\max_i s_i(n) \to 0$ [@golub2010naive, Lemma 1, Proposition 2].
:::

::: {.proof}
By @thm-si-degroot, everyone in the $n$th network tends to $X_n = \sum_i s_i(n)\, x_i(0)$. Its mean is $\theta$; by independence, its variance is $\sum_i s_i(n)^2 \operatorname{Var} x_i(0)$. Write $s_{\max} = \max_i s_i(n)$.

**Sufficiency.** A variable with values in $[0,1]$ has variance at most 1/4, and $\sum_i s_i^2 \le s_{\max} \sum_i s_i = s_{\max}$, so $\operatorname{Var} X_n \le s_{\max}/4$. By Chebyshev's inequality, for every $r > 0$, $\Pr(|X_n - \theta| \ge r) \le s_{\max} / (4r^2) \to 0$.

**Necessity.** Suppose that $s_{\max} \ge \beta > 0$ for infinitely many $n$. For these $n$, $\operatorname{Var} X_n \ge s_{\max}^2 \sigma^2 \ge \beta^2 \sigma^2$. On the other hand $|X_n - \theta| \le 1$, so $\operatorname{Var} X_n \le r^2 + \Pr(|X_n - \theta| \ge r)$. Take $r^2 = \beta^2 \sigma^2 / 2$: if $X_n$ tended to $\theta$ in probability, the right-hand side would eventually be less than $\beta^2\sigma^2$, a contradiction.
:::

This proof follows the line of Golub and Jackson's proof of Lemma 1. Sufficiency uses Chebyshev's inequality. Necessity uses the fact that, for bounded random variables, convergence in probability implies convergence in mean square [@golub2010naive, Appendix B]. The presentation is the book's. The proof uses:

- Independence, which lets the variance be written as $\sum_i s_i^2 \operatorname{Var} x_i(0)$.
- Every mean is $\theta$, which makes the mean of $X_n$ equal to $\theta$. If everyone's initial opinion carries the same bias, such as an underestimate of how hard the migration is, every weighted average inherits that bias. Spreading influence however widely does not help (the book's inference). This is the same kind of problem as the ceiling that correlated errors put on the reliability of the majority in @sec-jt-correlation.
- Bounded values. Sufficiency uses them to put an upper bound on the variance, and necessity uses them to turn convergence in probability into convergence in mean square.
- The lower bound $\sigma^2$ on the variance, used only for necessity. Golub and Jackson also note that the lower bound on variance is needed only for the "only if" direction [@golub2010naive, n. 13].
- Strong connectedness and aperiodicity, which give each network a unique limit. Golub and Jackson's Proposition 2 requires only that each network converge [@golub2010naive, §III.B].

A large number of people is not enough by itself. @tbl-si-families compares three families of networks. The first two are stars and cycles, in which each person weights herself and those she talks with equally. The third is Golub and Jackson's Example 3. A central person gives $1 - \delta$ to herself and $\delta / (n-1)$ to each of the others. Each of the others gives $1 - \eta$ to the center and $\eta$ to herself. The paper writes $\eta$ as $\varepsilon$; this chapter keeps $\varepsilon$ for the next section. The center's influence is $(1 - \eta)/(1 - \eta + \delta)$, independent of $n$ [@golub2010naive, §IV.C].

::: {.table #tbl-si-families title="Three families of networks: the largest influence and the standard deviation of the limit"}
| People $n$ | 5 | 10 | 100 | 1000 |
|---|---|---|---|---|
| Star: influence of the center | 0.385 | 0.357 | 0.336 | 0.334 |
| Star: standard deviation | 0.493 | 0.416 | 0.342 | 0.334 |
| Cycle: standard deviation | 0.447 | 0.316 | 0.100 | 0.032 |
| Example 3: standard deviation | 0.687 | 0.676 | 0.668 | 0.667 |

If every person's initial opinion has variance $\sigma^2$, the standard deviation of the limit is $\sigma \sqrt{\sum_i s_i^2}$; the table gives it in units of $\sigma$. In a cycle each person's influence is $1/n$. The center of a star has influence $n/(3n-2)$, which tends to 1/3. Example 3 takes $\delta = 0.2$ and $\eta = 0.6$, and the center's influence is always 2/3. Only the cycles are wise.
:::

From Example 3, Golub and Jackson draw a general point. The weight $1 - \eta$ that people give the center may be very small. As long as it is at least of the order of $\delta$, the center's influence does not tend to zero. What matters is not the total weight on a given individual but the relative weights coming in and going out [@golub2010naive, §IV.C]. They also give a general obstacle [@golub2010naive, Proposition 3]. Suppose that every network has a small group whose size never exceeds some fixed number. Suppose also that everyone outside the group, after some number of rounds, puts a total weight of at least some fixed positive number on it. Such a sequence of networks is not wise.

::: {.case title="An opinion leader"}
The numbers below are constructed for teaching. Moot's five maintainers estimate how many days a migration will take, and one of them is an opinion leader whom everyone listens to. With $\delta = 0.2$ and $\eta = 0.6$ as in Example 3, her influence is 2/3 and each of the others has 1/12. Suppose the five initial estimates are independent, all with the true value as their mean and all with variance $\sigma^2$. The number at the end of the discussion has variance $\bigl(\tfrac49 + 4 \times \tfrac1{144}\bigr)\sigma^2 = \tfrac{68}{144}\sigma^2$ and standard deviation $0.687\sigma$; the plain average of the five initial estimates has standard deviation $0.447\sigma$. The number after the discussion is worth only the average of $144/68 \approx 2.1$ independent estimates. Under these assumptions, the five initial estimates collected before the discussion, averaged, are more accurate than the number after it. Choose "one listened to by all" in @fig-si-degroot. Starting from 14, 8, 10, 9, and 11 days, the discussion comes to rest at 12.5 days. The plain average is 10.4 days, and the opinion leader's initial estimate was 14 days.
:::

## Bounded confidence and splits of opinion {#sec-si-bounded}

In the DeGroot model, who listens to whom, and how much, is fixed. Hegselmann and Krause's model of **bounded confidence** changes only this: it supposes that people take no account of opinions that differ too much from their own [@hegselmann2002opinion, §2]. Opinions are numbers between 0 and 1, and $\varepsilon > 0$ is the **confidence level**, the same for everyone.

::: {.algorithm #alg-si-hk title="Averaging under bounded confidence"}
In each round, everyone simultaneously:

1. finds the people whose current opinions differ from her own by at most $\varepsilon$, herself included;
2. replaces her opinion by the plain average of their opinions.
:::

The weights change with the current opinions, so @thm-si-degroot no longer applies.

::: {.example .trace #ex-si-bounded title="Six opinions, confidence level 0.32"}
| Round | What happens | Person 1 | Person 2 | Person 3 | Person 4 | Person 5 | Person 6 |
|---|---|---|---|---|---|---|---|
| 0 | Evenly spaced start, neighbors 0.2 apart | 0 | 0.2 | 0.4 | 0.6 | 0.8 | 1 |
| 1 | The two at the ends see only one side and move inward | 0.1 | 0.2 | 0.4 | 0.6 | 0.8 | 0.9 |
| 2 | Person 3 sees person 1, person 4 sees person 6; the two move apart | 0.233 | 0.233 | 0.325 | 0.675 | 0.767 | 0.767 |
| 3 | Each half averages within itself; no change after this | 0.264 | 0.264 | 0.264 | 0.736 | 0.736 | 0.736 |
:::

The example's numbers are constructed for teaching. At the start neighboring opinions are all 0.2 apart, and any two people are linked by a chain of people who trust each other. In round 1, the people at the two ends see only one side and move inward; the middle four see opinions that are symmetric on both sides and stay put. In round 2, person 3 can see person 1, who is 0.3 away, and is pulled to $(0.1 + 0.2 + 0.4 + 0.6)/4 = 0.325$; person 4 moves symmetrically to 0.675. The two are now 0.35 apart, more than 0.32; this is called a **split**. In round 3 each half averages within itself, reaching $19/72 = 0.264$ and $53/72 = 0.736$, and nothing changes after that. Set $\varepsilon$ to 0.45, and all six come to rest at 0.5.

The conclusions below are of two kinds. Deterministic conclusions are mathematical properties, and results computed from fixed starts. Conclusions from simulation come from random starts and are given as counts.

**Deterministic conclusions.** Hegselmann and Krause list several properties [@hegselmann2002opinion, §3.D]. The order of the opinions never changes. A split, once it occurs, remains forever. With two to four people, everyone tends to the same opinion if and only if all neighboring initial opinions differ by at most $\varepsilon$. With five people the last of these no longer holds. They also point out that with six people, even when all neighboring opinions differ by exactly $\varepsilon$, they cannot all come to the same opinion. Their Result 6: from any start, after finitely many rounds the people divide into groups, with the same opinion within each group, and nothing changes after that. The example above is such a case.

Their figures start from evenly spaced opinions. With 50 opinions and $\varepsilon = 0.2$, the opinions split in round 6; round 8 is the same as round 7, and nothing changes after that. With 100 opinions and $\varepsilon = 0.05$ there are 8 splits; with 100 opinions and $\varepsilon = 0.25$ there is no split, and everyone tends to the same opinion [@hegselmann2002opinion, §4.1]. The paper does not state where the evenly spaced start ends; its Figures 7 and 8 show the outermost opinions starting at 0 and 1. This book takes the ends accordingly and recomputes by @alg-si-hk, and all three results the paper states agree. What the paper does not state and this book computes: the 50 opinions end in two groups of 25 each, and at $\varepsilon = 0.05$, 9 groups remain at the end.

**Conclusions from simulation.** The paper's systematic simulation uses 625 uniformly random opinions, with $\varepsilon$ taking every value from 0.01 to 0.40 in steps of 0.01, and 50 repetitions for each value [@hegselmann2002opinion, §4.1]. In their single runs, 38 different opinions remain at the end at $\varepsilon = 0.01$, there are two camps at 0.15, and everyone holds the same opinion at 0.25. They sum up that as the confidence level grows, the group goes from fragmentation into many opinions, through two poles, to a single shared opinion. The paper's figure plots the average distribution of the final opinions and gives no numbers of groups. This book ran 50 simulations of the same design for each value (seeds 1 to 50) and counted how many groups remain at the end. At $\varepsilon = 0.01$, 33 to 41 groups remain. At 0.15, 2 groups remain in 22 runs, 3 in 27 runs, and 4 in 1 run. In 25 of the 27 runs that end with 3 groups even the smallest group has more than 100 people, so these are not two camps plus a few stragglers. For how often only 1 group remains at several values of $\varepsilon$ between 0.18 and 0.25, see @tbl-si-sweep.

::: {.table #tbl-si-sweep title="625 random opinions: how many of 50 simulations end with only 1 group (the book's simulation)"}
| Confidence level $\varepsilon$ | Runs ending with only 1 group |
|---|---|
| 0.18 | 0 |
| 0.20 | 3 |
| 0.22 | 26 |
| 0.25 and above | 50 |
:::

The survey by Castellano, Fortunato, and Loreto reports on networks whose average degree grows without bound with the number of people, such as complete graphs. On these, when the number of people is large, the threshold at which everyone ends with the same opinion is about 0.2 [@castellano2009statistical, §III.F.3]. In the book's simulations with 625 people, the threshold is still above 0.2.

```{figure}
//| figure: si-bounded
//| label: fig-si-bounded
//| fig-cap: "Bounded confidence. Above: each person's opinion round by round from the chosen start; the dashed line is the round of the first split, and on the right are the opinions and sizes of the final groups; this part is a deterministic computation. Below: the book's simulation of Hegselmann and Krause's design, 625 uniformly random opinions and 50 runs for each ε; the area of a circle is proportional to the number of runs that end with that many groups (very small counts are drawn as the smallest circle), and the dashed line is the current ε. Under \"Start\" you can choose the text's example, the evenly spaced starts of the paper's Figures 4 and 7, or 100 random opinions, adjust ε, and press \"New random start\"; the start of Figure 7 with ε set to 0.25 gives the paper's Figure 8. The values are computed by @alg-si-hk."
```


## Two sets of experiments with different conclusions {#sec-si-experiments}

When many people each estimate a number, the average of their estimates may be closer to the true value than most of the individual estimates. This is called the **wisdom of crowds**. In the data of Lorenz et al. below, once logarithms are taken, the average is closer to the true value than individuals' estimates are in 77.1% of the cases [@lorenz2011social, Results]. If people see others' estimates and then revise their own, does the group become more accurate or less? The theorem of @sec-si-wise rests on conditions (the initial estimates are independent, have the true value as their mean, and so on). Under them, when influence is spread out, the final number tends to the true value as the number of people grows. But it does not say that the estimates after revision are more accurate than those before. Two sets of experiments tested this directly and reached different conclusions. @tbl-si-experiments sets their designs and results side by side [@lorenz2011social, Experimental Design, Materials and Methods, Results; @becker2017network, Experimental Design, Materials and Methods, Results].

::: {.table #tbl-si-experiments title="Designs and results of the two sets of experiments"}
| | Lorenz et al. (2011) | Becker, Brackbill, and Centola (2017) |
|---|---|---|
| Subjects | 144 students at ETH Zurich | 1,360 people recruited online |
| Comparison | Within groups: of the 6 questions in each session, 2 each went to the control, aggregated information, and full information conditions; the order of questions and conditions was randomized across sessions | Between groups: each person took part only once, either in a network or in a control group |
| Groups | 12 sessions of 12 people each | 40 people in each network; 13 trials, each with one decentralized and one centralized network; 8 control groups of 40 people |
| Task | 6 factual questions on geography and crime statistics, such as the number of murders registered in Switzerland in 2006 | Estimating quantities from pictures (such as the number of candies in a jar; 6 trials of 4 questions each) or percentages (7 trials of 5 questions each), 59 estimation tasks in all |
| Rounds | 5 estimates per question | 3 estimates per question; a trial ran in real time and took about 15 minutes |
| What subjects see | The arithmetic mean of the 12 people's estimates in the previous round (aggregated information), or everyone's estimates in all earlier rounds (full information); in the control condition, nothing | The average of the previous-round estimates of those directly connected to them in the network; in the control groups, nothing |
| Network | Everyone in a group sees the same information | Decentralized: everyone has the same number of connections; centralized: one central member has a disproportionate number of connections |
| Pay | 4, 2, or 1 points for each estimate within 10%, 20%, or 40% of the true value | By the accuracy of the final estimate |
| Measures | Group diversity (the spread among the estimates) and collective error, after taking logarithms and normalizing by the true value; how central the true value is among the estimates; self-reported confidence | Error in units of the standard deviation of the estimates of round 1 (made before seeing others): of individuals, of the group mean, of the group median |
| Results | Diversity fell sharply, and collective error did not fall significantly; the true value moved to the edge of the range of estimates; confidence rose | Decentralized: standard deviation down 43%, individual error down 23%, the errors of both the median and the mean down; centralized: the group estimate moved with the central member |
:::

**Lorenz et al.** They report three effects [@lorenz2011social, abstract]. In the **social influence effect**, diversity falls without an improvement in the collective error. In the **range reduction effect**, the true value moves to the edge of the range of estimates. In the **confidence effect**, individuals' confidence rises after their estimates converge [@lorenz2011social, Results]. Range reduction is measured with a "wisdom-of-crowd indicator", which looks at how central the true value is among the 12 estimates. When the true value lies between the two most central of the 12 estimates, the indicator takes its maximum value, 6. The more central estimates are needed to enclose the true value, the lower the indicator [@lorenz2011social, Results]. When the true value lies outside all the estimates, it is 0 [@lorenz2011social, Materials and Methods]. A regression analysis shows that in the conditions with information exchange the indicator is about one unit lower than in the control condition [@lorenz2011social, Results]. They measure the collective estimate by the geometric mean because the estimates are right-skewed: most are low, and a few are very high. The arithmetic mean is closer to the true value than an individual's initial estimate in only 21.3% of the cases [@lorenz2011social, Results].

Two footnotes add qualifications [@lorenz2011social, footnotes § and ¶]. First, under social influence the collective error declines slightly, especially in the aggregated information condition, which the significance tests partially support. The authors explain it as follows. The arithmetic mean is much larger than most estimates and also much larger than the true value. For the questions they chose, the geometric mean is always slightly lower than the true value. The aggregated information condition shows subjects the arithmetic mean, which triggers an upward drift of the estimates toward the true value. The authors say that with a different set of questions this effect may be different. Second, the initial diversity seems to be higher in the control condition. Their discussion reports that these statistical harms are less severe for easier questions and when individuals are more confident in their answers (the details are in the supplementary material). From this the authors conjecture that the negative effects of social influence occur mainly in a certain range of question difficulty and confidence. This conjecture is left for follow-up studies to test [@lorenz2011social, Discussion].

**Becker, Brackbill, and Centola.** In the decentralized networks, after two rounds of revision the error of the median fell from 0.76 standard deviations to 0.67. The error of the mean fell from 0.69 to 0.62. In the control groups, the standard deviation and the individual error each fell by only 3%, and the mean and the median did not change significantly [@becker2017network, Results]. They point out what the DeGroot model predicts if people's weights on their own estimates are independent and identically distributed. In a decentralized network, the mean stays unchanged and the median may become more accurate [@becker2017network, Theoretical Model]. They explain the improvement of the mean as well by weights that are related to accuracy. Those whose initial error was larger revised more ($\rho = 0.41$; 0.25 after controlling for the distance from the neighbors' average) [@becker2017network, Results, Figure 2]. For each estimation task in the decentralized networks, they computed what they call the revision coefficient. It is the partial correlation within the group between people's accuracy and the size of their revisions. The larger a group's revision coefficient, the more the error of its mean fell. Over the 59 estimation tasks, the correlation between the revision coefficient and the change in the error of the mean was $\rho = -0.71$ [@becker2017network, Figure 3].

The results of the centralized networks are divided into two kinds, according to which side of the group mean the central member's initial estimate falls on. Take a true value of 100 and a group mean of 90. The center's estimate falls on the side of the true value when she reports 105 or 120, and on the other side when she reports 70. In the first case, the error of the mean fell from 0.56 to 0.32, and that of the median from 0.70 to 0.36 (12 trials). In the second, the error of the mean rose by 19% and that of the median by 32% (13 trials) [@becker2017network, Results]. This agrees with the case of the opinion leader in @sec-si-wise (the book's explanation). They state that the study does not consider situations in which social interaction is necessary for a group to reach a collective outcome [@becker2017network, Discussion].

**Unresolved.** The two sets of experiments are not opposed on every point: in both, diversity fell sharply, and the collective error of Lorenz et al. also fell slightly. They differ on whether accuracy improves once diversity has fallen. The two sets of experiments differ in group size (12 against 40 people), form of comparison, task, presentation, measures, and pay. Comparing the results of these two alone cannot tell which difference is at work (the book's inference). Becker et al. hold that it is size. They say that studies of small groups (by which they mean precisely Lorenz et al.) were insufficiently statistically powered to identify the improvements in accuracy. They also report additional simulations and analyses of the publicly available data of Lorenz et al. According to these, the effect of size can explain the negative findings of experiments with small groups [@becker2017network, Results]. The main text of the article gives only this conclusion; the analysis itself is in the supplementary material. In their 2011 discussion, Lorenz et al. conjectured that the negative effects depend on question difficulty and individuals' confidence. Related questions belong to @sec-mechanisms. That chapter asks why directly averaging estimates made without consulting one another works, and what a smaller spread of the estimates means for the average (@sec-mc-averaging). It also takes up aggregating with markets (@sec-mc-markets), and how forecasters who work in teams and exchange reasons perform in forecasting tournaments (@sec-mc-forecasters). The diversity of @sec-mc-diversity is something else: the differences between methods of solving problems.

## Limits: models that exchange only conclusions {#sec-si-limits}

**Only conclusions are exchanged.** In this chapter's models, people exchange actions or numbers, not reasons. People in a cascade see adoptions without knowing why those ahead adopted; people who average repeatedly see numbers without asking where the numbers come from. What happens when people exchange reasons, including discussion that drives opinions to extremes (@sec-ds-polarization) and information that individuals hold privately going unmentioned in discussion (@sec-ds-hidden), is the subject of @sec-discussion.

**Two kinds of rationality.** People in a cascade are fully rational. Each correctly reads the information in the actions of those ahead of her, and still everyone after the start of a cascade may choose wrongly. People who average repeatedly are not like this. Golub and Jackson point out that they always use the same updating rule, accounting neither for the possible repetition of information nor for the cross-contamination of their neighbors' signals [@golub2010naive, §I.B]. Such naive people nevertheless tend to the true value in large networks where influence is spread out, provided the conditions of @thm-si-wise on the initial opinions hold. Which of the two is closer to real people, this chapter's models do not answer.

**The limit and finite groups.** @thm-si-wise is a statement about the number of people tending to infinity. Moot has only five maintainers, and about such a fixed small group the theorem says nothing directly. What is useful is the variance of the final number, which is $\sigma^2 \sum_i s_i^2$ when everyone's initial opinion has variance $\sigma^2$, computed as in the Moot example of @sec-si-wise. The conclusions on bounded confidence come mostly from simulation, and hold only for the numbers of people and the starts that were simulated.

**Back to the opening question.** Is a group whose members see one another's judgments more likely to be right, or more likely to be wrong, than a group whose members do not consult one another? This chapter's models give two answers that can be computed. With repeated averaging, if the initial opinions are independent with equal variances, the final number is worth the average of $1/\sum_i s_i^2$ independent estimates. This equals the number of people only when all have the same influence. Otherwise it is smaller, as in the Moot example of @sec-si-wise. Once a cascade has started, actions carry no further information, and a long line pools only the signals of the few people before the cascade started. So consulting one another can reduce the information the group actually uses: in repeated averaging through unequal influence, and in acting in turn through cascades (the book's summary). What structures preserve enough independence is one of the open problems listed in the epilogue (@sec-epilogue-open).

**Relation to fault-tolerant protocols.** The protocols of @sec-vd-approx also average repeatedly. Both discard some of the values before averaging, for different reasons. There, the most extreme values are discarded to tolerate wrong values sent by faulty processes. Under bounded confidence, opinions far from one's own are discarded because that is how the model imagines people.

::: {.aside title="Repeated averaging in control and sensor networks"}
The same iteration also appears in control and sensor networks, where it is a computation by design, whose goal is that all nodes compute the same number. According to the survey of Olfati-Saber, Fax, and Murray, the formal study of such problems in groups of experts originated in management science and statistics in the 1960s. The survey points to DeGroot [@olfatisaber2007consensus, §1]. Their discrete-time algorithm is $x(t+1) = P x(t)$ (the paper's time index is $k$), with $P = I - hL$. Here $L = D - A$ is the Laplacian matrix of the graph, where $A$ is the adjacency matrix and $D$ is the diagonal matrix of the nodes' out-degrees. The step size is $h$ (the paper writes it $\varepsilon$) [@olfatisaber2007consensus, §2]. When the graph is strongly connected and $0 < h < 1/\Delta$ ($\Delta$ is the maximum degree), all nodes tend to some $\sum_i w_i x_i(0)$ with $\sum_i w_i = 1$. Suppose the graph is balanced (each node's out-degree equals its in-degree) and $P$ is doubly stochastic (every row and every column sums to 1). Then they tend to the plain average [@olfatisaber2007consensus, Theorem 2]. When $P$ is doubly stochastic, every node's influence is $1/n$, which tends to zero as nodes are added, exactly the case that @thm-si-wise requires (the book's explanation). They point out that $h < 1/\Delta$ cannot be relaxed: with $h = 1/\Delta$, the $P$ of a directed cycle has multiple eigenvalues of modulus 1 [@olfatisaber2007consensus, Remark 3]. The diagonal of $P$ is then all 0, and each node listens only to the previous node, exactly the periodic case of @thm-si-degroot (the book's explanation). Boyd et al. study randomized gossip algorithms: at each step a node contacts a random neighbor, and both replace their values by the average of their two current values [@boyd2006randomized, §I.A]. The abstract of that paper says that the time averaging takes depends on the second largest eigenvalue of a doubly stochastic matrix that characterizes the algorithm [@boyd2006randomized, abstract]. These engineering problems want the average itself, and do not ask how far it is from some true value.
:::

::: {.frontier}
**Settled.**

- In the binary signal model, with equal accuracies and a coin toss when indifferent, @thm-si-wrong gives the probability of a wrong cascade. For a long line at $q = 0.7$ it is about 0.247. In this model, a public signal weaker than a private signal can break a cascade (@sec-si-cascade).
- On a strongly connected network, repeated averaging converges from every start if and only if the network is aperiodic. The limit is the average of the initial opinions weighted by influence (@thm-si-degroot).
- Suppose the initial opinions are independent, have the true value as their mean, take bounded values, and have variances bounded below. Then a sequence of networks is wise if and only if the largest influence tends to zero (@thm-si-wise).
- In the bounded confidence model, a split, once it occurs, remains forever. After finitely many rounds the opinions divide into groups, with the same opinion within each group (@sec-si-bounded).

**Disputed.**

- Whether a group becomes more accurate after seeing others' estimates. In the experiments of Lorenz et al., diversity fell and accuracy did not improve significantly; in the experiments of Becker et al., accuracy improved in the decentralized networks. Whether the difference comes from size, form of comparison, task, presentation, measures, or pay is unsettled (@sec-si-experiments).

**Unknown.**

- The properties of the bounded confidence model for an arbitrary number of people. Hegselmann and Krause said in 2002 that for a general number of people the mathematical analysis is rather difficult and few general results are available. So they turned to simulation [@hegselmann2002opinion, §3.D].
- By what rule people revise after seeing others' estimates. The data of Becker et al. suggest that accurate people give more weight to their own estimates [@becker2017network, Results]; such weights are not in this chapter's models.
:::

## Further reading {#sec-si-reading .unnumbered}

- @bikhchandani2024information is a survey by the authors of the original paper together with Tamuz. Its §2 explains cascades clearly with the binary model. The later sections discuss what happens when the structure of signals, actions, and observation changes. It is the place to start further reading.
- @golub2010naive is the original paper of @thm-si-wise; the prominent groups and the several examples of its §IV show how the structure of a network obstructs wisdom.
- @hegselmann2002opinion puts the DeGroot model together with several variants; the figures of its §4 are the most often cited simulations of the bounded confidence model.
- @castellano2009statistical is a survey of opinion dynamics written by physicists; its §III.F introduces several models of bounded confidence.
- @lorenz2011social and @becker2017network are best read side by side: understand each design first, and then compare the conclusions.

## Exercises {#sec-si-exercises .unnumbered}

::: {.exercise #exr-si-own title="The rule of following one's own signal"}
In the model of @thm-si-wrong, replace the coin toss when indifferent by following one's own signal. (1) Following the proof, look at two people starting from $d = 0$. Given $V = 1$, find the probabilities that a pair ends in an up cascade, in a down cascade, and back at $d = 0$. (2) Derive @eq-si-own, and compute its value at $q = 0.7$. (3) Under this rule, an L signal with accuracy $q'$ is made public before person 3 acts in @ex-si-cascade. Show that breaking the cascade requires $q' \ge q$. Above what value of $q'$ does the public L alone make her reject?

::: solution
(1) The first person acts on her signal. If the second person's signal is the same as the first's, so is her action, and a cascade starts. If it is the opposite, she is indifferent, follows her own signal, and acts opposite to the first, and $d$ returns to 0. Both actions have then revealed the signals, and the social belief returns to 1/2. So $a_+ = q^2$, $a_- = (1-q)^2$, and $a_0 = 2q(1-q)$. (2) As in the proof, the limit of the probability of ending in a down cascade is

$$
\frac{a_-}{1 - a_0} = \frac{(1-q)^2}{1 - 2q + 2q^2} = \frac{(1-q)^2}{q^2 + (1-q)^2} .
$$

At $q = 0.7$ it is $0.09 / 0.58 = 0.155$, smaller than the 0.247 with the coin. With the coin, two opposite signals may also start a cascade. Such a cascade rests only on the first person's single signal; given that the two signals are opposite, it is right or wrong with equal probability. (3) That the first two adopt shows that both received H, and the odds of the social belief are $\bigl(q/(1-q)\bigr)^2$. If person 3's signal is L, the odds become $\frac{q}{1-q} \cdot \frac{1-q'}{q'}$. When $q' > q$ this is less than 1, and she rejects. When $q' = q$ it is exactly 1: she is indifferent, follows her own L, and also rejects. When $q' < q$ she still adopts, and the cascade is not broken. If her signal is H, the odds are $\bigl(q/(1-q)\bigr)^3 \cdot \frac{1-q'}{q'}$, which is at least 1 if and only if $q' \le q^3 / \bigl(q^3 + (1-q)^3\bigr)$, about 0.927 at $q = 0.7$. When the odds equal 1 she is indifferent, follows her own H, and adopts. So when $q'$ lies between $q$ and this value, the cascade is broken; for a still higher $q'$, the public L alone makes her reject.
:::
:::

::: {.exercise #exr-si-gj2 title="No one puts weight on herself"}
Golub and Jackson's Example 2 has three people [@golub2010naive, §II.A]. Person 1 gives 1/2 each to persons 2 and 3. Person 2 listens only to person 1, and person 3 listens only to person 2. (1) Show that this network is strongly connected and aperiodic, although no one puts weight on herself, and find the influences. (2) Change person 3 so that she listens only to person 1. Show that the network becomes periodic, and give a start from which the opinions do not converge.

::: solution
(1) Following the arrows, 1 → 2 → 1 is a cycle of length 2, and 1 → 3 → 2 → 1 a cycle of length 3. The greatest common divisor is 1. The three columns of $sT = s$ give $s_1 = s_2$, $s_2 = s_1/2 + s_3$, and $s_3 = s_1/2$. Together with $s_1 + s_2 + s_3 = 1$ this gives $s = (2/5, 2/5, 1/5)$, the same limit that the paper gives. (2) Now the only cycles are 1 → 2 → 1 and 1 → 3 → 1, both of length 2. Starting from $(1, 0, 0)$, the opinions become $(0, 1, 1)$ and then return to $(1, 0, 0)$, alternating forever.
:::
:::

::: {.exercise #exr-si-star title="Stars, and stars with a cycle"}
There are $n$ people. Communication is reciprocal, and each person weights herself and those she talks with equally. (1) A star: a center talks with all the other $n - 1$ people, who do not talk with one another. Use the formula with degrees to find the center's influence, and show that this family of networks is not wise. (2) Now join the other $n - 1$ people ($n - 1 \ge 3$) into a cycle as well, each talking with her two neighbors on the cycle. Find the center's influence.

::: solution
Degrees always count the person herself. (1) The center's degree is $n$, and each of the others' is 2. The degrees sum to $n + 2(n-1) = 3n - 2$, and the center's influence is $n / (3n - 2)$. As $n$ grows it tends to 1/3, not to 0, so by @thm-si-wise the family is not wise. (2) The center's degree is still $n$, and each of the others' is 4. The degrees sum to $5n - 4$, and the center's influence is $n / (5n - 4)$. It tends to 1/5, so the family is still not wise.
:::
:::

