---
id: codex-cloudflare-docs-mcp
title: "Codex 接入 Cloudflare Docs MCP：按 Workers 兼容日期判断要不要加 nodejs_compat"
seo_title: "Codex 接入 Cloudflare Docs MCP：按 Workers 兼容日期核对 nodejs_compat"
description: "把 Cloudflare 文档搜索接入 Codex，只开放检索工具。用两份相差一天的 Workers 配置核对 Node.js 默认行为，区分配置登记、实际查询和部署验证。"
lede: "断点在 compatibility_date：2026-08-03 要显式加 nodejs_compat，2026-08-04 起默认启用。先接只读文档 MCP，再把片段带回原页核对。"
url: /guides/codex-cloudflare-docs-mcp
status: published
section: guides
category: I-mcp-external-tools
topic: MCP 与外部工具
content_type: 教程
source_tag: 第三方工具
entry_tags: [CLI, MCP]
difficulty: 进阶
order: 53
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-25
date_modified: 2026-12-25
verified_on: 2026-12-25
tested_cli_version: 0.179.0
official_ref: https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/
keywords: [Codex Cloudflare Docs MCP, Workers compatibility_date, nodejs_compat, nodejs_compat_v2, /sse 410, 只读查文档, Cloudflare MCP, "2026-08-04"]
related: [mcp-getting-started, mcp-troubleshooting, codex-on-cloudflare-durable-objects]
howto: true
faq:
  - q: Cloudflare Docs MCP 是 OpenAI 官方插件吗？
    a: 不是。它由 Cloudflare 托管和维护，相对 OpenAI 是第三方远程 MCP 服务器。托管源码的 cloudflare/mcp-server-cloudflare 仓库采用 Apache-2.0，但许可证只针对代码仓库，不等同于服务条款。
  - q: 这个文档端点需要 OAuth 或 API Token 吗？
    a: 不需要。README 写明这个公开文档服务器不要求认证，是每次请求新建的无状态处理器。2026-12-25 匿名直连做 initialize、tools/list 和一次搜索都成功。仍要把查询内容当作会发给第三方，不要贴内部代码、账号、域名或令牌。
  - q: 它有几个工具？为什么 README 里只看到一个？
    a: 当次 tools/list 返回两个：search_cloudflare_documentation 和 migrate_pages_to_workers_guide，两个都标了 readOnlyHint=true。README 的 Available Tools 表只列了第一个，写白名单时要按 tools/list 返回的名字来。
  - q: compatibility_date 写 2026-08-03，要不要加 nodejs_compat？
    a: 要。2026-08-04 之前的兼容日期不受新默认值影响，需要 Node.js 兼容就在 compatibility_flags 里显式加 nodejs_compat；从 2026-08-04 起 nodejs_compat 和 nodejs_compat_v2 都默认启用，新配置不用写，既有项目升级兼容日期时也不用删。
  - q: 工具返回的结论和原页对不上，或链接很旧怎么办？
    a: 搜索结果只是按相似度返回的文档片段，可能过时、重复或残缺。点回它给的 developers.cloudflare.com 链接，对照 changelog、compatibility-flags、compatibility-dates 和 Node.js compatibility 支持表；以原页为准，不要只引用 MCP 返回的文本。
---

# Codex 接入 Cloudflare Docs MCP：按 Workers 兼容日期判断要不要加 nodejs_compat

