---
status: done
synopsis: "“共识”在不同的传统里指不同的东西：受影响者在理性商谈中都能同意的规范，不同学说出于各自理由支持的政治原则，权力分享的制度，所有异议都得到处理的决定，圈内没有人反对的提议。本章把它们分开，并比较谁需要同意、同意什么、什么算阻止、同意不成时怎样。"
brief:
  question:
    - "一个组织说“我们靠共识决策”时，可能指哪几种不同的东西？"
  ideas:
    - "Habermas 的共识是规范有效的标准；重叠共识里，各方出于不同的理由支持同一套原则（@sec-mg-overlapping）。"
    - "Lijphart 的共识民主指权力分享的制度，不要求在任何议题上一致同意（@sec-mg-power-sharing）。"
    - "RFC 7282 的粗略共识看有没有未被处理的问题，不数人头；同意决策看圈内有没有人反对（@sec-mg-consent）。"
    - "审议即使不带来一致同意，也可能让人们对争论的维度看法相同，使偏好接近单峰（@sec-mg-reconcile）。"
  evidence:
    - "**定理：** 人数为奇数、各人的严格排序在同一条轴上单峰时，多数关系没有循环（@thm-mj-black、@sec-mg-reconcile）。"
    - "**调查：** 9 次协商民意测验的 13 个议题上，审议后接近单峰的程度平均升高 0.101（@sec-mg-reconcile）。"
    - "**论证：** RFC 7282 的例子：100 人赞成，一个异议无人回应，仍不算粗略共识（@sec-mg-rough）。"
  open:
    - "**有争议：** Mouffe 认为不排除任何人的理性共识不可能，冲突应当转化为对手之间的争胜（@sec-mg-agonism）。"
    - "**边界：** 共识民主的两个维度能否复现有争议，同意决策的效果本章依据的文献没有检验（@sec-mg-limits）。"
sources:
  - "Habermas 1996"
  - "Finlayson, Rees 2023"
  - "Rawls 1993"
  - "Wenar 2025"
  - "Christiano, Bajaj 2024"
  - "Lijphart 2012"
  - "Lijphart 2010"
  - "Taagepera 2003"
  - "Coppedge 2018"
  - "Resnick 2014"
  - "Bradner 1998"
  - "Rau, Koch-Gonzalez 2018"
  - "Elster 1986"
  - "Dryzek, List 2003"
  - "Fishkin 2009"
  - "List, Luskin, Fishkin, McLean 2013"
  - "Mouffe 2000"
---
# 共识的几种含义：审议、权力分享与粗略共识 {#sec-meanings}

@sec-legitimacy 问输家为什么接受结果。组织常给的一种回答是：决定是靠“共识”做出的。本书到这里一直小心地使用“共识”这个词。在 @sec-part-coordination，它是一个有精确定义的技术问题：正确的进程不决定不同的值，被决定的值是某个进程的输入，每个正确的进程最终都做出决定（@def-im-consensus）。在日常和政治的用法里，它的含义宽泛得多，彼此也不同。一个开源基金会说它“靠共识决策”，一位政治哲学家说正义原则需要“重叠共识”，一位比较政治学者把一类民主制度称为“共识民主”。这三处说的不是同一件事。

本章逐一说明这些含义，每一种都用它自己传统的说法，并回答同样四个问题：谁需要同意，同意的是什么，什么算作阻止，同意不成时怎么办。这四个问题是本书的比较框架，不是各个传统自己的问法，没有回答的照实说明。其中一节讲两个传统之间的一个形式结果：审议（deliberation）即使不带来一致同意，也可能让偏好的形状变得适合投票。本章末尾的对照表把各种含义的答案并排放在一起，最后一行列出 @sec-part-coordination 的技术定义作为对照。

Moot（本书虚构的分布式键值数据库项目，见 @sec-prologue-case）的维护者也常说自己“靠共识”决定是否接受一个变更。他们说的是哪一种共识，决定了谁能拦住一个变更，拦住以后各方要回答什么。

## 审议共识 {#sec-mg-deliberative}

一项规范在什么条件下是有效的？Habermas 的回答以共识为条件。下面的转述依据《斯坦福哲学百科全书》（Stanford Encyclopedia of Philosophy）中 Finlayson 与 Rees 的条目“Jürgen Habermas”。

Habermas 说的商谈（discourse）不是泛指说话，只指明确为了达成出于理由的共识而说的话。参与者提出理由，目的是说服所有对话者接受一项有争议的有效性主张（validity claim）。商谈要遵守一组规则，这些规则让讨论免受强制、压制和不平等的影响，只留下“更好论证的非强制的力量”（unforced force of the better argument）[@finlayson2023habermas, 第 3.1 节]。

他最初把商谈伦理的原则写成：一项规范，只有所有人以实践商谈参与者的身份都赞同（或能够赞同）它，才能声称有效。条目说，这是一个从有效到共识的条件句：规范有效，就要有共识（或可能的共识）；共识的范围是“所有受影响的人”（all those affected）。后来他放宽了这条原则，让它适用于一切行动规范，不再只管道德规范 [@finlayson2023habermas, 第 3.3 节]：

> 一项行动规范，只有所有可能受它影响的人在参与理性商谈时都能够同意，才是有效的（Only those action norms are valid to which all possibly affected persons could agree as participants in rational discourse）[@habermas1996between; @finlayson2023habermas, 第 3.3 节]。

用到法律上，就是民主原则：只有在一个本身依法构成的商谈式立法过程中能得到全体公民赞同的法律，才能声称具有合法性 [@habermas1996between; @finlayson2023habermas, 第 4.3 节]。这里的合法性是规范意义上的，问的是法律是否值得服从，与 @sec-legitimacy 测量的接受不同；两种规范立场的对照见 @sec-lg-tension。条目接着说，民主商谈容纳伦理的、道德的和实用的理由，也容纳公平的妥协，所以这里的共识是“一件混乱而不完美的事”（a messy and imperfect affair）[@finlayson2023habermas, 第 4.3 节]。按条目对整个模型的概括，法律经过公众意见和议会辩论的加工，公民依据它所体现的理由接受它 [@finlayson2023habermas, 第 4.1 节]。

这是一个衡量标准，不是对某次实际讨论的描述。条目在讨论一种批评时指出，与一项规范的“所有受影响者”（all affected）进行一场实际的商谈是不可能的 [@finlayson2023habermas, 第 3.6 节]。按条目的转述，Habermas 认为实践本身预设了一些与事实不符的理想条件，可以拿它们衡量实际的做法：达不到这些条件的法律，是民主立法中的缺陷 [@finlayson2023habermas, 第 5.1 节]。商谈达不成共识时怎么办？早在 1973 年的《合法化危机》里，他讨论过晚期资本主义的合法化危机怎样化解。据条目，他设想最好的情形是依据体现可普遍化利益的规范、通过商谈来证成，做不到时就靠各种妥协 [@finlayson2023habermas, 第 1.4 节]。

