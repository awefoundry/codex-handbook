---
id: codex-hooks-tui-timing
title: "Codex CLI 卡在 Running hook 怎么查：用 TUI 耗时定位慢钩子，区分主干预览与稳定版"
seo_title: "Codex CLI 卡在 Running hook 怎么查：用 TUI 耗时定位慢钩子，区分主干预览与稳定版"
description: "Codex CLI 显示 Running hook 时，怎样用当前版本支持的状态、项目 Hook 与脱敏日志找出慢步骤；其中耗时后缀和报告中的 Hook 时间字段目前以 OpenAI 上游 main 为依据。"
lede: "先读当前版本和 Hook 配置。上游主干已有耗时显示，稳定版没有该提示时，可以沿着触发时机和超时设置找到慢步骤。"
url: /guides/codex-hooks-tui-timing
status: published
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 排障
source_tag: 官方功能
entry_tags: ["CLI"]
difficulty: 进阶
order: 51
author: CodexGuide
contributors: ["CodexGuide"]
date_published: 2026-12-17
date_modified: 2026-12-17
verified_on: 2026-12-17
official_ref: https://github.com/openai/codex/pull/68659
keywords: ["Codex Running hook", "Codex Hook 耗时", "Codex CLI Hook 排障", "Codex 日志", "Codex 上游主干"]
related: ["hooks-guide", "plugin-development-marketplace", "codex-doctor"]
howto: true
---

# Codex CLI 卡在 Running hook 怎么查：用 TUI 耗时定位慢钩子，区分主干预览与稳定版

CLI 提交消息后停在 `Running hook`，先看是哪一个项目或插件在运行本地 Hook，以及它配置了多长超时。OpenAI 上游主干已经加入耗时标记；如果你的稳定版只有状态字样，仍可以靠触发时机、配置来源和最小对照找到慢步骤。

> 核对范围：2026-12-17 检查 OpenAI [#68659](https://github.com/openai/codex/pull/68659) 的 TUI 实现和快照，以及 [#68684](https://github.com/openai/codex/pull/68684) 的报告日志变更。两项在上游 `main`，不属于本文对照的 `0.178.0` 稳定版或 `0.180.0-alpha.2` 预发行。本文没有构建主干、跑 TUI 快照或提交报告；下方慢 Hook 是供维护者复现的练习。

## 用版本和触发时机缩小范围

用 `codex --version` 记录当前构建，在交互式 CLI 中用 `/hooks` 检查哪些 Hook 来自项目、用户配置或插件，以及它们的信任状态。重点检查哪一步触发：启动时、提交消息后、调用工具前，还是一轮准备结束时。相同提示词在别的项目或无第三方插件的测试环境不再等待，可以优先检查原项目或插件的配置；单次对照不能证明网络没有问题。

## 上游主干怎样显示耗时

[#68659](https://github.com/openai/codex/pull/68659) 的快照在五秒门槛前显示 `Running hook`，到门槛时显示 `Running hook (5s)`。有多个可见 Hook 时，计时取其中运行最早的一项，从 Hook 实际开始算。标签显示的是等待了多久，不能单凭这一行确定命令是否已经超时、成功或把当前动作拦下。稳定版未出现秒数时，先按原有设置排查，不必为一个显示差异换成预发行。

## 在临时项目复核等待、超时和失败

适合已经能登录 CLI 并使用自己编写的 Hook 的维护者。在只用于测试的本地 Git 仓库里，按[官方 Hooks 文档](https://learn.chatgpt.com/docs/hooks)新建 `.codex/hooks.json`，只放一个 `UserPromptSubmit` 命令。以下练习使用 macOS 或 Linux 的 `sleep`，不会修改项目或访问网络：

```json
{
  "hooks": {
    "UserPromptSubmit": [
      {"hooks": [{"type": "command", "command": "sleep 7", "timeout": 12}]}
    ]
  }
}
```

用 `/hooks` 检查并只信任这条自己编写的测试命令，然后提交一条不含私有数据的短提示。下列是**预期**，不是本文运行结果：等待片刻后命令自行退出；在包含对应提交的 TUI 构建中，状态跨过门槛后出现耗时。将超时调短、重新加载并核对信任状态，可以和主动退出的情况对照。测试后移除临时 Hook；不要为诊断关闭工作仓库的审批或安全规则。

## 要反馈时，先确认这一版能采到什么

上游 [#68684](https://github.com/openai/codex/pull/68684) 会为报告中的当前线程记录耗时达到门槛或失败的非内置 Hook，字段包括来源、持续时间、状态和退出码。它不是实时诊断页，也不代表其他线程和所有成功的短命令都会出现在报告里。手头的稳定版没有这些字段时，先记下版本、触发动作、运行时长和 Hook 来源；分享日志前检查是否夹带命令输出、私有路径或项目内容。

## 参考资料

- OpenAI [Hooks](https://learn.chatgpt.com/docs/hooks)和[反馈与日志](https://learn.chatgpt.com/docs/reference/troubleshooting)。
- [Codex Hooks 入门](../11-自动化与高级工作流/11-Codex-Hooks入门-hooks.json配置-信任审核与常用场景.md)、[插件打包与分发](../08-插件工作流/06-Codex插件开发入门-用plugin-creator打包并通过marketplace分发.md)、[Codex doctor 自检](../15-故障排查与常见问题/04-Codex-doctor自检-安装配置登录与网络排查.md)。
