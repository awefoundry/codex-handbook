---
id: codex-changyong-gongneng-qingdan
title: Codex 常用功能清单：先学会改设置、中途纠偏，再补上终端开 Cloud 对话和标签页 /status
seo_title: "Codex 常用功能清单：8 个容易漏掉的实用技巧"
seo_description: "任务一长，讨论、日志和要求就混在一起。8 个容易忽略的 Codex 功能：调高推理强度、用 Quick Chat 和 Side Chat 分开讨论、单独 Review、配置 Subagent、用 @ 找回旧结论、写 HANDOFF 交接等。"
description: 按现行 CLI 整理最值得先学会的入口：可搜索的 /config、回应中的即时 Steer、/keymap、/side、默认开启的终端工作区，以及用 codex --cloud 开 Cloud 对话和用标签页 /status 查看用量与权限。每项都链到官方说明或专文。
lede: 先学会改设置、中途纠偏和改快捷键。终端开 Cloud 对话和标签页 /status 是清单上的入口，不是另一篇版本文。
url: /guides/codex-changyong-gongneng-qingdan
status: published
section: guides
category: L-tools-integrations
topic: 官方工具与集成
content_type: 清单
source_tag: 官方功能
entry_tags: [CLI, App, IDE]
difficulty: 基础
order: 11
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-09-01
date_modified: 2026-12-06
verified_on: 2026-12-06
tested_cli_version: 0.174.0
models: [gpt-6.2-sol, gpt-6.2-astra, gpt-6.1-sol, gpt-6-luna, gpt-6-astra, gpt-image-2, gpt-image-2.6-flare, gpt-image-2.6-sunburst]
official_ref: https://learn.chatgpt.com/docs/developer-commands
keywords: [Codex 常用功能清单, codex --cloud, Codex /status, /config, /side, 终端工作区]
related: [codex-cli-0-171-sol-default-workspace-exec-remote, codex-terminal-workspace-side-chat, codex-cli-0-169-side-chat-cloud-connection, codex-cli-commands-cheatsheet, codex-gpt-6-2-astra-sol, permissions-sandbox-approvals, usage-limits-credits, codex-images-2-6, codex-local-thread-memory]
faq:
  - q: Steer 和按 Tab 排队有什么区别？
    a: 官方写明：Codex 正在工作时按 Enter 发送，是把新指令注入当前这一轮（即时 Steer）；按 Tab 则把提示、斜杠命令或本地命令排到下一轮。前者改正在做的事，后者等这一轮结束后再生效。
  - q: /config 改完一定马上生效吗？
    a: 不一定。Codex CLI 0.163.0 起，/config 可搜索偏好、对支持项立即生效，并标明哪些改动需要重启。看到「需重启」提示时，按提示重启后再验证。
  - q: codex --cloud 和 codex cloud 是一回事吗？
    a: 2026-12-04 的更新日志和 rust-v0.174.0 写的是 codex --cloud、codex resume --cloud 和 --env。2026-12-06 的 codex --help 把 --cloud 说明为 Open the session on Codex Cloud。同一天的 codex cloud --help 第一行仍是 EXPERIMENTAL，子命令是 exec、status、list、apply、diff。两处都留着，不并成一个开关。这篇没有登录，没有开过 Cloud 对话。
  - q: 标签页 /status 和以前的 /status 摘要是同一条命令吗？
    a: 命令还是 /status。0.174.0 的更新日志和 Release 写：它打开一份标签页报告，含实时用量、速率限制和当前对话已确认的权限，可以复制单项或整份。同一天的 Developer commands 还有两处较短的说明，分别是会话配置与 token 用量，以及对话 ID、上下文用量和速率限制。三处都保留。这篇没有打开 TUI。
---

# Codex 常用功能清单：先学会改设置、中途纠偏，再补上终端开 Cloud 对话和标签页 /status