按本章的四个问题：需要同意的是所有可能受影响的人，对法律而言是全体公民。同意的对象是规范；同意要出自更好的论证，而不是出自强制。任何一个受影响的人在理性商谈中不能同意，这项规范就不能声称有效。同意不成时，民主商谈本身容纳公平的妥协 [@finlayson2023habermas, 第 3.1、3.3、4.3 节]。Christiano 与 Bajaj 的条目介绍了一种可能的反对，出处是 Estlund：深刻的分歧在多元的社会里很可能一直存在，所以有人认为，民主原则对合法性的要求过于理想化 [@christiano2024democracy, 第 2.2.2 节]。

## 重叠共识 {#sec-mg-overlapping}

Rawls 问的是另一个问题。公民持有各不相同的宗教、哲学和道德学说，他称之为完备学说（comprehensive doctrine）。他们怎样能长期稳定地生活在同一套基本法律之下？下面依据 Wenar 在《斯坦福哲学百科全书》中的条目“John Rawls”，它的第 3 节讲《政治自由主义》（Political Liberalism）的论证 [@rawls1993political; @wenar2025rawls, 第 3 节]。

Rawls 希望民主社会里的多元是合理的多元：合理的天主教、对伊斯兰教的合理解释、合理的无神论等等并存。它们都不主张用强制的政治权力强求宗教上的统一。即便如此，也不能指望所有合理的公民都把其中某一种当作宪制的基础，所以没有哪一种完备学说能作为合法使用强制权力的依据 [@wenar2025rawls, 第 3.3 节]。Rawls 对合法性的回答是：政治权力要按一种政治的正义观念行使。这种观念解释社会的公共政治文化中隐含的基本理念，不从任何一种完备学说推出，也不是现有各种世界观之间的妥协 [@wenar2025rawls, 第 3.4 节]。这里的合法性同样是规范意义上的。

还剩稳定的问题。条目写道，合法性意味着法律可以执行，但 Rawls 还要解释公民为什么愿意遵守它。他的回答是重叠共识（overlapping consensus）：“在重叠共识中，公民都支持一套核心的法律，理由各不相同”（In an overlapping consensus, citizens all endorse a core set of laws for different reasons）[@wenar2025rawls, 第 3.5 节]。政治观念不依赖任何完备学说，所以可以作为一个“模块”（module）嵌进公民可能持有的许多世界观。Wenar 举的例子是第二次梵蒂冈大公会议关于宗教自由的宣言：天主教出于天主教内部的理由，支持宗教自由这项自由主义的权利。合理的伊斯兰教学说和合理的无神论学说也可以支持它，各自出于自己的理由 [@wenar2025rawls, 第 3.5 节]。

Rawls 把重叠共识与 modus vivendi 对照，后者是持相互冲突的世界观的公民之间单纯的势力均衡。势力会变，势力一变，modus vivendi 的稳定可能随之丧失。重叠共识中的公民从各自的立场出发全心支持政治观念，自己一方得势或失势都不改变。Rawls 说，这种稳定是“出于正确的理由”的稳定（stable for the right reasons）：每个人出于自己学说里的道德理由支持它，遵守它是自己的首选，不是迫于形势的次选 [@wenar2025rawls, 第 3.5 节]。

它不保证能达成。Wenar 写道，Rawls 并不断言每一个自由社会都能达成重叠共识，也不说它一旦建立就会永远持续。有的社会里公民共同之处太少；有的社会里不合理的学说可能扩散，直到压垮自由的制度 [@wenar2025rawls, 第 3.5 节]。Christiano 与 Bajaj 的条目还提出一种批评，引的是 Christiano 本人此前的工作。按 Rawls 的思路，提出法律的人只能诉诸别的合理的人也接受的考虑；条目认为，很难说这对他的强加，比按别人合理拒绝的理由立法对别人的强加更小。如果后者是问题，前者也是，那就只剩完全的共识一条路。所以，重叠共识本来是要让社会不必在根本原则上达成完全的共识，可是很难看出它怎样做到这一点 [@christiano2024democracy, 第 2.2.2 节]。

按四个问题，并与上一节对照：需要同意的是持合理学说的公民，不合理的学说不在其内；Habermas 的标准则包括所有可能受影响的人。同意的是政治性的正义观念。各方的理由可以不同：Wenar 的条目明确这样说 [@wenar2025rawls, 第 3.5 节]；Finlayson 与 Rees 的条目只说 Habermas 要求同意出自更好的论证，没有说各方必须出于同样的理由 [@finlayson2023habermas, 第 3.1 节]。条目没有讲一次决定中的阻止，重叠共识描述的是一种稳定的状态，不是一个表决程序。达不成时怎样，条目也没有讲，与之对照的是不那么稳定的 modus vivendi。

## 共识民主：权力分享 {#sec-mg-power-sharing}

在比较政治学里，共识民主（consensus democracy）指一类制度。Lijphart 的《民主的模式》（Patterns of Democracy）第一版出版于 1999 年，第二版出版于 2012 年 [@lijphart2012patterns]。Coppedge 概括了它的核心主张：稳定的民主国家沿两个维度各不相同，每个维度一端是多数制，一端是共识制。这个主张建立在对十个指标的主成分分析上，五个指标测一个维度，另外五个测另一个 [@coppedge2018rethinking, 第 3 页]。第一版比较的是 36 个稳定的民主国家，入选的条件之一是连续民主至少 19 年 [@lijphart2010democratic, 正文第 4–5 段]。每个国家的每个指标只有一个值，是 Lijphart 认为最典型的值，通常代表该国 1945 至 1996 年间（或成为足够民主的国家以来）的情况 [@coppedge2018rethinking, 第 6–7 页]。

Taagepera 转述，Lijphart 把两个维度称为“行政-政党”（executives-parties）维度，又称“共同掌权”（joint-power）维度，和“联邦-单一”（federal-unitary）维度，又称“分立权力”（divided-power）维度。Taagepera 还列出了第一版的十个指标 [@taagepera2003arend, 第 1–2、9 页]：

- **共同掌权：** 票席不成比例的程度；议会中的有效政党数；最小获胜内阁或一党内阁的比例；以内阁存续时间衡量的行政主导；利益集团的多元程度。
- **分立权力：** 联邦与分权的程度；宪法的刚性，从 1（普通的立法多数就能修改）到 4（需要很大的超多数）；司法审查；两院制；中央银行的独立性。

这里的“共识”不是对某项决定的同意。十个指标没有一个问某个议题上有多少人同意，它们问的是权力分给了多少政党、多少彼此独立的机构。离一致同意最近的是宪法刚性的高端，那也只是超多数（本书的推断）。

两类制度的表现有没有差别？Lijphart 在一篇两页的评论里概括过自己书中的结果。他说，自己在《民主的模式》中用 Dahl 的民主质量指数和妇女权利、社会经济平等、对民主的满意度等指标，表明多数制民主与共识民主有显著差别 [@lijphart2010democratic, 正文第 4 段]。他又说，共识民主中带来更高民主质量的最重要制度是比例代表制，尤其体现在政府中妇女的代表比例更高、选举的投票率更高 [@lijphart2010democratic, 正文第 8 段]。

