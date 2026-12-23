---
brief:
  question:
    - "When the participants care which alternative is chosen, how can everyone's preferences be combined into one collective decision, and where does the combining fail?"
  ideas:
    - "With two alternatives, a few weak requirements lead to majority rule. With three or more, a majority may prefer A to B, B to C, and C to A (@sec-majority)."
    - "With finitely many voters and at least three alternatives, no rule that combines everyone's rankings into one ranking can meet several requirements that all look reasonable (Arrow's theorem). Every way out relaxes one of them (@sec-arrow)."
    - "Suppose everyone may hand in any ranking and at least three alternatives can be elected. A rule that always gives a unique winner then sometimes rewards misreporting, unless it always chooses one particular person's favorite among them (@sec-mn-gs)."
    - "Whoever controls the order of the votes can sway the result when majorities cycle, or when a question has several dimensions and every proposal loses to some other by majority (@sec-mn-agenda)."
    - "Negotiation can create new alternatives along the way, while voting can only take a position among the alternatives given (@sec-bargaining)."
    - "Choosing several winners calls for proportionality: a group that makes up three tenths of the voters should be able to decide about three tenths of the outcome. A rule called proportional approval voting satisfies one form of it (@sec-allocation)."
    - "If the order in which each node receives transactions is treated as a ballot, network delays can make the majorities cycle. No order then agrees with the majorities; the way out in this book is to put the transactions of a cycle into the same block (@sec-order-fairness)."
---
# Preference {#sec-part-preference}

The second kind of decision problem is preference aggregation. Here the participants care about the outcome: which feature a project builds first for its next release, which proposals a budget goes to, whom a city elects as mayor. The alternatives themselves are what is in dispute, and "anything will do as long as everyone chooses the same" no longer holds.

The main tool of this part is social choice theory, the study of how to combine individual preferences into collective decisions. It is best known for its impossibility theorems, which prove what no rule can do. With more than two alternatives, majority opinion can cycle; with finitely many voters, every aggregation rule has to trade off among several requirements that all look reasonable. Now suppose preferences are unrestricted and more than two alternatives can be elected. Every rule that elects a unique winner each time then leaves room for lying, unless it always chooses one particular person's favorite among them. These theorems mark out boundaries, and within the boundaries many workable methods remain. This part also discusses a route other than voting, namely negotiation. It then extends the choice of one winner to a set of winners, and to the allocation of a budget. The last chapter connects this part with the previous one. Once a protocol has to order requests by "the opinion of the majority of nodes", it runs into the same cycles as voting.
