---
id: mcp-troubleshooting
title: "Codex MCP 看得到工具却调用失败：先验活连接，再分清启动超时、401 和 403"
seo_title: Codex MCP 排障：连不上、没有工具、OAuth 失败排查顺序
description: "MCP 工具出现在目录里，不代表连接仍活着。本文按 Codex 的 MCP 状态、目录、启动与调用超时分层核对，并区分本地 HTTP helper 遇到 401/403 后的一次刷新、OAuth 的 insufficient_scope 和临时启动失败重试。"
lede: "先确认服务器登记了、工具目录里有它、当前连接还能调用它。缓存可以解释工具为何还在，连接状态和一次无副作用的只读调用才能解释现在能不能用。"
url: /guides/codex-mcp-troubleshooting
status: published
section: guides
category: G-extensions
topic: MCP与外部工具
content_type: 排障
source_tag: 官方功能
entry_tags: [App, CLI, IDE]
difficulty: 进阶
order: 3
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-22
date_modified: 2026-12-31
verified_on: 2026-12-31
tested_cli_version: 0.179.0
official_ref: https://learn.chatgpt.com/docs/extend/mcp?surface=cli
keywords: [Codex MCP 排障, startup_readiness, catalog, http_headers_helper, insufficient_scope, startup_timeout_sec]
related: [mcp-getting-started, codex-app-server-mcp-status-connection-reuse]
faq:
  - q: "Codex 能看到 MCP 工具，调用却说连接失败，是目录坏了吗？"
    a: "不一定。缓存目录和活连接是两件事。startup_readiness = \"catalog\" 允许有效缓存满足启动就绪条件，但调用工具仍必须有活连接。应先看当前服务器和连接状态，再做一次无副作用的只读调用。"
  - q: "服务器返回 401 或 403，Codex 会不断重试吗？"
    a: "本地 HTTP MCP 使用 http_headers_helper 时，同源 POST 得到 401 或 403 会刷新一次；只有 helper 返回了不同的头值才重试。值没变就停止。OAuth 报告 insufficient scope 的 403 不触发 helper 刷新，应补齐范围或改为合法的最小权限。"
  - q: "启动超时和工具超时是不是同一个设置？"
    a: "不是。startup_timeout_sec 默认 10 秒，管启动或初始化；tool_timeout_sec 默认 60 秒，管单次工具调用。工具已经出现在目录里后卡住，优先看后者和连接状态，不要只加启动时间。"
---

# Codex MCP 看得到工具却调用失败：先验活连接，再分清启动超时、401 和 403

