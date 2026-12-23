---
status: done
synopsis: "With two alternatives, a few weak requirements are enough to single out majority rule. With more, a majority may prefer A to B, B to C, and C to A, and the same ballots elect different winners under different rules. Such cycles disappear when the alternatives lie along a line and each person likes them less the further they are from their favorite."
brief:
  question:
    - "Each member of a group ranks several alternatives in an order of their own. What does it mean for the minority to give way to the majority, and under what conditions does this give a unique answer?"
  ideas:
    - "With two alternatives, four requirements lead to majority rule: every set of ballots has an answer, all votes weigh the same, neither alternative is favored, and with more supporters a win stays a win and a tie becomes one (@sec-mj-two)."
    - "With three alternatives, the majorities in pairwise votes can close into a cycle. Whichever alternative is then chosen, a majority holds that another one is better (@sec-mj-cycle)."
    - "A rule can give points by rank, or it can look at who wins the pairwise contests. On the same ballots, the two standards can elect different winners (@sec-mj-borda)."
    - "One can also suppose that there is a correct ranking and that votes are estimates of it. In one probability model, the ranking most likely to be correct is the one that conflicts least with the ballots (@sec-mj-mle)."
  evidence:
    - "**Theorem:** May's theorem: with two alternatives and no abstention, only majority rule satisfies the four requirements above (@sec-mj-two)."
    - "**Theorem:** Let the alternatives lie along a line, let the number of voters be odd, and let each like alternatives less the further they are from their favorite. Then the favorite of the voter in the middle beats every other alternative in pairwise votes (@sec-mj-single-peaked)."
    - "**Counterexample:** On the same 21 ballots, five rules elect five different winners, and yet the majorities in pairwise votes form no cycle (@sec-mj-rules)."
  open:
    - "**Limit:** Who puts the alternatives forward, and whether voters fill in their ballots truthfully, lie outside this chapter's models (@sec-mj-limits)."
sources: ["May 1952", "Condorcet 1785", "Black 1958", "Young 1988", "Fishburn 1974", "Arrow 1951", "Riker 1982", "Mackie 2003", "McLean, Urken 1995", "List 2022", "Pacuit 2019", "Brandt et al. 2016"]
---
# Majority rule and cycles: why it is unique with two alternatives, and why it cycles with more {#sec-majority}

The computers of @sec-part-coordination only have to choose the same value as one another, and they do not care which value it is. Now the situation changes. Moot is this book's fictional open-source distributed key-value store, with five maintainers and a few hundred contributors (@sec-prologue-case). On the roadmap, the next release has room for only one large piece of work: some users want geo-replication, others want transactions. This time the maintainers care which one is chosen, and each of them has an order of priority in mind.

The most natural method is a vote, with the minority giving way to the majority. This chapter first shows that when there are only two alternatives, this method follows uniquely from a few very weak requirements. With more alternatives, things are different. Majorities in pairwise comparisons can close into a cycle, and "the view of the majority" no longer points to any one alternative. On the same ballots, the common voting rules also give different winners. The chapter ends with two ways out: one restricts the shape of preferences, and the other treats a vote as an estimate of a right answer. The second leads to @sec-part-truth.

## Two alternatives: May's theorem {#sec-mj-two}

Start with only two alternatives. Of the five maintainers, three think that geo-replication (call it A) should come first, and two think that transactions (call it B) should. Under majority rule, A wins. But majority rule is not the only rule. The most senior maintainer could decide alone. Each maintainer could get votes in proportion to the code they have committed. Or a change to the original plan could require four of the five votes, with the original plan kept otherwise. Each of these rules has its users. Is there a small set of requirements that almost everyone would accept and that only majority rule satisfies?

May gave such a set of requirements in 1952 [@may1952set]. What follows uses List's formulation [@list2022social, §2.2]. There are $n$ voters, and the vote of voter $i$ is written $s_i$: $+1$ for a vote for A and $-1$ for a vote for B, with abstention not allowed. Everyone's votes together, $(s_1, \ldots, s_n)$, are called a profile of votes. A rule $F$ assigns to each profile of votes a collective decision: $+1$ means that A is chosen, $-1$ that B is chosen, and $0$ a tie. Majority rule looks at which side has more votes:

