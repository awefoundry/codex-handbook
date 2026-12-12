---
id: codex-gpt-6-3-astra
title: "Codex 用 GPT-6.3 Astra：在模型选择器或 /model 里切换，CLI 0.177.3 起成为内置默认模型，用量约为 GPT-6.2 Astra 的 3 倍，并支持直接理解音频和视频"
seo_title: "Codex 用 GPT-6.3 Astra：切换方法、0.177.3 默认模型、用量与音频视频"
description: "OpenAI 发布 GPT-6.3 Astra，并在 ChatGPT 和 Codex 面向 Plus、Pro、Business、Edu、Enterprise 推出。本文按官方发布文、What's new、Models、Pricing 和 Codex CLI 0.177.3 发布说明，说明在 Codex 里怎么切换、0.177.3 起为什么它成为内置默认模型、用量提高 3 倍怎么理解、音频和视频怎么交给它，以及 Persistent mode 去哪里看。"
lede: "难题交给 GPT-6.3 Astra，日常编码继续用 GPT-6.2 Sol。先在模型选择器或 /model 里确认它出现了，再看用量和音频、视频的计法。"
url: /guides/codex-gpt-6-3-astra
status: published
section: guides
category: F-config-model-security
topic: 配置、模型与权限
content_type: 解释
source_tag: 官方功能
entry_tags: [App, CLI, ChatGPT Work]
difficulty: 基础
order: 36
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-12
date_modified: 2026-12-12
verified_on: 2026-12-12
tested_cli_version: 0.177.3
models: [gpt-6.3-astra, gpt-6.2-astra, gpt-6.2-sol]
official_ref: https://learn.chatgpt.com/docs/whats-new/gpt-63-astra
keywords: [Codex GPT-6.3 Astra, gpt-6.3-astra, Codex CLI 0.177.3 默认模型, GPT-6.3 Astra 用量, Codex 音频视频输入]
related: [codex-gpt-6-2-astra-sol, model-reasoning-effort, usage-limits-credits, codex-persistent-mode-gpt-6-3-astra]
howto: false
faq:
  - q: 模型选择器里没有 GPT-6.3 Astra 怎么办？
    a: 官方写明 GPT-6.3 Astra 正在逐步推出，以模型选择器或 CLI 的 /model 里能看到的为准。OpenAI 团队成员在 X 上建议更新桌面端或 CLI 以获得访问。企业工作区还要看管理员的模型设置，从 GPT-6.3 Astra 起，同一模型系列里能用上一版的角色，才会在预览结束后自动获得新版本。
  - q: CLI 0.177.3 把 GPT-6.3 Astra 设为默认模型，我的会话就一定会用它吗？
    a: 发布说明写的是它成为内置模型目录的默认模型。你在 config.toml 里写了 model，或者这个账号、工作区还看不到它，就以实际选择为准。本文在未登录的 0.177.3 里只看了内置目录，没有发模型请求。
  - q: 「用量提高 3 倍」是指 GPT-6.3 Astra 更费额度吗？
    a: 不是。官方发布文写的是把 Plus、Pro、Business 用户的 GPT-6.3 Astra 用量提高到 GPT-6.2 Astra 的 3 倍。Pricing 页上 Plus 和 Standard Business 每 5 小时本地消息估算，GPT-6.3 Astra 是 18–150，GPT-6.2 Astra 是 6–50。
  - q: 在 Codex 里怎么把视频或音频交给 GPT-6.3 Astra？
    a: 发布文只写了把视频或音频录音放进对话，再向 Astra 提问。Codex 各入口附加音频、视频文件的具体操作，官方文档目前没有单独说明，本文不写未核实的步骤。
---

# Codex 用 GPT-6.3 Astra：在模型选择器或 /model 里切换，CLI 0.177.3 起成为内置默认模型，用量约为 GPT-6.2 Astra 的 3 倍，并支持直接理解音频和视频

