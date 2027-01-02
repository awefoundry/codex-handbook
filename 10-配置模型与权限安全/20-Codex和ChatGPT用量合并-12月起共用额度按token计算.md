---
id: codex-chatgpt-shared-usage-limits
title: "ChatGPT 和 Codex 共用额度时，Instant、语音和 dot 任务怎么算？"
seo_title: "ChatGPT 与 Codex 共用额度：哪些席位共享，Instant、语音和 dot 任务怎么算"
seo_description: "ChatGPT 与 Codex 的共享额度按套餐和席位分开：已启用共享额度的 Plus 与合资格自助 Business Standard 同时看 5 小时和每周两个窗口，Pro 各档与 Business Premium 只看每周。Instant 文本回复不计入，语音、生图、更高推理和 deep research 报告可能计入；dot 自身目前不扣，代开任务计。"
description: "2026 年 12 月起 ChatGPT 与 Codex 的共享额度按套餐和席位分开：已启用共享额度的 Plus 与合资格自助 Business Standard 同时看 5 小时和每周两个窗口，Pro 各档与 Business Premium 只看每周。Instant 文本不计入共享额度，语音、生图、更高推理和 dot 代开任务要计；文件上传仍有独立限制。"
lede: "共享额度不是一个桶配一个窗口。Plus 和合资格 Business Standard 要 5 小时与每周都有余量，Pro 和 Business Premium 只看每周；Instant 文本不计入，语音、生图、更高推理和 dot 代开的任务要计。"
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
date_modified: 2027-01-02
verified_on: 2027-01-02
official_ref: https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits
keywords: [共享额度, "5 小时", 周限额, Instant, dot]
related: [usage-limits-credits, codex-chatgpt-subscription-api-credits, chat-work-now-one-place-codex-boundary]
faq:
  - q: "哪些套餐和席位共享 ChatGPT 与 Codex 的额度？"
    a: "官方列出的范围是 Pro、合资格自助 Business 工作区的 Standard 与 Premium 席位，以及已启用共享额度的 Plus 账号。Legacy Business Codex 席位用工作区 credits，Enterprise 按工作区协议，不在同一口径内。"
  - q: "5 小时窗口重置了，为什么还是不能用共享额度？"
    a: "Plus 与 Business Standard 的共享额度要 5 小时和每周两个窗口都有余量；5 小时窗口重置不会把每周额度补满。Pro 与 Business Premium 的共享额度只有每周限制。"
  - q: "Instant 是不是完全不计入共享额度？"
    a: "Instant 的文本回复不计，哪怕你让它搜索网页、询问上传的文件或用 Python；但文件上传与存储限制仍独立适用。切换到更高推理、生成图片、使用语音，或 deep research 报告，都可能计入。"
  - q: "dot 做的事算不算我的共享额度？"
    a: "dot 自己承接的工作目前不从共享额度里扣除；若 dot 在 ChatGPT 或 Codex 里发起任务，例如处理本地文件，这个任务会计入对应的共享额度。官方说的是「目前」不扣。"
---

# ChatGPT 和 Codex 共用额度时，Instant、语音和 dot 任务怎么算？

