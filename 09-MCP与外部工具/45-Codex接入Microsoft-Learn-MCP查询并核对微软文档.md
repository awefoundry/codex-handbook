---
id: codex-microsoft-learn-mcp
title: "Codex 接入 Microsoft Learn MCP：查 Windows 开发文档并回链核对原文"
seo_title: "Codex 接入 Microsoft Learn MCP：查 Windows 开发文档并回链核对原文"
description: "用 Codex CLI 登记 Microsoft 的公开托管 MCP，不需要 API Key。以一条 Windows 开发文档查询为例，核对工具是否可用，并回到微软原文确认适用版本和前提。"
lede: "添加 Microsoft 的公开文档服务器，用搜索找到原文，再抓取目标页并核对 Windows 版本和操作前提。"
url: /guides/codex-microsoft-learn-mcp
status: published
section: guides
category: I-mcp-external-tools
topic: MCP 与外部工具
content_type: 教程
source_tag: 第三方工具
entry_tags: ["CLI", "MCP"]
difficulty: 进阶
order: 45
author: CodexGuide
contributors: ["CodexGuide"]
date_published: 2026-12-17
date_modified: 2026-12-17
verified_on: 2026-12-17
tested_cli_version: 0.178.0
official_ref: https://github.com/MicrosoftDocs/mcp#-installation--getting-started
keywords: ["Codex Microsoft Learn MCP", "Microsoft Learn MCP Server", "codex mcp add", "微软官方文档查证", "Windows 开发文档"]
related: ["mcp-getting-started", "mcp-troubleshooting", "windows-wsl-install-codex-cli"]
howto: true
---

# Codex 接入 Microsoft Learn MCP：查 Windows 开发文档并回链核对原文

用 Codex 写 Windows 安装或开发说明时，可以先让它从 Microsoft Learn 找到原文，再核对命令适用的系统版本、权限和重启条件。这里用 `wsl --install` 做查询练习，只读取公开资料，不执行 Windows 安装命令。

> 核对范围：2026-12-17 在 macOS、独立未登录的 Codex CLI `0.178.0` 中验证了 `mcp add`、`list`、`get`；另外直连 Microsoft 官方端点验证了 `initialize`、`tools/list`、文档搜索和原文抓取。没有打开已登录的 Codex 会话实际调用，也未在 Windows 执行 `wsl --install`。

## 先确认服务和数据范围

Microsoft Learn MCP 由 Microsoft 维护，是 **相对 Codex 的第三方托管服务**。它通过 Streamable HTTP 提供公开微软文档和代码示例，无须 API Key 或 OAuth，也不读取你的 Microsoft 账户资料。只把查阅公开文档需要的关键词发到这个端点，不要附私人项目路径、配置或日志。

Microsoft 的 [GitHub 仓库](https://github.com/MicrosoftDocs/mcp)在核对日仍有更新，[仓库许可证](https://github.com/MicrosoftDocs/mcp/blob/866ce7dc865ce2097309b0e400c8b83502674d5f/LICENSE)是 CC BY 4.0；托管服务使用条款见 [Microsoft Learn 官方说明](https://learn.microsoft.com/en-us/training/support/mcp)，不要用仓库许可证判断所有返回内容的授权。本文走 [Microsoft 为 Codex 列出的直连安装方式](https://github.com/MicrosoftDocs/mcp#-installation--getting-started)，无需安装 Microsoft 的可选插件或 Skills。

## 添加服务器，先看登记再看会话工具

```bash
codex mcp add microsoft-learn --url https://learn.microsoft.com/api/mcp
codex mcp list
codex mcp get microsoft-learn
```

`get` 应显示 `enabled: true`、`transport: streamable_http` 和上述地址。实测 `list` 显示 `enabled`、`Auth: Unknown`，仅凭这行不能判断查询成功或需要登录。新开 Codex 会话，用 `/mcp` 检查服务器工具是否可用。本文直连拿到的工具如下：

| 工具 | 用途 |
| --- | --- |
| `microsoft_docs_search` | 找微软文档的标题、链接和相关片段。 |
| `microsoft_docs_fetch` | 用目标原文 URL 读取正文，补齐搜索片段里省略的条件。 |
| `microsoft_code_sample_search` | 找官方代码样例；只确认了工具已列出，本次未调用。 |

## 查一条 Windows 文档，再回到原文

可以给 Codex 这样的任务：

> 用 Microsoft Learn MCP 搜索 Windows 的 WSL 安装文档，再抓取微软原文。只回答 `wsl --install` 适用的 Windows 版本、PowerShell 是否需要管理员权限、是否需要重启。给我原文链接，不要运行命令。

直连测试的搜索命中了微软 [How to install Linux on Windows with WSL](https://learn.microsoft.com/en-us/windows/wsl/install)，抓取返回了管理员 PowerShell、`wsl --install` 和重启要求。自己打开该页，先看 **Prerequisites**，再核对 **Install WSL command**：原文把简化命令的前提写成 Windows 10 2004（内部版本 19041）或更高版本，或 Windows 11。安装过 WSL 的情况还要看同页补充说明。工具能返回片段并不意味着它的摘要覆盖了版本限制。

## 查询失败时怎么验收

1. `mcp list` 没有条目：确认现在使用的 Codex 配置与执行 `add` 时相同。
2. 有条目但 `/mcp` 看不到工具：核对 HTTPS 地址、重新开会话，再按 [MCP 排障](./03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md)区分连接与工具加载。公开端点不需要为了消除 `Unknown` 去配置凭据。
3. 工具可用但答非所问：在查询里加上产品、系统或版本；拿到 Learn 域名的原文后再结论。只需要一次查询时，可以用 `codex mcp remove microsoft-learn` 移除登记。

更多配置见 [Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)与 [OpenAI MCP 文档](https://learn.chatgpt.com/docs/extend/mcp)。要安装的是 Codex CLI 而不是 WSL 本身，另见 [Windows 与 WSL 安装 Codex CLI](../01-安装与首次使用/05-Windows和WSL安装Codex-CLI.md)。