> 本文在线版：[codexguide.io/guides/codex-gpt-6-3-astra](https://codexguide.io/guides/codex-gpt-6-3-astra)

> 核对依据：2026-12-12 打开的 OpenAI 发布文 [Introducing GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra)、ChatGPT Learn 的 [What's new：GPT-6.3 Astra](https://learn.chatgpt.com/docs/whats-new/gpt-63-astra)（页面标注 December 11, 2026）、[Models](https://learn.chatgpt.com/docs/models)、[Pricing](https://learn.chatgpt.com/docs/pricing)、[Speed](https://learn.chatgpt.com/docs/agent-configuration/speed)、[Workspace model availability](https://learn.chatgpt.com/docs/enterprise/workspace-model-availability)，以及 GitHub Release [rust-v0.177.3](https://github.com/openai/codex/releases/tag/rust-v0.177.3)。同一天 npm 上 `@openai/codex` 的 `latest` 是 `0.177.3`。在 Linux x86_64、未登录的 `codex-cli 0.177.3` 里看了 `codex debug models` 输出的内置目录，没有登录，没有发模型请求，没有打开桌面端或 TUI。没有新增图片。

这篇写给已经在用 Codex，想知道 GPT-6.3 Astra 怎么切过去、默认模型变了没有、额度会怎么变的人。上一版 Astra 和 Sol 的搭配见 [Codex 用 GPT-6.2 Astra 和 Sol](./29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md)，模型与推理强度的基础见 [Codex 模型怎么选](./01-Codex模型怎么选-推理强度Low-Medium-High有什么区别.md)。

## 先说结论

- **是什么**：OpenAI 把 GPT-6.3 Astra 称为面向最难工作的新旗舰模型。What's new 写它是目前在编码、视觉设计和数据分析上能力最强的模型，并且第一次能直接理解音频和视频。
- **什么时候发布**：What's new 页面标注 December 11, 2026。按 OpenAI 新闻源的发布时间，是北京时间 2026-12-12 03:00。
- **谁能用**：发布文写，从发布当日起在 ChatGPT 和 Codex 面向 Plus、Pro、Business、Edu、Enterprise 用户推出，API 名称是 `gpt-6.3-astra`。Pricing 页写，它和 GPT-6.2 Sol 在 Plus、Pro、Business、Enterprise、Edu 上可用于网页、手机、桌面的 ChatGPT Work，以及 Codex app 和 CLI；正在推出期间，以模型选择器或 CLI `/model` 里能看到的为准。
- **默认模型**：Codex CLI 0.177.3 的发布说明写，GPT-6.3 Astra 成为内置模型目录的默认模型，并在 Amazon Bedrock 和 Google Vertex AI 上可用。
- **用量**：官方写，Plus、Pro、Business 用户的 GPT-6.3 Astra 用量提高到 GPT-6.2 Astra 的 3 倍。Pricing 页的 5 小时本地消息估算也是约 3 倍。
- **新模式**：随它一起推出的 Persistent mode 在 [Codex Persistent mode 怎么用](../11-自动化与高级工作流/18-Codex-Persistent-mode怎么用-GPT-6.3-Astra开启无穷按钮-persistent与goal及Resting等待.md) 单独说明。

## 在 Codex 里切换到 GPT-6.3 Astra

What's new 写：在 Codex 里，用 app 的模型选择器，或在 CLI 里用 `/model` 选择。

### 桌面端

Models 页的桌面端说明是：在 ChatGPT 桌面端的 Work 或 Codex 里，用输入框下方的模型和推理控件选择可用模型，并调整推理强度。如果看到的是 Power 滑杆，打开 **Advanced** 再选具体模型，例如 GPT-6.3 Astra。

### CLI

Models 页的 CLI 说明是：交互会话里用 `/model` 切换模型或调整推理强度；如果列表里有 GPT-6.3 Astra，可以用下面的命令启动会话：

```bash
codex -m gpt-6.3-astra
```

Developer commands 里 `/model` 的步骤举例是：复杂的调试任务选 GPT-6.3 Astra，日常编码选 GPT-6.2 Sol。

如果想让它成为本地默认模型，可以在 `config.toml` 里写 `model = "gpt-6.3-astra"`。本文没有改过这个字段，也没有在登录状态下确认它会生效。

### 看不到 GPT-6.3 Astra 时

- 官方多处都写它正在推出，能不能用，看选择器或 `/model` 里有没有。
- OpenAI 团队成员 @thsottiaux 在 X 上写 “Update the desktop app or CLI to get access”。这是社交平台上的说明，更新后仍然看不到，就以账号实际显示为准。
- 受管理工作区的访问取决于工作区模型设置。Workspace model availability 写，从 GPT-6.3 Astra 起，预览期和发布时的默认访问取决于模型系列：已有系列的新版本标准预览期为一周，发布时只给能用这个系列任一旧版本的角色；新系列的第一个模型预览期为两周，发布时给所有角色。页面举例：能用 GPT-6.2 Astra 的角色，在预览结束后会自动获得 GPT-6.3 Astra；只能用 Sol 的角色不会。

Pricing 的 Feature availability 和 Models 详情卡列出的 Codex 入口是 app 和 CLI，没有点名 IDE 扩展。扩展里能不能选到它，以扩展的模型切换器为准。

## CLI 0.177.3：内置默认模型改为 GPT-6.3 Astra

GitHub Release rust-v0.177.3 发布于 2026-12-11T23:26:08Z，即北京时间 2026-12-12 07:26，不是预发布。发布说明只有两项变化：

- 新功能：GPT-6.3 Astra 成为内置模型目录的默认模型，并在 Amazon Bedrock 和 Google Vertex AI 上可用。
- 修复：在 Bedrock 和 Vertex AI 上隐藏不支持的 Persistent 推理选项，在 Vertex AI 上隐藏 Fast mode。

同一天官方更新日志里还有 0.176.1 和 0.177.1 两个补丁版，条目里只列了完整变更链接，没有写具体变化。

本文在 Linux x86_64、未登录的 0.177.3 上运行 `codex debug models`，内置目录里 `gpt-6.3-astra` 排在第 1 位，推理档位里多了一档 `persistent`，输入类型列出 text、image、audio。对照 0.177.0 的内置目录，第 1 位是 `gpt-6.2-sol`。这只说明内置目录的顺序，不代表你登录后的账号一定会默认选它。

Bedrock 和 Vertex AI 这边，发布说明只写了「可用」。2026-12-12 打开的 Amazon Bedrock 文档，支持模型列表里还没有 GPT-6.3 Astra；Vertex AI 文档让你向管理员询问项目 ID、模型名和位置。本文不写这两处的模型 ID，接入时以管理员提供的名称和当时的文档为准。发布说明里的修复项也说明，这两个平台上不支持 Persistent 推理选项。

## 和 GPT-6.2 Astra、GPT-6.2 Sol 怎么分工

Models 页的推荐是：

- 如果 GPT-6.3 Astra 出现在模型选择器里，用它做代码、应用或研究中要求高的工作。在 Codex 里，可以让它跨服务追踪一个 bug、修复并测试改动。
- 日常编码、写作和跨多个来源的工作，选 GPT-6.2 Sol。
- GPT-6.1 Terra 适合写作、视觉理解和 computer use；Luna 适合目标明确、可重复的任务。

推理强度方面，Models 页建议 GPT-6.3 Astra 先用 **Light**（配置里写 `low`）做一遍快速尝试。

| 你手上的任务 | 可以先试 |
| --- | --- |
| 跨服务排查 bug、复杂迁移、需要长时间推理的改动 | GPT-6.3 Astra |
| 日常改代码、写文档、整理多个来源 | GPT-6.2 Sol |
| 需要在一次请求里连续做几个阶段 | GPT-6.3 Astra，并考虑 [Persistent mode](../11-自动化与高级工作流/18-Codex-Persistent-mode怎么用-GPT-6.3-Astra开启无穷按钮-persistent与goal及Resting等待.md) |

GPT-6.2 Astra 仍在 Models 和 Pricing 的列表里，Pricing 的 5 小时估算和 credits 单价表都有它。它和 GPT-6.3 Astra 的差别，可以先看下一节的用量数字。

## 用量与额度

官方发布文写：为了让更多人在更多工作里用上前沿模型，Plus、Pro、Business 用户的 GPT-6.3 Astra 用量提高到 GPT-6.2 Astra 的 3 倍。

Pricing 页的数字与之一致。Plus 和 Standard Business 每 5 小时本地消息估算：

| 模型 | Plus | Standard Business |
| --- | --- | --- |
| GPT-6.3 Astra | 18–150 | 18–150 |
| GPT-6.2 Astra | 6–50 | 6–50 |
| GPT-6.2 Sol | 17–180 | 17–180 |

Pricing 写明这是估算，不是固定条数上限，云端任务可能更吃额度。

credits 单价（Standard 速度，每 100 万 token）：

| 模型 | 输入 | 缓存输入 | 输出 |
| --- | --- | --- | --- |
| GPT-6.3 Astra | 200 credits | 10 credits | 1,000 credits |
| GPT-6.2 Astra | 200 credits | 10 credits | 1,000 credits |

按美元用量计费时，Pricing 写 GPT-6.3 Astra 和 GPT-6.2 Astra 都是每 100 万 token 输入 8 美元、缓存输入 0.40 美元、输出 40 美元。发布文写 API 价格与 GPT-6.2 Astra 相同，数字一致。

Fast 倍率：Pricing 的 Fast 表里，GPT-6.3 Astra 的套餐内含用量和 credits / PAYG 都是 2 倍。Speed 页写 Fast 可用于 GPT-6.3 Astra 和 GPT-6.2 Sol。Ultrafast 的倍率表里没有 GPT-6.3 Astra。

还有两点容易漏看：

- Pricing 的脚注写，没有灵活定价的 Enterprise 和 Edu，多数功能的按席位限制与 Plus 相同，但 GPT-6.3 Astra 的用量限制在这些套餐上不同。具体数字页面没有给出。
- Long-running work 写，Persistent mode 在某些任务上会明显多用 token，可能更快碰到用量限制。

5 小时与每周限制怎么读，见 [Codex 用量额度怎么看](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)。

## 音频和视频输入

发布文写，Astra 第一次能直接感知动作和声音。以前模型要借助工具分析录音，例如转写语音或抽取视频帧；GPT-6.3 Astra 可以把声音直接作为 token 处理，捕捉转写可能漏掉的语气变化和背景声音。视频里，它能看到静态帧里不明显的动作，并理解声音和画面动作如何对应。

What's new 补充：它可以分析录音里的语音、音乐和背景声，例如语气变化或两人同时说话；在视频里跟踪跨帧的运动，并把听到的内容和画面上发生的事对上。

在 ChatGPT 和 Codex 里怎么开始，发布文只给了一句：把视频或音频录音放进去，再向 Astra 提问。Codex 桌面端、CLI 和 IDE 扩展各自怎么附加音频或视频文件，官方文档目前没有单独的说明页。图片的附加方式见官方 Image inputs 文档，但那一页只讲图片，不要直接套到音频和视频上。

计费按输入 token 算。Pricing 写：GPT-6.3 Astra 的音频和视频使用输入 token；视频里抽取的帧按图片输入计；处理的音频按每秒 20 个输入 token 计；没有单独的视频费用。

0.177.3 的内置目录里，`gpt-6.3-astra` 的输入类型列出 text、image、audio，没有单列 video。这是目录数据，不改变上面 Pricing 对视频计费的说法。

## 上下文窗口

Models 页的详情卡写，GPT-6.3 Astra 在 Codex 的默认上下文是 272,000 token。同一页写，要在 Codex 里加大 GPT-6.3 Astra 或 GPT-6.2 Sol 的上下文窗口，在 `config.toml` 里设置 `model_context_window`，两款都最多支持 872,000 token。0.177.3 内置目录里 `gpt-6.3-astra` 的 `context_window` 是 272000，`max_context_window` 是 872000，与文档一致。本文没有改过这个字段。

## 新能力概览

What's new 列出 GPT-6.3 Astra 擅长的方向：

- **网页设计**：网站风格更有辨识度，布局能更自然地适配手机到桌面的不同屏幕。
- **软件工程**：遵循团队写代码和测试代码的模式，更擅长自己推进问题，并判断什么时候需要你介入。
- **视频和动画**：动作更自然，场景更贴近分镜，节奏和镜头细节更好控制。
- **3D 设计与工程**：更理解复杂装配里零件如何配合，能用仿真结果改进设计。
- **金融分析**：复杂的财务建模更可靠。
- **研究和报告**：可以利用文档、图片和录音里的证据；有更多时间研究开放问题时，能比较不同解释并重新检查假设。

Persistent mode 让 GPT-6.3 Astra 在一次请求上工作数小时，自己检查进度、尝试不同方法，不必等你再发提示。开启方法、`/persistent` 与 `/goal` 的关系、Resting 等待，见 [Codex Persistent mode 怎么用](../11-自动化与高级工作流/18-Codex-Persistent-mode怎么用-GPT-6.3-Astra开启无穷按钮-persistent与goal及Resting等待.md)。

## 常见问题

**更新了 CLI，为什么还是看不到 GPT-6.3 Astra？**
它在逐步推出，版本只是条件之一。以模型选择器或 `/model` 里的列表为准；受管理工作区还要看管理员的模型设置。

**它成了默认模型，会影响我已经写好的配置吗？**
发布说明说的是内置模型目录。`config.toml` 里显式写了 `model` 的配置，以你写的为准。本文没有在登录状态下比较升级前后的默认选择。

**Bedrock 或 Vertex AI 上能用 Persistent mode 吗？**
0.177.3 的修复项是在 Bedrock 和 Vertex AI 上隐藏不支持的 Persistent 推理选项。按这条说明，这两个平台上不要期待能选到 Persistent。

## 相关阅读

- [Codex Persistent mode 怎么用](../11-自动化与高级工作流/18-Codex-Persistent-mode怎么用-GPT-6.3-Astra开启无穷按钮-persistent与goal及Resting等待.md)
- [Codex 用 GPT-6.2 Astra 和 Sol](./29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md)
- [Codex 模型怎么选](./01-Codex模型怎么选-推理强度Low-Medium-High有什么区别.md)
- [Codex 用量额度怎么看](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)

## 参考资料

- [Introducing GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra)
- [What's new：GPT-6.3 Astra](https://learn.chatgpt.com/docs/whats-new/gpt-63-astra)（December 11, 2026）
- [Models](https://learn.chatgpt.com/docs/models)
- [Pricing](https://learn.chatgpt.com/docs/pricing)
- [Speed](https://learn.chatgpt.com/docs/agent-configuration/speed)
- [Long-running work](https://learn.chatgpt.com/docs/long-running-work)
- [Workspace model availability](https://learn.chatgpt.com/docs/enterprise/workspace-model-availability)
- [Codex CLI rust-v0.177.3](https://github.com/openai/codex/releases/tag/rust-v0.177.3)
