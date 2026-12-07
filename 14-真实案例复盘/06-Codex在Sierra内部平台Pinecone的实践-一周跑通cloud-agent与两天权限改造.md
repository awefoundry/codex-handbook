---
id: codex-sierra-internal-platform-pinecone
title: "Codex 在 Sierra 内部平台 Pinecone 的实践：官方案例里一周跑通 cloud agent，两天完成权限改造"
seo_title: "Sierra 用 Codex 做内部平台 Pinecone：官方案例"
description: "OpenAI 在 2026-12-04 发布了 Sierra 的 Codex 客户故事。Sierra 用 Codex app server 搭建内部平台 Pinecone，一周跑通端到端 cloud agent，三个月后超过九成同事在用，又用两天完成角色权限。本文只整理该页的数字和原话。"
lede: "这是 Sierra 这一次的官方客户故事，不是操作手册。一周和两天只对页面上写下的那次工作成立。"
url: /guides/codex-sierra-internal-platform-pinecone
status: published
section: guides
category: J-cases
topic: 任务方法与项目理解
content_type: 案例
source_tag: 官方功能
entry_tags: [Cloud]
difficulty: 进阶
order: 6
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-05
date_modified: 2026-12-05
verified_on: 2026-12-05
official_ref: https://openai.com/business/customer-stories/sierra-internal-ai-codex
keywords: [Codex Sierra, Codex 内部平台, Pinecone, Codex app server, Codex 子代理]
related: [codex-subagents-parallel-work, codex-sdk-typescript-python, codex-local-code-review]
howto: false
faq:
  - q: 两天做完三个月的工作，是不是谁都能照做？
    a: 不是。官方结果栏写的是 Sierra 这次角色权限改造用了 2 天，对照的是没有 Codex 时估计的 3 个月。页面没有把它写成对其他团队的承诺。
  - q: Pinecone 是可以单独安装的外部产品吗？
    a: 在这篇官方故事里不是。页面写 Sierra 建了名为 Pinecone 的内部 AI 平台，给自己的员工找答案、准备会议、推进代码。本文不把它写成对外发售的产品。
  - q: 一百多个 PR 和 5 万行代码是结果栏里的数字吗？
    a: 不是。结果栏的三项是 1 week、90% 和 2 days。一百多个 pull request 和 50,000 行代码出现在 Allen Chen 的原话里。
  - q: 照这篇故事能配出 Codex app server 吗？
    a: 不能。故事只写 Pinecone 通过 Codex app server 管理工具、MCP、skills 和线程。它没有给出配置、接口或权限策略。程序里怎么启动线程，见站内 SDK 入门和官方 SDK 文档。
---

# Codex 在 Sierra 内部平台 Pinecone 的实践：官方案例里一周跑通 cloud agent，两天完成权限改造

