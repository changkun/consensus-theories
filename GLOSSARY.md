# 术语与人名

全书统一按这里的写法。术语在一章里第一次出现时写“中文（English）”，此后只写中文。新确定的译名加到
本文件末尾的表里，交稿时一并说明。`tools/check_text.py` 检查其中一部分。

## 1 人名

**外国人名保留拉丁字母**，包括以人名命名的定理、模型和方法：May 定理、Gibbard-Satterthwaite 定理、
Nash 讨价还价解、Nash 均衡、Bradley-Terry 模型、DeGroot 模型、McKelvey 定理、Conway 定律、
Kemeny 排序、Black 的单峰偏好、Sen 的自由悖论。这是国内研究生教材的通行写法，也便于读者检索原文。

**例外是下面这几个名字**，它们已经是本书各领域中文术语的一部分，全书写汉字，第一次出现时给出原名：

| 汉字 | 原名 | 用在 |
|---|---|---|
| 孔多塞 | Condorcet | 孔多塞循环、孔多塞赢家、孔多塞陪审团定理 |
| 博尔达 | Borda | 博尔达计数 |
| 阿罗 | Arrow | 阿罗定理 |
| 帕累托 | Pareto | 帕累托原则、帕累托最优、帕累托有效性 |
| 贝叶斯 | Bayes | 贝叶斯更新 |
| 谢林 | Schelling | 聚焦点又称谢林点 |
| 刘易斯 | David Lewis | 惯例的定义 |
| 拜占庭 | Byzantine | 拜占庭故障、拜占庭将军问题、拜占庭容错 |

写汉字的几位在正文里用括号式引用（“阿罗在 1951 年证明 [@arrow1951social]”），因为叙述式引用会
渲染成拉丁字母。多位作者写“Fischer、Lynch 与 Paterson”；引用由构建生成为“Fischer 等人（1985）”或
“（Fischer 等，1985）”。机构和项目名保留原文：IETF、Polis、Community Notes、Habermas Machine。

## 2 保留英文的名称

协议、系统和方法的专名不译：Paxos、Multi-Paxos、Flexible Paxos、Raft、PBFT、HotStuff、Mencius、
EPaxos、QuePaxa、Que Sera Consensus、Avalanche、Narwhal、Tusk、HoneyBadger、BAR、CRDT、CALM、
RLHF、Delphi 法、Polis、futarchy、sociocracy、self-consistency。缩写第一次出现时给出全称和中文：
“无冲突复制数据类型（conflict-free replicated data type，CRDT）”。

《斯坦福哲学百科全书》在一章里第一次出现时写“《斯坦福哲学百科全书》（Stanford Encyclopedia of
Philosophy）”，此后写中文书名；条目的标题保留英文。

surprisingly popular 方法没有通行的译名，第一次出现时写“surprisingly popular 方法（直译为‘出乎意料地
流行’）”，此后写英文。

## 3 协调（第 1 至 7 章）

