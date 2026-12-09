---
id: codex-perplexity-daybreak
title: "Codex 在 Perplexity 的实践：官方案例里工程师在远程开发机上用 Codex 写代码、测试和审查，从手机和 Slack 触发 PR"
seo_title: "Codex 在 Perplexity：远程开发实例、Slack 触发 PR 与 Daybreak"
description: "OpenAI 在 2026-12-08 发布了 Perplexity 的客户故事。工程团队用 Codex 和 GPT-6 Astra 写代码、测试和审查，主要跑在远程开发实例上，也会从手机和 Slack 触发 PR。安全团队用 Cyber 模型和 Daybreak 做跨系统审查。本文只整理该页原话。"
lede: "这是 Perplexity 这一次的官方客户故事，不是操作手册。页面没有工期或采用率，本文不补数字。"
url: /guides/codex-perplexity-daybreak
status: published
section: guides
category: J-cases
topic: 任务方法与项目理解
content_type: 案例
source_tag: 官方功能
entry_tags: [App, CLI]
difficulty: 进阶
order: 7
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-09
date_modified: 2026-12-09
verified_on: 2026-12-09
models: [gpt-6-astra, gpt-6-sol, gpt-6.1-sol]
official_ref: https://openai.com/business/customer-stories/perplexity-builds-and-secures-codex
keywords: [Codex Perplexity, Codex 客户案例, Codex 远程开发实例, Slack 触发 Codex PR, Codex Daybreak]
related: [codex-sierra-internal-platform-pinecone, codex-slack-cloud-delegation, codex-remote-control-mac, codex-local-code-review, codex-daybreak-blue, codex-gpt-6-cyber-daybreak-red]
howto: false
faq:
  - q: 这篇能不能当成手机或 Slack 触发 Codex 的配置教程？
    a: 不能。故事只写工程师从手机和 Slack 触发任务、让 Codex 产出 pull request。它没有写客户端、仓库、环境或审批配置。公开文档里的远程连接和 Slack 委派另有专文，不要从这段故事反推他们的内部配置。
  - q: 页面有没有工期、人数或采用率？
    a: 没有。2026-12-09 打开的这一页没有 Sierra 客户故事那种结果栏。正文只转述页面上的原话，不补数字。
  - q: 故事里的 Daybreak 是 Daybreak Blue 还是 Daybreak Red？
    a: 页面写的是 Cyber models 和 Daybreak，没有区分 Blue 和 Red，也没有写准入条件。资格和边界见站内 Daybreak Blue 与 GPT-6 Cyber 两篇，本文不推断 Perplexity 用的是哪一档。
  - q: Computer 是 Codex 的一个功能吗？
    a: 在这篇故事里不是。页面写 Perplexity 在建的是自己的知识工作平台 Computer，由它调度包括 GPT-6 Astra 和 GPT-6 Sol 在内的模型。Codex 出现在工程团队构建软件的那一节。
---

# Codex 在 Perplexity 的实践：官方案例里工程师在远程开发机上用 Codex 写代码、测试和审查，从手机和 Slack 触发 PR