> 本文在线版：[codexguide.io/guides/codex-sierra-internal-platform-pinecone](https://codexguide.io/guides/codex-sierra-internal-platform-pinecone)

> 核对依据：2026-12-05 打开的 OpenAI 客户故事 [Sierra completes 3 months of work in 2 days with Codex](https://openai.com/business/customer-stories/sierra-internal-ai-codex)。页面标注 December 4, 2026。公司规模、行业和产品栏写的是 Startup、Technology、Codex。下面的数字和引语都来自这一页。本文没有 Sierra 的环境，没有复现他们的平台，也没有从故事反推未写出的配置。

## 先说结论

这是 OpenAI 发布的一家公司的客户故事，用来说明 Sierra 怎样用 Codex 做内部平台。它不是教程，也不是「两个工作日可以做完一个季度」的普遍承诺。

页面结果栏只有三项：

| 结果栏 | 页面上的说明 |
|---|---|
| 1 week | To get an end-to-end cloud agent running with Codex |
| 90% | Of the team using Pinecone within 3 months of launch |
| 2 days | To build role-based access control vs. an estimated 3 months without Codex |

正文里的「至少一季度」「80 项权限」，以及 Allen Chen 说的一百多个 pull request 和 50,000 行代码，都要和这三格分开读。前两句是页面的叙述，后一句是他的原话。

## Pinecone 是什么

页面的介绍是：Sierra 用 Codex 搭建并扩展一个内部 AI 平台，帮助员工找答案、准备会议、推进代码，以及做更多事。

Sierra 对外做的是帮助其他公司交付客户体验的 AI agents。为了在公司内部用上同类技术，他们建了这个名叫 Pinecone 的 AI 平台。本文里的 Pinecone 只指这个内部平台。官方页面没有把它写成可以单独购买或安装的外部产品。

Allen Chen 是 Sierra AI Acceleration 团队的工程师。页面写他和同事用 Codex 做了两件事：搭建 Pinecone，以及在 Pinecone 里处理员工的任务。内部上线三个月后，Sierra 超过 90% 的人在使用它。结果栏的 90% 写的是 “Of the team using Pinecone within 3 months of launch”。

他的一句原话是：

> “Codex has been there the whole way for us.”
>
> — Allen Chen, Engineer, AI Acceleration, Sierra

## 页面怎么写接到 Codex

Sierra 知道做一个 agent harness 要花多少工作。页面把 harness 解释成模型周围的那层软件，用来管理模型如何使用工具、如何把任务做完。公司早期已经为自己的客户做过一套。

Allen 说，做一个 agent harness 可以占用整个团队好几个月。他们想更快，于是改用一套已经存在的 harness，把工程时间留给 Sierra 自己的功能。页面点名的两类功能是：把内部数据和客户数据分开，以及测试、评估 agents 的自定义工具。

团队通过 Codex app server 把 Pinecone 接到 Codex 的 agent harness。页面接着写，Pinecone 依靠 app server 做这些事：管理工具、MCP 连接和 skills，启动和停止线程，创建 side threads，以及在工作进行中 steer。

另一句原话是：

> “We knew that we didn’t want to invest most of our resources in building something that already existed in open source that Codex had already optimized and made available as a great product for us.”
>
> — Allen Chen, Engineer, AI Acceleration, Sierra

故事到这里为止。它没有写出 app server 的地址、认证、配置文件或线程 API。程序里怎样启动、继续和恢复线程，以官方 SDK 文档和站内 [Codex SDK 入门](../12-官方工具与集成/17-Codex-SDK入门-TypeScript与Python启动继续和恢复线程.md) 为准，不要从这段故事补一套接口。

## 一周内跑通端到端 cloud agent

页面写，团队用几天时间画出了沙箱基础设施和产品的很大一部分。借助 Codex app server，他们在一周内跑通了一个端到端的 cloud agent。然后用 Pinecone 继续加快后面的开发。

结果栏把同一件事写成 “1 week / To get an end-to-end cloud agent running with Codex”。正文用的是 “in just one week”。两处都是这一次、这一家公司的说法。页面没有写那一周的人数、仓库地址或每天的提交记录。

## 采用之后，权限必须跟上

页面写，Sierra 的多个团队现在依赖 Pinecone，包括 go-to-market、HR、finance 和 agent development。除了支持 open enrollment、回答内部的产品和数据问题，Pinecone 还生成会议笔记和议程，并帮助员工跟上代码审查和 Slack 消息。

采用增加之后，功能和可靠性的需求跟着来。Pinecone 变成日常运转所依赖的系统，权限也得跟上。Allen 说：

> “Our whole company now depends on it.”

## 两天完成角色权限

页面写，给 Pinecone 做基于角色的访问控制是必要的，但要改动平台里的很多地方。Allen 需要定义角色和权限，在每个相关位置落实，给员工一条申请权限的路径，并让管理员管理用户。

他估计，没有 Codex 的话，这项工作至少要一个季度。页面还写：把整个产品重构一遍，并人工检查没有遗漏，本身就可能要几周，这还没算上代码改动。结果栏的对照是 “2 days … vs. an estimated 3 months without Codex”。正文的 “at least a quarter” 和结果栏的 “an estimated 3 months” 都在这一页上，本文不把它们合成一个新数字。

页面接着写，有了 Codex，Allen 说他在两天内完成了这次角色权限改造。过程是：

1. Pinecone 和 Codex 帮他画架构图，并列出数百个步骤。
2. 他批准计划之后，Codex 把工作交给 sub-agents，由这些子代理并行产出 pull requests。
3. 他再让 Codex orchestrator 在 Sierra 的开发环境里，用浏览器工具验证每个 pull request。
4. 对方返回一份报告，里面有一张测试矩阵，列出已经检查过的场景。
5. Allen 自己把流程从计划、实现推到验证。

页面写，这两天的改造覆盖 80 项权限、主要的代码改动、访问申请和管理工具、测试，以及在 Sierra 全公司的推出。

一百多个 pull request 和 50,000 行代码是他的原话，不是结果栏里的指标：

> “With Codex, I was able to output over a hundred pull requests and 50,000 lines of code and have it agentically verified with browser use all within just two days.”

页面没有附上这 80 项权限的清单，也没有附上那张测试矩阵。子代理怎样划分任务、浏览器工具打开的是哪个 URL，故事里都没有写。

## 读者可以对照什么，不该照搬什么

可以对照的是工作顺序，不是工期。

- **先有计划，再批准，再改代码。** 故事里是先画架构、列出数百步，Allen 批准之后才并行出 PR。站内没有把「批准」写成一个通用按钮。本地审查仍要看 diff，见 [Codex 本地代码审查](../05-Git协作与代码审查/07-Codex本地代码审查-review命令与codex-review.md)。
- **子代理可以并行，但边界仍要人定。** 官方产品里的子代理用法见 [Codex 使用 Subagents 并行处理任务](../11-自动化与高级工作流/09-Codex使用Subagents并行处理任务.md)。那篇讲的是当前文档里的 `/subagents` 和沙箱继承，不是 Sierra 内部的编排配置。
- **验证要有一份能看的结果。** 故事里的结果是一份带测试矩阵的报告。换成自己的仓库时，仍然要有你能打开的测试、页面或 diff，而不是只收到一句做完了。

不该照搬的是这三句推断：

- 「我们也能两天做完 80 项权限。」页面没有给出 Sierra 的代码规模、已有测试和人员安排。
- 「app server 只要接上就能一周跑通 cloud agent。」故事只写他们接上了，并在一周内跑通了他们的那一个。
- 「一百多个 PR、5 万行代码是官方保证的产量。」那是 Allen 对这两天的原话。

页面的收束是另一句原话：

> “Pinecone and Codex have completely transformed the way that everybody at Sierra works,” Allen says. “So it’s hard to imagine what work used to be like before agents.”

这是他对 Sierra 的描述。

## 参考资料

- [Sierra completes 3 months of work in 2 days with Codex](https://openai.com/business/customer-stories/sierra-internal-ai-codex)（页面标注 December 4, 2026）
