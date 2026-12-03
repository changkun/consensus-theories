---
brief:
  question:
    - "As long as everyone chooses the same option, any option will do: can such agreement still be guaranteed when messages are lost, machines fail, and someone lies?"
  ideas:
    - "When people cannot confer, they align by focal points and conventions, and conventions depend on common knowledge; when messages may be lost, common knowledge cannot be reached by communication (@sec-conventions)."
    - "In an asynchronous network in which even one process may crash, a deterministic protocol cannot guarantee termination; real systems get around this result with timing assumptions or randomness (@sec-impossibility)."
    - "Any two quorums intersect, and this one property keeps a decision already made from being overturned (@sec-paxos)."
    - "A sequence of single-decree consensus instances forms a replicated log, and a long-lived leader avoids repeating phase 1; Raft's election restriction and commit rule keep committed entries from being lost (@sec-log)."
    - "When processes may lie, the bound depends on the model: synchrony without signatures, or partial synchrony, requires n ≥ 3f+1, while with synchrony and signatures the problem of one commander is not subject to this bound (@sec-byzantine)."
    - "Every failure detector with which a deterministic protocol solves consensus contains the information of the eventual leader Ω; protocols that toss coins can do without a leader (@sec-leaders)."
    - "A protocol can guarantee agreement and that a decision is not overturned; it cannot guarantee that the decision is a good one (@sec-validity)."
---

# Coordination {#sec-part-coordination}

This part discusses the simplest of the three kinds of decision problem: the coordination problem. The participants do not care which option is finally chosen, only that everyone chooses the same one. Which side of the road to drive on, where to meet after losing each other, which command a group of machines puts first: all of these belong to this kind.

A simple problem does not mean an easy answer. This part starts with people: what people who cannot confer rely on to align, and why this alignment depends on the infinite hierarchy of "I know that you know that I know". Then it turns to machines: when messages may be lost, processes may crash, and processes may lie, how far agreement can be guaranteed, and where it is proved impossible. The last two chapters raise two questions that are carried into the later parts: where leaders come from, and whether a decision that has been agreed on is a good decision.
