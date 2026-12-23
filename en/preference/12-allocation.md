---
status: done
synopsis: "Setting priorities can be modeled as allocating limited resources among competing proposals. This extends \"choose one winner\" to \"choose a set\", and leads to the requirement of proportionality: a group that makes up three tenths of the voters should be able to decide about three tenths of the outcome."
brief:
  question:
    - "When resources suffice for only some of the proposals, by what rule should they be chosen so that a group that makes up three tenths of the voters decides about three tenths of the outcome?"
  ideas:
    - "Taking the candidates with the most approvals can give every seat to the largest group; two other rules, proportional approval voting and Phragmén's sequential rule, leave room for smaller groups (@sec-al-committee)."
    - "Justified representation writes proportionality as a condition that can be checked: a group large enough for one seat whose members approve a common candidate must not be left without any representative (@sec-al-jr)."
    - "When seats are divided among states by population, the largest remainder method can take a seat from a state although the total grows. Divisor methods do not have this flaw, but at times they miss a state's fair share by one seat or more (@sec-al-apportionment)."
    - "The Method of Equal Shares first divides the budget equally among the voters, then has each of them use their share to pay for the projects they approve (@sec-al-pb)."
  evidence:
    - "**Theorem:** When a group is large enough for several seats and approves that many candidates in common, proportional approval voting always gives someone in it that many representatives. Taking the candidates with the most approvals cannot guarantee even one, once the committee has three or more seats (@sec-al-jr)."
    - "**Counterexample:** On Balinski and Young's six-state example, raising the house size from 37 to 38 seats costs state 5 a seat under the largest remainder method (@sec-al-apportionment)."
    - "**Theorem:** Take at least four states and a house size at least three larger than the number of states. No method that meets some basic requirements has both of these properties: seats never shift between two states against the change in their relative populations, and seats always stay within the fair share rounded down and up (@sec-al-apportionment)."
  open:
    - "**Limit:** The allocation model says only how much each item gets, not which comes first, nor which has to wait until another is finished (@sec-al-limits)."
    - "**Unknown:** When resources are reallocated every week by the same rule, whether the proposals that get resources first stay ahead for good is a question this chapter's model cannot answer (@sec-al-limits)."
sources: ["Lackner, Skowron 2023", "Aziz et al. 2017", "Balinski, Young 1980", "Janson, Linusson 2012", "Aziz, Shah 2021", "Rey, Schmidt, Maly 2023", "Peters, Pierczyński, Skowron 2021", "Kahng, Mackenzie, Procaccia 2021", "Flanigan et al. 2021"]
---
# Modeling priorities as allocation: proportionality, delegation, and participatory budgeting {#sec-allocation}

Moot is this book's fictional open-source distributed key-value store, with five maintainers and a few hundred contributors (@sec-prologue-case). Together the five maintainers can review forty pull requests a week with care, and they now receive ninety a week. How the organization in fact decides which to look at first (who noticed first, what happened to make it into the weekly meeting) is the subject of @sec-agenda. This chapter asks a different question. Suppose the contributors say what they each think should be reviewed first, and a public rule then allocates the forty slots. What requirements should that rule satisfy?

The rules of @sec-majority to @sec-manipulation choose one winner or produce an order; in @sec-bargaining, two people negotiate how to divide review days. Here many people choose a set by a public rule: forty slots are allocated among several batches of pull requests, and the batches need different numbers of reviews. A set of winners brings a requirement that a single winner does not. If every slot were decided by the same majority, all the slots would go to what this majority wants. Contributors who make up three tenths of the total would get nothing. Proportionality requires that a group that makes up three tenths should be able to decide about three tenths of the outcome. This chapter writes this intuition as conditions that can be checked, and examines which rules satisfy them.

After the model, the chapter looks at three kinds of allocation. When a committee of fixed size is elected, counting approvals alone can give every seat to the largest group, and some rules avoid this. When seats are divided among states by population, two requirements that both seem reasonable cannot in general be met together. When a budget is divided among projects with different costs, the money can first be shared equally among the voters, who then pay for the projects they approve. The chapter then discusses two designs that change the set of voters: delegation, and sortition, which lets a small group chosen by lot decide. The last section explains what the model leaves out.

## Modeling priorities as allocation {#sec-al-model}

When "what to do first" is written as an allocation problem, what parts does the model have, and what does it keep?

Start with a week at Moot. Suppose ten regular contributors give their views. The pull requests waiting for review are grouped by topic into five batches, labeled A to E, and each batch needs a different number of reviews. Each contributor answers only one question: which batches should be reviewed this week? This is the approval ballot of @sec-ar-ballots: each person marks the alternatives they approve of, without ranking them. The rule takes the ten ballots and decides which batches are reviewed, with the reviews they need adding up to no more than forty.

In general, there are $n$ voters and a set $C$ of $m$ candidates. Voter $i$ approves a subset $A_i$ of $C$. Each candidate $c$ has a cost $\mathrm{cost}(c)$, and the total amount available is $L$. The rule outputs a set $W \subseteq C$ whose total cost cannot exceed the total amount:

$$
\sum_{c \in W} \mathrm{cost}(c) \le L .
$$

The left-hand side is the sum of the costs of the candidates in $W$. The survey by Rey, Schmidt, and Maly calls this the standard model of participatory budgeting, in which the candidates are called projects and $L$ is called the budget [@rey2023computational, §2.1]. Their letters differ from this book's: this book writes the budget as $L$, because $b$ stands for a proposal number throughout the book.

The model has two special cases, and each has a section of this chapter. When every cost is 1 and the budget is a positive integer $k$, the rule chooses $k$ of the $m$ candidates. The survey points out that such instances correspond exactly to multi-winner voting [@rey2023computational, §2.1]. The $k$ candidates chosen are called a committee, and $k$ is the size of the committee [@lackner2023multi, §2.1]. Suppose the voters fall into several disjoint camps, the members of each camp approve the same set of candidates, and each camp approves at least $k$ candidates. Then the problem becomes one of dividing seats among parties according to their votes, that is, apportionment [@lackner2023multi, §4.1]. When $k = 1$, the model returns to the approval voting of @sec-ar-ballots. This chapter writes $W$ for the set chosen and $G$ for a group of voters.

The model keeps three things. The first is scarcity: the total is fixed, and what goes to one place is missing from another. The second is who wants what: each ballot records which candidates a voter approves. The third is the share of a group: a group that makes up some fraction of all voters can claim about the same fraction of the resources. The axioms later in this chapter, which are exact requirements placed on a rule, are all different ways of writing the third.

It also drops some things. A ballot says only whether a voter approves, not how strongly. The outcome is a set, with no order. The value of each candidate does not depend on whether other candidates are chosen: reviewing A does not change what B is worth. The first is a choice made in modeling. The other two matter especially for priorities, which also have an order and dependencies; @sec-al-limits returns to them.

## From one winner to a set of winners {#sec-al-committee}

A committee has $k$ seats, and each voter hands in an approval ballot. Which $k$ candidates should be chosen?

The most direct generalization carries approval voting over unchanged: count the approvals each candidate receives, and take the $k$ with the most. This rule is called multi-winner approval voting, AV for short [@lackner2023multi, §2.2]. It has a flaw that does not show as long as only one winner is chosen: the largest group can take every seat. Aziz et al. give an example. Suppose $k$ people are to be chosen, 51% of the voters approve the same $k$ candidates, and the remaining voters approve a disjoint set of $k$ candidates. Then the voters in the minority get none of the candidates they approve [@aziz2017justified, §1].

