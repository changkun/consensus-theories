---
status: done
synopsis: "After a decision, the people who lost are still there: they can comply, protest, or leave. Why would they comply? This chapter takes three answers: they believe the deciders have the right to decide, they took part in the procedure, or they may win next time. It then looks at how far surveys and experiments support them."
brief:
  question:
    - "Why would a person accept a decision they oppose?"
  ideas:
    - "Weber: people obey for many reasons. One is the belief that whoever gives the order has the right to do so, and he tells three kinds of this belief apart (@sec-lg-weber)."
    - "Luhmann: a procedure can make people ready to accept a decision before they know what it will be, whether or not the arguments are right (@sec-lg-procedure)."
    - "Przeworski: losers stay within the rules when they may gain something there before long, and little outside them. This book writes this as a small inequality (@sec-lg-losers)."
    - "After dealing with the police or a court, people's later view of the authorities goes with whether the procedure was fair more than with whether the outcome was good for them (@sec-lg-justice)."
  evidence:
    - "**Survey:** In 163 elections in 51 countries, winners are on average more satisfied than losers with how democracy works. One analysis finds a smaller gap where democracy is of higher quality (@sec-lg-losers)."
    - "**Survey:** In New York the same people were interviewed twice. Even with their earlier view taken into account, those who found the procedure fairer found the police more legitimate (@sec-lg-justice)."
    - "**Experiment:** A randomized trial changed how police officers behaved, yet residents of the two groups of streets did not differ significantly in how legitimate they found the police (@sec-lg-justice)."
  open:
    - "**Disputed:** Does fair procedure cause legitimacy, or only go with it? Are winners more satisfied because their party governs? A study of three elections found no such effect (@sec-lg-losers, @sec-lg-justice)."
    - "**Limit:** Legitimacy here is what people believe, which can be measured; it is not a duty to obey. Which to aim for when legitimate procedure and correct outcomes conflict is still open (@sec-lg-tension, @sec-lg-limits)."
sources:
  - "Weber 1922"
  - "Peter 2023"
  - "Luhmann 1969"
  - "Machura 2017"
  - "Przeworski 1991"
  - "Przeworski 2019"
  - "Przeworski, Rivero, Xi 2015"
  - "Przeworski 2014"
  - "Anderson et al. 2005"
  - "Nadeau, Daoust, Dassonneville 2023"
  - "Daoust et al. 2024"
  - "Tyler 2006"
  - "Tyler 1997"
  - "Tyler, Fagan 2008"
  - "Nagin, Telep 2017"
  - "Weisburd et al. 2022"
  - "Estlund 2008"
---
# Legitimacy: why losers accept the outcome {#sec-legitimacy}

@sec-agenda asked which matter is discussed first. Discussion leads to a decision, and a decision has losers. A contributor whose patch has been rejected is still in the project. They can comply with the decision, object in public, or leave. The protocol of @sec-paxos gives the losing side no such choice. There, a proposer's own value is not necessarily the one decided. An acceptor in the majority that replies to it may already have accepted a proposal. The proposer's proposal in this round then carries the value of the highest-numbered of those accepted proposals, not its own (@sec-px-protocol). Once a value is decided, every later proposal with a higher number can only carry that value (@sec-px-safety). The protocol's properties constrain only the decided value. A value that is not decided has no guarantee at all, and the process that proposed it goes on following the protocol.

Political science and sociology connect losers' acceptance of an outcome with the concept of legitimacy: roughly, people hold that those who decide have the right to do so. This chapter first looks at how sociology defines it. It then asks where it comes from: from people's beliefs about those who rule, from procedure itself, or from expectations about the next round. Next it asks how far surveys and experiments support each of these accounts. Last, it looks at the tension between legitimacy and epistemic democracy, the view of @sec-jury that values democracy for reaching correct decisions.

## The losers remain {#sec-lg-problem}

Every decision taken over a disagreement produces losers: the minority in a vote, the side whose proposal is rejected, the party that loses office in an election. Losers have roughly three courses open to them. They can comply, acting on the decision and contending again in the next round. They can use voice: protest, appeal, or bring the matter up again. Or they can exit, leaving the group or taking some of its members with them to start anew. Voice and exit are Hirschman's terms, defined in @sec-vx-exit; exit and forking are the subject of @sec-exit (@sec-vx-fork). This chapter asks only about the first course: why would a person comply with a decision they oppose?

