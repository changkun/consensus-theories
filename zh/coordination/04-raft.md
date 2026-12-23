---
status: done
synopsis: "几台服务器各存一份数据，必须按同样的顺序执行写入。它们怎样对这个顺序达成一致，并在领头的服务器崩溃之后不丢失已经确认的写入？本章讲 Multi-Paxos 和 Raft 的做法，并证明 Raft 为什么正确。"
brief:
  question:
    - "一组服务器怎样对一串命令的顺序达成一致，并且在领导者崩溃、更换之后，已经提交的命令不丢失？"
  ideas:
    - "日志的每个位置各做一次共识。一台长期不变的领导者先为所有位置完成第一阶段，此后每条命令只需一轮消息（@sec-rf-log）。"
    - "领导者由多数票选出，每一任有一个递增的编号，称为任期。其他服务器久等不到它的消息，就发起选举，等多久是随机的（@sec-rf-election）。"
    - "领导者发送新条目时，附上前一个条目的位置和任期，对不上的服务器会拒绝。所以两份日志一处一致，此前就处处一致（@sec-rf-replication）。"
    - "服务器不投票给日志比自己旧的候选人；领导者只按本任期的条目计数来认定提交。两条合起来，新领导者持有每个已提交的条目（@sec-rf-safety）。"
  evidence:
    - "**定理：** 服务器只会崩溃、存下的状态不丢失、成员固定时，按规则提交的条目在此后每个领导者的日志里（@sec-rf-safety）。"
    - "**反例：** 这两条规则去掉任何一条，都有一种消息顺序使已提交的条目被覆盖（@sec-rf-safety）。"
    - "**论证：** Howard 与 Mortier 认为 Paxos 与 Raft 只在怎样选领导者上不同，哪一种更好懂没有明显差别（@sec-rf-compare）。"
  open:
    - "**边界：** 消息再慢也不会出错，但更换领导者期间系统停顿。等多久才认定领导者已经崩溃，要靠对网络的估计（@sec-rf-limits）。"
    - "**边界：** 更换服务器时直接换用新名单，会出现两个不相交的多数派；一次只变一台的做法也曾有过错误（@sec-rf-membership）。"
sources:
  - "Lamport 2001"
  - "Ongaro, Ousterhout 2014"
  - "Ongaro 2014"
  - "Ongaro 2015"
  - "Chandra, Griesemer, Redstone 2007"
  - "Howard, Mortier 2020"
  - "Van Renesse, Altinbuken 2015"
---
# 从一个值到一份日志：Multi-Paxos 与 Raft {#sec-log}

一个数据库把同样的数据存在三台服务器上，每一台称为一个副本。写入一条接一条到来，每条都要在每个副本上执行，而且各副本执行的顺序必须相同。如果两条写入改的是同一个键，先后不同，副本最后保存的值就不同。Moot 就是这样一个数据库，它是本书虚构的，开源、分布式，按键存取数据（见 @sec-prologue-case）。@sec-paxos 让一组进程对一个值达成一致，并保证这个决定不被推翻。Moot 需要的更多：对一长串写入的顺序达成一致。

最直接的做法是给写入编号，对每个编号运行一次单值 Paxos。这样做是对的，但每条写入都要走完两个阶段。Multi-Paxos 和 Raft 都让一台服务器长期负责提出写入，称为**领导者**（leader）。这样省掉了重复的工作，正常情况下每个决定只需一轮消息。代价是要能选出领导者，在它崩溃时更换，并保证更换之后，已经决定的命令不会丢失。本章的大部分篇幅讲 Raft 怎样做到最后一点，以及它为什么正确。

## 复制日志与 Multi-Paxos {#sec-rf-log}

让多台服务器表现得像一台，标准的做法是状态机复制（@sec-im-replication）：各服务器运行同一个确定性的状态机，也就是在同样的状态下执行同样的命令，结果总是相同。它们从相同的初始状态出发，按相同的顺序执行相同的命令。需要一致的只剩命令的顺序。Lamport 的做法是运行一串相互独立的单值 Paxos 实例（instance），第 $i$ 个实例决定的值就是第 $i$ 条命令；每台服务器在每个实例里同时担任提议者、接受者和学习者 [@lamport2001paxos, 第 3 节]。按顺序排好的命令序列称为**复制日志**（replicated log）。一条命令在日志里占一个**日志条目**（log entry），它的位置称为**索引**（index），从 1 开始。日志里已经决定的条目不再改变（@thm-px-safety）。要改变一个键的值，就在后面的位置上决定一条新的写入；它改的是状态机里的值，不是日志里的条目。

每个实例都走完两个阶段，每条命令就要两轮消息。Lamport 的观察是，值要到第二阶段才确定 [@lamport2001paxos, 第 3 节]。第一阶段只是取得多数接受者的承诺，了解它们接受过什么，与将要提出的值无关（@alg-px-paxos 第 3 步）。所以同一个提议者可以用同一个编号 $b$ 一次为所有实例完成第一阶段。接受者只在接受过第二阶段消息的那些实例里附上已接受的提案，对其余所有实例，一条简短的回复就够了。此后只要 $b$ 没有被更大的编号取代，每条新命令只需第二阶段。每条命令要等的，只是第二阶段的法定人数（@sec-px-flexible）。

这个长期发起提案的提议者就是 @sec-px-liveness 末尾说的指定的提议者。Lamport 在这里称它为领导者：它是所有实例中唯一发起提案的提议者，客户端把命令交给它，由它决定每条命令的位置 [@lamport2001paxos, 第 3 节]。领导者崩溃和重新选举应当少见，所以执行一条命令的实际代价只是第二阶段的代价。Chandra 等人把这种串起多个实例的做法称为 Multi-Paxos [@chandra2007paxos, 第 4 节]。

新领导者接手时，日志里可能有空缺，因为领导者不等前一条命令被决定就可以提出下一条。它可以在第 141 条被决定之前提出第 142 条。如果第 141 条的消息全部丢失、领导者随即崩溃，而第 142 条已被决定，第 141 个位置就空着 [@lamport2001paxos, 第 3 节]。领导者最多领先多少条命令，空缺就最多比这个数少一条。

