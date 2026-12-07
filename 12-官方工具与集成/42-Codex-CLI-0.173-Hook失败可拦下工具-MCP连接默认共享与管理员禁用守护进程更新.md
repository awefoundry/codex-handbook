---
id: codex-cli-0-173-hook-onfailure-mcp-sharing-daemon-updates
title: "Codex CLI 0.173.0：同步 Hook 失败可拦下工具调用，MCP 连接默认共享，管理员能禁用守护进程更新"
seo_title: "Codex CLI 0.173.0：Hook 失败可拦工具，MCP 默认共享"
description: "Codex CLI 0.173.0 已发布。本文按 2026-12-02 的更新日志说明同步 Hook 的 onFailure、MCP 连接默认共享、管理员禁用守护进程更新和状态栏对齐，并记录未登录 Linux 上对 0.173.0 的命令核对。"
lede: "0.173.0 让失败的同步 PreToolUse 可以拦住工具，并默认共享 MCP 连接。管理员还能关掉守护进程更新。日常只看状态栏的人，知道有对齐变化即可。"
url: /guides/codex-cli-0-173-hook-onfailure-mcp-sharing-daemon-updates
status: published
section: guides
category: C-cli-app-usage
topic: 认识、安装与环境
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 进阶
order: 42
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-03
date_modified: 2026-12-03
verified_on: 2026-12-03
tested_cli_version: 0.173.0
official_ref: https://learn.chatgpt.com/docs/changelog
keywords: [Codex CLI 0.173.0, Codex Hook onFailure, Codex MCP 连接共享, features.daemon_updates, Codex 状态栏对齐]
related: [codex-cli-0-172-tab-completion-lazy-mcp-exec-resume, hooks-guide, mcp-getting-started, codex-cli-0-171-sol-default-workspace-exec-remote, codex-persistent-agent-hardening]
howto: false
faq:
  - q: "现在就要升到 0.173.0 吗？"
    a: "更新日志没有把这一版写成必须马上安装的安全公告。已经用同步 PreToolUse 当门禁、要接旧本地 MCP，或要由管理员关掉守护进程更新的人，值得看这一版。只是日常对话、不依赖这些行为的人，可以按自己的更新节奏升。"
  - q: "onFailure 的配置示例在官方 Hooks 文档里吗？"
    a: "2026-12-03 打开的 Hooks 文档没有 onFailure 字段，也没有示例。更新日志只说明受支持的同步命令 Hook 和 MCP 工具 Hook 可以把 onFailure 设为 block，失败的 PreToolUse 会阻止工具运行。示例以官方文档为准，本文不编一份文档里没有的配置。"
  - q: "features list 里看到 daemon_updates 是 true，是不是管理员已经关不掉？"
    a: "不是这个结论。2026-12-03 在空的临时 CODEX_HOME 里，daemon_updates 的阶段是 stable、有效状态是 true。随后用 codex features disable 写入了 false，下一次 features list 仍显示 true。这一版的更新日志把关闭方式写在受管 requirements.toml 或本地 MDM 策略里。本机写不了 /etc/codex/requirements.toml，没有做那一步。"
  - q: "MCP 连接默认共享，要改 config.toml 吗？"
    a: "更新日志写的是默认共享，并支持把 initialize 当作第一个请求的旧本地服务器。同一天打开的 MCP 文档和配置参考没有给出对应的配置键或示例。本文没有配置 MCP 服务器，没有观察连接是否被共享。"
---

# Codex CLI 0.173.0：同步 Hook 失败可拦下工具调用，MCP 连接默认共享，管理员能禁用守护进程更新