| 中文 | English | 备注 |
|---|---|---|
| 协调问题 | coordination problem | |
| 聚焦点 | focal point | 又称谢林点 |
| 惯例 | convention | Lewis 的定义 |
| 共同知识 | common knowledge | 不写“公共知识”“共识” |
| 相互知识 | mutual knowledge | 每个人都知道；别人是否知道自己知道，它不涉及 |
| 策略 / 收益 | strategy / payoff | |
| 纯策略 / 混合策略 | pure strategy / mixed strategy | |
| 最优反应 | best response | |
| 混合均衡 | mixed equilibrium | |
| 严格的均衡 | strict equilibrium | 单方面改变一定变差 |
| 协调均衡 | coordination equilibrium | Lewis 的用语 |
| 可能世界 | possible world | |
| 事实 / 事件 | fact / event | 认知逻辑里的用法，第 1 章定义；与 FLP 模型的“事件 / 调度”不同 |
| 公开的事件 | public event | 一发生就成为共同知识的事件 |
| 先验 / 后验 | prior / posterior | |
| 划分 | partition | Aumann 的信息划分；两个划分的 meet 写“最细的公共粗化” |
| 不动点 | fixed point | 共同知识的不动点刻画 |
| 社会性商品 | social good | Chwe 的用语 |
| 系统 / 运行 / 经历 | system / run / history | Halpern 与 Moses 的框架；只用在第 1 章讲通信的两节 |
| 不保证送达 | communication not guaranteed | |
| ε-共同知识 / 最终共同知识 | ε-common knowledge / eventual common knowledge | |
| 共同的 p-信念 | common p-belief | |
| 电子邮件博弈 | electronic mail game | Rubinstein |
| 内部的知识相容性 | internal knowledge consistency | 不写“一致性”，那个词留给 agreement |
| 协同攻击 | coordinated attack | |
| 两将军问题 | two generals problem | |
| 状态机复制 | state machine replication | |
| 副本 | replica | |
| 进程 | process | 抽象模型里用“进程”；具体系统里可以说“节点”“副本” |
| 故障模型 | failure model | |
| 崩溃故障 | crash fault | |
| 遗漏故障 | omission fault | |
| 拜占庭故障 | Byzantine fault | |
| 同步 / 异步 / 部分同步 | synchronous / asynchronous / partial synchrony；形容词 partially synchronous | |
| 共识 | consensus | 第一部分专指这个技术问题 |
| 一致性 | agreement | 共识的一条性质：所有正确进程决定同一个值。不写“协定” |
| 有效性 | validity | 共识的一条性质，第 7 章专门讨论 |
| 终止性 | termination | |
| 安全性 | safety | 坏事不发生 |
| 活性 | liveness | 好事终将发生 |
| 二价 / 单价 | bivalent / univalent | FLP 证明中的配置 |
| 配置 | configuration | FLP 证明里系统的全局状态。Raft 的 configuration 写“成员配置” |
| 调度者 | scheduler | FLP 证明中决定下一步由哪个进程走、取哪条消息的一方，第 2 章 @sec-im-flp 首次出现时定义；为使协议不做决定而作选择时，就是对手 |
| 对手 | adversary | 为使协议失败而选择送达顺序（或控制故障进程）的一方，每章首次出现时加英文。随机送达消息的调度不是对手，第 6 章写“随机调度”；第 3、4 章随机安排事件的程序写“随机测试程序” |
| 随机调度 / 拆分调度 | | 第 6 章的两种调度，后者是本书的构造。这里的“调度”是安排送达顺序的规则，不是 FLP 模型里的事件序列 |
| 法定人数 | quorum | 不写“仲裁集”“多数派”（后者只是法定人数的一种） |
| 多数派 | majority | |
| 单值 Paxos | single-decree Paxos | |
| 提议者 / 接受者 / 学习者 | proposer / acceptor / learner | |
| 发出提案 | issue a proposal | 提议者发送接受请求 |
| 指定的提议者 | distinguished proposer | Lamport 的用语，即后来的领导者 |
| 沿用规则 / 承诺规则 | the adoption rule / the promise rule | 本书给 Paxos 两条规则起的名字，第一次出现时说明是本书的叫法 |
| 不理会 | ignore | 接受者对请求不作任何回应；不写“拒绝” |
| 拒绝 | reply false | Raft 里带着接收者任期的否定回复，与 Paxos 的“不理会”不同 |
| 提案编号 | proposal number / ballot | |
| 准备 / 承诺 | prepare / promise | Paxos 第一阶段 |
| 接受 / 已接受 | accept / accepted | Paxos 第二阶段 |
| 被决定 | chosen / decided | 一个值被选定。统一说“被决定”“被决定的值”，不写“被选中”“胜出”“赢” |
| 推演 | trace | 一个带 `.trace` 的例子：一次执行逐步写出；执行本身是 run |
| 通知 | notification | 接受者发给学习者的消息 |
| 复制日志 | replicated log | |
| 领导者 | leader | 定义在第 4 章开头；Raft 里也是服务器的三种状态之一 |
| 服务器 | server | Raft 论文对进程的叫法，第 4 章沿用 |
| 任期 | term | Raft |
| 跟随者 / 候选人 | follower / candidate | Raft |
| 请求投票 / 追加条目 | RequestVote / AppendEntries | Raft 的两种消息 |
| 心跳 | heartbeat | 不带条目的追加条目 |
| 选举超时 | election timeout | |
| 周期 | tick | 模拟里时钟走一格 |
| 持久状态 | persistent state | currentTerm、votedFor 和日志 |
| 日志条目 / 索引 | log entry / index | |
| 空操作 | no-op | 新领导者在自己任期里追加的空条目 |
| 一致性检查 | consistency check | 追加条目里对前一个条目的索引和任期的核对 |
| 已提交 | committed | 领导者按复制算法推进 commitIndex 时，该条目及之前的条目都算已提交 |
| 提交规则 | | 本书给论文第 5.4.2 节那条规则起的名字：只按多数副本数提交当前任期的条目 |
| 日志至少一样新 | at least as up-to-date | |
| 选举限制 | election restriction | |
| 选举安全性 / 领导者只追加 / 日志匹配 / 领导者完整性 / 状态机安全性 | Election Safety / Leader Append-Only / Log Matching / Leader Completeness / State Machine Safety | Raft 的五条性质 |
| 成员变更 | membership change | |
| 成员配置 | configuration | Raft 里参与协议的服务器集合。不单写“配置” |
| 联合共识 | joint consensus | |
| 脑裂 | split brain | 法定人数不相交的两组服务器各自做出决定；出现时解释 |
| 口头消息 / 签名消息 | oral message / signed message | Lamport、Shostak 与 Pease |
| 交互一致性 | interactive consistency | Pease 等人的问题；将军问题的两个条件写 IC1、IC2 |
| 忠诚 / 叛徒 | loyal / traitor | 只在原文的将军比喻里用，其余地方写“正确的”“拜占庭的” |
| 视图 / 视图切换 | view / view change | PBFT、HotStuff |
| 主节点 / 备份节点 | primary / backup | PBFT |
| 预准备 / 准备 / 提交 | pre-prepare / prepare / commit | PBFT 的三个阶段。这里的“准备”与 Paxos 第一阶段的“准备”同名，作用不同，第 5 章在算法框后说明 |
| 已准备 | prepared | PBFT |
| 空请求 | null request | 视图切换时填补空缺的请求，执行时什么也不做 |
| 认证子 | authenticator | |
| 法定人数证书 | quorum certificate (QC) | HotStuff |
| 线性视图切换 | linear view change | |
| 响应性 / 乐观响应性 | responsiveness / optimistic responsiveness | |
| 数字签名 | digital signature | |
| 女巫攻击 | Sybil attack | 第一次出现写“女巫攻击（Sybil attack）” |
| 工作量证明 | proof of work | |
| 诚实 | honest | 工作量证明和密码学的拜占庭一致文献对“正确的”的叫法，只在转述那些模型时用，第一次出现时说明 |
| 参与方 | party | 密码学和工作量证明文献对进程的叫法，第 5、7 章转述这些模型时沿用 |
| 骨干协议 | backbone protocol | Garay、Kiayias 与 Leonardos |
| 共同前缀 | common prefix | |
| 链质量 | chain quality | |
| 典型的执行 | typical execution | |
| 自私挖矿 | selfish mining | |
| 抢先发送 | rushing | 对手看到本轮诚实方的消息之后再发自己的 |
| 估计值 | estimate | Ben-Or 协议里进程当前持有的值，记作 $u$ |
| 轮 / 回合 | phase / round | Ben-Or 协议的一轮含报告、提议两个回合 |
| 统一于 | locked | 本书对“各进程的估计值都已是同一个值”的说法；“锁定”留给 Dwork、Lynch 与 Stockmeyer 的算法和 HotStuff |
| 幸运 | lucky | Aguilera 与 Toueg 的说法：相邻两轮编成一组，组里每次掷硬币都得到“有利”的结果，这一组就是幸运的 |
| 共享硬币 | shared coin | 所有进程看到同一个随机结果 |
| 失效检测器 | failure detector | |
| 故障模式 / 环境 | failure pattern / environment | |
| 失效检测器的历史 | failure detector history | |
| 信任 | trust（Ω 的输出：trusts） | Ω 在每个进程处输出一个它信任的进程 |
| 可归约 / 最弱 | reducible / weakest | 失效检测器之间的比较 |
| 最终弱失效检测器 | eventually weak failure detector | 记作 $\mathcal{W}$；Chandra 与 Toueg 写 ◇𝒲 |
| 最终领导者 | eventual leader (Ω) | 原文只用字母 Ω 称呼它，“最终领导者”是后来通行的叫法 |
| 关键下标 / 决策装置 | critical index / decision gadget | 证明里的两个构造，中文是本书的译法 |
| 协调者 | coordinator | Mencius 和 Chandra 与 Toueg 的算法里轮流主持的进程；不用来指长期的领导者 |
| 相互干扰 | interfere | EPaxos：两条命令不可交换 |
| 快路径 / 慢路径 | fast path / slow path | |
| 锁步 | lock-step | QSC |
| 对冲 | hedging | QuePaxa |
| 可靠广播 | reliable broadcast | |
| 波次 | wave | DAG-Rider |
| 门限签名 | threshold signature | |
| 种群协议 | population protocol | |
| 个体 | agent | 种群协议的参与者 |
| 发起者 / 响应者 | initiator / responder | |
| 空白 | blank | 三态协议的第三种状态 |
| 近似多数 | approximate majority | |
| 弱有效性 / 强有效性 | weak validity / strong validity | 强有效性即 Melnyk 与 Wattenhofer 的 Correct-Input validity |
| 默认值 | default value | 记作 ⊥ |
| 外部有效性 | external validity | |
| 验证数据 / 谓词 | validation data / predicate | Cachin 等人 |
| 验证拜占庭一致 | validated Byzantine agreement | 只作 Cachin 等人协议的名称用 |
| 一致广播 | consistent broadcast | |
| 完整性 | integrity | 第 7 章：被决定的值确实有人提出过；与 Raft 的“领导者完整性”无关 |
| 分发者 | dealer | 初始化时分发密钥的一方 |
| 静态的对手 / 适应性的对手 | static / adaptive adversary | 事先选定 / 在执行中挑选要控制的进程 |
| 弱的对手 / 强的对手 | weak / strong adversary | Goren 等人：看不到 / 看得到消息内容和硬币 |
| 随机预言机模型 | random oracle model | |
| 门限硬币 | threshold coin | |
| 质量 | quality | 作为性质名第一次出现写“质量（quality）” |
| 质量有效性 | Qualitative Validity | Goren、Moses 与 Spiegelman |
| 虚假的值 | bogus value | Goren 等人：没有任何参与方以它为输入的值，只可能由故障的参与方提出 |
| 公平份额 | fair share | |
| 概率不可区分 | probabilistic indistinguishability | |
| 执行树 / 局部执行树 | ensemble / i-local ensemble | |
| 近似一致 | approximate agreement | |
| 宽度 | diameter | 一组值的最大值与最小值之差 |
| 停止的标记 | halting tag | |
| 谨慎的（函数） | cautious | Dolev 等人 |
| 中位数有效性 / 区间有效性 | median validity / interval validity | |
| 状态机 | state machine | |
| 可交换 | commute | 两条命令谁先谁后结果相同 |
| 先于 / 并发的 | happened before / concurrent | Lamport 的事件偏序 |
| 逻辑时钟 | logical clock | |
| 时序模型 | timing model | |
| 全局稳定时间 | global stabilization time (GST) | 部分同步模型 |
| 正确的进程 | correct process | 不发生故障的进程；FLP 原文说“无故障的”。第 1 章“正确的（correct）协议”指满足问题要求的协议，与进程无关 |
| 可靠的信道 | reliable channel | 每条消息最终送达 |
| 握手 | handshake | 两将军问题里的往返确认 |
| 消息缓冲区 | message buffer | FLP 模型 |
| 步 / 空步 | step / null step | FLP 模型 |
| 事件 / 调度 | event / schedule | FLP 模型；这里的“事件”与第 1 章的“事实 / 事件”不同。第 6 章的“随机调度”“拆分调度”是送达规则，不是这里的事件序列 |
| 可达 | reachable | |
| 容许的执行 | admissible run | 至多一个进程有故障，发给无故障进程的消息都被收到 |
| 部分正确 / 容忍一个故障完全正确 | partially correct / totally correct in spite of one fault | FLP 的两个定义 |
| 价 / 0-价 / 1-价 | valence / 0-valent / 1-valent | 与“二价 / 单价”同属一组 |
| 脆弱窗口 | window of vulnerability | |
| 锁定 / 可接受的 | lock / acceptable | Dwork、Lynch 与 Stockmeyer 的算法；HotStuff 的锁定（lockedQC）也用这个词，第 5 章 |

## 4 偏好（第 8 至 13 章）