> 本文在线版：[codexguide.io/guides/codex-mcp-troubleshooting](https://codexguide.io/guides/codex-mcp-troubleshooting)
>
> 核对依据：OpenAI Codex 的 [Extend Codex with MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)、[Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference) 与 [Changelog](https://learn.chatgpt.com/docs/changelog)。2026-12-31 的本地实验使用 codex-cli 0.179.0、隔离的 `CODEX_HOME`、本机无凭据假 HTTP 服务和只读工具。验证了在线连接、401/403 后头值变化的刷新，以及头值不变时停止；没有复现出正向的离线缓存命中，也没有对真实 OAuth 服务制造 `insufficient_scope`。日志只保留工具名、状态码和次数，没有展示头值，没有重放写操作，没有新增截图。

“工具列表里有它”是最容易被误当成成功的证据。工具可能来自早先会话的目录缓存；模型知道有这个能力，并不说明创建本次请求时连接已经准备好。先收集登记、当前目录、连接状态和最小调用四种证据，碰到 401 与 403 再沿不同分支处理。

## 登记、目录与调用证据

先分别回答四个问题：

| 要确认的事 | 最小证据 | 不能替代它的事情 |
| --- | --- | --- |
| 服务器登记了 | `codex mcp get <name>` 能显示这一项且启用 | 只见过配置文件或记住上次能连 |
| 当前会话有工具 | 本次会话的 MCP 状态／工具目录含目标工具名 | `codex mcp list` 只证明登记层 |
| 连接仍可调用 | 状态显示已连接，且完成一次只读调用 | 目录里有名字不代表这次调用成功 |
| 错误发生在哪层 | 失败的 RPC 阶段、状态码、耗时和停止点 | 一条被截断的“MCP failed”摘要 |

CLI 先查登记，不输出含私有 URL、路径或请求头的整段配置：

```bash
codex mcp list
codex mcp get <server-name>
```

然后打开目标项目的新会话查看 MCP 状态，确认实际服务器名、是否启用、连接状态和加载到的工具。Codex 桌面端对应 MCP settings，CLI 的当前状态入口随版本变化；本文只记录 0.179.0 的本地假服务现象，不把所有客户端按钮写成同一版界面。

工具仍在目录里、调用却失败时，先把它当作“有目录、缺活连接”的分支：用当前状态确认连接，再试一个无副作用读操作。`required = true` 决定启动要求是否令会话失败；它不是调用权限，也不能让断开的连接凭空可用。

## 缓存命中和符合条件的 stdio 首次启动

Configuration Reference 对启动就绪给了两个值：

- `startup_readiness = "connection"` 是默认值：启动就绪要求有活连接。
- `startup_readiness = "catalog"`：有效缓存工具目录也能满足启动就绪。**工具调用仍需要活连接。**

```toml
[mcp_servers.docs]
url = "https://example.invalid/mcp"
required = true
startup_readiness = "catalog"
```

这是机制示意，不是可连接的真实地址。若没有有效缓存，`catalog` 也不能从空白状态制造目录；若缓存过期、服务器定义变了或目录无法对应，仍应回退到当前连接和失败日志。Changelog 中 0.158.0 的 #47935 引入缓存目录满足就绪检查，0.179.0 的 #68098 又涉及复用缓存目录但不保留活绑定，正说明目录生命周期与连接生命周期不能混着判断。

stdio 的首次启动还看服务器是否必需和有没有可用目录。官方文档给出的条件是：默认情况下，**可选** stdio 服务器若已有可用工具列表，可以等第一次工具调用再启动；**必需** stdio 服务器设置 `startup_readiness = "catalog"` 后也有这条延迟条件；没有缓存目录时，服务器在线程启动时就启动。`features.mcp_lazy_stdio_startup = false` 可让符合条件的服务器随线程启动，便于希望提前拿到真实连接状态的场景。

这次只用假 HTTP 服务核对了在线时从启动到连接、目录出现和只读调用的路径。离线缓存命中没有正向复现：后续隔离尝试没有建立可信的命中证据，不能据此说功能不支持，也不能把“看见工具”写成缓存已经命中的证明。要验收这一点，至少保留生成目录的在线会话、服务端稳定身份、再次启动时的缓存读取记录和连接状态，并证明只读调用何时真正启动服务器。

## 区分启动与调用超时

两个计时器属于不同阶段：

| 设置 | 默认 | 管什么 | 出现超时后先查 |
| --- | --- | --- | --- |
| `startup_timeout_sec` | 10 秒 | 进程启动、HTTP 初始化或工具发现尚未完成 | 命令／URL、网络、认证握手、首次下载和初始化日志 |
| `tool_timeout_sec` | 60 秒 | 已命名的工具调用运行多久 | 该工具自身、输入规模、下游服务和是否已有副作用 |
| `mcp_optional_startup_grace_ms` | 1000 毫秒 | 初始建目录时额外等待可选服务器多久 | 可选服务器未就绪是否只是共享等待窗口短 |

```toml
[mcp_servers.slow_docs]
command = "npx"
args = ["-y", "<文档中核验过的包和版本>"]
startup_timeout_sec = 20
tool_timeout_sec = 45
```

例子只展示字段。启动卡在 `initialize` 或 `tools/list`，不要先加 `tool_timeout_sec`；工具调用已经发出后超时，也不该靠更长的启动等待解决。若工具可能有写副作用，超时只说明客户端没等到响应，不说明服务器没执行，不能直接重放。

0.179.0 还有一条单独机制：后续普通轮次会重试部分临时 HTTP **启动**失败，状态码为 408、429、500、502、503、504，相关变更见 [#67948](https://github.com/openai/codex/pull/67948)。这不覆盖任意调用超时，也不是对 401、403、404 的无限重试。启动身份未就绪与临时网络失败要分开记录。

## 401、403、scope 与停止条件

先看谁在提供认证。`http_headers_helper` 是本机 HTTP MCP 的辅助命令，打印一个 JSON 请求头对象；它不适用于 stdio 或远程执行环境里的连接。显式 bearer token 和 OAuth 凭据优先于 helper 提供的 `Authorization`。若 OAuth 或 bearer 已经生效，只改 helper 不会越过它。

官方文档与本地假服务共同支持这条有限重试规则：

1. Codex 为连接缓存 helper 输出的头。
2. 同源 POST 返回 401 或 403 后，最多重新运行 helper 一次。
3. 只有返回的请求头值发生变化，才重试原来的请求。
4. 值没变就停止，不要循环调用 helper。

本地测试的第一组服务先返回 401，helper 从一轮值换到下一种测试值，随后重试收到 200，连接状态变为 connected 并出现只读工具。第二组换成先返回 403，同样只有在头值变化时恢复，证明这条刷新路径不只针对 401。第三组返回两次 401、helper 每次都给出相同值：请求只发生到规定的一次刷新为止，启动失败并报告需要认证，没有无限循环。测试日志只记录轮数、状态码和是否变化，不展示头的值。

OAuth 有一个不能交给 helper 补救的分支：官方写明，OAuth 的 403 若表示 `insufficient_scope`，不会触发 helper 刷新。这通常意味着现有凭据能确认身份，却没有工具要求的授权范围；反复刷新同一凭据不等于用户同意更多权限。应检查服务为该工具声明的最小 scope，在合法授权流程里只申请需要的那一项，再开新会话复测。不要粘贴 token，不要把 `insufficient_scope` 改成请求所有权限，也不要绕过服务端授权。本次没有真实 OAuth 端点，因此这条结论来自官方规则，不冒充本地 403 实验。

## 最小只读复测

按下面的顺序留证据，能避免把自动重试误当成成功，也能防止为了排障扩大权限：

1. 用隔离配置和本机假服务，或者组织批准的测试服务器；只暴露名称明确的只读工具，准备不含敏感内容的固定输入。
2. 先记录版本与服务器身份，清点登记和当前工具目录；不打印带凭据的 URL、头或完整配置。
3. 先验连接状态，再调用一次只读工具，记录时间、工具名、结果或 RPC 错误。认证第一次失败时，核对是否只有一次刷新和一次条件重试。
4. 401/403 后若仍失败，停止自动重试，按 bearer／OAuth／helper 的优先级查来源与 scope；不要增加启动超时来掩盖鉴权问题。
5. 换个全新会话再测，确认结果不是上一会话残留的目录或连接状态；最后撤销临时登记，保留脱敏记录即可。

交付结果时分开写“官方文档说明什么”“本机测到了什么”“还没测什么”。本文测到了在线只读连接和有限头刷新，未证实离线缓存正命中及真实 OAuth scope 流程；这些空白比一句「MCP 可用」更值得写进结论。

## 相关阅读

- [Codex MCP 入门：分清服务器登记和工具加载，用白名单限制会话能力](https://codexguide.io/guides/codex-mcp-getting-started)
- [Codex App Server 查询完整 MCP 状态：何时复用线程连接](https://codexguide.io/guides/codex-app-server-mcp-status-connection-reuse)

## 参考资料

- OpenAI Codex：[Extend Codex with MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)
- OpenAI Codex：[Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference)
- OpenAI Codex：[Changelog](https://learn.chatgpt.com/docs/changelog)
- OpenAI Codex：[#47935](https://github.com/openai/codex/pull/47935)、[#67948](https://github.com/openai/codex/pull/67948)、[#68098](https://github.com/openai/codex/pull/68098)
