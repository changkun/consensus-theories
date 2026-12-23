---
brief:
  question:
    - "As long as everyone chooses the same option, any option will do: can such agreement still be guaranteed when messages are lost, machines fail, and someone lies?"
  ideas:
    - "People who cannot confer pick the same option by what stands out and by convention. A convention needs everyone to know, to know that the others know, and so on without end; messages that may be lost cannot bring this about (@sec-conventions)."
    - "When there is no upper limit on how long a message takes, and one machine may crash, a protocol that leaves nothing to chance cannot guarantee that a decision is always reached. Real systems get around this with assumptions about time or with coin tosses (@sec-impossibility)."
    - "A decision needs the consent of enough machines that any two such groups have a machine in common; this one property keeps a decision already made from being overturned (@sec-paxos)."
    - "Agreeing on a sequence of commands one by one gives every machine the same log. A long-lived leader avoids repeating the preparation, and two rules of the protocol Raft keep settled entries from being lost (@sec-log)."
    - "To tolerate f lying machines, at least 3f+1 are needed if messages have a time limit but no signatures, or if the time limit holds only eventually. With a time limit and signatures, the problem of one commander giving an order is not subject to this bound (@sec-byzantine)."
    - "A protocol that leaves nothing to chance can decide with the help of hints about who has crashed; any hints that suffice also suffice to make everyone eventually settle on one leader. Protocols that toss coins can do without a leader (@sec-leaders)."
    - "A protocol can guarantee agreement and that a decision is not overturned; it cannot guarantee that the decision is a good one (@sec-validity)."
---

# Coordination {#sec-part-coordination}

This part discusses the simplest of the three kinds of decision problem: the coordination problem. The participants do not care which option is finally chosen, only that everyone chooses the same one. Which side of the road to drive on, where to meet after losing each other, which command a group of machines puts first: all of these belong to this kind.

A simple problem does not mean an easy answer. This part starts with people. What do people who cannot confer rely on to pick the same option? Why does this require "I know that you know that I know", level upon level without end? Then it turns to machines. When messages may be lost, and machines may crash or lie, how far can agreement be guaranteed, and where is it proved impossible? The last two chapters raise two questions that are carried into the later parts. Where do leaders come from, and is a decision that has been agreed on a good decision?
