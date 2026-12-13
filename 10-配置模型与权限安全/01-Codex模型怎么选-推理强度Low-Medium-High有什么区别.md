---
id: model-reasoning-effort
title: Codex 模型怎么选：GPT-6.2 Sol 起步、复杂项目试 GPT-6.3 Astra，以及 GPT-5.6 Sol、Terra 退役后旧线程怎么处理
seo_title: Codex 模型怎么选：GPT-6.2 Sol、GPT-6.3 Astra、推理强度和速度档
description: 打开 Codex 模型菜单时，先看任务落在官方哪一组起步组合里。本文按现行 Models 与 Model selection 说明：多数任务从 GPT-6.2 Sol 开始，复杂项目在选择器里能看到 GPT-6.3 Astra 时优先试用；同步更新 8 组起步组合、模型强项排序和推理强度建议，并保留 GPT-5.6 Sol、Terra 离开选择器后旧线程的处理说明。
lede: 多数任务先试 GPT-6.2 Sol，复杂项目在选择器里能看到 GPT-6.3 Astra 时先试它。GPT-5.6 Sol 和 Terra 已从大多数人的选择器里移除。
url: /guides/codex-model-reasoning-effort
status: published
section: guides
category: F-config-model-security
topic: 配置、模型与权限
content_type: 参考
source_tag: 官方功能
entry_tags: [App, CLI, IDE, Cloud, ChatGPT Work]
difficulty: 进阶
order: 1
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-08-19
date_modified: 2026-12-13
verified_on: 2026-12-13
tested_cli_version: 0.169.1
models: [gpt-6.3-astra, gpt-6.2-astra, gpt-6.2-sol, gpt-6.1-terra, gpt-6.1-sol, gpt-6-luna, gpt-6-astra]
official_ref: https://learn.chatgpt.com/docs/models
keywords: [Codex 模型怎么选, GPT-6.2 Sol, GPT-6.3 Astra, 推理强度, Codex 起步组合, GPT-5.6 退役]
related: [codex-gpt-6-3-astra, codex-gpt-6-2-astra-sol, usage-limits-credits, codex-prompting-gpt-6-2, codex-gpt-6-1-terra]
faq:
  - q: GPT-5.6 Sol 或 Terra 的旧线程会怎样？
    a: Models 页写，2026-12-02 起 Codex 已对大多数用户从选择器移除这两款。从 12 月 23 日起，受影响线程在你下次发送消息时自动切换：GPT-5.6 Sol 到 GPT-6.2 Sol，GPT-5.6 Terra 到 GPT-6.1 Terra。Daybreak Blue 和有阿联酋推理驻留要求的工作区见 Model Release Notes，不按这条对应关系理解。
  - q: Ultrafast 是推理强度吗？
    a: 不是。推理强度在桌面端是轻度、中、高、极高（官方 Light、Medium、High、Extra High）。Ultrafast 是速度档，按更高倍率消耗额度，而且只对部分套餐和模型开放。Ultra 又是另一档，用来派子代理，不要和 Ultrafast 混用。倍数见用量额度一文，这篇不抄表。
  - q: 把推理强度调高会更快吗？
    a: 通常不会。更高的推理强度花更长时间，也用更多 token。想缩短等待，要看速度档里的 Fast，或符合资格时的 Ultrafast。
  - q: 日常写代码现在用哪一款？
    a: 2026-12-13 的 Model selection 页写：多数任务从 GPT-6.2 Sol 开始；在现有代码库里修 bug、加功能，起步组合是 GPT-6.2 Sol 加 Medium。选择器里有 GPT-6.3 Astra 时，复杂项目可以试用它。小而重复用 GPT-6 Luna。视觉推理、浏览器或桌面操作可用 GPT-6.1 Terra。
---

# Codex 模型怎么选：GPT-6.2 Sol 起步、复杂项目试 GPT-6.3 Astra，以及 GPT-5.6 Sol、Terra 退役后旧线程怎么处理

