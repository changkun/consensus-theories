---
status: done
synopsis: "The squared error of the average equals the average of the individual squared errors minus the variance of the estimates, and a bias the individuals share stays in the average. The surprisingly popular method, prediction markets, and forecasting tournaments each have their own conditions and evidence. The theorem that \"diversity trumps ability\", the criticism of it, and simulations on changed landscapes are set side by side."
brief:
  question:
    - "On a question with a definite answer, how should the estimates of many people be aggregated, and under what conditions does each method work?"
  ideas:
    - "The squared error of the average equals the average of the individual squared errors minus the variance of the estimates; a shared bias stays in the average (@sec-mc-averaging)."
    - "Comparing actual votes with predicted votes can pick the right answer when the majority is wrong, provided that the respondents predict by the correct model (@sec-mc-sp)."
    - "Under risk neutrality a price can be read as a probability; trading needs disagreement, and on events of small probability a market may be inaccurate (@sec-mc-markets)."
    - "The theorem that \"diversity trumps ability\" has a counterexample that the two sides read differently; how to interpret the simulation results is disputed, and the results depend on the landscape (@sec-mc-diversity)."
  evidence:
    - "**Theorem:** The error decomposition; on a binary question the surprisingly popular method picks the actual state (@thm-mc-identity, @prop-mc-sp)."
    - "**Experiment:** In a two-year forecasting tournament, randomly assigned training and teaming lowered individuals' Brier scores; the top 2%, selected by their first-year results, outperformed all other groups (@sec-mc-forecasters)."
    - "**Counterexample:** Four points and three problem solvers satisfy the printed Assumptions 0 to 3; Thompson and Page disagree on whether it refutes the theorem (@ex-mc-thompson)."
  open:
    - "**Unknown:** How well futarchy works as a decision rule had not been tested when the two sources were written (@sec-mc-futarchy)."
    - "**Limit:** Every mechanism assumes that the question has an actual answer, and markets and the selection of forecasters also require that it can be checked afterward; when a question concerns only what each person wants, what is aggregated is preferences (@sec-mc-limits)."
sources:
  - "Galton 1907"
  - "Wallis 2014"
  - "Dalkey, Helmer 1963"
  - "Graefe, Armstrong 2011"
  - "Prelec, Seung, McCoy 2017"
  - "McCoy, Prelec 2017"
  - "Wolfers, Zitzewitz 2004"
  - "Hanson 2013"
  - "Mellers et al. 2014"
  - "Hong, Page 2004"
  - "Thompson 2014"
  - "Page 2015"
  - "Thompson 2015"
  - "Grim et al. 2019"
  - "Singer 2019"
---
# Mechanisms for aggregating information: the diversity debate and the tools at hand {#sec-mechanisms}

