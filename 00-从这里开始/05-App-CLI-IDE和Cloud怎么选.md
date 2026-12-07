---
id: app-cli-ide-he-cloud-zen-me-xuan
title: "Codex App、CLI、IDE 和 Cloud 怎么选：按现行 CLI 能力更新，终端可以直接开 Cloud 对话，工作区可以和任务列表并排"
seo_title: "Codex App、CLI、IDE 插件和 Cloud 的区别与选择"
seo_description: "Codex 有 App、CLI、IDE 插件和 Cloud 四种入口。按任务在本机还是云端运行、你主要在哪个界面工作来选择。附四种入口对照表、选择流程，以及什么时候需要切换入口。"
description: "Codex 有 App、CLI、IDE 扩展和 Cloud 四种入口。按你主要在哪个界面工作、任务在本机还是云端跑来选。终端可以用 codex --cloud 开 Cloud 对话，默认开启的终端工作区也能和任务列表并排。"
lede: "按工作界面和任务在哪跑来选。终端可以直接开 Cloud 对话，不必为了离开本机先换一个图形入口。"
url: /guides/app-cli-ide-he-cloud-zen-me-xuan
status: published
section: guides
category: A-getting-started
topic: 认识、安装与环境
content_type: 解释
source_tag: 官方功能
entry_tags: [App, CLI, IDE, Cloud]
difficulty: 基础
order: 5
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-07-12
date_modified: 2026-12-06
verified_on: 2026-12-06
tested_cli_version: 0.174.0
official_ref: https://learn.chatgpt.com/docs/changelog
keywords: [Codex App CLI IDE Cloud, Codex 入口怎么选, codex --cloud, Codex 终端工作区, Codex Cloud]
related: [chat-work-he-codex-zen-me-xuan, codex-install-path-overview, codex-terminal-workspace-side-chat, cloud-environments, codex-cli-0-171-sol-default-workspace-exec-remote, codex-cli-0-169-side-chat-cloud-connection, codex-desktop-task-workflow]
faq:
  - q: 第一次要不要把 App、CLI、IDE 和 Cloud 都装上？
    a: 不必。先选最贴近日常界面的一个本地入口。任务要在后台或并行跑、并且环境能够复现时，再使用 Cloud。几个入口同时改同一个工作目录，容易把 Git 状态弄乱。
  - q: 人已经在终端里，怎样把任务交到 Cloud？
    a: 2026-12-04 的更新日志和 rust-v0.174.0 写：用 codex --cloud 开一条 Cloud 对话，用 codex resume --cloud 重开，用 --env 加环境 ID 为新对话指定环境。终端会记住每个项目选过的环境。CLI 页另有实验性的 codex cloud 子命令，用来浏览任务、提交到已配置环境，再把结果应用到本地。
  - q: 终端工作区还要自己打开吗？
    a: 0.171 起官方把终端工作区写成默认开启。2026-12-06 在未登录的 codex-cli 0.174.0 上，空的 CODEX_HOME 里 codex features list 显示 tui_workspace 为 stable、有效状态 true。0.174.0 的 Release 写：在 features.tui_workspace 打开时，宽终端里可以把任务列表停靠在全屏对话旁边并调整宽度。这篇没有打开 TUI。
  - q: 选了 Cloud，是不是一定比本机更正确？
    a: 不是。Cloud 文档写的是在云端工作区里检查代码、做出改动并运行命令或测试。默认环境可用时可以不选仓库。缺依赖、权限或验收命令时，云端任务仍会卡住。
---

# Codex App、CLI、IDE 和 Cloud 怎么选：按现行 CLI 能力更新，终端可以直接开 Cloud 对话，工作区可以和任务列表并排

