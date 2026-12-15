---
id: chat-work-he-codex-zen-me-xuan
title: "Chat、ChatGPT Work 和 Codex 怎么选：按交付物选择，并分清 dot 和跨设备继续任务放在哪"
seo_title: "Chat、ChatGPT Work 和 Codex 的区别：按交付物选择"
seo_description: "要回答和讨论选 Chat；要报告、表格、演示文稿这类可审阅的成果选 ChatGPT Work；要在项目里修改文件、运行命令并验证结果选 Codex。附选择流程、混合任务的拆分方法和常见任务对照。"
description: "要回答和讨论选 Chat，要报告、表格、演示文稿这类可审阅成果选 ChatGPT Work，要在项目里改文件、跑命令并检查结果选 Codex。本文按现行说明整理三种模式的分工，以及 dot、跨设备继续和 Space 各自放在哪。"
lede: "先看这次要交付什么。Chat、Work、Codex 仍是三列；dot 和跨设备继续是加在旁边的能力，不是第四种官方模式。"
url: /guides/chat-work-he-codex-zen-me-xuan
status: published
section: guides
category: A-getting-started
topic: 认识、安装与环境
content_type: 解释
source_tag: 官方功能
entry_tags: [App, CLI, ChatGPT Work]
difficulty: 基础
order: 4
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-07-12
date_modified: 2026-12-06
verified_on: 2026-12-06
official_ref: https://learn.chatgpt.com/docs/use-chatgpt
keywords: [ChatGPT Work, Chat 和 Codex 区别, Codex 怎么选, dot, ChatGPT Space]
related: [codex-neng-zuo-shen-me, app-cli-ide-he-cloud-zen-me-xuan, codex-dot-multiple-computers, codex-dot-ios-notification-reply]
faq:
  - q: 选模式时先看职业，还是先看交付物？
    a: 先看交付物。Use ChatGPT 把 Chat 写成一起把问题想清楚，把 Work 写成定义结果并拿到可审阅的成果，把 Codex 写成开发工具和技术细节。职业不能代替这次要交出的东西。
  - q: dot 是不是和 Chat、Work、Codex 并列的第四列？
    a: Use ChatGPT 页的选择表仍是三列，没有 dot。Meet dots 另有一张四行对照，第四行是 Your dot：盯着一项持续责任，事情变化时自己想下一步，并在对话之间跟进。它可以把任务再交给 Work 或 Codex。
  - q: 换到手机上继续，是不是就要改用 Codex？
    a: 不是。Get started with Work 写的跨设备继续仍是 Work：工作区提供了 Work Cloud 和本地电脑访问后，在桌面端输入区选择 Cloud 开始新的 Work 任务，然后可以在桌面、手机或网页上继续。需要本机文件或工具的步骤，保持那台电脑在线。
  - q: 一项工作又要研究报告又要改代码，能不能只用一个模式做完？
    a: 可以按阶段拆开。讨论和短草稿用 Chat，可审阅的报告或表格用 Work，改仓库、跑测试用 Codex。需要在对话之间继续盯着时，再看账号里有没有 dot。
---

# Chat、ChatGPT Work 和 Codex 怎么选：按交付物选择，并分清 dot 和跨设备继续任务放在哪

