---
id: codex-code-migrations
title: "Codex 做代码迁移：先盘点旧技术栈和对外契约，画出新旧映射，按兼容层或模块分阶段推进，每个检查点验证行为一致"
seo_title: "Codex 做代码迁移：盘点、新旧映射、分阶段推进与检查点验证"
description: "把项目从旧框架、旧运行时或旧构建系统迁到新技术栈，最怕一次大改写之后行为悄悄变了。本文按 OpenAI 官方用例 Run code migrations 和 Cookbook 的代码现代化指南，讲怎么让 Codex 先盘点迁移范围、画出新旧映射、选择分阶段策略，用 ExecPlan 记录决策和验证结果，并在每个检查点证明行为一致、保留回滚方案。"
lede: "迁移不是一次重写。先让 Codex 把旧系统摸清楚，再一小段一小段地换，每换一段都证明行为和原来一样。"
url: /guides/codex-code-migrations
status: published
section: guides
category: D-project-dev
topic: 代码修改与开发实战
content_type: 教程
source_tag: 官方功能
entry_tags: [App, CLI]
difficulty: 进阶
order: 10
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-13
date_modified: 2026-12-13
verified_on: 2026-12-13
models: [gpt-6.3-astra, gpt-6.2-sol]
official_ref: https://learn.chatgpt.com/use-cases/code-migrations
keywords: [Codex 代码迁移, Codex 技术栈迁移, ExecPlan, Codex 迁移检查点, Codex 行为一致性验证]
related: [cobol-legacy-migration, codex-upgrade-dependency, codex-goal-mode-long-running-work, codex-readonly-investigation]
howto: true
faq:
  - q: 可以让 Codex 一次性把整个项目重写到新框架吗？
    a: 官方用例不推荐这样做。它要求提出增量迁移计划，用兼容层或检查点代替一次大改写，按里程碑推进，每个里程碑后运行 lint、类型检查和针对性测试，验证失败就先修好再继续。
  - q: 迁移时能顺便改功能吗？
    a: 官方用例的要求是：除非迁移本身明确要求用户可见的变化，否则保持行为不变。确实必须改变的地方，要单独列出来说明。
  - q: ExecPlan 是什么？
    a: OpenAI Cookbook 把它称为执行计划，是一份代理可以照着交付系统改动的设计文档。它写清范围、为什么要做、分哪些步骤、怎样算完成，并在每次推进后更新进度、决策和验证结果。
  - q: 迁移适合用哪个模型？
    a: 官方用例的起始提示词建议模型是 gpt-6.3-astra，推理强度 medium。Model selection 页的软件工程表里，“Migrate an app or service”一行在更省用量时给 GPT-6.2 Sol · Medium，平衡时给 GPT-6.2 Sol · High，追求更高质量时给 GPT-6.3 Astra · Extra high。
---

# Codex 做代码迁移：先盘点旧技术栈和对外契约，画出新旧映射，按兼容层或模块分阶段推进，每个检查点验证行为一致