For a decision mechanism used again and again, this question cannot be avoided. The book by Anderson et al. studies the losers of elections. Its abstract states the problem thus: democratic elections are designed to create unequal outcomes, so that some win and others lose. If the losers do not consent to their loss, this can seriously threaten how well democratic regimes work and, in the end, whether they survive [@anderson2005losers]. In an organization where every rejection brings resistance or departure, decisions are also hard to sustain (the book's inference).

Complying is not agreeing. A person can act on a decision while still believing they are right. The literature gives three kinds of answer to why they do so, and this chapter takes them in turn. The first is belief: they believe that whoever made the decision had the right to make it, and Weber calls this belief in legitimacy (@sec-lg-weber). The second is procedure: they took part in a procedure, and the procedure itself makes the outcome hard to deny afterward, as Luhmann argues (@sec-lg-procedure). The third is calculation: accepting this defeat and waiting for the next round pays better than overturning the outcome by means outside the institutions. Overturning it in this way is called subversion for short below. This is Przeworski's explanation for electoral losers (@sec-lg-losers). How much empirical support each of these answers has is the subject of the second half of @sec-lg-losers and of @sec-lg-justice.

The example in this chapter is again Moot, this book's fictional open-source distributed key-value store (@sec-prologue-case). In the prologue, a contributor wrote a new storage engine, so large that for a while nobody had time to review it. @sec-ag-streams imagined that after a data loss the engine was finally reviewed. Suppose the review concludes that it will not be merged into the main branch (this scenario is constructed for teaching). That contributor is this chapter's loser. Will they accept the conclusion, argue it again and again in the discussion forum, or leave? @sec-lg-justice comes back to them after going through the survey results.

## Three types of legitimate domination {#sec-lg-weber}

Weber's discussion of legitimacy starts from **domination** (Herrschaft). He defines domination as a chance: the chance that specific commands (or all commands) will find obedience within an identifiable group of people. Not every chance of exercising power or influence over others counts as domination. In the individual case, the motives for submitting to domination can vary widely, from dull habituation to pure calculation of means and ends [@weber1922wirtschaft, p. 122].

Weber then turns to the bond between the ruler and the administrative staff (Verwaltungsstab). Several motives can make up this bond: custom, interest, pure feeling, or a purely value-rational motive, one that serves a value for its own sake. None of these alone is a reliable basis for domination; normally a further element is added, **belief in legitimacy** (Legitimitätsglaube). As all experience shows, no domination voluntarily (freiwillig) relies only on motives of material interest, feeling, or value to keep itself in being. Every domination instead tries to awaken and cultivate belief in its "legitimacy" (Legitimität). Different claims to legitimacy go with fundamentally different types of obedience, types of administrative staff, and ways of exercising domination, and with different effects. He therefore distinguishes the types of domination by the claim to legitimacy typical of each [@weber1922wirtschaft, p. 122].

What he calls **obedience** (Gehorsam) is exactly what a loser has to do. Those who obey act, in essentials, as if they had made the content of the command the rule of their own conduct for its own sake. They do so only because of the formal relation of obedience, "without regard to his own view of the value or lack of value of the command as such" (ohne Rücksicht auf die eigene Ansicht über den Wert oder Unwert des Befehls als solchen) [@weber1922wirtschaft, p. 123]. Obedience does not always spring from belief in legitimacy. In the same place Weber says that the legitimacy of a domination, too, can only be regarded as a chance. It is the chance that the domination is held to be legitimate, and treated as such in practice, to a relevant degree. People are far from always submitting out of this belief. Individuals or whole groups may feign submission for reasons of opportunity, practice it out of material self-interest, or accept it as unavoidable out of individual weakness and helplessness [@weber1922wirtschaft, p. 123]. So the fact that people obey does not yet show that they believe the domination to be legitimate.

Weber goes on: "There are three pure types of legitimate domination." (Es gibt drei reine Typen legitimer Herrschaft.) Their legitimacy rests primarily on beliefs of three kinds: rational, traditional, and charismatic [@weber1922wirtschaft, p. 124]. The rational kind is belief in legality (Legalität), that is, belief that the enacted orders are lawful. Legitimacy and legality are two different words here: legal domination is held to be legitimate because people believe that it is lawful. @tbl-lg-weber sets out the three types as Weber states them.

::: {.table #tbl-lg-weber title="Weber's three types of legitimate domination (translated from Weber, p. 124)"}
| Type | The belief on which legitimacy rests | What is obeyed |
|---|---|---|
| Legal (legale Herrschaft) | Rational: belief that the enacted orders are lawful, and that those called by these orders to exercise domination have the right to give directives | The legally enacted, impersonal, objective order, and the superiors it designates; by virtue of the formal legality (formale Legalität) of their directives, and within their scope |
| Traditional (traditionale Herrschaft) | Traditional: the everyday belief in the sanctity of traditions valid since time immemorial, and in the legitimacy of those called to authority by them | The person of the master, called by tradition and bound by it; out of piety (Pietät), within the range of what is customary |
| Charismatic (charismatische Herrschaft) | Charismatic: extraordinary devotion to the sanctity, heroism, or exemplary character of a person, and to the orders revealed or created by that person | The charismatically qualified leader as such; by virtue of personal trust in his revelation, heroism, or exemplary character, within the range in which belief in his charisma holds |
:::

The three are **ideal types** (Idealtypen): types fixed in as pure a form as possible for the sake of clear concepts. They are not a classification of reality. Weber himself says that none of the three usually occurs in history in a truly "pure" (rein) form. This does not prevent concepts from being fixed in as pure a form as possible. For empirical historical work the typology has only one advantage, he says, though one often not to be underrated. In the individual case it can point out which elements of a form of domination belong to, or come close to, which type. To believe that the whole of historical reality could be "captured" (einfangen) in this scheme of concepts is as far from his intention as anything could be [@weber1922wirtschaft, p. 124]. Moot's maintainers can decide what is merged. Their say may rest on the governance rules the project has written down, on the way things have always been done, or on the founder's personal reputation. The first comes close to the legal type, the second to the traditional, and the third to the charismatic. A real project most likely has all three (the book's inference).

Weber's legitimacy is a descriptive concept. The entry "Political Legitimacy" in the *Stanford Encyclopedia of Philosophy* explains the distinction. In the descriptive sense, legitimacy refers to people's beliefs about political authority. Weber's account appeals to no normative standard, that is, to no standard of what ought to be (the entry also notes that this point is read in different ways). For him, to say that a regime is legitimate means that its participants hold certain beliefs about it. He uses legitimacy to explain social behavior. Belief in a social order produces regularities that are more stable than those produced by the pursuit of self-interest or by habitual rule-following. Legitimacy in the normative sense, by contrast, is a benchmark of whether political power is acceptable and can be justified [@peter2023political, §1]. The entry cites Beetham's objection to a purely descriptive concept. In his words, a power relationship is "not legitimate because people believe in its legitimacy, but because it can be justified in terms of their beliefs" [@peter2023political, §1].

Unless stated otherwise, legitimacy in this chapter is meant in the descriptive sense: whether people believe and whether they accept, both of which can be surveyed and measured. Whether a domination deserves to be obeyed is a normative question, and this chapter does not answer it (@sec-lg-limits).

## Procedure itself produces legitimacy {#sec-lg-procedure}

Weber asks what people believe. Luhmann's *Legitimation durch Verfahren* (legitimation by procedure) [@luhmann1969legitimation] puts the question differently. As Machura sums it up, the book starts from this: people's opinions on the content of a decision may diverge widely, yet decisions are accepted as a rule. It sets out to explain how procedure, as a social mechanism, brings this about [@machura2017legitimation, p. 332]. The account below follows Machura's summary of the book and his quotations from it. Where a citation reads "citing Luhmann", the pages are those Machura gives for the book. He uses the 1983 edition, which he says has the same pages and text as the third edition of 1978 [@machura2017legitimation, p. 332, n. 1]. Machura writes that the book has never been translated into English [@machura2017legitimation, p. 340].

In Machura's summary, Luhmann holds that highly complex, constantly changing modern societies need a basic acceptance (Grundkonsens) that state decisions will, as a rule, be accepted. Otherwise these decisions could not function [@machura2017legitimation, p. 332, citing Luhmann pp. 29–30]. Legitimacy can no longer simply be presupposed as the result of a worldview shared by all; it has to be produced within the political system itself [@machura2017legitimation, p. 332, citing Luhmann p. 30]. Luhmann defines legitimation as "the taking over of binding decisions into one's own decision structure" (Übernahme bindender Entscheidungen in die eigene Entscheidungsstruktur) [@machura2017legitimation, p. 332, citing Luhmann pp. VII–VIII]. What he wants to describe is how procedure, as a social mechanism, makes such decisions possible. It does so independently of "the substantive correctness of arguments" (sachlichen Richtigkeit von Argumenten), on which opinions may diverge widely [@machura2017legitimation, p. 332, citing Luhmann p. 5]. His definition of legitimacy is more direct. Legitimacy is "a generalized readiness to accept decisions whose content is still undetermined, within certain limits of tolerance" (eine generalisierte Bereitschaft, inhaltlich noch unbestimmte Entscheidungen innerhalb gewisser Toleranzgrenzen hinzunehmen) [@machura2017legitimation, p. 338, citing Luhmann p. 28]. The key words are "still undetermined". The acceptance comes before the content is known, so it does not come from endorsing any particular content (the book's inference).

Machura also warns against reading Luhmann as someone who recognizes nothing but procedure. Luhmann calls procedure "the form in which the political system contributes to its own legitimacy" (die Form, in der das politische System zu seiner eigenen Legitimität beiträgt). As Machura explains it, this refers to the way in which the political system, alongside its other sources of legitimacy, helps to produce legitimacy itself. Luhmann does not deny that a decision's correct content, or even merely its widely felt usefulness, is a source of legitimacy. To take him for someone who does would be to misunderstand him [@machura2017legitimation, p. 335, citing Luhmann p. 199].

Machura draws out several mechanisms by which procedure produces this readiness. Legitimation by procedure is a learning process aimed at restructuring expectations: losers learn that their view will not prevail [@machura2017legitimation, p. 332]. A procedure does more than reach a decision. Its function is also "the specification of discontent and the fragmentation and absorption of protests" (die Spezifizierung der Unzufriedenheit und die Zersplitterung und Absorption von Protesten) [@machura2017legitimation, p. 332, citing Luhmann p. 116]. Those who take part in a procedure must take on roles within it [@machura2017legitimation, p. 335, citing Luhmann p. 47]. A procedure works like a funnel: the options narrow step by step until the one who decides reaches a decision [@machura2017legitimation, p. 337, citing Luhmann p. 115]. Since the parties took part "voluntarily" (freiwillig), they must accept the outcome. A party that ran in an election, competed with its rivals, and took part in the debates must submit to the election result. Losers find that, in the course of this communication, they have isolated themselves socially [@machura2017legitimation, p. 337, citing Luhmann pp. 117–118]. Luhmann calls this "the expressive isolation of those affected" (expressive Isolierung der Betroffenen) [@machura2017legitimation, p. 337, citing Luhmann p. 217]. Machura's example: an issue that in the political arena might have mobilized many tenants becomes, before a civil judge, a precisely bounded private dispute between one tenant and one landlord. The losing party can no longer present its cause as a cause shared by all [@machura2017legitimation, p. 337].

The mechanism has preconditions. A procedure must not have its outcome fixed in advance, or it would be mere ritual [@machura2017legitimation, p. 339, citing Luhmann p. 40]. Judges must display independence [@machura2017legitimation, p. 339, citing Luhmann p. 116]. Because the outcome is open and they still have a chance, the parties commit themselves to the procedure and take part in it. In the end they recognize the outcome [@machura2017legitimation, p. 339, citing Luhmann p. 51]. Luhmann calls this uncertainty "the engine of the procedure" (Motor des Verfahrens) [@machura2017legitimation, p. 339, citing Luhmann p. 116]. He also assumes a society in a normal state, in which there is "generalized trust in the system" (generalisiertes Systemvertrauen) [@machura2017legitimation, p. 338, citing Luhmann p. 193].

On this account, accepting is not the same as being persuaded. Luhmann holds that legitimation by procedure works because society expects losers to submit [@machura2017legitimation, p. 338, citing Luhmann p. 34]. Machura gives examples. A party defeated in an election cannot take up arms. Someone who has finally lost a lawsuit will find it hard to rally others to resist its enforcement [@machura2017legitimation, p. 338]. As Machura reports it, the losing side learns when its expectations are disappointed, and must sometimes grit its teeth and accept the outcome. Luhmann mentions only in passing the case in which losers come round and are themselves convinced that they had been wrong [@machura2017legitimation, p. 336, citing Luhmann pp. 33–34, 111–112, 236–237].

This is exactly where critics objected to Luhmann. In their view, only the quality of a decision's content can ground legitimacy [@machura2017legitimation, p. 332]. Machura points out that when the critics said that something as technical as procedure "could not" have a legitimating force of its own, they meant that it "should not". Looking back, Luhmann said that his critics had read too much into the book [@machura2017legitimation, p. 339]. Machura quotes Habermas's rejoinder: "A procedure can only ever legitimate indirectly, by reference to authorities that must themselves be recognized." (Ein Verfahren kann stets nur indirekt, durch Verweisung auf Instanzen, die ihrerseits anerkannt sein müssen, legitimieren.) [@machura2017legitimation, pp. 339–340]

Machura's own conclusion turns the dispute toward empirical research. Later empirical studies, he says, have shown that the fairness of a procedure is pivotal for whether decisions are accepted and whether authorities are legitimate. Procedures must appear fair in order to produce legitimation. He characterizes this development as a move from "legitimation by procedure" to "legitimation by fair procedure" [@machura2017legitimation, p. 331]. The early experimental research he summarizes found that subjects judged a procedure fair even when they lost, as long as they had a chance to express their views [@machura2017legitimation, p. 341]. How this line of research fares when tested outside the laboratory is the subject of @sec-lg-justice.

## Why losers stay {#sec-lg-losers}

Weber and Luhmann discuss the general properties of domination and of procedure. Przeworski narrows the question to elections: democratic elections always have losers, so why do the losers not subvert the outcome?

### A system in which parties lose elections

In his 1991 book Przeworski defines democracy thus: "Democracy is a system in which parties lose elections." The outcomes of the democratic process are uncertain in advance. There are parties, there is competition organized by rules, and there are periodic winners and losers. He adds in a footnote that a party winning elections does not make a system democratic. Democracy flourishes only when there are parties that lose, and when losing is neither a social disgrace nor a crime [@przeworski1991democracy, p. 10]. The account below follows the introduction (pp. 1–10) of his 2019 book *Crises of Democracy*.

There he puts it more briefly: democracy "is simply a system in which incumbents lose elections and leave when they lose" [@przeworski2019crises, p. 5]. An institutional order holds when organizations have incentives to pursue their interests through the institutions, and incentives to "temporarily tolerate unfavorable outcomes". Specifically, conflicts are orderly under two conditions. First, all political forces expect that they may achieve something by pursuing their interests within the institutional framework, now or at least in some not too distant future. Second, they see little to be gained by acting outside it [@przeworski2019crises, p. 7].

He goes on to say that democracy works well when what is at stake in such conflicts is neither too small nor too large. For this point he refers to a technical version written with coauthors [@przeworski2019crises, p. 8; @przeworski2015elections]. When election results make no difference to people's lives, the stakes are too small, and people turn against "das System". When election results inflict intolerable costs on the losers, the stakes are too large, and the losers become willing to resist the government by all means, violent ones included. In his words, "democracy works when something is at stake in elections but not too much is at stake" [@przeworski2019crises, pp. 8–9].

In a blog post, Przeworski is more direct about what losers stand to lose. Incumbents hold elections at the risk of defeat, and yield office after losing, when they believe that their opponents would do the same once in power. He once remarked to a Polish communist reformer that the regime would lose a competitive election. The reply was "what matters is not whether we would win or lose but what we would lose" [@przeworski2014peaceful]. The post sums up his analysis of about 3,000 elections held since 1788. As of 2008, 68 countries had never experienced a peaceful transfer of power between parties as a result of an election. Once such an alternation has occurred, later ones come much more easily (@tbl-lg-alternation). The post counts past alternations within "electoral spells", periods in which elections were held regularly without constitutional breakdowns such as coups or civil wars [@przeworski2014peaceful].

::: {.table #tbl-lg-alternation title="Average number of elections before an alternation of parties (Przeworski's summary in a blog post)"}
| Alternation | Average number of elections needed |
|---|---|
| First | 9 |
| Second | 3.4 |
| Third | 2.3 |
:::

As he explains it, first alternations are rare not only because incumbents are unlikely to lose, but also because they often do not leave office when they do lose. Later alternations are more likely mainly because incumbents are more disposed to expose themselves to competition [@przeworski2014peaceful].

### A minimal formalization

None of the above is written as an inequality. What follows is a minimal formalization that this book constructs to illustrate the argument. It is not Przeworski's model: the notation, the timing, and the payoffs are this book's choices. It keeps only one thing, the loser's comparison between what it expects from staying within the institutions and what it expects from subverting the outcome.

::: {.definition #def-lg-choice title="The loser's choice (the book's formalization)"}
A party has just lost an election (period 0), and makes a single choice.

1. **Accept.** In period 0 it is out of office and gets $L$. Every later period has an election, which it wins with probability $w$, independently each time; a period in office gives $G$, a period out of office gives $L$, and $G > L \ge 0$.
2. **Subvert.** Subversion here stands for any action outside the institutions that takes office regardless of the election result. It costs $c \ge 0$ at once. With probability $r$ it succeeds, and the party holds office forever from period 0 on, getting $G$ each period. With probability $1 - r$ it fails, and the party is shut out for good, getting 0 each period.
3. Each period of delay multiplies a payoff by the discount factor $\delta$, $0 \le \delta < 1$. The party looks only at the expected discounted sum.

The expected discounted values of the two choices are

$$
A = L + \frac{\delta}{1 - \delta}\big(wG + (1 - w)L\big), \qquad D = -c + \frac{rG}{1 - \delta}.
$$

It accepts when $A \ge D$.
:::

Multiplying both sides by $1 - \delta$ and rearranging, the condition for accepting is

$$
rG \le L + \delta w (G - L) + (1 - \delta)c,
\qquad\text{that is}\qquad
r \le r^* = \frac{L + \delta w (G - L) + (1 - \delta)c}{G}.
$$ {#eq-lg-accept}

Since both sides have been multiplied by $1 - \delta$, every term is now a per-period amount. The left side is the expected payoff per period from subverting: the probability of success times the payoff of a period in office. The first two terms on the right together make up the expected payoff per period from accepting, $(1 - \delta)A$. They are the $L$ the party gets even out of office, plus the expected gain from waiting for later elections, $\delta w (G - L)$. The third term, $(1 - \delta)c$, is the one-time cost of subverting converted into a per-period amount. The threshold $r^*$ is the highest probability of successful subversion at which the loser still accepts; when $r^* \ge 1$, the loser accepts however likely subversion is to succeed.

::: {.example .trace #ex-lg-example title="A numerical example"}
Take $G = 10$, $L = 4$, $w = 0.4$, $\delta = 0.9$, $c = 2$, $r = 0.3$.

- Accept: the expected payoff in each later period is $0.4 \times 10 + 0.6 \times 4 = 6.4$, and $\delta/(1 - \delta) = 9$, so $A = 4 + 9 \times 6.4 = 61.6$.
- Subvert: $D = -2 + 0.3 \times 10 / 0.1 = 28$.
- Threshold: $r^* = (4 + 0.9 \times 0.4 \times 6 + 0.1 \times 2)/10 = 0.636$. Since $r = 0.3$ is below the threshold, the loser accepts.
:::

Changing one quantity can reverse the conclusion. @tbl-lg-variations lists several changes (the book's calculation, fixed by tests).

::: {.table #tbl-lg-variations title="Changing one or two quantities in @ex-lg-example (the book's calculation)"}
| Change | $A$ | $D$ | The loser's choice |
|---|---|---|---|
| None | 61.6 | 28 | Accept |
| $w = 0$ | 40 | 28 | Accept |
| $L = 0$ | 36 | 28 | Accept |
| $L = 0$, $w = 0.1$ | 9 | 28 | Subvert |
| $r = 0.7$ | 61.6 | 68 | Subvert |
:::

```{figure}
//| figure: lg-compliance
//| label: fig-lg-compliance
//| fig-cap: "The loser's choice (the book's formalization, @def-lg-choice). The horizontal axis is the probability w of winning each later election, and the vertical axis the probability r that subversion succeeds. The solid line is the threshold r*(w). In the region below the line, labeled accept, the expected value of accepting is no less than that of subverting; in the hatched region above it, labeled subvert, the expected value of subverting is greater. A hollow circle marks the threshold at the current w. The filled dot is the current (w, r), and the two bars below compare, at this point, the expected value A of accepting with the expected value D of subverting. The default state is @ex-lg-example. Six sliders change w, r, G, L, c, and δ; clicking the plane also sets w and r."
```

Several properties of @eq-lg-accept can be read off @fig-lg-compliance (the book's calculation, all checked by tests).

- The threshold rises with $w$ (when $\delta > 0$), with $L$, and with $c$. The region of acceptance grows when the chance of winning next time is better, when the party keeps more out of office, and when subversion costs more.
- Raising $G$ while holding $L$ fixed lowers the threshold (when $L$ and $c$ are not both 0). The greater the payoff of office, the more attractive subversion becomes. This points the same way as Przeworski's remark that there must not be too much at stake (the book's inference). When $L$ and $c$ are both 0, $r^* = \delta w$, which does not depend on $G$.
- What the party keeps after losing, $L$, can matter more than its chance of winning. In @ex-lg-example, $L = 4$, and even with $w = 0$, $A = 40$ is still greater than $D = 28$; with $L = 0$ and $w = 0.1$, the loser turns to subversion (for where the switch happens, see @exr-lg-nothing-left). This corresponds to the remark in the blog post about "what we would lose" (the book's inference).
- Patience works in two directions. The larger $\delta$ is, the more the next election is worth waiting for. But the one-time cost of subverting then also weighs less per period. The threshold rises with $\delta$ if and only if $w(G - L) > c$. In the example $w(G - L) = 2.4 > 2$, so more patience raises the threshold; change $c$ to 5, and the direction reverses.
- When $\delta = 0$, $r^* = (L + c)/G$, independent of $w$: later elections do not enter the comparison.

This formalization leaves out a good deal; it is not a complete statement of Przeworski's argument.

1. $w$ is given. In Przeworski's account, whether there is a next election at all depends on whether the winners will yield office when they lose. That in turn depends on what each side believes about the other [@przeworski2014peaceful]. The model has only one loser, and takes the next election for granted.
2. There is only one actor. Subversion takes many people acting together, and the model has no such problem of collective action; the surveys below, for their part, measure individuals, not parties.
3. The actor is risk-neutral and knows all the quantities.
4. The case where too little is at stake is left out. When $G$ is close to $L$, $r^*$ is close to or above 1, and the loser in the model almost always accepts. What Przeworski says, however, is that when elections do not matter, people turn against the whole system [@przeworski2019crises, p. 8].
5. It is purely a calculation of gains and losses. Weber's belief in legitimacy, Luhmann's procedure, and the procedural fairness of the next section play no part in the model.
6. $w$ does not change with the number of defeats; the model has no memory. As the next subsection shows, an abstract in Anderson et al. reports that repeated losing itself changes losers' attitudes.

### The winner-loser gap

The model concerns losers' incentives; the surveys measure losers' attitudes. Anderson et al. study losers with survey data from old and new democracies. The abstract of their book reports that winners and losers tend to differ in their support for the political system, but that this gap is not found everywhere [@anderson2005losers]. Below, this is called the **winner-loser gap**. The abstracts of the chapters report several patterns. A gap usually appears in views on whether elections are fair, how well the political system performs, and whether the government is responsive. Losing elections also appears to diminish support for democratic principles, and losers show a heightened propensity to take part in political protest [@anderson2005winner]. New losers (old winners) become less content with the political system, and new winners become significantly more positive; these differences persist over the whole electoral cycle. Losing once does not immediately undercut losers' attitudes, but after two losses in a row their support begins to erode gradually [@anderson2005dynamics]. In newly democratized and democratizing states the gap is more prominent [@anderson2005winning]. The abstract of another chapter says when losers' views of the political system are less negative (relative to winners'). This is so when electoral rules are more proportional, when there are more veto players (those without whose consent nothing changes), and when power is shared within the political system. Federalism gives losers some say in the system, and so helps make them more positive toward it [@anderson2005political]. Power sharing and veto players are covered in @sec-mg-power-sharing and @sec-vx-veto.

These abstracts give no countries, years, or sizes of the gap. A study by Nadeau, Daoust, and Dassonneville gives these numbers [@nadeau2023winning, pp. 488–492]. The data come from modules 1 to 5 of the Comparative Study of Electoral Systems (CSES). They cover 163 elections in 51 countries between 1996 and 2018, with 190,136 respondents in all. What the study explains is **satisfaction with democracy**. The question asks "On the whole, are you very satisfied, fairly satisfied, not very satisfied, or not at all satisfied with the way democracy works in [country]?" The answers are scored from 0 to 3. Winners are respondents who voted for a party that entered government (one that obtained at least one governmental portfolio). The other two groups are losers, who voted for other parties, and abstainers, who did not vote; winners and losers are both compared with abstainers. The model is a multilevel mixed-effects linear regression. Respondents belong to elections, and elections to countries, and the average satisfaction may differ between countries and between elections (random intercepts). The effects of winning and of losing may also differ between elections (random slopes). The model controls for gender, age, education, income, closeness to a party, economic growth, and income inequality.

The results come in two layers. First, winners score 0.244 points above abstainers and losers 0.049 points above them, so the winners' coefficient is almost five times the losers' [@nadeau2023winning, pp. 490–491, Table 1]. Subtracting one from the other gives a gap of about 0.2 points (the book's calculation). Second, the gap varies with the quality of electoral democracy. The authors measure quality with the electoral democracy index of the Varieties of Democracy (V-Dem) project, whose mean in the sample is 0.82, with a standard deviation of 0.14 [@nadeau2023winning, p. 489]. Model 2 adds interaction terms, which let the effects of winning and of losing vary with this index. The coefficients show that where quality is higher, winners' lead over abstainers is smaller, and losers are more satisfied relative to abstainers. The authors sum it up: compared with low-quality democracies, losers in high-quality democracies are more satisfied with democracy, and winners less so; they call this a **scissors effect** [@nadeau2023winning, p. 491]. By the coefficients of Model 2 in Table 1, losers are less satisfied than abstainers when the index is below about 0.68, and more satisfied above it (the book's calculation). @tbl-lg-gap and @fig-lg-gap are computed from these coefficients.

::: {.table #tbl-lg-gap title="Satisfaction of winners and losers at different qualities of electoral democracy (relative to abstainers, on a scale of 0 to 3)"}
| Electoral democracy index | Winners | Losers | Gap |
|---|---|---|---|
| 0.68 (mean minus one standard deviation) | 0.324 | −0.001 | 0.325 |
| 0.82 (mean) | 0.262 | 0.052 | 0.210 |
| 0.96 (mean plus one standard deviation) | 0.200 | 0.104 | 0.096 |
:::

This book computed the numbers in the table from the coefficients of Model 2 in Table 1 of Nadeau et al. It covers only the range of one standard deviation either side of the sample mean. The article gives no covariances between the coefficients, so no intervals can be computed here. Figure 1 of the article plots the average marginal effects (how much winning or losing changes satisfaction) for each group separately, with 95% confidence intervals.

```{figure}
//| figure: lg-gap
//| label: fig-lg-gap
//| fig-cap: "Satisfaction of winners and losers as the electoral democracy index changes. The horizontal axis is the index; the vertical axis is satisfaction relative to abstainers (on a scale of 0 to 3). Where the index is higher, the two lines are closer together. The coefficients are taken from Model 2 in Table 1 of Nadeau et al.; this book computed the two lines from them. The solid line and filled dot are winners, the dashed line and hollow circle losers, and the vertical segment between the lines is the gap at the chosen index. The band around each line reaches one standard deviation of that group's effect across elections to either side, computed from the random-slope variances in Table 1 (the book's calculation). The winners' band is filled and the losers' band hatched. The bands show the spread across elections; they are not confidence intervals for the estimates. The article gives no covariances between the coefficients. So neither intervals for the estimates nor the spread of the gap across elections can be computed. The gray vertical band is one standard deviation either side of the sample mean, and the thin horizontal line is the level of abstainers. Drag the slider or click the figure to choose an index."
```

The authors ran several robustness checks. They used other indicators of quality. They excluded abstainers and compared winners with losers directly. They added country fixed effects, so as to look only at change over time within each country. None of these changed the conclusions [@nadeau2023winning, p. 492]. When the model was re-estimated leaving out one election at a time, the sizes of the two interaction terms also stayed much the same. The winners' interaction term, however, was not always significant at the 0.05 level [@nadeau2023winning, p. 493]. This is still a correlation in an observational survey. In their discussion the authors also write that earlier research has debated whether the size of the gap depends on the quality of democracy [@nadeau2023winning, p. 493].

Being a winner comes mixed with other things: those who voted for a governing party have also backed a party that many of their compatriots backed. Daoust, Nemčok, Broniecki, and Loewen set out to isolate the effect of winning a place in government itself [@daoust2024reassessing]. They found three elections after which it was highly uncertain who would form the government: Norway in 1997, the Netherlands in 2012, and Iceland in 2017. Some respondents to the post-election surveys were interviewed before the new government was announced, and did not yet know whether they were winners or losers. Others were interviewed after the announcement. With the interview date on the horizontal axis, the authors look for a jump in satisfaction on the day the new government was announced. This is a **regression discontinuity** design whose cutoff is a point in time. A straight line is fitted on each side of the cutoff, within a window whose width is chosen from the data.

The design holds if the timing of the interview is unrelated to the respondents' preferences, and nobody learned the outcome before the announcement. Winners' satisfaction seems to start rising about 20 days before the cutoff. The authors therefore moved the cutoff day by day, from 30 days before the actual date to 30 days after it, and estimated each separately. The results did not fit the hypothesis that people knew in advance [@daoust2024reassessing]. Norway and Iceland used the CSES question above. The Dutch question was worded differently and answered on a scale of 0 to 10. To pool the three samples, satisfaction was put on a common scale in all three datasets and centered on 0.

The results are in @tbl-lg-rd. There was no change in the expected direction. Winners did not become more satisfied; all three estimates for them were instead significantly negative. The estimates for losers were close to 0. The authors sum this up as no discernible effect [@daoust2024reassessing]. They also report statistical power, the probability that such a test detects an effect of a given size. For winners, the power is 0.84 for an effect size of 0.25. For losers, the effect size has to reach about 0.5 for the same power [@daoust2024reassessing].

::: {.table #tbl-lg-rd title="Regression discontinuity estimates for the pooled sample of the three elections (normalized satisfaction, 95% confidence intervals in parentheses), Daoust et al. Table 1"}
| Estimator | Voters for governing parties | Voters for opposition parties |
|---|---|---|
| Conventional | −0.30 (−0.58 to −0.03) | 0.05 (−0.26 to 0.36) |
| Bias-corrected | −0.32 (−0.59 to −0.04) | 0.04 (−0.27 to 0.34) |
| Robust | −0.32 (−0.61 to −0.02) | 0.04 (−0.29 to 0.36) |
| Sample size | 2,037 | 2,628 |
:::

The authors conclude that entering government appears to be only a **proxy** in explaining the winner-loser gap. It goes along with the gap, but does not seem to explain why winners are more satisfied. They also point out that the conclusion is limited to mature democracies with proportional representation, and needs to be tested outside such countries [@daoust2024reassessing].

The two studies were done under different conditions. Nadeau et al. compare the attitudes of winners and losers in 51 countries at some point after an election. Daoust et al. compare people in three countries interviewed shortly before or shortly after they learned their status. An abstract in Anderson et al., for its part, says that the gap persists over the whole electoral cycle. On whether the gap is caused by winning a place in government itself, the studies cited in this chapter disagree.

## Empirical research on procedural justice {#sec-lg-justice}

The winner-loser gap concerns how winning and losing relate to attitudes. Research on **procedural justice** asks something else: among people who have lost in the same way, do attitudes differ with the procedure they went through? These studies measure people's judgments of whether a procedure was fair. Below, such a judgment is called **perceived procedural fairness**, and the concept itself, together with the policing practices aimed at it, is called procedural justice. Tyler's *Why People Obey the Law* [@tyler2006why], first published in 1990, reports his surveys on the question. The account of that study below follows the summary Tyler gave of it in a 1997 article [@tyler1997procedural].

### Tyler's surveys

In Tyler's summary, the study used a panel design, interviewing the same sample of adults repeatedly at different times, and examined six everyday law-related behaviors, such as shoplifting [@tyler1997procedural, p. 220]. He entered respondents' judgments of the risk of being caught into the regression together with morality and legitimacy. Morality was the primary factor shaping law-related behavior, and views about the legitimacy of the law came second. With all three entered at once, the threat of punishment had no independent influence [@tyler1997procedural, p. 222]. Earlier in the article, summarizing the same study, Tyler says that judgments about the certainty of punishment play a minor role [@tyler1997procedural, p. 220]. Legitimacy here means people's feeling that they are obliged to obey the law [@tyler1997procedural, p. 224].

Tyler also cites another set of results from the same book, on respondents' experiences with police officers and judges. He compared the influence of three judgments: whether the outcome was favorable to the respondent, whether the outcome was fair, and whether the procedure was fair. Three things were influenced: feelings after the experience, evaluations of the legal authority involved, and respect for the law (that is, legitimacy). With the three judgments entered into the regression equation at once, the fairness of the procedure had the dominant influence on all three [@tyler1997procedural, pp. 225–226]. When the procedure was fair, people felt positive afterward whatever the outcome; when it was unfair, an unfavorable outcome brought negative feelings [@tyler1997procedural, pp. 227–228]. On what grounds do people judge whether a procedure is fair? The study compared five things: a favorable outcome, voice (having a chance to speak), trust in the authorities' motives, the quality of the treatment received, and the authorities' neutrality. The four that mattered most were trust in motives, quality of treatment, neutrality, and voice [@tyler1997procedural, p. 228]. Elsewhere, citing the same book, the article mentions a study of citizens in Chicago [@tyler1997procedural, p. 230]; it gives neither the sample size nor the years of the interviews.

These results come from respondents' own reports: whether the procedure was fair and whether the outcome was favorable are both as the respondents perceived them. That perceived fairness goes together with trust in the authorities does not, by itself, show which is the cause; the panel survey below returns to this question. A study of federal courts that Tyler cites looks at actual behavior: whether, after mediation, the disputing parties voluntarily accepted the mediation award or went on to a trial. As he reports it, the strongest influence was the judgment of whether the mediation procedure was fair, with a standardized regression coefficient of 0.47. Next came how favorable the outcome objectively was, at 0.20 [@tyler1997procedural, p. 227].

### A two-wave panel survey

The panel survey by Tyler and Fagan in New York spells out both its design and its numbers [@tyler2008legitimacy, pp. 244–246]. The respondents were a random sample of New York City residents, interviewed by telephone through random-digit dialing. Nonwhite residents were oversampled, that is, included in more than their share of the population. The first wave, in 2002, interviewed 1,653 people, with a response rate of 64%. The article says that the second wave was in 2004, and also that it came about a year after the first interview. Among those located and contacted again, the response rate of the second wave was 53% (879 people). The analysis uses only the 830 who still lived in the same neighborhood. Between the two waves, 255 of the 830 (30.7%) had at least one contact with the police. They answered whether the procedure in that contact was fair and whether its outcome was fair. Legitimacy was combined from three sets of questions: the felt obligation to obey the police, trust in the police, and identification with the police. Procedural fairness was split into two aspects, the quality of decision-making and the quality of treatment.

@tbl-lg-panel is the regression for these 255 people. It estimates how second-wave legitimacy depends on first-wave legitimacy and on the procedural fairness and the outcome of this experience. First-wave legitimacy and procedural fairness both have significant effects; the outcome does not. When procedural fairness is split into its two aspects, the quality of treatment matters and the quality of decision-making does not [@tyler2008legitimacy, p. 257, Table 5].

::: {.table #tbl-lg-panel title="Respondents who had contact with the police: regression coefficients (standard errors) for second-wave legitimacy, Tyler and Fagan Table 5. Coefficients without a p value are not significant at the 0.05 level. Both models control for gender, age, education, income, and ethnicity."}
| Independent variable | Model 1 | Model 2 |
|---|---|---|
| Procedural fairness | 0.17 (0.05), p < 0.001 | |
| Quality of decision-making | | 0.00 (0.05) |
| Quality of treatment | | 0.16 (0.05), p < 0.001 |
| Favorability and fairness of the outcome | 0.03 (0.04) | 0.02 (0.04) |
| First-wave legitimacy | 0.47 (0.05), p < 0.001 | 0.46 (0.05), p < 0.001 |
| Adjusted R² | 58% | 58% |
:::

### What such research can show

The two-wave design partly answers a question that a survey done only once cannot. The authors themselves point out that data from a single point in time cannot separate two explanations. Experience may shape judgments of legitimacy, or views of legitimacy may shape judgments of experience [@tyler2008legitimacy, p. 243]. Their conclusion is that, with legitimacy before the experience controlled for, procedural fairness still shapes legitimacy after it [@tyler2008legitimacy, p. 258]. But they also report that first-wave legitimacy is correlated with later judgments of the experience. The more people trusted the police, the fairer they later found the procedure (a correlation of 0.50) and the more favorable the outcome (a correlation of 0.37). Since the contact itself was not observed, they cannot separate two possibilities. One is that people who trust the police deal with them differently, and so really do have better experiences. The other is that the experiences are the same, and they simply see them more positively [@tyler2008legitimacy, p. 256]. Nor do contacts with the police happen at random. The authors estimated each person's probability of contact with the police, the **propensity score**. They did so from first-wave willingness to cooperate, legitimacy, neighborhood conditions, and demographic characteristics, and then weighted by its inverse [@tyler2008legitimacy, pp. 246–247]. Only 46 people had contacts initiated by the police [@tyler2008legitimacy, p. 258].

A review makes this point more plainly. Nagin and Telep's abstract reports that perception-based studies consistently find perceived procedural fairness closely tied to perceived police legitimacy. With only a few exceptions, perceived legitimacy is in turn strongly associated with legal compliance. What has not been established is whether these associations reflect a causal connection. The question is whether policies that change how the police actually treat citizens would change legal compliance and perceived legitimacy [@nagin2017procedural].

Answering that question requires changing actual treatment. Weisburd et al. ran a randomized trial in Tucson, in Cambridge, Massachusetts, and in Houston [@weisburd2022reforming]. In all, 120 crime hot spots were randomly allocated to a procedural justice condition and a standard condition, and 28 officers were randomly assigned. Officers in the procedural justice condition received a 5-day training course of 40 hours in giving people voice, showing neutrality, treating people with respect, and evidencing trustworthy motives. The intervention lasted 9 months in each city.

Residents' views were measured by door-to-door surveys, once before and once after the intervention. Respondents were adults who had lived on the street for at least 3 months, from households drawn at random. They were not selected by whether they had dealt with the police. The response rate before the intervention was 33.53%, and after it 35.84% in Tucson and Cambridge. Because of the COVID-19 pandemic, the survey after the intervention in Houston was done by telephone, with a response rate of 17.01% and only 109 completed interviews.

In Tucson and Cambridge, the survey after the intervention began its sampling with people who had answered the first survey. The main text of the article does not say how many answered both. What the article compares is how residents' average views at each hot spot changed between the two surveys. That change therefore mixes two things: the same people changing their views, and different people answering. The article describes a single way of sampling for both groups of hot spots. This should therefore not tilt the comparison between the groups, unless the people who could be reached again differed from one group to the other (the book's inference).

The results were as follows. The trained officers knew more about procedural justice, behaved more in line with it in the field, and made far fewer arrests. Residents of the procedural justice hot spots were significantly less likely to see the police as harassing people or using more force than necessary. But residents of the two groups did not differ significantly in perceived procedural fairness or in police legitimacy. During the trial, crime incidents in the procedural justice hot spots showed a significant relative decline of 14%. Comparing the period after the intervention with the period before, the relative decline was 10%, but not significant. The authors call this benefit modest, and found only in data on crime incidents. For the lack of change in legitimacy they offer one possible explanation: untrained patrol officers were still answering calls on these streets. Procedural justice policing rests on what is called the process model of police legitimacy: when the police act more fairly, people judge them more legitimate. The authors state plainly that their findings do not support this model as a whole [@weisburd2022reforming].

Taken together, these results support the following. In perception-based surveys, perceived procedural fairness is closely tied to perceived legitimacy, and perceived legitimacy is in turn associated with legal compliance. In the New York panel survey, the association between procedural fairness and legitimacy remains after controlling for earlier legitimacy. No experiment has yet fully established the whole causal chain. In that chain, changing actual treatment changes how fair people perceive it to be, and that in turn changes how legitimate they judge the authorities. In one trial, training changed how officers behaved, and reduced arrests and crime incidents during the trial, yet residents of the two groups reported no significant difference in legitimacy. All of these studies concern citizens' dealings with the police and the courts.

::: {.case title="After the storage engine is rejected"}
Back to the contributor of @sec-lg-problem (the scenario is constructed for teaching). Imagine two ways of handling the case, both ending with the engine not merged. In the first, the maintainers explain their reasons point by point in the review. They first say which parts of the engine are usable. Then they name the written project rule they rely on, for instance that changes to the storage layer must come with crash-recovery tests. The rule is enforced in the same way on everyone else's patches. The contributor may add the tests and resubmit, or ask all five maintainers to reconsider together. In the second, the pull request is closed with a single sentence and no reasons. The same rule is applied to others strictly at some times and loosely at others.

Suppose the survey results above carry over from citizens' contacts with the police and courts to contributors' contacts with maintainers. Then, with the same outcome, a contributor who went through the first way is more likely to treat the maintainers' decision as binding. This is the book's inference; none of the studies cited in this chapter has tested it in such an organization. Take Tyler's four elements in turn. The first way gives the contributor voice (the exchanges in review, and the reconsideration). It lets them see that the deciders are neutral (the same rule is enforced on everyone). It also treats them with courtesy (by first saying which parts are usable), and shows trustworthy motives by giving reasons. Tyler names justification, the giving of reasons, as a key antecedent of trust in the authorities' motives [@tyler1997procedural, p. 229]. The panel survey suggests that a contributor who already trusted the maintainers may see the same review as fairer. The randomized trial suggests that when maintainers change how they act, what contributors report may not change with it.

Nor does the rejected engine have to go into the main branch. As the prologue noted, if the storage layer has a stable interface, the engine can live as a plugin in its author's own repository (@sec-prologue-case, @sec-no-agreement). If they leave or fork, that is a question for @sec-vx-exit and @sec-vx-fork.
:::

## Procedural legitimacy and correct outcomes {#sec-lg-tension}

@sec-jt-epistemic introduced epistemic democracy: the value of democracy lies at least partly in its being more likely to reach correct decisions. The accounts in this chapter put the weight on procedure itself. The two can coexist. They part over the losers' question.

This section is about legitimacy in the normative sense: whether a decision ought to be obeyed. That is not the same thing as the acceptance measured in the earlier sections. The entry in the *Stanford Encyclopedia of Philosophy* distinguishes several positions, two of which are opposed here [@peter2023political, §§4.1–4.2]. On one side is what Estlund calls the "correctness theory" [@estlund2008democratic]. The case for epistemic instrumentalism, which defends democracy by the correctness of its decisions, relies on it. On this view, democracy is necessary for legitimacy as far as it generates decisions that are correct or more likely to be correct. On the other side is pure proceduralism. Democratic decisions are legitimate as long as they result from an appropriately constrained process of decision-making; what ought to count is the procedure alone. Two reasons are given for pure proceduralism. There is no shared standard for assessing the quality of outcomes, and deep disagreement about the reasons for and against proposals will always remain. A fair way to resolve such disagreements is therefore the only source of the legitimacy of outcomes.

As the entry presents him, Estlund raises objections to both sides. Against proceduralism grounded in fairness, he points out that flipping a coin also meets the demand of fairness. So fairness alone is not enough to establish that democratic decision-making is more legitimate [@peter2023political, §4.2]. Against epistemic instrumentalism, he objects that it does not explain adequately why those who disagree with an outcome ought to treat it as binding. His own position puts more weight on procedure while still giving weight to correctness. He compares the procedures that are better than random at reaching correct decisions. The procedure must be the best among them, or close to the best, and this must be something that all qualified points of view can accept [@peter2023political, §4.3].

In this chapter's terms, the second objection asks the losers' own question, now as a question of what ought to be: why should losers accept? In the two kinds of case below, the two positions look at different things (applying either position here is the book's inference).

- **A fair procedure reaches an outcome that looks wrong.** Suppose Moot's maintainers reject a patch by the written rules, after an open review, and later evidence shows that the patch was right (the scenario is constructed for teaching). For pure proceduralism, the procedure was fair, so the decision remains binding. The correctness theory judges by how likely the procedure is to produce correct decisions. Whether a single error by itself weakens this decision's authority depends on how the theory is understood. Luhmann's argument takes no side between these two normative positions. He describes how procedure gets decisions accepted, and Machura also points out that Luhmann does not deny that correct content is one source of legitimacy [@machura2017legitimation, p. 335].
- **A more accurate procedure shuts some people out.** Suppose that only the three maintainers who know the storage layer best decide on changes to it. Their judgments may be more accurate, but contributors lose the chance to speak in the procedure. The correctness theory would ask how much accuracy improves; pure proceduralism would ask whether the procedure is still fair. The survey results of @sec-lg-justice speak to another question: the chance to speak is associated with whether people accept a decision. Whether people accept a decision and whether they ought to are not the same question. The entry also notes that some have questioned whether descriptive and normative legitimacy can be sharply separated [@peter2023political, §1].

This book does not decide between the two positions. The jury theorem on which epistemic democracy relies has its own conditions, set out in @sec-jury. Procedural legitimacy and correct outcomes can conflict. Which of the two AI-assisted deliberation should then optimize is the open question raised in @sec-lg-limits.

## Limits {#sec-lg-limits}

Except in @sec-lg-tension, legitimacy in this chapter is descriptive: whether people believe a domination to be legitimate, and whether they accept a decision, can be surveyed and measured. That people accept something does not make it right, and this chapter does not discuss whether an institution ought to be obeyed.

The evidence has its scope. The surveys and trials on procedural justice study citizens' dealings with the police and the courts. The research on the winner-loser gap studies national elections, and Przeworski discusses parties and governments. None of the studies cited in this chapter has tested these conclusions in voluntary organizations where exit is cheap, and open-source projects are such organizations. The case in @sec-lg-justice can therefore only be offered as an inference. The formalization in @sec-lg-losers is the book's construction, and expresses only a calculation of gains and losses.

Nor does this chapter discuss who controls the procedure. Who designs a procedure and who chairs it determine who wins more easily within it. That is the question of @sec-power. What happens when losers are unwilling to stay is the subject of @sec-exit. "Consensus" in the senses of deliberation, power sharing, and rough consensus demands more than acceptance; see @sec-meanings.

Finally, an open question. When the legitimacy a procedure produces conflicts with the correctness of the outcome, which should AI-assisted deliberation optimize? @sec-lg-tension sets out the case for each of the two positions. This chapter has no answer, and the epilogue lists the question among its open questions (@sec-epilogue-open).

::: {.frontier}
**Settled.**

- In surveys across many countries, election winners are on average more satisfied than losers with how democracy works. The abstract of Anderson et al. says, however, that the gap is not found everywhere. CSES data covering 163 elections in 51 countries also show an average gap (@sec-lg-losers).
- In perception-based surveys, people's perceived procedural fairness is closely tied to whether they regard the police as legitimate, as the abstract of a review sums it up. A two-wave panel survey in New York still finds this association after controlling for earlier legitimacy (@sec-lg-justice).

**Disputed.**

- Whether the gap narrows as the quality of electoral democracy rises. One analysis of CSES data finds that it does, and its authors note that earlier research has debated the point. In that analysis, the winners' interaction term was not always significant when single elections were left out (@sec-lg-losers).
- Whether the winner-loser gap is caused by winning a place in government itself. In three elections it was hard to predict who would form the government. There, learning whether one was a winner or a loser brought no change in the expected direction. All three countries are mature democracies with proportional representation (@sec-lg-losers).
- Whether the association between procedural fairness and legitimacy is causal. The panel survey cannot tell whether earlier trust changed the experience or the way it was perceived. A randomized trial changed how police officers behaved, yet the legitimacy that residents reported did not change significantly (@sec-lg-justice).
- Whether legitimacy in the normative sense should depend on procedure alone. Pure proceduralism, the correctness theory, and Estlund's position each have their reasons (@sec-lg-tension).

**Unknown.**

- Whether these conclusions carry over to organizations where exit is cheap, such as open-source projects. None of the studies cited in this chapter concerns such organizations.
- When the legitimacy a procedure produces conflicts with the correctness of the outcome, which of the two AI-assisted deliberation should optimize (@sec-epilogue-open).
:::

## Further reading {#sec-lg-reading .unnumbered}

- @peter2023political is the entry "Political Legitimacy" in the *Stanford Encyclopedia of Philosophy*. Its Section 1 distinguishes descriptive from normative legitimacy, and its Section 4 surveys the debate between epistemic democracy and proceduralism.
- @machura2017legitimation reviews, in German, Luhmann's *Legitimation durch Verfahren* and the debate that followed, and links it to empirical research on procedural justice. For readers who cannot get hold of the book itself, it is a way in.
- @nadeau2023winning, whose full text is openly available, shows how to measure the winner-loser gap with CSES data, and runs several robustness checks.
- @tyler2008legitimacy reports in full the design, scales, and regressions of a two-wave panel survey, and discusses the limits of such designs.
- @weisburd2022reforming is an open-access randomized trial, which shows what has to be changed, and what measured, to test the causal effect of procedural justice.

## Exercises {#sec-lg-exercises .unnumbered}

::: {.exercise #exr-lg-nothing-left title="Nothing left after losing"}
In @ex-lg-example, change $L$ to 0 and leave everything else as it is. How large must the probability $w$ of winning be for the loser to accept? Compare this with the case $L = 4$.

::: solution
With $L = 0$, $A = 0 + 9 \times (10w) = 90w$, while $D = 28$ is unchanged. Accepting requires $90w \ge 28$, that is, $w \ge 28/90 \approx 0.311$. @eq-lg-accept gives the same answer: $0.3 \times 10 \le 0 + 0.9 \times 10w + 0.1 \times 2$, that is, $9w \ge 2.8$. With $L = 4$, even at $w = 0$, $A = 40$ is greater than $D = 28$, so the loser accepts without any chance of winning. The less a party keeps after losing, the more its acceptance depends on its chance of winning next time.
:::
:::

::: {.exercise #exr-lg-impatient title="A loser who looks only at the present"}
In @def-lg-choice, take $\delta = 0$. Write down the threshold $r^*$, explain why it does not depend on $w$, and compute it for the remaining values of @ex-lg-example.

::: solution
With $\delta = 0$, $A = L$ and $D = -c + rG$, and the loser accepts if and only if $rG \le L + c$, that is, $r^* = (L + c)/G$. Later periods have weight 0, so later elections do not enter the comparison, and $w$ plays no part. Substituting $L = 4$, $c = 2$, and $G = 10$ gives $r^* = 0.6$. On @fig-lg-compliance, drag $\delta$ to 0, and the threshold line becomes horizontal.
:::
:::

::: {.exercise #exr-lg-design title="Design a study (open-ended)"}
The panel survey of @sec-lg-justice cannot tell whether earlier trust changed the experience or only the way it was perceived. Design a study for a project like Moot that tests whether reviews that give reasons make rejected contributors more likely to stay. Say what can be randomly assigned, how the outcome is measured, and what the design still cannot answer.

::: solution
One possible design: for rejected pull requests, decide at random whether the maintainer attaches a reason that cites a project rule. Measure each contributor's earlier level of participation before the rejection. Measure the outcome by behavior, not only by questionnaire: for example, whether the contributor resubmits, keeps taking part in reviews, or forks the project in the following months. Random assignment makes the two groups equal on average in earlier trust, so the design can answer the part that the panel survey of @sec-lg-justice cannot. Two questions it still cannot answer. Does the effect of reasons vary with whether the rule itself is seen as fair? Does the result from one project carry over to others? Such a study also has to settle in advance how participants are informed and how their consent is obtained.
:::
:::