::: {.table #tbl-al-ballots title="Twelve voters choose 4 of the candidates A to F (numbers constructed for teaching)"}
| Voters | Candidates approved |
|---|---|
| 4 | A, B, C |
| 3 | A, B, D |
| 1 | A, C |
| 1 | D, E |
| 3 | F |
| **Approvals** | A 8, B 7, C 5, D 4, E 1, F 3 |
:::

@tbl-al-ballots is the example this section and the next share: $n = 12$ and $k = 4$. The first seven voters all approve A and B, and split four to three between C and D; another three approve only F. AV takes the four candidates with the most approvals, and A, B, C, and D are elected. The three voters who approve only F make up a quarter of all voters, exactly $n/k$, yet not one winner is a candidate they approve.

**Proportional approval voting.** In the late 19th century, Thiele proposed a family of rules that give committees a score. Each voter's satisfaction depends only on how many of the candidates in the committee the voter approves, and the rule chooses the committee with the largest total satisfaction [@lackner2023multi, §2.2]. Arguably one of the most important of them is proportional approval voting, PAV for short. The more approved winners a voter has, the higher the voter's satisfaction, but each additional one adds less [@lackner2023multi, §2.2].

::: {.definition #def-al-pav title="Proportional approval voting"}
The PAV score of a committee $W$ is the sum of the voters' scores. When the approval set of voter $i$ has $s_i = |A_i \cap W|$ candidates in common with $W$, the voter contributes
$$
1 + \frac{1}{2} + \cdots + \frac{1}{s_i},
$$
and contributes 0 when $s_i = 0$. Among all committees of $k$ candidates, PAV chooses the one with the highest score [@lackner2023multi, §2.2].
:::

Compare the scores of three committees on the example (the book's calculation; a program compared all 15 committees of four). Start with A, B, C, D, the choice of AV. The first seven voters each have three approved winners, the voter who approves A and C has two, and the voter who approves D and E has one. The score is $7 \cdot \frac{11}{6} + \frac{3}{2} + 1 = 46/3 \approx 15.33$. Replace D with F to get A, B, C, F. The three voters who approve only F gain 1 point each, and the three who approve A, B, and D lose $1/3$ each. The voter who approves D and E loses the only 1 point they had. The total is $46/3 + 3 - 1 - 1 = 49/3 \approx 16.33$. A, B, D, F scores highest, at $33/2 = 16.5$, and it is the outcome of PAV. Why does the last seat go to D and not to C? Take A, B, and F as already chosen. Adding C gives $1/3$ more to each of the four voters who approve A, B, and C. The voter who approves A and C gains $1/2$, which makes $11/6$ in all. Adding D gives $1/3$ more to each of the three voters who approve A, B, and D. It also takes the voter who approves D and E from 0 to 1, which makes 2 in all. That voter had no approved winner before, so their first one counts as 1 point, and D wins.

**Phragmén's sequential rule.** The Swedish mathematician Phragmén proposed another idea. Electing a candidate to the committee creates a load of 1 unit, which the voters who approve that candidate share. The aim is to spread the load as evenly as possible [@lackner2023multi, §2.5]. His main proposal is Phragmén's sequential rule: elect one candidate at a time, each time the one that keeps the largest load on any voter as small as possible.

::: {.algorithm #alg-al-phragmen title="Phragmén's sequential rule"}
Write $V(c)$ for the set of voters who approve candidate $c$, and $y_i$ for the current load of voter $i$, initially 0.

1. For each candidate $c$ not yet elected and approved by at least one voter, compute the load each member of $V(c)$ would carry if that candidate were elected: $t(c) = \bigl(1 + \sum_{i \in V(c)} y_i\bigr) / |V(c)|$.
2. Elect the candidate with the smallest $t(c)$; in a tie, take one by an order agreed in advance.
3. Set the load of every member of $V(c)$ to $t(c)$; the loads of the other voters do not change.
4. While the committee has fewer than $k$ members, return to step 1.
:::

The numerator in step 1 is the total load on $V(c)$ if $c$ is elected: the new 1 plus the loads they already carry. The denominator shares it equally among them. This is exactly the discrete formulation that Lackner and Skowron give [@lackner2023multi, §2.5].

::: {.example .trace #ex-al-phragmen title="Phragmén's sequential rule on @tbl-al-ballots (the book's calculation)"}
The last five columns give the load of each group of voters after the round. A column's name gives the candidates the group approves and its size, so ABC×4 means the four voters who approve A, B, and C. "What happens" gives the smallest $t(c)$ of the round and the second smallest.

| Round | What happens | ABC×4 | ABD×3 | AC×1 | DE×1 | F×3 |
|---|---|---|---|---|---|---|
| 0 | Start, every load 0 | 0 | 0 | 0 | 0 | 0 |
| 1 | $t(\text{A}) = 1/8$ is smallest, next is $t(\text{B}) = 1/7$; A elected | 1/8 | 1/8 | 1/8 | 0 | 0 |
| 2 | $t(\text{B}) = 15/56$ is smallest, next is $t(\text{C}) = 13/40$; B elected | 15/56 | 15/56 | 1/8 | 0 | 0 |
| 3 | $t(\text{F}) = 1/3$ is smallest, next is $t(\text{C}) = 123/280$; F elected | 15/56 | 15/56 | 1/8 | 0 | 1/3 |
| 4 | $t(\text{C}) = 123/280$ is smallest, next is $t(\text{D}) = 101/224$; C elected | 123/280 | 15/56 | 123/280 | 0 | 1/3 |

In round 1 every load is 0, so $t(c)$ is the reciprocal of the number of approvers; A is shared by 8 voters and has the smallest. In round 2, the 7 approvers of B each carry $1/8$, so $t(\text{B}) = (1 + 7/8)/7 = 15/56 \approx 0.27$; the 3 approvers of F carry no load, so $t(\text{F}) = 1/3 \approx 0.33$. In round 3, $t(\text{C}) = (1 + 4 \cdot 15/56 + 1/8)/5 = 123/280 \approx 0.44$ and $t(\text{D}) = (1 + 3 \cdot 15/56)/4 = 101/224 \approx 0.45$, both larger than the $1/3$ of F, so F is elected. In round 4 the values of $t$ for C and D are unchanged, and the smaller, C, is elected. The outcome is A, B, C, F, with no tie in any round.
:::

The three rules give three different committees: AV chooses A, B, C, D; PAV chooses A, B, D, F; Phragmén's sequential rule chooses A, B, C, F. The last two rules both give the three voters who approve only F a seat, and they differ on the last seat. PAV looks at how much a new winner raises each voter's score. The voter who approves D and E had gained nothing so far, so D is worth 1 whole point to that voter. Phragmén's sequential rule looks at how the load is shared. The five approvers of C already carry a total load of $15/14 + 1/8$, and the four approvers of D a total of $45/56$. Add the new load of 1 unit to each total and divide it evenly, and C gives $123/280$ and D $101/224$, so C is slightly smaller. Switch among the three rules in @fig-al-committee, and A and B are always elected while the other two seats move among C, D, and F. Enlarge the committee to 5, and all three rules choose A, B, C, D, F (the book's calculation).

```{figure}
//| figure: al-committee
//| label: fig-al-committee
//| fig-cap: "Three multi-winner rules on the same approval ballots (the book's calculation). The default is the twelve ballots of @tbl-al-ballots, a committee of 4, and the rule AV. Each row is a voter, and a cell with a dot is a candidate the voter approves; seal-red frames mark the winners under the chosen rule, the column on the right gives the number of each voter's approved winners, and the row below gives each candidate's approvals. Click a cell to change a ballot, use the buttons to change the rule, and use the slider to change the size of the committee; or choose a voter and a candidate and press \"Toggle this voter's approval\". Below the grid, the figure checks whether the committee satisfies justified representation (@def-al-jr) and extended justified representation (@def-al-ejr); when it does not, magenta frames mark the group of voters the program found and the candidates they approve in common. When a rule meets a tie, it takes the candidates in alphabetical order, and the figure says so."
```

## Justified representation {#sec-al-jr}

AV leaves the three voters who approve only F with nothing, while PAV and Phragmén's sequential rule both give them a seat. Can this difference be written as a condition that can be checked, by which any rule can be measured? The answer of Aziz et al. starts from an intuition: when $k$ people are chosen, each group of $n/k$ voters "deserves" a representative [@aziz2017justified, §3].

::: {.definition #def-al-jr title="Justified representation"}
Let ballots $A_1, \ldots, A_n$ and a committee size $k$ be given. A committee $W$ of $k$ candidates is said to provide justified representation if there is no group of voters $G$ such that $|G| \ge n/k$, all members of $G$ approve at least one candidate in common, and no candidate approved by any member of $G$ is in $W$. A rule satisfies justified representation if, for all ballots and all $k$, the committee it chooses provides justified representation [@aziz2017justified, §3].
:::

Justified representation asks only whether a group has a representative, not how many. A group twice as large as $n/k$ that approves two candidates in common deserves two representatives by the same reasoning. Aziz et al. generalize the condition as follows.

::: {.definition #def-al-ejr title="Extended justified representation"}
For a positive integer $\ell \le k$, a committee $W$ is said to provide $\ell$-justified representation if there is no group of voters $G$ such that $|G| \ge \ell n/k$, all members of $G$ approve at least $\ell$ candidates in common, and every member of $G$ approves fewer than $\ell$ of the winners. If this holds for every $\ell = 1, \ldots, k$, $W$ is said to provide extended justified representation [@aziz2017justified, §5].
:::

For $\ell = 1$ this is justified representation, so extended justified representation implies justified representation. Both definitions require only that at least one member of the group be represented enough, not that every member be. Aziz et al. point out that requiring $\ell$ representatives for every member of the group would be too strong. For some ballots, no committee with this property exists even for $\ell = 1$ [@aziz2017justified, §5, §6].

On @tbl-al-ballots, $n/k = 3$. The committee A, B, C, D chosen by AV violates justified representation. The three voters who approve only F form a group $G$: they approve F in common, and none of them has an approved winner. The committees chosen by PAV and by Phragmén's sequential rule both provide extended justified representation (the book's calculation). For $\ell = 2$, for example, the threshold is 6 voters. A group of that size that approves two candidates in common can only come from the seven who approve A and B. Each of these has two or three approved winners. In @fig-al-committee, change the committee to 3 members: AV chooses A, B, C, and the three voters who approve only F still get nothing. But the threshold rises to $n/k = 4$, there are only 3 of them, and this committee provides justified representation (the book's calculation).

Checking justified representation is easy. For each candidate, count the voters who approve that candidate and have no approved winner. If some count reaches $n/k$, the condition is violated; otherwise it is not. On this basis Aziz et al. give a polynomial-time algorithm for the check. Checking extended justified representation is coNP-complete [@aziz2017justified, §3, §5]; such problems are generally believed to have no polynomial-time algorithm. The program behind @fig-al-committee, for each $\ell$ and each set of $\ell$ candidates, counts the voters who approve all of them and approve fewer than $\ell$ of the winners. With only a few candidates, checking them one by one in this way is feasible.

::: {.theorem #thm-al-pav-ejr title="PAV satisfies extended justified representation"}
For any approval ballots and any committee size $k$ (with at least $k$ candidates), the committee chosen by PAV provides extended justified representation; when more than one committee has the highest score, this holds whichever of them is chosen [@aziz2017justified, §5].
:::

The proof below is an exchange argument: if the committee with the highest score failed the condition, exchanging one winner would raise the score, a contradiction. Write $V(c)$ for the set of voters who approve $c$, and $\Delta(X, c)$ for the increase in PAV score when $c$ is added to a set $X$. When voter $i$ already has $s_i$ approved members, adding one more candidate the voter approves raises the voter's score by $1/(s_i+1)$. So

$$
\Delta(X, c) = \sum_{i \in V(c)} \frac{1}{|A_i \cap X| + 1} .
$$

The sum runs only over the voters who approve $c$, and each denominator is the number of approved members the voter already has in $X$, plus one.

::: {.proof}
Suppose the committee $W$ chosen by PAV does not provide extended justified representation. Then for some $\ell$ there is a group of voters $G$ with $|G| \ge \ell n/k$ who approve at least $\ell$ candidates in common. Each of them approves at most $\ell - 1$ of the winners.

**Step one: some candidate $c'$ that $G$ approves in common is not elected, and $\Delta(W, c') \ge n/k$.** If all $\ell$ candidates that $G$ approves in common were elected, every member of $G$ would have at least $\ell$ approved winners, contradicting the assumption. So one of them, $c'$, is not in $W$. Each member of $G$ approves at most $\ell - 1$ of the winners, so adding $c'$ raises each member's score by at least $1/\ell$, and $\Delta(W, c') \ge |G|/\ell \ge n/k$.

**Step two: among the $k+1$ members of $W' = W \cup \{c'\}$, there is a member $c$ with $\Delta(W' \setminus \{c\}, c) \le n/(k+1)$.** When a member $c$ is removed from $W'$, each voter $i$ who approves $c$ loses the last term of their score, $1/|A_i \cap W'|$. Summing over all members of $W'$, voter $i$ is counted $|A_i \cap W'|$ times, $1/|A_i \cap W'|$ each time, exactly 1 in total; a voter who approves no member of $W'$ contributes 0. So the $k+1$ increases add up to at most $n$, and the smallest of them is at most $n/(k+1)$. The increase for $c'$ is $\Delta(W, c') \ge n/k > n/(k+1)$, so this $c$ is not $c'$; it is a member of $W$.

**Step three: replacing $c$ with $c'$ strictly raises the score.** The new committee is $W' \setminus \{c\}$, with $k$ members. Its score is the score of $W'$ minus $\Delta(W' \setminus \{c\}, c)$, and the score of $W'$ is the score of $W$ plus $\Delta(W, c')$. So the new committee scores at least $n/k - n/(k+1) > 0$ more than $W$. This contradicts the assumption that $W$ has the highest score.
:::

This is a simplification of the proof in Lackner and Skowron's book. The book proves a stronger statement. In a group of at least $\ell n/k$ voters that approve $\ell$ candidates in common, the members approve, on average, more than $\ell - 1$ of the winners. Its first step uses the inequality between the arithmetic and harmonic means [@lackner2023multi, §4.2]. The original proof of Aziz et al. also exchanges one winner, but in addition uses the fact that PAV satisfies justified representation [@aziz2017justified, §5].

### What the proof uses {#sec-al-used}

- **$W$ has the highest score among all committees.** The contradiction in step three rests on it. The sequential version, seq-PAV, adds one candidate at a time, each time the one that raises the score most. It does not satisfy extended justified representation [@lackner2023multi, §4.2]. Phragmén's sequential rule, which also chooses one at a time, does not satisfy it either (@tbl-al-axioms).
- **The weights are $1, 1/2, 1/3, \ldots$.** Step one needs adding $c'$ to give each member of $G$ at least $1/\ell$ more, and step two needs each voter's increases to add up to exactly 1. Aziz et al. prove that no other weights will do: keep the first at 1 and replace the rest by other numbers, and the rule does not satisfy extended justified representation [@aziz2017justified, §5].
- **The group has at least $\ell n/k$ voters.** Step one uses this to obtain $n/k$. The threshold cannot be lowered to $n/(k+1)$: take $k+1$ groups of $n/(k+1)$ voters each, every group approving only a single candidate, a different one for each group. With $k$ seats, some group always goes unrepresented (the book's inference).
- **The group approves $\ell$ candidates in common.** Step one needs a $c'$ that everyone in the group approves. Without this condition, the requirement cannot be met. Let $k \ge 2$, and let $n = 2k$ voters each approve a different candidate. Any committee represents at most $k$ of them, and the other $k$ form a group of at least $n/k = 2$ voters that gets nothing (the book's inference).

The proof does not use how ties are broken, so the theorem holds for every committee with the highest score. Nor does it say how to find such a committee: finding a PAV committee is NP-hard [@lackner2023multi, Table 3.1]. The Method of Equal Shares (@sec-al-pb), which also satisfies extended justified representation, can be computed in polynomial time [@lackner2023multi, §4.2].

::: {.table #tbl-al-axioms title="Four rules and two axioms"}
| Rule | Justified representation | Extended justified representation | Basis |
|---|---|---|---|
| AV | Not satisfied for $k \ge 3$ | Not satisfied | [@aziz2017justified, Theorem 3] |
| PAV | Satisfied | Satisfied | @thm-al-pav-ejr |
| Phragmén's sequential rule | Satisfied | Not satisfied | [@lackner2023multi, Table 4.1] |
| Method of Equal Shares (@sec-al-pb) | Satisfied | Satisfied | [@lackner2023multi, Table 4.1] |
:::

The first row of @tbl-al-axioms comes from Aziz et al. For $k = 2$, AV satisfies justified representation as long as ties are always broken in favor of committees that provide it; for $k \ge 3$ it does not [@aziz2017justified, §4]. The last two rows rest on the summary table in Lackner and Skowron's book. They point out that, among the rules introduced in Chapter 2 of that book, only PAV and the Method of Equal Shares satisfy extended justified representation [@lackner2023multi, §4.2]. Phragmén's sequential rule does not satisfy extended justified representation, but it is committee monotone: when the committee grows by one seat, all the previous members stay [@lackner2023multi, §3.3]. @sec-al-limits makes use of this.

These proportional rules can all be manipulated. Lackner and Skowron point out that this is no coincidence, and present an impossibility theorem [@lackner2023multi, §4.6]. Let $k \ge 3$, let the number of voters be divisible by $k$, and let there be at least $k+1$ candidates. Then no rule that always gives a unique outcome satisfies three very weak requirements together [@lackner2023multi, §4.6]. The first is proportionality. When the ballots fall into disjoint camps, as with party lists, a candidate must be elected if at least $n/k$ voters approve that candidate and no other. The second is efficiency: a candidate whom no one approves must not be elected, unless fewer than $k$ candidates have any approvals. The third is a very weak form of strategy-proofness: no voter can, by misreporting their ballot, keep the approved winners they had and gain at least one more [@lackner2023multi, §3.6]. For manipulation and strategy-proofness in general, see @sec-mn-gs.

::: {.keyidea}
Justified representation does not require everyone to have a representative. It requires only that a group large enough for one seat, whose members approve some candidate in common, not be left entirely without one.
:::

## Apportionment and the Alabama paradox {#sec-al-apportionment}

The $h$ seats of a legislature are divided among $r$ states by population. State $i$ has population $P_i$, the total population is $P$, and the state's proportional share $Q_i = h P_i / P$ is called its quota [@balinski1980theory, §1]. Quotas are almost never integers, and seats must be. How should they be rounded? This is a special case of @sec-al-model: each voter approves only the candidates of their own state, and the size of the committee is $h$.

Balinski and Young pose this question with an example of six states and 36 seats [@balinski1980theory, §1]. @tbl-al-states lists the population and quota of each state.

::: {.table #tbl-al-states title="Balinski and Young's six-state example: the quotas at 36 seats and the results of three methods. The quotas are computed by the book from the populations to three decimal places; the paper prints the quota of state 4 as 5.261, and from the population it is 5.260. The results of the three methods are the book's calculation."}
| State | Population | Quota | Hamilton | Jefferson | Webster |
|---|---|---|---|---|---|
| 1 | 27,744 | 9.988 | 10 | 11 | 10 |
| 2 | 25,178 | 9.064 | 9 | 9 | 9 |
| 3 | 19,951 | 7.182 | 7 | 7 | 8 |
| 4 | 14,610 | 5.260 | 5 | 5 | 5 |
| 5 | 9,225 | 3.321 | 4 | 3 | 3 |
| 6 | 3,292 | 1.185 | 1 | 1 | 1 |
| Total | 100,000 | 36 | 36 | 36 | 36 |
:::

Two kinds of method give these three columns.

::: {.algorithm #alg-al-apportion title="The largest remainder method and divisor methods"}
**Largest remainder method** (also called Hamilton's method):

1. Each state first receives its quota rounded down, $\lfloor Q_i \rfloor$ seats.
2. The remaining seats go in decreasing order of the remainders $Q_i - \lfloor Q_i \rfloor$, at most one more to each state.

**Divisor method**: take an increasing function $d(a)$ with $a \le d(a) \le a + 1$.

1. At the start, each state has $a_i = 0$ seats.
2. Give the next seat to the state with the largest $P_i / d(a_i)$, and add one to its $a_i$; in a tie, take one by an order agreed in advance.
3. Stop when all $h$ seats have been given.

Jefferson's method takes $d(a) = a + 1$, and Webster's method takes $d(a) = a + 1/2$. When $d(0) = 0$, the quotient $P_i / d(0)$ counts as infinite, so every state first receives one seat.
:::

The largest remainder method is written as in Lackner and Skowron's book. They also give the other names. In Europe, Jefferson's method is called the D'Hondt method and Webster's method the Sainte-Laguë method; the largest remainder method is also called Hamilton's method [@lackner2023multi, §4.1]. Divisor methods get their name from an equivalent procedure: divide every state's population by the same divisor, and round the quotients. Balinski and Young use $d(a)$ to describe where rounding switches: when a quotient lies between $a$ and $a+1$, it is rounded up once it exceeds $d(a)$. Among the five traditional divisor methods they list, Adams takes $d(a) = a$, Dean and Hill take two other means, and Jefferson and Webster are as above [@balinski1980theory, §3]. Giving seats one at a time is how a divisor method is computed, and Lackner and Skowron define the D'Hondt and Sainte-Laguë methods this way [@lackner2023multi, §4.1].

In the example, the quotas rounded down add up to 34 seats. The remaining two go to the states with the largest remainders, state 1 (0.988) and state 5 (0.321); this is the Hamilton column. Jefferson's method gives the 36th seat to state 1, and Webster's method gives it to state 3. Balinski and Young point out that the five traditional divisor methods give five different results on this example [@balinski1980theory, §3], and the book's program has checked this.

In the Jefferson column, state 1 has a quota of 9.988 but receives 11 seats. An apportionment is said to be within the quota if every state's seats lie between $\lfloor Q_i \rfloor$ and $\lceil Q_i \rceil$ [@balinski1980theory, §6]. By construction, the largest remainder method is always within the quota. Jefferson's method never puts a state below $\lfloor Q_i \rfloor$ [@lackner2023multi, §4.1], but it can exceed $\lceil Q_i \rceil$, as it does in this example.

**The Alabama paradox.** The largest remainder method has another defect. When the house size grows from 37 to 38 seats, state 5 goes from 4 seats to 3 (the book's calculation, @fig-al-apportion). At 37 seats, the quotas rounded down add up to 35. The remaining two seats go to the states with the largest remainders, state 5 (0.413) and state 4 (0.406). At 38 seats, rounding down still gives 35, and three seats remain. Every state's quota grows by $P_i/P$, and large states gain more. The remainder of state 3 rises from 0.382 to 0.581, and that of state 2 from 0.316 to 0.568. The remainder of state 5 rises only from 0.413 to 0.506, which puts it fifth, outside the three seats. The house has one more seat, and state 5 has one fewer. In @fig-al-apportion, move the house size from 37 to 38, and the dot of state 5 moves one step to the left and is marked with a magenta ring.

Janson and Linusson tell how the name arose. Hamilton proposed the largest remainder method in 1792 for the first apportionment of the United States; Congress approved it, and President Washington vetoed it. Vinton proposed it again in 1850, when it became law, and it was used for the rest of the 19th century, with some adjustments. The paradox was discovered in 1881. With the population figures of the 1880 census, a house of 299 seats would give Alabama 8 seats, and a house of 300 only 7 [@janson2012probability, §1]. They also explain the general mechanism. When the house size grows from $h$ to $h+1$, the remainder of a small state grows more slowly than that of a large one. It can therefore be overtaken by the remainders of at least two larger states and lose the seat it had won by its remainder [@janson2012probability, §1]. In the example, four states overtake state 5. They also prove a result for certain assumptions, as the number of seats tends to infinity. The expected number of states that suffer this paradox when one seat is added is then less than $1/e$, about 0.37 [@janson2012probability, §2]. If the states' shares of the population are random and uniformly distributed, this expectation tends to a constant as the number of states tends to infinity. Their numerical calculation gives about 0.123 [@janson2012probability, §3].

A divisor method gives seats one at a time, and adding a seat does not change the other states' seats, so the Alabama paradox cannot occur. Balinski and Young ask for more: they compare any two problems, which may differ in house size and in the number of states. Suppose the population of state $i$ does not decrease relative to that of state $i'$. A method is said to be population monotone if it then never happens that state $i$ loses seats while state $i'$ gains seats (ties aside) [@balinski1980theory, §4]. They prove that the population monotone methods are exactly the divisor methods, and that every population monotone method avoids the Alabama paradox [@balinski1980theory, §4]. The largest remainder method is not population monotone; Jefferson's method and Webster's method are [@lackner2023multi, §4.1]. Since the largest remainder method is always within the quota and divisor methods are population monotone, is there a method that has both? The theorem below answers this question. It uses only a weaker form of population monotonicity: the number of states and the house size are both fixed, and only problems with different populations are compared [@balinski1980theory, §4, §6].

::: {.theorem #thm-al-quota title="Balinski and Young's impossibility theorem"}
Let the number of states be $r \ge 4$ and the house size $h \ge r + 3$. Consider the methods that meet Balinski and Young's basic requirements: scaling all populations by the same factor does not change the result, the result does not depend on how the states are numbered, when seats can be divided in exact proportion as integers that division is the only result, and one further technical condition. Among them, no method defined for such $r$ and $h$ is both population monotone and within the quota for every set of populations [@balinski1980theory, §2, §6].
:::

The proof in the paper constructs two sets of populations that set the quotas against population monotonicity. Each set adds up to the house size, so each state's quota is its population; the populations contain a very small positive number $\varepsilon$. In both sets, state 5 and every later state have the same populations, all positive integers, adding up to $h - 7$. Their quotas give them exactly that many seats, which leaves 7 seats for the first four states. In the first set, the quotas give state 1 at least 5 seats, so states 2, 3, and 4 together receive at most 2. State 4, the smallest of the three, receives 0. In the second set, the quotas give state 1 at most 4 seats and state 2 at most 2, so states 3 and 4 together receive at least 1 seat. State 4 has a larger population than state 3 and receives at least 1. In each set, this last step compares states within the same set of populations. It uses population monotonicity and the fact that the result does not depend on how the states are numbered. From the first set to the second, state 4 gains and state 1 loses, so by population monotonicity the population of state 4 must have increased relative to state 1. Yet when $\varepsilon$ is small enough, it has in fact decreased relative to state 1 [@balinski1980theory, §6]. From this they draw a corollary: no divisor method is within the quota for every problem [@balinski1980theory, §6]. Either side of the quota alone can be guaranteed. Jefferson's method is the only population monotone method that never falls below the quota rounded down. Adams's method is the only one that never exceeds the quota rounded up [@balinski1980theory, §6]. With only three states, Webster's method is always within the quota, and it is the only divisor method that does so [@balinski1980theory, §6].

This theorem does not concern the Alabama paradox. Avoiding this paradox is called being house monotone, and it is weaker than being population monotone [@balinski1980theory, §7]. Balinski and Young go on to ask whether some method is both within the quota and house monotone, and the answer is yes [@balinski1980theory, §7]. The simplest is the quota method, which also gives seats one at a time. Each seat is chosen only among the states that, after receiving it, would not have more seats than their quota rounded up at the new house size. Among them, the state with the largest $P_i/(a_i+1)$ receives the seat. They prove that the results obtained this way are house monotone and always within the quota [@balinski1980theory, §7]. So among the three requirements, being within the quota can be combined with being house monotone, but not with being population monotone (with at least four states and enough seats).

When the ballots are like party lists, so that each voter approves exactly the candidates of one party, the two proportional rules of @sec-al-committee become apportionment methods. Lackner and Skowron present a result of Brill et al.: if each party has at least $k$ candidates, PAV and Phragmén's sequential rule both give the result of Jefferson's method [@lackner2023multi, §4.1].

```{figure}
//| figure: al-apportion
//| label: fig-al-apportion
//| fig-cap: "Three apportionment methods on the six-state example (the book's calculation). The populations are taken from Balinski and Young's example [@balinski1980theory, §1], and the default is the 36 seats of @tbl-al-states. Each row is a state; a thin line marks the quota, and a pale box runs from the quota rounded down to the quota rounded up. A circle, a square, and a triangle mark the seats given by the largest remainder method, Jefferson's method, and Webster's method, whose numbers also appear in the three columns on the right. Drag the slider to change the house size: a state with one seat fewer than at the previous house size is marked with a magenta ring and a downward arrow, and seats outside the quota are drawn hollow. Press \"Next paradox\" to jump to the next house size at which the largest remainder method shows the Alabama paradox: from 36 seats, one press gives 38; with these populations, the first instance occurs when the house grows from 12 seats to 13."
```

::: {.case title="Moot's review slots allocated by subsystem"}
Suppose Moot allocates review slots each week according to how many pull requests are waiting in each subsystem. The numbers for its six subsystems happen to be proportional to the populations in @tbl-al-states (a setting constructed for teaching). Suppose that in one week only 37 can be reviewed (fewer than usual, so that the numbers of @tbl-al-states apply). The next week one maintainer has a little more time, and the slots become 38. Under the largest remainder method, the slots of subsystem 5 drop from 4 to 3: the extra time costs it a review. Under Webster's method, it has 3 in both weeks; when the total grows, no subsystem's slots decrease (the discussion before @thm-al-quota). The price is that, for some distributions of pull requests, a subsystem's slots fall outside its quota rounded down and up. By Balinski and Young's theorem, every population monotone method carries this risk. If each time this happens the slots are pulled back within the quota by hand, the method in use is no longer population monotone. When a subsystem's pull requests grow relative to the others, its slots may decrease (the book's inference).
:::

## Participatory budgeting {#sec-al-pb}

When projects have different costs, "each $n/k$ voters deserve a seat" has to become "each voter deserves $L/n$ of the budget". How can a rule achieve this?

Participatory budgeting lets residents decide directly how part of a public budget is spent. According to the survey by Aziz and Shah, it began as a radical democratic project in Porto Alegre, Brazil, and has since been implemented by over 1,500 municipalities [@aziz2021participatory, §1]. Votes are often counted by the greedy rule. It considers the projects one at a time in decreasing order of approvals, funds a project if it fits in the budget, and skips it if it does not [@aziz2021participatory, §3]. Rey, Schmidt, and Maly point out that this is the rule most widely used in practice [@rey2023computational, §4.1.2.2]. Peters et al. argue that it gives too much power to pluralities. A cohesive group can dictate the entire outcome even if it is itself a minority, as long as it is larger than the other groups. They say this effect might be called the tyranny of the largest minority [@peters2021proportional, §1].

The week at Moot at the start of @sec-al-model is such an instance. @tbl-al-pb gives the reviews the five batches need and the ten ballots.

::: {.table #tbl-al-pb title="Forty review slots in a week at Moot (numbers constructed for teaching)"}
| Batch | Reviews needed | Approvals |
|---|---|---|
| A | 16 | 7 |
| B | 13 | 6 |
| C | 9 | 5 |
| D | 8 | 3 |
| E | 4 | 2 |

Ballots: 5 people approve A, B, and C; 1 approves A and B; 1 approves A; 2 approve D and E; 1 approves D.
:::

The greedy rule funds A, B, and C in turn, using 38 slots; 2 remain, and neither D nor E fits. The three people who approve D or E make up three tenths of the total, and they get not a single slot (the book's calculation).

PAV cannot be extended directly to the case of different costs. Peters et al. construct two cities: the residents, the ballots, and the feasible sets of projects are the same, only the costs differ, and yet the proportional outcomes differ. A rule that looks only at the ballots and the feasible sets, as PAV does, can only give the same outcome in both cities. They prove that no rule satisfies proportionality if it depends only on the voters' satisfaction and on which sets of projects fit in the budget [@peters2021proportional, §1]. The rule they designed for participatory budgeting is called the Method of Equal Shares [@peters2021proportional, §3]. Below is its form on approval ballots, where each funded project a voter approves brings that voter 1 unit of satisfaction.

::: {.algorithm #alg-al-mes title="Method of Equal Shares (approval ballots)"}
1. Each voter starts with a budget of $L/n$.
2. For each project $c$ not yet funded, find the smallest $\rho$ at which its approvers can just pay for it: every voter who approves $c$ pays $\rho$, those with less than $\rho$ left pay all they have left, and the payments add up to exactly $\mathrm{cost}(c)$. When the money the approvers have left adds up to less than $\mathrm{cost}(c)$, $c$ is not affordable.
3. Fund the project with the smallest $\rho$, and have its approvers pay as in step 2; in a tie, take one by an order agreed in advance.
4. While some project is still affordable, return to step 2; otherwise stop.
:::

This is the special case of the definition of Peters et al. for approval ballots. As they put it, the cost of a project is spread among its approvers as equally as possible, each paying at most $\rho$. Those without enough money pay all they have left; hence the name [@peters2021proportional, §3]. So $\rho$ is the most any approver has to pay. A small $\rho$ means many approvers, a low cost, or approvers with much money left.

::: {.example .trace #ex-al-mes title="The Method of Equal Shares on @tbl-al-pb (the book's calculation)"}
The last five columns give the money each group of voters has left after the round. A column's name gives the projects the group approves and its size, so ABC×5 means the five voters who approve A, B, and C. "What happens" gives the smallest $\rho$ of the round and the second smallest.

| Round | What happens | ABC×5 | AB×1 | A×1 | DE×2 | D×1 |
|---|---|---|---|---|---|---|
| 0 | Start, each has $40/10 = 4$ | 4 | 4 | 4 | 4 | 4 |
| 1 | $\rho(\text{C}) = 9/5$ is smallest, next is $\rho(\text{E}) = 2$; C funded | 11/5 | 4 | 4 | 4 | 4 |
| 2 | $\rho(\text{E}) = 2$ is smallest, next is $\rho(\text{B}) = 13/6$; E funded | 11/5 | 4 | 4 | 2 | 4 |
| 3 | $\rho(\text{B}) = 13/6$ is smallest, next is $\rho(\text{A}) = 5/2$; B funded | 1/30 | 11/6 | 4 | 2 | 4 |
| 4 | Only D is affordable, $\rho(\text{D}) = 4$; D funded | 1/30 | 11/6 | 4 | 0 | 0 |
| 5 | The approvers of A have only 6 left in all, short of 16; stop | 1/30 | 11/6 | 4 | 0 | 0 |

In round 1 everyone has 4, so $\rho$ is the cost divided by the number of approvers, and C has the smallest. In round 2, E is funded. To fund A instead, five of its seven approvers, who have only $11/5 = 2.2$ left, less than $\rho = 5/2$, would pay all of it. The other two would pay 2.5 each, for $5 \times 2.2 + 2 \times 2.5 = 16$ in all. This $\rho$ is larger than the 2 of E. In round 3, B is funded, and its six approvers pay $13/6$ each. In round 4, the approvers of A have only $5 \times 1/30 + 11/6 + 4 = 6$ left in all, short of 16. Of the approvers of D, two have 2 left each and one has 4; at $\rho = 4$ they pay all they have, 8 in all. The outcome is C, E, B, D, using 34 slots with 6 left over, and there is no tie in any round.
:::

The three voters who approve D or E deserve $3/10 \times 40 = 12$ slots, and the Method of Equal Shares gives them D and E, exactly 12 together. The other seven deserve 28 and receive B and C, 22 in all, and the remaining 6 are not enough to review A, which they want most. The greedy rule gives all 38 slots to these seven.

Peters et al. give a form of extended justified representation for approval ballots.

::: {.definition #def-al-ejr-pb title="Extended justified representation for participatory budgeting (approval ballots)"}
A group of voters $G$ is said to be cohesive for a set of projects $T$ if $|G|/n \ge \mathrm{cost}(T)/L$ and every member of $G$ approves every project in $T$, where $\mathrm{cost}(T)$ is the total cost of $T$. A rule satisfies extended justified representation if, for every $T$ and every $G$ cohesive for $T$, some member of $G$ always approves at least $|T|$ funded projects [@peters2021proportional, §3.1].
:::

When every cost is 1 and $L = k$, this is @def-al-ejr. Peters et al. prove that, on approval ballots, the Method of Equal Shares satisfies this condition [@peters2021proportional, §1]. The intuitive reason they give is this. Each group is given its share of the budget from the start. By the design of the rule, this money is spent on projects that provide good value for money. A group can end up underrepresented only if its money is not spent enough, and they prove that this does not happen to a cohesive group [@peters2021proportional, §1]. The greedy rule violates the condition in the example. The three people who approve D make up three tenths, and the cost of D is one fifth of the budget. With $T = \{\text{D}\}$ these three are cohesive for $T$, yet none of them has an approved funded project (the book's calculation).

The price of the Method of Equal Shares is that it may not spend the whole budget. In the example, 6 slots remain, while A, the only project not funded, needs 16, and it does not fit on top of the outcome either (the book's calculation). In Peters et al.'s own example, only 49 of a budget of 100 is spent [@peters2021proportional, §3]. They discuss several methods of completion. One of them raises a hypothetical budget step by step, recomputing from scratch each time. It stops when no further project fits, or when one more step would make the outcome exceed the real budget [@peters2021proportional, §3.4]. Rey, Schmidt, and Maly point out that in practice the Method of Equal Shares almost always has to be paired with a method of completion [@rey2023computational, §4.4].

On actual budget votes, Peters et al. summarize in their conclusion an experiment with voting data from several Polish cities. These cities divide the budget among districts, and each district votes separately. They compared the rules actually used with the Method of Equal Shares applied across the whole city. The Method of Equal Shares always spread the voters' satisfaction more evenly, and in most cases also gave a higher total satisfaction [@peters2021proportional, §6]. The extended version this chapter relies on only summarizes this experiment in its conclusion, without giving its design or data.

::: {.case title="A week of review slots at Moot: the greedy rule and the Method of Equal Shares"}
Suppose Moot allocates a week's reviews by the ballots of @tbl-al-pb. Under the greedy rule, the three contributors who maintain the client libraries get no reviews this week. As long as the pattern of ballots stays the same, the same holds the next week and the week after. With the Method of Equal Shares instead, they get 12 slots a week, exactly three tenths. The completion method discussed by Peters et al. does not change the outcome here. As the hypothetical budget is raised, the outcome is still C, E, B, D at 54. A comes in only at 55, when the total of 50 already exceeds the real 40 (the book's calculation). The 6 remaining slots do not carry over to the next week by themselves; once the review time has passed, it is gone. Peters et al. also say that when the budget is time, one might prefer an exhaustive rule, one that keeps spending until no further project fits [@peters2021proportional, §3.4]. Here the outcome already meets this: A needs 16 slots, and only 6 remain. There is one more thing the rule does not check for the maintainers. The most popular batch, A, is not chosen, while the pull requests in B may build on the refactoring in A. This question is left to @sec-al-limits.
:::

## Who votes: delegation and sortition {#sec-al-who}

The earlier sections all assume that the set of voters is given, with one vote each. Two designs change this: delegation lets a person hand their vote to someone else, and sortition lets only a small, randomly chosen group deliberate and decide. Under what conditions does each have guarantees?

**Liquid democracy.** Liquid democracy lets each voter vote themselves or delegate their vote to someone they trust, and the delegate can delegate it further. Kahng, Mackenzie, and Procaccia study it in the framework of @sec-jury [@kahng2021liquid, §3]. One of two alternatives is correct, and voter $i$ votes correctly with probability $p_i$. The voters sit in a social network and know only their neighbors. Voter $i$ approves of a neighbor $j$ if $j$ votes correctly with a probability higher than that of $i$ by more than a fixed margin. A delegation mechanism decides, for each person, which approved neighbor to delegate to, or whether to vote directly. The person at the end of a delegation chain votes on behalf of everyone in the chain. That vote counts once for each person represented, and the majority decides. They compare the probability of a correct decision under two practices: voting after delegation, and everyone voting directly. They require two properties. The first is called positive gain. There is a fixed positive number such that, once there are enough people, some network always lets delegation come out ahead by at least that much. The second is called do no harm. Take any small positive number: once there are enough people, delegation on every network falls short of direct voting by no more than that number [@kahng2021liquid, §3.3].

They first give a star network: the center votes correctly with probability 4/5, everyone else with probability 2/3, and all of them approve of the center. When everyone votes directly, the more people there are, the closer the probability that the majority is correct comes to 1; this is the jury theorem. When everyone delegates to the center, the decision depends on the center alone. The probability of being correct stays at 4/5, and the difference tends to $-1/5$ [@kahng2021liquid, §4]. They then consider local mechanisms. Each person decides whether to delegate, and to whom, only from what is around them. This consists of the neighbors they know, which of these they approve of, and an arbitrary ordering of the approved ones [@kahng2021liquid, §3.2]. They prove that no local mechanism satisfies both positive gain and do no harm [@kahng2021liquid, §4]. On the other hand, suppose each person's probability of voting correctly lies in $[\beta, 1-\beta]$, with $0 < \beta < 1/2$, and the margin needed for approval is less than $1 - 2\beta$. The mechanism they design caps how many votes each person can represent. The cap grows with the number of people, but more slowly than $\sqrt{\log n}$. This mechanism satisfies both properties [@kahng2021liquid, §5]. It is not local: a central algorithm looks at the whole network and repeatedly picks the voter approved of by the most others. Those who approve of that voter delegate to them, until the cap is reached. Delegation takes only one hop [@kahng2021liquid, §1.1, §5]. Both conclusions are theorems within this model. Their own explanation is that delegation can concentrate votes in a few hands, and the errors of those few are enough to sway the outcome [@kahng2021liquid, §5]. The jury theorem relies on many independent judgments; when votes are concentrated in a few hands, the benefit of numbers is lost (the book's inference).

**Sortition.** A citizens' assembly chooses a small panel at random from the whole population to deliberate. Flanigan et al. describe the usual two steps. First, invitations go out to thousands of randomly chosen people, and those willing to take part form a pool. Then some fixed procedure, which they call a selection algorithm, randomly chooses a panel of the required size from the pool [@flanigan2021fair, p. 548]. The panel must satisfy quotas, which here are limits on how many members have a given feature, for example between 19 and 21 women on a panel of 40. Those willing to take part are often far from representative of the population [@flanigan2021fair, p. 548]. The quotas usually make it impossible for everyone to be chosen with equal probability. They set the goal of maximal fairness: subject to the quotas, make the probabilities with which the members of the pool are chosen as equal as possible [@flanigan2021fair, p. 549]. The algorithm they deployed, LEXIMIN, first makes the lowest probability of being chosen as large as possible. On that basis, it makes the second lowest as large as possible, and so on [@flanigan2021fair, p. 550]. What it finds is the fairest distribution over outputs, so among the selection algorithms that satisfy the quotas, none gives a higher lowest probability of being chosen [@flanigan2021fair, p. 549].

They compare it with LEGACY, the algorithm widely used before, on data from ten citizens' assemblies run by six organizations. LEXIMIN is fairer on all instances, and markedly so on nine of the ten [@flanigan2021fair, p. 551]. Take, for example, an instance with a pool of 1,727 people and a panel of 110. If everyone had an equal chance, each would be chosen with probability 110/1,727, about 6.4% [@flanigan2021fair, p. 550, Table 1]. On this instance, the lowest probability of being chosen under LEGACY is at most 0.03%, an upper bound estimated by sampling; LEXIMIN gives an exact value of 2.6% [@flanigan2021fair, p. 550, Table 1]. As of June 2021, the Sortition Foundation in the United Kingdom alone had used LEXIMIN to select more than 40 panels [@flanigan2021fair, p. 550]. Fairness here means fairness among the volunteers in the pool; who is willing to enter the pool is not decided by the selection algorithm.

## Limits: order and dependencies {#sec-al-limits}

This chapter's model answers how much each item gets. Priorities can be modeled as such an allocation, but they are not only an allocation: they also have an order and dependencies.

**Order.** On @tbl-al-pb, the Method of Equal Shares funds C, E, B, and D, 34 reviews in all. The model sees only this set, not which review comes before which. Suppose one schedule reviews B and C from Monday to Wednesday, and D and E on Thursday and Friday; another does the reverse and reviews D and E first. Both schedules give each batch the same number of reviews, and the seven and the three receive the same shares; in the allocation model they are the same outcome. Yet suppose eight reviews are lost in the last two days of the week. The first schedule then fails the batches the three approve, and the second fails the batches the seven approve. The batch merged first also forces the batch merged later to adapt to it. The whole difference between the two schedules lies in the order, which the model cannot see.

Some rules come with an order. Lackner and Skowron point out that a committee monotone rule in effect ranks the candidates. It says whom to choose if there is only one position, whom to add if there is a second, and so on [@lackner2023multi, §3.3]. Phragmén's sequential rule is such a rule; in @ex-al-phragmen it chooses A, B, F, C in turn. Working in this order, wherever the slots run out, what has been done is the committee the rule gives for that size. The rule satisfies justified representation for every $k$, so every prefix does too (the book's inference). PAV and the Method of Equal Shares are not committee monotone [@lackner2023multi, Table 3.1]. PAV gives only a set. The Method of Equal Shares funds projects one at a time in @ex-al-mes, but that sequence cannot be used as a ranking. On the ballots of @tbl-al-pb, it funds C, E, A with 37 slots and C, E, B, D with 40. With three more slots, A loses out (the book's calculation). Read together with @tbl-al-axioms: Phragmén's sequential rule is committee monotone but does not satisfy extended justified representation, and PAV and the Method of Equal Shares are the opposite. In their book of 2023, Lackner and Skowron say that committee monotone rules are typically less proportional, though a formal proof of this is missing [@lackner2023multi, §3.3]. Even with a ranking, it is only the rule's order of picking; deadlines and urgency play no part in it, and the ballots carry no such information.

**Dependencies.** The model assumes that the value of each candidate does not depend on whether other candidates are chosen. Rey, Schmidt, and Maly also say that almost all work assumes projects to be independent of one another. Models that consider dependencies and interactions between projects are extensions of the standard model [@rey2023computational, §8.2]. Suppose that in @tbl-al-pb the pull requests in B build on the refactoring in A. The Method of Equal Shares funds B but not A, so the 13 slots spent reviewing B may be wasted: after A is merged, B has to be rewritten. An approval ballot cannot express "B is worth something only if A is done". @sec-agenda discusses order from another side: an organization does not give each goal some amount of attention, but decides which one to look at first.

**Repeated allocation.** Moot reallocates once a week. The batches funded one week bring follow-up pull requests, approved by the same group of people. When resources are reallocated repeatedly by the same rule, whether the proposals that get resources first stay ahead for good is a question this chapter's model cannot answer. The survey by Rey, Schmidt, and Maly presents work that links budget votes over several years to study fairness. As they summarize it, the results of this work suggest that fairness guarantees over time are hard to provide [@rey2023computational, §8.1.3]. Lock-in in repeated choices is left to @sec-revisable.

## Further reading {#sec-al-reading .unnumbered}

- @lackner2023multi is a short open-access book that gives a systematic introduction to committee rules on approval ballots, proportionality axioms, and the relations among them. Its chapters on rules and on proportionality are the main basis of @sec-al-committee and @sec-al-jr.
- @aziz2017justified introduces justified representation and extended justified representation, checks common rules one by one, and includes the original proof that PAV satisfies extended justified representation.
- @balinski1980theory is Balinski and Young's working paper, freely available, on the trade-offs among divisor methods, population monotonicity, and the quota, including @thm-al-quota and its proof.
- @peters2021proportional introduces the Method of Equal Shares, gives step-by-step examples, and discusses methods of completion for when the budget is not spent.
- @rey2023computational is a survey of participatory budgeting, covering ballot formats, rules, fairness axioms, and extensions of the standard model, among them dependencies between projects and budget votes over several years.
- @flanigan2021fair gives a selection algorithm for citizens' assemblies and compares it with the earlier algorithm on ten real pools of volunteers.

## Exercises {#sec-al-exercises .unnumbered}

::: {.exercise #exr-al-de title="One voter changes their ballot"}
In @tbl-al-ballots, the voter who approves D and E changes to approving only E, and the other ballots stay the same. What does PAV choose now? Compare the scores of A, B, C, F and A, B, D, F, and explain what D's win depended on before. Does the result of Phragmén's sequential rule change?

::: solution
The score of A, B, C, F is unchanged, still $49/3 \approx 16.33$: that voter contributed nothing to it before. A, B, D, F loses that voter's 1 point and falls from $33/2$ to $31/2 = 15.5$. PAV now chooses A, B, C, F, with no tie. With A, B, and F chosen, adding C still raises the score by $4 \times 1/3 + 1/2 = 11/6$, while adding D now raises it by only $3 \times 1/3 = 1$. The extra 1 point that D had before came entirely from this voter, who had previously gained nothing. The result of Phragmén's sequential rule is unchanged, still A, B, C, F: in round 3, $t(\text{D}) = (1 + 3 \cdot 15/56)/3 = 101/168$, larger than before. Under AV, D and F now have 3 approvals each and tie for fourth.
:::
:::

::: {.exercise #exr-al-three title="The Alabama paradox with three states"}
Janson and Linusson illustrate this paradox with three states whose populations are 53, 33, and 14 [@janson2012probability, §1]. Apportion 10 seats and 11 seats with the largest remainder method, Jefferson's method, and Webster's method. Which method makes some state lose a seat when the house grows?

::: solution
At 10 seats the quotas are 5.30, 3.30, and 1.40, and rounding down gives 9 seats in all. The remaining one goes to state 3, which has the largest remainder, so the largest remainder method gives 5, 3, 2. At 11 seats the quotas are 5.83, 3.63, and 1.54, and rounding down still gives 9 seats. The remaining two go to states 1 and 2, with remainders 0.83 and 0.63, for a result of 6, 4, 1: state 3 has lost a seat. Jefferson's method and Webster's method both give 6, 3, 1 at 10 seats and 6, 4, 1 at 11 seats. The 11th seat goes to state 2, and no state loses a seat. At 10 seats, state 1 receives 6 seats, exactly its quota of 5.30 rounded up, and all three states are within the quota.
:::
:::

::: {.exercise #exr-al-witness title="Evidence that the greedy rule violates extended justified representation"}
On @tbl-al-pb, the greedy rule funds A, B, and C. Find every set of projects $T$ on which it violates @def-al-ejr-pb, and explain why $T = \{\text{D}, \text{E}\}$ does not work.

::: solution
Start with $T = \{\text{D}\}$. The three who approve D make up $3/10$, and D costs $8/40 = 1/5$ of the budget. So these three are cohesive for $T$, and none of them has an approved funded project. Next, $T = \{\text{E}\}$. The two who approve E make up $2/10$, and E is $4/40 = 1/10$ of the budget; they too are cohesive and get nothing. As for $T = \{\text{D}, \text{E}\}$, only two people approve both D and E, and they make up $2/10$. D and E together are $12/40 = 3/10$ of the budget, so these two are not cohesive, and $T$ is no violation. No set that contains A, B, or C works. The greedy rule funds these three. So anyone who approves every project in a $T$ made of them approves at least $|T|$ funded projects. And a set that contains one of the three together with D or E is approved in full by no one. So there are only two, $\{\text{D}\}$ and $\{\text{E}\}$.
:::
:::