| 中文 | English | 备注 |
|---|---|---|
| 偏好聚合 | preference aggregation | |
| 社会选择理论 | social choice theory | |
| 选项 | alternative | 抽象模型里用“选项”；选举里可以说“候选人” |
| 投票者 | voter | 不写“选民”，除非在讲一场真实的选举 |
| 偏好组合 | preference profile | 所有人的排序合在一起；口语里可说“一组选票” |
| 多数规则 | majority rule | |
| 一致同意 | unanimity | 全书统一；不写“全体一致”“全体同意”“全票” |
| 相对多数规则 | plurality rule | 得第一名票最多者胜 |
| 两轮决选 | two-round runoff | |
| 排序复选 | instant-runoff voting | |
| 博尔达计数 | Borda count | |
| 孔多塞赢家 | Condorcet winner | |
| 孔多塞循环 | Condorcet cycle | 也说“多数循环” |
| 孔多塞悖论 | Condorcet's paradox | 多数偏好成环这一现象 |
| 弱孔多塞赢家 | weak Condorcet winner | 两两对决中不输给任何选项 |
| 孔多塞输家 | Condorcet loser | 两两对决中输给其他所有选项 |
| 多数胜 | beat (by majority) | 多数人把一个选项排在另一个之前 |
| 顶端循环 | top cycle | 每个成员都多数胜过集合外所有选项的最小集合 |
| 投票组合 | profile of votes | 两个选项之间的投票；一般情形说“偏好组合” |
| 超多数规则 / 反多数规则 | supermajority rule / inverse majority rule | |
| 单调性 | monotonicity | |
| 计分规则 | scoring rule | 名次得分不随名次上升，第一名的得分高于最后一名 |
| 无偏文化 | impartial culture | 每种排序等可能、各人独立的假设 |
| Kendall 距离 | Kendall tau distance | 两个排序意见相反的选项对的数目 |
| Mallows 模型 | Mallows model | |
| 中位峰值 | median peak | 本书的用语：单峰偏好中处在中间的那个峰 |
| 匿名性 / 中立性 / 正向回应性 | anonymity / neutrality / positive responsiveness | May 定理 |
| 单峰偏好 | single-peaked preferences | |
| 中位选民 | median voter | 通行术语，保留“选民” |
| 偏好聚合规则 | preference aggregation rule | 偏好组合到社会偏好关系 |
| 社会福利函数 | social welfare function | 排序到排序 |
| 社会选择函数 | social choice function | 排序到当选者 |
| 当选者 / 赢家 | winner | 社会选择函数的输出写“当选者”（第 10、12 章）；“赢家”用于孔多塞赢家等既有名称和一般叙述 |
| 社会决策函数 | social decision function | 只要求每个选项集里有最好的选项；Sen |
| 社会排序 | social ordering | 作为条件：社会偏好完备且传递 |
| 全域 | universal domain | |
| 帕累托原则 | Pareto principle | List 称弱帕累托原则；Geanakoplos 称 unanimity，第 9 章各说明一次 |
| 一致同意原则 | unanimity | 第 9 章：Geanakoplos 对弱帕累托原则的叫法；与第 15 章的一致同意原则（unanimity principle）不是一回事 |
| 强帕累托 / 帕累托无差异 | strong Pareto / Pareto indifference | |
| 无关选项独立 | independence of irrelevant alternatives | 两个偏好组合在一对选项上处处相同，社会对这一对的排序就相同。从选票上去掉一个选项不是这个条件 |
| 非独裁 / 独裁者 | non-dictatorship / dictator | |
| 强加 | imposed | 阿罗 1951 年的用语 |
| 反向独裁 | inverse dictatorship | |
| 关键投票者 | pivotal voter | 第 9 章证明里是“极端关键的投票者”（extremely pivotal voter） |
| 虚拟投票者 | phantom voter | |
| 三元值限制 | triple-wise value restriction | Sen |
| 社会福利泛函 | social welfare functional | 效用组合到社会排序 |
| 序数 / 基数；不可比 / 水平可比 / 单位可比 | ordinal / cardinal; non-comparable / level comparable / unit comparable | Sen 的信息基础分类，缩写 ONC、CNC、OLC、CUC |
| 聚合定理 | aggregation theorem | Harsanyi |
| 认可投票 | approval voting | |
| 多数判断 / 中位等级 | majority judgment / median grading | 前者是后者加上自己的平局规则 |
| 评级上防策略 | strategy-proof in grading | Balinski 与 Laraki |
| 二次投票 | quadratic voting | |
| 最小自由 | minimal liberalism | Sen |
| 准传递 | quasi-transitive | 严格偏好传递，无差异不必传递 |
| 寡头 / 寡头规则 | oligarchy / oligarchic rule | Gibbard 的结果；与第四部分的“寡头铁律”无关 |
| 超滤子 | ultrafilter | |
| 看不见的独裁者 | invisible dictator | Kirman 与 Sondermann |
| 操纵 | manipulation；动词 manipulate | |
| 谎报 | misreport | 交一个不是自己真实排序的选票；谎报得利即操纵 |
| 防策略 | strategy-proof | 名词“防策略性” |
| 值域 | range | 一条规则在某个偏好组合下能选出的全部选项 |
| 博弈形式 | game form | Gibbard 1973 年的定理的对象 |
| 占优策略 | dominant strategy | |
| 显示原理 | revelation principle | 第 10 章只用占优策略的形式 |
| 拟线性 | quasilinear | 偏好里有可转移的支付 |
| NP 难 / 多项式时间 | NP-hard / polynomial time | |
| 二阶 Copeland 规则 | second-order Copeland | |
| 否决规则 | veto rule | |
| 议程控制 | agenda control | |
| 方案 | alternative (agenda, spatial model) | 第 10 章议程与空间模型里被表决的对象；陈述 Gibbard-Satterthwaite 定理时仍写“选项” |
| 老练投票 | sophisticated voting | 在逐轮表决中预见后面的表决而投票；与陪审团一章的“策略性投票”分开，第 10 章说明一次 |
| 欧氏偏好 | Euclidean preferences | 离理想点越近越好 |
| 理想点（空间模型） | ideal point | 投票者最喜欢的那个点；Kalai-Smorodinsky 解里的“理想点”是另一个概念 |
| 中位线 | median line | 两侧各不超过半数理想点的直线；不是三角形的中位线 |
| 核心 | core | 没有别的方案能以多数胜过它的方案 |
| 蛋黄 | yolk | 与所有中位线相交的最小圆 |
| 帕累托集合 | Pareto set | |
| 标准议程 | standard agenda | 现状最后表决 |
| 结构诱导均衡 | structure-induced equilibrium | Shepsle |
| 可继承性假说 | inheritability hypothesis | Riker 的难题，据 Shepsle |
| 讨价还价 | bargaining | 理论名词；实践中说“谈判” |
| 参与者 | player | 博弈和谈判中的一方（第 1、11、13 章）；不写“参与人” |
| 效用 | utility | 第 11 章讨价还价问题里的收益 $u_i$；第 12 章写“满意度” |
| 可行集 | feasible set | 凸集（convex set）、紧集（compact set）在第 11 章各解释一次 |
| 谈判破裂点 | disagreement point | 第一次之后可简称“破裂点” |
| Nash 讨价还价解 | Nash bargaining solution | 使收益之积（product of gains）最大的点 |
| 效用表示无关 / 对称性 | independence of equivalent utility representations / symmetry | Nash 的公理 |
| 无关选项独立（讨价还价） | independence of irrelevant alternatives | Nash 的公理：可行集缩小而仍含原来的解时，解不变。与阿罗定理的同名条件是两回事，第 11 章说明一次 |
| 帕累托最优 / 强帕累托最优 | (weak) Pareto optimality / strong Pareto optimality | 讨价还价解的公理；第 9 章的“帕累托原则”是对聚合规则的条件；第 10 章也用来说结果：没有别的选项让每个人都更喜欢 |
| 个体理性 / 强个体理性 | individual rationality / strong individual rationality | |
| 理想点 / 个体单调性 | ideal point / individual monotonicity | Kalai-Smorodinsky 解 |
| 比例解 / 对称比例解 / 等收益解 | proportional solution / symmetric proportional solution / equal gains solution | Roth 的名称 |
| 字典序独裁 | lexicographic dictatorship | |
| 轮流出价 | alternating offers | Rubinstein |
| 贴现因子 / 贴现率 | discount factor / discount rate | |
| 逆向归纳 | backward induction | |
| 子博弈完美均衡 | subgame-perfect equilibrium | |
| 平稳策略 / 精炼 / 序贯均衡 | stationary strategies / refinement / sequential equilibrium | |
| 僵持 / 中断 | impasse / breakdown | 一直谈不成 / 谈判被外力终止 |
| 外部选项 | outside option | 与谈判破裂点不同：只有在它高于协议所得时才起作用 |
| 原则式谈判 | principled negotiation | Fisher 与 Ury |
| BATNA | best alternative to a negotiated agreement | 保留英文缩写 |
| 选票交易 / 互投赞成票 | vote trading / logrolling | |
| 选票交易悖论 | paradox of vote trading | Riker 与 Brams |
| 多胜者投票 | multi-winner voting | |
| 候选者 | candidate | 第 12 章多胜者投票和参与式预算里被选的对象；抽象模型里仍写“选项”，不写“候选项” |
| 认可选票 | approval ballot | |
| 多胜者认可投票 | multi-winner approval voting (AV) | 取认可数最多的 k 个 |
| 比例认可投票 | proportional approval voting (PAV) | |
| 顺序 Phragmén 规则 | Phragmén's sequential rule | 每位投票者的“负载”（load） |
| 满意度 | satisfaction, utility | 第 12 章对投票者效用的唯一说法 |
| 合理代表性 / 扩展合理代表性 | justified representation / extended justified representation | |
| 凝聚 | cohesive | 一群投票者共同认可足够多的候选者或项目 |
| 委员会单调 | committee monotone | |
| 议席分配 | apportionment | |
| 配额 | quota | 议席分配里一个州按人口应得的席位数（可以不是整数）；抽签里的 quotas 写“名额要求” |
| 在配额之内 | staying within the quota | |
| 最大余额法 / 除数法 / 配额法 | largest remainder method / divisor method / quota method | |
| 人口单调 / 议席单调 | population monotone / house monotone | |
| 阿拉巴马悖论 | Alabama paradox | |
| 参与式预算 | participatory budgeting | |
| 等额份额法 | Method of Equal Shares | “补足”（completion）指预算有剩余时的后续步骤 |
| 最大少数的暴政 | tyranny of the largest minority | |
| 流动民主 | liquid democracy | |
| 正向收益 / 无害 | positive gain / do no harm | Kahng、Mackenzie 与 Procaccia |
| 局部机制 | local mechanism | |
| 抽签 | sortition | |
| 公民大会 | citizens' assembly | |
| 选拔算法 / 名额要求 / 最大公平 | selection algorithm / quotas / maximal fairness | Flanigan 等人 |
| 顺序公平 | order fairness | |
| 外部网络 / 内部网络 | external network / internal network | 客户端到节点 / 节点之间 |
| 接收顺序公平 / 区块顺序公平 | receive-order fairness / block-order fairness | Kelkar 等人；参数 $\gamma$ |
| 交付 | deliver | 协议把一笔交易交给上层，位置从此不变 |
| 依赖图 / 强连通分量 | dependency graph / strongly connected component | |
| 弱活性 | weak liveness | |
| 拜占庭有序共识 | Byzantine ordered consensus | Zhang 等人 |
| 排序指标 / 轨迹 | ordering indicator / trace | |
| 拜占庭寡头 / 自由意志 / 拜占庭民主 | Byzantine oligarchy / free will / Byzantine democracy | Zhang 等人的用语；与第 9 章的“寡头规则”无关 |
| 排序的一致同意 / 排序线性化 | ordering unanimity / ordering linearizability | |
| 帕累托有效性 | Pareto validity | Melnyk 等人的性质：所有正确的节点都把甲排在乙前，输出也这样排 |
| 近似比 | approximation ratio | 希腊字母 α 留给第 5 章的算力份额 |
| 利他的 / 理性的节点 | altruistic / rational | BAR 模型的两类节点；第三类是拜占庭节点 |
| 激励相容的拜占庭容错 / BAR 容错 | IC-BFT / BART | Aiyer 等人 |
| (k, t)-稳健 | (k, t)-robust | Abraham、Dolev、Gonen 与 Halpern；这里的 t 不是 f |

