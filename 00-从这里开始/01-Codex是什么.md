---
id: codex-shi-shen-me
title: "Codex 是什么：能力、工作方式与使用边界"
seo_title: "Codex 是什么：OpenAI 的 AI 编程助手能做什么、怎么用"
seo_description: "Codex 是 OpenAI 推出的 AI 编程助手，能在你授权的项目里读代码、改文件、跑命令，并用测试检查结果。讲清它和 ChatGPT、Cursor、Claude Code 的区别，免费账号能不能用、国内能不能用，以及新手怎么开始。"
description: "Codex 是 OpenAI 推出的 AI 编程助手，可以在你授权的项目里读取代码、修改文件、执行命令，并通过测试检查结果。本文讲清它的工作方式、和 ChatGPT、Cursor、Claude Code 的区别、要不要付费，以及新手怎么开始。"
lede: "Codex 是能在授权项目里读代码、改文件、跑命令的编程助手。套餐里包含它，不代表每个套餐的入口和模型相同。"
url: /guides/codex-shi-shen-me
status: published
section: guides
category: A-getting-started
topic: 认识、安装与环境
content_type: 解释
source_tag: 官方功能
entry_tags: [App, CLI, IDE, Cloud]
difficulty: 基础
order: 1
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-07-12
date_modified: 2026-12-04
verified_on: 2026-12-04
official_ref: https://learn.chatgpt.com/docs/quickstart
keywords: [Codex 是什么, OpenAI Codex, Codex 能做什么, Codex 免费吗, Codex 和 Claude Code 区别]
related: [codex-chatgpt-shared-usage-limits, codex-gpt-6-2-astra-sol, codex-gpt-5-6-sol-terra-retirement, codex-neng-zuo-shen-me, deng-lu-codex]
faq:
  - q: Codex 免费吗？
    a: Pricing 页列出 Free、Go、Plus、Pro、Business、Enterprise 和 Edu，llms.txt 的 Pricing 条目写这些套餐包含 Codex。Free 和 Go 的卡片写的是桌面应用里、Standard 速度的 GPT-6 Luna，并注明 subject to rollout。Plus 写了网页、CLI、IDE 扩展和 iOS。也可以不用套餐，改用 API key，按 API 价格计费。
  - q: 用 API key 登录能用哪些功能？
    a: Pricing 的 API Key 卡片写：可以用 CLI、SDK 或 IDE 扩展，没有 GitHub 代码审查、Slack 这类云端功能，可用模型跟随这把 key 能用的 API 模型，费用按 API 价格。Quickstart 另写也可以用 API key，有些功能可能不可用。
  - q: 现在的 Codex 和 2021 年的 OpenAI Codex 是一回事吗？
    a: 不是。OpenAI 2021 年 8 月 10 日的文章介绍的是把自然语言译成代码的 Codex 模型，并写它驱动了当时的 GitHub Copilot。同一页写这些模型已于 2023 年 3 月弃用，并注明那篇发布文已经过时。现在的 Codex 是编程助手产品。
  - q: Codex 在国内能直接用吗？
    a: 2026-12-04 打开的 supported countries 页面列出了 Taiwan，没有列出 China 或 Hong Kong。页面写，在名单之外访问或提供访问，可能导致账号被阻止或暂停。能否使用还要以你所在地区和账号为准。
---

# Codex 是什么：能力、工作方式与使用边界

