---
id: codex-dbhub-mcp-database
title: "Codex 接入 DBHub：用一个只读 MCP 网关查询多种数据库，并把权限和查询范围锁住"
seo_title: "Codex 接入 DBHub MCP：只读查询 SQLite、PostgreSQL 等数据库"
description: "DBHub 是 Bytebase 维护的第三方 MCP server，可以用一个轻量网关连接 SQLite、PostgreSQL、MySQL 等数据库。本文用本地 SQLite 验证只读和行数限制，并说明其他数据库的超时与权限配置。"
lede: "先用本地 SQLite 样例验证表、只读和行数限制。接入服务器型数据库时，用最小权限账号控制数据访问。"
url: /guides/codex-dbhub-mcp-database
status: draft
section: guides
category: I-mcp-external-tools
topic: MCP 与外部工具
content_type: 教程
source_tag: 第三方项目
entry_tags: [CLI, MCP, 数据库]
difficulty: 进阶
order: 43
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-15
date_modified: 2026-12-15
verified_on: 2026-12-15
official_ref: https://github.com/bytebase/dbhub/blob/v2.2.0/README.md
keywords: [DBHub, MCP 数据库, PostgreSQL, SQLite, read-only, query timeout]
related: [mcp-getting-started, mcp-servers-recommended]
howto: true
faq:
  - q: DBHub 是 OpenAI 官方项目吗？
    a: 不是。DBHub 是 Bytebase 维护的第三方开源 MCP server；本文不把它写成 OpenAI 或 Codex 官方集成。
  - q: DBHub 的只读模式能代替数据库权限吗？
    a: 不能。项目文档明确提醒只读模式是 guardrail，不是 permission boundary。仍应使用最小权限数据库账号、脱敏数据和独立测试库。
  - q: 能不能一开始就连生产库？
    a: 不建议。先用本地或测试数据库验证 schema、查询范围和超时行为，再按组织审批接入生产只读副本。
---

# Codex 接入 DBHub：用一个只读 MCP 网关查询多种数据库，并把权限和查询范围锁住

> DBHub 是 Bytebase 维护的第三方开源 MCP server。2026-12-15 在 macOS、Node.js 24.21.0 上，用 DBHub 2.2.0 和本地样例 SQLite 通过独立 MCP stdio 客户端验证了工具发现、查询、截断和写入拒绝。Codex 注册命令按官方 MCP 文档编写，会话内调用待验证。

## 这篇文章适合谁

这篇文章写给需要让 Codex 查询数据库 schema、验证 SQL 或排查数据问题，但不希望为每种数据库分别维护一套 MCP 工具的人。

## 先用本地样例验证只读，再考虑多数据库与生产诊断

DBHub 用一个 MCP server 连接多种数据库，默认只提供少量工具，减少模型上下文负担。它可以作为本地开发和只读诊断的入口，但不能替代数据库账号、网络隔离、审计和人工审批。

## DBHub 解决什么问题

项目 README 把 DBHub 描述成轻量、token-efficient 的 MCP server。客户端可以是 Codex、Claude Desktop、Claude Code、Cursor、VS Code 或 Copilot CLI；数据库端支持 PostgreSQL、MySQL、MariaDB、SQL Server、Oracle、ClickHouse 和 SQLite。

适合的任务包括：先找表和列、检查索引、验证查询计划、对测试数据做受限查询。不要让模型直接获得生产写权限，也不要把真实客户数据复制到示例项目。

## 支持的数据库、默认工具与 v2.2.0 更新

默认工具是 `execute_sql` 和 `search_objects`，`explain_sql`、`health_check` 和自定义工具可以按配置选择启用。项目还提供行数限制、查询超时、只读模式、SSH 隧道和 TLS 等护栏。

v2.2.0 于 2026-12-10 发布，Release 列出的变化包括 SQLite DDL 的 `rowCount: 0`、Oracle Thick mode 的可选开关，以及 CLI `--version`。这些是项目 Release 的更新，不代表 Codex 自身版本更新。

## 准备一个脱敏的本地 SQLite 数据库

准备 Node.js 22.5 或更高版本、npm、`sqlite3` 和 Codex CLI。用任意目录启动终端，在同一终端执行下面的命令。样例文件和 npm 包都放在临时目录。