## 5 真相（第 14 至 18 章）

| 中文 | English | 备注 |
|---|---|---|
| 寻求正确答案 | truth-tracking | 也说“追踪真相” |
| 孔多塞陪审团定理 | Condorcet jury theorem | 简称“陪审团定理”，简称注英文时写 jury theorem |
| 能力 | competence | 个人判断正确的概率。第 18 章“多样性胜过能力”的能力是 ability：一个求解者单独搜索时停止点价值的期望，书中说明 |
| 独立性 | independence | 第三部分指各人判断的概率独立 |
| 以问题为条件的独立 / 以共同原因为条件的独立 / 以状态为条件的独立 / 无条件的独立 | PI / CI / SI / UI | Dietrich 与 Spiekermann 的四种独立（第 14 章）；问题 = 状态和全部共同原因。书中只用缩写 |
| 认知民主 | epistemic democracy | |
| 几率 | odds | 正确与错误的概率之比 |
| 共同原因 / 私有原因 | common cause / private cause | 判断相关的来源 |
| 状态 | state | 问题的真实情况；陪审团模型里是有罪或无罪 |
| 判断 | opinion, judgment | 第三部分里指一个人对一个问题的看法；“判断的独立”写 independence of opinions（第 14 章） |
| 意见 | opinion | 第 16 章反复平均和有界信任模型里每人持有的数；第 14、15 章同一个英文词写“判断” |
| 估计 | estimate | 一个人对一个数量报出的值（第 16、18 章） |
| 投票者 / 成员 / 被试 / 参与者 | voter / member / subject / participant | 第三部分的人：陪审团模型里是投票者，讨论的小组里是成员，实验里是被试，其余场合是参与者；来源自己的称呼（陪审员、回答者、求解者、预测者）照用 |
| 容易的 / 困难的问题 | easy / hard problem | 证据不误导 / 误导的问题 |
| 以问题为条件的陪审团定理 | — | Dietrich 与 Spiekermann（第 14 章）：多数正确的概率趋于问题容易的概率 |
| 合理怀疑的门槛 | threshold of reasonable doubt | |
| 如实投票 | sincere voting | 按自己此刻的判断投票；Feddersen 与 Pesendorfer 称 naive voting。第 10 章先出现，指交上自己真实的排序 |
| 信息性投票 | informative voting | 选票随自己的信号而变 |
| 理性的（投票策略） | rational | Austen-Smith 与 Banks：所有人都这样投票是 Nash 均衡；与第 13 章 BAR 模型的“理性的节点”不同 |
| 策略性投票 | strategic voting | 考虑到自己的一票只在关键时起作用而选择怎样投；第二部分和第 15 章不用，说“操纵”或“谎报” |
| 关键 | pivotal | 一票恰好决定结果；第二部分的“关键投票者”是另一个概念 |
| 知识精英统治 | epistocracy | |
| 判断聚合 | judgment aggregation | |
| 教义悖论 | doctrinal paradox | 法院的例子：逐项表决与对结论表决给出不同的判决 |
| 话语困境 | discursive dilemma | Pettit 对教义悖论的推广，不是它的别名 |
| 议程 | agenda | 判断聚合里指待判断的命题集合；第 10、19 章另有含义，各章说明 |
| 前提优先 / 结论优先 | premise-based / conclusion-based | |
| 判断集 / 判断组合 | judgment set / profile | 一个人对议程里各命题的回答 / 所有人的判断集 |
| 完备 / 一致 / 演绎封闭 | complete / consistent / deductively closed | 判断集的性质；这里的“一致”是逻辑上不矛盾，见第 8 节 |
| 聚合规则 | aggregation rule | |
| 逐命题多数 | proposition-wise majority | |
| 极小不一致子集 | minimal inconsistent subset | |
| 全域 / 匿名性 / 中立性 | universal domain / anonymity / neutrality | |
| 逐命题独立 | independence | 对规则的条件：一个命题的集体判断只取决于各人对它的判断。与陪审团定理的统计“独立性”是两回事，第 15 章说明一次 |
| 系统性 | systematicity | 逐命题独立加上各命题同等对待 |
| 集体理性 | collective rationality | 集体判断集完备且一致 |
| 一致同意原则 / 一致同意规则 | unanimity principle / unanimity rule | 前者是对规则的条件，后者是一条具体的规则 |
| 一维排列 | unidimensional alignment | |
| 偏好议程 | preference agenda | 把“甲排在乙之前”当作命题的议程 |
| 极小连通 / 路径连通 / 强连通 | minimally connected / path-connected / strongly connected | Dietrich 与 List 对议程的条件 |
| 借助……推出 | conditional entailment | |
| 获胜 | winning | 一组人对某个命题一致时足以决定集体判断 |
| 超多数 | supermajority | |
| 基于距离的规则 | distance-based rule | 距离用 Hamming 距离 |
| 信念合并 | belief merging | |
| 让理性集体化 | collectivise reason | Pettit |
| 有意向的主体 / 理性的统一 | intentional subject / rational unity | Pettit |
| 群体能动性 | group agency | List 与 Pettit |
| 概率意见的汇集 | probabilistic opinion pooling | |
| 从众 | conformity | |
| 信息级联 | information cascade | |
| 羊群行为 | herd behavior | Banerjee；第 16 章只提一次 |
| 私人信号 | private signal | 准确率记作 $q$ |
| 公共信念 | social belief（文献也称 public belief） | 只凭前面的人的行动得到的概率；第 16 章依据的 2024 年综述写 social belief |
| 采纳级联 / 拒绝级联 | up cascade / down cascade | |
| 无差异 | indifferent | 两个选择的期望相同。全书统一写“无差异”，不写“无差别” |
| 脆弱 | fragile | 级联容易被少量新信息打破；1992 年的论文用 brittle |
| 影响力 | influence | DeGroot 模型里一个人的初始意见在极限中的权重，向量记作 $s$ |
| 强连通（网络） / 非周期 | strongly connected / aperiodic | 图的性质；判断聚合里的“强连通”是对议程的条件 |
| 明智 | wise | Golub 与 Jackson：网络变大时大家趋于的值趋于真值 |
| 意见领袖 | opinion leader | 第三部分对有影响力的个人的说法，不写“领导者” |
| 有界信任 | bounded confidence | 信任界限（confidence level）记作 $\varepsilon$ |
| 分裂 | split | 意见停在几个不同的值上 |
| 群体智慧 | wisdom of crowds | |
| 几何平均 / 算术平均 | geometric / arithmetic mean | Lorenz 等人用前者衡量集体估计；误差分解（第 18 章）是后者 |
| 社会影响效应 / 范围缩小效应 / 信心效应 | social influence effect / range reduction effect / confidence effect | Lorenz 等人 |
| 去中心化网络 / 中心化网络 | decentralized / centralized network | Becker、Brackbill 与 Centola |
| 隐藏剖面 | hidden profile | |
| 共享信息 / 非共享信息 | shared / unshared information | |
| 信息抽样模型 | information sampling model | Stasser 与 Titus：一条信息被提到的概率随持有它的人数上升 |
| 偏好一致的评价 | preference-consistent evaluation | |
| 群体纠错因素 | group correction factor | Lightle 等人 |
| 群体极化 | group polarization | |
| 选择转移 / 冒险转移 / 谨慎转移 | choice shift / risky shift / cautious shift | |
| 社会比较 / 说服性论据 | social comparison / persuasive arguments | 群体极化的两种解释 |
| 去极化 | depolarization | |
| 意识形态放大 | ideological amplification | Schkade、Sunstein 与 Hastie |
| 群体思维 | groupthink | |
| 异见 | dissent | |
| 唱反调（者） | devil's advocate | |
| 少数派影响 | minority influence | |
| 事前验尸 | premortem | |
| 决策卫生 | decision hygiene | Kahneman、Sibony 与 Sunstein；“噪声”（noise）指同一问题上判断之间不该有的差异 |
| 真理获胜 | truth wins | 有可演示答案的任务上的群体决策图式 |
| 主持人 | chair | 主持会议的人，不写“领导者”。例外：合弄制章程的 Facilitator（第 22 章）；来源写 moderator 处写 moderator（第 17、21 章），写 facilitate 处写 facilitator（第 17 章） |
| 多样性预测定理 | diversity prediction theorem | 平均的平方误差等于个人平方误差的平均减去估计的方差；Lorenz 等人的名称，本书称误差分解 |
| 误差分解 | — | 本书对上一行恒等式的称呼（第 18 章的定理名） |
| 名义小组 / 静态组 | nominal group / staticized group | 先各自估计、讨论、再各自估计 / 只把各自的估计合并，不交流 |
| 预测市场 | prediction market | |
| 赢者全得 / 指数 / 点差合约 | winner-takes-all / index / spread contract | Wolfers 与 Zitzewitz 的三类合约 |
| 有效市场 | efficient markets | |
| 热门与冷门偏差 | favorite-longshot bias | |
| 决策市场 / 取消的交易 | decision markets / called-off trades | Hanson；futarchy 保留英文 |
| 国民福利 | national welfare | Hanson 的 futarchy 里由民选代表定义、事后测量的指标 |
| Brier 分数 | Brier score | 概率预测的平方误差 |
| 分层 | tracking | 预测竞赛里把成绩最好的人编在一起 |
| 超级预测者 | superforecaster | |
| 多样性胜过能力 | diversity trumps ability | Hong 与 Page 的定理的通称 |
| 地形 / 求解者 / 启发式 | landscape / problem solver / heuristic | Hong 与 Page 的模型 |
| 共同表现 | joint performance | 一组求解者接力搜索得到的平均值 |
| 最大多样性 | maximum diversity | Grim 等人 |

