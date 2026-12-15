---
id: codex-chatgpt-shared-usage-limits
title: ChatGPT 与 Codex 共用额度已落地：按 Settings → Usage 查看，Instant 文本不计入
seo_title: Codex 与 ChatGPT 共用额度：Settings → Usage 与 Instant 规则
description: OpenAI 公告将 Plus、Pro 和 Business 纳入 ChatGPT 与 Codex 的共享额度。本文按 2026-12-14 官方更新整理 Settings → Usage、Instant 文本例外、自动升档和生成图片的计量边界；套餐细节以当前定价页为准。
lede: Plus、Pro、Business 账号启用共享额度后，可在 Settings → Usage 查看剩余量和重置时间。Instant 文本回复不扣除这份额度。
url: /guides/codex-chatgpt-shared-usage-limits
status: published
section: guides
category: F-config-model-security
topic: 配置、模型与权限
content_type: 解释
source_tag: 官方功能
entry_tags: [Chat, App, CLI]
difficulty: 基础
order: 20
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-11-01
date_modified: 2026-12-15
verified_on: 2026-12-15
official_ref: https://learn.chatgpt.com/docs/whats-new/chat-and-work
keywords: [Codex ChatGPT 用量合并, Codex 共享额度, Codex 用量按 token 计算, ChatGPT Codex usage limits, Codex 12 月用量变化]
related: [usage-limits-credits, model-at-capacity-usage-reset, model-reasoning-effort, codex-switch-multiple-accounts]
faq:
  - q: 现在去哪里查看共用额度？
    a: 打开 Settings → Usage 查看剩余量和下次重置时间。2026-12-14 的官方更新没有给出每个套餐固定的 token 总数，具体消耗仍取决于模型和任务。
  - q: Plus、Pro、Business 各有多少 token？
    a: 官方没有公布各套餐固定的 token 总数。实际消耗取决于模型与任务。
  - q: Free、Go、Enterprise、Edu 也适用这条更新吗？
    a: 2026-12-14 的官方更新明确点名 Plus、Pro、Business。其他套餐是否完全适用，仍应以当前定价页和工作区说明为准，本文不扩展官方未点名的范围。
  - q: Instant 对话会计入合并后的额度吗？
    a: 启用共享额度后，Instant 文本回复不扣除这份额度。切换到更高推理或生成图片的步骤会计入。
---

# ChatGPT 与 Codex 共用额度已落地：按 Settings → Usage 查看，Instant 文本不计入

> 本文在线版：[codexguide.io/guides/codex-chatgpt-shared-usage-limits](https://codexguide.io/guides/codex-chatgpt-shared-usage-limits)

> 核对依据：OpenAI [Chat and Work are now in one place](https://learn.chatgpt.com/docs/whats-new/chat-and-work)（2026-12-14）和 [Pricing](https://learn.chatgpt.com/docs/pricing)（2026-12-15 核对）。没有登录账号或查看 Usage 页面。

## 哪些账号适用

2026 年 12 月 14 日的官方更新将 Plus、Pro、Business 纳入共享额度。Chat 和 Work 的新界面在网页、桌面和移动端分批推送。定价页以套餐已启用共享额度为适用条件，实际额度以账号的 Usage 页面为准。

公告未把 Free、Go、Enterprise 或 Edu 纳入此条规则。Enterprise 可以参加统一界面的 beta，套餐用量仍以定价页和工作区说明为准。5 小时窗口、每周限制和 Fast 倍率，见[用量额度怎么看](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)。

## 按 token 计算是什么意思

Token 是模型处理和生成信息的单位。用量取决于模型、推理级别、工具、上下文和任务等因素。定价页列出部分套餐的任务量估算和超额计费费率，公告没有公布各套餐固定的 token 总数。

## Instant 文本不扣共享额度

套餐启用共享额度后，Instant 的文本回复不扣除这份额度。ChatGPT 切换到更高推理或生成图片时，相应步骤会计入，即使对话从 Instant 开始。触达共享额度上限后，仍可用 Instant 做文本对话。

## 在哪里看剩余量和重置时间

打开 **Settings → Usage** 查看账号的剩余量和下次重置时间。定价页也链接了 [Codex 用量页](https://chatgpt.com/codex/settings/usage)。

额度已经用完、模型提示容量不足时，排查顺序见 [模型容量不足与额度重置](../15-故障排查与常见问题/01-Codex模型容量不足与额度重置排查.md)。

## 用完以后

额度用完后可以等待重置。符合条件的 Plus、Pro 用户可购买 credits，采用灵活定价的 Business、Edu、Enterprise 可按工作区规则购买 credits。额外的本地 Codex 会话也可使用 API key，按独立的 API 价格计费。

## 怎么减少消耗

按任务选择模型和推理强度，见[模型怎么选](./01-Codex模型怎么选-推理强度Low-Medium-High有什么区别.md)。

定价页《What can I do to make my usage limits last longer?》列出的现行建议是：

- 把提示写精确，去掉不必要的上下文。
- 只提供相关文件，能缩小来源或日期范围时就缩小。
- 写明读者、格式和长度，把必做和可选改进分开。
- 控制 `AGENTS.md` 的体积；大项目可以用嵌套的 `AGENTS.md` 决定注入多少上下文。
- 少挂不需要的 MCP 服务器。每个 MCP 服务器都会给消息增加上下文。

多开账号不会把额度加总。切换账号不合并账单和订阅，见 [多账号切换](../01-安装与首次使用/16-Codex多账号切换-手机端双账号与CLI用CODEX_HOME分开登录.md)。用多个账号轮换来绕过额度，不在官方说明里，本文不写做法。

## 当前仍要按页面核对的边界

| 问题 | 当前写法 |
|---|---|
| 每个套餐有多少 token | 2026-12-14 更新没有给出固定总数，消耗仍取决于模型和任务 |
| Free、Go、Enterprise、Edu 是否完全适用 | 更新明确点名 Plus、Pro、Business；其他套餐按当前定价页和工作区说明核对 |
| 5 小时窗口、每周窗口和 Fast 倍率 | 这是另一组用量规则，见[用量额度怎么看](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)，按套餐的现行说明核对 |
| Instant 的例外 | 文本回复不计入；自动升档和图片步骤会计入 |

## 常见问题

**现在去哪里看剩余量？** 打开 Settings → Usage，查看剩余量和重置时间。本文没有登录账号，未提供截图。

**共享额度更新是否取消 5 小时和每周限制？** 这些限制仍按套餐的定价页说明核对。

**ChatGPT 聊天和 Codex 写代码是两个桶还是一个桶？** Plus、Pro、Business 中已启用共享额度的账号共用一份额度。Instant 文本回复不从中扣除，升档或生成图片的步骤会计入。

## 参考资料

- [Chat and Work are now in one place](https://learn.chatgpt.com/docs/whats-new/chat-and-work)（OpenAI，2026-12-14 核对）
- [Pricing](https://learn.chatgpt.com/docs/pricing)（OpenAI，2026-12-15 核对）
- [Codex 用量额度怎么看](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)
