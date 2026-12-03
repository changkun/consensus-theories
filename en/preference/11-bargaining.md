---
status: done
synopsis: "When two people negotiate, Nash's four axioms pick out a unique outcome: the point at which the product of the two sides' gains over the disagreement point is largest. Rubinstein's alternating offers model derives the equilibrium shares from the cost of delay. As the time between offers goes to zero, they approach a Nash bargaining solution weighted by the two people's discount rates, with the disagreement point taken as the payoffs when the two never agree. Negotiation can create compromises that are not on the ballot, but within majority voting it can turn into vote trading that harms third parties."
brief:
  question:
    - "Two people can reach many different agreements, and each has a fallback if they fail to agree. At which point will they end up, and at which point should they?"
  ideas:
    - "A bargaining problem consists of a feasible set and a disagreement point; a solution is a rule that assigns a point to every problem (@sec-bg-problem)."
    - "Four axioms determine the Nash bargaining solution uniquely; drop any one of them, and some other solution satisfies the rest (@sec-bg-nash)."
    - "With alternating offers, the more patient side gets more, and proposing first also helps. An outside option changes the result only when it exceeds what bargaining gives (@sec-bg-alternating)."
    - "Each vote trade benefits both traders, yet once all the trades are made, everyone can be worse off (@sec-bg-logrolling)."
  evidence:
    - "**Theorem:** Nash's theorem, and the counterexamples when each axiom is dropped (@sec-bg-nash)."
    - "**Theorem:** The alternating offers model has a unique subgame-perfect equilibrium, with shares determined by the two discount factors and by who proposes first (@sec-bg-alternating)."
    - "**Counterexample:** Vote trading among three people on six proposals, constructed for teaching (@sec-bg-logrolling)."
  open:
    - "**Limit:** Three or more parties, incomplete information, and who draws the feasible set are not handled by the models of this chapter (@sec-bg-limits)."
sources: ["Nash 1950", "Roth 1979", "Kalai, Smorodinsky 1975", "Rubinstein 1982", "Binmore, Rubinstein, Wolinsky 1986", "Binmore, Osborne, Rubinstein 1992", "Osborne, Rubinstein 1990", "Riker, Brams 1973", "Fisher, Ury 1981", "Raiffa 1982", "White 1984", "Goldsbury 2004", "Program on Negotiation 2018"]
---
# Negotiation and compromise: resolving conflict beyond the vote {#sec-bargaining}

Moot is this book's fictional open-source distributed key-value store (@sec-prologue-case). @sec-manipulation was about what happens once the alternatives are given: who can change the result by misreporting or by arranging the order of the votes. Negotiation takes another route: the alternatives themselves are open to discussion. In @sec-majority, Moot's maintainers voted to choose between geo-replication (A) and transactions (B); the one chosen gets done, and the other does not. Real projects rarely settle a disagreement between two maintainers this way. The maintainer responsible for replication and the maintainer responsible for transactions are more likely to sit down and negotiate: how to divide the review time in the next cycle, which part is merged first, and which part is postponed. Many agreements are possible, and each counts only if both agree to it. If they fail to agree, the project runs as usual, and both get only a little review time.

The question of this chapter: two people can reach many different agreements, and each has a fallback if they fail to agree. At which point will they end up, and at which point should they? The chapter first writes this as a mathematical problem and then solves it along two routes. One route states some requirements of a "reasonable outcome" and sees which point they pick out; the other writes down a concrete bargaining procedure and sees how two rational parties make offers. Under certain conditions, the two routes lead to the same point. Finally the chapter returns to majority voting: vote trading in a vote is also negotiation, and it can leave both parties to every trade better off and, in the end, everyone worse off.

## The bargaining problem {#sec-bg-problem}

Nash's 1950 paper begins by saying that a two-person bargaining situation involves two individuals who "have the opportunity to collaborate for mutual benefit in more than one way" [@nash1950bargaining], as quoted in the survey of Binmore, Osborne, and Rubinstein [@binmore1992noncooperative, §1]. The theory of bargaining has to answer which way the two finally adopt. Rubinstein quotes Cross as saying that economists traditionally have had "very little to say" about such situations. As Rubinstein explains it, this very little is that the agreement is no worse than disagreement, and that no other agreement is preferred by both. Usually many agreements satisfy these two conditions, and as to which of them is chosen, economists tend to answer vaguely that it depends on the "bargaining ability" of the parties [@rubinstein1982perfect, §1]. Both theorems of this chapter say something more definite than this.

First, put Moot's situation in numbers. In the next release cycle, the review time left for large changes is 12 review days (numbers constructed for teaching, as are the other Moot numbers in this chapter). $r$ review days go to geo-replication, and the remaining $12 - r$ to transactions. The maintainer responsible for replication is called player 1, and the one responsible for transactions player 2. The core patch series of the replication track needs 4 review days to be merged, and until then each review day is worth twice as much to player 1 as afterward.

Below, utility expresses how each person values a division. Utility here is in the sense of von Neumann and Morgenstern: when a person compares lotteries between two arrangements, the comparison is by expected utility. Such a utility is determined only up to its origin and unit, which can be chosen arbitrarily, just as the Celsius and Fahrenheit scales record the same heat and cold [@roth1979axiomatic, Part I §A]. The two utilities are