> 本文在线版：[codexguide.io/guides/codex-chatgpt-shared-usage-limits](https://codexguide.io/guides/codex-chatgpt-shared-usage-limits)

> 核对依据：2027-01-02 重读 OpenAI 帮助中心 [Understanding ChatGPT and Codex shared usage limits](https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits)、[Bringing Chat and Work together in ChatGPT](https://help.openai.com/en/articles/20001733-bringing-chat-and-work-together-in-chatgpt) 与 [Using Codex with your ChatGPT plan](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)。本文按官方规则解释共享额度的席位、窗口与计量边界，没有登录账号、查看 Usage 面板或核对账单，也没有截图；不用百分比折算任何次数。这是对 2026-11-01 首发版本的改写：旧版对适用套餐和窗口写得笼统，本版按现行文档改为分套餐、分席位说明。

从 2026 年 12 月起，ChatGPT 和 Codex 在部分套餐里共用一份用量额度，按 token 计量。但「共享」不意味着每个席位都用同一种窗口，也不意味着共享额度里的一切都按同一种方式计。下面把席位、窗口与 Instant、语音、图像、dot 这几类活动分开说清。

一句话结论：**Plus（启用共享额度）和合资格自助 Business 工作区的 Standard 席位，共享额度同时有 5 小时和每周两个窗口，两个窗口都要有余量；Pro 各档与 Business Premium 只看每周。Instant 文本一直不计入共享额度，但语音、生图、更高推理，以及 dot 代为发起的 ChatGPT 或 Codex 任务要计。**

## 哪些席位共享

官方给的适用范围是：**Pro、合资格自助（eligible self-serve）Business 工作区的 Standard 和 Premium 席位，以及已启用共享额度的 Plus 账号**。三篇帮助页措辞略有差别，但指向同一组：共享的是「一份内含的额度」（one included allowance），消耗量按 token 计。

| 计划或席位 | 共享额度覆盖的窗口 |
| --- | --- |
| Plus（已启用共享额度） | 5 小时 + 每周 |
| Pro 100、Pro 200、Pro 500 | 只有每周 |
| Business Standard（合资格自助工作区） | 5 小时 + 每周 |
| Business Premium（合资格自助工作区） | 只有每周 |

几个边界：

- **不是所有 Business 席位共用一套规则。** 文档把 Standard 和 Premium 分开列：Standard 两个窗口都有，Premium 只有每周。「合资格自助（eligible self-serve）Business 工作区」是官方加的限定，不适用于所有工作区。
- **Legacy Business Codex 席位另有规则**：用工作区 credits，从第一个计费请求起算（「Legacy Business Codex seats use workspace credits from the first billable request」）。
- **Enterprise 按工作区协议。** 共享额度表没有给 Enterprise 统一口径；按 11369540，按 token 计费的 Enterprise 协议以美元计费，而不是从 credits 里扣。本文不把这里的规则外推到 Enterprise 或 Edu。
- **用 API key 的会话单独计费**，不在这份共享额度里。

「共享额度」的计量单位是 token；用量多少取决于模型与任务。官方同时说明，Settings > Usage 里显示的剩余百分比**不能换算成固定的图片张数、报告数、消息条数或语音分钟数**。

## 周额度还有为何仍受限

这一节回答一个常见疑问：「周额度明明还有，为什么已经不能用了？」

- **Plus 与 Business Standard 要两个窗口都有余量。** 官方原话是这两个席位「require usage left in both the 5-hour and weekly periods」，并且「The 5-hour reset doesn't refill the weekly allowance」。所以要继续使用内含额度，5 小时和每周两个窗口都要有余量；可以在 Settings > Usage 里查看两个重置时间，5 小时重置不会给周额度补回来。
- **Pro 与 Business Premium 的共享额度只有每周限制。** 但如果通知里点名的是某个模型或某项功能的独立限制，就看那条通知上的重置时间，不要和共享额度的窗口混在一起。
- **用完共享额度之后**，仍然可以新开一个 Instant 对话做文本聊天；想继续用更高推理、进阶模型或 Codex，可以等额度重置，也可以看有没有可用的 banked reset 或升级套餐。按 11369540，完整的 banked reset（full banked reset）会把每个未到 100% 的受覆盖额度补满；如果你用的是共享额度，它会同时作用于 ChatGPT 与 Codex，周额度被恢复时每周重置日期可能改变。此外，Plus 或 Pro 可以在符合条件时购买个人 credits；Business 的合资格请求可以用工作区 credits，但受支出上限约束——买个人 credits 不会抬高那项上限。
- 到了共享额度上限，在已有对话里选择 Instant **不一定能让 Send 重新可用**；官方说若还是发不出去，就新开一个 Instant 对话或等重置。切回 Instant 也不会让已经停下的 Codex 任务重新开始。
- 剩余共享额度下降不代表你多付了钱：使用内含额度不产生额外费用。想在 Plus 或 Pro 上确认是否用了购买的 credits，官方指到桌面端的 Settings → Usage & billing → Analytics 里的 Credits history。

## Instant 文本和文件限制如何并存

**Instant 的文本对话是无限量的**（仍受滥用防护约束），并且**不计入共享额度**——即使你让它搜索网页、询问上传的文件或用 Python。但这不是说一切限制都取消了：**原有的文件上传与存储限制仍然适用**。

按官方说明，这些会进入共享额度或另算：

- 使用更高推理或进阶模型；
- 使用语音（Voice）；
- 生成图片；
- 一份 deep research 报告，即使在 Instant 下也可能用掉共享额度。

官方举的例子最直观：在 Instant 里聊一个 logo 的想法只是文本回复，不计；真的生成那张 logo，就计。**同一段对话从 Instant 开始也一样**：只要 ChatGPT 切到了更高推理或生成了图片，那一步就计入共享额度。文档还写到，ChatGPT 可以在复杂请求时自动使用或建议更高推理；如果你不希望它自动提高推理，可以在 Settings > General 关掉 Higher Intelligence，但这只改变何时使用更高推理，不会把 Chat 和 Work 重新拆开。

需要分清的三件事：

- **文本免费≠整个回合免费。** 文字之外的工具、图片、语音、更高推理各有各的计量归属。
- **文件上传有独立限制。** Instant 文本可以一直聊又不占共享额度，但上传与存储仍受原有上限约束。
- **百分比不是次数。** 官方明确说 Settings > Usage 的百分比不能换算成固定的图片、报告、消息或语音分钟数。

## dot 自身与代开任务如何区分

官方对 dot 的说明只有两句，但边界清楚：

- **dot 自己承接的工作**，目前不从 ChatGPT 与 Codex 的共享额度里扣除。
- **dot 在 ChatGPT 或 Codex 里发起的任务**（例如处理你的本地文件）**会计入**该工具的共享额度。

所以判断标准不是「是不是 dot 做的」，而是「这件事在哪里计费」：dot 自己做的部分不算；它替你在 ChatGPT 或 Codex 里开的任务，算到对应工具的共享额度上。官方用的措辞是「doesn't currently draw down」，也就是「目前」不扣，不是长期承诺。

## 常见问题

**哪些套餐和席位共享 ChatGPT 与 Codex 的额度？** 官方列出的范围是 Pro、合资格自助 Business 工作区的 Standard 与 Premium 席位，以及已启用共享额度的 Plus 账号。Legacy Business Codex 席位用工作区 credits，Enterprise 按工作区协议，不在同一口径内。

**5 小时窗口重置了，为什么还是不能用共享额度？** Plus 与 Business Standard 的共享额度要 5 小时和每周两个窗口都有余量；5 小时窗口重置不会把每周额度补满。Pro 与 Business Premium 的共享额度只有每周限制。

**Instant 是不是完全不计入共享额度？** Instant 的文本回复不计，哪怕你让它搜索网页、询问上传的文件或用 Python；但文件上传与存储限制仍独立适用。切换到更高推理、生成图片、使用语音，或 deep research 报告，都可能计入。

**dot 做的事算不算我的共享额度？** dot 自己承接的工作目前不从共享额度里扣除；若 dot 在 ChatGPT 或 Codex 里发起任务，例如处理本地文件，这个任务会计入对应的共享额度。官方说的是「目前」不扣。

## 下一步

- 想先弄清个人额度里的 5 小时、每周限制、Fast 倍率与 credits，读 [Codex 用量额度怎么看](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)。
- 想把 ChatGPT 订阅赠送的 API 额度与这份共享额度分开，读 [Codex 提示 API 组织已领取 ChatGPT 赠送额度怎么办](./16-Codex与ChatGPT订阅API额度-Pro和Business每月额度怎么领能不能用在Codex.md)。
- 想了解 Chat 与 Work 合并后 Instant 扮演什么角色，读 [Chat 和 Work 现在合并到同一对话，Codex 仍独立](../00-从这里开始/09-Chat和Work现在合并到同一对话-Codex仍独立-按交付物选择.md)。

## 参考资料

- [Understanding ChatGPT and Codex shared usage limits](https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits)（OpenAI 帮助中心）
- [Bringing Chat and Work together in ChatGPT](https://help.openai.com/en/articles/20001733-bringing-chat-and-work-together-in-chatgpt)（OpenAI 帮助中心）
- [Using Codex with your ChatGPT plan](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)（OpenAI 帮助中心）
