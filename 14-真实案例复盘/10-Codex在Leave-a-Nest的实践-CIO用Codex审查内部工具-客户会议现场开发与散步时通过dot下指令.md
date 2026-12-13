---
id: codex-leave-a-nest-cio-dots
title: "Codex 在 Leave a Nest 的实践：CIO 从 2025 年 5 月起用 Codex 审查内部工具，团队在客户会议现场把刚谈妥的需求做出来，清晨散步时通过 dot 给 Codex 下指令"
seo_title: "Codex 在 Leave a Nest：CIO 审查内部工具、客户会议现场开发与散步时下指令"
description: "OpenAI 官方案例介绍了日本公司 Leave a Nest 的 CIO 怎样使用 Codex 和 dot。他从 2025 年 5 月开始用 Codex 审查内部工具的代码，团队在客户会议现场把刚谈妥的需求做出来，清晨散步时和 dot、Codex 一起回顾工作，有 Codex 能做的事就在外面下指令。本文按官方案例整理这些做法和两者的分工。"
lede: "这篇官方案例的主角其实是 dot，但里面写了几处 Codex 的用法：从审查代码起步，到在客户会议现场开发，再到离开电脑时继续给 Codex 派活。"
url: /guides/codex-leave-a-nest-cio-dots
status: published
section: guides
category: J-cases
topic: 任务方法与项目理解
content_type: 案例
source_tag: 官方功能
entry_tags: [App, CLI]
difficulty: 基础
order: 10
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-13
date_modified: 2026-12-13
verified_on: 2026-12-13
official_ref: https://openai.com/business/customer-stories/leave-a-nest
keywords: [Codex Leave a Nest, Codex 客户会议现场开发, Codex dot 配合, Codex 非工程师使用]
related: [codex-perplexity-daybreak, codex-sierra-internal-platform-pinecone, codex-readonly-investigation, codex-mozilla-firefox-security-codex-sdk]
howto: false
faq:
  - q: Leave a Nest 是一家什么公司？
    a: 官方案例写，它 2002 年由日本的理工科研究生创立，把自己的工作称为“知识制造”。例如 TECH PLANTER 项目把研究者、企业负责人和能帮忙做原型的本地机械加工厂连接起来，已从日本扩展到东南亚，2026 年有 341 个团队参加。
  - q: 案例里的 dot 是什么？
    a: 页面把 dot 称为 OpenAI 的 AI 代理。CIO 在 dot 推出时试用，把它连接到 Slack、Gmail、Google Calendar 和 Salesforce，让它根据对话和日程发现与工作有关的事，并建议下一步。
  - q: 44 个活跃 dot 是什么意思？
    a: 页面写，dot 的使用从子公司 Leave a Nest Knowledge 扩展到集团其他地方的 ChatGPT Enterprise 用户，截至 2026 年 11 月 10 日，集团共有 44 个活跃的 dot。这是 dot 的数量，不是 Codex 用户数。
  - q: AFK 指什么？
    a: 页面写，Leave a Nest Knowledge 的团队把这种工作方式称为 “Away from Keyboard”，简称 AFK：人离开电脑时，让 dot 和 Codex 帮助工作继续推进。
---

# Codex 在 Leave a Nest 的实践：CIO 从 2025 年 5 月起用 Codex 审查内部工具，团队在客户会议现场把刚谈妥的需求做出来，清晨散步时通过 dot 给 Codex 下指令

