---
id: codex-supabase-mcp-read-only
title: "Codex 接入 Supabase MCP：限定开发项目并核对只读工具白名单"
seo_title: "Codex 接入 Supabase MCP：项目范围与只读工具白名单"
description: "Supabase MCP 是第三方服务，支持按 project_ref 限定项目，并可用 read_only=true 排除变更工具。本文提供开发项目只读核对清单，并区分 MCP 配置和官方插件的读写能力。"
lede: "不要把“连接上 MCP”当成权限已收紧；先限定开发项目，再核对服务端和 Codex 两侧的工具范围。"
url: /guides/codex-supabase-mcp-read-only
status: published
section: guides
category: I-mcp-external-tools
topic: MCP 与外部工具
content_type: 指南
source_tag: 社区项目
entry_tags: [MCP, Supabase, 权限]
difficulty: 进阶
order: 50
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-22
date_modified: 2026-12-22
verified_on: 2026-12-22
official_ref: https://supabase.com/docs/guides/ai-tools/mcp
keywords: [Codex Supabase MCP, project_ref, read_only, enabled_tools, list_tables, list_migrations]
related: [codex-plugin-directory-source-permissions-check, mcp-getting-started, codex-dbhub-mcp-database]
howto: true
---

# Codex 接入 Supabase MCP：限定开发项目并核对只读工具白名单

Supabase MCP 由 Supabase 维护，不是 OpenAI 自建的 MCP server。连接前先决定要开放哪个项目、需要哪些工具，以及是否允许写入。Supabase 官方指南把“保护生产数据”列在安全建议第一条：只有任务确实需要生产证据时才连接生产项目，并同时使用项目范围、只读模式、受限功能组和尽量窄的查询。

## 先分清 MCP server 和插件目录条目

Supabase 的 MCP 文档与 `supabase/mcp` 仓库描述了 MCP 服务端；OpenAI 插件目录中的 Supabase 插件则是另一个交付物。当前插件 manifest 标注 `Read` 和 `Write` capabilities，描述包括执行 SQL、修改 schema 等操作。目录收录或作者名称都不能替代权限审查。

本文的只读配置讨论的是 Supabase MCP server URL 与 Codex 工具筛选，不代表安装插件后自动只读。

## 把连接范围限制到开发项目

Supabase 文档示例通过 `project_ref` 指定项目。优先选择专门的开发项目，不要在首次接入时指向生产项目，也不要把真实凭据提交到仓库。

示例 URL 的结构如下，尖括号内容需要换成你自己核对过的开发项目引用：

```text
https://mcp.supabase.com/mcp?project_ref=<development-project-ref>&read_only=true&features=database,docs
```

不要把项目引用、access token 或其他秘密贴进公开 Issue。若需要 OAuth 或本机密钥，按 Supabase 与 Codex 当前文档采用各自的安全认证方式。

## `read_only` 要显式写，不能假定默认

托管连接使用的是 URL 参数 `read_only=true`，文档对它的说明是“以只读 Postgres 用户执行数据库 SQL 查询”。截至 2026-12-22 打开的托管文档参数表没有写出该参数的默认布尔值，所以本文要求显式传入，而不是依赖默认值。

`supabase/mcp` 仓库 README 里另有一个 `readOnly` 选项，默认 `false`，设为 `true` 时排除会改动数据的工具。那说的是 SDK 里配置服务端的选项（配合服务端已设置的 `read_only=true` 使用），不是托管 URL 参数本身的默认值。两者名字相近，含义和使用位置不同，不要把 README 的 `false` 直接当成托管连接的默认状态。

`read_only` 只说明服务端过滤变更工具的配置意图。它不能替代项目级数据隔离、数据库凭据最小权限、审批和备份，也不能证明任一具体工具在你的部署中已被正确隐藏。

## 再用 Codex 工具白名单收窄能力

可在 Codex 的 MCP server 设置里用 `enabled_tools` 只保留当前任务需要的只读工具。示例形态如下，工具名必须以服务器在当前版本实际暴露的列表为准：

```toml
[mcp_servers.supabase]
url = "https://mcp.supabase.com/mcp?project_ref=<development-project-ref>&read_only=true&features=database,docs"
enabled_tools = ["list_tables", "list_migrations"]
```

不要照抄工具名后就认为配置生效。先查看当前版本中 server 暴露的工具列表，再确认 Codex 的会话工具清单确实只出现预期的表结构与迁移查询工具；若工具不存在，宁可先停下核对，不要改成更宽的通配配置。

## 迁移记录与最小核对流程

1. 确认项目标识对应开发环境，并用不会触及生产数据的账号授权。Codex 侧的 MCP 登记与 OAuth 步骤见 [Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)。
2. 记录使用的 MCP URL 参数，但把 token 等秘密从记录中剔除。
3. 设置 `read_only=true`，并仅启用任务必要工具。
4. 启动新的 Codex 会话，核对 MCP 服务器状态和实际工具列表。
5. 用 `list_tables`、`list_migrations` 等只读工具核对结构与迁移记录，不执行 SQL 写入。
6. 检查配置 diff，确认没有意外启用其他 server 或工具；完成后撤销不再需要的授权。连接失败、会话里没有工具或 OAuth 卡住时，先按 [Codex MCP 排障](./03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md) 分层核对，不要为了“先跑通”而扩大工具范围。

2026-12-22 在 `codex-cli 0.179.0` 上用空 `HOME` 与空 `CODEX_HOME` 做了一次无凭据检查：把上面的示例 URL（`project_ref` 换成占位值）和 `enabled_tools = ["list_tables", "list_migrations"]` 写入临时 `config.toml`，`codex mcp list` 能读出这个 server 并显示 `Not logged in`，没有启动服务或发起授权；清空配置后同一条命令输出 “No MCP servers configured yet.”。这次只验证了配置格式、登记和撤销，没有验证真实服务器暴露哪些工具，也没有验证白名单在连接后的实际筛选结果。

本文只对照公开文档、Supabase MCP 仓库 README、插件 manifest 和上面的本地登记检查；没有连接真实 Supabase 项目、取得凭据、运行查询或执行迁移。以上示例是核对清单，不是已经验证成功的部署记录。

## 参考资料

- [Supabase MCP 官方指南](https://supabase.com/docs/guides/ai-tools/mcp)（Supabase 官方文档）
- [Supabase MCP server 仓库](https://github.com/supabase/mcp)（第三方于 OpenAI，Supabase 维护）
- [OpenAI 插件目录中的 Supabase manifest](https://github.com/openai/plugins/blob/main/plugins/supabase/.codex-plugin/plugin.json)（capabilities 标注 Read、Write）
- [Codex MCP 入门：配置与工具白名单](./01-Codex-MCP入门-config与mcp-login.md)
- [Codex MCP 排障：连不上、没有工具与 OAuth 登录失败](./03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md)
- [Codex 接入 DBHub：用一个只读 MCP 网关查询多种数据库](./43-Codex接入DBHub-MCP-只读探索多种数据库并配置安全护栏.md)
