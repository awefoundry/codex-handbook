---
id: codex-persistent-mode-gpt-6-3-astra
title: "Codex Persistent mode 找不到 ∞ 按钮怎么办：桌面端、CLI 与 IDE 的 /goal 有什么不同"
seo_title: "Codex Persistent mode：GPT-6.3 Astra ∞ 按钮与 /persistent"
description: "Persistent mode 默认关闭，入口在 ChatGPT 桌面的 Settings > General：打开后选 GPT-6.3 Astra，再在推理滑块旁点 ∞。桌面端斜杠命令里 /goal 和 /persistent 在支持的模型上都会打开 Persistent mode，不可用时 /goal 启动 Goal mode；CLI 和 IDE 的官方说明只写用 /goal 启动 Goal mode。本文按 2026-12-29 的官方文档讲清各端入口、开关与按钮状态、Resting 等待与停滞怎么区分、怎么回到普通任务，以及哪些只是历史记录。"
lede: "Persistent mode 的 ∞ 不在模型列表里，而在 ChatGPT 桌面的模型选择器里：先在设置打开 Persistent mode，再选 GPT-6.3 Astra。CLI 和 IDE 的官方写法只有 /goal；Resting 是两次检查之间不耗模型 token 的等待，不等于卡住。"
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
date_modified: 2026-12-29
verified_on: 2026-12-29
tested_cli_version: 0.177.3
models: [gpt-6.3-astra]
official_ref: https://learn.chatgpt.com/docs/long-running-work
keywords: [Codex Persistent mode, Codex 持久模式, /persistent, GPT-6.3 Astra Persistent, Codex Resting, Codex /goal]
related: [codex-goal-mode-long-running-work, codex-long-task-collaboration-workflow, codex-gpt-6-3-astra, usage-limits-credits]
howto: false
faq:
  - q: "Persistent mode 默认是开着的吗？"
    a: "不是。Long-running work 写明 Persistent mode 默认关闭。先在 ChatGPT 桌面端 Settings > General 打开 Persistent mode，模型选择器里才会出现 ∞ 按钮。"
  - q: "打开了开关还是找不到 ∞ 按钮怎么办？"
    a: "先确认选的是 GPT-6.3 Astra，并且这个模型对当前账号可用。官方步骤是先打开设置里的开关，再选 GPT-6.3 Astra，然后点推理滑块旁的 ∞。文档没有给出按钮的其它排障步骤，界面以你当前版本为准。"
  - q: "/goal 和 /persistent 有什么区别？"
    a: "桌面端斜杠命令文档写，支持的模型上 /goal 和 /persistent 都会打开 Persistent mode，在任一命令后面写请求即可。Persistent mode 不可用时，/goal 启动 Goal mode。"
  - q: "CLI 和 IDE 里能开 Persistent mode 吗？"
    a: "官方文档没有写 CLI 或 IDE 的 Persistent mode 开启步骤，只写了在交互式 CLI 会话和 IDE 扩展对话里用 /goal 启动 Goal mode。文档没说它们一定不支持 Persistent mode，本文也不替它下这个结论；按官方写出的 /goal 操作即可。"
  - q: "界面显示 Resting 是卡住了吗？"
    a: "不是。官方写，显示 Resting 时 Codex 在两次检查之间等待，不消耗模型 token；它会自己恢复，并在检查变化、处理变化时使用 token。Resting 不等于全程免费，也不是停滞的证明。"
  - q: "怎么让 Persistent mode 停下来、回到普通任务？"
    a: "官方文档没有单独的退出命令或按钮说明。文档写的相关事实是：Persistent mode 默认关闭，设置开关控制模型选择器里的 ∞，选择器显示 Persistent 就表示处于该模式；Goal mode 则可以在进度条上暂停、恢复、编辑或清除目标。要让它别继续迭代，可以在对话里明确告诉它停止，但这属于给模型的指令。"
---