$$
F(s_1, \ldots, s_n) = \operatorname{sign}\Big(\sum_{i=1}^{n} s_i\Big)
$$ {#eq-mj-majority}

Here $\operatorname{sign}$ is $+1$ for a positive number, $-1$ for a negative one, and $0$ for zero.

How many such rules are there? Each of the $n$ voters can vote in two ways, so there are $2^n$ profiles of votes. Each of them can be assigned any of the three decisions, so there are $3^{2^n}$ rules [@list2022social, §2.1]. With 3 voters there are 8 profiles and $3^8 = 6{,}561$ rules. To pick one of them, it must first be made clear what a rule ought to satisfy.

::: {.definition #def-mj-may title="May's four requirements"}
Let $F$ be a rule for deciding between two alternatives.

- **Universal domain**: $F$ gives a decision for all $2^n$ profiles of votes.
- **Anonymity**: if two profiles of votes merely assign the same votes to different people, $F$ gives the same decision on both.
- **Neutrality**: if every vote is reversed, the decision is reversed too: $F(-s_1, \ldots, -s_n) = -F(s_1, \ldots, s_n)$.
- **Positive responsiveness**: if some voters change their votes from B to A and all other votes stay the same, a decision that was A remains A, and a decision that was a tie becomes A. The same holds for changes to B.
:::

Universal domain requires the rule to have an answer for any outcome of a vote. Anonymity requires every vote to carry the same weight, and neutrality requires the rule to favor neither alternative [@list2022social, §2.2]. Positive responsiveness requires the collective decision to follow the votes. When more people support an alternative, it still wins where it won before, and it wins where it was tied before.

::: {.theorem #thm-mj-may title="May's theorem"}
Suppose there are two alternatives and $n$ voters, each of whom votes for one of the two alternatives, with no abstention. A rule satisfies universal domain, anonymity, neutrality, and positive responsiveness if and only if it is majority rule [@may1952set; @list2022social, §2.2].
:::

::: {.proof}
Majority rule satisfies the four requirements. It is defined on every profile, and it looks only at the sum of the votes, not at who cast which vote. When all votes are reversed, the sum changes sign, and so does the decision. When someone changes from $-1$ to $+1$, the sum increases, and a sum that was not less than zero becomes positive.

Conversely, let $F$ satisfy the four requirements. Write $k$ for the number of voters who vote for A.

**Step one, by anonymity.** Two profiles with the same number of votes for A merely assign the same votes to different people, so $F$ depends only on $k$. Write $D(k)$ for the decision when $k$ voters vote for A, $k = 0, 1, \ldots, n$.

**Step two, by neutrality.** Reversing all votes changes the number of votes for A from $k$ to $n-k$, so $D(n-k) = -D(k)$. If $n$ is even, taking $k = n/2$ gives $D(n/2) = -D(n/2)$, that is, $D(n/2) = 0$: when the two sides have equal numbers of votes, the result is a tie.

**Step three, by positive responsiveness: $D(k) = +1$ when $k > n/2$.** If $n$ is even, start from a profile in which $n/2$ voters vote for A, which is a tie. Let one voter for B change to A: the decision becomes $+1$, that is, $D(n/2+1) = +1$. If $n$ is odd, write $h = (n-1)/2$; then $h+1$ is the smallest number of votes above half, and by step two, $D(h) = -D(h+1)$. Suppose $D(h+1)$ is not $+1$. Then $D(h)$ is $+1$ or $0$. Start from a profile in which $h$ voters vote for A and let one voter for B change to A. Positive responsiveness requires the decision to become $+1$, that is, $D(h+1) = +1$, a contradiction. In both cases the decision is $+1$ as soon as A has just over half the votes. From there, each further voter who changes to A leaves the decision at $+1$, by positive responsiveness.

Finally, by step two, $D(k) = -D(n-k) = -1$ when $k < n/2$. This is exactly majority rule. Every profile of votes passed through in these steps lies in the domain of $F$, and universal domain guarantees this.
:::

The proof uses every requirement. List uses the theorem to classify other rules by which requirement each of them violates [@list2022social, §2.2]. Each of these rules violates only one requirement and satisfies the others (this book has checked each of them), so whichever of the four requirements is dropped, the conclusion fails:

- **Anonymity** reduces the rule to $D(k)$, which looks only at the count. Dictatorships (one particular voter decides) and weighted majority rules with unequal weights violate anonymity. The weights must differ enough to change some result. With weights 2, 2, and 1, any two of three voters outweigh the third, and the rule agrees with majority rule on every profile (the book's check).
- **Neutrality** forces a tie when the counts are equal, and links $k$ with $n-k$. Asymmetrical supermajority rules violate neutrality: one side needs more than a majority of the votes (two thirds, for example) to win, and otherwise the other side wins as the default.
- **Positive responsiveness** breaks the deadlock just past half. Symmetrical supermajority rules (neither side is chosen unless it reaches a supermajority) and the inverse majority rule (the alternative rejected by a majority wins) violate positive responsiveness. The rule "always a tie" shows that what is needed here is exactly the tie-breaking half of the condition. That rule satisfies anonymity and neutrality, and also the weaker condition of monotonicity: one more supporter of an alternative never moves the result away from that alternative. Yet it does not satisfy positive responsiveness.
- **Universal domain** guarantees that every profile passed through in the proof, as votes are changed one at a time, has a decision. Without it, a rule can be defined on just two profiles: with 3 voters, it chooses A when the votes are $(+1, -1, -1)$ and B when they are $(-1, +1, +1)$. The two profiles are reversals of each other, and so are the decisions, so neutrality holds. They are not reorderings of each other, and neither can be reached from the other by changing votes in one direction only. So anonymity and positive responsiveness have nothing to violate. Yet on the first profile, majority rule chooses B (the book's check).

The theorem holds for both odd and even numbers of voters. It says nothing about three or more alternatives: the theorem concerns exactly two. For rules defined on all profiles of rankings, there is no completely satisfactory extension of May's theorem to three or more alternatives [@brandt2016handbook, §2.4].

How many other rules come in when one requirement is dropped can be counted directly. A program checked all 6,561 rules for 3 voters one by one (@tbl-mj-may-census): only one of them, majority rule, satisfies all three requirements other than universal domain. The rules that lack only positive responsiveness, only neutrality, or only anonymity number 8, 8, and 6; the other 6,538 satisfy at most one.

::: {.table #tbl-mj-may-census title="All 6,561 rules for 3 voters and two alternatives, by which requirements they satisfy (the book's calculation; every rule in the table is defined on all 8 profiles of votes, so universal domain holds for all of them)"}
| Requirements satisfied | Requirements not satisfied | Rules |
|---|---|---|
| Anonymity, neutrality, positive responsiveness | None | 1 (majority rule) |
| Anonymity, neutrality | Positive responsiveness | 8 |
| Anonymity, positive responsiveness | Neutrality | 8 |
| Neutrality, positive responsiveness | Anonymity | 6 |
| Anonymity | Neutrality, positive responsiveness | 64 |
| Neutrality | Anonymity, positive responsiveness | 66 |
| Positive responsiveness | Anonymity, neutrality | 54 |
| None | Anonymity, neutrality, positive responsiveness | 6,354 |
:::

::: {.case title="Moot's rule for breaking changes favors the status quo"}
Suppose Moot has a rule for breaking changes, such as removing or changing a public interface. A breaking change is merged only if at least four of the five maintainers approve; otherwise the status quo is kept. This is an asymmetrical supermajority rule. It satisfies anonymity and positive responsiveness, and not neutrality. With three in favor and two against, the status quo is kept. Reverse all the votes, to three against and two in favor, and the status quo is still kept. The decision has not reversed with the votes. Where there is reason to presume in favor of one side (the presumption of innocence in a jury decision, for example), such a bias may sometimes be justifiable [@list2022social, §2.2]. For Moot the consequence is concrete. A breaking change approved three to two is not merged: the project gives up neutrality so that existing users' code is not broken lightly. A and B on the roadmap are different. Neither is the status quo, and there is no reason to presume in favor of either. Then, if anonymity and positive responsiveness are still wanted, majority rule is the only choice.
:::

## Three alternatives: the Condorcet cycle {#sec-mj-cycle}

One maintainer proposes a third item: a stable plugin interface for the storage layer (call it C). A and B are still geo-replication and transactions. Each of the five maintainers now has a ranking (@tbl-mj-moot-cycle).

::: {.table #tbl-mj-moot-cycle title="How Moot's five maintainers rank the three items (numbers constructed for teaching)"}
| Voters | First | Second | Third |
|---|---|---|---|
| 2 | A geo-replication | B transactions | C storage plugin interface |
| 2 | B transactions | C storage plugin interface | A geo-replication |
| 1 | C storage plugin interface | A geo-replication | B transactions |
:::

Take the alternatives two at a time and hold a majority vote on each pair. A against B: the two voters of the first row and the one of the third row rank A above B, 3 to 2, and A wins. B against C: the four voters of the first two rows rank B higher, 4 to 1, and B wins. C against A: the three voters of the last two rows rank C higher, 3 to 2, and C wins. A majority holds that A is better than B, B better than C, and C better than A. Each individual ranking is consistent, yet the conclusions combined by majority run around in a circle. Whichever item is chosen, a majority holds that another one is better.

::: {.definition #def-mj-profile title="Preference profile, Condorcet winner, and Condorcet cycle"}
There are $m$ alternatives and $n$ voters. Each voter gives a strict ranking of all the alternatives, with no ties allowed. Everyone's rankings together are called a preference profile. Write $N(x, y)$ for the number of voters who rank alternative $x$ above $y$; then $N(x, y) + N(y, x) = n$.

- If $N(x, y) > N(y, x)$, alternative $x$ is said to **beat** $y$ by majority.
- An alternative that beats every other alternative is called the **Condorcet winner**.
- If, among alternatives $x_1, x_2, \ldots, x_r$, $x_1$ beats $x_2$, $x_2$ beats $x_3$, and so on, until $x_r$ beats $x_1$, they are said to form a **Condorcet cycle**, also called a majority cycle.
:::

When a Condorcet winner exists, it is unique, because two alternatives cannot each beat the other. The definition requires a strict majority, as does the definition in the *Handbook of Computational Social Choice* edited by Brandt et al. (hereafter the Handbook) [@brandt2016handbook, §2.4]. With an even number of voters, two alternatives can tie; the Handbook calls an alternative that loses to no other alternative a weak Condorcet winner. Some authors count ties in, and List's definition is of this kind [@list2022social, §1.1]. In this chapter, "Condorcet winner" always means the strict kind.

With an odd number of voters, every pair of alternatives has a winner. Then the absence of a Condorcet winner means that there is a cycle. Every alternative loses to at least one other. Start from any alternative, go to one that beats it, then to one that beats that one, and so on. Since there are finitely many alternatives, the walk sooner or later returns to one it has visited. The loop it has traced is a cycle.

Condorcet had already seen this in a book published in 1785, the *Essai sur l'application de l'analyse à la probabilité des décisions rendues à la pluralité des voix* (Essay on the application of analysis to the probability of majority decisions). His example is retold below; its A, B, and C are his three candidates and have nothing to do with Moot's three items. He splits a voter's opinion of three candidates into three propositions, one for each pair: which of A and B is better, which of A and C, and which of B and C. The three propositions can be taken in 8 combinations, of which only 6 are not self-contradictory. With four candidates it is 24 of 64, and with five, 120 of 1024 [@condorcet1785essai, pp. lx–lxi]. Every voter gives a combination that is not contradictory, but the set of propositions combined by majority can be. His example has 60 voters. They hold that A is better than B by 33 votes to 27, that B is better than C by 42 to 18, and that C is better than A by 35 to 25. He points out that the set of propositions that won a majority is one of the self-contradictory ones [@condorcet1785essai, p. lxi]. Today this phenomenon is called Condorcet's paradox. It corresponds to the intransitivity of the majority relation: A beats B and B beats C, yet A need not beat C [@brandt2016handbook, §2.4].

When there is a cycle, the order of the votes decides the result. Back to Moot's three items (@tbl-mj-moot-cycle). If A and B are put to a vote first and the winner then faces C, C wins in the end. If B and C go first, A wins in the end; if A and C go first, B does. Any of the three alternatives can win, depending on who arranges the order of the votes. This is the question of @sec-mn-agenda.

@fig-mj-moot-cycle draws the five ballots and the results of the pairwise votes. Each arrow points from the side a majority prefers to the other side, and the arrows that form the cycle are drawn in magenta.

```{figure}
//| figure: mj-lab
//| label: fig-mj-moot-cycle
//| fig-cap: "Moot's three items (numbers constructed for teaching). The five ballots are grouped by ranking into three columns, with the count above each column; in the graph of the majority relation, each arrow points from the side a majority prefers to the other side, and the magenta arrows form a cycle. Click a letter to move it up one place on that ballot."
profile: 2:ABC 2:BCA 1:CAB
names: moot
view: graph
group: 3
pos: 2
```

Click B in the last column to move it above A: this maintainer's ranking becomes C, B, A. Now B beats A 3 to 2 and C 4 to 1, the cycle is broken, and B becomes the Condorcet winner. One change by one person is enough to make a cycle appear or disappear.

### How common cycles are {#sec-mj-cycle-odds}

The answer depends on where the ballots come from, so an assumption about how ballots are distributed has to come first. One assumption in common use is called the impartial culture: each ranking is possible and occurs with equal probability [@pacuit2019voting, §5.1]. The calculations of this chapter also assume that voters are independent of one another, that is, each voter independently takes one of the $m!$ rankings, each with equal probability. With three alternatives and three voters, each voter has 6 rankings, there are $6^3 = 216$ preference profiles, and under the impartial culture each of them is equally likely. Of these, 12 have no Condorcet winner (@exr-mj-count). So the probability that there is no Condorcet winner is $12/216 = 1/18$, about 5.6%.

With more voters and alternatives, listing every profile is impractical, but symmetry still makes an exact calculation possible. All alternatives are in the same position, so the probability that there is no Condorcet winner equals $1 - m \cdot \Pr(\text{A is the Condorcet winner})$. Whether A is the Condorcet winner depends only on whether, for each other alternative $y$, more than half the voters rank A above $y$. Under the impartial culture, each voter puts A in each place with probability $1/m$, and, given A's place, every choice of the alternatives ranked below A is equally likely. With three alternatives, for example, a voter ranks A first, second, or third with probability 1/3 each. When A is second, the alternative below it is B or C with probability 1/2 each. So the distribution of these counts can be built up one voter at a time. This method gives the exact probabilities for 3 to 5 alternatives and 3 to 51 voters, odd numbers only (@tbl-mj-cycle-odds, @fig-mj-cycles, the book's calculation).

::: {.table #tbl-mj-cycle-odds title="Probability that there is no Condorcet winner under the impartial culture (the book's exact computation)"}
| Alternatives | 3 voters | 7 voters | 51 voters |
|---|---|---|---|
| 3 | 5.6% | 7.5% | 8.6% |
| 4 | 11.1% | 15.0% | 17.2% |
| 5 | 16.0% | 21.5% | 24.7% |
:::

```{figure}
//| figure: mj-cycles
//| label: fig-mj-cycles
//| fig-cap: "The probability that there is no Condorcet winner under the impartial culture, as the number of voters (odd) and the number of alternatives vary. The values are computed exactly by this book, not by a random simulation. Drag the slider to read the three curves at any number of voters."
```

Under this assumption, with an odd number of voters, the probability rises with the number of voters, and it rises with the number of alternatives. With five alternatives and seven voters it is 21.5%; as the number of voters increases to infinity with the number of alternatives fixed, it increases to 25.1% [@pacuit2019voting, §5.1]. Riker's book has a table of the relevant calculations [@riker1982liberalism]. The 21.5% of @tbl-mj-cycle-odds agrees with it. Pacuit calls this quantity the probability of a majority cycle; by the definitions above, it is the probability that there is no Condorcet winner.

Relating the two takes one more concept. The smallest set of alternatives in which each alternative beats every alternative outside the set is called the top cycle [@brandt2016handbook, §2.4]. With an odd number of voters, having no Condorcet winner means that the top cycle contains more than one alternative, and then there is a majority cycle among them. With four or more alternatives, alternatives outside the top cycle can also form a cycle while a Condorcet winner still exists; such cases are not counted.

These numbers depend on the impartial culture, and the assumption is strong. Many authors hold that the impartial culture is an idealization that almost certainly does not occur in real elections. Some studies argue that it is the worst case, and that any deviation from it only makes cycles rarer [@pacuit2019voting, §5.1]. Mackie analyzed the empirical evidence systematically, and his conclusion contrasts with the probabilistic analysis: majority cycles have typically not occurred in actual elections [@mackie2003democracy; @pacuit2019voting, §5.1]. This literature has not settled the question: the available data rarely include voters' comparisons of every pair of candidates, so cycles can only be inferred indirectly. On the debate between Riker and Mackie, see @sec-mn-debate.

## Borda against Condorcet {#sec-mj-borda}

Pairwise majorities may fail to produce a winner. How, then, should three or more alternatives be decided? France in the late 18th century gave two answers: go by pairwise contests, or score by rank. The split between rules based on Condorcet's standard and rules that score by rank is fundamental, and the philosophical differences between Condorcet and Borda endure to this day [@brandt2016handbook, §2.1].

The idea of going by pairwise contests can be traced back further. Ramon Llull (1232–1316) held that the outcome should rest on majority contests between pairs of candidates [@mclean1995classics; @brandt2016handbook, §1.2.1]. Exactly which rule he meant can no longer be reconstructed with certainty. It may have been what is now called the Copeland rule: the candidate who wins the most pairwise contests is elected.

Borda proposed another method in 1770 [@mclean1995classics; @brandt2016handbook, §1.2.1]. Each voter ranks all the candidates, and the score a candidate receives from a voter equals the number of candidates that voter ranks below that candidate. He argued with an example that this method is better than plurality rule. In his example, the candidate with the most first-place votes would lose a direct contest with another candidate.

Plurality rule looks only at first places: each voter votes only for the alternative they rank first, and the alternative with the most votes wins. Condorcet showed its flaw with an example, and here A, B, and C are again his three candidates. Of 60 voters, 23 vote for A, 19 for B, and 18 for C. The 23 who vote for A all hold that C is better than B, and the 19 who vote for B hold that C is better than A. Of the 18 who vote for C, 16 hold that B is better than A, and only 2 that A is better than B [@condorcet1785essai, pp. lviii–lix]. This fixes everyone's complete ranking (@tbl-mj-condorcet60). He then counts the votes pair by pair. B beats A by 35 votes to 25, C beats A by 37 to 23, and C beats B by 41 to 19.

The first-place counts 23, 19, and 18 are the same as in the cycle example of @sec-mj-cycle. Condorcet obtained the cycle from this very example, changing only each group's judgment of the other two candidates [@condorcet1785essai, p. lxi]. Plurality rule looks only at first places and cannot tell the two cases apart.

::: {.table #tbl-mj-condorcet60 title="Condorcet's 60 voters"}
| Voters | First | Second | Third |
|---|---|---|---|
| 23 | A | C | B |
| 19 | B | C | A |
| 16 | C | B | A |
| 2 | C | A | B |
:::

Under plurality rule, A is elected, and yet A loses its pairwise contest with every other candidate. Condorcet himself points out that C, the candidate who really has the support of a majority, gets the fewest votes under the usual method. A, who gets the most, is in fact the furthest from the will of the majority [@condorcet1785essai, p. lx]. An alternative that loses by majority to every other alternative is called a Condorcet loser. Plurality rule can elect a Condorcet loser, and Borda also noticed this [@pacuit2019voting, §2].

The usual remedy is to send the two candidates with the most votes to a second round and vote again between the two. Condorcet discussed similar practices in some countries, and in French courts in particular. Of several proposed verdicts, the two with the most votes are taken, and the voters divide again between them. He held that this remedies the flaw only in part. It forces voters to side with an opinion that is not their own, and the true majority may support neither of the two opinions [@condorcet1785essai, p. lii]. Apply the same test to these 60 voters. The second round is held between A and B, and B wins by 35 votes to 25. C, which beats everyone in pairwise contests, is eliminated in the first round.

Borda's method is called the Borda count, and it looks at the whole ranking.

::: {.algorithm #alg-mj-borda title="Borda count"}
1. Each voter ranks all $m$ alternatives.
2. A voter gives the alternative they rank in place $j$ a score of $m - j$ (first place $m-1$, last place 0).
3. The scores each alternative receives from all voters are added up; the sum is its Borda score.
4. The alternative with the highest score is elected; if the highest scores are tied, a tie is reported.
:::

::: {.example #ex-mj-borda60 title="Condorcet's 60 voters under the Borda count"}
With three alternatives, first place gets 2 points, second place 1, and third place 0. From @tbl-mj-condorcet60:

- A: 23 voters rank it first and 2 second, for $23 \times 2 + 2 \times 1 = 48$ points.
- B: 19 voters rank it first and 16 second, for $19 \times 2 + 16 \times 1 = 54$ points.
- C: 18 voters rank it first and 23 + 19 = 42 second, for $18 \times 2 + 42 \times 1 = 78$ points.

C is elected. On these ballots, the Borda count chooses exactly C, the candidate that beats everyone in pairwise contests.
:::

Condorcet's method goes by pairwise contests: if there is a Condorcet winner, choose it. Scoring by rank does not necessarily choose it. In the same book, Condorcet discussed scoring by rank. He did not name its author, and said only that it had been proposed by "Un Géomètre célèbre" (a celebrated geometer) [@condorcet1785essai, p. clxxvii]. As he describes it, each voter gives a ranking of the candidates. Each vote for first place counts 1, second place counts a value less than 1, third place a still smaller value, and so on. The candidate with the largest total is elected. He grants that the method is simple, and that with a suitable choice of how the values decrease it avoids much of the flaw of plurality rule. But he goes on to point out that it does not avoid this flaw strictly. His counterexample has 81 voters (@tbl-mj-condorcet81).

::: {.table #tbl-mj-condorcet81 title="Condorcet's 81 voters"}
| Voters | First | Second | Third |
|---|---|---|---|
| 30 | A | B | C |
| 1 | A | C | B |
| 29 | B | A | C |
| 10 | B | C | A |
| 10 | C | A | B |
| 1 | C | B | A |
:::

Pair by pair, A beats B by 41 votes to 40 and C by 60 to 21, and B beats C by 69 to 12. So A is the Condorcet winner [@condorcet1785essai, pp. clxxvii–clxxviii]. Now score by rank. A and B are each ranked last 11 times. A is ranked first 31 times and second 39 times, and B first 39 times and second 31 times. Let first place count 1 point, second place $w_2$ points, and third place $w_3$ points, with $1 > w_2 > w_3 \ge 0$ (Condorcet writes the last two values as $b$ and $c$). Then

$$
\text{score of A} = 31 + 39 w_2 + 11 w_3, \qquad \text{score of B} = 39 + 31 w_2 + 11 w_3 .
$$ {#eq-mj-condorcet81}

Subtracting one from the other, B has $8(1 - w_2)$ points more than A. For A to win, $w_2 > 1$ would be needed, that is, second place would have to count more than first, which contradicts the method's own assumption [@condorcet1785essai, p. 295]. So however the values decrease, scoring by rank chooses B, while a majority holds that A is better than B. The Borda count corresponds to $w_2 = 1/2$ and $w_3 = 0$; multiplying all values by 2 gives 2, 1, and 0 points. Then A has 101 points, B 109, and C 33 [@pacuit2019voting, §3.1.1]. Fishburn called phenomena of this kind Condorcet's other paradox, and this example is an instance of it.

A rule that gives points by rank is called a scoring rule if a higher place never gets fewer points than a lower one, and first place gets more than last [@brandt2016handbook, §2.4]. The Borda count and plurality rule are both scoring rules. @fishburn1974paradoxes studied those whose points decrease strictly from each place to the next: first place gets more than second, second more than third, and so on. For such rules, Condorcet's example generalizes. For every $m \ge 3$, there are ballots with a Condorcet winner on which, under every such scoring rule, at least $m-2$ alternatives score higher than the Condorcet winner [@pacuit2019voting, §3.1.1]. This statement rests on Pacuit's account of Fishburn's theorem, and the condition that the points decrease strictly rests on the abstract of Fishburn's paper. Pacuit's definition requires only that the points not increase from each place to the next. That would include the rule that gives every place the same points, for which the theorem does not hold.

Condorcet's example shows that the Borda count can miss the Condorcet winner. It does not, however, make the mistake of plurality rule: it never elects a Condorcet loser.

::: {.proposition #prop-mj-borda-loser title="The Borda count does not choose a Condorcet loser"}
Let there be $m \ge 2$ alternatives and $n$ voters, each giving a strict ranking. If alternative $x$ is a Condorcet loser, then the Borda score of $x$ is strictly lower than the score of some other alternative, so $x$ is not elected, either alone or tied with other alternatives [@brandt2016handbook, §2.4].
:::

::: {.proof}
The points a voter gives $x$ equal the number of alternatives that voter ranks below $x$, so the Borda score of $x$ is $\sigma(x) = \sum_{y \ne x} N(x, y)$. Adding up the scores of all alternatives, each pair of alternatives $\{x, y\}$ contributes $N(x, y) + N(y, x) = n$, and there are $m(m-1)/2$ pairs, so the average score is $n(m-1)/2$. Since $x$ is a Condorcet loser, $N(x, y) < N(y, x)$ for every $y \ne x$, that is, $N(x, y) < n/2$. So $\sigma(x) < (m-1) n/2$, which is below the average. At least one alternative has a score no lower than the average, and its score is strictly higher than that of $x$.
:::

The proof uses one fact: the Borda score is the total number of votes an alternative receives across all its pairwise contests. Both men start from head-to-head contests. The difference is that Condorcet counts how many contests each candidate wins, while Borda looks at the margin of victory or loss [@pacuit2019voting, §1]. Whether the Condorcet winner or the Borda winner should be elected is a debate that is still not settled. The Borda count appears again, in another role, in @sec-ac-borda.

## Same ballots, different winners {#sec-mj-rules}

Plurality rule and the Borda count are not the only rules in use. Below, plurality rule and two other common rules are written as algorithms. Then all five rules are computed one by one on the same ballots, to see where they part ways.

::: {.algorithm #alg-mj-plurality title="Plurality rule"}
1. Each voter's vote goes to the alternative they rank first.
2. The alternative with the most votes is elected; if the most votes are tied, a tie is reported.
:::

::: {.algorithm #alg-mj-runoff title="Two-round runoff"}
1. The first round is counted by plurality rule. If an alternative has more than $n/2$ votes, it is elected, and the count ends.
2. Otherwise, the two alternatives with the most first-round votes go to the second round. If alternatives competing for a place have the same number of votes, the book's calculation takes the one whose letter comes first.
3. In the second round, each voter supports whichever of the two they rank higher. The one with more votes is elected; if the votes are equal, a tie is reported.
:::

The two-round runoff keeps only two alternatives after the first round [@pacuit2019voting, §2.1]. Instant-runoff voting instead eliminates the alternative with the fewest votes, one at a time. In each round, the votes of the eliminated alternative go to the alternative each voter ranks next among those not yet eliminated. So voters need to cast only one complete ranking. For ties, the algorithms give the conventions that this book's calculations follow.

::: {.algorithm #alg-mj-irv title="Instant-runoff voting"}
1. Each voter's vote goes to the alternative they rank highest among those not yet eliminated.
2. If an alternative has more than $n/2$ votes, it is elected, and the count ends. If the remaining alternatives all have the same number of votes, they are reported as tied, and the count ends.
3. Otherwise, the alternative with the fewest votes is eliminated, and the count returns to step 1. If there is more than one such alternative, the book's calculation eliminates the one whose letter comes last.
:::

As long as there is a single winner in the end, neither the two-round runoff nor instant-runoff voting elects a Condorcet loser. The winner of a two-round runoff beats the other alternative of the second round by majority. The winner of instant-runoff voting receives more than half the votes among the remaining alternatives. All these voters rank it above every other remaining alternative, so it beats each of them by majority. In both cases, the winner beats at least one alternative by majority.

Suppose 21 of Moot's contributors rank five roadmap proposals for next year, A to E, and the ballots returned are those of @tbl-mj-five. These five proposals have nothing to do with the earlier A, B, and C. The ballots were constructed for teaching and found by a computer search.

::: {.table #tbl-mj-five title="How 21 contributors rank five proposals (numbers constructed for teaching)"}
| Voters | First | Second | Third | Fourth | Fifth |
|---|---|---|---|---|---|
| 8 | A | E | D | B | C |
| 5 | B | D | C | E | A |
| 4 | C | D | E | B | A |
| 3 | E | D | C | B | A |
| 1 | A | C | B | E | D |
:::

::: {.example .trace #ex-mj-five title="Five rules, five winners"}
- **Plurality rule**: the first-place votes are A 8 + 1 = 9, B 5, C 4, D 0, and E 3, and A is elected.
- **Two-round runoff**: no alternative has more than half the votes, and A and B go to the second round. Apart from the 9 voters who rank A first, all 12 others rank B above A, and B is elected by 12 votes to 9.
- **Instant-runoff voting**: the count round by round is in the table below, and C is elected.
- **Borda count**: first place gets 4 points, decreasing to 0 for fifth place. Take D: no one ranks it first, 5 + 4 + 3 = 12 voters rank it second, 8 rank it third, and 1 ranks it last, for $12 \times 3 + 8 \times 2 = 52$ points. The scores of the five alternatives are A 36, B 37, C 35, D 52, and E 50, and D is elected.
- **Condorcet**: E beats A 12 to 9, B 15 to 6, C 11 to 10, and D 12 to 9, so E is the Condorcet winner.

| Round | Result of the round | A | B | C | D | E |
|---|---|---|---|---|---|---|
| 1 | D eliminated, no votes to transfer | 9 | 5 | 4 | 0 | 3 |
| 2 | E eliminated, 3 votes go to C | 9 | 5 | 4 | – | 3 |
| 3 | B eliminated, 5 votes go to C | 9 | 5 | 7 | – | – |
| 4 | C has more than half and is elected | 9 | – | 12 | – | – |
:::

Five rules, five winners. The Borda winner D does not get a single first-place vote; it relies entirely on second and third places. These ballots contain no cycle. E beats D by majority, D beats B, B beats C, and C beats A. Each alternative earlier in this list also beats every alternative after it, so the majority relation is transitive. A is also a Condorcet loser, losing 9 to 12 to every other alternative, and yet plurality rule chooses it. The disagreement comes from which part of the ballots each rule looks at. Plurality rule looks only at first places; the two-round runoff and instant-runoff voting look at lower places only after eliminations. The Borda count adds up all places with fixed points; Condorcet's standard asks only, for each pair of alternatives, which one a majority prefers.

The initial state of @fig-mj-lab is these 21 ballots, one ranking per column, with the third column and its places 2 and 3 already selected. Press the "Swap the two places" button to exchange D and E in the ranking of these 4 voters. The Borda count then chooses E, the same as the Condorcet winner. The results of the other three rules do not change. These 4 voters still rank C first, and in instant-runoff voting their votes stay with C throughout. The two-round runoff compares only A and B, and these voters' ranking of the two has not changed.

```{figure}
//| figure: mj-lab
//| label: fig-mj-lab
//| fig-cap: "Same ballots, different rules. The initial state is the 21 ballots of @tbl-mj-five (numbers constructed for teaching), one ranking per column, with the count above each column. The rules panel lists the winner under each rule (seal-red frame) and the key points of each count; in the graph of the majority relation, each arrow points from the side a majority prefers to the other side; the table gives the number of voters ranking the row's alternative above the column's. Click the count above a column to select that column, and click a letter to move it up one place on that ballot; the buttons add a voter to the selected column or remove one, copy the column, or take an alternative off every ballot."
group: 3
pos: 2
```

::: {.case title="Moot fixes the rule first and collects the ballots afterward"}
Back to this ranking at Moot: on the ballots of @tbl-mj-five, the five rules would choose five different proposals. Suppose the maintainers looked at the ballots first and then decided which rule to use. Choosing the rule would be choosing the result, and every choice could be backed by a reason that sounds sensible. So the counting rule, together with how ties are handled, has to be written into the project's governance document and published before the ballots are collected. This does not remove the disagreement between the rules, but it keeps the result from depending on people who have already seen the ballots.
:::

## Single-peaked preferences and the median voter {#sec-mj-single-peaked}

In some questions, the alternatives naturally lie along a line. Each person has a most suitable position in mind and likes positions less the further they are from it. Moot's release cadence is like this: the maintainers have to choose between releasing every 2, 3, 4, 6, or 8 weeks. This is a new example. A to E in the table refer to these five cadences in turn, with no relation to the proposals of the previous section; the text gives only the numbers of weeks. The rankings of the five maintainers are in @tbl-mj-release. When preferences have this shape, majority cycles do not appear.

::: {.table #tbl-mj-release title="How five maintainers rank release cadences (numbers constructed for teaching)"}
| Voters | First | Second | Third | Fourth | Fifth |
|---|---|---|---|---|---|
| 2 | A 2 weeks | B 3 weeks | C 4 weeks | D 6 weeks | E 8 weeks |
| 1 | C 4 weeks | B 3 weeks | D 6 weeks | A 2 weeks | E 8 weeks |
| 1 | D 6 weeks | C 4 weeks | E 8 weeks | B 3 weeks | A 2 weeks |
| 1 | E 8 weeks | D 6 weeks | C 4 weeks | B 3 weeks | A 2 weeks |
:::

Under plurality rule, two voters rank 2 weeks first, and 2 weeks is elected. Pair by pair, 4 weeks beats 2 weeks 3 to 2, 3 weeks 3 to 2, 6 weeks 3 to 2, and 8 weeks 4 to 1. So it is the Condorcet winner. The five maintainers' favorite cadences are 2, 2, 4, 6, and 8 weeks, and the one in the middle is 4 weeks. The peak in the middle becomes the Condorcet winner, and this is exactly what Black's theorem below says.

::: {.definition #def-mj-single-peaked title="Single-peaked preferences"}
Arrange the $m$ alternatives along an axis, from left to right. The first place of a ranking is called its peak. A ranking is single-peaked on this axis if, on either side of the peak, alternatives further from the peak are ranked lower. That is, of any two alternatives on the same side of the peak, the one closer to the peak is ranked higher. A preference profile is single-peaked if there is one axis on which every voter's ranking is single-peaked [@brandt2016handbook, §2.9].
:::

An equivalent statement: no alternative on the axis is ranked below both an alternative to its left and an alternative to its right [@list2022social, §3.3.1]. Such an alternative would be like a valley in a curve. Draw each person's ranking as a curve over the axis, higher where the position is liked more; single-peakedness means that every curve has only one peak and no valley. The five rankings of @tbl-mj-release are all single-peaked on the axis "2 weeks, 3 weeks, 4 weeks, 6 weeks, 8 weeks". The maintainer of the second row likes 4 weeks best and ranks 6 weeks above 2 weeks, although both are 2 weeks away from 4 weeks. This is allowed. Single-peakedness requires only that on each side, alternatives further from the peak be ranked lower. The two sides need not be symmetrical, and distances on the axis play no part.

The median of the peaks is called the median peak: line up everyone's peaks by their position on the axis, and it is the one in the middle. The voter whose peak is the median peak is called the median voter.

::: {.theorem #thm-mj-black title="Black's theorem"}
Let $m$ alternatives be arranged along an axis, and let $n$ voters each give a strict ranking, every one of which is single-peaked on this axis, with $n$ odd. Then the median peak beats every other alternative by majority and is the Condorcet winner; moreover, the majority relation is transitive, and there is no Condorcet cycle [@black1958theory; @brandt2016handbook, §2.9].
:::

::: {.proof}
Write $M$ for the median peak. Since $n$ is odd, at least $(n+1)/2$ voters have their peak at $M$ or to the left of $M$. Likewise, at least $(n+1)/2$ voters have their peak at $M$ or to the right of $M$.

Take any alternative $y$ to the right of $M$ on the axis. Consider a voter whose peak is at $M$ or to the left of $M$. Either $M$ is that voter's peak, or it lies between the voter's peak and $y$ and is closer to the peak than $y$ is. By single-peakedness, the voter ranks $M$ above $y$. There are at least $(n+1)/2$ such voters, so $M$ beats $y$ by majority. The same holds for alternatives to the left of $M$. So $M$ is the Condorcet winner.

Now for transitivity. Remove $M$ from the alternatives. The others keep their order along the axis, and each person's ranking of them is still single-peaked. The reason is this. On each side of the peak, alternatives further from the peak are ranked lower, and this stays true when one alternative is removed. For a voter whose peak has been removed, the new peak is one of the two neighbors right next to the old one, and it stays true on both sides. Removing $M$ also does not change the number $N(x, y)$ for any two other alternatives, so the majority relation among the remaining alternatives is the same as before. Repeating the argument above on the remaining alternatives, the new median peak beats every other remaining alternative by majority. Continuing in this way gives an ordering of the alternatives $M_1, M_2, \ldots, M_m$ in which each $M_i$ beats every alternative after it by majority. Since $n$ is odd, every pair of alternatives has a winner, so the majority relation is exactly this ordering, and it is transitive.
:::

The proof uses the following:

- **One axis.** It is not enough for each person to be single-peaked; it has to be on the same axis. The three items of @tbl-mj-moot-cycle have no such axis. There are only three essentially different ways to arrange three items on an axis, and in each of them some maintainer has a valley at the middle item (@fig-mj-peaks-cycle). So Black's theorem does not apply, and these rankings do have a cycle. Conversely, failing to be single-peaked does not imply a cycle: the 21 ballots of @tbl-mj-five are not single-peaked on any axis, yet they have a Condorcet winner, E.
- **$n$ is odd.** This guarantees that each side of the median peak has more than half the voters. With an even number of voters, there can be two median peaks, and they can tie. Then both median peaks are weak Condorcet winners [@brandt2016handbook, §2.9], and a strict Condorcet winner may not exist (@exr-mj-sixth).
- **Strict rankings.** No one's ranking has ties. The theorem is about the rankings handed in; whether they are truthful is the question of @sec-mn-restricted.

The proof uses neither the distances between alternatives on the axis nor whether the two sides decline symmetrically; it uses only the order of the alternatives along the axis.

@fig-mj-peaks draws the five rankings of @tbl-mj-release as five curves over the axis of release cadences. Click a column, and the peak of the selected maintainer moves there; that maintainer's ranking is rearranged by distance from the new peak.

```{figure}
//| figure: mj-peaks
//| label: fig-mj-peaks
//| fig-cap: "The five maintainers' preferences over release cadences (numbers constructed for teaching). Each line is one maintainer's ranking, higher meaning liked more; the number above each peak is the voter's number, with square brackets around the selected voter; the dashed line is the median peak, and the seal-red frame marks the Condorcet winner. Click a column to move the selected voter's peak there; click a peak to select its voter; the buttons add or remove voters, or switch to another order along the axis."
```

In the figure, select maintainer 5, who likes 8 weeks best, and move this maintainer's peak to 3 weeks. The five peaks become 2, 2, 3, 4, and 6 weeks. The median peak becomes 3 weeks, and 3 weeks becomes the Condorcet winner with it; plurality rule still gives 2 weeks. Press "Another axis", and the arrangement along the axis changes (the first press swaps 6 weeks and 8 weeks). Some maintainer then has a valley on the new axis, and the figure marks it.

@fig-mj-peaks-cycle uses the same figure to look at the three items of @tbl-mj-moot-cycle. At the start, the three items lie on the axis in the order A, B, C. Maintainer 5 ranks C first, A second, and B third, so B, in the middle, is a valley. Use "Another axis" to try all three arrangements; flipping an axis from left to right does not count as a new one. Each of them gives at least one maintainer a valley.

```{figure}
//| figure: mj-peaks
//| label: fig-mj-peaks-cycle
//| fig-cap: "The five rankings of @tbl-mj-moot-cycle (numbers constructed for teaching), drawn on one arrangement of the three items. A magenta circle marks a valley. With another order along the axis, the valley moves to other maintainers but does not disappear: these rankings are not single-peaked on any axis."
profile: 2:ABC 2:BCA 1:CAB
axis: ABC
names: moot
voter: 5
```

Single-peakedness often holds approximately when the alternatives can be laid out by one quantity and that quantity is all each person cares about. Release cadences, timeout lengths, and the size of a budget are examples. Another example is a left-to-right political spectrum: a voter's ideal point is their own position, and the closer a candidate is to it, the more that candidate is preferred [@brandt2016handbook, §2.9]. When the alternatives each have strengths and weaknesses in several respects, the condition often fails. Geo-replication, transactions, and the plugin interface are not amounts of one quantity; different maintainers value different aspects, and there is no axis that everyone shares. Even when the question itself is one-dimensional, someone has to judge whether the condition holds, and that judgment may itself be disputed. Arrow's theorem says that with finitely many voters and more than two alternatives, several requirements that all look reasonable cannot be satisfied together [@arrow1951social; @list2022social, §1.2]; @sec-arrow is devoted to it. Restricting the range of preferences is one way around this theorem, and single-peakedness is the best-known condition of this kind [@list2022social, §3.3.1]; @sec-ar-domain develops it. With an odd number of voters, the rule that takes the median peak also guards against misreporting on single-peaked preferences. No one who misreports their peak can make the result better for themselves [@brandt2016handbook, §2.9]; see @sec-mn-restricted. For what happens when a question has two or more dimensions, see @sec-mn-agenda.

::: {.case title="For its release cadence, Moot needs only one number from each person"}
For a question like the release cadence, Moot need not have the maintainers hand in complete rankings. It is enough that each person's preferences are single-peaked on the axis of cadences and that the number of maintainers is odd. Ask each of them for their ideal cadence and take the median, and the result is the Condorcet winner. No other cadence can gather majority support to overturn it, and no majority cycle can arise. With the rankings of @tbl-mj-release, this procedure gives 4 weeks. Plurality rule would give 2 weeks instead, although three of the five maintainers hold that 4 weeks is better than 2 weeks. If the number of maintainers becomes even, the median may fall between two cadences, and then which one to take has to be agreed in advance.
:::

## Votes read as estimates: Young's interpretation {#sec-mj-mle}

So far, voting has been seen as combining different preferences into one decision, with no alternative right or wrong in itself. The title of Condorcet's book, however, speaks of the probability of majority decisions. He supposed that there is a correct ranking that no one can see directly. A voter who compares two alternatives is more likely to judge correctly than incorrectly [@brandt2016handbook, §8.3]. In this model, voters are independent of one another, and in advance every ranking is equally likely to be the correct one. On this supposition, a vote is an estimate of the correct ranking, and the question becomes: after seeing these ballots, which ranking is most likely to be the correct one?

The assumptions in Condorcet's text can be listed as four [@brandt2016handbook, §8.3.2]:

1. Each voter judges each pair of alternatives correctly with the same probability $p$, $1/2 < p \le 1$;
2. A voter's judgments on different pairs of alternatives are independent of one another;
3. The judgments of different voters are independent of one another;
4. Each voter's judgments form a ranking.

The second and the fourth cannot both hold [@brandt2016handbook, §8.3.2]: when each pair of alternatives is judged independently, the result may not be transitive. One interpretation is that the voter judges each pair independently and, if the result is not transitive, discards it and starts again until a ranking comes out. In statistics, the model obtained in this way is called the Mallows model; it gives up the second assumption. Young holds that the specific probabilistic model by which Condorcet reached his conclusions is almost certainly not correct in its details [@young1988condorcet; @brandt2016handbook, §8.3.2]. But he still worked through Condorcet's framework, to see what Condorcet would have obtained had he possessed the necessary technical skills.

Under the Mallows model, if the correct ranking is $\pi^\ast$, the probability that a voter gives the ranking $\pi$ is proportional to $p^{\,m(m-1)/2 - d}(1-p)^{d}$ [@brandt2016handbook, §8.3.3]. Here $d = d(\pi, \pi^\ast)$ is the number of pairs of alternatives that $\pi$ and $\pi^\ast$ rank in opposite orders, called the Kendall tau distance [@brandt2016handbook, §8.2.2]. There are $m(m-1)/2$ pairs of alternatives in all, so $m(m-1)/2 - d$ is the number of pairs that the two rank in the same order.

::: {.derivation title="The most likely ranking is the Kemeny ranking"}
Let the rankings of the $n$ voters be $\pi_1, \ldots, \pi_n$. The voters are independent of one another, so when the correct ranking is $\pi^\ast$, the probability of seeing these ballots is proportional to

$$
\prod_{i=1}^{n} p^{\,m(m-1)/2 - d(\pi_i, \pi^\ast)} (1-p)^{d(\pi_i, \pi^\ast)} \;\propto\; \varphi^{\sum_{i=1}^{n} d(\pi_i, \pi^\ast)}, \qquad \varphi = \frac{1-p}{p}
$$ {#eq-mj-mallows}

with a constant of proportionality that does not depend on $\pi^\ast$. This constant contains the normalizing constant of the Mallows model, $\sum_{\pi} \varphi^{d(\pi, \pi^\ast)}$, which makes the probabilities of all rankings add up to 1. It is the same for every $\pi^\ast$, because renaming the alternatives maps rankings one to one onto rankings and leaves the Kendall tau distance unchanged. In advance, every ranking is equally likely. So by Bayes' formula, once the ballots have been seen, the probability that $\pi^\ast$ is the correct ranking is also proportional to this expression. Since $p > 1/2$, $\varphi < 1$, and the smaller the exponent, the larger the probability. The most likely correct ranking is the ranking $\pi^\ast$ that minimizes $\sum_i d(\pi_i, \pi^\ast)$ [@brandt2016handbook, §8.3.3].

This sum can be counted pair by pair. If $\pi^\ast$ ranks $x$ above $y$, then the rankings of $N(y, x)$ voters are opposite to it on this pair. So

$$
\sum_{i=1}^{n} d(\pi_i, \pi^\ast) = \sum_{x \text{ ranked in } \pi^\ast \text{ above } y} N(y, x),
$$

that is, the number of times $\pi^\ast$ conflicts with all the pairwise comparisons on the ballots.
:::

::: {.definition #def-mj-kemeny title="Kemeny ranking"}
A ranking $\pi$ that minimizes the total number of pairwise comparisons on the ballots that conflict with it, $\sum_{x \text{ ranked in } \pi \text{ above } y} N(y, x)$, is called a Kemeny ranking. There may be more than one.
:::

On the ballots of @tbl-mj-five, the majority relation is itself transitive, and the Kemeny ranking is the order of the majority relation, E, D, B, C, A. When there is a cycle, every ranking has to overturn some majorities. The Kemeny ranking does so in the way that leaves the smallest total of pairwise comparisons in conflict with the ballots.

::: {.example #ex-mj-kemeny title="The Kemeny ranking on seven ballots"}
This is a new example, and A, B, and C are just labels for three alternatives. Of 7 voters, 3 rank A, B, C; 2 rank B, C, A; and 2 rank C, A, B. A beats B 5 to 2, B beats C 5 to 2, and C beats A 4 to 3, which makes a cycle. For each of the six rankings, count the pairwise comparisons that conflict with the ballots:

| Ranking | Conflicting pairwise comparisons | Total |
|---|---|---|
| A, B, C | B above A 2, C above A 4, C above B 2 | 8 |
| B, C, A | C above B 2, A above B 5, A above C 3 | 10 |
| C, A, B | A above C 3, B above C 5, B above A 2 | 10 |
| A, C, B | C above A 4, B above A 2, B above C 5 | 11 |
| B, A, C | A above B 5, C above B 2, C above A 4 | 11 |
| C, B, A | B above C 5, A above C 3, A above B 5 | 13 |

The Kemeny ranking is A, B, C: it keeps the two majorities of 5 to 2 and overturns the weakest, the majority of 4 to 3. Under the Mallows model, it is the most likely correct ranking for every $1/2 < p < 1$.
:::

Young holds that the Kemeny rule was first proposed by Condorcet [@young1988condorcet; @brandt2016handbook, §2.1]. The abstract of his article reports three points:

- Condorcet considered voting that is meant to find the decision that is best for society, by voters who sometimes judge wrongly. He argued that the Condorcet winner (if there is one) is then statistically the most likely to be the best choice;
- strictly speaking, this claim is not true, and in some situations Borda's rule gives a sharper estimate of the best alternative;
- nevertheless, Condorcet did propose a statistically correct rule for finding the most likely ranking, the rule sometimes known as the Kemeny rule.

"The most likely ranking" and "the alternative most likely to be best" are two different questions. The first compares complete rankings one by one; the second adds up the probabilities of all rankings that begin with a given alternative and compares these sums [@brandt2016handbook, §8.3.4]. The two can have different answers, and Condorcet himself was aware of this. By Young's analysis, the answer to the second question is Borda's rule, at least when $p$ is close enough to 1/2. That analysis makes a simplification. It assumes that in the prior distribution, the probabilities before any ballot is seen, the comparisons between different pairs of alternatives are independent of one another. The Mallows model does not satisfy this. So the analysis is a heuristic, an approximate way to find the most likely winner, and its result may differ from that of the exact algorithm.

On the 81 ballots of @tbl-mj-condorcet81, an exact calculation can be made under the Mallows model, with every ranking equally likely in advance (the book's calculation). For every $1/2 < p < 1$, the most likely ranking is A, B, C, that is, the Kemeny ranking, which begins with A. But at $p = 0.51$, the rankings that begin with B have a total probability of about 50%, and those that begin with A about 48%. When $p$ is below about 0.515, B is more likely than A to be the best alternative, and above it the reverse holds. This can be seen as one check of Young's heuristic analysis, and on these ballots the two agree. When the voters' judgment is very weak, the alternative most likely to be best is exactly B, the one chosen by scoring by rank. Condorcet used this example against scoring by rank. Ask it a different question, and when judgment is very weak, the same example supports scoring by rank.

This model links preference aggregation with the search for a right answer. With two alternatives, it gives the Condorcet jury theorem [@brandt2016handbook, §8.3.1]. Suppose that in advance each of the two alternatives is equally likely to be the better one. Suppose also that each person judges correctly, independently of the others, with the same probability greater than 1/2. The theorem says that as the number of voters goes to infinity, the probability that the majority decides correctly goes to 1. This theorem and its conditions, above all the independence of the voters, are the subject of @sec-jury (@sec-jt-theorem).

## Limits: what lies outside the ballots {#sec-mj-limits}

**The alternatives are given.** Every conclusion of this chapter starts from a set of alternatives already on the table. Who puts which alternatives on the ballot, and in what order they are voted on, can decide the result, especially when there is a cycle (@sec-mj-cycle). This is the question of @sec-mn-agenda.

**The ballots are truthful.** This chapter compares each person's true ranking. If misreporting can buy a better result, no one can count on everyone filling in their ballot truthfully. @sec-manipulation takes the case where preferences are unrestricted and more than two alternatives can be elected. There this cannot be rooted out, unless the rule always chooses one particular person's favorite among them (@sec-mn-gs).

**A ranking records order, not intensity.** A ranked ballot does not express how much a person cares about the difference between two alternatives, nor does it compare how much different people care. For the cost of relaxing this, see @sec-ar-cardinal; for approaches that change the form of the ballot, see @sec-ar-ballots.

**An alternative is either chosen whole or rejected.** Outside voting, the parties can also make concessions to one another and reach a result that was not on the ballot beforehand; this is the question of @sec-bargaining. Priorities can also be modeled as the allocation of resources among several pieces of work (which still carry an order and dependencies); see @sec-allocation.

**May's theorem covers only two alternatives.** With finitely many voters and more than two alternatives, several requirements that all look reasonable cannot be satisfied together; this is the content of @sec-arrow. The impartial culture that this chapter used to estimate how often cycles occur is also only an assumption; what structure real preferences have is a question for data (@sec-mn-debate).

## Further reading {#sec-mj-reading .unnumbered}

- @list2022social covers Condorcet's two discoveries in §1.1, and in §2 gives three arguments for majority rule, one of which is May's theorem and another the Condorcet jury theorem. It is the most direct reference for the first half of this chapter.
- @pacuit2019voting presents the common voting rules and the various voting paradoxes one by one, with many small examples; its §5.1 discusses how common cycles are in practice.
- Chapter 2 of @brandt2016handbook is a systematic introduction to voting theory, with Black's theorem in its §2.9; its §8.3 covers Condorcet's model, Young's interpretation, and maximum likelihood estimation. The whole book can be read free online.
- Condorcet's *Essai sur l'application de l'analyse à la probabilité des décisions rendues à la pluralité des voix* [@condorcet1785essai] opens with a long preliminary discourse (*Discours préliminaire*). Condorcet explains that it was written for readers who are not mathematicians, and that it presents the main questions the book tries to answer and the results its calculations reach. All of Condorcet's examples cited in this chapter are in this part, except the derivation on p. 295. The original is in French.
- @mclean1995classics collects, in chronological order, writings on elections from Pliny the Younger, Llull, Borda, and Condorcet to Dodgson (Lewis Carroll), and suits readers who want to read the original texts. It includes an English translation of Borda's paper, whose original appeared in 1784 in the proceedings of the French Royal Academy of Sciences, in the volume for 1781 [@pacuit2019voting, bibliography].
- @young1988condorcet rereads Condorcet from the standpoint of statistical estimation, and it is the starting point of @sec-mj-mle.

## Exercises {#sec-mj-exercises .unnumbered}

::: {.exercise #exr-mj-may title="Which requirement has been given up"}
Check the following two rules against the four requirements of @def-mj-may. For each, say which requirement it violates and which it satisfies, and give a specific profile of votes on which it violates the requirement.

1. One maintainer is on leave, and only four vote. The decision is by majority rule; at two votes to two, the side the most senior maintainer voted for wins.
2. Five maintainers vote, and a side wins only if it gets at least four votes; otherwise no decision is made this time (a tie).

::: solution
1. It violates anonymity and satisfies universal domain, neutrality, and positive responsiveness. At two votes to two, the result depends on which side the most senior maintainer voted for. When the senior maintainer and one other vote for A, A wins. When the senior maintainer and one other vote for B and the other two vote for A, B wins. Both profiles have two votes for A and two for B, with the votes merely held by different people, yet the decisions differ. When all votes are reversed, the majority side and the senior maintainer's side are both reversed with them, so neutrality holds. The rule never reports a tie. When the decision is A, A has either three votes or more, or two votes of which one is the senior maintainer's. If someone else then changes to A, A still wins, so positive responsiveness holds.
2. It violates positive responsiveness and satisfies universal domain, anonymity, and neutrality. With two votes for A and three for B, no decision is made. When one voter for B changes to A, there are three votes for A and two for B. There is still no decision, and the tie has not been broken. The rule looks only at the counts, and the threshold is the same for both sides, so anonymity and neutrality hold. It is not majority rule, so by May's theorem it must violate one of the requirements, and here the one it violates is positive responsiveness.
:::
:::

::: {.exercise #exr-mj-count title="12 of the 216 profiles"}
With three voters and three alternatives, each voter takes one of the 6 rankings with equal probability, and there are 216 preference profiles in all. Prove that exactly 12 of them have no Condorcet winner, and that all of these are Condorcet cycles.

::: solution
With three voters and three alternatives, no pairwise vote can end in a tie. When there is no Condorcet winner, the three alternatives form a cycle by the argument of @sec-mj-cycle. Suppose that A beats B, B beats C, and C beats A by majority. The other direction, A beats C, C beats B, and B beats A, is handled in the same way. On each pair, at least two of the three voters are on the majority side, so the three pairs have at least 6 places on a majority side in all. No voter can be on the majority side on all three pairs, since that voter's ranking would then have to put A before B, B before C, and C before A. So each voter fills at most 2 of these places, and the three voters at most 6. So each voter is on the majority side on exactly two pairs, and each pair has exactly two voters on the majority side. Only three rankings agree with this cycle on two pairs: A, B, C; B, C, A; and C, A, B. If two voters take the same one, then on the pair this ranking disagrees with, at most one voter is left, which is not a majority. So the three voters each take a different one, and there are $3! = 6$ ways to assign them. The two directions give 12 profiles, and conversely, all 12 of these profiles are indeed cycles. So exactly 12 profiles have no Condorcet winner.
:::
:::

::: {.exercise #exr-mj-sixth title="The sixth maintainer"}
To the five maintainers of @tbl-mj-release, add a sixth who likes 8 weeks best, with the ranking 8 weeks, 6 weeks, 4 weeks, 3 weeks, 2 weeks. Are these six rankings still single-peaked? Is there a Condorcet winner? Where is the median peak?

::: solution
The new ranking is still single-peaked on the same axis, and the preference profile of the six voters is single-peaked. The peaks, in order, are 2, 2, 4, 6, 8, and 8 weeks, and there are two in the middle: 4 weeks and 6 weeks. Compare 4 weeks with 6 weeks. The two voters who like 2 weeks best and the one who likes 4 weeks best rank 4 weeks higher, and the other three do the opposite. This is a 3 to 3 tie, so there is no strict Condorcet winner. Neither 4 weeks nor 6 weeks loses to any alternative. The alternative 4 weeks beats 2 weeks, 3 weeks, and 8 weeks 4 to 2. The alternative 6 weeks beats 2 weeks and 8 weeks 4 to 2, and ties with 3 weeks 3 to 3. Both are weak Condorcet winners, and each of the other three alternatives loses to at least one of them. This is exactly why Black's theorem requires an odd number of voters.
:::
:::