The maintainers of Moot (this book's fictional distributed key-value database project, see @sec-prologue-case) often have to answer questions that have definite answers: how many days a data migration will take, or which of two fixes really removes a defect. The four preceding chapters show how groups go wrong on questions of this kind. The independence that the jury theorem requires is broken by shared evidence (@sec-jury). When propositions are logically connected, taking the majority on each proposition separately can produce a contradiction (@sec-judgment). After seeing one another's judgments, people may drift off course together (@sec-influence); and discussion favors information that everyone knows (@sec-discussion).

This chapter discusses ways of aggregating. Each has a rule that can be written down: average the separate estimates; compare actual votes with predicted votes; let people trade contracts conditional on events; select, train, and combine forecasters. For each, the chapter says under what conditions it works, what kind of evidence supports it, and how strong that evidence is. The second-to-last section takes up a widely repeated claim, that diversity trumps ability, and sets three things side by side: a mathematical theorem, the criticism of it, and simulations in which the structure of the problem is changed. The last section is also the comparison section of @sec-part-truth.

## Why averaging works {#sec-mc-averaging}

When many people each estimate the same number, the average of their estimates may be closer to the true value than most of the individuals are; @sec-si-experiments calls this the wisdom of crowds, and Lorenz et al. there use the geometric mean. This section first looks at a classic set of data and then proves an identity. The identity shows in what sense the average is no worse than the individuals are on average, and what it does not guarantee.

In 1907, Galton reported on a weight-judging competition at a livestock show in the west of England. Competitors paid 6 pence for a card and wrote down the weight of a fat ox once slaughtered and dressed. After 13 cards that were defective or illegible had been removed, 787 remained. Following the principle of "one vote one value", Galton took the median as the judgment of the crowd and called it "the middlemost estimate": every other estimate is judged too low or too high by a majority of the voters. The median he reported was 1207 pounds and the dressed weight of the ox was 1198 pounds, so the judgment of the crowd was 9 pounds too high, or 0.8% [@galton1907vox, p. 450]. By his table, the first quartile was 1162 pounds and the third 1236 pounds: a quarter of the estimates were more than 45 pounds below the median, and another quarter more than 29 pounds above it [@galton1907vox, table on p. 450]. One sentence of his text has high and low the wrong way round; the figures here follow the table and the −3.7% and +2.4% that he gives next [@galton1907vox, p. 450]. More than a hundred years later, Wallis checked Galton's working notes. The two quartiles are correct, the 197th and the 591st in order; the median, the 394th, is 1208 pounds. The dressed weight that the organizers of the competition reported by letter was 1197 pounds, so the median was in fact 11 pounds too high [@wallis2014revisiting, §2]. Two weeks after the article appeared, a reader wrote to *Nature* asking Galton to report the arithmetic mean as well; in his reply Galton gave the mean of all the estimates, 1197 pounds. Against the dressed weight, the error of the mean is zero [@wallis2014revisiting, §3].

That the average of one competition landed exactly on the true value says little about how accurate an average is in general. The identity below shows what the error of the average depends on. Suppose $n$ people estimate the same quantity, the true value is $\theta$, person $i$'s estimate is $x_i$, and the average of the estimates is $\bar x = \frac1n \sum_i x_i$.

::: {.theorem #thm-mc-identity title="Error decomposition"}
For any real numbers $x_1, \ldots, x_n$ and $\theta$,
$$
(\bar x - \theta)^2 = \frac1n \sum_{i=1}^n (x_i - \theta)^2 - \frac1n \sum_{i=1}^n (x_i - \bar x)^2 .
$$ {#eq-mc-identity}
The left side is the squared error of the average. The first term on the right is the average of the individual squared errors, and the second is the variance of the estimates (divided by $n$, not $n - 1$), which measures how far the estimates disagree.
:::

::: {.proof}
For each $i$, $x_i - \theta = (x_i - \bar x) + (\bar x - \theta)$. Square both sides and average over $i$:
$$
\begin{aligned}
\frac1n \sum_i (x_i - \theta)^2 ={}& \frac1n \sum_i (x_i - \bar x)^2 \\
&+ \frac{2(\bar x - \theta)}{n} \sum_i (x_i - \bar x) + (\bar x - \theta)^2 .
\end{aligned}
$$
By the definition of $\bar x$, $\sum_i (x_i - \bar x) = 0$, so the middle term vanishes. Rearranging gives @eq-mc-identity.
:::

Lorenz et al. call it the diversity prediction theorem: collective error plus group diversity equals the average individual error. For the theorem they cite two places, p. 211 of Page's book [@page2007difference] and an article by Krogh and Vedelsby on ensembles of neural networks; they also say that the proof is elementary [@lorenz2011social, Materials and Methods].

The proof uses only the definition of the average and algebra. It does not use that the estimates are independent, that they are centered on the true value, or how they were produced: it holds for any set of numbers, the table below included. Two consequences follow. First, the squared error of the average is no larger than the average of the individual squared errors, with equality if and only if all the estimates are the same. Second, for the same individual errors, the more spread out the estimates, the more accurate the average. The identity does not say that the average beats the most accurate person, nor that the error of the average is small. Nor does it say that the average is more accurate than most people. In @sec-si-experiments the estimates of Lorenz et al. are right-skewed, and the arithmetic mean is closer to the true value than an individual's initial estimate in only 21.3% of the cases [@lorenz2011social, Results]. When the estimates are right-skewed, a few very large estimates pull the average up, and pull the average of the individual squared errors up even further; the identity holds all the same.

::: {.example #ex-mc-moot title="The error decomposition of five estimates"}
The numbers below are constructed for teaching. The five maintainers of @sec-si-wise estimate how many days a migration will take and give 14, 8, 10, 9, and 11, an average of 10.4 days. Suppose the migration actually took 10 days.

| Maintainer | Estimate $x_i$ | $(x_i - \theta)^2$ | $x_i - \bar x$ | $(x_i - \bar x)^2$ |
|---|---|---|---|---|
| 1 | 14 | 16 | 3.6 | 12.96 |
| 2 | 8 | 4 | −2.4 | 5.76 |
| 3 | 10 | 0 | −0.4 | 0.16 |
| 4 | 9 | 1 | −1.4 | 1.96 |
| 5 | 11 | 1 | 0.6 | 0.36 |
| Average | 10.4 | 4.4 | 0 | 4.24 |

The squared error of the average is $(10.4 - 10)^2 = 0.16 = 4.4 - 4.24$. Four of the five are farther from the true value than the average; maintainer 3 guessed it exactly and does better than the average.
:::

The default state of @fig-mc-error is this example. Shift all five estimates two days later (press "All +1 day" twice): the variance stays at 4.24, the average of the individual squared errors rises to 10, and the squared error of the average rises to $2.4^2 = 5.76$. The shared shift goes entirely into the average.

```{figure}
//| figure: mc-error
//| label: fig-mc-error
//| fig-cap: "The error decomposition. On the number line are the five estimates (circles), their average (solid triangle), and the true value (green dashed line). The bar below is the average of the individual squared errors; its left segment is the squared error of the average and its right segment the variance of the estimates. The bar is drawn at a fixed scale on which its full length stands for 12, and the scale shrinks only beyond 12; when the five estimates move together, the whole bar grows longer. Press and drag on the number line, and the estimate nearest to where you pressed moves with it; you can also use the slider of each estimate and the True duration slider. \"All +1 day\" and \"All −1 day\" move the five estimates together, and a button is unavailable once an estimate has reached that end of the line; \"The chapter's example\" restores the numbers of @ex-mc-moot. The values are computed by @eq-mc-identity, and the numbers are constructed for teaching."
```

When does averaging not help? Suppose each estimate is $x_i = \theta + \delta + e_i$, where $\delta$ is a bias shared by everyone and the $e_i$ are independent, with mean zero and variance $\sigma^2$. Then the expectation of $\bar x$ is $\theta + \delta$, its variance is $\sigma^2/n$, and its expected squared error is $\delta^2 + \sigma^2/n$ (the book's derivation). As the number of people grows, the independent errors of individuals average out, but the shared bias $\delta$ does not shrink at all. The entry "Jury Theorems" in the *Stanford Encyclopedia of Philosophy* writes averaging as a jury theorem. If, given the true value, the estimates are independent, identically distributed, and have the true value as their expectation, the average converges to the true value with probability 1. The authors point out that independence and identical distribution can be weakened considerably, but the suspicious condition of unbiasedness is essential [@dietrich2021jury, §5.3]. As for where a shared bias comes from, @sec-jt-correlation lists the common causes: the same evidence, the same methods, the same surroundings. Mutual influence works on the second term instead, and the two sets of experiments in @sec-si-experiments reach different conclusions. In the experiments of Lorenz et al., diversity fell sharply after people saw others' estimates, and the collective error did not fall significantly [@lorenz2011social, Results]. In the decentralized networks of Becker et al., the standard deviation of the estimates fell by 43%, yet the errors of both the mean and the median became smaller [@becker2017network, Results]. By @eq-mc-identity, less disagreement does not by itself improve the average; it does so only if the average individual error falls by more.

::: {.case title="Estimating separately first, or discussing first"}
The situation below is constructed for teaching. The maintainers are to estimate how many days the next migration will take. One way is for the five to write down their estimates separately and reveal them only once all are in. By @thm-mc-identity, the squared error of the average of the five numbers is no larger than the average of the five squared errors; with the numbers of @ex-mc-moot, it is 0.16 against 4.4. The other way is to discuss first, as in @sec-si-wise: the five adjust again and again around the opinion leader and stop at 12.5 days, a squared error of 6.25, larger even than the average of the five squared errors. Estimating separately first guards only against mutual influence. If all five estimate from the same benchmark, and that benchmark leaves out some cost, the five estimates will all be too low together, and the average will be too low by the same amount.
:::

### Averaging after feedback: the Delphi method {#sec-mc-delphi}

Can people see one another's results after estimating separately, and then revise? The Delphi method is a controlled way of doing this. It came out of a RAND Corporation project on expert opinion [@dalkey1963experimental, p. 1], and @sec-ds-remedies lists it among the remedies. As Dalkey and Helmer describe it, the experts are questioned individually and repeatedly, by interview or questionnaire, and direct confrontation of the experts with one another is avoided. Its object, they say, is to obtain the most reliable consensus of opinion of a group of experts through a series of questionnaires interspersed with controlled opinion feedback [@dalkey1963experimental, p. 1]. Bang and Frith summarize its classic form: members privately outline their opinion and rationale and pass them to a moderator. The moderator collates an anonymized summary and presents it to all the members, who may then revise their opinions; this is repeated until the opinions converge or a pre-specified stop criterion is reached [@bang2017making, §8.2.4].

The experiment that Dalkey and Helmer report had 7 experts and 5 rounds of questionnaires, roughly one a week. The question asked the experts to take the viewpoint of a Soviet strategic planner and estimate the number of A-bombs required to reduce US munitions output by a prescribed amount [@dalkey1963experimental, pp. 1, 5]. @tbl-mc-delphi shows how the estimates changed. In the answers of the last round, the ratio of the largest to the smallest was about 3 to 1. The authors then replaced, in each estimate, the number of bombs needed per factory by the median of the seven, and after this correction the ratio was about 2 to 1 [@dalkey1963experimental, pp. 4–5]. They also concede that the correction may seem plausible but ought to rest on a firmer theoretical basis [@dalkey1963experimental, p. 17].

::: {.table #tbl-mc-delphi title="Numbers of bombs estimated in the experiment of Dalkey and Helmer"}
| Answers | Smallest | Median | Largest | Ratio of largest to smallest |
|---|---|---|---|---|
| First round | 50 | 200 | 5,000 | 100 to 1 |
| Last round | 159 | 255 | 494 | about 3 to 1 |
| After the authors' correction | 167 | 276 | 360 | about 2 to 1 |

The numbers are from Table 1 of the paper [@dalkey1963experimental, pp. 4–5].
:::

This question has no answer that can be checked, so the experiment shows that the estimates converged, not that they were accurate. Among the shortcomings the authors list, two more bear on this chapter. The experts' responses were not strictly independent, because their other work required contact with one another. And the information that experts supplied was selected by the experimenters before it was passed on to the others, which inevitably steered the answers to some degree [@dalkey1963experimental, p. 16].

Accuracy has to be compared on questions that have answers. Graefe and Armstrong report the review by Rowe and Wright: among studies comparing the Delphi method with unconstrained discussion, Delphi was more accurate in 5, less accurate in 1, and tied in 2. Leaving out two studies that did not analyze the accuracy of quantitative judgments, they get 3 to 1, still with 2 ties. They also report that Woudenberg's review found a slight advantage for the Delphi method [@graefe2011comparing, p. 5]. In their own laboratory they compared four approaches: face-to-face discussion, nominal groups (estimate separately, discuss, then estimate separately again), the Delphi method, and prediction markets. In all, 227 students were randomly assigned to 44 groups, 11 for each approach, and answered 10 general-knowledge questions that asked for percentage estimates; the questions did not involve information highly dispersed among the participants [@graefe2011comparing, abstract, pp. 2, 7]. The Delphi groups did two rounds, in each writing down an estimate and a confidence interval, with optional comments; the median of the second round was the result [@graefe2011comparing, p. 8]. @tbl-mc-graefe gives their main results.

::: {.table #tbl-mc-graefe title="Mean absolute error of four approaches on 10 estimation questions (the laboratory experiment of Graefe and Armstrong)"}
| Approach | Mean absolute error | Against face-to-face discussion (question by question) |
|---|---|---|
| Delphi method | 5.62 | more accurate on 2 questions, no significant difference on the rest |
| Nominal group | 5.92 | more accurate on 1 question, less accurate on 1 |
| Prediction market | 7.07 | less accurate on 3 questions, no significant difference on the rest |
| Face-to-face discussion | 7.21 | |
:::

Overall, the differences among the four approaches are not statistically significant [@graefe2011comparing, pp. 11–12]. Against the average of the members' prior individual estimates (which they call staticized groups), all three structured approaches were more accurate overall, but only the improvement of the Delphi method was significant. The Delphi method was more accurate than the prior individual estimates on all 10 questions [@graefe2011comparing, pp. 10–11]. On this set of questions, seeing others' estimates and reasons and then revising did slightly better than averaging directly; one experiment with 44 groups is not enough to say what happens on other tasks.

## When the majority is wrong: the surprisingly popular method {#sec-mc-sp}

Averaging and the majority both treat everyone as an equally reliable source. On some questions most people hold information that is shallow and misleading, and only a few know the crucial fact; then the majority and the average both lean toward the mistake of the many. The abstract of Prelec, Seung, and McCoy says that democratic methods of aggregation are biased toward shallow information that everyone has, at the expense of novel or specialized knowledge that is not widely shared. Adjusting for confidence, it adds, does not reliably solve the problem. The alternative they propose is to select the answer that is more popular than people predict [@prelec2017solution, abstract]. This is the surprisingly popular method.

::: {.algorithm #alg-mc-sp title="The surprisingly popular method (binary questions)"}
1. Each respondent gives two things: their own answer, A or B; and a prediction of the share of all respondents who choose A.
2. Count the actual share who choose A, and the average of the shares that the respondents predicted.
3. Choose A if the actual share is above the average prediction, B if it is below, and make no choice if the two are equal.
:::

McCoy and Prelec state it for binary questions: the surprisingly popular answer is the one whose actual share of the votes is higher than the average share predicted by the respondents [@mccoy2017statistical, the section "Results"]. "Make no choice if the two are equal" in step 3 is this book's addition. Why do the predictions help? In their model the actual state of the world is A or B, each corresponding to one of the answers. Each person receives a private signal, a or b, whose distribution depends on the state, infers from it which state is more likely, and predicts how others will answer. The respondents all reason by Bayes' rule, and the prior and the distribution of the signals are common knowledge among them [@mccoy2017statistical, the section "Possible worlds and peer predictions"]. The model requires only that signal a be more common in A than in B, not that it be more common than b in A. Their example: a occurs with probability 0.8 in A and 0.7 in B, and the prior is uniform. When the actual state is B, most people receive a and vote A, and the majority is wrong [@mccoy2017statistical, n. 5].

::: {.example #ex-mc-sp title="Computing McCoy and Prelec's example"}
This book did the computation below, with the numbers of their example. The prior is $P(A) = P(B) = 1/2$, $P(a \mid A) = 0.8$, $P(a \mid B) = 0.7$, and the actual state is B. Someone who receives a computes $P(A \mid a) = 0.4/0.75 = 0.533$ and votes A; someone who receives b computes $P(A \mid b) = 0.1/0.25 = 0.4$ and votes B. To predict the share who choose A, each person weights the two states by their own posterior:

| Signal | Share in world B | Vote | $P(A \mid \text{signal})$ | Predicted share choosing A |
|---|---|---|---|---|
| a | 70% | A | 0.533 | $0.533 \times 0.8 + 0.467 \times 0.7 = 0.753$ |
| b | 30% | B | 0.400 | $0.4 \times 0.8 + 0.6 \times 0.7 = 0.740$ |
| All | | 70% vote A | average 0.493 | average 0.749 |

A actually gets 70% of the votes, less than the predicted 74.9%, so B is the surprisingly popular answer: the method chooses B and is right, while the majority chooses A. If the actual state were A, A would get 80% of the votes against an average prediction of 75.1%, and the method would choose A.
:::

In the example, the actual share minus the average prediction is exactly the difference of the two conditional probabilities times a difference of posteriors. The proposition below states this in general.

::: {.proposition #prop-mc-sp title="The surprisingly popular method on binary questions (the book's derivation)"}
Suppose the world is in state A or B, there are infinitely many respondents, and the share of holders of each signal equals its probability. Each person receives signal a or b, with $\pi_A = P(a \mid A) > \pi_B = P(a \mid B)$; each computes a posterior by Bayes' rule from the common prior and the commonly known distribution of signals, votes A on receiving a and B on receiving b, and reports their expectation of the share who choose A. Let $\bar w$ be the average, over all respondents, of the posterior probability of A. Then
$$
\text{actual share choosing A} - \text{average prediction} = (\pi_A - \pi_B)\bigl(\mathbf{1}[\text{the state is A}] - \bar w\bigr) .
$$ {#eq-mc-sp}
So when the actual state is A, the method chooses A provided that someone is less than certain of A; when the actual state is B, the method chooses B provided that someone thinks A possible.
:::

::: {.proof}
Someone who receives a gives A the posterior $w_a$, and someone who receives b gives it $w_b$. A person with posterior $w$ does not know the actual state: if it is A, the share who choose A is $\pi_A$; if it is B, the share is $\pi_B$. So her prediction is $w \pi_A + (1 - w)\pi_B = \pi_B + w(\pi_A - \pi_B)$. Averaging over everyone, the average prediction is $\pi_B + \bar w(\pi_A - \pi_B)$. The votes reveal the signals, so the actual share who choose A is the share of a: $\pi_A$ in state A and $\pi_B$ in B, which can be written $\pi_B + \mathbf{1}[\text{the state is A}](\pi_A - \pi_B)$. Subtracting the two gives @eq-mc-sp. Since $\pi_A > \pi_B$, the sign of the difference is that of the bracket.
:::

The proof used four things. The respondents' predictions are expectations under the correct model: if everyone systematically overestimates the share of others who choose A, the average prediction shifts up as a whole, and the method leans toward B. The votes reveal the signals: with a uniform prior this follows from $\pi_A > \pi_B$. With a very lopsided prior, the holders of both signals may vote for the same answer, and then the signals must be asked for directly or inferred with a model. There are infinitely many people: in a finite sample the shares of the signals deviate from their probabilities, and the bottom half of @fig-mc-sp counts the errors such deviations cause. The question is binary: this book's proposition handles only two answers, and McCoy and Prelec report that the result that the answer more popular than predicted is the best answer was likewise proved for binary questions [@mccoy2017statistical, n. 7]. The proof did not use that the majority is right, nor that $\pi_A > 1/2$.

McCoy and Prelec report a result of the earlier paper: with infinitely many respondents, no noise, and everyone reasoning by Bayes' rule, the algorithm always determines the correct answer, provided that there is enough evidence in the world [@mccoy2017statistical, introduction]. Their footnote 7 adds that under their weaker assumptions on the signals, asking only for votes, or even for each person's full posterior, is not enough to determine the actual state, however many options there are. This is why predictions are asked for [@mccoy2017statistical, n. 7]. The proposition above is a derivation this book gives under the same conditions, not a restatement of that proof.

@fig-mc-sp applies the method to a population constructed by this book. The actual answer to the question is No. A share $\lambda$ of the respondents are informed: when the answer is actually No, an informed respondent receives the No signal with probability $r$; everyone else, and everyone when the answer is actually Yes, receives the Yes signal. The prior is uniform. With $\lambda = 0.2$ and $r = 0.8$, 84% vote Yes and the majority is wrong; the average prediction for No is only 8.7%, less than the actual 16%, so the method chooses No. With finitely many people, the method can choose wrongly. The bottom half of the figure draws 1,000 samples of 30 people at each $\lambda$ (seeds 1 to 1,000). At $\lambda = 0.2$ the majority is right 0 times and the method 855 times; in the samples where the method is wrong, fewer than 3 people received No, and the actual share voting Yes is above the average prediction. At $\lambda = 0.6$, 52% are still expected to vote Yes; in the 1,000 samples the majority is right 346 times and the method 994 times. At $\lambda = 0$ the actual share equals the average prediction, and the method makes no choice.

```{figure}
//| figure: mc-sp
//| label: fig-mc-sp
//| fig-cap: "The surprisingly popular method on a population constructed by this book. Top: the actual shares of the votes and the average predicted shares when there are very many people, blue for Yes and orange for No. The green dashed line marks the true answer and the seal-red frame the answer the method chooses; the slanted line between the two bars joins their dividing points. You can adjust the share informed λ and the probability r that an informed respondent receives No. Bottom: the book's simulation, which at the current r draws 1,000 samples of 30 people at each λ (seeds 1 to 1,000); the solid line is the number of samples the method answers correctly, the dashed line the number the majority answers correctly, and the vertical line the current λ. The counts in the text are for r = 0.8. The model and the computation are in `src/sim/crowd.ts`."
```

For experimental results, what follows draws on a later article by McCoy and Prelec. They compared several aggregation methods on data from 7 studies, first described in the paper of Prelec, Seung, and McCoy. Three asked "Is city X the capital of state Y?", where X was always the most populous city in the state, with 51, 32, and 33 respondents. Two had art professionals and graduate students with no training in art (20 of each) judge the prices of 90 artworks of the 20th century. One had two groups of dermatologists (12 and 13) judge whether 80 images of lesions were benign or malignant; one had 39 people recruited on Amazon Mechanical Turk judge whether 80 general-knowledge statements were true or false [@mccoy2017statistical, the section "Data"]. Over all 490 questions, their statistical model, applied to each question separately, made 27% fewer errors than majority voting (p < 0.001). Its answers were close to those of the surprisingly popular method ($\kappa = 0.9$), and the two did not differ significantly (p > 0.2) [@mccoy2017statistical, the section "Results"]. The 27% here belongs to their model, not to the surprisingly popular method itself.

## Prediction markets {#sec-mc-markets}

Averaging must first collect the estimates, and the surprisingly popular method asks one more question. Prediction markets take another route: people buy and sell contracts that pay out if an event occurs, and the price is the aggregate. Why can the price be read as a probability, and when can it not?

The review by Wolfers and Zitzewitz distinguishes three kinds of contract. A "winner-takes-all" contract pays 1 dollar if the event occurs and nothing otherwise, and its price reflects the market's expectation of the probability of the event. An "index" contract pays according to a number, for example 1 dollar for each percentage point of the vote a candidate wins, and its price reflects the mean of that number. A "spread" contract has a fixed price, and traders bid on a cutoff, for example the vote share, in percentage points, that a candidate must exceed for the contract to win; at even odds, the cutoff reflects the median [@wolfers2004prediction, §2, Table 1]. That the price equals the probability rests on a premise: the traders are risk-neutral, that is, they buy and sell by expected return alone and do not care how much the outcome swings. They consider this assumption reasonable because the amounts wagered in prediction markets are usually small; when the event is correlated with the marginal utility of the traders' wealth, price and probability can differ [@wolfers2004prediction, n. 3].

::: {.example #ex-mc-market title="A winner-takes-all contract"}
The numbers below are constructed for teaching. A contract pays 1 dollar if the migration is finished within 10 days, and its current price is 0.62 dollars. A risk-neutral maintainer who puts the probability at 0.7 buys one and expects to gain $0.7 - 0.62 = 0.08$ dollars; someone who puts it at 0.5 sells one and expects to gain $0.62 - 0.5 = 0.12$ dollars. As long as someone still thinks the price is away from their own probability, trading pushes the price in that direction. Where the price stops depends on the traders at the margin, those who would no longer buy or sell if the price moved a little further; it need not be the average of everyone's judgments (the book's explanation).
:::

Why should the price be accurate? The reason the review gives is the argument of efficient markets: it does not require every individual in the market to be rational, only that the marginal trade is motivated by rational traders [@wolfers2004prediction, §1]. They attribute three functions to markets: incentives to reveal information truthfully, incentives to seek information, and an algorithm for aggregating opinions [@wolfers2004prediction, §3]. The evidence comes mainly from elections. The Iowa Electronic Markets had contracts that paid according to the two parties' vote shares. In the four US presidential elections from 1988 to 2000, their mean absolute error a week before the election was about 1.5 percentage points. In the same four elections, the error of the final Gallup poll was 2.1 percentage points [@wolfers2004prediction, §2]. Firms have tried them internally too: the internal markets of Hewlett-Packard and Siemens had only 20 to 60 traders, whose participation was subsidized, and the authors say that even such thin markets predicted remarkably well. Markets on economic data did about as well as the consensus of professional forecasters, but the sample is too small for precise conclusions [@wolfers2004prediction, §2].

When do markets perform poorly? The review lists several cases. First, evidence from psychology and economics suggests that people tend to overvalue small probabilities and undervalue near-certain events, and horse racing has a well-known "favorite-longshot bias". This experience suggests that prediction markets may well be poor at predicting events of small probability [@wolfers2004prediction, §2]. They cite a contract on Tradesports. In July 2003, a contract paying 100 dollars if the S&P 500 index fell below 600 by the end of the year had a bid of 5 dollars and an ask of 8 dollars. Option prices on the Chicago Mercantile Exchange put its value at only about 1 dollar. On Tradesports, the least likely outcomes at both the high and the low end were relatively overpriced [@wolfers2004prediction, §2, Table 4]. Second, manipulation: the few known attempts at manipulation had no discernible effect on prices beyond brief transition periods, and how far a market can be manipulated depends at least partly on how thin it is [@wolfers2004prediction, §2]. Third, trading needs disagreement. Markets opened on questions where insiders hold a large informational advantage usually fail; markets on which Supreme Court justice will retire next, or on the future of the Pope, for example, saw almost no trades. Fourth, markets are unlikely to perform well when little intelligence is available, or when the public information is selective, inaccurate, or misleading. Where each person's accuracy can be observed directly, a market need not weight differing opinions better than other algorithms. On whether Iraq had weapons of mass destruction, the public information was of doubtful quality, and the markets were as easily misled as public opinion at large [@wolfers2004prediction, §3]. The laboratory comparison of @tbl-mc-graefe shows another side. In 42 of the 44 groups there were 4 to 6 students, the markets traded with virtual money through automated market-making software, and the questions did not involve information highly dispersed among the participants. The prediction market was significantly more accurate than face-to-face discussion on no question and significantly less accurate on 3, and the participants also rated it lowest [@graefe2011comparing, pp. 2, 7, 9, 12, 13].

## Futarchy: vote on values, bet on beliefs {#sec-mc-futarchy}

Can a prediction market estimate what would happen if a given policy were adopted? Hanson proposes that market prices decide policy directly. He sums up the idea as "vote on values, but bet on beliefs" and names this form of government futarchy [@hanson2013vote, introduction]. Elected representatives define a formal measure of "national welfare" (analogous to GDP) and are responsible for measuring it after the fact; speculators judge which proposed policies would raise it. The basic rule is this: when speculative markets clearly estimate that a proposed policy would increase expected national welfare, that policy becomes law. Conditional estimates are obtained through "called-off trades": contracts that pay according to measured welfare are traded on the condition that the policy is adopted (or not adopted). If the condition fails, the trades are called off and each side keeps its original assets [@hanson2013vote, the section "Decision Market Mechanics"]. The difference between the prices under the two conditions is the market's estimate of the policy's effect [@hanson2013vote, introduction].

::: {.example #ex-mc-conditional title="Conditional contracts of the Iowa Electronic Markets in 2004"}
For the 2004 US presidential election, the Iowa Electronic Markets ran a set of conditional contracts that paid 1 cent for each percentage point of the Democratic (or Republican) share of the two-party vote. A contract paid out only if a named candidate won the Democratic nomination; if he did not, the contract was worthless. The two parties' vote shares add up to 100%, so the two contracts conditional on the same person together pay exactly 1 dollar if he is nominated, and nothing otherwise. The sum of the two prices is therefore the probability the market gives to his nomination. Dividing the price of one contract by this probability gives the expected vote share if he is nominated [@wolfers2004prediction, §4, Table 5]. At the close on January 29, 2004, the two contracts conditional on Kerry stood at 0.344 dollars and 0.342 dollars, a nomination probability of 68.6%; $0.344/0.686 = 50.1\%$ is the expected Democratic vote share if he is nominated. The two conditional on Edwards stood at 0.082 and 0.066 dollars, a nomination probability of 14.8%, and an expected vote share of $0.082/0.148 = 55.4\%$ [@wolfers2004prediction, Table 5]. This differs from Hanson's called-off trades: there, if the condition fails the trades do not take place and each side keeps its original assets, so the price can be read directly as a conditional probability or a conditional expectation [@hanson2013vote, the section "Decision Market Mechanics"].
:::

Wolfers and Zitzewitz say that Hanson has called such contingent markets "decision markets". On his argument, convention delegates who wanted to select the strongest candidate would only have to compare the two expected vote shares in the example above, and would vote for Edwards. They then caution that decision markets do not solve the problem of telling correlation from causation. The scenarios in which Edwards wins the nomination are not random: he might come from behind, for example, only if he shows extraordinary ability, and such a candidate is also more likely to win the election. A high price may reflect his ability, or it may reflect a selection effect. Such conditional markets are "as yet virtually untested" [@wolfers2004prediction, §4]. Among Hanson's design issues there is also one called "correlation is not causation". The case he discusses is one in which the decision makers know more than the speculators: then conditional prices can give misleading advice. He argues that letting informed insiders trade too, or letting prices decide rather than merely advise, is enough to avoid this distortion [@hanson2013vote, the section "Correlation Is Not Causation"]. The first concern is that the scenario taken as the condition is itself not random; the second deals with the information gap between speculators and decision makers.

Hanson himself says that he offers neither a formal theoretical model nor a statistical analysis, and takes an "engineering" approach instead. He first lists design issues and then looks for a design that seems to handle enough of them to be worth testing with more realistic prototypes [@hanson2013vote, introduction]. He discusses 33 design issues, for example markets that are too thin, the greater influence of the rich, and people buying policies through trades [@hanson2013vote, the section "Design Issues"]. What has been tried, and what has not? According to these two sources, conditional contracts themselves have long been traded: Hanson says that since 1996 the Iowa Electronic Markets have had contracts whose prices can be combined into conditional estimates [@hanson2013vote, the section "Decision Market Mechanics"], and the 2004 example above is one. Hanson helped design the "Policy Analysis Market", which would have given estimates of the situation in the Middle East conditional on US policy; it was canceled in July 2003 after being labeled "Terrorism Futures" [@hanson2013vote, n. 7]. His own specific proposal is "not yet specific enough to officially propose" [@hanson2013vote, the section "A More Specific Proposal"]. In his conclusion he says that the next step is to test simple prototypes in simple settings. First come mathematical and simulation models and laboratory experiments, then important decisions in firms or large organizations, then government agencies, and only then the form of government of a nation [@hanson2013vote, conclusion]. In this chapter, then, futarchy is a proposal to let market prices decide policy directly; when the two sources were written, it had not been tested as a decision rule.

## Training and combining forecasters {#sec-mc-forecasters}

The mechanisms so far take the forecasters as given. Another approach is to change the forecasters themselves: teach them, put them in teams, and put the best of them together. The US Intelligence Advanced Research Projects Activity (IARPA) funded a two-year geopolitical forecasting tournament. Five university research groups each recruited forecasters and collected and aggregated forecasts, and all were scored by the same measure of accuracy. Mellers et al. report the experiments that one of these groups ran in the tournament [@mellers2014psychological, abstract, pp. 1–2].

Accuracy was measured by the Brier score: for each possible outcome of a question, the forecast probability minus what happened (1 if it occurred, 0 if not) is squared, and the squares are added; 0 is best and 2 is worst. Say that something has a 90% chance of happening: if it happens, the score is $(0.9-1)^2+(0.1-0)^2=0.02$; if it does not, $(0.9-0)^2+(0.1-1)^2=1.62$. The scores are then averaged over days and over questions [@mellers2014psychological, pp. 3–4]. In the first year, 2,246 forecasters were randomly assigned in a 3 (no training, scenario training, probability training) × 4 (independent, knowing the distribution of the crowd's forecasts, teams, prediction markets) design; in the two years, 85 and 114 questions closed and were scored. This article does not report the results of the prediction market conditions [@mellers2014psychological, pp. 3–4]. "Independent" in the second factor is the name of a condition, meaning that the forecasters could not see others' forecasts; it is not the statistical independence of @sec-jt-independence.

What did training, teaming, and tracking (putting the best performers together) each add?

- **Training**: a module of about 45 minutes. Probability training taught people to look for reference classes, to average several existing estimates, and to avoid overconfidence and base-rate neglect. In the first year training improved accuracy ($F(2,1586)=14.29$, p < 0.001), and probability training did better than scenario training ($t(1053)=2.23$, p = 0.026); in the second year probability training still did better than no training ($F(1,882)=19.12$, p < 0.001) [@mellers2014psychological, pp. 2–4].
- **Teaming**: teams had at most 25 members in the first year and at most 15 in the second, and exchanged rationales, critiques, and news on a website. In both years the social influence condition had a significant effect on accuracy ($F(2,1586)=60.68$ and $F(1,882)=62.76$, p < 0.001). In the first year, team members were more accurate than those who knew only the distribution of the crowd's forecasts ($t(1036)=5.52$, p < 0.001), who in turn were more accurate than those who forecast independently ($t(1120)=5.92$, p < 0.001). The authors write that the results "strongly disconfirm the expectations of pro-independence theorists" [@mellers2014psychological, pp. 3–5, 8]. What is compared here are the Brier scores of the individual forecasters in each condition (standardized within each question and then averaged), not the accuracy of a group's forecasts once aggregated [@mellers2014psychological, pp. 3–4].
- **Tracking**: in the second year, the top 2% of the first year (5 from each condition, 60 in all) were put into five teams of 12, called superforecasters. The forecasters in every other condition came from random assignment, but this group was selected by its first-year results [@mellers2014psychological, p. 3]. They outperformed all other groups by a wide margin, and showed no regression toward the mean. The mean Brier scores for the final week count only questions open for at least a month and are computed by the period in which the forecasts were made. Superforecasters scored 0.07, ordinary teams with probability training 0.16, and independent forecasters with probability training 0.24. They also put in far more effort, forecasting 7.8 times per question on average, against 1.6 times for ordinary teams [@mellers2014psychological, pp. 3, 5–6, Table 1]. The design cannot separate how much of this gap comes from the selection and how much from putting them together (the book's explanation). The term later went into the title of Tetlock and Gardner's book *Superforecasting* [@tetlock2015superforecasting].
- **Aggregation**: the abstract says that statistical algorithms improved aggregation, with the results reported elsewhere. The article says only that the best algorithm gave different forecasters different weights, discounted older forecasts, and pushed the aggregated probabilities toward the extremes; it does not say how much accuracy this added [@mellers2014psychological, abstract, p. 8].

All these comparisons are of individuals. At the end, the authors also say that their psychological interventions reduced the error of individual forecasts [@mellers2014psychological, p. 9]. The identity of @sec-mc-averaging says that the error of the average equals the average individual error minus the spread of the estimates. Teaming lowered the first term; what it did to the second, and so to the aggregate, the article does not report.

## The debate over diversity and ability {#sec-mc-diversity}

"Diversity trumps ability" comes from a 2004 paper by Hong and Page, which has a set of computational experiments and a theorem [@hong2004groups, introduction]. The abstract of Grim et al. says that this result has been used to support a more general claim: that a diverse group of people outperforms a comparable group of experts epistemically [@grim2019diversity, abstract]. This section first states the model, the results, and the theorem as the paper gives them, then Thompson's criticism, and then the responses of the two sides and the results once the structure of the problem is changed.

In this part, "diversity" has three meanings, and this section deals with only one of them. In @sec-mc-averaging and @sec-si-experiments it is the spread among estimates, the second term of @eq-mc-identity. In this section, following Hong and Page's definition, it is the share of positions at which heuristics differ, that is, a difference in methods of solving problems. What Landemore means in @sec-jt-epistemic is a difference in perspectives among the people taking part in a decision. Likewise, ability here is not competence, the probability of judging correctly in @sec-jury, but the expected value of the stopping point of a problem solver searching alone.

### Model, experiment, and theorem {#sec-mc-hp}

The problem is to find the point of highest value among 2,000 points on a circle, where the value of each point is drawn independently from the uniform distribution on [0, 100]; such a set of values is called a landscape. A problem solver searches with a heuristic: an ordered tuple of $k$ distinct step sizes taken from $1,\dots,\ell$. The paper's example takes 200 points, $k=3$, and $\ell=12$. The heuristic (1, 4, 11), starting from point 194, first looks at 195; if 194 is higher it stays put and next looks at 198 (194 + 4). If 198 is higher it moves there and next looks at 9 (198 + 11 − 200); if 9 is higher it moves there and looks at 10 (9 + 1). The step sizes are used in turn in this way until three tries in a row find no higher point [@hong2004groups, the section "A Computational Experiment"]. A problem solver's performance is the average value of the stopping point over all starting points. With $\ell=12$ there are $12\times11\times10=1{,}320$ heuristics. A group of problem solvers works as a relay: the first searches until it stops, the next continues from there, and after the last it is the first one's turn again, until no one can improve. The group's joint performance is likewise the average value of the stopping points. The diversity of two heuristics is the share of positions at which they differ; the diversity of (5, 6, 9) and (9, 5, 6) is 1 [@hong2004groups, the section "A Computational Experiment"].

The experiment ranks all heuristics by individual performance and compares a group of the best 10 with a group of 10 drawn at random. In a representative run with $\ell=12$, the best individual scored 87.3 and the worst 84.3; the results of the two groups are in the first pair of rows of @tbl-mc-hp. When the groups were enlarged to 20, the random group was still better, but by less, because the best group became more diverse [@hong2004groups, the section "A Computational Experiment"]. The remaining rows of @tbl-mc-hp are averages over their 50 runs, beside this book's rerun.

::: {.table #tbl-mc-hp title="Table 1 of Hong and Page and this book's rerun (random landscape)"}
| Setting | Group | Joint performance: paper | Joint performance: this book | Diversity: paper | Diversity: this book |
|---|---|---|---|---|---|
| 10 solvers, $\ell=12$, one run | best | 93.2 | | 72% | |
| | random | 94.7 | | 92% | |
| 10 solvers, $\ell=12$ | best | 92.56 (0.020) | 92.68 (1.25) | 70.98% | 84.8% |
| | random | 94.53 (0.007) | 94.54 (0.51) | 90.99% | 92.2% |
| 20 solvers, $\ell=12$ | best | 93.78 (0.015) | 93.76 (0.78) | 74.95% | 86.5% |
| | random | 94.72 (0.005) | 94.75 (0.47) | 91.46% | 91.8% |
| 10 solvers, $\ell=20$ | best | 93.52 (0.026) | 93.77 (1.27) | 73.69% | 86.5% |
| | random | 96.08 (0.006) | 95.99 (0.56) | 94.31% | 95.1% |

The numbers of the single run are from the text of the paper [@hong2004groups, the section "A Computational Experiment"], and its other numbers from its Table 1 [@hong2004groups, Table 1]; standard deviations are in parentheses. On the right is this book's rerun: seeds 1 to 50, 50 runs per setting, with the random groups drawn with replacement (`src/sim/hongpage.ts`).
:::

This book's joint performances differ from the paper's by less than 0.3, and the random group wins in 49, 48, and 50 of the 50 runs. Two things do not match. The standard deviations of this book's 50 runs are dozens of times larger than those the paper reports. Divided by 100 they are of the same order as the paper's, so the paper may have reported them on a scale from 0 to 1 (the book's inference). The diversity of the best group is also much higher in this book than in the paper; Thompson, who redid the experiment, obtained numbers close to this book's (@sec-mc-thompson). The paper does not say how the random groups were drawn or how the standard deviations were computed, so the source of these two differences cannot be determined from the paper.

The paper then uses a theorem to explain the logic behind the simulation results [@hong2004groups, the section "A Mathematical Theorem"].

::: {.theorem #thm-mc-hp title="Theorem 1 of Hong and Page"}
The set of solutions $Y$ is finite, and the value function $V: Y \to [0,1]$ attains its maximum 1 at a unique $y^*$. A problem solver is a map $\varphi: Y \to Y$, where $\varphi(y)$ is the stopping point when starting from $y$, such that $V(\varphi(y)) \ge V(y)$ and $\varphi(\varphi(y)) = \varphi(y)$ for all $y$ (Assumption 0). The image $\varphi(Y)$ of $\varphi$ is its set of local optima, that is, of the points that $\varphi$ leaves fixed. Starting points are chosen by the same distribution $\nu$ with full support (every element has probability greater than 0), and individual performance is $E(V;\varphi,\nu)=\sum_{y} V(\varphi(y))\,\nu(y)$. The set of problem solvers $\Phi$ satisfies:

- Assumption 1 (difficulty): for each $\varphi \in \Phi$ there is a $y$ with $\varphi(y) \ne y^*$;
- Assumption 2 (diversity): for each $y \ne y^*$ there is a $\varphi \in \Phi$ with $\varphi(y) \ne y$;
- Assumption 3 (uniqueness): the $\varphi$ with the highest individual performance is unique.

The search of a group of problem solvers can stop only at a point that is a local optimum of every member, and the group's joint performance is the expected value of the stopping point. Let $\mu$ be a distribution on $\Phi$ with full support. Then, with probability 1, the draws are such that there exist positive integers $N$ and $N_1$, with $N > N_1$, for which the joint performance of $N_1$ problem solvers drawn independently according to $\mu$ exceeds that of the $N_1$ best individual performers among $N$ independently drawn problem solvers.
:::

The paper prints the inequality as $N > N_1$, and Thompson, citing it, writes $N \ge N_1$ [@thompson2014diversity, pp. 1025, 1029]. The paper also has another description of a local optimum: its model section says that a solution is a person's local optimum if none of the solutions that person considers has a higher value [@hong2004groups, the section "A Model of Diverse Problem Solvers"]. On this description, moving to a point of equal value does not count as leaving a local optimum either; the two descriptions differ only when values are equal.

The proof has two steps. Lemma 1: as independently drawn groups grow, they find $y^*$ with probability 1. The reason is this. For each $y \ne y^*$, by Assumption 2 and full support, each draw yields a problem solver that stays at $y$ with probability at most $1-\mu_{\min}$ ($\mu_{\min}$ is the smallest probability that $\mu$ gives to a problem solver), so the probability that everyone stays at $y$ tends to 0 as the group grows. Second step: by Assumption 3, the best problem solver $\varphi^*$ is unique. By the law of large numbers, for $N$ large enough the top $N_1$ are all copies of $\varphi^*$, and their joint performance is just that of $\varphi^*$ alone, which by Assumption 1 is less than 1. The authors explain that a best group made up of identical problem solvers is an artifact of the finite version; in the general version they are only similar [@hong2004groups, the section "A Mathematical Theorem"].

### Thompson's criticism {#sec-mc-thompson}

Thompson argues that the paper has fundamental errors that cannot be repaired, and lists seven, any one of which is enough to overturn the authors' conclusions [@thompson2014diversity, pp. 1024, 1028]. Those bearing directly on the model are the following.

First, the theorem as the paper states it is false. She gives the counterexample of @ex-mc-thompson. The error lies in Lemma 1. The paper reads Assumption 2 as "When one agent gets stuck, there is always another agent that can find an improvement", but Assumption 2 requires only that someone moves, not that the move is to a higher point. Adding "$V$ is one-to-one" rules out the counterexample [@thompson2014diversity, pp. 1025, 1029].

::: {.example #ex-mc-thompson title="Thompson's counterexample"}
$Y=\{y_1,y_2,y_3,y_4\}$, and $V$ takes the values 1, 2, 2, 3 in order. There are three problem solvers: $\varphi_1$ maps $y_1,y_2,y_3,y_4$ to $y_4,y_2,y_3,y_4$, $\varphi_2$ maps them to $y_3,y_3,y_3,y_4$, and $\varphi_3$ to $y_2,y_2,y_2,y_4$. With uniform starting points, their average performances are 5/2, 9/4, and 9/4, and $\varphi_1$ is best. Thompson says that this set of problem solvers satisfies all the assumptions of the theorem. She writes that the three working together do only as well as $\varphi_1$ alone, so no $N$ and $N_1$ can satisfy the theorem [@thompson2014diversity, p. 1029].

What follows is the book's check and computation, and the tests recompute every item. Assumptions 0 to 3 all hold; for example, $\varphi_2(y_2)=y_3\ne y_2$. The theorem requires $V$ to take values in $[0,1]$ with maximum 1; dividing $V$ by 3 achieves this without changing the order of the points. How a group searches depends on which description of a local optimum is used; the paper has both, as the paragraph after @thm-mc-hp shows.

On the description used in @thm-mc-hp, a local optimum is a point the map leaves fixed: those of $\varphi_1$ are $y_2,y_3,y_4$, those of $\varphi_2$ are $y_3,y_4$, and those of $\varphi_3$ are $y_2,y_4$, so the only one common to all three is $y_4$. Starting from $y_2$ or $y_3$, the three maps, relayed in any order, only shuttle between $y_2$ and $y_3$ and never reach $y_4$. So whenever a group contains both $\varphi_2$ and $\varphi_3$, a search starting from $y_2$ or $y_3$ cannot meet what the theorem requires of a group. All other groups stop at common local optima, with an average of at most 5/2, no better than $\varphi_1$ alone.

On the description of the model section, the search stops when no one finds a higher point. Starting from $y_2$ or $y_3$, it stops at a point of value 2. When $\varphi_1$ searches first, it goes from $y_1$ straight to $y_4$, and the group's average is $(3+2+2+3)/4=5/2$, the same as $\varphi_1$ alone; this is Thompson's conclusion. When $\varphi_2$ or $\varphi_3$ searches first, the search from $y_1$ also stops between $y_2$ and $y_3$, and the average is 9/4.
:::

Second, once corrected, the theorem is little more than a restatement of its assumptions. All the problem solvers together can always find $y^*$, copies of the same problem solver together are the same as one copy, and so all of them together beat copies of the best. She illustrates the idea of the proof with a die: 6 problem solvers correspond to the 6 faces of the die, and problem solver 1 is the best. Roll the die 50 times and all 6 faces almost certainly appear; roll it 10,000 times and each face almost certainly appears at least 50 times, so the best 50 are 50 copies of problem solver 1. The group from 50 rolls beats these 50 copies. Here $N=10{,}000$ and $N_1=50$, both far larger than the 6 original problem solvers, and the theorem says nothing about any proper subset of the original problem solvers. She therefore argues that it is wrong to apply the theorem to hiring from thousands of applicants [@thompson2014diversity, pp. 1025–1027].

Third, the theorem is irrelevant to the experiment, whose setup does not satisfy the assumptions. On a landscape of 2,000 points with $\ell=20$, if the second-highest point is not within 1 to 20 steps before the highest point, every problem solver stops there, which violates Assumption 2 [@thompson2014diversity, pp. 1027, 1029–1030]. This book counted such points on its own random landscapes, with $\ell=12$. For seed 1, apart from the highest point, 146 points stop all 1,320 heuristics, and over the 50 landscapes this number lies between 137 and 169. Even with all 1,320 heuristics relaying, only 40 of the 2,000 starting points reach the highest point.

Fourth, the experiment shows the benefit of randomization, not of diversity. She redid the experiment with $\ell=20$, rating each pair of heuristics from 0 to 3 by the number of positions at which they differ. In one run, the "diversity" of the 45 pairs totaled 131 for the random group and 120 for the best group [@thompson2014diversity, p. 1027]. As shares, these are 88.9% for the best group and 97.0% for the random group (the book's conversion). The best group's figure is close to this book's rerun and much higher than Table 1 of the paper (the last two rows of @tbl-mc-hp). A group of 10 chosen to maximize diversity by the paper's measure did worse, every time, than the median of 200 random groups. Call the same measure "hostility", and the same reasoning concludes that "hostility trumps ability". She also points out that correlation is mistaken here for causation, and that this optimization problem is contrived, since the best algorithm is to check every point [@thompson2014diversity, pp. 1027–1028].

Here is how what the proof uses lines up with the counterexample. Assumption 1 ensures that even the best problem solver sometimes fails to find $y^*$; without it, no group can beat a problem solver that always finds $y^*$. Assumption 2 is used in Lemma 1; it ensures that a large random group has no common local optimum other than $y^*$. For the group to stop at $y^*$ for this reason, its search must also stop only at common local optima. When $V$ is one-to-one, every move strictly raises the value, and a relay achieves this; when values can be equal, it may not (@ex-mc-thompson, the book's analysis). Assumption 3 makes the best $N_1$ copies of one problem solver. That copies together are the same as one copy comes from the way the group works together, and Thompson argues that this condition rules out any division of labor [@thompson2014diversity, p. 1025].

### Responses and landscapes {#sec-mc-landscape-debate}

Page replied by letter in *Notices of the AMS* that Thompson's counterexample is wrong. He says that it violates condition 3 of the theorem in his book: for any point that is not the global optimum, a positive share of the problem solvers can find a solution of higher value [@page2015diversity, p. 9]. For the counterexample to apply to the other set of conditions that he and Hong published in the 2004 paper, one must assume that different solutions can have the same value, which they had ruled out by convention [@page2015diversity, pp. 9–10]. He adds that even with equal values, condition 3 rules out the counterexample [@page2015diversity, p. 10]. The theorem section of the paper does not state this convention; it says only that Assumption 3 holds when $V$ is one-to-one [@hong2004groups, the section "A Mathematical Theorem"]. Page also says that what the two of them found with mathematics were sufficient conditions for the result, and that the derivation implies conditions under which diversity does not trump ability. To the charge of misusing mathematics he replies that it is unfounded: in his book he cautions readers to use mathematical models with care [@page2015diversity, p. 10]. Thompson answered in the same issue: the book was published in 2007, the 2004 paper had already given a complete statement and proof of the theorem, her criticism was of that paper, and the counterexample is correct [@thompson2015response, p. 10]. Condition 3 requires that a solution of higher value can be found, which is exactly what Thompson pointed out that Assumption 2 of 2004 lacks (the book's comparison).

Singer's abstract says that he defends the diversity explanation. Thompson argues that what succeeds is randomness, not diversity; that argument fails, and its failure shows precisely that diversity needs to be defined more clearly and measured better [@singer2019diversity, abstract]. Grim et al. extend the model to landscapes with different degrees of randomness and show that the result is sensitive to the landscape. They hold that such models do have implications for diversity policy, but warn against interpreting them too broadly [@grim2019diversity, abstract]. Their supplementary material gives part of the results. With groups of 9, 12 step sizes, and relay, the groups of best performers and the random groups cross between their smoothing factors 5 and 6. Among the kinds of group compared in their figure, the groups of best performers are worst at 5 and below, and the random groups are worst at 6 and above. The single best problem solver does worse still and is not drawn in the figure. Groups of "maximum diversity", built by repeating step sizes as little as possible, beat the random groups at every smoothness. They propose, against Thompson's view, that what matters is not randomness but how much of the available space the heuristics cover together [@grim2019supplement, §S1]. The two sides' "maximum diversity" is not the same construction: Thompson maximizes the paper's measure, while Grim et al. point out that the paper's measure does not guarantee coverage [@grim2019supplement, §S1].

This book also changed the landscape, as an illustration and not as a reproduction of Grim et al.: a value is drawn every $h$ points, and the points in between are linearly interpolated, so that $h=1$ is the random landscape. This smoothing is the book's construction, and $h$ does not correspond to the smoothing factor of Grim et al. With groups of 10, $\ell=12$, and seeds 1 to 50, the results are in @tbl-mc-smooth. As $h$ grows, the number of wins of the random group first falls and then rises. The smoother the landscape, the closer the best group comes to the performance of its top member alone. For $h\ge 12$ the two are equal to two decimal places on almost every seed, and the averages of the random group and the best group differ by less than 0.2.

::: {.table #tbl-mc-smooth title="Results on the book's smooth landscapes (groups of 10, ℓ=12, 50 runs)"}
| $h$ | Random group wins | Best group equals best single solver | Best group | Best single solver | Random group |
|---|---|---|---|---|---|
| 1 | 49 | 0 | 92.68 | 86.14 | 94.54 |
| 2 | 42 | 0 | 87.90 | 83.59 | 89.50 |
| 3 | 36 | 0 | 84.55 | 82.41 | 85.01 |
| 4 | 18 | 0 | 82.07 | 80.95 | 81.56 |
| 6 | 6 | 0 | 77.62 | 77.45 | 76.70 |
| 8 | 6 | 9 | 74.18 | 74.15 | 73.39 |
| 12 | 7 | 49 | 70.08 | 70.08 | 69.65 |
| 16 | 17 | 50 | 68.23 | 68.23 | 68.10 |
| 24 | 14 | 50 | 66.76 | 66.76 | 66.63 |

The last three columns are mean performances over the 50 runs. The best single solver is the problem solver with the highest individual performance, that is, the top member of the best group; "best group equals best single solver" counts the seeds on which the two are equal to two decimal places (`src/sim/hongpage.ts`).
:::

```{figure}
//| figure: mc-landscape
//| label: fig-mc-landscape
//| fig-cap: "The book's simulation. Top: the first 240 points of the landscape of seed 1 at the current $h$. Bottom: each column is one $h$, and each dot is the joint performance of the random group minus that of the best group in one run (seeds 1 to 50); the polyline joins the means of the 50 runs in each column, and the number above a column is how many runs the random group wins. Use the buttons to switch $h$. The smoothing of the landscape is the book's construction, and the computation is in `src/sim/hongpage.ts`."
```

On the paper's random landscape, the random group's wins hold up when rerun. Thompson, Singer, and Grim et al. give different answers to whether they come from diversity, randomness, or coverage. The result depends on the landscape, as the simulations of Grim et al. and of this book both show.

## Limits and comparison: an answer that can be checked {#sec-mc-limits}

The mechanisms of this chapter all assume that the question has an actual answer. Markets pay out according to the outcome, and the selection of forecasters scores them by the outcome, so the rules of these two mechanisms themselves need an answer checked afterward. The rules of averaging and of the surprisingly popular method do not. The abstract of Prelec et al. says that the latter also accepts unique questions, such as reviewers' judgments of scientific or artistic merit, or disputed questions of law or history [@prelec2017solution, abstract]. But for every mechanism, the evidence can be computed only on questions with answers: the error of the average, Brier scores, how often the majority and the method are right. Galton's ox had a definite weight; the percentages in an almanac, the vote shares of an election, and geopolitical events that come due can all be looked up; Hong and Page's landscape has a highest point. Where there is no answer that can be checked, as with the atomic-bomb question of the Delphi experiment, what can be shown is only that the estimates converge (@sec-mc-delphi). If a question concerns only what each person wants, what is to be aggregated is preferences, which is the problem of @sec-part-preference. The futarchy proposal separates exactly these two: the welfare measure is set by voting, and the effects of policies are estimated by markets (@sec-mc-futarchy).

The mechanisms also differ in what independence they require. Averaging requires that errors not be shared; a shared bias $\delta$ stays in the average (@sec-mc-averaging). The surprisingly popular method can still choose correctly when a minority holds the crucial signal, but it requires the respondents to predict others by the correct model (@sec-mc-sp). Markets do not count heads: the price is set by the traders at the margin, and trading also needs disagreement (@sec-mc-markets). In the forecasting tournament, team members were more accurate than those who forecast separately, and what was compared were individual scores (@sec-mc-forecasters). What structure can meet the different mechanisms' requirements of independence all at once is an open problem (@sec-epilogue-open).

This section is also the comparison section of @sec-part-truth. "Independence" has appeared several times in this book, with different meanings. @tbl-mc-independence places the conditions of this part beside conditions in @sec-part-coordination and @sec-part-preference whose names or roles are similar. Each row says only what is similar and what differs; it does not say that the two are the same.

::: {.table #tbl-mc-independence title="Conditions of this part and similar conditions in the first two parts"}
| Condition in this part | Similar condition | What is similar | What differs |
|---|---|---|---|
| Given the problem, individuals' judgments or errors are statistically independent (@sec-jt-independence, @sec-mc-averaging) | Replicas fail independently of one another (@sec-byzantine) | Both require that failures not strike many members at once; the same evidence (@sec-jt-correlation) and the same code (@sec-bz-motive) both cause common failures | The theorems of the protocols assume only that at most $f$ replicas fail, and independence is the condition that brings this premise close to reality. How many replicas are needed depends on the model: at least $3f+1$ in the synchronous model without signatures and in the partially synchronous model, and fewer in the synchronous model with signatures (@sec-bz-bound). In this part, independence is written into the theorem (@thm-jt-condorcet), and the conclusion is a probability |
| Accuracy: the aggregate result is close to a true value that can be checked | Validity: the decided value comes from some proposal (@sec-validity) | Both are requirements on the outcome, beyond everyone agreeing | Validity looks at which proposal the value came from, and external validity further checks the value itself with a predicate given by the application (@sec-vd-external); the protocol itself has no standard of "right" (@sec-vd-outside). This part has an external true value |
| Statistical independence: an assumption about how the inputs arise | Independence of irrelevant alternatives (@sec-ar-setup) | Both are called independence, and both rule out a kind of dependence | Independence of irrelevant alternatives is a requirement on the aggregation rule: the collective ranking of a pair of alternatives depends only on individuals' rankings of that pair. Statistical independence is an assumption about the inputs, which no rule can guarantee. The independence condition of this part that looks at each proposition separately (@sec-judgment) is also a requirement on rules |
| Averaging, the majority, and the surprisingly popular method treat everyone alike | Anonymity: everyone's vote carries the same weight (@def-mj-may) | Neither looks at who gave an opinion | May's theorem takes anonymity as a requirement a rule should meet. In this part, markets weight people by money and forecasting tournaments by results, with the aim of improving accuracy. Wolfers and Zitzewitz caution that where each person's accuracy can be observed directly, a market's weights need not be better than those of other algorithms (@sec-mc-markets, @sec-mc-forecasters) |
:::

@sec-part-organization picks up from here. The mechanisms of this chapter all assume that someone poses the question and collects the estimates, and markets and forecasting tournaments also need a date on which they settle. In an organization, which question to discuss first is itself a decision (@sec-agenda), the losers must still accept the result, and many decisions have no answer that comes due and can be checked.

::: {.frontier}
**Settled.**

- The squared error of the average equals the average of the individual squared errors minus the variance of the estimates, and a shared bias stays in the average (@thm-mc-identity).
- In the model of McCoy and Prelec, on a binary question the answer that is more popular than predicted corresponds to the actual state (@prop-mc-sp).
- Thompson's counterexample satisfies Assumptions 0 to 3 as printed in the 2004 paper (dividing $V$ by 3 puts it in $[0,1]$) (@ex-mc-thompson).
- With the local optima that the theorem uses, a group containing both $\varphi_2$ and $\varphi_3$ cannot get from $y_2$ or $y_3$ to $y_4$, the only common local optimum, and the other groups average at most 5/2 (@ex-mc-thompson, recomputed by the tests).
- If the search stops when no one finds a higher point, the group of three averages 5/2 when $\varphi_1$ searches first, the same as $\varphi_1$ alone, and 9/4 in the other orders (@ex-mc-thompson, recomputed by the tests).
- In a two-year forecasting tournament, randomly assigned training and teaming reduced the error of individual forecasts; the teams of superforecasters, selected by their first-year results, outperformed all other groups (@sec-mc-forecasters).

**Disputed.**

- Whether the random group wins in Hong and Page's simulations because of diversity, randomness, or coverage (@sec-mc-thompson, @sec-mc-landscape-debate).
- Whether the counterexample shows that the theorem as stated is wrong: Thompson says it does, the error being that Lemma 1 uses an informal reading of Assumption 2 (@sec-mc-thompson); Page says that equal values were ruled out by convention, and that condition 3 of his book also rules out the counterexample (@sec-mc-landscape-debate).
- Whether the corrected theorem still has substance (@sec-mc-thompson).
- Whether prediction markets are reliable on events of small probability and when they are thin (@sec-mc-markets).

**Unknown.**

- How well futarchy works as a decision rule; it had not been tested when the two sources were written (@sec-mc-futarchy).
- Whether the advantage of the Delphi method carries over to problems that involve highly dispersed information (@sec-mc-delphi).
- How the accuracy of the aggregate changes when teaming makes individual forecasts more accurate (@sec-mc-forecasters).
- How much of the superforecasters' advantage comes from the selection and how much from putting them together (@sec-mc-forecasters).
:::

## Further reading {#sec-mc-reading .unnumbered}

- @hong2004groups and @thompson2014diversity should be read together: the first gives the model, the tables, and the theorem, the second the counterexample and a point-by-point criticism; @page2015diversity and @thompson2015response are the letter and the reply that followed.
- @wolfers2004prediction introduces the contract types, the evidence, and the limitations of prediction markets, with complete numbers.
- @mccoy2017statistical gives the model behind the surprisingly popular method and the data of the seven studies.
- @mellers2014psychological reports the randomized experiments on training and teaming in the forecasting tournament, and the teams of superforecasters selected by their results.
- @graefe2011comparing compares face-to-face discussion, nominal groups, the Delphi method, and prediction markets on the same set of questions.

## Exercises {#sec-mc-exercises .unnumbered}

::: {.exercise #exr-mc-identity title="A shared shift"}
Four estimates are 7, 9, 13, and 15, and the true value is 10 (numbers constructed for the exercise). (1) Using @eq-mc-identity, compute the squared error of the average, the average of the individual squared errors, and the variance of the estimates, and verify the identity. (2) If 2 is added to each of the four estimates, what does each of the three terms become?

::: solution
(1) The average is 11, and its squared error is 1. The individual squared errors are 9, 1, 9, and 25, with average 11. The squared deviations from the average are 16, 4, 4, and 16, so the variance is 10. $1 = 11 - 10$. (2) The estimates become 9, 11, 15, and 17, with average 13, and the squared error of the average is 9; the individual squared errors are 1, 1, 25, and 49, with average 19; the variance is unchanged at 10. $9 = 19 - 10$. A shared shift leaves the variance unchanged and goes entirely into the error of the average.
:::
:::

::: {.exercise #exr-mc-sp title="The majority wrong, the method right"}
The prior is uniform, $\pi_A = P(a \mid A) = 0.9$, and $\pi_B = P(a \mid B) = 0.6$; those who receive a vote A, and those who receive b vote B. The actual state is B. Find the posteriors and predictions of the holders of each signal and the average prediction of everyone, determine what the majority and the surprisingly popular method each choose, and check the difference with @eq-mc-sp.

::: solution
$P(A \mid a) = 0.45/0.75 = 0.6$ and $P(A \mid b) = 0.05/0.25 = 0.2$. The predicted share choosing A is $0.6 \times 0.9 + 0.4 \times 0.6 = 0.78$ for those who receive a and $0.2 \times 0.9 + 0.8 \times 0.6 = 0.66$ for those who receive b. In state B, 60% receive a, so the average prediction is $0.6 \times 0.78 + 0.4 \times 0.66 = 0.732$. A actually gets 60% of the votes, so the majority chooses A and is wrong; 60% is less than 73.2%, so the method chooses B and is right. The average posterior is $\bar w = 0.6 \times 0.6 + 0.4 \times 0.2 = 0.44$, and @eq-mc-sp gives $(0.9 - 0.6)(0 - 0.44) = -0.132 = 0.6 - 0.732$.
:::
:::

::: {.exercise #exr-mc-die title="Thompson's die"}
In the die example of @sec-mc-thompson, what is the probability that all 6 faces appear at least once in 50 rolls? In 10 rolls? What does this say about why $N_1$ in the theorem must be much larger than the number of original problem solvers?

::: solution
By the principle of inclusion and exclusion, the probability that all 6 faces appear is $\sum_{j=0}^{6} (-1)^j \binom{6}{j} (1 - j/6)^{t}$. For $t = 50$ it is about 0.99934, and the probability that some face is missing is about $6 \times (5/6)^{50} \approx 0.00066$; for $t = 10$ it is about 0.2718. The proof needs a randomly drawn group to contain every problem solver almost surely, which takes many more draws than there are problem solvers; this is exactly the coupon collector's problem.
:::
:::
