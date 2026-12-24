---
id: codex-aws-knowledge-mcp
title: "Codex 接入 AWS Knowledge MCP：远程官方文档、区域可用性与无密钥只读核验"
seo_title: "Codex 接入 AWS Knowledge MCP：远程官方文档与区域可用性核验"
description: "AWS Knowledge MCP 是 AWS 托管的远程 Streamable HTTP 服务器，不需要 AWS 账号或密钥。本文按 AWS 官方页面与仓库核对 GA、Apache-2.0、工具清单和限流边界，给出 Codex CLI 0.180.0 的登记方法、enabled_tools 白名单和文档/区域可用性核验流程。直连 HTTP 的 tools/list、一次搜索和一次读取已核对；登录态 Codex 会话内调用未实测。"
lede: "先用工具白名单限定可调用的 AWS 只读工具，再回到 AWS 原文核对版本、链接和区域可用性。"
url: /guides/codex-aws-knowledge-mcp
status: published
section: guides
category: I-mcp-external-tools
topic: MCP 与外部工具
content_type: 教程
source_tag: 第三方工具
entry_tags: ["CLI", "MCP"]
difficulty: 进阶
order: 52
author: CodexGuide
contributors: ["CodexGuide"]
date_published: 2026-12-24
date_modified: 2026-12-24
verified_on: 2026-12-24
tested_cli_version: 0.180.0
official_ref: https://awslabs.github.io/mcp/servers/aws-knowledge-mcp-server
keywords: ["AWS Knowledge MCP Server", "knowledge-mcp.global.api.aws", "Streamable HTTP", "search_documentation", "read_documentation", "list_regions", "get_regional_availability", "retrieve_skill", "Codex MCP"]
related: [codex-plugin-directory-source-permissions-check, mcp-getting-started, mcp-troubleshooting]
howto: true
faq:
  - q: AWS Knowledge MCP 是 OpenAI 官方插件吗？
    a: 不是。它由 AWS 托管，接入文档在 awslabs/mcp 仓库；相对 OpenAI 和 Codex 来说是第三方服务。AWS 页面当前列出的 MCP registry 是 Smithery 和 Cursor，没有写 OpenAI 插件目录；不要把它说成 OpenAI 官方插件。
  - q: 不用 AWS 账号也能连吗？
    a: 能。AWS 页面写明不需要认证、也不需要 AWS 账号，但要能访问公网，而且服务端有限流。Access key、secret 和 token 都不要发给它。
  - q: 在 Codex 里 enabled_tools 应该写哪些名字？
    a: 写服务端 tools/list 实际返回的名字。2026-12-24 直连得到的五个名字都带 aws___ 前缀：aws___search_documentation、aws___read_documentation、aws___list_regions、aws___get_regional_availability、aws___retrieve_skill。AWS 文档把工具简写成不带前缀的 search_documentation 等，写白名单时不要照简写抄。
  - q: 它能查我账号里的 AWS 资源吗？
    a: 不能这样用。它是文档和区域可用性知识服务，不是 AWS API 操作入口；本页的白名单也没有任何写操作。只传公开查询参数，例如搜索词、文档 URL 或区域代码。
---

# Codex 接入 AWS Knowledge MCP：远程官方文档、区域可用性与无密钥只读核验

