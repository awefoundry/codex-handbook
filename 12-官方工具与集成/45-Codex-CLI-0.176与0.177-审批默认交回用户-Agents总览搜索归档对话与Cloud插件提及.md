---
id: codex-cli-0-176-0-177-approvals-archived-plugins
title: "Codex CLI 的 Agents 总览怎么管理：搜索归档对话，并在 0.179 稳定版置顶 Cloud 任务"
seo_title: "Codex CLI 0.176.0 与 0.177.0：审批默认、归档对话搜索与 Cloud /plugins"
description: "Codex CLI 的 Agents 总览可搜索、只读查看并恢复已归档对话；0.179.0 稳定版进一步加入 Cloud 任务置顶，并在共享分组不可用时提供按用户和工作区区分的设备本地置顶。"
lede: "Agents 总览的搜索和归档来自 0.176；Cloud 任务置顶已在 0.179.0 进入稳定版。共享置顶不可用时，会回退到设备本地置顶。"
url: /guides/codex-cli-0-176-0-177-approvals-archived-plugins
status: published
section: guides
category: C-cli-app-usage
topic: 认识、安装与环境
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI, Cloud]
difficulty: 进阶
order: 45
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-11
date_modified: 2026-12-18
verified_on: 2026-12-18
tested_cli_version: 0.179.0
official_ref: https://github.com/openai/codex/releases/tag/rust-v0.179.0
keywords: [Codex Agents 总览, Codex Cloud 任务置顶, Codex 已归档对话, Codex CLI 0.179, Cloud pin]
related: [codex-cli-0-174-cloud-from-terminal-status-reasoning, codex-auto-review, cli-manage-multiple-sessions, codex-cli-commands-cheatsheet]
howto: false
faq:
  - q: Cloud 任务置顶已经在稳定版里了吗？
    a: 是。0.179.0 Release 明确列出 Agents 总览中的 Cloud task pins；共享分组不可用时，PR #68029 提供设备本地置顶回退。本文没有用真实 Cloud 账号实测置顶。
  - q: 0.176.0 为什么在官方更新日志里找不到？
    a: 2026-12-11 打开的 ChatGPT & Codex 更新日志里，December 2026 的最新条目是 2026-12-11 的 0.177.0，上一条是 2026-12-09 的 0.175.0，中间没有 0.176.0。0.176.0 在 GitHub 上是正式 Release（published_at 为 2026-12-10T19:52:23Z），npm 上也有这个版本（time 为 2026-12-10T19:58:49.538Z）。本文对 0.176.0 的描述以 GitHub Release 为准。
  - q: 升级以后，审批还会交给自动审查吗？
    a: 0.176.0 的 Release 写审批请求默认直接交给你，自动审查仍可通过 approvals_reviewer 使用。对应的 PR #66480 写明，显式设置 approvals_reviewer 或托管要求要求自动审查时，仍会走自动审查。现行 Agent approvals & security 页写 approvals_reviewer = "user" 是默认。之前已经显式配置 auto_review 的，本文没有实测升级后是否保持。
  - q: 在 Agents 总览里选中一条已归档对话，会直接恢复它吗？
    a: 按 PR #66360 的说明，打开归档结果时如果后端报告这条对话已归档，会以只读方式显示它的历史，由用户再决定是否恢复；Release 写按 R 恢复。本文没有打开 TUI，没有实际搜索或恢复过归档对话。
  - q: 本文对 0.179.0 实测了什么？
    a: 2026-12-18 使用 OpenAI GitHub Release 的 macOS Apple Silicon 官方二进制确认 codex-cli 0.179.0 与登录状态；没有打开真实 Cloud Agents 总览执行 pin/unpin。
---

# Codex CLI 的 Agents 总览怎么管理：搜索归档对话，并在 0.179 稳定版置顶 Cloud 任务

