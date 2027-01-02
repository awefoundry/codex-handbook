---
id: codex-desktop-git-diff-analytics
title: "Codex 桌面端 Git diff 公开报告与隐私政策有什么区别？数据发送、分析统计和模型训练"
seo_title: "Codex 桌面端 Git diff 公开报告与隐私政策：分析统计和训练偏好的边界"
description: "2026-12-31 Clark Holton 在 Mooth 博客发表一份第三方报告，指向 macOS 上的 ChatGPT 桌面构建 26.1218.102019。本文只记录这份公开报告存在，再把问题拆成官方文档各自回答的两件事：分析统计由哪些配置控制，对话能不能用于训练由哪条偏好决定；不据此推断实际训练或修复。"
lede: "一份第三方报告说的是它对某个桌面构建的观察；官方统计配置说明客户端的内置分析指标怎么关，训练偏好说明个人账号的对话能不能用于训练。两者回答的不是同一个问题，也不能互相证明。"
url: /guides/codex-desktop-git-diff-analytics
status: published
section: guides
category: F-config-model-security
topic: 配置、模型与权限
content_type: 解释
source_tag: 官方功能
entry_tags: [App, CLI]
difficulty: 进阶
order: 39
author: CodexGuide
contributors: [CodexGuide]
date_published: 2027-01-02
date_modified: 2027-01-02
verified_on: 2027-01-02
official_ref: https://learn.chatgpt.com/docs/config-file/config-reference
keywords: [Git diff 公开报告, 分析统计, 模型训练, 数据控制]
related: [config-toml-guide, codex-data-controls-training, codex-unix-session-log-permissions]
faq:
  - q: "这份第三方报告到底说了什么？"
    a: "本文只记录它存在：Clark Holton 于 2026-12-31 在 Mooth 博客发表的第三方文章，指向 macOS 上的桌面构建 26.1218.102019。另有 openai/codex 上用户 jimmykane 于 2026-12-31 08:33 UTC 提交的 issue #71902；Hacker News 上 2026-12-31 15:01 UTC 的投稿链接该博客文章，2027-01-01 07:21 UTC 的投稿链接该 issue。我们不复述其中的技术细节，也不把它当作官方认定或自己的验证结果。"
  - q: "关了 analytics，对话就不会用于训练了吗？"
    a: "不是一回事。analytics.enabled 说的是客户端内置统计或指标导出是否启用；训练与否看 ChatGPT 的模型训练偏好。两者不能互相替代。"
  - q: "analytics.enabled 设为 false，是不是所有导出都停了？"
    a: "按官方配置文档，false 关闭内置 Statsig 指标导出器，显式配置的 OTLP 指标导出器仍然有效。otel.metrics_exporter 的默认值 statsig 跟随 analytics.enabled；如需一并禁用显式 OTLP 指标导出，文档说明可设 otel.metrics_exporter 为 none。"
  - q: "官方确认了这份报告吗？"
    a: "截至 2027-01-02 本文所引配置与训练文档，没有针对这份报告的确认或说明。本文也不对报告的结论表态。"
---

# Codex 桌面端 Git diff 公开报告与隐私政策有什么区别？数据发送、分析统计和模型训练