> 本文在线版：[codexguide.io/guides/codex-perplexity-daybreak](https://codexguide.io/guides/codex-perplexity-daybreak)

> 核对依据：2026-12-09 打开的 OpenAI 客户故事 [Perplexity builds and secures AI search with Codex and Daybreak](https://openai.com/business/customer-stories/perplexity-builds-and-secures-codex)。页面标注 December 8, 2026。下面的引语和做法都来自这一页。本文没有 Perplexity 的环境，没有复现他们的远程开发实例、Slack 触发或安全审查，也没有从故事补写未公开的配置。没有新增图片。

## 先说结论

这是 OpenAI 发布的一家公司的客户故事，用来说明 Perplexity 怎样用 Codex 做软件开发，并用 Cyber 模型和 Daybreak 做安全审查。它是单家公司的宣传案例，不是「远程开发机加 Slack 就是团队的标准做法」。

这一页没有结果栏，也没有写出工期、人数、采用率、PR 数量或代码行数。同目录的 [Sierra 官方案例](./06-Codex在Sierra内部平台Pinecone的实践-一周跑通cloud-agent与两天权限改造.md) 有一周、90% 和两天这三项，那些数字只属于 Sierra 那一页。本文不把任何数字补进 Perplexity 的故事。

受访人是 Perplexity 企业与基础设施工程副总裁 Nate Kupp。

## Perplexity 和它的工作代理 Computer

页面的介绍是：Perplexity 的用户用 GPT-6 Astra 和 GPT-6 Sol 完成长程工作，工程师则用 Codex 和 Daybreak 构建并保护它。

Perplexity 在页面上被写成一个 work agent，目标是帮用户 “get to done”。为了支撑这件事，Nate 在帮团队建设面向知识工作的 agent 平台，名字是 Computer。Computer 调度多款模型，其中包括 GPT-6 Astra 和 GPT-6 Sol，用来帮用户完成从写软件到做文档的任务。用户可以自己选模型，也可以让 Computer 按任务需要选。

这一节是用户侧产品的背景，只有两句范围需要分开记：

- Nate 说，目标是帮用户把事情做完，包括可能要花数小时到数天的复杂、长程工作。
- 他欢迎 GPT-6.1 Sol 的发布，并说团队一直在推性能、质量和更低成本。Ultrafast 是另一条改善体验的路，他点名的是金融、法律，以及其他他认为性能特别重要的工作流。

这些句子讲的是 Computer 面向用户的模型选择，不是工程团队在远程开发实例上的配置。页面没有写 Ultrafast 的倍率，也没有写 GPT-6.1 Sol 是否已经接进 Computer。

他的一句原话是：

> “We’ve been very excited about the performance of GPT-6 Sol and GPT-6 Astra, especially on coding and software tasks.”
>
> — Nate Kupp, VP of Engineering for Enterprise and Infrastructure, Perplexity

## 工程团队怎么用 Codex

页面写，Perplexity 的工程团队在全部软件开发中使用 Codex 和 GPT-6 Astra 这类 OpenAI 模型。原文用的是 “for all software development”，并列的三项是：写代码和测试、审查代码、检查一个 pull request 的安全影响。这句标注为 according to Nate。

他接着说，团队越来越能把端到端的软件工程生命周期交给编程代理，交给的部分在变多。原文是 “hand more and more of it to coding agents”。页面没有写哪些环节仍然必须由人做，也没有写审查是否自动合并。

故事到这里为止。它没有给出仓库地址、模型 id、推理强度、沙箱或审批策略。本地要怎样看 diff、跑 `/review`，见 [Codex 本地代码审查](../05-Git协作与代码审查/07-Codex本地代码审查-review命令与codex-review.md)。那篇讲的是当前文档里的审查命令，不是 Perplexity 的内部审查流程。

## 在哪里跑：远程开发实例，以及手机和 Slack

页面写，工程师主要在一批远程开发实例上运行 Codex。原文是 “a fleet of remote development instances”。

下一句是 Nate 的原话：

> “Engineers are producing code just from their phones on the go and even directly from Slack, triggering work and then having Codex go and spit out pull requests.”
>
> — Nate Kupp, VP of Engineering for Enterprise and Infrastructure, Perplexity

可以读出的只有这件事：人可以在手机上，也可以直接从 Slack 触发工作，然后由 Codex 产出 pull request。页面没有写：

- 手机连的是哪一种客户端，还是远程桌面
- Slack 里用的是公开的 @ChatGPT 集成、自建机器人，还是别的入口
- pull request 打开在哪家代码托管，谁来批准合并
- 这批远程开发实例是自管机器、Codex Cloud，还是别的环境

所以下面两篇站内教程只能当对照，不能当成他们的配置还原。

[Codex 远程连接](../12-官方工具与集成/01-Codex远程控制另一台Mac.md) 讲的是用手机或另一台电脑控制一台 Mac 或 Windows 上的 Codex，以及 SSH 远程项目。故事里的「人在手机上、任务在另一台机器上」和这篇的分工相同。故事没有写他们用了这篇里的远程控制、SSH 或交接步骤。

[Codex 在 Slack 里怎么用](../12-官方工具与集成/33-Codex在Slack里委派仓库任务-提及ChatGPT交给Codex-Cloud与共享环境.md) 讲的是现行公开文档：频道里提及的是 @ChatGPT，仓库任务交给已发布并共享的 Codex Cloud 环境。故事只写 “directly from Slack”。它没有写 @ChatGPT，也没有写 Cloud 环境。不要把这句原话换成那篇教程的按钮。

## 安全团队：Cyber 模型和 Daybreak

页面写，Perplexity 在产品和基础设施的大量安全审查中测试了 Cyber 模型和 Daybreak 网络安全平台。原文是 “extensive security reviews of its product and infrastructure”。

> “Cyber and Daybreak have been a huge value to our security team.”
>
> — Nate Kupp, VP of Engineering for Enterprise and Infrastructure, Perplexity

Daybreak 帮安全团队 “connect the dots across many systems”。页面接着解释：单独看一个系统，可能看不出安全问题；把几个系统放在一起看，才会露出团队需要处理的事情。

页面没有给出他们连了哪些系统、发现了什么问题、修了没有。它也没有写 Daybreak Blue 和 Daybreak Red 的区别，没有写 Trusted Access 申请，没有写模型 id。

准入和边界不在本文展开：

- Daybreak Blue 的申请、App 开关和 CLI `/daybreak`，见 [Codex Daybreak Blue 怎么用](../10-配置模型与权限安全/10-Codex-Daybreak-Blue申请开启与排障.md)。
- GPT-6 Cyber 与 Daybreak Red 的资格、和 Astra / Blue 的分工，见 [Codex 用 GPT-6 Cyber 与 Daybreak Red](../10-配置模型与权限安全/24-Codex用GPT-6-Cyber与Daybreak-Red-准入与边界.md)。

这两篇讲的是公开文档里的资格和边界。它们不能用来反推 Perplexity 已经开通了哪一档。

## 读者可以对照什么

可以对照的是分工，不是他们的产量。

- **写代码、写测试、审查、看 PR 的安全影响，是故事里点名的四类工程工作。** 换成自己的仓库时，每一类仍然要有你能打开的 diff、测试输出或审查意见。
- **任务可以跑在另一台机器上，人在手机上触发。** 公开文档里对应的是远程连接和 SSH，见上面的远程连接一文。机群怎么配、怎么登录，故事没有写。
- **Slack 可以是触发入口。** 公开文档里对应的是 @ChatGPT 把仓库任务交给共享的 Cloud 环境。故事没有确认 Perplexity 用的是这一条。
- **安全审查可以跨系统看，而不是只看单个系统的告警。** 故事只描述了这个判断方式。跨系统要接哪些只读数据源，页面没有写。

不该从这一页推出的结论：

- 「工程团队应该把整个生命周期都交给 Codex。」页面写的是 Perplexity 越来越多地交出其中一部分，而且这是 Nate 对这一家公司的说法。
- 「从手机或 Slack 发出去的 PR 可以不看就合并。」原话只说到产出 pull request。
- 「接上 Daybreak 就能把多个系统的安全问题串起来。」页面写的是 Daybreak 帮助他们的安全团队这样做。它没有给出接入步骤。

页面的收束是：从完成复杂任务，到构建并审查背后的平台，Perplexity 使用 OpenAI 技术，是为了它自己的目标，也就是帮用户把事情做完。

## 参考资料

- [Perplexity builds and secures AI search with Codex and Daybreak](https://openai.com/business/customer-stories/perplexity-builds-and-secures-codex)（页面标注 December 8, 2026）
- [Sierra completes 3 months of work in 2 days with Codex](https://openai.com/business/customer-stories/sierra-internal-ai-codex)（同目录另一篇官方案例的来源，页面标注 December 4, 2026；数字只属于那一页）
