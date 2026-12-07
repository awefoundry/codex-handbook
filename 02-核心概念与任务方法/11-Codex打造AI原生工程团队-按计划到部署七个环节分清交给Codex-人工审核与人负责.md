---
id: codex-ai-native-engineering-team
title: "Codex 打造 AI 原生工程团队：照 OpenAI 官方指南，把计划到部署七个环节分清交给 Codex、人工审核和人来负责的部分"
seo_title: "Codex 打造 AI 原生工程团队：七个环节交给谁"
description: "OpenAI 的 AI 原生工程团队指南把软件开发分成计划、设计、开发、测试、审查、文档、部署与维护。本文按交给 Codex、人来审、人来负责三栏整理每个环节，并只把能对上官方文档的 Codex 功能写进对应关系。"
lede: "先把一个环节交给 Codex 做第一遍，人核对证据，人保留方向和上线责任。不要七个环节同一天全改。"
url: /guides/codex-ai-native-engineering-team
status: published
section: guides
category: B-core-concepts
topic: 核心概念与任务方法
content_type: 解释
source_tag: 官方功能
entry_tags: [App, CLI, IDE, Cloud]
difficulty: 进阶
order: 11
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-04
date_modified: 2026-12-04
verified_on: 2026-12-04
official_ref: https://learn.chatgpt.com/guides/build-ai-native-engineering-team
keywords: [Codex AI 原生工程团队, Codex 团队落地, Codex 软件开发全流程, AI-Native Engineering Team, Codex 交给谁审核]
related: [codex-plan-mode, codex-local-code-review, codex-long-task-collaboration-workflow, codex-prompting-gpt-6-2, agents-md]
faq:
  - q: 这篇是不是把官方指南翻译了一遍？
    a: 不是。结构按指南的七个环节，内容改成交给 Codex、人来审、人来负责三栏。指南里的 METR 数字保留 “as of August 2025”。OpenAI、Cloudwalk、Sansan、Virgin Atlantic 的做法都标明是官方指南举的例子。
  - q: 每个环节都要马上改成 Codex 先做一遍吗？
    a: 指南的结论是从小流程开始，不要求一次改完整个生命周期。本文建议先选计划、测试说明和本地审查里已经有对应命令的两三件事，跑通再扩大。
  - q: 指南里的 METR「2 小时 17 分」能当成现在的模型能力吗？
    a: 不能。指南原文写的是 as of August 2025。本文不把它改写成 2026 年 12 月的现状。
  - q: 文中的起步提示词是官方原文吗？
    a: 不是。每个环节里用代码块给出的中文提示是本知识库写的示例，用来把三栏分工说具体。官方指南没有这些中文提示。
---

# Codex 打造 AI 原生工程团队：照 OpenAI 官方指南，把计划到部署七个环节分清交给 Codex、人工审核和人来负责的部分

