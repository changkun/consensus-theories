---
status: done
synopsis: "When each person judges correctly with a probability above one half, independently of the others, the probability that the majority is right rises with the number of voters and tends to 1. When people rely on the same evidence, they tend to be right together and wrong together, so this probability stops at the probability that the evidence does not mislead. When voters consider when their own vote counts, voting by one's own judgment may also fail to be the best way to vote."
brief:
  question:
    - "When there is a right answer and everyone may be wrong, under what conditions is the judgment of a majority more reliable than one person's, and more reliable the more people there are?"
  ideas:
    - "When everyone is right with the same probability p, above one half and independently, the probability that the majority is right rises strictly with the odd number of voters and tends to 1. When p is below one half, it falls and tends to 0 (@sec-jt-theorem, @sec-jt-competence)."
    - "When people differ in how often they are right, simple majority can do worse than the best person in the group. When each person's probability p is known, giving each vote the weight ln(p/(1−p)) is the best rule that looks only at the votes (@sec-jt-competence)."
    - "When people rely on the same evidence, they tend to be right together and wrong together. However many vote, the probability that the majority is right stops at the probability that the evidence does not mislead. Average accuracy and pairwise correlation do not determine this ceiling (@sec-jt-correlation)."
    - "Independence depends on what is taken as known. Only independence given the right answer can support the jury theorem, and independence given the common causes is the one most readily satisfied. With both known, it is independence conditional on the problem (@sec-jt-independence)."
  evidence:
    - "**Theorem:** The jury theorem and its proof. The theorem and its application rest on several assumptions; later sections remove them one at a time and calculate how the result changes (@sec-jt-theorem)."
    - "**Theorem:** Dietrich and Spiekermann give the causal conditions under which each of four kinds of independence holds, and a new jury theorem. As voters are added, the probability that the majority is right tends to the probability of meeting an easy problem, one that each person is more likely than not to judge correctly (@sec-jt-independence)."
    - "**Counterexample:** In Austen-Smith and Banks's example, the majority is more reliable than one person, yet everyone voting by their own judgment is not an equilibrium: someone would do better to vote otherwise. With 12 jurors who convict only when at least 90% sure, the unanimity rule in equilibrium makes both kinds of error more often than simple majority (@sec-jt-strategic)."
  open:
    - "**Limit:** The ceiling on the probability that the majority is right depends on how often the evidence misleads across problems, and this quantity is hard to measure (@sec-jt-correlation, @sec-jt-limits)."
    - "**Limit:** Whether political questions have right answers that do not depend on the voting procedure, and whether the jury theorem can support the authority of democratic procedures, remain disputed (@sec-jt-epistemic)."
sources: ["Condorcet 1785", "Austen-Smith, Banks 1996", "Ladha 1992", "Feddersen, Pesendorfer 1998", "Feddersen, Pesendorfer 1999", "Dietrich, Spiekermann 2013", "Dietrich, Spiekermann 2021", "Estlund 2008", "Landemore 2013", "Peter 2023"]
---
# The jury theorem and independence: when a majority is more likely to be right {#sec-jury}

Most choices in the first two parts had no right or wrong. In @sec-part-coordination any value would do, and in @sec-part-preference people want different things. Only @sec-mj-mle reads votes as estimates of a correct ranking. Now the problem is of another kind. Moot is this book's fictional distributed key-value store (@sec-prologue-case). One of its patches claims to cut write latency by thirty percent without affecting the safety of data after crash recovery. Three of the five maintainers think it is fine; two suspect that it loses data under a rare order of failures. Whether the patch loses data has a factual answer, but nobody knows it for certain yet, and each maintainer may judge wrongly. How far can a majority of three to two be trusted? If five more people reviewed the patch, would the majority be more reliable?

In a single book of 1785, Condorcet presented his two best-known results: one is the majority cycle of @sec-mj-cycle, the other the **jury theorem** of this chapter. The jury theorem supposes that each juror has an equal and independent chance of making a correct judgment, better than random but worse than perfect. The majority is then more likely to be correct than each individual juror. The larger the jury, the closer the probability of a correct majority comes to 1 [@list2022social, §1.1]. This chapter first states and proves the theorem, then removes its conditions one at a time. People may be right less than half the time, or differ in how often they are right. They may tend to be right or wrong together. And voters may consider when their own vote counts. For each condition removed, a calculation shows how the conclusion changes.

## The theorem {#sec-jt-theorem}

There are two answers, exactly one of which is correct, for example "this patch loses data" and "it does not". Each of $n$ voters casts one vote, and the answer with more votes wins. The event that voter $i$ votes for the correct answer is written $R_i$, and its probability is called this person's **competence**. The modern statement of the theorem uses only these events, and needs nothing about how the voters form their judgments [@dietrich2021jury, §2.1]. As the same section reports, Condorcet's text does not follow modern mathematics, and many later authors have stated his theorem formally, Grofman, Owen, and Feld among them [@grofman1983thirteen].

The theorem has two conditions. First, everyone has the same competence, written $p$, and $p > 1/2$. Second, the events $R_1, R_2, \ldots$ are **independent**: knowing that some people voted correctly or incorrectly does not change the probability that another person votes correctly [@dietrich2021jury, §2.1].

Under these two conditions, the number $Y_n$ of the $n$ voters who vote correctly has a binomial distribution, and the majority is right exactly when $Y_n > n/2$. When $n$ is odd there are no ties, and the probability that the majority is right is