> 本文在线版：[codexguide.io/guides/app-cli-ide-he-cloud-zen-me-xuan](https://codexguide.io/guides/app-cli-ide-he-cloud-zen-me-xuan)

> 核对依据：2026-12-06 打开的 [Changelog](https://learn.chatgpt.com/docs/changelog)（最新稳定 CLI 条目为 2026-12-04 的 0.174.0）、[rust-v0.174.0](https://github.com/openai/codex/releases/tag/rust-v0.174.0)（发布于 2026-12-04T02:05:06Z）、[Codex CLI](https://learn.chatgpt.com/docs/cli)、[Codex Cloud](https://learn.chatgpt.com/docs/cloud) 和 [Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments)。同一天在 Linux 上安装 `@openai/codex@0.174.0`，`codex --version` 为 `codex-cli 0.174.0`。独立 `HOME` 与 `CODEX_HOME`，未登录。读了 `codex --help`、`codex resume --help`、`codex cloud --help` 和 `codex features list`。没有登录，没有打开 TUI，没有提交 Cloud 任务。IDE 编辑器名单仍是 2026-11-17 打开的记录，这次没有重开 IDE 页。原有两张图保留。

## 这篇文章适合谁

这篇文章写给已经决定使用 Codex，却被 App、CLI、IDE extension 和 Cloud 几个入口弄糊涂的读者。

你可能会遇到这些问题：第一次应该安装哪个？本地任务和云端任务有什么区别？已经在 VS Code 里用了 Codex，还需要 App 或 CLI 吗？

Chat、ChatGPT Work 和 Codex 三种模式的分工见 [Chat、Work 和 Codex 怎么选](./04-Chat-Work和Codex怎么选.md)。这篇只解决：已经决定用 Codex 之后，从哪个入口开始。

## 你会学到什么

读完后，你应该能够：

- 判断一次任务适合在本机还是云端运行。
- 根据自己的主要工作界面选择 App、CLI 或 IDE。
- 知道终端里怎样开一条 Cloud 对话，以及终端工作区现在是不是还要单独打开。
- 知道什么时候需要切换入口，而不是一次安装所有工具。
- 理解四个入口可以组合，但不应该同时修改同一份代码。

## 先说结论

如果只记住一件事，请记住下面这组判断：

- **Codex App**：适合在 ChatGPT 桌面应用里管理项目、任务、工作树、代码差异和 Git 操作。
- **Codex CLI**：适合习惯终端、需要运行命令、编写脚本或接入 CI 的开发者。0.171 起终端工作区默认开启。0.174.0 起，可以用 `codex --cloud` 在终端开 Cloud 对话，用 `codex resume --cloud` 重开，并用 `--env <ENV_ID>` 为新对话指定环境。
- **Codex IDE extension**：适合边看代码边提问、做局部修改和原地审查差异。
- **Codex Cloud**：适合把任务交给隔离的云端环境，在后台或并行运行，稍后回来审查结果。默认环境可用时可以不选仓库；要反复使用同一套依赖和工具，就发布可复用环境。

它们不是从弱到强的四个等级。前三个首先回答「你想在哪里和 Codex 交互」，Cloud 主要回答「任务要在哪里运行」。人已经在终端里时，可以直接开 Cloud 对话，不必先换一个图形入口。

## 先分清 App、CLI、IDE 和 Cloud

本文中的 App，指 ChatGPT 桌面应用里的 Codex 工作方式，不是手机 App。官方[桌面应用页](https://learn.chatgpt.com/docs/app)讲的是整个 ChatGPT 桌面应用，里面可以选择 ChatGPT 或 Codex。下面的 App 只讨论在这个应用里用 Codex 管项目和任务。这次没有重开桌面应用页，也没有打开桌面应用。

App、CLI 和 IDE 都可以成为你在本机发起技术任务的入口，但界面和工作习惯不同。Cloud 会为任务准备云端工作区。2026-12-06 的 [Cloud](https://learn.chatgpt.com/docs/cloud) 和 [Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments) 写明：看得到默认环境时，可以不选仓库就提交任务；要让以后的任务复用仓库、依赖和工具，就创建并发布环境。发布保存的是准备好的文件系统。每个新任务仍在自己的工作区里开始，电脑休眠时任务可以继续。

CLI 也不只停在本机仓库。官方 CLI 页写了 `codex cloud`：浏览进行中和已完成的云端对话，把任务提交到已配置的环境，再把结果应用到本地。0.174.0 的更新日志另外写了 `codex --cloud`。两套说法都保留在下一节，不合成一个没有出处的菜单名。

![OpenAI Quickstart 中的 Codex 使用入口](../图片素材/00-从这里开始/01-Codex是什么/02-官方Quickstart与使用入口.png)

> 图片来源：[OpenAI Quickstart](https://learn.chatgpt.com/docs/quickstart)。本图与第 01 篇共用，用来说明 Codex 可以从不同工作界面进入。这次没有重拍。

## 四种入口对照表

| 入口 | 主要工作位置 | 最适合的任务 | 你会直接看到什么 | 需要注意什么 |
|---|---|---|---|---|
| App | ChatGPT 桌面应用里的 Codex；本地项目或工作树 | 多任务管理、本地项目修改、查看 diff、Git 操作 | 任务列表、项目文件、工作树、差异和终端 | 桌面任务仍会占用本机环境；不要把 App 自动等同于 Cloud |
| CLI | 本机终端。`codex --cloud` 把会话开到 Cloud；`codex cloud` 仍是另一条实验性子命令 | 命令密集型开发、调试、代码审查、脚本和 CI；默认开启的终端工作区；在 Agent Command Center 里同时看本地和已连接的 Cloud 任务 | 命令、输出、权限请求、代码差异；侧边对话；宽终端里任务列表可以和全屏对话并排 | 需要熟悉目录、命令行和 Git。并排任务列表的 Release 原文写明与 `features.tui_workspace` 有关 |
| IDE | VS Code、Cursor、Windsurf、Visual Studio Code Insiders、Xcode 或 JetBrains。这份名单来自 2026-11-17 打开的 IDE 页，这次没有重开 | 阅读当前文件、局部修改、边写边问、原地审查 | 打开的文件、选中代码、Codex 对话和 diff | 长任务会占用编辑器注意力。2026-11-17 的 IDE 页写任务需要更多时间和空间时 connect Codex web |
| Cloud | 隔离的云端工作区；可复用的已发布环境 | 后台任务、并行任务、远程任务、同一套依赖要反复使用 | 任务日志、结果摘要、diff 和 Pull Request 入口 | 默认环境可用时可以不选仓库。检出已有仓库要连接 GitHub；仓库选择器里的 GitLab.com 要先建可复用环境。每个任务的工作区彼此隔离 |

表中说的是最典型的工作方式，不是硬性限制。例如，CLI 和 IDE 都可以把较长任务交给 Cloud；App 也有本地终端、工作树和 Git 控件。

## 终端现在怎样开 Cloud，工作区怎样和任务放在一起

这一节按 2026-12-06 打开的更新日志、Release 和当天的 `--help` 写。0.169.0 当时把终端工作区和 Cloud connection 写成 opt-in，那是 2026-11-13 的记录，不再当作当前默认。

### 0.174.0：在终端开或重开 Cloud 对话

[Changelog](https://learn.chatgpt.com/docs/changelog) 把 Codex CLI 0.174.0 标在 2026-12-04。[rust-v0.174.0](https://github.com/openai/codex/releases/tag/rust-v0.174.0) 的发布时间是 2026-12-04T02:05:06Z。和入口选择直接相关的 New Features 是这两条：

- 用 `codex --cloud` 开一条 Cloud 对话，或用 `codex resume --cloud` 重开。用 `--env <ENV_ID>` 为新对话选择环境。终端还会记住你为每个项目选过的环境。
- 在 Agent Command Center 里同时浏览本地任务和已连接的 Cloud 任务。在 `features.tui_workspace` 启用时，宽终端里可以把任务列表停靠在全屏对话旁边，并调整宽度。

更新日志没有在这两条里写操作系统限制。2026-12-06 的 `codex --help` 对这两个旗标的说明是：`--cloud` 为 “Open the session on Codex Cloud”；`--env <ENV_ID>` 为 “Use this saved Cloud environment when starting a thread with --cloud”。`codex resume --help` 里也有同样的 `--cloud` 和 `--env`。`codex agents --help` 没有单独再跑；顶层帮助把 `agents` 说明为 “Open the agent command center to browse and switch sessions”。这篇没有登录，没有打开命令中心，没有看到本地任务和 Cloud 任务并排。

同一天的 [CLI 页](https://learn.chatgpt.com/docs/cli) 仍写着另一条路径：`codex cloud` 可以浏览进行中和已完成的云端对话，把任务提交到已配置的环境，再把结果应用到本地仓库。`codex cloud --help` 第一行仍是 `[EXPERIMENTAL]`，子命令包括 `exec`、`status`、`list`、`apply` 和 `diff`。Cloud 页的句子是：可以从终端开始一项云端任务，或列出最近的云端对话并查看状态。这句没有点名是 `--cloud` 还是 `codex cloud`。两条命令都留在这里，不并成一个开关。

怎么关终端工作区、侧栏里有哪些预览，见 [终端工作区](../12-官方工具与集成/27-Codex终端工作区-并排side-chat多标签页与重启后恢复.md)。0.171 怎样把工作区改成默认开启，见 [Codex CLI 0.171.0](../12-官方工具与集成/30-Codex-CLI-0.171-默认GPT-6.2-Sol-终端工作区默认开启与exec-remote.md)。0.169 当时的 opt-in 侧边对话和终端 Cloud connection，见 [Codex CLI 0.169.0](../12-官方工具与集成/25-Codex-CLI-0.169-侧边对话标签页任务搜索与终端Cloud连接.md)。

### 0.171 起终端工作区默认开启，0.174.0 上空配置仍是打开的

0.171.0 的 Release 把终端工作区写成默认开启。那一版的核对记录在 [0.171 一文](../12-官方工具与集成/30-Codex-CLI-0.171-默认GPT-6.2-Sol-终端工作区默认开启与exec-remote.md)。

2026-12-06 在 `codex-cli 0.174.0`、空的 `CODEX_HOME`、未登录的前提下又列了一次功能开关。`tui_workspace` 的 stage 是 `stable`，有效状态是 `true`。这只说明这一版的空配置里该开关是开的。0.174.0 的 Release 把「任务列表停靠在对话旁边」写成：在 `features.tui_workspace` 启用时，于宽终端中可用。这篇没有打开 TUI，没有拖过那条分隔线。

### 可复用的 Cloud 环境

2026-12-06 的 Cloud environments 页写：每个云端任务有自己的工作区；看得到默认环境就可以不选仓库开始；要跨任务复用仓库、依赖、工具和访问设置，就 Create environment，然后发布。发布抓住的是准备好的文件系统，给以后的新任务用。

当天页面上的操作是：在网页或桌面端选择 **Work in > Cloud**；手机上打开 Codex；看得到 Default environment 就选它。桌面端项目里的默认环境，可以自动使用已连接 GitHub.com 上、和该项目关联的仓库。页面写明这个自动设置不包含 GitLab。要在仓库选择器里检出 GitLab.com 仓库，需要在网页或桌面端创建可复用环境。Enterprise 工作区使用你能访问的已发布环境。

联网方面，同一页写：打开 Enable all public internet access 就是全部公网；关掉之后，再允许包管理器，或在 Additional allowed domains 里加具体主机。公网访问和 VPN 是分开的两项。密钥不要写进仓库或任务提示。字段级说明见 [Codex Cloud 云端环境配置](../12-官方工具与集成/12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md)。桌面端怎样管理任务，见 [Codex 桌面端任务工作流](../12-官方工具与集成/08-Codex桌面端任务工作流.md)。

同一页还写：Codex Cloud (Legacy) 继续服务 Code Review 以及 Linear、GitHub 集成，并计划弃用这套体验。当前网页、手机和桌面的开始方式以 Cloud environments 为准。这次没有重开 Legacy 那一页，不再转述 2026-11-17 当时抄下的 agent 阶段联网句子。

### 这些能力怎样影响选择

- 任务要在云端跑，不一定先装 CLI。[Cloud](https://learn.chatgpt.com/docs/cloud) 写可以从网页、手机或桌面查看改动并继续。看得到默认环境时，可以不选仓库就提交一个任务。
- 人已经在终端里时，不必为了离开本机而改用图形入口。用 `codex --cloud` 开对话，或用实验性的 `codex cloud` 浏览和提交。环境 ID 用 `--env`。
- 团队要减少「只有我的电脑能跑」，优先发布可复用环境。环境没准备好，Cloud 仍会卡在依赖、权限和网络上。

## 一个简单的选择流程

```mermaid
flowchart TD
    A["这次任务需要在哪里运行？"] --> B{"要离开本机，在后台或并行运行？"}
    B -->|"是"| C["选择 Codex Cloud"]
    B -->|"否，主要在本机"| D{"你平时最常停留在哪个界面？"}
    D -->|"终端"| E["选择 Codex CLI"]
    D -->|"代码编辑器"| F["选择 Codex IDE extension"]
    D -->|"桌面任务和项目面板"| G["选择 Codex App"]
    E --> H["需要时用 codex --cloud 把任务交到 Cloud"]
    F --> H
    G --> I["需要并行本地修改时使用工作树"]
```

这条流程没有要求你永久选定一个入口。它只是在帮你决定：当前这次任务从哪里开始最顺手。选了 CLI 仍可以用 `codex --cloud` 把任务交给 Cloud；选了 Cloud，也不一定要先连接一个 GitHub 仓库才能做不依赖现有代码的任务。准备安装时看 [安装路线总览](../01-安装与首次使用/01-安装路线总览.md)。

## 什么时候选择 Codex App

Codex App 适合希望把项目、任务、文件、终端和 Git 变化集中在一个桌面工作台中的读者。

比较合适的场景有：

- 同时跟进几个项目或几个持续时间较长的任务。
- 不想一直在多个终端窗口之间切换。
- 希望直接查看文件变化，并对 diff 留下修改意见。
- 需要使用工作树隔离并行修改。
- 想在界面中完成暂存、提交、推送和创建 Pull Request 等常见 Git 操作。

2026-11-17 打开的本地环境文档写过：Codex App 可以为项目配置 setup scripts 和常用 actions。这次没有重开那一页，也没有打开桌面应用，不补充新的按钮名。

### App 的限制

App 不是「所有任务自动放到云端」。你打开本地文件夹、在本地工作树中运行任务时，代码、依赖和开发工具仍来自自己的电脑。

如果你喜欢通过管道、脚本和大量命令组织工作，CLI 往往更直接。如果你一整天都在编辑器里逐行阅读代码，IDE extension 的上下文切换更少。

## 什么时候选择 Codex CLI

Codex CLI 适合终端优先的工作方式。它可以在当前仓库中读取文件、修改代码、运行本机已经安装的工具，并把交互式任务和现有命令行流程放在一起。

![OpenAI Codex CLI 官方页面](../图片素材/00-从这里开始/05-App-CLI-IDE和Cloud怎么选/01-官方Codex-CLI界面.png)

> 图片来源：[Codex CLI 官方文档](https://learn.chatgpt.com/docs/cli)。页面将 CLI 定位为在终端中检查、编辑、运行代码，并自动化可重复的工作。这张图是仓库里已有的官方页截图，这次没有重拍。2026-11-17 的文章记录插图上有 v0.143.0；这次打开的 CLI 页 Markdown 没有带出插图版本号，不把那个版本号当成当前 CLI。核对命令时安装的是 `codex-cli 0.174.0`。

CLI 比较适合：

- 在终端中阅读项目、执行测试、查看日志和处理 Git。
- 调试必须连续运行多条命令的问题。
- 使用 `codex exec` 建立非交互式流程。
- 把 Codex 放入脚本、自动化任务或 CI 管道。
- 在提交前审查未提交修改、某个提交或相对基础分支的变化。
- 用 `codex --cloud` 或 `codex resume --cloud` 开、重开 Cloud 对话，并用 `--env` 指定环境。
- 用实验性的 `codex cloud` 浏览云端任务，或把 diff 应用到本地。
- 在默认开启的终端工作区里使用 side chat。宽终端里，Agent Command Center 的任务列表可以和对话并排，前提是 Release 写的 `features.tui_workspace` 处于启用。

### CLI 的限制

CLI 会把很多信息放进文本界面。刚接触命令行的读者可能不容易看出当前目录、分支、权限和命令影响范围。

这不代表新手不能使用 CLI，但开始前至少要会进入项目目录、查看 Git 状态、运行项目测试，并能读懂最常见的报错。涉及页面布局和逐行修改时，IDE 或 App 的可视化差异会更省力。

`codex --cloud` 只说明会话开在 Cloud。环境里没有依赖、密钥或网络时，任务仍会停在环境配置上。这篇没有登录，没有提交过一条 Cloud 任务。

## 什么时候选择 Codex IDE extension

IDE extension 适合「代码就在眼前」的任务。

2026-11-17 的官方 IDE 页强调，它可以使用已经打开的文件、选中的代码和近期任务作为上下文。你可以在编辑器旁边提问，让 Codex 修改相关文件，再在原位置查看摘要和差异。这次没有重开 IDE 页，下面的编辑器名单沿用那天的记录。

比较合适的场景有：

- 解释当前文件、函数或一段选中代码。
- 修复范围明确的小问题。
- 边写代码边补测试、类型或文档。
- 学习陌生项目时围绕当前符号连续提问。
- 不离开编辑器就审查和接受修改。

2026-11-17 的官方 IDE 页列出的安装入口包括 Visual Studio Code、Cursor、Windsurf、Visual Studio Code Insiders、Xcode 和 JetBrains IDE。不同编辑器的安装方式与界面可能不同，应以对应平台的官方说明为准。

### IDE 的限制

IDE extension 最舒服的范围通常是当前正在阅读和修改的部分。需要跨很多模块调查、运行较长测试或并行比较多种方案时，把任务一直留在侧边栏里未必轻松。

2026-11-17 的 IDE 页写：小步修改留在编辑器里，任务需要更多时间和空间时 connect Codex web，回来再看可审查的结果。

## 什么时候选择 Codex Cloud

Codex Cloud 适合不需要持续盯着、可以交给独立环境完成的任务。

2026-12-06 的 Cloud 页写：把编码任务交给云端，从排查 bug 到实现功能；可以从网页、手机或桌面查看改动并继续。使用已发布环境时，新任务从那份准备好的设置开始；看得到默认环境时，可以先做一件不需要仓库的事。页面示例是写一段用样例文件做测试的脚本。完成后查看摘要和文件差异，可以继续追问，或在准备好时提交、打开 Pull Request。

比较合适的场景有：

- 一个任务需要运行较长时间，你还要继续做别的工作。
- 想同时尝试几种修复方案或并行处理多个独立任务。
- 当前不在开发电脑旁，但需要从网页、手机或 CLI 发起、查看任务。手机上 Cloud 页写的是打开 Codex。
- 工作从 GitHub Pull Request、Issue、Linear 或 Slack 中开始。Legacy 页仍服务 Code Review 以及 Linear、GitHub 集成；这次没有重开那一页。
- 团队希望通过统一环境减少「我的电脑可以运行」的差异。

### Cloud 的限制

Cloud 不是把本机环境原样搬过去。它使用云端工作区里已经准备好的仓库、依赖、变量和允许访问的网络。默认环境可用时，可以先做不依赖现有仓库的任务；任务后来需要现有代码，再让 Codex 克隆环境能够访问的仓库。

因此，Cloud 的使用质量很依赖环境配置。项目如果缺少安装说明、锁文件、测试命令或 `AGENTS.md`，Codex 可能无法稳定复现你的本地开发流程。要反复使用同一套底座，就发布可复用环境，而不是每次从空的默认环境开始。

## 本地和 Cloud 到底怎样区分

判断本地还是 Cloud，可以问自己四个问题：

1. 任务是否依赖本机尚未提交的文件、数据库或专用工具？
2. 我是否需要实时观察命令并频繁改变方向？
3. 任务运行时，我是否还要继续使用这台电脑和这个仓库？
4. 其他人是否需要在一致的环境里复现和审查结果？

依赖本机状态、需要高频互动时，先选择 App、CLI 或 IDE 的本地工作方式。任务边界清楚、环境能够复现、适合后台运行时，再选择 Cloud。

本地任务的优势是上下文贴近当前电脑，反馈快；Cloud 的优势是隔离、并行和可离开。两者解决的问题不同。

## 四种入口怎样组合使用

### IDE + Cloud

在 IDE 中选中代码、澄清问题并完成小修改。遇到跨模块调查或长时间测试时，把任务交给 Cloud，回来后在编辑器中审查结果。

### CLI + Cloud

在终端中复现问题、整理命令和验收标准，再用 `codex --cloud` 开一条 Cloud 对话，或用 `codex cloud` 把任务提交到已配置环境。完成后把结果应用到本地仓库，继续运行本机检查。

### App + 工作树

在 App 中为几个互不依赖的本地任务创建不同工作树。每个任务有独立目录和分支，完成后分别检查差异，避免多个任务直接争用同一份文件。

### App + IDE 或 CLI

可以用 App 管理任务和查看整体变化，再用 IDE 阅读代码，或用 CLI 执行特殊命令。不过，同一个工作目录不要同时交给多个 Codex 任务修改。切换入口前先看 `git status`，确认当前变化来自哪里。

## 容易选错的几个地方

### 第一次使用就把四个入口全部装好

入口越多，初学阶段越难判断任务和上下文在哪里。先选择最贴近日常工作习惯的一个本地入口，真正遇到后台或并行任务后再配置 Cloud。

### Cloud 一定比本地更强

Cloud 的主要价值是隔离和并行，不是自动提高任务质量。环境缺少依赖、权限或验收命令时，云端任务反而更容易卡住。

### CLI 只能做本机上的事

CLI 的日常工作仍然在当前仓库里。与此同时，0.174.0 可以直接 `codex --cloud`，CLI 页也仍然有 `codex cloud`。选 CLI 是因为你愿意在终端里工作，不是因为任务永远不能离开这台电脑。

### CLI 只适合命令行高手

CLI 确实要求基本终端知识，但很多日常任务只需要进入正确目录、启动 `codex` 并审查命令。它是否合适，主要取决于你是否愿意在文本界面中工作。

### IDE 只能做简单补全

Codex IDE extension 不是传统的单行补全工具。它可以理解文件上下文、修改代码、审查差异，并把更大的任务交给 Cloud。只是对于命令密集型工作，CLI 的信息流通常更清楚。2026-11-17 之后的 IDE 页这次没有重开，编辑器名单以那天的记录为准。

### 同时打开多个入口会更快

并行任务只有在目录或环境隔离时才安全。几个入口同时修改同一个工作目录，很容易出现内容覆盖、测试结果失效和 Git 状态混乱。

## 不同读者从哪里开始

| 你的情况 | 建议的第一个入口 | 原因 |
|---|---|---|
| 第一次接触 Codex，喜欢图形界面 | App | 项目、任务、差异和 Git 状态更直观 |
| 每天主要使用 VS Code、Cursor、Xcode 或 JetBrains | IDE extension | 可以直接利用当前打开的代码上下文 |
| 熟悉终端、Git、测试和脚本 | CLI | 与已有开发流程结合最自然，需要时再用 `codex --cloud` |
| 需要同时处理多个仓库任务 | Cloud | 适合隔离、后台和并行运行 |
| 暂时没有稳定开发环境 | App 或 IDE 先学习，Cloud 后配置 | 先掌握任务和审查方法，再处理云端环境问题 |
| 维护 Markdown 知识库或文档仓库 | App、IDE 或 CLI | 按自己的编辑习惯选择；需要批量检查链接时 CLI 很方便 |

如果仍然拿不准，可以从 App 或 IDE 开始。完成一个小任务后，再尝试用 CLI 运行同样的检查，最后把一个边界清楚的任务交给 Cloud。亲自比较一次，比记住产品介绍更有用。

## 下一步学习

选定入口后，下一篇会整理第一次使用 Codex 前需要准备的账号、项目、Git、权限和验证条件。

准备安装的读者可以进入 [安装与首次使用](../01-安装与首次使用/)。已经有项目并想改善任务写法，可以进入 [核心概念与任务方法](../02-核心概念与任务方法/)。还在 Chat、Work 和 Codex 之间犹豫，先看 [Chat、Work 和 Codex 怎么选](./04-Chat-Work和Codex怎么选.md)。

## 参考资料

- [OpenAI Quickstart](https://learn.chatgpt.com/docs/quickstart)
- [ChatGPT desktop app](https://learn.chatgpt.com/docs/app)
- [Codex CLI](https://learn.chatgpt.com/docs/cli)
- [Codex IDE extension](https://learn.chatgpt.com/docs/codex/ide)（编辑器名单按 2026-11-17 的记录，这次没有重开）
- [Codex Cloud](https://learn.chatgpt.com/docs/cloud)
- [Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments)
- [ChatGPT & Codex changelog](https://learn.chatgpt.com/docs/changelog)（2026-12-06 打开，最新稳定 CLI 为 2026-12-04 的 0.174.0）
- [rust-v0.174.0](https://github.com/openai/codex/releases/tag/rust-v0.174.0)
- [终端工作区](../12-官方工具与集成/27-Codex终端工作区-并排side-chat多标签页与重启后恢复.md)
- [Codex CLI 0.171.0](../12-官方工具与集成/30-Codex-CLI-0.171-默认GPT-6.2-Sol-终端工作区默认开启与exec-remote.md)
- [Codex CLI 0.169.0](../12-官方工具与集成/25-Codex-CLI-0.169-侧边对话标签页任务搜索与终端Cloud连接.md)

Codex 的入口、支持的编辑器、安装方式和账号可用功能可能随版本、地区与工作区设置变化。