> 本文在线版：[codexguide.io/guides/codex-cli-0-173-hook-onfailure-mcp-sharing-daemon-updates](https://codexguide.io/guides/codex-cli-0-173-hook-onfailure-mcp-sharing-daemon-updates)

> 核对依据：ChatGPT Learn [更新日志](https://learn.chatgpt.com/docs/changelog) 2026-12-02 的 Codex CLI 0.173.0（同一天抓取页面后只读这一节），以及 GitHub Release [rust-v0.173.0](https://github.com/openai/codex/releases/tag/rust-v0.173.0)。GitHub API 的 `published_at` 为 `2026-12-02T02:16:28Z`（北京时间 10:16），`draft` 与 `prerelease` 都是 false。Release 正文的 New Features、Bug Fixes、Documentation、Chores 与更新日志这一节一致。npm `dist-tags.latest` 为 `0.173.0`。`npm view @openai/codex time` 里，`0.173.0` 的时间是 `2026-12-02T02:23:00.683Z`，包的 `time.modified` 是 `2026-12-02T23:19:54.777Z`。同一天还读了 [Hooks](https://learn.chatgpt.com/docs/hooks)、[Model Context Protocol](https://learn.chatgpt.com/docs/extend/mcp)、[Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference) 和 [Managed configuration](https://learn.chatgpt.com/docs/enterprise/managed-configuration)。2026-12-03 在 Linux、Node.js v22.23.5、独立的 `HOME` 与 `CODEX_HOME`、未登录环境里安装并运行了 `@openai/codex@0.173.0`。`codex --version` 先打印一行警告（`CODEX_HOME` 在 `/tmp` 下，拒绝创建 PATH 别名），然后打印 `codex-cli 0.173.0`。没有打开交互式会话，没有登录，没有调用模型，没有新增图片。

这篇给已经在用 Codex CLI、想知道 0.173.0 改了哪几件和自己有关的事的人。上一版的斜杠命令补全、可选 MCP 按需启动和 `codex exec resume` 见 [Codex CLI 0.172.0](./34-Codex-CLI-0.172-斜杠命令Tab补全-MCP按需启动与exec-resume恢复权限.md)。Hook 的文件位置和 `/hooks` 信任见 [Codex Hooks 入门](../11-自动化与高级工作流/11-Codex-Hooks入门-hooks.json配置-信任审核与常用场景.md)。MCP 怎么写进配置、怎么登录，见 [Codex MCP 入门](../09-MCP与外部工具/01-Codex-MCP入门-config与mcp-login.md)。

## 先说结论

0.173.0 是 0.172.0 之后的稳定版。和每天使用有关、而且更新日志写成行为变化的是这几件：

- 受支持的同步命令 Hook 和 MCP 工具 Hook 可以把 `onFailure` 设为 `block`。失败的 `PreToolUse` 检查会阻止工具运行。
- Codex 默认共享 MCP 连接，并支持要求把 `initialize` 当作第一个请求的旧本地服务器。
- 管理员可以在受管 `requirements.toml` 或本地 MDM 策略里设 `features.daemon_updates = false`，同时阻止定时和手动的守护进程更新。
- 配置服务器省略 `config_server.oauth` 时，Codex 自动发现它发布的 OAuth 端点。
- 自定义状态栏可以左、中、右对齐，或铺满终端宽度。终端 Markdown 对 Mermaid 流程图箭头的多行标签、公式的下括号标注和单字符 `\widetilde` 有渲染更新。

发布说明没有把 0.173.0 写成必须马上安装的安全公告。

谁更值得先看：已经把同步 `PreToolUse` 当作「检查失败就不能跑工具」的人；要接只接受 `initialize` 为首个请求的旧本地 MCP 的人；需要由管理员同时关掉定时和手动守护进程更新的人。只关心状态栏排版或终端里的公式、流程图，知道有这些渲染变化即可。

Hook 真正拦下一次工具调用、MCP 连接是否在两次调用之间被复用，本文都没有在会话里验证。下面除了单独标出的命令输出，行为都按更新日志转述。

## 怎么升级到 0.173.0

更新日志给出的固定版本命令是：

```bash
npm install -g @openai/codex@0.173.0
```

装完新开一个终端，再核对：

```bash
codex --version
```

2026-12-03 执行的是 `npm install -g --prefix <临时目录> @openai/codex@0.173.0`。装完后的版本行是 `codex-cli 0.173.0`。同一天查询的 npm `latest` 也是 `0.173.0`。

`codex --help` 把 `update` 写成 “Update Codex to the latest version”。本文没有执行 `codex update`，也没有打开 `codex update --help`。要钉住 0.173.0，用带版本号的 npm 命令。

同一天的 `codex --help` 还列出 `features`、`sandbox`、`plugin`、`mcp`、`debug` 等子命令。渠道判断和安装脚本、Homebrew 仍见 [Codex 怎么更新和卸载](../01-安装与首次使用/12-Codex更新与卸载.md)。本文没有跑安装脚本，也没有用 Homebrew。

## 同步 Hook 的 onFailure

更新日志和 Release 的原文是：

> Supported synchronous command and MCP tool hooks can set `onFailure` to `block`. A failed `PreToolUse` check then prevents the tool from running. (#62831)

同号提交的标题是 “Let required hooks block continuation on failure”。

句子里有三个限制：受支持的、同步的、而且是命令 Hook 或 MCP 工具 Hook。它写的是 Hook 自己失败时的策略，失败的是 `PreToolUse` 时会阻止工具运行。它没有说每一种事件、每一种异步 Hook 都会在失败时拦住后续步骤。

2026-12-03 打开的 [Hooks](https://learn.chatgpt.com/docs/hooks) 没有 `onFailure` 这个字段，配置示例里的命令 Hook 字段是 `type`、`command`、`timeout`、`statusMessage`、`additionalContextLimit`、`commandWindows` 和 `async`。MCP 工具 Hook 的字段表是 `type`、`server`、`tool`、`input`、`timeout`、`statusMessage`。更新日志只说明了行为，示例以官方文档为准。本文不补一份文档里没有的 `hooks.json`。

同一页写了 Hook **成功返回**时怎样拒绝一次工具调用，这和 `onFailure` 不是同一件事。`PreToolUse` 可以返回：

```json
{
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "deny",
    "permissionDecisionReason": "Destructive command blocked by hook."
  }
}
```

文档还接受较老的 `decision: "block"`，也可以用退出码 `2` 并把原因写到 `stderr`。这些是检查跑完并明确拒绝。`onFailure = block` 讲的是检查本身失败（更新日志用的词是 failed `PreToolUse` check）时工具还跑不跑。本文没有写一个会失败的 Hook，也没有看到工具被拦住。

Hooks 文档还写：非托管 Hook 必须先审核再信任；`/hooks` 用来查看来源、信任或停用。同步和异步的差别在同一页：把 `async` 设为 `true` 的后台 Hook 不能 block、批准或改写触发它的操作。这和更新日志把 `onFailure` 限制在同步 Hook 上是对得上的，但文档没有把 `onFailure` 写进字段表。信任步骤见 [Codex Hooks 入门](../11-自动化与高级工作流/11-Codex-Hooks入门-hooks.json配置-信任审核与常用场景.md)。

2026-12-03 的 `codex features list` 里，`hooks` 的阶段是 `stable`，有效状态是 `true`。这只说明这一版空配置下 Hook 功能开着，不能代替一次真实的 `PreToolUse`。

## MCP 连接默认共享

更新日志和 Release 的原文是：

> Codex shares MCP connections by default and supports older local servers that require `initialize` as their first request. (#62552)

同号提交的标题是 “Enable MCP connection sharing by default”。

同一天打开的 MCP 文档写的是桌面端、CLI 和 IDE 扩展共享同一份 MCP 配置，以及 OAuth、登录和远程服务器怎么接。那是配置从哪来，不是这一条所说的连接复用。配置参考里能对上的启动相关键仍是上一版文章写过的 `startup_readiness`（`connection` 或 `catalog`）和功能开关 `mcp_lazy_stdio_startup`。两页都没有把 “shares MCP connections” 写成一个配置键，也没有写 `initialize` 必须放在第一位时的示例。

2026-12-03 的 `codex features list` 里，`mcp_lazy_stdio_startup` 的阶段是 `stable`，有效状态是 `true`。这是 0.172.0 已经默认打开的按需启动开关，不是 0.173.0 这条连接共享。本文没有添加 MCP 服务器，没有抓连接日志，所以不写「共享之后少起了几个进程」。服务器怎么加，见 [Codex MCP 入门](../09-MCP与外部工具/01-Codex-MCP入门-config与mcp-login.md)。

## 管理员禁用守护进程更新

更新日志和 Release 的原文是：

> Administrators can block both scheduled and manual daemon updates by setting `features.daemon_updates = false` in managed `requirements.toml` or local MDM policy. (#62690)

同号提交的标题是 “Let administrators disable Codex daemon updates”。

它写了两件事：定时更新和手动更新一起被阻止；设置位置是受管 `requirements.toml` 或本地 MDM 策略，不是一句「用户自己在 config.toml 里关掉就生效」。

2026-12-03 在还没有 `[features]` 的临时 `CODEX_HOME` 里，`codex features list` 的对应行是：

```text
daemon_updates                           stable             true
```

`codex features --help` 写明 `list` 列出已知功能的阶段和有效状态，`disable` 在 `config.toml` 里关闭一项。随后执行 `codex features disable daemon_updates`，输出是 `Disabled feature `daemon_updates` in config.toml.`。文件里出现：

```toml
[features]
daemon_updates = false
```

紧接着再跑 `codex features list`，这一行仍是 `stable`、有效状态 `true`。本机不能创建 `/etc/codex/requirements.toml`，没有写入托管要求，也没有 MDM。所以本文只确认这个功能名出现在 0.173.0 的功能列表里，以及用户配置里写下 `false` 之后，这次 `features list` 的有效状态没有变成 `false`。更新日志描述的「定时和手动都不更新」，没有在这台机器上观察到。

同一天的配置参考在 `requirements.toml` 的功能键里有 `features.in_app_updates`，说明是设为 `false` 以禁用应用内更新，省略则更新保持默认开启。检索结果里没有 `features.daemon_updates`。不要把应用内更新和守护进程更新当成同一个开关。托管要求的层级见 [Managed configuration](https://learn.chatgpt.com/docs/enterprise/managed-configuration)。常驻代理上怎么用 `requirements.toml`，见 [Codex 常驻 Agent 怎么上锁](../10-配置模型与权限安全/27-Codex常驻Agent安全加固-照OpenAI的OpenClaw部署配requirements.toml与权限profile.md)。

## 配置服务器 OAuth 端点自动发现

更新日志和 Release 的原文是：

> Codex automatically discovers OAuth endpoints published by a config server when `config_server.oauth` is omitted. (#62824)

同号提交的标题是 “Enable OAuth discovery by default for config servers”。

同一天的配置参考对 `config_server.oauth` 有两段说明。一段写它是可选的公司登录设置，原文是 “Omit this table to fetch the bundle without credentials.” 另一段写：配置了 OAuth 时需要 `authorization_url`、`token_url` 和非空的 `client_id`，端点 URL 必须是 HTTPS。`config_server.base_url` 的说明是 Codex 会在这个基址后面接上 `/codex/config/bundle`。

更新日志写的是省略该表时自动发现服务器发布的 OAuth 端点。配置参考仍把省略写成不带凭据去取配置包。两句都来自 2026-12-03 打开的页面，本文不把它们合成一个未写出的流程。本文没有配置服务器，没有看到发现请求。

## 状态栏对齐与终端渲染的小改进

**状态栏。** 更新日志的原文是：自定义状态栏条目可以左对齐、居中、右对齐，或铺满终端宽度。（#62569、#62637）对应标题是 “Add justification to custom statusline rows” 和 “Add center and end alignment to status line rows”。

配置参考里相关的键是 `tui.status_line`，类型是 `array<string> | null`，说明是终端底部状态栏条目的有序列表，`null` 表示关掉状态栏。这一页没有写左、中、右或铺满宽度的字段名。`codex features list` 里另有 `tui_extensions_statusline`，阶段是 `experimental`，有效状态是 `false`。本文没有把它和更新日志的自定义状态栏对齐当成同一个开关。没有打开 TUI，没有看到状态栏。

**终端 Markdown。** 更新日志写：Mermaid 流程图箭头上的多行标签、显示公式里的下括号标注，以及单个字符上的 `\widetilde`，现在会渲染出来。（#62550、#62554、#62577）本文没有在终端里渲染这些片段。

## 值得知道的修复

下面按 Release 的 Bug Fixes 转述。本文没有复现这些故障，所以不写「升级后某一条报错消失了」。

- 打开的侧边预览会在磁盘上的文件变化时刷新，包括编辑器保存时直接替换文件。（#62583）
- 粘贴图片路径会生成一份私有副本，这样在发送前移走或删除原文件，附件还在。（#62687）
- Agents 概览会在另一个客户端改动之后，刷新 Cloud 线程的名称、状态和未读标记。（#62858）
- 任务提及选择器按你看到的标题做模糊匹配，并在结果里保留最近线程。（#62691）
- 正在运行的线程在重载配置、登录或登出之后，会采用更新后的审批要求和 Guardian 策略。（#62585、#62614）
- Codex 能报告服务器为什么拒绝 WebSocket 请求，包括请求过大；上传卡住或失败时也能报告。（#62749、#62771）

Documentation 一条是：TUI 风格指南说明怎样把快捷键和动作放在一起，以及 `esc close` 这类提示怎么写。（#62560）本文没有打开那份风格指南。

Chores 一条是：更小的 npm 包，减少安装或更新时的下载体积。（#62643）同一天 `npm view` 读到的 `dist.unpackedSize`，0.173.0 和 0.172.0 都是 `13341`，`fileCount` 都是 `3`。这个字段没有显出体积差。本文不把更新日志的这句改写成「已测得少下载了多少字节」。

0.173.0 的提交列表里还有 `#62593 Explain Windows sandbox logon policy failures`。这只说明发布说明里有这个标题。Windows 沙箱的选型、验证命令和 1385 仍以 Windows sandbox 文档为准，见 [Codex Windows 沙箱配置](../10-配置模型与权限安全/09-Codex-Windows沙箱-启用MXC与elevated-unelevated回退.md)。

0.171.0 起的默认模型和终端工作区，发布说明没有在这一版撤回。那一版的范围见 [Codex CLI 0.171.0](./30-Codex-CLI-0.171-默认GPT-6.2-Sol-终端工作区默认开启与exec-remote.md)。本文这次没有跑未登录的 `codex exec`，所以不重复写启动摘要里的模型名。

## 参考资料

- [ChatGPT 与 Codex 更新日志](https://learn.chatgpt.com/docs/changelog)（2026-12-02 的 Codex CLI 0.173.0）
- [GitHub Release rust-v0.173.0](https://github.com/openai/codex/releases/tag/rust-v0.173.0)
- [rust-v0.172.0...rust-v0.173.0](https://github.com/openai/codex/compare/rust-v0.172.0...rust-v0.173.0)
- [Hooks](https://learn.chatgpt.com/docs/hooks)
- [Model Context Protocol](https://learn.chatgpt.com/docs/extend/mcp)
- [Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference)
- [Managed configuration](https://learn.chatgpt.com/docs/enterprise/managed-configuration)
- npm：`@openai/codex@0.173.0`
- 同库：[Codex CLI 0.172.0](./34-Codex-CLI-0.172-斜杠命令Tab补全-MCP按需启动与exec-resume恢复权限.md)、[Codex Hooks 入门](../11-自动化与高级工作流/11-Codex-Hooks入门-hooks.json配置-信任审核与常用场景.md)、[Codex MCP 入门](../09-MCP与外部工具/01-Codex-MCP入门-config与mcp-login.md)

官方资料核对日期：2026-12-03（Asia/Shanghai）。依据是更新日志、Release、Hooks、MCP、Configuration Reference、Managed configuration、npm 注册表，以及 Linux 上未登录的 `codex-cli 0.173.0`。没有打开交互式 TUI，没有新增图片。
