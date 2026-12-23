---
status: done
synopsis: "同一个词在各部分的不同含义，各章对照表里相互对应的概念，以及全书术语的中英文对照。"
---
# 术语对照 {#sec-terms}

本书每一章只使用一个学科的词汇，同一个词到了另一部分可能指另一件事。这一页把各章的用法并排放在一起，供跨章查阅，分三部分：同一个词在各部分的含义，各章对照表里相互对应的概念，以及全书术语的中英文对照。每一项都指向给出它的小节，这里不另下定义。

## 同一个词，不同的含义 {#sec-terms-same-word}

@tbl-terms-same-word 按词排列。每一行是这个词在一个部分里的一种含义，并指向给出这个含义的小节；同一部分里有两种含义时分两行。表中只列出本书给过含义的部分。

::: {.table #tbl-terms-same-word title="同一个词在各部分的含义"}
| 词 | 在各部分的含义 |
|---|---|
| **共识** | 在 @sec-part-coordination 指一个技术问题：正确的进程对一个值达成一致，满足一致性、有效性和终止性（@def-im-consensus） |
|  | 在 @sec-part-organization 指几种不同的东西：受影响者在理性商谈中都能同意的规范，不同学说出于各自理由支持的政治原则，权力分享的制度，所有异议都得到处理、做这项工作的人积极支持的决定，圈内没有人反对的提议，以及对手之间只共有自由与平等两条原则的冲突的共识（@tbl-mg-meanings）；转述 Fogel 时，指有人提出已经达成共识而没有人反对（@sec-vx-fork） |
|  | 在 @sec-part-ai 沿用前两种：调解者算的是 @tbl-mg-meanings 里哪一种，或者哪一种都不是（@tbl-md-meanings）；Krum 不是 @def-im-consensus 意义上的共识（@sec-pt-byzantine） |
|  | 在 @sec-part-ai 另指 Polis 的群体感知的共识：一条意见在各意见群体里得到赞成的概率之积（@sec-md-bridging） |
| **协调** | 在序章（@sec-prologue-three）与 @sec-part-coordination 指协调问题：各方想要的结果相同，选哪个都行，要紧的只是所有人落到同一个选项上（@sec-conventions） |
|  | 在 @sec-part-organization 的组织意义上，指管理活动之间的依赖关系（Malone 与 Crowston，@sec-na-public），例如五种协调机制（@sec-pw-mechanisms） |
|  | 在 @sec-part-organization 的机器意义上，指机器之间为确认已经收到全部相关的消息而交换消息（@def-na-calm） |
|  | 在 @sec-part-ai 指协调失败：各方的目标相同而且明确，行为却对不到一起（@sec-cp-risks） |
| **同意**、**一致同意原则** | 在 @sec-part-preference 指一致同意：所有人都严格偏好的，社会也严格偏好；Geanakoplos 把帕累托原则称为一致同意原则（@sec-ar-setup） |
|  | 在 @sec-part-truth 指一致同意：定罪要求所有陪审员都投有罪（@sec-jt-strategic）；一致同意原则：所有人都接受的命题，集体也接受（@sec-ja-arrow） |
|  | 在 @sec-part-organization 指同意决策：以圈内有没有人反对为准（@sec-mg-consent）；Buchanan 与 Tullock 的规则要求一定比例的成员同意一项集体行动（@sec-vx-calculus） |
| **一致** | 在 @sec-part-coordination 指一致性（agreement）：任何两个正确的进程不决定不同的值（@def-im-consensus） |
|  | 在 @sec-part-preference 指一致同意（unanimity）：各投票者的偏好相同；与 @sec-part-coordination 的一致性没有对应（@sec-of-table） |
|  | 在 @sec-part-truth 指判断集一致（consistent）：有一种真假指派，使接受的命题全都为真（@sec-ja-framework） |
|  | 在 @sec-part-organization 多指一致同意；@sec-no-agreement 取较宽的意思：一个群体对同一件事只采用一个决定，不一定是一致同意；CALM 定理说的“一致”指程序合流（@def-na-calm） |
| **有效性** | 在 @sec-part-coordination 指对被决定的值的约束：它是某个进程的输入（@def-im-consensus）；更强的条件见 @sec-validity |
|  | 在 @sec-part-organization 指 Habermas 的有效性主张：商谈中有待论证、要说服所有对话者接受的主张（@sec-mg-deliberative） |
|  | 在 @sec-part-organization 也指规范的有效：一项规范只有所有受影响的人在理性商谈中都能同意，才是有效的（@sec-mg-deliberative） |
| **独立** | 在 @sec-part-coordination 指故障相互独立：$3f + 1$ 数的是相互独立地出故障的副本（@sec-bz-motive） |
|  | 在 @sec-part-truth 指判断的概率独立，按条件分为四种：PI、CI、SI、UI（@sec-jt-independence）；逐命题独立是对聚合规则的条件（@sec-ja-impossibility）；预测竞赛里的“独立”是实验条件的名称，指看不到别人的预测（@sec-mc-forecasters） |
|  | 在 @sec-part-ai 沿用 @sec-part-truth 的四种：同一模型的多次采样满足 PI 和 CI，不满足 SI 和 UI（@sec-pt-self-consistency） |
|  | 在 @sec-part-ai 另指克隆独立：对聚合规则的要求，加入一个与已有选项几乎相同的选项，不改变哪个非克隆选项当选；与无关选项独立同类，不是上面四种之一（@sec-ac-axioms） |
| **无关选项独立** | 在 @sec-part-preference 指阿罗的条件：一对选项的社会排序只看各人对这一对的排序（@sec-ar-setup） |
|  | 在 @sec-part-preference 指 Nash 的同名公理：可行集缩小而解仍在其中时，解不变（@sec-bg-nash） |
| **多样性** | 在 @sec-part-truth 有三种含义：估计之间的分散（@sec-mc-averaging、@sec-si-experiments）；启发式之间取值不同的位置所占的比例（Hong 与 Page，@sec-mc-diversity）；参与决策的人在视角上的不同（Landemore，@sec-jt-epistemic） |
|  | 在 @sec-part-organization 指暂时的多样性：多样性保留得足够久，使人们不过早放弃一个理论，又不能久到妨碍收敛（Zollman，@sec-rv-zollman） |
| **能力** | 在 @sec-part-truth 指判断正确的概率（competence，@sec-jt-theorem） |
|  | 在 @sec-part-truth 指求解者单独搜索时停止点价值的期望（ability，@sec-mc-diversity） |
| **领导者** | 在 @sec-part-coordination 指协议里负责推进的进程，用来省掉重复的第一阶段（@sec-log）；没有自己的利益，可以随时更换（@sec-ld-limits） |
|  | 在 @sec-part-organization 指掌握职位的人（@sec-power） |
| **议程** | 在 @sec-part-preference 指表决的顺序：哪些方案进入表决，两两之间按什么次序表决（@sec-mn-agenda） |
|  | 在 @sec-part-truth 指要作出判断的命题的集合，对否定封闭（@sec-ja-framework） |
|  | 在 @sec-part-organization 指一个组织在一段时间里实际关注的议题（@sec-agenda） |
|  | 在 @sec-part-ai 沿用 @sec-part-preference 的含义：起草陈述的模型决定哪些方案出现在候选里（@sec-md-risks） |
| **公平** | 在 @sec-part-coordination 指公平份额：定理的证明里，一个值在子多重集 $M$ 中的份数除以 $n - f$（@sec-vd-false） |
|  | 在 @sec-part-preference 指顺序公平的直观要求：足够多的节点先收到甲、后收到乙，输出的日志里甲就应当在乙之前（@sec-of-order）；选拔公民大会成员时的最大公平：满足名额要求的前提下，让池中每个人被选中的概率尽量相等（@sec-al-who） |
|  | 在 @sec-part-organization 指预算的公平份额：增量在各部门之间大致按公平份额分配，与 @sec-part-coordination 的公平份额同名而无关（@sec-ag-incremental） |
|  | 在 @sec-part-organization 也指人们对结果是否公平的看法，与程序是否公正分开测量（@sec-lg-justice） |
| **强连通** | 在 @sec-part-preference 指强连通分量：有向图里互相可达的顶点构成的极大集合（@sec-of-cycle） |
|  | 在 @sec-part-truth 指议程的强连通：极小连通并且路径连通，是命题之间逻辑关系的条件（@sec-ja-arrow） |
|  | 在 @sec-part-truth 指网络的强连通：沿着影响的箭头，从任何人都能走到任何其他人（@sec-si-degroot） |
| **如实投票、策略性投票** | 在 @sec-part-preference 指如实投票：交上自己真实的排序（@sec-mn-example）；按议程表决时，每一轮都投给自己更喜欢的方案（@sec-mn-agenda）。谎报以求更好的结果称为操纵（@def-mn-manipulation） |
|  | 在 @sec-part-truth，如实投票指只根据自己的信号，投给自己看来更可能正确的答案，不同于让选票完整传递信号的信息性投票；策略性投票指对其他人的投法做出最优反应，为的是集体选对，不是私利（@sec-jt-strategic） |
| **理性的** | 在 @sec-part-preference 指 BAR 模型里的理性节点：追求自身利益，偏离协议能提高净效用时才偏离（@sec-of-bar） |
|  | 在 @sec-part-truth，说一组投票策略是理性的，指它是 Nash 均衡，没有人能改变投法使集体选对的概率更高（@sec-jt-strategic） |
| **社会福利函数、福利函数** | 在 @sec-part-preference 指社会福利函数：满足全域和社会排序的规则，从排序组合到社会排序（@def-ar-swf） |
|  | 在 @sec-part-ai 指福利函数：从一组基数的认可到一个数的函数；Bakker 等人原文称社会福利函数（@sec-md-statements） |
| **候选** | 在 @sec-part-coordination 指候选人：Raft 服务器的三种状态之一（@sec-rf-raft） |
|  | 在 @sec-part-preference 指候选者：委员会和参与式预算里可以被选入集合、各有成本的对象（@sec-al-model）；抽象模型里投票者排序的对象称为选项（@sec-mj-cycle） |
|  | 在 @sec-part-ai 指候选组：选出的 $k$ 份陈述，允许重复，相当于委员会（@sec-md-generative） |
| **方案** | 在 @sec-part-preference 指议程和空间模型里进入表决的东西（@sec-mn-agenda） |
|  | 在 @sec-part-organization 指垃圾桶模型里现成的产品或做法，只体现为方案系数（@sec-ag-garbage） |
|  | 在 @sec-part-ai 沿用垃圾桶模型的含义：便宜的提案可以算作方案，也可以算作评审的负担（@sec-cp-garbage） |
| **规范** | 在 @sec-part-organization，“规范意义上的”问一种支配是否值得服从，不问人们实际相信什么（@sec-lg-weber）；Habermas 说，一项规范只有所有受影响的人都能同意，才能声称有效（@sec-mg-deliberative） |
|  | 在 @sec-part-organization 指接口规范：设计相邻两部分的两个小组必须商定的东西（Conway，@sec-na-modules） |
|  | 在 @sec-part-organization 也是组织规范的简称，指组织对现实的一套信念（March，@sec-rv-march） |
| **分叉** | 在 @sec-part-organization 指拿一份源代码去开始一个与原项目竞争的项目（Fogel，@sec-vx-fork）；硬分叉与社交分叉之分，与区块链里的“硬分叉”不是一回事（@sec-vx-healthy） |
|  | 在 @sec-part-ai 多指 @sec-vx-healthy 的社交分叉：平台上仓库的公开副本，改动可能留在里面，不开合并请求（@sec-cp-hypothesis） |
| **辩论** | 在 @sec-part-ai 指 Du 等人的辩论：几个模型实例先各自回答，再读到其他实例的回答并修改自己的（@sec-pt-debate） |
|  | 在 @sec-part-ai 指 Irving 等人的辩论：一种训练方案，两个智能体轮流陈述，由人判断哪一方的信息更真实、更有用（@sec-pt-debate） |
| **寡头** | 在 @sec-part-preference 指寡头规则：一组人一致严格偏好的，社会就严格偏好，其中每人都有否决权（@sec-ar-limits）；Mihara 概括的寡头特征：投票者无穷多时，任意“小”的（仍是无穷的）联盟都可以决定社会偏好（@sec-ar-infinite）；拜占庭寡头：不论正确节点给出什么，故障节点都能决定任何一对命令的先后，与寡头规则无关（@sec-of-oligarchy） |
|  | 在 @sec-part-organization 指组织落到少数人手里，与前两者无关（@sec-pw-iron-law） |
| **锁定、固化** | 在 @sec-part-coordination 指锁定：协议里一个进程锁定一个值（@sec-im-escape），HotStuff 的副本锁定在一个 QC 上（@sec-bz-hotstuff） |
|  | 在 @sec-part-organization 指固化：反复决定中，先被采用的做法或先得利的一方越来越难被替换（@sec-rv-march）；与锁定只是英文相近（lock、lock-in），意思无关 |
| **事件** | 在 @sec-part-coordination 的认知逻辑里，指使一个事实成立的那些世界的集合（@sec-cv-common-knowledge） |
|  | 在 @sec-part-coordination 的 FLP 模型里，指一个进程的一步，由进程和它取到的消息决定（@sec-im-flp） |
| **认可** | 在 @sec-part-preference 指认可投票里的认可：选票只说认可与否，不说程度（@sec-al-model） |
|  | 在 @sec-part-organization 指 Luhmann 的“基本的认可”：国家的决定通常会被接受（@sec-lg-procedure） |
|  | 在 @sec-part-ai 指认可的程度：奖励模型预测的认可是一个数，不只取 0 和 1（@sec-md-statements） |
| **冲突** | 在 @sec-part-coordination 指 EPaxos 里冲突的命令：相互干扰、先执行哪一条结果不同的命令（@sec-ld-epaxos） |
|  | 在 @sec-part-organization 指几个并发的更新各自都可能正确，合起来却违反某个不变量（@sec-na-crdt-limits） |
|  | 在 @sec-part-ai 沿用 @sec-part-organization 的含义：两个提案合在一起会违反不变量或合不上（@sec-cp-hypothesis） |
|  | 在 @sec-part-ai 也指 Hammond 等人的冲突：混合动机的情形下不是帕累托最优的任何结果（@sec-cp-risks） |
| **状态** | 在 @sec-part-coordination 指状态机的状态：副本按同一顺序执行同一串命令，状态就相同（@sec-im-replication） |
|  | 在 @sec-part-truth 指要判断的那个事实，判断等于状态时这个人判断正确（@sec-jt-independence） |
|  | 在 @sec-part-organization 指共享且互斥的状态：不止一方依赖、并发的合法修改合并后可能违反不变量的状态（@def-na-shared） |
|  | 在 @sec-part-ai 两种都用：@sec-cp-hypothesis 用 @sec-part-organization 的含义，@sec-md-risks 用 @sec-part-truth 的含义 |
| **正确** | 在 @sec-part-coordination 指正确的进程：在一次执行中不出故障的进程，不是意见正确的人（@sec-im-models） |
|  | 在 @sec-part-truth 指判断正确：判断等于状态（@sec-jt-independence） |
|  | 在 @sec-part-ai 两种都用：拜占庭工作者之外的正确的工作者（@sec-pt-byzantine）；模型的回答正确（@sec-pt-correlated） |
| **独裁** | 在 @sec-part-preference 指阿罗定理的独裁者：只要他严格偏好 $x$ 甚于 $y$，社会就严格偏好 $x$ 甚于 $y$（@sec-ar-setup） |
|  | 在 @sec-part-preference 也指 Melnyk 等人协议里每轮事先指定的节点，是协议的角色，不是阿罗定理里的独裁者（@sec-of-preferential） |
|  | 在 @sec-part-ai 指 Zhao 等人所说独裁的系统：由一个指定的智能体替大家决定（@sec-pt-rules） |
| **模型** | 在 @sec-part-coordination 至 @sec-part-organization 指理论模型：写明的一组假设，结论只在其中成立，例如 @thm-im-flp 的模型 |
|  | 在 @sec-part-ai 另指语言模型（@sec-cheap-proposals）；@sec-pt-correlated 拟合的“构造的模型”是前一种，两者在同一句里时写全“语言模型” |
:::

这些含义在各章之间不能互换。同一个词出现在两个部分的对照表里时，下一节按对照表的分级说明它们是否对应。

## 相互对应的概念 {#sec-terms-correspondence}

@tbl-terms-correspondence 把五张对照表合在一起，按分级排列：@tbl-of-terms、@tbl-na-terms、@tbl-mc-independence、@tbl-rv-terms 和 @tbl-pt-compare。分级沿用 @tbl-rv-terms 的说法：“严格”指在本书的某个模型里两边是同一个数学对象；“相似”指结构相近但条件不同；“没有”指一边的概念在另一边没有对应。@tbl-of-terms 和 @tbl-na-terms 写的是“本章的某个模型”，@tbl-rv-terms 和 @tbl-pt-compare 写的是“本书的某个模型”。@tbl-mc-independence 不分级，只说明相近之处和不同之处，不说两者相同，它的四行单列在表末。@tbl-pt-compare 全表是本书的解读。每一行的说明取自原表，末尾的括号指向原表，各行的依据见那里。

::: {.table #tbl-terms-correspondence title="各章对照表里的概念，按分级排列"}
| 两边的概念 | 分级，对应在哪里成立、在哪里不成立（原表） |
|---|---|
| 接收顺序与其上的计数（@def-of-receive）↔ 偏好组合与成对多数（@sec-mj-cycle） | 严格：把每个接收顺序当作一张排序选票，一对交易的计数就是成对多数的计数；对应止于形式，接收顺序不是偏好（@tbl-of-terms） |
| 一致同意下不能被取代的现状（@sec-vx-veto）↔ 空间模型里的帕累托集合（@sec-mn-agenda） | 严格：同一个空间模型，现状在理想点的凸包里时，没有方案能取代它（@tbl-rv-terms） |
| 多数正确率的上限由证据误导人的问题决定（@sec-jt-correlation）↔ 由模型最常给的答案错在哪些题上决定 | 严格（本书的解读）：诱饵模型和 Dirichlet 模型在两个选项时就是 @eq-jt-cc 和 Beta 模型；测出的两两统计定不下这个上限（@tbl-pt-compare） |
| 拜占庭故障（@sec-bz-motive）↔ Blanchard 等人的拜占庭工作者 | 严格（本书的解读）：对照的是故障假设，不是问题；故障假设是同一个，要解决的问题不同，Krum 不是共识（@tbl-pt-compare） |
| 被决定的值（@def-im-consensus）↔ 社会排序（@def-ar-swf） | 相似：在 Melnyk 等人的模型里两者都是一个排序；但协议的输出不是所报排序的函数，拜占庭节点可以对不同的节点报不同的排序（@tbl-of-terms） |
| 有效性（@def-vd-weak）↔ 帕累托原则（@def-ar-swf） | 相似：帕累托有效性就是逐对的弱有效性，与帕累托原则形式相同；但帕累托原则总能满足，帕累托有效性可能无法与一致性同时满足（@tbl-of-terms） |
| 法定人数（@sec-px-quorum）↔ 多数 | 相似：$\gamma n$ 的阈值在接收顺序上给出带门槛的多数关系；法定人数相交是为了让后来者得知已有的决定，投票没有这个需要（@tbl-of-terms） |
| 领导者、提议者（@sec-rf-log）↔ 单方面决定议程的人（@sec-mn-agenda） | 相似：领导者直接排定命令的位置，议程只排定表决的次序，表决仍由投票者完成（@tbl-of-terms） |
| 顺序公平（@def-of-receive）↔ 无关选项独立与中立性 | 相似（本书的推断）：定义对一对交易的要求只看各节点对这一对的先后，每一对用同一个阈值；@alg-of-blocks 的输出两条都不满足（@tbl-of-terms） |
| 共享 ↔ 公共事务（Dewey）；用户与资源的边界（Ostrom） | 相似：都划定哪些人算在内；Dewey 的公众只受后果影响，不必想改什么，判据也要人认定（@tbl-na-terms） |
| 互斥 ↔ 公共资源的减损性（Ostrom） | 相似：都说一方的使用使别人可用的减少；减损性是资源的性质，互斥相对于一个不变量（@tbl-na-terms） |
| 不变量 ↔ 需要照管的后果（Dewey） | 相似：都说明什么必须保住；不变量是事先写下的谓词，组织的约束大多没有写下（@tbl-na-terms） |
| 只有一方依赖的状态 ↔ 隐藏决定的模块（Parnas） | 相似：都让一项决定只影响一方；模块的划分由设计者判断（@tbl-na-terms） |
| 事先指定由谁修改 ↔ 角色的领域（合弄制） | 相似：都事先一次定下谁可以改哪一部分；领域可以经治理程序改动（@tbl-na-terms） |
| 各副本事先选定的数据类型与合并办法 ↔ 小组之间商定的接口规范（Conway） | 相似：都是各做各的之前必须相同的部分；Conway 自己说他的论证可能是平凡的（@tbl-na-terms） |
| 多副本各自更新 ↔ 多中心 | 相似：多中心之间还有竞争、合同和中央机制，是否各自运作是经验问题；副本之间只有合并（@tbl-na-terms） |
| 注意力决定先处理什么（@sec-ag-attention）↔ 议程控制（@sec-mn-agenda） | 相似：都是先后改变结果；一边来自有限的注意力，一边来自多数循环（@tbl-rv-terms） |
| 组织里的领导者（@sec-power）↔ 最终领导者 Ω、Raft 的领导者（@sec-leaders） | 相似：都问没有领导者行不行；协议一边是模型里的下界，组织一边是从案例归纳的论断。逐项的对照见 @tbl-pw-leader（@tbl-rv-terms） |
| 共享且互斥的状态（@def-na-shared）↔ EPaxos 里相互干扰的命令（@sec-ld-epaxos） | 相似：两边都只在修改不能各自进行时才要求统一；但可交换只是足以保证正确，不是必要的；用到组织上是本书的推断（@tbl-rv-terms） |
| 只追加的修正（@sec-rv-append）↔ 已决定的条目不变（@thm-px-safety） | 相似：协议里是定理，组织里是可以打破的约定（@tbl-rv-terms） |
| 所有人回到旧方法（@sec-rv-zollman）↔ 信息级联（@sec-si-cascade） | 相似：都是大家做同一件事以后新的信息不再出现；级联里私人信号还在，只是不再显露，Zollman 的模型里证据不再产生（@tbl-rv-terms） |
| 连接越完全越容易失败（@sec-rv-zollman）↔ 网络何时收敛到真相（@sec-si-wise） | 相似：都问网络结构怎样影响找到真相；那里信息开始时给定，这里信息要靠试验产生（@tbl-rv-terms） |
| 判断的独立（@sec-jt-independence）↔ 同一模型的采样；不同模型错在同一选项上 | 相似（本书的解读）：都是共同原因使对错相关；模型之间与相关有关的因素来自回归，不是测出的原因（@tbl-pt-compare） |
| 讨论偏向共享的信息，可能极化（@sec-ds-hidden）↔ 模型之间的辩论（@sec-pt-debate） | 相似（本书的解读）：都在问讨论是否胜过各自判断后的汇总；隐藏剖面和极化在模型上，本书没有找到测量（@tbl-pt-compare） |
| 拜占庭故障 ↔ Lee 等人的有故障的智能体 | 相似（本书的解读）：故障数按邻域计，有故障的智能体遵守协议，只是能力差（@tbl-pt-compare） |
| 副本的个数 $3f + 1$（@sec-bz-motive）↔ 同一模型的实例可以任意复制 | 相似（本书的解读）：人和进程的副本也可能一起出错；模型的复制可以让对错的相关任意接近 1，$f$ 不再是实际可能同时出错的数目（@tbl-pt-compare） |
| 拜占庭故障（@sec-bz-problem）↔ 偏好一边没有 | 没有：投票者都有偏好，没有不问动机的一类（@tbl-of-terms） |
| 协调一边没有 ↔ 操纵（@sec-manipulation） | 没有：协议里的进程没有偏好（@tbl-of-terms） |
| 一致性（agreement）↔ 一致同意（unanimity） | 没有：同一个“一致”，一致性说各进程的输出相同，一致同意说各投票者的偏好相同（@tbl-of-terms） |
| 故障相互独立（@sec-bz-motive）↔ 无关选项独立（@def-ar-swf） | 没有：故障独立是计数 $f$ 的前提，无关选项独立是对聚合规则的条件（@tbl-of-terms） |
| 诚实 ↔ 如实投票（@sec-mn-example） | 没有：诚实的节点即正确的节点，如实投票是按自己的偏好投票（@tbl-of-terms） |
| 合并函数 ↔ 组织理论一边没有 | 没有：@sec-no-agreement 的组织理论来源里，没有事先约定、可交换且幂等的合并规则（@tbl-na-terms） |
| 协调（@def-na-calm）↔ 协调问题（@sec-prologue-three） | 没有：同一个词，机器的协调是为确认收到全部相关的消息而通信，协调问题是让所有人落到同一个选项上（@tbl-na-terms） |
| 合法性（@sec-legitimacy）↔ Paxos 里没有被决定的值（@sec-px-protocol） | 没有：协议不问提出别的值的进程是否接受结果；组织的输家可以反对或离开（@tbl-rv-terms） |
| 共识的几种含义（@sec-meanings）↔ 一致性与有效性（@def-im-consensus） | 没有：进程没有偏好，也不给理由（@tbl-rv-terms） |
| 分叉（@sec-vx-fork）↔ 跟随者日志里冲突的条目被换掉（@sec-rf-replication） | 没有：分叉造出第二个版本；换掉的条目从未提交，日志仍只有一个版本（@tbl-rv-terms） |
| 动机（@def-mn-manipulation、@sec-mn-limits）↔ 模型 | 没有（本书的解读）：在本书读到的来源里，模型一边没有自己的利益可以对应；模型是否有利益，本书不作判断（@tbl-pt-compare） |
| 给定问题，判断或误差统计独立 ↔ 副本的故障相互独立 | 不分级。相近：都要求出错不同时落在许多成员身上；同一份证据和同一份代码都会造成共同的错误。不同：协议的定理只假设故障至多 $f$ 个，独立是让这个前提接近现实的条件；@sec-part-truth 的独立写在定理里，结论是概率（@tbl-mc-independence） |
| 准确 ↔ 有效性（@sec-validity） | 不分级。相近：都是对结果的要求，不只是要求大家一致。不同：协议本身没有“对”的标准，@sec-part-truth 有一个外部的真值（@tbl-mc-independence） |
| 统计独立 ↔ 无关选项独立（@sec-ar-setup） | 不分级。相近：名字都叫独立，都排除某种牵连。不同：无关选项独立是对汇总规则的要求，统计独立是对输入的假设，规则无法保证；@sec-part-truth 的逐命题独立（@sec-judgment）也是对规则的要求（@tbl-mc-independence） |
| 平均、多数对每个人一视同仁 ↔ 匿名性（@def-mj-may） | 不分级。相近：都不看是谁给出的意见。不同：May 定理把匿名性当作规则应当满足的要求；@sec-part-truth 里，市场按资金、预测竞赛按成绩给人不同的分量（@tbl-mc-independence） |
:::

五张表里严格的对应有四处，其中两处出自 @tbl-pt-compare，是本书的解读。同一对概念没有在两张表里得到不同的分级。名字相近、出现在两张表里的几对，另一边并不相同。@tbl-of-terms 判故障相互独立与无关选项独立没有对应。@tbl-mc-independence 把统计独立放在无关选项独立旁边：相近之处是名字都叫独立、都排除某种牵连，不同在于一个是对规则的要求，一个是对输入的假设。@tbl-of-terms 判拜占庭故障在偏好一边没有对应，@tbl-pt-compare 判它与拜占庭工作者严格对应。

另有几张对照表没有合进来。@tbl-vd-analogies 把 @sec-part-coordination 的概念放到人的组织里，每一行都只是类比，不分级。@tbl-pw-leader 逐项对照协议里的领导者和组织里的领导者，用的是同一套分级（三项相似、两项没有），@tbl-rv-terms 里领导者一行概括的就是它。@tbl-cp-modes 和 @tbl-pt-failures 把两份报告里的失败类别与前几部分的概念并排，都是本书的解读。这两张表的一边是失败的类别，不是概念；表里也只写相近之处和不成立之处，不分级。所以它们留在各自的章里。@tbl-of-two-unanimities 和 @tbl-md-meanings 对照的是同一部分里的概念，不跨部分。

## 中英文术语 {#sec-terms-glossary}

下表收录各章定义的术语，按拼音排序，按首字母分组；“见”一列指向给出定义的小节。英文取各章给出的原名；各章没有给出英文的，取本书统一的译名。在 @tbl-terms-same-word 里出现的词，每一行都注明所在的部分，同一部分里有两种含义时注明所在的章；这样的词只有一行时，它的英文只对应注明的那一种含义，其他部分的用法见该表。

<!-- terms:begin 由 tools/terms.ts 从各章生成，不要手改：改章里的定义，再运行 node tools/terms.ts -->

### A {#sec-terms-a}

| 术语 | English | 见 |
|---|---|---|
| 阿拉巴马悖论 | Alabama paradox | @sec-al-apportionment |
| 安全性 | safety | @sec-im-models |

### B {#sec-terms-b}

| 术语 | English | 见 |
|---|---|---|
| 拜占庭弹性 | Byzantine resilience | @sec-pt-byzantine |
| 拜占庭故障 | Byzantine fault | @sec-im-models |
| 拜占庭寡头 | Byzantine oligarchy | @sec-of-oligarchy |
| 拜占庭民主 | Byzantine democracy | @sec-of-oligarchy |
| 拜占庭有序共识 | Byzantine ordered consensus | @sec-of-oligarchy |
| 被决定 | chosen / decided | @sec-px-problem |
| 崩溃故障 | crash fault | @sec-im-models |
| 比较判断律 | law of comparative judgment | @sec-ac-pairwise |
| 比例解 | proportional solution | @sec-bg-units |
| 比例认可投票 | proportional approval voting | @sec-al-committee |
| 编程智能体 | coding agent | @sec-cp-shift |
| 辩论（@sec-part-ai） | multiagent debate | @sec-pt-debate |
| 标注者 | annotator | @sec-alignment-choice |
| 标准议程 | standard agenda | @sec-mn-agenda |
| 并半格 | join semilattice | @sec-na-conditions |
| 并发的 | concurrent | @sec-im-replication |
| 波次 | wave | @sec-ld-dag |
| 博尔达计数 | Borda count | @sec-mj-borda |
| 博弈形式 | game form | @sec-mn-gibbard |
| 不保证送达 | communication not guaranteed | @sec-cv-lossy |
| 不变量 | invariant | @sec-na-invariant |
| 不成比例的信息处理 | disproportionate information processing | @sec-ag-punctuated |
| 不动点 | fixed point | @sec-cv-common-knowledge |
| 步 | step | @sec-im-flp |
| 部分同步 | partial synchrony | @sec-im-models |
| 部分正确的 | partially correct | @sec-im-flp |
| Brier 分数 | Brier score | @sec-mc-forecasters |

### C {#sec-terms-c}

| 术语 | English | 见 |
|---|---|---|
| 采纳 | adopt | @sec-si-cascade |
| 参数服务器 | parameter server | @sec-pt-byzantine |
| 参与方 | party | @sec-bz-quality |
| 参与式预算 | participatory budgeting | @sec-al-model |
| 操纵 | manipulate | @sec-mn-example |
| 操作型 | operation-based | @sec-na-conditions |
| 策略 | strategy | @sec-cv-focal |
| 策略性投票（@sec-part-truth） | strategic voting | @sec-jt-strategic |
| 常规科学 | normal science | @sec-rv-science |
| 唱反调 | devil's advocate | @sec-ds-dissent |
| 超多数规则 | supermajority rule | @sec-mj-two |
| 超级预测者 | superforecaster | @sec-mc-forecasters |
| 超滤子 | ultrafilter | @sec-ar-infinite |
| 成对多数一致 | pairwise majority consistency | @sec-ac-axioms |
| 成功陷阱 | success trap | @sec-rv-myopia |
| 成员变更 | membership change | @sec-rf-membership |
| 成员配置 | configuration | @sec-rf-membership |
| 承诺 | promise | @sec-px-protocol |
| 承诺规则 | the promise rule | @sec-px-protocol |
| 程序公正 | perceived procedural fairness | @sec-lg-justice |
| 程序正义 | procedural justice | @sec-lg-justice |
| 持久状态 | persistent state | @sec-rf-raft |
| 冲突（@sec-part-ai） | conflict | @sec-cp-risks |
| 重叠共识 | overlapping consensus | @sec-mg-overlapping |
| 抽签 | sortition | @sec-allocation |
| 除数法 | divisor method | @sec-al-apportionment |
| 纯策略 | pure strategy | @sec-cv-focal |
| 纯程序主义 | pure proceduralism | @sec-lg-tension |
| 从众 | conformity | @sec-si-asch |
| 粗略共识 | rough consensus | @sec-mg-rough |
| 脆弱 | fragile | @sec-si-cascade |

### D {#sec-terms-d}

| 术语 | English | 见 |
|---|---|---|
| 搭便车问题 | free rider problem | @sec-vx-exit |
| 代理变量 | proxy | @sec-lg-losers |
| 代理人 | delegate | @sec-mediators |
| 单调 | monotonic | @sec-na-calm |
| 单调半格 | monotonic semilattice | @sec-na-conditions |
| 单调性 | monotonicity | @sec-mj-two |
| 单峰偏好 | single-peaked preferences | @sec-mj-single-peaked |
| 单价的 | univalent | @sec-im-flp |
| 单值 Paxos | single-decree Paxos | @sec-paxos |
| 蛋黄 | yolk | @sec-mn-agenda |
| 地形 | landscape | @sec-mc-hp |
| 等额份额法 | Method of Equal Shares | @sec-al-pb |
| 电子邮件博弈 | electronic mail game | @sec-cv-limits |
| 顶端循环 | top cycle | @sec-mj-cycle-odds |
| 独裁者 | dictator | @sec-ar-setup |
| 独立（@sec-part-truth） | independent | @sec-jt-theorem |
| 独立性 | independence | @sec-jt-theorem |
| 短视 | myopia | @sec-rv-myopia |
| 断点回归 | regression discontinuity | @sec-lg-losers |
| 对称比例解 | symmetric proportional solution | @sec-bg-units |
| 对称性 | symmetry | @sec-bg-nash |
| 对冲 | hedging | @sec-ld-random-priority |
| 对错独立 | independent correctness | @sec-pt-correlated |
| 对等生产 | peer production | @sec-pw-iron-law |
| 对抗 | antagonism | @sec-mg-agonism |
| 对民主运作的满意程度 | satisfaction with democracy | @sec-lg-losers |
| 对手 | adversary | @sec-im-models |
| 多臂老虎机 | multi-armed bandit | @sec-rv-zollman |
| 多胜者认可投票 | multi-winner approval voting | @sec-al-committee |
| 多胜者投票 | multi-winner voting | @sec-al-model |
| 多数规则 | majority rule | @sec-mj-two |
| 多数派 | majority | @sec-px-quorum |
| 多数判断 | majority judgment | @sec-ar-ballots |
| 多数胜 | beats | @sec-mj-cycle |
| 多数一致 | majority consistency | @sec-ac-axioms |
| 多项式时间 | polynomial time | @sec-mn-hard |
| 多样性预测定理 | diversity prediction theorem | @sec-mc-averaging |
| 多元对齐 | pluralistic alignment | @sec-ac-pluralistic |
| 多元认可 | diverse approval | @sec-md-bridging |
| 多智能体系统 | multi-agent system | @sec-cp-risks |
| Dirichlet 复合多项分布 | Dirichlet-compound-multinomial | @sec-pt-debate |
| Dirichlet 模型 | Dirichlet model | @sec-pt-correlated |

### E {#sec-terms-e}

| 术语 | English | 见 |
|---|---|---|
| 二次投票 | quadratic voting | @sec-ar-ballots |
| 二价 | bivalent | @sec-ld-omega |
| 二价的 | bivalent | @sec-im-flp |
| ε-共同知识 | ε-common knowledge | @sec-cv-limits |

### F {#sec-terms-f}

| 术语 | English | 见 |
|---|---|---|
| 发起者 | initiator | @sec-ld-aae |
| 发声 | voice | @sec-vx-exit |
| 法定人数 | quorum | @sec-px-quorum |
| 法定人数证书 | quorum certificate (QC) | @sec-bz-hotstuff |
| 反对 | Objection | @sec-pw-flat |
| 反多数规则 | inverse majority rule | @sec-mj-two |
| 范式 | paradigm | @sec-rv-science |
| 范围缩小效应 | range reduction effect | @sec-si-experiments |
| 方案（@sec-part-organization） | solution | @sec-ag-garbage |
| 方案系数 | solution coefficient | @sec-ag-garbage |
| 防策略 | strategy-proof | @sec-mn-example |
| 访问结构 | access structure | @sec-ag-garbage |
| 非独裁 | non-dictatorship | @sec-ar-setup |
| 非共享信息 | unshared information | @sec-ds-hidden |
| 非周期 | aperiodic | @sec-si-degroot |
| 分布型偏好学习 | distributional preference learning (DPL) | @sec-ac-pluralistic |
| 分层 | tracking | @sec-mc-forecasters |
| 分叉（@sec-part-organization） | fork | @sec-vx-fork |
| 分发者 | dealer | @sec-vd-external |
| 分裂 | split | @sec-si-bounded |
| 风险比 | hazard ratio | @sec-cp-shift |
| 峰度 | kurtosis | @sec-ag-punctuated |
| 否决规则 | veto rule | @sec-mn-hard |
| 否决者 | veto player | @sec-vx-veto |
| 服从 | Gehorsam | @sec-lg-weber |
| 服务器 | server | @sec-rf-raft |
| 福利函数（@sec-part-ai） | welfare function | @sec-md-statements |
| 负荷 | net energy load | @sec-ag-garbage |
| 复制日志 | replicated log | @sec-rf-log |
| 副本 | replica | @sec-im-replication |

### G {#sec-terms-g}

| 术语 | English | 见 |
|---|---|---|
| 概率不可区分 | probabilistic indistinguishability | @sec-vd-false |
| 概率意见的汇集 | probabilistic opinion pooling | @sec-ja-limits |
| 个体 | agent | @sec-ld-aae |
| 个体单调性 | individual monotonicity | @sec-bg-ks |
| 个体理性 | individual rationality | @sec-bg-nash |
| 跟随者 | follower | @sec-rf-raft |
| 工作量证明 | proof of work | @sec-bz-open |
| 工作者 | worker | @sec-pt-byzantine |
| 公共信念 | social belief | @sec-si-cascade |
| 公共资源 | common-pool resource | @sec-na-polycentric |
| 公开的事件 | public event | @sec-cv-common-knowledge |
| 公民大会 | citizens' assembly | @sec-al-who |
| 公平份额 | fair share | @sec-vd-false |
| 共识（@sec-part-coordination） | consensus | @sec-im-models |
| 共识民主 | consensus democracy | @sec-mg-power-sharing |
| 共同表现 | joint performance | @sec-mc-hp |
| 共同的 p-信念 | common p-belief | @sec-cv-limits |
| 共同前缀 | common prefix | @sec-bz-quality |
| 共同原因 | common cause | @sec-jt-correlation |
| 共同知识 | common knowledge | @sec-cv-common-knowledge |
| 共享且互斥的状态 | shared and exclusive state | @sec-na-invariant |
| 共享信息 | shared information | @sec-ds-hidden |
| 共享硬币 | shared coin | @sec-ld-benor |
| 构型 | configuration | @sec-pw-mechanisms |
| 估计值 | estimate | @sec-ld-benor |
| 骨干协议 | backbone protocol | @sec-bz-quality |
| 固化（@sec-part-organization） | lock-in | @sec-rv-march |
| 故障模式 | failure pattern | @sec-ld-omega |
| 故障模型 | failure model | @sec-im-models |
| 顾虑 | concern | @sec-pw-flat |
| 寡头（@sec-part-preference） | oligarchy | @sec-ar-infinite |
| 寡头规则 | oligarchic rule | @sec-ar-limits |
| 寡头铁律 | iron law of oligarchy | @sec-pw-iron-law |
| 关键 | pivotal | @sec-jt-strategic |
| 关键下标 | critical index | @sec-ld-omega |
| 观察删除集合 | observed-remove set | @sec-na-types |
| 惯例 | convention | @sec-cv-convention |
| 轨迹 | trace | @sec-of-oligarchy |
| G-计数器 | G-counter | @sec-na-types |

### H {#sec-terms-h}

| 术语 | English | 见 |
|---|---|---|
| 合并 | merge | @sec-na-sec |
| 合并请求上限 | pull request limit | @sec-cp-queue |
| 合法律性 | Legalität | @sec-lg-weber |
| 合法性 | legitimacy | @sec-legitimacy |
| 合法性信念 | Legitimitätsglaube | @sec-lg-weber |
| 合理代表性 | justified representation | @sec-al-jr |
| 合理怀疑的门槛 | threshold of reasonable doubt | @sec-jt-strategic |
| 合流 | confluent | @sec-na-calm |
| 合流的 | confluent | @sec-na-calm |
| 合谋 | collusion | @sec-cp-risks |
| 合弄制 | Holacracy | @sec-pw-flat |
| 核心 | core | @sec-mn-agenda |
| 后到先审 | last come, first served | @sec-cp-queue |
| 后门 | backdoor | @sec-ac-strategic |
| 后验 | posterior | @sec-cv-aumann |
| 后一半 | the second half | @sec-cp-hypothesis |
| 候选人 | candidate | @sec-rf-raft |
| 候选组 | slate | @sec-md-generative |
| 忽略 | oversight | @sec-ag-garbage |
| 忽视全局 | spatial myopia | @sec-rv-myopia |
| 忽视失败 | failure myopia | @sec-rv-myopia |
| 忽视长远 | temporal myopia | @sec-rv-myopia |
| 互投赞成票 | logrolling | @sec-bg-logrolling |
| 划分 | partition | @sec-cv-aumann |
| 话语困境 | discursive dilemma | @sec-ja-paradox |
| 环 | cycle | @sec-rv-zollman |
| 环境 | environment | @sec-ld-omega |
| 回合 | round | @sec-ld-benor |
| 回声室 | echo chamber | @sec-pt-debate |
| 混合策略 | mixed strategy | @sec-cv-focal |
| 混合均衡 | mixed equilibrium | @sec-cv-focal |
| 活性 | liveness | @sec-im-models |
| 获胜 | winning | @sec-ja-arrow |

### I {#sec-terms-i}

| 术语 | English | 见 |
|---|---|---|
| I-合流 | I-confluent | @sec-na-invariant |
| I-有效 | I-valid | @sec-na-invariant |

### J {#sec-terms-j}

| 术语 | English | 见 |
|---|---|---|
| 0-价 | 0-valent | @sec-im-flp |
| 1-价 | 1-valent | @sec-im-flp |
| 积压 | backlog | @sec-cp-queue |
| 基数、不可比 | CNC | @sec-ar-cardinal |
| 基数、单位可比 | CUC | @sec-ar-cardinal |
| 极小连通 | minimally connected | @sec-ja-arrow |
| 集体理性 | collective rationality | @sec-ja-impossibility |
| 集体主义组织 | collectivist organization | @sec-pw-structureless |
| 几率 | odds | @sec-jt-competence |
| 计分规则 | scoring rule | @sec-mj-borda |
| 价 | valence | @sec-im-flp |
| 架构决策记录 | architecture decision record (ADR) | @sec-rv-append |
| 尖峰厚尾 | leptokurtic | @sec-ag-punctuated |
| 间断均衡 | punctuated equilibrium | @sec-ag-punctuated |
| 剪刀效应 | scissors effect | @sec-lg-losers |
| 渐进调整 | incrementalism | @sec-ag-incremental |
| 僵持 | impasse | @sec-bg-limit |
| 奖励模型 | reward model | @sec-alignment-choice |
| 交付 | deliver | @sec-of-cycle |
| 交互一致性 | interactive consistency | @sec-bz-problem |
| 角色 | Role | @sec-pw-flat |
| 教义悖论 | doctrinal paradox | @sec-ja-paradox |
| 接收顺序公平 | receive-order fairness | @sec-of-cycle |
| 接受 | accept | @sec-px-protocol |
| 接受请求 | accept request | @sec-px-protocol |
| 接受者 | acceptor | @sec-px-problem |
| 结构诱导均衡 | structure-induced equilibrium | @sec-mn-agenda-limits |
| 结论优先 | conclusion-based | @sec-ja-paradox |
| 解决 | resolution | @sec-ag-garbage |
| 谨慎的 | cautious | @sec-vd-approx |
| 谨慎转移 | cautious shift | @sec-ds-polarization |
| 近似比 | approximation ratio | @sec-of-preferential |
| 近似多数 | approximate majority | @sec-ld-aae |
| 近似一致 | approximate agreement | @sec-vd-approx |
| 进程 | process | @sec-im-models |
| 经历 | history | @sec-cv-lossy |
| 精力分布 | energy distribution | @sec-ag-garbage |
| 静态组 | staticized group | @sec-mc-delphi |
| 局部机制 | local mechanism | @sec-al-who |
| 拒绝 | reject | @sec-si-cascade |
| 聚合规则 | aggregation rule | @sec-ja-framework |
| 聚焦点 | focal point | @sec-cv-focal |
| 决策成本 | decision-making costs | @sec-vx-calculus |
| 决策机会 | choice opportunity | @sec-ag-garbage |
| 决策结构 | decision structure | @sec-ag-garbage |
| 决策难度 | decision difficulty | @sec-ag-garbage |
| 决策卫生 | decision hygiene | @sec-ds-remedies |
| 决策者活跃度 | decision maker activity | @sec-ag-garbage |
| 决策装置 | decision gadget | @sec-ld-omega |
| 均值子序列削减 | Mean-Subsequence-Reduced (MSR) | @sec-pt-byzantine |

### K {#sec-terms-k}

| 术语 | English | 见 |
|---|---|---|
| 可达 | reachable | @sec-im-flp |
| 可分叉性 | forkability | @sec-vx-fork |
| 可归约 | reducible | @sec-ld-omega |
| 可继承性假说 | inheritability hypothesis | @sec-mn-agenda-limits |
| 可交换 | commute | @sec-im-replication |
| 可接受的 | acceptable | @sec-im-escape |
| 可靠广播 | reliable broadcast | @sec-ld-dag |
| 可能世界 | possible world | @sec-cv-common-knowledge |
| 可行集 | feasible set | @sec-bg-problem |
| 克隆独立 | independence of clones | @sec-ac-axioms |
| 空白 | blank | @sec-ld-aae |
| 空步 | null step | @sec-im-flp |
| 空操作 | no-op | @sec-rf-log |
| 孔多塞 | Condorcet | @sec-mj-rules |
| 孔多塞悖论 | Condorcet's paradox | @sec-mj-cycle |
| 孔多塞输家 | Condorcet loser | @sec-mj-borda |
| 孔多塞循环 | Condorcet cycle | @sec-mj-cycle |
| 孔多塞赢家 | Condorcet winner | @sec-mj-cycle |
| 口头消息 | oral message | @sec-bz-bound |
| 快路径 | fast path | @sec-ld-epaxos |
| 宽度 | diameter | @sec-vd-approx |
| 扩展合理代表性 | extended justified representation | @sec-al-jr |
| Kendall 距离 | Kendall tau distance | @sec-mj-mle |
| Kuhn 损失 | Kuhn-loss | @sec-rv-science |

### L {#sec-terms-l}

| 术语 | English | 见 |
|---|---|---|
| 垃圾桶模型 | garbage can model | @sec-ag-garbage |
| 老练投票 | sophisticated voting | @sec-mn-agenda |
| 乐观响应性 | optimistic responsiveness | @sec-bz-hotstuff |
| 理想点 | ideal point | @sec-mn-agenda |
| 理想类型 | Idealtypen | @sec-lg-weber |
| 理性的（@sec-part-preference） | rational | @sec-of-bar |
| 理性的（@sec-part-truth） | rational | @sec-jt-strategic |
| 理性的统一 | rational unity | @sec-ja-agency |
| 利他的 | altruistic | @sec-of-bar |
| 利用 | exploitation | @sec-rv-march |
| 联合共识 | joint consensus | @sec-rf-membership |
| 链质量 | chain quality | @sec-bz-quality |
| 两将军问题 | two generals problem | @sec-im-two-generals |
| 两轮决选 | two-round runoff | @sec-mj-rules |
| 领导者（@sec-part-coordination） | leader | @sec-log |
| 领导者完整性 | Leader Completeness | @sec-rf-raft |
| 领导者只追加 | Leader Append-Only | @sec-rf-raft |
| 领域 | Domains | @sec-pw-flat |
| 流动民主 | liquid democracy | @sec-al-who |
| 路径连通 | path-connected | @sec-ja-arrow |
| 轮 | phase | @sec-ld-benor |
| 轮流出价 | alternating offers | @sec-bg-alternating |
| 轮图 | wheel | @sec-rv-zollman |
| 逻辑时钟 | logical clock | @sec-im-replication |
| L 峰度 | L-kurtosis | @sec-ag-punctuated |

### M {#sec-terms-m}

| 术语 | English | 见 |
|---|---|---|
| 满意即止 | satisficing | @sec-ag-attention |
| 慢路径 | slow path | @sec-ld-epaxos |
| 锚圈 | Anchor Circle | @sec-pw-flat |
| 冒险转移 | risky shift | @sec-ds-polarization |
| 门限逻辑时钟 | threshold logical clock (TLC) | @sec-ld-random-priority |
| 门限签名 | threshold signature | @sec-ld-dag |
| 门限硬币 | threshold coin | @sec-vd-quality |
| 秘书 | Secretary | @sec-pw-flat |
| 名额要求 | quotas | @sec-al-who |
| 名义小组 | nominal group | @sec-mc-delphi |
| 明智 | wise | @sec-si-wise |
| 默认值 | default value | @sec-vd-weak |
| 目标置换 | goal displacement | @sec-pw-leader |
| 目的 | Purpose | @sec-pw-flat |
| Mallows 模型 | Mallows model | @sec-mj-mle |

### N {#sec-terms-n}

| 术语 | English | 见 |
|---|---|---|
| 脑裂 | split brain | @sec-rf-membership |
| 内部的知识相容性 | internal knowledge consistency | @sec-cv-limits |
| 内部网络 | internal network | @sec-of-cycle |
| 能力（@sec-jury） | competence | @sec-jt-theorem |
| 能力（@sec-mechanisms） | ability | @sec-mc-diversity |
| 逆向归纳 | backward induction | @sec-bg-alternating |
| 匿名性 | anonymity | @sec-mj-two |
| 女巫攻击 | Sybil attack | @sec-bz-open |
| Nash 均衡 | Nash equilibrium | @sec-cv-focal |
| NP 难 | NP-hard | @sec-mn-hard |

### O {#sec-terms-o}

| 术语 | English | 见 |
|---|---|---|
| 欧氏偏好 | Euclidean preferences | @sec-mn-agenda |

### P {#sec-terms-p}

| 术语 | English | 见 |
|---|---|---|
| 帕累托集合 | Pareto set | @sec-mn-agenda |
| 帕累托有效性 | Pareto validity | @sec-of-preferential |
| 帕累托原则 | Pareto principle | @sec-ar-setup |
| 帕累托最优 | Pareto optimality | @sec-bg-nash |
| 排序的一致同意 | ordering unanimity | @sec-of-oligarchy |
| 排序复选 | instant-runoff voting | @sec-mj-rules |
| 排序线性化 | ordering linearizability | @sec-of-oligarchy |
| 排序指标 | ordering indicator | @sec-of-oligarchy |
| 判断 | opinion | @sec-jt-independence |
| 判断集 | judgment set | @sec-ja-framework |
| 判断组合 | profile | @sec-ja-framework |
| 陪审团定理 | jury theorem | @sec-jury |
| 配额 | quota | @sec-al-apportionment |
| 配额法 | quota method | @sec-al-apportionment |
| 配置 | configuration | @sec-im-flp |
| 批准者 | Ratifiers | @sec-pw-flat |
| 偏好聚合 | preference aggregation | @sec-prologue-three |
| 偏好聚合规则 | preference aggregation rule | @sec-ar-setup |
| 偏好模型 | preference model | @sec-ac-rlhf |
| 偏好学习 | preference learning | @sec-alignment-choice |
| 偏好一致的评价 | preference-consistent evaluation | @sec-ds-why |
| 偏好议程 | preference agenda | @sec-ja-arrow |
| 偏好组合 | preference profile | @sec-mj-cycle |
| 平衡合理代表性 | balanced justified representation (BJR) | @sec-md-generative |
| 平稳策略 | stationary strategies | @sec-bg-limits |
| 评分者间信度 | inter-rater reliability | @sec-pt-failures |
| PN-计数器 | PN-counter | @sec-na-types |

### Q {#sec-terms-q}

| 术语 | English | 见 |
|---|---|---|
| 期望收益 | expected payoff | @sec-cv-focal |
| 期望水平 | aspiration level | @sec-ag-attention |
| 启发式 | heuristic | @sec-mc-hp |
| 前提优先 | premise-based | @sec-ja-paradox |
| 前一半 | the first half | @sec-cp-hypothesis |
| 强度 | strength | @sec-ac-pairwise |
| 强个体理性 | strong individual rationality | @sec-bg-units |
| 强连通（@sec-influence） | strongly connected | @sec-si-degroot |
| 强连通（@sec-judgment） | strongly connected | @sec-ja-arrow |
| 强连通分量 | strongly connected component | @sec-of-cycle |
| 强帕累托 | strong Pareto | @sec-ar-cardinal |
| 强帕累托最优 | strong Pareto optimality | @sec-bg-nash |
| 强有效性 | strong validity | @sec-vd-weak |
| 强最终一致 | strong eventual consistency | @sec-na-sec |
| 强最终一致的 | strongly eventually consistent (SEC) | @sec-na-sec |
| 抢先发送 | rushing | @sec-bz-quality |
| 桥接 | bridging | @sec-md-bridging |
| 桥接系统 | bridging systems | @sec-md-bridging |
| 倾向得分 | propensity score | @sec-lg-justice |
| 请求投票 | RequestVote | @sec-rf-raft |
| 求解者 | problem solver | @sec-mc-hp |
| 区间有效性 | interval validity | @sec-vd-approx |
| 区块顺序公平 | block-order fairness | @sec-of-cycle |
| 去极化 | depolarization | @sec-ds-polarization |
| 圈 | circle | @sec-mg-consent |
| 圈代表 | Circle Rep | @sec-pw-flat |
| 圈负责人 | Circle Lead | @sec-pw-flat |
| 全局稳定时间 | global stabilization time (GST) | @sec-im-models |
| 全域 | universal domain | @sec-mj-two |
| 群体感知的共识 | group-aware consensus | @sec-md-bridging |
| 群体极化 | group polarization | @sec-ds-polarization |
| 群体纠错因素 | group correction factor | @sec-ds-why |
| 群体思维 | groupthink | @sec-ds-groupthink |
| 群体智慧 | wisdom of crowds | @sec-si-experiments |

### R {#sec-terms-r}

| 术语 | English | 见 |
|---|---|---|
| 让理性集体化 | collectivise reason | @sec-ja-agency |
| 人口单调 | population monotone | @sec-al-apportionment |
| 人设 | persona | @sec-md-delegates |
| 认可投票 | approval voting | @sec-ar-ballots |
| 认可选票 | approval ballot | @sec-al-model |
| 认证子 | authenticator | @sec-bz-hotstuff |
| 认知分工 | division of cognitive labor | @sec-rv-division |
| 认知工具主义 | epistemic instrumentalism | @sec-lg-tension |
| 认知民主 | epistemic democracy | @sec-jt-epistemic |
| 任期 | term | @sec-rf-raft |
| 任务验证 | task verification | @sec-pt-failures |
| 日志匹配 | Log Matching | @sec-rf-raft |
| 日志条目 | log entry | @sec-rf-log |
| 日志至少一样新 | at least as up-to-date | @sec-rf-safety |
| 容忍范围 | range of tolerance | @sec-mg-consent |
| 容忍一个故障完全正确的 | totally correct in spite of one fault | @sec-im-flp |
| 容许的 | admissible | @sec-im-flp |
| 容易的 | easy | @sec-jt-independence |
| 如实投票（@sec-part-preference） | sincere voting | @sec-mn-example |
| 如实投票（@sec-part-truth） | sincere voting | @sec-jt-strategic |
| 弱活性 | weak liveness | @sec-of-cycle |
| 弱孔多塞赢家 | weak Condorcet winner | @sec-mj-cycle |
| 弱有效性 | weak validity | @sec-vd-weak |

### S {#sec-terms-s}

| 术语 | English | 见 |
|---|---|---|
| 三元值限制 | triple-wise value restriction | @sec-ar-domain |
| 筛选 | screening | @sec-cp-queue |
| 商谈 | discourse | @sec-mg-deliberative |
| 少数派影响 | minority influence | @sec-ds-dissent |
| 少样本提示 | few-shot prompting | @sec-pt-self-consistency |
| 社会比较 | social comparison | @sec-ds-polarization |
| 社会福利泛函 | social welfare functional | @sec-ar-cardinal |
| 社会福利函数（@sec-part-preference） | social welfare function | @sec-ar-setup |
| 社会化 | socialization | @sec-rv-march |
| 社会决策函数 | social decision function | @sec-ar-liberal |
| 社会排序 | social ordering | @sec-ar-setup |
| 社会性商品 | social good | @sec-cv-ritual |
| 社会选择函数 | social choice function | @sec-ar-ballots |
| 社会影响效应 | social influence effect | @sec-si-experiments |
| 社交分叉 | social fork | @sec-vx-healthy |
| 审议 | deliberation | @sec-meanings |
| 生成式社会选择 | generative social choice | @sec-md-generative |
| 胜集 | winset | @sec-vx-veto |
| 失败陷阱 | failure trap | @sec-rv-myopia |
| 失效检测器 | failure detector | @sec-im-escape |
| 失效检测器历史 | failure detector history | @sec-ld-omega |
| 失效检测器模块 | failure detector module | @sec-ld-omega |
| 时序模型 | timing model | @sec-im-models |
| 实例 | instance | @sec-rf-log |
| 事件（@sec-conventions） | event | @sec-cv-common-knowledge |
| 事件（@sec-impossibility） | event | @sec-im-flp |
| 事前验尸 | premortem | @sec-ds-remedies |
| 事实 | fact | @sec-cv-common-knowledge |
| 视图 | view | @sec-bz-pbft |
| 视图切换 | view change | @sec-bz-pbft |
| 收益 | payoff | @sec-cv-focal |
| 收益模型 | payoff model | @sec-md-delegates |
| 数字代表 | digital representative | @sec-md-delegates |
| 顺序 Phragmén 规则 | Phragmén's sequential rule | @sec-al-committee |
| 顺序公平 | order fairness | @sec-of-order |
| 说服性论据 | persuasive arguments | @sec-ds-polarization |
| 私人信号 | private signal | @sec-jt-strategic |
| 私有原因 | private cause | @sec-jt-independence |
| 思维链提示 | chain-of-thought prompting | @sec-pt-self-consistency |
| 随机预言机模型 | random oracle model | @sec-vd-quality |
| 索引 | index | @sec-rf-log |
| 锁步 | lock-step | @sec-ld-random-priority |
| 锁定（@sec-part-coordination） | lock | @sec-im-escape |

### T {#sec-terms-t}

| 术语 | English | 见 |
|---|---|---|
| 贪心解码 | greedy decoding | @sec-pt-self-consistency |
| 谈判破裂点 | disagreement point | @sec-bg-problem |
| 探索 | exploration | @sec-rv-march |
| 逃离 | flight | @sec-ag-garbage |
| 讨价还价 | bargaining | @sec-bg-problem |
| 提案 | proposal | @sec-px-problem |
| 提交 | commit | @sec-bz-pbft |
| 提议者 | proposer | @sec-px-problem |
| 调度 | schedule | @sec-im-flp |
| 调度者 | scheduler | @sec-im-flp |
| 调解者 | mediator | @sec-mediators |
| 贴现率 | discount rate | @sec-bg-limit |
| 贴现因子 | discount factor | @sec-bg-alternating |
| 停止的标记 | halting tag | @sec-vd-approx |
| 同步 | synchronous | @sec-im-models |
| 同意决策 | consent decision-making | @sec-mg-consent |
| 同意轮 | consent round | @sec-mg-consent |
| 同质化 | homogenization | @sec-md-risks |
| 统一于 | locked | @sec-ld-benor |
| 投毒 | poisoning | @sec-ac-strategic |
| 投票者 | voter | @sec-mj-two |
| 投票组合 | profile of votes | @sec-mj-two |
| 凸包 | convex hull | @sec-vx-veto |
| 退出 | exit | @sec-vx-exit |

### W {#sec-terms-w}

| 术语 | English | 见 |
|---|---|---|
| 外部成本 | external costs | @sec-vx-calculus |
| 外部网络 | external network | @sec-of-cycle |
| 外部选项 | outside option | @sec-bg-outside |
| 外部有效性 | external validity | @sec-vd-external |
| 完备 | complete | @sec-ja-framework |
| 完全图 | complete graph | @sec-rv-zollman |
| 完整性 | integrity | @sec-vd-external |
| 问题活跃度 | problem activity | @sec-ag-garbage |
| 问题潜伏 | problem latency | @sec-ag-garbage |
| 握手 | handshake | @sec-im-two-generals |
| 无故障的 | nonfaulty | @sec-im-flp |
| 无关选项独立（@sec-arrow） | independence of irrelevant alternatives | @sec-ar-setup |
| 无关选项独立（@sec-bargaining） | independence of irrelevant alternatives | @sec-bg-nash |
| 无害 | do no harm | @sec-al-who |
| 无结构的暴政 | tyranny of structurelessness | @sec-pw-structureless |
| 无偏文化 | impartial culture | @sec-mj-cycle-odds |
| 无条件的独立 | UI | @sec-jt-independence |
| 误拒 | false rejection | @sec-cp-queue |

### X {#sec-terms-x}

| 术语 | English | 见 |
|---|---|---|
| 系统 | system | @sec-cv-lossy |
| 系统设计问题 | system design issues | @sec-pt-failures |
| 系统性 | systematicity | @sec-ja-impossibility |
| 先到先审 | first come, first served | @sec-cp-queue |
| 先验 | prior | @sec-cv-aumann |
| 先于 | happened before | @sec-im-replication |
| 显示原理 | revelation principle | @sec-mn-gibbard |
| 线性社会选择 | linear social choice | @sec-ac-axioms |
| 线性视图切换 | linear view change | @sec-bz-hotstuff |
| 宪法 AI | Constitutional AI | @sec-ac-rlhf |
| 相等比较 | tie | @sec-ag-garbage |
| 相对多数规则 | plurality rule | @sec-mj-borda |
| 相关误差 | correlated errors | @sec-pt-correlated |
| 相互调整 | mutual adjustment | @sec-pw-mechanisms |
| 相互干扰 | interfere | @sec-ld-epaxos |
| 相互知识 | mutual knowledge | @sec-cv-common-knowledge |
| 响应者 | responder | @sec-ld-aae |
| 消息缓冲区 | message buffer | @sec-im-flp |
| 效用 | utility | @sec-bg-problem |
| 效用表示无关 | independence of equivalent utility representations | @sec-bg-nash |
| 协调（@sec-part-organization） | coordination | @sec-na-calm |
| 协调均衡 | coordination equilibrium | @sec-cv-convention |
| 协调失败 | miscoordination | @sec-cp-risks |
| 协调问题 | coordination problem | @sec-prologue-three |
| 协调者 | coordinator | @sec-ld-rotate |
| 心跳 | heartbeat | @sec-rf-raft |
| 信念合并 | belief merging | @sec-ja-escape |
| 信任 | trusts | @sec-ld-omega |
| 信任界限 | confidence level | @sec-si-bounded |
| 信息抽样模型 | information sampling model | @sec-ds-why |
| 信息级联 | information cascade | @sec-si-cascade |
| 信息性投票 | informative voting | @sec-jt-strategic |
| 信心效应 | confidence effect | @sec-si-experiments |
| 行政班子 | Verwaltungsstab | @sec-lg-weber |
| 虚假的值 | bogus value | @sec-vd-false |
| 虚拟投票者 | phantom voter | @sec-ar-domain |
| 序贯均衡 | sequential equilibrium | @sec-bg-limits |
| 序数、不可比 | ONC | @sec-ar-cardinal |
| 序数、零点可比 | ONC+0 | @sec-ar-cardinal |
| 序数、水平可比 | OLC | @sec-ar-cardinal |
| 选拔算法 | selection algorithm | @sec-al-who |
| 选举安全性 | Election Safety | @sec-rf-raft |
| 选举超时 | election timeout | @sec-rf-election |
| 选举限制 | election restriction | @sec-rf-safety |
| 选票交易 | vote trading | @sec-bg-logrolling |
| 选票交易悖论 | paradox of vote trading | @sec-bg-logrolling |
| 选项 | alternative | @sec-majority |
| 选择转移 | choice shift | @sec-ds-polarization |
| 学科基质 | disciplinary matrix | @sec-rv-science |
| 学习者 | learner | @sec-px-problem |
| 寻求正确答案 | truth-tracking | @sec-prologue-three |

### Y {#sec-terms-y}

| 术语 | English | 见 |
|---|---|---|
| 延续 | extends | @sec-cv-lossy |
| 严格的 | strict | @sec-cv-focal |
| 沿用规则 | the adoption rule | @sec-px-protocol |
| 演绎封闭 | deductively closed | @sec-ja-framework |
| 验证拜占庭一致 | validated Byzantine agreement | @sec-vd-external |
| 验证数据 | validation data | @sec-vd-external |
| 羊群行为 | herd behavior | @sec-si-cascade |
| 一致（@sec-part-truth） | consistent | @sec-ja-framework |
| 一致广播 | consistent broadcast | @sec-vd-external |
| 一致同意 | unanimity | @sec-jt-strategic |
| 一致同意原则（@sec-part-preference） | unanimity | @sec-ar-setup |
| 一致同意原则（@sec-part-truth） | unanimity principle | @sec-ja-arrow |
| 一致性 | agreement | @sec-im-models |
| 一致性检查 | consistency check | @sec-rf-replication |
| 依次关注 | sequential attention | @sec-ag-sequential |
| 依赖图 | dependency graph | @sec-of-cycle |
| 遗漏故障 | omission fault | @sec-im-models |
| 已提交 | committed | @sec-rf-replication |
| 已准备 | prepared | @sec-bz-pbft |
| 以共同原因为条件的独立 | CI | @sec-jt-independence |
| 以问题为条件的独立 | PI | @sec-jt-independence |
| 以状态为条件的独立 | SI | @sec-jt-independence |
| 议程（@sec-part-organization） | agenda | @sec-agenda |
| 议程（@sec-part-preference） | agenda | @sec-mn-agenda |
| 议程（@sec-part-truth） | agenda | @sec-ja-framework |
| 议程控制 | agenda control | @sec-mn-agenda |
| 议席单调 | house monotone | @sec-al-apportionment |
| 议席分配 | apportionment | @sec-al-model |
| 异步 | asynchronous | @sec-im-models |
| 异见 | dissent | @sec-ds-dissent |
| 意识形态放大 | ideological amplification | @sec-ds-polarization |
| 隐藏剖面 | hidden profile | @sec-ds-hidden |
| 隐藏语境 | hidden context | @sec-ac-borda |
| 赢家单调 | winner monotonicity | @sec-ac-axioms |
| 赢家与输家的差距 | winner-loser gap | @sec-lg-losers |
| 影响力 | influence | @sec-si-degroot |
| 硬分叉 | hard fork | @sec-vx-healthy |
| 优势群体 | superior group | @sec-rv-march |
| 有故障的 | faulty | @sec-im-flp |
| 有界信任 | bounded confidence | @sec-si-bounded |
| 有限理性 | bounded rationality | @sec-ag-attention |
| 有效市场 | efficient markets | @sec-mc-markets |
| 有效性（@sec-part-coordination） | validity | @sec-im-models |
| 有效性主张 | validity claim | @sec-mg-deliberative |
| 有意向的主体 | intentional subject | @sec-ja-agency |
| 有组织的无政府状态 | organized anarchy | @sec-ag-garbage |
| 诱饵模型 | lure model | @sec-pt-correlated |
| 语言模型 | language model | @sec-cp-shift |
| 预测市场 | prediction market | @sec-mc-delphi |
| 预准备 | pre-prepare | @sec-bz-pbft |
| 源流 | stream | @sec-ag-streams |
| 越狱 | jailbreak | @sec-ac-pluralistic |
| 运行 | run | @sec-cv-lossy |

### Z {#sec-terms-z}

| 术语 | English | 见 |
|---|---|---|
| 暂时的多样性 | transient diversity | @sec-rv-zollman |
| 噪声 | noise | @sec-ds-remedies |
| 扎根理论 | grounded theory | @sec-pt-failures |
| 占优策略 | dominant strategy | @sec-mn-gibbard |
| 张力 | Tension | @sec-pw-flat |
| 争胜 | agonism | @sec-mg-agonism |
| 整合选举程序 | Integrative Election Process | @sec-pw-flat |
| 正确的 | correct | @sec-cv-lossy |
| 正确的进程 | correct process | @sec-im-models |
| 正向回应性 | positive responsiveness | @sec-mj-two |
| 正向收益 | positive gain | @sec-al-who |
| 政策窗口 | policy window | @sec-ag-streams |
| 政策企业家 | policy entrepreneur | @sec-ag-streams |
| 支配 | Herrschaft | @sec-lg-weber |
| 知道或猜测 | know or guess | @sec-pt-correlated |
| 知识精英统治 | epistocracy | @sec-jt-epistemic |
| 直接监督 | direct supervision | @sec-pw-mechanisms |
| 值域 | range | @sec-mn-gs |
| 职责 | Accountabilities | @sec-pw-flat |
| 指定的提议者 | distinguished proposer | @sec-px-liveness |
| 制度摩擦 | institutional friction | @sec-ag-punctuated |
| 质量 | quality | @sec-vd-quality |
| 质量有效性 | Qualitative Validity | @sec-vd-false |
| 智能体合并请求 | agentic pull request | @sec-cp-shift |
| 智能体之间未对齐 | inter-agent misalignment | @sec-pt-failures |
| 中断 | breakdown | @sec-bg-limit |
| 中立性 | neutrality | @sec-mj-two |
| 中位数有效性 | median validity | @sec-vd-approx |
| 中位线 | median line | @sec-mn-agenda |
| 中位选民 | median voter | @sec-mj-single-peaked |
| 忠诚 | loyalty | @sec-vx-exit |
| 终止性 | termination | @sec-im-models |
| 种群协议 | population protocol | @sec-ld-aae |
| 周期 | tick | @sec-rf-election |
| 逐命题独立 | independence | @sec-ja-impossibility |
| 逐命题多数 | proposition-wise majority | @sec-ja-framework |
| 主持人 | chair | @sec-mg-rough |
| 主节点 | primary | @sec-bz-pbft |
| 注意力 | attention | @sec-agenda |
| 状态（@sec-part-truth） | state | @sec-jt-independence |
| 状态机 | state machine | @sec-im-replication |
| 状态机安全性 | State Machine Safety | @sec-rf-raft |
| 状态机复制 | state machine replication | @sec-im-replication |
| 状态型 | state-based | @sec-na-sec |
| 追加条目 | AppendEntries | @sec-rf-raft |
| 准备 | prepare | @sec-bz-pbft |
| 准备请求 | prepare request | @sec-px-protocol |
| 准解决 | quasi-resolution of conflict | @sec-ag-sequential |
| 子博弈完美均衡 | subgame-perfect equilibrium | @sec-bg-alternating |
| 字典序独裁 | lexicographic dictatorship | @sec-bg-nash |
| 自动评分者 | autorater | @sec-md-delegates |
| 自私挖矿 | selfish mining | @sec-bz-quality |
| 自我对弈 | self-play | @sec-pt-debate |
| 自我管理工作团队 | self-managing work teams | @sec-pw-flat |
| 自由意志 | free will | @sec-of-oligarchy |
| 组织规范 | organizational code | @sec-rv-march |
| 组织冗余 | organizational slack | @sec-ag-sequential |
| 最大公平 | maximal fairness | @sec-al-who |
| 最大少数的暴政 | tyranny of the largest minority | @sec-al-pb |
| 最大余额法 | largest remainder method | @sec-al-apportionment |
| 最后征求意见 | last call | @sec-mg-rough |
| 最弱 | weakest | @sec-ld-omega |
| 最小获胜内阁 | minimal winning cabinet | @sec-vx-veto |
| 最小上界 | least upper bound | @sec-na-conditions |
| 最小自由 | minimal liberalism | @sec-ar-liberal |
| 最优反应 | best response | @sec-cv-focal |
| 最终共同知识 | eventual common knowledge | @sec-cv-limits |
| 最终领导者 | eventual leader | @sec-ld-omega |
| 最终弱失效检测器 | eventually weak failure detector | @sec-ld-omega |
| 最终一致 | eventual consistency | @sec-na-sec |
| 最终一致的 | eventually consistent (EC) | @sec-na-sec |
| 做出决定的 | deciding | @sec-im-flp |

<!-- terms:end -->
