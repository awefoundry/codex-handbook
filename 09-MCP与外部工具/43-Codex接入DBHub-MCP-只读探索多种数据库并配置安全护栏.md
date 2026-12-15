---
id: codex-dbhub-mcp-database
title: "Codex 接入 DBHub：用一个只读 MCP 网关查询多种数据库，并把权限和查询范围锁住"
seo_title: "Codex 接入 DBHub MCP：只读查询 SQLite、PostgreSQL 等数据库"
description: "DBHub 是 Bytebase 维护的第三方 MCP server，可以用一个轻量网关连接 SQLite、PostgreSQL、MySQL 等数据库。本文从脱敏 SQLite 开始，整理只读、行数限制、查询超时和最小权限配置。"
lede: "先用脱敏的 SQLite 和最小权限账号验证 schema，再把 DBHub 扩展到多数据库；只读开关是护栏，不是数据库权限边界。"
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
official_ref: https://github.com/bytebase/dbhub/blob/main/README.md
keywords: [DBHub, MCP 数据库, PostgreSQL, SQLite, read-only, query timeout]
related: [codex-mcp-getting-started, codex-mcp-servers-recommended]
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

> 本文在线版计划地址：[codexguide.io/guides/codex-dbhub-mcp-database](https://codexguide.io/guides/codex-dbhub-mcp-database)

> 项目身份：DBHub 是 Bytebase 维护的第三方开源 MCP server，不是 OpenAI 官方项目。依据 [项目 README](https://github.com/bytebase/dbhub/blob/main/README.md)、[v2.2.0 Release](https://github.com/bytebase/dbhub/releases/tag/v2.2.0) 和 [只读模式说明](https://dbhub.ai/config/read-only-mode)（2026-12-15 核对）。本文没有连接真实数据库，没有安装或执行 DBHub；配置和验收命令标为计划步骤，不能当作已验证结果。

## 这篇文章适合谁

这篇文章写给需要让 Codex 查询数据库 schema、验证 SQL 或排查数据问题，但不希望为每种数据库分别维护一套 MCP 工具的人。

## 一句话结论：先用最小权限和只读连接验证 schema，再考虑多数据库与生产诊断

DBHub 用一个 MCP server 连接多种数据库，默认只提供少量工具，减少模型上下文负担。它可以作为本地开发和只读诊断的入口，但不能替代数据库账号、网络隔离、审计和人工审批。

## DBHub 解决什么问题

项目 README 把 DBHub 描述成轻量、token-efficient 的 MCP server。客户端可以是 Codex、Claude Desktop、Claude Code、Cursor、VS Code 或 Copilot CLI；数据库端支持 PostgreSQL、MySQL、MariaDB、SQL Server、Oracle、ClickHouse 和 SQLite。

适合的任务包括：先找表和列、检查索引、验证查询计划、对测试数据做受限查询。不要让模型直接获得生产写权限，也不要把真实客户数据复制到示例项目。

## 支持的数据库、默认工具与 v2.2.0 更新

默认工具是 `execute_sql` 和 `search_objects`，`explain_sql`、`health_check` 和自定义工具可以按配置选择启用。项目还提供行数限制、查询超时、只读模式、SSH 隧道和 TLS 等护栏。

v2.2.0 于 2026-12-10 发布，Release 列出的变化包括 SQLite DDL 的 `rowCount: 0`、Oracle Thick mode 的可选开关，以及 CLI `--version`。这些是项目 Release 的更新，不代表 Codex 自身版本更新。

## 准备一个脱敏的本地 SQLite 数据库

先准备只有测试数据的数据库，例如：

```sql
CREATE TABLE orders (id INTEGER PRIMARY KEY, status TEXT, amount_cents INTEGER);
INSERT INTO orders (status, amount_cents) VALUES ('paid', 1200), ('pending', 800);
```

文件中不要放 Token、邮箱、客户姓名或真实路径。正式接入前，单独建立数据库用户，只授予读取 schema 和数据所需的权限。

## 在 Codex 中配置 DBHub MCP

DBHub 采用 MIT 许可证。项目 README 提供 npm 包 `@bytebase/dbhub` 和 Docker 镜像等入口。启动参数和传输方式以所选版本文档为准。计划中的最小接入流程如下。

1. 固定一个已审查的 DBHub 版本，阅读对应 README 和许可证。
2. 为本地 SQLite 或测试数据库设置只读连接；不要把密码直接写进仓库。
3. 在 Codex 中用 `codex mcp add` 注册本地 server，并让 Codex 先列出可用工具。
4. 第一次只执行 `search_objects`，确认看到的表和列是预期范围。
5. 再用一条带 `LIMIT` 的 `SELECT` 验证查询、超时和返回行数。

本文没有执行这些步骤，不能声称它们在本工作区已成功。

## 先探索对象，再执行有边界的查询

建议把任务拆成三个检查点：

- **对象检查**：只查表、列、索引和类型，不读取业务数据。
- **查询检查**：让 Codex 先解释 SQL 和预期结果，再执行只读 `SELECT`。
- **结果检查**：核对行数、字段名、最大返回量和是否出现意外的敏感字段。

如果查询超时或结果异常，先缩小日期、表和列，再调整查询本身；不要直接关闭超时限制。

## 查询超时、行数限制与只读不是权限边界

项目文档明确提醒：只读模式是 guardrail，不是 permission boundary。数据库用户仍必须是最小权限账号。网络层还要考虑 DBHub 到数据库的连接来源、SSH 隧道、TLS、日志和凭证轮换。

把 `LIMIT`、超时和结果脱敏当作三道不同的护栏：`LIMIT` 控制返回量，超时限制单次查询耗时，数据库权限决定服务器是否允许动作。它们不能互相替代。

## 如何验证和清理连接

验收清单：

- `search_objects` 只能看到测试库预期对象；
- `SELECT` 返回字段和行数符合预期；
- `INSERT`、`UPDATE`、`DELETE` 被数据库权限或配置拒绝；
- 查询超时后连接可以恢复，日志没有泄漏凭证；
- 删除 MCP 注册和测试数据库文件后，仓库没有残留敏感信息。

这些是建议的验收标准，不是本次已经运行过的结果。

## 常见问题与参考资料

DBHub 的项目地址、许可证、安装方式和参数可能随版本变化。优先阅读固定版本的 README、Release 和官方站点，再把命令复制进 Codex。需要先理解 MCP 注册方式，可阅读[Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)；需要比较服务器，再看[常用 MCP 服务器推荐](./02-Codex常用MCP服务器推荐-官方示例7个怎么选.md)。

参考资料：

- [DBHub README](https://github.com/bytebase/dbhub/blob/main/README.md)
- [DBHub v2.2.0 Release](https://github.com/bytebase/dbhub/releases/tag/v2.2.0)
- [DBHub Read-Only Mode](https://dbhub.ai/config/read-only-mode)

## 相关阅读

- [Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)
- [Codex 常用 MCP 服务器推荐](./02-Codex常用MCP服务器推荐-官方示例7个怎么选.md)