> 本文在线版：[codexguide.io/guides/chat-work-he-codex-zen-me-xuan](https://codexguide.io/guides/chat-work-he-codex-zen-me-xuan)

> 入口提示：2026 年 12 月 14 日起，Chat 和 Work 合并分批开放。已更新的账号可以直接在 ChatGPT 对话里使用原 Work 工具，桌面端 Codex 入口仍独立。下文的「切换到 Work」对应旧界面。具体变化与排查见 [Chat 和 Work 合并后怎么选](./09-Chat和Work现在合并到同一对话-Codex仍独立-按交付物选择.md)。

> 核对依据：2026-12-06 打开的 [Use ChatGPT](https://learn.chatgpt.com/docs/use-chatgpt)、[Meet dots](https://learn.chatgpt.com/docs/dots)、[Get started with Work](https://learn.chatgpt.com/docs/get-started-with-work)、[ChatGPT Space](https://learn.chatgpt.com/docs/space) 和 [Work with agents in Space](https://learn.chatgpt.com/docs/space/agents)。没有登录，没有创建 dot，没有打开 Space，没有新增图片。2026-11-17 曾引用的帮助中心 Getting started with your dot 这次没有重开，正文不再沿用那天的资格句子。Control your dot 这次也没有重开，不重复当时的菜单路径。

## 这篇文章适合谁

这篇文章写给已经打开 ChatGPT 或 Codex，却不确定应该选择 Chat、ChatGPT Work 还是 Codex 的读者。

三个入口都能接收自然语言任务，也都可以使用一定的上下文和工具。真正需要判断的是：这次任务要产出什么，以及结果应该怎样检查。

Codex 能做和不能做的边界见 [Codex 能做什么和不能做什么](./03-Codex能做什么和不能做什么.md)。已经决定用 Codex、还在 App、CLI、IDE 和 Cloud 之间选入口，见 [App、CLI、IDE 和 Cloud 怎么选](./05-App-CLI-IDE和Cloud怎么选.md)。

## 先说结论

选择模式时，先看主要交付物。

- 想获得回答、解释、讨论或短草稿，选择 Chat。
- 想完成一份可以审阅和继续使用的报告、演示文稿、表格或计划，选择 ChatGPT Work。
- 想修改软件项目、运行开发工具、调试代码、补测试或审查 Pull Request，选择 Codex。
- 想让代理盯着一项会变化的责任，在对话之间自己推进，并在需要决定时回来找你，再看 Meet dots 里的 dot。dot 可以把具体任务交给 Work 或 Codex。它不在 Use ChatGPT 的三列表里。

不要先问「我是什么职业」，先问「这次任务最终要交付什么」，以及这件事是否需要有人在你离开对话之后继续盯着。

![OpenAI Quickstart 中的 ChatGPT Work、Codex 和 Chat 模式分工](../图片素材/00-从这里开始/02-Codex适合哪些人/01-官方Work与Codex模式选择.png)

> 图片来源：[OpenAI Quickstart](https://learn.chatgpt.com/docs/quickstart)。本图与上一篇文章共用，仓库里已有，这次没有重拍。它用来看三种模式的分工。dot 不在这张图里，位置见下一节之后的 Meet dots。

## 三种模式的核心区别

2026-12-06 的 [Use ChatGPT](https://learn.chatgpt.com/docs/use-chatgpt) 仍用一张三列表说明怎么选。下面这张表只转写那一页，不把 dot 加进去。

| 模式 | 什么时候选 | 页面上的例子 |
|---|---|---|
| Chat | 和 ChatGPT 一起把事情想清楚 | 提问、搜索网页、头脑风暴、起草一条消息、比较选项 |
| ChatGPT Work | 定义一个结果，并拿到可以审阅的成果 | 做一套幻灯片、分析文件、起草报告、做项目计划 |
| Codex | 使用开发工具，并看到技术细节 | 调试代码、跑测试、审查 PR、实现功能 |

同一页还写：用 Chat 提问、头脑风暴、起草或修改文字、总结文件、比较选项，或把更大的任务先说清楚。在 Codex 里，指向 New chat，然后在有 Quick chat 时选它，用来打开网页和手机上开始的 ChatGPT 对话。需要一份做完、可以审阅的结果时，切换到 Work，并写明它应该包含什么。

这个表描述的是主要用途，不是绝对限制。Chat 可以读取文件，Work 也能跑代码和审查技术工作，Codex 也能处理研究、文档和演示。Use ChatGPT 在桌面端对照里写：两边能力有重叠；如果你更习惯 Codex，仍可以用它做研究、文档和演示。两边都可用时，桌面应用会改变界面，以及代理怎样呈现工作。Codex 一侧可以看到 diff 和审查视图；Work 一侧更倾向非技术语言和做完的产物。选择的关键仍是哪个入口更贴近主要工作过程和最终结果。

## dot、跨设备继续和 ChatGPT Space 各自写在哪

这三件不取代上面的三选一。Use ChatGPT 的选择表没有第四列。它们的原文分别在 Meet dots、Get started with Work / Use ChatGPT 的 Cloud 与本地，以及 ChatGPT Space。套餐、地区和灰度以你打开文档当天的原文为准。下面只引用 2026-12-06 打开的页面。

### dot：对话之间还要自己继续推进的事

[Meet dots](https://learn.chatgpt.com/docs/dots) 把 dot 写成一直在线的代理。它住在云端，有自己的电脑和浏览器；你的电脑关掉时，它仍可以继续云端工作。它可以研究、分析数据、准备文档、构建软件，并使用以往对话和你的偏好。你可以在它工作时继续跟它说话。它会把结果，或需要你决定的事，送回来。

同一页有一张和 Work、Codex 的对照。这张表在 Meet dots，不在 Use ChatGPT：

| 体验 | 什么时候用 |
|---|---|
| Chat | 想要一个回答、解释、想法，或在对话里帮忙起草 |
| ChatGPT Work | 有一件任务要交出去，例如研究、分析或生成文件，可以是现在做，也可以按计划做 |
| Codex | 想构建、调试、测试或审查软件，并直接使用代码和开发工具 |
| Your dot | 想让代理盯着一项持续责任，事情变化时自己想下一步，并在对话之间跟进。它可以在 ChatGPT 或 Slack 里通知你，并把任务交给 ChatGPT Work 或 Codex |

创建入口：可以在 ChatGPT 手机应用、桌面应用或桌面浏览器里创建。手机上可以起名、改外观并连接插件。桌面应用里还可以连接你的电脑。手机网页不支持。你可以在这些入口的任意一个上开始，再在另一台设备上继续同一个 dot。

它也可以在已连接的电脑上创建 Work 或 Codex 任务，继续已有的本地 Codex 任务。需要仓库和现成环境的云端编程，可以使用你已经创建的 Codex cloud environment。连接你的电脑，和把电脑连到 Codex、或打开 Work Sync，是不同的权限。页面原句是：This permission is separate from connecting your computer to Codex or enabling Work Sync。多台电脑怎么指定，见 [Codex 与 dot 连接多台电脑](../12-官方工具与集成/24-Codex与dot-连接多台电脑-指定电脑运行本地Codex任务.md)。在 iOS 通知里回复，见 [Codex 与 Dot：在 iOS 通知里回复](../12-官方工具与集成/21-Codex与Dot-iOS通知回复与分享继续任务.md)。

自定义指令和自定义规则：Meet dots 写，你可以加上希望它怎样工作的说明，例如先给你看草稿再发送；自定义规则是可选的、更具体的长期边界。两者都不能覆盖内置的安全要求。细节指向 Control your dot。这次没有重开那一页，不写具体菜单名。

2026-12-06 的 Access 一节写的资格是：

- Pro 100、Pro 200、Pro 500：面向 18 岁及以上、支持的 ChatGPT 地区的用户，包括欧洲经济区、英国和瑞士。
- Plus：面向同样年龄和地区的用户逐步开放，包括欧洲经济区、英国和瑞士。符合条件的账号可能还没有。
- Business Premium：在支持的 ChatGPT 地区可用，并受工作区资格限制。
- Business Standard：符合条件的成员在支持的地区可用。每位成员可以在自己的 Business 工作区里创建一个个人 dot。有用量限制。
- Enterprise、Edu、Healthcare：在符合条件的工作区一般可用。管理员预览期间，管理员可以按角色打开。自 2026-11-18 起，除非工作区选择退出，否则默认打开。当前工作区资格和地区，页面指向 Getting started with your dot，以及数据驻留与推理驻留说明。这次没有重开那两页。

Pro 和 Business Premium 与 dot 的对话不计入 ChatGPT 用量。dot 在 Work 或 Codex 里启动或管理的任务，仍计入那些产品的用量。页面还写套餐里包含一份更深工作的额度。Enterprise 的定价和被委派任务的计费，指向 Enterprise preview and billing。这篇没有打开那一页，不写价格。

页面另写：短信（texting）正以 beta 向美国、加拿大和墨西哥的 ChatGPT Pro 用户逐步开放。这篇没有配置过短信。

账号里没有 dot 时，按这一节的资格和灰度理解。官方没有把 Plus 写成已经全部开放。

### Work 跨设备继续：还是 Work，只是换设备接着做

[Use ChatGPT](https://learn.chatgpt.com/docs/use-chatgpt) 把运行位置写成两处。网页上的 ChatGPT Work 跑在托管的云端环境里。桌面应用里，账号或工作区允许时还可以选：

- **Cloud**：在隔离的托管环境里跑。关掉桌面应用之后任务可以继续，并从网页或手机接着做。云端工作可以使用上传的文件、已连接的工具和获准的网站。
- **Work locally**：使用你电脑上的文件、应用或浏览器。本地工作在桌面应用里、并且账号或工作区已启用时可用。

[Get started with Work](https://learn.chatgpt.com/docs/get-started-with-work) 写得更具体：工作区提供了 Work Cloud 和本地电脑访问后，在每台设备上用同一个 ChatGPT 账号和工作区登录；在桌面端的输入区选择 Cloud，开始一项新的 Work 任务，然后可以在桌面、手机或网页上继续。Enterprise 工作区保留原有的 Local/Cloud 选择器和默认值。需要用到电脑上的文件或工具的步骤，保持那台电脑在线并连接。云端负责协调这项任务。

同一页还写了三条边界：

- 工作区启用本地电脑访问之前创建的任务，保持原来的模式，包括项目里的任务。
- 新的一轮开始时电脑不可用，符合条件的任务可以改在云端容器里继续。那个容器用不了这台电脑的文件和工具，也不能执行它的本地要求。正在跑的一轮不能从本地切到云端。
- 关掉本地电脑访问会打断正在跑的轮次。如果仍有 Work 访问，在已有的云端对话里再发一条消息，可以在不用本地文件的情况下继续。

没有这项访问时，需要电脑的任务选 Local，不需要电脑的任务选 Cloud。页面举例是定时的网站检查。

这仍然是 ChatGPT Work。它不把一项代码修改变成 Codex，也不等于 dot。

### ChatGPT Space：放页面和协作，不是第四种编程模式

[ChatGPT Space](https://learn.chatgpt.com/docs/space) 把 Space 写成页面、幻灯片、文件和协作放在一处的地方。你可以和 ChatGPT 一起写、一起改，再邀请别人。一个 space 把页面按主题或团队分组，例如设计工作室或研究项目。页面可以自己改，也可以交给 ChatGPT 改。Space 里还可以有幻灯片、表格、Sites、图片和文件。

[Work with agents in Space](https://learn.chatgpt.com/docs/space/agents) 写：在页面里输入 `@ChatGPT` 或 `@dot` 再写要求，可以写在正文里，也可以写在评论里。输入 `/` 打开斜杠菜单，其中有 Generate、Visualize 和 Image。可用的代理和已连接工具取决于你的访问权限。在页面里输入 `@` 可以打开提及菜单并选择你的 dot。

Space 适合「一份要和别人一起改的页面」。要的是一次做完的报告或表格，仍从 Work 开始。要改仓库里的代码，仍用 Codex。官方没有把 Space 写成 Chat、Work、Codex 之外的第四种任务类型。

## 一个简单的选择流程

```mermaid
flowchart TD
    A["这次任务主要要产出什么？"] --> B{"只需要回答、讨论或短草稿？"}
    B -->|"是"| C["选择 Chat"]
    B -->|"否"| D{"需要有人在对话之间继续盯着并自己推进？"}
    D -->|"是，且账号已有 dot"| I["按 Meet dots 使用 dot，具体成果再交给 Work 或 Codex"]
    D -->|"否"| E{"主要结果是报告、表格、演示文稿或计划？"}
    E -->|"是"| F["选择 ChatGPT Work"]
    E -->|"否"| G{"需要读取代码库、修改代码或运行开发工具？"}
    G -->|"是"| H["选择 Codex"]
    G -->|"仍不确定"| J["先用 Chat 澄清目标，再切换模式"]
```

这条流程先看主要交付物，再看这件事要不要在你离开对话之后继续被盯着。一个任务同时包含资料研究和代码修改时，可以拆成两个阶段，不需要强行从头到尾只用一个模式。dot 那一支只在账号里已经有 dot 时走；没有资格时，长期跟进仍可以是 Work 的定时任务，或你自己回来打开的 Codex 线程。

## 什么时候选择 Chat

Chat 适合快速进入一个问题，并通过对话逐步想清楚。

Use ChatGPT 列出的常见做法包括：

- 解释一个不熟悉的概念。
- 搜索并比较几个公开选项。
- 讨论文章角度、产品想法或会议议题。
- 起草或改写一段消息、简介或说明。
- 总结一小段文本或一份文件。
- 在开始大型任务前梳理目标和约束。

Chat 的优势是轻。你不需要先建立完整任务，也不必要求它生成一个正式交付物。

例如，你只是想弄清楚「单元测试和集成测试有什么区别」，直接使用 Chat 更快。为了这个问题打开整个代码仓库并启动 Codex，没有增加多少价值。

### Chat 不太适合什么

如果任务需要处理很多来源、持续运行较长时间，或者最终要交付一份结构完整的文件，普通对话会逐渐变得难以管理。此时更适合切换到 Work。

如果任务需要真正修改项目、执行命令和验证代码，应该切换到 Codex。

## 什么时候选择 ChatGPT Work

Work 适合结果明确、步骤较多，并且最终产物需要审阅、编辑或反复使用的任务。

Get started with Work 写出的典型产物包括 brief、演示文稿、分析结果、定期更新、工作流，以及你可以审阅和使用的文件。Use ChatGPT 的例子是幻灯片、分析文件、报告和项目计划。

适合使用 Work 的场景有：

- 阅读多份研究资料并形成决策报告。
- 把采访笔记和调查数据整理成演示文稿。
- 比较多个方案并生成电子表格。
- 根据文件和插件中的信息更新项目周报。
- 制作活动计划、预算和邀请页面。
- 建立需要定期执行或更新的工作任务。

Work 可以使用文件、插件和经过批准的工具获取信息、生成交付物并运行工作流。你可以查看进度、中途补充信息，并在重要操作前审批。

### Work 不太适合什么

只想问一句话时，Work 会显得过重。主要任务是修改代码、调试和测试时，Codex 的代码库上下文和开发工具更匹配。

Work 可以处理技术资料，也可以生成与技术有关的文档。Use ChatGPT 写 Work 可以运行代码和 shell、审查代码，并使用所选环境能访问的仓库。如果最终验收标准是「代码通过测试并形成可审查的修改」，实现阶段仍更适合交给 Codex。两边都可用时，以你要看的界面为准：Work 隐藏 Git 和 shell 这类技术细节，Codex 展示 diff 和审查视图。

## 什么时候选择 Codex

Codex 适合软件开发和技术任务，尤其是需要读取代码库、修改文件、运行命令并验证结果的工作。

Use ChatGPT 对 Codex 的例子是：调试代码、跑测试、审查 PR、实现功能。常见场景还包括：

- 阅读陌生项目，说明结构和启动方式。
- 实现一个范围清楚的功能。
- 根据报错和日志修复 Bug。
- 运行测试、类型检查、Lint 和构建。
- 补充测试、文档、脚本和配置。
- 阅读 Git diff 或 Pull Request，检查错误和风险。
- 处理依赖升级、重构和开发环境问题。

Codex 的最终结果通常不是一段回答，而是一组可以检查的项目变化。检查方法包括 Git diff、测试输出、构建结果、页面效果和代码审查。

### Codex 不太适合什么

如果你只需要讨论想法，没有代码、文件或技术操作，Chat 更直接。

如果主要结果是研究报告、演示文稿或电子表格，Work 的交付物工作流更合适。Codex 可以协助处理 Markdown、脚本和仓库文件，但不需要为了「显得专业」把所有任务都放进 Codex。Use ChatGPT 写：更习惯 Codex 的人，仍可以用它做研究、文档和演示。那是重叠，不是把所有交付物都改成 Codex 的理由。

## 混合任务应该怎样拆分

真实工作经常跨越三个模式。可以按阶段拆开。

### 从市场研究到功能上线

1. 用 Chat 讨论要解决的问题和初步方向。
2. 用 Work 收集资料、比较方案并形成需求说明。
3. 用 Codex 在项目中实现功能、补测试并检查代码差异。
4. 回到 Work 整理发布说明、培训材料或对外汇报。

### 从知识库选题到 GitHub 发布

1. 用 Chat 讨论读者问题和文章角度。
2. 用 Work 整理官方资料、来源表和文章计划。
3. 用 Codex 创建 Markdown 文件、维护目录、检查链接并提交到 GitHub。

### 从线上报错到复盘报告

1. 用 Codex 读取日志和代码，复现并修复问题。
2. 用 Work 汇总影响范围、处理过程和改进计划。
3. 用 Chat 讨论一个具体技术概念或措辞。

需要长期跟进时，可以在某一阶段改交给 dot。例如研究结论已经在 Work 里写成报告，之后让 dot 盯着计划里的日期和未决问题，有变化再回来；真正改仓库的那一步仍打开 Codex。Meet dots 写 dot 可以创建 Work 或 Codex 任务，也可以继续已有的本地 Codex 任务。它不会自动把所有聊天都变成持续责任。

拆分的好处是每个阶段都有清楚的结果。切换模式时，把上一阶段的结论、文件和未解决问题带到下一阶段。同一项 Work 任务要换到手机或网页上继续，用上一节的跨设备条件，不必为了换设备再开一个模式。一份要和同事一起改的页面，可以放进 ChatGPT Space，在页面里 @ChatGPT 或 @dot。

## 常见任务应该选哪个

| 任务 | 推荐模式 | 原因 |
|---|---|---|
| 「解释一下 MCP 是什么」 | Chat | 主要需要概念解释 |
| 「比较三款项目管理工具并给出建议」 | Chat 或 Work | 简单讨论用 Chat，需要正式报告用 Work |
| 「读取十份访谈记录并制作汇报」 | Work | 多来源分析并生成可审阅交付物 |
| 「每周整理 Slack 和 Drive 中的项目更新」 | Work | 需要插件、持续执行和固定产物 |
| 「帮我看懂这个 GitHub 项目的结构」 | Codex | 需要代码库上下文 |
| 「修复登录页面报错并补测试」 | Codex | 需要修改代码和运行验证 |
| 「审查当前 PR 是否有明显风险」 | Codex | 需要 diff、项目规则和测试上下文 |
| 「给产品名称想十个备选」 | Chat | 适合快速讨论和迭代 |
| 「把项目数据整理成电子表格」 | Work | 最终产物是可复用表格 |
| 「修改知识库目录并检查 Markdown 链接」 | Codex | 需要操作仓库文件并运行检查 |
| 「这份计划会变，截止日期一动就告诉我」 | dot | Meet dots 的持续责任：盯着计划和对它有影响的更新，需要决定时再来找你。账号要已有 dot |
| 「电脑上开了的 Work 任务，换到手机上看结果」 | ChatGPT Work | 跨设备继续仍是 Work。要已有 Work Cloud 和本地电脑访问；在桌面端选 Cloud 开始。需要本机文件的步骤保持电脑在线 |
| 「和同事一起改一页笔记，并在页内 @ 助手」 | ChatGPT Space | Space 用来放页面和协作。页内可以 @ChatGPT 或 @dot，并用斜杠命令 |

## 容易选错的几个地方

### 任务很长，所以一定要用 Work

时长不是唯一判断标准。一个持续数小时的大型代码重构仍然属于 Codex；一个十分钟完成的正式决策表也可能更适合 Work。

### 任务包含文件，所以一定要用 Codex

文件类型和最终结果更重要。分析 PDF 并生成报告通常适合 Work；修改项目中的源代码和测试适合 Codex。

### Codex 更强，所以所有任务都用 Codex

工具入口不是能力排名。Chat 更轻，Work 更适合交付物，Codex 更适合软件项目。选择贴近任务的入口，通常更省沟通成本。

### 选对模式后就不需要检查

三个模式的结果都需要检查。Chat 的事实和引用要核对，Work 生成的文件需要逐页查看，Codex 的代码需要看差异并运行测试。Use ChatGPT 写：光鲜的回复仍可能不完整或是错的，使用或分享之前要核对关键细节。

### 把 dot 写进三列表，当成官方第四种模式

Use ChatGPT 的选择表是 Chat、ChatGPT Work、Codex。dot 写在 Meet dots。跨设备继续写在 Work 的 Cloud 与本地电脑访问里。Space 是页面和协作，不是另一种编程入口。

## 不确定时怎么开始

不确定时可以先用 Chat，用几轮对话把目标说清楚。

可以先回答下面四个问题：

1. 最终要得到回答、文件，还是项目修改？
2. 任务主要依赖公开信息、业务资料，还是代码仓库？
3. 结果由什么方式验收？
4. 是否需要长期运行、外部工具或开发命令？

答案逐渐清楚后，再决定留在 Chat、进入 Work，还是打开 Codex。这件事还要在你离开之后继续被盯着，再看账号里有没有 dot。

## 下一步学习

下一篇比较 Codex App、CLI、IDE 和 Cloud，解决「已经决定使用 Codex，但应该从哪个入口开始」。终端可以直接开 Cloud 对话，见 [App、CLI、IDE 和 Cloud 怎么选](./05-App-CLI-IDE和Cloud怎么选.md)。

Codex 本身是什么，见 [Codex 是什么](./01-Codex是什么.md)。准备开始安装的读者，可以进入 [安装与首次使用](../01-安装与首次使用/)；希望进一步学习任务写法，可以进入 [核心概念与任务方法](../02-核心概念与任务方法/)。

## 参考资料

- [OpenAI Quickstart](https://learn.chatgpt.com/docs/quickstart)
- [Use ChatGPT](https://learn.chatgpt.com/docs/use-chatgpt)
- [Get started with Work](https://learn.chatgpt.com/docs/get-started-with-work)
- [Meet dots](https://learn.chatgpt.com/docs/dots)
- [ChatGPT Space](https://learn.chatgpt.com/docs/space)
- [Work with agents in Space](https://learn.chatgpt.com/docs/space/agents)
- [Codex 能做什么和不能做什么](./03-Codex能做什么和不能做什么.md)
- [App、CLI、IDE 和 Cloud 怎么选](./05-App-CLI-IDE和Cloud怎么选.md)

ChatGPT 和 Codex 的界面、模式名称与可用功能可能随版本、账号和工作区设置变化。
