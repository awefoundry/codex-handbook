---
id: codex-chatgpt-shared-usage-limits
title: ChatGPT 与 Codex 共用额度已落地：按 Settings → Usage 查看，Instant 文本不计入
seo_title: Codex 与 ChatGPT 共用额度：Settings → Usage 与 Instant 规则
description: OpenAI 已明确 Plus、Pro 和 Business 的 ChatGPT 与 Codex 共用 usage allowance。本文按 2026-12-14 官方更新整理 Settings → Usage、Instant 文本例外、自动升档和生成图片的计量边界；套餐细节以当前定价页为准。
lede: Plus、Pro、Business 的 ChatGPT 和 Codex 现在共用一份额度；打开 Settings → Usage 查看剩余量和重置时间，Instant 文本回复不从这份额度扣除。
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
    a: 官方暂未说明。帮助文章只说按 token 计算，消耗多少取决于模型和任务，没有给出各套餐的 token 数。
  - q: Free、Go、Enterprise、Edu 也适用这条更新吗？
    a: 2026-12-14 的官方更新明确点名 Plus、Pro、Business。其他套餐是否完全适用，仍应以当前定价页和工作区说明为准，本文不扩展官方未点名的范围。
  - q: Instant 对话会计入合并后的额度吗？
    a: Instant 文本回复不从共享 usage allowance 扣除；如果自动切换到更高推理或生成图片，该步骤会计入。
---

# ChatGPT 与 Codex 共用额度已落地：按 Settings → Usage 查看，Instant 文本不计入

