---
id: usage-limits-credits
title: "Codex 用量额度怎么看：区分 5 小时与每周限制、Fast 倍率和 Business 席位规则"
seo_title: "Codex 用量额度：5 小时与每周限制、Fast 倍率与 credits"
description: "读懂 Settings → Usage 的 5 小时与每周限制，区分 Fast 与 Ultrafast 的常规倍率，并分开核对 ChatGPT Business 的两条限时规则：2026-11-23 至 12-07 新建工作区的合资格 Standard、Premium 席位每周内含翻倍至 12-31（含当天加席），Standard 的 5 小时限制仍在；截至 12-31（含当天），新、已有和重新激活工作区的 Standard、Premium 席位用 Fast 按 Standard 费率计。"
lede: "先看 Usage 里是哪一档到了，再分清三件事：常规 Fast／Ultrafast 倍率、新建 Business 工作区的双倍每周内含、Business 的 Fast 按 Standard 费率。后两条是各自独立的限时规则，都截至 2026-12-31（含当天）。"
url: /guides/codex-usage-limits-credits
status: published
section: guides
category: J-config-security
topic: 配置模型与权限安全
content_type: 指南
source_tag: 官方功能
entry_tags: [App, CLI, IDE, Cloud, ChatGPT Work]
difficulty: 基础
order: 10
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-22
date_modified: 2026-12-27
verified_on: 2026-12-27
models: [gpt-6.3-astra, gpt-6.2-astra, gpt-6.2-sol, gpt-6.1-sol, gpt-6.1-terra, gpt-6-luna, gpt-6-astra]
official_ref: https://learn.chatgpt.com/docs/pricing
keywords: [Codex 用量额度, ChatGPT Business, Fast, Standard, 每周额度, credits, Codex Ultrafast 倍率, Codex 5 小时限制]
related: [codex-gpt-6-3-astra, model-reasoning-effort, codex-pro-business-premium-usage-increase, codex-chatgpt-shared-usage-limits, codex-gpt-6-2-astra-sol]
faq:
  - q: 为什么周额度还很多，却先碰到 5 小时限制？
    a: 两档并存时，两边都要有剩余才能继续用共享池。5 小时窗管短窗口内能用多少，可能在周额度仍充足时先耗尽。打开 Settings → Usage 看是哪一档到了、下次何时刷新。如果觉得消耗超出预期：按 Help 20001730《Support for ChatGPT and Codex usage on personal plans》，个人计划上 Support 可以解释面板、调查账单或到账问题，但不能逐条任务核查消耗为何超出预期，也不回答某条消息或某个任务用了多少。
  - q: Fast 模式到底贵多少？
    a: 平时按 Pricing 的 Speed multipliers：GPT-6.3 Astra、GPT-6.2 Astra、GPT-6.2 Sol 的 Fast，套餐内含和 credits／PAYG 都按 Standard 的 2 倍计。GPT-6.1 Sol、GPT-6.1 Terra、GPT-6 Astra、GPT-6 Sol、GPT-6 Luna 的 Fast，内含是 2.5 倍，credits／PAYG 是 2 倍。例外是 Business：截至 2026-12-31，Standard 和 Premium 席位在支持的模型上用 Fast 按 Standard 费率计，之后恢复常规倍率。
  - q: Business「新建工作区双倍每周内含额度」的日期到底是哪几天？
    a: 按 2026-12-27 的帮助中心：2026-11-23 至 2026-12-07 期间新建的 ChatGPT Business 工作区，其合资格 Standard 和 Premium 席位获得 ChatGPT 和 Codex 的双倍每周内含额度，持续到 2026-12-31；截至 2026-12-31（含当天）加到这座新建工作区的合资格席位也在内。Standard 的 5 小时限制仍然适用。已有和重新激活的工作区在续费或加席时保持原来的每周额度，不因这次活动翻倍。旧版写的 11-30 是错的。
  - q: Business 的「Fast 按 Standard 费率」和双倍每周额度是一回事吗？
    a: 不是，是另一条规则。截至 2026-12-31，Business 的 Standard 和 Premium 席位在支持的模型上使用 Fast，按 Standard 速度费率计入套餐内含额度或工作区 credits；新、已有和重新激活的工作区都适用。它不是 Ultrafast，也不是免费：用掉的额度照常计入，只是按 Standard 的速度费率；2026-12-31 后恢复常规 Fast 倍率。
  - q: Ultrafast 的 3 倍会一直持续吗？
    a: 定价页写：GPT-6.2 两款用 credits 或符合条件的 Enterprise 按量支付时，截至 2027-02-28（含当天）按 3 倍计，2027-03-01（太平洋时间）起按 6 倍计。套餐内含用量全程都是 6 倍。
  - q: credits 和付费即时重置是一回事吗？
    a: 不是。credits 是套餐内含用完后的按量续用余额；此前付费买过的即时重置会立刻刷新它覆盖的额度（即使还有剩余，不能留存），并按 Help 20001516 的说明影响之后的周重置——付费重置成功后，下一次周重置是「首个使用恢复后周额度的请求」后 7 天。官方已暂停即时重置的购买，不要把它当成现在还能买。banked reset 是另一回事：只恢复低于 100% 的覆盖项，周额度已满（100%）时不重启周周期。细节见姊妹篇《容量不足与额度重置》。
---

# Codex 用量额度怎么看：区分 5 小时与每周限制、Fast 倍率和 Business 席位规则