## 6 组织与社会（第 19 至 25 章）

| 中文 | English | 备注 |
|---|---|---|
| 注意力 | attention | |
| 有限理性 | bounded rationality | |
| 渐进调整 | incrementalism | |
| 相互调整 | mutual adjustment | Lindblom、Mintzberg 都用这个词 |
| 垃圾桶模型 | garbage can model | |
| 满意即止 | satisficing | |
| 期望水平 | aspiration level | |
| 准解决 | quasi-resolution of conflict | Cyert 与 March |
| 依次关注 | sequential attention | |
| 组织冗余 | organizational slack | |
| 有组织的无政府状态 | organized anarchy | |
| 决策机会 | choice opportunity | 垃圾桶模型 |
| 方案 | solution | 垃圾桶模型里现成的产品或做法；与第 10 章被表决的方案不是一回事 |
| 方案系数 | solution coefficient | 垃圾桶模型里方案只以这个系数出现 |
| 解决 / 忽略 / 逃离 | resolution / oversight / flight | 垃圾桶模型里做出决定的三种方式 |
| 负荷 | net energy load；正文说负荷轻重时写 load（light load、heavy load） | net energy load 是原文的度量：解决全部问题所需的精力与有效精力之差（第 19 章） |
| 访问结构 / 决策结构 | access structure / decision structure | |
| 精力分布 | energy distribution | |
| 问题活跃度 / 问题潜伏 | problem activity / problem latency | |
| 决策者活跃度 / 决策难度 | decision maker activity / decision difficulty | |
| 相等比较 | tie | 模拟里两个量恰好相等的比较；结果依赖怎样处理它 |
| 源流 | stream | 问题流、政策流、政治流 |
| 政策企业家 | policy entrepreneur | |
| 尖峰厚尾 | leptokurtic | |
| 峰度 / L 峰度 | kurtosis / L-kurtosis | |
| 不成比例的信息处理 | disproportionate information processing | |
| 制度摩擦 | institutional friction | |
| 多源流 | multiple streams | |
| 政策窗口 | policy window | |
| 间断均衡 | punctuated equilibrium | |
| 两类地方政府 | two kinds of subnational government | Jones 等人：美国各州和丹麦的地方政府（第 19 章） |
| 盯住（指标） | fix on | Jones 与 Baumgartner 所说的 indicator lock：注意力盯住少数指标（第 19 章）。不写“锁定”，与“固化”（lock-in）无关 |
| 合法性 | legitimacy | Weber 的 Legitimität；第 20 章区分描述意义（人们相信有约束力）与规范意义（应当服从） |
| 合法律性 | legality (Legalität) | 合乎成文规则；不写成“合法性” |
| 支配 / 服从 / 合法性信念 | domination (Herrschaft) / obedience (Gehorsam) / belief in legitimacy (Legitimitätsglaube) | Weber |
| 行政班子 / 理想类型 | administrative staff (Verwaltungsstab) / ideal types (Idealtypen) | Weber |
| 法理型 / 传统型 / 卡里斯马型支配 | legal / traditional / charismatic domination | Weber 的三种纯粹类型；Herrschaft 英文也译作 rule 或 authority，本书英文版写 domination |
| 经由程序的合法化 | Legitimation durch Verfahren | Luhmann；“基本的认可”（Grundkonsens）、“表达上的孤立”、“普遍化的系统信任” |
| 推翻（结果） | subversion | 第 20 章：在制度之外采取行动、不顾结果取得职位。与第 3 章“已决定的值被推翻”不同 |
| 赢家与输家的差距 | winner-loser gap | 对民主运作的满意程度（satisfaction with democracy）之差 |
| 剪刀效应 | scissors effect | Nadeau 等人 |
| 政党轮替 | alternation | |
| 断点回归 / 代理变量 / 倾向得分 | regression discontinuity / proxy / propensity score | 第 20 章各解释一次 |
| 程序正义 | procedural justice | 研究领域和干预的名称 |
| 程序公正 | perceived procedural fairness | 一个人对程序是否公正的判断 |
| 正确性理论 / 纯程序主义 / 认知工具主义 | correctness theory / pure proceduralism / epistemic instrumentalism | 《斯坦福哲学百科全书》“政治合法性”条目的分类 |
| 审议 | deliberation | 不写“协商”，除固定名称“协商民意测验” |
| 商谈 | discourse | Habermas；与“审议”分开 |
| 有效性主张 | validity claim | Habermas |
| 重叠共识 | overlapping consensus | Rawls；“完备学说”（comprehensive doctrine）；modus vivendi 保留拉丁文 |
| 共识民主 | consensus democracy | Lijphart：指权力分享，不是一致同意 |
| 共同掌权 / 分立权力 | joint-power / divided-power dimension | Lijphart 的两个维度 |
| 粗略共识 | rough consensus | IETF；RFC 2418 是程序（最佳当前实践），RFC 7282 是一位作者的信息类 RFC |
| 主流意见 / 最后征求意见 / 刷票 | dominant view / last call / vote stuffing | IETF 文档的用语 |
| 同意决策 | consent decision-making | sociocracy 的做法；这里的“同意”指不反对，比第 21 章比较框架里的“同意”窄。sociocracy 不译，不写“社会合弄制” |
| 圈 / 容忍范围 / 同意轮 / 反对轮 | circle（合弄制写 Circle） / range of tolerance / consent round / objection round | sociocracy；“圈”和“反对轮”在第 22 章也用于合弄制 |
| 接近单峰的程度 | proximity to single-peakedness | 记作 $S$；List 等人 |
| 实质层面的认同 / 元层面的认同 | agreement at a substantive level / at a meta-level | Dryzek 与 List |
| 争胜 / 对抗 | agonism / antagonism | Mouffe；“冲突的共识”（conflictual consensus） |
| 寡头铁律 | iron law of oligarchy | Michels；从案例论证出的倾向，不是定理。与第 9 章的“寡头规则”、第 13 章的“拜占庭寡头”无关 |
| 外部成本 / 决策成本 | external costs / decision-making costs | Buchanan 与 Tullock；规则在“宪法阶段”（constitutional stage）选定 |
| 同意（Buchanan 与 Tullock） | consent | 规则要求 $k$ 人同意才能做出集体决定时的同意，即赞成这项集体行动；接近一致同意时，每个人“垄断着”自己的同意（第 23 章） |
| 锁住 | locking in | Hirschman：让不满的顾客或成员难以退出，好让他们留下来发声（第 23 章）。与“固化”和第一部分的“锁定”都无关 |
| 否决者 | veto player | Tsebelis |
| 胜集 | winset | 所有须同意的成员都认为比现状好的方案的集合 |
| 吸收 | absorbed | 理想点落在其他否决者的凸包内，加入它不改变胜集 |
| 凸包 | convex hull | 第 23 章用橡皮筋解释一次 |
| 最小获胜内阁 | minimal winning cabinet | |
| 退出 / 发声 / 忠诚 | exit / voice / loyalty | Hirschman |
| 搭便车问题 | free rider problem | Olson |
| 分叉 / 可分叉性 | fork / forkability | Fogel |
| 共识（Fogel） | consensus | Fogel 所说的以共识为基础的民主里的共识：有人提出已经达成共识，没有人反对，就算达成；达不成时以投票作后备（第 23、24 章）。与 sociocracy 的同意决策一样以没有人反对为准 |
| 硬分叉 / 社交分叉 | hard fork / social fork | Zhou 等人的分类 |
| 右删失 | right-censored | 观察结束时事件还没有发生 |
| 委托 / 行政秘密 | delegation / administrative secrets | Michels |
| 对等生产 | peer production | |
| 正式结构 / 非正式结构 | formal / informal structure | Freeman；她说的“精英”总是一个小群体 |
| 集体主义组织 | collectivist organization | |
| 直接监督 / 工作过程标准化 / 产出标准化 / 技能标准化 | direct supervision / standardization of work processes / of outputs / of skills | Mintzberg 的协调机制，另一种是“相互调整” |
| 协调（组织意义） | coordination | 管理活动之间的依赖（Malone 与 Crowston，第 24 章）；Mintzberg 的五种协调机制（第 22 章）；Simon 的用法（第 19 章）。与第一部分的“协调问题”、第 24 章机器意义的协调都不同 |
| 构型 / 权变因素 | configuration / contingency factors | Mintzberg；五种构型的名称见第 22 章的表 |
| 卡内基学派 | Carnegie perspective | |
| 合弄制 | Holacracy | HolacracyOne 的章程；与 sociocracy（第 21 章）是两套规则 |
| 角色 / 目的 / 领域 / 职责 | Role / Purpose / Domains / Accountabilities | 合弄制 |
| 圈负责人 / 圈代表 / 秘书 / 批准者 / 锚圈 | Circle Lead / Circle Rep / Secretary / Ratifiers / Anchor Circle | 合弄制 |
| 张力 / 反对（合弄制） | Tension / Objection | 合弄制里的“反对”要满足四条标准，主持人可以检验，整合中有圈成员要求时必须检验 |
| 顾虑 | concern | 合弄制：反对轮上提出的意见，论证满足四条标准才算作反对，主持人可以检验（第 22 章）；sociocracy 的手册：有的团体在反对之外另设的一类表态，以及反对背后的顾虑（第 21 章）。两处原文都是 concern，统一写“顾虑” |
| 整合选举程序 | Integrative Election Process | 合弄制 |
| 自我管理工作团队 | self-managing work teams | |
| 目标置换 | goal displacement | |
| 无结构的暴政 | tyranny of structurelessness | |
| 多中心 | polycentric | |
| 公共资源 | common-pool resource | |
| 探索 / 利用 | exploration / exploitation | |
| 组织规范 | organizational code | March 的模型里组织对现实的一套信念；第 25 章简称“规范”，与第 20、21 章规范意义上的“规范”不同 |
| 社会化 / 人员更替 | socialization / turnover | March |
| 优势群体 | superior group | 知识多于组织规范的成员 |
| 短视 | myopia | Levinthal 与 March：忽视长远、忽视全局、忽视失败 |
| 成功陷阱 / 失败陷阱 | success trap / failure trap | |
| 多臂老虎机 | multi-armed bandit | |
| 环 / 轮图 / 完全图 | cycle / wheel / complete graph | Zollman 的三种网络；“轮”单用时是一轮 |
| 暂时的多样性 | transient diversity | Zollman：研究者暂时采用不同的做法、持有不同的信念；不是第 18 章区分的三种“多样性”之一 |
| 常规科学 / 范式 / 学科基质 / Kuhn 损失 | normal science / paradigm / disciplinary matrix / Kuhn-loss | |
| 架构决策记录 | architecture decision record (ADR) | 简称“决策记录” |
| 固化 | lock-in | 反复决定中先被采用的做法、或先得利的一方越来越难被替换（第 25 章）。第四部分不写“锁定”，动词也不用，那个词留给第一部分的协议 |
| 认知分工 | division of cognitive labor | |
| 共享且互斥的状态 | shared and exclusive state | 本书的用语：不止一方依赖它的同一个版本、不止一方想改它（不论最后由谁修改），并且存在两项各自合法的并发修改，按选定的合并办法合并后会违反不变量，或者根本没有合并办法的状态。互斥不是状态本身的性质，而是相对于一个不变量和一种合并办法而言。定义在第 24 章；第 25 章的对照表把它与 EPaxos 的相互干扰并列 |
| CRDT | conflict-free replicated data type | 无冲突复制数据类型；状态型（CvRDT）与操作型（CmRDT） |
| 合并 / 最小上界 / 并半格 / 单调半格 | merge / least upper bound / join semilattice / monotonic semilattice | |
| 最终一致 / 强最终一致 | eventual consistency / strong eventual consistency | |
| G-计数器 / PN-计数器 / OR-集合 | G-counter / PN-counter / observed-remove set | |
| 托管事务 | escrow transaction | 预留额度 |
| 单调 / 合流 | monotonic / confluent | CALM 定理的用语；原文的 consistent 在这里指合流 |
| 协调（机器意义） | coordination | CALM 与 Bailis 等人：为确认已收到全部相关消息而等待或交换消息。与第一部分的“协调问题”是两回事 |
| 不变量 / I-有效 / I-合流 | invariant / I-valid / I-confluent | Bailis 等人 |
| 设计原则 | design principles | Ostrom |
| 信息隐藏 | information hiding | Parnas |

