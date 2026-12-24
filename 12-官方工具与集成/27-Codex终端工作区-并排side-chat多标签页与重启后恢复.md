---
id: codex-terminal-workspace-side-chat
title: Codex 终端工作区：0.171 起默认开启，侧栏能预览文档和图片、打开子代理记录，并排 side chat 与多标签页照常用
seo_title: Codex 终端工作区：默认开启、文档与图片预览、子代理记录
description: Codex CLI 0.180.0 让 TUI 转录里的文件链接在左右两个 chat 里都能点：HTML、文档和媒体交给桌面应用，归档和安装器在文件管理器定位，源码位置、文本文件和支持的图片预览留在侧栏。本文按 0.180.0 Release、PR #68566/#68986/#68987 和源码说明 pane-local、workspace/host、/side、多标签页以及 macOS/Linux/WSL/无桌面环境的当前边界。
lede: 工作区从 0.171 起默认开启。0.180 的变化主要在转录文件链接怎么分流；pane、workspace 和 host 决定它指向哪里、能打开什么。
url: /guides/codex-terminal-workspace-side-chat
status: published
section: guides
category: C-cli-app-usage
topic: 认识、安装与环境
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 进阶
order: 27
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-11-14
date_modified: 2026-12-24
verified_on: 2026-12-24
tested_cli_version: 0.171.0
official_ref: https://github.com/openai/codex/releases/tag/rust-v0.180.0
keywords: [Codex 终端工作区, tui_workspace, Codex side chat, /side, 文件链接, pane-local, OSC 8, WSL]
related: [codex-cli-0-171-sol-default-workspace-exec-remote, codex-cli-0-169-side-chat-cloud-connection, codex-subagents-parallel-work, cli-manage-multiple-sessions, codex-cli-sidebar-open-reveal-files]
howto: true
faq:
  - q: 0.180.0 里主对话和 side chat 都能点文件链接了吗？
    a: 能，这正是 0.180.0 Release 的原文：Open file links from either chat in split view。PR #68566 说明点击在哪个 pane 开始就在哪个 pane 处理，不会顺便切换 chat；预览可不可用也由该 chat 的 workspace 决定。
  - q: 点一个 HTML 或 PDF 链接会发生什么？
    a: 按 PR #68987 和 0.180.0 源码，HTML 打开浏览器；PDF、办公文档、音频、视频和部分图片交给桌面默认应用。带行号的源码位置（例如 report.html#L12）不交给桌面，仍留在侧栏的 reader 里定位。
  - q: WSL 或 SSH 里也能这样打开吗？
    a: 不能按普通本地桌面推断。0.180.0 源码在 WSL 环境标记、无 DISPLAY/WAYLAND 的 Linux、SSH/MOSH、tmux/zellij、dev container 等场景下不把终端文件链接当成可用的本地桌面入口；远程 workspace 也没有本地转录文件可点。本文没有在 WSL 实测，这部分是 Release 与源码核对得出的边界。
  - q: side chat 是换了权限的隐藏会话吗？
    a: 不要把 side chat 当成另一套权限。官方文档说它是转录分开的旁支对话；0.169 的提交只用 “Ensure side-chat policy reaches the first model request” 说明策略需要传递，没有公开一套单独的沙箱或权限名称。
---

# Codex 终端工作区：0.171 起默认开启，侧栏能预览文档和图片、打开子代理记录，并排 side chat 与多标签页照常用

