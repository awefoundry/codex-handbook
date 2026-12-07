---
id: codex-cli-0-174-cloud-from-terminal-status-reasoning
title: "Codex CLI 0.174.0：在终端用 codex --cloud 开 Cloud 对话，任务列表可和对话并排，/status 能看实时用量和权限"
seo_title: "Codex CLI 0.174.0：终端 codex --cloud 与 /status 报告"
description: "Codex CLI 0.174.0 于 2026-12-04 发布。本文按更新日志和 GitHub Release 说明怎么升级，如何用 codex --cloud 与 resume --cloud 在终端开或重开 Cloud 对话，任务列表怎样和对话并排，以及 /status、推理摘要和断线恢复要注意什么。"
lede: "经常在终端和 Cloud 之间切换的人，这一版值得看。codex --cloud 用来开 Cloud 对话，/status 改成带标签页的报告。"
url: /guides/codex-cli-0-174-cloud-from-terminal-status-reasoning
status: published
section: guides
category: C-cli-app-usage
topic: 认识、安装与环境
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI, Cloud]
difficulty: 进阶
order: 43
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-05
date_modified: 2026-12-05
verified_on: 2026-12-05
tested_cli_version: 0.174.0
official_ref: https://github.com/openai/codex/releases/tag/rust-v0.174.0
keywords: [Codex CLI 0.174.0, codex --cloud, Codex Agent Command Center, Codex /status, Codex 推理摘要]
related: [codex-cli-0-169-side-chat-cloud-connection, cloud-environments, codex-terminal-workspace-side-chat, reconnecting-network-troubleshooting, codex-google-cloud-model-garden]
howto: false
faq:
  - q: 现在就要升到 0.174.0 吗？
    a: 经常在终端里开或重开 Cloud 对话、要在宽终端里同时看任务列表，或者要在 /status 里看用量、速率限制和已确认权限的人，值得升。发布说明没有把这一版写成必须马上安装的安全公告。开始或恢复 Cloud 任务之前，先看 OpenAI 状态页。
  - q: codex --cloud 和 codex cloud 是同一个命令吗？
    a: 不是。0.174.0 的顶层帮助里，--cloud 的说明是 Open the session on Codex Cloud。cloud 仍是单独的实验性子命令，说明是 Browse tasks from Codex Cloud and apply changes locally。当天的命令文档仍只写 codex cloud 子命令，没有写 --cloud 旗标。
  - q: /status 现在显示什么？
    a: Release 写 /status 打开带标签页的报告，包含实时用量、速率限制和当前对话已确认的权限，可以复制单项或整份。同一天的命令文档仍把 /status 写成会话配置和 token 用量摘要，并写 /status 之后用 /copy 复制整份或单个字段。本文没有打开 TUI，没有看到标签页。
  - q: 终端登录里的 Vertex AI 引导怎么配？
    a: 0.174.0 的更新日志只写终端登录默认提供 Google Cloud Vertex AI 和自定义网关的引导设置。项目、区域和凭证按官方专页做，见接入 Google Cloud Vertex AI。自定义网关和 /models 填充选择器不在这篇展开。
---

# Codex CLI 0.174.0：在终端用 codex --cloud 开 Cloud 对话，任务列表可和对话并排，/status 能看实时用量和权限