批评分两类。一类针对概念和维度本身。Coppedge 转述 Bogaards 的批评：Lijphart 先后用过三个概念，经验性的协和民主（consociationalism）、规范性更强的共识民主、更中性的权力分享民主（power-sharing democracy）。三者对国家的归类互有出入，用来检验他关于该采用哪种制度的主张，基础不稳 [@coppedge2018rethinking, 第 5 页]。Taagepera 认为，共同掌权维度的指标高度相关，因为它们大多是逻辑上相互牵连的结果，不能直接靠制度设计改变。分立权力维度的指标是可以设计的输入，彼此相关很弱。去掉澳大利亚、加拿大、德国、瑞士、美国这五个分权的联邦国家，联邦制与其他几项的相关在其余 31 国几乎消失 [@taagepera2003arend, 第 1、12 页]。Coppedge 列举的几项复现用了别的国家或更新的数据，有的得不到两个维度，有的得到三个或四个 [@coppedge2018rethinking, 第 5 页]。他自己主要用 V-Dem 的数据复现，结论是只有用 Lijphart 自己的数据才能得到这两个维度；换成概念相近的指标，会出现三到四个维度，而且随样本改变 [@coppedge2018rethinking, 第 2 页]。这是一篇未经同行评审的工作论文。另一类针对表现。Coppedge 转述，Anderson 发现共识民主在宏观经济上的好处完全来自法团主义和中央银行的独立这两个成分，Giuliani 认为完全来自法团主义 [@coppedge2018rethinking, 第 5–6 页]。Coppedge 在一条注释中评价说，书末关于共识民主是“更友善、更温和”（kinder, gentler）的民主形式的主张，经验上很弱 [@coppedge2018rethinking, 第 3 页]。两边的说法本章并列，不作裁决。

按四个问题：没有哪些人需要同意某项决定。“同意”的位置上是一种制度安排，即权力由谁分享：多个政党共同掌权，彼此分立的机构分掌权力。没有个人的阻止，只有分立的机构和超多数的门槛，它们的代价是 @sec-vx-veto 的问题。它描述的是制度，没有规定一次决定失败时怎样。

## 粗略共识 {#sec-mg-rough}

互联网工程任务组（Internet Engineering Task Force，IETF）不投票。讲它怎样做决定，有两份文件要分开看。

规定工作组程序的是 RFC 2418《IETF 工作组的指导方针与程序》（IETF Working Group Guidelines and Procedures），它属于最佳当前实践（Best Current Practice，BCP 25）[@bradner1998ietf, 第 1 页]。它写道，工作组通过“粗略共识”（rough consensus）的过程做决定；IETF 的共识不要求所有参与者都同意，虽然那样当然更好。“总的来说，工作组的主流意见应当占上风”（In general, the dominant view of the working group shall prevail），但主流不按声音大小或坚持的程度判断，而按一种更一般的同意感判断。“共识可以通过举手、哼声或工作组同意的任何其他方式来确定”（Consensus can be determined by a show of hands, humming, or any other means on which the WG agrees）。同一段又写道：“工作组的 51% 不算‘粗略共识’，99% 比粗略要好”（Note that 51% of the working group does not qualify as "rough consensus" and 99% is better than rough）；是否达成粗略共识，由主持人（chair）判断 [@bradner1998ietf, 第 3.3 节]。

RFC 7282《论 IETF 中的共识与哼声》（On Consensus and Humming in the IETF）是另一类文件。它是 Resnick 一人署名的信息类（Informational）RFC，发布于 2014 年 6 月。文中说，它有意作为信息类文件提出，不提议改变任何 IETF 流程，因此不是 BCP，只是一组原则。文件状态一节说，它代表 IETF 社区的共识，经互联网工程指导组（IESG）批准发布 [@resnick2014consensus, 第 1 页]。它也写明，社区大致同意这些原则是对的，但“我们目前的许多做法与这些原则不符”（many of our current practices are not consistent with these principles）；这份文件主要是为了引发思考和讨论，不是规定做法 [@resnick2014consensus, 第 1 节]。所以下面讲的是 RFC 7282 主张的原则，不是对 IETF 实际做法的描述。

两份文件在一点上明显不同。RFC 7282 引了 51% 和 99% 那句话，却不同意用投票或百分比来“确定”共识：数人头也许能猜到粗略共识会落在哪里，但会让重要的少数意见淹没在噪声里 [@resnick2014consensus, 第 3 节]。它也请人举手或哼声，却写道“哼声不应当被当作投票”（Hums should not be used as votes）[@resnick2014consensus, 第 4 节]。

RFC 7282 的出发点是它引的 Clark 在 1992 年的一句话：“我们拒绝国王、总统和投票。我们相信粗略共识和能运行的代码。”（We reject: kings, presidents and voting. We believe in: rough consensus and running code.）它解释了为什么不要求完全共识：要求完全共识，会让一个只是不停地说“不！”的固执的人把整个过程完全停下 [@resnick2014consensus, 第 1 节]。它的几个节标题就是它的论点。

**没有异议比同意更重要**（Lack of disagreement is more important than agreement）。RFC 写道：“共识是每个人对所选方案都足够满意，以至于不再对它有具体的反对。”（Consensus is when everyone is sufficiently satisfied with the chosen solution, such that they no longer have specific objections to it.）所以主持人该问的不是“大家都同意 A 吗”，而是“有谁不能接受 A 吗”（Can anyone not live with choice A?），接着问反对的理由。它又说，只解决分歧还不够：“一个没有反对、却也没有支持基础、只遇到彻底冷漠的工程方案，算不上有任何有用的共识”（An engineering solution that has no objections, but also has no base of support and is met with complete apathy, is not a solution that has any useful sort of consensus）。共识需要做这项工作的人积极参与，并最终支持 [@resnick2014consensus, 第 2 节]。

**所有问题都得到处理、但不一定被采纳时，就达成了粗略共识**（Rough consensus is achieved when all issues are addressed, but not necessarily accommodated）。工作组可能承认一个反对说出了真实的缺点，却认为为它改方案不值得。这时主持人要用自己的技术判断确认这个问题确实被考虑过，才能宣布粗略共识；仍不满意的那个人就在“粗略”之中（in the rough，高尔夫球场边缘的长草区）。RFC 写道：“主持人不能只凭许多人说‘这个反对不成立’就做决定，那等于投票。”（What can't happen is that the chair bases their decision solely on hearing a large number of voices simply saying, "The objection isn't valid." That would simply be to take a vote.）主持人要向反对者说明理由。反对者可以申诉，“技术错误总是申诉的正当理由”（A technical error is always a valid basis for an appeal）[@resnick2014consensus, 第 3 节]。

**哼声应当是讨论的开始，不是结束**（Humming should be the start of a conversation, not the end）。RFC 解释说，IETF 不是会员组织，几乎无法确定谁该有一票。当面开会时请各方哼一声，一是给主持人一个讨论的起点，二是让主持人了解现场的情绪（take the temperature of the room）。少数人响亮的哼声和多数人含糊的哼声，可能说明人数多的那个方案有严重的问题 [@resnick2014consensus, 第 4 节]。