> 本文在线版：[codexguide.io/guides/codex-leave-a-nest-cio-dots](https://codexguide.io/guides/codex-leave-a-nest-cio-dots)

> 核对依据：2026-12-13 打开的 OpenAI 客户故事 [How Leave a Nest’s CIO caught an outdated slide with his dot](https://openai.com/business/customer-stories/leave-a-nest)。页面标注 December 2, 2026，产品标签是 Codex，公司规模 Mid-market，地区 Asia-Pacific & Oceania，行业 Services。下面的时间、数字和引语都来自这一页。本文没有 Leave a Nest 的环境，没有复现他们的用法，没有配图。

这篇官方案例的标题讲的是 dot：Leave a Nest 的 CIO 在一次工作坊前一天，收到自己的 dot 发来的提醒，指出幻灯片第 37 页有一处说明已经过时。Codex 在文中出现的篇幅不多，但几处用法很具体：CIO 从让 Codex 审查代码开始，到团队在客户面前当场开发，再到清晨散步时继续给 Codex 下指令。

同系列的官方案例还有 [Perplexity](./07-Codex在Perplexity的实践-远程开发实例上写代码测试审查与手机Slack触发PR.md)、[Sierra](./06-Codex在Sierra内部平台Pinecone的实践-一周跑通cloud-agent与两天权限改造.md) 和 [Mozilla](./09-Codex在Mozilla的实践-用Codex-SDK编排GPT-6-Cyber扫描Firefox并由两道关卡验证漏洞.md)。

## 案例概览

受访人是 Leave a Nest 的 CIO George Yoshida，他也是公司的创始人之一，并担任子公司 Leave a Nest Knowledge 的总裁。这家子公司帮助客户把集团内部试验过的 IT 和 AI 做法用到自己的组织里。

页面顶部列出两项结果：

| 数字 | 页面说明 |
|---|---|
| 44 | Leave a Nest 全集团的活跃 dot 数量 |
| 1 | 在同一个 Slack 话题串里完成申请、审核和修改员工的 ChatGPT 用量上限 |

Yoshida 对生产力的看法是：“Our productivity depends on how much time people can spend creating new knowledge”，也就是生产力取决于人们能花多少时间去创造新知识。

## 起点：用 Codex 审查内部工具的代码

页面写，Yoshida 从 2025 年 5 月开始使用 Codex。他先让 Codex 审查一个内部工具的代码，再和开发团队一起核对可能存在的 bug。

他的起点是让 Codex 审查已有代码、找出可能的问题，再和开发团队核对。让 Codex 先读懂项目、只报告不修改的做法，见 [只读调查怎么做](../03-项目理解与上下文/05-只读调查怎么做-先让Codex把项目摸清楚.md)。

## 客户会议现场开发

页面接着写，现在他的团队会在和客户开会时使用 Codex，趁大家还在现场，把刚刚谈妥的内容做出来。

案例没有写他们在会议现场具体做什么类型的东西，也没有写用的是哪个入口。能确定的是：需求刚谈妥，团队就在同一场会议里用 Codex 开始实现。

## 从 Codex 到 dot

页面写，Yoshida 说“Getting started is the hardest part”，最难的是开始。即使他把越来越多的工作交给 Codex，仍然要自己决定该做什么、发出第一条指令。Slack 里同事的对话和公司外部来的邮件越来越多，要跟上所有事情变得更难。

他说自己想要一个“在工作中可以信任的 AI 代理”。dot 推出后他开始试用，把它连接到 Slack、Gmail、Google Calendar 和 Salesforce。dot 根据他的对话和日程，发现与他工作有关的事情，并建议下一步可以做什么。他喜欢收到一条综合了多个工具信息的更新：“And I get just the right amount of information”，信息量刚刚好。

所以在这个案例里，dot 补上的是“决定做什么、发现遗漏”这一段，而 Codex 负责把要做的东西做出来。

## dot 的其他用法

案例的大部分篇幅在讲 dot，这里简要列出，方便理解后面的分工。

- **发现过时的幻灯片。** 2026 年 11 月，Yoshida 要在 Salesforce World Tour Tokyo 主持一场工作坊。前一天，他的 dot 发现第 37 页有一处说明过时：他已经确认 Slack 手机应用可以打开小于 1 MB 的 HTML 文件，也和同事在 Slack 里讨论过，但幻灯片仍写着文件至少要 1 MB。dot 在没有被要求检查幻灯片的情况下指出了不一致，并给出替换文字，还说明“我没有改幻灯片”。它还建议，如果来不及改，可以在现场口头更正。
- **在 Slack 里处理用量申请。** Yoshida 的 dot 每天自动在 Slack 发布员工的 ChatGPT 用量。达到个人用量上限的员工可以回复申请调整。Yoshida 审核每个申请，再指示 dot 修改该员工的用量上限，申请、审核和修改可以在同一个 Slack 话题串里完成。员工用自己的话描述 IT 问题，dot 在话题串里帮忙弄清楚哪里出了问题；任何设置改动，Yoshida 都会先审核，再让 dot 执行。
- **提醒容易漏掉的消息。** Yoshida 记得有天早上醒来，看到 dot 留的一条短消息，提到一个他很可能错过的 Slack 帖子：Leave a Nest 以外的一个人担心可能发生了数据泄露。他不是那个频道的成员，也从没见过发帖的人。他认为是自己作为 CIO 一直在处理安全漏洞，促使 dot 自己去搜索 Slack 并把这个帖子告诉他。后来发现这个担心源于误会。他说，没有 dot，他没法在当天早上就让对方放心。

dot 的使用从 Leave a Nest Knowledge 扩展到集团其他地方的 ChatGPT Enterprise 用户。截至 2026 年 11 月 10 日，集团共有 44 个活跃的 dot。

## 清晨散步：和 dot、Codex 一起安排一天

页面有一节标题是 “Morning walks with his dot and Codex”。清晨，Yoshida 一边散步一边和 dot 交谈。他还让 dot 访问自己的两台工作 Mac，以及已经连接的云服务。他们一起回顾他最近在做的工作，定下当天的优先事项。如果有 Codex 可以做的事，他就趁还在外面散步时发出指令。

Leave a Nest Knowledge 的团队把这种工作方式称为 “Away from Keyboard”，简称 AFK，正在探索 dot 和 Codex 怎样帮助他们在任何地方都让工作继续推进。

## Codex 和 dot 怎么分工

案例结尾引用了 Yoshida 的一段话：

> “I use Codex when I want to build something. I turn to dots to gather and organize information, flag things I might miss, or talk through an idea that’s still taking shape.”

意思是：想做东西的时候用 Codex；需要收集和整理信息、提醒可能漏掉的事，或者讨论一个还在成形的想法时，用 dot。

他还说，希望人们第一次面对难题时直接交流。他看待 dot 的方式是让它接手重复出现的问题，这样不同专长的人就能花更多时间一起想出新的答案。

## 可以借鉴什么

可以借鉴的是用法和分工，不是这家公司的数字：

- **从审查开始。** 先让 Codex 读已有的内部工具代码，再和开发团队核对问题，比一开始就让它写新功能更容易判断结果可不可靠。
- **在需求刚确认时开始做。** 在客户会议现场把刚谈妥的内容做出来，能让双方当场确认理解是否一致。
- **把“决定做什么”和“做出来”分开。** 案例里，dot 负责收集信息、发现遗漏和提出建议；Codex 负责构建。
- **离开电脑时也能推进。** 散步时回顾工作、定优先级，再给 Codex 下指令，是这个团队所说的 AFK 工作方式。
- **改设置前由人审核。** dot 提出的设置改动，Yoshida 会先审核再让它执行。

不该从这一页推出的结论：

- “用了 Codex 就能在会议现场交付。”案例只说团队会这样做，没有给出交付的内容、耗时或成功率。
- “dot 会自动修改内容。”幻灯片那次，dot 给出了替换文字，并说明自己没有改幻灯片。

## 相关阅读

- [Codex 在 Perplexity 的实践](./07-Codex在Perplexity的实践-远程开发实例上写代码测试审查与手机Slack触发PR.md)
- [Codex 在 Sierra 内部平台 Pinecone 的实践](./06-Codex在Sierra内部平台Pinecone的实践-一周跑通cloud-agent与两天权限改造.md)
- [只读调查怎么做](../03-项目理解与上下文/05-只读调查怎么做-先让Codex把项目摸清楚.md)
- [Codex 在 Mozilla 的实践](./09-Codex在Mozilla的实践-用Codex-SDK编排GPT-6-Cyber扫描Firefox并由两道关卡验证漏洞.md)

## 参考资料

- [How Leave a Nest’s CIO caught an outdated slide with his dot](https://openai.com/business/customer-stories/leave-a-nest)（页面标注 December 2, 2026）
- [How Mozilla used GPT-6 Cyber to find 146 Firefox bugs](https://openai.com/business/customer-stories/mozilla-firefox-security)（同系列官方案例）