> 核对范围：2026-12-24 阅读 [AWS 官方 MCP 页面](https://awslabs.github.io/mcp/servers/aws-knowledge-mcp-server)、[awslabs/mcp 仓库](https://github.com/awslabs/mcp/tree/main/src/aws-knowledge-mcp-server)与 OpenAI 的 [MCP 文档](https://learn.chatgpt.com/docs/extend/mcp)、[Plugins 文档](https://learn.chatgpt.com/docs/plugins)。同日在本地直连 `https://knowledge-mcp.global.api.aws` 做了 `initialize`、`tools/list`、一次 `search_documentation` 和一次 `read_documentation`；又在 macOS 上用官方 `codex-cli 0.180.0`、临时 `CODEX_HOME` 执行了 `codex mcp add`、`mcp list`、`mcp get`。**没有在已登录的 Codex 会话里打开 TUI `/mcp` 或调用工具**；下文会分开写哪些是直连核对、哪些是 Codex 登记核对、哪些仍需你自己在会话里验收。

## 适合谁与边界

这篇写给要用 Codex 查 AWS 文档、API 参考、CloudFormation/CDK 示例或 AWS 区域可用性，并且希望只用公开只读数据的人。

- 它是 **AWS 托管的远程 MCP 服务器**，不是 OpenAI 官方插件，也不是 AWS API 的执行入口。
- 只查公开文档和区域可用性；**不要**把账号 ID、私有架构图、客户数据、访问密钥或业务日志发给它。
- 服务端**不需要认证**，但**有限流**；无认证不等于无限制。
- 需要能访问公网；Codex 客户端要支持远程 Streamable HTTP。

## AWS Knowledge MCP 是什么

AWS 页面把它描述为 “A fully managed remote MCP server”，状态是 **general availability（GA）**，走 **Streamable HTTP**，地址是：

```text
https://knowledge-mcp.global.api.aws
```

它索引的内容包括最新 AWS 文档、API references、What's New 帖子、Getting Started、博客、架构参考、Well-Architected、排障文档，以及 Amplify、CDK、CloudFormation、Strands Agents SDK 和 AWS agent skills。页面列出的五个能力是：

| AWS 文档里的工具名 | 做什么 |
| --- | --- |
| `search_documentation` | 跨 AWS 文档、agent skills 和 Strands Agents SDK 文档搜索，可按 topic 过滤 |
| `read_documentation` | 抓取 AWS 文档页面并转成 Markdown |
| `list_regions` | 列出全部 AWS region 的标识与名称 |
| `get_regional_availability` | 查 Services、Features、SDK service APIs、CloudFormation resources 的区域可用性 |
| `retrieve_skill` | 取出一项 AWS agent skill（工作流、决策框架、参考材料） |

## 先核仓库、许可证、GA 与权限

| 项目 | 2026-12-24 核对结果 |
| --- | --- |
| 托管方与接入说明 | AWS 托管；[awslabs/mcp](https://github.com/awslabs/mcp) 的 `src/aws-knowledge-mcp-server` 目录只有 README，未提供服务端实现 |
| 许可证 | **Apache-2.0** 是仓库许可证，不代表远程服务端实现已开源 |
| 仓库状态 | 未归档；复核时 `pushed_at` 为 2026-12-24T01:55:17Z；本服务器 README 最近一次提交是 2026-09-12（加 fx 客户端配置） |
| 状态 | AWS 页面和仓库 README 都写 **general availability** |
| 认证 | 不需要认证，不需要 AWS 账号；受 AWS Site Terms 约束，有限流 |
| 数据用途 | AWS 页面写：telemetry 不用于训练或改进机器学习模型 |
| 客户端支持 | 只支持 Streamable HTTP，客户端不支持时需要代理（页面给了 `fastmcp` 示例） |

AWS 页面给出的 registry 是 **Smithery** 和 **Cursor**（另有一键安装的 Kiro、Cursor、VS Code），并说还在接入更多 registry。它**没有**把 AWS Knowledge MCP 列为 OpenAI Codex 插件。OpenAI 的 [Plugins 文档](https://learn.chatgpt.com/docs/plugins)把插件描述为可捆绑 skills 和 MCP servers 的统一目录；要判断某个东西是不是 OpenAI 官方插件，还要核对目录中的发布者与来源，不能因为“能配进 Codex”就改称官方插件。

## Codex CLI 远程 HTTP 配置

OpenAI 的 MCP 文档给出 `codex mcp add <name> --url <url>` 的远程写法；0.180.0 CLI 源码里 `mcp add` 的用法是 `codex mcp add [OPTIONS] <NAME> (--url <URL> | -- <COMMAND>...)`。下面三条命令已在临时 `CODEX_HOME` 里实测。要隔离测试，可先在新终端运行 `export CODEX_HOME="$(mktemp -d)"`，配置写入 `$CODEX_HOME/config.toml`。否则默认会修改用户配置；临时目录也不会自动沿用原目录的登录状态。

```bash
codex mcp add aws-knowledge --url https://knowledge-mcp.global.api.aws
codex mcp list
codex mcp get aws-knowledge
```

`mcp add` 输出 `Added global MCP server 'aws-knowledge'.`，并在 `config.toml` 写入：

```toml
[mcp_servers.aws-knowledge]
url = "https://knowledge-mcp.global.api.aws"
```

`mcp get` 显示 `enabled: true`、`transport: streamable_http` 和上述 URL。`mcp list` 的 `Auth` 一栏可能显示 `Unknown`，这只表示 CLI 没有给出认证结论，**不能**拿来判断连没连上，也不代表需要去配一个密钥。

接下来用下面的内容替换同名配置表，不要重复声明表头（`codex mcp add` 没有 `enabled_tools` 选项，需要手改 `config.toml`）：

```toml
[mcp_servers.aws-knowledge]
url = "https://knowledge-mcp.global.api.aws"
enabled_tools = [
  "aws___search_documentation",
  "aws___read_documentation",
  "aws___list_regions",
  "aws___get_regional_availability",
  "aws___retrieve_skill",
]
```

按 OpenAI MCP 文档，`enabled_tools` 是工具允许列表，`disabled_tools` 是拒绝列表且后应用。白名单里的名字必须和服务端 `tools/list` 实际返回的完全一致：**2026-12-24 直连拿到的五个名字都带 `aws___` 前缀**，而 AWS 网页用不带前缀的简写。若服务端以后改名，旧白名单会让工具消失，需要重新核对。

## 工具白名单与只读工作流

直连 `tools/list` 的结果（摘要）：

| 实际工具名 | 标注 | 关键参数与输出 |
| --- | --- | --- |
| `aws___search_documentation` | `readOnlyHint: true` | 必填 `search_phrase`；`limit` 默认 4；`topics` 最多 3 个（如 `reference_documentation`、`troubleshooting`、`agent_skills`、`strands_docs`）。返回 `rank_order`、`url`、`title`、`context`（原文片段） |
| `aws___read_documentation` | `readOnlyHint: true` | `requests: [{url, max_length?, start_index?}]`；工具说明建议批量读 2–5 页，本次单页请求也成功。返回 Markdown 与分页字段 |
| `aws___list_regions` | `readOnlyHint: true` | 无参数，返回 region 列表 |
| `aws___get_regional_availability` | `readOnlyHint: true` | 必填 `resource_type`（`product` / `api` / `cfn`），`regions` 最多 10 个；多 region 需要 `filters`，仅单 region 且无 `filters` 时支持 `next_token` |
| `aws___retrieve_skill` | `readOnlyHint: true` | 必填 `skill_name`（先搜索拿到的原样 ID），可选 `file` |

这五个工具的 `annotations` 都是 `readOnlyHint: true`、`openWorldHint: false`、`destructiveHint: false`。这些是服务端声明的提示，不是权限保证。`enabled_tools` 只按名称筛选这个服务器的工具，不限制其他服务器或本地命令，也不会阻止查询参数发往 AWS。

可以给 Codex 这样的任务：

> 只用 aws-knowledge 的这五个只读工具查 AWS 文档；不要改任何配置或资源。先用 `aws___search_documentation` 查 S3 存储桶如何启用版本控制，片段不足时再用 `aws___read_documentation` 读原页；每条结论附上 AWS 官方 URL，并说明没有查到就直说。

**直连核对记录**：2026-12-24 用普通 HTTPS 客户端对 `https://knowledge-mcp.global.api.aws` POST `initialize`，返回 `serverInfo.name: AWSKnowledgeMCP`、`version: 1.0.0`、协议版本 `2025-03-26`；`tools/list` 返回上面五个带前缀的工具；`search_phrase: "S3 bucket versioning enable"`、`limit: 2` 返回两条带 `url` 和逐字 `context` 的结果；用 `requests: [{"url":"https://docs.aws.amazon.com/code-library/latest/ug/cli_2_s3_code_examples.html"}]` 调 `aws___read_documentation` 返回 `SUCCESS` 的 Markdown。这只证明端点、工具清单和两个只读工具可用，**不等于 Codex 会话里已经成功调用**。

## 区域可用性和文档链接核验

**查区域**：先 `aws___list_regions` 拿准确的 region 代码，再 `aws___get_regional_availability`。它的工具说明写明 `filters` 必须精确匹配 AWS catalog 名称（猜名、简写、复数会被拒绝）；返回状态是 `isAvailableIn`、`isNotAvailableIn`、`isPlannedIn` 或 `Not Found`，结果按 `products`、`service_apis`、`cfn_resources` 分组。区域可用性要回到 AWS 官方区域列表页或对应服务文档确认，不要把工具结果当部署承诺。

**查文档并回链**：

1. 让 Codex 用 `aws___search_documentation` 搜，一次只选一个 topic；它的返回片段是原文块，不要凭空改写。
2. 片段不够时才用 `aws___read_documentation` 读完整页；它只允许 AWS 文档和少数官方仓库前缀（如 `docs.aws.amazon.com`、`aws.amazon.com` 非 marketplace、`repost.aws/knowledge-center`、`docs.amplify.aws`、Strands 文档和部分 CDK/CloudFormation 仓库）。返回可能有 `truncated`、`redirected_url`，要看分页字段。
3. 打开结果里的 `url` 核对原文标题、版本、日期与前置条件，再回答问题；不要只引用搜索片段就下结论。
4. 查 AWS agent skill 时，先 `search_documentation` 用 `agent_skills` topic 搜出结果，再把结果里的 `skill_name` 原样传给 `aws___retrieve_skill`；不要自己编 ID。Strands Agents SDK 文档用 `strands_docs` topic。

## 失败/限流/服务端变化

| 现象 | 先查什么 |
| --- | --- |
| `codex mcp list` 没条目 | 你是否用了另一个 `CODEX_HOME` 或项目配置；`codex mcp get aws-knowledge` 是否能看到 |
| 有条目但 TUI `/mcp` 没工具 | 确认当前会话使用同一配置、地址正确；按 [MCP 排障](./03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md)区分连接失败、工具过滤和认证；这个服务不需要你补 token |
| 工具被拦在 `enabled_tools` 外 | 比对实际 `tools/list` 的带前缀名字；`disabled_tools` 优先级更高 |
| 返回 `throttled` 之类限流 | 降频、缩小请求、稍后重试；无认证不代表无限额 |
| `invalid_url` / `not_found` | 用搜索返回的原始 URL，不要猜 slug；该 URL 可能不在允许前缀内 |
| 需要确认端点自身是否可达 | AWS 页面给了 MCP Inspector 的启动命令 `npx @modelcontextprotocol/inspector https://knowledge-mcp.global.api.aws`（会带会话 token，按页面提示操作）；这只是排查工具，不是 Codex 配置 |
| 服务端变更 | AWS 页面说还在接入更多 registry，工具描述和名字也可能调整；以你 `tools/list` 的实际结果为准 |

## 验收清单

- [ ] 仓库、许可证、GA 状态和“不需要 AWS 账号/认证但有限流”都核对过（本文 2026-12-24 核对）。
- [ ] 仓库是 `awslabs/mcp`，服务由 AWS 托管，不是 OpenAI 官方插件；来源和权限边界说清楚。
- [ ] 在临时 `CODEX_HOME` 用 `codex mcp add aws-knowledge --url https://knowledge-mcp.global.api.aws` 能写入配置，`codex mcp get` 看到 `transport: streamable_http`（本文核对）。
- [ ] `enabled_tools` 用带 `aws___` 前缀的五个真实工具名；TUI `/mcp` 能看到五个工具（**登录态会话待你实测**）。
- [ ] 一次 `aws___search_documentation` 返回带 `url` 的原文片段，并在浏览器打开该 URL 对上内容（直连已核对；Codex 会话内待实测）。
- [ ] 区域可用性查询带上精确的 `resource_type` 与 catalog 名称，并回到 AWS 官方页复核（工具清单已核对；两次区域查询待实测）。
- [ ] 不把账号凭据、私有架构、客户数据放进提示；不需要为这个端点配置 Bearer Token 或 OAuth。

## 参考资料

- AWS 官方页面：[AWS Knowledge MCP Server](https://awslabs.github.io/mcp/servers/aws-knowledge-mcp-server)
- AWS 仓库：[awslabs/mcp / src/aws-knowledge-mcp-server](https://github.com/awslabs/mcp/tree/main/src/aws-knowledge-mcp-server) · [README](https://github.com/awslabs/mcp/blob/main/src/aws-knowledge-mcp-server/README.md)
- OpenAI 文档：[Extend Codex with MCP](https://learn.chatgpt.com/docs/extend/mcp) · [Plugins](https://learn.chatgpt.com/docs/plugins)
- Codex 源码（0.180.0）：[mcp_cmd.rs](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/cli/src/mcp_cmd.rs)
- 同库：[Codex 插件目录第三方来源权限与安装核查](./49-Codex插件目录第三方来源权限与安装核查.md)、[Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)、[Codex MCP 排障](./03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md)