$$
\begin{aligned}
P_n &= \Pr(Y_n > n/2) \\
&= \sum_{j > n/2} \binom{n}{j} p^j (1-p)^{n-j} .
\end{aligned}
$$ {#eq-jt-majority}

::: {.example #ex-jt-three title="Three voters and five"}
Let $p = 0.7$. With three voters, the majority is right only if at least two vote correctly. The probability that all three are right is $0.7^3 = 0.343$; exactly two can be right in 3 ways, each with probability $0.7^2 \times 0.3 = 0.147$. So

$$
P_3 = 0.343 + 3 \times 0.147 = 0.784 ,
$$

higher than one person's 0.7. With five voters, at least three must vote correctly:

$$
\begin{aligned}
P_5 &= \tbinom{5}{3} 0.7^3\, 0.3^2 + \tbinom{5}{4} 0.7^4\, 0.3 + 0.7^5 \\
&= 0.30870 + 0.36015 + 0.16807 \\
&= 0.83692 .
\end{aligned}
$$
:::

The upper part of @fig-jt-curve is the distribution of the number of correct votes among five voters. The bars to the right of the vertical dashed line are the cases in which the majority is right, and their heights add up to 0.837. The lower part shows how $P_n$ changes with the number of voters. Both $p$ and $n$ can be changed.

```{figure}
//| figure: jt-curve
//| label: fig-jt-curve
//| fig-cap: "Independent voters, each right with probability p. Above: the distribution of the number of correct votes among n voters; to the right of the vertical dashed line are the cases in which the majority is right, and the hatched bar is a tie. Below: the probability that the majority is right as the number of voters changes; the dashed line is one voter's p, and the dot is the current n. The controls change p, n, and how a tie is treated; with p below 0.5, the curve turns downward. The values are computed by @eq-jt-majority."
```

Over odd numbers of voters the curve rises throughout. With an even number, a tie is settled by a coin. The probability that the majority is right is then the same as with one voter fewer, so the curve forms a staircase. This is what the theorem says.

::: {.theorem #thm-jt-condorcet title="Condorcet jury theorem"}
Let the events $R_1, R_2, \ldots$ that the individual voters vote correctly be independent, each with probability $p$, where $1/2 < p < 1$. For odd $n$, let $P_n$ be the probability that the majority of $n$ voters is right. Then:

1. (Non-asymptotic part) $P_{n+2} > P_n$. Since $P_1 = p$, the majority is more likely to be right than one person, and this probability rises strictly with the number of voters.
2. (Asymptotic part) $P_n \to 1$ as $n \to \infty$.
:::

::: {.proof}
**Non-asymptotic part.** Let $n = 2h + 1$, and compare these $n$ voters with the $n + 2$ voters obtained by adding two more. The two new votes can change the outcome only when the first $n$ voters are decided by a margin of one vote. If exactly $h + 1$ of the first $n$ vote correctly and both newcomers vote incorrectly, the majority turns from right to wrong. If exactly $h$ of the first $n$ vote correctly and both newcomers vote correctly, it turns from wrong to right. In every other case the outcome stays the same.

By independence, the first case has probability $\binom{n}{h+1} p^{h+1}(1-p)^{h} \cdot (1-p)^2$, and the second $\binom{n}{h} p^{h}(1-p)^{h+1} \cdot p^2$. Since $\binom{n}{h} = \binom{n}{h+1}$,

$$
\begin{aligned}
&P_{n+2} - P_n \\
&\; = \tbinom{n}{h} p^{h+1}(1-p)^{h+1} \bigl[ p - (1-p) \bigr] \\
&\; = \tbinom{n}{h} \bigl[ p(1-p) \bigr]^{h+1} (2p - 1) .
\end{aligned}
$$ {#eq-jt-step}

When $1/2 < p < 1$, the right-hand side is positive.

**Asymptotic part.** The expectation of $Y_n$ is $np$. By independence, its variance is $np(1-p)$. The majority is wrong when $Y_n \le n/2$, that is, when $Y_n$ falls short of its expectation by at least $n(p - 1/2)$. By Chebyshev's inequality,

$$
\begin{aligned}
1 - P_n &\le \Pr\bigl(|Y_n - np| \ge n(p - \tfrac12)\bigr) \\
&\le \frac{np(1-p)}{n^2 (p - \frac12)^2} = \frac{p(1-p)}{n\,(p - \frac12)^2} ,
\end{aligned}
$$

and the right-hand side tends to 0 as $n$ grows.
:::

The asymptotic part is the law of large numbers: the proportion of correct votes converges to $p$, and $p$ is greater than one half [@dietrich2021jury, §2.1]. The non-asymptotic part needs a combinatorial argument; the one above is a direct derivation that compares $n$ with $n + 2$. By @eq-jt-step, going from one voter to three adds $1 \times 0.21 \times 0.4 = 0.084$, exactly the difference between 0.784 and 0.7 in @ex-jt-three.

The theorem and its application rest on the following, and the later sections remove them one at a time:

- Independence. It allows the probabilities that several people are right or wrong to be multiplied, and it gives the variance of $Y_n$. What happens when correctness is correlated is the subject of @sec-jt-correlation and @sec-jt-independence.
- Equal competence. Both cases are written with the same $p$, which is what lets the equal binomial coefficients cancel. When competences differ, the majority can do worse than the best person in the group (@sec-jt-competence).
- $1/2 < p < 1$. The lower bound fixes the sign of @eq-jt-step; the upper bound keeps the increment from being 0, since at $p = 1$ every $P_n$ is 1.
- Everyone votes by their own judgment. This is not in the proof, which speaks only of the events $R_i$. To apply the theorem to voting, $R_i$ has to be read as "this person's vote is correct", and that assumes that everyone votes by their own judgment. When voters consider when their own vote counts, this may fail (@sec-jt-strategic).
- $n$ is odd, so there are no ties.

Ties need separate treatment. If a tie does not count as a correct majority, a correct majority of two voters requires both to be right. That has probability $p^2$, lower than one person's $p$, so the probability that the majority is right falls from one voter to two. If ties are broken by an independent toss of a fair coin, the restriction to odd numbers can be lifted [@dietrich2021jury, n. 5]. With the coin, however, the majority of $2h$ voters is exactly as reliable as that of $2h - 1$ (@exr-jt-even), so once even numbers are included, the rise is no longer strict.

The theorem does not say how fast the majority approaches 1. At $p = 0.7$, the majority of 11 voters is right with probability 0.922, and that of 101 voters with 0.999987. When $p$ is only a little above one half, far more voters are needed. At $p = 0.55$, 101 voters give 0.844 and 1001 voters 0.9992. At $p = 0.51$, 1001 voters give only 0.737.

## The competence condition {#sec-jt-competence}

**Competence below one half.** @eq-jt-step holds for every $0 < p < 1$. When $p < 1/2$, $2p - 1 < 0$, so the probability that the majority is right falls strictly with the number of voters, and the same Chebyshev argument shows that it tends to 0. At $p = 0.4$, the majority of three voters is right with probability 0.352, and that of 11 voters with 0.247: the more voters, the more surely they choose wrong. At $p = 1/2$ the increment is 0, and the probability that the majority is right stays at 1/2. Setting $p$ below 0.5 in @fig-jt-curve shows the curve turn.

Why would a person's competence be below one half? Guessing at random between two answers already gives an even chance. One explanation is that the problem itself misleads: the evidence points the wrong way, and most of those who study it carefully judge wrongly. What the majority then amplifies is the bias of the evidence. @sec-jt-independence returns to this point.

**Competences that differ.** Let three voters have competences 0.9, 0.6, and 0.6, independently of one another. The probability that the majority is right can be added up case by case. All three are right with probability $0.9 \times 0.6 \times 0.6 = 0.324$. The first is right and exactly one of the other two is right in two cases, each with probability $0.9 \times 0.6 \times 0.4 = 0.216$. The first is wrong and the other two are right with probability $0.1 \times 0.6 \times 0.6 = 0.036$. In total,

$$
0.324 + 2 \times 0.216 + 0.036 = 0.792 ,
$$

lower than the 0.9 of the most competent voter. When the first voter is right and the other two are wrong (probability $0.9 \times 0.4 \times 0.4 = 0.144$), the majority overrules a correct vote. When the first voter is wrong and the other two are right (probability 0.036), the majority corrects a wrong one. The first case exceeds the second by 0.108, exactly the difference between 0.9 and 0.792.

In general, once equal competence is dropped, more voters are no longer guaranteed to be more reliable. New members may be much less competent than existing ones, and the probability that the majority is right may fall as the group grows. If the competence of new members approaches one half fast enough, it may even tend to 1/2 [@dietrich2021jury, §3.2]. The same section points out that the asymptotic part is sturdier. The probability that the majority is right still tends to 1 as long as everyone's competence is above some fixed $1/2 + \varepsilon$. It is even enough that the average competence of the infinitely many voters is above one half. But these generalizations all keep only the asymptotic part and give up the non-asymptotic part. The three-voter example above is a case in which the non-asymptotic part fails.

**Weighting by competence.** If each person's competence is known, it is possible to do better than simple majority. Suppose the two answers A and B are equally likely beforehand, and each person's competence does not depend on which answer is correct. Suppose also that, given which answer is correct, people's judgments are independent.

::: {.derivation title="The best rule is a majority weighted by log odds"}
A set of votes has been seen. The probability that A is correct, divided by the probability that B is correct, is now called the **odds** of A against B. It equals the ratio of the probabilities of this set of votes in the two cases. If A is correct, a voter $i$ who votes A has voted correctly, and this vote occurs with probability $p_i$. A voter who votes B has voted incorrectly, with probability $1 - p_i$. If B is correct, the reverse holds. So

$$
\begin{aligned}
&\frac{\Pr(\text{A correct} \mid \text{votes})}{\Pr(\text{B correct} \mid \text{votes})} \\
&\qquad = \prod_{i \text{ votes A}} \frac{p_i}{1 - p_i} \prod_{i \text{ votes B}} \frac{1 - p_i}{p_i} .
\end{aligned}
$$

Taking logarithms and writing $w_i = \ln \bigl(p_i / (1 - p_i)\bigr)$, A is more likely to be correct if and only if

$$
\sum_{i \text{ votes A}} w_i > \sum_{i \text{ votes B}} w_i .
$$ {#eq-jt-weights}

For every set of votes, this rule picks the answer that is more probable once the votes are seen. So no rule that looks only at the votes is more accurate.
:::

In the example above, $w_1 = \ln 9 \approx 2.20$, and the weights of the other two add up to $2 \ln 1.5 \approx 0.81$. The weight of the voter with competence 0.9 exceeds the sum of the other two. The weighted majority therefore always follows that voter and is right with probability 0.9, and the two voters with competence 0.6 have no effect. With three voters, the weighted majority is either simple majority or decided by one person. With somewhat more voters, weighting can beat both at once. Take five voters with competences 0.9, 0.7, 0.7, 0.6, and 0.6. Simple majority is right with probability 0.844, the best single voter with 0.9, and the majority weighted by @eq-jt-weights with 0.905.

When competences are equal, @eq-jt-weights is simple majority. A voter whose competence is below one half gets a negative weight, and that vote should be used in reverse. This agrees with the general finding that Dietrich and Spiekermann summarize [@dietrich2021jury, §6.3]. Under a classical independence assumption, the optimal procedure in binary choices is a weighted (simple, super-, or sub-) majority rule. A voter's weight is an increasing function of competence and becomes negative for competence below one half. A super-majority rule sets the bar above one half, and a sub-majority rule below it. The sources they list include Nitzan and Paroush [@nitzan1982optimal]. They go on to say that simple majority rule can be far from optimal. In suitable circumstances it is optimal, when voters are equally competent and the two answers are equally likely beforehand. The specific form of @eq-jt-weights is the one derived above from Bayes' rule.

Weighting requires knowing each person's competence, which is hard to do in practice. Some propose leaving decisions to the few who know best. As @sec-jt-epistemic shows, one argument against this rests on exactly this point.

## Correlated votes {#sec-jt-correlation}

Independence is not broken only when voters influence one another. In a secret ballot nobody knows how the others voted, and the votes have no causal influence on one another. That does not make them probabilistically independent, because **common causes** create correlations [@dietrich2021jury, §2.2]. The common causes they list are of three kinds. One is shared evidence, such as witness reports. Another is shared language, concepts, and methods. The third is shared surroundings that are unrelated to the decision task yet affect judgment skills, such as noise or heat. They also point out that the resulting correlations are usually positive. If one person judges correctly, the common causes are more likely to favor good judgment: the evidence does not mislead, and the surroundings do not interfere. So others are more likely to be right as well. If one person is wrong, others are more likely to be wrong too.

How far two people's correctness is correlated can be measured by the probability that both are right, $r = \Pr(R_i \cap R_j)$. Under independence, $r = p^2$. The correlation coefficient of the two is

$$
\rho = \frac{r - p^2}{p(1 - p)} .
$$ {#eq-jt-rho}

### The common-cause model

To see how correlation changes the conclusion of the theorem, a concrete model is needed. The model below has a single common cause: everyone reads the same evidence.

Suppose problems are of two kinds. With probability $e$, the shared evidence points to the truth, and each person then judges correctly with probability $a > 1/2$. With probability $1 - e$, the evidence misleads, and each person then judges correctly only with probability $1 - a$. Given which kind of problem it is, people's judgments are independent. Each person's average competence is

$$
\bar p = e\,a + (1 - e)(1 - a) ,
$$

and the probability that two people are both right is $r = e\,a^2 + (1 - e)(1 - a)^2$. Since the correlation between two people's correctness comes only from "which kind of problem this is", $r > \bar p^2$. The probability that the majority is right is the binomial probability under each kind of problem, weighted by $e$:

$$
\begin{aligned}
P_n &= e \, P_n(a) + (1 - e)\, P_n(1 - a) \\
&\longrightarrow e \qquad (n \to \infty) ,
\end{aligned}
$$ {#eq-jt-cc}

where $P_n(a)$ is @eq-jt-majority for $n$ independent voters of competence $a$. When the evidence points to the truth, the more voters, the more surely the majority is right. When it misleads, the more voters, the more surely the majority is wrong. The ceiling $e$ is the probability that the evidence does not mislead.

Given an average competence $\bar p > 1/2$ and the correlation coefficient $\rho$ of @eq-jt-rho, $e$ and $a$ can be solved for uniquely. When $\rho = 0$, $e = 1$ and $a = \bar p$, which is the independent case again. When $\rho = 1$, $a = 1$ and $e = \bar p$: everyone copies the evidence, and a group is worth one person.

::: {.derivation collapsed=true title="Solving for e and a from the average competence and the correlation"}
The average competence is $\bar p = 1/2 + (2a - 1)(2e - 1)/2$. The variance of competence across problems is $e(1-e)(2a-1)^2$, and $\rho$ equals this variance divided by $\bar p(1 - \bar p)$. Using $4e(1-e) = 1 - (2e-1)^2$, this gives

$$
\begin{aligned}
2e - 1 &= \Bigl(1 + \frac{4\rho\, \bar p (1 - \bar p)}{(2\bar p - 1)^2}\Bigr)^{-1/2} , \\
2a - 1 &= \frac{2\bar p - 1}{2e - 1} .
\end{aligned}
$$
:::

::: {.example #ex-jt-cc title="A little correlation puts a ceiling on the majority"}
Let $\bar p = 0.7$ and $\rho = 0.1$. By @eq-jt-rho, $r = 0.49 + 0.1 \times 0.21 = 0.511$. Solving gives $e = 0.905$ and $a = 0.747$. The evidence points to the truth with probability 0.905, and each person is then right with probability 0.747. When the evidence misleads, it is only 0.253. The majority of 11 voters is right with probability 0.875, against 0.922 for 11 independent voters of competence 0.7. However many voters are added, the probability that the majority is right only approaches 0.905: with 101 voters and with 1001 voters it is already 0.905 (to three decimal places).
:::

@fig-jt-correlation plots @eq-jt-cc against the number of voters, with a logarithmic horizontal axis. With $\rho$ set to 0, the curve returns to the independent case and tends to 1. With $\rho$ set to 0.3, the ceiling drops to 0.812, the majority of 11 voters is right with probability 0.807, and adding voters is of almost no use.

```{figure}
//| figure: jt-correlation
//| label: fig-jt-correlation
//| fig-cap: "The probability that the majority is right in the common-cause model (@eq-jt-cc) as the number of voters changes, with a logarithmic horizontal axis. The controls set the average accuracy p̄ and the correlation ρ between two voters' correctness, and the figure solves for e and a from these two numbers. The solid black line is the common-cause model, the gray dotted line independent voters of equal competence, the thin gray line one voter, the magenta dashed line the ceiling e, and the dot 11 voters. Turning on \"Also a Beta model\" with ρ at 0.3 shows another model with the same mean and correlation (the gray dashed line) tending to a different ceiling (the thin dotted line)."
```

**The ceiling belongs to the model, not to $\bar p$ and $\rho$.** Competence need not take only two values across problems. Take another model: on each problem, competence is drawn from a Beta distribution, which can give any value between 0 and 1. Its parameters are chosen so that the average competence and the pairwise correlation coefficient are the same as above. The probability that the majority is right then tends to the probability that "competence on this problem is above one half". At $\bar p = 0.7$ and $\rho = 0.3$, the ceiling is 0.812 in the two-valued model and 0.773 in the Beta model. At $\rho = 0.02$, it is 0.976 in the two-valued model and 0.998 in the Beta model. Which model has the higher ceiling is not fixed. So measuring the average accuracy and the pairwise correlation of a group of voters is not enough to compute the ceiling on the majority. It also takes knowing how competence is distributed across problems, and in particular how many problems have misleading evidence. @sec-participants meets the same problem when several language models vote (@sec-pt-correlated).

### A sufficient condition

Can the average competence and the pairwise $r$ alone tell whether the majority is more reliable than one person? Austen-Smith and Banks restate a condition given by Ladha [@austensmith1996information, p. 39; @ladha1992condorcet]. Let the average competence of the $n$ voters be $\bar p$, and the average probability that any two of them are both right be $r$. They call $r$ the correlation, but it is the probability that both are right. If

$$
r < \hat r = \bar p - \frac{n}{n-1} \cdot \frac{1-\bar p}{\bar p} \cdot \Bigl(\bar p - \frac14\Bigr) ,
$$ {#eq-jt-ladha}

then, they say, the jury theorem goes through. The conclusion of the theorem in their sense is that "the collective performs better than any individual" [@austensmith1996information, p. 38]. That is also all that @eq-jt-ladha guarantees: the probability that the majority is right is above the average competence $\bar p$. It does not guarantee that more voters are more reliable, nor that the probability tends to 1. Take the common-cause model above with $\bar p = 0.7$ and $\rho = 0.05$. Every odd number of voters from 31 up satisfies the condition, yet the probability that the majority is right never passes the ceiling $e = 0.945$.

::: {.derivation title="Where this condition comes from"}
The derivation below is this book's own, and the expression it reaches is the same as the condition that Austen-Smith and Banks restate. The number of correct votes $Y_n$ has expectation $n\bar p$, and its variance has, on top of the independent case, a contribution from the pairwise correlations:

$$
\operatorname{Var}(Y_n) = n\bar p(1-\bar p) + n(n-1)(r - \bar p^2) .
$$

Cantelli's inequality (the one-sided Chebyshev inequality) says that the probability that a random variable falls more than $d$ below its expectation is at most $\operatorname{Var}/(\operatorname{Var} + d^2)$. Taking $d = n(\bar p - 1/2)$ gives an upper bound on the probability that the majority is wrong. Requiring this upper bound to be less than one person's probability of error, $1 - \bar p$, and solving gives exactly $r < \hat r$. So @eq-jt-ladha guarantees that the probability that the majority is right is above $\bar p$, for every joint distribution with this average competence and this average $r$.
:::

Cantelli's inequality is loose, and @eq-jt-ladha is only a sufficient condition. With few voters, even independent voters ($r = \bar p^2$) may fail it, although their majority is always better than one person (@exr-jt-ladha).

::: {.case title="What a three-to-two review is worth"}
The numbers below are constructed for teaching. Suppose each maintainer's average accuracy in judging patches of this kind is 0.7. If the five judge independently, the majority, seen before the vote, is right with probability 0.837. But the votes are in, and the result is three to two. Suppose the two answers are equally likely beforehand and competence does not depend on which answer is correct. A three-to-two majority is then right with probability exactly 0.7, the same as one person. The two votes against cancel two of the votes for, and what remains is worth one person's judgment. At four to one it is 0.927, and at five to zero 0.986.

The five maintainers read the same benchmark report and the same design note. Take $\rho = 0.1$ in this section's common-cause model. Three to two is still 0.7, four to one falls to 0.875, and five to zero is only 0.901: a five-to-zero vote may simply mean that the report misled everyone. If five more people who read the same report reviewed the patch, the probability that the majority is right would still not exceed 0.905. Getting past this ceiling takes evidence that is not shared with everyone else, for example someone actually running a crash recovery under that rare order of failures.
:::

## Four kinds of independence and shared evidence {#sec-jt-independence}

Independence always depends on what is taken as given, and the model of the previous section already raises the question. Given "which kind of problem this is", people's judgments are independent; not given it, they are correlated. Dietrich and Spiekermann treat this question systematically [@dietrich2013independent, §2]. Where this chapter cites that paper, the numbering of its sections, theorems, figures, and notes follows the working-paper version. They discuss the individuals' **opinions** $o_1, o_2, \ldots$ and the **state** $x$, the fact that is to be judged. A person judges correctly when the opinion equals the state.

Depending on what is put in the condition, independence of opinions comes in four kinds:

| | Conditional on the state | Not conditional on the state |
|---|---|---|
| **Conditional on common causes** | PI: independence given the problem (the state and all common causes) | CI: independence given all common causes |
| **Not conditional on common causes** | SI: independence given the state | UI: unconditional independence |

The table is arranged as Table 1 of their paper [@dietrich2013independent, §5]. In their Section 2 they define a common cause as a variable that affects the opinions of two or more people. One that affects only one person's opinion is that person's **private cause**. They point out that the classical jury theorem uses SI: once the state is known, one person's opinion no longer reveals anything about another's [@dietrich2013independent, §2]. In a note they explain that some statements use unconditional independence, but in a different sense. In some, the state is not treated as a random variable but takes a given value, so that the independence is in fact conditional on the state. In others, unconditional independence is applied to the correctness events rather than to the opinions [@dietrich2013independent, n. 9]. @thm-jt-condorcet applies it to the correctness events.

### The causal network decides which independence holds

Which kind of independence holds depends on the causal relations among the variables. They represent these relations by a causal network, with arrows from causes to effects. The probabilities satisfy the network's Markov condition: each variable, given its direct causes, is independent of all variables that are not its effects [@dietrich2013independent, §3].

::: {.theorem #thm-jt-causal title="Causal conditions for the four kinds of independence (Dietrich and Spiekermann)"}
Suppose the probabilities satisfy the Markov condition of a causal network, and no person's opinion is a cause of another person's opinion. Then:

1. CI holds;
2. if the state is not a common effect of several opinions (or of private causes of different opinions), PI holds;
3. if the state is the only common cause, SI holds;
4. if there are no common causes at all, UI holds.
:::

The first two parts are their Theorem 1, and the last two its corollary [@dietrich2013independent, §3]. The condition for SI is strong. Of the several networks they discuss, only one satisfies it: the one in which the state directly affects each person's opinion, with no other common cause. As long as people still read the same evidence, or are affected by the same weather, SI has no guarantee.

### Independent opinions are not independent correctness

The jury theorem needs people's **correctness** to be independent, not their opinions. How the two are related depends on whether the state is in the condition. Given the state, if people's opinions are independent, then whether each of them judged correctly is independent too, because "judging correctly" just means "the opinion equals this known state" [@dietrich2013independent, §4]. Without the state, independent opinions do not imply independent correctness. They give an example. Two people each judge 1 or 0 with probability 1/2, independently of each other. The state is determined by the two opinions: it is 1 if both judge 1, and 0 otherwise. Then the probability that both are right is 1/2, while each is right with probability 3/4, and $1/2 < 3/4 \times 3/4 = 9/16$: the two people's correctness is negatively correlated.

CI has the same problem. In one of their examples, the jurors learn that the defendant had bought cyanide beforehand. This makes them more inclined to think the defendant guilty, and it also makes it more likely that a murder really took place [@dietrich2013independent, §2]. The cyanide purchase is a common cause; the state is not. They point out that CI does not condition on the state, so it cannot be used to argue about the probability that the majority is right. The state has to be put into the condition as well, and that is PI. Choosing "Fig. 5: a cause of the state" in @fig-jt-causal shows this: given the common cause, the two opinions are independent, but their correctness is not.

@fig-jt-causal draws the six networks of their paper. For each network it sets a concrete set of probabilities and measures how far the two people's opinions and their correctness are from independent under each condition. Whatever independence the theorem does not guarantee fails under these numbers.

```{figure}
//| figure: jt-causal
//| label: fig-jt-causal
//| fig-cap: "The six causal networks of Dietrich and Spiekermann's paper (their Figures 1, 2, 3, 5, 6a, and 6b), each drawn with two people. x is the state, $o_1$ and $o_2$ are the two people's opinions, and the boxes are other causes. The \"theorem\" column follows @thm-jt-causal. The gaps in the last two columns are the largest difference between a conditional probability and the product, under example probabilities that this book sets for each network; 0 means independent. The default network is their Figure 3: the state acts on the opinions only through shared evidence c."
```

The default network is the case of shared evidence: the state $x$ affects the evidence $c$, and $c$ in turn affects the two opinions. Given $x$, the two opinions are still correlated through $c$, so SI fails; given $x$ and $c$, they are independent, so PI holds. This is exactly the position of Moot's five maintainers: the actual behavior of the patch determines what the benchmark report says, and all five read that report.

### The problem-conditional jury theorem

PI conditions on the whole problem, including whether the evidence misleads. On some problems the evidence misleads, and then most people judge wrongly. Distinguishing competence by problem as well gives their new theorem.

::: {.theorem #thm-jt-easyhard title="Problem-conditional jury theorem (Dietrich and Spiekermann)"}
Suppose PI holds, and let $a \in (1/2, 1)$. Suppose each problem is either **easy**, so that everyone judges correctly with probability $a$, or **hard**, so that everyone judges correctly with probability $1 - a$. Then, as the (odd) number of voters grows, the probability that the majority is right tends to the probability that the problem is easy. On the way it rises strictly if easy problems are more frequent than hard ones, falls strictly if they are less frequent, and stays constant if the two are equally frequent.
:::

This is their Theorem 3 [@dietrich2013independent, §4], where $a$ is written $p$. Its setting is exactly the common-cause model of @sec-jt-correlation, and the probability that the problem is easy is the $e$ there. The conclusion of the classical theorem, "tends to 1", becomes "tends to the probability that the evidence does not mislead".

This theorem is fragile. They point out what happens if the probability of being right on hard problems is not exactly $1 - a$ but some other number below one half. None of the three monotonicity conclusions then holds any longer, and more voters may do worse even if most problems are easy [@dietrich2013independent, §4]. The limit is still the probability that the problem is easy, because on easy problems the majority tends to be right and on hard problems it tends to be wrong. A numerical example: a problem is easy with probability 0.6, and each person is then right with probability 0.95. It is hard with probability 0.4, and each person is then right with probability 0.45. Each person is right with probability 0.75 on average, and most problems are easy. The majority of three voters is right with probability 0.766, higher than one person. With 11 voters it is 0.747, already lower than one person, and with 101 voters 0.662. As the number of voters goes to infinity, it tends to 0.6. As voters are added, the majority becomes certain to be wrong on hard problems, and being right on easy problems can contribute at most 0.6.

The entry "Jury Theorems" that they wrote for the *Stanford Encyclopedia of Philosophy* gives another version, which comes from another paper of theirs [@dietrich2021jury, §2.5]. In this version competence may follow any distribution, provided that it "tends to exceed" one half. That is, for every $\varepsilon > 0$, competence is at least as likely to equal $1/2 + \varepsilon$ as to equal $1/2 - \varepsilon$. The version also requires that people's correctness be independent given the common causes, and that everyone's competence be the same. Its conclusion is that the probability that the majority is right rises with the odd number of voters. The limit is the probability that competence is above one half, plus half the probability that it is exactly one half. Unless competence is always above one half, this limit is below 1 [@dietrich2021jury, §2.5, n. 10]. The numerical example above does not satisfy this condition: competence is 0.45 with probability 0.4, and 0.55 with probability 0.

Why can independence and good competence not both be required? The more facts are put in the condition, the more credible independence becomes, because the common causes are all given. But the more specific the given facts, the more likely they include a case in which the evidence misleads, and there competence is below one half. The fewer facts are put in the condition, the more credible the competence condition, but the harder independence is to satisfy. The two conditions can rarely both hold for the same set of facts [@dietrich2021jury, §2.4].

## Strategic voting {#sec-jt-strategic}

The proof of the theorem takes the events $R_i$ of voting correctly as given, and does not ask why voters vote as they do (@sec-jt-theorem). Now treat the vote itself as a choice. Everyone wants the group to choose correctly, each holds a piece of evidence that the others cannot see, and each then decides which side to vote for. Since everyone has the same goal, voting by one's own judgment seems the obvious thing to do, but it is not always the best way to vote.

### The pivotal vote

Take first an example of Feddersen and Pesendorfer [@feddersen1999elections]. Three jurors decide whether to convict a defendant. Beforehand, the defendant is as likely to be guilty as innocent. Each juror privately and independently receives a **private signal**, g (guilty) or i (innocent). If the defendant is guilty, each receives g with probability 0.8 and i with probability 0.2; if the defendant is innocent, the reverse. Each juror is willing to convict only if she believes the defendant guilty with probability greater than 0.7, and they call this number the **threshold of reasonable doubt**. If the jury had only one member, she would vote to convict on g and to acquit on i. The reason is that the defendant is guilty with probability 0.8 given g and 0.2 given i. This way of voting is as if she alone made the decision. They call it "naive voting", and point out that it is the behavioral assumption of the Condorcet-inspired literature. This chapter calls it **sincere voting**, the term of Austen-Smith and Banks below. @def-mn-manipulation also uses this term, for handing in one's true ranking; here it means voting on one's own signal alone.

They then suppose that conviction requires all three to vote to convict, that is, **unanimity**, and that the other two vote sincerely. Consider a juror who received i. Her vote decides the outcome only if the other two have both voted to convict, so she should assume that they did, that is, that both received g. With two of the three signals g and one i, the defendant is guilty with probability

$$
\frac{0.8^2 \times 0.2}{0.8^2 \times 0.2 + 0.2^2 \times 0.8} = 0.8 ,
$$

which is above 0.7. So even when she receives i, she strictly prefers to vote to convict, and sincere voting by all is not in each juror's own interest. With simple majority, two votes to convict, things are different. When her vote decides, one of the other two has voted to convict and the other to acquit, their signals cancel out, and voting on her own signal is optimal.

The reason is that a vote matters only when it is **pivotal**, that is, when the other votes are such that this vote decides the outcome [@feddersen1999elections]. If the others vote on their information, the event "my vote is pivotal" itself reveals part of their information. A voter who cares only that the group choose correctly then has to take this information into account beside her own signal. They call voting that is an optimal response to how the others vote **strategic voting**. The strategy here does not serve private gain; it comes from the shared goal of a correct group decision [@dietrich2021jury, §4.7]. It also differs from the manipulation of @sec-manipulation, where people misreport so that an alternative they prefer is elected.

### When sincere voting is an equilibrium

Austen-Smith and Banks analyze this question in a general model [@austensmith1996information, pp. 35–38]. There are two answers, A and B, exactly one of which is correct. Beforehand, A is correct with probability $\pi$ (the prior probability), the same for everyone. Each person gets 1 if the group chooses correctly and 0 otherwise, so everyone's interests are completely aligned. Each person receives a private signal, 0 or 1, and given which answer is correct, the signals are independent. If A is correct, the signal is 0 with probability $q_A$; if B is correct, it is 1 with probability $q_B$; both lie between 1/2 and 1.

They distinguish two ways of voting [@austensmith1996information, p. 36]. **Sincere voting** is voting, on one's own signal alone, for the answer that seems more likely to be correct. **Informative voting** is voting A on signal 0 and B on signal 1, so that the votes pass the signals on in full. The two differ when the prior leans far enough toward A: someone who receives 1 still thinks A more likely, and sincere voting then means voting A whatever the signal. So, they say, the jury theorem assumes not only that voting is sincere but also that sincere voting is informative. They consider only anonymous and monotone rules: it does not matter who cast a vote, and a chosen answer that gains a vote stays chosen. Every such rule can be written as: choose B if B receives at least $k$ votes, and A otherwise. Simple majority is $k = (n+1)/2$. A profile of voting strategies is called **rational** if it is a Nash equilibrium of this game. That is, given the others' strategies, nobody can raise the probability that the group chooses correctly by changing how they vote [@austensmith1996information, pp. 36–37].

If all signals were public, the best course would be to choose the answer that is more probable once the signals are seen. The more people receive 1, the more likely B is to be correct, so there is a critical number $t$. If at most $t$ people received 1, A is more likely to be correct; if more than $t$ did, B is. Each 0 multiplies the odds of A against B by $q_A/(1-q_B)$, and each 1 multiplies the odds of B against A by $q_B/(1-q_A)$; $t$ is determined by

$$
\begin{aligned}
&\Bigl(\frac{q_B}{1-q_A}\Bigr)^{t} \Bigl(\frac{1-q_B}{q_A}\Bigr)^{n-t} < \frac{\pi}{1-\pi} \\
&\qquad < \Bigl(\frac{q_B}{1-q_A}\Bigr)^{t+1} \Bigl(\frac{1-q_B}{q_A}\Bigr)^{n-t-1} .
\end{aligned}
$$ {#eq-jt-critical}

::: {.theorem #thm-jt-asb title="When informative voting is an equilibrium (Austen-Smith and Banks)"}
In the model above ($n$ odd and $n \ge 5$; signals independent given the correct answer, $q_A, q_B \in (1/2, 1)$; the $t$ of @eq-jt-critical exists; nobody considers the two answers exactly equally likely), let the rule choose B if B receives at least $k$ votes. Then:

1. Informative voting by everyone is a Nash equilibrium if and only if $k = t + 1$, that is, if the rule chooses B in exactly those cases in which B would be more likely to be correct if the signals were public.
2. If $q_A = q_B$, sincere voting is both informative and rational if and only if $k = t + 1 = (n+1)/2$, that is, if the rule is simple majority, and simple majority is then exactly the best way to pool all the signals.
:::

::: {.proof}
Suppose everyone else votes informatively. Voter $i$'s vote matters only if exactly $k - 1$ of the others vote B, that is, if exactly $k - 1$ of the other $n - 1$ received 1. The total number of people who received 1 is then $k - 1$ plus $i$'s own signal.

If $k = t + 1$: when $i$ receives 0 the total is $t$, A is more likely to be correct, and she votes A. When she receives 1 the total is $t + 1$, B is more likely to be correct, and she votes B. This is exactly informative voting, so it is a best response.

If $k > t + 1$: the total is at least $k - 1 > t$, so whatever $i$ receives, B is more likely to be correct. She should vote B even on 0, and informative voting is not a best response. If $k < t + 1$: the total is at most $k \le t$, and she should vote A even on 1. This proves part 1.

Part 2 also needs another result of theirs: when $q_A = q_B$, sincere voting is informative if and only if $t = (n-1)/2$ [@austensmith1996information, p. 37]. Together with part 1, this gives part 2.
:::

Part 1 is their Lemma 2, which does not require $q_A = q_B$; part 2 is their Theorem 1 [@austensmith1996information, p. 38]. The classical symmetric case is consistent with it: when $q_A = q_B$ and $\pi = 1/2$, $t = (n-1)/2$, and under simple majority sincere voting is both informative and rational. Counterexamples to sincere voting therefore have to be sought in asymmetry: the two signals differ in accuracy, or the prior is not 1/2.

::: {.example #ex-jt-asb title="Ladha's condition holds, yet sincere voting is not an equilibrium"}
Their Example 1: $n = 21$, $q_A = 0.7$, $q_B = 0.8$, $\pi = 1/2$ [@austensmith1996information, p. 39].

For a person who looks only at her own signal, A is correct with probability $0.35/(0.35 + 0.1) = 0.778$ on signal 0, and B is correct with probability $0.4/(0.4 + 0.15) = 0.727$ on signal 1. So sincere voting is informative. Each person votes correctly with probability $\bar p = 0.5 \times 0.7 + 0.5 \times 0.8 = 0.75$, and two people both vote correctly with probability $r = 0.5 \times 0.49 + 0.5 \times 0.64 = 0.565$, slightly above $\bar p^2 = 0.5625$. They point out that when $q_A \ne q_B$ such a correlation is unavoidable. If one person votes correctly, the correct answer is more likely to be B, on which voting correctly is easier, so another person is also more likely to vote correctly. So this example does not satisfy the independence condition of @thm-jt-condorcet. What it satisfies is Ladha's condition: by @eq-jt-ladha, $\hat r = 0.575$, so $r < \hat r$, and under sincere voting the majority is more likely to be correct than one person.

But by @eq-jt-critical, $t = 11$, while simple majority is $k = 11$, not $t + 1 = 12$. By @thm-jt-asb, sincere voting by everyone is not an equilibrium. Look concretely at a voter who receives 1. When her vote is pivotal, exactly 10 of the other 20 received 1 and 10 received 0. Counting her own, there are 11 signals of 1 and 10 signals of 0. Each 0 multiplies the odds of A against B by $0.7/0.2 = 3.5$, while each 1 multiplies the odds of B against A only by $0.8/0.3 \approx 2.67$. The ten 0s outweigh the eleven 1s, A is correct with probability 0.850, and she should vote A against her own signal. If the rule required at least 12 votes for B, informative voting would become an equilibrium.
:::

They conclude that "there exist environments where all of the explicit assumptions of the Jury Theorem are met, yet ... the implicit assumption of sincere voting prescribes irrational behavior" [@austensmith1996information, p. 41]. The "explicit assumptions" here are a condition like Ladha's that allows correlation. The general finding of the game-theoretic literature on this is that sincere voting by everyone is not an equilibrium, but that carefully adjusting the rule can make it rational again. However, the threshold that makes people vote sincerely is highly sensitive to parameters such as voters' prior probabilities of being correct and the strength of their private information. It may also vary from voter to voter [@dietrich2021jury, §4.7, n. 20].

### The unanimous jury

Back to the jury. There are now $n$ jurors, and conviction requires at least $k$ votes to convict; in terms of the previous subsection, conviction corresponds to B and the signal g to 1. Suppose everyone votes their signal. @feddersen1999elections point out that raising the share of votes needed to convict then lowers the probability of convicting an innocent defendant. Unanimity is the rule that minimizes this probability.

Their numerical example has 12 jurors, a signal accuracy of 0.8 as before, and a threshold of reasonable doubt of 0.9. With a threshold of 0.9, a juror who looks only at her own signal is only 0.8 sure even on g, and would vote to acquit. So in what follows, voting one's signal is informative voting, not sincere voting. If everyone votes their own signal, then under unanimity an innocent defendant is convicted with probability $0.2^{12} \approx 4.1 \times 10^{-9}$, and a guilty one is acquitted with probability $1 - 0.8^{12} = 0.931$. But this is not an equilibrium. When a juror who received i is pivotal, the other 11 have all voted to convict, that is, all received g. The defendant is then guilty with probability close to 1, and she will vote to convict. They point out that under unanimity, strategic jurors vote to convict on g and randomize between convicting and acquitting on i. So even in a large jury, the probability of convicting an innocent defendant does not go to 0. The probability of randomizing can be calculated.

::: {.derivation collapsed=true title="The equilibrium under unanimity"}
Suppose those who receive g always vote to convict, and those who receive i vote to convict with probability $\sigma$. If the defendant is guilty, a juror votes to convict with probability $\gamma_G = 0.8 + 0.2\sigma$; if innocent, with probability $\gamma_I = 0.2 + 0.8\sigma$. A juror who received i is pivotal only if the other $n - 1$ all vote to convict, and her odds of guilt against innocence are then

$$
\frac{0.2}{0.8} \cdot \Bigl(\frac{\gamma_G}{\gamma_I}\Bigr)^{n-1} .
$$

Write $z$ for the threshold of reasonable doubt. At $\sigma = 0$, that is, when everyone votes their signal, $\gamma_G/\gamma_I = 4$ and the odds are $4^{n-2}$; if they exceed $z/(1-z)$, she switches to convicting. At $\sigma = 1$, when everyone votes to convict, being pivotal reveals nothing, the odds are only 1/4, and she switches to acquitting. So in an equilibrium in which votes depend on signals, $\sigma$ lies between 0 and 1 and leaves her exactly indifferent between the two ways of voting. The odds then equal $z/(1-z)$:

$$
\Bigl(\frac{\gamma_G}{\gamma_I}\Bigr)^{n-1} = 4 \cdot \frac{z}{1-z} .
$$ {#eq-jt-unanimity}

At $n = 12$ and $z = 0.9$ the right-hand side is 36, $\gamma_G/\gamma_I = 36^{1/11} \approx 1.385$, and solving gives $\sigma = 0.576$. An innocent defendant is convicted with probability $\gamma_I^{12} = 0.0069$, and a guilty one is acquitted with probability $1 - \gamma_G^{12} = 0.655$.

As the jury grows, the right-hand side stays the same and $\sigma$ tends to 1. From $1 - \gamma_I = 0.8(1-\sigma)$ and $1 - \gamma_G = 0.2(1-\sigma)$ it follows that $n \cdot 0.8(1-\sigma) \to \tfrac43 \ln 36$. So the probability $\gamma_I^{n}$ of convicting an innocent defendant tends to $36^{-4/3} \approx 0.0084$. The probability of acquitting a guilty one tends to $1 - 36^{-1/3} \approx 0.697$.

Unanimity also has a trivial equilibrium: everyone votes to acquit, and then nobody's vote is pivotal.
:::

Under unanimity, a jury of 6 convicts an innocent defendant with probability 0.0053, and a jury of 12 with 0.0069. As the jury grows without bound, the probability tends to 0.0084, a limit this book derived from their model. The abstract of their 1998 paper reports that unanimity may lead to a high probability of both kinds of error. It adds that the probability of convicting an innocent defendant may even increase with the size of the jury [@feddersen1998convicting].

How does unanimity compare with other rules? Their Figure 1 plots the equilibrium error probabilities for 12 jurors and a threshold of 0.9, for numbers of votes needed to convict $k$ from 1 to 12 [@feddersen1999elections]. This book solves the same model for the equilibria in which all jurors use the same strategy and votes depend on signals. The odds when pivotal change monotonically with the probability of randomizing, so there is at most one such equilibrium, and where there is none, nobody votes to convict. The recalculation gives the following. At $k = 7$, simple majority, voting one's signal is itself an equilibrium. An innocent defendant is convicted with probability 0.0039, and a guilty one is acquitted with probability 0.019. At $k = 8$, an innocent defendant is convicted with probability 0.0011, and a guilty one is acquitted with probability 0.067. They point out that both error probabilities are higher for unanimity than for simple majority. They add that $k = 8$ gives an innocent defendant the best protection while still convicting a guilty one with positive probability.

Of the 24 numbers printed in the figure, 20 agree with this book's recalculation (rounded or truncated to the digits printed in the figure). The four that do not are listed in the box below; the cause has not been found, and they do not affect the conclusions above. @fig-jt-unanimity plots the recalculated results.

::: {.note collapsed=true title="The four numbers that do not match their Figure 1"}
| $k$ | Error | This book's recalculation | In the figure |
|---|---|---|---|
| 2 | innocent convicted | 0.01956 | 0.0159 |
| 3 | innocent convicted | 0.03334 | 0.034 |
| 5 | innocent convicted | 0.01848 | 0.019 |
| 11 | guilty acquitted | 0.41130 | 0.42 |

At $k = 2$, 3, and 11, no probability of randomizing gives both numbers printed in the figure at once; at $k = 5$ one does, but it is not an equilibrium.
:::

```{figure}
//| figure: jt-unanimity
//| label: fig-jt-unanimity
//| fig-cap: "Feddersen and Pesendorfer's jury model: beforehand, the defendant is as likely to be guilty as innocent, and the signal accuracy is 0.8. Above: the probability that a guilty defendant is acquitted; below: the probability that an innocent defendant is convicted; the two vertical axes have different scales. The horizontal axis is the number of votes needed to convict, k, and the current rule is in magenta. The values are the symmetric equilibria in which votes depend on signals, computed by this book, and correspond to Figure 1 of their 1999 paper [@feddersen1999elections]. The controls change the number of jurors, k, and the threshold of reasonable doubt; switching to \"vote their signal\" shows the error probabilities when everyone votes their signal."
```

::: {.case title="A review with a veto"}
The numbers below are constructed for teaching. Suppose Moot requires that a patch changing the storage engine be approved by all five maintainers before it is merged. Each maintainer reviews it independently and reaches the correct conclusion with probability 0.8. Before review, a patch of this kind is as likely to be safe as unsafe, and each maintainer approves only if she thinks the patch safe with probability above 0.9. This is the same as the jury model above: merging corresponds to conviction, and an unsafe patch to an innocent defendant.

If everyone states their own review conclusion, an unsafe patch is merged with probability $0.2^5 \approx 0.0003$, and a safe patch is blocked with probability $1 - 0.8^5 = 0.672$. But a maintainer with doubts will reflect that her veto matters only if the other four all approve. The odds that the patch is safe are then $4^3 = 64$, a probability of about 0.985, which is above 0.9, so she will approve. In equilibrium, a maintainer with doubts approves with probability 0.18. An unsafe patch is merged with probability 0.0046, more than ten times as often as when everyone states their review conclusion. A safe patch is blocked with probability 0.593.

So the safety computed on the assumption that everyone states their review conclusion overstates the protection a veto gives. It is still a tradeoff, though. With a rule of at least four approvals out of five, stating one's review conclusion is itself an equilibrium. Compared with that rule, the veto merges fewer unsafe patches (0.0046 against 0.0067), at the cost of blocking more than twice as many safe patches (0.593 against 0.263). Setting the number of jurors to 5 in @fig-jt-unanimity shows these numbers. All this presumes that the maintainers reason this way, and the next paragraph explains why that is uncertain.
:::

How real is strategic voting? There are three very different objections [@dietrich2021jury, §4.7]. First, voters may be boundedly rational, and unable or unwilling to reason this way. Second, changing the decision procedure, for example by introducing deliberation before the vote, can make strategic voting less likely. Third, voters may also care about the act of voting itself, for example about being sincere. In sufficiently large groups the probability of being pivotal is small, and a small expressive concern is then enough to make sincere voting rational. So, they conclude, strategic voting "may well be a game-theoretic artifact of ascribing purely instrumental preferences to voters." @feddersen1999elections describe several studies that were unpublished at the time. Some observed strategic voting in laboratory experiments, along with errors by the subjects. Others showed that changing the rules can make sincere voting an equilibrium. Their conclusion is that it is premature to argue on this basis for changing jury institutions.

## The argument of epistemic democracy {#sec-jt-epistemic}

In political philosophy, the jury theorem is often used to defend democracy. One family of arguments holds that the value of democracy lies at least partly in its being more likely to reach correct decisions. The position that takes this view is called **epistemic democracy**. The best-known of these arguments uses the jury theorem directly. Of two alternatives, one is correct. Each voter is more likely to be correct than wrong, so the majority is also more likely to be correct. The more people vote, the more likely the majority is to be correct. More people vote in a democracy than under any other regime, so it is best able to produce correct outcomes [@peter2023political, §4.1].

Each step of this argument has been examined in a section of this chapter.

- The alternatives are right or wrong. The jury theorem requires correctness facts that are process-independent. That is, what is correct must not depend on the size of the group, on how it deliberates, or on how votes are aggregated. Critics often question the very notion of correctness. Some doubt that political, moral, and other evaluative decisions have the normative facts that correctness needs, facts about what ought to be done or what is better [@dietrich2021jury, §4.1]. The same section points out that in politics the real problem often lies not in the absence of correctness facts but in ambiguously defined decision problems. In a presidential election, for example, is the question who best promotes the public good, or who best satisfies the voters' preferences?
- Each person does better than chance. On problems where the evidence misleads, competence is below one half, and the more voters, the more surely they choose wrong (@sec-jt-competence, @thm-jt-easyhard).
- People are independent. Shared sources of information make the probability that the majority is right stop at a ceiling that no number of voters can pass (@sec-jt-correlation).
- Everyone votes sincerely. Even when everyone cares only that the group choose correctly, sincere voting may not be an equilibrium (@sec-jt-strategic).

Even among proponents of epistemic democracy, the value of the jury theorem is disputed [@dietrich2021jury, §6.1]. As that section reports, some treat it as a central tool for justifying democracy, Landemore among them [@landemore2013democratic]. Others disagree. Richardson rejects the independence assumption. Estlund rejects the competence assumption and dismisses the Condorcet jury theorem as providing "too shaky a basis" [@estlund2008democratic, p. 223].

Estlund also rejects **epistocracy**, decision by small bodies of competent citizens [@dietrich2021jury, §3.2]. As the same section reports, he grants that some individuals can be more competent than others. But he holds that competence levels cannot be identified beyond reasonable doubt, and that individuals excluded from decision-making could rightfully object to being ruled by others. This can be set beside the weighted rule of @sec-jt-competence. For weighting to be more accurate than one person, one vote, each person's competence must first be known. What he questions is precisely the step of "knowing" (the book's inference).

Peter reports that, besides the jury theorem, the main alternative way to defend the epistemic value of democracy is diversity. Drawing on work by Hong and Page, Landemore argues that democratic decision-making brings together diverse perspectives. So it can outperform decision-making by less diverse groups, such as groups of experts [@peter2023political, §4.1]. What Hong and Page's theorem says, and what criticism it has met, is the subject of @sec-mc-diversity. Epistemic democracy places the value of a procedure in the outcomes it reaches, whereas the tradition of @sec-legitimacy places it in the procedure itself. How the two positions deal with a fair procedure that reaches an outcome that looks wrong is discussed in @sec-lg-tension.

## Limits: an isolated question, judgments formed in advance {#sec-jt-limits}

**An isolated yes-or-no question.** The jury theorem deals with a single question with two answers, one of which is true. Actual decisions often consist of several interrelated judgments, and the majorities on the separate votes may contradict one another when put together; see @sec-judgment.

**Judgments formed before the vote.** The voters of this chapter form their judgments privately and vote at the same time, without seeing each other's votes. When people watch one another, state their views in turn, or deliberate before they vote, the sources of their judgments change. Deliberation adds common causes to people's judgments and so undermines unconditional independence. But as long as these common causes are put into the condition, independence conditional on them is not broken by deliberation. That deliberation may widen the basis of judgments and raise individual competence is a conjecture. It may also spread misleading evidence to everyone and set off opinion cascades, in which people follow those before them one after another [@dietrich2021jury, §4.5]. @sec-influence takes up people who watch one another, and @sec-discussion people who deliberate. Whether the errors of language models that vote are correlated, and how much, is discussed in @sec-pt-correlated. What structures preserve enough independence is an open question (@sec-epilogue-open).

**The ceiling depends on a quantity that is hard to measure.** @sec-jt-correlation showed what sets the ceiling on the majority when there are common causes. It is how competence is distributed across problems, in particular how many problems have misleading evidence. The average accuracy and the pairwise correlation can be estimated from past votes. To estimate this distribution, one must know for each problem whether the evidence misled, and that is often known only after the answer comes out. Moot's question about the patch has one advantage: the answer can be confirmed by experiment. Actually running a crash recovery under that order of failures yields evidence that the reviewers do not share.

::: {.frontier}
**Settled.**

- Suppose people are independent and have the same competence. If it lies between one half and 1, the probability that the majority is right rises strictly with the odd number of voters and tends to 1. If it is below one half, that probability falls strictly and tends to 0 (@thm-jt-condorcet, @sec-jt-competence).
- Suppose competences are known, the two answers are equally likely beforehand, and judgments are independent given the correct answer. The majority weighted by log odds is then the best rule that looks only at the votes (@eq-jt-weights).
- Under the Markov condition, the causal structures that guarantee each of the four kinds of independence are known (@thm-jt-causal).
- Suppose PI holds and each problem is either easy (everyone right with the same probability $a > 1/2$) or hard (everyone right with probability $1 - a$). As the odd number of voters grows, the probability that the majority is right tends to the probability that the problem is easy (@thm-jt-easyhard).
- In Austen-Smith and Banks's model, informative voting is an equilibrium if and only if the rule chooses B in exactly the cases in which B would be more likely to be correct if the signals were public (@thm-jt-asb). In Feddersen and Pesendorfer's model with 12 jurors and a threshold of 0.9, unanimity makes both kinds of error more often than simple majority.

**Disputed.**

- Whether political questions have right answers that do not depend on the procedure, and whether the jury theorem can justify the authority of democratic procedures (@sec-jt-epistemic).
- Whether voters actually vote strategically. Strategic voting has been observed in the laboratory, and so have errors. There is also the view that it may be only an artifact of assuming that voters care only about outcomes (@sec-jt-strategic).
- Whether unanimity should be dropped from jury institutions. The model gives reasons against it, and the authors of the model consider it premature to change institutions on this basis (@sec-jt-strategic).

**Unknown.**

- In a given field, what share of problems have misleading evidence, and hence what the ceiling on the probability that the majority is right is (@sec-jt-correlation).
- How to model the dependence between voters in adequate, transparent, and tractable ways remains a central challenge for jury theorem research [@dietrich2021jury, §3.3].
:::

## Further reading {#sec-jt-reading .unnumbered}

- @dietrich2021jury is the entry "Jury Theorems" in the *Stanford Encyclopedia of Philosophy*. It covers most of this chapter and also discusses generalizations that this chapter does not touch, such as more than two alternatives and the aggregation of estimates. It is the place to start further reading.
- @dietrich2013independent is the original paper on the four kinds of independence and causal networks. Read it to see why each network in @fig-jt-causal does or does not guarantee a given kind of independence.
- @austensmith1996information re-examines the jury theorem from the standpoint of rational voting. Besides the two models this chapter covers (the paper's model I and model II), it has a model III with both public and private signals.
- @feddersen1999elections is a short paper that makes the problem of unanimity clear with the three-juror example and the figure for a 12-member jury, and also describes research on experiments and on deliberation. The full model is in @feddersen1998convicting.
- @peter2023political is the entry "Political Legitimacy" in the *Stanford Encyclopedia of Philosophy*; its Section 4 surveys the debate between epistemic democracy and proceduralism, which rests the legitimacy of a decision on the procedure itself.

## Exercises {#sec-jt-exercises .unnumbered}

::: {.exercise #exr-jt-even title="Settling ties with a coin"}
Suppose people are independent, all with competence $p$, and a tie is settled by tossing an independent fair coin. Show that for every $h \ge 1$, the probability that the majority of $2h$ voters is right equals that for $2h - 1$ voters. Hint: look first at the first $2h - 1$ voters, then add voter $2h$.

::: solution
Let $Y$ be the number of correct votes among the first $2h - 1$ voters. If $Y \ge h + 1$, the majority is right whatever voter $2h$ votes; if $Y \le h - 2$, it is wrong either way. Only two cases are affected by the newcomer. If $Y = h$, the majority of the first $2h - 1$ is right. If the newcomer then votes wrongly, there is a tie, and the probability that the majority is right falls from 1 to 1/2, a loss of $(1-p)/2$. If $Y = h - 1$, the majority of the first $2h - 1$ is wrong. If the newcomer then votes correctly, there is a tie, and the probability that the majority is right rises from 0 to 1/2, a gain of $p/2$. So

$$
\begin{aligned}
P_{2h} - P_{2h-1} = &-\Pr(Y = h)\,\frac{1-p}{2} \\
&+ \Pr(Y = h-1)\,\frac{p}{2} .
\end{aligned}
$$

Here $\Pr(Y = h) = \binom{2h-1}{h} p^{h} (1-p)^{h-1}$ and $\Pr(Y = h - 1) = \binom{2h-1}{h-1} p^{h-1} (1-p)^{h}$. The two binomial coefficients are equal, both terms equal $\binom{2h-1}{h} p^h (1-p)^h / 2$, and the difference is 0. The proof does not use $p > 1/2$. For $h = 1$, a direct check: both are right with probability $p^2$, and half the probability of one right and one wrong adds $p(1-p)$, for a total of $p$.
:::
:::

::: {.exercise #exr-jt-ladha title="Independent voters and Ladha's condition"}
Suppose everyone's competence is $p$, so that $\bar p = p$ in @eq-jt-ladha. (1) Show that the bound can be written as

$$
\hat r - p^2 = \frac{1-p}{p}\Bigl[\Bigl(p - \frac12\Bigr)^2 - \frac{p - \frac14}{n-1}\Bigr] .
$$

(2) Let $p = 0.75$, and let people be independent, so that $r = p^2$. For which odd $n$ does $r < \hat r$ hold? (3) For the $n$ that fail this condition, is the majority of independent voters still more reliable than one person?

::: solution
(1) By @eq-jt-ladha,

$$
\begin{aligned}
\hat r - p^2 &= p(1-p) \\
&\quad - \frac{n}{n-1}\cdot\frac{1-p}{p}\Bigl(p - \frac14\Bigr) \\
&= \frac{1-p}{p}\Bigl[p^2 - \frac{n}{n-1}\Bigl(p - \frac14\Bigr)\Bigr] .
\end{aligned}
$$

Since $\frac{n}{n-1} = 1 + \frac{1}{n-1}$ and $p^2 - p + \frac14 = (p - \frac12)^2$, the expression in brackets is the required one.

(2) At $p = 0.75$ the expression in brackets is $0.0625 - 0.5/(n-1)$, which is positive if and only if $n - 1 > 8$. So $r < \hat r$ for odd $n \ge 11$. At $n = 9$, $\hat r = p^2$, and the strict inequality fails; for $n \le 7$, $\hat r < p^2$. For example, at $n = 3$, $\hat r = 0.5$, which is below $p^2 = 0.5625$.

(3) Yes. By @thm-jt-condorcet, for independent voters with $1/2 < p < 1$, the majority of any odd number of voters greater than 1 is more reliable than one person. With three voters, for example, it is right with probability 0.84375. Ladha's condition is only a sufficient condition. This book derived it from the loose Cantelli inequality, and with few voters it is too conservative.
:::
:::

::: {.exercise #exr-jt-three-jurors title="Unanimity with three jurors"}
Return to the example at the start of @sec-jt-strategic. There are three jurors, and the defendant is beforehand as likely to be guilty as innocent. The signal accuracy is 0.8, the threshold of reasonable doubt is 0.7, and conviction requires unanimity. The text has shown that everyone voting their signal is not an equilibrium. (1) Suppose jurors who receive g always vote to convict. Those who receive i do so with probability $\sigma$. Use @eq-jt-unanimity to find $\sigma$ in equilibrium. (2) Find the probability that an innocent defendant is convicted and the probability that a guilty one is acquitted. Compare them with the case in which everyone votes their signal. You can check the results in @fig-jt-unanimity.

::: solution
(1) With $n = 3$ and $z = 0.7$, the right-hand side of @eq-jt-unanimity is $4 \times 0.7/0.3 = 28/3$, so $\gamma_G/\gamma_I = \sqrt{28/3} \approx 3.055$. Solving $0.8 + 0.2\sigma = 3.055\,(0.2 + 0.8\sigma)$ gives $\sigma \approx 0.084$. A juror who receives g and is pivotal has odds of guilt of $4 \times 28/3$, far above $0.7/0.3$, so she does vote to convict.

(2) $\gamma_I = 0.2 + 0.8\sigma \approx 0.267$, so an innocent defendant is convicted with probability $\gamma_I^3 \approx 0.0191$; $\gamma_G = 0.8 + 0.2\sigma \approx 0.817$, so a guilty one is acquitted with probability $1 - \gamma_G^3 \approx 0.455$. When everyone votes their signal, the two probabilities are $0.2^3 = 0.008$ and $1 - 0.8^3 = 0.488$. Strategic voting more than doubles the probability that an innocent defendant is convicted, and slightly lowers the probability that a guilty one is acquitted.
:::
:::