# Codex Persistent mode 找不到 ∞ 按钮怎么办：桌面端、CLI 与 IDE 的 /goal 有什么不同

> 本文在线版：[codexguide.io/guides/codex-persistent-mode-gpt-6-3-astra](https://codexguide.io/guides/codex-persistent-mode-gpt-6-3-astra)

> 核对依据：2026-12-29 重读 ChatGPT Learn [Long-running work](https://learn.chatgpt.com/docs/long-running-work) 和桌面端 [Slash commands](https://learn.chatgpt.com/docs/reference/slash-commands)；[What's new：GPT-6.3 Astra](https://learn.chatgpt.com/docs/whats-new/gpt-63-astra) 和 OpenAI 发布文 [Introducing GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra) 是 2026-12-12 的首轮背景，继续保留。`tested_cli_version: 0.177.3` 是 2026-12-12 在 Linux x86_64、未登录的 `codex-cli 0.177.3` 上查看 `codex debug models` 内置目录的历史记录，不是 2026-12-29 的实测；本次没有重新运行 CLI。没有登录桌面端，没有打开 Persistent mode，没有跑过长任务。文档里的插图没有下载，本文没有配图。

Persistent mode 的入口不在模型列表里，而在 ChatGPT 桌面端的模型选择器：先在设置里打开开关，再选 GPT-6.3 Astra，然后点推理滑块旁的 **∞**。CLI 和 IDE 的官方文档只写了 `/goal`。同一个 `/goal`，在桌面端和 CLI、IDE 上的官方解释还不一样：理解这一点，比背命令更重要。

## 先说结论

Long-running work 对 Persistent mode 的定义是：让 Codex 持续朝着你的目标工作；当它看到可以改进的地方，可以继续迭代，不必等你再发提示。

- **默认关闭。** Persistent mode is off by default。桌面端在 `Settings > General` 打开后，模型选择器里会加上 ∞ 按钮。
- **入口按端不同。** 桌面端明确写了设置开关、GPT-6.3 Astra 和 ∞ 按钮；CLI 和 IDE 的官方部分只写 `/goal` 启动 Goal mode。
- **桌面端的 `/goal` 和 `/persistent` 在支持的模型上都会打开 Persistent mode。** 不可用时 `/goal` 启动 Goal mode。
- **Resting 是等待，不是停滞。** 两次检查之间不消耗模型 token；检查变化、处理变化时仍会用 token。
- **会更费 token。** 官方写某些任务会明显多用 token，可能更早碰到用量限制。开启后推理强度固定。

## 辨端和模型

2026-12-29 的官方文档对四个入口写的是这样：

| 入口 | 官方怎么写 | 你该按哪种做 |
| --- | --- | --- |
| ChatGPT 桌面端 | Long-running work 的 Persistent mode 一节写了 `Settings > General` 开关，选 GPT-6.3 Astra，点推理滑块旁的 ∞ | 按下面的「开关按钮状态」做 |
| Codex CLI | CLI 部分只写：在交互式 Codex CLI 会话里输入 `/goal` 启动 Goal mode | 用 `/goal` |
| IDE 扩展 | IDE 部分只写：在 IDE 扩展对话里输入 `/goal`，为当前工作区启动 Goal mode | 用 `/goal` |
| ChatGPT 网页 | 网页部分只写长任务建议：用更高的 reasoning、在同一个对话里继续、改约束 | 文档没有写网页端的 Persistent 开关 |

两个别混为一谈的页面：

- **Slash commands 是桌面端的参考，不是 CLI 命令表。** 页面写的是 “Reference for slash commands in the ChatGPT desktop app”，里面同时列了 `/goal` 和 `/persistent`。CLI 的命令看 Developer commands；Long-running work 的 CLI 部分只讲了 `/goal` 启动 Goal mode。
- **模型目录不是入口。** 2026-12-12 在 0.177.3 的内置目录里看到 `gpt-6.3-astra` 的推理档位里有一档 `persistent`；当天 0.177.3 的发布说明还提到，在 Bedrock 和 Vertex AI 上隐藏不支持的 Persistent 推理选项。这是模型目录和发布说明层的记录，**不说明 CLI 或 IDE 里用什么命令开启**，也不能拿来断言 CLI「一定支持」或「一定不支持」Persistent mode。

模型方面，Long-running work 的开启步骤用 GPT-6.3 Astra 举例，讲 `/persistent` 和 `/goal` 时写的是 “On supported models”。Slider 旁边会不会出现 ∞，还要看你的账号里这个模型是否可用。官方没有给出「支持模型」的完整名单，本文不补。

## 开关按钮状态

桌面端按 Long-running work 的 Get started 一共四步：

1. 在 ChatGPT 桌面端打开 **Settings > General**，打开 **Persistent mode**。这一步会把 ∞ 按钮加到模型选择器里。
2. 回到对话，打开输入框下方的模型选择器，选择 **GPT-6.3 Astra**。
3. 点推理滑块旁的 **∞** 按钮。选择器会显示 **Persistent**。
4. 描述你希望 Codex 完成什么，然后发送。

几个状态的含义：

| 你看到的状态 | 官方文档的含义 |
| --- | --- |
| 设置里的 Persistent mode 是关的 | 默认状态。∞ 按钮还没有加进模型选择器 |
| 打开开关、选了 GPT-6.3 Astra，推理滑块旁出现 ∞ | 可以点它进入 Persistent mode |
| 选择器显示 **Persistent** | 当前处于 Persistent mode |
| 推理强度显示固定 | *Reasoning effort is fixed while Persistent mode is active.* 开启期间推理强度固定 |
| 选择器里没有 ∞ | 先确认选的是 GPT-6.3 Astra、模型对你的账号可用；其它情况以你当前 App 版本为准 |

官方在这一步旁边的插图说明是：点推理滑块旁的 ∞ 按钮，为 GPT-6.3 Astra 打开 Persistent mode。它没有写按钮在什么情况下隐藏，也没有给对应的排障菜单。所以「设置开了却看不到 ∞」时，能照做的只有：确认模型是 GPT-6.3 Astra、确认这个模型在账号里可用。ChatGPT Learn 的 [Models](https://learn.chatgpt.com/docs/models) 页还补了一条桌面端 Codex 的操作：打开输入框下面的模型与推理控制；如果你看到的是 Power 滑块，打开 Advanced 才能选具体模型或推理强度。

## 各端 /goal

**ChatGPT 桌面端**的 Slash commands 页面列了两个命令：

| 命令 | 说明（文档原文） |
| --- | --- |
| `/goal` | Turn on Persistent mode on supported models or start Goal mode. |
| `/persistent` | Turn on Persistent mode on supported models. |

同一页的 `/goal` 一节写：支持的模型上，`/goal` 和 `/persistent` 都会打开 Persistent mode，在任一命令后面输入你的请求；Persistent mode 不可用时，`/goal` 启动 Goal mode——一个 ChatGPT 会一直追踪到完成、暂停或需要更多输入为止的目标。Goal 运行期间，输入框上方会出现进度条，可以暂停、恢复、编辑目标文字或清除目标。

**Codex CLI**：Long-running work 写的是，在交互式 Codex CLI 会话里输入 `/goal` 启动 Goal mode；在同一个会话里继续追问，就能引导工作或要一个状态更新。官方 CLI 部分没有写 `/persistent`，也没有写 Persistent mode 的开启步骤。

**IDE 扩展**：在 IDE 扩展的对话里输入 `/goal`，为当前打开的工作区启动 Goal mode；在同一个对话里继续，就能一边跑一边引导任务。

把三端放在一起：

| | 桌面端（支持的模型） | 桌面端（Persistent mode 不可用） | CLI | IDE 扩展 |
| --- | --- | --- | --- | --- |
| 输入 `/goal` | 打开 Persistent mode | 启动 Goal mode | 启动 Goal mode | 启动 Goal mode |
| 输入 `/persistent` | 打开 Persistent mode | 文档未写 | 文档未写 | 文档未写 |

关于 CLI 和 IDE，结论只有一句：**官方写出来的入口是 `/goal`，启动的是 Goal mode。** 官方没有写它们的 Persistent mode 开启步骤，也没有说它们一定不支持 Persistent mode；本文不补一句「CLI 绝对不行」或「CLI 其实能开」。至于 `/goal` 里的目标怎么写、Goal mode 怎么暂停和恢复，见 [Codex 使用 Goal 模式运行长任务](./08-Codex使用Goal模式运行长任务.md)。

## 区分等待和停滞

Persistent mode 可以在 Codex 等待新输入时让任务保持打开。官方建议告诉 Codex 三件事：**检查什么、有变化时做什么、什么时候停。**

界面显示 **Resting** 时，官方给的解释是：

> 出现 Resting 时，Codex 在两次检查之间等待，不消耗模型 token。它会自己恢复，并在检查变化、处理变化时使用 token。

拆开说：

- **Resting 是等待，不是停滞的证明。** 文档只说它在两次检查之间等待；它自己会恢复。
- **Resting 期间不耗模型 token，不等于整个任务免费。** 每次检查变化、处理变化都要用 token。
- **只有 Resting 被官方定义过。** 文档没有定义其它状态，也没有给「停滞」的判定标准、超时时间或恢复步骤。别只凭一个标签下结论，也别把它当成任务失败的证据。
- **你没告诉它等什么，它也不知道该等什么。** 官方说要把检查对象、变化后的动作和停止条件写清楚。

可以照着写的请求（示例，按官方那三点组织）：

```text
每隔一段时间检查 docs/review.md 里有没有新的修改意见。有新意见时按意见修改对应章节，并在文件末尾记录改了什么。docs/review.md 里出现「审阅结束」时停止。
```

如果你怀疑它「一直没动静」，能看的只有这些：界面上的状态文字、最后一次活动的时间、约定的检查对象有没有变化、有没有新产物（文件改动、回复、提交）。这些都没变时，不要默认它卡住或已经失败；官方文档对其它情况没有给出判断依据。

## 适合什么任务

Long-running work 建议，当你希望 Codex 连续完成任务的多个阶段、而不用你逐个启动时，用 Persistent mode。文档给的例子：

- **多阶段迁移**：把一个 React Native 应用重写成两个原生应用（Android 用 Kotlin，iOS 用 Swift），Codex 可以以现有应用为参照，按功能逐个完成迁移。在 Persistent mode 里，它可以根据对其中一个功能的反馈继续做迁移的其余部分，而不必等下一轮提示。
- **等待新输入**：你在 ChatGPT Space 的页面里审阅时，Codex 可以检查新评论、按你的要求修改，并在每个讨论串里回复；两次评论之间它等你，不需要你再发提示。
- **视觉迭代**：3D 场景里可以写清观看者应该看到什么，把创作决定留给 Codex。改变相机角度可能露出需要更多细节的区域；它检查渲染、调整几何或光照，再渲染一次看效果。官方还给了同一请求的两个结果：讲解 Navier–Stokes 方程证明的动画，Persistent mode 下约 25 分钟，Ultra mode 下约 7 分钟。这是文档展示的一次对比，不代表你任务的耗时。

运行中你也可以直接引导它。官方说，Persistent mode 帮助 Codex 在很长的对话里始终围绕最初的目标；你插话时，它可以吸收反馈，然后在同一轮里回到没做完的工作。例如它正在修一个 bug 时，你问原因，它可以解释发现了什么，再继续修。

**Ultra 和 Persistent mode 不是一回事。** Models 页把 Ultra 描述为超出单代理、用子代理加速可拆分的复杂工作，并说在桌面端用 Codex 时，如果看到 Power 滑块，要打开 Advanced 选具体模型或推理强度；同一页也提到 GPT-6.3 Astra 要跨多个阶段自主推进时用 Persistent mode。Persistent mode 讲的是让 Codex 在更长时间里持续推进同一个目标，两者解决的问题不同。

## 回到普通任务

**官方没有单独写「退出 Persistent mode」的按钮或命令。** 能确认的是这些：

- Persistent mode **默认关闭**；桌面端 `Settings > General` 的开关决定 ∞ 按钮在不在模型选择器里。
- 选择器显示 **Persistent** 就表示处在 Persistent mode；∞ 是推理滑块旁的一档，开启期间推理强度固定。
- Long-running work 在 `/persistent` 与 `/goal` 一节写 “There’s no separate goal to manage”：Persistent mode 下没有单独要管理的目标；文档在这里没有给出 Goal 进度条那种目标管理步骤。
- **Goal mode** 的管理方式不一样：进度条上可以暂停、恢复、编辑目标文字，或清除目标。
- 你的权限和审批照旧。Long-running work 写，你平时的权限和审批仍然适用，开启 Persistent mode 不会放宽沙箱或审批。

所以：

- 想回到普通的一轮一答，最直接的办法是不选 ∞、不用 `/persistent`，回到普通推理档位再发消息。这是按官方的按钮描述做出来的推断——文档没有给这一步命名。
- 想在设置里彻底关掉，就关掉 `Settings > General` 里的 Persistent mode 开关；官方没有写关掉它会不会影响已经在跑的任务。
- 已经在跑、想让它别继续迭代，可以在对话里明确告诉它停止；这是给模型的指令，不是官方提供的开关。
- 用 Goal mode 的，在进度条上清除目标即可（pause 只是暂停）。

## 权限与用量

- **权限和审批不变。** Persistent mode 不会给 Codex 更大的权限；需要越过边界的操作，仍按原来的规则停下来等你。怎么收权限，见 [权限、沙箱与审批](../02-核心概念与任务方法/06-权限沙箱与审批-什么时候放行什么时候收紧.md)。
- **会更耗 token。** 官方写 Persistent mode 在某些任务上会明显多用 token，你可能更快碰到用量限制。用量与 credits 见 [Codex 用量额度怎么看](../10-配置模型与权限安全/08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)。
- **官方评测只作背景。** 发布文给过两项内部评测：每个问题最多 24 小时，在最初提出时尚未解决的数学研究难题上，Persistent mode 下得分 78.5%、max effort 下 67.3%；在 KernelGen 1P 基准上，Persistent mode 下 76.5%、max effort 下 60.8%。这些是官方评测结果，不是对你任务的承诺。

## 常见问题

**打开了 Settings 里的开关，为什么选择器里没有 ∞？**
先确认选的是 GPT-6.3 Astra，并且这个模型在你的账号里可用。文档的步骤是先开设置里的开关，再选 GPT-6.3 Astra，然后点 ∞。其它界面差异以你的 App 版本为准。

**桌面端 `/persistent` 和 `/goal` 哪个好？**
在支持的模型上两者都会打开 Persistent mode；Persistent mode 不可用时 `/goal` 会启动 Goal mode。文档说在任一命令后面输入请求即可。

**CLI 里打 `/goal` 会开 Persistent mode 吗？**
CLI 的官方说明只写：在交互式会话里输入 `/goal` 启动 Goal mode。文档没有把 CLI 的 `/goal` 描述成 Persistent mode 的入口。

**Resting 很久了，是不是卡住了？**
官方只说明 Resting 是两次检查之间的等待：不耗模型 token，会自己恢复，检查和动作时用 token。官方没有给停滞的判断标准；看你约定的检查对象、最近活动和产物，别只凭这个标签下结论。

**什么任务不适合？**
几分钟就能做完的小改动，或者目标还没定下来的任务，不需要让它长时间自己迭代。它会多用 token，先把完成标准写清楚再决定。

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
