---
id: codex-cli-sidebar-open-reveal-files
seo_title: "Codex CLI 侧栏文件 Open / Reveal 速查：macOS、Linux 与 WSL 边界"
title: "Codex CLI 侧栏按 f 定位什么：文件预览与当前文件夹的区别"
description: "0.179.0 在 macOS 与 Linux 桌面给侧栏文件预览加了 o 打开、f 定位（macOS 0.179.0 走 NSWorkspace，0.180.0 才改用 /usr/bin/open -R）。主分支 PR #70989 又把 f 用于文件夹列表：页脚按钮和 f 把当前文件夹交给系统文件管理器——macOS 在 Finder 里显示选中的子项，空目录则显示目录本身，不承诺进入目录；Windows/Linux 则是打开该目录。本文说明列表键优先、目录被替换会失效、macOS 当前选中子项在交接前消失仍可能失败，以及 WSL、远程会话与 Linux 无 display 的边界。该目录动作已见于 0.181.0-alpha.25 预发布，0.180.0 稳定版没有。"
lede: "侧栏显示文件预览时，f 定位的是这个文件；显示文件夹列表时，主干的 f 把当前文件夹交给系统文件管理器。macOS 是 reveal 选中子项或目录本身，Windows/Linux 才是打开目录；版本和适用环境也不同。"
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
date_modified: 2026-12-27
verified_on: 2026-12-27
tested_cli_version: 0.179.0
official_ref: https://github.com/openai/codex/releases/tag/rust-v0.179.0
keywords: [Codex CLI 侧栏, Codex Open 文件, Reveal Finder, XDG desktop portal, WSL, list.reveal_in_file_manager, 空文件夹]
related: [codex-cli-tui-customization, codex-cli-commands-cheatsheet, codex-terminal-workspace-side-chat]
howto: true
faq:
  - q: 0.179.0 里按 f 能打开当前文件夹吗？
    a: '不能。0.179.0 的 f 只用于侧栏里的文件预览，在 Finder 或 Linux 文件管理器里定位那个文件。文件夹列表的 Reveal 来自 2026-12-27 合并的主干 PR #70989；它已见于 0.181.0-alpha.25 预发布，0.180.0 稳定版没有。'
  - q: 空文件夹也能定位吗？
    a: '可以，但要按平台理解动作：主分支 #70989 的测试和 PR 描述写明，即使目录是空的，页脚按钮和 f 仍然能把当前文件夹交给系统文件管理器。macOS 的测试是让 Finder 显示并选中这个目录本身，不保证进入目录；Windows 用 Explorer、Linux 用文件管理器打开该目录。0.179.0 没有这个目录动作，0.180.0 稳定版也没有；0.181.0-alpha.25 预发布已含。'
  - q: f 已经配给了别的动作会怎样？
    a: 已有的 list 绑定优先。比如你把 tui.keymap.list.move_down 设成了 f，新的 reveal_in_file_manager 默认绑定会被清空，不会覆盖你的设置；也可以显式把 tui.keymap.list.reveal_in_file_manager 设成别的键。
  - q: 目录被替换后为什么按了没反应？
    a: 上游会在交给桌面之前复核目录身份。目录里的文件增删改通常不改变目录身份，但 macOS 在交接给 Finder 时还要使用列表中当前选中的子项；如果该子项在交接前已经消失，这个动作仍可能失败。目录本身被替换（例如改名后在原路径重建同名目录）也会让动作失效，需要重新打开该目录。做这个实验请用一次性空目录，不要拿真实项目目录试。
  - q: 0.179.0 在 WSL 里能用 o 和 f 吗？
    a: '不能。Linux 实现 PR #68294 写明这些动作在 WSL 和没有本地显示（DISPLAY、WAYLAND_DISPLAY 都为空）的 Linux 会话中禁用；主干的目录 Reveal 走同一个 can_use_local_desktop() 判断，所以普通 Linux 桌面之外的 WSL、远程转发等边界仍在。这个「两个 display 都为空就禁用」的分支只对 Linux 编译生效，macOS 和 Windows 不受它控制。'
---

# Codex CLI 侧栏按 f 定位什么：文件预览与当前文件夹的区别

> 版本边界与历史记录：旧文在 2026-12-18 用 macOS Apple Silicon 的 OpenAI GitHub Release 官方二进制确认过 `codex-cli 0.179.0`，那是文件动作时期的记录。0.179.0 的 Release 写明「Open files and reveal them in your desktop file manager from the TUI sidebar on macOS and Linux」（#68082、#68294），这是**文件预览**的 Open／Reveal；当时 macOS 的 Reveal 走 NSWorkspace 的 `activateFileViewerSelectingURLs`，`/usr/bin/open -R` 是 0.180.0 才改的（0.180.0 的 `sidebar_file.rs` 注释给出的原因是 NSWorkspace 的 reveal 可能被排队到 TUI 不驱动的主 run loop）。**当前文件夹**的 Reveal 来自主分支 PR [#70989](https://github.com/openai/codex/pull/70989)（2026-12-27 00:13 UTC 合并，merge commit `ce6d538`），0.180.0 的 Release 说明里没有它；该动作已见于 0.181.0-alpha.25 预发布（其标签源码的 `keymap.rs`、`tui_keymap.rs` 已有 `reveal_in_file_manager`，`sidebar_file.rs` 已有 `selected_entry` 逻辑），0.180.0 稳定版没有。本文核对 0.179.0 与 0.180.0 的源码、0.181.0-alpha.25 的标签源码、#68082／#68294／#70989 的说明与 diff，以及合并提交上的相关源码和测试；**没有在真实 TUI 里按过这些键**。frontmatter 的 `tested_cli_version: 0.179.0` 是旧文对文件动作的核对记录，不是目录动作的实测。