> 本文在线版：[codexguide.io/guides/codex-shi-shen-me](https://codexguide.io/guides/codex-shi-shen-me)

> 核对依据：2026-12-04 打开的 [Pricing](https://learn.chatgpt.com/docs/pricing)、[Quickstart](https://learn.chatgpt.com/docs/quickstart)、[Models](https://learn.chatgpt.com/docs/models)、[llms.txt](https://learn.chatgpt.com/docs/llms.txt) 的 Pricing 条目、帮助中心 [Understanding ChatGPT and Codex usage limits](https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-usage-limits)、[Supported countries and territories](https://developers.openai.com/api/docs/supported-countries) 和 [OpenAI Codex（2021）](https://openai.com/index/openai-codex/)。没有登录，没有打开套餐或模型选择器，没有新增图片。

> 难度：基础
>
> 类型：概念与入门

## 先说结论

Codex 是 OpenAI 推出的 AI 编程助手，面向软件开发任务。它可以在你提供的项目和权限范围内读取文件、理解代码、修改内容、执行命令，并通过测试或其他检查验证结果。

先记住几个基本事实：

- **谁做的**：OpenAI。用 ChatGPT 账号登录就能用，也可以用 API key。
- **在哪里用**：ChatGPT 桌面端里的 Codex、Codex CLI、IDE 扩展，以及云端任务。Quickstart 写远程任务可以在网页或桌面端选择 **Work in**、**Cloud**，或在手机上打开 Codex。
- **要不要钱**：Pricing 页列出 Free、Go、Plus、Pro、Business、Enterprise 和 Edu。[llms.txt](https://learn.chatgpt.com/docs/llms.txt) 的 Pricing 条目写，Codex 包含在这些套餐里。Free 和 Go 的卡片写的是桌面应用里、Standard 速度的 GPT-6 Luna，并注明 subject to rollout；Plus 的卡片写了网页、CLI、IDE 扩展和 iOS。套餐不同，入口和模型不同，不是同一份额度。
- **适合做什么**：读懂项目、改代码、修 Bug、跑测试、写脚本和文档这类结果可以检查的开发任务。

2026 年 12 月还有两件和“能不能用、用哪一款”直接相关的变化。Pricing 页的第一句写 ChatGPT Work 和 Codex 共用定价、credits 和用量限制。帮助中心另一篇仍写 **Starting in December**：Plus、Pro 和 Business 的用量额度将在 ChatGPT 和 Codex 之间共用，按 token 计算，Instant 对话不计入；页面没有写日历日期，也没有写各套餐的 token 数。详见 [Codex 和 ChatGPT 用量合并](../10-配置模型与权限安全/20-Codex和ChatGPT用量合并-12月起共用额度按token计算.md)。同一时期，Codex 对大多数用户从选择器移除了 GPT-5.6 Sol 和 GPT-5.6 Terra，2026 年 12 月 23 日起受影响的旧线程会在下一次发消息时自动切换，见 [Codex 下线 GPT-5.6 Sol 和 Terra](../10-配置模型与权限安全/34-Codex下线GPT-5.6-Sol和Terra-12月23日旧线程自动切换与提前迁移.md)。当前日常编码可以先看 [GPT-6.2 Astra 和 Sol](../10-配置模型与权限安全/29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md)。

把它理解成“可以在项目里动手的编程助手”，比把它理解成“更会写代码的聊天机器人”准确。

两者最大的差别不在于回答得多聪明，而在于 Codex 可以围绕一个真实项目采取行动。行动也意味着风险，所以工作目录、沙箱、审批和版本控制都很重要。

![OpenAI 官方文档中的 Codex 概览](../图片素材/00-从这里开始/01-Codex是什么/01-OpenAI官方Codex概览.png)

> 图片来源：[OpenAI Codex 官方文档](https://learn.chatgpt.com/docs)。

## 这篇文章适合谁

如果你刚接触 Codex，还不确定它和普通 AI 对话有什么区别，可以从这里开始。

这篇文章不讲安装和复杂配置，只回答几个最先遇到的问题：Codex 是什么，它怎样完成任务，哪些事情适合交给它，以及为什么它修改了文件之后仍然需要人工检查。

## Codex 是怎样完成任务的

一次比较完整的 Codex 任务通常会经过下面这些步骤。

```mermaid
flowchart LR
    A["接收目标和限制"] --> B["读取项目与规则"]
    B --> C["分析问题和制定步骤"]
    C --> D["修改文件或调用工具"]
    D --> E["运行测试与检查"]
    E --> F["汇报结果、风险和剩余问题"]
```

这张图是工作方式示意，不代表每个任务都必须严格走完六步。一个只读问题可能在分析后直接回答；一个功能开发任务则可能多次往返于修改和测试之间。

Codex 会同时处理对话和项目材料，包括项目文件、命令行输出、测试结果以及你为仓库设置的规则。

### 1. 接收目标和限制

Codex 首先需要知道你想完成什么。只有一句“帮我优化一下”通常不够，因为“优化”可能指性能、结构、文案或界面。

更清楚的任务会说明目标、允许修改的范围，以及怎样才算完成。例如：只修改登录页面，不改后端接口；完成后运行现有测试，并说明还有哪些情况没有覆盖。

### 2. 读取项目和规则

Codex 可以读取你允许它访问的文件夹。它通常会先查看 README、依赖文件、目录结构、相关源码和测试，判断项目使用什么技术，以及应该从哪里动手。

仓库中的 `AGENTS.md` 也可以保存长期规则，比如常用命令、代码风格、禁止修改的目录和验证要求。

### 3. 修改文件或调用工具

确认方向后，Codex 可以编辑文件、执行终端命令、搜索代码，或者调用已经配置的工具。它能做多少，取决于当前使用入口和权限设置。

本地环境中的 Codex 通常在受控工作区里操作。访问工作区之外的目录、使用网络或执行风险较高的动作时，可能需要额外审批。

### 4. 验证结果

文件发生变化并不代表任务已经完成。可靠的结果还需要测试、构建、类型检查、页面检查或其他与项目匹配的验证方式。

如果项目没有测试，也要让 Codex说明它实际检查了什么。没有验证条件时，结论应当写成“已完成修改，但尚未经过完整验证”，而不是直接说问题已经解决。

## Codex 和普通 AI 对话有什么不同

| 对比项 | 普通 AI 对话 | Codex 任务 |
|---|---|---|
| 主要上下文 | 当前对话和你上传的内容 | 对话、项目文件、仓库规则和工具结果 |
| 常见输出 | 解释、建议、代码片段 | 文件修改、命令结果、测试结果和说明 |
| 是否能直接行动 | 通常以回答为主 | 可以在授权范围内操作项目 |
| 完成标准 | 回答是否有帮助 | 项目是否被正确修改并通过验证 |
| 需要关注的风险 | 信息是否准确 | 信息准确性、文件改动、权限和外部操作 |

这个区别也解释了为什么使用 Codex 时应该保持 Git 工作区清楚。你需要能够查看它改了哪些文件，必要时撤销修改，而不是只看最终回复写得是否顺畅。

## Codex 和 ChatGPT、Cursor、Claude Code 有什么区别

搜 Codex 的人，常常也在看另外几个工具。它们都能帮你写代码，但出发点不一样。

| 工具 | 出自 | 主要形态 | 更适合 |
|---|---|---|---|
| Codex | OpenAI | ChatGPT 桌面端里的 Codex、CLI、编辑器扩展、云端任务 | 把一个开发任务交出去，让它在项目里改文件、跑命令、给出验证结果 |
| ChatGPT 对话 | OpenAI | 网页和 App 里的对话 | 讨论思路、解释代码、写片段，由你自己复制到项目里 |
| Cursor | Anysphere | 基于 VS Code 的 AI 编辑器 | 习惯在编辑器里边写边问，需要补全和就地修改 |
| Claude Code | Anthropic | CLI、编辑器扩展、桌面和网页 | 和 Codex 类似的编程智能体，使用 Anthropic 的 Claude 模型 |

几点说明：

- Codex 和 ChatGPT 用的是同一个账号，但 ChatGPT 对话主要给建议，Codex 会直接在项目里动手。怎么在两者之间分工，可以看 [Chat、Work 和 Codex 怎么选](04-Chat-Work和Codex怎么选.md)。
- Cursor 是一个编辑器，Codex 是一个可以接入编辑器的助手。两者并不冲突，Codex 的扩展也可以装在 Cursor 里。
- Claude Code 和 Codex 是同一类工具，差别主要在模型、套餐和各自的配套功能。选哪个，最好拿自己的项目各试一个小任务再决定。

这张表只讲定位，不比较模型强弱。几家工具更新都很快，具体功能以各自官方文档为准。

## Codex 可以完成哪些任务

Codex 比较适合目标明确、结果可以检查的软件开发任务，例如：

- 阅读陌生项目并整理结构和运行方式。
- 实现一个范围清楚的小功能。
- 根据报错和日志查找 Bug 原因。
- 修改代码后运行测试、构建或类型检查。
- 补充测试、文档、脚本和配置。
- 阅读代码差异，检查明显的错误和风险。
- 协助完成 Git、Issue、Pull Request 等开发流程。

它也可以参与文档、研究和内容工作流，但那类任务更接近 ChatGPT Work 或文件处理场景。本知识库会把软件开发相关内容放在主线，把外部工具和非开发场景放到独立栏目。

## 哪些事情不能直接相信 Codex

Codex 能行动，并不等于它天然知道正确答案。

下面几类任务尤其需要谨慎：

- 需求本身含糊，却要求它自行决定产品逻辑。
- 没有测试和运行环境，却要求确认 Bug 已经修复。
- 直接操作生产环境、线上数据库或重要账号。
- 项目中存在密钥、客户数据或未脱敏文件。
- 大范围重构，但没有版本控制和回滚方案。
- 涉及安全、合规和业务责任的最终判断。

比较稳妥的做法是先限制范围，让 Codex说明计划，再查看差异并运行验证。权限不是开得越大越好，够当前任务使用即可。

## Codex 有哪些使用入口

OpenAI 当前的 Quickstart 把开发者入口写成 Codex CLI、Codex IDE 扩展，以及网页或 ChatGPT 桌面端里的 Cloud。桌面端要做软件开发时，从 ChatGPT 下拉菜单里选择 **Codex**。这些入口面对的是不同工作习惯。

![OpenAI Quickstart 中的使用入口](../图片素材/00-从这里开始/01-Codex是什么/02-官方Quickstart与使用入口.png)

> 图片来源：[OpenAI Quickstart](https://learn.chatgpt.com/docs/quickstart)。

- ChatGPT 桌面端里的 Codex 适合在项目、文件和多个任务之间切换，也方便查看执行过程。
- CLI 适合习惯终端、希望紧贴本地仓库工作的开发者。
- IDE 扩展适合一边阅读和编辑代码，一边让 Codex 处理当前项目。
- 云端任务适合把工作交给托管环境执行，具体能力取决于账号和环境配置。

第一次使用不需要同时掌握所有入口。先选择一个和日常工作最接近的方式，完成一次小任务，再考虑是否切换。

## 第一次可以这样使用

第一次打开项目时，我更建议先让 Codex 做只读理解，不要立刻要求它重构整个仓库。

可以从一个真实而克制的任务开始：

```text
请先阅读这个项目的 README、依赖文件和主要目录，不要修改任何文件。

告诉我：
1. 这个项目解决什么问题；
2. 使用了哪些主要技术；
3. 本地应该怎样启动；
4. 如果我要修改首页，最可能涉及哪些文件；
5. 目前还有哪些信息无法确认。
```

这不是所谓的万能提示词。它只是把第一次进入陌生项目时真正需要弄清楚的事情说完整了。

拿到回答后，可以自己打开 README 和依赖文件核对。确认 Codex 对项目的理解基本正确，再交给它一个小修改，例如改一段文字、修复一个可以复现的样式问题，或者补充一条测试。

## 新手常见误解

### Codex 会自动知道整个项目

不会。它需要读取文件，也会受到上下文、权限和时间限制。大型项目更应该告诉它先看哪些模块。

### Codex 修改了文件，任务就完成了

不一定。至少要查看差异，并运行与任务相关的测试或检查。

### 给足权限，Codex 就会做得更好

权限只决定它能访问和执行什么，不保证判断更正确。过大的权限反而会扩大误操作影响。

### 新手应该先安装很多插件

没有必要。先学会描述任务、检查修改和验证结果。等你发现某个流程反复出现，再学习 Skills、MCP 和插件会更自然。

## 常见问题

### Codex 免费吗？

可以不另买一项名为 Codex 的订阅。按 2026-12-04 的 [价格说明](https://learn.chatgpt.com/docs/pricing)，页面列出 Free、Go、Plus、Pro、Business、Enterprise 和 Edu。[文档索引](https://learn.chatgpt.com/docs/llms.txt) 对 Pricing 的说明是：Codex 包含在 ChatGPT 的 Free、Go、Plus、Pro、Business、Edu 或 Enterprise 套餐里。

包含的范围并不相同。Free 和 Go 的卡片写的是桌面应用里、Standard 速度的 GPT-6 Luna，并注明 subject to rollout。Plus 的卡片写 Codex 可在网页、CLI、IDE 扩展和 iOS 使用，并包含自动代码审查、Slack 这类云端集成。额度用完之后怎么办，以用量面板为准。Plus、Pro、Business 从 12 月起和 ChatGPT 共用额度的说法，见 [用量合并](../10-配置模型与权限安全/20-Codex和ChatGPT用量合并-12月起共用额度按token计算.md)。

也可以不用 ChatGPT 套餐，改用 API key 登录，按 API 价格计费。Pricing 的 API Key 卡片写：能用 CLI、SDK 和 IDE 扩展，没有 GitHub 代码审查、Slack 这类云端功能，模型范围跟随这把 key 可用的 API 模型。Quickstart 写也可以用 API key，并链到功能可用性，说明有些功能可能不可用。

### 不会编程能用 Codex 吗？

能用，但会比较吃力。Codex 会替你写代码、跑命令，可是需求说得清不清楚、结果对不对，最后还要你来判断。完全没有编程基础的话，建议先从改一个本地网页这种结果一眼能看出来的小任务开始。

### Codex 在国内能直接用吗？

2026-12-04 打开的 [支持国家和地区列表](https://developers.openai.com/api/docs/supported-countries) 列出了 Taiwan，没有列出 China，也没有列出 Hong Kong。页面写：在列出的国家和地区之外访问或提供访问，可能导致账号被阻止或暂停。名单会变，能否使用以该页和你的账号为准。本文没有用国内网络注册或登录。

### 现在的 Codex 和 2021 年的 OpenAI Codex 是一回事吗？

不是。OpenAI 在 2021 年 8 月 10 日发表的 [OpenAI Codex](https://openai.com/index/openai-codex/) 介绍的是一个把自然语言译成代码的模型，并写它驱动了当时与 GitHub 一起推出的 GitHub Copilot。同一页注明发布文已经过时，这些 Codex 模型已于 2023 年 3 月弃用，并指向现在的 Codex 产品和 2025 年推出的 Codex CLI、云端工程 agent。现在说的 Codex 是编程助手产品，用的是当前提供的模型，不是那一版已弃用的代码模型。

### 用 Codex 需要先装什么？

先选一个入口就行：ChatGPT 桌面端里的 Codex、CLI 或 IDE 扩展。不确定选哪个，可以看 [App、CLI、IDE 和 Cloud 怎么选](05-App-CLI-IDE和Cloud怎么选.md)。装好后用 ChatGPT 账号登录，具体步骤见 [登录 Codex](../01-安装与首次使用/07-登录Codex.md)。模型和套餐的差异见 [GPT-6.2 Astra 和 Sol](../10-配置模型与权限安全/29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md)。

## 下一步学习

接下来可以进入 [安装与首次使用](../01-安装与首次使用/)，选择适合自己的入口，并完成第一个可验证的小任务。

如果已经安装好 Codex，可以继续阅读本目录后续文章，先弄清楚自己适合怎样使用，再进入项目实战。

## 参考资料

- [Codex Manual](https://learn.chatgpt.com/docs/codex-manual.md)
- [OpenAI Quickstart](https://learn.chatgpt.com/docs/quickstart)
- [Codex Pricing](https://learn.chatgpt.com/docs/pricing)
- [Supported countries and territories](https://developers.openai.com/api/docs/supported-countries)
- [OpenAI Prompting](https://learn.chatgpt.com/docs/prompting)
- [Agent approvals and security](https://learn.chatgpt.com/docs/agent-approvals-security)
- [Sandbox](https://learn.chatgpt.com/docs/sandboxing)

Codex 更新较快，界面、入口和权限设置可能随版本调整。