> 本文在线版：[codexguide.io/guides/codex-code-migrations](https://codexguide.io/guides/codex-code-migrations)

> 核对依据：2026-12-13 打开的 OpenAI 官方用例 [Run code migrations](https://learn.chatgpt.com/use-cases/code-migrations)、Cookbook [Modernizing your Codebase with Codex](https://developers.openai.com/cookbook/examples/codex/code_modernization)，以及 [Model selection](https://learn.chatgpt.com/docs/model-selection) 里 “Migrate an app or service” 一行。本文是方法整理，没有在真实项目里跑一次迁移，文中的提示词是按官方要求改写的示例，没有运行结果，没有配图。

换框架、换运行时、换构建系统，风险往往不在“新代码能不能跑”，而在旧系统里那些没人写下来的约定：某个路由的返回格式、某个字段的舍入方式、某个定时任务依赖的配置。一次大改写之后，这些问题常常要等到线上才暴露。

OpenAI 官方用例页 [Run code migrations](https://learn.chatgpt.com/use-cases/code-migrations) 给的做法是：让 Codex 把旧系统映射到新技术栈，按里程碑落地，每次切换前验证行为一致。Cookbook [Modernizing your Codebase with Codex](https://developers.openai.com/cookbook/examples/codex/code_modernization) 则用一个 COBOL 投资组合系统做例子，把现代化拆成围绕 ExecPlan 的几个阶段。

如果你的迁移对象是 COBOL 这类老代码，逐字节对比和行为基线的做法见 [Codex 迁移 COBOL 老代码](./09-Codex迁移COBOL老代码-逐字节对比守住业务行为.md)。只是升级某个依赖包，见 [安装或升级依赖](./07-安装或升级依赖-从package文件到兼容性确认.md)。

## 先说结论

- **先盘点，再动手。** 让 Codex 先列出旧系统的假设：路由、数据模型、认证、配置、构建工具、测试、部署，以及必须保留的对外契约。
- **画出新旧映射。** 旧概念对应新栈里的什么，哪些在新栈里没有直接对应，都要写出来。
- **分阶段推进。** 用兼容层、逐模块移植、branch-by-abstraction 或 strangler 式替换，不要一次大改写。
- **每个检查点验证。** 每个里程碑后运行能证明行为一致的最小验证，失败先修再继续。
- **保留退路。** 过渡完成之前，回滚或回退方案一直要能用。
- **把决策写下来。** 复杂迁移给每一部分建一个 ExecPlan，方便之后审查每一步为什么这么选。

## 适合哪些迁移

官方用例页说，适合的是从旧技术栈迁到新技术栈、需要改动框架、运行时、构建系统或平台约定的情况，以及需要兼容层、分阶段过渡、并在每个迁移检查点明确验证的团队。迁移范围可以包括路由、数据模型、配置、认证、后台任务、构建工具、部署、测试，甚至语言和框架约定本身。

它特别提到三种场景：离开旧框架、移植到新运行时、在产品必须继续运行的同时逐步替换一套技术栈。Cookbook 也说，它的方法可以换成任何旧技术栈，例如 Java 单体或 PL/SQL，只要系统里有旧程序、编排（作业、调度器、脚本）或共享数据源。

## 第一步：盘点迁移范围

官方用例的第一步是盘点迁移涉及的范围：旧依赖包、框架约定、路由、数据访问、认证、配置、构建工具、测试、部署假设，以及迁移后必须继续成立的对外契约。

可以先用只读方式让 Codex 做这件事，做法见 [只读调查怎么做](../03-项目理解与上下文/05-只读调查怎么做-先让Codex把项目摸清楚.md)。例如：

```text
先不要修改任何文件。请盘点这个项目迁移到 [目标技术栈] 时涉及的范围：
1. 旧依赖包和框架约定；
2. 路由、数据访问、认证和配置分别在哪里实现；
3. 构建工具、测试和部署方式；
4. 后台任务、定时任务和外部系统调用；
5. 必须保持不变的对外契约：接口、数据格式、命令行参数、文件格式。
每一项给出文件路径。代码里看不出来的约定（例如线上实际在用的配置）单独列出来，标成需要人工确认。
```

Cookbook 在盘点阶段也提醒，工程师要负责补上 Codex 无法从代码推断的内容，例如服务等级要求、运维背景和负责人，并确认哪些作业真的在生产环境运行。

## 第二步：画出新旧映射

盘点之后，官方用例要求让 Codex 把旧概念映射到目标技术栈，并指出哪些没有直接对应。没有直接对应的部分，往往就是迁移里最容易出错的地方，值得先讨论清楚再写代码。

```text
根据上面的盘点，做一张新旧映射表：
- 旧概念或旧实现；
- 新栈里的对应做法；
- 没有直接对应的，写明原因和可选方案；
- 每一项对对外契约有没有影响。
先不要改代码。
```

## 选择分阶段策略

官方用例列出了四种增量策略：

| 策略 | 大致做法 | 适合 |
|---|---|---|
| 兼容层 | 在新旧实现之间加一层转换，让调用方暂时不用改 | 调用方很多、不能同时切换时 |
| 逐模块移植 | 一次只迁一个模块，迁完验证再迁下一个 | 模块边界清楚的项目 |
| branch-by-abstraction | 先在旧实现前面加一层抽象，再在抽象后面逐步换成新实现 | 需要长期同时保留新旧实现时 |
| strangler 式替换 | 围绕一个边界，一次替换一块，直到旧系统被逐步取代 | 大系统、要持续对外服务时 |

这张表的“适合”一列是对四种策略的一般理解，用来帮助选择；官方页面只列出了策略名称。选哪种，可以让 Codex 结合盘点结果给出建议，再由你决定。

官方用例还要求：在迁移本身迫使出现可见变化之前，保持行为稳定；确实需要变化的地方，要明确列出来。

## 用 ExecPlan 记录迁移

官方用例页建议，让 Codex 执行复杂迁移时，为系统的每一部分创建一个 ExecPlan，确保每个决策和技术选型都被记录下来，之后可以审查。

Cookbook 围绕 ExecPlan 把现代化分成几个阶段：

| 阶段 | 目标 | 主要产出 |
|---|---|---|
| 0 | 约定计划怎么写 | `.agent` 目录下的 `AGENTS.md` 和 `PLANS.md`，说明 ExecPlan 什么时候建、放在哪里、必须有哪些章节 |
| 1 | 选一个范围可控的试点，建立第一份 ExecPlan | `pilot_execplan.md`：范围、为什么重要、步骤、怎样算完成 |
| 2 | 盘点和梳理试点流程 | 盘点文档：涉及的程序、作业、数据源、数据流和业务规则 |
| 3 | 设计目标形态，并定义怎么证明一致 | 目标设计文档、接口规范（例子里是 OpenAPI 文件）、验证和测试计划 |
| 4 | 实现并对比 | 新实现、对比测试、新旧并行运行的步骤 |
| 5 | 把试点变成可复用的做法 | 模板和在这个仓库里使用 Codex 的简短指南 |

Cookbook 的例子里有四类文档：ExecPlan 本身、试点流程的现状说明、目标设计、验证方案。放到一般的技术栈迁移里，可以按同样的思路，为每个迁移片段准备这几份材料。

Cookbook 给的 ExecPlan 更新提示词，大意是让 Codex 在 Progress 里标记已完成的部分，把新发现写进 Surprises and discoveries 和 Decision log，并保持计划对新来的人也可读。每次完成一块有意义的工作，就让 Codex 更新一次。

## 每个里程碑的最小验证

官方用例要求，每个里程碑之后运行能证明行为一致的最小验证：lint、类型检查、针对性测试、契约测试、冒烟测试，或者和旧路径并排对比。每个检查点之后，要审查 diff 和剩下的过渡风险，而不是等全部重写完再看。

Cookbook 的验证计划包括三部分：关键场景（至少一条正常路径和几个边界情况，以及每个场景要记录的输入输出）、一致性对比策略（怎样用同一份输入数据分别运行旧实现和新实现，比较哪些输出，差异怎么发现和分类）、测试脚手架。实现阶段，它让新旧实现用同一份输入并行运行，输出不一致时让 Codex 解释原因，并提出让新实现对齐旧行为的最小改动。

一个里程碑结束时，可以这样要求：

```text
这个里程碑的改动已经完成。请：
1. 运行 lint、类型检查和与本里程碑相关的测试，报告实际结果；
2. 如果有对外契约，运行契约测试，或说明用什么方式确认契约没变；
3. 列出本里程碑改动的文件，以及还没迁移的部分；
4. 说明回滚方式；
5. 更新 ExecPlan 的进度、决策记录和验证结果。
如果任何验证失败，先停下来说明原因，不要继续下一个里程碑。
```

## 回滚与回退

官方用例的起始提示词要求：在过渡完成之前，回滚或回退方案要一直保持可见；验证失败就先修好再继续。分阶段策略本身也是为了让每一步都能退回：兼容层和抽象层让旧实现还能被调用，逐模块移植让没迁的模块继续按原来的方式运行。

每个里程碑结束后，在 ExecPlan 里写清楚：这一步怎么退回，退回后哪些数据或配置需要一起恢复。

## 配合官方 Skill、Goal 和 Worktree

官方用例页关联了三个 Skill：

- `$security-best-practices`：合并前检查有风险的迁移、依赖变更和暴露面。
- `$gh-fix-ci`：每个迁移里程碑之后处理失败的 CI，不把清理留到最后。
- `$aspnet-core`：迁移涉及 ASP.NET Core 的应用模型、`Program.cs`、中间件、测试、性能或版本升级时，使用框架专门的指导。

长时间运行的迁移片段，官方用例建议用 [Goal](../11-自动化与高级工作流/08-Codex使用Goal模式运行长任务.md) 引导 Codex：设定清楚的结束状态、一致性检查、回滚预期和停止条件。如果用的是 GPT-6.3 Astra，还可以了解 [Persistent mode](../11-自动化与高级工作流/18-Codex-Persistent-mode怎么用-GPT-6.3-Astra开启无穷按钮-persistent与goal及Resting等待.md)。

用例页还关联了桌面端的 Worktree。迁移期间主线还要继续修 bug 时，可以把迁移放在单独的 worktree 里做，见 [Codex 用 Worktree 并行运行多个任务](../11-自动化与高级工作流/10-Codex用Worktree并行运行多个任务.md)。

## 起始提示词拆解与建议模型

官方用例页给出的起始提示词标题是 “Migrate With Guardrails”，要求如下：

- 先盘点旧系统的假设：路由、数据模型、认证、配置、构建工具、测试、部署和对外契约。
- 把旧栈映射到新栈，指出没有直接对应的部分。
- 提出增量迁移计划，用兼容层或检查点代替一次大改写。
- 除非迁移明确要求用户可见的变化，否则保持行为不变。
- 按里程碑推进，每个里程碑后运行 lint、类型检查和针对性测试。
- 过渡完成前，回滚或回退方案保持可见。
- 验证失败就先修好再继续。
- 从梳理迁移范围和提出检查点计划开始。

可以直接把这段要求翻成中文，替换其中的旧栈和新栈名称，再补上你项目里的验证命令。提示词最后一句要求“先梳理范围、提出检查点计划”，所以第一次回复应该是盘点和计划，而不是改好的代码。

模型方面，这个起始提示词建议 `gpt-6.3-astra`、推理强度 medium。Model selection 页的软件工程表里，“Migrate an app or service” 一行按优先级给出：更省用量用 GPT-6.2 Sol · Medium，平衡用 GPT-6.2 Sol · High，追求更高质量用 GPT-6.3 Astra · Extra high。模型怎么选见 [Codex 模型怎么选](../10-配置模型与权限安全/01-Codex模型怎么选-推理强度Low-Medium-High有什么区别.md)。

## 相关阅读

- [Codex 迁移 COBOL 老代码](./09-Codex迁移COBOL老代码-逐字节对比守住业务行为.md)
- [安装或升级依赖](./07-安装或升级依赖-从package文件到兼容性确认.md)
- [Codex 使用 Goal 模式运行长任务](../11-自动化与高级工作流/08-Codex使用Goal模式运行长任务.md)
- [只读调查怎么做](../03-项目理解与上下文/05-只读调查怎么做-先让Codex把项目摸清楚.md)

## 参考资料

- [Run code migrations](https://learn.chatgpt.com/use-cases/code-migrations)
- [Modernizing your Codebase with Codex](https://developers.openai.com/cookbook/examples/codex/code_modernization)
- [Using PLANS.md for multi-hour problem solving](https://developers.openai.com/cookbook/articles/codex_exec_plans)
- [Model selection](https://learn.chatgpt.com/docs/model-selection)
