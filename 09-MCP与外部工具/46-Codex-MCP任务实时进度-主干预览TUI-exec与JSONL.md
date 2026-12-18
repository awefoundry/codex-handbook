---
id: codex-mcp-task-live-progress-main-preview
title: "Codex MCP 长任务怎么显示实时进度：上游主干已支持 TUI、exec 与 JSONL progress，0.179 稳定版还没有"
seo_title: "Codex MCP 长任务实时进度：TUI、exec 与 JSONL progress 主干预览"
description: "OpenAI Codex 上游主干已合并 MCP 工具调用 progress 事件：TUI 原位刷新、codex exec 输出可读进度、--json 发 item.updated.progress。该改动在 0.179.0 发布后合并，因此不属于 0.179 稳定版。"
lede: "MCP 长任务的进度事件已经进入 OpenAI Codex 主干，但它晚于 0.179.0 发布。看到 #68972 时要把它当主干预览，不要写成 0.179 已支持。"
url: /guides/codex-mcp-task-live-progress-main-preview
status: published
section: guides
category: I-mcp-external-tools
topic: MCP 与外部工具
content_type: 参考
source_tag: 官方功能
entry_tags: [CLI, MCP]
difficulty: 进阶
order: 46
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-18
date_modified: 2026-12-18
verified_on: 2026-12-18
official_ref: https://github.com/openai/codex/pull/68972
keywords: [Codex MCP progress, MCP 长任务进度, item.updated.progress, codex exec JSONL, Codex 主干预览]
related: [mcp-troubleshooting, mcp-getting-started, codex-exec-json-events-0-178]
howto: false
faq:
  - q: MCP progress 已经在 Codex CLI 0.179.0 里了吗？
    a: 没有。0.179.0 于 2026-12-17T22:51:58Z 发布，而 PR #68972 于 2026-12-17T23:02:33Z 才合并，时间顺序决定它不属于该稳定版。
  - q: 主干的 JSONL progress 长什么样？
    a: PR #68972 将进度映射为 item.updated 事件，并在对应 item 上带 progress 字段。本文没有构建主干，字段行为以该 PR 的实现与测试为准。
---

# Codex MCP 长任务怎么显示实时进度：上游主干已支持 TUI、exec 与 JSONL progress，0.179 稳定版还没有

MCP 工具如果要跑几十秒甚至几分钟，只显示“正在调用工具”很难判断到底在工作还是卡住。OpenAI Codex 上游已经合并 MCP progress 事件的展示链路，但这项改动晚于 0.179.0 稳定版发布。

> 核对范围：2026-12-18 打开并核对 OpenAI [PR #68972](https://github.com/openai/codex/pull/68972) 的说明、合并时间与相关测试，并对照 [0.179.0 Release](https://github.com/openai/codex/releases/tag/rust-v0.179.0) 的发布时间。本文没有自行构建 `main`，没有运行带 MCP progress 的 TUI 或 `codex exec`，因此下文主干行为均标为上游实现，不是本地实测。

## 先划清边界：#68972 不属于 0.179.0

0.179.0 的 GitHub Release 发布时间是 `2026-12-17T22:51:58Z`；PR #68972 的合并时间是 `2026-12-17T23:02:33Z`。后者晚了约十分钟。

因此：

- 0.179.0 稳定版可以包含它发布前已经合并的 MCP HTTP 恢复等改动；
- `item/mcpToolCall/progress` 这一套展示链路是发布后的主干改动；
- 不能因为 PR 已合并到 `main`，就写成 0.179.0 已发布功能。

以后如果某个更高稳定版 Release 明确包含该提交，再把本文的“主干预览”更新成稳定版说明。

## MCP progress 事件解决什么问题

MCP 协议允许工具在长时间执行过程中持续发送进度通知。Codex 在 #68972 之前虽然能等待工具结果，但用户界面和 `exec` 输出没有一条统一的 MCP progress 展示链路。

#68972 增加的是“把已有的 MCP 工具进度传到用户可见输出”的一整条路径，而不是让任意 MCP 工具自动生成进度。服务器没有发送 progress 时，客户端也不会凭空知道百分比或阶段。

## TUI：更新匹配的工具调用行

按 PR #68972 的实现，TUI 收到某次 MCP tool call 的 progress 后，会找到对应的工具调用行并原位更新，而不是每条进度都新增一行 transcript。

这样更适合高频进度，例如“正在扫描第 120/500 个文件”。同一工具调用的进度覆盖更新，最终结果仍由原工具调用的完成事件收口。

本文没有构建主干，因此没有截图，也不编造具体颜色、动画或布局。

## codex exec：输出人能读的进度

同一 PR 还把 MCP progress 接到普通 `codex exec` 输出。面向人阅读的模式会显示进度更新，让非交互任务不必等到工具完全结束才看到变化。

这不等于所有脚本都应该解析这段人类可读文本。要做程序化消费，应使用 `codex exec --json` 的事件流。

## JSONL：item.updated.progress

按 #68972 的实现与测试，JSONL 路径把 MCP progress 映射成对应 item 的更新事件，表现为 `item.updated`，并带 `progress` 数据。

消费端要注意两点：

1. progress 是中间状态，不是工具最终结果；
2. 同一个 item 可以有多次更新，日志处理器不能把第一条 `item.updated` 当成完成。

已有 JSONL 事件的消费边界可看 [Codex CLI 0.178 的 exec --json 怎么接](../12-官方工具与集成/49-Codex-CLI-0.178-exec-JSONL工具事件警告与失败怎么区分.md)。等该 progress 进入稳定版后，脚本应再用对应稳定版做一次真实事件验收。

## MCP 服务器端还需要主动上报

客户端支持进度显示，并不代表所有 MCP 工具都会立刻出现进度条。服务器需要在执行过程中发送相应 progress 通知，而且调用链要保留 progress token / tool call 的对应关系。

判断一条长任务为什么没有进度，可以分三层查：

- 当前 Codex 构建是否包含 #68972；
- MCP 服务器是否真的发送 progress；
- 中间代理或适配层是否保留了该事件。

如果连工具本身都没加载，先按 [Codex MCP 排障](./03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md) 处理启动、认证和工具目录，不要把“无 progress”与“工具不可用”混为一谈。

## 现在用 0.179.0 应该怎么判断

如果你当前固定在 0.179.0：

- 不要把没有 MCP progress UI 当成故障；
- 仍用工具调用的开始、完成、错误和超时来判断状态；
- 如果业务必须展示细粒度进度，等包含 #68972 的稳定版，或在自己的 MCP 工具输出中设计可核验的阶段结果。

不建议为了单个主干功能直接把生产脚本切到未验证的源码构建。主干还可能继续调整事件字段和界面表现。

## 参考资料

- [OpenAI Codex PR #68972](https://github.com/openai/codex/pull/68972)
- [OpenAI Codex CLI 0.179.0 Release](https://github.com/openai/codex/releases/tag/rust-v0.179.0)
- [Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)
- [Codex MCP 排障](./03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md)