```bash
dbhub_dir="$(mktemp -d)"
sqlite3 "$dbhub_dir/orders.sqlite" <<'SQL'
CREATE TABLE orders (id INTEGER PRIMARY KEY, status TEXT, amount_cents INTEGER);
INSERT INTO orders (status, amount_cents) VALUES ('paid', 1200), ('pending', 800);
SQL
npm install --prefix "$dbhub_dir" --ignore-scripts --omit=optional --save-exact @bytebase/dbhub@2.2.0
"$dbhub_dir/node_modules/.bin/dbhub" --version
```

版本应显示 `2.2.0`。示例使用合成数据。连接服务器型数据库时，单独建立数据库用户，只授予读取所需对象和数据的权限。

## 在 Codex 中配置 DBHub MCP

DBHub 采用 MIT 许可证。把 `readonly = true` 和 `max_rows = 1` 写在 `execute_sql` 的工具配置中。单独用 `--dsn` 启动时，`execute_sql` 可以写入。

```bash
cat > "$dbhub_dir/dbhub.toml" <<'TOML'
[[sources]]
id = "sample"
dsn = "sqlite:///./orders.sqlite"

[[tools]]
name = "search_objects"
source = "sample"

[[tools]]
name = "execute_sql"
source = "sample"
readonly = true
max_rows = 1
TOML

codex mcp add dbhub-sqlite-demo -- "$dbhub_dir/node_modules/.bin/dbhub" \
  --transport stdio --config "$dbhub_dir/dbhub.toml"
codex mcp get dbhub-sqlite-demo
```

SQLite 相对路径以 TOML 所在目录为准。`mcp get` 用于检查注册的命令和参数。打开新的 Codex 会话后，再检查会话里的工具和调用结果。

## 查询超时、行数限制与只读不是权限边界

项目文档明确提醒：只读模式是 guardrail，不是 permission boundary。数据库用户仍必须是最小权限账号。网络层还要考虑 DBHub 到数据库的连接来源、SSH 隧道、TLS、日志和凭证轮换。

SQL 的 `LIMIT` 控制这条查询的返回量，DBHub 的 `max_rows` 为工具结果设上限。DBHub 的 `query_timeout` 适用于 PostgreSQL 等文档列明的数据库，SQLite 不支持此项。Codex 的 `tool_timeout_sec` 控制客户端等待一次工具调用的时间。两端超时的作用见 [DBHub 2.2.0 配置](https://github.com/bytebase/dbhub/blob/v2.2.0/docs/config/toml.mdx#query_timeout) 和 [Codex MCP 配置](https://learn.chatgpt.com/docs/extend/mcp)。

## 如何验证和清理连接

1. 用 `search_objects` 搜索表 `orders`，应看到 `main.orders`。
2. 用 `execute_sql` 运行 `SELECT id, status FROM orders ORDER BY id LIMIT 1`，应返回 `id=1, status=paid`。去掉 `LIMIT 1` 再跑一遍，应只返回一行并标记 `truncated: true`。
3. 只在这份临时样例库中，用 `execute_sql` 测试 `INSERT INTO orders(status, amount_cents) VALUES ('smoke-test', 42)`。配置生效时会返回 `READONLY_VIOLATION`。用 `sqlite3 "$dbhub_dir/orders.sqlite" 'SELECT count(*) FROM orders'` 复查仍是两行。
4. 用 `codex mcp remove dbhub-sqlite-demo` 移除注册，再删除 `dbhub_dir` 指向的样例目录。

前三步的 MCP 工具调用和行数复查已在独立客户端完成。Codex 会话中的工具加载和调用请按清单验证。

## 常见问题与参考资料

DBHub 的项目地址、许可证、安装方式和参数可能随版本变化。优先阅读固定版本的 README、Release 和官方站点，再把命令复制进 Codex。需要先理解 MCP 注册方式，可阅读[Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)；需要比较服务器，再看[常用 MCP 服务器推荐](./02-Codex常用MCP服务器推荐-官方示例7个怎么选.md)。

参考资料：

- [DBHub v2.2.0 README](https://github.com/bytebase/dbhub/blob/v2.2.0/README.md)
- [DBHub v2.2.0 Release](https://github.com/bytebase/dbhub/releases/tag/v2.2.0)
- [DBHub Read-Only Mode](https://dbhub.ai/config/read-only-mode)
- [Codex MCP 配置](https://learn.chatgpt.com/docs/extend/mcp)

## 相关阅读

- [Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)
- [Codex 常用 MCP 服务器推荐](./02-Codex常用MCP服务器推荐-官方示例7个怎么选.md)
