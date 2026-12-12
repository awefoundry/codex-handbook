---
id: codex-persistent-mode-gpt-6-3-astra
title: "Codex Persistent mode 怎么用：给 GPT-6.3 Astra 打开 ∞ 按钮，让它在一次请求里连续工作数小时，分清 /persistent、/goal 和 Resting 等待"
seo_title: "Codex Persistent mode：GPT-6.3 Astra ∞ 按钮与 /persistent"
description: "GPT-6.3 Astra 带来了 Codex 的 Persistent mode，让模型在一次请求里持续工作数小时，自己检查进度、换方法，不必每一步都等你再发提示。本文按官方 Long-running work 文档和 GPT-6.3 Astra 发布说明，讲清桌面端怎么打开、∞ 按钮在哪里、/persistent 和 /goal 是什么关系、Resting 等待是什么意思、为什么会更耗 token，以及什么任务适合用。"
lede: "Persistent mode 默认关闭。先在 Settings > General 打开，再选 GPT-6.3 Astra，点推理滑块旁的 ∞。看到 Resting 时它在等下一次检查，不消耗模型 token。"
url: /guides/codex-persistent-mode-gpt-6-3-astra
status: published
section: guides
category: H-automation
topic: 自动化与多任务协作
content_type: 教程
source_tag: 官方功能
entry_tags: [App]
difficulty: 进阶
order: 18
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-12
date_modified: 2026-12-12
verified_on: 2026-12-12
tested_cli_version: 0.177.3
models: [gpt-6.3-astra]
official_ref: https://learn.chatgpt.com/docs/long-running-work
keywords: [Codex Persistent mode, Codex 持久模式, /persistent, GPT-6.3 Astra Persistent, Codex Resting]
related: [codex-goal-mode-long-running-work, codex-long-task-collaboration-workflow, codex-gpt-6-3-astra, usage-limits-credits]
howto: false
faq:
  - q: Persistent mode 默认是开着的吗？
    a: 不是。Long-running work 写明 Persistent mode 默认关闭。要先在 ChatGPT 桌面端的 Settings > General 里打开 Persistent mode，模型选择器里才会出现 ∞ 按钮。
  - q: /goal 和 /persistent 有什么区别？
    a: 桌面端的斜杠命令文档写，支持的模型上 /goal 和 /persistent 都会打开 Persistent mode，在任一命令后面写上请求即可。Persistent mode 不可用时，/goal 启动 Goal mode。Long-running work 还写，原来的 /goal 流程靠轮次之间的提醒继续未完成的工作。
  - q: 界面显示 Resting 是卡住了吗？
    a: 不是。Long-running work 写，显示 Resting 时，Codex 在两次检查之间等待，不消耗模型 token。它会自己恢复，并在检查变化和处理变化时使用 token。
  - q: CLI 里怎么打开 Persistent mode？
    a: 目前官方文档只在桌面端部分写了 Persistent mode 的开启步骤。Long-running work 的 CLI 和 IDE 部分仍写用 /goal 启动 Goal mode，CLI 的 Developer commands 没有列出 /persistent。本文不写 CLI 的开启步骤。
---

# Codex Persistent mode 怎么用：给 GPT-6.3 Astra 打开 ∞ 按钮，让它在一次请求里连续工作数小时，分清 /persistent、/goal 和 Resting 等待