> 本文在线版：[codexguide.io/guides/codex-terminal-workspace-side-chat](https://codexguide.io/guides/codex-terminal-workspace-side-chat)

> 核对范围：2026-12-24 阅读 [rust-v0.180.0 Release](https://github.com/openai/codex/releases/tag/rust-v0.180.0)、[PR #68566](https://github.com/openai/codex/pull/68566)、[PR #68986](https://github.com/openai/codex/pull/68986)、[PR #68987](https://github.com/openai/codex/pull/68987)、当前 [Developer commands](https://learn.chatgpt.com/docs/developer-commands)，以及该 tag 的 TUI 源码（`sidebar_file.rs`、`terminal_capabilities.rs`、`app/owned_transcript.rs` 等）。**0.180.0 的点击行为依据 Release 与源码，没有打开 0.180.0 的 TUI，也没有新截图。**文中保留的命令行开关核对来自 2026-11-20 在 Linux `codex-cli 0.171.0` 上做的空 `CODEX_HOME` 检查（`features list`、`features disable tui_workspace`），因此 `tested_cli_version` 仍为 0.171.0。本次在 macOS 临时 `CODEX_HOME` 下只复核了 0.180.0 的 `codex features list`，其中 `tui_workspace` 为 `stable` / `true`。

## 这次更新了哪些边界

0.180.0 Release 的这一行是本次更新的主线：

> Open file links from either chat in split view, with local documents and media opening in their desktop apps and source locations staying in the sidebar. (#68566, #68986, #68987)

拆开看有三层：

| 变化 | 来自 | 含义 |
| --- | --- | --- |
| 左右两个 chat 都能点文件链接 | PR #68566 | 点击在哪个 pane 开始就在哪个 pane 处理；预览可不可用按该 chat 的 workspace 判断 |
| 转录文件链接不再只给 Rex | PR #68986 | 普通终端也把可见的文件名渲染成 OSC 8 文件链接；符合条件的 Windows 或 Rex 直连会话用 pane-local URL，其他受支持的 Unix 会话带 hostname；无法确认合适时不渲染 |
| 按文件类型决定去向 | PR #68987 | HTML、文档、媒体交给桌面应用；归档和安装器在文件管理器定位；源码位置、文本文件和受支持的图片预览留在侧栏 |

0.171.0 起，终端工作区默认开启，主对话旁可搜索和预览文档、预览图片、打开子代理记录。`tui_workspace` 在空配置下是 `stable` / `true`；当时的实测是在 Linux `codex-cli 0.171.0` 上跑 `codex features disable tui_workspace` 后变成 `false`，写出 `[features] tui_workspace = false`。不想用可以 `codex --disable tui_workspace`（只影响这次）或写配置。0.179.0 又给侧栏加了 `o` 打开、`f` 在系统里定位，细节见 [16-06 速查](../16-图解与速查/06-Codex-CLI侧栏文件打开与系统定位速查.md)。

## side chat 与 `/side`

现行 Developer commands 的说明（2026-12-24 打开）：

- `/side`（别名 `/btw`）打开一条 side chat：在主对话继续的同时问一个聚焦的追问，转录与主对话分开；在 side 模式里 TUI 仍显示主对话的状态。
- `/side <prompt>` 可以直接带上要问的话，例如 `/side Check whether this plan has an obvious risk`。
- **side chat 默认是临时的**。在开启了 `features.tui_workspace` 的本地全屏会话里、且有已保存历史时，`/side` 会重新打开已有 side chat，`/side <prompt>` 新开一条；重启 Codex 后可以从侧栏重新打开已保存的 side chat。
- `/side` 在另一条 side chat 里不可用，在 review 模式里也不可用。

0.168 的 Release 说过主对话旁可以并排显示 side conversation，可拖分隔条，或按 `leader z` 放大当前 pane；0.169 补了多个 side-chat 标签页，可键盘或鼠标切换，并在重启后重新打开已保存的本地 side chat。0.180.0 的 Release 没有说要移除这些行为；本文没有在 0.180.0 界面里亲眼确认。

**side chat 不等于隐藏权限会话**：命令文档只说明了转录分开和状态显示。0.169 有一个提交标题 “Ensure side-chat policy reaches the first model request”，它只说明策略要传到第一次模型请求，并没有公开另一套权限名。本文没有在 0.180.0 上输入 `/side`，也没有比较两块 pane 的审批提示。

## 侧栏文件链接的分类

依据 PR #68987 和 0.180.0 的 `sidebar_file.rs`。源码里 `default_action()` 按扩展名决定点击转录链接的默认去向；带位置的链接（`link.location.is_some()`）一律不进这个分流。下表只指 TUI 处理的转录点击，桌面动作还需满足下文的本地环境条件。Files 选择器和 reader 内的链接仍留在侧栏。

| 文件/链接 | 默认去向 | 源码细节 |
| --- | --- | --- |
| 带行号的源码位置（如 `report.html#L12`） | **留在侧栏 reader 里定位** | `transcript_action()` 遇到 location 直接返回 None |
| 未列出的文件：源代码、Markdown、表格文本等 | **留在侧栏** | 扩展名不在表里就是 `None` |
| `html`、`htm` | 浏览器打开 | `Action::OpenBrowser` |
| `png`、`jpg`、`jpeg`、`webp` | 图片预览未开启时交桌面默认应用；已开启时留在侧栏 | `(!image_preview).then_some(OpenDefault)` |
| `svg`、`gif`、`heic`、`heif`、`tif`、`tiff`、`bmp`、`avif`、`pdf`、`doc`、`docx`、`odt`、`rtf`、`xls`、`xlsx`、`ods`、`ppt`、`pptx`、`odp`、`mp4`、`mov`、`webm`、`mkv`、`m4v`、`avi`、`mp3`、`wav`、`m4a`、`ogg`、`flac`、`aac` | 桌面默认应用 | `Action::OpenDefault` |
| `zip`、`tar`、`gz`、`tgz`、`7z`、`rar`、`exe`、`app`、`dmg`、`pkg`、`msi`、`msix`、`command`（以及 `tar.xz`） | **在文件管理器里定位**，不启动 | `Action::Reveal` |
| 其他未知扩展名 | 留在侧栏 | 通常是 `None` |

几点必须一起看：

- **不会启动可执行文件**：`inspect_transcript()` 在 Unix 上遇到非 Reveal 动作会检查文件 mode，带可执行位就不交给桌面；注释写明 “Never launch executable files”。归档和安装器只做 Reveal。
- **交桌面之前会再核对文件身份**：若文件被替换或交给桌面失败，仅当这次点击仍是当前点击时才回退到侧栏。
- **侧栏里的 `o` / `f` 仍是另一套动作**：0.179.0 在 macOS/Linux 的侧栏里提供打开和定位（`open`、`open in Preview`、`open in Notepad`、`open with…`；`show in Finder` / `show in Explorer` / `show in folder` 等标签随系统变化）。本文没有在 0.180.0 上点过这些动作。
- 以上是 0.180.0 源码 `default_action` 的完整扩展名清单；Release 只写了更高层的 “local documents and media opening in their desktop apps”。

## 多标签页、pane-local 和 workspace/host

**pane-local（PR #68566）**：聚焦另一个 chat 时窗口布局可能移动；如果不处理，点下去可能打开的不是鼠标下的文件。修复后：

- 文件点击在**它开始的 pane** 里处理，不切换 chat；
- 用**那个 chat 的 workspace** 判断预览是否可用；
- 错误显示在包含链接的那个 chat；
- 已经发出但延迟完成的预览，不会在你切换 chat 后抢走焦点；
- 在另一个 chat 的链接上开始拖选时，保留当前搜索，并让后续复制快捷键使用这次拖出的选区。

**terminal file link（PR #68986）**：TUI 把可见的文档标签渲染成 OSC 8 文件链接，使用当前 thread 的本地工作目录，**不读取目标文件**。默认情况下：

| 条件 | `FileLinkHost` 行为 |
| --- | --- |
| 直连、未经过 screen（Windows，或带非空 `REX_BLOCK` 的 Rex） | `Pane`：pane-local URL，不带 hostname |
| 其他符合条件且能取得非 `localhost` 主机名的 Unix 会话 | `Named(hostname)`：链接里带主机名，供可能被转发的客户端识别 |
| stdout 不是终端、Dumb 终端、VS Code dev container、MOSH、`REMOTE_CONTAINERS=true`、WSL 环境标记、没有 `REX_BLOCK` 的 Rex | 不渲染（返回 None） |
| macOS 或 SSH 会话中，使用 WezTerm、无法确认版本至少为 1.4.0 的 Ghostty，或未知终端但带 WezTerm 环境变量 | 同样不渲染（安全回退） |

PR 的说明还补了两条：链路可能经 SSH 或 multiplexer 转发时，客户端所在主机可能与运行 Codex 的主机不同，所以要有 hostname；若错过了 thread 事件，要等到有新的 workspace 元数据之后才恢复渲染链接。源码里 `local_transcript_files()` 在远程 workspace（`uses_remote_workspace()`）或正在切换 thread 时返回 `None`，也就没有本地文件可点。

**多标签页**：0.169 的多个 side-chat 标签页、重启后恢复已保存的本地 side chat，在 0.180.0 Release 里没有被撤销。标签页属于工作区 `features.tui_workspace`，与 Cloud 连接是两回事；Cloud 连接的边界见 [0.169.0 一文](./25-Codex-CLI-0.169-侧边对话标签页任务搜索与终端Cloud连接.md)。

## macOS/Linux/WSL/无桌面差异

0.180.0 的 `terminal_capabilities.rs` 给「能不能用本地桌面」设了条件（`can_use_local_desktop()`）：

- 要是 macOS、Linux 或 Windows，stdin 是终端，stdout 直连终端；
- 终端要被识别（Windows 也接受可见的真实控制台窗口），且不是 `Dumb`；不能是远程 Rex（`REX_SERVER` 指向网络地址）；
- 不能是 VS Code dev container、SSH、MOSH、可附着（HERDR/HC）会话、tmux、zellij；
- Linux 上不能是 WSL 会话，而且必须有非空的 `DISPLAY` 或 `WAYLAND_DISPLAY`。

另外 `owned_transcript.rs` 在 WSL 环境或重连离线时直接不提供 terminal file link 的 workspace。换言之：

| 环境 | 0.180.0 预期 | 依据 |
| --- | --- | --- |
| macOS 本地直连终端 | 可渲染文件链接；符合上表的文件交给桌面应用，或 Reveal | PR #68987、`terminal_capabilities.rs`、`sidebar_file.rs` |
| Linux 本地桌面（有 DISPLAY/WAYLAND） | 同上；Linux 的桌面打开走 portal 相关实现 | 同上 |
| WSL | 不把终端文件链接当本地桌面入口；侧栏 Open/Reveal 在 0.179 就禁用 | 0.179 的 Linux [PR #68294](https://github.com/openai/codex/pull/68294) 与 0.180 源码环境标记 |
| Linux 无图形显示 | 无本地桌面，桌面动作不启用 | `can_use_local_desktop()` |
| SSH / MOSH / tmux / zellij / dev container | 不按本机桌面处理；能渲染时链接可能带 hostname，不能确认就跳过 | `terminal_capabilities.rs` |
| 远程 workspace / app server 远程工作区 | 没有本地转录文件可点 | `owned_transcript.rs` |

**边界说明**：WSL 一行来自官方 PR 与 0.180.0 源码分支，本文**没有在 WSL 实测**；tmux、远程 SSH、无桌面也同理。tmux 另有一个历史事实：0.168 提到 Ghostty/Kitty 里设 `allow-passthrough all` 时全屏 Codex 可显示图片预览和宠物，那是 tmux 选项，不是 `config.toml` 键；本文没有复核它与 0.180 文件链接的交互。

## 验证清单

以下为待实测的界面清单；命令行功能开关的核对不代表进入过 TUI：

1. 装好 0.180.0，记录 `codex --version`；用 `/status` 记录会话的模型、审批、可写目录和 token 用量（官方说明 `/status` 显示这些；`/status` 是否单列工作区路径本文未核对）。
2. 开两个 pane 或一个 side chat，分别点文本文件、带行号的源码位置、图片、HTML、PDF、压缩包、安装器类文件名；确认：源位置留在侧栏、HTML 走浏览器、文档/媒体走桌面应用、归档只 Reveal、可执行文件不被启动。
3. 保持焦点在主对话，点击另一侧 chat 的链接，确认没有切换焦点或打开错误的文件，错误提示在包含链接的那一侧。
4. 在 tmux 或 SSH 转发里再试一遍，看客户端是否收到带 hostname 的链接；若终端无法确认，链接应不出现而不是乱开。
5. 在 WSL 和无 `DISPLAY`/`WAYLAND_DISPLAY` 的 Linux 记录降级表现；把 host、终端、OS、`codex --version` 和结果写下来。

## 未实测项

- 没有运行 0.180.0 的交互式 TUI，没有点击过上面任一链接、也没有新截图。0.180.0 的交互行为来自 Release、PR 与源码。
- 没有在 macOS 的 0.180.0 上实际打开桌面应用；macOS 的 `sidebar_file/macos_tests.rs` 和 Windows/Linux 同名测试存在，但没有在本机跑。
- 没有在 WSL、tmux、SSH、无桌面 Linux 上复现降级路径。
- 没有验证 `/side` 在当前 0.180.0 里排出新 pane 的视觉变化，也没有比较 side chat 与主 chat 的审批提示。

## 参考资料

- [GitHub Release rust-v0.180.0](https://github.com/openai/codex/releases/tag/rust-v0.180.0)（New Features 中的 split view 文件链接，#68566 / #68986 / #68987）
- GitHub PR：[#68566 Open file previews from either chat in the split TUI](https://github.com/openai/codex/pull/68566) · [#68986 Extend TUI transcript file links beyond Rex](https://github.com/openai/codex/pull/68986) · [#68987 Route local TUI transcript file links by file type](https://github.com/openai/codex/pull/68987)
- 0.180.0 源码：[`sidebar_file.rs`](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/tui/src/sidebar_file.rs) · [`terminal_capabilities.rs`](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/tui/src/terminal_capabilities.rs) · [`app/owned_transcript.rs`](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/tui/src/app/owned_transcript.rs)
- OpenAI 文档：[Developer commands](https://learn.chatgpt.com/docs/developer-commands)
- 旧版核对：[rust-v0.171.0](https://github.com/openai/codex/releases/tag/rust-v0.171.0) · [rust-v0.169.0](https://github.com/openai/codex/releases/tag/rust-v0.169.0) · [rust-v0.168.0](https://github.com/openai/codex/releases/tag/rust-v0.168.0)
- 同库：[Subagents](../11-自动化与高级工作流/09-Codex使用Subagents并行处理任务.md)、[Codex CLI 管理多条任务线](../11-自动化与高级工作流/03-CodexCLI管理多条任务线.md)、[侧栏文件打开与系统定位速查](../16-图解与速查/06-Codex-CLI侧栏文件打开与系统定位速查.md)、[0.171.0 发布说明](./30-Codex-CLI-0.171-默认GPT-6.2-Sol-终端工作区默认开启与exec-remote.md)、[0.169.0 说明](./25-Codex-CLI-0.169-侧边对话标签页任务搜索与终端Cloud连接.md)
