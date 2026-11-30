---
id: codex-codegraph-mcp
title: "Codex 接入 CodeGraph：用 codegraph install 装好 MCP，建本地代码图谱，让 Codex 一次 codegraph_explore 就查清调用路径和影响范围"
seo_title: "Codex 接入 CodeGraph：安装 MCP 并查调用路径"
description: "CodeGraph 是第三方 MIT 项目，把仓库索引成本地符号和调用图，默认只向代理暴露 codegraph_explore。本文按 README 说明安装、配置和建图，并记录 2026-11-30 在未登录 Linux 上对 1.6.5 的命令输出。"
lede: "先分清它和 graphify、Serena 各管哪一层。codegraph install 只接 MCP，图要另跑 codegraph init 才有。"
url: /guides/codex-codegraph-mcp
status: published
section: guides
category: G-extensions
topic: Skills 与外部工具
content_type: 教程
source_tag: 第三方服务
entry_tags: [CLI, MCP]
difficulty: 进阶
order: 33
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-11-30
date_modified: 2026-11-30
verified_on: 2026-11-30
tested_cli_version: 0.172.0
official_ref: https://github.com/colbymchenry/codegraph
keywords: [Codex CodeGraph, codegraph MCP, Codex 代码知识图谱, Codex 代码索引, codegraph_explore]
related: [serena-codebase-memory-mcp, codex-graphify-knowledge-graph, mcp-getting-started, mcp-troubleshooting]
howto: true
faq:
  - q: "CodeGraph 是 OpenAI 官方功能吗？"
    a: "不是。仓库是 colbymchenry/codegraph，许可证 MIT，作者版权声明为 Colby Mchenry。Codex 只是 README 列出的可配置代理之一。"
  - q: "codegraph install 会把当前仓库索引好吗？"
    a: "不会。README 写这一步只把 MCP 接到代理，不建索引。每个项目要再跑 codegraph init。2026-11-30 的安装输出也是先写配置，再提示去项目里 init。"
  - q: "MCP 里默认有几个工具？"
    a: "README 的 MCP Tools 写默认只列出 codegraph_explore。codegraph_node、codegraph_callers 等仍可用，但默认不列出，要用 CODEGRAPH_MCP_TOOLS 重新打开，或直接用同名 CLI。"
  - q: "源码会不会被传走？"
    a: "README 的功能表写图谱是本机 SQLite，不需要 API key。遥测若开着，TELEMETRY.md 写它发送的是命令名、语言名和分桶统计，不包含源码、路径和查询词。安装器会询问，文档写默认开关是开。可用 codegraph telemetry off、CODEGRAPH_TELEMETRY=0 或 DO_NOT_TRACK=1 关掉。"
---

# Codex 接入 CodeGraph：用 codegraph install 装好 MCP，建本地代码图谱，让 Codex 一次 codegraph_explore 就查清调用路径和影响范围