## 侧栏显示模式

Codex CLI 的侧栏一次只显示一种内容，`f` 的含义跟着变：

| 侧栏显示 | 按 `f` 做什么 | 从哪来 |
| --- | --- | --- |
| 单个文件的预览 | 在系统文件管理器里定位这个文件（0.179.0 的 macOS 走 NSWorkspace；0.180.0 改为 `/usr/bin/open -R`） | 0.179.0（macOS、Linux 桌面） |
| 当前文件夹的列表 | macOS 在 Finder 里显示选中的子项，空目录则显示目录本身（reveal，不承诺进入目录）；Windows/Linux 打开这个文件夹 | 0.181.0-alpha.25 预发布已含（PR #70989），0.180.0 稳定版没有 |

所以「侧栏按 f 是定位文件还是定位文件夹」的答案是：**看侧栏现在显示的是文件还是目录，动作也随平台不同**。

## 已发布文件动作

0.179.0 Release 的 New Features 里把 macOS 和 Linux 两项列为稳定版功能：

- **macOS**（[PR #68082](https://github.com/openai/codex/pull/68082)）：侧栏选中符合条件的本地文件后，`o` 用系统应用打开，`f` 在 Finder 中显示该文件；可识别的图片交给 Preview。0.179.0 的 Reveal 调用 NSWorkspace 的 `activateFileViewerSelectingURLs`，0.180.0 才换成 `/usr/bin/open -R`。
- **Linux 桌面**（[PR #68294](https://github.com/openai/codex/pull/68294)）：`o` 通过 XDG desktop portal 选择应用打开文件，`f` 通过 portal 在文件管理器里显示文件。

这类动作只针对经过检查的本地普通文件。上游会在真正执行前重新核对文件身份：如果预览后文件已经被替换，会要求重新打开预览。Linux 版本还处理了等待 portal 响应期间文件被替换、符号链接换目标、父目录被移动等情况，避免「预览的是 A，最终打开的却变成 B」。

也别把「能交给系统打开」当成安全判断：文件能被打开，不代表内容可信；来自下载目录、未知仓库或外部工具的文件仍要按来源判断。

| 环境 | `o` | `f`（文件预览） |
| --- | --- | --- |
| macOS 本地 TUI | 用系统应用打开支持的文件 | 在 Finder 中显示文件（0.179.0 NSWorkspace；0.180.0 `/usr/bin/open -R`） |
| Linux 桌面 TUI | 选择应用打开文件 | 在文件管理器中显示文件 |
| WSL | 不适用 | 不适用 |
| Linux 无图形显示会话 | 不适用 | 不适用 |

## 主干目录页脚

PR [#70989](https://github.com/openai/codex/pull/70989)（Reveal the current TUI sidebar folder in the system file manager）把入口扩展到了文件夹列表：

- 侧栏显示文件夹列表时，**页脚**出现定位当前文件夹的按钮，默认键是 `f`；按 `f` 或点页脚按钮，把侧栏正在列出的这个文件夹交给系统文件管理器。
- **macOS 是 reveal，不是打开进入目录**：合并提交的 `sidebar_file.rs` 在 Reveal 时，如果列表里有一个可见的选中子项（`selected_entry`），就把这个直接子项作为 `open -R` 的目标，在 Finder 中显示／选中它；没有选中子项（例如空目录）时，目标是目录本身，在 Finder 中显示并选中这个目录。`macos_tests.rs` 的 `finder_reveals_the_listed_folder_even_after_a_child_changes` 断言的就是这两种命令参数。
- **Windows 打开目录**：页脚文案是 `f open in Explorer`，Reveal 用 `explorer.exe` 打开这个目录（`sidebar_file/windows.rs`）。
- **Linux 打开目录**：页脚文案是 `f open in file manager`；目录通过 portal 的 `OpenFile` 打开，文件才用 `OpenDirectory` 去父目录里显示（`sidebar_file/linux.rs` 的注释）。
- **空文件夹也可以**：即使列表里没有任何条目，页脚按钮和 `f` 仍然能把当前文件夹交给系统文件管理器——macOS 显示目录本身，Windows/Linux 打开目录。
- 文件预览与目录列表互斥：同一时刻侧栏只显示一种，所以同一个 `f` 不会在同一次操作里既定位文件又打开目录。

## 快捷键与目录替换

`f` 不是新的全局快捷键，而是 `list` 键位表里新增的动作：

- 配置项：`tui.keymap.list.reveal_in_file_manager`，默认 `f`；源码把它归在 `list` 上下文，action 名是 `reveal_in_file_manager`。
- **已有的 list 绑定优先**：如果你已经把 `f` 配给别的 list 动作（测试里的例子是 `tui.keymap.list.move_down = "f"`），新动作的默认绑定会被清空，`f` 不再触发目录 reveal，也不会覆盖你原来的绑定。这时可以显式把 `tui.keymap.list.reveal_in_file_manager` 设成另一个键：测试里设成 `r`，页脚也随之显示 `r`。
- **目录身份会复核**：交接给桌面之前，会确认要打开的目录仍是侧栏里显示的那个目录。目录里的文件增删改通常不改变目录身份，但这不等于任何变化都不会影响动作：按提交 `19f38c9` 的 `sidebar_file.rs`（340–354 行）与 `macos_tests.rs`（111–112 行），macOS 交接时还会使用列表中当前选中的子项，该子项若在 Finder 收到请求前已经消失，动作仍可能失败。**目录本身被替换**（例如改名后在原路径重建同名目录）也会让动作失效，需要重新打开目录。
- 该 PR 的测试覆盖了空文件夹、快捷键冲突、目录替换，以及挂起中的桌面请求被取消。

这些配置项和行为都来自合并后的主干源码和 0.181.0-alpha.25 预发布的标签源码；0.179.0 和 0.180.0 稳定版的配置里还没有 `reveal_in_file_manager` 这个键，0.181.0-alpha.25 的 `keymap.rs`、`tui_keymap.rs` 里已有。

## 环境复测

这次只做了静态核对（Release、PR 描述、diff、源码与测试），没有真机实测。想在自己的机器上确认，可以按下面的顺序：

1. `codex --version`：文件预览的 `o`／`f` 要求 0.179.0 及以上；目录 Reveal 需要包含 #70989 的构建（0.181.0-alpha.25 预发布已含，0.180.0 及更早的稳定版没有）。
2. 确认是本地 TUI：远程工作区、WSL 不适用。Linux 下 `can_use_local_desktop()` 还要求 `DISPLAY` 或 `WAYLAND_DISPLAY` 至少一个非空；这两个变量都为空时的禁用分支只在 Linux 编译，macOS 和 Windows 的本地桌面判断不由它们决定。
3. 在侧栏打开一个文件夹，看页脚有没有 `f show in Finder` 之类字样；按 `f` 后，macOS 是在 Finder 里显示并选中当前子项（空目录则显示目录本身），Windows/Linux 才是打开该目录。可以先用一个临时空文件夹试。
4. 如果 `f` 被别的 list 动作占用，检查是否改绑到了别的键，或修改了 `tui.keymap.list.reveal_in_file_manager`。
5. 想验证目录替换，另用一个一次性空目录：把它改名，再在原路径重建同名目录，确认动作会失效而不是打开新的同名目录。不要删除或替换真实项目目录。

找不到目录动作时先看 `codex --version`：很可能只是你的版本还没有这项改动（0.180.0 稳定版没有，0.181.0-alpha.25 预发布已含）。

## 相关阅读

- [Codex CLI 终端界面设置速查：分别配置会话宽度、窗口标题和状态栏](./03-Codex-CLI终端界面设置速查-主题补全编辑器状态栏与改键.md)
- [Codex 终端工作区与侧聊：并排 side-chat、多标签页与重启后恢复](../12-官方工具与集成/27-Codex终端工作区-并排side-chat多标签页与重启后恢复.md)
- [Codex CLI 命令速查：更新 /statusline 的 MCP 页脚、/status 月度支出与 exec resume/fork 的参数承接](./01-Codex-CLI命令速查-子命令与启动参数.md)

## 参考资料

- [OpenAI Codex CLI 0.179.0 Release](https://github.com/openai/codex/releases/tag/rust-v0.179.0)
- [PR #68082：Open local files and reveal them in Finder from the macOS TUI sidebar](https://github.com/openai/codex/pull/68082)
- [PR #68294：Enable sidebar file actions on Linux desktops](https://github.com/openai/codex/pull/68294)
- [PR #70989：Reveal the current TUI sidebar folder in the system file manager](https://github.com/openai/codex/pull/70989)
- [openai/codex Release rust-v0.180.0](https://github.com/openai/codex/releases/tag/rust-v0.180.0)
- [openai/codex Release rust-v0.181.0-alpha.25](https://github.com/openai/codex/releases/tag/rust-v0.181.0-alpha.25)
- [提交 19f38c931b1c88afc2663f3b091aec2877ae2853 的 codex-rs/tui/src/sidebar_file.rs](https://github.com/openai/codex/blob/19f38c931b1c88afc2663f3b091aec2877ae2853/codex-rs/tui/src/sidebar_file.rs)
- [同提交的 codex-rs/tui/src/sidebar_file/macos_tests.rs](https://github.com/openai/codex/blob/19f38c931b1c88afc2663f3b091aec2877ae2853/codex-rs/tui/src/sidebar_file/macos_tests.rs)
