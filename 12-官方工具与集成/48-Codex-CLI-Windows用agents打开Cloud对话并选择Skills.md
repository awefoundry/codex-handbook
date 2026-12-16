---
id: codex-cli-windows-agents-cloud-skills
title: "Windows 用 Codex CLI 打开 Cloud 对话：在实验性 /agents 入口选任务，并用 $ 区分三类 Skills"
seo_title: "Windows 用 Codex CLI 打开 Cloud 对话：在实验性 /agents 入口选任务，并用 $ 区分三类 Skills"
description: "核对 Windows CLI 版本、登录和实验性入口，在 Cloud 对话中用 $ 选择正确的 Skill，并排查本地和云端列表不一致。"
lede: "在 Windows 本机的 Codex 交互式终端打开已有 Cloud 对话，再按来源从 `$` 选择 Skill。列表是否可用取决于当前账号、工作区政策和会话所在的后端。"
url: /guides/codex-cli-windows-agents-cloud-skills
status: draft
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: ["CLI", "Cloud", "Skills"]
difficulty: 进阶
order: 48
author: CodexGuide
contributors: ["CodexGuide"]
date_published: 2026-12-16
date_modified: 2026-12-16
verified_on: 2026-12-16
tested_cli_version: 0.178.0
official_ref: https://github.com/openai/codex/releases/tag/rust-v0.178.0
keywords: ["Windows", "Codex CLI 0.178.0", "/agents", "Codex Cloud", "Skills"]
related: ["windows-wsl-install-codex-cli", "codex-cloud-preview-ssh", "codex-cli-manage-multiple-sessions"]
howto: true
---

# Windows 用 Codex CLI 打开 Cloud 对话：在实验性 /agents 入口选任务，并用 $ 区分三类 Skills

适合已经用 Windows 原生 Codex CLI、想回到已有 Cloud 任务继续工作的人。先在 `/agents` 找到云端任务，再在该对话里用 `$` 选择 Skill。Windows 终端是操作入口，任务仍在 Cloud 执行。

> 核对范围：2026-12-16 核对 OpenAI 正式发布版与对应源码；在 macOS 的独立未登录环境只核对了 0.178.0 二进制、命令帮助与功能开关。没有 Windows、Cloud 登录会话或实操截图。

## 先确认版本和实验性入口

在 Windows PowerShell 中运行：

```powershell
codex --version
codex login status
codex features list | Select-String 'tui_multi_backend'
```

- 这里以正式版 `0.178.0` 为准，OpenAI 的[发布记录](https://github.com/openai/codex/releases/tag/rust-v0.178.0)显示它于北京时间 2026-12-16 06:13 发布。版本号含 `-alpha` 的是预发布包，不当作本文验收版本。
- 发布说明仍称 Windows 上的 Cloud 集成为实验性。旧补丁的 `/experimental` 快照显示 **Local and Cloud tasks**，但正式标签的 [`tui_multi_backend`](https://github.com/openai/codex/blob/rust-v0.178.0/codex-rs/features/src/lib.rs) 本身已标 `stable` 且默认开启；未登录的 0.178.0 本地帮助检查也显示 `stable true`。不必按旧快照找开关，也不要用这个值推断 Cloud 已开放。
- 确认 CLI 使用能访问目标 Cloud 任务的 ChatGPT 账号和工作区。仅凭 `login status` 不能确认 Cloud 资格或任务权限。若仍在安装阶段，先看 [Windows 和 WSL 安装 Codex CLI](../01-安装与首次使用/05-Windows和WSL安装Codex-CLI.md)，区分 Windows 原生终端和 WSL。

## 从 Windows CLI 打开 Cloud 对话

1. 在 PowerShell 输入 `codex`，打开交互会话。在输入框运行 `/agents`。
2. 找到 Cloud 来源的已有任务，先看标题和最近活动，避免打开同名本地任务；选中后按 `Enter` 打开。以当前界面上的来源、筛选和按键提示为准。
3. 打开后核对对话标题和上一条已知消息，确认它是同一条 Cloud 对话，再输入 `$`。这条路线不需要在桌面 App 里开一遍；`codex exec --cloud` 是脚本的非交互入口，不会显示该选择器。

本地会话续接见 [CLI 多会话管理](../11-自动化与高级工作流/03-CodexCLI管理多条任务线.md)。如果任务已经打开，只想预览在 Cloud 跑出的应用，见 [Cloud 预览与 SSH](41-Codex-Cloud里预览应用与SSH连接-HTTP-Previews-Desktop查看器与Set-up-SSH.md)。

## 用 $ 区分三类 Skills

| 来源 | 选择时怎么判断 | 核对边界 |
|---|---|---|
| 已上传到 ChatGPT 账号的 Skill | 同名时看选择器显示的 Skill ID | Cloud 按当前登录账号加载，插件关闭时也可以显示已上传的 Skill |
| ChatGPT 内置 Skill | 区分内置条目和同名托管条目，显式点选 | 只附加当前可读且受支持的内容；纯文字补全不等于附加文件，手输名字或粘贴链接不会触发下载 |
| 已安装 Cloud 插件的 Skill | 对照所属插件名，必要时按插件名搜索 | 需要 Cloud 插件启用且该插件可用；本地插件安装结果不能证明它在 Cloud 中可选 |

同名时不要仅凭标题选。选择一个 Cloud Skill 后如果转回本地对话，先检查草稿和所选条目；Cloud Skill 上下文不会因此变成本地 Skill。

## 按一个无敏感数据的任务验收

**合成验收示例（没有在 Windows 或 Cloud 跑过）**：准备一条专用测试对话，内容只有 `青柠茶、燕麦饼、气泡水`。回到这条对话，选择一个当前可用、你已核对来源且用途合适的文本整理 Skill，再发「把上面三项整理为三行；不要访问连接器、改文件或执行命令」。

发送前记下任务标题、来源和选中的 Skill 来源；发送后核对发送只发生一次，回复恰好三行且无额外动作。回复写对并不能单独证明 Skill 已附加；还要看发送前的显式选择和发送后的提示，不能用手输同名词替代。

## 入口缺失与重连时如何判断

- **只看到本地任务**：先核对是否用了旧 CLI、Cloud 是否对该账号和工作区可用，以及实验性的 Cloud 后端是否建立连接。连接失败时本地界面仍可用；它能打开并不代表已经连到 Cloud。
- **Cloud 任务在，但 `$` 列表少了一项**：按上表逐一核对是上传、内置还是插件条目。切换账号、权限不足、内置内容不可附加，或插件没有在 Cloud 启用，都不能靠装一个本地 Skill 补齐。
- **重连后不知道上一条有没有发出**：先看恢复后的历史和待确认消息。0.178.0 会补回断开期间的回复、保留可编辑草稿，交付不确定的消息留待核对；确认未送达后再决定重发。

## 参考资料

- [OpenAI Codex CLI 0.178.0 发布记录](https://github.com/openai/codex/releases/tag/rust-v0.178.0)
- [Windows TUI 的 Cloud 后端](https://github.com/openai/codex/pull/66867) · [上传 Skills](https://github.com/openai/codex/pull/66826) · [Cloud 插件 Skills](https://github.com/openai/codex/pull/66941) · [ChatGPT 内置 Skills](https://github.com/openai/codex/pull/67294)
- [Cloud 重连与历史](https://github.com/openai/codex/pull/67295) · [重连时编辑草稿和核对送达](https://github.com/openai/codex/pull/67361)