**一百人赞成、五人反对，可能不是粗略共识**（One hundred people for and five people against might not be rough consensus）。这一节的例子是：一个有 100 多名活跃参与者的大工作组普遍同意推进某个协议。有几位参与者提出，这个协议会造成网络拥塞，又没有遇到拥塞时退避的机制，这个反对在邮件列表上无人回应。即使在工作组的最后征求意见（last call）中有 100 人回复说文件可以推进，只要这个问题没有处理，就连粗略共识也没有。RFC 写道：“决定共识的是有没有未被处理的开放问题，而不是人数。”（It's the existence of the unaddressed open issue, not the number of people, which is determinative in judging consensus.）被有意驳回的问题可以留在粗略共识里，被忽略的问题不行 [@resnick2014consensus, 第 6 节]。第 7 节给出反方向的例子，@ex-mg-hundred 按步骤列出。

::: {.example .trace #ex-mg-hundred title="RFC 7282 第 7 节：五人赞成、一百人反对，仍可能是粗略共识"}
下表按 RFC 7282 第 7 节的叙述列出各步 [@resnick2014consensus, 第 7 节]，人数取自它的叙述和标题。“赞成”指支持现有的算法。

| 步 | 发生的事 | 赞成 : 反对 | 未处理的问题 | 主持人的判断 |
|---|---|---|---|---|
| 1 | 约六位专家写出协议，一位要换用自己的算法 | 5 : 1 | 换算法的理由 | 讨论中 |
| 2 | 其他人答：现有算法实现广泛、够好，换算法有风险 | 5 : 1 | 无，已回应 | 粗略共识；最后征求意见 |
| 3 | 反对者找来一百人发帖，多是他公司里从未参与的人 | 5 : 101 | 无新的问题 | 逐一询问有无新信息 |
| 4 | 没有人回答 | 5 : 101 | 无 | 粗略共识，“粗略到了极点” |

最后一步，主持人宣布的是“粗略到了极点”（rough in the extreme）的粗略共识。RFC 说，只有充分知情、能为所持立场给出理由的回应才真正“算数”（count）。这是一种病态的退化情形，正是粗略共识用来防范的“刷票”（vote stuffing）。它也承认，这大概是主持人最难做的判断；如果被申诉，申诉机构也很难理清 [@resnick2014consensus, 第 7 节]。
:::

这种做法依赖主持人的技术判断：主持人要了解这项工作的目的和架构，必要时咨询别的专家 [@resnick2014consensus, 第 3 节]。

按四个问题，两份文件的回答有同有异。需要同意的，两者说的都是工作组的参与者，不是登记的成员 [@bradner1998ietf, 第 3.3 节; @resnick2014consensus, 第 4 节]。RFC 2418 说：同意的是主流意见，51% 不够；什么算阻止，只说由主持人判断 [@bradner1998ietf, 第 3.3 节]；同意不成时，争议进入公开的审查和讨论，另有正式的申诉程序 [@bradner1998ietf, 第 3.4 节]。按 RFC 7282 的原则，同意的是每个技术问题都已得到处理，不一定被采纳，并且做这项工作的人积极支持。阻止只需要一个未被处理的问题，人数多少不起作用 [@resnick2014consensus, 第 2–3、6 节]。同意不成时，它主张继续讨论，或者放弃这个方案、另找一个；它认为讨论太过对立时干脆按多数决定，会让以后的争论更加两极化 [@resnick2014consensus, 第 4–5 节]。

## 同意决策 {#sec-mg-consent}

sociocracy 用同意决策（consent decision-making）做政策决定。下面依据 Rau 与 Koch-Gonzalez 的《多声部，一首歌》（Many Voices One Song）。这是一本写给实践者的操作手册，不是研究；它没有报告比较同意决策与其他决策方式效果的研究，本章因此不谈效果。

sociocracy 里的工作单位叫圈（circle），即一起工作、一起决定怎样工作的一组人 [@rau2018many, 第 15 页]。圈的政策由同意决定，日常运作的决定由有权限的人做出 [@rau2018many, 第 79 页]。本节的“同意”指不反对（consent），比本章框架里的“同意”窄。

手册的定义是：“没有人反对时，决定就做出了”（a decision is made when no one objects）。反对有特定的含义，它说的是：“如果我们批准这项提议，我就不能像以前那样为实现圈的目标做好我的工作”（if we approve this proposal, I won't be able to do my work towards accomplishing the circle's aim as well as before）[@rau2018many, 第 83 页]。这里的人指圈的成员 [@rau2018many, 第 31 页]。手册区分个人的偏好和容忍范围（range of tolerance）。容忍范围包括一个人不一定喜欢、但能够照着去做的一切；反对是落在容忍范围之外、妨碍实现目标的东西 [@rau2018many, 第 84 页]。

手册拿它与一致同意和“共识”比较，说法有两处。一处把共识与一致同意并列，认为一致同意给了能为全组阻止决定的个人太多权力，是“少数人的暴政”（a tyranny of the minority）[@rau2018many, 第 82 页]。专门比较的一节引一位同事的话，“对共识本身就没有共识”（There is no consensus around consensus）。手册接着说，共识没有明确的定义，可以照同意决策的方式实行，也可以不这样，所以比较一致同意与同意决策更清楚。同意决策也可以看作一种有组织、有结构的共识。一致同意问“你赞成吗”（do you agree?），同意决策问“你反对吗”（do you object?）[@rau2018many, 第 87 页]。手册写道：“在同意决策下，个人的权力没有一致同意时那么大，多数也没有压过少数的权力”（With consent, individuals will not have as much power as they have in decisions requiring unanimity. On the other hand, with consent, a majority will not have power over a minority.）[@rau2018many, 第 84 页]。作者认为结果是二元的，要么同意，要么反对，也不许弃权；他们也提到，有的团体用加权的表态，或在反对之外另设“顾虑”（concerns）[@rau2018many, 第 88 页]。

谁来判断一项反对是否成立？手册的回答是没有人：“如果需要一个裁判，就不可能有对等。……默认情况下，每一项反对一经提出就成立”（If there is a judge needed, there cannot be equivalence. … By default, every objection is valid as soon as it is expressed.）[@rau2018many, 第 89 页]。对等（equivalence）是手册的基本原则，意思是没有人被忽视 [@rau2018many, 第 3 页]。接下来由整个圈探讨这项提议是否妨碍圈的目标；举证的责任不在反对者一个人，而在包括他在内的整个圈 [@rau2018many, 第 89、123 页]。

正式的程序是同意轮（consent round）：先依次提澄清性的问题，再依次简短地表达反应，然后逐一问每位成员同意还是反对。手册建议问“你有任何反对吗？”（Do you have any objection?），一些团体干脆把这一轮叫作“反对轮”（objection round）；每个人都表了态，这一轮才结束 [@rau2018many, 第 109–116 页]。有反对时，圈先弄清反对背后的顾虑，再寻找修改提议的办法，修改后再做一次同意轮。手册给出三种常用的修改：改动内容，缩短政策的期限，测量这项顾虑 [@rau2018many, 第 122–129 页]。一项有理由的反对不能被忽略，这是唯一不能做的事；只要经过同意，圈甚至可以决定改用投票 [@rau2018many, 第 8 页]。

同意不成时怎样？按定义，没有人反对才做出决定，所以一项新提议得不到同意，就没有决定（本书的推断）。手册说，连放弃一项提议也要经同意决定 [@rau2018many, 第 129 页]。成员事后撤回同意时，它列出的一种做法是原有的政策在圈另作决定之前继续有效。它也列出三个前提：大家愿意一直讨论到反对得到解决；圈有共同的目标，否则无法判断什么算妨碍目标；团体能决定自己的成员。成员必须确定，因为同意指的是“圈里的每一个人，而不是在场的人”（everyone in the circle, not the people present in the room）[@rau2018many, 第 90 页]。目标没有定下来时，手册预期会陷入僵局。它的例子是一群打算在多伦多建合作居住社区（cohousing）的人：没有定下要城里还是乡下，找地的圈对每一块地都会有人反对。手册认为，长远看，早一点分开、各自目标清楚更好 [@rau2018many, 第 21 页]。这相当于 @sec-vx-exit 所说的退出（本书的推断）。

::: {.case title="一个不兼容的变更，两种决定方式"}
下面的情形是为说明而构造的。设 Moot 的维护者按客户端分工，各管一种语言的客户端。Moot 的下一个大版本打算删掉已经废弃多年的第一版客户端接口。负责 Java 客户端的维护者反对，理由是一些大用户还在用第一版接口，删掉它会让他们无法升级。

**按 RFC 7282 的粗略共识决定。** 设由一位维护者担任主持人。这项反对是一个技术问题，必须得到处理，但不必被采纳。其他人可以回答：迁移指南已经写好，下一个版本先保留兼容开关。反对者仍不满意时，主持人判断这个问题是否确实被考虑和权衡过；认为是，就宣布粗略共识，向反对者说明理由，反对者可以申诉。反过来，如果一位偶尔路过的贡献者指出删除会让备份工具失效，而没有人回应，那么所有维护者都赞成也不算粗略共识。按 RFC 2418 的字面，主流意见占上风，也可以举手确定共识，主持人这时宣布粗略共识并不违反它（本书的推断）。

**按同意决策决定。** 设 Moot 有一个负责发布的圈，五位成员，目标是“发布用户能安全升级的版本”。同意轮上，Java 客户端的维护者反对，理由是这样做他无法让客户端安全地跨过这次升级，这直接关系到圈的目标。没有人能裁定这项反对不成立，圈要把它整合进提议。可以缩短期限：下一个版本只把第一版接口放到默认关闭的开关后面，再过一个版本重新决定。也可以测量这项顾虑：统计用户报告的升级失败，超过事先定好的数目就恢复接口。修改后的提议再做一次同意轮，反对者不再反对，决定才做出。找不到这样的修改，就没有决定，第一版接口照旧保留。

两种方式的差别落在两点上。能拦住变更的人：按 RFC 7282，是提出了实质问题、问题又没有得到处理的任何参与者，由主持人判断。按同意决策，是圈内的任何一位成员，他的反对一提出就成立。必须回答的东西：前者要求问题被认真考虑，可以带着理由驳回；后者要求修改提议，直到反对者不再反对。
:::

## 审议与聚合的和解 {#sec-mg-reconcile}

@sec-mg-deliberative 和 @sec-mg-overlapping 的共识出自审议民主的传统。@sec-part-preference 讲的是另一种传统：把各人给定的偏好聚合成集体的选择（@sec-arrow）。Dryzek 与 List 写道，两者通常被认为势不两立（at loggerheads）[@dryzek2003social, 摘要]。Elster 的论文《市场与论坛》（The Market and the Forum）[@elster1986market] 描述过一种思路，List 等人引了这段话（Elster 原文第 112 页）[@list2013deliberation, 第 6–7 页]：

> 政治制度不应当聚合或过滤偏好，而应当以通过公开的辩论和交锋改变偏好为目的来设立。……[那样]就不需要任何聚合机制，因为理性的讨论会趋向于产生一致的偏好（Rather than aggregating or filtering preferences, the political system should be set up with a view to changing them by public debate and confrontation. … There would [then] not be any need for an aggregation mechanism, since a rational discussion would tend to produce unanimous preferences）。

Dryzek 与 List 回应说，指望理性的讨论总能产生一致同意未免过于乐观；讨论改变了偏好之后，仍可能需要聚合相互冲突的偏好。他们提到，Miller 已经主张审议会产生单峰的偏好组合，并认为这个论证方向对，但需要进一步阐明 [@dryzek2003social, 第 2.3 节]。讨论实际上怎样改变群体的判断，实验的记录见 @sec-discussion。

Dryzek 与 List 论证两个传统可以和解，论证分三部分。逻辑部分是社会选择理论“如果……那么”形式的可能性结果。规范部分论证，满足前提所需的约束符合审议民主的核心。经验假设部分试图说明，审议有助于前提成立是说得通的；系统的检验，他们说明超出了文章的范围 [@dryzek2003social, 第 1 节]。他们逐一检视两个不可能性定理的条件。放宽 Gibbard-Satterthwaite 定理的防策略性（@sec-mn-gs），假设审议促使人如实表达。放宽全域，假设审议使偏好有结构。放宽无关选项独立，假设审议使人们对哪些选项相关看法相同。最后一条路是引入人际比较的信息（@sec-ar-cardinal），它与阿罗的条件都相容 [@dryzek2003social, 第 3 节]。本节只讲全域这一条。

Dryzek 与 List 指出，一致同意是避开阿罗问题的充分条件，但不是必要条件，单峰也是充分条件 [@dryzek2003social, 第 3.3 节]。本书已经证明过：人数为奇数、各人的严格排序都在同一条轴上单峰时，多数关系没有循环，两两多数也满足阿罗其余的条件（@thm-mj-black、@sec-ar-domain）。

他们由此区分两种认同（agreement）。实质层面的认同指偏好相同，极端情形是一致同意。元层面的认同（agreement at a meta-level）指人们对怎样排列选项仍有分歧，却同意用哪一个共同的维度来理解这些选项。元层面的认同可能带来单峰：如果各人的偏好都按所需的方式沿这个维度排开，组合就是单峰的 [@dryzek2003social, 第 3.3 节]。他们的假设 2 是：一段时间的群体审议之后，偏好组合会满足（或接近）单峰。设想的机制是：审议让人们用某种可普遍化的利益重新看待问题。如果这种利益对应一个维度，信息和论证又消除了选项在这个维度上怎样排列的事实分歧，人们就会在这个维度上形成单峰的偏好。这只需要元层面的认同，不需要实质层面的认同 [@dryzek2003social, 第 3.3.1 节]。

怀疑者会说，诉诸可普遍化的利益只是为私利找的借口（rationalization）。他们回答，即使只是借口，也能把辩论推到一个能在公开场合维持的维度上。他们的例子是农业补贴。三个选项：x 补贴所有农场，y 只补贴家庭农场，z 不补贴。按物质上的自利，农业企业的排序是 x、z、y，因为只补贴家庭农场会损害它的竞争地位；家庭农场主的排序是 y、x、z；纳税人的排序是 z、y、x。“如果三个群体都不单独占多数，但任意两个合起来占多数，x、y、z 之间就有一个循环”（If none of the three groups controls a majority but each pair of them does, then there is a cycle across x, y and z）。如果审议迫使人为立场找出这样的说法，农业企业的排序就站不住，“循环就被打破”（the cycle is broken）。Elster 说审议伴随着“伪善的教化力量”（civilizing force of hypocrisy），他们推测，这种教化就包括在公开认定的维度上“找到自己的峰”（finding one's peak）。他们也承认这个论证有一个苛刻的前提：只有审议让人们找到同一个共同维度，论证才适用，而议题的复杂可能排除这一点。他们引 Mueller 的话说，难以置信的是议题空间只有一维这个假设 [@dryzek2003social, 第 3.3.1 节]。

下面用农业补贴的例子做一个构造的演示。三个群体的排序是 Dryzek 与 List 的 [@dryzek2003social, 第 3.3.1 节]，每组 3 人是本书设定的，这样没有哪个群体单独占多数，任意两个合起来占多数。记 A、B、C 为他们的 x、y、z，即补贴所有农场、只补贴家庭农场、不补贴。农业企业排 A > C > B，家庭农场主排 B > A > C，纳税人排 C > B > A。两两比较，B 以 6:3 胜 A，A 以 6:3 胜 C，C 以 6:3 胜 B，多数关系成环。把选项按补贴的范围排成轴 A–B–C（本书的设定），只有农业企业的排序有谷：它把居中的 B 排在最后。

本书把找到自己的峰简化为一条规则。约定一条轴之后，每个人保留自己的第一选择，从它出发沿轴向两边走，每一步取原来排得更高的相邻选项。得到的排序在这条轴上单峰，已经单峰的排序不变。这条规则是本书的构造，Dryzek 与 List 没有规定排序怎样改变。List 等人描述的是三步：先关注一个共同的维度，再把选项在它上面排成同样的左右顺序，最后每个人选定最喜欢的选项，离它越远越不喜欢 [@list2013deliberation, 第 7–8 页]。那里的第一选择是权衡理由之后才确定的，不一定是原来的那个（本书的解读）。按本书的规则，农业企业的排序变为 A > B > C，其余两组不变。这时 B 以 6:3 胜 A，也以 6:3 胜 C，是孔多塞赢家，正是中位峰值。

```{figure}
//| figure: mg-reconcile
//| label: fig-mg-reconcile
//| fig-cap: "Dryzek 与 List 的农业补贴排序，每组人数为本书所设（为教学构造的数据）。每行是一种排序，一个点是一位投票者；实线框和虚线框是移出和移入的排序，品红的“谷”标出在约定的轴上不单峰的排序。三角形是两两多数，箭头从胜者指向败者，循环画成品红，孔多塞赢家加朱红框。按钮可以移动一位投票者、换约定的轴、让每个人按本书的简化规则找到自己的峰，或重置。"
```

@fig-mg-reconcile 从这组排序开始。保持“移出”为 A > C > B、“移入”为 A > B > C，按一次“移动一位投票者”，C 对 B 变成 5:4，循环仍在；再按一次，B 以 5:4 胜 C，循环消失，B 成为孔多塞赢家。一个人不够，因为每一对都是 6:3，一个人改变排序，每一对至多有一票换边（@exr-mg-moves）。

约定哪一条轴并不中立。换一条轴，谷就落到另一组人身上：在轴 A–C–B 上是家庭农场主，在轴 B–A–C 上是纳税人。再找峰，在轴 A–C–B 上 C 胜出，在轴 B–A–C 上 A 胜出。在这组对称的排序上，三种峰各有 3 人，中位峰值就是轴上居中的那个选项，约定哪条轴就决定了谁赢（本书的计算，@exr-mg-axis）。Dryzek 与 List 的论证是，公开的说理会把讨论推向一个能在公开场合维持的维度，农业企业的排序在那里站不住。在这组排序上，这相当于约定 B 居中的轴 A–B–C（本书的推断）。

离单峰有多近，可以用一个数衡量。List、Luskin、Fishkin 与 McLean 把它定义为：在某一条轴上单峰的最大投票者子集占全体的比例，记作 $S$ [@list2013deliberation, 第 5 页]。$S = 1$ 就是完全单峰。排序没有并列时，$S$ 有一个大于 0 的下界，它随选项数减小，三个选项时是 2/3，四个时是 1/3 [@list2013deliberation, 第 6 页]。三个选项时的原因是，每种严格排序恰好在三条轴中的一条上有谷，所以总有一条轴上至少三分之二的人单峰（本书的计算）。农业补贴的组合正好落在这个下界上，三条轴上都是 6/9；移动一人后是 7/9，两人后是 8/9，所有人找到峰之后是 9/9。

这个假设有经验检验。Dryzek 与 List 写到“Fishkin 的协商民意测验”（Fishkin's deliberative polls），并报告在得克萨斯州能源政策的几次测验上，审议大大提高了单峰的程度，支持假设 2 [@dryzek2003social, 第 3.3.3 节]。更完整的检验由 List、Luskin、Fishkin 与 McLean 发表。List 既是假设的提出者之一，也是检验的作者之一，作者中还有 Fishkin；List 等人把 Fishkin 的《当人民说话时》（When the People Speak）列为协商民意测验的概述之一 [@fishkin2009when; @list2013deliberation, 第 2 页]。协商民意测验访谈一个随机样本，请其成员聚到一处讨论一个周末，再回答与开始时相同的问题。主持人尽量少而中立地干预，不把人引向或引离某个选项，也不引向或引离共识；一些测验还有对照组 [@list2013deliberation, 第 10–11 页]。所以这主要是对同一批人在审议前后的比较。

数据来自 9 次协商民意测验的 13 个议题，六次是得克萨斯州电力公司委托的地区性测验，其余在澳大利亚、英国和纽黑文 [@list2013deliberation, 第 11–12 页]。作者按审议前公众的关注度把议题分成低、中、高三组 [@list2013deliberation, 第 12–13 页]。@tbl-mg-dp 是审议前后 $S$ 的平均变化，各组的议题数按这一分组从原文的表 1 数出 [@list2013deliberation, 第 15–16、30 页]。

::: {.table #tbl-mg-dp title="审议前后接近单峰的程度的平均变化（List 等人的协商民意测验数据）"}
| 审议前的关注度 | 议题数 | $S$ 的平均变化 | $S'$ 的平均变化 |
|---|---|---|---|
| 低 | 7 | 0.141 | 0.212 |
| 中 | 3 | 0.116 | 0.149 |
| 高 | 3 | −0.006 | −0.014 |
| 全部 | 13 | 0.101 | |
:::

这些数字要带着限定读。$S$ 没有已知的抽样分布，标准误只是粗略的估计 [@list2013deliberation, 第 14 页]。如果按正态分布检验，13 个议题中 9 个的升高在通常的标准下显著 [@list2013deliberation, 第 15 页]。三个高关注度的议题恰好都只有三个选项，$S$ 的下界最高，作者指出这个模式可能只是选项数造成的。$S'$ 是他们为此做的粗略调整，即 $S$ 超出下界的部分占它能超出部分的比例；调整之后，关注度的模式仍在 [@list2013deliberation, 第 15–16 页]。在低中和高两组里，升幅最大的各是选项有比较自然的左右顺序的那个议题，即纽黑文的税收分享和机场。作者也说，至少在关注度低或中等的议题上，自然的顺序不是大幅升高的必要条件 [@list2013deliberation, 第 16 页]。审议后知识较多的一半参与者，$S$ 平均升高 0.147，较少的一半只升高 0.052 [@list2013deliberation, 第 19 页]。

孔多塞赢家在 13 个议题中的 8 个上改变了 [@list2013deliberation, 第 14 页]。实质层面的认同用指数 $A$ 衡量，即各选项作为第一选择的比例的平方和，所有人的第一选择相同时 $A = 1$ [@list2013deliberation, 第 16 页]。$A$ 只在 4 个议题上升高，平均变化是 −0.046，它的变化与 $S$ 的变化只有不大的负相关，相关系数是 −0.308。作者写道，至少在这些议题上，接近单峰的程度升高往往伴随着实质层面的认同下降。他们的话是：“审议的人越是变得意见不一，就越是对他们在争什么看法相同”（the more those deliberating come to disagree, the more they come to agree about what they are disagreeing about）[@list2013deliberation, 第 17 页]。协商民意测验的哪一部分起了作用，是思考还是学习，是小组讨论还是与专家的全体会议，他们说要留待以后的研究 [@list2013deliberation, 第 22 页]。

## 反对以共识为目标 {#sec-mg-agonism}

前面讲的审议共识和重叠共识都把某种共识当作标准。Mouffe 反对这一点。下面依据她的工作论文《审议民主还是争胜的多元主义》（Deliberative Democracy or Agonistic Pluralism），由维也纳高等研究院（IHS）在 2000 年 12 月刊出 [@mouffe2000deliberative, 封面]。这是一篇理论论证，没有经验检验。

她的主要论点是，民主理论需要承认“对抗不可消除，完全包容的理性共识不可能达成”（the ineradicability of antagonism and the impossibility of achieving a fully inclusive rational consensus）[@mouffe2000deliberative, 摘要]。她批评的对象明确是 Rawls 和 Habermas 的两种审议民主。在她看来，两者都在“单纯的同意”和“理性共识”之间划出严格的界线（a strong separation … between "mere agreement" and "rational consensus"），都想把对自由民主的拥护建立在一种排除争议可能的理性同意之上 [@mouffe2000deliberative, 第 4、8 页]。她认为程序总是包含实质性的伦理承诺，不存在纯粹中立的程序 [@mouffe2000deliberative, 第 12 页]。

所以她质疑的是 @sec-mg-deliberative 和 @sec-mg-overlapping 共有的一个前提：存在一种不排除任何人的理性共识，可以作为合法性的标准或稳定的基础。她写道，民主政治的核心问题“不是怎样达成没有排斥的共识”（is not how to arrive at a consensus without exclusion），因为那意味着消除政治本身 [@mouffe2000deliberative, 第 15 页]。

她的替代方案是把敌人变成对手。对手是这样的人：“我们反对他的观点，却不质疑他捍卫这些观点的权利”（somebody whose ideas we combat but whose right to defend those ideas we do not put into question）。对手之间有共同的基础，都拥护自由民主的伦理政治原则，即自由与平等。分歧在于这些原则的含义和实施，这种分歧不能通过审议和理性讨论解决 [@mouffe2000deliberative, 第 15 页]。她区分对抗（antagonism，敌人之间的斗争）和争胜（agonism，对手之间的斗争），民主政治的目标是把前者转化为后者。妥协当然可能，但应当被看作持续对抗中的暂时休战。她也承认多元民主需要一定的共识，即对伦理政治原则的拥护；但这些原则只能通过许多相互冲突的解释存在，所以这种共识注定是“冲突的共识”（conflictual consensus）[@mouffe2000deliberative, 第 16 页]。

她还提出关于后果的主张：过分强调共识会导致冷漠和疏离，集体的激情可能凝聚在民主程序无法处理的问题上 [@mouffe2000deliberative, 第 16–17 页]。她把各种原教旨主义的增长看作民主赤字的直接后果，并说明这是她的看法 [@mouffe2000deliberative, 第 11 页]。文中没有给出检验这些判断的数据。她把论点推到最尖锐处：每一种共识都是暂时霸权的暂时结果，“总是带有某种形式的排斥”（always entails some form of exclusion）。结束一场审议，也总是出自一个排除了其他可能性的决定 [@mouffe2000deliberative, 第 17 页]。

按四个问题：需要同意的是对手，即拥护自由与平等原则的人，她不要求他们同意某项决定。对手之间共同拥护的只有这两条原则，原则的解释始终有争议。什么算阻止，在她的框架里没有对应，因为她不以共识为目标。同意不成是常态，妥协只是暂时的休战，冲突以对手之间争胜的形式继续。本章对这场争论不作裁决。

## 几种含义的对照 {#sec-mg-table}

@tbl-mg-meanings 把前面各节的答案并排放在一起，每一行的依据写在第一栏的括号里，没有回答的写“没有对应”。粗略共识一行按 RFC 7282 的原则，RFC 2418 的程序见 @sec-mg-rough。最后一行是 @sec-part-coordination 的技术定义，只作对照：按 @tbl-rv-terms 的分级，它与前六行没有对应。那里的“同意”是正确进程决定的值相同，进程没有偏好，也不给出理由。故障进程不计入，不是因为它们被说服或被排除，而是因为定理只对正确的进程作保证。

::: {.table #tbl-mg-meanings title="共识的几种含义：谁需要同意，同意什么，什么算阻止，同意不成时怎样"}
| 含义（依据） | 谁需要同意 | 同意什么 | 什么算阻止 | 同意不成时 |
|---|---|---|---|---|
| 审议共识，Habermas（@sec-mg-deliberative） | 所有可能受影响的人；对法律而言是全体公民 | 规范；同意须出自论证 | 任何一个受影响的人在理性商谈中不能同意，规范就不能声称有效（衡量标准，不是表决） | 民主商谈容纳公平的妥协 |
| 重叠共识，Rawls（@sec-mg-overlapping） | 持合理完备学说的公民；不合理的学说不在其内 | 政治性的正义观念，各方理由不同 | 没有对应：它描述一种稳定的状态，不是表决程序 | 条目没有讲；不保证能达成，对照的是靠势力均衡的 modus vivendi |
| 共识民主，Lijphart（@sec-mg-power-sharing） | 没有对应：不问某项决定有多少人同意 | 制度安排：多个政党共同掌权，彼此分立的机构分掌权力 | 没有个人的阻止；有分立的机构和超多数的门槛（代价见 @sec-vx-veto） | 没有对应：它描述制度，不规定一次决定失败时怎样 |
| 粗略共识，RFC 7282（@sec-mg-rough、@ex-mg-hundred） | 工作组的参与者，不是登记的成员 | 每个技术问题都已处理，不一定被采纳；做这项工作的人积极支持 | 一个未被处理的问题，由主持人判断，不看人数 | 继续讨论，或放弃方案另找一个；可以申诉；RFC 7282 主张不退回多数表决 |
| 同意决策，sociocracy（@sec-mg-consent） | 圈里的全体成员，不是在场的人 | 提议在每个成员的容忍范围内，不妨碍圈的目标 | 任何一位成员的反对，一提出就成立，没有裁判 | 没有决定；通常把反对整合进提议，放弃提议也要经同意；目标不同时可能分开（@sec-vx-exit） |
| 冲突的共识，Mouffe（@sec-mg-agonism） | 对手，即拥护自由与平等原则的人；不要求同意某项决定 | 只有自由与平等两条原则，解释始终有争议 | 没有对应 | 常态；妥协是持续对抗中的暂时休战 |
| @sec-part-coordination 的共识（@def-im-consensus），作对照，与上面各行没有对应 | 正确的进程；故障进程（至多 $f$ 个）不计入 | 一个值，它须是某个进程的输入（有效性） | 没有对应：两个正确进程决定不同的值是违反一致性，不是阻止；进程崩溃只减少正确进程的数目 | 每个正确进程都必须最终决定（终止性）；在消息最终送达的异步模型里，只要可能有一个进程崩溃，确定性的协议就做不到（@cor-im-consensus） |
:::

读这张表时有三点要注意。第一，“谁需要同意”一栏，从所有受影响的人到圈里的确定成员，范围差得很远；IETF 不投票，理由之一是它没有确定的成员 [@resnick2014consensus, 第 4 节]。第二，“什么算阻止”一栏里，只有粗略共识和同意决策规定了一个人怎样拦住决定，两者的差别在于有没有人裁判这项反对。第三，五种含义分属不同的种类：Habermas 的共识是衡量标准，Rawls 的是稳定的条件，Lijphart 的是制度安排，粗略共识和同意决策是决定程序（本书的推断）。

回到开头的开源基金会。它说“我们靠共识决策”时，可以先问指的是哪一类，再问四个问题：谁的同意算数，是所有用户、登记的成员还是参与讨论的人？要的是多数赞成，还是没有未处理的反对？谁能拦住决定，由谁裁判？达不成时怎样？

## 边界：概念、文件和少数几项检验 {#sec-mg-limits}

本章的来源性质不同，分量也不同。审议共识、重叠共识和 Mouffe 的批评是哲学论证，依据三个百科条目和一篇工作论文转述。共识民主是比较政治学的测量，两个维度和表现上的差别都有争议，读到的批评之一是未经同行评审的工作论文。粗略共识和同意决策来自实践者的文件，说明一种做法应当怎样进行，不说明效果如何；RFC 7282 还承认目前的许多做法与它的原则不符。有形式结果和经验检验的只有审议与聚合的和解。Black 定理是定理；假设 2 由 List 等人在 9 次协商民意测验上做了审议前后的比较，作者之一是假设的提出者。

本章的图只演示一个构造的组合，找到自己的峰的规则是本书的简化。

本章没有讨论几件相关的事。一个人或少数人的阻止有什么代价，要求一致同意的规则让现状多稳定，见 @sec-exit。程序本身能否产生合法性，见 @sec-lg-procedure。平等的结构里权力怎样重新出现，见 @sec-power。哪些事情根本不需要一致，见 @sec-no-agreement。单峰偏好上的谎报，见 @sec-mn-restricted。

::: {.frontier}
**确定的。**

- 人数为奇数、各人的严格排序在同一条轴上单峰时，多数关系没有循环（@thm-mj-black）；在构造的农业补贴组合上，约定哪一条轴决定了谁赢（@sec-mg-reconcile）。
- RFC 7282 明确写道，决定粗略共识的是有没有未被处理的问题，而不是人数；RFC 2418 则允许举手或哼声确定共识（@sec-mg-rough）。
- Lijphart 的共识民主是一组权力分享的制度，不是对决定的一致同意（@sec-mg-power-sharing）。

**有争议的。**

- Lijphart 的两个维度能否在他自己的数据以外复现，共识民主的表现是否更好（@sec-mg-power-sharing）。
- 重叠共识能否免去对完全共识的需要；以理性共识为标准是否过于理想化（@sec-mg-overlapping、@sec-mg-deliberative）。
- 不排除任何人的理性共识是否可能（@sec-mg-agonism）。

**未知的。**

- 协商民意测验的哪一部分使偏好接近单峰；三个高关注度的议题上接近单峰的程度没有升高，这是否只因为它们的选项少（@sec-mg-reconcile）。
- 同意决策和粗略共识与其他决策方式相比效果如何：本章依据的两份文件都没有报告这样的研究（@sec-mg-consent、@sec-mg-rough）。
:::

## 延伸阅读 {#sec-mg-reading .unnumbered}

- @resnick2014consensus 篇幅短，全文可读，每个论点都配有工作组里的例子。
- @rau2018many 是 sociocracy 的操作手册，讲政策决定的一章逐步说明同意轮和怎样整合反对。
- @dryzek2003social 逐条检视两个不可能性定理的条件，说明审议可能在哪里起作用。
- @list2013deliberation 给出接近单峰程度的定义、协商民意测验的设计和审议前后的全部数字。本章引它的页码依作者公开的稿本（页码印在页眉），与期刊的页码不同。
- @finlayson2023habermas 与 @wenar2025rawls 是两位哲学家思想的可读入门。
- @mouffe2000deliberative 是 Mouffe 对两种审议民主的简短批评。

## 练习 {#sec-mg-exercises .unnumbered}

::: {.exercise #exr-mg-moves title="最少要改变几个人"}
在农业补贴的默认组合（三种排序各 3 人）上，每次只允许一位投票者改成另一种排序。至少要改变几个人，多数循环才会消失？说明一个人不够的理由，并给出一种两个人的改法。

::: solution
两个人。默认组合上每一对选项的票数都是 6:3。一位投票者改变排序，每一对选项上至多有一票从一边换到另一边，6:3 至多变成 5:4，胜负都不变，所以循环仍在。两个人的改法：两位农业企业成员从 A > C > B 改为 A > B > C。这时 B 对 C 是 5:4，B 对 A 仍是 6:3，B 是孔多塞赢家，没有循环。
:::
:::

::: {.exercise #exr-mg-axis title="约定哪条轴，谁就赢"}
在同一个默认组合上，分别约定轴 A–B–C、A–C–B、B–A–C，让每个人按本章的规则找到自己的峰。各自谁是孔多塞赢家？说明为什么总是轴上居中的那个选项。

::: solution
分别是 B、C、A。找峰的规则保留每个人的第一选择，所以 A、B、C 三种峰各有 3 人；找峰之后，每个人的排序在约定的轴上都是单峰的。九个峰值按轴上的位置排好，第 5 个落在居中的选项上，它就是中位峰值。人数是奇数，由 Black 定理（@thm-mj-black），中位峰值是孔多塞赢家。例如在轴 A–C–B 上，家庭农场主的 B > A > C 变为 B > C > A，其余两组不变；C 以 6:3 胜 A，也以 6:3 胜 B。
:::
:::
