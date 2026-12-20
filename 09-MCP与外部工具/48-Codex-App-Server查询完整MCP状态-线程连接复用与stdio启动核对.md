---
id: codex-app-server-mcp-status-connection-reuse
title: "Codex App Server 查询完整 MCP 状态：何时复用线程连接"
seo_title: "Codex App Server MCP 状态查询：Full、连接复用与 stdio 启动"
description: "区分 mcpServerStatus/list 的完整查询与工具认证查询，核对线程连接何时复用、资源何时重新枚举，以及如何检查 stdio 启动次数。"
lede: "复用连接不等于复用资源清单：符合条件的线程连接不会因 Full 查询重复启动，资源与模板仍会重新列出。"
url: /guides/codex-app-server-mcp-status-connection-reuse
status: published
section: guides
category: I-mcp-external-tools
topic: MCP 与外部工具
content_type: 参考
source_tag: 官方功能
entry_tags: [App Server, MCP]
difficulty: 进阶
order: 48
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-20
date_modified: 2026-12-20
verified_on: 2026-12-20
official_ref: https://github.com/openai/codex/pull/69475
keywords: [Codex App Server, mcpServerStatus/list, MCP 连接复用, stdio]
related: [mcp-getting-started, codex-mcp-task-live-progress-main-preview]
howto: false
---

# Codex App Server 查询完整 MCP 状态：何时复用线程连接

如果你在做 App Server 客户端，想让「查看 MCP 状态」不重复拉起一个已连接的 stdio 进程，先看查询是否带了正确的 `threadId`，再看运行版本。OpenAI Codex 主干的 [#69475](https://github.com/openai/codex/pull/69475) 让线程批量查询里的默认和显式 `Full` 都能复用符合条件的连接。**复用连接，不等于复用资源清单**：完整查询仍重新枚举资源和资源模板。

## 先查版本与请求对象

#69475 于北京时间 2026 年 12 月 20 日 05:33 合并。核对[稳定版 `rust-v0.179.0`](https://github.com/openai/codex/releases/tag/rust-v0.179.0)、[预发行 `rust-v0.180.0-alpha.8`](https://github.com/openai/codex/releases/tag/rust-v0.180.0-alpha.8) 与合并提交的祖先关系：稳定版和这个 alpha 都不包含该提交，`main` 包含。这里讲的是主干变更，不是旧二进制的行为保证。本文没有构建主干，也没有本地复现连接复用；下面的判断来自上游实现和测试。

方法名是 `mcpServerStatus/list`。以下是 **App Server 客户端已完成初始化并取得真实线程 ID 后**发出的参数示意；不是 shell 命令。用这两条对照线程批量查询，不传 `serverName`：

```jsonl
{"id":10,"method":"mcpServerStatus/list","params":{"threadId":"<线程 ID>","detail":"full"}}
{"id":11,"method":"mcpServerStatus/list","params":{"threadId":"<同一个线程 ID>"}}
```

不传 `threadId` 是按全局配置查，不会命中本次改动中的线程快照。`threadId` 加 `serverName` 则走单服务器查询分支；如果还要指定 `environmentId`，前两项都要传。不要拿单服务器查询的结果证明批量查询已经复用。服务很多时用返回的 `nextCursor` 续查；匹配发生在请求所选的那一页。

## Full 与 ToolsAndAuthOnly 的差异

| JSON 请求里的 `detail` | 返回哪些信息 | 合入 #69475 后的线程批量查询 |
|---|---|---|
| `"toolsAndAuthOnly"` | 工具目录、认证状态等，不枚举资源或资源模板 | 符合条件时复用已有连接 |
| `"full"` 或省略 | 在上述信息之外还列资源和资源模板 | 同样可以复用；每次完整查询仍调用 `resources/list` 和 `resources/templates/list`，前提是服务器提供相应目录 |

协议值是小写开头的 `full` 和 `toolsAndAuthOnly`；`Full`、`ToolsAndAuthOnly` 是源码里的枚举名。工具清单只说明发现了什么，不代表某个工具刚刚调用成功；资源清单也不代表读过资源正文。只做工具或认证概览时，不用为刷新界面每次都查 `Full`。

## 用本地假服务核对启动次数

以下是复测方法，不是本站实测输出。可以参照[上游 `mcp_server_status.rs` 测试](https://github.com/openai/codex/blob/07dbaa63b2fbff7a0e8540b8ac07541613435d9f/codex-rs/app-server/tests/suite/v2/mcp_server_status.rs)：

1. 在临时 `CODEX_HOME` 里只配置一个无凭据的 stdio 假服务，提供一个工具、一个资源和一个资源模板。让它每次进程启动时向临时文件追加一行 PID，并在另一个文件记录收到的 MCP 方法名。不要把诊断写到 MCP 协议使用的 stdout；也不要记录请求头、参数或真实资源。
2. 启动 App Server、完成初始化并打开线程，等目标服务器的 `mcpServer/startupStatus/updated` 为 `ready`，记下启动行数。上游隔离用例关闭了 MCP 连接共享并开启按需 stdio 启动，避免第二个线程借到第一个线程的连接。
3. 用同一个已连接线程分别发轻量、显式 `full`、省略 `detail` 的查询。看目标服务器的 `runtimeStatus`、启动日志和方法日志。预期合入改动后，符合条件的连接不增加启动行数，只有两次完整查询各增加一次资源及模板枚举。单看 `runtimeStatus: "connected"` 无法证明没有另外启动进程。
4. 再用仍未连接的线程作对照。上游测试断言它查完仍是 `notStarted`，却能拿到工具，`Full` 还能拿到资源和模板。这个断言说的是**线程连接没有被唤醒**，不是说状态发现绝不会启动临时进程。

上游 stdio 测试对已连接线程的显式 `Full` 断言启动文件仍只有一行；省略 `detail` 和逐次枚举的覆盖来自同文件的 HTTP 测试 `mcp_server_status_discovers_thread_inventory`，不要把两组断言混成一次本地测试。

## 不复用时先查哪些条件

- **线程及运行环境**：线程要有已发布的 MCP 运行配置；认领同一线程不够，当前认证身份、环境选择及就绪环境、工作目录、客户端参数与托管要求等也要匹配。
- **具体服务器**：同一页的登记要未变，权限配置一致，还得有可复用的已连接工具目录。改了服务器参数、权限或认证配置后，不能凭名称相同就认定是原连接。内置 Apps 和企业托管认证有专门处理路径，不用普通 stdio 的条件类推。
- **认证类型**：上游 HTTP 用例中，固定 `Authorization` 的批量查询复用既有连接；用已保存 OAuth 凭据的批量查询重新发现并增加初始化次数。这两个是测试场景，不是「所有 HTTP 都会复用」或「所有 OAuth 请求一定新建连接」的承诺。

接入配置本身见 [Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)；想跟踪一次工具调用正在做什么，见 [Codex 如何显示 MCP Tasks 调用进度](./46-Codex-MCP任务实时进度-主干预览TUI-exec与JSONL.md)，那不是状态清单查询。

## 参考资料

- [OpenAI Codex App Server 协议](https://learn.chatgpt.com/docs/app-server)
- [OpenAI Codex #69475：变更与测试](https://github.com/openai/codex/pull/69475/files)
- [稳定版与合并提交的比较](https://github.com/openai/codex/compare/07dbaa63b2fbff7a0e8540b8ac07541613435d9f...rust-v0.179.0) · [预发行标签与合并提交的比较](https://github.com/openai/codex/compare/07dbaa63b2fbff7a0e8540b8ac07541613435d9f...rust-v0.180.0-alpha.8)
