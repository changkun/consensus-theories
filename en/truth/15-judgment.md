---
status: done
synopsis: "Voting on related questions one by one can make a group contradict itself when no member does. Majority rule is not alone in this, List and Pettit prove. Suppose the questions include two conditions and whether both hold. Every rule that treats people alike and votes on each question by one standard sometimes contradicts itself or leaves a question open."
brief:
  question:
    - "No member contradicts themselves, yet taking the majority on each question can make the group contradict itself. Why, and is there a rule that avoids this?"
  ideas:
    - "Three judges each make sense, yet the majority on each question yields a contradiction. Voting on the two conditions and voting on the verdict give opposite results (@sec-ja-paradox)."
    - "Two majorities always share a member, but three may share none. So three judgments that clash only when taken together can each win a majority (@sec-ja-framework)."
    - "Every way out has a price. A conclusion derived from the conditions may be one most members oppose; voting only on the conclusion leaves the group with no view on the reasons (@sec-ja-escape)."
    - "A group that stays consistent with its own past judgments may reach one that every member opposes. Pettit argues from this that a group can count as a subject (@sec-ja-agency)."
  evidence:
    - "**Theorem:** Suppose the questions include two conditions and whether both hold. No rule that treats everyone alike and votes on each question by the same standard always gives complete answers without contradiction (@sec-ja-impossibility)."
    - "**Theorem:** Dietrich and List: when the propositions are linked closely enough, only a dictatorship satisfies four similar conditions. Arrow's theorem without ties follows (@sec-ja-arrow)."
    - "**Counterexample:** Choosing the set of judgments closest to everyone's does not always give a single answer: in the example of the three judges, three sets tie (@sec-ja-escape)."
  open:
    - "**Limit:** This chapter asks only whether the group contradicts itself; whether it is right is left open. Rules that no longer vote on each question separately can be manipulated by misreporting (@sec-ja-limits)."
sources: ["Kornhauser, Sager 1986", "Kornhauser 1992", "Kornhauser, Sager 1993", "Mongin 2012", "Pettit 2001", "List, Pettit 2002", "Dietrich, List 2007", "List, Pettit 2011", "Konieczny, Pino Pérez 2002", "Pigozzi 2006", "Pigozzi 2025", "List 2022", "Grossi, Pigozzi 2014"]
---
# Judgment aggregation: why majority opinion can contradict itself {#sec-judgment}

A team must decide whether to build a feature this quarter, and has agreed to build it only if the design is feasible and there are people to do it. Three members vote on the three questions one by one. The result can be this: a majority says the design is feasible, a majority says there are people, and yet a majority says not to build it. Nobody contradicted themselves, but the answers do not make sense together. The jury theorem (@sec-jury) deals with a single, isolated yes-or-no question. Actual decisions are often like this one and consist of several related judgments.

This chapter starts from an example of the same kind in a court, and explains why this is not just a problem of majority rule. List and Pettit consider rules that treat everyone alike and vote on each proposition (a statement that is either true or false) separately by the same standard. Suppose the propositions include two propositions and the statement that both hold. They prove that every such rule, for some pattern of views, contradicts itself or leaves a proposition without a judgment. Arrow's theorem of @sec-arrow says that with three or more alternatives, a rule for ranking them cannot meet a few seemingly reasonable requirements together unless one person is a dictator. Its form without ties also follows from a theorem in this framework. Avoiding the contradiction has a price. The chapter ends by looking at what each approach pays, and at how far a group that keeps its judgments consistent can drift from its members.

## The doctrinal paradox {#sec-ja-paradox}

A three-judge court hears a contract dispute. Under the law, the defendant is liable for breach of contract if and only if two conditions hold. The contract must be valid (written $P$), and the defendant's conduct must amount to a breach (written $Q$). The example comes from a 1993 article by Kornhauser and Sager [@kornhauser1993one], and the account below follows List and Pettit's restatement of it [@list2002aggregating, §2]. The three judges' views are shown in @tbl-ja-court.

::: {.table #tbl-ja-court title="The three judges' judgments (the judges are numbered as in Table 1 of List and Pettit's Section 3). The third column follows from the first two; in parentheses are the numbers for and against"}
|  | Valid contract $P$ | Breach $Q$ | Liable $P \wedge Q$ |
|---|---|---|---|
| Judge 1 | yes | yes | yes |
| Judge 2 | yes | no | no |
| Judge 3 | no | yes | no |
| Majority | yes (2:1) | yes (2:1) | no (1:2) |
:::

Each judge's answers follow the law: a judge who thinks both conditions hold finds the defendant liable, and otherwise does not. The court can reach its verdict in two ways. One is for each judge to reach a conclusion first and then to vote on the conclusions: only judge 1 thinks the defendant liable, so the defendant wins. The other is to vote on the two questions separately and then derive the conclusion by law: both questions are answered yes by 2:1, so the defendant is liable. This chapter calls the two ways conclusion-based and premise-based. The doctrinal paradox of the legal literature is just this: the two ways give different verdicts. What List and Pettit care about more is another layer. Taking the majority on each of the three propositions gives three judgments: the contract is valid, there was a breach, and the defendant is not liable. Each judge is consistent, but the court's judgments taken together are not [@list2002aggregating, §2].

Pettit points out that the same problem is not confined to courts, and generalizes it in three directions [@pettit2001groups, §2]. The first is social: anyone who discusses a question that they see as logically connected with other questions will meet it. The second is over time: a group judges a series of questions by majority, one after another. Sooner or later it meets a question on which its earlier judgments already dictate what it should judge (@sec-ja-agency). The third is modus tollens, reasoning from a false conclusion back to a false premise. When the majority accepts the premises and rejects the conclusion, the group can also reject a premise on the strength of the conclusion. So premise-based and conclusion-based are not the only two ways. He calls the generalized problem the discursive dilemma, for two reasons. The problem comes from the requirements of discourse as such, not just from legal doctrine. And what the group faces is a hard choice, which strictly speaking is no paradox. Either the collective judgment on each question follows the members' views, or the collective judgments are guaranteed to be rational; the two cannot always be had together.

::: {.note title="Sources and names"}
Mongin points out that logical aggregation theorists usually locate the doctrinal paradox already in Kornhauser and Sager's 1986 article, and holds that this is not the proper reference [@mongin2012doctrinal, n. 4]. The entry "Social Choice Theory" that List wrote for the *Stanford Encyclopedia of Philosophy* (List's entry below) does just that. It says that Kornhauser and Sager described this problem in 1986, and that it is now known as the doctrinal paradox [@list2022social, §5.1]. The 1986 article uses a criminal appeal to discuss the conflict between voting issue by issue and voting on the outcome. It calls the outcome of issue-by-issue voting "paradoxical" [@kornhauser1986unpacking, pp. 114–115]; @exr-ja-appeal is this example. The article's main text does not contain the phrase "doctrinal paradox" (the book's search of the full text). Mongin writes that the doctrinal paradox occurs for the first time in Kornhauser's 1992 article [@kornhauser1992modeling] and becomes central only in Kornhauser and Sager's 1993 article. He adds that the authoritative definition, that deciding case by case and deciding issue by issue give different results, first appears on p. 453 of the 1992 article [@mongin2012doctrinal, §2]. One account places the origin of the paradox in the 1986 article, the other in the 1992 article. List's entry attributes the name "discursive dilemma" to an article that Pettit published in 2001 [@pettit2001deliberative; @list2022social, §5.1].
:::

