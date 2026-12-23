---
status: done
synopsis: "How do people who cannot confer pick the same option? By what stands out, and by convention. A convention needs everyone to know certain facts, to know that the others know them, and so on without end. If people can only exchange messages that may be lost, communication cannot bring this about."
brief:
  question:
    - "When people cannot confer, what do they rely on to pick the same course of action? What does this alignment depend on, and can it still be reached when they can only exchange messages that may be lost?"
  ideas:
    - "When two people want only to end up in the same place, several choices are equally good, and reasoning does not say which one to take. If one of them stands out, both can arrive there (@sec-cv-focal)."
    - "A convention settles a problem that recurs every day: once the others follow it, each person has reason to follow it too. It requires certain facts to be common knowledge: everyone knows them, knows that the others know them, and so on without end (@sec-cv-convention)."
    - "That everyone knows a fact does not make it common knowledge: saying aloud something everyone already knows can change everyone's reasoning (@sec-cv-common-knowledge)."
    - "When something happens in public, everyone present also knows that the others saw it. This is why rituals, eye contact, and broadcasts can produce common knowledge (@sec-cv-ritual)."
  evidence:
    - "**Theorem:** When delivery of messages is not guaranteed, communication cannot produce common knowledge. So two armies that can reach each other only by messenger cannot guarantee a simultaneous attack (@sec-cv-lossy)."
    - "**Theorem:** Two people start with the same view of how likely things are, and each then receives some information. If their new judgments are common knowledge, the judgments must be equal; merely knowing each other's judgment is not enough (@sec-cv-aumann)."
    - "**Argument:** Chwe supports the claim that rituals can produce common knowledge with cases and with a set of advertising data that were not tested statistically (@sec-cv-ritual)."
  open:
    - "**Limit:** Strict common knowledge cannot be attained in practice, and any number of acknowledgments may be as good as none. Yet people who are confident, and confident of each other's confidence, and so on, can still coordinate approximately (@sec-cv-limits)."
sources: ["Schelling 1960", "Lewis 1969", "Aumann 1976", "Chwe 1998", "Chwe 2001", "Harsanyi, Selten 1988", "Monderer, Samet 1989", "Halpern, Moses 1990", "Rubinstein 1992", "Rescorla 2024", "Vanderschraaf, Sillari 2022"]
---

# Conventions and common knowledge: how people align when they cannot confer {#sec-conventions}

Two people have lost each other in an unfamiliar city, and both their phones are dead. The city has a railway station and a central square, and both are easy to find. Each has to decide where to wait for the other. Which place it is does not matter; what matters is that both go to the same one. This is a coordination problem in its simplest form: the two want exactly the same outcome, and the only difficulty is that they cannot confer.

Problems of this kind are everywhere, and most of the time people solve them well. This chapter first states the problem in the terms of game theory. It then asks what people rely on to pick the same course of action. For a one-time problem it is an option that stands out; for a recurring problem it is a convention. Behind both lies one condition. Each person knows something, knows that the others know it, knows that the others know this in turn, and so on without end. This condition is called common knowledge. The chapter gives it a precise definition and shows how it usually comes about.

The chapter's final result is negative. Suppose two people can reach each other only by messages that may be lost. However many times they acknowledge back and forth, communication cannot make a fact common knowledge, unless it would be common knowledge without any communication. And guaranteeing that both act at the same time requires exactly common knowledge. The last section asks what approximate common knowledge can still support when common knowledge is out of reach.

## Focal points: picking the same option without conferring {#sec-cv-focal}

Can the two of them reason their way, each alone, to the same place? First write the problem as a game and see how far reasoning gets.

Game theory describes such a situation as follows. Several players each choose one of several actions; this choice is called a **strategy**. Each combination of strategies gives each player a **payoff**, which serves only to compare how good the outcomes are. In the example, call the two players Alice and Bob. The strategies are going to the station (written X) and going to the square (written Y). If both go to the station, each gets payoff $x$; if both go to the square, each gets $y$; if they miss each other, each gets $z$.