::: {.example #ex-rf-gap title="新领导者接手时的空缺"}
这是 Lamport 给出的例子 [@lamport2001paxos, 第 3 节]。前一个领导者刚刚崩溃，新领导者作为学习者已经得知第 1 至 134 条和第 138、139 条命令。它为第 135 至 137 个实例和第 139 个以后的所有实例完成第一阶段，回复的情况和它随后的做法如下。

| 索引 | 新领导者此前得知的 | 第一阶段的回复 | 新领导者在第二阶段提出的 |
|---|---|---|---|
| 1 至 134 | 已决定的命令 | 不需要 | 不需要 |
| 135 | 无 | 有接受者接受过某条命令 | 那条命令（沿用规则） |
| 136、137 | 无 | 没有接受过的提案 | 空操作 |
| 138、139 | 已决定的命令 | 不需要 | 不需要 |
| 140 | 无 | 有接受者接受过某条命令 | 那条命令（沿用规则） |
| 141 起 | 无 | 没有接受过的提案 | 依次放入新的客户端命令 |

第 135 条被决定之后，服务器可以执行到第 135 条；第 138 至 140 条要等第 136、137 条被决定之后才能执行，状态机必须按顺序执行。领导者本可以把接下来的两条客户端命令放进这两个位置，Lamport 的做法是立即用不改变状态的**空操作**（no-op）填上。
:::

选举出错、同时有几台服务器处于领导者状态时，它们可能在同一个实例里提出不同的命令，使这个实例迟迟不能被决定 [@lamport2001paxos, 第 3 节]。但不会有两台服务器对第 $i$ 条命令得出不同的结论，选出唯一的领导者只是为了保证进展。

Chandra 等人为 Google 的 Chubby 实现的容错日志也这样做 [@chandra2007paxos, 第 3、4.2 节]。领导者（该文称为 master）不变时，后续实例省掉 propose 消息（该文对第一阶段准备请求的叫法），每个实例在每个副本上只需一次磁盘写入。

## Raft 的拆分 {#sec-rf-raft}

Ongaro 与 Ousterhout 认为 Paxos 有两个缺点：难懂；不适合作为实现的基础，原因之一是 Multi-Paxos 没有公认的算法，Lamport 对多值的做法只给了草图 [@ongaro2014search, 第 3 节]。本章给出的该文节号和图号，都依据它的扩展版本。他们设计 Raft 时把可理解性当作最重要的目标，用了两种技术。一是把问题拆成领导者选举、日志复制、安全性和成员变更，分开处理；二是缩小要考虑的状态空间，例如日志不允许有空缺 [@ongaro2014search, 第 4 节]。@ex-rf-gap 那样的空缺在 Raft 里不会出现。

Raft 把参与共识的进程称为**服务器**（server），每台保存一份日志和一个状态机，也就是一个副本。任何时刻，一台服务器处于三种状态之一：领导者、**跟随者**（follower）或**候选人**（candidate）[@ongaro2014search, 第 5.1 节]。正常运行时恰好有一个领导者，其余都是跟随者；跟随者只回复领导者和候选人，客户端的请求都由领导者处理，候选人是选举新领导者时的过渡状态。

时间被分成长度不定的**任期**（term），用连续的整数编号 [@ongaro2014search, 第 5.1 节]。每个任期以一次选举开始。有候选人赢得选举，它就在这个任期余下的时间里担任领导者；选票分散、谁也没有赢时，这个任期没有领导者就结束了。每台服务器保存它所知的最新任期 currentTerm，这个数只增不减。服务器之间的每条消息都带着发送者的任期。收到更大的任期，服务器就把自己的任期改为它；领导者或候选人发现自己的任期过时，立即转为跟随者。收到任期更小的请求，就拒绝它。这里的**拒绝**是一个“否”（false）的回复，带着接收者的任期；它与 @sec-paxos 里接受者的“不理会”不同，让过时的发送者得知更大的任期。

任期的作用相当于 @sec-paxos 的提案编号 $b$：给先后出现的领导者排序，让接收者认出过时领导者的消息。两种算法怎样保证一个编号至多一个领导者，见 @sec-rf-compare。

Raft 的基本算法只需要两种消息 [@ongaro2014search, 第 5.1 节]。**请求投票**（RequestVote）由候选人在选举时发出。**追加条目**（AppendEntries）由领导者发出，用来复制日志条目；不带条目时，它充当**心跳**（heartbeat）。论文把两者写成远程过程调用；本章的模拟和 Go 实现写成两种请求和两种回复，网络可以丢失、延迟、重复或打乱其中任何一条。

每台服务器有三样**持久状态**，也就是崩溃后仍然保留的状态 [@ongaro2014search, 图 2]：currentTerm；它在当前任期投给了谁，记作 votedFor，可以为空；以及日志。论文要求它们在回复请求之前写入稳定的存储。其余都是崩溃后可以丢失的状态：已知已提交的最大索引 commitIndex，已应用到状态机的最大索引 lastApplied；领导者还为每个跟随者记着下一次发给它的索引 nextIndex，和已知与它一致的最大索引 matchIndex。

Raft 保证 @tbl-rf-properties 中的五条性质在任何时刻都成立 [@ongaro2014search, 图 3]。选举安全性在 @sec-rf-election 证明，领导者只追加和日志匹配在 @sec-rf-replication，后两条在 @sec-rf-safety。

::: {.table #tbl-rf-properties title="Raft 的五条性质（论文图 3）"}
| 性质 | 内容 |
|---|---|
| 选举安全性（Election Safety） | 一个任期内至多选出一个领导者 |
| 领导者只追加（Leader Append-Only） | 领导者从不覆盖或删除自己日志里的条目，只追加新条目 |
| 日志匹配（Log Matching） | 两份日志如果在某个索引处有任期相同的条目，那么到这个索引为止的所有条目都相同 |
| 领导者完整性（Leader Completeness） | 一个条目在某个任期被提交，那么它出现在此后每个任期的领导者的日志里 |
| 状态机安全性（State Machine Safety） | 一台服务器在某个索引上应用了一个条目，其他服务器不会在这个索引上应用不同的条目 |
:::

## 领导者选举：任期、心跳与超时 {#sec-rf-election}

领导者会崩溃，Raft 用心跳发现这一点。服务器启动时都是跟随者 [@ongaro2014search, 第 5.2 节、图 2]。领导者定期向所有跟随者发心跳。跟随者最多等一段时间，称为**选举超时**（election timeout）。如果这段时间里它既没有收到当前领导者的消息，也没有投出选票，就发起选举。超时从一个固定区间里随机抽取，论文举的例子是 150 至 300 毫秒。

@alg-rf-election 按本书的 Go 实现（@sec-rf-go）写出选举的规则。时间以**周期**（tick）计。每次重新开始计时，服务器从 `ElectionTimeout` 到它的两倍之间（不含两倍）的整数中抽取新的超时；本章的例子里 `ElectionTimeout` 是 10 个周期，领导者每 3 个周期发一次心跳。

::: {.algorithm #alg-rf-election title="领导者选举"}
每台服务器保存 currentTerm 和 votedFor（持久），以及一个选举计时器。$n$ 是服务器的总数。

1. **更新任期。** 服务器收到任何消息时，如果消息的任期大于 currentTerm，先把 currentTerm 改为这个任期，清空 votedFor，转为跟随者，再按下面的规则处理这条消息。
2. **超时。** 跟随者和候选人的计时器每个周期加一。计时达到本次抽到的超时，服务器发起选举：转为候选人，currentTerm 加一，把 votedFor 记为自己，重新抽取超时并从零计时。然后它向其他每台服务器发送请求投票，附上自己日志最后一个条目的索引和任期。
3. **投票。** 服务器收到请求投票时，若消息的任期小于 currentTerm，拒绝。否则，若 votedFor 为空或就是这个候选人，并且候选人的日志至少和自己的一样新（@def-rf-uptodate），就把 votedFor 记为这个候选人，计时器归零，回复同意；不满足时拒绝，计时器不动。
4. **计票。** 候选人收到同意的回复，若它仍是候选人，且回复的任期等于 currentTerm，就记下投票的是哪台服务器。记下的服务器（包括自己）超过 $n/2$ 台时，它成为领导者：把每个跟随者的 nextIndex 设为自己最后一个索引加一，matchIndex 设为 0，立即向所有服务器发送追加条目。其他回复一律不理会。
5. **心跳。** 领导者没有选举计时器。它每隔固定的周期数向所有服务器发送一次追加条目，没有新条目要发时，这就是心跳。
6. **承认领导者。** 服务器收到任期不小于 currentTerm 的追加条目时，转为跟随者（候选人由此放弃选举），计时器归零，再按 @alg-rf-replication 处理这条消息。任期更小的追加条目被拒绝，计时器不动。
:::

这些就是论文图 2 中关于选举的规则。消息可能丢失和重复，所以候选人记下投票者是谁，而不是数回复；任期不同的回复属于另一次选举，不予理会。第 3 步的“日志至少一样新”在 @sec-rf-safety 讲，本节先把它看成总是成立。

第 3 步保证了一台服务器在一个任期里至多投一票，由此得到第一条性质。

::: {.lemma #lem-rf-election-safety title="选举安全性"}
考虑 @alg-rf-election 的任意一次执行，它满足以下假设。服务器只会崩溃，不做算法之外的事。currentTerm 和 votedFor 在崩溃后不丢失；一个事件对它们的修改，在这个事件发出的任何消息离开服务器之前就已保存。消息的内容不被篡改。那么每个任期至多有一台服务器成为领导者。
:::

::: {.proof}
一台服务器成为任期 $t$ 的领导者，按第 4 步，它记下了超过 $n/2$ 台在任期 $t$ 里投给它的服务器：其他服务器是在第 3 步回复同意的，回复的任期是 $t$；它自己是在第 2 步进入任期 $t$ 时投给自己的。

一台服务器在一个任期里至多投一票。votedFor 只在第 2、3 步写入：第 3 步只在它为空或已是同一个候选人时写入；第 2 步写入时，服务器刚进入一个它从未到过的任期（currentTerm 只增不减，崩溃后不丢失）。votedFor 只在第 1 步进入更大的任期时清空；它在同意的回复离开服务器之前就已保存，崩溃后不丢失，所以重启不会让服务器在同一个任期里再投一次。

如果两台服务器都成为任期 $t$ 的领导者，投给它们的两个多数派由 @lem-px-intersect 至少有一个公共成员，它在任期 $t$ 里投了两票，矛盾。
:::

下面是一次具体的执行，取自 @fig-rf-cluster 的默认状态。

::: {.example .trace #ex-rf-failover title="五台服务器：一次选举，一次更换"}
五台服务器按同一个时钟运行，每个周期里网络把所有在途的消息送达。开始时五台抽到的超时依次是 11、10、15、12、12 个周期（由模拟的随机数种子算出）。表中每台服务器的状态写成“角色 任期”，领、跟、候分别是领导者、跟随者、候选人，× 表示崩溃。

| 周期 | 发生的事 | S1 | S2 | S3 | S4 | S5 |
|---|---|---|---|---|---|---|
| 1 至 9 | 没有服务器的超时到期，没有领导者 | 跟 0 | 跟 0 | 跟 0 | 跟 0 | 跟 0 |
| 10 | S2 的超时最先到期，它进入任期 1 发起选举；其余四台都投给它，它当选 | 跟 1 | 领 1 | 跟 1 | 跟 1 | 跟 1 |
| 11 至 25 | S2 每 3 个周期发一次心跳。第 25 个周期末，两条客户端命令到达 S2，复制到全部跟随者，S2 提交到索引 2 | 跟 1 | 领 1 | 跟 1 | 跟 1 | 跟 1 |
| 26 至 28 | 第 28 个周期的心跳把提交位置告诉跟随者；随后 S2 崩溃 | 跟 1 | × 1 | 跟 1 | 跟 1 | 跟 1 |
| 29 至 38 | 跟随者各自等待超时，没有领导者 | 跟 1 | × 1 | 跟 1 | 跟 1 | 跟 1 |
| 39 | S1 和 S4 的超时同时到期，都进入任期 2；S3、S5 投给 S1，S1 当选；S4 收到 S1 的心跳，转为跟随者 | 领 2 | × 1 | 跟 2 | 跟 2 | 跟 2 |
:::

两段没有领导者的时间都与选举超时差不多长：S2 最后一次心跳在第 28 个周期，跟随者要等满新抽到的超时（最短的是 S1 和 S4 的 11 个周期）才参选。论文的说法是，领导者崩溃时，系统大约有一个选举超时的时间不可用 [@ongaro2014search, 第 5.6 节]。

```{figure}
//| figure: rf-cluster
//| label: fig-rf-cluster
//| fig-cap: "由读者操作的五台 Raft 服务器，按同一个时钟运行。上方的条带是每台服务器在每个周期的角色和任期：实心条是领导者（数字是任期），斜线是候选人，细线是跟随者，叉是崩溃；“无领导者”一行的灰条标出没有能提交的领导者的时段。下方是各服务器的日志，带朱红框的条目已提交；崩溃的服务器整行画成虚线框加叉，网络被隔开时，少数一侧的服务器画得浅一些。初始画面停在第 68 个周期，前 39 个周期就是正文的例子。可以推进时钟、发送客户端命令、让一台服务器崩溃或恢复（点击它，或在“选中的服务器”里选它再按按钮）、隔开领导者和一个跟随者，也可以改为 3 台服务器或让所有选举超时相同，这两项一改，执行就从头开始。超时在 10 至 19 个周期之间随机抽取，随机数种子固定。"
```

在 @fig-rf-cluster 里再让两台崩溃，剩下的两台不是多数，无论等多久都选不出领导者。

几台服务器同时超时，各自先投给自己，可能谁也得不到多数票 [@ongaro2014search, 第 5.2 节]；这个任期没有领导者，候选人等超时再次到期，进入下一个任期重来。没有额外的措施，这种瓜分可以无限重复。Raft 的措施就是随机的超时：多数情况下只有一台服务器先超时，在别人超时之前赢得选举并发出心跳。候选人在每次选举开始时重新抽取超时。在 @fig-rf-cluster 里把选举超时改为“全是 10 个周期”：按同一个时钟，五台每次都同时超时、同时请求，选票每次都被完全瓜分，60 个周期后五台都是任期 6 的候选人。

论文在五台服务器上测量过，领导者在一个心跳间隔（最小选举超时的一半）内的随机时刻崩溃 [@ongaro2014search, 第 9.3 节]。选举超时固定为 150 毫秒时，选票反复被瓜分，选举始终超过 10 秒；在 150 至 155 毫秒之间随机抽取时，停顿时间的中位数就降到 287 毫秒。

## 日志复制与日志匹配 {#sec-rf-replication}

领导者把客户端的命令作为新条目追加到自己的日志，并行地向其他服务器发送追加条目；条目被安全地复制之后，它把条目应用到状态机，把结果返回给客户端 [@ongaro2014search, 第 5.3 节]。跟随者的日志可能与领导者的不同：可能错过了一些条目，也可能留着已经下台的领导者写下、从未提交的条目。

每个条目都记着创建它的领导者的任期。领导者发送新条目时，附上紧挨在它们前面的条目的索引和任期，记作 prevLogIndex 和 prevLogTerm；跟随者的日志在这个索引处没有任期相同的条目就拒绝 [@ongaro2014search, 第 5.3 节]。这就是**一致性检查**（consistency check）。被拒绝的领导者把 nextIndex 减一再试，直到找到两份日志一致的位置；检查通过后，跟随者删掉其后与领导者冲突的条目，接上领导者的条目。

本书说一个条目**已提交**（committed），是指某个领导者按 @alg-rf-replication 第 5 步把 commitIndex 推进到了它的索引或更大。第 5 步只按当前任期的条目计数 [@ongaro2014search, 第 5.4.2 节]，本书称这条规则为**提交规则**。
论文的说法是，一个条目被创建它的领导者复制到多数服务器上，就是已提交的，可以安全地应用到状态机 [@ongaro2014search, 第 5.3 节]。“创建它的领导者”说的就是当前任期这个条件。提交规则为什么必要，见 @sec-rf-safety。

::: {.algorithm #alg-rf-replication title="日志复制"}
领导者为每个跟随者 $j$ 保存 nextIndex[$j$] 和 matchIndex[$j$]，初值见 @alg-rf-election 第 4 步。每台服务器保存 commitIndex 和 lastApplied，开始时都是 0。所有日志在索引 0 处都有一个任期为 0 的空条目。

1. **追加。** 领导者收到客户端命令，把它和自己的 currentTerm 一起作为新条目追加到日志末尾，再向每个跟随者发送追加条目。领导者从不删除或改写自己日志里的条目。
2. **发送。** 发给跟随者 $j$ 的追加条目带着：领导者的任期；prevLogIndex，即 nextIndex[$j$] − 1，以及领导者日志在这个索引处的任期 prevLogTerm；领导者日志从 nextIndex[$j$] 到末尾的所有条目（可能没有）；领导者的 commitIndex。
3. **检查与接收。** 跟随者（经 @alg-rf-election 第 6 步）处理追加条目：若自己的日志在 prevLogIndex 处没有任期为 prevLogTerm 的条目，拒绝，回复里带着 prevLogIndex。否则逐个看消息里的条目。同一索引处已有任期相同的条目，跳过。任期不同，就是冲突：删掉这个条目及其后的全部条目，接上消息里余下的条目。自己的日志已到末尾，直接接上。只有冲突才删除条目。然后，若领导者的 commitIndex 大于自己的，把 commitIndex 改为它与 prevLogIndex 加消息条目数两者中较小的一个。回复成功，附上 prevLogIndex 加消息条目数，即已知与领导者一致的最大索引。
4. **处理回复。** 领导者只处理自己仍是领导者、回复的任期又等于 currentTerm 的回复。成功时，若附来的索引大于 matchIndex[$j$]，把 matchIndex[$j$] 改为它，nextIndex[$j$] 改为它加一；然后做第 5 步。被拒绝时，若这是对最近一次试探的回复（回复里的 prevLogIndex 等于 nextIndex[$j$] − 1，并且大于 matchIndex[$j$]），把 nextIndex[$j$] 减一，按第 2 步重发。
5. **提交。** 若有索引 $i$ 大于 commitIndex，领导者日志在 $i$ 处的条目的任期等于 currentTerm，并且算上领导者自己，超过 $n/2$ 台服务器的 matchIndex 不小于 $i$，就把 commitIndex 改为这样的 $i$ 中最大的一个。
6. **应用。** 每台服务器按索引顺序，把 lastApplied 之后直到 commitIndex 的条目逐个应用到状态机。
:::

这里的消息可能迟到、重复和乱序，所以第 4 步不让 matchIndex 后退，也只让对最近一次试探的拒绝使 nextIndex 后退。第 3 步的“只有冲突才删除”是图 2 本来的写法，在这里是必需的：检查通过就把 prevLogIndex 之后整个换掉的话，一条迟到的旧消息会删掉领导者可能已计入提交的条目。

第 1 步的最后一句就是**领导者只追加**：同一个任期没有第二个领导者（@lem-rf-election-safety），第 3 步的删除只发生在跟随者身上。由它和一致性检查得到日志匹配。

::: {.lemma #lem-rf-log-matching title="日志匹配"}
在 @lem-rf-election-safety 的假设下，再设日志在崩溃后不丢失。考虑 @alg-rf-election 与 @alg-rf-replication 的任意一次执行。取两份日志，它们可以属于不同的服务器，也可以是同一台服务器在不同时刻的日志。如果两者在索引 $i$ 处都有任期为 $t$ 的条目，那么这两个条目是同一个条目，并且两份日志从索引 1 到 $i$ 的条目全部相同。此外，每份日志里条目的任期从前往后不减。
:::

::: {.proof}
先看任期为 $t$ 的条目从哪里来。它们只由任期 $t$ 的领导者在第 1 步创建，由 @lem-rf-election-safety 这样的领导者至多一个；它只在末尾追加、不删除自己的条目，离开任期 $t$ 后不再创建，所以每个索引上至多创建一个任期为 $t$ 的条目。其他条目都是第 3 步从消息里原样复制的。所以同一索引上任期为 $t$ 的条目都是同一个条目的拷贝。

再对执行中日志的每一次改变做归纳，证明：任何两份曾经出现过的日志，只要在某个索引上有任期相同的条目，到这个索引为止就完全相同。开始时所有日志都是空的。日志只在两种情况下改变，重启不改变日志。

- 领导者在第 1 步追加索引 $i$ 处、任期 $t$ 的条目。由上一段，此前没有任何日志在索引 $i$ 处有任期为 $t$ 的条目；索引小于 $i$ 的部分没有变。性质保持。
- 跟随者在第 3 步改变日志。设消息由领导者发出时，领导者的日志是 $L$，消息的 prevLogIndex 是 $i_0$，带着 $L$ 从 $i_0 + 1$ 到 $i_1$ 的条目。检查通过，说明跟随者的日志在索引 $i_0$ 处的条目与 $L$ 的任期相同，由归纳假设两者从 1 到 $i_0$ 完全相同（$i_0 = 0$ 时两者只共有索引 0 处的空条目）。$i_0$ 之后，跟随者跳过的条目与 $L$ 任期相同，由归纳假设也与 $L$ 相同；遇到冲突或日志到头，它截掉其余部分，接上 $L$ 的条目。所以只要日志有改变，改变后的日志就恰好是 $L$ 的前 $i_1$ 个条目，是一份曾经出现过的日志的前缀。性质保持。

任期不减也对日志的改变归纳。日志里条目的任期都不超过服务器的 currentTerm（跟随者只接收任期不小于 currentTerm 的追加条目），所以领导者以 currentTerm 追加不破坏它；跟随者改变后的日志是 $L$ 的前缀。
:::

归纳的关键一步是一致性检查：一处一致就意味着此前处处一致 [@ongaro2014search, 第 5.3 节]。

新领导者当选时，跟随者的日志可能与它的日志有多种差别。论文图 7 画了六种可能：缺条目（a、b），有多出的未提交条目（c、d），或两者都有（e、f）[@ongaro2014search, 图 7]。下面把它们放进同一次执行。

::: {.example .trace #ex-rf-repair title="论文图 7：新领导者修复六份日志"}
七台服务器，多数是 4 台。S1 持有论文图 7 顶上那份日志，各条目的任期是 1 1 1 4 4 5 5 6 6 6；S2 至 S7 依次持有跟随者的日志 (a) 至 (f)。S5 曾是任期 7 的领导者（S1、S2、S3 在任期 7 投给了它），它先崩溃。S1 的选举超时随后到期，它发起任期 8 的选举，得到 S2、S3、S6 的票，连同自己共 4 票，当选。S4 不投给它，原因见 @sec-rf-safety。S1 当选后把每个 nextIndex 设为 11，第一批追加条目的 prevLogIndex 都是 10，prevLogTerm 都是 6。表中服务器后面是它在论文图 7 中的编号，日志写出各条目的任期，“拒绝”是 S1 的追加条目被拒绝的次数，“通过处”是检查第一次通过时的 prevLogIndex，“删掉”是被删掉的条目的索引。

| 服务器 | 开始时的日志 | 拒绝 | 通过处 | 删掉 |
|---|---|---|---|---|
| S2 (a) | 1 1 1 4 4 5 5 6 6 | 1 | 9 | 无 |
| S3 (b) | 1 1 1 4 | 6 | 4 | 无 |
| S4 (c) | 1 1 1 4 4 5 5 6 6 6 6 | 0 | 10 | 11 |
| S5 (d) | 1 1 1 4 4 5 5 6 6 6 7 7 | 0 | 10 | 11、12 |
| S6 (e) | 1 1 1 4 4 4 4 | 5 | 5 | 6、7 |
| S7 (f) | 1 1 1 2 2 2 3 3 3 3 3 | 7 | 3 | 4 至 11 |

S4 的检查一次就通过了，它多出的索引 11 却没有被删：心跳不带条目，没有冲突就不删除。客户端命令 y=8 到达后，S1 把它作为任期 8 的条目追加在索引 11，S4 收到时发现冲突，换上新条目；S2、S3、S4 的成功回复先后到达，连同 S1 自己是七台中的四台，S1 提交到索引 11。随后 S5 恢复，收到 S1 的下一条追加条目，里面有 y=8；检查在索引 10 处通过，它的索引 11、12 与新条目冲突，被删掉。最后七份日志都是 1 1 1 4 4 5 5 6 6 6 8，提交到索引 11。
:::

```{figure}
//| figure: rf-repair
//| label: fig-rf-repair
//| fig-cap: "@ex-rf-repair 的执行，逐个事件进行。每一行是一台服务器的日志，方格里的数字是条目的任期，带朱红框的方格是已提交的条目，三角形标出 S1 为这台服务器保存的 nextIndex。开始时 S5 已经崩溃（虚线框加叉）；初始画面是 S6 的成功回复刚到达 S1 的一步，此时 S3 和 S7 仍在被一步步回退。这次执行与本书 Go 实现的测试 TestFigure7 逐个事件相同。"
```

@fig-rf-repair 里，S7 的三角形要往回走 7 次。论文提到一种一次跳过一整个任期的优化 [@ongaro2014search, 第 5.3 节]，本书的实现不做。

## 安全性：谁可以当选，什么算已提交 {#sec-rf-safety}

日志匹配只保证两份日志一处一致就处处一致，不保证领导者的日志含有每个已提交的条目。一台错过了已提交条目的服务器如果当选，就会用新条目覆盖这些条目，不同的状态机就会执行不同的命令序列 [@ongaro2014search, 第 5.4 节]。Raft 用两条规则排除这种情况，一条限制谁可以当选，一条规定领导者何时可以认定条目已提交。

### 选举限制

论文的思路是：候选人必须得到多数服务器的票，而每个已提交的条目都存在于某个多数派上 [@ongaro2014search, 第 5.4.1 节]。所以只要投票者不把票投给日志比自己旧的候选人，当选者就会有每个已提交的条目。这还不是证明。这条规则直接给出的只是：当选者的日志至少和每个投票者的一样新。要推出它有每个已提交的条目，还要用到提交规则和日志匹配；@ex-rf-fig8 的结局 (d) 就是只靠这条规则不够的例子。“旧”的意思如下。

::: {.definition #def-rf-uptodate title="日志至少一样新"}
比较两份日志的最后一个条目：任期不同时，任期大的那份更新；任期相同时，较长的那份更新。日志 $X$ **至少和**日志 $Y$ **一样新**，是指 $Y$ 不比 $X$ 新 [@ongaro2014search, 第 5.4.1 节]。
:::

@alg-rf-election 第 3 步用的就是这个比较，请求投票为此带着候选人最后一个条目的索引和任期。论文称这条规则为**选举限制**（election restriction）。@ex-rf-repair 里 S4 拒绝 S1 就是因为它：最后一个条目同为任期 6，S4 的日志长一个。

### 提交规则

领导者知道，当前任期的条目一旦存在于多数服务器上就已提交 [@ongaro2014search, 第 5.4.2 节]。更早任期的条目即使已存在于多数服务器上，领导者也不能由此断定它已提交。论文图 8 给出了一个执行，@ex-rf-fig8 把它展开成具体的消息顺序。

::: {.example .trace #ex-rf-fig8 title="论文图 8：存在于多数服务器上的旧条目被覆盖"}
五台服务器，开始时每台的日志只有索引 1 处任期 1 的一个条目。每一行是一步之后的状态，单元格写成“角色 任期：各条目的任期”，× 表示崩溃；已提交的最大索引变大时，“发生的事”末尾写出它。第 1 至 7 步是论文图 8 的 (a) 至 (c)，之后分成两种结局，步数各自接着第 7 步编号。两条规则都启用。

| 步 | 发生的事 | S1 | S2 | S3 | S4 | S5 |
|---|---|---|---|---|---|---|
| 1 | （a）S1 的选举超时先到期，消息全部送达 | 领 2：1 | 跟 2：1 | 跟 2：1 | 跟 2：1 | 跟 2：1 |
| 2 | （a）S3、S4、S5 被隔开；命令 y=2 到达 S1 | 领 2：12 | 跟 2：12 | 跟 2：1 | 跟 2：1 | 跟 2：1 |
| 3 | （b）S1 崩溃，网络恢复；S5 的选举超时到期 | × 2：12 | 跟 3：12 | 跟 3：1 | 跟 3：1 | 领 3：1 |
| 4 | （b）S5 被隔开；命令 z=3 到达 S5 | × 2：12 | 跟 3：12 | 跟 3：1 | 跟 3：1 | 领 3：13 |
| 5 | （c）S5 崩溃，S1 恢复，S4 被隔开；S1 的选举超时到期 | 候 3：12 | 跟 3：12 | 跟 3：1 | 跟 3：1 | × 3：13 |
| 6 | （c）S1 的选举超时再次到期 | 领 4：12 | 跟 4：12 | 跟 4：12 | 跟 3：1 | × 3：13 |
| 7 | （c）命令 w=4 到达 S1，它发出的消息全部丢失 | 领 4：124 | 跟 4：12 | 跟 4：12 | 跟 3：1 | × 3：13 |
| 8 | （d）S1 崩溃，S5 恢复，网络恢复；S5 的选举超时到期 | × 4：124 | 跟 4：12 | 跟 4：12 | 跟 4：1 | 候 4：13 |
| 9 | （d）S5 的选举超时再次到期 | × 4：124 | 跟 5：13 | 跟 5：13 | 跟 5：13 | 领 5：13 |
| 10 | （d）S1 恢复；S5 发出心跳 | 跟 5：13 | 跟 5：13 | 跟 5：13 | 跟 5：13 | 领 5：13 |
| 11 | （d）命令 v=5 到达 S5；之后又一次心跳；提交到索引 3 | 跟 5：135 | 跟 5：135 | 跟 5：135 | 跟 5：135 | 领 5：135 |
| 8 | （e）S1 发出心跳，带着 w=4；提交到索引 3 | 领 4：124 | 跟 4：124 | 跟 4：124 | 跟 3：1 | × 3：13 |
| 9 | （e）S1 崩溃，S5 恢复，网络恢复；S5 的选举超时到期 | × 4：124 | 跟 4：124 | 跟 4：124 | 跟 4：1 | 候 4：13 |
| 10 | （e）S5 的选举超时再次到期 | × 4：124 | 跟 5：124 | 跟 5：124 | 跟 5：1 | 候 5：13 |
| 11 | （e）S2 的选举超时到期 | × 4：124 | 领 6：124 | 跟 6：124 | 跟 6：124 | 跟 6：124 |
| 12 | （e）命令 u=6 到达 S2；之后又一次心跳；提交到索引 4 | × 4：124 | 领 6：1246 | 跟 6：1246 | 跟 6：1246 | 跟 6：1246 |
:::

第 6 步之后，任期 2 的 y=2 已在 S1、S2、S3 上，是多数，但 S1 的当前任期是 4，按提交规则不提交它。结局 (d) 说明这是必要的：S5 的最后一个条目（任期 3）比 S2、S3、S4 的新，它在第 9 步得到这三台的票，当选后用 z=3 覆盖了从未提交的 y=2。去掉提交规则，S1 在第 6 步就提交 y=2，这次覆盖就删掉了一个已提交的条目。只靠选举限制也不够：投给 S5 的 S2、S3 都有 y=2，S5 的日志比它们的新，却没有 y=2。

结局 (e) 里，S1 崩溃前把任期 4 的 w=4 复制到 S2、S3（第 8 步），w=4 提交，它前面的 y=2 由日志匹配随之间接提交 [@ongaro2014search, 第 5.4.2 节]。此后 S2、S3 的日志比 S5 的新，不投给它，当选的是 S2。去掉选举限制，S5 在第 10 步就能当选，覆盖这两个已提交的条目。

```{figure}
//| figure: rf-fig8
//| label: fig-rf-fig8
//| fig-cap: "@ex-rf-fig8 的执行，逐步进行。每一行是一台服务器的日志，方格里的数字是条目的任期，品红的框标出这一步新出现的条目，带朱红框的方格是已提交的条目，崩溃的服务器整行画成虚线框加叉；最上面一行写出网络是否被隔开。“协议”一栏可以去掉提交规则或选举限制，“结局”一栏选 (d) 或 (e)。去掉提交规则，结局 (d) 在第 9 步删掉一个已提交的条目；去掉选举限制，结局 (e) 在第 10 步删掉两个；其余四种组合不删除已提交的条目。每种组合的执行都与本书 Go 实现中的同一次执行逐个事件相同。"
```

需要提交规则，是因为领导者复制旧任期的条目时，条目保留原来的任期号 [@ongaro2014search, 第 5.4.2 节]；@sec-rf-compare 会看到 Paxos 在这里的做法不同。

### 已提交的条目不会丢失

两条规则合起来给出领导者完整性，证明依据论文的论证 [@ongaro2014search, 第 5.4.3 节]。“选举第 3 步”指 @alg-rf-election 的第 3 步，“复制第 5 步”指 @alg-rf-replication 的第 5 步，余类推。

::: {.theorem #thm-rf-completeness title="领导者完整性"}
考虑 @alg-rf-election 与 @alg-rf-replication 的任意一次执行，它满足四个假设。服务器只会崩溃，恢复后照算法继续，不做算法之外的事。currentTerm、votedFor 和日志在崩溃后不丢失；一个事件对它们的修改，在这个事件发出的任何消息离开服务器之前就已保存。消息可能延迟、丢失、重复、乱序，但内容不被篡改。服务器的集合固定，共 $n$ 台。设任期 $t$ 的领导者按 @alg-rf-replication 第 5 步提交了索引 $i$ 处的条目 $e$，$e$ 的任期是 $t$。那么任期大于 $t$ 的每一个领导者，当选时日志里都有 $e$。
:::

::: {.proof}
假设结论不成立。设 $t'$ 是大于 $t$、其领导者当选时日志里没有 $e$ 的最小任期，这个领导者记作 $R$。

1. 任期 $t$ 的领导者提交 $e$ 时，算上它自己，超过 $n/2$ 台服务器的 matchIndex 不小于 $i$（复制第 5 步）。matchIndex 来自任期 $t$ 里的成功回复（复制第 4 步），回复说明这台服务器的日志到那个索引为止与领导者一致。所以这些服务器组成的集合 $A$ 中，每一台都曾持有 $e$：领导者创建了它，其余的在回复时持有它。
2. $R$ 当选时，有超过 $n/2$ 台服务器在任期 $t'$ 里投给了它（选举第 4 步），记这个集合为 $W$。由 @lem-px-intersect，$A$ 与 $W$ 有公共成员，记作 $s$。
3. $s$ 先持有 $e$，后投票给 $R$。若 $s$ 就是任期 $t$ 的领导者，它在任期 $t$ 里创建 $e$，进入任期 $t'$ 之后才投票。否则 $s$ 投票时 currentTerm 已是 $t'$，此后不再变小，它会拒绝任期 $t < t'$ 的追加条目（选举第 6 步），不会为任期 $t$ 的领导者回复成功。
4. $s$ 投票时日志里仍有 $e$。在这之间，$s$ 的日志只会在复制第 3 步因冲突而删除条目，重启不改变日志。这期间 $s$ 接收的追加条目来自任期 $t$ 至 $t' - 1$ 的领导者（任期 $t'$ 的在 $R$ 当选之后才发出），条目取自发送时领导者的日志。任期 $t$ 的领导者创建 $e$ 之前发出的消息只到索引 $i - 1$ 为止。其余消息发送时，领导者已有 $e$：任期 $t$ 的领导者创建了它，其余领导者由 $t'$ 的最小性当选时就有它，又只追加。由日志匹配（@lem-rf-log-matching），两种消息在 $i$ 及之前都与 $s$ 的日志相同，不会删掉 $e$。
5. $s$ 投票给 $R$，按选举第 3 步，$R$ 的日志至少和 $s$ 的一样新（@def-rf-uptodate）。比较两者最后一个条目，只有两种情况，下面两步各导出矛盾。
6. 最后一个条目的任期相同，记为 $t''$，$R$ 的日志不比 $s$ 的短。任期为 $t''$ 的条目都由任期 $t''$ 的领导者按索引顺序追加，它在创建 $R$ 的最后一个条目时，日志里已经有 $s$ 的最后一个条目。由日志匹配，$R$ 的日志先与这个领导者的日志、再与 $s$ 的日志在 $s$ 的最后一个索引及之前相同，因而有 $e$。矛盾。
7. $R$ 最后一个条目的任期 $t''$ 比 $s$ 的大。$s$ 的日志里有任期 $t$ 的 $e$，日志里的任期从前往后不减（@lem-rf-log-matching），所以 $s$ 最后一个条目的任期至少是 $t$，于是 $t'' > t$。$R$ 当选时日志里只有更早任期的条目，所以 $t'' < t'$。由 $t'$ 的最小性，任期 $t''$ 的领导者有 $e$，它在 $e$ 之后追加了 $R$ 的最后一个条目。由日志匹配，$R$ 的日志也有 $e$。矛盾。

所以这样的 $t'$ 不存在。
:::

证明用到两条规则。提交规则保证 $e$ 的任期就是提交它的任期 $t$，第 7 步用到这一点；去掉它，@ex-rf-fig8 的结局 (d) 删掉一个已提交的条目。选举限制用在第 5 步；去掉它，结局 (e) 删掉两个。四个假设也缺一不可。服务器不照算法行事或篡改消息，见 @sec-byzantine。服务器忘记 votedFor 或 currentTerm，或者发出同意之后才保存 votedFor，都可能在一个任期里投两票，选出两个领导者（@exr-rf-forget），它们可以在同一个索引上提交不同的条目。丢了日志也不行：三台服务器中，S1 在任期 1 把 x=1 复制到 S2 后提交，S2 重启时丢了日志，S1 崩溃，S3 以空日志参选，得到 S2 的票，当选时没有 x=1。成员变更时，新旧成员配置的多数派可以不相交（@sec-rf-membership）。证明没有用到时间假设：消息多慢、丢了多少、哪台服务器何时崩溃，都不影响论证。

定理加上日志匹配，也覆盖了间接提交的条目（如结局 (e) 的 y=2），给出状态机安全性。

::: {.corollary #cor-rf-state-machine title="状态机安全性"}
在 @thm-rf-completeness 的假设下，一台服务器把索引 $i$ 处的条目应用到状态机之后，任何服务器都不会在索引 $i$ 上应用一个不同的条目。
:::

::: {.derivation title="状态机安全性：证明思路"}
服务器应用一个条目时，条目已提交，服务器的日志到这个条目为止与领导者的日志相同 [@ongaro2014search, 第 5.4.3 节]。取任何服务器应用索引 $i$ 的最小任期，由 @thm-rf-completeness，此后各任期的领导者都有这个条目，以后应用索引 $i$ 的服务器应用的是同一个条目。作者另有一份完整的非形式证明 [@ongaro2014search, 第 9.2 节]。
:::

本书还让一个随机测试程序安排事件：在 3 台和 5 台服务器上各运行 1,000 次、每次 3,000 个事件。每个事件随机地送达、丢弃或重复一条消息，推进时钟，交来命令，让服务器崩溃或恢复，或者隔开网络；消息不被篡改，崩溃保留持久状态。每个事件之后检查五条性质，没有一次违反。去掉提交规则，3 台的 1,000 次中有 51 次、5 台的有 6 次违反领导者完整性。去掉选举限制，分别是 954 次和 897 次。这些计数只是这个随机测试程序和这些随机数种子的性质，随机测试不能代替证明。

::: {.case title="Moot 的旧领导者还能答复客户端吗"}
设 Moot 的三个副本用 Raft 组织，S1 是任期 4 的领导者。它与另外两台之间的网络断了，S2、S3 选出任期 5 的领导者，继续接受写入。一个仍连着 S1 的客户端写入 x=2：S1 把它追加到日志，却得不到多数，提交不了。领导者要等条目应用到状态机之后才答复客户端 [@ongaro2014search, 图 2]，与 @sec-px-safety 里 Moot 的答复规则一致，这个客户端等不到答复。网络恢复后 x=2 被覆盖；它从未提交，不违反 @thm-rf-completeness。

读请求更容易出错：S1 若直接用自己的状态机回答，给出的可能是已被任期 5 改写的旧值。论文的办法是，领导者在任期开始时提交一个空操作条目，以便确知哪些条目已提交 [@ongaro2014search, 第 8 节]。回答只读请求之前，它先与多数服务器交换一次心跳，确认自己没有被取代。对 Moot 来说，一次读也要等多数副本回复一轮。
:::

## 一个最小的 Go 实现 {#sec-rf-go}

前几节的两个算法框与本书附带的最小 Raft 实现一致，代码在 [code/raft/raft.go](../../code/raft/raft.go)，只用 Go 标准库，按论文图 2 和第 5.1 至 5.4 节实现。一台服务器是一个 `Node`，一个确定性的状态机：没有协程、计时器和输入输出。调用者每次交给它一个事件：`Step` 交来一条消息，`Tick` 让时间前进一个周期，`Propose` 交来一条客户端命令。然后调用者用 `Messages` 取走它要发出的消息；送不送达、何时送达、送达几次，都由调用者决定。选举超时是唯一的随机来源，取自 `Config` 给定的随机数源，一次执行可以由种子完整地重现。

服务器的状态按论文图 2 分成持久的和易失的两部分：

```go
// persistent is the "persistent state on all servers" of Figure 2.
type persistent struct {
	currentTerm int     // the latest term this server has seen
	votedFor    int     // the candidate that received this server's vote in currentTerm, or 0
	log         []Entry // log[i-1] holds the entry at index i: in the paper the first index is 1
}

// volatile is everything a crash loses.
type volatile struct {
	role        Role
	commitIndex int               // index of the highest entry known to be committed
	lastApplied int               // index of the highest entry applied to the state machine
	kv          map[string]string // the state machine

	// Leaders only, reinitialized after each election. Indexed by server id.
	nextIndex  []int // the index of the next entry to send to each server
	matchIndex []int // the highest index known to be replicated on each server

	votes []bool // candidates only: votes[id] says whether server id granted its vote

	electionElapsed  int // ticks since the election timer was reset
	electionTimeout  int // drawn anew at each reset
	heartbeatElapsed int // leaders only: ticks since the last heartbeat

	msgs []Message // the outbox, emptied by Messages
}
```

`Restart` 模拟一次崩溃和恢复：保留 `persistent`，丢掉 `volatile`，服务器以跟随者的身份回来，状态机从空开始，等得知提交位置后再把日志重新应用一遍。崩溃只能落在两个事件之间，所以一个事件对持久状态的修改，在它产生的任何消息离开服务器之前就已经“在稳定的存储上”了。@thm-rf-completeness 关于持久状态的假设，在这里就是这样满足的。

投票（@alg-rf-election 第 3 步）和 @def-rf-uptodate 的比较：

```go
func (n *Node) handleRequestVote(m Message) {
	reply := Message{Kind: RequestVoteReply, To: m.From, Term: n.currentTerm}
	// RequestVote receiver, step 1: reply false if term < currentTerm.
	if m.Term < n.currentTerm {
		n.send(reply)
		return
	}
	// Step 2: if votedFor is null or candidateId, and the candidate's log is at
	// least as up-to-date as the receiver's log, grant the vote.
	if (n.votedFor == 0 || n.votedFor == m.From) &&
		(n.candidateUpToDate(m.LastLogIndex, m.LastLogTerm) || !n.rules.electionRestriction) {
		// votedFor is persistent for this reason: a server that forgot its
		// vote in a restart could vote again in the same term for another
		// candidate, and the term could get two leaders.
		n.votedFor = m.From
		// Followers: granting a vote resets the election timer. Refusing one
		// does not: a candidate whose log is too far behind to win must not
		// keep the others from timing out and standing themselves.
		n.resetElectionTimer()
		reply.VoteGranted = true
	}
	n.send(reply)
}

// candidateUpToDate is the election restriction of §5.4.1: a candidate's log
// is at least as up-to-date as this node's if its last entry has a later term,
// or the same last term and at least the same length. A winner's log is then
// at least as up-to-date as each voter's. That it holds every committed entry
// follows only together with the commit rule of §5.4.2 and Log Matching
// (the argument of §5.4.3).
func (n *Node) candidateUpToDate(lastIndex, lastTerm int) bool {
	myLastTerm := n.termAt(n.lastLogIndex())
	if lastTerm != myLastTerm {
		return lastTerm > myLastTerm
	}
	return lastIndex >= n.lastLogIndex()
}
```

跟随者处理追加条目（@alg-rf-replication 第 3 步）。此前，任期更小的消息已被拒绝，计时器已归零（@alg-rf-election 第 6 步）；下面从一致性检查开始：

```go
	// Step 2: reply false if the log has no entry at prevLogIndex whose term
	// matches prevLogTerm. This consistency check is the induction step of the
	// Log Matching Property.
	if m.PrevLogIndex > n.lastLogIndex() || n.termAt(m.PrevLogIndex) != m.PrevLogTerm {
		n.send(reply)
		return
	}
	// Step 3: if an existing entry conflicts with a new one (same index,
	// different terms), delete it and all that follow. Step 4: append any new
	// entries not already in the log. Only a conflict deletes anything. A
	// delayed or duplicated message carries a prefix of entries the log
	// already has; cutting the log after its last entry would delete entries
	// that a later message added and the leader may already have counted
	// toward a commit.
	for i, e := range m.Entries {
		index := m.PrevLogIndex + 1 + i
		if index <= n.lastLogIndex() {
			if n.termAt(index) == e.Term {
				continue // already in the log
			}
			n.log = n.log[:index-1] // step 3: a conflict
		}
		n.log = append(n.log, m.Entries[i:]...) // step 4
		break
	}
	// Step 5: if leaderCommit > commitIndex, set commitIndex = min(leaderCommit,
	// index of last new entry). The log is known to match the leader's only up
	// to that entry; anything after it may be left over from another term.
	// (This leader always sends its log to the end, so here the minimum is
	// leaderCommit. It matters where a message carries part of the log.)
	lastNew := m.PrevLogIndex + len(m.Entries)
	if m.LeaderCommit > n.commitIndex {
		n.commitIndex = min(m.LeaderCommit, lastNew)
	}
	reply.Success, reply.MatchIndex = true, lastNew
	n.send(reply)
}
```

领导者推进提交位置（@alg-rf-replication 第 5 步）：

```go
func (n *Node) advanceCommitIndex() {
	// Leaders: if there exists an N such that N > commitIndex, a majority of
	// matchIndex[i] >= N, and log[N].term == currentTerm, set commitIndex = N.
	for N := n.lastLogIndex(); N > n.commitIndex; N-- {
		// §5.4.2: count replicas only for an entry of the current term. An
		// entry of an earlier term can be stored on a majority and still be
		// overwritten by a later leader (Figure 8 of the paper). It becomes
		// committed only with a later entry of the current term, by the Log
		// Matching Property.
		if n.rules.currentTermCommit && n.termAt(N) != n.currentTerm {
			continue
		}
		replicas := 1 // the leader's own log
		for id := 1; id <= n.cfg.N; id++ {
			if id != n.cfg.ID && n.matchIndex[id] >= N {
				replicas++
			}
		}
		if replicas > n.cfg.N/2 {
			n.commitIndex = N
			return
		}
	}
}
```

`rules` 里的两个开关只供测试使用，`NewNode` 创建的服务器两条规则都打开。

实现省略了论文第 6 至 8 节（成员变更、日志压缩、客户端与只读请求），不把持久状态真正写到磁盘，新领导者也不追加空操作条目。

测试在模拟的网络上运行。[check_test.go](../../code/raft/check_test.go) 在每个事件之后检查五条性质，[safety_test.go](../../code/raft/safety_test.go) 是随机测试程序。[scenario_test.go](../../code/raft/scenario_test.go) 重放图 7 和图 8，[liveness_test.go](../../code/raft/liveness_test.go) 检查网络恢复后能提交命令。本章的图用这个设计的 TypeScript 移植，与 Go 测试逐个事件相同。

## 成员变更 {#sec-rf-membership}

到这里服务器的集合一直是固定的，这是 @thm-rf-completeness 的假设之一。实际的系统要更换坏掉的服务器，也要改变副本的数目 [@ongaro2014search, 第 6 节]。论文把参与共识的服务器集合称为集群的**成员配置**（configuration），旧成员配置和新成员配置记作 $C_{\text{old}}$ 和 $C_{\text{new}}$。

直接从旧成员配置切换到新成员配置是不安全的 [@ongaro2014search, 第 6 节]。各服务器不可能在同一时刻切换，过渡期间集群可能分裂成两个互不相交、各自做决定的多数派。论文图 10 的例子是从三台扩到五台：有一个时刻，同一个任期里可以选出两个领导者，一个得到 $C_{\text{old}}$ 的多数，一个得到 $C_{\text{new}}$ 的多数 [@ongaro2014search, 图 10]。例如 S1、S2 仍按 $C_{\text{old}} = \{S1, S2, S3\}$ 计票，两台就是多数；S3、S4、S5 已按 $C_{\text{new}} = \{S1, \dots, S5\}$ 计票，三台是多数。两组没有公共成员，@lem-rf-election-safety 证明的最后一步和 @thm-rf-completeness 证明的第 2 步都找不到共同的投票者。

论文的做法是两阶段的**联合共识**（joint consensus）[@ongaro2014search, 第 6 节]。集群先切换到一个过渡成员配置 $C_{\text{old,new}}$：条目要复制到两者的所有服务器上，两者中的任何服务器都可以当领导者，而选举和提交都要分别得到 $C_{\text{old}}$ 的多数和 $C_{\text{new}}$ 的多数。成员配置作为特殊的条目写进复制日志；一台服务器一旦把新的成员配置条目加进日志，就按它做此后所有的决定，不论这个条目是否已提交。$C_{\text{old,new}}$ 提交之后，领导者再追加 $C_{\text{new}}$ 的条目。

Ongaro 的博士论文后来改用一种更简单的做法：不允许可能产生不相交多数派的变更，一次只增加或删除一台服务器，更复杂的变更由一串这样的变更组成 [@ongaro2014consensus, 第 4.1 节]。增删一台时，旧成员配置的任何多数派都与新成员配置的任何多数派相交（@exr-rf-members），所以可以直接切换。新成员配置照样作为条目写进日志，每台服务器一旦把它加进日志就按它计票；上一次变更的条目提交之后，领导者才开始下一次变更。

后来发现，这个做法有一个错误。2015 年 Ongaro 在 raft-dev 邮件列表上公布了 Huanchen Zhang 在一个课程项目里找到的反例 [@ongaro2015bug]。错误出现在跨越任期的地方：两个并发的、相互竞争的变更可能各自得到互不相交的法定人数。集群从偶数台服务器开始、同时请求了多个不同的变更、领导者又更换了，三个条件同时成立时，可能丢失数据，出现永久的脑裂。脑裂（split brain）指法定人数不相交的两组服务器各自做出决定。联合共识不受影响。他提出的修正是：领导者提交一个本任期的条目之前，不得追加新的成员配置条目。理由与提交规则相通：领导者提交了本任期的条目，就知道自己有最新的已提交成员配置，前任留下的未提交成员配置再也不会被提交。

::: {.case title="Moot 怎样从三个副本扩到五个"}
设 Moot 要把副本从三个增加到五个，以便同时容忍两个副本崩溃。按单台服务器变更，这要分两次：三台变四台，这个成员配置条目提交之后再变五台。四台时多数是三台，和三台时一样只能容忍一台崩溃。四台又是偶数，正合上述错误的第一个条件，所以追加四变五的条目之前，领导者要先提交一个本任期的条目。新服务器的日志是空的，论文的做法是让它先以不投票的成员加入，领导者向它复制条目，计算多数时不算它。它追上日志之后再变更成员配置，否则在它追上之前可能无法提交新条目 [@ongaro2014search, 第 6 节]。本书的 Go 实现不包含成员变更。
:::

## Raft 与 Multi-Paxos 的差别有多大 {#sec-rf-compare}

Raft 的论文说它与 Paxos 一样高效，又比 Paxos 容易理解 [@ongaro2014search, 摘要]。Howard 与 Mortier 综合已发表的描述，写出一个简化的 Multi-Paxos，并用 Raft 论文的写法描述它：只有服务器一种角色，有任期、请求投票和追加条目，条目按顺序复制和决定 [@howard2020paxos, 第 1、5 节]。他们假设没有拜占庭故障，不假设同步，但假设消息可靠并按顺序送达；没有比较垃圾回收、日志压缩、读操作和成员变更 [@howard2020paxos, 第 2、3 节]。

在这个写法下，两者只在领导者选举上不同，具体有三点 [@howard2020paxos, 第 3.3、6 节]：

1. Paxos 把任期分给各服务器，每台服务器只能在分给它的任期里当候选人：服务器从 0 起编号，任期除以服务器数的余数等于它的编号。Raft 允许任何跟随者在任何任期参选，同一任期每个跟随者只投一票。
2. Paxos 的跟随者投票给任何候选人；Raft 的跟随者只投给日志至少和自己一样新的候选人。
3. 领导者日志里有更早任期的未提交条目时，Paxos 把它们改成当前任期再复制，Raft 保留它们原来的任期。

第 2 点是选举限制，第 3 点是提交规则的来由。在他们的 Paxos 里，同意投票的回复附上跟随者日志中候选人提交位置之后的全部条目，候选人对每个索引取任期最大的条目，以自己的新任期写入日志，然后才成为领导者 [@howard2020paxos, 第 3.3 节]。这是 @sec-px-protocol 的沿用规则，对每个位置各用一次。条目都换成了当前任期，就不需要提交规则；代价是选举时要传送日志条目，而 Raft 的选举不传任何条目 [@howard2020paxos, 第 4 节]。

Raft 的论文说 Raft 更容易理解，他们的结论相反（On the contrary）：两种算法在可理解性上没有明显（significantly）差别，而与 Paxos 相比，Raft 的领导者选举出奇地轻量（surprisingly lightweight）[@howard2020paxos, 第 6 节]。摘要里说，他们推测（surmise）Raft 的可理解性很大程度上来自论文清楚的讲法，而不是算法本身 [@howard2020paxos, 摘要]。第 6 节则说他们已经表明（demonstrated），Raft 的可理解性很大程度上来自它务实的抽象和出色的讲法 [@howard2020paxos, 第 6 节]。这是一个论证：依据是把两者用同一套写法描述，再逐项比较，没有测量读者。

Raft 的论文另有一项实验 [@ongaro2014search, 第 9.1 节]：两所大学的 43 名学生先后学两种算法、各做一次测验，约一半人先学 Paxos；满分 60 分，Raft 的平均分是 25.7，Paxos 的是 20.8。作者指出实验在两方面有利于 Paxos：15 人报告学过 Paxos，Paxos 的视频长 14%。作者在引言里说，43 人中有 33 人答 Raft 的题比答 Paxos 的好，Raft 明显（significantly）比 Paxos 容易理解 [@ongaro2014search, 第 1 节]。两项研究回答的问题不同：这项实验比较的是两段讲课，Howard 与 Mortier 比较的是用同一套写法描述的两个算法。

## 边界：领导者的代价 {#sec-rf-limits}

**领导者带来的。** 正常情况下，一个新条目只需一轮发往多数服务器的消息就能复制 [@ongaro2014search, 第 5.3 节]，即 @sec-rf-log 所说的只有第二阶段。

**它要求的。** 第一，领导者崩溃后，系统约有一个选举超时的时间停顿（@ex-rf-failover）。第二，超时的长短要对网络和故障做出估计。论文给出的时序要求是

$$
\text{broadcastTime} \ll \text{electionTimeout} \ll \text{MTBF},
$$ {#eq-rf-timing}

其中 broadcastTime 是一台服务器并行地向所有服务器发出请求并收到回复的平均时间，MTBF 是单台服务器两次故障之间的平均时间 [@ongaro2014search, 第 5.6 节]。广播时间应比选举超时小一个数量级，选举超时应比 MTBF 小几个数量级。广播时间因存储技术不同约为 0.5 至 20 毫秒，选举超时因此大概在 10 至 500 毫秒之间。安全性不依赖时间，可用性不可避免地依赖时间。@eq-rf-timing 不成立时，Raft 仍不会给出错误的结果，但可能选不出、也留不住一个稳定的领导者。

第三，一些优化把安全性也交给了时间。租约是一段约定的时间，其间没有别的服务器会取代持有它的服务器。领导者可以把心跳当作租约，在租约内直接回答读请求，但这要假设时钟的偏差有界 [@ongaro2014search, 第 8 节]。第四，更换本身会成为问题。Chandra 等人指出，网络时断时续时，@sec-rf-log 里省掉 propose 消息的优化有一个稳定性问题 [@chandra2007paxos, 第 5.2 节]。该文的 master 就是领导者，序号就是提案编号。master 暂时断开，其余副本选出新 master；旧 master 若连上另一个副本、提高了序号，可能又取代新 master，如此往复。他们让 master 定期运行一轮完整的 Paxos，主动提高自己的序号。


**本章的模型不回答的。** 在这两个算法里，领导者只用来保证进展（@sec-rf-log）。在异步系统里，确定性的算法要解决共识，得有一个部件告诉它谁可能已经崩溃，称为失效检测器。这个部件最少要提供什么，@sec-ld-omega 给出精确的结果。不依赖领导者取得进展的办法见 @sec-leaders。本章假设服务器只会崩溃，会说谎的服务器见 @sec-byzantine。Raft 保证各服务器按同一顺序执行同一串命令，不判断一条命令该不该执行；被提交的写入好不好，是 @sec-validity 的问题。

## 延伸阅读 {#sec-rf-reading .unnumbered}

- @ongaro2014search 是本章的依据。它的图 2 把算法（不含成员变更和日志压缩）浓缩在一张图里，第 5 节逐条解释。读过本章之后对照图 2，可以检查自己是否记全了每一条规则。
- @ongaro2014consensus 是 Ongaro 的博士论文，讲成员变更的一章改用单台服务器的变更。读它时一并读 @ongaro2015bug，那里有错误的反例和提出的修正。
- @howard2020paxos 用 Raft 的写法描述 Multi-Paxos，它的表 1 汇总了两者的差别。
- @vanrenesse2015paxos 给出了可以变更成员的多值 Paxos 的完整伪代码，并用不变式来解释。@sec-rf-log 只给了草图，想看完整算法的读者可以读它。
- @chandra2007paxos 报告了把 Paxos 做成生产系统时遇到的问题。作者的结论之一是，Paxos 算法的描述与真实系统的需要之间有很大的距离 [@chandra2007paxos, 第 9 节]。

## 练习 {#sec-rf-exercises .unnumbered}

::: {.exercise #exr-rf-vote title="谁能当选"}
回到 @ex-rf-repair 开始时的七份日志。设 S1 和 S5 都崩溃了，其余五台在运行，都还没有在新任期里投票；又设每台候选人发起选举时的任期都大于其余服务器的 currentTerm。S2、S3、S4、S6、S7 中谁可以当选？对每一台，数一数在运行的服务器中有几台会投给它（算上它自己）。

::: solution
七台的多数是 4 台。按 @def-rf-uptodate 比较最后一个条目（索引，任期）：S2 (a) 是 (9, 6)，S3 (b) 是 (4, 4)，S4 (c) 是 (11, 6)，S6 (e) 是 (7, 4)，S7 (f) 是 (11, 3)。S4 的日志至少和每一台的一样新，得 5 票，可以当选。S2 不如 S4 新（同为任期 6，较短），比其余三台新，得 4 票，也可以当选。S6 只比 S3（同为任期 4，较长）和 S7（任期更大）新，得 3 票。S3 只比 S7 新，得 2 票。S7 只有自己一票。S6、S3、S7 都不能当选。注意 S7 的日志与 S4 的一样长，在运行的五台里没有更长的，它却最旧：比较先看最后一个条目的任期。
:::
:::

::: {.exercise #exr-rf-forget title="忘记投票的服务器"}
假设服务器把 votedFor 只保存在内存里，重启后就丢了，currentTerm 和日志仍然持久。在三台服务器上构造一个执行，使同一个任期出现两个领导者。

::: solution
S1 超时，进入任期 1，向 S2、S3 请求投票。请求送达 S2，S2 投给 S1，回复送达，S1 得到两票，成为任期 1 的领导者。S1 发给 S3 的请求投票和它当选后发出的两条追加条目全部丢失。S2 崩溃后重启，currentTerm 仍是 1，votedFor 却空了。S3 的超时到期，它从任期 0 进入任期 1，向 S2 请求投票；S2 在任期 1 里没有投票的记录，于是投给 S3。S3 也得到两票，任期 1 有了两个领导者，违反选举安全性。@lem-rf-election-safety 的证明用到“votedFor 在崩溃后不丢失”的地方，就是这一步。
:::
:::

::: {.exercise #exr-rf-members title="一次只变一台"}
(1) 从三台服务器扩到五台，旧成员配置是 $\{S1, S2, S3\}$，新成员配置是 $\{S1, \dots, S5\}$。找出旧成员配置的一个多数派和新成员配置的一个多数派，使它们没有公共成员。(2) 证明从 $n$ 台增加一台时，旧成员配置的任何多数派都与新成员配置的任何多数派相交。删除一台的情形与此对称。

::: solution
(1) $\{S1, S2\}$ 是旧成员配置的多数派，$\{S3, S4, S5\}$ 是新成员配置的多数派，两者不相交，这就是 @sec-rf-membership 的例子。(2) 旧成员配置的多数派至少有 $\lfloor n/2 \rfloor + 1$ 台，新成员配置的多数派至少有 $\lfloor (n+1)/2 \rfloor + 1$ 台，而 $\lfloor n/2 \rfloor + \lfloor (n+1)/2 \rfloor = n$，所以两者的成员数之和至少是 $n + 2$。两者都是新成员配置的 $n + 1$ 台服务器的子集，成员数之和超过 $n + 1$，按 @lem-px-intersect 的论证必有公共成员。增加两台时，若 $n$ 是奇数，和可能只有 $n + 2$，等于新成员配置的大小，就不再有这个保证。(1) 就是 $n = 3$ 的情形。
:::
:::