In @fig-ja-court the judges' answers can be changed. With three judges and four consistent answers each, there are 64 combinations. The two procedures give different verdicts in exactly 6 of them, namely the 6 ways of assigning the three answers of @tbl-ja-court to the three judges. These are also exactly the 6 combinations in which the majority judgments taken together are inconsistent (the book's calculation).

```{figure}
//| figure: ja-court
//| label: fig-ja-court
//| fig-cap: "The three judges of @tbl-ja-court. Clicking a \"yes\" or \"no\" in the first two columns changes it; you can also select a judge and press a button. The third column follows from the first two, cannot be clicked, and is drawn as cells without borders. Below the table are, in order, the majority on each column (for:against), whether the majority judgments taken together are consistent, and the verdicts of the premise-based and the conclusion-based procedure. When the majority judgments are inconsistent, they have a dashed frame with a cross. The verdict each procedure selects has a seal-red frame; liable is blue, and not liable is orange. Changing judge 2's answer on Q to \"yes\" makes the majority judgments consistent, and the two verdicts agree."
```

## Agendas, judgment sets, and aggregation rules {#sec-ja-framework}

The example can now be written as a general framework [@list2002aggregating, §3]. In this chapter an **agenda** is the set of propositions on which judgments are to be made. It is closed under negation: if a proposition is in the agenda, so is its negation. This is not the agenda of @sec-mn-agenda, which sets the order of votes. The court's agenda is as follows, where $\neg$ reads "not" and $\wedge$ reads "and":

$$
X = \{P, \neg P, Q, \neg Q, P \wedge Q, \neg(P \wedge Q)\} .
$$

The propositions a person accepts form that person's **judgment set** $J_i \subseteq X$. A judgment set is **complete** if it accepts at least one of each pair of propositions $\varphi$ and $\neg\varphi$. Atomic propositions are those that cannot be broken down further, such as $P$ and $Q$. A judgment set is **consistent** if some assignment of true or false to the atomic propositions makes all the accepted propositions true. From here on, a judgment set always means a complete and consistent one. The judgment sets of all individuals, one for each, together form a **profile**; an **aggregation rule** $F$ maps a profile to a collective judgment set.

On @tbl-ja-court, the set $\{P, Q, \neg(P \wedge Q)\}$ that the majority accepts is complete but inconsistent. The conclusion-based procedure accepts only $\neg(P \wedge Q)$. That is consistent, but it takes no position on $P$ or $Q$, so it is incomplete. The theorem of the next section says that, under a few seemingly reasonable requirements, completeness and consistency cannot always both be had.

List and Pettit split consistency into two conditions. The first is not accepting both a proposition and its negation. The second is being **deductively closed**, that is, accepting every proposition in the agenda that the accepted propositions entail. They point out that the two together imply consistency in the sense above [@list2002aggregating, n. 3]. Conversely, a complete and consistent judgment set must be deductively closed: if it entails $\varphi$ but does not accept $\varphi$, then by completeness it accepts $\neg\varphi$, and it is inconsistent. So for complete judgment sets the two formulations are equivalent.

**Proposition-wise majority** accepts the propositions that more than half the individuals accept. With an odd number of individuals, it accepts exactly one proposition of each pair, so its output is complete. But on @tbl-ja-court it accepts $P$, $Q$, and $\neg(P \wedge Q)$, which cannot all be true.

Why does the majority go wrong here? An inconsistent collective judgment set contains a minimal inconsistent subset: removing any one of its propositions leaves a consistent set. Suppose this subset has only two propositions, say $\{P \wedge Q, \neg P\}$. The two groups that each make up more than half must share a member. That member accepts both propositions, which contradicts the member's own consistency. Three propositions are different: every two majorities share a member, but three majorities need not. In @tbl-ja-court, judges 1 and 2 accept $P$, judges 1 and 3 accept $Q$, judges 2 and 3 accept $\neg(P \wedge Q)$, and nobody accepts all three. This is exactly how List and Pettit explain the paradox: each premise commands a majority, but the majorities involved are distinct, and their intersection is a minority [@list2002aggregating, §2].

Conversely, suppose the agenda has a minimal inconsistent subset with at least three propositions. Take three of them, and let three individuals each reject a different one of the three, accept the other propositions of the subset, and complete their sets to judgment sets. By minimality, all three judgment sets are consistent, yet the majority accepts the whole subset. So as soon as the agenda has three or more propositions that are inconsistent only together, proposition-wise majority can be inconsistent.

## The List-Pettit impossibility theorem {#sec-ja-impossibility}

Would another rule avoid the problem? List and Pettit prove that no rule can, as long as it keeps certain features of majority rule [@list2002aggregating, Appendix].