> 本文在线版：[codexguide.io/guides/codex-cli-0-174-cloud-from-terminal-status-reasoning](https://codexguide.io/guides/codex-cli-0-174-cloud-from-terminal-status-reasoning)

> 核对依据：ChatGPT Learn [更新日志](https://learn.chatgpt.com/docs/changelog) 2026-12-04 的 Codex CLI 0.174.0 条目（同一地址加 `.md` 返回 404，读的是网页），以及 GitHub Release [rust-v0.174.0](https://github.com/openai/codex/releases/tag/rust-v0.174.0)（发布时间 2026-12-04T02:05:06Z）。两处 New Features、Bug Fixes、Documentation、Chores 的条文一致。npm `dist-tags.latest` 为 `0.174.0`，该版本的 `time` 为 `2026-12-04T02:12:08.941Z`。2026-12-05 在 Linux x86_64、Node.js v22.23.5、独立 `HOME` 与 `CODEX_HOME`、未登录的环境里安装 `@openai/codex@0.174.0`。`codex --version` 打印 `codex-cli 0.174.0`。跑过顶层 `--help`、`resume --help`、`exec --help`、`login --help`、`update --help` 和 `features list`。没有登录，没有打开 TUI，没有执行 `codex --cloud`。功能只按 Release 顶部说明写，不把完整提交列表里的内部 PR 标题写成用户功能。

这篇给已经在用 Codex CLI、想知道 0.174.0 该不该升的人。0.169 里终端连接 Cloud 的入口见 [Codex CLI 0.169.0](./25-Codex-CLI-0.169-侧边对话标签页任务搜索与终端Cloud连接.md)。环境、联网和密钥见 [Codex Cloud 云端环境](./12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md)。终端工作区本身见 [Codex 终端工作区](./27-Codex终端工作区-并排side-chat多标签页与重启后恢复.md)。

## 先说结论

已经在终端和 Cloud 之间来回切换的人，值得升到 0.174.0。这一版和日常使用直接相关的是六件事：

- 用 `codex --cloud` 开 Cloud 对话，用 `codex resume --cloud` 重开。`--env <ENV_ID>` 给新对话选已保存的 Cloud 环境。Release 写终端会记住每个项目选过的环境。
- Agent Command Center 同时列出本地任务和已连接的 Cloud 任务。`features.tui_workspace` 开启后，宽终端可以把任务列表停在全屏对话旁边并调整宽度。
- `/diff` 可以开在对话旁边。打开文件引用时，整段被引用的行会高亮。受支持的终端还能在回复里预览本地 Markdown 图片。
- 在 `/config` 的 Sessions 里，新对话的推理摘要可以选 Auto、Concise、Detailed 或 None。终端里 OpenAI 模型默认 Auto。
- 终端登录默认提供 Google Cloud Vertex AI 和自定义网关的引导设置。
- `/status` 打开带标签页的报告，显示实时用量、速率限制和当前对话已确认的权限。

发布说明没有把 0.174.0 写成必须马上安装的安全公告。要在终端里开始或恢复 Cloud 任务时，先看文末的状态页。

## 怎么升到 0.174.0

更新日志这一条给出的安装命令是：

```bash
npm install -g @openai/codex@0.174.0
```

装完新开一个终端，再核对：

```bash
codex --version
```

2026-12-05 在 Linux 上执行了这条 npm 命令，装到当前用户可写的前缀，没有改系统全局目录。随后的版本输出是 `codex-cli 0.174.0`。同一天 `npm view` 的 `dist-tags.latest` 也是 `0.174.0`。

`codex update --help` 的第一行是 “Update Codex to the latest version”。帮助里出现的参数是配置覆盖、功能开关和 `--help`，没有指定版本号的参数。本文读了这段帮助，没有执行 `codex update`。它按安装来源更新到最新版，不能用来钉住 0.174.0。

安装脚本和 Homebrew 的现行写法见 [Codex CLI 文档](https://learn.chatgpt.com/docs/cli)。渠道判断见 [Codex 怎么更新和卸载](../01-安装与首次使用/12-Codex更新与卸载.md)。本文今天没有跑安装脚本，也没有用 Homebrew。

## 在终端开 Cloud 对话

Release 的原文是：

> Start a Cloud chat with `codex --cloud`, or reopen one with `codex resume --cloud`. Use `--env <ENV_ID>` to choose an environment for a new chat. The terminal also remembers the environment you select for each project.

2026-12-05 的 `codex --help` 和 `codex resume --help` 都有这两行：

- `--cloud`：Open the session on Codex Cloud
- `--env <ENV_ID>`：Use this saved Cloud environment when starting a thread with --cloud

帮助把 `--env` 限定在和 `--cloud` 一起用来启动线程。Release 另外写了两句帮助里没有的话：这是给新对话选环境，而且终端会记住每个项目的选择。本文没有登录，没有 Cloud 环境 ID，没有跑过 `codex --cloud`，所以没有验证「记住」写进了哪一份配置。

这和原来的 `codex cloud` 子命令不是同一条入口。0.174.0 的顶层帮助里，`cloud` 仍标着 `[EXPERIMENTAL]`，说明是 “Browse tasks from Codex Cloud and apply changes locally”。同一天的 [Command line options](https://learn.chatgpt.com/docs/developer-commands) 仍写 `codex cloud`、`codex cloud exec` 和 `codex cloud list`，页面上没有 `codex --cloud` 这个旗标。旗标以 Release 和本机帮助为准。环境怎么创建、怎么发布，见 [Codex Cloud 云端环境](./12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md)。

## Agent Command Center：本地任务和 Cloud 任务放在一起

Release 的原文是：

> Browse local and connected Cloud tasks together in the Agent Command Center. With `features.tui_workspace` enabled, you can dock and resize the task list beside a full-screen conversation on wide terminals.

命令中心本身从更早的 `codex agents` 开始，见 [Codex CLI 0.169.0](./25-Codex-CLI-0.169-侧边对话标签页任务搜索与终端Cloud连接.md)。这一版新增的是把本地任务和已连接的 Cloud 任务放在一起看，并在工作区开启时把任务列表停靠在全屏对话旁边。

2026-12-05、独立空配置、未登录时，`codex features list` 里 `tui_workspace` 的 stage 是 `stable`，有效状态是 `true`。Release 没有写停靠和改宽度的按键。本文没有进入 TUI，没有看到任务列表。工作区的其他侧栏见 [Codex 终端工作区](./27-Codex终端工作区-并排side-chat多标签页与重启后恢复.md)。

## /diff、引用行高亮和 Markdown 图片

Release 的原文是：

> Review `/diff` beside your chat and open file citations with the entire cited line range highlighted. Supported terminals also preview local Markdown images directly in replies.

同一天的命令文档仍把 `/diff` 写成查看 Git diff，包括 Git 还没跟踪的文件，没有写「开在对话旁边」。高亮范围和哪些终端算 supported，Release 没有再列。本文没有打开 `/diff`，没有看到高亮或图片预览。

## 推理摘要：Auto、Concise、Detailed 或 None

Release 的原文是：

> Choose Auto, Concise, Detailed, or None for reasoning summaries in new chats under **Sessions** in `/config`. OpenAI models default to Auto in the terminal.

这是新对话的推理摘要选项，位置在 `/config` 的 Sessions。终端里 OpenAI 模型的默认值是 Auto。本文没有打开 `/config`，没有改过这个选项，也没有看到四个选项的界面。

## /status：带标签页的用量和权限报告

Release 的原文是：

> `/status` opens a tabbed report with live usage, rate limits, and the active chat’s confirmed permissions. Copy an individual field or the whole report.

同一天的命令文档有两处还是旧说法：斜杠命令表写 `/status` 显示会话配置和 token 用量；步骤节写它打印当前模型、审批策略、可写目录和 token 用量，远程连接时再加地址和服务器版本。复制那一节写的是：`/status` 之后用 `/copy` 复制整份状态或单个字段。

所以「带标签页、实时用量、速率限制、已确认权限」目前以 Release 和更新日志为准。标签页叫什么、和 `/usage` 怎么分工，本文没有打开 TUI，不补。用量面板的读法仍以 [Pricing](https://learn.chatgpt.com/docs/pricing) 为准，那一页的 FAQ 写 CLI 会话里可以用 `/status` 看剩余额度。

## 终端登录默认提供的两条引导

Release 的原文是：

> Terminal sign-in now offers guided setup for Google Cloud Vertex AI and custom gateways by default. Compatible HTTPS gateways can populate the model picker from their `/models` endpoint.

2026-12-05 的 `codex login --help` 没有出现 Google Cloud、Vertex 或 gateway 这几个词。引导出现在终端登录流程里，不在 `login` 子命令的帮助里。本文没有登录，没有看到引导画面。

Vertex AI 的申请、项目 ID、默认区域 `global` 和凭证，按官方专页写在 [接入 Google Cloud Vertex AI](./13-Codex接入Google-Cloud-Model-Garden.md)。自定义网关和 `/models` 怎么填充选择器，见 [自定义模型提供商](../10-配置模型与权限安全/11-Codex自定义模型提供商-model_providers与openai_base_url.md)。这篇不重复那两套步骤。

## 值得知道的修复

下面按 Release 的 Bug Fixes 原文转述。本文没有复现这些故障，所以不写「升级后某条报错消失了」。

- Cloud 断开后，终端可以补回错过的回复，长对话也一样；草稿会留下；排队的消息要等历史补齐后再发送。自动重连失败时按 `Ctrl+R`。Release 只写了这一个键，本文不补充其他重连快捷键。网络层的排查见 [一直 Reconnecting](../15-故障排查与常见问题/03-Codex一直Reconnecting-stream-disconnected排查.md)。
- 只读对话在多次 resume 之后仍保持限制。Linux 和 Windows 沙箱在同一目录还能通过符号链接或 junction 到达时，也会套上文件系统限制。
- `codex exec` 会遵守已配置的审批：新对话遵守配置，resume 或 fork 时继承已保存的策略和审阅者。需要人工审阅者时会警告，需要交互式批准的请求会被拒绝。
- 回合在启动过程中被打断时，已接受的提示留在历史里，并且会停掉一条还在启动的可恢复 shell 命令。
- 把多行粘贴当成按键发送的终端里，换行和缩进会保留，粘贴进去的换行不会提前提交提示。
- 阿拉伯文和希伯来文与代码、URL 或数字混排时，记录和 resume 预览按正确的阅读顺序显示。复制保留原文。

Documentation 里有两条不改变终端命令：随包的 MCP 状态栏指南说明字段、徽章和给旧客户端的纯文本回退；CLI README 换成了带 inline diff 和并排基准预览的说明。Chores 里，远程插件的安装和更新会在解压前校验已签名压缩包的摘要和签名；恢复长对话时会分批处理历史和终端写入；CLI 现在带 ripgrep 16.0.0 做文件搜索。这三条本文都没有单独复测。

## 升级前看一眼状态页

2026-12-05 写作时打开 [Intermittent errors starting and resuming Codex Cloud tasks](https://status.openai.com/incidents/01M917EE0Y1DMFPWYC5PNV4KP1)。页面状态是 Monitoring。更新正文写：

> Codex Cloud is currently operating normally. We’re monitoring for a recurrence of the intermittent errors that affected starting and resuming cloud tasks. We’re also working on changes to reduce the likelihood and impact of a recurrence.

同一页写受影响组件是 “No components marked as affected”。页面上 Investigating 那条的时间是 Fri, Dec 4, 2026, 02:10 PM，Monitoring 那条是 Fri, Dec 4, 2026, 02:40 PM。这是开始或恢复 Cloud 任务时曾经出现过的间歇性错误，不是 0.174.0 发布说明里的功能缺陷。要用 `codex --cloud` 或 `codex resume --cloud` 之前，先再看一次这个事件的当前状态。

## 参考资料

- [ChatGPT 与 Codex 更新日志](https://learn.chatgpt.com/docs/changelog)（2026-12-04，Codex CLI 0.174.0）
- [GitHub Release rust-v0.174.0](https://github.com/openai/codex/releases/tag/rust-v0.174.0)（2026-12-04T02:05:06Z）
- [Command line options](https://learn.chatgpt.com/docs/developer-commands)（2026-12-05 打开；尚未写入 `codex --cloud`）
- [Codex CLI](https://learn.chatgpt.com/docs/cli)
- [OpenAI 状态页：开始和恢复 Codex Cloud 任务的间歇性错误](https://status.openai.com/incidents/01M917EE0Y1DMFPWYC5PNV4KP1)