## 7 AI（第 26 至 29 章）

| 中文 | English | 备注 |
|---|---|---|
| 语言模型 | language model | 不写“大模型” |
| 奖励模型 | reward model | |
| 偏好模型 | preference model | Bai 等人对奖励模型的叫法；本书写奖励模型，第 27 章第一次出现时注明 |
| 偏好学习 | preference learning | |
| 标注者 | annotator | |
| 隐藏语境 | hidden context | |
| 多元对齐 | pluralistic alignment | Sorensen 等人分三种：Overton 多元、可调多元、分布多元（Overton / steerable / distributional pluralism） |
| 比较判断律 | law of comparative judgment | Thurstone |
| 强度 | strength | Bradley-Terry 模型里一个选项的参数 |
| 成对多数一致 / 多数一致 / 赢家单调 | pairwise majority consistency / majority consistency / winner monotonicity | Ge 等人考察的公理 |
| 克隆独立 | independence of clones | 加入一个与已有选项几乎相同的选项，不改变结果 |
| 线性社会选择 | linear social choice | Ge 等人：效用是特征的线性函数时的聚合 |
| 可由比例表示 | proportion-representable | Siththaranjan 等人 |
| 分布型偏好学习 | distributional preference learning (DPL) | Siththaranjan 等人 |
| 宪法 AI | Constitutional AI | Bai 等人；开发者自己的报告 |
| 越狱 / 后门 / 投毒 | jailbreak / backdoor / poisoning | 投毒是对训练数据的攻击，与标注者谎报分开说 |
| 调解者 | mediator | |
| 福利函数 | welfare function | 第 28 章：把各人的认可分数合成一个数的函数（Bakker 等人）；与第 9 章把排序变成排序的“社会福利函数”不同，第一次出现时说明 |
| 候选组 | slate | Fish 等人：一组陈述，可以重复；与第 12 章的委员会相近 |
| 平衡合理代表性 | balanced justified representation (BJR) | Fish 等人 |
| 生成式社会选择 | generative social choice | |
| 判别查询 / 生成查询 | discriminative / generative query | Fish 等人对模型的两种提问 |
| 桥接 / 桥接系统 / 桥接算法 | bridging / bridging systems / bridging algorithms | Ovadya 与 Thorburn |
| 多元认可 | diverse approval | |
| 群体感知的共识 | group-aware consensus | Polis 的一个指标的名字 |
| 附注 | note | Community Notes 的一条附注 |
| 净有帮助下限 | Net Helpful Minimums | Community Notes 文档里的一条规则 |
| 数字代表 | digital representative | Jarrett 等人 |
| 增强民主 | augmented democracy | Gudiño 等人探讨的设想 |
| 人设 | persona | 提示里给模型设定的身份 |
| 收益模型 / 自动评分者 | payoff model / autorater | Jarrett 等人的两种度量 |
| 代理人 | delegate / agent | 代表个人行事的模型 |
| 多智能体系统 | multi-agent system | |
| 相关误差 | correlated errors | Kim 等人的度量是两个模型都错时选同一个错误答案的比例，不是相关系数；第 29 章分开说。第 29 章的标题和节名都用这个词，不写“相关的误差” |
| 自洽 | self-consistency | Wang 等人：同一个模型多次作答再取相对多数；方法名可保留英文 |
| 贪心解码 / 少样本提示 / 思维链提示 | greedy decoding / few-shot prompting / chain-of-thought prompting | |
| 辩论 | multiagent debate (Du 等人) / AI safety via debate (Irving 等人) | 两种不同的东西：前者是几个模型实例互相读回答再改，后者是由人裁判的训练方案；每次说明是哪一种 |
| 诱饵模型 / 对错独立 / 知道或猜测 / 分散的题 | lure model / independent correctness / know or guess / spread question | 第 29 章拟合同一组统计的几个构造模型，本书的叫法 |
| Dirichlet 复合多项分布 | Dirichlet-compound-multinomial | Choi 等人的辩论模型 |
| Dirichlet 模型 | Dirichlet model | 第 29 章拟合的构造模型之一：第 14 章的 Beta 模型推广到多个选项；与上一行不是一回事 |
| 工作者 / 参数服务器 | worker / parameter server | 分布式学习里的两种节点 |
| 拜占庭弹性 | Byzantine resilience | Blanchard 等人的 $(\theta, f)$-拜占庭弹性，原文记作 α |
| 过滤再修改 / 均值子序列削减 | filter-and-refine / Mean-Subsequence-Reduced (MSR) | Lee 等人 |
| 回声室 / 盲独裁 | echo chamber / Blind Dictatorial | |
| 智能体之间未对齐 | inter-agent misalignment | Cemri 等人的失败分类（MAST）里的一类 |
| 评分者间信度 / 扎根理论 | inter-rater reliability / grounded theory | |
| 自我对弈 | self-play | |
| 同质化 | homogenization | |
| 评审队列 / 积压 | review queue / backlog | 第 26 章的队列模型是本书的示意 |
| 先到先审 / 后到先审 | first come, first served / last come, first served | 不看质量的两种顺序 |
| 筛选 / 误拒 | screening (a filter) / false rejection | 按质量排序也算一种筛选 |
| 合并请求上限 | pull request limit | GitHub 2026 年的功能，按原文的叫法 |
| 编程智能体 / 智能体合并请求 | coding agent / agentic pull request | 第一次出现时说明“智能体”指能自己打开合并请求的工具 |
| 协调失败 | miscoordination | Hammond 等人的失败模式；与第 24 章机器意义的“协调”无关 |
| 冲突 | conflict | 第 26 章有两义：两个提案合在一起违反不变量或合不上，与第 24 章 Shapiro 等人的冲突同义；Hammond 等人的失败模式，混合动机的情形下不是帕累托最优的任何结果。第 26 章说明两者不是一回事 |
| 合谋 | collusion | 与第 10、13 章同义 |
| 风险因素 | risk factor | Hammond 等人 |
| 处理 / 风险比 | treatment / hazard ratio | 观察研究的用语，第一次出现时说明 |
| 前一半 / 后一半 | the first half / the second half | 第 24 章那个分成两半的说法：可以并存或合并的状态不必事先一致；共享且互斥的状态上竞争更多 |

