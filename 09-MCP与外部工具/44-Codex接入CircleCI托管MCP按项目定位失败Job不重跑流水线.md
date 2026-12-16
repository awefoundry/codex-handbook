---
id: codex-circleci-hosted-mcp-ci-triage
title: "Codex 接入 CircleCI 托管 MCP：按项目定位失败的 Job，只诊断、不重跑流水线"
seo_title: "Codex 接入 CircleCI 托管 MCP：按项目定位失败的 Job，只诊断、不重跑流水线"
description: "按 CircleCI 与 Codex 官方资料接入托管 MCP，用最小权限从项目、工作流和 Job 找到失败证据，不触发重跑。"
lede: "用 CircleCI 官方托管端读取指定项目的一次运行，沿着工作流和 Job 找到失败步骤。用 Codex 工具白名单限制本会话能调用的操作。"
url: /guides/codex-circleci-hosted-mcp-ci-triage
status: draft
section: guides
category: I-mcp-external-tools
topic: MCP 与外部工具
content_type: 教程
source_tag: 第三方工具
entry_tags: ["CLI", "MCP"]
difficulty: 进阶
order: 44
author: CodexGuide
contributors: ["CodexGuide"]
date_published: 2026-12-16
date_modified: 2026-12-16
verified_on: 2026-12-16
tested_cli_version: 0.178.0
official_ref: https://circleci.com/docs/guides/toolkit/circleci-mcp-overview/
keywords: ["CircleCI MCP", "Codex MCP", "托管 MCP", "失败 Job", "CI 日志"]
related: ["codex-mcp-getting-started", "codex-mcp-troubleshooting", "codex-github-mcp-server-read-only"]
howto: true
---

# Codex 接入 CircleCI 托管 MCP：按项目定位失败的 Job，只诊断、不重跑流水线

适合在 PR 上只看到 CircleCI 检查失败、想知道失败落在哪个 Job 的人。先锁定组织、项目和提交，再按 run → workflow → Job 查证据。本文只做诊断；重跑、取消和改配置交给有权限的人另行判断。

> 核对范围：2026-12-16 核对 CircleCI 托管端文档及 OpenAI MCP 配置参考；在 macOS 0.178.0 独立未登录环境检查了配置登记。没有连接 CircleCI、发送凭证、上传私有日志或触发流水线。例子中的项目和输出均为合成数据。

## 为什么用托管端而不是旧 npx 服务

