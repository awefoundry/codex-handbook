---
id: codex-github-mcp-server-read-only
title: "Codex 接入 GitHub MCP Server：用只读工具查看 Issue 和 Pull Request"
seo_title: "Codex 接入 GitHub MCP Server：只读查看 Issue 和 PR"
description: "给 Codex CLI 配置 GitHub 官方 MCP Server 的远程只读模式，限制工具和凭据权限，再读取公开 Issue 或 PR 做验收。"
lede: "先把 GitHub MCP Server 切到只读，再用一个已知编号验证会话里可用的工具。"
url: /guides/codex-github-mcp-server-read-only
status: published
section: guides
category: G-extensions
topic: MCP与外部工具
content_type: 教程
source_tag: 第三方服务
entry_tags: [CLI]
difficulty: 进阶
order: 42
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-14
date_modified: 2026-12-14
verified_on: 2026-12-14
tested_cli_version: 0.177.4
official_ref: https://github.com/github/github-mcp-server/blob/main/docs/installation-guides/install-codex.md
keywords: [Codex GitHub MCP Server, GitHub MCP 只读, issue_read, pull_request_read]
related: [mcp-getting-started, mcp-servers-recommended, mcp-troubleshooting]
---

# Codex 接入 GitHub MCP Server：用只读工具查看 Issue 和 Pull Request

如果任务只是了解一个 Issue 的背景或查看 PR 的改动，可以把 Codex 会话里的 GitHub MCP 工具限制在读取范围。这里接入 GitHub 维护的 [GitHub MCP Server](https://github.com/github/github-mcp-server)，项目许可证为 MIT。以下配置使用 GitHub 托管的 Streamable HTTP 服务，本地无需运行容器。

## 选择只读端点和最小凭据权限

按 GitHub 针对 Codex 的安装文档，远程配置使用个人访问令牌。优先用细粒度、短期凭据，只给目标仓库和当前操作需要的读取权限。私有组织仓库还要核对组织的批准和访问策略。从系统的凭据管理工具把令牌注入启动 Codex 的进程环境，不把真实值写到配置、聊天记录或日志里。[GitHub 安装文档](https://github.com/github/github-mcp-server/blob/main/docs/installation-guides/install-codex.md)

## 配置 Codex CLI 和检查工具列表

在实际运行 Codex 的 `config.toml` 增加一段。已有同名服务器时先检查其用途，再选择一个未占用的名称。

```toml
[mcp_servers.github_readonly]
url = "https://api.githubcopilot.com/mcp/"
bearer_token_env_var = "GITHUB_PAT_TOKEN"
http_headers = { "X-MCP-Readonly" = "true", "X-MCP-Toolsets" = "issues,pull_requests" }
```

`X-MCP-Readonly` 让服务端过滤写工具，`X-MCP-Toolsets` 进一步限定工具集。凭据权限依然由 GitHub 管理。这里的 `GITHUB_PAT_TOKEN` 是环境变量名。[GitHub 服务配置](https://github.com/github/github-mcp-server/blob/main/docs/server-configuration.md#read-only-mode)

```bash
codex mcp get github_readonly
codex mcp list
```

确认名字、URL 和启用状态。新开会话，在 `/mcp` 核对可用的读取工具，例如 `issue_read` 或 `pull_request_read`。若会话里同时连接了另一个拥有写权限的 GitHub 插件或同类服务器，验收时在独立配置中只加载这一条连接。

## 用一个已知编号做只读验收

挑一个你已在浏览器打开的公开 Issue 或 PR。把真实的仓库与编号填进提示词：

> 仅使用 `github_readonly` 读取 `OWNER/REPO` 的 Issue `#编号`。返回标题、状态和原始链接。若工具不可用，请报告具体错误。

把返回的三个字段和页面核对。用 PR 验收时，把对象改成 Pull Request，并额外核对目标分支，便于识别读错仓库或编号的问题。

| 现象 | 检查项 |
| --- | --- |
| `mcp get` 有记录，会话里没有工具 | 检查新会话加载的配置、服务器启动结果及工具集 |
| `401` | 凭据是否有效、该进程是否拿到了环境变量 |
| `403`，或私有资源看起来不存在 | 目标仓库权限、组织批准及仓库是否被选进令牌范围 |
| 出现写工具 | 先确认工具属于哪个服务器，再回看只读请求头和会话中同时加载的插件 |

本文在 macOS 上用 Codex CLI 0.177.4 核对了配置，远端鉴权和会话内读取仍需按上述步骤验收。分享验收截图时，保留公开仓库名、工具名和结果字段，隐藏凭据与私有账号信息。

- [Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)
- [Codex 常用 MCP 服务器推荐](./02-Codex常用MCP服务器推荐-官方示例7个怎么选.md)
- [Codex GitHub 插件的 Issue 到 PR 工作流](../08-插件工作流/05-GitHub插件实战-从Issue到PullRequest让Codex跑完整流程.md)

## 参考资料

- [GitHub MCP Server 在 Codex 中的安装说明](https://github.com/github/github-mcp-server/blob/main/docs/installation-guides/install-codex.md)
- [GitHub MCP Server 的工具集和只读模式](https://github.com/github/github-mcp-server/blob/main/docs/server-configuration.md)
- [OpenAI 的 MCP 配置文档](https://learn.chatgpt.com/docs/extend/mcp)
