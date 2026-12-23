---
status: done
---
# Changelog {#sec-changelog}

What changed in each update, the latest first.

## December 23, 2026 {#v-2026-12-23 .unnumbered}

Every part of the book has corrections, mostly to the conditions of theorems, quoted numbers, and accounts of other authors' views. Sentences are shorter, terms are explained, and three films were redrawn.

- **Corrected:** @sec-cv-convention said that no one enforces a convention. It now says that people follow it even with no one watching. @sec-cv-aumann completes the definition of the connected component: the smallest set that contains the current state and is made of whole cells of both persons.
- **Corrected:** @sec-impossibility says that simultaneous attack cannot be guaranteed when messages always arrive but may take arbitrarily long. It now states the condition: neither side attacks when no message has arrived. In the Chinese edition, the description of the command orders in @fig-im-smr is also corrected.
- **Corrected:** @sec-px-liveness called safety "unconditional". It now says that safety does not depend on the speed of messages. A lone proposer must also wait long enough each time before a decision is guaranteed. @sec-px-trace gives the full reason why proposal 1 can no longer be decided.
- **Corrected:** @sec-rf-exercises called the log of S7 the longest, but that of S4 is equally long. Adding two servers loses the guarantee only when the number of servers is odd. The example in @sec-rf-replication now says when S5 recovers and which of its entries are deleted.
- **Corrected:** @sec-bz-pbft misstated the requirement on message delay. The delay must not grow faster than $t$ indefinitely; the page had $2^t$. The strategy in @sec-bz-quality was called "block withholding" and now has its usual name, "selfish mining".
- **Corrected:** In @sec-ld-omega, the theorem on the weakest failure detector has a further condition when $n \le 2f$, which is now stated. @sec-ld-benor said "fewer than" $O(\sqrt{n})$ Byzantine processes and now says "only" $O(\sqrt{n})$.
- **Corrected:** In the Chinese edition, @sec-vd-approx skipped $f$ values between one pick and the next. It now takes one value in every $f$: numbers 1, $f+1$, $2f+1$, and so on.
- **Corrected:** @sec-mj-two said that unequal weights break anonymity. They do so only when they can change a result: weights of 2, 2, and 1 give exactly the results of majority rule. @sec-part-preference no longer calls majority rule the only reasonable rule for two alternatives.
- **Corrected:** @sec-ar-infinite said that with infinitely many voters, any arbitrarily small coalition can decide the result. It now says that some coalitions can, and that these can be arbitrarily small.
- **Corrected:** In @sec-mn-gs-used, Gibbard's result on randomized rules holds only for strategy-proof rules; the condition was missing. @sec-mn-agenda corrects the definition of the Pareto set: it is the smallest convex polygon that contains all ideal points.
- **Corrected:** @sec-bg-alternating said that every added round brings the shares closer to 0.714. They alternate below and above it, and every two rounds the distance shrinks to 0.72 of what it was. @sec-bg-ks no longer calls independence of irrelevant alternatives the most questioned axiom.
- **Corrected:** In @sec-al-who, a voter approves a neighbor whose chance of being right is higher by "more than" a fixed margin, not "at least". @sec-of-cycle corrects the reason why write Z stays, and says that the warmup time is a point in time, not a period.
- **Corrected:** In @sec-jury, the error rates 0.0053, 0.0069, and 0.0084 are now said to hold under a unanimity rule. @sec-ja-agency said that groups "must" make their judgments meet the demands of reason. It now says that they are under great pressure to do so and bound to try.
- **Corrected:** @sec-si-limits said that consulting one another reduces the information a group uses. It now says that it can, when influence is unequal or a cascade starts. In @sec-si-experiments, the figure of 77.1% compares with individuals' estimates, not only with their initial ones.
- **Corrected:** @sec-mc-landscape-debate said that on smooth landscapes the random group and the best group differ by less than 0.2. The random group's mean is in fact lower by 0.13 to 0.43. Its wins out of 50 fall from 49 to 6, then recover to 17 and 14.
- **Corrected:** @sec-agenda and @sec-part-organization said that what is seen first decides the choice. They now say that it often does.
- **Corrected:** @sec-mg-agonism presents "a consensus that excludes no one" as Mouffe's reading of Habermas and Rawls; the page had it as a premise the two share. In @sec-mg-power-sharing, more women in government and higher turnout belong to the quality of consensus democracy. The page had credited them to proportional representation.
- **Corrected:** @sec-na-invariant called "less than" limits the exact reverse of "greater than" limits. They are reversed for increments and decrements, but direct assignment needs no coordination under either.
- **Corrected:** @sec-cp-hypothesis said that QEMU still declines AI-generated contributions. The rule was relaxed in December 2026. Small fixes are generally accepted if the use of AI is disclosed; large feature code written by a model is not.
- **Corrected:** @sec-ac-pairwise said that the likelihood increases without end. It now says that it can always be a little higher but never reaches a maximum. In @sec-ac-pluralistic, 66.2% belongs to the distributional model and 68.2% to the standard model trained on the combined data.
- **Corrected:** @sec-md-delegates now says by how much the benchmark model beats the language models: 1.7% for individual choices and 2.9% for the aggregated results. @sec-md-bridging calls matrix factorization the main method of Community Notes, not the only one. @sec-epilogue-thesis calls "AI makes consensus more important" a hypothesis.
- **New:** @sec-legitimacy explains that the second survey in Tucson and Cambridge began with people who had answered the first, and what follows from this. @sec-vx-healthy accounts for the remaining 1,355 hard forks. @sec-pt-byzantine adds the results on 30 commonsense problems.
- **Wording:** All pages were rewritten in both languages. Long sentences are split, terms are explained where they first appear, and the summary at the head of each chapter uses ordinary words.
- **Figures and films:** The films of @sec-paxos, @sec-influence, and @sec-agenda were redrawn to match the corrected text. The first now says that safety does not depend on timing. The conclusions of the other two are now "may use less" and "often chosen".
- **Figures and films:** The captions now explain every kind of line and mark in the figures. @fig-pt-calls no longer shows "1.00 > 1" when the two probabilities add up to 1.
- **Website:** The book's address opens the edition in your browser's language.

## December 5, 2026 {#v-2026-12-05 .unnumbered}

The terms page of the English edition has a new form; the Chinese one is unchanged.

- **Wording:** @sec-terms in the English edition now lists the English terms only, in alphabetical order, without a Chinese column.

## December 3, 2026 {#v-2026-12-03 .unnumbered}

First publication, in Chinese and English together: a prologue, 29 chapters in five parts, an epilogue, a terms page, and a bibliography. Five chapters had a film. The book was first listed as "Consensus Theories" and got its present title the same day.
