---
id: codex-cli-0-175-exec-cloud-json-plugin-hooks
title: "Codex CLI 0.175.0：用 codex exec --cloud 跑云端任务并输出 JSON，/diff 看整个 worktree，插件可在 plugin.json 声明 hooks；旧 codex cloud / codex apply 已移除"
seo_title: "Codex CLI 0.175.0：codex exec --cloud、/diff 与 plugin.json hooks"
description: "Codex CLI 0.175.0 于 2026-12-09 发布。脚本用 codex exec --cloud 跑 Cloud 任务并按 JSON 流式输出，/diff 覆盖整个 worktree。插件可在 plugin.json 声明 hooks。旧子命令 codex cloud 与 codex apply 已移除。交互式 codex --cloud 仍在。"
lede: "脚本入口是 codex exec --cloud。交互式开 Cloud 对话仍用 codex --cloud。codex cloud 和 codex apply 这两条旧子命令已经不在。"
url: /guides/codex-cli-0-175-exec-cloud-json-plugin-hooks
status: published
section: guides
category: C-cli-app-usage
topic: 认识、安装与环境
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI, Cloud]
difficulty: 进阶
order: 44
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-10
date_modified: 2026-12-10
verified_on: 2026-12-10
tested_cli_version: 0.175.0
official_ref: https://github.com/openai/codex/releases/tag/rust-v0.175.0
keywords: [Codex CLI 0.175.0, codex exec --cloud, codex --cloud, Codex /diff, plugin.json hooks]
related: [codex-cli-0-174-cloud-from-terminal-status-reasoning, codex-cli-commands-cheatsheet, cloud-environments, plugin-development-marketplace, hooks-guide]
howto: false
faq:
  - q: codex --cloud、codex exec --cloud 和 codex cloud 是同一条命令吗？
    a: "三条要分开记。0.175.0 顶层帮助里的 --cloud 说明是 Open the session on Codex Cloud，这是 0.174.0 引入的交互式旗标，这一版仍在。codex exec --help 里的 --cloud 是脚本入口，Release 写用它跑 Cloud 任务、恢复已有 Cloud 线程并把结果流式输出为 JSON。codex cloud 和 codex apply 在这一版已移除：未登录时两条帮助都是 error: unrecognized subcommand，退出码 2。"
  - q: 现在就要升到 0.175.0 吗？
    a: "要用脚本跑 Cloud 任务、要在子目录里看整个 worktree 的 /diff，或者插件要在 plugin.json 里声明 hooks 的人，值得升。发布说明没有把这一版写成必须马上安装的安全公告。开始 Cloud 任务之前，先看 OpenAI 状态页。"
  - q: -c 和 --config 还能用吗？
    a: "0.175.0 的 Release 写这两面旗标已弃用，并且只限旧配置键。顶层帮助和 codex exec --help 的原文都是 Deprecated. Override a legacy configuration key. Prefer a dedicated flag or set the key in config.toml. 当天的命令文档仍把 --config 写成普通的配置覆盖，没有写弃用。本文没有拿一个具体的键去试它还会不会被接受。"
  - q: codex exec --json 是这一版新加的吗？
    a: "Release 把 codex exec --cloud 和 stream results as JSON 写在同一条新功能里。2026-12-10 的 codex exec --help 有 --json，说明是 Print events to stdout as JSONL。--json 在更早的版本里已经存在。本文没有登录，没有看到 Cloud 任务的事件流。"
---

# Codex CLI 0.175.0：用 codex exec --cloud 跑云端任务并输出 JSON，/diff 看整个 worktree，插件可在 plugin.json 声明 hooks；旧 codex cloud / codex apply 已移除

