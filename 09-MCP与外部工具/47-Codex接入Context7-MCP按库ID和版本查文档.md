---
id: codex-context7-mcp
title: "Codex 接入 Context7 MCP：先确认库 ID 和依赖版本，再查文档并回原站核对示例"
seo_title: "Codex 接入 Context7 MCP：按库 ID 和依赖版本查文档"
description: "Codex 接入 Context7 MCP：先确认库 ID 和依赖版本，再查文档并回原站核对示例。"
lede: "锁文件回答项目装了哪版，Context7 帮你找文档，原站或对应发布标签负责确认示例适不适用。"
url: /guides/codex-context7-mcp
status: published
section: guides
category: I-mcp-external-tools
topic: MCP 与外部工具
content_type: 教程
source_tag: 第三方工具
entry_tags: [CLI, MCP]
difficulty: 进阶
order: 47
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-19
date_modified: 2026-12-19
verified_on: 2026-12-19
tested_cli_version: 0.179.0
official_ref: https://github.com/upstash/context7
keywords: [Codex Context7 MCP, resolve-library-id, query-docs, 版本化文档]
---

# Codex 接入 Context7 MCP：先确认库 ID 和依赖版本，再查文档并回原站核对示例

项目还锁在旧版本、官网首页却只给最新版时，用 Context7 缩小文档搜索范围。它是 Upstash 维护的**第三方工具**，不是 OpenAI 官方文档服务。仓库使用 MIT 许可证；截至 2026 年 12 月 19 日（北京时间），GitHub API 的 `pushed_at` 是当天 05:17 左右，这是仓库推送时间，不是远端服务的部署时间。远端安装仅需登记 Streamable HTTP 地址，不用在本机启动第三方 npm 进程；发给工具的查询会到第三方服务，只发公开库名、版本和公开 API 问题。

## 注册远端 MCP

在用户级 `config.toml` 中登记地址，已有同名配置就编辑原节，不要重复添加：

```toml
[mcp_servers.context7]
url = "https://mcp.context7.com/mcp"
```

也可用 `codex mcp add context7 --url https://mcp.context7.com/mcp`。在隔离配置里，0.179.0 先登记服务器，然后检测到 OAuth 并启动授权流程；本次在授权前停止，没有登录。只想先登记而不触发 CLI 的授权引导，就使用上面的配置文件写法。

项目建议用 API Key 获得更高额度。若组织允许并已配置凭据，可在这节加 `bearer_token_env_var = "CONTEXT7_API_KEY"`，让 Codex 读环境变量并发送 Bearer header。不要把实际值放进配置、命令行、提示词或仓库；本文没有用 Key 验证这条路径。配置位置与授权区别见 [Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)。

## 检查工具发现

```bash
codex mcp list
```

CLI 列出 `context7` 表示配置已登记，不代表一次文档查询会成功。重开会话后用 `/mcp` 看工具是否出现；找 `resolve-library-id` 和 `query-docs`，不要把列出工具当成能取到文档的证据。

**只读验证**：macOS Apple Silicon、Codex CLI 0.179.0、隔离配置下，`mcp list` 显示服务器 `enabled`，认证状态是 `Not logged in`。另以不带凭据的 Streamable HTTP 请求直接访问公共端点，`initialize` 和 `tools/list` 成功，返回上述两个工具；用公开的 Next.js 问题调用 `resolve-library-id`，再用上游 README 的库 ID 调用 `query-docs`；两次都返回 `Monthly quota exceeded`（`isError: true`）。因此没有拿到本次实时解析或文档结果，也没有在 Codex 会话中调用工具。下文用的 ID 来自上游 README，示例不冒充工具返回。

## 从锁文件核对版本

在 monorepo 里先定位实际调用该 API 的子项目，再看那份 lockfile 中它解析到的版本。`package.json` 里 `"next": "^16.0.0"` 是范围，不代表装的一定是 `16.0.0`。例如下方是一个**示意**的 `package-lock.json` 片段：

```json
{
  "packages": {
    "node_modules/next": { "version": "16.0.0" }
  }
}
```

如果 lockfile 有多个副本，要确认当前子项目的依赖解析到哪一个。分清「当前装的版本」和「此次想升级到的目标版本」，查迁移教程时把两个版本都写明。

## 查库 ID 与版本文档

不知道 ID 时先让 `resolve-library-id` 按 `libraryName` 和公开问题找候选。核对包名、维护方和仓库；已有确定的 ID 可以跳过解析。再把 `libraryId` 和 `query` 传给 `query-docs`。上游 README 给出的 Next.js 库 ID 是 `/vercel/next.js`，版本可以写在问题里。如果工具返回专门的版本 ID，使用它给出的精确值，不拼接一个猜测的后缀。

可以在 Codex 里这样提问：

```text
只查公开文档，不改文件。用 Context7 查询 /vercel/next.js 的 Next.js 16.0.0：
Proxy 的文件名和导出函数是什么？返回引用链接，并说明证据适用哪一版。
如果找不到 16.0.0，不要用最新版示例冒充；标记缺口，给出官方来源供我核对。
```

工具的 `query-docs` 参数是 `libraryId`、`query` 及可选 `language`，不是独立的 `version` 字段。问到的版本和实际命中的版本要分开。如果工具限额、找不到版本或只给无版本片段，直接按下一节检查，不必把整个锁文件上传。

## 回官方原文交叉核验

本例直接核对了 [Next.js v16.0.0 标签中的 Proxy 文档](https://github.com/vercel/next.js/blob/v16.0.0/docs/01-app/03-api-reference/03-file-conventions/proxy.mdx)：它把 `middleware` 文件约定迁移为 `proxy`，示例使用 `proxy.ts` 与 `export function proxy(...)`。如果迁移还涉及运行时，需单独核对发布说明与实现，不要从文件重命名推断。与索引摘要不同时，以目标版本的官方发布材料或源码为准；没有证据则标记待验证。其他文档类 MCP 的类似做法见 [Microsoft Learn MCP](./45-Codex接入Microsoft-Learn-MCP查询并核对微软文档.md)。

**参考资料**：[Context7 项目、许可证与工具参数](https://github.com/upstash/context7) · [Context7 手动安装](https://context7.com/docs/resources/all-clients) · [OpenAI MCP 文档](https://learn.chatgpt.com/docs/extend/mcp)