## 8 一词多义

同一个词在不同部分指不同的东西。每章只按本章学科的含义使用，对应关系见 @sec-terms。第五部分多沿用前面各部分的含义，每次说明用的是哪一种；第五部分一列写它沿用哪一种、另有什么含义。术语页的同词表与本表一致；辩论的两种含义、福利函数与社会福利函数、候选与方案只在那张表里。

| 词 | 第一部分 | 第二部分 | 第三部分 | 第四部分 | 第五部分 |
|---|---|---|---|---|---|
| 共识 | 一个技术问题：一致性、有效性、终止性 | 不用 | 不用 | 第 21 章的几种含义；第 23、24 章转述 Fogel 时指没有人反对即算达成 | 沿用第一、四部分：调解者算的是第 21 章哪一种或都不是，Krum 不是第一部分的共识；Polis 的群体感知的共识（group-aware consensus）是各意见群体赞成概率之积（第 28 章） |
| 协调 | 协调问题：各方想要的结果相同，困难只在落到同一个选项上（序章、第 1 章） | 不用 | 不用 | 组织意义：管理活动之间的依赖，Mintzberg 的协调机制（第 22、24 章）；机器意义：为确认收到了全部相关消息而等待（第 24 章，CALM）。第 24 章分开说明一次 | 协调失败（miscoordination）：目标相同，行为对不上（第 26 章，Hammond 等人） |
| 同意 | 不用 | 一致同意（unanimity） | 一致同意（第 14、15 章） | 第 21 章比较框架里的同意；sociocracy 的同意指不反对（第 21 章）；Buchanan 与 Tullock 的同意是赞成一项集体行动（第 23 章）；Fogel 的共识以没有人反对为准（第 23、24 章） | 沿用第 21 章的同意决策（第 28 章的同意轮） |
| 一致 | agreement：正确进程决定同一个值 | 一致同意（unanimity） | 判断集逻辑一致（consistency）；陪审团的一致同意（unanimity，第 14 章）、一致同意原则（第 15 章）；意见相同不写“一致” | 一致同意；Dryzek 与 List 的 agreement 写“认同”；第 24 章的“事先一致”指各方采纳同一个决定，不要求人人赞成 | 沿用第 24 章的事先一致（第 26 章） |
| 有效性 | validity：对决定值的约束 | 不用 | 不用 | 只在第 21 章：Habermas 的有效性主张、规范的有效 | 沿用第一部分（第 29 章的对照） |
| 独立 | 故障相互独立 | 无关选项独立 | 判断的概率独立；第 15 章的逐命题独立是对聚合规则的条件，与无关选项独立同类；第 18 章预测竞赛的“独立”是实验条件的名称，指看不到别人的预测，书中说明 | 不用 | 沿用第三部分的四种（第 28、29 章）；克隆独立（independence of clones，第 27 章）是对规则的要求，与无关选项独立同类 |
| 多样性 | 不用 | 不用 | 估计之间的分散（第 16、18 章，误差分解的第二项）；启发式之间的差别（Hong 与 Page，第 18 章）；参与决策的人在视角上的不同（Landemore，第 14 章）。第 18 章分开说明一次 | 第 19 至 24 章不用（第 20 章的“民主多样性”是 V-Dem 项目名的译名）；第 25 章：Zollman 的“暂时的多样性”，指研究者暂时采用不同的做法 | 沿用第 25 章的暂时的多样性（第 28 章，本书的推断） |
| 领导者 | 协议里负责推进的进程（提议者） | 不用（议程设定者） | 不用（第 16 章的案例里有“意见领袖”） | 掌握职位的人 | 不用 |
| 议程 | 不用 | 表决的顺序 | 待判断的命题集 | 被关注的议题 | 沿用第二部分：起草陈述的模型决定哪些方案进入候选（第 28 章） |
| 公平 | 第 7 章：一个值被决定的概率不超过它的公平份额（fair share） | 第 11 章：讨价还价解是公平的协议；第 12 章：参与式预算的公平公理，抽签里 Flanigan 等人的最大公平（志愿者被选中的概率）；第 13 章：顺序公平（order fairness），与前几种都无关 | 公平的硬币（第 14、16 章）；第 17 章实验里人们为公平放弃金钱 | 第 19 章预算的“公平份额”；第 20 章人们对结果是否公平的看法；第 21 章公平的妥协 | 不用 |
| 认可 | 不用 | 第 12 章认可投票的认可只取 0 和 1 | 不用 | 第 20 章 Luhmann 的“基本的认可”（Grundkonsens）：国家的决定通常会被接受 | 认可是程度，可以是任意实数（第 28 章，自己对照了第 12 章） |
| 冲突 | EPaxos 冲突的命令：相互干扰、不可交换（第 6 章） | 不用 | 不用 | Shapiro 等人：并发的更新各自正确，合起来违反不变量（第 24 章） | 沿用第 24 章（两个提案合不上）；Hammond 等人的冲突是另一义（第 26 章，见第 7 节） |
| 状态 | 状态机的状态；Raft 服务器的三种状态 | 不用 | 要判断的事实（第 14 章的“给定状态的独立”） | 共享且互斥的状态（第 24 章） | 两种都用：第 26 章用第四部分的义，第 28 章讲独立时用第三部分的义 |
| 正确 | 正确的进程：不出故障的进程，不是意见正确的人（第 2、7 章） | 不用 | 判断正确：判断等于状态 | 不用 | 两种都用：正确的工作者（第 29 章 Krum）与回答正确（第 29 章相关误差） |
| 独裁 | 不用 | 阿罗定理的独裁者（第 9 章）；Melnyk 等人协议里每轮的“独裁者”是协议的角色（第 13 章） | 不用 | 不用 | Zhao 等人所说独裁的系统：由一个指定的智能体决定（第 29 章） |
| 模型 | 理论模型：写明的假设，结论只在其中成立 | 同左 | 同左 | 同左 | 另指语言模型；第 29 章的构造模型是前一种，两者同句时写全“语言模型” |