> 本文在线版：[codexguide.io/guides/codex-persistent-mode-gpt-6-3-astra](https://codexguide.io/guides/codex-persistent-mode-gpt-6-3-astra)

> 核对依据：2026-12-12 打开的 ChatGPT Learn [Long-running work](https://learn.chatgpt.com/docs/long-running-work)、桌面端 [Slash commands](https://learn.chatgpt.com/docs/reference/slash-commands)、CLI [Developer commands](https://learn.chatgpt.com/docs/developer-commands?surface=cli)、[What's new：GPT-6.3 Astra](https://learn.chatgpt.com/docs/whats-new/gpt-63-astra)，以及 OpenAI 发布文 [Introducing GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra)。在 Linux x86_64、未登录的 `codex-cli 0.177.3` 里只看了 `codex debug models` 的内置目录。没有登录桌面端，没有打开 Persistent mode，没有跑过长任务。文档里的插图没有下载，本文没有配图。

这篇写给手上有一件要跨多个阶段、又不想每做完一步就回来催一次的任务的人。GPT-6.3 Astra 本身的切换和用量见 [Codex 用 GPT-6.3 Astra](../10-配置模型与权限安全/36-Codex用GPT-6.3-Astra-切换方法-CLI-0.177.3默认模型-3倍用量与音频视频理解.md)，原来的 Goal mode 见 [Codex 使用 Goal 模式运行长任务](./08-Codex使用Goal模式运行长任务.md)。

## 先说结论

Long-running work 对 Persistent mode 的定义是：让 Codex 持续朝着你的目标工作；当它看到可以改进的地方时，可以继续迭代，不必等你再发提示。

OpenAI 发布文写，Persistent mode 随 GPT-6.3 Astra 在 Codex 和 Responses API 中推出。它给 Astra 的时间，比它通常会花的更多，即使在 max effort 下也是如此；它可以独立工作数小时，有时超过一天，质疑自己的假设，并用每次尝试学到的东西改进下一次。

和 Goal mode 放在一起看：

| | Goal mode | Persistent mode |
| --- | --- | --- |
| 适合的模型 | Persistent mode 不可用时，`/goal` 启动 Goal mode | What's new 和 Long-running work 的开启步骤都以 GPT-6.3 Astra 为例 |
| 怎么继续 | 原来的 `/goal` 流程靠轮次之间的提醒继续未完成的工作 | 可以在同一轮里根据对一个功能的反馈继续做迁移的其余部分 |
| 管理方式 | 进度条可以暂停、继续、编辑或清除目标 | 文档写 “There's no separate goal to manage” |
| 入口 | 桌面端、CLI、IDE 扩展 | 开启步骤目前只写在桌面端部分 |

## 开启前要知道的三件事

1. **默认关闭**。Long-running work 写 Persistent mode is off by default。
2. **需要支持的模型**。What's new 的开启说明是：在 ChatGPT 桌面端选择 **GPT-6.3 Astra**，再点推理滑块旁的 ∞ 按钮。Long-running work 在讲 `/persistent` 和 `/goal` 时用的是 “On supported models”（支持的模型上）。
3. **会多用 token**。Long-running work 写，Persistent mode 在某些任务上会明显多用 token，你可能更快碰到[用量限制](../10-配置模型与权限安全/08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)。What's new 也写 Persistent mode can use substantially more tokens。

另外，开启后推理强度是固定的。Long-running work 写：Reasoning effort is fixed while Persistent mode is active。

## 桌面端开启步骤

按 Long-running work 的 Get started：

1. 在 ChatGPT 桌面端打开 **Settings > General**，打开 **Persistent mode**。这一步会把 ∞ 按钮加到模型选择器里。
2. 回到对话，打开输入框下方的模型选择器，选择 **GPT-6.3 Astra**。
3. 点推理滑块旁的 ∞ 按钮。选择器会显示 **Persistent**。
4. 描述你希望 Codex 完成什么，然后发送。

官方在这一步旁边的插图说明是：点推理滑块旁的 ∞ 按钮，为 GPT-6.3 Astra 打开 Persistent mode。

发布文只写了一句 “You can enable persistent mode in your Codex settings”，具体位置以 Long-running work 的 Settings > General 为准。

## `/persistent` 与 `/goal`

桌面端的 Slash commands 页面已经列出两个相关命令：

| 命令 | 说明（文档原文） |
| --- | --- |
| `/goal` | Turn on Persistent mode on supported models or start Goal mode. |
| `/persistent` | Turn on Persistent mode on supported models. |

同一页的 `/goal` 一节写：支持的模型上，`/goal` 和 `/persistent` 都会打开 Persistent mode，在任一命令后面输入你的请求；Persistent mode 不可用时，`/goal` 启动 Goal mode。

Long-running work 对两者差别的解释是：原来的 `/goal` 流程靠轮次之间的提醒来恢复未完成的工作；在 Persistent mode 里，Codex 可以根据对一个功能的反馈采取行动，并在同一轮里继续迁移的其余部分。你可以继续输入 `/goal` 加上请求，没有单独需要管理的目标。

所以，如果你已经习惯用 `/goal`，在支持 Persistent mode 的模型上不必改习惯；差别在于背后的继续方式。Goal mode 原有的启动、暂停、恢复和完成标准写法，仍见 [Goal 模式一文](./08-Codex使用Goal模式运行长任务.md)。

## 长任务示例：按功能逐个迁移

Long-running work 建议，当你希望 Codex 连续完成任务的多个阶段、而不用你逐个启动时，使用 Persistent mode。

文档给的例子是：让 Codex 把一个 React Native 应用重写成两个原生应用，Android 用 Kotlin，iOS 用 Swift。Codex 可以以现有应用为参照，按功能逐个完成迁移。

What's new 的例子是：做游戏时，Astra 可以逐关试玩，把难度突然升高的地方磨平；做动画时，它可以多次渲染同一个场景，每次调整光照。文档的说法是，当你已经有明确目标时，这是让 Astra 负责反复试错的好办法。

写任务时，仍然要把结果、约束和验证写清楚。Goal 一文里的「结果、约束、验证」三要素同样适用，因为 Persistent mode 也会一直对着你给的目标做下去。

## 等待新输入：Resting

Persistent mode 可以在 Codex 等待新输入时让任务保持打开。Long-running work 建议告诉 Codex 三件事：检查什么、有变化时做什么、什么时候停止。

界面显示 **Resting** 时，Codex 在两次检查之间等待，不消耗模型 token。它会自己恢复，并在检查变化、处理变化时使用 token。

文档的例子是：你在 ChatGPT Space 的页面上审阅时，Codex 可以检查新评论，按你的要求修改，并在每个讨论串里回复。两次评论之间，它等你的下一轮修改，不需要你在对话里再发提示。

一个可以照着写的请求（示例，按文档的三点组织）：

```text
每隔一段时间检查 docs/review.md 里有没有新的修改意见。有新意见时按意见修改对应章节，并在文件末尾记录改了什么。docs/review.md 里出现「审阅结束」时停止。
```

等待期间不消耗模型 token，不等于整个任务免费。检查和处理变化时仍然使用 token。

## 视觉类迭代

Long-running work 写，对于 3D 场景，你可以说明观看者应该看到什么，把创作决定留给 Codex。改变相机角度可能露出需要更多细节的区域。Codex 可以检查渲染结果，调整几何或光照，再渲染一次，看这些改动放在一起效果如何。

文档还放了同一请求的两个结果：让 Codex 制作一段讲解 Navier–Stokes 方程证明的动画，Persistent mode 下大约用了 25 分钟，Ultra mode 下大约用了 7 分钟。这是文档展示的一次对比，不代表其他任务的耗时。

## 运行中纠偏

Long-running work 写，Persistent mode 帮助 Codex 在很长的对话里始终围绕最初的目标。你在运行中[引导 Codex](https://learn.chatgpt.com/docs/prompting#steering-and-queuing)时，它可以吸收你的反馈，并在同一轮里回到未完成的工作。

文档的例子是：Codex 正在修一个 bug 时，你问它 bug 是什么原因造成的，它可以解释发现了什么，然后继续修，不必等你再发提示。

## 权限与审批不变

Long-running work 在 Persistent mode 一节写：你平时的权限和审批仍然适用。打开 Persistent mode 不会放宽沙箱或审批。需要越过边界的操作，仍然按原来的规则停下来等你决定。权限怎么收，见[权限、沙箱与审批](../02-核心概念与任务方法/06-权限沙箱与审批-什么时候放行什么时候收紧.md)。

## CLI 和 IDE 的现状

- Long-running work 的 Persistent mode 说明只出现在桌面端部分。CLI 部分写：在交互式 Codex CLI 会话里输入 `/goal` 启动 Goal mode；IDE 部分写：在 IDE 扩展对话里输入 `/goal` 为当前工作区启动 Goal mode。
- CLI 的 Developer commands 和 Slash commands 页面没有列出 `/persistent`，`/goal` 的说明仍是设置、编辑、暂停、恢复、查看或清除任务目标。
- 0.177.3 的内置目录里，`gpt-6.3-astra` 的推理档位多了一档 `persistent`。这是目录数据，不说明 CLI 里用什么命令或选项开启。
- 0.177.3 的发布说明写，在 Bedrock 和 Vertex AI 上隐藏不支持的 Persistent 推理选项。

所以本文只写桌面端的开启步骤，不写 CLI 或 IDE 的开启步骤。

## 官方评测只作背景

发布文给了两项内部评测：每个问题最多 24 小时的条件下，GPT-6.3 Astra 在 Persistent mode 下，在一组最初提出时尚未解决的数学研究难题上得分 78.5%，max effort 下是 67.3%；在测试为定制 AI 硬件编写正确、高性能内核的 KernelGen 1P 基准上，得分 76.5%，max effort 下是 60.8%。这些是官方评测结果，不是对你的任务的承诺。

## 常见问题

**打开了 Settings 里的开关，为什么选择器里没有 ∞？**
先确认选择的是 GPT-6.3 Astra，并且这个模型在你的账号里可用。文档的步骤是先打开设置里的开关，再选 GPT-6.3 Astra，然后点 ∞。

**Persistent mode 和 Ultra 有什么区别？**
Models 页写，Ultra 模式超出单代理运行，用子代理加速可以拆分的复杂工作。Persistent mode 讲的是让 Codex 在更长时间里持续推进同一目标。两者解决的问题不同。

**什么任务不适合？**
几分钟就能做完的小改动，或者目标还没定下来的任务，不需要让它长时间自己迭代。它会多用 token，先想清楚完成标准再开。

## 相关阅读

- [Codex 使用 Goal 模式运行长任务](./08-Codex使用Goal模式运行长任务.md)
- [Codex 长任务工作流](./05-Codex长任务工作流.md)
- [Codex 用 GPT-6.3 Astra](../10-配置模型与权限安全/36-Codex用GPT-6.3-Astra-切换方法-CLI-0.177.3默认模型-3倍用量与音频视频理解.md)
- [Codex 用量额度怎么看](../10-配置模型与权限安全/08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)

## 参考资料

- [Long-running work](https://learn.chatgpt.com/docs/long-running-work)
- [Slash commands（桌面端）](https://learn.chatgpt.com/docs/reference/slash-commands)
- [Developer commands（CLI）](https://learn.chatgpt.com/docs/developer-commands?surface=cli)
- [What's new：GPT-6.3 Astra](https://learn.chatgpt.com/docs/whats-new/gpt-63-astra)
- [Introducing GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra)
- [Codex CLI rust-v0.177.3](https://github.com/openai/codex/releases/tag/rust-v0.177.3)