CircleCI 是第三方服务。本文用 CircleCI 自己维护的远端 MCP，通过 HTTPS 与 Codex 的 Streamable HTTP 客户端连接，无需下载或运行本地 CircleCI 服务。旧的 [npx 服务仓库](https://github.com/CircleCI-Public/mcp-server-circleci) 已被 CircleCI 标记弃用；核对时其主分支最后提交是 2026-12-09，仓库[许可证](https://github.com/CircleCI-Public/mcp-server-circleci/blob/3148df844530a9b4e6511e50d90f57292ddfb04d/LICENSE)声明 Apache 2.0。这份许可证对应旧仓库，不代表托管服务。另一个现行入口是 CircleCI CLI 自带的本地 MCP，也不是本文配置的服务。

托管端自身支持重跑和取消；「只诊断」来自本次操作范围、客户端白名单和账号权限。若以前登记过旧服务，先用 `codex mcp list` 找到它，在实际生效的配置里停用它，以免同一会话拿到两套工具。

## 接入、认证与项目权限

先在 CircleCI 界面确认你使用的账号可以查看目标测试项目和 Job 日志。配置只给你有权查看、且组织允许 AI 处理数据的项目使用；项目名相同也要核对组织和提交。

对照两份官方文档：[CircleCI 连接指南](https://circleci.com/docs/guides/toolkit/connecting-to-the-circleci-mcp-server/)确认端点是 `https://mcp.circleci.com/v1/mcp`、传输为 Streamable HTTP，并推荐 OAuth2；[OpenAI MCP 文档](https://developers.openai.com/codex/mcp/)确认 Codex 的 `url`、`enabled_tools`、`bearer_token_env_var` 和 OAuth 登录命令。下面是把两边的设置对应起来，未实测 OAuth 互通。

把下一节的配置保存到当前 Codex 的配置文件，再运行 `codex mcp get circleci_triage` 确认登记的是预期 URL，然后用 `codex mcp login circleci_triage` 发起 OAuth，浏览器里核对账号、组织和授权请求。成功登记不等于已经认证；打开新会话，用 `/mcp` 核对工具可见范围，先请求 `hello`，再尝试读取你有权查看的测试项目。

只有 OAuth 无法完成或无头场景才考虑 CircleCI 个人 API Token。使用获授权的凭证，通过受控环境注入 `CIRCLECI_MCP_TOKEN`，再在同一段 TOML 中增加 `bearer_token_env_var = "CIRCLECI_MCP_TOKEN"`，让 Codex 以 Bearer 发送。不要同时按 OAuth 路线走，也不要把令牌值写进配置、仓库或提示词。个人令牌带有对应账号的权限，客户端白名单不改变令牌的实际权限；若权限过宽，停在人工查证。

## 在 Codex 仅开启诊断需要的工具

将下面这段独立放入 Codex 的 `config.toml`。已有同名表时编辑它，不重复追加。配置文件位置和项目配置的信任条件见 [Codex MCP 入门](01-Codex-MCP入门-config与mcp-login.md)。

```toml
[mcp_servers.circleci_triage]
url = "https://mcp.circleci.com/v1/mcp"
enabled_tools = ["hello", "list_runs", "get_run", "list_workflows", "list_jobs", "get_job", "get_job_logs"]
```

`enabled_tools` 是 Codex 对这条服务器配置的允许列表，名称来自 [CircleCI 托管工具表](https://circleci.com/docs/guides/toolkit/circleci-mcp-overview/#supported-tools)。这里没有 `rerun_workflow` 或 `cancel_workflow`，也不开放制品和用量导出。其他连接或终端仍可能有写权限；用只含上面连接的测试会话，不让终端、浏览器或其他连接代替它操作 CircleCI。需要服务端只读设计的对照，可看 [GitHub MCP 只读配置](42-Codex接入GitHub-MCP-Server-只读查看Issue和Pull-Request.md)；不要把 GitHub 的专用只读请求头套在 CircleCI 上。

## 从工作流和 Job 回查失败步骤

1. 先给出 CircleCI 项目 slug 或 UUID、分支，以及 PR 对应的 commit SHA。用 `list_runs` 查该项目，选出与提交一致的 run，再用 `get_run` 核对提交和运行结果。不要从所有项目中随便挑一条失败记录。
2. 用 run UUID 查 `list_workflows`，从选定的 workflow UUID 查 `list_jobs`。选中目标 Job，用 `get_job` 确认失败步骤及其退出码。如果 run 已报告配置错误且没有 Job，停在 run 层报告配置证据。
3. 用 Job UUID 查 `get_job_logs`。CircleCI 文档说明：未指定步骤时，该工具会自动读取失败步骤。要求助手仅提取必要的脱敏事实。若日志只有症状，报告「原因未确认」，不要推断依赖、权限或缓存出了错。

## 脱敏示例与何时转交人工

**合成请求**：只诊断测试项目 `gh/example-org/ci-sandbox` 的 `docs/fix-example` 分支上当前 PR 对应的提交。找到唯一匹配项后输出 run、workflow、Job、失败步骤和退出码，仅摘要一条已脱敏日志。不要重跑、取消、改配置或下载制品；如果提交对应多条检查，先问我要查哪一条。

**合成报告**：run `demo-run-17` → workflow `checks` → Job `unit-test` → 步骤 `Run tests`，退出码 `1`；日志摘要：测试期望 `200`，实际收到 `404`。目前只确认断言失败，尚不能确认是路由还是测试样例的问题。示例 ID 不是 API 接受的 UUID。

遇到认证失败、组织或项目对不上、有效工具列表出现改动操作、证据含客户信息，或只拿到空日志时，停止并让维护者在 CircleCI 界面检查。`codex mcp get` 能查配置，不能证明工具已加载或 Job 可读；连接故障按 [MCP 排障教程](03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md) 逐层排查。

## 参考资料

- [CircleCI MCP 概览与工具列表](https://circleci.com/docs/guides/toolkit/circleci-mcp-overview/) · [连接 CircleCI 官方托管 MCP](https://circleci.com/docs/guides/toolkit/connecting-to-the-circleci-mcp-server/)
- [OpenAI：给 Codex 配置 MCP](https://developers.openai.com/codex/mcp/) · [OpenAI：配置参考](https://developers.openai.com/codex/config-reference/)
