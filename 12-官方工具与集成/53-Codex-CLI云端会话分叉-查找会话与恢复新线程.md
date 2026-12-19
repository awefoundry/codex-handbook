---
id: codex-cli-cloud-fork
title: "Codex CLI 云端会话怎么分叉：按 ID 或最近会话开分支，新线程打不开时用 resume 恢复"
seo_title: "Codex CLI 云端会话分叉：用 codex --cloud fork 和 resume"
description: "Codex CLI 云端会话怎么分叉：按 ID 或最近会话开分支，新线程打不开时用 resume 恢复。"
lede: "预发行版可把已有 Cloud 会话分成独立的新线程；如果分叉已经创建，只是打开失败，用提示中的新 ID 恢复，不要再分叉一次。"
url: /guides/codex-cli-cloud-fork
status: published
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI, Cloud]
difficulty: 进阶
order: 53
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-19
date_modified: 2026-12-19
verified_on: 2026-12-19
tested_cli_version: "0.180.0-alpha.8"
official_ref: https://github.com/openai/codex/pull/69107
keywords: [Codex Cloud, codex --cloud fork, Cloud 会话分叉, codex --cloud resume]
---

# Codex CLI 云端会话怎么分叉：按 ID 或最近会话开分支，新线程打不开时用 resume 恢复

想保留原来的 Cloud 对话，同时从同一段历史尝试另一条路线，可以分叉成独立线程；只想继续原对话则用 `resume`。本文讲的是**终端里的 Cloud 会话**，不等同于本地 `codex fork` 或 Git 分支。

## 检查本机版本与帮助

```bash
command -v codex
codex --version
codex fork --help
codex resume --help
```

2026 年 12 月 19 日核对时，npm 的 `latest` 为 `0.179.0`，`alpha` 为 `0.180.0-alpha.8`。在 macOS Apple Silicon 上用两份官方 npm 平台二进制、隔离配置且不登录测试：稳定版直接拒绝 `codex --cloud fork --last`；alpha.8 通过这层命令检查，随后在无 TTY 的环境停在交互终端检查。**没有执行真实分叉、验证账号可用性或复现打开失败。** 下面的选择和恢复流程来自 [OpenAI PR #69107](https://github.com/openai/codex/pull/69107) 及其测试。不能仅凭 `fork --help` 看到通用的 `--cloud` 就判断稳定版支持这组参数。

## 按 ID、名称或最近会话分叉

在支持该功能的预发行版和已获准使用 Cloud 的账号下，按你手里的信息选一条：

| 手里的信息 | 命令 | 启动前检查 |
| --- | --- | --- |
| 已知原线程 ID | `codex --cloud fork <原线程ID>` | 把占位符换成 Cloud 线程 ID，不是 Git 提交号 |
| 知道会话名称 | `codex --cloud fork '会话名称'` | 名称含空格要加引号；不确定匹配项时用选择器或 ID |
| 不知道 ID 或名称 | `codex --cloud fork` | 在选择器里核对原会话再确认 |
| 确定就是最近的 Cloud 会话 | `codex --cloud fork --last` | 同时在做多个任务时，优先用 ID 以免分错 |

PR 也覆盖 Cloud TUI 内对当前会话使用 `/fork`，以及切换时保留输入框草稿。成功后先对照原线程与新线程的身份，再在新线程里发一条无副作用的确认消息；不要用页面外观或草稿内容判断已切换。

## 恢复已创建的新线程

如果失败信息明确说**分叉已经创建，但新线程没打开**，并给出 `codex --cloud resume` 命令，直接运行提示中的命令；下例的 `NEW_THREAD_ID` 代表那个 **新线程 ID**：

```bash
codex --cloud resume "$NEW_THREAD_ID"
```

不要把上一步的原线程 ID 填回去，也不要用 `--last` 猜测。此时重跑 `fork` 可能新建第二条分叉。若提示没有给出新 ID，先查看 [Cloud 会话列表入口](./43-Codex-CLI-0.174-终端用codex-cloud开Cloud对话-并排任务列表与tabbed-status.md)，确认是否已有分叉，再决定后续动作。

## 云端环境与模型边界

分叉和恢复时，Cloud 管理线程的环境和模型；不要在这些命令上加 `--env`、`--model` 或 `-c model=...` 来换环境或模型。需要从另一环境开始时，先按 [Cloud 环境配置指南](./12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md) 选好环境，再创建新会话，不把它当成原线程的分叉。源线程、本地项目和 Cloud 环境是三件不同的事。

**参考资料**：[Cloud fork 实现与测试](https://github.com/openai/codex/pull/69107) · [稳定版 0.179.0](https://github.com/openai/codex/releases/tag/rust-v0.179.0) · [预发行版 0.180.0-alpha.8](https://github.com/openai/codex/releases/tag/rust-v0.180.0-alpha.8)