> 本文在线版：[codexguide.io/guides/codex-cli-0-175-exec-cloud-json-plugin-hooks](https://codexguide.io/guides/codex-cli-0-175-exec-cloud-json-plugin-hooks)

> 核对依据：ChatGPT Learn [更新日志](https://learn.chatgpt.com/docs/changelog) 2026-12-09 的 Codex CLI 0.175.0 条目（这次读的是网页，没有另请求 `changelog.md`），以及 GitHub Release [rust-v0.175.0](https://github.com/openai/codex/releases/tag/rust-v0.175.0)。GitHub API 的 `published_at` 为 `2026-12-09T01:53:45Z`，`created_at` 为 `2026-12-09T00:10:35Z`，`prerelease` 为 false。两处 New Features、Bug Fixes、Documentation、Chores 的条文一致。npm `dist-tags.latest` 为 `0.175.0`，该版本的 `time` 为 `2026-12-09T02:00:04.501Z`（北京时间 2026-12-09 10:00:04）。`time.modified` 为 `2026-12-09T20:47:59.487Z`，latest 没有换成更新的版本号。2026-12-10 在 Linux x86_64、Node.js v22.23.5、npm 10.9.9、独立 `HOME` 与 `CODEX_HOME`、未登录的环境里解压 `@openai/codex@0.175.0-linux-x64`。`codex --version` 打印 `codex-cli 0.175.0`。`codex login status` 为 `Not logged in`，退出码 1。跑过顶层 `--help`、`exec --help`、`exec resume --help`、`exec fork --help` 和 `resume --help`。`codex cloud --help`、`codex apply --help` 和 `codex a --help` 的退出码都是 2。没有登录，没有打开 TUI，没有执行 `codex --cloud` 或 `codex exec --cloud`。功能只按 Release 顶部说明写，不把完整提交列表里的内部 PR 标题写成用户功能。

这篇给已经在用 Codex CLI、想知道 0.175.0 该不该升的人。0.174.0 在终端里开 Cloud 对话的入口见 [Codex CLI 0.174.0](./43-Codex-CLI-0.174-终端用codex-cloud开Cloud对话-并排任务列表与tabbed-status.md)。命令怎么查见 [Codex CLI 命令速查](../16-图解与速查/01-Codex-CLI命令速查-子命令与启动参数.md)。环境、联网和密钥见 [Codex Cloud 云端环境](./12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md)。

## 先说结论

三条入口要分开记：

- **交互式**：`codex --cloud` 在 Codex Cloud 上打开这次会话。`codex resume --cloud` 的帮助说明与顶层相同。`--env <ENV_ID>` 的帮助说明是，和 `--cloud` 一起启动线程时使用已保存的 Cloud 环境。这是 0.174.0 引入的旗标，0.175.0 的顶层帮助和 `resume --help` 里都还在。
- **脚本**：`codex exec --cloud`。Release 写用它从脚本跑 Cloud 任务，恢复已有 Cloud 线程，并把结果流式输出为 JSON。`codex exec --help`、`codex exec resume --help` 和 `codex exec fork --help` 都印了 `--cloud`，说明都是 Open the session on Codex Cloud。Release 正文没有写 `exec fork`。
- **已删除的子命令**：`codex cloud` 和 `codex apply`。Release 写用 `codex exec --cloud` 做非交互 Cloud 运行。本机这两条都已无法调用。`codex a` 同样报 unrecognized subcommand。

发布说明没有把 0.175.0 写成必须马上安装的安全公告。

## 怎么升到 0.175.0

更新日志这一条给出的安装命令是：

```bash
npm install -g @openai/codex@0.175.0
```

装完新开一个终端，再核对：

```bash
codex --version
```

2026-12-10 没有执行这条全局安装。核对用的是 npm 上的平台包 `@openai/codex@0.175.0-linux-x64`：解压后运行包内的 `codex`，版本输出是 `codex-cli 0.175.0`。同一天 `npm view @openai/codex version` 的 `dist-tags.latest` 也是 `0.175.0`。

安装脚本和 Homebrew 的现行写法见 [Codex CLI 文档](https://learn.chatgpt.com/docs/cli)。渠道判断见 [Codex 怎么更新和卸载](../01-安装与首次使用/12-Codex更新与卸载.md)。本文今天没有跑安装脚本，也没有用 Homebrew。

## 脚本里跑 Cloud 任务

Release 的 New Features 第一条原文是：

> Run Cloud tasks from scripts with `codex exec --cloud`, resume existing Cloud threads, and stream results as JSON. (#65586)

2026-12-10 的 `codex exec --help` 里，和这条相关的旗标是：

| 旗标 | 帮助原文 |
|---|---|
| `--cloud` | Open the session on Codex Cloud |
| `--env <ENV_ID>` | Use this saved Cloud environment when starting a thread with --cloud |
| `--json` | Print events to stdout as JSONL |

用法行是 `codex exec [OPTIONS] [PROMPT]`。`--env` 出现在 Options 里，用法行没有把它印成必填。本文没有登录，没有提交任务，所以没有看到 JSONL 事件，也没有验证省略 `--env` 时会不会再追问。

`codex exec resume --help` 同样有 `--cloud`、`--env` 和 `--json`。`--last` 的说明是 Resume the most recent recorded session (newest) without specifying an id。Release 写可以恢复已有 Cloud 线程。帮助没有写「最近一次」是不是 Cloud 线程，本文也没有已保存的 Cloud 线程。

`codex exec fork --help` 也有 `--cloud`。这只是帮助文本里的一行。Release 顶部说明没有把 fork 写进这条新功能。

0.174.0 的交互式 `codex --cloud` 用来开一条 Cloud 对话，见 [Codex CLI 0.174.0](./43-Codex-CLI-0.174-终端用codex-cloud开Cloud对话-并排任务列表与tabbed-status.md)。环境怎么创建、联网和密钥怎么放，见 [Codex Cloud 云端环境](./12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md)。

## `/diff`、会话宽度、快捷键和 `/status`

下面四条都按 Release 原文记录。2026-12-10 没有打开 TUI，没有看到这些界面。

- `/diff` now shows staged, unstaged, and untracked changes across the entire worktree, even from a subdirectory. (#65094, #65211)
- Set `tui.max_conversation_width` in `config.toml` to limit the width of conversations and the prompt box on wide terminals. (#65216)
- Configure Unicode keyboard shortcuts and explore modifier combinations and action labels in the shortcut guide. (#65112, #65176)
- View rate limits reported by custom model providers in `/status`. (#65091)

同一天打开的 [Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference) 把 `tui.max_conversation_width` 写成整数，范围 20–65535，单位是终端列。未设置时使用整个终端宽度。开启 raw scrollback 后，内联输出仍按终端宽度折行。本文没有把这个键写进配置，也没有在宽终端里看折行。

快捷键指南和 Unicode 键名，Release 只写到上面那一句。本文没有打开 shortcut guide，不补按键表。

自定义模型提供商的配置见 [自定义模型提供商](../10-配置模型与权限安全/11-Codex自定义模型提供商-model_providers与openai_base_url.md)。`/status` 在 0.174.0 里改成带标签页的报告，见那一篇。0.175.0 的 Release 只为自定义模型提供商补了「在 `/status` 里查看对方报告的速率限制」这一句。本文没有打开 `/status`。

## 插件可以在 plugin.json 里声明 hooks

Release 的原文是：

> Agent Plugins can now declare hooks in `plugin.json` using the existing hook approval flow. (#65316)

声明写在哪、默认的 `hooks/hooks.json`、`PLUGIN_ROOT` 和重新审查，按当天的 Hooks 页整理在 [插件开发入门](../08-插件工作流/06-Codex插件开发入门-用plugin-creator打包并通过marketplace分发.md)。事件和 `/hooks` 信任见 [Codex Hooks 入门](../11-自动化与高级工作流/11-Codex-Hooks入门-hooks.json配置-信任审核与常用场景.md)。本文没有安装插件，没有在 `/hooks` 里信任。

## 修复、文档和弃用

Bug Fixes 的原文是：

- Keep the TUI responsive while loading image previews or pasting images from the Windows clipboard in WSL. (#65079, #65083, #65362)
- Restore Ctrl+C and Ctrl+D on non-ASCII keyboard layouts in supported terminals. (#65162)
- Preserve directories supplied with `--add-dir` when starting local conversations and respect workspace changes made by other clients. (#65084, #65087)
- Keep `--approve-for-me` from carrying over to later conversations opened with `/new` or `/resume`. (#65563)
- Allow local `codex exec` runs on Unix to be interrupted even when an output pipe is blocked. (#65099)
- Refresh terminal colors when switching themes, regaining focus, or returning from an external editor. (#65221, #65238)

Documentation 的原文是：

- Document streaming assistant text and reading provider-specific spending limits through the app-server API. (#65167, #65193)
- Explain how to select WebSocket transport for SSH tunnels on networks that block HTTP `CONNECT`. (#65212)

Chores 的原文是：

- Deprecated `-c` and `--config` and restricted them to legacy configuration keys. Use dedicated flags or `config.toml` for other settings. (#65357)
- Removed the legacy `codex cloud` and `codex apply` commands. Use `codex exec --cloud` for non-interactive Cloud runs. (#65173, #65586)

2026-12-10 的顶层帮助和 `codex exec --help` 里，`-c, --config` 的说明都是：

```text
Deprecated. Override a legacy configuration key.

Prefer a dedicated flag or set the key in config.toml. Use dotted paths for nested keys.
Values are parsed as TOML or, if parsing fails, as literal strings.
```

同一天的 [Developer commands](https://learn.chatgpt.com/docs/developer-commands) 仍把 `--config, -c` 写成 Override configuration values，没有写 Deprecated，命令总览里也没有 `codex cloud`、`codex apply`、`--cloud` 或 `codex exec --cloud`。旗标以 Release 和本机帮助为准。本文没有用 `-c` 覆盖任何一个键，所以没有列出哪些键仍算 legacy。

`codex cloud --help` 和 `codex apply --help` 的原文都是 `error: unrecognized subcommand`，后面跟的是 `'cloud'` 或 `'apply'`，退出码 2。`codex a --help` 同样是 unrecognized subcommand `'a'`，退出码 2。

## 本机没有做成的事

- 没有登录，没有执行 `codex --cloud`、`codex resume --cloud` 或 `codex exec --cloud`。
- 没有打开 TUI，没有运行 `/diff`、`/status` 或快捷键指南。
- 没有把 `tui.max_conversation_width` 写进 `config.toml`。
- 没有安装带 hooks 的插件，没有做信任审查。
- 没有在 Windows 或 WSL 上粘贴图片，也没有在非 ASCII 键盘布局上按 Ctrl+C。
- 没有新增图片。

## 参考资料

- [更新日志：2026-12-09 Codex CLI 0.175.0](https://learn.chatgpt.com/docs/changelog)
- [GitHub Release rust-v0.175.0](https://github.com/openai/codex/releases/tag/rust-v0.175.0)
- [Developer commands](https://learn.chatgpt.com/docs/developer-commands)
- [Configuration Reference：`tui.max_conversation_width`](https://learn.chatgpt.com/docs/config-file/config-reference)
- [Hooks](https://learn.chatgpt.com/docs/hooks)
- [Codex CLI 0.174.0](./43-Codex-CLI-0.174-终端用codex-cloud开Cloud对话-并排任务列表与tabbed-status.md)
- [Codex CLI 命令速查](../16-图解与速查/01-Codex-CLI命令速查-子命令与启动参数.md)
- [Codex Cloud 云端环境](./12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md)
