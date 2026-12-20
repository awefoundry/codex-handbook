---
id: codex-cli-export-transcript
title: "Codex CLI 怎么导出完整对话：用 /export 保存或复制，并检查长会话分页有没有漏段"
seo_title: "Codex CLI /export 导出对话：保存、复制与长会话检查"
description: "Codex CLI 怎么导出完整对话：用 /export 保存或复制，并检查长会话分页有没有漏段。"
lede: "只摘几行用转录选择；要留当前会话的 Markdown 用 /export。长会话至少抽查首、中、尾，别用成功提示替代完整性检查。"
url: /guides/codex-cli-export-transcript
status: published
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 进阶
order: 54
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-19
date_modified: 2026-12-19
verified_on: 2026-12-19
tested_cli_version: "0.179.0, 0.180.0-alpha.8"
official_ref: https://github.com/openai/codex/pull/68976
keywords: [Codex CLI /export, 导出对话, TUI 剪贴板, 长会话分页]
---

# Codex CLI 怎么导出完整对话：用 /export 保存或复制，并检查长会话分页有没有漏段

## 先区分转录选区和整段导出

只要复制一段命令或几行回答，用[转录选择模式](./52-Codex-CLI-0.179-转录选择模式Vim复制与链接打开.md)；要保存当前会话可导出的对话记录，在 CLI 的 TUI 里用 `/export`，它会尝试读取历史，而不是只复制屏幕当前可见的选区。导出文件是可阅读的 Markdown，不是会话备份、原始事件流或恢复用文件。

> 核对范围：在 macOS Apple Silicon 验证了两份官方平台二进制的 `--version`；`/export` 已存在于稳定版 0.179.0，分页修复在 0.180.0-alpha.8 的标签源码中可见。菜单、读历史和错误分支来自标签实现与上游回归测试，未运行交互式导出、未修改剪贴板，也未复现真实历史缺页。

## 保存与复制

1. 打开目标对话，等当前回答结束，在输入框输入 `/export`。其他交互命令见[斜杠命令与快捷键](../01-安装与首次使用/14-斜杠命令与快捷键.md)。
2. 选 **Save to file** 保存 Markdown。先用私有目录和新文件名，不要直接替换上一份有效备份。若选 **Copy to clipboard**，先粘贴到本地文本编辑器核对，再决定是否转发。
3. 打开产物，确认是目标线程。发送给别人前检查命令输出、路径、用户消息和图片说明是否包含不应共享的内容；不要把整个转录直接丢到公共仓库。

## 用首尾标记抽查

练习时用一条不含真实数据的测试会话，在早期、中段和末尾的用户消息分别放入独特的标记，如 `EXPORT_CHECK_START`、`EXPORT_CHECK_MIDDLE` 和 `EXPORT_CHECK_END`。已有长会话则挑三条你确认存在的原句，不必为了标记改历史。保存后搜索：

```bash
grep -n -E 'EXPORT_CHECK_(START|MIDDLE|END)' ./conversation-check.md
```

三个锚点应都出现且顺序正确，再抽查每个锚点附近的回答。一眼能看到开头和结尾也可能漏掉中间页；三个锚点都在仍只是抽查，不证明每一条消息都齐。要保留可审计记录时，应逐段比对原会话，而不是只看文件大小。

## 预发行遇缺页如何恢复

[PR #68976](https://github.com/openai/codex/pull/68976) 修的是分页有缺口时，导出可能静默落到可见片段的问题。预发行实现会检查包括空页在内的分页；识别到缺口时，适用的备用读取只有在带回至少一个回合、且每个回合都带完整条目时才继续。若仍无法确认历史完整，会提示重试，已检测到缺页的失败路径不会覆盖现有文件或剪贴板。上游分别测了复制、新文件、替换文件和完整备用读取。不要把这项修复读成对所有后端、所有丢失类型的完整性保证。

看到 `some messages may be missing. Try /export again.`，先保留上一份文件，回到同一线程重试 `/export`，保存到另一个文件后再抽查。若反复失败，记录版本、错误原文与缺失的大致位置；必要时手工保留需要的选区，并明确标成摘录。

**参考资料**：[稳定版导出实现](https://github.com/openai/codex/blob/rust-v0.179.0/codex-rs/tui/src/app/transcript_export.rs) · [alpha.8 的分页读取](https://github.com/openai/codex/blob/rust-v0.180.0-alpha.8/codex-rs/tui/src/app_server_session/history.rs) · [导出修复与回归测试](https://github.com/openai/codex/pull/68976)