> 核对范围：2026-12-25 阅读 Cloudflare 官方 [Cloudflare MCP servers](https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/) 页面、[cloudflare/mcp-server-cloudflare](https://github.com/cloudflare/mcp-server-cloudflare) 仓库（核对到 commit `a21972e219289337731a066befb5c66886b9ce7b`，2026-10-22）及其 `apps/docs-ai-search`、`packages/mcp-common` 源码，以及 OpenAI 的 [MCP 文档](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)。同日做了两类实测：**匿名只读协议探测**（`GET /sse` → 410；对 `/mcp` 发送 `initialize`、`tools/list`、一次 `tools/call`）；以及在 macOS 上用 `codex-cli 0.179.0` 和临时 `CODEX_HOME`、未登录执行 `codex mcp add`、`codex mcp get --json`、`codex mcp list`。**没有在已登录的 Codex 会话里调用工具，没有写 Wrangler 配置，也没有部署 Worker。**下文会分别标明哪些是协议实测、哪些只是登记核对、哪些未测。

## 适合谁与一句话结论

写给两类人：想把 Cloudflare 文档接进 Codex 以便边写边查的人，以及刚改了 Workers 的 `compatibility_date`、不确定要不要保留 `nodejs_compat` 的开发者。

一句话结论：**断点是 `compatibility_date` 的 2026-08-04。** 兼容日期在 2026-08-04 之前，要用 Node.js 内置 API 兼容就显式加 `nodejs_compat`；从 2026-08-04 起 `nodejs_compat` 和 `nodejs_compat_v2` 默认启用，新配置省略即可，既有项目升级兼容日期时也不用强删。判断依据是配置里的兼容日期，不是今天几号、什么时候装的 CLI 或部署时钟。

## 同一份代码为什么得到两种建议

Workers 用 `compatibility_date` 和 `compatibility_flags` 让开发者选择运行时行为：兼容日期之前的旧行为会被保留，新的不兼容变更要靠日期或标志显式进入。官方文档说，新的 `compatibility_date` 在下一次运行 `npx wrangler deploy` 时生效，旧兼容日期会被永久支持；你也可以一直不升级，但这样拿不到只对新日期开放的功能。

Cloudflare 在 2026-08-04 的 changelog 写了：

> Workers now enable the `nodejs_compat` and `nodejs_compat_v2` compatibility flags by default for compatibility dates of `2026-08-04` or later.

把两份只差一天、没有其他覆盖项的配置放在一起看：

```toml
# 2026-08-04 之前：要显式打开 Node.js 兼容
compatibility_date = "2026-08-03"
compatibility_flags = ["nodejs_compat"]
```

```toml
# 2026-08-04 及之后：两个标志默认启用，新配置可以省略
compatibility_date = "2026-08-04"
```

| 配置 | `compatibility_date` | `compatibility_flags` | 结果 |
| --- | --- | --- | --- |
| 上面第一份 | `2026-08-03` | `["nodejs_compat"]` | 新默认值不适用；要显式加 `nodejs_compat` 才启用 Node.js 兼容 |
| 上面第二份 | `2026-08-04` | 不写 | `nodejs_compat` 与 `nodejs_compat_v2` 默认启用；这两个标志不再被使用，因为日期已经带来相同行为 |

Compatibility flags 文档补充的细节：

- 2024-09-23 到 2026-08-03 之间的日期，写 `nodejs_compat` 会同时启用 `nodejs_compat_v2`；要只用 v1，就再加 `no_nodejs_compat_v2`。
- 2026-08-04 及之后，Workers 和 Pages 项目都默认启用这两个标志；Wrangler、Miniflare、Cloudflare Vite 插件和 Vitest Pool Workers 会在启动时忽略这些冗余标志。
- 既有项目升级 `compatibility_date` 时**不需要**先删掉它们；新配置则建议省略。
- 如果想完全关掉 Node.js 兼容：先移除 `nodejs_compat` 和 `nodejs_compat_v2`，再加上 `no_nodejs_compat` 和 `no_nodejs_compat_v2` 两个标志：

```toml
# 2026-08-04 及之后，完全关闭 Node.js 兼容
compatibility_date = "2026-08-04"
compatibility_flags = ["no_nodejs_compat", "no_nodejs_compat_v2"]
```

两个容易过度推断的地方：

1. **“默认开启”不等于“所有 Node.js API 都完整可用”。** Node.js compatibility 页说 Workers 只提供 Node.js API 的一个子集：既有原生支持（🟢）、部分支持（🟡），也有只让你 import、调用会抛错的占位模块。changelog 里“依赖这些 API 的 npm 包无需额外配置即可工作”是概括说法，具体包还是要对着 API 支持表测。
2. **改日期会同时打开这一天之前的所有标志，不只 `nodejs_compat`。** 官方建议升级日期时对照 compatibility flags 页并在 Worker 里测试；把改动放进独立环境回归更稳。

## 确认只用 Docs，不授予账户管理权

Cloudflare 的 MCP 服务器分两类：覆盖 Cloudflare API 的 API MCP 服务器（`https://mcp.cloudflare.com/mcp`，官方推荐用于广泛访问账户资源），以及按产品划分的专用服务器（`*.mcp.cloudflare.com`）。本文用的是**文档服务器**：

| 服务器 | URL | 用途 |
| --- | --- | --- |
| Cloudflare API MCP Server（官方推荐） | `https://mcp.cloudflare.com/mcp` | 通过代码执行广泛访问 Cloudflare API；本文不用 |
| Documentation server（本文使用） | `https://docs.mcp.cloudflare.com/mcp` | 获取最新的 Cloudflare 参考文档 |
| Agents SDK Documentation server | `https://agents.cloudflare.com/mcp` | 只查 Agents SDK 文档；本文不用 |

文档服务器的特点（来自仓库 README 与源码）：

- 用 Cloudflare AI Search 对完整 Cloudflare 开发者文档做语义检索，返回相似文档片段。
- `/mcp` 是**无状态**的 Streamable HTTP 入口，每个请求新建 server；已退役的 `/sse` 一律返回 `410 Gone` 并指向 `/mcp`。
- **不要求认证**：README 明说 “This public documentation server does not require authentication”。没有 OAuth，也不绑定你的 Cloudflare 账号。
- 工具标了 `readOnlyHint: true`，但这是给客户端的提示，不是强制安全保证。真正要守住的边界是：**不要把它指向账户管理服务器，也不要在查询里放内部信息。**

## 登记 HTTP 端点并限制可见工具

下面是在 `codex-cli 0.179.0`、临时 `CODEX_HOME`、未登录环境下实际跑过的步骤，对应的是**登记与配置解析**，不是会话内调用。

1. 添加服务器。`--url` 用于 Streamable HTTP 服务器：

   ```bash
   codex mcp add cloudflare_docs --url https://docs.mcp.cloudflare.com/mcp
   ```

   本机输出：`Added global MCP server 'cloudflare_docs'.` 它写进的是用户级 `config.toml`。

2. 在生成的同一张表里加工具白名单：

   ```toml
   [mcp_servers.cloudflare_docs]
   url = "https://docs.mcp.cloudflare.com/mcp"
   enabled_tools = ["search_cloudflare_documentation"]
   ```

   注意：`enabled_tools` 必须放进**同一个** `[mcp_servers.cloudflare_docs]` 表里，不要另起一个同名表头。官方 MCP 文档说 `enabled_tools` 是工具允许列表，`disabled_tools` 是拒绝列表并在其后应用。这里的名字取自 `tools/list` 的实际返回，不是凭 README 猜的。

3. 只核对登记：

   ```bash
   codex mcp get cloudflare_docs --json
   ```

   本机返回里能看到 `transport.type` 为 `streamable_http`、URL 正确，以及我们手动加进去的 `enabled_tools: ["search_cloudflare_documentation"]`。`codex mcp list` 也显示 `cloudflare_docs` 为 `enabled`。

4. **新开一个已登录的 Codex 会话**，确认工具表里只有 `search_cloudflare_documentation`，再问一个公开问题并打开它给的链接核对。**这一步本文没有做**，`mcp get` 通过不等于模型已在会话里看到了这个工具。

几个容易混的点：

- `codex mcp list` 的 `Auth` 列显示 `Unsupported`，是因为这个服务器没有 OAuth 配置、也不需要认证，不是连不上。
- 服务端 `tools/list` 返回**两个**工具：`search_cloudflare_documentation` 和 `migrate_pages_to_workers_guide`（README 的 Available Tools 表只列了前者）。按上面白名单设置，会话里只会看到第一个；要做 Pages 到 Workers 的迁移时，再把第二个名字加进 `enabled_tools`。
- `codex mcp add` 写入配置后还可能尝试 OAuth。0.179.0 的 [`mcp_cmd.rs`](https://github.com/openai/codex/blob/rust-v0.179.0/codex-rs/cli/src/mcp_cmd.rs#L467-L503) 会在本地登录启用且探测到 OAuth 支持时启动浏览器登录；这里用的 Cloudflare Docs 端点免认证、没有 OAuth 登录要办，所以本次没有触发登录。换成支持 OAuth 的服务器时，`mcp add` 可能自动发现支持并启动登录；是否连得上、模型是否真的会调用，仍要另测。

## 用同一问题查两份配置

在已登录的 Codex 会话里可以这样问（示意）：

```text
请用 Cloudflare 文档确认：Workers 的 compatibility_date 写 2026-08-03 和 2026-08-04 时，
nodejs_compat 与 nodejs_compat_v2 的默认行为分别是什么？请附 changelog 和 compatibility flags 的原文链接。
```

模型调用 `search_cloudflare_documentation` 时只传一个 `query` 字符串。返回有两部分：

- `content`：拼好的文本结果；
- `structuredContent.results[]`：每条含 `similarity`、`url`、`title`、`text` 四个字段。

2026-12-25 的匿名协议探测里，用查询 `Cloudflare Workers Node.js compatibility default nodejs_compat compatibility_date 2026-08-04` 调用这个工具，HTTP 200，`structuredContent.results` 当次返回 20 条；首条就是下面的 changelog。**结果条数和排序每次可能不同，不保证稳定。**

## 把片段带回更新日志和 API 支持表

别停在 MCP 返回的文本上，按下面顺序回原页：

1. **Changelog（[2026-08-04 Node.js compatibility is now enabled by default](https://developers.cloudflare.com/changelog/post/2026-08-04-nodejs-compat-default/)）**：写明兼容日期 2026-08-04 起默认启用两个标志、旧日期不受影响、之前日期的项目可显式加 `nodejs_compat` 加入，以及如何用 `no_nodejs_compat` 和 `no_nodejs_compat_v2` 彻底关闭。
2. **[Compatibility flags](https://developers.cloudflare.com/workers/configuration/compatibility-flags/)**：有更细的日期分段（2024-09-23 前的 v2 写法、2024-09-23 到 2026-08-03 的 v1 写法）和 `no_nodejs_compat_v2` 的说明。
3. **[Compatibility dates](https://developers.cloudflare.com/workers/configuration/compatibility-dates/)**：新日期在下一次 `npx wrangler deploy` 生效；旧日期长期支持；是否升级要自己回归测试。
4. **[Node.js compatibility](https://developers.cloudflare.com/workers/runtime-apis/nodejs/)**：API 支持表（🟢 支持、🟡 部分支持）与只会 import、调用会抛错的占位模块；页面“Last updated Aug 12, 2026”。

## 410、无工具与结果过时怎么区分

| 现象 | 说明 | 怎么办 |
| --- | --- | --- |
| 请求 `https://docs.mcp.cloudflare.com/sse` 返回 `410 Gone` | 旧的 SSE 地址已退役；响应正文直接写了改为 `/mcp` | 把客户端 URL 改为 `https://docs.mcp.cloudflare.com/mcp` |
| `codex mcp list` 的 Auth 列是 `Unsupported` | 这是公开文档服务器，没有 OAuth 配置 | 正常，不需要登录 |
| `codex mcp get` 正常，但会话里看不到工具 | 尚未在已登录的新会话里刷新，或白名单名字写错 | 再跑 `mcp get --json` 核对 `enabled_tools` 的拼写，新开一个会话 |
| 只能看到搜索工具，看不到 Pages 迁移指南 | 白名单只写了 `search_cloudflare_documentation` | 需要时把 `migrate_pages_to_workers_guide` 加进同一个列表 |
| 工具给的结论和官方原页不一致 | 返回的是相似度最高的文档片段，可能过时、重复或残缺 | 点回 `developers.cloudflare.com` 原链接，以原页日期和正文为准 |
| 仓库 `pushed_at` 很新，以为工具刚大改 | `pushed_at` 是仓库活动时间，不等于主干代码更新时间 | 看具体 commit。本文核对时 `main` 最后提交是 2026-10-22 的 `a21972e`（Version Packages #532） |
| 返回空结果或超时 | 公开匿名服务有限流，也没有承诺 SLA | 稍后重试，或直接查官网文档；不要把它当生产关键依赖 |

## 变更前的验证清单

- [ ] 确认接入的是 **Documentation server**（`docs.mcp.cloudflare.com`），不是账户管理用的 API MCP 服务器。
- [ ] 用 `enabled_tools` 只开放需要的工具；不用的工具不要写。
- [ ] 用公开问题跑一次检索，把返回的链接逐个打开，对照 changelog、flags 和 API 支持表。
- [ ] 在独立环境准备两份配置（`2026-08-03` 显式加 `nodejs_compat`；`2026-08-04` 省略），用同一组请求和测试对比行为。
- [ ] 检查项目实际用到的 Node.js API 是不是 🟢 或 🟡，有没有只靠占位模块的依赖。
- [ ] 记住改 `compatibility_date` 会同时打开该日期前的其他标志，做回归。
- [ ] 查询词里不要放内部代码、账号、域名、令牌。

## 实测边界与待补

**已实测（2026-12-25）**：

- 匿名直连 `GET /sse` → HTTP 410，正文写明 “The /sse URL is no longer served. Update your MCP client configuration to https://docs.mcp.cloudflare.com/mcp.”
- 匿名对 `/mcp` 发送 `initialize`（`MCP-Protocol-Version: 2025-06-18`）→ 200，`serverInfo` 为 `docs-ai-search` `0.5.0`，`protocolVersion` 为 `2025-06-18`。
- `tools/list` → 两个工具：`search_cloudflare_documentation`、`migrate_pages_to_workers_guide`，都带 `readOnlyHint: true`。
- `tools/call` 调用搜索工具 → HTTP 200，`structuredContent.results` 当次 20 条，首条是 2026-08-04 的 changelog。
- 本机 `codex-cli 0.179.0`、临时 `CODEX_HOME`、未登录：`mcp add` 成功；`mcp get --json` 显示 `streamable_http` 和手动加入的 `enabled_tools`；`mcp list` 显示 `enabled`、Auth 为 `Unsupported`。

**没有实测**：

- 在已登录的 Codex 会话里看到工具、由模型实际调用并引用链接（端到端）。
- 用 Wrangler 运行两份配置、部署或验证运行时差异。
- 截图：本文没有图片。若要补图，建议用真实的工具调用结果与官方原页日期做对照，不要用模拟界面。

## 接下来读什么

- [Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)：服务器登记、工具加载与 `enabled_tools` 白名单的分工。
- [Codex MCP 排障](./03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md)：连不上、没有工具与 OAuth 登录失败的分支。
- [Codex 在 Cloudflare Durable Objects 上运行](../12-官方工具与集成/26-Codex在Cloudflare-Durable-Objects上运行-ContainerHarness与会话持久化.md)：同样是 Cloudflare 主题，但那一篇说的是把 Codex 放进 Durable Objects 的部署方式，与此处查文档不是一回事。

## 参考资料

- Cloudflare 文档：[Cloudflare MCP servers](https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/)
- Cloudflare 文档：[Node.js compatibility is now enabled by default](https://developers.cloudflare.com/changelog/post/2026-08-04-nodejs-compat-default/)
- Cloudflare 文档：[Compatibility flags](https://developers.cloudflare.com/workers/configuration/compatibility-flags/)、[Compatibility dates](https://developers.cloudflare.com/workers/configuration/compatibility-dates/)、[Node.js compatibility](https://developers.cloudflare.com/workers/runtime-apis/nodejs/)
- GitHub：[cloudflare/mcp-server-cloudflare](https://github.com/cloudflare/mcp-server-cloudflare)（Apache-2.0）与 [`apps/docs-ai-search/README.md`](https://github.com/cloudflare/mcp-server-cloudflare/blob/a21972e219289337731a066befb5c66886b9ce7b/apps/docs-ai-search/README.md)
- OpenAI 文档：[Model Context Protocol](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)
- OpenAI Codex 源码：[`rust-v0.179.0` 的 `mcp_cmd.rs`](https://github.com/openai/codex/blob/rust-v0.179.0/codex-rs/cli/src/mcp_cmd.rs#L467-L503)：`mcp add` 在本地登录启用时，根据 OAuth 探测结果启动登录或跳过。

想继续系统学习 Codex，可以访问 [CodexGuide 教程网站](https://codexguide.io)。
