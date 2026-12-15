---
id: chat-work-now-one-place-codex-boundary
title: "Chat 和 Work 合并后怎么选：用文件和网页任务判断何时需要单独打开 Codex"
seo_title: "Chat 和 Work 合并后怎么选：Codex 仍是独立工作面"
description: "2026-12-14 官方说明把 Work 标签里的工具带进普通 ChatGPT 对话。本文整理 Instant、自动升档、文件与网页操作、共享额度，以及什么时候仍应打开独立的 Codex 工作面。"
lede: "Chat 和 Work 可以在同一对话里完成更多任务，但 Codex 在桌面端仍是独立工作面；先看交付物和验收方式，再决定入口。"
url: /guides/chat-work-now-one-place-codex-boundary
status: draft
section: guides
category: A-getting-started
topic: 认识、安装与环境
content_type: 解释
source_tag: 官方功能
entry_tags: [ChatGPT, App, Codex]
difficulty: 基础
order: 9
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-15
date_modified: 2026-12-15
verified_on: 2026-12-15
official_ref: https://learn.chatgpt.com/docs/whats-new/chat-and-work
keywords: [Chat 和 Work, ChatGPT Instant, Codex 共享额度, ChatGPT 文件, 网页操作]
related: [chat-work-he-codex-zen-me-xuan, codex-chatgpt-shared-usage-limits, usage-limits-credits]
howto: false
faq:
  - q: Chat 和 Work 现在是不是完全合并了？
    a: Work 标签里的工具现在可以在普通 ChatGPT 对话中使用，但 Codex 在 ChatGPT 桌面端仍是独立工作面。两者能力有重叠，不是所有入口和界面都变成同一个产品。
  - q: Instant 对话会消耗 ChatGPT 与 Codex 的共享额度吗？
    a: 官方说明 Instant 文本回复不从共享 allowance 扣除；如果自动切换到更高推理或生成图片，该步骤会计入。具体剩余量和重置时间在 Settings → Usage 查看。
---

# Chat 和 Work 合并后怎么选：用文件和网页任务判断何时需要单独打开 Codex

> 核对依据：OpenAI [Chat and Work are now in one place](https://learn.chatgpt.com/docs/whats-new/chat-and-work)（2026-12-14）和 [Use ChatGPT](https://learn.chatgpt.com/docs/use-chatgpt)（2026-12-15 核对）。没有登录账号、创建文件或执行网页操作；示例是验收设计，不是实测结果。

## 这篇文章适合谁

这篇文章写给已经在使用 ChatGPT 或 Codex，却发现 Work 里的工具出现在普通对话后，不确定该不该切换入口的读者。

## 一句话结论：Chat 和 Work 可在同一对话完成更多事，但 Codex 仍是独立的开发工作面

2026 年 12 月 14 日的官方更新把原来 Work 标签里的工具带进普通 ChatGPT 对话。你可以从一个问题开始，再创建文件或在网页上采取行动；不需要为了每个阶段都切换模式。

但这不等于 Codex 消失了。官方同时写明，Codex 在 ChatGPT 桌面端仍然独立。要修改项目文件、运行开发工具、查看 diff 或执行测试，仍应优先选 Codex。

## 这次到底改了什么

官方更新包含三点：

- **普通对话可使用 Work 工具**：同一 ChatGPT 对话可以从问答继续到创建文件、建站或网页操作。
- **Instant 可以自动升档**：可以从 Instant 开始，让 ChatGPT 在复杂任务时自动切换到更高推理，或在输入框选择模型和推理级别。
- **Codex 保持独立**：桌面端仍会以不同界面呈现 ChatGPT 和 Codex；Codex 更适合直接看代码和技术细节。

此次更新于 web、desktop、mobile 面向 Plus、Pro、Business 分批开放；Enterprise 从 beta 开始，管理员可以决定哪些角色获得访问。分批开放意味着同一套餐的两个账号不一定同时看到相同入口。

## Instant、自动升档与 Medium 以上的文件和网页能力

官方说明中，Instant 适合快速开始。需要更复杂工作时，ChatGPT 可以自动切换到更高推理，或者提示你决定是否升档。自己选择时，可以在输入框点模型名称并移动推理级别滑块。

在 Medium 或更高推理级别，ChatGPT 可以创建和编辑云端文件，并用内置浏览器在网页上采取行动。这里说的是 ChatGPT 的 Work 能力，不要把“可以操作网页”误写成能访问你本地项目、运行本机测试或修改 Git 工作区。

## 什么时候继续用 Codex

判断不要先看职业，而要看交付物：

| 目标 | 更合适的入口 | 验收重点 |
|---|---|---|
| 问一个问题、比较选项、先写一版草稿 | Chat | 回答是否准确、范围是否合适 |
| 做报告、文件或网页上的工作成果 | ChatGPT / Work 能力 | 文件内容、页面状态和可审阅结果 |
| 修改仓库、运行命令、写测试、审查 PR | Codex | diff、命令输出、测试和人工复核 |

如果任务既要研究又要改代码，可以拆成两段：先在 ChatGPT 中形成可审阅的需求或资料，再把明确的仓库修改交给 Codex。不要因为入口合并，就跳过 Git 基线、权限审批和测试。

## 三个可验收的任务拆分例子

**整理资料并生成报告**：在 ChatGPT 中让它读取资料、形成报告和文件；验收引用、文件结构和结论。

**改一个本地网页**：在 Codex 中打开项目，先要求只读检查，再修改文件并运行测试；验收 diff 和浏览器效果。

**研究后接入 API**：在 ChatGPT 中先澄清 API 约束和接口契约，再让 Codex 在项目里实现，最后用测试和真实响应验收。密钥不要放进对话或仓库。

## 共享额度和边界

Plus、Pro、Business 现在共享 ChatGPT 与 Codex 的 usage allowance。官方说明 Instant 文本回复不从该额度扣除；如果 ChatGPT 自动切换到更高推理或生成图片，该步骤会计入。打开 **Settings → Usage** 查看剩余量与重置时间。

这条规则不代表 ChatGPT 和 Codex 共享同一个本地工作区、登录状态或权限。需要本地项目、终端和开发工具时，仍要在 Codex 对应入口里配置并检查环境。

## 逐步开放、套餐和边界

本文只写官方更新明确的范围。没有看到功能入口时，先更新客户端并检查账号套餐、工作区管理员设置和地区开放情况；不要用截图或他人的按钮推断自己的账号已经开通。

网页操作、文件生成和本地代码修改都应使用不同的验收标准。尤其是会发送、发布、删除或产生费用的操作，先要求预览，再由人确认。

## 参考资料

- [Chat and Work are now in one place](https://learn.chatgpt.com/docs/whats-new/chat-and-work)
- [Use ChatGPT](https://learn.chatgpt.com/docs/use-chatgpt)
- [Pricing](https://learn.chatgpt.com/docs/pricing)

## 相关阅读

- [Chat、ChatGPT Work 和 Codex 怎么选](./04-Chat-Work和Codex怎么选.md)
- [Codex 和 ChatGPT 用量合并](../10-配置模型与权限安全/20-Codex和ChatGPT用量合并-12月起共用额度按token计算.md)
- [Codex 用量额度怎么看](../10-配置模型与权限安全/08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)
