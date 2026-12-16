---
id: codex-cli-commands-cheatsheet
title: "Codex CLI 命令速查：更新 /statusline 的 MCP 页脚、/status 月度支出与 exec resume/fork 的参数承接"
seo_title: Codex CLI 命令速查：子命令与启动参数一览
description: "保留 CLI 入口和环境变量速查，补充 0.178 的本地状态、支出信息和非交互续接的参数规则。"
lede: "在交互终端查状态和页脚，在脚本里用 exec 续接。0.178.0 的新增条件和更早版本的命令记录分开标注。"
url: /guides/codex-cli-commands-cheatsheet
status: published
section: guides
category: K-troubleshooting
topic: 认识、安装与环境
content_type: 参考
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 入门
order: 1
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-26
date_modified: 2026-12-16
verified_on: 2026-12-16
tested_cli_version: 0.178.0
official_ref: https://learn.chatgpt.com/docs/developer-commands
keywords: [Codex CLI 命令速查, codex --cloud, codex exec --cloud, codex --env, Codex CLI 参数]
related: [codex-cli-0-175-exec-cloud-json-plugin-hooks, codex-cli-0-174-cloud-from-terminal-status-reasoning, cloud-environments, codex-cli-tui-customization, codex-doctor, codex-config-toml-cheatsheet, codex-cli-manage-multiple-sessions, codex-exec-json-events-0-178]
faq:
  - q: codex 和 codex exec 有什么区别？
    a: 直接运行 codex 会打开交互式终端界面；codex exec（简写 codex e）跑完就退出，适合脚本和 CI。2026-12-10 的 0.175.0 顶层帮助仍有 --search，这次的 codex exec --help 里没有 --search。
  - q: 怎么在终端打开 Cloud 对话？
    a: "交互式用 codex --cloud 开，用 codex resume --cloud 重开。--env <ENV_ID> 的帮助说明是，和 --cloud 一起启动线程时使用已保存的 Cloud 环境。脚本用 codex exec --cloud。0.175.0 已移除子命令 codex cloud 和 codex apply。"
  - q: 为什么 codex exec 提示 Not inside a trusted directory？
    a: 这句是「当前目录不是 Git 仓库」。2026-12-05 在 0.174.0、一个非 Git 目录里，原文仍是 Not inside a trusted directory and --skip-git-repo-check was not specified.，退出码 1。项目配置和 MCP 没加载是另一句警告，那个要用 --trust，见正文。
  - q: codex mcp-server 命令去哪了？
    a: "官方命令文档写明，codex mcp-server 和单独的 codex-mcp-server 程序已经移除，改用 codex app-server。2026-12-05 的 0.174.0 上，codex help mcp-server 输出 error: unrecognized subcommand 'mcp-server'，退出码 2。"
---

# Codex CLI 命令速查：更新 /statusline 的 MCP 页脚、/status 月度支出与 exec resume/fork 的参数承接

