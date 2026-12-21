---
id: codex-code-mode-tool-catalog-namespace-instructions
title: Codex Code Mode 工具目录怎么控制体积？主干复用命名空间说明并保留兼容分支
description: OpenAI Codex 主干提交如何减少 Code Mode 工具目录中的重复说明？本文拆解命名空间级复用、保留内联说明的兼容分支，以及主干实现与稳定版用户功能的边界。
lede: 这是一项 OpenAI/codex 主干实现变化，不是对已发布 Codex CLI 功能的承诺。
url: /guides/codex-code-mode-tool-catalog-namespace-instructions
status: draft
section: guides
category: J-official-tools
topic: 官方工具与集成
content_type: 参考
source_tag: 官方功能
entry_tags: [CLI, Code Mode]
difficulty: 进阶
order: 56
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-21
date_modified: 2026-12-21
verified_on: 2026-12-21
official_ref: https://github.com/openai/codex/commit/f3db17136230eb1613c06906ee78aa6c13619c9f
keywords: [Codex, Code Mode, 工具目录, 命名空间, 工具说明]
related: [codex-plugin-development-marketplace, codex-mcp-getting-started, codex-cli-working-row-streaming]
---

# Codex Code Mode 工具目录怎么控制体积？主干复用命名空间说明并保留兼容分支

> 本文在线版：[codexguide.io/guides/codex-code-mode-tool-catalog-namespace-instructions](https://codexguide.io/guides/codex-code-mode-tool-catalog-namespace-instructions)

本文依据 OpenAI/codex 提交 [`f3db171`](https://github.com/openai/codex/commit/f3db17136230eb1613c06906ee78aa6c13619c9f) 的提交说明、差异和测试。提交时间是 **2026-12-21 00:54:03 UTC（北京时间 08:54:03）**。这里分析的是公开仓库主干代码，不代表该实现已进入稳定版或任何特定客户端。

## 为什么重复说明会撑大工具目录

Code Mode 目录把工具名称、描述和调用信息交给模型。如果一个命名空间里的多个工具都重复携带同一段使用说明，目录消息会迅速变大。提交说明举例：约 56 KB 的共享指引重复到 1,418 个工具时，单是这部分就可能超过 64 MiB 的 gRPC 消息限制。

这是上游提交给出的容量示例，不是对所有真实工作区工具目录大小的测量，也不能据此推算每次对话能节省多少 token。

## 命名空间级复用如何工作

这次变更把完全相同的说明按 namespace 单独传一次；同一命名空间里的工具引用那份说明，Code Mode 运行时再把它合并进可搜索的 `ALL_TOOLS` 描述。提交还为这些目录信息增加了协议字段和能力标记，并在运行时复用同一份字符串。

可以把概念理解成下面这样：

```text
旧目录：工具 A + 一份共享说明；工具 B + 同一份共享说明
新目录：共享说明（按 namespace 一次）+ 工具 A；工具 B
```

这只是便于理解的数据关系示意，不是 API 响应格式或可复制的配置。

## 哪些情况仍保留内联说明

去重不是无条件执行。提交与代码明确保留了几条分支：

| 情况 | 为什么保留内联说明 |
| --- | --- |
| 同一 namespace 下工具指引彼此冲突 | 不能把不同说明合成一份共享指引 |
| 连接较旧的 host | 旧 host 不认识独立的 namespace 指引字段 |
| 单独返回工具搜索结果 | 该结果需要自带可读说明 |

测试也覆盖了大目录跨刷新、冲突说明、旧 host 和旧式 TypeScript 声明位置。尤其是旧声明的测试保证：重新拼装说明时，不会把它插到工具声明块的错误位置。

## 兼容性测试需要覆盖什么

如果你在维护类似的工具目录或 RPC 协议，可以从提交测试归纳检查点：

1. **普通情况**：同一 namespace 的完全相同说明只在目录级传一次，工具仍可检索和调用。
2. **冲突情况**：说明不一致时仍能完整返回各自内容，不发生覆盖或串用。
3. **旧 host**：协商不到新能力时，说明仍以内联形式提供。
4. **单工具搜索**：搜索返回本身带有足够上下文，不依赖未返回的目录字段。
5. **目录刷新**：工具集合变化后，复用的说明和目录修订号仍对应同一份目录。

这些是从该提交的实现与测试提炼出的审查清单，不是 Codex 用户需要配置的开关。本文没有构建该提交，也没有连接 Code Mode host 复测端到端行为。

## 主干提交不等于稳定版承诺

GitHub 提交证明的是代码及测试已合入公开仓库；它不能单独证明功能已经随稳定版发布、在每个宿主启用，或用户界面能观察到目录长度变化。提交没有提供最低 CLI 版本、发布计划或用户级开关。

截至 **2026-12-21**，OpenAI/codex 最近的稳定版标签是 `rust-v0.179.0`；`rust-v0.180.0-alpha.13` 是预发行标签。两者与 `f3db171` 的先后关系不能替代逐个版本的代码核对。若你要判断实际安装版，应先看本机版本与安装渠道，再查看该稳定版标签是否包含这项提交；不要仅凭主干提交就要求普通用户升级。

## 延伸阅读

- OpenAI/codex：[提交 f3db171](https://github.com/openai/codex/commit/f3db17136230eb1613c06906ee78aa6c13619c9f)
- OpenAI/codex：[稳定版 rust-v0.179.0](https://github.com/openai/codex/releases/tag/rust-v0.179.0) · [预发行 rust-v0.180.0-alpha.13](https://github.com/openai/codex/releases/tag/rust-v0.180.0-alpha.13)
- 站内：[Codex 插件开发与 Marketplace](../08-插件工作流/06-Codex插件开发入门-用plugin-creator打包并通过marketplace分发.md) · [Codex MCP 入门](../09-MCP与外部工具/01-Codex-MCP入门-config与mcp-login.md) · [Codex MCP 排障](../09-MCP与外部工具/03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md)