> 本文在线版：[codexguide.io/guides/codex-codegraph-mcp](https://codexguide.io/guides/codex-codegraph-mcp)

> 核对依据：第三方仓库 [colbymchenry/codegraph](https://github.com/colbymchenry/codegraph) 标签 v1.6.5 的 README、[TELEMETRY.md](https://github.com/colbymchenry/codegraph/blob/v1.6.5/TELEMETRY.md)、[MIT 许可证](https://github.com/colbymchenry/codegraph/blob/main/LICENSE)，以及文档站 [colbymchenry.github.io/codegraph](https://colbymchenry.github.io/codegraph/)。2026-11-30 的 GitHub API：`stargazers_count` 79,170，`forks_count` 5,284，`license.spdx_id` 为 MIT，未归档，`pushed_at` 为 `2026-11-30T00:42:53Z`（北京时间 08:42）。[Release v1.6.5](https://github.com/colbymchenry/codegraph/releases/tag/v1.6.5) 的 `published_at` 为 `2026-11-28T04:08:09Z`。同一天 `npm view @colbymchenry/codegraph version` 为 `1.6.5`，该版本的 npm `time` 为 `2026-11-28T04:13:58.472Z`。命令在 Linux x86_64、Node.js v22.23.4、独立的 `HOME` 与 `CODEX_HOME`、未登录环境里运行。`codex --version` 为 `codex-cli 0.172.0`。没有打开交互式 Codex，没有登录，没有新增图片。

已经会在 Codex 里改一个仓库、又反复问「谁调用了它、改这里会碰到哪里」时，可以看这一种接法。MCP 怎么写进 `config.toml`、怎么登录，见 [Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)。服务器连上了却没有工具，见 [Codex MCP 排障](./03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md)。

## 先说结论

CodeGraph 把代码库抽成符号和调用关系，放在项目里的 SQLite 文件 `.codegraph/codegraph.db`，再通过 MCP 交给代理。README 写默认只列出一个工具 `codegraph_explore`：一次调用带回相关符号的原文、调用路径和影响范围摘要。文件监听默认开着，改完文件会增量更新；需要时再手动 `codegraph sync`。

它和本目录里另外两篇的位置不同：

| | CodeGraph | graphify | Serena |
| --- | --- | --- | --- |
| 维护者 | colbymchenry/codegraph，MIT | Graphify-Labs/graphify，Apache-2.0 | 社区 MCP，基于语言服务器 |
| 在 Codex 里怎么碰到 | `codegraph install` 写入 MCP；项目里 `codegraph init` 之后才有图 | `graphify install --platform codex`，README 写的调用是 `$graphify` | MCP 工具，按符号和引用读仓库 |
| 图谱放哪 | 项目内 `.codegraph/`，README 写只有本地 SQLite | `graphify-out/graph.json` 等产物 | 随语言服务器查询，不先建一份 SQLite 调用图 |
| 这次有没有在同一仓库上比质量 | 没有 | 没有 | 没有 |

graphify 的安装和它自己的查询命令，见 [Codex 安装 graphify](./27-Codex安装graphify-把代码库变成可查询的知识图谱.md)。Serena 和 codebase-memory-mcp 怎么选，见 [代码智能 MCP](./04-Codex代码智能MCP-Serena与codebase-memory-mcp怎么装怎么选.md)。三套可以同时存在。本文没有在同一个仓库上比较查询质量。

README 自述的基准（2026-08-05 重测，对象是 Claude Code 无头模式、Claude Opus 4.8，中位数取 4 次）写：有索引时，代理用 1 到 4 次 `codegraph_explore` 就停；没有索引时，最多 43 次工具调用、19 次读文件。同一节还写，会话结束时 CodeGraph 留在窗口里的检索上下文大约多 80%，因为一次返回的是成块原文。这些数字是项目自述，本文没有复测，不当作本站结论。

文档站首页的标题是 “Understand any codebase as a graph”，安装命令写成 `npx @colbymchenry/codegraph`。下面的步骤按 README 的 npm 路径写，因为这次实际跑的是全局 npm 包。

## 装之前准备什么

README 写 CLI 自带运行时，用安装脚本时不需要本机 Node。已经有 Node 时，可以用：

```bash
npm i -g @colbymchenry/codegraph
```

装完要新开一个终端，当前 shell 的 `PATH` 不会马上变。升级用 `codegraph upgrade`；只看有没有新版本加 `--check`。

2026-11-30 没有走 `curl | sh`。在独立前缀里执行的是 `npm install -g --prefix <临时目录> @colbymchenry/codegraph@1.6.5`，同时装了 `@openai/codex@0.172.0`。`codegraph --version` 的输出是：

```text
1.6.5
```

`codex --version` 先打印一行警告：因为 `CODEX_HOME` 在 `/tmp` 下，它拒绝在临时目录里创建 PATH 别名，然后仍打印 `codex-cli 0.172.0`。没有登录。

`codegraph install --help` 列出的参数包括 `--target`、`--location`、`--yes`、`--init`、`--no-permissions`、`--print-config`。`--yes` 的说明是非交互，默认 `--location=global`、`--target=auto`。

## 安装

README 的 Codex 路径是：全局装好 CLI，新开终端后运行 `codegraph install`。安装器检测本机有哪些代理，只写入 MCP 和一段说明，不建索引。

只想看将要写入的片段、不改文件：

```bash
codegraph install --print-config codex
```

2026-11-30 在 `CODEX_HOME` 还没有 `config.toml` 时，这条命令打印：

```text
# Add to /tmp/cg-lab/codex-home/config.toml

[mcp_servers.codegraph]
command = "codegraph"
args = ["serve", "--mcp"]
```

注释里的路径是当时的临时 `CODEX_HOME`。README 写全局文件是 `$CODEX_HOME/config.toml`，未设置时默认 `~/.codex/config.toml`。打印之后该文件仍不存在；随后的安装输出是 “Created”，说明 `--print-config` 这一步没有写文件。

非交互、只配 Codex、写到全局：

```bash
codegraph install --yes --target=codex --location=global
```

同一天的输出要点是：

```text
┌  CodeGraph v1.6.5
◆  Codex CLI: Created <CODEX_HOME>/config.toml
◆  Codex CLI: Created <CODEX_HOME>/AGENTS.md
└  Done! Restart your agent to use CodeGraph.
```

接下来它提示在项目里运行 `codegraph init`。这次设置了 `DO_NOT_TRACK=1` 和 `CODEGRAPH_TELEMETRY=0`。安装前 `codegraph telemetry status` 写的是 `Telemetry: disabled (DO_NOT_TRACK environment variable)`。没有看到交互式的遥测询问。README 写交互安装器会先问，并且那个开关默认是开。

## 它往 Codex 配置里写了什么

全局 `config.toml` 的全部内容是：

```toml
[mcp_servers.codegraph]
command = "codegraph"
args = ["serve", "--mcp"]
```

同时新建的 `AGENTS.md` 用 `<!-- CODEGRAPH_START -->` 和 `<!-- CODEGRAPH_END -->` 包住一节。大意是：仓库根有 `.codegraph/` 时，先用 `codegraph_explore` 或 shell 里的 `codegraph explore`，不要先 grep；没有这个目录就不要用 CodeGraph，索引由人决定。

项目级再跑一次：

```bash
codegraph install --yes --target=codex --location=local
```

2026-11-30 在一个空目录里，它创建了 `.codex/config.toml` 和仓库根的 `AGENTS.md`。`config.toml` 的表和全局那份相同。输出里有一句：Codex 只在已标记为受信任的项目里启用这份 `.codex/config.toml`，否则这一层会加载但处于禁用。这和 README 的 Supported Agents 一致：本地安装写 `.codex/config.toml`，只在受信任项目里生效。

装完要重启 Codex，MCP 才会被重新读入。这次没有启动 Codex，所以没有在会话里看到工具列表。

## 给项目建图

在要索引的仓库里：

```bash
codegraph init
```

README 写这一步会创建 `.codegraph/` 并建完整张图。`--yes` 跳过提问。`--local-only` 让 `.codegraph/` 不要进 Git。默认会跳过 `node_modules`、`dist`、`.gitignore` 里的路径，以及大于 4 MB 的文件；`codegraph status` 会点名因体积被留下的文件。

自动同步默认开着。README 写 MCP 进程起来后，文件监听在静默窗口（默认 2000 毫秒，可用 `CODEGRAPH_WATCH_DEBOUNCE_MS` 调整）之后增量更新。监听被关掉、沙箱里，或要在脚本开头先对齐索引时，再手动：

```bash
codegraph sync
```

2026-11-30 用公开仓库 [gin-gonic/gin](https://github.com/gin-gonic/gin) 的浅克隆做了一次。检出提交 `eb4d4b52e5a0cf794e915ac2a62f0b0e3c631fa8`，提交时间 `2026-11-28T15:49:36+08:00`，`git ls-files` 为 130 个文件。在该目录执行 `codegraph init --yes`，输出是：

```text
◆  Indexed 110 files
●  2,667 nodes, 8,073 edges in 1.0s
```

随后 `codegraph status` 写：Files 110，Nodes 2,667，Edges 8,073，DB Size 8.59 MB，Journal `wal`，Index is up to date。按语言是 Go 99 个文件（其中 98 个带符号）和 yaml 11 个。这是这个小克隆上的一次运行，不是 README 基准表里的数字。

## 第一次怎么问

README 写，代理应把结构问题直接交给 `codegraph_explore`：某段怎么工作、A 怎么走到 B、或者扫一块区域。一次返回按文件分组的原文、符号之间的调用路径，以及影响范围摘要。查询里点名文件或符号，会带回带行号的当前源码。没有 `.codegraph/` 的路径应退回内置搜索，索引仍由人决定。

其他工具默认不出现在 MCP 列表里：`codegraph_node`、`codegraph_search`、`codegraph_callers`、`codegraph_callees`、`codegraph_impact`、`codegraph_files`、`codegraph_status`。README 写它们的结果已经折进 `codegraph_explore`。要在 MCP 里重新列出，设置环境变量，例如 `CODEGRAPH_MCP_TOOLS=explore,node,search,callers`。

这次没有打开 Codex，也就没有由会话去调用 `codegraph_explore`。跑的是 README 写明与该工具同一输出的 CLI。在 gin 克隆里：

```bash
codegraph explore "How does gin route requests through its middleware chain?"
```

输出开头是 `Found 98 symbols across 4 files`。点名的文件是 `gin.go`、`ginS/gins.go`、`routergroup.go`、`tree.go`。影响范围一节列出了 `NoRoute`、`IRoutes`、`addRoute` 等符号和各自的调用方数量，并附带行号。后面是这些文件的带行号片段，中间有省略标记，并写可以再用一次 explore 点名被省略的符号。本文不转贴这些源码。

可以先把问题写成「从哪几个符号出发、要调用路径还是影响范围」，而不是「把整个仓库讲一遍」。小仓库、一次就能读完的文件，README 的工具说明也允许直接读文件；图是为了少做来回搜索。

## 命令行里直接查

CLI 和 MCP 是两套入口，名字对应。这次在同一个 gin 克隆上还跑了：

```bash
codegraph node Engine
codegraph callers Logger --limit 5
codegraph impact 'Engine.NoRoute' --depth 1
codegraph affected gin.go --quiet
codegraph query Logger --kind function --limit 3
```

`codegraph node Engine` 打印 `4 definitions named "Engine"`：三处是方法，一处是 `gin.go:99` 的结构体，并列出该结构体的成员。`codegraph callers Logger` 打印 `Callers of "Logger" (2)`，点名 `Default`（`gin.go:253`）和 `Next`（`context.go:197`）。`codegraph impact 'Engine.NoRoute' --depth 1` 打印 `15 affected symbols`，其中包含若干测试函数和 `ginS/gins.go` 里的 `NoRoute`。

`codegraph affected gin.go --quiet` 打印受影响的测试路径。这次用 `head` 看了前 20 行，里面有 `gin_test.go`、`routes_test.go`、`middleware_test.go`、`routergroup_test.go`。没有把这 20 行当成完整清单。README 写 `affected` 沿 import 找测试文件，默认深度 5，可以用 `--stdin` 接 `git diff --name-only`。

`codegraph query Logger --kind function --limit 3` 列出 `Logger`、`LoggerWithConfig`、`LoggerWithWriter` 三个函数和它们在 `logger.go` 的行号。

常用命令按 README 的 CLI Reference，还包括 `codegraph status`、`codegraph sync`、`codegraph index`（整库重建）、`codegraph uninit`（从项目里删掉 CodeGraph）。升级之后 README 的排障写：旧索引要 `codegraph index` 重建，`codegraph status` 会说明索引是不是旧版本建的。

## 隐私、遥测与卸载

README 的功能表写 **100% Local**：数据不离开本机，没有 API key，没有外部服务，只有 SQLite。索引在项目的 `.codegraph/`。2026-11-30 的 gin 克隆里，状态命令报告的数据库是 8.59 MB。

遥测是另一件事。TELEMETRY.md 写它收集匿名使用统计：安装了哪些代理、索引到的语言名、文件数和耗时的分桶、每天每个工具或命令的次数。信封里有随机 `machine_id`、版本、操作系统和架构、Node 主版本、是否在 CI。同一页写明不收集源码、路径、符号名、查询词、IP、用户名或邮箱。事件发到 `telemetry.getcodegraph.com`，存在作者自己的 Cloudflare D1，不转给第三方分析服务。交互安装器会先问，文档写那个开关默认是开；没看到安装器时，第一次发送前会在 stderr 打一行提示。

关掉的写法，按 TELEMETRY.md：

```bash
codegraph telemetry off
```

或在环境里设置 `CODEGRAPH_TELEMETRY=0`，或 `DO_NOT_TRACK=1`。只关某一个 MCP 条目时，把它的参数改成 `codegraph serve --mcp --no-telemetry`。`codegraph telemetry off` 会删掉尚未发送的本地队列。另外，MCP 服务器每天最多向 GitHub 查一次新版本，这个请求不带机器信息；`DO_NOT_TRACK=1` 连这次检查也关，只关更新检查用 `CODEGRAPH_NO_UPDATE_CHECK=1`。这次运行设置了 `DO_NOT_TRACK=1`，没有改遥测的默认产品行为。

卸载按 README：

```bash
codegraph uninstall
```

它会从已配置的代理里去掉 MCP、说明和权限，并卸掉 CLI。`--keep-cli` 只删代理配置。`--target` 指定代理，`--yes` 不提问。项目里的 `.codegraph/` 还在，要按仓库再跑 `codegraph uninit`。这次没有执行卸载。

## 三个代码检索方案怎么选

先看你要的产物，再看要不要装。

**已经有语言服务器、要按符号跳转和改名**时，看 Serena 那篇，它是 MCP，不先在仓库里放一份 SQLite。

**还要把文档、PDF 收成一张可查询的图，并在 Codex 里用 skill**时，看 graphify。那篇记录过：代码用 tree-sitter 在本地解析，文档和媒体的语义提取才会用到模型。

**要一份跟着保存更新的调用图，让代理用一次 `codegraph_explore` 拿原文、路径和影响范围**时，用 CodeGraph。代价按 README 自述有两面：工具调用可以变少，留在上下文里的检索原文可以变多。长会话、窗口不大时，README 写要为此留出位置。

小改动、范围已经明确时，三套都不是必装。先把问题写成目标文件和验收，往往比先建索引更快。上下文给多少，见 [给 Codex 多大上下文才够用](../03-项目理解与上下文/04-给Codex多大上下文才够用.md)。

## 常见问题与参考资料

**安装命令成功，Codex 里看不到工具。** README 的排障写：代理自己启动服务器，先确认项目已经 `codegraph init`，并且 `codegraph status` 正常，再重启代理。项目级配置还要该项目已被信任。连不上、工具列表是空的，按 [MCP 排障](./03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md) 先看配置有没有被读到。

**`database is locked`。** README 写当前构建用自带的 Node 和 WAL，一般不该再出现。若 `codegraph status` 的 Journal 不是 `wal`，常见于网络盘和 WSL2 的 `/mnt`，把项目和 `.codegraph/` 放到本地盘。

**Windows 和 WSL 共用一个检出。** README 写不要两边共用同一个 `.codegraph/`。WSL 可以自动把索引放到 `.codegraph-wsl/`，或设置 `CODEGRAPH_DIR`。

**仓库特别大。** README 写索引本身没有大小上限；`-wal` 文件是尚未折回主库的日志。超大仓库或沙箱里自动同步停住时，排障节给出了 `CODEGRAPH_WAL_*` 和 `CODEGRAPH_NO_DAEMON=1`。本文没有在那种仓库上跑。

参考资料：

- 仓库 README 与许可证：[colbymchenry/codegraph](https://github.com/colbymchenry/codegraph)，[MIT](https://github.com/colbymchenry/codegraph/blob/main/LICENSE)
- 遥测字段：[TELEMETRY.md](https://github.com/colbymchenry/codegraph/blob/v1.6.5/TELEMETRY.md)
- 文档站：[codegraph](https://colbymchenry.github.io/codegraph/)
- 发布：[v1.6.5](https://github.com/colbymchenry/codegraph/releases/tag/v1.6.5)
- npm 包名 `@colbymchenry/codegraph`。2026-11-30 用 `npm view @colbymchenry/codegraph version` 得到 `1.6.5`。npmjs.com 的包页面这次返回 403，版本以这条命令为准。