> 本文在线版：[codexguide.io/guides/codex-cli-commands-cheatsheet](https://codexguide.io/guides/codex-cli-commands-cheatsheet)

> 核对依据：2026-12-10 打开的 [Developer commands](https://learn.chatgpt.com/docs/developer-commands)、[更新日志](https://learn.chatgpt.com/docs/changelog) 2026-12-09 的 Codex CLI 0.175.0，以及 GitHub Release [rust-v0.175.0](https://github.com/openai/codex/releases/tag/rust-v0.175.0)（`published_at` 为 `2026-12-09T01:53:45Z`）。同一天在 Linux x86_64、Node.js v22.23.5、独立 `HOME` 与 `CODEX_HOME`、未登录的环境里解压 `@openai/codex@0.175.0-linux-x64`。`codex --version` 为 `codex-cli 0.175.0`。`codex login status` 为 `Not logged in`，退出码 1。跑过顶层 `--help`、`resume --help`、`exec --help`、`exec resume --help` 和 `exec fork --help`。`codex cloud --help`、`codex apply --help` 和 `codex a --help` 的退出码都是 2。没有登录，没有打开 TUI，没有执行 `codex --cloud` 或 `codex exec --cloud`。文中标成 2026-12-05、0.174.0，或 2026-11-15、0.169.0 的输出没有重跑。不同版本的命令会有差异，以你本机 `codex --help` 为准。

>
> 2026-12-16 更新：按 [0.178.0 正式发布记录](https://github.com/openai/codex/releases/tag/rust-v0.178.0)与上游实现核对本地 `/statusline`、`/status` 和 `exec resume/fork`。用官方 macOS 二进制在独立环境核对了 `--version`、`exec --help` 和两个子命令的帮助；没有打开 TUI、连接提供方或续接真实会话。其余表格保留原有验证记录。

这篇是给已经装好 Codex CLI 的人查命令用的。按要做的事分组，每组只列常用写法。第一次安装和登录请先看 [Codex 安装登录常见问题](../01-安装与首次使用/13-安装登录常见问题.md)。终端里以 `/` 开头的斜杠命令见 [斜杠命令与快捷键](../01-安装与首次使用/14-斜杠命令与快捷键.md)。

## 命令速查与版本条件

| 要做什么 | 入口 | 条件 |
|---|---|---|
| 换本地终端的 MCP 页脚 | `/statusline` | 交互式本地 TUI；0.178.0 起不需要旧实验开关 |
| 查月度美元支出 | `/status` | 当前线程的提供方或网关返回适用数据时才显示 |
| 在脚本中续接或分叉 | `codex exec resume` / `codex exec fork` | 指定已保存的会话；0.178.0 的承接规则见非交互一节 |

## 本地 `/statusline` 和受支持的 `/status`

`/statusline` 在本地 TUI 里可选自定义 MCP 页脚，无需先去 `/experimental` 开开关再重启。前提是已有可用的状态栏提供方，且服务端配置和策略允许。没选时保留内置页脚；升级后旧的选择可能继续读取快照。需要停止读取时，在 `/statusline` 选 **Default status line**。不把本地行为写成桌面端或原生 Cloud 的通用能力。见 [OpenAI #66774](https://github.com/openai/codex/pull/66774)。

`/status` 查看当前对话的状态；0.178.0 也会读取受支持的自定义提供方或托管网关报告的月度美元支出。有限的月度支出上限才适用 70% 和 85% 提示，超过两档的一次更新只提示较高一档。字段缺失不代表支出为零，也不是 ChatGPT 共用额度或 API 通用余额。提供方和网关的差异见 [#66752](https://github.com/openai/codex/pull/66752)、[#66772](https://github.com/openai/codex/pull/66772) 和 [#66783](https://github.com/openai/codex/pull/66783)。

## Cloud 命令的版本沿革

0.175.0 从帮助里拿掉了 `codex cloud` 和 `codex apply`，并给 `codex exec` 加上 `--cloud`。Release 的 Chores 原文是：

> Removed the legacy `codex cloud` and `codex apply` commands. Use `codex exec --cloud` for non-interactive Cloud runs.

> Deprecated `-c` and `--config` and restricted them to legacy configuration keys. Use dedicated flags or `config.toml` for other settings.

2026-12-10 的顶层帮助、`resume --help`、`exec --help` 和 `exec resume --help` 都有：

| 参数 | 帮助原文 |
|---|---|
| `--cloud` | Open the session on Codex Cloud |
| `--env <ENV_ID>` | Use this saved Cloud environment when starting a thread with --cloud |

`--cloud` 在顶层和 `resume` 上仍是交互式旗标，这是 0.174.0 引入的。0.174.0 的 Release 还写过终端会记住每个项目选过的环境。那句不在 0.175.0 的帮助里，本文没有登录，没有选过环境。

`codex exec --help` 的 `--json` 说明是 Print events to stdout as JSONL。0.175.0 的 New Features 写 `codex exec --cloud` 可以恢复已有 Cloud 线程，并把结果流式输出为 JSON。本文没有看到事件流。`codex exec fork --help` 也印了 `--cloud`。Release 顶部说明没有写 fork。

`-c, --config` 在顶层帮助和 `exec --help` 里的说明都是：Deprecated. Override a legacy configuration key. Prefer a dedicated flag or set the key in `config.toml`. 同一天的命令文档仍把 `--config, -c` 写成普通的配置覆盖，命令总览里也没有 `--cloud`、`codex exec --cloud`、`codex cloud` 或 `codex apply`。旗标以 Release 和本机帮助为准。

`codex cloud --help`、`codex apply --help` 和 `codex a --help` 都是 `error: unrecognized subcommand`，退出码 2。

界面怎么并排、`/status` 的标签页，见 [Codex CLI 0.174.0](../12-官方工具与集成/43-Codex-CLI-0.174-终端用codex-cloud开Cloud对话-并排任务列表与tabbed-status.md)。`exec --cloud`、`/diff` 和 plugin.json hooks 见 [Codex CLI 0.175.0](../12-官方工具与集成/44-Codex-CLI-0.175-exec-cloud跑Cloud任务输出JSON与plugin-json声明hooks.md)。环境怎么创建见 [Codex Cloud 云端环境](../12-官方工具与集成/12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md)。终端外观见 [终端界面设置速查](./03-Codex-CLI终端界面设置速查-主题补全编辑器状态栏与改键.md)。

更早版本里已经写进这张表、现在仍然能对上帮助或文档的入口：

| 变化 | 当时的依据 | 本文现在怎么放 |
|---|---|---|
| `--trust` | 0.169.0 的发布说明。2026-12-05 的 `codex exec --help` 仍有这个旗标 | 见「非交互执行」。CI 里怎么用，见 [自动化与 CI](../11-自动化与高级工作流/07-Codex自动化与定时任务-从手动流程到稳定执行.md) |
| 终端工作区 | 0.169.0 当时是可选工作区。0.171 起默认开启 | 逐步操作见 [终端工作区](../12-官方工具与集成/27-Codex终端工作区-并排side-chat多标签页与重启后恢复.md)。2026-12-05 的空配置里，`tui_workspace` 是 `stable`、有效状态 `true` |
| 命令中心搜索 | 0.169.0 的发布说明 | 见 [Codex CLI 0.169.0](../12-官方工具与集成/25-Codex-CLI-0.169-侧边对话标签页任务搜索与终端Cloud连接.md) 和 [0.167 命令中心](../12-官方工具与集成/22-Codex-CLI-0.167-agent命令中心本机图片与GCP登录.md) |
| 本地诊断包 | 0.169.0：终端 report editor 按 `Ctrl+S` 可把诊断 ZIP 存到本地 | 见 [doctor 自检](../15-故障排查与常见问题/04-Codex-doctor自检-安装配置登录与网络排查.md)。本文没有打开这个编辑器 |
| 终端里的模型供应商 | 0.169.0 的发布说明。0.174.0 另写终端登录默认提供自定义网关引导 | 字段见 [自定义模型提供商](../10-配置模型与权限安全/11-Codex自定义模型提供商-model_providers与openai_base_url.md)。0.174.0 的引导不在这篇展开 |

升级和卸载按安装来源处理，见 [Codex 怎么更新和卸载](../01-安装与首次使用/12-Codex更新与卸载.md)。

## 0.166.0 起就有、0.169.0 帮助里仍在的旗标

更新日志里和命令直接相关的新增与修复：

| 变化 | 来源 | 本文怎么用 |
|---|---|---|
| `codex queue --resume`：排队之后尝试把未加载的线程拉起来 | 更新日志 #57232；命令文档和 `--help` 一致 | 见「排队任务」 |
| `codex doctor --network-only`：只跑配置、网络环境和 WebSocket 检查 | 更新日志 #57606；`--help` 写的是 config、network environment、provider HTTP、Responses WebSocket | 见「诊断」 |
| 恢复或分叉时保留已经确认的审批和权限设置 | 更新日志 #57227 | 不是新旗标。长任务里怎么用，见 [长任务工作流](../11-自动化与高级工作流/05-Codex长任务工作流.md) |
| 推理 token 计数跨恢复和分叉保留，避免过早压缩 | 更新日志 #57839 | 同上，本文没有做恢复实验 |
| 安全拦截时，TUI 给出解释，以及可选的更安全后续提示 | 更新日志 #57363、#57365 | 发生在终端界面里，没有对应的新子命令 |
| 内置、Vertex AI 和 Amazon Bedrock 的模型目录加入 GPT-6.1 Terra | 更新日志 #57293 | 模型怎么选见 [GPT-6.1 Terra](../10-配置模型与权限安全/14-Codex使用GPT-6.1-Terra-适用任务-切换方法与额度.md) |

0.164.0 的速查没有写 `codex login --with-access-token`。0.166.0 的 `codex login --help` 有这个旗标。用法见 [访问令牌与服务账号](../11-自动化与高级工作流/14-Codex访问令牌与服务账号-CI和定时任务免浏览器登录.md)。

## 先看全貌：0.175.0 的帮助里，除 help 外是 24 个

2026-12-10 在 0.175.0 上运行 `codex --help`。Commands 里把 `help` 算进去是 25 行，去掉 `help` 是 24 个。2026-12-05 在 0.174.0 上数过的是 26 个。少掉的两个名字是 `apply` 和 `cloud`。Commands 列表里没有新的子命令名。`codex --cloud` 和 `--env` 写在 Options 里，不占子命令的名额。按用途分组：

| 用途 | 子命令 |
|---|---|
| 开始和继续会话 | （不带子命令）`codex`、`resume`、`fork`、`queue`、`agents` |
| 非交互执行和审查 | `exec`（简写 `e`）、`review` |
| 登录 | `login`、`logout` |
| 扩展 | `mcp`、`plugin`、`features` |
| 权限与沙箱 | `sandbox` |
| 诊断和维护 | `doctor`、`update`、`completion`、`debug` |
| 会话管理 | `archive`、`unarchive`、`delete`、`migrate-rollouts`、`migrate-nfs-db` |
| 后台服务 | `app-server`、`remote-control`、`exec-server` |

`app-server`、`remote-control`、`migrate-nfs-db` 标着 `[experimental]`，`exec-server` 标着 `[EXPERIMENTAL]`。`apply`、`a` 和 `cloud` 已不在这张表里。

官方文档里还有两个命令不在 2026-12-05 这台 Linux 的 `codex --help` 列表里：

- `codex app`：文档写它在 macOS 或 Windows 上打开已安装的 ChatGPT 桌面端，没装时会启动安装程序。同一天的 `codex help app` 原文是 `error: unrecognized subcommand 'app'`，退出码 2。
- `codex execpolicy check`：文档写它检查规则文件，目前是 preview。`codex execpolicy --help` 可以运行，列出子命令 `check`，但它不在 `codex --help` 的列表里。

`codex mcp-server` 和单独的 `codex-mcp-server` 程序，文档写已经移除，改用 `codex app-server`。2026-12-05 的 `codex help mcp-server` 输出 `error: unrecognized subcommand 'mcp-server'`，退出码 2。

## 开始和继续会话

| 命令 | 作用 |
|---|---|
| `codex` | 打开交互式终端界面 |
| `codex "修复登录页的报错"` | 打开终端界面并直接带上第一条提示词 |
| `codex -i screenshot.png "按这张图改样式"` | 附带图片（可以写多个） |
| `codex resume` | 打开会话列表，选一个继续 |
| `codex resume --last` | 直接继续最近一次会话。默认只看当前目录 |
| `codex resume --all` | 列出所有目录的会话 |
| `codex resume <SESSION_ID>` | 按会话 ID 或会话名继续。帮助写明能解析成 UUID 时，UUID 优先 |
| `codex fork --last` | 把当前目录最近一次会话复制成新会话。原会话不变 |
| `codex fork <SESSION_ID> --worktree` | 把指定会话分叉到新的受管 Git worktree |
| `codex --cloud` | 按 0.175.0 的帮助，在 Codex Cloud 上打开这次会话。0.174.0 的 Release 写这是开一条 Cloud 对话。这个旗标仍在 |
| `codex resume --cloud` | `resume --help` 里的 `--cloud` 说明与顶层相同：Open the session on Codex Cloud |
| `codex --cloud --env <ENV_ID>` | 帮助写：和 `--cloud` 一起启动线程时，使用这个已保存的 Cloud 环境。0.174.0 的 Release 另写终端会记住每个项目的选择。本文没有登录，没有选过环境 |
| `codex agents` | 打开命令中心，浏览并切换会话。0.169.0 起可以按名称、提示词预览或工作目录搜索更早的任务。0.174.0 起，Release 写命令中心可以同时看本地任务和已连接的 Cloud 任务。搜索和停靠的按键本文不补 |

几点以官方文档和 `--help` 为准：

- `codex resume --last` 默认只在当前目录找。加 `--all` 才跨目录。非交互会话要加 `--include-non-interactive` 才会出现在选择器和 `--last` 里。
- 当前目录和会话保存时的目录不一样时，Codex 会问用哪个。`tui.resume_cwd` 设为 `"current"` 或 `"session"` 可以不再问。命令行写了 `-C` 时，以 `-C` 为准。`codex fork` 使用同一套询问。
- **`--worktree` 仍有两处说法不一致。** 2026-12-05 的 `codex resume --help` 仍列出 `--worktree`，说明是在新的受管 Git worktree 里运行。同一天的命令文档仍写：`codex resume` 接受模型和沙箱覆盖，但不接受 `--worktree`；分叉到 worktree 用 `codex fork --worktree`。本文没有拿已有会话试这两种组合，所以不把帮助里多出来的旗标写成已经可用。`codex exec --help` 也有 `--worktree`。文档写它要求本地执行，并且不要和 `resume`、`review`、`--ephemeral`、`--ignore-user-config` 一起用。

长任务中断后怎么接着做，见 [Codex CLI 恢复长任务](../11-自动化与高级工作流/04-CodexCLI恢复长任务.md) 和 [管理多条任务线](../11-自动化与高级工作流/03-CodexCLI管理多条任务线.md)。

## 排队任务：codex queue

`codex queue` 给已有会话排队一条文字消息。`--thread` 是会话 UUID 或精确的会话名，同名时用 UUID。`--message` 只接受文字。排队消息使用这条会话自己的模型。

```bash
codex queue --thread <SESSION_ID> --message "Run the remaining checks"
```

0.166.0 增加 `--resume`：排队之后，若线程还没加载，就尝试在本地 daemon 或 `--remote` 指定的服务器上把它拉起来。0.169.0 的 `codex queue --help` 仍是这句说明：拉不起来会打印警告，命令仍然成功。远程服务器需要令牌时，用 `--remote-auth-token-env` 指出环境变量名。

0.169.0 的帮助仍把 `--thread` 和 `--message` 标成必填。缺参时退出码 2 是 0.166.0 的记录，这次没有重跑。本文没有已有会话，没有把一条消息真正排进去。

## 非交互执行：codex exec

`codex exec` 跑完就退出，适合脚本、CI 和定时任务。

| 命令 | 作用 |
|---|---|
| `codex exec "总结这个仓库的目录结构"` | 执行一次 |
| `codex e "..."` | `exec` 的简写 |
| `git diff \| codex exec "审查这段改动"` | 标准输入和提示词同时存在时，标准输入会作为 `<stdin>` 附在后面 |
| `codex exec --json "..."` | 以 JSONL 输出事件。0.175.0 的帮助原文是 Print events to stdout as JSONL |
| `codex exec --cloud "..."` | 在 Codex Cloud 上打开这次非交互会话。Release 写用它从脚本跑 Cloud 任务。本文没有登录，没有提交任务 |
| `codex exec --cloud --env <ENV_ID> "..."` | `--env` 的帮助写：和 `--cloud` 一起启动线程时使用已保存的 Cloud 环境。用法行没有把它印成必填 |
| `codex exec resume --cloud` | `exec resume --help` 也有 `--cloud`。Release 写可以恢复已有 Cloud 线程。本文没有已有的 Cloud 线程 |
| `codex exec -o result.md "..."` | 把最后一条回复写进文件。长旗标是 `--output-last-message` |
| `codex exec --output-schema schema.json "..."` | 用 JSON Schema 约束最终回复的格式 |
| `codex exec --ephemeral "..."` | 不把会话文件保存到磁盘 |
| `codex exec --skip-git-repo-check "..."` | 允许在 Git 仓库外运行。非 Git 目录的报错见下一节 |
| `codex exec --trust "..."` | 把当前项目记为信任，以后的会话会加载项目配置和项目 MCP。`codex review --trust` 同样有这个旗标 |
| `codex exec resume --last "继续"` | 继续最近一次已记录的会话。默认仍看当前目录，`--all` 才跨目录 |
| `codex exec --worktree "实现下一步"` | 在新的受管 Git worktree 里跑。文档写这要求本地执行 |
| `codex exec fork <SESSION_ID> "试另一种做法"` | 把已保存会话复制成新会话再执行 |

### 非交互 `resume/fork` 与默认承接

| 事项 | 0.178.0 规则 |
|---|---|
| 模型、提供方、推理强度 | 优先保留已保存会话的值。显式覆盖项才替换对应值；带 `--oss` 而不显式指定模型时，使用所选本地提供方的默认模型 |
| stdin 和显式提示词 | `resume` 和 `fork` 把管道输入作为 `<stdin>` 块追加到提示词，管道写端要先关闭；`resume` 的提示词为 `-` 时，stdin 是完整提示词 |
| 交互式命令 | 这里讲的是 `codex exec resume/fork`，不能把这条规则直接套到交互式 `codex resume/fork` |

OpenAI [#66960](https://github.com/openai/codex/pull/66960) 核对了保存设置和显式推理强度覆盖；[#67523](https://github.com/openai/codex/pull/67523) 覆盖两种续接命令的管道输入及 `resume` 的 `-` 写法。用 `codex exec resume --help` 和 `codex exec fork --help` 核对本机参数；若从脚本传入标准输入，先用合成文本，不带生产 diff 或凭证。JSONL 验收见 [工具事件与失败判断](../12-官方工具与集成/49-Codex-CLI-0.178-exec-JSONL工具事件警告与失败怎么区分.md)。

在不是 Git 仓库的目录里直接运行 `codex exec`，2026-12-05 的 0.174.0 仍会拒绝，退出码 1，原文是：

```text
Not inside a trusted directory and --skip-git-repo-check was not specified.
```

这和项目信任不是同一件事。仓库已经是 Git 仓库、但这个路径还没有被信任时，0.169.0 不会用上面这句拦住命令。它会打印：

```text
Untrusted project-local configuration is disabled. Run `codex exec --trust` to allow project configuration and MCP servers for this and future chats in the project, including MCP commands outside the sandbox. Explicitly untrusted projects must have their trust setting updated first.
```

然后继续启动，并且不采用项目 `.codex/config.toml` 里的设置。`--sandbox workspace-write` 改变不了这一点。`--trust` 会把信任写进 `$CODEX_HOME/config.toml` 的 `[projects."<路径>"]`，`trust_level = "trusted"`。帮助还写明：即使加了 `--ephemeral` 也会留下这条记录；已经明确标成不信任的项目，`--trust` 不会覆盖。后两句本文没有复测。完整试验写在 [自动化与 CI](../11-自动化与高级工作流/07-Codex自动化与定时任务-从手动流程到稳定执行.md)。

`--approve-for-me` 和 `--sandbox` 不能写在一起。0.169.0 的原文是 `error: the argument '--sandbox <SANDBOX_MODE>' cannot be used with '--approve-for-me'`，退出码 2。要自动审批时只写 `--approve-for-me`。

另外两个开关：`--ignore-user-config` 不加载 `$CODEX_HOME/config.toml`（登录信息仍然从 `CODEX_HOME` 读）；`--ignore-rules` 不加载用户和项目的 `.rules`。

带图片、`--output-schema`、`--output-last-message` 或 `--ephemeral` 时，文档要求必须有提示词。`exec` 还有 `--cyber-access-program`，取值 `standard`、`daybreak_blue`、`daybreak_red`，帮助写明 review 不支持，fork 时还要有提示词。这是实验性 Cyber 计划的入口，说明见 [Daybreak Blue](../10-配置模型与权限安全/10-Codex-Daybreak-Blue申请开启与排障.md)。本文没有申请过。

官方文档建议在 CI 里把 `--json` 和 `--output-last-message` 一起用：前者记录过程，后者拿到最后的文字总结。

## 代码审查：codex review

文档要求只选一个审查目标。

| 命令 | 审查范围 |
|---|---|
| `codex review --uncommitted` | 已暂存、未暂存和未跟踪的改动 |
| `codex review --base main` | 当前分支相对 `main` 的改动 |
| `codex review --commit <SHA>` | 某个提交引入的改动 |
| `codex review --commit <SHA> --title "修复登录跳转"` | 在审查摘要里显示提交标题 |

`codex review` 是非交互的。`codex exec review` 是同一功能在 `exec` 下的入口。提示词写 `-` 时从标准输入读。四个预设、`review_model` 和提交前怎么接，见 [Codex 本地代码审查](../05-Git协作与代码审查/07-Codex本地代码审查-review命令与codex-review.md)。该文在 Codex CLI 0.167.0 上核对了参数冲突和未登录时的报错。

## 登录与账号

| 命令 | 作用 |
|---|---|
| `codex login` | 不带参数时打开浏览器，走 ChatGPT 账号登录。文档写也可以用 API Key 或访问令牌 |
| `codex login --device-auth` | 帮助里有这个旗标，说明文字是空的。本文不补一套设备码步骤 |
| `printenv OPENAI_API_KEY \| codex login --with-api-key` | 从标准输入读 API key。这是帮助里的示例 |
| `printf '%s' "$CODEX_ACCESS_TOKEN" \| codex login --with-access-token` | 从标准输入读访问令牌。文档用 `printf`，帮助示例用 `printenv CODEX_ACCESS_TOKEN` |
| `codex login status` | 查看登录状态。文档写有凭证时退出码为 0 |
| `codex logout` | 删除保存的登录凭证。文档写会同时去掉 API key 和 ChatGPT 登录 |

未登录时，0.169.0 的 `codex login status` 输出 `Not logged in`，退出码 1。把一个明显无效的字符串送进 `--with-access-token` 得到 `Error logging in with access token: invalid agent identity JWT format`，那是 0.166.0 的记录，这次没有重跑。谁能创建访问令牌，见 [访问令牌与服务账号](../11-自动化与高级工作流/14-Codex访问令牌与服务账号-CI和定时任务免浏览器登录.md)。

`codex logout --help` 仍有通用的 `-c`、`--enable`、`--disable`。命令文档写这个命令没有自己的旗标，意思是没有「只退出某一种登录」的参数。

## MCP、插件与扩展

| 命令 | 作用 |
|---|---|
| `codex mcp add <名称> -- <启动命令>` | 添加本地（stdio）MCP 服务器 |
| `codex mcp add <名称> --url <URL>` | 添加远程（streamable HTTP）MCP 服务器 |
| `codex mcp list` / `codex mcp get <名称>` | 查看已配置的 MCP 服务器 |
| `codex mcp login <名称>` / `codex mcp logout <名称>` | OAuth 登录和退出。文档写只适用于支持 OAuth 的 streamable HTTP 服务器 |
| `codex mcp remove <名称>` | 删除 MCP 服务器配置 |
| `codex plugin list` | 列出可用插件 |
| `codex plugin add <插件>` / `codex plugin remove <插件>` | 安装或卸载插件 |
| `codex plugin marketplace ...` | 添加、列出、升级或删除插件市场 |
| `codex features list` | 列出功能开关、所处阶段和当前是否启用 |
| `codex features enable <名称>` / `disable <名称>` | 把开关写进 `config.toml`。文档写 `features` 不接受 `--profile` |

`codex mcp add` 还有 `--env KEY=VALUE`（只给 stdio 服务器）和 `--bearer-token-env-var`（只给 streamable HTTP）。帮助里另有 `--oauth-client-id`、`--oauth-client-secret`、`--oauth-client-registration`、`--oauth-resource`。本文没有配过 OAuth 客户端。一个接入例子见 [Chrome DevTools MCP](../09-MCP与外部工具/06-Codex接入Chrome-DevTools-MCP-控制台网络与性能排查.md)。

`codex features list` 每行三列：功能名、阶段、当前是否启用。2026-11-15 在 0.169.0 上是 215 行，当时摘下的 `tui_workspace` 是 `under development`、`false`。2026-12-05 在 0.174.0、独立空配置上重跑，输出 234 行。同一行变成：

```text
tui_workspace                            stable             true
```

这只说明空配置下开关的阶段和有效状态。宽终端上怎样把任务列表停在对话旁边，见 [Codex CLI 0.174.0](../12-官方工具与集成/43-Codex-CLI-0.174-终端用codex-cloud开Cloud对话-并排任务列表与tabbed-status.md)。下面五行是 0.169.0 那次摘录，2026-12-05 没有逐行再对：

```text
hooks                                    stable             true
memories                                 stable             false
standalone_web_search                    under development  false
web_search_cached                        deprecated         false
web_search_request                       deprecated         false
```

`enable` / `disable` 会写进配置，对以后的会话生效。网页搜索的现行写法是顶层 `web_search`，不要再靠这两个 deprecated 开关。见 [网页搜索设置](../10-配置模型与权限安全/18-Codex网页搜索设置-cached-indexed-live与allowed_domains.md)。

插件和市场的 `add`、`list`、`remove`、`upgrade` 可以加 `--json`。字段表以命令文档为准，这里不逐项抄。

## 权限与沙箱参数

下面这些参数可以写在 `codex`、`codex resume`、`codex fork` 等命令上。`codex exec --help` 没有 `--ask-for-approval` 和 `--search`。各子命令以自己的 `--help` 为准。

**模型和配置**

| 参数 | 作用 |
|---|---|
| `-m, --model <MODEL>` | 指定模型 |
| `-c key=value` | 临时覆盖配置。值按 TOML 解析；解析失败时，把原始字符串当作字面量 |
| `-p, --profile <名称>` | 在基础配置上叠加 `$CODEX_HOME/<名称>.config.toml` |
| `--enable <功能>` / `--disable <功能>` | 临时开关，等同于 `-c features.<名称>=true/false` |
| `--strict-config` | 配置里有当前版本不认识的字段时直接报错 |
| `--oss` / `--local-provider lmstudio\|ollama` | 使用本地开源模型 |

**目录和权限**

| 参数 | 作用 |
|---|---|
| `-C, --cd <DIR>` | 指定工作目录 |
| `--add-dir <DIR>` | 额外允许写入的目录 |
| `--worktree` | 在新的受管 Git worktree 里运行。和 `resume` 的组合见上一节的不一致说明 |
| `-s, --sandbox <模式>` | `read-only`、`workspace-write`、`danger-full-access` |
| `-a, --ask-for-approval <策略>` | `on-request`（由模型决定何时请求批准）或 `never`。交互式命令的帮助里有；`exec --help` 没有 |
| `--approve-for-me` | 审批请求交给自动审查，并使用 workspace-write 沙箱。0.169.0 上不能和 `--sandbox` 同时写。交互式帮助里有；`exec --help` 里也有 |
| `--dangerously-bypass-approvals-and-sandbox` | 跳过确认、不用沙箱。帮助写明只适合本身已经隔离的环境 |
| `--dangerously-bypass-hook-trust` | 本次运行不检查 Hook 是否被信任。帮助写明只给已经审过 Hook 来源的自动化用 |

沙箱和审批怎么选，见 [权限沙箱与审批](../02-核心概念与任务方法/06-权限沙箱与审批-什么时候放行什么时候收紧.md)。

**界面和联网**

| 参数 | 作用 |
|---|---|
| `--search` | 这一次运行打开实时网页搜索。帮助写明开启后不再对每一次搜索单独审批。`codex exec` 不接受这个旗标 |
| `--no-alt-screen` | 不用全屏模式，保留终端的滚动历史 |
| `--no-daemon` | 不使用共享后台服务 |
| `--remote ws://host:port` | 把终端界面连接到远程 app server。也支持 `wss://` 和 `unix://` |
| `--remote-auth-token-env <变量名>` | 远程 WebSocket 需要 bearer 时，从哪个环境变量读 |

## 诊断：codex doctor

| 命令 | 作用 |
|---|---|
| `codex --version` | 查看版本。2026-12-10 这次是 `codex-cli 0.175.0`。下文标成 0.174.0、0.169.0 或 0.166.0 的输出是当时的记录 |
| `codex doctor` | 检查安装、配置、登录、运行环境、Git、终端、后台服务和会话目录 |
| `codex doctor --summary` | 只看每项一行的摘要 |
| `codex doctor --json` | 输出经过打码的 JSON 报告 |
| `codex doctor --network-only` | 只跑配置、网络环境、提供商 HTTP 和 Responses WebSocket |
| `codex doctor --all` | 在详细的人类可读输出里展开长列表 |
| `codex doctor --ascii` | 用 ASCII 状态标签。另有 `--no-color` |
| `codex update` | 检查并安装新版本（需要当前安装方式支持自动更新） |
| `codex completion zsh` | 生成补全脚本。支持 `bash`（默认）、`zsh`、`fish`、`elvish`、`powershell` |
| `codex debug models` | 以 JSON 输出模型目录。文档写 `--bundled` 只看随二进制附带的目录 |
| `codex debug prompt-input` | 把模型能看见的提示输入渲染成 JSON |
| `codex sandbox -- <命令>` | 在 Codex 的沙箱里运行一条命令 |

0.169.0 的发布说明另有一条：在终端 report editor 里按 `Ctrl+S`，即使关闭上传，也可以把诊断 ZIP 存到本地。命令参考里的 `/feedback` 仍然只写「按提示提交诊断」，没有写 `Ctrl+S`。本文没有打开这个编辑器。读完整份报告见 [Codex doctor 自检](../15-故障排查与常见问题/04-Codex-doctor自检-安装配置登录与网络排查.md)，那篇已按 0.169.0 重跑。

下面是早先在 0.166.0、独立 `CODEX_HOME`、未登录、`TERM=dumb` 时，`codex doctor --network-only --summary --ascii` 的摘要节选。0.169.0 这次没有重跑 `--network-only`，完整自检以 doctor 一文的新输出为准：

```text
Codex Doctor v0.166.0

Configuration
  [ok] config       loaded

Connectivity
  [ok] network      no proxy env vars
  [!!] websocket    Responses WebSocket failed; HTTPS fallback may still work - Check proxy, VPN, firewall, DNS, custom CA, and WebSocket policy support.
  [ok] reachability active provider endpoints are reachable over HTTP

3 ok | 1 notes | 1 warn | 0 fail degraded
```

退出码是 0。WebSocket 那条警告是当时那台机器的网络结果。`--network-only` 在 0.169.0 的 `codex doctor --help` 里仍在，说明文字是 config、network environment、provider HTTP 和 Responses WebSocket。

`codex sandbox` 用的是 Codex 内部的沙箱策略。0.169.0 的 Linux 上，默认策略下写系统目录仍会被拦住：

```text
$ codex sandbox -- echo hi
hi
$ codex sandbox -- touch /etc/zz_codex_test
touch: cannot touch '/etc/zz_codex_test': Read-only file system
```

`sandbox` 还有子命令 `uninstall`，帮助写的是移除旧版 Windows 沙箱的机器级账号和网络规则。本文在 Linux 上没有运行它。0.171.0 上怎么用 `-P` 验证权限 profile，见 [Codex sandbox 命令](../10-配置模型与权限安全/31-Codex-sandbox命令-用权限profile测试脚本和MCP服务器的沙箱.md)。升级和卸载见 [Codex 更新与卸载](../01-安装与首次使用/12-Codex更新与卸载.md)。

## 会话管理

| 命令 | 作用 |
|---|---|
| `codex archive <会话>` | 按 ID 或会话名归档 |
| `codex unarchive <会话>` | 取消归档 |
| `codex delete <会话>` | 永久删除。帮助写会先确认 |
| `codex delete --force <UUID>` | 不确认直接删除。帮助写明此时 SESSION 必须是 UUID |
| `codex exec --cloud` | 0.175.0 起，非交互 Cloud 运行走这条旗标。`codex cloud` 和 `codex apply` 已移除，见上文 |

`migrate-rollouts` 查看或迁移旧的本地会话。`migrate-nfs-db` 标着实验性，帮助写的是把配置的 SQLite 数据库就地迁到 DELETE 模式。多台主机共享 NFS 上的 Codex home 时，迁移前要先停掉所有 Codex，步骤见 [Codex 共享 NFS 主目录怎么配](../15-故障排查与常见问题/07-Codex共享NFS主目录-SQLite损坏风险与migrate-nfs-db迁移.md)。

## 常用组合

```bash
# 在 CI 里只读审查当前改动，输出事件流和最终总结
codex exec --sandbox read-only --json -o review.md "审查本次改动，列出风险" > events.jsonl

# 换个目录、加一个可写目录，开始交互会话
codex -C ~/work/web --add-dir ~/work/shared "把共享组件里的按钮样式同步到 web 项目"

# 0.175.0 起 -c / --config 已弃用，并且只覆盖旧配置键。
# 新的设置写进 config.toml，或使用专用旗标。本文没有验证 model_reasoning_effort 是否仍接受 -c。
# codex exec --remote 的帮助仍提到 -c model_reasoning_effort，和弃用说明并列留在帮助里。

# 给已有会话补一句，并尝试把线程拉起来
codex queue --thread <SESSION_ID> --message "跑剩下的检查" --resume

# 继续另一个目录里最近的一次会话
codex resume --all
```

2026-12-10 的帮助仍写：`-c` 的值按 TOML 解析，解析失败时当作字面字符串。它同时把这个旗标标成 Deprecated，并限制为旧配置键。本文没有用它覆盖任何一个键。

## 适用账号、提供方与快速核对

先用 `codex --version` 确认执行的是预期二进制。本地会话用 `/statusline` 看实际可选页脚；用 `/status` 时先确认当前线程对应的提供方，再与该提供方的用量页面或管理员记录比对，不用另一个账号的限额推断。区分会话已有设置和本次显式覆盖；相关字段见 [config.toml 与环境变量速查](./02-Codex-config.toml常用字段与环境变量速查.md)。

## 小结

- 日常三个入口：`codex`（交互）、`codex exec`（非交互）、`codex resume --last`（继续）。给已经在跑的会话补消息，用 `codex queue`。
- 0.175.0 要单独记住的是：交互式 `codex --cloud`、`codex resume --cloud` 和 `--env <ENV_ID>` 仍在；脚本用 `codex exec --cloud`。子命令 `codex cloud` 和 `codex apply` 已移除。`-c` / `--config` 已弃用，只覆盖旧配置键。
- `codex exec --trust` / `codex review --trust` 仍在。2026-12-05 的 `exec --help` 还能看到 `--trust`。`codex queue --resume` 和 `codex doctor --network-only` 的说明没有在这次逐条重读，仍按上文已核对过的帮助记录使用。
- 交互终端的页脚用 `/statusline`；是否显示月度支出取决于 `/status` 能否从当前提供方或网关获取信息。启动参数和已保存会话的设置按上面的承接规则区分。
- 权限从严到宽：`-s read-only`，然后 `-s workspace-write` 加 `--add-dir`，再是 `danger-full-access`。`--approve-for-me` 单独使用。带 `dangerously` 的参数只在隔离环境里用。
- 遇到问题先跑 `codex --version` 和 `codex doctor`，再查具体子命令的 `--help`。升级见 [更新与卸载](../01-安装与首次使用/12-Codex更新与卸载.md)。