::: {.table #tbl-cv-game title="Two people who have lost each other: the payoffs of the coordination game (in each cell, the first number is Alice's payoff and the second is Bob's)"}
| | Bob goes to the station (X) | Bob goes to the square (Y) |
|---|---|---|
| Alice goes to the station (X) | $x$, $x$ | $z$, $z$ |
| Alice goes to the square (Y) | $z$, $z$ | $y$, $y$ |
:::

When the two care only about whether they meet, one can take $x = y = 1$ and $z = 0$. The basic concept for analyzing such situations is equilibrium.

::: {.definition #def-cv-nash title="Nash equilibrium"}
A combination of strategies, one for each player, is called a **Nash equilibrium** if no player can improve their payoff by unilaterally changing their own strategy. If every such unilateral change necessarily lowers the player's payoff, the equilibrium is **strict** [@rescorla2024convention, §3.2].
:::

With $x = y = 1$ and $z = 0$, (X, X) is a strict equilibrium. When Bob goes to the station, Alice gets 1 by going there too and 0 by switching to the square; the same holds for Bob. The same is true of (Y, Y). (X, Y) is not an equilibrium: if Alice switches to the square, the two meet. The two equilibria are equally good, and nothing in the description of the game favors either of them.

A player can also toss a coin to decide where to go, going to the station with probability $s$ and to the square with probability $1 - s$. This is called a **mixed strategy**; choosing one place outright is called a **pure strategy**. The payoff averaged with the probabilities as weights is called the **expected payoff**, and it is what a Nash equilibrium in mixed strategies compares. Suppose Bob goes to the station with probability $s$. Alice's expected payoff is $s x + (1 - s) z$ if she goes to the station and $s z + (1 - s) y$ if she goes to the square. When the two are equal, it makes no difference to Alice where she goes. Likewise, Bob is willing to mix between the two places only if Alice's probability of going to the station makes them equally good for him. When both use such probabilities, neither can gain by changing what they do; this is a **mixed equilibrium**. Setting the two expected payoffs equal and solving gives the probability:

$$
s^* = \frac{y - z}{(x - z) + (y - z)}
$$ {#eq-cv-mixed}

Here $x - z$ and $y - z$ are how much more a player gets by meeting at the station or at the square than by missing the other. When the two have the same sign and neither is zero, $s^*$ lies between 0 and 1 and the mixed equilibrium exists. With $x = y = 1$ and $z = 0$, $s^* = 1/2$: each tosses a fair coin, and they meet with probability $(s^*)^2 + (1 - s^*)^2 = 1/2$.

A player's **best response** is the course of action with the highest expected payoff, given the probability that the other goes to the station. When the two strategies are best responses to each other, they form an equilibrium. @fig-cv-game draws the payoff table and the two players' best responses together, and the points where the two best-response lines meet are exactly the equilibria. With the default payoffs there are three such points: two at corners, which are the two pure-strategy equilibria, and one in the middle, which is the mixed equilibrium. If $z$ is made larger than both $x$ and $y$, the two would rather miss each other, and the equilibria at the corners become (X, Y) and (Y, X).

```{figure}
//| figure: cv-game
//| label: fig-cv-game
//| fig-cap: "The coordination game of two people. The ringed cells of the payoff table are the pure-strategy Nash equilibria. In the best-response diagram, the horizontal axis is the probability that Alice goes to the station and the vertical axis the probability that Bob goes to the station; the solid line is Bob's best response to Alice and the dashed line Alice's best response to Bob, and the points where the two lines meet are all the equilibria. You can change the three payoffs; they are numbers set for illustration."
x: 1
y: 1
z: 0
```

Reasoning from the structure of the game alone stops here. In a symmetric coordination problem of this kind, nothing intrinsic either to rationality or to the logic of the situation favors one equilibrium over the other [@rescorla2024convention, §5]. In this case, Harsanyi and Selten's theory of equilibrium selection dictates that each player randomize between the two places [@harsanyi1988general; @rescorla2024convention, §5]. That is the mixed equilibrium, in which the two miss each other half the time.

People actually do better than a coin toss. Schelling introduced the notion of a **focal point** (also called a Schelling point). Among several equally good choices, one stands out for some reason, and both sides think of it [@schelling1960strategy; @rescorla2024convention, §5.1]. In one experiment he asked respondents to choose a time and place to meet a friend on a given day in New York City, with no possibility of communicating beforehand. Most respondents chose noon at Grand Central Station. The sources this book relies on do not give the number of subjects or the proportions in this experiment.

An option can become salient, that is, stand out, through precedent, explicit agreement, or its own intrinsic properties. Salience is a psychological trait that does not follow directly from the rational structure of the situation [@rescorla2024convention, §5.1]. In @tbl-cv-game the station and the square are indistinguishable; whatever makes the station stand out comes from outside the payoff table.

Finding an option salient is not enough by itself. Schelling made this point with a husband and wife who lose each other in a department store. The question is not "What would I do if I were she?" but "What would I do if I were she wondering what she would do if she were wondering what I would do if I were she … ?" [@schelling1960strategy; @vanderschraaf2022common, §1.5]. For an option to become a focal point, it is not enough that each person finds it salient. Each must also expect the other to find it salient, and expect the other to expect this of them. @sec-cv-common-knowledge gives this chain of expectations a precise form.

## Conventions: self-perpetuating coordination equilibria {#sec-cv-convention}

Losing each other usually happens only once. Many coordination problems, however, recur every day. Two cars approach each other on a road with no median: which side does each keep to? Even with no one watching, the people of a place keep to the same side day after day. How is such a solution sustained?

Drawing on Schelling's coordination problems, David Lewis analyzes a convention as an arbitrary, self-perpetuating solution to a recurring coordination problem [@lewis1969convention; @rescorla2024convention, §3.2]. It is self-perpetuating because no one has reason to deviate from it, given that others conform. If everyone else drives on the right, I have reason to as well, since otherwise I will cause a collision. His definition runs as follows.

::: {.definition #def-cv-convention title="Convention (Lewis)"}
Let $R$ be a regularity in the behavior of members of a population when they are agents in a recurrent situation. $R$ is a **convention** if and only if it is true that, and it is common knowledge in the population that, in any instance of the situation among members of the population,

1. everyone conforms to $R$;
2. everyone expects everyone else to conform to $R$;
3. everyone has approximately the same preferences regarding all possible combinations of actions;
4. everyone prefers that everyone conform to $R$, on condition that at least all but one conform to $R$;
5. there is some other possible regularity $R'$, such that no one could conform both to $R'$ and to $R$, and everyone would prefer that everyone conform to $R'$, on condition that at least all but one conform to $R'$.

This is the formulation on p. 76 of Lewis's 1969 book, given here as it is quoted in §3.2 of @rescorla2024convention [@lewis1969convention].
:::

Lewis finally settles on a modified analysis that allows occasional exceptions, while the later literature tends to focus on this exceptionless formulation [@rescorla2024convention, §3.2].

Conditions 1 and 2 say that people act this way and expect others to act this way. Given this expectation, condition 4 makes conforming the best choice for each person, so the regularity is a Nash equilibrium. Condition 4 also asks for more than Nash equilibrium does. Not only do I not want to deviate myself; as long as everyone else conforms, I also want the one remaining person to conform. Equilibria with this property are sometimes called **coordination equilibria**. Condition 5 says that a convention is arbitrary: some other regularity could serve as a convention equally well [@rescorla2024convention, §3.2]. Driving on the right and driving on the left both satisfy the five conditions, so the two can coexist for a long time in different places. The definition itself does not say which one a given place follows.

How does a convention come about? Lewis's answer ties it to focal points [@lewis1969convention; @rescorla2024convention, §5.1]. People initially select some equilibrium by chance, by agreement, or because the option itself is salient. The equilibrium gradually becomes more salient through precedent, until eventually it becomes a convention. On his account, an established convention is so salient that everyone expects others to abide by it, and this expectation in turn gives each person reason to conform.

Almost every element of Lewis's analysis has been criticized, the common knowledge condition among them [@rescorla2024convention, §4]. His reliance on salience has also drawn heavy criticism. Some argue that salience by itself cannot provide a reason for action. Others ask how it comes to be common knowledge that people will choose the salient equilibrium [@rescorla2024convention, §5.1]. Rescorla points out that these criticisms, even if legitimate, show only that Lewis has not offered a complete theory of how conventions are chosen and sustained. They do not impugn his analysis of what conventions are.

The first sentence of the definition requires the five conditions to be common knowledge in the population. It was Lewis who introduced the term "common knowledge" [@lewis1969convention; @vanderschraaf2022common, §2.2]. Schelling and Lewis were the first to make explicit the role that common knowledge plays in social coordination [@schelling1960strategy; @lewis1969convention; @vanderschraaf2022common, §1.5]. Why is it needed? I keep to the right because I expect you to keep to the right; you keep to the right because you expect me to. I must believe that you expect this, and also believe that you believe that I expect it, and no level can be missing. Lewis himself speaks of reasons to believe, a point that @sec-cv-limits returns to. The rest of this chapter takes "knowing" as it is defined in epistemic logic, the logic of knowledge.

## Common knowledge: I know that you know that I know {#sec-cv-common-knowledge}

"Everyone knows" and "everyone knows that everyone knows ..." sound like two ways of saying the same thing. The puzzle below shows that the difference can change what people do.

Suppose $n$ children are playing together, and $k$ of them have mud on their foreheads. Each child can see the mud on the others but not on his or her own forehead. Along comes the father, who says, "At least one of you has mud on your head". He then asks over and over, "Can any of you prove you have mud on your head?" The children are all perceptive, intelligent, and truthful, and they answer simultaneously [@halpern1990knowledge, §2]. Halpern and Moses use this puzzle to introduce levels of knowledge [@halpern1990knowledge, §3], and they say that this version is taken from Barwise [@halpern1990knowledge, §2].

The answer is that the first $k - 1$ times, the children all answer "no", and the $k$th time, the muddy children answer "yes" [@halpern1990knowledge, §2]. When $k = 1$, the muddy child sees no one else with mud, and the father has said that there is at least one, so the muddy one must be that child. When $k = 2$, say children 1 and 2 are muddy. The first time, both answer "no", because each sees the mud on the other. When child 1 hears child 2 answer "no", child 1 concludes that he is muddy. If he were clean, child 2 would see no one with mud and could answer "yes" the first time. Child 2 reasons in the same way, so both answer "yes" the second time. Larger values of $k$ follow in the same way.

What is puzzling is this. When $k \ge 2$, every child can see mud, so what the father says is something everyone already knew. Yet had the father not spoken, the muddy children would never have been able to conclude that they are muddy [@halpern1990knowledge, §2]. A sentence that everyone knew changed the outcome once it was said aloud. Explaining this requires saying precisely what "know" means.

::: {.definition #def-cv-knowledge title="Possible worlds, knowing, and common knowledge"}
Consider a group of agents and a set $W$ of possible worlds, or worlds for short, each being one state that things might be in. In each world, agent $i$ observes certain things; when its observations in two worlds are exactly the same, $i$ cannot tell those two worlds apart. A **fact** $\varphi$ is true or false in each world.

- $K_i \varphi$ ($i$ **knows** $\varphi$) holds in world $w$ if and only if $\varphi$ holds in every world that $i$ cannot distinguish from $w$.
- $E \varphi$ (**everyone knows** $\varphi$) holds if and only if $K_i \varphi$ holds for every agent $i$. In this case $\varphi$ is also said to be **mutual knowledge**.
- $E^1 \varphi = E \varphi$, and $E^{j+1} \varphi = E(E^j \varphi)$.
- $C \varphi$ ($\varphi$ is **common knowledge**) holds if and only if $E^j \varphi$ holds for all $j \ge 1$.
:::

These definitions are taken from §3 and §6 of @halpern1990knowledge. Under them, an agent knows all the facts that follow from what it observes [@halpern1990knowledge, §6]. Since $w$ itself is among the worlds that $i$ cannot tell apart from it, whatever is known is true.

Draw the worlds as points, and join two worlds by an edge whenever some agent cannot tell them apart, labeling the edge with that agent. The definitions then have an intuitive reading. $K_i \varphi$ looks at the worlds reachable in one step along $i$'s edges. $E \varphi$ looks at the worlds reachable in one step along anyone's edges. Applying $E$ a total of $j$ times looks at the worlds reachable within $j$ steps. So $E^j \varphi$ holds at $w$ if and only if $\varphi$ holds in every world reachable from $w$ within $j$ steps. The worlds that can be reached from $w$ in any number of steps, $w$ included, are the connected component containing $w$. So $C \varphi$ holds at $w$ if and only if $\varphi$ holds throughout this component [@halpern1990knowledge, §6]. To show that $\varphi$ is not common knowledge, it suffices to find a path from $w$ to a world in which $\varphi$ fails.

In the muddy children puzzle, the worlds are the possibilities for whose foreheads are muddy, and with $n$ children there are $2^n$ worlds. Child $i$ sees everyone except himself or herself, and so cannot tell apart two worlds that differ only on that child's own forehead. Let $\varphi$ be "at least one child has a muddy forehead"; it fails only in the world in which everyone is clean. Start from a world in which $k$ children are muddy and make the muddy children clean one at a time, crossing one edge with each change. After $k$ steps everyone is clean, and there is no shorter path. So before the father speaks, $E^{k-1} \varphi$ holds and $E^k \varphi$ does not [@halpern1990knowledge, §3]. Take $k = 2$, with children 1 and 2 muddy. Everyone sees mud, so $E \varphi$ holds. But child 1 does not know whether he is muddy. He considers it possible that only child 2 is muddy, and in that case child 2 would see no mud at all. So child 1 does not know that child 2 knows $\varphi$, and $E^2 \varphi$ does not hold.

When the father states $\varphi$ in public, this amounts to ruling out, in public, the world in which everyone is clean. Every child rules it out, and every child knows that the others have ruled it out too. In the worlds still in play afterwards, $\varphi$ holds everywhere, and once the father has made his announcement the children have common knowledge of $\varphi$ [@halpern1990knowledge, §3]. This assumes that the children hear and understand at the same moment, an assumption that @sec-cv-limits returns to. Each round of answers is public too: the worlds in which the children's answers would have differed from the answers actually heard are ruled out.

::: {.example .trace #ex-cv-muddy title="Three children, two of them muddy"}
Children 1 and 2 are muddy, and child 3 is not. A world is written as three symbols for children 1, 2, and 3 in that order, with ● for muddy and ○ for clean; the actual world is ●●○. The father says "At least one of you has mud on your head", which rules out ○○○.

| Moment | Worlds still in play | Child 1 | Child 2 | Child 3 |
|---|---|---|---|---|
| After the father speaks | all but ○○○ (7) | not asked | not asked | not asked |
| After question 1 | ●●○ ●○● ○●● ●●● (4) | no | no | no |
| After question 2 | ●●○ (1) | yes | yes | no |

At question 1, child 1 cannot tell ●●○ from ○●○; both are still in play, so he answers "no". The same holds for child 2. Child 3 cannot tell ●●○ from ●●●, and also answers "no". In each of the three worlds ●○○, ○●○, and ○○●, the one muddy child would see no one else with mud and would answer "yes". What is actually heard is three answers of "no", so these three worlds are ruled out. At question 2, the world ○●○ that child 1 was considering has been ruled out, so he knows he is muddy and answers "yes"; the same holds for child 2. For child 3, both ●●○ and ●●● are still in play, and he answers "no".
:::

If the father does not speak, then at question 1 no child, in any world, can tell "I am muddy" from "I am clean", and in no world can anyone answer "yes". The answers rule out no world, every later question is the same as question 1, and no one ever answers "yes". The chapter's simulation checks this for every case with $n \le 7$. It also checks that when the father does speak, the $k$ muddy children answer "yes" exactly at question $k$. @fig-cv-muddy runs this process round by round; you can change which children are muddy, and you can have the father say nothing.

```{figure}
//| figure: cv-muddy
//| label: fig-cv-muddy
//| fig-cap: "The muddy children puzzle with three children. The eight worlds are arranged in layers by the number of muddy children. An edge joins two worlds that one child cannot tell apart and is labeled with that child's number, and the three children's edges have three line styles; the actual world is ringed. Play it step by step: after each question, the worlds ruled out turn gray, and the children's answers to that question appear below. You can choose which children are muddy and what the father says. The worlds ruled out and the children's answers are computed from the model of @def-cv-knowledge."
c1: true
c2: true
c3: false
say: 1
```

Suppose the father had taken each child aside and told each one privately, without the other children noticing. Halpern and Moses say that this information would have been of no help [@halpern1990knowledge, §3]. This is precisely the case when more than one child is muddy. Telling them privately only lets each child know $\varphi$, which they knew already. What the public announcement adds is that everyone knows that the others heard it too.

The lemma below makes "in public" more precise. Its part 1 says that $C \varphi$ is a solution of the equation $X = E(\varphi \wedge X)$: substituting it into the right-hand side gives it back. Such a solution is called a **fixed point**.

::: {.lemma #lem-cv-fixpoint title="The fixed-point property and the induction rule"}
In the model of @def-cv-knowledge:

1. In every world, $C \varphi$ and $E(\varphi \wedge C \varphi)$ are either both true or both false.
2. If, in every world, $E(\psi \wedge \varphi)$ holds whenever $\psi$ holds, then in every world, $C \varphi$ holds whenever $\psi$ holds.
:::

::: {.proof}
In terms of the graph. Part 1: $E(\varphi \wedge C \varphi)$ holds at $w$ if and only if $\varphi$ and $C \varphi$ both hold in every world adjacent to $w$ ($w$ counts as adjacent to itself). The adjacent worlds lie in the same connected component as $w$. For $C \varphi$ to hold in any one world of a component is the same as for $\varphi$ to hold throughout that component. So both sides say that $\varphi$ holds everywhere in the connected component containing $w$.

Part 2: Suppose $\psi$ holds at $w$. By the hypothesis, $\psi$ and $\varphi$ both hold in every world adjacent to $w$. Applying the hypothesis to those worlds, both hold in the worlds adjacent to them as well. Every world in the connected component of $w$ can be reached step by step in this way, so $\varphi$ holds throughout the component; that is, $C \varphi$ holds at $w$.
:::

The two parts are the fixed-point axiom and the induction rule of §6 of @halpern1990knowledge. A fact corresponds to the set of worlds in which it holds, and such a set of worlds is also called an **event**; below, the two terms are used interchangeably. Part 2 is about a **public event**: once $\psi$ holds, everyone knows that it holds, and everyone knows $\varphi$. "The father has publicly announced $\varphi$" is such an event. Provided that "all of the children know anything the father announces publicly" is itself common knowledge, the father's announcement makes $\varphi$ common knowledge [@halpern1990knowledge, §3].

### Posteriors that are common knowledge cannot differ {#sec-cv-aumann}

Common knowledge also constrains opinions. A person's probability judgment over the worlds before receiving information is called a **prior**, and the judgment after receiving it a **posterior**. Suppose two people have different posteriors for the same event, and this is common knowledge. Can they "agree to disagree" about it? Aumann proved that they cannot, as long as their priors are the same [@aumann1976agreeing]. It is not enough for each merely to know the other's posterior; see @ex-cv-aumann.

Suppose the two have the same prior probability $\Pr$ over a set of worlds $W$. The information each person receives is given by a **partition**: $W$ is divided into disjoint cells. If the true world is $w$, person $i$ is informed which of their own cells $w$ lies in. This cell is written $\mathcal{P}_i(w)$ [@aumann1976agreeing]. This is exactly the model of @def-cv-knowledge: $i$ cannot tell apart the worlds in the same cell. The posterior probability that $i$ assigns to an event $H$ is the share of $H$ in this cell, computed with the prior:

$$
\pi_i(w) = \frac{\Pr(H \cap \mathcal{P}_i(w))}{\Pr(\mathcal{P}_i(w))}
$$

In the graph, the connected component containing $w$ is made up of whole cells of person 1, and also of whole cells of person 2. It is the smallest set containing $w$ with this property. Aumann calls the partition formed by such sets the meet of the two partitions [@aumann1976agreeing]. It is their finest common coarsening: of all partitions whose cells are made up in this way, the one with the smallest cells. He says that an event is common knowledge at $w$ if it includes the member of the meet that contains $w$. He also shows that this is equivalent to the informal description "I know that you know ...".

::: {.theorem #thm-cv-aumann title="Agreeing to disagree is impossible (Aumann)"}
Suppose two people have the same prior $\Pr$ over a finite set of worlds $W$, their information is given by partitions $\mathcal{P}_1$ and $\mathcal{P}_2$, and the two partitions are themselves common knowledge. Suppose also that whenever a cell of person 1 and a cell of person 2 have a nonempty intersection, its prior probability is not zero. Let $H$ be an event. If, at world $w$, it is common knowledge that "person 1's posterior for $H$ is $\lambda_1$ and person 2's posterior for $H$ is $\lambda_2$", then $\lambda_1 = \lambda_2$.
:::

::: {.proof}
Let $M$ be the connected component containing $w$. The set $M$ is made up of some disjoint cells of person 1. Since "person 1's posterior is $\lambda_1$" is common knowledge, it holds in every world of $M$; that is, for each cell $P$ of person 1 in $M$, $\Pr(H \cap P) = \lambda_1 \Pr(P)$. Adding these equations gives $\Pr(H \cap M) = \lambda_1 \Pr(M)$. Doing the same with the cells of person 2 gives $\Pr(H \cap M) = \lambda_2 \Pr(M)$. The set $M$ contains the intersection of the cells of persons 1 and 2 that contain $w$. This intersection is not empty, so by assumption its prior probability is not zero. Hence $\Pr(M) > 0$ and $\lambda_1 = \lambda_2$.
:::

The proof is taken from @aumann1976agreeing, with his general probability space replaced by a finite set of worlds. He says that once one has the appropriate framework, the result is mathematically trivial, but that intuitively it is not quite obvious [@aumann1976agreeing]. He also points out that the conclusion holds even though the two may base their posteriors on quite different information: people with the same priors cannot agree to disagree.

The following example, also from @aumann1976agreeing, shows that it is not enough for each merely to know the other's posterior.

::: {.example #ex-cv-aumann title="Each knows the other's posterior, yet the posteriors differ"}
There are four worlds α, β, γ, and δ, each with prior 1/4. Person 1's cells are {α, β} and {γ, δ}; person 2's cells are {α, β, γ} and {δ}. The event is $H = \{α, δ\}$, and the true world is α.

| World | α | β | γ | δ |
|---|---|---|---|---|
| Person 1's posterior $\pi_1$ | 1/2 | 1/2 | 1/2 | 1/2 |
| Person 2's posterior $\pi_2$ | 1/3 | 1/3 | 1/3 | 1 |

At α, person 1's posterior is 1/2 and person 2's is 1/3. Person 1 cannot tell α from β, and $\pi_2$ is 1/3 at both, so person 1 knows that person 2's posterior is 1/3. Person 2 cannot tell α, β, and γ apart, and $\pi_1$ is 1/2 at all three, so person 2 knows that person 1's posterior is 1/2. But person 2 considers it possible that the true world is γ. There person 1 cannot tell γ from δ, and $\pi_2$ is 1/3 at γ but 1 at δ. So person 2 thinks that person 1 may not know person 2's posterior [@aumann1976agreeing]. From α one can reach δ by way of γ, and "$\pi_2 = 1/3$" fails at δ; so it is not common knowledge, and the theorem does not apply.
:::

Aumann also gives an example with a coin [@aumann1976agreeing]. The two have the same uniform prior on the probability that the coin comes up heads. Each tosses it once; one toss comes up heads and the other tails, and their posteriors for "the next toss comes up heads" are 2/3 and 1/3. (Under a uniform prior, after $a$ heads and $b$ tails the probability that the next toss comes up heads is $(a + 1)/(a + b + 2)$; the tests check this formula.) When each tells the other his or her posterior, both conclude that the previous tosses came up once heads and once tails, and both revise their posteriors to 1/2. At that point the information of the two has changed, and the new posteriors are common knowledge and equal.

Consider again what the theorem uses. The same prior cannot be dropped. Take two worlds, with no information for anyone. Person 1's prior gives an event 1/2 and person 2's gives it 1/4. Both posteriors are common knowledge, and yet they are not equal (the book's construction, checked by the tests). It is not enough for each merely to know the other's posterior; see @ex-cv-aumann. The two partitions must also be common knowledge. Aumann holds that this constitutes no loss of generality, since the full description of a world includes the manner in which information is imparted to the two persons [@aumann1976agreeing]. The proof uses neither where the two people's information comes from nor how the posteriors become common knowledge.

The result depends crucially on the assumption that the priors are the same [@vanderschraaf2022common, §3.1]. Aumann himself discusses a view [@aumann1976agreeing] that differences in subjective probabilities should be traced exclusively to differences in information, which is equivalent to the assumption of equal priors. He says that in reality people who respect each other's opinions still disagree heartily about subjective probabilities, so the theorem might be considered evidence against that view. But he holds that this evidence is not conclusive, because even people who respect each other's acumen may ascribe to each other systematic biases in calculating posteriors.

## Publicity: how common knowledge is produced {#sec-cv-ritual}

Common knowledge requires infinitely many levels of "knowing", yet people often have it. Part 2 of @lem-cv-fixpoint shows why: no level-by-level reasoning is needed, only one public event.

Chwe uses an example to show why publicity matters [@chwe1998culture]. Two co-workers ride the same bus home every day and often go for a drink together near their stop. Today the bus is packed, and the two are separated by the crowd. Before they reach the stop, a mutual acquaintance yells at them to come for a drink. Each cares mainly about the other's company, and so wants to get off only if the other gets off; yet each must decide independently. If I see you raise your head and look around, I know that you heard. But I do not know whether you know that I heard too, and I stay on the bus. Just one level of "knowing that the other knows" is not enough. If we happen to make eye contact as the acquaintance yells, then I know that you know, you know that I know that you know, and so on. We both get off. Eye contact is a public event: once "we are looking at each other" holds, both know that it holds. By part 2 of @lem-cv-fixpoint, the acquaintance's yell becomes common knowledge.

Cultural practices such as rituals and ceremonies are usually understood in terms of their meaning or content. Chwe argues that they must also be understood in terms of publicity, that is, of how they produce common knowledge [@chwe1998culture; @chwe2001rational]. A public occasion lets everyone present not only get the information but also see that the others have got it. He gives several kinds of examples [@chwe1998culture]:

- **Advertising.** In January 1984, Apple aired a commercial for the Macintosh during the broadcast of the Super Bowl. The Macintosh was incompatible with the personal computers of the time. The more people bought it, the more useful it was to each buyer, so potential buyers faced a coordination problem. Chwe argues that airing the commercial during the Super Bowl did not simply tell each viewer about the Macintosh. It also told each viewer that many other viewers knew about it too.
- **Bread.** The price of bread in Egypt was held constant for nearly 30 years, and Sadat's attempt in 1977 to raise it was met with major riots. Since then, one government tactic has been to gradually make the loaves smaller. Each person could notice that their own loaf had become smaller, but be unsure how many others had noticed too. Making the loaves smaller is not as public an event as raising the price.
- **Circles.** For a group of people, the closest thing to eye contact is to sit in a circle facing inward, where everyone can see that the others are paying attention. Chwe speculates that this is one reason why inward-facing circles help in coordination. The prehistoric kivas of the southwestern US were typically circular, and people presumably sat facing each other. In Fort Worth's city hall the seats are arranged in concentric inward-facing circles, and the architect hoped that the members of the audience would be able to see each other. That a circle symbolizes unity is an explanation from content; that a circle lets people see each other is an explanation from publicity. Chwe keeps the two apart.

He also checks one implication of this argument against a set of data [@chwe1998culture]. He calls a good a **social good** if a person is more likely to buy it the more other people buy it; buying such goods is a coordination problem. Viewers know which shows are popular, so when a commercial airs on a popular show, each viewer also knows that many others have seen it. It follows that social goods should be advertised on popular shows. The data cover commercials for 119 brands on the three US networks during three months representative of a network year: October 1988, February 1989, and July 1989. He classifies computers as social, together with goods typically consumed with people outside the household (beer, wine, pizza, and so on), and says that this classification is very crude.

::: {.table #tbl-cv-chwe title="Television advertising of social and non-social brands (the total rows of Table 1 in Chwe 1998)"}
| | Brands | Average audience size (million households) | Average cost per thousand households (dollars) |
|---|---|---|---|
| Social brands | 18 | 7.1 | 10.2 |
| Non-social brands | 101 | 5.6 | 5.4 |
:::

A brand's average audience size is the average number of households watching the shows on which its commercials aired. The average cost per thousand households is the total cost divided by the total number of household impressions. That number adds up the households reached by each commercial, counted in thousands [@chwe1998culture]. By Chwe's calculation, the shows carrying social brands have audiences 28% larger on average, and the average cost per thousand households is almost twice that of non-social brands. The sample of social brands is quite limited. Of the 18 brands, 13 are beer, and male-oriented goods dominate. It is also difficult to determine independently whether a good is social [@chwe1998culture]. Chwe therefore compares only male-oriented products, using the figures for male viewers aged 18–49: social brands are still advertised more expensively and on more popular shows [@chwe1998culture]. The Atra Plus razor is a notable exception, which Chwe explains by an advertising campaign that its maker launched in 1989.

Chwe also lists several explanations for why popular shows cost more per household [@chwe1998culture]. Their audiences may overlap less, their commercials may be remembered better or be more persuasive, or expensive advertising may signal quality. He points out that none of these explains why social brands in particular tend to be advertised on popular shows.

What kind of evidence is this? Its core is a game-theoretic argument: coordination requires common knowledge [@chwe1998culture]. Applying it to rituals, architecture, and advertising rests on cases and interpretation, and of the circles Chwe says explicitly that he is speculating. The advertising data are a descriptive comparison with no statistical test, and the sample is not random; it is simply the brands for which data are available [@chwe1998culture]. Chwe says that the analysis is meant only to be short and suggestive, and leaves statistical tests, regression analysis, and a more careful consideration of alternative explanations to another paper. He holds that the data at least show his argument to be empirically falsifiable [@chwe1998culture]. He also states the limit of the conclusion: common knowledge helps bring about, but by no means guarantees, coordinated action [@chwe1998culture].

## When messages may be lost, common knowledge cannot be attained {#sec-cv-lossy}

A public event requires both parties to be present at the same time and to see each other. When they can reach each other only by messages, and messages may be lost, can communication still produce common knowledge?

Halpern and Moses answer this question with the coordinated attack problem, originally introduced by Gray [@gray1978notes; @halpern1990knowledge, §4]. Two divisions of an army are camped on two hilltops, and the enemy waits in the valley between them. If both divisions attack simultaneously, they win; if only one attacks, it is defeated. The two generals can communicate only by messenger. Normally it takes the messenger one hour to get from one camp to the other, but he may get lost in the dark or be captured by the enemy [@halpern1990knowledge, §4].

Suppose general A sends a messenger to tell B "attack at dawn". When B receives the message, he knows A's proposal. But A does not know whether the message was delivered, so A does not know that B knows. B sends a messenger back with an acknowledgment, and when A receives it, A knows that B knows. But B does not know whether the acknowledgment was delivered, so B does not know that A knows that B knows. Halpern and Moses point out that each message the messenger delivers can add at most one level of knowledge about the attack [@halpern1990knowledge, §4].

Now write this process out with possible worlds. Let $\varphi$ be "A proposes to attack at dawn". Assume that the side that receives a message always sends a messenger back with a reply. So odd-numbered messages go from A to B and even-numbered ones from B to A. Once a message is lost there are no further messages, because each message is a reply to the previous one. There are two kinds of worlds. In one, A did not propose: $\varphi$ fails, and there are no messages. In the other, A proposed and exactly the first $d$ messages were delivered. A observes whether he proposed and how many messages he received; B observes only how many messages he received.

In the world "proposed, $d$ delivered", the sender of message $d$ does not know whether it was delivered, and cannot tell "$d$ delivered" from "$d - 1$ delivered". B, having received no message at all, cannot tell "0 delivered" from "A did not propose". So from "$d$ delivered", with A and B in turn unable to tell worlds apart, $d + 1$ steps reach "A did not propose", and there is no shorter path. By the graph reading, $E^d \varphi$ holds, $E^{d+1} \varphi$ does not, and $C \varphi$ never holds. This model is the book's construction for illustration; the simulation checks, for up to 12 messages, that when $d$ messages are delivered exactly $E^d \varphi$ holds. In @fig-cv-acks you can choose which message is lost.

```{figure}
//| figure: cv-acks
//| label: fig-cv-acks
//| fig-cap: "The acknowledgment chain. At the top are the messengers going back and forth between A and B, the first 7 of them; choose which one is lost, and it is drawn as a dashed line ending in a cross, after which there are no more messages. In the middle is the ladder of knowledge, with one more level holding for each message delivered. At the bottom the possible worlds are laid out in a row, \"no proposal\" being the world in which A did not propose; between two adjacent worlds stands the general who cannot tell them apart, and the path from the actual world back to \"no proposal\" is drawn in bold. Whether each level holds is computed from the model in the text."
lost: 3
```

This example uses one particular protocol: reply on receipt. Would another protocol, such as sending several messengers or repeating each message several times, change the result? Halpern and Moses prove a result that does not depend on the protocol [@halpern1990knowledge, §8]. First the notions of a system and of communication that is not guaranteed have to be made precise.

::: {.definition #def-cv-run title="Runs, histories, and communication not guaranteed"}
A **run** of a system is one possible complete course of the system over time from its start, and a system consists of all its possible runs. Time $t$ in run $r$ is a world, written $(r, t)$. The **history** of agent $i$ at $(r, t)$ is its initial state together with the sequence of messages it has sent and received up to, but not including, time $t$. When an agent has a clock, its history also includes the readings of that clock. Agents act according to a deterministic protocol: which messages an agent sends, and when, is determined by its history.

A run $r'$ **extends** $(r, t)$ if every agent's history at every time no later than $t$ is the same as in $r$. **Communication is not guaranteed** in a system if both of the following hold:

- **NG1** For every run $r$ and time $t$, there is a run that extends $(r, t)$, has the same initial state and clock readings as $r$, and in which no message is received from $t$ on.
- **NG2** If, in run $r$, agent $i$ receives no message in the interval $(t', t)$, then there is a run $r'$ that extends $(r, t')$ and has the same initial state and clock readings as $r$. In $r'$, the history of $i$ up to time $t$ is the same as in $r$, and no agent other than $i$ receives a message in $[t', t)$.
:::

These definitions are taken from §5 and §8 of @halpern1990knowledge. NG1 says that it is always possible that from some point on no messages are received. NG2 says that when an agent has received no message, it cannot rule out that none of the messages it sent were received [@halpern1990knowledge, §8]. In the acknowledgment chain, a run is the complete course of "A proposed and the first $d$ messages were delivered". NG1 says that all messages after any given time may be lost. NG2 says that if B, after sending message 2, never receives message 3, he cannot rule out that message 2 was never delivered at all. In such a run A did not receive message 2, yet B's history is the same as now.

Below, knowledge is defined by @def-cv-knowledge, with each agent observing its own history. Write $C_G$ for common knowledge among the members of a group $G$ only: in @def-cv-knowledge, $E$ is taken over the members of $G$ only.

::: {.lemma #lem-cv-same-history title="Same history, same common knowledge"}
Let $i$ be a member of group $G$. If $i$ has the same history in the worlds $(r, t)$ and $(r', t')$, then $C_G \varphi$ is either true in both worlds or false in both.
:::

::: {.proof}
Since $i$ cannot tell the two worlds apart, an edge labeled $i$ joins them. So in the graph whose edges are those of the members of $G$, they lie in the same connected component. Whether $C_G \varphi$ holds depends only on this connected component.
:::

::: {.theorem #thm-cv-lossy title="Communication that is not guaranteed produces no common knowledge (Halpern and Moses)"}
Suppose that communication in a system is not guaranteed (NG1 and NG2 of @def-cv-run hold), that agents act according to deterministic protocols, and that knowledge is defined by @def-cv-knowledge, with each agent observing its own history. Let the group $G$ have at least two agents. Let $r$ be a run, and let $r^-$ be another run with the same initial state and the same clock readings as $r$, in which no message is received up to time $t$. Then for every fact $\varphi$, $C_G \varphi$ holds at $(r, t)$ if and only if it holds at $(r^-, t)$.
:::

::: {.proof}
Fix $t$ and $r^-$; all runs mentioned below have the same initial state and clock readings as $r^-$. The proof is by strong induction on the number $d$ of messages received in $r$ before time $t$. Assume that the conclusion holds for every run in which fewer than $d$ messages are received, and show that it holds for $r$.

$d = 0$: in $r$ and $r^-$ no message is received up to $t$, and the initial states and clock readings are the same. So under the deterministic protocol each agent also sends the same messages. Hence every agent of $G$ has the same history at $(r, t)$ and at $(r^-, t)$, and the conclusion follows from @lem-cv-same-history.

$d \ge 1$: let $t' < t$ be the last time before $t$ at which a message is received in $r$, and pick any one message received at $t'$. Since $G$ has at least two agents, pick an agent $i$ of $G$ that is not the receiver of this message. Agent $i$ receives no message in $(t', t)$, so by NG2 there is a run $r'$ that extends $(r, t')$. In it, the history of $i$ up to $t$ is the same as in $r$, and no other agent receives a message in $[t', t)$. The chosen message is not received in $r'$, so fewer than $d$ messages are received in $r'$ before $t$. By the induction hypothesis, $C_G \varphi$ holds at $(r', t)$ if and only if it holds at $(r^-, t)$. Agent $i$ has the same history at $(r, t)$ and $(r', t)$, so by @lem-cv-same-history, $C_G \varphi$ is either true at both or false at both. Together these give the conclusion.
:::

This is Theorem 5 in §8 of @halpern1990knowledge. The proof follows the original, except that their lemma is replaced by the graph formulation of @lem-cv-same-history and the induction is written as a strong induction. The original theorem holds for more general ways of assigning knowledge: it suffices that what each agent knows is determined by its history and that only true things are known.

The theorem says that where communication is not guaranteed, a fact can become common knowledge only if it would also become common knowledge with no messages at all. It does not say that nothing can become common knowledge. If there is a global clock that all agents can read, then at 5 o'clock it becomes common knowledge that it is 5 o'clock [@halpern1990knowledge, §8]. What it says is that messages by themselves do not bring common knowledge. The next result connects it with the attack.

::: {.proposition #prop-cv-attack title="Simultaneous attack requires common knowledge (Halpern and Moses)"}
Generals A and B each act according to a deterministic protocol: which messages a general sends and when, and when he attacks, are determined by his history and his clock reading. A general cannot tell two worlds apart if and only if his history is the same in both. Suppose the protocol is **correct**: at any time in any run, if one general is attacking, so is the other. Then whenever the two generals are attacking, "both generals are attacking" is common knowledge.
:::

::: {.proof}
Let $\chi$ be "both generals are attacking". The first step is to show that in every world, $E \chi$ holds whenever $\chi$ holds. Suppose $\chi$ holds at $(r, t)$, and take any world $(r', t')$ in which A has the same history as at $(r, t)$. A's actions are determined by his history; he attacks at $(r, t)$, so he also attacks at $(r', t')$. The protocol is correct, so B is also attacking at $(r', t')$, and $\chi$ holds there. This shows that $K_A \chi$ holds at $(r, t)$. Likewise $K_B \chi$ holds, so $E \chi$ holds. Since $E(\chi \wedge \chi)$ is just $E \chi$, the induction rule of @lem-cv-fixpoint shows that $C \chi$ holds whenever $\chi$ holds.
:::

::: {.corollary #cor-cv-attack title="Coordinated attack is impossible (Halpern and Moses)"}
Under the conditions of @prop-cv-attack, suppose that communication between the generals is not guaranteed and that in a run in which no message is delivered neither general attacks. Then every correct protocol guarantees that neither general ever attacks.
:::

::: {.proof}
Take any run $r$. By NG1 (with $t = 0$), there is a run $r^-$ with the same initial state and clock readings as $r$ in which no message is ever received. In $r^-$ neither general attacks, so $\chi$ holds nowhere, and neither does $C \chi$. By @thm-cv-lossy, $C \chi$ holds at no time of $r$; by @prop-cv-attack, neither general attacks in $r$.
:::

These two results are Proposition 4 in §7 and Corollary 6 in §8 of @halpern1990knowledge. In the muddy children puzzle, when $k$ children are muddy, $E^k \varphi$ is enough for the children to act [@halpern1990knowledge, §3]. Coordinated attack shows that this is not always so. When the first $d$ messages are delivered, $E^d \varphi$ holds, and $d$ can be arbitrarily large. But simultaneous attack requires common knowledge; nothing less will do [@halpern1990knowledge, §8].

Consider again what these results use:

- NG2: an agent that has received no message cannot rule out that none of its messages were received. The proof of the theorem uses only NG2, not NG1 [@halpern1990knowledge, §8]; the corollary uses NG1 to find a run without messages. When delivery is guaranteed and its timing is known exactly, common knowledge can be attained; see @sec-cv-limits.
- Delivery time is not among the conditions. If a messenger who arrives always arrives within an hour, NG1 and NG2 still hold, and so does the conclusion (the book's reading of the theorem's conditions). Coordinated attack is impossible because messages may be lost; asynchrony is not needed. On the other hand, when messages are always delivered but there is no upper bound on how long delivery takes, common knowledge is likewise unattainable [@halpern1990knowledge, §8]; see @sec-cv-limits.
- The group has at least two agents: the proof has to find a member other than the receiver of the last message.
- Knowledge depends only on history: @lem-cv-same-history uses this.
- The protocol is deterministic: the first step of the theorem's proof and @prop-cv-attack use this, but only to keep the presentation simple. Halpern and Moses say that the definitions and results can be extended to nondeterministic and probabilistic protocols in a straightforward way [@halpern1990knowledge, §5]. So a protocol that uses chance cannot guarantee a simultaneous attack either.
- The corollary also uses "no messages, no attack"; otherwise the two sides could agree in advance to attack no matter what. It also uses "simultaneous"; for what happens when this is relaxed, see @sec-cv-limits.

The proof uses neither the probability that a message is lost nor any detail of the protocol.

::: {.case title="When Moot's replicas switch to a new message format"}
Moot is the example that runs through this book, a fictional open-source distributed key-value store (@sec-prologue-case). Suppose the messages between any two replicas of Moot use some format, and a new version is to switch to another format that the old version cannot read. The most direct requirement is that the two replicas switch together at the same moment, since the other side cannot read the messages sent by the side that switches first. This is exactly the "simultaneous attack" of @prop-cv-attack. Suppose the channel between the two replicas may lose messages, and the moment of switching can be arranged only by exchanging messages. Then @cor-cv-attack shows that no method can guarantee it. What can be done is to give up "simultaneous". First make every replica able to read both formats; then let a replica start writing the new format only after it has learned that the other side can read it. The second step needs only that one replica know one fact about the other. A single reply from the other side, once delivered, is enough, and no common knowledge is needed. The cost is a period during which both formats are in use, and the reading side must recognize both.
:::

@sec-im-two-generals gives its own argument for the impossibility of coordinated attack.

## Limits: people act on approximate common knowledge {#sec-cv-limits}

How strict is this conclusion? And what do people rely on when they coordinate every day?

**Uncertainty about time also blocks common knowledge.** When messages may be lost, @thm-cv-lossy holds even if delivery time has an upper bound (see @sec-cv-lossy). When delivery is guaranteed but delivery time has no upper bound, NG2 still holds. The proof of @thm-cv-lossy uses only NG2, so communication again does not bring common knowledge [@halpern1990knowledge, §8]. An example of Halpern and Moses shows that an upper bound on delivery time is not necessarily enough either [@halpern1990knowledge, §8]. Suppose a message is always delivered, taking either 0 time or exactly $\varepsilon$; both are possible, this is common knowledge, and the message does not state when it was sent. Then each further level of "the sender knows that the receiver knows" costs another $\varepsilon$ of waiting, and "the message has been sent" never becomes common knowledge. The situation is different if delivery takes exactly $\varepsilon$ and this is common knowledge, or if there is a global clock and the message states when it was sent. Then the sending becomes common knowledge $\varepsilon$ after the message is sent.

**Strictly speaking, common knowledge cannot be attained in practice.** Halpern and Moses claim that essentially all practical systems have some inherent temporal uncertainty. There is always some uncertainty about the precise instant at which each agent starts functioning and about exactly how long each message takes [@halpern1990knowledge, §8]. They prove that in a system with such temporal imprecision, a fact is common knowledge at some time if and only if it was common knowledge at the start. So, strictly speaking, practical systems cannot attain common knowledge: a fact that is not common knowledge at the start never becomes common knowledge later. They also say that, strictly speaking, even people cannot attain common knowledge of any new fact. There is always some uncertainty about exactly when each child comes to understand the father's statement, so the statement never becomes common knowledge.

**Weaker variants.** Halpern and Moses argue that common knowledge corresponds to absolutely simultaneous coordination, which is more than many applications need [@halpern1990knowledge, §9]. They relax "everyone knows" in the equation $X = E(\varphi \wedge X)$ and define each variant as the greatest solution of the resulting equation [@halpern1990knowledge, §11]. "Holds nowhere" also satisfies such an equation, so "greatest" cannot be left out. Replacing "everyone knows" with "within some interval of length $\varepsilon$ containing the current time, everyone comes to know at some point" gives **ε-common knowledge**. It corresponds to actions performed within $\varepsilon$ of one another. Replacing it with "everyone knows at some time during the run" gives **eventual common knowledge**. It corresponds to events that eventually take place at every site.

Over a channel that may lose messages, messages do not bring these either. If such a variant never holds in a run without messages, then however successful the communication, it never holds in runs with the same initial state and clock readings [@halpern1990knowledge, §11]. Now suppose that neither general attacks when no message is delivered. Then a protocol that guarantees "if one side attacks, the other eventually attacks" can only be one in which neither attacks. But these variants are not unattainable. Halpern and Moses construct a system in which messages may be lost. In it, some fact is ε-common knowledge when not a single message has been received, and successful communication can even prevent this.

**Finitely many acknowledgments may be as good as none.** Rubinstein's electronic mail game puts the acknowledgment chain into a problem that calls for action [@rubinstein1992electronic; @vanderschraaf2022common, §5.1]. Alice and Bob want to have dinner together at whichever branch of a restaurant a chef is working at that day. The chef alternates between two branches, one of which is in a hotel, and only Alice knows which branch the chef is at today. Whoever goes alone to the hotel branch not only misses dinner but must also pay an exorbitant parking fee, so going to the other branch is the safe choice. They prearrange that Alice sends an e-mail only if the chef is at the hotel branch. Every e-mail received is answered automatically with a confirmation, and each e-mail has a small probability of being lost. The confirmations therefore stop after finitely many stages with probability 1, and the two never attain common knowledge, though they can have many levels of "knowing". Take any finite number of confirmations. Rubinstein shows by induction that for Alice and for Bob alike, going to the other branch is the only choice that maximizes expected payoff. That is, given merely "almost" common knowledge, the two choose as if no communication had occurred at all. He also notes that this result runs against intuition.

**Common high-probability belief can support approximate equilibria.** Monderer and Samet replace "knows" with "believes with probability at least $p$", meaning that the probability of the event, given a person's information, is at least $p$. Stacking this level upon level in the manner of common knowledge gives **common p-belief** [@monderer1989approximating; @vanderschraaf2022common, §5.2]. Take the electronic mail game, and suppose the two have common p-belief, for sufficiently high $p$, about which branch the chef is at. Monderer and Samet show that there is then an approximate equilibrium in which both go to the branch where the chef is. Approximate means that before either receives any information, no one expects to gain more than a very small amount by deviating from it. Once each person's own information is taken into account, this no longer holds. From this Vanderschraaf and Sillari conclude that prospects for coordination can sometimes improve dramatically when people rely on their common beliefs as well as their mutual knowledge [@vanderschraaf2022common, §5.2].

**Acting as if there were common knowledge.** In the muddy children puzzle, even though simultaneity may not be attainable, one still wants to assume that the children have common knowledge of the father's statement. Halpern and Moses give a condition under which such an assumption is safe, called **internal knowledge consistency**. It is met when no agent ever obtains information from within the system that contradicts the assumption [@halpern1990knowledge, §13]. Lewis takes another route. His analysis is not about the infinitely many levels of belief that people actually hold, but about "reason to believe". A finite set of conditions can generate the infinite series of reasons [@lewis1969convention; @vanderschraaf2022common, §2.2].

**What this chapter's models leave out.** In this chapter's coordination problems, the participants want exactly the same outcome, and their judgments are all correct. The children see clearly and tell the truth, and the generals worry only about falling out of step. How to reach a common decision when interests conflict is the question of @sec-part-preference; how to combine several judgments when they may be wrong is the question of @sec-part-truth.

## Further reading {#sec-cv-reading .unnumbered}

- @halpern1990knowledge is the basis of the second half of this chapter. Its §§2–4 cover the muddy children and coordinated attack, §7 and §8 contain this chapter's theorems, and §11 covers ε-common knowledge and eventual common knowledge.
- @vanderschraaf2022common is the entry "Common Knowledge" in the *Stanford Encyclopedia of Philosophy*. It sets side by side the definitions of common knowledge given by Lewis, Aumann, and others, and its §5 covers the electronic mail game and common p-belief.
- @rescorla2024convention is the entry "Convention" in the same encyclopedia. It runs from Lewis's definition to the criticisms of it and to models of how conventions are selected and how they evolve.
- @aumann1976agreeing is only 4 pages long; the theorem, the proof, the counterexample, and the coin example are all in its text.
- @chwe1998culture is the article version of Chwe's argument and contains the bus example, the circles, and the advertising data; @chwe2001rational is his book-length treatment of the same subject.

## Exercises {#sec-cv-exercises .unnumbered}

::: {.exercise #exr-cv-two title="The father says 'at least two'"}
In the muddy children puzzle, suppose the father says "At least two of you have mud on your heads". The statement is true, $k \ge 2$ children are muddy, and everything else is as before. At which question do the muddy children answer "yes"? Give the reason in terms of the worlds ruled out. You can compare this with the case in which the father says "at least one" in @fig-cv-muddy.

::: solution
At question $k - 1$. The father's statement rules out every world in which fewer than two children are muddy. In a world in which exactly two children are muddy, each muddy child sees only one muddy child. The world "only one child is muddy" has been ruled out, so that child can answer "yes" at question 1. If the answers actually heard are all "no", the worlds in which exactly two children are muddy are ruled out. Likewise, if the answers to question 2 are all "no", the worlds in which exactly 3 children are muddy are ruled out, and so on. With $k$ muddy children, the first $k - 2$ questions rule out the worlds in which at most $k - 1$ children are muddy. Each muddy child was considering one other possibility: that the child is clean and only $k - 1$ children are muddy. At question $k - 1$ this has been ruled out, and the child answers "yes". The tests check this answer for every case with $n \le 7$.
:::
:::

::: {.exercise #exr-cv-mixed title="A mixed equilibrium when one place is better"}
In @tbl-cv-game take $x = 2$, $y = 1$, $z = 0$: both would rather meet at the station. Find each player's probability of going to the station in the mixed equilibrium, the probability that they meet, and each player's expected payoff. Compare them with the two pure-strategy equilibria. You can check the result in @fig-cv-game.

::: solution
By @eq-cv-mixed, $s^* = (1 - 0) / ((2 - 0) + (1 - 0)) = 1/3$. The probability of meeting is $(1/3)^2 + (2/3)^2 = 5/9$. The expected payoff is $(1/3)^2 \times 2 + (2/3)^2 \times 1 = 2/3$. It can also be computed this way. When the other goes to the station with probability $1/3$, going to the station yields an expected payoff of $2 \times 1/3 = 2/3$ and going to the square $1 \times 2/3 = 2/3$. The two are equal, which is exactly the condition for a mixed equilibrium. The payoffs of the two pure-strategy equilibria (X, X) and (Y, Y) are 2 and 1, both higher than $2/3$. In the mixed equilibrium the better place is visited less often. Precisely because meeting at the station pays more, the other must go to the station less often for the two places to be equally good for oneself. The tests check these numbers.
:::
:::

::: {.exercise #exr-cv-ack title="Message 4 is lost"}
In the acknowledgment chain of @sec-cv-lossy, the first 3 messages are delivered and message 4 is lost. Does $K_B K_A K_B \varphi$ hold? What about $K_A K_B K_A K_B \varphi$? Write out the path from the actual world to "A did not propose", noting at each step who cannot tell the two worlds apart. You can check your answer in @fig-cv-acks.

::: solution
The actual world is "proposed, 3 delivered". Message 3 was sent by A, and A cannot tell "3 delivered" from "2 delivered". Message 2 was sent by B, and B cannot tell "2 delivered" from "1 delivered". Message 1 was sent by A, and A cannot tell "1 delivered" from "0 delivered". B, having received nothing, cannot tell "0 delivered" from "A did not propose". This path has 4 steps, so $E^3 \varphi$ holds and $E^4 \varphi$ does not. $K_B K_A K_B \varphi$ holds: B received message 3, so he knows that A received message 2, and therefore knows that A knows that B knows $\varphi$. $K_A K_B K_A K_B \varphi$ does not hold: A considers it possible that only 2 messages were delivered. In that world B did not receive message 3, so $K_B K_A K_B \varphi$ does not hold there. The tests check these conclusions.
:::
:::