> 本文在线版：[codexguide.io/guides/codex-usage-limits-credits](https://codexguide.io/guides/codex-usage-limits-credits)

> 2026-12-27 更正：旧版把新建 Business 工作区的活动窗口写成了 2026-11-23 至 2026-11-30，还引用了 chatgpt.com/business 首页当时的 “by Nov 30” 文案。按 2026-12-27 的 OpenAI Help Center《[ChatGPT Business models and limits](https://help.openai.com/en/articles/12003714-chatgpt-business-models-and-limits)》与《[Sign up for ChatGPT Business](https://help.openai.com/en/articles/8980713-sign-up-for-chatgpt-business)》，新建工作区的窗口是 **2026-11-23 至 2026-12-07**；双倍每周内含持续到 2026-12-31，**截至当天（含 12-31）加到这座新建工作区的合资格席位也在内**。同时把 **Business 的 Fast 按 Standard 费率**单列为一条独立规则，它覆盖新、已有和重新激活的工作区。旧引文不再作为依据。本次只核对了官方页面，没有登录、没有消费额度、没有查看 Usage 面板，也没有新增图片。

> 核对依据：OpenAI Help Center 的《[ChatGPT Business models and limits](https://help.openai.com/en/articles/12003714-chatgpt-business-models-and-limits)》《[Sign up for ChatGPT Business](https://help.openai.com/en/articles/8980713-sign-up-for-chatgpt-business)》《[Managing usage with GPT-6 Astra in ChatGPT and Codex](https://help.openai.com/en/articles/20001516-managing-usage-with-gpt-6-astra-in-chatgpt-and-codex)》《[Using Codex with your ChatGPT plan](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)》《[How resets work in Codex](https://help.openai.com/en/articles/20001498-how-resets-work-in-codex)》《[ChatGPT rate card for Plus, Pro, and Business](https://help.openai.com/en/articles/12642688-chatgpt-rate-card-for-plus-pro-and-business)》《[Support for ChatGPT and Codex usage on personal plans](https://help.openai.com/en/articles/20001730-support-for-chatgpt-and-codex-usage-on-personal-plans)》，以及 learn.chatgpt.com 的 [Pricing](https://learn.chatgpt.com/docs/pricing) 和 [Speed](https://learn.chatgpt.com/docs/agent-configuration/speed)。Business 两条规则、Pricing 倍率、Credits 费率页和 Speed 页于 **2026-12-27** 重读；《How resets work in Codex》与《Using Codex with your ChatGPT plan》里的 banked reset 恢复规则、History 范围和周重置日说明，以及《Support for ChatGPT and Codex usage on personal plans》里个人计划 Support 的边界，也在 **2026-12-27** 重读；文中保留 2026-11-24、2026-12-12 的旧核对日期，那是历史记录。

> 2026-11-24 核对（历史记录）：当时记录过 0.169.1 的 `--help` 没有列出 `/fast`；当天核对的 0.172.0 `--help` 同样没有斜杠命令表，`/fast` 与 `/ultrafast` 以当天的 Speed 页为准。那次没有登录，也没有在交互会话里切换速度。

> 2026-12-12 更新（历史记录）：GPT-6.3 Astra 发布后，按当天的 Pricing 页补上它的 5 小时本地消息估算、Fast 2 倍倍率、credits 单价，以及音频和视频按输入 token 计费的方式；补上 Persistent mode。同一天重新核对了 Speed 页。没有登录，没有查看 Usage 面板，没有新增图片。GPT-6.3 Astra 的切换方法见 [Codex 用 GPT-6.3 Astra](./36-Codex用GPT-6.3-Astra-切换方法-CLI-0.177.3默认模型-3倍用量与音频视频理解.md)。文中「我的用法」是使用建议，不是官方规定。模型怎么选见 [Codex 模型怎么选](./01-Codex模型怎么选-推理强度Low-Medium-High有什么区别.md)，GPT-6.2 的切换和资格见 [GPT-6.2 Astra 与 Sol](./29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md)。Pro 与 Business 的月度 API 额度见 [订阅 API 额度](./16-Codex与ChatGPT订阅API额度-Pro和Business每月额度怎么领能不能用在Codex.md)，12 月起的共用额度见 [用量合并](./20-Codex和ChatGPT用量合并-12月起共用额度按token计算.md)。

打开 Usage，看到百分比往下掉，很多人会问三件事：

1. **我到底还有多少可以用？**
2. **为什么「只发了几条」就掉这么快？**
3. **要不要买 credits，还是被多扣了？**

2026-10-29 起，Pro 与 Business Premium 的 Work / Codex 内含额度有一次上调，各档差在哪见 [用量上调](./17-Codex用量上调-Pro100与Pro500翻倍-Pro200取消降额.md)。12 月起 Plus、Pro、Business 的共用额度见 [用量合并](./20-Codex和ChatGPT用量合并-12月起共用额度按token计算.md)。本文讲面板怎么读、常规倍率怎么算，以及 Business 的两条限时规则怎么分开判定。

## Usage 窗口

桌面端：**Settings → Usage**（有的说明写作 Usage & billing）。CLI 会话里可用 `/status` 看当前剩余与重置相关信息。

Overview 大致分三块（具体卡片以你的套餐为准）：

1. **Plan limits**：套餐内含额度（例如 Weekly limit、有时还有 5-hour limit），以及 **Resets in…**。
2. **Credits**：余额、Add more、Automatic reload。
3. 更下方常有 **Usage limit resets**：**Available** 列出仍可兑换的 banked reset 和到期时间；**History** 按 [《How resets work in Codex》](https://help.openai.com/en/articles/20001498-how-resets-work-in-codex) 只显示**过去 30 天**的 banked reset 活动（`Reset received` 是收到一次留待以后用的重置，`Reset used` 是兑换过；此前付费的即时重置和 global 自动重置**不会**出现在这里，查不到记录不代表它们没发生）。下方的 **Credit usage history** 才记录 credits 使用。Available 中的重置也不是「再给你一档免费额度」：它有覆盖范围、到期时间和兑换门槛，并非都适合或可以永久留存。

![图一 Usage Overview：Plan limits、Credits 与共享说明（**历史截图**：沿用旧版本文的配图，不代表 2026-12-27 的当前界面；数字为某次示例，不是承诺值）](../图片素材/10-配置模型与权限安全/08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits/图一.png)

> **历史图注（2026-12-27）**：图一沿用旧版本文的 Usage Overview 截图，只用于示意界面分区和读法，不代表当前界面。图中明写 “Chat conversations are not included”，那是旧截图当时的口径；图中旧 Chat 一栏及其用量不计入本文当前口径，不要用这张图推算目前的 ChatGPT 与 Codex 共享池、5 小时限制或每周限制。当前规则以正文所核的 2026-12-27 官方页面为准。

**读百分比时注意标签**：有的界面写「left／剩余」，有的写「used／已用」。看错方向，会把「还剩 74%」当成「已经用了 74%」。

### 哪些套餐有两扇门

| 席位／套餐 | 5 小时窗 | 每周窗 |
| --- | --- | --- |
| Plus | 有 | 有 |
| Business Standard | 有 | 有 |
| Business Premium | 没有 | 有，且每周内含更大 |
| Pro | 没有（Pricing 写 Pro 目前没有 5 小时限制） | 有，套餐内含用量 |
| Enterprise／Edu | 以协议与管理员设置为准 | 同左 |

帮助中心《ChatGPT Business models and limits》写：Standard 席位同时有 5 小时限制和每周限制，**两段都要有剩余**；5 小时重置不会补满每周额度。Premium 席位每周内含更大，没有 5 小时限制。在符合条件的自助 Business 工作区里，把滑块选到 Pro 时用的还是所在席位的额度：Standard 席位照样有 5 小时和每周两档，Premium 只有每周。Pricing 的本地消息估算表是给 Plus 和 Standard Business 的每 5 小时估算，并写明 Pro 目前没有 5 小时限制。

**5 小时新窗何时开始**：《Managing usage with GPT-6 Astra in ChatGPT and Codex》写，Plus 和 Business Standard 需要两段都有剩余；一段结束后，**下一次用到 5 小时额度的请求**才会开启新窗（Plus 若 Chat 与 Work 分开计，则是 Work 或 Codex 里的第一条请求）；不是墙上时钟一到就自动开一扇新门。该页 2026-12-27 打开时仍这样写。

**共享池**：同一页写，共享用量下 Codex 任务、更高推理、Voice 和图像生成计入同一份额度，Instant 的纯文本回复不计入。ChatGPT 与 Codex 在 Pro 和符合条件 Business 工作区的 Standard、Premium 席位共用一份内含额度。共享额度的细则见 [ChatGPT 与 Codex 共用额度](./20-Codex和ChatGPT用量合并-12月起共用额度按token计算.md)。

额度**不是固定「还能发 N 条」**。下一节的本地消息区间只是**估算**。云端任务往往比本地短消息更吃额度。**不要把别人截图里的数字背成自己的上限。**

> 若界面是 **Selected model is at capacity**、或要分清容量满／额度用尽／重置类型，见 [Codex「Selected model is at capacity」与额度重置](../15-故障排查与常见问题/01-Codex模型容量不足与额度重置排查.md)。账户里存着的 banked reset 在桌面端、网页和 CLI 的 `/usage` 里怎么兑换，见 [Codex 额度重置怎么用](./32-Codex额度重置怎么用-banked-reset在哪看怎么兑换与刷新时间变化.md)。

## 常规速度倍率与消耗

以下倍率来自 Pricing 的 **Speed multipliers**，2026-12-27 重读。倍率相对**同一模型的 Standard**；「credits／PAYG」指已购买的 credits，以及 Enterprise 按量支付。先记住这套常规算法，Business 的限时例外在下一节单独判定。

### Fast

| 模型 | 套餐内含用量 | credits／PAYG |
|---|---|---|
| GPT-6.3 Astra | **2 倍** | **2 倍** |
| GPT-6.2 Astra、GPT-6.2 Sol | **2 倍** | **2 倍** |
| GPT-6.1 Sol、GPT-6.1 Terra | **2.5 倍** | **2 倍** |
| GPT-6 Astra、GPT-6 Sol、GPT-6 Luna | **2.5 倍** | **2 倍** |

Speed 页（2026-12-27）写：Fast 可用于 GPT-6.3 Astra、Codex 里的 GPT-6.2 Sol 和 ChatGPT 里的 GPT-6.2 Sol Work，完整支持模型与倍率以 Pricing 的 Fast 表为准。用 ChatGPT 登录时，CLI 和 IDE 扩展也能用 Fast。CLI 里用 `/fast` 选择，再输入一次回到 Standard，CLI 会记住这次选择。帮助中心另外写：GPT-6.3 Astra 在可用的情况下提供 Fast，但没有 Ultrafast。

**生成速度和计费倍率是两列数**。Speed 页写：GPT-6.2 Astra 和受支持的 GPT-6.2 Sol 版本，Ultrafast 的出 token 速度最高约为 Standard 的 **4.5 倍**；Codex 里 GPT-6 Astra 的 Ultrafast 最高约为它自己 Standard 的 **8 倍**。这些是速度，不是上表的计费倍数。

### Ultrafast

| 模型 | 套餐内含用量 | credits／PAYG |
|---|---|---|
| GPT-6.2 Astra、GPT-6.2 Sol | **6 倍**（全程） | **3 倍**，截至 2027-02-28（含当天）；**6 倍**，2027-03-01（太平洋时间）起 |
| GPT-6 Astra | **8 倍** | **6 倍** |
| GPT-6.1 Sol | **8 倍** | **6 倍** |

脚注写的是：GPT-6.2 两款里，用已购买 credits 支付的合格超额，以及合格的 Enterprise 按量，截至 2027 年 2 月 28 日（含当天）按 Standard 的 3 倍计，3 月 1 日（太平洋时间）起按 6 倍计。**套餐内含始终是 6 倍。** GPT-6.3 Astra、GPT-6.1 Terra、GPT-6 Sol、GPT-6 Luna 不在这张 Ultrafast 表里。

谁能开，按 2026-12-27 的 Speed 页与 Managing usage 页：

- Pro 200：Ultrafast 只覆盖 GPT-6.2 Sol 这一个模型——在 ChatGPT 里要选 GPT-6.2 Sol Work（Older models），在 Codex 里同一个模型叫 GPT-6.2 Sol；Pro 500 才把 GPT-6.2 Astra 也包含进来（在可用的地方）。Ultrafast 先扣套餐内含，再用可用的 credits。
- Enterprise、Edu：两款都可以，但要符合条件的协议（Enterprise 为 credits 或按美元用量，Edu 为 credits 计划），并且所有者另外打开这项权限。默认关闭，按用户的额度控制同样适用。
- GPT-6 Astra 和 GPT-6.1 Sol 的 Ultrafast：Pro 500 和符合条件的 Enterprise、Edu。
- 数据驻留：GPT-6.2 Astra、GPT-6.2 Sol 和 GPT-6 Astra 的 Ultrafast 只支持美国；GPT-6.1 Sol 还支持欧洲（EEA 和瑞士）。

CLI 用 `/ultrafast`，再输入一次回到 Standard，选择会被记住。

### 什么会加快消耗

同一句话，换模型、加文件、开 Fast，扣法可以差很多。官方反复强调的影响因素包括：

- **模型**：更强的模型通常更吃额度。GPT-6.2 Astra 的 credits 单价高于 GPT-6.2 Sol，也高于 Luna。
- **任务形态**：长上下文、多步工具调用、大仓库、长时间会话，比「改一行」贵得多。
- **推理强度**：更高 effort 可能多用额度，且**不保证**结果更好。
- **速度档**：Fast／Ultrafast 相对 Standard 有倍率（见上两表；Business 的 Fast 限时规则见下一节）。
- **运行位置**：云端任务可能比本地消息更吃内含额度。
- **工具与上下文**：MCP、过多无关文件、臃肿的 `AGENTS.md` 都会抬高消耗。
- **Persistent mode**：GPT-6.3 Astra 的 Persistent mode 在某些任务上会明显多用 token，可能更快碰到用量限制；它在两次检查之间等待、界面显示 Resting 时，不消耗模型 token。见 [Codex Persistent mode 怎么用](../11-自动化与高级工作流/18-Codex-Persistent-mode怎么用-GPT-6.3-Astra开启无穷按钮-persistent与goal及Resting等待.md)。
- **音频和视频**：GPT-6.3 Astra 的音频和视频按输入 token 计入。视频抽取的帧按图片输入计，处理的音频按每秒 20 个输入 token 计，没有单独的视频费用；页面没有给出抽帧频率，本文不推算一段视频具体会用多少 token。
- **图片生成**：计入与本地消息、云端对话相同的额度，相对类似的无图回合平均约按 **3–5 倍**消耗（随画质／尺寸变）。
- **Voice**：桌面端 Voice 的连接时长在同一份额度里按每分钟 0.05 美元计；Business、Edu、Enterprise 的 credits 计费以及 Plus、Pro 使用额外 credits 时，每分钟 1.25 credits。Pricing 还写：GPT-Live 负责实时对话，真正处理任务的模型另按其适用的 token 费率计费，Voice 与任务共用套餐额度。
- 用 **API Key** 跑 Codex 时，按 **API 价**计费，**不适用** ChatGPT 套餐面板上的倍率。

### credits 单价与本地消息估算

下面同样来自 Pricing，2026-12-27 重读。credits 是 Standard 速度下每 100 万 token 的单价。它和套餐内含的「还能发多少条」不是同一个数。

| 模型 | 输入 | 缓存输入 | 输出 |
|---|---:|---:|---:|
| GPT-6.3 Astra | 200 credits | 10 credits | 1,000 credits |
| GPT-6.2 Astra | 200 credits | 10 credits | 1,000 credits |
| GPT-6.2 Sol | 50 credits | 2.5 credits | 250 credits |
| GPT-6 Astra | 250 credits | 25 credits | 1,250 credits |
| GPT-6.1 Sol | 50 credits | 2.5 credits | 250 credits |
| GPT-6 Sol | 50 credits | 5 credits | 250 credits |
| GPT-6.1 Terra | 25 credits | 1.25 credits | 125 credits |
| GPT-6 Luna | 2.5 credits | 0.25 credits | 12.5 credits |

按美元用量计费时，同一页写 GPT-6.3 Astra 和 GPT-6.2 Astra 都是每 100 万 token 输入 8 美元、缓存输入 0.40 美元、输出 40 美元；GPT-6.2 Sol 为 2 美元、0.10 美元、10 美元。用 API Key 时走 API 价格。

Plus 和 Standard Business 的**本地消息**估算（每 5 小时）。Pricing 写明这不是固定条数上限，云端任务可能更吃额度；两档也都有每周限制。下表以 2026-12-27 的 Pricing 页为准：

| 模型 | Plus | Standard Business |
|---|---|---|
| GPT-6.3 Astra | 18–150 | 18–150 |
| GPT-6.2 Astra | 6–50 | 6–50 |
| GPT-6.2 Sol | 17–180 | 17–180 |
| GPT-6 Astra | 5–45 | 5–45 |
| GPT-6.1 Sol | 15–160 | 15–160 |
| GPT-6.1 Terra | 35–285 | 35–285 |
| GPT-6 Sol | 15–150 | 15–150 |
| GPT-6 Luna | 350–3,000 | 350–3,000 |

GPT-6.3 Astra 的估算区间两端都是 GPT-6.2 Astra 的 3 倍。帮助中心也写：Standard 或 Premium 席位用 GPT-6.3 Astra 的套餐内含大约是同一套餐 Standard 速度下 GPT-6.2 Astra 的 3 倍。本地消息和云端对话共用套餐额度，每周限制也可能同时存在。

### Credits：内含用完之后的续航，不是另一套「周额度」

依据 Help 12642688《ChatGPT rate card for Plus, Pro, and Business》与 Pricing：

- **先扣套餐内含**，撞限后才从 **credit 余额**继续（账号支持时）。
- Plus／Pro 等可在撞限后或 **Settings → Usage**（Codex 应用里也可能写作 Usage & Billing）查看余额、**Add more**、以及可选的 **Automatic reload**。
- **Usage credits 和 ChatGPT wallet 是两笔余额**。自动充值买的是 usage credits，不会给钱包充值。
- 一条「使用 credits 前先问我」的保存指令**不会**多出一步扣费确认。内含用完后如果继续用 Work 或 Codex，账户里已有的 credits 可以被自动使用。
- credits 自购买起 **12 个月**有效。帮助中心另写：2026-11-13 之后在日本购买的 credits，180 天到期。一般不可转让、没有现金价值。
- 任务开始时余额为正、并发耗尽后结束，余额可能短暂为负；之后的购买／自动充值可能先抵负再加可用额度。
- Free／Go：**部分**账号可能看到买 credits；看不到 Add credits 就表示当前账号还不可买。买 credits **不会**提高套餐内含上限。
- 企业／Edu／Business：多为工作区级 credits 或合同内 USD 计费；成员找管理员，不要套用个人 Plus 的购买路径。

![图二 Usage 页下方：Usage limit resets 与 Credit usage history（**历史截图**：沿用旧版本文的配图，不代表 2026-12-27 的当前界面；本例无 banked reset／无 credit 记录，仅为界面示意）](../图片素材/10-配置模型与权限安全/08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits/图二.png)

> **历史图注（2026-12-27）**：图二沿用旧版本文的配图，只用来示意 Usage limit resets 的 Available／History 区块和 Credit usage history。图中显示 Available 0、没有重置活动或 credit 使用记录，那只是这张旧图当时的状态，不代表当前账号，也不能据此判断即时重置是否可购买。

**Credits 与重置别混**：

| | Credits | 付费即时重置／banked reset |
|---|---|---|
| 作用 | 内含用完后按量续用 | 刷新适用的套餐额度窗口 |
| 现在能不能买／留 | 账号有资格时可购买（Free／Go 等以页面为准） | 即时重置的购买已暂停；此前付费买过的即时重置会立即刷新其覆盖的额度，不能留到以后。banked reset 可留存到用掉或过期 |
| 会不会改周重置日 | 一般不因买 credits 而改 | 只有实际恢复了被覆盖的周额度才会变：此前付费买过的即时重置会立刻刷新覆盖项并影响之后的周重置（成功付费重置后，下一次周重置是「首个使用恢复后周额度的请求」后 7 天；现已暂停购买）；banked reset 只把低于 100% 的覆盖项恢复到 100%，周额度已满（100%）时不重启周周期 |
| 详解 | 本文 | [容量不足与额度重置](../15-故障排查与常见问题/01-Codex模型容量不足与额度重置排查.md) |

2026-12-27 重读的 Help 20001516 写明：`Purchases of instant resets are paused.` 如果此前付费买过即时重置，它会立刻刷新覆盖的额度（即使当时还有剩余），不能保存到以后；付费重置成功后，下一次周重置是「首个使用恢复后周额度的请求」后 7 天。上表把「即时重置」和可留存的 banked reset 分开写，不要按旧界面把即时重置当成还能随时购买。

**banked reset 什么时候会改周重置日**：Help [20001498《How resets work in Codex》](https://help.openai.com/en/articles/20001498-how-resets-work-in-codex) 写明，每次兑换只恢复被覆盖、且低于 100% 的额度，已经是 100% 的额度不会被它重启；恢复了至少一档才算用掉，一档都不符合时重置仍留着。官方例子：每周周期中午结束、当前 5 小时周期到下午 3 点，再次使用前可能出现**每周剩 100%、5 小时剩 10%**，此时用一次 banked reset 只恢复 5 小时额度，**不重启每周周期**。Help [11369540《Using Codex with your ChatGPT plan》](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan) 也写，只有周额度被恢复时，周重置日才可能改变。Help 20001498 另写：banked、global 和 paid reset 都可能改动它们影响到的额度下次刷新时间（不改订阅扣费日），只有真正重启了用量周期时新日程才替换旧日程；下次刷新时间以 Settings → Usage 显示为准。

## 两条规则分别判定

2026-12-27 的帮助中心里同时有两条 Business 限时规则。它们常被合成一句「Business 有优惠」，但判定条件、适用范围不一样，要分开看。

### 规则一：新建工作区，每周内含额度翻倍

《ChatGPT Business models and limits》的 “Temporary weekly usage increase for new Business workspaces” 原文：

> Standard and Premium seats in ChatGPT Business workspaces created from November 23 through December 7, 2026, get double the weekly included usage for ChatGPT and Codex through December 31, 2026. Standard's five-hour limit still applies. Existing and reactivated workspaces keep their usual weekly allowance when they add seats or renew.

《Sign up for ChatGPT Business》补上了席位：

> If you created a ChatGPT Business workspace from November 23 through December 7, 2026, eligible Standard and Premium seats get double the weekly included usage through December 31, 2026. The offer also applies to eligible seats you add to that new workspace through December 31.

拆开看：

- **谁**：2026-11-23 至 2026-12-07 之间新建的 ChatGPT Business 工作区里的合资格 Standard 和 Premium 席位。
- **给什么**：ChatGPT 和 Codex 的每周内含额度翻倍，持续到 2026-12-31。
- **加席位**：截至 2026-12-31（含当天）加到这座新建工作区里的合资格席位也在活动内。
- **不变**：Standard 的 5 小时限制仍然适用；Premium 本来就只有每周限制。
- **不在内**：已有和重新激活的工作区，在加席位或续费时保持原来的每周额度，不因这次活动翻倍。
- **个人套餐**：Plus、Pro 不在这条 Business 规则里。

### 规则二：Business 的 Fast 按 Standard 费率计

这是另一条规则，来自同一批帮助页：

> Through December 31, 2026, Fast mode on supported models in ChatGPT and Codex counts at the same usage rate as Standard speed on Business Standard and Premium seats. The offer applies to new, existing, and reactivated Business workspaces.（Sign up for ChatGPT Business）

> Through December 31, 2026, Fast on supported models uses your included allowance or workspace credits at the Standard rate for Business Standard and Premium seats. Usual Fast rates apply afterward. …（ChatGPT Business models and limits）

Pricing 页也写：「On ChatGPT Business, Fast uses the Standard rate through December 31, 2026.」《Managing usage with GPT-6 Astra in ChatGPT and Codex》写：到 2026-12-31，Business 的 Standard 和 Premium 席位在支持的模型上 Fast 按 Standard 费率计，套餐内含和 workspace credits 都算；之后恢复常规 Fast 倍率。

拆开看：

- **谁**：Business 的 Standard 和 Premium 席位；**新、已有和重新激活**的工作区都适用，没有新建日期或席位加购的限制。
- **什么条件**：用 **Fast**，而且是在**支持 Fast 的模型**上。
- **怎么计**：套餐内含额度或工作区 credits 都按 Standard 速度的费率计；用掉的额度照常计入，**不是免费**。
- **不包含**：**Ultrafast** 不在这次按 Standard 费率计的规则里；活动只讲 Fast，不代表 Business 席位能开 Ultrafast——能否使用要按账号资格另核（上一节的 Ultrafast 名单没有把 Business 列进去），也不代表所有模型都支持 Fast。
- **到什么时候**：2026-12-31；之后回到「常规速度倍率与消耗」里的 Fast 倍率。
- **组合对话里**：默认的 GPT-6.2 Sol 跑 Standard 速度；要用 Fast，在模型选择器里选 GPT-6.2 Sol Work 或 GPT-6.3 Astra（如果可用），再点闪电图标（lightning bolt）。

### 两条规则对照

| | 规则一：新建工作区双倍每周内含 | 规则二：Fast 按 Standard 费率 |
| --- | --- | --- |
| 判定什么 | 工作区是不是在 2026-11-23 至 12-07 新建 | 是不是 Business 的 Standard／Premium 席位，在支持的模型上用 Fast |
| 已有、重新激活的工作区 | 不适用 | 适用 |
| 给什么 | ChatGPT 和 Codex 的每周内含额度翻倍 | Fast 的消耗按 Standard 速度费率计（含套餐内含或工作区 credits） |
| 到何时 | 2026-12-31（含当天） | 2026-12-31（含当天） |
| 容易误读 | Standard 的 5 小时限制仍在；截至 12-31（含当天）加进这座新建工作区的合资格席位也算 | 不是 Ultrafast，也不是免费 |

两条规则互不替代：一个符合规则二的工作区，不一定有规则一的双倍每周内含。两条规则都没有把 Ultrafast 纳入活动；规则二只讲 Fast，不能据此推断 Business 席位能开 Ultrafast，能否使用要按账号资格另核。

## 日期边界例子

官方用 “from November 23 through December 7, 2026” 和 “through December 31, 2026”，两端的日期都包含在内；页面没有写具体时区与截止到当天几点，本文不推断。下面假设席位、模型与操作都符合条件，把两条规则按日期各算一遍：

| 情形 | 规则一：双倍每周内含 | 规则二：Fast 按 Standard 费率 |
| --- | --- | --- |
| 2026-11-23 新建 Business，Standard 席位 | 是，至 2026-12-31；5 小时限制仍在 | 是，至 2026-12-31 |
| 2026-12-07 新建 Business，Premium 席位 | 是，至 2026-12-31；Premium 没有 5 小时限制 | 是，至 2026-12-31 |
| 2026-12-08 新建 Business | 否，不在新建窗口内 | 是，至 2026-12-31 |
| 2026-11-22 新建 Business | 否，不在新建窗口内 | 是，至 2026-12-31 |
| 已有或重新激活的 Business，续费或加席位 | 否，保持原来的每周额度 | 是，至 2026-12-31 |
| 2026-11-25 新建的工作区，2026-12-20 加一个合资格席位 | 是，截至 12-31（含当天）加到这座新建工作区的合资格席位也在内 | 是 |
| 同一工作区在 2027-01-01 之后 | 否，按常规 | 否，恢复常规 Fast 倍率 |
| Business 席位若获资格可用 Ultrafast（须另核） | 规则一未包含 Ultrafast，不改变其倍率 | 不适用，规则二只说 Fast |
| Plus 或 Pro 个人套餐 | 不适用 | 不适用 |

几个容易对错号的点：

- **先看工作区是哪天建的，再看席位类型，最后才看速度档**。三条分别对应规则一、席位有没有 5 小时限制、规则二。
- **「已有工作区续费加席不翻倍」只看规则一**。同一次续费，规则二的 Fast 按 Standard 费率仍适用于新、已有和重新激活的工作区。
- **「截至 12-31（含当天）加席位也算」有前提**：是加到 2026-11-23 至 12-07 新建的那座工作区里，并且是合资格的席位。
- 官方页面没有给出活动的具体起止时刻（分钟／秒），不要按自己所在时区的零点自行外推。

## 活动结束后的核对

2026-12-27 时两条规则仍在有效期内（都到 2026-12-31）。到 2027-01-01 之后，或官方页面改了文案，可以按这个顺序核对：

1. **先确认还是不是活动期**：重新打开 [ChatGPT Business models and limits](https://help.openai.com/en/articles/12003714-chatgpt-business-models-and-limits)、[Sign up for ChatGPT Business](https://help.openai.com/en/articles/8980713-sign-up-for-chatgpt-business) 与 [Pricing](https://learn.chatgpt.com/docs/pricing) 的 Speed multipliers，看「through December 31, 2026」的句子是否还在。
2. **再看 Settings → Usage**：当前显示哪一档到了、剩余多少、何时重置；Business 工作区要找对工作区，个人与公司的额度是分开的。
3. **判断是不是真的多扣**：记下模型、推理档、速度（Standard／Fast／Ultrafast）、本地还是云端、有无大上下文与工具、是否用了 credits。常规倍率对照「常规速度倍率与消耗」；活动期内的 Fast 对照规则二。
4. **看是按哪份余额扣的**：套餐内含、工作区 credits、个人 credits 是不同余额；Business 成员找管理员。
5. **仍无法解释**：先看 OpenAI Help Center 的 [20001730《Support for ChatGPT and Codex usage on personal plans》](https://help.openai.com/en/articles/20001730-support-for-chatgpt-and-codex-usage-on-personal-plans)。按该页，个人计划上 OpenAI Support 可以解释 Settings → Usage 显示的面板信息，也会调查账单或到账问题（例如买了 credits 没到账、付费重置没有恢复额度、扣费出错）；但不会逐条任务核查为什么消耗超出预期，也不回答某条消息或某个任务用了多少、是否用多了。要联系 Support 时，附客户端与版本、模型与速度档、席位类型、工作区新建日期（如果与规则一有关）、怀疑的额度或余额、界面显示的重置时间、脱敏截图、大致时间与时区。Support 不会手动清零用量限制；按该页，也不会仅因某次任务没按预期完成就退款、退回 credits、补发重置或提高额度。

**我的用法**（不是官方规定）：

- 大改、长云端任务之前，先看哪一档更紧、何时重置。
- 需要速度时再开 Fast；活动期内 Business 的 Fast 按 Standard 计，但用掉的额度照样计入，「按 Standard 费率」不等于不扣额度。
- 「额度多」只说明池子还在，不等于每条消息更便宜；模型、推理强度、任务形态仍然决定每次消耗。

**想让额度更耐用**（Pricing 的建议）：提示写清楚但去掉多余背景，只挂相关文件，约定受众、格式与长度，大仓库用嵌套 `AGENTS.md` 控制注入量，不用的 MCP 先关掉。

### 哪些是本文核过的，哪些没有

- **2026-12-27 已核对**：Business 两条规则的日期与覆盖范围（帮助中心两页，含 12-31 当天加席）；Pricing 的 Fast／Ultrafast 倍率表、credits 单价表、本地消息估算表、Voice 连接时长与模型任务分别计费、图片生成的计法；Speed 页的 Fast／Ultrafast 可用模型、速度和数据驻留；Help 12642688 的当前标题是《ChatGPT rate card for Plus, Pro, and Business》；Managing usage 页的 5 小时与每周两档、滚动窗口起点、共享池说明，以及即时重置购买已暂停、此前付费即时重置立即生效且不能留存；Help 20001498《How resets work in Codex》的 banked reset 恢复规则（只恢复低于 100% 的覆盖项、已 100% 不重启）、官方「周剩 100%、5 小时剩 10%」例子和 History 只显示过去 30 天 banked reset 活动（付费与 global 重置不入 History），Help 11369540 的周重置日说明，以及这几页的当前直链；Help 20001730《Support for ChatGPT and Codex usage on personal plans》的个人计划 Support 边界（可解释 Settings → Usage 面板、调查账单或到账问题；不能逐条任务核查消耗为何超出预期）及其当前直链也在 **2026-12-27** 核对。
- **保留的历史记录**：两张界面截图与图注来自旧文（已标为历史截图，不代表 2026-12-27 当前界面）；2026-11-24 与 2026-12-12 的核对结论保留并标明日期，其中「11-30」的活动窗口已在本页更正；2026-11-24 的 0.169.1／0.172.0 `--help` 记录一并恢复；旧版引用的 chatgpt.com/business 首页 “Nov 30” 文案不再作为依据。
- **没有做**：没有登录任何账号、没有打开 Usage 面板、没有兑换或消费 credits、没有做真实扣费实验、没有新增截图。本文不推断「你个人会扣多少」，以你自己的 Settings → Usage 与管理员说明为准。

## 相关阅读

- [ChatGPT 与 Codex 共用额度已落地：按 Settings → Usage 查看，Instant 文本不计入](./20-Codex和ChatGPT用量合并-12月起共用额度按token计算.md)
- [Codex 模型容量不足（at capacity）与额度重置排查](../15-故障排查与常见问题/01-Codex模型容量不足与额度重置排查.md)
- [Codex 额度重置怎么用：banked reset 到期前 48 小时的兑换门槛与刷新时间](./32-Codex额度重置怎么用-banked-reset在哪看怎么兑换与刷新时间变化.md)（普通时期手动兑换要至少一项覆盖额度剩余严格低于 80%，到期前最后 48 小时放宽为至少一项严格低于 100%）
- [Codex 用 GPT-6.2 Astra 和 Sol：怎么选、怎么切换，GPT-6.3 Astra 推出后怎么分工，Ultrafast 与额度怎么算](./29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md)
- [Codex 用 GPT-6.3 Astra：在模型选择器或 /model 里切换，CLI 0.177.3 起成为内置默认模型](./36-Codex用GPT-6.3-Astra-切换方法-CLI-0.177.3默认模型-3倍用量与音频视频理解.md)
- [Codex 模型怎么选：GPT-6.2 Sol 起步、复杂项目试 GPT-6.3 Astra](./01-Codex模型怎么选-推理强度Low-Medium-High有什么区别.md)
- [Codex 与 ChatGPT 订阅 API 额度：Pro 和 Business 每月最高 500 美元怎么领，能不能用在 Codex](./16-Codex与ChatGPT订阅API额度-Pro和Business每月额度怎么领能不能用在Codex.md)
- [Codex 用量上调：Pro 100 和 Pro 500 翻倍、Pro 200 取消降额、Business Premium 也在内](./17-Codex用量上调-Pro100与Pro500翻倍-Pro200取消降额.md)

## 参考资料

- [Using Codex with your ChatGPT plan](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)（2026-12-27 重读：banked reset 恢复覆盖额度；只有周额度被恢复时周重置日才可能改变）
- [How resets work in Codex](https://help.openai.com/en/articles/20001498-how-resets-work-in-codex)（2026-12-27 重读：banked reset 只恢复低于 100% 的覆盖项，已 100% 不重启；周剩 100%、5 小时剩 10% 的例子；History 只显示过去 30 天 banked reset 活动，付费与 global 重置不在此列；即时重置购买已暂停）
- [Managing usage with GPT-6 Astra in ChatGPT and Codex](https://help.openai.com/en/articles/20001516-managing-usage-with-gpt-6-astra-in-chatgpt-and-codex)（2026-12-27 重读：即时重置购买已暂停；付费重置成功后的周重置日）
- [Support for ChatGPT and Codex usage on personal plans](https://help.openai.com/en/articles/20001730-support-for-chatgpt-and-codex-usage-on-personal-plans)（2026-12-27 重读：个人计划上 Support 可解释 Settings → Usage 面板、调查账单或到账问题；不能逐条任务核查消耗为何超出预期）
- [ChatGPT rate card for Plus, Pro, and Business](https://help.openai.com/en/articles/12642688-chatgpt-rate-card-for-plus-pro-and-business)
- [Speed（Fast／Ultrafast）](https://learn.chatgpt.com/docs/agent-configuration/speed)
- [Pricing（估算区间、倍率表、credits 单价、音频和视频的 token 计法）](https://learn.chatgpt.com/docs/pricing)
- [Long-running work（Persistent mode 的 token 消耗）](https://learn.chatgpt.com/docs/long-running-work)
- [Introducing GPT-6.3 Astra（Plus、Pro、Business 用量提高 3 倍）](https://openai.com/index/introducing-gpt-6-3-astra)
- [ChatGPT Business models and limits](https://help.openai.com/en/articles/12003714-chatgpt-business-models-and-limits)（2026-12-27 重读：新建工作区窗口 2026-11-23 至 12-07，双倍每周内含至 12-31；Fast 按 Standard 费率至 12-31）
- [Sign up for ChatGPT Business](https://help.openai.com/en/articles/8980713-sign-up-for-chatgpt-business)（2026-12-27 重读：截至 12-31（含当天）加到新建工作区的合资格席位；Fast 规则覆盖新、已有和重新激活的工作区）
- [Codex 模型怎么选](./01-Codex模型怎么选-推理强度Low-Medium-High有什么区别.md)
- [Codex 用 GPT-6.2 Astra 和 Sol](./29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md)