> 本文在线版：[codexguide.io/guides/codex-ai-native-engineering-team](https://codexguide.io/guides/codex-ai-native-engineering-team)

> 核对依据：2026-12-04 打开的官方指南 [Building an AI-Native Engineering Team](https://learn.chatgpt.com/guides/build-ai-native-engineering-team)。Codex 功能只引用同一天打开过的页面：[Best practices](https://learn.chatgpt.com/guides/best-practices)、[Developer commands](https://learn.chatgpt.com/docs/developer-commands)、[Prompting](https://learn.chatgpt.com/docs/prompting)、[AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)、[Code review](https://learn.chatgpt.com/docs/code-review)、[Scheduled tasks](https://learn.chatgpt.com/docs/automations)、[Codex Cloud](https://learn.chatgpt.com/docs/cloud)、[Browser](https://learn.chatgpt.com/docs/browser)、[Image generation](https://learn.chatgpt.com/docs/image-generation)、[Build skills](https://learn.chatgpt.com/docs/build-skills)、[Plugins](https://learn.chatgpt.com/docs/plugins)、[Models](https://learn.chatgpt.com/docs/models)。没有登录，没有跑过指南里的工作流，没有新增图片。文中的中文提示是本知识库写的示例，不是官方原文。

官方指南把一次软件交付拆成七段：计划、设计、开发、测试、审查、文档、部署与维护。它的判断不是“这些工作都可以交给模型”，而是每一段里都还有必须由人定下来的部分。本文按这个判断，把每一段收成三栏：

- **交给 Codex**：第一遍草稿、检索、对照代码和跑已经写明的命令。
- **人来审**：核对它引用的文件、命令输出和有没有漏掉约束。
- **人来负责**：优先级、架构、对外承诺和能不能上线。

指南里 OpenAI 内部的节奏、Cloudwalk 用 Codex 把规格做成代码、Sansan 用 Codex review 看竞态和数据库关系、Virgin Atlantic 在 VS Code 扩展里对照日志，都是**官方指南举的例子**。本文没有这些公司的环境，不把例子写成可以照搬的步骤。

## 先说结论

适合拿这篇做团队约定的人，是已经有仓库、测试和代码审查，想决定哪些环节可以让 Codex 先做一遍的工程负责人。还在学习单个任务怎么写提示的人，先看 [Codex Plan 模式](./08-Codex-Plan模式-先出计划再动手.md) 和 [提示词怎么写给 GPT-6.2](./10-Codex提示词怎么写给GPT-6.2-推理强度-子代理-视觉参考与精简AGENTS.md.md)。

指南自己的结论有三句，这里保持原意：

1. 编码 agent 接过去的是多步骤的机械工作，工程师仍然掌握架构、产品意图和质量。
2. 不需要一次改完整个生命周期。范围清楚的小流程叠起来就有效。
3. 从规格清楚的任务开始，先写好约束，再逐步扩大 agent 负责的范围。

下面七节都不把“交给 Codex”写成“人可以不看”。人来审的是证据，人来负责的是决定。

## 从自动补全到 agent：指南列的四种能力

指南把编码工具分成三段历史：先是补全下一行，然后是 IDE 里的对话式结对，再到可以生成整个文件、按设计起项目、处理调试和重构，并且执行位置从个人电脑延伸到云上的多个 agent。它用这张表说明现在多出来的能力：

| 指南里的能力 | 指南写它带来什么 |
|---|---|
| 跨系统的统一上下文 | 同一个模型可以读代码、配置和遥测，不必为每一层换一套工具 |
| 结构化的工具执行 | 模型可以直接调用编译器、测试和扫描器，产出可以复核的结果，而不是一段静态建议 |
| 持续的项目记忆 | 长上下文和压缩一类技术，让模型从提案跟到部署，并记住已经定过的设计 |
| 评估循环 | 用单元测试、延迟目标或风格规范自动检查输出，改进要能被衡量 |

这四行是指南对一类编码 agent 的描述，不是 Codex 某一个按钮的说明书。能对上 Codex 文档的，是后三行里的一部分：Best practices 写明用 `AGENTS.md` 保存稳定指令，用 MCP 连接外部系统，把重复工作做成 skills，再把稳定流程自动化；Prompting 写本地计划和把计划交到 Cloud；Code review 和 `/review` 提供审查；Models 页写 Ultra 会用子代理拆开复杂任务。指南表里的“遥测”要另接系统，见文末部署一节，Codex 文档没有把某一种日志产品写成内置功能。

指南还引用了 METR 的数据，时间必须照写：**as of August 2025**，领先模型可以连续完成 **2 小时 17 分钟**的工作，得到正确答案的把握大约是 **50%**；任务长度大约每七个月翻一倍；几年前模型大约只能做 30 秒的推理。这是指南里的 2025 年 8 月记录，不是 2026 年 12 月的能力声明。

指南接着写，在 OpenAI 看到的变化是：曾经要数周的工作改成数天交付，跨领域上手更快，写文档、找出相关测试、维护依赖、清理功能开关这类例行工作可以整段交给 Codex。它同时写：新问题或含糊问题的代码所有权仍在工程师，有些难题超过当前模型。本文把后半句当作每一张表的边界。

## 计划

指南认为计划慢，是因为可行性、工期和会碰到哪些系统，通常要工程师对照代码库来回改规格。它建议 agent 先读规格、对照代码、标出含糊处、拆成子任务或估计难度，并沿着调用路径指出涉及哪些服务。

| 交给 Codex | 人来审 | 人来负责 |
|---|---|---|
| 读规格和代码，列出相关目录、依赖和它认为不清楚的点 | 这些路径是否真的相关，估计有没有漏掉发布窗口、权限和数据迁移 | 做不做、先做哪一段、和谁的排期绑定 |

故事点和“不明显的风险”在指南的 Review 栏里，仍然要人判断。优先级、长期方向和取舍在 Own 栏。

Codex 里对应的是计划，不是替你排期。Best practices 写：任务复杂、含糊或一时说不清时，先让 Codex 做计划。Plan 模式用 `/plan` 或 Shift+Tab 打开，让 Codex 先收集上下文、提出澄清问题，再形成计划。Developer commands 写：`/plan` 后面可以带一句任务；选择 “Yes, clear context and implement” 会用完整计划开一个新会话，交接失败时保留当前会话。Prompting 的本地计划一节是另一条路：先让 Codex 写出重构计划，看完再改计划，而不是直接改代码。更长的多步工作，Best practices 指向 `PLANS.md` 这类执行计划模板。细节见 [Codex Plan 模式](./08-Codex-Plan模式-先出计划再动手.md)。

指南的起步清单是：先找那些“功能和源码要对齐”的流程，例如划定范围和建工单；从给工单打标签、去掉重复请求做起；熟悉之后再让 agent 在工单进入某个阶段时补子任务。指南没有写 Codex 已经内置某一家工单系统。Plugins 页写插件可以带 MCP 服务器，用来连接外部系统。没有打开过的工单产品，本文不写连接步骤。

本知识库写的示例：

```text
只读这个仓库，不要改文件。
对照 docs/spec.md 和当前代码，列出实现会碰到的模块、已有测试和说不清的行为。
每条都注明文件路径。信息不够就写“无法确认”，不要估计工期。
```

## 设计

指南把设计阶段的拖累写成三件事：脚手架和设计系统接入、稿面和实现不一致、来不及试第二个方案。它认为 agent 可以搭项目骨架、按设计标记生成组件草稿、把稿转成代码，并指出无障碍问题。人改的是组件是否符合设计系统、质量和无障碍，以及和现有系统能不能接上。设计系统、体验模式和信息架构的方向仍由人定。

| 交给 Codex | 人来审 | 人来负责 |
|---|---|---|
| 按现有组件的写法起一个原型，或把一张稿转成一版可运行的草稿 | 间距、文案、状态和键盘操作是否符合设计系统 | 用户路径、设计系统本身、这版体验要不要留下 |

Codex 侧能对上的是视觉输入，不是某一款设计软件。Prompting 写：任务依赖画面时，附上截图、图或别的图像，并指出要看的区域。Image generation 写：可以生成或修改界面素材、横幅和插图，并可以附参考图；CLI 里可以用 `$imagegen` 显式调用。指南的清单还写了用 MCP 接设计工具和组件库、用 TypeScript 把合法 props 定死。Plugins 页确认插件可以包含 MCP 服务器。本文没有打开某个设计工具的插件页，不写具体插件名。

本知识库写的示例：

```text
看附图里标出的工具栏。只新增一个「导出」按钮的静态原型，沿用仓库里现有按钮组件。
不要改数据请求。做完列出你复用了哪个组件，以及附图里你没看清的部分。
```

## 开发

指南把开发写成摩擦最大、agent 也最容易看见效果的一段：跨很多文件保持一致、按仓库习惯补错误处理和测试、修掉出现的构建错误、交出带说明的 diff。工程师从“把规格翻译成代码”改成说明行为、看架构影响、改关键路径上的逻辑。新抽象、横切的架构改动和含糊需求仍要人负责。

| 交给 Codex | 人来审 | 人来负责 |
|---|---|---|
| 规格已经写明的第一版实现、重复模式和配套测试 | diff 的范围、性能、安全和有没有悄悄扩大改动 | 新的抽象、跨服务的结构、需求本身还没定的部分 |

指南举的例子是 Cloudwalk 的工程师、产品、设计和运营每天用 Codex 把规格做成脚本、欺诈规则或微服务。这是指南里的例子。

Codex 里把“仓库习惯”放进 `AGENTS.md`，而不是每次提示重贴。AGENTS.md 文档写：Codex 开工前会读这些文件；全局一份，仓库里沿目录往下还可以再放，同一层只取一份，靠近当前目录的更具体。默认合计大约 32 KiB，超过就截断。Best practices 建议里面写清目录、怎么跑、构建测试和 lint、约定、禁止事项，以及怎样算做完；CLI 的 `/init` 可以起一稿，但要改成团队真实的做法。长任务怎么拆，见 [Codex 长任务工作流](../11-自动化与高级工作流/05-Codex长任务工作流.md)。

规格很长、可以拆开时，Models 页写 Ultra 会用子代理并行处理复杂任务的不同部分，并提醒大多数任务不需要 Ultra。Prompting 写：计划确认之后，可以把一个里程碑交到 Cloud；Cloud 任务跑在隔离环境里，agent 阶段默认不联网，除非你为环境打开。Codex Cloud 页写：可以从网页、手机或桌面端把编码任务交给云上，再回来看变更。

指南的清单是：从规格清楚的任务开始；让 agent 用计划工具或提交一份 `PLAN.md`；检查它执行的命令是否成功；迭代 `AGENTS.md`，把测试和 lint 写进去，让它能根据失败结果继续改。

本知识库写的示例：

```text
按 PLAN.md 的第 2 节实现，只改它点名的目录。
沿用 AGENTS.md 里的测试命令。命令失败就先停，把输出贴回来，不要换一套未写明的安装方式。
最后用三句话说明改了什么、没改什么、哪条测试跑过。
```

## 测试

指南认为测试难写、难维护，赶工期时又最先被砍。agent 可以根据需求和实现提出用例，并在代码变化时帮忙改测试。它特别写：生成代码变容易之后，测试更要充当行为的依据；agent 能跑测试并按结果改，所以高质量测试常常是让 agent 做功能的第一步。人要看测试有没有被写成空壳，agent 有没有权限跑、知不知道该跑哪一套。覆盖是否对准用户可见的行为，由人负责。

| 交给 Codex | 人来审 | 人来负责 |
|---|---|---|
| 按规格起草用例，或在另一个会话里写测试的第一稿 | 断言是否真的失败过、有没有跳过关键分支 | 哪些行为必须被钉住，哪些边缘情况值得专门做 |

指南的清单写：把写测试当成单独一步，并确认新测试在实现之前会失败；把覆盖率要求写进 `AGENTS.md`；告诉 agent 可以调用哪一个覆盖率工具。

Codex 文档里，Best practices 把测试命令放进 `AGENTS.md` 的“怎么跑”。这和指南的清单对得上。文档没有写一个名为“测试先行”的开关。分开会话是指南的建议，不是某个菜单项的名称。

本知识库写的示例：

```text
先不要改产品代码。
为「未登录访问账单页会跳到登录」补一条测试。写完只运行这一条，确认它现在失败，并把失败输出留在回复里。
```

## 审查

指南写，开发者平均每周花 2 到 5 小时做代码审查，团队常在深审和快速扫一眼之间取舍。它认为 agent 可以让每个 PR 至少有一轮一致的检查，并且不像传统静态分析那样只做规则匹配：可以执行一部分代码、看运行行为、跨文件追逻辑。前提是模型要针对高优先级缺陷来训练，反馈要短；又长又碎的意见会和吵闹的 lint 一样被忽略。

指南写，在 OpenAI，AI 审查让工程师更有把握没有把重大缺陷送进生产；审查不一定让 PR 变快，尤其是它真的找到问题时，但能拦住缺陷。Sansan 用 Codex review 看竞态、数据库关系和硬编码，是指南举的例子。

| 交给 Codex | 人来审 | 人来负责 |
|---|---|---|
| 合并前的第一轮审查，可以在请同事看之前多跑几次 | 结构是否符合本仓库的做法，行为是否就是需求 | 最终能不能合并、能不能部署 |

指南写得很直接：工程师把第一轮交给 agent，但最终审查和合并仍由人完成。

Codex 的本地审查命令在 Prompting 里：进入仓库后运行 `/review`，也可以写成 `/review` 再加关注点，例如边界和安全问题。Developer commands 的命令表里有 `/review`。配置参考写 `review_model` 可以单独指定 `/review` 使用的模型，不写就用当前会话模型。GitHub 上的云端审查是另一条：Code review 页写 GitHub code review 已正式提供，自动云端审查不要求你另建一套 cloud 环境；`@codex review` 的触发方式在 GitHub 集成页。AGENTS.md 文档写：要约束 GitHub 上的 Codex 审查，就在最靠近代码的 `AGENTS.md` 里加 `## Code Review Rules`，仓库级规则放根目录，服务级规则放子目录，并把格式和 lint 留给 CI。本地 `/review` 怎么用，见 [Codex 本地代码审查](../05-Git协作与代码审查/07-Codex本地代码审查-review命令与codex-review.md)。

指南建议先收集一批工程师做过的高质量 PR（含改动和评论）当作评估集，选在代码审查上训练过的产品，并定义怎样算审查质量。它推荐用 PR 评论上的反应作为低摩擦标记。这是指南的衡量建议，不是 Codex 文档里的指标名称。

本知识库写的示例：

```text
/review 只看这次 diff。
指出会改变用户可见行为或数据写入的问题，并给出文件和行。
风格偏好如果 CI 已经会报，就不要重复。没有发现就写没有发现，不要为了凑数提建议。
```

## 文档

指南认为文档落后，是因为知识在个人手里，补文档又会占用做产品的时间。agent 可以按代码总结模块、用 mermaid 画系统关系，并在做功能时顺手改文档。指南写，把“需要时更新文档”放进 `AGENTS.md`，就不用每次提示再重复。它也写，agent 可以通过 SDK 放进发布流程，例如让它读这次发布包含的提交并写出变更摘要。这是指南举的做法。

| 交给 Codex | 人来审 | 人来负责 |
|---|---|---|
| 文件和模块的第一遍说明、输入输出、依赖列表、PR 变更的短摘要 | 核心服务概述、对外 API、运行手册和架构页里的事实 | 文档结构、模板，以及对外或涉及法务、合规、品牌的文本 |

Codex 文档里，AGENTS.md 可以携带仓库约定，所以“改完相关行为时更新哪一份文档”可以写在里面。生成给人看的文档、表格和 PDF 时，Work with files 写：要先给源数据、文件类型、结构和验收标准；桌面端可以在对话旁预览这些文件，CLI 没有那套预览。交付时怎么核对，见 [Codex 生成文档、表格、幻灯片和 PDF](../08-插件工作流/02-Codex文档交付工作流.md)。

Scheduled tasks 页写的是按时间或受支持的应用事件运行任务，并可以搭配 skills。它没有写“发布说明”这个模板。若要把指南里的发布摘要做成定时任务，只能说明你自己的提示和触发条件，不能说官方已经提供了发布说明任务。

本知识库写的示例：

```text
读 src/billing 和现有 docs/billing.md。
只更新文档里与本次 diff 不一致的句子，并在文末列出你改过的段落。
代码里看不出的产品原因保持原样，不要补故事。
```

## 部署与维护

指南把排障写成在日志、发布记录和基础设施变更之间来回切换。它建议用 MCP 把日志工具接到编码 agent，让同一次对话既能看某个端点的错误，又能回到代码和 git 历史。人要核对接下来的原因是否成立，并批准修复。新的事故、敏感的生产变更、模型没把握的情况，决定权在人。

| 交给 Codex | 人来审 | 人来负责 |
|---|---|---|
| 整理日志里的异常、标出可疑提交、起草热修复建议 | 诊断是否对得上时间线和权限 | 能不能改生产、要不要回滚、对外怎么说 |

指南举的例子是 Virgin Atlantic 用 Codex 的 VS Code 扩展，加上 Azure DevOps 和 Databricks 的 MCP，在 IDE 里把日志、代码和数据放在一起看。这是指南的例子，不是本文验证过的接入。

Codex 文档能对上的是两件分开的事。Best practices 写用 MCP 连接外部系统。Browser 页写：在 Codex Cloud 里可以打开 URL、操作页面并在云端浏览器里看结果；可重复的检查也可以让 Codex 跑无头 Playwright。这是在看一个已经跑起来的网页，不是在读你的日志产品。日志、部署系统和权限范围，指南要求人先定义。本文没有某个日志厂商的官方 Codex 页面，不写具体服务器参数。

本知识库写的示例：

```text
下面是一次 500 的请求 id 和前后 10 分钟的日志摘录。
只在仓库里找出可能写出这条错误的路径，给出文件和提交。
不要连接生产，不要建议直接改线上配置。
```

## 团队起步清单：先从哪两三个环节开始、怎么衡量

指南的七张清单可以各做各的。同时打开七个，通常意味着 `AGENTS.md`、权限和审查标准都还没稳定。按本文对过的 Codex 文档，下面三件已经有明确入口，适合作为第一批：

1. **计划。** 复杂任务用 `/plan`，计划没有被你改过之前不写代码。验收看它列出的路径是否存在，而不是看计划写得像不像。
2. **测试命令写进 `AGENTS.md`。** 先让 Codex 只跑你写明的那一条，并保留失败输出。验收看测试是不是在实现之前失败过，而不是看它生成了多少个测试文件。
3. **本地 `/review`。** 在请同事看之前跑一轮，要求只报行为和质量问题。验收可以先用指南的办法：给有用和无用的评论一个轻量标记，几周后看无用评论是否变少。

模型从哪一款开始，用 Best practices 2026-12-04 的写法：如果账号里有 GPT-6.2 Sol，多数任务先用它；改动跨多个包时再选 GPT-6.2 Astra。推理强度先用客户端给出的默认。这是模型页和最佳实践的建议，不是这篇团队指南里的句子。

先不要用下面这些当作第一批成果：

- 指南里 “as of August 2025” 的 2 小时 17 分。那不是你们仓库的交付时间。
- 没有评估集就比较“审查变快了”。指南写审查找到真问题时，PR 不一定更快。
- 把生产日志直接交给还没有权限说明的 MCP。指南把访问范围和批准修复放在人这边。

跑通两周、diff 和测试输出都有人看过之后，再考虑设计稿输入、文档预览和 Cloud 上的环境。Scheduled tasks 适合已经重复成功的提示，不适合还在改口径的流程。

## 参考资料

- [Building an AI-Native Engineering Team](https://learn.chatgpt.com/guides/build-ai-native-engineering-team)
- [Best practices](https://learn.chatgpt.com/guides/best-practices)
- [Developer commands](https://learn.chatgpt.com/docs/developer-commands)
- [Prompting](https://learn.chatgpt.com/docs/prompting)
- [Custom instructions with AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)
- [Code review](https://learn.chatgpt.com/docs/code-review)
- [Scheduled tasks](https://learn.chatgpt.com/docs/automations)
- [Codex Cloud](https://learn.chatgpt.com/docs/cloud)
- [Browser](https://learn.chatgpt.com/docs/browser)
- [Image generation](https://learn.chatgpt.com/docs/image-generation)
- [Build skills](https://learn.chatgpt.com/docs/build-skills)
- [Plugins](https://learn.chatgpt.com/docs/plugins)
- [Work with files](https://learn.chatgpt.com/docs/artifacts-viewer)
