---
id: codex-cli-sidebar-open-reveal-files
title: "Codex CLI 侧栏文件怎么在系统里打开：0.179 在 macOS 与 Linux 支持 Open / Reveal，WSL 不适用"
seo_title: "Codex CLI 侧栏文件 Open / Reveal 速查：macOS、Linux 与 WSL 边界"
description: "Codex CLI 0.179.0 的 TUI 侧栏可在 macOS 和 Linux 桌面环境中打开本地文件或在文件管理器中定位：o 打开、f 定位。Linux 通过 XDG desktop portal，WSL 与无显示环境不启用。"
lede: "0.179.0 里，TUI 侧栏的本地文件可以直接交给系统打开或定位。macOS 和 Linux 都支持，但 Linux 依赖桌面环境，WSL 不在适用范围。"
url: /guides/codex-cli-sidebar-open-reveal-files
status: published
section: guides
category: H-cheatsheets
topic: 图解与速查
content_type: 速查
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 入门
order: 6
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-18
date_modified: 2026-12-18
verified_on: 2026-12-18
tested_cli_version: 0.179.0
official_ref: https://github.com/openai/codex/releases/tag/rust-v0.179.0
keywords: [Codex CLI 侧栏, Codex Open 文件, Reveal Finder, XDG desktop portal, WSL]
related: [codex-cli-tui-customization, codex-cli-commands-cheatsheet, codex-terminal-workspace-side-chat]
howto: true
faq:
  - q: 0.179.0 在 WSL 里能用 o 和 f 打开侧栏文件吗？
    a: Linux 实现 PR #68294 明确写了该动作在 WSL 和没有 display 的会话中禁用，因此不要把普通 Linux 桌面行为套到 WSL。
  - q: macOS 上 o 和 f 分别做什么？
    a: PR #68082 说明，o 打开支持的文件，f 在 Finder 中显示该文件；可识别的图片会交给 Preview 打开。
---

# Codex CLI 侧栏文件怎么在系统里打开：0.179 在 macOS 与 Linux 支持 Open / Reveal，WSL 不适用

Codex CLI 0.179.0 给 TUI 侧栏加了两个本地文件动作：直接打开文件，或在系统文件管理器中定位它。macOS 和 Linux 的入口一致，但底层实现和适用环境不同。

> 核对范围：2026-12-18 用 OpenAI GitHub Release 的 macOS Apple Silicon 官方二进制确认 `codex-cli 0.179.0`。本文同时核对稳定版 Release、macOS PR [#68082](https://github.com/openai/codex/pull/68082) 与 Linux PR [#68294](https://github.com/openai/codex/pull/68294)。没有在 Linux 或 WSL 本地实测，也没有为本文制造界面截图。

## 一张表先记住

| 环境 | `o` | `f` | 备注 |
| --- | --- | --- | --- |
| macOS 本地 TUI | 用系统应用打开支持的文件 | 在 Finder 中显示文件 | 图片可交给 Preview |
| Linux 桌面 TUI | 选择应用打开文件 | 在文件管理器中显示文件 | 使用 XDG desktop portal |
| WSL | 不适用 | 不适用 | 上游明确禁用 |
| Linux 无图形显示会话 | 不适用 | 不适用 | 没有 display 时禁用 |

0.179.0 Release 已把 macOS 与 Linux 两项列为稳定版新功能。

## macOS：o 打开，f 在 Finder 定位

PR #68082 的行为很直接：在本地 macOS 会话里，侧栏选中符合条件的文件后：

- 按 `o`：交给系统打开；
- 按 `f`：在 Finder 中显示；
- 可识别图片用 Preview 打开。

这类动作只针对经过检查的本地普通文件。上游实现会在真正执行动作前重新核对文件身份；如果预览后文件已经被替换，会要求重新打开预览，而不是继续对旧身份执行。

## Linux：通过 XDG desktop portal

PR #68294 把同样的键位带到 Linux 桌面：

- `o` 通过桌面 portal 选择应用打开文件；
- `f` 通过 portal 在文件管理器中显示文件。

Linux 版本特别处理了文件在等待 portal 响应期间被替换、符号链接换目标、父目录移动等情况。目的不是增加权限，而是避免“预览的是 A，最终打开的却变成 B”。

## WSL 和无桌面环境为什么不适用

上游 Linux PR 明确写明：这些动作在 WSL 和没有 display 的 session 中禁用。

因此遇到这两类环境时，不要把“没有 Open / Reveal”当成 0.179 安装失败。可以继续用终端里的文件路径、`pwd`、`ls` 或编辑器自身入口定位文件；如果是远程 SSH 会话，也应在真正拥有桌面会话的那台机器上打开。

## 什么文件适合直接打开

适合用侧栏 Open 的通常是你已经在 Codex 中预览过、并且确认来源的本地文件，例如：

- 图片输出；
- 本地生成的报告；
- 你刚让 Codex 修改并准备人工检查的文件。

不要把这个动作当作安全判断器。文件能被系统打开，不代表内容可信；来自下载目录、未知仓库或外部工具的文件仍要按来源判断。

## 没看到动作时怎么查

先检查版本：

```bash
codex --version
```

再依次判断：

1. 是否至少是 0.179.0；
2. 当前是不是本地 TUI，而不是不支持该动作的远程表面；
3. Linux 是否真的有桌面显示环境；
4. 是否运行在 WSL；
5. 当前侧栏选中的是否是可操作的本地普通文件。

TUI 的其他显示与交互入口见 [Codex CLI 终端界面设置速查](./03-Codex-CLI终端界面设置速查-主题补全编辑器状态栏与改键.md)；如果是在终端工作区的侧聊和文件导航之间切换，可继续看 [Codex 终端工作区与侧聊](../12-官方工具与集成/27-Codex终端工作区-并排side-chat多标签页与重启后恢复.md)。

## 参考资料

- [OpenAI Codex CLI 0.179.0 Release](https://github.com/openai/codex/releases/tag/rust-v0.179.0)
- [PR #68082：Open local files and reveal them in Finder from the macOS TUI sidebar](https://github.com/openai/codex/pull/68082)
- [PR #68294：Enable sidebar file actions on Linux desktops](https://github.com/openai/codex/pull/68294)