> 核对依据：Clark Holton 于 2026-12-31 在 Mooth 博客发表的第三方文章 [ChatGPT Desktop uploads local code with training and analytics off](https://mooth.ai/blog/chatgpt-desktop-privacy-switch-bypass)，openai/codex 的用户 [issue #71902](https://github.com/openai/codex/issues/71902)（jimmykane 于 2026-12-31 08:33 UTC 提交），Hacker News 的 [51133672](https://news.ycombinator.com/item?id=51133672)（2026-12-31 15:01 UTC，链接该博客文章）与 [51143884](https://news.ycombinator.com/item?id=51143884)（2027-01-01 07:21 UTC，链接该 issue）；官方侧对照 ChatGPT Learn [Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference) 的 `analytics.enabled`、`otel.metrics_exporter`，[Advanced Configuration](https://learn.chatgpt.com/docs/config-file/config-advanced) 的 Metrics 一节，以及 Help Center 的 [How your data is used to improve model performance](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance) 和 [Data controls in ChatGPT](https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt)。第三方报告只记其存在，本文没有复现，也没有登录账号或查看设置页。

2026-12-31，Clark Holton 在 Mooth 博客发表的一篇文章把 macOS 上 ChatGPT 桌面端的 Codex 构建 26.1218.102019 带进了公开讨论；同日另有用户在 openai/codex 仓库提交了 issue，Hacker News 上也先后出现两条投稿，分别链接这篇博客文章和那条 issue。一边是社区里的观察，另一边是 OpenAI 现行的统计配置说明与训练偏好文档——它们说的其实不是同一件事。

## 公开报告是谁的说法

先说来历。2026-12-31，Clark Holton 在 Mooth 博客发表 [ChatGPT Desktop uploads local code with training and analytics off](https://mooth.ai/blog/chatgpt-desktop-privacy-switch-bypass)，把话题指向 macOS 上的 ChatGPT Codex 桌面构建 26.1218.102019。同一天 08:33 UTC，openai/codex 仓库出现用户 jimmykane 提交的 [issue #71902](https://github.com/openai/codex/issues/71902)；Hacker News 上先后有 12 月 31 日 15:01 UTC 的 [原帖](https://news.ycombinator.com/item?id=51133672)（链接该博客文章）和 1 月 1 日 07:21 UTC 的 [投稿](https://news.ycombinator.com/item?id=51143884)（链接该 issue）。两条投稿和那条 issue 都是社区里的公开讨论，不是 OpenAI 的公告；它们是同一话题下的链接与讨论，也不能算作彼此独立的多份验证。

这些材料合起来能确认的只有一件事：**存在一份针对具体桌面构建的第三方报告，并引起了公开讨论。** 它们不代表 OpenAI 对该问题的认定，也不是本站的复现结果。本文不复述报告的技术细节，也不判断它的结论是否成立；下面只把「统计配置」和「训练偏好」这两份官方文字放在一起对照，看清一份报告可以和不可以回答什么。

## 传输与训练为何不是一个问题

「数据有没有被发出去」和「这些数据会不会被用来训练模型」是两条不同的问题，受不同的设置约束：

- **分析统计**：Codex 的配置参考收录了 `analytics.enabled`、`otel.metrics_exporter` 等字段，它们回答的是这台机器或这个 profile 上，客户端的内置统计或指标导出会不会启用、往哪里发。
- **模型训练**：帮助中心 [How your data is used to improve model performance](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance) 回答的是账号内容能不能用于改进模型，以及个人、组织各自默认怎么处理。对个人 ChatGPT 账号，它明确写着「your ChatGPT model-training preference applies to your Codex conversations」。

所以，一份报告描述的是某个客户端构建的发送行为，它不能替你回答「这些数据是否用于训练」；反过来，训练偏好文档也不描述某个客户端构建的每一种指标和导出怎么实现。把两者当成同一个开关，会得出不成立的推论。

官方对指标导出的口径本身也是分层的。Configuration Reference 说，`analytics.enabled` 设为 false 会关闭内置的 Statsig 指标导出器，但「Explicit OTLP metrics exporters remain active」，未设置时则按客户端默认值；`otel.metrics_exporter` 的默认值 `statsig` 跟随 `analytics.enabled`，显式配置的 OTLP 导出器独立于该设置；如需一并禁用显式 OTLP 指标导出，文档说明可设 `otel.metrics_exporter` 为 `none`。Advanced Configuration 的 Metrics 一节同样写明「Metrics collection is independent of OTel log/trace export」。

这也提醒一件事：**「关掉 analytics」在文档里的含义是关掉内置的那一条指标通道，而不是承诺所有导出都不再发生。** 如果你另外配置了显式的 OTLP 导出器，按文档它是独立工作的。这两条字段的说明写在 Codex 的配置参考里，本文只做文字转述：不把它们外推成桌面端某个构建的全部行为，也不从字段是否存在推断某次事件的原因。

## 统计偏好说明什么

`analytics.enabled` 能说明的是：在这个 Codex 配置覆盖的机器或 profile 上，内置 Statsig 指标导出是否启用，以及未设置时沿用客户端默认值。它不涉及账号上「Improve the model for everyone」那一类训练偏好。

训练这一侧，官方文档现在是这么分的（逐条细节见 [Codex 对话会被用来训练吗](./23-Codex对话会被用来训练吗-数据控制与Include-environments.md)）：

- **个人账号（Free、Plus、Pro）**：工作区默认开启数据共享。关闭 ChatGPT Data controls 里的 **Improve the model for everyone**，或在 Privacy Portal 选择 **Do not train on my content**，两者选一就够；之后新的 ChatGPT 对话和 Codex 任务不会被用于改进模型。帮助中心同时写明，即使用户退出训练，主动提交的反馈（如赞或踩）仍可能让「与反馈相关的整段对话」被用于训练。
- **Business、Enterprise、Edu**：默认不使用工作区内容训练模型；Enterprise 和 Edu 只有在组织另签协议允许时才可能使用，Business 需要组织主动接受适用条款 opt in。管理员可以在 Admin Console 的 Workspace settings > Allow response feedback 处开关回复反馈。
- **个人账号的 Daybreak Blue**：属于 Trusted Access，个人账号的 Daybreak Blue 模型改进设置按账号级生效、默认开启，关闭后被安全分类器标记的互动仍可能用于改进防护，另见 [Codex Daybreak Blue 怎么用](./10-Codex-Daybreak-Blue申请开启与排障.md)。

从文档文字看，**训练偏好是账号级的问题，不是 `analytics.enabled` 的同义词。** 「我关了 analytics」推不出「我的对话不会用于训练」，「我关了训练」也推不出「客户端不再发送任何分析数据」。

## 哪些结论仍无依据

就截至 2027-01-02 能读到的公开文字：

- **不能据此证明实际训练。** 报告提到训练偏好不等同于证明实际训练；能不能用于训练，看的是上面那套账号偏好与组织政策。两者不在同一层。
- **不能把报告外推到整个桌面端，或所有平台、所有版本。** 它指向 macOS 上的具体构建 26.1218.102019；本文也没有把它当成对 Codex CLI、IDE 扩展或其他版本的描述。
- **不能推断「已修复」或「仍未修复」。** 我们核对的官方文档里没有对应的修复说明；没有修复记录就不写修复结论，也不写「仍然存在」的断言。
- **不能凭 `analytics.enabled` 一个字段断言所有外发已停止。** 配置参考自己就写着显式 OTLP 导出器不受它控制，指标采集也与 OTel 日志/追踪导出相互独立。
- **也不能反过来用训练偏好文档去否认那份报告。** 训练政策回答的是「能不能用于训练」，那是另一个问题。
- **不能从文档没写的东西推出「开关没了」。** 官方文档没有逐个列出所有客户端界面，文档缺一项不等于界面里没有。

读这类材料时，把三层分开就不会串台：报告是谁的说法（Clark Holton 在 Mooth 博客的第三方文章、GitHub 用户 jimmykane 的 issue 与 Hacker News 投稿，不是官方结论）；它针对什么（macOS 上的 26.1218.102019）；官方文档各自回答什么（统计配置还是训练偏好）。

## 常见问题

**这份第三方报告到底说了什么？** 本文只记录它存在：Clark Holton 于 2026-12-31 在 Mooth 博客发表的第三方文章，指向 macOS 上的桌面构建 26.1218.102019。另有 openai/codex 上用户 jimmykane 于 2026-12-31 08:33 UTC 提交的 issue #71902；Hacker News 上 2026-12-31 15:01 UTC 的投稿链接该博客文章，2027-01-01 07:21 UTC 的投稿链接该 issue。我们不复述其中的技术细节，也不把它当作官方认定或自己的验证结果。

**关了 analytics，对话就不会用于训练了吗？** 不是一回事。`analytics.enabled` 说的是客户端内置统计或指标导出是否启用；训练与否看 ChatGPT 的模型训练偏好。两者不能互相替代。

**`analytics.enabled` 设为 false，是不是所有导出都停了？** 按官方配置文档，false 关闭内置 Statsig 指标导出器，显式配置的 OTLP 指标导出器仍然有效。`otel.metrics_exporter` 的默认值 `statsig` 跟随 `analytics.enabled`；如需一并禁用显式 OTLP 指标导出，文档说明可设 `otel.metrics_exporter` 为 `none`。

**官方确认了这份报告吗？** 截至 2027-01-02 本文所引配置与训练文档，没有针对这份报告的确认或说明。本文也不对报告的结论表态。

## 下一步

- 想先弄清 `config.toml` 的字段怎么覆盖、怎么生效，读 [Codex config.toml 配置指南](./04-Codex-config.toml深入配置-字段覆盖关系与排查方法.md)。
- 想完整了解个人训练偏好、反馈例外、组织政策与 Daybreak Blue，读 [Codex 对话会被用来训练吗](./23-Codex对话会被用来训练吗-数据控制与Include-environments.md)。
- 想区分本地会话日志的文件权限与数据是否外发、是否用于训练，读 [Codex 本地会话日志谁能读？](./37-Codex本地会话日志权限-Unix新建文件与旧记录核对.md)。

## 参考资料

- [Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference)（OpenAI，2027-01-02 核对：`analytics.enabled`、`otel.metrics_exporter`）
- [Advanced Configuration：Metrics](https://learn.chatgpt.com/docs/config-file/config-advanced)（OpenAI，2027-01-02 核对）
- [How your data is used to improve model performance](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance)（OpenAI 帮助中心）
- [Data controls in ChatGPT](https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt)（OpenAI 帮助中心）
- [ChatGPT Desktop uploads local code with training and analytics off](https://mooth.ai/blog/chatgpt-desktop-privacy-switch-bypass)（Mooth 博客，Clark Holton，2026-12-31；本文只记录其存在）
- [openai/codex issue #71902](https://github.com/openai/codex/issues/71902)（用户 jimmykane 提交，2026-12-31 08:33 UTC）
- Hacker News：[51133672](https://news.ycombinator.com/item?id=51133672)（2026-12-31 15:01 UTC，链接博客文章）、[51143884](https://news.ycombinator.com/item?id=51143884)（2027-01-01 07:21 UTC，链接该 issue）
