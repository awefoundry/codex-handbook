---
id: codex-supabase-mcp-read-only
title: "Codex 接入 Supabase MCP：限定开发项目并核对只读工具白名单"
seo_title: "Codex 接入 Supabase MCP：项目范围与只读工具白名单"
description: "Supabase MCP 由 Supabase 维护，可用 project_ref 把 server 限定到一个项目，并用 read_only=true 让数据库 SQL 以只读 Postgres 用户执行。本文给出开发项目核对清单，并分清托管参数、SDK schema 过滤和 Codex 工具白名单三层。"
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
tested_cli_version: 0.179.0
official_ref: https://supabase.com/docs/guides/ai-tools/mcp
keywords: [Codex Supabase MCP, project_ref, read_only, enabled_tools, list_tables, list_migrations]
related: [codex-plugin-directory-source-permissions-check, mcp-getting-started, mcp-troubleshooting]
howto: true
---

# Codex 接入 Supabase MCP：限定开发项目并核对只读工具白名单

Supabase MCP 由 Supabase 维护，不是 OpenAI 自建的 MCP server。连接前先决定要开放哪个项目、需要哪些工具，以及是否允许写入。Supabase 官方指南把“保护生产数据”列在安全建议第一条：只有任务确实需要生产证据时才连接生产项目，并同时使用项目范围、只读模式、受限功能组和尽量窄的查询。

## 先分清 MCP server 和插件目录条目

Supabase 的 MCP 文档与 `supabase/mcp` 仓库描述了 MCP 服务端；OpenAI 插件目录中的 Supabase 插件则是另一个交付物。当前插件 manifest 由 Supabase 署名，版本 1.0.0、license 标注 MIT，`capabilities` 同时写着 `Read` 和 `Write`，描述包括执行 SQL、修改 schema 等操作。它只能说明这个插件的声明能力，不能当作任何只读保证；目录收录或作者名称都不能替代权限审查。

本文的只读配置讨论的是 Supabase MCP server URL 与 Codex 工具筛选，不代表安装插件后自动只读。

## 把连接范围限制到开发项目

Supabase 文档示例通过 `project_ref` 指定项目。优先选择专门的开发项目，不要在首次接入时指向生产项目，也不要把真实凭据提交到仓库。

示例 URL 的结构如下，尖括号内容需要换成你自己核对过的开发项目引用：

```text
https://mcp.supabase.com/mcp?project_ref=<development-project-ref>&read_only=true&features=database,docs
```

不要把项目引用、access token 或其他秘密贴进公开 Issue。若需要 OAuth 或本机密钥，按 Supabase 与 Codex 当前文档采用各自的安全认证方式。

## 三层“只读”：托管参数、SDK schema 与客户端白名单

同样叫“只读”，在不同位置指的不是同一件事。混着看，很容易把“我传了 read_only”当成“服务端已经替我拒绝所有写入”。

### 第一层：托管 URL 的 `read_only=true`

Supabase 托管 MCP 的参数表把 `read_only=true` 定义为“以只读 Postgres 用户执行数据库 SQL 查询”。这是服务端行为：数据库侧的 SQL 权限就受限，不是只把工具从列表里藏起来。参数表没有写出这个参数的默认布尔值，所以本文要求显式传入，而不是依赖默认。

同一张参数表还写了另外两个参数：

- `project_ref=<id>`：把 server 限定到一个项目，并禁用账号级工具。文档同时说明，完全不选项目时所有项目都可访问。所以它收窄的是“这条连接能碰哪些项目”，并不改变凭据本身的权限范围。
- `features=<groups>`：只启用指定的工具组（逗号分隔），例如 `database,docs`。

参数可以组合，示例见上一节的结构。

### 第二层：AI SDK 的 `createToolSchemas({ readOnly: true })`

`supabase/mcp` 仓库 README 里另有一个 `readOnly` 选项，默认 `false`。它是 Vercel AI SDK 的 MCP client 用的：`createToolSchemas()` 为一组静态工具生成输入、输出 schema，`readOnly: true` 时把会改动数据的工具从这份 schema 集合里过滤掉。README 的原话是“连接使用 `read_only=true` 配置的服务器时”配套设置它。

所以这一层是客户端侧的 schema 过滤，不给服务端授权，也不改变服务端实际返回的工具清单。同理，`projectScoped: true` 只把 `project_id` 从 input schema 里去掉并排除账号级工具。把 README 里那个 `false` 当成托管连接的默认状态是误读：两个名字相近，位置和含义都不同。

### 第三层：服务端自己的过滤

`supabase/mcp` 的 server 代码在只读模式下会再过滤一次：对 `writeToolSet` 命中的工具标记为不列出。这层有个细节值得记：`writeToolSet` 收录的是“标了不可写、且没有 `readOnlyBehavior: 'adapt'`”的工具，而 `execute_sql` 属于 `adapt`，会被调整而不是一定消失。因此只读模式不等于“原可写的工具全部从清单里消失”，仍然要以实际工具清单为准。