> 本文在线版：[codexguide.io/guides/codex-chatgpt-shared-usage-limits](https://codexguide.io/guides/codex-chatgpt-shared-usage-limits)

> 核对依据：OpenAI [Chat and Work are now in one place](https://learn.chatgpt.com/docs/whats-new/chat-and-work)（2026-12-14）和 [Pricing](https://learn.chatgpt.com/docs/pricing)（2026-12-15 核对）。本文更新了旧稿中“尚未公布生效日”的表述；没有登录账号或实际查看 Usage 页面，因此不编造截图和具体余额。

已经同时用 ChatGPT 和 Codex 的 Plus、Pro、Business 用户，现在需要按共享 allowance 理解两边的消耗。官方更新已给出查看入口和 Instant 例外；其他套餐的细节仍按当前定价页和工作区说明核对。

这篇只讲帮助文章宣布的合并规则，以及现在能做的准备。现行的 5 小时窗口、每周限制、Fast 倍率和 credits，见 [用量额度怎么看](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)。

## 先看结论

Plus、Pro、Business 的 ChatGPT 与 Codex 现在共用一份 usage allowance。模型和任务越重，消耗越多；Instant 文本回复不从该 allowance 扣除。ChatGPT 自动切换到更高推理或生成图片时，该步骤会计入。

打开 Settings → Usage 可以查看剩余量和重置时间。用完后按账号和套餐支持情况等待重置、升级或使用 credits；具体 credits 资格和价格以定价页为准。

官方更新没有给出每个套餐固定的 token 总数，也没有承诺所有其他套餐都按同一规则处理。5 小时窗口、每周限制和 Fast 倍率的当前说明，继续看[用量额度怎么看](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)。

## 哪些套餐写进了原文

帮助文章的原句是：Starting in December, Plus, Pro, and Business plans’ usage allowance will be shared across ChatGPT and Codex.

点名的是这三档。Free、Go、Enterprise、Edu 是否受这次合并影响，官方暂未说明。

定价页在 2026-11-01 仍写：ChatGPT Work and Codex are included in your ChatGPT Free, Go, Plus, Pro, Business, Edu, or Enterprise plan。同一页还有一句现行说明：ChatGPT Work and Codex share usage。这句说的是现在的 Work 和 Codex 共用用量，页面上没有 Starting in December，也没有把 Instant 排除在这次合并之外的那句话。两页要分开读。

定价页还写：Usage limits are shared with other agentic features once pricing for those features is effective. This currently includes ChatGPT for Excel on Plus and Pro。这是另一条已经生效的共用范围，不是帮助文章里的 12 月变更。

## 按 token 计算是什么意思

帮助文章把 token 定义成模型处理和生成的信息单位。用掉多少额度，取决于所选模型和所做的任务。更高级的模型、更复杂的任务，一般用得更多。

文章没有给出「一次普通任务等于多少 token」或「某套餐一共多少 token」。这些数字官方暂未说明。

定价页仍保留现行估算，而且写明这些估算不是固定的消息条数上限：Plus 和 Standard Business 有一张按模型列出的、每 5 小时本地消息数量区间；Pro 目前没有 5 小时限制；每周限制可能仍然适用。本地消息和云端任务共用套餐额度。这些是定价页上的现行规则。帮助文章没有说 12 月合并之后这张表还在不在，所以不能把表现在的区间写成合并后的 token 配额。

邮件（见下一节）同样只说用量取决于模型和任务，更高级的模型和更复杂的任务用得更多，没有给数字。

## Instant 不计入

帮助文章写：Instant chat will not draw from your usage.

[Hacker News 50321622](https://news.ycombinator.com/item?id=50321622) 在 2026-11-01 贴出一封署名为 The OpenAI team 的邮件，对应的句子是：Unlimited Instant is included in your plan and will not draw from your usage.

两处一致的范围是 Instant 对话不从额度里扣。邮件没有定义 Instant 覆盖哪些入口、有没有公平使用上限以外的例外。帮助文章也没有展开。超出这两句的细节，官方暂未说明。

## 在哪里看合并后的额度和重置时间

帮助文章和那封邮件都写：合并后的剩余额度和重置时间在 Settings → Usage。

2026-11-01 这篇帮助文章描述的是即将发生的界面。本环境没有 ChatGPT 桌面端或手机，打不开合并后的 Usage 页，所以这里不配图。旧的用量页不能用来代表合并之后的画面。

现行额度仍然可以在定价页说的 usage dashboard 里看；Codex CLI 会话里可以用 `/status` 看剩余限制。这两处是现在的入口。合并完成之前，Settings → Usage 里实际显示什么，以你自己账号上的页面为准。

额度已经用完、模型提示容量不足时，排查顺序见 [模型容量不足与额度重置](../15-故障排查与常见问题/01-Codex模型容量不足与额度重置排查.md)。

## 用完以后

帮助文章给出三条路：

1. 等额度重置。
2. 升级套餐。
3. 购买 credits，继续使用符合条件的功能。

邮件用了同一组选择。哪些功能可以用 credits 续上，帮助文章写的是 eligible features，没有在这篇里逐项列表。定价页对现行规则写得更具体：Plus 和 Pro 触达用量上限后可以购买 credits；带灵活定价的 Business、Edu、Enterprise 可以购买工作区 credits；所有用户也可以改用 API key 跑额外的本地会话，按 API 价格计费。这些是定价页上的现行说法。12 月合并之后 credits 的购买入口是否变化，官方暂未说明。

## 现在可以做的准备

帮助文章把消耗和「模型 + 任务」绑在一起。在合并日公布之前，能做的是把现在已经写进定价页的省额度办法用起来，并选适合任务的模型。模型怎么配、推理强度怎么选，见 [模型怎么选](./01-Codex模型怎么选-推理强度Low-Medium-High有什么区别.md)。

定价页《What can I do to make my usage limits last longer?》列出的现行建议是：

- 把提示写精确，去掉不必要的上下文。
- 只提供相关文件，能缩小来源或日期范围时就缩小。
- 写明读者、格式和长度，把必做和可选改进分开。
- 控制 `AGENTS.md` 的体积；大项目可以用嵌套的 `AGENTS.md` 决定注入多少上下文。
- 少挂不需要的 MCP 服务器。每个 MCP 服务器都会给消息增加上下文。

这些是现行定价页的建议，不是帮助文章对 12 月新额度给出的计算公式。

多开账号不会把额度加总。切换账号不合并账单和订阅，见 [多账号切换](../01-安装与首次使用/16-Codex多账号切换-手机端双账号与CLI用CODEX_HOME分开登录.md)。用多个账号轮换来绕过额度，不在官方说明里，本文不写做法。

## 当前仍要按页面核对的边界

| 问题 | 当前写法 |
|---|---|
| 每个套餐有多少 token | 2026-12-14 更新没有给出固定总数，消耗仍取决于模型和任务 |
| Free、Go、Enterprise、Edu 是否完全适用 | 更新明确点名 Plus、Pro、Business；其他套餐按当前定价页和工作区说明核对 |
| 5 小时窗口、每周窗口和 Fast 倍率 | 这是另一组用量规则，见[用量额度怎么看](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)，不要从共享 allowance 更新推断它们已取消 |
| Instant 的例外 | 文本回复不计入；自动升档和图片步骤会计入 |

## 常见问题

**现在去哪里看剩余量？** 打开 Settings → Usage，查看剩余量和重置时间。本文没有登录账号，未提供截图。

**共享 allowance 更新是否取消 5 小时和每周限制？** 不能这样推断。5 小时、每周限制和 Fast 倍率仍按当前用量文章核对，官方 2026-12-14 更新没有宣布它们统一取消。

**ChatGPT 聊天和 Codex 写代码是两个桶还是一个桶？** 对官方明确点名的 Plus、Pro、Business，是同一份 usage allowance；Instant 文本回复不计入，自动升档或生成图片会计入。

## 参考资料

- [Chat and Work are now in one place](https://learn.chatgpt.com/docs/whats-new/chat-and-work)（OpenAI，2026-12-14 核对）
- [Pricing](https://learn.chatgpt.com/docs/pricing)（OpenAI，2026-12-15 核对）
- [Codex 用量额度怎么看](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)