::: {.theorem #thm-ja-lp title="List-Pettit impossibility theorem"}
Let there be $n \ge 2$ individuals, and let the agenda $X$ be closed under negation and contain two distinct atomic propositions $P$ and $Q$ and their conjunction $P \wedge Q$. There is no aggregation rule $F$ that satisfies all four of the following:

1. Universal domain: every profile of judgment sets is in the domain of $F$.
2. Anonymity: the output of $F$ does not change under any permutation of the individuals' labels.
3. Systematicity: there is a function $g$ that maps a string of $n$ 0s and 1s, recording whether each individual accepts a proposition, to 0 or 1. For every profile and every proposition $\varphi$ in $X$ (negated propositions included), the group accepts $\varphi$ if and only if $g$ takes the value 1 on the individuals' acceptance of $\varphi$.
4. Collective rationality: every output of $F$ is a complete and consistent judgment set.
:::

In List and Pettit's original, the judgment sets of the first and the last condition are complete, consistent, and deductively closed. As @sec-ja-framework explains, this is equivalent to the formulation here. Systematicity has two layers. One is that the collective judgment on a proposition depends only on the individuals' judgments on that proposition itself; this is called **independence**. The other is that all propositions use the same $g$, which is a kind of neutrality [@list2022social, §5.4.3]. Independence is a requirement on rules, and is a different thing from the statistical independence of individuals' judgments in @sec-jury.

Proposition-wise majority, the unanimity rule, and two-thirds majority all satisfy the first three conditions [@list2002aggregating, §3]. Written as functions $g$, they differ only in when they give 1. Proposition-wise majority gives 1 when more than half of the entries are 1. The unanimity rule needs all of them to be 1, and two-thirds majority needs more than $2n/3$ of them.

The idea of the proof is to find a profile in which $P$, $Q$, and $\neg(P \wedge Q)$ get the same support. A rule that looks only at numbers must then treat the three alike, and neither accepting all three nor rejecting all three works.

::: {.table #tbl-ja-lp title="The profile used in the proof (Table 3 in List and Pettit's Appendix). The first three individuals are the three judges of @tbl-ja-court"}
| Individual | $P$ | $Q$ | $P \wedge Q$ |
|---|---|---|---|
| 1 | yes | yes | yes |
| 2 | yes | no | no |
| 3 | no | yes | no |
| 4, 6, 8, ... | yes | yes | yes |
| 5, 7, 9, ... | no | no | no |
:::

::: {.proof}
Suppose $F$ satisfies all four conditions.

**Step one: only numbers count.** By systematicity, the value of $g$ on the individuals' acceptance of $\varphi$ decides whether the group accepts it. The proposition $P$ is atomic, so any string of 0s and 1s is the individuals' attitudes to $P$ in some profile. By universal domain, that profile is in the domain. By anonymity, permuting the individuals' labels does not change the output, so $g$ takes the same value on two strings that differ only by a permutation. Hence $g$ depends only on the number of 1s. Write $c(\varphi)$ for the number of individuals who accept $\varphi$. If two propositions have the same $c$, the group judges them the same way.

**Step two: a profile.** Take the first $n$ rows of @tbl-ja-lp. When the agenda is larger than the court's, complete each row to a judgment set on the whole agenda; the proof looks only at these three columns. Each row is a judgment set, so by universal domain this profile is in the domain. When $n = 2h + 1$ is odd, $c(P) = c(Q) = c(\neg(P \wedge Q)) = h + 1$; when $n = 2h$ is even, $c(P \wedge Q) = c(\neg(P \wedge Q)) = h$.

**Step three: a contradiction.** When $n$ is odd, by step one $P$, $Q$, and $\neg(P \wedge Q)$ are either all accepted or all not accepted. If all are accepted, the three cannot all be true, which violates consistency. If none is accepted, then by completeness the group accepts $\neg P$, $\neg Q$, and $P \wedge Q$, which cannot all be true either. When $n$ is even, $P \wedge Q$ and $\neg(P \wedge Q)$ are either both accepted, which violates consistency, or both not accepted, which violates completeness.
:::

The proof uses each of the conditions below. Each is followed by a rule that fails only that condition and satisfies the others. The book's tests check these rules one by one on every profile of 3 and of 5 individuals.

- Universal domain: the profile of step two must be in the domain. A profile is unidimensionally aligned if the individuals can be ordered from left to right in one particular way. For each proposition, those who accept it must all lie on one side of those who do not. Suppose all profiles are of this kind and the number of individuals is odd. Then proposition-wise majority outputs the judgment set of the individual in the middle and satisfies the other conditions [@list2002aggregating, §4]. The profile of @tbl-ja-court is not unidimensionally aligned.
- Anonymity: step one reduces $g$ to a function of numbers (dictatorship: always output one particular individual's judgment set).
- Systematicity: step one requires $P$, $Q$, and $\neg(P \wedge Q)$ to use the same $g$, and to look only at the individuals' judgments on that proposition (premise-based, @sec-ja-escape).
- Completeness: used where none of the three is accepted. With an even number of individuals, it is used where neither of the two is accepted (the unanimity rule: accept only what everyone accepts).
- Consistency: used where all three are accepted. With an even number of individuals, it is used where both are accepted (proposition-wise majority with an odd number of individuals).
- The agenda contains $P$, $Q$, and $P \wedge Q$: the profile is built on these three propositions. When the agenda has only $P$, $Q$, and their negations, proposition-wise majority with an odd number of individuals satisfies every condition.

Step two also uses $n \ge 2$: with only one individual, outputting that individual's own judgment set satisfies every condition. The proof does not use the direction in which the collective judgment changes as support grows (monotonicity). Nor does the conclusion depend on ties. With an even number of individuals, the proof uses a tie between $P \wedge Q$ and $\neg(P \wedge Q)$. With an odd number there are no ties, and step three still leads to a contradiction. List and Pettit point this out in a note [@list2002aggregating, n. 5].

## Arrow's theorem as a corollary {#sec-ja-arrow}

Arrow's theorem of @sec-ar-theorem is about rules that combine individual rankings into a social ordering. With finitely many voters and at least three alternatives, only a dictatorship satisfies universal domain, the (weak) Pareto principle, and independence of irrelevant alternatives together. Dietrich and List prove that its form for strict preferences (rankings without ties) is a corollary of a theorem of judgment aggregation [@dietrich2007arrow, §4]. The proof in that section looks for a pivotal voter; the one here looks at which coalitions can decide a proposition.

First write rankings as judgments. Condorcet already broke a voter's ranking into a set of propositions that compare pairs (@sec-mj-cycle). Dietrich and List also say that this way of thinking about preferences goes back to Condorcet himself [@dietrich2007arrow, §1]. The proposition $x \succ y$ says "alternative $x$ is ranked above $y$". The **preference agenda** consists of all propositions $x \succ y$ and their negations, and consistency is judged by the three requirements on a strict ranking: asymmetry, transitivity, and completeness. Each strict ranking corresponds to exactly one judgment set; for example, $x \succ y \succ z$ corresponds to $\{x \succ y, y \succ z, x \succ z, \neg(y \succ x), \neg(z \succ y), \neg(z \succ x)\}$ [@dietrich2007arrow, §4]. A Condorcet cycle is, in these terms, an inconsistent majority judgment set. When three voters' rankings are $x \succ y \succ z$, $y \succ z \succ x$, and $z \succ x \succ y$, the majority accepts $x \succ y$ and $y \succ z$ but rejects $x \succ z$.

Dietrich and List replace systematicity with the weaker condition of independence, and add the unanimity principle [@dietrich2007arrow, §3]. The **unanimity principle** requires that a proposition accepted by everyone be accepted by the group too. It is a requirement on rules, not to be confused with the unanimity rule.

The propositions of the agenda must also be linked closely enough, and this is split into two conditions [@dietrich2007arrow, §2]. **Minimally connected** requires two things. Condition (i) is that the agenda has a minimal inconsistent subset with at least three propositions. Condition (ii) is that some minimal inconsistent subset becomes consistent when an even number of its propositions are replaced by their negations. Let $Y$ be a subset of the agenda. If $\{\varphi\} \cup Y$ and $\{\neg\psi\} \cup Y$ are both consistent but $\{\varphi, \neg\psi\} \cup Y$ is inconsistent, say that $\varphi$ **conditionally entails** $\psi$ given $Y$. **Path-connected** means that any proposition that can be either true or false is linked to any other by a chain of propositions. In the chain, each proposition conditionally entails the next given some subset of the agenda. An agenda that meets both conditions is called **strongly connected**.

On the preference agenda, $x \succ y$ conditionally entails $x \succ z$ given $\{y \succ z\}$: $\{x \succ y, y \succ z\}$ and $\{z \succ x, y \succ z\}$ are both consistent, and the three together violate transitivity. On the court's agenda, starting from $\neg P$, the only proposition that can be conditionally entailed given some subset is $\neg(P \wedge Q)$. From $\neg(P \wedge Q)$ only $\neg P$ and $\neg Q$ can be reached, and from $\neg Q$ again only $\neg(P \wedge Q)$. So $P$ cannot be reached from $\neg P$, and the court's agenda is not path-connected (the book's calculation). It is minimally connected: $\{P, Q, \neg(P \wedge Q)\}$ has three propositions, and becomes consistent when $P$ and $Q$ are replaced by their negations.

Their Theorem 1 generalizes @thm-ja-lp. On a minimally connected agenda, a rule that satisfies universal domain, collective rationality, and systematicity is either a dictatorship or always the opposite of one individual's judgments [@dietrich2007arrow, §3]. Their Theorem 2 is the following.

::: {.theorem #thm-ja-dl title="Dietrich-List theorem"}
Let there be $n \ge 2$ individuals, and let the agenda $X$ be strongly connected. The propositions are written in a logic that meets their three minimal conditions, as propositional logic and the predicate logic used to represent preferences both do. An aggregation rule $F$ satisfies universal domain, collective rationality, independence, and the unanimity principle if and only if $F$ is a dictatorship of some individual.
:::

The idea of the proof is as follows. Take a coalition $C$ and a profile in which exactly the members of $C$ accept a proposition $\varphi$. If the group then accepts $\varphi$, the coalition $C$ is called **winning** for $\varphi$. By independence, this does not depend on the rest of the profile. The proof has three steps. In step one, path-connectedness makes the winning coalitions the same for all propositions. In step two, the unanimity principle makes the coalition of all individuals winning, and collective rationality makes exactly one of a coalition and its complement winning. Minimal connectedness then keeps a winning coalition winning when others join it, and makes the intersection of two winning coalitions winning. In step three, the number of individuals is finite, so the intersection of all winning coalitions is still winning. An individual in it belongs to every winning coalition, and that individual is the dictator.

::: {.example #ex-ja-condorcet title="One step on a Condorcet cycle"}
Suppose a rule satisfies the four conditions on the preference agenda, and $\{1, 2\}$ and $\{1, 3\}$ are both winning, as they are under proposition-wise majority with three voters. Take the profile of the Condorcet cycle: voters 1, 2, and 3 have the rankings $x \succ y \succ z$, $y \succ z \succ x$, and $z \succ x \succ y$.

- Exactly $\{1, 2\}$ accept $y \succ z$, and this coalition is winning, so the group accepts $y \succ z$.
- Exactly $\{1, 3\}$ accept $x \succ y$, so the group also accepts $x \succ y$.
- The group's judgment set is a strict ranking, so by transitivity it accepts $x \succ z$.
- Only voter 1 accepts $x \succ z$, so $\{1\}$ is winning for $x \succ z$. The preference agenda is path-connected, so by step one $\{1\}$ is winning for every proposition.
- Then by step two, $\{2, 3\}$, the complement of $\{1\}$, is not winning.

Proposition-wise majority makes every two-voter coalition winning, so it fails collective rationality, and on this profile it produces exactly the cycle. The coalition $\{1\}$ is the intersection of the two winning coalitions $\{1, 2\}$ and $\{1, 3\}$, which is exactly the construction of (c) in the full proof below (the book's calculation).
:::

The box below writes out the construction of each step, following the proof in Dietrich and List's Appendix [@dietrich2007arrow, Appendix].

::: {.derivation collapsed=true title="The full proof"}
A dictatorship satisfies the four conditions. Its output is the dictator's judgment set, which is complete and consistent. A proposition everyone accepts is accepted by the dictator too, and the collective judgment on a proposition depends only on the dictator's judgment on that proposition. It remains to prove the other direction. Suppose $F$ satisfies the four conditions.

**Step one: the winning coalitions are the same for every proposition.** Suppose $\varphi$ conditionally entails $\psi$ given $Y$. The set $\{\varphi\} \cup Y$ is consistent and becomes inconsistent when $\neg\psi$ is added. So every truth assignment that makes all of $\{\varphi\} \cup Y$ true makes $\psi$ true, and $\{\varphi, \psi\} \cup Y$ is consistent. Likewise, every truth assignment that makes all of $\{\neg\psi\} \cup Y$ true makes $\neg\varphi$ true, and $\{\neg\varphi, \neg\psi\} \cup Y$ is consistent. By universal domain, the members of $C$ can be made to accept $\{\varphi, \psi\} \cup Y$ and everyone else $\{\neg\varphi, \neg\psi\} \cup Y$, each completed to a judgment set. Everyone accepts $Y$, so by the unanimity principle the group accepts it. If $C$ is winning for $\varphi$, the group accepts $\varphi$ as well, and by collective rationality it can only accept $\psi$. Exactly the members of $C$ accept $\psi$, so $C$ is winning for $\psi$ too. Following the chain that path-connectedness provides, any two propositions that can be either true or false have the same winning coalitions.

**Step two: three properties of winning coalitions.** (a) The coalition of all individuals is winning; this is the unanimity principle. A coalition is winning if and only if the remaining individuals are not. By collective rationality the group accepts exactly one of $\varphi$ and $\neg\varphi$, and by step one it makes no difference for which proposition a coalition wins.

(b) If a winning coalition $C$ is enlarged to $C'$ by adding individuals, it is still winning. This step uses condition (ii) of minimal connectedness. Suppose $C'$ is not winning; by (a), the individuals outside $C'$ are winning. Take the minimal inconsistent subset $Y$ given by condition (ii). Negating some even number of its propositions makes $Y$ consistent; let $Z$ be a smallest set of propositions of this kind. This $Z$ is not empty, because $Y$ itself is inconsistent. It has an even number of propositions, so at least two; take two of them, $\chi$ and $\chi'$. The members of $C$ accept the set obtained from $Y$ by negating $\chi$. The members of $C' \setminus C$ accept the set obtained by negating all of $Z$. The individuals outside $C'$ accept the set obtained by negating $\chi'$. All three sets are consistent. The second is consistent by the choice of $Z$, the first and the third by the minimality of $Y$. With one proposition removed, $Y$ is consistent, and a truth assignment that makes the other propositions true must make the removed one false. The propositions of $Y$ that are not in $Z$ are accepted by everyone, and so by the group. Exactly the members of $C$ accept $\chi'$, and exactly the individuals outside $C'$ accept $\chi$, so the group accepts both. The other propositions of $Z$ are accepted by exactly the individuals outside $C' \setminus C$. If $C' \setminus C$ is not winning, these propositions are all accepted, and the group accepts the whole of $Y$, which is inconsistent. If $C' \setminus C$ is winning, the group accepts their negations; then negating only these propositions of $Z$ makes $Y$ consistent, which contradicts the choice of $Z$ as small as possible.

(c) The intersection of two winning coalitions $C$ and $C'$ is winning. Take three propositions $\varphi_1$, $\varphi_2$, $\varphi_3$ of the minimal inconsistent subset $Y$ given by condition (i) of minimal connectedness. Divide the individuals into three groups. The members of $C \cap C'$ accept the set obtained from $Y$ by negating $\varphi_1$. For the members of $C \setminus C'$ the negated proposition is $\varphi_3$, and for those outside $C$ it is $\varphi_2$. By the minimality of $Y$, all three sets are consistent. The other propositions of $Y$ are accepted by everyone, and so by the group. Exactly the members of $C$ accept $\varphi_2$, so $\varphi_2$ is accepted. The coalition that accepts $\varphi_3$ contains $C'$, so by (b) $\varphi_3$ is accepted too. $Y$ is inconsistent, so the group can only reject $\varphi_1$ and accept $\neg\varphi_1$. Exactly the members of $C \cap C'$ accept $\neg\varphi_1$, so this coalition is winning.

**Step three: the dictator.** The number of individuals is finite, so by (c) the intersection $C^*$ of all winning coalitions is winning too. By (a), the empty coalition is not winning, so $C^*$ contains at least one individual $j$. A coalition without $j$ does not contain $C^*$, so it is not winning; by (a), every coalition that contains $j$ is winning. So every proposition that $j$ accepts is accepted by the group, and $j$ is the dictator.
:::

The proof uses each of the conditions below; step numbers refer to the full proof. Each except condition (i) is followed by a rule that lacks only that condition, satisfies the others, and is not a dictatorship. The book's tests check these rules one by one on the profiles of three individuals.

- Universal domain: the profiles constructed in step one, (b), and (c) must all be in the domain. If only rankings that are single-peaked on one common axis are allowed, pairwise majority with an odd number of voters satisfies the other conditions (@thm-mj-black). It is not a dictatorship either (the book's tests check the cases of three alternatives with 3 and 5 voters).
- Path-connectedness: step one. The court's agenda is minimally connected but not path-connected, as computed above. On this agenda, let each of $P$, $Q$, and $P \wedge Q$ be accepted by the group only if everyone accepts it, and let its negation be accepted otherwise. This rule satisfies the other conditions, and anonymity as well. It fails systematicity: since $P$ cannot be reached from $\neg P$, it can treat $P$ and $\neg P$ by different standards. So on this agenda, as long as the same $g$ is not required for all propositions, the other conditions can all be satisfied together.
- Independence: the definition of winning in step one. A distance-based rule on the preference agenda (@sec-ja-escape) that breaks ties by a fixed order satisfies the other conditions.
- The unanimity principle: in step one, to make the group accept $Y$, and in (a). On the preference agenda, always taking the opposite of one individual's ranking satisfies the other conditions.
- Collective rationality: step one and (a). With an odd number of voters, proposition-wise majority on the preference agenda satisfies the other conditions, but produces Condorcet cycles.
- Condition (ii) of minimal connectedness: (b). An agenda consisting of $P$, $Q$, $P \leftrightarrow Q$, and their negations is path-connected and has a minimal inconsistent subset of three propositions, but fails this condition (the book's calculation). Dietrich and List give this rule. Take an odd number of individuals, at least three, and let the group accept a proposition if an odd number of them accept it [@dietrich2007arrow, n. 10]. On this agenda it satisfies the other conditions (the book's calculation).
- Condition (i) of minimal connectedness: (c). Dietrich and List point out that path-connectedness implies a weaker form of this condition. The weaker form is enough, so the condition can be dropped from the definition of strong connectedness [@dietrich2007arrow, n. 11].

Step three also uses the finiteness of the number of individuals; for the case of infinitely many, see @sec-ar-infinite. The book's tests also check the theorem itself, on the preference agenda with two individuals and three alternatives. There are 64 rules that satisfy independence and the unanimity principle and accept exactly one proposition of each pair. Of these, only the two dictatorships output a judgment set on every profile.

They prove that the preference agenda is strongly connected when there are at least three alternatives (Lemma 2). On this agenda, the four conditions are exactly Arrow's. Universal domain is Arrow's universal domain, and collective rationality is the requirement that the social ordering be a strict ranking. Independence is independence of irrelevant alternatives, and the unanimity principle is the weak Pareto principle. So @thm-ja-dl applied to the preference agenda is Arrow's theorem (Corollary 1) [@dietrich2007arrow, §4].

The word corollary has a precise meaning here. First, the proof of @thm-ja-dl uses only the connectedness of the agenda and says nothing about preferences. Arrow's theorem is its special case on one kind of agenda, and gains a new proof in this way. Second, getting from the general theorem to Arrow's theorem takes only two steps: checking that the preference agenda is strongly connected, and matching the conditions one by one. Third, what is matched is the form of Arrow's theorem for strict preferences. If rankings may have ties (weak preferences), independence and the unanimity principle are stronger than independence of irrelevant alternatives and the weak Pareto principle. Then only a slightly weaker conclusion follows [@dietrich2007arrow, n. 12]. The embedding also covers only ordinal rankings, not cardinal welfare functions [@dietrich2007arrow, n. 3].

List and Pettit also derived an impossibility result for preference aggregation from @thm-ja-lp, but it does not correspond exactly to Arrow's theorem. Compared with Arrow's theorem, it requires neutrality and anonymity in addition, and needs no Pareto principle [@dietrich2007arrow, §1].

## Ways out {#sec-ja-escape}

Each condition of @thm-ja-lp corresponds to one kind of way out. List and Pettit divide the ways out into six types [@list2002aggregating, §4]. The first four each relax one condition. Relaxing universal domain means bringing the members' views together through discussion or other means, and relaxing anonymity means naming an authority. Relaxing systematicity means giving some propositions priority, and relaxing completeness means accepting only propositions with especially strong support. The last two relax consistency and deductive closure, and they consider them unattractive. The first two types have already appeared in the list after the proof (unidimensional alignment, dictatorship). Below are specific rules of the later types; each gives up at least one condition, and some give up more than one. @tbl-ja-escape sets them side by side on the court's agenda.

::: {.table #tbl-ja-escape title="Which conditions of @thm-ja-lp some rules on the court's agenda fail and which they satisfy. The number of individuals is odd; every rule is defined for every profile and satisfies universal domain. The distance-based rule breaks ties by a fixed order; the two-thirds supermajority requires more than two thirds to accept. The 'satisfies' column was checked by the book's tests on every profile of 3 and of 5 individuals; the profiles for the 'fails' column are given in the text"}
| Rule | Fails | Satisfies |
|---|---|---|
| Proposition-wise majority | consistency | anonymity, independence, systematicity, completeness |
| Dictatorship | anonymity | independence, systematicity, completeness, consistency |
| Unanimity rule | completeness | anonymity, independence, systematicity, consistency |
| Two-thirds supermajority | completeness | anonymity, independence, systematicity, consistency |
| Premise-based | independence, systematicity | anonymity, completeness, consistency |
| Conclusion-based | systematicity, completeness | anonymity, independence, consistency |
| Distance-based | independence, systematicity | anonymity, completeness, consistency |
:::

Each entry in the "fails" column has a specific profile, listed below (the book's calculation). Independence is one layer of systematicity, so a rule that fails independence also fails systematicity.

- Proposition-wise majority, consistency: @tbl-ja-court itself.
- Dictatorship, anonymity: with judge 1 as dictator, swapping the labels of judges 1 and 2 changes the output from (yes, yes, yes) to (yes, no, no).
- Unanimity rule, completeness: in @tbl-ja-court only two individuals accept $P$, so neither $P$ nor $\neg P$ is accepted.
- Supermajority, completeness: with three individuals, more than two thirds means everyone, and this rule is the same as the unanimity rule. For five individuals, see the Moot example at the end of this section.
- Premise-based, independence: compare @tbl-ja-court with the profile in which judges 2 and 3 both answer "no" to all three questions. In both, only judge 1 accepts $P \wedge Q$, but the first profile yields liability and the second does not.
- Conclusion-based, systematicity and completeness: when all three judges answer "yes" to all three propositions, $P \wedge Q$ is accepted, while $P$, accepted by exactly the same individuals, receives no collective judgment. The procedure never takes a position on the premises, so it is always incomplete.
- Distance-based rule, independence: with three and with five individuals, every profile with an inconsistent majority judgment set ends in a tie, so seven are used. Let three answer "yes" to everything, two think only that the contract is valid, and two think only that there was a breach. The conclusion is rejected 3:4, the smallest margin, so the rule overturns it and accepts $P \wedge Q$. Now let the two who think only that the contract is valid answer "no" to everything. The same three still accept $P \wedge Q$, but the majority judgment set is now consistent, and the rule rejects $P \wedge Q$.

**Premise-based.** Designate a set of premises whose truth values can be combined in any way; take the majority on the premises, and derive the other propositions by logic. In the court, the premises are $P$ and $Q$, and the verdict is liability. The difficulty lies in deciding which propositions count as premises. A proposition carries no mark saying that it ought to be treated as a premise. One individual's conclusion may be another's premise. Where one individual reasons from true premises to the conclusion, another may reason from a false conclusion back to a false premise [@list2002aggregating, §4]. This is exactly Pettit's third direction of generalization (@sec-ja-paradox). In the court, treating $P$ and $\neg(P \wedge Q)$ as settled judgments requires deriving $\neg Q$, even though the majority thinks there was a breach. List's entry considers premises that logically settle the rest of the agenda. It points out that the output of such rules is then consistent and, absent ties, complete; they fail independence [@list2022social, §5.4.3]. On the court's agenda, the collective judgment on $P \wedge Q$ no longer depends only on the individuals' judgments on $P \wedge Q$.

**Conclusion-based.** Vote only on the conclusion, and form no collective judgment on the other propositions. The court finds the defendant not liable, but has no collective view on whether the contract is valid or whether there was a breach. List's entry puts this procedure in one class with the unanimity rule and supermajority rules: they fail completeness and satisfy all or most of the other conditions [@list2022social, §5.4.2]. The entry goes on to say that a supermajority rule accepts a proposition only if more than a certain share of the individuals accept it. If this share is at least $(k-1)/k$, where $k$ is the number of propositions in the largest minimal inconsistent subset of the agenda, the output is always consistent. The court's agenda has $k = 3$, so requiring more than two thirds is enough (@exr-ja-seven). With a lower threshold the output may be inconsistent. One half gives proposition-wise majority. Another example is requiring more than 60% of twenty individuals. Seven answer "yes" to all three questions, six think only that the contract is valid, six think only that there was a breach, and one answers "no" to everything. Then $P$, $Q$, and $\neg(P \wedge Q)$ are each accepted by 13 individuals, more than 12, and all three are accepted (the book's calculation). In the terms of @thm-ja-lp, the conclusion-based procedure also fails systematicity. It takes no position on any premise and votes only on the conclusion, so it uses different standards for different propositions. The unanimity rule and supermajority rules with a high enough threshold give up only completeness.

**Distance-based rules.** These designate no premises. Instead, among all consistent judgment sets they choose the one closest overall to the individuals' judgment sets [@list2022social, §5.4.3]. The Hamming distance between two judgment sets is the number of pairs of propositions on which they answer differently.

::: {.algorithm #alg-ja-minisum title="Distance-based rule (least sum of Hamming distances)"}
1. List all complete judgment sets on the agenda, and remove the inconsistent ones.
2. For each remaining judgment set $J$, compute the sum of its Hamming distances to the individuals' judgment sets, $D(J) = \sum_i d(J, J_i)$.
3. Output the judgment set with the least $D(J)$. If several tie for the least value, the rule itself makes no choice, and another rule is needed to break the tie.
:::

::: {.example #ex-ja-minisum title="The three judges of the court"}
In the order $(P, Q, P \wedge Q)$, the three judges' judgment sets are (yes, yes, yes), (yes, no, no), and (no, yes, no). The distances of (yes, yes, yes) to the three are 0, 2, and 2, with a sum of 4. Those of (yes, no, no) are 2, 0, and 2, with a sum of 4. Those of (no, yes, no) are 2, 2, and 0, with a sum of 4. Those of (no, no, no) are 3, 1, and 1, with a sum of 5. The inconsistent (yes, yes, no) is at distance 1 from each judge, with a sum of 3, smaller than for any consistent judgment set, but it cannot be chosen. So the rule ties among three judgment sets, and each judge's own judgment set is among those chosen. These distances were computed by this book; the sum for each judgment set and the three-way tie agree with Table 2 of Pigozzi's entry [@pigozzi2025belief, §3]. In that table, the columns of distances for the second and third judges are swapped relative to the entry's own definition of their judgment sets. The row sums are not affected.
:::

The reason is that proposition-wise majority sides with the majority on every pair of propositions, so its sum of distances to the individuals is the least possible. When the majority judgment set is consistent, the distance-based rule outputs it [@pigozzi2025belief, §3]. On the court's agenda, a majority that accepts $P \wedge Q$ necessarily accepts $P$ and $Q$, so the only possible inconsistency is accepting $P$ and $Q$ while rejecting $P \wedge Q$. Moving one of these judgments to the other side increases the sum of distances by exactly the margin on that proposition, that is, the difference between the two sides. Moving two increases it by more. So the rule overturns the majority with the smallest margin. When several margins are equally small, it ties (the book's derivation, with tests that check every case with 3, 5, 7, and 9 individuals). In @tbl-ja-court all three margins are 1, so there is a three-way tie. Like the premise-based procedure, the rule gives up independence: the collective judgment on $Q$ depends on the individuals' judgments on $P$ and $P \wedge Q$. Setting the sliders in @fig-ja-distance to 2, 3, 2, 0, the seven judges of @exr-ja-seven, makes the tie disappear.

```{figure}
//| figure: ja-distance
//| label: fig-ja-distance
//| fig-cap: "The distance-based rule on the court's agenda (@alg-ja-minisum). The four sliders set the number of judges holding each consistent judgment set; the default is the three judges of @tbl-ja-court, and the result is a three-way tie. Set them to 2, 3, 2, 0, and the result is unique. The eight rows are all the answers to P, Q, P∧Q, and the bars and numbers give each answer's sum of Hamming distances to the judges. Answers drawn dashed with a cross are inconsistent and cannot be chosen. A unique least answer has a seal-red frame, and tied least answers have a magenta frame; labels mark the results of proposition-wise majority and the premise-based procedure."
```

List's entry attributes distance-based rules in judgment aggregation to Pigozzi, and says that this approach builds on the work of Konieczny and Pino Pérez. It also lists the work of Miller and Osherson [@pigozzi2006belief; @list2022social, §5.4.3]. The entry also points out that the rule based on Hamming distance, applied to the preference agenda, is the Kemeny ranking of @def-mj-kemeny. Konieczny and Pino Pérez study belief merging in computer science, that is, combining information from several sources into a whole that satisfies given constraints. They give it an axiomatic framework [@konieczny2002merging]. Pigozzi's entry presents this framework, and the application to the doctrinal paradox of operators that merge by the sum of distances [@pigozzi2025belief, §§2–3].

::: {.case title="Four outcomes for one patch"}
The numbers below are constructed for teaching. Moot is this book's fictional distributed key-value store (@sec-prologue-case). Suppose its rule is that a patch changing the storage format is merged only under two conditions. Old data must migrate without loss ($P$), and the performance regression must be within budget ($Q$). Of the five maintainers, two think both conditions hold. Two think the data can be migrated but the performance is over budget. One thinks the performance is within budget but the data cannot be migrated without loss.

$P$ gets 4 votes, $Q$ gets 3, and "should be merged" gets only 2. Voting on the premises, the patch is merged, although three of the five oppose merging it. Voting on the conclusion, the patch is rejected, although the project's majority views on both questions support merging it. By sum of distances, the majority judgment set is inconsistent, with a sum of distances of 5. Overturning the 3:2 majority on $Q$, or overturning the 3:2 majority against merging, each raises the sum by 1, so the two tie and the rule makes no decision. Suppose instead that more than two thirds are required, that is, at least four in favor. The migration question passes 4:1. On performance and on merging there are neither four in favor nor four against, so neither is decided. The rule does not contradict itself, but the merge rule needs answers to both questions, and one is missing.

Of the three who oppose merging, two object on performance and one on migration, and no single reason has a majority. So for this patch, choosing a procedure amounts to choosing the outcome. If the procedure is fixed only after the views are known, whoever fixes the procedure also fixes the outcome (the book's inference).
:::

## Can a group be a rational subject? {#sec-ja-agency}

In List and Pettit's second example, the conclusion has not a single supporter. A company owned by its employees must decide whether to forgo a pay rise in exchange for a safety measure. There are three conditions: the danger is serious enough, the measure is effective enough, and the loss is bearable. Each of the three employees thinks one of the conditions fails and votes against; yet each condition is thought to hold by two of them [@list2002aggregating, §2]. Voting on the premises, the company forgoes the pay rise, although not one employee is in favor.

Pettit argues from this that a group pursuing a common purpose is under great pressure to make its collective judgments, too, obey reason. He calls this "collectivising reason" [@pettit2001groups, §3]. The argument has three steps. A group pursuing a common purpose must make a series of judgments in public, and its past judgments constrain its new ones. So sooner or later it meets the discursive dilemma over time. If it tolerates inconsistency in its judgments, it cannot credibly pursue its purpose, so it is bound to try to collectivize reason. Nor can it restore consistency every time by revoking past commitments. So it usually lets past judgments serve as premises that decide later ones; that is, it proceeds in the premise-based way.

His example is a political party. In March, by a majority of its members, it announces that it will not increase taxes if it gets into government. In June, again by majority, it announces that it will increase defense spending. In September, it must decide whether to increase spending in other areas. Even if every member is consistent over time, the majority may favor increasing other spending, and @tbl-ja-party is one pattern of views that he gives. By majority, the party would not increase taxes, would increase defense spending, and would also increase other spending, which does not fit with its two earlier commitments. Pettit holds that in the general run of cases the party will make its judgments in the premise-based way. On the book's reading of the matrix, taking the March and June commitments as premises, it would not increase other spending in September. It may occasionally revoke earlier commitments, but it cannot make a general practice of this, or it will not be taken seriously.

::: {.table #tbl-ja-party title="The views of three party members in Pettit's party example (his Matrix 5). Each member respects 'without a tax increase, the two kinds of spending cannot both rise' (this is the book's reading of the matrix; the original does not state the constraint as a proposition)"}
| Member | Increase taxes | Increase defense spending | Increase other spending |
|---|---|---|---|
| R | no | yes | no (reduce) |
| S | no | no (reduce) | yes |
| T | yes | yes | yes |
| Majority | no (1:2) | yes (2:1) | yes (2:1) |
:::

What kind of group counts as a subject? Pettit adopts a widely accepted view. A system counts as an intentional subject only if it preserves its attitudes over time. It must also form them, give them up, and act on them in a rationally permissible manner [@pettit2001groups, §4]. This is required only within intuitively feasible limits and under favorable conditions, and he calls it rational unity. He argues that a group that collectivizes reason displays exactly this unity, and so is an intentional subject. Collective judgments formed in this way can come completely apart from the members' judgments: the employees' company forgoes the pay rise although every employee is against it. Pettit sees no mystery here. Replicating each member's judgments and their acceptance of the procedure replicates all the collective judgments. In his view, collective judgments can be discontinuous with individual judgments, but cannot vary independently of them. List and Pettit later wrote a book on the subject, *Group Agency* [@list2011group].

When an organization chooses between voting on premises and voting on conclusions, it also chooses what it will answer for. If it votes on premises, it leaves a consistent record of reasons that it can later use to bind itself, and on which others can question it. The price is sometimes making decisions that most members oppose. If it votes on conclusions, every decision has the support of a majority of members. But the reasons it gives in public may contradict one another, which makes it hard to hold it to account on them (the book's inference).

## Limits: asking only about logic {#sec-ja-limits}

**Consistent is not correct.** The conditions of this chapter care only whether collective judgments are logically consistent, not whether they are true. Which of the premise-based and conclusion-based procedures is more likely to judge correctly can be answered only by combining the model of @sec-jury with the framework of this chapter. Bovens and Rabinowicz, and List, have studied the relation between judgment aggregation and the jury theorem [@dietrich2007arrow, n. 2]; this chapter does not go into it.

**The price of giving up independence.** List's entry reports a result of Dietrich and List about rules that cannot be manipulated by misreporting (strategy-proof rules; see @def-mn-manipulation). A judgment aggregation rule has this property if and only if it satisfies independence and monotonicity [@list2022social, §5.4.3]. From this the entry concludes that the price of relaxing independence is the loss of strategy-proofness; it gives only the conclusion, without stating the conditions of the result. In @tbl-ja-court, judge 2 thinks the contract valid and that there was no breach, and so thinks the defendant should not be liable. Suppose this judge cares only about the verdict. Under the premise-based procedure, it is enough to misreport that the contract is invalid: $P$ then gets only one vote, and the verdict changes to not liable. This is the manipulation just described: to bring the collective conclusion in line with the judge's own, the judge misreported a premise. Under the conclusion-based procedure, the same misreport changes nothing. The general theory of manipulation is in @sec-manipulation.

**The assumptions of the model.** The judgments of this chapter are only yes or no. Replacing yes and no with probabilities turns aggregation into probabilistic opinion pooling. List's entry lists it as another way to avoid these impossibility results; linear pooling takes a weighted average of the individuals' probabilities [@list2022social, §5.5]. Why averaging numerical estimates works is discussed in @sec-mc-averaging. The agenda is given in advance; who sets it, and in what order votes are taken, lie outside the model (@sec-mn-agenda). Everyone states their views sincerely; only the previous paragraph discussed misreporting. Everyone carries the same weight, as anonymity requires. List and Pettit's first type of way out relies on discussion to bring views together, and at this point they refer the reader to Sunstein's work on group polarization [@list2002aggregating, §4]. Whether discussion brings convergence is taken up in @sec-ds-polarization.

::: {.frontier}
**Settled.**

- When the agenda contains $P$, $Q$, and $P \wedge Q$, universal domain, anonymity, systematicity, and collective rationality cannot all be satisfied (@thm-ja-lp). On a strongly connected agenda, universal domain, collective rationality, independence, and the unanimity principle allow only a dictatorship, and Arrow's theorem for strict preferences is a corollary (@thm-ja-dl).
- Premise-based and distance-based rules fail independence, the conclusion-based procedure fails completeness and systematicity, and the unanimity rule and supermajority rules with a high enough threshold fail only completeness (@tbl-ja-escape).
- On the court example, the distance-based rule gives a three-way tie (@ex-ja-minisum).

**Disputed.**

- Whether independence is reasonable for logically connected propositions. It protects a rule from manipulation by misreporting, and some hold that it is not a suitable requirement for connected propositions in the first place [@pigozzi2025belief, §3].
- Which propositions count as premises (@sec-ja-escape), and in what sense a group is a rational subject (@sec-ja-agency).

**Unknown.**

- How often such profiles occur in actual panels of judges and committees. According to Mongin, the real cases that Kornhauser and Sager studied are too intricate for the paradox to stand out, and the contract example is one they constructed [@mongin2012doctrinal, §2]. This book has found no empirical statistics on how often such profiles occur in actual panels and committees.
:::

## Further reading {#sec-ja-reading .unnumbered}

- @list2002aggregating is short. It gives @thm-ja-lp and the types of strategy for avoiding it, and is the main source of this chapter.
- @dietrich2007arrow embeds preference aggregation in judgment aggregation and proves Arrow's theorem; reading it shows how the proof of @thm-ja-dl relies only on the connectedness of the agenda.
- @mongin2012doctrinal restates the doctrinal paradox in its original legal sense, and shows how it developed into the discursive dilemma and the theory of logical aggregation.
- @pigozzi2025belief is the entry "Belief Merging and Judgment Aggregation" in the *Stanford Encyclopedia of Philosophy*, on the links between belief merging and judgment aggregation. It recommends @grossi2014judgment as a more comprehensive introduction.
- @pettit2001groups is the original of the argument in @sec-ja-agency; reading it shows how the argument for group subjects starts from the discursive dilemma.

## Exercises {#sec-ja-exercises .unnumbered}

::: {.exercise #exr-ja-appeal title="Kornhauser and Sager's criminal appeal"}
A defendant asks for a conviction to be reversed on two grounds: the confession was coerced ($P$), and the jury was improperly selected ($Q$). Either ground suffices to reverse the conviction, so the conclusion is $P \vee Q$. Judge R thinks only the confession was flawed. Judge S thinks only the jury was flawed. Judge T thinks neither was [@kornhauser1986unpacking, pp. 114–115]. (1) What is the judgment set of proposition-wise majority, and is it consistent? (2) What verdicts do voting issue by issue and voting on the outcome give?

::: solution
(1) Only one judge holds $P$, and only one holds $Q$, so the majority rejects $P$ and rejects $Q$. Judges R and S accept $P \vee Q$, so the majority accepts it. The three judgments $\neg P$, $\neg Q$, and $P \vee Q$ cannot all be true, so the set is inconsistent. (2) Voting issue by issue, neither ground holds, and the conviction is affirmed. Voting on the outcome, judges R and S favor reversal, and the conviction is reversed. This is the disjunctive form of @tbl-ja-court: List and Pettit point out that $P \vee Q$ entailing the conclusion corresponds exactly to $\neg P \wedge \neg Q$ entailing the negation of the conclusion [@list2002aggregating, §2].
:::
:::

::: {.exercise #exr-ja-seven title="Seven judges"}
Seven judges hear the case of @tbl-ja-court. Two think the contract is valid and there was a breach. Three think the contract is valid but there was no breach. Two think the contract is invalid but there was a breach. (1) What verdicts do the premise-based and the conclusion-based procedure give? (2) Use @alg-ja-minisum to find the result. Which majority does it overturn? (3) Require that a proposition be accepted by more than two thirds of the individuals to be accepted by the group. What is the result? Show that on the court's agenda the output of this rule is always consistent.

::: solution
(1) $P$ gets 5 votes and $Q$ gets 4, so the premise-based procedure finds the defendant liable. The conclusion $P \wedge Q$ gets only 2 votes, so the conclusion-based procedure finds the defendant not liable.

(2) The majority judgment set (yes, yes, no) is inconsistent, with a sum of distances of $2 + 3 + 2 = 7$. For the consistent sets, the sum is $2 \times 2 + 0 + 2 \times 2 = 8$ for (yes, no, no) and $0 + 3 \times 2 + 2 \times 2 = 10$ for (yes, yes, yes). It is $2 \times 2 + 3 \times 2 + 0 = 10$ for (no, yes, no) and $2 \times 3 + 3 + 2 = 11$ for (no, no, no). The unique result is (yes, no, no). It overturns the 4:3 majority on $Q$, the one with the smallest margin, and finds the defendant not liable.

(3) More than two thirds means at least 5 judges. Exactly 5 accept $P$ and 5 accept $\neg(P \wedge Q)$. Only 4 accept $Q$ and only 3 accept $\neg Q$, so neither is accepted. The result is $\{P, \neg(P \wedge Q)\}$, consistent but incomplete. In general, an inconsistent output would contain a minimal inconsistent subset, and the minimal inconsistent subsets of the court's agenda have at most three propositions. If three propositions are each accepted by more than $2n/3$ individuals, fewer than $n/3$ reject each of them, and fewer than $n$ in all. So at least one individual accepts all three, which contradicts that individual's consistency; the case of two propositions is the same. This is a special case of the result reported in List's entry: a supermajority rule's output is consistent when the threshold is at least $(k-1)/k$. The court's agenda has $k = 3$ [@list2022social, §5.4.2].
:::
:::