三层都不能替代项目级数据隔离、数据库凭据最小权限、审批和备份，也不能证明任一具体工具在你的部署里已被正确隐藏。核对顺序是：先定项目与凭据范围，再用显式参数，最后在客户端核实真实工具清单。

## 再用 Codex 工具白名单收窄能力

可在 Codex 的 MCP server 设置里用 `enabled_tools` 只保留当前任务需要的只读工具。Codex 的 MCP 文档把 `enabled_tools` 写成工具 allow list、`disabled_tools` 写成 deny list，并注明后者在前者之后生效；这两层都只在 Codex 这一侧生效，不能替代 Supabase 服务端的 `read_only`。示例形态如下，工具名必须以服务器在当前版本实际暴露的列表为准：

```toml
[mcp_servers.supabase]
url = "https://mcp.supabase.com/mcp?project_ref=<development-project-ref>&read_only=true&features=database,docs"
enabled_tools = ["list_tables", "list_migrations"]
```

不要照抄工具名后就认为配置生效。先查看当前版本中 server 暴露的工具列表，再确认 Codex 的会话工具清单确实只出现预期的表结构与迁移查询工具；若工具不存在，宁可先停下核对，不要改成更宽的通配配置。

## 迁移记录与最小核对流程

### 授权之前

1. 确认项目标识对应开发环境，而不是生产项目。第一次接入不要在 URL 里留空 `project_ref`，文档写明不选项目时所有项目都可访问。
2. 定好 `features=` 的组，并把 `read_only=true` 写进 URL，不依赖默认值。
3. 在 Codex 侧只启用任务必要的工具，例如 `enabled_tools = ["list_tables", "list_migrations"]`。
4. 审批保留交互确认，不要在还没看清工具清单时就改成自动批准。MCP 文档列出的 `default_tools_approval_mode` 里，`writes` 只对没标只读的工具提问；需要更严时用 `prompt`。
5. 记录 URL 参数，但把 token 等秘密从记录里剔除。
6. Codex 侧的 MCP 登记与登录步骤见 [Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)。

### 授权之后

1. 登录完成先核对授权到的组织是不是你预期的那个。
2. 打开 `/mcp`，确认当前会话只有这一个 server，且工具清单只有预期工具。
3. 按当前源码，`list_tables` 和 `list_migrations` 的定义都标了 `readOnlyHint: true`；清单里若出现别的写工具，先停下核对配置，不要先点。
4. 用这两个工具核对表结构与迁移记录，不执行 SQL 写入。
5. 检查配置 diff，确认没有意外启用其他 server 或工具；完成后撤销不再需要的授权。连接失败、会话里没有工具或 OAuth 卡住时，先按 [Codex MCP 排障](./03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md) 分层核对，不要为了“先跑通”而扩大工具范围。

2026-12-22 在 `codex-cli 0.179.0` 上用空 `HOME` 与空 `CODEX_HOME` 做了一次无凭据检查：把上面的示例 URL（`project_ref` 换成占位值）和 `enabled_tools = ["list_tables", "list_migrations"]` 写入临时 `config.toml`，`codex mcp list` 能读出这个 server 并显示 `Not logged in`，没有启动服务或发起授权；清空配置后同一条命令输出 “No MCP servers configured yet.”。这一步只覆盖 CLI 自身的配置解析、登记和撤销，用不到 Supabase 服务端的 `read_only`、SDK 的 `readOnly` 或连接后的工具清单；真实服务器暴露哪些工具、白名单在连接后如何筛选，本文都没有验证。

本文只对照公开文档、Supabase MCP 仓库 README、插件 manifest 和上面的本地登记检查；没有连接真实 Supabase 项目、取得凭据、运行查询或执行迁移。以上示例是核对清单，不是已经验证成功的部署记录。

## 参考资料

- [Supabase MCP 官方指南](https://supabase.com/docs/guides/ai-tools/mcp)（Supabase 官方文档）
- [Supabase MCP server 仓库](https://github.com/supabase/mcp)（第三方于 OpenAI，Supabase 维护）
- [OpenAI 插件目录中的 Supabase manifest](https://github.com/openai/plugins/blob/main/plugins/supabase/.codex-plugin/plugin.json)（Supabase 署名，MIT 1.0.0，capabilities 标注 Read、Write）
- [Codex MCP：配置字段与工具白名单](https://learn.chatgpt.com/docs/extend/mcp)（`enabled_tools` 为 allow list，`disabled_tools` 在其后生效）
- [Codex MCP 入门：配置与工具白名单](./01-Codex-MCP入门-config与mcp-login.md)
- [Codex MCP 排障：连不上、没有工具与 OAuth 登录失败](./03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md)