> 本文在线版：[codexguide.io/guides/codex-changyong-gongneng-qingdan](https://codexguide.io/guides/codex-changyong-gongneng-qingdan)

> 核对依据：2026-12-06 打开的 [Changelog](https://learn.chatgpt.com/docs/changelog)（CLI 0.174.0，日期 2026-12-04）、[rust-v0.174.0](https://github.com/openai/codex/releases/tag/rust-v0.174.0)（发布于 2026-12-04T02:05:06Z）和 [Developer commands](https://learn.chatgpt.com/docs/developer-commands)。同一天在 Linux 上安装 `@openai/codex@0.174.0`，`codex --version` 为 `codex-cli 0.174.0`。独立 `HOME` 与 `CODEX_HOME`，未登录。读了 `codex --help`、`codex resume --help`、`codex cloud --help`、`codex exec --help` 和 `codex features list`。`tui_workspace` 为 stable / true。没有打开 TUI，没有重新实测 `/config`、Steer 和 `/keymap`。2026-11-21 在 `codex-cli 0.171.0` 上的 `features list` 记录仍留在 0.171 那一节。`/config` 与 Steer 的起始版本仍按 2026-10-15 的 CLI 0.163.0。Images 2.6 与本地线程内存沿用 2026-11-04 的原文。文中「我的用法」是建议顺序，不是官方强制流程。下面编号 1 到 8 仍是原来的八项目录。0.171 的默认值和 0.174 的三个入口单独成节，避免和搜索描述里的「8 个」错位。原有三张侧边聊天图保留，没有新增图片。

很多人第一次用 Codex，会把讨论、改文件、排错、复查全堆进同一个长会话。功能其实不少，但真正决定「顺不顺手」的，往往是几件小事：

1. **设置能不能快速改对**（不用退出去翻 `config.toml`）。
2. **它还在跑的时候，能不能及时纠偏**（不用干等一轮结束）。
3. **常用操作能不能变成肌肉记忆**（快捷键、侧边讨论、单独审查）。

2026-10 的 CLI 0.163.0，把前两件补强了：可搜索的 `/config`、回应中的即时 Steer，以及 `/keymap` 的 leader key。2026-11-20 的 CLI 0.171.0 改了两件每天会碰到的默认值：模型目录的默认选择是 GPT-6.2 Sol，终端工作区默认开启。下面按「先学什么」列一张清单；每条都对应官方文档、正式 changelog 或已单独成文的说明。

## 先看一张总表

| 你想做什么 | 先用什么 | 官方要点 |
|---|---|---|
| 搜设置、改偏好 | `/config` | 跨分类搜索；支持项立即生效；标明需重启项（CLI 0.163.0） |
| 它还在输出／跑工具时改方向 | 直接发跟进（Steer） | 回应中发送可立刻纠偏；打断也会停掉活跃的 Code Mode 单元及其嵌套工具调用 |
| 这一轮先别打断，只记下下一句 | `Tab` 排队 | 排队的提示／斜杠／本地命令在**下一轮**才解析执行 |
| 改快捷键、设 leader key | `/keymap` | 写入 `tui.keymap`；leader 默认 `Ctrl+X`；提示保持到选定或取消；语音静音改到 `F9` |
| 重启托管后台服务 | `/daemon` | 会提示可能打断的工作，确认后重启并自动重连 |
| 方案讨论不污染主会话 | `/side` | 记录与主会话分开。0.171 起终端工作区默认开启，已保存的侧聊可以在侧栏里重新打开 |
| 改完先看问题再动手修 | `/review` | 审查工作区变更；可用 `/diff` 看具体 diff |
| 确认当前模型、权限、用量和速率限制 | `/status` | 0.174.0 的 Release：标签页报告，含实时用量、速率限制、当前对话已确认的权限，可复制单项或整份。Developer commands 另有较短说明，见第 7 节 |
| 在对话里出图、改图或做 GIF | `$imagegen`，或直接描述图像 | Images 2.6；编辑在 overlay 中完成。详见专文 |
| 长本地线程把内存越抬越高 | 升级当前客户端后再量一次 | 2026-11-04 公告没有写版本号。详见专文 |

只读工具并行、Daybreak 等也在 0.163.0 里，属于「知道就好」：见文末补充，不必一上来就调。

## 1. `/config`：把设置面板当搜索框用

以前改偏好，多半是记键名、开 `~/.codex/config.toml`，或在零散的斜杠命令之间跳。**从 CLI 0.163.0 起**，在 TUI 输入 `/config` 可以：

- **按分类搜索**偏好；
- 对**支持即时生效**的项直接改；
- 看清哪些改动**需要重启**才生效。

这和 Developer settings 里「部分选择器只影响当前会话、部分可保存为默认」的思路一致：日常先在面板里改；要写成长期默认，再落到 `config.toml`（用户级 `~/.codex/config.toml`，受信任项目可用 `.codex/config.toml`）。

**我的用法**：新环境先打开一次 `/config`，搜 `model`、`approval`、`sandbox`、`tui` 这几个词，把默认模型和审批策略看一眼。需要一次性覆盖时，再用启动参数 `--model`、`--sandbox`、`-c key=value`（命令行优先级最高）。

不确定当前生效的是哪一层配置时，用 `/debug-config` 看层级顺序；会话摘要用 `/status`。

## 2. 即时 Steer：它还在说的时候就能纠偏

官方在 Interactive shortcuts 里写得很清楚：

- **Codex 正在工作时按 Enter**：把新指令**注入当前这一轮**（即时纠偏）。
- **按 Tab**：把跟进提示、斜杠命令或本地 shell 命令**排到下一轮**。
- 前缀 `!`：在当前审批与沙箱策略下跑本地命令。

CLI 0.163.0 进一步写明：在 Codex **正在回应时发送跟进**，可以**立刻 Steer**；打断一轮时，也会停掉活跃的 Code Mode 单元及其嵌套工具调用。桌面端同期修复里也提到次要窗口里的 Steer 恢复——说明「中途改口」已是产品主路径，不是隐藏技巧。

怎么选：

| 场景 | 做法 |
|---|---|
| 发现它跑偏了、改错目录了、范围扩太大了 | 立刻发一句纠正（Steer） |
| 现在这轮想让它做完，下一句再换任务／切模型 | `Tab` 排队，例如先排 `/model` 或下一条提示 |
| 只想停手 | 按客户端的中断快捷键（可用 `/keymap` 查看／改绑） |

**我的用法**：Steer 只写「纠正与边界」，例如「不要改测试以外的文件」「先停在只读调查」。不要把一整段新需求叠上去——那更容易让当前轮上下文更乱；大转弯时宁可打断后开新提示，或用下面的 `/side`。

## 3. `/keymap`：快捷键与 leader key

`/keymap` 用来查看、修改并持久化 TUI 快捷键。官方预期：改完后写入 `config.toml` 的 `tui.keymap`。

键名写法如 `ctrl-a`、`shift-enter`、`page-down`。**上下文相关绑定**优先于 `tui.keymap.global`；某个动作写成**空列表**表示取消绑定。

0.163.0 起还可在 `/keymap` 里配置 **leader key**：

- 默认是 **`Ctrl+X`**；
- 快捷键提示会**一直开着**，直到你选定或取消；
- **语音静音**改到 **`F9`**。

Config basics 里也有 `tui.keymap` 示例（如全局打开 transcript、composer 提交键等）。改之前先在 `/keymap` 里看清当前上下文（global／composer／chat…），避免把「提交」和「打断」绑冲突。

**我的用法**：只改你每周至少用十次的动作（打断、复制最近输出、打开 transcript）。leader key 适合「一组快捷键」；若你几乎不用组合键，保持默认即可。

## 4. `/daemon`：后台服务要重启时走这里

TUI 的 `/daemon` 用于查看与托管后台服务相关的连接与操作。0.163.0 起支持从这里**重启托管后台服务**：Codex 会**警告可能打断的工作**，确认后重启并**自动重连**。

适合：服务版本／功能开关和当前 CLI 不一致、远程控制异常、官方提示需要更新后台组件时。不要把它当成「卡一下就重启」的万能按钮——先看警告里会丢什么。

## 5. `/side`：方案讨论留在侧边

2026-11-21 的 Developer commands 写：`/side` 用来在主对话继续的同时，另开一条对话问后续问题。可以带一句内联文字。侧聊记录与主对话分开；人在侧聊里时，界面仍显示主对话的状态，方便判断主对话是否还在跑。

同一页的限制：

- 侧聊默认是临时的。
- 在开启了 `features.tui_workspace`、并且有已保存历史的本地全屏会话里，单独的 `/side` 会重新打开已有侧聊，`/side` 后面带提示则会新开一条。重启之后，可以从侧栏再打开保存过的侧聊。
- 已在侧聊里时，不能再开一层 `/side`。
- **审查模式（review）期间不可用**。

0.171.0 起终端工作区默认开启，所以上面「工作区开着才能从侧栏找回侧聊」对空配置已经成立。怎么关、侧栏里还有哪些预览，见下一节链到的专文，这里不重复。本文没有打开 TUI，没有看到侧栏。斜杠命令总表仍把 `/btw` 写成 `/side` 的别名；详细的 `/side` 小节没有再写一遍这个别名。本文没有在 TUI 里输入 `/btw`。

**我的用法**：架构二选一、要不要引入依赖、风险清单——放 `/side`；已经定稿的执行指令，再回到主会话。不要把侧聊当长期档案；需要留档时用 `/export` 或自己的交接笔记。

## 0.171 起的默认值：GPT-6.2 Sol 与终端工作区

这一节不是第 9 条技巧。Release 和空配置上的 `features list` 只说明两件默认值，用法都有专文。

- **GPT-6.2 Sol** 是模型目录的默认选择，Astra 同时进了目录（#62106）。套餐、企业开关和你自己写过的 `model` 仍会改变实际看到的模型。怎么选、怎么切换，见 [GPT-6.2 Astra 与 Sol](../10-配置模型与权限安全/29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md)。
- **终端工作区默认开启**（#61352 等）。0.171.0、空配置下，`tui_workspace` 的 stage 是 `stable`，有效状态是 `true`。并排的 `/side`、多标签页、重启后恢复，以及文档、图片和子代理记录的预览，见 [终端工作区](./27-Codex终端工作区-并排side-chat多标签页与重启后恢复.md)。
- 升级说明、`codex exec --remote`、`/rc` 与 `/remote` 不在这篇展开，见 [Codex CLI 0.171.0](./30-Codex-CLI-0.171-默认GPT-6.2-Sol-终端工作区默认开启与exec-remote.md)。

2026-11-21 查询，npm `latest` 是 `0.171.0`。那是当时的记录。2026-12-06 再查，`npm view @openai/codex version` 为 `0.174.0`。同一响应里的 `time.modified` 是 `2026-12-06T01:08:38.039Z`，版本字符串仍是 0.174.0，本文不把它解释成另一个版本。

（桌面端若还有「快速聊天／旁路入口」，以你当前 App 菜单为准；CLI／TUI 以 `/side` 为官方入口。）

桌面端若用输入框斜杠或选中文字开侧聊，界面如下（与 CLI `/side` 同源能力，入口文案以当前 App 为准）：

![图一　输入 `/side` 发起临时侧边聊天](../图片素材/12-官方工具与集成/11-Codex常用功能清单/04-操作步骤.jpg)

![图二　选中文字后在侧边聊天中提问](../图片素材/12-官方工具与集成/11-Codex常用功能清单/05-操作步骤.jpg)

![图三　从任务菜单打开侧边聊天](../图片素材/12-官方工具与集成/11-Codex常用功能清单/06-操作步骤.jpg)

## 0.174.0 清单上的三个入口

这一节不是版本文，也不是第 9 到第 11 条技巧。只补三件每天会碰到、而 0.171 那一节还没有的入口。细节以 2026-12-04 的更新日志和 [rust-v0.174.0](https://github.com/openai/codex/releases/tag/rust-v0.174.0) 为准。子命令总表见 [CLI 命令速查](../16-图解与速查/01-Codex-CLI命令速查-子命令与启动参数.md)。那篇在 main 上的正文这次没有改；0.174 的启动方式以本节引用的 Release 为准。

### 在终端开或重开 Cloud 对话

Release 的原文是：

> Start a Cloud chat with `codex --cloud`, or reopen one with `codex resume --cloud`. Use `--env <ENV_ID>` to choose an environment for a new chat. The terminal also remembers the environment you select for each project.

适合已经在终端里、要把这一次会话开到 Cloud 的人。`--env` 只在和新的 `--cloud` 对话一起用时选择环境。终端会记住每个项目选过的环境。这篇没有登录，没有选过环境，没有看到这份记忆。

2026-12-06 的 `codex --help` 把 `--cloud` 说明为 “Open the session on Codex Cloud”，把 `--env <ENV_ID>` 说明为 “Use this saved Cloud environment when starting a thread with --cloud”。`codex resume --help` 里也有这两个旗标，说明文字相同。

CLI 页和 `codex cloud --help` 仍是另一条命令。帮助第一行是 `[EXPERIMENTAL] Browse tasks from Codex Cloud and apply changes locally`，子命令为 `exec`、`status`、`list`、`apply`、`diff`。0.169 当时的终端 Cloud connection 见 [Codex CLI 0.169.0](./25-Codex-CLI-0.169-侧边对话标签页任务搜索与终端Cloud连接.md)。不要把 `--cloud`、`resume --cloud` 和实验性的 `codex cloud` 写成同一个开关。

同一天的 Developer commands 斜杠总表里还有 `/cloud`（在云端执行可用时，让当前对话在云端跑）、`/cloud-environment`（为对话选择云端环境）和 `/local`（在本地工作区跑）。这三句是该表的说明，不是 Release 里 `codex --cloud` 那一条的改写。这篇没有打开 TUI，没有核对斜杠命令和启动参数是不是同一个菜单。

### Agent Command Center：本地任务和 Cloud 任务放在一起

Release 的原文是：

> Browse local and connected Cloud tasks together in the Agent Command Center. With `features.tui_workspace` enabled, you can dock and resize the task list beside a full-screen conversation on wide terminals.

顶层帮助把 `codex agents` 说明为 “Open the agent command center to browse and switch sessions”。并排、停靠和调整宽度，Release 写明与 `features.tui_workspace` 有关，并且是宽终端。2026-12-06 空的 `CODEX_HOME` 里，`codex features list` 显示 `tui_workspace` 为 `stable`、有效状态 `true`。这只说明空配置下开关是开的。这篇没有打开命令中心，没有看到本地任务和 Cloud 任务列在一起，也没有拖过分隔线。工作区里还有哪些预览，见 [终端工作区](./27-Codex终端工作区-并排side-chat多标签页与重启后恢复.md)。0.171 怎样把工作区改成默认开启，见 [Codex CLI 0.171.0](./30-Codex-CLI-0.171-默认GPT-6.2-Sol-终端工作区默认开启与exec-remote.md)。

### `/status`：标签页报告

Release 的原文是：

> `/status` opens a tabbed report with live usage, rate limits, and the active chat’s confirmed permissions. Copy an individual field or the whole report.

Developer commands 同一天还有这些较短的说明，和上面这句并列：

- 命令表：显示会话配置和 token 用量，用来确认活跃模型、审批策略、可写根和剩余上下文。远程连接时，说明还写会显示远端地址和服务版本。
- 页末简表：显示对话 ID、上下文用量和速率限制。
- 复制：在 `/status` 之后用 `/copy`，复制整份状态或单个字段。

三处官方文字都留着。这篇没有打开 TUI，没有看到标签页，也没有复制过报告。用量数字怎么读，见 [用量额度](../10-配置模型与权限安全/08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)。

## 6. `/review` + `/diff`：改完先审，再决定修

原文「单独开一次 Review」仍然成立，且有正式命令：

1. `/review`：让 Codex 审查工作区变更（行为变化、缺测等）；默认用当前会话模型，也可在 `config.toml` 设 `review_model`。
2. `/diff`：查看 Git diff（含尚未被 Git 跟踪的文件）。

非交互场景还可用终端子命令 `codex review`（例如 `--uncommitted`、`--base`、`--commit`），与 TUI 内 `/review` 是同一类能力的不同入口。

**我的用法**：审查提示里写清「只报告、先不改」。需要修的时候再开新一轮，避免「审查顺手改掉」把证据冲掉。权限更松的环境里尤其重要——审批与沙箱细节见《权限、沙箱与审批》。

## 7. 另外五个高频入口（知道位置就够）

这些不是 0.163.0 新发明，但和上面几项一起构成日常工作台：

| 命令 | 用途 |
|---|---|
| `/model` | 切换当前模型；支持时还可选推理强度。列表以账号／工作区目录为准。 |
| `/permissions` | 会话中调整审批预设（如 Auto／Read Only）；有命名权限档案时也会出现。 |
| `/status` | 0.174.0 的 Release 写的是标签页报告：实时用量、速率限制、当前对话已确认的权限，可复制单项或整份。Developer commands 的较短说明仍包括模型、审批、可写根、用量；远程连接时还会显示远端地址与服务版本。 |
| `/compact` | 长对话后压缩可见上下文，保留要点、腾出窗口。 |
| `/copy`（或 `Ctrl+O`） | 复制**最近一次已完成**的 Codex 输出；进行中的一轮不会当「最新完成」。 |

文件定位继续用 `@` 搜索工作区路径，或 `/mention` 挂上指定文件。需要持久仓库说明时用 `/init` 生成 `AGENTS.md` 草稿，再自己改到可提交。

## 8. 0.163.0 里「知道即可」的两项

- **只读工具并行**：独立的只读工具（含 skill、memory、会话历史查找等）可以并行跑。你通常不用开关；体感是调查类步骤有时更快。不要据此假设「写文件／跑命令也会无脑并行」——并行范围是 changelog 写明的只读类。
- **Daybreak**：对符合条件的账号默认开启；`codex exec` 在服务端提供且使用 API key 时也可选用。是否出现、如何计费以你的账号与模型目录为准，本文不展开资格表。

桌面端另有 **Composer predictions**（回应后在输入框给出下一句草稿，`Tab` 接受为可编辑草稿、不会替你发送）：Beta，年龄与套餐／地区有限制，且限本地与 SSH 线程上的 GPT-6 Astra／GPT-6.1 Sol。不符合条件时看不到是正常的。

## 我建议的启用顺序

不是官方步骤，按这个顺序改，通常第二天就能感到差别：

1. **更新到当前稳定版 CLI**。2026-12-06 查询，npm 的 `version` 是 0.174.0。更新日志给出的命令是 `npm install -g @openai/codex@0.174.0`。本文装的是带版本号的同一包，装在独立前缀里，`codex --version` 为 `codex-cli 0.174.0`，没有执行全局的 `npm install -g`。`/config`、Steer 和 `/keymap` 从 0.163.0 就有；0.171 改的是默认模型和终端工作区；0.174 在这份清单里补的是 `codex --cloud`、并排任务列表和标签页 `/status`。
2. 打开 **`/config`**，确认默认模型与审批／沙箱相关项；需重启的项记下来。目录默认是 GPT-6.2 Sol 时，以你账号里实际列出来的为准。
3. 故意做一次 **Steer**：让它开始改文件后，发一句收窄范围，确认它转向而不是无视。
4. 打开 **`/keymap`**，确认打断与复制键；leader 不熟就保持 `Ctrl+X`。
5. 下一场稍大的任务：方案分歧用 **`/side`**，落地后用 **`/review`**，必要时 **`/diff`**。工作区默认开着时，侧聊可以留在侧栏。

若只改两处：先练 **Steer vs Tab 排队**，再练 **`/config`**。前者减少「看它跑错却只能干等」，后者减少「改个设置要退出重来」。

## 9. 图像：Images 2.6 与 `$imagegen`

2026-11-04 起，Images 2.6 进入 ChatGPT、Codex 和 API。在 Codex 里要一张图或改一张图时：

- 直接描述图像，或写上 `$imagegen` 显式调用图像技能。
- 已有图片用参考图、`-i` / `--image`，或在 IDE 扩展里按住 Shift 拖进输入框。
- 编辑改在 overlay 里完成，不再为了改图打开侧栏。可以选中一块区域，再说明这块要改什么、其余保持不变。
- 内置出图使用文档中的模型名 `gpt-image-2`，计入 Codex 一般用量，平均比同类非出图回合快 3 到 5 倍耗尽额度。
- API 侧再选 `gpt-image-2.6-flare` 或 `gpt-image-2.6-sunburst`。GIF 的 `frame_count` 属于生成接口，不是 `/config` 里的一项。

步骤、用量和 API 字段见 [Codex Images 2.6](./19-Codex-Images-2.6-GIF生成与overlay编辑.md)。把当前窗口发给对话，或让 Codex 去点别的桌面应用，分别走窗口截图和 [Computer Use](./03-Codex使用Computer-Use操作桌面应用.md)，不要用出图代替。

## 10. 性能：本地线程内存

2026-11-04，Codex 工程师说明：本地线程变长后，即使用户没有再启动其他进程，内存也会升高；修复已经推出。公告和图都没有写 App 或 CLI 版本号。2026-11-05 查询时，npm 上 `@openai/codex` 的 latest 仍是 0.166.0，那一版的更新日志里也没有这条修复。2026-11-21 查询时 latest 已是 0.171.0；0.171.0 Release 顶部的新功能、修复和杂项里仍然没有这条内存说明。所以版本归属维持原状：不要用当天的 npm 版本号代替那次公告。

升级到当前客户端后，打开同一条长本地线程，用系统的活动监视器或任务管理器看整个应用的物理内存是否还随回复爬升。磁盘被崩溃转储占满，是另一篇的排查。完整顺序见 [本地线程内存占用过高怎么办](../15-故障排查与常见问题/06-Codex本地线程内存占用过高怎么办.md)。

## 参考资料

- [Developer commands（斜杠命令与交互快捷键）](https://learn.chatgpt.com/docs/developer-commands)
- [Developer settings](https://learn.chatgpt.com/docs/developer-settings)
- [Config basics（`config.toml` 与 `tui.keymap`）](https://learn.chatgpt.com/docs/config-file/config-basic)
- [ChatGPT & Codex changelog](https://learn.chatgpt.com/docs/changelog)（2026-12-06 打开，最新稳定 CLI 为 2026-12-04 的 0.174.0；`/config` 与 Steer 的起始版本仍是 2026-10-15 的 0.163.0）
- [rust-v0.174.0](https://github.com/openai/codex/releases/tag/rust-v0.174.0)
- [rust-v0.171.0](https://github.com/openai/codex/releases/tag/rust-v0.171.0)
- [Introducing Images 2.6](https://openai.com/index/introducing-images-2-6/)（2026-11-04）
- [Image generation](https://learn.chatgpt.com/docs/image-generation)
- [Andrew Ambrosino：local threads 内存说明](https://x.com/ajambrosino/status/2118028125707923513)（2026-11-04）

想继续系统学习 Codex，可以访问 [CodexGuide 教程网站](https://codexguide.io)。