## 9 记号

一章之内一个字母只有一个意思。第一张表的字母全书保留：别的章不拿它们表示别的东西，文献里的字母与它冲突时，改文献的字母。

| 记号 | 含义 |
|---|---|
| $n$ | 进程、接受者或投票者的数目 |
| $f$ | 可以容忍的故障进程数 |
| $b$ | 提案编号（ballot）；Raft 的任期另记作“任期 $t$” |
| $v$ | 一个值 |
| $q_1$、$q_2$ | 两个阶段的法定人数的成员数；只有一种法定人数时写 $q$。例外：第 14 章的 $q_A$、$q_B$ 和第 16 章的 $q$ 是私人信号的准确率，那两章没有法定人数 |
| $m$ | 选项的数目 |
| $p$ | 一个人判断正确的概率 |
| $\varepsilon$ | 一个小的正数：第 1 章 ε-共同知识的时间差，第 5 章链质量定理的参数，第 6 章 Avalanche 的出错概率，第 7 章近似一致的容差，第 16 章有界信任的信任界限；全书写 `\varepsilon` |
| $\alpha$ | 对手的算力份额（第 5 章）；别的章不用 $\alpha$ |

第二张表的字母只在所列的一章里有固定的意思，别的章可以另作他用，例如第 11 章的效用 $u$、第 8 章的票 $s_i$。

| 记号 | 含义 |
|---|---|
| $z$ | 等待的区块数（第 5 章） |
| $u$ | Ben-Or 协议的估计值（第 6 章） |
| $s$ | Slush 的门槛（第 6 章；原文记作 α）；影响力向量（第 16 章） |
| $h$ | 地形的平滑步长（第 18 章）；两个提案冲突的概率（第 26 章） |
| $s$、$k$、$t$、$T$ | 筛选每个提案花去的评审工作量、提案数是一年前的倍数、周、轮到评审的那一周（第 26 章） |
| $a$、$c$、$g$ | 每周到达的提案数、每周能评审的提案数、值得合入的比例（第 26 章的队列） |
| $r_1$、$r_0$ | 筛选放过好提案和其他提案的比例（第 26 章） |
| $x_0$、$x_1$、$y$ | 一年前和现在要进入共享状态的提案比例、每周要进入共享状态的提案数（第 26 章） |
| $d$ | 垃圾桶程序里把机会和问题复制的份数（第 26 章） |
| $\rho(x,y)$ | 比较中 $x$ 胜过 $y$ 的概率（第 27 章；原文记作 $p_u$）；第 28 章的 $\rho_i$ 是评分者的截距 |
| $z$、$u(x,z)$、$\bar u$、$\hat u$ | 隐藏语境、效用、平均效用、学到的效用（第 27 章）；第 5 章的 $z$ 是等待的区块数 |
| $\pi$、$\lambda$ | Bradley-Terry 强度、正则化系数（第 27 章） |
| $\theta$、$K$、$\eta(x)$、$s$ | 奖励网络的参数（$\hat u_\theta$）、排序的回答数、效用偏离平均的部分、第一组标注者所占的比例（第 27 章） |
| $\theta$、$\Phi$ | 等弹性福利函数的参数和取值（第 28 章；Bakker 等人记作 α、W） |
| $\rho_i$、$\eta_j$、$x_i$、$y_j$、$\lambda_1$、$\lambda_2$ | 评分者截距、附注截距、两者的因子、两个罚项系数（第 28 章；Wojcik 等人记作 $i_u$、$i_n$、$f_u$、$f_n$、$\lambda_i$、$\lambda_f$） |
| $G$、$\tau$、$\ell$、$k$ | Fish 等人的平衡合理代表性里的群体、认可门槛和名次，候选组的陈述份数（第 28 章） |
| $\bar p$、$p_1$、$p_2$、$p_3$、$e$、$s$、$c$ | 平均正确率、各类题上的正确率、易题（或知道的题）所占的比例、两者都错时答案相同的比例、多数正确率的上限（第 29 章） |
| $\kappa_0$、$\kappa_1$、$\ell$、$a$ | Dirichlet 模型的参数、诱饵占错误部分的比例、诱饵模型的正确率（第 29 章） |
| $\rho$、$\tau$ | 第 14 章的两两相关系数（@eq-jt-rho），Kendall 相关系数（第 29 章） |
| $\theta$、$\eta(n, f)$、$\sigma$、$d$、$g$ | Krum 的角度（原文 α）、命题 1 的常数、离散程度、维数、真实梯度（第 29 章）；$n$、$f$ 仍是进程数和拜占庭进程数 |

第 27 至 29 章各有自己的 $\theta$、$\rho$、$\eta$：$\theta$ 是奖励网络的参数、等弹性函数的参数、Krum 的角度；$\rho$ 是胜率、评分者截距、第 14 章的相关系数；$\eta$ 是效用的偏离、附注截距、命题 1 的常数。连读这三章的读者会碰到，所以每章第一次出现时说明。

例外：第 1 章的 $s$（混合策略中去车站的概率）、$b$（反面的次数）、$p$（共同的 p-信念）只在该章使用。$k$ 不固定，各章自定，例如第 7 章的 $k$ 是实际出故障的进程数。

## 10 写作中新确定的译名

| English | 中文 | 首次确定于 |
|---|---|---|
| expected payoff | 期望收益 | 第 1 章 |
| instance | 实例 | 第 4 章：Multi-Paxos 里日志一个位置上的一次单值 Paxos；第 6 章 Mencius 也用 |
| threshold logical clock (TLC) | 门限逻辑时钟 | 第 6 章；“门限”与门限签名、门限硬币一致 |
| public key infrastructure (PKI) | 公钥基础设施 | 第 6 章 |
| command leader | 命令领导者 | 第 6 章：EPaxos 里每条命令一个，与第 4 章的领导者不同 |