> 本文在线版：[codexguide.io/guides/codex-cli-0-176-0-177-approvals-archived-plugins](https://codexguide.io/guides/codex-cli-0-176-0-177-approvals-archived-plugins)

> 核对依据：GitHub Release [rust-v0.176.0](https://github.com/openai/codex/releases/tag/rust-v0.176.0)、[rust-v0.177.0](https://github.com/openai/codex/releases/tag/rust-v0.177.0) 与 [rust-v0.179.0](https://github.com/openai/codex/releases/tag/rust-v0.179.0)。2026-12-18 使用 OpenAI GitHub Release 的 macOS Apple Silicon 官方二进制确认 `codex-cli 0.179.0` 与登录状态；没有打开真实 Cloud Agents 总览，也没有执行 pin/unpin。0.176、0.177 的历史核对记录保留。

这篇给已经在用 Codex CLI、想了解稳定版 Agents 总览能力及 Cloud 功能边界的人。0.175.0 的 `codex exec --cloud` 和移除旧子命令，本文不重复。

## 先说结论

2026-12-11 凌晨，Codex CLI 先后发布了两个稳定版：

- **0.176.0**（2026-12-11 03:52 北京时间）：审批请求默认直接交给你，自动审查仍可通过 `approvals_reviewer` 使用；在 Agents 总览里可以搜索已归档对话、浏览历史，按 `R` 恢复；可以一次粘贴多张图片并在 transcript pager 里查看；开启 `config_tools` 后，可以编辑并确认本次会话或默认的推理强度和子代理上限；兼容的终端在恢复窗格时可以重开已保存的本地 Codex 对话；`codex exec --json` 会报告消息阶段和子代理创建事件。
- **0.177.0**（2026-12-11 08:32 北京时间）：在 Cloud 中用 `/plugins` 搜索已安装的 ChatGPT 插件，并用自动补全提及；在对话、侧边对话和 Command Center 任务之间切换时保留实时输出和编辑器状态；Vim 模式支持 `3w`、`2dd` 这类数字计数，并新增 `P`、`X`、`S`；在 Dot 对话里可以查看自动化审查卡片和任务状态；可以通过托管网关用现有凭证导出 OpenTelemetry 信号。

两个版本的发布说明都没有把它们写成必须马上安装的安全公告。

## 怎么升级并确认版本

沿用原来的安装渠道更新即可。用 npm 安装的，可以执行：

```bash
npm install -g @openai/codex@0.179.0
```

装完新开一个终端，再核对版本：

```bash
codex --version
```

2026-12-11 上午在 Linux 上解压了 `@openai/codex@0.177.0-linux-x64`，版本输出是 `codex-cli 0.177.0`。没有执行 `codex update`，也没有用安装脚本或 Homebrew。渠道判断见 [Codex 怎么更新和卸载](../01-安装与首次使用/12-Codex更新与卸载.md)。

同一台机器上还核对了几处 0.175.0 的变化在 0.177.0 里仍然成立：`codex cloud` 和 `codex apply` 都是 `error: unrecognized subcommand`；顶层和 `codex exec` 的帮助里仍有 `--cloud`；`-c` / `--config` 的帮助仍写 “Deprecated. Override a legacy configuration key.”。

## 0.176.0：审批默认交回用户

Release 原文是：“Approval requests now go directly to you by default. Automatic review remains available through `approvals_reviewer`.”

对应的 PR #66480 标题是 “Default to manual approval review”，说明写的是：默认把审批请求交给用户，包括使用 workspace-write 权限的 OpenAI 会话；自动审查仍可通过显式的 `approvals_reviewer` 设置，或在托管要求要求时使用。

现行 [Agent approvals & security](https://learn.chatgpt.com/docs/agent-approvals-security) 页写：默认情况下审批请求交给你，即 `approvals_reviewer = "user"`；自动审查只在审批是交互式的时候适用，例如 `approval_policy = "on-request"`，这时设置 `approvals_reviewer = "auto_review"` 会把符合条件的审批交给审查代理。

所以可以这样理解：

| 你的配置 | 0.176.0 之后审批交给谁 |
| --- | --- |
| 没有写 `approvals_reviewer` | 默认交给你本人 |
| 显式写了 `approvals_reviewer = "auto_review"` | 仍交给自动审查 |
| 托管要求要求自动审查 | 按托管要求 |

自动审查审什么、被拒绝后怎么办，见 [Codex Auto-review 怎么用](../10-配置模型与权限安全/33-Codex-Auto-review怎么用-哪些审批会交给审阅者-拦什么-被拒绝后怎么办与策略调整.md)。本文没有登录，没有实际触发过审批。

## 0.176.0：在 Agents 总览里找回已归档对话

Release 原文是：“Search archived chats from the Agents overview, browse their history, and press `R` to restore them.”

相关 PR 说明了细节：

- PR #65659 “Find and restore archived tasks in Agent Center”：非 Cloud 的历史搜索会包含已归档任务，显示在活动结果下方的 **Archived** 区域。
- PR #66360 “Open archived chats read-only from the Agents overview”：之前选中一条归档搜索结果可能会在用户阅读之前就恢复它；改动后按普通的对话导航打开归档结果，如果后端报告这条对话已归档，就以只读方式显示它的历史，并允许用户恢复。

也就是说，归档不再只能靠记住名字再用 `codex unarchive` 找回，可以先在 Agents 总览里搜到、看一眼，再决定是否恢复。归档、恢复和删除的基本用法见 [Codex CLI 管理多条任务线](../11-自动化与高级工作流/03-CodexCLI管理多条任务线.md)。本文没有打开 Agents 总览。

## 0.176.0：其他新功能

- **一次粘贴多张图片**：Release 写可以一次粘贴多个图片文件，并在 transcript pager 里查看图片。
- **`config_tools`**：开启后，可以编辑并确认 Codex 提议的推理强度和子代理上限，只用于当前会话，或保存为默认值。
- **终端窗格恢复**：兼容的终端在恢复窗格时，可以重开已保存的本地 Codex 对话。
- **`codex exec --json`**：会报告消息阶段和子代理创建事件，方便脚本区分过程输出和最终回复。

## 0.179.0：Cloud 任务置顶进入稳定版

0.179.0 的稳定版 Release 明确列出 Agents 总览中的 Cloud task pins，并同时引用 [#68016](https://github.com/openai/codex/pull/68016) 与 [#68029](https://github.com/openai/codex/pull/68029)。因此 12 月 15 日文中“仍是预览”的判断现在已经过时。

两项改动分工不同：

- #68016 负责在 Agents 总览里跨页面固定 Cloud thread，并允许直接 pin / unpin，不必先加载整条任务；
- #68029 在共享分组不可用时增加设备本地置顶，按用户和工作区分别保存有序 thread ID；共享 pin 可用时，以共享结果优先，本地回退不会在刷新时自动上传。

这说明“Cloud 任务置顶”已经是稳定版能力，但“你的账号当前是否显示共享置顶、是否触发本地回退”仍取决于实际 Cloud 会话与服务端状态。本文没有用真实 Cloud 账号完成 pin/unpin，所以不写成账号侧实测。

## 切换 Cloud 时排队发送

上游 PR [#66860](https://github.com/openai/codex/pull/66860) 描述了切换到 Cloud 时按 Enter 可以排队当前草稿，显示 “Queued for Cloud”；按 Esc 或 Ctrl+C 可取消，切换失败时草稿保留且不会发回源对话。该提交已包含在 0.179.0 发布标签中；在两个 Cloud 环境之间切换时仍只能编辑，不能排队发送。本文没有实测这个流程。

## 0.177.0：Cloud 里的 /plugins 与插件提及

Release 原文是：“Search installed ChatGPT plugins with `/plugins` in Cloud and mention them using autocomplete.”

官方 [Plugins](https://learn.chatgpt.com/docs/plugins) 页写，在 Codex CLI 里运行 `codex` 再输入 `/plugins` 可以打开插件浏览器，按 marketplace 分组查看、安装或卸载插件。0.177.0 把这条入口扩展到 Cloud 会话里查找已安装的插件。本文没有登录 Cloud，没有打开过这个列表。

## 0.177.0：切换界面时保留状态，Vim 模式支持数字计数

- **切换时保留实时输出**：在对话、侧边对话和 Command Center 任务之间切换时，保留实时输出和编辑器状态。0.176.0 也修过“切换线程时不再丢失部分流式回复”，两版都在处理切换时的输出。
- **Vim 模式**：支持 `3w`、`2dd` 这类数字计数，并新增 `P`、`X`、`S` 绑定。Vim 模式可以用 `/vim` 切换，也可以用 `tui.vim_mode_default` 让输入框默认进入 Vim 普通模式。

## 0.177.0：Dot 对话与托管网关

- **Dot 对话**：可以在 Dot 对话里查看自动化审查卡片和任务状态。
- **OpenTelemetry**：可以通过托管网关，用现有凭证导出 OpenTelemetry 信号。这主要面向通过网关接入的企业和团队部署。

## 修复与其他变化

0.176.0 的修复包括：

- 切换线程时不再丢失部分流式回复，也不会把待发送的输入送到错误的对话。
- Cloud 会话重连后会恢复已完成的回复和排队的输入。
- 旧版 MCP 服务器通过 HTTP 或 stdio 拒绝 discovery 请求时，仍能连接。
- `codex exec review` 在 Git 无法解析审查目标时会以错误退出，而不是一直挂起。
- Windows 上安装插件时能处理层级很深的仓库路径。
- TypeScript SDK 使用者不再需要单独安装 MCP SDK 来解析类型声明。

0.177.0 的修复包括：

- 自动压缩期间发出的引导消息会进入下一次模型请求。
- 撤回、编辑并重新提交提示时保留插件提及。
- 加载项目指令的等待时间放宽到五分钟，避免在较慢的环境里提前超时。
- 防止由 Hook 控制的 shell 和补丁参数进入模型元数据。
- 恢复 worker 时保留对工作区元数据的沙箱保护。

## 常见问题

**0.176、0.177 和 0.179 要分别安装吗？** 不用。如果只要本文介绍的 Cloud task pin，使用 0.179.0 即可。安装前仍按自己的渠道核对实际版本。

**0.176.0 的审批变化会影响脚本吗？** `codex exec` 是非交互模式，本来就不会停下来等人审批。这次变化针对的是交互式审批请求交给谁。

## 相关阅读

- [Codex CLI 0.174.0：在终端用 codex --cloud 开 Cloud 对话](./43-Codex-CLI-0.174-终端用codex-cloud开Cloud对话-并排任务列表与tabbed-status.md)
- [Codex Auto-review 怎么用](../10-配置模型与权限安全/33-Codex-Auto-review怎么用-哪些审批会交给审阅者-拦什么-被拒绝后怎么办与策略调整.md)
- [Codex CLI 管理多条任务线](../11-自动化与高级工作流/03-CodexCLI管理多条任务线.md)
- [Codex CLI 命令速查](../16-图解与速查/01-Codex-CLI命令速查-子命令与启动参数.md)

## 参考资料

- [GitHub Release rust-v0.176.0](https://github.com/openai/codex/releases/tag/rust-v0.176.0)
- [GitHub Release rust-v0.177.0](https://github.com/openai/codex/releases/tag/rust-v0.177.0)
- [GitHub Release rust-v0.179.0](https://github.com/openai/codex/releases/tag/rust-v0.179.0)
- [PR #68016：Support cloud thread pins in the TUI agents overview](https://github.com/openai/codex/pull/68016)
- [PR #68029：Support device-local pins for Cloud tasks in the TUI](https://github.com/openai/codex/pull/68029)
- [ChatGPT & Codex 更新日志](https://learn.chatgpt.com/docs/changelog)
- [Agent approvals & security](https://learn.chatgpt.com/docs/agent-approvals-security)
- [Plugins](https://learn.chatgpt.com/docs/plugins)