$$
u_1(r) = \begin{cases} 2r, & 0 \le r \le 4, \\ r + 4, & 4 \le r \le 12, \end{cases} \qquad u_2(r) = 12 - r.
$$ {#eq-bg-moot}

Each division $r$ gives a pair of utilities $(u_1(r), u_2(r))$. As $r$ increases from 0 to 12, these points start at $(0, 12)$, pass through $(8, 8)$, and reach $(16, 0)$, forming a broken line. Review days can also be left unused. Counting all of these, the attainable pairs of utilities form a quadrilateral with vertices $(0, 0)$, $(16, 0)$, $(8, 8)$, and $(0, 12)$. This quadrilateral is a convex set, that is, every point on the segment between two points of the set is also in the set. In this example that holds even without lotteries. In general, convexity comes from lotteries: the two can agree to draw lots, for example to toss a coin to decide which of two divisions to use. If lotteries are allowed, the attainable pairs of utilities form a convex set, because the utility of a lottery is a weighted average of the utilities of the two outcomes [@roth1979axiomatic, Part I §B].

If they fail to agree, the project reviews patches first come, first served by default. By past proportions, each of the two tracks gets 3 review days, and the other 6 days go to other small changes. So the two utilities when they fail to agree are $d = (u_1(3), 3) = (6, 3)$.

::: {.definition #def-bg-problem title="The bargaining problem"}
A two-person bargaining problem is a pair $(S, d)$ [@roth1979axiomatic, Part I §B]:

- $S \subset \mathbb{R}^2$ is the feasible set; each point $x = (x_1, x_2)$ is a pair of utilities the two can obtain through some agreement; $S$ is a convex set and also a compact set, that is, bounded and closed;
- $d \in S$ is the disagreement point, the two people's utilities when they cannot reach unanimous agreement;
- there is a $y \in S$ with $y_1 > d_1$ and $y_2 > d_2$: an agreement can make both better off than disagreement.

Both know every detail of $S$ and $d$, including the other's utility. A solution of bargaining problems is a rule $\varphi$ that assigns to each problem a point $\varphi(S, d) \in S$. Write $S^+ = \{x \in S : x_1 \ge d_1,\ x_2 \ge d_2\}$.
:::

Roth stresses the unanimity in this model: any outcome other than the disagreement point requires everyone's agreement, so each person can veto it [@roth1979axiomatic, Part I §A]. In the example, the upper boundary of $S^+$ runs from $(6, 9)$ through $(8, 8)$ to $(13, 3)$; every division that gives the replication track between 3 and 9 review days lies on this broken line. None of these points is worse than disagreement, and for none of them is there an alternative that both prefer. Between 3 and 9 days, the two conditions above rule out no division.

## The Nash bargaining solution and its axioms {#sec-bg-nash}

Nash does not describe the course of the negotiation; instead he asks what requirements a solution should satisfy, and proves that four requirements determine exactly one solution [@nash1950bargaining]. The statement and proof below follow Roth's presentation [@roth1979axiomatic, Part I §B]. His formulation applies to any number of people; here the two-person case is taken.

::: {.definition #def-bg-axioms title="Nash's four axioms"}
Let $\varphi$ be a solution of bargaining problems.

- **Independence of equivalent utility representations**: for any $\kappa_1, \kappa_2 > 0$ and any $\mu_1, \mu_2$, if replacing each point $x$ by $(\kappa_1 x_1 + \mu_1, \kappa_2 x_2 + \mu_2)$ turns $(S, d)$ into $(S', d')$, then $\varphi_i(S', d') = \kappa_i \varphi_i(S, d) + \mu_i$, $i = 1, 2$.
- **Symmetry**: if $d_1 = d_2$, and $(x_2, x_1) \in S$ whenever $(x_1, x_2) \in S$, then $\varphi_1(S, d) = \varphi_2(S, d)$.
- **Independence of irrelevant alternatives**: if $S \subseteq T$ and $\varphi(T, d) \in S$, then $\varphi(S, d) = \varphi(T, d)$.
- **Pareto optimality** (weak form): if $x, y \in S$, $y_1 > x_1$, and $y_2 > x_2$, then $\varphi(S, d) \ne x$.
:::

The first says that when the origin and unit of utility change, the two people's preferences have not changed, and the solution should choose the same agreement [@roth1979axiomatic, Part I §B]. The second says that when nothing in the model distinguishes the two people, the solution should not distinguish them either. Nash at first interpreted symmetry as expressing "equal bargaining ability", and later regarded it as a statement about the information the model contains [@roth1979axiomatic, Part I §B]. The reason for the third is Nash's own, as Roth restates it: if the two regard $\varphi(T, d)$ as a fair agreement in $T$, they should also be willing to agree in advance not to consider points outside $S$, as long as $S$ contains $\varphi(T, d)$; the problem then becomes $(S, d)$. This axiom has the same name as Arrow's independence of irrelevant alternatives in @sec-arrow, but a different content: here it says that when the feasible set shrinks and the solution is still in it, the solution does not change. The fourth requires that the outcome the solution chooses cannot be replaced by another feasible outcome that both prefer. This is Roth's formulation: it rules out only alternatives that are strictly better for both. A stronger form also rules out alternatives that are better for one and the same for the other; it is called strong Pareto optimality, and the Nash bargaining solution satisfies both forms [@roth1979axiomatic, Part I §B]. Roth also points out that individual rationality (the solution is no lower than $d$) is implicit in Nash's original treatment [@roth1979axiomatic, Part I §B].

::: {.theorem #thm-bg-nash title="Nash's theorem"}
On the bargaining problems of @def-bg-problem, exactly one solution satisfies the four axioms of @def-bg-axioms. It is the Nash bargaining solution $N$: $N(S, d)$ is the point of $S^+$ that maximizes the product of gains $(x_1 - d_1)(x_2 - d_2)$ [@nash1950bargaining; @roth1979axiomatic, Part I §B, Theorem 1].
:::

::: {.proof}
**Step one: $N$ is well defined.** $S^+$ is compact and the product of gains is continuous, so the maximum is attained; $S$ has a point better for both than $d$, so the maximum $P$ is positive. Suppose two different points $x, x'$ both attain $P$, and write the gains $g = x - d$, $g' = x' - d$. Since $x, x' \in S^+$, the gains are nonnegative, and their products are positive, so all four components are positive. The midpoint $(x + x')/2$ is in $S^+$ ($S$ is convex), and its product of gains is $\frac{1}{4}(2P + g_1 g_2' + g_1' g_2)$. By the inequality of arithmetic and geometric means, $g_1 g_2' + g_1' g_2 \ge 2\sqrt{g_1 g_2 g_1' g_2'} = 2P$. Equality holds only when $g_1/g_1' = g_2/g_2'$, and then $g_1 g_2 = g_1' g_2'$ gives $g = g'$, contrary to $x \ne x'$. So the inequality is strict, and the midpoint's product of gains exceeds $P$, contradicting that $P$ is the maximum. The maximizer is unique.

**Step two: $N$ satisfies the four axioms.** Under a change of utility representation, every point's product of gains is multiplied by the same positive number $\kappa_1 \kappa_2$, so the maximizer does not change. When the problem is symmetric, swapping the two components of $N(S, d)$ gives a point that also attains the maximum, and by uniqueness it is $N(S, d)$ itself, so the two components are equal. A maximum attained on $T$ that lies in $S \subseteq T$ is also the maximum on $S$. If $y$ is better than $x \in S^+$ for both, $y$ has a larger product of gains, and $x$ is not the maximizer.

**Step three: $N$ is the only solution satisfying the four axioms.** Let $\varphi$ satisfy the four axioms, let $(S, d)$ be any problem, and let $\hat{x} = N(S, d)$. Taking $\kappa_i = 1/(\hat{x}_i - d_i)$ and $\mu_i = -d_i/(\hat{x}_i - d_i)$ turns $d$ into $(0, 0)$ and $\hat{x}$ into $(1, 1)$, giving $(S', 0)$. By step two, $N(S', 0) = (1, 1)$.

First, every point $y$ of $S'$ satisfies $y_1 + y_2 \le 2$. Otherwise, write $y - (1, 1) = (a_1, a_2)$ with $a_1 + a_2 > 0$. By convexity, the point $y' = (1, 1) + \varepsilon(a_1, a_2)$ is in $S'$ for every $0 < \varepsilon \le 1$; its product of gains is $1 + \varepsilon(a_1 + a_2) + \varepsilon^2 a_1 a_2$, which exceeds 1 when $\varepsilon$ is small enough, and the two components of $y'$ are then positive. This contradicts that $(1, 1)$ maximizes the product of gains in $S'^+$. Roth uses the separating hyperplane theorem at this step; here it is replaced by an elementary argument that works only for two people.

$S'$ is compact, so for a large enough $B$, the triangle $A = \{x : x_1 + x_2 \le 2,\ x_1 \ge -B,\ x_2 \ge -B\}$ contains $S'$. $(A, 0)$ is a symmetric problem, so by symmetry the two components of $\varphi(A, 0)$ are equal; both prefer $(1, 1)$ to a point $(\lambda, \lambda)$ of the diagonal with $\lambda < 1$, so by Pareto optimality $\varphi(A, 0) = (1, 1)$. $(1, 1)$ is in $S'$, so by independence of irrelevant alternatives $\varphi(S', 0) = (1, 1)$. Finally, by independence of equivalent utility representations, reversing the transformation gives $\varphi(S, d) = \hat{x}$.
:::

The assumptions the proof uses, and those it does not, are as follows. $S$ being compact guarantees that the maximizer exists; $S$ being convex guarantees that the maximizer is unique, and also that the points on the segment in step three are feasible; the existence of a point better for both guarantees that the product of gains is positive and that the transformation in step three is defined. Independence of equivalent utility representations is used twice: to turn any problem into its standard form, and at the end to turn it back. Symmetry and Pareto optimality are each used only once, on the symmetric triangle $A$, and independence of irrelevant alternatives carries the result on $A$ over to $S'$. The proof uses only the weak form of Pareto optimality, does not take individual rationality as an axiom, and does not require the boundary of the feasible set to be smooth; the example's boundary has a kink. The von Neumann-Morgenstern property of utility enters the proof only through the first axiom and the convexity of $S$. Without any one of the axioms, some other solution satisfies the other three (@tbl-bg-drop).

::: {.table #tbl-bg-drop title="Solutions that satisfy the other three axioms when one is dropped"}
| Axiom dropped | A solution satisfying the other three |
|---|---|
| Pareto optimality | The disagreement solution: $\varphi(S, d) = d$ |
| Symmetry | Player 1's lexicographic dictatorship: first maximize $x_1$, then maximize $x_2$ |
| Independence of irrelevant alternatives | The Kalai-Smorodinsky solution (@sec-bg-ks) |
| Independence of equivalent utility representations | Roth's equal gains solution E: first maximize the smaller gain, then the larger (@sec-bg-units) |
:::

The first two rows come from Roth. With Pareto optimality replaced by individual rationality, exactly two solutions satisfy the other three axioms: the Nash bargaining solution and the disagreement solution [@roth1979axiomatic, Part I §B, Theorem 2]. The lexicographic dictatorship satisfies the three axioms other than symmetry [@roth1979axiomatic, Part I §B]. Dropping symmetry also gives a family of weighted solutions: for each pair of positive weights $w_1, w_2$, maximize $(x_1 - d_1)^{w_1}(x_2 - d_2)^{w_2}$ [@roth1979axiomatic, Part I §B, Theorem 3]. The last two rows are discussed in the next two subsections, and the points these solutions choose in the review-day example are in @tbl-bg-points.

::: {.example #ex-bg-nash title="The Nash bargaining solution for the review days"}
$d = (6, 3)$. The upper boundary of $S^+$ consists of two segments.

- The first lies on the line $u_2 = 12 - u_1/2$, with $6 \le u_1 \le 8$. The gains are $g_1 = u_1 - 6$ and $g_2 = 6 - g_1/2$, and the product $g_1(6 - g_1/2)$ increases with $g_1$ for $g_1 < 6$, so the maximizer on this segment is the endpoint $(8, 8)$, with product $2 \times 5 = 10$.
- The second lies on the line $u_1 + u_2 = 16$, with $8 \le u_1 \le 13$. Here $g_1 + g_2 = 7$, and the product is largest at $g_1 = g_2 = 3.5$. The point $(9.5, 6.5)$ lies inside this segment, with product $12.25$.

So $N(S, d) = (9.5, 6.5)$. By @eq-bg-moot, $u_1(r) = r + 4 = 9.5$ gives $r = 5.5$: the replication track gets 5.5 review days, and the transactions track 6.5.
:::

On a straight edge, the Nash bargaining solution has a geometric characterization. Let the edge lie on the line $k u_1 + u_2 = c$ ($k > 0$); in terms of gains this is $g_2 = h - k g_1$, with $h = c - d_2 - k d_1$. The product $g_1(h - k g_1)$ is largest at $g_1 = h/(2k)$, where $g_2 = h/2$. This point is exactly the midpoint between the line's intersections with $u_1 = d_1$ and $u_2 = d_2$. In the example, the line $u_1 + u_2 = 16$ meets $u_1 = 6$ at $(6, 10)$ and $u_2 = 3$ at $(13, 3)$, and the midpoint is $(9.5, 6.5)$. When the midpoint is not on the edge, the maximizer of the product on the edge is the endpoint closer to the midpoint.

```{figure}
//| figure: bg-nash
//| label: fig-bg-nash
//| fig-cap: "The Nash bargaining solution in the review-day example (numbers constructed for teaching; the model is in @def-bg-problem, the solution in @thm-bg-nash). The gray region is the feasible set S, the point marked d is the disagreement point, and the two dotted lines u₁ = d₁ and u₂ = d₂ from d enclose S⁺. The point N in the seal-red frame is the point with the largest product of gains, the gray dashed curve is the level curve through it, and the magenta segment is the part of the line extending N's edge that the two dotted lines cut off. Drag the point d, or the two sliders, to move the disagreement point. The \"Feasible set\" buttons cap the replication track at 7 days, and the part removed is hatched; the \"Units of transactions' utility\" buttons multiply the utility of the transactions track by 2, and the vertical scale doubles with it. The \"Compare with\" menu adds another solution (an open circle), with its construction drawn dash-dotted: for the Kalai-Smorodinsky solution, the line from d to the ideal point; for Roth's equal gains solution E, the ray along which the two gains are equal."
```

The default state of @fig-bg-nash is this example: the level curve touches the feasible set at N, and N is the midpoint of the magenta segment. Move the transactions track's disagreement payoff $d_2$ from 3 to 5, meaning that the transactions track gets 5 review days if they fail to agree, and N moves to $(8.5, 7.5)$: the transactions track gets 7.5 review days in the agreement. As long as N stays inside the second segment, it is $\big((16 + d_1 - d_2)/2,\ (16 - d_1 + d_2)/2\big)$: for each 1 by which one side's position after a failure improves, that side gets 1/2 more in the agreement. This rule does not depend on the slope of the edge. By the midpoint characterization above, when N is inside an edge on the line $k u_1 + u_2 = c$, $N_1 = d_1/2 + (c - d_2)/(2k)$ and $N_2 = d_2/2 + (c - k d_1)/2$: each increase of 1 in $d_1$ raises $N_1$ by 1/2, and each increase of 1 in $d_2$ raises $N_2$ by 1/2, each in its own units. When N falls on a kink or on a curved boundary, this rule need not hold (the book's calculation). Move $d_2$ further, to 6, and N stops at the kink $(8, 8)$. By the formula for the second segment, when $d_1 < d_2$ the midpoint on the second segment has passed the kink; by the formula for the first segment, when $d_2 < 4 + d_1/2$ the maximizer on the first segment has also passed the kink. When $d$ lies between these two lines, N stays at the kink (the book's calculation).

### The Kalai-Smorodinsky solution {#sec-bg-ks}

Independence of irrelevant alternatives is the most often questioned of the four axioms. Roth points out that the word "irrelevant" in its name already prejudges the issue, and that a more descriptive name would be "independence of alternatives other than the disagreement point" [@roth1979axiomatic, Part II §D]. Rubinstein holds that this axiom has not received a proper defense, and that it is better suited to the normative question, what the just agreement is [@rubinstein1982perfect, §1].

The Kalai-Smorodinsky solution gives up this axiom. It is named after Kalai and Smorodinsky, who gave an axiomatic characterization of it [@kalai1975other]; Roth points out that it had already been studied earlier from other angles [@roth1979axiomatic, Part II §D]. What follows is based on Roth's statement [@roth1979axiomatic, Part II §D]. The ideal point $\bar{x}(S)$ is made up of the largest utility each side can obtain in $S^+$: $\bar{x}_i = \max\{x_i : x \in S^+\}$. It is not the same as a voter's ideal point in @sec-mn-agenda: there it means the position in the issue space that a voter likes best; here it is a point put together from the largest utilities the two can each obtain. The Kalai-Smorodinsky solution $K(S, d)$ is the furthest point of $S$ on the line from $d$ to the ideal point. It is the only solution of two-person problems that satisfies the following four conditions: strong Pareto optimality, symmetry, independence of equivalent utility representations, and individual monotonicity. Individual monotonicity requires that if the feasible set grows from $S$ to $T$, while the points of $S^+$ and $T^+$ at which player $i$ gets only $d_i$ are the same, then player $i$ gets no less in $T$ than in $S$. As Roth explains it, for every payoff level of the other side, the range of payoffs available to player $i$ has then grown, and what he finally gets should not decrease either [@roth1979axiomatic, Part II §C]. When utility can be freely given up within the feasible set (as in the review-day example and in Kalai and Smorodinsky's example below), this condition says that player $j$'s ideal value stays the same.

In the review-day example, the ideal point is $(13, 9)$: the replication track can get at most 9 days, and the transactions track at most 9 days. The segment from $(6, 3)$ toward $(13, 9)$ meets $u_1 + u_2 = 16$ at $K = (127/13, 81/13) \approx (9.77, 6.23)$, and the replication track gets about 5.77 review days. Now suppose the project rules that the replication track can be given at most 7 review days. The part of the feasible set with $u_1 > 11$ is removed; $N = (9.5, 6.5)$ is not among the removed points, so by independence of irrelevant alternatives the Nash bargaining solution does not change. The Kalai-Smorodinsky solution does change: the ideal point becomes $(11, 9)$, and $K$ moves to $(101/11, 75/11) \approx (9.18, 6.82)$; the replication track loses about 0.6 review days. In @fig-bg-nash, choose "replication ≤ 7 days" and pick the Kalai-Smorodinsky solution under "Compare with" to see this move. The removed points were not chosen, but they raised the most the replication track could get in the feasible set. As Roth puts it, this solution describes bargaining in which, when the most a side can get falls, what he finally gets falls with it.

Conversely, the Nash bargaining solution does not satisfy individual monotonicity. The example Kalai and Smorodinsky used to contrast the two solutions is the following (as Roth restates it [@roth1979axiomatic, Part II §D]): $S$ is the convex hull of $(0, 0)$, $(0, 1)$, $(1, 0)$, and $(3/4, 3/4)$, and $T$ is the convex hull of $(0, 0)$, $(0, 1)$, $(1, 0)$, and $(1, 0.7)$. $T$ contains $S$, and both have the ideal point $(1, 1)$. $N(S, 0) = (3/4, 3/4)$ and $N(T, 0) = (1, 0.7)$: for every payoff level of player 1, $T$ gives player 2 more possibilities, yet player 2 gets less in $T$. The Kalai-Smorodinsky solution in $T$ is $(10/13, 10/13)$. The axioms of the two theorems are essentially the same (Roth's words); they differ in independence of irrelevant alternatives versus individual monotonicity, and in using the weak form of Pareto optimality in the former and the strong form in the latter [@roth1979axiomatic, Part II §D]. Which to choose depends on which points of the feasible set one thinks should carry information that affects the result; mathematics itself does not make this choice.

### Solutions that change with the units {#sec-bg-units}

The most intuitive solution may be to give the two equal gains: start from $d$, go along the ray on which the two gains are equal, and take the furthest point of $S$. Roth calls it the symmetric proportional solution, one of the proportional solutions [@roth1979axiomatic, Part II §C]. It satisfies symmetry and independence of irrelevant alternatives, but it stays unchanged only when the two people's units change in the same proportion at the same time. Comparing the sizes of the two gains presupposes that the two utilities can be compared with each other; Roth points out that the notion of "disproportionate gains" makes sense only when the ratio of the two gains means something. Under what conditions such comparisons hold is the question of @sec-ar-cardinal. The symmetric proportional solution may also fail to be Pareto optimal. Roth's example: $S$ is the convex hull of $(0, 0.25)$, $(1.5, 0.5)$, $(2, 0)$, and $(0, 0)$, $d = (0, 0)$, the furthest point on the ray is $(0.3, 0.3)$, and $(1.5, 0.5)$ is better for both. It violates two axioms at once, so it cannot fill the last row of @tbl-bg-drop.

What fills this row is Roth's equal gains solution E: first maximize the smaller gain, then maximize the larger one [@roth1979axiomatic, Part II §C]. When the strongly Pareto optimal points include one at which the two gains are equal, E chooses it; when they do not, E chooses the strongly Pareto optimal point that comes closest to equal gains. In Roth's example, E chooses $(1.5, 0.5)$. Roth proved a characterization of E for two-person problems in which the upper boundary of the feasible set is a continuous decreasing curve. On this class of problems, E is the only solution that satisfies the following four conditions: strong individual rationality (both strictly better off than at the disagreement point), strong Pareto optimality, independence of irrelevant alternatives, and a weaker invariance. This invariance is weaker than independence of equivalent utility representations: it requires only that the solution be unchanged under transformations that preserve each person's order of preference and also preserve, at every outcome, which side makes the larger gain [@roth1979axiomatic, Part II §C, Theorem 13]. When the two units change in the same proportion, which side gains more does not change, and E is unaffected; when the two units change separately, that need not be so.

E satisfies the other three axioms of @def-bg-axioms, and the reasons are all short. When the problem is symmetric, by convexity the point maximizing the smaller gain can only lie on the diagonal, so E satisfies symmetry. If $y$ is better than $x$ for both, the smaller gain of $y$ is larger than that of $x$, so $x$ is not the point E chooses, and E satisfies Pareto optimality. When the feasible set shrinks and $E(T, d)$ is still in it, the maximum of the smaller gain does not change, and neither does the subsequent choice of the larger gain, so E satisfies independence of irrelevant alternatives. Roth also points out that only on problems in which no strongly Pareto optimal point gives equal gains can experiments tell E apart from the symmetric proportional solution [@roth1979axiomatic, Part II §C].

In the review-day example, the second segment has slope $-1$, the point of equal gains is exactly $(9.5, 6.5)$, and E coincides with the Nash bargaining solution. Now multiply all of the transactions track's utilities by 2: the preferences have not changed, only the unit has; $d$ becomes $(6, 6)$, and the second segment becomes $u_2 = 2(16 - u_1)$. The Nash bargaining solution becomes $(9.5, 13)$, which in the original units still gives the replication track 5.5 days. E, however, moves to $(32/3, 32/3)$, which in the original units is $(10.67, 5.33)$, and the replication track gets about 6.67 days. Here the point of equal gains lies on the boundary, and the symmetric proportional solution gives the same point. The choice of unit carries no information at all, yet it moves about one review day from one side to the other. In @fig-bg-nash, switch "Units of transactions' utility" to "doubled" and pick Roth's equal gains solution E under "Compare with" to see this move. @tbl-bg-points summarizes the days each solution gives the replication track under the two units.

::: {.table #tbl-bg-points title="The points each solution chooses in the review-day example ($d = (6, 3)$), and the days after the utility of the transactions track is multiplied by 2"}
| Solution | Point in the example | Review days for replication | Review days for replication after the other track's utility is multiplied by 2 |
|---|---|---|---|
| Nash bargaining solution | $(9.5, 6.5)$ | 5.5 | 5.5 |
| Disagreement solution | $(6, 3)$ | 3 (no agreement) | 3 |
| Player 1's lexicographic dictatorship | $(13, 3)$ | 9 | 9 |
| Kalai-Smorodinsky solution | $(9.77, 6.23)$ | 5.77 | 5.77 |
| Roth's equal gains solution E | $(9.5, 6.5)$ | 5.5 | 6.67 |
:::

## Alternating offers: patience and order decide the shares {#sec-bg-alternating}

Nash's axioms say nothing about how the two get to that point. Rubinstein points out that it was Nash himself who felt the need to complement the axiomatic approach with a noncooperative game [@rubinstein1982perfect, §1]. In 1982 Rubinstein gave such a model: the two make alternating offers, and the bargaining procedure is written out in full.

First, an example with only a few rounds. Two people divide a pie, and with each round of delay, player $i$'s valuation of the same share is multiplied by a number $\delta_i$ between 0 and 1. The bargaining lasts at most two rounds: player 1 first proposes a division; if player 2 rejects it, he proposes a division himself; if player 1 rejects that too, both get 0. In the second round, player 1 also gets only 0 by rejecting (when he is indifferent, he is assumed to accept), so player 2 will propose that the whole pie be his. In the first round, player 2 knows that by rejecting he can get the whole pie, but one round later, which is worth $\delta_2$ to him; so player 1 need only give him $\delta_2$ and keep $1 - \delta_2$, and player 2 will accept. When the bargaining lasts at most three rounds, the last offer is player 1's, and he takes the whole pie; one round earlier, player 2 has to give him $\delta_1$ and keeps $1 - \delta_1$; one more round earlier, player 1 gives player 2 $\delta_2(1 - \delta_1)$ and keeps $1 - \delta_2(1 - \delta_1)$. This method of reasoning back from the last round is called backward induction. With $\delta_1 = 0.9$ and $\delta_2 = 0.8$, player 1 gets 0.2 with at most two rounds, 0.92 with three, and 0.344 and 0.862 with four and five; these lie alternately on either side of the 0.714 given by @eq-bg-share below and come ever closer to it (the book's calculation). When the number of rounds has no limit, there is no last round to reason back from; this is Rubinstein's model.

::: {.definition #def-bg-alternating title="Rubinstein's alternating offers model"}
Two people divide a pie of size 1 [@rubinstein1982perfect, §§1–2].

1. At times $t = 0, 2, 4, \ldots$, player 1 proposes a division $(x, 1 - x)$, $0 \le x \le 1$, with $x$ going to player 1 (the $x$ of this section and the $y^*$ below are shares, not points of a feasible set); player 2 accepts or rejects.
2. At times $t = 1, 3, 5, \ldots$, player 2 proposes a division, and player 1 accepts or rejects.
3. If one side accepts, the deal is made on this division and the game ends; a rejection leads to the next time, at which the side that rejected makes the offer. Nothing binds the players to offers made in the past, and the time the bargaining may take has no limit [@binmore1992noncooperative, §2]. If they never agree, both get 0.
4. If the deal $(x, 1 - x)$ is made at time $t$, player 1's utility is $x\delta_1^t$ and player 2's is $(1 - x)\delta_2^t$. $\delta_1, \delta_2$ are the two players' discount factors, $0 \le \delta_i \le 1$; a smaller one means less patience. For $\delta_i = 0$ there is a separate convention: player $i$ always prefers an earlier deal, even with a smaller share, and among deals at the same time, the larger the share the better [@rubinstein1982perfect, §2].

Both know every detail of the model.
:::

A player's strategy specifies what he offers, and which offers he accepts, after every possible history. A pair of strategies forms an equilibrium if neither side can get more by switching alone to another strategy (@def-cv-nash). The equilibrium concept used here is subgame-perfect equilibrium: not only do the strategies chosen at the start form an equilibrium, but so do the strategies planned for after every possible history [@rubinstein1982perfect, §1]. This requirement rules out threats that are not credible. One side can claim "this is my final offer", but if sticking to it after a rejection would not be in his interest, the other side can dismiss it as bombast [@binmore1992noncooperative, §2].

::: {.theorem #thm-bg-rubinstein title="Rubinstein's theorem"}
In the model of @def-bg-alternating, if at least one $\delta_i$ is less than 1 and at least one is greater than 0, the subgame-perfect equilibrium is unique. In it, player 1 proposes at $t = 0$ that he get

$$
x^* = \frac{1 - \delta_2}{1 - \delta_1 \delta_2},
$$ {#eq-bg-share}

and player 2 accepts at once. When it is player 2's turn to propose, he offers player 1 $y^* = \delta_1 x^*$ [@rubinstein1982perfect, §6, Conclusion 2; @binmore1992noncooperative, §2.1].
:::

Rubinstein's Conclusion 2 says that the division in equilibrium is unique; that the equilibrium strategies are unique and that player 2 accepts at once is how Result 1 of the survey states it [@binmore1992noncooperative, §2.1, Result 1].

::: {.derivation}
**The form of the equilibrium.** Suppose both use the following strategies: player 1, when proposing, always proposes $x^*$ for himself, and player 2, when proposing, always offers player 1 $y^*$. When responding, each accepts an offer no smaller than the discounted value of what he could get by proposing in the next round. The side making an offer gives the other exactly what the other could get after rejecting, by proposing in the next round [@binmore1992noncooperative, §2.1]:

$$
1 - x^* = \delta_2 (1 - y^*), \qquad y^* = \delta_1 x^*.
$$

Substituting the second equation into the first gives $1 - x^* = \delta_2(1 - \delta_1 x^*)$, which solves to @eq-bg-share. Offering less, one would be rejected; offering more, one would give away share for nothing. So this pair of strategies is an equilibrium in every subgame. The theorem's first condition (at least one $\delta_i$ less than 1) guarantees that the denominator $1 - \delta_1 \delta_2$ is positive. The second excludes the case in which both discount factors are 0, and its role in the proof is not discussed here.

**Uniqueness.** Below is Shaked and Sutton's argument, following the survey of Binmore, Osborne, and Rubinstein [@binmore1992noncooperative, §2.1], written here for the special case of dividing a pie. Let $\overline{\sigma}_1$ and $\underline{\sigma}_1$ be the supremum and infimum of what player 1 gets in the subgame-perfect equilibria when he proposes first, that is, the largest and smallest values, which may not be attained. $\overline{\sigma}_2$ and $\underline{\sigma}_2$ are the supremum and infimum of what player 2 gets when he proposes first. After player 2 rejects, he proposes first, and the discounted value of what he gets is at most $\delta_2 \overline{\sigma}_2$. So when player 1 proposes a share for himself slightly less than $1 - \delta_2 \overline{\sigma}_2$, player 2 must accept, which gives $\underline{\sigma}_1 \ge 1 - \delta_2 \overline{\sigma}_2$. Likewise, when player 2 proposes first, player 1 can get at least $\delta_1 \underline{\sigma}_1$ by rejecting, so $\overline{\sigma}_2 \le 1 - \delta_1 \underline{\sigma}_1$. Together, $\underline{\sigma}_1 \ge 1 - \delta_2(1 - \delta_1 \underline{\sigma}_1)$, that is, $\underline{\sigma}_1 \ge x^*$. The reasoning for the upper bound is similar. If player 1's offer is accepted at once, player 2 can get at least $\delta_2 \underline{\sigma}_2$ by rejecting, so player 1 gets at most $1 - \delta_2 \underline{\sigma}_2$. If agreement is postponed until after player 2's offer, player 1 gets at most $\delta_1(1 - \underline{\sigma}_2)$, which does not exceed the former. So $\overline{\sigma}_1 \le 1 - \delta_2 \underline{\sigma}_2$. Likewise $\underline{\sigma}_2 \ge 1 - \delta_1 \overline{\sigma}_1$, and together these give $\overline{\sigma}_1 \le x^*$. So $\underline{\sigma}_1 = \overline{\sigma}_1 = x^*$: player 1's equilibrium payoff when he proposes first is unique, and the uniqueness of the equilibrium strategies follows from it.
:::

@tbl-bg-shares lists the shares for several pairs of discount factors (computed by this book from @eq-bg-share).

::: {.table #tbl-bg-shares title="Equilibrium shares under alternating offers (computed from @eq-bg-share)"}
| $\delta_1$ | $\delta_2$ | Player 1's own share $x^*$ when he proposes first | $y^*$ offered to player 1 when player 2 proposes first |
|---|---|---|---|
| 0.5 | 0.5 | 0.667 | 0.333 |
| 0.9 | 0.9 | 0.526 | 0.474 |
| 0.99 | 0.99 | 0.503 | 0.497 |
| 0.9 | 0.8 | 0.714 | 0.643 |
| 0.8 | 0.9 | 0.357 | 0.286 |
:::

The table and the formula show three regularities, all of which Rubinstein pointed out [@rubinstein1982perfect, §1, §6]. First, the shares change monotonically with the discount factors: the larger one side's discount factor (the more patient it is), the larger its share; the larger the other side's discount factor, the smaller its share. Second, proposing first is an advantage: when the two are equally patient, with $0 < \delta < 1$, the side that proposes first gets $1/(1 + \delta)$, more than half; as $\delta$ goes to 1, this advantage gradually disappears. Third, the two extremes: when $\delta_2 = 0$, the pie is worth nothing to player 2 after the first round, he has no threat at all, and player 1 gets everything. When $\delta_1 = 0$, player 1 can get only $1 - \delta_2$, the part that player 2 would lose by rejecting and waiting for the next round.

So the shares are decided by patience and by who proposes first together; patience alone does not decide them. With $\delta_1 = 0.5$ and $\delta_2 = 0.55$, player 1 is less patient than the other side, yet by proposing first he gets $0.45/0.725 \approx 0.621$, more than half (the book's calculation). Conversely, when $\delta_1 \ge \delta_2$, the $x^*$ that player 1 gets by proposing first is no less than $1/(1 + \delta_2)$, always more than half.

```{figure}
//| figure: bg-alternating
//| label: fig-bg-alternating
//| fig-cap: "Shares in Rubinstein's alternating offers model (the model is in @def-bg-alternating, the shares are computed from @eq-bg-share). The upper bar is the division agreed when player 1 proposes first, in a seal-red frame; the lower bar is the division player 2 offers when he proposes first. Blue goes to player 1, orange to player 2. The lower plot shows player 1's share as a function of his discount factor: the blue line takes the current δ₂, the gray dashed line is 1/(1+δ), for when the two discount factors are equal, and the dotted line marked 1/2 is one half. Drag the two sliders to change the discount factors, or click the lower plot to set δ₁."
```

The default state of @fig-bg-alternating is the fourth row of the table: player 1's discount factor is 0.9, player 2's is 0.8, and player 1, proposing first, gets 0.714. Swap the two sliders to 0.8 and 0.9, and the share drops to 0.357: the advantage of proposing first does not make up for the difference in patience.

### When the time between offers goes to zero {#sec-bg-limit}

The shares above depend on how long "one round" is. Let the time between two offers be $\tau$, and $\delta_i = \exp(-\rho_i \tau)$. $\rho_i$ is player $i$'s discount rate: value is multiplied by $\exp(-\rho_i)$ per unit of time, and the smaller $\rho_i$, the more patient the player. Substituting into @eq-bg-share, as $\tau \to 0$ [@binmore1992noncooperative, §2.3]

$$
x^* = \frac{1 - \exp(-\rho_2 \tau)}{1 - \exp(-(\rho_1 + \rho_2)\tau)} \to \frac{\rho_2}{\rho_1 + \rho_2}.
$$ {#eq-bg-limit}

The derivation uses only $1 - \exp(-a\tau) \approx a\tau$ for small $\tau$. With $\rho_1 = 1$ and $\rho_2 = 2$, $x^* \approx 0.910$ at $\tau = 1$, about 0.699 at $\tau = 0.1$, and about 0.670 at $\tau = 0.01$; the limit is $2/3$ (the book's calculation). When the time between offers is very short, who goes first becomes irrelevant [@binmore1992noncooperative, §3].

This limit can be read as a Nash bargaining solution. Binmore, Osborne, and Rubinstein point out that as the time between offers goes to zero, the equilibrium payoffs approach an asymmetric Nash bargaining solution, with the disagreement point placed at the impasse payoffs $(0, 0)$, what the two get if they never agree [@binmore1992noncooperative, §3]. Its weights are $w_i = 1/\rho_i$: the smaller the discount rate (the more patient the player), the larger the weight [@binmore1992noncooperative, §3, §3.1]. They also caution that the utilities here are not von Neumann-Morgenstern utilities, and that describing the point this way is only a convenience. On the problem of dividing a pie this can be checked directly: $u_1^{1/\rho_1}(1 - u_1)^{1/\rho_2}$ is largest at $u_1 = \rho_2/(\rho_1 + \rho_2)$, the same as @eq-bg-limit. When the two discount rates are equal, the limit is the symmetric Nash bargaining solution, half each. They also point out that if the utilities are rescaled according to the two people's time preferences, the limit is the symmetric Nash bargaining solution for these utilities. So a difference in patience can be written in two ways: as weights, or into the utilities. Binmore, Rubinstein, and Wolinsky note that modelers often use the asymmetric Nash bargaining solution to capture imprecisely defined differences in "bargaining power"; in their analysis, the sources of the weights can be stated, for example asymmetries in the bargaining procedure [@binmore1986nash, §4]. Another derivation replaces the cost of delay by the risk that in each round the negotiation breaks down for outside reasons. As the probability of breakdown goes to zero, the equilibrium likewise approaches the Nash bargaining solution, with the disagreement point placed at the payoffs at breakdown [@binmore1992noncooperative, §3].

This correspondence has three conditions: the time between offers is very short, or the probability of breakdown very small; utility is linear in the share of the pie, or rescaled in the way above; and the disagreement point is taken as the payoffs at impasse or at breakdown. The last condition has practical consequences, discussed separately below.

### Outside options {#sec-bg-outside}

A party to a negotiation can often leave the table and take the best alternative available elsewhere. Binmore, Rubinstein, and Wolinsky define an outside option as the best a side can get by withdrawing from the bargaining unilaterally [@binmore1986nash, §4]. In their model, the outside options are a pair of payoffs $e = (e_1, e_2)$: whichever side withdraws, the two get $e_1$ and $e_2$ [@binmore1986nash, §4; @binmore1992noncooperative, §3.1]. Intuitively, the outside options should simply be the disagreement point. The alternating offers model gives a different answer. In this model, each side is allowed to opt out after rejecting the other's offer [@binmore1992noncooperative, §2.6]. As long as each side's outside option is below the discounted value of what he gets by proposing in the next round, the opportunity to opt out is irrelevant to the equilibrium outcome, and both prefer to continue bargaining [@binmore1992noncooperative, §2.6]. Stated in terms of the Nash bargaining solution, the disagreement point is still the payoffs at impasse (or at breakdown). The outside options only place constraints on the solution, which becomes the point that maximizes the product of gains subject to the two getting no less than $e_1$ and $e_2$ respectively [@binmore1986nash, §4]. In the limit as the time between offers goes to zero, if only one side's outside option exceeds what he gets in the Nash bargaining solution, he gets exactly his outside option, and the other side gets the rest. If both sides' outside options exceed it, there is no agreement [@binmore1992noncooperative, §3.1]. The example Binmore, Rubinstein, and Wolinsky give is wage bargaining: the outside options are the income the employee can get from another job and what the employer can get by hiring someone else. The disagreement point is the two sides' incomes during the dispute, and the two can be very different [@binmore1986nash, §4].

::: {.case title="Moot's review days: when a way out changes the division"}
Back to the review-day example. A company that depends on geo-replication offers to have its own engineers review the replication patches, on condition that the replication maintainer no longer takes part in this round of Moot's allocation. If the replication maintainer leaves this allocation, the review days he gives up return to the default queue, and the transactions track still gets 3 days, so the outside options are $e = (e_1, 3)$, where $e_1$ is the utility of this way out for player 1. Every $e$ below lies inside $S$, below the upper boundary. During the negotiation, patches are still reviewed first come, first served, so the disagreement point is still $d = (6, 3)$. The computation below uses the constrained form above, that is, the case of a very short time between offers. $e_1 = 9$, equivalent to 5 review days inside Moot, is below the 9.5 the agreement gives him: the division does not change, 5.5 days for replication and 6.5 for transactions. With $e_1 = 10.5$, the solution becomes $(10.5, 5.5)$: 6.5 days for replication and 5.5 for transactions; the transactions maintainer gives up exactly enough to keep the replication maintainer at the table. If this way out were mistaken for the disagreement point, taking $d = (10.5, 3)$, the computed agreement would be $(11.75, 4.25)$: 7.75 days for replication, 1.25 days more than the model above gives. In this model, one side's way out changes the division only if it exceeds what the agreement gives him; once it does, he gets exactly the value of this way out. If the way out is better than anything an agreement could give him, the question is no longer how to divide, but whether to leave; see @sec-exit.
:::

## The gains and harms of vote trading {#sec-bg-logrolling}

Negotiation also happens inside voting. When several people decide many proposals one at a time by majority vote, two of them can exchange votes: one votes for a proposal the other cares about, in return for the other's vote on a proposal the first cares about. This is vote trading, also called logrolling. Riker and Brams analyzed it with a formal model in 1973 [@riker1973paradox, abstract]. The paper's abstract reports that vote trading does improve the position of the traders, while it may impose a cost on those who do not trade. It also reports that occasional trading is probably good for society, while systematic trading may produce a paradox of vote trading. The paradox is that every trade gives the traders an immediate advantage, yet once everybody has traded, everybody is worse off than before. The abstract also says that vote trading may fail to reach a stable equilibrium that is Pareto optimal for members or for coalitions [@riker1973paradox, abstract].

Below is an example this book constructs to illustrate the paradox. Moot's design review consists of three maintainers, X, Y, and Z, and each proposal is decided by two votes of the three. There are six proposals, two for each pair of maintainers: one brings 4 to one of the pair, $-1$ to the other, and $-4$ to the third maintainer; the other swaps the roles of the first two (@tbl-bg-bills). Each proposal sums to $-1$.

::: {.table #tbl-bg-bills title="What the six proposals bring the three maintainers (numbers constructed for teaching)"}
| Proposal | X | Y | Z |
|---|---|---|---|
| X's first proposal | 4 | $-1$ | $-4$ |
| Y's first proposal | $-1$ | 4 | $-4$ |
| Y's second proposal | $-4$ | 4 | $-1$ |
| Z's first proposal | $-4$ | $-1$ | 4 |
| X's second proposal | 4 | $-4$ | $-1$ |
| Z's second proposal | $-1$ | $-4$ | 4 |
:::

If everyone votes by true preferences, each proposal gets only its proposer's vote and fails 1 to 2, and all three have utility 0. Now X and Y trade: X votes for Y's first proposal, and Y for X's first proposal. Both pass 2 to 1; X gets $4 - 1 = 3$, Y also gets 3, and Z gets $-8$. Z therefore approaches Y: Y votes for Z's first proposal, and Z for Y's second proposal. This trade again gives Y and Z 3 more each and X $-8$ more, and the cumulative utilities are $(-5, 6, -5)$. Finally X and Z trade, gaining 3 more each, while Y gets $-8$ more, and the cumulative utilities are $(-2, -2, -2)$.

::: {.example .trace #ex-bg-logroll title="Cumulative utilities after three vote trades (numbers constructed for teaching)"}
| Step | Proposals newly passed | X | Y | Z |
|---|---|---|---|---|
| Voting by true preferences | none | 0 | 0 | 0 |
| X and Y trade | X's first proposal, Y's first proposal | 3 | 3 | $-8$ |
| Y and Z trade | Y's second proposal, Z's first proposal | $-5$ | 6 | $-5$ |
| X and Z trade | X's second proposal, Z's second proposal | $-2$ | $-2$ | $-2$ |
:::

Every trade, whatever trades have been made before it, gives each of the two traders 3 more and the third person $-8$ more (for the reason, see part 1 of @exr-bg-trades). So each trade, at the time it is made, is a good deal for both traders, and once all three are made, everyone is 2 worse off than without trading. This is exactly the paradox the abstract describes. From this chapter's point of view, each trade is a bargain between two people, and its feasible set records only the two traders' utilities; the third person's loss is not in it. So the Pareto optimality that the Nash bargaining solution guarantees holds only for those sitting at the table; this follows directly from the definition of the feasible set.

::: {.case title="Moot's design review ends with one vote on the whole"}
Suppose Moot rules that after the design review has voted on the proposals one by one, all the proposals that passed are voted on once more as a whole, against "doing none of them". In the example above, after two trades the cumulative utilities are $(-5, 6, -5)$, and the vote on the whole already rejects the package 1 to 2. With all three trades done, it rejects it 0 to 3, and all three are spared a loss of 2 each. This rule does not stop the first trade: when only X and Y have traded, the vote on the whole passes 2 to 1, and Z still loses 8. A vote on the whole stops only combinations of trades that harm a majority, not costs that a majority jointly places on a minority. Here it is assumed that the maintainers do not take the final vote on the whole into account when they trade.
:::

## From positions to interests {#sec-bg-interests}

Bargaining theory takes $S$ and $d$ as given. Most advice on the practice of negotiation addresses something else: how to discover and enlarge the feasible set. A widely read book on the practice of negotiation is Fisher and Ury's *Getting to YES* [@fisher1981getting]. The description of the Harvard Negotiation Project says that the book has been read by millions of people in 35 languages. The project is perhaps best known for the theory of "principled negotiation" put forward in the book: separate relationship issues from substance; in dealing with substance, focus on interests rather than positions, invent options for mutual gain, and use independent standards of fairness to avoid a contest of wills [@programonnegotiation2018about]. Another term from the book is BATNA, the best alternative to a negotiated agreement: the best course open to a side when the negotiation does not reach agreement [@goldsbury2004art, p. 272 and n. 5].

These suggestions can be understood within this chapter's picture (the book's inference). A position is a point in the feasible set, such as "the replication track wants 8 review days"; an interest is the utility function that produces the point, such as "the core patch series needs 4 review days". Knowing the other side's interests sometimes reveals arrangements that were not on the table before, and the feasible set expands outward. Suppose the transactions track's interest is really a customer's deadline: the transactions patches have to be reviewed in the first half of the cycle. The replication track's core patch series is not affected if it is placed in the second half. Agreeing on the order "transactions first, replication after" meets the customer's deadline. Count this as 1 more in player 2's utility, and assume it does not depend on how many days the transactions track gets; player 1 loses nothing. The boundary of the feasible set becomes $(0, 13)$, $(8, 9)$, $(16, 1)$; without an agreement there is no such arrangement, and $d$ is still $(6, 3)$. The new Nash bargaining solution is $(10, 7)$: each track gets 6 review days, and both are better off than at $(9.5, 6.5)$ (the book's calculation). That both gain here is a property of this example; in general, when the feasible set expands, the Nash bargaining solution need not make both better off (Kalai and Smorodinsky's example in @sec-bg-ks). A BATNA is where one goes when no agreement is reached; in the alternating offers model it is closer to an outside option than to the disagreement point. If it corresponds in this way, then by @sec-bg-outside, improving one's BATNA changes the result only when it exceeds what the agreement gives (the book's inference).

What type of evidence supports these suggestions? The Harvard Negotiation Project describes its work as moving back and forth between theory and practice to develop ideas that practitioners find useful and scholars find sound [@programonnegotiation2018about]. This is the project's description of itself, not a test of the methods' effects. White reviewed the book in 1984. According to the review's abstract, the book offers a forceful and persuasive criticism of much traditional negotiating behavior, and suggests a variety of clever techniques likely to facilitate effective negotiation. On the other hand, the authors seem to deny the existence of a significant part of the negotiation process, and to oversimplify or explain away many of the most troublesome problems of negotiation. Its verdict: the book is frequently naive, occasionally self-righteous, but often helpful [@white1984pros, abstract].

Another book is Raiffa's *The Art and Science of Negotiation* [@raiffa1982art]. The account below follows Goldsbury's review of it [@goldsbury2004art, pp. 271–273]. Raiffa trained in mathematics and game theory and, after returning to Harvard, taught the analysis of negotiation; the book is a preliminary digest of these experiences. He distinguishes the art and the science of negotiation, and by "science" he loosely means systematic analysis for solving problems. As Goldsbury summarizes it, this analysis is based on cases: make a case into a simulation game with a scoring system, have students play it, and then analyze the results and methods of the different groups. Goldsbury holds that the appropriateness of the case method for negotiation is "at best unproven". Raiffa also admits a gap between the optimal results students reach in simulations and the results real negotiators reach in real situations. None of the sources cited in this chapter reports a controlled experiment testing the effect of these suggestions.

## How voting and negotiation differ {#sec-bg-compare}

@tbl-bg-compare sets the voting of the previous chapters beside the bargaining of this chapter.

::: {.table #tbl-bg-compare title="Voting and bargaining"}
| | Voting (@sec-majority to @sec-manipulation) | Bargaining (this chapter) |
|---|---|---|
| Alternatives | Given in advance; each person can only take a position among them | Any point of the feasible set can become an agreement, including divisions and lotteries; the practice of negotiation also tries to enlarge the feasible set (@sec-bg-interests) |
| Information each person provides | A ranking, or another form of ballot such as approvals or grades (@sec-ar-ballots) | A von Neumann-Morgenstern utility, determined only up to origin and unit; the Nash bargaining solution does not need to compare the two utilities |
| How the decision is made | Majority or another counting rule | Unanimity; each person can veto any outcome other than the disagreement point |
| When there is no agreement | A fully specified counting rule gives a result for any set of ballots (ties have their own rule); pairwise majority comparison may have no winner because of a cycle | It stops at the disagreement point |
| Typical failures | Cycles (@sec-mj-cycle), manipulation (@sec-manipulation) | Delay under incomplete information (@sec-bg-limits); no unique equilibrium with three or more parties; costs borne by those away from the table (@sec-bg-logrolling) |
| Number of participants | Any | The theory of this chapter handles two |
:::

The two mechanisms are not substitutes for each other. Voting needs only each person's ballot and can accommodate any number of people, but the result can only be one of the items on the ballot. Bargaining can create compromises that are not on the ballot, but it needs everyone's consent, and it also needs to know everyone's utility. The more people take part, the more likely it is that someone vetoes, and the harder agreement becomes; so large groups vote more, and small groups negotiate more. These two sentences are the book's inference.

## Limits: who sits at the table, and what is on it {#sec-bg-limits}

**Two parties.** Rubinstein's uniqueness does not extend to three parties. Binmore, Osborne, and Rubinstein report Shaked's example: three players take turns proposing how to divide a pie, and when they have the same discount factor, between 1/2 and 1, every division is the outcome of immediate agreement in some subgame-perfect equilibrium [@binmore1992noncooperative, §2.8]. If only stationary strategies (rules for offering and accepting that do not change with the history) are considered, the subgame-perfect equilibrium is unique again, and the pie is divided among the three in the proportions $1 : \delta : \delta^2$ [@binmore1992noncooperative, §2.8]. Whether the equilibrium is unique depends on which equilibrium concept is used. With three or more parties, coalitions also appear, and the nature of the problem changes with them.

**Complete information.** Both models of this chapter assume that the two sides know the feasible set, the disagreement point, and each other's utility or discount factor. With incomplete information, an offer is also a signal that conveys information, and the signal need not be truthful. A central goal in studying such bargaining is to explain the delays that precede agreement in practice. Binmore, Osborne, and Rubinstein point out that progress here is closely tied to refinement theory, whose advances have only a tentative character [@binmore1992noncooperative, §8]. A refinement is a further restriction of an equilibrium concept such as sequential equilibrium [@binmore1992noncooperative, §8.3].

**A continuous pie.** Uniqueness depends on shares being divisible without limit. When a dollar can be divided only into whole cents and the two have the same discount factor, greater than 0.99, any division can be the outcome of a subgame-perfect equilibrium [@binmore1992noncooperative, §2.5]. When the cost of delay is a fixed cost per round rather than discounting, the side with the higher cost gets almost nothing; at most it gets the other side's cost of one round [@rubinstein1982perfect, §1].

**Positive and normative.** Rubinstein separates his question (what agreement is reached when both sides behave rationally) from two others: what agreement is reached in practice (the positive question), and what the just agreement is (the normative question) [@rubinstein1982perfect, §1]. The alternating offers model answers the first of these: under the model's assumptions, the more patient side gets more. It says neither that real negotiations go this way nor that this division is just. The Nash bargaining solution satisfies independence of equivalent utility representations, so it cannot express "a review day of this maintainer matters more than one of that maintainer". For the conditions such interpersonal comparisons need, see @sec-ar-cardinal.

**Who draws the feasible set.** The models of this chapter take the feasible set and the disagreement point as given. Which arrangements are put on the table, and how the default queue is set, are often decided by procedure and power, the same question as the agenda discussed in @sec-mn-agenda. When one side finds staying at the table worse than leaving, the question moves on to @sec-exit; for many people dividing limited resources among many projects, see @sec-allocation.

## Further reading {#sec-bg-reading .unnumbered}

- The first half of @roth1979axiomatic states Nash's model in full and proves Nash's theorem; the second half compares other solutions, such as the Kalai-Smorodinsky solution, the proportional solutions, and the equal gains solution. The whole book can be read free on the author's website.
- @rubinstein1982perfect is the original paper on the alternating offers model; it is very short, and §6 gives the share formula.
- @binmore1992noncooperative surveys the alternating offers model and its variants, including outside options, the risk of breakdown, three-party bargaining, and incomplete information, and explains how they relate to the Nash bargaining solution.
- @binmore1986nash discusses how to choose the disagreement point in applications, and why it is not the outside option.
- @osborne1990bargaining is a textbook of bargaining theory; the authors provide the full text on their website, free to read after registering.
- @fisher1981getting is the source of "principled negotiation", and can be read side by side with the criticism in @white1984pros.

## Exercises {#sec-bg-exercises .unnumbered}

::: {.exercise #exr-bg-units title="Changing units"}
Two maintainers divide 10 review days, with $r$ days to player 1, $u_1 = r$, and $u_2 = 10 - r$; the feasible set is $u_1 + u_2 \le 10$, $u_1, u_2 \ge 0$, and the disagreement point is $d = (2, 5)$.

1. Find the Nash bargaining solution and the corresponding division.
2. Multiply player 2's utility by 2, find the Nash bargaining solution again, and convert it back into days.
3. Do the same two calculations for the symmetric proportional solution. Which solution's days change?

::: solution
1. On the edge $u_1 + u_2 = 10$, the gains sum to $10 - 7 = 3$, and the product is largest when each gets 1.5; the solution is $(3.5, 6.5)$, and player 1 gets 3.5 days.
2. The new problem's feasible set is $u_1 + u_2/2 \le 10$, with $d' = (2, 10)$. On the edge, $g_2 = 2(10 - u_1) - 10 = 6 - 2g_1$, and the product $g_1(6 - 2g_1)$ is largest at $g_1 = 1.5$; the solution is $(3.5, 13)$, and player 1 still gets 3.5 days. This is independence of equivalent utility representations.
3. In the original units, equal gains require $r - 2 = (10 - r) - 5$, so $r = 3.5$, the same as the Nash bargaining solution. In the new units they require $r - 2 = 2(10 - r) - 10$, so $r = 4$. The symmetric proportional solution changes player 1's days from 3.5 to 4, although neither person's preferences have changed. Both times the point of equal gains lies on the boundary, and Roth's equal gains solution E gives the same results.
:::
:::

::: {.exercise #exr-bg-patience title="Who is in more of a hurry"}
In the model of @def-bg-alternating, the two make one offer a week.

1. Both discount factors are 0.95. Find the two sides' shares when player 1 proposes first, and the share player 2 offers player 1 when he proposes first.
2. Player 2's customer deadline is approaching, and his discount factor falls to 0.9, while player 1's stays the same. Compute again.
3. Use the two equilibrium equations to explain why a fall in $\delta_2$ gives player 1 more in both cases.

::: solution
1. $x^* = 1/(1 + 0.95) \approx 0.513$, and player 2 gets about 0.487; $y^* = 0.95 x^* \approx 0.487$.
2. $x^* = (1 - 0.9)/(1 - 0.95 \times 0.9) = 0.1/0.145 \approx 0.690$, and player 2 gets about 0.310; $y^* = 0.95 x^* \approx 0.655$.
3. By the first equation, the $1 - x^*$ that player 1 gives player 2 equals the discounted value $\delta_2(1 - y^*)$ of what player 2 gets after rejecting. Substituting $y^* = \delta_1 x^*$ gives $1 - x^* = \delta_2(1 - \delta_1)/(1 - \delta_1 \delta_2)$, which for $\delta_1 < 1$ decreases as $\delta_2$ decreases, so $x^*$ increases. $y^* = \delta_1 x^*$ increases with $x^*$, so when player 2 proposes first he too must give player 1 more. Intuitively, the more of a hurry player 2 is in, the costlier rejecting is for him, and the weaker his threat.
:::
:::

::: {.exercise #exr-bg-trades title="The order of the trades and the vote on the whole"}
In the example of @tbl-bg-bills:

1. Show that whatever trades have been made before, a new trade always gives each of the two traders 3 more and the third person $-8$ more.
2. With all three trades done, how does a vote on all the proposals that passed, as a whole, against "doing none of them" come out? And when only the first trade has been made?

::: solution
1. A proposal can pass only if its proposer's trading partner votes for it: the third person loses 4 from it and will not vote for it. So whether the two proposals between a pair of maintainers pass depends only on whether that pair has traded, not on the other trades. Once the pair trades, the two proposals between them pass: each of the two gets 4 from their own proposal and $-1$ from the other's, 3 more in all; the third person gets $-4$ from each, $-8$ in all.
2. With all three trades done, each of the three gets $-2$, and the vote on the whole rejects the package 0 to 3. When only the first trade has been made, X and Y get 3 each and Z gets $-8$, and the vote on the whole passes 2 to 1.
:::
:::