> 本文在线版：[codexguide.io/guides/codex-model-reasoning-effort](https://codexguide.io/guides/codex-model-reasoning-effort)

> 核对依据：2026-12-13 重新打开 [Models](https://learn.chatgpt.com/docs/models)、[Model selection](https://learn.chatgpt.com/docs/model-selection) 和 [Pricing](https://learn.chatgpt.com/docs/pricing)。Model selection 页的模型介绍第一条是 GPT-6.3 Astra（Coding, design, and research），起步组合第 6–8 条是 GPT-6.3 Astra 的 Low、Medium、Extra high，模型强项表六类都把 GPT-6.3 Astra 排第一。Models 页仍有「GPT-5.6 Sol and Terra retirement」一节，日期和对应关系与 2026-12-06 的记录一致。谁能用、怎么切换、Enterprise 怎么打开，见 [Codex 用 GPT-6.2 Astra 和 Sol](./29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md)；GPT-6.3 Astra 本身见 [Codex 用 GPT-6.3 Astra](./36-Codex用GPT-6.3-Astra-切换方法-CLI-0.177.3默认模型-3倍用量与音频视频理解.md)。倍率、5 小时估算和「觉得被多扣」见 [用量额度](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)。2026-11-18 在 Linux 的 `codex-cli 0.169.1` 上核对 `-m` 的记录仍留在「写进配置」。这次没有重跑 CLI，也没有登录。原有两张截图保留，没有新增图片。

## 先说结论

打开模型菜单时，先看任务落在官方的哪一组起步组合里，再决定要不要往上加推理强度。2026-12-13 的 [Model selection](https://learn.chatgpt.com/docs/model-selection) 写：ChatGPT Work 或 Codex 的多数任务从 GPT-6.2 Sol 开始；如果 GPT-6.3 Astra 出现在模型选择器里，复杂项目可以试用它，例如让它按设计稿做一个页面，并在应用里测试效果；小而重复的任务用 GPT-6 Luna，尤其是经常运行的简单自动化；需要视觉推理，例如在浏览器或桌面应用里操作时，选 GPT-6.1 Terra。

GPT-6.2 谁能用、App 和 CLI 怎么切、Ultrafast 的套餐资格，这篇不重复，只保留选择表、组合和速度档。GPT-6.3 Astra 的切换方法和用量见 [Codex 用 GPT-6.3 Astra](./36-Codex用GPT-6.3-Astra-切换方法-CLI-0.177.3默认模型-3倍用量与音频视频理解.md)。GPT-5.5 的退役规则单独写在后面，不和 GPT-5.6 放在同一节里。

**我的用法**会这样分。下面这一列是使用建议，官方起步组合在后面单独一张表里：

- 日常改代码、补测试、常规调试，用 GPT-6.2 Sol，推理强度先用客户端当前档。
- 修 bug、加功能，或要写一份给人审的文档，对照官方组合可以用 GPT-6.2 Sol + 中（Medium）。
- 跨模块调试、方案取舍、正确性复核，把 GPT-6.2 Sol 升到高或极高；仍然缺关键判断，且选择器里有 GPT-6.3 Astra 时，再换它。
- 根据材料写说明、看截图和图表、在桌面应用里改记录、改完能核对的小修复，先试 GPT-6.1 Terra + 中。
- 小改动、抽字段，用 GPT-6 Luna + 轻度。要在多个应用里找更新、在约束清楚时排优先级，Luna 可以用到极高。
- 最难的端到端工作用 GPT-6.3 Astra。简报已经写清楚、要按现有风格和约定做成成品时，官方组合从轻度起步。

这套选法看的是完成一次任务的总成本，返工也算在里面。

## GPT-5.6 Sol 和 Terra：选择器与旧线程

[Models](https://learn.chatgpt.com/docs/models) 有一节「GPT-5.6 Sol and Terra retirement」，原文是：

- 2026-12-02，Codex 已对大多数用户从模型选择器中移除 GPT-5.6 Sol 和 GPT-5.6 Terra。
- 从 12 月 23 日起，受影响的线程在你下次发送消息时自动切换模型。
- 对应关系是：GPT-5.6 Sol → GPT-6.2 Sol，GPT-5.6 Terra → GPT-6.1 Terra。
- 例外见 [Model Release Notes](https://help.openai.com/en/articles/9624314-model-release-notes)。

2026-12-06 打开的 Model Release Notes 显示 “Updated: 3 days ago”。其中日期标为 November 23, 2026 的一节 “Upcoming retirement of GPT-5.6 Sol and Terra” 写：目标是在 12 月 23 日让 GPT-5.6 Sol 从 Chat 退役，并让 GPT-5.6 Sol 和 Terra 从 ChatGPT Work 和 Codex 退役。GPT-5.6 Luna 会继续留在 Work 和 Codex。12 月 23 日之后，GPT-5.6 Sol 仍可通过 Daybreak Blue 使用。有阿联酋推理驻留要求的工作区，目前仍保留 GPT-5.6 Terra。

Models 页写的是「大多数用户」和「受影响线程」。Release Notes 写的是 Daybreak Blue 与阿联酋推理驻留这两条例外。两页都打开了，不把例外扩大到页面没写的套餐或地区。这篇没有 Daybreak Blue 账号，也没有阿联酋推理驻留的工作区，没有在选择器里复现移除或自动切换。

GPT-5.5 的退役日期、替代模型和 API Key 例外在后面单独一节。不要把 5.5 的「API Key 会话不受影响」抄到 5.6 上。Models 页的 5.6 这一节没有写 API Key 例外。

## 先分清三个开关：模型、推理强度、速度

Codex 的高级菜单里有三组设置。它们各管一件事。

- **模型**决定能力、速度和基础消耗的大致区间。
- **推理强度**决定模型在这一题上投入多少计算。档位越高，复杂任务可能做得越好，但也更慢、更费 token。桌面端、Work 网页和 IDE 扩展里，低档叫 Light；CLI 里叫 Low。往上是 Medium、High、Extra High。2026-10 的中文桌面端把这四档显示为轻度、中、高、极高。这次没有新的中文菜单截图，界面用词以你现在的客户端为准。
- **速度**是用更多额度换更快出 token。Pricing 把速度分成 Fast 和 Ultrafast。Fast 表里列有 GPT-6.3 Astra、GPT-6.2 Astra、GPT-6.2 Sol、GPT-6.1 Sol、GPT-6.1 Terra、GPT-6 Astra、GPT-6 Sol 和 GPT-6 Luna。Ultrafast 表里列有 GPT-6.2 两款、GPT-6 Astra 和 GPT-6.1 Sol。倍数、套餐资格和截止日期不在这篇重抄，见 [用量额度](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)。

另外还有两个名字，不要和速度档叠在一起：

- **Max** 给当前模型更多时间，在单次任务里把推理做深。深度比速度和用量更重要时再用。
- **Ultra** 用子代理把能拆开的工作并行做。GPT-6 Luna 支持到 Max，不支持 Ultra。CLI 里先 `/model` 选模型，再选 More reasoning… 看它有没有 Max 或 Ultra。桌面端滑杆里看不到 Ultra 时，官方写的路径是 Settings > Configuration，打开 Ultra in model picker slider。

任务只是返回得慢，去看速度档。把推理强度调高，通常会让它想得更久。Fast、Ultrafast 的倍数和日期见 [用量额度](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)。

## GPT-6.3 Astra、GPT-6.2 Sol、Terra、Luna 分别适合什么

下面这张菜单截图是 2026 年 10 月拍摄的，属于 GPT-6.1 时代，画面里还没有 GPT-6.2 和 GPT-6.3 Astra。本文沿用原图，没有换图。

![图一 2026-10 拍摄的 Codex 桌面端模型菜单，属于 GPT-6.1 时代，画面里还没有 GPT-6.2 和 GPT-6.3 Astra](../图片素材/10-配置模型与权限安全/01-Codex模型怎么选-推理强度Low-Medium-High有什么区别/图一.png)

> 图注：2026 年 10 月拍摄，属于 GPT-6.1 时代。画面里还没有 GPT-6.2，也没有 GPT-6.3 Astra。

Models 页的推荐模型和 Model selection 页的模型介绍，当前是这四款：

| 模型 | 更适合 | 官方还写了什么 |
|---|---|---|
| GPT-6.3 Astra | 编码、设计和科研：扩展已有应用、把草图变成 3D 模型、用代码检验研究的假设 | Models 页写，选择器里有它时，代码、应用或研究中要求高的工作选它。推理强度可以先用 Light（配置里写 `low`）做一遍快速尝试。详情卡写 Codex 入口是 App 和 CLI |
| GPT-6.2 Sol | 日常工作：编写和测试代码、起草文档、把几份材料收成计划 | Models 页写，要加大 GPT-6.3 Astra 或 GPT-6.2 Sol 的上下文窗口，在 `config.toml` 里设置 `model_context_window`，两款都最多支持 872,000 token。Pricing 的 credits 单价低于 Astra，数字见下一节 |
| GPT-6.1 Terra | 日常写作和视觉：看懂图片和屏幕、在支持的应用里完成目标明确的操作、范围明确的修复 | 需要 Codex CLI 0.159.0 或更高。详情卡没有列 IDE 扩展。不支持阿联酋推理驻留 |
| GPT-6 Luna | 结果已经写清楚的重复工作：抽取、分类、转换、结构化摘要 | 推理强度最多到 Max，没有 Ultra |

Model selection 页按工作类型给了一列从强到弱的顺序。2026-12-13 打开时，3D 与设计、软件工程、数据分析、做交付物、电脑操作、研究决策，六行都是：GPT-6.3 Astra，GPT-6.2 Sol，GPT-6.1 Terra，GPT-6 Luna。页面说明这些评分是根据基准和任务评审得出的估计；其中 3D 与设计一行的 GPT-6.3 Astra，以及做交付物、电脑操作两行的 GPT-6.3 Astra，标了 estimate。本文不展开分数。

这张表没有 GPT-6.2 Astra、GPT-6.1 Sol，也没有 GPT-6 Astra。GPT-6.2 Astra 在 Models 页的 “Additional models” 下，描述为较早的 Astra 模型，用于复杂的编码和研究任务。这几款仍出现在 Pricing 里。菜单里看得到，就可以继续用；新任务的起点按上面四款选。GPT-6.1 Sol 的 credits 单价和 GPT-6.2 Sol 相同，Model selection 的修 bug、加功能组合已经改到 GPT-6.2 Sol。

2026-12-13 的 Pricing 在 Feature availability 里写：GPT-6.3 Astra 和 GPT-6.2 Sol 在 Plus、Pro、Business、Enterprise 和 Edu 上可用，入口是 ChatGPT Work 和 Codex app、CLI；GPT-6.3 Astra 正在逐步推出，可以在模型选择器或 Codex CLI 的 `/model` 里查看自己能用哪些模型；受管理工作区的访问取决于工作区模型设置。工作区模型页面写，GPT-6.2 Astra 和 GPT-6.2 Sol 在 Enterprise 和 Edu 发布时默认关闭；从 GPT-6.3 Astra 开始，已有家族的新版本在管理员不做修改时，发布后只有能用这个家族任一较早版本的角色能用，例如能用 GPT-6.2 Astra 的角色会自动获得 GPT-6.3 Astra。GPT-6.1 Sol 在 Enterprise 和 Edu 同样默认关闭，直到管理员打开。菜单里没有的模型，不要写进 `config.toml`。GPT-6 Sol、GPT-6 Luna、GPT-6 Astra 的工作区默认开关，这次打开的 Pricing 正文没有逐条写出，以工作区模型文档和菜单里实际看得到的为准。打开方式和 Ultrafast 的额外权限见 [GPT-6.2 一文](./29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md)。

## 性价比：credits 单价

按 Pricing 页，Standard 速度下每 100 万 token 的 credits 单价如下。这六行是 2026-11-18 抄下的。2026-12-06 和 2026-12-13 再打开同一页，这六行数字没有变化；2026-12-13 的表里还有 GPT-6.3 Astra 一行。5 小时消息估算、Fast／Ultrafast 倍数和美元单价不在这里重抄，见 [GPT-6.2 一文](./29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md) 和 [用量额度](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)。

| 模型 | 输入 | 缓存输入 | 输出 |
|---|---:|---:|---:|
| GPT-6.3 Astra | 200 | 10 | 1,000 |
| GPT-6.2 Astra | 200 | 10 | 1,000 |
| GPT-6 Astra | 250 | 25 | 1,250 |
| GPT-6.2 Sol | 50 | 2.5 | 250 |
| GPT-6.1 Sol | 50 | 2.5 | 250 |
| GPT-6.1 Terra | 25 | 1.25 | 125 |
| GPT-6 Luna | 2.5 | 0.25 | 12.5 |

GPT-6.2 Sol 和 GPT-6.1 Sol 的 credits 单价相同。GPT-6.3 Astra 和 GPT-6.2 Astra 的 credits 单价相同，都低于 GPT-6 Astra。Luna 的输入和输出单价是 GPT-6.2 Sol 的二十分之一，Terra 是 Sol 的一半。单价只说明 token 贵不贵。推理强度、上下文、工具调用、输出长度和失败重试都会改变一次任务的消耗。

> 一次可用结果的总成本 = 模型消耗 + 重试次数 + 人工复核时间 + 出错风险。

这是使用时的算法，不是官方公式。Luna 一次做对，当然划算。它连续跑偏、而 GPT-6.2 Sol 一次通过测试时，Sol 更省。

速度档另计。Pricing 有 Fast 和 Ultrafast 两张倍率表。倍数、套餐资格和截止日期以那一页和 [用量额度](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md) 为准，这篇不抄表。生成速度和计费倍数不是同一列数字。

## 推理强度怎么选，以及官方的 8 组起步组合

Models 页写：GPT-6.3 Astra 可以先用 Light（配置里的 `low`）做一遍快速尝试；GPT-6.2 Sol 从客户端当前档起步，再按任务调整。Luna 从 High 起步。GPT-6 Astra 从 Light（配置里的 `low`）起步。结果不够再逐级上调。不同代模型的同名档位不能直接对比。

桌面端的四档仍是轻度、中、高、极高。下图是仓库里原有的推理强度滑杆截图，不是 2026-11 或 2026-12 新截的界面。

![图二 Codex 桌面端推理强度滑杆示意：轻度、中、高、极高。沿用仓库里原有的截图](../图片素材/10-配置模型与权限安全/01-Codex模型怎么选-推理强度Low-Medium-High有什么区别/图二.png)

> 图注：仓库里原有的推理强度滑杆截图，沿用，这次没有重拍。它不代表当前版本的界面。

| 档位（界面 / 官方） | 适合的任务 | 什么时候不该用 |
|---|---|---|
| 轻度 / Light（CLI 为 Low） | 搜索文件、解释一段代码、范围写死的机械修改 | 任务包含多个依赖或隐含约束 |
| 中 / Medium | 需要一些规划，同时还要顾速度 | 已经出现互相冲突的根因 |
| 高 / High | 追查逻辑、核对假设、处理边界；指南里还包括跨系统追一个原因 | 验收标准很清楚、修改只是重复劳动 |
| 极高 / Extra High | 多步骤、多来源，或几个原因可能互相影响 | 当作每天的默认档 |

GPT-6.2 指南把 Medium、High、Extra High 写成调查深度，见 [提示词怎么写给 GPT-6.2](../02-核心概念与任务方法/10-Codex提示词怎么写给GPT-6.2-推理强度-子代理-视觉参考与精简AGENTS.md.md)。目标、上下文、边界和验收仍见 [提示词怎么写](../02-核心概念与任务方法/09-Codex提示词怎么写-目标上下文边界与官方示例.md)。

### 官方 8 组

2026-12-13 再打开 Model selection，第 1–5 组与之前一致，第 6–8 组已经换成 GPT-6.3 Astra，对应的工作也和原来不同。页面把它们当作起点，并要求用同一份输入比较，保留仍然达到质量线的最轻设置。页面还说明，选择器里显示 Light 时，就用它对应下面建议里的 Low。

| 官方组合 | 对应的工作 |
|---|---|
| GPT-6 Luna · Low | 小改文件、抽取字段，预期结果已经清楚 |
| GPT-6 Luna · Extra high | 在多个应用里找更新、排后续事项的优先级、在清楚约束下解决问题 |
| GPT-6.1 Terra · Medium | 在桌面应用里导航、更新记录、做你能核对的小修复 |
| GPT-6.2 Sol · Medium | 在现有代码库里修 bug、加功能，或起草给人审的文档 |
| GPT-6.2 Sol · Extra high | 多步骤任务，中途需要测试和修改 |
| GPT-6.3 Astra · Low | 把一份清楚的简报做成遵循现有风格和约定的成品 |
| GPT-6.3 Astra · Medium | 按设计稿修改应用，同时保持已有功能正常 |
| GPT-6.3 Astra · Extra high | 比较互相冲突的研究，检验哪些假设可能改变你的决定 |

同一页写：有条件时用同一份输入比较结果，保留仍然达到质量线的最轻设置。也可以在经常做的几项任务上，用同一模型试两个推理档，看哪一档更快得到能用的结果，包括你检查和修改所花的时间。写代码时跑回归测试、交互界面要在桌面和手机上再看一遍，是使用时的检查，不是这一页列出的步骤。比较时把返工时间算进去，再单独变一次推理强度，模型和输入保持不变。

### 我的用法

官方 8 组是起点。我自己的默认值放在 GPT-6.2 Sol，推理强度用客户端当前档；文档和跨文件调试再升到中或高。Luna 只留给「结果格式已经写在题目里」的工作。这列不是官方强制档位。

| 场景 | 我怎么选 | 什么时候升级 |
|---|---|---|
| 摘要、抽取、格式转换、批量改写 | GPT-6 Luna + 高 | 连续漏掉约束时换 GPT-6.2 Sol |
| 按材料写说明、看截图、在应用里改记录、小范围修复 | GPT-6.1 Terra + 中 | 改动跨模块，或两轮仍不通过测试时换 GPT-6.2 Sol |
| 日常功能、补测试、审 PR | GPT-6.2 Sol + 当前档或中 | 多步骤且要边测边改时升到极高 |
| 开放式、要权衡的难题 | 选择器里有 GPT-6.3 Astra 时用它，从轻度或中开始 | 结果不够再升；不要把 Ultrafast 当成推理档 |

## 把规划和执行分开

强模型做少量高价值判断，便宜模型执行已经说清楚的步骤。这是使用建议。

1. 用 GPT-6.2 Sol，推理强度调到高，只输出计划、风险、受影响文件和验收条件，先不改代码。
2. 人工确认计划。边界已经写死的步骤交给 GPT-6 Luna + 高。
3. 批量改名、摘要、变更说明初稿，同样交给 Luna。
4. 改完后，再用 GPT-6.2 Sol 做一次只读复核。

规划时可以用：

```text
先不要修改文件。请分析这个需求涉及的代码路径，列出：
1. 需要修改的文件和原因；
2. 实施顺序；
3. 每一步的验收条件；
4. 可能的回归风险和测试方案。
计划中不要使用“视情况而定”。遇到不确定的信息，写明要先验证什么。
```

执行时把已经确认的计划当成约束：

```text
按下面已经确认的计划执行。只处理第 2、3 步，不扩大范围。
完成后运行计划中指定的测试，并报告实际结果。
如果计划与代码现状冲突，停止修改并说明冲突。
```

仓库级实现如果还要频繁重新规划，直接让 GPT-6.2 Sol 做完往往更省。能拆开的调查可以交给子代理，机制见 [Codex 使用 Subagents 并行处理任务](../11-自动化与高级工作流/09-Codex使用Subagents并行处理任务.md)。

## 写进配置

桌面端、CLI 和 IDE 扩展读同一份 `config.toml`。Models 页给 app 或 CLI 的示例是：

```toml
model = "gpt-6.2-sol"
```

同一段写明：这份配置还要给 IDE 扩展用时，改选每个客户端都能用的模型（2026-12-13 的页面没有再举例具体模型）。GPT-6.2 的详情卡把 Codex 入口写成 App 和 CLI。扩展菜单里没有 GPT-6.2 时，不要靠这行配置硬切。

推理强度按任务在客户端里调。需要写进配置时，字段仍是 `model_reasoning_effort`（例如 `"medium"`）。主要做写作、看图和电脑操作时：

```toml
model = "gpt-6.1-terra"
```

Terra 需要 Codex CLI 0.159.0 或更高。Free、Go，或专门做抽取和批量改写的配置：

```toml
model = "gpt-6-luna"
```

只对一次命令生效：

```bash
codex --model gpt-6.2-sol
codex exec -m gpt-6.2-sol "Review the current changes"
codex -m gpt-6.1-terra
```

2026-11-18 在 Linux 的 `codex-cli 0.169.1` 上，`--help` 有 `-m, --model`。未登录时，`-m gpt-6.2-sol` 和 `-m gpt-6.2-astra` 的启动摘要会打印对应模型名，请求随后因 401 结束，没有回复。`/model` 写在 Models 文档里，不在 `--help` 里。本文没有登录，没有交互菜单。

## GPT-5.5 退役：不要和 5.6 混在一节

这一节只写 GPT-5.5。GPT-5.6 Sol 和 Terra 的选择器移除、12 月 23 日的自动切换，以及 Daybreak Blue、阿联酋推理驻留的例外，见上面单独一节。

2026-12-06 的 Models 页仍写：2026 年 10 月 14 日中午 PDT（19:00 UTC）起，用 ChatGPT 登录的 Codex 不再提供 GPT-5.5。OpenAI API，以及用 API Key 认证的 Codex 会话，不受这次退役影响。

用 ChatGPT 登录时，页面给出的替代是：

- Plus、Pro、Business、Enterprise 和 Edu：在可用时选 GPT-6.2 Sol（`gpt-6.2-sol`）。2026-12-06 的记录写的是 GPT-6.1 Sol，2026-12-13 重新打开时页面已改为 GPT-6.2 Sol。
- Free 和 Go：在桌面端可用时选 GPT-6 Luna（`gpt-6-luna`）。

工作区默认、保存的模型设置、托管配置、自定义 Agent、定时任务和会选择模型的脚本里，如果还写着 `gpt-5.5`，换成账号能选到的模型。改完新开一个会话，用 `/status` 确认实际模型。这条例外只属于 GPT-5.5。不要把它理解成 GPT-5.6 Sol 或 Terra 的 API Key 会话也不受影响。

更长上下文要另设 `model_context_window`。2026-12-13 的 Models 页写，要在 Codex 里加大 GPT-6.3 Astra 或 GPT-6.2 Sol 的上下文窗口，在 `config.toml` 里设置 `model_context_window`，两款都最多支持 872,000 token。本文没有写过自己的 `model_context_window` 数值。

## 参考资料

- [Models - OpenAI Codex](https://learn.chatgpt.com/docs/models)
- [Model selection - OpenAI](https://learn.chatgpt.com/docs/model-selection)
- [Model Release Notes](https://help.openai.com/en/articles/9624314-model-release-notes)
- [Pricing - OpenAI Codex](https://learn.chatgpt.com/docs/pricing)
- [Speed - OpenAI Codex](https://learn.chatgpt.com/docs/agent-configuration/speed)
- [Changelog - OpenAI Codex](https://learn.chatgpt.com/codex/changelog)
- [Introducing GPT-6.2 Astra and Sol](https://openai.com/index/introducing-gpt-6-2-astra-sol/)
- [Config basics - OpenAI Codex](https://learn.chatgpt.com/docs/config-file/config-basic)
- [Subagents - OpenAI Codex](https://learn.chatgpt.com/docs/agent-configuration/subagents)
- [Codex 用 GPT-6.2 Astra 和 Sol](./29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md)
- [Codex 用量额度怎么看](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)
- [Codex 使用 GPT-6.1 Terra](./14-Codex使用GPT-6.1-Terra-适用任务-切换方法与额度.md)
- [Codex 用 GPT-6.3 Astra](./36-Codex用GPT-6.3-Astra-切换方法-CLI-0.177.3默认模型-3倍用量与音频视频理解.md)
- [Workspace model availability](https://learn.chatgpt.com/docs/enterprise/workspace-model-availability)
