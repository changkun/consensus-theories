---
brief:
  question:
    - "When the participants care which alternative is chosen, how can everyone's preferences be combined into one collective decision, and where does the combining fail?"
  ideas:
    - "With two alternatives, majority rule is the only reasonable rule; with three or more, majority preferences can cycle (@sec-majority)."
    - "With finitely many voters and at least three alternatives, no ranking rule can satisfy all of Arrow's requirements together, and every way out has to relax one of them (@sec-arrow)."
    - "When everyone may hand in any ranking and at least three alternatives can be elected, a rule that always gives a unique winner can be manipulated by misreporting unless it is dictatorial on these alternatives (@sec-mn-gs)."
    - "When majorities cycle, or when a question with several dimensions has no core, whoever controls the order of the votes can sway the result (@sec-mn-agenda)."
    - "Negotiation can create new alternatives along the way, while voting can only take a position among the alternatives given (@sec-bargaining)."
    - "Choosing several winners calls for proportionality: a group that makes up three tenths of the voters should be able to decide about three tenths of the outcome, and proportional approval voting satisfies one form of it (@sec-allocation)."
    - "If the order in which nodes receive transactions is treated as a ballot, network delays can make the majority relation cycle; a protocol can only put the transactions of a cycle into the same block (@sec-order-fairness)."
---
# Preference {#sec-part-preference}

The second kind of decision problem is preference aggregation. Here the participants care about the outcome: which feature a project builds first for its next release, which proposals a budget goes to, whom a city elects as mayor. The alternatives themselves are what is in dispute, and "anything will do as long as everyone chooses the same" no longer holds.

The main tool of this part is social choice theory, which is best known for its impossibility theorems. With more than two alternatives, majority opinion can cycle; with finitely many voters, every aggregation rule has to trade off among several requirements that all look reasonable. When preferences are unrestricted and more than two alternatives can be elected, every rule that elects a unique winner each time leaves room for lying, unless it always chooses one particular person's favorite among them. These theorems mark out boundaries, and within the boundaries many workable methods remain. This part also discusses a route other than voting (negotiation), as well as methods that extend a single winner to a set of winners, and choice to the allocation of a budget. The last chapter connects this part with the previous one: once a protocol has to order requests by "the opinion of the majority of nodes", it runs into the same cycles as voting.
